import { fnv1a } from './procedural';
import type { AISettings, ElementDef, Lang, TagKey } from './types';

/**
 * Layer 3 (optional): inventing unknown elements via an OpenAI-compatible API.
 * Disabled by default; on any failure the caller falls back to the offline
 * procedural layer, so the game remains 100% playable without it.
 */

interface AIReply {
  en?: string;
  ru?: string;
  icon?: string;
  category?: string;
  desc_en?: string;
  desc_ru?: string;
}

const ALLOWED_CATEGORIES = new Set(['Nature', 'Life', 'Mysticism', 'Cosmos', 'Technology']);

function extractJson(text: string): AIReply | null {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1] : text;
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1)) as AIReply;
  } catch {
    return null;
  }
}

export async function aiInvent(
  ids: string[],
  ingredients: ElementDef[],
  settings: AISettings,
  lang: Lang,
  existingNames?: Set<string>,
): Promise<ElementDef | null> {
  if (!settings.apiKey || !settings.apiUrl || !settings.model) return null;

  const list = ingredients.map((el, i) => `- ${ids[i]}: ${lang === 'ru' ? el.ru : el.en}`).join('\n');
  const prompt =
    'You are the invention engine of an alchemy crafting game. Combine the given ingredients into ONE new imaginative element. Invent a FRESH name, never reuse names of known elements.\n' +
    `Ingredients:\n${list}\n` +
    'Respond with ONLY a JSON object, no extra text:\n' +
    '{"en":"<english name>","ru":"<russian name>","icon":"<single emoji>","category":"<Nature|Life|Mysticism|Cosmos|Technology>","desc_en":"<one short sentence>","desc_ru":"<one short sentence>"}';

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(settings.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey}`,
      },
      body: JSON.stringify({
        model: settings.model,
        temperature: 1,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const content = data.choices?.[0]?.message?.content ?? '';
    const reply = extractJson(content);
    if (!reply) return null;

    const en = (reply.en ?? '').trim();
    const ru = (reply.ru ?? '').trim() || en;
    if (!en) return null;
    // the model repeated an existing name -> let the offline layer take over
    if (existingNames && (existingNames.has(en.toLowerCase()) || existingNames.has(ru.toLowerCase()))) return null;

    const tags: Record<TagKey, number> = { state: 1, temp: 1, tech: 1, life: 1, magic: 1 };
    const key = [...ids].sort().join('+');
    return {
      id: 'ai_' + fnv1a(key).toString(36),
      en,
      ru,
      icon: (reply.icon ?? '✨').trim().slice(0, 4) || '✨',
      category: ALLOWED_CATEGORIES.has(reply.category ?? '') ? (reply.category as string) : 'Mysticism',
      rarity: 'rare',
      tags,
      personal: true,
      source: 'ai',
      descEn: (reply.desc_en ?? '').trim() || undefined,
      descRu: (reply.desc_ru ?? '').trim() || undefined,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
