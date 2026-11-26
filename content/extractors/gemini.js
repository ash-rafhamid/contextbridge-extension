(() => {
  'use strict';
  globalThis.ContextBridgeExtractors = globalThis.ContextBridgeExtractors || {};
  const SELECTOR_TIERS = [
    'user-query, model-response',
    '.user-query, .model-response, .gemini-response, message-content',
    '[data-testid*="message"], [data-testid*="user"], [data-testid*="response"], main article'
  ];

  globalThis.ContextBridgeExtractors.gemini = {
    name: 'Google Gemini',
    // Gemini custom elements and shadow roots are queried deeply; test IDs and articles cover UI redesigns.
    getCandidates() {
      const dom = globalThis.ContextBridgeDOM;
      if (dom?.firstMatchingTier) return dom.firstMatchingTier(SELECTOR_TIERS, document, { deep: true });
      for (const selector of SELECTOR_TIERS) {
        const found = document.querySelectorAll(selector);
        if (found.length) return found;
      }
      return [];
    },
    getRole(node) {
      if (node.matches('user-query, .user-query') || node.querySelector('user-query')) return 'user';
      if (node.matches('model-response, .model-response, .gemini-response') || node.querySelector('model-response')) return 'assistant';
      const classStr = typeof node.className === 'string' ? node.className : '';
      const text = `${node.getAttribute('data-testid') || ''} ${node.getAttribute('aria-label') || ''} ${classStr}`.toLowerCase();
      return text.includes('user') || text.includes('query') ? 'user' : text.includes('model') || text.includes('response') || text.includes('gemini') ? 'assistant' : 'unknown';
    },
    getId(node) { return node.getAttribute('data-message-id') || node.id || node.getAttribute('data-testid'); }
  };
})();
