import type { EpochInfo, Rarity, SaveData, Upgrades } from './types';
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
   * Oracle: find a canonical recipe whose ingredients are all discovered
   * but whose result is not. Returns the ingredient ids, or null.
   */
  findHint(engine: SynthesisEngine): string[] | null {
    const known = new Set(this.state.discovered);
    const candidates = engine
      .allCanonicalRecipes()
      .filter((r) => !known.has(r.out) && r.in.every((id) => known.has(id)));
    if (candidates.length === 0) return null;
    // smallest undiscovered slot size first: 2-element recipes, then 3, 4, 5
    const minIn = Math.min(...candidates.map((r) => r.in.length));
    const pool = candidates.filter((r) => r.in.length === minIn);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return [...pick.in];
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
