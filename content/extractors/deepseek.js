(() => {
  'use strict';
  globalThis.ContextBridgeExtractors = globalThis.ContextBridgeExtractors || {};
  const SELECTOR_TIERS = [
    '.ds-message',
    '[data-testid*="message"], .ds-markdown',
    '[class*="message"], main article'
  ];

  globalThis.ContextBridgeExtractors.deepseek = {
    name: 'DeepSeek',
    // DeepSeek currently marks message turns with .ds-message and assistant markdown with .ds-markdown.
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
      if (node.classList?.contains('ds-message')) {
        return node.querySelector('.ds-markdown, .ds-assistant-message-main-content, .ds-think-content') ? 'assistant' : 'user';
      }
      if (node.matches('.ds-markdown, .ds-assistant-message-main-content')) return 'assistant';
      const classStr = typeof node.className === 'string' ? node.className : '';
      const text = `${classStr} ${node.getAttribute('data-testid') || ''} ${node.getAttribute('aria-label') || ''}`.toLowerCase();
      return text.includes('user') ? 'user' : text.includes('assistant') || text.includes('response') ? 'assistant' : 'unknown';
    },
    getId(node) { return node.getAttribute('data-message-id') || node.id || node.getAttribute('data-testid'); }
  };
})();
