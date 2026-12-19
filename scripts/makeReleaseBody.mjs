/**
 * Generates the GitHub Release body for a version from CHANGELOG.md and
 * CHANGELOG.ru.md, so every release ships real bilingual notes instead of
 * a hardcoded text. Cross-language links follow the repo-wide .md style:
 * "[Русский](link) | English" at the top of the body.
 *
 * Usage:
 *   node scripts/makeReleaseBody.mjs v1.2.3            # write release_notes.md
 *   node scripts/makeReleaseBody.mjs v1.2.3 out.md     # custom output file
 */
import fs from 'node:fs';

const tagArg = process.argv[2] ?? '';
const version = tagArg.replace(/^v/, '') || JSON.parse(fs.readFileSync('package.json', 'utf8')).version;
const outFile = process.argv[3] ?? 'release_notes.md';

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

const body = `[Русский](#русская-версия) | English

${en}

### Downloads
- \`OmniAlch-v${version}.apk\` — signed Android build. Updates install over the previous version without uninstalling (same signature).
- \`OmniAlch-web-v${version}.zip\` — static web build: unzip and open \`index.html\` in any browser.
- \`OmniAlch-${version}-setup.exe\` — Windows installer (unsigned, SmartScreen may ask to keep the file).
- \`OmniAlch-${version}-win-x64.zip\` — Windows portable: unzip and run \`OmniAlch.exe\`.
- \`OmniAlch-${version}-linux-x86_64.AppImage\` — Linux: \`chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage\`.
- \`OmniAlch-${version}-linux-x64.zip\` — Linux portable.

---

## Русская версия

${ru}

### Файлы
- \`OmniAlch-v${version}.apk\` — подписанная сборка для Android. Обновления ставятся поверх предыдущей версии без удаления (та же подпись).
- \`OmniAlch-web-v${version}.zip\` — статическая веб-сборка: распаковать и открыть \`index.html\` в любом браузере.
- \`OmniAlch-${version}-setup.exe\` — установщик для Windows (без подписи — SmartScreen может предупредить).
- \`OmniAlch-${version}-win-x64.zip\` — портативная версия для Windows: распаковать и запустить \`OmniAlch.exe\`.
- \`OmniAlch-${version}-linux-x86_64.AppImage\` — Linux: \`chmod +x OmniAlch-*.AppImage && ./OmniAlch-*.AppImage\`.
- \`OmniAlch-${version}-linux-x64.zip\` — портативная версия для Linux.
`;

fs.writeFileSync(outFile, body);
console.log(`Release notes for ${version} written to ${outFile} (${body.length} chars)`);
