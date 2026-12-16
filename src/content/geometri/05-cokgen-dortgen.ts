// Geometri · Çokgenler ve dörtgenler
import type { Geo, Lesson, Question } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, gcd, sqrtTex, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
type P = [number, number];
const RAD = Math.PI / 180;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
/** a point at distance `len` and direction `deg` (degrees) from `o` */
const pol = (len: number, deg: number, o: P = [0, 0]): P => [r3(o[0] + len * Math.cos(deg * RAD)), r3(o[1] + len * Math.sin(deg * RAD))];
const add = (p: P, q: P, k = 1): P => [r3(p[0] + k * q[0]), r3(p[1] + k * q[1])];
const sub = (p: P, q: P): P => [p[0] - q[0], p[1] - q[1]];
const unit = (v: P): P => {
  const l = Math.hypot(v[0], v[1]);
  return [v[0] / l, v[1] / l];
};
const mid = (p: P, q: P): P => [r3((p[0] + q[0]) / 2), r3((p[1] + q[1]) / 2)];
const cen = (...ps: P[]): P => [r3(ps.reduce((s, p) => s + p[0], 0) / ps.length), r3(ps.reduce((s, p) => s + p[1], 0) / ps.length)];
/** the foot of the perpendicular from p to the line xy */
function foot(p: P, x: P, y: P): P {
  const d: P = [y[0] - x[0], y[1] - x[1]];
  const t = ((p[0] - x[0]) * d[0] + (p[1] - x[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
  return [r3(x[0] + t * d[0]), r3(x[1] + t * d[1])];
}
/** intersection of the line through a, b with the line through c, d */
function cross(a: P, b: P, c: P, d: P): P {
  const r: P = sub(b, a);
  const s: P = sub(d, c);
  const den = r[0] * s[1] - r[1] * s[0];
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den;
  return [r3(a[0] + t * r[0]), r3(a[1] + t * r[1])];
}
/** a point on the bisector of the angle u-v-w (from v) */
const bis = (u: P, v: P, w: P): P => add(v, add(unit(sub(u, v)), unit(sub(w, v))));
/** m(ABC) in LaTeX */
const m = (s: string) => `m(\\widehat{${s}})`;
const deg = (x: number) => `$${tex(x)}^\\circ$`;
const isInt = (x: number) => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
const LET = 'ABCDEFGHIJKL';
const named = (ps: P[], names = LET): Record<string, P> => Object.fromEntries(ps.map((p, i) => [names[i], p]));
/** the letters of the first n points: 'ABCDE' */
const word = (n: number) => LET.slice(0, n);
/** the angle at vertex i of an n-gon named by LET: 'EAB' for i = 0, n = 5 */
const vAng = (i: number, n: number) => LET[(i + n - 1) % n] + LET[i] + LET[(i + 1) % n];

/** a regular n-gon with its lowest side horizontal, counter-clockwise from the lower left */
const regPts = (n: number, R = 3): P[] => Array.from({ length: n }, (_, i) => pol(R, -90 - 180 / n + (360 * i) / n));

/** a convex polygon with the given interior angles (counter-clockwise, the first side is horizontal) */
function polyAng(ints: number[], size = 6): P[] {
  const n = ints.length;
  const th: number[] = [0];
  for (let i = 1; i < n; i++) th.push(th[i - 1] + 180 - ints[i]);
  const u = th.map((t): P => [Math.cos(t * RAD), Math.sin(t * RAD)]);
  // try length patterns for the free sides; keep the most even polygon
  const tries: number[][] = [[]];
  for (let i = 0; i < n - 2; i++) {
    const next: number[][] = [];
    for (const t of tries) for (const v of [0.7, 1, 1.4]) next.push([...t, v]);
    tries.splice(0, tries.length, ...next);
  }
  let best: number[] = [];
  let bestScore = -Infinity;
  for (const L of tries) {
    let sx = 0;
    let sy = 0;
    for (let i = 0; i < n - 2; i++) {
      sx += L[i] * u[i][0];
      sy += L[i] * u[i][1];
    }
    const [ax, ay] = u[n - 2];
    const [bx, by] = u[n - 1];
    const det = ax * by - ay * bx;
    const a = (-sx * by + bx * sy) / det;
    const b = (-ax * sy + sx * ay) / det;
    const lens = [...L.slice(0, n - 2), a, b];
    const score = Math.min(...lens) / Math.max(...lens);
    if (score > bestScore) {
      bestScore = score;
      best = lens;
    }
  }
  const tot = best.reduce((s, x) => s + x, 0);
  const pts: P[] = [[0, 0]];
  for (let i = 0; i < n - 1; i++) pts.push(add(pts[i], u[i], (best[i] * size * n) / tot / 1.2));
  return pts;
}

/** a polygon drawn from its angles, with labels at the vertices ('' = no mark) */
function angPoly(ints: number[], labels: string[], extra: Partial<Geo> = {}): Geo {
  const n = ints.length;
  const pts = named(polyAng(ints));
  return {
    t: 'geo',
    pts,
    polys: [word(n)],
    angles: labels.map((l, i) => (l ? { a: vAng(i, n), label: l } : '')).filter((a) => a),
    ...extra,
  };
}

/** k√n in LaTeX, simplified: rt(2, 12) = 4\sqrt{3}; rt(3, 1) = 3 */
const rt = (k: number, n: number) => {
  const s = sqrtTex(n);
  if (s === '1') return tex(k);
  if (!s.includes('\\sqrt')) return tex(k * Number(s));
  const [out, inside] = s.split('\\sqrt');
  const c = k * (out ? Number(out) : 1);
  return `${c === 1 ? '' : tex(c)}\\sqrt${inside}`;
};
/** the same as a plain label: 4√3 */
const rl = (k: number, n: number) => rt(k, n).replace(/\\sqrt\{(\d+)\}/, '√$1');
/** a multiple choice question whose options are k√n values */
function rootQ(q: { text: string; viz?: Geo; ans: [number, number]; wrong: [number, number][]; sol: string[]; unit?: string }): Question {
  const o = (k: number, n: number) => `$${rt(k, n)}$`;
  const right = o(...q.ans);
  const seen = new Set([right]);
  const wrong: string[] = [];
  const extra: [number, number][] = [
    [q.ans[0] * 2, q.ans[1]],
    [q.ans[0] + 1, q.ans[1]],
    [q.ans[0], q.ans[1] === 3 ? 2 : 3],
    [q.ans[0] * 3, q.ans[1]],
    [q.ans[0] + 2, q.ans[1]],
  ];
  for (const w of [...q.wrong, ...extra]) {
    if (w[0] <= 0 || w[1] <= 0 || !Number.isFinite(w[0])) continue;
    const s = o(...w);
    if (seen.has(s)) continue;
    seen.add(s);
    wrong.push(s);
    if (wrong.length === 4) break;
  }
  return mcq({ text: q.text, viz: q.viz, right, wrong, sol: q.sol, unit: q.unit });
}

/** the last spoken word of a whole number in Turkish: 40 → kırk, 300 → yüz */
function lastWord(x: number): string {
  const n = Math.abs(Math.round(x));
  const ones = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const tens = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  if (n === 0) return 'sıfır';
  if (n % 10) return ones[n % 10];
  if (n % 100) return tens[(n % 100) / 10];
  if (n % 1000) return 'yüz';
  return 'bin';
}
/** a Turkish case ending after a number, with the apostrophe: ek(10, 'e') = "'a", ek(4, 'dir') = "'tür" */
function ek(x: number, t: 'e' | 'den' | 'dir' | 'in' | 'i'): string {
  const w = lastWord(x);
  const vowels = [...w].filter((c) => 'aıoueiöü'.includes(c));
  const v = vowels[vowels.length - 1];
  const back = 'aıou'.includes(v);
  const four = v === 'a' || v === 'ı' ? 'ı' : v === 'o' || v === 'u' ? 'u' : v === 'e' || v === 'i' ? 'i' : 'ü';
  const endV = 'aıoueiöü'.includes(w[w.length - 1]);
  const hard = 'çfhkpsşt'.includes(w[w.length - 1]);
  const two = back ? 'a' : 'e';
  if (t === 'e') return `'${endV ? 'y' : ''}${two}`;
  if (t === 'den') return `'${hard ? 't' : 'd'}${two}n`;
  if (t === 'dir') return `'${hard ? 't' : 'd'}${four}r`;
  if (t === 'in') return `'${endV ? 'n' : ''}${four}n`;
  return `'${endV ? 'y' : ''}${four}`;
}

/** right triangles with whole sides [leg, leg, hypotenuse], legs up to 40 */
const TRIPLES: [number, number, number][] = [];
for (let a = 3; a <= 40; a++)
  for (let b = a + 1; b <= 40; b++) {
    const c = Math.sqrt(a * a + b * b);
    if (isInt(c)) TRIPLES.push([a, b, c]);
  }
const BASE: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [6, 8, 10],
];

const POLY_NAME: Record<number, string> = { 3: 'üçgen', 4: 'dörtgen', 5: 'beşgen', 6: 'altıgen', 7: 'yedigen', 8: 'sekizgen', 9: 'dokuzgen', 10: 'ongen', 12: 'onikigen' };
const pname = (n: number) => POLY_NAME[n] ?? `${n}-gen`;

// ---------------------------------------------------------------- Çokgenler
/** three regular hexagons around one point O */
function honey(): Geo {
  const pts: Record<string, P> = { O: [0, 0] };
  const polys: string[] = [];
  ['A', 'B', 'C'].forEach((L, j) => {
    const dir = 90 + 120 * j;
    const c = pol(1, dir);
    let w = '';
    for (let k = 0; k < 6; k++) {
      const p = pol(1, dir + 180 + 60 * k, c);
      if (k === 0) {
        w += 'O';
        continue;
      }
      pts[`${L}${k}`] = p;
      w += `${L}${k}`;
    }
    polys.push(w);
  });
  return {
    t: 'geo',
    pts,
    polys: polys.map((p, i) => ({ p, fill: i === 1 ? 'info' : 'acc' })),
    angles: [
      { a: 'A1OC5', label: '120°' },
      { a: 'B1OA5', label: '120°' },
      { a: 'C1OB5', label: '120°' },
    ],
    hide: Object.keys(pts),
  };
}

/** an n-gon cut into n − 2 triangles from A */
function fan(n: number): Geo {
  const ps = regPts(n);
  const polys: Geo['polys'] = [];
  for (let i = 1; i < n - 1; i++) polys.push({ p: `A${LET[i]}${LET[i + 1]}`, fill: i % 2 ? 'acc' : 'info' });
  return { t: 'geo', pts: named(ps), polys: [word(n), ...polys], hide: word(n).slice(1).split('') };
}

/** a regular hexagon with centre O */
function hexa(a: string, fillOne = true): Geo {
  const ps = regPts(6);
  return {
    t: 'geo',
    pts: { ...named(ps), O: [0, 0] },
    polys: ['ABCDEF', ...(fillOne ? [{ p: 'OAB', fill: 'acc' as const }] : [])],
    segs: ['OA', 'OB', 'OC', 'OD', 'OE', 'OF', ...(a ? [{ s: 'AB', label: a }] : [])],
    angles: [{ a: 'AOB', label: '60°' }],
  };
}

const extPent = (() => {
  const ints = [100, 110, 95, 120, 115];
  const ps = polyAng(ints);
  const pts: Record<string, P> = named(ps);
  const segs: Geo['segs'] = [];
  const angles: Geo['angles'] = [];
  ps.forEach((p, i) => {
    const prev = ps[(i + 4) % 5];
    const name = `${LET[i]}1`;
    pts[name] = add(p, unit(sub(p, prev)), 1.6);
    segs.push({ s: `${LET[i]}${name}`, dash: true });
    angles.push({ a: `${name}${LET[i]}${LET[(i + 1) % 5]}`, label: `${180 - ints[i]}°` });
  });
  return { t: 'geo', pts, polys: ['ABCDE'], segs, angles, hide: Object.keys(pts) } satisfies Geo;
})();

const octa = (() => {
  const ps = regPts(8);
  const pts: Record<string, P> = { ...named(ps), K: add(ps[1], unit(sub(ps[1], ps[0])), 2) };
  return { t: 'geo', pts, polys: ['ABCDEFGH'], segs: [{ s: 'BK', dash: true }], angles: [{ a: 'KBC', label: '45°' }, { a: 'ABC', label: '135°' }], hide: Object.keys(pts) } satisfies Geo;
})();

const cokgen: Lesson = {
  id: 'geo-cokgen',
  goal: 'Bu dersten sonra çokgenin iç ve dış açılarını, köşegen sayısını ve düzgün altıgenin alanını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Arı peteğinin gözleri altıgendir. Fayans ustası da zemini kare ya da altıgen karoyla boşluksuz döşer. Düzgün beşgen karoyla döşeyemez.\n\nNeden? Bir noktada buluşan karoların açıları tam $360^\\circ$ etmelidir. Önce çokgenin açılarını hesaplamayı öğren.',
      viz: honey(),
    },
    {
      k: 'explain',
      text: 'Kenarları doğru parçası olan kapalı şekle **çokgen** denir. Komşu olmayan iki köşeyi birleştiren parça **köşegendir**.\n\n$A$ köşesinden köşegenleri çiz: $n$ kenarlı çokgen $n - 2$ üçgene ayrılır. Her üçgen $180^\\circ$ getirir. Sürgüyü kaydır.',
      viz: {
        t: 'dyn',
        param: { label: 'Kenar sayısı', min: 3, max: 10, value: 5 },
        view: (n) => fan(n),
        caption: (n) => `$${n}$ kenar, $${n - 2}$ üçgen: $(${n} - 2) \\cdot 180^\\circ = ${(n - 2) * 180}^\\circ$`,
      },
      rule: 'n kenarlı çokgenin iç açıları toplamı (n − 2) · 180° olur.',
    },
    {
      k: 'quiz',
      text: 'Bir altıgenin iç açılarının toplamı kaç derecedir?',
      viz: fan(6),
      options: ['$1080^\\circ$', '$540^\\circ$', '$720^\\circ$', '$360^\\circ$', '$900^\\circ$'],
      answer: 2,
      why: '$(6 - 2) \\cdot 180^\\circ = 720^\\circ$: altıgen $4$ üçgene ayrılır. $1080^\\circ$: $6 \\cdot 180^\\circ$ almak. $540^\\circ$: beşgenin toplamı. $360^\\circ$: dış açıların toplamı.',
    },
    {
      k: 'explain',
      text: 'Bir kenarı uzat. Uzantı ile komşu kenar arasındaki açıya **dış açı** denir. İç açı ile dış açısı bütünlerdir.\n\nÇokgenin çevresinde yürüyen biri her köşede dış açı kadar döner. Başladığı yere tam bir tur dönerek gelir: dış açılar toplamı $360^\\circ$.',
      viz: extPent,
      rule: 'Her dışbükey çokgende dış açıların toplamı 360° olur; kenar sayısına bağlı değildir.',
    },
    {
      k: 'explain',
      text: 'Bütün kenarları eşit ve bütün açıları eşit çokgene **düzgün çokgen** denir.\n\nDış açıları da eşittir: her biri $\\frac{360^\\circ}{n}$. Bir iç açı $180^\\circ - \\frac{360^\\circ}{n}$ olur. Düzgün sekizgende dış açı $45^\\circ$, iç açı $135^\\circ$.',
      viz: octa,
      rule: 'Düzgün n-genin bir dış açısı 360°/n, bir iç açısı 180° − 360°/n olur.',
    },
    {
      k: 'example',
      text: 'Bir iç açısı $150^\\circ$ olan düzgün çokgen kaç kenarlıdır?',
      viz: { t: 'formula', tex: '180^\\circ - \\frac{360^\\circ}{n} = 150^\\circ', note: 'Düzgün çokgende bir iç açı' },
      lines: ['Önce dış açıyı bul: $180^\\circ - 150^\\circ = 30^\\circ$', 'Dış açılar eşit ve toplamı $360^\\circ$.', 'Kenar sayısı: $n = \\frac{360}{30} = 12$', 'Denetle: $(12 - 2) \\cdot 180^\\circ = 1800^\\circ$ ve $1800 : 12 = 150$'],
    },
    {
      k: 'explain',
      text: 'Bir köşeden kendisine ve iki komşusuna köşegen çizilmez. Her köşeden $n - 3$ köşegen çıkar; $n$ köşe için $n(n - 3)$ eder.\n\nAma her köşegeni iki ucundan iki kez saydın. İkiye böl.',
      viz: { t: 'geo', pts: named(regPts(6)), polys: ['ABCDEF'], segs: [{ s: 'AC', dash: true, tone: 'acc' }, { s: 'AD', dash: true, tone: 'acc' }, { s: 'AE', dash: true, tone: 'acc' }] },
      rule: 'n kenarlı çokgenin köşegen sayısı n(n − 3)/2 olur.',
    },
    {
      k: 'input',
      text: 'Köşegen sayısı $20$ olan çokgen kaç kenarlıdır?',
      answer: 8,
      hints: ['$\\frac{n(n - 3)}{2} = 20$ yaz. O zaman $n(n - 3) = 40$.', 'Farkı $3$ olan, çarpımı $40$ eden iki sayı ara.'],
      solution: '$n(n - 3) = 40$ ve $8 \\cdot 5 = 40$. Öyleyse $n = 8$: sekizgenin $20$ köşegeni vardır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'İç açılar toplamı kenar sayısıyla büyür. Dış açılar toplamı büyümez: üçgende de onikigende de $360^\\circ$.\n\nSık hata: $(n - 2) \\cdot 180^\\circ$ formülünü dış açılara uygulamak. Bir başka hata: köşegen sayısında $2$\'ye bölmeyi unutmak.',
      viz: { t: 'table', head: ['$n$', 'İç açılar', 'Dış açılar'], rows: [['$3$', '$180^\\circ$', '$360^\\circ$'], ['$4$', '$360^\\circ$', '$360^\\circ$'], ['$6$', '$720^\\circ$', '$360^\\circ$'], ['$12$', '$1800^\\circ$', '$360^\\circ$']] },
    },
    {
      k: 'quiz',
      text: 'Düzgün altıgenin merkezi köşelere birleştirilince merkezde $\\frac{360^\\circ}{6} = 60^\\circ$\'lik açılar oluşur; $6$ eşkenar üçgen çıkar. Kenarı $4$ olan düzgün altıgenin alanı kaçtır?',
      viz: hexa('4'),
      options: ['$4\\sqrt{3}$', '$12\\sqrt{3}$', '$96\\sqrt{3}$', '$24\\sqrt{3}$', '$48\\sqrt{3}$'],
      answer: 3,
      why: 'Bir eşkenar üçgen: $\\frac{4^2\\sqrt{3}}{4} = 4\\sqrt{3}$. Altı tanesi: $24\\sqrt{3}$. $4\\sqrt{3}$: tek üçgende kalmak. $96\\sqrt{3}$: $4$\'e bölmeyi unutmak.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, Elementler\'in 4. kitabında çemberin içine düzgün beşgen ve düzgün altıgen çizmeyi gösterdi.\n\nAltıgenin kenarı çemberin yarıçapına eşittir. Pergeli açmadan çember üzerinde $6$ kez işaretlersin. Bu, $6$ eşkenar üçgen fikrinin ta kendisidir.',
      viz: { t: 'geo', pts: { ...named(regPts(6)), O: [0, 0] }, polys: ['ABCDEF'], circles: [{ c: 'O', through: 'A', dash: true }], segs: [{ s: 'OA', label: 'r' }, { s: 'AB', label: 'r' }], hide: ['C', 'D', 'E', 'F'] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Arı peteğinde bir köşede $3$ altıgen buluşur: $3 \\cdot 120^\\circ = 360^\\circ$, boşluk kalmaz.\n- Düzgün beşgenin iç açısı $108^\\circ$; $360$\'ı tam bölmez. Bu yüzden düzgün beşgen karo zemini kaplamaz.\n- Klasik futbol topu $12$ beşgen ve $20$ altıgen parçadan dikilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İç açılar toplamı $(n - 2) \\cdot 180^\\circ$; dış açılar toplamı hep $360^\\circ$.\n- Düzgün $n$-gende dış açı $\\frac{360^\\circ}{n}$; köşegen sayısı $\\frac{n(n - 3)}{2}$.\n- Düzgün altıgen $6$ eşkenar üçgendir.\n\nKarıştırma: kenar sayısını bulmak için $360$\'ı **dış** açıya bölersin, iç açıya değil.',
    },
  ],
  gens: [
    // angles of a regular polygon
    (r, lv) => {
      if (lv === 1) {
        const n = r.pick([5, 6, 8, 9, 10, 12]);
        const ext = 360 / n;
        const int = 180 - ext;
        return numQ({
          text: `Düzgün ${pname(n)}in bir iç açısı kaç derecedir?`,
          viz: { t: 'geo', pts: named(regPts(n)), polys: [word(n)], angles: [{ a: vAng(0, n), label: '?' }], hide: word(n).split('') },
          ans: int,
          wrong: [ext, (n - 2) * 180, 180 - 2 * ext, int + ext].filter(isInt),
          fmt: deg,
          sol: [`İç açılar toplamı: $(${n} - 2) \\cdot 180^\\circ = ${(n - 2) * 180}^\\circ$`, `$${n}$ eş açıya böl: $${(n - 2) * 180} : ${n} = ${int}^\\circ$`, `Denetim: dış açı $360 : ${n} = ${ext}^\\circ$ ve $180 - ${ext} = ${int}$`],
        });
      }
      if (lv === 2) {
        const n = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]);
        const ext = 360 / n;
        const int = 180 - ext;
        const askInt = r.bool();
        return numQ({
          text: askInt ? `Bir iç açısı $${int}^\\circ$ olan düzgün çokgen kaç kenarlıdır?` : `Bir dış açısı $${ext}^\\circ$ olan düzgün çokgenin köşegen sayısı kaçtır?`,
          ans: askInt ? n : (n * (n - 3)) / 2,
          wrong: askInt ? [n - 2, n + 2, 2 * n, n - 3] : [n, n * (n - 3), (n * (n - 1)) / 2, ((n - 1) * (n - 4)) / 2],
          sol: askInt
            ? [`Dış açı: $180 - ${int} = ${ext}^\\circ$`, `Dış açılar eşit, toplamları $360^\\circ$: $n = \\frac{360}{${ext}} = ${n}$`]
            : [`Kenar sayısı: $n = \\frac{360}{${ext}} = ${n}$`, `Köşegen sayısı: $\\frac{${n} \\cdot ${n - 3}}{2} = ${(n * (n - 3)) / 2}$`],
        });
      }
      if (r.bool()) {
        const k = r.pick([2, 3, 4, 5, 7, 8]);
        const n = 2 * (k + 1);
        const ext = 180 / (k + 1);
        return numQ({
          text: `Bir düzgün çokgenin bir iç açısı, bir dış açısının $${k}$ katıdır. Bu çokgenin köşegen sayısı kaçtır?`,
          ans: (n * (n - 3)) / 2,
          wrong: [n, n * (n - 3), (n * (n - 1)) / 2, ((k + 1) * (k - 2)) / 2],
          sol: [`Dış açıya $x$ de: iç açı $${k}x$ olur.`, `Bütünler: $${k}x + x = 180$, $x = ${ext}^\\circ$`, `Kenar sayısı: $\\frac{360}{${ext}} = ${n}$`, `Köşegen: $\\frac{${n} \\cdot ${n - 3}}{2} = ${(n * (n - 3)) / 2}$`],
        });
      }
      const t = r.int(1, 5);
      const a = 2 * t;
      return rootQ({
        text: `Kenarı $${a}$ birim olan düzgün altıgenin alanı kaç birimkaredir?`,
        viz: hexa(`${a}`),
        ans: [6 * t * t, 3],
        wrong: [
          [t * t, 3],
          [24 * t * t, 3],
          [12 * t * t, 3],
          [6 * t * t, 2],
        ],
        sol: ['Merkezi köşelere birleştir: $6$ eşkenar üçgen oluşur.', `Bir üçgenin alanı: $\\frac{${a}^2\\sqrt{3}}{4} = ${rt(t * t, 3)}$`, `Altıgen: $6 \\cdot ${rt(t * t, 3)} = ${rt(6 * t * t, 3)}$`],
      });
    },
    // the sum of the interior angles with an unknown
    (r, lv) => {
      if (lv === 1) {
        let a: number[];
        let x: number;
        do {
          a = [r.int(85, 140), r.int(85, 140), r.int(85, 140), r.int(85, 140)];
          x = 540 - a.reduce((s, v) => s + v, 0);
        } while (x < 70 || x > 165);
        const at = r.int(0, 4);
        const ints = [...a.slice(0, at), x, ...a.slice(at)];
        return numQ({
          text: `Şekildeki $ABCDE$ beşgeninde verilen açılara göre $x$ kaç derecedir?`,
          viz: angPoly(ints, ints.map((v, i) => (i === at ? 'x' : `${v}°`))),
          ans: x,
          wrong: [720 - (540 - x), 180 - x, 360 - (540 - x) + 180, x + 20].filter((v) => v > 0),
          fmt: deg,
          sol: [`Beşgenin iç açıları toplamı: $(5 - 2) \\cdot 180^\\circ = 540^\\circ$`, `Verilenlerin toplamı: $${a.join(' + ')} = ${540 - x}$`, `$x = 540 - ${540 - x} = ${x}^\\circ$`],
        });
      }
      if (lv === 2) {
        let a: number[];
        let x: number;
        let s: number;
        do {
          x = r.int(50, 85);
          a = [r.int(100, 165), r.int(100, 165), r.int(100, 165)];
          s = 720 - 3 * x;
          a.push(s - a[0] - a[1] - a[2]);
        } while (a[3] < 95 || a[3] > 170);
        const ints = [a[0], x, a[1], a[2], 2 * x, a[3]];
        const labels = ints.map((v, i) => (i === 1 ? 'x' : i === 4 ? '2x' : `${v}°`));
        return numQ({
          text: `Şekildeki $ABCDEF$ altıgeninde $${m('ABC')} = x$ ve $${m('DEF')} = 2x$ olduğuna göre $${m('DEF')}$ kaç derecedir?`,
          viz: angPoly(ints, labels),
          ans: 2 * x,
          wrong: [x, 3 * x, 720 - s, 2 * ((540 - s + 360) / 3)].filter((v) => v > 0 && isInt(v)),
          fmt: deg,
          sol: [`Altıgenin iç açıları toplamı: $(6 - 2) \\cdot 180^\\circ = 720^\\circ$`, `Verilen dört açının toplamı: $${a.join(' + ')} = ${s}$`, `$x + 2x = 720 - ${s} = ${3 * x}$, yani $x = ${x}^\\circ$`, `$${m('DEF')} = 2x = ${2 * x}^\\circ$`],
        });
      }
      const n = r.int(6, 12);
      const miss = r.pick([25, 35, 40, 55, 65, 70, 80, 95, 100, 110, 125, 130, 145, 160]);
      const S = (n - 2) * 180 - miss;
      return numQ({
        text: `Dışbükey bir çokgenin iç açılarından biri dışında kalan açılarının toplamı $${S}^\\circ$ ediyor. Dışarıda kalan iç açı kaç derecedir?`,
        ans: miss,
        wrong: [180 - miss, miss + 180, 360 - miss, miss + 45].filter((v) => v > 0),
        fmt: deg,
        sol: [`İç açılar toplamı $180$\'in katıdır ve $${S}$${ek(S, 'den')} büyüktür.`, 'Kalan açı $0^\\circ$ ile $180^\\circ$ arasında olmalı (dışbükey).', `$${S}$${ek(S, 'den')} büyük ilk kat: $${(n - 2) * 180} = (${n} - 2) \\cdot 180$`, `Çokgen ${n} kenarlı; açı: $${(n - 2) * 180} - ${S} = ${miss}^\\circ$`],
      });
    },
    // number of diagonals
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(5, 15);
        const d = (n * (n - 3)) / 2;
        return numQ({
          text: `${n} kenarlı bir çokgenin kaç köşegeni vardır?`,
          viz: n <= 12 ? { t: 'geo', pts: named(regPts(n)), polys: [word(n)], segs: Array.from({ length: n - 3 }, (_, i) => ({ s: `A${LET[i + 2]}`, dash: true })), hide: word(n).split('') } : undefined,
          ans: d,
          wrong: [n * (n - 3), (n * (n - 1)) / 2, n - 3, d + n],
          sol: [`Her köşeden $${n} - 3 = ${n - 3}$ köşegen çıkar.`, `$${n}$ köşe: $${n} \\cdot ${n - 3} = ${n * (n - 3)}$; her köşegen iki kez sayıldı.`, `Köşegen sayısı: $${n * (n - 3)} : 2 = ${d}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(6, 16);
        const d = (n * (n - 3)) / 2;
        return numQ({
          text: `Köşegen sayısı $${d}$ olan çokgen kaç kenarlıdır?`,
          ans: n,
          wrong: [n - 1, n + 1, n - 3, n + 3],
          sol: [`$\\frac{n(n - 3)}{2} = ${d}$, yani $n(n - 3) = ${2 * d}$`, `Farkı $3$ olan çarpanlar: $${n} \\cdot ${n - 3} = ${2 * d}$`, `$n = ${n}$`],
        });
      }
      const n = r.int(7, 14);
      const d = (n * (n - 3)) / 2;
      const t = n - 2;
      const bySum = r.bool();
      return numQ({
        text: bySum ? `İç açılarının toplamı $${(n - 2) * 180}^\\circ$ olan bir çokgenin kaç köşegeni vardır?` : `Bir çokgen, tek bir köşesinden çizilen bütün köşegenlerle $${t}$ üçgene ayrılıyor. Bu çokgenin kaç köşegeni vardır?`,
        ans: d,
        wrong: [n * (n - 3), (t * (t - 3)) / 2, n - 3, ((n + 1) * (n - 2)) / 2],
        sol: bySum
          ? [`$(n - 2) \\cdot 180 = ${(n - 2) * 180}$, yani $n - 2 = ${t}$ ve $n = ${n}$`, `Köşegen: $\\frac{${n} \\cdot ${n - 3}}{2} = ${d}$`]
          : [`Bir köşeden çizilen köşegenler $n - 2$ üçgen verir: $n - 2 = ${t}$`, `$n = ${n}$`, `Köşegen: $\\frac{${n} \\cdot ${n - 3}}{2} = ${d}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Dörtgenler
/** a quadrilateral ABCD whose diagonals cross at right angles at E(0, 0): |AE| = p, |BE| = q, |EC| = r, |ED| = s */
function perpQuad(p: number, q: number, rr: number, s: number, ex: Partial<Geo> = {}, dl: [string, string] = ['', '']): Geo {
  return {
    t: 'geo',
    pts: { A: [-p, 0], B: [0, -q], C: [rr, 0], D: [0, s], E: [0, 0] },
    polys: ['ABCD'],
    rights: ['DEC'],
    ...ex,
    segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }, ...(ex.segs ?? [])],
    texts: [
      ...(dl[0] ? [{ at: [r3(rr * 0.6), r3(-0.07 * Math.max(p + rr, q + s))] as P, s: dl[0], tone: (/^\d/.test(dl[0]) ? 'ok' : 'warn') as 'ok' | 'warn' }] : []),
      ...(dl[1] ? [{ at: [r3(0.07 * Math.max(p + rr, q + s)), r3(s * 0.6)] as P, s: dl[1], tone: (/^\d/.test(dl[1]) ? 'ok' : 'warn') as 'ok' | 'warn' }] : []),
    ],
  };
}

/** ABCD from its angles, with the bisectors of A and B meeting at E */
function bisQuad(ints: number[], labels: string[], eLabel: string): Geo {
  const [A, B, C, D] = polyAng(ints);
  const E = cross(A, bis(D, A, B), B, bis(A, B, C));
  return {
    t: 'geo',
    pts: { A, B, C, D, E },
    polys: ['ABCD'],
    segs: [{ s: 'AE', dash: true }, { s: 'BE', dash: true }],
    angles: [...labels.map((l, i) => (l ? { a: vAng(i, 4), label: l } : '')).filter((a) => a), { a: 'AEB', label: eLabel }],
  };
}

/** quadrilaterals with perpendicular diagonals and whole sides a, b, c, d */
const PQ: { a: number; b: number; c: number; d: number; p: number; q: number; r: number; s: number }[] = [];
for (let a = 3; a <= 14; a++)
  for (let b = 3; b <= 14; b++)
    for (let c = 3; c <= 14; c++) {
      const d2 = a * a + c * c - b * b;
      const d = Math.sqrt(d2);
      if (d2 <= 0 || !isInt(d) || d < 3 || a === b || b === c) continue;
      const lo = Math.max(0, a * a - b * b);
      const hi = Math.min(a * a, d2, a * a - b * b + c * c);
      if (hi - lo < 4) continue;
      const p2 = (lo + hi) / 2;
      const q2 = a * a - p2;
      const r2 = b * b - q2;
      const s2 = c * c - r2;
      const [p, q, r, s] = [p2, q2, r2, s2].map(Math.sqrt);
      if (Math.min(p, q, r, s) < 0.6) continue;
      PQ.push({ a, b, c, d, p, q, r, s });
    }

const dortgen: Lesson = {
  id: 'geo-dortgen',
  goal: 'Bu dersten sonra dörtgenin açılarını, köşegenleri dik dörtgenin alanını ve kenar bağıntısını, komşu açıortayların açısını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir tarlanın dört köşesi var ama kenarları paralel değil. Dikdörtgen formülü burada işe yaramaz.\n\nYine de her dörtgen için geçerli bağıntılar vardır. Hepsinin anahtarı aynı: dörtgeni köşegenle üçgenlere ayırmak.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [6, -0.5], C: [7.5, 4], D: [1.5, 3.5] }, polys: [{ p: 'ABCD', fill: 'ok' }], texts: [{ at: [3.8, 1.8], s: 'Alan = ?' }], hide: ['A', 'B', 'C', 'D'] },
    },
    {
      k: 'explain',
      text: 'Dört kenarlı çokgene **dörtgen** denir. $[AC]$ köşegeni dörtgeni iki üçgene ayırır.\n\nİki üçgenin açıları, dörtgenin açılarını tam olarak oluşturur: $180^\\circ + 180^\\circ = 360^\\circ$.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [6, -0.5], C: [7.5, 4], D: [1.5, 3.5] }, polys: [{ p: 'ABC', fill: 'acc' }, { p: 'ACD', fill: 'info' }], segs: [{ s: 'AC', dash: true }] },
      rule: 'Her dörtgenin iç açıları toplamı 360° olur.',
    },
    {
      k: 'quiz',
      text: '$ABCD$ dörtgeninde üç açı $80^\\circ$, $95^\\circ$ ve $110^\\circ$ olduğuna göre dördüncü açı kaç derecedir?',
      viz: angPoly([80, 95, 110, 75], ['80°', '95°', '110°', '?']),
      options: ['$75^\\circ$', '$105^\\circ$', '$255^\\circ$', '$85^\\circ$', '$65^\\circ$'],
      answer: 0,
      why: '$360 - (80 + 95 + 110) = 360 - 285 = 75^\\circ$. $105^\\circ$: $75$\'in bütünlerini almak. $255^\\circ$: toplamı $540^\\circ$ (beşgen) sanmak.',
    },
    {
      k: 'explain',
      text: 'Köşegenler $E$ noktasında dik kesişsin: $|AC| = e$, $|BD| = f$.\n\n$ABC$ ve $ADC$ üçgenlerinin ortak tabanı $e$; yükseklikleri $|BE|$ ve $|ED|$. Alan: $\\frac{e \\cdot |BE|}{2} + \\frac{e \\cdot |ED|}{2} = \\frac{e \\cdot f}{2}$.',
      viz: perpQuad(3, 2.5, 5, 3, {}, ['e', 'f']),
      rule: 'Köşegenleri dik kesişen dörtgenin alanı e · f / 2 olur (e ve f köşegen uzunlukları).',
    },
    {
      k: 'explain',
      text: 'Aynı dörtgende kenarlar sırayla $a, b, c, d$; köşegen parçaları $p, q, r, s$ olsun. Pisagor: $a^2 = p^2 + q^2$, $b^2 = q^2 + r^2$, $c^2 = r^2 + s^2$, $d^2 = s^2 + p^2$.\n\n$a^2 + c^2$ ile $b^2 + d^2$ aynı dört kareden oluşur.',
      viz: perpQuad(3, 2.5, 5, 3, { segs: [{ s: 'AB', label: 'a' }, { s: 'BC', label: 'b' }, { s: 'CD', label: 'c' }, { s: 'DA', label: 'd' }] }),
      rule: 'Köşegenleri dik dörtgende karşılıklı kenarların kareleri toplamı eşittir: a² + c² = b² + d².',
    },
    {
      k: 'example',
      text: '$ABCD$ dörtgeninde köşegenler diktir. $|AB| = 7$, $|BC| = 9$, $|CD| = 6$ olduğuna göre $|DA| = x$ kaçtır?',
      viz: perpQuad(1, Math.sqrt(48), Math.sqrt(33), Math.sqrt(3), { segs: [{ s: 'AB', label: '7' }, { s: 'BC', label: '9' }, { s: 'CD', label: '6' }, { s: 'DA', label: 'x' }] }),
      lines: ['Köşegenler dik: karşılıklı kenarların kareleri toplamı eşit.', '$[AB]$ ile $[CD]$ karşılıklı, $[BC]$ ile $[DA]$ karşılıklı.', '$7^2 + 6^2 = 9^2 + x^2$', '$49 + 36 = 81 + x^2$, yani $x^2 = 4$', '$x = 2$'],
    },
    {
      k: 'input',
      text: 'Köşegenleri dik kesişen bir dörtgenin köşegenleri $12$ cm ve $9$ cm\'dir. Alanı kaç cm²\'dir?',
      viz: perpQuad(4, 3, 8, 6, { segs: [{ s: 'AE', label: '4' }, { s: 'EC', label: '8' }, { s: 'BE', label: '3' }, { s: 'ED', label: '6' }] }),
      answer: 54,
      unit: 'cm²',
      hints: ['Köşegen uzunluklarını parçalardan topla: $4 + 8$ ve $3 + 6$.', 'Alan $\\frac{e \\cdot f}{2}$.'],
      solution: '$e = 12$, $f = 9$. Alan $= \\frac{12 \\cdot 9}{2} = 54$ cm².',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\frac{e \\cdot f}{2}$ yalnız köşegenler **dik** ise doğrudur. Köşegenler $\\alpha$ açısıyla kesişirse alan $\\frac{e \\cdot f \\cdot \\sin\\alpha}{2}$ olur. $\\alpha = 90^\\circ$ iken $\\sin\\alpha = 1$.\n\n$a^2 + c^2 = b^2 + d^2$ bağıntısı da yalnız dik köşegenlerde geçerlidir.',
      viz: { t: 'geo', pts: { A: [-3, 0], B: pol(2.5, 240), C: [5, 0], D: pol(3, 60), E: [0, 0] }, polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }], angles: [{ a: 'CED', label: 'α' }] },
    },
    {
      k: 'explain',
      text: '$A$ ve $B$ açılarının açıortayları $E$\'de kesişsin. $ABE$ üçgeninde: $m(\\widehat{AEB}) = 180^\\circ - \\frac{A + B}{2}$.\n\n$A + B = 360^\\circ - (C + D)$ olduğundan $m(\\widehat{AEB}) = \\frac{C + D}{2}$.',
      viz: (() => {
        const g = bisQuad([70, 100, 80, 110], ['', '', '', ''], '?');
        return { ...g, angles: [{ a: 'DAE', label: 'α' }, { a: 'EAB', label: 'α' }, { a: 'ABE', label: 'β' }, { a: 'EBC', label: 'β' }, { a: 'AEB', label: '?' }] };
      })(),
      rule: 'Dörtgende komşu A ve B açılarının açıortayları arasındaki açı (C + D)/2 olur.',
    },
    {
      k: 'quiz',
      text: '$ABCD$ dörtgeninde $m(\\widehat{C}) = 100^\\circ$, $m(\\widehat{D}) = 120^\\circ$. $A$ ve $B$ açılarının açıortayları $E$\'de kesişiyor. $m(\\widehat{AEB})$ kaç derecedir?',
      viz: bisQuad([60, 80, 100, 120], ['', '', '100°', '120°'], '?'),
      options: ['$70^\\circ$', '$110^\\circ$', '$55^\\circ$', '$140^\\circ$', '$220^\\circ$'],
      answer: 1,
      why: '$\\frac{100 + 120}{2} = 110^\\circ$. $70^\\circ$: $\\frac{A + B}{2}$ değerinde kalmak. $140^\\circ$: $A + B$ toplamı. $55^\\circ$: $4$\'e bölmek.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 100 dolayı',
      who: 'Edfu, Mısır',
      text: 'Edfu Tapınağı duvarındaki tarla kayıtlarında dörtgen alan şöyle hesaplanır: karşılıklı kenarların ortalamaları çarpılır.\n\nBu kural yalnız dikdörtgende doğrudur; öbür dörtgenlerde alanı büyük bulur. Doğru yol dörtgeni köşegenle üçgenlere bölmektir.',
      viz: { t: 'formula', tex: '\\frac{a + c}{2} \\cdot \\frac{b + d}{2}', note: 'Mısır kuralı: yalnız dikdörtgende tam doğru' },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Uçurtmanın iki çıtası dik bağlanır; kâğıt alanı $\\frac{e \\cdot f}{2}$ ile bulunur.\n- Tapu planında düzensiz arsa bir köşegenle iki üçgene bölünerek ölçülür.\n- Dört ayaklı masanın ayakları aynı düzlemde değilse masa sallanır; dört köşe tek bir dörtgen oluşturmaz.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İç açılar toplamı $360^\\circ$.\n- Köşegenler dik ise alan $\\frac{e \\cdot f}{2}$ ve $a^2 + c^2 = b^2 + d^2$.\n- Komşu iki açının açıortayları arasındaki açı, öbür iki açının toplamının yarısıdır.\n\nKarıştırma: $\\frac{e \\cdot f}{2}$ dik köşegen ister; genel dörtgende $\\sin\\alpha$ ile çarp.',
    },
  ],
  gens: [
    // angles of a quadrilateral
    (r, lv) => {
      if (lv === 1) {
        let a: number[];
        let x: number;
        do {
          a = [r.int(60, 150), r.int(60, 150), r.int(60, 150)];
          x = 360 - a[0] - a[1] - a[2];
        } while (x < 50 || x > 160);
        const at = r.int(0, 3);
        const ints = [...a.slice(0, at), x, ...a.slice(at)];
        return numQ({
          text: `Şekildeki $ABCD$ dörtgeninde verilenlere göre $x$ kaç derecedir?`,
          viz: angPoly(ints, ints.map((v, i) => (i === at ? 'x' : `${v}°`))),
          ans: x,
          wrong: [540 - (360 - x), 180 - x, x + 10, x - 10].filter((v) => v > 0),
          fmt: deg,
          sol: ['Dörtgenin iç açıları toplamı $360^\\circ$.', `Verilenler: $${a.join(' + ')} = ${360 - x}$`, `$x = 360 - ${360 - x} = ${x}^\\circ$`],
        });
      }
      if (lv === 2) {
        let x: number;
        let p: number;
        let C: number;
        let D: number;
        do {
          x = r.int(30, 60);
          p = r.pick([10, 15, 20, 25, 30, 40]);
          C = r.int(60, 140);
          D = 360 - 3 * x - p - C;
        } while (D < 60 || D > 160 || 2 * x > 170);
        return numQ({
          text: `$ABCD$ dörtgeninde $m(\\widehat{A}) = (x + ${p})^\\circ$, $m(\\widehat{B}) = 2x$, $m(\\widehat{C}) = ${C}^\\circ$ ve $m(\\widehat{D}) = ${D}^\\circ$ olduğuna göre $m(\\widehat{B})$ kaç derecedir?`,
          viz: angPoly([x + p, 2 * x, C, D], [`x+${p}°`, '2x', `${C}°`, `${D}°`]),
          ans: 2 * x,
          wrong: [x, x + p, 180 - 2 * x, 3 * x],
          fmt: deg,
          sol: [`Açılar toplamı: $(x + ${p}) + 2x + ${C} + ${D} = 360$`, `$3x + ${p + C + D} = 360$, yani $3x = ${3 * x}$`, `$x = ${x}^\\circ$ ve $m(\\widehat{B}) = 2x = ${2 * x}^\\circ$`],
        });
      }
      let w: number[];
      let k: number;
      do {
        w = [r.int(2, 7), r.int(2, 7), r.int(2, 7), r.int(2, 7)];
        k = w.reduce((s, v) => s + v, 0);
      } while (360 % k !== 0 || (360 / k) * Math.max(...w) >= 170 || Math.max(...w) === Math.min(...w));
      const u = 360 / k;
      const big = Math.max(...w) * u;
      const small = Math.min(...w) * u;
      return numQ({
        text: `$ABCD$ dörtgeninde açıların ölçüleri $${w.join(' : ')}$ oranındadır (sırasıyla $A, B, C, D$). En büyük açı ile en küçük açının farkı kaç derecedir?`,
        viz: angPoly(w.map((v) => v * u), w.map((v) => `${v}k`)),
        ans: big - small,
        wrong: [big, small, big + small, (Math.max(...w) - Math.min(...w)) * (180 / k)],
        fmt: deg,
        sol: [`Açılar: $${w.map((v) => `${v}k`).join(', ')}$; toplam $${k}k = 360^\\circ$`, `$k = ${u}^\\circ$`, `En büyük: $${big}^\\circ$, en küçük: $${small}^\\circ$`, `Fark: $${big} - ${small} = ${big - small}^\\circ$`],
      });
    },
    // perpendicular diagonals
    (r, lv) => {
      if (lv === 1) {
        const e = r.int(6, 20);
        const f = 2 * r.int(3, 10);
        const p = Math.round(e * 0.4);
        const q = Math.round(f * 0.45);
        return numQ({
          text: `Köşegenleri dik kesişen bir dörtgenin köşegen uzunlukları $${e}$ ve $${f}$ birimdir. Alanı kaç birimkaredir?`,
          viz: perpQuad(p, q, e - p, f - q, {}, [`${e}`, `${f}`]),
          ans: (e * f) / 2,
          wrong: [e * f, e + f, (e * f) / 4, 2 * (e + f)],
          sol: ['Köşegenler dik: alan $\\frac{e \\cdot f}{2}$.', `$\\frac{${e} \\cdot ${f}}{2} = ${(e * f) / 2}$`],
        });
      }
      if (lv === 2) {
        const Q = r.pick(PQ);
        return numQ({
          text: `$ABCD$ dörtgeninde köşegenler birbirine diktir. $|AB| = ${Q.a}$, $|BC| = ${Q.b}$ ve $|CD| = ${Q.c}$ olduğuna göre $|DA|$ kaçtır?`,
          viz: perpQuad(Q.p, Q.q, Q.r, Q.s, { segs: [{ s: 'AB', label: `${Q.a}` }, { s: 'BC', label: `${Q.b}` }, { s: 'CD', label: `${Q.c}` }, { s: 'DA', label: '?' }] }),
          ans: Q.d,
          wrong: [Q.a + Q.c - Q.b, Q.b, Math.abs(Q.a - Q.c) + Q.b, Q.d + 1],
          sol: ['Köşegenler dik: $|AB|^2 + |CD|^2 = |BC|^2 + |DA|^2$', `$${Q.a * Q.a} + ${Q.c * Q.c} = ${Q.b * Q.b} + |DA|^2$`, `$|DA|^2 = ${Q.d * Q.d}$, yani $|DA| = ${Q.d}$`],
        });
      }
      const [a0, b0, c0] = r.pick(BASE);
      const k = r.int(1, 2);
      const [p, q, ab] = r.bool() ? [a0 * k, b0 * k, c0 * k] : [b0 * k, a0 * k, c0 * k];
      let ec: number;
      let ed: number;
      do {
        ec = r.int(3, 14);
        ed = r.int(3, 14);
      } while (((p + ec) * (q + ed)) % 2 !== 0);
      const area = ((p + ec) * (q + ed)) / 2;
      return numQ({
        text: `$ABCD$ dörtgeninde köşegenler $E$ noktasında dik kesişiyor. $|AB| = ${ab}$, $|AE| = ${p}$, $|EC| = ${ec}$ ve $|ED| = ${ed}$ olduğuna göre $ABCD$\'nin alanı kaç birimkaredir?`,
        viz: perpQuad(p, q, ec, ed, { segs: [{ s: 'AB', label: `${ab}` }, { s: 'AE', label: `${p}` }, { s: 'EC', label: `${ec}` }, { s: 'ED', label: `${ed}` }] }),
        ans: area,
        wrong: [(p + ec) * (q + ed), ((p + ec) * ed) / 2, ((p + ec) * (ab + ed)) / 2, (ab * (p + ec)) / 2],
        sol: [`$ABE$ dik üçgeni: $|BE| = \\sqrt{${ab}^2 - ${p}^2} = ${q}$`, `$|AC| = ${p} + ${ec} = ${p + ec}$, $|BD| = ${q} + ${ed} = ${q + ed}$`, `Alan $= \\frac{${p + ec} \\cdot ${q + ed}}{2} = ${area}$`],
      });
    },
    // bisectors of two neighbouring angles
    (r, lv) => {
      const split = (sum: number): [number, number] => {
        const d = r.int(-15, 15);
        return [sum / 2 + d, sum / 2 - d];
      };
      if (lv === 1) {
        let C: number;
        let D: number;
        do {
          C = r.int(60, 140);
          D = r.int(60, 140);
        } while ((C + D) % 2 !== 0 || 360 - C - D < 80 || 360 - C - D > 280);
        const [A, B] = split(360 - C - D);
        const x = (C + D) / 2;
        return numQ({
          text: `$ABCD$ dörtgeninde $m(\\widehat{C}) = ${C}^\\circ$ ve $m(\\widehat{D}) = ${D}^\\circ$. $A$ ve $B$ açılarının açıortayları $E$ noktasında kesişiyor. $${m('AEB')}$ kaç derecedir?`,
          viz: bisQuad([A, B, C, D], ['', '', `${C}°`, `${D}°`], '?'),
          ans: x,
          wrong: [180 - x, C + D, x / 2, 360 - C - D].filter((v) => v < 360),
          fmt: deg,
          sol: [`$m(\\widehat{A}) + m(\\widehat{B}) = 360 - ${C} - ${D} = ${A + B}$`, `$ABE$ üçgeninde: $${m('AEB')} = 180 - \\frac{${A + B}}{2} = ${x}^\\circ$`, `Kısa yol: $\\frac{C + D}{2} = \\frac{${C + D}}{2} = ${x}^\\circ$`],
        });
      }
      if (lv === 2) {
        let A: number;
        let B: number;
        do {
          A = 2 * r.int(30, 70);
          B = 2 * r.int(30, 70);
        } while (360 - A - B < 90 || 360 - A - B > 260);
        const [C, D] = split(360 - A - B);
        const x = 180 - (A + B) / 2;
        return numQ({
          text: `$ABCD$ dörtgeninde $m(\\widehat{A}) = ${A}^\\circ$ ve $m(\\widehat{B}) = ${B}^\\circ$. Bu iki açının açıortayları $E$ noktasında kesişiyor. $${m('AEB')}$ kaç derecedir?`,
          viz: bisQuad([A, B, C, D], [`${A}°`, `${B}°`, '', ''], '?'),
          ans: x,
          wrong: [(A + B) / 2, 180 - A - B > 0 ? 180 - A - B : 360 - A - B, 90 - (A + B) / 4, x + 10],
          fmt: deg,
          sol: [`Yarım açılar: $\\frac{${A}}{2} = ${A / 2}^\\circ$ ve $\\frac{${B}}{2} = ${B / 2}^\\circ$`, `$ABE$ üçgeninde: $${m('AEB')} = 180 - ${A / 2} - ${B / 2} = ${x}^\\circ$`],
        });
      }
      let X: number;
      let t: number;
      do {
        X = r.int(70, 130);
        t = 2 * r.int(5, 25);
      } while (X - t / 2 < 50 || X + t / 2 > 160);
      const D = X - t / 2;
      const C = X + t / 2;
      const [A, B] = split(360 - C - D);
      return numQ({
        text: `$ABCD$ dörtgeninde $A$ ve $B$ açılarının açıortayları $E$\'de kesişiyor ve $${m('AEB')} = ${X}^\\circ$. $m(\\widehat{C}) = m(\\widehat{D}) + ${t}^\\circ$ olduğuna göre $m(\\widehat{D})$ kaç derecedir?`,
        viz: bisQuad([A, B, C, D], ['', '', `y+${t}°`, 'y'], `${X}°`),
        ans: D,
        wrong: [C, X - t, 2 * X - t, 180 - X],
        fmt: deg,
        sol: [`$${m('AEB')} = \\frac{C + D}{2}$, yani $C + D = ${2 * X}$`, `$D = y$ de: $(y + ${t}) + y = ${2 * X}$`, `$2y = ${2 * X - t}$, $y = ${D}^\\circ$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Yamuk
/** trapezoid ABCD with [AB] ∥ [DC]: A(0, 0), B(a, 0), D(off, h), C(off + c, h) */
const tz = (a: number, c: number, h: number, off = (a - c) / 2): Record<string, P> => ({ A: [0, 0], B: [a, 0], C: [r3(off + c), h], D: [r3(off), h] });
/** trapezoid from the base a, the height and the angles at A and B */
const tzAng = (a: number, h: number, A: number, B: number): Record<string, P> => ({ A: [0, 0], B: [a, 0], C: [r3(a - h / Math.tan(B * RAD)), h], D: [r3(h / Math.tan(A * RAD)), h] });
/** a trapezoid with both diagonals, crossing at E, and texts inside the four triangles */
function tzDiag(a: number, c: number, h: number, t: [string, string, string, string]): Geo {
  const p = tz(a, c, h, (a - c) / 2 - 0.4);
  const E = cross(p.A, p.C, p.B, p.D);
  const ins = (x: P, y: P): P => cen(x, y, E);
  const tone = (s: string) => (/^\d/.test(s) ? ('ok' as const) : ('warn' as const));
  const texts = [
    { at: ins(p.D, p.C), s: t[0] },
    { at: ins(p.A, p.B), s: t[1] },
    { at: ins(p.A, p.D), s: t[2] },
    { at: ins(p.B, p.C), s: t[3] },
  ]
    .filter((x) => x.s)
    .map((x) => ({ ...x, tone: tone(x.s) }));
  return { t: 'geo', pts: { ...p, E }, polys: ['ABCD'], segs: ['AC', 'BD'], texts };
}

const yamuk: Lesson = {
  id: 'geo-yamuk',
  goal: 'Bu dersten sonra yamukta açıları, orta tabanı, alanı ve köşegenlerin ayırdığı üçgenlerin alanlarını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Sulama kanalının kesiti çoğunlukla yamuktur: tabanı dar, üstü geniş. Kanaldan geçen su miktarı bu kesitin alanına bağlıdır.\n\nYamuğun alanı, bildiğin üçgen alanından çıkar. Nasıl olduğunu bu derste göreceksin.',
      viz: { t: 'geo', pts: { A: [1.5, 0], B: [6.5, 0], C: [8, 3], D: [0, 3], K: [-1, 3.6], L: [9, 3.6] }, polys: [{ p: 'ABCD', fill: 'info' }], segs: [{ s: 'DK', tone: 'dim' }, { s: 'CL', tone: 'dim' }], texts: [{ at: [4, 1.5], s: 'su' }], hide: ['A', 'B', 'C', 'D', 'K', 'L'] },
    },
    {
      k: 'explain',
      text: 'Yalnız bir çift kenarı paralel dörtgene **yamuk** denir. Paralel kenarlar **tabanlar**, öbür ikisi **yan kenarlardır**.\n\n$[AD]$ yan kenarı iki paralel tabanı keser. $A$ ve $D$ açıları karşı durumlu açılardır: toplamları $180^\\circ$.',
      viz: { t: 'geo', pts: tzAng(8, 3, 65, 50), polys: ['ABCD'], angles: [{ a: 'DAB', label: 'α' }, { a: 'CDA', label: '180°−α' }] },
      rule: 'Yamukta aynı yan kenara komşu iki açının toplamı 180° olur.',
    },
    {
      k: 'quiz',
      text: '$ABCD$ yamuğunda $[AB] \\parallel [DC]$, $m(\\widehat{A}) = 65^\\circ$ ve $m(\\widehat{B}) = 50^\\circ$. $m(\\widehat{C})$ kaç derecedir?',
      viz: { t: 'geo', pts: tzAng(8, 3, 65, 50), polys: ['ABCD'], angles: [{ a: 'DAB', label: '65°' }, { a: 'ABC', label: '50°' }, { a: 'BCD', label: '?' }] },
      options: ['$115^\\circ$', '$50^\\circ$', '$130^\\circ$', '$65^\\circ$', '$245^\\circ$'],
      answer: 2,
      why: '$B$ ile $C$ aynı yan kenarda ($[BC]$): $180 - 50 = 130^\\circ$. $115^\\circ$: $D$ açısı ($A$\'nın bütünleri). $245^\\circ$: $360 - 65 - 50$; $D$ de bilinmeden böyle çıkarılmaz.',
    },
    {
      k: 'explain',
      text: 'Yan kenarların orta noktalarını birleştiren $[KL]$\'ye **orta taban** denir.\n\n$[AC]$ köşegenini çiz. $ACD$ üçgeninde $|KN| = \\frac{c}{2}$, $ABC$ üçgeninde $|NL| = \\frac{a}{2}$: ikisi de üçgende orta tabandır. Toplam $\\frac{a + c}{2}$.',
      viz: (() => {
        const p = tz(8, 4, 3, 1.5);
        const K = mid(p.A, p.D);
        const L = mid(p.B, p.C);
        const N = mid(p.A, p.C);
        return { t: 'geo', pts: { ...p, K, L, N }, polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'KN', label: 'c/2', tone: 'acc' }, { s: 'NL', label: 'a/2', tone: 'acc' }, { s: 'AB', label: 'a' }, { s: 'DC', label: 'c' }] } satisfies Geo;
      })(),
      rule: 'Yamukta orta taban tabanlara paraleldir ve uzunluğu (a + c)/2 olur.',
    },
    {
      k: 'explain',
      text: 'Yamuğu $[AC]$ ile iki üçgene böl. Tabanları $a$ ve $c$; yükseklikleri aynı: tabanlar arası uzaklık $h$.\n\n$$\\frac{a \\cdot h}{2} + \\frac{c \\cdot h}{2} = \\frac{a + c}{2} \\cdot h$$\n\nSürgüyle üst tabanı değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'Üst taban c', min: 0, max: 8, value: 4 },
        view: (c) => {
          const p = tz(8, c, 4);
          return { t: 'geo', pts: { ...p, H: [p.D[0], 0] }, polys: [{ p: 'ABC', fill: 'acc' }, { p: 'ACD', fill: 'info' }], segs: [{ s: 'DH', dash: true, label: '4' }, { s: 'AB', label: '8' }], hide: ['H'] };
        },
        caption: (c) => `Alan $= \\frac{8 + ${c}}{2} \\cdot 4 = ${(8 + c) * 2}$${c === 0 ? ': yamuk bir üçgene döndü.' : c === 8 ? ': yamuk bir dikdörtgene döndü.' : ''}`,
      },
      rule: 'Yamuğun alanı = (a + c)/2 · h, yani orta taban çarpı yükseklik.',
    },
    {
      k: 'explain',
      text: 'Yan kenarları eşit yamuğa **ikizkenar yamuk** denir; taban açıları eşittir. Üst köşelerden dikme indir: ortada $c$, iki uçta eş parçalar kalır. Her parça $\\frac{a - c}{2}$.\n\nBir yan kenarı tabanlara dik olan yamuğa **dik yamuk** denir.',
      viz: (() => {
        const p = tz(10, 4, 4);
        const H: P = [p.D[0], 0];
        const K: P = [p.C[0], 0];
        return { t: 'geo', pts: { ...p, H, K }, polys: ['ABCD'], segs: [{ s: 'DH', dash: true }, { s: 'CK', dash: true }, { s: 'AH', label: '(a−c)/2' }, { s: 'KB', label: '(a−c)/2' }, { s: 'AD', tick: 1 }, { s: 'BC', tick: 1 }, { s: 'DC', label: 'c' }], rights: ['DHB'] } satisfies Geo;
      })(),
      rule: 'İkizkenar yamukta üst köşelerden inen dikmeler, alt tabanın iki ucunda (a − c)/2 uzunluğunda eş parçalar ayırır.',
    },
    {
      k: 'input',
      text: '$ABCD$ dik yamuğunda $[AD]$ tabanlara diktir. $|AB| = 11$, $|DC| = 5$ ve $|BC| = 10$ olduğuna göre yamuğun alanı kaçtır?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [11, 0], C: [5, 8], D: [0, 8], H: [5, 0] }, polys: ['ABCD'], segs: [{ s: 'AB', label: '11' }, { s: 'DC', label: '5' }, { s: 'BC', label: '10' }, { s: 'CH', dash: true }], rights: ['BAD', 'CHB'] },
      answer: 64,
      hints: ['$C$\'den $[AB]$\'ye dikme indir: $|HB| = 11 - 5 = 6$.', '$CHB$ dik üçgeninde $|CH|$ yüksekliktir: $6, ?, 10$.'],
      solution: '$|HB| = 6$, $|CH| = \\sqrt{100 - 36} = 8$. Alan $= \\frac{11 + 5}{2} \\cdot 8 = 8 \\cdot 8 = 64$.',
    },
    {
      k: 'explain',
      text: 'Köşegenler $E$\'de kesişsin. $ABD$ ile $ABC$ üçgenleri aynı $[AB]$ tabanına ve aynı yüksekliğe sahiptir: alanları eşit. İkisinden ortak $ABE$\'yi çıkar: $A(AED) = A(BEC)$.\n\nAyrıca $DEC \\sim BEA$; benzerlik oranı $\\frac{c}{a}$.',
      viz: (() => {
        const g = tzDiag(9, 5, 4, ['', '', 'S', 'S']);
        return { ...g, polys: ['ABCD', { p: 'AED', fill: 'acc' }, { p: 'BCE', fill: 'acc' }] } satisfies Geo;
      })(),
      rule: 'Yamukta köşegenlerin yan kenarlarda oluşturduğu iki üçgenin alanları eşittir.',
    },
    {
      k: 'example',
      text: '$ABCD$ yamuğunda $[AB] \\parallel [DC]$ ve köşegenler $E$\'de kesişiyor. $A(DEC) = 4$ ve $A(AEB) = 9$ ise yamuğun alanı kaçtır?',
      viz: tzDiag(6, 4, 3, ['4', '9', '?', '?']),
      lines: ['$DEC \\sim BEA$: alanlar oranı $\\frac{4}{9}$, benzerlik oranı $\\frac{2}{3}$.', 'Öyleyse $\\frac{|DE|}{|EB|} = \\frac{2}{3}$.', '$AED$ ile $AEB$ aynı yüksekliği paylaşır: alanlar oranı taban oranıdır.', '$A(AED) = 9 \\cdot \\frac{2}{3} = 6$; aynı şekilde $A(BEC) = 6$.', 'Toplam: $4 + 9 + 6 + 6 = 25$'],
    },
    {
      k: 'quiz',
      text: 'İkizkenar bir yamuğun tabanları $10$ ve $4$, yan kenarları $5$ birimdir. Alanı kaç birimkaredir?',
      viz: { t: 'geo', pts: tz(10, 4, 4), polys: ['ABCD'], segs: [{ s: 'AB', label: '10' }, { s: 'DC', label: '4' }, { s: 'AD', label: '5' }, { s: 'BC', label: '5' }] },
      options: ['$35$', '$28$', '$56$', '$20$', '$40$'],
      answer: 1,
      why: 'Dikmeler iki uçta $\\frac{10 - 4}{2} = 3$ ayırır. $h = \\sqrt{25 - 9} = 4$. Alan $\\frac{10 + 4}{2} \\cdot 4 = 28$. $35$: yan kenarı yükseklik sanmak. $56$: $2$\'ye bölmeyi unutmak.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1650 dolayı',
      who: 'Kâtip Ahmes',
      text: 'Rhind papirüsünde tarla alanı problemleri vardır. Birinde ucu kesilmiş üçgen biçimli bir tarla, yani bir yamuk ölçülür.\n\nKâtip iki tabanı toplar, yarısını alır ve yükseklikle çarpar: bugünkü $\\frac{a + c}{2} \\cdot h$ kuralı.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [6, 0], C: [4, 8], D: [2, 8], T: [3, 12] }, polys: [{ p: 'ABCD', fill: 'ok' }], segs: [{ s: 'DT', dash: true, tone: 'dim' }, { s: 'CT', dash: true, tone: 'dim' }], hide: ['A', 'B', 'C', 'D', 'T'] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Sulama kanalının kesit alanı $\\frac{a + c}{2} \\cdot h$ ile bulunur; akan su miktarı buna bağlıdır.\n- Kırma çatının iki büyük yüzü ikizkenar yamuktur; kiremit sayısı bu alandan hesaplanır.\n- Baraj gövdesinin kesiti tabanı geniş bir yamuktur: su basıncı aşağıda daha büyüktür.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Aynı yan kenardaki iki açının toplamı $180^\\circ$.\n- Orta taban $\\frac{a + c}{2}$; alan $\\frac{a + c}{2} \\cdot h$.\n- İkizkenar yamukta dikmeler iki uçta $\\frac{a - c}{2}$ ayırır.\n- Köşegenlerin yan kenarlardaki iki üçgeni eş alanlıdır.\n\nKarıştırma: yan kenar yükseklik değildir; yalnız dik yamukta öyledir.',
    },
  ],
  gens: [
    // angles in a trapezoid
    (r, lv) => {
      if (lv === 1) {
        const A = r.int(40, 80);
        const B = r.int(40, 80);
        const askD = r.bool();
        return numQ({
          text: `$ABCD$ yamuğunda $[AB] \\parallel [DC]$, $m(\\widehat{A}) = ${A}^\\circ$ ve $m(\\widehat{B}) = ${B}^\\circ$ olduğuna göre $m(\\widehat{${askD ? 'D' : 'C'}})$ kaç derecedir?`,
          viz: { t: 'geo', pts: tzAng(9, 3, A, B), polys: ['ABCD'], angles: [{ a: 'DAB', label: `${A}°` }, { a: 'ABC', label: `${B}°` }, askD ? { a: 'CDA', label: '?' } : { a: 'BCD', label: '?' }] },
          ans: askD ? 180 - A : 180 - B,
          wrong: askD ? [180 - B, A, 360 - A - B, B] : [180 - A, B, 360 - A - B, A],
          fmt: deg,
          sol: askD ? [`$A$ ile $D$ aynı yan kenarda ($[AD]$): bütünlerdir.`, `$m(\\widehat{D}) = 180 - ${A} = ${180 - A}^\\circ$`] : [`$B$ ile $C$ aynı yan kenarda ($[BC]$): bütünlerdir.`, `$m(\\widehat{C}) = 180 - ${B} = ${180 - B}^\\circ$`],
        });
      }
      if (lv === 2) {
        let A: number;
        let x: number;
        let p: number;
        let q: number;
        let u: number;
        let v: number;
        do {
          A = r.int(45, 80);
          x = r.int(10, 25);
          p = r.pick([2, 3]);
          q = r.pick([4, 5, 6]);
          u = A - p * x;
          v = 180 - A - q * x;
        } while (u === 0 || v === 0 || Math.abs(u) > 60 || Math.abs(v) > 60);
        const ex = (k: number, c: number) => `(${k}x ${c < 0 ? '-' : '+'} ${Math.abs(c)})^\\circ`;
        return numQ({
          text: `$ABCD$ ikizkenar yamuğunda $[AB] \\parallel [DC]$, $m(\\widehat{A}) = ${ex(p, u)}$ ve $m(\\widehat{C}) = ${ex(q, v)}$ olduğuna göre $m(\\widehat{D})$ kaç derecedir?`,
          viz: { t: 'geo', pts: tzAng(9, 3, A, A), polys: ['ABCD'], segs: [{ s: 'AD', tick: 1 }, { s: 'BC', tick: 1 }], angles: [{ a: 'DAB', label: `${p}x${u < 0 ? '−' : '+'}${Math.abs(u)}` }, { a: 'BCD', label: `${q}x${v < 0 ? '−' : '+'}${Math.abs(v)}` }, { a: 'CDA', label: '?' }] },
          ans: 180 - A,
          wrong: [A, x, 180 - x, 90],
          fmt: deg,
          sol: ['İkizkenar yamukta $C = D$; $D$ ile $A$ bütünler. Öyleyse $A + C = 180^\\circ$.', `$${p}x ${u < 0 ? '-' : '+'} ${Math.abs(u)} + ${q}x ${v < 0 ? '-' : '+'} ${Math.abs(v)} = 180$`, `$${p + q}x = ${180 - u - v}$, $x = ${x}$`, `$m(\\widehat{D}) = m(\\widehat{C}) = ${180 - A}^\\circ$`],
        });
      }
      const be = r.int(50, 80);
      const A: P = [0, 0];
      const B: P = [10, 0];
      const C = pol(10 * Math.sin(be * RAD), 90 - be);
      const D: P = [r3(C[1] / Math.tan((180 - 2 * be) * RAD)), C[1]];
      return numQ({
        text: `$ABCD$ yamuğunda $[AB] \\parallel [DC]$, $|AD| = |DC|$, $[AC] \\perp [BC]$ ve $${m('ABC')} = ${be}^\\circ$ olduğuna göre $${m('ADC')}$ kaç derecedir?`,
        viz: { t: 'geo', pts: { A, B, C, D }, polys: ['ABCD'], segs: ['AC', { s: 'AD', tick: 1 }, { s: 'DC', tick: 1 }], rights: ['ACB'], angles: [{ a: 'ABC', label: `${be}°` }, { a: 'CDA', label: '?' }] },
        ans: 2 * be,
        wrong: [be, 180 - 2 * be, 90 - be, 180 - be],
        fmt: deg,
        sol: [`$ACB$ dik üçgeni: $${m('CAB')} = 90 - ${be} = ${90 - be}^\\circ$`, `İç ters açılar: $${m('DCA')} = ${m('CAB')} = ${90 - be}^\\circ$`, `$|AD| = |DC|$: $${m('DAC')} = ${90 - be}^\\circ$`, `$${m('ADC')} = 180 - 2 \\cdot ${90 - be} = ${2 * be}^\\circ$`],
      });
    },
    // the middle line and the area
    (r, lv) => {
      if (lv === 1) {
        let a: number;
        let c: number;
        let h: number;
        do {
          a = r.int(8, 20);
          c = r.int(3, a - 3);
          h = r.int(3, 12);
        } while (((a + c) * h) % 2 !== 0);
        const p = tz(a, c, h * 0.5, (a - c) * 0.35);
        return numQ({
          text: `$ABCD$ yamuğunda $[AB] \\parallel [DC]$, $|AB| = ${a}$, $|DC| = ${c}$ ve yükseklik $${h}$ birimdir. Yamuğun alanı kaç birimkaredir?`,
          viz: { t: 'geo', pts: { ...p, H: [p.D[0], 0] }, polys: ['ABCD'], segs: [{ s: 'AB', label: `${a}` }, { s: 'DC', label: `${c}` }, { s: 'DH', dash: true, label: `${h}` }], rights: ['DHB'], hide: ['H'], note: 'Şekil ölçekli değildir.' },
          ans: ((a + c) * h) / 2,
          wrong: [(a + c) * h, a * h, (a - c) * h, (a + c) / 2 + h].filter(isInt),
          sol: [`Orta taban: $\\frac{${a} + ${c}}{2} = ${tex((a + c) / 2)}$`, `Alan: $${tex((a + c) / 2)} \\cdot ${h} = ${tex(((a + c) * h) / 2)}$`],
        });
      }
      const [l1, l2, hy] = r.pick(BASE);
      const swap = r.bool();
      const [x, h, s] = swap ? [l2, l1, hy] : [l1, l2, hy];
      if (lv === 2) {
        const c = r.int(2, 10);
        const a = c + 2 * x;
        return numQ({
          text: `İkizkenar bir yamuğun tabanları $${a}$ ve $${c}$, yan kenarları $${s}$ birimdir. Yamuğun alanı kaç birimkaredir?`,
          viz: { t: 'geo', pts: tz(a, c, h), polys: ['ABCD'], segs: [{ s: 'AB', label: `${a}` }, { s: 'DC', label: `${c}` }, { s: 'AD', label: `${s}` }, { s: 'BC', label: `${s}` }] },
          ans: (c + x) * h,
          wrong: [(c + x) * s, (a + c) * h, a * h, ((c + x) * h) / 2].filter(isInt),
          sol: [`Dikmeler iki uçta $\\frac{${a} - ${c}}{2} = ${x}$ ayırır.`, `Yükseklik: $\\sqrt{${s}^2 - ${x}^2} = ${h}$`, `Alan: $\\frac{${a} + ${c}}{2} \\cdot ${h} = ${c + x} \\cdot ${h} = ${(c + x) * h}$`],
        });
      }
      const mm = x;
      const c = r.int(1, Math.max(1, mm - 2)) + (mm > 3 ? 1 : 0);
      const a = 2 * mm - c;
      const p = tz(a, c, h);
      return numQ({
        text: `İkizkenar $ABCD$ yamuğunda $[AB] \\parallel [DC]$, $|AB| = ${a}$, $|DC| = ${c}$ ve köşegen $|AC| = ${s}$ birimdir. Yamuğun alanı kaç birimkaredir?`,
        viz: { t: 'geo', pts: { ...p, H: [p.C[0], 0] }, polys: ['ABCD'], segs: [{ s: 'AB', label: `${a}` }, { s: 'DC', label: `${c}` }, { s: 'AC', label: `${s}` }, { s: 'CH', dash: true }], rights: ['CHB'], hide: ['H'] },
        ans: mm * h,
        wrong: [(mm * h) / 2, a * h, (s * h) / 2, (a + c) * h].filter(isInt),
        sol: [`$C$\'den dikme indir: $|AH| = c + \\frac{a - c}{2} = \\frac{a + c}{2} = ${mm}$`, `$ACH$ dik üçgeni: $|CH| = \\sqrt{${s}^2 - ${mm}^2} = ${h}$`, `Alan: orta taban çarpı yükseklik $= ${mm} \\cdot ${h} = ${mm * h}$`],
      });
    },
    // areas made by the diagonals
    (r, lv) => {
      let c: number;
      let a: number;
      do {
        c = r.int(1, 4);
        a = r.int(2, 6);
      } while (a <= c || gcd(a, c) !== 1);
      const t = r.int(1, 3);
      const S2 = c * c * t;
      const S3 = a * a * t;
      const S1 = a * c * t;
      const draw = (lab: [string, string, string, string]) => tzDiag(Math.max(a, 4) * 1.5, (Math.max(a, 4) * 1.5 * c) / a, 4, lab);
      if (lv === 1)
        return numQ({
          text: `$ABCD$ yamuğunda $[AB] \\parallel [DC]$ ve köşegenler $E$\'de kesişiyor. $A(DEC) = ${S2}$ ve $A(AEB) = ${S3}$ ise $A(BEC)$ kaçtır?`,
          viz: draw([`${S2}`, `${S3}`, '', '?']),
          ans: S1,
          wrong: [(S2 + S3) / 2, S3 - S2, 2 * S1, a * t].filter(isInt),
          sol: [`$DEC \\sim BEA$: alanlar oranı $\\frac{${S2}}{${S3}}$, benzerlik oranı $\\frac{${c}}{${a}}$`, `$\\frac{|EC|}{|EA|} = \\frac{${c}}{${a}}$; $BEC$ ile $BEA$ aynı yüksekliği paylaşır.`, `$A(BEC) = ${S3} \\cdot \\frac{${c}}{${a}} = ${S1}$`],
        });
      if (lv === 2)
        return numQ({
          text: `$ABCD$ yamuğunda $[AB] \\parallel [DC]$, $|DC| = ${c * 2}$, $|AB| = ${a * 2}$ ve köşegenler $E$\'de kesişiyor. $A(DEC) = ${S2}$ ise yamuğun alanı kaçtır?`,
          viz: draw([`${S2}`, '', '', '']),
          ans: (a + c) * (a + c) * t,
          wrong: [(c * c + a * a) * t, (c * c + a * a + a * c) * t, 2 * (a + c) * (a + c) * t, a * a * t + 2 * c * c * t],
          sol: [`Benzerlik oranı $\\frac{${2 * c}}{${2 * a}} = \\frac{${c}}{${a}}$`, `$A(AEB) = ${S2} \\cdot \\frac{${a * a}}{${c * c}} = ${S3}$`, `Yan üçgenler: $${S2} \\cdot \\frac{${a}}{${c}} = ${S1}$ (ikisi de)`, `Toplam: $${S2} + ${S3} + 2 \\cdot ${S1} = ${(a + c) * (a + c) * t}$`],
        });
      return numQ({
        text: `$ABCD$ yamuğunda $[AB] \\parallel [DC]$ ve köşegenler $E$\'de kesişiyor. $A(AED) = ${S1}$ ve $A(DEC) = ${S2}$ ise yamuğun alanı kaçtır?`,
        viz: draw([`${S2}`, '', `${S1}`, '']),
        ans: (a + c) * (a + c) * t,
        wrong: [S2 + 2 * S1, 2 * S1 + 2 * S2, S1 + S2 + S3, S2 + S1 + 2 * S3],
        sol: [`$AED$ ile $DEC$ aynı yüksekliği paylaşır: $\\frac{|AE|}{|EC|} = \\frac{${S1}}{${S2}} = \\frac{${a}}{${c}}$`, `$A(BEC) = A(AED) = ${S1}$`, `$A(AEB) = ${S1} \\cdot \\frac{${a}}{${c}} = ${S3}$`, `Toplam: $${S2} + ${S3} + 2 \\cdot ${S1} = ${(a + c) * (a + c) * t}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Paralelkenar
/** parallelogram ABCD: |AB| = a, |AD| = b, angle A = ang */
const pk = (a: number, b: number, ang: number): Record<string, P> => {
  const D = pol(b, ang);
  return { A: [0, 0], B: [a, 0], C: add(D, [a, 0]), D };
};

const paralelkenar: Lesson = {
  id: 'geo-paralelkenar',
  goal: 'Bu dersten sonra paralelkenarın kenar, açı ve köşegen özelliklerini kullanabilir, alanını ve içindeki üçgenlerin alanlarını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Dikdörtgen bir kutuyu yandan it: dik köşeler yatar, kenar uzunlukları aynı kalır. Kutunun yan yüzünün alanı değişti mi?\n\nKenarlar aynıyken alan değişir. Çünkü alanı kenarlar değil, taban ve **yükseklik** belirler.',
      viz: { t: 'geo', pts: { ...pk(6, 4, 90), ...Object.fromEntries(Object.entries(pk(6, 4, 50)).map(([k, v]) => [`${k}1`, v])) }, polys: [{ p: 'ABCD', dash: true }, { p: 'A1B1C1D1', fill: 'info' }], hide: ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1'] },
    },
    {
      k: 'explain',
      text: 'Karşılıklı kenarları paralel dörtgene **paralelkenar** denir.\n\n$[AC]$ köşegenini çiz. $ABC$ ve $CDA$ üçgenleri AKA ile eştir: $[AC]$ ortak, iki iç ters açı çifti eşit. Sonuç: karşılıklı kenarlar eşit, karşılıklı açılar eşit.',
      viz: { t: 'geo', pts: pk(6, 4, 60), polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'AB', tick: 1 }, { s: 'DC', tick: 1 }, { s: 'AD', tick: 2 }, { s: 'BC', tick: 2 }], angles: [{ a: 'BAD', label: 'α' }, { a: 'DCB', label: 'α' }] },
      rule: 'Paralelkenarda karşılıklı kenarlar ve karşılıklı açılar eşittir; komşu iki açı bütünlerdir.',
    },
    {
      k: 'quiz',
      text: '$ABCD$ paralelkenarında $m(\\widehat{A}) = (2x + 20)^\\circ$ ve $m(\\widehat{C}) = (3x - 10)^\\circ$ olduğuna göre $m(\\widehat{B})$ kaç derecedir?',
      viz: { t: 'geo', pts: pk(6, 4, 80), polys: ['ABCD'], angles: [{ a: 'BAD', label: '2x+20' }, { a: 'DCB', label: '3x−10' }, { a: 'CBA', label: '?' }] },
      options: ['$80^\\circ$', '$30^\\circ$', '$100^\\circ$', '$110^\\circ$', '$120^\\circ$'],
      answer: 2,
      why: 'Karşılıklı açılar eşit: $2x + 20 = 3x - 10$, $x = 30$, $m(\\widehat{A}) = 80^\\circ$. $B$ komşu açı: $180 - 80 = 100^\\circ$. $80^\\circ$: $A$\'da kalmak. $30^\\circ$: $x$\'te kalmak.',
    },
    {
      k: 'explain',
      text: 'Köşegenler $E$\'de kesişsin. $ABE$ ile $CDE$ AKA ile eştir: $|AB| = |CD|$ ve iki çift iç ters açı.\n\nSonuç: $|AE| = |EC|$ ve $|BE| = |ED|$. Köşegenler birbirini ortalar ama genelde eşit değildir.',
      viz: (() => {
        const p = pk(6, 4, 60);
        return { t: 'geo', pts: { ...p, E: mid(p.A, p.C) }, polys: ['ABCD'], segs: [{ s: 'AE', tick: 1 }, { s: 'EC', tick: 1 }, { s: 'BE', tick: 2 }, { s: 'ED', tick: 2 }] } satisfies Geo;
      })(),
      rule: 'Paralelkenarda köşegenler birbirini ortalar.',
    },
    {
      k: 'explain',
      text: 'İki paralel kenar arasındaki dik uzaklığa **yükseklik** denir. Soldaki dik üçgeni kesip sağa taşı: aynı taban ve yükseklikte bir dikdörtgen olur.\n\nSürgüyle üst kenarı kaydır: alan değişmez.',
      viz: {
        t: 'dyn',
        param: { label: 'Kayma', min: 1, max: 5, value: 2 },
        view: (s) => ({ t: 'geo', pts: { A: [0, 0], B: [6, 0], C: [6 + s, 4], D: [s, 4], H: [s, 0], K: [6 + s, 0] }, polys: ['ABCD', { p: 'AHD', fill: 'acc' }, { p: 'BKC', fill: 'acc', dash: true }], segs: [{ s: 'DH', label: '4' }, { s: 'AB', label: '6' }], rights: ['DHB'], hide: ['H', 'K'] }),
        caption: () => 'Taban $6$, yükseklik $4$: alan $6 \\cdot 4 = 24$; kayma ne olursa olsun.',
      },
      rule: 'Paralelkenarın alanı = taban · o tabana ait yükseklik.',
    },
    {
      k: 'example',
      text: '$ABCD$ paralelkenarında $|AB| = 12$, $|AD| = 10$ ve $[AB]$\'ye ait yükseklik $8$\'dir. $[AD]$\'ye ait yükseklik kaçtır?',
      viz: (() => {
        const p = pk(12, 10, Math.asin(8 / 10) / RAD);
        return { t: 'geo', pts: { ...p, H: [p.D[0], 0], K: foot(p.B, p.A, p.D) }, polys: ['ABCD'], segs: [{ s: 'AB', label: '12' }, { s: 'AD', label: '10' }, { s: 'DH', dash: true, label: '8' }, { s: 'BK', dash: true, label: '?' }], rights: ['DHB', 'BKD'] } satisfies Geo;
      })(),
      lines: ['Alan, hangi taban seçilirse seçilsin aynıdır.', '$[AB]$ tabanıyla: $12 \\cdot 8 = 96$', '$[AD]$ tabanıyla: $10 \\cdot h = 96$', '$h = 9,6$', 'Dikkat: alan $12 \\cdot 10$ değildir; yan kenar yükseklik değildir.'],
    },
    {
      k: 'explain',
      text: 'Köşegenler paralelkenarı $4$ üçgene ayırır. $ABE$ ile $CBE$\'nin tabanları $|AE| = |EC|$; $B$\'den inen yükseklik ortak. Alanları eşit.\n\nAynı akıl yürütmeyle dört üçgenin alanı eşittir: her biri alanın $\\frac{1}{4}$\'ü.',
      viz: (() => {
        const p = pk(6, 4, 60);
        return { t: 'geo', pts: { ...p, E: mid(p.A, p.C) }, polys: ['ABCD', { p: 'ABE', fill: 'acc' }, { p: 'CDE', fill: 'acc' }, { p: 'BCE', fill: 'info' }, { p: 'DAE', fill: 'info' }] } satisfies Geo;
      })(),
      rule: 'Köşegenler paralelkenarı alanları eşit 4 üçgene ayırır.',
    },
    {
      k: 'input',
      text: '$ABCD$ paralelkenarının alanı $64$ birimkaredir. Köşegenler $E$\'de kesişiyor ve $F$, $[BC]$\'nin orta noktasıdır. $A(EFC)$ kaç birimkaredir?',
      viz: (() => {
        const p = pk(7, 4, 60);
        return { t: 'geo', pts: { ...p, E: mid(p.A, p.C), F: mid(p.B, p.C) }, polys: ['ABCD', { p: 'EFC', fill: 'warn' }], segs: ['AC', 'BD', 'EF'] } satisfies Geo;
      })(),
      answer: 8,
      hints: ['$EBC$ üçgeni paralelkenarın $\\frac{1}{4}$\'ü: $16$.', '$[EF]$, $EBC$ üçgeninde kenarortaydır; üçgeni iki eş alana böler.'],
      solution: '$A(EBC) = 64 : 4 = 16$. $[EF]$ kenarortay: $A(EFC) = 16 : 2 = 8$.',
    },
    {
      k: 'explain',
      text: 'İçeriden bir $P$ noktası al. $PAB$ ile $PCD$\'nin yükseklikleri $h_1$ ve $h_2$; toplamları paralelkenarın yüksekliği $h$.\n\n$$\\frac{a \\cdot h_1}{2} + \\frac{a \\cdot h_2}{2} = \\frac{a \\cdot h}{2}$$\n\nKarşılıklı iki üçgenin alanları toplamı, alanın yarısıdır.',
      viz: (() => {
        const p = pk(7, 4.5, 65);
        const Pp: P = [4, 1.6];
        return { t: 'geo', pts: { ...p, P: Pp, H: [4, 0], K: [4, p.D[1]] }, polys: ['ABCD', { p: 'PAB', fill: 'acc' }, { p: 'PCD', fill: 'acc' }], segs: ['PA', 'PB', 'PC', 'PD', { s: 'PH', dash: true, label: 'h₁' }, { s: 'PK', dash: true, label: 'h₂' }], hide: ['H', 'K'] } satisfies Geo;
      })(),
      rule: 'Paralelkenarın içindeki her P noktası için A(PAB) + A(PCD) = A(PBC) + A(PDA) = alanın yarısı.',
    },
    {
      k: 'quiz',
      text: '$P$, $ABCD$ paralelkenarının içinde bir noktadır. $A(PAB) = 5$, $A(PBC) = 8$ ve $A(PCD) = 9$ ise $A(PDA)$ kaçtır?',
      viz: (() => {
        const p = pk(7, 4.5, 65);
        return { t: 'geo', pts: { ...p, P: [3.2, 1.3] }, polys: ['ABCD'], segs: ['PA', 'PB', 'PC', 'PD'], texts: [{ at: [3.4, 0.4], s: '5', tone: 'ok' }, { at: [6, 2.2], s: '8', tone: 'ok' }, { at: [4.3, 3.3], s: '9', tone: 'ok' }, { at: [1.7, 2.3], s: '?', tone: 'warn' }] } satisfies Geo;
      })(),
      options: ['$14$', '$6$', '$4$', '$12$', '$22$'],
      answer: 1,
      why: 'Karşılıklı üçgenler: $A(PAB) + A(PCD) = A(PBC) + A(PDA)$. $5 + 9 = 8 + x$, $x = 6$. $12$: yanlış eşleştirme ($8 + 9 - 5$). $14$: yalnız $5 + 9$\'u bulup durmak.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, Elementler\'in 1. kitabında şunu ispatladı: aynı taban üzerinde ve aynı iki paralel doğru arasında kalan paralelkenarların alanları eşittir.\n\nBu, "alan = taban · yükseklik" kuralının geometrik ispatıdır. Kenarların eğikliği alanı değiştirmez.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [4, 0], C: [5, 3], D: [1, 3], E: [6.5, 3], F: [10.5, 3], K: [-1, 3], L: [12, 3] }, polys: [{ p: 'ABCD', fill: 'acc' }, { p: 'ABFE', fill: 'info' }], lines: [{ l: 'KL', dash: true, tone: 'dim' }], hide: ['K', 'L', 'C', 'D', 'E', 'F'] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Masa lambalarının kolları paralelkenar oluşturur: kol nasıl eğilirse eğilsin lamba başı aynı yöne bakar.\n- Bazı otobüslerin sileceği paralelkenar düzeneğiyle hareket eder; silgi hep dik kalır.\n- Otoparklardaki eğik park yerleri paralelkenardır; alanı taban çarpı yükseklik.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Karşılıklı kenarlar ve açılar eşit; komşu açılar bütünler.\n- Köşegenler birbirini ortalar ve $4$ eş alanlı üçgen oluşturur.\n- Alan $=$ taban $\\cdot$ yükseklik.\n- İçteki $P$ için karşılıklı üçgenlerin alanları toplamı, alanın yarısı.\n\nKarıştırma: yan kenar ile yükseklik farklıdır; alan $a \\cdot b$ değildir.',
    },
  ],
  gens: [
    // sides and angles, bisectors
    (r, lv) => {
      if (lv === 1) {
        const A = r.int(40, 85);
        const askB = r.bool();
        return numQ({
          text: `$ABCD$ paralelkenarında $m(\\widehat{A}) = ${A}^\\circ$ olduğuna göre $m(\\widehat{${askB ? 'B' : 'C'}})$ kaç derecedir?`,
          viz: { t: 'geo', pts: pk(6, 4, A), polys: ['ABCD'], angles: [{ a: 'BAD', label: `${A}°` }, askB ? { a: 'CBA', label: '?' } : { a: 'DCB', label: '?' }] },
          ans: askB ? 180 - A : A,
          wrong: askB ? [A, 90 - A, 360 - 2 * A, 2 * A] : [180 - A, 90 - A, 2 * A, 360 - 3 * A],
          fmt: deg,
          sol: askB ? ['Komşu açılar bütünler.', `$m(\\widehat{B}) = 180 - ${A} = ${180 - A}^\\circ$`] : ['Karşılıklı açılar eşit.', `$m(\\widehat{C}) = m(\\widehat{A}) = ${A}^\\circ$`],
        });
      }
      const b = r.int(3, 8);
      const ang = r.int(50, 75);
      if (lv === 2) {
        let a: number;
        do a = r.int(b + 2, b + 9);
        while (a === 2 * b);
        const p = pk(a, b, ang);
        const E = add(p.D, [b, 0]);
        return numQ({
          text: `$ABCD$ paralelkenarında $A$ açısının açıortayı $[DC]$\'yi $E$ noktasında kesiyor. $|AD| = ${b}$ ve $|AB| = ${a}$ olduğuna göre $|EC|$ kaçtır?`,
          viz: { t: 'geo', pts: { ...p, E }, polys: ['ABCD'], segs: [{ s: 'AE', dash: true }, { s: 'AD', label: `${b}` }, { s: 'AB', label: `${a}` }, { s: 'EC', label: '?' }], angles: [{ a: 'DAE', label: 'α' }, { a: 'EAB', label: 'α' }] },
          ans: a - b,
          wrong: [b, a, a + b, (a - b) / 2].filter(isInt),
          sol: ['İç ters açılar: $m(\\widehat{AED}) = m(\\widehat{EAB}) = \\alpha$', `$ADE$ üçgeninde iki açı $\\alpha$: ikizkenar, $|DE| = |AD| = ${b}$`, `$|DC| = |AB| = ${a}$; $|EC| = ${a} - ${b} = ${a - b}$`],
        });
      }
      const a = 2 * b + r.int(2, 8);
      const p = pk(a, b, ang);
      const E = add(p.D, [b, 0]);
      const F = add(p.C, [-b, 0]);
      return numQ({
        text: `$ABCD$ paralelkenarında $A$ ve $B$ açılarının açıortayları $[DC]$\'yi sırasıyla $E$ ve $F$ noktalarında kesiyor. $|AD| = ${b}$ ve $|AB| = ${a}$ olduğuna göre $|EF|$ kaçtır?`,
        viz: { t: 'geo', pts: { ...p, E, F }, polys: ['ABCD'], segs: [{ s: 'AE', dash: true }, { s: 'BF', dash: true }, { s: 'AD', label: `${b}` }, { s: 'AB', label: `${a}` }, { s: 'EF', label: '?' }] },
        ans: a - 2 * b,
        wrong: [a - b, 2 * b, b, a - 2 * b + 2],
        sol: [`$A$ açıortayı: $ADE$ ikizkenar, $|DE| = ${b}$`, `$B$ açıortayı: $BCF$ ikizkenar, $|CF| = |BC| = ${b}$`, `$|DC| = ${a}$; $|EF| = ${a} - ${b} - ${b} = ${a - 2 * b}$`],
      });
    },
    // area and heights
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(5, 15);
        const h = r.int(3, 10);
        const b = h + r.int(1, 4);
        const p = pk(a, b, Math.asin(h / b) / RAD);
        return numQ({
          text: `$ABCD$ paralelkenarında $|AB| = ${a}$, $|AD| = ${b}$ ve $[AB]$\'ye ait yükseklik $${h}$ birimdir. Alanı kaç birimkaredir?`,
          viz: { t: 'geo', pts: { ...p, H: [p.D[0], 0] }, polys: ['ABCD'], segs: [{ s: 'AB', label: `${a}` }, { s: 'AD', label: `${b}` }, { s: 'DH', dash: true, label: `${h}` }], rights: ['DHB'], hide: ['H'] },
          ans: a * h,
          wrong: [a * b, (a * h) / 2, b * h, (a + b) * h].filter(isInt),
          sol: ['Alan = taban · o tabana ait yükseklik.', `$${a} \\cdot ${h} = ${a * h}$ ($|AD|$ yükseklik değildir)`],
        });
      }
      if (lv === 2) {
        let a: number;
        let b: number;
        let ha: number;
        let hb: number;
        do {
          a = r.int(6, 16);
          b = r.int(5, a - 1);
          ha = r.int(3, b - 1);
          hb = (a * ha) / b;
        } while (!isInt(hb) || hb >= a || hb === ha);
        const p = pk(a, b, Math.asin(ha / b) / RAD);
        return numQ({
          text: `$ABCD$ paralelkenarında $|AB| = ${a}$, $|AD| = ${b}$ ve $[AB]$\'ye ait yükseklik $${ha}$ birimdir. $[AD]$\'ye ait yükseklik kaç birimdir?`,
          viz: { t: 'geo', pts: { ...p, H: [p.D[0], 0], K: foot(p.B, p.A, p.D) }, polys: ['ABCD'], segs: [{ s: 'AB', label: `${a}` }, { s: 'AD', label: `${b}` }, { s: 'DH', dash: true, label: `${ha}` }, { s: 'BK', dash: true, label: '?' }], rights: ['DHB'], hide: ['H', 'K'] },
          ans: hb,
          wrong: [(b * ha) / a, a - ha, ha, a * ha].filter(isInt),
          sol: [`Alan: $${a} \\cdot ${ha} = ${a * ha}$`, `Aynı alan $[AD]$ tabanıyla: $${b} \\cdot h = ${a * ha}$`, `$h = ${hb}$`],
        });
      }
      const a = r.int(4, 14);
      const b = 2 * r.int(2, 6);
      const big = r.bool();
      return numQ({
        text: `$ABCD$ paralelkenarında $|AB| = ${a}$, $|AD| = ${b}$ ve $m(\\widehat{${big ? 'B' : 'A'}}) = ${big ? 150 : 30}^\\circ$ olduğuna göre paralelkenarın alanı kaç birimkaredir?`,
        viz: { t: 'geo', pts: pk(a, b, 30), polys: ['ABCD'], segs: [{ s: 'AB', label: `${a}` }, { s: 'AD', label: `${b}` }], angles: [big ? { a: 'CBA', label: '150°' } : { a: 'BAD', label: '30°' }] },
        ans: (a * b) / 2,
        wrong: [a * b, (a * b) / 4, a * b * 2, a + b].filter(isInt),
        sol: [big ? 'Komşu açılar bütünler: $m(\\widehat{A}) = 30^\\circ$' : '$D$\'den $[AB]$\'ye dikme indir.', `$30^\\circ$ karşısındaki dik kenar hipotenüsün yarısı: $h = \\frac{${b}}{2} = ${b / 2}$`, `Alan: $${a} \\cdot ${b / 2} = ${(a * b) / 2}$`],
      });
    },
    // areas of triangles inside
    (r, lv) => {
      const p = pk(7, 4.5, 65);
      if (lv === 1) {
        const s1 = r.int(3, 12);
        const s3 = r.int(3, 12);
        const s2 = r.int(3, s1 + s3 - 2);
        const s4 = s1 + s3 - s2;
        return numQ({
          text: `$P$, $ABCD$ paralelkenarının içinde bir noktadır. $A(PAB) = ${s1}$, $A(PBC) = ${s2}$ ve $A(PCD) = ${s3}$ ise $A(PDA)$ kaçtır?`,
          viz: { t: 'geo', pts: { ...p, P: [3.2, 1.3] }, polys: ['ABCD'], segs: ['PA', 'PB', 'PC', 'PD'], texts: [{ at: [3.4, 0.4], s: `${s1}`, tone: 'ok' }, { at: [6, 2.2], s: `${s2}`, tone: 'ok' }, { at: [4.3, 3.3], s: `${s3}`, tone: 'ok' }, { at: [1.7, 2.3], s: '?', tone: 'warn' }] },
          ans: s4,
          wrong: [s2 + s3 - s1, s1 + s3, s1 + s2 + s3, s2],
          sol: ['Karşılıklı üçgenlerin alanları toplamı eşit: $A(PAB) + A(PCD) = A(PBC) + A(PDA)$', `$${s1} + ${s3} = ${s2} + x$`, `$x = ${s4}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(2, 12);
        const S = 8 * k;
        const askS = r.bool();
        const E = mid(p.A, p.C);
        const F = mid(p.B, p.C);
        return numQ({
          text: askS
            ? `$ABCD$ paralelkenarında köşegenler $E$\'de kesişiyor; $F$, $[BC]$\'nin orta noktası. $A(EFC) = ${k}$ ise $ABCD$\'nin alanı kaçtır?`
            : `$ABCD$ paralelkenarının alanı $${S}$. Köşegenler $E$\'de kesişiyor; $F$, $[BC]$\'nin orta noktası. $A(EFC)$ kaçtır?`,
          viz: { t: 'geo', pts: { ...p, E, F }, polys: ['ABCD', { p: 'EFC', fill: 'warn' }], segs: ['AC', 'BD', 'EF'] },
          ans: askS ? S : k,
          wrong: askS ? [4 * k, 2 * k, 16 * k, 6 * k] : [2 * k, 4 * k, S / 2, 3 * k],
          sol: ['Köşegenler paralelkenarı $4$ eş alanlı üçgene ayırır: $A(EBC) = \\frac{S}{4}$', '$[EF]$, $EBC$\'de kenarortay: $A(EFC) = \\frac{S}{8}$', askS ? `$S = 8 \\cdot ${k} = ${S}$` : `$A(EFC) = \\frac{${S}}{8} = ${k}$`],
        });
      }
      let q: number;
      let pp: number;
      do {
        pp = r.int(1, 4);
        q = r.int(1, 5);
      } while (pp === q);
      const t = r.int(2, 6);
      const big = pk(7, 4.5, 65);
      const E = add(big.D, [(7 * pp) / (pp + q), 0]);
      return numQ({
        text: `$ABCD$ paralelkenarında $E$ noktası $[DC]$ üzerindedir ve $\\frac{|DE|}{|EC|} = \\frac{${pp}}{${q}}$. $A(ADE) = ${pp * t}$ ise $ABCD$\'nin alanı kaçtır?`,
        viz: { t: 'geo', pts: { ...big, E }, polys: ['ABCD', { p: 'ADE', fill: 'acc' }], segs: ['AE', 'BE'] },
        ans: 2 * (pp + q) * t,
        wrong: [(pp + q) * t, 4 * (pp + q) * t, 2 * pp * t, 2 * q * t],
        sol: [`$|DE| = ${pp}k$ ve $|EC| = ${q}k$ de: $|DC| = ${pp + q}k$`, `$A(ADE) = \\frac{${pp}k \\cdot h}{2} = ${pp * t}$, yani $k \\cdot h = ${2 * t}$`, `Alan $= ${pp + q}k \\cdot h = ${pp + q} \\cdot ${2 * t} = ${2 * (pp + q) * t}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Eşkenar dörtgen ve deltoid
/** rhombus ABCD with half diagonals p (along AC) and q (along BD), centre E(0, 0) */
const rhPts = (p: number, q: number): Record<string, P> => ({ A: [-p, 0], B: [0, -q], C: [p, 0], D: [0, q], E: [0, 0] });
/** rhombus with side a and angle A */
const rhAng = (a: number, A: number) => rhPts(r3(a * Math.cos((A / 2) * RAD)), r3(a * Math.sin((A / 2) * RAD)));
/** kite ABCD with the axis AC: |AE| = p, |BE| = |ED| = q, |EC| = s */
const kitePts = (p: number, q: number, s: number): Record<string, P> => ({ A: [-p, 0], B: [0, -q], C: [s, 0], D: [0, q], E: [0, 0] });

/** whole right triangles that share a leg: leg → [other leg, hypotenuse][] */
const LEG = new Map<number, [number, number][]>();
for (const [x, y, z] of TRIPLES)
  for (const [l, o] of [
    [x, y],
    [y, x],
  ]) {
    if (!LEG.has(l)) LEG.set(l, []);
    LEG.get(l)!.push([o, z]);
  }
const SHARED = [...LEG.entries()].filter(([l, v]) => v.length >= 2 && l <= 24);

/** a text for a diagonal of a figure centred at E(0, 0): along AC (x axis) at x, or along BD (y axis) at y */
const dtx = (axis: 'x' | 'y', at: number, size: number, label: string) => ({
  at: (axis === 'x' ? [r3(at), r3(-0.09 * size)] : [r3(0.09 * size), r3(at)]) as P,
  s: label,
  tone: (/^\d/.test(label) ? 'ok' : 'warn') as 'ok' | 'warn',
});

const eskenar: Lesson = {
  id: 'geo-eskenar-dortgen',
  goal: 'Bu dersten sonra eşkenar dörtgende ve deltoidde köşegen özelliklerini kullanarak açı, kenar ve alan bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'İskambildeki karo ve baklava dilimi dört kenarı eşit, köşeleri dik olmayan dörtgenlerdir. Uçurtma ise başka bir aile: iki çift **komşu** kenarı eşittir.\n\nİki ailede de köşegenler dik kesişir. Bunun nedeni simetridir.',
      viz: { t: 'geo', pts: { A: [-2, 0], B: [0, -3], C: [2, 0], D: [0, 3], K: [4, 0], L: [6, -2], M: [10, 0], N: [6, 2] }, polys: [{ p: 'ABCD', fill: 'err' }, { p: 'KLMN', fill: 'info' }], segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }, { s: 'KM', dash: true }, { s: 'LN', dash: true }], hide: ['A', 'B', 'C', 'D', 'K', 'L', 'M', 'N'] },
    },
    {
      k: 'explain',
      text: 'Dört kenarı eşit dörtgene **eşkenar dörtgen** denir.\n\nKarşılıklı kenarları eşit olduğu için bir paralelkenardır. Paralelkenarın bütün özellikleri geçerli: karşılıklı açılar eşit, komşu açılar bütünler, köşegenler birbirini ortalar.',
      viz: { t: 'geo', pts: rhAng(4, 60), polys: ['ABCD'], segs: [{ s: 'AB', tick: 1 }, { s: 'BC', tick: 1 }, { s: 'CD', tick: 1 }, { s: 'DA', tick: 1 }], hide: ['E'] },
      rule: 'Eşkenar dörtgen, dört kenarı eşit bir paralelkenardır.',
    },
    {
      k: 'explain',
      text: '$ABD$ üçgeninde $|AB| = |AD|$: ikizkenar. $E$, $[BD]$\'nin orta noktasıdır. İkizkenar üçgende tabana ait kenarortay aynı zamanda yükseklik ve açıortaydır.\n\nSonuç: $[AC] \\perp [BD]$ ve köşegenler köşe açılarını ikiye böler.',
      viz: { t: 'geo', pts: rhAng(4, 60), polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }, { s: 'BE', tick: 1 }, { s: 'ED', tick: 1 }], rights: ['AED'], angles: [{ a: 'BAE', label: 'θ' }, { a: 'EAD', label: 'θ' }] },
      rule: 'Eşkenar dörtgende köşegenler dik kesişir ve köşe açılarını ikiye böler.',
    },
    {
      k: 'quiz',
      text: '$ABCD$ eşkenar dörtgeninde $m(\\widehat{A}) = 70^\\circ$ olduğuna göre $m(\\widehat{ABD})$ kaç derecedir?',
      viz: { t: 'geo', pts: rhAng(4, 70), polys: ['ABCD'], segs: ['BD'], angles: [{ a: 'BAD', label: '70°' }, { a: 'DBA', label: '?' }], hide: ['E'] },
      options: ['$35^\\circ$', '$110^\\circ$', '$55^\\circ$', '$70^\\circ$', '$45^\\circ$'],
      answer: 2,
      why: '$ABD$ ikizkenar ($|AB| = |AD|$): $\\frac{180 - 70}{2} = 55^\\circ$. Ya da $m(\\widehat{B}) = 110^\\circ$ ve $[BD]$ açıortay. $35^\\circ$: $A$\'nın yarısı. $110^\\circ$: $B$ açısının tamamı.',
    },
    {
      k: 'explain',
      text: 'Köşegenler dik kesiştiği için alan $\\frac{e \\cdot f}{2}$; paralelkenar olduğu için $a \\cdot h$ da doğrudur.\n\nKöşegenlerin yarıları ile kenar bir dik üçgen kurar: $a^2 = (\\frac{e}{2})^2 + (\\frac{f}{2})^2$. Sürgüyle açıyı değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'A açısı', min: 30, max: 150, step: 10, value: 60, unit: '°' },
        view: (A) => ({ t: 'geo', pts: rhAng(5, A), polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }, { s: 'AB', label: '5' }], rights: ['AED'], angles: [{ a: 'BAD', label: `${A}°` }], hide: ['E'] }),
        caption: (A) => {
          const e = 10 * Math.cos((A / 2) * RAD);
          const f = 10 * Math.sin((A / 2) * RAD);
          return `$e \\approx ${tex(Math.round(e * 10) / 10)}$, $f \\approx ${tex(Math.round(f * 10) / 10)}$, alan $\\approx ${tex(Math.round(e * f * 5) / 10)}$${A === 90 ? ': kare, en büyük alan.' : ''}`;
        },
      },
      rule: 'Eşkenar dörtgende alan e · f / 2 = a · h ve a² = (e/2)² + (f/2)² olur.',
    },
    {
      k: 'example',
      text: 'Köşegenleri $16$ ve $12$ olan eşkenar dörtgenin kenarı, alanı ve yüksekliği kaçtır?',
      viz: { t: 'geo', pts: rhPts(8, 6), polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }, { s: 'AE', label: '8' }, { s: 'ED', label: '6' }, { s: 'AD', label: 'a' }], rights: ['AED'] },
      lines: ['Köşegenler birbirini ortalar: yarılar $8$ ve $6$.', '$AED$ dik üçgeni: $a = \\sqrt{8^2 + 6^2} = 10$', 'Alan: $\\frac{16 \\cdot 12}{2} = 96$', 'Yükseklik: $a \\cdot h = 96$, yani $h = 9,6$'],
    },
    {
      k: 'input',
      text: 'Kenarı $13$, bir köşegeni $24$ olan eşkenar dörtgenin alanı kaçtır?',
      viz: { t: 'geo', pts: rhPts(12, 5), polys: ['ABCD'], segs: [{ s: 'AC' }, { s: 'BD', dash: true }, { s: 'AD', label: '13' }], texts: [dtx('x', 6, 12, '24')], rights: ['AED'] },
      answer: 120,
      hints: ['Köşegenin yarısı $12$, kenar $13$: öbür yarı Pisagor ile çıkar.', 'Öbür yarı $5$, yani öbür köşegen $10$.'],
      solution: '$\\sqrt{13^2 - 12^2} = 5$; öbür köşegen $10$. Alan $= \\frac{24 \\cdot 10}{2} = 120$.',
    },
    {
      k: 'explain',
      text: 'İki çift komşu kenarı eşit dörtgene **deltoid** denir: $|AB| = |AD|$ ve $|CB| = |CD|$. $ABC$ ile $ADC$ KKK ile eştir.\n\nBu yüzden $[AC]$ simetri eksenidir: $[BD]$\'yi dik keser ve ortalar; $A$ ve $C$ açılarını ikiye böler.',
      viz: { t: 'geo', pts: kitePts(2.5, 3, 7), polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }, { s: 'AB', tick: 1 }, { s: 'AD', tick: 1 }, { s: 'CB', tick: 2 }, { s: 'CD', tick: 2 }], rights: ['AED'] },
      rule: 'Deltoidde simetri köşegeni öbür köşegeni dik keser ve ortalar; alan e · f / 2 olur.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Deltoidde yalnız simetri köşegeni öbürünü ortalar. $[BD]$, $[AC]$\'yi ortalamaz: $|AE| \\ne |EC|$.\n\nEşkenar dörtgen, dört kenarı eşit özel bir deltoiddir. Onda iki köşegen de birbirini ortalar.',
      viz: { t: 'geo', pts: kitePts(2.5, 3, 7), polys: ['ABCD'], segs: [{ s: 'AE', label: '2,5', tone: 'acc' }, { s: 'EC', label: '7', tone: 'info' }, { s: 'BE', tick: 1 }, { s: 'ED', tick: 1 }], rights: ['AED'] },
    },
    {
      k: 'quiz',
      text: '$ABCD$ deltoidinde $|AB| = |AD| = 13$, $|CB| = |CD| = 20$ ve $|BD| = 24$ olduğuna göre deltoidin alanı kaçtır?',
      viz: { t: 'geo', pts: kitePts(5, 12, 16), polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }, { s: 'AB', label: '13' }, { s: 'CB', label: '20' }], texts: [dtx('y', 6, 16, '24')], rights: ['AED'] },
      options: ['$240$', '$504$', '$252$', '$273$', '$156$'],
      answer: 2,
      why: '$|BE| = 12$. $|AE| = \\sqrt{169 - 144} = 5$, $|EC| = \\sqrt{400 - 144} = 16$. $|AC| = 21$; alan $\\frac{21 \\cdot 24}{2} = 252$. $504$: $2$\'ye bölmemek. $240$: kenarı ($20$) köşegen sanmak.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, Elementler\'in ilk tanımlarında dörtgenleri sıraladı. Kenarları eşit ama açıları dik olmayan dörtgene "rombus" dedi; Türkçede eşkenar dörtgen.\n\n"Deltoid" adı ise biçimi andıran Yunan harfi $\\Delta$ (delta) harfinden gelir.',
      viz: { t: 'geo', pts: rhAng(3, 60), polys: [{ p: 'ABCD', fill: 'acc' }], hide: ['A', 'B', 'C', 'D', 'E'] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Uçurtmanın iki çıtası köşegenlerdir ve dik bağlanır; kâğıt alanı $\\frac{e \\cdot f}{2}$.\n- Makaslı araba krikosu bir eşkenar dörtgendir: vida yatay köşegeni kısaltınca dikey köşegen, yani kaldırma yüksekliği artar.\n- Baklava eşkenar dörtgen dilimlere kesilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Eşkenar dörtgen bir paralelkenardır; köşegenler dik ve açıortaydır.\n- Alan $\\frac{e \\cdot f}{2} = a \\cdot h$; $a^2 = (\\frac{e}{2})^2 + (\\frac{f}{2})^2$.\n- Deltoidde simetri köşegeni öbürünü dik keser ve ortalar.\n\nKarıştırma: deltoidde iki köşegen birbirini ortalamaz; yalnız biri öbürünü ortalar.',
    },
  ],
  gens: [
    // angles in a rhombus
    (r, lv) => {
      if (lv === 1) {
        let A: number;
        do A = 2 * r.int(20, 70);
        while (A === 90);
        const askABD = r.bool();
        return numQ({
          text: `$ABCD$ eşkenar dörtgeninde $m(\\widehat{A}) = ${A}^\\circ$ olduğuna göre $${askABD ? m('ABD') : m('BAC')}$ kaç derecedir?`,
          viz: { t: 'geo', pts: rhAng(4, A), polys: ['ABCD'], segs: [askABD ? 'BD' : 'AC'], angles: [{ a: 'BAD', label: `${A}°` }, askABD ? { a: 'DBA', label: '?' } : { a: 'BAE', label: '?' }], hide: ['E'] },
          ans: askABD ? (180 - A) / 2 : A / 2,
          wrong: askABD ? [A / 2, 180 - A, A, 90 - A / 2 === (180 - A) / 2 ? 90 : 90 - A / 2] : [(180 - A) / 2, A, 180 - A, 90 - A],
          fmt: deg,
          sol: askABD ? [`$|AB| = |AD|$: $ABD$ ikizkenar.`, `$${m('ABD')} = \\frac{180 - ${A}}{2} = ${(180 - A) / 2}^\\circ$`] : ['Köşegen köşe açısını ikiye böler.', `$${m('BAC')} = \\frac{${A}}{2} = ${A / 2}^\\circ$`],
        });
      }
      if (lv === 2) {
        let x: number;
        let p: number;
        let q: number;
        do {
          p = r.int(5, 30);
          q = r.int(5, 30);
          x = p + q;
        } while (2 * (x + p) < 40 || 2 * (x + p) > 140 || 2 * (x + p) === 90);
        const half = x + p;
        return numQ({
          text: `$ABCD$ eşkenar dörtgeninde $${m('BAC')} = (x + ${p})^\\circ$ ve $${m('CAD')} = (2x - ${q})^\\circ$ olduğuna göre $m(\\widehat{B})$ kaç derecedir?`,
          viz: { t: 'geo', pts: rhAng(4, 2 * half), polys: ['ABCD'], segs: ['AC'], angles: [{ a: 'BAE', label: `x+${p}` }, { a: 'EAD', label: `2x−${q}` }, { a: 'CBA', label: '?' }], hide: ['E'] },
          ans: 180 - 2 * half,
          wrong: [2 * half, half, 180 - half, x],
          fmt: deg,
          sol: ['Köşegen $A$ açısını ikiye böler: $x + ' + p + ' = 2x - ' + q + '$', `$x = ${x}$; her yarı $${half}^\\circ$`, `$m(\\widehat{A}) = ${2 * half}^\\circ$, $m(\\widehat{B}) = 180 - ${2 * half} = ${180 - 2 * half}^\\circ$`],
        });
      }
      const A = 2 * r.int(20, 40);
      const g = rhAng(4, A);
      const H = foot(g.D, g.A, g.B);
      return numQ({
        text: `$ABCD$ eşkenar dörtgeninde $[DH] \\perp [AB]$ ve $m(\\widehat{A}) = ${A}^\\circ$ olduğuna göre $${m('HDB')}$ kaç derecedir?`,
        viz: { t: 'geo', pts: { ...g, H }, polys: ['ABCD'], segs: ['BD', { s: 'DH', dash: true }], rights: ['DHB'], angles: [{ a: 'BAD', label: `${A}°` }, { a: 'HDB', label: '?' }], hide: ['E'] },
        ans: A / 2,
        wrong: [90 - A, (180 - A) / 2, A, 90 - A / 2],
        fmt: deg,
        sol: [`$ABD$ ikizkenar: $${m('ADB')} = \\frac{180 - ${A}}{2} = ${(180 - A) / 2}^\\circ$`, `$ADH$ dik üçgeni: $${m('ADH')} = 90 - ${A} = ${90 - A}^\\circ$`, `$${m('HDB')} = ${(180 - A) / 2} - ${90 - A} = ${A / 2}^\\circ$`],
      });
    },
    // sides, diagonals, area of a rhombus
    (r, lv) => {
      if (lv === 1) {
        const e = 2 * r.int(3, 12);
        const f = 2 * r.int(2, 10);
        return numQ({
          text: `Köşegenleri $${e}$ ve $${f}$ birim olan eşkenar dörtgenin alanı kaç birimkaredir?`,
          viz: { t: 'geo', pts: rhPts(e / 2, f / 2), polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }], texts: [dtx('x', e / 4, e / 2, `${e}`), dtx('y', f / 4, e / 2, `${f}`)], rights: ['AED'] },
          ans: (e * f) / 2,
          wrong: [e * f, (e * f) / 4, e + f, 2 * (e + f)],
          sol: ['Köşegenler dik: alan $\\frac{e \\cdot f}{2}$', `$\\frac{${e} \\cdot ${f}}{2} = ${(e * f) / 2}$`],
        });
      }
      const [l1, l2, hy] = r.pick(BASE);
      const k = r.int(1, hy > 10 ? 2 : 3);
      const [x, y, s] = r.bool() ? [l1 * k, l2 * k, hy * k] : [l2 * k, l1 * k, hy * k];
      if (lv === 2 || r.bool()) {
        const byPerim = lv === 3;
        return numQ({
          text: byPerim ? `Çevresi $${4 * s}$ birim ve bir köşegeni $${2 * x}$ birim olan eşkenar dörtgenin alanı kaç birimkaredir?` : `Kenarı $${s}$ birim ve bir köşegeni $${2 * x}$ birim olan eşkenar dörtgenin alanı kaç birimkaredir?`,
          viz: { t: 'geo', pts: rhPts(x, y), polys: ['ABCD'], segs: [{ s: 'AC' }, { s: 'BD', dash: true }, { s: 'AD', label: byPerim ? 'a' : `${s}` }], texts: [dtx('x', x / 2, Math.max(x, y), `${2 * x}`)], rights: ['AED'] },
          ans: 2 * x * y,
          wrong: [4 * x * y, x * y, 2 * x * s, s * s],
          sol: [...(byPerim ? [`Kenar: $${4 * s} : 4 = ${s}$`] : []), `Köşegenin yarısı $${x}$; öbür yarı $\\sqrt{${s}^2 - ${x}^2} = ${y}$`, `Öbür köşegen $${2 * y}$`, `Alan: $\\frac{${2 * x} \\cdot ${2 * y}}{2} = ${2 * x * y}$`],
        });
      }
      const area = 2 * x * y;
      return numQ({
        text: `Bir eşkenar dörtgenin köşegenlerinin uzunlukları oranı $\\frac{${Math.min(x, y) / k}}{${Math.max(x, y) / k}}$ ve alanı $${area}$ birimkaredir. Kenarı kaç birimdir?`,
        viz: { t: 'geo', pts: rhPts(Math.max(x, y), Math.min(x, y)), polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }, { s: 'AD', label: '?' }], rights: ['AED'] },
        ans: s,
        wrong: [2 * s, x + y, Math.max(x, y), s + k],
        sol: [`Köşegenler $${2 * Math.min(l1, l2)}t$ ve $${2 * Math.max(l1, l2)}t$ olsun.`, `Alan: $\\frac{${2 * Math.min(l1, l2)}t \\cdot ${2 * Math.max(l1, l2)}t}{2} = ${2 * l1 * l2}t^2 = ${area}$, $t = ${k}$`, `Yarılar $${Math.min(x, y)}$ ve $${Math.max(x, y)}$; kenar $\\sqrt{${x * x} + ${y * y}} = ${s}$`],
      });
    },
    // kite
    (r, lv) => {
      if (lv === 1) {
        const e = r.int(5, 20);
        const f = 2 * r.int(2, 9);
        const p = Math.round(e * 0.3);
        return numQ({
          text: `$ABCD$ deltoidinde köşegenlerin uzunlukları $|AC| = ${e}$ ve $|BD| = ${f}$ birimdir. Deltoidin alanı kaç birimkaredir?`,
          viz: { t: 'geo', pts: kitePts(p, f / 2, e - p), polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }], texts: [dtx('x', (e - p) / 2, e, `${e}`), dtx('y', f / 4, e, `${f}`)], rights: ['AED'] },
          ans: (e * f) / 2,
          wrong: [e * f, (e * f) / 4, e + f, e * (f / 2) + 1].filter(isInt),
          sol: ['Deltoidde köşegenler diktir: alan $\\frac{e \\cdot f}{2}$', `$\\frac{${e} \\cdot ${f}}{2} = ${tex((e * f) / 2)}$`],
        });
      }
      if (lv === 2) {
        const [q, list] = r.pick(SHARED);
        const [[p, a], [s, c]] = r.shuffle(list).slice(0, 2);
        return numQ({
          text: `$ABCD$ deltoidinde $|AB| = |AD| = ${a}$, $|CB| = |CD| = ${c}$ ve $|BD| = ${2 * q}$ olduğuna göre deltoidin alanı kaç birimkaredir?`,
          viz: { t: 'geo', pts: kitePts(p, q, s), polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }, { s: 'AB', label: `${a}` }, { s: 'CB', label: `${c}` }], texts: [dtx('y', q / 2, p + s, `${2 * q}`)], rights: ['AED'] },
          ans: (p + s) * q,
          wrong: [2 * (p + s) * q, (a + c) * q, a * c, c * q],
          sol: [`$|BE| = ${q}$ ($[AC]$, $[BD]$\'yi ortalar)`, `$|AE| = \\sqrt{${a}^2 - ${q}^2} = ${p}$, $|EC| = \\sqrt{${c}^2 - ${q}^2} = ${s}$`, `$|AC| = ${p + s}$; alan $\\frac{${p + s} \\cdot ${2 * q}}{2} = ${(p + s) * q}$`],
        });
      }
      const [l1, l2, hy] = r.pick(BASE);
      const k = r.int(1, 3);
      const [a, b, c] = [l1 * k, l2 * k, hy * k];
      const p = (a * a) / c;
      const q = (a * b) / c;
      return fracQ({
        text: `$ABCD$ deltoidinde $|AB| = |AD| = ${a}$, $|CB| = |CD| = ${b}$ ve $${m('ABC')} = 90^\\circ$ olduğuna göre $|BD|$ kaçtır?`,
        viz: { t: 'geo', pts: kitePts(p, q, c - p), polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'BD', label: '?', dash: true }, { s: 'AB', label: `${a}` }, { s: 'CB', label: `${b}` }], rights: ['ABC', 'AED'] },
        ans: [2 * a * b, c],
        wrong: [
          [a * b, c],
          [c, 1],
          [a * b, 2 * c],
          [a + b, 1],
        ],
        sol: [`$ABC$ dik üçgeni: $|AC| = \\sqrt{${a}^2 + ${b}^2} = ${c}$`, `$[BE]$, hipotenüse ait yükseklik: $|BE| = \\frac{${a} \\cdot ${b}}{${c}} = ${fr(a * b, c)}$`, `$[AC]$, $[BD]$\'yi ortalar: $|BD| = 2 \\cdot ${fr(a * b, c)} = ${fr(2 * a * b, c)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Dikdörtgen ve kare
const rect = (w: number, h: number): Record<string, P> => ({ A: [0, 0], B: [w, 0], C: [w, h], D: [0, h] });

const dikdortgen: Lesson = {
  id: 'geo-dikdortgen-kare',
  goal: 'Bu dersten sonra dikdörtgenin ve karenin köşegen özelliklerini, iç noktadaki kare bağıntısını ve alan formüllerini kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Çerçeve yapan usta, köşelerin dik olup olmadığını iki köşegeni ölçerek denetler. Köşegenler eşitse çerçeve dikdörtgendir.\n\nBu yöntem neden işe yarar? Önce dikdörtgenin köşegenlerine bakalım.',
      viz: { t: 'geo', pts: rect(8, 5), polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }], texts: [{ at: [2.3, 0.8], s: '?', tone: 'warn' }, { at: [5.7, 0.8], s: '?', tone: 'warn' }], hide: ['A', 'B', 'C', 'D'] },
    },
    {
      k: 'explain',
      text: 'Dört açısı dik olan dörtgene **dikdörtgen** denir. Karşılıklı açıları eşit olduğu için bir paralelkenardır.\n\n$ABC$ ve $BAD$ dik üçgenleri KAK ile eştir: $[AB]$ ortak, $|BC| = |AD|$, aradaki açılar dik. Öyleyse $|AC| = |BD|$.',
      viz: { t: 'geo', pts: { ...rect(8, 5), E: [4, 2.5] }, polys: ['ABCD'], segs: [{ s: 'AE', tick: 1 }, { s: 'EC', tick: 1 }, { s: 'BE', tick: 1 }, { s: 'ED', tick: 1 }], rights: ['DAB', 'ABC'] },
      rule: 'Dikdörtgenin köşegenleri eşittir ve birbirini ortalar; uzunlukları √(a² + b²) olur.',
    },
    {
      k: 'quiz',
      text: '$ABCD$ dikdörtgeninde köşegenler $E$\'de kesişiyor. $|AE| = x + 3$ ve $|BD| = 3x - 4$ olduğuna göre $|BD|$ kaçtır?',
      viz: { t: 'geo', pts: { ...rect(8, 5), E: [4, 2.5] }, polys: ['ABCD'], segs: [{ s: 'AE', label: 'x+3' }, { s: 'EC', dash: true }, { s: 'BD' }], texts: [{ at: [6.4, 1.6], s: '3x−4', tone: 'warn' }], rights: ['DAB'] },
      options: ['$13$', '$26$', '$10$', '$20$', '$52$'],
      answer: 1,
      why: 'Köşegenler eşit ve birbirini ortalar: $|BD| = |AC| = 2|AE|$. $3x - 4 = 2x + 6$, $x = 10$, $|BD| = 26$. $13$: $|AE|$\'de kalmak. $10$: $x$\'te kalmak.',
    },
    {
      k: 'explain',
      text: 'İçerideki $P$\'den kenarlara paralel iki doğru çiz. Yatay parçalar $x, y$; dikey parçalar $t, z$ olsun.\n\nPisagor: $|PA|^2 = x^2 + t^2$, $|PC|^2 = y^2 + z^2$, $|PB|^2 = y^2 + t^2$, $|PD|^2 = x^2 + z^2$. İki toplam aynı dört kareden oluşur.',
      viz: { t: 'geo', pts: { ...rect(8, 5), P: [3, 2], K: [3, 0], M: [3, 5], N: [0, 2], L: [8, 2] }, polys: ['ABCD'], segs: [{ s: 'NP', label: 'x', dash: true }, { s: 'PL', label: 'y', dash: true }, { s: 'KP', label: 't', dash: true }, { s: 'PM', label: 'z', dash: true }, { s: 'PA', tone: 'acc' }, { s: 'PC', tone: 'acc' }, { s: 'PB', tone: 'info' }, { s: 'PD', tone: 'info' }], hide: ['K', 'L', 'M', 'N'] },
      rule: 'Dikdörtgenin içindeki her P noktası için |PA|² + |PC|² = |PB|² + |PD|² (karşı köşeler).',
    },
    {
      k: 'example',
      text: '$P$, $ABCD$ dikdörtgeninin içinde bir noktadır. $|PA| = 3$, $|PB| = 4$ ve $|PC| = 5$ ise $|PD|$ kaçtır?',
      viz: (() => {
        const x = Math.sqrt(5);
        const y = Math.sqrt(12);
        const z = Math.sqrt(13);
        return { t: 'geo', pts: { ...rect(r3(x + y), r3(2 + z)), P: [r3(x), 2] }, polys: ['ABCD'], segs: [{ s: 'PA', label: '3' }, { s: 'PB', label: '4' }, { s: 'PC', label: '5' }, { s: 'PD', label: '?' }] } satisfies Geo;
      })(),
      lines: ['Karşı köşeler: $A$ ile $C$, $B$ ile $D$.', '$|PA|^2 + |PC|^2 = |PB|^2 + |PD|^2$', '$9 + 25 = 16 + |PD|^2$', '$|PD|^2 = 18$, yani $|PD| = \\sqrt{18} = 3\\sqrt{2}$'],
    },
    {
      k: 'explain',
      text: 'Dört kenarı eşit dikdörtgene **kare** denir. Kare hem dikdörtgen hem eşkenar dörtgendir: köşegenler eşit, dik ve açıortaydır.\n\nKöşegen, dik kenarları $a$ olan ikizkenar dik üçgenin hipotenüsüdür: $\\sqrt{a^2 + a^2} = a\\sqrt{2}$.',
      viz: { t: 'geo', pts: rect(4, 4), polys: ['ABCD'], segs: [{ s: 'AB', label: 'a' }, { s: 'BC', label: 'a' }, { s: 'AC', label: 'a√2', dash: true }], angles: [{ a: 'BAC', label: '45°' }], rights: ['ABC'] },
      rule: 'Kenarı a olan karenin köşegeni a√2, alanı a² olur; köşegeni e ise alanı e²/2.',
    },
    {
      k: 'input',
      text: 'Köşegeni $10$ cm olan karenin alanı kaç cm²\'dir?',
      viz: { t: 'geo', pts: rect(4, 4), polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }], texts: [{ at: [1.6, 0.9], s: '10', tone: 'ok' }] },
      answer: 50,
      unit: 'cm²',
      hints: ['Kenar $a$ ise köşegen $a\\sqrt{2} = 10$.', '$a$\'yı bulmadan $a^2$\'yi bul: iki tarafın karesini al.'],
      solution: '$a\\sqrt{2} = 10$ ise $2a^2 = 100$, $a^2 = 50$. Kısa yol: kare bir eşkenar dörtgendir; alan $\\frac{10 \\cdot 10}{2} = 50$ cm².',
    },
    {
      k: 'explain',
      text: 'Dörtgenler bir aile gibidir. Kare hem dikdörtgen hem eşkenar dörtgendir; ikisi de paralelkenardır.\n\nAlttaki şekil, üstündekinin bütün özelliklerini taşır. Tabloda köşegen özelliklerini karşılaştır.',
      viz: { t: 'table', head: ['Köşegenler', 'Paralelkenar', 'Eşkenar d.', 'Dikdörtgen', 'Kare'], rows: [['Birbirini ortalar', 'evet', 'evet', 'evet', 'evet'], ['Eşittir', 'hayır', 'hayır', 'evet', 'evet'], ['Diktir', 'hayır', 'evet', 'hayır', 'evet'], ['Açıortaydır', 'hayır', 'evet', 'hayır', 'evet']] },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Köşegenleri eşit her dörtgen dikdörtgen değildir: ikizkenar yamuğun köşegenleri de eşittir.\n\nÇerçeveci yöntemi işe yarar, çünkü çerçevenin karşılıklı kenarları zaten eşit kesilmiştir: şekil bir paralelkenardır. Köşegenleri eşit paralelkenar ise dikdörtgendir.',
      viz: { t: 'geo', pts: tz(8, 4, 3), polys: ['ABCD'], segs: [{ s: 'AC', tick: 1, dash: true }, { s: 'BD', tick: 1, dash: true }] },
    },
    {
      k: 'quiz',
      text: '$ABCD$ karesinin içinde $ABE$ eşkenar üçgeni çiziliyor. $m(\\widehat{DEC})$ kaç derecedir?',
      viz: { t: 'geo', pts: { ...rect(4, 4), E: [2, r3(2 * Math.sqrt(3))] }, polys: ['ABCD', { p: 'ABE', fill: 'acc' }], segs: ['DE', 'CE'], angles: [{ a: 'CED', label: '?' }] },
      options: ['$120^\\circ$', '$135^\\circ$', '$150^\\circ$', '$90^\\circ$', '$75^\\circ$'],
      answer: 2,
      why: '$|AE| = |AB| = |AD|$ ve $m(\\widehat{DAE}) = 30^\\circ$: $ADE$ ikizkenar, $m(\\widehat{AED}) = 75^\\circ$. Simetriyle $m(\\widehat{BEC}) = 75^\\circ$. $360 - 60 - 75 - 75 = 150^\\circ$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1800 – 1600 arası',
      who: 'Babil',
      text: 'YBC 7289 adlı Babil tabletinde bir kare ve iki köşegeni çizilidir. Köşegenin yanına $\\sqrt{2}$ için $1,41421$\'e çok yakın bir değer yazılmıştır.\n\nBabilliler kenarı $1$ olan karenin köşegeninin $\\sqrt{2}$ olduğunu biliyordu.',
      viz: { t: 'geo', pts: rect(4, 4), polys: ['ABCD'], segs: [{ s: 'AB', label: '1' }, { s: 'AC', dash: true }, { s: 'BD', dash: true }], texts: [{ at: [1.6, 0.9], s: '√2', tone: 'ok' }], hide: ['A', 'B', 'C', 'D'] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- A4 kâğıdının uzun kenarı kısa kenarının $\\sqrt{2}$ katıdır; ikiye katlayınca biçim korunur.\n- İnşaat ustası temel kazarken köşegenleri eşit ölçerek köşeleri dik kurar.\n- Ekran boyu köşegenle verilir: en ve boydan $\\sqrt{a^2 + b^2}$ ile bulunur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Dikdörtgende köşegenler eşit, $\\sqrt{a^2 + b^2}$; birbirini ortalar.\n- İçteki $P$ için $|PA|^2 + |PC|^2 = |PB|^2 + |PD|^2$.\n- Karede köşegen $a\\sqrt{2}$, alan $a^2 = \\frac{e^2}{2}$.\n\nKarıştırma: dikdörtgende köşegenler dik değildir; dik olması için kare olmalıdır.',
    },
  ],
  gens: [
    // rectangle: diagonal, perimeter, inside point
    (r, lv) => {
      if (lv === 1) {
        const [l1, l2, hy] = r.pick(BASE);
        const k = r.int(1, 4);
        const [a, b, d] = [l1 * k, l2 * k, hy * k];
        return numQ({
          text: `Kenarları $${a}$ ve $${b}$ birim olan dikdörtgenin köşegeni kaç birimdir?`,
          viz: { t: 'geo', pts: rect(b, a), polys: ['ABCD'], segs: [{ s: 'AB', label: `${b}` }, { s: 'BC', label: `${a}` }, { s: 'AC', label: '?', dash: true }], rights: ['ABC'] },
          ans: d,
          wrong: [a + b, b - a, d + k, (a + b) / 2].filter(isInt),
          sol: ['Köşegen, dik kenarları $a$ ve $b$ olan dik üçgenin hipotenüsüdür.', `$\\sqrt{${a}^2 + ${b}^2} = \\sqrt{${a * a + b * b}} = ${d}$`],
        });
      }
      if (lv === 2) {
        const [l1, l2, hy] = r.pick(BASE);
        const k = r.int(1, 3);
        const [a, b, d] = [l1 * k, l2 * k, hy * k];
        return numQ({
          text: `Çevresi $${2 * (a + b)}$ birim, köşegeni $${d}$ birim olan dikdörtgenin alanı kaç birimkaredir?`,
          viz: { t: 'geo', pts: rect(b, a), polys: ['ABCD'], segs: [{ s: 'AC', label: `${d}`, dash: true }, { s: 'AB', label: 'b' }, { s: 'BC', label: 'a' }], rights: ['ABC'] },
          ans: a * b,
          wrong: [(a + b) * (a + b), 2 * a * b, (a + b) * (a + b) - d * d, d * d - a * b],
          sol: [`$a + b = ${2 * (a + b)} : 2 = ${a + b}$ ve $a^2 + b^2 = ${d}^2 = ${d * d}$`, `$(a + b)^2 = a^2 + 2ab + b^2$: $${(a + b) * (a + b)} = ${d * d} + 2ab$`, `$2ab = ${2 * a * b}$, alan $ab = ${a * b}$`],
        });
      }
      let x: number;
      let y: number;
      let t: number;
      let z: number;
      do {
        [x, y, t, z] = [r.int(1, 8), r.int(1, 8), r.int(1, 7), r.int(1, 7)];
      } while (x === y || t === z);
      const [pa, pb, pc, pd] = [x * x + t * t, y * y + t * t, y * y + z * z, x * x + z * z];
      return rootQ({
        text: `$P$, $ABCD$ dikdörtgeninin içinde bir noktadır. $|PA| = ${rt(1, pa)}$, $|PB| = ${rt(1, pb)}$ ve $|PC| = ${rt(1, pc)}$ olduğuna göre $|PD|$ kaçtır?`,
        viz: { t: 'geo', pts: { ...rect(x + y, t + z), P: [x, t] }, polys: ['ABCD'], segs: [{ s: 'PA', label: rl(1, pa) }, { s: 'PB', label: rl(1, pb) }, { s: 'PC', label: rl(1, pc) }, { s: 'PD', label: '?' }] },
        ans: [1, pd],
        wrong: [
          [1, pa + pb - pc],
          [1, pb + pc - pa],
          [1, pa + pc],
          [1, pa + pb + pc],
          [1, pd + 1],
        ],
        sol: ['Karşı köşeler: $|PA|^2 + |PC|^2 = |PB|^2 + |PD|^2$', `$${pa} + ${pc} = ${pb} + |PD|^2$`, `$|PD|^2 = ${pd}$, yani $|PD| = ${rt(1, pd)}$`],
      });
    },
    // square: diagonal and area
    (r, lv) => {
      if (lv === 1) {
        if (r.bool()) {
          const a = r.int(2, 15);
          return rootQ({
            text: `Kenarı $${a}$ birim olan karenin köşegeni kaç birimdir?`,
            viz: { t: 'geo', pts: rect(4, 4), polys: ['ABCD'], segs: [{ s: 'AB', label: `${a}` }, { s: 'AC', label: '?', dash: true }] },
            ans: [a, 2],
            wrong: [
              [2 * a, 1],
              [a, 3],
              [2 * a, 2],
              [a * a, 1],
            ],
            sol: ['Köşegen, dik kenarları $a$ olan ikizkenar dik üçgenin hipotenüsü.', `$\\sqrt{${a}^2 + ${a}^2} = ${a}\\sqrt{2}$`],
          });
        }
        const e = r.int(3, 20);
        return numQ({
          text: `Köşegeni $${e}$ birim olan karenin alanı kaç birimkaredir?`,
          viz: { t: 'geo', pts: rect(4, 4), polys: ['ABCD'], segs: [{ s: 'AC', label: `${e}`, dash: true }, { s: 'BD', dash: true }] },
          ans: (e * e) / 2,
          wrong: [e * e, (e * e) / 4, 2 * e, e * e * 2],
          sol: ['Kare bir eşkenar dörtgendir: alan $\\frac{e \\cdot f}{2}$ ve $e = f$.', `Alan $= \\frac{${e}^2}{2} = ${tex((e * e) / 2)}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 15);
        const byArea = r.bool();
        return rootQ({
          text: byArea ? `Alanı $${a * a}$ birimkare olan karenin köşegeni kaç birimdir?` : `Çevresi $${4 * a}$ birim olan karenin köşegeni kaç birimdir?`,
          viz: { t: 'geo', pts: rect(4, 4), polys: ['ABCD'], segs: [{ s: 'AC', label: '?', dash: true }] },
          ans: [a, 2],
          wrong: [
            [a, 1],
            [2 * a, 2],
            [a, 3],
            [4 * a, 1],
          ],
          sol: [byArea ? `$a^2 = ${a * a}$, kenar $a = ${a}$` : `Kenar: $${4 * a} : 4 = ${a}$`, `Köşegen: $${a}\\sqrt{2}$`],
        });
      }
      let p: number;
      let q: number;
      do {
        p = r.int(1, 10);
        q = r.int(1, 10);
      } while ((p + q) % 2 !== 0 || p === q);
      const a = p + q;
      return numQ({
        text: `$ABCD$ karesinde $E$ noktası $[BC]$ üzerindedir. $|BE| = ${p}$ ve $|EC| = ${q}$ olduğuna göre $A(AED)$ kaç birimkaredir?`,
        viz: { t: 'geo', pts: { ...rect(a, a), E: [a, p] }, polys: ['ABCD', { p: 'AED', fill: 'acc' }], segs: [{ s: 'BE', label: `${p}` }, { s: 'EC', label: `${q}` }] },
        ans: (a * a) / 2,
        wrong: [a * a, (p * a) / 2, (q * a) / 2, p * q].filter((v) => isInt(v) && v !== (a * a) / 2),
        sol: [`Karenin kenarı $${p} + ${q} = ${a}$`, '$AED$\'nin tabanı $[AD]$; $E$\'nin $[AD]$\'ye uzaklığı karenin kenarı.', `Alan $= \\frac{${a} \\cdot ${a}}{2} = ${(a * a) / 2}$ ($E$ nerede olursa olsun)`],
      });
    },
    // angles in a square
    (r, lv) => {
      const S = rect(4, 4);
      if (lv === 1) {
        const al = r.int(12, 40);
        const E: P = [4, r3(4 * Math.tan(al * RAD))];
        return numQ({
          text: `$ABCD$ karesinde $E$ noktası $[BC]$ üzerindedir. $${m('BAE')} = ${al}^\\circ$ olduğuna göre $${m('AEC')}$ kaç derecedir?`,
          viz: { t: 'geo', pts: { ...S, E }, polys: ['ABCD'], segs: ['AE'], angles: [{ a: 'BAE', label: `${al}°` }, { a: 'CEA', label: '?' }] },
          ans: 90 + al,
          wrong: [90 - al, 180 - al, 2 * al, al],
          fmt: deg,
          sol: [`$ABE$ dik üçgeninde $${m('AEB')} = 90 - ${al} = ${90 - al}^\\circ$`, `$${m('AEC')} = 180 - ${90 - al} = ${90 + al}^\\circ$`],
        });
      }
      if (lv === 2) {
        const al = r.int(10, 40);
        const F: P = [r3(4 * Math.tan(al * RAD)), 4];
        const K = cross(S.A, F, S.B, S.D);
        return numQ({
          text: `$ABCD$ karesinde $F$ noktası $[DC]$ üzerindedir. $[AF]$ ile $[BD]$ köşegeni $K$\'de kesişiyor. $${m('DAF')} = ${al}^\\circ$ olduğuna göre $${m('AKB')}$ kaç derecedir?`,
          viz: { t: 'geo', pts: { ...S, F, K }, polys: ['ABCD'], segs: ['AF', 'BD'], angles: [{ a: 'FAD', label: `${al}°` }, { a: 'BKA', label: '?' }] },
          ans: 45 + al,
          wrong: [135 - al, 90 - al, 45 - al > 0 ? 45 - al : 90 + al, 90 + al],
          fmt: deg,
          sol: [`Köşegen açıortaydır: $${m('ADB')} = 45^\\circ$`, `$AKD$ üçgeninde: $${m('AKD')} = 180 - 45 - ${al} = ${135 - al}^\\circ$`, `$${m('AKB')} = 180 - ${135 - al} = ${45 + al}^\\circ$`],
        });
      }
      const al = 2 * r.int(10, 35);
      const E = pol(4, al);
      return numQ({
        text: `$ABCD$ karesinin içindeki $E$ noktası için $|AE| = |AB|$ ve $${m('EAB')} = ${al}^\\circ$. $${m('EDC')}$ kaç derecedir?`,
        viz: { t: 'geo', pts: { ...S, E }, polys: ['ABCD'], segs: [{ s: 'AE', tick: 1 }, { s: 'AB', tick: 1 }, 'DE'], angles: [{ a: 'BAE', label: `${al}°` }, { a: 'CDE', label: '?' }] },
        ans: 45 - al / 2,
        wrong: [45 + al / 2, 90 - al, al / 2, 90 - al / 2],
        fmt: deg,
        sol: [`$${m('DAE')} = 90 - ${al} = ${90 - al}^\\circ$ ve $|AD| = |AB| = |AE|$`, `$ADE$ ikizkenar: $${m('ADE')} = \\frac{180 - ${90 - al}}{2} = ${45 + al / 2}^\\circ$`, `$${m('EDC')} = 90 - ${45 + al / 2} = ${45 - al / 2}^\\circ$`],
      });
    },
  ],
};

export default [cokgen, dortgen, yamuk, paralelkenar, eskenar, dikdortgen] satisfies Lesson[];
