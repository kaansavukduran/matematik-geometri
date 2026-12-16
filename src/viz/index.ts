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
      const body = v.rows.map((r) => `<tr>${r.map((c) => (typeof c === 'string' ? `<td>${mdInline(c)}</td>` : `<td class="td-${c.tone}">${mdInline(c.s)}</td>`)).join('')}</tr>`).join('');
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
    if (v.t === 'formula' || v.t === 'table') fitWidth(box);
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
  // the label may hold a formula: 'Sayı $n$'
  name.innerHTML = mdInline(v.param.label);
  label.append(name, range, out);
  const fit = fitWidth(pic);
  const draw = () => {
    const x = Number(range.value);
    const shown = `${String(x).replace('.', ',').replace('-', '−')}${v.param.unit ?? ''}`;
    out.textContent = shown;
    range.setAttribute('aria-valuetext', shown);
    const inner = v.view(x);
    pic.innerHTML = safe(() => vizHtml(inner));
    if (inner.t === 'formula' || inner.t === 'table') fit();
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

/** a formula or a table wider than the board gets a smaller font, so that no part is cut off */
function fitter(box: HTMLElement): () => void {
  return () => {
    const f = box.querySelector<HTMLElement>('.viz-formula, .viz-table');
    if (!f) return;
    const base = f.classList.contains('viz-table') ? 16 : 1.45;
    const unit = f.classList.contains('viz-table') ? 'px' : 'em';
    f.style.fontSize = '';
    const k = f.classList.contains('viz-table') ? f : f.querySelector<HTMLElement>('.katex-display > .katex, .katex');
    if (!k) return;
    const room = box.clientWidth - 8;
    const need = k.scrollWidth;
    let scale = room > 0 && need > room ? room / need : 1;
    // a tall table on the board also gets smaller to fit the board's height (the board does not scroll on a phone)
    const bb = f.classList.contains('viz-table') ? box.closest<HTMLElement>('.board-body') : null;
    if (bb) {
      if (!watched.has(bb) && typeof ResizeObserver !== 'undefined') {
        watched.add(bb);
        new ResizeObserver(() => bb.querySelectorAll<HTMLElement>('.viz, .viz-pic').forEach((b) => refits.get(b)?.())).observe(bb);
      }
      const cs = getComputedStyle(bb);
      const inner = bb.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      // the slider and its caption (a dyn view) also need room
      // (in a dyn view the picture box shrinks and the table overflows it, so count the caption and the slider, not the overflow)
      const outer = box.parentElement?.closest<HTMLElement>('.viz') ?? box;
      const rest = outer === box ? Math.max(0, outer.scrollHeight - f.offsetHeight) : Math.max(0, outer.offsetHeight - box.offsetHeight);
      const roomH = inner - rest - 4;
      if (roomH > 0 && f.offsetHeight > roomH) scale = Math.min(scale, roomH / f.offsetHeight);
    }
    if (scale < 1) f.style.fontSize = `${Math.max(base * 0.45, base * scale).toFixed(3)}${unit}`;
  };
}

const watched = new WeakSet<HTMLElement>();
const refits = new WeakMap<HTMLElement, () => void>();

function fitWidth(box: HTMLElement): () => void {
  const fit = fitter(box);
  refits.set(box, fit);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fit).observe(box);
  return fit;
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
