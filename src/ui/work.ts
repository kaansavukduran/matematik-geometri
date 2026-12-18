// The work screen that Öğren, Pratik, Tekrar, Test and Tarih share:
// head · board (the drawing) · body (text and answers) · actions.
// Wide screen: the text is on the left, the board on the right. Phone: one column, nothing scrolls.
import type { Visual } from '../content/types';
import { renderViz } from '../viz';
import { dialog } from './app';
import { clear, h, narrow } from './dom';
import { attachScratch } from './scratch';

export interface Work {
  root: HTMLElement;
  head: HTMLElement;
  body: HTMLElement;
  actions: HTMLElement;
  /** the strip above the drawing: a title on the left, buttons on the right */
  barTitle: HTMLElement;
  barTools: HTMLElement;
  /** Shows a drawing on the board. Without a drawing the board shows `fallback` on a wide screen and is hidden on a phone. */
  board(v: Visual | null | undefined, fallback?: HTMLElement | null): void;
  /** makes the text smaller when it does not fit; call after the body changes */
  fit(): void;
  /** brings the last thing in the body into view (a new solution line) */
  reveal(): void;
  destroy(): void;
}

export function work(theme: string): Work {
  const head = h('header', { class: 'p-head' });
  const body = h('div', { class: 'p-body', tabindex: '-1' });
  const actions = h('div', { class: 'p-actions' });
  const barTitle = h('span', { class: 'board-title' });
  const barTools = h('span', { class: 'board-tools' });
  const pane = h('div', { class: 'board-body' });
  const scratchBtn = h('button', { class: 'btn ghost small scratch-toggle', type: 'button', 'aria-pressed': 'false', title: 'Tahta üzerine karalama yap' }, 'Karala');
  const boardEl = h('div', { class: 'board' }, h('div', { class: 'board-bar' }, barTitle, h('span', { class: 'board-right' }, barTools, scratchBtn)), pane);
  let shown: Visual | null = null;
  // phone: the drawing is small, so a button opens it large
  const zoom = h('button', { class: 'zoom-btn', type: 'button', 'aria-label': 'Çizimi büyüt', onclick: () => shown && dialog('Çizim', h('div', { class: 'zoom-box' }, renderViz(shown))) }, h('span', { class: 'ico ico-zoom', 'aria-hidden': 'true' }));
  const stage = h('section', { class: 'stage', 'aria-label': 'Tahta' }, boardEl, zoom);
  const scratch = attachScratch(stage);
  const syncScratch = () => {
    const on = scratch.isOpen();
    scratchBtn.classList.toggle('on', on);
    scratchBtn.setAttribute('aria-pressed', String(on));
  };
  scratchBtn.addEventListener('click', () => {
    scratch.toggle();
    syncScratch();
  });
  const root = h('div', { class: `work t-${theme}` }, head, stage, body, actions);

  const fit = () => {
    root.classList.remove('fit-1', 'fit-2');
    // a step's text is made smaller when it does not fit, or when it leaves the drawing too little room (phone)
    const cramped = () => shown !== null && stage.offsetHeight > 0 && stage.offsetHeight < 170 && root.offsetHeight > stage.offsetHeight * 3;
    for (const c of ['fit-1', 'fit-2']) {
      if (body.scrollHeight <= body.clientHeight + 1 && !cramped()) break;
      root.classList.add(c);
    }
    // a long display formula is made smaller until it fits the line (down to 60 %); only then may it scroll
    body.querySelectorAll<HTMLElement>('.tex-block').forEach((b) => {
      b.style.fontSize = '';
      const sw = b.scrollWidth;
      const cw = b.clientWidth;
      if (cw > 0 && sw > cw + 1) b.style.fontSize = `${Math.max(0.6, (cw - 2) / sw).toFixed(3)}em`;
    });
  };

  let raf = 0;
  const later = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(fit);
  };
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(later) : null;
  ro?.observe(root);
  void document.fonts?.ready.then(later);

  return {
    root,
    head,
    body,
    actions,
    barTitle,
    barTools,
    board(v, fallback = null) {
      clear(pane);
      shown = v ?? null;
      zoom.hidden = !v;
      pane.classList.toggle('is-note', !v);
      if (v) pane.append(renderViz(v));
      else if (fallback) pane.append(fallback);
      root.classList.toggle('no-viz', !v);
      root.classList.toggle('no-board', !v && !fallback);
    },
    fit,
    reveal() {
      fit();
      if (body.scrollHeight > body.clientHeight + 1) body.scrollTo({ top: body.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      scratch.destroy();
    },
  };
}

/** the usual head: a button that goes one level up, a title, a progress bar with a counter */
export function headRow(o: { crumb: string; onCrumb?: () => void; crumbLabel?: string; title: string; done: number; total: number; counter: string; tools?: (Node | null | false)[] }): HTMLElement[] {
  const pct = o.total > 0 ? Math.round((100 * o.done) / o.total) : 0;
  const crumb = o.onCrumb ? h('button', { class: 'crumb', type: 'button', onclick: o.onCrumb, 'aria-label': o.crumbLabel ?? o.crumb }, h('span', { class: 'crumb-arrow', 'aria-hidden': 'true' }, '‹'), h('span', { class: 'crumb-t' }, o.crumb)) : h('span', { class: 'crumb' }, h('span', { class: 'crumb-t' }, o.crumb));
  const tools = h('span', { class: 'head-tools' });
  for (const t of o.tools ?? []) if (t) tools.append(t);
  return [
    h('div', { class: 'head-top' }, crumb, tools),
    h('h1', { class: 'p-title' }, o.title),
    h('div', { class: 'prog' }, h('div', { class: 'prog-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(o.total), 'aria-valuenow': String(o.done), 'aria-label': 'İlerleme' }, h('i', { style: `width:${pct}%` })), h('span', { class: 'prog-n' }, o.counter)),
  ];
}

/** is the keypad on the screen the right way to type on this device? */
export const phone = narrow;
