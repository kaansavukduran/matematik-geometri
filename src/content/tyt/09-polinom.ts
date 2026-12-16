// TYT · Polinomlar
import type { Geo, Lesson } from '../types';
import { mcq, numQ } from '../../core/q';
import { divisors, poly, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** a negative number in brackets for a product: par(-3) = '(-3)' */
const par = (x: number): string => (x < 0 ? `(${tex(x)})` : tex(x));
const range = (a: number, b: number): number[] => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const sum = (xs: number[]): number => xs.reduce((s, x) => s + x, 0);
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
/** the value of a polynomial (coefficients, highest power first) at x */
const ev = (c: number[], x: number): number => c.reduce((s, k) => s * x + k, 0);
/** the product of two polynomials */
function mul(a: number[], b: number[]): number[] {
  const out = new Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
}
/** the sum of two polynomials */
function add(a: number[], b: number[]): number[] {
  const n = Math.max(a.length, b.length);
  const A = [...new Array(n - a.length).fill(0), ...a];
  const B = [...new Array(n - b.length).fill(0), ...b];
  return A.map((x, i) => x + B[i]);
}
const scale = (a: number[], k: number): number[] => a.map((x) => x * k);
/** terms in the given order: [[coefficient, power], ...] → '4 - 3x^{2} + 2x^{5}' */
function terms(list: [number, number][], v = 'x'): string {
  let out = '';
  for (const [c, p] of list) {
    if (c === 0) continue;
    const body = p === 0 ? '' : p === 1 ? v : `${v}^{${p}}`;
    const a = Math.abs(c);
    const coef = body && a === 1 ? '' : tex(a);
    out += out ? ` ${c < 0 ? '-' : '+'} ${coef}${body}` : `${c < 0 ? '-' : ''}${coef}${body}`;
  }
  return out || '0';
}
/** a polynomial with a number put in for x: plug([2, 4, -1], -3) = '2 \cdot (-3)^2 + 4 \cdot (-3) - 1' */
function plug(c: number[], x: number): string {
  const n = c.length - 1;
  let out = '';
  c.forEach((k, i) => {
    if (k === 0) return;
    const p = n - i;
    const body = p === 0 ? '' : p === 1 ? par(x) : `${par(x)}^{${p}}`;
    const a = Math.abs(k);
    const coef = !body ? tex(a) : a === 1 ? '' : `${tex(a)} \\cdot `;
    out += out ? ` ${k < 0 ? '-' : '+'} ${coef}${body}` : `${k < 0 ? '-' : ''}${coef}${body}`;
  });
  return out || '0';
}
/** the rest of a polynomial after a first term, with its sign: tail([3, -2]) = '+ 3x - 2' */
function tail(c: number[]): string {
  const t = poly(c);
  if (t === '0') return '';
  return t.startsWith('-') ? `- ${t.slice(1)}` : `+ ${t}`;
}
/** a coefficient before a letter: cm(1) = '', cm(-1) = '-', cm(3) = '3' */
const cm = (a: number): string => (a === 1 ? '' : a === -1 ? '-' : tex(a));
/** a linear factor x - a: lin(3) = 'x - 3', lin(-2) = 'x + 2' */
const lin = (a: number): string => poly([1, -a]);

/** a Turkish case ending after a number, with the apostrophe: ek(10, 'e') = "'a", ek(4, 'de') = "'te" */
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
function ek(x: number, t: 'e' | 'de' | 'den' | 'in' | 'dir'): string {
  const w = lastWord(x);
  const vowels = [...w].filter((c) => 'aıoueiöü'.includes(c));
  const v = vowels[vowels.length - 1];
  const back = 'aıou'.includes(v);
  const four = v === 'a' || v === 'ı' ? 'ı' : v === 'o' || v === 'u' ? 'u' : v === 'e' || v === 'i' ? 'i' : 'ü';
  const endV = 'aıoueiöü'.includes(w[w.length - 1]);
  const hard = 'çfhkpsşt'.includes(w[w.length - 1]);
  const two = back ? 'a' : 'e';
  if (t === 'e') return `'${endV ? 'y' : ''}${two}`;
  if (t === 'de') return `'${hard ? 't' : 'd'}${two}`;
  if (t === 'den') return `'${hard ? 't' : 'd'}${two}n`;
  if (t === 'dir') return `'${hard ? 't' : 'd'}${four}r`;
  return `'${endV ? 'n' : ''}${four}n`;
}

/** a rectangle (x + a) by (x + b) cut into x², ax, bx, ab for a given x */
function areaModel(x: number, a: number, b: number, numbers: boolean): Geo {
  const W = x + a;
  const H = x + b;
  return {
    t: 'geo',
    pts: { A: [0, 0], B: [x, 0], C: [W, 0], D: [W, b], E: [W, H], F: [x, H], G: [0, H], K: [0, b], L: [x, b] },
    polys: [
      { p: 'KLFG', fill: 'info' },
      { p: 'LDEF', fill: 'acc' },
      { p: 'ABLK', fill: 'acc' },
      { p: 'BCDL', fill: 'ok' },
    ],
    segs: [
      { s: 'AB', label: numbers ? `${x}` : 'x' },
      { s: 'BC', label: `${a}` },
      { s: 'AK', label: `${b}` },
      { s: 'KG', label: numbers ? `${x}` : 'x' },
    ],
    texts: [
      { at: [x / 2, b + x / 2], s: numbers ? `${x * x}` : 'x²' },
      { at: [x + a / 2, b + x / 2], s: numbers ? `${a * x}` : `${a}x` },
      { at: [x / 2, b / 2], s: numbers ? `${b * x}` : `${b}x` },
      { at: [x + a / 2, b / 2], s: `${a * b}` },
    ],
    hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'K', 'L'],
  };
}

// ---------------------------------------------------------------- Polinom kavramı
const polinom: Lesson = {
  id: 'tyt-polinom',
  goal: 'Bir ifadenin polinom olup olmadığını söyleyebilir; terim, katsayı, derece, baş katsayı ve sabit terimi bulur, $P(1)$ ve $P(0)$ ile katsayılar toplamını ve sabit terimi hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Yukarı attığın bir topun $t$ saniye sonraki yüksekliği yaklaşık $h = -5t^2 + 20t + 1$ metredir.\n\nBu ifadeye hangi $t$'yi koysan bir sayı çıkar. İçinde yalnız toplama, çıkarma ve çarpma var. Böyle ifadeler o kadar sık çıkar ki onlara ayrı bir ad verilir: **polinom**.`,
      viz: { t: 'plot', x: [0, 4.5], y: [0, 24], fns: [{ f: (t) => -5 * t * t + 20 * t + 1, from: 0, to: 4, label: 'h = −5t² + 20t + 1' }], xLabel: 't', yLabel: 'h' },
    },
    {
      k: 'explain',
      text: `$P(x) = 2x^3 - 5x + 7$ polinomunda toplanan her parça bir **terim**dir. Terimdeki sayı çarpanı **katsayı**, $x$'in kuvveti terimin **derecesi**dir.\n\nEn büyük derece polinomun derecesidir: $\\text{der}\\,P = 3$. O terimin katsayısı **baş katsayı** ($2$), $x$'siz terim **sabit terim** ($7$).`,
      viz: { t: 'table', head: ['Terim', 'Katsayı', 'Derece'], rows: [['$2x^3$', '$2$', '$3$'], ['$-5x$', '$-5$', '$1$'], ['$7$', '$7$', '$0$']] },
      rule: '$\\text{der}\\,P$: en büyük kuvvet. Baş katsayı: o terimin katsayısı. Sabit terim: $x$ içermeyen terim.',
    },
    {
      k: 'quiz',
      text: `$P(x) = 4 - 3x^2 + 2x^5 - x$ polinomunun derecesi ile baş katsayısının toplamı kaçtır?`,
      options: ['$9$', '$7$', '$2$', '$5$', '$1$'],
      answer: 1,
      why: `En büyük kuvvet $x^5$: derece $5$, baş katsayı $2$. Toplam $7$. Baş katsayı ilk yazılan terimin değil, en büyük dereceli terimin katsayısıdır; $9$ yanıtı $4$'ü baş katsayı sanır.`,
    },
    {
      k: 'explain',
      tag: 'neden',
      text: `Polinomda $x$'in kuvvetleri **doğal sayıdır**: $0, 1, 2, \\dots$ Çünkü $x$'i yalnız kendisiyle çarparak $x^2, x^3$ elde edersin; $\\sqrt{x}$ ya da $\\frac{1}{x}$ elde edemezsin.\n\nKatsayılar ise her gerçek sayı olabilir: $\\sqrt{2}\\,x + 1$ bir polinomdur.`,
      viz: { t: 'table', head: ['İfade', 'Polinom mu?', 'Neden'], rows: [['$x^2 - \\sqrt{3}$', 'evet', 'kök katsayıda'], ['$\\sqrt{x} + 1$', 'hayır', '$x^{1/2}$'], ['$\\frac{3}{x}$', 'hayır', '$3x^{-1}$'], ['$2^x$', 'hayır', '$x$ üste']] },
      rule: 'Polinomda $x$\'in kuvvetleri doğal sayıdır. Katsayılar her gerçek sayı olabilir.',
    },
    {
      k: 'quiz',
      text: `Aşağıdakilerden hangisi bir polinomdur?`,
      options: ['$x^3 - \\sqrt{x}$', '$\\frac{2}{x} + 1$', '$\\sqrt{2}\\,x^2 - x + 1$', '$3^x + x$', '$x^{-2} + 4$'],
      answer: 2,
      why: `$\\sqrt{2}\\,x^2 - x + 1$ ifadesinde kök yalnız katsayıda; kuvvetler $2, 1, 0$. Diğerlerinde $x^{1/2}$, $x^{-1}$, $x^{-2}$ ya da üste $x$ var.`,
    },
    {
      k: 'explain',
      text: `$x = 1$ koyarsan her $x^k$ terimi $1$ olur; geriye katsayılar kalır. $x = 0$ koyarsan $x$'li terimler sıfırlanır; geriye sabit terim kalır.\n\n$P(x) = 2x^3 - 5x + 7$ için $P(1) = 2 - 5 + 7 = 4$ ve $P(0) = 7$.`,
      viz: { t: 'formula', tex: 'P(1) = 2 \\cdot 1^3 - 5 \\cdot 1 + 7 = 2 + (-5) + 7', note: 'Katsayılar toplamı' },
      rule: '$P(1)$ = katsayılar toplamı. $P(0)$ = sabit terim.',
    },
    {
      k: 'example',
      text: `$P(x - 1) = x^3 - 2x + 5$ olduğuna göre $P(x)$ polinomunun katsayılar toplamı ve sabit terimi kaçtır?`,
      lines: [
        'Katsayılar toplamı $P(1)$\'dir. Girdiyi $1$ yap: $x - 1 = 1$, $x = 2$.',
        '$P(1) = 2^3 - 2 \\cdot 2 + 5 = 8 - 4 + 5 = 9$',
        'Sabit terim $P(0)$\'dır. Girdiyi $0$ yap: $x - 1 = 0$, $x = 1$.',
        '$P(0) = 1 - 2 + 5 = 4$',
        'Katsayılar toplamı $9$, sabit terim $4$.',
      ],
    },
    {
      k: 'input',
      text: `$P(x + 2) = x^2 + 3x - 1$ olduğuna göre $P(x)$ polinomunun sabit terimi kaçtır?`,
      answer: -3,
      hints: ['Sabit terim $P(0)$\'dır.', 'Girdiyi $0$ yap: $x + 2 = 0$, yani $x = -2$.'],
      solution: `$P(0)$ için $x = -2$ yaz: $(-2)^2 + 3 \\cdot (-2) - 1 = 4 - 6 - 1 = -3$. Yanıt: $-3$`,
    },
    {
      k: 'explain',
      text: `İki polinom her $x$ için aynı değeri veriyorsa **eşittir**. O zaman aynı dereceli terimlerin katsayıları eşittir.\n\nNeden? $x = 0$ koy: sabit terimler eşit çıkar. Onları at, kalanı $x$'e böl, yine $x = 0$ koy: $x$'in katsayıları da eşit çıkar. Böyle devam eder.`,
      rule: 'Eşit polinomlarda aynı dereceli terimlerin katsayıları eşittir.',
    },
    {
      k: 'quiz',
      text: `$(a + 1)x^2 + 3x + b = 4x^2 + (c - 1)x - 2$ olduğuna göre $a + b + c$ kaçtır?`,
      options: ['$5$', '$9$', '$3$', '$1$', '$7$'],
      answer: 0,
      why: `$x^2$: $a + 1 = 4$, $a = 3$. $x$: $c - 1 = 3$, $c = 4$. Sabit: $b = -2$. Toplam $3 - 2 + 4 = 5$. $9$ yanıtı $b = 2$ alır; işaret hatasıdır.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1000 dolayı',
      who: 'el-Kerecî',
      text: `Bağdatlı matematikçi Kerecî, $x$, $x^2$, $x^3$ gibi kuvvetlerle sayılarla işlem yapar gibi işlem yaptı. Şekil çizmeye gerek duymadı.\n\nÖnceki cebir kitapları ikinci dereceyle sınırlıydı ve geometriye dayanıyordu. Kerecî ile cebir, harflerle yapılan bir hesaba dönüşmeye başladı.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `- Atış hesapları: top, su fıskiyesi ya da basketbol atışının yüksekliği ikinci dereceden bir polinomdur.\n- Hesap makineleri karekök, sinüs gibi değerleri çoğu zaman polinomlarla yaklaşık hesaplar.\n- Bir ürünün maliyeti adet sayısının polinomu olarak yazılır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Polinomda $x$'in kuvvetleri doğal sayıdır; katsayılar gerçek sayıdır.\n- Derece en büyük kuvvet, baş katsayı onun katsayısıdır.\n- $P(1)$ katsayılar toplamı, $P(0)$ sabit terimdir.\n- Eşit polinomlarda aynı dereceli katsayılar eşittir.\n\nKarıştırma: Baş katsayı ilk yazılan terimin değil, en büyük dereceli terimin katsayısıdır.`,
    },
  ],
  gens: [
    // degree, leading coefficient, constant term
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(3, 6);
        const lead = r.pick([2, 3, -2, 4, -3, 5]);
        const c = r.nz(-9, 9);
        const mid = r.int(1, n - 1);
        const m = r.nz(-6, 6);
        const list = r.shuffle([
          [lead, n],
          [m, mid],
          [c, 0],
        ] as [number, number][]);
        const ans = n + lead;
        return numQ({
          text: `$P(x) = ${terms(list)}$ polinomunun derecesi ile baş katsayısının toplamı kaçtır?`,
          ans,
          wrong: [n + list[0][0], mid + m, n + c, n, lead + c],
          positive: false,
          sol: [`En büyük kuvvetli terim: $${terms([[lead, n]])}$`, `Derece $${n}$, baş katsayı $${lead}$`, `Toplam: $${n} + ${par(lead)} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(1, 6);
        const m = k;
        const c = r.nz(-5, 5);
        const ans = m + 1;
        return numQ({
          text: `$P(x) = (m - ${k})x^3 + (m + 1)x^2 ${c < 0 ? '-' : '+'} ${Math.abs(c)}x + m$ ifadesi ikinci dereceden bir polinom olduğuna göre baş katsayısı kaçtır?`,
          ans,
          wrong: [m - k, 1, m, c, m + 2],
          positive: false,
          sol: [`İkinci dereceden ise $x^3$'lü terim yok olmalı: $m - ${k} = 0$, $m = ${k}$`, `Baş katsayı $x^2$'nin katsayısıdır: $m + 1 = ${ans}$`],
        });
      }
      const K = r.pick([12, 18, 20, 24, 30, 36]);
      const s = r.int(2, 5);
      const ok = divisors(K).filter((n) => n >= s);
      const all = divisors(K);
      const ans = sum(ok);
      return numQ({
        text: `$P(x) = 2x^{n - ${s}} + x^{\\frac{${K}}{n}} + 5$ ifadesi bir polinom olduğuna göre $n$'nin alabileceği değerlerin toplamı kaçtır?`,
        ans,
        wrong: [sum(all), ans - s, ok.length, sum(ok.filter((n) => n > s)), ans + s],
        sol: [
          'Polinomda kuvvetler doğal sayı olmalı.',
          `$n - ${s} \\geq 0$, yani $n \\geq ${s}$.`,
          `$\\frac{${K}}{n}$ doğal sayı olmalı: $n$, $${K}$ sayısının bir böleni.`,
          `İkisini sağlayanlar: $${ok.join(', ')}$`,
          `Toplam: $${ans}$`,
        ],
      });
    },
    // P(1) and P(0) from P(ax + b)
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([2, 3]);
        const k = r.int(3, 6);
        const m = r.nz(-5, 5);
        const c = r.nz(-9, 9);
        const ans = (a - 1) ** k + m + c;
        return numQ({
          text: `$P(x) = (${poly([a, -1])})^{${k}} ${m < 0 ? '-' : '+'} ${Math.abs(m) === 1 ? "" : Math.abs(m)}x ${c < 0 ? '-' : '+'} ${Math.abs(c)}$ polinomunun katsayılar toplamı kaçtır?`,
          ans,
          wrong: [(-1) ** k + c, a ** k + m + c, m + c, ans + 1, (a - 1) * k + m + c],
          positive: false,
          sol: ['Katsayılar toplamı $P(1)$\'dir; açmaya gerek yok.', `$P(1) = (${a} - 1)^{${k}} ${m < 0 ? '-' : '+'} ${Math.abs(m)} ${c < 0 ? '-' : '+'} ${Math.abs(c)}$`, `$= ${(a - 1) ** k} ${m + c < 0 ? '-' : '+'} ${Math.abs(m + c)} = ${ans}$`],
        });
      }
      const Q = [r.pick([1, 2, -1]), r.nz(-5, 5), r.int(-6, 6)];
      if (lv === 2) {
        const b = r.nz(-4, 4);
        const inner = poly([1, b]);
        const zero = r.bool();
        const x0 = zero ? -b : 1 - b;
        const ans = ev(Q, x0);
        return numQ({
          text: `$P(${inner}) = ${poly(Q)}$ olduğuna göre $P(x)$ polinomunun ${zero ? 'sabit terimi' : 'katsayılar toplamı'} kaçtır?`,
          ans,
          wrong: [zero ? Q[2] : sum(Q), zero ? ev(Q, 1 - b) : ev(Q, -b), zero ? ev(Q, b) : ev(Q, 1 + b), -ans],
          positive: false,
          sol: [
            `${zero ? "Sabit terim $P(0)$'dır. Girdiyi $0$" : "Katsayılar toplamı $P(1)$'dir. Girdiyi $1$"} yap: $${inner} = ${zero ? 0 : 1}$, $x = ${x0}$`,
            `Sağ tarafta $x = ${x0}$ yaz: $${plug(Q, x0)} = ${ans}$`,
            `Yanıt: $P(${zero ? 0 : 1}) = ${ans}$`,
          ],
        });
      }
      const b = r.nz(-3, 3);
      const c = r.pick([2, 3]);
      const d = r.nz(-2, 2);
      const x0 = c + d - b;
      const ans = ev(Q, x0);
      return numQ({
        text: `$P(${poly([1, b])}) = ${poly(Q)}$ olduğuna göre $P(${poly([c, d])})$ polinomunun katsayılar toplamı kaçtır?`,
        ans,
        wrong: [ev(Q, 1 - b), ev(Q, c + d), sum(Q), ev(Q, d - b), -ans],
        positive: false,
        sol: [
          `$P(${poly([c, d])})$ polinomunun katsayılar toplamı için $x = 1$ yaz: $P(${c} ${d < 0 ? '-' : '+'} ${Math.abs(d)}) = P(${c + d})$`,
          `Girdiyi $${c + d}$ yap: $${poly([1, b])} = ${c + d}$, $x = ${x0}$`,
          `$P(${c + d}) = ${plug(Q, x0)} = ${ans}$`,
        ],
      });
    },
    // equal polynomials
    (r, lv) => {
      if (lv === 1) {
        const p = r.nz(-5, 5);
        const q = r.nz(-5, 5);
        const u = r.nz(-5, 5);
        const s = r.pick([2, 3, 4, -2, 5]);
        const t = r.nz(-6, 6);
        const k = r.nz(-7, 7);
        const a = s + p;
        const b = t - q;
        const c = k + u;
        const ans = a + b + c;
        const A = (v: string, x: number) => (x < 0 ? `(${v} + ${-x})` : `(${v} - ${x})`);
        const B = (v: string, x: number) => (x < 0 ? `(${v} - ${-x})` : `(${v} + ${x})`);
        return numQ({
          text: `$${A('a', p)}x^2 + ${B('b', q)}x ${k < 0 ? '-' : '+'} ${Math.abs(k)} = ${s}x^2 ${t < 0 ? '-' : '+'} ${Math.abs(t) === 1 ? "" : Math.abs(t)}x + ${A('c', u)}$ olduğuna göre $a + b + c$ kaçtır?`,
          ans,
          wrong: [s - p + t + q + k - u, s + t + k, a + b - c, ans + 2 * q],
          positive: false,
          sol: [`$x^2$: $${A('a', p)} = ${s}$, $a = ${a}$`, `$x$: $${B('b', q)} = ${t}$, $b = ${b}$`, `Sabit: $${A('c', u)} = ${k}$, $c = ${c}$`, `$a + b + c = ${ans}$`],
        });
      }
      if (lv === 2) {
        const p = r.nz(-5, 5);
        const a = r.nz(-6, 6);
        const b = a - p;
        const c = -p * a;
        if (c === 0 || b === 0) return numQ({ text: `$(x - 2)(x + a) = x^2 + bx - 6$ olduğuna göre $a + b$ kaçtır?`, ans: 4, wrong: [2, -4, 5, 6], sol: ['Sol tarafı aç: $x^2 + (a - 2)x - 2a$', '$-2a = -6$, $a = 3$; $b = a - 2 = 1$', '$a + b = 4$'] });
        const ans = a + b;
        return numQ({
          text: `$(${lin(p)})(x + a) = x^2 + bx ${c < 0 ? '-' : '+'} ${Math.abs(c)}$ olduğuna göre $a + b$ kaçtır?`,
          ans,
          wrong: [-a + b, a - b, a + p, c + b, -ans],
          positive: false,
          sol: [`Sol tarafı aç: $x^2 + (a ${p < 0 ? '+' : '-'} ${Math.abs(p)})x ${-p < 0 ? '-' : '+'} ${Math.abs(p)}a$`, `Sabit terimler: $${tex(-p)}a = ${c}$, $a = ${a}$`, `$x$'in katsayıları: $b = a ${p < 0 ? '+' : '-'} ${Math.abs(p)} = ${b}$`, `$a + b = ${ans}$`],
        });
      }
      const m = r.pick([2, 3, -1, 4]);
      const n = r.pick([1, -2, 3, -3]);
      const e = r.nz(-6, 6);
      const k = r.pick([2, 3, -1, -2]);
      const ans = e * k - m;
      return numQ({
        text: `$P(x) = ${m < 0 ? `(m + ${-m})` : `(m - ${m})`}x^3 + ${n < 0 ? `(n - ${-n})` : `(n + ${n})`}x^2 ${e < 0 ? '-' : '+'} ${Math.abs(e)}x - m$ birinci dereceden bir polinom olduğuna göre $P(${k})$ kaçtır?`,
        ans,
        wrong: [e * k + m, e * k, -e * k - m, e * k - m + n * k * k, ans + e],
        positive: false,
        sol: [`Birinci dereceden ise $x^3$ ve $x^2$ terimleri yok olmalı.`, `$m = ${m}$ ve $n = ${-n}$`, `$P(x) = ${poly([e, -m])}$`, `$P(${k}) = ${e} \\cdot ${par(k)} ${-m < 0 ? '-' : '+'} ${Math.abs(m)} = ${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Polinomlarda işlemler
const islem: Lesson = {
  id: 'tyt-polinom-islem',
  goal: 'Polinomları toplayıp çıkarabilir ve çarpabilir, sonucun derecesini ve istenen bir katsayıyı açmadan bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir bahçenin eni $x + 2$, boyu $x + 3$ metre. Çit için çevreyi, çim için alanı bilmen gerekir.\n\nÇevre toplamayla bulunur: $2(x + 2) + 2(x + 3) = 4x + 10$. Alan ise iki polinomun çarpımıdır. Bu derste polinomlarla işlem yapacaksın.`,
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [5, 0], C: [5, 4], D: [0, 4] },
        polys: [{ p: 'ABCD', fill: 'ok' }],
        segs: [
          { s: 'AB', label: 'x + 3' },
          { s: 'BC', label: 'x + 2' },
        ],
        hide: ['A', 'B', 'C', 'D'],
      },
    },
    {
      k: 'explain',
      text: `Aynı dereceli terimlere **benzer terim** denir. Yalnız benzer terimler toplanır: $3x^2 + 5x^2 = (3 + 5)x^2 = 8x^2$. $x^2$ ile $x$ toplanıp tek terim olmaz.\n\nÇıkarmada parantezin önündeki eksi, içindeki **her** terimin işaretini değiştirir.`,
      viz: { t: 'table', head: ['', '$x^3$', '$x^2$', '$x$', 'sabit'], rows: [['$P$', '$2$', '$0$', '$-1$', '$4$'], ['$Q$', '$1$', '$3$', '$0$', '$-5$'], ['$P + Q$', '$3$', '$3$', '$-1$', '$-1$']] },
      rule: 'Toplamada ve çıkarmada yalnız aynı dereceli terimlerin katsayıları toplanır ya da çıkarılır.',
    },
    {
      k: 'quiz',
      text: `$P(x) = 2x^3 - x + 4$ ve $Q(x) = x^3 + 3x^2 - 5$ olduğuna göre $P(x) - Q(x)$ hangisidir?`,
      options: ['$3x^3 + 3x^2 - x - 1$', '$x^3 - 3x^2 - x - 1$', '$x^3 + 3x^2 - x + 9$', '$x^3 - 3x^2 - x + 9$', '$x^3 - 3x^2 + x + 9$'],
      answer: 3,
      why: `$2x^3 - x^3 = x^3$; $0 - 3x^2 = -3x^2$; $-x - 0 = -x$; $4 - (-5) = 9$. $-1$ ile biten seçenek $-(-5)$ işlemini yanlış yapar. İlk seçenek $P + Q$'dur.`,
    },
    {
      k: 'explain',
      text: `Çarpmada her terim, öbür polinomun her terimiyle çarpılır. Kuvvetler toplanır: $x^m \\cdot x^n = x^{m + n}$.\n\nDikdörtgeni dört parçaya böl: $(x + 3)(x + 2) = x^2 + 2x + 3x + 6 = x^2 + 5x + 6$. Sürgüyle $x$'i değiştir; parçaların toplamı hep alanı verir.`,
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: 2, max: 6, value: 4 },
        view: (v) => areaModel(v, 3, 2, true),
        caption: (v) => `$${v * v} + ${3 * v} + ${2 * v} + 6 = ${(v + 3) * (v + 2)}$ ve $(${v} + 3)(${v} + 2) = ${(v + 3) * (v + 2)}$`,
      },
      rule: 'Çarpmada her terim her terimle çarpılır: $x^m \\cdot x^n = x^{m + n}$. Sonra benzer terimler toplanır.',
    },
    {
      k: 'example',
      text: `$(2x - 1)(x^2 + 3x - 2)$ çarpımını bul.`,
      lines: [
        '$2x$ ile her terimi çarp: $2x^3 + 6x^2 - 4x$',
        '$-1$ ile her terimi çarp: $-x^2 - 3x + 2$',
        'Benzer terimleri topla: $x^2$ terimleri $6x^2 - x^2 = 5x^2$',
        '$x$ terimleri: $-4x - 3x = -7x$',
        'Sonuç: $2x^3 + 5x^2 - 7x + 2$',
      ],
    },
    {
      k: 'explain',
      text: `Çarpımda en büyük kuvvet, iki baş terimin çarpımından gelir: $2x^3 \\cdot 5x^2 = 10x^5$. Bu yüzden derece toplanır.\n\n$P^3$ üç kez çarpımdır: derece $3$ katına çıkar. $P(x^2)$'de her $x$ yerine $x^2$ gelir: derece $2$ katına çıkar.`,
      rule: '$\\text{der}(P \\cdot Q) = \\text{der}\\,P + \\text{der}\\,Q$, $\\text{der}(P^k) = k \\cdot \\text{der}\\,P$, $\\text{der}\\,P(x^k) = k \\cdot \\text{der}\\,P$.',
    },
    {
      k: 'quiz',
      text: `$\\text{der}\\,P = 3$ ve $\\text{der}\\,Q = 2$ olduğuna göre $\\text{der}(P \\cdot Q) + \\text{der}(P + Q) + \\text{der}(P^2)$ kaçtır?`,
      options: ['$17$', '$11$', '$14$', '$12$', '$15$'],
      answer: 2,
      why: `$\\text{der}(P \\cdot Q) = 3 + 2 = 5$. $P + Q$'da en büyük terim $P$'den gelir: $3$. $\\text{der}(P^2) = 2 \\cdot 3 = 6$. Toplam $14$. $17$ yanıtı $P^2$ için $3^2 = 9$ alır.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Toplamda derece **düşebilir**. Baş terimler birbirini götürürse büyük kuvvet kaybolur:\n\n$(x^2 + 1) + (-x^2 + 3x) = 3x + 1$\n\nİki ikinci dereceden polinomun toplamı birinci derecedir. Bu yüzden $\\text{der}(P + Q)$ en çok büyük olanın derecesidir; daha küçük de olabilir.`,
    },
    {
      k: 'input',
      text: `$(x^2 - 2x + 3)(2x + 5)$ çarpımında $x$'in katsayısı kaçtır?`,
      answer: -4,
      hints: ['Bütün çarpımı açmana gerek yok. Hangi çarpımlar $x$ verir?', '$x$ terimi iki yoldan gelir: $(-2x) \\cdot 5$ ve $3 \\cdot 2x$.'],
      solution: `$(-2x) \\cdot 5 = -10x$ ve $3 \\cdot 2x = 6x$. Toplam $-4x$. Yanıt: $-4$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1000 dolayı',
      who: 'el-Kerecî',
      text: `Kerecî polinomları sayılar gibi topladı, çıkardı ve çarptı. $x$, $x^2$, $x^3$ kuvvetlerini basamaklar gibi düşündü.\n\nBugün senin yaptığın tablo hesabı, aynı katsayıları alt alta yazıp işlem yapma fikridir.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `- Kare bir kâğıdın köşelerinden $x$ kadar kesip kutu yaparsın; hacim $x(20 - 2x)^2$ gibi bir çarpımdır.\n- Bilgisayar ekranındaki yazı tipleri, katsayıları belli üçüncü dereceden polinom eğrileriyle çizilir.\n- Faiz hesabında $(1 + r)^n$ açılımı bir polinomdur.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Toplama ve çıkarmada benzer terimlerin katsayıları işleme girer.\n- Çarpmada her terim her terimle çarpılır; kuvvetler toplanır.\n- $\\text{der}(P \\cdot Q) = \\text{der}\\,P + \\text{der}\\,Q$; $\\text{der}(P^k) = k \\cdot \\text{der}\\,P$.\n\nKarıştırma: Çarpımda dereceler toplanır; toplamda derece en çok büyük olanınkidir.`,
    },
  ],
  gens: [
    // sum and difference
    (r, lv) => {
      const P = [r.pick([1, 2, 3, -1]), r.int(-4, 4), r.nz(-5, 5), r.nz(-6, 6)];
      const Q = [r.pick([1, 2, -2]), r.nz(-4, 4), r.int(-4, 4), r.nz(-6, 6)];
      const [u, v] = lv === 1 ? [1, 1] : lv === 2 ? [1, -1] : [2, -3];
      const R = add(scale(P, u), scale(Q, v));
      const show = (c: number[]) => `$${poly(c)}$`;
      const right = show(R);
      const flipLast = [...R];
      flipLast[3] = u * P[3] - v * Q[3];
      const flipX = [...R];
      flipX[2] = u * P[2] - v * Q[2];
      const flipX2 = [...R];
      flipX2[1] = u * P[1] - v * Q[1];
      const name = lv === 1 ? 'P(x) + Q(x)' : lv === 2 ? 'P(x) - Q(x)' : '2P(x) - 3Q(x)';
      return mcq({
        text: `$P(x) = ${poly(P)}$ ve $Q(x) = ${poly(Q)}$ olduğuna göre $${name}$ hangisidir?`,
        right,
        wrong: others(right, [show(add(scale(P, u), scale(Q, -v))), show(flipLast), show(flipX), show(add(scale(P, -u), scale(Q, -v))), show(add(P, scale(Q, v))), show(add(scale(P, u), Q)), show(flipX2), show(add(R, [0, 0, 0, 2]))]),
        sol: [
          lv === 1 ? 'Benzer terimlerin katsayılarını topla.' : lv === 2 ? '$Q$\'nun her teriminin işaretini değiştir, sonra benzer terimleri topla.' : '$P$\'nin katsayılarını $2$ ile, $Q$\'nunkileri $-3$ ile çarp; sonra benzer terimleri topla.',
          `$x^3$: $${R[0]}$, $x^2$: $${R[1]}$, $x$: $${R[2]}$, sabit: $${R[3]}$`,
          `Sonuç: ${right}`,
        ],
      });
    },
    // one coefficient of a product
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([1, 2, 3, -2]);
        const b = r.nz(-6, 6);
        const c = r.pick([1, 2, -1, 3]);
        const d = r.nz(-6, 6);
        const ans = a * d + b * c;
        return numQ({
          text: `$(${poly([a, b])})(${poly([c, d])})$ çarpımında $x$'in katsayısı kaçtır?`,
          ans,
          wrong: [a * c, b * d, a * d, b * c, a * d - b * c],
          positive: false,
          sol: [`$x$ terimi iki çarpımdan gelir: $${poly([a, 0])} \\cdot ${par(d)}$ ve $${par(b)} \\cdot ${poly([c, 0])}$`, `$${a * d} + ${par(b * c)} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const P = [r.pick([1, 2, -1]), r.nz(-5, 5), r.nz(-6, 6)];
        const d = r.pick([1, 2, 3, -2]);
        const e = r.nz(-5, 5);
        const R = mul(P, [d, e]);
        const sq = r.bool();
        const ans = sq ? R[1] : R[2];
        return numQ({
          text: `$(${poly(P)})(${poly([d, e])})$ çarpımında $x^{${sq ? 2 : 1}}$ teriminin katsayısı kaçtır?`.replace('x^{1}', 'x'),
          ans,
          wrong: sq ? [P[0] * e, P[1] * d, P[0] * e - P[1] * d, R[2], R[0]] : [P[1] * e, P[2] * d, P[1] * e - P[2] * d, R[1], R[3]],
          positive: false,
          sol: sq
            ? [`$x^2$ iki yoldan gelir: $${poly([P[0], 0, 0])} \\cdot ${par(e)}$ ve $${poly([P[1], 0])} \\cdot ${poly([d, 0])}$`, `$${P[0] * e} + ${par(P[1] * d)} = ${ans}$`]
            : [`$x$ iki yoldan gelir: $${poly([P[1], 0])} \\cdot ${par(e)}$ ve $${par(P[2])} \\cdot ${poly([d, 0])}$`, `$${P[1] * e} + ${par(P[2] * d)} = ${ans}$`],
        });
      }
      const b = r.nz(-4, 4);
      const c = r.nz(-5, 5);
      const d = r.nz(-4, 4);
      const e = r.nz(-5, 5);
      const ans = e + b * d + c;
      return numQ({
        text: `$(${poly([1, b, c])})(${poly([1, d, e])})$ çarpımında $x^2$ teriminin katsayısı kaçtır?`,
        ans,
        wrong: [b * d, e + c, b + d, e * c + b * d, ans - 2 * b * d],
        positive: false,
        sol: ['$x^2$ üç yoldan gelir: $x^2 \\cdot$ sabit, $x \\cdot x$ ve sabit $\\cdot\\, x^2$.', `$1 \\cdot ${par(e)} + ${par(b)} \\cdot ${par(d)} + ${par(c)} \\cdot 1$`, `$= ${e} + ${par(b * d)} + ${par(c)} = ${ans}$`],
      });
    },
    // degrees
    (r, lv) => {
      if (lv === 1) {
        const m = r.int(2, 6);
        const n = r.pick(range(1, 6).filter((x) => x !== m));
        const ans = m + n + Math.max(m, n);
        return numQ({
          text: `$\\text{der}\\,P = ${m}$ ve $\\text{der}\\,Q = ${n}$ olduğuna göre $\\text{der}(P \\cdot Q) + \\text{der}(P + Q)$ kaçtır?`,
          ans,
          wrong: [2 * (m + n), m * n + Math.max(m, n), m + n + Math.min(m, n), m * n + m + n],
          sol: [`$\\text{der}(P \\cdot Q) = ${m} + ${n} = ${m + n}$`, `$P + Q$'da derece büyük olanınkidir: $${Math.max(m, n)}$`, `Toplam: $${ans}$`],
        });
      }
      if (lv === 2) {
        const m = r.int(2, 5);
        const n = r.int(1, 4);
        const k = r.int(2, 3);
        const j = r.int(2, 3);
        const ans = k * m + j * n;
        return numQ({
          text: `$\\text{der}\\,P = ${m}$ ve $\\text{der}\\,Q = ${n}$ olduğuna göre $P^{${k}}(x) \\cdot Q(x^{${j}})$ polinomunun derecesi kaçtır?`,
          ans,
          wrong: [m ** k + n * j, k * m + n, m + j * n, k * m * j * n, m + n + k + j],
          sol: [`$\\text{der}(P^{${k}}) = ${k} \\cdot ${m} = ${k * m}$`, `$\\text{der}\\,Q(x^{${j}}) = ${j} \\cdot ${n} = ${j * n}$`, `Çarpımda dereceler toplanır: $${k * m} + ${j * n} = ${ans}$`],
        });
      }
      const p = r.int(2, 6);
      const q = r.pick(range(1, 6).filter((x) => x !== p));
      const A = 2 * p + q;
      const B = p + 2 * q;
      const ask = r.bool();
      return numQ({
        text: `$\\text{der}[P^2(x) \\cdot Q(x)] = ${A}$ ve $\\text{der}[P(x) \\cdot Q^2(x)] = ${B}$ olduğuna göre $\\text{der}\\,${ask ? 'P' : 'Q'}$ kaçtır?`,
        ans: ask ? p : q,
        wrong: [ask ? q : p, (A + B) / 3, A - B, Math.round(A / 2), p + q],
        sol: [`$\\text{der}\\,P = p$, $\\text{der}\\,Q = q$ de: $2p + q = ${A}$ ve $p + 2q = ${B}$`, `Toplarsan $3(p + q) = ${A + B}$, yani $p + q = ${(A + B) / 3}$`, `Çıkarırsan $p - q = ${A - B}$`, `$p = ${p}$, $q = ${q}$. Yanıt: $${ask ? p : q}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Polinom bölmesi ve kalan teoremi
const bolme: Lesson = {
  id: 'tyt-polinom-bolme',
  goal: 'Bir polinomu bölebilir, kalanı bölme yapmadan kalan teoremiyle bulabilir ve $(x - a)(x - b)$ ile bölümden kalanı hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$17$'yi $5$'e böl: bölüm $3$, kalan $2$. Bunu tek satırda yazarsın: $17 = 5 \\cdot 3 + 2$. Kalan bölenden küçüktür; yoksa bir kez daha bölerdin.\n\nPolinomlar da böyle bölünür. Burada "küçük" sözü dereceyle ölçülür.`,
      viz: { t: 'formula', tex: '17 = 5 \\cdot 3 + 2 \\qquad P(x) = B(x) \\cdot Q(x) + K(x)' },
    },
    {
      k: 'explain',
      text: `$P(x)$ **bölünen**, $B(x)$ **bölen** olsun. **Bölüm** $Q(x)$ ve **kalan** $K(x)$ için:\n\n$$P(x) = B(x) \\cdot Q(x) + K(x)$$\n\nKalanın derecesi bölenin derecesinden küçüktür. Birinci dereceden bir bölenin kalanı bir sabittir.`,
      rule: '$P(x) = B(x) \\cdot Q(x) + K(x)$ ve $\\text{der}\\,K < \\text{der}\\,B$.',
    },
    {
      k: 'example',
      text: `$x^2 + 5x + 7$ polinomunu $x + 2$ ile böl.`,
      viz: { t: 'table', head: ['Adım', 'Bölüme yaz', 'Çıkar', 'Kalan'], rows: [['1', '$x$', '$x(x + 2) = x^2 + 2x$', '$3x + 7$'], ['2', '$3$', '$3(x + 2) = 3x + 6$', '$1$']] },
      lines: [
        'Baş terimleri böl: $x^2 \\div x = x$. Bölüme $x$ yaz.',
        '$x(x + 2) = x^2 + 2x$. Bunu çıkar: $3x + 7$ kalır.',
        'Yine baş terimleri böl: $3x \\div x = 3$. Bölüme $3$ yaz.',
        '$3(x + 2) = 3x + 6$. Bunu çıkar: $1$ kalır.',
        'Kalanın derecesi $0$, bölenin $1$: durursun. Bölüm $x + 3$, kalan $1$.',
        'Denetle: $(x + 2)(x + 3) + 1 = x^2 + 5x + 7$.',
      ],
    },
    {
      k: 'explain',
      tag: 'neden',
      text: `$P(x)$'i $x - a$ ile böl: $P(x) = (x - a) \\cdot Q(x) + K$. Kalan bir sabittir.\n\nŞimdi $x = a$ koy. $(a - a) \\cdot Q(a) = 0$ olur; geriye yalnız $K$ kalır: $K = P(a)$. Kalanı bulmak için bölme yapmana gerek yok.`,
      viz: { t: 'formula', tex: 'P(a) = \\underbrace{(a - a)}_{0} \\cdot Q(a) + K = K' },
      rule: 'Kalan teoremi: $P(x)$\'in $x - a$ ile bölümünden kalan $P(a)$\'dır.',
    },
    {
      k: 'quiz',
      text: `$P(x) = x^3 - 2x^2 + 4$ polinomunun $x - 2$ ile bölümünden kalan kaçtır?`,
      options: ['$-12$', '$0$', '$20$', '$4$', '$2$'],
      answer: 3,
      why: `$x - 2 = 0$ ise $x = 2$. $P(2) = 8 - 8 + 4 = 4$. $-12$ yanıtı $P(-2)$'yi hesaplar; bölenin kökü $-2$ değil, $2$'dir.`,
    },
    {
      k: 'explain',
      text: `Bölen $ax + b$ ise kalanı bulmak için böleni sıfır yapan $x$'i koy: $ax + b = 0$, $x = -\\frac{b}{a}$.\n\nÖrnek: $P(x)$'in $2x - 1$ ile bölümünden kalan $P\\left(\\frac{1}{2}\\right)$'dir. Neden aynı? $x = \\frac{1}{2}$ koyunca bölen sıfırlanır, geriye kalan kalır.`,
      rule: '$P(x)$\'in $ax + b$ ile bölümünden kalan $P\\left(-\\frac{b}{a}\\right)$\'dır: böleni sıfır yapan değer yazılır.',
    },
    {
      k: 'input',
      text: `$P(x) = 2x^3 + mx - 3$ polinomunun $x + 1$ ile bölümünden kalan $4$ olduğuna göre $m$ kaçtır?`,
      answer: -9,
      hints: ['Bölen $x + 1$; onu sıfır yapan $x$ değeri nedir?', '$x = -1$ için $P(-1) = 4$ olmalı: $-2 - m - 3 = 4$.'],
      solution: `$P(-1) = 2 \\cdot (-1) + m \\cdot (-1) - 3 = -5 - m$. $-5 - m = 4$ ise $m = -9$. Yanıt: $-9$`,
    },
    {
      k: 'explain',
      text: `Kalan $0$ ise bölme tam çıkar: $P(x) = (x - a) \\cdot Q(x)$. O zaman $x - a$, $P(x)$'in bir **çarpanıdır**.\n\nKalan teoremiyle birleşince: $P(a) = 0$ ise $x - a$ bir çarpandır; tersine, $x - a$ çarpansa $P(a) = 0$'dır.`,
      rule: 'Çarpan teoremi: $P(a) = 0 \\iff x - a$, $P(x)$\'in bir çarpanıdır ($P$ bu çarpana tam bölünür).',
    },
    {
      k: 'explain',
      text: `Bölen $(x - a)(x - b)$ ise ikinci derecedendir; kalan en çok birinci derecedendir: $K(x) = mx + n$.\n\n$P(x) = (x - a)(x - b) \\cdot Q(x) + mx + n$ yaz. $x = a$ koy: $P(a) = ma + n$. $x = b$ koy: $P(b) = mb + n$. İki denklemden $m$ ve $n$ çıkar.`,
      rule: '$(x - a)(x - b)$ ile bölümden kalan $mx + n$ biçimindedir: $P(a) = ma + n$ ve $P(b) = mb + n$.',
    },
    {
      k: 'quiz',
      text: `$P(x)$'in $x - 1$ ile bölümünden kalan $5$, $x + 2$ ile bölümünden kalan $-1$'dir. $P(x)$'in $(x - 1)(x + 2)$ ile bölümünden kalan nedir?`,
      options: ['$5x - 1$', '$x + 4$', '$2x - 1$', '$2x + 3$', '$-2x + 7$'],
      answer: 3,
      why: `Kalan $mx + n$: $P(1) = m + n = 5$ ve $P(-2) = -2m + n = -1$. Çıkarınca $3m = 6$, $m = 2$, $n = 3$. Kalan $2x + 3$. $5x - 1$ iki kalanı katsayı sanır.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1804 – 1819',
      who: 'Paolo Ruffini ve William Horner',
      text: `Bir polinomu $x - a$ ile bölmenin kısa bir tablo yöntemini İtalyan Ruffini 1804'te, İngiliz Horner 1819'da yayımladı.\n\nYöntem yalnız katsayılarla çalışır; $x$'leri hiç yazmaz. Bugün bilgisayarlar $P(a)$ değerini hâlâ bu yolla hesaplar, çünkü en az çarpma işlemini gerektirir.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `- Bilgisayar ağlarında hatalı veri, polinom bölmesinden kalanla yakalanır. Veriye bir "kalan" eklenir; alıcı bölünce kalan tutmazsa veri bozuktur.\n- QR kodlar, yırtılsa bile okunabilmek için polinom bölmesine dayanan hata düzeltme kullanır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $P(x) = B(x) \\cdot Q(x) + K(x)$, $\\text{der}\\,K < \\text{der}\\,B$.\n- $x - a$ ile bölümden kalan $P(a)$; $ax + b$ ile kalan $P\\left(-\\frac{b}{a}\\right)$.\n- $P(a) = 0$ ise $x - a$ bir çarpandır.\n- $(x - a)(x - b)$ ile kalan $mx + n$.\n\nKarıştırma: $x - 2$ ile kalan $P(2)$'dir, $P(-2)$ değil.`,
    },
  ],
  gens: [
    // the remainder theorem
    (r, lv) => {
      const P = [r.pick([1, 2, -1]), r.int(-4, 4), r.nz(-5, 5), r.int(-6, 6)];
      if (lv < 3) {
        const a = lv === 1 ? r.nz(-3, 3) : r.pick([-2, -1, 1, 2]);
        if (lv === 1) {
          const ans = ev(P, a);
          return numQ({
            text: `$P(x) = ${poly(P)}$ polinomunun $${lin(a)}$ ile bölümünden kalan kaçtır?`,
            ans,
            wrong: [ev(P, -a), ev(P, 0), sum(P), ev(P, a) - P[3]],
            positive: false,
            sol: [`Böleni sıfır yapan değer: $${lin(a)} = 0$, $x = ${a}$`, `Kalan $P(${a}) = ${plug(P, a)} = ${ans}$`],
          });
        }
        // divisor 2x - a with a odd: the value at a / 2 is a fraction; use P with even coefficients
        const Q = [r.pick([8, -8]), r.pick([4, -4, 12, 0]), r.nz(-3, 3) * 2, r.int(-5, 5)];
        const s = r.pick([1, -1]);
        const x0 = s / 2;
        const ans = ev(Q, x0);
        return numQ({
          text: `$P(x) = ${poly(Q)}$ polinomunun $${poly([2, -s])}$ ile bölümünden kalan kaçtır?`,
          ans,
          wrong: [ev(Q, -x0), ev(Q, s), ev(Q, -s), Q[3]],
          positive: false,
          sol: [`Böleni sıfır yapan değer: $${poly([2, -s])} = 0$, $x = ${s < 0 ? '-' : ''}\\frac{1}{2}$`, `Kalan $P\\left(${s < 0 ? '-' : ''}\\frac{1}{2}\\right)$`, `$= ${ev([Q[0], 0, 0, 0], x0)} + ${par(ev([Q[1], 0, 0], x0))} + ${par(Q[2] * x0)} + ${par(Q[3])} = ${tex(ans)}$`],
        });
      }
      const b = r.nz(-3, 3);
      const t = r.int(-3, 4);
      const x0 = t - b;
      const ans = ev(P, x0);
      return numQ({
        text: `$P(${poly([1, b])}) = ${poly(P)}$ olduğuna göre $P(x)$ polinomunun $${lin(t)}$ ile bölümünden kalan kaçtır?`,
        ans,
        wrong: [ev(P, t), ev(P, -x0), ev(P, t + b), sum(P)],
        positive: false,
        sol: [`$P(x)$'in $${lin(t)}$ ile bölümünden kalan $P(${t})$${ek(t, 'dir')}.`, `Girdiyi $${t}$ yap: $${poly([1, b])} = ${t}$, $x = ${x0}$`, `$P(${t}) = ${plug(P, x0)} = ${ans}$`],
      });
    },
    // a parameter from a remainder
    (r, lv) => {
      if (lv < 3) {
        const a = r.nz(-3, 3);
        const m = r.int(-6, 6);
        const lead = r.pick([1, 2, -1]);
        const c = r.int(-6, 6);
        const full = lv === 1;
        const k = full ? 0 : r.int(-8, 8);
        // P(x) = lead·x³ + m·x² + c·x + d, with P(a) = k
        const d = k - (lead * a ** 3 + m * a * a + c * a);
        const P = (mm: number) => [lead, mm, c, d];
        return numQ({
          text: full
            ? `$P(x) = ${poly([lead, 0, 0, 0])} + mx^2 ${tail([c, d])}$ polinomu $${lin(a)}$ ile tam bölünebildiğine göre $m$ kaçtır?`
            : `$P(x) = ${poly([lead, 0, 0, 0])} + mx^2 ${tail([c, d])}$ polinomunun $${lin(a)}$ ile bölümünden kalan $${k}$ olduğuna göre $m$ kaçtır?`,
          ans: m,
          wrong: [-m, (k - ev(P(0), -a)) / (a * a), m + 1, m - 1].filter(Number.isInteger),
          positive: false,
          sol: [
            `Kalan $P(${a})$${ek(a, 'dir')} ve $${k}$ olmalı.`,
            `$P(${a}) = ${ev(P(0), a)} + ${a * a === 1 ? '' : a * a}m = ${k}$`,
            a * a === 1 ? `$m = ${m}$` : `$${a * a}m = ${k - ev(P(0), a)}$, $m = ${m}$`,
          ],
        });
      }
      const m = r.nz(-4, 4);
      const n = r.nz(-5, 5);
      const c = r.nz(-4, 4);
      // P(x) = x³ + m·x² + n·x + c; remainders by x - 1 and x + 1
      const r1 = 1 + m + n + c;
      const r2 = -1 + m - n + c;
      const ans = m * n;
      return numQ({
        text: `$P(x) = x^3 + mx^2 + nx ${c < 0 ? '-' : '+'} ${Math.abs(c)}$ polinomunun $x - 1$ ile bölümünden kalan $${r1}$, $x + 1$ ile bölümünden kalan $${r2}$ olduğuna göre $m \\cdot n$ kaçtır?`,
        ans,
        wrong: [m + n, -ans, m * m, (m + 1) * n, m * (n - 1)],
        positive: false,
        sol: [`$P(1) = 1 + m + n ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${r1}$, yani $m + n = ${m + n}$`, `$P(-1) = -1 + m - n ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${r2}$, yani $m - n = ${m - n}$`, `Toplayınca $2m = ${2 * m}$: $m = ${m}$, $n = ${n}$`, `$m \\cdot n = ${ans}$`],
      });
    },
    // the remainder by (x - a)(x - b)
    (r, lv) => {
      const show = (m: number, n: number) => `$${poly([m, n])}$`;
      if (lv < 3) {
        const a = lv === 1 ? 1 : r.nz(-3, 3);
        const b = lv === 1 ? -1 : r.pick(range(-3, 3).filter((x) => x !== a && x !== 0));
        const m = r.nz(-4, 4);
        const n = r.int(-5, 5);
        const ra = m * a + n;
        const rb = m * b + n;
        const div = lv === 1 ? 'x^2 - 1' : `(${lin(a)})(${lin(b)})`;
        const right = show(m, n);
        return mcq({
          text: `$P(x)$'in $${lin(a)}$ ile bölümünden kalan $${ra}$, $${lin(b)}$ ile bölümünden kalan $${rb}$${ek(rb, 'dir')}. $P(x)$'in $${div}$ ile bölümünden kalan nedir?`,
          right,
          wrong: others(right, [show(ra, rb), show(-m, n), show(m, -n), show(n, m), show(rb, ra), `$${ra + rb}$`, show(m, ra)]),
          sol: [`Kalan $mx + n$ biçimindedir.`, `$P(${a}) = ${cm(a)}m + n = ${ra}$ ve $P(${b}) = ${cm(b)}m + n = ${rb}$`, `Çıkar: $${a - b}m = ${ra - rb}$, $m = ${m}$; sonra $n = ${n}$`, `Kalan: ${right}`],
        });
      }
      const a = r.nz(-3, 3);
      const b = r.pick(range(-3, 3).filter((x) => x !== a));
      const r1 = r.nz(-6, 6);
      const r2 = r.nz(-5, 5);
      const right = show(r2, r1 - a * r2);
      return mcq({
        text: `$P(x)$'in $${lin(a)}$ ile bölümünden bölüm $Q(x)$, kalan $${r1}$${ek(r1, 'dir')}. $Q(x)$'in $${lin(b)}$ ile bölümünden kalan $${r2}$${ek(r2, 'dir')}. $P(x)$'in $(${lin(a)})(${lin(b)})$ ile bölümünden kalan nedir?`,
        right,
        wrong: others(right, [show(r2, r1), show(r1, r2), show(r2, r1 + a * r2), show(r2, r1 - b * r2), `$${r1 + r2}$`, show(-r2, r1 - a * r2)]),
        sol: [
          `$P(x) = (${lin(a)})Q(x) ${r1 < 0 ? '-' : '+'} ${Math.abs(r1)}$ ve $Q(x) = (${lin(b)})T(x) ${r2 < 0 ? '-' : '+'} ${Math.abs(r2)}$`,
          `Yerine yaz: $P(x) = (${lin(a)})(${lin(b)})T(x) ${r2 < 0 ? '-' : '+'} ${Math.abs(r2) === 1 ? '' : Math.abs(r2)}(${lin(a)}) ${r1 < 0 ? '-' : '+'} ${Math.abs(r1)}$`,
          `İlk terim tam bölünür. Kalan: $${cm(r2)}(${lin(a)}) ${r1 < 0 ? '-' : '+'} ${Math.abs(r1)} = ${poly([r2, r1 - a * r2])}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Polinomları çarpanlara ayırma
/** the expanded coefficients of (x - r1)(x - r2)... */
const fromRoots = (rs: number[]): number[] => rs.reduce((acc, r0) => mul(acc, [1, -r0]), [1]);

const carpan: Lesson = {
  id: 'tyt-polinom-carpan',
  goal: 'Kök ile çarpan arasındaki bağı kullanarak üçüncü dereceden bir polinomu çarpanlarına ayırabilir, köklerini bulur ve grafikte yerlerini yorumlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$x^3 - 6x^2 + 11x - 6 = 0$ denklemini çözmek zor görünür. Ama aynı ifade $(x - 1)(x - 2)(x - 3)$ diye de yazılabilir.\n\nÇarpım sıfırsa çarpanlardan en az biri sıfırdır. O zaman kökler hemen görünür: $1$, $2$ ve $3$. Bu derste bu yazılışı bulmayı öğreneceksin.`,
      viz: { t: 'formula', tex: 'x^3 - 6x^2 + 11x - 6 = (x - 1)(x - 2)(x - 3)' },
    },
    {
      k: 'explain',
      text: `$P(a) = 0$ olan $a$ sayısına $P$'nin **kökü** denir. Çarpan teoremine göre $a$ bir kökse $x - a$ bir çarpandır; tersi de doğrudur.\n\nGrafikte kökler, $y = P(x)$ eğrisinin $x$ eksenini kestiği yerlerdir; çünkü orada $y = 0$ olur.`,
      viz: {
        t: 'plot',
        x: [-0.5, 4],
        y: [-3, 3],
        tick: 1,
        fns: [{ f: (x) => (x - 1) * (x - 2) * (x - 3), label: 'y = (x − 1)(x − 2)(x − 3)' }],
        pts: [
          { x: 1, y: 0, label: '1', tone: 'ok' },
          { x: 2, y: 0, label: '2', tone: 'ok' },
          { x: 3, y: 0, label: '3', tone: 'ok' },
        ],
      },
      rule: '$a$ bir kök $\\iff$ $P(a) = 0$ $\\iff$ $x - a$ bir çarpan. Kökler grafiğin $x$ eksenini kestiği yerlerdir.',
    },
    {
      k: 'quiz',
      text: `$P(x) = (x - 2)(x + 3)(2x - 1)$ polinomunun köklerinin toplamı kaçtır?`,
      options: ['$\\frac{1}{2}$', '$-\\frac{1}{2}$', '$0$', '$-\\frac{3}{2}$', '$-1$'],
      answer: 1,
      why: `Her çarpanı sıfıra eşitle: $x = 2$, $x = -3$, $x = \\frac{1}{2}$. Toplam $-\\frac{1}{2}$. $0$ yanıtı $2x - 1$'in kökünü $1$ sanır; $\\frac{1}{2}$ ise bütün işaretleri ters alır.`,
    },
    {
      k: 'explain',
      tag: 'neden',
      text: `Katsayıları tam sayı ve baş katsayısı $1$ olan $P(x) = x^3 + bx^2 + cx + d$ polinomunun tam sayı kökü $a$ olsun.\n\n$a^3 + ba^2 + ca + d = 0$ ise $d = -a(a^2 + ba + c)$. Yani $d$, $a$'nın bir katıdır. Tam sayı kökleri sabit terimin bölenleri arasında ararsın.`,
      rule: 'Baş katsayısı $1$, katsayıları tam sayı olan bir polinomun tam sayı kökleri sabit terimin bölenleridir.',
    },
    {
      k: 'example',
      text: `$P(x) = x^3 - 2x^2 - 5x + 6$ polinomunu çarpanlarına ayır.`,
      lines: [
        'Sabit terim $6$. Denenecek sayılar: $\\pm 1, \\pm 2, \\pm 3, \\pm 6$.',
        '$P(1) = 1 - 2 - 5 + 6 = 0$. Demek ki $x - 1$ bir çarpan.',
        '$P(x)$\'i $x - 1$\'e böl: bölüm $x^2 - x - 6$, kalan $0$.',
        'Çarpımı $-6$, toplamı $-1$ olan sayılar $-3$ ve $2$: $x^2 - x - 6 = (x - 3)(x + 2)$.',
        '$P(x) = (x - 1)(x - 3)(x + 2)$. Kökler: $1$, $3$, $-2$.',
      ],
    },
    {
      k: 'quiz',
      text: `Aşağıdakilerden hangisi $P(x) = x^3 - 7x + 6$ polinomunun bir çarpanı **değildir**?`,
      options: ['$x - 1$', '$x + 3$', '$x - 2$', '$x + 2$', '$x^2 + x - 6$'],
      answer: 3,
      why: `$P(1) = 0$, $P(2) = 8 - 14 + 6 = 0$, $P(-3) = -27 + 21 + 6 = 0$. Ama $P(-2) = -8 + 14 + 6 = 12$. $x^2 + x - 6 = (x - 2)(x + 3)$ de bir çarpandır.`,
    },
    {
      k: 'explain',
      text: `Bir çarpan iki kez geçerse, örneğin $(x - 1)^2$, kök **çift katlıdır**. Grafik o noktada $x$ eksenine değer ama karşıya geçmez.\n\nSürgüde $P(x) = (x + 1)(x - 1)(x - c)$ var. $c$ değeri $1$ ya da $-1$ olunca iki kök birleşir.`,
      viz: {
        t: 'dyn',
        param: { label: '$c$', min: -2, max: 3, value: 2 },
        view: (v) => ({
          t: 'plot',
          x: [-3, 4],
          y: [-6, 6],
          tick: 1,
          fns: [{ f: (x) => (x + 1) * (x - 1) * (x - v), label: `y = (x + 1)(x − 1)(x ${v < 0 ? '+' : '−'} ${Math.abs(v)})`.replace('(x − 0)', 'x') }],
          pts: [...new Set([-1, 1, v])].map((x) => ({ x, y: 0, tone: (x === v && Math.abs(v) === 1 ? 'warn' : 'ok') as 'warn' | 'ok' })),
        }),
        caption: (v) => (Math.abs(v) === 1 ? `$c = ${v}$: $(x ${v < 0 ? '+' : '-'} 1)^2$ çarpanı var. Grafik $x = ${v}$'de eksene değip geri döner.` : `Üç farklı kök: $-1$, $1$, $${v}$. Grafik ekseni üç yerde keser.`),
      },
      rule: '$(x - a)^2$ çarpanı varsa $a$ çift katlı köktür: grafik $x = a$\'da eksene değer ama kesmez.',
    },
    {
      k: 'input',
      text: `$P(x) = x^3 + ax^2 - 4x + 12$ polinomunun bir kökü $2$ olduğuna göre $a$ kaçtır?`,
      answer: -3,
      hints: ['$2$ bir kökse $P(2) = 0$ olur.', '$8 + 4a - 8 + 12 = 0$'],
      solution: `$P(2) = 8 + 4a - 8 + 12 = 4a + 12 = 0$, yani $a = -3$. Denetle: $x^3 - 3x^2 - 4x + 12 = (x - 3)(x - 2)(x + 2)$. Yanıt: $-3$`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Her çarpan gerçek bir kök vermez. $x^2 + 4 = 0$ olamaz, çünkü bir sayının karesi negatif değildir.\n\n$(x - 2)(x^2 + 4)$ üçüncü derecedendir ama tek gerçek kökü vardır: $2$. Kök sayısı dereceyi geçemez; ondan az olabilir.`,
      rule: 'Derecesi $n$ olan bir polinomun en çok $n$ gerçek kökü vardır. $x^2 + k$ ($k > 0$) çarpanı gerçek kök vermez.',
    },
    {
      k: 'quiz',
      text: `$P(x) = (x - 2)^2(x^2 - 9)(x^2 + 1)$ polinomunun kaç farklı gerçek kökü vardır?`,
      options: ['$7$', '$4$', '$3$', '$5$', '$2$'],
      answer: 2,
      why: `$(x - 2)^2$ yalnız $2$'yi verir. $x^2 - 9 = (x - 3)(x + 3)$: $3$ ve $-3$. $x^2 + 1$ gerçek kök vermez. Farklı kökler $2, 3, -3$: üç tane. $7$ derecedir; $4$ ise $2$'yi iki kez sayar.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1799',
      who: 'Carl Friedrich Gauss',
      text: `Gauss doktora tezinde şunu ispatladı: derecesi en az $1$ olan her polinomun karmaşık sayılarda bir kökü vardır.\n\nSonuç: $n$. dereceden bir polinom tam $n$ tane birinci dereceden çarpana ayrılır. Bu yüzden ikinci derecenin en çok iki, üçüncü derecenin en çok üç kökü olur.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `- $20 \\times 30$ cm'lik kartonun köşelerinden $x$ cm kesip kutu yaparsın: hacim $x(20 - 2x)(30 - 2x)$. Kökler $0$, $10$, $15$; kutu yalnız $0 < x < 10$ için olur.\n- Atılan bir topun yere düştüğü an, yükseklik polinomunun köküdür.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $a$ kök $\\iff$ $P(a) = 0$ $\\iff$ $x - a$ çarpan.\n- Tam sayı kökleri sabit terimin bölenlerinde ara; bulunca böl, kalanı çarpanlara ayır.\n- Kökler grafiğin $x$ eksenini kestiği yerlerdir; çift katlı kökte grafik eksene değer.\n\nKarıştırma: $(x + 3)$ çarpanının kökü $3$ değil, $-3$'tür.`,
    },
  ],
  gens: [
    // roots of a factored polynomial
    (r, lv) => {
      if (lv === 1) {
        const rs = r.shuffle(range(-5, 5).filter((x) => x !== 0)).slice(0, 3);
        const prod = r.bool();
        const ans = prod ? rs[0] * rs[1] * rs[2] : sum(rs);
        return numQ({
          text: `$P(x) = ${rs.map((x) => `(${lin(x)})`).join('')}$ polinomunun köklerinin ${prod ? 'çarpımı' : 'toplamı'} kaçtır?`,
          ans,
          wrong: [-ans, prod ? sum(rs) : rs[0] * rs[1] * rs[2], ans - 2 * rs[0], prod ? -rs[0] * rs[1] : ans - rs[2]],
          positive: false,
          sol: [`Her çarpanı sıfıra eşitle. Kökler: $${rs.join(', \\; ')}$`, prod ? `Çarpım: $${rs.map(par).join(' \\cdot ')} = ${ans}$` : `Toplam: $${ans}$`],
        });
      }
      if (lv === 2) {
        const [a, b, c] = r.shuffle(range(-4, 4).filter((x) => x !== 0)).slice(0, 3);
        const ans = a + b + c;
        return numQ({
          text: `$P(x) = (${lin(a)})^2(${lin(b)})^3(${lin(c)})$ polinomunun farklı köklerinin toplamı kaçtır?`,
          ans,
          wrong: [2 * a + 3 * b + c, -ans, 2 * a + b + c, a + 3 * b + c],
          positive: false,
          sol: ['Bir kök kaç kez tekrar ederse etsin, farklı kökler bir kez sayılır.', `Farklı kökler: $${a}, ${b}, ${c}$`, `Toplam: $${ans}$`],
        });
      }
      const a = r.int(1, 4);
      const k = r.pick([1, 2, 3, 4].filter((x) => x !== a));
      const m = r.int(1, 9);
      const shared = r.bool();
      const b = shared ? -k : r.pick(range(-5, 5).filter((x) => x !== a && Math.abs(x) !== k));
      const roots = new Set([a, k, -k, b]);
      const ans = roots.size;
      return numQ({
        text: `$P(x) = (${lin(a)})^2(x^2 - ${k * k})(x^2 + ${m})(${lin(b)})$ polinomunun kaç farklı gerçek kökü vardır?`,
        ans,
        wrong: [7, ans + 1, ans + 2, ans - 1, 5],
        sol: [`$(${lin(a)})^2$ yalnız $${a}$ kökünü verir.`, `$x^2 - ${k * k} = (${lin(k)})(${lin(-k)})$: $${k}$ ve $${-k}$`, `$x^2 + ${m}$ sıfır olamaz: gerçek kök yok.`, `$${lin(b)}$: $${b}$${shared ? '; bu kök zaten sayıldı' : ''}.`, `Farklı gerçek kökler: $${[...roots].join(', \\; ')}$. Sayısı: $${ans}$`],
      });
    },
    // a parameter from a root
    (r, lv) => {
      if (lv === 1) {
        const rt = r.nz(-3, 3);
        const m = r.nz(-5, 5);
        const b = r.nz(-6, 6);
        const c = -(rt ** 3 + m * rt * rt + b * rt);
        return numQ({
          text: `$P(x) = x^3 + mx^2 ${tail([b, c])}$ polinomunun bir kökü $${rt}$ olduğuna göre $m$ kaçtır?`,
          ans: m,
          wrong: [-m, m + 1, m - 1, 2 * m, m + rt],
          positive: false,
          sol: [`$${rt}$ kök ise $P(${rt}) = 0$.`, `$${par(rt)}^3 + m \\cdot ${par(rt)}^2 ${b * rt < 0 ? '-' : '+'} ${Math.abs(b * rt)} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = 0$`, `$${rt * rt === 1 ? '' : rt * rt}m ${rt ** 3 + b * rt + c < 0 ? '-' : '+'} ${Math.abs(rt ** 3 + b * rt + c)} = 0$, yani $m = ${m}$`],
        });
      }
      if (lv === 2) {
        const [p, s, t] = r.shuffle(range(-4, 4).filter((x) => x !== 0)).slice(0, 3);
        const P = fromRoots([p, s, t]);
        const ans = s * t;
        return numQ({
          text: `$P(x) = ${poly(P)}$ polinomunun bir kökü $${p}$ olduğuna göre diğer iki kökünün çarpımı kaçtır?`,
          ans,
          wrong: [s + t, -ans, p * s * t, P[3], ans + p],
          positive: false,
          sol: [`$${p}$ kök olduğundan $${lin(p)}$ bir çarpan.`, `$P(x)$'i $${lin(p)}$'e böl: bölüm $${poly(fromRoots([s, t]))}$`, `$${poly(fromRoots([s, t]))} = (${lin(s)})(${lin(t)})$`, `Diğer kökler $${s}$ ve $${t}$; çarpımları $${ans}$`],
        });
      }
      const t = r.pick([-3, -1, 2, 3, 4, 5].filter((x) => x !== 1 && x !== -2));
      const P = fromRoots([1, -2, t]);
      const [, a, b, c] = P;
      const ans = a + b;
      return numQ({
        text: `$P(x) = x^3 + ax^2 + bx ${c < 0 ? '-' : '+'} ${Math.abs(c)}$ polinomu $x - 1$ ve $x + 2$ ile tam bölünebildiğine göre $a + b$ kaçtır?`,
        ans,
        wrong: [a - b, a * b, -ans, ans + c, t],
        positive: false,
        sol: [
          `$P(1) = 0$: $1 + a + b ${c < 0 ? '-' : '+'} ${Math.abs(c)} = 0$, yani $a + b = ${-1 - c}$`,
          `Bu kadarı yeter; ama denetleyelim: $P(-2) = 0$ da sağlanmalı.`,
          `$-8 + 4a - 2b ${c < 0 ? '-' : '+'} ${Math.abs(c)} = 0$; iki denklemden $a = ${a}$, $b = ${b}$`,
          `$a + b = ${ans}$`,
        ],
      });
    },
    // which one is a factor?
    (r, lv) => {
      const rs = r.shuffle(range(-4, 4).filter((x) => x !== 0)).slice(0, 3);
      const P = fromRoots(rs);
      const isRoot = (x: number) => rs.includes(x);
      if (lv < 3) {
        const good = r.pick(rs);
        const right = `$${lin(good)}$`;
        const bad = [...r.shuffle([...rs.map((x) => -x), ...divisors(Math.abs(P[3])).flatMap((d) => [d, -d])]), ...range(-6, 6)].filter((x) => x !== 0 && !isRoot(x));
        return mcq({
          text: `Aşağıdakilerden hangisi $P(x) = ${poly(P)}$ polinomunun bir çarpanıdır?`,
          right,
          wrong: others(right, bad.map((x) => `$${lin(x)}$`)),
          hint: 'Bir seçenek $x - a$ ise $P(a) = 0$ olup olmadığına bak.',
          sol: [`$x - a$ çarpan ise $P(a) = 0$ olmalı.`, `$P(${good}) = ${plug(P, good)} = 0$`, `Diğer seçeneklerde $P$ sıfır olmuyor. Yanıt: ${right}`],
        });
      }
      const [u, v] = rs;
      const right = `$${poly(fromRoots([u, v]))}$`;
      const cands: string[] = [];
      for (const [s, t] of [
        [-u, -v],
        [u, -v],
        [-u, v],
        [u, rs[2] === -v ? v + 1 : -rs[2]],
        [-rs[2], v],
        [u + 1, v],
        [u, v - 1],
        [u + 2, v],
        [u, v + 2],
        [u - 1, v - 1],
        [-u, rs[2]],
      ]) {
        if (s === t || (isRoot(s) && isRoot(t))) continue;
        cands.push(`$${poly(fromRoots([s, t]))}$`);
      }
      return mcq({
        text: `$P(x) = ${poly(P)}$ polinomunun bir kökü $${rs[2]}$${ek(rs[2], 'dir')}. Aşağıdakilerden hangisi $P(x)$'in bir çarpanıdır?`,
        right,
        wrong: others(right, cands),
        sol: [
          `$${rs[2]}$ kök olduğundan $${lin(rs[2])}$ bir çarpan. $P(x)$'i ona böl.`,
          `Bölüm: $${poly(fromRoots([u, v]))}$`,
          `Bu ikinci dereceden çarpan $(${lin(u)})(${lin(v)})$ diye de yazılır.`,
          `Yanıt: ${right}`,
        ],
      });
    },
  ],
};

export default [polinom, islem, bolme, carpan] satisfies Lesson[];
