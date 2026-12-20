# OmniAlch 1.5.0

[Русский](https://github.com/RVMXL/OmniAlch/blob/main/docs/RELEASE-1.5.0.ru.md) | English

### Added
- New content pack **Epoch of Humankind**: 56 elements and 56 recipes built around one hub — the Human (craft him from Beast + Life). Professions and fates: Hunter, Fisher, Farmer, Baker, Miner, Blacksmith → Sword → Warrior → Knight → Dragonslayer, Sailor → Captain / Pirate, Explorer, Merchant, Noble → King, Bard, Poet, Singer, Actor, Artist, Writer, Journalist, Student → Professor, Scientist, Engineer, Astronomer, Cosmonaut, Time Traveler, Doctor, Hacker, Potter, Statue, Dog → Friendship, Thief, Alchemist, Mage → Necromancer → Lich, Medium, Monk, Saint, Prophet, Vampire Hunter, Dragon Rider, Demigod, King Arthur, the Creator — up to Civilization and Humanity. Plus the requested specials: **Fire + Water + Air + Earth = Equilibrium** (the union of the four classical elements) and **Fire + Water + Air + Earth + Human = Avatar** (the master of all four elements). Totals: **518 canonical elements and 520 canonical recipes** across five epochs.
- **Oracle and Homunculus now work together.** Bought hints are stored in a bank (a 📜 counter appears on the Oracle button), and the Homunculus spends them first — laying out the hinted recipe exactly, regardless of slot-tier progress — and returns to random elements when the bank runs out. Hints whose recipe got crafted by other means are dropped from the bank automatically.

### Changed
- Performance pass for phones: the altar's breathing glow is now a compositor-only opacity overlay instead of an infinite box-shadow repaint, the header and the library panel no longer use backdrop blur, library card icons use text-shadow instead of drop-shadow filters, and canvas burst particles draw a cheap two-circle halo instead of `ctx.shadowBlur` — noticeably less heat on Android during long sessions and discovery bursts.

### Downloads
- `OmniAlch-v1.5.0.apk` — signed Android build. Updates install over the previous version without uninstalling (same signature).
- `OmniAlch-web-v1.5.0.zip` — static web build: unzip and open `index.html` in any browser.
- `OmniAlch-1.5.0-win-x64-setup.exe` — Windows installer (win-x64, unsigned — SmartScreen may ask to keep the file).
- `OmniAlch-1.5.0-win-x64-portable.zip` — portable Windows build (win-x64): unzip and run `OmniAlch.exe`.
- `OmniAlch-1.5.0-linux-x86_64.AppImage` — Linux: `chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage`.
- `OmniAlch-1.5.0-linux-x64-portable.zip` — portable Linux build.
