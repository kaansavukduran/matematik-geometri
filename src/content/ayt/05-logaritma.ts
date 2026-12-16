// AYT · Üstel fonksiyon ve logaritma
import type { Lesson, Rng } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, poly, sgn, tex, tr } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** a negative number in brackets for a product: par(-3) = '(-3)' */
const par = (x: number): string => (x < 0 ? `(${tex(x)})` : tex(x));
/** wrong options: different from the right one and from each other */
const others = (right: string, cands: (string | null)[], n = 4): string[] => {
  const out: string[] = [];
  for (const c of cands) if (c !== null && c !== right && !out.includes(c)) out.push(c);
  return out.slice(0, n);
};
/** x + p as an exponent or an argument: xp(3) = 'x + 3', xp(-2) = 'x - 2', xp(0) = 'x' */
const xp = (p: number): string => poly([1, p]);
/** a coefficient before a bracket: 1 → '', -1 → '-', 3 → '3' */
const cf = (c: number): string => (c === 1 ? '' : c === -1 ? '-' : tex(c));
/** c·(x + p) for a solution line: br(3, 2) = '3(x + 2)', br(4, 0) = '4x' */
const br = (c: number, p: number): string => (p === 0 ? `${cf(c)}x` : c === 1 ? xp(p) : `${cf(c)}(${xp(p)})`);
/** a base in brackets for a power: 3 → '3', 2/3 → '\left(\frac{2}{3}\right)' */
const baseTex = (n: number, d = 1): string => (d === 1 ? String(n) : `\\left(${fr(n, d)}\\right)`);
/** a linear expression in two letters: lin(2, 1, -1) = '2a + b - 1' */
function lin(i: number, j: number, t: number, x = 'a', y = 'b'): string {
  let terms: [number, string][] = [
    [i, x],
    [j, y],
    [t, ''],
  ].filter(([c]) => c !== 0) as [number, string][];
  // '1 - 2a' reads better than '-2a + 1'
  if (terms.length > 1 && terms[0][0] < 0 && t > 0) terms = [terms[terms.length - 1], ...terms.slice(0, -1)];
  if (!terms.length) return '0';
  return terms
    .map(([c, v], k) => {
      const a = Math.abs(c);
      const body = v ? (a === 1 ? v : `${a}${v}`) : String(a);
      return k ? `${c < 0 ? '-' : '+'} ${body}` : `${c < 0 ? '-' : ''}${body}`;
    })
    .join(' ');
}
const range = (a: number, b: number): number[] => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const sum = (xs: number[]): number => xs.reduce((s, x) => s + x, 0);
/** two different items of a list */
function two<T>(r: Rng, list: readonly T[]): [T, T] {
  const s = r.shuffle(list);
  return [s[0], s[1]];
}

// ---------------------------------------------------------------- Üstel fonksiyon
interface Base {
  s: string;
  v: number;
  why: string;
}
/** a base for f(x) = base^x, written in one of several ways */
function someBase(r: Rng, lv: 1 | 2 | 3): Base {
  const a = r.int(2, 7);
  const [p, q] = r.pick([
    [2, 3],
    [3, 4],
    [3, 5],
    [4, 5],
    [5, 7],
    [2, 5],
  ]);
  const d = r.pick([2, 3, 4, 6, 7, 8, 9]);
  const kinds = lv === 1 ? 4 : 9;
  switch (r.int(0, kinds - 1)) {
    case 0:
      return { s: `${a}^{x}`, v: a, why: `taban $${a} > 1$` };
    case 1:
      return { s: `${baseTex(1, a)}^{x}`, v: 1 / a, why: `taban $${fr(1, a)} < 1$` };
    case 2:
      return r.bool() ? { s: `${baseTex(p, q)}^{x}`, v: p / q, why: `taban $${fr(p, q)} < 1$` } : { s: `${baseTex(q, p)}^{x}`, v: q / p, why: `taban $${fr(q, p)} > 1$` };
    case 3:
      return { s: `(0{,}${d})^{x}`, v: d / 10, why: `taban $0{,}${d} < 1$` };
    case 4:
      return { s: `${a}^{-x}`, v: 1 / a, why: `$${a}^{-x} = ${baseTex(1, a)}^{x}$, taban $1$'den küçük` };
    case 5:
      return { s: `${baseTex(1, a)}^{-x}`, v: a, why: `$${baseTex(1, a)}^{-x} = ${a}^{x}$, taban $1$'den büyük` };
    case 6:
      return { s: `${baseTex(p, q)}^{-x}`, v: q / p, why: `$${baseTex(p, q)}^{-x} = ${baseTex(q, p)}^{x}$, taban $1$'den büyük` };
    case 7:
      return { s: `(0{,}${d})^{-x}`, v: 10 / d, why: `$(0{,}${d})^{-x} = ${baseTex(10, d)}^{x}$, taban $1$'den büyük` };
    default:
      return { s: `${p}^{x} \\cdot ${q}^{-x}`, v: p / q, why: `$${p}^{x} \\cdot ${q}^{-x} = ${baseTex(p, q)}^{x}$, taban $1$'den küçük` };
  }
}

const ustel: Lesson = {
  id: 'ayt-ustel',
  goal: 'f(x) = aˣ fonksiyonunun ne zaman artan, ne zaman azalan olduğunu söyleyebilir, grafiğini tanıyabilir ve büyüme ile bozunma sorularını çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir bakteri her saat ikiye bölünüyor. Başta 1 bakteri var. 1 saat sonra 2, 2 saat sonra 4, 3 saat sonra 8 bakteri olur.\n\n$x$ saat sonra kaç bakteri olur? Her saat sayı $2$ ile çarpılır: $2^x$. Bu kez değişken üstte duruyor.',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: 'Bakteri sayısı',
        data: [
          { label: '0. saat', value: 1 },
          { label: '1. saat', value: 2 },
          { label: '2. saat', value: 4 },
          { label: '3. saat', value: 8 },
          { label: '4. saat', value: 16 },
          { label: '5. saat', value: 32 },
        ],
      },
    },
    {
      k: 'explain',
      text: '$a > 0$ ve $a \\ne 1$ olmak üzere $f(x) = a^x$ fonksiyonuna **üstel fonksiyon** denir. $a$ sayısı **taban**dır.\n\nNeden $a > 0$? $(-4)^{1/2} = \\sqrt{-4}$ gerçek sayı değildir. Neden $a \\ne 1$? $1^x$ her zaman $1$ olur; değişen bir şey kalmaz.',
      viz: { t: 'formula', tex: 'f(x) = a^x \\qquad a > 0,\\; a \\ne 1' },
      rule: 'Üstel fonksiyon: $f(x) = a^x$, $a > 0$ ve $a \\ne 1$. Değişken üstte durur.',
    },
    {
      k: 'explain',
      text: 'Sürgüyle tabanı değiştir. $a > 1$ iken $x$ büyüdükçe $a^x$ de büyür: fonksiyon **artan**dır. $0 < a < 1$ iken her adımda $1$\'den küçük bir sayıyla çarparsın; değer küçülür: fonksiyon **azalan**dır.',
      viz: {
        t: 'dyn',
        param: { label: 'a', min: 0.25, max: 4, step: 0.25, value: 2 },
        view: (a) => ({
          t: 'plot',
          x: [-3, 3],
          y: [-1, 8],
          fns: [{ f: (x) => a ** x, label: a === 1 ? 'y = 1' : `y = ${tr(a)}ˣ`, tone: a > 1 ? 'acc' : a < 1 ? 'info' : 'dim' }],
          pts: [{ x: 0, y: 1, label: '(0, 1)', tone: 'warn' }],
        }),
        caption: (a) => (a === 1 ? '$a = 1$: grafik yatay bir doğru. Bu üstel fonksiyon sayılmaz.' : a > 1 ? `$a = ${tex(a)} > 1$: fonksiyon artan.` : `$a = ${tex(a)} < 1$: fonksiyon azalan.`),
      },
      rule: '$a > 1$ ise $a^x$ artandır. $0 < a < 1$ ise $a^x$ azalandır.',
    },
    {
      k: 'quiz',
      text: 'Aşağıdaki fonksiyonlardan hangisi **azalan**dır?',
      options: ['$f(x) = 3^x$', '$f(x) = \\left(\\frac{5}{4}\\right)^x$', '$f(x) = \\left(\\frac{2}{3}\\right)^x$', '$f(x) = \\left(\\frac{1}{2}\\right)^{-x}$', '$f(x) = \\pi^x$'],
      answer: 2,
      why: 'Taban $\\frac{2}{3}$, $0$ ile $1$ arasında: azalan. $\\left(\\frac{1}{2}\\right)^{-x} = 2^x$ olduğu için artandır. $\\pi \\approx 3{,}14 > 1$.',
    },
    {
      k: 'explain',
      text: '$a^0 = 1$ olduğu için her üstel grafik $(0, 1)$ noktasından geçer. Pozitif bir sayının her kuvveti pozitiftir: grafik $x$ ekseninin hep üstündedir, ekseni kesmez.\n\n$2^{-x} = \\left(\\frac{1}{2}\\right)^x$ olduğu için bu iki grafik $y$ eksenine göre simetriktir.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-1, 8],
        fns: [
          { f: (x) => 2 ** x, label: 'y = 2ˣ', tone: 'acc' },
          { f: (x) => 0.5 ** x, label: 'y = (1/2)ˣ', tone: 'info' },
        ],
        pts: [{ x: 0, y: 1, label: '(0, 1)', tone: 'warn' }],
      },
      rule: '$f(x) = a^x$ grafiği $(0, 1)$ noktasından geçer ve $x$ ekseninin hep üstündedir. Görüntü kümesi $(0, \\infty)$.',
    },
    {
      k: 'explain',
      text: 'Üstel fonksiyon ya hep artar ya hep azalır. Öyleyse iki farklı $x$ aynı değeri veremez: fonksiyon **birebir**dir. Yatay bir doğru grafiği en çok bir kez keser.\n\nBu yüzden $a^m = a^n$ ise $m = n$ olur. $2^{x + 1} = 2^5$ ise $x + 1 = 5$, yani $x = 4$.',
      viz: {
        t: 'plot',
        x: [-3, 4],
        y: [-1, 9],
        fns: [{ f: (x) => 2 ** x, label: 'y = 2ˣ', tone: 'acc' }],
        hlines: [4],
        pts: [{ x: 2, y: 4, label: '(2, 4)', tone: 'warn' }],
      },
      rule: '$a > 0$ ve $a \\ne 1$ ise $a^m = a^n \\iff m = n$ ($\\iff$: ancak ve ancak).',
    },
    {
      k: 'example',
      text: 'Bir kültürde 500 bakteri var. Sayı her 3 saatte ikiye katlanıyor. Buna **üstel büyüme** denir. 12 saat sonra kaç bakteri olur?',
      viz: { t: 'plot', x: [0, 12], y: [0, 9000], fns: [{ f: (x) => 500 * 2 ** (x / 3), label: 'N = 500 · 2^(t/3)', tone: 'acc' }], pts: [{ x: 12, y: 8000, label: '(12, 8000)', tone: 'warn' }], xLabel: 't', yLabel: 'N' },
      lines: [
        '$t$ saatte $\\frac{t}{3}$ kez ikiye katlanır: $N(t) = 500 \\cdot 2^{t/3}$',
        '$t = 12$ için üs: $\\frac{12}{3} = 4$',
        '$N(12) = 500 \\cdot 2^4 = 500 \\cdot 16 = 8000$',
        'Azalma da aynı biçimdedir; çarpan $1$\'den küçüktür. Buna **üstel bozunma** denir.',
        'Yarısı her 5 yılda bozunan madde: $N(t) = N_0 \\cdot \\left(\\frac{1}{2}\\right)^{t/5}$ ($N_0$: başlangıç miktarı)',
      ],
    },
    {
      k: 'quiz',
      text: '$\\left(\\frac{1}{3}\\right)^{a} > \\left(\\frac{1}{3}\\right)^{b}$ olduğuna göre hangisi doğrudur?',
      options: ['$a > b$', '$a < b$', '$a = b$', '$a = -b$', '$a \\cdot b < 0$'],
      answer: 1,
      why: 'Taban $\\frac{1}{3} < 1$: fonksiyon azalan. Azalan fonksiyonda büyük çıktı küçük girdiden gelir: $a < b$. Denetim: $\\frac{1}{3} > \\frac{1}{9}$ ve $1 < 2$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$2^x$ ile $x^2$ farklıdır. $x^2$ için değişken tabanda, $2^x$ için üstte durur. $x = 10$ iken $x^2 = 100$, ama $2^x = 1024$. Üstel fonksiyon sonunda her kuvvet fonksiyonunu geçer.\n\n$-2^x$ ile $(-2)^x$ de aynı değildir: üstel fonksiyonda taban negatif olamaz.',
      viz: {
        t: 'plot',
        x: [-1, 6],
        y: [-1, 40],
        fns: [
          { f: (x) => 2 ** x, label: 'y = 2ˣ', tone: 'acc' },
          { f: (x) => x * x, label: 'y = x²', tone: 'info', dash: true },
        ],
        pts: [
          { x: 2, y: 4, label: '(2, 4)', tone: 'warn' },
          { x: 4, y: 16, label: '(4, 16)', tone: 'warn' },
        ],
      },
    },
    {
      k: 'input',
      text: '$f(x) = a^x$ fonksiyonunun grafiği $(2, 9)$ noktasından geçiyor. Buna göre $f(-1)$ kaçtır?',
      answer: '1/3',
      hints: ['$f(2) = a^2 = 9$. Taban pozitif olmalı.', '$a = 3$ ise $f(-1) = 3^{-1}$.'],
      solution: '$a^2 = 9$ ve $a > 0$ olduğu için $a = 3$. $f(-1) = 3^{-1} = \\frac{1}{3}$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1748',
      who: 'Leonhard Euler',
      text: 'Euler 1748\'de Berlin\'de yazdığı kitapta matematiği **fonksiyon** kavramı üzerine kurdu. Üstel fonksiyonu ayrıntılı inceledi.\n\nAynı kitapta üstel fonksiyon ile trigonometriyi bağlayan ünlü formülünü de verdi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bir salgının ilk günlerinde hasta sayısı üstel büyür.\n- Karbon-14\'ün yarısı yaklaşık 5730 yılda bozunur. Arkeologlar kalan miktardan kemiğin yaşını bulur.\n- Bankada bileşik faiz: para her yıl aynı sayıyla çarpılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $f(x) = a^x$; $a > 0$, $a \\ne 1$.\n- $a > 1$: artan. $0 < a < 1$: azalan.\n- Grafik $(0, 1)$ noktasından geçer, $x$ eksenini kesmez.\n- Birebirdir: $a^m = a^n$ ise $m = n$.\n\nKarıştırma: $2^x$ (değişken üstte) ile $x^2$ (değişken tabanda).',
    },
  ],
  gens: [
    // a value of f(x) = a^x (or m·a^x) from a point on the graph
    (r, lv) => {
      const a = r.int(2, 5);
      if (lv === 1) {
        const p = r.pick([1, 2]);
        const q = r.int(3, a <= 3 ? 5 : 4);
        return numQ({
          text: `$f(x) = a^x$ fonksiyonunun grafiği $(${p}, ${a ** p})$ noktasından geçiyor. Buna göre $f(${q})$ kaçtır?`,
          ans: a ** q,
          wrong: [q * a, a ** p * q, q ** a, (a + 1) ** q, a ** (q - 1)],
          sol: [`$f(${p}) = a^{${p}} = ${a ** p}$${p === 2 ? ' ve $a > 0$' : ''}, öyleyse $a = ${a}$`, `$f(${q}) = ${a}^{${q}} = ${a ** q}$`],
        });
      }
      if (lv === 2) {
        const p = r.pick([1, 2]);
        const k = r.pick([1, 2]);
        return fracQ({
          text: `$f(x) = a^x$ fonksiyonunun grafiği $(${p}, ${a ** p})$ noktasından geçiyor. Buna göre $f(-${k})$ kaçtır?`,
          ans: [1, a ** k],
          wrong: [
            [a ** k, 1],
            [1, k * a],
            [k, a],
            [1, a ** (k + 1)],
          ],
          sol: [`$a^{${p}} = ${a ** p}$ ve $a > 0$, öyleyse $a = ${a}$`, `Negatif üs, tersini alır: $${a}^{-${k}} = \\frac{1}{${a}^{${k}}}$`, `$f(-${k}) = ${fr(1, a ** k)}$`],
        });
      }
      const m = r.int(2, 5);
      const b = r.int(2, 4);
      const f1 = m * b;
      const f3 = m * b ** 3;
      return numQ({
        text: `$a > 0$ olmak üzere $f(x) = m \\cdot a^x$ fonksiyonu için $f(1) = ${f1}$ ve $f(3) = ${f3}$ veriliyor. Buna göre $f(2)$ kaçtır?`,
        ans: m * b * b,
        wrong: [(f1 + f3) / 2, f3 - f1, m * b, b * b, m * b ** 4],
        sol: [`$\\frac{f(3)}{f(1)} = \\frac{m a^3}{m a} = a^2 = ${f3 / f1}$`, `$a > 0$, öyleyse $a = ${b}$`, `$f(1) = m \\cdot ${b} = ${f1}$, öyleyse $m = ${m}$`, `$f(2) = ${m} \\cdot ${b}^2 = ${m * b * b}$`],
        hint: 'İki değeri birbirine böl: $m$ sadeleşir.',
      });
    },
    // increasing or decreasing
    (r, lv) => {
      if (lv === 3) {
        const d = r.int(3, 7);
        const c = r.int(-3, 5);
        const mc = c === 0 ? 'm' : `m ${c > 0 ? '-' : '+'} ${Math.abs(c)}`;
        const ms = range(c + 1, c + d - 1);
        const dec = r.bool();
        const text = dec
          ? `$f(x) = \\left(\\frac{${mc}}{${d}}\\right)^x$ fonksiyonu azalan bir üstel fonksiyondur. Buna göre $m$ tam sayısının alabileceği değerlerin toplamı kaçtır?`
          : `$f(x) = \\left(\\frac{${d}}{${mc}}\\right)^x$ fonksiyonu artan bir üstel fonksiyondur. Buna göre $m$ tam sayısının alabileceği değerlerin toplamı kaçtır?`;
        return numQ({
          text,
          ans: sum(ms),
          positive: false,
          wrong: [sum(ms) + c + d, sum(ms) + c, ms.length, sum(ms) + c + c + d, sum(range(c + 1, c + d + 1))],
          sol: [
            dec ? `Azalan üstel fonksiyon: $0 < \\frac{${mc}}{${d}} < 1$` : `Artan üstel fonksiyon: $\\frac{${d}}{${mc}} > 1$; taban pozitif olduğu için $${mc} > 0$`,
            dec ? `$0 < ${mc} < ${d}$` : `Payda paydan küçük olmalı: $0 < ${mc} < ${d}$`,
            `$${c} < m < ${c + d}$: $m \\in \\{${ms.join(', ')}\\}$`,
            `Toplam: $${sum(ms)}$`,
          ],
        });
      }
      const wantDec = r.bool();
      const pool: Base[] = [];
      let right: Base | null = null;
      for (let i = 0; i < 200 && (pool.length < 4 || !right); i++) {
        const b = someBase(r, lv);
        if (b.v === 1) continue;
        const isDec = b.v < 1;
        if (isDec === wantDec) {
          if (!right) right = b;
        } else if (pool.length < 4 && !pool.some((p) => p.s === b.s)) pool.push(b);
      }
      const R = right as Base;
      return mcq({
        text: `Aşağıdaki fonksiyonlardan hangisi **${wantDec ? 'azalan' : 'artan'}**dır?`,
        right: `$f(x) = ${R.s}$`,
        wrong: pool.map((p) => `$f(x) = ${p.s}$`),
        sol: [`$a > 1$ ise artan, $0 < a < 1$ ise azalan.`, `$f(x) = ${R.s}$: ${R.why}. Fonksiyon ${wantDec ? 'azalan' : 'artan'}.`, `Diğerlerinde taban $1$'den ${wantDec ? 'büyük' : 'küçük'}.`],
      });
    },
    // equations with the same base
    (r, lv) => {
      if (lv === 1) {
        const b = r.pick([2, 3, 5]);
        const k = r.int(2, b === 2 ? 7 : b === 3 ? 5 : 4);
        let p = r.int(-3, 3);
        if (p === 0) p = 2;
        return numQ({
          text: `$${b}^{${xp(p)}} = ${b ** k}$ olduğuna göre $x$ kaçtır?`,
          ans: k - p,
          positive: false,
          wrong: [k + p, k, b ** k - p, p - k],
          sol: [`$${b ** k} = ${b}^{${k}}$ yaz.`, `Tabanlar eşit, üsler eşit: $${xp(p)} = ${k}$`, `$x = ${k - p}$`],
        });
      }
      if (lv === 2) {
        for (;;) {
          const b = r.pick([2, 3]);
          const [m, n] = two(r, b === 2 ? [1, 2, 3, 4] : [1, 2, 3]);
          const inv = r.bool();
          const sm = inv ? -m : m;
          const x = r.int(-4, 6);
          const p = r.int(-3, 3);
          const top = sm * (x + p) - n * x;
          if (top % n !== 0) continue;
          const q = top / n;
          if (q === p) continue;
          const L = inv ? `\\left(${fr(1, b ** m)}\\right)^{${xp(p)}}` : `${b ** m}^{${xp(p)}}`;
          const R = `${b ** n}^{${xp(q)}}`;
          const swapped = (sm * q - n * p) / (n - sm);
          return numQ({
            text: `$${L} = ${R}$ olduğuna göre $x$ kaçtır?`,
            ans: x,
            positive: false,
            wrong: [-x, swapped, ((inv ? m : sm) * p - n * q) / (n - (inv ? m : sm)), q - p].filter((v) => Number.isInteger(v)),
            sol: [`İki tarafı da $${b}$ tabanında yaz: $${b}^{${br(sm, p)}} = ${b}^{${br(n, q)}}$`, `Üsler eşit: $${br(sm, p)} = ${br(n, q)}$`, `$${poly([sm, sm * p])} = ${poly([n, n * q])}$`, `$x = ${x}$`],
          });
        }
      }
      const b = r.pick([2, 3]);
      const k = r.pick([1, 2]);
      const t = r.int(1, b === 2 ? 5 : 3);
      const plus = r.bool() || b ** k - 1 === 1;
      const c = plus ? b ** k + 1 : b ** k - 1;
      const N = c * b ** t;
      return numQ({
        text: `$${b}^{x + ${k}} ${plus ? '+' : '-'} ${b}^{x} = ${N}$ olduğuna göre $x$ kaçtır?`,
        ans: t,
        wrong: [t + k, b ** t, t - 1, t + 1, N / b ** k],
        sol: [`$${b}^{x + ${k}} = ${b}^{x} \\cdot ${b ** k}$`, `Ortak çarpan: $${b}^{x}(${b ** k} ${plus ? '+' : '-'} 1) = ${N}$`, `$${b}^{x} \\cdot ${c} = ${N}$, öyleyse $${b}^{x} = ${b ** t}$`, `$x = ${t}$`],
        hint: `$${b}^{x}$ ortak çarpan parantezine al.`,
      });
    },
  ],
};

// ---------------------------------------------------------------- Logaritma nedir?
const logaritma: Lesson = {
  id: 'ayt-logaritma',
  goal: 'log_a b ifadesini "hangi üs?" sorusuyla hesaplayabilir, tanım koşullarını uygulayabilir ve logaritmanın üstel fonksiyonun tersi olduğunu görebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$2^x = 8$ denkleminin çözümü kolay: $x = 3$. Peki $2^x = 10$?\n\n$2^3 = 8$ ve $2^4 = 16$. Çözüm 3 ile 4 arasında; tam sayı değil. Bu sayıyı yazmak için yeni bir ada ihtiyaç var.',
      viz: { t: 'plot', x: [-1, 5], y: [-1, 17], fns: [{ f: (x) => 2 ** x, label: 'y = 2ˣ', tone: 'acc' }], hlines: [10], pts: [{ x: Math.log2(10), y: 10, label: '?', tone: 'warn' }] },
    },
    {
      k: 'explain',
      text: '**Logaritma** şunu sorar: $a$ sayısını hangi üsse yükseltirsem $b$ olur? Yanıta $\\log_a b$ denir. "$a$ tabanına göre $b$\'nin logaritması" diye okunur.\n\n$$\\log_a b = c \\iff a^c = b$$',
      viz: {
        t: 'table',
        head: ['Üslü yazım', 'Logaritma ile'],
        rows: [
          ['$2^3 = 8$', '$\\log_2 8 = 3$'],
          ['$10^2 = 100$', '$\\log_{10} 100 = 2$'],
          ['$3^{-1} = \\frac{1}{3}$', '$\\log_3 \\frac{1}{3} = -1$'],
        ],
      },
      rule: '$\\log_a b = c \\iff a^c = b$. Logaritma üssü bulur.',
    },
    {
      k: 'quiz',
      text: '$\\log_3 81$ kaçtır?',
      options: ['$27$', '$4$', '$3$', '$\\frac{1}{4}$', '$243$'],
      answer: 1,
      why: 'Soru şudur: $3$ hangi üsse yükselirse $81$ olur? $3^4 = 81$, öyleyse yanıt $4$. $27$ yanıtı $81$\'i $3$\'e bölmekten gelir; logaritma bölme değildir.',
    },
    {
      k: 'explain',
      text: 'Üstel fonksiyonda taban pozitif ve $1$\'den farklıydı. Logaritmada da öyle: $a > 0$, $a \\ne 1$. $\\log_1 5$ yoktur, çünkü $1$\'in her kuvveti $1$\'dir.\n\nPozitif tabanın her kuvveti pozitiftir. Öyleyse $b > 0$ olmalı: $\\log_2 (-4)$ tanımsızdır.',
      rule: '$\\log_a b$ tanımlı olması için: $a > 0$, $a \\ne 1$ ve $b > 0$.',
    },
    {
      k: 'explain',
      text: '$a^0 = 1$ olduğu için $\\log_a 1 = 0$.\n\n$a^1 = a$ olduğu için $\\log_a a = 1$.\n\nAynı fikirle $\\log_a a^n = n$: $a$ sayısını $a^n$ yapan üs $n$\'dir.',
      viz: {
        t: 'table',
        head: ['Logaritma', 'Değer', 'Çünkü'],
        rows: [
          ['$\\log_5 1$', '$0$', '$5^0 = 1$'],
          ['$\\log_5 5$', '$1$', '$5^1 = 5$'],
          ['$\\log_5 5^7$', '$7$', '$5^7 = 5^7$'],
        ],
      },
      rule: '$\\log_a 1 = 0$, $\\log_a a = 1$, $\\log_a a^n = n$.',
    },
    {
      k: 'example',
      text: 'Hesapla: $\\log_2 32$, $\\log_5 \\frac{1}{25}$ ve $\\log_9 3$.',
      lines: [
        '$\\log_2 32$: $32 = 2^5$, öyleyse sonuç $5$.',
        '$\\log_5 \\frac{1}{25}$: $\\frac{1}{25} = 5^{-2}$, öyleyse sonuç $-2$.',
        '$\\log_9 3$: $9^c = 3$ olmalı. $9^{1/2} = \\sqrt{9} = 3$, öyleyse sonuç $\\frac{1}{2}$.',
        'Logaritmanın sonucu negatif ya da kesir olabilir.',
      ],
    },
    {
      k: 'quiz',
      text: '$\\log_{(x - 2)}(8 - x)$ ifadesini tanımlı yapan kaç tam sayı $x$ değeri vardır?',
      options: ['$5$', '$3$', '$4$', '$6$', '$2$'],
      answer: 2,
      why: 'Taban: $x - 2 > 0$ ve $x - 2 \\ne 1$, yani $x > 2$ ve $x \\ne 3$. Sayı: $8 - x > 0$, yani $x < 8$. Tam sayılar: $4, 5, 6, 7$. $5$ yanıtı $x \\ne 3$ koşulunu unutmaktan gelir.',
    },
    {
      k: 'explain',
      text: '$f(x) = a^x$ birebirdir ve $(0, \\infty)$ kümesine örtendir; tersi vardır. Ters fonksiyon çıktıdan üssü bulur: $f^{-1}(x) = \\log_a x$.\n\nİki grafik $y = x$ doğrusuna göre simetriktir. Sürgüyle tabanı değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'a', min: 0.25, max: 4, step: 0.25, value: 2 },
        view: (a) => ({
          t: 'plot',
          x: [-3, 6],
          y: [-3, 6],
          fns:
            a === 1
              ? [{ f: (x) => x, label: 'y = x', tone: 'dim', dash: true }]
              : [
                  { f: (x) => a ** x, label: `y = ${tr(a)}ˣ`, tone: 'info' },
                  { f: (x) => Math.log(x) / Math.log(a), label: `y = log${tr(a)} x`, tone: 'acc', from: 0.02 },
                  { f: (x) => x, label: 'y = x', tone: 'dim', dash: true },
                ],
          pts: a === 1 ? [] : [{ x: 1, y: 0, label: '(1, 0)', tone: 'warn' }, { x: 0, y: 1, label: '(0, 1)', tone: 'warn' }],
        }),
        caption: (a) => (a === 1 ? '$a = 1$ olamaz: $1^x$ birebir değildir, tersi yoktur.' : `$a = ${tex(a)}$: $\\log_a x$ ${a > 1 ? 'artan' : 'azalan'}. Grafik $(1, 0)$ noktasından geçer.`),
      },
      rule: '$y = \\log_a x$, $y = a^x$ fonksiyonunun tersidir. Grafiği $(1, 0)$ noktasından geçer; tanım kümesi $(0, \\infty)$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Taban ile sayının yeri önemlidir: $\\log_2 8 = 3$, ama $\\log_8 2 = \\frac{1}{3}$, çünkü $8^{1/3} = 2$.\n\nSonucun negatif olması sorun değildir: $\\log_2 \\frac{1}{8} = -3$. Tanımsız olan, logaritması alınan sayının negatif ya da sıfır olmasıdır.',
    },
    {
      k: 'input',
      text: '$\\log_2(\\log_3 x) = 2$ olduğuna göre $x$ kaçtır?',
      answer: 81,
      hints: ['Dıştaki logaritmadan başla: $\\log_2 A = 2$ ise $A = 2^2$.', 'Öyleyse $\\log_3 x = 4$.'],
      solution: '$\\log_3 x = 2^2 = 4$. Öyleyse $x = 3^4 = 81$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1614',
      who: 'John Napier',
      text: 'İskoç Napier, 20 yıllık bir çalışmayla logaritma tablolarını yayımladı. Gök bilimciler büyük sayıları çarpmak için aylarca uğraşıyordu. Logaritma çarpmayı toplamaya çevirdi; aylar süren hesaplar günlere indi.\n\nBriggs 1617\'de 10 tabanlı tabloları hazırladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bilgi **bit** ile ölçülür. 1024 farklı durumu ayırmak için $\\log_2 1024 = 10$ evet-hayır sorusu gerekir.\n- Deprem büyüklüğü bir logaritmadır: büyüklük 1 artınca yer hareketi 10 kat artar.\n- Kimyada asitlik (pH) logaritmayla ölçülür.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\log_a b = c \\iff a^c = b$: logaritma üssü bulur.\n- Koşullar: $a > 0$, $a \\ne 1$, $b > 0$.\n- $\\log_a 1 = 0$, $\\log_a a = 1$.\n- $y = \\log_a x$ ile $y = a^x$ birbirinin tersidir.\n\nKarıştırma: $\\log_2 8 = 3$ ama $\\log_8 2 = \\frac{1}{3}$.',
    },
  ],
  gens: [
    // compute a logarithm
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([2, 3, 4, 5, 6, 7, 10]);
        const k = r.int(2, a === 2 ? 8 : a <= 5 ? 4 : 3);
        const b = a ** k;
        return fracQ({
          text: `$\\log_{${a}} ${tex(b)}$ kaçtır?`,
          ans: [k, 1],
          wrong: [
            [b, a],
            [k + 1, 1],
            [1, k],
            [k - 1, 1],
          ],
          sol: [`Soru: $${a}$ hangi üsse yükselirse $${tex(b)}$ olur?`, `$${tex(b)} = ${a}^{${k}}$`, `$\\log_{${a}} ${tex(b)} = ${k}$`],
        });
      }
      if (lv === 2) {
        const c = r.pick([2, 3]);
        if (r.bool(0.35)) {
          const a = r.pick([2, 3, 4, 5]);
          const k = r.int(1, a === 2 ? 5 : 3);
          return fracQ({
            text: `$\\log_{${a}} ${fr(1, a ** k)}$ kaçtır?`,
            ans: [-k, 1],
            wrong: [
              [k, 1],
              [1, k],
              [-1, k],
              [-(k + 1), 1],
            ],
            sol: [`$${fr(1, a ** k)} = ${a}^{-${k}}$`, `$\\log_{${a}} ${a}^{-${k}} = -${k}$`],
          });
        }
        const [m, n] = two(r, c === 2 ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4]);
        return fracQ({
          text: `$\\log_{${c ** m}} ${c ** n}$ kaçtır?`,
          ans: [n, m],
          wrong: [
            [m, n],
            [n - m, 1],
            [n * m, 1],
            [c ** n, c ** m],
          ],
          sol: [`İkisini de $${c}$ tabanında yaz: $${c ** m} = ${c}^{${m}}$, $${c ** n} = ${c}^{${n}}$`, `$(${c}^{${m}})^x = ${c}^{${n}}$ olmalı: $${m}x = ${n}$`, `$x = ${fr(n, m)}$`],
        });
      }
      if (r.bool()) {
        const c = r.pick([2, 3, 5]);
        const n = r.int(1, c === 2 ? 5 : 3);
        return fracQ({
          text: `$\\log_{\\sqrt{${c}}} ${c ** n}$ kaçtır?`,
          ans: [2 * n, 1],
          wrong: [
            [n, 2],
            [n, 1],
            [2 * n + 1, 1],
            [c ** n, 2],
          ],
          sol: [`$\\sqrt{${c}} = ${c}^{1/2}$ ve $${c ** n} = ${c}^{${n}}$`, `$(${c}^{1/2})^x = ${c}^{${n}}$: $\\frac{x}{2} = ${n}$`, `$x = ${2 * n}$`],
        });
      }
      const [a, j] = r.pick([
        [2, 1],
        [2, 2],
        [3, 1],
        [2, 3],
        [3, 2],
      ]);
      const inner = a ** j;
      const b = r.pick(inner <= 5 ? [2, 3, 5] : inner <= 8 ? [2, 3] : [2]);
      const N = b ** inner;
      return fracQ({
        text: `$\\log_{${a}}(\\log_{${b}} ${tex(N)})$ kaçtır?`,
        ans: [j, 1],
        wrong: [
          [inner, 1],
          [j + 1, 1],
          [1, j],
          [inner, a],
        ],
        sol: [`İçten başla: $${tex(N)} = ${b}^{${inner}}$, öyleyse $\\log_{${b}} ${tex(N)} = ${inner}$`, `$\\log_{${a}} ${inner} = ${j}$, çünkü $${a}^{${j}} = ${inner}$`],
      });
    },
    // where a logarithm is defined
    (r, lv) => {
      const p = r.nz(-5, 3);
      if (lv === 1) {
        const q = p + r.int(4, 10);
        const n = q - p - 1;
        return numQ({
          text: `$f(x) = \\log_{2}(${q} - x) + \\log_{3}(${xp(-p)})$ fonksiyonunu tanımlı yapan kaç tam sayı $x$ değeri vardır?`,
          ans: n,
          wrong: [n + 2, n + 1, n - 1, q + p],
          sol: [`$${q} - x > 0$: $x < ${q}$`, `$${xp(-p)} > 0$: $x > ${p}$`, `$${p} < x < ${q}$: tam sayılar $${p + 1}$ ile $${q - 1}$ arası`, `Sayısı: $${q - 1} - ${par(p + 1)} + 1 = ${n}$`],
        });
      }
      if (lv === 2) {
        const q = p + r.int(5, 11);
        const n = q - p - 2;
        return numQ({
          text: `$\\log_{(${xp(-p)})}(${q} - x)$ ifadesini tanımlı yapan kaç tam sayı $x$ değeri vardır?`,
          ans: n,
          wrong: [n + 1, n + 2, n - 1, n + 3],
          sol: [`Taban: $${xp(-p)} > 0$ ve $${xp(-p)} \\ne 1$, yani $x > ${p}$ ve $x \\ne ${p + 1}$`, `Sayı: $${q} - x > 0$, yani $x < ${q}$`, `$${p + 1}$ ile $${q - 1}$ arasında $${q - p - 1}$ tam sayı var; $x = ${p + 1}$ çıkar.`, `Yanıt: $${n}$`],
          hint: 'Tabanın $1$ olamayacağını unutma.',
        });
      }
      const n0 = r.nz(-4, 3);
      const m = n0 + r.int(5, 9);
      const ok = range(n0 + 1, m - 2);
      const s = sum(ok);
      return numQ({
        text: `$\\log_{(${m} - x)}(${xp(-n0)})$ ifadesini tanımlı yapan $x$ tam sayılarının toplamı kaçtır?`,
        ans: s,
        positive: false,
        wrong: [s + m - 1, s + n0, ok.length, s + m - 1 + n0, s - (m - 2)],
        sol: [`Sayı: $${xp(-n0)} > 0$, yani $x > ${n0}$`, `Taban: $${m} - x > 0$, yani $x < ${m}$`, `Taban $1$ olamaz: $${m} - x \\ne 1$, yani $x \\ne ${m - 1}$`, `$x \\in \\{${ok.join(', ')}\\}$`, `Toplam: $${s}$`],
      });
    },
    // equations from the definition, the inverse of an exponential function
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([2, 3, 4, 5, 10]);
        const k = r.int(2, a === 2 ? 6 : a === 10 ? 3 : 4);
        return numQ({
          text: `$\\log_{${a}} x = ${k}$ olduğuna göre $x$ kaçtır?`,
          ans: a ** k,
          wrong: [k ** a, a * k, a + k, a ** (k - 1)],
          sol: [`Tanım: $\\log_{${a}} x = ${k} \\iff ${a}^{${k}} = x$`, `$x = ${tex(a ** k)}$`],
        });
      }
      if (lv === 2) {
        const a = r.pick([2, 3, 5]);
        const k = r.int(2, a === 2 ? 5 : 3);
        const p = r.int(2, 5);
        const x = r.int(1, 12);
        const q = a ** k - p * x;
        return numQ({
          text: `$\\log_{${a}}(${poly([p, q])}) = ${k}$ olduğuna göre $x$ kaçtır?`,
          ans: x,
          positive: false,
          wrong: [(a ** k + q) / p, (a * k - q) / p, (k - q) / p, (k ** a - q) / p].filter((v) => Number.isInteger(v)),
          sol: [`Tanım: $${poly([p, q])} = ${a}^{${k}} = ${a ** k}$`, `$${p}x = ${a ** k - q}$`, `$x = ${x}$`],
        });
      }
      const a = r.pick([2, 3]);
      const p = r.nz(-3, 3);
      const q = r.int(-4, 4);
      const s = r.int(0, a === 2 ? 4 : 3);
      const t = a ** s + q;
      const fx = `${a}^{${xp(-p)}}${q === 0 ? '' : ` ${q > 0 ? '+' : '-'} ${Math.abs(q)}`}`;
      return numQ({
        text: `$f(x) = ${fx}$ olduğuna göre $f^{-1}(${t})$ kaçtır?`,
        ans: s + p,
        positive: false,
        wrong: [s, s - p, t - p, s + p + 1, t - q],
        sol: [`$f^{-1}(${t}) = x$ demek $f(x) = ${t}$ demektir.`, `$${fx} = ${t}$, öyleyse $${a}^{${xp(-p)}} = ${a ** s}$`, `$${xp(-p)} = ${s}$, öyleyse $x = ${s + p}$`],
        hint: 'Ters fonksiyonun değeri: hangi girdi bu çıktıyı verir?',
      });
    },
  ],
};

// ---------------------------------------------------------------- Logaritma kuralları
const kurallar: Lesson = {
  id: 'ayt-log-kurallar',
  goal: 'Çarpım, bölüm ve kuvvet kurallarını üs kurallarından türetebilir ve logaritmalı ifadeleri sadeleştirebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$8 \\cdot 16$ işlemini tabloyla yap. $8 = 2^3$ ve $16 = 2^4$. Üsleri topla: $3 + 4 = 7$. Tabloda $2^7 = 128$.\n\nÇarpma, üslerin toplamına döndü. Üssü bulan işlem logaritmaydı. Öyleyse logaritma çarpmayı toplamaya çevirmeli.',
      viz: {
        t: 'table',
        head: ['$n$', '$1$', '$2$', '$3$', '$4$', '$5$', '$6$', '$7$'],
        rows: [['$2^n$', '$2$', '$4$', '$8$', '$16$', '$32$', '$64$', '$128$']],
      },
    },
    {
      k: 'explain',
      text: '$x = a^m$ ve $y = a^n$ olsun. Tanımdan $\\log_a x = m$ ve $\\log_a y = n$.\n\nÜs kuralı: $xy = a^m \\cdot a^n = a^{m + n}$. Öyleyse $xy$ sayısının logaritması $m + n$ olur.',
      viz: { t: 'formula', tex: '\\log_a (xy) = \\log_a x + \\log_a y' },
      rule: 'Çarpım kuralı: $\\log_a (xy) = \\log_a x + \\log_a y$. Çünkü $a^m \\cdot a^n = a^{m + n}$.',
    },
    {
      k: 'quiz',
      text: '$\\log_6 4 + \\log_6 9$ kaçtır?',
      options: ['$\\log_6 13$', '$2$', '$13$', '$36$', '$1$'],
      answer: 1,
      why: 'Logaritmaların toplamı, çarpımın logaritmasıdır: $\\log_6 (4 \\cdot 9) = \\log_6 36 = 2$. $\\log_6 13$ yanıtı, sayıları çarpmak yerine toplamaktan gelir.',
    },
    {
      k: 'explain',
      text: 'Aynı yolla bölmeye bak: $\\frac{x}{y} = \\frac{a^m}{a^n} = a^{m - n}$.\n\nÖyleyse $\\frac{x}{y}$ sayısının logaritması $m - n$ olur. Bölme, çıkarmaya döner.',
      viz: { t: 'formula', tex: '\\log_a \\frac{x}{y} = \\log_a x - \\log_a y' },
      rule: 'Bölüm kuralı: $\\log_a \\frac{x}{y} = \\log_a x - \\log_a y$. Çünkü $\\frac{a^m}{a^n} = a^{m - n}$.',
    },
    {
      k: 'explain',
      text: '$x = a^m$ ise $x^k = (a^m)^k = a^{mk}$. Öyleyse $\\log_a x^k = k \\cdot m = k \\log_a x$: üs, logaritmanın önüne çarpan olarak iner.\n\nKök de bir kuvvettir: $\\log_a \\sqrt{x} = \\log_a x^{1/2} = \\frac{1}{2}\\log_a x$.',
      viz: { t: 'formula', tex: '\\log_a x^k = k \\cdot \\log_a x' },
      rule: 'Kuvvet kuralı: $\\log_a x^k = k \\log_a x$. Çünkü $(a^m)^k = a^{mk}$.',
    },
    {
      k: 'example',
      text: '$2\\log_5 10 - \\log_5 4$ kaçtır?',
      lines: [
        'Kuvvet kuralı: $2\\log_5 10 = \\log_5 10^2 = \\log_5 100$',
        'Bölüm kuralı: $\\log_5 100 - \\log_5 4 = \\log_5 \\frac{100}{4}$',
        '$\\frac{100}{4} = 25$',
        '$\\log_5 25 = 2$, çünkü $5^2 = 25$.',
      ],
    },
    {
      k: 'quiz',
      text: '$\\log_5 2 = a$ ve $\\log_5 3 = b$ olduğuna göre $\\log_5 12$ ifadesinin eşiti hangisidir?',
      options: ['$a + b$', '$a^2 b$', '$2ab$', '$2a + b$', '$a + 2b$'],
      answer: 3,
      why: '$12 = 2^2 \\cdot 3$. Çarpım kuralı: $\\log_5 2^2 + \\log_5 3$. Kuvvet kuralı: $2\\log_5 2 + \\log_5 3 = 2a + b$. $a^2 b$ yanıtı, çarpmayı toplamaya çevirmeyi unutmaktan gelir.',
    },
    {
      k: 'explain',
      text: '$\\log_a x$, $a$ sayısını $x$ yapan üstür. Bu üssü $a$\'nın üstüne koyarsan $x$ elde edersin.\n\nÖrnek: $3^{2\\log_3 5} = 3^{\\log_3 25} = 25$. Önce kuvvet kuralıyla $2$ çarpanını içeri al.',
      viz: { t: 'formula', tex: 'a^{\\log_a x} = x' },
      rule: '$a^{\\log_a x} = x$: logaritma üssü verir; o üsle $a$ yeniden $x$ olur.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\log_a (x + y)$ için bir kural yoktur. $\\log_2 (4 + 4) = \\log_2 8 = 3$, ama $\\log_2 4 + \\log_2 4 = 4$.\n\n$(\\log_a x)^2$ ile $\\log_a x^2$ de farklıdır: $(\\log_2 8)^2 = 9$, ama $\\log_2 8^2 = 2 \\cdot 3 = 6$.',
    },
    {
      k: 'input',
      text: '$5^{2\\log_5 3 + 1}$ ifadesinin değeri kaçtır?',
      answer: 45,
      hints: ['Üs kuralı: $5^{m + 1} = 5^m \\cdot 5$.', '$2\\log_5 3 = \\log_5 9$.'],
      solution: '$5^{2\\log_5 3 + 1} = 5^{\\log_5 9} \\cdot 5^1 = 9 \\cdot 5 = 45$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '17. yüzyıl',
      who: 'William Oughtred',
      text: 'Napier\'in tablolarından kısa süre sonra İngiliz Oughtred **sürgülü hesap cetveli**ni yaptı. Cetvelde sayılar, logaritmalarıyla orantılı uzaklıklara yazılır.\n\nİki uzunluğu uç uca eklemek logaritmaları toplar, yani sayıları çarpar. Mühendisler bu cetveli 1970\'lere kadar kullandı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bilgisayar çok küçük olasılıkları art arda çarpınca sonuç sıfıra yuvarlanır. Konuşma tanıma programları bu yüzden olasılıkların logaritmalarını toplar.\n- İki depremin büyüklük farkı, genliklerinin oranının logaritmasıdır: bölüm kuralı.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\log_a (xy) = \\log_a x + \\log_a y$\n- $\\log_a \\frac{x}{y} = \\log_a x - \\log_a y$\n- $\\log_a x^k = k \\log_a x$\n- $a^{\\log_a x} = x$\n\nKarıştırma: $\\log_a (x + y)$ ile $\\log_a x + \\log_a y$. Toplamın logaritması için kural yoktur.',
    },
  ],
  gens: [
    // simplify a sum or difference of logarithms
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([6, 10, 12, 15]);
        const k = r.pick([1, 2]);
        const N = a ** k;
        const ds = range(2, N - 1).filter((d) => N % d === 0 && Math.log(d) / Math.log(a) % 1 !== 0 && Math.log(N / d) / Math.log(a) % 1 !== 0);
        const p = r.pick(ds);
        const q = N / p;
        return numQ({
          text: `$\\log_{${a}} ${p} + \\log_{${a}} ${q}$ kaçtır?`,
          ans: k,
          wrong: [k + 1, k * 2 + 1, k - 1, N],
          sol: [`Çarpım kuralı: $\\log_{${a}} (${p} \\cdot ${q}) = \\log_{${a}} ${N}$`, `$${N} = ${a}^{${k}}$, öyleyse sonuç $${k}$`],
        });
      }
      if (lv === 2) {
        const a = r.pick([2, 3, 5]);
        const s = r.pick([2, 3, 5, 7].filter((x) => x !== a));
        const n = s >= 5 ? 2 : r.pick([2, 3]);
        const j = r.int(0, n - 1);
        const p = a * s;
        const q = s ** n * a ** j;
        return numQ({
          text: `$${n}\\log_{${a}} ${p} - \\log_{${a}} ${q}$ kaçtır?`,
          ans: n - j,
          wrong: [n, n - j + 1, j, n + j],
          sol: [`Kuvvet kuralı: $${n}\\log_{${a}} ${p} = \\log_{${a}} ${p}^{${n}} = \\log_{${a}} ${p ** n}$`, `Bölüm kuralı: $\\log_{${a}} \\frac{${p ** n}}{${q}} = \\log_{${a}} ${p ** n / q}$`, `$${p ** n / q} = ${a}^{${n - j}}$, öyleyse sonuç $${n - j}$`],
        });
      }
      const c = r.pick([5, 7]);
      let i = 0;
      let j = 0;
      while (i + j < 2) {
        i = r.int(0, 3);
        j = r.int(0, 2);
      }
      const t = r.pick([-1, 0, 1]);
      const top = 2 ** i * 3 ** j * (t === 1 ? c : 1);
      const N = t === -1 ? `\\frac{${top}}{${c}}` : String(top);
      const right = `$${lin(i, j, t)}$`;
      const fac = [i ? `2${i > 1 ? `^{${i}}` : ''}` : '', j ? `3${j > 1 ? `^{${j}}` : ''}` : '', t === 1 ? String(c) : ''].filter(Boolean).join(' \\cdot ');
      return mcq({
        text: `$\\log_{${c}} 2 = a$ ve $\\log_{${c}} 3 = b$ olduğuna göre $\\log_{${c}} ${N}$ ifadesinin $a$ ve $b$ türünden eşiti hangisidir?`,
        right,
        wrong: others(right, [`$${lin(j, i, t)}$`, `$${lin(i, j, t + 1)}$`, `$${lin(i + 1, j, t)}$`, `$${lin(i, j + 1, t)}$`, `$${lin(i, j, t - 1)}$`, `$${lin(i - 1, j, t)}$`]),
        sol: [`Çarpanlara ayır: $${N} = ${t === -1 ? `\\frac{${fac}}{${c}}` : fac}$`, `Çarpım${t === -1 ? ', bölüm' : ''} ve kuvvet kuralı: $${[i ? `${cf(i)}\\log_{${c}} 2` : '', j ? `${cf(j)}\\log_{${c}} 3` : ''].filter(Boolean).join(' + ')}${t === 1 ? ` + \\log_{${c}} ${c}` : t === -1 ? ` - \\log_{${c}} ${c}` : ''}$`, `$\\log_{${c}} ${c} = 1$. Sonuç: ${right}`],
      });
    },
    // a^(log_a x) = x
    (r, lv) => {
      const a = r.pick([2, 3, 5, 7]);
      if (lv === 1) {
        const m = r.pick(range(2, 6).filter((x) => x !== a));
        const k = m <= 4 ? r.pick([2, 3]) : 2;
        return numQ({
          text: `$${a}^{${k}\\log_{${a}} ${m}}$ ifadesinin değeri kaçtır?`,
          ans: m ** k,
          wrong: [k * m, m, k + m, a * m ** k],
          sol: [`Kuvvet kuralıyla $${k}$ çarpanını içeri al: $${k}\\log_{${a}} ${m} = \\log_{${a}} ${m ** k}$`, `$${a}^{\\log_{${a}} ${m ** k}} = ${m ** k}$`],
        });
      }
      if (lv === 2) {
        const m = r.pick(range(2, 9).filter((x) => x !== a));
        const k = r.int(1, a <= 3 ? 3 : 2);
        return numQ({
          text: `$${a}^{\\log_{${a}} ${m} + ${k}}$ ifadesinin değeri kaçtır?`,
          ans: m * a ** k,
          wrong: [m + a ** k, m + k, m * k, m ** k * a],
          sol: [`Üs kuralı: $${a}^{\\log_{${a}} ${m} + ${k}} = ${a}^{\\log_{${a}} ${m}} \\cdot ${a}^{${k}}$`, `$= ${m} \\cdot ${a ** k} = ${m * a ** k}$`],
        });
      }
      const b = r.pick([2, 3, 5]);
      const v = r.int(1, 3);
      if (v === 1) {
        const m = r.pick(range(2, 9).filter((x) => x !== b));
        return numQ({
          text: `$${b * b}^{\\log_{${b}} ${m}}$ ifadesinin değeri kaçtır?`,
          ans: m * m,
          wrong: [m, 2 * m, m * b, m ** b],
          sol: [`$${b * b} = ${b}^2$: $(${b}^2)^{\\log_{${b}} ${m}} = ${b}^{2\\log_{${b}} ${m}}$`, `$= ${b}^{\\log_{${b}} ${m * m}} = ${m * m}$`],
        });
      }
      if (v === 2) {
        const m = r.pick(range(2, 9).filter((x) => x !== b));
        return numQ({
          text: `$${b}^{\\log_{${b * b}} ${m * m}}$ ifadesinin değeri kaçtır?`,
          ans: m,
          wrong: [m * m, 2 * m, m * b, m + 2],
          sol: [`$\\log_{${b * b}} ${m * m}$: $${b * b} = ${b}^2$ ve $${m * m} = ${m}^2$`, `$(${b}^2)^c = ${m}^2$ ise $${b}^c = ${m}$; öyleyse $\\log_{${b * b}} ${m * m} = \\log_{${b}} ${m}$`, `$${b}^{\\log_{${b}} ${m}} = ${m}$`],
        });
      }
      const s = r.int(2, 4);
      const m = b * s;
      return numQ({
        text: `$${b * b}^{\\log_{${b}} ${m} - 1}$ ifadesinin değeri kaçtır?`,
        ans: s * s,
        wrong: [m * m, m * m - 1, s, m * m - b * b],
        sol: [`$\\log_{${b}} ${m} - 1 = \\log_{${b}} ${m} - \\log_{${b}} ${b} = \\log_{${b}} ${s}$`, `$${b * b}^{\\log_{${b}} ${s}} = ${b}^{2\\log_{${b}} ${s}} = ${b}^{\\log_{${b}} ${s * s}}$`, `$= ${s * s}$`],
      });
    },
    // find x from an equation of logarithms
    (r, lv) => {
      const a = r.pick([2, 3, 5, 7]);
      if (lv === 1) {
        const p = r.int(2, 9);
        const q = r.int(2, 9);
        return numQ({
          text: `$\\log_{${a}} x = \\log_{${a}} ${p} + \\log_{${a}} ${q}$ olduğuna göre $x$ kaçtır?`,
          ans: p * q,
          wrong: [p + q, p * q + 1, p * q - q, p * q - p],
          sol: [`Çarpım kuralı: $\\log_{${a}} ${p} + \\log_{${a}} ${q} = \\log_{${a}} ${p * q}$`, `$\\log_{${a}} x = \\log_{${a}} ${p * q}$ ve logaritma birebir: $x = ${p * q}$`],
        });
      }
      if (lv === 2) {
        const p = r.pick([4, 6, 8, 9, 10, 12].filter((x) => x !== a));
        const q = r.pick(range(2, p * p - 1).filter((d) => (p * p) % d === 0 && d !== p));
        return numQ({
          text: `$\\log_{${a}} x = 2\\log_{${a}} ${p} - \\log_{${a}} ${q}$ olduğuna göre $x$ kaçtır?`,
          ans: (p * p) / q,
          wrong: [2 * p - q, p * p - q, (2 * p) / q, p * p * q, p / q].filter((v) => v > 0 && Number.isInteger(v)),
          sol: [`Kuvvet kuralı: $2\\log_{${a}} ${p} = \\log_{${a}} ${p * p}$`, `Bölüm kuralı: $\\log_{${a}} \\frac{${p * p}}{${q}} = \\log_{${a}} ${(p * p) / q}$`, `$x = ${(p * p) / q}$`],
        });
      }
      for (;;) {
        const s = r.int(2, 6);
        const p = r.int(2, 5);
        const n = r.pick([2, 3]);
        const T = s * p ** n;
        if (T > 600 || p === a) continue;
        const ds = range(2, T - 1).filter((d) => T % d === 0 && d !== p ** n && d !== s);
        if (!ds.length) continue;
        const rr = r.pick(ds);
        return numQ({
          text: `$\\log_{${a}} x = \\frac{1}{2}\\log_{${a}} ${s * s} + ${n}\\log_{${a}} ${p} - \\log_{${a}} ${rr}$ olduğuna göre $x$ kaçtır?`,
          ans: T / rr,
          wrong: [(s * s * p ** n) / rr, (s * p * n) / rr, s + p ** n - rr, T, (s * p ** n) / 2].filter((v) => v > 0 && Number.isInteger(v)),
          sol: [`$\\frac{1}{2}\\log_{${a}} ${s * s} = \\log_{${a}} \\sqrt{${s * s}} = \\log_{${a}} ${s}$`, `$${n}\\log_{${a}} ${p} = \\log_{${a}} ${p ** n}$`, `Hepsi birlikte: $\\log_{${a}} \\frac{${s} \\cdot ${p ** n}}{${rr}} = \\log_{${a}} ${T / rr}$`, `$x = ${T / rr}$`],
        });
      }
    },
  ],
};

// ---------------------------------------------------------------- Taban değiştirme
const taban: Lesson = {
  id: 'ayt-taban-degistirme',
  goal: 'Taban değiştirme kuralını türetebilir; log_a b · log_b a = 1, zincir çarpımlar ve log_(aⁿ) bᵐ ile ifadeleri hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Hesap makinesinde genelde yalnız iki logaritma tuşu vardır: 10 tabanlı ve $e$ tabanlı ($e$ sonraki derste). $\\log_2 7$ nasıl bulunur?\n\nGrafiklere bak: $\\log_2 x$, $\\log_{10} x$ eğrisinin dikey olarak gerilmiş hâlidir. Aradaki çarpan sabittir.',
      viz: {
        t: 'plot',
        x: [0, 10],
        y: [-3, 4],
        fns: [
          { f: (x) => Math.log2(x), label: 'y = log₂ x', tone: 'acc', from: 0.1 },
          { f: (x) => Math.log10(x), label: 'y = log₁₀ x', tone: 'info', from: 0.1 },
        ],
        pts: [{ x: 1, y: 0, label: '(1, 0)', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      text: '$c = \\log_a b$ olsun; yani $a^c = b$. İki tarafın da $k$ tabanında logaritmasını al: $\\log_k a^c = \\log_k b$.\n\nKuvvet kuralı: $c \\cdot \\log_k a = \\log_k b$. İki tarafı $\\log_k a$ ile böl.',
      viz: { t: 'formula', tex: '\\log_a b = \\frac{\\log_k b}{\\log_k a}', note: '$k$: istediğin herhangi bir taban' },
      rule: 'Taban değiştirme: $\\log_a b = \\frac{\\log_k b}{\\log_k a}$. Yeni taban $k$ istenen herhangi bir tabandır.',
    },
    {
      k: 'quiz',
      text: '$\\log_8 32$ kaçtır?',
      options: ['$4$', '$\\frac{3}{5}$', '$\\frac{5}{3}$', '$2$', '$\\frac{1}{4}$'],
      answer: 2,
      why: 'Tabanı $2$ yap: $\\frac{\\log_2 32}{\\log_2 8} = \\frac{5}{3}$. $\\frac{3}{5}$ yanıtı pay ile paydayı karıştırmaktan, $4$ yanıtı $32$\'yi $8$\'e bölmekten gelir.',
    },
    {
      k: 'explain',
      text: 'Taban ile sayının yerini değiştir:\n\n$$\\log_a b \\cdot \\log_b a = \\frac{\\log_k b}{\\log_k a} \\cdot \\frac{\\log_k a}{\\log_k b} = 1$$\n\nÖyleyse $\\log_b a = \\frac{1}{\\log_a b}$. Örnek: $\\log_2 8 = 3$ ve $\\log_8 2 = \\frac{1}{3}$.',
      rule: '$\\log_a b \\cdot \\log_b a = 1$, yani $\\log_b a = \\frac{1}{\\log_a b}$.',
    },
    {
      k: 'explain',
      text: '$\\log_a b \\cdot \\log_b c = \\frac{\\log_k b}{\\log_k a} \\cdot \\frac{\\log_k c}{\\log_k b} = \\log_a c$.\n\nOrtadaki $b$ sadeleşir. Zincir uzasa da her halka bir öncekini götürür; yalnız ilk taban ile son sayı kalır.',
      viz: { t: 'formula', tex: '\\log_a b \\cdot \\log_b c \\cdot \\log_c d = \\log_a d' },
      rule: 'Zincir: $\\log_a b \\cdot \\log_b c = \\log_a c$. Bir halkanın sayısı sonrakinin tabanıysa sadeleşir.',
    },
    {
      k: 'quiz',
      text: '$\\log_2 3 \\cdot \\log_3 5 \\cdot \\log_5 16$ çarpımı kaçtır?',
      options: ['$4$', '$16$', '$\\log_2 15$', '$2$', '$8$'],
      answer: 0,
      why: 'Zincirde $3$ ve $5$ sadeleşir: $\\log_2 16 = 4$. $16$ yanıtı son logaritmayı almayı unutmaktan gelir.',
    },
    {
      k: 'explain',
      text: 'Taban ve sayı birer kuvvetse:\n\n$$\\log_{a^n} b^m = \\frac{m \\log_k b}{n \\log_k a} = \\frac{m}{n}\\log_a b$$\n\nSayıdaki üs paya, tabandaki üs paydaya iner. Örnek: $\\log_{4} 8 = \\log_{2^2} 2^3 = \\frac{3}{2}$.',
      rule: '$\\log_{a^n} b^m = \\frac{m}{n}\\log_a b$: sayının üssü paya, tabanın üssü paydaya.',
    },
    {
      k: 'example',
      text: '$\\log_{\\sqrt{3}} 9 + \\log_8 4$ kaçtır?',
      lines: [
        '$\\sqrt{3} = 3^{1/2}$ ve $9 = 3^2$.',
        '$\\log_{3^{1/2}} 3^2 = \\frac{2}{1/2} \\cdot \\log_3 3 = 4$',
        '$8 = 2^3$ ve $4 = 2^2$: $\\log_{2^3} 2^2 = \\frac{2}{3}$',
        'Toplam: $4 + \\frac{2}{3} = \\frac{14}{3}$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\frac{\\log_k b}{\\log_k a}$ ifadesi $\\log_k \\frac{b}{a}$ değildir. Bölüm kuralı logaritmaların **farkı** içindir. Logaritmaların **bölümü** taban değiştirmedir.\n\n$\\frac{\\log_2 9}{\\log_2 3} = \\log_3 9 = 2$, ama $\\log_2 \\frac{9}{3} = \\log_2 3$.',
    },
    {
      k: 'input',
      text: '$\\log_3 5 \\cdot \\log_{25} 27$ çarpımı kaçtır?',
      answer: '3/2',
      hints: ['$25 = 5^2$ ve $27 = 3^3$: $\\log_{25} 27 = \\frac{3}{2}\\log_5 3$.', '$\\log_3 5 \\cdot \\log_5 3 = 1$.'],
      solution: '$\\log_{25} 27 = \\frac{3}{2}\\log_5 3$. Çarpım: $\\frac{3}{2} \\cdot \\log_3 5 \\cdot \\log_5 3 = \\frac{3}{2} \\cdot 1 = \\frac{3}{2}$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1617',
      who: 'Henry Briggs',
      text: 'Napier\'in ilk tabloları bugünkü gibi bir tabana dayanmıyordu. İngiliz Briggs, Napier ile görüştükten sonra 10 tabanlı tabloları hazırladı.\n\nArtık tek bir tablo yetti. Başka tabandaki logaritma bir bölmeyle bulunur: $\\log_2 7 = \\frac{\\log_{10} 7}{\\log_{10} 2}$.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bilgisayar 1 milyon kişilik sıralı bir listede bir adı **ikili arama** ile en çok yaklaşık 20 adımda bulur: $\\log_2 10^6 = \\frac{6}{\\log_{10} 2} \\approx 19{,}9$.\n- Birçok programlama dilinde yalnız $e$ tabanlı logaritma hazırdır; $\\log_2$ bu formülle hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\log_a b = \\frac{\\log_k b}{\\log_k a}$\n- $\\log_a b \\cdot \\log_b a = 1$\n- $\\log_a b \\cdot \\log_b c = \\log_a c$\n- $\\log_{a^n} b^m = \\frac{m}{n}\\log_a b$\n\nKarıştırma: $\\frac{\\log_k b}{\\log_k a}$ (taban değiştirme) ile $\\log_k \\frac{b}{a}$ (bölüm kuralı).',
    },
  ],
  gens: [
    // log of powers of the same number
    (r, lv) => {
      const c = r.pick([2, 3, 5]);
      const maxE = c === 2 ? 6 : c === 3 ? 4 : 3;
      if (lv === 1) {
        const m = r.int(2, maxE);
        const n = r.pick(range(1, maxE).filter((x) => x !== m));
        return fracQ({
          text: `$\\log_{${c ** m}} ${c ** n}$ kaçtır?`,
          ans: [n, m],
          wrong: [
            [m, n],
            [c ** n, c ** m],
            [n - m, 1],
            [n * m, 1],
          ],
          sol: [`$${c ** m} = ${c}^{${m}}$ ve $${c ** n} = ${c}^{${n}}$`, `$\\log_{${c}^{${m}}} ${c}^{${n}} = ${fr(n, m)} \\log_{${c}} ${c} = ${fr(n, m)}$`],
        });
      }
      if (lv === 2) {
        if (r.bool()) {
          const m = r.int(1, maxE);
          const n = r.pick(range(1, maxE).filter((x) => x % 2 === 1));
          return fracQ({
            text: `$\\log_{${c ** m}} \\sqrt{${c ** n}}$ kaçtır?`,
            ans: [n, 2 * m],
            wrong: [
              [2 * n, m],
              [n, m],
              [2 * m, n],
              [n, m + 2],
            ],
            sol: [`$\\sqrt{${c ** n}} = ${c}^{${n}/2}$ ve $${c ** m} = ${c}^{${m}}$`, `Sayının üssü paya, tabanın üssü paydaya: $\\frac{${n}/2}{${m}} = ${fr(n, 2 * m)}$`],
          });
        }
        const k = r.pick([2, 3]);
        const n = r.int(1, maxE);
        return fracQ({
          text: `$\\log_{\\sqrt[${k}]{${c}}} ${c ** n}$ kaçtır?`,
          ans: [k * n, 1],
          wrong: [
            [n, k],
            [n, 1],
            [k + n, 1],
            [k, n],
          ],
          sol: [`$\\sqrt[${k}]{${c}} = ${c}^{1/${k}}$ ve $${c ** n} = ${c}^{${n}}$`, `$\\frac{${n}}{1/${k}} = ${k * n}$`],
        });
      }
      const d = r.pick([2, 3, 5].filter((x) => x !== c));
      const maxD = d === 2 ? 6 : d === 3 ? 4 : 3;
      const m = r.int(2, maxE);
      const n = r.pick(range(1, maxE).filter((x) => x !== m));
      const p = r.int(2, maxD);
      const q = r.pick(range(1, maxD).filter((x) => x !== p));
      return fracQ({
        text: `$\\log_{${c ** m}} ${c ** n} + \\log_{${d ** p}} ${d ** q}$ toplamı kaçtır?`,
        ans: [n * p + q * m, m * p],
        wrong: [
          [m * q + p * n, n * q],
          [n + q, m + p],
          [n * q, m * p],
          [n * p - q * m, m * p],
        ],
        sol: [`$\\log_{${c}^{${m}}} ${c}^{${n}} = ${fr(n, m)}$`, `$\\log_{${d}^{${p}}} ${d}^{${q}} = ${fr(q, p)}$`, `Toplam: $${fr(n, m)} + ${fr(q, p)} = ${fr(n * p + q * m, m * p)}$`],
      });
    },
    // chains of logarithms
    (r, lv) => {
      if (lv === 3) {
        const [s, e] = r.pick([
          [2, 3],
          [2, 4],
          [2, 5],
          [3, 2],
          [3, 3],
        ]);
        const E = s ** e;
        return fracQ({
          text: `$\\log_{${s}} ${s + 1} \\cdot \\log_{${s + 1}} ${s + 2} \\cdot \\log_{${s + 2}} ${s + 3} \\cdot \\ldots \\cdot \\log_{${E - 1}} ${E}$ çarpımı kaçtır?`,
          ans: [e, 1],
          wrong: [
            [E - s, 1],
            [E, s],
            [e + 1, 1],
            [1, e],
          ],
          sol: ['Her halkanın sayısı, sonraki halkanın tabanı: hepsi sadeleşir.', `Yalnız ilk taban ve son sayı kalır: $\\log_{${s}} ${E}$`, `$${E} = ${s}^{${e}}$, öyleyse sonuç $${e}$`],
        });
      }
      const a = r.pick([2, 3, 5]);
      const e = r.int(2, a === 2 ? 5 : 3);
      const [b, c] = two(r, [3, 5, 6, 7, 11, 13].filter((x) => x !== a));
      const A = a ** e;
      const rev = lv === 2 && r.bool();
      if (rev) {
        return fracQ({
          text: `$\\log_{${b}} ${a} \\cdot \\log_{${c}} ${b} \\cdot \\log_{${A}} ${c}$ çarpımı kaçtır?`,
          ans: [1, e],
          wrong: [
            [e, 1],
            [1, A],
            [a, A],
            [1, e + 1],
          ],
          sol: [`Sırayı değiştir: $\\log_{${A}} ${c} \\cdot \\log_{${c}} ${b} \\cdot \\log_{${b}} ${a}$`, `Zincir: $\\log_{${A}} ${a}$`, `$${A} = ${a}^{${e}}$: $\\log_{${a}^{${e}}} ${a} = ${fr(1, e)}$`],
        });
      }
      const text = lv === 1 ? `$\\log_{${a}} ${b} \\cdot \\log_{${b}} ${A}$` : `$\\log_{${a}} ${b} \\cdot \\log_{${b}} ${c} \\cdot \\log_{${c}} ${A}$`;
      return fracQ({
        text: `${text} çarpımı kaçtır?`,
        ans: [e, 1],
        wrong: [
          [A, 1],
          [e + 1, 1],
          [1, e],
          [A, a],
        ],
        sol: [`Zincirde ${lv === 1 ? `$${b}$` : `$${b}$ ve $${c}$`} sadeleşir: $\\log_{${a}} ${A}$`, `$${A} = ${a}^{${e}}$, öyleyse sonuç $${e}$`],
      });
    },
    // from log_x y = t to other logarithms of x and y
    (r, lv) => {
      const t = r.int(2, 5);
      const given = `$x$ ve $y$, $1$'den büyük sayılar ve $\\log_x y = ${t}$ olduğuna göre`;
      if (lv === 1) {
        return fracQ({
          text: `${given} $\\log_y x$ kaçtır?`,
          ans: [1, t],
          wrong: [
            [t, 1],
            [1, t + 1],
            [t - 1, 1],
            [2, t],
          ],
          sol: [`$\\log_x y \\cdot \\log_y x = 1$`, `$\\log_y x = ${fr(1, t)}$`],
        });
      }
      if (lv === 2) {
        let m = r.int(1, 3);
        let n = r.int(1, 3);
        if (m === n) n = m === 3 ? 1 : m + 1;
        if (m === 1 && n === 1) m = 2;
        return fracQ({
          text: `${given} $\\log_{${m === 1 ? 'y' : `y^{${m}}`}} ${n === 1 ? 'x' : `x^{${n}}`}$ kaçtır?`,
          ans: [n, m * t],
          wrong: [
            [n * t, m],
            [m, n * t],
            [n, m],
            [m * t, n],
          ],
          sol: [`Üsler önüne iner: $\\log_{${m === 1 ? 'y' : `y^{${m}}`}} ${n === 1 ? 'x' : `x^{${n}}`} = ${fr(n, m)}\\log_y x$`, `$\\log_y x = ${fr(1, t)}$`, `Sonuç: $${fr(n, m)} \\cdot ${fr(1, t)} = ${fr(n, m * t)}$`],
        });
      }
      const v = r.int(1, 3);
      if (v === 1)
        return fracQ({
          text: `${given} $\\log_{xy} y$ kaçtır?`,
          ans: [t, t + 1],
          wrong: [
            [1, t + 1],
            [t, 1],
            [t + 1, t],
            [t, 2],
          ],
          sol: [`Taban değiştir ($x$ tabanına): $\\log_{xy} y = \\frac{\\log_x y}{\\log_x (xy)}$`, `$\\log_x (xy) = \\log_x x + \\log_x y = 1 + ${t}$`, `Sonuç: $${fr(t, t + 1)}$`],
        });
      if (v === 2)
        return fracQ({
          text: `${given} $\\log_{xy} x^2$ kaçtır?`,
          ans: [2, t + 1],
          wrong: [
            [2, t],
            [2 * t, t + 1],
            [1, t + 1],
            [2, 1],
          ],
          sol: [`Taban değiştir ($x$ tabanına): $\\log_{xy} x^2 = \\frac{\\log_x x^2}{\\log_x (xy)}$`, `Pay: $2$. Payda: $1 + ${t} = ${t + 1}$`, `Sonuç: $${fr(2, t + 1)}$`],
        });
      return fracQ({
        text: `${given} $\\log_{x^2} (xy^3)$ kaçtır?`,
        ans: [1 + 3 * t, 2],
        wrong: [
          [1 + 3 * t, 1],
          [3 * t, 2],
          [1 + t, 2],
          [3 + t, 2],
        ],
        sol: [`$\\log_{x^2} (xy^3) = \\frac{1}{2}\\log_x (xy^3)$`, `$\\log_x (xy^3) = 1 + 3\\log_x y = 1 + ${3 * t} = ${1 + 3 * t}$`, `Sonuç: $${fr(1 + 3 * t, 2)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- e sayısı ve doğal logaritma
const LOG2 = 0.301;
const LOG3 = 0.477;
/** number of digits of 2^i · 3^j · 5^k, exactly */
const digits = (i: number, j: number, k: number): number => (2n ** BigInt(i) * 3n ** BigInt(j) * 5n ** BigInt(k)).toString().length;

const eln: Lesson = {
  id: 'ayt-e-ln',
  goal: 'e sayısının bileşik faizden nasıl çıktığını açıklayabilir, ln ve log gösterimlerini kullanabilir ve bir sayının basamak sayısını logaritmayla bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '1 lirayı yıllık yüzde 100 faizle yatırdın. Yıl sonunda 2 lira olur. Banka faizi yılda iki kez, yarısını ekleyerek verirse $\\left(1 + \\frac{1}{2}\\right)^2 = 2{,}25$ lira olur.\n\nFaiz daha sık eklenirse para sınırsız mı büyür?',
      viz: {
        t: 'table',
        head: ['Faiz ekleme', 'Yıl sonunda'],
        rows: [
          ['Yılda 1 kez', '$(1 + 1)^1 = 2$'],
          ['Yılda 2 kez', '$\\left(1 + \\frac{1}{2}\\right)^2 = 2{,}25$'],
          ['Ayda 1 kez', '$\\left(1 + \\frac{1}{12}\\right)^{12} \\approx 2{,}613$'],
          ['Günde 1 kez', '$\\left(1 + \\frac{1}{365}\\right)^{365} \\approx 2{,}715$'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Yılda $n$ kez eklenirse sonuç $\\left(1 + \\frac{1}{n}\\right)^n$ olur. Sürgüyle $n$ değerini büyüt.\n\nSonuç büyür ama bir sınırı geçmez: $2{,}71828\\dots$ sayısına yaklaşır. Bu sayıya $e$ denir.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 100, step: 1, value: 12 },
        view: (n) => ({
          t: 'plot',
          x: [0, 100],
          y: [1.9, 2.8],
          fns: [{ f: (x) => (1 + 1 / x) ** x, label: 'y = (1 + 1/n)ⁿ', tone: 'acc', from: 1, to: Math.max(n, 1.5) }],
          hlines: [Math.E],
          pts: [{ x: n, y: (1 + 1 / n) ** n, tone: 'warn' }],
        }),
        caption: (n) => `$n = ${n}$: $\\left(1 + \\frac{1}{${n}}\\right)^{${n}} \\approx ${tex(Math.round((1 + 1 / n) ** n * 10000) / 10000)}$. Kesikli çizgi: $e \\approx 2{,}7183$`,
      },
      rule: '$n$ büyüdükçe $\\left(1 + \\frac{1}{n}\\right)^n$, $e = 2{,}71828\\dots$ sayısına yaklaşır.',
    },
    {
      k: 'explain',
      text: '$e$, $\\pi$ gibi kesirle yazılamayan bir sayıdır. Tabanı $e$ olan logaritmaya **doğal logaritma** denir: $\\ln x = \\log_e x$ ("el en" diye okunur).\n\nTabanı 10 olan logaritma taban yazılmadan gösterilir: $\\log x = \\log_{10} x$. Bütün kurallar bunlar için de geçerlidir.',
      viz: { t: 'formula', tex: '\\ln x = \\log_e x \\qquad \\log x = \\log_{10} x' },
      rule: '$\\ln x = \\log_e x$ ve $\\log x = \\log_{10} x$. Örnek: $\\ln e = 1$, $\\ln 1 = 0$, $e^{\\ln x} = x$.',
    },
    {
      k: 'quiz',
      text: '$\\ln e^3 + \\log 1000 - \\ln 1$ işleminin sonucu kaçtır?',
      options: ['$3$', '$7$', '$6$', '$4$', '$1000$'],
      answer: 2,
      why: '$\\ln e^3 = 3$, $\\log 1000 = \\log 10^3 = 3$ ve $\\ln 1 = 0$. Toplam: $3 + 3 - 0 = 6$. $7$ yanıtı $\\ln 1$ değerini $-1$ saymaktan gelir.',
    },
    {
      k: 'explain',
      text: '$e$ yalnızca bir sayıdır; $2$ ile $3$ arasındadır. Bu yüzden $y = e^x$ grafiği $y = 2^x$ ile $y = 3^x$ arasında kalır. Tersi $y = \\ln x$ fonksiyonudur.\n\n$e^x$ fonksiyonunun her noktadaki büyüme hızı kendi değerine eşittir. Bunu türev konusunda göreceksin.',
      viz: {
        t: 'plot',
        x: [-2, 2.5],
        y: [-0.5, 8],
        fns: [
          { f: (x) => 2 ** x, label: 'y = 2ˣ', tone: 'dim', dash: true },
          { f: (x) => Math.exp(x), label: 'y = eˣ', tone: 'acc' },
          { f: (x) => 3 ** x, label: 'y = 3ˣ', tone: 'dim', dash: true },
        ],
        pts: [{ x: 0, y: 1, label: '(0, 1)', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      text: '$10^3 = 1000$ dört basamaklıdır. $1000 \\le N < 10\\,000$ olan her $N$ dört basamaklıdır; logaritma alınca $3 \\le \\log N < 4$.\n\nÖyleyse basamak sayısı, $\\log N$ sayısının tam kısmının $1$ fazlasıdır.',
      viz: {
        t: 'table',
        head: ['$N$', '$\\log N$', 'Basamak'],
        rows: [
          ['$7$', '$0{,}85$', '$1$'],
          ['$75$', '$1{,}88$', '$2$'],
          ['$750$', '$2{,}88$', '$3$'],
          ['$1000$', '$3$', '$4$'],
        ],
      },
      rule: 'Pozitif tam sayı $N$ için basamak sayısı: $\\log N$ sayısının tam kısmı $+ 1$.',
    },
    {
      k: 'example',
      text: '$\\log 2 \\approx 0{,}301$ olduğuna göre $2^{30}$ sayısı kaç basamaklıdır?',
      lines: [
        'Kuvvet kuralı: $\\log 2^{30} = 30 \\cdot \\log 2$',
        '$30 \\cdot 0{,}301 = 9{,}03$',
        '$9 \\le \\log 2^{30} < 10$, yani $10^9 \\le 2^{30} < 10^{10}$',
        'Tam kısım $9$; basamak sayısı $9 + 1 = 10$.',
        'Denetim: $2^{30} = 1\\,073\\,741\\,824$, gerçekten 10 basamaklı.',
      ],
    },
    {
      k: 'quiz',
      text: '$\\log 3 \\approx 0{,}477$ olduğuna göre $3^{20}$ sayısı kaç basamaklıdır?',
      options: ['$9$', '$10$', '$11$', '$20$', '$21$'],
      answer: 1,
      why: '$\\log 3^{20} = 20 \\cdot 0{,}477 = 9{,}54$. Tam kısım $9$, basamak sayısı $9 + 1 = 10$. $9$ yanıtı "$+1$" adımını unutmaktan gelir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\log$ ile $\\ln$ farklı tabanlardır: $\\log 10 = 1$, ama $\\ln 10 \\approx 2{,}303$.\n\nBasamak sayısında $1$ eklemeyi unutma: $\\log N = 9{,}03$ ise $N$ on basamaklıdır. $10^5$ için $\\log$ tam $5$ çıkar; sayı $6$ basamaklıdır.',
    },
    {
      k: 'input',
      text: '$\\log 2 \\approx 0{,}301$ olduğuna göre $5^{20}$ sayısı kaç basamaklıdır?',
      answer: 14,
      hints: ['$5 = \\frac{10}{2}$, öyleyse $\\log 5 = 1 - \\log 2$.', '$\\log 5^{20} = 20 \\cdot 0{,}699$.'],
      solution: '$\\log 5 = 1 - 0{,}301 = 0{,}699$. $\\log 5^{20} = 20 \\cdot 0{,}699 = 13{,}98$. Tam kısım $13$, basamak sayısı $14$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1683',
      who: 'Jacob Bernoulli',
      text: 'Basel\'de Bernoulli şunu sordu: 1 lira yılda yüzde 100 faizle büyüyor. Faiz daha sık eklenirse ne olur?\n\nSonucun sınırsız büyümediğini, $2{,}718\\dots$ sayısına yaklaştığını gördü. Sayıya sonradan $e$ harfini Euler verdi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bazı bankalar faizi sürekli ekler: para $P \\cdot e^{rt}$ olur ($r$: faiz oranı, $t$: yıl).\n- Sıcak bir çayın oda sıcaklığına yaklaşması $e^{-kt}$ ile anlatılır.\n- İlacın kandaki miktarı zamanla $e$ tabanlı bir üstel fonksiyonla azalır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\left(1 + \\frac{1}{n}\\right)^n$, $n$ büyüdükçe $e \\approx 2{,}718$ sayısına yaklaşır.\n- $\\ln x = \\log_e x$, $\\log x = \\log_{10} x$.\n- Basamak sayısı: $\\log N$ sayısının tam kısmı $+ 1$.\n\nKarıştırma: $\\ln 10 \\approx 2{,}303$ ile $\\log 10 = 1$.',
    },
  ],
  gens: [
    // ln and log of powers
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 9);
        const b = r.int(1, 4);
        return numQ({
          text: `$\\ln e^{${a}} + \\log ${tex(10 ** b)}$ işleminin sonucu kaçtır?`,
          ans: a + b,
          wrong: [a * b, a + b + 1, a - b, a + b - 1],
          sol: [`$\\ln e^{${a}} = ${a}$, çünkü $\\ln$ tabanı $e$.`, `$\\log ${tex(10 ** b)} = \\log 10^{${b}} = ${b}$`, `Toplam: $${a + b}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 9);
        const k = r.int(1, 3);
        const small = `0{,}${'0'.repeat(k - 1)}1`;
        return numQ({
          text: `$e^{2\\ln ${a}} + \\log ${small}$ işleminin sonucu kaçtır?`,
          ans: a * a - k,
          positive: false,
          wrong: [2 * a - k, a * a + k, a - k, a * a - k - 1],
          sol: [`$2\\ln ${a} = \\ln ${a * a}$, öyleyse $e^{\\ln ${a * a}} = ${a * a}$`, `$${small} = 10^{-${k}}$, öyleyse $\\log ${small} = -${k}$`, `Sonuç: $${a * a} - ${k} = ${a * a - k}$`],
        });
      }
      const k = r.pick([2, 3, 4]);
      const m = r.pick(range(1, 7).filter((x) => x % k !== 0));
      const n = r.pick([1, 3]);
      const root = k === 2 ? `\\sqrt{e^{${m}}}` : `\\sqrt[${k}]{e^{${m}}}`;
      return fracQ({
        text: `$\\ln ${root} + \\log \\sqrt{${tex(10 ** n)}}$ işleminin sonucu kaçtır?`,
        ans: [2 * m + n * k, 2 * k],
        wrong: [
          [k, m],
          [m + n, k + 2],
          [m * k + n, 2],
          [m, k],
        ],
        sol: [`$${root} = e^{${m}/${k}}$, öyleyse $\\ln$ değeri $${fr(m, k)}$`, `$\\sqrt{${tex(10 ** n)}} = 10^{${n}/2}$, öyleyse $\\log$ değeri $${fr(n, 2)}$`, `Toplam: $${fr(m, k)} + ${fr(n, 2)} = ${fr(2 * m + n * k, 2 * k)}$`],
      });
    },
    // number of digits
    (r, lv) => {
      for (;;) {
        let i = 0;
        let j = 0;
        let k = 0;
        let text = '';
        let given = '';
        let lg = 0;
        let calc = '';
        if (lv === 1) {
          i = r.int(10, 80);
          text = `2^{${i}}`;
          given = '$\\log 2 \\approx 0{,}301$';
          lg = i * LOG2;
          calc = `$\\log 2^{${i}} = ${i} \\cdot 0{,}301 = ${tex(Math.round(lg * 1000) / 1000)}$`;
        } else if (lv === 2) {
          if (r.bool()) {
            j = r.int(10, 50);
            text = `3^{${j}}`;
            given = '$\\log 3 \\approx 0{,}477$';
            lg = j * LOG3;
            calc = `$\\log 3^{${j}} = ${j} \\cdot 0{,}477 = ${tex(Math.round(lg * 1000) / 1000)}$`;
          } else {
            k = r.int(10, 50);
            text = `5^{${k}}`;
            given = '$\\log 2 \\approx 0{,}301$';
            lg = k * (1 - LOG2);
            calc = `$\\log 5 = 1 - \\log 2 = 0{,}699$; $\\log 5^{${k}} = ${k} \\cdot 0{,}699 = ${tex(Math.round(lg * 1000) / 1000)}$`;
          }
        } else {
          k = r.int(5, 30);
          i = k + r.int(3, 20);
          j = r.int(1, 6);
          text = `2^{${i}} \\cdot 3^{${j}} \\cdot 5^{${k}}`;
          given = '$\\log 2 \\approx 0{,}301$ ve $\\log 3 \\approx 0{,}477$';
          lg = k + (i - k) * LOG2 + j * LOG3;
          calc = `$2^{${i}} \\cdot 5^{${k}} = 2^{${i - k}} \\cdot 10^{${k}}$; $\\log N = ${k} + ${i - k} \\cdot 0{,}301 + ${j} \\cdot 0{,}477 = ${tex(Math.round(lg * 1000) / 1000)}$`;
        }
        const fl = Math.floor(lg);
        if (lg - fl < 0.04 || lg - fl > 0.96) continue;
        const d = digits(i, j, k);
        if (d !== fl + 1) continue;
        return numQ({
          text: `${given} olduğuna göre $N = ${text}$ sayısı kaç basamaklıdır?`,
          ans: d,
          wrong: [d - 1, d + 1, i + j + k, d + 2],
          sol: [calc, `Tam kısım $${fl}$: $10^{${fl}} \\le N < 10^{${fl + 1}}$`, `Basamak sayısı: $${fl} + 1 = ${d}$`],
          hint: 'Basamak sayısı, $\\log N$ sayısının tam kısmının bir fazlasıdır.',
        });
      }
    },
    // log of a number in terms of log 2 and log 3
    (r, lv) => {
      for (;;) {
        const i = lv === 1 ? r.pick([-2, -1, 1, 2, 3]) : lv === 2 ? r.pick([-1, 1, 2]) : r.pick([-3, -2, -1, 1, 2, 3]);
        const j = lv === 1 ? 0 : r.int(1, 2);
        const t = lv === 3 ? r.pick([-2, -1, 1]) : r.pick([-1, 0, 1]);
        const N = 2 ** i * 3 ** j * 10 ** t;
        if (Math.abs(N * 1e4 - Math.round(N * 1e4)) > 1e-7 || N === 1 || N > 10000) continue;
        const right = `$${lin(i, j, t)}$`;
        const num = [i > 0 ? `2${i > 1 ? `^{${i}}` : ''}` : '', j > 0 ? `3${j > 1 ? `^{${j}}` : ''}` : '', t > 0 ? '10' : ''].filter(Boolean).join(' \\cdot ') || '1';
        const den = [i < 0 ? `2${i < -1 ? `^{${-i}}` : ''}` : '', t < 0 ? `10${t < -1 ? `^{${-t}}` : ''}` : ''].filter(Boolean).join(' \\cdot ');
        const parts = den ? `\\frac{${num}}{${den}}` : num;
        return mcq({
          text: `$\\log 2 = a$ ve $\\log 3 = b$ olduğuna göre $\\log ${tex(N)}$ ifadesinin $a$ ve $b$ türünden eşiti hangisidir?`,
          right,
          wrong: others(right, [`$${lin(-i, j, t)}$`, `$${lin(i, j, t + 1)}$`, `$${lin(i, j, t - 1)}$`, `$${lin(j, i, t)}$`, `$${lin(i + 1, j, t)}$`, `$${lin(i, j + 1, t)}$`, `$${lin(i, j, -t)}$`]),
          sol: [`$${tex(N)} = ${parts}$`, `Çarpım, bölüm ve kuvvet kuralı; $\\log 10 = 1$`, `Sonuç: ${right}`],
          hint: i < 0 ? '$5 = \\frac{10}{2}$ olduğunu kullan.' : undefined,
        });
      }
    },
  ],
};

// ---------------------------------------------------------------- Üstel ve logaritmik denklemler
const denklem: Lesson = {
  id: 'ayt-log-denklem',
  goal: 'Üstel ve logaritmik denklemleri ve eşitsizlikleri çözebilir, bulduğun çözümü tanım koşuluyla denetleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir kültürde 3 bakteri var ve sayı her saat ikiye katlanıyor. Kaç saatte 96 olur? $3 \\cdot 2^t = 96$, yani $2^t = 32$ ve $t = 5$.\n\nBilinmeyen üste olduğu için buna **üstel denklem** denir. $2^t = 40$ olsaydı yanıt bir logaritma olurdu: $t = \\log_2 40$.',
      viz: { t: 'plot', x: [0, 6], y: [0, 110], fns: [{ f: (x) => 3 * 2 ** x, label: 'y = 3 · 2ᵗ', tone: 'acc' }], hlines: [96], pts: [{ x: 5, y: 96, label: '(5, 96)', tone: 'warn' }], xLabel: 't' },
    },
    {
      k: 'explain',
      text: 'Üstel denklemde iki yol var.\n\n1. Tabanları eşitle. Üstel fonksiyon birebir olduğu için üsler de eşit olur.\n2. Tabanlar eşitlenemiyorsa iki tarafın logaritmasını al: $3^x = 7$ ise $x = \\log_3 7$.',
      viz: { t: 'formula', tex: 'a^{f(x)} = a^{g(x)} \\iff f(x) = g(x)' },
      rule: 'Üstel denklem: tabanları eşitle, sonra üsleri eşitle. Eşitlenemiyorsa logaritma al: $a^x = b \\iff x = \\log_a b$.',
    },
    {
      k: 'quiz',
      text: '$9^x = 27^{x - 1}$ denkleminin çözümü kaçtır?',
      options: ['$1$', '$3$', '$-3$', '$\\frac{3}{5}$', '$2$'],
      answer: 1,
      why: 'Tabanı $3$ yap: $3^{2x} = 3^{3x - 3}$. Üsler eşit: $2x = 3x - 3$, öyleyse $x = 3$. $-3$ yanıtı işaret hatasından gelir.',
    },
    {
      k: 'example',
      text: '$4^x - 6 \\cdot 2^x + 8 = 0$ denklemini çöz.',
      viz: { t: 'plot', x: [-1, 3], y: [-3, 6], fns: [{ f: (x) => 4 ** x - 6 * 2 ** x + 8, label: 'y = 4ˣ − 6 · 2ˣ + 8', tone: 'acc' }], pts: [{ x: 1, y: 0, label: '1', tone: 'warn' }, { x: 2, y: 0, label: '2', tone: 'warn' }] },
      lines: [
        '$4^x = (2^2)^x = (2^x)^2$. Yeni değişken: $t = 2^x$',
        '$t^2 - 6t + 8 = 0$, yani $(t - 2)(t - 4) = 0$',
        '$t = 2$ veya $t = 4$',
        '$2^x = 2$ ise $x = 1$; $2^x = 4$ ise $x = 2$.',
        '$t = 2^x$ her zaman pozitiftir. Negatif bir $t$ çıksaydı atılırdı.',
        'Çözüm kümesi: $\\{1, 2\\}$',
      ],
    },
    {
      k: 'explain',
      text: 'Logaritmik denklemde önce kurallarla tek logaritmaya in. $\\log_a f(x) = c$ ise $f(x) = a^c$. $\\log_a f(x) = \\log_a g(x)$ ise $f(x) = g(x)$.\n\nSonra **denetle**: bulunan her $x$, bütün logaritmaların içini pozitif yapmalı. Yapmıyorsa o kök atılır.',
      rule: 'Logaritmik denklemde her kökü denetle: logaritmanın içi pozitif, tabanı pozitif ve $1$\'den farklı olmalı.',
    },
    {
      k: 'quiz',
      text: '$\\log_3(x + 1) + \\log_3(x - 1) = 1$ denkleminin çözüm kümesi hangisidir?',
      options: ['$\\{-2, 2\\}$', '$\\{-2\\}$', '$\\{4\\}$', '$\\{2\\}$', '$\\{\\sqrt{2}\\}$'],
      answer: 3,
      why: 'Çarpım kuralı: $\\log_3 (x^2 - 1) = 1$, öyleyse $x^2 - 1 = 3$ ve $x = \\pm 2$. $x = -2$ için $\\log_3(-1)$ tanımsız; bu kök atılır. Çözüm: $\\{2\\}$.',
    },
    {
      k: 'explain',
      text: '$a > 1$ iken $a^x$ ve $\\log_a x$ artandır: eşitsizliğin yönü korunur.\n\n$0 < a < 1$ iken ikisi de azalandır: büyük girdi küçük çıktı verir, yön **değişir**. $2^x < 2^3 \\iff x < 3$, ama $\\left(\\frac{1}{2}\\right)^x < \\left(\\frac{1}{2}\\right)^3 \\iff x > 3$.',
      viz: {
        t: 'plot',
        x: [-1, 5],
        y: [-0.5, 9],
        fns: [
          { f: (x) => 2 ** x, label: 'y = 2ˣ', tone: 'acc' },
          { f: (x) => 0.5 ** x, label: 'y = (1/2)ˣ', tone: 'info' },
        ],
        vlines: [3],
      },
      rule: 'Taban $1$\'den büyükse eşitsizliğin yönü korunur; taban $0$ ile $1$ arasındaysa yön değişir.',
    },
    {
      k: 'quiz',
      text: '$\\left(\\frac{1}{3}\\right)^{x - 2} > 9$ eşitsizliğinin çözüm kümesi hangisidir?',
      options: ['$x < 0$', '$x > 0$', '$x < 4$', '$x > 4$', '$x < -4$'],
      answer: 0,
      why: '$9 = \\left(\\frac{1}{3}\\right)^{-2}$. Taban $1$\'den küçük, yön değişir: $x - 2 < -2$, yani $x < 0$. $x > 0$ yanıtı yönü çevirmemekten gelir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Logaritmalı eşitsizlikte tanım koşulunu unutma. $\\log_2 (x - 3) < 2$ için $x - 3 < 4$ yetmez. $x - 3 > 0$ da gerekir.\n\nÇözüm: $3 < x < 7$. Yalnız $x < 7$ yazan, $x = 2$ gibi tanımsız değerleri de almış olur.',
      viz: { t: 'numline', min: 0, max: 10, marks: [{ x: 3, label: '3', tone: 'dim' }, { x: 7, label: '7', tone: 'dim' }], ranges: [{ from: 3, to: 7, openFrom: true, openTo: true, tone: 'ok' }] },
    },
    {
      k: 'input',
      text: '$\\log_{\\frac{1}{2}}(x - 1) > -3$ eşitsizliğini sağlayan kaç tam sayı $x$ vardır?',
      answer: 7,
      hints: ['$-3 = \\log_{\\frac{1}{2}} 8$, çünkü $\\left(\\frac{1}{2}\\right)^{-3} = 8$.', 'Taban $1$\'den küçük: yön değişir. Tanım koşulunu da ekle.'],
      solution: 'Yön değişir: $x - 1 < 8$. Tanım: $x - 1 > 0$. Öyleyse $1 < x < 9$; tam sayılar $2, 3, \\dots, 8$. Toplam $7$ tane.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1937 ve 1948',
      who: 'Claude Shannon',
      text: 'Shannon 1937\'de mantık cebirinin elektrik devreleriyle kurulabileceğini gösterdi. 1948\'de bilgiyi ölçmenin yolunu buldu. Birimi **bit**: bir evet-hayır sorusunun yanıtı.\n\n$N$ eşit olası durumdan birini bulmak için kaç soru gerekir? $2^n = N$ denkleminden $n = \\log_2 N$.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Para yıllık yüzde 10 faizle kaç yılda iki katına çıkar? $1{,}1^t = 2$, öyleyse $t = \\frac{\\log 2}{\\log 1{,}1} \\approx 7{,}3$ yıl.\n- Kemikte kalan karbon-14 miktarından yaşı bulmak bir üstel denklemdir.\n- İlacın kandaki miktarının yarıya inme süresi de böyle bulunur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Üstel denklem: tabanları eşitle ya da logaritma al. $a^{2x}$ görürsen $t = a^x$ yaz; $t > 0$.\n- Logaritmik denklem: tek logaritmaya in, sonra her kökü denetle.\n- Taban $0$ ile $1$ arasındaysa eşitsizliğin yönü değişir.\n\nKarıştırma: denklemi çözmek ile kökü denetlemek. İkisi de gerekir.',
    },
  ],
  gens: [
    // exponential equations
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([2, 3, 5]);
        const N = r.pick([6, 7, 10, 11, 12, 13, 15].filter((n) => n % a !== 0));
        let p = r.int(-3, 3);
        if (p === 0) p = 1;
        const right = `$\\log_{${a}} ${N} ${p > 0 ? '-' : '+'} ${Math.abs(p)}$`;
        return mcq({
          text: `$${a}^{${xp(p)}} = ${N}$ olduğuna göre $x$ kaçtır?`,
          right,
          wrong: [`$\\log_{${a}} ${N} ${p > 0 ? '+' : '-'} ${Math.abs(p)}$`, `$\\log_{${N}} ${a} ${p > 0 ? '-' : '+'} ${Math.abs(p)}$`, `$\\log_{${a}} (${N} ${p > 0 ? '-' : '+'} ${Math.abs(p)})$`, `$${fr(N, a)} ${p > 0 ? '-' : '+'} ${Math.abs(p)}$`],
          sol: [`$${N}$ sayısı $${a}$ tabanının tam kuvveti değil: logaritma al.`, `$${xp(p)} = \\log_{${a}} ${N}$`, `$x = ${right.slice(1, -1)}$`],
        });
      }
      const b = r.pick([2, 3]);
      const B = b * b;
      if (lv === 2) {
        const [s1, s2] = two(r, range(0, b === 2 ? 4 : 3));
        const S = b ** s1 + b ** s2;
        const P = b ** (s1 + s2);
        return numQ({
          text: `$${B}^x - ${S} \\cdot ${b}^x + ${P} = 0$ denkleminin köklerinin toplamı kaçtır?`,
          ans: s1 + s2,
          wrong: [S, P, s1 * s2, s1 + s2 + 1],
          sol: [`$t = ${b}^x$ yaz: $t^2 - ${S}t + ${P} = 0$`, `$(t - ${b ** s1})(t - ${b ** s2}) = 0$`, `$${b}^x = ${b ** s1}$ ise $x = ${s1}$; $${b}^x = ${b ** s2}$ ise $x = ${s2}$`, `Toplam: $${s1 + s2}$`],
        });
      }
      const s = r.int(1, b === 2 ? 4 : 3);
      const R = b ** s;
      let k = r.int(1, 6);
      if (k === R) k++;
      const c = R - k;
      return numQ({
        text: `$${B}^x ${c >= 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c) + ' \\cdot '}${b}^x - ${R * k} = 0$ denkleminin çözümü kaçtır?`,
        ans: s,
        positive: false,
        wrong: [R, s + 1, -k, s - 1],
        sol: [`$t = ${b}^x$ yaz ($t > 0$): $${poly([1, -c, -R * k], 't')} = 0$`, `$(t - ${R})(t + ${k}) = 0$: $t = ${R}$ veya $t = -${k}$`, `$t = ${b}^x > 0$, öyleyse $t = -${k}$ atılır.`, `$${b}^x = ${R}$, öyleyse $x = ${s}$`],
      });
    },
    // logarithmic equations, with the check
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([2, 3, 5, 7]);
        const q = r.int(2, 4);
        const x = r.int(2, 9);
        const p = r.pick([-1, 1, 2, 3, 4, 5]);
        const rr = q * x - x - p;
        return numQ({
          text: `$\\log_{${a}}(${xp(p)}) = \\log_{${a}}(${poly([q, -rr])})$ olduğuna göre $x$ kaçtır?`,
          ans: x,
          positive: false,
          wrong: [(p - rr) / (q - 1), (p + rr) / (q + 1), -x, x + 1].filter((v) => Number.isInteger(v)),
          sol: [`Logaritma birebir: $${xp(p)} = ${poly([q, -rr])}$`, `$${tex(p + rr)} = ${cf(q - 1)}x$, öyleyse $x = ${x}$`, `Denetim: $${x} ${p < 0 ? '-' : '+'} ${Math.abs(p)} = ${x + p} > 0$, kök geçerli.`],
        });
      }
      if (lv === 2) {
        const a = r.pick([2, 3]);
        const k = a === 2 ? r.int(3, 5) : r.int(2, 3);
        const N = a ** k;
        const all = range(1, N).filter((u) => N % u === 0 && u * u < N);
        const us = all.length > 1 ? all.slice(1) : all;
        const u = r.pick(us);
        const v = N / u;
        const p = r.int(-3, 3);
        const q = p + v - u;
        const x1 = u - p;
        const x2 = -v - p;
        return numQ({
          text: `$\\log_{${a}}(${xp(p)}) + \\log_{${a}}(${xp(q)}) = ${k}$ denkleminin çözümü kaçtır?`,
          ans: x1,
          positive: false,
          wrong: [x2, x1 + x2, -x1, x1 + 1],
          sol: [`Çarpım kuralı: $(${xp(p)})(${xp(q)}) = ${a}^{${k}} = ${N}$`, `$${poly([1, p + q, p * q - N])} = 0$`, `Kökler: $x = ${x1}$ ve $x = ${x2}$`, `Denetim: $x = ${x2}$ için $${xp(p)} = ${x2 + p} < 0$; atılır.`, `Çözüm: $x = ${x1}$`],
          hint: 'Bulduğun her kökü logaritmaların içine koyup denetle.',
        });
      }
      if (r.bool()) {
        const m = r.pick([2, 3]);
        const j = m === 2 ? r.pick([1, 2]) : 1;
        const s = m * j;
        const a = r.pick(s <= 3 ? [2, 3] : [2]);
        const T = j * (m + 1);
        return numQ({
          text: `$\\log_{${a}} x + \\log_{${a ** m}} x = ${T}$ olduğuna göre $x$ kaçtır?`,
          ans: a ** s,
          wrong: [a ** T, s, a ** (s + 1), a ** (T / 2)].filter((v) => Number.isInteger(v)),
          sol: [`$\\log_{${a ** m}} x = \\log_{${a}^{${m}}} x = ${fr(1, m)}\\log_{${a}} x$`, `$\\log_{${a}} x = u$ dersen: $u + ${fr(1, m)}u = ${T}$`, `$${fr(m + 1, m)}u = ${T}$, öyleyse $u = ${s}$`, `$x = ${a}^{${s}} = ${a ** s}$`],
        });
      }
      const a = r.pick([2, 3]);
      let s1 = 0;
      let s2 = 0;
      while (s1 === s2 || s1 + s2 < 1 || s1 + s2 > (a === 2 ? 7 : 4)) {
        s1 = r.int(-2, 5);
        s2 = r.int(-2, 5);
      }
      const S = s1 + s2;
      const P = s1 * s2;
      return numQ({
        text: `$(\\log_{${a}} x)^2 ${sgn(-S, `\\log_{${a}} x`)} ${P === 0 ? '' : sgn(P)} = 0$ denkleminin köklerinin çarpımı kaçtır?`.replace('  ', ' '),
        ans: a ** S,
        positive: false,
        wrong: [P, S, a ** Math.abs(P), a ** s1 + a ** s2].filter((v) => Number.isInteger(v)),
        sol: [`$u = \\log_{${a}} x$ yaz: $${poly([1, -S, P], 'u')} = 0$`, `$u_1 + u_2 = ${S}$`, `$x_1 x_2 = ${a}^{u_1} \\cdot ${a}^{u_2} = ${a}^{u_1 + u_2} = ${a}^{${S}}$`, `Sonuç: $${a ** S}$`],
        hint: 'Kökler çarpımında logaritmalar toplanır.',
      });
    },
    // inequalities
    (r, lv) => {
      const a = r.pick([2, 3]);
      const p = r.nz(-4, 4);
      if (lv === 1) {
        const k = r.int(1, a === 2 ? 5 : 3);
        const strict = r.bool();
        const ans = strict ? k + p - 1 : k + p;
        return numQ({
          text: `$${a}^{${xp(-p)}} ${strict ? '<' : '\\le'} ${a ** k}$ eşitsizliğini sağlayan en büyük $x$ tam sayısı kaçtır?`,
          ans,
          positive: false,
          wrong: [strict ? k + p : k + p - 1, k - p, ans + 1, -ans],
          sol: [`$${a ** k} = ${a}^{${k}}$; taban $${a} > 1$, yön korunur.`, `$${xp(-p)} ${strict ? '<' : '\\le'} ${k}$, yani $x ${strict ? '<' : '\\le'} ${k + p}$`, `En büyük tam sayı: $${ans}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(1, a === 2 ? 5 : 3);
        return numQ({
          text: `$\\left(\\frac{1}{${a}}\\right)^{${xp(-p)}} < ${a ** k}$ eşitsizliğini sağlayan en küçük $x$ tam sayısı kaçtır?`,
          ans: p - k + 1,
          positive: false,
          wrong: [p - k, p + k + 1, k - p + 1, p - k + 2],
          sol: [`$${a ** k} = \\left(\\frac{1}{${a}}\\right)^{-${k}}$`, `Taban $1$'den küçük, yön değişir: $${xp(-p)} > -${k}$`, `$x > ${p - k}$; en küçük tam sayı $${p - k + 1}$`],
        });
      }
      const k = r.int(2, a === 2 ? 4 : 2);
      const A = a ** k;
      if (r.bool()) {
        return numQ({
          text: `$\\log_{${a}}(${xp(-p)}) < ${k}$ eşitsizliğini sağlayan kaç tam sayı $x$ vardır?`,
          ans: A - 1,
          wrong: [A, A + 1, k, A - 2],
          sol: [`Taban $${a} > 1$: $${xp(-p)} < ${a}^{${k}} = ${A}$`, `Tanım: $${xp(-p)} > 0$`, `$${p} < x < ${p + A}$: $${A - 1}$ tam sayı`],
        });
      }
      return numQ({
        text: `$\\log_{\\frac{1}{${a}}}(${xp(-p)}) \\ge -${k}$ eşitsizliğini sağlayan kaç tam sayı $x$ vardır?`,
        ans: A,
        wrong: [A - 1, A + 1, k, 2 * A],
        sol: [`$-${k} = \\log_{\\frac{1}{${a}}} ${A}$, çünkü $\\left(\\frac{1}{${a}}\\right)^{-${k}} = ${A}$`, `Taban $1$'den küçük, yön değişir: $${xp(-p)} \\le ${A}$`, `Tanım: $${xp(-p)} > 0$. Öyleyse $${p} < x \\le ${p + A}$`, `Tam sayı sayısı: $${A}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Logaritma nerede? Deprem, ses, pH
const uygulama: Lesson = {
  id: 'ayt-log-uygulama',
  goal: 'Logaritmik ölçeğin ne olduğunu açıklayabilir; deprem büyüklüğü, desibel, pH, yarı ömür ve büyüme sorularını çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Duyulabilen en hafif ses ile kulağı acıtan ses arasında yaklaşık $10^{12}$ kat şiddet farkı vardır. Bu aralığı düz bir cetvele sığdıramazsın.\n\nÇözüm: sayıların kendisini değil, logaritmalarını yaz. Buna **logaritmik ölçek** denir. Ölçekte her adım 10 kat demektir.',
      viz: {
        t: 'table',
        head: ['Şiddet (kat)', '$1$', '$10$', '$100$', '$1000$', '$10^4$'],
        rows: [['Ölçekteki yeri', '$0$', '$1$', '$2$', '$3$', '$4$']],
      },
      rule: 'Logaritmik ölçekte eşit adımlar eşit oranlardır: 10 tabanında bir adım, 10 kat demektir.',
    },
    {
      k: 'explain',
      text: 'Deprem büyüklüğü, sismografın ölçtüğü genliğin (yer hareketinin) logaritmasıdır: $M = \\log \\frac{A}{A_0}$. $A_0$, karşılaştırma için seçilmiş çok küçük bir genliktir.\n\nİki deprem için bölüm kuralı: $M_2 - M_1 = \\log \\frac{A_2}{A_1}$.',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: '4 büyüklüğündeki depreme göre genlik',
        data: [
          { label: 'M = 4', value: 1 },
          { label: 'M = 5', value: 10 },
          { label: 'M = 6', value: 100 },
        ],
        unit: 'kat',
      },
      rule: 'Deprem: $M_2 - M_1 = \\log \\frac{A_2}{A_1}$. Büyüklük 1 artınca genlik 10 kat artar.',
    },
    {
      k: 'quiz',
      text: '6 büyüklüğündeki bir depremin genliği, 4 büyüklüğündeki bir depremin genliğinin kaç katıdır?',
      options: ['$2$', '$20$', '$100$', '$1000$', '$1{,}5$'],
      answer: 2,
      why: '$\\log \\frac{A_2}{A_1} = 6 - 4 = 2$, öyleyse $\\frac{A_2}{A_1} = 10^2 = 100$. $2$ yanıtı, büyüklükleri doğrudan oranlamaktan gelir.',
    },
    {
      k: 'explain',
      text: 'Ses düzeyi **desibel** (dB) ile ölçülür: $L = 10 \\log \\frac{I}{I_0}$. $I$ sesin şiddeti, $I_0$ duyulabilen en hafif sesin şiddetidir.\n\nŞiddet 10 kat artarsa logaritma 1 artar; $L$ ise 10 dB artar.',
      viz: {
        t: 'table',
        head: ['Ses', 'Yaklaşık düzey'],
        rows: [
          ['Fısıltı', '30 dB'],
          ['Konuşma', '60 dB'],
          ['Ağrı eşiği', '120 dB'],
        ],
      },
      rule: '$L = 10 \\log \\frac{I}{I_0}$: şiddet 10 kat artınca ses düzeyi 10 dB artar.',
    },
    {
      k: 'example',
      text: '60 dB\'lik bir konuşma ile 90 dB\'lik bir motor sesi var. Motor sesinin şiddeti, konuşmanınkinin kaç katıdır?',
      lines: [
        'Bölüm kuralı: $L_2 - L_1 = 10 \\log \\frac{I_2}{I_0} - 10 \\log \\frac{I_1}{I_0} = 10 \\log \\frac{I_2}{I_1}$',
        '$90 - 60 = 30 = 10 \\log \\frac{I_2}{I_1}$',
        '$\\log \\frac{I_2}{I_1} = 3$',
        '$\\frac{I_2}{I_1} = 10^3 = 1000$',
        '30 dB fark, 1000 kat şiddet demektir.',
      ],
    },
    {
      k: 'explain',
      text: 'Asitlik pH ile ölçülür: $\\mathrm{pH} = -\\log [\\mathrm{H}^+]$. $[\\mathrm{H}^+]$, bir litredeki hidrojen iyonu miktarıdır.\n\nSaf suda $[\\mathrm{H}^+] = 10^{-7}$, yani pH $7$. pH 1 azalınca $[\\mathrm{H}^+]$ 10 kat artar: çözelti 10 kat daha asidik olur.',
      viz: {
        t: 'numline',
        min: 0,
        max: 14,
        labelEvery: 7,
        marks: [
          { x: 2, label: 'limon', tone: 'warn' },
          { x: 7, label: 'saf su', tone: 'ok' },
          { x: 12, label: 'çamaşır suyu', tone: 'info' },
        ],
      },
      rule: '$\\mathrm{pH} = -\\log [\\mathrm{H}^+]$. pH 1 azalınca asitlik 10 kat artar.',
    },
    {
      k: 'quiz',
      text: 'Bir çözeltideki $[\\mathrm{H}^+]$ miktarı 1000 katına çıkarılıyor. Çözeltinin pH değeri nasıl değişir?',
      options: ['3 artar', '3 azalır', '1000 azalır', '30 azalır', '10 katına çıkar'],
      answer: 1,
      why: '$\\log 1000 = 3$: logaritma 3 artar. pH bu logaritmanın **eksi** işaretlisidir; öyleyse pH 3 azalır. "3 artar" yanıtı eksi işaretini unutmaktan gelir.',
    },
    {
      k: 'explain',
      text: 'Radyoaktif bir maddenin yarısının bozunduğu süreye **yarı ömür** denir. Yarı ömür $T$ ise $t$ süre sonra kalan miktar:\n\n$$N = N_0 \\cdot \\left(\\tfrac{1}{2}\\right)^{t/T}$$\n\nSürgüyle zamanı ilerlet. Burada $N_0 = 100$ gram, $T = 10$ yıl.',
      viz: {
        t: 'dyn',
        param: { label: 't', min: 0, max: 40, step: 5, value: 10, unit: 'yıl' },
        view: (t) => ({ t: 'plot', x: [0, 40], y: [0, 110], fns: [{ f: (x) => 100 * 0.5 ** (x / 10), label: 'N = 100 · (1/2)^(t/10)', tone: 'acc' }], pts: [{ x: t, y: 100 * 0.5 ** (t / 10), tone: 'warn' }], xLabel: 't', yLabel: 'N' }),
        caption: (t) => `$t = ${t}$ yıl: kalan $${tex(Math.round(100 * 0.5 ** (t / 10) * 100) / 100)}$ gram.${t % 10 === 0 && t > 0 ? ` ${t / 10} kez yarılandı.` : ''}`,
      },
      rule: 'Yarı ömür $T$ ise kalan miktar: $N = N_0 \\cdot \\left(\\frac{1}{2}\\right)^{t/T}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Logaritmik ölçekte fark, oran demektir. 8 büyüklüğündeki deprem, 4 büyüklüğündekinin 2 katı değildir: genliği $10^4 = 10\\,000$ katıdır.\n\nDesibeller de toplanmaz. 60 dB\'lik iki ses birlikte yaklaşık 63 dB eder, 120 dB değil.',
    },
    {
      k: 'input',
      text: 'Bir bakteri türünün sayısı her 20 dakikada iki katına çıkıyor. 1000 bakteri kaç dakika sonra 64 000 olur?',
      answer: 120,
      unit: 'dakika',
      hints: ['$1000 \\cdot 2^{t/20} = 64\\,000$', '$2^{t/20} = 64 = 2^6$'],
      solution: '$2^{t/20} = 64 = 2^6$, öyleyse $\\frac{t}{20} = 6$ ve $t = 120$ dakika.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1935',
      who: 'Charles Richter',
      text: 'Kaliforniya\'da Richter depremleri karşılaştırmak istiyordu. Depremler arasında milyonlarca kat güç farkı vardı. Bu yüzden logaritmik bir ölçek kurdu.\n\nBüyüklük 1 artınca yer hareketi 10 kat, açığa çıkan enerji yaklaşık 32 kat artar.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Piyanoda bir oktav yukarıdaki nota, frekansı tam 2 katı olan notadır. Bir oktavda 12 yarım ses vardır; her biri frekansı $2^{1/12}$ ile çarpar.\n- Bilgisayarda $N$ farklı durumu kaydetmek için $\\log_2 N$ bit gerekir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Logaritmik ölçekte bir adım, bir kat demektir (10 tabanında 10 kat).\n- Deprem: $M_2 - M_1 = \\log \\frac{A_2}{A_1}$. Ses: $L = 10 \\log \\frac{I}{I_0}$. pH $= -\\log [\\mathrm{H}^+]$.\n- Yarı ömür: $N = N_0 \\left(\\frac{1}{2}\\right)^{t/T}$.\n\nKarıştırma: ölçekteki fark ile gerçek oran.',
    },
  ],
  gens: [
    // earthquakes
    (r, lv) => {
      if (lv === 1) {
        const m1 = r.int(3, 6);
        const d = r.int(1, 4);
        return numQ({
          text: `${m1 + d} büyüklüğündeki bir depremin genliği, ${m1} büyüklüğündeki bir depremin genliğinin kaç katıdır?`,
          ans: 10 ** d,
          wrong: [d, 10 * d, 10 ** (d + 1), 2 * d],
          sol: [`$\\log \\frac{A_2}{A_1} = ${m1 + d} - ${m1} = ${d}$`, `$\\frac{A_2}{A_1} = 10^{${d}} = ${tex(10 ** d)}$`],
        });
      }
      if (lv === 2) {
        const m1 = r.int(30, 55) / 10;
        const d = r.int(1, 3);
        return numQ({
          text: `Büyüklüğü $${tex(m1)}$ olan bir depremden sonra genliği bunun $${tex(10 ** d)}$ katı olan bir deprem oluyor. İkinci depremin büyüklüğü kaçtır?`,
          ans: m1 + d,
          wrong: [m1 * 10 ** d > 100 ? m1 + 10 * d : m1 * 10 ** d, m1 + d + 1, m1 * d, m1 + 10 ** d > 100 ? m1 + 2 * d : m1 + 10 ** d],
          sol: [`$M_2 - M_1 = \\log \\frac{A_2}{A_1} = \\log ${tex(10 ** d)} = ${d}$`, `$M_2 = ${tex(m1)} + ${d} = ${tex(m1 + d)}$`],
        });
      }
      const D = r.pick([2, 4]);
      const m1 = r.int(3, 5);
      const right = `$10^{${1.5 * D}}$`;
      return mcq({
        text: `Bir modelde depremin açığa çıkardığı enerji $\\log E = 4{,}8 + 1{,}5M$ ile verilir. ${m1 + D} büyüklüğündeki bir depremin enerjisi, ${m1} büyüklüğündekinin kaç katıdır?`,
        right,
        wrong: others(right, [`$10^{${D}}$`, `$10^{${2 * D}}$`, `$10^{${1.5 * D + 1}}$`, `$${tex(1.5 * D)}$`, `$10^{${3 * D}}$`]),
        sol: [`$\\log E_2 - \\log E_1 = 1{,}5(M_2 - M_1) = 1{,}5 \\cdot ${D} = ${tex(1.5 * D)}$`, `Bölüm kuralı: $\\log \\frac{E_2}{E_1} = ${tex(1.5 * D)}$`, `$\\frac{E_2}{E_1} = 10^{${1.5 * D}}$`],
      });
    },
    // decibels
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(1, 4);
        return numQ({
          text: `Bir sesin şiddeti $${tex(10 ** k)}$ katına çıkarılıyor. Ses düzeyi kaç desibel artar?`,
          ans: 10 * k,
          unit: 'dB',
          wrong: [k, 10 ** k, 10 * k + 10, 100 * k],
          sol: [`$L_2 - L_1 = 10 \\log \\frac{I_2}{I_1} = 10 \\log ${tex(10 ** k)}$`, `$= 10 \\cdot ${k} = ${10 * k}$ dB`],
        });
      }
      if (lv === 2) {
        const L1 = r.int(3, 6) * 10;
        const d = r.int(2, 4);
        const L2 = L1 + 10 * d;
        return numQ({
          text: `Bir yerdeki ses düzeyi $${L1}$ dB, başka bir yerdeki $${L2}$ dB ölçülüyor. İkinci sesin şiddeti birincininkinin kaç katıdır?`,
          ans: 10 ** d,
          wrong: [10 * d, d, 10 ** (d + 1), 10 ** (d - 1)],
          sol: [`$${L2} - ${L1} = 10 \\log \\frac{I_2}{I_1}$`, `$\\log \\frac{I_2}{I_1} = ${d}$`, `$\\frac{I_2}{I_1} = 10^{${d}} = ${tex(10 ** d)}$`],
        });
      }
      const L = r.int(4, 7) * 10;
      const n = r.pick([10, 100, 1000]);
      const k = Math.round(Math.log10(n));
      const machine = r.pick(['makine', 'hoparlör', 'vantilatör']);
      return numQ({
        text: `Her biri tek başına $${L}$ dB ses çıkaran $${tex(n)}$ özdeş ${machine} birlikte çalışıyor. Şiddetler toplandığına göre toplam ses düzeyi kaç dB olur?`,
        ans: L + 10 * k,
        unit: 'dB',
        wrong: [L + k, L * k, L + n > 200 ? L * 2 : L + n, L + 10],
        sol: [`Şiddet $${tex(n)}$ katına çıkar: $I_2 = ${tex(n)} \\cdot I_1$`, `$L_2 = L_1 + 10 \\log ${tex(n)} = ${L} + 10 \\cdot ${k}$`, `$L_2 = ${L + 10 * k}$ dB`],
      });
    },
    // half-life and doubling
    (r, lv) => {
      const T = r.int(2, 12);
      if (lv === 1) {
        const k = r.int(1, 4);
        const m = r.int(1, 9);
        const N0 = m * 2 ** k * (k <= 2 ? 5 : 1);
        return numQ({
          text: `Yarı ömrü $${T}$ yıl olan radyoaktif bir maddeden $${N0}$ gram var. $${k * T}$ yıl sonra kaç gram kalır?`,
          ans: N0 / 2 ** k,
          unit: 'gram',
          wrong: [N0 / (2 * k), N0 - N0 / 2 ** k, N0 / 2 ** (k + 1), N0 / 2 ** (k - 1)],
          sol: [`$${k * T}$ yıl, $\\frac{${k * T}}{${T}} = ${k}$ yarı ömürdür.`, `$N = ${N0} \\cdot \\left(\\frac{1}{2}\\right)^{${k}} = \\frac{${N0}}{${2 ** k}}$`, `$N = ${tex(N0 / 2 ** k)}$ gram`],
        });
      }
      if (lv === 2) {
        const k = r.int(2, 6);
        const N0 = r.pick([100, 200, 300, 500]);
        const who = r.pick(['bakteri', 'maya hücresi']);
        return numQ({
          text: `Bir kaptaki ${who} sayısı her $${T}$ saatte iki katına çıkıyor. Başta $${N0}$ ${who} var. Kaç saat sonra sayı $${tex(N0 * 2 ** k)}$ olur?`,
          ans: k * T,
          unit: 'saat',
          wrong: [2 ** k * T > 200 ? (k + 2) * T : 2 ** k * T, (k + 1) * T, (k - 1) * T, k + T],
          sol: [`$${N0} \\cdot 2^{t/${T}} = ${tex(N0 * 2 ** k)}$`, `$2^{t/${T}} = ${2 ** k} = 2^{${k}}$`, `$\\frac{t}{${T}} = ${k}$, öyleyse $t = ${k * T}$ saat`],
        });
      }
      const k = r.int(2, 4);
      const t = k * T;
      let j = r.int(1, 6);
      if (j === k) j++;
      return numQ({
        text: `Radyoaktif bir maddenin $${t}$ yılda $\\frac{${2 ** k - 1}}{${2 ** k}}$ kadarı bozunuyor. Başlangıçtaki miktarın $\\frac{1}{${2 ** j}}$ kadarı kaç yıl sonra kalır?`,
        ans: j * T,
        unit: 'yıl',
        wrong: [j * t, T, (j + 1) * T, (j * t) / 2 === j * T ? j * T + t : (j * t) / 2],
        sol: [`Kalan: $1 - \\frac{${2 ** k - 1}}{${2 ** k}} = \\frac{1}{${2 ** k}} = \\left(\\frac{1}{2}\\right)^{${k}}$`, `$${t}$ yılda $${k}$ yarı ömür geçmiş: $T = \\frac{${t}}{${k}} = ${T}$ yıl`, `$\\frac{1}{${2 ** j}} = \\left(\\frac{1}{2}\\right)^{${j}}$: $${j}$ yarı ömür gerekir.`, `$${j} \\cdot ${T} = ${j * T}$ yıl`],
      });
    },
  ],
};

export default [ustel, logaritma, kurallar, taban, eln, denklem, uygulama] satisfies Lesson[];
