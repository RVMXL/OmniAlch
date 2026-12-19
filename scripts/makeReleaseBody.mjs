/**
 * Generates the release texts for a version from CHANGELOG.md and
 * CHANGELOG.ru.md.
 *
 * Following the repo-wide style (same as the other RVMXL repositories):
 *  - the GitHub Release body is written in ONE language (English) with a
 *    cross-link to the committed Russian translation file;
 *  - the Russian version lives in docs/RELEASE-<version>.ru.md and links
 *    back to docs/RELEASE-<version>.md.
 *
 * Files written:
 *   release_notes.md             -> GitHub Release body (English)
 *   docs/RELEASE-<version>.md    -> English copy (target of the RU link)
 *   docs/RELEASE-<version>.ru.md -> Russian translation
 *
 * Commit both docs/RELEASE-* files together with the release tag.
 *
 * Usage:
 *   node scripts/makeReleaseBody.mjs v1.2.3            # default output paths
 *   node scripts/makeReleaseBody.mjs v1.2.3 out.md     # custom release body file
 */
import fs from 'node:fs';

const REPO = 'https://github.com/RVMXL/OmniAlch';
const tagArg = process.argv[2] ?? '';
const version = (tagArg.replace(/^v/, '') || JSON.parse(fs.readFileSync('package.json', 'utf8')).version);
const bodyFile = process.argv[3] ?? 'release_notes.md';

/** Extract the "## [X.Y.Z]" section body from a changelog file. */
function section(file, ver) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const start = lines.findIndex((l) => l.startsWith(`## [${ver}]`));
  if (start === -1) throw new Error(`No [${ver}] section found in ${file}`);
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i].startsWith('## [')) { end = i; break; }
  }
  const body = lines.slice(start + 1, end).join('\n').trim();
  if (!body) throw new Error(`[${ver}] section in ${file} is empty`);
  return body;
}

const en = section('CHANGELOG.md', version);
const ru = section('CHANGELOG.ru.md', version);

const DOWNLOADS = {
  en: [
    '- `OmniAlch-v' + version + '.apk` — signed Android build. Updates install over the previous version without uninstalling (same signature).',
    '- `OmniAlch-web-v' + version + '.zip` — static web build: unzip and open `index.html` in any browser.',
    '- `OmniAlch-' + version + '-win-x64-setup.exe` — Windows installer (win-x64, unsigned — SmartScreen may ask to keep the file).',
    '- `OmniAlch-' + version + '-win-x64-portable.zip` — portable Windows build (win-x64): unzip and run `OmniAlch.exe`.',
    '- `OmniAlch-' + version + '-linux-x86_64.AppImage` — Linux: `chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage`.',
    '- `OmniAlch-' + version + '-linux-x64-portable.zip` — portable Linux build.',
  ],
  ru: [
    '- `OmniAlch-v' + version + '.apk` — подписанная сборка для Android. Обновления ставятся поверх предыдущей версии без удаления (та же подпись).',
    '- `OmniAlch-web-v' + version + '.zip` — статическая веб-сборка: распаковать и открыть `index.html` в любом браузере.',
    '- `OmniAlch-' + version + '-win-x64-setup.exe` — установщик для Windows (win-x64, без подписи — SmartScreen может предупредить).',
    '- `OmniAlch-' + version + '-win-x64-portable.zip` — портативная сборка Windows (win-x64): распаковать и запустить `OmniAlch.exe`.',
    '- `OmniAlch-' + version + '-linux-x86_64.AppImage` — Linux: `chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage`.',
    '- `OmniAlch-' + version + '-linux-x64-portable.zip` — портативная сборка Linux.',
  ],
};

const md = (file) => `${REPO}/blob/main/${file}`;

// 1. GitHub Release body: English only + cross-link to the RU translation file
const body = `[Русский](${md(`docs/RELEASE-${version}.ru.md`)}) | English

${en}

### Downloads
${DOWNLOADS.en.join('\n')}
`;
fs.writeFileSync(bodyFile, body);
console.log(`Release body (EN) written to ${bodyFile}`);

// 2. English copy in docs/ (target of the RU cross-link)
fs.mkdirSync('docs', { recursive: true });
const enDoc = `# OmniAlch ${version}

[Русский](${md(`docs/RELEASE-${version}.ru.md`)}) | English

${en}

### Downloads
${DOWNLOADS.en.join('\n')}
`;
fs.writeFileSync(`docs/RELEASE-${version}.md`, enDoc);
console.log(`docs/RELEASE-${version}.md written`);

// 3. Russian translation file
const ruDoc = `# OmniAlch ${version}

[English](${md(`docs/RELEASE-${version}.md`)}) | Русский

${ru}

### Файлы
${DOWNLOADS.ru.join('\n')}
`;
fs.writeFileSync(`docs/RELEASE-${version}.ru.md`, ruDoc);
console.log(`docs/RELEASE-${version}.ru.md written`);
