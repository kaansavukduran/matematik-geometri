// Coordinate plots, data charts and the unit circle.
import type { Chart, Plot, Tone, UnitCircle } from '../content/types';
import { arrowHead, circle, col, line, nextId, niceStep, num, path, r2, rect, svg, text } from './svg';

const FN_TONES: Tone[] = ['acc', 'info', 'ok', 'vio'];

export function plot(v: Plot): string {
  const W = 340;
  // `short`: a lower picture for a board with a long text (it keeps the full width on a phone)
  const H = v.short ? 170 : 250;
  const pr = 16;
  const pt = 14;
  const pb = 22;
  const [x0, x1] = v.x;
  const [y0, y1] = v.y;
  // a tick too large for an axis (fewer than 2 numbers on it) gives way to a nice step
  const fit = (t: number | undefined, span: number, want: number) => (t && span / t >= 2 ? t : niceStep(span, want));
  const ty = v.yTick ?? fit(v.tick, y1 - y0, 7);
  // the left margin: room for the widest number on the y axis when the axis is at the left edge (1000 would be cut)
  let wide = 0;
  if (!v.bare && !v.hideNums?.includes('y') && x0 >= 0)
    for (let y = Math.ceil(y0 / ty) * ty; y <= y1 + 1e-9; y += ty) wide = Math.max(wide, num(y).length);
  const pl = Math.max(26, wide * 6 + 10);
  // `equal`: the same length for one unit on both axes; the picture is centred in the free room
  let ox = 0;
  let oy = 0;
  let kx = (W - pl - pr) / (x1 - x0);
  let ky = (H - pt - pb) / (y1 - y0);
  if (v.equal) {
    const k = Math.min(kx, ky);
    ox = ((kx - k) * (x1 - x0)) / 2;
    oy = ((ky - k) * (y1 - y0)) / 2;
    kx = ky = k;
  }
  const X = (x: number) => pl + ox + (x - x0) * kx;
  const Y = (y: number) => pt + oy + (y1 - y) * ky;
  const tx = v.piTicks ? (x1 - x0 > 5 * Math.PI ? Math.PI : Math.PI / 2) : fit(v.tick, x1 - x0, 8);
  const clip = nextId('pc');
  let s = `<clipPath id="${clip}"><rect x="${r2(X(x0))}" y="${r2(Y(y1))}" width="${r2(X(x1) - X(x0))}" height="${r2(Y(y0) - Y(y1))}"/></clipPath>`;
  if (!v.bare) {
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
    for (let x = Math.ceil(x0 / tx) * tx; x <= x1 + 1e-9 && !v.hideNums?.includes('x'); x += tx) {
      if (Math.abs(x) < 1e-9 && ay === 0 && x0 < 0) continue;
      s += line(X(x), Y(ax) - 3, X(x), Y(ax) + 3, { w: 1 }) + text(X(x), Y(ax) + 14, v.piTicks ? piLabel(x) : num(x), { size: 10, tone: 'dim' });
    }
    for (let y = Math.ceil(y0 / ty) * ty; y <= y1 + 1e-9 && !v.hideNums?.includes('y'); y += ty) {
      if (Math.abs(y) < 1e-9) continue;
      s += line(X(ay) - 3, Y(y), X(ay) + 3, Y(y), { w: 1 }) + text(X(ay) - 6, Y(y) + 3.5, num(y), { size: 10, tone: 'dim', anchor: 'end' });
    }
  }
  // coloured regions: under a graph, or between two graphs
  for (const ar of [...(v.area ? [v.area] : []), ...(v.areas ?? [])]) {
    const { f, g, from, to } = ar;
    const n = 80;
    const span = y1 - y0;
    const yy = (y: number) => r2(Y(Number.isFinite(y) ? Math.min(Math.max(y, y0 - span), y1 + span) : 0));
    let d = '';
    for (let i = 0; i <= n; i++) {
      const x = from + ((to - from) * i) / n;
      d += `${i ? 'L' : 'M'}${r2(X(x))} ${yy(f(x))}`;
    }
    for (let i = n; i >= 0; i--) {
      const x = from + ((to - from) * i) / n;
      d += `L${r2(X(x))} ${yy(g ? g(x) : 0)}`;
    }
    s += `<g clip-path="url(#${clip})">${path(d + 'Z', { tone: ar.tone ?? 'ok', fill: col(ar.tone ?? 'ok'), op: 0.3, w: 0 })}</g>`;
  }
  // a field of arrows with one length: only the direction is shown
  if (v.field) {
    const n = Math.min(Math.max(Math.round(v.field.n ?? 11), 3), 17);
    const m = Math.max(3, Math.round((n * (Y(y0) - Y(y1))) / (X(x1) - X(x0))));
    const len = Math.min((X(x1) - X(x0)) / n, (Y(y0) - Y(y1)) / m) * 0.36;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
        const y = y0 + ((j + 0.5) * (y1 - y0)) / m;
        const [u, w] = v.field.f(x, y);
        const dx = u * kx;
        const dy = -w * ky;
        const q = Math.hypot(dx, dy);
        const cx = X(x);
        const cy = Y(y);
        if (!Number.isFinite(q)) continue;
        if (q < 1e-9) {
          s += circle(cx, cy, 1.4, { tone: v.field.tone ?? 'dim', fill: col(v.field.tone ?? 'dim'), w: 0 });
          continue;
        }
        const ux = (dx / q) * len;
        const uy = (dy / q) * len;
        s += line(cx - ux, cy - uy, cx + ux, cy + uy, { tone: v.field.tone ?? 'dim', w: 1.1 }) + arrowHead(cx + ux, cy + uy, Math.atan2(uy, ux), v.field.tone ?? 'dim', 3.4);
      }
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
  // parametric curves
  (v.curves ?? []).forEach((c, i) => {
    const tone = c.tone ?? FN_TONES[((v.fns?.length ?? 0) + i) % FN_TONES.length];
    const n = 300;
    let d = '';
    let pen = false;
    let last: [number, number, number] | null = null;
    for (let k = 0; k <= n; k++) {
      const [x, y] = c.p(c.t[0] + ((c.t[1] - c.t[0]) * k) / n);
      const ok = Number.isFinite(x) && Number.isFinite(y) && Math.abs(x) < 1e6 && Math.abs(y) < 1e6;
      if (ok) {
        const px = X(x);
        const py = Y(y);
        if (pen && last) last = [px, py, Math.hypot(px - last[0], py - last[1]) > 0.05 ? Math.atan2(py - last[1], px - last[0]) : last[2]];
        else last = [px, py, 0];
        d += `${pen ? 'L' : 'M'}${r2(px)} ${r2(py)}`;
      }
      pen = ok;
    }
    if (d) s += `<g clip-path="url(#${clip})">${path(d, { tone, w: 2.2, dash: c.dash })}${c.arrow && last ? arrowHead(last[0], last[1], last[2], tone, 7) : ''}</g>`;
    if (c.label) legend.push([c.label, tone, !!c.dash]);
  });
  for (const g of v.segs ?? []) {
    // a segment that leaves the window is cut at its edge
    s += `<g clip-path="url(#${clip})">${line(X(g.a[0]), Y(g.a[1]), X(g.b[0]), Y(g.b[1]), { tone: g.tone ?? 'info', dash: g.dash, w: 1.8 })}</g>`;
    if (g.arrow && (g.a[0] !== g.b[0] || g.a[1] !== g.b[1])) s += arrowHead(X(g.b[0]), Y(g.b[1]), Math.atan2(Y(g.b[1]) - Y(g.a[1]), X(g.b[0]) - X(g.a[0])), g.tone ?? 'info', 7);
    if (g.label) s += text((X(g.a[0]) + X(g.b[0])) / 2 + 8, (Y(g.a[1]) + Y(g.b[1])) / 2 - 6, g.label, { size: 12, tone: g.tone ?? 'info', bold: true, halo: true });
  }
  const ex = (x1 - x0) * 0.01;
  const ey = (y1 - y0) * 0.01;
  for (const p of v.pts ?? []) {
    // a point outside the window is left out (it would be drawn over the axes' numbers)
    if (!(p.x >= x0 - ex && p.x <= x1 + ex && p.y >= y0 - ey && p.y <= y1 + ey)) continue;
    s += circle(X(p.x), Y(p.y), 4, { tone: p.tone ?? 'warn', fill: p.open ? 'var(--board)' : col(p.tone ?? 'warn'), w: 2 });
    if (p.label) s += text(X(p.x) + 7, Y(p.y) - 8, p.label, { size: 12, tone: p.tone ?? 'warn', bold: true, anchor: X(p.x) > W - 70 ? 'end' : 'start', halo: true });
  }
  for (const t of v.texts ?? []) s += text(X(t.at[0]), Y(t.at[1]) + 4, t.s, { size: 12, tone: t.tone ?? 'fg', bold: true, halo: true });
  // the legend: top left by default; `legend` moves it to a free corner
  const lw = Math.max(0, ...legend.map(([label]) => label.length * 6.6 + 31));
  const lx = v.legend === 'tr' || v.legend === 'br' ? W - pr - lw - 4 : pl + 8;
  const ly0 = v.legend === 'bl' || v.legend === 'br' ? H - pb - 12 - (legend.length - 1) * 16 : pt + 6;
  legend.forEach(([label, tone, dash], i) => {
    const ly = ly0 + i * 16;
    s += line(lx, ly, lx + 18, ly, { tone, w: 2.2, dash }) + text(lx + 23, ly + 4, label, { size: 11.5, tone, anchor: 'start', bold: true, halo: true });
  });
  return svg(W, H, s, 'Koordinat düzleminde grafik');
}

/** k·π/2 as text: 0, π/2, π, 3π/2, −2π */
function piLabel(x: number): string {
  const k = Math.round(x / (Math.PI / 2));
  if (k === 0) return '0';
  const sign = k < 0 ? '−' : '';
  const a = Math.abs(k);
  if (a % 2 === 0) return `${sign}${a === 2 ? '' : a / 2}π`;
  return `${sign}${a === 1 ? '' : a}π/2`;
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
      const tone = d.tone ?? (['acc', 'info', 'ok', 'vio', 'warn', 'err', 'dim'] as Tone[])[i % 7];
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
  const H = (v.short ? 150 : 210) + titleH;
  const pl = 34;
  const pb = 30;
  const top = titleH + 22;
  const maxV = Math.max(...data.map((d) => d.value), v.yMax ?? 1);
  const st = niceStep(maxV, 5);
  const yMax = Math.ceil(maxV / st) * st;
  const Y = (val: number) => top + (1 - val / yMax) * (H - top - pb);
  for (let y = 0; y <= yMax + 1e-9; y += st) {
    s += line(pl, Y(y), W - 8, Y(y), { tone: 'dim', w: 0.5, op: 0.5 });
    s += text(pl - 6, Y(y) + 3.5, num(y), { size: 10, tone: 'dim', anchor: 'end' });
  }
  s += line(pl, Y(0), W - 8, Y(0), { w: 1.3 }) + line(pl, top - 4, pl, Y(0), { w: 1.3 });
  const slot = (W - 8 - pl) / data.length;
  if (v.kind === 'bar' || v.kind === 'hist') {
    data.forEach((d, i) => {
      const bw = v.kind === 'hist' ? slot : Math.min(40, slot * 0.62);
      const x = pl + slot * i + (slot - bw) / 2;
      s += rect(x, Y(d.value), bw, Y(0) - Y(d.value), { tone: d.tone ?? 'acc', fill: col(d.tone ?? 'acc'), op: 0.75, rx: 2, w: 1.2 });
      if (!v.hideValues) s += text(x + bw / 2, Y(d.value) - 5, num(d.value), { size: data.length > 8 ? 9 : 11, bold: true });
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
      s += circle(x, Y(p.value), 3.6, { tone: p.tone ?? 'acc', fill: col(p.tone ?? 'acc') });
      if (!v.hideValues) s += text(x, Y(p.value) - 8, num(p.value), { size: data.length > 8 ? 9 : 11, bold: true, halo: true });
      s += text(x, H - 12, p.label, { size: data.length > 6 ? 9.5 : 11 });
    });
  }
  if (v.unit) s += text(pl - 4, top - 10, v.unit, { size: 10, tone: 'dim', anchor: 'start' });
  return svg(W, H, s, v.title ?? (v.kind === 'bar' ? 'Sütun grafiği' : v.kind === 'hist' ? 'Histogram' : 'Çizgi grafiği'));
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
