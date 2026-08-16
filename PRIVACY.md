# ContextBridge Privacy Policy

**Effective date:** August 16, 2026

ContextBridge processes only the conversation currently visible in the tab you choose by opening the extension popup and clicking **Extract conversation**.

It does not have a server, analytics, tracking, advertising SDK, remote script, or external network request. Conversation text is processed in the browser extension popup and in the current tab's extension-isolated script context. Exports are copied to your clipboard or downloaded by your browser only when you choose an action.

The extension uses Chrome's `activeTab` permission, which grants temporary access to the active tab after you invoke the extension. It does not request broad website access. The `scripting` permission is used solely to run the local extractor files in that active tab.

ContextBridge cannot access and does not attempt to access hidden system prompts, private reasoning, server-side history that is not loaded in the page, cookies, passwords, browser storage, authentication tokens, or API keys. It reads visible rendered conversation message elements only. A lightweight local scan can warn when the chosen export appears to contain email addresses, phone numbers, API-key-like strings, or Bearer tokens; it never automatically changes the text.

Because downloaded files and clipboard contents are controlled by your browser and operating system, protect exported conversations according to their sensitivity.

## Data retention and deletion

ContextBridge keeps the extracted conversation only in the popup's temporary memory. Closing the popup clears that in-memory copy. Files downloaded by the user and text copied to the clipboard remain under the user's control and can be deleted using normal operating-system controls.

## Limited Use disclosure

ContextBridge's use of information received from Chrome APIs complies with the Chrome Web Store User Data Policy, including the Limited Use requirements. Data access is limited to providing and improving the extension's single user-facing purpose. Conversation content is not sold, transferred for advertising, used for creditworthiness or lending, or made available for humans to read.

## Changes and contact

Material changes to this policy will be reflected by an updated effective date. Questions and reports can be submitted through the [ContextBridge issue tracker](https://github.com/ash-rafhamid/contextbridge-extension/issues) using only redacted examples.
