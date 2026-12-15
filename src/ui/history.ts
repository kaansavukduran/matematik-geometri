// Tarih: the history of mathematics, one event on the screen at a time, in time order.
import { isAvailable } from '../content';
import { ERAS, eventsOfEra, type HistEvent } from '../content/history';
import { where } from '../content/plan';
import { dialog, type App, type View } from './app';
import { clear, h, text } from './dom';
import { S, save } from './store';
import { work } from './work';

/** every event: the eras in order, the events of an era by year */
const ALL: HistEvent[] = ERAS.flatMap((e) => eventsOfEra(e.id));

export function historyView(app: App, arg: string): View {
  const W = work('tarih');
  let k = Math.max(0, ALL.findIndex((e) => e.id === (arg || S.hist)));
  let keys: (e: KeyboardEvent) => boolean = () => false;

  const show = (i: number) => {
    k = Math.min(ALL.length - 1, Math.max(0, i));
    // the address follows the card, without a new entry in the browser history for every card
    history.replaceState(null, '', `#/tarih/${ALL[k].id}`);
    draw();
  };

  const eraList = (eraId: string, onPick: (i: number) => void) =>
    h(
      'ol',
      { class: 'tl' },
      ...eventsOfEra(eraId).map((e) => {
        const i = ALL.indexOf(e);
        return h('li', {}, h('button', { class: `tl-item ${i === k ? 'cur' : ''} ${S.seen[e.id] ? 'seen' : ''}`.trim(), type: 'button', 'aria-current': i === k ? 'true' : undefined, onclick: () => onPick(i) }, h('span', { class: 'tl-when' }, e.when), h('span', { class: 'tl-t' }, e.title)));
      }),
    );

  function draw() {
    const ev = ALL[k];
    const era = ERAS.find((e) => e.id === ev.era)!;
    S.seen[ev.id] = 1;
    S.hist = ev.id;
    save();
    const seen = ALL.filter((e) => S.seen[e.id]).length;

    const sel = h('select', { class: 'sel era-sel', 'aria-label': 'Dönem' }, ...ERAS.map((e) => h('option', { value: e.id, selected: e.id === era.id }, `${e.title} (${e.span})`)));
    sel.addEventListener('change', () => show(ALL.findIndex((e) => e.era === sel.value)));
    const listBtn = h('button', { class: 'btn ghost small only-phone', type: 'button', onclick: () => {
      const dlg = dialog(era.title, h('div', {}, h('p', { class: 'p-note' }, era.blurb), eraList(era.id, (i) => (dlg.close(), show(i)))));
    } }, 'Liste');
    clear(
      W.head,
      h('div', { class: 'head-top era-row' }, sel, h('span', { class: 'head-tools' }, listBtn)),
      h('div', { class: 'prog' }, h('div', { class: 'prog-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(ALL.length), 'aria-valuenow': String(seen), 'aria-label': 'Okunan olaylar' }, h('i', { style: `width:${Math.round((100 * seen) / ALL.length)}%` })), h('span', { class: 'prog-n' }, `${k + 1}/${ALL.length} · ${seen} okundu`)),
    );

    W.barTitle.textContent = era.title;
    W.board(null, h('div', { class: 'note' }, h('h2', { class: 'note-t' }, era.span), h('p', { class: 'note-goal' }, era.blurb), eraList(era.id, show)));

    const links = (ev.lessons ?? []).filter(isAvailable).slice(0, 2);
    clear(
      W.body,
      h('p', { class: 'h-when' }, ev.when),
      [ev.who, ev.where].filter(Boolean).length ? h('p', { class: 'h-meta' }, [ev.who, ev.where].filter(Boolean).join(' · ')) : null,
      h('h1', { class: 'h-title' }, ev.title),
      text(ev.text, 'lead'),
      h('div', { class: 'use' }, h('span', { class: 'hint-l' }, 'Bugün nerede?'), text(ev.use)),
      links.length ? h('p', { class: 'h-links' }, ...links.map((id) => h('a', { class: 'btn small', href: `#/ogren/${id}` }, `Ders: ${where(id)!.lesson.title}`))) : null,
    );
    const prevBtn = h('button', { class: 'btn ghost', type: 'button', disabled: k === 0, onclick: () => show(k - 1) }, 'Önceki');
    const nextBtn = h('button', { class: 'btn primary', type: 'button', disabled: k === ALL.length - 1, onclick: () => show(k + 1) }, k === ALL.length - 1 ? 'Son olay' : ALL[k + 1].era !== ev.era ? 'Sonraki dönem' : 'Sonraki');
    clear(W.actions, prevBtn, nextBtn);
    keys = (e) => {
      if ((e.key === 'ArrowRight' || e.key === 'Enter') && !nextBtn.disabled) return nextBtn.click(), true;
      if (e.key === 'ArrowLeft' && !prevBtn.disabled) return prevBtn.click(), true;
      return false;
    };
    W.body.scrollTop = 0;
    W.fit();
    app.refresh();
  }

  queueMicrotask(draw);
  return { el: W.root, title: 'Matematiğin tarihi', destroy: W.destroy, key: (e) => keys(e) };
}
