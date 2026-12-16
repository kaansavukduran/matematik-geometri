// Small helpers to build SVG text. Every label goes through esc(), so content text is never markup.
import type { Tone } from '../content/types';

export const esc = (s: string | number) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** the colour of a role; the values are in style.css */
export const col = (t: Tone | undefined, d: Tone = 'fg') => `var(--tone-${t ?? d})`;

export const r2 = (x: number) => Math.round(x * 100) / 100;

let uid = 0;
/** an id for clip paths and masks that is different in every drawing */
export const nextId = (p: string) => `${p}${++uid}`;

export function svg(w: number, h: number, body: string, label = ''): string {
  return `<svg class="viz-svg" viewBox="0 0 ${r2(w)} ${r2(h)}" style="aspect-ratio:${r2(w)}/${r2(h)};--w:${r2(w)};--h:${r2(h)}" preserveAspectRatio="xMidYMid meet" role="img"${label ? ` aria-label="${esc(label)}"` : ' aria-hidden="true"'}>${body}</svg>`;
}

export interface TextOpt {
  anchor?: 'start' | 'middle' | 'end';
  size?: number;
  tone?: Tone;
  bold?: boolean;
  /** a dark outline behind the letters, so that a label on a line stays readable */
  halo?: boolean;
}

export function text(x: number, y: number, s: string | number, o: TextOpt = {}): string {
  const a = `x="${r2(x)}" y="${r2(y)}" text-anchor="${o.anchor ?? 'middle'}" font-size="${o.size ?? 13}"${o.bold ? ' font-weight="700"' : ''} fill="${col(o.tone)}"`;
  return `<text ${a}${o.halo ? ' class="halo"' : ''}>${esc(s)}</text>`;
}

export interface LineOpt {
  tone?: Tone;
  w?: number;
  dash?: boolean;
  cap?: 'round' | 'butt';
  op?: number;
}

export function line(x1: number, y1: number, x2: number, y2: number, o: LineOpt = {}): string {
  return `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${col(o.tone)}" stroke-width="${o.w ?? 1.6}"${o.dash ? ' stroke-dasharray="5 4"' : ''} stroke-linecap="${o.cap ?? 'round'}"${o.op !== undefined ? ` opacity="${o.op}"` : ''}/>`;
}

export function circle(cx: number, cy: number, r: number, o: { tone?: Tone; fill?: string; w?: number; dash?: boolean; op?: number } = {}): string {
  return `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(r)}" fill="${o.fill ?? 'none'}" stroke="${col(o.tone)}" stroke-width="${o.w ?? 1.6}"${o.dash ? ' stroke-dasharray="5 4"' : ''}${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''}/>`;
}

export function rect(x: number, y: number, w: number, h: number, o: { tone?: Tone; fill?: string; w?: number; rx?: number; op?: number; dash?: boolean } = {}): string {
  return `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${o.rx ?? 0}" fill="${o.fill ?? 'none'}" stroke="${col(o.tone)}" stroke-width="${o.w ?? 1.4}"${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''}${o.dash ? ' stroke-dasharray="5 4"' : ''}/>`;
}

export function path(d: string, o: { tone?: Tone; fill?: string; w?: number; dash?: boolean; op?: number; join?: boolean } = {}): string {
  return `<path d="${d}" fill="${o.fill ?? 'none'}" stroke="${col(o.tone)}" stroke-width="${o.w ?? 1.6}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ' stroke-dasharray="5 4"' : ''}${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''}/>`;
}

/** an arrow head at (x, y) that points in the direction `ang` (radians, screen coordinates) */
export function arrowHead(x: number, y: number, ang: number, tone?: Tone, size = 7): string {
  const a1 = ang + Math.PI - 0.42;
  const a2 = ang + Math.PI + 0.42;
  return `<path d="M${r2(x + size * Math.cos(a1))} ${r2(y + size * Math.sin(a1))}L${r2(x)} ${r2(y)}L${r2(x + size * Math.cos(a2))} ${r2(y + size * Math.sin(a2))}" fill="none" stroke="${col(tone)}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** numbers on axes: a decimal comma and a real minus sign */
export function num(x: number): string {
  const r = Math.round(x * 1000) / 1000;
  const [i, d] = String(Math.abs(r)).split('.');
  // 10 000 and up: a narrow space between groups of three digits (Turkish writing)
  const g = i.length > 4 ? i.replace(/\B(?=(\d{3})+$)/g, '\u202f') : i;
  return (r < 0 ? '−' : '') + g + (d ? ',' + d : '');
}

/** the x of a centred label that stays inside 0..W (a long number at the end of a line is not cut) */
export function inside(x: number, label: string, W: number, size = 12): number {
  const half = label.length * size * 0.29;
  return Math.min(W - 2 - half, Math.max(2 + half, x));
}

/** a "nice" distance between axis numbers so that about `want` numbers fit in `span` */
export function niceStep(span: number, want = 8): number {
  const raw = span / want;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const f = raw / pow;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow;
}

/** A slider value with its unit: a word unit (cm, TL, kişi) gets a no-break space; °, %, ² stay attached. */
export const withUnit = (x: number, unit = ''): string => `${num(x)}${/^\p{L}/u.test(unit) ? '\u00a0' : ''}${unit}`;
