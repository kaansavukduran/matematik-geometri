import { describe, expect, it } from 'vitest';
import { compileExpr, derivative, integrate } from '../src/core/expr';
import { searchItems, trFold } from '../src/ui/search';
import { sanitize } from '../src/ui/store';

describe('expr parser', () => {
  it('evaluates arithmetic, powers, implicit multiplication and functions', () => {
    const f = compileExpr('2x^2 - 3x + 1');
    expect(f.ok).toBe(true);
    if (f.ok) {
      expect(f.fn(0)).toBe(1);
      expect(f.fn(2)).toBe(3);
      expect(f.fn(-1)).toBe(6);
    }
    const g = compileExpr('sin(pi/2) + sqrt(16) + abs(-3,5)');
    expect(g.ok).toBe(true);
    if (g.ok) expect(g.fn(0)).toBeCloseTo(8.5, 6);
  });

  it('computes numeric derivative and definite integral', () => {
    const f = compileExpr('x^2');
    expect(f.ok).toBe(true);
    if (f.ok) {
      expect(derivative(f.fn, 3)).toBeCloseTo(6, 4);
      expect(integrate(f.fn, 0, 3)).toBeCloseTo(9, 4);
    }
  });

  it('rejects invalid expressions safely', () => {
    expect(compileExpr('').ok).toBe(false);
    expect(compileExpr('alert(1)').ok).toBe(false);
    expect(compileExpr('2 + (3').ok).toBe(false);
  });
});

describe('global search index', () => {
  it('normalizes Turkish characters and finds lessons, symbols, history and tools', () => {
    expect(trFold('İSTANBUL ÇĞÖŞÜ')).toBe('istanbul cgosu');
    expect(searchItems('pisagor').some((x) => x.kind === 'tarih')).toBe(true);
    expect(searchItems('kesisim').some((x) => x.kind === 'sembol')).toBe(true);
    expect(searchItems('grafik').some((x) => x.href === '#/lab/grafik')).toBe(true);
    expect(searchItems('turev').some((x) => x.kind === 'ders')).toBe(true);
  });
});

describe('store sanitize for v0.8 preferences and SRS', () => {
  it('keeps valid theme, fontSize, sound, symCards, and best scores', () => {
    const s = sanitize({
      theme: 'light',
      fontSize: 'large',
      sound: true,
      symCards: { eq: { box: 3, due: '2026-12-20' }, bad: { box: 99, due: 'nope' } },
      best: { 'sembol-avi': 180, 'bad key!': 500 },
    });
    expect(s.theme).toBe('light');
    expect(s.fontSize).toBe('large');
    expect(s.sound).toBe(true);
    expect(s.symCards).toEqual({ eq: { box: 3, due: '2026-12-20' } });
    expect(s.best).toEqual({ 'sembol-avi': 180 });
  });

  it('defaults invalid preference values safely', () => {
    const s = sanitize({ theme: 'neon', fontSize: 'huge', sound: 'yes' });
    expect(s.theme).toBe('dark');
    expect(s.fontSize).toBe('normal');
    expect(s.sound).toBe(false);
  });
});
