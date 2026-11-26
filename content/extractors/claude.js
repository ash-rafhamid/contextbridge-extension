(() => {
  'use strict';
  globalThis.ContextBridgeExtractors = globalThis.ContextBridgeExtractors || {};
  const SELECTOR_TIERS = [
    '[data-testid="user-message"], .font-claude-response, .font-claude-message, [data-is-streaming]',
    '[data-testid*="message"], [data-testid*="chat-message"]',
    '.human-message, .assistant-message, [class*="user-message"], [class*="claude-response"], main article'
  ];

  // Claude has used data-testid, font-claude-* classes, streaming attributes, and article wrappers across releases.
  globalThis.ContextBridgeExtractors.claude = {
    name: 'Claude',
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
      if (node.hasAttribute('data-is-streaming') || node.matches('.font-claude-response, .font-claude-message, .assistant-message, [class*="claude-response"]')) return 'assistant';
      const classStr = typeof node.className === 'string' ? node.className : '';
      const text = `${node.getAttribute('data-testid') || ''} ${node.getAttribute('aria-label') || ''} ${classStr}`.toLowerCase();
      if (text.includes('human') || text.includes('user')) return 'user';
      if (text.includes('assistant') || text.includes('claude')) return 'assistant';
      return 'unknown';
    },
    getId(node) { return node.getAttribute('data-message-id') || node.id || node.getAttribute('data-testid'); }
  };
})();
