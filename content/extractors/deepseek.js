(() => {
  'use strict';
  globalThis.ContextBridgeExtractors = globalThis.ContextBridgeExtractors || {};
  globalThis.ContextBridgeExtractors.deepseek = {
    name: 'DeepSeek',
    // A test ID is preferred. The class match is a last-resort fallback because
    // DeepSeek's message wrappers have changed more often than semantic markers.
    getCandidates() { return document.querySelectorAll('[data-testid*="message"], [class*="message"], main article'); },
    getRole(node) {
      const text = `${node.className || ''} ${node.getAttribute('data-testid') || ''} ${node.getAttribute('aria-label') || ''}`.toLowerCase();
      return text.includes('user') ? 'user' : text.includes('assistant') || text.includes('response') ? 'assistant' : 'unknown';
    },
    getId(node) { return node.getAttribute('data-message-id') || node.id; }
  };
})();
