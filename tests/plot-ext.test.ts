// The newer plot features: parametric curves, a region between two graphs, an arrow field, π ticks, equal axes.
import { describe, expect, it } from 'vitest';
import { vizHtml } from '../src/viz';
import { num, withUnit } from '../src/viz/svg';

const clean = (html: string) => expect(html).not.toMatch(/NaN|Infinity|undefined/);

describe('plot: ek özellikler', () => {
  it('parametrik eğri çizilir ve ok ucu alır', () => {
    const html = vizHtml({ t: 'plot', x: [-2, 2], y: [-2, 2], equal: true, curves: [{ p: (t) => [Math.cos(t), Math.sin(t)], t: [0, 2 * Math.PI], arrow: true, label: 'çember' }] });
    clean(html);
    expect(html).toContain('çember');
    expect(html.match(/<path/g)!.length).toBeGreaterThanOrEqual(2);
  });

  it('equal: bir birim iki eksende aynı uzunlukta', () => {
    const html = vizHtml({ t: 'plot', x: [0, 4], y: [0, 1], equal: true, segs: [{ a: [0, 0], b: [1, 0] }, { a: [0, 0], b: [0, 1] }] });
    const seg = [...html.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="var\(--tone-info\)"/g)].map((m) => m.slice(1).map(Number));
    expect(seg).toHaveLength(2);
    expect(Math.abs(seg[0][2] - seg[0][0])).toBeCloseTo(Math.abs(seg[1][3] - seg[1][1]), 1);
  });

  it('iki eğri arası bölge ve birden çok bölge boyanır', () => {
    const html = vizHtml({ t: 'plot', x: [0, 2], y: [0, 4], area: { f: (x) => x * x, g: (x) => x, from: 0, to: 1 }, areas: [{ f: (x) => x, from: 1, to: 2, tone: 'info' }] });
    clean(html);
    expect(html.match(/fill-opacity="0.3"/g)).toHaveLength(2);
  });

  it('ok alanı: sıfır vektörde nokta, diğerlerinde ok', () => {
    const html = vizHtml({ t: 'plot', x: [-1, 1], y: [-1, 1], field: { f: (x, y) => [-y, x], n: 5 } });
    clean(html);
    expect(html.match(/<line/g)!.length).toBeGreaterThan(20);
  });

  it('π ölçeği etiketleri yazar', () => {
    const html = vizHtml({ t: 'plot', x: [-Math.PI, 2 * Math.PI], y: [-1.5, 1.5], piTicks: true, fns: [{ f: Math.sin }] });
    expect(html).toContain('>π/2<');
    expect(html).toContain('>3π/2<');
    expect(html).toContain('>2π<');
    expect(html).toContain('>−π<');
  });

  it('histogram sütunları bitişik', () => {
    const html = vizHtml({ t: 'chart', kind: 'hist', data: [{ label: '0', value: 1 }, { label: '1', value: 3 }, { label: '2', value: 2 }] });
    const xs = [...html.matchAll(/<rect x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
    expect(xs[0][0] + xs[0][1]).toBeCloseTo(xs[1][0], 1);
  });
});

describe('chart: çubuk rengi', () => {
  it('tek çubuk kendi rengini alır', () => {
    const s = vizHtml({ t: 'chart', kind: 'bar', data: [{ label: 'a', value: 2 }, { label: 'b', value: 3, tone: 'err' }] });
    const fills = [...s.matchAll(/<rect[^>]*fill="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(fills).size).toBeGreaterThan(1);
  });
});

describe('pullar ve dizi', () => {
  it('grup rengi verilebilir', () => {
    const a = vizHtml({ t: 'dots', groups: [3, 3], tones: ['acc', 'acc'] });
    const b = vizHtml({ t: 'dots', groups: [3, 3] });
    expect(a).not.toBe(b);
  });
  it('dizi alt yazısı gizlenebilir', () => {
    expect(vizHtml({ t: 'array', rows: 3, cols: 4 })).toContain('3 satır × 4 sütun');
    expect(vizHtml({ t: 'array', rows: 3, cols: 4, hideCount: true })).not.toContain('3 satır × 4 sütun');
  });
});

describe('geo: nokta rengi ve adsız nokta', () => {
  const base = { t: 'geo' as const, pts: { A: [0, 0] as [number, number], B: [2, 0] as [number, number], C: [1, 2] as [number, number] }, polys: ['ABC'] };
  it('renkli nokta büyük daire olur', () => {
    const a = vizHtml({ ...base, ptTone: { A: 'err' } });
    expect(a).toMatch(/r="7"/);
    clean(a);
  });
  it('adsız nokta çizilir ama adı yazılmaz', () => {
    const a = vizHtml({ ...base, noName: ['C'] });
    expect(a).not.toMatch(/>C</);
    expect(a).toMatch(/>A</);
  });
});

describe('tablo hücre rengi', () => {
  it('renkli hücre kendi sınıfını alır', () => {
    const a = vizHtml({ t: 'table', rows: [['1', { s: '0', tone: 'err' }]] });
    expect(a).toContain('class="td-err"');
    expect(a).toContain('>1<');
  });
});

describe('terazi', () => {
  it('uzun etiket için çizim genişler', () => {
    const w = (html: string) => Number(/viewBox="0 0 ([\d.]+)/.exec(html)?.[1]);
    expect(w(vizHtml({ t: 'balance', left: '1 kg', right: '500 g' }))).toBe(300);
    expect(w(vizHtml({ t: 'balance', left: '4 kg + 500 g', right: '4500 g' }))).toBeGreaterThan(300);
  });
});

describe('sayı doğrusu: çentik yazısı', () => {
  it('sayının yerine yazı yazılır', () => {
    const a = vizHtml({ t: 'numline', min: 0, max: 4, tickText: [{ x: 2, s: '3:25' }] });
    expect(a).toContain('3:25');
    expect(a).not.toMatch(/>2</);
  });
});

describe('grafik: sabit üst sınır', () => {
  it('yMax verilince eksen ona kadar çıkar', () => {
    const a = vizHtml({ t: 'chart', kind: 'bar', data: [{ label: 'a', value: 2 }], yMax: 10 });
    expect(a).toMatch(/>10</);
  });
});

describe('plot: çıplak çizim ve gizli sayılar', () => {
  const base = { t: 'plot' as const, x: [-2, 2] as [number, number], y: [-2, 2] as [number, number], fns: [{ f: (x: number) => x }] };
  it('bare: eksen ve sayı yok', () => {
    const a = vizHtml({ ...base, bare: true });
    expect(a).not.toMatch(/>1</);
    clean(a);
  });
  it('hideNums: yalnız o eksenin sayıları gizlenir', () => {
    const a = vizHtml({ ...base, tick: 1, hideNums: ['y'] });
    const b = vizHtml({ ...base, tick: 1 });
    expect((a.match(/>1</g) ?? []).length).toBeLessThan((b.match(/>1</g) ?? []).length);
  });
});

describe('plot: nokta kırpma ve açıklama köşesi', () => {
  it('pencere dışındaki nokta çizilmez', () => {
    const a = vizHtml({ t: 'plot', x: [0, 2], y: [0, 2], pts: [{ x: 1, y: 1, label: 'İÇ' }, { x: 5, y: 1, label: 'DIŞ' }] });
    expect(a).toContain('İÇ');
    expect(a).not.toContain('DIŞ');
  });
  it('açıklama sağ alta taşınabilir', () => {
    const tl = vizHtml({ t: 'plot', x: [0, 2], y: [0, 2], fns: [{ f: (x) => x, label: 'doğru' }] });
    const br = vizHtml({ t: 'plot', x: [0, 2], y: [0, 2], fns: [{ f: (x) => x, label: 'doğru' }], legend: 'br' });
    expect(tl).not.toBe(br);
    clean(br);
  });
});

describe('daire grafiği: dilim rengi', () => {
  it('tone verilen dilim o rengi alır', () => {
    const a = vizHtml({ t: 'chart', kind: 'pie', data: [{ label: 'Kırmızı', value: 2, tone: 'err' }, { label: 'Mavi', value: 1, tone: 'info' }] });
    const b = vizHtml({ t: 'chart', kind: 'pie', data: [{ label: 'Kırmızı', value: 2 }, { label: 'Mavi', value: 1 }] });
    expect(a).not.toBe(b);
    clean(a);
  });
});

describe('grafik: değerleri gizleme', () => {
  it('hideValues ile çubuk üstü sayı yazılmaz', () => {
    const d = [{ label: 'a', value: 37 }, { label: 'b', value: 5 }];
    expect(vizHtml({ t: 'chart', kind: 'bar', data: d })).toMatch(/>37</);
    expect(vizHtml({ t: 'chart', kind: 'bar', data: d, hideValues: true })).not.toMatch(/>37</);
  });
});

describe('koordinat: geniş y sayıları', () => {
  it('dört basamaklı y sayıları için sol boşluk büyür', () => {
    const narrow = vizHtml({ t: 'plot', x: [0, 10], y: [0, 10] });
    const wide = vizHtml({ t: 'plot', x: [0, 10], y: [0, 4000] });
    const firstX = (h: string) => Number(/<line x1="([\d.]+)"/.exec(h)![1]);
    expect(firstX(wide)).toBeGreaterThan(firstX(narrow));
  });
});

describe('sayı biçimi ve sayı doğrusu uçları', () => {
  it('10 000 ve üstü binlik boşlukla yazılır', () => {
    expect(num(2400000)).toBe('2\u202f400\u202f000');
    expect(num(1000)).toBe('1000');
    expect(num(-12345.5)).toBe('−12\u202f345,5');
  });
  it('sayı doğrusunun ucundaki uzun sayı çizimin içinde kalır', () => {
    const h = vizHtml({ t: 'numline', min: 2400000, max: 2500000, step: 100000 });
    const xs = [...h.matchAll(/<text x="([\d.]+)"/g)].map((m) => Number(m[1]));
    expect(Math.min(...xs)).toBeGreaterThan(20);
    expect(Math.max(...xs)).toBeLessThan(320);
  });
});

describe('kesir şeridi', () => {
  it('uzun etiketle şerit kısalır, etiket çizimin içinde kalır', () => {
    const h = vizHtml({ t: 'frac', items: [{ n: 9, d: 10, label: 'doğru %90 oranı' }] });
    const x = Number(/<text x="([\d.]+)"[^>]*text-anchor="start"/.exec(h)?.[1] ?? /<text x="([\d.]+)"/.exec(h)![1]);
    expect(x + 15 * 9).toBeLessThan(345);
  });
  it('100 parçalı şerit ince çizgilerle çizilir', () => {
    const h = vizHtml({ t: 'frac', items: [{ n: 37, d: 100 }] });
    clean(h);
    expect((h.match(/<rect/g) ?? []).length).toBeLessThan(10);
  });
});

describe('koordinat: eksen adımı', () => {
  const ys = (h: string) => [...h.matchAll(/text-anchor="end"[^>]*>([^<]+)</g)].map((m) => m[1]);
  it('x için büyük tick, kısa y ekseninde sayıları silmez', () => {
    expect(ys(vizHtml({ t: 'plot', x: [0, 120], y: [0, 5], tick: 20 })).length).toBeGreaterThan(2);
  });
  it('yTick yalnız y eksenini ayarlar', () => {
    expect(ys(vizHtml({ t: 'plot', x: [0, 120], y: [0, 6], tick: 20, yTick: 2 }))).toEqual(expect.arrayContaining(['2', '4', '6']));
  });
});

describe('kareli kâğıt', () => {
  it('küçük ızgara en az 220 birim geniş çizilir; not sığar', () => {
    const h = vizHtml({ t: 'grid', w: 4, h: 3, note: 'Her kare 1 birim; boyalı alan kaç birim?' });
    const w = Number(/viewBox="0 0 ([\d.]+)/.exec(h)![1]);
    expect(w).toBeGreaterThanOrEqual('Her kare 1 birim; boyalı alan kaç birim?'.length * 7);
  });
  it('tek kareye ton verilir', () => {
    const h = vizHtml({ t: 'grid', w: 3, h: 1, cells: [[0, 0, 'ok'], [1, 0]] });
    clean(h);
    expect(h).toContain('--tone-ok');
  });
});

describe('alçak çizim (short)', () => {
  const vh = (h: string) => Number(/viewBox="0 0 [\d.]+ ([\d.]+)"/.exec(h)![1]);
  it('koordinat ve çubuk grafiği alçalır', () => {
    expect(vh(vizHtml({ t: 'plot', x: [0, 5], y: [0, 5], short: true }))).toBeLessThan(vh(vizHtml({ t: 'plot', x: [0, 5], y: [0, 5] })));
    const d = [{ label: 'a', value: 3 }];
    expect(vh(vizHtml({ t: 'chart', kind: 'bar', data: d, short: true }))).toBeLessThan(vh(vizHtml({ t: 'chart', kind: 'bar', data: d })));
  });
});

describe('sürgü değeri ve birim', () => {
  it('sözcük birimi boşlukla, simge birimi bitişik yazılır', () => {
    expect(withUnit(60, 'bin TL')).toBe('60\u00a0bin TL');
    expect(withUnit(5, 'cm')).toBe('5\u00a0cm');
    expect(withUnit(45, '°')).toBe('45°');
    expect(withUnit(3, ' cm')).toBe('3 cm');
    expect(withUnit(7)).toBe('7');
  });
});

describe('sayı doğrusu: açık uçtaki işaret', () => {
  it('açık uçtaki işaret boş daire kalır, kapalı uçtaki dolu', () => {
    const h = vizHtml({ t: 'numline', min: 0, max: 10, ranges: [{ from: 2, to: 7, openFrom: true }], marks: [{ x: 2, label: 'a' }, { x: 7, label: 'b' }] });
    const circles = [...h.matchAll(/<circle[^>]*>/g)].map((m) => m[0]);
    expect(circles.filter((c) => c.includes('var(--board)')).length).toBe(2);
  });
});
