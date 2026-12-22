import type { HybridMode, Lang, SaveData } from './types';
import { DEFAULT_AI } from './types';

const SAVE_KEY = 'omnialch_save_v1';
const SAVE_VERSION = 1;

export function defaultSave(lang: Lang = 'en'): SaveData {
  return {
    v: SAVE_VERSION,
    lang,
    sound: true,
    showPersonal: true,
    points: 0,
    upgrades: { altar: 0, oracle: false, catalyst: false, marker: false, autoAdder: 0 },
    discovered: [],
    personal: [],
    epochClosed: [],
    stats: { crafts: 0, discoveries: 0, hintsUsed: 0 },
    hybrids: 'off',
    ai: { ...DEFAULT_AI },
    hintBank: [],
    hints: [],
    failedCombos: [],
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    return normalize(JSON.parse(raw));
  } catch {
    return defaultSave();
  }
}

export function persistSave(s: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
  } catch {
    /* storage full or unavailable — the game keeps running in memory */
  }
}

/** Accepts a parsed object, fills missing fields, returns a valid SaveData. */
export function normalize(raw: unknown): SaveData {
  const d = defaultSave();
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Partial<SaveData>;
  if (r.lang === 'ru' || r.lang === 'en') d.lang = r.lang;
  if (typeof r.sound === 'boolean') d.sound = r.sound;
  if (typeof r.showPersonal === 'boolean') d.showPersonal = r.showPersonal;
  if (typeof r.points === 'number' && r.points >= 0) d.points = Math.floor(r.points);
  if (r.upgrades && typeof r.upgrades === 'object') {
    d.upgrades.altar = Math.max(0, Math.min(3, Math.floor((r.upgrades as SaveData['upgrades']).altar ?? 0)));
    d.upgrades.oracle = Boolean((r.upgrades as SaveData['upgrades']).oracle);
    d.upgrades.catalyst = Boolean((r.upgrades as SaveData['upgrades']).catalyst);
    d.upgrades.marker = Boolean((r.upgrades as SaveData['upgrades']).marker);
    d.upgrades.autoAdder = Math.max(0, Math.min(2, Math.floor((r.upgrades as SaveData['upgrades']).autoAdder ?? 0))) as SaveData['upgrades']['autoAdder'];
  }
  if (Array.isArray(r.discovered)) d.discovered = r.discovered.filter((x) => typeof x === 'string');
  if (Array.isArray(r.personal)) d.personal = r.personal.filter((x) => x && typeof x.id === 'string');
  if (Array.isArray(r.epochClosed)) d.epochClosed = r.epochClosed.filter((x) => typeof x === 'string');
  if (Array.isArray(r.hintBank)) {
    d.hintBank = r.hintBank.filter((x) => typeof x === 'string').slice(0, 200);
  }
  if (Array.isArray(r.hints)) {
    type HintRaw = { out?: unknown; ins?: unknown; revealed?: unknown; failed?: unknown };
    d.hints = (r.hints as HintRaw[])
      .filter((h) => h && typeof h.out === 'string' && Array.isArray(h.ins))
      .slice(0, 60)
      .map((h) => ({
        out: h.out as string,
        ins: (h.ins as unknown[]).filter((x): x is string => typeof x === 'string').slice(0, 5),
        revealed: Math.max(
          0,
          Math.min((h.ins as string[]).length, Math.floor(typeof h.revealed === 'number' ? h.revealed : 0)),
        ),
        failed: Array.isArray(h.failed)
          ? (h.failed as unknown[])
              .filter((c): c is string[] => Array.isArray(c))
              .slice(0, 60)
              .map((c) => [...new Set(c.filter((x): x is string => typeof x === 'string'))].sort())
          : [],
      }));
  }
  if (Array.isArray(r.failedCombos)) {
    d.failedCombos = (r.failedCombos as unknown[])
      .filter((c): c is string[] => Array.isArray(c))
      .slice(0, 60)
      .map((c) => [...new Set(c.filter((x): x is string => typeof x === 'string'))].sort());
  }
  if (r.stats && typeof r.stats === 'object') {
    d.stats.crafts = Math.max(0, Math.floor((r.stats as SaveData['stats']).crafts ?? 0));
    d.stats.discoveries = Math.max(0, Math.floor((r.stats as SaveData['stats']).discoveries ?? 0));
    d.stats.hintsUsed = Math.max(0, Math.floor((r.stats as SaveData['stats']).hintsUsed ?? 0));
  }
  // hybrid mode: explicit value, or legacy saves with the AI checkbox on -> 'ai'
  const H: HybridMode[] = ['off', 'builtin', 'ai'];
  if (r.hybrids && H.includes(r.hybrids)) d.hybrids = r.hybrids;
  if (r.ai && typeof r.ai === 'object') {
    const a = r.ai as SaveData['ai'] & { enabled?: boolean };
    if (typeof a.apiUrl === 'string') d.ai.apiUrl = a.apiUrl;
    if (typeof a.apiKey === 'string') d.ai.apiKey = a.apiKey;
    if (typeof a.model === 'string') d.ai.model = a.model;
    // drop the legacy pre-filled dummy endpoint + stale default model
    if (!d.ai.apiKey && d.ai.model === 'gpt-4o-mini') {
      d.ai.apiUrl = '';
      d.ai.model = '';
    }
    if (a.enabled && a.apiKey) d.hybrids = 'ai';
  }
  return d;
}

/** Trigger a browser download of the save as .json. */
export function exportSave(s: SaveData): void {
  const blob = new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'omnialch-save.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

/** Parse and normalize a save from a File. Rejects invalid files. */
export async function importSave(file: File): Promise<SaveData> {
  const text = await file.text();
  const raw = JSON.parse(text) as unknown;
  const parsed = normalize(raw);
  if (!Array.isArray((raw as SaveData).discovered)) throw new Error('invalid save');
  return parsed;
}
