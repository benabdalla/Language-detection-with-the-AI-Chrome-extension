// background.js - Service worker for language detection and CSV generation

/**
 * Detects language using Google Gemini API
 * Batches multiple texts for efficiency
 */
async function detectLanguageBatch(texts, apiKey) {
  // Use the stable v1 API with gemini-2.5-flash model
  const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  
  // Create a prompt for batch detection
  const prompt = `Detect the language of each text below. Return ONLY a JSON array with the detected language code (ISO 639-1, e.g., "en", "fr", "es", "de", "ja", "zh", etc.) for each text in order. If you cannot detect the language or the text is code/gibberish, return "unknown".

Texts to analyze:
${texts.map((t, i) => `${i + 1}. ${t.substring(0, 200)}`).join('\n')}

Return format: ["en", "fr", "es", ...]`;

  try {
    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 1000,
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Gemini API error: ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    
    // Extract JSON array from response
    const jsonMatch = resultText.match(/\[.*?\]/s);
    if (jsonMatch) {
      const languages = JSON.parse(jsonMatch[0]);
      return languages;
    }
    
    // Fallback: return unknown for all
    return texts.map(() => 'unknown');
    
  } catch (error) {
    console.error('Language detection error:', error);
    // Return unknown for all texts on error
    return texts.map(() => 'unknown');
  }
}

/**
 * Process text entries in batches
 */
async function processTextEntries(entries, apiKey, sendProgress) {
  const BATCH_SIZE = 10; // Process 10 texts at a time
  const results = [];
  
  for (let i = 0; i < entries.length; i += BATCH_SIZE) {
    const batch = entries.slice(i, i + BATCH_SIZE);
    const texts = batch.map(entry => entry.text);
    
    sendProgress(`Detecting languages... ${Math.min(i + BATCH_SIZE, entries.length)}/${entries.length}`);
    
    try {
      const languages = await detectLanguageBatch(texts, apiKey);
      
      batch.forEach((entry, idx) => {
        results.push({
          text: entry.text,
          tag: entry.tag,
          selector: entry.selector,
          language: languages[idx] || 'unknown'
        });
      });
      
      // Small delay to avoid rate limiting
      if (i + BATCH_SIZE < entries.length) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
    } catch (error) {
      console.error('Batch processing error:', error);
      // Add entries with unknown language
      batch.forEach(entry => {
        results.push({
          text: entry.text,
          tag: entry.tag,
          selector: entry.selector,
          language: 'unknown'
        });
      });
    }
  }
  
  return results;
}

/**
 * Converts results to CSV format
 */
function convertToCSV(results) {
  const headers = ['text', 'tag', 'selector', 'language'];
  const csvRows = [headers.join(',')];
  
  results.forEach(row => {
    const values = [
      `"${row.text.replace(/"/g, '""')}"`, // Escape quotes in text
      `"${row.tag}"`,
      `"${row.selector.replace(/"/g, '""')}"`,
      `"${row.language}"`
    ];
    csvRows.push(values.join(','));
  });
  
  return csvRows.join('\n');
}

/**
 * Downloads CSV file
 */
function downloadCSV(csvContent, filename = 'results.csv') {
  // Service workers don't support URL.createObjectURL, so use data URL instead
  // Use a simpler encoding that handles UTF-8 properly
  const percentEncodedContent = encodeURIComponent(csvContent);
  const dataUrl = `data:text/csv;charset=utf-8,${percentEncodedContent}`;
  
  chrome.downloads.download({
    url: dataUrl,
    filename: filename,
    saveAs: false
  }, (downloadId) => {
    if (chrome.runtime.lastError) {
      console.error('Download error:', chrome.runtime.lastError);
    } else {
      console.log('CSV downloaded with ID:', downloadId);
    }
  });
}

/**
 * Send progress message to popup
 */
function sendProgressMessage(message) {
  chrome.runtime.sendMessage({ action: 'progress', message: message });
}

/**
 * Send completion message to popup
 */
function sendCompleteMessage() {
  chrome.runtime.sendMessage({ action: 'complete' });
}

/**
 * Send error message to popup
 */
function sendErrorMessage(error) {
  chrome.runtime.sendMessage({ action: 'error', message: error });
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'detectLanguages') {
    const { data, apiKey } = message;
    
    // Process asynchronously
    (async () => {
      try {
        // Limit processing for very large pages
        const maxEntries = 500;
        let entriesToProcess = data;
        
        if (data.length > maxEntries) {
          sendProgressMessage(`Page has ${data.length} entries. Processing first ${maxEntries}...`);
          entriesToProcess = data.slice(0, maxEntries);
        }
        
        const results = await processTextEntries(entriesToProcess, apiKey, sendProgressMessage);
        
        sendProgressMessage('Generating CSV file...');
        const csvContent = convertToCSV(results);
        
        sendProgressMessage('Downloading CSV...');
        downloadCSV(csvContent);
        
        // Wait a bit before sending completion message
        setTimeout(() => {
          sendCompleteMessage();
        }, 500);
        
      } catch (error) {
        console.error('Error processing text entries:', error);
        sendErrorMessage(error.message);
      }
    })();
    
    return true; // Keep message channel open
  }
});

console.log('Language Detection Extension - Background Service Worker Loaded');
