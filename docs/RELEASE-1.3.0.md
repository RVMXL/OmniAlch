# OmniAlch 1.3.0

[Русский](https://github.com/RVMXL/OmniAlch/blob/main/docs/RELEASE-1.3.0.ru.md) | English

### Added
- New content pack "Epoch of Myths": 80 elements and 80 recipes (40 two-slot, 25 three-slot, 10 four-slot, 5 five-slot) — spirits, creatures, gods and heroes of Greek, Norse, Slavic and Egyptian myths, from the first Spirit and the Sphinx up to Ragnarök, Chaos and the Greek Pantheon. Total: 332 elements and 332 canonical recipes across three epochs.
- The Windows installer now runs the classic setup wizard: the installation directory can be chosen (previously it installed to %LOCALAPPDATA% without asking).

### Fixed
- Android: the zones around the game (status bar, camera cutout, navigation-bar margins in edge-to-edge mode) are painted in the app's background color instead of the system gray — no more gray bars in landscape.
- Landscape layout rebuilt: the altar keeps the whole left column and is sized by the available height; the action buttons, status line and the recent-discoveries log stack to its right; the header and controls shrink on short landscape screens. Fixes the squeezed altar and the clipped log row on rotated phones.

### Downloads
- `OmniAlch-v1.3.0.apk` — signed Android build. Updates install over the previous version without uninstalling (same signature).
- `OmniAlch-web-v1.3.0.zip` — static web build: unzip and open `index.html` in any browser.
- `OmniAlch-1.3.0-win-x64-setup.exe` — Windows installer (win-x64, unsigned — SmartScreen may ask to keep the file).
- `OmniAlch-1.3.0-win-x64-portable.zip` — portable Windows build (win-x64): unzip and run `OmniAlch.exe`.
- `OmniAlch-1.3.0-linux-x86_64.AppImage` — Linux: `chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage`.
- `OmniAlch-1.3.0-linux-x64-portable.zip` — portable Linux build.
