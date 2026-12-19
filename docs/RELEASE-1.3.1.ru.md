# OmniAlch 1.3.1

[English](https://github.com/RVMXL/OmniAlch/blob/main/docs/RELEASE-1.3.1.md) | Русский

### Безопасность
- Build-зависимости обновлены до исправленных версий через npm overrides: `tar` → 8.1.10, `glob` → 14.0.9 (под `@electron/asar`), `minimatch` → 11.0.19, `semver` → 7.8.6. Закрыты все 21 алерт Dependabot (18 рекомендаций node-tar о обходе путей/DoS, 2 minimatch, 1 glob). Только dev-зависимости — рантайм-пакеты, попадающие в сборки приложений, не затронуты. `npm audit` теперь чистый.

### Изменено
- Android: ландшафтный режим теперь полностью immersive — статус-бар и навигационная панель спрятаны; свайп от края экрана временно возвращает их (бары ложатся поверх игры и сами скрываются снова). В портретной ориентации бары остаются видимыми, окрашенными в цвет фона игры.

### Файлы
- `OmniAlch-v1.3.1.apk` — подписанная сборка для Android. Обновления ставятся поверх предыдущей версии без удаления (та же подпись).
- `OmniAlch-web-v1.3.1.zip` — статическая веб-сборка: распаковать и открыть `index.html` в любом браузере.
- `OmniAlch-1.3.1-win-x64-setup.exe` — установщик для Windows (win-x64, без подписи — SmartScreen может предупредить).
- `OmniAlch-1.3.1-win-x64-portable.zip` — портативная сборка Windows (win-x64): распаковать и запустить `OmniAlch.exe`.
- `OmniAlch-1.3.1-linux-x86_64.AppImage` — Linux: `chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage`.
- `OmniAlch-1.3.1-linux-x64-portable.zip` — портативная сборка Linux.
