// Venn diagrams, solids, trees.
import type { Solid, Tone, Tree, TreeNode, Venn } from '../content/types';
import { circle, col, line, nextId, path, r2, rect, svg, text } from './svg';

export function venn(v: Venn): string {
  const three = v.sets.length >= 3;
  const W = 300;
  const H = three ? 230 : 180;
  const R = three ? 62 : 68;
  const centres: Record<string, [number, number]> = three ? { a: [112, 84], b: [188, 84], c: [150, 146] } : { a: [112, 90], b: [188, 90] };
  const keys = Object.keys(centres);
  const id = nextId('v');
  let defs = '';
  for (const k of keys) defs += `<clipPath id="${id}c${k}"><circle cx="${centres[k][0]}" cy="${centres[k][1]}" r="${R}"/></clipPath>`;
  // a mask that removes some circles
  const maskFor = (out: string[]) => {
    const mid = `${id}m${out.join('') || 'none'}`;
    if (!defs.includes(`id="${mid}"`)) defs += `<mask id="${mid}"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>${out.map((k) => `<circle cx="${centres[k][0]}" cy="${centres[k][1]}" r="${R}" fill="#000"/>`).join('')}</mask>`;
    return mid;
  };
  let s = rect(6, 6, W - 12, H - 12, { tone: 'dim', rx: 8, w: 1.2 });
  for (const region of v.shade ?? []) {
    const inside = region === 'out' ? [] : region.split('').filter((k) => keys.includes(k));
    const outside = keys.filter((k) => !inside.includes(k));
    let g = `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="${col('acc')}" fill-opacity="0.45" mask="url(#${maskFor(outside)})"/>`;
    for (const k of inside) g = `<g clip-path="url(#${id}c${k})">${g}</g>`;
    s += g;
  }
  const tones: Tone[] = ['info', 'ok', 'vio'];
  keys.forEach((k, i) => (s += circle(centres[k][0], centres[k][1], R, { tone: tones[i], w: 1.8 })));
  const namePos: Record<string, [number, number]> = three ? { a: [62, 30], b: [238, 30], c: [150, 222] } : { a: [70, 30], b: [230, 30] };
  keys.forEach((k, i) => (s += text(namePos[k][0], namePos[k][1], v.sets[i] ?? '', { size: 14, bold: true, tone: tones[i] })));
  const regionPos: Record<string, [number, number]> = three
    ? { a: [86, 72], b: [214, 72], c: [150, 176], ab: [150, 66], ac: [112, 126], bc: [188, 126], abc: [150, 106], out: [258, 208] }
    : { a: [82, 94], b: [218, 94], ab: [150, 94], out: [262, 162] };
  for (const [key, label] of Object.entries(v.regions ?? {})) {
    const p = regionPos[key];
    if (p) s += text(p[0], p[1] + 4, label, { size: 13, bold: true, halo: true });
  }
  return svg(W, H, `<defs>${defs}</defs>${s}`, `Venn şeması: ${v.sets.join(', ')}`);
}

export function solid(v: Solid): string {
  const L = v.labels ?? {};
  let s = '';
  const lab = (x: number, y: number, t?: string, anchor: 'start' | 'middle' | 'end' = 'middle') => (t ? text(x, y, t, { size: 13, bold: true, tone: /[?x]/.test(t) ? 'warn' : 'ok', anchor, halo: true }) : '');
  if (v.kind === 'cube' || v.kind === 'prism') {
    const w = v.kind === 'cube' ? 96 : 130;
    const h = v.kind === 'cube' ? 96 : 84;
    const dx = v.kind === 'cube' ? 40 : 46;
    const dy = v.kind === 'cube' ? 30 : 32;
    const x = 40;
    const y = 48;
    // back edges (hidden)
    s += path(`M${x + dx} ${y - dy + h}L${x + dx} ${y - dy}`, { tone: 'dim', dash: true, w: 1.2 }) + path(`M${x + dx} ${y - dy + h}L${x + dx + w} ${y - dy + h}`, { tone: 'dim', dash: true, w: 1.2 }) + path(`M${x} ${y + h}L${x + dx} ${y - dy + h}`, { tone: 'dim', dash: true, w: 1.2 });
    s += path(`M${x} ${y}L${x + dx} ${y - dy}L${x + dx + w} ${y - dy}L${x + w} ${y}Z`, { tone: 'fg', fill: col('info'), op: 0.2 });
    s += path(`M${x + w} ${y}L${x + dx + w} ${y - dy}L${x + dx + w} ${y - dy + h}L${x + w} ${y + h}Z`, { tone: 'fg', fill: col('info'), op: 0.1 });
    s += rect(x, y, w, h, { tone: 'fg', fill: col('info'), op: 0.28, w: 1.8 });
    s += lab(x + w / 2, y + h + 18, L.w) + lab(x + w + dx / 2 + 14, y + h - dy / 2 + 12, L.d, 'start') + lab(x - 8, y + h / 2 + 4, L.h, 'end');
    return svg(x + w + dx + 60, y + h + 30, s, v.kind === 'cube' ? 'Küp' : 'Dikdörtgenler prizması');
  }
  if (v.kind === 'cylinder') {
    const cx = 110;
    const rx = 62;
    const ry = 18;
    const top = 34;
    const h = 110;
    s += path(`M${cx - rx} ${top + h}A${rx} ${ry} 0 0 1 ${cx + rx} ${top + h}`, { tone: 'dim', dash: true, w: 1.2 });
    s += path(`M${cx - rx} ${top}L${cx - rx} ${top + h}A${rx} ${ry} 0 0 0 ${cx + rx} ${top + h}L${cx + rx} ${top}`, { tone: 'fg', fill: col('info'), op: 0.2 });
    s += `<ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" fill="${col('info')}" fill-opacity="0.3" stroke="${col('fg')}" stroke-width="1.8"/>`;
    s += line(cx, top, cx + rx, top, { tone: 'ok', w: 1.6 }) + circle(cx, top, 2.4, { fill: col('fg'), w: 0 });
    s += lab(cx + rx / 2, top - 6, L.r) + lab(cx + rx + 10, top + h / 2 + 4, L.h, 'start');
    return svg(250, top + h + 30, s, 'Silindir');
  }
  if (v.kind === 'cone') {
    const cx = 110;
    const rx = 64;
    const ry = 18;
    const base = 150;
    const apex = 22;
    s += path(`M${cx - rx} ${base}A${rx} ${ry} 0 0 1 ${cx + rx} ${base}`, { tone: 'dim', dash: true, w: 1.2 });
    s += path(`M${cx - rx} ${base}L${cx} ${apex}L${cx + rx} ${base}A${rx} ${ry} 0 0 1 ${cx - rx} ${base}Z`, { tone: 'fg', fill: col('info'), op: 0.22 });
    s += line(cx, apex, cx, base, { tone: 'ok', dash: true, w: 1.4 }) + line(cx, base, cx + rx, base, { tone: 'ok', w: 1.6 });
    s += lab(cx + rx / 2, base + 15, L.r) + lab(cx - 6, (apex + base) / 2 + 4, L.h, 'end') + lab(cx + rx / 2 + 14, (apex + base) / 2, L.s, 'start');
    return svg(250, base + 34, s, 'Koni');
  }
  if (v.kind === 'sphere') {
    const cx = 110;
    const cy = 92;
    const R = 72;
    s += circle(cx, cy, R, { tone: 'fg', fill: col('info'), op: 0.22, w: 1.8 });
    s += path(`M${cx - R} ${cy}A${R} 20 0 0 1 ${cx + R} ${cy}`, { tone: 'dim', dash: true, w: 1.2 }) + path(`M${cx - R} ${cy}A${R} 20 0 0 0 ${cx + R} ${cy}`, { tone: 'fg', w: 1.3 });
    s += line(cx, cy, cx + R, cy, { tone: 'ok', w: 1.6 }) + circle(cx, cy, 2.4, { fill: col('fg'), w: 0 });
    s += lab(cx + R / 2, cy - 7, L.r);
    return svg(230, cy + R + 14, s, 'Küre');
  }
  // pyramid with a square base
  const A: [number, number] = [36, 150];
  const B: [number, number] = [156, 150];
  const C: [number, number] = [204, 112];
  const D: [number, number] = [84, 112];
  const T: [number, number] = [120, 22];
  const M: [number, number] = [120, 131];
  s += path(`M${A[0]} ${A[1]}L${D[0]} ${D[1]}L${C[0]} ${C[1]}`, { tone: 'dim', dash: true, w: 1.2 }) + line(D[0], D[1], T[0], T[1], { tone: 'dim', dash: true, w: 1.2 });
  s += path(`M${A[0]} ${A[1]}L${B[0]} ${B[1]}L${T[0]} ${T[1]}Z`, { tone: 'fg', fill: col('info'), op: 0.26 });
  s += path(`M${B[0]} ${B[1]}L${C[0]} ${C[1]}L${T[0]} ${T[1]}Z`, { tone: 'fg', fill: col('info'), op: 0.14 });
  s += line(T[0], T[1], M[0], M[1], { tone: 'ok', dash: true, w: 1.4 });
  s += lab((A[0] + B[0]) / 2, A[1] + 17, L.w) + lab(B[0] + 32, (B[1] + C[1]) / 2 + 12, L.d, 'start') + lab(M[0] - 6, (T[1] + M[1]) / 2 + 10, L.h, 'end') + lab((B[0] + T[0]) / 2 + 22, (B[1] + T[1]) / 2 - 8, L.s, 'start');
  return svg(260, 178, s, 'Kare piramit');
}

export function tree(v: Tree): string {
  // leaves get the x positions; a parent sits above the middle of its children
  interface Pos {
    n: TreeNode;
    x: number;
    depth: number;
    kids: Pos[];
  }
  let leaf = 0;
  let maxDepth = 0;
  const place = (n: TreeNode, depth: number): Pos => {
    maxDepth = Math.max(maxDepth, depth);
    const kids = (n.kids ?? []).map((k) => place(k, depth + 1));
    const x = kids.length ? (kids[0].x + kids[kids.length - 1].x) / 2 : leaf++;
    return { n, x, depth, kids };
  };
  const root = place(v.root, 0);
  const leaves = Math.max(leaf, 1);
  const W = Math.max(200, Math.min(340, leaves * 62));
  const slot = (W - 20) / leaves;
  const levelH = 50;
  const X = (p: Pos) => 10 + slot * (p.x + 0.5);
  const Y = (p: Pos) => 22 + p.depth * levelH;
  let edges = '';
  let nodes = '';
  const draw = (p: Pos) => {
    for (const k of p.kids) {
      edges += line(X(p), Y(p) + 10, X(k), Y(k) - 12, { tone: 'dim', w: 1.4 });
      if (k.n.edge) edges += text((X(p) + X(k)) / 2 + (X(k) >= X(p) ? 8 : -8), (Y(p) + Y(k)) / 2 + 3, k.n.edge, { size: 11, tone: 'info', anchor: X(k) >= X(p) ? 'start' : 'end', halo: true });
      draw(k);
    }
    const wBox = Math.max(26, p.n.label.length * 8 + 12);
    nodes += rect(X(p) - wBox / 2, Y(p) - 12, wBox, 24, { tone: p.n.tone ?? (p.kids.length ? 'fg' : 'acc'), fill: 'var(--board)', op: 1, rx: 7, w: 1.4 });
    nodes += text(X(p), Y(p) + 4.5, p.n.label, { size: 13, bold: true, tone: p.n.tone ?? (p.kids.length ? 'fg' : 'acc') });
  };
  draw(root);
  return svg(W, 44 + maxDepth * levelH, edges + nodes, 'Ağaç şeması');
}

export { r2 };
