(() => {
  'use strict';
  globalThis.ContextBridgeExtractors = globalThis.ContextBridgeExtractors || {};
  // Claude has used both data-testid and semantic article wrappers across releases.
  globalThis.ContextBridgeExtractors.claude = {
    name: 'Claude',
    getCandidates() { return document.querySelectorAll('[data-testid*="message"], [data-testid*="chat-message"], main article'); },
    getRole(node) {
      const text = `${node.getAttribute('data-testid') || ''} ${node.getAttribute('aria-label') || ''}`.toLowerCase();
      if (text.includes('human') || text.includes('user')) return 'user';
      if (text.includes('assistant') || text.includes('claude')) return 'assistant';
      return 'unknown';
    },
    getId(node) { return node.getAttribute('data-message-id') || node.id || node.getAttribute('data-testid'); }
  };
})();
