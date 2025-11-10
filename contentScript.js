// contentScript.js - Extracts all text from the webpage

/**
 * Gets the CSS selector path for an element
 */
function getCssSelector(element) {
  if (!(element instanceof Element)) return '';
  
  const path = [];
  while (element.nodeType === Node.ELEMENT_NODE) {
    let selector = element.nodeName.toLowerCase();
    
    if (element.id) {
      selector += '#' + element.id;
      path.unshift(selector);
      break;
    } else {
      let sibling = element;
      let nth = 1;
      
      while (sibling.previousElementSibling) {
        sibling = sibling.previousElementSibling;
        if (sibling.nodeName.toLowerCase() === selector) nth++;
      }
      
      if (nth !== 1) selector += ':nth-of-type(' + nth + ')';
    }
    
    path.unshift(selector);
    element = element.parentNode;
  }
  
  return path.join(' > ');
}

/**
 * Checks if an element is hidden
 */
function isHidden(element) {
  const style = window.getComputedStyle(element);
  return (
    style.display === 'none' ||
    style.visibility === 'hidden' ||
    style.opacity === '0' ||
    element.offsetParent === null
  );
}

/**
 * Extracts text from attributes
 */
function extractAttributeText(element) {
  const attributes = ['alt', 'title', 'placeholder', 'aria-label', 'aria-description', 'data-text'];
  const texts = [];
  
  attributes.forEach(attr => {
    const value = element.getAttribute(attr);
    if (value && value.trim()) {
      texts.push({
        text: value.trim(),
        tag: element.tagName.toLowerCase(),
        selector: getCssSelector(element),
        source: `attribute:${attr}`
      });
    }
  });
  
  return texts;
}

/**
 * Extracts all text from the page
 */
function extractAllText() {
  const results = [];
  const processedTexts = new Set(); // Avoid duplicates
  
  // 1. Extract from all elements (visible and hidden)
  const allElements = document.querySelectorAll('*');
  
  allElements.forEach(element => {
    // Skip script and style tags for direct text (we'll handle them separately)
    if (element.tagName === 'SCRIPT' || element.tagName === 'STYLE') {
      return;
    }
    
    // Extract direct text content (only direct children text nodes)
    const childNodes = element.childNodes;
    childNodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent.trim();
        if (text && !processedTexts.has(text)) {
          processedTexts.add(text);
          const hidden = isHidden(element);
          results.push({
            text: text,
            tag: element.tagName.toLowerCase(),
            selector: getCssSelector(element),
            hidden: hidden,
            visible: !hidden  // Explicitly mark if visible
          });
        }
      }
    });
    
    // ALSO extract innerText/textContent directly from the element itself
    // This catches text in elements with display:inline-block, etc.
    const directText = element.innerText?.trim() || element.textContent?.trim();
    if (directText && !processedTexts.has(directText) && element.children.length === 0) {
      processedTexts.add(directText);
      const hidden = isHidden(element);
      results.push({
        text: directText,
        tag: element.tagName.toLowerCase(),
        selector: getCssSelector(element),
        hidden: hidden,
        visible: !hidden
      });
    }
    
    // Extract text from attributes
    const attrTexts = extractAttributeText(element);
    attrTexts.forEach(item => {
      if (!processedTexts.has(item.text)) {
        processedTexts.add(item.text);
        results.push(item);
      }
    });
  });
  
  // 1.5. Extract values from input fields (if not empty)
  const inputs = document.querySelectorAll('input, textarea, select');
  inputs.forEach(input => {
    const value = input.value?.trim();
    
    // Skip if empty
    if (!value) return;
    
    // Skip ASP.NET ViewState and similar encoded fields
    const name = input.name?.toLowerCase() || '';
    const id = input.id?.toLowerCase() || '';
    const skipPatterns = [
      '__viewstate',
      '__viewstategenerator',
      '__eventvalidation',
      '__eventtarget',
      '__eventargument',
      '__previouspage',
      '__scrollposition',
      'csrf',
      'token',
      '_token'
    ];
    
    // Check if input should be skipped
    const shouldSkip = skipPatterns.some(pattern => 
      name.includes(pattern) || id.includes(pattern)
    );
    
    if (shouldSkip) return;
    
    // Skip if value looks like encoded data (base64, long random strings)
    if (value.length > 100 && !/\s/.test(value)) {
      // Likely encoded/serialized data
      return;
    }
    
    if (!processedTexts.has(value)) {
      processedTexts.add(value);
      results.push({
        text: value,
        tag: input.tagName.toLowerCase(),
        selector: getCssSelector(input),
        source: 'input-value'
      });
      
      // Also get associated label text (even if hidden)
      // Try to find label by 'for' attribute
      if (input.id) {
        const label = document.querySelector(`label[for="${input.id}"]`);
        if (label) {
          const labelText = label.textContent.trim();
          if (labelText && !processedTexts.has(labelText)) {
            processedTexts.add(labelText);
            results.push({
              text: labelText,
              tag: 'label',
              selector: getCssSelector(label),
              source: 'input-label',
              hidden: isHidden(label),
              relatedTo: getCssSelector(input)
            });
          }
        }
      }
      
      // Try to find parent label
      const parentLabel = input.closest('label');
      if (parentLabel) {
        const labelText = parentLabel.textContent.trim();
        if (labelText && !processedTexts.has(labelText)) {
          processedTexts.add(labelText);
          results.push({
            text: labelText,
            tag: 'label',
            selector: getCssSelector(parentLabel),
            source: 'input-parent-label',
            hidden: isHidden(parentLabel),
            relatedTo: getCssSelector(input)
          });
        }
      }
      
      // Try to find nearby span (previous or next sibling)
      let sibling = input.previousElementSibling;
      if (sibling && sibling.tagName === 'SPAN') {
        const spanText = sibling.textContent.trim();
        if (spanText && !processedTexts.has(spanText)) {
          processedTexts.add(spanText);
          results.push({
            text: spanText,
            tag: 'span',
            selector: getCssSelector(sibling),
            source: 'input-sibling-span',
            hidden: isHidden(sibling),
            relatedTo: getCssSelector(input)
          });
        }
      }
      
      sibling = input.nextElementSibling;
      if (sibling && sibling.tagName === 'SPAN') {
        const spanText = sibling.textContent.trim();
        if (spanText && !processedTexts.has(spanText)) {
          processedTexts.add(spanText);
          results.push({
            text: spanText,
            tag: 'span',
            selector: getCssSelector(sibling),
            source: 'input-sibling-span',
            hidden: isHidden(sibling),
            relatedTo: getCssSelector(input)
          });
        }
      }
    }
  });
  
  // 1.6. Extract selected option text from select dropdowns
  const selects = document.querySelectorAll('select');
  selects.forEach(select => {
    // Get the selected option(s)
    const selectedOptions = select.selectedOptions;
    if (selectedOptions && selectedOptions.length > 0) {
      Array.from(selectedOptions).forEach(option => {
        const optionText = option.textContent.trim();
        if (optionText && !processedTexts.has(optionText)) {
          processedTexts.add(optionText);
          results.push({
            text: optionText,
            tag: 'select-option',
            selector: getCssSelector(select),
            source: 'select-selected-option'
          });
        }
      });
    }
    
    // Also get the label for the select
    if (select.id) {
      const label = document.querySelector(`label[for="${select.id}"]`);
      if (label) {
        const labelText = label.textContent.trim();
        if (labelText && !processedTexts.has(labelText)) {
          processedTexts.add(labelText);
          results.push({
            text: labelText,
            tag: 'label',
            selector: getCssSelector(label),
            source: 'select-label',
            relatedTo: getCssSelector(select)
          });
        }
      }
    }
  });
  
  // 1.7. Extract table headers
  const tableHeaders = document.querySelectorAll('th');
  tableHeaders.forEach(th => {
    const headerText = th.textContent.trim();
    if (headerText && !processedTexts.has(headerText)) {
      processedTexts.add(headerText);
      results.push({
        text: headerText,
        tag: 'th',
        selector: getCssSelector(th),
        source: 'table-header'
      });
    }
  });
  
  // 2. Extract text from script tags (only innerHTML and alert strings)
  const scripts = document.querySelectorAll('script');
  scripts.forEach(script => {
    const scriptContent = script.textContent.trim();
    if (!scriptContent) return;
    
    // Extract text from innerHTML assignments: innerHTML = "text" or innerHTML = 'text'
    const innerHTMLMatches = scriptContent.matchAll(/innerHTML\s*=\s*["']([^"']+)["']/gi);
    for (const match of innerHTMLMatches) {
      const text = match[1].trim();
      if (text && !processedTexts.has(text)) {
        processedTexts.add(text);
        results.push({
          text: text,
          tag: 'script',
          selector: getCssSelector(script),
          source: 'script-innerHTML'
        });
      }
    }
    
    // Extract text from alert() calls: alert("text") or alert('text')
    const alertMatches = scriptContent.matchAll(/alert\s*\(\s*["']([^"']+)["']\s*\)/gi);
    for (const match of alertMatches) {
      const text = match[1].trim();
      if (text && !processedTexts.has(text)) {
        processedTexts.add(text);
        results.push({
          text: text,
          tag: 'script',
          selector: getCssSelector(script),
          source: 'script-alert'
        });
      }
    }
    
    // Extract text from console.log() calls: console.log("text") or console.log('text')
    const consoleMatches = scriptContent.matchAll(/console\.log\s*\(\s*["']([^"']+)["']\s*\)/gi);
    for (const match of consoleMatches) {
      const text = match[1].trim();
      if (text && !processedTexts.has(text)) {
        processedTexts.add(text);
        results.push({
          text: text,
          tag: 'script',
          selector: getCssSelector(script),
          source: 'script-console'
        });
      }
    }
    
    // Extract strings from variable assignments: var/let/const text = "value"
    const stringMatches = scriptContent.matchAll(/(?:var|let|const)\s+\w+\s*=\s*["']([^"']{10,})["']/gi);
    for (const match of stringMatches) {
      const text = match[1].trim();
      // Only include if it looks like readable text (contains spaces and common words)
      if (text && text.includes(' ') && !processedTexts.has(text)) {
        processedTexts.add(text);
        results.push({
          text: text,
          tag: 'script',
          selector: getCssSelector(script),
          source: 'script-variable'
        });
      }
    }
  });
  
  // 3. Extract from style tags
  const styles = document.querySelectorAll('style');
  styles.forEach(style => {
    const text = style.textContent.trim();
    if (text && !processedTexts.has(text)) {
      processedTexts.add(text);
      results.push({
        text: text.substring(0, 500), // Limit style content
        tag: 'style',
        selector: getCssSelector(style),
        source: 'style'
      });
    }
  });
  
  // 4. Extract from HTML comments
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_COMMENT,
    null,
    false
  );
  
  let commentNode;
  while (commentNode = walker.nextNode()) {
    const text = commentNode.textContent.trim();
    if (text && !processedTexts.has(text)) {
      processedTexts.add(text);
      results.push({
        text: text,
        tag: 'comment',
        selector: 'comment',
        source: 'comment'
      });
    }
  }
  
  // 5. Extract from meta tags
  const metaTags = document.querySelectorAll('meta[name], meta[property]');
  metaTags.forEach(meta => {
    const content = meta.getAttribute('content');
    if (content && content.trim() && !processedTexts.has(content)) {
      processedTexts.add(content);
      results.push({
        text: content.trim(),
        tag: 'meta',
        selector: getCssSelector(meta),
        source: 'meta'
      });
    }
  });
  
  // Filter out empty or whitespace-only entries
  return results.filter(item => item.text && item.text.trim().length > 0);
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'extractText') {
    try {
      const textEntries = extractAllText();
      sendResponse({ success: true, data: textEntries });
    } catch (error) {
      sendResponse({ success: false, error: error.message });
    }
  }
  return true; // Keep the message channel open for async response
});
