(() => {
  'use strict';
  // data-message-author-role is ChatGPT's most stable public message marker. Articles
  // cover UI variants where that attribute is nested below the message wrapper.
  globalThis.ContextBridgeExtractors = globalThis.ContextBridgeExtractors || {};
  globalThis.ContextBridgeExtractors.chatgpt = {
    name: 'ChatGPT',
    getCandidates() {
      return document.querySelectorAll('[data-message-author-role], article[data-testid*="conversation-turn"], main article');
    },
    getRole(node) {
      const marked = node.matches('[data-message-author-role]') ? node : node.querySelector('[data-message-author-role]');
      const role = marked?.getAttribute('data-message-author-role');
      if (role === 'user' || role === 'assistant' || role === 'system') return role;
      const label = `${node.getAttribute('data-testid') || ''} ${node.getAttribute('aria-label') || ''}`.toLowerCase();
      return label.includes('user') ? 'user' : label.includes('assistant') ? 'assistant' : 'unknown';
    },
    getId(node) { return node.getAttribute('data-message-id') || node.id || node.getAttribute('data-testid'); }
  };
})();
