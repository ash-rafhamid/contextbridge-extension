# Privacy Practices — Suggested Dashboard Answers

These answers describe ContextBridge version 1.0.0 as packaged. Re-check them after every feature change.

## Data handled

Conservatively disclose that the extension handles:

- **Website content:** visible, currently loaded AI conversation messages, conversation title, hostname, and URL.
- **Personal communications / user-generated content:** conversation text may contain personal communications because users decide what they discuss with AI services.

ContextBridge processes this information locally and temporarily. The developer does not receive it, and the extension does not transmit it to external servers or third parties.

Do not select financial, health, authentication, location, or personally identifiable information as purposefully collected categories. The extension does not seek those categories, although user-authored conversation text may incidentally contain them; local sensitive-pattern detection warns the user before export.

## Data usage

**Purpose:** Core functionality only — extracting, previewing, formatting, copying, and downloading the conversation chosen by the user.

**Data sale:** No.

**Advertising:** No data is used or transferred for personalized advertising, retargeting, or interest-based advertising.

**Third-party transfer:** None.

**Human access:** The developer and other humans cannot access conversation content through ContextBridge.

**Retention:** Temporary popup memory only. It is cleared when the popup closes. User-created clipboard contents and downloads remain under the user's control.

## Required certifications

Certify only if the uploaded package still matches these statements:

- I do not sell or transfer user data to third parties outside approved use cases.
- I do not use or transfer user data for purposes unrelated to the extension's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.
- The extension's data use complies with the Chrome Web Store User Data Policy, including Limited Use requirements.

## Privacy policy URL

Host `privacy-policy.html` at a stable public HTTPS URL and enter that exact URL in the dashboard. A local file path is not sufficient.
