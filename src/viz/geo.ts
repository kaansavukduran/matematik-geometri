// The geometry drawing: points, segments, shapes, circles, angle marks. The drawing is scaled to fit its box.
import type { AngSpec, Geo, SegSpec, Tone } from '../content/types';
import { arrowHead, circle, col, line, num, path, r2, svg, text } from './svg';

type P = [number, number];

/** 'ABC' → ['A', 'B', 'C']; a name is a letter with optional digits or primes */
export const names = (s: string): string[] => s.match(/[A-Za-zÇĞİÖŞÜçğıöşü][0-9']*/g) ?? [];

/** a label with a question mark or a single unknown is "what is asked": yellow. Other measures are "given": green. */
const labelTone = (label: string): Tone => (/[?]/.test(label) || /^[0-9]*[a-zαβθ]$/i.test(label.trim()) || /\b[xyz]\b/.test(label) ? 'warn' : 'ok');

export function geo(v: Geo): string {
  const W = 340;
  const maxH = 250;
  const pad = 30;
  const pts = v.pts;
  const get = (n: string): P => {
    const p = pts[n];
    if (!p) throw new Error(`geo: "${n}" noktası tanımlı değil`);
    return p;
  };
  // ---- bounds
  const xs: number[] = [];
  const ys: number[] = [];
  const grow = (x: number, y: number) => {
    xs.push(x);
    ys.push(y);
  };
  Object.values(pts).forEach(([x, y]) => grow(x, y));
  const radius = (c: { c: string; r?: number; through?: string }) => (c.r !== undefined ? c.r : c.through ? dist(get(c.c), get(c.through)) : 1);
  for (const c of v.circles ?? []) {
    const [x, y] = get(c.c);
    const r = radius(c);
    grow(x - r, y - r);
    grow(x + r, y + r);
  }
  for (const e of v.ellipses ?? []) {
    const [x, y] = get(e.c);
    grow(x - e.rx, y - e.ry);
    grow(x + e.rx, y + e.ry);
  }
  for (const a of v.arcs ?? []) {
    const [x, y] = get(a.c);
    const r = dist(get(a.c), get(a.from));
    grow(x - r, y - r);
    grow(x + r, y + r);
  }
  for (const t of v.texts ?? []) grow(t.at[0], t.at[1]);
  if (v.axes) grow(0, 0);
  let minX = Math.min(...xs);
  let maxX = Math.max(...xs);
  let minY = Math.min(...ys);
  let maxY = Math.max(...ys);
  if (v.axes) {
    minX = Math.floor(minX - 1);
    maxX = Math.ceil(maxX + 1);
    minY = Math.floor(minY - 1);
    maxY = Math.ceil(maxY + 1);
  }
  const bw = maxX - minX || 1;
  const bh = maxY - minY || 1;
  const k = Math.min((W - 2 * pad) / bw, (maxH - 2 * pad) / bh);
  const drawW = bw * k;
  const drawH = bh * k;
  const ox = (W - drawW) / 2;
  const H = drawH + 2 * pad + (v.note ? 16 : 0);
  const S = ([x, y]: P): P => [ox + (x - minX) * k, pad + (maxY - y) * k];
  const sp = (n: string) => S(get(n));
  // centre of the drawing: labels move away from it
  const all = Object.values(pts).map(S);
  const cen: P = [all.reduce((a, p) => a + p[0], 0) / all.length, all.reduce((a, p) => a + p[1], 0) / all.length];

  let back = '';
  let s = '';
  let front = '';

  // ---- axes and grid
  if (v.axes) {
    const gx = k >= 9;
    for (let x = Math.ceil(minX); x <= maxX; x++) if (gx) back += line(S([x, 0])[0], pad, S([x, 0])[0], pad + drawH, { tone: 'dim', w: 0.5, op: 0.45 });
    for (let y = Math.ceil(minY); y <= maxY; y++) if (gx) back += line(ox, S([0, y])[1], ox + drawW, S([0, y])[1], { tone: 'dim', w: 0.5, op: 0.45 });
    const o = S([0, 0]);
    back += line(ox - 6, o[1], ox + drawW + 8, o[1], { tone: 'fg', w: 1.3 }) + arrowHead(ox + drawW + 8, o[1], 0, 'fg', 6);
    back += line(o[0], pad + drawH + 6, o[0], pad - 8, { tone: 'fg', w: 1.3 }) + arrowHead(o[0], pad - 8, -Math.PI / 2, 'fg', 6);
    back += text(ox + drawW + 10, o[1] - 6, 'x', { size: 11, tone: 'dim' }) + text(o[0] + 9, pad - 8, 'y', { size: 11, tone: 'dim' });
    const stepN = Math.max(1, Math.ceil(16 / k));
    for (let x = Math.ceil(minX); x <= maxX; x++) if (x !== 0 && x % stepN === 0) back += line(S([x, 0])[0], o[1] - 3, S([x, 0])[0], o[1] + 3, { w: 1 }) + text(S([x, 0])[0], o[1] + 14, num(x), { size: 10, tone: 'dim' });
    for (let y = Math.ceil(minY); y <= maxY; y++) if (y !== 0 && y % stepN === 0) back += line(o[0] - 3, S([0, y])[1], o[0] + 3, S([0, y])[1], { w: 1 }) + text(o[0] - 7, S([0, y])[1] + 3.5, num(y), { size: 10, tone: 'dim', anchor: 'end' });
  }

  // ---- filled shapes
  const edges = new Map<string, string[]>();
  const link = (a: string, b: string) => {
    if (!edges.has(a)) edges.set(a, []);
    if (!edges.has(b)) edges.set(b, []);
    edges.get(a)!.push(b);
    edges.get(b)!.push(a);
  };
  for (const pl of v.polys ?? []) {
    const o = typeof pl === 'string' ? { p: pl } : pl;
    const ns = names(o.p);
    const d = ns.map((n, i) => `${i ? 'L' : 'M'}${r2(sp(n)[0])} ${r2(sp(n)[1])}`).join('') + 'Z';
    s += path(d, { tone: o.tone ?? 'fg', fill: o.fill ? col(o.fill) : 'none', op: 0.22, dash: o.dash, w: 1.8 });
    ns.forEach((n, i) => link(n, ns[(i + 1) % ns.length]));
  }
  for (const c of v.circles ?? []) {
    const [x, y] = sp(c.c);
    s += circle(x, y, radius(c) * k, { tone: c.tone ?? 'fg', fill: c.fill ? col(c.fill) : 'none', op: 0.2, dash: c.dash, w: 1.8 });
  }
  for (const e of v.ellipses ?? []) {
    const [x, y] = sp(e.c);
    const rx = r2(e.rx * k);
    const ry = r2(e.ry * k);
    s += path(`M${r2(x - rx)} ${r2(y)}A${rx} ${ry} 0 1 0 ${r2(x + rx)} ${r2(y)}A${rx} ${ry} 0 1 0 ${r2(x - rx)} ${r2(y)}Z`, { tone: e.tone ?? 'fg', fill: e.fill ? col(e.fill) : 'none', op: 0.2, dash: e.dash, w: 1.8 });
  }
  for (const a of v.arcs ?? []) {
    const c = sp(a.c);
    const p0 = sp(a.from);
    const r = Math.hypot(p0[0] - c[0], p0[1] - c[1]);
    const a0 = Math.atan2(get(a.from)[1] - get(a.c)[1], get(a.from)[0] - get(a.c)[0]);
    let a1 = Math.atan2(get(a.to)[1] - get(a.c)[1], get(a.to)[0] - get(a.c)[0]);
    while (a1 <= a0) a1 += 2 * Math.PI;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const end: P = [c[0] + r * Math.cos(a1), c[1] - r * Math.sin(a1)];
    if (a.sector) s += path(`M${r2(c[0])} ${r2(c[1])}L${r2(p0[0])} ${r2(p0[1])}A${r2(r)} ${r2(r)} 0 ${large} 0 ${r2(end[0])} ${r2(end[1])}Z`, { tone: a.tone ?? 'acc', fill: col(a.tone ?? 'acc'), op: 0.22, w: 0 });
    s += path(`M${r2(p0[0])} ${r2(p0[1])}A${r2(r)} ${r2(r)} 0 ${large} 0 ${r2(end[0])} ${r2(end[1])}`, { tone: a.tone ?? 'acc', w: 2.6 });
    if (a.label) {
      const am = (a0 + a1) / 2;
      front += text(c[0] + (r + 13) * Math.cos(am), c[1] - (r + 13) * Math.sin(am) + 4, a.label, { size: 12.5, tone: a.tone ?? 'acc', bold: true, halo: true });
    }
  }
  // ---- endless lines and rays
  for (const ln of v.lines ?? []) {
    const o = typeof ln === 'string' ? { l: ln } : ln;
    const [n1, n2] = names(o.l);
    const a = sp(n1);
    const b = sp(n2);
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const ext = 26;
    const p1: P = o.ray ? a : [a[0] - (dx / len) * ext, a[1] - (dy / len) * ext];
    const p2: P = [b[0] + (dx / len) * ext, b[1] + (dy / len) * ext];
    s += line(p1[0], p1[1], p2[0], p2[1], { tone: o.tone ?? 'fg', dash: o.dash, w: 1.6 });
    s += arrowHead(p2[0], p2[1], Math.atan2(dy, dx), o.tone ?? 'fg', 6);
    if (!o.ray) s += arrowHead(p1[0], p1[1], Math.atan2(-dy, -dx), o.tone ?? 'fg', 6);
    link(n1, n2);
  }
  // ---- segments
  // 'ABC' is a broken line A–B–C: each pair is a segment; an arrow goes on the last part only, a label or tick on a two-point segment only
  const segList: SegSpec[] = (v.segs ?? []).flatMap((sg) => {
    const o: SegSpec = typeof sg === 'string' ? { s: sg } : sg;
    const ns = names(o.s);
    if (ns.length <= 2) return [o];
    return ns.slice(1).map((n, i) => ({ s: ns[i] + n, tone: o.tone, dash: o.dash, arrow: o.arrow && i === ns.length - 2 }));
  });
  for (const o of segList) {
    const [n1, n2] = names(o.s);
    const a = sp(n1);
    const b = sp(n2);
    s += line(a[0], a[1], b[0], b[1], { tone: o.tone ?? 'fg', dash: o.dash, w: 1.8 });
    link(n1, n2);
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len;
    let ny = dx / len;
    // the normal that points away from the centre of the drawing
    if ((mx - cen[0]) * nx + (my - cen[1]) * ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    if (o.arrow) s += arrowHead(b[0], b[1], Math.atan2(dy, dx), o.tone ?? 'fg', 7);
    if (o.tick) {
      for (let i = 0; i < o.tick; i++) {
        const off = (i - (o.tick - 1) / 2) * 4;
        const tx = mx + (dx / len) * off;
        const ty = my + (dy / len) * off;
        s += line(tx - nx * 5, ty - ny * 5, tx + nx * 5, ty + ny * 5, { tone: o.tone ?? 'fg', w: 1.4 });
      }
    }
    if (o.label) front += text(mx + nx * 13, my + ny * 13 + 4.5, o.label, { size: 13, tone: o.tone ?? labelTone(o.label), bold: true, halo: true });
  }
  // ---- angle marks
  for (const an of v.angles ?? []) {
    const o: AngSpec = typeof an === 'string' ? { a: an } : an;
    const [n1, n2, n3] = names(o.a);
    const A = sp(n1);
    const B = sp(n2);
    const C = sp(n3);
    let a0 = Math.atan2(A[1] - B[1], A[0] - B[0]);
    let a1 = Math.atan2(C[1] - B[1], C[0] - B[0]);
    let diff = a1 - a0;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    if (o.reflex) diff = diff > 0 ? diff - 2 * Math.PI : diff + 2 * Math.PI;
    a1 = a0 + diff;
    const small = Math.abs(diff) < 0.6;
    const R = small ? 26 : 17;
    const p0: P = [B[0] + R * Math.cos(a0), B[1] + R * Math.sin(a0)];
    const p1: P = [B[0] + R * Math.cos(a1), B[1] + R * Math.sin(a1)];
    const tone = o.tone ?? (o.label ? labelTone(o.label) : 'info');
    s += path(`M${r2(p0[0])} ${r2(p0[1])}A${R} ${R} 0 ${Math.abs(diff) > Math.PI ? 1 : 0} ${diff > 0 ? 1 : 0} ${r2(p1[0])} ${r2(p1[1])}`, { tone, w: 1.5 });
    if (o.label) {
      const am = a0 + diff / 2;
      const lr = R + 9 + Math.min(10, o.label.length * 2.2);
      front += text(B[0] + lr * Math.cos(am), B[1] + lr * Math.sin(am) + 4.5, o.label, { size: 12.5, tone, bold: true, halo: true });
    }
  }
  // ---- right-angle marks
  for (const rg of v.rights ?? []) {
    const [n1, n2, n3] = names(rg);
    const A = sp(n1);
    const B = sp(n2);
    const C = sp(n3);
    const u = unit([A[0] - B[0], A[1] - B[1]]);
    const w = unit([C[0] - B[0], C[1] - B[1]]);
    const q = 9;
    s += path(`M${r2(B[0] + u[0] * q)} ${r2(B[1] + u[1] * q)}L${r2(B[0] + (u[0] + w[0]) * q)} ${r2(B[1] + (u[1] + w[1]) * q)}L${r2(B[0] + w[0] * q)} ${r2(B[1] + w[1] * q)}`, { tone: 'info', w: 1.4 });
  }
  // ---- points and their names
  const hide = new Set(v.hide ?? []);
  for (const [name, raw] of Object.entries(pts)) {
    if (hide.has(name)) continue;
    const p = S(raw);
    const pt = v.ptTone?.[name];
    front += pt ? circle(p[0], p[1], 7, { tone: 'fg', fill: col(pt), w: 1.2 }) : circle(p[0], p[1], 2.6, { tone: 'fg', fill: col('fg'), w: 0 });
    if (v.noName?.includes(name)) continue;
    // away from the neighbours; with no neighbours, away from the centre
    let dir: P = [0, 0];
    for (const nb of edges.get(name) ?? []) {
      const q = sp(nb);
      const u = unit([p[0] - q[0], p[1] - q[1]]);
      dir = [dir[0] + u[0], dir[1] + u[1]];
    }
    if (Math.hypot(dir[0], dir[1]) < 0.35) dir = [p[0] - cen[0], p[1] - cen[1]];
    if (Math.hypot(dir[0], dir[1]) < 0.01) dir = [0.7, -0.7];
    const u = unit(dir);
    front += text(p[0] + u[0] * (pt ? 17 : 13), p[1] + u[1] * (pt ? 17 : 13) + 4.5, name, { size: 13.5, bold: true, halo: true });
  }
  for (const t of v.texts ?? []) {
    const p = S(t.at);
    front += text(p[0], p[1] + 4.5, t.s, { size: 13, tone: t.tone ?? 'fg', bold: true, halo: true });
  }
  if (v.note) front += text(W / 2, H - 5, v.note, { size: 11, tone: 'dim' });
  return svg(W, H, back + s + front, 'Geometri çizimi');
}

const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const unit = (v: P): P => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};
