# 🌍 Language Detection Text Extractor - Chrome Extension

A powerful Chrome extension that scans any webpage, extracts all text (visible and hidden), detects languages using Google Gemini AI, and exports results to CSV.

## ✨ Features

- **Comprehensive Text Extraction**:
  - Visible HTML elements
  - Hidden elements (display:none, visibility:hidden, opacity:0, off-screen)
  - `<script>` and `<style>` tags content
  - HTML comments
  - Attributes: alt, title, placeholder, aria-label, etc.
  - Meta tags

- **AI-Powered Language Detection**:
  - Uses Google Gemini free API
  - Batch processing for efficiency
  - Supports 100+ languages

- **CSV Export**:
  - Automatically downloads `results.csv`
  - Columns: text, tag, selector, language
  - Properly escaped for Excel/Google Sheets

- **Optimized Performance**:
  - Handles large pages efficiently
  - Processes up to 500 entries
  - Rate-limiting to avoid API throttling

## 📋 Prerequisites

1. **Google Gemini API Key** (FREE):
   - Visit: https://ai.google.dev
   - Click "Get API Key"
   - Sign in with your Google account
   - Create a new project or select existing
   - Enable the Gemini API
   - Copy your API key

## 🚀 Installation Instructions

### Step 1: Load the Extension in Chrome

1. **Open Chrome** and navigate to:
   ```
   chrome://extensions/
   ```

2. **Enable Developer Mode**:
   - Toggle the switch in the top-right corner

3. **Load Unpacked Extension**:
   - Click "Load unpacked" button
   - Navigate to this folder: `c:\Users\moote\OneDrive\Bureau\iadetectedlanguage`
   - Click "Select Folder"

4. **Verify Installation**:
   - You should see "Language Detection Text Extractor" in your extensions list
   - The extension icon will appear in your Chrome toolbar

### Step 2: Add Extension Icons (Optional)

The extension references icon files. Create simple placeholder icons or use these steps:

1. Create three PNG files (or download any icon):
   - `icon16.png` (16x16 pixels)
   - `icon48.png` (48x48 pixels)
   - `icon128.png` (128x128 pixels)

2. Place them in the extension folder

**Quick Icon Solution**: You can use any globe or language icon from the internet, or create colored squares in Paint/Photoshop.

## 📖 How to Use

### First-Time Setup:

1. **Click the extension icon** in Chrome toolbar
2. **Enter your Gemini API Key** in the input field
3. The key will be saved automatically

### Scanning a Page:

1. **Navigate to any webpage** you want to analyze
2. **Click the extension icon**
3. **Click "Scan Page" button**
4. **Wait for processing**:
   - You'll see progress messages
   - Text extraction: ~1-2 seconds
   - Language detection: varies by page size
5. **CSV Downloaded**:
   - Look for `results.csv` in your Downloads folder
   - Success message appears in popup

## 📊 CSV Output Format

| text | tag | selector | language |
|------|-----|----------|----------|
| "Hello World" | h1 | html > body > div > h1 | en |
| "Bonjour" | p | html > body > div > p:nth-of-type(2) | fr |
| "こんにちは" | span | html > body > div > span#greeting | ja |

## 🔧 Technical Details

### Files Structure:

```
iadetectedlanguage/
├── manifest.json          # Extension configuration (Manifest V3)
├── popup.html            # Extension popup UI
├── popup.js              # Popup logic and event handlers
├── contentScript.js      # Text extraction from webpage
├── background.js         # Service worker for API calls and CSV generation
├── README.md             # This file
└── icon*.png            # Extension icons (16, 48, 128px)
```

### How It Works:

1. **Content Script** (`contentScript.js`):
   - Injected into active webpage
   - Traverses DOM tree
   - Extracts text from all sources
   - Returns data to popup

2. **Background Service Worker** (`background.js`):
   - Receives extracted text
   - Batches texts for API efficiency
   - Calls Gemini API for language detection
   - Generates CSV file
   - Triggers download

3. **Popup** (`popup.html` + `popup.js`):
   - User interface
   - Stores API key
   - Coordinates the scanning process
   - Shows progress and status

## 🎯 Testing the Extension

### Test on Simple Page:

1. Create a test HTML file or use this online page:
   ```
   data:text/html,<html><body><h1>Hello World</h1><p>Bonjour</p><span style="display:none">Hidden text</span></body></html>
   ```

2. Paste the above URL in Chrome
3. Click the extension icon and scan

### Test on Real Websites:

- Wikipedia (multilingual content)
- News sites (rich content)
- Your own websites

## ⚙️ Configuration

### Adjust Processing Limits:

In `background.js`, modify:
```javascript
const BATCH_SIZE = 10;     // Texts per API call
const maxEntries = 500;    // Maximum entries to process
```

### API Rate Limiting:

Adjust delay between batches in `background.js`:
```javascript
await new Promise(resolve => setTimeout(resolve, 500)); // 500ms delay
```

## 🐛 Troubleshooting

### "Please enter your Gemini API key first"
- Get a free key from: https://ai.google.dev
- Make sure you entered it correctly (no spaces)

### "Gemini API error: ..."
- Check if your API key is valid
- Ensure you've enabled the Gemini API in Google Cloud Console
- Check your API quota (free tier has limits)

### No CSV Downloaded:
- Check Chrome's download settings
- Look in your default Downloads folder
- Check if popup blocker is interfering

### Extension Not Working:
- Reload the extension: chrome://extensions/ → Click reload icon
- Check browser console for errors (F12)
- Ensure you're not on restricted pages (chrome://, chrome-extension://, etc.)

### Large Pages Timing Out:
- Extension limits to 500 entries by default
- Reduce `maxEntries` in background.js if needed
- Some very large pages may take 1-2 minutes

## 📝 Notes

- **Free Gemini API** has rate limits (60 requests/minute)
- Extension processes texts in batches to respect limits
- Very large pages are automatically limited to 500 entries
- Hidden elements are detected but still extracted
- Duplicate texts are automatically removed

## 🔒 Privacy

- API key stored locally in Chrome storage
- No data sent to any server except Google Gemini API
- All processing happens in your browser
- CSV file stays on your computer

## 📄 License

This extension is provided as-is for educational and personal use.

## 🎉 You're All Set!

The extension is now ready to use. Happy text extracting! 🚀
