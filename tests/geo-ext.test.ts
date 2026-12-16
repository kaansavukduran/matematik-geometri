import { describe, expect, test } from 'vitest';
import { vizHtml } from '../src/viz';

describe('geo: elips ve daire dilimi', () => {
  test('elips ve dilim çizilir, NaN yok', () => {
    const svg = vizHtml({
      t: 'geo',
      pts: { O: [0, 0], A: [3, 0], B: [0, 3] },
      ellipses: [{ c: 'O', rx: 3, ry: 1, fill: 'acc' }],
      arcs: [{ c: 'O', from: 'A', to: 'B', sector: true }],
    });
    expect(svg).not.toMatch(/NaN|undefined/);
    expect((svg.match(/<path/g) ?? []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('geo: kırık çizgi', () => {
  test("'ABC' iki parça çizer: A–B ve B–C", () => {
    const one = vizHtml({ t: 'geo', pts: { A: [0, 0], B: [2, 0], C: [2, 2] }, segs: ['AB'] });
    const two = vizHtml({ t: 'geo', pts: { A: [0, 0], B: [2, 0], C: [2, 2] }, segs: ['ABC'] });
    const n = (h: string) => (h.match(/<line /g) ?? []).length;
    expect(n(two) - n(one)).toBe(1);
  });
});
