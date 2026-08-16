# Submission Checklist

## Before upload

- [ ] Confirm the GitHub Pages deployment completed successfully.
- [ ] Open the homepage, support page, and privacy-policy URLs and verify they are public.
- [ ] Load `extension/` through `chrome://extensions` and test every supported site available to you.
- [ ] Confirm Markdown, JSON, TXT, clipboard, download, selection, Unicode, empty-chat, and unsupported-site behavior.
- [ ] Open DevTools Network while exporting and confirm ContextBridge makes no network requests.
- [ ] Confirm the release version in `manifest.json` is correct. Every later upload needs a higher version.

## Developer Dashboard

- [ ] Register and complete the Chrome Web Store developer account.
- [ ] Create a new item and upload `contextbridge-v1.0.0.zip`.
- [ ] Confirm Chrome accepts the manifest and permissions.
- [ ] Paste the detailed description from `listing.md`.
- [ ] Select category **Tools** and language **English**.
- [ ] Upload `assets/store-icon-128.png` as the store icon if requested separately.
- [ ] Upload `assets/screenshot-01-1280x800.png`.
- [ ] Upload `assets/small-promo-440x280.png`.
- [ ] Optionally upload `assets/marquee-1400x560.png`.
- [ ] Enter the public privacy-policy URL.
- [ ] Paste the single-purpose and permission justifications.
- [ ] Complete Privacy practices using `privacy-practices.md`.
- [ ] Set mature content to **No** and declare no in-app purchases.
- [ ] Choose distribution visibility and regions.
- [ ] Preview the listing and check spelling, screenshots, and links.
- [ ] Submit for review.

## Do not upload

Do not upload the whole `contextbridge-publish` folder. Upload only `contextbridge-v1.0.0.zip`; its `manifest.json` is already at the ZIP root.
