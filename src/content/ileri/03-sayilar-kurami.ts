// İleri · Sayılar kuramı
import type { Geo, GridViz, Lesson, Tone } from '../types';
import { mcq, numQ } from '../../core/q';
import { gcd, isPrime, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** the Turkish case ending of a number as it is read aloud: ek(6, 'e') = "'ya", ek(40, 'den') = "'tan" */
function ek(n: number, kind: 'e' | 'i' | 'de' | 'den' | 'in'): string {
  const ones = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const tens = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const m = Math.abs(Math.round(n));
  const word = m === 0 ? 'sıfır' : m % 10 ? ones[m % 10] : m % 100 ? tens[(m % 100) / 10] : m % 1000 ? 'yüz' : m % 1e6 ? 'bin' : 'milyon';
  const vowels = [...word].filter((c) => 'aeıioöuü'.includes(c));
  const v = vowels[vowels.length - 1];
  const back = 'aıou'.includes(v);
  const last = word[word.length - 1];
  const endsVowel = 'aeıioöuü'.includes(last);
  const hard = 'çfhkpsşt'.includes(last);
  const four = back ? ('ou'.includes(v) ? 'u' : 'ı') : 'öü'.includes(v) ? 'ü' : 'i';
  const two = back ? 'a' : 'e';
  switch (kind) {
    case 'e':
      return `'${endsVowel ? 'y' : ''}${two}`;
    case 'i':
      return `'${endsVowel ? 'y' : ''}${four}`;
    case 'in':
      return `'${endsVowel ? 'n' : ''}${four}n`;
    case 'de':
      return `'${hard ? 't' : 'd'}${two}`;
    default:
      return `'${hard ? 't' : 'd'}${two}n`;
  }
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

/** b^e mod m with exact integers */
function modpow(b: number, e: number, m: number): number {
  let r = 1n;
  let x = BigInt(mod(b, m));
  let k = BigInt(e);
  const M = BigInt(m);
  while (k > 0n) {
    if (k & 1n) r = (r * x) % M;
    x = (x * x) % M;
    k >>= 1n;
  }
  return Number(r);
}

/** the rows a = q·b + r of the Euclidean algorithm */
function euclidRows(a: number, b: number): [number, number, number, number][] {
  const rows: [number, number, number, number][] = [];
  while (b) {
    rows.push([a, Math.floor(a / b), b, a % b]);
    [a, b] = [b, a % b];
  }
  return rows;
}

/** x, y with a·x + b·y = gcd(a, b) */
function bezout(a: number, b: number): [number, number] {
  if (b === 0) return [1, 0];
  const [x, y] = bezout(b, a % b);
  return [y, x - Math.floor(a / b) * y];
}

const inv = (a: number, n: number) => mod(bezout(mod(a, n), n)[0], n);

function phi(n: number): number {
  let r = n;
  let m = n;
  for (let p = 2; p * p <= m; p++)
    if (m % p === 0) {
      while (m % p === 0) m /= p;
      r -= r / p;
    }
  if (m > 1) r -= r / m;
  return r;
}

const PR = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];

const euclidTable = (a: number, b: number) => ({
  t: 'table' as const,
  head: ['$a$', '$=$', '$q \\cdot b$', '$+ \\; r$'],
  // the divisor of the last row (the gcd) is bold
  rows: euclidRows(a, b).map(([x, q, y, r], i, all) => [`$${x}$`, '$=$', i === all.length - 1 ? `$${q} \\cdot \\mathbf{${y}}$` : `$${q} \\cdot ${y}$`, `$+ \\; ${r}$`]),
});

/** the squares cut from an a × b rectangle, largest first; the rectangle left after the cut is w × h at (rx, ry) */
function squares(a: number, b: number) {
  const out: { x: number; y: number; s: number; w: number; h: number; rx: number; ry: number }[] = [];
  let [x, y, w, h] = [0, 0, a, b];
  while (w > 0 && h > 0)
    if (w >= h) {
      out.push({ x, y, s: h, w: w - h, h, rx: x + h, ry: y });
      x += h;
      w -= h;
    } else {
      out.push({ x, y, s: w, w, h: h - w, rx: x, ry: y + w });
      y += w;
      h -= w;
    }
  return out;
}

/** an a × b rectangle with its first k squares cut (Öklid as a picture); one colour for each size */
function squaresGeo(a: number, b: number, k: number, rest?: string): Geo {
  const sq = squares(a, b).slice(0, k);
  const sizes = [...new Set(squares(a, b).map((q) => q.s))];
  const tones: Tone[] = ['acc', 'info', 'ok', 'vio', 'warn'];
  const pts: Geo['pts'] = { A: [0, 0], B: [a, 0], C: [a, b], D: [0, b] };
  const polys: Geo['polys'] = [];
  const texts: NonNullable<Geo['texts']> = [];
  sq.forEach((q, i) => {
    pts[`E${i}`] = [q.x, q.y];
    pts[`F${i}`] = [q.x + q.s, q.y];
    pts[`G${i}`] = [q.x + q.s, q.y + q.s];
    pts[`H${i}`] = [q.x, q.y + q.s];
    polys.push({ p: `E${i}F${i}G${i}H${i}`, fill: tones[sizes.indexOf(q.s) % tones.length] });
    if (q.s >= Math.max(a, b) * 0.06) texts.push({ at: [q.x + q.s / 2, q.y + q.s / 2], s: String(q.s) });
  });
  if (rest && sq.length) {
    const q = sq[sq.length - 1];
    texts.push({ at: [q.rx + q.w / 2, q.ry + q.h / 2], s: rest, tone: 'warn' });
  }
  return { t: 'geo', pts, polys, segs: [{ s: 'AB', label: String(a) }, { s: 'BC', label: String(b) }, 'CD', 'DA'], texts, hide: Object.keys(pts) };
}

/** n numbers on a circle like a clock face: 0 at the top, counting clockwise. `hand`: an arrow from the centre; `arrows`: i → j */
function ring(n: number, o: { hand?: number; arrows?: [number, number][]; label?: (i: number) => string; tone?: (i: number) => Tone | undefined; arrowLabel?: string }): Geo {
  const at = (i: number, r: number): [number, number] => [r * Math.cos(Math.PI / 2 - (2 * Math.PI * i) / n), r * Math.sin(Math.PI / 2 - (2 * Math.PI * i) / n)];
  const pts: Geo['pts'] = { O: [0, 0] };
  const texts: NonNullable<Geo['texts']> = [];
  for (let i = 0; i < n; i++) {
    pts[`R${i}`] = at(i, 1);
    texts.push({ at: at(i, 1.22), s: o.label ? o.label(i) : String(i), tone: o.tone?.(i) ?? 'dim' });
  }
  const segs: NonNullable<Geo['segs']> = (o.arrows ?? []).map(([i, j]) => ({ s: `R${i}R${j}`, arrow: true, tone: 'info' as Tone, label: o.arrowLabel }));
  if (o.hand !== undefined) segs.push({ s: `OR${o.hand}`, arrow: true, tone: 'acc' });
  return { t: 'geo', pts, circles: [{ c: 'O', r: 1, tone: 'dim' }], segs, texts, hide: Object.keys(pts) };
}

/** the cycle a, a², a³, … mod m drawn on a ring of m numbers */
function powRing(a: number, m: number, k: number): Geo {
  const cyc = cycle(a, m);
  const arrows: [number, number][] = [];
  for (let j = 1; j < Math.min(k, cyc.length + 1); j++) arrows.push([modpow(a, j, m), modpow(a, j + 1, m)]);
  const now = modpow(a, k, m);
  return ring(m, { hand: now, arrows, tone: (i) => (i === now ? 'acc' : cyc.includes(i) ? 'info' : undefined) });
}

/** the numbers 1..n on squared paper, `cols` in a row, coloured by `tone` */
function numGrid(n: number, cols: number, tone: (i: number) => Tone, rows = Math.ceil(n / cols)): GridViz {
  return {
    t: 'grid',
    w: cols,
    h: rows,
    rects: Array.from({ length: n }, (_, j) => ({ x: j % cols, y: rows - 1 - Math.floor(j / cols), w: 1, h: 1, tone: tone(j + 1), label: String(j + 1) })),
  };
}

const coprimeGrid = (n: number, cols: number) => numGrid(n, cols, (i) => (gcd(i, n) === 1 ? 'ok' : 'dim'));

// ---------------------------------------------------------------- Öklid algoritması
const oklid: Lesson = {
  id: 'ileri-oklid-algoritmasi',
  goal: 'Öklid algoritmasının neden doğru olduğunu açıklayabilir ve iki sayının EBOB\'unu adım adım bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$252 \\times 198$ cm\'lik bir zemini kesmeden, eş kare karolarla döşemek istiyorsun. Karo olabildiğince büyük olsun. Kenarı kaç cm olmalı?\n\nCevap $\\operatorname{EBOB}(252, 198)$. Bölenleri tek tek listelemek uzun sürer; büyük sayılarda imkânsızlaşır. Daha hızlı bir yol var.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [252, 0], C: [252, 198], D: [0, 198], E: [0, 0], F: [40, 0], G: [40, 40], H: [0, 40] },
        polys: ['ABCD', { p: 'EFGH', fill: 'warn', dash: true }],
        segs: [{ s: 'AB', label: '252 cm' }, { s: 'BC', label: '198 cm' }],
        texts: [{ at: [20, 20], s: '?', tone: 'warn' }],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
        note: 'Karonun kenarı ölçekli değildir.',
      },
    },
    {
      k: 'explain',
      text: 'Dikdörtgenden sığabilen en büyük kareleri kes. Kalan şeritle aynı işi tekrarla. Kare tam sığınca dur: o karenin kenarı EBOB\'dur.\n\nŞekil $21 \\times 15$: önce $15$\'lik kare, sonra $6$\'lık iki kare, sonra $3$\'lük iki kare. $\\operatorname{EBOB}(21, 15) = 3$.',
      viz: {
        t: 'grid',
        w: 21,
        h: 15,
        rects: [
          { x: 0, y: 0, w: 15, h: 15, tone: 'acc', label: '15' },
          { x: 15, y: 0, w: 6, h: 6, tone: 'info', label: '6' },
          { x: 15, y: 6, w: 6, h: 6, tone: 'info', label: '6' },
          { x: 15, y: 12, w: 3, h: 3, tone: 'ok', label: '3' },
          { x: 18, y: 12, w: 3, h: 3, tone: 'ok', label: '3' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$a = q \\cdot b + r$ olsun ($r$: kalan, $a \\bmod b$ diye de yazılır). $d$ hem $a$\'yı hem $b$\'yi bölerse $r = a - qb$\'yi de böler. Tersine $d$, $b$\'yi ve $r$\'yi bölerse $a = qb + r$\'yi de böler.\n\nİki çiftin ortak bölenleri aynıdır; en büyüğü de aynıdır. Tahtada $52 = 2 \\cdot 20 + 12$: çentikler $4$\'ün katları; $4$ üçünü de böler.',
      viz: { t: 'numline', min: 0, max: 52, step: 4, labelEvery: 2, marks: [{ x: 52, label: '52' }], jumps: [{ from: 0, to: 20, label: 'b = 20' }, { from: 20, to: 40, label: 'b = 20' }, { from: 40, to: 52, label: 'r = 12', tone: 'warn' }] },
      rule: 'Öklid: a = q·b + r ise EBOB(a, b) = EBOB(b, r). Kalan 0 olunca son bölen EBOB\'dur.',
    },
    {
      k: 'quiz',
      text: '$7$, $91$\'i ve $35$\'i böler. Hangisini **kesin** böler?',
      options: ['$91 + 1 = 92$', '$91 \\cdot 35 + 1$', '$91 - 35 + 1 = 57$', '$91 - 2 \\cdot 35 = 21$', '$35 + 2 = 37$'],
      answer: 3,
      why: '$d \\mid a$ ve $d \\mid b$ ise $d$, $a - qb$\'yi böler. $91 - 70 = 21 = 7 \\cdot 3$. Diğerlerine $+1$ ya da $+2$ eklenince bölünme bozulur.',
    },
    {
      k: 'example',
      text: '$\\operatorname{EBOB}(252, 198)$ hesapla.',
      viz: {
        t: 'dyn',
        param: { label: 'Kesilen kare', min: 0, max: 7, value: 7 },
        view: (k) => squaresGeo(252, 198, k),
        caption: (k) => {
          if (k === 0) return '$252 \\times 198$ zemin. Oynat: sığan en büyük kareleri kes.';
          const q = squares(252, 198)[k - 1];
          return q.w && q.h ? `${k}. kare: kenar $${q.s}$. Kalan $${q.w} \\times ${q.h}$.` : `${k}. kare: kenar $${q.s}$. Kare tam sığdı: $\\operatorname{EBOB} = ${q.s}$.`;
        },
        play: true,
      },
      lines: [
        '$252 = 1 \\cdot 198 + 54$: artık $\\operatorname{EBOB}(198, 54)$ ara.',
        '$198 = 3 \\cdot 54 + 36$: $\\operatorname{EBOB}(54, 36)$',
        '$54 = 1 \\cdot 36 + 18$: $\\operatorname{EBOB}(36, 18)$',
        '$36 = 2 \\cdot 18 + 0$: kalan $0$, dur.',
        'Son bölen $18$: $\\operatorname{EBOB}(252, 198) = 18$. Karo $18$ cm.',
      ],
    },
    {
      k: 'explain',
      text: 'Algoritma çok hızlıdır: her iki adımda kalan en az yarıya iner. En yavaş durum ardışık Fibonacci sayılarıdır ($1, 1, 2, 3, 5, 8, \\dots$). Sürgüyle $b$\'yi değiştir, $a = 89$ sabit.',
      viz: {
        t: 'dyn',
        param: { label: 'b', min: 2, max: 88, value: 55 },
        view: (b) => squaresGeo(89, b, 99),
        caption: (b) => `$\\operatorname{EBOB}(89, ${b}) = ${gcd(89, b)}$: $${euclidRows(89, b).length}$ bölme (aynı boydaki kareler bir bölmedir).`,
      },
      rule: 'Öklid algoritmasında kalanlar hızla küçülür: her iki adımda en az yarıya iner.',
    },
    {
      k: 'input',
      text: 'Öklid algoritmasıyla $\\operatorname{EBOB}(144, 60)$ kaçtır?',
      viz: squaresGeo(144, 60, 2, '?'),
      answer: 12,
      hints: ['$144 = 2 \\cdot 60 + 24$', '$60 = 2 \\cdot 24 + 12$, sonra $24 = 2 \\cdot 12 + 0$.'],
      solution: '$144 = 2 \\cdot 60 + 24$, $60 = 2 \\cdot 24 + 12$, $24 = 2 \\cdot 12 + 0$. Son bölen $12$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Kalan $0$ olunca cevap $0$ değildir; cevap o satırdaki **bölendir** (sıfırdan önceki son kalan).\n\n$a < b$ ise ilk adım yalnız yer değiştirir: $15 = 0 \\cdot 21 + 15$. Sonra algoritma normal sürer. Tahtada cevap kalın: $3$.',
      viz: euclidTable(15, 21),
    },
    {
      k: 'quiz',
      text: '$\\operatorname{EBOB}(1071, 462)$ kaçtır?',
      options: ['$7$', '$147$', '$42$', '$21$', '$3$'],
      answer: 3,
      why: '$1071 = 2 \\cdot 462 + 147$, $462 = 3 \\cdot 147 + 21$, $147 = 7 \\cdot 21 + 0$. Son bölen $21$. $147$ bir kalandır ama son bölen değildir; $7$ son bölümdür.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid, İskenderiye',
      viz: { t: 'table', head: ['Çift', 'Büyükten küçüğü çıkar'], rows: [['$(21, 15)$', '$21 - 15 = 6$'], ['$(15, 6)$', '$15 - 6 = 9$'], ['$(9, 6)$', '$9 - 6 = 3$'], ['$(6, 3)$', '$6 - 3 = 3$'], ['$(3, 3)$', 'eşit: EBOB $= 3$']] },
      text: 'Öklid bu yöntemi *Elementler*\'in VII. kitabında anlattı: büyükten küçüğü çıkarmaya devam et. Hâlâ kullanılan en eski algoritmalardan biridir. Tahtada $21$ ve $15$ ile.\n\nLamé 1844\'te adım sayısının, küçük sayının basamak sayısının 5 katını geçmediğini ispatladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Hesap makineleri ve bilgisayar cebir programları kesirleri sadeleştirirken Öklid algoritmasını kullanır. RSA şifrelemesinde anahtar üretilirken de çalışır.\n\n$252$ ve $198$ dişli iki çark, $\\frac{252 \\cdot 198}{18} = 2772$ diş döndükten sonra ilk kez aynı konuma gelir: EKOK.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $a = qb + r$ ise $\\operatorname{EBOB}(a, b) = \\operatorname{EBOB}(b, r)$.\n- Kalan $0$ olunca son bölen EBOB\'dur.\n- Algoritma hızlıdır; büyük sayılarda bile birkaç düzine adım sürer.\n\nKarıştırma: son **bölen** ile son **bölüm** ($q$).',
    },
  ],
  gens: [
    // gcd by the Euclidean algorithm
    (r, lv) => {
      const g = r.int(2, lv === 1 ? 12 : lv === 2 ? 30 : 60);
      let x = r.int(2, lv === 1 ? 12 : 40);
      let y = r.int(2, lv === 1 ? 12 : 40);
      while (gcd(x, y) !== 1 || x === y) y = r.int(2, lv === 1 ? 12 : 40);
      if (x < y) [x, y] = [y, x];
      const a = g * x;
      const b = g * y;
      const rows = euclidRows(a, b);
      const last = rows[rows.length - 1];
      return numQ({
        text: `Öklid algoritmasıyla $\\operatorname{EBOB}(${a}, ${b})$ kaçtır?`,
        ans: g,
        wrong: [rows.length > 1 ? rows[rows.length - 2][3] * 2 : g * 2, last[1], rows[0][3] || g + 1, a - b === g ? g * 3 : a - b],
        sol: [...rows.slice(0, 6).map(([p, q, s, t]) => `$${p} = ${q} \\cdot ${s} + ${t}$`), `Son bölen: $${g}$`],
      });
    },
    // number of divisions
    (r, lv) => {
      const F = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233];
      let a: number;
      let b: number;
      if (lv === 3 && r.bool()) {
        const i = r.int(5, 10);
        a = F[i + 1];
        b = F[i];
      } else {
        a = r.int(lv === 1 ? 20 : 60, lv === 1 ? 99 : 400);
        b = r.int(lv === 1 ? 5 : 15, a - 1);
      }
      const rows = euclidRows(a, b);
      return numQ({
        text: `$\\operatorname{EBOB}(${a}, ${b})$ Öklid algoritmasıyla hesaplanıyor. Kaç bölme yapılır? (Kalanın $0$ çıktığı bölme dahil.)`,
        ans: rows.length,
        wrong: [rows.length - 1, rows.length + 1, gcd(a, b) === rows.length ? rows.length + 2 : gcd(a, b), rows.length + 2],
        sol: [...rows.slice(0, 7).map(([p, q, s, t]) => `$${p} = ${q} \\cdot ${s} + ${t}$`), `Toplam $${rows.length}$ bölme; EBOB $= ${gcd(a, b)}$.`].slice(0, 8),
      });
    },
    // gears: lcm through gcd
    (r, lv) => {
      const g = r.int(2, lv === 1 ? 6 : 15);
      let x = r.int(2, lv === 1 ? 9 : 20);
      let y = r.int(2, lv === 1 ? 9 : 20);
      while (gcd(x, y) !== 1 || x === y) y = r.int(2, lv === 1 ? 9 : 20);
      if (x < y) [x, y] = [y, x];
      const a = g * x;
      const b = g * y;
      const l = (a * b) / g;
      return numQ({
        text: `$${a}$ ve $${b}$ dişli iki çark birbirine geçiyor. İşaretli iki diş karşı karşıya. En az kaç diş dönülünce işaretli dişler yeniden karşılaşır? (Önce Öklid ile EBOB'u bul; $\\operatorname{EKOK} = \\frac{a \\cdot b}{\\operatorname{EBOB}}$.)`,
        ans: l,
        wrong: [a * b, a + b, l / 2 === Math.floor(l / 2) && l / 2 !== a ? l / 2 : l + a, g],
        sol: [...euclidRows(a, b).slice(0, 4).map(([p, q, s, t]) => `$${p} = ${q} \\cdot ${s} + ${t}$`), `$\\operatorname{EBOB}(${a}, ${b}) = ${g}$`, `$\\operatorname{EKOK} = \\frac{${a} \\cdot ${b}}{${g}} = ${l}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Bezout
/** two jugs of 5 L and 3 L with a and b litres of water */
const jugs = (a: number, b: number, done = false): Geo => ({
  t: 'geo',
  pts: { A: [0, 0], B: [2, 0], C: [2, 5], D: [0, 5], E: [3, 0], F: [5, 0], G: [5, 3], H: [3, 3], K: [0, a], L: [2, a], M: [3, b], N: [5, b] },
  polys: [...(a ? [{ p: 'ABLK', fill: 'info' as Tone }] : []), ...(b ? [{ p: 'EFNM', fill: 'info' as Tone }] : []), 'ABCD', 'EFGH'],
  texts: [
    { at: [1, -0.7], s: `${a} L`, tone: done ? 'ok' : 'acc' },
    { at: [4, -0.7], s: `${b} L`, tone: 'acc' },
    { at: [1, 5.6], s: '5 L kap', tone: 'dim' },
    { at: [4, 3.6], s: '3 L kap', tone: 'dim' },
  ],
  hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'L', 'M', 'N'],
});
const JUG: [number, number, string][] = [
  [0, 0, 'Başlangıç: iki kap boş'],
  [5, 0, "5'liği doldur"],
  [2, 3, "3'lüye aktar"],
  [2, 0, "3'lüyü boşalt"],
  [0, 2, 'Aktar'],
  [5, 2, "5'liği doldur"],
  [4, 3, "3'lüyü tamamla"],
];

/** the line ax + by = c with its integer points in the box [-6, 6] × [-5, 5] */
function latticeLine(a: number, b: number, c: number, tone: Tone = 'acc') {
  const pts: { x: number; y: number; tone: Tone }[] = [];
  for (let x = -6; x <= 6; x++) {
    const y = (c - a * x) / b;
    if (Number.isInteger(y) && Math.abs(y) <= 5) pts.push({ x, y, tone: 'ok' });
  }
  return { fn: { f: (x: number) => (c - a * x) / b, label: `${a}x + ${b}y = ${c}`, tone }, pts };
}

const bezoutL: Lesson = {
  id: 'ileri-bezout',
  goal: 'ax + by = EBOB(a, b) denkleminin bir çözümünü geri yerine koyarak bulabilir ve ax + by = c denkleminin ne zaman tam sayı çözümü olduğunu söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Elinde $5$ litrelik ve $3$ litrelik iki boş kap ve bir musluk var. Kapların üzerinde çizgi yok.\n\nTam $4$ litre su ölçebilir misin? Kapları doldurabilir, boşaltabilir ve birinden ötekine aktarabilirsin.',
      viz: jugs(0, 0),
    },
    {
      k: 'explain',
      text: 'Bir yol (5 L, 3 L): $(5, 0) \\to (2, 3) \\to (2, 0) \\to (0, 2) \\to (5, 2) \\to (4, 3)$.\n\n5 litreliği **iki kez** doldurduk, 3 litreliği **iki kez** boşalttık: $4 = 2 \\cdot 5 - 2 \\cdot 3$. Ölçülen her miktar $5x + 3y$ biçimindedir ($x$, $y$ tam sayı).',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 6, value: 6 },
        view: (i) => jugs(JUG[i][0], JUG[i][1], i === 6),
        caption: (i) => `${i}. ${JUG[i][2]}: $(${JUG[i][0]}, ${JUG[i][1]})$${i === 6 ? '. Büyük kapta tam $4$ litre.' : ''}`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: '**Bezout eşitliği**: $a$ ve $b$ sıfırdan farklı tam sayılar, $d = \\operatorname{EBOB}(a, b)$ olsun. O zaman\n\n$$ax + by = d$$\n\neşitliğini sağlayan $x$, $y$ tam sayıları vardır. Ayrıca $ax + by$ biçimindeki her sayı $d$\'nin katıdır. Tahtada $4x + 6y$: hepsi $2$\'nin katı, $2$ de var.',
      viz: { t: 'table', head: ['$4x + 6y$', '$y = -1$', '$y = 0$', '$y = 1$'], rows: [['$x = -1$', '$-10$', '$-4$', '$2$'], ['$x = 0$', '$-6$', '$0$', '$6$'], ['$x = 1$', '$-2$', '$4$', '$10$'], ['$x = 2$', '$2$', '$8$', '$14$']] },
      rule: 'Bezout: ax + by = EBOB(a, b) eşitliğini sağlayan x, y tam sayıları vardır.',
    },
    {
      k: 'quiz',
      text: '$6$ ve $9$ litrelik iki kapla (musluk var), iki kaptaki toplam su olarak hangisi **elde edilemez**?',
      options: ['$3$ litre', '$12$ litre', '$4$ litre', '$15$ litre', '$9$ litre'],
      answer: 2,
      why: '$6x + 9y$ her zaman $\\operatorname{EBOB}(6, 9) = 3$\'ün katıdır. $4$, $3$\'ün katı değil. $3 = 9 - 6$, $12 = 6 + 6$ (9\'lukta 6 L), $15 = 6 + 9$.',
    },
    {
      k: 'example',
      text: '$252x + 198y = 18$ için bir çözüm bul: Öklid satırlarını **geriye doğru** yerine koy.',
      viz: euclidTable(252, 198),
      lines: [
        'Öklid satırlarından: $54 = 252 - 198$, $36 = 198 - 3 \\cdot 54$, $18 = 54 - 36$.',
        'Sondan başla: $18 = 54 - 36$',
        '$36$ yerine koy: $18 = 54 - (198 - 3 \\cdot 54) = 4 \\cdot 54 - 198$',
        '$54$ yerine koy: $18 = 4(252 - 198) - 198 = 4 \\cdot 252 - 5 \\cdot 198$',
        'Çözüm: $x = 4$, $y = -5$. Denetle: $1008 - 990 = 18$.',
      ],
    },
    {
      k: 'explain',
      text: 'Çözümü yalnız tam sayılarda aranan denkleme **Diofant denklemi** denir.\n\n$ax + by = c$ çözülebilir, ancak ve ancak $d \\mid c$ ($d$, $c$\'yi böler). Neden? Sol yan hep $d$\'nin katıdır. Tersine $c = kd$ ise Bezout çözümünü $k$ ile çarp. Sürgüyle $c$\'yi değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'c', min: 1, max: 12, value: 4 },
        view: (c) => {
          const l = latticeLine(4, 6, c);
          return { t: 'plot', x: [-6, 6], y: [-5, 5], tick: 1, fns: [l.fn], pts: l.pts };
        },
        caption: (c) => (c % 2 === 0 ? `$2 \\mid ${c}$: $4x + 6y = ${c}$ doğrusu tam sayı noktalarından geçer.` : `$2 \\nmid ${c}$: $4x + 6y = ${c}$ hiçbir tam sayı noktasından geçmez.`),
      },
      rule: 'ax + by = c denkleminin tam sayı çözümü vardır ⇔ EBOB(a, b), c\'yi böler.',
    },
    {
      k: 'input',
      text: '$7x + 5y = 1$ denkleminin bir çözümünde $x = 3$. $y$ kaçtır?',
      answer: -4,
      hints: ['$7 \\cdot 3 = 21$. $21 + 5y = 1$'],
      solution: '$21 + 5y = 1$, $5y = -20$, $y = -4$. Denetle: $21 - 20 = 1$.',
    },
    {
      k: 'explain',
      text: 'Bir çözüm varsa sonsuz çözüm vardır. $5x + 3y = 4$ için $x = 2 + 3t$, $y = -2 - 5t$: $t$ her arttığında $5x$ $15$ artar, $3y$ $15$ azalır.\n\nSürgüyle $t$\'yi değiştir: nokta hep aynı doğru üzerindeki tam sayı noktalarında.',
      viz: {
        t: 'dyn',
        param: { label: 't', min: -2, max: 1, value: 0 },
        view: (t) => ({
          t: 'plot',
          x: [-5, 9],
          y: [-14, 12],
          fns: [{ f: (x) => (4 - 5 * x) / 3, label: '5x + 3y = 4' }],
          pts: [...[-2, -1, 0, 1].filter((s) => s !== t).map((s) => ({ x: 2 + 3 * s, y: -2 - 5 * s, tone: 'dim' as Tone })), { x: 2 + 3 * t, y: -2 - 5 * t, label: `(${2 + 3 * t}, ${-2 - 5 * t})`, tone: 'acc' }],
        }),
        caption: (t) => `$x = ${2 + 3 * t}$, $y = ${-2 - 5 * t}$: $5 \\cdot (${2 + 3 * t}) + 3 \\cdot (${-2 - 5 * t}) = 4$`,
      },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$d \\nmid c$ ise denklemin **tam sayı** çözümü yoktur, ama gerçel çözümü vardır: $6x + 9y = 4$ doğrusu çizilebilir, yalnız hiçbir tam sayı noktasından geçmez (tahtada sarı).\n\nAyrıca Bezout çözümü tek değildir; bulduğun $x$, $y$ başkasınınkinden farklı olabilir ve yine doğrudur.',
      viz: {
        t: 'plot',
        x: [-2, 3],
        y: [-2, 2],
        equal: true,
        tick: 1,
        fns: [{ f: (x) => (4 - 6 * x) / 9, label: '6x + 9y = 4', tone: 'warn' }],
        pts: Array.from({ length: 30 }, (_, i) => ({ x: (i % 6) - 2, y: Math.floor(i / 6) - 2, tone: 'dim' as Tone })),
      },
    },
    {
      k: 'quiz',
      text: '$12x + 18y = c$ denkleminin tam sayı çözümü hangi $c$ için **vardır**?',
      options: ['$4$', '$9$', '$15$', '$10$', '$30$'],
      answer: 4,
      why: '$\\operatorname{EBOB}(12, 18) = 6$. Çözüm için $6 \\mid c$ gerekir. Yalnız $30 = 6 \\cdot 5$ uygun: $x = -5$, $y = 5$ gibi.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MS 250 dolayı – 1779',
      who: 'Diophantos, Bachet, Bézout',
      text: 'Diophantos tam ya da kesirli çözüm aranan problemleri *Arithmetica*\'da topladı. Tam sayılar için $ax + by = d$ çözümünü Bachet 1624\'te verdi.\n\nBézout 1779\'da benzer sonucu polinomlar için kanıtladı; eşitlik onun adıyla anılır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'RSA\'da gizli anahtar $d$, $e \\cdot d + \\varphi \\cdot k = 1$ eşitliğinden geri yerine koyma ile bulunur ($\\varphi$ ilerideki derste).\n\nAynı hesap, modüler aritmetikte "bölme" yapmanın, yani bir sayının tersini bulmanın standart yoludur. Tahtada $4 \\cdot 7 = 28 \\equiv 1 \\pmod 9$: $4$\'ün tersi $7$.',
      viz: { t: 'table', head: ['$k$', '$1$', '$2$', '$3$', '$4$', '$5$', '$6$', '$7$', '$8$'], rows: [['$4k \\bmod 9$', '4', '8', '3', '7', '2', '6', '**1**', '5']] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $ax + by = \\operatorname{EBOB}(a, b)$ her zaman çözülür; çözüm Öklid satırlarını geri yerine koyarak bulunur.\n- $ax + by = c$ çözülebilir $\\iff$ $\\operatorname{EBOB}(a, b) \\mid c$.\n- Bir çözüm varsa sonsuz çözüm var.\n\nKarıştırma: tam sayı çözümü ile gerçel çözüm.',
    },
  ],
  gens: [
    // the smallest positive x in ax + by = c
    (r, lv) => {
      let a = r.int(3, lv === 1 ? 12 : 40);
      let b = r.int(3, lv === 1 ? 12 : 40);
      const k = lv === 1 ? 1 : r.int(2, 5);
      while (gcd(a, b) !== (lv === 3 ? 2 : 1) || a === b) {
        a = r.int(3, lv === 1 ? 12 : 40);
        b = r.int(3, lv === 1 ? 12 : 40);
      }
      const d = gcd(a, b);
      const c = d * k;
      const [x0, y0] = bezout(a, b);
      const step = b / d;
      const x = mod(x0 * k, step) || step;
      const y = (c - a * x) / b;
      return numQ({
        text: `$${a}x + ${b}y = ${c}$ denkleminin tam sayı çözümlerinde $x$\'in alabileceği **en küçük pozitif** değer kaçtır?`,
        ans: x,
        wrong: [x + step, y, Math.abs(y), x0 * k === x ? x + 1 : x0 * k, step],
        positive: true,
        sol: [
          `Öklid ve geri yerine koyma: $${a} \\cdot (${x0}) + ${b} \\cdot (${y0}) = ${d}$`,
          k > 1 ? `$${k}$ ile çarp: $x = ${x0 * k}$, $y = ${y0 * k}$` : `Bir çözüm: $x = ${x0}$, $y = ${y0}$`,
          `Bütün çözümler: $x$ değeri $${step}$ adımlarla değişir.`,
          `En küçük pozitif: $x = ${x}$, $y = ${y}$. Denetle: $${a} \\cdot ${x} + ${b} \\cdot (${y}) = ${c}$`,
        ],
      });
    },
    // how many c give a solvable equation
    (r, lv) => {
      const d = r.int(2, lv === 1 ? 5 : 12);
      let x = r.int(2, 9);
      let y = r.int(2, 9);
      while (gcd(x, y) !== 1 || x === y) y = r.int(2, 9);
      if (x < y) [x, y] = [y, x];
      const a = d * x;
      const b = d * y;
      const N = r.int(lv === 1 ? 20 : 50, lv === 3 ? 500 : 100);
      const ans = Math.floor(N / d);
      return numQ({
        text: `$1 \\leq c \\leq ${N}$ olan kaç $c$ tam sayısı için $${a}x + ${b}y = c$ denkleminin tam sayı çözümü vardır?`,
        ans,
        wrong: [N - ans, ans + 1, Math.floor(N / a) + Math.floor(N / b), Math.floor(N / x)],
        sol: [`$\\operatorname{EBOB}(${a}, ${b}) = ${d}$`, `Çözüm için $${d} \\mid c$ gerekli ve yeterli.`, `$1$ ile $${N}$ arasında $${d}$${ek(d, 'in')} katları: $\\lfloor ${N}/${d} \\rfloor = ${ans}$`],
      });
    },
    // water jugs
    (r, lv) => {
      const d = lv === 1 ? 1 : r.int(2, 4);
      let x = r.int(2, 9);
      let y = r.int(2, 9);
      while (gcd(x, y) !== 1 || x === y) y = r.int(2, 9);
      if (x > y) [x, y] = [y, x];
      const a = d * x;
      const b = d * y;
      const ans = b / d;
      return numQ({
        text: `$${a}$ ve $${b}$ litrelik iki kap ve bir musluk var. Doldurma, boşaltma ve aktarma ile büyük kapta $1, 2, \\dots, ${b}$ litreden kaç farklı miktar elde edilebilir?`,
        ans,
        wrong: [b, b - 1, a, ans === b - a ? ans + 1 : b - a],
        sol: [`Elde edilen her miktar $${a}x + ${b}y$ biçimindedir, yani $\\operatorname{EBOB}(${a}, ${b}) = ${d}$${ek(d, 'in')} katıdır.`, `Bezout'ya göre $${d}$${ek(d, 'in')} her katı ($${b}$ litreye kadar) elde edilebilir.`, `$${d}, ${2 * d}, \\dots, ${b}$: $${ans}$ miktar.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Asallar sonsuzdur
/** the sieve of Eratosthenes on 1..50 at step v (0..8): odd v marks the prime and its multiples, even v strikes them */
const SIEVE = [2, 3, 5, 7];
const sieveGrid = (v: number) => {
  const done = SIEVE.slice(0, Math.floor(v / 2));
  const now = v % 2 ? SIEVE[(v - 1) / 2] : 0;
  return numGrid(50, 10, (n): Tone => {
    if (n === 1 || done.some((p) => n !== p && n % p === 0)) return 'dim';
    if (now && n !== now && n % now === 0) return 'err';
    if (done.includes(n) || n === now || v === 8) return 'ok';
    return 'info';
  });
};

const asallar: Lesson = {
  id: 'ileri-asallar-sonsuz',
  goal: 'Öklid\'in asalların sonsuzluğu ispatını adım adım verebilir ve Eratosthenes kalburuyla asal bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$1$ ile $100$ arasında $25$ asal var. $1001$ ile $1100$ arasında yalnız $16$.\n\nAsallar büyüdükçe seyrekleşiyor. Bir yerde tamamen bitiyorlar mı? Yoksa her asalın ötesinde bir asal daha var mı?',
      viz: { t: 'chart', kind: 'bar', title: 'Her 100 sayılık dilimdeki asal sayısı', data: [{ label: '1–100', value: 25 }, { label: '–200', value: 21 }, { label: '–300', value: 16 }, { label: '–400', value: 16 }, { label: '–500', value: 17 }, { label: '1001–1100', value: 16 }] },
    },
    {
      k: 'explain',
      text: '$1$\'den büyük her tam sayının en az bir asal böleni vardır. Neden? $n$\'nin $1$\'den büyük **en küçük** böleni $p$ olsun. $p$ asal olmasaydı daha küçük bir böleni olurdu; o da $n$\'yi bölerdi. Çelişki.',
      viz: { t: 'table', head: ['$n$', '1\'den büyük en küçük böleni', ''], rows: [['$87$', '$3$', 'asal'], ['$91$', '$7$', 'asal'], ['$221$', '$13$', 'asal'], ['$1001$', '$7$', 'asal']] },
      rule: '1\'den büyük her tam sayının en az bir asal böleni vardır: 1\'den büyük en küçük böleni asaldır.',
    },
    {
      k: 'explain',
      text: '**Eratosthenes kalburu**: $2$\'den başla. Silinmemiş ilk sayı asaldır; onun katlarını sil. Sonraki silinmemiş sayıya geç.\n\nOynat: $2$, $3$, $5$, $7$\'nin katları sırayla silinir. $50$\'ye kadar kalanlar asaldır.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 8, value: 0 },
        view: (v) => sieveGrid(v),
        caption: (v) =>
          v === 0 ? '$1$ asal değil. $2$\'den başla.' : v === 8 ? 'Silinmeyen $15$ sayı asaldır (yeşil).' : v % 2 ? `$${SIEVE[(v - 1) / 2]}$ asal; katları (kırmızı) silinecek.` : `$${SIEVE[v / 2 - 1]}$\'nin katları silindi.`,
        play: true,
      },
      rule: 'n\'ye kadar asalları bulmak için √n\'den küçük ya da eşit asalların katlarını silmek yeter.',
    },
    {
      k: 'quiz',
      text: '$100$\'e kadar kalbur kullanıyorsun. En son hangi asalın katlarını silmen yeter?',
      options: ['$97$', '$50$', '$11$', '$7$', '$10$'],
      answer: 3,
      why: 'Bileşik bir $n \\leq 100$\'ün bir çarpanı $\\sqrt{100} = 10$\'u geçmez. $10$\'dan küçük en büyük asal $7$. $11$\'in ilk silinecek katı $121 > 100$ olurdu.',
    },
    {
      k: 'example',
      text: '**Teorem** (Öklid). Asal sayılar sonsuz çoktur. Tahtada: $2 \\cdot 3 \\cdot 5 + 1 = 31$.',
      viz: { t: 'table', head: ['$p$', '$2$', '$3$', '$5$'], rows: [['$31 \\bmod p$', '$1$', '$1$', '$1$']] },
      lines: [
        'Olmayana ergi: bütün asallar $p_1, \\dots, p_k$ olsun.',
        '$N = p_1 p_2 \\cdots p_k + 1$ sayısını kur. $N > 1$.',
        '$N$\'nin bir asal böleni $p$ vardır. $p$ listede olmalı.',
        '$p$, $p_1 \\cdots p_k$ çarpımını böler. $N$\'yi de böler.',
        'Öyleyse farkı da böler: $N - p_1 \\cdots p_k = 1$. Hiçbir asal $1$\'i bölmez.',
        'Çelişki: liste eksiksiz olamaz. Asallar sonsuzdur.',
      ],
    },
    {
      k: 'explain',
      text: 'Dikkat: $N$\'nin kendisi asal olmak zorunda değil. İlk altı asalla:\n\n$$2 \\cdot 3 \\cdot 5 \\cdot 7 \\cdot 11 \\cdot 13 + 1 = 30031 = 59 \\cdot 509$$\n\n$N$ asal değil, ama asal bölenleri $59$ ve $509$ listede yok. İspatın istediği de yalnız budur.',
      viz: { t: 'tree', root: { label: '30031', kids: [{ label: '59', tone: 'ok' }, { label: '509', tone: 'ok' }] } },
    },
    {
      k: 'input',
      text: '$2 \\cdot 3 \\cdot 5 \\cdot 7 \\cdot 11 + 1$ kaçtır? (Bu sayı asaldır.)',
      viz: { t: 'table', head: ['Çarpan', '$2$', '$3$', '$5$', '$7$', '$11$', '$+1$'], rows: [['Sonuç', '$2$', '$6$', '$30$', '$210$', '?', '?']] },
      answer: 2311,
      hints: ['$2 \\cdot 3 \\cdot 5 \\cdot 7 = 210$', '$210 \\cdot 11 = 2310$'],
      solution: '$2 \\cdot 3 \\cdot 5 \\cdot 7 \\cdot 11 = 2310$, artı $1$: $2311$. Listedeki her asala bölünce kalan $1$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '"$p_1 \\cdots p_k + 1$ her zaman asaldır" **yanlıştır**; $30031$ karşı örnektir.\n\nÖklid\'in ispatı şunu söyler: bu sayının listede **olmayan** bir asal böleni vardır. Bu, listenin eksik olduğunu göstermeye yeter.',
      viz: { t: 'table', head: ['$k$', '$p_1 \\cdots p_k + 1$', 'Asal mı?'], rows: [['$1$', '$3$', 'asal'], ['$2$', '$7$', 'asal'], ['$3$', '$31$', 'asal'], ['$4$', '$211$', 'asal'], ['$5$', '$2311$', 'asal'], ['$6$', '$30031$', '**hayır**: $59 \\cdot 509$']] },
    },
    {
      k: 'explain',
      text: 'Asallar sonsuz, ama aralarında istediğin kadar uzun boşluk var. $n! = 1 \\cdot 2 \\cdots n$ olsun.\n\n$(n+1)! + 2, \\; (n+1)! + 3, \\; \\dots, \\; (n+1)! + (n+1)$: bu $n$ ardışık sayının hiçbiri asal değil. $(n+1)! + j$ sayısını $j$ böler. Sürgüyle $n$\'yi değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 2, max: 6, value: 4 },
        view: (n) => {
          const F = [1, 1, 2, 6, 24, 120, 720, 5040][n + 1];
          return { t: 'numline', min: F, max: F + n + 2, ranges: [{ from: F + 2, to: F + n + 1, tone: 'err' }], marks: Array.from({ length: n }, (_, i) => ({ x: F + i + 2, label: `÷${i + 2}`, tone: 'err' as Tone })) };
        },
        caption: (n) => {
          const F = [1, 1, 2, 6, 24, 120, 720, 5040][n + 1];
          return `$${n + 1}! = ${F}$: $${F + 2}$${ek(F + 2, 'den')} $${F + n + 1}$${ek(F + n + 1, 'e')} kadar $${n}$ ardışık sayının hiçbiri asal değil.`;
        },
      },
      rule: 'Her n için asal içermeyen n ardışık sayı vardır: (n+1)! + 2, …, (n+1)! + (n+1).',
    },
    {
      k: 'quiz',
      text: '$N = 2 \\cdot 3 \\cdot 5 \\cdot 7 \\cdot 11 \\cdot 13 + 1 = 30031$ için hangisi doğrudur?',
      options: ['$N$ asaldır.', '$N$, $13$\'e bölünür.', '$N$\'nin bütün asal bölenleri $13$\'ten büyüktür.', '$N$, $2$\'ye bölünür.', '$N$\'nin hiç asal böleni yoktur.'],
      answer: 2,
      why: '$N$ listedeki her asala bölününce $1$ kalanını verir. Öyleyse asal bölenleri listede değil, hepsi $13$\'ten büyük: $59$ ve $509$. $N = 59 \\cdot 509$ asal değildir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'İspat *Elementler*\'in IX. kitabındadır. Eratosthenes MÖ 240 dolayında kalburunu önerdi.\n\nİspat hâlâ geçerli: Ekim 2024\'te bulunan $2^{136\\,279\\,841} - 1$ asalının 41 milyondan fazla basamağı var ve ondan büyük asallar da vardır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'İnternette güvenli bağlantı kuran RSA gibi yöntemler, yüzlerce basamaklı yeni asallara ihtiyaç duyar. Bilgisayarlar her anahtar için rastgele yeni asallar seçer.\n\nAsalların sonsuz olması bu kaynağın hiç tükenmeyeceğini garanti eder.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Her $n > 1$\'in bir asal böleni var.\n- Öklid: $p_1 \\cdots p_k + 1$\'in asal böleni listede olamaz; asallar sonsuzdur.\n- Kalbur: $\\sqrt{n}$\'e kadar asalların katlarını sil.\n\nKarıştırma: "$N$ asaldır" değil, "$N$\'nin listede olmayan bir asal böleni var".',
    },
  ],
  gens: [
    // count primes with the sieve
    (r, lv) => {
      const a = lv === 3 ? r.int(1, 30) * 10 + 1 : 1;
      const b = lv === 1 ? r.int(20, 60) : lv === 2 ? r.int(60, 150) : a + r.int(4, 10) * 10 - 1;
      const ps: number[] = [];
      for (let i = a; i <= b; i++) if (isPrime(i)) ps.push(i);
      const c = ps.length;
      const cut = Math.floor(Math.sqrt(b));
      return numQ({
        text: lv === 3 ? `$${a}$ ile $${b}$ arasında (ikisi dahil) kaç asal sayı vardır?` : `$${b}$${ek(b, 'e')} kadar (dahil) kaç asal sayı vardır?`,
        ans: c,
        wrong: [c + 1, c - 1, c + 2, Math.floor((b - a + 1) / 2)],
        sol: [`Kalbur: $\\sqrt{${b}} < ${cut + 1}$; $${PR.filter((p) => p <= cut).join(', ')}$ katlarını sil.`, `Kalanlar: $${ps.slice(0, 12).join(', ')}${c > 12 ? ', \\dots' : ''}$`, `Toplam: $${c}$`],
      });
    },
    // the smallest prime factor by trial division
    (r, lv) => {
      const small = PR.slice(lv === 1 ? 0 : 2, lv === 1 ? 5 : lv === 2 ? 9 : 14);
      const p = r.pick(small);
      const q = r.pick(PR.filter((x) => x >= p && x <= (lv === 3 ? 97 : 53)));
      const n = p * q;
      return numQ({
        text: `$${n}$ sayısının en küçük asal böleni kaçtır? (Küçük asallarla sırayla bölmeyi dene.)`,
        ans: p,
        wrong: [q === p ? p + 2 : q, PR[PR.indexOf(p) + 1], 1, p === 2 ? 3 : PR[PR.indexOf(p) - 1]],
        sol: [`$${PR.filter((x) => x < p).join(', ') || '—'}$ bölmüyor.`, `$${n} = ${p} \\cdot ${q}$`, `En küçük asal bölen: $${p}$`],
      });
    },
    // how many primes must be tried to test n
    (r, lv) => {
      const n = lv === 1 ? r.int(30, 150) : lv === 2 ? r.int(150, 1000) : r.int(1000, 9000);
      const s = Math.floor(Math.sqrt(n));
      const tries = PR.filter((p) => p <= s);
      return numQ({
        text: `$${tex(n)}$ sayısının asal olup olmadığını anlamak için en çok hangi asallara bölmeyi denemen yeter? Bu asalların **sayısı** kaçtır?`,
        ans: tries.length,
        wrong: [tries.length + 1, tries.length - 1, s, PR.filter((p) => p <= n / 2).length],
        sol: [`$n$ bileşikse bir çarpanı $\\sqrt{n}$'i geçmez.`, `$\\sqrt{${tex(n)}} \\approx ${tex(Math.round(Math.sqrt(n) * 100) / 100)}$`, `$${s}$${ek(s, 'e')} kadar asallar: $${tries.join(', ')}$`, `Sayıları: $${tries.length}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Modüler aritmetik
const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

/** the powers a, a², … mod m until they repeat */
function cycle(a: number, m: number): number[] {
  const seen: number[] = [];
  let x = mod(a, m);
  while (!seen.includes(x) && seen.length < 40) {
    seen.push(x);
    x = (x * mod(a, m)) % m;
  }
  return seen;
}

const moduler: Lesson = {
  id: 'ileri-moduler',
  goal: 'Denklik (mod n) ile hesap yapabilir, büyük kuvvetlerin kalanını bulabilir ve bölünebilme kurallarının nedenini açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Saat şu an $9$\'u gösteriyor. $50$ saat sonra kaçı gösterir? Oynat.\n\n$9 + 50 = 59$, ama saatte $59$ yok: her $12$ saatte bir başa dönülür. $59 = 4 \\cdot 12 + 11$, saat $11$\'i gösterir. Önemli olan yalnız **kalan**dır.',
      viz: {
        t: 'dyn',
        param: { label: 'Geçen saat', min: 0, max: 50, value: 50 },
        view: (v) => ring(12, { hand: (9 + v) % 12, label: (i) => String(i || 12), tone: (i) => (i === (9 + v) % 12 ? 'acc' : undefined) }),
        caption: (v) => {
          const h = (9 + v) % 12 || 12;
          return `$${v}$ saat sonra: $9 + ${v} = ${9 + v}$; saat $${h}$${ek(h, 'i')} gösterir.`;
        },
        play: true,
      },
    },
    {
      k: 'explain',
      text: '$n$\'ye bölündüğünde aynı kalanı veren iki sayıya **denk** denir:\n\n$$a \\equiv b \\pmod{n}$$\n\n"$a$, $b$\'ye $n$ modülünde denktir" diye okunur. Aynı anlama gelir: $n \\mid a - b$. Örnek: $59 \\equiv 11 \\pmod{12}$, çünkü $59 - 11 = 48 = 4 \\cdot 12$.',
      viz: { t: 'numline', min: 0, max: 60, step: 1, labelEvery: 12, marks: [11, 23, 35, 47, 59].map((x) => ({ x, label: String(x), tone: 'acc' as Tone })), jumps: [11, 23, 35, 47].map((x) => ({ from: x, to: x + 12, label: '+12' })) },
      rule: 'a ≡ b (mod n) ⇔ n, a − b\'yi böler ⇔ a ile b\'nin n\'ye bölümünden kalanlar aynı.',
    },
    {
      k: 'quiz',
      text: '$38 \\equiv x \\pmod{7}$ ve $0 \\leq x < 7$. $x$ kaçtır?',
      options: ['$5$', '$4$', '$6$', '$3$', '$2$'],
      answer: 3,
      why: '$38 = 5 \\cdot 7 + 3$. Kalan $3$. $5$ bölümdür, kalan değil.',
    },
    {
      k: 'explain',
      text: 'Büyük gücü olan kural: **toplamada ve çarpmada sayıların yerine kalanlarını kullanabilirsin.**\n\n$a \\equiv a\'$ ve $b \\equiv b\'$ ise $a + b \\equiv a\' + b\'$ ve $a \\cdot b \\equiv a\' \\cdot b\' \\pmod{n}$. Kuvvette de: $a^k \\equiv a\'^k$. Tahtada mod $7$ örneği.',
      viz: { t: 'table', head: ['', 'Sayılarla', 'Kalanlarla'], rows: [['Sayılar', '$38$, $25$', '$3$, $4$'], ['Toplam', '$63 \\equiv 0$', '$7 \\equiv 0$'], ['Çarpım', '$950 \\equiv 5$', '$12 \\equiv 5$']] },
      rule: 'a ≡ a\' ve b ≡ b\' (mod n) ise a + b ≡ a\' + b\' ve a·b ≡ a\'·b\' (mod n).',
    },
    {
      k: 'example',
      text: 'Çarpma kuralını ispatla.',
      lines: [
        '$a \\equiv a\'$: $a = a\' + kn$ yaz. $b \\equiv b\'$: $b = b\' + ln$ yaz.',
        'Çarp: $ab = a\'b\' + a\'ln + b\'kn + kln^2$',
        'Son üç terimde $n$ çarpanı var: $ab = a\'b\' + n(a\'l + b\'k + kln)$',
        'Yani $n \\mid ab - a\'b\'$.',
        'Tanımdan: $ab \\equiv a\'b\' \\pmod{n}$. Toplama da aynı yolla ispatlanır.',
      ],
    },
    {
      k: 'example',
      text: '$7^{100}$ sayısının son basamağı kaçtır? (Son basamak = $10$\'a bölümden kalan.)',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: 1, max: 12, value: 4 },
        view: (k) => powRing(7, 10, k),
        caption: (k) => `$7^{${k}} \\equiv ${modpow(7, k, 10)} \\pmod{10}$${k % 4 === 0 ? ': döngü başa döndü.' : ''}`,
        play: true,
      },
      lines: [
        '$7^2 = 49 \\equiv 9$, $7^3 \\equiv 9 \\cdot 7 = 63 \\equiv 3$, $7^4 \\equiv 3 \\cdot 7 = 21 \\equiv 1$',
        '$7^4 \\equiv 1$ olduğu için kalanlar 4\'lü döngüyle tekrarlar.',
        '$100 = 4 \\cdot 25$: $7^{100} = (7^4)^{25} \\equiv 1^{25} = 1$',
        'Son basamak $1$.',
      ],
    },
    {
      k: 'input',
      text: '$3^{50}$ sayısının son basamağı kaçtır?',
      answer: 9,
      hints: ['$3^k$ son basamakları: $3, 9, 7, 1, 3, \\dots$ (4\'lü döngü)', '$50 = 4 \\cdot 12 + 2$'],
      solution: '$3^4 \\equiv 1 \\pmod{10}$. $50 = 4 \\cdot 12 + 2$, öyleyse $3^{50} \\equiv 3^2 = 9$. Son basamak $9$.',
    },
    {
      k: 'explain',
      text: '**9 kuralının nedeni**: $10 \\equiv 1 \\pmod 9$, öyleyse her $10^k \\equiv 1$. Bir sayı, rakamlarının toplamına mod $9$\'da denktir:\n\n$$\\begin{aligned} 4527 &= 4 \\cdot 10^3 + 5 \\cdot 10^2 + 2 \\cdot 10 + 7 \\\\ &\\equiv 4 + 5 + 2 + 7 \\pmod 9 \\end{aligned}$$',
      viz: { t: 'table', head: ['Rakam', 'Basamak', 'mod $9$', 'Katkı'], rows: [['$4$', '$1000$', '$1$', '$4$'], ['$5$', '$100$', '$1$', '$5$'], ['$2$', '$10$', '$1$', '$2$'], ['$7$', '$1$', '$1$', '$7$'], ['', '', 'Toplam', '$18 \\equiv 0$']] },
      rule: 'Bir sayı, mod 9\'da rakamları toplamına denktir; çünkü 10 ≡ 1 (mod 9).',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Toplama ve çarpma serbest, ama **bölme** değil. $2 \\cdot 3 \\equiv 2 \\cdot 8 \\pmod{10}$ ($6$ ve $16$), ama $3 \\not\\equiv 8$.\n\nİki yanı $c$ ile sadeleştirmek ancak $\\operatorname{EBOB}(c, n) = 1$ ise geçerlidir. Tahtada: $\\times 2$ hem $3$\'ü hem $8$\'i $6$\'ya götürür.',
      viz: ring(10, { arrows: [[3, 6], [8, 6]], arrowLabel: '×2', tone: (i) => (i === 6 ? 'warn' : i === 3 || i === 8 ? 'info' : undefined) }),
      rule: 'Denklikte sadeleştirme ancak EBOB(c, n) = 1 ise yapılabilir.',
    },
    {
      k: 'quiz',
      text: '$10 \\equiv -1 \\pmod{11}$ olduğunu kullan. $10^k$ mod $11$\'de neye denktir? (Buradan 11 kuralı çıkar: rakamları sağdan $+, -, +, \\dots$ işaretle topla.)',
      options: ['$1$', '$(-1)^k$', '$k$', '$-k$', '$0$'],
      answer: 1,
      why: '$10^k \\equiv (-1)^k$: çift $k$ için $1$, tek $k$ için $-1$. Bu yüzden basamaklar sırayla artı ve eksi işaretle toplanır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1801',
      who: 'Carl Friedrich Gauss',
      text: 'Gauss 24 yaşında yayımladığı *Disquisitiones Arithmeticae* kitabında kalanlarla hesap yapmanın düzenini kurdu. $\\equiv$ işaretini de o getirdi.\n\nÖnceden dağınık olan bölünebilme hileleri, tek bir kuramın sonuçları hâline geldi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'IBAN\'ın denetim basamakları mod $97$ hesabıyla bulunur; yanlış yazılan bir rakam çoğunlukla yakalanır. T.C. kimlik numarasının son iki hanesi mod $10$ hesabıyla üretilir.\n\nTakvim mod $7$ hesabıdır: Pazartesiden $10 \\equiv 3$ gün sonra Perşembe.',
      viz: ring(7, { arrows: [[0, 3]], arrowLabel: '+10', label: (i) => ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'][i], tone: (i) => (i === 0 ? 'info' : i === 3 ? 'acc' : undefined) }),
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $a \\equiv b \\pmod n$: $n \\mid a - b$, kalanlar aynı.\n- Toplama, çarpma, kuvvette kalanlarla hesap yap.\n- Kuvvetlerde döngüyü bul: $7^4 \\equiv 1 \\pmod{10}$.\n\nKarıştırma: bölüm ile kalan; ve denklikte bölme serbest değildir.',
      viz: powRing(7, 10, 5),
    },
  ],
  gens: [
    // remainders: positive, negative, sums and products
    (r, lv) => {
      const n = r.int(3, lv === 1 ? 12 : 30);
      if (lv === 1) {
        const a = r.int(n + 1, 300);
        return numQ({ text: `$${a} \\equiv x \\pmod{${n}}$ ve $0 \\leq x < ${n}$. $x$ kaçtır?`, ans: a % n, wrong: [Math.floor(a / n), n - (a % n), (a % n) + 1, n], sol: [`$${a} = ${Math.floor(a / n)} \\cdot ${n} + ${a % n}$`, `Kalan: $${a % n}$`] });
      }
      if (lv === 2) {
        const a = -r.int(n + 1, 300);
        const x = mod(a, n);
        return numQ({
          text: `$${a} \\equiv x \\pmod{${n}}$ ve $0 \\leq x < ${n}$. $x$ kaçtır?`,
          ans: x,
          wrong: [mod(-a, n), n, x + 1 === n ? x - 1 : x + 1, Math.abs(Math.trunc(a / n))],
          sol: [`Kalan negatif olamaz: $${a} = q \\cdot ${n} + x$, $0 \\leq x < ${n}$.`, `$${a} = ${Math.floor(a / n)} \\cdot ${n} + ${x}$`, `Denetle: $${a} - ${x} = ${a - x}$, $${n}$${ek(n, 'e')} bölünür. $x = ${x}$`],
        });
      }
      const a = r.int(1000, 99999);
      const b = r.int(1000, 99999);
      const c = r.int(100, 9999);
      const ans = mod(mod(a, n) * mod(b, n) + mod(c, n), n);
      return numQ({
        text: `$${tex(a)} \\cdot ${tex(b)} + ${tex(c)}$ sayısının $${n}$${ek(n, 'e')} bölümünden kalan kaçtır?`,
        ans,
        wrong: [mod(mod(a, n) * mod(b, n), n), mod(mod(a, n) + mod(b, n) + mod(c, n), n), mod(ans + 1, n), mod(c, n)].filter((w) => w !== ans),
        sol: [`Kalanlarla çalış: $${tex(a)} \\equiv ${mod(a, n)}$, $${tex(b)} \\equiv ${mod(b, n)}$, $${tex(c)} \\equiv ${mod(c, n)} \\pmod{${n}}$`, `$${mod(a, n)} \\cdot ${mod(b, n)} + ${mod(c, n)} = ${mod(a, n) * mod(b, n) + mod(c, n)}$`, `$${mod(a, n) * mod(b, n) + mod(c, n)} \\equiv ${ans} \\pmod{${n}}$`],
      });
    },
    // remainders of large powers
    (r, lv) => {
      const m = lv === 3 ? r.pick([7, 9, 11, 13]) : 10;
      let a = lv === 3 ? r.int(2, 30) : r.pick([2, 3, 4, 7, 8, 9]);
      while (gcd(a, m) !== 1) a++;
      const k = lv === 1 ? r.int(10, 60) : r.int(100, lv === 2 ? 999 : 9999);
      const cyc = m === 10 && a % 2 === 0 ? cycle(a, m).slice(0) : cycle(a, m);
      const ans = modpow(a, k, m);
      const L = cyc.length;
      const e = k % L || L;
      return numQ({
        text: lv === 3 ? `$${a}^{${k}}$ sayısının $${m}$${ek(m, 'e')} bölümünden kalan kaçtır?` : `$${a}^{${k}}$ sayısının son basamağı kaçtır?`,
        ans,
        wrong: [modpow(a, k + 1, m), modpow(a, k - 1, m), mod(k, m), mod(a, m)].filter((w) => w !== ans),
        sol: [`$${a}^1, ${a}^2, \\dots$ kalanları mod $${m}$: $${cyc.join(', ')}$, sonra tekrar.`, `Döngü uzunluğu $${L}$: $${k} = ${L} \\cdot ${Math.floor((k - e) / L)} + ${e}$`, `$${a}^{${k}} \\equiv ${a}^{${e}} \\equiv ${ans} \\pmod{${m}}$`],
      });
    },
    // the day of the week
    (r, lv) => {
      const s = r.int(0, 6);
      let N: number;
      let Ntex: string;
      let off: number;
      if (lv < 3) {
        N = lv === 1 ? r.int(10, 100) : r.int(100, 2000);
        Ntex = tex(N);
        off = N % 7;
      } else {
        const base = r.pick([2, 3, 10]);
        const k = r.int(10, 200);
        N = 0;
        Ntex = `${base}^{${k}}`;
        off = modpow(base, k, 7);
      }
      if (off === 0) off = 7;
      const right = DAYS[(s + off) % 7];
      const near = [off - 1, off + 1, 0, 7 - off, off + 2].map((o) => DAYS[mod(s + o, 7)]);
      const wrong = [...new Set(near.filter((d) => d !== right))];
      for (const d of DAYS) if (wrong.length < 4 && d !== right && !wrong.includes(d)) wrong.push(d);
      return mcq({
        text: `Bugün ${DAYS[s]}. Bugünden $${Ntex}$ gün sonra haftanın hangi günü olur?`,
        right,
        wrong: wrong.slice(0, 4),
        sol: [N ? `Her 7 günde aynı güne dönülür. $${Ntex} = ${Math.floor(N / 7)} \\cdot 7 + ${N % 7}$` : `$${Ntex}$ sayısının mod $7$ kalanını kuvvet döngüsüyle bul: $${mod(off, 7)}$.`, off === 7 ? `Kalan $0$: tam haftalar geçer, gün değişmez. Yine ${right}.` : `${DAYS[s]} gününden $${off}$ gün ileri: ${right}.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Fermat'nın küçük teoremi
const powTable = (a: number, p: number) => ({
  t: 'table' as const,
  head: ['$k$', ...Array.from({ length: p - 1 }, (_, i) => `$${i + 1}$`)],
  rows: [[`$${a}^k \\bmod ${p}$`, ...Array.from({ length: p - 1 }, (_, i) => (i === p - 2 ? `**${modpow(a, i + 1, p)}**` : String(modpow(a, i + 1, p))))]],
});

const fermat: Lesson = {
  id: 'ileri-fermat-kucuk',
  goal: 'Fermat\'nın küçük teoremini kullanarak büyük kuvvetlerin kalanını bulabilir ve teoremin asallık testindeki yerini açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$2^{10} = 1024$ ve $1024 = 93 \\cdot 11 + 1$. Kalan $1$.\n\n$3^{10} = 59049$ ve $59049 = 5368 \\cdot 11 + 1$. Yine kalan $1$. $11$ asal ve üs $10 = 11 - 1$. Bu bir tesadüf mü?',
      viz: { t: 'table', head: ['$a$', '$a^{10}$', '$a^{10} \\bmod 11$'], rows: [['$2$', '$1024$', '$1$'], ['$3$', '$59049$', '$1$'], ['$4$', '$1048576$', '$1$'], ['$5$', '$9765625$', '$1$']] },
    },
    {
      k: 'explain',
      text: '$p = 7$ al. Sürgüyle $a$\'yı değiştir: $a^1, a^2, \\dots, a^6$ kalanlarına bak.\n\nHangi $a$\'yı seçersen seç, $a^6$ sütunu hep $1$ çıkıyor.',
      viz: { t: 'dyn', param: { label: 'a', min: 1, max: 6, value: 3 }, view: (a) => powTable(a, 7), caption: (a) => `$${a}^6 = ${tex(a ** 6)} \\equiv ${modpow(a, 6, 7)} \\pmod 7$` },
    },
    {
      k: 'explain',
      text: '**Fermat\'nın küçük teoremi**: $p$ asal ve $p \\nmid a$ ise\n\n$$a^{p-1} \\equiv 1 \\pmod{p}$$\n\nİki yanı $a$ ile çarpınca her $a$ için geçerli biçim çıkar: $a^p \\equiv a \\pmod p$. Tahtada $p = 7$.',
      viz: { t: 'table', head: ['$a$', '$0$', '$1$', '$2$', '$3$', '$4$', '$5$', '$6$'], rows: [['$a^7 \\bmod 7$', '0', '1', '2', '3', '4', '5', '6']] },
      rule: 'Fermat: p asal ve p ∤ a ise a^(p−1) ≡ 1 (mod p). Her a için a^p ≡ a (mod p).',
    },
    {
      k: 'quiz',
      text: '$5^6$ sayısının $7$\'ye bölümünden kalan kaçtır?',
      options: ['$5$', '$6$', '$0$', '$1$', '$2$'],
      answer: 3,
      why: '$7$ asal, $7 \\nmid 5$, üs $7 - 1 = 6$. Fermat: $5^6 \\equiv 1$. Denetle: $5^6 = 15625 = 2232 \\cdot 7 + 1$.',
    },
    {
      k: 'example',
      text: '**İspat fikri** ($p = 7$, $a = 3$): $a, 2a, \\dots, 6a$ sayılarının kalanları, $1, 2, \\dots, 6$\'nın bir karışık sırasıdır.',
      viz: { t: 'table', head: ['$k$', '$1$', '$2$', '$3$', '$4$', '$5$', '$6$'], rows: [['$3k \\bmod 7$', '$3$', '$6$', '$2$', '$5$', '$1$', '$4$']] },
      lines: [
        '$ia \\equiv ja$ olsaydı $p \\mid (i - j)a$; $p \\nmid a$ olduğundan $p \\mid i - j$, yani $i = j$.',
        'Öyleyse $a, 2a, \\dots, (p-1)a$ farklı kalanlar verir: $1, \\dots, p - 1$\'in hepsi.',
        'Hepsini çarp: $a^{p-1} \\cdot (p-1)! \\equiv (p-1)! \\pmod p$',
        '$(p-1)!$ sayısının hiçbir çarpanı $p$\'ye bölünmez; sadeleştirilebilir.',
        'Sonuç: $a^{p-1} \\equiv 1 \\pmod p$.',
      ],
    },
    {
      k: 'example',
      text: '$3^{100}$ sayısının $7$\'ye bölümünden kalanı bul. Oynat: kalanlar her $6$ adımda başa döner.',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: 1, max: 24, value: 6 },
        view: (k) => powRing(3, 7, k),
        caption: (k) => `$k = ${k} = 6 \\cdot ${Math.floor(k / 6)} + ${k % 6}$: $3^{${k}} \\equiv 3^{${k % 6}} \\equiv ${modpow(3, k, 7)} \\pmod 7$`,
        play: true,
      },
      lines: [
        'Fermat: $3^6 \\equiv 1 \\pmod 7$.',
        'Üssü $6$\'ya böl: $100 = 6 \\cdot 16 + 4$.',
        '$3^{100} = (3^6)^{16} \\cdot 3^4 \\equiv 1 \\cdot 3^4 = 81$',
        '$81 = 11 \\cdot 7 + 4$: kalan $4$.',
      ],
    },
    {
      k: 'input',
      text: '$2^{100}$ sayısının $13$\'e bölümünden kalan kaçtır?',
      answer: 3,
      hints: ['Fermat: $2^{12} \\equiv 1 \\pmod{13}$', '$100 = 12 \\cdot 8 + 4$'],
      solution: '$2^{100} = (2^{12})^8 \\cdot 2^4 \\equiv 16 \\equiv 3 \\pmod{13}$.',
    },
    {
      k: 'explain',
      text: '**Asallık testi fikri**: $n$ asal ise $2^{n-1} \\equiv 1 \\pmod n$ olmalı. Hesapla; $1$ çıkmazsa $n$ **kesin** asal değildir.\n\n$n = 15$: $2^{14} \\equiv 4 \\pmod{15}$. Demek ki $15$ asal değil; bunu hiçbir bölen bulmadan anladık.',
      viz: { t: 'table', head: ['$k$', '$1$', '$2$', '$3$', '$4$', '$5$', '$6$', '$7$'], rows: [['$2^k \\bmod 15$', '2', '4', '8', '1', '2', '4', '8'], ['$k$', '$8$', '$9$', '$10$', '$11$', '$12$', '$13$', '$14$'], ['$2^k \\bmod 15$', '1', '2', '4', '8', '1', '2', '**4**']] },
      rule: 'a^(n−1) ≢ 1 (mod n) ise n kesin asal değildir (Fermat testi).',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Tersi doğru değil: $2^{n-1} \\equiv 1$ çıkması $n$\'nin asal olduğunu kanıtlamaz. $341 = 11 \\cdot 31$ bileşiktir ama $2^{340} \\equiv 1 \\pmod{341}$.\n\nBöyle sayılara **sahte asal** denir. $561$ gibi bazı sayılar, kendisiyle aralarında asal her taban için testi geçer.',
      viz: { t: 'table', head: ['$n$', '$2^{n-1} \\bmod n$', 'Gerçekte'], rows: [['$13$', '$1$', 'asal'], ['$15$', '$4$', 'bileşik'], ['$341$', '$1$', 'bileşik: $11 \\cdot 31$'], ['$561$', '$1$', 'bileşik: $3 \\cdot 11 \\cdot 17$']] },
    },
    {
      k: 'quiz',
      text: '$n = 91$ için $2^{90} \\equiv 64 \\pmod{91}$ hesaplandı. Hangisi doğrudur?',
      options: ['$91$ asaldır.', '$91$ asal olabilir; test geçti.', 'Hiçbir şey söylenemez.', '$91$ kesin asal değildir.', '$91$, $2$\'ye bölünür.'],
      answer: 3,
      why: '$91$ asal olsaydı Fermat\'ya göre kalan $1$ olurdu. $64 \\neq 1$, öyleyse $91$ bileşiktir. Gerçekten $91 = 7 \\cdot 13$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1640 – 1736',
      who: 'Pierre de Fermat, Leonhard Euler',
      text: 'Fermat 1640\'ta bir mektubunda teoremi yazdı ama ispatını göndermedi. Yayımlanan ilk ispat Euler\'in 1736 tarihli çalışmasıdır.\n\nAdındaki "küçük", Fermat\'nın son teoreminden ayırmak içindir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'RSA anahtarı üretirken bilgisayar yüzlerce basamaklı rastgele sayılar dener. Fermat fikrinden gelişen Miller-Rabin testi, bir sayının asal olup olmadığını saniyenin küçük bir kesrinde, çok yüksek güvenle söyler.\n\nBölen aramak bu büyüklükte imkânsız olurdu.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $p$ asal, $p \\nmid a$: $a^{p-1} \\equiv 1 \\pmod p$.\n- Büyük üs: üssü $p - 1$\'e böl, kalan üsle hesapla.\n- Test: $a^{n-1} \\not\\equiv 1$ ise $n$ bileşik.\n\nKarıştırma: test geçmek asallığı kanıtlamaz (sahte asallar).',
      viz: powRing(3, 7, 7),
    },
  ],
  gens: [
    // a^k mod p with Fermat
    (r, lv) => {
      const p = lv === 1 ? r.pick([5, 7]) : lv === 2 ? r.pick([11, 13, 17]) : r.pick([19, 23, 29, 31]);
      let a = r.int(2, lv === 3 ? 60 : p - 1);
      if (a % p === 0) a += 1;
      const k = lv === 1 ? r.int(20, 99) : lv === 2 ? r.int(100, 999) : r.int(1000, 99999);
      const e = k % (p - 1);
      const ans = modpow(a, k, p);
      return numQ({
        text: `$${a}^{${tex(k)}}$ sayısının $${p}$${ek(p, 'e')} bölümünden kalan kaçtır?`,
        ans,
        wrong: [modpow(a, e + 1, p), mod(a, p), 1, modpow(a, k % p, p)].filter((w) => w !== ans),
        sol: [`$${p}$ asal ve $${p} \\nmid ${a}$: $${a}^{${p - 1}} \\equiv 1 \\pmod{${p}}$`, `$${tex(k)} = ${p - 1} \\cdot ${Math.floor(k / (p - 1))} + ${e}$`, `$${a}^{${tex(k)}} \\equiv ${a}^{${e}} \\equiv ${ans} \\pmod{${p}}$`],
      });
    },
    // the Fermat test for base 2
    (r, lv) => {
      const n = r.pick(lv === 1 ? [9, 15, 21, 7, 11, 13] : lv === 2 ? [25, 27, 33, 35, 39, 17, 19, 23] : [45, 49, 51, 55, 57, 63, 65, 77, 85, 87, 91, 29, 31, 37, 41, 43]);
      const ans = modpow(2, n - 1, n);
      const cyc = cycle(2, n);
      const t = cyc.indexOf(1) + 1;
      return numQ({
        text: `Fermat testi: $2^{${n - 1}}$ sayısının $${n}$${ek(n, 'e')} bölümünden kalan kaçtır? (Sonuca göre $${n}$ hakkında ne söylenir, düşün.)`,
        ans,
        wrong: [ans === 1 ? 2 : 1, modpow(2, n, n), mod(ans + 1, n), n - 1].filter((w) => w !== ans),
        sol: [
          `$2$\'nin kuvvetleri mod $${n}$: $${cyc.slice(0, 8).join(', ')}${cyc.length > 8 ? ', \\dots' : ''}$`,
          t > 0 ? `$2^{${t}} \\equiv 1$; $${n - 1} = ${t} \\cdot ${Math.floor((n - 1) / t)} + ${(n - 1) % t}$` : 'Kuvvetleri sırayla çarparak hesapla.',
          `$2^{${n - 1}} \\equiv ${ans} \\pmod{${n}}$`,
          ans === 1 ? `Kalan $1$: test geçti; $${n}$ asal olabilir${isPrime(n) ? ' (gerçekten asal)' : ''}.` : `Kalan $1$ değil: $${n}$ kesin asal değildir.`,
        ],
      });
    },
    // inverses and linear congruences with Fermat
    (r, lv) => {
      const p = lv === 1 ? r.pick([5, 7, 11]) : r.pick([11, 13, 17, 19, 23]);
      const a = r.int(2, p - 1);
      const x = inv(a, p);
      if (lv < 3)
        return numQ({
          text: `$${a} \\cdot x \\equiv 1 \\pmod{${p}}$ ve $1 \\leq x < ${p}$. $x$ kaçtır? (İpucu: Fermat\'ya göre $${a}^{${p - 2}} \\cdot ${a} \\equiv 1$.)`,
          ans: x,
          wrong: [p - x, mod(x + 1, p) || 1, a, mod(p - a, p)].filter((w) => w !== x),
          sol: [`$x \\equiv ${a}^{${p - 2}} \\pmod{${p}}$`, `Hesapla: $${a}^{${p - 2}} \\equiv ${x}$`, `Denetle: $${a} \\cdot ${x} = ${a * x} \\equiv 1 \\pmod{${p}}$`],
        });
      const b = r.int(1, p - 1);
      const sol = mod(b * x, p);
      return numQ({
        text: `$${a}x \\equiv ${b} \\pmod{${p}}$ ve $0 \\leq x < ${p}$. $x$ kaçtır?`,
        ans: sol,
        wrong: [x, mod(b - a, p), mod(b * a, p), mod(sol + 1, p)].filter((w) => w !== sol),
        sol: [`Önce $${a}$${ek(a, 'in')} tersi: $${a}^{${p - 2}} \\equiv ${x}$, çünkü $${a} \\cdot ${x} \\equiv 1$.`, `İki yanı $${x}$ ile çarp: $x \\equiv ${b} \\cdot ${x} = ${b * x} \\equiv ${sol}$`, `Denetle: $${a} \\cdot ${sol} = ${a * sol} \\equiv ${b} \\pmod{${p}}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Euler'in phi fonksiyonu
const eulerPhi: Lesson = {
  id: 'ileri-euler-phi',
  goal: 'φ(n) değerini hesaplayabilir, φ(pq) = (p − 1)(q − 1) eşitliğini ispatlayabilir ve Euler teoremiyle kuvvetlerin kalanını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Fermat teoremi yalnız asal modülde çalışır. Peki mod $10$\'da, mod $12$\'de bir kuvvet döngüsü var mı? Döngünün uzunluğu neye bağlı?\n\nÖnce şunu say: $1$\'den $12$\'ye kadar kaç sayının $12$ ile ortak böleni yalnız $1$\'dir?',
      viz: coprimeGrid(12, 6),
    },
    {
      k: 'explain',
      text: '$\\operatorname{EBOB}(a, n) = 1$ ise $a$ ile $n$ **aralarında asal**dır.\n\n**Euler\'in phi fonksiyonu**: $\\varphi(n)$ ("fi n" diye okunur), $1, 2, \\dots, n$ içinde $n$ ile aralarında asal olanların sayısıdır. $12$ için: $1, 5, 7, 11$; yani $\\varphi(12) = 4$. Oynat: $n$ büyürken yeşilleri say.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 2, max: 30, value: 12 },
        view: (n) => numGrid(n, 10, (i) => (gcd(i, n) === 1 ? 'ok' : 'dim'), 3),
        caption: (n) => `$\\varphi(${n}) = ${phi(n)}$${phi(n) === n - 1 ? `: $${n}$ asal.` : ''}`,
        play: true,
      },
      rule: 'φ(n): 1\'den n\'ye kadar, n ile aralarında asal olan sayıların sayısı.',
    },
    {
      k: 'quiz',
      text: '$\\varphi(10)$ kaçtır?',
      options: ['$5$', '$9$', '$4$', '$3$', '$6$'],
      answer: 2,
      why: '$10$ ile aralarında asal olanlar: $1, 3, 7, 9$. Dört tane. $5$, tek sayıları saymaktan gelir; ama $5$ ile $10$\'un ortak böleni $5$\'tir.',
    },
    {
      k: 'explain',
      text: '$p$ asal ise $1, \\dots, p - 1$\'in hepsi $p$ ile aralarında asaldır: $\\varphi(p) = p - 1$.\n\n$p^k$ için yalnız $p$\'nin katları dışarıda kalır; onlar $p^{k-1}$ tanedir: $\\varphi(p^k) = p^k - p^{k-1}$. Örnek: $\\varphi(9) = 9 - 3 = 6$.',
      viz: coprimeGrid(9, 3),
      rule: 'p asal ise φ(p) = p − 1 ve φ(pᵏ) = pᵏ − pᵏ⁻¹.',
    },
    {
      k: 'example',
      text: '**Teorem.** $p \\neq q$ asal ise $\\varphi(pq) = (p - 1)(q - 1)$.',
      viz: numGrid(15, 5, (i) => (i === 15 ? 'err' : i % 3 === 0 ? 'info' : i % 5 === 0 ? 'vio' : 'ok')),
      lines: [
        '$1, \\dots, pq$ arasında $pq$ sayı var.',
        '$p$\'nin katları: $p, 2p, \\dots, qp$: $q$ tane. $q$\'nun katları: $p$ tane.',
        'İkisinin de katı olan yalnız $pq$: iki kez çıkarılmış, bir kez geri ekle.',
        '$\\varphi(pq) = pq - q - p + 1 = (p - 1)(q - 1)$',
        'Denetle: $\\varphi(15) = 15 - 5 - 3 + 1 = 8 = 2 \\cdot 4$ (tahtada yeşiller).',
      ],
    },
    {
      k: 'input',
      text: '$\\varphi(35)$ kaçtır?',
      answer: 24,
      hints: ['$35 = 5 \\cdot 7$, iki farklı asal.', '$(5 - 1)(7 - 1)$'],
      solution: '$\\varphi(35) = (5 - 1)(7 - 1) = 4 \\cdot 6 = 24$.',
    },
    {
      k: 'explain',
      text: '**Euler teoremi**: $\\operatorname{EBOB}(a, n) = 1$ ise $a^{\\varphi(n)} \\equiv 1 \\pmod n$. Fermat, $n = p$ olan özel durumdur.\n\nSürgüyle $a$\'yı değiştir ($n = 10$, $\\varphi(10) = 4$). Aralarında asal $a$ için $a^4$ hep $1$ ile biter.',
      viz: {
        t: 'dyn',
        param: { label: 'a', min: 1, max: 9, value: 3 },
        view: (a) => ({ t: 'table', head: ['$k$', '$1$', '$2$', '$3$', '$4$'], rows: [[`$${a}^k \\bmod 10$`, ...[1, 2, 3, 4].map((k) => String(modpow(a, k, 10)))]] }),
        caption: (a) => (gcd(a, 10) === 1 ? `$\\operatorname{EBOB}(${a}, 10) = 1$: $${a}^4 \\equiv 1$.` : `$\\operatorname{EBOB}(${a}, 10) = ${gcd(a, 10)}$: teorem geçerli değil.`),
      },
      rule: 'Euler: EBOB(a, n) = 1 ise a^φ(n) ≡ 1 (mod n).',
    },
    {
      k: 'example',
      text: '$7^{222}$ sayısının son basamağını bul.',
      viz: powRing(7, 10, 6),
      lines: [
        '$\\operatorname{EBOB}(7, 10) = 1$ ve $\\varphi(10) = 4$: $7^4 \\equiv 1 \\pmod{10}$.',
        '$222 = 4 \\cdot 55 + 2$',
        '$7^{222} = (7^4)^{55} \\cdot 7^2 \\equiv 49 \\equiv 9$',
        'Son basamak $9$.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Koşul önemli: $\\operatorname{EBOB}(a, n) \\neq 1$ ise teorem çalışmaz. $2^4 = 16 \\equiv 6 \\pmod{10}$, $1$ değil.\n\n$\\varphi(ab) = \\varphi(a)\\varphi(b)$ yalnız $a$ ile $b$ aralarında asal ise doğrudur: $\\varphi(4) = 2$ ama $\\varphi(2) \\cdot \\varphi(2) = 1$.',
      viz: { t: 'table', head: ['$k$', '$1$', '$2$', '$3$', '$4$'], rows: [['$2^k \\bmod 10$', '2', '4', '8', '**6**']] },
    },
    {
      k: 'quiz',
      text: '$\\varphi(36)$ kaçtır?',
      options: ['$18$', '$12$', '$24$', '$35$', '$6$'],
      answer: 1,
      why: '$36 = 4 \\cdot 9$, $4$ ile $9$ aralarında asal. $\\varphi(4) = 2$, $\\varphi(9) = 6$, çarpım $12$. $18$ yalnız çift sayıları atmaktan, $24$ yalnız $3$\'ün katlarını atmaktan gelir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1763',
      who: 'Leonhard Euler',
      text: 'Euler, Fermat\'nın teoremini asal olmayan modüllere genişletti ve bu sayma fonksiyonunu tanımladı.\n\n$\\varphi$ harfini sonradan Gauss kullandı (1801). Fonksiyon bugün "Euler\'in phi fonksiyonu" diye anılır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'RSA\'nın kalbinde $\\varphi(n) = (p - 1)(q - 1)$ vardır. $n = pq$ herkese açıktır ama $\\varphi(n)$ gizlidir.\n\n$\\varphi(n)$\'yi bilen, $p + q = n - \\varphi(n) + 1$ eşitliğinden $p$ ve $q$\'yu bulur; bu yüzden $\\varphi(n)$ asla paylaşılmaz.',
      viz: { t: 'table', rows: [['Açık: $n = 15$. Sızan: $\\varphi(n) = 8$'], ['$p + q = 15 - 8 + 1 = 8$'], ['$pq = 15$, $p + q = 8$: $p = 3$, $q = 5$']] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\varphi(n)$: $1..n$ içinde $n$ ile aralarında asal olanlar.\n- $\\varphi(p) = p - 1$, $\\varphi(pq) = (p-1)(q-1)$.\n- Euler: $\\operatorname{EBOB}(a, n) = 1$ ise $a^{\\varphi(n)} \\equiv 1 \\pmod n$.\n\nKarıştırma: $\\varphi(n)$ ile $n$\'nin asal bölen sayısı.',
    },
  ],
  gens: [
    // compute φ(n)
    (r, lv) => {
      let n: number;
      if (lv === 1) {
        const p = r.pick([3, 5, 7, 11, 13]);
        const q = r.pick([2, 3, 5, 7, 11, 13, 17].filter((x) => x !== p));
        n = r.bool() ? p * q : r.pick([17, 19, 23, 29, 31, 37]);
      } else if (lv === 2) n = r.int(20, 100);
      else n = r.pick([2, 3, 5]) ** r.int(2, 4) * r.pick([1, 3, 5, 7, 11].filter((x) => x !== 3));
      const fs: [number, number][] = [];
      let m = n;
      for (let p = 2; p * p <= m; p++)
        if (m % p === 0) {
          let k = 0;
          while (m % p === 0) {
            m /= p;
            k++;
          }
          fs.push([p, k]);
        }
      if (m > 1) fs.push([m, 1]);
      const f = phi(n);
      const fact = fs.map(([p, k]) => (k > 1 ? `${p}^{${k}}` : `${p}`)).join(' \\cdot ');
      return numQ({
        text: `$\\varphi(${n})$ kaçtır?`,
        ans: f,
        wrong: [n - 1, n - fs.length, fs.reduce((x, [p]) => x * (p - 1), 1), Math.floor(n / 2)].filter((w) => w !== f),
        sol: fs.length === 1 && fs[0][1] === 1 ? [`$${n}$ asal: $1, \\dots, ${n - 1}$ sayılarının hepsi $${n}$ ile aralarında asal.`, `$\\varphi(${n}) = ${n} - 1 = ${f}$`] : [`$${n} = ${fact}$`, ...fs.map(([p, k]) => `$\\varphi(${p}${k > 1 ? `^{${k}}` : ''}) = ${p ** k - p ** (k - 1)}$`), `Aralarında asal çarpanların $\\varphi$\'leri çarpılır: $\\varphi(${n}) = ${f}$`],
      });
    },
    // powers modulo n with Euler
    (r, lv) => {
      const n = lv === 1 ? 10 : r.pick([12, 14, 15, 20, 21, 26, 35]);
      let a = r.int(2, lv === 3 ? 99 : 9);
      while (gcd(a, n) !== 1) a++;
      const k = lv === 1 ? r.int(20, 200) : r.int(100, lv === 2 ? 999 : 99999);
      const f = phi(n);
      const e = k % f;
      const ans = modpow(a, k, n);
      return numQ({
        text: n === 10 ? `$${a}^{${tex(k)}}$ sayısının son basamağı kaçtır?` : `$${a}^{${tex(k)}}$ sayısının $${n}$${ek(n, 'e')} bölümünden kalan kaçtır?`,
        ans,
        wrong: [modpow(a, k % (n - 1), n), modpow(a, e + 1, n), 1, mod(a, n)].filter((w) => w !== ans),
        sol: [`$\\operatorname{EBOB}(${a}, ${n}) = 1$ ve $\\varphi(${n}) = ${f}$: $${a}^{${f}} \\equiv 1 \\pmod{${n}}$`, `$${tex(k)} = ${f} \\cdot ${Math.floor(k / f)} + ${e}$`, `$${a}^{${tex(k)}} \\equiv ${a}^{${e}} \\equiv ${ans} \\pmod{${n}}$`],
      });
    },
    // breaking n = pq when φ(n) is known
    (r, lv) => {
      const ps = lv === 1 ? [3, 5, 7, 11, 13] : lv === 2 ? [7, 11, 13, 17, 19, 23] : [17, 19, 23, 29, 31, 37, 41, 43];
      const p = r.pick(ps);
      const q = r.pick(ps.filter((x) => x !== p));
      const n = p * q;
      const f = (p - 1) * (q - 1);
      const s = p + q;
      const big = Math.max(p, q);
      if (lv < 3)
        return numQ({
          text: `$n = pq$ ($p$, $q$ farklı asallar) ve $n = ${n}$, $\\varphi(n) = ${f}$ olduğu biliniyor. $p + q$ kaçtır?`,
          ans: s,
          wrong: [n - f, n - f - 1, s + 2, f / 2],
          sol: ['$\\varphi(n) = (p - 1)(q - 1) = pq - p - q + 1 = n - (p + q) + 1$', `$p + q = n - \\varphi(n) + 1 = ${n} - ${f} + 1 = ${s}$`],
        });
      return numQ({
        text: `$n = pq$ ($p$, $q$ farklı asallar), $n = ${n}$ ve $\\varphi(n) = ${f}$. Büyük olan asal çarpan kaçtır?`,
        ans: big,
        wrong: [Math.min(p, q), s, n - f, big + 2],
        sol: [`$p + q = n - \\varphi(n) + 1 = ${s}$`, `$p$ ve $q$, $t^2 - ${s}t + ${n} = 0$ denkleminin kökleridir.`, `Kökler: $${Math.min(p, q)}$ ve $${big}$. Büyük olan $${big}$.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- RSA
/** b^e mod n shown by repeated squaring, in at most three lines */
function powSteps(b: number, e: number, n: number): string[] {
  const sq: string[] = [];
  const used: string[] = [];
  for (let k = 1; k <= e; k *= 2) {
    sq.push(`${b}^{${k}} \\equiv ${modpow(b, k, n)}`);
    if (e & k) used.push(`${b}^{${k}}`);
  }
  return [`Kareler (mod $${n}$): $${sq.join(', \\; ')}$`, `$${e}$ üssünü ikinin kuvvetlerine ayır: $${b}^{${e}} = ${used.join(' \\cdot ')}$`, `Çarp ve mod al: $${b}^{${e}} \\equiv ${modpow(b, e, n)} \\pmod{${n}}$`];
}

/** small RSA keys */
function rsaKey(r: { pick<T>(l: readonly T[]): T }, lv: 1 | 2 | 3) {
  const ps = lv === 1 ? [3, 5, 7, 11] : lv === 2 ? [5, 7, 11, 13, 17] : [11, 13, 17, 19, 23, 29];
  for (;;) {
    const p = r.pick(ps);
    const q = r.pick(ps);
    if (p === q) continue;
    const f = (p - 1) * (q - 1);
    const es = [3, 5, 7, 11, 13, 17].filter((e) => e < f && gcd(e, f) === 1);
    if (!es.length) continue;
    const e = r.pick(es);
    const d = inv(e, f);
    // every message is a fixed point when e - 1 is a multiple of lcm(p - 1, q - 1)
    if (d === e || (e - 1) % (f / gcd(p - 1, q - 1)) === 0) continue;
    return { p, q, n: p * q, f, e, d };
  }
}

const rsa: Lesson = {
  id: 'ileri-rsa',
  goal: 'Küçük sayılarla bir RSA anahtarı kurabilir, bir mesajı şifreleyip çözebilir ve yöntemin neden çalıştığını açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Kilidi açık bir kutu düşün: herkes içine mektup atıp kilidi kapatabilir. Ama anahtar yalnız sende; açan yalnız sensin.\n\n**Açık anahtarlı şifreleme** budur: şifreleme yöntemi herkese açık, çözme anahtarı gizli. Daha önce hiç buluşmamış iki kişi güvenle haberleşebilir.',
    },
    {
      k: 'explain',
      text: 'Anahtar kurma:\n\n- İki asal seç: $p$, $q$. $n = pq$.\n- $\\varphi(n) = (p - 1)(q - 1)$ hesapla.\n- $\\operatorname{EBOB}(e, \\varphi(n)) = 1$ olan bir $e$ seç.\n- $e \\cdot d \\equiv 1 \\pmod{\\varphi(n)}$ olan $d$\'yi bul.\n\n**Açık anahtar**: $(n, e)$. **Gizli anahtar**: $d$. Tahtada küçük bir örnek.',
      viz: { t: 'table', head: ['Adım', 'Örnek'], rows: [['İki asal', '$p = 3$, $q = 11$'], ['$n = pq$', '$33$'], ['$\\varphi(n)$', '$2 \\cdot 10 = 20$'], ['$e$', '$3$, çünkü $\\operatorname{EBOB}(3, 20) = 1$'], ['$d$', '$7$, çünkü $3 \\cdot 7 = 21 \\equiv 1$']] },
      rule: 'RSA anahtarı: n = pq, φ = (p−1)(q−1), EBOB(e, φ) = 1, e·d ≡ 1 (mod φ). Açık: (n, e). Gizli: d.',
    },
    {
      k: 'explain',
      text: 'Mesaj $m$ bir sayıdır ($0 \\leq m < n$).\n\n- Şifrele: $c = m^e \\bmod n$\n- Çöz: $m = c^d \\bmod n$\n\nŞifreleyen yalnız $n$ ve $e$\'yi bilir. Çözmek için $d$ gerekir. Oynat: $n = 33$, $e = 3$, $d = 7$ ile her mesaj geri gelir.',
      viz: {
        t: 'dyn',
        param: { label: 'm', min: 0, max: 32, value: 5 },
        view: (m) => ({ t: 'table', head: ['Mesaj $m$', '$c = m^3 \\bmod 33$', '$c^7 \\bmod 33$'], rows: [[`$${m}$`, `$${modpow(m, 3, 33)}$`, `$${modpow(modpow(m, 3, 33), 7, 33)}$`]] }),
        caption: (m) => `$${m}^3 = ${m ** 3} \\equiv ${modpow(m, 3, 33)}$; $${modpow(m, 3, 33)}^7 \\equiv ${m} \\pmod{33}$: mesaj geri geldi.`,
        play: true,
      },
      rule: 'Şifreleme c = mᵉ mod n; çözme m = cᵈ mod n.',
    },
    {
      k: 'quiz',
      text: 'Örnek anahtar: $p = 5$, $q = 11$. $n$ ve $\\varphi(n)$ kaçtır?',
      options: ['$n = 55$, $\\varphi = 54$', '$n = 16$, $\\varphi = 40$', '$n = 55$, $\\varphi = 40$', '$n = 55$, $\\varphi = 44$', '$n = 50$, $\\varphi = 40$'],
      answer: 2,
      why: '$n = 5 \\cdot 11 = 55$. $\\varphi(55) = (5 - 1)(11 - 1) = 4 \\cdot 10 = 40$. $54$, $n$\'yi asal sanmaktan gelir.',
    },
    {
      k: 'example',
      text: '$e = 3$ seç ($\\operatorname{EBOB}(3, 40) = 1$). Gizli anahtar $d$\'yi bul: $3d \\equiv 1 \\pmod{40}$.',
      viz: euclidTable(40, 3),
      lines: [
        'Öklid: $40 = 13 \\cdot 3 + 1$',
        'Geri yerine koy: $1 = 40 - 13 \\cdot 3$',
        'Mod $40$\'ta: $3 \\cdot (-13) \\equiv 1$',
        '$-13 \\equiv 27 \\pmod{40}$, öyleyse $d = 27$.',
        'Denetle: $3 \\cdot 27 = 81 = 2 \\cdot 40 + 1$.',
      ],
    },
    {
      k: 'example',
      text: 'Mesaj $m = 7$. Şifrele ve geri çöz ($n = 55$, $e = 3$, $d = 27$).',
      viz: { t: 'table', head: ['$k$', '$1$', '$2$', '$4$', '$8$', '$16$'], rows: [['$13^k \\bmod 55$', '13', '4', '16', '36', '31'], ['$27$ içinde', '✓', '✓', '—', '✓', '✓']] },
      lines: [
        'Şifrele: $7^3 = 343 = 6 \\cdot 55 + 13$, yani $c = 13$.',
        'Çöz: $13^{27} \\bmod 55$. Kareleri al: $13^2 \\equiv 4$, $13^4 \\equiv 16$, $13^8 \\equiv 36$, $13^{16} \\equiv 31$.',
        '$27 = 16 + 8 + 2 + 1$: $13^{27} \\equiv 31 \\cdot 36 \\cdot 4 \\cdot 13$',
        '$31 \\cdot 36 = 1116 \\equiv 16$; $16 \\cdot 4 = 64 \\equiv 9$; $9 \\cdot 13 = 117 \\equiv 7$',
        'Çözülen mesaj $7$: baştaki mesaj geri geldi.',
      ],
    },
    {
      k: 'input',
      text: 'Aynı açık anahtarla ($n = 55$, $e = 3$) $m = 4$ mesajını şifrele. $c$ kaçtır?',
      answer: 9,
      hints: ['$c = 4^3 \\bmod 55$', '$4^3 = 64$'],
      solution: '$4^3 = 64 = 1 \\cdot 55 + 9$, öyleyse $c = 9$.',
    },
    {
      k: 'explain',
      text: '**Neden çalışır?** $ed \\equiv 1 \\pmod{\\varphi}$, yani $ed = 1 + k\\varphi$. O zaman\n\n$$\\begin{aligned} c^d &\\equiv m^{ed} = m \\cdot (m^{\\varphi})^k \\\\ &\\equiv m \\cdot 1^k = m \\pmod n \\end{aligned}$$\n\nSon adım Euler teoremidir ($\\operatorname{EBOB}(m, n) = 1$ iken; diğer durumda da sonuç doğru çıkar). Tahtada $ed = 81$, $n = 55$.',
      viz: { t: 'table', head: ['$m$', '$2$', '$5$', '$7$', '$11$'], rows: [['$m^{81} \\bmod 55$', '2', '5', '7', '11']] },
      rule: 'RSA çalışır: ed = 1 + kφ olduğundan m^(ed) ≡ m (mod n) (Euler teoremi).',
    },
    {
      k: 'explain',
      text: '**Neden güvenli?** $n$ ve $e$ herkese açık. $d$\'yi bulmak için $\\varphi(n)$, onun için de $p$ ve $q$ gerekir.\n\n$55 = 5 \\cdot 11$ kolay. Ama yüzlerce basamaklı bir $n$\'yi çarpanlarına ayırmanın bilinen hızlı bir yolu yok. Çarpmak kolay, geri ayırmak zor: güvenlik bu farka dayanır.',
      viz: { t: 'table', head: ['$n$', 'Deneme bölmesi: $\\sqrt{n}$'], rows: [['$55$', '$\\approx 7$'], ['$\\approx 10^{10}$', '$\\approx 10^{5}$'], ['$\\approx 10^{100}$', '$\\approx 10^{50}$'], ['$\\approx 10^{600}$', '$\\approx 10^{300}$']] },
    },
    {
      k: 'quiz',
      text: 'Bir saldırgan açık anahtardaki $n = 55$ sayısını $5 \\cdot 11$ diye ayırıyor. Ne olur?',
      options: ['Hiçbir şey; $d$ yine gizli kalır.', 'Yalnız $e$\'yi öğrenir.', '$\\varphi(n) = 40$\'ı hesaplar, $3d \\equiv 1$ denkleminden $d = 27$\'yi bulur ve her mesajı çözer.', 'Yalnız mesajın uzunluğunu öğrenir.', 'Yeni bir mesaj şifreleyemez.'],
      answer: 2,
      why: '$p$ ve $q$ bilinince $\\varphi(n)$ ve oradan Bezout ile $d$ hemen bulunur. RSA\'nın bütün güvenliği $n$\'nin çarpanlarına ayrılamamasına dayanır. $e$ zaten herkese açıktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1977',
      who: 'Rivest, Shamir ve Adleman',
      text: 'MIT\'den Rivest, Shamir ve Adleman yöntemi 1977\'de yayımladı; adı baş harflerinden gelir. İngiliz istihbaratında Clifford Cocks 1973\'te benzer bir sistem bulmuştu, ama bu 1997\'ye kadar gizli tutuldu.\n\nBinlerce yıl "saf merak" sayılan asallar birden çok değerli oldu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Web sitelerinin kimlik sertifikaları, e-imza ve yazılım güncellemelerinin imzası RSA ile doğrulanır. Gerçek anahtarlarda $n$ 600 basamaktan uzundur.\n\nGerçekte mesaj olduğu gibi şifrelenmez: önce rastgele dolguyla büyütülür. Yoksa $m^e < n$ gibi küçük durumlar şifreyi kolay çözdürür. Tahtada $m^3 < 55$ ise $c$\'nin küp kökü $m$.',
      viz: { t: 'table', head: ['$m$', '$m^3$', '$c = m^3 \\bmod 55$'], rows: [['$2$', '$8$', '$8$'], ['$3$', '$27$', '$27$'], ['$4$', '$64$', '$9$']] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $n = pq$, $\\varphi = (p-1)(q-1)$, $ed \\equiv 1 \\pmod{\\varphi}$.\n- $c = m^e \\bmod n$, $m = c^d \\bmod n$.\n- Güvenlik: $n$\'yi çarpanlarına ayırmanın zorluğu.\n\nKarıştırma: $d$, mod $n$\'de değil mod $\\varphi(n)$\'de $e$\'nin tersidir.',
      viz: { t: 'table', rows: [['Açık', '$n = 55$, $e = 3$'], ['Gizli', '$p = 5$, $q = 11$, $\\varphi = 40$, $d = 27$'], ['Şifrele', '$7^3 \\bmod 55 = 13$'], ['Çöz', '$13^{27} \\bmod 55 = 7$']] },
    },
  ],
  gens: [
    // find the private key d
    (r, lv) => {
      const k = rsaKey(r, lv);
      return numQ({
        text: `RSA: $p = ${k.p}$, $q = ${k.q}$, $e = ${k.e}$. Gizli anahtar $d$ kaçtır? ($0 < d < \\varphi(n)$)`,
        ans: k.d,
        wrong: [inv(k.e, k.n) || k.d + 1, k.f - k.d, k.d + k.f / 2 === k.d ? k.d + 2 : (k.d + k.f / 2) % k.f, k.f / k.e === Math.floor(k.f / k.e) ? k.f / k.e : k.e + 1].filter((w) => w > 0 && w !== k.d),
        sol: [`$n = ${k.n}$, $\\varphi = (${k.p} - 1)(${k.q} - 1) = ${k.f}$`, `$${k.e} \\cdot d \\equiv 1 \\pmod{${k.f}}$: Öklid ve geri yerine koyma.`, `$d = ${k.d}$. Denetle: $${k.e} \\cdot ${k.d} = ${k.e * k.d} = ${Math.floor((k.e * k.d) / k.f)} \\cdot ${k.f} + 1$`],
      });
    },
    // encrypt
    (r, lv) => {
      const k = rsaKey(r, lv);
      let m = r.int(2, k.n - 2);
      while (modpow(m, k.e, k.n) === m) m = r.int(2, k.n - 2);
      const c = modpow(m, k.e, k.n);
      return numQ({
        text: `Açık anahtar $(n, e) = (${k.n}, ${k.e})$. $m = ${m}$ mesajını şifrele: $c = m^e \\bmod n$ kaçtır?`,
        ans: c,
        wrong: [mod(m * k.e, k.n), modpow(m, k.e - 1, k.n), modpow(m, k.e, k.f), mod(c + 1, k.n)].filter((w) => w !== c),
        sol: [...powSteps(m, k.e, k.n), `Şifreli mesaj $c = ${c}$`],
      });
    },
    // decrypt
    (r, lv) => {
      const k = rsaKey(r, lv);
      let m = r.int(2, k.n - 2);
      while (modpow(m, k.e, k.n) === m) m = r.int(2, k.n - 2);
      const c = modpow(m, k.e, k.n);
      return numQ({
        text: `Gizli anahtar: $n = ${k.n}$, $d = ${k.d}$. Gelen şifreli mesaj $c = ${c}$. Asıl mesaj $m = c^d \\bmod n$ kaçtır?`,
        ans: m,
        wrong: [modpow(c, k.e, k.n), modpow(c, k.d, k.f), mod(c * k.d, k.n), modpow(c, k.d - 1, k.n)].filter((w) => w !== m),
        sol: [...powSteps(c, k.d, k.n), `$m = ${m}$`, `Denetle: $${m}^{${k.e}} \\bmod ${k.n} = ${c}$, şifreli mesaj tutuyor.`],
      });
    },
  ],
};

export default [oklid, bezoutL, asallar, moduler, fermat, eulerPhi, rsa] satisfies Lesson[];
