// Test: a timed set of questions. No feedback until the end; then the net, the weak topics and every solution.
import { hasModule, loadLessons } from '../content';
import { PLAN, stagePlan, where } from '../content/plan';
import type { StageId } from '../content/types';
import { net, pickItems, type Item } from '../core/exam';
import { rng } from '../core/rng';
import { options } from './answer';
import { confirmBox, dialog, type App, type View } from './app';
import { clear, h, line, text } from './dom';
import { S, save, touchDay } from './store';
import { headRow, work } from './work';

interface Part {
  stage: StageId;
  n: number;
  /** only this unit; default: every unit of the stage */
  file?: string;
}
interface Preset {
  id: string;
  name: string;
  desc: string;
  mins: number;
  /** wrong answers that take away one right answer (0: none) */
  per: number;
  parts: Part[];
}

/** The test formats. The question counts follow the real exams; the times are a suggestion for this app. */
const PRESETS: Preset[] = [
  { id: 'ilkokul', name: 'İlkokul testi', desc: '10 soru · 15 dakika · yanlış doğruyu götürmez', mins: 15, per: 0, parts: [{ stage: 'ilkokul', n: 10 }] },
  { id: 'ortaokul', name: 'Ortaokul testi', desc: '20 soru · 40 dakika · 3 yanlış 1 doğruyu götürür', mins: 40, per: 3, parts: [{ stage: 'ortaokul', n: 20 }] },
  { id: 'dil', name: 'Matematiğin dili testi', desc: '15 soru · 20 dakika · yanlış doğruyu götürmez', mins: 20, per: 0, parts: [{ stage: 'dil', n: 15 }] },
  { id: 'universite', name: 'Üniversite matematiği testi', desc: '20 soru · 50 dakika · 4 yanlış 1 doğruyu götürür', mins: 50, per: 4, parts: [{ stage: 'universite', n: 20 }] },
  { id: 'ileri', name: 'İleri matematik testi', desc: '20 soru · 40 dakika · 4 yanlış 1 doğruyu götürür', mins: 40, per: 4, parts: [{ stage: 'ileri', n: 20 }] },
  { id: 'tyt', name: 'TYT Temel Matematik', desc: '40 soru (30 matematik, 10 geometri) · 60 dakika', mins: 60, per: 4, parts: [{ stage: 'tyt', n: 30 }, { stage: 'geometri', n: 10 }] },
  { id: 'ayt', name: 'AYT Matematik', desc: '40 soru (30 matematik, 10 geometri) · 75 dakika', mins: 75, per: 4, parts: [{ stage: 'ayt', n: 30 }, { stage: 'geometri', n: 10 }] },
  { id: 'geometri', name: 'Geometri testi', desc: '20 soru · 35 dakika · 4 yanlış 1 doğruyu götürür', mins: 35, per: 4, parts: [{ stage: 'geometri', n: 20 }] },
];

interface Run {
  name: string;
  theme: StageId;
  per: number;
  items: Item[];
  picks: (number | null)[];
  flags: boolean[];
  startedAt: number;
  limit: number;
  k: number;
  /** deterministic question source, also used to restore after a reload */
  preset: Preset;
  seed: number;
  /** set when the test is over */
  secs?: number;
}

interface SavedRun {
  v: 1;
  preset: Preset;
  seed: number;
  picks: (number | null)[];
  flags: boolean[];
  startedAt: number;
  k: number;
}

/** the test in progress survives both tab navigation and a full page reload */
let live: Run | null = null;
let restoring: Promise<void> | null = null;
const LIVE_KEY = 'matematik-kadikoy:live-test:v1';

const idsOf = (p: Part): string[] =>
  stagePlan(p.stage)
    .modules.filter((m) => hasModule(p.stage, m.file) && (!p.file || m.file === p.file))
    .flatMap((m) => m.lessons.map((l) => l.id));
const ready = (p: Preset) => idsOf(p.parts[0]).length > 0;
const clock = (secs: number) => `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
const fmtNet = (x: number) => (Math.round(x * 100) / 100).toString().replace('.', ',');

async function build(p: Preset, seed = (Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0): Promise<Run | null> {
  const r = rng(seed);
  const items: Item[] = [];
  let missing = 0;
  for (const part of p.parts) {
    const ids = idsOf(part);
    if (!ids.length) {
      missing += part.n;
      continue;
    }
    items.push(...pickItems(await loadLessons(ids), part.n, r, () => stagePlan(part.stage).options));
  }
  // a part without lessons: its questions come from the first part
  if (missing && idsOf(p.parts[0]).length) items.push(...pickItems(await loadLessons(idsOf(p.parts[0])), missing, r, () => stagePlan(p.parts[0].stage).options));
  if (!items.length) return null;
  return { name: p.name, theme: p.parts[0].stage, per: p.per, items, picks: items.map(() => null), flags: items.map(() => false), startedAt: Date.now(), limit: p.mins * 60, k: 0, preset: p, seed };
}

function clearLive() {
  try { localStorage.removeItem(LIVE_KEY); } catch { /* storage may be disabled */ }
}

function saveLive(run: Run) {
  if (run.secs !== undefined) return clearLive();
  const data: SavedRun = { v: 1, preset: run.preset, seed: run.seed, picks: run.picks, flags: run.flags, startedAt: run.startedAt, k: run.k };
  try { localStorage.setItem(LIVE_KEY, JSON.stringify(data)); } catch { /* the in-memory run still works */ }
}

function validPreset(p: Preset): boolean {
  return !!p && typeof p.id === 'string' && typeof p.name === 'string' && typeof p.desc === 'string' && Number.isFinite(p.mins) && p.mins > 0 && p.mins <= 600 && Number.isFinite(p.per) && p.per >= 0 && p.per <= 4 && Array.isArray(p.parts) && p.parts.length > 0 && p.parts.length <= 4 && p.parts.every((x) => PLAN.some((s) => s.id === x.stage) && Number.isInteger(x.n) && x.n > 0 && x.n <= 100 && (x.file === undefined || typeof x.file === 'string'));
}

async function restoreLive(): Promise<void> {
  let data: SavedRun;
  try {
    const raw = localStorage.getItem(LIVE_KEY);
    if (!raw) return;
    data = JSON.parse(raw) as SavedRun;
  } catch { return; }
  if (data?.v !== 1 || !validPreset(data.preset) || !Number.isInteger(data.seed) || !Array.isArray(data.picks) || !Array.isArray(data.flags) || !Number.isFinite(data.startedAt) || data.startedAt <= 0 || data.startedAt > Date.now() + 60_000 || !Number.isInteger(data.k)) {
    clearLive();
    return;
  }
  const run = await build(data.preset, data.seed);
  if (!run || run.items.length !== data.picks.length || run.items.length !== data.flags.length) {
    clearLive();
    return;
  }
  run.picks = run.items.map((it, i) => {
    const p = data.picks[i];
    return p === null || (Number.isInteger(p) && p >= 0 && p < it.options.length) ? p : null;
  });
  run.flags = data.flags.map(Boolean);
  run.startedAt = data.startedAt;
  run.k = Math.max(0, Math.min(run.items.length - 1, data.k));
  live = run;
}

// Only touch storage on startup when a saved run actually exists.
try { if (localStorage.getItem(LIVE_KEY)) restoring = restoreLive().catch(() => { clearLive(); }); } catch { /* storage may be disabled */ }

function score(run: Run) {
  let d = 0;
  let y = 0;
  let b = 0;
  const topics = new Map<string, { t: string; d: number; n: number }>();
  run.items.forEach((it, i) => {
    const w = where(it.lesson)!;
    const key = `${w.stage.id}/${w.module.file}`;
    const row = topics.get(key) ?? { t: w.module.title, d: 0, n: 0 };
    row.n++;
    if (run.picks[i] === null) b++;
    else if (run.picks[i] === it.right) {
      d++;
      row.d++;
    } else y++;
    topics.set(key, row);
  });
  const rows = [...topics.entries()].map(([key, v]) => ({ key, ...v })).sort((a, c) => a.d / a.n - c.d / c.n || c.n - a.n);
  return { d, y, b, net: net(d, y, run.per), rows };
}

export function testView(app: App, arg: string): View {
  if (restoring) {
    const el = h('div', { class: 'view-hold' }, h('p', { class: 'p-note pad' }, 'Kayıtlı test geri yükleniyor…'));
    void restoring.then(() => {
      restoring = null;
      if (location.hash.startsWith('#/test')) app.reload();
    });
    return { el, title: 'Test' };
  }
  if (arg === 'run' && live && live.secs === undefined) return runView(app, live);
  if (arg === 'sonuc' && live && live.secs !== undefined) return resultView(app, live);
  if (arg.startsWith('incele') && live && live.secs !== undefined) return inspectView(app, live);
  return homeView(app);
}

// ---------------------------------------------------------------- home
function homeView(app: App): View {
  const begin = async (p: Preset) => {
    const ok = await confirmBox({ title: p.name, text: `${p.desc}. Süre başlayınca durmaz. Cevapların doğru mu yanlış mı olduğunu test bitince görürsün.`, yes: 'Testi başlat' });
    if (!ok) return;
    const run = await build(p);
    if (!run) return app.toast('Bu testin soruları henüz hazır değil.');
    live = run;
    saveLive(run);
    app.go('#/test/run');
  };

  const custom = () => {
    const stages = PLAN.filter((s) => idsOf({ stage: s.id, n: 1 }).length);
    if (!stages.length) return app.toast('Henüz hazır ders yok.');
    const stageSel = h('select', { class: 'sel', id: 'ct-stage' }, ...stages.map((s) => h('option', { value: s.id, selected: s.id === S.stage }, s.title)));
    const unitSel = h('select', { class: 'sel', id: 'ct-unit' });
    const nSel = h('select', { class: 'sel', id: 'ct-n' }, ...[10, 20, 40].map((n) => h('option', { value: String(n), selected: n === 20 }, `${n} soru`)));
    const fill = () => {
      const s = stagePlan(stageSel.value as StageId);
      clear(unitSel, h('option', { value: '' }, 'Bütün üniteler'), ...s.modules.filter((m) => hasModule(s.id, m.file)).map((m) => h('option', { value: m.file }, m.title)));
    };
    stageSel.addEventListener('change', fill);
    fill();
    const go = h('button', { class: 'btn primary', type: 'button' }, 'Testi başlat');
    const dlg = dialog(
      'Kendi testini kur',
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'form-row', for: 'ct-stage' }, h('span', {}, 'Kademe'), stageSel),
        h('label', { class: 'form-row', for: 'ct-unit' }, h('span', {}, 'Ünite'), unitSel),
        h('label', { class: 'form-row', for: 'ct-n' }, h('span', {}, 'Soru sayısı'), nSel),
        h('p', { class: 'p-note' }, 'Süre: soru başına 2 dakika. Cevapları test bitince görürsün.'),
        h('div', { class: 'modal-actions' }, go),
      ),
      { cls: 'small' },
    );
    go.addEventListener('click', async () => {
      const stage = stageSel.value as StageId;
      const n = Number(nSel.value);
      const unit = stagePlan(stage).modules.find((m) => m.file === unitSel.value);
      const run = await build({ id: 'custom', name: unit ? unit.title : `${stagePlan(stage).title} testi`, desc: '', mins: n * 2, per: stagePlan(stage).options === 5 ? 4 : 0, parts: [{ stage, n, file: unit?.file }] });
      dlg.close();
      if (!run) return app.toast('Bu testin soruları henüz hazır değil.');
      live = run;
      app.go('#/test/run');
    });
  };

  const cards = PRESETS.map((p) =>
    h('button', { class: 'ob-card', type: 'button', disabled: !ready(p), onclick: () => void begin(p) }, h('span', { class: 'ob-card-t' }, p.name), h('span', { class: 'ob-card-d' }, ready(p) ? p.desc : 'Dersleri hazırlanıyor')),
  );
  cards.push(h('button', { class: 'ob-card', type: 'button', onclick: custom }, h('span', { class: 'ob-card-t' }, 'Kendi testini kur'), h('span', { class: 'ob-card-d' }, 'Kademeyi, üniteyi ve soru sayısını sen seç')));

  const past = [...S.tests].reverse().slice(0, 6);
  const pastList = past.length
    ? h('ul', { class: 'past' }, ...past.map((t) => h('li', {}, h('span', { class: 'past-t' }, t.name), h('span', { class: 'past-d' }, new Date(t.at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })), h('strong', { class: 'past-n' }, `${fmtNet(t.net)} net`), h('span', { class: 'past-x' }, `${t.d} D · ${t.y} Y · ${t.b} B`))))
    : h('p', { class: 'p-note' }, 'Bitirdiğin testler burada listelenir.');

  const resume =
    live && live.secs === undefined
      ? h('div', { class: 'pick-banner' }, h('span', { class: 'pf-t' }, h('span', { class: 'pf-l' }, 'Devam eden test'), h('span', { class: 'pf-n' }, `${live.name}: süre işliyor`)), h('a', { class: 'btn primary', href: '#/test/run' }, 'Teste dön'))
      : live
        ? h('div', { class: 'pick-banner' }, h('span', { class: 'pf-t' }, h('span', { class: 'pf-l' }, 'Son test'), h('span', { class: 'pf-n' }, live.name)), h('a', { class: 'btn', href: '#/test/sonuc' }, 'Sonucu aç'))
        : null;

  const el = h(
    'div',
    { class: 'thome' },
    resume,
    h('div', { class: 'thome-cols' }, h('section', { class: 'thome-main' }, h('h1', { class: 'page-h' }, 'Test'), h('p', { class: 'p-note' }, 'Süreli deneme. Bir test seç; sonuçta netini ve eksik konularını görürsün.'), h('div', { class: 'ob-grid' }, ...cards)), h('section', { class: 'thome-side' }, h('h2', { class: 'pick-h' }, 'Son sonuçlar'), pastList)),
  );
  return { el, title: 'Test' };
}

// ---------------------------------------------------------------- the test
function runView(app: App, run: Run): View {
  const W = work(run.theme);
  const n = run.items.length;
  const timer = h('span', { class: 'timer', role: 'timer', 'aria-label': 'Kalan süre' });
  let keys: (e: KeyboardEvent) => boolean = () => false;

  const left = () => Math.max(0, run.limit - Math.floor((Date.now() - run.startedAt) / 1000));
  const tick = () => {
    const s = left();
    timer.textContent = clock(s);
    timer.classList.toggle('low', s <= 60);
    if (s <= 0) finish(true);
  };
  const iv = window.setInterval(tick, 1000);

  function finish(timeUp = false) {
    window.clearInterval(iv);
    run.secs = Math.min(run.limit, Math.floor((Date.now() - run.startedAt) / 1000));
    const s = score(run);
    S.tests.push({ at: Date.now(), name: run.name, n, d: s.d, y: s.y, b: s.b, net: s.net, secs: run.secs, weak: s.rows.filter((r) => r.d < r.n).slice(0, 6).map((r) => ({ t: r.t, d: r.d, n: r.n })) });
    S.tests = S.tests.slice(-30);
    touchDay();
    save();
    clearLive();
    if (timeUp) app.toast('Süre bitti. Test kapandı.');
    app.go('#/test/sonuc');
  }

  async function askFinish() {
    const empty = run.picks.filter((p) => p === null).length;
    const ok = await confirmBox({ title: 'Testi bitir', text: empty ? `${empty} soru boş. Bitirince cevaplarını değiştiremezsin.` : 'Bütün soruları cevapladın. Bitirince cevaplarını değiştiremezsin.', yes: 'Bitir ve sonucu gör', no: 'Teste dön' });
    if (ok) finish();
  }

  const grid = (onPick: (i: number) => void) =>
    h(
      'div',
      { class: 'qgrid', role: 'group', 'aria-label': 'Sorular' },
      ...run.items.map((_it, i) =>
        h(
          'button',
          { class: `qn ${run.picks[i] !== null ? 'done' : ''} ${run.flags[i] ? 'flag' : ''} ${i === run.k ? 'cur' : ''}`.trim(), type: 'button', 'aria-label': `Soru ${i + 1}${run.picks[i] !== null ? ', cevaplandı' : ', boş'}${run.flags[i] ? ', işaretli' : ''}`, onclick: () => onPick(i) },
          String(i + 1),
        ),
      ),
    );

  const openGrid = () => {
    const dlg = dialog(
      'Sorular',
      h(
        'div',
        {},
        grid((i) => {
          run.k = i;
          dlg.close();
          draw();
        }),
        h('p', { class: 'p-note legend' }, h('i', { class: 'qn done' }), ' cevaplandı ', h('i', { class: 'qn flag' }), ' işaretli ', h('i', { class: 'qn' }), ' boş'),
        h('div', { class: 'modal-actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => (dlg.close(), void askFinish()) }, 'Testi bitir')),
      ),
    );
  };

  function draw() {
    const it = run.items[run.k];
    const answered = run.picks.filter((p) => p !== null).length;
    clear(
      W.head,
      ...headRow({
        crumb: 'Test',
        crumbLabel: 'Test bölümüne dön. Süre işlemeye devam eder.',
        onCrumb: () => app.go('#/test'),
        title: run.name,
        done: answered,
        total: n,
        counter: `Soru ${run.k + 1}/${n}`,
        tools: [timer, h('button', { class: 'btn ghost small', type: 'button', onclick: openGrid }, 'Sorular')],
      }),
    );
    W.barTitle.textContent = it.q.viz ? 'Tahta' : 'Sorular';
    W.board(
      it.q.viz,
      h(
        'div',
        { class: 'note' },
        h('h2', { class: 'note-t' }, `${answered}/${n} cevaplandı`),
        grid((i) => {
          run.k = i;
          draw();
        }),
      ),
    );
    const opts = options(it.options, (p) => {
      run.picks[run.k] = run.picks[run.k] === p ? null : p;
      draw();
    });
    opts.buttons.forEach((b, i) => {
      b.classList.toggle('picked', run.picks[run.k] === i);
      b.setAttribute('aria-pressed', String(run.picks[run.k] === i));
    });
    clear(W.body, text(it.q.text, 'lead'), opts.el, h('p', { class: 'q-meta' }, run.picks[run.k] === null ? 'Bir seçenek seç. Aynı seçeneğe bir daha basarsan cevap silinir.' : 'Cevabın kaydedildi. Değiştirmek için başka seçeneğe bas.'));
    const prevBtn = h('button', { class: 'btn ghost', type: 'button', disabled: run.k === 0, onclick: () => (run.k--, draw()) }, 'Önceki');
    const flag = h('button', { class: `btn ghost ${run.flags[run.k] ? 'on' : ''}`.trim(), type: 'button', 'aria-pressed': String(run.flags[run.k]), onclick: () => ((run.flags[run.k] = !run.flags[run.k]), draw()) }, run.flags[run.k] ? 'İşareti kaldır' : 'Sonra bak');
    const nextBtn = run.k < n - 1 ? h('button', { class: 'btn primary', type: 'button', onclick: () => (run.k++, draw()) }, 'Sonraki') : h('button', { class: 'btn primary', type: 'button', onclick: () => void askFinish() }, 'Testi bitir');
    clear(W.actions, prevBtn, flag, nextBtn);
    keys = (e) => {
      const p = opts.ofKey(e.key);
      if (p >= 0) return opts.buttons[p].click(), true;
      if (e.key === 'ArrowRight' || e.key === 'Enter') return nextBtn.click(), true;
      if (e.key === 'ArrowLeft' && run.k > 0) return prevBtn.click(), true;
      return false;
    };
    W.body.scrollTop = 0;
    W.fit();
    saveLive(run);
  }

  tick();
  if (run.secs === undefined) draw();
  return {
    el: W.root,
    title: run.name,
    destroy() {
      window.clearInterval(iv);
      W.destroy();
    },
    key: (e) => keys(e),
  };
}

// ---------------------------------------------------------------- result
function resultView(app: App, run: Run): View {
  const W = work(run.theme);
  const s = score(run);
  const n = run.items.length;
  clear(W.head, ...headRow({ crumb: 'Test', onCrumb: () => app.go('#/test'), title: run.name, done: s.d, total: n, counter: 'Sonuç' }));
  const table = h(
    'table',
    { class: 'viz-table topics' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Ünite'), h('th', {}, 'Doğru'))),
    h('tbody', {}, ...s.rows.map((r) => h('tr', { class: r.d === r.n ? 'ok' : r.d === 0 ? 'err' : '' }, h('td', {}, r.t), h('td', {}, `${r.d}/${r.n}`)))),
  );
  W.barTitle.textContent = 'Ünite dökümü';
  W.board(null, h('div', { class: 'note' }, h('h2', { class: 'note-t' }, 'Ünite dökümü'), table));
  const weak = s.rows.filter((r) => r.d < r.n).slice(0, 3);
  clear(
    W.body,
    h(
      'div',
      { class: 'done-box' },
      h('p', { class: 'score' }, h('strong', {}, fmtNet(s.net)), ' net'),
      h('p', { class: 'done-goal' }, `${s.d} doğru · ${s.y} yanlış · ${s.b} boş · ${Math.max(1, Math.round((run.secs ?? 0) / 60))} dakika`),
      run.per ? h('p', { class: 'p-note' }, `Net = doğru − yanlış ÷ ${run.per}`) : null,
      weak.length
        ? h('div', { class: 'weak' }, h('h2', { class: 'lbl' }, 'Önce bunlara çalış'), h('ul', { class: 'rv-list' }, ...weak.map((r) => h('li', { class: 'err' }, h('span', { class: 'rv-t' }, r.t), h('a', { class: 'link', href: `#/pratik/u/${r.key}` }, `${r.d}/${r.n} · pratik yap`)))))
        : h('p', { class: 'fb ok' }, 'Bütün sorular doğru.'),
    ),
  );
  const openTopics = h('button', { class: 'btn ghost only-phone', type: 'button', onclick: () => dialog('Ünite dökümü', h('div', {}, table.cloneNode(true) as HTMLElement)) }, 'Döküm');
  const inspect = h('a', { class: 'btn primary', href: '#/test/incele' }, 'Çözümleri incele');
  clear(W.actions, h('a', { class: 'btn ghost', href: '#/test' }, 'Yeni test'), openTopics, inspect);
  queueMicrotask(() => W.fit());
  return { el: W.root, title: 'Sonuç', destroy: W.destroy, key: (e) => (e.key === 'Enter' ? (inspect.click(), true) : false) };
}

// ---------------------------------------------------------------- solutions
function inspectView(app: App, run: Run): View {
  const W = work(run.theme);
  const n = run.items.length;
  let k = Math.max(0, run.items.findIndex((it, i) => run.picks[i] !== it.right));
  let keys: (e: KeyboardEvent) => boolean = () => false;
  function draw() {
    const it = run.items[k];
    const pick = run.picks[k];
    const state = pick === null ? 'Boş bıraktın' : pick === it.right ? 'Doğru' : 'Yanlış';
    clear(W.head, ...headRow({ crumb: 'Sonuç', onCrumb: () => app.go('#/test/sonuc'), title: where(it.lesson)!.lesson.title, done: k + 1, total: n, counter: `Soru ${k + 1}/${n}` }));
    W.barTitle.textContent = 'Tahta';
    W.board(it.q.viz, h('div', { class: 'note' }, h('h2', { class: 'note-t' }, 'Çözüm'), h('ol', { class: 'sol' }, ...it.q.sol.map((l) => h('li', {}, line(l))))));
    const opts = options(it.options, () => undefined);
    opts.lock();
    opts.buttons[it.right].classList.add('right');
    if (pick !== null && pick !== it.right) opts.buttons[pick].classList.add('wrongpick');
    opts.keep(pick !== null && pick !== it.right ? [pick, it.right] : [it.right]);
    clear(W.body, h('p', { class: `fb ${pick === it.right ? 'ok' : pick === null ? 'info' : 'err'}` }, state), text(it.q.text, 'lead'), opts.el, h('ol', { class: `sol ${it.q.viz ? '' : 'only-phone'}`.trim() }, ...it.q.sol.map((l) => h('li', {}, line(l)))));
    const prevBtn = h('button', { class: 'btn ghost', type: 'button', disabled: k === 0, onclick: () => (k--, draw()) }, 'Önceki');
    const lesson = h('a', { class: 'btn ghost', href: `#/ogren/${it.lesson}` }, 'Dersi aç');
    const nextBtn = k < n - 1 ? h('button', { class: 'btn primary', type: 'button', onclick: () => (k++, draw()) }, 'Sonraki') : h('a', { class: 'btn primary', href: '#/test/sonuc' }, 'Sonuca dön');
    clear(W.actions, prevBtn, lesson, nextBtn);
    keys = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') return nextBtn.click(), true;
      if (e.key === 'ArrowLeft' && k > 0) return prevBtn.click(), true;
      return false;
    };
    W.body.scrollTop = 0;
    W.fit();
  }
  draw();
  return { el: W.root, title: 'Çözümler', destroy: W.destroy, key: (e) => keys(e) };
}
