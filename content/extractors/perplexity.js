(() => {
  'use strict';
  globalThis.ContextBridgeExtractors = globalThis.ContextBridgeExtractors || {};
  globalThis.ContextBridgeExtractors.perplexity = {
    name: 'Perplexity',
    // Perplexity calls assistant turns answers in some layouts, hence both fallbacks.
    getCandidates() { return document.querySelectorAll('[data-testid*="message"], [data-testid*="answer"], main article'); },
    getRole(node) {
      const text = `${node.getAttribute('data-testid') || ''} ${node.getAttribute('aria-label') || ''} ${node.className || ''}`.toLowerCase();
      return text.includes('user') || text.includes('query') ? 'user' : text.includes('assistant') || text.includes('answer') ? 'assistant' : 'unknown';
    },
    getId(node) { return node.getAttribute('data-message-id') || node.id; }
  };
})();
