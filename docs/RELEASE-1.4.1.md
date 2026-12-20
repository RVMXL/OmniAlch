# OmniAlch 1.4.1

[Русский](https://github.com/RVMXL/OmniAlch/blob/main/docs/RELEASE-1.4.1.ru.md) | English

### Changed
- **Homunculus reworked — convenience instead of a cheat.** By default it now places **random** elements that still participate in undiscovered canonical recipes (level 1 lays up to 2, level 2 fills up to 5 slots): you skip blind tapping, but the combination — and the discovery — stays yours. The exact recipe completion from 1.4.0 remains as an automatic endgame assist and now activates per slot tier: as soon as ~95% of a tier's canonical recipes are crafted (2-, 3-, 4- and 5-slot tiers are tracked separately), the homunculus starts completing the remaining recipes of that tier, smallest combos first.
- If the altar holds unrelated elements, the exact completion steps aside (a mixed combo would never synthesize into the recipe) and the homunculus fills the free slots randomly instead; a full altar now says so instead of "found nothing suitable".

### Downloads
- `OmniAlch-v1.4.1.apk` — signed Android build. Updates install over the previous version without uninstalling (same signature).
- `OmniAlch-web-v1.4.1.zip` — static web build: unzip and open `index.html` in any browser.
- `OmniAlch-1.4.1-win-x64-setup.exe` — Windows installer (win-x64, unsigned — SmartScreen may ask to keep the file).
- `OmniAlch-1.4.1-win-x64-portable.zip` — portable Windows build (win-x64): unzip and run `OmniAlch.exe`.
- `OmniAlch-1.4.1-linux-x86_64.AppImage` — Linux: `chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage`.
- `OmniAlch-1.4.1-linux-x64-portable.zip` — portable Linux build.
