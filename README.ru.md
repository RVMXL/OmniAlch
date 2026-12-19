# OmniAlch

<p align="center"><img src="assets/icons/icon-512.png" alt="OmniAlch icon" width="110"></p>

Русский | [English](README.md)

[![CI](https://github.com/RVMXL/OmniAlch/actions/workflows/ci.yml/badge.svg)](https://github.com/RVMXL/OmniAlch/actions/workflows/ci.yml) [![Release](https://github.com/RVMXL/OmniAlch/actions/workflows/release.yml/badge.svg)](https://github.com/RVMXL/OmniAlch/actions/workflows/release.yml)

**OmniAlch** — бесконечная алхимическая головоломка в духе Doodle God × Infinite Craft: начинаете с четырёх классических стихий, совмещаете за один синтез **от 2 до 5** ингредиентов и идете сквозь эпохи. Если комбинации нет в каноничной базе, движок придумывает новый элемент — детерминированно, полностью офлайн, и он остаётся в вашей личной энциклопедии как полноценный ингредиент для дальнейших синтезов.

## Как это работает

| Слой | Что происходит |
|---|---|
| 1. Каноничные рецепты | Комбинации сверяются с `data/recipes/*.json` (порядок ингредиентов не важен). Высший приоритет. |
| 2. Процедурный комбинатор | Неизвестные комбинации анализируются по скрытым тегам (`state`, `temp`, `tech`, `life`, `magic`) и превращаются в личный гибрид (название, эмодзи, категория, редкость). Работает офлайн: одна и та же комбинация всегда даёт один и тот же элемент. |
| 3. AI-слой (опционально) | В настройках подключается любой OpenAI-совместимый endpoint; при сбое — откат на слой 2. По умолчанию выключен — игра на 100% работает офлайн. |

## Геймплей

- Старт: **Воздух, Земля, Огонь, Вода** и алтарь на **2 слота**.
- Новые открытия приносят **Эфир** (валюта прогресса).
- Улучшения: **Расширение алтаря** ×3 (открывает 3-й, 4-й и 5-й слоты), **Оракул** (подсказки для неоткрытых каноничных рецептов), **Катализатор** (редкие и эпические гибриды появляются чаще).
- Эпохи: откройте ~80% элементов эпохи, чтобы закрыть её и получить бонус. Стартовая пачка — **Эпоха Природы** (96 элементов, 92 рецепта, включая комбинации на 3, 4 и 5 слотов).
- Энциклопедия: у каждого каноничного элемента есть своя карточка; придуманные гибриды попадают в отдельный раздел.
- Сейм хранится в `localStorage`, есть экспорт/импорт в `.json` в один клик.
- Локализация RU / EN, крафт drag-and-drop и по тапу, эффекты частиц, синтезированные звуки через Web Audio (без аудиофайлов).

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

### Android

Платформа `android/` (Capacitor 7) лежит в репозитории; APK собирается и подписывается в CI:

```bash
npm run build && npx cap sync android
cd android && ./gradlew assembleRelease
```

- `versionCode` берётся из номера запуска workflow, `versionName` — из тега, поэтому каждый релиз ставится обновлением поверх установленного.
- Ключ подписи живёт **только** в GitHub Secrets (`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`) и никогда не попадает в git (`.gitignore`). Потеря ключа = невозможность выпускать обновления поверх установленного приложения, поэтому его резервная копия — ответственность владельца.
- Релизы: пуш тега `v*` → [Release workflow](.github/workflows/release.yml) собирает, подписывает и публикует APK и веб-архив.

## Структура

```
data/recipes/        контент-паки (старт: 01_nature.json) + index.json
scripts/             validateRecipes.js, build.mjs
src/core/            synthesisEngine, progressionManager, procedural, ai, storage, i18n, audio
src/ui/              app.ts (алтарь, библиотека, модальные окна), fx.ts (частицы)
android/             платформа Capacitor (иконки включены)
.github/workflows/   CI и Release
docs/                RECIPE_PROMPT.md — шаблон генерации контент-паков
```

Список изменений — [CHANGELOG.ru.md](CHANGELOG.ru.md).

## Лицензия

[Apache-2.0](LICENSE) © 2026 RVMXL

## Поддержка

Если проект оказался полезным, можно поддержать автора:

* **USDT (TRC-20):** `TCq2uVAyJXj8nhA9vZuE1PPMCVq7zVKUo6`
* **TON / USDT (TON):** `UQCgJWZwDLIZ9DTHslrPIFtrx1grTxR1I9Hm1hlnnlVtkTnG`
* **Solana (SOL / USDT):** `CGEmjACKaVNMVkSmurbz9eNT2jD7eHyuA8qdwLogN5Zz`
* **Monero (XMR):** `47bFVBzXMreKg4TFyFWrS6DPGG762dDnb23a2brw7pXxAHztfBBh1EKjTbCNDmUe4i6TsiLjBVB46b9NYZhJ4hL8QhP5oRy`
* **Bitcoin (BTC):** `bc1qax6cc08q5p0l944de4kapnangzw69nuzd9f53e`
* **Ethereum (ETH):** `0x72f0d50a7b88cc10D48015135215A2b1BD81AD0E`
