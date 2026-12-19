# Third-Party Components and Notices

[Русский](THIRD-PARTY-NOTICES.ru.md) | English

OmniAlch's own code, assets, recipes and packs are licensed under [Apache-2.0](LICENSE) © 2026 RVMXL. This file lists the third-party components used by or bundled into OmniAlch builds, together with their authors, copyright holders and licenses. Versions reflect the state of the project as of **v1.3.1** (December 2026); current versions are tracked in `package.json` / `package-lock.json` / `android/variables.gradle`.

## Components

| Component | Version | Author / copyright holder | License | Role | Source |
| --- | --- | --- | --- | --- | --- |
| Capacitor (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`) | 7.6.11 | Ionic Team; LICENSE: © 2017-present Drifty Co. | MIT | Native app shell and runtime for the Android build; project tooling | [github.com/ionic-team/capacitor](https://github.com/ionic-team/capacitor) |
| Electron | 45.8.2 | Electron contributors; © 2013–2020 GitHub Inc. | MIT (plus bundled licenses, see below) | Desktop runtime for the Windows and Linux builds; ships Chromium and Node.js | [github.com/electron/electron](https://github.com/electron/electron) |
| esbuild | 0.25.12 | Evan Wallace; © 2020 Evan Wallace | MIT | JavaScript/TypeScript bundler (build-time) | [github.com/evanw/esbuild](https://github.com/evanw/esbuild) |
| TypeScript | 5.9.3 | Microsoft Corp. | Apache-2.0 | Source language and compiler (build-time) | [github.com/microsoft/TypeScript](https://github.com/microsoft/TypeScript) |
| electron-builder | 26.18.1 | Maintainer: Vladimir Krivosheev; LICENSE: © 2015 Loopline Systems | MIT | Windows/Linux installers and packages (build-time) | [github.com/electron-userland/electron-builder](https://github.com/electron-userland/electron-builder) |
| AndroidX libraries — AppCompat 1.7.0, Core 1.15.0, Activity 1.9.2, Fragment 1.8.4, CoordinatorLayout 1.2.0, WebKit 1.12.1, Core-Splashscreen 1.0.1 | — | The Android Open Source Project | Apache-2.0 | UI and platform integration, bundled into the APK | [androidx.dev](https://androidx.dev) |
| androidx.test: junit 1.2.1, espresso-core 3.6.1 | — | The Android Open Source Project | Apache-2.0 | On-device test toolchain only, not shipped | [developer.android.com/testing](https://developer.android.com/testing) |
| Android SDK + Android Gradle Plugin 8.7.2 | — | Google LLC / The Android Open Source Project | Apache-2.0 | Build toolchain for the APK, not shipped | [developer.android.com/studio](https://developer.android.com/studio) |
| Gradle | 8.11.1 | Gradle Inc. and contributors | Apache-2.0 | Build toolchain, not shipped | [gradle.org](https://gradle.org) |
| Android System WebView | system component | Google LLC (Chromium engine) | Part of the Android OS (updated via Google Play) | Web rendering inside the Android app | [developer.android.com/reference/android/webkit/WebView](https://developer.android.com/reference/android/webkit/WebView) |

## What is shipped where

- **Android APK** — Capacitor Android runtime, the AndroidX libraries listed above, and the game bundle. Rendering is provided by Android System WebView, a component of the operating system.
- **Windows / Linux desktop** — the Electron runtime with the game bundle inside `app.asar`. Every packaged app automatically carries Electron's own license files (`LICENSE.electron.txt`, `LICENSES.chromium.html`), which cover Chromium, Node.js and their numerous dependencies.
- **Web build** — the game bundle only. It contains no third-party runtime JavaScript libraries, no web fonts and no CDN assets; the single outbound endpoint the game can call at runtime is the user-configured AI hint service.
- **Build-time only** — esbuild, TypeScript, electron-builder, Capacitor CLI, Gradle, Android SDK/AGP and the test libraries are used to produce the builds and are not distributed inside them.

## License texts

### MIT License

Applies to: Capacitor (© 2017-present Drifty Co.), Electron (© Electron contributors, © 2013–2020 GitHub Inc.), esbuild (© 2020 Evan Wallace), electron-builder (© 2015 Loopline Systems). Each component applies the text below with its own copyright line, as listed.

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

Applies to: TypeScript (Microsoft Corp.), the AndroidX libraries, the Android SDK and Android Gradle Plugin (Google LLC / The Android Open Source Project), Gradle (Gradle Inc. and contributors). The full text is available in the [LICENSE](LICENSE) file of this repository and at [apache.org/licenses/LICENSE-2.0](https://www.apache.org/licenses/LICENSE-2.0).
