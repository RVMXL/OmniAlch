# OmniAlch

<p align="center"><img src="assets/icons/icon-512.png" alt="OmniAlch icon" width="110"></p>

Русский | [English](README.md)

[![CI](https://github.com/RVMXL/OmniAlch/actions/workflows/ci.yml/badge.svg)](https://github.com/RVMXL/OmniAlch/actions/workflows/ci.yml) [![Release](https://github.com/RVMXL/OmniAlch/actions/workflows/release.yml/badge.svg)](https://github.com/RVMXL/OmniAlch/actions/workflows/release.yml)

**OmniAlch** — бесконечная алхимическая головоломка в духе Doodle God × Infinite Craft: начинаете с четырёх классических стихий, совмещаете за один синтез **от 2 до 5** ингредиентов и идете сквозь эпохи. Если комбинации нет в каноничной базе, движок придумывает новый элемент — детерминированно, полностью офлайн, и он остаётся в вашей личной энциклопедии как полноценный ингредиент для дальнейших синтезов.

## Как это работает

| Слой | Что происходит |
|---|---|
| 1. Каноничные рецепты | Комбинации сверяются с `data/recipes/*.json` (порядок ингредиентов не важен). Высший приоритет. |
| 2. Гибридный синтез (опционально, по умолчанию выключен) | В настройках выбирается источник придуманных гибридов: встроенный комбинатор (неизвестные комбинации анализируются по скрытым тегам `state`, `temp`, `tech`, `life`, `magic` и превращаются в детерминированный личный гибрид — работает офлайн, одна и та же комбинация всегда даёт один и тот же элемент) или нейросеть. |
| 3. Нейросеть (опционально) | Любой OpenAI-совместимый endpoint (URL + ключ + модель, без предзаполненных заглушек); при сбое — откат на встроенный комбинатор. Игра на 100% работает офлайн. |

## Геймплей

- Старт: **Воздух, Земля, Огонь, Вода** и алтарь на **2 слота**.
- Новые открытия приносят **Эфир** (валюта прогресса).
- Улучшения: **Расширение алтаря** ×3 (открывает 3-й, 4-й и 5-й слоты), **Оракул** (подсказки для неоткрытых каноничных рецептов; купленные подсказки накапливаются — счётчик 📜 на кнопке), **Арканная метка** (затемняет элементы, которые уже не могут начать ни один новый каноничный рецепт), **Гомункул** (кладёт за вас до 2, затем до 5 элементов: сначала накопленные подсказки Оракула — раскладывает подсказанный рецепт независимо от прогресса тира, — затем случайные элементы, которые ещё нужны для неоткрытых рецептов; когда скрафчено 95% рецептов тира слотов, докладывает оставшиеся рецепты тира сам), **Катализатор** (редкие и эпические гибриды появляются чаще).
- Эпохи: откройте ~80% элементов эпохи, чтобы закрыть её и получить бонус. Пять контент-паков: **Эпоха Природы** (96 элементов, 92 рецепта), **Эпоха Прогресса** (156/160), **Эпоха Мифов** (80/80), **Эпоха Чудес** (130/132) и **Эпоха Человека** (56 элементов, 56 рецептов — вся паутина вокруг Человека: профессии, судьбы и легенды, плюс четырёхэлементное **Равновесие** и пятиэлементный **Аватар**) — всего 518 каноничных элементов и 520 рецептов, включая комбинации на 3, 4 и 5 слотов.
- Энциклопедия: у каждого каноничного элемента есть своя карточка; придуманные гибриды попадают в отдельный раздел.
- Сохранение игры — в `localStorage`, есть экспорт/импорт в `.json` в один клик.
- Локализация RU / EN, крафт drag-and-drop и по тапу с полноэкранным выбором элементов, эффекты частиц, синтезированные звуки через Web Audio (без аудиофайлов).

## Загрузки

Сборки — на странице [Releases](https://github.com/RVMXL/OmniAlch/releases):

| Файл | Платформа |
|---|---|
| `OmniAlch-vX.Y.Z.apk` | Android — подписанный; обновления ставятся поверх без удаления |
| `OmniAlch-web-vX.Y.Z.zip` | Любой браузер — статическая сборка, откройте `index.html` |
| `OmniAlch-X.Y.Z-win-x64-setup.exe` | Windows — установщик (win-x64, Electron) |
| `OmniAlch-X.Y.Z-win-x64-portable.zip` | Windows — портативная версия (win-x64, Electron) |
| `OmniAlch-X.Y.Z-linux-x86_64.AppImage` | Linux — AppImage (Electron) |
| `OmniAlch-X.Y.Z-linux-x64-portable.zip` | Linux — портативная версия (Electron) |

## Добавление контент-паков

Рецепты модульны: положите новый `.json` в `data/recipes/` и добавьте имя файла в `data/recipes/index.json` (или запустите валидатор с `--update-index`).

```bash
node scripts/validateRecipes.js               # валидация
node scripts/validateRecipes.js --update-index # + обновление index.json
```

Валидатор ловит синтаксические ошибки JSON, дубликаты комбинаций (в любом порядке ингредиентов), ссылки на несуществующие элементы, отсутствие RU/EN названий и «висячие» элементы, которые нельзя скрафтить от четырёх базовых стихий. Для генерации новой пачки на 80 рецептов используйте готовый шаблон-инструкцию: [docs/RECIPE_PROMPT.md](docs/RECIPE_PROMPT.md). Держите каждый файл в пределах ~250–300 рецептов.

## Разработка

```bash
npm install
npm run validate   # валидация базы рецептов
npm run check      # проверка типов TypeScript
npm run build      # веб-сборка в dist/
```

Веб-сборка — статические файлы: откройте `dist/index.html` в браузере или разместите на любом хостинге.

### Десктоп (Windows / Linux)

Оболочка Electron (`electron/main.cjs`) раздаёт бандл из `dist/` через кастомную схему `app://`, поэтому `fetch()` и `localStorage` работают так же, как в браузере:

```bash
npm run build
npm run dist:desktop   # electron-builder: setup.exe + zip (Windows), AppImage + zip (Linux)
```

### Android

Платформа `android/` (Capacitor 7) лежит в репозитории; APK собирается и подписывается в CI:

```bash
npm run build && npx cap sync android
cd android && ./gradlew assembleRelease
```

- `versionCode` берётся из номера запуска workflow, `versionName` — из тега, поэтому каждый релиз ставится обновлением поверх установленного.
- Ключ подписи живёт **только** в GitHub Secrets (`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`) и никогда не попадает в git (`.gitignore`). Потеря ключа = невозможность выпускать обновления поверх установленного приложения, поэтому его резервная копия — ответственность владельца.
- Релизы: пуш тега `v*` → [Release workflow](.github/workflows/release.yml) собирает, подписывает и публикует APK, веб-архив и десктопные сборки под Windows/Linux.

## Структура

```
data/recipes/        контент-паки (01_nature … 04_wonders.json) + index.json
scripts/             validateRecipes.js, build.mjs, makeReleaseBody.mjs
src/core/            synthesisEngine, progressionManager, procedural, ai, storage, i18n, audio
src/ui/              app.ts (алтарь, библиотека, модальные окна), fx.ts (частицы)
electron/            десктоп-оболочка (Electron main process, схема app://)
android/             платформа Capacitor (иконки включены)
.github/workflows/   CI и Release
docs/                RECIPE_PROMPT.md (шаблон генерации паков), RELEASE-*.md / RELEASE-*.ru.md (заметки релизов)
```

Список изменений — [CHANGELOG.ru.md](CHANGELOG.ru.md).

## Лицензия

[Apache-2.0](LICENSE) © 2026 RVMXL

Сторонние компоненты, их авторы и лицензии: [THIRD-PARTY-NOTICES.ru.md](THIRD-PARTY-NOTICES.ru.md).

## Поддержка

Если проект оказался полезным, можно поддержать автора:

* **USDT (TRC-20):** `TCq2uVAyJXj8nhA9vZuE1PPMCVq7zVKUo6`
* **TON / USDT (TON):** `UQCgJWZwDLIZ9DTHslrPIFtrx1grTxR1I9Hm1hlnnlVtkTnG`
* **Solana (SOL / USDT):** `CGEmjACKaVNMVkSmurbz9eNT2jD7eHyuA8qdwLogN5Zz`
* **Monero (XMR):** `47bFVBzXMreKg4TFyFWrS6DPGG762dDnb23a2brw7pXxAHztfBBh1EKjTbCNDmUe4i6TsiLjBVB46b9NYZhJ4hL8QhP5oRy`
* **Bitcoin (BTC):** `bc1qax6cc08q5p0l944de4kapnangzw69nuzd9f53e`
* **Ethereum (ETH):** `0x72f0d50a7b88cc10D48015135215A2b1BD81AD0E`
