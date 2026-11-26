# Changelog

## 1.0.1 — 2026-11-26

- Updated ChatGPT extractor for current virtualized search-unit DOM (`data-chatgpt-search-unit-key`, `data-user-message-bubble`, `data-response-body`, `data-markdown-text-style`) while retaining legacy fallbacks.
- Added automatic scroll-and-collect extraction across virtualized conversations so off-screen turns hydrate and export completely, then restores scroll position.
- Added deep Shadow DOM traversal and updated selectors for Claude, Gemini, DeepSeek, Grok, and Perplexity.
- Filtered third-party injected action buttons and `data-markdown-copy="exclude"` elements, and fixed subdomain detection in the popup header.

## 1.0.0 — 2026-08-16

- Initial public release.
- Added ChatGPT, Claude, Gemini, DeepSeek, Grok, and Perplexity adapters.
- Added Markdown, JSON, plain-text, clipboard, and download exports.
- Added message selection, start-message control, counts, sensitive-text warnings, and unloaded-history guidance.
- Added local-only privacy design with `activeTab` and `scripting` permissions.
