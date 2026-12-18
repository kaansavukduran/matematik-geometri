// The lesson map: stage → unit → lesson. Öğren and Pratik use the same picker.
// Wide screen: three columns. Phone: units first, then the lessons of one unit; each page fits the screen.
import { availableIds, hasModule, isAvailable } from '../content';
import { SENTENCES, SYMBOLS } from '../content/lang';
import { PLAN, stagePlan, where, type ModulePlan, type StagePlan } from '../content/plan';
import type { StageId } from '../content/types';
import { dialog, type App, type View } from './app';
import { clear, h } from './dom';
import { S, isDone, save } from './store';

export interface PickerOpts {
  /** the text at the right end of a lesson row (practice: the score) */
  note?: (lessonId: string) => string;
  /** an extra first row in the lesson list (practice: the whole unit, mixed) */
  unitRow?: (stage: StagePlan, mod: ModulePlan) => HTMLElement | null;
  /** optional interactive strip shown at the top of a stage's units column */
  stageTop?: (stage: StagePlan) => HTMLElement | null;
  hrefOf: (lessonId: string) => string;
  /** shown under the columns */
  foot?: HTMLElement | null;
  /** shown above the columns */
  banner?: HTMLElement | null;
}

const doneIn = (m: ModulePlan) => m.lessons.filter((l) => isDone(l.id)).length;

/** the sign of each stage: with its colour (style.css, .sc-*) it marks the stage in every list */
export const STAGE_GLYPH: Record<StageId, string> = { ilkokul: '123', ortaokul: '½', dil: '∀', tyt: 'x', ayt: '∫', geometri: '△', ileri: '∞', universite: '∂' };

const bar = (done: number, total: number) => h('span', { class: 'pbar', 'aria-hidden': 'true' }, h('i', { style: `width:${total ? Math.round((100 * done) / total) : 0}%` }));

export function picker(o: PickerOpts): HTMLElement {
  const cur = S.cur ? where(S.cur) : undefined;
  let stage: StagePlan = stagePlan(cur && cur.stage.id === S.stage ? cur.stage.id : S.stage);
  let mi = cur && cur.stage.id === stage.id ? cur.mi : firstReady(stage);
  /** phone: which page is on the screen */
  let page: 'units' | 'lessons' = 'units';

  const stagesEl = h('div', { class: 'pick-stages', role: 'group', 'aria-label': 'Kademe' });
  const modsEl = h('div', { class: 'pick-mods' });
  const lesEl = h('div', { class: 'pick-les' });
  const curEl = h('button', { class: 'pick-cur', type: 'button', 'aria-haspopup': 'dialog' });
  const cols = h('div', { class: 'pick-cols' }, curEl, stagesEl, modsEl, lesEl);
  const root = h('div', { class: `pick t-${stage.id}` }, o.banner ?? null, cols, o.foot ?? null);

  function firstReady(s: StagePlan): number {
    const k = s.modules.findIndex((m) => hasModule(s.id, m.file) && doneIn(m) < m.lessons.length);
    return k >= 0 ? k : Math.max(0, s.modules.findIndex((m) => hasModule(s.id, m.file)));
  }

  function draw() {
    root.className = `pick t-${stage.id} sc-${stage.id} page-${page}`;
    const pickStage = (s: StagePlan) => {
      stage = s;
      S.stage = s.id as StageId;
      save();
      mi = firstReady(s);
      page = 'units';
      draw();
    };
    const count = (s: StagePlan): [number, number] => [s.modules.reduce((n, m) => n + doneIn(m), 0), s.modules.reduce((n, m) => n + m.lessons.length, 0)];
    const stageBtn = (s: StagePlan, onPick: () => void) => {
      const [done, total] = count(s);
      return h(
        'button',
        { class: `pick-stage sc-${s.id} ${s.id === stage.id ? 'on' : ''}`.trim(), type: 'button', 'aria-pressed': String(s.id === stage.id), onclick: onPick },
        h('span', { class: 'ps-g', 'aria-hidden': 'true' }, STAGE_GLYPH[s.id]),
        h('span', { class: 'ps-t' }, s.title),
        h('span', { class: 'ps-d' }, s.blurb),
        h('span', { class: 'ps-n' }, bar(done, total), `${done}/${total} ders`),
      );
    };
    clear(stagesEl, ...PLAN.map((s) => stageBtn(s, () => pickStage(s))));
    // phone: one button shows the stage; the list of stages opens in a window
    const [sd, st] = count(stage);
    clear(
      curEl,
      h('span', { class: 'ps-g', 'aria-hidden': 'true' }, STAGE_GLYPH[stage.id]),
      h('span', { class: 'pc-t' }, h('span', { class: 'ps-t' }, stage.title), h('span', { class: 'ps-n' }, bar(sd, st), `${sd}/${st} ders`)),
      h('span', { class: 'pc-go' }, 'Değiştir'),
    );
    curEl.onclick = () => {
      const dlg = dialog('Kademe seç', h('div', { class: 'pick-stages in-dlg' }, ...PLAN.map((s) => stageBtn(s, () => (dlg.close(), pickStage(s))))));
    };
    clear(
      modsEl,
      o.stageTop?.(stage) ?? null,
      h('h2', { class: 'pick-h' }, `${stage.title}: üniteler`),
      h(
        'div',
        { class: 'pick-grid' },
        ...stage.modules.map((m, k) => {
          const ready = hasModule(stage.id, m.file);
          const done = doneIn(m);
          return h(
            'button',
            {
              class: `pick-mod ${k === mi ? 'on' : ''} ${done === m.lessons.length ? 'ok' : ''}`.trim(),
              type: 'button',
              disabled: !ready,
              'aria-pressed': String(k === mi),
              onclick: () => {
                mi = k;
                page = 'lessons';
                draw();
                (lesEl.querySelector('a, button') as HTMLElement | null)?.focus({ preventScroll: true });
              },
            },
            h('span', { class: 'pm-n', 'aria-hidden': 'true' }, String(k + 1)),
            h('span', { class: 'pm-t' }, m.title),
            h('span', { class: 'pm-s' }, ready ? `${done}/${m.lessons.length}` : 'yakında'),
            ready ? bar(done, m.lessons.length) : null,
          );
        }),
      ),
    );
    const m = stage.modules[mi];
    const ready = !!m && hasModule(stage.id, m.file);
    clear(
      lesEl,
      h(
        'div',
        { class: 'pick-les-head' },
        h('button', { class: 'btn ghost small pick-back', type: 'button', onclick: () => ((page = 'units'), draw()) }, '‹ Üniteler'),
        h('h2', { class: 'pick-h' }, m ? m.title : ''),
      ),
      !m || !ready
        ? h('p', { class: 'p-note' }, 'Bu ünitenin dersleri hazırlanıyor.')
        : h(
            'div',
            { class: 'pick-list' },
            o.unitRow?.(stage, m) ?? null,
            ...m.lessons.map((l) =>
              h(
                'a',
                { class: `les ${isDone(l.id) ? 'ok' : ''} ${l.id === S.cur ? 'cur' : ''}`.trim(), href: o.hrefOf(l.id), 'aria-current': l.id === S.cur ? 'true' : undefined },
                h('span', { class: 'chk', 'aria-hidden': 'true' }),
                h('span', { class: 'les-t' }, l.title),
                h('span', { class: 'les-n' }, o.note?.(l.id) ?? (isDone(l.id) ? 'tamam' : '')),
              ),
            ),
          ),
    );
  }
  draw();
  return root;
}

function dilLauncher(): HTMLElement {
  const known = SYMBOLS.filter((s) => s.id in S.knownSym).length;
  const card = (href: string, glyph: string, title: string, desc: string, meta: string) =>
    h(
      'a',
      { class: 'dil-card', href },
      h('span', { class: 'dc-g', 'aria-hidden': 'true' }, glyph),
      h('span', { class: 'dc-b' }, h('span', { class: 'dc-t' }, title), h('span', { class: 'dc-d' }, desc), h('span', { class: 'dc-m' }, meta)),
    );
  return h(
    'section',
    { class: 'dil-tools', 'aria-label': 'Etkileşimli çalışma araçları' },
    h('h2', { class: 'pick-h' }, 'Etkileşimli sembol araçları'),
    h(
      'div',
      { class: 'dil-grid' },
      card('#/dil/kartlar', '∀', 'Bilgi kartları', 'Tıkla veya Boşluk ile çevir, aralıklı tekrarla pekiştir.', `${known}/${SYMBOLS.length} sembol biliniyor`),
      card('#/dil/sozluk', '∈', 'Sembol sözlüğü', '7 ailede aranabilir özet tablo ve okunuşlar.', `${SYMBOLS.length} temel sembol`),
      card('#/dil/cumle', '⇒', 'Cümle okuma', 'Formüllerin her parçasına tıklayıp Türkçe oku.', `${SENTENCES.length} etkileşimli cümle`),
      card('#/dil/yaz', '∑', 'Formül kur', 'Türkçe cümleden sembol taşlarını sıralayıp formül yaz.', `${SENTENCES.length} bulmaca`),
      card('#/dil/hiz', '⚡', '60 sn Sembol Avı', 'Zamana karşı sembol ve zihinden işlem yarışı.', S.best['sembol-avi'] ? `Rekor: ${S.best['sembol-avi']} puan` : 'Rekorunu kır'),
    ),
  );
}

export function mapView(app: App): View {
  const firstId = S.cur && isAvailable(S.cur) ? S.cur : (availableIds().find((id) => where(id)!.stage.id === S.stage) ?? availableIds()[0]);
  const cur = firstId ? where(firstId) : undefined;
  const started = cur ? (S.prog[cur.lesson.id]?.max ?? 0) > 0 || isDone(cur.lesson.id) : false;
  const foot = cur
    ? h(
        'div',
        { class: 'pick-foot' },
        h('span', { class: 'pf-t' }, h('span', { class: 'pf-l' }, started ? 'Kaldığın ders' : 'İlk dersin'), h('span', { class: 'pf-n' }, cur.lesson.title)),
        h('button', { class: 'btn primary', type: 'button', onclick: () => app.go(`#/ogren/${cur.lesson.id}`) }, started ? 'Devam et' : 'Başla'),
      )
    : null;
  const el = picker({ hrefOf: (id) => `#/ogren/${id}`, foot, stageTop: (s) => (s.id === 'dil' ? dilLauncher() : null) });
  return { el, title: 'Dersler' };
}
