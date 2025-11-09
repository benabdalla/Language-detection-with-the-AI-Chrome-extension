# 🔧 ADVANCED CONFIGURATION & TROUBLESHOOTING

## ⚙️ Configuration Options

The extension can be customized by modifying values in the source files:

### 1. Processing Limits (`background.js`)

```javascript
// Line ~67
const BATCH_SIZE = 10;     // Texts per API call
                           // Increase: Faster but higher API usage
                           // Decrease: Slower but more reliable

// Line ~109
const maxEntries = 500;    // Maximum entries to process
                           // Increase: More complete extraction
                           // Decrease: Faster processing
```

### 2. API Rate Limiting (`background.js`)

```javascript
// Line ~95
await new Promise(resolve => setTimeout(resolve, 500));
// Delay between batches in milliseconds
// Increase if you hit rate limits
// Decrease for faster processing (risky)
```

### 3. Text Length Limits (`contentScript.js`)

```javascript
// Line ~122 - Script content
text: text.substring(0, 1000)  // Max script text length

// Line ~136 - Style content
text: text.substring(0, 500)   // Max style text length
```

### 4. Attributes to Extract (`contentScript.js`)

```javascript
// Line ~33
const attributes = ['alt', 'title', 'placeholder', 'aria-label', 'aria-description', 'data-text'];
// Add more attributes as needed
```

---

## 🐛 Common Issues & Solutions

### Issue 1: "Gemini API error: API key not valid"

**Causes:**
- Invalid API key
- API not enabled in Google Cloud Console
- Expired free trial

**Solutions:**
1. Verify your API key at https://ai.google.dev
2. Create a new API key
3. Enable "Generative Language API" in Google Cloud Console
4. Check if you've exceeded free tier limits

**How to fix:**
```
1. Go to https://console.cloud.google.com/
2. Select your project
3. Navigate to "APIs & Services" > "Library"
4. Search "Generative Language API"
5. Click "Enable"
```

---

### Issue 2: Extension shows "Detecting languages..." forever

**Causes:**
- Network timeout
- API rate limiting (60 requests/minute on free tier)
- Too many entries

**Solutions:**

**Option A: Reduce batch size**
In `background.js`, line ~67:
```javascript
const BATCH_SIZE = 5;  // Changed from 10
```

**Option B: Increase delay**
In `background.js`, line ~95:
```javascript
await new Promise(resolve => setTimeout(resolve, 1000));  // Changed from 500
```

**Option C: Reduce max entries**
In `background.js`, line ~109:
```javascript
const maxEntries = 200;  // Changed from 500
```

---

### Issue 3: CSV file is empty or incomplete

**Causes:**
- No text found on page
- Download blocked by browser
- Processing error

**Solutions:**

**Check 1: Verify text was extracted**
1. Open Chrome DevTools (F12)
2. Go to Console tab
3. Look for errors or messages

**Check 2: Check download permissions**
1. chrome://settings/content/downloads
2. Ensure "Ask where to save each file before downloading" is not blocking

**Check 3: Test on test.html**
- If test.html works but your target page doesn't, the page might have protections

---

### Issue 4: "Cannot access chrome:// URLs"

**Cause:**
Chrome extensions cannot access internal Chrome pages for security reasons.

**Solution:**
This is by design. The extension only works on regular web pages (http://, https://)

**Pages that WON'T work:**
- chrome://extensions/
- chrome://settings/
- chrome://flags/
- chrome-extension://...
- about:blank

**Pages that WILL work:**
- Any regular website
- Local HTML files (file:///)
- Localhost (http://localhost:...)

---

### Issue 5: Very slow on large pages

**Causes:**
- Page has thousands of elements
- Too many API calls
- Complex DOM structure

**Solutions:**

**Quick Fix: Reduce maxEntries**
In `background.js`, line ~109:
```javascript
const maxEntries = 100;  // Process only first 100 entries
```

**Better: Add timeout**
In `background.js`, add timeout to API call:
```javascript
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

const response = await fetch(GEMINI_API_URL, {
  signal: controller.signal,
  // ... rest of fetch options
});
clearTimeout(timeoutId);
```

---

### Issue 6: Language detection is wrong

**Causes:**
- Text is too short
- Mixed language text
- AI model limitations

**Solutions:**

**Option A: Adjust temperature**
In `background.js`, line ~22:
```javascript
temperature: 0.01,  // More deterministic (was 0.1)
```

**Option B: Add context to prompt**
In `background.js`, line ~16, modify prompt:
```javascript
const prompt = `You are a language detection expert. Detect the language of each text below with high accuracy...`;
```

**Option C: Filter short texts**
In `contentScript.js`, add minimum length check:
```javascript
return results.filter(item => 
  item.text && item.text.trim().length > 5  // At least 5 characters
);
```

---

### Issue 7: Missing expected text

**Causes:**
- Text loaded dynamically (AJAX)
- Shadow DOM
- iframes
- Canvas/SVG text

**Solutions:**

**For dynamic content:**
Add delay before scanning:
```javascript
// In popup.js, before sending message
setTimeout(() => {
  chrome.tabs.sendMessage(tab.id, { action: 'extractText' }, ...);
}, 2000);  // Wait 2 seconds for dynamic content
```

**For iframes:**
Currently not supported. Would require separate extraction logic.

**For Shadow DOM:**
Add to `contentScript.js`:
```javascript
// After line ~50
document.querySelectorAll('*').forEach(el => {
  if (el.shadowRoot) {
    const shadowText = el.shadowRoot.textContent.trim();
    if (shadowText) {
      results.push({
        text: shadowText,
        tag: el.tagName.toLowerCase(),
        selector: getCssSelector(el) + '::shadow',
        source: 'shadow-dom'
      });
    }
  }
});
```

---

## 🚀 Performance Optimization

### For Small Pages (< 100 elements)
```javascript
// background.js
const BATCH_SIZE = 20;      // Process more at once
const maxEntries = 1000;    // No limit needed

// Line ~95
await new Promise(resolve => setTimeout(resolve, 100));  // Minimal delay
```

### For Large Pages (> 1000 elements)
```javascript
// background.js
const BATCH_SIZE = 5;       // Smaller batches
const maxEntries = 200;     // Hard limit

// Line ~95
await new Promise(resolve => setTimeout(resolve, 1000));  // Longer delay
```

### For API Quota Concerns
```javascript
// background.js
const BATCH_SIZE = 20;      // Fewer API calls
const maxEntries = 100;     // Process less

// Line ~95
await new Promise(resolve => setTimeout(resolve, 2000));  // Respect rate limits
```

---

## 📊 Monitoring API Usage

### Check API Quota
1. Go to: https://console.cloud.google.com/
2. Select your project
3. Go to "APIs & Services" > "Dashboard"
4. Click on "Generative Language API"
5. View "Quotas" tab

### Free Tier Limits
- **60 requests per minute**
- **1,500 requests per day**
- **1 million requests per month**

### Calculating Usage
- 1 page scan = (number of entries / batch size) requests
- Example: 500 entries ÷ 10 batch size = 50 requests
- You can scan ~1 page per minute with default settings

---

## 🔐 Security Best Practices

### Protecting Your API Key

**DON'T:**
- Share your API key publicly
- Commit it to GitHub
- Use it in client-side code (okay for extensions)

**DO:**
- Keep it in Chrome's local storage (extension does this)
- Rotate it periodically
- Monitor usage in Google Cloud Console

### Restricting API Key (Optional)
1. Go to: https://console.cloud.google.com/apis/credentials
2. Click your API key
3. Under "API restrictions", select "Restrict key"
4. Choose "Generative Language API"
5. Save

---

## 📝 Advanced Features

### Adding New Languages
No configuration needed! Gemini API supports 100+ languages automatically.

### Custom CSV Format
In `background.js`, modify `convertToCSV` function (line ~143):
```javascript
function convertToCSV(results) {
  const headers = ['text', 'tag', 'selector', 'language', 'timestamp'];
  const csvRows = [headers.join(',')];
  
  results.forEach(row => {
    const values = [
      `"${row.text.replace(/"/g, '""')}"`,
      `"${row.tag}"`,
      `"${row.selector.replace(/"/g, '""')}"`,
      `"${row.language}"`,
      `"${new Date().toISOString()}"`  // Add timestamp
    ];
    csvRows.push(values.join(','));
  });
  
  return csvRows.join('\n');
}
```

### Exporting to JSON Instead of CSV
Replace `downloadCSV` call in `background.js`:
```javascript
// Instead of:
downloadCSV(csvContent);

// Use:
function downloadJSON(results, filename = 'results.json') {
  const json = JSON.stringify(results, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  chrome.downloads.download({
    url: url,
    filename: filename,
    saveAs: false
  });
}

downloadJSON(results);
```

---

## 🧪 Testing Checklist

Before deploying or sharing:

- [ ] Test on test.html (included in extension)
- [ ] Test on a small website (e.g., example.com)
- [ ] Test on a large website (e.g., Wikipedia)
- [ ] Verify all languages detect correctly
- [ ] Check CSV opens in Excel/Google Sheets
- [ ] Verify hidden elements are extracted
- [ ] Test with invalid API key (should show error)
- [ ] Test with no API key (should prompt)
- [ ] Test on page with no text (should handle gracefully)
- [ ] Monitor browser console for errors

---

## 📞 Getting Help

If you're still having issues:

1. **Check the Console**
   - Open DevTools (F12)
   - Look for errors in Console tab
   - Check Network tab for API calls

2. **Verify Extension State**
   - chrome://extensions/
   - Check if extension is enabled
   - Click "Errors" if any are shown

3. **Test API Key Manually**
   ```bash
   curl "https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=YOUR_API_KEY" \
     -H 'Content-Type: application/json' \
     -d '{"contents":[{"parts":[{"text":"Hello"}]}]}'
   ```

4. **Reload Extension**
   - chrome://extensions/
   - Click reload icon on the extension
   - Try again

---

## 🎓 How It Works (Technical)

### Architecture
```
User clicks "Scan Page"
    ↓
Popup.js validates API key
    ↓
Content Script injected into page
    ↓
Content Script extracts all text
    ↓
Data sent to Background Service Worker
    ↓
Background batches texts (10 at a time)
    ↓
Each batch sent to Gemini API
    ↓
Languages detected and added to results
    ↓
All results converted to CSV
    ↓
CSV automatically downloaded
    ↓
User sees success message
```

### Data Flow
1. **Extraction**: DOM traversal → Text collection → Deduplication
2. **Detection**: Batching → API calls → Response parsing
3. **Export**: CSV generation → Blob creation → Auto-download

---

**You now have complete control over the extension!** 🎉
