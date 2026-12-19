# OmniAlch 1.2.0

[Русский](https://github.com/RVMXL/OmniAlch/blob/main/docs/RELEASE-1.2.0.ru.md) | English

### Added
- 80 new recipes and 80 new elements for the **Epoch of Progress** (the theme with the fewest recipes): 40 two-slot, 25 three-slot, 10 four-slot and 5 five-slot combinations — from solar panels, gears and bicycles to GPS, drones, crypto, gene editing, the metaverse and the Gods' Engine. Totals: 252 canonical elements and 252 canonical recipes.
- Encyclopedia: canonical elements are grouped by category, each group shows its progress (`found/total`).
- Library: the ✨ toggle next to the search hides "your discoveries" so they don't clutter the list; the preference is stored in the save.

### Fixed
- Upgrades showed raw dictionary keys instead of real descriptions (`altar_name_desc`, `oracle_name_desc`); the Oracle now comes with its explanation (hints for undiscovered recipes for N Aether).
- Touch gestures: swiping the ingredient list no longer picks an element up and drags it to the altar. A quick swipe scrolls the library, a long-press (~0.2 s) picks the card up for drag-and-drop. Mouse dragging is unchanged.
- Landscape orientation (and desktop): the altar now sits on the left and the ingredient library on the right, like in the classic alchemy games, instead of the portrait stacked layout.

### Changed
- Windows/Linux asset names: the installer is now `OmniAlch-X.Y.Z-win-x64-setup.exe`, portable builds are marked `portable` (`OmniAlch-X.Y.Z-win-x64-portable.zip`, `OmniAlch-X.Y.Z-linux-x64-portable.zip`).
- Release notes: the release body is single-language (English) with a cross-link to `docs/RELEASE-X.Y.Z.ru.md` — same style as the other `.md` files in the repo.

### Downloads
- `OmniAlch-v1.2.0.apk` — signed Android build. Updates install over the previous version without uninstalling (same signature).
- `OmniAlch-web-v1.2.0.zip` — static web build: unzip and open `index.html` in any browser.
- `OmniAlch-1.2.0-win-x64-setup.exe` — Windows installer (win-x64, unsigned — SmartScreen may ask to keep the file).
- `OmniAlch-1.2.0-win-x64-portable.zip` — portable Windows build (win-x64): unzip and run `OmniAlch.exe`.
- `OmniAlch-1.2.0-linux-x86_64.AppImage` — Linux: `chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage`.
- `OmniAlch-1.2.0-linux-x64-portable.zip` — portable Linux build.
