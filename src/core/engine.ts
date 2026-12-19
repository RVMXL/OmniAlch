import { generate } from './procedural';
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
   * Full offline synthesis: canonical first, then the procedural layer.
   * If the result is a known personal element, it is returned unchanged.
   */
  combineOffline(ids: string[], catalystLevel: boolean): CombineResult {
    const canon = this.canonicalLookup(ids);
    if (canon) return { element: canon, source: 'canonical' };

    const generated = generate(ids, this.resolve(ids), { catalystLevel });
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
