# Changelog

[Русский](CHANGELOG.ru.md) | English

All notable changes to OmniAlch are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org/).

## [1.1.0] — 2026-12-19

### Added
- New content pack "Epoch of Progress": 76 elements and 80 recipes (39 two-slot, 31 three-slot, 10 four/five-slot) — the technology branch from the first stone tool to the Dyson Sphere. Total: 172 elements and 172 canonical recipes across two epochs.
- Windows and Linux desktop builds (Electron): `OmniAlch-setup.exe` installer and portable `.zip` for Windows, AppImage and portable `.zip` for Linux — the Release workflow assembles them together with the Android APK and the web archive.
- Release notes are now generated from CHANGELOG.md / CHANGELOG.ru.md with a language switcher at the top (same style as the other .md files) instead of a hardcoded text.

### Fixed
- The interface no longer draws under the Android status bar (safe-area insets plus Capacitor edge-to-edge margins).
- Layout: the page-level scroll is replaced by internal scrolling — the altar and the filters stay in place, only the element library scrolls; on short screens the altar shrinks so everything always fits.
- Filter chips in the library: readable light text on the dark background (buttons no longer fall back to the default black).
- The recent discoveries row under the altar is capped in height with its own scroll — it can no longer push the element library out of view.

## [1.0.1] — 2026-12-19

### Fixed
- The four base elements (Air, Earth, Fire, Water) are seeded into the discovered set on boot, so a fresh save immediately has a usable library and altar.

## [1.0.0] — 2026-12-19

Initial release.

### Added
- Hybrid synthesis engine: canonical recipes (layer 1), deterministic procedural combinator for unknown combinations (layer 2), optional OpenAI-compatible AI layer (layer 3, disabled by default).
- Start content pack "Epoch of Nature": 96 elements and 92 recipes from the four base elements, including 3-, 4- and 5-slot combinations.
- Modular recipe storage: the engine merges every `.json` pack from `data/recipes/` via `index.json`.
- Recipe base validator: JSON syntax, duplicate combinations (order-insensitive), unknown references, unreachable "hanging" elements, missing RU/EN localization, `--update-index` support.
- Altar progression: 2 → 3 → 4 → 5 synthesis slots via Altar Expansion, Oracle hints, Catalyst for rare hybrids.
- Aether points for discoveries, epoch progress with closing bonuses (~80% of elements).
- Encyclopedia with canonical elements and a personal section for invented hybrids.
- UI: element library with search and category filters, circular altar for 2–5 slots, drag-and-drop + tap crafting, discovery cards, particle effects, Web Audio synthesized sounds.
- RU / EN localization.
- Save in `localStorage` with export/import to `.json`.
- Web build (esbuild bundle, static files) and signed Android APK via GitHub Actions; `versionCode`/`versionName` stamped per release.
