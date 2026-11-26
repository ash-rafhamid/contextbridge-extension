(() => {
  'use strict';
  globalThis.ContextBridgeExtractors = globalThis.ContextBridgeExtractors || {};
  const SELECTOR_TIERS = [
    '[data-testid="user-message"], [data-testid="assistant-message"]',
    '.message-bubble',
    '[data-testid*="message"], [data-testid*="conversation"], .response-content-markdown, main article'
  ];

  globalThis.ContextBridgeExtractors.grok = {
    name: 'Grok',
    // Grok and its x.com host can expose data-testid message markers or .message-bubble rows.
    getCandidates() {
      const dom = globalThis.ContextBridgeDOM;
      if (dom?.firstMatchingTier) return dom.firstMatchingTier(SELECTOR_TIERS);
      for (const selector of SELECTOR_TIERS) {
        const found = document.querySelectorAll(selector);
        if (found.length) return found;
      }
      return [];
    },
    getRole(node) {
      if (node.matches('.response-content-markdown') || node.querySelector('.response-content-markdown')) return 'assistant';
      const classStr = typeof node.className === 'string' ? node.className : '';
      const text = `${node.getAttribute('data-testid') || ''} ${node.getAttribute('aria-label') || ''} ${classStr}`.toLowerCase();
      return text.includes('user') ? 'user' : text.includes('assistant') || text.includes('grok') ? 'assistant' : 'unknown';
    },
    getId(node) { return node.getAttribute('data-message-id') || node.id || node.getAttribute('data-testid'); }
  };
})();
