(() => {
  'use strict';
  const SELECTOR_TIERS = [
    '[data-chatgpt-search-unit-key]',
    '[data-content-search-unit-key]',
    '[data-user-message-bubble="true"], [data-response-body]',
    '[data-markdown-text-tone="user-message"], [data-markdown-text-style="assistant-message"]',
    '[data-message-author-role]',
    'article[data-testid*="conversation-turn"], main article'
  ];

  // Supports both current virtualized search-unit DOM and legacy ChatGPT markers.
  globalThis.ContextBridgeExtractors = globalThis.ContextBridgeExtractors || {};
  globalThis.ContextBridgeExtractors.chatgpt = {
    name: 'ChatGPT',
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
      const unitKey = (node.getAttribute('data-chatgpt-search-unit-key') || node.getAttribute('data-content-search-unit-key') || '').toLowerCase();
      if (unitKey.endsWith(':user') || unitKey.endsWith(':u')) return 'user';
      if (unitKey.endsWith(':assistant') || unitKey.endsWith(':a')) return 'assistant';
      if (unitKey.endsWith(':system')) return 'system';

      const convRoleEl = node.matches('[data-conversation-role]') ? node : node.querySelector('[data-conversation-role]');
      const convRole = convRoleEl?.getAttribute('data-conversation-role')?.toLowerCase();
      if (convRole === 'user' || convRole === 'assistant' || convRole === 'system') return convRole;

      if (node.matches('[data-user-message-bubble="true"], [data-markdown-text-tone="user-message"]') || node.querySelector('[data-user-message-bubble="true"]')) return 'user';
      if (node.matches('[data-response-body], [data-markdown-text-style="assistant-message"], [data-dil-response]') || node.querySelector('[data-response-body], [data-dil-response]')) return 'assistant';

      const marked = node.matches('[data-message-author-role]') ? node : node.querySelector('[data-message-author-role]');
      const role = marked?.getAttribute('data-message-author-role');
      if (role === 'user' || role === 'assistant' || role === 'system') return role;

      const label = `${node.getAttribute('data-testid') || ''} ${node.getAttribute('aria-label') || ''}`.toLowerCase();
      return label.includes('user') ? 'user' : label.includes('assistant') ? 'assistant' : 'unknown';
    },
    getId(node) {
      return (
        node.getAttribute('data-message-id') ||
        node.getAttribute('data-chatgpt-search-unit-key') ||
        node.getAttribute('data-content-search-unit-key') ||
        node.getAttribute('data-response-body') ||
        node.getAttribute('data-chatgpt-selection-message-id') ||
        node.getAttribute('data-chatgpt-search-message-ids') ||
        node.id ||
        node.getAttribute('data-testid')
      );
    }
  };
})();
