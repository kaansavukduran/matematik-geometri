// AYT · Limit ve süreklilik
import type { Lesson, Plot, Rng } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, poly, sgn, tex, tr } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** a negative number in brackets for a product: par(-3) = '(-3)' */
const par = (x: number): string => (x < 0 ? `(${tex(x)})` : tex(x));
/** wrong options: different from the right one and from each other */
const others = (right: string, cands: string[], n = 4): string[] => {
  const out: string[] = [];
  for (const c of cands) if (c !== right && !out.includes(c)) out.push(c);
  return out.slice(0, n);
};
/** the last spoken word of a whole number in Turkish: 40 → kırk, 300 → yüz */
function lastWord(x: number): string {
  const n = Math.abs(Math.round(x));
  const ones = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const tens = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  if (n === 0) return 'sıfır';
  if (n % 10) return ones[n % 10];
  if (n % 100) return tens[(n % 100) / 10];
  if (n % 1000) return 'yüz';
  if (n % 1e6) return 'bin';
  return 'milyon';
}
/** a Turkish case ending after a whole number, with the apostrophe: ek(10, 'e') = "'a", ek(3, 'e') = "'e" */
function ek(x: number, t: 'e' | 'den'): string {
  const w = lastWord(x);
  const vowels = [...w].filter((c) => 'aıoueiöü'.includes(c));
  const back = 'aıou'.includes(vowels[vowels.length - 1]);
  const endV = 'aıoueiöü'.includes(w[w.length - 1]);
  const hard = 'çfhkpsşt'.includes(w[w.length - 1]);
  const two = back ? 'a' : 'e';
  if (t === 'e') return `'${endV ? 'y' : ''}${two}`;
  return `'${hard ? 't' : 'd'}${two}n`;
}
/** "$3$'e": a whole number in math with its case ending */
const ne = (x: number, t: 'e' | 'den' = 'e'): string => `$${tex(x)}$${ek(x, t)}`;
/** \lim_{x \to a}, with an optional side: lim(2, '-') = \lim_{x \to 2^-} */
const lim = (a: number | string, side: '' | '-' | '+' = ''): string => `\\lim_{x \\to ${typeof a === 'number' ? tex(a) : a}${side ? `^${side}` : ''}}`;
/** a piecewise function as a centred formula */
const cases = (rows: [string, string][], name = 'f(x)'): string => `$$${name} = \\begin{cases} ${rows.map(([e, c]) => `${e} & ${c}`).join(' \\\\ ')} \\end{cases}$$`;
/** a point label in plain text: (2, −3) */
const pt = (x: number, y: number): string => `(${tr(x)}, ${tr(y)})`;
/** a plot window that holds the given y values with a margin */
const yWin = (ys: number[]): [number, number] => [Math.floor(Math.min(...ys, 0)) - 1, Math.ceil(Math.max(...ys, 0)) + 1];
/** x - m as a factor: '(x - 3)', '(x + 2)', 'x' */
const fac = (m: number): string => (m === 0 ? 'x' : `(${poly([1, -m])})`);
/** two different whole numbers from [lo, hi] */
function two(r: Rng, lo: number, hi: number, avoid: number[] = []): [number, number] {
  for (;;) {
    const a = r.int(lo, hi);
    const b = r.int(lo, hi);
    if (a !== b && !avoid.includes(a) && !avoid.includes(b)) return [a, b];
  }
}
/** a line through (a, L) with slope m, drawn on [a - 3, a + 3], a hole at (a, L) and maybe a filled point (a, P) */
function holePlot(a: number, L: number, m: number, P: number | null, extra: { x: number; y: number; label: string }[] = []): Plot {
  const f = (x: number) => m * (x - a) + L;
  const pts: NonNullable<Plot['pts']> = [{ x: a, y: L, open: true, tone: 'warn', label: pt(a, L) }];
  if (P !== null) pts.push({ x: a, y: P, tone: 'info', label: pt(a, P) });
  for (const e of extra) pts.push({ x: e.x, y: e.y, tone: 'ok', label: e.label });
  return { t: 'plot', x: [a - 3, a + 3], y: yWin([f(a - 3), f(a + 3), L, P ?? L]), fns: [{ f, tone: 'acc' }], pts };
}

// ---------------------------------------------------------------- Limit fikri
const limitFikri: Lesson = {
  id: 'ayt-limit-fikri',
  goal: 'Bir fonksiyonun bir noktadaki limitini tablodan ve grafikten okuyabilir, limitin fonksiyonun o noktadaki değerinden farklı olabileceğini açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$f(x) = \\frac{x^2 - 1}{x - 1}$ fonksiyonunda $x = 1$ yazamazsın: payda $0$ olur, $f(1)$ tanımsızdır.\n\nPeki $x$, $1$\'e çok yakın bir sayı olunca $f(x)$ ne olur? Bir noktaya **ulaşmadan** ona yaklaşmak, bu ünitenin ana fikridir.',
    },
    {
      k: 'explain',
      text: '$x$\'i $1$\'e iki yandan yaklaştır. $1$\'den küçük sayılarla yaklaşmaya **soldan**, büyük sayılarla yaklaşmaya **sağdan** yaklaşma denir.\n\nTabloya bak: iki yanda da $f(x)$ değerleri $2$\'ye yaklaşıyor.',
      viz: {
        t: 'table',
        head: ['$x$', '$f(x)$'],
        rows: [
          ['$0{,}9$', '$1{,}9$'],
          ['$0{,}99$', '$1{,}99$'],
          ['$0{,}999$', '$1{,}999$'],
          ['$1{,}001$', '$2{,}001$'],
          ['$1{,}01$', '$2{,}01$'],
          ['$1{,}1$', '$2{,}1$'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Nedeni: $x \\ne 1$ iken $\\frac{(x - 1)(x + 1)}{x - 1} = x + 1$. Grafik $y = x + 1$ doğrusudur, yalnız $x = 1$\'deki noktası eksiktir. Eksik noktayı boş daire gösterir.\n\nSürgüyle $x$\'i $1$\'e yaklaştır.',
      viz: {
        t: 'dyn',
        param: { label: 'x', min: 0, max: 2, step: 0.1, value: 0.5 },
        view: (v) => {
          const x = Math.round(v * 10) / 10;
          return {
            t: 'plot',
            x: [-1, 3],
            y: [-1, 4],
            fns: [{ f: (t) => t + 1, tone: 'acc', label: 'y = f(x)' }],
            pts: x === 1 ? [{ x: 1, y: 2, open: true, tone: 'warn', label: '(1, 2)' }] : [{ x: 1, y: 2, open: true, tone: 'warn' }, { x, y: x + 1, tone: 'info', label: pt(x, x + 1) }],
          };
        },
        caption: (v) => {
          const x = Math.round(v * 10) / 10;
          return x === 1 ? '$x = 1$ için $f(1)$ tanımsız: grafikte delik var. Yine de iki yandan gelen değerler $2$\'ye yaklaşıyor.' : `$x = ${tex(x)}$ için $f(x) = ${tex(x + 1)}$. $x$, $1$\'e yaklaştıkça $f(x)$, $2$\'ye yaklaşır.`;
        },
      },
    },
    {
      k: 'quiz',
      text: '$g(x)$ fonksiyonunun bazı değerleri tabloda. $x$, $3$\'e yaklaşırken $g(x)$ hangi sayıya yaklaşır?',
      viz: {
        t: 'table',
        head: ['$x$', '$g(x)$'],
        rows: [
          ['$2{,}9$', '$5{,}8$'],
          ['$2{,}99$', '$5{,}98$'],
          ['$3{,}01$', '$6{,}02$'],
          ['$3{,}1$', '$6{,}2$'],
        ],
      },
      options: ['$5$', '$6$', '$3$', '$6{,}2$', '$5{,}98$'],
      answer: 1,
      why: 'Soldan $5{,}8$, $5{,}98$; sağdan $6{,}2$, $6{,}02$: iki yandan da $6$\'ya yaklaşıyor. $5{,}98$ yalnız bir tahmindir; limit, değerlerin yöneldiği sayıdır.',
    },
    {
      k: 'explain',
      text: 'Bu yaklaşmayı kısaca şöyle yazarız:\n\n$$\\lim_{x \\to 1} \\frac{x^2 - 1}{x - 1} = 2$$\n\nOkunuşu: "$x$, $1$\'e giderken limit $2$\'dir." $\\lim$, Latince *limes* (sınır) sözünden gelir. Ok işareti ($\\to$) "yaklaşır" demektir.',
      rule: '$x$, $a$\'ya iki yandan yaklaşırken $f(x)$ değerleri $L$\'ye yaklaşıyorsa $\\lim_{x \\to a} f(x) = L$ yazılır.',
    },
    {
      k: 'explain',
      text: 'Bu grafikte $x = 2$\'de boş daire $(2, 3)$, dolu nokta $(2, 5)$. Fonksiyonun değeri $f(2) = 5$.\n\nAma $x$, $2$\'ye yaklaşırken değerler $3$\'e yaklaşır: $\\lim_{x \\to 2} f(x) = 3$. Limit $x = 2$\'nin kendisine bakmaz; çevresine bakar.',
      viz: holePlot(2, 3, 1, 5),
      rule: 'Limit $x = a$\'daki değere bakmaz. $\\lim_{x \\to a} f(x)$ ile $f(a)$ farklı olabilir; $f(a)$ tanımsız da olabilir.',
    },
    {
      k: 'example',
      text: '$\\lim_{x \\to 2} \\frac{x^2 + x - 6}{x - 2}$ limitini tabloyla tahmin et.',
      lines: [
        '$x = 2$ yazılamaz: payda $0$ olur. Yakın değerler dene.',
        '$x = 1{,}9$: pay $3{,}61 + 1{,}9 - 6 = -0{,}49$, payda $-0{,}1$; bölüm $4{,}9$',
        '$x = 2{,}1$: pay $4{,}41 + 2{,}1 - 6 = 0{,}51$, payda $0{,}1$; bölüm $5{,}1$',
        'Aynı yolla $x = 1{,}99$ için $4{,}99$, $x = 2{,}01$ için $5{,}01$ çıkar.',
        'İki yandan da değerler $5$\'e yaklaşıyor: limit $5$.',
        'Denetim: $x^2 + x - 6 = (x - 2)(x + 3)$; $x \\ne 2$ iken kesir $x + 3$ olur, $2 + 3 = 5$.',
      ],
    },
    {
      k: 'input',
      text: 'Grafikte $f$ fonksiyonu verilmiştir. $\\lim_{x \\to 2} f(x) + f(2)$ kaçtır?',
      viz: {
        t: 'plot',
        x: [-1, 4],
        y: [-1, 9],
        fns: [{ f: (x) => x * x, tone: 'acc', label: 'y = f(x)' }],
        pts: [
          { x: 2, y: 4, open: true, tone: 'warn', label: '(2, 4)' },
          { x: 2, y: 1, tone: 'info', label: '(2, 1)' },
        ],
      },
      answer: 5,
      hints: ['Limit için eğriyi boş daireye doğru izle.', '$f(2)$, $x = 2$\'deki dolu noktanın $y$ değeridir.'],
      solution: 'Eğri $x = 2$\'ye yaklaşırken $4$\'e gider: limit $4$. Dolu nokta $(2, 1)$, yani $f(2) = 1$. Toplam $4 + 1 = 5$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Sık hata: limit sorulunca hemen $x = a$ yazıp $f(a)$\'yı vermek. Bu yalnız grafik o noktada kopmuyorsa doğrudur.\n\nBir de: tablodaki $5{,}01$ limitin kendisi değildir. Limit, değerlerin **yöneldiği** sayıdır: $5$.',
    },
    {
      k: 'quiz',
      text: 'Aşağıdakilerden hangisi **her zaman** doğrudur?',
      options: [
        '$\\lim_{x \\to a} f(x)$ varsa $f(a)$ da tanımlıdır.',
        '$\\lim_{x \\to a} f(x) = f(a)$ olur.',
        '$f(a)$ tanımsızsa limit de yoktur.',
        'Limit, $a$\'nın çevresindeki değerlere bakılarak bulunur.',
        '$f(a) = 0$ ise limit de $0$ olur.',
      ],
      answer: 3,
      why: 'Limit yalnız yaklaşmaya bakar. Delikli grafiklerde $f(a)$ tanımsız ya da limitten farklı olabilir; bu yüzden öbür dört şık bazen yanlıştır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1683',
      who: 'Jacob Bernoulli',
      text: 'Bernoulli faizi sordu: 1 lira yılda yüzde 100 faizle büyüyor. Faiz $n$ kez eklenirse para $\\left(1 + \\frac{1}{n}\\right)^n$ olur.\n\n$n = 1$: $2$. $n = 12$: $2{,}61$. $n = 365$: $2{,}71$. Sonuç sınırsız büyümez; $2{,}718\\dots$ sayısına yaklaşır. Bu bir limit sorusudur.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Arabanın hız göstergesi "şu andaki" hızı gösterir. Bu, çok kısa sürelerdeki ortalama hızların yaklaştığı sayıdır: bir limittir.\n\nHesap makinesi $\\sqrt{2}$ değerini, gerçek değere adım adım yaklaşan sayılarla bulur. Ekranda gördüğün, bu yaklaşmanın bir adımıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\lim_{x \\to a} f(x) = L$: $x$ iki yandan $a$\'ya yaklaşırken $f(x)$, $L$\'ye yaklaşır.\n- Limiti tabloyla ya da grafikteki eğriyi izleyerek bulursun.\n- Limit $f(a)$\'ya bakmaz; $f(a)$ tanımsız ya da farklı olabilir.\n\nKarıştırma: limit (yaklaşılan değer) ile $f(a)$ (o noktadaki değer).',
    },
  ],
  gens: [
    // read the limit and the value from a graph with a hole
    (r, lv) => {
      const a = r.int(-2, 3);
      const m = r.pick([1, -1, 2, -2]);
      const L = r.int(-2, 4);
      let P = r.int(-2, 5);
      if (P === L) P = L + 2;
      if (lv === 1) {
        return numQ({
          text: `Grafikte $f$ fonksiyonu verilmiştir. $${lim(a)} f(x)$ kaçtır?`,
          viz: holePlot(a, L, m, P),
          ans: L,
          positive: false,
          wrong: [P, a, L + P, -L, L + m],
          sol: [`Eğriyi $x = ${tex(a)}$ noktasına iki yandan izle: değerler ${ne(L)} yaklaşır.`, `Dolu nokta $f(${tex(a)}) = ${tex(P)}$ değerini verir; limit bu değere bakmaz.`, `$${lim(a)} f(x) = ${tex(L)}$`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: `Grafikte $f$ fonksiyonu verilmiştir. $${lim(a)} f(x) - f(${tex(a)})$ kaçtır?`,
          viz: holePlot(a, L, m, P),
          ans: L - P,
          positive: false,
          wrong: [P - L, 0, L + P, 2 * L, -P],
          sol: [`Eğri $x = ${tex(a)}$ noktasına yaklaşırken ${ne(L)} gider: limit $${tex(L)}$.`, `Dolu nokta: $f(${tex(a)}) = ${tex(P)}$`, `$${tex(L)} - ${par(P)} = ${tex(L - P)}$`],
        });
      }
      const b = a + r.pick([-2, 2]);
      const fb = m * (b - a) + L;
      return numQ({
        text: `Grafikte $f$ fonksiyonu verilmiştir. $${lim(a)} f(x) + f(${tex(a)}) + ${lim(b)} f(x)$ kaçtır?`,
        viz: holePlot(a, L, m, P, [{ x: b, y: fb, label: pt(b, fb) }]),
        ans: L + P + fb,
        positive: false,
        wrong: [2 * P + fb, 2 * L + fb, L + P, L + fb, P + fb - L],
        sol: [`$x = ${tex(a)}$ noktasında eğri ${ne(L)} yaklaşır: limit $${tex(L)}$.`, `Dolu nokta: $f(${tex(a)}) = ${tex(P)}$`, `$x = ${tex(b)}$ noktasında kopma yok: limit $${tex(fb)}$.`, `Toplam: $${tex(L)} + ${par(P)} + ${par(fb)} = ${tex(L + P + fb)}$`],
      });
    },
    // estimate a limit from a table (level 3: from the formula)
    (r, lv) => {
      const a = r.int(-3, 4);
      const k = r.nz(-5, 5);
      const g = (x: number) => Math.round((x + k) * 1000) / 1000;
      const L = a + k;
      if (lv === 3) {
        const top = poly([1, k - a, -k * a]);
        return numQ({
          text: `$$${lim(a)} \\frac{${top}}{${poly([1, -a])}}$$\n\nlimitinin değeri kaçtır?`,
          ans: L,
          positive: false,
          wrong: [k, a - k, k - a, a, 0],
          sol: [`$x = ${tex(a)}$ yazınca $\\frac{0}{0}$ çıkar; doğrudan yazılamaz.`, `Pay: $${top} = ${fac(a)}${fac(-k)}$`, `$x \\ne ${tex(a)}$ iken kesir $${poly([1, k])}$ olur.`, `$x$, ${ne(a)} yaklaşırken: $${par(a)} ${sgn(k)} = ${tex(L)}$`],
        });
      }
      const xs = [a - 0.1, a - 0.01, a + 0.01, a + 0.1];
      let P = L + r.pick([2, 3, -2, -3]);
      const trap = lv === 2;
      if (P === 0) P = L + 4;
      return numQ({
        text: `$f$ fonksiyonunun bazı değerleri tabloda verilmiştir.${trap ? ` Ayrıca $f(${tex(a)}) = ${tex(P)}$ olarak tanımlanmıştır.` : ''} Buna göre $${lim(a)} f(x)$ kaçtır?`,
        viz: { t: 'table', head: ['$x$', '$f(x)$'], rows: xs.map((x) => [`$${tex(Math.round(x * 1000) / 1000)}$`, `$${tex(g(x))}$`]) },
        ans: L,
        positive: false,
        wrong: trap ? [P, a, g(a + 0.01), L + P, -L] : [a, g(a + 0.1), g(a - 0.01), L + 1, -L],
        sol: [`Soldan: $${tex(g(xs[0]))}$, $${tex(g(xs[1]))}$. Sağdan: $${tex(g(xs[3]))}$, $${tex(g(xs[2]))}$.`, `İki yandan da değerler ${ne(L)} yaklaşıyor.`, ...(trap ? [`$f(${tex(a)}) = ${tex(P)}$ değeri limiti değiştirmez.`] : []), `$${lim(a)} f(x) = ${tex(L)}$`],
      });
    },
    // which statement about the limit and the value is right
    (r, lv) => {
      const a = r.int(-2, 3);
      const m = r.pick([1, -1, 2, -2]);
      const L = r.int(-2, 4);
      // kind 0: a hole and a filled point somewhere else, 1: only a hole, 2: no break at all
      const kind = lv === 1 ? r.pick([1, 2]) : lv === 2 ? 0 : r.pick([0, 1, 2]);
      let P = r.int(-2, 5);
      if (P === L) P = L + 3;
      const viz: Plot =
        kind === 2
          ? { t: 'plot', x: [a - 3, a + 3], y: yWin([m * -3 + L, m * 3 + L]), fns: [{ f: (x) => m * (x - a) + L, tone: 'acc' }], pts: [{ x: a, y: L, tone: 'info', label: pt(a, L) }] }
          : holePlot(a, L, m, kind === 0 ? P : null);
      const other = kind === 0 ? P : L + 2;
      const limOpts = [`$${lim(a)} f(x) = ${tex(L)}$`, `$${lim(a)} f(x) = ${tex(other)}$`, `$${lim(a)} f(x)$ yok`];
      const valOpts = [`$f(${tex(a)}) = ${tex(L)}$`, `$f(${tex(a)}) = ${tex(other)}$`, `$f(${tex(a)})$ tanımsız`];
      const rightVal = kind === 0 ? valOpts[1] : kind === 1 ? valOpts[2] : valOpts[0];
      const right = `${limOpts[0]}, ${rightVal}`;
      const all: string[] = [];
      for (const l of limOpts) for (const v of valOpts) all.push(`${l}, ${v}`);
      return mcq({
        text: `Grafikte $f$ fonksiyonu verilmiştir. $x = ${tex(a)}$ noktası için hangisi doğrudur?`,
        viz,
        right,
        wrong: others(right, r.shuffle(all)),
        sol: [`Eğriyi $x = ${tex(a)}$ noktasına iki yandan izle: değerler ${ne(L)} yaklaşır. Limit $${tex(L)}$.`, kind === 0 ? `Dolu nokta $(${tex(a)}, ${tex(P)})$: $f(${tex(a)}) = ${tex(P)}$` : kind === 1 ? `$x = ${tex(a)}$ noktasında yalnız boş daire var: $f(${tex(a)})$ tanımsız.` : `Grafik kopmuyor; nokta eğrinin üstünde: $f(${tex(a)}) = ${tex(L)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sağdan ve soldan limit
/** a coefficient in front of a letter: 1 → '', -1 → '-', 3 → '3' */
const co = (k: number): string => (k === 1 ? '' : k === -1 ? '-' : tex(k));
/** keep only whole numbers (wrong options that are not ugly decimals) */
const ints = (xs: number[]): number[] => xs.filter((x) => Number.isInteger(x));
/** a graph with two straight pieces that meet x = c: left limit L1, right limit L2, f(c) = P */
function jumpPlot(c: number, L1: number, m1: number, L2: number, m2: number, P: number, extra: { x: number; y: number; label: string }[] = []): Plot {
  const f1 = (x: number) => m1 * (x - c) + L1;
  const f2 = (x: number) => m2 * (x - c) + L2;
  const pts: NonNullable<Plot['pts']> = [];
  if (P !== L1) pts.push({ x: c, y: L1, open: true, tone: 'warn', label: pt(c, L1) });
  if (P !== L2) pts.push({ x: c, y: L2, open: true, tone: 'warn', label: pt(c, L2) });
  pts.push({ x: c, y: P, tone: 'info', label: pt(c, P) });
  for (const e of extra) pts.push({ x: e.x, y: e.y, tone: 'ok', label: e.label });
  return {
    t: 'plot',
    x: [c - 3, c + 3],
    y: yWin([f1(c - 3), f2(c + 3), L1, L2, P]),
    fns: [
      { f: f1, to: c, tone: 'acc' },
      { f: f2, from: c, tone: 'acc' },
    ],
    pts,
  };
}

const sagSol: Lesson = {
  id: 'ayt-sag-sol',
  goal: 'Soldan ve sağdan limiti bulabilir, limitin var olup olmadığına karar verebilir, parçalı ve mutlak değerli fonksiyonlarda limit hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir kargo firması 1 kg\'a kadar olan paket için 30 TL, 1 kg\'ı geçen paket için 45 TL alıyor.\n\nPaketin kütlesi 1 kg\'a yaklaşırken ücret hangi sayıya yaklaşır? 1 kg\'ın altından gelirsen 30, üstünden gelirsen 45. Cevap, hangi yandan geldiğine bağlı.',
      viz: {
        t: 'plot',
        x: [0, 2],
        y: [0, 55],
        xLabel: 'kg',
        yLabel: 'TL',
        fns: [
          { f: () => 30, from: 0.02, to: 1, tone: 'acc' },
          { f: () => 45, from: 1, to: 2, tone: 'acc' },
        ],
        pts: [
          { x: 1, y: 30, tone: 'info', label: '(1, 30)' },
          { x: 1, y: 45, open: true, tone: 'warn', label: '(1, 45)' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$x$, $a$\'ya yalnız $a$\'dan küçük değerlerle yaklaşırsa buna **soldan limit** denir: $\\lim_{x \\to a^-} f(x)$. Yalnız büyük değerlerle yaklaşırsa **sağdan limit**: $\\lim_{x \\to a^+} f(x)$.\n\nKargoda $\\lim_{x \\to 1^-} f(x) = 30$ ve $\\lim_{x \\to 1^+} f(x) = 45$.',
      viz: {
        t: 'numline',
        min: -2,
        max: 4,
        marks: [{ x: 1, label: 'a', tone: 'warn' }],
        jumps: [
          { from: -1, to: 1, label: 'soldan', tone: 'info' },
          { from: 3, to: 1, label: 'sağdan', tone: 'ok' },
        ],
      },
      rule: 'Soldan limit $\\lim_{x \\to a^-} f(x)$: $x < a$ değerlerle yaklaşılır. Sağdan limit $\\lim_{x \\to a^+} f(x)$: $x > a$ değerlerle yaklaşılır.',
    },
    {
      k: 'explain',
      text: 'Limit, iki yandan gelen değerlerin **aynı** sayıya yaklaşmasıdır. Sol ve sağ limit farklıysa tek bir sayı söylenemez: limit **yoktur**.\n\nSürgüyle sağ parçayı kaydır. Sıçrama $0$ olunca iki yan buluşur.',
      viz: {
        t: 'dyn',
        param: { label: 'Sıçrama', min: -2, max: 2, step: 0.5, value: 1 },
        view: (d) => ({
          t: 'plot',
          x: [-2, 4],
          y: [-3, 7],
          fns: [
            { f: (x) => x, to: 1, tone: 'acc' },
            { f: (x) => x + d, from: 1, tone: 'info' },
          ],
          pts: d === 0 ? [{ x: 1, y: 1, tone: 'info', label: '(1, 1)' }] : [{ x: 1, y: 1, open: true, tone: 'warn', label: '(1, 1)' }, { x: 1, y: 1 + d, tone: 'info', label: pt(1, 1 + d) }],
        }),
        caption: (d) => (d === 0 ? 'Sol limit $1$, sağ limit $1$: eşit. $\\lim_{x \\to 1} f(x) = 1$.' : `Sol limit $1$, sağ limit $${tex(1 + d)}$: farklı. $x = 1$ noktasında limit yok.`),
      },
      rule: '$\\lim_{x \\to a} f(x)$, ancak sol ve sağ limit var ve birbirine eşitse vardır. Limit bu ortak değerdir.',
    },
    {
      k: 'quiz',
      text: 'Grafiğe göre hangisi doğrudur?',
      viz: {
        t: 'plot',
        x: [-1, 5],
        y: [-1, 5],
        fns: [
          { f: (x) => x + 1, to: 2, tone: 'acc' },
          { f: (x) => 5 - x, from: 2, tone: 'acc' },
        ],
        pts: [
          { x: 2, y: 3, open: true, tone: 'warn', label: '(2, 3)' },
          { x: 2, y: 1, tone: 'info', label: '(2, 1)' },
        ],
      },
      options: ['Limit yoktur, çünkü $f(2) = 1$.', '$\\lim_{x \\to 2} f(x) = 3$', '$\\lim_{x \\to 2} f(x) = 1$', '$\\lim_{x \\to 2^-} f(x) = 1$', 'Sol limit $3$, sağ limit $1$.'],
      answer: 1,
      why: 'Soldaki parça da sağdaki parça da $3$\'e yaklaşıyor: iki yanlı limit $3$. $f(2) = 1$ yalnız noktanın değeridir; limiti değiştirmez.',
    },
    {
      k: 'explain',
      text: 'Parçalı fonksiyonda sınır noktasına soldan yaklaşırken $x < a$ satırı, sağdan yaklaşırken $x > a$ satırı geçerlidir.\n\n' + cases([['x^2 + 1', 'x < 2'], ['3x - 1', 'x \\ge 2']]) + '\n\nSoldan: $2^2 + 1 = 5$. Sağdan: $3 \\cdot 2 - 1 = 5$. Eşit: $\\lim_{x \\to 2} f(x) = 5$.',
      rule: 'Parçalı fonksiyonda sol limiti soldaki satır, sağ limiti sağdaki satır verir. Sınır noktasının hangi satırda olduğu limiti değiştirmez.',
    },
    {
      k: 'quiz',
      text: cases([['4 - x', 'x < 3'], ['2x - 7', 'x \\ge 3']]) + '\n\nolduğuna göre $\\lim_{x \\to 3^-} f(x) - \\lim_{x \\to 3^+} f(x)$ kaçtır?',
      options: ['$0$', '$-2$', '$2$', '$1$', 'Limit yok, hesaplanamaz.'],
      answer: 2,
      why: 'Sol: $4 - 3 = 1$. Sağ: $2 \\cdot 3 - 7 = -1$. Fark $1 - (-1) = 2$. İki yanlı limit yoktur ama tek yanlı limitlerin ikisi de vardır.',
    },
    {
      k: 'example',
      text: '$\\lim_{x \\to 3} \\frac{|x - 3|}{x - 3}$ limitini incele.',
      viz: {
        t: 'plot',
        x: [0, 6],
        y: [-2, 2],
        fns: [
          { f: () => -1, to: 3, tone: 'acc' },
          { f: () => 1, from: 3, tone: 'acc' },
        ],
        pts: [
          { x: 3, y: -1, open: true, tone: 'warn', label: '(3, −1)' },
          { x: 3, y: 1, open: true, tone: 'warn', label: '(3, 1)' },
        ],
      },
      lines: [
        'Mutlak değerin içi $x = 3$\'te işaret değiştirir. İki yana ayrı bak.',
        '$x > 3$ ise $x - 3 > 0$, $|x - 3| = x - 3$: kesir $1$ olur.',
        '$x < 3$ ise $x - 3 < 0$, $|x - 3| = -(x - 3)$: kesir $-1$ olur.',
        'Sağdan limit $1$, soldan limit $-1$.',
        'Eşit değiller: $\\lim_{x \\to 3} \\frac{|x - 3|}{x - 3}$ yoktur.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\lim_{x \\to 2^-}$ yazımındaki eksi "$-2$" demek değildir; "$2$\'nin solu" demektir.\n\nBir de: tek yanlı limitler varken iki yanlı limit olmayabilir. "Limit yok" demeden önce sorunun hangi limiti istediğine bak.',
    },
    {
      k: 'input',
      text: cases([['ax + 1', 'x < 2'], ['x^2 + 3', 'x \\ge 2']]) + '\n\nfonksiyonunun $x = 2$ noktasında limiti vardır. Buna göre $a$ kaçtır?',
      answer: 3,
      hints: ['Limit varsa sol ve sağ limit eşittir.', 'Sol limit $2a + 1$, sağ limit $2^2 + 3$.'],
      solution: 'Sol limit $2a + 1$, sağ limit $7$. Eşitle: $2a + 1 = 7$, öyleyse $a = 3$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1841',
      who: 'Karl Weierstrass',
      text: 'Weierstrass, mutlak değeri iki dik çizgiyle gösterdi: $|x|$. Sonraki yıllarda limiti mutlak değerle kesin biçimde tanımladı: $|x - a|$ yeterince küçükse $|f(x) - L|$ istenen kadar küçük olur.\n\nÜniversitede okunan limit tanımı budur.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Kargo, otopark ve taksimetre ücretleri basamaklıdır: sınırda ücret sıçrar. Termostat da böyledir: sıcaklık 20 derecenin altına inince kombi çalışır, üstüne çıkınca durur.\n\nBu sıçrama noktalarında sol ve sağ limit farklıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Soldan limit $x < a$ değerlerle, sağdan limit $x > a$ değerlerle yaklaşır.\n- Limit, ancak sol ve sağ limit eşitse vardır.\n- Parçalı fonksiyonda her yan kendi satırını kullanır; mutlak değeri iki yana ayrı aç.\n\nKarıştırma: $a^-$ ("$a$\'nın solu") ile $-a$ (negatif sayı).',
    },
  ],
  gens: [
    // one-sided limits of a piecewise function, and the parameter that makes the limit exist
    (r, lv) => {
      if (lv === 3) {
        const c = r.nz(-3, 3);
        const a = r.nz(-4, 4);
        const b = r.int(-5, 5);
        const d = a * c + b - c * c;
        const right = c * c + d;
        return numQ({
          text: cases([[`ax ${sgn(b)}`, `x < ${tex(c)}`], [poly([1, 0, d]), `x \\ge ${tex(c)}`]]) + `\n\nfonksiyonunun $x = ${tex(c)}$ noktasında limiti vardır. Buna göre $a$ kaçtır?`,
          ans: a,
          positive: false,
          wrong: ints([-a, (right + b) / c, right - b, (c * c - d - b) / c, (b - right) / c]),
          sol: ['Limit varsa sol limit sağ limite eşittir.', `Sol limit: $${co(c)}a ${sgn(b)}$`, `Sağ limit: $${par(c)}^2 ${sgn(d)} = ${tex(right)}$`, `$${co(c)}a ${sgn(b)} = ${tex(right)}$, öyleyse $a = ${tex(a)}$`],
        });
      }
      const c = r.int(-2, 3);
      const m1 = r.nz(-3, 3);
      const b1 = r.int(-4, 4);
      const q = r.int(-3, 3);
      let s = r.int(-4, 4);
      const L1 = m1 * c + b1;
      if (c * c + q * c + s === L1) s += 1;
      const L2 = c * c + q * c + s;
      const def = cases([[poly([m1, b1]), `x < ${tex(c)}`], [poly([1, q, s]), `x \\ge ${tex(c)}`]]);
      const solL = `Sol limit soldaki satırdan: $${tex(m1)} \\cdot ${par(c)} ${sgn(b1)} = ${tex(L1)}$`;
      const solR = `Sağ limit sağdaki satırdan: $${par(c)}^2 ${sgn(q)}${q ? ` \\cdot ${par(c)}` : ''} ${sgn(s)} = ${tex(L2)}$`;
      if (lv === 1) {
        const left = r.bool();
        return numQ({
          text: def + `\n\nolduğuna göre $${lim(c, left ? '-' : '+')} f(x)$ kaçtır?`,
          ans: left ? L1 : L2,
          positive: false,
          wrong: left ? [L2, L1 + L2, -L1, m1 + b1] : [L1, L1 + L2, -L2, 1 + q + s],
          sol: [left ? `$x < ${tex(c)}$ tarafından yaklaşılıyor: soldaki satır geçerli.` : `$x > ${tex(c)}$ tarafından yaklaşılıyor: sağdaki satır geçerli.`, left ? solL : solR],
        });
      }
      return numQ({
        text: def + `\n\nolduğuna göre $${lim(c, '-')} f(x) - ${lim(c, '+')} f(x)$ kaçtır?`,
        ans: L1 - L2,
        positive: false,
        wrong: [L2 - L1, L1 + L2, 0, L1, -L2],
        sol: [solL, solR, `Fark: $${tex(L1)} - ${par(L2)} = ${tex(L1 - L2)}$`],
      });
    },
    // one-sided limits with absolute value
    (r, lv) => {
      const left = r.bool();
      const side = left ? '-' : '+';
      const sg = left ? -1 : 1;
      if (lv === 3) {
        const c = r.int(1, 6);
        const ans = 2 * c * sg;
        return numQ({
          text: `$$${lim(c, side)} \\frac{|${poly([1, 0, -c * c])}|}{${poly([1, -c])}}$$\n\nlimitinin değeri kaçtır?`,
          ans,
          positive: false,
          wrong: [-ans, 0, c * sg, 2 * c * c * sg, -c * sg],
          sol: [`Mutlak değerin içi: $${poly([1, 0, -c * c])} = ${fac(c)}(x + ${c})$`, `$x$, ${ne(c)} ${left ? 'soldan' : 'sağdan'} yaklaşırken $x - ${c} ${left ? '<' : '>'} 0$ ve $x + ${c} > 0$.`, `Öyleyse $|${poly([1, 0, -c * c])}| = ${left ? '-' : ''}${fac(c)}(x + ${c})$`, `Kesir $${left ? '-' : ''}(x + ${c})$ olur: $${left ? '-' : ''}(${c} + ${c}) = ${tex(ans)}$`],
        });
      }
      const c = r.int(-3, 4);
      const m = r.nz(-3, 3);
      const k = lv === 1 ? 1 : r.pick([2, 3, 4, 5, -2, -3]);
      const ans = m * c + k * sg;
      const frac = `\\frac{${co(Math.abs(k))}|${poly([1, -c])}|}{${poly([1, -c])}}`;
      return numQ({
        text: `$$${lim(c, side)} \\left( ${poly([m, 0])} ${k < 0 ? '-' : '+'} ${frac} \\right)$$\n\nlimitinin değeri kaçtır?`,
        ans,
        positive: false,
        wrong: [m * c - k * sg, m * c, k * sg, m * c + Math.abs(k) * 2, -ans],
        sol: [`$x$, $${tex(c)}$ sayısına ${left ? 'soldan' : 'sağdan'} yaklaşıyor: $${poly([1, -c])} ${left ? '<' : '>'} 0$.`,`Öyleyse $\\frac{|${poly([1, -c])}|}{${poly([1, -c])}} = ${sg}$`, `$${tex(m)} \\cdot ${par(c)} ${k * sg < 0 ? '-' : '+'} ${Math.abs(k)} = ${tex(ans)}$`],
      });
    },
    // read one-sided limits from a graph with a jump
    (r, lv) => {
      const c = r.int(-1, 2);
      const [L1, L2] = two(r, -2, 5);
      const m1 = r.pick([1, -1, 0, 2]);
      const m2 = r.pick([1, -1, 0, -2]);
      const P = r.pick([L1, L2, L1 + L2 === 0 ? 4 : -1]);
      if (lv === 1) {
        const left = r.bool();
        return numQ({
          text: `Grafikte $f$ fonksiyonu verilmiştir. $${lim(c, left ? '-' : '+')} f(x)$ kaçtır?`,
          viz: jumpPlot(c, L1, m1, L2, m2, P),
          ans: left ? L1 : L2,
          positive: false,
          wrong: [left ? L2 : L1, P, L1 + L2, c, -(left ? L1 : L2)],
          sol: [`${left ? 'Soldaki' : 'Sağdaki'} parçayı $x = ${tex(c)}$ noktasına doğru izle.`, `Değerler ${ne(left ? L1 : L2)} yaklaşıyor.`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: `Grafikte $f$ fonksiyonu verilmiştir. $${lim(c, '-')} f(x) + ${lim(c, '+')} f(x) + f(${tex(c)})$ kaçtır?`,
          viz: jumpPlot(c, L1, m1, L2, m2, P),
          ans: L1 + L2 + P,
          positive: false,
          wrong: [2 * L1 + P, 2 * L2 + P, L1 + L2, 3 * P, L1 + L2 - P],
          sol: [`Sol limit $${tex(L1)}$, sağ limit $${tex(L2)}$.`, `Dolu nokta: $f(${tex(c)}) = ${tex(P)}$`, `Toplam: $${tex(L1)} + ${par(L2)} + ${par(P)} = ${tex(L1 + L2 + P)}$`],
        });
      }
      const b = c + 2;
      const fb = m2 * 2 + L2;
      const ans = L1 * P + fb;
      return numQ({
        text: `Grafikte $f$ fonksiyonu verilmiştir. $${lim(c, '-')} f(x) \\cdot f(${tex(c)}) + ${lim(b)} f(x)$ kaçtır?`,
        viz: jumpPlot(c, L1, m1, L2, m2, P, [{ x: b, y: fb, label: pt(b, fb) }]),
        ans,
        positive: false,
        wrong: [L2 * P + fb, L1 * L2 + fb, L1 * P, L1 + P + fb, P * P + fb],
        sol: [`Sol limit: $${tex(L1)}$. Dolu nokta: $f(${tex(c)}) = ${tex(P)}$`, `$x = ${tex(b)}$ noktasında kopma yok: limit $${tex(fb)}$.`, `$${tex(L1)} \\cdot ${par(P)} + ${par(fb)} = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Limit kuralları
/** p·f(x) + q·g(x) in LaTeX */
const comb2 = (p: number, q: number, f = 'f(x)', g = 'g(x)'): string => `${co(p)}${f} ${q < 0 ? '-' : '+'} ${co(Math.abs(q))}${g}`;

const limitKurallar: Lesson = {
  id: 'ayt-limit-kurallar',
  goal: 'Toplam, çarpım, bölüm ve kuvvet kurallarıyla limit hesaplayabilir, polinom, rasyonel ve bileşke fonksiyonlarda limiti yerine koyarak bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\lim_{x \\to 2} (x^3 - 4x + 5)$ limitini bulmak için her seferinde tablo mu yapacaksın?\n\nGerek yok. Karmaşık bir ifadeyi küçük parçalara ayırıp her parçanın limitini birleştirmenin kuralları var. Bu derste onları göreceksin.',
    },
    {
      k: 'explain',
      text: 'Her şey iki temel limitten başlar: $\\lim_{x \\to a} c = c$ ve $\\lim_{x \\to a} x = a$.\n\n$\\lim f = L$ ve $\\lim g = M$ olsun. $f(x)$ değerleri $L$\'nin, $g(x)$ değerleri $M$\'nin yanındaysa toplamları da $L + M$\'nin yanındadır. Tabloda $x \\to 1$ iken $f + g \\to 2 + 2 = 4$.',
      viz: {
        t: 'table',
        head: ['$x$', '$f(x) = x + 1$', '$g(x) = 2x$', '$f + g$'],
        rows: [
          ['$0{,}99$', '$1{,}99$', '$1{,}98$', '$3{,}97$'],
          ['$1{,}01$', '$2{,}01$', '$2{,}02$', '$4{,}03$'],
        ],
      },
      rule: '$\\lim f = L$, $\\lim g = M$ ise $\\lim (f \\pm g) = L \\pm M$, $\\lim (f \\cdot g) = L \\cdot M$, $\\lim k f = kL$.',
    },
    {
      k: 'quiz',
      text: '$\\lim_{x \\to 3} f(x) = 4$ ve $\\lim_{x \\to 3} g(x) = -2$ ise $\\lim_{x \\to 3} [2f(x) - 3g(x)]$ kaçtır?',
      options: ['$2$', '$14$', '$-14$', '$8$', '$6$'],
      answer: 1,
      why: '$2 \\cdot 4 - 3 \\cdot (-2) = 8 + 6 = 14$. $2$ çıkaran, $-3 \\cdot (-2)$ çarpımının işaretini kaçırmıştır.',
    },
    {
      k: 'explain',
      text: '**Bölüm:** $M \\ne 0$ ise $\\lim \\frac{f}{g} = \\frac{L}{M}$. Paydanın limiti $0$ ise bu kural kullanılamaz.\n\n**Kuvvet ve kök:** $\\lim [f(x)]^n = L^n$, çünkü kuvvet tekrarlı çarpımdır. $L \\ge 0$ ise $\\lim \\sqrt{f(x)} = \\sqrt{L}$.',
      rule: '$M \\ne 0$ ise $\\lim \\frac{f}{g} = \\frac{L}{M}$. $\\lim [f(x)]^n = L^n$; $L \\ge 0$ ise $\\lim \\sqrt{f(x)} = \\sqrt{L}$.',
    },
    {
      k: 'explain',
      text: 'Kuralları birleştirince polinomda limit, $x$ yerine $a$ yazmakla bulunur:\n\n$$\\lim_{x \\to 2} (x^3 - 4x + 5) = 8 - 8 + 5 = 5$$\n\n$x^3$ bir çarpım, $4x$ bir sabit kat, hepsi bir toplam. Paydası $0$ olmayan rasyonel ifadede de yerine koymak çalışır.',
      viz: { t: 'plot', x: [-1, 3.5], y: [-1, 12], fns: [{ f: (x) => x ** 3 - 4 * x + 5, tone: 'acc', label: 'y = x³ − 4x + 5' }], pts: [{ x: 2, y: 5, tone: 'info', label: '(2, 5)' }] },
      rule: 'Polinomda $\\lim_{x \\to a} P(x) = P(a)$. Paydanın limiti $0$ değilse rasyonel ifadede de yerine koyarsın.',
    },
    {
      k: 'quiz',
      text: '$\\lim_{x \\to -1} \\frac{x^2 + 3}{x - 1}$ kaçtır?',
      options: ['$2$', '$-4$', '$-2$', 'Tanımsız', '$4$'],
      answer: 2,
      why: 'Payda $-1 - 1 = -2 \\ne 0$; yerine koyabilirsin: $\\frac{1 + 3}{-2} = -2$. $2$ diyen paydanın işaretini kaçırmıştır. Payda $0$ olmadığı için "tanımsız" da yanlıştır.',
    },
    {
      k: 'explain',
      text: '**Bileşke** fonksiyonda içten dışa git. $\\lim_{x \\to a} g(x) = b$ ise $f(g(x))$ değerleri $f(b)$\'ye yaklaşır; yeter ki $f$, $b$ noktasında kopmasın (polinom, kök gibi).\n\nÖrnek: $x \\to 3$ iken $x^2 + 7 \\to 16$, öyleyse $\\sqrt{x^2 + 7} \\to \\sqrt{16} = 4$.',
      rule: '$\\lim_{x \\to a} g(x) = b$ ve $f$, $b$ noktasında kopmuyorsa $\\lim_{x \\to a} f(g(x)) = f(b)$.',
    },
    {
      k: 'example',
      text: '$\\lim_{x \\to 2} \\frac{(x^2 - 1)^2 + \\sqrt{x + 7}}{x + 1}$ limitini bul.',
      lines: [
        'Paydanın limiti: $2 + 1 = 3 \\ne 0$. Bölüm kuralı kullanılabilir.',
        'Kuvvet: $x^2 - 1 \\to 3$, öyleyse $(x^2 - 1)^2 \\to 9$',
        'Kök: $x + 7 \\to 9$, öyleyse $\\sqrt{x + 7} \\to 3$',
        'Pay (toplam): $9 + 3 = 12$',
        'Bölüm: $\\frac{12}{3} = 4$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Yerine koymadan önce paydaya bak. $\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2}$ ifadesinde $x = 2$ yazınca $\\frac{0}{0}$ çıkar.\n\nBu bir cevap değildir: bölüm kuralı burada kullanılamaz. Sonuç ne $0$\'dır ne $1$. Bunu sonraki derste çözeceksin.',
    },
    {
      k: 'input',
      text: '$\\lim_{x \\to 1} f(x) = 3$ ve $\\lim_{x \\to 1} \\frac{f(x) + k}{x + 1} = 4$ ise $k$ kaçtır?',
      answer: 5,
      hints: ['Paydanın limiti $1 + 1 = 2$, sıfır değil. Bölüm kuralını kullan.', 'Pay $3 + k$\'ye yaklaşır: $\\frac{3 + k}{2} = 4$'],
      solution: 'Bölüm kuralı: $\\frac{3 + k}{2} = 4$. Öyleyse $3 + k = 8$ ve $k = 5$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1821',
      who: 'Augustin-Louis Cauchy',
      text: 'Newton ve Leibniz "sonsuz küçük" büyüklüklerden söz etmişti ama bunların ne olduğu belirsizdi. Cauchy, Paris\'teki derslerinde kalkülüsü **limit** kavramı üzerine kurdu.\n\nBöylece toplamın ve çarpımın limiti gibi kurallar sezgiye değil, bir tanıma dayandı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Hesap tablosu ya da bir bilgisayar programı karmaşık bir formülü parça parça hesaplar: önce iç ifadeler, sonra toplamlar ve bölümler. Limit kuralları da aynı işi yapar.\n\nMühendisler bir köprünün yük formülünü böyle sınar: her terimin bir değere yaklaştığını gösterir, sonra birleştirir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Limit toplama, çıkarmaya, çarpmaya, sabit kata ve kuvvete dağılır.\n- Bölüm kuralı yalnız paydanın limiti $0$ değilse geçerlidir.\n- Polinom ve kök içeren ifadelerde limit, yerine koymakla bulunur; bileşkede içten dışa gidilir.\n\nKarıştırma: paydanın limiti $0$ iken yerine koymak.',
    },
  ],
  gens: [
    // limits of sums and products from given limits
    (r, lv) => {
      const a = r.int(-3, 5);
      const L = r.nz(-5, 6);
      const M = r.nz(-5, 6);
      const given = `$${lim(a)} f(x) = ${tex(L)}$ ve $${lim(a)} g(x) = ${tex(M)}$`;
      if (lv === 1) {
        const p = r.pick([2, 3, 4, -2]);
        const q = r.pick([1, 2, 3, -1, -3]);
        const ans = p * L + q * M;
        return numQ({
          text: `${given} olduğuna göre $${lim(a)} [${comb2(p, q)}]$ kaçtır?`,
          ans,
          positive: false,
          wrong: [p * L - q * M, p * M + q * L, L + M, -ans, p * L + q],
          sol: [`Sabit kat ve toplam kuralı: $${tex(p)} \\cdot ${par(L)} ${q < 0 ? '-' : '+'} ${Math.abs(q)} \\cdot ${par(M)}$`, `$= ${tex(p * L)} ${sgn(q * M)} = ${tex(ans)}$`],
        });
      }
      if (lv === 2) {
        const p = r.nz(-4, 4);
        const ans = L * M + p * L * L;
        return numQ({
          text: `${given} olduğuna göre $${lim(a)} [f(x) \\cdot g(x) ${p < 0 ? '-' : '+'} ${co(Math.abs(p))}f^2(x)]$ kaçtır?`,
          ans,
          positive: false,
          wrong: [L * M + p * L, L + M + p * L * L, L * M - p * L * L, L * M + 2 * p * L, -ans],
          sol: [`Çarpım kuralı: $${lim(a)} f(x) g(x) = ${tex(L)} \\cdot ${par(M)} = ${tex(L * M)}$`, `Kuvvet kuralı: $${lim(a)} f^2(x) = ${par(L)}^2 = ${tex(L * L)}$`, `$${tex(L * M)} ${sgn(p)} \\cdot ${tex(L * L)} = ${tex(ans)}$`],
        });
      }
      const S = L + M;
      const D = L - M;
      return numQ({
        text: `$${lim(a)} [f(x) + g(x)] = ${tex(S)}$ ve $${lim(a)} [f(x) - g(x)] = ${tex(D)}$ olduğuna göre $${lim(a)} [f(x) \\cdot g(x)]$ kaçtır?`,
        ans: L * M,
        positive: false,
        wrong: [S * D, S + D, L - M, S * S - D * D, -L * M],
        sol: [`$${lim(a)} f(x) = L$, $${lim(a)} g(x) = M$ de: $L + M = ${tex(S)}$, $L - M = ${tex(D)}$`, `Topla: $2L = ${tex(S + D)}$, öyleyse $L = ${tex(L)}$ ve $M = ${tex(M)}$`, `Çarpım kuralı: $${tex(L)} \\cdot ${par(M)} = ${tex(L * M)}$`],
        hint: 'Önce iki limiti ayrı ayrı bul.',
      });
    },
    // substitution in a polynomial or a rational expression
    (r, lv) => {
      const a = r.int(-3, 4);
      if (lv === 1) {
        const A = r.nz(-3, 3);
        const B = r.int(-5, 5);
        const C = r.int(-6, 6);
        const val = A * a * a + B * a + C;
        return numQ({
          text: `$${lim(a)} (${poly([A, B, C])})$ kaçtır?`,
          ans: val,
          positive: false,
          wrong: [A * a * a - B * a + C, -A * a * a + B * a + C, 2 * A * a + B * a + C, A * a * a + B * a, val + 2 * C],
          sol: [`Polinomda limit, $x$ yerine $${tex(a)}$ yazmakla bulunur.`, `$${tex(A)} \\cdot ${par(a)}^2 ${sgn(B)} \\cdot ${par(a)} ${sgn(C)}$`, `$= ${tex(A * a * a)} ${sgn(B * a)} ${sgn(C)} = ${tex(val)}$`],
        });
      }
      const d = r.pick([1, 2, 3, -1, -2, -3]);
      const s = d - a;
      if (lv === 2) {
        const v = r.int(-4, 5);
        const p = r.nz(-3, 3);
        const q = v * d - p * a;
        return numQ({
          text: `$${lim(a)} \\frac{${poly([p, q])}}{${poly([1, s])}}$ kaçtır?`,
          ans: v,
          positive: false,
          wrong: ints([(p * a - q) / d, (p * a + q) / (a - s), -v, p, (q - p * a) / d]),
          sol: [`Paydanın limiti: $${par(a)} ${sgn(s)} = ${tex(d)} \\ne 0$. Yerine koyabilirsin.`, `Payın limiti: $${tex(p)} \\cdot ${par(a)} ${sgn(q)} = ${tex(p * a + q)}$`, `Bölüm: $\\frac{${tex(p * a + q)}}{${tex(d)}} = ${tex(v)}$`],
        });
      }
      const a3 = a === 0 ? 2 : a;
      const s3 = d - a3;
      const k = r.nz(-5, 5);
      const v = r.int(-4, 5);
      const c = v * d - a3 * a3 - k * a3;
      return numQ({
        text: `$${lim(a3)} \\frac{x^2 + kx ${sgn(c)}}{${poly([1, s3])}} = ${tex(v)}$ olduğuna göre $k$ kaçtır?`,
        ans: k,
        positive: false,
        wrong: ints([-k, (v - a3 * a3 - c) / a3, (v * d + a3 * a3 - c) / a3, k + d, (v * d - c) / a3]),
        sol: [`Paydanın limiti: $${par(a3)} ${sgn(s3)} = ${tex(d)} \\ne 0$`, `Bölüm kuralı: $\\frac{${par(a3)}^2 ${a3 < 0 ? '-' : '+'} ${co(Math.abs(a3))}k ${sgn(c)}}{${tex(d)}} = ${tex(v)}$`, `Pay: $${tex(a3 * a3 + c)} ${a3 < 0 ? '-' : '+'} ${co(Math.abs(a3))}k = ${tex(v * d)}$`, `$${co(a3)}k = ${tex(v * d - a3 * a3 - c)}$, öyleyse $k = ${tex(k)}$`],
      });
    },
    // roots and composition
    (r, lv) => {
      const a = r.int(-3, 5);
      if (lv === 1) {
        const n = r.int(2, 6);
        const p = r.int(1, 4);
        const q = n * n - p * a;
        return numQ({
          text: `$${lim(a)} \\sqrt{${poly([p, q])}}$ kaçtır?`,
          ans: n,
          wrong: [n * n, n + 1, p * a, Math.abs(q), 2 * n],
          sol: [`İçin limiti: $${tex(p)} \\cdot ${par(a)} ${sgn(q)} = ${tex(n * n)} \\ge 0$`, `Kök kuralı: $\\sqrt{${tex(n * n)}} = ${tex(n)}$`],
        });
      }
      if (lv === 2) {
        const b = r.nz(-3, 3);
        const n = Math.abs(b) + r.int(1, 3);
        const q = n * n - b * b;
        const ans = (n + b) ** 2;
        return numQ({
          text: `$${lim(b)} \\left( \\sqrt{x^2 + ${q}} ${b > 0 ? '+' : '-'} ${b > 0 ? 'x' : '|x|'} \\right)^2$ kaçtır?`,
          ans,
          wrong: [(n - b) ** 2, n * n + b * b, n + b, 2 * (n + b), (n - Math.abs(b)) ** 2 + 1],
          sol: [`İçten dışa git: $x^2 + ${q} \\to ${tex(b * b)} + ${q} = ${n * n}$, kök $\\to ${n}$`, `${b > 0 ? `$x \\to ${b}$` : `$|x| \\to ${-b}$`}, öyleyse parantez $\\to ${n} ${b > 0 ? '+' : '-'} ${Math.abs(b)} = ${n + b}$`, `Kuvvet kuralı: $${par(n + b)}^2 = ${ans}$`],
        });
      }
      const p = r.nz(-4, 4);
      const q = r.nz(-3, 3);
      const s = r.int(-4, 4);
      const x0 = r.int(-2, 3);
      const f = (x: number) => x * x + p * x;
      const g = (x: number) => q * x + s;
      const ans = f(g(x0)) - g(f(x0));
      return numQ({
        text: `$f(x) = ${poly([1, p, 0])}$ ve $g(x) = ${poly([q, s])}$ olduğuna göre $${lim(x0)} [f(g(x)) - g(f(x))]$ kaçtır?`,
        ans,
        positive: false,
        wrong: [f(g(x0)) + g(f(x0)), -ans, f(x0) - g(x0), f(g(x0)), g(f(x0))],
        sol: [`İçten dışa git. $g(x) \\to g(${tex(x0)}) = ${tex(g(x0))}$, öyleyse $f(g(x)) \\to f(${tex(g(x0))}) = ${tex(f(g(x0)))}$`, `$f(x) \\to f(${tex(x0)}) = ${tex(f(x0))}$, öyleyse $g(f(x)) \\to g(${tex(f(x0))}) = ${tex(g(f(x0)))}$`, `Fark: $${tex(f(g(x0)))} - ${par(g(f(x0)))} = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- 0/0 belirsizliği
const belirsizlik: Lesson = {
  id: 'ayt-belirsizlik',
  goal: '0/0 belirsizliğini tanıyabilir; çarpanlara ayırıp sadeleştirerek ya da eşlenikle çarparak limiti bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Üç limit düşün, üçünde de $x \\to 2$:\n\n$$\\frac{x^2 - 4}{x - 2}, \\quad \\frac{x^2 - 2x}{x - 2}, \\quad \\frac{x - 2}{x^2 - 4}$$\n\nÜçünde de $x = 2$ yazınca $\\frac{0}{0}$ çıkar. Ama limitler $4$, $2$ ve $\\frac{1}{4}$. Demek ki $\\frac{0}{0}$ tek başına bir sayı söylemiyor.',
    },
    {
      k: 'explain',
      text: 'Böyle sonuca **belirsizlik** denir. $\\frac{0}{0}$, "pay ve payda birlikte $0$\'a gidiyor" demektir; hangisinin nasıl gittiğini söylemez.\n\nİpucu şurada: $x = 2$ hem payın hem paydanın köküdür. Bir polinomun kökü $2$ ise o polinomda $(x - 2)$ çarpanı vardır.',
      rule: 'Polinomda $P(a) = 0$ ise $P(x)$, $(x - a)$ ile tam bölünür. $\\frac{0}{0}$ çıkınca pay ve paydada ortak $(x - a)$ çarpanı vardır.',
    },
    {
      k: 'explain',
      text: '$x \\ne 2$ iken ortak çarpan sadeleşir:\n\n$$\\frac{(x - 2)(x + 2)}{x - 2} = x + 2$$\n\nLimit $x = 2$\'nin kendisine bakmadığı için sadeleştirme serbesttir: $\\lim_{x \\to 2} (x + 2) = 4$. Grafikte bu, delikli bir doğrudur.',
      viz: holePlot(2, 4, 1, null),
      rule: '$\\frac{0}{0}$ çıkarsa pay ve paydayı çarpanlarına ayır, ortak $(x - a)$ çarpanını sadeleştir, sonra $x = a$ yaz.',
    },
    {
      k: 'quiz',
      text: '$\\lim_{x \\to 3} \\frac{x^2 - 9}{x^2 - 3x}$ kaçtır?',
      options: ['$0$', '$1$', '$2$', '$3$', '$6$'],
      answer: 2,
      why: '$\\frac{(x - 3)(x + 3)}{x(x - 3)} = \\frac{x + 3}{x}$. $x = 3$: $\\frac{6}{3} = 2$. $6$ diyen paydadaki $x$ çarpanını unutmuştur; $1$ diyen $\\frac{0}{0}$ ifadesini $1$ saymıştır.',
    },
    {
      k: 'explain',
      text: 'Kök varsa çarpanlara ayırmak zorlaşır: $\\lim_{x \\to 4} \\frac{\\sqrt{x} - 2}{x - 4}$\n\n$\\sqrt{x} - 2$ ifadesinin **eşleniği** $\\sqrt{x} + 2$\'dir. İkisinin çarpımı kökü yok eder: $(\\sqrt{x} - 2)(\\sqrt{x} + 2) = x - 4$. Kesri eşlenikle genişletince ortak çarpan ortaya çıkar.',
      rule: 'Kök içeren $\\frac{0}{0}$ ifadesini köklü terimin eşleniğiyle genişlet: $(\\sqrt{A} - B)(\\sqrt{A} + B) = A - B^2$',
    },
    {
      k: 'example',
      text: '$\\lim_{x \\to 4} \\frac{\\sqrt{x} - 2}{x - 4}$ limitini bul.',
      viz: { t: 'plot', x: [0, 9], y: [0, 0.6], fns: [{ f: (x) => 1 / (Math.sqrt(x) + 2), tone: 'acc' }], pts: [{ x: 4, y: 0.25, open: true, tone: 'warn', label: '(4, 0,25)' }] },
      lines: [
        '$x = 4$: $\\frac{2 - 2}{4 - 4} = \\frac{0}{0}$, belirsiz.',
        'Pay ve paydayı $\\sqrt{x} + 2$ ile çarp.',
        'Pay: $(\\sqrt{x} - 2)(\\sqrt{x} + 2) = x - 4$',
        'Kesir: $\\frac{x - 4}{(x - 4)(\\sqrt{x} + 2)} = \\frac{1}{\\sqrt{x} + 2}$',
        'Şimdi $x = 4$ yaz: $\\frac{1}{2 + 2} = \\frac{1}{4}$',
      ],
    },
    {
      k: 'input',
      text: '$\\lim_{x \\to 1} \\frac{x^2 + ax - 3}{x - 1}$ limiti bir gerçek sayıdır. Bu limitin değeri kaçtır?',
      answer: 4,
      hints: ['Payda $0$\'a gidiyor. Limit bir sayıysa pay da $0$\'a gitmeli.', '$1 + a - 3 = 0$, öyleyse $a = 2$. Şimdi payı çarpanlarına ayır.'],
      solution: 'Pay da $0$\'a gitmeli: $1 + a - 3 = 0$, $a = 2$. $x^2 + 2x - 3 = (x - 1)(x + 3)$. Sadeleşince $x + 3$ kalır: $1 + 3 = 4$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\frac{0}{0}$ ne $0$\'dır ne $1$; sadeleştirmeden bir şey söylemez.\n\n$\\frac{5}{0}$ ise belirsizlik değildir. Pay $0$\'a gitmiyorsa sadeleşecek ortak çarpan yoktur; değerler sınırsız büyür. Bunu sonraki derste göreceksin.',
    },
    {
      k: 'quiz',
      text: '$\\lim_{x \\to 0} \\frac{\\sqrt{x + 9} - 3}{x}$ kaçtır?',
      options: ['$\\frac{1}{3}$', '$\\frac{1}{6}$', '$0$', '$6$', '$\\frac{1}{9}$'],
      answer: 1,
      why: 'Eşlenikle genişlet: pay $x + 9 - 9 = x$ olur. Kesir $\\frac{1}{\\sqrt{x + 9} + 3}$, limit $\\frac{1}{3 + 3} = \\frac{1}{6}$. $6$ diyen kesri ters çevirmiştir; $\\frac{1}{3}$ diyen eşlenikteki $+3$\'ü unutmuştur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1696',
      who: 'Guillaume de l\'Hôpital',
      text: 'L\'Hôpital türev üzerine ilk ders kitabını Paris\'te yazdı. $\\frac{0}{0}$ belirsizliğini türevle çözen ünlü kural bu kitaptadır; kuralı aslında öğretmeni Johann Bernoulli bulmuştu.\n\n**İleri bilgi:** L\'Hôpital kuralı güncel lise programında yoktur. Sınavda çarpanlara ayırma ve eşlenik yeterlidir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Anlık hız, çok kısa bir sürede alınan yolun o süreye bölümüdür. Süre $0$\'a giderken yol da $0$\'a gider: her anlık hız hesabı bir $\\frac{0}{0}$ limitidir.\n\nHız kameraları ve araç takip sistemleri bu oranı çok kısa aralıklarla ölçerek hesaplar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\frac{0}{0}$ bir belirsizliktir; sonuç değildir.\n- Polinomda: çarpanlara ayır, ortak $(x - a)$ çarpanını sadeleştir, yerine koy.\n- Kökte: eşlenikle genişlet, sonra sadeleştir.\n\nKarıştırma: $\\frac{0}{0}$ (belirsiz, sadeleştir) ile $\\frac{5}{0}$ (sonsuza gider).',
    },
  ],
  gens: [
    // factor and cancel
    (r, lv) => {
      if (lv === 1) {
        const [a, s] = two(r, -5, 5);
        const top = poly([1, -(a + s), a * s]);
        const ans = a - s;
        return numQ({
          text: `$${lim(a)} \\frac{${top}}{${poly([1, -a])}}$ kaçtır?`,
          ans,
          positive: false,
          wrong: [s - a, a + s, 0, a * s, 1],
          sol: [`$x = ${tex(a)}$ yazınca $\\frac{0}{0}$ çıkar.`, `Pay: $${top} = ${fac(a)}${fac(s)}$`, `Sadeleştir: $${poly([1, -s])}$ kalır.`, `$${par(a)} ${sgn(-s)} = ${tex(ans)}$`],
        });
      }
      if (lv === 2) {
        const [a, s] = two(r, -4, 5);
        let t = r.int(-4, 5);
        while (t === a || t === s) t++;
        const top = poly([1, -(a + s), a * s]);
        const bot = poly([1, -(a + t), a * t]);
        return fracQ({
          text: `$${lim(a)} \\frac{${top}}{${bot}}$ kaçtır?`,
          ans: [a - s, a - t],
          wrong: [[a + s, a + t], [s, t], [a - t, a - s], [-(a - s), a - t], [s - a, a + t]],
          sol: [`$x = ${tex(a)}$ yazınca $\\frac{0}{0}$ çıkar.`, `Pay: $${fac(a)}${fac(s)}$, payda: $${fac(a)}${fac(t)}$`, `Sadeleştir: $\\frac{${poly([1, -s])}}{${poly([1, -t])}}$`, `$x = ${tex(a)}$: $\\frac{${tex(a - s)}}{${tex(a - t)}} = ${fr(a - s, a - t)}$`],
        });
      }
      const a = r.nz(-4, 4);
      const L = r.int(-5, 6);
      const q = L - a;
      const k = q - a;
      const m = -a * q;
      return numQ({
        text: `$${lim(a)} \\frac{x^2 + kx + m}{${poly([1, -a])}} = ${tex(L)}$ olduğuna göre $k + m$ kaçtır?`,
        ans: k + m,
        positive: false,
        wrong: [k - m, k, m, L, k * m],
        sol: [`Payda $0$\'a gidiyor, limit bir sayı: pay da $0$\'a gitmeli. Pay $${fac(a)}$ çarpanını içerir.`, `Pay $= ${fac(a)}(x + q)$ olsun. Sadeleşince $x + q$ kalır: $${par(a)} + q = ${tex(L)}$, $q = ${tex(q)}$`, `Pay: $${fac(a)}${fac(-q)} = ${poly([1, k, m])}$`, `$k = ${tex(k)}$, $m = ${tex(m)}$, $k + m = ${tex(k + m)}$`],
      });
    },
    // multiply by the conjugate
    (r, lv) => {
      const q = r.int(2, 5);
      const a = lv === 3 ? r.pick([-3, -2, -1, 1, 2, 3, 4]) : r.int(-3, 6);
      const p = q * q - a;
      const root = `\\sqrt{${poly([1, p])}} - ${q}`;
      const conj = `\\sqrt{${poly([1, p])}} + ${q}`;
      const s1 = `$x = ${tex(a)}$: $\\sqrt{${tex(q * q)}} - ${q} = 0$, payda da $0$: belirsiz.`;
      const s2 = `Eşlenikle genişlet: $(${root})(${conj}) = ${poly([1, p])} - ${q * q} = ${poly([1, -a])}$`;
      if (lv === 1) {
        return fracQ({
          text: `$${lim(a)} \\frac{${root}}{${poly([1, -a])}}$ kaçtır?`,
          ans: [1, 2 * q],
          wrong: [[1, q], [2 * q, 1], [2, q], [0, 1], [1, q * q]],
          sol: [s1, s2, `Kesir: $\\frac{1}{${conj}}$`, `$x = ${tex(a)}$: $\\frac{1}{${q} + ${q}} = \\frac{1}{${2 * q}}$`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: `$${lim(a)} \\frac{${poly([1, -a])}}{${root}}$ kaçtır?`,
          ans: 2 * q,
          wrong: [q, q * q, 4 * q, 0, 2 * q * q],
          sol: [s1, `Payı ve paydayı $${conj}$ ile çarp. Payda $${poly([1, -a])}$ olur.`, `Kesir: $${conj}$`, `$x = ${tex(a)}$: $${q} + ${q} = ${2 * q}$`],
        });
      }
      return fracQ({
        text: `$${lim(a)} \\frac{${root}}{${poly([1, 0, -a * a])}}$ kaçtır?`,
        ans: [1, 4 * a * q],
        wrong: [[1, 2 * q], [1, 2 * a * q], [1, 4 * q], [-1, 4 * a * q], [4 * a * q, 1]],
        sol: [s1, s2, `Payda: $${poly([1, 0, -a * a])} = ${fac(a)}${fac(-a)}$`, `Kesir: $\\frac{1}{(${conj})${fac(-a)}}$`, `$x = ${tex(a)}$: $\\frac{1}{${2 * q} \\cdot ${par(2 * a)}} = ${fr(1, 4 * a * q)}$`],
      });
    },
    // cubes and square roots of x
    (r, lv) => {
      if (lv === 3) {
        const q = r.int(1, 3);
        const a = q * q;
        let m = r.int(-5, 5);
        if (2 * a + m === 0) m += 1;
        const C = -(a * a + m * a);
        const ans = 2 * q * (2 * a + m);
        return numQ({
          text: `$${lim(a)} \\frac{${poly([1, m, C])}}{\\sqrt{x} - ${q}}$ kaçtır?`,
          ans,
          positive: false,
          wrong: [q * (2 * a + m), 2 * a + m, 4 * q * (2 * a + m), -ans, 2 * q * (a + m)],
          sol: [`$x = ${a}$: pay $0$, payda $\\sqrt{${a}} - ${q} = 0$. Belirsiz.`, `Pay: $${poly([1, m, C])} = ${fac(a)}${fac(-(a + m))}$`, `$x - ${a} = (\\sqrt{x} - ${q})(\\sqrt{x} + ${q})$ olduğundan $\\sqrt{x} - ${q}$ sadeleşir.`, `Kalan: $(\\sqrt{x} + ${q})${fac(-(a + m))}$`, `$x = ${a}$: $${2 * q} \\cdot ${par(2 * a + m)} = ${tex(ans)}$`],
        });
      }
      const a = r.pick([-3, -2, -1, 1, 2, 3, 4]);
      const cube = `x^2 ${sgn(a, 'x')} + ${a * a}`;
      if (lv === 1) {
        return numQ({
          text: `$${lim(a)} \\frac{${poly([1, 0, 0, -a * a * a])}}{${poly([1, -a])}}$ kaçtır?`,
          ans: 3 * a * a,
          wrong: [a * a, 3 * a, a * a * a, 2 * a * a, 0],
          sol: [`$x = ${tex(a)}$: $\\frac{0}{0}$`, `İki küp farkı: $x^3 - a^3 = (x - a)(x^2 + ax + a^2)$`, `Sadeleşince $${cube}$ kalır.`, `$${tex(a * a)} ${sgn(a * a)} + ${a * a} = ${3 * a * a}$`],
        });
      }
      return fracQ({
        text: `$${lim(a)} \\frac{${poly([1, 0, -a * a])}}{${poly([1, 0, 0, -a * a * a])}}$ kaçtır?`,
        ans: [2, 3 * a],
        wrong: [[3 * a, 2], [2 * a, 3], [1, a], [2, a], [2, 3 * a * a]],
        sol: [`$x = ${tex(a)}$: $\\frac{0}{0}$`, `Pay: $${fac(a)}${fac(-a)}$. Payda: $${fac(a)}(${cube})$`, `Sadeleşince $\\frac{${poly([1, a])}}{${cube}}$ kalır.`, `$x = ${tex(a)}$: $\\frac{${tex(2 * a)}}{${3 * a * a}} = ${fr(2, 3 * a)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sonsuzda limit
/** coefficients of a polynomial of degree deg with leading coefficient lead and small random lower terms */
const rpoly = (r: Rng, deg: number, lead: number): number[] => [lead, ...Array.from({ length: deg }, () => r.int(-5, 5))];

const sonsuzLimit: Lesson = {
  id: 'ayt-sonsuz-limit',
  goal: 'x sonsuza giderken rasyonel fonksiyonların limitini dereceleri karşılaştırarak bulabilir, bir noktada sonsuza giden limiti ve düşey asimptotu tanıyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir atölyede kalıp için bir kez 1000 TL harcanıyor; her ürünün malzemesi de 20 TL. $x$ ürün yapılınca ürün başına maliyet $\\frac{20x + 1000}{x}$ TL olur.\n\nÇok fazla ürün yapılırsa ürün başına maliyet nereye gider? Sıfıra mı, yoksa bir sayıya mı?',
      viz: {
        t: 'table',
        head: ['Ürün sayısı', 'Ürün başına TL'],
        rows: [
          ['$10$', '$120$'],
          ['$100$', '$30$'],
          ['$1000$', '$21$'],
          ['$10\\,000$', '$20{,}1$'],
        ],
      },
    },
    {
      k: 'explain',
      text: '$\\infty$ işareti "sonsuz" diye okunur. Bir sayı değildir; "sınır olmadan büyüme" demektir. $x \\to \\infty$: "$x$ sınırsız büyürken".\n\n$x$ büyüdükçe $\\frac{1}{x}$ küçülür: $\\frac{1}{10} = 0{,}1$, $\\frac{1}{1000} = 0{,}001$. Hiç $0$ olmaz ama $0$\'a yaklaşır.',
      viz: { t: 'plot', x: [0, 10], y: [0, 4], fns: [{ f: (x) => 1 / x, from: 0.25, tone: 'acc', label: 'y = 1/x' }] },
      rule: '$\\lim_{x \\to \\infty} \\frac{1}{x} = 0$. Genel olarak $n > 0$ ise $\\lim_{x \\to \\infty} \\frac{c}{x^n} = 0$.',
    },
    {
      k: 'explain',
      text: 'Maliyete dön: $\\frac{20x + 1000}{x} = 20 + \\frac{1000}{x}$. $x \\to \\infty$ iken $\\frac{1000}{x} \\to 0$, maliyet $20$\'ye yaklaşır.\n\nYöntem: pay ve paydayı paydadaki en büyük $x$ kuvvetine böl; kalan küçük terimler $0$\'a gider.',
      viz: {
        t: 'dyn',
        param: { label: 'Ürün', min: 10, max: 1000, step: 10, value: 50 },
        view: (v) => ({ t: 'plot', x: [0, 1000], y: [0, 120], hlines: [20], fns: [{ f: (x) => 20 + 1000 / x, from: 9, tone: 'acc' }], pts: [{ x: v, y: 20 + 1000 / v, tone: 'info' }] }),
        caption: (v) => `$${tex(v)}$ ürün: ürün başına $${tex(Math.round((20 + 1000 / v) * 100) / 100)}$ TL. Değer $20$\'ye yaklaşıyor ama altına inmiyor.`,
      },
    },
    {
      k: 'quiz',
      text: '$\\lim_{x \\to \\infty} \\frac{6x + 5}{2x - 1}$ kaçtır?',
      options: ['$-5$', '$3$', '$5$', '$6$', '$0$'],
      answer: 1,
      why: 'Pay ve paydayı $x$\'e böl: $\\frac{6 + 5/x}{2 - 1/x} \\to \\frac{6}{2} = 3$. $-5$ diyen $x = 0$ yazmıştır; $0$ diyen $\\frac{\\infty}{\\infty}$ ifadesini $0$ saymıştır.',
    },
    {
      k: 'explain',
      text: 'En büyük kuvvetli terimin katsayısına **başkatsayı** denir. Bölünce üç durum çıkar:\n- Payın derecesi küçükse limit $0$.\n- Dereceler eşitse limit, başkatsayıların oranı.\n- Payın derecesi büyükse $\\infty$ ya da $-\\infty$.',
      viz: {
        t: 'table',
        head: ['İfade', '$x \\to \\infty$'],
        rows: [
          ['$\\frac{3x + 1}{x^2 + 4}$', '$0$'],
          ['$\\frac{3x^2 + 1}{2x^2 - x}$', '$\\frac{3}{2}$'],
          ['$\\frac{x^3}{x^2 + 1}$', '$\\infty$'],
        ],
      },
      rule: '$x \\to \\infty$ iken rasyonel ifadede: pay derecesi küçükse limit $0$; eşitse başkatsayıların oranı; büyükse $\\infty$ ya da $-\\infty$.',
    },
    {
      k: 'explain',
      text: 'Bir de $x$ bir sayıya giderken değerler sınırsız büyüyebilir. $x \\to 2$ iken $(x - 2)^2$ çok küçük pozitif bir sayıdır, $\\frac{1}{(x - 2)^2}$ çok büyür:\n\n$$\\lim_{x \\to 2} \\frac{1}{(x - 2)^2} = \\infty$$\n\nGrafik $x = 2$ doğrusuna yaklaşır, onu kesmez. Bu doğruya **düşey asimptot** denir.',
      viz: {
        t: 'plot',
        x: [-1, 5],
        y: [0, 10],
        vlines: [2],
        fns: [
          { f: (x) => 1 / (x - 2) ** 2, to: 1.68, tone: 'acc' },
          { f: (x) => 1 / (x - 2) ** 2, from: 2.32, tone: 'acc' },
        ],
      },
      rule: 'Payda $0$\'a, pay $0$ olmayan bir sayıya gidiyorsa değerler $\\infty$ ya da $-\\infty$ olur; işareti belirler. O nokta düşey asimptottur.',
    },
    {
      k: 'quiz',
      text: '$\\lim_{x \\to 3^+} \\frac{2}{x - 3}$ nedir?',
      options: ['$-\\infty$', '$\\infty$', '$0$', '$2$', '$\\frac{2}{3}$'],
      answer: 1,
      why: '$x > 3$ iken $x - 3$ küçük pozitif bir sayıdır: $\\frac{2}{0{,}001} = 2000$. Değerler sınırsız büyür. Soldan gelseydin payda negatif olurdu ve $-\\infty$ çıkardı.',
    },
    {
      k: 'example',
      text: '$\\lim_{x \\to \\infty} \\frac{4x^2 - 3x}{2x^2 + 5}$ limitini bul.',
      lines: [
        'Paydadaki en büyük kuvvet $x^2$. Pay ve paydayı $x^2$\'ye böl.',
        'Pay: $4 - \\frac{3}{x}$, payda: $2 + \\frac{5}{x^2}$',
        '$x \\to \\infty$ iken $\\frac{3}{x} \\to 0$ ve $\\frac{5}{x^2} \\to 0$',
        'Limit: $\\frac{4 - 0}{2 + 0} = 2$',
        'Kısa yol: dereceler eşit, başkatsayıların oranı $\\frac{4}{2} = 2$.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\frac{\\infty}{\\infty}$ da bir belirsizliktir; $1$ değildir. $\\frac{2x}{x}$ ve $\\frac{x^2}{x}$ ikisi de "$\\frac{\\infty}{\\infty}$" gibi görünür ama limitleri $2$ ve $\\infty$.\n\nAyrıca $x \\to \\infty$ iken yalnız en büyük kuvvetler önemlidir; sabit terimlere bakıp karar verme.',
    },
    {
      k: 'input',
      text: '$\\lim_{x \\to \\infty} \\frac{(a - 2)x^3 + 4x^2 + 1}{2x^2 - x}$ limiti bir gerçek sayıdır. Bu limit kaçtır?',
      answer: 2,
      hints: ['Payın derecesi paydanınkinden büyük kalırsa limit sonsuz olur.', 'Öyleyse $x^3$ teriminin katsayısı $0$ olmalı: $a = 2$.'],
      solution: '$a = 2$ olunca $\\frac{4x^2 + 1}{2x^2 - x}$ kalır. Dereceler eşit: limit $\\frac{4}{2} = 2$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1655',
      who: 'John Wallis',
      text: 'Wallis, Oxford\'da sonsuz için $\\infty$ işaretini kullandı. Ertesi yıl yayımladığı *Arithmetica Infinitorum* (Sonsuzların Aritmetiği) kitabında alanları sonsuz sayıda ince parçayla hesapladı.\n\nSınırsız büyüyen bir sürecin neye yaklaştığını sormak, limitin ta kendisidir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bir fabrika "çok üretirsek ürün başına maliyet ne olur?" sorusunu bu limitle cevaplar: sabit gider dağılır, maliyet malzeme fiyatına yaklaşır.\n\nDüzenli alınan bir ilacın kandaki miktarı da sınırsız artmaz; bir denge değerine yaklaşır. Doz bu değere göre seçilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $x \\to \\infty$ iken $\\frac{c}{x^n} \\to 0$.\n- Rasyonel ifadede dereceleri karşılaştır: küçükse $0$, eşitse başkatsayılar oranı, büyükse $\\pm\\infty$.\n- Payda $0$\'a, pay başka sayıya gidiyorsa değerler sonsuza gider: düşey asimptot.\n\nKarıştırma: $\\frac{\\infty}{\\infty}$ ile $1$.',
    },
  ],
  gens: [
    // equal degrees: the ratio of the leading coefficients
    (r, lv) => {
      if (lv === 1) {
        const a = r.nz(-6, 6);
        const c = r.nz(-5, 5);
        const b = r.int(-7, 7);
        const d = r.nz(-7, 7);
        return fracQ({
          text: `$\\lim_{x \\to \\infty} \\frac{${poly([a, b])}}{${poly([c, d])}}$ kaçtır?`,
          ans: [a, c],
          wrong: [[b, d], [c, a], [a + b, c + d], [a, d]],
          sol: [`Pay ve paydayı $x$\'e böl: $\\frac{${tex(a)} ${sgn(b)}/x}{${tex(c)} ${sgn(d)}/x}$`, `$\\frac{1}{x} \\to 0$: limit $\\frac{${tex(a)}}{${tex(c)}} = ${fr(a, c)}$`],
        });
      }
      if (lv === 2) {
        const p1 = r.nz(-3, 3);
        const q1 = r.int(-5, 5);
        const p2 = r.int(1, 4);
        const q2 = r.nz(-5, 5);
        const c = r.nz(-4, 4);
        const e = r.int(1, 9);
        return fracQ({
          text: `$\\lim_{x \\to \\infty} \\frac{(${poly([p1, q1])})(${poly([p2, q2])})}{${poly([c, 0, e])}}$ kaçtır?`,
          ans: [p1 * p2, c],
          wrong: [[q1 * q2, e], [p1 + p2, c], [c, p1 * p2], [p1 * p2, e]],
          sol: [`Payın derecesi $2$, paydanın derecesi $2$: dereceler eşit.`, `Payın başkatsayısı: $${tex(p1)} \\cdot ${tex(p2)} = ${tex(p1 * p2)}$`, `Limit: $\\frac{${tex(p1 * p2)}}{${tex(c)}} = ${fr(p1 * p2, c)}$`],
        });
      }
      const A = r.int(-4, 5);
      const c = r.nz(-3, 4);
      const L = r.nz(-4, 5);
      const e = r.int(1, 8);
      const b = L * c;
      return numQ({
        text: `$\\lim_{x \\to \\infty} \\frac{(a ${sgn(-A)})x^3 + bx^2 + 1}{${poly([c, 0, e])}} = ${tex(L)}$ olduğuna göre $a + b$ kaçtır?`.replace('(a )', 'a'),
        ans: A + b,
        positive: false,
        wrong: [b - A, L + A, A + L * e, -A + b, A * b],
        sol: ['Limit bir sayı ise pay derecesi $2$\'yi geçemez: $x^3$ teriminin katsayısı $0$ olmalı.', `$a ${sgn(-A)} = 0$, öyleyse $a = ${tex(A)}$`, `Dereceler eşit: $\\frac{b}{${tex(c)}} = ${tex(L)}$, öyleyse $b = ${tex(b)}$`, `$a + b = ${tex(A + b)}$`],
      });
    },
    // compare the degrees
    (r, lv) => {
      const [n, m] = lv === 1 ? two(r, 1, 3) : [r.int(lv === 3 ? 2 : 1, 3), r.int(1, 3)];
      const Q = r.nz(-4, 4);
      const den = poly(rpoly(r, m, Q));
      if (lv === 3) {
        const p1 = r.nz(-3, 3);
        const p2 = r.nz(-3, 3);
        const num = `(${poly([p1, r.nz(-4, 4)])})(${poly([p2, ...Array<number>(n - 2).fill(0), r.nz(-5, 5)])})`;
        return degreeQ(r, num, den, n, m, p1 * p2, Q, true);
      }
      const P = r.nz(-5, 5);
      return degreeQ(r, poly(rpoly(r, n, P)), den, n, m, P, Q, false);
    },
    // vertical asymptotes and the limit at infinity
    (r, lv) => {
      if (lv === 1) {
        const a = r.nz(-5, 5);
        const p = r.nz(-4, 4);
        let q = r.int(-6, 6);
        if (p * a + q === 0) q += 1;
        return numQ({
          text: `$f(x) = \\frac{${poly([p, q])}}{${poly([1, -a])}}$ fonksiyonunun düşey asimptotu $x = k$ doğrusudur. $k$ kaçtır?`,
          ans: a,
          positive: false,
          wrong: ints([-a, p, q, -q / p, p * a + q]),
          sol: [`Düşey asimptot, paydayı $0$ yapan ama payı $0$ yapmayan $x$ değerindedir.`, `$${poly([1, -a])} = 0$, öyleyse $x = ${tex(a)}$`, `Pay: $${tex(p)} \\cdot ${par(a)} ${sgn(q)} = ${tex(p * a + q)} \\ne 0$. $k = ${tex(a)}$`],
        });
      }
      if (lv === 2) {
        const [s, t] = two(r, -5, 5);
        return numQ({
          text: `$f(x) = \\frac{${poly([1, -s])}}{${poly([1, -(s + t), s * t])}}$ fonksiyonunun düşey asimptotu $x = k$ doğrusudur. $k$ kaçtır?`,
          ans: t,
          positive: false,
          wrong: [s, s + t, -t, -s, s * t],
          sol: [`Payda: $${fac(s)}${fac(t)}$`, `$x \\ne ${tex(s)}$ iken $${fac(s)}$ sadeleşir: $f(x) = \\frac{1}{${poly([1, -t])}}$`, `$x = ${tex(s)}$ noktasında limit $${fr(1, s - t)}$, sonlu: orada asimptot yok, delik var.`, `$x \\to ${tex(t)}$ iken pay $1$, payda $0$: düşey asimptot $x = ${tex(t)}$`],
        });
      }
      const b = r.pick([1, 2, 3, -1, -2]);
      const t = r.nz(-4, 4);
      const d = b * t;
      const L = r.nz(-3, 4);
      const a = L * b;
      let e = r.nz(-5, 5);
      if (a * t + e === 0) e += 1;
      return numQ({
        text: `$f(x) = \\frac{ax ${sgn(e)}}{bx ${sgn(-d)}}$ fonksiyonunun düşey asimptotu $x = ${tex(t)}$ doğrusudur ve $\\lim_{x \\to \\infty} f(x) = ${tex(L)}$ olduğuna göre $a + b$ kaçtır?`,
        ans: a + b,
        positive: false,
        wrong: [L + b, a - b, L + t, b + t, a * b],
        sol: [`Asimptotta payda $0$: $${tex(t)}b ${sgn(-d)} = 0$, öyleyse $b = ${tex(b)}$`, `Dereceler eşit: $\\frac{a}{b} = ${tex(L)}$, öyleyse $a = ${tex(a)}$`, `Denetim: pay $x = ${tex(t)}$ için $${tex(a * t + e)} \\ne 0$.`, `$a + b = ${tex(a + b)}$`],
      });
    },
  ],
};

/** the question 'what is the limit at infinity' with the options 0, the ratio, ∞, −∞ */
function degreeQ(r: Rng, num: string, den: string, n: number, m: number, P: number, Q: number, product: boolean) {
  const ratio = `$${fr(P, Q)}$`;
  const right = n < m ? '$0$' : n === m ? ratio : P / Q > 0 ? '$\\infty$' : '$-\\infty$';
  const cands = r.shuffle(['$0$', ratio, '$\\infty$', '$-\\infty$', `$${fr(Q, P)}$`, '$1$', `$${fr(-P, Q)}$`, `$${fr(P + 1, Q)}$`]);
  const sol = [
    `Payın derecesi $${n}$, paydanın derecesi $${m}$.`,
    ...(product ? [`Payın başkatsayısı çarpanların başkatsayılarının çarpımıdır: $${tex(P)}$`] : []),
    n < m ? 'Payın derecesi küçük: limit $0$.' : n === m ? `Dereceler eşit: başkatsayıların oranı $\\frac{${tex(P)}}{${tex(Q)}} = ${fr(P, Q)}$` : `Payın derecesi büyük. $\\frac{${tex(P)}}{${tex(Q)}}$ ${P / Q > 0 ? 'pozitif: limit $\\infty$' : 'negatif: limit $-\\infty$'}.`,
  ];
  return mcq({ text: `$\\lim_{x \\to \\infty} \\frac{${num}}{${den}}$ limitinin değeri nedir?`, right, wrong: others(right, cands), sol });
}

// ---------------------------------------------------------------- Süreklilik
const KINDS = ['Süreklidir.', 'Limit var ama $f(a)$ değerine eşit değil.', '$f(a)$ tanımsız; limit vardır.', 'Sol ve sağ limit farklı; limit yoktur.', 'Limit yoktur ama süreklidir.'];

const sureklilik: Lesson = {
  id: 'ayt-sureklilik',
  goal: 'Bir fonksiyonun bir noktada sürekli olup olmadığını üç koşulla denetleyebilir, süreksizlik türünü söyleyebilir ve parçalı fonksiyonu sürekli yapan parametreyi bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir grafiği kalemi kâğıttan kaldırmadan çizebilir misin? $y = x^2$ için evet. Kargo ücreti grafiği için hayır: bir noktada kalemi kaldırıp yukarı atlaman gerekir.\n\nBu sezgisel fark, limitle kesin olarak söylenebilir.',
      viz: {
        t: 'plot',
        x: [0, 2],
        y: [0, 55],
        xLabel: 'kg',
        yLabel: 'TL',
        fns: [
          { f: () => 30, from: 0.02, to: 1, tone: 'acc' },
          { f: () => 45, from: 1, to: 2, tone: 'acc' },
        ],
        pts: [
          { x: 1, y: 30, tone: 'info' },
          { x: 1, y: 45, open: true, tone: 'warn' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$f$ fonksiyonu $x = a$ noktasında **sürekli**dir, eğer üç koşulun üçü de sağlanırsa:\n- $f(a)$ tanımlı,\n- $\\lim_{x \\to a} f(x)$ var,\n- $\\lim_{x \\to a} f(x) = f(a)$.\n\nKısaca: limit, fonksiyonun değerine eşit.',
      rule: '$f$, $x = a$ noktasında süreklidir: $f(a)$ tanımlı, limit var ve $\\lim_{x \\to a} f(x) = f(a)$.',
    },
    {
      k: 'explain',
      text: 'Neden üç koşul? Her biri bir kopmayı dışarıda bırakır: delik ($f(a)$ yok), sıçrama (limit yok) ve yerinden oynamış nokta (limit var ama $f(a)$ başka).\n\nSürgüyle $f(1)$ değerini değiştir. Nokta deliğe oturunca kopma kalkar.',
      viz: {
        t: 'dyn',
        param: { label: 'f(1)', min: 0, max: 4, step: 0.5, value: 3 },
        view: (P) => ({
          t: 'plot',
          x: [-2, 4],
          y: [-1, 5],
          fns: [{ f: (x) => x + 1, tone: 'acc' }],
          pts: P === 2 ? [{ x: 1, y: 2, tone: 'info', label: '(1, 2)' }] : [{ x: 1, y: 2, open: true, tone: 'warn' }, { x: 1, y: P, tone: 'info', label: pt(1, P) }],
        }),
        caption: (P) => (P === 2 ? '$f(1) = 2 = \\lim_{x \\to 1} f(x)$: fonksiyon $x = 1$ noktasında sürekli.' : `Limit $2$, $f(1) = ${tex(P)}$: eşit değil. Fonksiyon $x = 1$ noktasında süreksiz.`),
      },
    },
    {
      k: 'quiz',
      text: 'Grafikte $f$ fonksiyonu verilmiştir. $f$ hangi noktalarda süreksizdir?',
      viz: {
        t: 'plot',
        x: [-3, 4],
        y: [-2, 5],
        fns: [
          { f: (x) => x + 2, to: 1, tone: 'acc' },
          { f: (x) => x - 1, from: 1, tone: 'acc' },
        ],
        pts: [
          { x: -1, y: 1, open: true, tone: 'warn', label: '(−1, 1)' },
          { x: 1, y: 3, open: true, tone: 'warn', label: '(1, 3)' },
          { x: 1, y: 0, tone: 'info', label: '(1, 0)' },
          { x: 3, y: 2, tone: 'ok', label: '(3, 2)' },
        ],
      },
      options: ['Yalnız $x = 1$', '$x = -1$ ve $x = 1$', 'Yalnız $x = -1$', '$x = -1$, $x = 1$ ve $x = 3$', 'Hiçbirinde'],
      answer: 1,
      why: '$x = -1$: delik, $f(-1)$ tanımsız. $x = 1$: soldan $3$, sağdan $0$; sıçrama. $x = 3$: grafik kopmuyor. Deliği gözden kaçıran "yalnız $x = 1$" der.',
    },
    {
      k: 'explain',
      text: 'İki sık süreksizlik türü:\n- **Kaldırılabilir** (delik): limit var ama $f(a)$ ya yok ya da limitten farklı. $f(a)$\'yı limite eşit tanımlarsan kopma kalkar.\n- **Sıçrama**: sol ve sağ limit farklı. Hiçbir $f(a)$ değeri bunu düzeltemez.',
      rule: 'Kaldırılabilir süreksizlikte limit vardır, $f(a)$ ona eşit değildir. Sıçramada sol ve sağ limit farklıdır.',
    },
    {
      k: 'explain',
      text: 'Polinomda limit yerine koymakla bulunuyordu: $\\lim_{x \\to a} P(x) = P(a)$. Bu tam olarak süreklilik tanımıdır. Öyleyse polinom her yerde süreklidir.\n\nRasyonel fonksiyon da paydanın $0$ olmadığı her yerde süreklidir. Asıl iş, parçalı fonksiyonun **sınır noktası**ndadır.',
      rule: 'Polinom her noktada süreklidir. Rasyonel fonksiyon, paydanın $0$ olmadığı her noktada süreklidir.',
    },
    {
      k: 'example',
      text: cases([['ax - 1', 'x < 2'], ['5', 'x = 2'], ['x^2 + b', 'x > 2']]) + '\n\nfonksiyonu her yerde sürekli ise $a + b$ kaçtır?',
      lines: [
        'Parçalar polinom: yalnız $x = 2$ noktasına bakmak yeter.',
        'Süreklilik: sol limit $= f(2) =$ sağ limit.',
        '$f(2) = 5$',
        'Sol limit: $2a - 1 = 5$, öyleyse $a = 3$',
        'Sağ limit: $4 + b = 5$, öyleyse $b = 1$',
        '$a + b = 3 + 1 = 4$',
      ],
    },
    {
      k: 'quiz',
      text: '$f(x) = \\frac{x - 1}{x^2 - 4x + 3}$ fonksiyonu hangi noktalarda süreksizdir?',
      options: ['Yalnız $x = 3$', 'Yalnız $x = 1$', '$x = -1$ ve $x = -3$', '$x = 1$ ve $x = 3$', 'Her yerde süreklidir.'],
      answer: 3,
      why: 'Payda $(x - 1)(x - 3)$; $x = 1$ ve $x = 3$ noktalarında $f$ tanımsızdır. $x = 1$\'de çarpan sadeleşse de $f(1)$ yine tanımsızdır: orada delik vardır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Sadeleştirme süreksizliği kaldırmaz. $\\frac{x^2 - 1}{x - 1}$ sadeleşince $x + 1$ olur, ama fonksiyon $x = 1$ noktasında yine tanımsızdır.\n\nBir de: limitin var olması sürekliliğe yetmez; değerin de limite eşit olması gerekir.',
    },
    {
      k: 'input',
      text: cases([['\\frac{x^2 - 9}{x - 3}', 'x \\ne 3'], ['k', 'x = 3']]) + '\n\nfonksiyonu $x = 3$ noktasında sürekli ise $k$ kaçtır?',
      answer: 6,
      hints: ['Süreklilik için $f(3) = \\lim_{x \\to 3} f(x)$ olmalı.', '$x^2 - 9 = (x - 3)(x + 3)$'],
      solution: '$x \\ne 3$ iken $f(x) = x + 3$, limit $3 + 3 = 6$. Sürekli olması için $k = f(3) = 6$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1817',
      who: 'Bernard Bolzano',
      text: 'Bolzano, Prag\'da sürekliliği yaklaşma fikriyle tanımladı. Sürekli bir fonksiyonun negatif bir değerden pozitif bir değere geçerken arada mutlaka $0$ olduğunu ispatladı. Buna **ara değer teoremi** denir.\n\nCauchy 1821\'de benzer bir tanımı ders kitabına yazdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Sürekli bir büyüklük değer atlamaz. Sabah $10$, öğlen $20$ derece olan hava, arada tam $15$ derece olduğu bir anı mutlaka yaşamıştır.\n\nHesap makineleri bir denklemin kökünü bu fikirle bulur: işaretin değiştiği aralığı tekrar tekrar ikiye böler.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Süreklilik: $f(a)$ tanımlı, limit var ve $\\lim_{x \\to a} f(x) = f(a)$.\n- Delik kaldırılabilir; sıçrama kaldırılamaz.\n- Polinom her yerde süreklidir; parçalı fonksiyonda sınır noktasını denetle.\n\nKarıştırma: "limit var" ile "sürekli".',
    },
  ],
  gens: [
    // the parameter that makes a piecewise function continuous
    (r, lv) => {
      const c = r.nz(-3, 3);
      if (lv === 1) {
        const m = r.nz(-4, 4);
        const b = r.int(-5, 5);
        const k = m * c + b - c * c;
        return numQ({
          text: cases([['x^2 + k', `x < ${tex(c)}`], [poly([m, b]), `x \\ge ${tex(c)}`]]) + '\n\nfonksiyonu her yerde sürekli ise $k$ kaçtır?',
          ans: k,
          positive: false,
          wrong: [m * c + b + c * c, -k, m * c + b, c * c - m * c - b, k + 2 * c],
          sol: ['Parçalar polinom; yalnız sınır noktasına bak.', `Sağ limit ve $f(${tex(c)})$: $${tex(m)} \\cdot ${par(c)} ${sgn(b)} = ${tex(m * c + b)}$`, `Sol limit: $${par(c)}^2 + k = ${tex(c * c)} + k$`, `$${tex(c * c)} + k = ${tex(m * c + b)}$, öyleyse $k = ${tex(k)}$`],
        });
      }
      if (lv === 2) {
        const a = r.nz(-4, 4);
        const p = r.int(-5, 5);
        const V = a * c + p;
        const b = V - c * c;
        return numQ({
          text: cases([[`ax ${sgn(p)}`, `x < ${tex(c)}`], [tex(V), `x = ${tex(c)}`], ['x^2 + b', `x > ${tex(c)}`]]) + '\n\nfonksiyonu her yerde sürekli ise $a + b$ kaçtır?',
          ans: a + b,
          positive: false,
          wrong: [a - b, a + V, b - a, V, a + b + 2 * c * c],
          sol: [`Süreklilik: sol limit $= f(${tex(c)}) =$ sağ limit $= ${tex(V)}$`, `Sol: $${co(c)}a ${sgn(p)} = ${tex(V)}$, öyleyse $a = ${tex(a)}$`, `Sağ: $${tex(c * c)} + b = ${tex(V)}$, öyleyse $b = ${tex(b)}$`, `$a + b = ${tex(a + b)}$`],
        });
      }
      const s = r.int(-5, 5);
      const n = c * s;
      const m = -(c + s);
      const k = c - s;
      return numQ({
        text: cases([[`\\frac{x^2 + mx ${sgn(n)}}{${poly([1, -c])}}`, `x \\ne ${tex(c)}`], ['k', `x = ${tex(c)}`]]) + `\n\nfonksiyonu $x = ${tex(c)}$ noktasında sürekli ise $m + k$ kaçtır?`,
        ans: m + k,
        positive: false,
        wrong: [m - k, m, k, -(m + k), n + k],
        sol: [`Limit sonlu olmalı: pay da $x = ${tex(c)}$ için $0$ olmalı.`, `$${tex(c * c)} ${c < 0 ? '-' : '+'} ${co(Math.abs(c))}m ${sgn(n)} = 0$, öyleyse $m = ${tex(m)}$`, `Pay: $${poly([1, m, n])} = ${fac(c)}${fac(s)}$; kesir $${poly([1, -s])}$ olur.`, `Limit: $${par(c)} ${sgn(-s)} = ${tex(k)}$; süreklilik için $k = ${tex(k)}$`, `$m + k = ${tex(m + k)}$`],
      });
    },
    // where a rational function is not continuous
    (r, lv) => {
      if (lv === 3) {
        const u = r.int(1, 4);
        const v = r.pick([u, -u, r.pick([u + 1, -u - 1, u + 2])]);
        const s = r.int(-4, 4);
        const set = [...new Set([u, -u, v])];
        const ans = set.reduce((p, x) => p * x, 1);
        return numQ({
          text: `$f(x) = \\frac{${poly([1, -s])}}{${poly([1, 0, -u * u])}} + \\frac{3}{${poly([1, -v])}}$ fonksiyonunun süreksiz olduğu noktaların apsisleri çarpımı kaçtır?`,
          ans,
          positive: false,
          wrong: [-u * u * v, u * u * v, -u * u, v, u * v],
          sol: [`Birinci kesrin paydası: $${poly([1, 0, -u * u])} = 0$, $x = ${u}$ ya da $x = ${-u}$`, `İkinci kesrin paydası: $x = ${tex(v)}$`, `Süreksiz noktalar: ${set.map((x) => `$${tex(x)}$`).join(', ')}${set.length < 3 ? ' (aynı nokta iki kez sayılmaz)' : ''}`, `Çarpım: $${tex(ans)}$`],
        });
      }
      const [s, t] = two(r, -5, 5);
      const den = poly([1, -(s + t), s * t]);
      if (lv === 1) {
        const p = r.nz(-5, 5);
        return numQ({
          text: `$f(x) = \\frac{${p}}{${den}}$ fonksiyonunun süreksiz olduğu noktaların apsisleri toplamı kaçtır?`,
          ans: s + t,
          positive: false,
          wrong: [-(s + t), s * t, s, t, s - t],
          sol: [`Rasyonel fonksiyon yalnız paydanın $0$ olduğu yerde süreksizdir.`, `$${den} = ${fac(s)}${fac(t)} = 0$: $x = ${tex(s)}$ ya da $x = ${tex(t)}$`, `Toplam: $${tex(s + t)}$`],
        });
      }
      return numQ({
        text: `$f(x) = \\frac{${poly([1, -s])}}{${den}}$ fonksiyonunun süreksiz olduğu noktaların apsisleri toplamı kaçtır?`,
        ans: s + t,
        positive: false,
        wrong: [t, s, -(s + t), t - s, s * t],
        sol: [`Payda: $${fac(s)}${fac(t)}$; $f$, $x = ${tex(s)}$ ve $x = ${tex(t)}$ noktalarında tanımsız.`, `$${fac(s)}$ sadeleşse de $f(${tex(s)})$ tanımsızdır: orada delik var, yine süreksiz.`, `Toplam: $${tex(s)} + ${par(t)} = ${tex(s + t)}$`],
      });
    },
    // the kind of a break from a graph
    (r, lv) => {
      const a = r.int(-2, 3);
      const m = r.pick([1, -1, 2, -2]);
      const L = r.int(-2, 4);
      const kind = lv === 1 ? r.pick([0, 3]) : lv === 2 ? r.pick([1, 2]) : r.int(0, 3);
      let P = r.int(-2, 5);
      if (P === L) P = L + 3;
      let viz: Plot;
      if (kind === 3) viz = jumpPlot(a, L, m, P, r.pick([1, -1, 0]), r.pick([L, P]));
      else if (kind === 0) viz = { t: 'plot', x: [a - 3, a + 3], y: yWin([m * -3 + L, m * 3 + L]), fns: [{ f: (x) => m * (x - a) + L, tone: 'acc' }], pts: [{ x: a, y: L, tone: 'info', label: pt(a, L) }] };
      else viz = holePlot(a, L, m, kind === 1 ? P : null);
      const right = KINDS[kind].replace('f(a)', `f(${tex(a)})`);
      const wrong = KINDS.filter((_, i) => i !== kind).map((s) => s.replace('f(a)', `f(${tex(a)})`));
      const sol = [
        `$x = ${tex(a)}$ noktasına iki yandan yaklaş.`,
        kind === 3 ? `Sol limit $${tex(L)}$, sağ limit $${tex(P)}$: farklı, limit yok (sıçrama).` : `İki yandan da değerler $${tex(L)}$ sayısına yaklaşıyor: limit $${tex(L)}$.`,
        kind === 0 ? `$f(${tex(a)}) = ${tex(L)}$, limite eşit: sürekli.` : kind === 1 ? `$f(${tex(a)}) = ${tex(P)} \\ne ${tex(L)}$: kaldırılabilir süreksizlik.` : kind === 2 ? `$f(${tex(a)})$ tanımsız (yalnız boş daire): kaldırılabilir süreksizlik.` : 'Hiçbir $f(a)$ değeri sıçramayı kaldıramaz.'.replace('f(a)', `f(${tex(a)})`),
      ];
      return mcq({ text: `Grafikte $f$ fonksiyonu verilmiştir. $x = ${tex(a)}$ noktası için hangisi doğrudur?`, viz, right, wrong, sol });
    },
  ],
};

export default [limitFikri, sagSol, limitKurallar, belirsizlik, sonsuzLimit, sureklilik] satisfies Lesson[];
