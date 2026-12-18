// Pratik: pick a unit or a lesson, then answer generated questions. Tekrar: the lessons whose review day has come.
import { hasModule, isAvailable, loadLessons } from '../content';
import { stagePlan, where } from '../content/plan';
import type { Lesson, StageId } from '../content/types';
import { makeItem, nextLevel, type Item, type Level } from '../core/exam';
import { judge } from '../core/judge';
import { dueIds, grade } from '../core/review';
import { rng } from '../core/rng';
import { keypad, numBox, options, useKeypad } from './answer';
import type { App, View } from './app';
import { clear, h, line, text } from './dom';
import { picker } from './map';
import { sfx } from './sfx';
import { S, save, today, touchDay } from './store';
import { headRow, work } from './work';

const LEVEL = ['', 'kolay', 'orta', 'zor'];
const seed = () => (Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0;

interface RunOpts {
  app: App;
  theme: StageId;
  title: string;
  /** where the crumb and "Bitir" go */
  back: string;
  backLabel: string;
  total: number;
  /** the k-th question; null ends the run */
  make(k: number): Item | null;
  /** must the learner write the answer of this item? */
  typed(item: Item): boolean;
  /** the small line above the question */
  label(item: Item): string;
  onAnswer(item: Item, ok: boolean, k: number): void;
  /** the last screen */
  summary(results: boolean[]): { body: HTMLElement; actions: HTMLElement[] };
}

function run(o: RunOpts): View {
  const W = work(o.theme);
  const results: boolean[] = [];
  let k = 0;
  let streakRun = 0;
  let keys: (e: KeyboardEvent) => boolean = () => false;

  const head = (done: number, counter: string) =>
    clear(W.head, ...headRow({ crumb: o.backLabel, crumbLabel: `${o.backLabel} bölümüne dön`, onCrumb: () => o.app.go(o.back), title: o.title, done, total: o.total, counter }));

  const scoreNote = () =>
    h(
      'div',
      { class: 'note' },
      h('h2', { class: 'note-t' }, 'Bu tur'),
      h('p', { class: 'dots', 'aria-label': `${results.filter(Boolean).length} doğru, ${results.filter((x) => !x).length} yanlış` }, ...Array.from({ length: o.total }, (_x, j) => h('i', { class: j < results.length ? (results[j] ? 'ok' : 'err') : j === results.length ? 'now' : '' }))),
      h('p', { class: 'note-goal' }, `${results.filter(Boolean).length} doğru · ${results.filter((x) => !x).length} yanlış`),
    );

  function end() {
    const s = o.summary(results);
    head(o.total, 'Bitti');
    W.barTitle.textContent = 'Sonuç';
    W.board(null, scoreNote());
    W.root.classList.remove('typing');
    clear(W.body, s.body);
    clear(W.actions, ...s.actions);
    const main = s.actions[s.actions.length - 1];
    keys = (e) => (e.key === 'Enter' ? (main.click(), true) : false);
    main.focus({ preventScroll: true });
    W.fit();
  }

  function ask() {
    const item = k < o.total ? o.make(k) : null;
    if (!item) return end();
    const q = item.q;
    const typed = o.typed(item);
    const fb = h('div', { class: 'fb-slot', 'aria-live': 'polite' });
    const nextBtn = h('button', { class: 'btn primary', type: 'button', disabled: true, onclick: () => (k++, ask()) }, k === o.total - 1 ? 'Sonucu gör' : 'Sonraki soru');
    const quit = h('a', { class: 'btn ghost', href: o.back }, 'Bitir');
    let hinted = false;
    let done = false;

    head(k, `Soru ${k + 1}/${o.total}`);
    W.barTitle.textContent = q.viz ? 'Tahta' : 'Durum';
    W.board(q.viz, scoreNote());

    const settle = (ok: boolean) => {
      done = true;
      results.push(ok);
      if (ok) {
        streakRun++;
        sfx.ok();
      } else {
        streakRun = 0;
        sfx.wrong();
      }
      o.onAnswer(item, ok, k);
      touchDay();
      save();
      const streakBadge = streakRun >= 2 ? h('span', { class: 'streak-pill' }, `${streakRun}× seri!`) : null;
      clear(fb, h('p', { class: `fb ${ok ? 'ok' : 'err'}` }, ok ? 'Doğru!' : 'Yanlış. Doğru cevap: ', ok ? null : line(q.right), streakBadge), h('ol', { class: 'sol' }, ...q.sol.map((l) => h('li', {}, line(l)))));
      nextBtn.disabled = false;
      W.root.classList.remove('typing');
      clear(W.actions, quit, nextBtn);
      keys = (e) => (e.key === 'Enter' ? (nextBtn.click(), true) : false);
      nextBtn.focus({ preventScroll: true });
      if (!q.viz) W.board(null, scoreNote());
      W.reveal();
    };

    const hint = () => {
      if (done || hinted || !q.hint) return;
      hinted = true;
      clear(fb, h('div', { class: 'hint' }, h('span', { class: 'hint-l' }, 'İpucu'), text(q.hint)));
      hintBtn.disabled = true;
      W.reveal();
    };
    const hintBtn = h('button', { class: 'btn ghost', type: 'button', disabled: !q.hint, onclick: hint }, 'İpucu');
    const lead = [h('p', { class: 'q-meta' }, o.label(item)), text(q.text, 'lead')];

    if (typed) {
      const pad = useKeypad();
      const box = numBox({ unit: q.unit, onEnter: () => check() });
      const check = () => {
        if (done) return;
        const v = judge(box.value(), q.num!);
        if (!box.value()) return box.shake();
        if (v === 'bad') {
          box.shake();
          clear(fb, h('p', { class: 'fb info' }, 'Bir sayı yaz. Örnek: 12, 2,5 veya 3/4.'));
          return W.reveal();
        }
        box.input.readOnly = true;
        box.el.classList.add(v === 'wrong' ? 'bad' : 'good');
        settle(v !== 'wrong');
      };
      clear(W.body, ...lead, box.el, fb);
      W.root.classList.toggle('typing', pad);
      if (pad)
        clear(
          W.actions,
          keypad(box, [
            { label: 'Bitir', fn: () => o.app.go(o.back) },
            { label: 'İpucu', fn: hint },
            { label: 'Kontrol et', fn: check, span: 2, primary: true },
          ]),
        );
      else clear(W.actions, quit, hintBtn, h('button', { class: 'btn primary', type: 'button', onclick: check }, 'Kontrol et'));
      keys = (e) => {
        if (e.key === 'Enter') return check(), true;
        if (/^[0-9,./-]$/.test(e.key)) return box.set(box.input.value + e.key), box.input.focus({ preventScroll: true }), true;
        return false;
      };
      box.focus();
    } else {
      const opts = options(item.options, (p) => {
        if (done) return;
        opts.lock();
        opts.buttons[item.right].classList.add('right');
        if (p !== item.right) opts.buttons[p].classList.add('wrongpick');
        opts.keep(p === item.right ? [p] : [p, item.right]);
        settle(p === item.right);
      });
      clear(W.body, ...lead, opts.el, fb);
      W.root.classList.remove('typing');
      clear(W.actions, quit, hintBtn, nextBtn);
      keys = (e) => {
        const p = opts.ofKey(e.key);
        if (!done && p >= 0) return opts.buttons[p].click(), true;
        return false;
      };
      W.body.focus({ preventScroll: true });
    }
    W.body.scrollTop = 0;
    W.fit();
  }

  head(0, '');
  clear(W.body, h('p', { class: 'p-note' }, 'Sorular hazırlanıyor…'));
  W.board(null, null);
  queueMicrotask(ask);
  return { el: W.root, title: o.title, destroy: W.destroy, key: (e) => keys(e) };
}

/** a short screen with one message and one way out */
function notice(theme: string, title: string, msg: string, href: string, label: string): View {
  const W = work(theme);
  clear(W.head, ...headRow({ crumb: 'Pratik', title, done: 0, total: 1, counter: '' }));
  W.board(null, null);
  clear(W.body, h('p', { class: 'lead md' }, msg));
  clear(W.actions, h('a', { class: 'btn primary', href }, label));
  return { el: W.root, title, destroy: W.destroy };
}

// ---------------------------------------------------------------- Pratik
export function practiceHome(app: App): View {
  const due = dueIds(S.review, today()).filter(isAvailable).length;
  const banner =
    due > 0
      ? h(
          'div',
          { class: 'pick-banner' },
          h('span', { class: 'pf-t' }, h('span', { class: 'pf-l' }, 'Tekrar zamanı'), h('span', { class: 'pf-n' }, `${due} ders seni bekliyor. Her ders için 2 soru.`)),
          h('button', { class: 'btn primary', type: 'button', onclick: () => app.go('#/tekrar') }, 'Tekrar et'),
        )
      : null;
  const el = picker({
    banner,
    hrefOf: (id) => `#/pratik/${id}`,
    note: (id) => {
      const p = S.prac[id];
      return p && p.n ? `${p.ok}/${p.n} · ${LEVEL[p.lv]}` : '';
    },
    unitRow: (stage, mod) => h('a', { class: 'les unit', href: `#/pratik/u/${stage.id}/${mod.file}` }, h('span', { class: 'chk mix', 'aria-hidden': 'true' }), h('span', { class: 'les-t' }, 'Bütün ünite, karışık'), h('span', { class: 'les-n' }, `${mod.lessons.length} ders`)),
  });
  return { el, title: 'Pratik' };
}

const ROUND = 10;

export function practiceView(app: App, arg: string): View {
  let ids: string[] = [];
  let title = '';
  let theme: StageId = S.stage;
  const unit = /^u\/([a-z]+)\/([\w-]+)$/.exec(arg);
  if (unit) {
    const stage = stagePlan(unit[1] as StageId);
    const mod = stage?.modules.find((m) => m.file === unit[2]);
    if (stage && mod && hasModule(stage.id, mod.file)) {
      ids = mod.lessons.map((l) => l.id);
      title = `${mod.title}: karışık`;
      theme = stage.id;
    }
  } else if (isAvailable(arg)) {
    const w = where(arg)!;
    ids = [arg];
    title = w.lesson.title;
    theme = w.stage.id;
  }
  if (!ids.length) return notice(theme, 'Pratik', 'Bu konu henüz hazır değil.', '#/pratik', 'Konu seç');

  // the lessons load first; the run starts when they are here
  const holder = h('div', { class: 'view-hold' }, h('p', { class: 'p-note pad' }, 'Sorular hazırlanıyor…'));
  let inner: View | null = null;
  void loadLessons(ids).then((lessons) => {
    const pool = lessons.filter((l) => l.gens.length);
    if (!pool.length) {
      inner = notice(theme, title, 'Bu konunun soruları henüz hazır değil.', '#/pratik', 'Konu seç');
    } else {
      inner = practiceRun(app, pool, title, theme);
    }
    clear(holder, inner.el);
  });
  return { el: holder, title, destroy: () => inner?.destroy?.(), key: (e) => inner?.key?.(e) };
}

function practiceRun(app: App, pool: Lesson[], title: string, theme: StageId): View {
  const r = rng(seed());
  const count = stagePlan(theme).options;
  const lastGen = new Map<string, number>();
  const state = (id: string) => (S.prac[id] ??= { n: 0, ok: 0, lv: 1, run: 0 });
  let up = 0;
  const here = location.hash;
  return run({
    app,
    theme,
    title,
    back: '#/pratik',
    backLabel: 'Pratik',
    total: ROUND,
    make() {
      const l = r.pick(pool);
      // not the same kind of question twice in a row
      let g = r.int(0, l.gens.length - 1);
      if (l.gens.length > 1 && g === lastGen.get(l.id)) g = (g + 1) % l.gens.length;
      lastGen.set(l.id, g);
      return makeItem(l.id, l.gens[g], r, state(l.id).lv, count);
    },
    typed: (item) => item.q.num !== undefined && (item.lv === 3 || (item.lv === 2 && r.bool())),
    label: (item) => (pool.length > 1 ? `${where(item.lesson)!.lesson.title} · ${LEVEL[item.lv]}` : `Seviye: ${LEVEL[item.lv]}`),
    onAnswer(item, ok) {
      const p = state(item.lesson);
      p.n++;
      if (ok) p.ok++;
      const nx = nextLevel(p.lv, p.run, ok);
      if (nx.lv > p.lv) up++;
      p.lv = nx.lv;
      p.run = nx.run;
    },
    summary(results) {
      const ok = results.filter(Boolean).length;
      const lv = pool.length === 1 ? state(pool[0].id).lv : (0 as const);
      const msg = ok === results.length ? 'Hepsi doğru. Bu konu sağlam.' : ok >= results.length * 0.7 ? 'İyi gidiyor. Yanlışların çözümünü okuduysan devam et.' : 'Bu konu biraz daha çalışma istiyor. Dersi bir kez daha açmak iyi gelir.';
      return {
        body: h(
          'div',
          { class: 'done-box' },
          h('p', { class: 'score' }, h('strong', {}, String(ok)), ` / ${results.length}`),
          h('h2', {}, 'Tur bitti'),
          h('p', { class: 'done-goal' }, msg),
          lv ? h('p', { class: 'p-note' }, `Şimdiki seviye: ${LEVEL[lv]}.${up ? ' Bu turda seviye yükseldi.' : ''} Üç doğru üst üste gelince sorular zorlaşır.`) : null,
        ),
        actions: [
          h('a', { class: 'btn ghost', href: '#/pratik' }, 'Konu seç'),
          pool.length === 1 ? h('a', { class: 'btn', href: `#/ogren/${pool[0].id}` }, 'Dersi aç') : h('span', {}),
          h('button', { class: 'btn primary', type: 'button', onclick: () => (location.hash === here ? app.reload() : app.go(here)) }, '10 soru daha'),
        ],
      };
    },
  });
}

// ---------------------------------------------------------------- Tekrar
const PER_LESSON = 2;
const MAX_LESSONS = 5;

export function reviewView(app: App): View {
  const due = dueIds(S.review, today()).filter(isAvailable);
  if (!due.length) {
    const next = Object.keys(S.review)
      .map((id) => S.review[id].due)
      .sort()[0];
    const msg = next ? `Bugün tekrar edilecek ders yok. Sıradaki tekrar günü: ${next.split('-').reverse().join('.')}.` : 'Bir dersi bitirince o ders ertesi gün buraya gelir. Sonra 3, 7, 16 ve 35 gün arayla tekrar gelir.';
    return notice(S.stage, 'Tekrar', msg, '#/pratik', 'Pratik yap');
  }
  const ids = due.slice(0, MAX_LESSONS);
  const holder = h('div', { class: 'view-hold' }, h('p', { class: 'p-note pad' }, 'Sorular hazırlanıyor…'));
  let inner: View | null = null;
  void loadLessons(ids).then((lessons) => {
    const pool = lessons.filter((l) => l.gens.length);
    // a lesson without questions cannot be tested: it moves on as passed
    for (const id of ids) if (!pool.some((l) => l.id === id)) S.review[id] = grade(S.review[id], true, today());
    save();
    if (!pool.length) inner = notice(S.stage, 'Tekrar', 'Bu derslerin soruları henüz hazır değil.', '#/pratik', 'Pratik yap');
    else inner = reviewRun(app, pool);
    clear(holder, inner.el);
  });
  return { el: holder, title: 'Tekrar', destroy: () => inner?.destroy?.(), key: (e) => inner?.key?.(e) };
}

function reviewRun(app: App, pool: Lesson[]): View {
  const r = rng(seed());
  const right = new Map<string, number>();
  const passed = new Map<string, boolean>();
  const lastGen = new Map<string, number>();
  const theme = where(pool[0].id)!.stage.id;
  return run({
    app,
    theme,
    title: 'Tekrar',
    back: '#/pratik',
    backLabel: 'Pratik',
    total: pool.length * PER_LESSON,
    make(k) {
      const l = pool[Math.floor(k / PER_LESSON)];
      let gi = r.int(0, l.gens.length - 1);
      // The two review questions must exercise different generators when possible.
      if (k % PER_LESSON > 0 && l.gens.length > 1 && gi === lastGen.get(l.id)) gi = (gi + 1) % l.gens.length;
      lastGen.set(l.id, gi);
      return makeItem(l.id, l.gens[gi], r, 2 as Level, where(l.id)!.stage.options);
    },
    typed: () => false,
    label: (item) => where(item.lesson)!.lesson.title,
    onAnswer(item, ok, k) {
      right.set(item.lesson, (right.get(item.lesson) ?? 0) + (ok ? 1 : 0));
      if (k % PER_LESSON === PER_LESSON - 1) {
        const pass = right.get(item.lesson) === PER_LESSON;
        passed.set(item.lesson, pass);
        S.review[item.lesson] = grade(S.review[item.lesson] ?? { box: 1, due: today() }, pass, today());
        app.refresh();
      }
    },
    summary() {
      const rows = pool
        .filter((l) => passed.has(l.id))
        .map((l) => {
          const ok = passed.get(l.id)!;
          const days = Math.round((new Date(S.review[l.id].due).getTime() - new Date(today()).getTime()) / 864e5);
          return h('li', { class: ok ? 'ok' : 'err' }, h('span', { class: 'rv-t' }, where(l.id)!.lesson.title), ok ? h('span', { class: 'rv-n' }, `${days} gün sonra`) : h('a', { class: 'link', href: `#/ogren/${l.id}` }, 'Dersi aç'));
        });
      const left = dueIds(S.review, today()).filter(isAvailable).length;
      return {
        body: h('div', { class: 'done-box' }, h('h2', {}, 'Tekrar bitti'), h('p', { class: 'done-goal' }, 'İki soruyu da doğru yaptığın dersler daha geç gelir. Diğerleri yarın yine gelir.'), h('ul', { class: 'rv-list' }, ...rows)),
        actions: [h('a', { class: 'btn ghost', href: '#/pratik' }, 'Pratik'), left ? h('button', { class: 'btn primary', type: 'button', onclick: () => app.reload() }, `Devam: ${left} ders daha`) : h('a', { class: 'btn primary', href: '#/ogren' }, 'Derslere dön')],
      };
    },
  });
}
