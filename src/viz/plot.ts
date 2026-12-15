// Coordinate plots, data charts and the unit circle.
import type { Chart, Plot, Tone, UnitCircle } from '../content/types';
import { arrowHead, circle, col, line, nextId, niceStep, num, path, r2, rect, svg, text } from './svg';

const FN_TONES: Tone[] = ['acc', 'info', 'ok', 'vio'];

export function plot(v: Plot): string {
  const W = 340;
  const H = 250;
  const pl = 26;
  const pr = 16;
  const pt = 14;
  const pb = 22;
  const [x0, x1] = v.x;
  const [y0, y1] = v.y;
  const X = (x: number) => pl + ((x - x0) / (x1 - x0)) * (W - pl - pr);
  const Y = (y: number) => pt + ((y1 - y) / (y1 - y0)) * (H - pt - pb);
  const tx = v.tick ?? niceStep(x1 - x0, 8);
  const ty = v.tick ?? niceStep(y1 - y0, 7);
  const clip = nextId('pc');
  let s = `<clipPath id="${clip}"><rect x="${r2(X(x0))}" y="${r2(Y(y1))}" width="${r2(X(x1) - X(x0))}" height="${r2(Y(y0) - Y(y1))}"/></clipPath>`;
  // grid
  for (let x = Math.ceil(x0 / tx) * tx; x <= x1 + 1e-9; x += tx) s += line(X(x), Y(y0), X(x), Y(y1), { tone: 'dim', w: 0.5, op: 0.4 });
  for (let y = Math.ceil(y0 / ty) * ty; y <= y1 + 1e-9; y += ty) s += line(X(x0), Y(y), X(x1), Y(y), { tone: 'dim', w: 0.5, op: 0.4 });
  // axes: at 0 when 0 is in the window, else at the edge
  const ax = Math.min(Math.max(0, y0), y1);
  const ay = Math.min(Math.max(0, x0), x1);
  s += line(X(x0), Y(ax), X(x1) + 8, Y(ax), { w: 1.3 }) + arrowHead(X(x1) + 8, Y(ax), 0, 'fg', 6);
  s += line(X(ay), Y(y0), X(ay), Y(y1) - 8, { w: 1.3 }) + arrowHead(X(ay), Y(y1) - 8, -Math.PI / 2, 'fg', 6);
  s += text(X(x1) + 10, Y(ax) - 7, v.xLabel ?? 'x', { size: 11, tone: 'dim', anchor: 'end' });
  s += text(X(ay) + 8, Y(y1) - 2, v.yLabel ?? 'y', { size: 11, tone: 'dim', anchor: 'start' });
  for (let x = Math.ceil(x0 / tx) * tx; x <= x1 + 1e-9; x += tx) {
    if (Math.abs(x) < 1e-9 && ay === 0 && x0 < 0) continue;
    s += line(X(x), Y(ax) - 3, X(x), Y(ax) + 3, { w: 1 }) + text(X(x), Y(ax) + 14, num(x), { size: 10, tone: 'dim' });
  }
  for (let y = Math.ceil(y0 / ty) * ty; y <= y1 + 1e-9; y += ty) {
    if (Math.abs(y) < 1e-9) continue;
    s += line(X(ay) - 3, Y(y), X(ay) + 3, Y(y), { w: 1 }) + text(X(ay) - 6, Y(y) + 3.5, num(y), { size: 10, tone: 'dim', anchor: 'end' });
  }
  // area under a graph
  if (v.area) {
    const { f, from, to } = v.area;
    const n = 80;
    let d = `M${r2(X(from))} ${r2(Y(0))}`;
    for (let i = 0; i <= n; i++) {
      const x = from + ((to - from) * i) / n;
      const y = f(x);
      d += `L${r2(X(x))} ${r2(Y(Number.isFinite(y) ? Math.min(Math.max(y, y0 - (y1 - y0)), y1 + (y1 - y0)) : 0))}`;
    }
    d += `L${r2(X(to))} ${r2(Y(0))}Z`;
    s += `<g clip-path="url(#${clip})">${path(d, { tone: v.area.tone ?? 'ok', fill: col(v.area.tone ?? 'ok'), op: 0.3, w: 0 })}</g>`;
  }
  for (const x of v.vlines ?? []) s += line(X(x), Y(y0), X(x), Y(y1), { tone: 'dim', dash: true, w: 1.2 });
  for (const y of v.hlines ?? []) s += line(X(x0), Y(y), X(x1), Y(y), { tone: 'dim', dash: true, w: 1.2 });
  // functions: a new path part after a point that is outside the window or not a number
  const legend: [string, Tone, boolean][] = [];
  (v.fns ?? []).forEach((fn, i) => {
    const tone = fn.tone ?? FN_TONES[i % FN_TONES.length];
    const a = Math.max(x0, fn.from ?? x0);
    const b = Math.min(x1, fn.to ?? x1);
    const n = 240;
    let d = '';
    let pen = false;
    let prevY = NaN;
    const span = y1 - y0;
    for (let k = 0; k <= n; k++) {
      const x = a + ((b - a) * k) / n;
      const y = fn.f(x);
      // the curve may leave the window: the clip rectangle cuts it at the edge
      const ok = Number.isFinite(y) && y >= y0 - span * 4 && y <= y1 + span * 4;
      // a jump from above the window to below it is a break (tan, 1/x)
      const jump = pen && ((y > y1 && prevY < y0) || (y < y0 && prevY > y1));
      if (!ok || jump) pen = false;
      if (ok) {
        d += `${pen ? 'L' : 'M'}${r2(X(x))} ${r2(Y(y))}`;
        pen = true;
      }
      prevY = y;
    }
    if (d) s += `<g clip-path="url(#${clip})">${path(d, { tone, w: 2.2, dash: fn.dash })}</g>`;
    if (fn.label) legend.push([fn.label, tone, !!fn.dash]);
  });
  for (const g of v.segs ?? []) {
    s += line(X(g.a[0]), Y(g.a[1]), X(g.b[0]), Y(g.b[1]), { tone: g.tone ?? 'info', dash: g.dash, w: 1.8 });
    if (g.label) s += text((X(g.a[0]) + X(g.b[0])) / 2 + 8, (Y(g.a[1]) + Y(g.b[1])) / 2 - 6, g.label, { size: 12, tone: g.tone ?? 'info', bold: true, halo: true });
  }
  for (const p of v.pts ?? []) {
    s += circle(X(p.x), Y(p.y), 4, { tone: p.tone ?? 'warn', fill: p.open ? 'var(--board)' : col(p.tone ?? 'warn'), w: 2 });
    if (p.label) s += text(X(p.x) + 7, Y(p.y) - 8, p.label, { size: 12, tone: p.tone ?? 'warn', bold: true, anchor: X(p.x) > W - 70 ? 'end' : 'start', halo: true });
  }
  legend.forEach(([label, tone, dash], i) => {
    const ly = pt + 6 + i * 16;
    s += line(pl + 8, ly, pl + 26, ly, { tone, w: 2.2, dash }) + text(pl + 31, ly + 4, label, { size: 11.5, tone, anchor: 'start', bold: true, halo: true });
  });
  return svg(W, H, s, 'Koordinat düzleminde grafik');
}

export function chart(v: Chart): string {
  const W = 340;
  const data = v.data;
  let s = '';
  const titleH = v.title ? 20 : 0;
  if (v.title) s += text(W / 2, 14, v.title, { size: 12.5, bold: true });
  if (v.kind === 'pie') {
    const total = data.reduce((a, d) => a + d.value, 0) || 1;
    const cx = 86;
    const cy = titleH + 84;
    const R = 72;
    let a = -Math.PI / 2;
    data.forEach((d, i) => {
      const tone = (['acc', 'info', 'ok', 'vio', 'warn', 'err', 'dim'] as Tone[])[i % 7];
      const da = (d.value / total) * 2 * Math.PI;
      const p0 = [cx + R * Math.cos(a), cy + R * Math.sin(a)];
      const p1 = [cx + R * Math.cos(a + da), cy + R * Math.sin(a + da)];
      const dd = data.length === 1 ? `M${cx - R} ${cy}A${R} ${R} 0 1 1 ${cx + R} ${cy}A${R} ${R} 0 1 1 ${cx - R} ${cy}Z` : `M${cx} ${cy}L${r2(p0[0])} ${r2(p0[1])}A${R} ${R} 0 ${da > Math.PI ? 1 : 0} 1 ${r2(p1[0])} ${r2(p1[1])}Z`;
      s += path(dd, { tone: 'fg', fill: col(tone), op: 0.8, w: 1 });
      const ly = titleH + 22 + i * 20;
      s += rect(176, ly - 10, 12, 12, { tone, fill: col(tone), op: 0.8, rx: 2, w: 0 });
      s += text(194, ly, `${d.label}: ${num(d.value)}${v.unit ? ' ' + v.unit : ''}`, { anchor: 'start', size: 12 });
      a += da;
    });
    return svg(W, Math.max(titleH + 168, titleH + 30 + data.length * 20), s, v.title ?? 'Daire grafiği');
  }
  const H = 210 + titleH;
  const pl = 34;
  const pb = 30;
  const top = titleH + 22;
  const maxV = Math.max(...data.map((d) => d.value), 1);
  const st = niceStep(maxV, 5);
  const yMax = Math.ceil(maxV / st) * st;
  const Y = (val: number) => top + (1 - val / yMax) * (H - top - pb);
  for (let y = 0; y <= yMax + 1e-9; y += st) {
    s += line(pl, Y(y), W - 8, Y(y), { tone: 'dim', w: 0.5, op: 0.5 });
    s += text(pl - 6, Y(y) + 3.5, num(y), { size: 10, tone: 'dim', anchor: 'end' });
  }
  s += line(pl, Y(0), W - 8, Y(0), { w: 1.3 }) + line(pl, top - 4, pl, Y(0), { w: 1.3 });
  const slot = (W - 8 - pl) / data.length;
  if (v.kind === 'bar') {
    data.forEach((d, i) => {
      const bw = Math.min(40, slot * 0.62);
      const x = pl + slot * i + (slot - bw) / 2;
      s += rect(x, Y(d.value), bw, Y(0) - Y(d.value), { tone: 'acc', fill: col('acc'), op: 0.75, rx: 2, w: 1.2 });
      s += text(x + bw / 2, Y(d.value) - 5, num(d.value), { size: 11, bold: true });
      s += text(x + bw / 2, H - 12, d.label, { size: data.length > 6 ? 9.5 : 11 });
    });
  } else {
    let d = '';
    data.forEach((p, i) => {
      const x = pl + slot * (i + 0.5);
      d += `${i ? 'L' : 'M'}${r2(x)} ${r2(Y(p.value))}`;
    });
    s += path(d, { tone: 'acc', w: 2.2 });
    data.forEach((p, i) => {
      const x = pl + slot * (i + 0.5);
      s += circle(x, Y(p.value), 3.6, { tone: 'acc', fill: col('acc') });
      s += text(x, Y(p.value) - 8, num(p.value), { size: 11, bold: true, halo: true });
      s += text(x, H - 12, p.label, { size: data.length > 6 ? 9.5 : 11 });
    });
  }
  if (v.unit) s += text(pl - 4, top - 10, v.unit, { size: 10, tone: 'dim', anchor: 'start' });
  return svg(W, H, s, v.title ?? (v.kind === 'bar' ? 'Sütun grafiği' : 'Çizgi grafiği'));
}

export function ucircle(v: UnitCircle): string {
  const W = 300;
  const H = 250;
  const cx = 128;
  const cy = 128;
  const R = 92;
  const a = (v.deg * Math.PI) / 180;
  const c = Math.cos(a);
  const sn = Math.sin(a);
  const show = new Set(v.show ?? ['sin', 'cos']);
  let s = '';
  s += line(cx - R - 22, cy, cx + R + 30, cy, { tone: 'dim', w: 1.2 }) + arrowHead(cx + R + 30, cy, 0, 'dim', 6);
  s += line(cx, cy + R + 22, cx, cy - R - 24, { tone: 'dim', w: 1.2 }) + arrowHead(cx, cy - R - 24, -Math.PI / 2, 'dim', 6);
  s += circle(cx, cy, R, { tone: 'fg', w: 1.6 });
  s += text(cx + R + 8, cy + 14, '1', { size: 11, tone: 'dim' }) + text(cx - R - 9, cy + 14, '−1', { size: 11, tone: 'dim' });
  s += text(cx - 9, cy - R - 5, '1', { size: 11, tone: 'dim' }) + text(cx - 11, cy + R + 13, '−1', { size: 11, tone: 'dim' });
  const px = cx + R * c;
  const py = cy - R * sn;
  // the angle
  const ar = 20;
  const large = ((v.deg % 360) + 360) % 360 > 180 ? 1 : 0;
  s += path(`M${cx + ar} ${cy}A${ar} ${ar} 0 ${large} 0 ${r2(cx + ar * c)} ${r2(cy - ar * sn)}`, { tone: 'warn', w: 1.6 });
  s += text(cx + 34 * Math.cos(a / 2), cy - 34 * Math.sin(a / 2) + 4, `${num(v.deg)}°`, { size: 12, tone: 'warn', bold: true, halo: true });
  s += line(cx, cy, px, py, { tone: 'fg', w: 2 });
  if (show.has('cos')) {
    s += line(cx, cy, px, cy, { tone: 'info', w: 3.4 });
    s += text((cx + px) / 2, cy + (sn >= 0 ? 15 : -8), 'cos', { size: 12, tone: 'info', bold: true, halo: true });
  }
  if (show.has('sin')) {
    s += line(px, cy, px, py, { tone: 'acc', w: 3.4 });
    s += text(px + (c >= 0 ? 14 : -14), (cy + py) / 2 + 4, 'sin', { size: 12, tone: 'acc', bold: true, halo: true });
  }
  if (show.has('tan') && Math.abs(c) > 0.08) {
    const tyv = cy - R * (sn / c);
    if (tyv > 6 && tyv < H - 6) {
      s += line(cx + R, cy, cx + R, tyv, { tone: 'vio', w: 3.4 });
      s += line(cx, cy, cx + R, tyv, { tone: 'dim', dash: true, w: 1 });
      s += text(cx + R + 16, (cy + tyv) / 2 + 4, 'tan', { size: 12, tone: 'vio', bold: true, halo: true });
    }
  }
  s += circle(px, py, 4, { tone: 'warn', fill: col('warn') });
  return svg(W, H, s, `Birim çember: ${v.deg} derece`);
}
