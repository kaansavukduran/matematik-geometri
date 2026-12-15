// A tiny DOM builder: h('button', { class: 'btn', onclick: f }, 'Devam').
import { md, mdInline } from '../core/md';

type Child = Node | string | number | null | undefined | false;
type Attrs = Record<string, unknown>;

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'class') el.className = String(v);
    else if (k === 'html') el.innerHTML = String(v);
    else if (k === 'value') (el as unknown as HTMLInputElement).value = String(v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
  add(el, children);
  return el;
}

function add(el: Element, children: Child[]) {
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    el.append(typeof c === 'string' || typeof c === 'number' ? String(c) : c);
  }
}

export function clear(el: Element, ...children: Child[]) {
  el.replaceChildren();
  add(el, children);
}

/** lesson text (paragraphs, lists, formulas) as a block */
export const text = (src: string, cls = ''): HTMLDivElement => h('div', { class: `md ${cls}`.trim(), html: md(src) });

/** one line of lesson text inside another element */
export const line = (src: string, cls = ''): HTMLSpanElement => h('span', { class: `md ${cls}`.trim(), html: mdInline(src) });

/** does the device mainly use a finger? */
export const coarse = (): boolean => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/** is the layout the narrow (phone) one? keep in step with the 900px break in style.css */
export const narrow = (): boolean => typeof matchMedia === 'function' && matchMedia('(max-width: 900px)').matches;
