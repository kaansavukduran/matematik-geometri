// Drawings for the first stages: number line, fraction strips, base-ten blocks, counters, squared paper, ruler, clock, balance.
import type { ArrayViz, Balance, Blocks, Clock, Dots, FracViz, GridViz, NumLine, Ruler, Tone } from '../content/types';
import { arrowHead, circle, col, inside, line, num, path, r2, rect, svg, text } from './svg';

const GROUP_TONES: Tone[] = ['acc', 'info', 'ok', 'vio'];

export function numline(v: NumLine): string {
  const W = 340;
  const pad = 22;
  const span = v.max - v.min || 1;
  const step = v.step ?? 1;
  const X = (x: number) => pad + ((x - v.min) / span) * (W - 2 * pad);
  const hasJumps = !!v.jumps?.length;
  const hasMarkLabels = v.marks?.some((m) => m.label);
  const top = hasJumps ? 46 : hasMarkLabels ? 26 : 14;
  const y = top;
  const H = y + 34;
  let s = '';
  // the line with arrows at both ends
  s += line(6, y, W - 6, y, { tone: 'dim', w: 1.6 });
  s += arrowHead(6, y, Math.PI, 'dim', 6) + arrowHead(W - 6, y, 0, 'dim', 6);
  const count = Math.round(span / step);
  const every = v.labelEvery ?? Math.max(1, Math.ceil(count / 11));
  const tt = new Map((v.tickText ?? []).map((t) => [r2(t.x), t.s] as const));
  if (count <= 60)
    for (let i = 0; i <= count; i++) {
      const xv = v.min + i * step;
      const big = i % every === 0;
      s += line(X(xv), y - (big ? 6 : 3.5), X(xv), y + (big ? 6 : 3.5), { tone: big ? 'fg' : 'dim', w: big ? 1.4 : 1 });
      if (big && !tt.has(r2(xv))) s += text(inside(X(xv), num(xv), W), y + 22, num(xv), { size: 12, tone: 'fg' });
    }
  else {
    const st = (span / 10) | 0 || 1;
    for (let xv = v.min; xv <= v.max; xv += st) {
      s += line(X(xv), y - 6, X(xv), y + 6, { w: 1.4 });
      if (!tt.has(r2(xv))) s += text(inside(X(xv), num(xv), W), y + 22, num(xv), { size: 12 });
    }
  }
  for (const [xv, t] of tt) s += text(inside(X(xv), t, W), y + 22, t, { size: 12, tone: 'fg', bold: true });
  for (const g of v.ranges ?? []) {
    const a = g.from === undefined ? 8 : X(g.from);
    const b = g.to === undefined ? W - 8 : X(g.to);
    s += line(a, y, b, y, { tone: g.tone ?? 'acc', w: 5, cap: 'butt' });
    if (g.from === undefined) s += arrowHead(8, y, Math.PI, g.tone ?? 'acc', 8);
    else s += circle(a, y, 5, { tone: g.tone ?? 'acc', fill: g.openFrom ? 'var(--board)' : col(g.tone ?? 'acc'), w: 2 });
    if (g.to === undefined) s += arrowHead(W - 8, y, 0, g.tone ?? 'acc', 8);
    else s += circle(b, y, 5, { tone: g.tone ?? 'acc', fill: g.openTo ? 'var(--board)' : col(g.tone ?? 'acc'), w: 2 });
  }
  for (const j of v.jumps ?? []) {
    const a = X(j.from);
    const b = X(j.to);
    const mid = (a + b) / 2;
    const lift = Math.min(30, 12 + Math.abs(b - a) * 0.28);
    s += path(`M${r2(a)} ${y - 7}Q${r2(mid)} ${r2(y - 7 - lift * 1.5)} ${r2(b)} ${y - 7}`, { tone: j.tone ?? 'acc', w: 1.8 });
    const ang = Math.atan2(lift * 1.5, (b - a) / 2);
    s += arrowHead(b, y - 7, b > a ? ang : Math.PI - ang, j.tone ?? 'acc', 6);
    if (j.label) s += text(mid, y - 12 - lift * 0.78, j.label, { size: 12, tone: j.tone ?? 'acc', bold: true });
  }
  // a mark on an open end of a range stays hollow: a filled dot there would say "included"
  const openAt = (x: number) => (v.ranges ?? []).some((g) => (g.openFrom && g.from === x) || (g.openTo && g.to === x));
  for (const mk of v.marks ?? []) {
    s += circle(X(mk.x), y, 5, { tone: mk.tone ?? 'acc', fill: openAt(mk.x) ? 'var(--board)' : col(mk.tone ?? 'acc'), w: 2 });
    if (mk.label) s += text(inside(X(mk.x), mk.label, W, 12.5), y - 11, mk.label, { size: 12.5, tone: mk.tone ?? 'acc', bold: true, halo: true });
  }
  return svg(W, H, s, `Sayı doğrusu: ${num(v.min)} ile ${num(v.max)} arası`);
}

export function frac(v: FracViz): string {
  const W = 340;
  const pie = v.shape === 'pie';
  let s = '';
  let y = 8;
  if (pie) {
    // every fraction: one or more circles in a row
    const R = 34;
    for (const it of v.items) {
      const wholes = Math.max(1, Math.ceil(it.n / it.d));
      const label = it.label ?? `${it.n}/${it.d}`;
      for (let w = 0; w < wholes; w++) {
        const cx = 20 + R + w * (2 * R + 12);
        const cy = y + R;
        const filled = Math.min(it.d, Math.max(0, it.n - w * it.d));
        for (let k = 0; k < it.d; k++) {
          const a0 = -Math.PI / 2 + (k / it.d) * 2 * Math.PI;
          const a1 = -Math.PI / 2 + ((k + 1) / it.d) * 2 * Math.PI;
          const d =
            it.d === 1
              ? `M${cx - R} ${cy}A${R} ${R} 0 1 1 ${cx + R} ${cy}A${R} ${R} 0 1 1 ${cx - R} ${cy}Z`
              : `M${cx} ${cy}L${r2(cx + R * Math.cos(a0))} ${r2(cy + R * Math.sin(a0))}A${R} ${R} 0 0 1 ${r2(cx + R * Math.cos(a1))} ${r2(cy + R * Math.sin(a1))}Z`;
          s += path(d, { tone: 'fg', w: 1.2, fill: k < filled ? col(it.tone ?? 'acc') : 'none', op: 0.85 });
        }
      }
      s += text(20 + wholes * (2 * R + 12) + 6, y + R + 5, label, { anchor: 'start', size: 15, bold: true });
      y += 2 * R + 12;
    }
    return svg(W, y, s, 'Kesir modeli');
  }
  // the bar is shorter when a label is long ("doğru %90"), so that the label is not cut
  const longest = Math.max(...v.items.map((it) => (it.label ?? `${it.n}/${it.d}`).length));
  const bw = Math.max(150, Math.min(250, W - 26 - longest * 9));
  const bh = 30;
  for (const it of v.items) {
    const wholes = Math.max(1, Math.ceil(it.n / it.d));
    const gap = 6;
    const each = (bw - gap * (wholes - 1)) / wholes;
    for (let w = 0; w < wholes; w++) {
      const x0 = 10 + w * (each + gap);
      const filled = Math.min(it.d, Math.max(0, it.n - w * it.d));
      const cw = each / it.d;
      if (cw >= 5)
        for (let k = 0; k < it.d; k++) s += rect(x0 + k * cw, y, cw, bh, { tone: 'fg', w: 1.2, fill: k < filled ? col(it.tone ?? 'acc') : 'none', op: 0.85 });
      else {
        // many thin parts (d = 100): one filled block, thin lines, and a stronger line every tenth part
        if (filled > 0) s += rect(x0, y, filled * cw, bh, { tone: 'fg', w: 0, fill: col(it.tone ?? 'acc'), op: 0.85 });
        for (let k = 1; k < it.d; k++) s += line(x0 + k * cw, y, x0 + k * cw, y + bh, { tone: k % 10 === 0 ? 'fg' : 'dim', w: k % 10 === 0 ? 1.2 : 0.4 });
        s += rect(x0, y, each, bh, { tone: 'fg', w: 1.2, fill: 'none' });
      }
    }
    s += text(10 + bw + 8, y + bh / 2 + 5, it.label ?? `${it.n}/${it.d}`, { anchor: 'start', size: 15, bold: true });
    y += bh + 12;
  }
  return svg(W, y - 4, s, 'Kesir modeli');
}

export function blocks(v: Blocks): string {
  const n = Math.max(0, Math.min(1999, Math.round(v.n)));
  const th = Math.floor(n / 1000);
  const h = Math.floor((n % 1000) / 100);
  const t = Math.floor((n % 100) / 10);
  const o = n % 10;
  const u = 5; // one unit cube
  let s = '';
  let x = 0;
  const top = 8;
  const hundred = (x0: number, tone: Tone) => {
    let g = rect(x0, top, 10 * u, 10 * u, { tone, fill: col(tone), op: 0.3, w: 1.2 });
    for (let i = 1; i < 10; i++) g += line(x0 + i * u, top, x0 + i * u, top + 10 * u, { tone, w: 0.5, op: 0.7 }) + line(x0, top + i * u, x0 + 10 * u, top + i * u, { tone, w: 0.5, op: 0.7 });
    return g;
  };
  const parts: string[] = [];
  if (th) {
    // a thousand: ten hundreds drawn as a thick stack
    s += hundred(x + 6, 'vio') + hundred(x + 3, 'vio') + hundred(x, 'vio');
    x += 10 * u + 18;
    parts.push(`${th} binlik`);
  }
  if (h) {
    for (let i = 0; i < h; i++) {
      s += hundred(x, 'info');
      x += 10 * u + 5;
    }
    x += 7;
    parts.push(`${h} yüzlük`);
  }
  if (t) {
    for (let i = 0; i < t; i++) {
      s += rect(x, top, u, 10 * u, { tone: 'ok', fill: col('ok'), op: 0.35, w: 1.2 });
      for (let k = 1; k < 10; k++) s += line(x, top + k * u, x + u, top + k * u, { tone: 'ok', w: 0.5, op: 0.7 });
      x += u + 4;
    }
    x += 8;
    parts.push(`${t} onluk`);
  }
  if (o || n === 0) {
    for (let i = 0; i < o; i++) s += rect(x + (i % 2) * (u + 3), top + 9 * u - Math.floor(i / 2) * (u + 3), u, u, { tone: 'acc', fill: col('acc'), op: 0.5, w: 1.2 });
    x += 2 * (u + 3);
    parts.push(`${o} birlik`);
  }
  // the drawing is centred; the caption is one line, so the parts never overlap
  const used = Math.max(x, 1);
  const W = Math.max(used + 16, 200);
  const body = `<g transform="translate(${r2((W - used) / 2)} 0)">${s}</g>`;
  if (v.hideCount) return svg(W, top + 10 * u + 8, body, 'Onluk taban blokları');
  const caption = text(W / 2, top + 10 * u + 19, parts.join(' + '), { size: 11.5, tone: 'dim' });
  return svg(W, top + 10 * u + 28, body + caption, `Onluk taban blokları: ${n}`);
}

export function dots(v: Dots): string {
  const per = v.perRow ?? 5;
  const R = 8;
  const sp = 21;
  const total = v.groups.reduce((a, b) => a + b, 0);
  const strikeFrom = total - (v.strike ?? 0);
  let x = 12;
  let s = '';
  let seen = 0;
  let maxRows = 1;
  const labelAt: [number, string][] = [];
  v.groups.forEach((g, gi) => {
    const cols = Math.min(per, Math.max(g, 1));
    const rows = Math.max(1, Math.ceil(g / per));
    maxRows = Math.max(maxRows, rows);
    for (let i = 0; i < g; i++) {
      const cx = x + R + (i % per) * sp;
      const cy = 12 + R + Math.floor(i / per) * sp;
      const struck = seen >= strikeFrom;
      const tone = v.tones?.[gi] ?? GROUP_TONES[gi % GROUP_TONES.length];
      s += circle(cx, cy, R, { tone: struck ? 'dim' : tone, fill: struck ? 'none' : col(tone), op: 0.85, w: 1.4 });
      if (struck) s += line(cx - R, cy - R, cx + R, cy + R, { tone: 'err', w: 2 }) + line(cx - R, cy + R, cx + R, cy - R, { tone: 'err', w: 2 });
      seen++;
    }
    const w = cols * sp - (sp - 2 * R);
    if (v.labels?.[gi]) labelAt.push([x + w / 2, v.labels[gi]]);
    x += w + 22;
  });
  const bottom = 12 + maxRows * sp;
  for (const [cx, label] of labelAt) s += text(cx, bottom + 14, label, { size: 12.5, tone: 'fg', bold: true });
  return svg(Math.max(x - 10, 120), bottom + (labelAt.length ? 22 : 4), s, `Sayma pulları: ${v.groups.join(' ve ')}`);
}

export function array(v: ArrayViz): string {
  const rows = Math.min(v.rows, 12);
  const cols = Math.min(v.cols, 14);
  const sp = Math.min(24, 300 / cols);
  const R = sp * 0.36;
  let s = '';
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const tone: Tone = v.markRows !== undefined && i < v.markRows ? 'info' : 'acc';
      s += circle(14 + sp / 2 + j * sp, 10 + sp / 2 + i * sp, R, { tone, fill: col(tone), op: 0.85, w: 1.2 });
    }
  const W = 28 + cols * sp;
  if (v.hideCount) return svg(W, 10 + rows * sp + 8, s, 'Satır ve sütunlara dizilmiş pullar');
  s += text(14 + (cols * sp) / 2, 10 + rows * sp + 16, `${rows} satır × ${cols} sütun`, { size: 12, tone: 'dim' });
  return svg(W, 10 + rows * sp + 24, s, `${rows} satır ve ${cols} sütun pul`);
}

export function grid(v: GridViz): string {
  const c = Math.min(30, 310 / v.w, 210 / v.h);
  // a small grid sits in a wider picture, so that its texts keep their size on the board and the note is not cut
  const inner = v.w * c + 16;
  const W = Math.max(inner, 220, v.note ? v.note.length * 7 + 16 : 0);
  const H = v.h * c + 16 + (v.note ? 20 : 0);
  let s = '';
  const X = (x: number) => (W - inner) / 2 + 8 + x * c;
  const Y = (y: number) => 8 + (v.h - y) * c;
  for (const [x, y, tone] of v.cells ?? []) s += rect(X(x), Y(y + 1), c, c, { tone: tone ?? 'acc', fill: col(tone ?? 'acc'), op: 0.55, w: 0 });
  for (const q of v.rects ?? []) {
    s += rect(X(q.x), Y(q.y + q.h), q.w * c, q.h * c, { tone: q.tone ?? 'acc', fill: col(q.tone ?? 'acc'), op: 0.38, w: 2 });
  }
  for (let i = 0; i <= v.w; i++) s += line(X(i), Y(0), X(i), Y(v.h), { tone: 'dim', w: 0.7, op: 0.8 });
  for (let j = 0; j <= v.h; j++) s += line(X(0), Y(j), X(v.w), Y(j), { tone: 'dim', w: 0.7, op: 0.8 });
  for (const q of v.rects ?? []) if (q.label) s += text(X(q.x + q.w / 2), Y(q.y + q.h / 2) + 5, q.label, { size: 13, bold: true, halo: true });
  if (v.note) s += text(W / 2, H - 5, v.note, { size: 12, tone: 'dim' });
  return svg(W, H, s, 'Kareli kâğıt');
}

export function ruler(v: Ruler): string {
  const W = 340;
  const pad = 18;
  const u = (W - 2 * pad) / v.max;
  const from = v.from ?? 0;
  let s = '';
  // the object
  s += rect(pad + from * u, 8, (v.to - from) * u, 16, { tone: 'acc', fill: col('acc'), op: 0.6, rx: 3, w: 1.4 });
  s += line(pad + from * u, 24, pad + from * u, 36, { tone: 'acc', dash: true, w: 1 }) + line(pad + v.to * u, 24, pad + v.to * u, 36, { tone: 'acc', dash: true, w: 1 });
  // the ruler
  s += rect(pad - 8, 36, W - 2 * pad + 16, 34, { tone: 'warn', fill: col('warn'), op: 0.16, rx: 4, w: 1.2 });
  const every = v.max > 20 ? 5 : 1;
  for (let i = 0; i <= v.max; i++) {
    const big = i % every === 0;
    s += line(pad + i * u, 36, pad + i * u, big ? 48 : 43, { tone: 'fg', w: big ? 1.3 : 0.8 });
    if (big) s += text(pad + i * u, 62, i, { size: 11 });
  }
  if (v.unit) s += text(W - pad + 8, 30, v.unit, { size: 10.5, tone: 'dim', anchor: 'end' });
  return svg(W, 76, s, `Cetvel: ${from} ile ${v.to} arası`);
}

export function clock(v: Clock): string {
  const R = 62;
  const cx = 75;
  const cy = 72;
  let s = circle(cx, cy, R, { tone: 'fg', w: 2.2 });
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * 2 * Math.PI - Math.PI / 2;
    const r0 = i % 5 === 0 ? R - 7 : R - 3.5;
    s += line(cx + r0 * Math.cos(a), cy + r0 * Math.sin(a), cx + R * Math.cos(a), cy + R * Math.sin(a), { tone: i % 5 === 0 ? 'fg' : 'dim', w: i % 5 === 0 ? 1.5 : 0.8 });
  }
  for (let hr = 1; hr <= 12; hr++) {
    const a = (hr / 12) * 2 * Math.PI - Math.PI / 2;
    s += text(cx + (R - 17) * Math.cos(a), cy + (R - 17) * Math.sin(a) + 4.5, hr, { size: 12.5, bold: true });
  }
  const ma = (v.m / 60) * 2 * Math.PI - Math.PI / 2;
  const ha = (((v.h % 12) + v.m / 60) / 12) * 2 * Math.PI - Math.PI / 2;
  s += line(cx, cy, cx + (R - 30) * Math.cos(ha), cy + (R - 30) * Math.sin(ha), { tone: 'acc', w: 4.5 });
  s += line(cx, cy, cx + (R - 12) * Math.cos(ma), cy + (R - 12) * Math.sin(ma), { tone: 'info', w: 3 });
  s += circle(cx, cy, 3.5, { tone: 'fg', fill: col('fg') });
  s += text(150, 62, 'kısa kol: saat', { anchor: 'start', size: 11.5, tone: 'acc' });
  s += text(150, 82, 'uzun kol: dakika', { anchor: 'start', size: 11.5, tone: 'info' });
  return svg(250, 144, s, `Saat ${v.h}:${String(v.m).padStart(2, '0')}`);
}

export function balance(v: Balance): string {
  // a pan as wide as its label; the drawing grows so that a long label ("4 kg + 500 g") is not cut off
  const panW = (label: string) => Math.max(64, label.length * (label.length > 9 ? 8 : 9) + 24);
  const W = Math.max(300, Math.ceil(2 * (100 + Math.max(panW(v.left), panW(v.right)) / 2) + 8));
  const tilt = (v.tilt ?? 0) * 7;
  const cx = W / 2;
  const by = 46;
  const arm = 100;
  const rad = (tilt * Math.PI) / 180;
  const lx = cx - arm * Math.cos(rad);
  const rx = cx + arm * Math.cos(rad);
  const ry = by + arm * Math.sin(rad);
  const lyy = by - arm * Math.sin(rad);
  let s = '';
  // stand
  s += path(`M${cx - 26} 132L${cx} ${by}L${cx + 26} 132Z`, { tone: 'dim', fill: col('dim'), op: 0.25 });
  s += line(cx - 46, 132, cx + 46, 132, { tone: 'dim', w: 3 });
  // beam
  s += line(lx, lyy, rx, ry, { tone: 'fg', w: 3 });
  s += circle(cx, by, 4.5, { tone: 'fg', fill: col('fg') });
  const pan = (x: number, y: number, label: string, tone: Tone) => {
    const w = panW(label);
    let g = line(x, y, x - w / 2 + 6, y + 36, { tone: 'dim', w: 1 }) + line(x, y, x + w / 2 - 6, y + 36, { tone: 'dim', w: 1 });
    g += path(`M${r2(x - w / 2)} ${r2(y + 36)}Q${r2(x)} ${r2(y + 58)} ${r2(x + w / 2)} ${r2(y + 36)}Z`, { tone, fill: col(tone), op: 0.3, w: 1.6 });
    g += text(x, y + 31, label, { size: label.length > 9 ? 13.5 : 15, bold: true, halo: true });
    return g;
  };
  s += pan(lx, lyy, v.left, 'info') + pan(rx, ry, v.right, 'acc');
  return svg(W, 140, s, `Terazi: sol kefe ${v.left}, sağ kefe ${v.right}`);
}
