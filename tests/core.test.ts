import { describe, expect, it } from 'vitest';
import { EVENTS } from '../src/content/history';
import { ORDER } from '../src/content/plan';
import { buildOptions, net, nextLevel } from '../src/core/exam';
import { judge } from '../src/core/judge';
import { parseNum, simp } from '../src/core/num';
import { addDays, dueIds, enroll, grade } from '../src/core/review';
import { rng } from '../src/core/rng';

describe('sayılar', () => {
  it('kesir ve ondalık okur', () => {
    expect(parseNum('2,5')).toEqual(simp(5, 2));
    expect(parseNum('-3/6')).toEqual({ n: -1, d: 2 });
    expect(parseNum('abc')).toBeNull();
  });
  it('cevabı değerlendirir', () => {
    expect(judge('0,75', '3/4')).toBe('ok');
    expect(judge('6/8', '3/4', true)).toBe('reduce');
    expect(judge('5', 4)).toBe('wrong');
    expect(judge('x', 4)).toBe('bad');
  });
});

describe('tekrar takvimi', () => {
  it('kutular ve günler', () => {
    const c = enroll(undefined, '2026-12-15');
    expect(c).toEqual({ box: 1, due: '2026-12-16' });
    expect(grade(c, true, '2026-12-16')).toEqual({ box: 2, due: '2026-12-19' });
    expect(grade({ box: 4, due: 'x' }, false, '2026-12-16').box).toBe(1);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(dueIds({ a: { box: 1, due: '2026-12-10' }, b: { box: 1, due: '2026-12-20' } }, '2026-12-15')).toEqual(['a']);
  });
});

describe('test puanı', () => {
  it('net ve seviye', () => {
    expect(net(30, 8)).toBe(28);
    expect(net(10, 3, 0)).toBe(10);
    expect(nextLevel(1, 2, true)).toEqual({ lv: 2, run: 0 });
    expect(nextLevel(2, -1, false)).toEqual({ lv: 1, run: 0 });
  });
  it('seçenekleri tekrarsız ve doğru cevabı işaretli kurar', () => {
    const o = buildOptions({ text: 'q', right: '5', wrong: ['3', '3', '7', '9', '11', '13'], sol: [] }, 5, rng(1));
    expect(o.options.length).toBe(5);
    expect(new Set(o.options).size).toBe(5);
    expect(o.options[o.right]).toBe('5');
    expect(o.options.map(Number)).toEqual([...o.options.map(Number)].sort((a, b) => a - b));
  });
});

describe('tarih', () => {
  it('olay kimlikleri tekil ve ders bağları planda var', () => {
    expect(new Set(EVENTS.map((e) => e.id)).size).toBe(EVENTS.length);
    const known = new Set(ORDER);
    const bad = EVENTS.flatMap((e) => (e.lessons ?? []).filter((l) => !known.has(l)).map((l) => `${e.id} → ${l}`));
    expect(bad).toEqual([]);
  });
});

describe('formülde Türkçe harf', () => {
  it('Ç ve ş bozulmaz, sözcük düz yazılır', async () => {
    const { math } = await import('../src/core/md');
    for (const src of ['Ç = 2\\pi r', '\\text{Çevre} = 12', 'a \\cdot ş', '\\text{iş} = 5'])
      expect(math(src).replace(/<[^>]+>/g, '')).not.toMatch(/\\c|\\text/);
    expect(math('\\cdot x')).toContain('⋅');
  });
});
