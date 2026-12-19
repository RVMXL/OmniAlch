import type { ElementDef, Rarity, TagKey, Tags } from './types';

/**
 * Layer 2 of the hybrid synthesis: a deterministic property combinator.
 * The same combination always yields the same personal element —
 * it is stored in the player's encyclopedia, works fully offline
 * and can be reused as an ingredient in further crafting.
 */

export function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const TAG_ORDER: TagKey[] = ['state', 'temp', 'tech', 'life', 'magic'];

const CATEGORY_BY_TAG: Record<TagKey, string> = {
  state: 'Nature',
  temp: 'Nature',
  tech: 'Technology',
  life: 'Life',
  magic: 'Mysticism',
};

const ADJ: Record<TagKey, { en: string[]; ru: [string, string, string][] }> = {
  state: {
    en: ['Molten', 'Frozen', 'Vaporous', 'Crystalline', 'Verdant', 'Primeval'],
    ru: [
      ['Плавленый', 'Плавленая', 'Плавленое'],
      ['Морозный', 'Морозная', 'Морозное'],
      ['Парообразный', 'Парообразная', 'Парообразное'],
      ['Кристаллический', 'Кристаллическая', 'Кристаллическое'],
      ['Изумрудный', 'Изумрудная', 'Изумрудное'],
      ['Древний', 'Древняя', 'Древнее'],
    ],
  },
  temp: {
    en: ['Blazing', 'Frigid', 'Smoldering', 'Glowing', 'Boiling', 'Shimmering'],
    ru: [
      ['Пылающий', 'Пылающая', 'Пылающее'],
      ['Ледяной', 'Ледяная', 'Ледяное'],
      ['Тлеющий', 'Тлеющая', 'Тлеющее'],
      ['Сияющий', 'Сияющая', 'Сияющее'],
      ['Кипящий', 'Кипящая', 'Кипящее'],
      ['Зыбкий', 'Зыбкая', 'Зыбкое'],
    ],
  },
  tech: {
    en: ['Clockwork', 'Mechanical', 'Runed', 'Gilded', 'Riveted', 'Wired'],
    ru: [
      ['Заводной', 'Заводная', 'Заводное'],
      ['Механический', 'Механическая', 'Механическое'],
      ['Рунный', 'Рунная', 'Рунное'],
      ['Позолоченный', 'Позолоченная', 'Позолоченное'],
      ['Клёпаный', 'Клёпаная', 'Клёпаное'],
      ['Проводной', 'Проводная', 'Проводное'],
    ],
  },
  life: {
    en: ['Living', 'Blooming', 'Feral', 'Symbiotic', 'Whispering', 'Singing'],
    ru: [
      ['Живой', 'Живая', 'Живое'],
      ['Цветущий', 'Цветущая', 'Цветущее'],
      ['Лютый', 'Лютая', 'Лютые'],
      ['Симбиотический', 'Симбиотическая', 'Симбиотическое'],
      ['Шепчущий', 'Шепчущая', 'Шепчущее'],
      ['Поющий', 'Поющая', 'Поющее'],
    ],
  },
  magic: {
    en: ['Arcane', 'Enchanted', 'Ethereal', 'Cursed', 'Astral', 'Enigmatic'],
    ru: [
      ['Тайный', 'Тайная', 'Тайное'],
      ['Зачарованный', 'Зачарованная', 'Зачарованное'],
      ['Призрачный', 'Призрачная', 'Призрачное'],
      ['Проклятый', 'Проклятая', 'Проклятое'],
      ['Астральный', 'Астральная', 'Астральное'],
      ['Волшебный', 'Волшебная', 'Волшебное'],
    ],
  },
};

const EMOJI: Record<TagKey, string[]> = {
  state: ['🪨', '🧊', '💠', '🫧', '🪵', '🧱'],
  temp: ['🔆', '☄️', '🌋', '💥', '🌡️', '🕯️'],
  tech: ['⚙️', '🔧', '🛠️', '🪛', '🔋', '📡'],
  life: ['🍀', '🌻', '🐛', '🦠', '🧫', '🌿'],
  magic: ['🔮', '✨', '🪄', '🌠', '🔯', '🧿'],
};

/** Rough Russian noun gender by ending: returns 0=m, 1=f, 2=n. */
function ruGender(noun: string): 0 | 1 | 2 {
  const last = noun[noun.length - 1].toLowerCase();
  if (last === 'а' || last === 'я') return 1;
  if (last === 'о' || last === 'е' || last === 'ё') return 2;
  return 0;
}

export interface ProceduralOptions {
  catalystLevel: boolean;
  source?: 'procedural' | 'ai';
}

/**
 * Deterministically generate a personal element from a combination.
 * Order-insensitive: `ids` are sorted internally; `ingredients` must match
 * the same order as `ids`.
 */
export function generate(ids: string[], ingredients: ElementDef[], opts: ProceduralOptions): ElementDef {
  const sortedIds = [...ids].sort();
  const key = sortedIds.join('+');
  const h = fnv1a(key);
  const h2 = fnv1a(key + '#icon');

  // dominant hidden tag across all ingredients
  const sums: Record<TagKey, number> = { state: 0, temp: 0, tech: 0, life: 0, magic: 0 };
  for (const el of ingredients) {
    for (const k of TAG_ORDER) sums[k] += el.tags?.[k] ?? 0;
  }
  let dominant: TagKey = TAG_ORDER[0];
  let best = -1;
  for (const k of TAG_ORDER) {
    if (sums[k] > best) { best = sums[k]; dominant = k; }
  }

  const adjIdx = h % ADJ[dominant].en.length;
  // deterministic noun: the ingredient whose id comes last in the sorted combination
  const nounId = sortedIds[sortedIds.length - 1];
  const nounEl = ingredients.find((el) => el.id === nounId) ?? ingredients[ingredients.length - 1];
  const enName = `${ADJ[dominant].en[adjIdx]} ${nounEl.en}`;
  const g = ruGender(nounEl.ru);
  const ruName = `${ADJ[dominant].ru[adjIdx][g]} ${nounEl.ru}`;

  const emojiPool = EMOJI[dominant];
  const icon = emojiPool[h2 % emojiPool.length];

  // rarity roll — the Catalyst shifts the odds toward rare/epic
  const roll = (h >>> 8) % 100;
  const rareAt = 12 + (opts.catalystLevel ? 14 : 0);
  const epicAt = 3 + (opts.catalystLevel ? 5 : 0);
  let rarity: Rarity = 'common';
  if (roll < epicAt) rarity = 'epic';
  else if (roll < rareAt) rarity = 'rare';

  const tags: Tags = { state: 0, temp: 0, tech: 0, life: 0, magic: 0 };
  for (const k of TAG_ORDER) tags[k] = Math.min(3, Math.round(sums[k] / ingredients.length / 2));
  tags[dominant] = Math.max(1, tags[dominant]);

  const id = (opts.source === 'ai' ? 'ai_' : 'p_') + fnv1a(key).toString(36);

  return {
    id,
    en: enName,
    ru: ruName,
    icon,
    category: CATEGORY_BY_TAG[dominant],
    rarity,
    tags,
    personal: true,
    source: opts.source ?? 'procedural',
  };
}

export const PROC_POINTS: Record<Rarity, number> = { common: 4, rare: 10, epic: 20 };
