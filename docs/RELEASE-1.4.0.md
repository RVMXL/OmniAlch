# OmniAlch 1.4.0

[Русский](https://github.com/RVMXL/OmniAlch/blob/main/docs/RELEASE-1.4.0.ru.md) | English

### Added
- New content pack **Epoch of Wonders**: 130 elements and 132 recipes, ordered from the very start of the game and ascending to the late epics (94 two-slot, 24 three-slot, 12 four-slot, 2 five-slot) — from Wind, Light, Echo and Obsidian through penguins, candles, masks and astrolabes up to the Cosmic Library, Star Forge and World Rebirth. Totals: **462 canonical elements and 464 canonical recipes** across four epochs.
- Shop upgrade **Arcane Mark**: library dims (💤) every element that can no longer start a single undiscovered canonical recipe.
- Shop upgrade **Homunculus**: a button that fills the altar for you with elements that still participate in crafting. Level 1 lays 2 elements, upgradeable to 5; it completes open canonical recipes first — while 2-ingredient recipes remain it lays pairs, then triples and so on.
- Hybrid synthesis mode picker in settings: **Off** (default — unknown combinations simply fizzle), **Built-in generator**, **Neural network (API)**.

### Changed
- Built-in hybrid generator reworked: ~2× wider adjective pools, hash-picked nouns (no more the-same-noun-every-time), a semantic filter blocks nonsense like "Frozen Fire" / «Пылающий лёд» and tautologies like «Ледяной лёд», and new names are checked against the encyclopedia — repeated names no longer pile up.
- AI settings cleanup: the API URL and model fields are no longer pre-filled with dummy values (the OpenAI URL / the long-obsolete `gpt-4o-mini`); they start empty with explanatory placeholders, and an API request fires only when URL, key and model are all filled. Old saves with the pre-filled dummy are cleaned up automatically.
- AI inventions that duplicate an existing element name are rejected and replaced by the built-in generator result.

### Downloads
- `OmniAlch-v1.4.0.apk` — signed Android build. Updates install over the previous version without uninstalling (same signature).
- `OmniAlch-web-v1.4.0.zip` — static web build: unzip and open `index.html` in any browser.
- `OmniAlch-1.4.0-win-x64-setup.exe` — Windows installer (win-x64, unsigned — SmartScreen may ask to keep the file).
- `OmniAlch-1.4.0-win-x64-portable.zip` — portable Windows build (win-x64): unzip and run `OmniAlch.exe`.
- `OmniAlch-1.4.0-linux-x86_64.AppImage` — Linux: `chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage`.
- `OmniAlch-1.4.0-linux-x64-portable.zip` — portable Linux build.
