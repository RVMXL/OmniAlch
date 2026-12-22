# Changelog

[Русский](CHANGELOG.ru.md) | English

All notable changes to OmniAlch are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org/).

## [1.7.0] — 2026-12-22

### Fixed
- **Failed combinations are now recorded reliably.** With hybrid invention off (the default), the craft exited early and a wrong homunculus guess was never remembered — it kept repeating the same failed combinations, which was most visible when the unused elements were running out. The outcome is now recorded on every craft path, including the fizzled mixtures.

### Changed
- **The hintless homunculus mode is back.** When there are no hints to work with, the homunculus completes the remaining recipes of nearly-finished tiers exactly, smallest combos first (2-element recipes, then 3, 4, 5 — as before), and otherwise lays random useful elements. This mode also remembers whole combinations that already gave a wrong result and never repeats them.
- **The Arcane Mark now guides the homunculus.** With the upgrade bought, the homunculus places only elements that can still lead to an undiscovered canonical recipe; without it, it uses every canonical element the player owns. This applies both to hint guesses and to the hintless mode.

### Added
- **Encyclopedia: element craft.** Tapping an unlocked element in the encyclopedia opens a window with its craft — ingredient icons and names for every recipe producing it. Basic and invented elements show a note instead of a recipe.

## [1.6.0] — 2026-12-21

### Changed
- **Hints reworked.** Every hint is now a line on a hint sheet (the new 📜 button): the first purchase names the target element with its icon and the number of ingredients — "(?) + (?) = Element"; every next purchase opens one more slot; a fully assembled hint can be laid out by the Homunculus. Several hints can be assembled at once. Old banked hints from a v2 save convert into fully assembled hints automatically.
- **The Homunculus now works only with hints.** A fully assembled hint is laid out exactly; a partial one gets the revealed elements plus guesses for the rest. Without hints it does nothing (previously it filled the altar with random elements).
- **Wrong guesses are excluded as combinations.** If a homunculus guess produces anything other than the hinted element — a failure, a procedural result, or a lucky different element — exactly that combination of guessed elements is excluded from later attempts. Nothing is banned element-wise, so one wrong element never poisons its neighbours: for the hint "Equilibrium" with fire and water known, a wrong fire + water + swamp + tree attempt bans the swamp+tree pair, and later fire + water + earth + tree stays allowed.

### Fixed
- The Homunculus no longer fills all altar slots when there are no hints — it reports that it works only with hints.
- Hints no longer "evaporate": bought hints persist until their target is actually crafted; they are dropped only when the target element has been obtained by any means, and never silently during homunculus work.

## [1.5.2] — 2026-12-21

### Fixed
- **Export save now always reacts.** The Export button opens a dialog with the full save JSON in a copyable text area: **Copy** writes it to the clipboard (with a legacy fallback) and **Download file** still triggers a browser download. Previously it only fired a silent file download that many WebViews and iframe previews block, so the button looked dead.
- **Save import verified end-to-end** (round-trip, corrupted files, saves without a discovery list are rejected; missing fields are defaulted) — tests added, no defects found.

### Changed
- **The full-screen element picker is now an exact mirror of the bottom library**: same cards (icon over the name, same grid), same category filter chips, same search, same personal-hybrids toggle (✨) and the same Arcane Mark dimming of elements that no longer participate in any undiscovered canonical recipe. Picking a card inserts it into the tapped slot and closes the screen; dragging stays exclusive to the bottom library.

## [1.5.1] — 2026-12-21

### Added
- Tap an empty altar slot to open a **full-screen element picker**: a searchable grid of every discovered element with category-colored borders; picking one inserts it into that exact slot and closes the screen. No more scrolling the compact library strip at the bottom of the page.

### Changed
- **Ascending recipe sizes.** The Oracle now suggests hints from the smallest still-open slot size first (2-element recipes, then 3, 4, 5), and the Homunculus never completes 3/4/5-element recipes while smaller undiscovered ones remain — both now go strictly in ascending order.
- **Recipe logic audit — 18 swaps.** Old combos were re-checked against the expanded element base and re-ingrediented where a clearly better fit exists (same results, better logic): Vampire = Human + Blood, Ink = Coal + Water, Selfie = Camera + Human, AI = Computer + Internet + Knowledge, Virtual World = AI + Internet, Robot = Computer + Gear + Metal, Cyborg = Human + Robot, Camera = Electricity + Glass + Metal, Nuclear Reactor = Energy + Metal + Science, Microscope = Glass + Tool + Crystal, Vaccine = Medicine + Microscope, Android = AI + Robot, University = Book + Brick + Knowledge, Werewolf = Human + Night + Wolf, Mummy = Human + Pyramid, Automaton = Golem + Gear, Peacock = Bird + Rainbow, Soap = Oil + Salt. Totals unchanged: 518 elements / 520 recipes across five epochs.

## [1.5.0] — 2026-12-21

### Added
- New content pack **Epoch of Humankind**: 56 elements and 56 recipes built around one hub — the Human (craft him from Beast + Life). Professions and fates: Hunter, Fisher, Farmer, Baker, Miner, Blacksmith → Sword → Warrior → Knight → Dragonslayer, Sailor → Captain / Pirate, Explorer, Merchant, Noble → King, Bard, Poet, Singer, Actor, Artist, Writer, Journalist, Student → Professor, Scientist, Engineer, Astronomer, Cosmonaut, Time Traveler, Doctor, Hacker, Potter, Statue, Dog → Friendship, Thief, Alchemist, Mage → Necromancer → Lich, Medium, Monk, Saint, Prophet, Vampire Hunter, Dragon Rider, Demigod, King Arthur, the Creator — up to Civilization and Humanity. Plus the requested specials: **Fire + Water + Air + Earth = Equilibrium** (the union of the four classical elements) and **Fire + Water + Air + Earth + Human = Avatar** (the master of all four elements). Totals: **518 canonical elements and 520 canonical recipes** across five epochs.
- **Oracle and Homunculus now work together.** Bought hints are stored in a bank (a 📜 counter appears on the Oracle button), and the Homunculus spends them first — laying out the hinted recipe exactly, regardless of slot-tier progress — and returns to random elements when the bank runs out. Hints whose recipe got crafted by other means are dropped from the bank automatically.

### Changed
- Performance pass for phones: the altar's breathing glow is now a compositor-only opacity overlay instead of an infinite box-shadow repaint, the header and the library panel no longer use backdrop blur, library card icons use text-shadow instead of drop-shadow filters, and canvas burst particles draw a cheap two-circle halo instead of `ctx.shadowBlur` — noticeably less heat on Android during long sessions and discovery bursts.

## [1.4.1] — 2026-12-21

### Changed
- **Homunculus reworked — convenience instead of a cheat.** By default it now places **random** elements that still participate in undiscovered canonical recipes (level 1 lays up to 2, level 2 fills up to 5 slots): you skip blind tapping, but the combination — and the discovery — stays yours. The exact recipe completion from 1.4.0 remains as an automatic endgame assist and now activates per slot tier: as soon as ~95% of a tier's canonical recipes are crafted (2-, 3-, 4- and 5-slot tiers are tracked separately), the homunculus starts completing the remaining recipes of that tier, smallest combos first.
- If the altar holds unrelated elements, the exact completion steps aside (a mixed combo would never synthesize into the recipe) and the homunculus fills the free slots randomly instead; a full altar now says so instead of "found nothing suitable".

## [1.4.0] — 2026-12-21

### Added
- New content pack **Epoch of Wonders**: 130 elements and 132 recipes, ordered from the very start of the game and ascending to the late epics (94 two-slot, 24 three-slot, 12 four-slot, 2 five-slot) — from Wind, Light, Echo and Obsidian through penguins, candles, masks and astrolabes up to the Cosmic Library, Star Forge and World Rebirth. Totals: **462 canonical elements and 464 canonical recipes** across four epochs.
- Shop upgrade **Arcane Mark**: library dims (💤) every element that can no longer start a single undiscovered canonical recipe.
- Shop upgrade **Homunculus**: a button that fills the altar for you with elements that still participate in crafting. Level 1 lays 2 elements, upgradeable to 5; it completes open canonical recipes first — while 2-ingredient recipes remain it lays pairs, then triples and so on.
- Hybrid synthesis mode picker in settings: **Off** (default — unknown combinations simply fizzle), **Built-in generator**, **Neural network (API)**.

### Changed
- Built-in hybrid generator reworked: ~2× wider adjective pools, hash-picked nouns (no more the-same-noun-every-time), a semantic filter blocks nonsense like "Frozen Fire" / «Пылающий лёд» and tautologies like «Ледяной лёд», and new names are checked against the encyclopedia — repeated names no longer pile up.
- AI settings cleanup: the API URL and model fields are no longer pre-filled with dummy values (the OpenAI URL / the long-obsolete `gpt-4o-mini`); they start empty with explanatory placeholders, and an API request fires only when URL, key and model are all filled. Old saves with the pre-filled dummy are cleaned up automatically.
- AI inventions that duplicate an existing element name are rejected and replaced by the built-in generator result.

## [1.3.1] — 2026-12-19

### Security
- Build dependencies updated to patched versions via npm overrides: `tar` → 8.1.10, `glob` → 14.0.9 (under `@electron/asar`), `minimatch` → 11.0.19, `semver` → 7.8.6. Resolves all 21 Dependabot alerts (18 node-tar path-traversal/DoS advisories, 2 minimatch, 1 glob). Development dependencies only — the runtime packages shipped inside the apps are unaffected. `npm audit` is now clean.

### Changed
- Android: landscape mode is now fully immersive — the status and navigation bars are hidden; swipe from the screen edge to bring them back temporarily (they overlay the game and auto-hide again). In portrait the bars stay visible, painted in the game background color.

## [1.3.0] — 2026-12-19

### Added
- New content pack "Epoch of Myths": 80 elements and 80 recipes (40 two-slot, 25 three-slot, 10 four-slot, 5 five-slot) — spirits, creatures, gods and heroes of Greek, Norse, Slavic and Egyptian myths, from the first Spirit and the Sphinx up to Ragnarök, Chaos and the Greek Pantheon. Total: 332 elements and 332 canonical recipes across three epochs.
- The Windows installer now runs the classic setup wizard: the installation directory can be chosen (previously it installed to %LOCALAPPDATA% without asking).

### Fixed
- Android: the zones around the game (status bar, camera cutout, navigation-bar margins in edge-to-edge mode) are painted in the app's background color instead of the system gray — no more gray bars in landscape.
- Landscape layout rebuilt: the altar keeps the whole left column and is sized by the available height; the action buttons, status line and the recent-discoveries log stack to its right; the header and controls shrink on short landscape screens. Fixes the squeezed altar and the clipped log row on rotated phones.

## [1.2.0] — 2026-12-19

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
