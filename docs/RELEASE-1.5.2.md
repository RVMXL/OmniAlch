# OmniAlch 1.5.2

[Русский](https://github.com/RVMXL/OmniAlch/blob/main/docs/RELEASE-1.5.2.ru.md) | English

### Fixed
- **Export save now always reacts.** The Export button opens a dialog with the full save JSON in a copyable text area: **Copy** writes it to the clipboard (with a legacy fallback) and **Download file** still triggers a browser download. Previously it only fired a silent file download that many WebViews and iframe previews block, so the button looked dead.
- **Save import verified end-to-end** (round-trip, corrupted files, saves without a discovery list are rejected; missing fields are defaulted) — tests added, no defects found.

### Changed
- **The full-screen element picker is now an exact mirror of the bottom library**: same cards (icon over the name, same grid), same category filter chips, same search, same personal-hybrids toggle (✨) and the same Arcane Mark dimming of elements that no longer participate in any undiscovered canonical recipe. Picking a card inserts it into the tapped slot and closes the screen; dragging stays exclusive to the bottom library.

### Downloads
- `OmniAlch-v1.5.2.apk` — signed Android build. Updates install over the previous version without uninstalling (same signature).
- `OmniAlch-web-v1.5.2.zip` — static web build: unzip and open `index.html` in any browser.
- `OmniAlch-1.5.2-win-x64-setup.exe` — Windows installer (win-x64, unsigned — SmartScreen may ask to keep the file).
- `OmniAlch-1.5.2-win-x64-portable.zip` — portable Windows build (win-x64): unzip and run `OmniAlch.exe`.
- `OmniAlch-1.5.2-linux-x86_64.AppImage` — Linux: `chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage`.
- `OmniAlch-1.5.2-linux-x64-portable.zip` — portable Linux build.
