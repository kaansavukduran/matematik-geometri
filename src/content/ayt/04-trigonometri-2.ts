// AYT · Trigonometri: formüller ve denklemler
import type { Dyn, Lesson, Visual } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, simp, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** wrong options: different from the right one and from each other */
const others = (right: string, cands: (string | null)[], n = 4): string[] => {
  const out: string[] = [];
  for (const c of cands) if (c !== null && c !== right && !out.includes(c)) out.push(c);
  return out.slice(0, n);
};
const $ = (s: string): string => `$${s}$`;
/** k·π/d in LaTeX: piTex(3, 4) = '\frac{3\pi}{4}' */
function piTex(n: number, d = 1): string {
  if (n === 0) return '0';
  const f = simp(n, d);
  const a = Math.abs(f.n);
  const top = a === 1 ? '\\pi' : `${a}\\pi`;
  return (f.n < 0 ? '-' : '') + (f.d === 1 ? top : `\\frac{${top}}{${f.d}}`);
}
const rad = (d: number): number => (d * Math.PI) / 180;
const norm = (d: number): number => ((d % 360) + 360) % 360;
const refA = (d: number): number => {
  const a = norm(d);
  return a <= 90 ? a : a <= 180 ? 180 - a : a <= 270 ? a - 180 : 360 - a;
};
const clean = (x: number): number => (Math.abs(x) < 1e-9 ? 0 : x);
type Fn = 'sin' | 'cos' | 'tan' | 'cot';
function val(f: Fn, d: number): number {
  const s = clean(Math.sin(rad(d)));
  const c = clean(Math.cos(rad(d)));
  if (f === 'sin') return s;
  if (f === 'cos') return c;
  if (f === 'tan') return c === 0 ? NaN : s / c;
  return s === 0 ? NaN : c / s;
}
const deg = (d: number): string => `${tex(d)}^\\circ`;
const fnTex = (f: string): string => `\\${f}`;
const neg = (t: string): string => (t === '0' ? '0' : t.startsWith('-') ? t.slice(1) : `-${t}`);
type F2 = [number, number];
const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
];

/** (n/d)·√m with m square-free */
interface Surd {
  n: number;
  d: number;
  m: number;
}
function mkSurd(n: number, d: number, m: number): Surd {
  let out = 1;
  let inside = m;
  for (let i = 2; i * i <= inside; i++)
    while (inside % (i * i) === 0) {
      out *= i;
      inside /= i * i;
    }
  const f = simp(n * out, d);
  return { n: f.n, d: f.d, m: f.n === 0 ? 1 : inside };
}
const sMul = (a: Surd, b: Surd): Surd => mkSurd(a.n * b.n, a.d * b.d, a.m * b.m);
const sDiv = (a: Surd, b: Surd): Surd => mkSurd(a.n * b.d, a.d * b.n * b.m, a.m * b.m);
const sScale = (a: Surd, n: number, d = 1): Surd => mkSurd(a.n * n, a.d * d, a.m);
function sTex(a: Surd): string {
  if (a.m === 1) return fr(a.n, a.d);
  const k = Math.abs(a.n);
  const top = `${k === 1 ? '' : k}\\sqrt{${a.m}}`;
  return (a.n < 0 ? '-' : '') + (a.d === 1 ? top : `\\frac{${top}}{${a.d}}`);
}
const SIN_S: Record<number, Surd> = { 0: { n: 0, d: 1, m: 1 }, 30: { n: 1, d: 2, m: 1 }, 45: { n: 1, d: 2, m: 2 }, 60: { n: 1, d: 2, m: 3 }, 90: { n: 1, d: 1, m: 1 } };
const TAN_S: Record<number, Surd> = { 0: { n: 0, d: 1, m: 1 }, 30: { n: 1, d: 3, m: 3 }, 45: { n: 1, d: 1, m: 1 }, 60: { n: 1, d: 1, m: 3 } };
/** exact value of sin, cos, tan, cot at a multiple of 30° or 45°; null where it is not defined */
function surdOf(f: Fn, d: number): Surd | null {
  const v = val(f, d);
  if (!Number.isFinite(v)) return null;
  const r = refA(d);
  const base = f === 'sin' ? SIN_S[r] : f === 'cos' ? SIN_S[90 - r] : f === 'tan' ? TAN_S[r] : TAN_S[90 - r];
  return v < 0 ? { ...base, n: -base.n } : base;
}
const exact = (f: Fn, d: number): string | null => {
  const s = surdOf(f, d);
  return s ? sTex(s) : null;
};
const SPECIAL = ['\\frac{1}{2}', '-\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '-\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '-\\frac{\\sqrt{3}}{2}', '1', '-1', '\\sqrt{3}', '-\\sqrt{3}', '\\frac{\\sqrt{3}}{3}', '-\\frac{\\sqrt{3}}{3}', '0'];
const add = (a: F2, b: F2): F2 => {
  const f = simp(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
  return [f.n, f.d];
};
const mul = (a: F2, b: F2): F2 => {
  const f = simp(a[0] * b[0], a[1] * b[1]);
  return [f.n, f.d];
};
const dvd = (a: F2, b: F2): F2 => {
  const f = simp(a[0] * b[1], a[1] * b[0]);
  return [f.n, f.d];
};
const frT = (a: F2): string => fr(a[0], a[1]);
/** a / b, or [1, 0] (skipped by fracQ) when b is 0 */
const sdv = (a: F2, b: F2): F2 => (b[0] === 0 ? [1, 0] : dvd(a, b));

// ---------------------------------------------------------------- Toplam ve fark formülleri
/** sin, cos, tan of 15°, 75°, 105°, ... */
const S15 = '\\frac{\\sqrt{6} - \\sqrt{2}}{4}';
const S75 = '\\frac{\\sqrt{6} + \\sqrt{2}}{4}';
const T15 = '2 - \\sqrt{3}';
const T75 = '2 + \\sqrt{3}';
const negT = (t: string): string => (t === T15 ? '\\sqrt{3} - 2' : t === T75 ? '-2 - \\sqrt{3}' : neg(t));
function exact15(f: 'sin' | 'cos' | 'tan', d: number): string {
  const r = refA(d);
  const base = f === 'tan' ? (r === 15 ? T15 : T75) : (f === 'sin') === (r === 15) ? S15 : S75;
  return val(f, d) < 0 ? negT(base) : base;
}

const toplamFark: Lesson = {
  id: 'ayt-toplam-fark',
  goal: 'sin(a ± b), cos(a ± b) ve tan(a ± b) formüllerini kullanarak 15°, 75°, 105° gibi açıların değerlerini ve toplam biçimindeki ifadeleri bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\sin 75^\\circ$ kaçtır? $75^\\circ = 45^\\circ + 30^\\circ$; akla gelen ilk fikir $\\sin 45^\\circ + \\sin 30^\\circ$.\n\nBu yanlıştır: $\\frac{\\sqrt{2}}{2} + \\frac{1}{2} \\approx 1{,}21$ eder, oysa sinüs $1$\'i geçemez. Toplamın sinüsü için başka bir kural gerekir.',
      viz: { t: 'ucircle', deg: 75, show: ['sin'] },
    },
    {
      k: 'explain',
      text: 'Birim çemberde $P(\\cos a, \\sin a)$ ve $Q(\\cos b, \\sin b)$ noktalarını al. İki kol arasındaki açı $a - b$ olur.\n\n$|PQ|$ uzaklığını iki yoldan yazacağız: koordinatlarla ve çemberi $Q$ noktası $(1, 0)$ noktasına gelecek kadar döndürerek. Dönme uzaklığı değiştirmez.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], P: [Math.cos(rad(115)), Math.sin(rad(115))], Q: [Math.cos(rad(30)), Math.sin(rad(30))] },
        circles: [{ c: 'O', r: 1, tone: 'dim' }],
        segs: [{ s: 'OP', tone: 'info' }, { s: 'OQ', tone: 'ok' }, { s: 'PQ', tone: 'warn', label: '?' }],
        angles: [{ a: 'QOP', label: 'a − b' }],
        hide: ['O'],
        axes: true,
      },
    },
    {
      k: 'example',
      text: '$\\cos(a - b)$ kuralını çıkar.',
      lines: [
        'Koordinatlarla: $|PQ|^2 = (\\cos a - \\cos b)^2 + (\\sin a - \\sin b)^2$',
        'Aç ve $\\sin^2 + \\cos^2 = 1$ kullan: $|PQ|^2 = 2 - 2(\\cos a \\cos b + \\sin a \\sin b)$',
        'Çemberi $b$ kadar geri döndür: $Q$ noktası $(1, 0)$, $P$ noktası $(\\cos(a - b), \\sin(a - b))$ olur.',
        'Yeniden yaz: $|PQ|^2 = (\\cos(a - b) - 1)^2 + \\sin^2(a - b) = 2 - 2\\cos(a - b)$',
        'İki sonucu eşitle: $\\cos(a - b) = \\cos a \\cos b + \\sin a \\sin b$',
      ],
    },
    {
      k: 'explain',
      text: 'Kuralda $b$ yerine $-b$ yaz: $\\cos(a + b) = \\cos a \\cos b - \\sin a \\sin b$. Sinüse geçmek için $\\sin x = \\cos(90^\\circ - x)$ kullan:\n\n$$\\sin(a \\pm b) = \\sin a \\cos b \\pm \\cos a \\sin b$$\n\nKosinüste işaret ters döner, sinüste aynı kalır.',
      viz: {
        t: 'table',
        head: ['', 'Açılım'],
        rows: [
          ['$\\sin(a + b)$', '$\\sin a \\cos b + \\cos a \\sin b$'],
          ['$\\sin(a - b)$', '$\\sin a \\cos b - \\cos a \\sin b$'],
          ['$\\cos(a + b)$', '$\\cos a \\cos b - \\sin a \\sin b$'],
          ['$\\cos(a - b)$', '$\\cos a \\cos b + \\sin a \\sin b$'],
        ],
      },
      rule: '$\\sin(a \\pm b) = \\sin a \\cos b \\pm \\cos a \\sin b$ ve $\\cos(a \\pm b) = \\cos a \\cos b \\mp \\sin a \\sin b$.',
    },
    {
      k: 'quiz',
      text: '$\\sin 75^\\circ$ kaçtır?',
      options: ['$\\frac{\\sqrt{6} - \\sqrt{2}}{4}$', '$\\frac{\\sqrt{2} + 1}{2}$', '$\\frac{\\sqrt{6} + \\sqrt{2}}{4}$', '$\\frac{\\sqrt{3} + 1}{4}$', '$\\frac{\\sqrt{6}}{4}$'],
      answer: 2,
      why: '$\\sin 45^\\circ \\cos 30^\\circ + \\cos 45^\\circ \\sin 30^\\circ = \\frac{\\sqrt{6}}{4} + \\frac{\\sqrt{2}}{4}$. $\\frac{\\sqrt{2} + 1}{2}$ diyen sinüsleri toplamıştır; ilk şık $\\sin 15^\\circ$ değeridir.',
    },
    {
      k: 'explain',
      text: 'Tanjant için $\\tan(a + b) = \\frac{\\sin(a + b)}{\\cos(a + b)}$ yaz. Payı ve paydayı $\\cos a \\cos b$ ile böl:\n\n$$\\tan(a \\pm b) = \\frac{\\tan a \\pm \\tan b}{1 \\mp \\tan a \\tan b}$$\n\n$\\pm$ "artı eksi", $\\mp$ "eksi artı" diye okunur: paydada işaret terstir.',
      rule: '$\\tan(a \\pm b) = \\frac{\\tan a \\pm \\tan b}{1 \\mp \\tan a \\tan b}$',
    },
    {
      k: 'quiz',
      text: '$\\sin 40^\\circ \\cos 20^\\circ + \\cos 40^\\circ \\sin 20^\\circ$ işleminin sonucu kaçtır?',
      options: ['$\\frac{1}{2}$', '$\\frac{\\sqrt{3}}{2}$', '$\\frac{\\sqrt{2}}{2}$', '$1$', '$\\frac{\\sqrt{3}}{3}$'],
      answer: 1,
      why: 'Bu, $\\sin(40^\\circ + 20^\\circ) = \\sin 60^\\circ = \\frac{\\sqrt{3}}{2}$ açılımıdır. $\\frac{1}{2}$ diyen $\\cos 60^\\circ$ değerini almıştır.',
    },
    {
      k: 'example',
      text: '$\\tan 15^\\circ$ değerini bul.',
      lines: [
        '$15^\\circ = 45^\\circ - 30^\\circ$',
        '$\\tan 15^\\circ = \\frac{\\tan 45^\\circ - \\tan 30^\\circ}{1 + \\tan 45^\\circ \\tan 30^\\circ} = \\frac{1 - \\frac{\\sqrt{3}}{3}}{1 + \\frac{\\sqrt{3}}{3}}$',
        'Pay ve paydayı $3$ ile çarp: $\\frac{3 - \\sqrt{3}}{3 + \\sqrt{3}}$',
        'Pay ve paydayı $3 - \\sqrt{3}$ ile çarp: $\\frac{(3 - \\sqrt{3})^2}{9 - 3} = \\frac{12 - 6\\sqrt{3}}{6}$',
        'Sonuç: $\\tan 15^\\circ = 2 - \\sqrt{3}$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\sin(a + b) \\ne \\sin a + \\sin b$. Sinüs toplama üzerine dağılmaz.\n\nİşaretleri karıştırma: $\\cos(a + b)$ açılımında eksi, $\\cos(a - b)$ açılımında artı vardır. Tanjantta paydadaki işaret paydakinin tersidir.',
    },
    {
      k: 'input',
      text: '$a$ ve $b$ dar açılar, $\\tan a = \\frac{1}{2}$ ve $\\tan b = \\frac{1}{3}$ olduğuna göre $a + b$ kaç derecedir?',
      answer: 45,
      unit: '°',
      hints: ['Önce $\\tan(a + b)$ değerini bul.', 'Paydada $1 - \\tan a \\tan b = 1 - \\frac{1}{6}$ var.'],
      solution: '$\\tan(a + b) = \\frac{\\frac{1}{2} + \\frac{1}{3}}{1 - \\frac{1}{6}} = \\frac{5/6}{5/6} = 1$. İki dar açının toplamı $180^\\circ$\'den küçük ve tanjantı $1$: $a + b = 45^\\circ$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MS 150 dolayı',
      who: 'Batlamyus',
      text: 'İskenderiyeli Batlamyus, *Almagest* adlı eserinde yarım derecelik adımlarla bir kiriş tablosu verdi. Tabloyu kurarken kullandığı bağıntı, bugünkü toplam ve fark formüllerine denktir.\n\nBilinen birkaç kirişten yenilerini böyle üretti. Bu tablo 1400 yıl boyunca gök biliminde kullanıldı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bilgisayar oyununda bir nesne önce $a$, sonra $b$ açısı kadar dönerse yeni konumu $\\cos(a + b)$ ve $\\sin(a + b)$ ile, yani bu formüllerle hesaplanır.\n\nRadyo vericileri iki dalgayı çarparak yeni frekanslar üretir; hesap yine bu açılımlarla yapılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\sin(a \\pm b) = \\sin a \\cos b \\pm \\cos a \\sin b$\n- $\\cos(a \\pm b) = \\cos a \\cos b \\mp \\sin a \\sin b$\n- $\\tan(a \\pm b) = \\frac{\\tan a \\pm \\tan b}{1 \\mp \\tan a \\tan b}$\n\nKarıştırma: $\\sin(a + b)$, $\\sin a + \\sin b$ değildir; kosinüs açılımında işaret ters döner.',
    },
  ],
  gens: [
    // 15°, 75°, 105°, ...
    (r, lv) => {
      const d = lv === 1 ? r.pick([15, 75]) : r.pick([105, 165, 195, 255, 285, 345]);
      const f: 'sin' | 'cos' | 'tan' = lv === 3 ? r.pick(['tan', 'tan', 'sin', 'cos'] as const) : r.pick(['sin', 'cos'] as const);
      const right = exact15(f, d);
      const R = refA(d);
      const other = f === 'tan' ? (right === T15 || right === negT(T15) ? T75 : T15) : right.includes('- \\sqrt{2}') ? S75 : S15;
      const naive = f === 'tan' ? ['\\frac{\\sqrt{3}}{3}', '1 + \\sqrt{3}', '\\sqrt{3} - 1'] : ['\\frac{\\sqrt{2} + 1}{2}', '\\frac{\\sqrt{3} - 1}{2}', '\\frac{\\sqrt{6}}{4}'];
      const sol: string[] = [];
      if (d !== R) sol.push(`$${deg(d)}$ açısı dar açı olarak $${deg(R)}$ ile yazılır; bu bölgede $${fnTex(f)}$ ${val(f, d) > 0 ? 'pozitif' : 'negatif'}.`);
      const pm = R === 15 ? '-' : '+';
      if (f === 'tan') sol.push(`$\\tan ${deg(R)} = \\frac{1 ${pm} \\frac{\\sqrt{3}}{3}}{1 ${pm === '-' ? '+' : '-'} \\frac{\\sqrt{3}}{3}} = ${R === 15 ? T15 : T75}$`);
      else if (f === 'sin') sol.push(`$\\sin(45^\\circ ${pm} 30^\\circ) = \\frac{\\sqrt{2}}{2} \\cdot \\frac{\\sqrt{3}}{2} ${pm} \\frac{\\sqrt{2}}{2} \\cdot \\frac{1}{2} = ${R === 15 ? S15 : S75}$`);
      else sol.push(`$\\cos(45^\\circ ${pm} 30^\\circ) = \\frac{\\sqrt{2}}{2} \\cdot \\frac{\\sqrt{3}}{2} ${pm === '-' ? '+' : '-'} \\frac{\\sqrt{2}}{2} \\cdot \\frac{1}{2} = ${R === 15 ? S75 : S15}$`);
      sol.push(`Sonuç: $${fnTex(f)} ${deg(d)} = ${right}$`);
      return mcq({
        text: `$${fnTex(f)} ${deg(d)}$ kaçtır?`,
        right: $(right),
        wrong: others($(right), [negT(right), other, negT(other), ...naive].map($)),
        sol,
      });
    },
    // recognise an expansion
    (r, lv) => {
      for (;;) {
        const T = r.pick([30, 45, 60, 90, 120, 135, 150]);
        const sum = r.bool();
        const kind = lv === 3 ? r.pick(['tan', 'hidden']) : r.pick(['sin', 'cos']);
        let a = 0;
        let b = 0;
        if (sum) {
          a = r.int(1, T / 5 - 1) * 5;
          b = T - a;
        } else {
          b = r.int(1, 12) * 5;
          a = T + b;
        }
        if (a === b || a >= 180 || [30, 45, 60, 90].includes(a) || [30, 45, 60, 90].includes(b)) continue;
        if (kind === 'tan' && (T === 90 || a === 90 || b === 90)) continue;
        if (kind === 'hidden' && a >= 90) continue;
        const A = deg(a);
        const B = deg(b);
        const s = sum ? '+' : '-';
        let expr = '';
        let fn: Fn = 'sin';
        let name = '';
        if (kind === 'sin') {
          expr = `\\sin ${A} \\cos ${B} ${s} \\cos ${A} \\sin ${B}`;
          fn = 'sin';
          name = `\\sin(a ${s} b)`;
        } else if (kind === 'cos') {
          expr = `\\cos ${A} \\cos ${B} ${sum ? '-' : '+'} \\sin ${A} \\sin ${B}`;
          fn = 'cos';
          name = `\\cos(a ${s} b)`;
        } else if (kind === 'tan') {
          expr = `\\frac{\\tan ${A} ${s} \\tan ${B}}{1 ${sum ? '-' : '+'} \\tan ${A} \\tan ${B}}`;
          fn = 'tan';
          name = `\\tan(a ${s} b)`;
        } else {
          // cos a written as sin(90° − a)
          expr = `\\sin ${A} \\cos ${B} ${s} \\sin ${deg(90 - a)} \\sin ${B}`;
          fn = 'sin';
          name = `\\sin(a ${s} b)`;
        }
        const right = exact(fn, T);
        if (right === null) continue;
        const wrongFn: Fn = fn === 'sin' ? 'cos' : fn === 'cos' ? 'sin' : 'cot';
        const sol = [`Bu ifade $${name}$ açılımıdır (${'$a = ' + A + '$, $b = ' + B + '$'}).`];
        if (kind === 'hidden') sol.unshift(`$\\sin ${deg(90 - a)} = \\cos ${A}$ (tümler açılar).`);
        sol.push(`$${fnTex(fn)}(${A} ${s} ${B}) = ${fnTex(fn)} ${deg(T)} = ${right}$`);
        return mcq({
          text: `$${expr}$ işleminin sonucu kaçtır?`,
          right: $(right),
          wrong: others($(right), [exact(wrongFn, T), neg(right), exact(fn, 180 - T), ...r.shuffle(SPECIAL)].map((x) => (x === null ? null : $(x)))),
          sol,
        });
      }
    },
    // tan(a ± b) with given tangents
    (r, lv) => {
      const POOL: F2[] = [
        [1, 2],
        [1, 3],
        [2, 3],
        [3, 4],
        [2, 1],
        [3, 1],
        [4, 3],
        [1, 4],
        [3, 2],
        [4, 1],
        [5, 1],
      ];
      for (;;) {
        const ta: F2 = lv === 1 ? [r.int(1, 5), 1] : r.pick(POOL);
        const tb: F2 = lv === 1 ? [r.int(1, 5), 1] : r.pick(POOL);
        if (ta[0] * tb[1] === tb[0] * ta[1]) continue;
        const prod = mul(ta, tb);
        if (lv === 3) {
          // tan(a + b) is given, tan b is asked
          if (prod[0] === prod[1]) continue;
          const T = dvd(add(ta, tb), add([1, 1], [-prod[0], prod[1]]));
          return fracQ({
            text: `$\\tan(a + b) = ${frT(T)}$ ve $\\tan a = ${frT(ta)}$ olduğuna göre $\\tan b$ kaçtır?`,
            ans: tb,
            wrong: [sdv(add(T, [-ta[0], ta[1]]), add([1, 1], [-mul(T, ta)[0], mul(T, ta)[1]])), add(T, [-ta[0], ta[1]]), sdv(add(T, ta), add([1, 1], mul(T, ta))), dvd(T, ta), mul(T, ta)],
            sol: [`$\\tan b = x$ de: $\\frac{${frT(ta)} + x}{1 - ${frT(ta)}x} = ${frT(T)}$`, `İçler dışlar: $${frT(ta)} + x = ${frT(T)} ${mul(T, ta)[0] < 0 ? '+' : '-'} ${frT([Math.abs(mul(T, ta)[0]), mul(T, ta)[1]])}x$`, `$${frT(add([1, 1], mul(T, ta)))}x = ${frT(add(T, [-ta[0], ta[1]]))}$`, `$\\tan b = ${frT(tb)}$`],
          });
        }
        const plus = lv === 1 || r.bool();
        const den = add([1, 1], [plus ? -prod[0] : prod[0], prod[1]]);
        if (den[0] === 0) continue;
        const top = add(ta, [plus ? tb[0] : -tb[0], tb[1]]);
        const ans = dvd(top, den);
        const wrongDen = add([1, 1], [plus ? prod[0] : -prod[0], prod[1]]);
        return fracQ({
          text: `$\\tan a = ${frT(ta)}$ ve $\\tan b = ${frT(tb)}$ olduğuna göre $\\tan(a ${plus ? '+' : '-'} b)$ kaçtır?`,
          ans,
          wrong: [wrongDen[0] === 0 ? top : dvd(top, wrongDen), top, [-ans[0], ans[1]], dvd(add(ta, [plus ? -tb[0] : tb[0], tb[1]]), den)],
          sol: [`$\\tan(a ${plus ? '+' : '-'} b) = \\frac{\\tan a ${plus ? '+' : '-'} \\tan b}{1 ${plus ? '-' : '+'} \\tan a \\tan b}$`, `Pay: $${frT(ta)} ${plus ? '+' : '-'} ${frT(tb)} = ${frT(top)}$`, `Payda: $1 ${plus ? '-' : '+'} ${frT(prod)} = ${frT(den)}$`, `Sonuç: $${frT(ans)}$`],
        });
      }
    },
  ],
};

// ---------------------------------------------------------------- İki kat açı formülleri
const ikiKat: Lesson = {
  id: 'ayt-iki-kat',
  goal: 'sin 2a, cos 2a ve tan 2a formüllerini toplam formülünden çıkarabilir, onları ve yarım açı formüllerini sorularda kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\sin 2a = 2\\sin a$ olur mu? $a = 90^\\circ$ için dene: $\\sin 180^\\circ = 0$, ama $2\\sin 90^\\circ = 2$.\n\nOlmaz; grafikleri de farklıdır. Doğru kural toplam formülünden gelir: $2a$ açısı $a + a$ demektir.',
      viz: {
        t: 'plot',
        x: [0, 6.4],
        y: [-2.3, 2.6],
        fns: [
          { f: (x) => Math.sin(2 * x), label: 'y = sin 2x', tone: 'acc' },
          { f: (x) => 2 * Math.sin(x), label: 'y = 2 sin x', tone: 'info', dash: true },
        ],
      },
    },
    {
      k: 'explain',
      text: '$\\sin(a + b)$ formülünde $b = a$ al:\n\n$$\\sin 2a = \\sin a \\cos a + \\cos a \\sin a = 2\\sin a \\cos a$$\n\nBu eşitlik her açı için doğrudur. Örnek: $\\sin 60^\\circ = 2 \\sin 30^\\circ \\cos 30^\\circ = 2 \\cdot \\frac{1}{2} \\cdot \\frac{\\sqrt{3}}{2}$.',
      rule: '$\\sin 2a = 2\\sin a \\cos a$',
    },
    {
      k: 'explain',
      text: '$\\cos(a + b)$ formülünde $b = a$ al: $\\cos 2a = \\cos^2 a - \\sin^2 a$.\n\n$\\sin^2 a = 1 - \\cos^2 a$ yazınca $2\\cos^2 a - 1$, $\\cos^2 a = 1 - \\sin^2 a$ yazınca $1 - 2\\sin^2 a$ çıkar. Soruda hangisi verilmişse o biçimi seç.',
      viz: { t: 'table', head: ['$\\cos 2a$ için üç biçim'], rows: [['$\\cos^2 a - \\sin^2 a$'], ['$2\\cos^2 a - 1$'], ['$1 - 2\\sin^2 a$']] },
      rule: '$\\cos 2a = \\cos^2 a - \\sin^2 a = 2\\cos^2 a - 1 = 1 - 2\\sin^2 a$',
    },
    {
      k: 'quiz',
      text: '$\\sin 15^\\circ \\cos 15^\\circ$ işleminin sonucu kaçtır?',
      options: ['$\\frac{1}{2}$', '$\\frac{1}{4}$', '$\\frac{\\sqrt{3}}{4}$', '$\\frac{\\sqrt{3}}{2}$', '$\\frac{1}{8}$'],
      answer: 1,
      why: '$\\sin 15^\\circ \\cos 15^\\circ = \\frac{1}{2} \\cdot 2\\sin 15^\\circ \\cos 15^\\circ = \\frac{1}{2}\\sin 30^\\circ = \\frac{1}{4}$. $\\frac{1}{2}$ diyen $\\frac{1}{2}$ katsayısını unutmuştur.',
    },
    {
      k: 'explain',
      text: '$\\tan(a + b)$ formülünde $b = a$ al:\n\n$$\\tan 2a = \\frac{2\\tan a}{1 - \\tan^2 a}$$\n\n$\\tan a = 1$ ise payda $0$ olur. Bu beklenen bir sonuçtur: $a = 45^\\circ$ için $2a = 90^\\circ$ ve $\\tan 90^\\circ$ tanımsızdır.',
      rule: '$\\tan 2a = \\frac{2\\tan a}{1 - \\tan^2 a}$',
    },
    {
      k: 'example',
      text: '$a$ dar açı ve $\\sin a = \\frac{3}{5}$ olduğuna göre $\\sin 2a$, $\\cos 2a$ ve $\\tan 2a$ değerlerini bul.',
      lines: [
        'Dik üçgen: karşı $3$, hipotenüs $5$, komşu $4$. $\\cos a = \\frac{4}{5}$',
        '$\\sin 2a = 2 \\cdot \\frac{3}{5} \\cdot \\frac{4}{5} = \\frac{24}{25}$',
        '$\\cos 2a = 1 - 2 \\cdot \\frac{9}{25} = \\frac{7}{25}$',
        '$\\tan 2a = \\frac{\\sin 2a}{\\cos 2a} = \\frac{24}{7}$',
        'Denetim: $\\tan a = \\frac{3}{4}$ ve $\\frac{2 \\cdot \\frac{3}{4}}{1 - \\frac{9}{16}} = \\frac{3/2}{7/16} = \\frac{24}{7}$',
      ],
    },
    {
      k: 'quiz',
      text: '$\\cos^2 15^\\circ - \\sin^2 15^\\circ$ işleminin sonucu kaçtır?',
      options: ['$\\frac{1}{2}$', '$1$', '$\\frac{\\sqrt{3}}{2}$', '$\\frac{\\sqrt{2}}{2}$', '$0$'],
      answer: 2,
      why: 'Bu, $\\cos 2a$ açılımıdır: $\\cos 30^\\circ = \\frac{\\sqrt{3}}{2}$. $1$ diyen bunu Pisagor özdeşliği sanmıştır; orada artı vardır.',
    },
    {
      k: 'explain',
      text: '$\\cos 2a = 2\\cos^2 a - 1$ ve $\\cos 2a = 1 - 2\\sin^2 a$ eşitliklerinde kareyi yalnız bırak:\n\n$$\\cos^2 a = \\frac{1 + \\cos 2a}{2}, \\quad \\sin^2 a = \\frac{1 - \\cos 2a}{2}$$\n\n$a$ yerine $\\frac{x}{2}$ yazınca **yarım açı** formülleri çıkar. Örnek: $\\cos^2 15^\\circ = \\frac{1 + \\cos 30^\\circ}{2}$.',
      viz: {
        t: 'plot',
        x: [0, 6.4],
        y: [-0.3, 1.5],
        fns: [
          { f: (x) => Math.cos(x) ** 2, label: 'y = cos² x', tone: 'acc' },
          { f: (x) => (1 + Math.cos(2 * x)) / 2, label: 'y = (1 + cos 2x) / 2', tone: 'info', dash: true },
        ],
      },
      rule: '$\\cos^2 \\frac{x}{2} = \\frac{1 + \\cos x}{2}$ ve $\\sin^2 \\frac{x}{2} = \\frac{1 - \\cos x}{2}$',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '"İki kat" ilişkisi açıya göre kurulur: $\\sin 80^\\circ = 2\\sin 40^\\circ \\cos 40^\\circ$ ve $\\cos x = \\cos^2 \\frac{x}{2} - \\sin^2 \\frac{x}{2}$.\n\n$\\sin 2a$ ile $2\\sin a$ farklıdır. $\\cos 2a$ açılımında karelerin farkı vardır, toplamı değil.',
    },
    {
      k: 'input',
      text: '$\\tan a = 2$ olduğuna göre $\\tan 2a$ kaçtır?',
      answer: '-4/3',
      hints: ['$\\tan 2a = \\frac{2\\tan a}{1 - \\tan^2 a}$', 'Payda: $1 - 2^2$.'],
      solution: '$\\tan 2a = \\frac{2 \\cdot 2}{1 - 2^2} = \\frac{4}{-3} = -\\frac{4}{3}$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MS 150 dolayı',
      who: 'Batlamyus',
      text: 'Batlamyus kiriş tablosunu kurarken bir yayın kirişinden yarı yayın kirişini hesapladı. Kullandığı bağıntı bugünkü yarım açı formülüne denktir.\n\nBilinen bir değerden başlayıp açıyı tekrar tekrar yarıya bölerek küçük açıların değerlerine ulaştı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Hava direnci yoksa $v$ hızıyla $a$ açısında atılan topun menzili $\\frac{v^2 \\sin 2a}{g}$ olur. $\\sin 2a$ en büyük değerini $2a = 90^\\circ$ için alır: top en uzağa $45^\\circ$ ile gider.\n\nElektrikte güç $\\sin^2$ ile değişir; ortalaması $\\frac{1 - \\cos 2x}{2}$ biçimiyle bulunur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\sin 2a = 2\\sin a \\cos a$ ve $\\tan 2a = \\frac{2\\tan a}{1 - \\tan^2 a}$.\n- $\\cos 2a = \\cos^2 a - \\sin^2 a = 2\\cos^2 a - 1 = 1 - 2\\sin^2 a$.\n- Yarım açı: $\\cos^2 a = \\frac{1 + \\cos 2a}{2}$, $\\sin^2 a = \\frac{1 - \\cos 2a}{2}$.\n\nKarıştırma: $\\sin 2a \\ne 2\\sin a$; $\\cos^2 a - \\sin^2 a$ ile $\\cos^2 a + \\sin^2 a$ farklıdır.',
    },
  ],
  gens: [
    // sin 2a, cos 2a, tan 2a from one ratio
    (r, lv) => {
      let [p, q, c] = r.pick(TRIPLES);
      if (r.bool()) [p, q] = [q, p];
      const wide = lv === 3;
      const cs = wide ? -1 : 1;
      const ask = lv === 1 ? 'sin' : r.pick(['sin', 'cos', 'tan'] as const);
      const s2: F2 = [2 * p * q * cs, c * c];
      const c2: F2 = [q * q - p * p, c * c];
      const t2: F2 = [2 * p * q * cs, q * q - p * p];
      const ans = ask === 'sin' ? s2 : ask === 'cos' ? c2 : t2;
      const given = lv === 2 && r.bool() ? `\\tan a = ${fr(p, q)}` : `\\sin a = ${fr(p, c)}`;
      const name = ask === 'sin' ? '\\sin 2a' : ask === 'cos' ? '\\cos 2a' : '\\tan 2a';
      return fracQ({
        text: `${wide ? '$90^\\circ < a < 180^\\circ$' : '$a$ dar açı'} ve $${given}$ olduğuna göre $${name}$ kaçtır?`,
        ans,
        wrong:
          ask === 'sin'
            ? [
                [2 * p, c],
                [p * q * cs, c * c],
                [-s2[0], s2[1]],
                [2 * p * q * cs, c],
              ]
            : ask === 'cos'
              ? [
                  [p * p - q * q, c * c],
                  [q * q + p * p - 1, c * c],
                  [2 * q, c],
                  [q - p, c],
                ]
              : [
                  [-t2[0], t2[1]],
                  [2 * p * cs, q],
                  [2 * p * q * cs, q * q + p * p],
                  [t2[1], t2[0]],
                ],
        sol: [
          `Dik üçgen: karşı $${p}$, komşu $${q}$, hipotenüs $${c}$.`,
          `$\\sin a = ${fr(p, c)}$ ve $\\cos a = ${fr(cs * q, c)}$${wide ? ' (II. bölgede kosinüs negatif)' : ''}`,
          ask === 'sin' ? `$\\sin 2a = 2 \\cdot ${fr(p, c)} \\cdot ${fr(cs * q, c)} = ${fr(s2[0], s2[1])}$` : ask === 'cos' ? `$\\cos 2a = \\cos^2 a - \\sin^2 a = \\frac{${q * q} - ${p * p}}{${c * c}} = ${fr(c2[0], c2[1])}$` : `$\\tan 2a = \\frac{\\sin 2a}{\\cos 2a} = \\frac{${fr(s2[0], s2[1])}}{${fr(c2[0], c2[1])}} = ${fr(t2[0], t2[1])}$`,
        ],
      });
    },
    // recognise a double-angle expression
    (r, lv) => {
      type Form = { th: number[]; e: (t: string, k: number, th: number) => string; f: Fn; m: number; k: number[]; c: (k: number) => F2; s: (t: string, k: number) => string };
      const H2 = [15, 22.5, 75, 67.5, 105, 112.5, 165, 157.5];
      const FORMS: Form[][] = [
        [
          { th: H2, e: (t) => `2\\sin ${t} \\cos ${t}`, f: 'sin', m: 2, k: [1], c: () => [1, 1], s: () => '$2\\sin a \\cos a = \\sin 2a$' },
          { th: H2, e: (t) => `\\cos^2 ${t} - \\sin^2 ${t}`, f: 'cos', m: 2, k: [1], c: () => [1, 1], s: () => '$\\cos^2 a - \\sin^2 a = \\cos 2a$' },
          { th: H2, e: (t) => `1 - 2\\sin^2 ${t}`, f: 'cos', m: 2, k: [1], c: () => [1, 1], s: () => '$1 - 2\\sin^2 a = \\cos 2a$' },
          { th: H2, e: (t) => `2\\cos^2 ${t} - 1`, f: 'cos', m: 2, k: [1], c: () => [1, 1], s: () => '$2\\cos^2 a - 1 = \\cos 2a$' },
        ],
        [
          { th: H2, e: (t, k) => `${k}\\sin ${t} \\cos ${t}`, f: 'sin', m: 2, k: [4, 6, 8, 10], c: (k) => [k, 2], s: (_t, k) => `$${k}\\sin a \\cos a = ${k / 2} \\cdot 2\\sin a \\cos a = ${k / 2}\\sin 2a$` },
          { th: [15, 75, 105, 165, 22.5, 157.5], e: (t) => `\\frac{2\\tan ${t}}{1 - \\tan^2 ${t}}`, f: 'tan', m: 2, k: [1], c: () => [1, 1], s: () => '$\\frac{2\\tan a}{1 - \\tan^2 a} = \\tan 2a$' },
          { th: H2, e: (t) => `\\sin^2 ${t} - \\cos^2 ${t}`, f: 'cos', m: 2, k: [1], c: () => [-1, 1], s: () => '$\\sin^2 a - \\cos^2 a = -\\cos 2a$' },
        ],
        [
          { th: [15, 22.5, 37.5, 52.5, 67.5, 75], e: (t, k, th) => `${k}\\sin ${t} \\cos ${t} \\cos ${deg(2 * th)}`, f: 'sin', m: 4, k: [4, 8], c: (k) => [k, 4], s: (_t, k) => `$${k}\\sin a \\cos a \\cos 2a = ${k / 2}\\sin 2a \\cos 2a = ${k === 4 ? '' : k / 4}\\sin 4a$` },
          { th: H2, e: (t) => `\\cos^4 ${t} - \\sin^4 ${t}`, f: 'cos', m: 2, k: [1], c: () => [1, 1], s: () => '$\\cos^4 a - \\sin^4 a = (\\cos^2 a - \\sin^2 a)(\\cos^2 a + \\sin^2 a) = \\cos 2a$' },
        ],
      ];
      const F = r.pick(FORMS[lv - 1]);
      const th = r.pick(F.th);
      const k = r.pick(F.k);
      const T = th * F.m;
      const t = deg(th);
      const base = surdOf(F.f, T) as Surd;
      const coef = F.c(k);
      const val2 = sScale(base, coef[0], coef[1]);
      const right = sTex(val2);
      const other: Fn = F.f === 'sin' ? 'cos' : F.f === 'cos' ? 'sin' : 'cot';
      const o = surdOf(other, T);
      return mcq({
        text: `$${F.e(t, k, th)}$ işleminin sonucu kaçtır?`,
        right: $(right),
        wrong: others($(right), [neg(right), sTex(base) === right ? null : sTex(base), o ? sTex(sScale(o, coef[0], coef[1])) : null, sTex(sScale(base, 2 * coef[0], coef[1])), ...r.shuffle(SPECIAL)].map((x) => (x === null ? null : $(x)))),
        sol: [F.s(t, k), `$a = ${t}$ için açı $${deg(T)}$ olur.`, `$${fnTex(F.f)} ${deg(T)} = ${sTex(base)}$`, `Sonuç: $${right}$`],
      });
    },
    // tan 2a, half angle
    (r, lv) => {
      if (lv === 1) {
        const t: F2 = r.pick([
          [1, 2],
          [1, 3],
          [2, 1],
          [3, 1],
          [2, 3],
          [3, 4],
          [1, 4],
          [4, 1],
          [3, 2],
        ] as F2[]);
        const t2 = mul(t, t);
        const den = add([1, 1], [-t2[0], t2[1]]);
        const ans = dvd(mul([2, 1], t), den);
        return fracQ({
          text: `$\\tan a = ${frT(t)}$ olduğuna göre $\\tan 2a$ kaçtır?`,
          ans,
          wrong: [mul([2, 1], t), dvd(mul([2, 1], t), add([1, 1], t2)), [-ans[0], ans[1]], dvd(t, den)],
          sol: ['$\\tan 2a = \\frac{2\\tan a}{1 - \\tan^2 a}$', `Pay: $2 \\cdot ${frT(t)} = ${frT(mul([2, 1], t))}$; payda: $1 - ${frT(t2)} = ${frT(den)}$`, `Sonuç: $${frT(ans)}$`],
        });
      }
      let [p, q, c] = r.pick(TRIPLES);
      if (r.bool()) [p, q] = [q, p];
      const c2: F2 = [q * q - p * p, c * c];
      if (lv === 2) {
        const askSin = r.bool();
        const ans: F2 = askSin ? [p * p, c * c] : [q * q, c * c];
        return fracQ({
          text: `$\\cos 2a = ${frT(c2)}$ olduğuna göre $${askSin ? '\\sin^2 a' : '\\cos^2 a'}$ kaçtır?`,
          ans,
          wrong: [askSin ? [q * q, c * c] : [p * p, c * c], [c2[1] - c2[0], c2[1]], [c2[0] + c2[1], c2[1]], [Math.abs(c2[0]), 2 * c2[1]]],
          sol: [askSin ? '$\\cos 2a = 1 - 2\\sin^2 a$ eşitliğinden $\\sin^2 a = \\frac{1 - \\cos 2a}{2}$' : '$\\cos 2a = 2\\cos^2 a - 1$ eşitliğinden $\\cos^2 a = \\frac{1 + \\cos 2a}{2}$', `$\\frac{1 ${(askSin ? -1 : 1) * c2[0] < 0 ? '-' : '+'} ${fr(Math.abs(c2[0]), c2[1])}}{2} = ${fr(ans[0], ans[1])}$`],
        });
      }
      return fracQ({
        text: `$a$ dar açı ve $\\cos 2a = ${frT(c2)}$ olduğuna göre $\\tan a$ kaçtır?`,
        ans: [p, q],
        wrong: [
          [q, p],
          [p, c],
          [p * p, q * q],
          [q, c],
        ],
        sol: [`$\\sin^2 a = \\frac{1 - \\cos 2a}{2} = \\frac{${p * p}}{${c * c}}$ ve $\\cos^2 a = \\frac{1 + \\cos 2a}{2} = \\frac{${q * q}}{${c * c}}$`, `Dar açıda ikisi de pozitif: $\\sin a = ${fr(p, c)}$, $\\cos a = ${fr(q, c)}$`, `$\\tan a = ${fr(p, q)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sinüs ve kosinüs teoremleri
/** b ≤ c and A = 60° or 120° with a whole side a */
const COS_CASES: { b: number; c: number; A: number; a: number }[] = [];
for (let b = 2; b <= 16; b++)
  for (let c = b; c <= 16; c++)
    for (const A of [60, 120]) {
      const a2 = b * b + c * c + (A === 60 ? -b * c : b * c);
      const a = Math.round(Math.sqrt(a2));
      if (a * a === a2 && !(A === 60 && b === c)) COS_CASES.push({ b, c, A, a });
    }
const dec2 = (x: number): string => x.toFixed(2).replace('.', '{,}');
const triView = (C: number): Exclude<Visual, Dyn> => ({
  t: 'geo',
  pts: { C: [0, 0], B: [3, 0], A: [4 * Math.cos(rad(C)), 4 * Math.sin(rad(C))] },
  polys: [{ p: 'ABC', fill: 'acc' }],
  segs: [
    { s: 'CB', label: 'a = 3' },
    { s: 'CA', label: 'b = 4' },
    { s: 'AB', label: 'c', tone: 'warn' },
  ],
  angles: [{ a: 'BCA', label: `${C}°` }],
});

const sinusKosinus: Lesson = {
  id: 'ayt-sinus-kosinus',
  goal: 'Her üçgende alanı $\\frac{1}{2}ab\\sin C$ ile bulabilir, sinüs teoremini ($\\frac{a}{\\sin A} = 2R$) ve kosinüs teoremini kullanarak eksik kenar ve açıları hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir gölün iki ucu $A$ ve $B$ arasındaki uzaklığı doğrudan ölçemezsin. Kıyıdaki $C$ noktasından $|CA|$, $|CB|$ ve $C$ açısı ölçülebilir.\n\nBu üçgen dik değil; dik üçgendeki oranlar yetmez. Bu derste her üçgende çalışan iki kural öğreneceksin.',
      viz: {
        t: 'geo',
        pts: { A: [0, 3], B: [8, 3.5], C: [3.5, -1], L: [4, 3.3] },
        circles: [{ c: 'L', r: 1.9, fill: 'info', tone: 'info' }],
        hide: ['L'],
        segs: [{ s: 'CA', label: '400 m' }, { s: 'CB', label: '600 m' }, { s: 'AB', label: '?', tone: 'warn', dash: true }],
        angles: [{ a: 'BCA', label: '80°' }],
        note: 'Şekil ölçekli değildir.',
      },
    },
    {
      k: 'explain',
      text: 'Kenarları karşılarındaki açının küçük harfiyle adlandır: $a = |BC|$, $b = |AC|$, $c = |AB|$.\n\n$A$ köşesinden $BC$ kenarına dikme in; uzunluğu $h$ olsun. $AHC$ dik üçgeninde $h = b\\sin C$. Alan $= \\frac{1}{2} \\cdot a \\cdot h = \\frac{1}{2}ab\\sin C$. Geniş açıda da doğrudur, çünkü $\\sin(180^\\circ - C) = \\sin C$.',
      viz: {
        t: 'geo',
        pts: { B: [0, 0], C: [6, 0], A: [2, 3.5], H: [2, 0] },
        polys: ['ABC'],
        segs: [{ s: 'BC', label: 'a' }, { s: 'CA', label: 'b' }, { s: 'AB', label: 'c' }, { s: 'AH', label: 'h', dash: true, tone: 'warn' }],
        rights: ['AHC'],
        angles: [{ a: 'ACB', label: 'C' }],
      },
      rule: 'Alan $= \\frac{1}{2}ab\\sin C = \\frac{1}{2}bc\\sin A = \\frac{1}{2}ac\\sin B$: iki kenar ve aralarındaki açı.',
    },
    {
      k: 'quiz',
      text: 'İki kenarı $6$ ve $8$ birim, bu kenarlar arasındaki açısı $150^\\circ$ olan üçgenin alanı kaç birimkaredir?',
      options: ['$24$', '$12$', '$12\\sqrt{3}$', '$24\\sqrt{3}$', '$6$'],
      answer: 1,
      why: '$\\frac{1}{2} \\cdot 6 \\cdot 8 \\cdot \\sin 150^\\circ = 24 \\cdot \\frac{1}{2} = 12$. $12\\sqrt{3}$ diyen $\\sin 150^\\circ$ yerine $\\cos 30^\\circ$ değerini almıştır.',
    },
    {
      k: 'explain',
      text: 'Alanı üç biçimde yazdık: $\\frac{1}{2}bc\\sin A = \\frac{1}{2}ac\\sin B = \\frac{1}{2}ab\\sin C$.\n\nHer birini $\\frac{2}{abc}$ ile çarp: $\\frac{\\sin A}{a} = \\frac{\\sin B}{b} = \\frac{\\sin C}{c}$. Ters çevirince **sinüs teoremi** çıkar: kenar, karşısındaki açının sinüsüyle orantılıdır.',
      viz: { t: 'formula', tex: '\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C}', note: 'Büyük açının karşısında büyük kenar vardır.' },
      rule: 'Sinüs teoremi: $\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C}$',
    },
    {
      k: 'explain',
      text: 'Bu ortak oranın değeri nedir? Üç köşeden geçen çembere **çevrel çember**, yarıçapına $R$ denir. $B$ noktasından çap çiz: $|BD| = 2R$.\n\n$D$ ve $A$ açıları aynı $BC$ yayını görür, eşittir. Çapı gören $C$ açısı $90^\\circ$ olur. $BCD$ dik üçgeninde $\\sin A = \\frac{a}{2R}$, yani $\\frac{a}{\\sin A} = 2R$.',
      viz: {
        t: 'geo',
        pts: {
          O: [0, 0],
          A: [Math.cos(rad(105)), Math.sin(rad(105))],
          B: [Math.cos(rad(210)), Math.sin(rad(210))],
          C: [Math.cos(rad(330)), Math.sin(rad(330))],
          D: [Math.cos(rad(30)), Math.sin(rad(30))],
        },
        circles: [{ c: 'O', r: 1, tone: 'dim' }],
        segs: ['AB', 'AC', { s: 'BC', label: 'a', tone: 'acc' }, { s: 'BD', label: '2R', dash: true, tone: 'info' }, { s: 'CD', dash: true }],
        rights: ['BCD'],
        angles: [{ a: 'BAC', label: 'A' }, { a: 'CDB', label: 'A' }],
      },
      rule: '$\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$ ($R$: çevrel çemberin yarıçapı)',
    },
    {
      k: 'example',
      text: '$ABC$ üçgeninde $m(A) = 45^\\circ$, $m(B) = 60^\\circ$ ve $a = 4\\sqrt{2}$ birimdir. $b$ ve $R$ değerlerini bul.',
      lines: [
        '$\\frac{a}{\\sin A} = \\frac{4\\sqrt{2}}{\\frac{\\sqrt{2}}{2}} = 8$',
        'Bu oran $2R$ olduğundan $R = 4$',
        '$b = 8 \\cdot \\sin 60^\\circ = 8 \\cdot \\frac{\\sqrt{3}}{2} = 4\\sqrt{3}$',
        'Denetim: $B > A$ olduğundan $b > a$ olmalı. $4\\sqrt{3} \\approx 6{,}93 > 4\\sqrt{2} \\approx 5{,}66$',
      ],
    },
    {
      k: 'explain',
      text: '$C$ köşesini başlangıç noktasına, $B$ köşesini $(a, 0)$ noktasına koy. O zaman $A = (b\\cos C, b\\sin C)$ olur. Uzaklık formülüyle $c^2 = (b\\cos C - a)^2 + b^2\\sin^2 C = a^2 + b^2 - 2ab\\cos C$.\n\nBu **kosinüs teoremidir**. $C = 90^\\circ$ iken Pisagor bağıntısıdır. Kaydırıcıyla $C$ açısını değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'C', min: 30, max: 150, step: 15, value: 90, unit: '°' },
        view: (v) => triView(v),
        caption: (v) => `$c^2 = 9 + 16 - 24\\cos ${v}^\\circ = ${dec2(25 - 24 * Math.cos(rad(v)))}$${v === 90 ? ' (Pisagor: $25$)' : v < 90 ? ': $25$ değerinden küçük' : ': $25$ değerinden büyük'}`,
      },
      rule: 'Kosinüs teoremi: $c^2 = a^2 + b^2 - 2ab\\cos C$ (iki kenar ve aradaki açı → üçüncü kenar)',
    },
    {
      k: 'quiz',
      text: '$ABC$ üçgeninde $b = 3$, $c = 5$ ve $m(A) = 120^\\circ$ ise $a$ kaç birimdir?',
      options: ['$7$', '$\\sqrt{19}$', '$8$', '$\\sqrt{34}$', '$6$'],
      answer: 0,
      why: '$a^2 = 9 + 25 - 2 \\cdot 3 \\cdot 5 \\cdot \\left(-\\frac{1}{2}\\right) = 34 + 15 = 49$, $a = 7$. $\\sqrt{19}$ diyen $\\cos 120^\\circ$ değerini artı almıştır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\cos 120^\\circ = -\\frac{1}{2}$ olduğundan geniş açıda $-2ab\\cos C$ terimi artıya döner; karşıdaki kenar uzar.\n\nSinüs teoremiyle açı bulurken dikkat: $\\sin B = \\frac{1}{2}$ ise $B = 30^\\circ$ ya da $150^\\circ$ olabilir. Açılar toplamı $180^\\circ$ ü geçen seçeneği ele.',
    },
    {
      k: 'input',
      text: 'Kenarları $5$, $7$ ve $8$ birim olan üçgende $7$ birimlik kenarın karşısındaki açı kaç derecedir?',
      answer: '60',
      unit: '°',
      hints: ['Kosinüs teoremini açı için çöz: $\\cos B = \\frac{a^2 + c^2 - b^2}{2ac}$', '$\\cos B = \\frac{25 + 64 - 49}{2 \\cdot 5 \\cdot 8}$'],
      solution: '$\\cos B = \\frac{25 + 64 - 49}{80} = \\frac{40}{80} = \\frac{1}{2}$. Üçgende açı $0^\\circ$ ile $180^\\circ$ arasında olduğundan $B = 60^\\circ$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1260 dolayı',
      who: 'Nasîrüddin Tûsî',
      text: 'Tûsî, Meraga\'da trigonometriyi gök biliminden ayırıp başlı başına bir konu olarak yazdı ve düzlem üçgenler için sinüs teoremini açıkça verdi.\n\nKosinüs teoremini Öklid geometrik biçimde biliyordu. 15. yüzyılda Kâşî onu hesaba uygun biçimde kullandı; Fransa\'da bu teoreme Kâşî teoremi denir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Haritacılar **üçgenleme** yapar: bir kenarı dikkatle ölçer, uzaktaki bir noktayı iki uçtan gözleyip açıları okur. Sinüs teoremi öteki kenarları verir.\n\nKosinüs teoremi iki uçağın ya da iki geminin arasındaki uzaklığı, radara olan uzaklıklarından ve aradaki açıdan hesaplar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Alan $= \\frac{1}{2}ab\\sin C$: iki kenar ve aradaki açı.\n- Sinüs teoremi: $\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$.\n- Kosinüs teoremi: $c^2 = a^2 + b^2 - 2ab\\cos C$.\n\nİki açı ve bir kenar: sinüs teoremi. İki kenar ve aradaki açı ya da üç kenar: kosinüs teoremi.',
    },
  ],
  gens: [
    // area with ½ab sin C
    (r, lv) => {
      if (lv === 1) {
        const C = r.pick([30, 150, 90]);
        const a = 2 * r.int(2, 7);
        const b = 2 * r.int(2, 7);
        const s = C === 90 ? 1 : 0.5;
        const ans = (a * b * s) / 2;
        return numQ({
          text: `$ABC$ üçgeninde $a = ${a}$, $b = ${b}$ ve $m(C) = ${C}^\\circ$ ise üçgenin alanı kaç birimkaredir?`,
          ans,
          wrong: [a * b * s, (a * b) / 2 === ans ? a * b : (a * b) / 2, a + b],
          sol: ['Alan $= \\frac{1}{2}ab\\sin C$', `$\\sin ${C}^\\circ = ${C === 90 ? '1' : '\\frac{1}{2}'}$`, `Alan $= \\frac{1}{2} \\cdot ${a} \\cdot ${b} \\cdot ${C === 90 ? '1' : '\\frac{1}{2}'} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const C = r.pick([60, 120, 45, 135]);
        const a = r.int(2, 9);
        const b = r.int(2, 9);
        const sv = surdOf('sin', C) as Surd;
        const area = sScale(sv, a * b, 2);
        const ot = surdOf('sin', 90 - refA(C)) as Surd;
        return mcq({
          text: `$ABC$ üçgeninde $|AB| = ${a}$, $|AC| = ${b}$ ve $m(A) = ${C}^\\circ$ ise üçgenin alanı kaç birimkaredir?`,
          right: $(sTex(area)),
          wrong: others($(sTex(area)), [sTex(sScale(sv, a * b)), sTex(sScale(ot, a * b, 2)), sTex(sScale(ot, a * b)), sTex(mkSurd(a * b, 2, 1)), sTex(sScale(sv, a * b, 4)), sTex(mkSurd(a * b, 4, 1)), sTex(mkSurd(a * b, 4, 3)), sTex(mkSurd(a * b, 4, 2)), sTex(mkSurd(a * b, 2, 3))].map($)),
          sol: ['Aradaki açı $A$: Alan $= \\frac{1}{2} \\cdot |AB| \\cdot |AC| \\cdot \\sin A$', `$\\sin ${C}^\\circ = ${sTex(sv)}$`, `Alan $= \\frac{1}{2} \\cdot ${a} \\cdot ${b} \\cdot ${sTex(sv)} = ${sTex(area)}$`],
        });
      }
      const C = r.pick([30, 150, 45, 135, 60, 120]);
      const a = r.int(2, 6);
      const k = r.pick([2, 3]);
      const sv = surdOf('sin', C) as Surd;
      const S = sScale(sv, k * a * a, 2);
      return numQ({
        text: `$ABC$ üçgeninde $|AC| = ${k}|BC|$, $m(C) = ${C}^\\circ$ ve alan $${sTex(S)}$ birimkare ise $|BC|$ kaç birimdir?`,
        ans: a,
        wrong: [a * a, k * a, 2 * a],
        sol: [`$|BC| = x$ ise $|AC| = ${k}x$`, `Alan $= \\frac{1}{2} \\cdot x \\cdot ${k}x \\cdot ${sTex(sv)} = ${sTex(sScale(sv, k, 2))}x^2$`, `$${sTex(sScale(sv, k, 2))}x^2 = ${sTex(S)}$ ise $x^2 = ${a * a}$`, `$x = ${a}$`],
      });
    },
    // sinüs teoremi
    (r, lv) => {
      const ANG = [30, 45, 60, 90, 120, 135, 150];
      if (lv === 3) {
        const SIN: F2[] = [
          [1, 3],
          [2, 3],
          [3, 5],
          [4, 5],
          [1, 4],
          [3, 4],
          [2, 5],
          [5, 13],
        ];
        for (;;) {
          const s = r.pick(SIN);
          const a = r.int(3, 12);
          const b = r.int(2, 12);
          const sB = mul([b, a], s);
          if (b === a || sB[0] >= sB[1]) continue;
          return fracQ({
            text: `$ABC$ üçgeninde $a = ${a}$, $b = ${b}$ ve $\\sin A = ${frT(s)}$ ise $\\sin B$ kaçtır?`,
            ans: sB,
            wrong: [mul([a, b], s), mul([b, 1], s), [s[0] * a * b, s[1]], [b, a]],
            sol: ['Sinüs teoremi: $\\frac{a}{\\sin A} = \\frac{b}{\\sin B}$, yani $\\sin B = \\frac{b \\sin A}{a}$', `$\\sin B = \\frac{${b} \\cdot ${frT(s)}}{${a}} = ${frT(sB)}$`, b > a ? 'Denetim: $b > a$ olduğundan $\\sin B > \\sin A$ çıkması beklenir.' : 'Denetim: $b < a$ olduğundan $\\sin B < \\sin A$ çıkması beklenir.'],
          });
        }
      }
      for (;;) {
        const A = r.pick(ANG);
        const B = r.pick(ANG);
        if (A === B || A + B >= 180) continue;
        const d = 2 * r.int(2, 6);
        const sA = surdOf('sin', A) as Surd;
        const sB = surdOf('sin', B) as Surd;
        const aS = sScale(sA, d);
        if (lv === 2) {
          return numQ({
            text: `$ABC$ üçgeninde $m(A) = ${A}^\\circ$ ve $a = ${sTex(aS)}$ birimdir. Üçgenin çevrel çemberinin yarıçapı kaç birimdir?`,
            ans: d / 2,
            wrong: [d, d / 4, d * 2],
            sol: ['$\\frac{a}{\\sin A} = 2R$', `$\\frac{${sTex(aS)}}{${sTex(sA)}} = ${d}$`, `$2R = ${d}$, $R = ${d / 2}$`],
          });
        }
        const bS = sScale(sB, d);
        const swap = sDiv(sMul(aS, sA), sB);
        return mcq({
          text: `$ABC$ üçgeninde $m(A) = ${A}^\\circ$, $m(B) = ${B}^\\circ$ ve $a = ${sTex(aS)}$ ise $b$ kaç birimdir?`,
          right: $(sTex(bS)),
          wrong: others($(sTex(bS)), [sTex(swap), String(d), sTex(sScale(sB, d, 2)), sTex(sMul(aS, sB)), sTex(sScale(sB, 2 * d)), sTex(aS), sTex(sScale(sA, 2 * d)), String(d / 2), sTex(sScale(sB, d, 4)), sTex(sScale(sA, d, 2)), String(2 * d), String(d + 1), String(3 * d)].map($)),
          sol: ['Sinüs teoremi: $\\frac{a}{\\sin A} = \\frac{b}{\\sin B}$', `$\\frac{a}{\\sin A} = \\frac{${sTex(aS)}}{${sTex(sA)}} = ${d}$`, `$b = ${d} \\cdot \\sin ${B}^\\circ = ${d} \\cdot ${sTex(sB)} = ${sTex(bS)}$`],
        });
      }
    },
    // kosinüs teoremi
    (r, lv) => {
      if (lv === 3) {
        for (;;) {
          const a = r.int(5, 15);
          const b = r.int(3, a - 1);
          const c = r.int(2, b);
          if (b + c <= a) continue;
          const n = b * b + c * c - a * a;
          if (n === 0) continue;
          const ans: F2 = [n, 2 * b * c];
          return fracQ({
            text: `Kenarları $${c}$, $${b}$ ve $${a}$ birim olan üçgenin en büyük açısının kosinüsü kaçtır?`,
            ans,
            wrong: [[-n, 2 * b * c], [n, b * c], [a * a + b * b - c * c, 2 * a * b], [b * b + c * c + a * a, 2 * b * c]],
            sol: [`En büyük açı en uzun kenarın ($${a}$) karşısındadır.`, `$${a}^2 = ${b}^2 + ${c}^2 - 2 \\cdot ${b} \\cdot ${c} \\cdot \\cos \\alpha$`, `$\\cos \\alpha = \\frac{${b * b} + ${c * c} - ${a * a}}{${2 * b * c}} = ${frT(ans)}$`, n < 0 ? 'Kosinüs negatif: bu açı geniştir.' : 'Kosinüs pozitif: bu açı dardır, üçgen dar açılıdır.'],
          });
        }
      }
      const K = r.pick(COS_CASES);
      const cosT = K.A === 60 ? '\\frac{1}{2}' : '\\left(-\\frac{1}{2}\\right)';
      const mid = K.A === 60 ? `${K.b * K.b + K.c * K.c} - ${K.b * K.c}` : `${K.b * K.b + K.c * K.c} + ${K.b * K.c}`;
      if (lv === 1) {
        const other = K.b * K.b + K.c * K.c + (K.A === 60 ? K.b * K.c : -K.b * K.c);
        return numQ({
          text: `$ABC$ üçgeninde $b = ${K.b}$, $c = ${K.c}$ ve $m(A) = ${K.A}^\\circ$ ise $a$ kaç birimdir?`,
          ans: K.a,
          wrong: [K.b + K.c, Math.round(Math.sqrt(other)) ** 2 === other ? Math.sqrt(other) : K.a + 2],
          sol: ['Kosinüs teoremi: $a^2 = b^2 + c^2 - 2bc\\cos A$', `$a^2 = ${K.b * K.b} + ${K.c * K.c} - 2 \\cdot ${K.b} \\cdot ${K.c} \\cdot ${cosT} = ${mid} = ${K.a * K.a}$`, `$a = ${K.a}$`],
        });
      }
      return numQ({
        text: `Kenarları $a = ${K.a}$, $b = ${K.b}$, $c = ${K.c}$ birim olan $ABC$ üçgeninde $A$ açısı kaç derecedir?`,
        ans: K.A,
        wrong: [180 - K.A, K.A / 2, 90, K.A === 60 ? 30 : 150],
        unit: '°',
        sol: ['$\\cos A = \\frac{b^2 + c^2 - a^2}{2bc}$', `$\\cos A = \\frac{${K.b * K.b} + ${K.c * K.c} - ${K.a * K.a}}{${2 * K.b * K.c}} = ${K.A === 60 ? '\\frac{1}{2}' : '-\\frac{1}{2}'}$`, `$0^\\circ < A < 180^\\circ$ olduğundan $A = ${K.A}^\\circ$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Ters trigonometrik fonksiyonlar
type Arc = 'arcsin' | 'arccos' | 'arctan';
const ARC_ANG: Record<Arc, number[]> = {
  arcsin: [-90, -60, -45, -30, 0, 30, 45, 60, 90],
  arccos: [0, 30, 45, 60, 90, 120, 135, 150, 180],
  arctan: [-60, -45, -30, 0, 30, 45, 60],
};
const ARC_FN: Record<Arc, Fn> = { arcsin: 'sin', arccos: 'cos', arctan: 'tan' };
const arcTex = (g: Arc, arg: string): string => `\\${g}\\left(${arg}\\right)`;

const tersTrig: Lesson = {
  id: 'ayt-ters-trig',
  goal: 'arcsin, arccos ve arctan fonksiyonlarının tanım ve görüntü kümelerini bilir, $\\sin(\\arccos x)$ gibi ifadeleri hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir rampa $4$ metrede $2$ metre yükseliyor: $\\tan a = \\frac{1}{2}$. Rampanın açısı kaç derecedir?\n\nBu kez değer verilmiş, açı soruluyor. Trigonometrik fonksiyonu **tersine** çalıştırmak gerekir. Hesap makinesi $\\tan^{-1}$ tuşuyla $a \\approx 26{,}6^\\circ$ verir.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [4, 2] },
        polys: [{ p: 'ABC', fill: 'acc' }],
        segs: [{ s: 'AB', label: '4 m' }, { s: 'BC', label: '2 m' }],
        rights: ['ABC'],
        angles: [{ a: 'BAC', label: 'a' }],
      },
    },
    {
      k: 'explain',
      text: 'Sorun şu: $\\sin x = \\frac{1}{2}$ eşitliğini $\\frac{\\pi}{6}$, $\\frac{5\\pi}{6}$, $\\frac{13\\pi}{6}$, ... gibi sonsuz açı sağlar. Ters fonksiyon tek cevap vermeli.\n\nÇözüm: sinüsü yalnız $\\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]$ aralığında kullan. Bu aralıkta sinüs **bire birdir**: her değeri bir kez alır.',
      viz: {
        t: 'plot',
        x: [-4.8, 7],
        y: [-1.4, 1.4],
        fns: [
          { f: (x) => Math.sin(x), tone: 'dim', dash: true },
          { f: (x) => Math.sin(x), from: -Math.PI / 2, to: Math.PI / 2, label: 'y = sin x', tone: 'acc' },
        ],
        hlines: [0.5],
        pts: [
          { x: Math.PI / 6, y: 0.5, label: 'π/6', tone: 'acc' },
          { x: (5 * Math.PI) / 6, y: 0.5, label: '5π/6', tone: 'dim' },
          { x: (-7 * Math.PI) / 6, y: 0.5, label: '−7π/6', tone: 'dim' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$\\arcsin x$ ("ark sinüs $x$" diye okunur), $\\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]$ aralığında sinüsü $x$ olan açıdır. $x$ yalnız $[-1, 1]$ aralığında olabilir.\n\nÖrnek: $\\arcsin \\frac{1}{2} = \\frac{\\pi}{6}$. Grafiği, kısıtlanmış sinüs grafiğinin $y = x$ doğrusuna göre yansımasıdır.',
      viz: {
        t: 'plot',
        x: [-1.8, 1.8],
        y: [-1.8, 1.8],
        fns: [
          { f: (x) => Math.asin(x), from: -1, to: 1, label: 'y = arcsin x', tone: 'acc' },
          { f: (x) => Math.sin(x), from: -Math.PI / 2, to: Math.PI / 2, label: 'y = sin x', tone: 'info', dash: true },
          { f: (x) => x, tone: 'dim', dash: true },
        ],
      },
      rule: '$y = \\arcsin x \\iff \\sin y = x$ ve $-\\frac{\\pi}{2} \\le y \\le \\frac{\\pi}{2}$; tanım kümesi $[-1, 1]$.',
    },
    {
      k: 'quiz',
      text: '$\\arcsin\\left(-\\frac{1}{2}\\right)$ kaçtır?',
      options: ['$\\frac{\\pi}{6}$', '$-\\frac{\\pi}{6}$', '$\\frac{7\\pi}{6}$', '$\\frac{11\\pi}{6}$', '$-\\frac{\\pi}{3}$'],
      answer: 1,
      why: '$\\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]$ içinde sinüsü $-\\frac{1}{2}$ olan açı $-\\frac{\\pi}{6}$. $\\frac{7\\pi}{6}$ ve $\\frac{11\\pi}{6}$ açılarının sinüsü de $-\\frac{1}{2}$, ama bu aralıkta değiller.',
    },
    {
      k: 'explain',
      text: 'Kosinüs $[0, \\pi]$ aralığında, tanjant $\\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right)$ aralığında bire birdir. $\\arccos$ ve $\\arctan$ bu aralıklardan değer verir.\n\nTanjant her gerçek sayıyı alır, bu yüzden $\\arctan$ her $x$ için tanımlıdır. Uçlar açık aralıktır: $\\tan \\frac{\\pi}{2}$ tanımsız.',
      viz: {
        t: 'table',
        head: ['Fonksiyon', 'Tanım kümesi', 'Görüntü kümesi'],
        rows: [
          ['$\\arcsin x$', '$[-1, 1]$', '$\\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]$'],
          ['$\\arccos x$', '$[-1, 1]$', '$[0, \\pi]$'],
          ['$\\arctan x$', '$\\mathbb{R}$', '$\\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right)$'],
        ],
      },
      rule: '$\\arccos x \\in [0, \\pi]$ ve $\\arctan x \\in \\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right)$; $\\arctan$ her gerçek sayıda tanımlıdır.',
    },
    {
      k: 'quiz',
      text: '$\\arccos\\left(-\\frac{\\sqrt{2}}{2}\\right)$ kaçtır?',
      options: ['$-\\frac{\\pi}{4}$', '$\\frac{5\\pi}{4}$', '$\\frac{3\\pi}{4}$', '$\\frac{\\pi}{4}$', '$\\frac{7\\pi}{4}$'],
      answer: 2,
      why: '$\\arccos$ değeri $[0, \\pi]$ aralığındadır, negatif olamaz. Bu aralıkta kosinüsü $-\\frac{\\sqrt{2}}{2}$ olan açı II. bölgedeki $\\frac{3\\pi}{4}$ açısıdır.',
    },
    {
      k: 'example',
      text: '$\\sin\\left(\\arccos \\frac{3}{5}\\right)$ değerini bul.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [3, 0], C: [3, 4] },
        polys: ['ABC'],
        segs: [{ s: 'AB', label: '3' }, { s: 'AC', label: '5' }, { s: 'BC', label: '4', tone: 'acc' }],
        rights: ['ABC'],
        angles: [{ a: 'BAC', label: 'θ' }],
      },
      lines: [
        '$\\theta = \\arccos \\frac{3}{5}$ de: $\\cos \\theta = \\frac{3}{5}$ ve $\\theta \\in [0, \\pi]$',
        'Kosinüs pozitif, öyleyse $\\theta$ dar açı. Dik üçgen çiz: komşu $3$, hipotenüs $5$',
        'Pisagor: karşı kenar $\\sqrt{25 - 9} = 4$',
        '$\\sin \\theta = \\frac{4}{5}$. ($\\theta \\in [0, \\pi]$ iken sinüs hiç negatif olmaz.)',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\sin(\\arcsin x) = x$ her zaman doğrudur. Ama $\\arcsin(\\sin x) = x$ yalnız $x \\in \\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]$ iken doğrudur: $\\arcsin\\left(\\sin \\frac{5\\pi}{6}\\right) = \\frac{\\pi}{6}$.\n\n$\\sin^{-1} x$ yazımı $\\arcsin x$ demektir, $\\frac{1}{\\sin x}$ değil.',
      rule: '$\\arcsin(\\sin x) = x$ yalnız $-\\frac{\\pi}{2} \\le x \\le \\frac{\\pi}{2}$ iken; $\\sin^{-1} x = \\arcsin x \\ne \\frac{1}{\\sin x}$.',
    },
    {
      k: 'input',
      text: '$\\tan\\left(\\arccos \\frac{5}{13}\\right)$ kaçtır?',
      answer: '12/5',
      hints: ['$\\theta = \\arccos \\frac{5}{13}$ olsun: $\\cos \\theta = \\frac{5}{13}$, $\\theta$ dar açı.', 'Komşu $5$, hipotenüs $13$: karşı kenar $\\sqrt{169 - 25}$.'],
      solution: 'Komşu $5$, hipotenüs $13$ ise karşı kenar $\\sqrt{169 - 25} = 12$. $\\theta$ dar açı olduğundan $\\tan \\theta = \\frac{12}{5}$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1813',
      who: 'John Herschel',
      text: '"arc" öneki 18. yüzyılda Avrupa\'da yerleşti: $\\arcsin x$, "sinüsü $x$ olan yay" demektir. Birim çemberde yay uzunluğu açının radyan ölçüsüne eşittir.\n\nHerschel, 1813\'te $\\sin^{-1} x$ yazımını önerdi ve bunun $\\frac{1}{\\sin x}$ anlamına gelmediğini özellikle belirtti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Telefondaki eğim ölçer, yatay ve dikey hızlanmadan açıyı $\\arctan$ ile hesaplar. Bir robot kolunun eklem açıları da kolun ucunun gideceği noktadan ters fonksiyonlarla bulunur.\n\nHesap makinesindeki $\\sin^{-1}$, $\\cos^{-1}$, $\\tan^{-1}$ tuşları bu fonksiyonlardır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\arcsin$: $[-1, 1] \\to \\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]$; $\\arccos$: $[-1, 1] \\to [0, \\pi]$; $\\arctan$: $\\mathbb{R} \\to \\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right)$.\n- $\\sin(\\arccos x)$ gibi ifadelerde açıya ad ver, dik üçgen çiz, işareti aralıktan bul.\n\n$\\arcsin$ negatif olabilir, $\\arccos$ olamaz.',
    },
  ],
  gens: [
    // evaluate arcsin, arccos, arctan
    (r, lv) => {
      const g: Arc = r.pick(['arcsin', 'arccos', 'arctan'] as const);
      const pool = ARC_ANG[g].filter((d) => (lv === 1 ? d >= 0 && d < 90 && d > 0 : lv === 2 ? d < 0 || d > 90 : d !== 0));
      if (lv < 3) {
        const th = r.pick(pool);
        const arg = exact(ARC_FN[g], th) as string;
        const ref = refA(th);
        return mcq({
          text: `$${arcTex(g, arg)}$ kaçtır?`,
          right: $(piTex(th, 180)),
          wrong: others($(piTex(th, 180)), [piTex(-th, 180), piTex(180 - th, 180), piTex(180 + th, 180), piTex(90 - th, 180), piTex(360 - ref, 180), piTex(180 - ref, 180), piTex(ref, 180), piTex(th, 360), piTex(2 * th, 180), piTex(th + 180, 360)].map($)),
          sol: [g === 'arccos' ? '$\\arccos$ değeri $[0, \\pi]$ aralığındadır.' : g === 'arcsin' ? '$\\arcsin$ değeri $\\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]$ aralığındadır.' : '$\\arctan$ değeri $\\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right)$ aralığındadır.', `Bu aralıkta $\\${ARC_FN[g]} ${piTex(th, 180)} = ${arg}$ olan tek açı $${piTex(th, 180)}$.`],
        });
      }
      const g2: Arc = r.pick(['arcsin', 'arccos', 'arctan'] as const);
      const t1 = r.pick(pool);
      const t2 = r.pick(ARC_ANG[g2].filter((d) => d !== 0));
      const sub = r.bool();
      if (sub && g === g2 && t1 === t2) return tersTrig.gens[0](r, lv);
      const ans = sub ? t1 - t2 : t1 + t2;
      const a1 = exact(ARC_FN[g], t1) as string;
      const a2 = exact(ARC_FN[g2], t2) as string;
      return mcq({
        text: `$${arcTex(g, a1)} ${sub ? '-' : '+'} ${arcTex(g2, a2)}$ işleminin sonucu kaçtır?`,
        right: $(piTex(ans, 180)),
        wrong: others($(piTex(ans, 180)), [sub ? t1 + t2 : t1 - t2, -ans, refA(t1) + (sub ? -1 : 1) * refA(t2), (sub ? -1 : 1) * t2 - t1 + 180, ans + 180, ans - 90, ans + 90, ans + 45, ans - 45, ans + 30].map((d) => $(piTex(d, 180)))),
        sol: [`$${arcTex(g, a1)} = ${piTex(t1, 180)}$`, `$${arcTex(g2, a2)} = ${piTex(t2, 180)}$`, `$${piTex(t1, 180)} ${sub ? '-' : '+'} ${t2 < 0 ? `\\left(${piTex(t2, 180)}\\right)` : piTex(t2, 180)} = ${piTex(ans, 180)}$`],
      });
    },
    // sin(arccos x) and similar
    (r, lv) => {
      let [p, q, c] = r.pick(TRIPLES);
      if (r.bool()) [p, q] = [q, p];
      // θ with sin θ = p/c, cos θ = q/c in the first region
      const g: Arc = r.pick(['arcsin', 'arccos', 'arctan'] as const);
      const negArg = lv === 2;
      // signs of sin and cos of θ = g(±arg)
      const sS = negArg && g !== 'arccos' ? -1 : 1;
      const cS = negArg && g === 'arccos' ? -1 : 1;
      const arg: F2 = g === 'arcsin' ? [sS * p, c] : g === 'arccos' ? [cS * q, c] : [sS * cS * p, q];
      const S: F2 = [sS * p, c];
      const C: F2 = [cS * q, c];
      const T: F2 = [sS * cS * p, q];
      const pool: ('sin' | 'cos' | 'tan')[] = (['sin', 'cos', 'tan'] as const).filter((f) => f !== ARC_FN[g]);
      const f = r.pick(pool);
      if (lv === 3) {
        const ans: F2 = f === 'sin' ? [2 * S[0] * C[0], c * c] : f === 'cos' ? [C[0] * C[0] - S[0] * S[0], c * c] : [2 * T[0] * T[1], T[1] * T[1] - T[0] * T[0]];
        return fracQ({
          text: `$\\${f}\\left(2${arcTex(g, frT(arg))}\\right)$ kaçtır?`,
          ans,
          wrong: [
            [-ans[0], ans[1]],
            f === 'sin' ? [2 * p, c] : f === 'cos' ? [S[0] * S[0] - C[0] * C[0], c * c] : [2 * T[0], T[1]],
            f === 'sin' ? [p * q, c * c] : f === 'cos' ? [2 * q, c] : [2 * T[0] * T[1], T[1] * T[1] + T[0] * T[0]],
            [ans[1], ans[0]],
          ],
          sol: [`$\\theta = ${arcTex(g, frT(arg))}$ de: $\\${ARC_FN[g]} \\theta = ${frT(arg)}$, $\\theta$ dar açı.`, `Dik üçgen: $\\sin \\theta = ${frT(S)}$, $\\cos \\theta = ${frT(C)}$, $\\tan \\theta = ${frT(T)}$`, f === 'sin' ? `$\\sin 2\\theta = 2\\sin \\theta \\cos \\theta = ${frT(ans)}$` : f === 'cos' ? `$\\cos 2\\theta = \\cos^2 \\theta - \\sin^2 \\theta = ${frT(ans)}$` : `$\\tan 2\\theta = \\frac{2\\tan \\theta}{1 - \\tan^2 \\theta} = ${frT(ans)}$`],
        });
      }
      const ans = f === 'sin' ? S : f === 'cos' ? C : T;
      const range = g === 'arccos' ? '[0, \\pi]' : g === 'arcsin' ? '\\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]' : '\\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right)';
      return fracQ({
        text: `$\\${f}\\left(${arcTex(g, frT(arg))}\\right)$ kaçtır?`,
        ans,
        wrong: [[-ans[0], ans[1]], f === 'sin' ? [cS * q, c] : f === 'cos' ? [sS * p, c] : [q, sS * cS * p], [ans[1], ans[0]], f === 'tan' ? [p, c] : [p, q], [q, p]],
        sol: [`$\\theta = ${arcTex(g, frT(arg))}$ de: $\\${ARC_FN[g]} \\theta = ${frT(arg)}$ ve $\\theta \\in ${range}$`, `Kenarlar $${p}$, $${q}$, $${c}$ olan dik üçgenden mutlak değerler bulunur.`, negArg ? `Bu aralıkta ${g === 'arccos' ? '$\\theta$ II. bölgede: sinüs pozitif, kosinüs negatif' : '$\\theta$ IV. bölgede: sinüs negatif, kosinüs pozitif'}.` : '$\\theta$ dar açı: hepsi pozitif.', `$\\${f} \\theta = ${frT(ans)}$`],
      });
    },
    // domain and range
    (r, lv) => {
      if (lv === 1) {
        const g: Arc = r.pick(['arcsin', 'arccos'] as const);
        const a = r.int(2, 5);
        const b = r.nz(-6, 6);
        const lo = fr(-1 - b, a);
        const hi = fr(1 - b, a);
        const iv = (x: string, y: string, open = false) => $(`${open ? '\\left(' : '\\left['}${x}, ${y}${open ? '\\right)' : '\\right]'}`);
        const right = iv(lo, hi);
        return mcq({
          text: `$f(x) = \\${g}(${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)})$ fonksiyonunun en geniş tanım kümesi nedir?`,
          right,
          wrong: others(right, [iv(fr(-1 + b, a), fr(1 + b, a)), iv(String(-1 - b), String(1 - b)), iv(lo, hi, true), iv('-1', '1'), iv(fr(-1 - b, 1), fr(1 - b, a))]),
          sol: [`$\\${g}$ yalnız $[-1, 1]$ aralığındaki sayılarda tanımlıdır.`, `$-1 \\le ${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)} \\le 1$`, `$${-1 - b} \\le ${a}x \\le ${1 - b}$`, `$${lo} \\le x \\le ${hi}$`],
        });
      }
      if (lv === 2) {
        const g: Arc = r.pick(['arcsin', 'arccos', 'arctan'] as const);
        const k = r.pick([1, 2, 3, -1, -2]);
        const m = r.pick([0, 1, -1]);
        // range of g in units of π/2: arcsin [-1, 1], arccos [0, 2], arctan (-1, 1)
        const [u, v] = g === 'arccos' ? [0, 2] : [-1, 1];
        const e1 = k * u + 2 * m;
        const e2 = k * v + 2 * m;
        const lo = Math.min(e1, e2);
        const hi = Math.max(e1, e2);
        const open = g === 'arctan';
        const iv = (a: number, b: number, o: boolean) => $(`${o ? '\\left(' : '\\left['}${piTex(Math.min(a, b), 2)}, ${piTex(Math.max(a, b), 2)}${o ? '\\right)' : '\\right]'}`);
        const right = iv(lo, hi, open);
        const kT = k === 1 ? '' : k === -1 ? '-' : String(k);
        const mT = m === 0 ? '' : m > 0 ? ' + \\pi' : ' - \\pi';
        const [u2, v2] = g === 'arccos' ? [-1, 1] : [0, 2];
        return mcq({
          text: `$f(x) = ${kT}\\${g} x${mT}$ fonksiyonunun görüntü kümesi nedir?`,
          right,
          wrong: others(right, [iv(lo, hi, !open), iv(k * u2 + 2 * m, k * v2 + 2 * m, open), iv(Math.min(k * u, k * v), Math.max(k * u, k * v), open), iv(lo - 4 * m, hi - 4 * m, open), iv(k * u2, k * v2, !open), iv(lo + 1, hi + 1, open), iv(2 * lo, 2 * hi, open), iv(lo, hi + 2, open), iv(-1, 1, false), iv(0, 2, false), iv(-2, 2, open)]),
          sol: [`$\\${g} x$ değerleri: $${g === 'arccos' ? '[0, \\pi]' : g === 'arcsin' ? '\\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]' : '\\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right)'}$`, k < 0 ? `$${k}$ ile çarpınca uçlar yer değiştirir.` : `$${k}$ ile çarp: uçlar $${k}$ katına çıkar.`, m === 0 ? 'Sabit eklenmiyor.' : `$${m > 0 ? '+' : '-'}\\pi$ ekle: aralık ${m > 0 ? 'sağa' : 'sola'} kayar.`, `Sonuç: ${right}`],
        });
      }
      for (;;) {
        const p = r.int(-6, 6);
        const mm = r.int(2, 6);
        const q = r.int(-6, 6);
        const nn = r.int(2, 6);
        const lo = Math.max(p - mm, q - nn);
        const hi = Math.min(p + mm, q + nn);
        if (hi - lo < 1 || (p - mm === q - nn && p + mm === q + nn) || (lo === p - mm && hi === p + mm) || (lo === q - nn && hi === q + nn)) continue;
        const ans = hi - lo + 1;
        const xp = (s: number) => (s === 0 ? 'x' : `x ${s > 0 ? '-' : '+'} ${Math.abs(s)}`);
        return numQ({
          text: `$f(x) = \\arcsin\\left(\\frac{${xp(p)}}{${mm}}\\right) + \\arccos\\left(\\frac{${xp(q)}}{${nn}}\\right)$ fonksiyonunun tanım kümesinde kaç tam sayı vardır?`,
          ans,
          wrong: [2 * mm + 1, 2 * nn + 1, ans - 1, ans - 2],
          sol: [`$-1 \\le \\frac{${xp(p)}}{${mm}} \\le 1$ ise $${p - mm} \\le x \\le ${p + mm}$`, `$-1 \\le \\frac{${xp(q)}}{${nn}} \\le 1$ ise $${q - nn} \\le x \\le ${q + nn}$`, `İkisi birden: $${lo} \\le x \\le ${hi}$`, `Tam sayılar: $${hi} - (${lo}) + 1 = ${ans}$`],
        });
      }
    },
  ],
};

// ---------------------------------------------------------------- Trigonometrik denklemler
/** special values: LaTeX and number */
const VALS: Record<'sin' | 'cos' | 'tan', { t: string; v: number }[]> = {
  sin: ['0', '\\frac{1}{2}', '-\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '-\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '-\\frac{\\sqrt{3}}{2}', '1', '-1'].map((t) => ({ t, v: texVal(t) })),
  cos: [],
  tan: ['0', '\\frac{\\sqrt{3}}{3}', '-\\frac{\\sqrt{3}}{3}', '1', '-1', '\\sqrt{3}', '-\\sqrt{3}'].map((t) => ({ t, v: texVal(t) })),
};
VALS.cos = VALS.sin;
function texVal(t: string): number {
  const s = t.startsWith('-') ? -1 : 1;
  const b = t.replace('-', '');
  const m: Record<string, number> = { '0': 0, '1': 1, '\\frac{1}{2}': 0.5, '\\frac{\\sqrt{2}}{2}': Math.SQRT1_2, '\\frac{\\sqrt{3}}{2}': Math.sqrt(3) / 2, '\\frac{\\sqrt{3}}{3}': Math.sqrt(3) / 3, '\\sqrt{3}': Math.sqrt(3) };
  return s * m[b];
}
/** roots (in degrees, on a 1,25° grid) of f(b·x + c) = v for x in [0, hi) or [0, hi] */
function roots(f: 'sin' | 'cos' | 'tan', v: number, b = 1, c = 0, hi = 360, closed = false): number[] {
  const out: number[] = [];
  for (let i = 0; i * 1.25 <= hi; i++) {
    const x = i * 1.25;
    if (x === hi && !closed) break;
    const y = val(f, b * x + c);
    if (Number.isFinite(y) && Math.abs(y - v) < 1e-9) out.push(x);
  }
  return out;
}
/** an angle in degrees (a multiple of 1,25°) as a multiple of π */
const pT = (d: number): string => piTex(Math.round(d * 4), 720);
/** bx + c with c in degrees: '2x - \frac{\pi}{3}' */
function argTex(b: number, c: number): string {
  const x = b === 1 ? 'x' : `${b}x`;
  return c === 0 ? x : `${x} ${c < 0 ? '-' : '+'} ${pT(Math.abs(c))}`;
}
/** A·u² + B·u + C with u = '\sin x' */
function quadTex(A: number, B: number, C: number, f: string, sq = f): string {
  const parts: [number, string][] = [
    [A, /\\(sin|cos)/.test(sq) ? sq.replace('\\sin', '\\sin^2').replace('\\cos', '\\cos^2') : `${sq}^2`],
    [B, f],
    [C, ''],
  ];
  let out = '';
  for (const [k, body] of parts) {
    if (k === 0) continue;
    const a = Math.abs(k);
    const coef = body && a === 1 ? '' : String(a);
    out += out ? ` ${k < 0 ? '-' : '+'} ${coef}${body}` : `${k < 0 ? '-' : ''}${coef}${body}`;
  }
  return out;
}
const sinGen = (a: number, k = 2): string => `$x = ${pT(a)} + ${k === 2 ? '2' : ''}k\\pi$ veya $x = ${pT(180 - a)} + ${k === 2 ? '2' : ''}k\\pi$`;
const cosGen = (a: number, k = 2): string => `$x = \\pm ${pT(Math.abs(a))} + ${k === 2 ? '2' : ''}k\\pi$`;
const tanGen = (a: number, k = 1): string => `$x = ${pT(a)} + ${k === 2 ? '2' : ''}k\\pi$`;
const listRoots = (rs: number[]): string => rs.map(pT).join(', ');

const denklem: Lesson = {
  id: 'ayt-trig-denklem',
  goal: '$\\sin x = a$, $\\cos x = a$ ve $\\tan x = a$ denklemlerinin genel çözümünü yazabilir, bir aralıktaki kökleri sayabilir ve ikinci dereceye dönüşen denklemleri çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\sin x = \\frac{1}{2}$ denkleminin bir kökü $\\frac{\\pi}{6}$. Ama sinüs grafiği $y = \\frac{1}{2}$ doğrusunu sonsuz kez keser.\n\nBir denklemin **genel çözümü**, bütün köklerini tek bir yazımla veren formüldür. Bu derste onu kuracak, sonra bir aralıktaki kökleri sayacağız.',
      viz: {
        t: 'plot',
        x: [-0.5, 13],
        y: [-1.4, 1.4],
        fns: [{ f: (x) => Math.sin(x), label: 'y = sin x', tone: 'acc' }],
        hlines: [0.5],
        pts: [Math.PI / 6, (5 * Math.PI) / 6, (13 * Math.PI) / 6, (17 * Math.PI) / 6].map((x) => ({ x, y: 0.5, tone: 'warn' as const })),
      },
    },
    {
      k: 'explain',
      text: 'Birim çemberde sinüs, noktanın yüksekliğidir. $y = a$ yatay doğrusu çemberi iki noktada keser: $\\alpha$ ve $\\pi - \\alpha$ açılarında. Tam tur eklemek noktayı değiştirmez; $k$ tam sayı olmak üzere:\n\n$$x = \\alpha + 2k\\pi \\text{ veya } x = \\pi - \\alpha + 2k\\pi$$\n\n$|a| > 1$ ise doğru çemberi kesmez, çözüm yoktur.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], X: [1, 0], P: [Math.cos(rad(30)), 0.5], Q: [Math.cos(rad(150)), 0.5], L: [-1.4, 0.5], M: [1.4, 0.5] },
        circles: [{ c: 'O', r: 1, tone: 'dim' }],
        segs: [{ s: 'LM', dash: true, tone: 'warn', label: 'y = a' }, { s: 'OP', tone: 'acc' }, { s: 'OQ', tone: 'info' }, 'OX'],
        angles: [{ a: 'XOP', label: 'α' }, { a: 'XOQ', label: 'π − α', tone: 'info' }],
        hide: ['X', 'L', 'M'],
      },
      rule: '$\\sin x = \\sin \\alpha \\iff x = \\alpha + 2k\\pi$ veya $x = \\pi - \\alpha + 2k\\pi$ ($k \\in \\mathbb{Z}$)',
    },
    {
      k: 'explain',
      text: 'Kosinüs, noktanın yatay konumudur. $x = a$ dikey doğrusu çemberi $\\alpha$ ve $-\\alpha$ açılarında keser; iki nokta $x$ eksenine göre simetriktir.\n\nGenel çözüm: $x = \\pm\\alpha + 2k\\pi$. ($\\pm$ "artı eksi" diye okunur.)',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], X: [1, 0], P: [0.5, Math.sin(rad(60))], Q: [0.5, -Math.sin(rad(60))], L: [0.5, 1.4], M: [0.5, -1.4] },
        circles: [{ c: 'O', r: 1, tone: 'dim' }],
        segs: [{ s: 'LM', dash: true, tone: 'warn', label: 'x = a' }, { s: 'OP', tone: 'acc' }, { s: 'OQ', tone: 'info' }, 'OX'],
        angles: [{ a: 'XOP', label: 'α' }, { a: 'QOX', label: 'α', tone: 'info' }],
        hide: ['X', 'L', 'M'],
      },
      rule: '$\\cos x = \\cos \\alpha \\iff x = \\pm\\alpha + 2k\\pi$ ($k \\in \\mathbb{Z}$)',
    },
    {
      k: 'quiz',
      text: '$\\cos x = \\frac{1}{2}$ denkleminin genel çözümü hangisidir? ($k$ tam sayı)',
      options: ['$x = \\frac{\\pi}{3} + k\\pi$', '$x = \\pm\\frac{\\pi}{3} + 2k\\pi$', '$x = \\frac{\\pi}{6} + 2k\\pi$ veya $x = \\frac{5\\pi}{6} + 2k\\pi$', '$x = \\frac{\\pi}{3} + 2k\\pi$ veya $x = \\frac{2\\pi}{3} + 2k\\pi$', '$x = \\pm\\frac{\\pi}{6} + 2k\\pi$'],
      answer: 1,
      why: '$\\cos \\frac{\\pi}{3} = \\frac{1}{2}$ ve kosinüste kökler $\\pm\\alpha$ biçimindedir. "$\\frac{\\pi}{3}$ veya $\\frac{2\\pi}{3}$" sinüsün kalıbıdır: $\\cos \\frac{2\\pi}{3} = -\\frac{1}{2}$.',
    },
    {
      k: 'explain',
      text: 'Tanjantın periyodu $\\pi$ dir ve bir periyotta her değeri bir kez alır. Bu yüzden tek bir kök bulup $k\\pi$ eklemek yeter:\n\n$$\\tan x = \\tan \\alpha \\iff x = \\alpha + k\\pi$$\n\nTanjant her gerçek değeri alır; $\\tan x = a$ denkleminin her $a$ için çözümü vardır.',
      viz: {
        t: 'plot',
        x: [-1.7, 6.4],
        y: [-3, 3],
        fns: [{ f: (x) => Math.tan(x), label: 'y = tan x', tone: 'acc' }],
        hlines: [1],
        pts: [Math.PI / 4, (5 * Math.PI) / 4].map((x) => ({ x, y: 1, tone: 'warn' as const })),
      },
      rule: '$\\tan x = \\tan \\alpha \\iff x = \\alpha + k\\pi$ ($k \\in \\mathbb{Z}$)',
    },
    {
      k: 'quiz',
      text: '$2\\cos x - 3 = 0$ denkleminin $[0, 2\\pi)$ aralığında kaç kökü vardır?',
      options: ['$0$', '$1$', '$2$', '$3$', '$4$'],
      answer: 0,
      why: '$\\cos x = \\frac{3}{2}$ olmalı. Ama kosinüs $1$\'den büyük olamaz: $x = \\frac{3}{2}$ doğrusu birim çemberi kesmez. Kök yoktur.',
    },
    {
      k: 'example',
      text: '$\\sin 2x = \\frac{1}{2}$ denkleminin $[0, 2\\pi)$ aralığındaki köklerini bul.',
      lines: [
        '$u = 2x$ de. $x \\in [0, 2\\pi)$ iken $u \\in [0, 4\\pi)$: iki tam tur.',
        '$\\sin u = \\frac{1}{2}$: $u = \\frac{\\pi}{6} + 2k\\pi$ veya $u = \\frac{5\\pi}{6} + 2k\\pi$',
        '$[0, 4\\pi)$ içinde: $u = \\frac{\\pi}{6}, \\frac{5\\pi}{6}, \\frac{13\\pi}{6}, \\frac{17\\pi}{6}$',
        '$x = \\frac{u}{2}$: $\\frac{\\pi}{12}, \\frac{5\\pi}{12}, \\frac{13\\pi}{12}, \\frac{17\\pi}{12}$',
        '$4$ kök var. Genel kural: $\\sin bx$ bir turda $b$ kez dolaşır, kök sayısı $b$ katına çıkar.',
      ],
    },
    {
      k: 'explain',
      text: '$2\\sin^2 x - \\sin x - 1 = 0$ gibi bir denklemde $t = \\sin x$ de: $2t^2 - t - 1 = 0$, yani $(2t + 1)(t - 1) = 0$.\n\n$t = 1$ ya da $t = -\\frac{1}{2}$. İkisi de $[-1, 1]$ içinde. $\\sin x = 1$ bir kök ($\\frac{\\pi}{2}$), $\\sin x = -\\frac{1}{2}$ iki kök ($\\frac{7\\pi}{6}$, $\\frac{11\\pi}{6}$) verir.',
      rule: 'İkinci dereceden görünen denklemde $t = \\sin x$ (ya da $\\cos x$) de, çöz; $[-1, 1]$ dışındaki $t$ değerlerini at.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\sin x \\cos x = \\sin x$ denkleminde iki yanı $\\sin x$ ile bölme: $\\sin x = 0$ köklerini kaybedersin. Ortak çarpana al: $\\sin x(\\cos x - 1) = 0$.\n\nAralığa bak: $[0, 2\\pi]$ kapalıdır, $2\\pi$ de sayılır; $[0, 2\\pi)$ açıktır, sayılmaz.',
    },
    {
      k: 'input',
      text: '$\\cos 2x = \\cos x$ denkleminin $[0, 2\\pi)$ aralığında kaç kökü vardır?',
      answer: '3',
      hints: ['$\\cos 2x = 2\\cos^2 x - 1$ yaz ve $t = \\cos x$ de.', '$2t^2 - t - 1 = 0$: $(2t + 1)(t - 1) = 0$'],
      solution: '$2\\cos^2 x - \\cos x - 1 = 0$ ise $\\cos x = 1$ ya da $\\cos x = -\\frac{1}{2}$. Kökler: $0$, $\\frac{2\\pi}{3}$, $\\frac{4\\pi}{3}$. Toplam $3$ kök.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1595',
      who: 'François Viète',
      text: 'Adriaan van Roomen 1593\'te bütün matematikçilere $45$. dereceden bir denklem sordu. Viète, denklemin $\\sin 45\\theta$ ifadesini $\\sin \\theta$ cinsinden yazmaktan geldiğini gördü.\n\nBu bir trigonometrik denklemdi: açıyı $45$ eşit parçaya bölerek $23$ pozitif kökü buldu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bir şehirde gün uzunluğu yıl boyunca sinüs eğrisine yakın değişir. "Gün hangi tarihlerde $12$ saat?" sorusu bir trigonometrik denklemdir ve iki cevabı vardır: ilkbahar ve sonbahar.\n\nGelgitte suyun belli bir yüksekliğe ne zaman çıkacağı da böyle hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\sin x = \\sin \\alpha$: $x = \\alpha + 2k\\pi$ veya $x = \\pi - \\alpha + 2k\\pi$.\n- $\\cos x = \\cos \\alpha$: $x = \\pm\\alpha + 2k\\pi$. $\\tan x = \\tan \\alpha$: $x = \\alpha + k\\pi$.\n- $f(bx)$ denkleminde kök sayısı $b$ katına çıkar.\n\n$|a| > 1$ ise sinüs ve kosinüs denkleminin çözümü yoktur. Ortak çarpanı bölerek atma.',
    },
  ],
  gens: [
    // general solution; sum of roots
    (r, lv) => {
      if (lv === 1) {
        const f = r.pick(['sin', 'cos', 'tan'] as const);
        const A: Record<typeof f, number[]> = { sin: [30, 45, 60, -30, -45, -60], cos: [30, 45, 60, 120, 135, 150], tan: [30, 45, 60, -30, -45, -60] };
        const a = r.pick(A[f]);
        const v = exact(f, a) as string;
        const right = f === 'sin' ? sinGen(a) : f === 'cos' ? cosGen(a) : tanGen(a);
        const cands = f === 'sin' ? [cosGen(a), tanGen(a), sinGen(a, 1), sinGen(90 - a), tanGen(a, 2), cosGen(90 - a)] : f === 'cos' ? [sinGen(a), tanGen(a), cosGen(a, 1), cosGen(90 - a), sinGen(90 - a), tanGen(a, 2)] : [tanGen(a, 2), cosGen(a), sinGen(a), tanGen(-a), tanGen(90 - a), cosGen(a, 1)];
        return mcq({
          text: `$\\${f} x = ${v}$ denkleminin genel çözümü hangisidir? ($k$ tam sayı)`,
          right,
          wrong: others(right, cands),
          sol: [`$\\${f} ${pT(a)} = ${v}$, öyleyse $\\alpha = ${pT(a)}$ alınabilir.`, f === 'sin' ? 'Sinüste kökler $\\alpha$ ve $\\pi - \\alpha$ biçimindedir, periyot $2\\pi$.' : f === 'cos' ? 'Kosinüste kökler $\\pm\\alpha$ biçimindedir, periyot $2\\pi$.' : 'Tanjantta periyot $\\pi$: $x = \\alpha + k\\pi$.', `Sonuç: ${right}`],
        });
      }
      const f = r.pick(['sin', 'cos', 'tan'] as const);
      const V = r.pick(VALS[f].filter((x) => lv === 2 || x.t !== '0'));
      const b = lv === 3 ? r.pick([2, 3]) : 1;
      const rs = roots(f, V.v, b);
      const S = rs.reduce((s, x) => s + x, 0);
      const right = $(pT(S));
      return mcq({
        text: `$\\${f} ${argTex(b, 0)} = ${V.t}$ denkleminin $[0, 2\\pi)$ aralığındaki köklerinin toplamı kaçtır?`,
        right,
        wrong: others(right, [S + 180, S - 180, rs[0], S + 360, S - rs[0], 2 * S, S / 2, 360, S + 90, 720].filter((d) => d >= 0).map((d) => $(pT(d)))),
        sol: [b > 1 ? `$u = ${b}x$ de: $x \\in [0, 2\\pi)$ iken $u \\in [0, ${2 * b}\\pi)$.` : `$[0, 2\\pi)$ içinde $\\${f}$ değeri $${V.t}$ olan açıları bul.`, `Kökler: $${listRoots(rs)}$`, `Toplam: $${pT(S)}$`],
      });
    },
    // number of roots of f(bx + c) = a
    (r, lv) => {
      const f = r.pick(['sin', 'cos', 'tan'] as const);
      const b = lv === 1 ? r.pick([2, 3]) : r.pick([2, 3, 4]);
      const pool = VALS[f].filter((x) => (lv === 1 ? x.t !== '0' && x.t !== '1' && x.t !== '-1' : true));
      const V = r.pick(pool);
      const c = lv === 3 ? r.pick([-60, -45, -30, 30, 45, 60, 90]) : 0;
      const half = lv === 2 && r.bool();
      const hi = half ? 180 : 360;
      const closed = lv === 3;
      const rs = roots(f, V.v, b, c, hi, closed);
      const iv = `[0, ${half ? '\\pi' : '2\\pi'}${closed ? ']' : ')'}`;
      return numQ({
        text: `$\\${f}\\left(${argTex(b, c)}\\right) = ${V.t}$ denkleminin $${iv}$ aralığında kaç kökü vardır?`,
        ans: rs.length,
        wrong: [b * (half ? 1 : 2), b, rs.length + 1, rs.length - 1, 2 * rs.length],
        sol: [`$u = ${argTex(b, c)}$ de. $x$ aralığı boyunca $u$, $${pT(c)}$ değerinden $${pT(b * hi + c)}$ değerine gider${closed ? ' (uçlar dahil)' : ''}.`, `$x$ değerleri: $${rs.length ? listRoots(rs) : 'yok'}$`, `Kök sayısı: $${rs.length}$`],
      });
    },
    // equations that become quadratic
    (r, lv) => {
      const R: F2[] = [
        [1, 2],
        [-1, 2],
        [1, 1],
        [-1, 1],
        [0, 1],
        [2, 1],
        [3, 2],
        [-2, 1],
        [-3, 2],
      ];
      for (;;) {
        const [r1, r2] = r.shuffle(R).slice(0, 2);
        if (Math.abs(r1[0] / r1[1]) > 1 && Math.abs(r2[0] / r2[1]) > 1) continue;
        const f = r.pick(['sin', 'cos'] as const);
        // (d1 t - n1)(d2 t - n2)
        if (lv === 3 && r1[1] * r2[0] + r2[1] * r1[0] === 0) continue;
        let A = r1[1] * r2[1];
        let B = -(r1[1] * r2[0] + r2[1] * r1[0]);
        let C = r1[0] * r2[0];
        if (A < 0) [A, B, C] = [-A, -B, -C];
        const ft = `\\${f} x`;
        const other = f === 'sin' ? '\\cos x' : '\\sin x';
        // lv 3: f² = 1 - g²
        const eq = lv === 3 ? `${quadTex(A, -B, -(A + C), ft, other)} = 0` : `${quadTex(A, B, C, ft)} = 0`;
        const rs = [...new Set([...roots(f, r1[0] / r1[1]), ...roots(f, r2[0] / r2[1])])].sort((a, b) => a - b);
        const tl = [r1, r2].map((x) => `${ft} = ${frT(x)}`).join(' ya da ');
        const out = [r1, r2].filter((x) => Math.abs(x[0] / x[1]) > 1).map(frT);
        const sol = [
          lv === 3 ? `$${quadTex(1, 0, 0, other)} = 1 - ${quadTex(1, 0, 0, ft)}$ yaz: $${quadTex(A, B, C, ft)} = 0$` : `$t = ${ft}$ de: $${quadTex(A, B, C, 't')} = 0$`,
          `Çarpanlar: $${tl}$`,
          out.length ? `$${out.join(', ')}$ değeri $[-1, 1]$ dışında: atılır.` : 'İki değer de $[-1, 1]$ içinde.',
          `$[0, 2\\pi)$ içindeki kökler: $${listRoots(rs)}$`,
        ];
        if (lv === 2) {
          const S = rs.reduce((s, x) => s + x, 0);
          if (S === 0 || rs.length < 2) continue;
          const right = $(pT(S));
          return mcq({
            text: `$${eq}$ denkleminin $[0, 2\\pi)$ aralığındaki köklerinin toplamı kaçtır?`,
            right,
            wrong: others(right, [S + 180, S - 180, S - rs[0], S - rs[rs.length - 1], 2 * S, S + 360, 360, S + 90, 720, 180].filter((d) => d > 0).map((d) => $(pT(d)))),
            sol: [...sol.slice(0, 3), `Kökler: $${listRoots(rs)}$; toplam $${pT(S)}$`],
          });
        }
        return numQ({
          text: `$${eq}$ denkleminin $[0, 2\\pi)$ aralığında kaç kökü vardır?`,
          ans: rs.length,
          wrong: [4, rs.length + 1, rs.length - 1, 2],
          sol: [...sol, `Kök sayısı: $${rs.length}$`],
        });
      }
    },
  ],
};

export default [toplamFark, ikiKat, sinusKosinus, tersTrig, denklem] satisfies Lesson[];
