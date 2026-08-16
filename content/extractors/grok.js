(() => {
  'use strict';
  globalThis.ContextBridgeExtractors = globalThis.ContextBridgeExtractors || {};
  globalThis.ContextBridgeExtractors.grok = {
    name: 'Grok',
    // Grok and its x.com host can expose either message or conversation test IDs.
    getCandidates() { return document.querySelectorAll('[data-testid*="message"], [data-testid*="conversation"], main article'); },
    getRole(node) {
      const text = `${node.getAttribute('data-testid') || ''} ${node.getAttribute('aria-label') || ''} ${node.className || ''}`.toLowerCase();
      return text.includes('user') ? 'user' : text.includes('assistant') || text.includes('grok') ? 'assistant' : 'unknown';
    },
    getId(node) { return node.getAttribute('data-message-id') || node.id; }
  };
})();
