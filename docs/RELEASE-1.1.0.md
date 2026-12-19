# OmniAlch 1.1.0

[Русский](https://github.com/RVMXL/OmniAlch/blob/main/docs/RELEASE-1.1.0.ru.md) | English

### Added
- New content pack "Epoch of Progress": 76 elements and 80 recipes (39 two-slot, 31 three-slot, 10 four/five-slot) — the technology branch from the first stone tool to the Dyson Sphere. Total: 172 elements and 172 canonical recipes across two epochs.
- Windows and Linux desktop builds (Electron): `OmniAlch-setup.exe` installer and portable `.zip` for Windows, AppImage and portable `.zip` for Linux — the Release workflow assembles them together with the Android APK and the web archive.
- Release notes are now generated from CHANGELOG.md / CHANGELOG.ru.md with a language switcher at the top (same style as the other .md files) instead of a hardcoded text.

### Fixed
- The interface no longer draws under the Android status bar (safe-area insets plus Capacitor edge-to-edge margins).
- Layout: the page-level scroll is replaced by internal scrolling — the altar and the filters stay in place, only the element library scrolls; on short screens the altar shrinks so everything always fits.
- Filter chips in the library: readable light text on the dark background (buttons no longer fall back to the default black).
- The recent discoveries row under the altar is capped in height with its own scroll — it can no longer push the element library out of view.

### Downloads
- `OmniAlch-v1.1.0.apk` — signed Android build. Updates install over the previous version without uninstalling (same signature).
- `OmniAlch-web-v1.1.0.zip` — static web build: unzip and open `index.html` in any browser.
- `OmniAlch-1.1.0-win-x64-setup.exe` — Windows installer (win-x64, unsigned — SmartScreen may ask to keep the file).
- `OmniAlch-1.1.0-win-x64-portable.zip` — portable Windows build (win-x64): unzip and run `OmniAlch.exe`.
- `OmniAlch-1.1.0-linux-x86_64.AppImage` — Linux: `chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage`.
- `OmniAlch-1.1.0-linux-x64-portable.zip` — portable Linux build.
