// config.js - Configuration options for the extension

/**
 * CONFIGURATION FILE
 * Modify these settings to customize the extension's behavior
 */

const CONFIG = {
  // API Settings
  api: {
    // Gemini API endpoint - using stable v1 API
    endpoint: 'https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent',
    
    // Model to use (gemini-2.5-flash is the latest stable free model)
    model: 'gemini-2.5-flash',
    
    // Temperature for language detection (lower = more deterministic)
    temperature: 0.1,
    
    // Max tokens for API response
    maxOutputTokens: 1000,
  },

  // Processing Settings
  processing: {
    // Number of texts to process per API call (batch size)
    batchSize: 10,
    
    // Maximum entries to process (prevents timeouts on huge pages)
    maxEntries: 500,
    
    // Delay between API batches (milliseconds) - helps avoid rate limiting
    batchDelay: 500,
    
    // Maximum text length to include in detection (characters)
    maxTextLength: 200,
  },

  // Extraction Settings
  extraction: {
    // Attributes to extract text from
    textAttributes: [
      'alt',
      'title',
      'placeholder',
      'aria-label',
      'aria-description',
      'data-text',
      'data-title',
      'data-tooltip'
    ],
    
    // Whether to extract from script tags
    includeScripts: true,
    
    // Whether to extract from style tags
    includeStyles: true,
    
    // Whether to extract from HTML comments
    includeComments: true,
    
    // Whether to extract from meta tags
    includeMeta: true,
    
    // Maximum script content length to include (characters)
    maxScriptLength: 1000,
    
    // Maximum style content length to include (characters)
    maxStyleLength: 500,
  },

  // CSV Settings
  csv: {
    // CSV filename
    filename: 'results.csv',
    
    // CSV delimiter
    delimiter: ',',
    
    // Include header row
    includeHeader: true,
    
    // Quote all fields
    quoteAll: true,
  },

  // UI Settings
  ui: {
    // Show progress messages
    showProgress: true,
    
    // Auto-close popup after download (milliseconds, 0 = don't close)
    autoCloseDelay: 0,
  }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
