import { SynthesisEngine } from '../core/engine';
import { categoryName, t } from '../core/i18n';
import { aiInvent } from '../core/ai';
import { sfx } from '../core/audio';
import {
  EPOCH_CLOSE_BONUS,
  HINT_COST,
  HOMUNCULUS_SMART_THRESHOLD,
  ProgressionManager,
  randomFill,
} from '../core/progression';
import { exportSave, importSave, persistSave } from '../core/storage';
import type { ElementDef, ElementSource, EpochInfo, HybridMode, Lang } from '../core/types';
import { colorForCategory, Fx } from './fx';

const RARITY_BADGE = { common: 'rarity_common', rare: 'rarity_rare', epic: 'rarity_epic' } as const;

export class App {
  private fx: Fx;
  private epochs: EpochInfo[];
  private slots: (string | null)[];
  private log: string[] = [];
  private filter: string = 'all';
  private search = '';
  /** What the homunculus laid, waiting for the craft result. */
  private lastAutoFill:
    | { kind: 'hint'; out: string; combo: string[] }
    | { kind: 'random'; full: string[] }
    | null = null;
  private refs: Record<string, HTMLElement> = {};

  constructor(private engine: SynthesisEngine, private prog: ProgressionManager) {
    this.fx = new Fx(document.getElementById('fx') as HTMLCanvasElement);
    this.epochs = engine.buildEpochs();
    this.slots = new Array(this.prog.altarSlots()).fill(null);
    this.migrateHints();
  }

  private get lang(): Lang {
    return this.prog.state.lang;
  }

  init(): void {
    sfx.enabled = this.prog.state.sound;
    document.documentElement.lang = this.lang;
    (document.getElementById('app') as HTMLElement).innerHTML = `
      <header class="header">
        <div class="brand">
          <img src="./icons/favicon.png" alt="" onerror="this.style.display='none'">
          <div>
            <h1>OmniAlch</h1>
            <span class="tagline"></span>
          </div>
        </div>
        <div class="hud">
          <span class="chip chip-points" title=""></span>
          <span class="chip chip-epoch"></span>
        </div>
        <nav class="actions">
          <button class="icon-btn" data-act="encyclopedia" title=""></button>
          <button class="icon-btn" data-act="upgrades" title=""></button>
          <button class="icon-btn" data-act="settings" title=""></button>
        </nav>
      </header>
      <main class="layout">
        <section class="stage">
          <div class="altar-wrap">
            <div class="altar" id="altar"></div>
            <div class="altar-actions">
              <button class="btn btn-ghost" id="btn-clear"></button>
              <button class="btn btn-gold hidden" id="btn-hint"></button>
              <button class="btn btn-ghost hidden" id="btn-hints"></button>
              <button class="btn btn-ghost hidden" id="btn-auto"></button>
            </div>
            <div class="status" id="status"></div>
          </div>
          <div class="log" id="log"></div>
        </section>
        <aside class="library">
          <div class="lib-head">
            <div class="lib-search-row">
              <input type="search" id="search" autocomplete="off">
              <button class="chip chip-toggle" id="toggle-personal" title=""></button>
            </div>
            <div class="chips" id="chips"></div>
          </div>
          <div class="lib-grid" id="lib-grid"></div>
        </aside>
      </main>
      <div class="modal-root" id="modal-root"></div>
      <div class="toasts" id="toasts"></div>
    `;

    this.refs = {
      altar: document.getElementById('altar')!,
      status: document.getElementById('status')!,
      log: document.getElementById('log')!,
      search: document.getElementById('search') as HTMLInputElement,
      togglePersonal: document.getElementById('toggle-personal')!,
      chips: document.getElementById('chips')!,
      libGrid: document.getElementById('lib-grid')!,
      modalRoot: document.getElementById('modal-root')!,
      toasts: document.getElementById('toasts')!,
      btnClear: document.getElementById('btn-clear')!,
      btnHint: document.getElementById('btn-hint')!,
      btnHints: document.getElementById('btn-hints')!,
      btnAuto: document.getElementById('btn-auto')!,
    };

    // header actions
    document.querySelectorAll('.icon-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const act = (b as HTMLElement).dataset.act;
        if (act === 'encyclopedia') this.openEncyclopedia();
        if (act === 'upgrades') this.openUpgrades();
        if (act === 'settings') this.openSettings();
      });
    });

    this.refs.search.addEventListener('input', () => {
      this.search = (this.refs.search as HTMLInputElement).value;
      this.renderLibrary();
    });
    this.refs.togglePersonal.addEventListener('click', () => {
      const s = this.prog.state;
      s.showPersonal = !s.showPersonal;
      if (this.filter !== 'all' && !this.visibleElements().some((el) => el.category === this.filter)) {
        this.filter = 'all';
      }
      persistSave(s);
      this.renderChips();
      this.renderLibrary();
    });
    this.refs.btnClear.addEventListener('click', () => {
      this.slots = this.slots.map(() => null);
      sfx.remove();
      this.renderAltar();
    });
    this.refs.btnHint.addEventListener('click', () => this.useHint());
    this.refs.btnHints.addEventListener('click', () => this.openHints());
    this.refs.btnAuto.addEventListener('click', () => this.autoAdd());

    this.renderAll();
  }

  // ---------- rendering ----------

  renderAll(): void {
    this.renderHeader();
    this.renderAltar();
    this.renderChips();
    this.renderLibrary();
    this.renderLog();
    this.renderPersonalToggle();
    this.updateHintsButton();
    (this.refs.search as HTMLInputElement).placeholder = t(this.lang, 'search_placeholder');
    this.refs.btnClear.textContent = t(this.lang, 'clear');
    this.updateHintButton();
    this.updateAutoButton();
  }

  renderHeader(): void {
    const s = this.prog.state;
    const pointsEl = document.querySelector('.chip-points') as HTMLElement;
    pointsEl.textContent = `✦ ${s.points} ${t(this.lang, 'points')}`;
    pointsEl.title = t(this.lang, 'points');

    // current epoch: the first not-closed one
    const progress = this.prog.epochProgress(this.epochs);
    const cur = progress.find((p) => !p.closed) ?? progress[0];
    const epochEl = document.querySelector('.chip-epoch') as HTMLElement;
    if (cur) {
      const name = this.lang === 'ru' ? cur.epoch.ru : cur.epoch.en;
      epochEl.textContent = `${cur.closed ? '✔' : '🌿'} ${name} · ${Math.round(cur.ratio * 100)}%`;
    }
    document.querySelector('.tagline')!.textContent = t(this.lang, 'tagline');

    const acts: Record<string, string> = {
      encyclopedia: '📖',
      upgrades: '⚗️',
      settings: '⚙️',
    };
    const titles: Record<string, string> = {
      encyclopedia: t(this.lang, 'encyclopedia'),
      upgrades: t(this.lang, 'upgrades'),
      settings: t(this.lang, 'settings'),
    };
    document.querySelectorAll('.icon-btn').forEach((b) => {
      const el = b as HTMLElement;
      el.textContent = acts[el.dataset.act ?? ''] ?? '?';
      el.title = titles[el.dataset.act ?? ''] ?? '';
      el.setAttribute('aria-label', titles[el.dataset.act ?? ''] ?? '');
    });
  }

  discoveredElements(): ElementDef[] {
    const s = this.prog.state;
    return [...s.discovered]
      .map((id) => this.engine.get(id))
      .filter((el): el is ElementDef => Boolean(el))
      .sort((a, b) => {
        const pa = a.personal ? 1 : 0;
        const pb = b.personal ? 1 : 0;
        if (pa !== pb) return pa - pb;
        return (this.lang === 'ru' ? a.ru : a.en).localeCompare(this.lang === 'ru' ? b.ru : b.en);
      });
  }

  /** Discovered elements visible in the library (personal ones may be hidden). */
  visibleElements(): ElementDef[] {
    const show = this.prog.state.showPersonal;
    return this.discoveredElements().filter((el) => show || !el.personal);
  }

  renderPersonalToggle(): void {
    const s = this.prog.state;
    const count = this.discoveredElements().filter((el) => el.personal).length;
    const btn = this.refs.togglePersonal as HTMLElement;
    btn.textContent = `✨ ${count}`;
    btn.classList.toggle('active', s.showPersonal);
    btn.title = t(this.lang, 'toggle_personal');
    btn.setAttribute('aria-label', t(this.lang, 'toggle_personal'));
  }

  renderChips(): void {
    const cats = new Set<string>();
    for (const el of this.visibleElements()) cats.add(el.category);
    const chips: { key: string; label: string }[] = [
      { key: 'all', label: t(this.lang, 'filter_all') },
      ...[...cats].sort().map((c) => ({ key: c, label: categoryName(this.lang, c) })),
    ];
    this.refs.chips.innerHTML = '';
    for (const c of chips) {
      const b = document.createElement('button');
      b.className = 'chip chip-filter' + (this.filter === c.key ? ' active' : '');
      b.textContent = c.label;
      b.addEventListener('click', () => {
        this.filter = c.key;
        this.renderChips();
        this.renderLibrary();
      });
      this.refs.chips.appendChild(b);
    }
  }

  renderLibrary(): void {
    this.buildCards(this.refs.libGrid, (el) => this.addToFirstSlot(el.id), this.search, this.filter, true);
  }

  /** Shared card grid: the bottom library and the full-screen slot picker render identically. */
  private buildCards(
    grid: HTMLElement,
    onPick: (el: ElementDef) => void,
    search: string,
    filter: string,
    draggable: boolean,
  ): void {
    grid.innerHTML = '';
    const q = search.trim().toLowerCase();
    const exhausted = this.prog.state.upgrades.marker
      ? this.engine.exhaustedIds(this.prog.state.discovered)
      : null;
    for (const el of this.visibleElements()) {
      if (filter !== 'all' && el.category !== filter) continue;
      const name = this.lang === 'ru' ? el.ru : el.en;
      if (q && !name.toLowerCase().includes(q) && !el.id.includes(q)) continue;
      const dead = Boolean(exhausted && !el.personal && exhausted.has(el.id));
      const card = document.createElement('button');
      card.className = 'card' + (el.personal ? ' personal' : '') + (dead ? ' exhausted' : '');
      card.innerHTML = `<span class="card-icon">${el.icon}</span><span class="card-name"></span>${el.personal ? '<span class="card-mark" title=""></span>' : ''}${dead ? '<span class="card-mark mark-dead">💤</span>' : ''}`;
      (card.querySelector('.card-name') as HTMLElement).textContent = name;
      if (el.personal) {
        (card.querySelector('.card-mark') as HTMLElement).textContent = el.source === 'ai' ? '🤖' : '✨';
        (card.querySelector('.card-mark') as HTMLElement).title = t(this.lang, 'personal_log');
      }
      if (dead) (card.querySelector('.mark-dead') as HTMLElement).title = t(this.lang, 'exhausted_title');
      if (draggable) card.addEventListener('pointerdown', (ev) => this.dragStart(ev, el.id, card));
      card.addEventListener('click', () => onPick(el));
      grid.appendChild(card);
    }
    if (!grid.children.length) {
      const empty = document.createElement('div');
      empty.className = 'lib-empty';
      empty.textContent = '—';
      grid.appendChild(empty);
    }
  }

  renderAltar(): void {
    const altar = this.refs.altar;
    altar.innerHTML = '';
    const n = this.slots.length;
    for (let i = 0; i < n; i++) {
      const id = this.slots[i];
      const slot = document.createElement('button');
      slot.className = 'slot' + (id ? ' filled' : '');
      slot.dataset.idx = String(i);
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      const r = 40;
      slot.style.left = `${50 + Math.cos(angle) * r}%`;
      slot.style.top = `${50 + Math.sin(angle) * r}%`;
      if (id) {
        const el = this.engine.get(id);
        if (el) {
          slot.innerHTML = `<span class="slot-icon">${el.icon}</span><span class="slot-name"></span>`;
          (slot.querySelector('.slot-name') as HTMLElement).textContent =
            this.lang === 'ru' ? el.ru : el.en;
          slot.classList.add('cat-' + el.category);
        }
      } else {
        slot.textContent = '+';
        slot.classList.add('empty');
      }
      slot.addEventListener('click', () => {
        if (this.slots[i]) {
          this.slots[i] = null;
          sfx.remove();
          this.renderAltar();
        } else {
          this.openSlotPicker(i);
        }
      });
      altar.appendChild(slot);
    }
    const craft = document.createElement('button');
    craft.className = 'craft-btn';
    craft.id = 'craft-btn';
    craft.textContent = '✦';
    craft.title = t(this.lang, 'craft');
    craft.setAttribute('aria-label', t(this.lang, 'craft'));
    craft.addEventListener('click', () => void this.craft());
    altar.appendChild(craft);
    this.refs.btnHint.classList.toggle('hidden', !this.prog.state.upgrades.oracle);
    this.updateAutoButton();
  }

  private updateAutoButton(): void {
    const owned = this.prog.state.upgrades.autoAdder >= 1;
    this.refs.btnAuto.classList.toggle('hidden', !owned);
    if (owned) {
      this.refs.btnAuto.textContent = '⏩';
      this.refs.btnAuto.title = t(this.lang, 'autoadder_name');
      this.refs.btnAuto.setAttribute('aria-label', t(this.lang, 'autoadder_name'));
    }
  }

  renderLog(): void {
    const wrap = this.refs.log;
    wrap.innerHTML = '';
    if (!this.log.length) return;
    // the list scrolls internally (capped height), so we can keep more history
    for (const id of [...this.log].reverse().slice(0, 24)) {
      const el = this.engine.get(id);
      if (!el) continue;
      const chip = document.createElement('span');
      chip.className = 'log-chip';
      chip.textContent = `${el.icon} ${this.lang === 'ru' ? el.ru : el.en}`;
      wrap.appendChild(chip);
    }
  }

  private updateHintButton(): void {
    this.refs.btnHint.textContent = `🔮 ${t(this.lang, 'hint_button')} · ${HINT_COST}✦`;
    this.refs.btnHint.title = t(this.lang, 'hint_button');
    this.refs.btnHint.setAttribute('aria-label', t(this.lang, 'hint_button'));
  }

  private updateHintsButton(): void {
    const n = this.prog.state.hints.length;
    this.refs.btnHints.classList.toggle('hidden', n === 0);
    this.refs.btnHints.textContent = `📜 ${n}`;
    this.refs.btnHints.title = t(this.lang, 'hints_title');
    this.refs.btnHints.setAttribute('aria-label', t(this.lang, 'hints_title'));
  }

  // ---------- synthesis ----------

  addToFirstSlot(id: string): void {
    const idx = this.slots.findIndex((s) => s === null);
    if (idx === -1) {
      this.toast(t(this.lang, 'altar_full'));
      sfx.error();
      return;
    }
    this.slots[idx] = id;
    sfx.place();
    this.renderAltar();
  }

  private setStatus(msg: string): void {
    this.refs.status.textContent = msg;
  }

  async craft(): Promise<void> {
    const filled = this.slots.filter((s): s is string => s !== null);
    if (filled.length < 2) {
      this.setStatus(t(this.lang, 'altar_empty'));
      sfx.error();
      return;
    }

    const s = this.prog.state;
    let result = this.engine.canonicalLookup(filled)
      ? { element: this.engine.canonicalLookup(filled)!, source: 'canonical' as ElementSource }
      : null;
    let source: ElementSource;

    if (result) {
      source = 'canonical';
    } else if (s.hybrids === 'off') {
      // hybrid invention is disabled: the mixture fizzles, ingredients stay in place
      this.noteGuessResult(filled, null);
      this.setStatus(t(this.lang, 'hybrid_off_result'));
      sfx.error();
      return;
    } else if (s.hybrids === 'ai') {
      const invented = await aiInvent(filled, this.engine.resolve(filled), s.ai, this.lang, this.engine.existingNames());
      if (invented) {
        const existing = this.engine.get(invented.id);
        if (existing) {
          result = { element: existing, source: existing.source ?? 'ai' };
        } else {
          this.engine.registerPersonal([invented]);
          s.personal.push(invented);
          result = { element: invented, source: 'ai' };
        }
        source = 'ai';
      } else {
        const offline = this.engine.combineOffline(filled, s.upgrades.catalyst);
        result = offline;
        source = offline.source;
      }
    } else {
      const offline = this.engine.combineOffline(filled, s.upgrades.catalyst);
      result = offline;
      source = offline.source;
    }

    const el = result.element;
    s.stats.crafts += 1;
    const isNew = !s.discovered.includes(el.id);
    let gained = 0;
    if (isNew) {
      s.discovered.push(el.id);
      s.stats.discoveries += 1;
      gained = this.prog.discoverPoints(el.rarity, source);
      this.prog.addPoints(gained);
      this.log.push(el.id);
      if (!s.personal.some((p) => p.id === el.id) && el.personal) s.personal.push(el);
    }

    this.noteGuessResult(filled, source === 'canonical' ? el.id : null);
    this.cleanHints();
    persistSave(s);
    this.slots = this.slots.map(() => null);
    this.renderAll();
    this.showResult(el, source, isNew, gained);

    // epoch closing check
    const closed = this.prog.checkEpochClose(this.epochs);
    if (closed.length) {
      persistSave(s);
      for (const ep of closed) {
        this.toast(`✔ ${this.lang === 'ru' ? ep.ru : ep.en}: ${t(this.lang, 'epoch_done', { n: EPOCH_CLOSE_BONUS })}`);
      }
      this.renderHeader();
    }
  }

  private altarCenter(): { x: number; y: number } {
    const rect = this.refs.altar.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  private showResult(el: ElementDef, source: ElementSource, isNew: boolean, gained: number): void {
    const { x, y } = this.altarCenter();
    const color = colorForCategory(el.category);
    if (isNew) {
      sfx.discover(el.rarity ?? 'common');
      this.fx.burst(x, y, { color, count: 42, power: 7, emojis: [el.icon] });
      this.openDiscovery(el, source, gained);
    } else {
      sfx.success(el.rarity ?? 'common');
      this.fx.burst(x, y, { color, count: 20, power: 5, emojis: [el.icon] });
      this.setStatus(`${el.icon} ${this.lang === 'ru' ? el.ru : el.en} · ${t(this.lang, 'toast_known')}`);
    }
    if (gained > 0) this.renderHeader();
  }

  /** Drop hints whose target element has already been crafted (by any means). */
  private cleanHints(): void {
    const s = this.prog.state;
    if (!s.hints.length) return;
    const known = new Set(s.discovered);
    const before = s.hints.length;
    s.hints = s.hints.filter((h) => !known.has(h.out));
    if (s.hints.length !== before) {
      persistSave(s);
      this.updateHintsButton();
    }
  }

  /** v2 saves banked full recipes as combo keys — convert them once on load. */
  private migrateHints(): void {
    const s = this.prog.state;
    if (!s.hintBank.length) return;
    const seen = new Set(s.hints.map((h) => [...h.ins].sort().join('+')));
    for (const k of s.hintBank) {
      const ins = k.split('+');
      const kk = [...ins].sort().join('+');
      const out = this.engine.canonicalLookup(ins);
      if (!out || s.discovered.includes(out.id) || seen.has(kk)) continue;
      seen.add(kk);
      s.hints.push({ out: out.id, ins: [...ins], revealed: ins.length, failed: [] });
    }
    s.hintBank = [];
    persistSave(s);
  }

  private useHint(): void {
    if (!this.prog.spendHint()) {
      this.toast(t(this.lang, 'not_enough'));
      sfx.error();
      return;
    }
    const res = this.prog.advanceHint(this.engine);
    if (res.kind === 'none') {
      this.prog.state.points += HINT_COST;
      this.prog.state.stats.hintsUsed -= 1;
      this.toast(t(this.lang, 'no_hints'));
      this.renderHeader();
      persistSave(this.prog.state);
      return;
    }
    sfx.hint();
    persistSave(this.prog.state);
    this.renderHeader();
    this.updateHintButton();
    this.updateHintsButton();
    if (res.kind === 'new') {
      // first purchase: the target element and the number of its ingredients
      const n = res.hint.ins.length;
      this.toast(`📜 ${Array(n).fill('(?)').join(' + ')} = ${this.engine.name(res.hint.out, this.lang)}`);
    } else {
      // every next purchase opens one slot
      this.toast(`🔮 ${this.engine.name(res.id, this.lang)}`);
    }
  }

  /**
   * Homunculus: Oracle hints first. A fully assembled hint is laid out
   * exactly; a partial one gets the revealed elements plus guesses for the
   * rest — combinations that already produced a wrong result are excluded.
   * With no hints at all it falls back to the hintless mode.
   */
  private autoAdd(): void {
    const cap = this.prog.autoAdderCount();
    if (!cap) return;
    const fill = this.prog.homunculusFill(this.engine, this.slots.length);
    if (fill) {
      const { hint, ids, guesses } = fill;
      this.slots = new Array(this.slots.length).fill(null);
      ids.forEach((id, i) => {
        this.slots[i] = id;
      });
      guesses.forEach((id, i) => {
        this.slots[ids.length + i] = id;
      });
      this.lastAutoFill = guesses.length ? { kind: 'hint', out: hint.out, combo: [...guesses].sort() } : null;
      const parts = ids.map((id) => this.engine.name(id, this.lang));
      for (let i = 0; i < guesses.length; i++) parts.push('?');
      this.setStatus(`⏩ 🔮 ${parts.join(' + ')}`);
      sfx.place();
      persistSave(this.prog.state);
      this.renderAltar();
      return;
    }
    this.autoAddFallback(cap);
  }

  /**
   * Hintless mode: for players who cannot or do not want to spend Aether on
   * hints. First it completes the remaining recipes of nearly-finished tiers
   * exactly (smallest combos first — 2-element recipes, then 3, 4, 5, the same
   * ascending order as before). Otherwise it lays random elements that still
   * matter, remembering whole combinations that already gave a wrong result.
   */
  private autoAddFallback(cap: number): void {
    const s = this.prog.state;
    const inAltar = new Set(this.slots.filter((x): x is string => x !== null));
    const empty = this.slots.filter((x) => x === null).length;
    const take = Math.min(cap, empty);
    if (take <= 0) {
      this.toast(t(this.lang, 'altar_full'));
      return;
    }

    // Endgame assist: tiers whose canonical recipes are (almost) all crafted.
    // Never complete bigger recipes while smaller ones are still undiscovered.
    const openAll = this.engine.openRecipes(s.discovered);
    const minOpen = openAll.length ? Math.min(...openAll.map((r) => r.in.length)) : 0;
    const smart = this.engine.smartTiers(s.discovered, HOMUNCULUS_SMART_THRESHOLD);
    const candidates = openAll
      .filter((r) => smart.has(r.in.length) && r.in.length === minOpen)
      // the altar must not hold unrelated elements — otherwise the exact
      // completion would never synthesize into the recipe
      .filter((r) => [...inAltar].every((id) => r.in.includes(id)))
      .map((r) => ({ r, missing: r.in.filter((id) => !inAltar.has(id)) }))
      .filter((c) => c.missing.length > 0 && c.missing.length <= take)
      .sort((a, b) => a.missing.length - b.missing.length);
    if (candidates.length) {
      const bestSize = candidates[0].missing.length;
      const pool = candidates.filter((c) => c.missing.length === bestSize);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      for (const id of pick.missing) this.addToFirstSlot(id);
      this.lastAutoFill = null; // exact completion — nothing is guessed here
      const names = pick.r.in.map((id) => this.engine.name(id, this.lang)).join(' + ');
      this.setStatus(`⏩ ${names}`);
      sfx.place();
      return;
    }

    // Default: random elements that can still start a new canonical recipe.
    // With the Arcane Mark only elements that can still lead to an undiscovered
    // recipe are used; without it — every canonical element the player owns.
    const preferred = new Set<string>();
    for (const r of openAll) {
      if (smart.has(r.in.length)) continue;
      for (const id of r.in) preferred.add(id);
    }
    const exhausted = s.upgrades.marker ? this.engine.exhaustedIds(s.discovered) : null;
    const pool = this.discoveredElements().filter(
      (el) => !el.personal && (!exhausted || !exhausted.has(el.id)) && !inAltar.has(el.id),
    );
    const chosen = pool.filter((el) => preferred.has(el.id));
    const usable = chosen.length ? chosen : pool;
    if (!usable.length) {
      this.toast(t(this.lang, 'auto_no_ingredients'));
      return;
    }
    const placed = inAltar.size ? [...inAltar] : [];
    const drawn = randomFill(placed, usable.map((el) => el.id), take, s.failedCombos);
    for (const id of drawn) this.addToFirstSlot(id);
    this.lastAutoFill = {
      kind: 'random',
      full: [...this.slots.filter((x): x is string => x !== null)].sort(),
    };
    this.setStatus(`⏩ ${t(this.lang, 'auto_filled')}`);
    sfx.place();
  }

  /**
   * Homunculus bookkeeping after a craft: the laid combination missed its
   * target. Hint mode bans the guess combination for that hint; the hintless
   * random mode bans the whole altar combination globally. Nothing is recorded
   * when the player rearranged the altar after the fill (not attributable).
   */
  private noteGuessResult(filledIds: string[], outcome: string | null): void {
    const laf = this.lastAutoFill;
    if (!laf) return;
    this.lastAutoFill = null;
    const laidKey = [...filledIds].sort().join('+');
    if (laf.kind === 'hint') {
      const hint = this.prog.state.hints.find((h) => h.out === laf.out);
      if (!hint) return;
      const expected = [...hint.ins.slice(0, hint.revealed), ...laf.combo].sort().join('+');
      if (laidKey === expected && outcome !== hint.out) {
        if (this.prog.recordFailedCombo(hint.out, laf.combo)) persistSave(this.prog.state);
      }
    } else if (laidKey === laf.full.join('+') && outcome === null) {
      if (this.prog.recordFailedRandom(laf.full)) persistSave(this.prog.state);
    }
  }

  // ---------- drag & drop ----------

  /**
   * Drag an element out of the library.
   *
   * Touch gestures must not fight with native scrolling of the library:
   * a quick swipe is left to the browser (touch-action: pan-y), and only a
   * long-press (~230 ms without movement) picks the card up. Mouse drags
   * start as soon as the pointer moves a few pixels, as before.
   */
  private dragStart(ev: PointerEvent, id: string, card: HTMLElement): void {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    const isTouch = ev.pointerType === 'touch';
    const startX = ev.clientX;
    const startY = ev.clientY;
    let dragging = false;
    let ghost: HTMLElement | null = null;
    let holdTimer = 0;

    const startDrag = () => {
      if (dragging) return;
      dragging = true;
      window.clearTimeout(holdTimer);
      ghost = card.cloneNode(true) as HTMLElement;
      ghost.className = 'card ghost';
      document.body.appendChild(ghost);
      card.classList.add('dragging');
      document.body.classList.add('is-dragging');
      try {
        card.setPointerCapture(ev.pointerId);
      } catch {
        /* pointer already gone — the move/up handlers will clean up */
      }
    };

    const cleanup = () => {
      window.clearTimeout(holdTimer);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      card.removeEventListener('touchmove', blockScroll);
      card.classList.remove('dragging');
      document.body.classList.remove('is-dragging');
      ghost?.remove();
      document.querySelectorAll('.slot.hover').forEach((s) => s.classList.remove('hover'));
    };

    // While a drag is active the finger must not scroll the library.
    const blockScroll = (e: TouchEvent) => {
      if (dragging) e.preventDefault();
    };
    card.addEventListener('touchmove', blockScroll, { passive: false });

    const move = (e: PointerEvent) => {
      if (!dragging) {
        const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
        if (isTouch) {
          // any early movement = a scroll gesture, drop the drag intent
          if (dist > 8) cleanup();
          return;
        }
        if (dist < 6) return;
        startDrag();
      }
      (ghost as HTMLElement).style.left = e.clientX + 'px';
      (ghost as HTMLElement).style.top = e.clientY + 'px';
      const slot = document.elementFromPoint(e.clientX, e.clientY)?.closest('.slot') as HTMLElement | null;
      document.querySelectorAll('.slot.hover').forEach((s) => s.classList.remove('hover'));
      if (slot) slot.classList.add('hover');
    };

    const cancel = () => cleanup();

    const up = (e: PointerEvent) => {
      const wasDragging = dragging;
      cleanup();
      if (!wasDragging) return; // tap — handled by the card's click listener
      const slot = document.elementFromPoint(e.clientX, e.clientY)?.closest('.slot') as HTMLElement | null;
      if (slot) {
        const idx = Number(slot.dataset.idx);
        if (!Number.isNaN(idx)) {
          this.slots[idx] = id;
          sfx.place();
          this.renderAltar();
        }
      }
    };

    if (isTouch) holdTimer = window.setTimeout(startDrag, 230);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
  }

  // ---------- toasts ----------

  toast(msg: string): void {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    this.refs.toasts.appendChild(el);
    setTimeout(() => el.classList.add('show'), 10);
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 400);
    }, 3400);
  }

  // ---------- modals ----------

  private modal(title: string): { overlay: HTMLElement; body: HTMLElement } {
    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    const card = document.createElement('div');
    card.className = 'modal';
    const close = document.createElement('button');
    close.className = 'modal-close';
    close.textContent = '✕';
    close.title = t(this.lang, 'close');
    close.addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (ev) => {
      if (ev.target === overlay) overlay.remove();
    });
    const h = document.createElement('h2');
    h.textContent = title;
    const body = document.createElement('div');
    body.className = 'modal-body';
    card.append(close, h, body);
    overlay.appendChild(card);
    this.refs.modalRoot.appendChild(overlay);
    return { overlay, body };
  }

  /** Full-screen copy of the bottom library, opened by tapping an empty altar slot. */
  private openSlotPicker(idx: number): void {
    const overlay = document.createElement('div');
    overlay.className = 'overlay picker';
    const card = document.createElement('div');
    card.className = 'modal picker-card';
    const head = document.createElement('div');
    head.className = 'picker-head';
    const h = document.createElement('h2');
    h.textContent = t(this.lang, 'picker_title');
    const close = document.createElement('button');
    close.className = 'modal-close';
    close.textContent = '✕';
    close.title = t(this.lang, 'close');
    head.append(h, close);

    const row = document.createElement('div');
    row.className = 'picker-row';
    const search = document.createElement('input');
    search.className = 'picker-search';
    search.type = 'search';
    search.autocomplete = 'off';
    search.placeholder = t(this.lang, 'search_placeholder');
    const personal = document.createElement('button');
    personal.className = 'chip chip-toggle';
    personal.title = t(this.lang, 'toggle_personal');
    personal.setAttribute('aria-label', t(this.lang, 'toggle_personal'));
    row.append(search, personal);

    const chips = document.createElement('div');
    chips.className = 'chips picker-chips';
    const grid = document.createElement('div');
    grid.className = 'lib-grid picker-grid';

    let pSearch = '';
    let pFilter = 'all';
    const cleanup = () => {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') cleanup();
    };
    const renderChips = () => {
      chips.innerHTML = '';
      const cats = new Set<string>();
      for (const el of this.visibleElements()) cats.add(el.category);
      for (const c of [
        { key: 'all', label: t(this.lang, 'filter_all') },
        ...[...cats].sort().map((cc) => ({ key: cc, label: categoryName(this.lang, cc) })),
      ]) {
        const b = document.createElement('button');
        b.className = 'chip chip-filter' + (pFilter === c.key ? ' active' : '');
        b.textContent = c.label;
        b.addEventListener('click', () => {
          pFilter = c.key;
          renderChips();
          renderGrid();
        });
        chips.appendChild(b);
      }
    };
    const renderGrid = () => {
      personal.textContent = `✨ ${this.discoveredElements().filter((el) => el.personal).length}`;
      personal.classList.toggle('active', this.prog.state.showPersonal);
      this.buildCards(
        grid,
        (el) => {
          this.slots[idx] = el.id;
          sfx.place();
          cleanup();
          this.renderAltar();
        },
        pSearch,
        pFilter,
        false,
      );
    };
    close.addEventListener('click', cleanup);
    overlay.addEventListener('click', (ev) => {
      if (ev.target === overlay) cleanup();
    });
    document.addEventListener('keydown', onKey);
    search.addEventListener('input', () => {
      pSearch = search.value;
      renderGrid();
    });
    personal.addEventListener('click', () => {
      const s = this.prog.state;
      s.showPersonal = !s.showPersonal;
      if (pFilter !== 'all' && !this.visibleElements().some((el) => el.category === pFilter)) pFilter = 'all';
      persistSave(s);
      this.renderPersonalToggle();
      renderChips();
      renderGrid();
    });
    card.append(head, row, chips, grid);
    overlay.appendChild(card);
    this.refs.modalRoot.appendChild(overlay);
    renderChips();
    renderGrid();
  }

  /** The hint sheet: one line per active hint — opened slots, (?) for hidden ones. */
  private openHints(): void {
    const { body } = this.modal(t(this.lang, 'hints_title'));
    this.cleanHints();
    const s = this.prog.state;
    const list = document.createElement('div');
    list.className = 'hints-list';
    if (!s.hints.length) {
      const empty = document.createElement('p');
      empty.className = 'hints-empty';
      empty.textContent = t(this.lang, 'hints_empty');
      list.appendChild(empty);
    }
    for (const h of s.hints) {
      const line = document.createElement('div');
      line.className = 'hint-line';
      const parts = h.ins.map((id, idx) => {
        if (idx >= h.revealed) return '<span class="hint-slot hint-q">(?)</span>';
        const el = this.engine.get(id);
        return el ? `<span class="hint-slot">${el.icon}</span>` : `<span class="hint-slot hint-q">${id}</span>`;
      });
      const out = this.engine.get(h.out);
      const done = h.revealed >= h.ins.length;
      line.innerHTML =
        parts.join('<span class="hint-op">+</span>') +
        '<span class="hint-op">=</span>' +
        `<span class="hint-out">${out ? out.icon : ''} <b></b></span>` +
        `<span class="hint-badge">${done ? '✓' : `${h.revealed}/${h.ins.length}`}</span>`;
      const nameEl = line.querySelector('.hint-out b') as HTMLElement;
      nameEl.textContent = out ? (this.lang === 'ru' ? out.ru : out.en) : h.out;
      list.appendChild(line);
    }
    body.appendChild(list);
  }

  private openDiscovery(el: ElementDef, source: ElementSource, gained: number): void {
    const { overlay, body } = this.modal(t(this.lang, 'discovery_title'));
    overlay.classList.add('discovery');
    const name = this.lang === 'ru' ? el.ru : el.en;
    const desc = this.lang === 'ru' ? el.descRu : el.descEn;
    body.innerHTML = `
      <div class="disc-icon">${el.icon}</div>
      <div class="disc-name"></div>
      <div class="disc-badges">
        <span class="badge badge-cat"></span>
        <span class="badge badge-rarity rarity-${el.rarity ?? 'common'}"></span>
        <span class="badge badge-src"></span>
      </div>
      ${desc ? `<p class="disc-desc"></p>` : ''}
      <div class="disc-points">+${gained} ✦</div>
    `;
    (body.querySelector('.disc-name') as HTMLElement).textContent = name;
    (body.querySelector('.badge-cat') as HTMLElement).textContent = categoryName(this.lang, el.category);
    (body.querySelector('.badge-rarity') as HTMLElement).textContent = t(this.lang, RARITY_BADGE[el.rarity ?? 'common']);
    (body.querySelector('.badge-src') as HTMLElement).textContent = t(this.lang, 'source_' + source);
    if (desc) (body.querySelector('.disc-desc') as HTMLElement).textContent = desc;
    const btn = document.createElement('button');
    btn.className = 'btn btn-primary';
    btn.textContent = t(this.lang, 'continue_btn');
    btn.addEventListener('click', () => overlay.remove());
    body.appendChild(btn);
  }

  private openUpgrades(): void {
    const { overlay, body } = this.modal(t(this.lang, 'upgrades'));
    const s = this.prog.state;
    const list = document.createElement('div');
    list.className = 'upgrade-list';
    for (const u of this.prog.upgradesView()) {
      const row = document.createElement('div');
      row.className = 'upgrade-row';
      const info = document.createElement('div');
      info.className = 'upgrade-info';
      const slotsNow = this.prog.altarSlots();
      const descParams: Record<string, string | number> =
        u.id === 'altar'
          ? { n: slotsNow }
          : u.id === 'oracle'
            ? { n: HINT_COST }
            : u.id === 'autoadder'
              ? { n: this.prog.autoAdderCount() || 2 }
              : {};
      // upgrade keys are "<id>_name" in progression.ts, descriptions "<id>_desc"
      const descKey = u.key.replace(/_name$/, '') + '_desc';
      info.innerHTML = `<strong></strong><span></span>`;
      (info.querySelector('strong') as HTMLElement).textContent = t(this.lang, u.key);
      (info.querySelector('span') as HTMLElement).textContent = t(this.lang, descKey, descParams);
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary';
      if (u.owned) {
        btn.textContent = u.id === 'altar' ? t(this.lang, 'maxed') : t(this.lang, 'owned');
        btn.disabled = true;
        btn.classList.add('owned');
      } else {
        btn.textContent = `${t(this.lang, 'buy')} · ${u.cost}✦`;
        btn.addEventListener('click', () => {
          if (this.prog.buy(u.id)) {
            sfx.upgrade();
            persistSave(s);
            this.slots = new Array(this.prog.altarSlots()).fill(null).map((_, i) => this.slots[i] ?? null);
            this.renderAll();
            overlay.remove();
            this.toast(`⚗️ ${t(this.lang, u.key)}`);
          } else {
            this.toast(t(this.lang, 'not_enough'));
            sfx.error();
          }
        });
      }
      row.append(info, btn);
      list.appendChild(row);
    }
    body.appendChild(list);

    // epoch progress
    const h = document.createElement('h3');
    h.textContent = t(this.lang, 'epoch_progress');
    body.appendChild(h);
    for (const p of this.prog.epochProgress(this.epochs)) {
      const row = document.createElement('div');
      row.className = 'epoch-row';
      const label = document.createElement('div');
      label.className = 'epoch-label';
      label.textContent = `${p.closed ? '✔ ' : ''}${this.lang === 'ru' ? p.epoch.ru : p.epoch.en} · ${p.found}/${p.total}`;
      const bar = document.createElement('div');
      bar.className = 'bar' + (p.closed ? ' closed' : '');
      const fill = document.createElement('div');
      fill.style.width = `${Math.round(p.ratio * 100)}%`;
      bar.appendChild(fill);
      row.append(label, bar);
      body.appendChild(row);
    }
  }

  private openEncyclopedia(): void {
    const { overlay, body } = this.modal(t(this.lang, 'encyclopedia'));
    const tabs = document.createElement('div');
    tabs.className = 'tabs';
    const grid = document.createElement('div');
    grid.className = 'enc-grid';

    const canonical = [...this.engine.allElements().values()].filter((e) => !e.personal);
    const render = (mode: 'canonical' | 'personal') => {
      tabs.querySelectorAll('button').forEach((b) => b.classList.toggle('active', (b as HTMLElement).dataset.mode === mode));
      grid.innerHTML = '';
      if (mode === 'canonical') {
        const known = new Set(this.prog.state.discovered);
        // group canonical elements by category
        const groups = new Map<string, ElementDef[]>();
        for (const el of canonical) {
          const list = groups.get(el.category) ?? [];
          list.push(el);
          groups.set(el.category, list);
        }
        const byName = (a: ElementDef, b: ElementDef) =>
          (this.lang === 'ru' ? a.ru : a.en).localeCompare(this.lang === 'ru' ? b.ru : b.en);
        const cats = [...groups.keys()].sort((a, b) =>
          categoryName(this.lang, a).localeCompare(categoryName(this.lang, b)),
        );
        for (const cat of cats) {
          const list = groups.get(cat)!;
          const found = list.filter((el) => known.has(el.id)).length;
          const title = document.createElement('h3');
          title.className = 'enc-group-title';
          title.textContent = `${categoryName(this.lang, cat)} · ${found}/${list.length}`;
          grid.appendChild(title);
          const group = document.createElement('div');
          group.className = 'enc-group';
          for (const el of [...list].sort((a, b) => Number(known.has(b.id)) - Number(known.has(a.id)) || byName(a, b))) {
            const cell = document.createElement('div');
            cell.className = 'enc-cell' + (known.has(el.id) ? '' : ' locked');
            if (known.has(el.id)) {
              cell.classList.add('unlocked');
              cell.addEventListener('click', () => this.openElementInfo(el));
              cell.innerHTML = `<span class="enc-icon">${el.icon}</span><span class="enc-name"></span>`;
              (cell.querySelector('.enc-name') as HTMLElement).textContent = this.lang === 'ru' ? el.ru : el.en;
            } else {
              cell.innerHTML = `<span class="enc-icon">❓</span><span class="enc-name">${t(this.lang, 'enc_locked')}</span>`;
            }
            group.appendChild(cell);
          }
          grid.appendChild(group);
        }
      } else {
        const personal = this.engine.personalList();
        if (!personal.length) {
          const empty = document.createElement('div');
          empty.className = 'enc-empty';
          empty.textContent = t(this.lang, 'enc_empty');
          grid.appendChild(empty);
        }
        for (const el of personal) {
          const cell = document.createElement('div');
          cell.className = 'enc-cell personal';
          cell.classList.add('unlocked');
          cell.addEventListener('click', () => this.openElementInfo(el));
          cell.innerHTML = `<span class="enc-icon">${el.icon}</span><span class="enc-name"></span><span class="enc-mark">${el.source === 'ai' ? '🤖' : '✨'}</span>`;
          (cell.querySelector('.enc-name') as HTMLElement).textContent = this.lang === 'ru' ? el.ru : el.en;
          grid.appendChild(cell);
        }
      }
    };
    for (const [mode, label] of [['canonical', t(this.lang, 'enc_canonical')], ['personal', t(this.lang, 'enc_personal')]] as const) {
      const b = document.createElement('button');
      b.className = 'chip chip-filter';
      b.dataset.mode = mode;
      b.textContent = label;
      b.addEventListener('click', () => render(mode));
      tabs.appendChild(b);
    }
    body.append(tabs, grid);
    render('canonical');
    void overlay;
  }

  /** Encyclopedia: tapping an unlocked element shows how it is crafted. */
  private openElementInfo(el: ElementDef): void {
    const { overlay, body } = this.modal(`${el.icon} ${this.lang === 'ru' ? el.ru : el.en}`);
    const name = this.lang === 'ru' ? el.ru : el.en;
    const desc = this.lang === 'ru' ? el.descRu : el.descEn;
    const recipes = this.engine.allCanonicalRecipes().filter((r) => r.out === el.id);
    const wrap = document.createElement('div');
    wrap.className = 'elem-info';
    const lines = recipes.map((r) => {
      const chips = r.in.map((id) => {
        const ing = this.engine.get(id);
        return `<span class="hint-slot">${ing ? ing.icon : '?'}</span>`;
      });
      return `<div class="elem-recipe">${chips.join('<span class="hint-op">+</span>')}<span class="hint-op">=</span><span class="hint-slot">${el.icon}</span></div><div class="elem-recipe-names"></div>`;
    });
    wrap.innerHTML = `
      <div class="disc-icon">${el.icon}</div>
      <div class="disc-name"></div>
      ${desc ? `<p class="disc-desc"></p>` : ''}
      ${lines.length ? lines.join('') : `<p class="hints-empty"></p>`}
    `;
    (wrap.querySelector('.disc-name') as HTMLElement).textContent = name;
    if (desc) (wrap.querySelector('.disc-desc') as HTMLElement).textContent = desc;
    wrap.querySelectorAll('.elem-recipe-names').forEach((namesEl, i) => {
      const r = recipes[i];
      const names = r.in.map((id) => {
        const ing = this.engine.get(id);
        return ing ? (this.lang === 'ru' ? ing.ru : ing.en) : id;
      }).join(' + ');
      (namesEl as HTMLElement).textContent = names;
    });
    if (!lines.length) {
      (wrap.querySelector('.hints-empty') as HTMLElement).textContent = el.personal
        ? t(this.lang, 'elem_invented')
        : t(this.lang, 'elem_basic');
    }
    const btn = document.createElement('button');
    btn.className = 'btn btn-primary';
    btn.textContent = t(this.lang, 'continue_btn');
    btn.addEventListener('click', () => overlay.remove());
    wrap.appendChild(btn);
    body.appendChild(wrap);
  }

  /** Export: copyable JSON view + download fallback (some WebViews block downloads). */
  private openExport(): void {
    const { body } = this.modal(t(this.lang, 'export_save'));
    const json = JSON.stringify(this.prog.state, null, 2);
    body.innerHTML = `
      <textarea class="export-area" readonly></textarea>
      <div class="field row">
        <button class="btn btn-primary" id="btn-copy-save"></button>
        <button class="btn btn-ghost" id="btn-dl-save"></button>
      </div>
    `;
    const ta = body.querySelector('.export-area') as HTMLTextAreaElement;
    ta.value = json;
    const copy = body.querySelector('#btn-copy-save') as HTMLButtonElement;
    copy.textContent = t(this.lang, 'export_copy');
    copy.addEventListener('click', async () => {
      let ok = false;
      try {
        await navigator.clipboard.writeText(json);
        ok = true;
      } catch {
        /* clipboard API unavailable — try the legacy path */
      }
      if (!ok) {
        ta.focus();
        ta.select();
        try {
          ok = document.execCommand('copy');
        } catch {
          ok = false;
        }
      }
      if (ok) {
        this.toast('📋 ✔');
        sfx.success('common');
      } else {
        this.toast(t(this.lang, 'export_copy_fail'));
      }
    });
    const dl = body.querySelector('#btn-dl-save') as HTMLButtonElement;
    dl.textContent = t(this.lang, 'export_download');
    dl.addEventListener('click', () => {
      exportSave(this.prog.state);
      this.toast('💾 ↓');
    });
  }

  private openSettings(): void {
    const { overlay, body } = this.modal(t(this.lang, 'settings'));
    const s = this.prog.state;
    body.innerHTML = `
      <label class="field"><span></span>
        <select id="set-lang"><option value="en">English</option><option value="ru">Русский</option></select>
      </label>
      <label class="field row"><span></span><input type="checkbox" id="set-sound"></label>
      <div class="field row">
        <button class="btn btn-ghost" id="btn-export"></button>
        <label class="btn btn-ghost file-btn"><span></span><input type="file" id="file-import" accept="application/json" hidden></label>
      </div>
      <h3></h3>
      <div class="chips" id="hybrid-modes"></div>
      <div id="ai-fields">
        <label class="field"><span></span><input type="text" id="set-ai-url" spellcheck="false"></label>
        <label class="field"><span></span><input type="password" id="set-ai-key" autocomplete="off"></label>
        <label class="field"><span></span><input type="text" id="set-ai-model" spellcheck="false"></label>
        <p class="hint-text"></p>
      </div>
      <h3></h3>
      <div class="stats" id="set-stats"></div>
      <button class="btn btn-danger" id="btn-reset"></button>
    `;
    const q = <T extends HTMLElement>(sel: string) => body.querySelector(sel) as T;

    q('.field span').textContent = t(this.lang, 'language');
    const rows = body.querySelectorAll<HTMLElement>('.field.row span');
    rows[0].textContent = t(this.lang, 'sound');
    q<HTMLSelectElement>('#set-lang').value = s.lang;
    q<HTMLSelectElement>('#set-lang').addEventListener('change', (ev) => {
      s.lang = (ev.target as HTMLSelectElement).value as Lang;
      persistSave(s);
      document.documentElement.lang = s.lang;
      this.filter = 'all';
      this.renderAll();
      overlay.remove();
      this.openSettings();
    });
    q<HTMLInputElement>('#set-sound').checked = s.sound;
    q<HTMLInputElement>('#set-sound').addEventListener('change', (ev) => {
      s.sound = (ev.target as HTMLInputElement).checked;
      sfx.enabled = s.sound;
      persistSave(s);
    });

    const exportBtn = q<HTMLButtonElement>('#btn-export');
    exportBtn.textContent = t(this.lang, 'export_save');
    exportBtn.addEventListener('click', () => this.openExport());
    const importLabel = q<HTMLLabelElement>('.file-btn span');
    importLabel.textContent = t(this.lang, 'import_save');
    q<HTMLInputElement>('#file-import').addEventListener('change', async (ev) => {
      const file = (ev.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const imported = await importSave(file);
        Object.assign(this.prog.state, imported);
        this.lastAutoFill = null;
        this.migrateHints();
        this.engine.registerPersonal(imported.personal);
        sfx.enabled = this.prog.state.sound;
        this.slots = new Array(this.prog.altarSlots()).fill(null);
        persistSave(this.prog.state);
        this.renderAll();
        overlay.remove();
        this.toast('💾 ✔');
      } catch {
        this.toast(t(this.lang, 'import_error'));
        sfx.error();
      }
    });

    const h1 = body.querySelectorAll<HTMLElement>('h3')[0];
    h1.textContent = t(this.lang, 'hybrids_section');
    const aiRows = body.querySelectorAll<HTMLElement>('#ai-fields .field:not(.row) span');
    aiRows[0].textContent = t(this.lang, 'ai_url');
    aiRows[1].textContent = t(this.lang, 'ai_key');
    aiRows[2].textContent = t(this.lang, 'ai_model');

    // hybrid source: off / built-in generator / neural network
    const modesDiv = q<HTMLDivElement>('#hybrid-modes');
    const MODES: { key: HybridMode; labelKey: string }[] = [
      { key: 'off', labelKey: 'hybrid_off' },
      { key: 'builtin', labelKey: 'hybrid_builtin' },
      { key: 'ai', labelKey: 'hybrid_ai' },
    ];
    const applyMode = (mode: HybridMode) => {
      s.hybrids = mode;
      persistSave(s);
      modesDiv.querySelectorAll('button').forEach((b) =>
        b.classList.toggle('active', (b as HTMLElement).dataset.mode === mode),
      );
      q<HTMLDivElement>('#ai-fields').classList.toggle('hidden', mode !== 'ai');
    };
    for (const m of MODES) {
      const b = document.createElement('button');
      b.className = 'chip chip-filter';
      b.dataset.mode = m.key;
      b.textContent = t(this.lang, m.labelKey);
      b.addEventListener('click', () => applyMode(m.key));
      modesDiv.appendChild(b);
    }
    applyMode(s.hybrids);

    const aiUrl = q<HTMLInputElement>('#set-ai-url');
    aiUrl.placeholder = t(this.lang, 'ai_url_ph');
    aiUrl.value = s.ai.apiUrl;
    aiUrl.addEventListener('change', (ev) => {
      s.ai.apiUrl = (ev.target as HTMLInputElement).value.trim();
      persistSave(s);
    });
    q<HTMLInputElement>('#set-ai-key').value = s.ai.apiKey;
    q<HTMLInputElement>('#set-ai-key').addEventListener('change', (ev) => {
      s.ai.apiKey = (ev.target as HTMLInputElement).value.trim();
      persistSave(s);
    });
    const aiModel = q<HTMLInputElement>('#set-ai-model');
    aiModel.placeholder = t(this.lang, 'ai_model_ph');
    aiModel.value = s.ai.model;
    aiModel.addEventListener('change', (ev) => {
      s.ai.model = (ev.target as HTMLInputElement).value.trim();
      persistSave(s);
    });
    q('.hint-text').textContent = t(this.lang, 'ai_note');

    const h2 = body.querySelectorAll<HTMLElement>('h3')[1];
    h2.textContent = t(this.lang, 'stats_title');
    q('#set-stats').innerHTML = `
      <div>⚗️ ${t(this.lang, 'stats_crafts')}: <b>${s.stats.crafts}</b></div>
      <div>📖 ${t(this.lang, 'stats_discoveries')}: <b>${s.stats.discoveries}</b></div>
      <div>✨ ${t(this.lang, 'stats_personal')}: <b>${s.personal.length}</b></div>
    `;
    const resetBtn = q<HTMLButtonElement>('#btn-reset');
    resetBtn.textContent = t(this.lang, 'reset');
    resetBtn.addEventListener('click', () => {
      if (!confirm(t(this.lang, 'reset_confirm'))) return;
      localStorage.removeItem('omnialch_save_v1');
      location.reload();
    });
  }
}
