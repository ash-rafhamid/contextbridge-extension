(() => {
  'use strict';
  globalThis.ContextBridgeExtractors = globalThis.ContextBridgeExtractors || {};
  globalThis.ContextBridgeExtractors.gemini = {
    name: 'Google Gemini',
    // Gemini custom elements are preferred; test IDs and articles cover UI redesigns.
    getCandidates() { return document.querySelectorAll('user-query, model-response, [data-testid*="message"], main article'); },
    getRole(node) {
      if (node.matches('user-query') || node.querySelector('user-query')) return 'user';
      if (node.matches('model-response') || node.querySelector('model-response')) return 'assistant';
      const text = `${node.getAttribute('data-testid') || ''} ${node.getAttribute('aria-label') || ''}`.toLowerCase();
      return text.includes('user') || text.includes('query') ? 'user' : text.includes('model') || text.includes('response') ? 'assistant' : 'unknown';
    },
    getId(node) { return node.getAttribute('data-message-id') || node.id; }
  };
})();
