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
