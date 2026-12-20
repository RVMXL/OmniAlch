import { generate } from './procedural';
import type { ProceduralOptions } from './procedural';
import type { CombineResult, EpochInfo, ElementDef, PackMeta } from './types';

/**
 * Layer 1 + Layer 2 of the hybrid synthesis system.
 *
 * - Layer 1: canonical recipes from data/recipes/*.json (highest priority);
 * - Layer 2: deterministic procedural combinator for unknown combos.
 * Layer 3 (AI) lives in ai.ts and is invoked by the UI before falling
 * back to the procedural generator.
 */
export class SynthesisEngine {
  /** sorted("a","b","c") -> element id */
  private canonical = new Map<string, string>();
  private elements = new Map<string, ElementDef>();
  private packs: PackMeta[] = [];
  private personal = new Map<string, ElementDef>();

  static comboKey(ids: string[]): string {
    return [...ids].map((s) => s.trim()).sort().join('+');
  }

  /** Fetch data/recipes/index.json and every pack listed there. */
  async load(): Promise<void> {
    const res = await fetch('./data/recipes/index.json');
    if (!res.ok) throw new Error('Cannot load data/recipes/index.json');
    const index = (await res.json()) as { packs: string[] };
    for (const file of index.packs) {
      const r = await fetch(`./data/recipes/${file}`);
      if (!r.ok) throw new Error(`Cannot load pack ${file}`);
      this.packs.push(await r.json());
    }
    for (const pack of this.packs) {
      for (const el of pack.elements) {
        if (!this.elements.has(el.id)) this.elements.set(el.id, el);
        if (el.base) continue;
      }
      for (const r of pack.recipes) {
        const key = SynthesisEngine.comboKey(r.in);
        if (!this.canonical.has(key)) this.canonical.set(key, r.out);
      }
    }
  }

  /** Register player-owned (procedural/AI) elements from the save. */
  registerPersonal(list: ElementDef[]): void {
    for (const el of list) {
      this.personal.set(el.id, el);
      this.elements.set(el.id, el);
    }
  }

  allElements(): Map<string, ElementDef> {
    return this.elements;
  }

  get(id: string): ElementDef | undefined {
    return this.elements.get(id);
  }

  name(id: string, lang: 'ru' | 'en'): string {
    const el = this.elements.get(id);
    return el ? (lang === 'ru' ? el.ru : el.en) : id;
  }

  /** Layer 1 lookup: canonical recipe for this combination, or null. */
  canonicalLookup(ids: string[]): ElementDef | null {
    const out = this.canonical.get(SynthesisEngine.comboKey(ids));
    return out ? this.elements.get(out) ?? null : null;
  }

  hasPersonal(id: string): boolean {
    return this.personal.has(id);
  }

  /**
   * Canonical recipes whose ingredients are all discovered and whose result
   * is still unknown. Used by the Oracle hints and the Homunculus auto-adder.
   */
  openRecipes(discovered: string[]): { in: string[]; out: string }[] {
    const known = new Set(discovered);
    return this.allCanonicalRecipes().filter(
      (r) => !known.has(r.out) && r.in.every((id) => known.has(id)),
    );
  }

  /**
   * Canonical (non-personal) elements that can no longer contribute to any
   * undiscovered canonical recipe: every recipe containing them already has
   * a discovered result. The Arcane Mark dims these in the library.
   */
  exhaustedIds(discovered: string[]): Set<string> {
    const known = new Set(discovered);
    const canLead = new Set<string>();
    for (const r of this.allCanonicalRecipes()) {
      if (!known.has(r.out)) for (const id of r.in) canLead.add(id);
    }
    const out = new Set<string>();
    for (const el of this.elements.values()) {
      if (el.personal) continue;
      if (!canLead.has(el.id)) out.add(el.id);
    }
    return out;
  }

  /**
   * Slot tiers (2..5) whose canonical recipes are almost fully crafted —
   * within the given threshold (0.95). The Homunculus uses these tiers for
   * exact completion of the remaining recipes (its endgame assist); the
   * slack of one recipe keeps small tiers usable (e.g. 14/15 crafted).
   */
  smartTiers(discovered: string[], threshold: number): Set<number> {
    const known = new Set(discovered);
    const done = new Map<number, number>();
    const total = new Map<number, number>();
    for (const r of this.allCanonicalRecipes()) {
      const n = r.in.length;
      total.set(n, (total.get(n) ?? 0) + 1);
      if (known.has(r.out)) done.set(n, (done.get(n) ?? 0) + 1);
    }
    const out = new Set<number>();
    for (const [n, tot] of total) {
      const slack = Math.max(1, Math.ceil(tot * (1 - threshold)));
      if (tot - (done.get(n) ?? 0) <= slack) out.add(n);
    }
    return out;
  }

  /** Lowercased EN+RU names of every known element, for duplicate-name checks. */
  existingNames(): Set<string> {
    const names = new Set<string>();
    for (const el of this.elements.values()) {
      names.add(el.en.toLowerCase());
      names.add(el.ru.toLowerCase());
    }
    return names;
  }

  /**
   * Full offline synthesis: canonical first, then the procedural layer.
   * If the result is a known personal element, it is returned unchanged.
   */
  combineOffline(ids: string[], catalystLevel: boolean): CombineResult {
    const canon = this.canonicalLookup(ids);
    if (canon) return { element: canon, source: 'canonical' };

    const opts: ProceduralOptions = {
      catalystLevel,
      existingNames: this.existingNames(),
    };
    const generated = generate(ids, this.resolve(ids), opts);
    const existing = this.personal.get(generated.id);
    if (existing) return { element: existing, source: existing.source ?? 'procedural' };
    this.personal.set(generated.id, generated);
    this.elements.set(generated.id, generated);
    return { element: generated, source: 'procedural' };
  }

  resolve(ids: string[]): ElementDef[] {
    return ids.map((id) => this.elements.get(id)).filter((el): el is ElementDef => Boolean(el));
  }

  /** Personal elements owned by the player (for saving). */
  personalList(): ElementDef[] {
    return [...this.personal.values()];
  }

  /** Epochs derived from pack metadata. */
  buildEpochs(): EpochInfo[] {
    const map = new Map<string, EpochInfo>();
    for (const pack of this.packs) {
      const key = pack.epoch.en;
      if (!map.has(key)) map.set(key, { key, en: pack.epoch.en, ru: pack.epoch.ru, elementIds: [] });
      const epoch = map.get(key)!;
      for (const el of pack.elements) {
        if (!el.base && !epoch.elementIds.includes(el.id)) epoch.elementIds.push(el.id);
      }
    }
    return [...map.values()];
  }

  /** Every canonical recipe (for the Oracle). */
  allCanonicalRecipes(): { in: string[]; out: string }[] {
    const out: { in: string[]; out: string }[] = [];
    for (const pack of this.packs) {
      for (const r of pack.recipes) out.push(r);
    }
    return out;
  }
}
