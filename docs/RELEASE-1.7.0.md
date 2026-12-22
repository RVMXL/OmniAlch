# OmniAlch 1.7.0

[Русский](https://github.com/RVMXL/OmniAlch/blob/main/docs/RELEASE-1.7.0.ru.md) | English

### Fixed
- **Failed combinations are now recorded reliably.** With hybrid invention off (the default), the craft exited early and a wrong homunculus guess was never remembered — it kept repeating the same failed combinations, which was most visible when the unused elements were running out. The outcome is now recorded on every craft path, including the fizzled mixtures.

### Changed
- **The hintless homunculus mode is back.** When there are no hints to work with, the homunculus completes the remaining recipes of nearly-finished tiers exactly, smallest combos first (2-element recipes, then 3, 4, 5 — as before), and otherwise lays random useful elements. This mode also remembers whole combinations that already gave a wrong result and never repeats them.
- **The Arcane Mark now guides the homunculus.** With the upgrade bought, the homunculus places only elements that can still lead to an undiscovered canonical recipe; without it, it uses every canonical element the player owns. This applies both to hint guesses and to the hintless mode.

### Added
- **Encyclopedia: element craft.** Tapping an unlocked element in the encyclopedia opens a window with its craft — ingredient icons and names for every recipe producing it. Basic and invented elements show a note instead of a recipe.

### Downloads
- `OmniAlch-v1.7.0.apk` — signed Android build. Updates install over the previous version without uninstalling (same signature).
- `OmniAlch-web-v1.7.0.zip` — static web build: unzip and open `index.html` in any browser.
- `OmniAlch-1.7.0-win-x64-setup.exe` — Windows installer (win-x64, unsigned — SmartScreen may ask to keep the file).
- `OmniAlch-1.7.0-win-x64-portable.zip` — portable Windows build (win-x64): unzip and run `OmniAlch.exe`.
- `OmniAlch-1.7.0-linux-x86_64.AppImage` — Linux: `chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage`.
- `OmniAlch-1.7.0-linux-x64-portable.zip` — portable Linux build.
