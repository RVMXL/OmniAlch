# Changelog

[Русский](CHANGELOG.ru.md) | English

All notable changes to OmniAlch are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org/).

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
