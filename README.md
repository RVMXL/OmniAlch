# OmniAlch

<p align="center"><img src="assets/icons/icon-512.png" alt="OmniAlch icon" width="110"></p>

[Русский](README.ru.md) | English

[![CI](https://github.com/RVMXL/OmniAlch/actions/workflows/ci.yml/badge.svg)](https://github.com/RVMXL/OmniAlch/actions/workflows/ci.yml) [![Release](https://github.com/RVMXL/OmniAlch/actions/workflows/release.yml/badge.svg)](https://github.com/RVMXL/OmniAlch/actions/workflows/release.yml)

**OmniAlch** — an endless alchemy puzzle in the spirit of Doodle God × Infinite Craft: start with the four classical elements, combine **2 to 5** ingredients per synthesis and craft your way through epochs. When a combination is not in the canonical base, the engine invents a new element for you — deterministically, fully offline, and it stays in your personal encyclopedia as a reusable ingredient.

## How it works

| Layer | What happens |
|---|---|
| 1. Canonical recipes | Combos are matched against `data/recipes/*.json` (order-insensitive). Highest priority. |
| 2. Hybrid synthesis (optional, off by default) | In settings you pick the source of invented hybrids: the built-in combinator (unknown combos are analyzed by hidden tags `state`, `temp`, `tech`, `life`, `magic` and turned into a deterministic personal hybrid — works offline, same combo always yields the same element) or a neural network. |
| 3. Neural network (optional) | Any OpenAI-compatible endpoint (URL + key + model, no pre-filled placeholders); on failure it falls back to the built-in combinator. The game is 100% playable offline. |

## Gameplay

- Start: **Air, Earth, Fire, Water** and a **2-slot** altar.
- New discoveries earn **Aether** (progress currency).
- Upgrades: **Altar Expansion** ×3 (unlocks the 3rd, 4th and 5th slots), **Oracle** (hints for undiscovered canonical recipes; bought hints are stored in a bank — the 📜 counter on the button), **Arcane Mark** (dims elements that can no longer start a new canonical recipe), **Homunculus** (places up to 2, then up to 5 elements for you: banked Oracle hints first — it lays the hinted recipe out regardless of tier progress — then random elements that are still needed for undiscovered recipes; once 95% of a slot tier's recipes are crafted it completes that tier's remaining recipes itself), **Catalyst** (rare/epic hybrids appear more often).
- Epochs: discover ~80% of an epoch's elements to close it for a bonus. Five content packs: **Epoch of Nature** (96 elements, 92 recipes), **Epoch of Progress** (156/160), **Epoch of Myths** (80/80), **Epoch of Wonders** (130/132) and **Epoch of Humankind** (56 elements, 56 recipes — a whole web built around the Human: professions, fates and legends, plus the four-element **Equilibrium** and the five-element **Avatar**) — 518 canonical elements and 520 recipes in total, including 3-, 4- and 5-slot combinations.
- Encyclopedia: every canonical element has its place; your invented hybrids get their own section.
- Save lives in `localStorage`, with one-click export/import to `.json`.
- RU / EN localization, drag-and-drop and tap crafting with a full-screen element picker, particle effects, Web Audio synthesized sounds (no audio assets).

## Downloads

Grab builds from the [Releases](https://github.com/RVMXL/OmniAlch/releases) page:

| File | Platform |
|---|---|
| `OmniAlch-vX.Y.Z.apk` | Android — signed; updates install over the previous version without uninstalling |
| `OmniAlch-web-vX.Y.Z.zip` | Any browser — static build, open `index.html` |
| `OmniAlch-X.Y.Z-win-x64-setup.exe` | Windows — installer (win-x64, Electron) |
| `OmniAlch-X.Y.Z-win-x64-portable.zip` | Windows — portable (win-x64, Electron) |
| `OmniAlch-X.Y.Z-linux-x86_64.AppImage` | Linux — AppImage (Electron) |
| `OmniAlch-X.Y.Z-linux-x64-portable.zip` | Linux — portable (Electron) |

## Adding content packs

Recipes are modular: drop a new `.json` into `data/recipes/` and add the filename to `data/recipes/index.json` (or run the validator with `--update-index`).

```bash
node scripts/validateRecipes.js               # validate
node scripts/validateRecipes.js --update-index # + refresh index.json
```

The validator catches JSON syntax errors, duplicate combinations (order-insensitive), unknown references, missing RU/EN names and "hanging" elements that cannot be crafted from the four base elements. To generate a new 80-recipe pack, use the ready-made instruction template: [docs/RECIPE_PROMPT.md](docs/RECIPE_PROMPT.md). Keep each file under ~250–300 recipes.

## Development

```bash
npm install
npm run validate   # recipe base validation
npm run check      # TypeScript typecheck
npm run build      # web bundle into dist/
```

The web build is a static bundle: open `dist/index.html` in a browser or host it anywhere.

### Desktop (Windows / Linux)

The Electron shell (`electron/main.cjs`) serves the `dist/` bundle through a custom `app://` scheme so `fetch()` and `localStorage` behave exactly like on the web:

```bash
npm run build
npm run dist:desktop   # electron-builder: setup.exe + zip (Windows), AppImage + zip (Linux)
```

### Android

The `android/` platform (Capacitor 7) is committed; the APK is built and signed by CI:

```bash
npm run build && npx cap sync android
cd android && ./gradlew assembleRelease
```

- `versionCode` is stamped from the workflow run number and `versionName` from the tag, so every release can update over the installed one.
- The signing key lives **only** in GitHub Secrets (`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`) and never enters git (`.gitignore`). Losing the key = being unable to update the app over an installed one, so backing up the key is the owner's responsibility.
- Releases: push a `v*` tag → [Release workflow](.github/workflows/release.yml) builds, signs and publishes the APK, the web zip and the Windows/Linux desktop packages.

## Structure

```
data/recipes/        content packs (01_nature … 04_wonders.json) + index.json
scripts/             validateRecipes.js, build.mjs, makeReleaseBody.mjs
src/core/            synthesisEngine, progressionManager, procedural, ai, storage, i18n, audio
src/ui/              app.ts (altar, library, modals), fx.ts (particles)
electron/            desktop shell (Electron main process, app:// scheme)
android/             Capacitor platform (icons included)
.github/workflows/   CI and Release
docs/                RECIPE_PROMPT.md (content pack template), RELEASE-*.md / RELEASE-*.ru.md (per-release notes)
```

Changelog — [CHANGELOG.md](CHANGELOG.md).

## License

[Apache-2.0](LICENSE) © 2026 RVMXL

Third-party components, their authors and licenses: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

## Support

If the project turned out to be useful, you can support the author:

* **USDT (TRC-20):** `TCq2uVAyJXj8nhA9vZuE1PPMCVq7zVKUo6`
* **TON / USDT (TON):** `UQCgJWZwDLIZ9DTHslrPIFtrx1grTxR1I9Hm1hlnnlVtkTnG`
* **Solana (SOL / USDT):** `CGEmjACKaVNMVkSmurbz9eNT2jD7eHyuA8qdwLogN5Zz`
* **Monero (XMR):** `47bFVBzXMreKg4TFyFWrS6DPGG762dDnb23a2brw7pXxAHztfBBh1EKjTbCNDmUe4i6TsiLjBVB46b9NYZhJ4hL8QhP5oRy`
* **Bitcoin (BTC):** `bc1qax6cc08q5p0l944de4kapnangzw69nuzd9f53e`
* **Ethereum (ETH):** `0x72f0d50a7b88cc10D48015135215A2b1BD81AD0E`
