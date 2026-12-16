// Geometri · Katı cisimler
import type { Geo, Lesson, Question, SegSpec } from '../types';
import { mcq, numQ } from '../../core/q';
import { sqrtTex, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
type P = [number, number];
const RAD = Math.PI / 180;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const pol = (len: number, deg: number, o: P = [0, 0]): P => [r3(o[0] + len * Math.cos(deg * RAD)), r3(o[1] + len * Math.sin(deg * RAD))];
const isInt = (x: number) => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;

/** oblique projection: x to the right, y into the page (drawn up and to the right), z up */
const DX = 0.5;
const DY = 0.35;
const pr = (x: number, y: number, z: number): P => [r3(x + DX * y), r3(z + DY * y)];

type Lab = Partial<Record<string, string>>;
/** segments with labels: 'AB' → { s: 'AB', label } when the label is given */
const withLab = (list: (string | SegSpec)[], lab: Lab): (string | SegSpec)[] =>
  list.map((s) => {
    const name = typeof s === 'string' ? s : s.s;
    const l = lab[name];
    if (!l) return s;
    return typeof s === 'string' ? { s, label: l } : { ...s, label: l };
  });
const hid = (s: string): SegSpec => ({ s, dash: true, tone: 'dim' });

/** a box a × b × c: bottom ABCD (D at the back left), top EFGH above it */
function box(a: number, b: number, c: number, o: { lab?: Lab; segs?: (string | SegSpec)[]; rights?: string[]; names?: boolean; texts?: Geo['texts'] } = {}): Geo {
  const pts: Record<string, P> = { A: pr(0, 0, 0), B: pr(a, 0, 0), C: pr(a, b, 0), D: pr(0, b, 0), E: pr(0, 0, c), F: pr(a, 0, c), G: pr(a, b, c), H: pr(0, b, c) };
  return {
    t: 'geo',
    pts,
    segs: withLab(['AB', 'BF', 'FE', 'EA', 'BC', 'CG', 'GF', 'EH', 'HG', hid('AD'), hid('DC'), hid('DH'), ...(o.segs ?? [])], o.lab ?? {}),
    rights: o.rights,
    texts: o.texts,
    hide: o.names ? [] : Object.keys(pts),
  };
}

/** a square pyramid: base ABCD with side a, apex T at height h above the centre O; M is the middle of [AB] */
function pyr(a: number, h: number, o: { lab?: Lab; segs?: (string | SegSpec)[]; rights?: string[]; names?: boolean } = {}): Geo {
  const pts: Record<string, P> = { A: pr(0, 0, 0), B: pr(a, 0, 0), C: pr(a, a, 0), D: pr(0, a, 0), O: pr(a / 2, a / 2, 0), T: pr(a / 2, a / 2, h), M: pr(a / 2, 0, 0) };
  return {
    t: 'geo',
    pts,
    segs: withLab(['AB', 'BC', 'TA', 'TB', 'TC', hid('AD'), hid('DC'), hid('TD'), ...(o.segs ?? [])], o.lab ?? {}),
    rights: o.rights,
    hide: o.names ? [] : ['A', 'B', 'C', 'D', 'O', 'M', 'T'],
  };
}

/** k√n in LaTeX, simplified */
const rt = (k: number, n: number) => {
  const s = sqrtTex(n);
  if (s === '1') return tex(k);
  if (!s.includes('\\sqrt')) return tex(k * Number(s));
  const [out, inside] = s.split('\\sqrt');
  const c = k * (out ? Number(out) : 1);
  return `${c === 1 ? '' : tex(c)}\\sqrt${inside}`;
};
/** a multiple choice question whose options are k√n values */
function rootQ(q: { text: string; viz?: Geo; ans: [number, number]; wrong: [number, number][]; sol: string[] }): Question {
  const o = (k: number, n: number) => `$${rt(k, n)}$`;
  const right = o(...q.ans);
  const seen = new Set([right]);
  const wrong: string[] = [];
  const extra: [number, number][] = [
    [q.ans[0] * 2, q.ans[1]],
    [q.ans[0] + 1, q.ans[1]],
    [q.ans[0], q.ans[1] === 3 ? 2 : 3],
    [q.ans[0] * 3, q.ans[1]],
  ];
  for (const w of [...q.wrong, ...extra]) {
    if (w[0] <= 0 || w[1] <= 0 || !Number.isFinite(w[0])) continue;
    const s = o(...w);
    if (seen.has(s)) continue;
    seen.add(s);
    wrong.push(s);
    if (wrong.length === 4) break;
  }
  return mcq({ text: q.text, viz: q.viz, right, wrong, sol: q.sol });
}

/** kπ in LaTeX */
const pi = (k: number) => (k === 1 ? '\\pi' : `${tex(k)}\\pi`);
/** a multiple choice question whose answer is kπ */
function piQ(q: { text: string; viz?: Question['viz']; ans: number; wrong: number[]; sol: string[]; unit?: string }): Question {
  const key = (x: number) => Math.round(x * 1000) / 1000;
  const seen = new Set([key(q.ans)]);
  const wrong: string[] = [];
  for (const w of [...q.wrong, q.ans * 2, q.ans * 3, q.ans / 2, q.ans + 4, q.ans * 4]) {
    if (!(w > 0) || !Number.isFinite(w) || seen.has(key(w)) || (isInt(q.ans) && !isInt(w))) continue;
    seen.add(key(w));
    wrong.push(`$${pi(key(w))}$`);
    if (wrong.length === 4) break;
  }
  return mcq({ text: q.text, viz: q.viz, right: `$${pi(q.ans)}$`, wrong, sol: q.sol, unit: q.unit });
}

const BASE: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [6, 8, 10],
];

// ---------------------------------------------------------------- Prizmalar
/** a right prism with a triangular base: bottom ABC, top DEF; C is at the back */
function triPrism(b1: number, b2: number, h: number, lab: Lab = {}, right = false): Geo {
  const C3 = right ? [0, b2] : [b1 * 0.35, b2];
  const pts: Record<string, P> = { A: pr(0, 0, 0), B: pr(b1, 0, 0), C: pr(C3[0], C3[1], 0), D: pr(0, 0, h), E: pr(b1, 0, h), F: pr(C3[0], C3[1], h) };
  return { t: 'geo', pts, segs: withLab(['AB', 'BC', 'AD', 'BE', 'DE', 'EF', 'FD', hid('AC'), hid('CF')], lab), hide: Object.keys(pts) };
}

/** body diagonals that make a whole number: [a, b, c, d] with a² + b² + c² = d² */
const QUAD: [number, number, number, number][] = [];
for (let a = 1; a <= 12; a++)
  for (let b = a; b <= 12; b++)
    for (let c = b; c <= 16; c++) {
      const d = Math.sqrt(a * a + b * b + c * c);
      if (isInt(d) && !(a === b && b === c)) QUAD.push([a, b, c, d]);
    }
/** square based prisms: base edge a, height h, body diagonal d */
const SQP: [number, number, number][] = [];
for (let a = 1; a <= 12; a++)
  for (let h = 1; h <= 20; h++) {
    const d = Math.sqrt(2 * a * a + h * h);
    if (isInt(d) && h !== a) SQP.push([a, h, d]);
  }

const prizma: Lesson = {
  id: 'geo-prizma',
  goal: 'Bu dersten sonra dik prizmaların yüzey alanını ve hacmini, dikdörtgenler prizmasının ve küpün cisim köşegenini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir akvaryuma kaç litre su sığar? Hediye kutusunu sarmak için kaç cm² kâğıt gerekir? İlki **hacim**, ikincisi **yüzey alanı** sorusudur.\n\nİkisi de cismin tabanından ve yüksekliğinden hesaplanır.',
      viz: { t: 'solid', kind: 'prism', labels: { w: '50 cm', d: '30 cm', h: '40 cm' } },
    },
    {
      k: 'explain',
      text: 'Birbirine paralel ve eş iki çokgen (**tabanlar**) ile bunları birleştiren dikdörtgenlerden (**yan yüzler**) oluşan cisme **dik prizma** denir. Yüzlerin kesiştiği parçalar **ayrıttır**.\n\nTabanlar arası uzaklık **yüksekliktir**. Prizma, tabanının adını alır: üçgen prizma, altıgen prizma.',
      viz: triPrism(4, 3, 4, { AD: 'h' }),
    },
    {
      k: 'explain',
      text: 'Prizmayı yan ayrıtlarından kesip aç. Yan yüzler yan yana tek bir dikdörtgen olur: eni taban çevresi, boyu $h$.\n\nYüzey alanı = iki taban + bu dikdörtgen. Ayrıtları $a, b, c$ olan dikdörtgenler prizmasında: $2(ab + bc + ac)$.',
      viz: {
        t: 'geo',
        pts: { K: [0, 0], L: [12, 0], M: [12, 3], N: [0, 3], P: [4, 0], Q: [4, 3], R: [6, 0], S: [6, 3], U: [10, 0], V: [10, 3], W: [0, 5], X: [4, 5], Y: [0, -2], Z: [4, -2] },
        polys: [{ p: 'KLMN', fill: 'info' }, { p: 'NQXW', fill: 'acc' }, { p: 'KPZY', fill: 'acc' }],
        segs: ['PQ', 'RS', 'UV', { s: 'LM', label: 'h' }],
        texts: [{ at: [8, -0.7], s: 'taban çevresi' }],
        hide: ['K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'U', 'V', 'W', 'X', 'Y', 'Z'],
      },
      rule: 'Dik prizmanın yüzey alanı = 2 · taban alanı + taban çevresi · h.',
    },
    {
      k: 'quiz',
      text: 'Ayrıtları $5$, $4$ ve $3$ cm olan dikdörtgenler prizmasının yüzey alanı kaç cm²\'dir?',
      viz: box(5, 4, 3, { lab: { AB: '5', BC: '4', BF: '3' } }),
      options: ['$60$', '$47$', '$94$', '$120$', '$74$'],
      answer: 2,
      why: '$2(5 \\cdot 4 + 4 \\cdot 3 + 5 \\cdot 3) = 2(20 + 12 + 15) = 94$. $60$: hacmi hesaplamak. $47$: $2$ ile çarpmayı unutmak; karşılıklı yüzler eştir, her yüz iki kez var.',
    },
    {
      k: 'explain',
      text: 'Tabanı kenarı $1$ birim olan küplerle döşe: taban alanı kadar küp sığar. Üstüne $h$ kat koy.\n\nHacim = taban alanı · yükseklik. Bu kural her dik prizmada geçerlidir. Sürgüyü kaydır.',
      viz: {
        t: 'dyn',
        param: { label: 'Yükseklik', min: 1, max: 5, value: 2 },
        view: (h) => {
          const g = box(4, 3, h, { lab: { AB: '4', BC: '3' } });
          const pts = { ...g.pts };
          const segs = [...(g.segs ?? [])];
          for (let k = 1; k < h; k++) {
            pts[`K${k}`] = pr(0, 0, k);
            pts[`L${k}`] = pr(4, 0, k);
            pts[`M${k}`] = pr(4, 3, k);
            segs.push({ s: `K${k}L${k}`, tone: 'dim' }, { s: `L${k}M${k}`, tone: 'dim' });
          }
          return { ...g, pts, segs, hide: Object.keys(pts) };
        },
        caption: (h) => `$${h}$ kat, her katta $4 \\cdot 3 = 12$ küp: hacim $${12 * h}$ birimküp.`,
      },
      rule: 'Her dik prizmanın hacmi = taban alanı · yükseklik.',
    },
    {
      k: 'example',
      text: 'Tabanı dik kenarları $6$ ve $8$ cm olan dik üçgen, yüksekliği $12$ cm olan dik prizmanın hacmi ve yüzey alanı kaçtır?',
      viz: triPrism(6, 8, 12, { AB: '6', AC: '8', AD: '12' }, true),
      lines: ['Taban alanı: $\\frac{6 \\cdot 8}{2} = 24$', 'Hacim: $24 \\cdot 12 = 288$ cm³', 'Hipotenüs: $\\sqrt{36 + 64} = 10$; taban çevresi $6 + 8 + 10 = 24$', 'Yan yüzler: $24 \\cdot 12 = 288$', 'Yüzey alanı: $2 \\cdot 24 + 288 = 336$ cm²'],
    },
    {
      k: 'explain',
      text: 'Karşı köşeleri cismin içinden birleştiren parçaya **cisim köşegeni** denir. Taban köşegeni: $|AC| = \\sqrt{a^2 + b^2}$. $[AC]$ ile $[CG]$ diktir:\n\n$$|AG|^2 = a^2 + b^2 + c^2$$\n\nKüpte $a = b = c$: $|AG| = a\\sqrt{3}$.',
      viz: box(5, 3, 3, { lab: { AB: 'a', BC: 'b', CG: 'c' }, segs: [{ s: 'AC', dash: true, tone: 'info' }, { s: 'AG', tone: 'acc' }], rights: ['ACG'], names: true }),
      rule: 'Dikdörtgenler prizmasının cisim köşegeni √(a² + b² + c²); küpte a√3 olur.',
    },
    {
      k: 'input',
      text: 'Ayrıtları $3$, $4$ ve $12$ cm olan dikdörtgenler prizmasının cisim köşegeni kaç cm\'dir?',
      viz: box(4, 3, 6, { lab: { AB: '4', BC: '3', CG: '12', AG: '?' }, segs: [{ s: 'AG', tone: 'acc' }], names: true }),
      answer: 13,
      unit: 'cm',
      hints: ['Önce taban köşegeni: $\\sqrt{3^2 + 4^2}$.', 'Taban köşegeni $5$; şimdi $5$ ve $12$ ile Pisagor.'],
      solution: '$\\sqrt{3^2 + 4^2 + 12^2} = \\sqrt{9 + 16 + 144} = \\sqrt{169} = 13$ cm.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Bütün ayrıtlar $2$ katına çıkarsa yüzey alanı $2^2 = 4$, hacim $2^3 = 8$ katına çıkar. Alan iki uzunluğun, hacim üç uzunluğun çarpımıdır.\n\nSık hata: hacmin de $2$ katına çıktığını sanmak.',
      viz: { t: 'table', head: ['Küpün ayrıtı', 'Yüzey alanı', 'Hacim'], rows: [['$1$', '$6$', '$1$'], ['$2$', '$24$', '$8$'], ['$3$', '$54$', '$27$']] },
    },
    {
      k: 'quiz',
      text: 'Bir küpün ayrıtı $3$ katına çıkarılırsa hacmi kaç katına çıkar?',
      options: ['$3$', '$9$', '$27$', '$6$', '$81$'],
      answer: 2,
      why: 'Hacim $a^3$: $(3a)^3 = 27a^3$. $9$: yüzey alanının artışı ($3^2$). $3$: hacmin ayrıtla aynı oranda arttığını sanmak.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1635',
      who: 'Bonaventura Cavalieri',
      text: 'Cavalieri şunu söyledi: iki cismin her yükseklikteki kesitleri eşit alanlıysa hacimleri eşittir.\n\nÜst üste dizilmiş bir deste kâğıdı yana kaydır: hacim değişmez. Bu yüzden eğik prizmanın hacmi de taban alanı çarpı yüksekliktir.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [3, 0], C: [3, 4], D: [0, 4], E: [5, 0], F: [8, 0], G: [10, 4], H: [7, 4], K: [0, 1], L: [3, 1], M: [0, 2], N: [3, 2], P: [0, 3], Q: [3, 3], R: [5.5, 1], S: [8.5, 1], U: [6, 2], V: [9, 2], W: [6.5, 3], X: [9.5, 3] },
        polys: [{ p: 'ABCD', fill: 'info' }, { p: 'EFGH', fill: 'info' }],
        segs: [{ s: 'KL', tone: 'dim' }, { s: 'MN', tone: 'dim' }, { s: 'PQ', tone: 'dim' }, { s: 'RS', tone: 'dim' }, { s: 'UV', tone: 'dim' }, { s: 'WX', tone: 'dim' }],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'U', 'V', 'W', 'X'],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- $50 \\cdot 30 \\cdot 40$ cm\'lik akvaryumun hacmi $60\\,000$ cm³, yani $60$ litredir ($1$ litre $= 1000$ cm³).\n- Kargo firmaları desi hesabında en, boy ve yüksekliği (cm) çarpıp $3000$\'e böler.\n- Boya ustası odanın duvar alanını yanal alan gibi hesaplar: çevre çarpı yükseklik.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Yüzey alanı $= 2 \\cdot$ taban $+$ çevre $\\cdot h$; kutuda $2(ab + bc + ac)$.\n- Hacim $=$ taban alanı $\\cdot h$; kutuda $abc$.\n- Cisim köşegeni $\\sqrt{a^2 + b^2 + c^2}$; küpte $a\\sqrt{3}$.\n\nKarıştırma: ayrıtlar $k$ katına çıkınca alan $k^2$, hacim $k^3$ katına çıkar.',
    },
  ],
  gens: [
    // a box: volume and surface
    (r, lv) => {
      if (lv === 1) {
        const [a, b, c] = [r.int(2, 12), r.int(2, 9), r.int(2, 10)];
        return numQ({
          text: `Ayrıtları $${a}$, $${b}$ ve $${c}$ cm olan dikdörtgenler prizmasının hacmi kaç cm³\'tür?`,
          viz: box(a, b, c, { lab: { AB: `${a}`, BC: `${b}`, BF: `${c}` } }),
          ans: a * b * c,
          wrong: [2 * (a * b + b * c + a * c), a + b + c, a * b + b * c + a * c, a * b * c * 2],
          sol: ['Hacim $=$ taban alanı $\\cdot$ yükseklik $= a \\cdot b \\cdot c$', `$${a} \\cdot ${b} \\cdot ${c} = ${a * b * c}$`],
        });
      }
      if (lv === 2) {
        let a: number;
        let b: number;
        let c: number;
        do [a, b, c] = [r.int(2, 9), r.int(2, 9), r.int(2, 9)];
        while (a === b || b === c || a === c);
        return numQ({
          text: `Bir dikdörtgenler prizmasının üç farklı yüzünün alanları $${a * b}$, $${b * c}$ ve $${a * c}$ cm²\'dir. Prizmanın hacmi kaç cm³\'tür?`,
          viz: box(a, b, c, { texts: [{ at: pr(a / 2, 0, c / 2), s: `${a * c}`, tone: 'ok' }, { at: pr(a, b / 2, c / 2), s: `${b * c}`, tone: 'ok' }, { at: pr(a / 2, b / 2, c), s: `${a * b}`, tone: 'ok' }] }),
          ans: a * b * c,
          wrong: [a * b * b * c * a * c, a * b + b * c + a * c, 2 * (a * b + b * c + a * c), (a * b * b * c) / a],
          sol: ['Ayrıtlar $a, b, c$ olsun: $ab \\cdot bc \\cdot ac = (abc)^2$', `$${a * b} \\cdot ${b * c} \\cdot ${a * c} = ${a * b * b * c * a * c}$`, `Hacim $abc = \\sqrt{${a * b * b * c * a * c}} = ${a * b * c}$`],
        });
      }
      const [p, q, s] = r.pick([
        [1, 2, 3],
        [2, 3, 4],
        [1, 2, 4],
        [1, 3, 5],
        [2, 3, 5],
        [1, 1, 2],
      ]);
      const k = r.int(1, 3);
      const S = 2 * (p * q + q * s + p * s) * k * k;
      return numQ({
        text: `Ayrıtlarının uzunlukları $${p}$, $${q}$ ve $${s}$ sayılarıyla orantılı olan dikdörtgenler prizmasının yüzey alanı $${S}$ cm²\'dir. Hacmi kaç cm³\'tür?`,
        viz: box(p * 2, q * 2, s * 1.5, { lab: { AB: `${p}k`, BC: `${q}k`, BF: `${s}k` } }),
        ans: p * q * s * k * k * k,
        wrong: [p * q * s * k * k, p * q * s * k, S / 2, p * q * s * 8],
        sol: [`Ayrıtlar $${p}k$, $${q}k$, $${s}k$ olsun.`, `Yüzey alanı: $2(${p * q} + ${q * s} + ${p * s})k^2 = ${2 * (p * q + q * s + p * s)}k^2 = ${S}$`, `$k^2 = ${k * k}$, $k = ${k}$`, `Hacim: $${p * k} \\cdot ${q * k} \\cdot ${s * k} = ${p * q * s * k * k * k}$`],
      });
    },
    // body diagonal
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 12);
        return rootQ({
          text: `Ayrıtı $${a}$ cm olan küpün cisim köşegeni kaç cm\'dir?`,
          viz: box(3, 3, 3, { lab: { AB: `${a}`, AG: '?' }, segs: [{ s: 'AG', tone: 'acc' }] }),
          ans: [a, 3],
          wrong: [
            [a, 2],
            [3 * a, 1],
            [a, 6],
            [2 * a, 3],
          ],
          sol: [`Taban köşegeni: $${a}\\sqrt{2}$`, `Cisim köşegeni: $\\sqrt{${a}^2 + ${a}^2 + ${a}^2} = \\sqrt{3 \\cdot ${a * a}} = ${rt(a, 3)}$`],
        });
      }
      if (lv === 2) {
        const [a, b, c, d] = r.pick(QUAD);
        return numQ({
          text: `Ayrıtları $${a}$, $${b}$ ve $${c}$ birim olan dikdörtgenler prizmasının cisim köşegeni kaç birimdir?`,
          viz: box(Math.max(b, 2), Math.max(a, 2), c * 0.6, { lab: { AB: `${b}`, BC: `${a}`, CG: `${c}`, AG: '?' }, segs: [{ s: 'AG', tone: 'acc' }], names: true }),
          ans: d,
          wrong: [a + b + c, d + 1, Math.round(Math.sqrt(a * a + b * b)) + c, d - 1],
          sol: [`$d^2 = ${a}^2 + ${b}^2 + ${c}^2 = ${a * a} + ${b * b} + ${c * c} = ${d * d}$`, `$d = ${d}$`],
        });
      }
      const [a, h, d] = r.pick(SQP);
      return numQ({
        text: `Kare tabanlı bir dik prizmanın taban ayrıtı $${a}$ birim, cisim köşegeni $${d}$ birimdir. Prizmanın hacmi kaç birimküptür?`,
        viz: box(3, 3, 3 * (h / a) > 8 ? 8 : 3 * (h / a), { lab: { AB: `${a}`, BC: `${a}`, AG: `${d}` }, segs: [{ s: 'AG', tone: 'acc' }] }),
        ans: a * a * h,
        wrong: [a * a * d, a * h, a * a * h * 2, (a * a * h) / 3].filter(isInt),
        sol: [`$d^2 = a^2 + a^2 + h^2$: $${d * d} = ${2 * a * a} + h^2$`, `$h^2 = ${h * h}$, $h = ${h}$`, `Hacim: $${a}^2 \\cdot ${h} = ${a * a * h}$`],
      });
    },
    // other prisms and water
    (r, lv) => {
      if (lv === 1) {
        let p: number;
        let q: number;
        do [p, q] = [r.int(3, 12), r.int(3, 12)];
        while ((p * q) % 2 !== 0);
        const h = r.int(4, 15);
        return numQ({
          text: `Tabanı dik kenarları $${p}$ ve $${q}$ cm olan dik üçgen, yüksekliği $${h}$ cm olan dik prizmanın hacmi kaç cm³\'tür?`,
          viz: triPrism(p, q, h * 0.7, { AB: `${p}`, AC: `${q}`, AD: `${h}` }, true),
          ans: (p * q * h) / 2,
          wrong: [p * q * h, (p * q * h) / 6, (p + q) * h, (p * q) / 2 + h].filter(isInt),
          sol: [`Taban alanı: $\\frac{${p} \\cdot ${q}}{2} = ${(p * q) / 2}$`, `Hacim: $${(p * q) / 2} \\cdot ${h} = ${(p * q * h) / 2}$`],
        });
      }
      if (lv === 2) {
        const [l1, l2, hy] = r.pick(BASE);
        const k = r.int(1, 2);
        const [p, q, c] = [l1 * k, l2 * k, hy * k];
        const h = r.int(3, 12);
        const base = (p * q) / 2;
        return numQ({
          text: `Tabanı dik kenarları $${p}$ ve $${q}$ birim olan dik üçgen, yüksekliği $${h}$ birim olan dik prizmanın yüzey alanı kaç birimkaredir?`,
          viz: triPrism(p, q, h, { AB: `${p}`, AC: `${q}`, AD: `${h}` }, true),
          ans: 2 * base + (p + q + c) * h,
          wrong: [base + (p + q + c) * h, (p + q + c) * h, 2 * base + (p + q) * h, base * h],
          sol: [`Hipotenüs: $\\sqrt{${p * p} + ${q * q}} = ${c}$`, `İki taban: $2 \\cdot \\frac{${p} \\cdot ${q}}{2} = ${2 * base}$`, `Yan yüzler: $(${p} + ${q} + ${c}) \\cdot ${h} = ${(p + q + c) * h}$`, `Toplam: $${2 * base + (p + q + c) * h}$`],
        });
      }
      const [a, b, s] = r.pick([
        [20, 25, 10],
        [10, 20, 10],
        [25, 40, 10],
        [9, 12, 6],
        [12, 18, 6],
        [8, 9, 6],
        [12, 12, 6],
      ]);
      const rise = (s * s * s) / (a * b);
      const h0 = r.int(s, s + 10);
      const name = r.pick(['Ali', 'Ece', 'Can', 'Elif']);
      return numQ({
        text: `Taban ayrıtları $${a}$ cm ve $${b}$ cm olan dikdörtgenler prizması biçimindeki kapta $${h0}$ cm yüksekliğinde su var. ${name}, ayrıtı $${s}$ cm olan bir küpü kabın dibine bırakıyor; küp suya tamamen batıyor. Suyun yüksekliği kaç cm olur?`,
        viz: box(5, 3, 4, { lab: { AB: `${a}`, BC: `${b}` } }),
        ans: h0 + rise,
        wrong: [rise, h0 + s, h0 + rise * 2, h0 + (s * s) / a],
        unit: 'cm',
        sol: [`Küpün hacmi: $${s}^3 = ${s * s * s}$ cm³; su bu kadar yükselir.`, `Kabın taban alanı: $${a} \\cdot ${b} = ${a * b}$ cm²`, `Yükselme: $\\frac{${s * s * s}}{${a * b}} = ${tex(rise)}$ cm`, `Yeni yükseklik: $${h0} + ${tex(rise)} = ${tex(h0 + rise)}$ cm`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Piramit
/** a regular tetrahedron with edge a: base ABC, apex T above the centroid G */
function tetra(a: number, lab: Lab = {}): Geo {
  const C: [number, number] = [a / 2, (a * Math.sqrt(3)) / 2];
  const G: [number, number] = [a / 2, C[1] / 3];
  const h = (a * Math.sqrt(6)) / 3;
  const pts: Record<string, P> = { A: pr(0, 0, 0), B: pr(a, 0, 0), C: pr(C[0], C[1], 0), G: pr(G[0], G[1], 0), T: pr(G[0], G[1], h) };
  return { t: 'geo', pts, segs: withLab(['AB', 'TA', 'TB', 'TC', 'BC', hid('AC'), { s: 'TG', dash: true, tone: 'acc' }, hid('AG')], lab), hide: ['A', 'B', 'C'] };
}

/** square pyramids with whole a/2, h, h': [half base, height, slant height] */
const PYR: [number, number, number][] = [];
for (const [x, y, z] of BASE)
  for (const k of [1, 2]) {
    PYR.push([x * k, y * k, z * k]);
    PYR.push([y * k, x * k, z * k]);
  }
/** square pyramids with whole base a, height h and side edge s: h² + a²/2 = s² */
const PYS: [number, number, number][] = [];
for (let a = 2; a <= 20; a += 2)
  for (let h = 1; h <= 30; h++) {
    const s = Math.sqrt(h * h + (a * a) / 2);
    if (isInt(s) && (a * a * h) % 3 === 0) PYS.push([a, h, s]);
  }

const piramit: Lesson = {
  id: 'geo-piramit',
  goal: 'Bu dersten sonra kare piramitte yükseklik, yan yüz yüksekliği ve hacmi bulabilir, kesik piramitte benzerlik oranını kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Mısır\'daki Büyük Piramit\'in tabanı bir karedir, yan yüzleri dört üçgendir. Taşımak için kaç blok taş gerekti? Bu, bir hacim sorusudur.\n\nPiramit, aynı taban ve yükseklikteki prizmanın kaçta kaçıdır? Bu derste göreceksin.',
      viz: { t: 'solid', kind: 'pyramid', labels: { w: 'a', h: 'h' } },
    },
    {
      k: 'explain',
      text: 'Tabanı bir çokgen, yan yüzleri ortak bir tepe noktasında birleşen üçgenler olan cisme **piramit** denir.\n\nTabanı kare ve tepesi karenin merkezinin tam üstünde olan piramide **düzgün kare piramit** denir. Tepeden tabana dik uzaklık **yükseklik** $h$; yan yüz üçgeninin yüksekliği **yan yüz yüksekliği** $h\'$.',
      viz: pyr(4, 4, { lab: { TO: 'h', TM: "h'" }, segs: [{ s: 'TO', dash: true, tone: 'acc' }, { s: 'TM', tone: 'info' }], names: true }),
    },
    {
      k: 'explain',
      text: '$T$ tepe, $O$ taban merkezi, $M$ taban ayrıtının orta noktası olsun. $TOM$ bir dik üçgendir ve $|OM| = \\frac{a}{2}$:\n\n$$h\'^2 = h^2 + \\left(\\frac{a}{2}\\right)^2$$',
      viz: { t: 'geo', pts: { T: [0, 4], O: [0, 0], M: [2, 0] }, polys: [{ p: 'TOM', fill: 'info' }], segs: [{ s: 'TO', label: 'h' }, { s: 'OM', label: 'a/2' }, { s: 'TM', label: "h'" }], rights: ['TOM'] },
      rule: "Düzgün kare piramitte h'² = h² + (a/2)²: h yükseklik, h' yan yüz yüksekliği, a taban ayrıtı.",
    },
    {
      k: 'quiz',
      text: 'Taban ayrıtı $10$, yüksekliği $12$ olan düzgün kare piramidin yan yüz yüksekliği kaçtır?',
      viz: pyr(4, 4.8, { lab: { AB: '10', TO: '12', TM: '?' }, segs: [{ s: 'TO', dash: true, tone: 'acc' }, { s: 'TM', tone: 'info' }, { s: 'OM', dash: true, tone: 'dim' }] }),
      options: ['$12$', '$2\\sqrt{61}$', '$17$', '$13$', '$26$'],
      answer: 3,
      why: '$|OM| = 5$; $h\' = \\sqrt{12^2 + 5^2} = 13$. $2\\sqrt{61}$: $\\frac{a}{2}$ yerine $a$ almak ($\\sqrt{144 + 100}$). $17$: uzunlukları toplamak.',
    },
    {
      k: 'explain',
      text: 'Küpün merkezini sekiz köşeye birleştir: küp $6$ eş piramide ayrılır. Her birinin tabanı bir yüz ($a^2$), yüksekliği $\\frac{a}{2}$.\n\nBir piramit: $\\frac{a^3}{6} = \\frac{1}{3} \\cdot a^2 \\cdot \\frac{a}{2}$. Yani taban alanı çarpı yükseklik bölü $3$. Bu sonuç her piramit için doğrudur.',
      viz: (() => {
        const g = box(4, 4, 4);
        const pts = { ...g.pts, K: pr(2, 2, 2) };
        return { ...g, pts, polys: [{ p: 'EFGH', fill: 'acc' as const }], segs: [...(g.segs ?? []), { s: 'KE', tone: 'acc' as const }, { s: 'KF', tone: 'acc' as const }, { s: 'KG', tone: 'acc' as const }, { s: 'KH', tone: 'acc' as const }], hide: Object.keys(g.pts) } satisfies Geo;
      })(),
      rule: 'Piramidin hacmi = (1/3) · taban alanı · yükseklik.',
    },
    {
      k: 'example',
      text: 'Taban ayrıtı $6$, yan yüz yüksekliği $5$ olan düzgün kare piramidin hacmi ve yüzey alanı kaçtır?',
      viz: pyr(4, 3, { lab: { AB: '6', TM: '5', TO: 'h' }, segs: [{ s: 'TO', dash: true, tone: 'acc' }, { s: 'TM', tone: 'info' }, { s: 'OM', dash: true, tone: 'dim' }] }),
      lines: ['$|OM| = 3$; $h = \\sqrt{5^2 - 3^2} = 4$', 'Hacim: $\\frac{1}{3} \\cdot 6^2 \\cdot 4 = 48$', 'Bir yan yüz: $\\frac{6 \\cdot 5}{2} = 15$; dört yüz $60$', 'Yüzey alanı: $36 + 60 = 96$', 'Dikkat: hacimde $h$, yan yüz alanında $h\'$ kullanılır.'],
    },
    {
      k: 'input',
      text: 'Taban ayrıtı $10$ cm, yan yüz yüksekliği $13$ cm olan düzgün kare piramidin hacmi kaç cm³\'tür?',
      viz: pyr(4, 4.8, { lab: { AB: '10', TM: '13', TO: '?' }, segs: [{ s: 'TO', dash: true, tone: 'acc' }, { s: 'TM', tone: 'info' }, { s: 'OM', dash: true, tone: 'dim' }] }),
      answer: 400,
      unit: 'cm³',
      hints: ['Önce yüksekliği bul: $|OM| = 5$, $h\' = 13$.', '$h = 12$. Şimdi $\\frac{1}{3} \\cdot$ taban alanı $\\cdot h$.'],
      solution: '$h = \\sqrt{169 - 25} = 12$. Hacim $= \\frac{1}{3} \\cdot 100 \\cdot 12 = 400$ cm³.',
    },
    {
      k: 'explain',
      text: 'Dört yüzü de eşkenar üçgen olan piramide **düzgün dörtyüzlü** denir. Tepe, tabanın ağırlık merkezi $G$\'nin üstündedir: $|AG| = \\frac{2}{3} \\cdot \\frac{a\\sqrt{3}}{2} = \\frac{a\\sqrt{3}}{3}$.\n\nPisagor: $h^2 = a^2 - \\frac{a^2}{3}$, yani $h = \\frac{a\\sqrt{6}}{3}$.',
      viz: tetra(4, { AB: 'a', TG: 'h', AG: '' }),
      rule: 'Ayrıtı a olan düzgün dörtyüzlünün yüksekliği a√6/3, hacmi a³√2/12 olur.',
    },
    {
      k: 'explain',
      text: 'Piramidi tabana paralel bir düzlemle kes. Üstte kalan küçük piramit büyüğe benzerdir. Alttaki parçaya **kesik piramit** denir.\n\nYükseklikler oranı $k$ ise taban alanları oranı $k^2$, hacimler oranı $k^3$ olur. Sürgüyle kesim yerini değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'k (küçük / büyük)', min: 0.2, max: 0.8, step: 0.1, value: 0.5 },
        view: (k) => ({ t: 'geo', pts: { T: [0, 6], A: [-3, 0], B: [3, 0], P: [r3(-3 * k), r3(6 - 6 * k)], Q: [r3(3 * k), r3(6 - 6 * k)] }, polys: ['TAB', { p: 'TPQ', fill: 'acc' }, { p: 'PABQ', fill: 'info' }], hide: ['P', 'Q'] }),
        caption: (k) => `Alanlar oranı $k^2 = ${tex(r3(k * k))}$, hacimler oranı $k^3 = ${tex(r3(k * k * k))}$`,
      },
      rule: 'Benzerlik oranı k olan iki cismin alanları oranı k², hacimleri oranı k³ olur.',
    },
    {
      k: 'quiz',
      text: 'Yüksekliği $9$ olan bir piramit, tepeden $3$ birim uzaklıkta tabana paralel bir düzlemle kesiliyor. Küçük piramidin hacmi $4$ ise kesik piramidin hacmi kaçtır?',
      viz: { t: 'geo', pts: { T: [0, 9], A: [-4.5, 0], B: [4.5, 0], P: [-1.5, 6], Q: [1.5, 6], O: [0, 0], K: [0, 6] }, polys: ['TAB', { p: 'TPQ', fill: 'acc' }], segs: ['PQ', { s: 'TK', label: '3', dash: true }, { s: 'KO', label: '6', dash: true }], hide: ['O', 'K', 'P', 'Q'] },
      options: ['$108$', '$32$', '$104$', '$12$', '$36$'],
      answer: 2,
      why: '$k = \\frac{3}{9} = \\frac{1}{3}$; büyük hacim $4 \\cdot 27 = 108$. Kesik: $108 - 4 = 104$. $108$: çıkarmayı unutmak. $32$: $k^2$ kullanmak ($4 \\cdot 9 - 4$). $12$: $k$ kullanmak.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1850 dolayı',
      who: 'Moskova papirüsü, Mısır',
      text: 'Moskova papirüsündeki bir problemde kesik bir kare piramidin hacmi hesaplanır: alt taban $4$, üst taban $2$, yükseklik $6$. Sonuç doğrudur: $56$.\n\nPiramidin hacminin prizmanın üçte biri olduğunu Yunanlılar ispatladı.',
      viz: { t: 'formula', tex: 'V = \\frac{h}{3}\\left(a^2 + ab + b^2\\right) = \\frac{6}{3}(16 + 8 + 4) = 56', note: 'Kesik kare piramit: alt taban a, üst taban b' },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Büyük Piramit\'in taban ayrıtı yaklaşık $230$ m, ilk yüksekliği yaklaşık $146$ m idi.\n- Kum ya da tahıl yığınlarının hacmi piramit ve koni formülleriyle tahmin edilir.\n- Kırma çatının tepe bölümü bir piramittir; çatı arası hacmi böyle hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: "- $h'^2 = h^2 + (\\frac{a}{2})^2$.\n- Hacim $= \\frac{1}{3} \\cdot$ taban alanı $\\cdot h$.\n- Düzgün dörtyüzlü: $h = \\frac{a\\sqrt{6}}{3}$.\n- Benzerlik oranı $k$: alan $k^2$, hacim $k^3$.\n\nKarıştırma: hacimde $h$, yan yüz alanında $h'$ kullanılır.",
    },
  ],
  gens: [
    // h, h' and the base
    (r, lv) => {
      const [x, h, s] = r.pick(PYR);
      const a = 2 * x;
      const draw = (lab: Lab) => pyr(4, 4 * (h / a) * 1.2 > 9 ? 9 : Math.max(2, 4 * (h / a) * 1.2), { lab, segs: [{ s: 'TO', dash: true, tone: 'acc' }, { s: 'TM', tone: 'info' }, { s: 'OM', dash: true, tone: 'dim' }] });
      if (lv === 1) {
        const askS = r.bool();
        return numQ({
          text: askS ? `Taban ayrıtı $${a}$, yüksekliği $${h}$ olan düzgün kare piramidin yan yüz yüksekliği kaçtır?` : `Taban ayrıtı $${a}$, yan yüz yüksekliği $${s}$ olan düzgün kare piramidin yüksekliği kaçtır?`,
          viz: draw(askS ? { AB: `${a}`, TO: `${h}`, TM: '?' } : { AB: `${a}`, TM: `${s}`, TO: '?' }),
          ans: askS ? s : h,
          wrong: askS ? [h + x, Math.round(Math.sqrt(h * h + a * a)), h + a, s + 1] : [s - x, Math.round(Math.sqrt(Math.max(1, s * s - a * a))), s - a, h + 1],
          sol: [`$|OM| = \\frac{${a}}{2} = ${x}$`, askS ? `$h' = \\sqrt{${h}^2 + ${x}^2} = ${s}$` : `$h = \\sqrt{${s}^2 - ${x}^2} = ${h}$`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: `Taban ayrıtı $${a}$, yan yüz yüksekliği $${s}$ olan düzgün kare piramidin hacmi kaçtır?`,
          viz: draw({ AB: `${a}`, TM: `${s}` }),
          ans: (a * a * h) / 3,
          wrong: [a * a * h, (a * a * s) / 3, (a * a * h) / 2, (a * a * h) / 6].filter(isInt),
          sol: [`$|OM| = ${x}$; $h = \\sqrt{${s}^2 - ${x}^2} = ${h}$`, `Hacim: $\\frac{1}{3} \\cdot ${a}^2 \\cdot ${h} = ${tex((a * a * h) / 3)}$`],
        });
      }
      if (r.bool()) {
        return numQ({
          text: `Taban ayrıtı $${a}$, yüksekliği $${h}$ olan düzgün kare piramidin yüzey alanı kaçtır?`,
          viz: draw({ AB: `${a}`, TO: `${h}` }),
          ans: a * a + 2 * a * s,
          wrong: [a * a + 2 * a * h, 2 * a * s, a * a + 4 * a * s, a * a + a * s],
          sol: [`Yan yüz yüksekliği: $\\sqrt{${h}^2 + ${x}^2} = ${s}$`, `Dört yan yüz: $4 \\cdot \\frac{${a} \\cdot ${s}}{2} = ${2 * a * s}$`, `Taban: $${a * a}$; toplam $${a * a + 2 * a * s}$`],
        });
      }
      const [b, hh, e] = r.pick(PYS);
      return numQ({
        text: `Taban ayrıtı $${b}$, yan ayrıtı $${e}$ olan düzgün kare piramidin hacmi kaçtır?`,
        viz: pyr(4, Math.min(8, Math.max(2.5, (4 * hh) / b)), { lab: { AB: `${b}`, TC: `${e}`, TO: '?' }, segs: [{ s: 'TO', dash: true, tone: 'acc' }, { s: 'OC', dash: true, tone: 'dim' }] }),
        ans: (b * b * hh) / 3,
        wrong: [b * b * hh, (b * b * e) / 3, (b * b * hh) / 2, (b * b * Math.round(Math.sqrt(Math.max(1, e * e - (b * b) / 4)))) / 3].filter(isInt),
        sol: [`Taban köşegeninin yarısı: $|OC| = \\frac{${b}\\sqrt{2}}{2}$, yani $|OC|^2 = ${(b * b) / 2}$`, `$TOC$ dik üçgeni: $h^2 = ${e * e} - ${(b * b) / 2} = ${hh * hh}$, $h = ${hh}$`, `Hacim: $\\frac{1}{3} \\cdot ${b * b} \\cdot ${hh} = ${(b * b * hh) / 3}$`],
      });
    },
    // volumes: rectangular base, tetrahedron, volume → lateral area
    (r, lv) => {
      if (lv === 1) {
        let a: number;
        let b: number;
        let h: number;
        do [a, b, h] = [r.int(3, 12), r.int(3, 12), r.int(3, 15)];
        while ((a * b * h) % 3 !== 0 || a === b);
        return numQ({
          text: `Tabanı $${a} \\times ${b}$ cm\'lik dikdörtgen, yüksekliği $${h}$ cm olan piramidin hacmi kaç cm³\'tür?`.replace('\\times', '\\cdot'),
          viz: { t: 'solid', kind: 'pyramid', labels: { w: `${a}`, d: `${b}`, h: `${h}` } },
          ans: (a * b * h) / 3,
          wrong: [a * b * h, (a * b * h) / 2, (a * b * h) / 6, (a * b + h) * 2].filter(isInt),
          sol: ['Hacim $= \\frac{1}{3} \\cdot$ taban alanı $\\cdot$ yükseklik', `$\\frac{1}{3} \\cdot ${a} \\cdot ${b} \\cdot ${h} = ${(a * b * h) / 3}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(1, 6);
        const a = 3 * k;
        return rootQ({
          text: `Ayrıtı $${a}$ birim olan düzgün dörtyüzlünün yüksekliği kaç birimdir?`,
          viz: tetra(4, { AB: `${a}`, TG: '?' }),
          ans: [k, 6],
          wrong: [
            [k, 3],
            [3 * k, 2],
            [k, 2],
            [2 * k, 6],
          ],
          sol: [`$G$ ağırlık merkezi: $|AG| = \\frac{2}{3} \\cdot \\frac{${a}\\sqrt{3}}{2} = ${rt(k, 3)}$`, `$h^2 = ${a}^2 - (${rt(k, 3)})^2 = ${a * a} - ${3 * k * k} = ${6 * k * k}$`, `$h = ${rt(k, 6)}$`],
        });
      }
      const [x, h, s] = r.pick(PYR.filter(([x2, h2]) => (4 * x2 * x2 * h2) % 3 === 0));
      const a = 2 * x;
      const V = (a * a * h) / 3;
      return numQ({
        text: `Düzgün kare piramidin hacmi $${V}$, yüksekliği $${h}$ birimdir. Piramidin yanal alanı (dört yan yüzün alanları toplamı) kaçtır?`,
        viz: pyr(4, 4, { lab: { TO: `${h}` }, segs: [{ s: 'TO', dash: true, tone: 'acc' }, { s: 'TM', tone: 'info' }] }),
        ans: 2 * a * s,
        wrong: [a * s, 2 * a * h, a * a + 2 * a * s, 4 * a * s],
        sol: [`$\\frac{1}{3} \\cdot a^2 \\cdot ${h} = ${V}$, yani $a^2 = ${a * a}$ ve $a = ${a}$`, `Yan yüz yüksekliği: $\\sqrt{${h}^2 + ${x}^2} = ${s}$`, `Yanal alan: $4 \\cdot \\frac{${a} \\cdot ${s}}{2} = ${2 * a * s}$`],
      });
    },
    // similar pyramids
    (r, lv) => {
      const n = r.int(2, 4);
      const t = r.int(1, 4);
      const H = n * t * r.int(1, 2);
      const cut = H / n;
      const draw = (lab: [string, string]) => ({ t: 'geo' as const, pts: { T: [0, 6] as P, A: [-3, 0] as P, B: [3, 0] as P, P: [r3(-3 / n), r3(6 - 6 / n)] as P, Q: [r3(3 / n), r3(6 - 6 / n)] as P, O: [0, 0] as P, K: [0, r3(6 - 6 / n)] as P }, polys: ['TAB', { p: 'TPQ', fill: 'acc' as const }], segs: ['PQ', { s: 'TK', label: lab[0], dash: true }, { s: 'KO', label: lab[1], dash: true }], hide: ['O', 'K', 'P', 'Q'] });
      if (lv === 1) {
        const v = r.int(1, 6);
        return numQ({
          text: `Yüksekliği $${H}$ olan bir piramit, tepeden $${cut}$ birim uzaklıkta tabana paralel bir düzlemle kesiliyor. Tepedeki küçük piramidin hacmi $${v}$ ise büyük piramidin hacmi kaçtır?`,
          viz: draw([`${cut}`, `${H - cut}`]),
          ans: v * n ** 3,
          wrong: [v * n * n, v * n, v * n ** 3 - v, v * 3 * n],
          sol: [`Benzerlik oranı: $k = \\frac{${cut}}{${H}} = \\frac{1}{${n}}$`, `Hacimler oranı $k^3 = \\frac{1}{${n ** 3}}$`, `Büyük hacim: $${v} \\cdot ${n ** 3} = ${v * n ** 3}$`],
        });
      }
      if (lv === 2) {
        const V = n ** 3 * r.int(1, 5);
        return numQ({
          text: `Hacmi $${V}$ olan bir piramit, yüksekliğinin tepeden $\\frac{1}{${n}}$\'i kadar aşağıdan tabana paralel bir düzlemle kesiliyor. Kesik piramidin hacmi kaçtır?`,
          viz: draw(['', '']),
          ans: V - V / n ** 3,
          wrong: [V - V / (n * n), V / n ** 3, V - V / n, V],
          sol: [`Küçük piramit büyüğe benzer; oran $k = \\frac{1}{${n}}$`, `Küçük hacim: $${V} \\cdot \\frac{1}{${n ** 3}} = ${V / n ** 3}$`, `Kesik: $${V} - ${V / n ** 3} = ${V - V / n ** 3}$`],
        });
      }
      return numQ({
        text: `Yüksekliği $${H}$ cm olan bir piramit, tabana paralel bir düzlemle kesiliyor. Tepedeki küçük piramidin hacmi, kesik piramidin hacminin $\\frac{1}{${n ** 3 - 1}}$\'i kadardır. Kesit düzleminin tabana uzaklığı kaç cm\'dir?`,
        viz: draw(['', '?']),
        ans: H - cut,
        wrong: [cut, H / (n * n) > 0 && isInt(H - H / (n * n)) ? H - H / (n * n) : H - 1, H / 2, H - H / (n ** 3 - 1) > 0 && isInt(H - H / (n ** 3 - 1)) ? H - H / (n ** 3 - 1) : H + 1],
        unit: 'cm',
        sol: [`Küçük : kesik $= 1 : ${n ** 3 - 1}$, yani küçük : büyük $= 1 : ${n ** 3}$`, `$k^3 = \\frac{1}{${n ** 3}}$, $k = \\frac{1}{${n}}$`, `Küçük piramidin yüksekliği: $\\frac{${H}}{${n}} = ${cut}$`, `Tabana uzaklık: $${H} - ${cut} = ${H - cut}$ cm`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Silindir ve koni
/** a rectangle turned around an axis: the axis is the line x = 0, the rectangle is from x = d to x = d + b, height a */
function spin(a: number, b: number, d: number, la: string, lb: string): Geo {
  const pts: Record<string, P> = { K: [d, 0], L: [d + b, 0], M: [d + b, a], N: [d, a], K1: [-d, 0], L1: [-d - b, 0], M1: [-d - b, a], N1: [-d, a], X: [0, -0.8], Y: [0, a + 0.8] };
  return {
    t: 'geo',
    pts,
    polys: [{ p: 'KLMN', fill: 'info' }, { p: 'K1L1M1N1', dash: true }],
    segs: [{ s: 'XY', dash: true, tone: 'acc' }, { s: 'LM', label: la }, { s: 'NM', label: lb }],
    hide: Object.keys(pts),
  };
}
/** a right triangle turned around its leg on the axis x = 0: leg a on the axis, leg b across */
function spinTri(a: number, b: number, la: string, lb: string): Geo {
  const pts: Record<string, P> = { O: [0, 0], B: [b, 0], T: [0, a], B1: [-b, 0], X: [0, -0.8], Y: [0, a + 0.8] };
  return { t: 'geo', pts, polys: [{ p: 'OBT', fill: 'info' }, { p: 'OB1T', dash: true }], segs: [{ s: 'XY', dash: true, tone: 'acc' }, { s: 'OT', label: la }, { s: 'OB', label: lb }], rights: ['TOB'], hide: Object.keys(pts) };
}
/** the net of a cone: a sector with radius l and angle al */
const coneNet = (l: number, al: number, lab = 'ℓ'): Geo => ({
  t: 'geo',
  pts: { O: [0, 0], A: pol(l, 90 - al / 2), B: pol(l, 90 + al / 2) },
  polys: [],
  segs: [{ s: 'OA', label: lab }, 'OB'],
  arcs: [{ c: 'O', from: 'A', to: 'B', tone: 'acc' }],
  angles: [{ a: 'AOB', label: `${tex(al)}°`, reflex: al > 180 }],
  hide: ['A', 'B'],
});

const silindir: Lesson = {
  id: 'geo-silindir-koni',
  goal: 'Bu dersten sonra silindirin ve koninin alanını ve hacmini, koni açınımının merkez açısını ve dönel cisimlerin hacmini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir konserve kutusunun etiketini kesip açarsan bir dikdörtgen olur. Dondurma külahını açarsan bir daire dilimi çıkar.\n\nBu iki açınım, silindirin ve koninin alan formüllerinin kaynağıdır.',
      viz: { t: 'geo', pts: { K: [0, 0], L: [4, 0], M: [4, 2.6], N: [0, 2.6], O: [7.5, -0.6], A: pol(3.6, 55, [7.5, -0.6]), B: pol(3.6, 125, [7.5, -0.6]) }, polys: [{ p: 'KLMN', fill: 'info' }], segs: ['OA', 'OB'], arcs: [{ c: 'O', from: 'A', to: 'B', tone: 'acc' }], hide: ['K', 'L', 'M', 'N', 'O', 'A', 'B'] },
    },
    {
      k: 'explain',
      text: 'Tabanları eş ve paralel iki daire olan cisme **dik silindir** denir. Yan yüzü aç: eni taban çevresi $2\\pi r$, boyu $h$ olan bir dikdörtgen çıkar.\n\nYanal alan $2\\pi r h$. İki tabanı ekle: yüzey alanı $2\\pi r^2 + 2\\pi r h$.',
      viz: { t: 'geo', pts: { K: [0, 0], L: [6.283, 0], M: [6.283, 3], N: [0, 3], O: [1.5, 4], Q: [4.8, -1] }, polys: [{ p: 'KLMN', fill: 'info' }], circles: [{ c: 'O', r: 1, fill: 'acc' }, { c: 'Q', r: 1, fill: 'acc' }], segs: [{ s: 'KL', label: '2πr' }, { s: 'LM', label: 'h' }], hide: ['K', 'L', 'M', 'N', 'O', 'Q'] },
      rule: 'Silindirin yüzey alanı = 2πr² + 2πrh (iki taban ve yan yüz).',
    },
    {
      k: 'explain',
      text: 'Silindir, tabanı daire olan bir prizma gibidir: aynı daireyi üst üste dizersin.\n\nPrizmadaki kural burada da geçerli: hacim = taban alanı · yükseklik $= \\pi r^2 h$.',
      viz: { t: 'solid', kind: 'cylinder', labels: { r: 'r', h: 'h' } },
      rule: 'Silindirin hacmi πr²h olur.',
    },
    {
      k: 'quiz',
      text: 'Taban yarıçapı $3$ cm, yüksekliği $5$ cm olan dik silindirin hacmi kaç cm³\'tür?',
      viz: { t: 'solid', kind: 'cylinder', labels: { r: '3', h: '5' } },
      options: ['$15\\pi$', '$45\\pi$', '$30\\pi$', '$75\\pi$', '$48\\pi$'],
      answer: 1,
      why: '$\\pi \\cdot 3^2 \\cdot 5 = 45\\pi$. $15\\pi$: yarıçapın karesini almamak. $30\\pi$: yanal alan ($2\\pi r h$). $75\\pi$: $r$ ile $h$\'yi karıştırmak. $48\\pi$: yüzey alanı.',
    },
    {
      k: 'explain',
      text: 'Bir düzlem şekli bir doğru çevresinde döndürünce oluşan cisme **dönel cisim** denir. Dik üçgeni bir dik kenarı çevresinde döndür: **dik koni** oluşur.\n\nEksendeki kenar yükseklik $h$, öbür dik kenar yarıçap $r$, hipotenüs **ana doğru** $\\ell$: $\\ell^2 = r^2 + h^2$.',
      viz: spinTri(4, 3, 'h', 'r'),
      rule: 'Dik konide ana doğru ℓ, yükseklik h ve yarıçap r için ℓ² = r² + h² olur.',
    },
    {
      k: 'explain',
      text: 'Yan yüzü ana doğru boyunca kesip aç: yarıçapı $\\ell$ olan bir daire dilimi çıkar. Yayının uzunluğu taban çevresi $2\\pi r$\'dir.\n\nDilim, tam dairenin $\\frac{r}{\\ell}$\'si: yanal alan $\\pi\\ell^2 \\cdot \\frac{r}{\\ell} = \\pi r \\ell$, merkez açı $360^\\circ \\cdot \\frac{r}{\\ell}$.',
      viz: {
        t: 'dyn',
        param: { label: 'r (ℓ = 5)', min: 1, max: 4.5, step: 0.5, value: 3 },
        view: (rr) => coneNet(5, 72 * rr, '5'),
        caption: (rr) => `$r = ${tex(rr)}$: merkez açı $360^\\circ \\cdot \\frac{${tex(rr)}}{5} = ${tex(72 * rr)}^\\circ$, yanal alan $\\pi \\cdot ${tex(rr)} \\cdot 5 = ${tex(5 * rr)}\\pi$`,
      },
      rule: 'Koninin yanal alanı πrℓ; açınımının merkez açısı 360° · r/ℓ olur.',
    },
    {
      k: 'input',
      text: 'Taban yarıçapı $6$ cm, yüksekliği $8$ cm olan dik koninin yan yüzü açılıyor. Oluşan daire diliminin merkez açısı kaç derecedir?',
      viz: { t: 'solid', kind: 'cone', labels: { r: '6', h: '8', s: 'ℓ' } },
      answer: 216,
      unit: '°',
      hints: ['Önce ana doğru: $\\ell = \\sqrt{6^2 + 8^2}$.', '$\\ell = 10$. Merkez açı $360^\\circ \\cdot \\frac{r}{\\ell}$.'],
      solution: '$\\ell = 10$. Merkez açı $= 360^\\circ \\cdot \\frac{6}{10} = 216^\\circ$.',
    },
    {
      k: 'explain',
      text: 'Koni, piramit gibi tepeye doğru daralır. Aynı taban ve yükseklikteki silindirin $\\frac{1}{3}$\'üdür: üç koni dolusu su silindiri tam doldurur.\n\n$$V = \\frac{1}{3}\\pi r^2 h$$',
      viz: { t: 'geo', pts: { K: [-3, 0], L: [3, 0], M: [3, 5], N: [-3, 5], T: [0, 5], O: [0, 0] }, polys: [{ p: 'KLMN', dash: true }, { p: 'KLT', fill: 'info' }], segs: [{ s: 'OT', dash: true, label: 'h' }, { s: 'OL', label: 'r' }], hide: ['K', 'L', 'M', 'N', 'T', 'O'] },
      rule: 'Koninin hacmi (1/3)πr²h olur.',
    },
    {
      k: 'example',
      text: 'Taban yarıçapı $5$, ana doğrusu $13$ olan dik koninin hacmi ve yüzey alanı kaçtır?',
      viz: { t: 'solid', kind: 'cone', labels: { r: '5', h: 'h', s: '13' } },
      lines: ['Yükseklik: $h = \\sqrt{13^2 - 5^2} = 12$', 'Hacim: $\\frac{1}{3}\\pi \\cdot 25 \\cdot 12 = 100\\pi$', 'Yanal alan: $\\pi \\cdot 5 \\cdot 13 = 65\\pi$', 'Taban: $\\pi \\cdot 5^2 = 25\\pi$', 'Yüzey alanı: $25\\pi + 65\\pi = 90\\pi$'],
    },
    {
      k: 'quiz',
      text: 'Kenarları $3$ cm ve $5$ cm olan bir dikdörtgen, $3$ cm\'lik kenarı çevresinde $360^\\circ$ döndürülüyor. Oluşan cismin hacmi kaç cm³\'tür?',
      viz: spin(3, 5, 0.001, '3', '5'),
      options: ['$45\\pi$', '$75\\pi$', '$15\\pi$', '$150\\pi$', '$25\\pi$'],
      answer: 1,
      why: 'Eksendeki $3$ cm yükseklik, $5$ cm yarıçap olur: $\\pi \\cdot 5^2 \\cdot 3 = 75\\pi$. $45\\pi$: yarıçap ile yüksekliği karıştırmak. $25\\pi$: koni sanıp $\\frac{1}{3}$ ile çarpmak.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 4. yüzyıl',
      who: 'Knidoslu Eudoxus',
      text: 'Koninin hacminin aynı taban ve yükseklikteki silindirin üçte biri olduğunu ilk ispatlayan Eudoxus\'tur. Arşimet bu ispatı ona atfeder.\n\nEudoxus, şekli giderek küçülen parçalarla doldurup hatayı istediği kadar küçülterek ispat yaptı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Konserve kutusu için gereken teneke $2\\pi r^2 + 2\\pi r h$ ile hesaplanır.\n- Dondurma külahının kâğıt kalıbı bir daire dilimidir; açısı $360^\\circ \\cdot \\frac{r}{\\ell}$.\n- Silindir biçimli su deposunun kaç litre aldığı $\\pi r^2 h$ ile bulunur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Silindir: alan $2\\pi r^2 + 2\\pi r h$, hacim $\\pi r^2 h$.\n- Koni: $\\ell^2 = r^2 + h^2$, yanal alan $\\pi r \\ell$, hacim $\\frac{1}{3}\\pi r^2 h$.\n- Açınımın merkez açısı $360^\\circ \\cdot \\frac{r}{\\ell}$.\n\nKarıştırma: yanal alanda ana doğru $\\ell$, hacimde yükseklik $h$ kullanılır.',
    },
  ],
  gens: [
    // cylinder
    (r, lv) => {
      const rr = r.int(2, 9);
      const h = r.int(2, 12);
      if (lv === 1)
        return piQ({
          text: `Taban yarıçapı $${rr}$ cm, yüksekliği $${h}$ cm olan dik silindirin hacmi kaç cm³\'tür?`,
          viz: { t: 'solid', kind: 'cylinder', labels: { r: `${rr}`, h: `${h}` } },
          ans: rr * rr * h,
          wrong: [2 * rr * h, rr * h, rr * h * h, (rr * rr * h) / 3, 2 * rr * rr * h],
          sol: ['Hacim $= \\pi r^2 h$', `$\\pi \\cdot ${rr}^2 \\cdot ${h} = ${pi(rr * rr * h)}$`],
        });
      if (lv === 2)
        return piQ({
          text: `Taban yarıçapı $${rr}$ cm, yüksekliği $${h}$ cm olan dik silindirin yüzey alanı kaç cm²\'dir?`,
          viz: { t: 'solid', kind: 'cylinder', labels: { r: `${rr}`, h: `${h}` } },
          ans: 2 * rr * rr + 2 * rr * h,
          wrong: [rr * rr + 2 * rr * h, 2 * rr * h, rr * rr * h, 2 * rr * rr + rr * h],
          sol: [`İki taban: $2\\pi \\cdot ${rr}^2 = ${pi(2 * rr * rr)}$`, `Yan yüz: $2\\pi \\cdot ${rr} \\cdot ${h} = ${pi(2 * rr * h)}$`, `Toplam: $${pi(2 * rr * rr + 2 * rr * h)}$`],
        });
      const L = 2 * rr * h;
      const V = rr * rr * h;
      return numQ({
        text: `Bir dik silindirin yanal alanı $${pi(L)}$ cm², hacmi $${pi(V)}$ cm³\'tür. Taban yarıçapı kaç cm\'dir?`,
        viz: { t: 'solid', kind: 'cylinder', labels: { r: '?', h: 'h' } },
        ans: rr,
        wrong: [V / L, h, 2 * rr, rr + 1].filter((v) => isInt(v) && v > 0),
        unit: 'cm',
        sol: [`$\\frac{\\pi r^2 h}{2\\pi r h} = \\frac{r}{2}$`, `$\\frac{r}{2} = \\frac{${V}}{${L}}$`, `$r = ${rr}$ cm`],
      });
    },
    // cone
    (r, lv) => {
      const [l1, l2, hy] = r.pick([
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [9, 12, 15],
      ]);
      const sw = r.bool();
      const [rr, h, l] = sw ? [l2, l1, hy] : [l1, l2, hy];
      if (lv === 1) {
        const askV = (rr * rr * h) % 3 === 0 && r.bool();
        if (askV)
          return piQ({
            text: `Taban yarıçapı $${rr}$, yüksekliği $${h}$ olan dik koninin hacmi kaçtır?`,
            viz: { t: 'solid', kind: 'cone', labels: { r: `${rr}`, h: `${h}` } },
            ans: (rr * rr * h) / 3,
            wrong: [rr * rr * h, (rr * h * h) / 3, rr * l, (rr * rr * l) / 3],
            sol: ['Hacim $= \\frac{1}{3}\\pi r^2 h$', `$\\frac{1}{3}\\pi \\cdot ${rr * rr} \\cdot ${h} = ${pi((rr * rr * h) / 3)}$`],
          });
        return numQ({
          text: `Taban yarıçapı $${rr}$, yüksekliği $${h}$ olan dik koninin ana doğrusu kaç birimdir?`,
          viz: { t: 'solid', kind: 'cone', labels: { r: `${rr}`, h: `${h}`, s: '?' } },
          ans: l,
          wrong: [rr + h, l + 1, Math.abs(h - rr) + l, 2 * l],
          sol: [`$\\ell^2 = r^2 + h^2 = ${rr * rr} + ${h * h} = ${l * l}$`, `$\\ell = ${l}$`],
        });
      }
      if (lv === 2)
        return piQ({
          text: `Taban yarıçapı $${rr}$, yüksekliği $${h}$ olan dik koninin yüzey alanı kaçtır?`,
          viz: { t: 'solid', kind: 'cone', labels: { r: `${rr}`, h: `${h}` } },
          ans: rr * rr + rr * l,
          wrong: [rr * l, rr * rr + rr * h, 2 * rr * rr + rr * l, rr * rr + 2 * rr * l],
          sol: [`Ana doğru: $\\sqrt{${rr * rr} + ${h * h}} = ${l}$`, `Yanal alan: $\\pi \\cdot ${rr} \\cdot ${l} = ${pi(rr * l)}$; taban $${pi(rr * rr)}$`, `Toplam: $${pi(rr * rr + rr * l)}$`],
        });
      const k = r.int(1, 3);
      const [cr, ch] = r.bool() ? [3 * k, 4 * k] : [4 * k, 3 * k];
      const cl = 5 * k;
      const al = (360 * cr) / cl;
      return piQ({
        text: `Bir dik koninin yan yüzünün açınımı, yarıçapı $${cl}$ cm ve merkez açısı $${al}^\\circ$ olan bir daire dilimidir. Koninin hacmi kaç cm³\'tür?`,
        viz: coneNet(5, al, `${cl}`),
        ans: (cr * cr * ch) / 3,
        wrong: [cr * cr * ch, (cr * cr * cl) / 3, (ch * ch * cr) / 3, cr * cl],
        sol: [`$360 \\cdot \\frac{r}{${cl}} = ${al}$, yani $r = ${cr}$`, `$h = \\sqrt{${cl}^2 - ${cr}^2} = ${ch}$`, `Hacim: $\\frac{1}{3}\\pi \\cdot ${cr * cr} \\cdot ${ch} = ${pi((cr * cr * ch) / 3)}$`],
      });
    },
    // solids of revolution
    (r, lv) => {
      if (lv === 1) {
        let a: number;
        let b: number;
        do [a, b] = [r.int(2, 9), r.int(2, 9)];
        while (a === b);
        return piQ({
          text: `Kenarları $${a}$ cm ve $${b}$ cm olan bir dikdörtgen, $${a}$ cm\'lik kenarı çevresinde $360^\\circ$ döndürülüyor. Oluşan cismin hacmi kaç cm³\'tür?`,
          viz: spin(a, b, 0.001, `${a}`, `${b}`),
          ans: b * b * a,
          wrong: [a * a * b, a * b, 2 * a * b, (b * b * a) / 3],
          sol: [`Eksendeki kenar yükseklik: $h = ${a}$; öbür kenar yarıçap: $r = ${b}$`, `Silindir: $\\pi \\cdot ${b}^2 \\cdot ${a} = ${pi(b * b * a)}$`],
        });
      }
      if (lv === 2) {
        let a: number;
        let b: number;
        do [a, b] = [r.int(2, 9), r.int(2, 9)];
        while (a === b || (a * b * b) % 3 !== 0);
        return piQ({
          text: `Dik kenarları $${a}$ cm ve $${b}$ cm olan bir dik üçgen, $${a}$ cm\'lik dik kenarı çevresinde $360^\\circ$ döndürülüyor. Oluşan cismin hacmi kaç cm³\'tür?`,
          viz: spinTri(a, b, `${a}`, `${b}`),
          ans: (b * b * a) / 3,
          wrong: [(a * a * b) / 3, b * b * a, a * b, (a * b) / 3],
          sol: [`Bir koni oluşur: $h = ${a}$, $r = ${b}$`, `Hacim: $\\frac{1}{3}\\pi \\cdot ${b}^2 \\cdot ${a} = ${pi((b * b * a) / 3)}$`],
        });
      }
      const a = r.int(2, 8);
      const b = r.int(1, 5);
      const d = r.int(1, 4);
      return piQ({
        text: `Kenarları $${a}$ cm ve $${b}$ cm olan bir dikdörtgen, $${a}$ cm\'lik kenarına paralel ve ondan $${d}$ cm uzaktaki bir eksen çevresinde $360^\\circ$ döndürülüyor (eksen dikdörtgenin dışında). Oluşan cismin hacmi kaç cm³\'tür?`,
        viz: spin(a, b, d, `${a}`, `${b}`),
        ans: ((d + b) * (d + b) - d * d) * a,
        wrong: [(d + b) * (d + b) * a, b * b * a, (d + b) * (d + b) * a + d * d * a, b * a * 2 * d],
        sol: [`Dış yarıçap $${d} + ${b} = ${d + b}$, iç yarıçap $${d}$, yükseklik $${a}$`, `Büyük silindir: $\\pi \\cdot ${(d + b) * (d + b)} \\cdot ${a} = ${pi((d + b) * (d + b) * a)}$`, `İçteki boşluk: $\\pi \\cdot ${d * d} \\cdot ${a} = ${pi(d * d * a)}$`, `Hacim: $${pi(((d + b) * (d + b) - d * d) * a)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Küre
const kure: Lesson = {
  id: 'geo-kure',
  goal: 'Bu dersten sonra kürenin yüzey alanını ve hacmini, küre kesitinin yarıçapını bulabilir ve küp ile küre ilişkisini kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir basketbol topu için ne kadar kauçuk gerekir? İçine ne kadar hava sığar?\n\nKürenin alanı ve hacmi yalnız yarıçapına bağlıdır. Bu derste iki formülün nereden geldiğini göreceksin.',
      viz: { t: 'solid', kind: 'sphere', labels: { r: 'r' } },
    },
    {
      k: 'explain',
      text: 'Uzayda bir $O$ noktasına uzaklığı $r$ olan bütün noktalar **küre** yüzeyini oluşturur. $O$ merkez, $r$ yarıçaptır.\n\nKüre de bir dönel cisimdir: bir yarım daireyi çapı çevresinde döndürünce oluşur.',
      viz: { t: 'geo', pts: { O: [0, 0], A: [0, -3], B: [0, 3], R: [3, 0], X: [0, -3.8], Y: [0, 3.8] }, arcs: [{ c: 'O', from: 'A', to: 'B', tone: 'info' }], segs: [{ s: 'XY', dash: true, tone: 'acc' }, { s: 'OR', label: 'r' }], hide: ['A', 'B', 'R', 'X', 'Y'] },
    },
    {
      k: 'explain',
      text: 'Küreyi bir düzlemle kes: kesit her zaman bir **dairedir**. Merkezden düzleme uzaklık $d$ ise kesit yarıçapı $\\rho$ (ro): $\\rho^2 = r^2 - d^2$.\n\nDüzlem merkezden geçerse kesit en büyük olur: **büyük daire**. Sürgüyü kaydır.',
      viz: {
        t: 'dyn',
        param: { label: 'd (r = 5)', min: 0.5, max: 4.5, step: 0.5, value: 3 },
        view: (d) => {
          const rho = Math.sqrt(25 - d * d);
          return { t: 'geo', pts: { O: [0, 0], H: [0, d], L: [r3(rho), d], K: [r3(-rho), d] }, circles: [{ c: 'O', r: 5 }], segs: [{ s: 'KL', tone: 'acc' }, { s: 'OH', dash: true, label: 'd' }, { s: 'OL', label: '5' }, { s: 'HL', label: 'ρ' }], rights: ['OHL'], hide: ['K', 'L', 'H'] };
        },
        caption: (d) => `$\\rho = \\sqrt{25 - ${tex(d * d)}} \\approx ${tex(Math.round(Math.sqrt(25 - d * d) * 100) / 100)}$`,
      },
      rule: 'Küre merkezinden d uzaklıktaki düzlemin kesiti bir dairedir; yarıçapı √(r² − d²) olur.',
    },
    {
      k: 'quiz',
      text: 'Yarıçapı $13$ cm olan bir küre, merkezden $5$ cm uzaklıktaki bir düzlemle kesiliyor. Kesitin alanı kaç cm²\'dir?',
      viz: { t: 'geo', pts: { O: [0, 0], H: [0, 5], L: [12, 5], K: [-12, 5] }, circles: [{ c: 'O', r: 13 }], segs: [{ s: 'KL', tone: 'acc' }, { s: 'OH', dash: true, label: '5' }, { s: 'OL', label: '13' }, { s: 'HL', label: '?' }], rights: ['OHL'], hide: ['K', 'L', 'H'] },
      options: ['$12\\pi$', '$169\\pi$', '$144\\pi$', '$24\\pi$', '$64\\pi$'],
      answer: 2,
      why: '$\\rho = \\sqrt{169 - 25} = 12$; alan $\\pi \\cdot 12^2 = 144\\pi$. $12\\pi$: karesini almamak. $24\\pi$: çevreyi bulmak. $169\\pi$: büyük daire.',
    },
    {
      k: 'explain',
      text: 'Arşimet şunu gösterdi: küreyi tam saran silindirin (yarıçap $r$, yükseklik $2r$) yan yüzü ile küre yüzeyi eşit alanlıdır.\n\nYan yüz: $2\\pi r \\cdot 2r = 4\\pi r^2$. Yani küre yüzeyi, büyük dairenin $4$ katıdır.',
      viz: { t: 'geo', pts: { O: [0, 0], A: [-3, -3], B: [3, -3], C: [3, 3], D: [-3, 3], R: [3, 0] }, polys: [{ p: 'ABCD', dash: true }], circles: [{ c: 'O', r: 3, fill: 'info' }], segs: [{ s: 'OR', label: 'r' }, { s: 'BC', label: '2r' }], hide: ['A', 'B', 'C', 'D', 'R'] },
      rule: 'Kürenin yüzey alanı 4πr² olur.',
    },
    {
      k: 'explain',
      text: 'Yüzeyi çok küçük parçalara böl; her parçayı merkeze birleştir. Her biri yüksekliği $r$ olan ince bir piramide benzer.\n\nTabanların toplamı yüzey alanıdır: $V = \\frac{1}{3} \\cdot 4\\pi r^2 \\cdot r = \\frac{4}{3}\\pi r^3$.',
      viz: { t: 'geo', pts: { O: [0, 0], K: pol(3, 50), L: pol(3, 70), M: pol(3, 90), N: pol(3, 110) }, circles: [{ c: 'O', r: 3 }], polys: [{ p: 'OKL', fill: 'acc' }, { p: 'OLM', fill: 'info' }, { p: 'OMN', fill: 'acc' }], segs: [{ s: 'OK', label: 'r' }], hide: ['K', 'L', 'M', 'N'] },
      rule: 'Kürenin hacmi (4/3)πr³ olur.',
    },
    {
      k: 'example',
      text: 'Yarıçapı $6$ cm olan yarım kürenin (düz yüzü dahil) yüzey alanı ve hacmi kaçtır?',
      viz: { t: 'geo', pts: { O: [0, 0], A: [-6, 0], B: [6, 0] }, arcs: [{ c: 'O', from: 'B', to: 'A', tone: 'info' }], segs: ['AB', { s: 'OB', label: '6' }], hide: ['A', 'B'] },
      lines: ['Eğri yüzey: kürenin yarısı, $\\frac{4\\pi \\cdot 36}{2} = 72\\pi$', 'Düz yüz: bir büyük daire, $\\pi \\cdot 36 = 36\\pi$', 'Yüzey alanı: $72\\pi + 36\\pi = 108\\pi$ cm²', 'Hacim: $\\frac{1}{2} \\cdot \\frac{4}{3}\\pi \\cdot 216 = 144\\pi$ cm³'],
    },
    {
      k: 'input',
      text: 'Hacmi $288\\pi$ cm³ olan kürenin yarıçapı kaç cm\'dir?',
      viz: { t: 'solid', kind: 'sphere', labels: { r: '?' } },
      answer: 6,
      unit: 'cm',
      hints: ['$\\frac{4}{3}\\pi r^3 = 288\\pi$ yaz; iki taraftan $\\pi$ gider.', '$r^3 = 288 \\cdot \\frac{3}{4} = 216$.'],
      solution: '$\\frac{4}{3} r^3 = 288$ ise $r^3 = 216$, $r = 6$ cm.',
    },
    {
      k: 'explain',
      text: 'Küpün içine her yüzüne değecek biçimde yerleşen kürenin çapı küpün ayrıtına eşittir: $2r = a$.\n\nKöşelerinden geçen kürenin çapı ise küpün cisim köşegenidir: $2R = a\\sqrt{3}$.',
      viz: { t: 'geo', pts: { O: [0, 0], A: [-2, -2], B: [2, -2], C: [2, 2], D: [-2, 2], K: [-2, 0], L: [2, 0] }, polys: ['ABCD'], circles: [{ c: 'O', r: 2, fill: 'info' }], segs: [{ s: 'AB', label: 'a' }, { s: 'KL', dash: true, label: '2r' }], hide: ['A', 'B', 'C', 'D', 'K', 'L'] },
      rule: 'Küpün içine teğet kürede 2r = a; küpün köşelerinden geçen kürede 2R = a√3 olur.',
    },
    {
      k: 'quiz',
      text: 'Hacmi $216$ cm³ olan bir küpün içine, küpün her yüzüne değen bir küre yerleştiriliyor. Kürenin hacmi kaç cm³\'tür?',
      viz: { t: 'geo', pts: { O: [0, 0], A: [-2, -2], B: [2, -2], C: [2, 2], D: [-2, 2] }, polys: ['ABCD'], circles: [{ c: 'O', r: 2, fill: 'info' }], hide: ['A', 'B', 'C', 'D', 'O'] },
      options: ['$288\\pi$', '$36\\pi$', '$108\\pi$', '$72\\pi$', '$216\\pi$'],
      answer: 1,
      why: 'Ayrıt $\\sqrt[3]{216} = 6$; çap $6$, yarıçap $3$. Hacim $\\frac{4}{3}\\pi \\cdot 27 = 36\\pi$. $288\\pi$: yarıçapı $6$ almak (çap ile karıştırmak). $108\\pi$: $\\frac{4}{3}$ yerine $4$ ile çarpmak.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 250 dolayı',
      who: 'Arşimet',
      text: 'Arşimet, küreyi tam saran silindirle karşılaştırdı: kürenin hacmi silindirin $\\frac{2}{3}$\'ü, yüzey alanı da (tabanlarla birlikte) $\\frac{2}{3}$\'üdür.\n\nBu buluşla öyle gurur duydu ki mezar taşına silindir içinde bir küre çizilmesini istedi.',
      viz: { t: 'formula', tex: '\\frac{V_{küre}}{V_{silindir}} = \\frac{\\frac{4}{3}\\pi r^3}{\\pi r^2 \\cdot 2r} = \\frac{2}{3}' },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Dünya\'nın yarıçapı yaklaşık $6371$ km; $4\\pi r^2$ ile yüzey alanı yaklaşık $510$ milyon km² bulunur.\n- Su damlası ve sabun köpüğü küreye yakındır: verilen hacmi en küçük yüzeyle saran şekil küredir.\n- Bilyeli rulman üreticisi bilye ağırlığını hacimden hesaplar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Yüzey alanı $4\\pi r^2$; hacim $\\frac{4}{3}\\pi r^3$.\n- Kesit bir dairedir: $\\rho^2 = r^2 - d^2$.\n- Küp içindeki küre: $2r = a$; köşelerden geçen küre: $2R = a\\sqrt{3}$.\n\nKarıştırma: yarım kürenin yüzey alanında düz yüzü ($\\pi r^2$) unutma: toplam $3\\pi r^2$.',
    },
  ],
  gens: [
    // area and volume
    (r, lv) => {
      if (lv === 1) {
        const rr = r.int(2, 12);
        return piQ({
          text: `Yarıçapı $${rr}$ cm olan kürenin yüzey alanı kaç cm²\'dir?`,
          viz: { t: 'solid', kind: 'sphere', labels: { r: `${rr}` } },
          ans: 4 * rr * rr,
          wrong: [rr * rr, 2 * rr * rr, (4 * rr * rr * rr) / 3, 4 * rr],
          sol: ['Yüzey alanı $= 4\\pi r^2$', `$4\\pi \\cdot ${rr}^2 = ${pi(4 * rr * rr)}$`],
        });
      }
      const t = r.int(1, 4);
      const rr = 3 * t;
      if (lv === 2) {
        const half = r.bool();
        return piQ({
          text: half ? `Yarıçapı $${rr}$ cm olan yarım kürenin hacmi kaç cm³\'tür?` : `Yarıçapı $${rr}$ cm olan kürenin hacmi kaç cm³\'tür?`,
          viz: { t: 'solid', kind: 'sphere', labels: { r: `${rr}` } },
          ans: half ? 18 * t ** 3 : 36 * t ** 3,
          wrong: half ? [36 * t ** 3, 27 * t ** 3, 9 * t * t * 2, 54 * t ** 3] : [4 * rr ** 3, rr ** 3, 4 * rr * rr, 18 * t ** 3],
          sol: half ? [`Kürenin hacmi: $\\frac{4}{3}\\pi \\cdot ${rr ** 3} = ${pi(36 * t ** 3)}$`, `Yarısı: $${pi(18 * t ** 3)}$`] : ['Hacim $= \\frac{4}{3}\\pi r^3$', `$\\frac{4}{3}\\pi \\cdot ${rr ** 3} = ${pi(36 * t ** 3)}$`],
        });
      }
      const half = r.bool();
      return piQ({
        text: half ? `Düz yüzü dahil yüzey alanı $${pi(3 * rr * rr)}$ cm² olan yarım kürenin hacmi kaç cm³\'tür?` : `Yüzey alanı $${pi(4 * rr * rr)}$ cm² olan kürenin hacmi kaç cm³\'tür?`,
        viz: { t: 'solid', kind: 'sphere', labels: { r: '?' } },
        ans: half ? 18 * t ** 3 : 36 * t ** 3,
        wrong: half ? [36 * t ** 3, 54 * t ** 3, 24 * t ** 3, 12 * t ** 3] : [4 * rr ** 3, 72 * t ** 3, rr ** 3, 12 * t ** 3],
        sol: half
          ? [`Yarım küre: eğri yüzey $2\\pi r^2$ + düz yüz $\\pi r^2$ = $3\\pi r^2$`, `$3r^2 = ${3 * rr * rr}$, $r = ${rr}$`, `Hacim: $\\frac{2}{3}\\pi \\cdot ${rr ** 3} = ${pi(18 * t ** 3)}$`]
          : [`$4r^2 = ${4 * rr * rr}$, $r = ${rr}$`, `Hacim: $\\frac{4}{3}\\pi \\cdot ${rr ** 3} = ${pi(36 * t ** 3)}$`],
      });
    },
    // cross-sections
    (r, lv) => {
      const sec = (rho: string, d: string, rr: string): Geo => ({ t: 'geo', pts: { O: [0, 0], H: [0, 3], L: [4, 3], K: [-4, 3] }, circles: [{ c: 'O', r: 5 }], segs: [{ s: 'KL', tone: 'acc' }, { s: 'OH', dash: true, label: d }, { s: 'OL', label: rr }, { s: 'HL', label: rho }], rights: ['OHL'], hide: ['K', 'L', 'H'], note: 'Şekil ölçekli değildir.' });
      if (lv === 1) {
        const [x, y, z] = r.pick(BASE);
        const k = r.int(1, 3);
        const [rho, d] = r.bool() ? [x * k, y * k] : [y * k, x * k];
        const rr = z * k;
        return numQ({
          text: `Yarıçapı $${rr}$ olan bir küre, merkezden $${d}$ birim uzaklıktaki bir düzlemle kesiliyor. Kesit dairesinin yarıçapı kaçtır?`,
          viz: sec('?', `${d}`, `${rr}`),
          ans: rho,
          wrong: [rr - d, Math.round(Math.sqrt(rr * rr + d * d)), rho + k, rr],
          sol: [`$\\rho^2 = r^2 - d^2 = ${rr * rr} - ${d * d} = ${rho * rho}$`, `$\\rho = ${rho}$`],
        });
      }
      if (lv === 2) {
        const [x, y, z] = r.pick(BASE);
        const k = r.int(1, 2);
        const [rho, d] = r.bool() ? [x * k, y * k] : [y * k, x * k];
        const rr = z * k;
        return piQ({
          text: `Bir küre, merkezden $${d}$ birim uzaklıktaki bir düzlemle kesiliyor. Kesitin alanı $${pi(rho * rho)}$ ise kürenin yüzey alanı kaçtır?`,
          viz: sec(`${rho}`, `${d}`, 'r'),
          ans: 4 * rr * rr,
          wrong: [rr * rr, 4 * rho * rho, 4 * (rho * rho + d), 2 * rr * rr],
          sol: [`Kesitin yarıçapı: $\\rho^2 = ${rho * rho}$, $\\rho = ${rho}$`, `$r^2 = \\rho^2 + d^2 = ${rho * rho} + ${d * d} = ${rr * rr}$`, `Yüzey alanı: $4\\pi \\cdot ${rr * rr} = ${pi(4 * rr * rr)}$`],
        });
      }
      const [rho, d, rr] = r.pick([
        [9, 12, 15],
        [12, 9, 15],
        [18, 24, 30],
        [24, 18, 30],
        [36, 15, 39],
        [15, 36, 39],
      ]);
      return piQ({
        text: `Bir küre, merkezden $${d}$ cm uzaklıktaki bir düzlemle kesiliyor. Kesit dairesinin çevresi $${pi(2 * rho)}$ cm ise kürenin hacmi kaç cm³\'tür?`,
        viz: sec(`${rho}`, `${d}`, 'r'),
        ans: (4 * rr ** 3) / 3,
        wrong: [4 * rr ** 3, (4 * rho ** 3) / 3, 4 * rr * rr, (2 * rr ** 3) / 3],
        sol: [`$2\\pi\\rho = ${pi(2 * rho)}$, yani $\\rho = ${rho}$`, `$r = \\sqrt{${rho * rho} + ${d * d}} = ${rr}$`, `Hacim: $\\frac{4}{3}\\pi \\cdot ${rr ** 3} = ${pi((4 * rr ** 3) / 3)}$`],
      });
    },
    // cubes, cylinders and spheres
    (r, lv) => {
      const cube = (lab: string): Geo => ({ t: 'geo', pts: { O: [0, 0], A: [-2, -2], B: [2, -2], C: [2, 2], D: [-2, 2] }, polys: ['ABCD'], circles: [{ c: 'O', r: 2, fill: 'info' }], segs: [{ s: 'AB', label: lab }], hide: ['A', 'B', 'C', 'D', 'O'] });
      if (lv === 1) {
        const a = r.int(2, 14);
        return piQ({
          text: `Ayrıtı $${a}$ cm olan bir küpün içine, küpün her yüzüne değen bir küre yerleştiriliyor. Kürenin yüzey alanı kaç cm²\'dir?`,
          viz: cube(`${a}`),
          ans: a * a,
          wrong: [4 * a * a, 2 * a * a, 3 * a * a, (a * a) / 2],
          sol: [`Kürenin çapı küpün ayrıtı: $2r = ${a}$`, `Yüzey alanı: $4\\pi r^2 = \\pi (2r)^2 = \\pi \\cdot ${a}^2 = ${pi(a * a)}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 12);
        return piQ({
          text: `Ayrıtı $${a}$ cm olan bir küpün bütün köşeleri bir kürenin üzerindedir. Kürenin yüzey alanı kaç cm²\'dir?`,
          viz: box(3, 3, 3, { segs: [{ s: 'AG', tone: 'acc', label: '2R' }], lab: { AB: `${a}` } }),
          ans: 3 * a * a,
          wrong: [a * a, 2 * a * a, 12 * a * a, 4 * a * a],
          sol: [`Çap, küpün cisim köşegeni: $2R = ${a}\\sqrt{3}$`, `$4\\pi R^2 = \\pi (2R)^2 = \\pi \\cdot 3 \\cdot ${a * a} = ${pi(3 * a * a)}$`],
        });
      }
      const [rb, R] = r.pick([
        [3, 3],
        [3, 6],
        [6, 6],
        [6, 12],
        [9, 9],
        [9, 18],
      ]);
      const rise = (4 * rb ** 3) / (3 * R * R);
      const h0 = r.int(2 * rb, 2 * rb + 8);
      return numQ({
        text: `Taban yarıçapı $${R}$ cm olan silindir biçimli bir kapta $${h0}$ cm yüksekliğinde su var. Yarıçapı $${rb}$ cm olan demir bir bilye kaba atılıyor ve suya tamamen batıyor. Suyun yeni yüksekliği kaç cm olur?`,
        viz: { t: 'solid', kind: 'cylinder', labels: { r: `${R}`, h: `${h0}` } },
        ans: h0 + rise,
        wrong: [rise, h0 + 2 * rise, h0 + 3 * rise, h0 + rb],
        unit: 'cm',
        sol: [`Bilyenin hacmi: $\\frac{4}{3}\\pi \\cdot ${rb ** 3} = ${pi((4 * rb ** 3) / 3)}$`, `Su yükselmesi $x$: $\\pi \\cdot ${R * R} \\cdot x = ${pi((4 * rb ** 3) / 3)}$`, `$x = ${tex(rise)}$ cm`, `Yeni yükseklik: $${h0} + ${tex(rise)} = ${tex(h0 + rise)}$ cm`],
      });
    },
  ],
};

export default [prizma, piramit, silindir, kure] satisfies Lesson[];

