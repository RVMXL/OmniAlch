# OmniAlch 1.5.1

[Русский](https://github.com/RVMXL/OmniAlch/blob/main/docs/RELEASE-1.5.1.ru.md) | English

### Added
- Tap an empty altar slot to open a **full-screen element picker**: a searchable grid of every discovered element with category-colored borders; picking one inserts it into that exact slot and closes the screen. No more scrolling the compact library strip at the bottom of the page.

### Changed
- **Ascending recipe sizes.** The Oracle now suggests hints from the smallest still-open slot size first (2-element recipes, then 3, 4, 5), and the Homunculus never completes 3/4/5-element recipes while smaller undiscovered ones remain — both now go strictly in ascending order.
- **Recipe logic audit — 18 swaps.** Old combos were re-checked against the expanded element base and re-ingrediented where a clearly better fit exists (same results, better logic): Vampire = Human + Blood, Ink = Coal + Water, Selfie = Camera + Human, AI = Computer + Internet + Knowledge, Virtual World = AI + Internet, Robot = Computer + Gear + Metal, Cyborg = Human + Robot, Camera = Electricity + Glass + Metal, Nuclear Reactor = Energy + Metal + Science, Microscope = Glass + Tool + Crystal, Vaccine = Medicine + Microscope, Android = AI + Robot, University = Book + Brick + Knowledge, Werewolf = Human + Night + Wolf, Mummy = Human + Pyramid, Automaton = Golem + Gear, Peacock = Bird + Rainbow, Soap = Oil + Salt. Totals unchanged: 518 elements / 520 recipes across five epochs.

### Downloads
- `OmniAlch-v1.5.1.apk` — signed Android build. Updates install over the previous version without uninstalling (same signature).
- `OmniAlch-web-v1.5.1.zip` — static web build: unzip and open `index.html` in any browser.
- `OmniAlch-1.5.1-win-x64-setup.exe` — Windows installer (win-x64, unsigned — SmartScreen may ask to keep the file).
- `OmniAlch-1.5.1-win-x64-portable.zip` — portable Windows build (win-x64): unzip and run `OmniAlch.exe`.
- `OmniAlch-1.5.1-linux-x86_64.AppImage` — Linux: `chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage`.
- `OmniAlch-1.5.1-linux-x64-portable.zip` — portable Linux build.
