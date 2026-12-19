# Сторонние компоненты и уведомления

Русский | [English](THIRD-PARTY-NOTICES.md)

Собственный код, ассеты, рецепты и паки OmniAlch лицензированы под [Apache-2.0](LICENSE) © 2026 RVMXL. Этот файл перечисляет сторонние компоненты, используемые или поставляемые в составе сборок OmniAlch, с их авторами, правообладателями и лицензиями. Версии соответствуют состоянию проекта на **v1.3.1** (декабрь 2026); актуальные версии отслеживаются в `package.json` / `package-lock.json` / `android/variables.gradle`.

## Компоненты

| Компонент | Версия | Автор / правообладатель | Лицензия | Роль | Источник |
| --- | --- | --- | --- | --- | --- |
| Capacitor (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`) | 7.6.11 | Ionic Team; LICENSE: © 2017-present Drifty Co. | MIT | Нативная оболочка и рантайм Android-сборки; инструментарий проекта | [github.com/ionic-team/capacitor](https://github.com/ionic-team/capacitor) |
| Electron | 45.8.2 | Electron contributors; © 2013–2020 GitHub Inc. | MIT (плюс комплект собственных лицензий, см. ниже) | Рантайм десктоп-сборок Windows и Linux; включает Chromium и Node.js | [github.com/electron/electron](https://github.com/electron/electron) |
| esbuild | 0.25.12 | Evan Wallace; © 2020 Evan Wallace | MIT | Сборщик JavaScript/TypeScript (build-time) | [github.com/evanw/esbuild](https://github.com/evanw/esbuild) |
| TypeScript | 5.9.3 | Microsoft Corp. | Apache-2.0 | Язык и компилятор (build-time) | [github.com/microsoft/TypeScript](https://github.com/microsoft/TypeScript) |
| electron-builder | 26.18.1 | Сопровождающий: Vladimir Krivosheev; LICENSE: © 2015 Loopline Systems | MIT | Установщики и пакеты Windows/Linux (build-time) | [github.com/electron-userland/electron-builder](https://github.com/electron-userland/electron-builder) |
| Библиотеки AndroidX — AppCompat 1.7.0, Core 1.15.0, Activity 1.9.2, Fragment 1.8.4, CoordinatorLayout 1.2.0, WebKit 1.12.1, Core-Splashscreen 1.0.1 | — | The Android Open Source Project | Apache-2.0 | Интерфейс и интеграция с платформой, входят в состав APK | [androidx.dev](https://androidx.dev) |
| androidx.test: junit 1.2.1, espresso-core 3.6.1 | — | The Android Open Source Project | Apache-2.0 | Только инструментарий тестов, в сборки не попадает | [developer.android.com/testing](https://developer.android.com/testing) |
| Android SDK + Android Gradle Plugin 8.7.2 | — | Google LLC / The Android Open Source Project | Apache-2.0 | Инструментарий сборки APK, в сборки не попадает | [developer.android.com/studio](https://developer.android.com/studio) |
| Gradle | 8.11.1 | Gradle Inc. и соавторы | Apache-2.0 | Инструментарий сборки, в сборки не попадает | [gradle.org](https://gradle.org) |
| Android System WebView | системный компонент | Google LLC (движок Chromium) | Часть ОС Android (обновляется через Google Play) | Веб-рендеринг внутри Android-приложения | [developer.android.com/reference/android/webkit/WebView](https://developer.android.com/reference/android/webkit/WebView) |

## Что куда входит

- **Android APK** — рантайм Capacitor Android, перечисленные выше библиотеки AndroidX и бандл игры. Рендеринг обеспечивает Android System WebView — компонент операционной системы.
- **Десктоп Windows / Linux** — рантайм Electron с бандлом игры внутри `app.asar`. Каждый собранный пакет автоматически содержит собственные лицензионные файлы Electron (`LICENSE.electron.txt`, `LICENSES.chromium.html`), покрывающие Chromium, Node.js и их многочисленные зависимости.
- **Веб-сборка** — только бандл игры. В ней нет сторонних рантайм-JS-библиотек, веб-шрифтов и CDN-ассетов; единственный внешний эндпоинт, который игра может вызывать в рантайме, — настраиваемый пользователем сервис подсказок ИИ.
- **Только build-time** — esbuild, TypeScript, electron-builder, Capacitor CLI, Gradle, Android SDK/AGP и тестовые библиотеки используются для производства сборок и не распространяются внутри них.

## Тексты лицензий

### Лицензия MIT

Применяется к: Capacitor (© 2017-present Drifty Co.), Electron (© Electron contributors, © 2013–2020 GitHub Inc.), esbuild (© 2020 Evan Wallace), electron-builder (© 2015 Loopline Systems). Каждый компонент применяет текст ниже со своей строкой копирайта, как указано в таблице.

```
MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Apache License 2.0

Применяется к: TypeScript (Microsoft Corp.), библиотекам AndroidX, Android SDK и Android Gradle Plugin (Google LLC / The Android Open Source Project), Gradle (Gradle Inc. и соавторы). Полный текст — в файле [LICENSE](LICENSE) этого репозитория и на [apache.org/licenses/LICENSE-2.0](https://www.apache.org/licenses/LICENSE-2.0).
