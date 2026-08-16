(() => {
  'use strict';

  const platforms = [
    { key: 'chatgpt', name: 'ChatGPT', hosts: ['chatgpt.com', 'chat.openai.com'] },
    { key: 'claude', name: 'Claude', hosts: ['claude.ai'] },
    { key: 'gemini', name: 'Google Gemini', hosts: ['gemini.google.com'] },
    { key: 'deepseek', name: 'DeepSeek', hosts: ['deepseek.com', 'chat.deepseek.com'] },
    { key: 'grok', name: 'Grok', hosts: ['grok.com', 'x.com'] },
    { key: 'perplexity', name: 'Perplexity', hosts: ['perplexity.ai'] }
  ];

  /** Identifies only the current hostname; no browsing or network access occurs. */
  function detectPlatform(hostname = location.hostname) {
    const host = hostname.toLowerCase();
    return platforms.find((platform) => platform.hosts.some((domain) => host === domain || host.endsWith(`.${domain}`))) || null;
  }

  globalThis.ContextBridgePlatformDetector = { detectPlatform, platforms };
})();
