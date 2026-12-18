// Progress dashboard (#/ilerleme) and personal rule notebook (#/defter).
import { isAvailable, loadLessons } from '../content';
import { SYMBOLS } from '../content/lang';
import { ORDER, PLAN, where } from '../content/plan';
import type { Lesson, StageId } from '../content/types';
import { md } from '../core/md';
import { addDays, dueIds } from '../core/review';
import type { App, View } from './app';
import { clear, h } from './dom';
import { trFold } from './search';
import { S, isDone, save, streak, today } from './store';

function navBar(active: 'ilerleme' | 'defter'): HTMLElement {
  return h(
    'div',
    { class: 'dash-tabs', role: 'tablist', 'aria-label': 'Çalışma alanı' },
    h('a', { class: `lang-tab ${active === 'ilerleme' ? 'on' : ''}`.trim(), href: '#/ilerleme', role: 'tab', 'aria-selected': String(active === 'ilerleme') }, 'İlerleme'),
    h('a', { class: `lang-tab ${active === 'defter' ? 'on' : ''}`.trim(), href: '#/defter', role: 'tab', 'aria-selected': String(active === 'defter') }, 'Defterim'),
  );
}

/** 12-week (84-day) activity heatmap built from S.days */
function heatmap(): HTMLElement {
  const worked = new Set(S.days);
  const end = today();
  const start = addDays(end, -83);
  const cells: HTMLElement[] = [];
  let total = 0;
  for (let i = 0; i < 84; i++) {
    const d = addDays(start, i);
    const on = worked.has(d);
    if (on) total++;
    cells.push(
      h('span', {
        class: `hm-cell ${on ? 'on' : ''} ${d === end ? 'today' : ''}`.trim(),
        title: `${d}: ${on ? 'Çalışıldı' : 'Boş'}`,
      }),
    );
  }
  return h(
    'section',
    { class: 'dash-card' },
    h('div', { class: 'dash-card-h' }, h('h2', {}, 'Son 12 hafta'), h('span', { class: 'p-note' }, `${total} aktif gün`)),
    h('div', { class: 'hm-grid', role: 'img', 'aria-label': `Son 84 günde ${total} gün çalışıldı` }, ...cells),
    h('div', { class: 'hm-legend' }, h('span', {}, '12 hafta önce'), h('span', { class: 'hm-leg-r' }, h('i', { class: 'hm-cell' }), ' Boş ', h('i', { class: 'hm-cell on' }), ' Çalışıldı'), h('span', {}, 'Bugün')),
  );
}

function nextSuggestion(app: App): HTMLElement {
  const dueLessons = dueIds(S.review, today()).filter(isAvailable);
  const dueSyms = dueIds(S.symCards, today()).length;

  let title = 'İlk derse başla';
  let desc = 'Kısa bir konu seçip hemen ilerlemeye başla.';
  let btnText = 'Derslere git';
  let href = '#/ogren';

  if (dueLessons.length > 0) {
    title = `${dueLessons.length} ders tekrar bekliyor`;
    desc = 'Aralıklı tekrar takvimin bugün için hazır. Kısa bir tekrarla bilgileri taze tut.';
    btnText = 'Tekrarı başlat';
    href = '#/tekrar';
  } else if (S.cur && isAvailable(S.cur) && !isDone(S.cur)) {
    const w = where(S.cur);
    title = w ? `Kaldığın yer: ${w.lesson.title}` : 'Kaldığın derse devam et';
    desc = w ? `${w.stage.title} · ${w.module.title}` : 'Yarım kalan dersini bitir.';
    btnText = 'Derse dön';
    href = `#/ogren/${S.cur}`;
  } else {
    const stage = PLAN.find((s) => s.id === S.stage) ?? PLAN[0];
    const next = stage.modules.flatMap((m) => m.lessons).find((l) => isAvailable(l.id) && !isDone(l.id));
    if (next) {
      title = `Sıradaki ders: ${next.title}`;
      desc = `${stage.title} kademesinde sıradaki tamamlanmamış ders.`;
      btnText = 'Derse başla';
      href = `#/ogren/${next.id}`;
    } else if (dueSyms > 0) {
      title = `${dueSyms} sembol kartı tekrar bekliyor`;
      desc = 'Matematiğin dili bilgi kartlarında bugün tekrar edilecek semboller var.';
      btnText = 'Kartları aç';
      href = '#/dil/kartlar';
    }
  }

  return h(
    'section',
    { class: 'dash-hero' },
    h('div', {}, h('p', { class: 'dash-eyebrow' }, 'Bugün şuradan devam et'), h('h2', {}, title), h('p', { class: 'p-note' }, desc)),
    h('button', { class: 'btn primary', type: 'button', onclick: () => app.go(href) }, btnText),
  );
}

function weakTopics(app: App): HTMLElement {
  const agg = new Map<string, { d: number; n: number }>();
  for (const t of S.tests) {
    for (const w of t.weak) {
      const cur = agg.get(w.t) ?? { d: 0, n: 0 };
      cur.d += w.d;
      cur.n += w.n;
      agg.set(w.t, cur);
    }
  }
  const rows = [...agg.entries()]
    .map(([title, v]) => ({ title, d: v.d, n: v.n, ratio: v.n > 0 ? v.d / v.n : 0 }))
    .sort((a, b) => a.ratio - b.ratio || b.n - a.n)
    .slice(0, 6);

  return h(
    'section',
    { class: 'dash-card' },
    h('div', { class: 'dash-card-h' }, h('h2', {}, 'Güçlendirilecek konular'), h('span', { class: 'p-note' }, 'Test sonuçlarından')),
    rows.length
      ? h(
          'ul',
          { class: 'weak-list' },
          ...rows.map((r) => {
            const match = ORDER.map((id) => where(id)).find((w) => w && w.lesson.title === r.title);
            return h(
              'li',
              { class: 'weak-row' },
              h('span', { class: 'weak-t' }, r.title),
              h('span', { class: 'weak-s' }, `${r.d}/${r.n} doğru`),
              match ? h('button', { class: 'btn small ghost', type: 'button', onclick: () => app.go(`#/ogren/${match.lesson.id}`) }, 'Dersi aç') : null,
            );
          }),
        )
      : h('p', { class: 'p-note' }, 'Henüz test verisi yok. Bir test çözdüğünde zorlandığın konular burada listelenir.'),
  );
}

export function progressView(app: App): View {
  const totalLessons = ORDER.length;
  const doneCount = Object.keys(S.done).length;
  const knownSyms = SYMBOLS.filter((s) => s.id in S.knownSym).length;
  const days = streak();
  const bestHunt = S.best['sembol-avi'] ?? 0;

  const stageList = h(
    'ul',
    { class: 'st-list dash-st-list' },
    ...PLAN.map((s) => {
      const tot = s.modules.reduce((n, m) => n + m.lessons.length, 0);
      const dn = s.modules.reduce((n, m) => n + m.lessons.filter((l) => isDone(l.id)).length, 0);
      const pct = Math.round((100 * dn) / tot);
      return h(
        'li',
        { class: `dash-st sc-${s.id}` },
        h(
          'button',
          {
            class: 'dash-st-btn',
            type: 'button',
            onclick: () => {
              S.stage = s.id;
              save();
              app.go('#/ogren');
            },
          },
          h('span', { class: 'st-t' }, s.title),
          h('span', { class: 'prog-bar' }, h('i', { style: `width:${pct}%` })),
          h('span', { class: 'st-n' }, `${dn}/${tot}`),
        ),
      );
    }),
  );

  const el = h(
    'div',
    { class: 'dash' },
    h('div', { class: 'dash-head' }, h('h1', {}, 'Çalışma panosu'), navBar('ilerleme')),
    nextSuggestion(app),
    h(
      'div',
      { class: 'dash-stats' },
      h('div', { class: 'stat-box' }, h('strong', {}, `${doneCount}/${totalLessons}`), h('span', {}, 'Bitirilen ders')),
      h('div', { class: 'stat-box' }, h('strong', {}, `${days} gün`), h('span', {}, 'Üst üste çalışma')),
      h('div', { class: 'stat-box' }, h('strong', {}, `${knownSyms}/${SYMBOLS.length}`), h('span', {}, 'Bilinen sembol')),
      h('div', { class: 'stat-box' }, h('strong', {}, bestHunt > 0 ? String(bestHunt) : '—'), h('span', {}, 'Sembol Avı rekoru')),
    ),
    h('div', { class: 'dash-grid' }, heatmap(), weakTopics(app)),
    h('section', { class: 'dash-card' }, h('h2', {}, 'Kademe ilerlemesi'), stageList),
  );

  return { el, title: 'İlerleme' };
}

interface NoteGroup {
  stage: StageId;
  stageTitle: string;
  lessonId: string;
  lessonTitle: string;
  moduleTitle: string;
  rules: string[];
}

export function notebookView(app: App): View {
  let stageFilter: StageId | 'all' = 'all';
  let query = '';
  let groups: NoteGroup[] = [];
  let loaded = false;

  const searchIn = h('input', { class: 'search-in nb-search', type: 'search', placeholder: 'Notlarda ara... (ör. Pisagor, türev, oran)', 'aria-label': 'Defterde ara' });
  const filters = h('div', { class: 'nb-filters', role: 'group', 'aria-label': 'Kademe filtresi' });
  const list = h('div', { class: 'nb-list' });

  const render = () => {
    if (!loaded) {
      clear(list, h('p', { class: 'p-note' }, 'Defterin hazırlanıyor…'));
      return;
    }
    const stagesPresent = new Set(groups.map((g) => g.stage));
    clear(
      filters,
      h(
        'button',
        { class: `chip-btn ${stageFilter === 'all' ? 'on' : ''}`.trim(), type: 'button', onclick: () => ((stageFilter = 'all'), render()) },
        `Tümü (${groups.length})`,
      ),
      ...PLAN.filter((s) => stagesPresent.has(s.id)).map((s) =>
        h(
          'button',
          { class: `chip-btn ${stageFilter === s.id ? 'on' : ''}`.trim(), type: 'button', onclick: () => ((stageFilter = s.id), render()) },
          s.short,
        ),
      ),
    );

    const q = trFold(query.trim());
    const filtered = groups.filter((g) => {
      if (stageFilter !== 'all' && g.stage !== stageFilter) return false;
      if (!q) return true;
      return trFold(`${g.lessonTitle} ${g.moduleTitle} ${g.rules.join(' ')}`).includes(q);
    });

    if (!groups.length) {
      clear(
        list,
        h(
          'div',
          { class: 'dash-card nb-empty' },
          h('h2', {}, 'Defterin henüz boş'),
          h('p', { class: 'p-note' }, 'Bir dersi bitirdiğinde o dersteki bütün kurallar ve özet formüller otomatik olarak buraya eklenir.'),
          h('button', { class: 'btn primary', type: 'button', onclick: () => app.go('#/ogren') }, 'Bir ders seç'),
        ),
      );
      return;
    }

    if (!filtered.length) {
      clear(list, h('p', { class: 'p-note' }, 'Bu filtreye uyan not bulunamadı.'));
      return;
    }

    clear(
      list,
      ...filtered.map((g) =>
        h(
          'article',
          { class: `dash-card nb-card sc-${g.stage}` },
          h(
            'div',
            { class: 'nb-card-h' },
            h('div', {}, h('span', { class: 'nb-meta' }, `${g.stageTitle} · ${g.moduleTitle}`), h('h2', {}, g.lessonTitle)),
            h('button', { class: 'btn small ghost', type: 'button', onclick: () => app.go(`#/ogren/${g.lessonId}`) }, 'Dersi aç'),
          ),
          h('ul', { class: 'nb-rules' }, ...g.rules.map((r) => h('li', {}, md(r)))),
        ),
      ),
    );
  };

  searchIn.addEventListener('input', () => {
    query = searchIn.value;
    render();
  });

  const doneIds = ORDER.filter((id) => isDone(id) && isAvailable(id));
  render();

  void loadLessons(doneIds).then((lessons: Lesson[]) => {
    groups = [];
    for (const l of lessons) {
      const rules = l.steps.flatMap((st) => (st.k === 'explain' && st.rule ? [st.rule] : []));
      if (!rules.length) continue;
      const w = where(l.id);
      if (!w) continue;
      groups.push({
        stage: w.stage.id,
        stageTitle: w.stage.title,
        lessonId: l.id,
        lessonTitle: w.lesson.title,
        moduleTitle: w.module.title,
        rules,
      });
    }
    loaded = true;
    render();
  });

  const el = h(
    'div',
    { class: 'dash' },
    h('div', { class: 'dash-head' }, h('h1', {}, 'Defterim'), navBar('defter')),
    h('p', { class: 'p-note' }, 'Bitirdiğin derslerdeki tüm kurallar ve formüller tek yerde.'),
    h('div', { class: 'nb-bar' }, searchIn, filters),
    list,
  );

  return { el, title: 'Defterim' };
}
