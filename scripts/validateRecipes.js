#!/usr/bin/env node
/**
 * OmniAlch recipe base validator.
 *
 * Checks every pack in data/recipes/:
 *  - JSON syntax;
 *  - required fields on every element (id, en, ru, icon, category, tags[state,temp,tech,life,magic]);
 *  - duplicate element ids across packs;
 *  - duplicate combination keys (order-insensitive) across packs;
 *  - recipes referencing unknown elements, wrong slot count, repeated ingredient in one recipe;
 *  - "hanging" elements: not base and not craftable from the 4 base elements;
 *  - epoch metadata presence;
 *  - index.json consistency (--ci) / regeneration (--update-index).
 *
 * Exit code 1 on any error.
 *
 * Usage:
 *   node scripts/validateRecipes.js               # validate
 *   node scripts/validateRecipes.js --update-index  # validate + rewrite index.json
 *   node scripts/validateRecipes.js --ci            # validate + verify index.json is up to date
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RECIPES_DIR = path.join(__dirname, '..', 'data', 'recipes');
const INDEX_FILE = path.join(RECIPES_DIR, 'index.json');
const TAG_KEYS = ['state', 'temp', 'tech', 'life', 'magic'];
const MIN_SLOTS = 2;
const MAX_SLOTS = 5;

const args = process.argv.slice(2);
const updateIndex = args.includes('--update-index');
const ciMode = args.includes('--ci');

const errors = [];
const warnings = [];
const err = (file, msg) => errors.push(`[${path.basename(file)}] ${msg}`);
const warn = (file, msg) => warnings.push(`[${path.basename(file)}] ${msg}`);

// ---------- load packs ----------
const files = fs.readdirSync(RECIPES_DIR)
  .filter((f) => f.endsWith('.json') && f !== 'index.json')
  .sort();

if (files.length === 0) {
  console.error('No recipe packs found in', RECIPES_DIR);
  process.exit(1);
}

const packs = [];
for (const file of files) {
  const full = path.join(RECIPES_DIR, file);
  let json;
  try {
    json = JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch (e) {
    err(file, `JSON syntax error: ${e.message}`);
    continue;
  }
  packs.push({ file, json });
}

// ---------- element checks ----------
const elements = new Map(); // id -> {def, file}
const comboOwners = new Map(); // sorted key -> file

for (const { file, json } of packs) {
  if (!Array.isArray(json.elements)) { err(file, '"elements" is not an array'); continue; }
  if (!Array.isArray(json.recipes)) { err(file, '"recipes" is not an array'); continue; }
  if (!json.epoch || !json.epoch.en || !json.epoch.ru) {
    err(file, 'missing epoch metadata {en, ru}');
  }

  for (const el of json.elements) {
    if (!el || typeof el.id !== 'string' || !el.id) { err(file, `element without id: ${JSON.stringify(el)}`); continue; }
    if (elements.has(el.id)) {
      err(file, `duplicate element id "${el.id}" (first defined in ${elements.get(el.id).file})`);
      continue;
    }
    if (!el.base) {
      for (const f of ['en', 'ru', 'icon', 'category']) {
        if (typeof el[f] !== 'string' || !el[f].trim()) err(file, `element "${el.id}": missing "${f}"`);
      }
      if (!el.tags || typeof el.tags !== 'object') {
        err(file, `element "${el.id}": missing hidden tags`);
      } else {
        for (const k of TAG_KEYS) {
          if (typeof el.tags[k] !== 'number' || el.tags[k] < 0 || el.tags[k] > 3) {
            err(file, `element "${el.id}": tag "${k}" must be a number 0..3`);
          }
        }
      }
      if (el.rarity && !['common', 'rare', 'epic'].includes(el.rarity)) {
        err(file, `element "${el.id}": unknown rarity "${el.rarity}"`);
      }
    }
    elements.set(el.id, { def: el, file });
  }
}

// ---------- recipe checks ----------
const recipesByOut = new Map();
for (const { file, json } of packs) {
  if (!Array.isArray(json.recipes)) continue;
  for (const r of json.recipes) {
    if (!r || !Array.isArray(r.in) || typeof r.out !== 'string') {
      err(file, `bad recipe record: ${JSON.stringify(r)}`);
      continue;
    }
    if (r.in.length < MIN_SLOTS || r.in.length > MAX_SLOTS) {
      err(file, `recipe for "${r.out}" has ${r.in.length} ingredients (allowed ${MIN_SLOTS}..${MAX_SLOTS})`);
    }
    const set = new Set(r.in);
    if (set.size !== r.in.length) {
      err(file, `recipe for "${r.out}" repeats an ingredient: [${r.in.join(', ')}]`);
    }
    for (const id of r.in) {
      if (!elements.has(id)) err(file, `recipe for "${r.out}" references unknown ingredient "${id}"`);
    }
    if (!elements.has(r.out)) err(file, `recipe produces unknown element "${r.out}"`);

    const key = [...r.in].sort().join('+');
    if (comboOwners.has(key)) {
      err(file, `duplicate combination "${key}" -> "${r.out}" (already -> "${comboOwners.get(key).key}" in ${comboOwners.get(key).file})`);
    } else {
      comboOwners.set(key, { key: r.out, file });
    }
    if (!recipesByOut.has(r.out)) recipesByOut.set(r.out, []);
    recipesByOut.get(r.out).push({ in: r.in, key, file });
  }
}

// ---------- reachability (BFS fixpoint from base elements) ----------
const base = [...elements.values()].filter((e) => e.def.base).map((e) => e.def.id);
if (base.length === 0) errors.push('no base elements defined (expected 4: air, earth, fire, water)');
if (base.length !== 4) warn('base', `${base.length} base elements instead of 4`);

const known = new Set(base);
let changed = true;
while (changed) {
  changed = false;
  for (const [out, list] of recipesByOut) {
    if (known.has(out)) continue;
    for (const r of list) {
      if (r.in.every((id) => known.has(id))) { known.add(out); changed = true; break; }
    }
  }
}

for (const [id, { file }] of elements) {
  if (!known.has(id)) err(file, `"${id}" is unreachable: cannot be crafted from base elements [${base.join(', ')}]`);
}

// ---------- index.json ----------
const expectedIndex = JSON.stringify({ packs: files }, null, 2) + '\n';
if (updateIndex) {
  fs.writeFileSync(INDEX_FILE, expectedIndex);
  console.log('index.json updated:', files.join(', '));
} else {
  let actual = null;
  try {
    actual = fs.readFileSync(INDEX_FILE, 'utf8');
  } catch { /* missing */ }
  if (actual === null) {
    err('index.json', 'missing index.json — run `npm run validate -- --update-index`');
  } else if (ciMode && actual !== expectedIndex) {
    err('index.json', 'out of date — run `npm run validate -- --update-index` and commit');
  }
}

// ---------- report ----------
console.log(`Packs: ${packs.length} | Elements: ${elements.size} | Recipes: ${comboOwners.size}`);
if (warnings.length) {
  console.log('\nWarnings:');
  for (const w of warnings) console.log('  -', w);
}
if (errors.length) {
  console.error(`\nFAILED: ${errors.length} error(s):`);
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}
console.log('Recipe base is valid.');
