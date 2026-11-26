(() => {
  'use strict';
  globalThis.ContextBridgeExtractors = globalThis.ContextBridgeExtractors || {};
  const SELECTOR_TIERS = [
    '[data-testid*="message"], [data-testid*="answer"], [data-testid*="query"]',
    '.prose, div[class*="markdown"], main article'
  ];

  globalThis.ContextBridgeExtractors.perplexity = {
    name: 'Perplexity',
    // Perplexity uses answer/query test IDs and .prose / markdown blocks across layouts.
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
      if (node.matches('.prose, div[class*="markdown"]')) return 'assistant';
      const classStr = typeof node.className === 'string' ? node.className : '';
      const text = `${node.getAttribute('data-testid') || ''} ${node.getAttribute('aria-label') || ''} ${classStr}`.toLowerCase();
      return text.includes('user') || text.includes('query') ? 'user' : text.includes('assistant') || text.includes('answer') ? 'assistant' : 'unknown';
    },
    getId(node) { return node.getAttribute('data-message-id') || node.id || node.getAttribute('data-testid'); }
  };
})();
