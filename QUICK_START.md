# 🚀 QUICK START GUIDE

## ⚡ 3-Minute Setup

### Step 1: Get Your FREE Gemini API Key (2 minutes)
1. Go to: **https://ai.google.dev**
2. Click **"Get API Key"** (top right)
3. Sign in with Google
4. Click **"Create API Key"**
5. **Copy** the key (starts with "AIza...")

### Step 2: Load Extension in Chrome (1 minute)
1. Open Chrome
2. Go to: **chrome://extensions/**
3. Enable **"Developer mode"** (toggle top-right)
4. Click **"Load unpacked"**
5. Select this folder: `c:\Users\moote\OneDrive\Bureau\iadetectedlanguage`
6. Done! ✅

### Step 3: Test It! (30 seconds)
1. Open **test.html** in Chrome (double-click it)
2. Click the **extension icon** in toolbar
3. **Paste your API key**
4. Click **"Scan Page"**
5. Wait ~10-20 seconds
6. **results.csv** downloads automatically! 🎉

---

## 📂 Files You Created

✅ `manifest.json` - Extension configuration  
✅ `popup.html` - User interface  
✅ `popup.js` - UI logic  
✅ `contentScript.js` - Text extraction  
✅ `background.js` - Language detection & CSV generation  
✅ `icon16.png`, `icon48.png`, `icon128.png` - Icons  
✅ `test.html` - Test page with 10 languages  
✅ `README.md` - Full documentation  

---

## 🎯 What Gets Extracted

✓ **Visible text** (paragraphs, headings, divs, spans...)  
✓ **Hidden elements** (display:none, visibility:hidden, opacity:0)  
✓ **Off-screen elements** (position: absolute; left: -9999px)  
✓ **Attributes** (alt, title, placeholder, aria-label...)  
✓ **Script tags** (JavaScript comments and strings)  
✓ **Style tags** (CSS comments)  
✓ **HTML comments** (<!-- like this -->)  
✓ **Meta tags** (descriptions, keywords...)  

---

## 📊 CSV Output Example

```csv
text,tag,selector,language
"Hello World",h1,html > body > div > h1,en
"Bonjour tout le monde",p,html > body > div > p:nth-of-type(2),fr
"こんにちは世界",span,html > body > div > span#greeting,ja
"This is hidden text",div,html > body > div.hidden,en
```

---

## 🔧 Troubleshooting

**Extension not showing?**
→ Check chrome://extensions/ - it should be enabled

**"Please enter your Gemini API key first"**
→ Get free key from: https://ai.google.dev

**API Error?**
→ Make sure you've enabled the Gemini API in your Google Cloud Console

**No CSV downloaded?**
→ Check your Chrome Downloads folder (Ctrl+J)

**Large page timing out?**
→ Extension limits to 500 entries (configurable in background.js)

---

## 💡 Pro Tips

🔹 **Save your API key once** - it's stored automatically  
🔹 **Test on test.html first** - ensures everything works  
🔹 **Large pages** - may take 1-2 minutes (be patient!)  
🔹 **Rate limits** - Free Gemini API: 60 requests/minute  
🔹 **Batch processing** - Extension processes 10 texts at a time  

---

## 📝 Using on Real Websites

Try these sites to see it in action:
- **Wikipedia** (multi-language content)
- **News sites** (rich text, images with alt tags)
- **Your own projects**

---

## 🎉 You're Done!

The extension is **production-ready** and includes:
- ✅ Manifest V3 (latest standard)
- ✅ Clean, commented code
- ✅ Error handling
- ✅ Progress indicators
- ✅ Efficient batch processing
- ✅ Free API (no costs!)
- ✅ CSV auto-download

**Enjoy extracting and analyzing text from any webpage!** 🚀

---

## 📞 Need Help?

1. Check **README.md** for full documentation
2. Review **test.html** for examples
3. Check browser console (F12) for errors
4. Verify API key at: https://ai.google.dev

**Happy scanning!** 🌍
