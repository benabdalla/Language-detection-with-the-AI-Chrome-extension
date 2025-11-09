// popup.js - Handles the popup UI interactions

const apiKeyInput = document.getElementById('apiKey');
const scanBtn = document.getElementById('scanBtn');
const statusDiv = document.getElementById('status');
const progressDiv = document.getElementById('progress');

// Load saved API key on popup open
chrome.storage.local.get(['geminiApiKey'], (result) => {
  if (result.geminiApiKey) {
    apiKeyInput.value = result.geminiApiKey;
  }
});

// Save API key when changed
apiKeyInput.addEventListener('blur', () => {
  const apiKey = apiKeyInput.value.trim();
  if (apiKey) {
    chrome.storage.local.set({ geminiApiKey: apiKey });
  }
});

// Handle scan button click
scanBtn.addEventListener('click', async () => {
  const apiKey = apiKeyInput.value.trim();

  if (!apiKey) {
    showStatus('Please enter your Gemini API key first.', 'error');
    return;
  }

  // Save the API key
  await chrome.storage.local.set({ geminiApiKey: apiKey });

  // Disable button and show progress
  scanBtn.disabled = true;
  showStatus('Scanning page and extracting text...', 'info');
  showProgress('Extracting text from page...');

  try {
    // Get active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // Inject content script
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['contentScript.js']
    });

    // Send message to content script to start extraction
    chrome.tabs.sendMessage(tab.id, { action: 'extractText' }, (response) => {
      if (chrome.runtime.lastError) {
        showStatus('Error: ' + chrome.runtime.lastError.message, 'error');
        scanBtn.disabled = false;
        hideProgress();
        return;
      }

      if (response && response.success) {
        const textEntries = response.data;
        showProgress(`Extracted ${textEntries.length} text entries. Detecting languages...`);

        // Send to background script for language detection
        chrome.runtime.sendMessage({
          action: 'detectLanguages',
          data: textEntries,
          apiKey: apiKey
        });
      } else {
        showStatus('Failed to extract text from page.', 'error');
        scanBtn.disabled = false;
        hideProgress();
      }
    });

  } catch (error) {
    showStatus('Error: ' + error.message, 'error');
    scanBtn.disabled = false;
    hideProgress();
  }
});

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'progress') {
    showProgress(message.message);
  } else if (message.action === 'complete') {
    showStatus('✅ Extraction complete — CSV downloaded!', 'success');
    scanBtn.disabled = false;
    hideProgress();
  } else if (message.action === 'error') {
    showStatus('Error: ' + message.message, 'error');
    scanBtn.disabled = false;
    hideProgress();
  }
});

function showStatus(message, type) {
  statusDiv.textContent = message;
  statusDiv.className = type;
}

function showProgress(message) {
  progressDiv.textContent = message;
  progressDiv.style.display = 'block';
}

function hideProgress() {
  progressDiv.style.display = 'none';
}
