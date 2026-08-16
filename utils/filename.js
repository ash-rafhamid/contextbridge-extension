(() => {
  'use strict';
  function safeFilename(title, platform, extension) {
    const date = new Date().toISOString().slice(0, 10);
    const slug = (title || 'conversation').normalize('NFKC').replace(/[<>:"/\\|?*\x00-\x1F]/g, '').replace(/\s+/g, '-').replace(/[. ]+$/g, '').slice(0, 80) || 'conversation';
    const source = (platform || 'chat').replace(/[^\p{L}\p{N}-]+/gu, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'chat';
    return `contextbridge-${slug}-${source}-${date}.${extension}`;
  }
  globalThis.ContextBridgeFilename = { safeFilename };
})();
