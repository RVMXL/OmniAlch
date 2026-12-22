import type { EpochInfo, Rarity, SaveData, Upgrades, HintState } from './types';
import type { SynthesisEngine } from './engine';

/**
 * Progression system: Aether points, epochs, altar upgrades (2 -> 5 slots),
 * Oracle hints and the Catalyst.
 */

export const CANON_POINTS: Record<Rarity, number> = { common: 10, rare: 25, epic: 50 };
export const EPOCH_CLOSE_BONUS = 100;
export const EPOCH_CLOSE_THRESHOLD = 0.8;
export const HINT_COST = 15;
/** Share of a slot tier's canonical recipes that must be crafted before the
 * Homunculus starts completing that tier's remaining recipes exactly. */
export const HOMUNCULUS_SMART_THRESHOLD = 0.95;

export interface UpgradeDef {
  id: 'altar' | 'oracle' | 'catalyst' | 'marker' | 'autoadder';
  cost: number;
  key: string;
}

export const UPGRADES: UpgradeDef[] = [
  { id: 'altar', cost: 60, key: 'altar_name' },
  { id: 'oracle', cost: 90, key: 'oracle_name' },
  { id: 'marker', cost: 140, key: 'marker_name' },
  { id: 'autoadder', cost: 150, key: 'autoadder_name' },
  { id: 'catalyst', cost: 240, key: 'catalyst_name' },
];

const ALTAR_COSTS = [60, 200, 550];
const AUTOADDER_COSTS = [150, 320];

export class ProgressionManager {
  constructor(public state: SaveData) {}

  altarSlots(): number {
    return 2 + Math.min(3, this.state.upgrades.altar);
  }

  /** How many elements the Homunculus lays at once: 0 (absent), 2 or 5. */
  autoAdderCount(): 0 | 2 | 5 {
    return this.state.upgrades.autoAdder === 2 ? 5 : this.state.upgrades.autoAdder === 1 ? 2 : 0;
  }

  autoAdderCost(): number | null {
    const lv = this.state.upgrades.autoAdder;
    return lv < 2 ? AUTOADDER_COSTS[lv] : null;
  }

  addPoints(n: number): void {
    this.state.points += n;
  }

  altarCost(): number | null {
    const lv = this.state.upgrades.altar;
    return lv < 3 ? ALTAR_COSTS[lv] : null;
  }

  /** Buy an upgrade; returns true on success. */
  buy(id: UpgradeDef['id']): boolean {
    if (id === 'altar') {
      const cost = this.altarCost();
      if (cost === null || this.state.points < cost) return false;
      this.state.points -= cost;
      this.state.upgrades.altar += 1;
      return true;
    }
    if (id === 'autoadder') {
      const cost = this.autoAdderCost();
      if (cost === null || this.state.points < cost) return false;
      this.state.points -= cost;
      this.state.upgrades.autoAdder = (this.state.upgrades.autoAdder + 1) as 1 | 2;
      return true;
    }
    const def = UPGRADES.find((u) => u.id === id)!;
    if (this.state.upgrades[id] || this.state.points < def.cost) return false;
    this.state.points -= def.cost;
    this.state.upgrades[id] = true;
    return true;
  }

  discoverPoints(rarity: Rarity | undefined, source: string): number {
    const r: Rarity = rarity ?? 'common';
    return source === 'canonical' ? CANON_POINTS[r] : r === 'epic' ? 20 : r === 'rare' ? 10 : 4;
  }

  spendHint(): boolean {
    if (!this.state.upgrades.oracle || this.state.points < HINT_COST) return false;
    this.state.points -= HINT_COST;
    this.state.stats.hintsUsed += 1;
    return true;
  }

  /**
   * Oracle: find a canonical recipe whose ingredients are all discovered,
   * whose result is not, that fits the altar and is not hinted yet.
   * Smallest slot size first. Returns the full recipe, or null.
   */
  findHint(engine: SynthesisEngine, taken: Set<string> = new Set()): { in: string[]; out: string } | null {
    const known = new Set(this.state.discovered);
    const candidates = engine
      .allCanonicalRecipes()
      .filter(
        (r) =>
          !known.has(r.out) &&
          r.in.every((id) => known.has(id)) &&
          r.in.length <= this.altarSlots() &&
          !taken.has(r.out),
      );
    if (candidates.length === 0) return null;
    // smallest undiscovered slot size first: 2-element recipes, then 3, 4, 5
    const minIn = Math.min(...candidates.map((r) => r.in.length));
    const pool = candidates.filter((r) => r.in.length === minIn);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return { in: [...pick.in], out: pick.out };
  }

  /**
   * Buy step: opens the next slot of the first unfinished hint; when every
   * bought hint is fully assembled, the next purchase starts a new one.
   */
  advanceHint(engine: SynthesisEngine): { kind: 'new'; hint: HintState } | { kind: 'reveal'; hint: HintState; id: string } | { kind: 'none' } {
    const partial = this.state.hints.find((h) => h.revealed < h.ins.length);
    if (partial) {
      partial.revealed += 1;
      return { kind: 'reveal', hint: partial, id: partial.ins[partial.revealed - 1] };
    }
    const pick = this.findHint(engine, new Set(this.state.hints.map((h) => h.out)));
    if (!pick) return { kind: 'none' };
    const hint: HintState = { out: pick.out, ins: [...pick.in], revealed: 0, failed: [] };
    this.state.hints.push(hint);
    return { kind: 'new', hint };
  }

  /**
   * Homunculus: elements to lay for the most relevant hint — fully assembled
   * hints first (exact recipe), then partial ones (revealed elements plus
   * guesses). Hints whose target was crafted by any means are dropped here.
   */
  homunculusFill(engine: SynthesisEngine, altarSize: number): { hint: HintState; ids: string[]; guesses: string[] } | null {
    const known = new Set(this.state.discovered);
    this.state.hints = this.state.hints.filter((h) => !known.has(h.out));
    const fits = (h: HintState) => h.ins.length <= altarSize;
    const hint = this.state.hints.find((h) => fits(h) && h.revealed === h.ins.length) ?? this.state.hints.find(fits);
    if (!hint) return null;
    const ids = hint.ins.slice(0, hint.revealed);
    const guesses = guessCombo(this.state, engine, ids, hint.ins.length - hint.revealed, hint.failed);
    return { hint, ids, guesses };
  }

  /** Record a wrong guess combination for the hint targeting `out`. */
  recordFailedCombo(out: string, combo: string[]): boolean {
    const hint = this.state.hints.find((h) => h.out === out);
    if (!hint || !combo.length) return false;
    const kk = [...combo].sort().join('+');
    if (hint.failed.some((c) => [...c].sort().join('+') === kk)) return false;
    hint.failed.push([...combo].sort());
    if (hint.failed.length > 60) hint.failed.shift();
    return true;
  }

  /** Record a wrong whole-altar combination for the hintless random mode. */
  recordFailedRandom(combo: string[]): boolean {
    if (!combo.length) return false;
    const kk = [...combo].sort().join('+');
    if (this.state.failedCombos.some((c) => [...c].sort().join('+') === kk)) return false;
    this.state.failedCombos.push([...combo].sort());
    if (this.state.failedCombos.length > 60) this.state.failedCombos.shift();
    return true;
  }

  /** Progress list per epoch. */
  epochProgress(epochs: EpochInfo[]): { epoch: EpochInfo; found: number; total: number; ratio: number; closed: boolean }[] {
    return epochs.map((epoch) => {
      const found = epoch.elementIds.filter((id) => this.state.discovered.includes(id)).length;
      const total = epoch.elementIds.length || 1;
      const closed = this.state.epochClosed.includes(epoch.key);
      return { epoch, found, total, ratio: found / total, closed };
    });
  }

  /** Close epochs that reached the threshold; returns newly closed epochs (with bonuses applied). */
  checkEpochClose(epochs: EpochInfo[]): EpochInfo[] {
    const newly: EpochInfo[] = [];
    for (const epoch of epochs) {
      if (this.state.epochClosed.includes(epoch.key)) continue;
      const found = epoch.elementIds.filter((id) => this.state.discovered.includes(id)).length;
      if (epoch.elementIds.length > 0 && found / epoch.elementIds.length >= EPOCH_CLOSE_THRESHOLD) {
        this.state.epochClosed.push(epoch.key);
        this.addPoints(EPOCH_CLOSE_BONUS);
        newly.push(epoch);
      }
    }
    return newly;
  }

  upgradesView(): { id: UpgradeDef['id']; key: string; cost: number | null; owned: boolean }[] {
    return UPGRADES.map((u) => ({
      id: u.id,
      key: u.key,
      cost: u.id === 'altar' ? this.altarCost() : u.id === 'autoadder' ? this.autoAdderCost() : u.cost,
      owned:
        u.id === 'altar'
          ? this.state.upgrades.altar >= 3
          : u.id === 'autoadder'
            ? this.state.upgrades.autoAdder >= 2
            : this.state.upgrades[u.id],
    }));
  }
}

export type { Upgrades };

/**
 * Random guess for unrevealed hint slots: distinct discovered non-personal
 * elements (Arcane-Mark-exhausted ones are excluded — they cannot lead to any
 * undiscovered recipe), never repeating a combination that already produced
 * a wrong result. Combinations are compared as sets: order does not matter.
 */
export function guessCombo(
  state: SaveData,
  engine: SynthesisEngine,
  placed: string[],
  n: number,
  failed: string[][],
): string[] {
  if (n <= 0) return [];
  const exhausted = state.upgrades.marker ? engine.exhaustedIds(state.discovered) : null;
  const pool = state.discovered.filter((id) => {
    if (placed.includes(id)) return false;
    const el = engine.get(id);
    if (!el || el.personal) return false;
    return !exhausted || !exhausted.has(id);
  });
  if (!pool.length) return [];
  const take = Math.min(n, pool.length);
  const kk = (c: string[]) => [...c].sort().join('+');
  const banned = new Set(failed.map(kk));
  for (let attempt = 0; attempt < 250; attempt++) {
    const rest = [...pool];
    const combo: string[] = [];
    for (let i = 0; i < take; i++) combo.push(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]);
    if (!banned.has(kk(combo))) return combo;
  }
  // every random draw collided — walk the combinations systematically
  const sorted = [...pool].sort();
  const idx = Array.from({ length: take }, (_, i) => i);
  for (;;) {
    const combo = idx.map((i) => sorted[i]);
    if (!banned.has(kk(combo))) return combo;
    let p = take - 1;
    while (p >= 0 && idx[p] === sorted.length - take + p) p--;
    if (p < 0) break;
    idx[p] += 1;
    for (let q = p + 1; q < take; q++) idx[q] = idx[q - 1] + 1;
  }
  return [];
}

/**
 * Random fill for the hintless mode: draws `n` distinct elements from `pool`
 * on top of `placed`, never repeating a whole combination that already gave a
 * wrong result. Combinations are compared as sets: order does not matter.
 */
export function randomFill(placed: string[], pool: string[], n: number, failed: string[][]): string[] {
  if (n <= 0 || !pool.length) return [];
  const take = Math.min(n, pool.length);
  const kk = (c: string[]) => [...c].sort().join('+');
  const banned = new Set(failed.map(kk));
  const base = [...placed].sort();
  for (let attempt = 0; attempt < 250; attempt++) {
    const rest = [...pool];
    const drawn: string[] = [];
    for (let i = 0; i < take; i++) drawn.push(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]);
    if (!banned.has(kk([...base, ...drawn]))) return drawn;
  }
  // every random draw collided — walk the combinations systematically (bounded)
  const sorted = [...pool].sort();
  const idx = Array.from({ length: take }, (_, i) => i);
  let steps = 0;
  for (;;) {
    const drawn = idx.map((i) => sorted[i]);
    if (!banned.has(kk([...base, ...drawn]))) return drawn;
    if (++steps > 20000) return drawn; // best effort
    let p = take - 1;
    while (p >= 0 && idx[p] === sorted.length - take + p) p--;
    if (p < 0) return drawn; // every combination is banned — repeat the last one
    idx[p] += 1;
    for (let q = p + 1; q < take; q++) idx[q] = idx[q - 1] + 1;
  }
}
