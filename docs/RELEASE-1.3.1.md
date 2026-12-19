# OmniAlch 1.3.1

[Русский](https://github.com/RVMXL/OmniAlch/blob/main/docs/RELEASE-1.3.1.ru.md) | English

### Security
- Build dependencies updated to patched versions via npm overrides: `tar` → 8.1.10, `glob` → 14.0.9 (under `@electron/asar`), `minimatch` → 11.0.19, `semver` → 7.8.6. Resolves all 21 Dependabot alerts (18 node-tar path-traversal/DoS advisories, 2 minimatch, 1 glob). Development dependencies only — the runtime packages shipped inside the apps are unaffected. `npm audit` is now clean.

### Changed
- Android: landscape mode is now fully immersive — the status and navigation bars are hidden; swipe from the screen edge to bring them back temporarily (they overlay the game and auto-hide again). In portrait the bars stay visible, painted in the game background color.

### Downloads
- `OmniAlch-v1.3.1.apk` — signed Android build. Updates install over the previous version without uninstalling (same signature).
- `OmniAlch-web-v1.3.1.zip` — static web build: unzip and open `index.html` in any browser.
- `OmniAlch-1.3.1-win-x64-setup.exe` — Windows installer (win-x64, unsigned — SmartScreen may ask to keep the file).
- `OmniAlch-1.3.1-win-x64-portable.zip` — portable Windows build (win-x64): unzip and run `OmniAlch.exe`.
- `OmniAlch-1.3.1-linux-x86_64.AppImage` — Linux: `chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage`.
- `OmniAlch-1.3.1-linux-x64-portable.zip` — portable Linux build.
