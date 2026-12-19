/** Build the web bundle into dist/ (esbuild + static assets). */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const dist = 'dist';

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, 'icons'), { recursive: true });
fs.mkdirSync(path.join(dist, 'data', 'recipes'), { recursive: true });

await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  outfile: 'dist/main.js',
  logLevel: 'info',
});

const copy = (src, dest) => fs.copyFileSync(src, path.join(dist, dest));
copy('index.html', 'index.html');
copy('manifest.webmanifest', 'manifest.webmanifest');
copy('src/styles.css', 'styles.css');
for (const f of fs.readdirSync('assets/icons')) copy(path.join('assets/icons', f), path.join('icons', f));
for (const f of fs.readdirSync('data/recipes')) copy(path.join('data/recipes', f), path.join('data/recipes', f));

console.log('dist/ is ready');
