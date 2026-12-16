// TYT · Fonksiyonlar
import type { Geo, Lesson, Plot } from '../types';
import { mcq, numQ } from '../../core/q';
import { poly, tex, tr } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** a negative number in brackets for a product: par(-3) = '(-3)' */
const par = (x: number): string => (x < 0 ? `(${tex(x)})` : tex(x));
const range = (a: number, b: number): number[] => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
/** the first n options that are different from each other and from the right one */
function others(right: string, cands: string[], n = 4): string[] {
  const seen = new Set<string>([right]);
  const out: string[] = [];
  for (const c of cands) {
    if (out.length >= n) break;
    if (seen.has(c)) continue;
    seen.add(c);
    out.push(c);
  }
  return out;
}
/** a set of numbers in LaTeX: {1, 2, 3} */
const setTex = (xs: (number | string)[]): string => `\\{${xs.map((x) => (typeof x === 'number' ? tex(x) : x)).join(', ')}\\}`;

/** an arrow diagram (şema) from set A to set B: arrows are [index in A, index in B] */
function scheme(A: string[], B: string[], arrows: [number, number][], names: [string, string] = ['A', 'B']): Geo {
  const gap = 1.2;
  const n = Math.max(A.length, B.length);
  const R = ((n - 1) / 2) * gap + 0.9;
  const X = 2 * R + 1.6;
  const y = (i: number, len: number) => ((len - 1) / 2 - i) * gap;
  const pts: Record<string, [number, number]> = { M: [0, 0], N: [X, 0] };
  A.forEach((_, i) => (pts[`P${i + 1}`] = [0.35, y(i, A.length)]));
  B.forEach((_, i) => (pts[`Q${i + 1}`] = [X - 0.35, y(i, B.length)]));
  return {
    t: 'geo',
    pts,
    circles: [
      { c: 'M', r: R, tone: 'dim' },
      { c: 'N', r: R, tone: 'dim' },
    ],
    segs: arrows.map(([i, j]) => ({ s: `P${i + 1}Q${j + 1}`, arrow: true, tone: 'info' as const })),
    texts: [
      ...A.map((s, i) => ({ at: [-0.3, y(i, A.length)] as [number, number], s })),
      ...B.map((s, i) => ({ at: [X + 0.3, y(i, B.length)] as [number, number], s })),
      { at: [0, R + 0.5], s: names[0], tone: 'acc' as const },
      { at: [X, R + 0.5], s: names[1], tone: 'acc' as const },
    ],
    hide: Object.keys(pts),
  };
}

/** a broken-line function through the points (x, y), x in increasing order */
const pw =
  (vs: [number, number][]) =>
  (x: number): number => {
    for (let i = 0; i < vs.length - 1; i++) {
      const [x0, y0] = vs[i];
      const [x1, y1] = vs[i + 1];
      if (x >= x0 - 1e-9 && x <= x1 + 1e-9) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    return NaN;
  };

// the graph of the lesson "Fonksiyon grafiği okuma": defined on [-5, 5]
const G_PTS: [number, number][] = [
  [-5, 2],
  [-3, -2],
  [1, 2],
  [5, -2],
];
const gf = pw(G_PTS);
const gPlot = (extra: Partial<Plot> = {}): Plot => ({
  t: 'plot',
  x: [-6, 6],
  y: [-3, 3],
  tick: 1,
  fns: [{ f: gf, from: -5, to: 5, label: 'y = f(x)' }],
  pts: [
    { x: -5, y: 2, tone: 'acc' },
    { x: 5, y: -2, tone: 'acc' },
  ],
  ...extra,
});

/** a random broken-line graph on [-5, 5] with slopes 1 or -1: the value at every whole number is a whole number */
function walk(r: { int(a: number, b: number): number; bool(p?: number): boolean }): number[] {
  for (let tries = 0; tries < 50; tries++) {
    const ys = [r.int(-2, 2)];
    let dir = r.bool() ? 1 : -1;
    let run = 0;
    for (let i = 1; i <= 10; i++) {
      const prev = ys[i - 1];
      if ((run >= 2 && r.bool(0.45)) || prev + dir > 3 || prev + dir < -3) {
        dir = -dir;
        run = 0;
      }
      ys.push(prev + dir);
      run++;
    }
    const turns = ys.filter((_, i) => i > 0 && i < 10 && (ys[i] - ys[i - 1]) * (ys[i + 1] - ys[i]) < 0).length;
    const zeros = ys.filter((v) => v === 0).length;
    if (turns >= 2 && turns <= 4 && zeros >= 2) return ys;
  }
  return [2, 1, 0, -1, -2, -1, 0, 1, 2, 1, 0];
}
/** the plot of a walk: only the corner points are joined, the end points are marked */
function walkPlot(ys: number[], extra: Partial<Plot> = {}): Plot {
  const vs: [number, number][] = [];
  ys.forEach((v, i) => {
    const corner = i === 0 || i === 10 || (ys[i] - ys[i - 1]) * (ys[i + 1] - ys[i]) < 0;
    if (corner) vs.push([i - 5, v]);
  });
  return {
    t: 'plot',
    x: [-6, 6],
    y: [-4, 4],
    tick: 1,
    fns: [{ f: pw(vs), from: -5, to: 5, label: 'y = f(x)' }],
    pts: [
      { x: -5, y: ys[0], tone: 'acc' },
      { x: 5, y: ys[10], tone: 'acc' },
    ],
    ...extra,
  };
}

/** a Turkish case ending after a number, with the apostrophe: ek(10, 'e') = "'a", ek(4, 'dir') = "'tür" */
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
function ek(x: number, t: 'e' | 'de' | 'den' | 'i'): string {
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
  if (t === 'de') return `'${hard ? 't' : 'd'}${two}`;
  return `'${endV ? 'y' : ''}${four}`;
}

// ---------------------------------------------------------------- Fonksiyon nedir?
const fonksiyon: Lesson = {
  id: 'tyt-fonksiyon',
  goal: 'Bir eşlemenin fonksiyon olup olmadığını şema, sıralı ikili ve grafikten anlayabilir, $f(a)$ değerini hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir içecek makinesinde her düğmenin bir içeceği var. 3 numaralı düğmeye bastın; bazen çay, bazen kahve geliyor.\n\nBu makineye güvenemezsin. Bir girdiye bazen bir, bazen başka çıktı veren kural işe yaramaz. Fonksiyonun tek koşulu bu sorunu önler.`,
      viz: { t: 'table', head: ['Düğme', 'Çıkan içecek'], rows: [['1', 'su'], ['2', 'ayran'], ['3', 'çay ya da kahve?']] },
    },
    {
      k: 'explain',
      text: `Bir **fonksiyon** bir makine gibidir: bir **girdi** alır, bir kurala göre tek bir **çıktı** verir.\n\nKuralın adı $f$ olsun. $x$ girdisinin çıktısı $f(x)$ diye yazılır, "f x" diye okunur. Örnek kural: $f(x) = 2x + 1$.`,
      viz: {
        t: 'dyn',
        param: { label: 'Girdi $x$', min: -3, max: 5, value: 2 },
        view: (v) => ({ t: 'formula', tex: `f(${v}) = 2 \\cdot ${par(v)} + 1 = ${2 * v + 1}`, note: 'Girdi → kural → çıktı' }),
        caption: (v) => `Girdi $${v}$, çıktı $${2 * v + 1}$. Aynı girdi her zaman aynı çıktıyı verir.`,
      },
      rule: 'Fonksiyon, her girdiye **tek bir** çıktı veren kuraldır. $x$ girdisinin çıktısı $f(x)$ ile gösterilir.',
    },
    {
      k: 'input',
      text: `$f(x) = x^2 - 3x$ olduğuna göre $f(-2)$ kaçtır?`,
      answer: 10,
      hints: ['Her $x$ yerine $-2$ yaz. Negatif sayıyı paranteze al.', '$f(-2) = (-2)^2 - 3 \\cdot (-2)$'],
      solution: `$f(-2) = (-2)^2 - 3 \\cdot (-2) = 4 + 6 = 10$. Yanıt: $10$`,
    },
    {
      k: 'explain',
      text: `Girdilerin alındığı küme $A$, çıktıların seçildiği küme $B$ olsun. Bunu $f: A \\to B$ diye yazar, "$A$'dan $B$'ye $f$ fonksiyonu" diye okursun.\n\nŞemada her ok bir girdiyi çıktısına bağlar. $A$'nın her elemanından **tam bir** ok çıkar.`,
      viz: scheme(['1', '2', '3'], ['3', '5', '7', '9'], [
        [0, 0],
        [1, 1],
        [2, 2],
      ]),
      rule: '$f: A \\to B$ fonksiyonunda $A$\'nın her elemanı $B$\'nin tam bir elemanıyla eşlenir.',
    },
    {
      k: 'explain',
      tag: 'neden',
      text: `İki durum fonksiyonu bozar:\n\n- $A$'da oku olmayan eleman kalır: o girdinin çıktısı yoktur.\n- Bir elemandan iki ok çıkar: girdinin çıktısı belli değildir.\n\nŞemadaki eşleme iki nedenle de fonksiyon değildir: $1$'den iki ok çıkıyor, $3$'ten ok çıkmıyor.`,
      viz: scheme(['1', '2', '3'], ['a', 'b', 'c'], [
        [0, 0],
        [0, 1],
        [1, 2],
      ]),
    },
    {
      k: 'quiz',
      text: `Şemadaki eşleme $A$'dan $B$'ye bir fonksiyon mudur?`,
      viz: scheme(['1', '2', '3'], ['a', 'b', 'c', 'd'], [
        [0, 1],
        [1, 1],
        [2, 3],
      ]),
      options: ['Hayır, çünkü $b$\'ye iki ok geliyor.', 'Hayır, çünkü $a$ ve $c$ boşta kalıyor.', 'Evet, $A$\'nın her elemanından tam bir ok çıkıyor.', 'Hayır, çünkü $A$ ile $B$\'nin eleman sayıları farklı.', 'Evet, çünkü $B$\'nin her elemanına ok geliyor.'],
      answer: 2,
      why: `Koşul yalnız $A$ için: her elemandan tam bir ok. İki düğme aynı içeceği verebilir, yani $b$'ye iki ok gelebilir. $B$'de boşta eleman kalabilir. Son seçenek de yanlış: $a$ ve $c$'ye ok gelmiyor.`,
    },
    {
      k: 'explain',
      text: `$f(a) = b$ ise $(a, b)$ noktası $f$'nin **grafiğindedir**. Bir $x$ için tek $y$ olduğundan dikey bir doğru grafiği en çok bir noktada keser. Buna **düşey doğru testi** denir.\n\nÇember bir fonksiyon grafiği değildir: $x = 1$ doğrusu onu iki noktada keser.`,
      viz: {
        t: 'plot',
        x: [-4, 4],
        y: [-4, 4],
        tick: 1,
        fns: [
          { f: (x) => Math.sqrt(Math.max(0, 9 - x * x)), from: -3, to: 3, tone: 'info' },
          { f: (x) => -Math.sqrt(Math.max(0, 9 - x * x)), from: -3, to: 3, tone: 'info' },
        ],
        vlines: [1],
        pts: [
          { x: 1, y: Math.sqrt(8), tone: 'err' },
          { x: 1, y: -Math.sqrt(8), tone: 'err' },
        ],
      },
      rule: 'Düşey doğru testi: her dikey doğru grafiği en çok bir noktada kesiyorsa grafik bir fonksiyonundur.',
    },
    {
      k: 'example',
      text: `$A = \\{1, 2, 3\\}$, $B = \\{4, 5, 6\\}$. Bir eşleme sıralı ikililerle verilmiş: $f = \\{(1, 4), (2, 5), (3, 4)\\}$. Bu eşleme $A$'dan $B$'ye bir fonksiyon mudur?`,
      lines: [
        '$(x, y)$ ikilisi "$x$\'in çıktısı $y$" demektir: $f(x) = y$.',
        'İlk bileşenlere bak: $1, 2, 3$. $A$\'nın her elemanı bir kez var.',
        'İkinci bileşenlere bak: $4, 5, 4$. Hepsi $B$\'de.',
        '$4$ iki kez çıktı oldu; bu serbesttir.',
        'Sonuç: $f$ bir fonksiyondur. Örneğin $f(3) = 4$.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Koşul "her $x$'e tek $y$" der; "her $y$'ye tek $x$" demez.\n\n$y = x^2$ bir fonksiyondur: $f(2) = f(-2) = 4$ olması sorun değildir. Ama $x = y^2$ eşitliği $y$'yi $x$'in fonksiyonu yapmaz: $x = 4$ için $y = 2$ ve $y = -2$ olur.`,
      viz: {
        t: 'plot',
        x: [-1, 6],
        y: [-3, 3],
        tick: 1,
        fns: [
          { f: (x) => Math.sqrt(Math.max(0, x)), from: 0, to: 6, tone: 'err', label: 'x = y²' },
          { f: (x) => -Math.sqrt(Math.max(0, x)), from: 0, to: 6, tone: 'err' },
        ],
        vlines: [4],
        pts: [
          { x: 4, y: 2, label: '(4, 2)', tone: 'err' },
          { x: 4, y: -2, label: '(4, −2)', tone: 'err' },
        ],
      },
    },
    {
      k: 'quiz',
      text: `Aşağıdakilerden hangisi $y$'yi $x$'in bir fonksiyonu olarak **vermez**? (Tüm $x$ gerçek sayılarında)`,
      options: ['$y = x^2$', '$y = 3x - 1$', '$y = |x|$', '$y = 5$', '$x = y^2$'],
      answer: 4,
      why: `$x = y^2$ ise $x = 9$ için $y = 3$ ve $y = -3$ olur: bir girdiye iki çıktı. Diğerlerinde her $x$ tek $y$ verir. $y = 5$ de fonksiyondur; her girdinin çıktısı $5$'tir.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1837',
      who: 'Peter Gustav Lejeune Dirichlet',
      text: `Uzun süre fonksiyon "bir formül" sanıldı. Berlin'de Dirichlet, 1837'de daha geniş bir tanım verdi: formül gerekmez. Tek koşul, her $x$'e **tek bir** $y$ karşılık gelmesidir.\n\nBugün okulda öğrendiğin tanım budur. $f(x)$ yazımı ise Euler'den (1734) kalır.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `- Öğrenci numarası → öğrenci: bir numaraya tek öğrenci düşer. Okul sistemleri buna dayanır.\n- Hesap makinesinin $\\sqrt{\\ }$ tuşu: $16$ girersen hep $4$ çıkar.\n- Kargo takip numarası tek bir paketi gösterir. Aynı numara iki pakete verilse sistem çöker.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Fonksiyon her girdiye tek çıktı verir: $f(x)$.\n- $f: A \\to B$: $A$'nın her elemanından tam bir ok çıkar. $B$'de boşta eleman kalabilir.\n- Grafikte: her dikey doğru en çok bir noktada keser.\n\nKarıştırma: Bir çıktıya iki ok gelmesi serbesttir; bir girdiden iki ok çıkması yasaktır.`,
    },
  ],
  gens: [
    // evaluate f at a number
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([2, 3, 4, 5, -2, -3]);
        const b = r.nz(-9, 9);
        const x0 = r.int(-4, 6);
        const ans = a * x0 + b;
        return numQ({
          text: `$f(x) = ${poly([a, b])}$ olduğuna göre $f(${x0})$ kaçtır?`,
          ans,
          wrong: [a * x0 - b, a + x0 + b, a * (x0 + b), -ans],
          positive: false,
          sol: [`Her $x$ yerine $${x0}$ yaz: $f(${x0}) = ${a} \\cdot ${par(x0)} ${b < 0 ? '-' : '+'} ${Math.abs(b)}$`, `$= ${a * x0} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const a = r.pick([1, 2, -1, 3]);
        const b = r.nz(-6, 6);
        const c = r.int(-9, 9);
        const x0 = r.int(-4, -1);
        const ans = a * x0 * x0 + b * x0 + c;
        return numQ({
          text: `$f(x) = ${poly([a, b, c])}$ olduğuna göre $f(${x0})$ kaçtır?`,
          ans,
          wrong: [-a * x0 * x0 + b * x0 + c, a * x0 * x0 - b * x0 + c, a * 2 * x0 + b * x0 + c, ans - 2 * c],
          positive: false,
          sol: [`Her $x$ yerine $(${x0})$ yaz.`, `$(${x0})^2 = ${x0 * x0}$; kare alınca eksi gider.`, `$f(${x0}) = ${a * x0 * x0} ${b * x0 < 0 ? '-' : '+'} ${Math.abs(b * x0)} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${ans}$`],
        });
      }
      const a = r.pick([1, 2, -1]);
      const b = r.nz(-5, 5);
      const c = r.int(-6, 6);
      const p = r.int(2, 4);
      const ans = 2 * (a * p * p + c);
      const fp = a * p * p + b * p + c;
      const fm = a * p * p - b * p + c;
      return numQ({
        text: `$f(x) = ${poly([a, b, c])}$ olduğuna göre $f(${p}) + f(-${p})$ toplamı kaçtır?`,
        ans,
        wrong: [2 * fp, 2 * fm, fp, a * p * p + c, ans + 2 * b * p],
        positive: false,
        sol: [`$f(${p}) = ${fp}$`, `$f(-${p}) = ${a * p * p} ${-b * p < 0 ? '-' : '+'} ${Math.abs(b * p)} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${fm}$`, `Toplam: $${fp} + ${par(fm)} = ${ans}$`, 'Not: $x$\'li terimler birbirini götürür; kalan $2(ax^2 + c)$ olur.'],
      });
    },
    // which set of ordered pairs is a function from A to B?
    (r, lv) => {
      const A = lv === 1 ? [1, 2, 3] : lv === 2 ? [0, 1, 2, 3] : [-1, 0, 1, 2];
      const B = ['a', 'b', 'c'];
      const n = A.length;
      const show = (pairs: [number, string][]) => `$${setTex(pairs.map(([x, y]) => `(${tex(x)}, ${y})`))}$`;
      const randF = (): [number, string][] => A.map((x) => [x, r.pick(B)]);
      const f = randF();
      const i = r.int(0, n - 1);
      const j = (i + 1 + r.int(0, n - 2)) % n;
      const missing = (k: number) => f.filter((_, m) => m !== k);
      const double = (k: number): [number, string][] => {
        const out = [...f];
        out.splice(k + 1, 0, [A[k], B[(B.indexOf(f[k][1]) + 1) % 3]]);
        return out;
      };
      const outB = (k: number): [number, string][] => f.map((p, m) => (m === k ? [p[0], 'd'] : p));
      const outA: [number, string][] = [...f, [A[n - 1] + 1, r.pick(B)]];
      const sets = `$A = ${setTex(A)}$ ve $B = ${setTex(B)}$`;
      if (lv < 3) {
        const right = show(f);
        return mcq({
          text: `${sets} olmak üzere aşağıdakilerden hangisi $A$'dan $B$'ye bir fonksiyondur?`,
          right,
          wrong: others(right, [show(missing(i)), show(double(j)), show(outB(i)), show(outA), show(missing(j)), show(double(i))]),
          sol: [
            "Fonksiyonda $A$'nın her elemanı **tam bir kez** ilk bileşen olur.",
            "İkinci bileşenlerin hepsi $B$'de olmalıdır. Bir çıktının iki kez görünmesi serbesttir.",
            `Doğru seçenek: ${right}`,
            'Diğerlerinde ya bir eleman eksik, ya bir eleman iki kez, ya da kümede olmayan bir eleman var.',
          ],
        });
      }
      const bad = r.pick([missing(i), double(j), outB(i), outA]);
      const right = show(bad);
      const goods: string[] = [];
      for (let t = 0; t < 60 && goods.length < 4; t++) {
        const s = show(randF());
        if (!goods.includes(s)) goods.push(s);
      }
      return mcq({
        text: `${sets} olmak üzere aşağıdakilerden hangisi $A$'dan $B$'ye bir fonksiyon **değildir**?`,
        right,
        wrong: others(right, goods),
        sol: [
          "Her seçenekte $A$'nın elemanlarını ilk bileşenlerde ara: her biri tam bir kez olmalı.",
          'İkinci bileşenler $B$\'de olmalı. Aynı çıktının tekrar etmesi serbesttir.',
          `Kuralı bozan seçenek: ${right}`,
        ],
      });
    },
    // find an unknown coefficient from one value
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([2, 3, 4, 5, -2, -3]);
        const m = r.nz(-9, 9);
        const p = r.nz(-3, 4);
        const q = a * p + m;
        return numQ({
          text: `$f(x) = ${a}x + m$ ve $f(${p}) = ${q}$ olduğuna göre $m$ kaçtır?`,
          ans: m,
          wrong: [q + a * p, q - p, -m, q],
          positive: false,
          sol: [`$f(${p}) = ${a} \\cdot ${par(p)} + m = ${a * p} + m$`, `$${a * p} + m = ${q}$`, `$m = ${q} - ${par(a * p)} = ${m}$`],
        });
      }
      if (lv === 2) {
        const m = r.pick([2, 3, 4, 5, -2, -3]);
        const c = r.nz(-6, 6);
        const p = r.pick([1, 2, 3, -1, -2].filter((x) => x !== m));
        const q = m * p + c;
        const ans = m * m + c;
        return numQ({
          text: `$f(x) = mx ${c < 0 ? '-' : '+'} ${Math.abs(c)}$ ve $f(${p}) = ${q}$ olduğuna göre $f(m)$ kaçtır?`,
          ans,
          wrong: [m, m * p + c + m, 2 * m + c, m * m - c],
          positive: false,
          sol: [`$f(${p}) = ${p === 1 ? '' : p === -1 ? '-' : p}m ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${q}$`, `$m = ${m}$`, `$f(m) = f(${m}) = ${m} \\cdot ${par(m)} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${ans}$`],
        });
      }
      const a = r.pick([2, 3, -2, 4, -3]);
      const b = r.nz(-6, 6);
      const p = a + b;
      const q = 3 * a + b;
      const s = r.pick([0, 4, 5, -1, -2]);
      const ans = a * s + b;
      return numQ({
        text: `$f(x) = ax + b$ fonksiyonu için $f(1) = ${p}$ ve $f(3) = ${q}$ olduğuna göre $f(${s})$ kaçtır?`,
        ans,
        wrong: [p + q, q - p, ans + a, a * s, b + s],
        positive: false,
        sol: [`$a + b = ${p}$ ve $3a + b = ${q}$`, `Taraf tarafa çıkar: $2a = ${q - p}$, yani $a = ${a}$`, `$b = ${p} - ${par(a)} = ${b}$`, `$f(${s}) = ${a} \\cdot ${par(s)} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Tanım, değer ve görüntü kümesi
const gosterim: Lesson = {
  id: 'tyt-fonk-gosterim',
  goal: 'Tanım, değer ve görüntü kümesini ayırabilir, $f(2x - 1)$ türünden verilen bir fonksiyonda $f(a)$ ve $f(x)$ bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir sınıfta her öğrenciye sınav puanı verilir. Üç ayrı küme var:\n\n- puan alan öğrenciler,\n- olası puanlar: $0$'dan $100$'e,\n- gerçekten alınan puanlar.\n\nÜçüncü küme ikincinin içindedir ama genelde ondan küçüktür. Bu üç kümeye ayrı adlar veririz.`,
    },
    {
      k: 'explain',
      text: `$f: A \\to B$ fonksiyonunda $A$'ya **tanım kümesi**, $B$'ye **değer kümesi** denir.\n\nOk gelen elemanların kümesi **görüntü kümesidir**: $f(A)$. $f(a)$ değerine de $a$'nın **görüntüsü** denir. Görüntü kümesi her zaman $B$'nin alt kümesidir.`,
      viz: scheme(['−1', '0', '1', '2'], ['0', '1', '2', '3', '4'], [
        [0, 1],
        [1, 0],
        [2, 1],
        [3, 4],
      ]),
      rule: 'Tanım kümesi $A$, değer kümesi $B$, görüntü kümesi $f(A) = \\{f(x) : x \\in A\\}$ ve $f(A) \\subseteq B$.',
    },
    {
      k: 'quiz',
      text: `$A = \\{-1, 0, 1, 2\\}$ ve $f(x) = x^2$ olduğuna göre görüntü kümesi $f(A)$ hangisidir?`,
      options: ['$\\{-1, 0, 1, 4\\}$', '$\\{0, 1, 4\\}$', '$\\{1, 4\\}$', '$\\{0, 1, 2, 4\\}$', '$\\{-1, 0, 1, 2\\}$'],
      answer: 1,
      why: `$f(-1) = 1$, $f(0) = 0$, $f(1) = 1$, $f(2) = 4$. Kümede aynı eleman bir kez yazılır: $\\{0, 1, 4\\}$. Son seçenek tanım kümesidir; görüntü kümesi değil.`,
    },
    {
      k: 'explain',
      text: `$f(x)$ kuralında $x$ bir kutudur. Kutuya ne koyarsan her $x$ yerine **onun tamamını** parantez içinde yazarsın.\n\n$f(x) = x^2 - 2x$ ise:\n\n$$f(a + 1) = (a + 1)^2 - 2(a + 1) = a^2 - 1$$`,
      rule: '$f(\\square)$ hesaplanırken her $x$ yerine kutudaki ifade parantez içinde yazılır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `$f(x + 1)$ ile $f(x) + 1$ farklıdır. İlkinde girdi değişir, ikincisinde çıktıya $1$ eklenir.\n\n$f(x) = x^2$ için:\n\n- $f(x + 1) = x^2 + 2x + 1$\n- $f(x) + 1 = x^2 + 1$`,
    },
    {
      k: 'quiz',
      text: `$f(x) = x^2 - 3$ olduğuna göre $f(x - 1)$ hangisidir?`,
      options: ['$x^2 - 4$', '$x^2 - 2x - 2$', '$x^2 - 2x + 1$', '$x^2 + 2x - 2$', '$x^2 - 2x - 4$'],
      answer: 1,
      why: `$f(x - 1) = (x - 1)^2 - 3 = x^2 - 2x + 1 - 3 = x^2 - 2x - 2$. $x^2 - 4$, $f(x) - 1$ işlemidir. $x^2 - 2x + 1$ ise $-3$'ü unutur.`,
    },
    {
      k: 'example',
      text: `$f(2x - 1) = 6x + 1$ veriliyor. $f(5)$ kaçtır? $f(x)$ nedir?`,
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: -1, max: 4, value: 3 },
        view: (v) => ({ t: 'table', head: ['$x$', 'girdi: $2x - 1$', 'çıktı: $6x + 1$'], rows: [[`$${v}$`, `$${2 * v - 1}$`, `$${6 * v + 1}$`]] }),
        caption: (v) => `$f(${2 * v - 1}) = ${6 * v + 1}$. Girdi $5$ olunca $x = 3$ olur.`,
      },
      lines: [
        "$f$'nin girdisi $x$ değil, $2x - 1$'dir. Girdiyi $5$ yapan $x$'i bul: $2x - 1 = 5$, $x = 3$.",
        "Sağ tarafta $x = 3$ yaz: $f(5) = 6 \\cdot 3 + 1 = 19$.",
        "$f(x)$ için girdiye $t$ de: $2x - 1 = t$, yani $x = \\frac{t + 1}{2}$.",
        "Sağ tarafta yerine yaz: $f(t) = 6 \\cdot \\frac{t + 1}{2} + 1 = 3t + 4$.",
        "Harfin adı önemli değil: $f(x) = 3x + 4$.",
        "Denetle: $f(5) = 3 \\cdot 5 + 4 = 19$. İki yol aynı sonucu verdi.",
      ],
    },
    {
      k: 'input',
      text: `$f(3x + 2) = 6x - 1$ olduğuna göre $f(8)$ kaçtır?`,
      answer: 11,
      hints: ["$f$'nin girdisi $3x + 2$. Bu girdi ne zaman $8$ olur?", '$3x + 2 = 8$ ise $x = 2$. Sağ tarafta $x = 2$ yaz.'],
      solution: `$3x + 2 = 8$, $x = 2$. $f(8) = 6 \\cdot 2 - 1 = 11$. Yanıt: $11$`,
    },
    {
      k: 'explain',
      text: `$f, g: A \\to B$ olsun. Her $x \\in A$ için $f(x) = g(x)$ ise $f$ ile $g$ **eşit fonksiyonlardır**. ($\\in$ "elemanıdır" diye okunur.)\n\nKurallar farklı görünse de olur. $A = \\{0, 1\\}$ için $f(x) = x^2$ ile $g(x) = x$ eşittir.`,
      viz: { t: 'table', head: ['$x$', '$f(x) = x^2$', '$g(x) = x$'], rows: [['$0$', '$0$', '$0$'], ['$1$', '$1$', '$1$']] },
      rule: 'Tanım kümeleri aynı ve her $x$ için $f(x) = g(x)$ ise $f = g$ olur.',
    },
    {
      k: 'quiz',
      text: `$A = \\{-1, 0, 1\\}$ olmak üzere $f: A \\to \\mathbb{R}$, $f(x) = x^3$ veriliyor. Hangi $g$ fonksiyonu $f$'ye eşittir?`,
      options: ['$g(x) = x^2$', '$g(x) = |x|$', '$g(x) = 3x$', '$g(x) = x$', '$g(x) = x + 1$'],
      answer: 3,
      why: `$f(-1) = -1$, $f(0) = 0$, $f(1) = 1$. $g(x) = x$ aynı üç değeri verir. $x^2$ ve $|x|$, $-1$ için $1$ verir; $3x$, $1$ için $3$ verir.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1734',
      who: 'Leonhard Euler',
      text: `Euler, St. Petersburg'da çalışırken bir fonksiyonu $f(x)$ biçiminde yazdı: $f$ kuralın adı, $x$ girdidir.\n\nBu yazım "girdiyi değiştir, kural aynı kalsın" fikrini kısa yoldan söyler. $f(2x - 1)$ gibi ifadeler bu sayede yazılabilir.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `- Hesap tablosunda $B1$ hücresine $=2*A1+1$ yazarsın; $A$ sütunu tanım kümesi, $B$ sütunu görüntülerdir.\n- Fahrenhayt ile Celsius arasında $F = 1{,}8C + 32$ kuralı vardır. Tanım kümesi ölçülen sıcaklıklardır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Tanım kümesi girdiler, değer kümesi olası çıktılar, görüntü kümesi gerçek çıktılardır.\n- $f(\\square)$: her $x$ yerine kutudakini yaz.\n- $f(2x - 1)$ verilmişse girdiyi istenen sayıya eşitle.\n\nKarıştırma: $f(x + 1)$ girdiyi değiştirir; $f(x) + 1$ çıktıyı değiştirir.`,
    },
  ],
  gens: [
    // the image set: sum of its elements
    (r, lv) => {
      if (lv < 3) {
        const s0 = r.int(-1, 2);
        const s1 = s0 + r.int(1, 2);
        const A = lv === 1 ? [s0, s1, s1 + r.int(1, 3)] : [r.int(-3, -1), 0, r.int(1, 2), r.int(3, 4)];
        const a = r.pick([2, 3, -2, -1]);
        const b = r.int(-5, 5);
        const imgs = A.map((x) => a * x + b);
        const ans = imgs.reduce((s, y) => s + y, 0);
        const sumA = A.reduce((s, x) => s + x, 0);
        return numQ({
          text: `$A = ${setTex(A)}$ olmak üzere $f: A \\to \\mathbb{R}$, $f(x) = ${poly([a, b])}$ veriliyor. Görüntü kümesinin elemanlarının toplamı kaçtır?`,
          ans,
          wrong: [sumA, ans - b, a * sumA, ans + 2 * b, ans - imgs[0]],
          positive: false,
          sol: [...A.map((x, i) => `$f(${x}) = ${imgs[i]}$`).slice(0, 4), `Görüntü kümesi: $${setTex(imgs)}$`, `Toplam: $${ans}$`],
        });
      }
      const k = r.int(2, 3);
      const A = range(-k, k);
      const c = r.int(-4, 4);
      const imgs = A.map((x) => x * x + c);
      const set = [...new Set(imgs)].sort((u, v) => u - v);
      const ans = set.reduce((s, y) => s + y, 0);
      const all = imgs.reduce((s, y) => s + y, 0);
      return numQ({
        text: `$A = ${setTex(A)}$ olmak üzere $f: A \\to \\mathbb{R}$, $f(x) = ${poly([1, 0, c])}$ veriliyor. Görüntü kümesinin elemanlarının toplamı kaçtır?`,
        ans,
        wrong: [all, ans - c, ans + c, all - c],
        positive: false,
        hint: 'Aynı görüntü kümeye bir kez yazılır.',
        sol: [`$f(-x) = f(x)$ olduğundan $x$ ile $-x$ aynı görüntüyü verir.`, `Görüntüler: $${imgs.map((y) => tex(y)).join(', ')}$`, `Tekrarları at: $f(A) = ${setTex(set)}$`, `Toplam: $${ans}$`],
      });
    },
    // f(ax + b) is given: find f(k)
    (r, lv) => {
      const a = lv === 1 ? 1 : r.pick([2, 3, -2]);
      const b = r.nz(-5, 5);
      const x0 = r.int(-3, 4);
      const k = a * x0 + b;
      const inner = poly([a, b]);
      if (lv < 3) {
        const c = r.pick([2, 3, 4, -2, 5]);
        const d = r.int(-7, 7);
        const ans = c * x0 + d;
        return numQ({
          text: `$f(${inner}) = ${poly([c, d])}$ olduğuna göre $f(${k})$ kaçtır?`,
          ans,
          wrong: [c * k + d, c * (k - b) + d, c * x0 - d, ans + c],
          positive: false,
          sol: [`Girdiyi $${k}$ yapan $x$'i bul: $${inner} = ${k}$`, `$x = ${x0}$`, `Sağ tarafta $x = ${x0}$ yaz: $f(${k}) = ${c} \\cdot ${par(x0)} ${d < 0 ? '-' : '+'} ${Math.abs(d)} = ${ans}$`],
        });
      }
      const p = r.nz(-4, 4);
      const q = r.int(-6, 6);
      const ans = x0 * x0 + p * x0 + q;
      return numQ({
        text: `$f(${inner}) = ${poly([1, p, q])}$ olduğuna göre $f(${k})$ kaçtır?`,
        ans,
        wrong: [k * k + p * k + q, x0 * x0 - p * x0 + q, ans + 2 * x0, k + q],
        positive: false,
        sol: [`Girdiyi $${k}$ yapan $x$'i bul: $${inner} = ${k}$, yani $x = ${x0}$`, `Sağ tarafta $x = ${x0}$ yaz: $${par(x0)}^2 + ${par(p)} \\cdot ${par(x0)} + ${par(q)}$`, `$f(${k}) = ${ans}$`],
      });
    },
    // f(ax + b) = cx + d is given: find the rule f(x)
    (r, lv) => {
      const a = lv === 1 ? 1 : r.pick([2, 3]);
      const b = r.nz(-5, 5);
      const m = r.pick([2, 3, 4, -2, -3]);
      const n0 = r.int(-7, 7);
      const n = n0 + m * b === 0 ? n0 + 1 : n0;
      const c = m * a;
      const d = n + m * b;
      const inner = poly([a, b]);
      const right = `$${poly([m, n])}$`;
      const xt = a === 1 ? poly([1, -b], 't') : `\\frac{${poly([1, -b], 't')}}{${a}}`;
      const cands = [
        [c, d],
        [m, d],
        [m, n + 2 * m * b],
        [c, n],
        [m, -n],
        [m, d + b],
      ].map((cf) => `$${poly(cf)}$`);
      if (lv < 3)
        return mcq({
          text: `$f(${inner}) = ${poly([c, d])}$ olduğuna göre $f(x)$ hangisidir?`,
          right,
          wrong: others(right, cands),
          sol: [
            `Girdiye $t$ de: $${inner} = t$, yani $x = ${xt}$`,
            `Sağ tarafta $x$ yerine bunu yaz: $f(t) = ${c} \\cdot ${a === 1 ? `(${xt})` : xt} ${d < 0 ? '-' : '+'} ${Math.abs(d)}$`,
            `$${c} \\cdot ${a === 1 ? `(${xt})` : xt} = ${poly([m, -m * b], 't')}$, yani $f(t) = ${poly([m, n], 't')}$`,
            `Harfi değiştir: $f(x) = ${poly([m, n])}$`,
          ],
        });
      const s = r.int(1, 3);
      const right3 = `$${poly([m, m * s + n])}$`;
      const cands3 = [
        [m, n],
        [m, n + s],
        [m, m * s - n],
        [c, d + s],
        [m, n - m * s],
        [c, c * s + d],
      ].map((cf) => `$${poly(cf)}$`);
      return mcq({
        text: `$f(${inner}) = ${poly([c, d])}$ olduğuna göre $f(x + ${s})$ hangisidir?`,
        right: right3,
        wrong: others(right3, cands3),
        sol: [
          `Önce $f(x)$'i bul. Girdiye $t$ de: $x = \\frac{${poly([1, -b], 't')}}{${a}}$`,
          `$f(t) = ${m}(${poly([1, -b], 't')}) ${d < 0 ? '-' : '+'} ${Math.abs(d)} = ${poly([m, n], 't')}$`,
          `Şimdi girdiye $x + ${s}$ yaz: $f(x + ${s}) = ${m}(x + ${s}) ${n < 0 ? '-' : '+'} ${Math.abs(n)}$`,
          `$f(x + ${s}) = ${poly([m, m * s + n])}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Fonksiyon grafiği okuma
const grafik: Lesson = {
  id: 'tyt-fonk-grafik',
  goal: 'Bir fonksiyonun grafiğinden $f(a)$ değerini, $f(x) = k$ denkleminin çözümlerini, eksenleri kestiği noktaları ve işaretini okuyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir günün sıcaklığını saat saat tabloya yazmak uzun sürer. Grafik aynı bilgiyi tek bakışta verir: "En sıcak saat hangisi? Sıcaklık ne zaman sıfırın altına düştü?"\n\nSınavda da fonksiyon çoğu zaman bir grafik olarak verilir. Bu derste grafikten bilgi okumayı öğreneceksin.`,
      viz: { t: 'chart', kind: 'line', unit: '°C', data: [{ label: '06', value: -2 }, { label: '09', value: 1 }, { label: '12', value: 6 }, { label: '15', value: 7 }, { label: '18', value: 3 }, { label: '21', value: -1 }] },
    },
    {
      k: 'explain',
      text: `$f$'nin **grafiği**, tüm $(x, f(x))$ noktalarının oluşturduğu çizgidir.\n\n$f(a)$'yı okumak için $x = a$ noktasından dikey çık. Grafiğe değdiğin noktanın yüksekliği $f(a)$'dır. Sürgüyle dene.`,
      viz: {
        t: 'dyn',
        param: { label: '$a$', min: -5, max: 5, value: 1 },
        view: (v) => gPlot({ vlines: [v], pts: [{ x: v, y: gf(v), label: `(${tr(v)}, ${tr(gf(v))})`, tone: 'warn' }] }),
        caption: (v) => `$f(${v}) = ${gf(v)}$`,
      },
      rule: '$(a, b)$ noktası $f$\'nin grafiğindeyse $f(a) = b$ olur.',
    },
    {
      k: 'quiz',
      text: `Grafiği verilen $f$ fonksiyonu için $f(-2) + f(1)$ kaçtır?`,
      viz: gPlot(),
      options: ['$-3$', '$3$', '$1$', '$0$', '$2$'],
      answer: 2,
      why: `$x = -2$'de grafik $y = -1$ yüksekliğinde: $f(-2) = -1$. $x = 1$'de $y = 2$: $f(1) = 2$. Toplam $1$. $3$ yanıtı $-1$'in eksisini kaçırır.`,
    },
    {
      k: 'explain',
      text: `$f(x) = k$ denklemi "çıktısı $k$ olan girdiler hangileri?" diye sorar. $y = k$ yatay doğrusunu çiz. Grafiği kestiği her noktanın $x$ değeri bir çözümdür.\n\n$f(x) = 1$ için üç çözüm var: $x = -4{,}5$, $x = 0$ ve $x = 2$.`,
      viz: gPlot({
        hlines: [1],
        pts: [
          { x: -4.5, y: 1, tone: 'warn' },
          { x: 0, y: 1, tone: 'warn' },
          { x: 2, y: 1, tone: 'warn' },
        ],
      }),
      rule: '$f(x) = k$ denkleminin çözümleri, $y = k$ doğrusunun grafiği kestiği noktaların $x$ değerleridir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `İki soru birbirine benzer ama yönleri terstir:\n\n- $f(1)$ soruluyorsa $x = 1$'den **dikey** çıkarsın: $f(1) = 2$.\n- $f(x) = 1$ soruluyorsa $y = 1$'den **yatay** gidersin: üç çözüm bulursun.\n\nBirinde $x$ verilir, ötekinde $y$.`,
    },
    {
      k: 'quiz',
      text: `Aynı grafiğe göre $f(x) = 2$ denkleminin çözümlerinin toplamı kaçtır?`,
      viz: gPlot({ hlines: [2] }),
      options: ['$1$', '$-5$', '$2$', '$-4$', '$-3$'],
      answer: 3,
      why: `$y = 2$ doğrusu grafiğe $x = -5$ ve $x = 1$'de değer. Toplam $-5 + 1 = -4$. $2$ yanıtı $f(2)$'yi okur; $1$ ve $-5$ ise çözümlerden yalnız birini alır.`,
    },
    {
      k: 'explain',
      text: `Grafik $y$ eksenini $x = 0$'da keser: kesim noktası $(0, f(0)) = (0, 1)$.\n\n$x$ eksenini kestiği yerlerde $y = 0$, yani $f(x) = 0$ olur. Bu $x$ değerlerine $f$'nin **sıfırları** (kökleri) denir. Burada $-4$, $-1$ ve $3$.`,
      viz: gPlot({
        pts: [
          { x: -4, y: 0, label: '−4', tone: 'ok' },
          { x: -1, y: 0, label: '−1', tone: 'ok' },
          { x: 3, y: 0, label: '3', tone: 'ok' },
          { x: 0, y: 1, label: '(0, 1)', tone: 'info' },
        ],
      }),
      rule: '$y$ eksenini kestiği nokta $(0, f(0))$; $x$ eksenini kestiği noktalar $f(x) = 0$ denkleminin çözümleridir.',
    },
    {
      k: 'explain',
      text: `Grafik $x$ ekseninin **üstündeyse** çıktı pozitiftir: $f(x) > 0$. **Altındaysa** negatiftir: $f(x) < 0$.\n\nBoyalı parçalarda $f(x) > 0$: $[-5, -4)$ ve $(-1, 3)$. Sıfırlarda $f(x) = 0$ olduğundan uçlar açıktır.`,
      viz: gPlot({ area: { f: (x) => Math.max(gf(x), 0), from: -5, to: 5, tone: 'ok' } }),
      rule: 'Grafik $x$ ekseninin üstündeyse $f(x) > 0$, altındaysa $f(x) < 0$, üzerindeyse $f(x) = 0$.',
    },
    {
      k: 'example',
      text: `Aynı grafiğe göre $f(x) \\leq 0$ eşitsizliğini sağlayan tam sayıların toplamı kaçtır?`,
      viz: gPlot(),
      lines: [
        '$f(x) \\leq 0$: grafik $x$ ekseninin altında ya da üzerinde.',
        'Grafik $-4$ ile $-1$ arasında ve $3$ ile $5$ arasında aşağıda.',
        'Sıfırlar da dahil: $[-4, -1]$ ve $[3, 5]$.',
        'Tam sayılar: $-4, -3, -2, -1, 3, 4, 5$.',
        'Toplam: $-10 + 12 = 2$.',
      ],
    },
    {
      k: 'input',
      text: `Aynı grafiğe göre $f(x) > 0$ eşitsizliğini sağlayan kaç tam sayı vardır?`,
      viz: gPlot(),
      answer: 4,
      hints: ['Grafiğin $x$ ekseninin üstünde kaldığı aralıkları bul.', '$[-5, -4)$ ve $(-1, 3)$. $f(x) = 0$ olan sayıları alma.'],
      solution: `$f(x) > 0$ olan aralıklar $[-5, -4)$ ve $(-1, 3)$. Tam sayılar: $-5, 0, 1, 2$. Yanıt: $4$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1350 dolayı',
      who: 'Nicole Oresme',
      text: `Paris'te Oresme, değişen bir büyüklüğü çizerek gösterdi: yatayda zaman, dikeyde hız. Böylece bir değişimin bütünü tek bir şekilde görüldü.\n\nKoordinat sistemi henüz yoktu. Ama "bir büyüklüğü başka bir büyüklüğe göre çiz" fikri grafiğin ilk biçimidir.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `- Hastanedeki EKG ekranı, kalbin elektriğini zamana göre çizen bir grafiktir.\n- Hava durumu uygulaması sıcaklığı saatlere göre gösterir; sıfırın altı buzlanma uyarısıdır.\n- Borsa grafiğinde fiyatın hangi günlerde belli bir değeri aştığı yatay bir çizgiyle okunur.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $f(a)$: $x = a$'dan dikey çık, yüksekliği oku.\n- $f(x) = k$: $y = k$ yatay doğrusunun kestiği noktaların $x$ değerleri.\n- Sıfırlar $x$ eksenindedir; $y$ ekseni $(0, f(0))$'da kesilir.\n- Üstte $f(x) > 0$, altta $f(x) < 0$.\n\nKarıştırma: $f(2)$ bir sayıdır; $f(x) = 2$ ise $x$'leri sorar.`,
    },
  ],
  gens: [
    // read values from a graph
    (r, lv) => {
      const ys = walk(r);
      const f = (x: number) => ys[x + 5];
      const a = r.int(-5, 5);
      if (lv === 1)
        return numQ({
          text: `Grafiği verilen $f$ fonksiyonu için $f(${a})$ kaçtır?`,
          viz: walkPlot(ys),
          ans: f(a),
          wrong: [-f(a), a, a === 5 ? f(4) : f(a + 1), a === -5 ? f(-4) : f(a - 1), f(-a)],
          positive: false,
          sol: [`$x = ${a}$ noktasından dikey çık.`, `Grafiğe değdiğin noktanın yüksekliği: $${f(a)}$. Yanıt: $f(${a}) = ${f(a)}$`],
        });
      if (lv === 2) {
        const b = r.pick(range(-5, 5).filter((x) => x !== a));
        const c = r.pick(range(-5, 5).filter((x) => x !== a && x !== b));
        const ans = f(a) + f(b) - f(c);
        return numQ({
          text: `Grafiği verilen $f$ fonksiyonu için $f(${a}) + f(${b}) - f(${c})$ kaçtır?`,
          viz: walkPlot(ys),
          ans,
          wrong: [f(a) + f(b) + f(c), ans + 2 * f(c) - 2, a + b - c, -ans, f(a) - f(b) - f(c)],
          positive: false,
          sol: [`$f(${a}) = ${f(a)}$, $f(${b}) = ${f(b)}$, $f(${c}) = ${f(c)}$`, `$${f(a)} + ${par(f(b))} - ${par(f(c))} = ${ans}$`],
        });
      }
      const fa = f(a);
      const ans = f(fa);
      return numQ({
        text: `Grafiği verilen $f$ fonksiyonu için $f(f(${a}))$ kaçtır?`,
        viz: walkPlot(ys),
        ans,
        wrong: [fa, fa * fa, f(-fa), -ans, f(a + (a < 5 ? 1 : -1))],
        positive: false,
        hint: 'İçten dışa çalış: önce $f(' + a + ')$.',
        sol: [`Önce içteki: $f(${a}) = ${fa}$`, `Çıkan sayıyı yeniden girdi yap: $f(${fa})$`, `$x = ${fa}$${ek(fa, 'de')} grafiğin yüksekliği $${ans}$. Yanıt: $${ans}$`],
      });
    },
    // the solutions of f(x) = k
    (r, lv) => {
      const ys = walk(r);
      const vals = [...new Set(ys)].filter((v) => ys.filter((u) => u === v).length >= (lv === 1 ? 1 : 2));
      const k = r.pick(vals.length ? vals : ys);
      const sols = range(-5, 5).filter((x) => ys[x + 5] === k);
      const corners = ys.filter((_, i) => i > 0 && i < 10 && (ys[i] - ys[i - 1]) * (ys[i + 1] - ys[i]) < 0).length;
      if (lv < 3)
        return numQ({
          text: `Grafiği verilen $f$ fonksiyonu için $f(x) = ${k}$ denkleminin kaç farklı gerçek çözümü vardır?`,
          viz: walkPlot(ys, { hlines: [k] }),
          ans: sols.length,
          wrong: [sols.length + 1, sols.length - 1, corners, sols.length + 2],
          sol: [`$y = ${k}$ yatay doğrusunu çiz.`, `Grafiği kestiği noktalar: $x = ${sols.join(', \\; x = ')}$`, `Çözüm sayısı: $${sols.length}$`],
        });
      const ans = sols.reduce((s, x) => s + x, 0);
      return numQ({
        text: `Grafiği verilen $f$ fonksiyonu için $f(x) = ${k}$ denkleminin çözümlerinin toplamı kaçtır?`,
        viz: walkPlot(ys),
        ans,
        wrong: [sols.length, k, -ans, ans - sols[sols.length - 1], ans - sols[0], k * sols.length],
        positive: false,
        sol: [`$y = ${k}$ yatay doğrusunu çiz.`, `Kestiği noktaların $x$ değerleri: $${sols.join(', \\; ')}$`, `Toplam: $${ans}$`],
      });
    },
    // the sign of f: count whole numbers
    (r, lv) => {
      const ys = walk(r);
      const xs = range(-5, 5);
      const f = (x: number) => ys[x + 5];
      if (lv < 3) {
        const pos = r.bool();
        const strict = lv === 1;
        const ok = (x: number) => (pos ? (strict ? f(x) > 0 : f(x) >= 0) : strict ? f(x) < 0 : f(x) <= 0);
        const sym = pos ? (strict ? '>' : '\\geq') : strict ? '<' : '\\leq';
        const good = xs.filter(ok);
        const zeros = xs.filter((x) => f(x) === 0).length;
        return numQ({
          text: `Grafiği $[-5, 5]$ aralığında verilen $f$ fonksiyonu için $f(x) ${sym} 0$ eşitsizliğini sağlayan kaç tam sayı vardır?`,
          viz: walkPlot(ys),
          ans: good.length,
          wrong: [strict ? good.length + zeros : good.length - zeros, 11 - good.length, good.length + 1, good.length - 1],
          sol: [
            `Grafiğin $x$ ekseninin ${pos ? 'üstünde' : 'altında'} kaldığı yerlere bak${strict ? '; $f(x) = 0$ olan noktalar dahil değil' : '; $f(x) = 0$ olan noktalar da dahil'}.`,
            good.length ? `Sağlayan tam sayılar: $${good.join(', \\; ')}$` : 'Sağlayan tam sayı yok.',
            `Sayısı: $${good.length}$`,
          ],
        });
      }
      const good = xs.filter((x) => x * f(x) < 0);
      const pos = xs.filter((x) => f(x) < 0);
      return numQ({
        text: `Grafiği $[-5, 5]$ aralığında verilen $f$ fonksiyonu için $x \\cdot f(x) < 0$ eşitsizliğini sağlayan kaç tam sayı vardır?`,
        viz: walkPlot(ys),
        ans: good.length,
        wrong: [pos.length, xs.filter((x) => x * f(x) > 0).length, good.length + 1, good.length - 1],
        sol: [
          'Çarpım negatifse $x$ ile $f(x)$ ters işaretlidir.',
          '$x > 0$ iken grafik eksenin altında, $x < 0$ iken üstünde olmalı. $x = 0$ ve sıfırlar çarpımı $0$ yapar.',
          good.length ? `Sağlayan tam sayılar: $${good.join(', \\; ')}$` : 'Sağlayan tam sayı yok.',
          `Sayısı: $${good.length}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Birebir, örten, sabit, birim, doğrusal
const KINDS = ['Birebir ve örten', 'Birebir ve içine', 'Birebir değil, örten', 'Birebir değil, içine', 'Fonksiyon değil'];

const turleri: Lesson = {
  id: 'tyt-fonk-turleri',
  goal: 'Bir fonksiyonun birebir, örten ya da içine olduğunu söyleyebilir; sabit, birim ve doğrusal fonksiyonu tanır, fonksiyonlarla dört işlem yapabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Sinemada her seyirciye bir koltuk verilir; bu bir fonksiyondur.\n\nAma iki soru daha önemlidir: İki seyirciye aynı koltuk verildi mi? Boş koltuk kaldı mı? Bu iki soru fonksiyonları türlere ayırır.`,
      viz: scheme(['Ali', 'Ece', 'Can'], ['1', '2', '3', '4'], [
        [0, 0],
        [1, 1],
        [2, 3],
      ], ['Seyirci', 'Koltuk']),
    },
    {
      k: 'explain',
      text: `Farklı girdiler hep farklı çıktılara gidiyorsa $f$ **birebirdir**:\n\n$$x_1 \\neq x_2 \\Rightarrow f(x_1) \\neq f(x_2)$$\n\n($\\Rightarrow$ "ise" diye okunur.) Şemada $B$'nin hiçbir elemanına iki ok gelmez. Sinemada her koltukta en çok bir kişi oturur.`,
      viz: scheme(['1', '2', '3'], ['a', 'b', 'c', 'd'], [
        [0, 1],
        [1, 0],
        [2, 3],
      ]),
      rule: 'Birebir: farklı girdilerin çıktıları da farklıdır. $B$\'nin hiçbir elemanına iki ok gelmez.',
    },
    {
      k: 'explain',
      text: `Değer kümesinde boşta eleman kalmıyorsa, yani $f(A) = B$ ise $f$ **örtendir**. Boşta eleman varsa $f$ **içinedir**.\n\nŞemadaki fonksiyon örtendir: $a$ ve $b$'ye ok geliyor. Ama birebir değildir: $b$'ye iki ok geliyor.`,
      viz: scheme(['1', '2', '3'], ['a', 'b'], [
        [0, 0],
        [1, 1],
        [2, 1],
      ]),
      rule: 'Örten: $f(A) = B$, boşta eleman yok. İçine: $f(A) \\neq B$, $B$\'de boşta eleman var.',
    },
    {
      k: 'quiz',
      text: `Şemadaki $f: A \\to B$ fonksiyonu için hangisi doğrudur?`,
      viz: scheme(['1', '2', '3'], ['a', 'b', 'c', 'd'], [
        [0, 0],
        [1, 2],
        [2, 0],
      ]),
      options: KINDS,
      answer: 3,
      why: `$a$'ya iki ok geliyor: $f(1) = f(3)$, birebir değil. $b$ ve $d$ boşta: örten değil, içine. Şema bir fonksiyondur, çünkü $A$'nın her elemanından tam bir ok çıkıyor.`,
    },
    {
      k: 'explain',
      text: `Grafikte birebirlik **yatay doğru testiyle** anlaşılır. Bir yatay doğru grafiği iki noktada keserse, iki farklı girdi aynı çıktıyı verir.\n\n$f(x) = x^2$ birebir değildir: $y = 4$ doğrusu grafiği $x = -2$ ve $x = 2$'de keser.`,
      viz: {
        t: 'dyn',
        param: { label: '$k$', min: -1, max: 4, value: 4 },
        view: (v) => ({
          t: 'plot',
          x: [-3, 3],
          y: [-2, 6],
          tick: 1,
          fns: [{ f: (x) => x * x, label: 'y = x²' }],
          hlines: [v],
          pts: v > 0 ? [{ x: -Math.sqrt(v), y: v, tone: 'err' }, { x: Math.sqrt(v), y: v, tone: 'err' }] : v === 0 ? [{ x: 0, y: 0, tone: 'warn' }] : [],
        }),
        caption: (v) => (v > 0 ? `$y = ${v}$ doğrusu grafiği iki noktada kesiyor. Birebir değil.` : v === 0 ? '$y = 0$ doğrusu bir noktada değiyor.' : `$y = ${v}$ doğrusu grafiği kesmiyor.`),
      },
      rule: 'Yatay doğru testi: her yatay doğru grafiği en çok bir noktada kesiyorsa fonksiyon birebirdir.',
    },
    {
      k: 'explain',
      text: `Üç özel fonksiyon:\n\n- **Sabit**: $f(x) = c$. Her girdi aynı çıktıyı verir.\n- **Birim**: $I(x) = x$. Girdiyi değiştirmez.\n- **Doğrusal**: $f(x) = ax + b$. Grafiği bir doğrudur.\n\n$f(x) = (a - 2)x + 5$ sabit ise $x$'li terim yok olmalı: $a = 2$.`,
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-3, 4],
        tick: 1,
        fns: [
          { f: () => 2, label: 'sabit: y = 2' },
          { f: (x) => x, label: 'birim: y = x' },
          { f: (x) => 2 * x - 1, label: 'doğrusal: y = 2x − 1' },
        ],
      },
      rule: 'Sabit $f(x) = c$, birim $I(x) = x$, doğrusal $f(x) = ax + b$. Sabit fonksiyonda $x$\'li terimlerin katsayıları $0$ olur.',
    },
    {
      k: 'quiz',
      text: `$f(x) = (a - 2)x^2 + (b + 1)x + 4$ sabit fonksiyon olduğuna göre $a + b$ kaçtır?`,
      options: ['$3$', '$1$', '$-1$', '$5$', '$-3$'],
      answer: 1,
      why: `Sabit fonksiyonda $x^2$ ve $x$ terimleri yok olmalı: $a - 2 = 0$, $b + 1 = 0$. Yani $a = 2$, $b = -1$, $a + b = 1$. $3$ yanıtı $b = 1$ alır; işaret hatasıdır.`,
    },
    {
      k: 'example',
      text: `$f$ doğrusal bir fonksiyondur. $f(1) = 5$ ve $f(3) = 11$ olduğuna göre $f(10)$ kaçtır?`,
      lines: [
        'Doğrusal: $f(x) = ax + b$.',
        '$x$, $1$\'den $3$\'e $2$ arttı; çıktı $5$\'ten $11$\'e $6$ arttı.',
        '$x$ her $1$ artınca çıktı $3$ artar: $a = 3$.',
        '$f(1) = 3 + b = 5$, yani $b = 2$.',
        '$f(x) = 3x + 2$, $f(10) = 32$.',
      ],
    },
    {
      k: 'explain',
      text: `İki fonksiyon aynı girdiyle çalıştırılır, çıktılar toplanır ya da çarpılır:\n\n$$(f + g)(x) = f(x) + g(x)$$\n\nÇıkarma, çarpma ve bölme de böyledir. Bölmede $g(x) \\neq 0$ olmalı; sıfıra bölme yoktur.`,
      viz: { t: 'table', head: ['$x$', '$f(x) = x + 1$', '$g(x) = x - 1$', '$(f \\cdot g)(x)$'], rows: [['$0$', '$1$', '$-1$', '$-1$'], ['$2$', '$3$', '$1$', '$3$'], ['$3$', '$4$', '$2$', '$8$']] },
      rule: '$(f \\pm g)(x) = f(x) \\pm g(x)$, $(f \\cdot g)(x) = f(x) \\cdot g(x)$, $\\left(\\frac{f}{g}\\right)(x) = \\frac{f(x)}{g(x)}$, $g(x) \\neq 0$.',
    },
    {
      k: 'input',
      text: `$f(x) = x^2 - 1$ ve $g(x) = x + 1$ olduğuna göre $\\left(\\frac{f}{g}\\right)(3)$ kaçtır?`,
      answer: 2,
      hints: ['Önce $f(3)$ ve $g(3)$ değerlerini ayrı ayrı hesapla.', '$f(3) = 8$, $g(3) = 4$.'],
      solution: `$\\left(\\frac{f}{g}\\right)(3) = \\frac{f(3)}{g(3)} = \\frac{8}{4} = 2$. Yanıt: $2$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1837',
      who: 'Peter Gustav Lejeune Dirichlet',
      text: `Dirichlet, fonksiyonu bir formül olarak değil, bir eşleme olarak tanımladı. Bu bakış, şemalarla düşünmeyi mümkün kıldı.\n\n"Birebir" ve "örten" gibi adlar daha sonra, 20. yüzyılda kümeler kuramı yayıldıkça yerleşti.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `- T.C. kimlik numarası birebirdir: iki kişiye aynı numara verilmez.\n- Bir şifreleme yöntemi birebir olmalıdır; yoksa iki farklı mesaj aynı şifreye döner ve çözülemez.\n- Taksimetre ücreti yolun doğrusal fonksiyonudur: açılış ücreti artı kilometre başına sabit ücret.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Birebir: bir çıktıya en çok bir ok (yatay doğru testi).\n- Örten: boşta eleman yok; içine: boşta eleman var.\n- Sabit $c$, birim $x$, doğrusal $ax + b$.\n- $(f + g)(x) = f(x) + g(x)$; bölmede $g(x) \\neq 0$.\n\nKarıştırma: Fonksiyon olmak $A$'ya bakar; birebir ve örten olmak $B$'ye bakar.`,
    },
  ],
  gens: [
    // classify an arrow diagram
    (r, lv) => {
      const kind = lv === 3 && r.bool(0.3) ? 4 : r.int(0, 3);
      const n = lv === 1 ? 3 : 4;
      const A = range(1, n).map(String);
      let m = kind === 0 || kind === 3 ? n : kind === 1 ? n + 1 : n - 1;
      if (kind === 4) m = r.int(n - 1, n + 1);
      const B = 'abcde'.slice(0, m).split('');
      let img: number[];
      if (kind === 0) img = r.shuffle(range(0, m - 1));
      else if (kind === 1) img = r.shuffle(range(0, m - 1)).slice(0, n);
      else if (kind === 2) img = r.shuffle([...range(0, m - 1), r.int(0, m - 1)]);
      else if (kind === 3) {
        const used = r.shuffle(range(0, m - 1)).slice(0, n - 1);
        img = r.shuffle([...used, r.pick(used)]);
      } else img = A.map(() => r.int(0, m - 1));
      let arrows: [number, number][] = img.map((j, i) => [i, j]);
      if (kind === 4) {
        const i = r.int(0, n - 1);
        arrows = r.bool() ? arrows.filter(([a]) => a !== i) : [...arrows, [i, (img[i] + 1) % m]];
      }
      const right = KINDS[kind];
      const hit = new Set(img);
      return mcq({
        text: `$A = ${setTex(A.map(Number))}$, $B = ${setTex(B)}$ ve $f = ${setTex(arrows.map(([i, j]) => `(${A[i]}, ${B[j]})`))}$ eşlemesinin şeması verilmiştir. Hangisi doğrudur?`,
        viz: scheme(A, B, arrows),
        right,
        wrong: KINDS.filter((k) => k !== right),
        sol:
          kind === 4
            ? ["Önce fonksiyon mu diye bak: $A$'nın her elemanından tam bir ok çıkmalı.", "Bir elemandan ya hiç ok çıkmıyor ya da iki ok çıkıyor. Bu eşleme fonksiyon değildir."]
            : [
                "$A$'nın her elemanından tam bir ok çıkıyor: fonksiyondur.",
                kind < 2 ? "$B$'nin hiçbir elemanına iki ok gelmiyor: birebir." : "$B$'nin bir elemanına iki ok geliyor: birebir değil.",
                hit.size === m ? "$B$'de boşta eleman yok: örten." : `$B$'de ${m - hit.size} eleman boşta: içine.`,
                `Yanıt: ${right}`,
              ],
      });
    },
    // linear and constant functions
    (r, lv) => {
      if (lv < 3) {
        const a = r.pick([2, 3, 4, -2, -3, 5]);
        const b = r.int(-6, 6);
        const p = r.int(-2, 2);
        const s = p + (lv === 1 ? 1 : r.pick([2, 3, -2]));
        const k = r.pick([5, 6, 10, -4].filter((x) => x !== p && x !== s));
        const fp = a * p + b;
        const fs = a * s + b;
        const ans = a * k + b;
        return numQ({
          text: `$f$ doğrusal bir fonksiyondur. $f(${p}) = ${fp}$ ve $f(${s}) = ${fs}$ olduğuna göre $f(${k})$ kaçtır?`,
          ans,
          wrong: [fp + fs, (fs - fp) * k, ans - b + fp, ans + a, ans - a],
          positive: false,
          sol: [
            `Doğrusal: $f(x) = ax + b$.`,
            `$x$, $${p}$${ek(p, 'den')} $${s}$${ek(s, 'e')} $${s - p}$ değişti; çıktı $${fs - fp}$ değişti. $a = ${s - p === 1 ? '' : `\\frac{${fs - fp}}{${s - p}} = `}${a}$`,
            `$f(${p}) = ${a} \\cdot ${par(p)} + b = ${fp}$, yani $b = ${b}$`,
            `$f(${k}) = ${a} \\cdot ${par(k)} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${ans}$`,
          ],
        });
      }
      const m = r.nz(-4, 4);
      const n = r.nz(-4, 4);
      const p = r.pick([2, 3, -1, -2]);
      const q = r.pick([1, -1, 2, -3]);
      const a = m;
      const b = -n;
      const ans = p * a + q * b;
      const k = r.int(2, 9);
      return numQ({
        text: `$f(x) = ${m >= 0 ? `(a - ${m})` : `(a + ${-m})`}x^2 + ${n >= 0 ? `(b + ${n})` : `(b - ${-n})`}x ${p < 0 ? '-' : '+'} ${poly([Math.abs(p), 0], 'a')} ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}b$ sabit fonksiyon olduğuna göre $f(${k})$ kaçtır?`,
        ans,
        wrong: [p * a - q * b, -p * a + q * b, p * a, q * b, ans + k],
        positive: false,
        sol: [
          'Sabit fonksiyonda $x^2$ ve $x$ terimlerinin katsayıları $0$ olur.',
          `$a ${m >= 0 ? '-' : '+'} ${Math.abs(m)} = 0 \\Rightarrow a = ${a}$; $b ${n >= 0 ? '+' : '-'} ${Math.abs(n)} = 0 \\Rightarrow b = ${b}$`,
          `$f(x) = ${p} \\cdot ${par(a)} ${q < 0 ? '-' : '+'} ${Math.abs(q)} \\cdot ${par(b)} = ${ans}$`,
          `Sabit fonksiyon her girdi için aynı sonucu verir: $f(${k}) = ${ans}$`,
        ],
      });
    },
    // the four operations
    (r, lv) => {
      const a = r.pick([2, 3, -2, -1]);
      const b = r.int(-5, 5);
      const c = r.int(-4, 4);
      const f = (x: number) => a * x + b;
      const g = (x: number) => x * x + c;
      const k = r.int(-3, 3);
      const fx = `${poly([a, b])}`;
      const gx = `${poly([1, 0, c])}`;
      if (lv === 1) {
        const plus = r.bool();
        const ans = plus ? f(k) + g(k) : f(k) - g(k);
        return numQ({
          text: `$f(x) = ${fx}$ ve $g(x) = ${gx}$ olduğuna göre $(f ${plus ? '+' : '-'} g)(${k})$ kaçtır?`,
          ans,
          wrong: [plus ? f(k) - g(k) : f(k) + g(k), f(k) * g(k), f(k), g(k) - f(k)],
          positive: false,
          sol: [`$f(${k}) = ${f(k)}$, $g(${k}) = ${g(k)}$`, `$(f ${plus ? '+' : '-'} g)(${k}) = ${f(k)} ${plus ? '+' : '-'} ${par(g(k))} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const u = r.pick([2, 3]);
        const ans = u * f(k) * g(k);
        return numQ({
          text: `$f(x) = ${fx}$ ve $g(x) = ${gx}$ olduğuna göre $(${u}f \\cdot g)(${k})$ kaçtır?`,
          ans,
          wrong: [f(k) * g(k), u * f(k) + g(k), u * (f(k) + g(k)), u * u * f(k) * g(k), -ans],
          positive: false,
          sol: [`$f(${k}) = ${f(k)}$, $g(${k}) = ${g(k)}$`, `$(${u}f \\cdot g)(${k}) = ${u} \\cdot ${par(f(k))} \\cdot ${par(g(k))} = ${ans}$`],
        });
      }
      const u0 = r.nz(-4, 4);
      const v0 = r.int(-4, 4);
      const F = (x: number) => (x - u0) * (x - v0);
      const G = (x: number) => x - u0;
      const k1 = r.pick(range(-3, 5).filter((x) => x !== u0));
      const k2 = r.int(-2, 2);
      const ans = F(k1) / G(k1) + F(k2) * G(k2);
      return numQ({
        text: `$f(x) = ${poly([1, -u0 - v0, u0 * v0])}$ ve $g(x) = ${poly([1, -u0])}$ olduğuna göre $\\left(\\frac{f}{g}\\right)(${k1}) + (f \\cdot g)(${k2})$ kaçtır?`,
        ans,
        wrong: [F(k1) * G(k1) + F(k2) / (G(k2) || 1), F(k1) / G(k1) - F(k2) * G(k2), F(k1) + F(k2) * G(k2), k1 - v0, ans + G(k2)],
        positive: false,
        sol: [
          `$f(${k1}) = ${F(k1)}$, $g(${k1}) = ${G(k1)}$; $\\left(\\frac{f}{g}\\right)(${k1}) = ${F(k1) / G(k1)}$`,
          `$f(${k2}) = ${F(k2)}$, $g(${k2}) = ${G(k2)}$; $(f \\cdot g)(${k2}) = ${F(k2) * G(k2)}$`,
          `Toplam: $${F(k1) / G(k1)} + ${par(F(k2) * G(k2))} = ${ans}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Bileşke fonksiyon
const bileske: Lesson = {
  id: 'tyt-bileske',
  goal: 'İki fonksiyonun bileşkesini sayıda ve kuralda hesaplayabilir, bileşkesi verilen bir fonksiyonu bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `İki makine art arda bağlı. Birincisi sayıyı $2$ ile çarpar, ikincisi $3$ ekler. $2$ girersen önce $4$, sonra $7$ çıkar.\n\nMakinelerin yerini değiştir: $2$ önce $5$ olur, sonra $10$. Sıra değişince sonuç değişti. Art arda çalışan fonksiyonlara bu derste ad vereceğiz.`,
      viz: { t: 'formula', tex: '2 \\xrightarrow{\\;\\cdot 2\\;} 4 \\xrightarrow{\\;+3\\;} 7 \\qquad 2 \\xrightarrow{\\;+3\\;} 5 \\xrightarrow{\\;\\cdot 2\\;} 10' },
    },
    {
      k: 'explain',
      text: `Önce $g$, sonra $f$ çalışsın. Bu yeni fonksiyona **$f$ bileşke $g$** denir:\n\n$$(f \\circ g)(x) = f(g(x))$$\n\nİçteki önce hesaplanır: $g(x)$'in çıktısı $f$'nin girdisi olur. Sağdaki fonksiyon önce çalışır.`,
      viz: { t: 'table', head: ['$x$', '$g(x) = x^2$', '$f(g(x)) = 2g(x) + 1$'], rows: [['$1$', '$1$', '$3$'], ['$2$', '$4$', '$9$'], ['$3$', '$9$', '$19$']] },
      rule: '$(f \\circ g)(x) = f(g(x))$: önce $g$, sonra $f$ uygulanır.',
    },
    {
      k: 'quiz',
      text: `$f(x) = 2x + 1$ ve $g(x) = x^2$ olduğuna göre $(f \\circ g)(3)$ kaçtır?`,
      options: ['$49$', '$19$', '$13$', '$10$', '$7$'],
      answer: 1,
      why: `Önce $g(3) = 9$, sonra $f(9) = 19$. $49$ yanıtı sırayı ters çevirir: $g(f(3)) = g(7) = 49$. $13$ ise $f(3) + g(3)$ toplamıdır.`,
    },
    {
      k: 'explain',
      text: `Kuralı bulmak için $f$'deki her $x$ yerine $g(x)$'i yaz. $f(x) = 2x + 1$, $g(x) = x - 3$ olsun:\n\n- $(f \\circ g)(x) = 2(x - 3) + 1 = 2x - 5$\n- $(g \\circ f)(x) = (2x + 1) - 3 = 2x - 2$\n\nİki sonuç farklı. Bileşkede sıra önemlidir.`,
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: -2, max: 4, value: 1 },
        view: (v) => ({ t: 'table', head: ['$x$', '$(f \\circ g)(x)$', '$(g \\circ f)(x)$'], rows: [[`$${v}$`, `$${2 * v - 5}$`, `$${2 * v - 2}$`]] }),
        caption: (v) => `$f(g(${v})) = f(${v - 3}) = ${2 * v - 5}$, ama $g(f(${v})) = g(${2 * v + 1}) = ${2 * v - 2}$.`,
      },
      rule: 'Genel olarak $f \\circ g \\neq g \\circ f$. $(f \\circ g)(x)$ için $f$\'deki her $x$ yerine $g(x)$ yazılır.',
    },
    {
      k: 'quiz',
      text: `$f(x) = x + 4$ ve $g(x) = 3x$ olduğuna göre $(g \\circ f)(x)$ hangisidir?`,
      options: ['$3x + 4$', '$3x^2 + 12x$', '$x + 12$', '$3x + 7$', '$3x + 12$'],
      answer: 4,
      why: `$(g \\circ f)(x) = g(f(x)) = 3 \\cdot (x + 4) = 3x + 12$. $3x + 4$ ise $f(g(x))$ olur; sıra karışmıştır. $3x^2 + 12x$ bileşke değil, çarpımdır.`,
    },
    {
      k: 'explain',
      text: `Üç fonksiyonda sıra hep aynıdır: önce $h$, sonra $g$, sonra $f$. Parantez nereye konursa konsun sonuç değişmez:\n\n$$(f \\circ g) \\circ h = f \\circ (g \\circ h)$$\n\nBirim fonksiyon $I(x) = x$ girdiye dokunmaz: $f \\circ I = I \\circ f = f$.`,
      rule: 'Birleşme: $(f \\circ g) \\circ h = f \\circ (g \\circ h)$. Birim fonksiyonla: $f \\circ I = I \\circ f = f$.',
    },
    {
      k: 'example',
      text: `$f(x) = 2x + 3$ ve $(f \\circ g)(x) = 6x - 1$ olduğuna göre $g(x)$ nedir?`,
      lines: [
        '$(f \\circ g)(x) = f(g(x))$. $f$\'nin kuralında $x$ yerine $g(x)$ yaz.',
        '$f(g(x)) = 2g(x) + 3$',
        'Bunu verilene eşitle: $2g(x) + 3 = 6x - 1$',
        'Her iki taraftan $3$ çıkar: $2g(x) = 6x - 4$',
        'İki tarafı $2$\'ye böl: $g(x) = 3x - 2$',
        'Denetle: $f(3x - 2) = 2(3x - 2) + 3 = 6x - 1$.',
      ],
    },
    {
      k: 'input',
      text: `$f(x) = x^2 - 1$ ve $g(x) = 2x + 1$ olduğuna göre $(f \\circ g)(1) + (g \\circ f)(2)$ kaçtır?`,
      answer: 15,
      hints: ['Her bileşkeyi içten dışa ayrı ayrı hesapla.', '$(f \\circ g)(1) = f(g(1)) = f(3)$ ve $(g \\circ f)(2) = g(f(2)) = g(3)$.'],
      solution: `$g(1) = 3$, $f(3) = 8$. $f(2) = 3$, $g(3) = 7$. Toplam: $8 + 7 = 15$. Yanıt: $15$`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `$f \\circ g$ bir çarpım değildir: $f(g(x)) \\neq f(x) \\cdot g(x)$.\n\nAynı tuzak $f \\circ f$'de de vardır. $f(x) = x + 1$ için:\n\n- $(f \\circ f)(x) = f(x + 1) = x + 2$\n- $f(x) \\cdot f(x) = x^2 + 2x + 1$`,
    },
    {
      k: 'quiz',
      text: `$f(x) = 3x - 1$ olduğuna göre $(f \\circ f)(1)$ kaçtır?`,
      options: ['$4$', '$2$', '$8$', '$5$', '$6$'],
      answer: 3,
      why: `Önce $f(1) = 2$, sonra $f(2) = 5$. $4$ yanıtı $f(1) \\cdot f(1)$ çarpımıdır; bileşke değil. $2$ ise yalnız ilk adımdır.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1734',
      who: 'Leonhard Euler',
      text: `Euler'in $f(x)$ yazımı, bir fonksiyonun içine başka bir fonksiyon koymayı kolaylaştırdı: $f(g(x))$.\n\nKuralı sözle anlatmak yerine harflerle yazmak, art arda işlemleri tek satırda göstermeyi mümkün kıldı. Bileşke işareti $\\circ$ çok daha sonra yaygınlaştı.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `- Döviz hesabı: önce TL avroya çevrilir, sonra vergi eklenir. Sıra değişirse vergi farklı çıkar.\n- Telefondaki fotoğraf filtreleri art arda uygulanır; filtre sırası sonucu değiştirir.\n- Birim çevirme zinciri: km → m → cm, iki çarpmanın bileşkesidir.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $(f \\circ g)(x) = f(g(x))$: önce $g$, sonra $f$.\n- Kural için $f$'deki her $x$ yerine $g(x)$ yaz.\n- $(f \\circ g) \\circ h = f \\circ (g \\circ h)$; $f \\circ I = f$.\n\nKarıştırma: $f \\circ g$ ile $g \\circ f$ genelde farklıdır; $f \\circ g$ ile $f \\cdot g$ de farklıdır.`,
    },
  ],
  gens: [
    // a composition at a number
    (r, lv) => {
      const a = r.pick([2, 3, -2, -1]);
      const b = r.nz(-5, 5);
      const c = r.pick([2, 3, -1, 4]);
      const d = r.nz(-4, 4);
      const k = r.int(-3, 3);
      const f = (x: number) => a * x + b;
      const g = (x: number) => c * x + d;
      if (lv === 1) {
        const fg = r.bool();
        const ans = fg ? f(g(k)) : g(f(k));
        return numQ({
          text: `$f(x) = ${poly([a, b])}$ ve $g(x) = ${poly([c, d])}$ olduğuna göre $(${fg ? 'f \\circ g' : 'g \\circ f'})(${k})$ kaçtır?`,
          ans,
          wrong: [fg ? g(f(k)) : f(g(k)), f(k) * g(k), f(k) + g(k), fg ? g(k) : f(k)],
          positive: false,
          sol: fg
            ? [`Önce içteki: $g(${k}) = ${g(k)}$`, `Sonra $f(${g(k)}) = ${a} \\cdot ${par(g(k))} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${ans}$`]
            : [`Önce içteki: $f(${k}) = ${f(k)}$`, `Sonra $g(${f(k)}) = ${c} \\cdot ${par(f(k))} ${d < 0 ? '-' : '+'} ${Math.abs(d)} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const p = r.nz(-5, 5);
        const F = (x: number) => x * x + p;
        const ans = F(g(k));
        return numQ({
          text: `$f(x) = ${poly([1, 0, p])}$ ve $g(x) = ${poly([c, d])}$ olduğuna göre $(f \\circ g)(${k})$ kaçtır?`,
          ans,
          wrong: [g(F(k)), g(k) * g(k), F(k) * g(k), c * k * k + d + p],
          positive: false,
          sol: [`Önce içteki: $g(${k}) = ${g(k)}$`, `Sonra $f(${g(k)}) = ${par(g(k))}^2 ${p < 0 ? '-' : '+'} ${Math.abs(p)} = ${ans}$`],
        });
      }
      const e = r.pick([1, 2, -1]);
      const h = (x: number) => x * x - e;
      const m = r.int(-2, 2);
      const ans = f(g(h(m)));
      return numQ({
        text: `$f(x) = ${poly([a, b])}$, $g(x) = ${poly([c, d])}$ ve $h(x) = ${poly([1, 0, -e])}$ olduğuna göre $(f \\circ g \\circ h)(${m})$ kaçtır?`,
        ans,
        wrong: [h(g(f(m))), g(f(h(m))), f(g(m)), f(h(m)) + g(h(m))],
        positive: false,
        sol: [`Sağdan sola çalış. Önce $h(${m}) = ${h(m)}$`, `Sonra $g(${h(m)}) = ${g(h(m))}$`, `En son $f(${g(h(m))}) = ${ans}$`],
      });
    },
    // the rule of a composition
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([2, 3, -2, 4]);
        const b = r.nz(-6, 6);
        const c = r.pick([2, 3, -1, 5]);
        let d = r.nz(-5, 5);
        if (c === a && d === b) d = d === 5 ? -5 : d + 1 || 1; // keep f and g different
        const right = `$${poly([a * c, a * d + b])}$`;
        const cands = [
          [a * c, c * b + d],
          [a * c, b + d],
          [a * c, a * d - b],
          [a + c, b + d],
          [a * c, d + b * a],
          [a * c, a * b + d],
          [a * c, a * d],
          [a * c, -a * d + b],
          [a * c, -(a * d + b)],
        ].map((cf) => `$${poly(cf)}$`);
        return mcq({
          text: `$f(x) = ${poly([a, b])}$ ve $g(x) = ${poly([c, d])}$ olduğuna göre $(f \\circ g)(x)$ hangisidir?`,
          right,
          wrong: others(right, cands),
          sol: [`$(f \\circ g)(x) = f(g(x))$. $f$'deki $x$ yerine $${poly([c, d])}$ yaz.`, `$${a}(${poly([c, d])}) ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${poly([a * c, a * d])} ${b < 0 ? '-' : '+'} ${Math.abs(b)}$`, `Sonuç: ${right}`],
        });
      }
      const p = r.nz(-5, 5);
      const c = r.pick([2, 3, -2]);
      const d = r.nz(-3, 3);
      if (lv === 2) {
        // (g ∘ f)(x) with f(x) = x² + p, g(x) = cx + d
        const right = `$${poly([c, 0, c * p + d])}$`;
        const cands = [
          [c * c, 2 * c * d, d * d + p],
          [c, 0, p + d],
          [c, 0, c * p],
          [c, d, p],
          [c, 0, c * d + p],
          [c * c, 0, c * p + d],
        ].map((cf) => `$${poly(cf)}$`);
        return mcq({
          text: `$f(x) = ${poly([1, 0, p])}$ ve $g(x) = ${poly([c, d])}$ olduğuna göre $(g \\circ f)(x)$ hangisidir?`,
          right,
          wrong: others(right, cands),
          sol: [`$(g \\circ f)(x) = g(f(x))$. $g$'deki $x$ yerine $${poly([1, 0, p])}$ yaz.`, `$${c}(${poly([1, 0, p])}) ${d < 0 ? '-' : '+'} ${Math.abs(d)} = ${poly([c, 0, c * p])} ${d < 0 ? '-' : '+'} ${Math.abs(d)}$`, `Sonuç: ${right}`],
        });
      }
      // (f ∘ g)(x) with f(x) = x² + p, g(x) = cx + d
      const right = `$${poly([c * c, 2 * c * d, d * d + p])}$`;
      const cands = [
        [c, 0, c * p + d],
        [c * c, 0, d * d + p],
        [c * c, 2 * c * d, d + p],
        [c * c, c * d, d * d + p],
        [c, 2 * c * d, d * d + p],
        [c * c, -2 * c * d, d * d + p],
      ].map((cf) => `$${poly(cf)}$`);
      return mcq({
        text: `$f(x) = ${poly([1, 0, p])}$ ve $g(x) = ${poly([c, d])}$ olduğuna göre $(f \\circ g)(x)$ hangisidir?`,
        right,
        wrong: others(right, cands),
        sol: [
          `$(f \\circ g)(x) = f(g(x)) = (${poly([c, d])})^2 ${p < 0 ? '-' : '+'} ${Math.abs(p)}$`,
          `Tam kare: $(${poly([c, d])})^2 = ${poly([c * c, 2 * c * d, d * d])}$`,
          `Sonuç: ${right}`,
        ],
      });
    },
    // find the inner or the outer function
    (r, lv) => {
      const a = r.pick([2, 3, -2]);
      const b = r.nz(-5, 5);
      if (lv === 1) {
        const m = r.pick([2, 3, -1, 4, -3]);
        const n = r.int(-5, 5);
        const p = a * m;
        const q = a * n + b;
        const k = r.int(-3, 4);
        const ans = m * k + n;
        return numQ({
          text: `$f(x) = ${poly([a, b])}$ ve $(f \\circ g)(x) = ${poly([p, q])}$ olduğuna göre $g(${k})$ kaçtır?`,
          ans,
          wrong: [p * k + q, (p * k + q - b) * a, p * k + q - b, m * k - n, ans + b],
          positive: false,
          sol: [`$f(g(x)) = ${a} \\cdot g(x) ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${poly([p, q])}$`, `$${a} \\cdot g(x) = ${poly([p, q - b])}$, yani $g(x) = ${poly([m, n])}$`, `$g(${k}) = ${ans}$`],
        });
      }
      const c = r.pick([2, 3, -2, -1]);
      const d = r.int(-4, 4);
      const x0 = r.int(-3, 3);
      const k = c * x0 + d;
      if (lv === 2) {
        const p = r.pick([2, 4, -3, 5]);
        const q = r.nz(-6, 6);
        const ans = p * x0 + q;
        return numQ({
          text: `$g(x) = ${poly([c, d])}$ ve $(f \\circ g)(x) = ${poly([p, q])}$ olduğuna göre $f(${k})$ kaçtır?`,
          ans,
          wrong: [p * k + q, c * ans + d, p * x0 - q, ans + p],
          positive: false,
          sol: [`$f(g(x)) = ${poly([p, q])}$. $f$'nin girdisi $g(x) = ${poly([c, d])}$.`, `Girdiyi $${k}$ yap: $${poly([c, d])} = ${k}$, $x = ${x0}$`, `$f(${k}) = ${p} \\cdot ${par(x0)} ${q < 0 ? '-' : '+'} ${Math.abs(q)} = ${ans}$`],
        });
      }
      const u = r.int(-3, 3);
      const v = r.int(-5, 5);
      const ans = x0 * x0 + u * x0 + v;
      return numQ({
        text: `$f(x) = ${poly([c, d])}$ ve $(g \\circ f)(x) = ${poly([1, u, v])}$ olduğuna göre $g(${k})$ kaçtır?`,
        ans,
        wrong: [k * k + u * k + v, x0 * x0 - u * x0 + v, c * ans + d, ans + 2 * x0],
        positive: false,
        sol: [`$(g \\circ f)(x) = g(f(x))$: $g$'nin girdisi $f(x) = ${poly([c, d])}$.`, `Girdiyi $${k}$ yap: $${poly([c, d])} = ${k}$, yani $x = ${x0}$`, `$g(${k}) = ${par(x0)}^2 + ${par(u)} \\cdot ${par(x0)} + ${par(v)} = ${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Ters fonksiyon
/** (p·x + q) / (r·x + s) in LaTeX */
function rat(p: number, q: number, r0: number, s: number, v = 'x'): string {
  if (r0 < 0 || (r0 === 0 && s < 0)) [p, q, r0, s] = [-p, -q, -r0, -s];
  return r0 === 0 && s === 1 ? poly([p, q], v) : `\\frac{${poly([p, q], v)}}{${poly([r0, s], v)}}`;
}
/** the values of (p·x + q) / (r·x + s) at a few points: two forms with the same values are the same function */
const ratKey = (p: number, q: number, r0: number, s: number): string =>
  [7, 11, 13]
    .map((x) => (r0 * x + s === 0 ? 'u' : ((p * x + q) / (r0 * x + s)).toFixed(6)))
    .join('|');
/** options from (p, q, r, s) forms: every option is a different function */
function ratOpts(right: [number, number, number, number], cands: [number, number, number, number][]): { right: string; wrong: string[] } {
  const seen = new Set<string>([ratKey(...right)]);
  const wrong: string[] = [];
  for (const c of cands) {
    if (wrong.length >= 4 || (c[2] === 0 && c[3] === 0)) continue;
    const key = ratKey(...c);
    if (seen.has(key)) continue;
    seen.add(key);
    wrong.push(`$${rat(...c)}$`);
  }
  return { right: `$${rat(...right)}$`, wrong };
}
const isInt = (x: number) => Number.isInteger(x);

const ters: Lesson = {
  id: 'tyt-ters-fonk',
  goal: 'Bir fonksiyonun tersinin ne zaman olduğunu bilir, doğrusal ve $\\frac{ax + b}{cx + d}$ biçimindeki fonksiyonların tersini bulabilir, grafikte yorumlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$f(x) = 2x + 3$ makinesi $4$'ü $11$ yapar. Elinde yalnız çıktı var: $11$. Girdi neydi?\n\nSon işlemi önce geri al: $11 - 3 = 8$. Sonra ilk işlemi: $8 \\div 2 = 4$. Çıktıdan girdiye geri götüren makineye $f$'nin **tersi** denir.`,
      viz: { t: 'formula', tex: '4 \\xrightarrow{\\;\\cdot 2\\;} 8 \\xrightarrow{\\;+3\\;} 11 \\qquad 11 \\xrightarrow{\\;-3\\;} 8 \\xrightarrow{\\;\\div 2\\;} 4' },
    },
    {
      k: 'explain',
      text: `$f: A \\to B$ fonksiyonunun **tersi** $f^{-1}: B \\to A$ ile gösterilir, "f ters" diye okunur. Şemada bütün okların yönü çevrilir:\n\n$$f(a) = b \\iff f^{-1}(b) = a$$\n\n($\\iff$ "ancak ve ancak" diye okunur.) Buradaki $-1$ bir üs değildir.`,
      viz: scheme(['a', 'b', 'c'], ['1', '2', '3'], [
        [0, 1],
        [1, 2],
        [2, 0],
      ], ['B', 'A']),
      rule: '$f(a) = b$ ise $f^{-1}(b) = a$. Tersin şeması, okların yönü çevrilerek elde edilir.',
    },
    {
      k: 'explain',
      tag: 'neden',
      text: `Oklar her zaman çevrilemez. $f(1) = f(2) = a$ ise geri dönüşte $a$'dan iki ok çıkar. $c$ boşta kalırsa geri dönüşte $c$'den ok çıkmaz.\n\nİkisi de fonksiyon tanımını bozar. Bu yüzden $f^{-1}$ ancak $f$ **birebir ve örten** ise fonksiyondur.`,
      viz: scheme(['a', 'b', 'c'], ['1', '2', '3'], [
        [0, 0],
        [0, 1],
        [1, 2],
      ], ['B', 'A']),
      rule: '$f^{-1}$\'in fonksiyon olması için $f$ birebir ve örten olmalıdır.',
    },
    {
      k: 'quiz',
      text: `$f = \\{(1, 4), (2, 7), (3, 5)\\}$ birebir ve örten bir fonksiyondur. $f^{-1}(7) + f(3)$ kaçtır?`,
      options: ['$7$', '$12$', '$9$', '$5$', '$3$'],
      answer: 0,
      why: `$f(2) = 7$ olduğundan $f^{-1}(7) = 2$. $f(3) = 5$. Toplam $2 + 5 = 7$. $12$ yanıtı $f^{-1}(7)$'yi $7$ sanır; ters fonksiyon çıktıdan girdiye gider.`,
    },
    {
      k: 'explain',
      text: `Tersin kuralını bulmak için $y = f(x)$ yaz ve $x$'i yalnız bırak. Sonra $x$ ile $y$'nin adını değiştir.\n\n$y = 3x - 6 \\Rightarrow 3x = y + 6 \\Rightarrow x = \\frac{y + 6}{3}$\n\nYani $f^{-1}(x) = \\frac{x + 6}{3}$. İşlemler ters sırada ve ters işlemle geri alındı.`,
      rule: '$f^{-1}(x)$ için: $y = f(x)$ yaz, $x$\'i yalnız bırak, sonra $x$ ile $y$\'yi değiştir.',
    },
    {
      k: 'quiz',
      text: `$f(x) = 2x + 5$ olduğuna göre $f^{-1}(x)$ hangisidir?`,
      options: ['$\\frac{x + 5}{2}$', '$\\frac{1}{2x + 5}$', '$\\frac{x - 5}{2}$', '$\\frac{x}{2} - 5$', '$2x - 5$'],
      answer: 2,
      why: `$y = 2x + 5 \\Rightarrow x = \\frac{y - 5}{2}$, yani $f^{-1}(x) = \\frac{x - 5}{2}$. $\\frac{1}{2x + 5}$ en sık yapılan hatadır: $f^{-1}$, $\\frac{1}{f}$ değildir. $\\frac{x}{2} - 5$ işlem sırasını karıştırır.`,
    },
    {
      k: 'example',
      text: `$f(x) = \\frac{2x - 1}{x + 3}$ olduğuna göre $f^{-1}(x)$ nedir?`,
      lines: [
        '$y = \\frac{2x - 1}{x + 3}$ yaz. Paydayla çarp: $xy + 3y = 2x - 1$',
        '$x$\'li terimleri sola topla: $xy - 2x = -3y - 1$',
        '$x$ parantezine al: $x(y - 2) = -3y - 1$, yani $x = \\frac{-3y - 1}{y - 2}$',
        'Harfleri değiştir: $f^{-1}(x) = \\frac{-3x - 1}{x - 2}$',
        'Kısa yol: $\\frac{ax + b}{cx + d}$ için ters $\\frac{-dx + b}{cx - a}$. $a$ ile $d$ yer ve işaret değiştirir.',
        'Denetle: $f(4) = \\frac{7}{7} = 1$ ve $f^{-1}(1) = \\frac{-4}{-1} = 4$.',
      ],
    },
    {
      k: 'explain',
      text: `$(a, b)$ noktası $f$'nin grafiğindeyse $(b, a)$ noktası $f^{-1}$'in grafiğindedir. Bu iki nokta $y = x$ doğrusuna göre **simetriktir**.\n\nBu yüzden $f^{-1}$'in grafiği, $f$'nin grafiğinin $y = x$ doğrusundaki aynadaki görüntüsüdür. Sürgüyle dene.`,
      viz: {
        t: 'dyn',
        param: { label: '$a$', min: -2, max: 1, value: 1 },
        view: (v) => ({
          t: 'plot',
          x: [-4, 4],
          y: [-4, 4],
          tick: 1,
          fns: [
            { f: (x) => 2 * x + 1, label: 'f(x) = 2x + 1', tone: 'info' },
            { f: (x) => (x - 1) / 2, label: 'f⁻¹', tone: 'acc' },
            { f: (x) => x, label: 'y = x', tone: 'dim', dash: true },
          ],
          pts: [
            { x: v, y: 2 * v + 1, label: `(${tr(v)}, ${tr(2 * v + 1)})`, tone: 'info' },
            { x: 2 * v + 1, y: v, label: `(${tr(2 * v + 1)}, ${tr(v)})`, tone: 'acc' },
          ],
          segs: [{ a: [v, 2 * v + 1], b: [2 * v + 1, v], dash: true, tone: 'dim' }],
        }),
        caption: (v) => `$f(${v}) = ${2 * v + 1}$ olduğundan $f^{-1}(${2 * v + 1}) = ${v}$.`,
      },
      rule: '$f^{-1}$\'in grafiği, $f$\'nin grafiğinin $y = x$ doğrusuna göre simetriğidir: $(a, b) \\leftrightarrow (b, a)$.',
    },
    {
      k: 'explain',
      text: `Önce çorap, sonra ayakkabı giyersin. Çıkarırken sıra tersine döner: önce ayakkabı.\n\nBileşkenin tersi de böyledir: $(f \\circ g)^{-1} = g^{-1} \\circ f^{-1}$. Ayrıca bir fonksiyon ile tersi birbirini sıfırlar: $(f \\circ f^{-1})(x) = x$.`,
      rule: '$(f \\circ g)^{-1} = g^{-1} \\circ f^{-1}$ ve $f \\circ f^{-1} = f^{-1} \\circ f = I$.',
    },
    {
      k: 'input',
      text: `$f(x) = 3x - 2$ ve $g(x) = x + 4$ olduğuna göre $(f \\circ g)^{-1}(13)$ kaçtır?`,
      answer: 1,
      hints: ['$(f \\circ g)^{-1}(13) = a$ ise $(f \\circ g)(a) = 13$ olur.', '$(f \\circ g)(x) = 3(x + 4) - 2 = 3x + 10$. Bunu $13$\'e eşitle.'],
      solution: `$(f \\circ g)(x) = 3x + 10$. $3x + 10 = 13$ ise $x = 1$. Ya da: $f^{-1}(13) = 5$, $g^{-1}(5) = 1$. Yanıt: $1$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1813',
      who: 'John Herschel',
      text: `İngiliz bilim insanı John Herschel, 1813'te ters fonksiyonu $f^{-1}$ biçiminde yazdı. Örneğin sinüsün tersini $\\sin^{-1}$ diye gösterdi.\n\nHerschel bu $-1$'in bir üs olmadığını özellikle belirtti. Karışıklık o günden beri sürer; sen de $f^{-1}$ ile $\\frac{1}{f}$'yi karıştırma.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `- Şifreleme: her harfi alfabede $3$ ileri kaydırmak bir fonksiyondur; mesajı çözmek onun tersidir.\n- Celsius'tan Fahrenhayta $F = 1{,}8C + 32$; geri dönüş $C = \\frac{F - 32}{1{,}8}$.\n- Döviz bürosu TL'yi avroya, avroyu TL'ye çeviren iki ters kural kullanır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $f(a) = b \\iff f^{-1}(b) = a$; tersi için $f$ birebir ve örten olmalı.\n- Kural: $x$'i yalnız bırak, harfleri değiştir. $\\frac{ax + b}{cx + d}$'nin tersi $\\frac{-dx + b}{cx - a}$.\n- Grafikte $y = x$'e göre simetri; $(f \\circ g)^{-1} = g^{-1} \\circ f^{-1}$.\n\nKarıştırma: $f^{-1}(x) \\neq \\frac{1}{f(x)}$.`,
    },
  ],
  gens: [
    // a value of the inverse
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([2, 3, 4, -2, 5]);
        const b = r.int(-7, 7);
        const x0 = r.int(-4, 5);
        const k = a * x0 + b;
        return numQ({
          text: `$f(x) = ${poly([a, b])}$ olduğuna göre $f^{-1}(${k})$ kaçtır?`,
          ans: x0,
          wrong: [a * k + b, k - b, -x0, k + b].filter(isInt),
          positive: false,
          sol: [`$f^{-1}(${k}) = m$ ise $f(m) = ${k}$ olur.`, `$${a}m ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${k}$`, `$m = ${x0}$`],
        });
      }
      if (lv === 2) {
        for (;;) {
          const a = r.pick([1, 2, 3, -1, -2]);
          const c = 1;
          const d = r.int(-4, 4);
          const t = r.pick([1, -1, 2, -2]);
          const x0 = t - d;
          const k = r.int(-5, 5);
          const b = k * t - a * x0;
          if (a * d - b * c === 0 || k === a) continue;
          const fk = c * k + d === 0 ? NaN : (a * k + b) / (c * k + d);
          return numQ({
            text: `$f(x) = ${rat(a, b, c, d)}$ olduğuna göre $f^{-1}(${k})$ kaçtır?`,
            ans: x0,
            wrong: [fk, -x0, k, x0 + t, -d].filter((x) => Number.isFinite(x) && isInt(x)),
            positive: false,
            sol: [`$f^{-1}(${k}) = m$ ise $f(m) = ${k}$ olur.`, `$${rat(a, b, c, d, 'm')} = ${k}$, yani $${poly([a, b], 'm')} = ${k}(${poly([c, d], 'm')})$`, `$${poly([a - k * c, 0], 'm')} = ${k * d - b}$, yani $m = ${x0}$`],
          });
        }
      }
      const a = r.pick([2, 3, -2]);
      const b = r.nz(-5, 5);
      const c = r.pick([2, -1, 3]);
      const d = r.int(-4, 4);
      const x0 = r.int(-3, 3);
      const gx = c * x0 + d;
      const k = a * gx + b;
      return numQ({
        text: `$f(x) = ${poly([a, b])}$ ve $g(x) = ${poly([c, d])}$ olduğuna göre $(f \\circ g)^{-1}(${k})$ kaçtır?`,
        ans: x0,
        wrong: [gx, a * (c * k + d) + b, (k - d) / c, -x0, x0 + 1].filter(isInt),
        positive: false,
        sol: [`$(f \\circ g)^{-1} = g^{-1} \\circ f^{-1}$. Önce $f^{-1}(${k})$: $${a}m ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${k}$, $m = ${gx}$`, `Sonra $g^{-1}(${gx})$: $${c === -1 ? '-' : c}n ${d < 0 ? '-' : '+'} ${Math.abs(d)} = ${gx}$, $n = ${x0}$`, `Yanıt: $${x0}$`],
      });
    },
    // the rule of the inverse
    (r, lv) => {
      if (lv < 3) {
        const a = lv === 1 ? r.pick([2, 3, 4, 5]) : r.pick([-2, -3, 4, 5, 3]);
        const b = r.nz(-8, 8);
        // f(x) = ax + b, f⁻¹(x) = (x - b) / a
        const o = ratOpts(
          [1, -b, 0, a],
          [
            [1, b, 0, a],
            [0, 1, a, b],
            [a, -b, 0, 1],
            [1, -a * b, 0, a],
            [1, -b, 0, -a],
            [a, 0, 1, -b],
          ],
        );
        return mcq({
          text: `$f(x) = ${poly([a, b])}$ olduğuna göre $f^{-1}(x)$ hangisidir?`,
          right: o.right,
          wrong: o.wrong,
          sol: [`$y = ${poly([a, b])}$ yaz.`, `${b > 0 ? `Her iki taraftan $${b}$ çıkar` : `Her iki tarafa $${-b}$ ekle`}: $${a}x = ${poly([1, -b], 'y')}$`, `$${a}$${ek(a, 'e')} böl: $x = ${rat(1, -b, 0, a, 'y')}$`, `Harfleri değiştir: $f^{-1}(x) = ${rat(1, -b, 0, a)}$`],
        });
      }
      for (;;) {
        const a = r.nz(-4, 4);
        const b = r.nz(-6, 6);
        const c = r.pick([1, 2, -1]);
        const d = r.nz(-5, 5);
        if (a * d - b * c === 0 || a === -d) continue;
        const o = ratOpts(
          [-d, b, c, -a],
          [
            [d, b, c, -a],
            [-d, b, c, a],
            [-a, b, c, -d],
            [c, d, a, b],
            [d, -b, c, -a],
            [a, b, c, d],
            [-d, -b, c, -a],
          ],
        );
        if (o.wrong.length < 4) continue;
        return mcq({
          text: `$f(x) = ${rat(a, b, c, d)}$ olduğuna göre $f^{-1}(x)$ hangisidir?`,
          right: o.right,
          wrong: o.wrong,
          sol: [
            `$y = ${rat(a, b, c, d)}$ yaz; paydayla çarp: $${poly([c, 0])}y ${d < 0 ? '-' : '+'} ${Math.abs(d)}y = ${poly([a, b])}$`,
            `$x$'li terimleri topla: $x(${poly([c, -a], 'y')}) = ${poly([-d, b], 'y')}$`,
            `$x = ${rat(-d, b, c, -a, 'y')}$`,
            `Harfleri değiştir: $f^{-1}(x) = ${rat(-d, b, c, -a)}$`,
            'Kısa yol: $a$ ile $d$ yer değiştirir ve ikisinin de işareti değişir.',
          ],
        });
      }
    },
    // a parameter from a value of the inverse, or from the graph
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([2, 3, 4, -2, -3]);
        const m = r.int(-8, 8);
        const p = r.nz(-3, 4);
        const q = a * p + m;
        return numQ({
          text: `$f(x) = ${a}x + m$ ve $f^{-1}(${q}) = ${p}$ olduğuna göre $m$ kaçtır?`,
          ans: m,
          wrong: [p - a * q, a * q + p, q - p, -m],
          positive: false,
          sol: [`$f^{-1}(${q}) = ${p}$ ise $f(${p}) = ${q}$ olur.`, `$${a} \\cdot ${par(p)} + m = ${q}$`, `$m = ${q} - ${par(a * p)} = ${m}$`],
        });
      }
      if (lv === 2) {
        for (;;) {
          const a = r.pick([1, 2, 3, -1]);
          const d = r.int(-4, 4);
          const x0 = r.int(-3, 4);
          const t = x0 + d;
          const k = r.int(-4, 5);
          if (t === 0) continue;
          const m = k * t - a * x0;
          if (a * d - m === 0) continue;
          return numQ({
            text: `$f(x) = \\frac{${a === 1 ? '' : a === -1 ? '-' : a}x + m}{${poly([1, d])}}$ ve $f^{-1}(${k}) = ${x0}$ olduğuna göre $m$ kaçtır?`,
            ans: m,
            wrong: [x0 * (k + d) - a * k, k * t + a * x0, m + t, -m, k * t],
            positive: false,
            sol: [`$f^{-1}(${k}) = ${x0}$ ise $f(${x0}) = ${k}$ olur.`, `$\\frac{${a * x0} + m}{${t}} = ${k}$`, `$${a * x0} + m = ${k * t}$, yani $m = ${m}$`],
          });
        }
      }
      const a = r.pick([2, 3, -2, -1]);
      const b = r.nz(-5, 5);
      const p = r.int(-2, 2);
      const s = r.pick(range(-3, 3).filter((x) => x !== p));
      const k = r.pick([4, 5, -3]);
      const q = a * p + b;
      const rr = a * s + b;
      const ans = a * k + b;
      return numQ({
        text: `$f(x) = ax + b$ fonksiyonunun grafiği $(${p}, ${q})$ noktasından, $f^{-1}$'in grafiği $(${rr}, ${s})$ noktasından geçiyor. Buna göre $f(${k})$ kaçtır?`,
        ans,
        wrong: [a * k - b, ans + a, -ans, q + rr, a * s + k],
        positive: false,
        sol: [`$(${rr}, ${s})$ noktası $f^{-1}$'de ise $(${s}, ${rr})$ noktası $f$'dedir.`, `$f(${p}) = ${q}$ ve $f(${s}) = ${rr}$: $a = \\frac{${rr} - ${par(q)}}{${s} - ${par(p)}} = ${a}$`, `$b = ${q} - ${par(a)} \\cdot ${par(p)} = ${b}$`, `$f(${k}) = ${a} \\cdot ${par(k)} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${ans}$`],
      });
    },
  ],
};

export default [fonksiyon, gosterim, grafik, turleri, bileske, ters] satisfies Lesson[];
