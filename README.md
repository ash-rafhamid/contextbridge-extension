# ContextBridge

![ContextBridge icon](icons/icon128.png)

ContextBridge is a privacy-first Chrome extension that exports visible, currently loaded AI conversations to Markdown, JSON, or plain text so the context can be moved to another LLM.

![ContextBridge preview](store-assets/screenshot-01-1280x800.png)

## Features

- Supports ChatGPT, Claude, Google Gemini, DeepSeek, Grok, and Perplexity.
- Preserves message roles, headings, lists, links, tables, inline code, and fenced code blocks when the platform exposes them.
- Copies to the clipboard or downloads `.md`, `.json`, and `.txt` files.
- Selects individual messages or exports from a chosen message onward.
- Shows message, character, and estimated token counts.
- Warns about obvious sensitive text before export.
- Runs locally without accounts, analytics, tracking, advertising, or external requests.

## Install from source

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the repository folder containing `manifest.json`.
6. Open a supported AI conversation.
7. Click the ContextBridge icon and select **Extract conversation**.

No build step or dependency installation is required.

## Privacy

ContextBridge uses `activeTab` for temporary, user-initiated access and `scripting` to run the packaged local extractor. It does not request persistent access to every website and does not transmit conversation content.

Read the [privacy policy](docs/privacy.html) and [security policy](SECURITY.md).

## Important limitation

AI chat websites can progressively load or virtualize long conversations. ContextBridge exports only messages currently loaded in the page. Scroll to the beginning of the conversation and wait for older messages to load before extracting.

## Project structure

```text
content/       Platform detection and conversation extractors
icons/         Chrome extension icons
popup/         Popup interface and workflow
utils/         Export, filename, Markdown, and privacy helpers
docs/          GitHub Pages website and privacy policy
store-assets/  Chrome Web Store images
webstore/      Listing copy and submission guidance
```

## Development

Edit the vanilla JavaScript, HTML, and CSS files directly, reload the extension at `chrome://extensions`, and retest. Platform DOM structures change regularly; prefer semantic elements, `data-testid`, accessibility labels, and stable role attributes when updating selectors.

## Contributing

Bug reports and focused pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md). Never attach a private conversation, password, token, API key, or unredacted personal information to an issue.

## License

[MIT](LICENSE)
