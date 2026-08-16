# Security Policy

## Reporting a vulnerability

Open a GitHub issue containing only a minimal, redacted description, or contact the repository owner through the GitHub profile at <https://github.com/ash-rafhamid>.

Do not include private conversations, passwords, session cookies, authentication tokens, API keys, private URLs, or other sensitive information in a public issue. If a safe public description is impossible, first ask the maintainer for a private reporting channel without sharing the sensitive details.

## Security design

- Conversation content is processed locally in the browser.
- The extension has no backend, account system, analytics, or tracking.
- `activeTab` limits access to the user-invoked active tab.
- `scripting` injects only packaged extension files after explicit extraction.
- No remote code, external CDN, or broad host permission is used.
