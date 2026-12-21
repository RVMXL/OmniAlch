# OmniAlch 1.6.0

[Русский](https://github.com/RVMXL/OmniAlch/blob/main/docs/RELEASE-1.6.0.ru.md) | English

### Changed
- **Hints reworked.** Every hint is now a line on a hint sheet (the new 📜 button): the first purchase names the target element with its icon and the number of ingredients — "(?) + (?) = Element"; every next purchase opens one more slot; a fully assembled hint can be laid out by the Homunculus. Several hints can be assembled at once. Old banked hints from a v2 save convert into fully assembled hints automatically.
- **The Homunculus now works only with hints.** A fully assembled hint is laid out exactly; a partial one gets the revealed elements plus guesses for the rest. Without hints it does nothing (previously it filled the altar with random elements).
- **Wrong guesses are excluded as combinations.** If a homunculus guess produces anything other than the hinted element — a failure, a procedural result, or a lucky different element — exactly that combination of guessed elements is excluded from later attempts. Nothing is banned element-wise, so one wrong element never poisons its neighbours: for the hint "Equilibrium" with fire and water known, a wrong fire + water + swamp + tree attempt bans the swamp+tree pair, and later fire + water + earth + tree stays allowed.

### Fixed
- The Homunculus no longer fills all altar slots when there are no hints — it reports that it works only with hints.
- Hints no longer "evaporate": bought hints persist until their target is actually crafted; they are dropped only when the target element has been obtained by any means, and never silently during homunculus work.

### Downloads
- `OmniAlch-v1.6.0.apk` — signed Android build. Updates install over the previous version without uninstalling (same signature).
- `OmniAlch-web-v1.6.0.zip` — static web build: unzip and open `index.html` in any browser.
- `OmniAlch-1.6.0-win-x64-setup.exe` — Windows installer (win-x64, unsigned — SmartScreen may ask to keep the file).
- `OmniAlch-1.6.0-win-x64-portable.zip` — portable Windows build (win-x64): unzip and run `OmniAlch.exe`.
- `OmniAlch-1.6.0-linux-x86_64.AppImage` — Linux: `chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage`.
- `OmniAlch-1.6.0-linux-x64-portable.zip` — portable Linux build.
