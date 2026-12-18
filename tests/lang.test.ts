import { describe, expect, it } from 'vitest';
import { FAMILIES, ROLES, SENTENCES, SYMBOLS, symbolOf } from '../src/content/lang';
import { math, mathErrors } from '../src/core/md';
import { sanitize } from '../src/ui/store';

describe('matematiğin dili kataloğu', () => {
  it('en az 50 benzersiz sembol ve 7 aile içerir', () => {
    expect(FAMILIES.length).toBe(7);
    expect(SYMBOLS.length).toBeGreaterThanOrEqual(50);
    expect(new Set(SYMBOLS.map((s) => s.id)).size).toBe(SYMBOLS.length);
    for (const f of FAMILIES) expect(SYMBOLS.some((s) => s.family === f.id)).toBe(true);
  });

  it('bütün semboller ve örnek formüller KaTeX ile hatasız çizilir', () => {
    mathErrors.length = 0;
    for (const f of FAMILIES) math(f.sampleTex);
    for (const s of SYMBOLS) {
      expect(ROLES[s.role]).toBeTruthy();
      expect(s.name.trim().length).toBeGreaterThan(0);
      expect(s.read.trim().length).toBeGreaterThan(0);
      expect(s.meaning.trim().length).toBeGreaterThan(0);
      expect(s.exTr.trim().length).toBeGreaterThan(0);
      math(s.tex, true);
      math(s.exTex, false);
    }
    expect(mathErrors).toEqual([]);
  });

  it('bütün etkileşimli cümleler ve parçaları geçerli ve KaTeX hatasızdır', () => {
    expect(SENTENCES.length).toBeGreaterThanOrEqual(12);
    expect(new Set(SENTENCES.map((s) => s.id)).size).toBe(SENTENCES.length);
    mathErrors.length = 0;
    for (const sent of SENTENCES) {
      expect(sent.parts.length).toBeGreaterThanOrEqual(3);
      math(sent.fullTex, true);
      for (const p of sent.parts) {
        expect(ROLES[p.role]).toBeTruthy();
        math(p.tex, false);
        if (p.symId) expect(symbolOf(p.symId), `${sent.id}: bilinmeyen symId ${p.symId}`).toBeTruthy();
      }
    }
    expect(mathErrors).toEqual([]);
  });

  it('bilinen sembol kaydı temizlenip saklanır', () => {
    const clean = sanitize({ stage: 'dil', knownSym: { forall: 1, eq: true, 'bad id!': 1 } });
    expect(clean.stage).toBe('dil');
    expect(clean.knownSym).toEqual({ forall: 1, eq: 1 });
  });
});
