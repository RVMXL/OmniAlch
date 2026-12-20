import type { ElementDef, Rarity, TagKey, Tags } from './types';

/**
 * Layer 2 of the hybrid synthesis: a deterministic property combinator.
 * The same combination always yields the same personal element —
 * it is stored in the player's encyclopedia, works fully offline
 * and can be reused as an ingredient in further crafting.
 *
 * Quality guards (v1.4):
 *  - adjective pools are ~2x wider, so names repeat far less;
 *  - contradiction filter blocks nonsense like "Frozen Fire" / «Пылающий лёд»;
 *  - the noun is picked among ALL ingredients by hash, not always the same one;
 *  - names are checked against the existing encyclopedia and rotated until unique.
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

/** Semantic noun groups used by the contradiction filter. */
const NOUN_GROUPS: Record<string, { en: string[]; ru: string[] }> = {
  hot: {
    en: ['fire', 'flame', 'lava', 'sun', 'ember', 'blaze', 'volcano', 'magma', 'furnace', 'forge', 'burn', 'ash', 'coal', 'salamander', 'phoenix', 'firebird', 'fireball', 'willowisp', 'dragon', 'meteor', 'desert', 'sandstorm', 'dust'],
    ru: ['огн', 'плам', 'лав', 'солнц', 'жар', 'вулкан', 'магм', 'горн', 'уголь', 'пепл', 'пекл', 'саламандр', 'феникс', 'жар-птиц', 'огнен', 'дракон', 'метеор', 'пустын', 'песчан', 'пыл'],
  },
  cold: {
    en: ['ice', 'frost', 'snow', 'glacier', 'winter', 'freeze', 'chill', 'yeti', 'frost giant', 'avalanche', 'north', 'polar'],
    ru: ['лед', 'льд', 'снег', 'мороз', 'иней', 'зим', 'стуж', 'холод', 'йети', 'йотун', 'лавин', 'поляр', 'северн'],
  },
  dead: {
    en: ['ghost', 'bone', 'skull', 'dead', 'death', 'corpse', 'zombie', 'skeleton', 'vampire', 'underworld', 'mummy', 'necronomicon', 'hades', 'grave', 'phantom', 'nightmare', 'cursed'],
    ru: ['призрак', 'мертв', 'мёртв', 'смерт', 'кост', 'череп', 'зомб', 'труп', 'вампир', 'мумия', 'некроно', 'аид', 'могил', 'фантом', 'кошмар', 'проклят'],
  },
  alive: {
    en: ['life', 'living', 'beast', 'tree', 'flower', 'bird', 'fish', 'wolf', 'dragon', 'unicorn', 'seed', 'grass', 'moss', 'bee', 'forest', 'egg'],
    ru: ['жизн', 'жив', 'звер', 'дерев', 'цвет', 'птиц', 'рыб', 'волк', 'дракон', 'единорог', 'семен', 'трав', 'мох', 'пчел', 'лес', 'яйц'],
  },
};

type NounGroup = keyof typeof NOUN_GROUPS;

/** adjectives that must not be applied to nouns from these groups (EN + RU masculine forms) */
const ADJ_BLOCK: Record<string, NounGroup[]> = {
  frozen: ['hot', 'cold'],
  frigid: ['hot', 'cold'],
  icy: ['hot', 'cold'],
  verdant: ['dead'],
  living: ['dead'],
  blooming: ['dead'],
  blazing: ['cold'],
  molten: ['cold'],
  boiling: ['cold'],
  smoldering: ['cold'],
  'морозный': ['hot', 'cold'],
  'ледяной': ['hot', 'cold'],
  'живой': ['dead'],
  'цветущий': ['dead'],
  'пылающий': ['cold'],
  'плавленый': ['cold'],
  'кипящий': ['cold'],
  'тлеющий': ['cold'],
};

const ADJ: Record<TagKey, { en: string[]; ru: [string, string, string][] }> = {
  state: {
    en: ['Molten', 'Frozen', 'Vaporous', 'Crystalline', 'Verdant', 'Primeval', 'Shattered', 'Glimmering', 'Petrified', 'Drifting', 'Hollow', 'Amber'],
    ru: [
      ['Плавленый', 'Плавленая', 'Плавленое'],
      ['Морозный', 'Морозная', 'Морозное'],
      ['Парообразный', 'Парообразная', 'Парообразное'],
      ['Кристаллический', 'Кристаллическая', 'Кристаллическое'],
      ['Изумрудный', 'Изумрудная', 'Изумрудное'],
      ['Древний', 'Древняя', 'Древнее'],
      ['Расколотый', 'Расколотая', 'Расколотое'],
      ['Мерцающий', 'Мерцающая', 'Мерцающее'],
      ['Окаменевший', 'Окаменевшая', 'Окаменевшее'],
      ['Дрейфующий', 'Дрейфующая', 'Дрейфующее'],
      ['Полый', 'Полая', 'Полое'],
      ['Янтарный', 'Янтарная', 'Янтарное'],
    ],
  },
  temp: {
    en: ['Blazing', 'Frigid', 'Smoldering', 'Glowing', 'Boiling', 'Shimmering', 'Smoky', 'Radiant', 'Sizzling', 'Dusky', 'Twilit', 'Volcanic'],
    ru: [
      ['Пылающий', 'Пылающая', 'Пылающее'],
      ['Ледяной', 'Ледяная', 'Ледяное'],
      ['Тлеющий', 'Тлеющая', 'Тлеющее'],
      ['Сияющий', 'Сияющая', 'Сияющее'],
      ['Кипящий', 'Кипящая', 'Кипящее'],
      ['Зыбкий', 'Зыбкая', 'Зыбкое'],
      ['Дымный', 'Дымная', 'Дымное'],
      ['Лучистый', 'Лучистая', 'Лучистое'],
      ['Шипящий', 'Шипящая', 'Шипящее'],
      ['Сумеречный', 'Сумеречная', 'Сумеречное'],
      ['Закатный', 'Закатная', 'Закатное'],
      ['Вулканический', 'Вулканическая', 'Вулканическое'],
    ],
  },
  tech: {
    en: ['Clockwork', 'Mechanical', 'Runed', 'Gilded', 'Riveted', 'Wired', 'Polished', 'Magnetic', 'Etched', 'Brass', 'Steam-Driven', 'Filigreed'],
    ru: [
      ['Заводной', 'Заводная', 'Заводное'],
      ['Механический', 'Механическая', 'Механическое'],
      ['Рунный', 'Рунная', 'Рунное'],
      ['Позолоченный', 'Позолоченная', 'Позолоченное'],
      ['Клёпаный', 'Клёпаная', 'Клёпаное'],
      ['Проводной', 'Проводная', 'Проводное'],
      ['Отполированный', 'Отполированная', 'Отполированное'],
      ['Магнитный', 'Магнитная', 'Магнитное'],
      ['Гравированный', 'Гравированная', 'Гравированное'],
      ['Латунный', 'Латунная', 'Латунное'],
      ['Паровой', 'Паровая', 'Паровое'],
      ['Филигранный', 'Филигранная', 'Филигранное'],
    ],
  },
  life: {
    en: ['Living', 'Blooming', 'Feral', 'Symbiotic', 'Whispering', 'Singing', 'Rustling', 'Thorned', 'Honeyed', 'Sprouting', 'Buzzing', 'Feral'],
    ru: [
      ['Живой', 'Живая', 'Живое'],
      ['Цветущий', 'Цветущая', 'Цветущее'],
      ['Лютый', 'Лютая', 'Лютые'],
      ['Симбиотический', 'Симбиотическая', 'Симбиотическое'],
      ['Шепчущий', 'Шепчущая', 'Шепчущее'],
      ['Поющий', 'Поющая', 'Поющее'],
      ['Шелестящий', 'Шелестящая', 'Шелестящее'],
      ['Тернистый', 'Тернистая', 'Тернистое'],
      ['Медовый', 'Медовая', 'Медовое'],
      ['Дикий', 'Дикая', 'Дикое'],
      ['Проросший', 'Проросшая', 'Проросшее'],
      ['Гудящий', 'Гудящая', 'Гудящее'],
    ],
  },
  magic: {
    en: ['Arcane', 'Enchanted', 'Ethereal', 'Cursed', 'Astral', 'Enigmatic', 'Glimmering', 'Runed', 'Moonlit', 'Sigil-Marked', 'Wandering', 'Veiled'],
    ru: [
      ['Тайный', 'Тайная', 'Тайное'],
      ['Зачарованный', 'Зачарованная', 'Зачарованное'],
      ['Призрачный', 'Призрачная', 'Призрачное'],
      ['Проклятый', 'Проклятая', 'Проклятое'],
      ['Астральный', 'Астральная', 'Астральное'],
      ['Волшебный', 'Волшебная', 'Волшебное'],
      ['Мерцающий', 'Мерцающая', 'Мерцающее'],
      ['Рунический', 'Руническая', 'Руническое'],
      ['Лунный', 'Лунная', 'Лунное'],
      ['Знаковый', 'Знаковая', 'Знаковое'],
      ['Странствующий', 'Странствующая', 'Странствующее'],
      ['Покрытый вуалью', 'Покрытая вуалью', 'Покрытое вуалью'],
    ],
  },
};

const EMOJI: Record<TagKey, string[]> = {
  state: ['🪨', '🧊', '💠', '🫧', '🪵', '🧱', '🏔️', '🪨', '🫙', '🪸', '🧿', '💎'],
  temp: ['🔆', '☄️', '🌋', '💥', '🌡️', '🕯️', '🔥', '💡', '🧨', '🌇', '🫖', '♨️'],
  tech: ['⚙️', '🔧', '🛠️', '🪛', '🔋', '📡', '⚙️', '🧲', '📐', '🗜️', '🚂', '⏱️'],
  life: ['🍀', '🌻', '🐛', '🦠', '🧫', '🌿', '🍃', '🐝', '🌱', '🌺', '🦌', '🪶'],
  magic: ['🔮', '✨', '🪄', '🌠', '🔯', '🧿', '🌟', '🌙', '🪬', '🌀', '🫥', '🎴'],
};

/** Rough Russian noun gender by ending: returns 0=m, 1=f, 2=n. */
function ruGender(noun: string): 0 | 1 | 2 {
  const last = noun[noun.length - 1].toLowerCase();
  if (last === 'а' || last === 'я') return 1;
  if (last === 'о' || last === 'е' || last === 'ё') return 2;
  return 0;
}

/** True if the adjective clashes with the noun ("Frozen Fire" and the like). */
function clashes(adjEn: string, adjRu: string, nounEnLower: string, nounRuLower: string): boolean {
  const groups = new Set<NounGroup>([
    ...(ADJ_BLOCK[adjEn.toLowerCase()] ?? []),
    ...(ADJ_BLOCK[adjRu.toLowerCase()] ?? []),
  ]);
  if (!groups.size) return false;
  for (const g of groups) {
    if (NOUN_GROUPS[g].en.some((w) => nounEnLower.includes(w))) return true;
    if (NOUN_GROUPS[g].ru.some((w) => nounRuLower.includes(w))) return true;
  }
  return false;
}

export interface ProceduralOptions {
  catalystLevel: boolean;
  source?: 'procedural' | 'ai';
  /** lowercased EN+RU names already in the encyclopedia — the generator avoids them */
  existingNames?: Set<string>;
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
  const h3 = fnv1a(key + '#noun');
  const existing = opts.existingNames ?? new Set<string>();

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

  const pool = ADJ[dominant];
  const poolSize = pool.en.length;

  // deterministic noun: hash-selected among ALL ingredients (variety, not always the same one)
  const nounStart = h3 % ingredients.length;

  // pick a unique, semantically sound adjective+noun pair
  let adjIdx = h % poolSize;
  let nounIdx = nounStart;
  let enName = '';
  let ruName = '';
  let found = false;
  outer:
  for (let nounStep = 0; nounStep < ingredients.length; nounStep++) {
    const nIdx = (nounStart + nounStep) % ingredients.length;
    const nounId = sortedIds[nIdx % sortedIds.length];
    const nounEl = ingredients.find((el) => el.id === nounId) ?? ingredients[nIdx];
    if (!nounEl) continue;
    const g = ruGender(nounEl.ru);
    for (let adjStep = 0; adjStep < poolSize; adjStep++) {
      const aIdx = (adjIdx + adjStep) % poolSize;
      const enAdj = pool.en[aIdx];
      const ruAdj = pool.ru[aIdx][g];
      const en = `${enAdj} ${nounEl.en}`;
      const ru = `${ruAdj} ${nounEl.ru}`;
      const badPair = clashes(enAdj, ruAdj, nounEl.en.toLowerCase(), nounEl.ru.toLowerCase());
      if (badPair && !(nounStep === ingredients.length - 1 && adjStep === poolSize - 1)) continue;
      if (existing.has(en.toLowerCase()) || existing.has(ru.toLowerCase())) continue;
      enName = en.trim();
      ruName = ru.trim();
      adjIdx = aIdx;
      nounIdx = nIdx;
      found = true;
      break outer;
    }
  }
  if (!found) {
    // extremely unlikely fallback: expand the very first deterministic pair
    const nounEl = ingredients[nounIdx];
    const g = ruGender(nounEl.ru);
    enName = `${pool.en[adjIdx]} ${nounEl.en}`.trim();
    ruName = `${pool.ru[adjIdx][g]} ${nounEl.ru}`.trim();
  }

  const emojiPool = EMOJI[dominant];
  const icon = emojiPool[(h2 + nounIdx) % emojiPool.length];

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
