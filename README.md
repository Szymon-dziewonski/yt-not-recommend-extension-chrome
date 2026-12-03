# Quick Dismiss for YouTube

A Chrome extension that puts YouTube's **"Not interested"** and **"Don't recommend channel"** actions
directly on every video card, so you no longer have to open the ⋮ menu each time.

![Quick dismiss buttons in the bottom-right corner of YouTube video cards](docs/screenshot.png)

- 👁‍🗨 **Not interested** – same as ⋮ → "Not interested"
- 👤✕ **Don't recommend channel** – same as ⋮ → "Don't recommend channel"

The buttons appear in the bottom-right corner of video cards on the home page, in the sidebar next to
a video, in search results and in subscriptions (Shorts are skipped).

## How it works

When you click a button, the extension opens that video's ⋮ menu in the background (hidden) and clicks
the matching entry. It behaves exactly like doing it by hand, including the "Undo" option YouTube shows.
The extension sends no data anywhere; its only permission is `storage`, used to remember the on/off setting.

## Installation

1. Download `yt-quick-dismiss-vX.Y.Z.zip` from the
   [latest release](https://github.com/Szymon-dziewonski/yt-not-recommend-extension-chrome/releases/latest).
2. Unzip it into a permanent folder (Chrome loads the extension from there).
3. Open `chrome://extensions`.
4. Turn on **Developer mode** (top-right corner).
5. Click **Load unpacked** and select the unzipped folder.
6. Reload YouTube.

## Settings

Click the extension icon to turn the buttons **on or off**. The change applies immediately to open
YouTube tabs.

## Notes

- Menu entries are matched by their text (PL, EN, DE, FR, ES, IT, PT, UK, RU, CS, SK, HU, NL, TR, RO).
  If YouTube renames them or changes the page structure, update `PATTERNS` or the selectors at the top
  of `content.js`.

## Disclaimer

This is an independent, unofficial extension. It is not affiliated with, endorsed or sponsored by
YouTube or Google. YouTube is a trademark of Google LLC.

See [PRIVACY.md](PRIVACY.md) for the privacy policy (short version: no data is collected).

## Releasing (for developers)

Versioning is managed with [Changesets](https://github.com/changesets/changesets):

1. Add a changeset for your change: `npx changeset` (patch / minor / major + description).
2. After it is merged into `main`, the **Release** workflow opens a "chore: release" PR that bumps the
   version in `package.json` and `manifest.json` and updates `CHANGELOG.md`.
3. Merging that PR creates the `vX.Y.Z` tag and a GitHub Release with the extension ZIP attached.

Build the ZIP locally with `npm run build:zip` (output in `dist/`).
