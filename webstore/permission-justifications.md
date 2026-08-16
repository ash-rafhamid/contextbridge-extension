# Permission Justifications

## `activeTab`

ContextBridge uses `activeTab` to receive temporary access only to the tab where the user explicitly invokes the extension. This access is required to read the visible, currently loaded conversation and its title and URL for the requested export. The extension does not request persistent access to all websites.

## `scripting`

ContextBridge uses `scripting` to inject its packaged local platform detector and conversation extractor into the active tab after the user clicks “Extract conversation.” The injected code reads rendered conversation message elements and returns the result to the popup. It does not inject remote code, send messages, modify the conversation, or transmit content externally.

## Remote code

No remote code is used. All JavaScript executed by the extension is bundled in the uploaded package. There are no external scripts, CDNs, `eval`, or remotely hosted executable resources.

## Why host permissions are not requested

ContextBridge deliberately uses the narrower `activeTab` permission instead of persistent host permissions. Access is user-initiated and temporary.
