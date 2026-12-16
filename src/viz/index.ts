// A visual description → a DOM element for the board.
import type { Dyn, Visual } from '../content/types';
import { math, md, mdInline } from '../core/md';
import { array, balance, blocks, clock, dots, frac, grid, numline, ruler } from './basic';
import { geo } from './geo';
import { solid, tree, venn } from './misc';
import { chart, plot, ucircle } from './plot';

/** the SVG (or HTML) text of a visual without a slider */
export function vizHtml(v: Exclude<Visual, Dyn>): string {
  switch (v.t) {
    case 'numline':
      return numline(v);
    case 'frac':
      return frac(v);
    case 'blocks':
      return blocks(v);
    case 'dots':
      return dots(v);
    case 'array':
      return array(v);
    case 'grid':
      return grid(v);
    case 'ruler':
      return ruler(v);
    case 'clock':
      return clock(v);
    case 'balance':
      return balance(v);
    case 'geo':
      return geo(v);
    case 'plot':
      return plot(v);
    case 'chart':
      return chart(v);
    case 'ucircle':
      return ucircle(v);
    case 'venn':
      return venn(v);
    case 'solid':
      return solid(v);
    case 'tree':
      return tree(v);
    case 'table': {
      const head = v.head ? `<thead><tr>${v.head.map((c) => `<th>${mdInline(c)}</th>`).join('')}</tr></thead>` : '';
      const body = v.rows.map((r) => `<tr>${r.map((c) => `<td>${mdInline(c)}</td>`).join('')}</tr>`).join('');
      return `<table class="viz-table">${head}<tbody>${body}</tbody></table>`;
    }
    case 'formula':
      return `<div class="viz-formula">${math(v.tex, true)}${v.note ? `<div class="viz-note">${md(v.note)}</div>` : ''}</div>`;
  }
}

/** Builds the element. A `dyn` visual gets a native range slider; the drawing changes while the learner moves it. */
export function renderViz(v: Visual): HTMLElement {
  const box = document.createElement('div');
  box.className = `viz viz-${v.t}`;
  if (v.t !== 'dyn') {
    box.innerHTML = safe(() => vizHtml(v));
    return box;
  }
  const pic = document.createElement('div');
  pic.className = 'viz-pic';
  const cap = document.createElement('div');
  cap.className = 'viz-cap';
  cap.setAttribute('aria-live', 'polite');
  const label = document.createElement('label');
  label.className = 'viz-slider';
  const name = document.createElement('span');
  const out = document.createElement('output');
  const range = document.createElement('input');
  range.type = 'range';
  range.min = String(v.param.min);
  range.max = String(v.param.max);
  range.step = String(v.param.step ?? 1);
  range.value = String(v.param.value);
  name.textContent = v.param.label;
  label.append(name, range, out);
  const draw = () => {
    const x = Number(range.value);
    const shown = `${String(x).replace('.', ',').replace('-', '−')}${v.param.unit ?? ''}`;
    out.textContent = shown;
    range.setAttribute('aria-valuetext', shown);
    pic.innerHTML = safe(() => vizHtml(v.view(x)));
    cap.innerHTML = v.caption ? safe(() => md(v.caption!(x))) : '';
    cap.hidden = !v.caption;
  };
  range.addEventListener('input', draw);
  draw();
  box.append(pic, cap, label);
  if (v.play) {
    // the animation: the value walks from min to max in about 5 seconds; a press on the slider stops it
    const step = v.param.step ?? 1;
    const count = Math.max(1, Math.round((v.param.max - v.param.min) / step));
    const every = Math.min(700, Math.max(50, 5000 / count));
    const jump = Math.max(1, Math.ceil(count / (5000 / every)));
    let timer = 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'viz-play';
    const set = (on: boolean) => {
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-label', on ? 'Durdur' : 'Oynat');
      btn.title = on ? 'Durdur' : 'Oynat';
    };
    const stop = () => {
      clearInterval(timer);
      timer = 0;
      set(false);
    };
    btn.addEventListener('click', () => {
      if (timer) return stop();
      if (Number(range.value) >= v.param.max) range.value = String(v.param.min);
      set(true);
      draw();
      timer = window.setInterval(() => {
        // the board was replaced: the animation ends
        if (!box.isConnected) return stop();
        const next = Math.min(v.param.max, Number(range.value) + jump * step);
        range.value = String(next);
        draw();
        if (next >= v.param.max) stop();
      }, every);
    });
    range.addEventListener('pointerdown', stop);
    range.addEventListener('keydown', stop);
    set(false);
    label.prepend(btn);
  }
  return box;
}

/** problems of the last render calls (the content check reads this) */
export const vizErrors: string[] = [];

function safe(f: () => string): string {
  try {
    return f();
  } catch (e) {
    vizErrors.push((e as Error).message);
    return '<p class="viz-err">Çizim gösterilemedi.</p>';
  }
}
