/** Shared domain types for OmniAlch. */

export type Lang = 'ru' | 'en';
export type TagKey = 'state' | 'temp' | 'tech' | 'life' | 'magic';
export type Tags = Record<TagKey, number>;
export type Rarity = 'common' | 'rare' | 'epic';
export type ElementSource = 'canonical' | 'procedural' | 'ai';

export interface ElementDef {
  id: string;
  base?: boolean;
  en: string;
  ru: string;
  icon: string;
  category: string;
  rarity?: Rarity;
  tags: Tags;
  /** present only on player-owned (procedural / AI) elements */
  personal?: boolean;
  source?: ElementSource;
  descEn?: string;
  descRu?: string;
}

export interface RecipeDef {
  in: string[];
  out: string;
}

export interface PackMeta {
  pack: string;
  epoch: { en: string; ru: string };
  elements: ElementDef[];
  recipes: RecipeDef[];
}

export interface EpochInfo {
  key: string;
  en: string;
  ru: string;
  elementIds: string[];
}

export interface AISettings {
  apiUrl: string;
  apiKey: string;
  model: string;
}

/** Where unknown combinations come from. */
export type HybridMode = 'off' | 'builtin' | 'ai';

export interface Upgrades {
  /** 0..3 extra slots beyond the starting 2 */
  altar: number;
  oracle: boolean;
  catalyst: boolean;
  /** Arcane Mark: dims elements exhausted for canonical crafting */
  marker: boolean;
  /** Homunculus auto-adder: 0 = none, 1 = lays 2, 2 = lays up to 5 */
  autoAdder: 0 | 1 | 2;
}

export interface SaveData {
  v: number;
  lang: Lang;
  sound: boolean;
  /** library shows personal (procedural/AI) hybrids */
  showPersonal: boolean;
  points: number;
  upgrades: Upgrades;
  discovered: string[];
  personal: ElementDef[];
  epochClosed: string[];
  stats: { crafts: number; discoveries: number; hintsUsed: number };
  /** Source of invented hybrids for unknown combinations */
  hybrids: HybridMode;
  ai: AISettings;
  /** Oracle hints bought but not yet laid by the Homunculus (canonical combo keys). */
  hintBank: string[];
}

export interface CombineResult {
  element: ElementDef;
  source: ElementSource;
}

export const DEFAULT_AI: AISettings = {
  apiUrl: '',
  apiKey: '',
  model: '',
};
