// AYT · İntegral
import type { Lesson, Plot, Rng } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, poly, simp, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** a negative number in brackets for a product: par(-3) = '(-3)' */
const par = (x: number): string => (x < 0 ? `(${tex(x)})` : tex(x));
/** wrong options: different from the right one and from each other */
const others = (right: string, cands: (string | null)[], n = 4): string[] => {
  const out: string[] = [];
  for (const c of cands) if (c !== null && c !== right && !out.includes(c)) out.push(c);
  return out.slice(0, n);
};
/** a power of x: '', 'x', 'x^{3}' */
const xp = (e: number): string => (e === 0 ? '' : e === 1 ? 'x' : `x^{${e}}`);
/** a term n/d · body without its sign: '\\frac{2}{3}x^{3}', 'x^{2}', '5x', '\\frac{1}{2}' */
function cterm(n: number, d: number, body: string): string {
  const f = simp(Math.abs(n), Math.abs(d));
  if (!body) return fr(f.n, f.d);
  if (f.d === 1) return `${f.n === 1 ? '' : f.n}${body}`;
  return `\\frac{${f.n}}{${f.d}}${body}`;
}
/** a polynomial with fraction coefficients: terms [numerator, denominator, power] */
function fpoly(terms: [number, number, number][]): string {
  let out = '';
  for (const [n, d, e] of terms) {
    if (n === 0) continue;
    const neg = n * d < 0;
    const t = cterm(n, d, xp(e));
    out += out ? ` ${neg ? '-' : '+'} ${t}` : `${neg ? '-' : ''}${t}`;
  }
  return out || '0';
}
/** n/d · (inner)^p: '\\frac{(2x + 1)^{6}}{12}', '-(3 - 2x)^{3}', '\\frac{5}{6}(x^2 + 1)^{4}' */
function cpow(n: number, d: number, inner: string, p: number): string {
  const f = simp(n, d);
  const a = Math.abs(f.n);
  const sign = f.n < 0 ? '-' : '';
  const pw = p === 1 ? `(${inner})` : `(${inner})^{${p}}`;
  if (f.d === 1) return `${sign}${a === 1 ? '' : a}${pw}`;
  if (a === 1) return `${sign}\\frac{${pw}}{${f.d}}`;
  return `${sign}\\frac{${a}}{${f.d}}${pw}`;
}
/** 'x + 3', 'x - 2', '2x - 1', '3 - 2x' */
const lin = (a: number, b: number): string => (a < 0 ? `${tex(b)} - ${a === -1 ? '' : tex(-a)}x` : poly([a, b]));
/** value of a polynomial (highest power first) */
const ev = (c: number[], x: number): number => c.reduce((s, k) => s * x + k, 0);
/** derivative of a polynomial (highest power first) */
const der = (c: number[]): number[] => c.slice(0, -1).map((k, i) => k * (c.length - 1 - i));
/** ' + 3', ' - 3' or '' after a term */
const cst = (c: number): string => (c === 0 ? '' : c > 0 ? ` + ${tex(c)}` : ` - ${tex(-c)}`);
/** pick until ok */
function until<T>(r: Rng, make: (r: Rng) => T, ok: (t: T) => boolean): T {
  for (let i = 0; i < 200; i++) {
    const t = make(r);
    if (ok(t)) return t;
  }
  return make(r);
}

// ---------------------------------------------------------------- Belirsiz integral
const tersTurev: Lesson = {
  id: 'ayt-ters-turev',
  goal: 'Ters türevin ne olduğunu, neden + C yazıldığını açıklayabilir, ∫ yazımını okuyabilir ve ∫xⁿ dx kuralını kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir aracın her andaki hızını biliyorsun. Araç şu an nerede?\n\nHız, konumun türevidir. Öyleyse türevi bilinen bir fonksiyonu geri bulmak gerekiyor. Yani türevin tersine gitmek: "Türevi $2x$ olan fonksiyon hangisi?"',
      viz: { t: 'formula', tex: "F'(x) = 2x \\quad \\Rightarrow \\quad F(x) = \\; ?" },
    },
    {
      k: 'explain',
      text: "$F'(x) = f(x)$ ise $F$ fonksiyonuna $f$ fonksiyonunun bir **ters türevi** (ilkel fonksiyonu) denir.\n\n$(x^2)' = 2x$ olduğu için $x^2$, $2x$ fonksiyonunun bir ters türevidir. $(x^3)' = 3x^2$ olduğu için $x^3$, $3x^2$ fonksiyonunun bir ters türevidir.",
      rule: "$F'(x) = f(x)$ ise $F$, $f$ fonksiyonunun bir ters türevidir. Denetlemek için ters türevin türevini al.",
    },
    {
      k: 'quiz',
      text: 'Hangisi $4x^3$ fonksiyonunun bir ters türevidir?',
      options: ['$12x^2$', '$x^4$', '$4x^4$', '$x^3$', '$\\frac{x^4}{4}$'],
      answer: 1,
      why: "$(x^4)' = 4x^3$. $12x^2$, $4x^3$ ifadesinin türevidir: tersine değil, ileri gidilmiş. $4x^4$ ifadesinin türevi $16x^3$ olur.",
    },
    {
      k: 'explain',
      text: '$x^2$, $x^2 + 3$ ve $x^2 - 5$ fonksiyonlarının türevi aynıdır: $2x$. Sabit sayının türevi $0$ olur.\n\nSürgüyle $C$ değerini değiştir. Grafik yukarı aşağı kayar ama her noktadaki eğim değişmez. Bu yüzden ters türevin sonuna $+\\,C$ eklenir.',
      viz: {
        t: 'dyn',
        param: { label: 'C', min: -4, max: 4, step: 1, value: 2 },
        view: (c) => ({
          t: 'plot',
          x: [-3, 3],
          y: [-5, 11],
          fns: [
            { f: (x) => x * x, label: 'y = x²', tone: 'dim', dash: true },
            { f: (x) => x * x + c, label: `y = x²${c === 0 ? '' : c > 0 ? ` + ${c}` : ` − ${-c}`}`, tone: 'acc' },
          ],
          segs: [{ a: [0.3, 1 + c - 1.4], b: [1.7, 1 + c + 1.4], tone: 'warn' }],
          pts: [{ x: 1, y: 1 + c, tone: 'warn' }],
        }),
        caption: (c) => `$F(x) = x^2${cst(c)}$: $x = 1$ noktasında eğim yine $2$.`,
      },
      rule: 'Bir fonksiyonun ters türevleri birbirinden yalnız bir sabit kadar farklıdır: $F(x) + C$. $C$ sayısına integral sabiti denir.',
    },
    {
      k: 'explain',
      text: 'Bütün ters türevleri tek bir yazımla gösteririz:\n\n$$\\int f(x)\\,dx = F(x) + C$$\n\n$\\int$ işareti "integral" diye okunur. $dx$, değişkenin $x$ olduğunu söyler. Bu yazıma **belirsiz integral** denir: sonuç tek bir fonksiyon değil, $C$ ile değişen bir ailedir.',
    },
    {
      k: 'explain',
      text: 'Türevde üs bir azalır ve başa çarpan olarak gelir. Tersinde üs bir artar ve yeni üsse bölünür:\n\n$$\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C \\quad (n \\ne -1)$$\n\nNeden doğru? Sağ tarafın türevini al: $\\frac{(n+1)x^n}{n+1} = x^n$.',
      rule: '$\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$ ($n \\ne -1$). Sabit için: $\\int k\\,dx = kx + C$.',
    },
    {
      k: 'example',
      text: 'Şu integralleri hesapla: $\\int x^4\\,dx$, $\\int \\frac{1}{x^3}\\,dx$ ve $\\int \\sqrt{x}\\,dx$.',
      lines: [
        '$\\int x^4\\,dx = \\frac{x^5}{5} + C$',
        '$\\frac{1}{x^3} = x^{-3}$ yaz. Üs bir artar: $-3 + 1 = -2$.',
        '$\\int x^{-3}\\,dx = \\frac{x^{-2}}{-2} + C = -\\frac{1}{2x^2} + C$',
        '$\\sqrt{x} = x^{\\frac{1}{2}}$ yaz. Üs bir artar: $\\frac{1}{2} + 1 = \\frac{3}{2}$.',
        '$\\int x^{\\frac{1}{2}}\\,dx = \\frac{x^{\\frac{3}{2}}}{\\frac{3}{2}} + C = \\frac{2}{3}x\\sqrt{x} + C$',
        "Denetim: $\\left(\\frac{2}{3}x^{\\frac{3}{2}}\\right)' = \\frac{2}{3} \\cdot \\frac{3}{2}x^{\\frac{1}{2}} = \\sqrt{x}$",
      ],
    },
    {
      k: 'input',
      text: '$\\int x^7\\,dx = a \\cdot x^b + C$ ise $a \\cdot b$ kaçtır?',
      answer: 1,
      hints: ['Üs bir artar: $b = 8$.', 'Yeni üsse bölünür.'],
      solution: '$\\int x^7\\,dx = \\frac{x^8}{8} + C$. $a = \\frac{1}{8}$ ve $b = 8$; $a \\cdot b = 1$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '- $+\\,C$ yazmayı unutma. Belirsiz integral bir fonksiyon ailesidir.\n- Türev ile integrali karıştırma: $\\int x^2\\,dx$ sonucu $2x$ değil, $\\frac{x^3}{3} + C$ olur.\n- $n = -1$ için formül çalışmaz: paydada $0$ çıkar. $\\int \\frac{1}{x}\\,dx$ logaritma ister; bu ünitede onu kullanmayacağız.',
    },
    {
      k: 'quiz',
      text: '$\\int \\frac{1}{x^2}\\,dx$ hangisidir?',
      options: ['$\\frac{1}{x} + C$', '$-\\frac{2}{x^3} + C$', '$\\frac{x^3}{3} + C$', '$-\\frac{1}{x} + C$', '$-\\frac{1}{3x^3} + C$'],
      answer: 3,
      why: '$\\frac{1}{x^2} = x^{-2}$; üs bir artar: $-1$. $\\int x^{-2}\\,dx = \\frac{x^{-1}}{-1} + C = -\\frac{1}{x} + C$. $-\\frac{2}{x^3}$ türevdir. $-\\frac{1}{3x^3}$ ise üssü bir azaltmaktan çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1684',
      who: 'Gottfried Wilhelm Leibniz',
      text: 'Leibniz alanı, çok ince şeritlerin toplamı olarak düşündü. Bu toplamı göstermek için uzun bir S harfi seçti: $\\int$. Latince *summa* "toplam" demektir.\n\n$dx$ yazımı da ondandır: "$x$ yönünde çok küçük bir parça". Bu toplamı bulmanın yolunun türevin tersi olduğunu gördü.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Uçak ve denizaltılardaki ataletsel seyir sistemi ivmeyi ölçer. Ters türevle hızı, hızdan da konumu bulur; uyduya gerek kalmaz.\n- Bir barajdaki su miktarı, giren suyun debisinin ters türevidir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: "- $F'(x) = f(x)$ ise $\\int f(x)\\,dx = F(x) + C$.\n- $\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$, $n \\ne -1$.\n- Kök ve kesirli ifadeleri önce $x^n$ biçiminde yaz.\n\nKarıştırma: Türevde üs bir azalır; integralde bir artar.",
    },
  ],
  gens: [
    // the power rule
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(1, 5);
        const m = r.int(1, 5);
        const k = (n + 1) * m;
        const right = `$${cterm(m, 1, xp(n + 1))} + C$`;
        return mcq({
          text: `$\\int ${k}${xp(n)}\\,dx$ hangisidir?`,
          right,
          wrong: others(right, [`$${k}${xp(n + 1)} + C$`, `$${n === 1 ? k : cterm(k * n, 1, xp(n - 1))} + C$`, `$${cterm(k, n, xp(n + 1))} + C$`, `$${cterm(m, 1, xp(n + 1))}$`, `$${cterm(k, n + 1, xp(n))} + C$`]),
          sol: [`Üs bir artar: $${n} + 1 = ${n + 1}$`, `Yeni üsse böl: $\\frac{${k}}{${n + 1}} = ${m}$`, `Sonuç: ${right}`],
        });
      }
      if (lv === 2) {
        const m = r.int(2, 5);
        const j = r.int(1, 4);
        const k = (m - 1) * j;
        const right = `$-\\frac{${j}}{${xp(m - 1)}} + C$`;
        return mcq({
          text: `$\\int \\frac{${k}}{${xp(m)}}\\,dx$ hangisidir?`,
          right,
          wrong: others(right, [`$\\frac{${j}}{${xp(m - 1)}} + C$`, `$-\\frac{${k * m}}{${xp(m + 1)}} + C$`, `$-\\frac{${k}}{${xp(m - 1)}} + C$`, `$${cterm(k, m + 1, xp(m + 1))} + C$`, `$-${cterm(k, m + 1, '')}\\cdot\\frac{1}{${xp(m + 1)}} + C$`]),
          sol: [`$\\frac{${k}}{${xp(m)}} = ${k}x^{-${m}}$ yaz.`, `Üs bir artar: $-${m} + 1 = -${m - 1}$`, `$${k} \\cdot \\frac{x^{-${m - 1}}}{-${m - 1}} = -${j}x^{-${m - 1}}$`, `Sonuç: ${right}`],
          hint: 'Önce kesri negatif üslü yaz.',
        });
      }
      const form = r.int(0, 2);
      const j = r.int(1, 4);
      if (form === 0) {
        const k = 3 * j;
        const right = `$${2 * j}x\\sqrt{x} + C$`;
        return mcq({
          text: `$\\int ${k}\\sqrt{x}\\,dx$ hangisidir?`,
          right,
          wrong: others(right, [`$${cterm(9 * j, 2, 'x\\sqrt{x}')} + C$`, `$\\frac{${k}}{2\\sqrt{x}} + C$`, `$${k}x\\sqrt{x} + C$`, `$${2 * j}\\sqrt{x} + C$`, `$${cterm(j, 1, 'x\\sqrt{x}')} + C$`]),
          sol: [`$\\sqrt{x} = x^{\\frac{1}{2}}$; üs bir artar: $\\frac{3}{2}$`, `$${k} \\cdot \\frac{x^{\\frac{3}{2}}}{\\frac{3}{2}} = ${k} \\cdot \\frac{2}{3}x^{\\frac{3}{2}} = ${2 * j}x^{\\frac{3}{2}}$`, `$x^{\\frac{3}{2}} = x\\sqrt{x}$. Sonuç: ${right}`],
        });
      }
      if (form === 1) {
        const right = `$${2 * j}\\sqrt{x} + C$`;
        return mcq({
          text: `$\\int \\frac{${j}}{\\sqrt{x}}\\,dx$ hangisidir?`,
          right,
          wrong: others(right, [`$${cterm(j, 2, '\\sqrt{x}')} + C$`, `$-\\frac{${j}}{2x\\sqrt{x}} + C$`, `$-${2 * j}\\sqrt{x} + C$`, `$${cterm(2 * j, 3, 'x\\sqrt{x}')} + C$`, `$${cterm(j, 1, '\\sqrt{x}')} + C$`]),
          sol: [`$\\frac{1}{\\sqrt{x}} = x^{-\\frac{1}{2}}$; üs bir artar: $\\frac{1}{2}$`, `$${j} \\cdot \\frac{x^{\\frac{1}{2}}}{\\frac{1}{2}} = ${2 * j}x^{\\frac{1}{2}}$`, `Sonuç: ${right}`],
          hint: 'Kesre bölmek, ters kesirle çarpmaktır.',
        });
      }
      const k = 5 * j;
      const right = `$${2 * j}x^2\\sqrt{x} + C$`;
      return mcq({
        text: `$\\int ${k}x\\sqrt{x}\\,dx$ hangisidir?`,
        right,
        wrong: others(right, [`$${cterm(25 * j, 2, 'x^2\\sqrt{x}')} + C$`, `$${cterm(15 * j, 2, '\\sqrt{x}')} + C$`, `$${cterm(k, 2, 'x^2\\sqrt{x}')} + C$`, `$${cterm(10 * j, 3, 'x\\sqrt{x}')} + C$`, `$${cterm(j, 1, 'x^2\\sqrt{x}')} + C$`]),
        sol: [`$x\\sqrt{x} = x^{\\frac{3}{2}}$; üs bir artar: $\\frac{5}{2}$`, `$${k} \\cdot \\frac{2}{5}x^{\\frac{5}{2}} = ${2 * j}x^{\\frac{5}{2}}$`, `$x^{\\frac{5}{2}} = x^2\\sqrt{x}$. Sonuç: ${right}`],
        hint: 'Önce $x\\sqrt{x}$ ifadesini tek bir kuvvet olarak yaz.',
      });
    },
    // the integrand from the result
    (r, lv) => {
      const t = r.nz(-3, 3);
      if (lv === 1) {
        const a = r.nz(-4, 4);
        const n = r.int(2, 4);
        const ans = a * n * t ** (n - 1);
        return numQ({
          text: `$\\int f(x)\\,dx = ${a === 1 ? '' : a === -1 ? '-' : a}${xp(n)} + C$ ise $f(${t})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [a * t ** n, a * t ** (n - 1), a * n * t ** n, (a * t ** (n + 1)) / (n + 1)],
          sol: ["$f$, sağdaki ifadenin türevidir: $f(x) = (F(x) + C)'$", `$f(x) = ${cterm(a * n, 1, xp(n - 1)).replace(/^/, a * n < 0 ? '-' : '')}$`, `$f(${t}) = ${ans}$`],
        });
      }
      if (lv === 2) {
        const P = [r.nz(-3, 3), r.int(-5, 5), r.int(-6, 6), 0];
        const d = der(P);
        const ans = ev(d, t);
        return numQ({
          text: `$\\int f(x)\\,dx = ${poly(P)} + C$ ise $f(${t})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [ev(P, t), ev(der(d), t), ev(d, -t), ans + P[2]],
          sol: ["İntegralin içi, sonucun türevidir.", `$f(x) = ${poly(d)}$`, `$f(${t}) = ${ans}$`],
        });
      }
      const a = r.nz(-3, 3);
      const b = r.nz(-4, 4);
      const ans = 4 * a * t * t + 3 * b * t;
      return numQ({
        text: `$\\int x \\cdot f(x)\\,dx = ${poly([a, b, 0, 0, 0])} + C$ ise $f(${t})$ kaçtır?`,
        ans,
        positive: false,
        wrong: [4 * a * t ** 3 + 3 * b * t * t, a * t ** 3 + b * t * t, 4 * a * t + 3 * b, (a * t ** 4 + b * t ** 3) / t],
        sol: [`Türev al: $x \\cdot f(x) = ${poly([4 * a, 3 * b, 0, 0])}$`, `$x$ ile böl: $f(x) = ${poly([4 * a, 3 * b, 0])}$`, `$f(${t}) = ${4 * a} \\cdot ${t * t} ${3 * b * t < 0 ? '-' : '+'} ${Math.abs(3 * b * t)} = ${ans}$`],
        hint: 'İçerideki ifade $f(x)$ değil, $x \\cdot f(x)$.',
      });
    },
    // derivative of an integral
    (r, lv) => {
      const t = r.nz(-3, 3);
      if (lv === 1) {
        const p = [r.nz(-3, 3), r.int(-5, 5), r.int(-6, 6)];
        const ans = ev(p, t);
        return numQ({
          text: `$F(x) = \\int (${poly(p)})\\,dx$ ise $F'(${t})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [ev(der(p), t), (p[0] * t ** 3) / 3 + (p[1] * t * t) / 2 + p[2] * t, -ans, ans + 1],
          sol: ["$F$, içerideki fonksiyonun ters türevidir: $F'(x) = " + poly(p) + '$', `$F'(${t}) = ${ans}$`],
          hint: 'İntegral alıp sonra türev almak, başa döndürür.',
        });
      }
      if (lv === 2) {
        const n = r.int(2, 4);
        const k = r.nz(-5, 5);
        const c = r.int(-6, 6);
        const ans = t ** n - k * t + c;
        return numQ({
          text: `$f(x) = \\int (${poly([1, ...Array(n - 1).fill(0), -k, 0])})'\\,dx$ ve $f(0) = ${c}$ ise $f(${t})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [t ** n - k * t, n * t ** (n - 1) - k, ans - 2 * c, t ** n + k * t + c],
          sol: ['Türevin integrali, fonksiyonun kendisi artı bir sabittir.', `$f(x) = ${poly([1, ...Array(n - 1).fill(0), -k, 0])} + C$`, `$f(0) = C = ${c}$`, `$f(${t}) = ${ans}$`],
        });
      }
      const c = r.pick([3, 6, 9]);
      const a = r.nz(-6, 6);
      const v = c * t * t - a * t;
      return numQ({
        text: `$F(x) = \\int (${c}x^2 - ax)\\,dx$ ve $F'(${t}) = ${v}$ ise $a$ kaçtır?`,
        ans: a,
        positive: false,
        wrong: [-a, (c * t ** 3) / 3 - v / t, a + 1, (c * t * t - v) / (t * t)],
        sol: [`$F'(x) = ${c}x^2 - ax$; integrali almaya gerek yok.`, `$F'(${t}) = ${c * t * t} - ${par(t)}a = ${v}$`, `$a = ${a}$`],
        hint: "$F'$ sorulmuş: integralin içine bak.",
      });
    },
  ],
};

// ---------------------------------------------------------------- İntegral alma kuralları
const kurallar: Lesson = {
  id: 'ayt-integral-kurallar',
  goal: 'Sabit çarpan ve toplam kurallarıyla polinomların, ∫(ax + b)ⁿ dx kuralıyla doğrusal ifadelerin kuvvetlerinin integralini alabilir, bir noktadan C değerini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\int (6x^2 + 4x)\\,dx$ nasıl hesaplanır? Elinde yalnız $\\int x^n\\,dx$ kuralı var.\n\nTürevde toplamın türevini terim terim alıyordun; sabit çarpanı dışarıda bırakıyordun. Aynı kolaylık integralde de var mı?',
    },
    {
      k: 'explain',
      text: "İki kural, türev kurallarının tersidir:\n\n$$\\int k \\cdot f(x)\\,dx = k\\int f(x)\\,dx$$\n\n$$\\int (f \\pm g)\\,dx = \\int f\\,dx \\pm \\int g\\,dx$$\n\nNeden? $(kF)' = kF'$ ve $(F + G)' = F' + G'$. Sağ tarafın türevini alınca soldaki integralin içi çıkar.",
      rule: 'Sabit çarpan integralin dışına çıkar; toplam ve farkın integrali terim terim alınır.',
    },
    {
      k: 'quiz',
      text: '$\\int (6x^2 - 4x + 1)\\,dx$ hangisidir?',
      options: ['$12x - 4 + C$', '$2x^3 - 2x^2 + x + C$', '$6x^3 - 4x^2 + x + C$', '$2x^3 - 2x^2 + C$', '$3x^3 - 2x^2 + x + C$'],
      answer: 1,
      why: 'Terim terim: $6 \\cdot \\frac{x^3}{3} = 2x^3$, $4 \\cdot \\frac{x^2}{2} = 2x^2$, $\\int 1\\,dx = x$. $12x - 4$ türevdir. $2x^3 - 2x^2 + C$ yanıtı, sabit terimin integralini unutmaktan çıkar.',
    },
    {
      k: 'example',
      text: '$\\int (2x - 1)(x + 3)\\,dx$ integralini hesapla.',
      lines: [
        'Çarpımın integrali için hazır kural yok. Önce çarpımı aç: $2x^2 + 5x - 3$',
        'Terim terim al: $\\int 2x^2\\,dx = \\frac{2x^3}{3}$',
        '$\\int 5x\\,dx = \\frac{5x^2}{2}$',
        '$\\int (-3)\\,dx = -3x$',
        'Sonuç: $\\frac{2}{3}x^3 + \\frac{5}{2}x^2 - 3x + C$',
      ],
    },
    {
      k: 'explain',
      text: "$\\int (2x + 1)^5\\,dx$ için açmak uzun sürer. Tahmin et: $(2x + 1)^6$. Türevi zincir kuralıyla $6(2x + 1)^5 \\cdot 2 = 12(2x + 1)^5$.\n\nFazladan $12$ çarpanı geldi; $12$ ile böl:\n\n$$\\int (ax + b)^n\\,dx = \\frac{(ax + b)^{n+1}}{a(n+1)} + C$$",
      viz: { t: 'formula', tex: "\\left(\\frac{(2x + 1)^6}{12}\\right)' = \\frac{6(2x + 1)^5 \\cdot 2}{12} = (2x + 1)^5", note: 'Denetim: sonucun türevi integralin içini verir.' },
      rule: '$\\int (ax + b)^n\\,dx = \\frac{(ax + b)^{n+1}}{a(n+1)} + C$ ($n \\ne -1$). İçerideki $a$ katsayısına da bölünür.',
    },
    {
      k: 'quiz',
      text: '$\\int (3x - 2)^4\\,dx$ hangisidir?',
      options: ['$\\frac{(3x - 2)^5}{5} + C$', '$\\frac{(3x - 2)^5}{15} + C$', '$\\frac{3(3x - 2)^5}{5} + C$', '$12(3x - 2)^3 + C$', '$\\frac{(3x - 2)^5}{12} + C$'],
      answer: 1,
      why: 'Üs bir artar: $5$. Bölen $a(n + 1) = 3 \\cdot 5 = 15$. $\\frac{(3x - 2)^5}{5}$ yanıtı, içerideki $3$ katsayısını unutmaktan çıkar. $12(3x - 2)^3$ türevdir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '- Çarpımın integrali, integrallerin çarpımı değildir: $\\int x \\cdot x\\,dx = \\frac{x^3}{3} + C$, ama $\\frac{x^2}{2} \\cdot \\frac{x^2}{2} = \\frac{x^4}{4}$. Önce çarpımı aç.\n- $(ax + b)^n$ kuralı yalnız içerisi doğrusal ise geçer. $\\int (x^2 + 1)^2\\,dx$ için önce aç.',
      rule: 'Çarpımın integrali, integrallerin çarpımı değildir; önce çarpımı aç.',
    },
    {
      k: 'explain',
      text: 'Ters türev ailesinde sonsuz sayıda eğri var. Eğrinin bir noktası verilirse aileden tek bir eğri seçilir.\n\nBu bilgiye **başlangıç koşulu** denir. Noktayı $F(x) + C$ içine yaz, $C$ değerini bul.',
      viz: {
        t: 'plot',
        x: [-2.5, 2.5],
        y: [-3, 8],
        fns: [
          { f: (x) => x * x - 2, tone: 'dim', dash: true },
          { f: (x) => x * x, tone: 'dim', dash: true },
          { f: (x) => x * x + 2, label: 'y = x² + 2', tone: 'acc' },
          { f: (x) => x * x + 4, tone: 'dim', dash: true },
        ],
        pts: [{ x: 1, y: 3, label: '(1, 3)', tone: 'warn' }],
      },
      rule: 'Bir nokta (başlangıç koşulu) verilirse, noktayı $F(x) + C$ içine yazarak $C$ değerini bul.',
    },
    {
      k: 'example',
      text: "$f'(x) = 3x^2 - 2x$ ve $f(1) = 4$ ise $f(2)$ kaçtır?",
      viz: {
        t: 'plot',
        x: [-1, 2.5],
        y: [-1, 10],
        fns: [{ f: (x) => x ** 3 - x * x + 4, label: 'y = x³ − x² + 4', tone: 'acc' }],
        pts: [
          { x: 1, y: 4, label: '(1, 4)', tone: 'ok' },
          { x: 2, y: 8, label: '(2, 8)', tone: 'warn' },
        ],
      },
      lines: ['İntegral al: $f(x) = x^3 - x^2 + C$', '$f(1) = 4$: $1 - 1 + C = 4$, öyleyse $C = 4$', '$f(x) = x^3 - x^2 + 4$', '$f(2) = 8 - 4 + 4 = 8$'],
    },
    {
      k: 'input',
      text: 'Bir eğrinin her $(x, y)$ noktasındaki teğetinin eğimi $2x + 1$. Eğri $(1, 5)$ noktasından geçiyor. Eğrinin $x = 2$ noktasındaki $y$ değeri kaçtır?',
      answer: 9,
      hints: ["Teğetin eğimi türevdir: $y' = 2x + 1$.", '$y = x^2 + x + C$; $(1, 5)$ noktasını yerine yaz.'],
      solution: '$y = x^2 + x + C$. $1 + 1 + C = 5$, $C = 3$. $x = 2$ için $y = 4 + 2 + 3 = 9$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1669',
      who: 'Isaac Newton',
      text: 'Newton, 1669\'da elden ele dolaşan bir yazısında eğri altındaki alanı bulma kurallarını verdi. Uzun bir ifadenin her $x^n$ terimi için alanı ayrı buldu, sonra topladı.\n\nTerim terim integral almak bu fikre dayanır. Yazı ancak 1711\'de basıldı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bir aracın hızı biliniyorsa konumu ters türevle bulunur. Aracın başladığı nokta $C$ değerini belirler.\n- Bir depoya dakikada belli bir hızla su giriyorsa depodaki su miktarı ters türevle bulunur. İlk andaki su miktarı başlangıç koşuludur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Sabit çarpan dışarı çıkar; toplamın integrali terim terim alınır.\n- $\\int (ax + b)^n\\,dx = \\frac{(ax + b)^{n+1}}{a(n+1)} + C$.\n- Bir nokta verilirse $C$ bulunur.\n\nKarıştırma: Çarpımın integrali, integrallerin çarpımı değildir.',
    },
  ],
  gens: [
    // polynomials
    (r, lv) => {
      if (lv === 1) {
        const A = r.nz(-3, 3);
        const B = r.nz(-4, 4);
        const c = r.nz(-6, 6);
        const right = `$${poly([A, B, c, 0])} + C$`;
        return mcq({
          text: `$\\int (${poly([3 * A, 2 * B, c])})\\,dx$ hangisidir?`,
          right,
          wrong: others(right, [`$${poly([3 * A, 2 * B, c, 0])} + C$`, `$${poly([A, B, 0, 0])} + C$`, `$${poly([6 * A, 2 * B])} + C$`, `$${poly([A, 2 * B, c, 0])} + C$`, `$${poly([A, B, 0, c])} + C$`]),
          sol: [`$\\int ${3 * A === 1 ? '' : 3 * A === -1 ? '-' : 3 * A}x^2\\,dx = ${poly([A, 0, 0, 0])}$`, `$\\int ${2 * B === 1 ? '' : 2 * B === -1 ? '-' : 2 * B}x\\,dx = ${poly([B, 0, 0])}$`, `$\\int ${par(c)}\\,dx = ${poly([c, 0])}$`, `Sonuç: ${right}`],
        });
      }
      if (lv === 2) {
        const [p, q, s, u, t] = until(
          r,
          (rr) => [rr.nz(-3, 3), rr.nz(-4, 4), rr.nz(-3, 3), rr.nz(-4, 4), rr.pick([2, 3, -3, 6])],
          ([p, q, s, u, t]) => Number.isInteger((p * s * t ** 3) / 3 + ((p * u + q * s) * t * t) / 2),
        );
        const c = [p * s, p * u + q * s, q * u];
        const ans = (c[0] * t ** 3) / 3 + (c[1] * t * t) / 2 + c[2] * t;
        const bad = ((p * t * t) / 2 + q * t) * ((s * t * t) / 2 + u * t);
        return numQ({
          text: `$F(x) = \\int (${lin(p, q)})(${lin(s, u)})\\,dx$ ve $F(0) = 0$ ise $F(${t})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [bad, ev(c, t), c[0] * t ** 3 + c[1] * t * t + c[2] * t, -ans],
          sol: [`Önce çarpımı aç: $${poly(c)}$`, `$F(x) = ${fpoly([[c[0], 3, 3], [c[1], 2, 2], [c[2], 1, 1]])} + C$`, '$F(0) = 0$ ise $C = 0$.', `$F(${t}) = ${tex(ans)}$`],
          hint: 'Çarpımın integrali, integrallerin çarpımı değildir.',
        });
      }
      const a = r.pick([1, 2, -1]);
      const n = r.int(1, 2);
      const m = r.pick([1, 2, 3]);
      const b = r.int(-3, 3);
      const k = a * (n + 1) * m;
      const x0 = r.int(-2, 2);
      const y0 = r.int(-6, 8);
      const t = x0 + r.pick([1, 2, -1, -2]);
      const g = (x: number) => m * (a * x + b) ** (n + 1);
      const C = y0 - g(x0);
      const ans = g(t) + C;
      const ga = (x: number) => m * a * (a * x + b) ** (n + 1);
      return numQ({
        text: `$f'(x) = ${k}(${lin(a, b)})${n === 1 ? '' : `^{${n}}`}$ ve $f(${x0}) = ${y0}$ ise $f(${t})$ kaçtır?`,
        ans,
        positive: false,
        wrong: [g(t), ga(t) + y0 - ga(x0), k * (a * t + b) ** n, g(t) + y0],
        sol: [`$f(x) = \\frac{${k}(${lin(a, b)})^{${n + 1}}}{${par(a)} \\cdot ${n + 1}} + C = ${cpow(m, 1, lin(a, b), n + 1)} + C$`, `$f(${x0}) = ${g(x0)} + C = ${y0}$, öyleyse $C = ${C}$`, `$f(${t}) = ${g(t)} ${C < 0 ? '-' : '+'} ${Math.abs(C)} = ${ans}$`],
        hint: 'İçerideki $x$ katsayısına bölmeyi unutma.',
      });
    },
    // (ax + b)^n
    (r, lv) => {
      const n = r.int(2, 5);
      let b = r.nz(-6, 6);
      let a = 1;
      let k = 1;
      if (lv === 2) a = r.int(2, 5);
      if (lv === 3) {
        a = r.pick([2, 3, -2, -3, -1]);
        if (a < 0) b = r.int(1, 6);
        k = r.pick([2, 3, 4, 6, 10, 12]);
      }
      const inner = lin(a, b);
      const right = `$${cpow(k, a * (n + 1), inner, n + 1)} + C$`;
      const kStr = k === 1 ? '' : String(k);
      return mcq({
        text: `$\\int ${kStr}(${inner})^{${n}}\\,dx$ hangisidir?`,
        right,
        wrong: others(right, [`$${cpow(k, n + 1, inner, n + 1)} + C$`, `$${cpow(k * a, n + 1, inner, n + 1)} + C$`, `$${cpow(k * a * n, 1, inner, n - 1)} + C$`, `$${cpow(-k, a * (n + 1), inner, n + 1)} + C$`, `$${cpow(k, a * n, inner, n + 1)} + C$`, `$${cpow(k, 1, inner, n + 1)} + C$`]),
        sol: [`Üs bir artar: $${n + 1}$`, `$${a === 1 ? '' : `${par(a)} \\cdot `}${n + 1}$ ile böl${a === 1 ? '' : ' (içerideki katsayı da bölene girer)'}.`, `Sonuç: ${right}`],
        hint: a < 0 ? 'İçerideki $x$ katsayısı negatif: işarete dikkat.' : undefined,
      });
    },
    // the constant from a point
    (r, lv) => {
      const t = r.nz(-3, 3);
      if (lv === 1) {
        const a = r.nz(-3, 3);
        const b = r.int(-5, 5);
        const c = r.int(-6, 6);
        const ans = a * t * t + b * t + c;
        return numQ({
          text: `$f'(x) = ${poly([2 * a, b])}$ ve $f(0) = ${c}$ ise $f(${t})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [a * t * t + b * t, 2 * a * t + b, 2 * a * t * t + b * t + c, ans - 2 * c || ans + 3],
          sol: [`$f(x) = ${poly([a, b, 0])} + C$`, `$f(0) = C = ${c}$`, `$f(${t}) = ${ans}$`],
        });
      }
      if (lv === 2) {
        const a = r.nz(-2, 2);
        const b = r.int(-3, 3);
        const x0 = r.nz(-2, 2);
        const y0 = r.int(-8, 8);
        const F = (x: number) => a * x ** 3 + b * x * x;
        const C = y0 - F(x0);
        const ans = F(t) + C;
        return numQ({
          text: `Bir $y = f(x)$ eğrisinin her noktasındaki teğetinin eğimi $${poly([3 * a, 2 * b, 0])}$. Eğri $(${x0}, ${y0})$ noktasından geçiyor. $f(${t})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [F(t), F(t) + y0, ev([3 * a, 2 * b, 0], t), ans + 2 * F(x0) || ans - 1],
          sol: [`Eğim türevdir: $f(x) = ${poly([a, b, 0, 0])} + C$`, `$f(${x0}) = ${F(x0)} + C = ${y0}$, öyleyse $C = ${C}$`, `$f(${t}) = ${F(t)} ${C < 0 ? '-' : '+'} ${Math.abs(C)} = ${ans}$`],
        });
      }
      const a = r.nz(-2, 2);
      const b = r.int(-3, 3);
      const p = r.int(-4, 4);
      const q = r.int(-5, 5);
      const ans = a * t ** 3 + b * t * t + p * t + q;
      return numQ({
        text: `$f''(x) = ${poly([6 * a, 2 * b])}$, $f'(0) = ${p}$ ve $f(0) = ${q}$ ise $f(${t})$ kaçtır?`,
        ans,
        positive: false,
        wrong: [a * t ** 3 + b * t * t + q, a * t ** 3 + b * t * t + p, 3 * a * t * t + 2 * b * t + p, ans + p * t + 1],
        sol: [`Bir kez integral al: $f'(x) = ${poly([3 * a, 2 * b, 0])} + C_1$; $f'(0) = ${p}$ ise $C_1 = ${p}$`, `Bir kez daha: $f(x) = ${poly([a, b, p, 0])} + C_2$; $f(0) = ${q}$ ise $C_2 = ${q}$`, `$f(${t}) = ${ans}$`],
        hint: 'İki kez integral alınır; iki ayrı sabit çıkar.',
      });
    },
  ],
};

// ---------------------------------------------------------------- Değişken değiştirme
const degisken: Lesson = {
  id: 'ayt-degisken-degistirme',
  goal: 'u = g(x) seçip du yazarak zincir kuralının tersi olan integralleri hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      viz: { t: 'formula', tex: "\\int \\underbrace{2x}_{(x^2 + 1)'} \\cdot (x^2 + 1)^3\\,dx" },
      text: '$\\int 2x(x^2 + 1)^3\\,dx$ integralini açarak çözebilirsin, ama uzun sürer. Kuvvet $10$ olsaydı hiç bitmezdi.\n\nŞuna dikkat et: $2x$, içerideki $x^2 + 1$ ifadesinin türevidir. Bu bir rastlantı değil; integralde zincir kuralının izi var.',
    },
    {
      k: 'explain',
      text: "Zincir kuralı: $[F(g(x))]' = F'(g(x)) \\cdot g'(x)$.\n\nTersten oku: içte $g(x)$, dışarıda onun türevi $g'(x)$ çarpan olarak duruyorsa\n\n$$\\int f(g(x)) \\cdot g'(x)\\,dx = F(g(x)) + C$$\n\nBurada $F$, $f$ fonksiyonunun bir ters türevidir.",
      rule: "$\\int f(g(x))\\,g'(x)\\,dx = F(g(x)) + C$: zincir kuralının tersidir.",
    },
    {
      k: 'explain',
      text: "Kolay yazmak için içteki ifadeye yeni bir ad ver: $u = g(x)$. Türevi $\\frac{du}{dx} = g'(x)$, yani $du = g'(x)\\,dx$.\n\nİntegralde $g(x)$ yerine $u$, $g'(x)\\,dx$ yerine $du$ yaz. Çöz, sonra $u$ yerine $g(x)$ koy. Buna **değişken değiştirme** denir.",
      viz: {
        t: 'table',
        head: ['$x$ ile', '$u$ ile'],
        rows: [
          ['$x^2 + 1$', '$u$'],
          ['$2x\\,dx$', '$du$'],
          ['$\\int 2x(x^2 + 1)^3\\,dx$', '$\\int u^3\\,du$'],
        ],
      },
      rule: "Değişken değiştirme: $u = g(x)$ seç, $du = g'(x)\\,dx$ yaz, $u$ ile integral al, sonunda $u$ yerine $g(x)$ koy.",
    },
    {
      k: 'example',
      text: '$\\int 2x(x^2 + 1)^3\\,dx$ integralini hesapla.',
      lines: [
        'İçteki ifade: $u = x^2 + 1$',
        '$du = 2x\\,dx$: integralde $2x\\,dx$ hazır duruyor.',
        '$\\int u^3\\,du = \\frac{u^4}{4} + C$',
        '$u$ yerine geri yaz: $\\frac{(x^2 + 1)^4}{4} + C$',
        "Denetim: $\\left(\\frac{(x^2 + 1)^4}{4}\\right)' = (x^2 + 1)^3 \\cdot 2x$. Doğru.",
      ],
    },
    {
      k: 'quiz',
      text: '$\\int 3x^2(x^3 - 5)^4\\,dx$ hangisidir?',
      options: ['$(x^3 - 5)^5 + C$', '$\\frac{x^3(x^3 - 5)^5}{5} + C$', '$12x^2(x^3 - 5)^3 + C$', '$\\frac{(x^3 - 5)^5}{15} + C$', '$\\frac{(x^3 - 5)^5}{5} + C$'],
      answer: 4,
      why: '$u = x^3 - 5$, $du = 3x^2\\,dx$. $\\int u^4\\,du = \\frac{u^5}{5} + C$. $\\frac{(x^3 - 5)^5}{15}$ yanıtı, $du$ içinde zaten bulunan $3$ çarpanına bir kez daha bölmekten çıkar.',
    },
    {
      k: 'explain',
      text: 'Bazen $du$ tam hazır değildir; bir sabit eksiktir. $\\int x(x^2 + 1)^5\\,dx$ için $u = x^2 + 1$, $du = 2x\\,dx$. Elimizde $x\\,dx$ var: $x\\,dx = \\frac{du}{2}$.\n\nEksik sabit sorun değildir; integralin dışına çıkar. Ama eksik olan $x$ gibi bir değişkense yöntem böyle çalışmaz.',
      rule: '$du$ ile eldeki ifade yalnız bir sabit çarpan kadar farklıysa o sabiti integralin dışına al.',
    },
    {
      k: 'example',
      text: '$\\int x\\sqrt{x^2 + 9}\\,dx$ integralini hesapla.',
      lines: [
        '$u = x^2 + 9$, $du = 2x\\,dx$, öyleyse $x\\,dx = \\frac{du}{2}$',
        '$\\int \\sqrt{u} \\cdot \\frac{du}{2} = \\frac{1}{2}\\int u^{\\frac{1}{2}}\\,du$',
        '$= \\frac{1}{2} \\cdot \\frac{u^{\\frac{3}{2}}}{\\frac{3}{2}} + C = \\frac{1}{3}u^{\\frac{3}{2}} + C$',
        'Geri yaz: $\\frac{1}{3}(x^2 + 9)\\sqrt{x^2 + 9} + C$',
      ],
    },
    {
      k: 'input',
      text: '$\\int x(x^2 - 1)^3\\,dx = a(x^2 - 1)^4 + C$ ise $a$ kaçtır?',
      answer: '1/8',
      hints: ['$u = x^2 - 1$ ise $x\\,dx = \\frac{du}{2}$ olur.', '$\\frac{1}{2}\\int u^3\\,du$ integralini hesapla.'],
      solution: '$u = x^2 - 1$, $x\\,dx = \\frac{du}{2}$. $\\frac{1}{2}\\int u^3\\,du = \\frac{1}{2} \\cdot \\frac{u^4}{4} = \\frac{u^4}{8}$. Öyleyse $a = \\frac{1}{8}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '- $u$ olarak, türevi dışarıda çarpan olarak duran ifadeyi seç.\n- $dx$ yerine $du$ yazmayı unutma; integralde hiç $x$ kalmamalı.\n- Sonunda $u$ yerine $g(x)$ yaz.\n- $\\int (x^2 + 1)^3\\,dx$ içinde $x$ çarpanı yok: bu yöntem çalışmaz. İfadeyi aç.',
    },
    {
      k: 'quiz',
      text: '$\\int \\frac{2x + 1}{(x^2 + x + 3)^2}\\,dx$ hangisidir?',
      options: ['$\\frac{1}{x^2 + x + 3} + C$', '$-\\frac{1}{x^2 + x + 3} + C$', '$-\\frac{1}{3(x^2 + x + 3)^3} + C$', '$-\\frac{2x + 1}{x^2 + x + 3} + C$', '$\\frac{(2x + 1)^2}{2(x^2 + x + 3)} + C$'],
      answer: 1,
      why: "$u = x^2 + x + 3$, $du = (2x + 1)\\,dx$. $\\int u^{-2}\\,du = \\frac{u^{-1}}{-1} + C = -\\frac{1}{u} + C$. İşaretsiz yanıt, $-1$ ile bölmeyi unutmaktan çıkar.",
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1675 – 1684',
      who: 'Gottfried Wilhelm Leibniz',
      text: "Leibniz, $\\int$ ve $dx$ yazımını 1675'te defterlerinde kullanmaya başladı; 1684'ten sonra yayımladı.\n\nOnun yazımında $du = g'(x)\\,dx$ bir kesir gibi davranır. Değişken değiştirme bu yüzden neredeyse kendiliğinden yapılır. İyi bir yazım hesabı kolaylaştırır.",
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- İstatistikte $z = \\frac{x - \\mu}{\\sigma}$ dönüşümü bir değişken değiştirmedir. Her normal dağılımı tek bir tabloya indirir; sınav puanlarını karşılaştırırken kullanılır.\n- Fizikte bir büyüklük zamana, zaman da başka bir değişkene bağlıysa integral bu yöntemle hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: "- İçteki ifadenin türevi dışarıda çarpansa $u = g(x)$ seç.\n- $du = g'(x)\\,dx$; eksik sabiti dışarı al.\n- $u$ ile integral al, sonunda $g(x)$ yerine koy.\n\nKarıştırma: Değişken değiştirme zincir kuralının tersidir; içteki ifadenin türevi dışarıda yoksa yöntem çalışmaz.",
    },
  ],
  gens: [
    // the result as an expression
    (r, lv) => {
      const n = r.int(2, 6);
      const c = r.nz(-9, 9);
      const deg = lv === 3 ? 3 : 2;
      const inner = `x^${deg}${cst(c)}`;
      const k = lv === 1 ? 2 : lv === 2 ? 1 : r.pick([1, 2, 4, 5, 6]);
      const outer = lv === 1 ? '2x' : lv === 2 ? 'x' : `${k === 1 ? '' : k}x^2`;
      const den = lv === 1 ? n + 1 : deg * (n + 1);
      const num = lv === 1 ? 1 : k;
      const right = `$${cpow(num, den, inner, n + 1)} + C$`;
      return mcq({
        text: `$\\int ${outer}(${inner})^{${n}}\\,dx$ hangisidir?`,
        right,
        wrong: others(right, [`$${cpow(num * (lv === 1 ? 1 : deg), n + 1, inner, n + 1)} + C$`, `$${cpow(num, n + 1, inner, n + 1)} + C$`, `$${cpow(1, 1, inner, n + 1)} + C$`, `$${cpow(num, deg * n, inner, n + 1)} + C$`, `$${cpow(num * deg, 1, inner, n + 1)} + C$`, `$${cpow(num, den * deg, inner, n + 1)} + C$`]),
        sol: [`$u = ${inner}$, $du = ${deg}x${deg === 3 ? '^2' : ''}\\,dx$`, lv === 1 ? '$2x\\,dx = du$: integral $\\int u^{' + n + '}\\,du$ olur.' : `$${outer}\\,dx = ${cterm(num, deg, '')}\\,du$`, `$\\int u^{${n}}\\,du = \\frac{u^{${n + 1}}}{${n + 1}}$`, `Sonuç: ${right}`],
        hint: 'İçteki ifadenin türevi dışarıda mı? Eksik sabit varsa dışarı al.',
      });
    },
    // the coefficient of the result
    (r, lv) => {
      const n = r.int(2, 6);
      const c = r.nz(-9, 9);
      if (lv < 3) {
        const deg = lv + 1;
        const inner = `x^${deg}${cst(c)}`;
        return fracQ({
          text: `$\\int x${deg === 3 ? '^2' : ''}(${inner})^{${n}}\\,dx = a(${inner})^{${n + 1}} + C$ ise $a$ kaçtır?`,
          ans: [1, deg * (n + 1)],
          wrong: [[1, n + 1], [1, deg * n], [deg, n + 1], [1, n], [1, deg * (n + 2)]],
          sol: [`$u = ${inner}$, $du = ${deg}x${deg === 3 ? '^2' : ''}\\,dx$; öyleyse $x${deg === 3 ? '^2' : ''}\\,dx = \\frac{du}{${deg}}$`, `$\\frac{1}{${deg}}\\int u^{${n}}\\,du = \\frac{1}{${deg}} \\cdot \\frac{u^{${n + 1}}}{${n + 1}}$`, `$a = ${fr(1, deg * (n + 1))}$`],
        });
      }
      const k = r.pick([1, 2, 4, 5, 6, 9]);
      const inner = `x^3${cst(c)}`;
      return fracQ({
        text: `$\\int \\frac{${k === 1 ? '' : k}x^2}{(${inner})^2}\\,dx = \\frac{a}{${inner}} + C$ ise $a$ kaçtır?`,
        ans: [-k, 3],
        wrong: [[k, 3], [-k, 1], [-k, 6], [k, 1], [-3 * k, 1]],
        sol: [`$u = ${inner}$, $du = 3x^2\\,dx$; $${k === 1 ? '' : k}x^2\\,dx = ${fr(k, 3)}\\,du$`, `$${fr(k, 3)}\\int u^{-2}\\,du = ${fr(k, 3)} \\cdot \\frac{u^{-1}}{-1} = ${fr(-k, 3)} \\cdot \\frac{1}{u}$`, `$a = ${fr(-k, 3)}$`],
        hint: '$\\int u^{-2}\\,du$ sonucunun işaretine dikkat et.',
      });
    },
    // a function from its derivative and one value
    (r, lv) => {
      const q = r.int(-6, 8);
      if (lv < 3) {
        const p = r.nz(-3, 3);
        const t = r.nz(-2, 2);
        const e = lv + 1;
        const C = q - p ** e;
        const g = (x: number) => (x * x + p) ** e;
        const ans = g(t) + C;
        const fp = lv === 1 ? `4x(x^2${cst(p)})` : `6x(x^2${cst(p)})^2`;
        return numQ({
          text: `$f'(x) = ${fp}$ ve $f(0) = ${q}$ ise $f(${t})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [g(t), g(t) + q, 2 * e * t * (t * t + p) ** (e - 1), ans + p ** e - 1],
          sol: [`$u = x^2${cst(p)}$, $du = 2x\\,dx$`, `$f(x) = (x^2${cst(p)})^{${e}} + C$`, `$f(0) = ${p ** e} + C = ${q}$, öyleyse $C = ${C}$`, `$f(${t}) = ${g(t)} ${C < 0 ? '-' : '+'} ${Math.abs(C)} = ${ans}$`],
        });
      }
      const [P, T] = r.pick([
        [9, 4],
        [16, 3],
        [36, 8],
        [64, 6],
        [25, 12],
      ] as [number, number][]);
      const t = r.pick([T, -T]);
      const s0 = Math.sqrt(P);
      const st = Math.sqrt(t * t + P);
      const C = q - s0;
      const ans = st + C;
      return numQ({
        text: `$f'(x) = \\frac{x}{\\sqrt{x^2 + ${P}}}$ ve $f(0) = ${q}$ ise $f(${t})$ kaçtır?`,
        ans,
        positive: false,
        wrong: [st + q, st, 2 * st + q - 2 * s0, ans + 1],
        sol: [`$u = x^2 + ${P}$, $x\\,dx = \\frac{du}{2}$`, `$\\frac{1}{2}\\int u^{-\\frac{1}{2}}\\,du = \\sqrt{u}$: $f(x) = \\sqrt{x^2 + ${P}} + C$`, `$f(0) = ${s0} + C = ${q}$, öyleyse $C = ${C}$`, `$f(${t}) = \\sqrt{${t * t + P}} ${C < 0 ? '-' : '+'} ${Math.abs(C)} = ${ans}$`],
        hint: 'Kökü $u^{\\frac{1}{2}}$ diye yaz.',
      });
    },
  ],
};

// ---------------------------------------------------------------- Alan fikri ve Riemann toplamı
type Seg = NonNullable<Plot['segs']>[number];
/** n rectangles under (or over) f on [a, b]; the height is taken at the left or the right end of each part */
function rects(f: (x: number) => number, a: number, b: number, n: number, side: 'left' | 'right', tone: Seg['tone'] = 'info'): Seg[] {
  const d = (b - a) / n;
  const out: Seg[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = a + i * d;
    const x1 = x0 + d;
    const h = f(side === 'left' ? x0 : x1);
    out.push({ a: [x0, 0], b: [x0, h], tone }, { a: [x0, h], b: [x1, h], tone }, { a: [x1, h], b: [x1, 0], tone });
  }
  return out;
}
/** the sum of f at the left or the right ends, times the width */
function rsum(f: (x: number) => number, a: number, b: number, n: number, side: 'left' | 'right'): number {
  const d = (b - a) / n;
  let t = 0;
  for (let i = 0; i < n; i++) t += f(a + (side === 'left' ? i : i + 1) * d);
  return t * d;
}
const sq = (x: number) => x * x;
const riemann: Lesson = {
  id: 'ayt-riemann',
  goal: 'Eğri altındaki alanı dikdörtgenlerle yaklaşık hesaplayabilir, alt ve üst toplamı bulabilir, dikdörtgen sayısı artınca toplamların alana yaklaştığını açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Dikdörtgenin ve üçgenin alanını biliyorsun. Peki $y = x^2$ eğrisi, $x$ ekseni ve $x = 2$ doğrusu arasında kalan bölgenin alanı kaç?\n\nKenarlardan biri eğri olunca bildiğin formüller işe yaramaz. Yeni bir fikir gerekir.',
      viz: { t: 'plot', x: [-0.3, 2.5], y: [-0.5, 5], fns: [{ f: sq, label: 'y = x²', tone: 'acc' }], area: { f: sq, from: 0, to: 2 }, vlines: [2] },
    },
    {
      k: 'explain',
      text: 'Fikir: bölgeyi ince dikdörtgenlere böl, dikdörtgenlerin alanlarını topla.\n\n$[0, 2]$ aralığını $n$ eşit parçaya böl. Her parçanın genişliği $\\Delta x = \\frac{2 - 0}{n}$ olur ($\\Delta x$, "delta x" diye okunur). Yükseklik olarak eğrinin o parçadaki bir değerini al.',
      viz: { t: 'plot', x: [-0.3, 2.5], y: [-0.5, 5], fns: [{ f: sq, label: 'y = x²', tone: 'acc' }], segs: rects(sq, 0, 2, 4, 'right') },
      rule: '$[a, b]$ aralığı $n$ eşit parçaya bölünürse her parçanın genişliği $\\Delta x = \\frac{b - a}{n}$ olur.',
    },
    {
      k: 'explain',
      text: '$y = x^2$ bu aralıkta artandır. Her parçanın sol ucundaki değeri alırsan dikdörtgenler eğrinin altında kalır: **alt toplam**. Sağ ucundakini alırsan eğrinin üstüne taşar: **üst toplam**.\n\nGerçek alan bu iki toplamın arasındadır.',
      viz: { t: 'plot', x: [-0.3, 2.5], y: [-0.5, 5], fns: [{ f: sq, label: 'y = x²', tone: 'acc' }], segs: [...rects(sq, 0, 2, 4, 'right', 'warn'), ...rects(sq, 0, 2, 4, 'left', 'ok')] },
      rule: 'Alt toplam her parçadaki en küçük değerle, üst toplam en büyük değerle hesaplanır. Alt toplam $\\le$ alan $\\le$ üst toplam.',
    },
    {
      k: 'quiz',
      text: '$y = x^2$ eğrisinin altında, $[0, 2]$ aralığında $2$ eş dikdörtgenle hesaplanan üst toplam kaçtır?',
      options: ['$1$', '$5$', '$\\frac{8}{3}$', '$2{,}5$', '$10$'],
      answer: 1,
      why: '$\\Delta x = 1$. Artan fonksiyonda üst toplam sağ uçları kullanır: $1 \\cdot f(1) + 1 \\cdot f(2) = 1 + 4 = 5$. $1$ yanıtı alt toplamdır: $f(0) + f(1)$.',
    },
    {
      k: 'explain',
      text: 'Sürgüyle dikdörtgen sayısını artır. Dikdörtgenler inceldikçe eğrinin üstüne taşan parça küçülür.\n\nAlt ve üst toplam aynı sayıya yaklaşır: $\\frac{8}{3} \\approx 2{,}67$. Bu sayı bölgenin alanıdır.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 20, step: 1, value: 4 },
        view: (n) => ({ t: 'plot', x: [-0.3, 2.5], y: [-0.5, 5], fns: [{ f: sq, label: 'y = x²', tone: 'acc' }], segs: rects(sq, 0, 2, n, 'right') }),
        caption: (n) => `$n = ${n}$: alt toplam $${tex(Math.round(rsum(sq, 0, 2, n, 'left') * 1000) / 1000)}$, üst toplam $${tex(Math.round(rsum(sq, 0, 2, n, 'right') * 1000) / 1000)}$.`,
      },
      rule: 'Dikdörtgen sayısı arttıkça alt ve üst toplam aynı sayıya yaklaşır; bu ortak sayı bölgenin alanıdır.',
    },
    {
      k: 'example',
      text: '$y = x^2$ için $[0, 2]$ aralığında $n = 4$ ile alt ve üst toplamı hesapla.',
      lines: [
        '$\\Delta x = \\frac{2}{4} = 0{,}5$. Bölme noktaları: $0$; $0{,}5$; $1$; $1{,}5$; $2$.',
        'Alt toplam (sol uçlar): $0{,}5 \\cdot (0 + 0{,}25 + 1 + 2{,}25) = 0{,}5 \\cdot 3{,}5 = 1{,}75$',
        'Üst toplam (sağ uçlar): $0{,}5 \\cdot (0{,}25 + 1 + 2{,}25 + 4) = 0{,}5 \\cdot 7{,}5 = 3{,}75$',
        'Gerçek alan $\\frac{8}{3} \\approx 2{,}67$ bu ikisinin arasında.',
      ],
    },
    {
      k: 'input',
      text: '$f(x) = x + 1$ fonksiyonunun $[0, 4]$ aralığında $4$ eş dikdörtgenle hesaplanan üst toplamı kaçtır?',
      answer: 14,
      hints: ['$\\Delta x = 1$. $f$ artan: sağ uçları kullan.', '$f(1) + f(2) + f(3) + f(4)$ toplamını bul.'],
      solution: '$\\Delta x = 1$. Üst toplam: $1 \\cdot (2 + 3 + 4 + 5) = 14$. Gerçek alan bir yamuğun alanıdır: $\\frac{1 + 5}{2} \\cdot 4 = 12$.',
    },
    {
      k: 'explain',
      text: 'Bu toplamı $\\sum$ ile yaz: $\\sum_{i=1}^{n} f(x_i)\\,\\Delta x$. Buna **Riemann toplamı** denir.\n\n$n$ sonsuza giderken bu toplamın limitine **belirli integral** denir:\n\n$$\\int_a^b f(x)\\,dx = \\lim_{n \\to \\infty} \\sum_{i=1}^{n} f(x_i)\\,\\Delta x$$\n\n$\\int_a^b$, "$a$ dan $b$ ye integral" diye okunur.',
      rule: '$\\int_a^b f(x)\\,dx$, Riemann toplamının $n \\to \\infty$ iken limitidir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Alt ve üst toplamı "sol uç" ve "sağ uç" diye ezberleme. Azalan bir fonksiyonda büyük değer sol uçtadır: sol uçlar üst toplamı verir.\n\nKural şudur: alt toplam her parçadaki en küçük değeri, üst toplam en büyük değeri kullanır.',
      viz: { t: 'plot', x: [-0.3, 2.5], y: [-0.5, 9], fns: [{ f: (x) => 8 - x * x, label: 'y = 8 − x²', tone: 'acc' }], segs: rects((x) => 8 - x * x, 0, 2, 4, 'left', 'warn') },
    },
    {
      k: 'quiz',
      text: '$f(x) = 8 - x^2$ fonksiyonunun $[0, 2]$ aralığında $2$ eş dikdörtgenle hesaplanan alt toplamı kaçtır?',
      options: ['$15$', '$11$', '$13$', '$\\frac{40}{3}$', '$22$'],
      answer: 1,
      why: '$f$ bu aralıkta azalan: en küçük değerler sağ uçlardadır. $\\Delta x = 1$; alt toplam $f(1) + f(2) = 7 + 4 = 11$. $15$ yanıtı sol uçları almaktan çıkar; o üst toplamdır. $\\frac{40}{3}$ gerçek alandır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1854',
      who: 'Bernhard Riemann',
      text: 'Riemann, eğri altındaki alanı ince dikdörtgenlerin toplamıyla kesin olarak tanımladı. Dikdörtgenler inceldikçe toplam bir sayıya yaklaşıyorsa o sayı integraldir.\n\nFikir çok eskiydi: Arşimet MÖ 250 dolayında alanları ince dilimlere bölerek bulmuştu. Riemann ona sağlam bir tanım verdi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bir aracın yol bilgisayarı her an hızı kısa bir süreyle çarpar ve toplar: gidilen yolu böyle bulur.\n- Elektrik sayacı anlık gücü kısa sürelerle çarpıp toplar; faturadaki kWh bu toplamdır.\n- Bilgisayarlar integrali çok sayıda ince dilimi toplayarak hesaplar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Aralığı $n$ eş parçaya böl: $\\Delta x = \\frac{b - a}{n}$.\n- Alt toplam en küçük, üst toplam en büyük değerlerle hesaplanır; alan ikisinin arasındadır.\n- $n$ büyüdükçe iki toplam alana yaklaşır: bu limit $\\int_a^b f(x)\\,dx$.\n\nKarıştırma: Azalan fonksiyonda sol uçlar üst toplamı verir.',
    },
  ],
  gens: [
    // lower and upper sums
    (r, lv) => {
      if (lv === 1) {
        const m = r.int(1, 3);
        const c = r.int(0, 4);
        const n = r.int(3, 5);
        const f = (x: number) => m * x + c;
        const up = r.bool();
        const ans = rsum(f, 0, n, n, up ? 'right' : 'left');
        const other = rsum(f, 0, n, n, up ? 'left' : 'right');
        return numQ({
          text: `$f(x) = ${poly([m, c])}$ fonksiyonunun $[0, ${n}]$ aralığında $${n}$ eş dikdörtgenle hesaplanan ${up ? 'üst' : 'alt'} toplamı kaçtır?`,
          viz: { t: 'plot', x: [-0.5, n + 0.5], y: [-1, f(n) + 2], fns: [{ f, tone: 'acc' }], segs: rects(f, 0, n, n, up ? 'right' : 'left') },
          ans,
          wrong: [other, (m * n * n) / 2 + c * n, other + ans, ans + f(n)],
          sol: [`$\\Delta x = 1$. $f$ artan: ${up ? 'üst toplam sağ uçları' : 'alt toplam sol uçları'} kullanır.`, `Uçlar: $${Array.from({ length: n }, (_, i) => (up ? i + 1 : i)).join('$, $')}$`, `Toplam: $${Array.from({ length: n }, (_, i) => f(up ? i + 1 : i)).join(' + ')} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const c = r.int(0, 3);
        const n = r.int(2, 4);
        const d = r.pick([1, 2]);
        const b = n * d;
        const f = (x: number) => x * x + c;
        const up = r.bool();
        const ans = rsum(f, 0, b, n, up ? 'right' : 'left');
        const other = rsum(f, 0, b, n, up ? 'left' : 'right');
        const xs = Array.from({ length: n }, (_, i) => (up ? i + 1 : i) * d);
        return numQ({
          text: `$f(x) = x^2${cst(c)}$ fonksiyonunun $[0, ${b}]$ aralığında $${n}$ eş dikdörtgenle hesaplanan ${up ? 'üst' : 'alt'} toplamı kaçtır?`,
          viz: { t: 'plot', x: [-0.5, b + 0.5], y: [-1, f(b) + 2], fns: [{ f, tone: 'acc' }], segs: rects(f, 0, b, n, up ? 'right' : 'left') },
          ans,
          wrong: [other, ans / d, (b ** 3) / 3 + c * b, other + ans, d === 1 ? 2 * ans : ans / 2],
          sol: [`$\\Delta x = \\frac{${b}}{${n}} = ${d}$`, `${up ? 'Sağ' : 'Sol'} uçlar: $${xs.join('$, $')}$`, `Değerler: $${xs.map(f).join(' + ')} = ${xs.map(f).reduce((s, v) => s + v, 0)}$`, ...(d === 1 ? [] : [`$${d}$ ile çarp: $${ans}$`])],
          hint: "Toplamı $\\Delta x$ ile çarpmayı unutma.",
        });
      }
      const n = r.int(3, 4);
      const K = n * n + r.int(1, 6);
      const f = (x: number) => K - x * x;
      const ans = rsum(f, 0, n, n, 'left');
      const low = rsum(f, 0, n, n, 'right');
      return numQ({
        text: `$f(x) = ${K} - x^2$ fonksiyonunun $[0, ${n}]$ aralığında $${n}$ eş dikdörtgenle hesaplanan üst toplamı kaçtır?`,
        viz: { t: 'plot', x: [-0.5, n + 0.5], y: [-1, K + 1], fns: [{ f, tone: 'acc' }] },
        ans,
        wrong: [low, (ans + low) / 2, ans - K, low + K],
        sol: ['$f$ bu aralıkta azalandır: büyük değerler sol uçlarda.', `$\\Delta x = 1$; sol uçlar: $${Array.from({ length: n }, (_, i) => i).join('$, $')}$`, `Üst toplam: $${Array.from({ length: n }, (_, i) => f(i)).join(' + ')} = ${ans}$`],
        hint: 'Azalan fonksiyonda en büyük değer hangi uçtadır?',
      });
    },
    // width, the difference of the sums
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(-3, 3);
        const b = a + r.int(1, 9);
        const n = r.int(2, 8);
        return fracQ({
          text: `$[${a}, ${b}]$ aralığı $${n}$ eş parçaya bölünüyor. Her parçanın genişliği ($\\Delta x$) kaçtır?`,
          ans: [b - a, n],
          wrong: [[n, b - a], [b + a === 0 ? b - a + 1 : Math.abs(b + a), n], [b - a, n + 1], [b - a, n - 1]],
          sol: [`$\\Delta x = \\frac{b - a}{n}$`, `$\\Delta x = \\frac{${b} - ${par(a)}}{${n}} = ${fr(b - a, n)}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(0, 2);
        const b = a + r.int(1, 3);
        const c = r.int(0, 5);
        const n = r.int(2, 6);
        const f = (x: number) => x * x + c;
        const D = f(b) - f(a);
        return fracQ({
          text: `$f(x) = x^2${cst(c)}$ fonksiyonunun $[${a}, ${b}]$ aralığında $${n}$ eş dikdörtgenle hesaplanan üst toplamı ile alt toplamının farkı kaçtır?`,
          ans: [D * (b - a), n],
          wrong: [[D, 1], [b - a, n], [(f(b) + f(a)) * (b - a), n], [D, n], [D * (b - a), 1]],
          sol: ['$f$ artan: üst toplam sağ uçları, alt toplam sol uçları kullanır.', 'Farkta ortadaki terimler sadeleşir; yalnız $f(b) - f(a)$ kalır.', `Fark $= (f(${b}) - f(${a})) \\cdot \\Delta x = ${D} \\cdot ${fr(b - a, n)} = ${fr(D * (b - a), n)}$`],
          hint: 'İki toplamı alt alta yaz; ortak terimleri sadeleştir.',
        });
      }
      const b = r.int(1, 3);
      const m = r.pick([10, 100]);
      const c = r.int(0, 5);
      const ans = b ** 3 * m + 1;
      return numQ({
        text: `$f(x) = x^2${cst(c)}$ fonksiyonunun $[0, ${b}]$ aralığı $n$ eş parçaya bölünüyor. Üst toplam ile alt toplamın farkının $${tex(1 / m)}$ sayısından küçük olması için $n$ en az kaçtır?`,
        ans,
        wrong: [ans - 1, b * b * m + 1, b * m + 1, ans + 1],
        sol: [`Fark $= (f(${b}) - f(0)) \\cdot \\Delta x = ${b * b} \\cdot \\frac{${b}}{n} = \\frac{${b ** 3}}{n}$`, `$\\frac{${b ** 3}}{n} < ${tex(1 / m)}$ ise $n > ${b ** 3 * m}$`, `En küçük tam sayı: $n = ${ans}$`],
        hint: 'Artan fonksiyonda fark $(f(b) - f(a)) \\cdot \\Delta x$ olur.',
      });
    },
    // a table of speeds
    (r, lv) => {
      const name = r.pick(['Ali', 'Ece', 'Can', 'Elif', 'Mert', 'Zeynep']);
      const dt = lv === 1 ? 1 : r.pick([2, 5]);
      const v = [r.int(0, 6)];
      for (let i = 1; i < 5; i++) v.push(v[i - 1] + r.int(1, 5));
      const ts = v.map((_, i) => i * dt);
      const viz = { t: 'table' as const, head: ['$t$ (s)', ...ts.map((t) => `$${t}$`)], rows: [['$v$ (m/s)', ...v.map((x) => `$${x}$`)]] };
      const left = (v[0] + v[1] + v[2] + v[3]) * dt;
      const right = (v[1] + v[2] + v[3] + v[4]) * dt;
      if (lv < 3) {
        const useLeft = lv === 1;
        const ans = useLeft ? left : right;
        return numQ({
          text: `${name} bisikletle hızlanıyor. Hızı her $${dt}$ saniyede bir ölçülmüş. İlk $${4 * dt}$ saniyede gidilen yolu ${useLeft ? 'sol' : 'sağ'} uç toplamıyla tahmin et. Kaç metre bulursun?`,
          viz,
          ans,
          unit: 'm',
          wrong: [useLeft ? right : left, ans / dt === ans ? ans + v[4] : ans / dt, (v[0] + v[1] + v[2] + v[3] + v[4]) * dt, (left + right) / 2],
          sol: [`Her aralığın genişliği $\\Delta t = ${dt}$ s.`, `${useLeft ? 'Sol' : 'Sağ'} uçlardaki hızlar: $${(useLeft ? v.slice(0, 4) : v.slice(1)).join('$, $')}$`, `Yol $\\approx ${dt} \\cdot (${(useLeft ? v.slice(0, 4) : v.slice(1)).join(' + ')}) = ${ans}$ m`],
        });
      }
      const ans = right - left;
      return numQ({
        text: `${name} bisikletle hızlanıyor. Hızı her $${dt}$ saniyede bir ölçülmüş. İlk $${4 * dt}$ saniyedeki yol için sağ uç toplamı ile sol uç toplamı arasındaki fark kaç metredir?`,
        viz,
        ans,
        unit: 'm',
        wrong: [v[4] - v[0], right, left, ans + dt * v[0]],
        sol: ['Sağ uç toplamı ile sol uç toplamı ortak hızları içerir; bunlar sadeleşir.', `Fark $= (v_{son} - v_{ilk}) \\cdot \\Delta t$`, `$= (${v[4]} - ${v[0]}) \\cdot ${dt} = ${ans}$ m`],
        hint: 'İki toplamı uzun uzun hesaplamadan önce ortak terimlere bak.',
      });
    },
  ],
};

// ---------------------------------------------------------------- Belirli integral ve temel teorem
const belirli: Lesson = {
  id: 'ayt-belirli-integral',
  goal: 'Belirli integrali temel teoremle F(b) − F(a) olarak hesaplayabilir; sınır değiştirme, aralık parçalama ve tek-çift fonksiyon simetrisini kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Önceki derste alanı Riemann toplamının limiti olarak tanımladın: $\\int_a^b f(x)\\,dx$. Ama her seferinde dikdörtgen toplayıp limit almak çok uzun sürer.\n\nTers türevleri artık biliyorsun. Alan ile ters türev arasında bir bağ var mı?',
    },
    {
      k: 'explain',
      tag: 'neden',
      text: "$y = x$ doğrusunun altında, $0$ ile $b$ arasındaki alana $A(b)$ de. Bölge bir üçgendir: $A(b) = \\frac{b^2}{2}$.\n\nSürgüyle $b$ değerini değiştir. $A'(b) = b$: alan fonksiyonunun türevi, eğrinin $b$ noktasındaki yüksekliğidir.",
      viz: {
        t: 'dyn',
        param: { label: 'b', min: 0.5, max: 4, step: 0.5, value: 2 },
        view: (b) => ({ t: 'plot', x: [-0.3, 4.5], y: [-0.3, 4.5], fns: [{ f: (x) => x, label: 'y = x', tone: 'acc' }], area: { f: (x) => x, from: 0, to: b }, pts: [{ x: b, y: b, tone: 'warn' }] }),
        caption: (b) => `$A(${tex(b)}) = ${tex((b * b) / 2)}$; eğrinin yüksekliği $${tex(b)}$.`,
      },
    },
    {
      k: 'explain',
      text: "Neden hep böyle? $b$ biraz artınca alana ince bir şerit eklenir: genişliği çok küçük, yüksekliği yaklaşık $f(b)$. Öyleyse $A'(b) = f(b)$: alan fonksiyonu bir ters türevdir.\n\nBuradan **temel teorem** çıkar:\n\n$$\\int_a^b f(x)\\,dx = F(b) - F(a)$$",
      rule: "Temel teorem: $F' = f$ ise $\\int_a^b f(x)\\,dx = F(b) - F(a)$. Kısaca $[F(x)]_a^b$ yazılır.",
    },
    {
      k: 'example',
      text: '$\\int_1^3 x^2\\,dx$ integralini hesapla.',
      viz: { t: 'plot', x: [-0.3, 3.5], y: [-0.5, 10], fns: [{ f: sq, label: 'y = x²', tone: 'acc' }], area: { f: sq, from: 1, to: 3 } },
      lines: [
        'Bir ters türev: $F(x) = \\frac{x^3}{3}$. $C$ yazmaya gerek yok; çıkarmada sadeleşir.',
        '$\\int_1^3 x^2\\,dx = \\left[\\frac{x^3}{3}\\right]_1^3 = F(3) - F(1)$',
        '$= \\frac{27}{3} - \\frac{1}{3} = \\frac{26}{3}$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '- Sıra önemli: üst sınır eksi alt sınır, $F(b) - F(a)$.\n- Negatif sayıyı yerine koyarken parantez kullan: $F(x) = x^3$ ise $F(-2) = (-2)^3 = -8$.\n- Belirli integral bir sayıdır; sonuna $+\\,C$ yazılmaz.',
    },
    {
      k: 'quiz',
      text: '$\\int_0^2 (3x^2 - 2x)\\,dx$ kaçtır?',
      options: ['$8$', '$4$', '$12$', '$16$', '$2$'],
      answer: 1,
      why: 'Ters türev $x^3 - x^2$. $F(2) - F(0) = (8 - 4) - 0 = 4$. $8$ yanıtı, integral almadan $3x^2 - 2x$ ifadesine $2$ yazmaktan çıkar. $16$ ise üsse bölmeyi unutmaktan çıkar.',
    },
    {
      k: 'explain',
      text: 'Temel teoremden üç özellik çıkar:\n\n- $\\int_a^a f(x)\\,dx = F(a) - F(a) = 0$\n- $\\int_b^a f(x)\\,dx = -\\int_a^b f(x)\\,dx$: sınırlar yer değiştirince işaret değişir.\n- $\\int_a^b f\\,dx + \\int_b^c f\\,dx = \\int_a^c f\\,dx$: aralık parçalanabilir.',
      viz: { t: 'plot', x: [-0.3, 4.5], y: [-0.5, 6], fns: [{ f: (x) => 0.3 * x * x + 1, label: 'y = f(x)', tone: 'acc' }], area: { f: (x) => 0.3 * x * x + 1, from: 0, to: 4 }, vlines: [2] },
      rule: 'Sınırlar yer değiştirince integral işaret değiştirir; $\\int_a^b f\\,dx + \\int_b^c f\\,dx = \\int_a^c f\\,dx$.',
    },
    {
      k: 'input',
      text: '$\\int_1^5 f(x)\\,dx = 7$ ve $\\int_5^3 f(x)\\,dx = 2$ ise $\\int_1^3 f(x)\\,dx$ kaçtır?',
      answer: 9,
      hints: ['$\\int_5^3$ integralinin sınırlarını çevir: $\\int_3^5 f(x)\\,dx = -2$.', '$\\int_1^3 + \\int_3^5 = \\int_1^5$.'],
      solution: '$\\int_3^5 f(x)\\,dx = -2$. $\\int_1^3 f(x)\\,dx = \\int_1^5 - \\int_3^5 = 7 - (-2) = 9$.',
    },
    {
      k: 'explain',
      text: 'Tek fonksiyonun grafiği orijine göre simetriktir: $[-a, 0]$ ve $[0, a]$ parçalarının integralleri zıt işaretlidir; toplam $0$ olur.\n\nÇift fonksiyon $y$ eksenine göre simetriktir: iki parçanın integrali eşittir.',
      viz: { t: 'plot', x: [-2, 2], y: [-4, 4], fns: [{ f: (x) => x ** 3, label: 'y = x³ (tek)', tone: 'acc' }], area: { f: (x) => x ** 3, from: -1.5, to: 1.5 } },
      rule: '$f$ tek ise $\\int_{-a}^{a} f(x)\\,dx = 0$; $f$ çift ise $\\int_{-a}^{a} f(x)\\,dx = 2\\int_0^a f(x)\\,dx$.',
    },
    {
      k: 'quiz',
      text: '$\\int_{-2}^{2} (x^5 - 3x^3 + x^2)\\,dx$ kaçtır?',
      options: ['$0$', '$\\frac{8}{3}$', '$\\frac{16}{3}$', '$\\frac{32}{3}$', '$8$'],
      answer: 2,
      why: '$x^5$ ve $-3x^3$ tek: integralleri $0$. $x^2$ çift: $2\\int_0^2 x^2\\,dx = 2 \\cdot \\frac{8}{3} = \\frac{16}{3}$. $\\frac{8}{3}$ yanıtı, $2$ ile çarpmayı unutmaktan çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1822',
      who: 'Joseph Fourier',
      text: "Alan ile türevin ters işlemler olduğunu Newton ve Leibniz 17. yüzyılın sonunda gördü. Temel teorem kalkülüsün kalbi oldu.\n\nSınırları integral işaretinin altına ve üstüne yazma alışkanlığı ise Fourier'den kalır. 1822'deki ısı kitabında $\\int_a^b$ yazımını kullandı.",
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bir aracın iki an arasında gittiği yol, hız fonksiyonunun belirli integralidir.\n- Bir pompanın bir saatte bastığı su, debi fonksiyonunun belirli integralidir.\n- Mühendisler bir kirişe binen toplam yükü, yük dağılımının integraliyle bulur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Temel teorem: $\\int_a^b f(x)\\,dx = F(b) - F(a)$.\n- Sınırlar yer değiştirirse işaret değişir; aralık parçalanabilir.\n- Tek fonksiyonda $\\int_{-a}^{a} f\\,dx = 0$; çift fonksiyonda yarım aralığın iki katı.\n\nKarıştırma: Belirsiz integral bir fonksiyon ailesidir ($+\\,C$); belirli integral bir sayıdır.',
    },
  ],
  gens: [
    // computing with the fundamental theorem
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(1, 3);
        const m = r.int(1, 3);
        const k = (n + 1) * m;
        const b = r.int(1, 3);
        const ans = m * b ** (n + 1);
        return numQ({
          text: `$\\int_0^{${b}} ${k}${xp(n)}\\,dx$ kaçtır?`,
          ans,
          wrong: [k * b ** n, k * b ** (n + 1), m * b ** n, (k * b ** (n + 1)) / n],
          sol: [`Ters türev: $${cterm(m, 1, xp(n + 1))}$`, `$F(${b}) - F(0) = ${m === 1 ? '' : `${m} \\cdot `}${b}^{${n + 1}} - 0 = ${ans}$`],
        });
      }
      if (lv === 2) {
        const p = r.nz(-2, 2);
        const q = r.int(-3, 3);
        const s = r.int(-4, 4);
        const a = r.int(-2, 1);
        const b = a + r.int(1, 3);
        const F = (x: number) => p * x ** 3 + q * x * x + s * x;
        const f = (x: number) => 3 * p * x * x + 2 * q * x + s;
        const ans = F(b) - F(a);
        return numQ({
          text: `$\\int_{${a}}^{${b}} (${poly([3 * p, 2 * q, s])})\\,dx$ kaçtır?`,
          ans,
          positive: false,
          wrong: [F(b) + F(a), f(b) - f(a), F(a) - F(b), F(b)],
          sol: [`Ters türev: $F(x) = ${poly([p, q, s, 0])}$`, `$F(${b}) = ${F(b)}$, $F(${a}) = ${F(a)}$`, `$F(${b}) - F(${a}) = ${F(b)} - ${par(F(a))} = ${ans}$`],
          hint: 'Alt sınırı yerine koyarken parantez kullan.',
        });
      }
      const m = r.int(1, 6);
      const c = r.int(-5, 5);
      const v = m * m + c * m;
      return numQ({
        text: `$m > 0$ olmak üzere $\\int_0^{m} (2x${cst(c)})\\,dx = ${v}$ ise $m$ kaçtır?`,
        ans: m,
        positive: false,
        wrong: [-m - c, m + c, v - c, 2 * m],
        sol: [`$\\int_0^{m} (2x${cst(c)})\\,dx = ${poly([1, c, 0], 'm')}$`, `$${poly([1, c, -v], 'm')} = 0$`, `Kökler: $${m}$ ve $${-m - c}$`, `$m > 0$ koşulu: $m = ${m}$`],
        hint: 'İntegral $m$ için ikinci dereceden bir denklem verir.',
      });
    },
    // splitting and swapping the limits
    (r, lv) => {
      const a = r.int(-3, 1);
      const b = a + r.int(1, 3);
      const c = b + r.int(1, 3);
      const p = r.nz(-9, 9);
      const q = r.nz(-9, 9);
      if (lv === 1)
        return numQ({
          text: `$\\int_{${a}}^{${b}} f(x)\\,dx = ${p}$ ve $\\int_{${b}}^{${c}} f(x)\\,dx = ${q}$ ise $\\int_{${a}}^{${c}} f(x)\\,dx$ kaçtır?`,
          ans: p + q,
          positive: false,
          wrong: [p - q, q - p, -p - q, p * q],
          sol: ['Aralık parçalanabilir: $\\int_a^b + \\int_b^c = \\int_a^c$.', `$${p} + ${par(q)} = ${p + q}$`],
        });
      if (lv === 2)
        return numQ({
          text: `$\\int_{${a}}^{${c}} f(x)\\,dx = ${p}$ ve $\\int_{${c}}^{${b}} f(x)\\,dx = ${q}$ ise $\\int_{${a}}^{${b}} f(x)\\,dx$ kaçtır?`,
          ans: p + q,
          positive: false,
          wrong: [p - q, q - p, -p - q, p],
          sol: [`Sınırları çevir: $\\int_{${b}}^{${c}} f(x)\\,dx = ${-q}$`, `$\\int_{${a}}^{${b}} = \\int_{${a}}^{${c}} - \\int_{${b}}^{${c}} = ${p} - ${par(-q)} = ${p + q}$`],
          hint: 'Sınırları yer değiştirince işaret değişir.',
        });
      const k = r.pick([2, 3, -2, 4]);
      const m = r.nz(-4, 4);
      const L = b - a;
      const ans = -(k * p + m * L);
      return numQ({
        text: `$\\int_{${a}}^{${b}} f(x)\\,dx = ${p}$ ise $\\int_{${b}}^{${a}} (${k}f(x)${cst(m)})\\,dx$ kaçtır?`,
        ans,
        positive: false,
        wrong: [k * p + m * L, -k * p + m * L, -(k * p + m), k * p + m],
        sol: ['Sabitin integrali aralığın uzunluğuyla çarpılır: $\\int_a^b c\\,dx = c(b - a)$.', `$\\int_{${a}}^{${b}} (${k}f(x)${cst(m)})\\,dx = ${k} \\cdot ${par(p)} ${m < 0 ? '-' : '+'} ${Math.abs(m)} \\cdot ${L} = ${k * p + m * L}$`, `Sınırlar ters: sonuç $${-(k * p + m * L)}$`],
        hint: 'Sabitin integrali aralığın uzunluğuyla çarpılır; sınırlar ters verilmiş.',
      });
    },
    // odd and even functions
    (r, lv) => {
      const a = r.int(1, 3);
      if (lv === 1) {
        const k = r.nz(-5, 5);
        const c = r.nz(-6, 6);
        const ans = 2 * a * c;
        return numQ({
          text: `$\\int_{-${a}}^{${a}} (${poly([1, 0, k, c])})\\,dx$ kaçtır?`,
          ans,
          positive: false,
          wrong: [0, a * c, -ans, ans + 2 * a * k],
          sol: [`$x^3$ ve $${k === 1 ? '' : k === -1 ? '-' : k}x$ tek: bu terimlerin integrali $0$.`, `Kalan sabit: $\\int_{-${a}}^{${a}} ${par(c)}\\,dx = ${c} \\cdot ${2 * a} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const m = r.nz(-3, 3);
        const p = r.nz(-5, 5);
        const ans = 2 * m * a ** 3;
        return numQ({
          text: `$\\int_{-${a}}^{${a}} (${poly([1, 3 * m, p, 0])})\\,dx$ kaçtır?`,
          ans,
          positive: false,
          wrong: [m * a ** 3, 0, 4 * m * a ** 3, -ans],
          sol: [`$x^3$ ve $${p === 1 ? '' : p === -1 ? '-' : p}x$ tek: integralleri $0$.`, `$${3 * m}x^2$ çift: $2\\int_0^{${a}} ${3 * m}x^2\\,dx = 2 \\cdot \\left[${m === 1 ? '' : m === -1 ? '-' : m}x^3\\right]_0^{${a}}$`, `$= 2 \\cdot ${par(m)} \\cdot ${a ** 3} = ${ans}$`],
        });
      }
      const P = 2 * r.nz(-6, 6);
      const b = a + r.int(1, 3);
      const Q = r.nz(-9, 9);
      const ans = Q - P / 2;
      return numQ({
        text: `$f$ çift fonksiyondur. $\\int_{-${a}}^{${a}} f(x)\\,dx = ${P}$ ve $\\int_0^{${b}} f(x)\\,dx = ${Q}$ ise $\\int_{${a}}^{${b}} f(x)\\,dx$ kaçtır?`,
        ans,
        positive: false,
        wrong: [Q - P, Q + P / 2, P / 2 - Q, Q - 2 * P],
        sol: [`$f$ çift: $\\int_0^{${a}} f(x)\\,dx = \\frac{${P}}{2} = ${P / 2}$`, `$\\int_{${a}}^{${b}} = \\int_0^{${b}} - \\int_0^{${a}}$`, `$= ${Q} - ${par(P / 2)} = ${ans}$`],
        hint: 'Çift fonksiyonda $[-a, a]$ integrali, $[0, a]$ integralinin iki katıdır.',
      });
    },
  ],
};

// ---------------------------------------------------------------- İntegral ve alan
const alan: Lesson = {
  id: 'ayt-integral-alan',
  goal: 'Bir eğri ile x ekseni arasında kalan alanı, eğrinin eksenin altına indiği parçaları ayırarak hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir araç önce ileri gidip sonra geri dönerse hız fonksiyonunun integrali yer değiştirmeyi verir: geri giden yol çıkarılır. Ama yakıt, gidilen toplam yola göre harcanır.\n\nİntegral "işaretli" bir alan verir. Gerçek alanı istiyorsak eksenin altındaki parçaları ayrı ele almalıyız.',
      viz: { t: 'plot', x: [-0.5, 5], y: [-3, 4], fns: [{ f: (x) => 3 - x, label: 'v = 3 − t', tone: 'acc' }], area: { f: (x) => 3 - x, from: 0, to: 4.5 } },
    },
    {
      k: 'explain',
      text: '$[a, b]$ aralığında $f(x) \\ge 0$ ise eğri eksenin üstündedir. Bu durumda integral doğrudan alanı verir:\n\n$$A = \\int_a^b f(x)\\,dx$$\n\nÖrnek: $y = x^2$ ile $x$ ekseni arasında, $[0, 3]$ aralığındaki alan $\\frac{27}{3} = 9$ olur.',
      viz: { t: 'plot', x: [-0.5, 3.5], y: [-1, 10], fns: [{ f: sq, label: 'y = x²', tone: 'acc' }], area: { f: sq, from: 0, to: 3 } },
      rule: '$[a, b]$ aralığında $f(x) \\ge 0$ ise eğri ile $x$ ekseni arasındaki alan $\\int_a^b f(x)\\,dx$ olur.',
    },
    {
      k: 'explain',
      text: '$f(x) \\le 0$ ise eğri eksenin altındadır. Dikdörtgen yükseklikleri negatif olur; integral negatif çıkar. Alan negatif olamaz: integralin işaretini değiştir.\n\n$$A = -\\int_a^b f(x)\\,dx = \\int_a^b |f(x)|\\,dx$$\n\n$|f(x)|$, "f x in mutlak değeri" diye okunur.',
      viz: { t: 'plot', x: [-0.5, 3.5], y: [-3, 2], fns: [{ f: (x) => x * x - 3 * x, label: 'y = x² − 3x', tone: 'acc' }], area: { f: (x) => x * x - 3 * x, from: 0, to: 3 } },
      rule: '$f(x) \\le 0$ olan aralıkta alan $-\\int_a^b f(x)\\,dx$ olur. Alan her zaman pozitiftir.',
    },
    {
      k: 'quiz',
      text: '$y = x^2 - 4x$ eğrisi ile $x$ ekseni arasında kalan kapalı bölgenin alanı kaç birimkaredir?',
      options: ['$-\\frac{32}{3}$', '$\\frac{32}{3}$', '$\\frac{16}{3}$', '$\\frac{64}{3}$', '$32$'],
      answer: 1,
      why: 'Kökler $0$ ve $4$; arada eğri eksenin altında. $\\int_0^4 (x^2 - 4x)\\,dx = \\frac{64}{3} - 32 = -\\frac{32}{3}$. Alan pozitif: $\\frac{32}{3}$. $-\\frac{32}{3}$ integralin kendisidir, alan değil.',
    },
    {
      k: 'explain',
      text: 'Eğri aralığın bir kısmında üstte, bir kısmında altta olabilir. Sürgüyle $b$ değerini değiştir: $y = x - 2$ için integral ile alan $b > 2$ olunca ayrılır.\n\nÇözüm: önce kökleri bul, aralığı köklerden parçala, her parçanın alanını ayrı hesapla ve topla.',
      viz: {
        t: 'dyn',
        param: { label: 'b', min: 0.5, max: 5, step: 0.5, value: 4 },
        view: (b) => ({ t: 'plot', x: [-0.5, 5.5], y: [-3, 4], fns: [{ f: (x) => x - 2, label: 'y = x − 2', tone: 'acc' }], area: { f: (x) => x - 2, from: 0, to: b }, vlines: [b] }),
        caption: (b) => `$[0, ${tex(b)}]$: integral $${tex((b * b) / 2 - 2 * b)}$, alan $${tex(b <= 2 ? 2 * b - (b * b) / 2 : 2 + ((b - 2) * (b - 2)) / 2)}$`,
      },
      rule: 'Eğri ekseni kesiyorsa aralığı köklerden parçala; her parçanın alanını pozitif alıp topla.',
    },
    {
      k: 'example',
      text: '$y = x^2 - 1$ eğrisi ile $x$ ekseni arasında, $[0, 2]$ aralığında kalan alanı bul.',
      viz: { t: 'plot', x: [-0.5, 2.5], y: [-1.5, 3.5], fns: [{ f: (x) => x * x - 1, label: 'y = x² − 1', tone: 'acc' }], area: { f: (x) => x * x - 1, from: 0, to: 2 }, pts: [{ x: 1, y: 0, label: '1' }] },
      lines: [
        'Kök: $x^2 - 1 = 0$ ise $x = 1$. $[0, 1]$ aralığında eğri altta, $[1, 2]$ aralığında üstte.',
        '$\\int_0^1 (x^2 - 1)\\,dx = \\frac{1}{3} - 1 = -\\frac{2}{3}$; alan $\\frac{2}{3}$',
        '$\\int_1^2 (x^2 - 1)\\,dx = \\left(\\frac{8}{3} - 2\\right) - \\left(\\frac{1}{3} - 1\\right) = \\frac{4}{3}$',
        'Toplam alan: $\\frac{2}{3} + \\frac{4}{3} = 2$. Tek integral alsaydın $\\frac{2}{3}$ bulurdun; yanlış olurdu.',
      ],
    },
    {
      k: 'input',
      text: '$y = 3x^2 - 6x$ eğrisi ile $x$ ekseni arasında kalan kapalı bölgenin alanı kaçtır?',
      answer: 4,
      hints: ['Kökleri bul: $3x(x - 2) = 0$.', '$\\int_0^2 (3x^2 - 6x)\\,dx$ negatif çıkacak; işaretini değiştir.'],
      solution: 'Kökler $0$ ve $2$. $\\int_0^2 (3x^2 - 6x)\\,dx = [x^3 - 3x^2]_0^2 = 8 - 12 = -4$. Eğri eksenin altında; alan $4$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\int_{-1}^{1} x^3\\,dx = 0$ çıkar. Ama bölgenin alanı $0$ değildir: iki parçanın alanı $\\frac{1}{4}$ ve $\\frac{1}{4}$, toplam $\\frac{1}{2}$.\n\nSoru "alan" diyorsa önce eğrinin eksenin altına inip inmediğine bak.',
      viz: { t: 'plot', x: [-1.5, 1.5], y: [-1.5, 1.5], fns: [{ f: (x) => x ** 3, label: 'y = x³', tone: 'acc' }], area: { f: (x) => x ** 3, from: -1, to: 1 } },
    },
    {
      k: 'explain',
      text: 'Bir kısayol: $y = a(x - x_1)(x - x_2)$ parabolü ile $x$ ekseni arasındaki alan yalnız $a$ katsayısına ve kökler arası uzaklığa bağlıdır.\n\n$$A = \\frac{|a|\\,(x_2 - x_1)^3}{6}$$\n\nDeneme: $y = x^2 - 4x$ için $a = 1$, uzaklık $4$: $\\frac{64}{6} = \\frac{32}{3}$.',
      rule: 'Parabol ile x ekseni arasında, iki kök arasındaki alan $\\frac{|a|\\,d^3}{6}$; $d$ kökler arası uzaklık.',
    },
    {
      k: 'quiz',
      text: '$y = -x^2 + 2x + 3$ eğrisi ile $x$ ekseni arasında kalan kapalı bölgenin alanı kaçtır?',
      options: ['$\\frac{32}{3}$', '$\\frac{64}{3}$', '$9$', '$\\frac{16}{3}$', '$-\\frac{32}{3}$'],
      answer: 0,
      why: '$-x^2 + 2x + 3 = -(x - 3)(x + 1)$: kökler $-1$ ve $3$, uzaklık $4$, $|a| = 1$. Alan $\\frac{4^3}{6} = \\frac{32}{3}$. Bu kez eğri eksenin üstünde: integral de $\\frac{32}{3}$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1350 dolayı',
      who: 'Nicole Oresme',
      text: 'Oresme, hızı dikey, zamanı yatay çizgiyle gösterdi. Düzgün hızlanan bir cismin aldığı yolun, bu çizimin altındaki alana eşit olduğunu gösterdi.\n\nHız grafiğinin altındaki alanın yolu vermesi, integralin alan yorumunun en eski örneklerinden biridir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Eczacılıkta ilacın kandaki derişim grafiğinin altındaki alan (AUC), vücudun aldığı toplam ilaç miktarını gösterir.\n- Bir güneş panelinin gün boyu ürettiği enerji, güç grafiğinin altındaki alandır.\n- Fizikte hız-zaman grafiğinin altındaki alan alınan yoldur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Eğri eksenin üstündeyse alan $\\int_a^b f(x)\\,dx$; altındaysa $-\\int_a^b f(x)\\,dx$.\n- Eğri ekseni kesiyorsa köklerden parçala, her parçayı pozitif alıp topla.\n- Parabol ile eksen arası: $\\frac{|a|\\,d^3}{6}$.\n\nKarıştırma: İntegral işaretli alandır; alan sorusunda negatif sonuç olamaz.',
    },
  ],
  gens: [
    // parabolas
    (r, lv) => {
      if (lv === 1) {
        const b = r.int(1, 3);
        const c = r.int(1, 4);
        const f = (x: number) => x * x + c;
        return fracQ({
          text: `$y = x^2 + ${c}$ eğrisi, $x$ ekseni, $x = 0$ ve $x = ${b}$ doğruları arasında kalan bölgenin alanı kaçtır?`,
          viz: { t: 'plot', x: [-0.5, b + 0.5], y: [-1, f(b) + 1], fns: [{ f, tone: 'acc' }], area: { f, from: 0, to: b } },
          ans: [b ** 3 + 3 * c * b, 3],
          wrong: [[b ** 3, 3], [b ** 3 + c * b, 3], [b ** 3 + 3 * c, 3], [b * b + c * b, 1], [f(b) * b, 1]],
          sol: [`Eğri eksenin üstünde: $A = \\int_0^{${b}} (x^2 + ${c})\\,dx$`, `$= \\left[\\frac{x^3}{3} + ${c}x\\right]_0^{${b}} = \\frac{${b ** 3}}{3} + ${c * b} = ${fr(b ** 3 + 3 * c * b, 3)}$`],
        });
      }
      if (lv === 2) {
        const p = r.int(1, 5);
        const f = (x: number) => x * x - p * x;
        return fracQ({
          text: `$y = ${poly([1, -p, 0])}$ eğrisi ile $x$ ekseni arasında kalan kapalı bölgenin alanı kaçtır?`,
          viz: { t: 'plot', x: [-1, p + 1], y: [-(p * p) / 4 - 1, 3], fns: [{ f, tone: 'acc' }], area: { f, from: 0, to: p } },
          ans: [p ** 3, 6],
          wrong: [[-(p ** 3), 6], [p ** 3, 3], [p ** 3, 2], [p ** 2, 6], [p ** 3, 12]],
          sol: [`Kökler: $x(x - ${p}) = 0$ ise $0$ ve $${p}$. Arada eğri eksenin altında.`, `$\\int_0^{${p}} (${poly([1, -p, 0])})\\,dx = \\frac{${p ** 3}}{3} - \\frac{${p ** 3}}{2} = -${fr(p ** 3, 6)}$`, `Alan: $${fr(p ** 3, 6)}$`],
          hint: 'Önce kökleri bul; eğri hangi tarafta?',
        });
      }
      const k = r.int(1, 2);
      const c = k + r.int(1, 2);
      const f = (x: number) => x * x - k * k;
      const net: [number, number] = [c ** 3 - 3 * k * k * c, 3];
      return fracQ({
        text: `$y = x^2 - ${k * k}$ eğrisi, $x$ ekseni, $x = 0$ ve $x = ${c}$ doğruları arasında kalan bölgelerin toplam alanı kaçtır?`,
        viz: { t: 'plot', x: [-0.5, c + 0.5], y: [-k * k - 1, f(c) + 1], fns: [{ f, tone: 'acc' }], area: { f, from: 0, to: c } },
        ans: [c ** 3 - 3 * k * k * c + 4 * k ** 3, 3],
        wrong: [net, [-net[0], 3], [2 * k ** 3, 3], [c ** 3 - k ** 3, 3], [c ** 3 - 3 * k * k * c + 2 * k ** 3, 3]],
        sol: [`Kök: $x = ${k}$. $[0, ${k}]$ altta, $[${k}, ${c}]$ üstte.`, `$\\int_0^{${k}} (x^2 - ${k * k})\\,dx = -${fr(2 * k ** 3, 3)}$; alan $${fr(2 * k ** 3, 3)}$`, `$\\int_{${k}}^{${c}} (x^2 - ${k * k})\\,dx = ${fr(c ** 3 - 3 * k * k * c + 2 * k ** 3, 3)}$`, `Toplam: $${fr(c ** 3 - 3 * k * k * c + 4 * k ** 3, 3)}$`],
        hint: 'Aralığı kökten ikiye ayır; tek integral alma.',
      });
    },
    // lines and signed regions
    (r, lv) => {
      if (lv === 1) {
        const m = r.int(1, 3);
        const c = r.int(1, 4);
        const b = r.int(2, 4);
        const f = (x: number) => m * x + c;
        const ans = ((c + f(b)) * b) / 2;
        return numQ({
          text: `$y = ${poly([m, c])}$ doğrusu, $x$ ekseni, $x = 0$ ve $x = ${b}$ doğruları arasında kalan bölgenin alanı kaçtır?`,
          viz: { t: 'plot', x: [-0.5, b + 0.5], y: [-1, f(b) + 1], fns: [{ f, tone: 'acc' }], area: { f, from: 0, to: b } },
          ans,
          wrong: [f(b) * b, (m * b * b) / 2, c * b, ans + c, (f(b) * b) / 2],
          sol: [`$\\int_0^{${b}} (${poly([m, c])})\\,dx = \\left[${cterm(m, 2, 'x^2')} + ${c}x\\right]_0^{${b}}$`, `$= ${tex((m * b * b) / 2)} + ${c * b} = ${tex(ans)}$`, 'Bölge bir yamuktur; yamuk alanı formülü de aynı sonucu verir.'],
        });
      }
      if (lv === 2) {
        const p = r.int(1, 3);
        const q = p + r.int(1, 3);
        const f = (x: number) => x - p;
        const ans = (p * p) / 2 + ((q - p) * (q - p)) / 2;
        const net = ((q - p) * (q - p)) / 2 - (p * p) / 2;
        return numQ({
          text: `$y = x - ${p}$ doğrusu, $x$ ekseni, $x = 0$ ve $x = ${q}$ doğruları arasında kalan bölgelerin toplam alanı kaçtır?`,
          viz: { t: 'plot', x: [-0.5, q + 0.5], y: [-p - 1, q - p + 1], fns: [{ f, tone: 'acc' }], area: { f, from: 0, to: q } },
          ans,
          positive: false,
          wrong: [net, -net, (q * q) / 2, (p * p) / 2, ans + p],
          sol: [`Kök: $x = ${p}$. Sol parça eksenin altında, sağ parça üstte.`, `Sol üçgen: $\\frac{${p} \\cdot ${p}}{2} = ${tex((p * p) / 2)}$; sağ üçgen: $\\frac{${q - p} \\cdot ${q - p}}{2} = ${tex(((q - p) * (q - p)) / 2)}$`, `Toplam alan: $${tex(ans)}$`],
          hint: 'Doğru ekseni nerede kesiyor? Oluşan iki üçgenin alanını ayrı bul.',
        });
      }
      const f = (x: number) => 0.5 * x * (x - 2) * (x - 4);
      const A1 = r.int(2, 8);
      const A2 = r.int(2, 8);
      const A3 = r.int(2, 8);
      const N = A1 - A2 + A3;
      return numQ({
        text: `Şekildeki $f$ fonksiyonu için $[0, 5]$ aralığında eğri ile $x$ ekseni arasındaki bölgeler sırayla $A_1$, $A_2$, $A_3$; $A_1 = ${A1}$ ve $A_3 = ${A3}$ birimkaredir. $\\int_0^5 f(x)\\,dx = ${N}$ ise $A_2$ kaçtır?`,
        viz: { t: 'plot', x: [-0.5, 5.5], y: [-3, 5], fns: [{ f, label: 'y = f(x)', tone: 'acc' }], area: { f, from: 0, to: 5 }, pts: [{ x: 1, y: 0.8, label: 'A₁' }, { x: 3, y: -0.8, label: 'A₂' }, { x: 4.6, y: 0.8, label: 'A₃' }] },
        ans: A2,
        positive: false,
        wrong: [N - A1 - A3, A1 + A3 + N, A1 + A3, N, A2 + 2],
        sol: ['$A_2$ eksenin altında: integrale $-A_2$ olarak girer.', `$\\int_0^5 f(x)\\,dx = A_1 - A_2 + A_3$`, `$${N} = ${A1} - A_2 + ${A3}$ ise $A_2 = ${A2}$`],
        hint: 'Eksenin altındaki bölge integrale eksi işaretle katılır.',
      });
    },
    // cubics
    (r, lv) => {
      const cube = (x: number) => x ** 3;
      if (lv === 1) {
        const b = r.int(1, 3);
        const a = r.pick([1, 2, 3]);
        const f = (x: number) => a * x ** 3;
        return fracQ({
          text: `$y = ${a === 1 ? '' : a}x^3$ eğrisi, $x$ ekseni ve $x = ${b}$ doğrusu arasında kalan bölgenin alanı kaçtır?`,
          viz: { t: 'plot', x: [-0.5, b + 0.5], y: [-1, a * b ** 3 + 1], fns: [{ f, tone: 'acc' }], area: { f, from: 0, to: b } },
          ans: [a * b ** 4, 4],
          wrong: [[a * b ** 4, 3], [a * b ** 3, 4], [3 * a * b * b, 1], [a * b ** 4, 1], [b ** 4, 4]],
          sol: [`$\\int_0^{${b}} ${a === 1 ? '' : a}x^3\\,dx = \\left[${a === 1 ? '' : a}\\cdot\\frac{x^4}{4}\\right]_0^{${b}}$`.replace('[\\cdot', '['), `$= \\frac{${a * b ** 4}}{4} = ${fr(a * b ** 4, 4)}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(1, 2);
        const b = r.int(1, 3);
        return fracQ({
          text: `$y = x^3$ eğrisi, $x$ ekseni, $x = -${a}$ ve $x = ${b}$ doğruları arasında kalan bölgelerin toplam alanı kaçtır?`,
          viz: { t: 'plot', x: [-a - 0.5, b + 0.5], y: [-(a ** 3) - 1, b ** 3 + 1], fns: [{ f: cube, tone: 'acc' }], area: { f: cube, from: -a, to: b } },
          ans: [a ** 4 + b ** 4, 4],
          wrong: [[b ** 4 - a ** 4, 4], [a ** 4 - b ** 4, 4], [(b + a) ** 4, 4], [a ** 4 + b ** 4, 3], [b ** 4, 4]],
          sol: ['$[-' + a + ', 0]$ aralığında eğri eksenin altında; ayrı hesapla.', `Sol parça: $\\left|\\int_{-${a}}^{0} x^3\\,dx\\right| = ${fr(a ** 4, 4)}$`, `Sağ parça: $\\int_0^{${b}} x^3\\,dx = ${fr(b ** 4, 4)}$`, `Toplam: $${fr(a ** 4 + b ** 4, 4)}$`],
          hint: 'Tek integral, iki parçayı birbirinden çıkarır.',
        });
      }
      const k = r.int(1, 3);
      const f = (x: number) => x ** 3 - k * k * x;
      return fracQ({
        text: `$y = x^3 - ${k * k}x$ eğrisi ile $x$ ekseni arasında kalan kapalı bölgelerin toplam alanı kaçtır?`,
        viz: { t: 'plot', x: [-k - 0.7, k + 0.7], y: [-0.6 * k ** 3 - 1, 0.6 * k ** 3 + 1], fns: [{ f, tone: 'acc' }], area: { f, from: -k, to: k } },
        ans: [k ** 4, 2],
        wrong: [[0, 1], [k ** 4, 4], [k ** 4, 1], [3 * k ** 4, 4], [k ** 4, 3]],
        sol: [`Kökler: $x(x - ${k})(x + ${k}) = 0$ ise $-${k}$, $0$, $${k}$.`, 'Fonksiyon tek: iki parçanın alanı eşit.', `$\\int_0^{${k}} (${k * k}x - x^3)\\,dx = ${fr(k ** 4, 2)} - ${fr(k ** 4, 4)} = ${fr(k ** 4, 4)}$`, `Toplam: $2 \\cdot ${fr(k ** 4, 4)} = ${fr(k ** 4, 2)}$`],
        hint: '$\\int_{-' + k + '}^{' + k + '}$ sıfır çıkar; alan sıfır değildir.',
      });
    },
  ],
};

// ---------------------------------------------------------------- İki eğri arasındaki alan
/** vertical hatch lines between two curves, to show the region between them */
function hatch(f: (x: number) => number, g: (x: number) => number, a: number, b: number, n = 16): Seg[] {
  const out: Seg[] = [];
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    out.push({ a: [x, f(x)], b: [x, g(x)], tone: 'info' });
  }
  return out;
}
const idf = (x: number) => x;
const ikiEgri: Lesson = {
  id: 'ayt-iki-egri-alan',
  goal: 'İki eğri arasında kalan alanı, kesişim noktalarını bulup üstteki eğriden alttakini çıkararak hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$y = x$ doğrusu ile $y = x^2$ parabolü $x = 0$ ve $x = 1$ noktalarında kesişir. Aralarında mercek gibi bir bölge kalır.\n\nBu bölge $x$ eksenine değmez. Şimdiye kadarki yöntem eğri ile eksen arasındaki alanı veriyordu. Bu alanı nasıl buluruz?',
      viz: { t: 'plot', x: [-0.3, 1.4], y: [-0.3, 1.4], fns: [{ f: idf, label: 'y = x', tone: 'acc' }, { f: sq, label: 'y = x²', tone: 'warn' }], segs: hatch(idf, sq, 0, 1) },
    },
    {
      k: 'explain',
      text: '$y = x$ altındaki alandan $y = x^2$ altındaki alanı çıkar. Geriye aradaki bölge kalır:\n\n$$A = \\int_0^1 x\\,dx - \\int_0^1 x^2\\,dx = \\int_0^1 (x - x^2)\\,dx$$\n\nGenel kural: üstteki eğriden alttakini çıkar, integral al.',
      viz: { t: 'plot', x: [-0.3, 1.4], y: [-0.3, 1.4], fns: [{ f: idf, label: 'y = x', tone: 'acc' }, { f: sq, label: 'y = x²', tone: 'warn' }], area: { f: sq, from: 0, to: 1 }, segs: hatch(idf, sq, 0, 1) },
      rule: '$[a, b]$ aralığında $f(x) \\ge g(x)$ ise iki eğri arasındaki alan $\\int_a^b (f(x) - g(x))\\,dx$ olur.',
    },
    {
      k: 'explain',
      tag: 'neden',
      text: 'Sürgüyle iki eğriyi birlikte aşağı kaydır. Bölge $x$ ekseninin altına inse bile alan değişmez.\n\nNeden? $(x - s) - (x^2 - s) = x - x^2$: kaydırma farkta sadeleşir. Bu yüzden eğrilerin eksene göre nerede olduğu önemli değildir; yalnız hangisinin üstte olduğu önemlidir.',
      viz: {
        t: 'dyn',
        param: { label: 's', min: 0, max: 2, step: 0.25, value: 0 },
        view: (s) => ({ t: 'plot', x: [-0.3, 1.4], y: [-2.3, 1.4], fns: [{ f: (x) => x - s, tone: 'acc' }, { f: (x) => x * x - s, tone: 'warn' }], segs: hatch((x) => x - s, (x) => x * x - s, 0, 1) }),
        caption: (s) => `$s = ${tex(s)}$: alan yine $\\frac{1}{6}$`,
      },
    },
    {
      k: 'quiz',
      text: '$y = x$ ile $y = x^2$ arasında kalan bölgenin alanı kaçtır?',
      options: ['$\\frac{1}{2}$', '$\\frac{1}{6}$', '$-\\frac{1}{6}$', '$\\frac{5}{6}$', '$\\frac{1}{3}$'],
      answer: 1,
      why: '$[0, 1]$ aralığında $x \\ge x^2$. $\\int_0^1 (x - x^2)\\,dx = \\frac{1}{2} - \\frac{1}{3} = \\frac{1}{6}$. $-\\frac{1}{6}$, çıkarma sırasını ters almaktan çıkar.',
    },
    {
      k: 'explain',
      text: 'Sınırlar verilmemişse kesişim noktalarını bul: $f(x) = g(x)$ denklemini çöz.\n\nSonra aradaki bir noktayı iki fonksiyonda dene: büyük çıkan üstteki eğridir. Örneğin $y = x + 2$ ile $y = x^2$ için $x = 0$: $2 > 0$, doğru üstte.',
      rule: 'Sınırlar verilmemişse $f(x) = g(x)$ denkleminin kökleri sınırlardır. Aradaki bir noktada büyük çıkan eğri üsttedir.',
    },
    {
      k: 'example',
      text: '$y = x^2$ ile $y = x + 2$ arasında kalan bölgenin alanını bul.',
      viz: { t: 'plot', x: [-1.5, 2.5], y: [-0.5, 4.5], fns: [{ f: sq, label: 'y = x²', tone: 'warn' }, { f: (x) => x + 2, label: 'y = x + 2', tone: 'acc' }], segs: hatch((x) => x + 2, sq, -1, 2), pts: [{ x: -1, y: 1 }, { x: 2, y: 4 }] },
      lines: [
        'Kesişim: $x^2 = x + 2$ ise $x^2 - x - 2 = 0$, $x = -1$ ve $x = 2$.',
        '$x = 0$ için doğru $2$, parabol $0$: doğru üstte.',
        '$A = \\int_{-1}^{2} (x + 2 - x^2)\\,dx = \\left[\\frac{x^2}{2} + 2x - \\frac{x^3}{3}\\right]_{-1}^{2}$',
        '$= \\left(2 + 4 - \\frac{8}{3}\\right) - \\left(\\frac{1}{2} - 2 + \\frac{1}{3}\\right) = \\frac{10}{3} + \\frac{7}{6} = \\frac{9}{2}$',
      ],
    },
    {
      k: 'input',
      text: '$y = x^2$ parabolü ile $y = 4$ doğrusu arasında kalan bölgenin alanı kaçtır? (Kesir olarak yazabilirsin: 7/2 gibi.)',
      answer: '32/3',
      hints: ['Kesişim: $x^2 = 4$ ise $x = -2$ ve $x = 2$.', 'Doğru üstte: $\\int_{-2}^{2} (4 - x^2)\\,dx$.'],
      solution: 'Kesişim $-2$ ve $2$. $\\int_{-2}^{2} (4 - x^2)\\,dx = \\left[4x - \\frac{x^3}{3}\\right]_{-2}^{2} = \\left(8 - \\frac{8}{3}\\right) - \\left(-8 + \\frac{8}{3}\\right) = \\frac{32}{3}$.',
    },
    {
      k: 'explain',
      text: 'Parabol ile doğru (ya da iki parabol) arasındaki alan için kısayol: farkları $f(x) - g(x) = a(x - x_1)(x - x_2)$ biçimindeyse\n\n$$A = \\frac{|a|\\,(x_2 - x_1)^3}{6}$$\n\nÖrnekte $x + 2 - x^2$ için $|a| = 1$, uzaklık $3$: $\\frac{27}{6} = \\frac{9}{2}$.',
      rule: 'İki eğrinin farkı ikinci dereceden ve baş katsayısı $a$ ise aradaki alan $\\frac{|a|\\,d^3}{6}$; $d$ kesişimler arası uzaklık.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Eğriler ikiden fazla noktada kesişebilir. O zaman hangi eğrinin üstte olduğu aralıkta değişir.\n\nHer parçada ayrı ayrı "üstteki eksi alttaki" al. Tek integral alırsan parçalar birbirini götürebilir.',
      viz: { t: 'plot', x: [-1.5, 1.5], y: [-1.5, 1.5], fns: [{ f: (x) => x ** 3, label: 'y = x³', tone: 'warn' }, { f: idf, label: 'y = x', tone: 'acc' }], segs: hatch((x) => x ** 3, idf, -1, 1, 20) },
    },
    {
      k: 'quiz',
      text: '$y = x^3$ ile $y = x$ arasında kalan bölgelerin toplam alanı kaçtır?',
      options: ['$0$', '$\\frac{1}{4}$', '$\\frac{1}{2}$', '$1$', '$-\\frac{1}{2}$'],
      answer: 2,
      why: 'Kesişim: $-1$, $0$, $1$. $[0, 1]$ aralığında $x$ üstte: $\\int_0^1 (x - x^3)\\,dx = \\frac{1}{4}$. Simetriden sol parça da $\\frac{1}{4}$. Toplam $\\frac{1}{2}$. $0$, tek integral almaktan çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 250 dolayı',
      who: 'Arşimet',
      text: 'Arşimet, bir parabol ile bir doğru arasında kalan bölgenin alanını buldu. Bu alan, bölgenin içine çizilen belirli bir üçgenin alanının $\\frac{4}{3}$ katıdır.\n\nDene: $y = 4 - x^2$ ile $x$ ekseni arası $\\frac{32}{3}$; köşeleri $(-2, 0)$, $(2, 0)$, $(0, 4)$ olan üçgen $8$; $8 \\cdot \\frac{4}{3} = \\frac{32}{3}$.',
      viz: { t: 'plot', x: [-2.5, 2.5], y: [-0.5, 4.5], fns: [{ f: (x) => 4 - x * x, label: 'y = 4 − x²', tone: 'acc' }], area: { f: (x) => 4 - x * x, from: -2, to: 2 }, segs: [{ a: [-2, 0], b: [0, 4], tone: 'warn' }, { a: [0, 4], b: [2, 0], tone: 'warn' }] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Ekonomide gelir eşitsizliğini ölçen Gini katsayısı, iki eğri arasındaki alandan hesaplanır.\n- Bir şirketin gelir ve gider eğrileri arasındaki alan, bir dönemdeki toplam kârı verir.\n- Mühendisler bir yol kesitinde kazılacak toprağı, arazi eğrisi ile yol eğrisi arasındaki alandan bulur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İki eğri arasındaki alan: $\\int_a^b (\\text{üstteki} - \\text{alttaki})\\,dx$.\n- Sınırlar verilmemişse kesişim noktalarını bul.\n- Fark ikinci dereceden ise alan $\\frac{|a|\\,d^3}{6}$.\n\nKarıştırma: Eğriler aralık içinde yer değiştiriyorsa her parçayı ayrı hesapla.',
    },
  ],
  gens: [
    // a parabola and a line, two parabolas
    (r, lv) => {
      if (lv === 1) {
        const c = r.pick([1, 2, 3, 4, -1, -2, -3]);
        const lo = Math.min(0, c);
        const hi = Math.max(0, c);
        const line = (x: number) => c * x;
        const d = Math.abs(c);
        return fracQ({
          text: `$y = x^2$ parabolü ile $y = ${c === 1 ? '' : c === -1 ? '-' : c}x$ doğrusu arasında kalan bölgenin alanı kaçtır?`,
          viz: { t: 'plot', x: [lo - 1, hi + 1], y: [-1, c * c + 1], fns: [{ f: sq, tone: 'warn' }, { f: line, tone: 'acc' }], segs: hatch(line, sq, lo, hi) },
          ans: [d ** 3, 6],
          wrong: [[d ** 3, 2], [d ** 3, 3], [-(d ** 3), 6], [d * d, 6], [d ** 3, 12]],
          sol: [`Kesişim: $x^2 = ${c === 1 ? '' : c === -1 ? '-' : c}x$ ise $x = 0$ ve $x = ${c}$.`, `Arada doğru üstte: $\\int_{${lo}}^{${hi}} (${c === 1 ? '' : c === -1 ? '-' : c}x - x^2)\\,dx$`, `Kısayol: $|a| = 1$, $d = ${d}$: $\\frac{${d ** 3}}{6} = ${fr(d ** 3, 6)}$`],
        });
      }
      const x1 = r.int(-3, 0);
      const x2 = x1 + r.int(1, 4);
      const d = x2 - x1;
      if (lv === 2) {
        const m = r.int(-2, 2);
        const n = r.int(-2, 3);
        const line = (x: number) => m * x + n;
        const P = (x: number) => line(x) + (x - x1) * (x - x2);
        return fracQ({
          text: `$y = ${poly([1, m - x1 - x2, n + x1 * x2])}$ parabolü ile $y = ${poly([m, n])}$ doğrusu arasında kalan bölgenin alanı kaçtır?`,
          viz: { t: 'plot', x: [x1 - 1, x2 + 1], y: [Math.min(P((x1 + x2) / 2), line(x1), line(x2)) - 1, Math.max(line(x1), line(x2)) + 1], fns: [{ f: P, tone: 'warn' }, { f: line, tone: 'acc' }], segs: hatch(line, P, x1, x2) },
          ans: [d ** 3, 6],
          wrong: [[-(d ** 3), 6], [d ** 3, 3], [d ** 3, 2], [d * d, 6], [(d + 1) ** 3, 6]],
          sol: [`Farkı al: $(${poly([1, m - x1 - x2, n + x1 * x2])}) - (${poly([m, n])}) = ${poly([1, -x1 - x2, x1 * x2])}$`, `Kökler: $${x1}$ ve $${x2}$; $d = ${d}$. Arada doğru üstte.`, `$A = \\frac{1 \\cdot ${d}^3}{6} = ${fr(d ** 3, 6)}$`],
          hint: 'İki denklemi eşitle; çıkan ikinci dereceden denklemin köklerini bul.',
        });
      }
      const a1 = r.pick([1, 2]);
      const a2 = -r.pick([1, 2]);
      const A = a1 - a2;
      // g = a2 (x - x1)(x - x2) + c, f = a1 (x - x1)(x - x2) + c
      const c = r.int(-2, 2);
      const g = (x: number) => a2 * (x - x1) * (x - x2) + c;
      const f = (x: number) => a1 * (x - x1) * (x - x2) + c;
      const s = x1 + x2;
      const p = x1 * x2;
      const top = Math.max(f(x1), g((x1 + x2) / 2));
      return fracQ({
        text: `$y = ${poly([a1, -a1 * s, a1 * p + c])}$ ve $y = ${poly([a2, -a2 * s, a2 * p + c])}$ parabolleri arasında kalan bölgenin alanı kaçtır?`,
        viz: { t: 'plot', x: [x1 - 1, x2 + 1], y: [f((x1 + x2) / 2) - 1, top + 1], fns: [{ f, tone: 'warn' }, { f: g, tone: 'acc' }], segs: hatch(g, f, x1, x2) },
        ans: [A * d ** 3, 6],
        wrong: [[(a1 + a2) * d ** 3, 6], [d ** 3, 6], [A * d ** 3, 3], [-A * d ** 3, 6], [A * d * d, 6]],
        sol: [`Farkı al: $${poly([A, -A * s, A * p])} = ${A}(x - ${par(x1)})(x - ${par(x2)})$`, `Kesişimler $${x1}$ ve $${x2}$; $d = ${d}$, baş katsayı $${A}$.`, `$A = \\frac{${A} \\cdot ${d ** 3}}{6} = ${fr(A * d ** 3, 6)}$`],
        hint: 'Farkın baş katsayısı iki baş katsayının farkıdır.',
      });
    },
    // horizontal lines and a root curve
    (r, lv) => {
      const m = r.int(1, 3);
      if (lv === 1) {
        const c = r.int(-2, 3);
        const top = (_x: number) => m * m + c;
        const P = (x: number) => x * x + c;
        return fracQ({
          text: `$y = x^2${cst(c)}$ parabolü ile $y = ${m * m + c}$ doğrusu arasında kalan bölgenin alanı kaçtır?`,
          viz: { t: 'plot', x: [-m - 1, m + 1], y: [Math.min(c, 0) - 1, m * m + c + 2], fns: [{ f: P, tone: 'warn' }, { f: top, tone: 'acc' }], segs: hatch(top, P, -m, m) },
          ans: [4 * m ** 3, 3],
          wrong: [[2 * m ** 3, 3], [8 * m ** 3, 3], [4 * m ** 3, 1], [m ** 3, 6], [2 * m ** 3, 1]],
          sol: [`Kesişim: $x^2${cst(c)} = ${m * m + c}$ ise $x^2 = ${m * m}$, $x = \\pm ${m}$; $d = ${2 * m}$.`, `$A = \\frac{${2 * m}^3}{6} = ${fr(8 * m ** 3, 6)}$`],
        });
      }
      if (lv === 2) {
        const top = (_x: number) => m * m;
        return fracQ({
          text: `Birinci bölgede $y = x^2$ parabolü, $y = ${m * m}$ doğrusu ve $y$ ekseni arasında kalan bölgenin alanı kaçtır?`,
          viz: { t: 'plot', x: [-0.5, m + 1], y: [-0.5, m * m + 1.5], fns: [{ f: sq, tone: 'warn' }, { f: top, tone: 'acc' }], segs: hatch(top, sq, 0, m) },
          ans: [2 * m ** 3, 3],
          wrong: [[m ** 3, 3], [4 * m ** 3, 3], [m ** 3, 1], [m ** 3, 6], [2 * m ** 3, 1]],
          sol: [`Kesişim (birinci bölge): $x = ${m}$. Sınırlar $0$ ve $${m}$.`, `$A = \\int_0^{${m}} (${m * m} - x^2)\\,dx = ${m ** 3} - ${fr(m ** 3, 3)} = ${fr(2 * m ** 3, 3)}$`],
          hint: '$y$ ekseni $x = 0$ doğrusudur.',
        });
      }
      const k = r.int(1, 3);
      const root = (x: number) => (x < 0 ? NaN : Math.sqrt(x));
      const line = (x: number) => x / k;
      return fracQ({
        text: `$y = \\sqrt{x}$ eğrisi ile $y = ${k === 1 ? 'x' : `\\frac{x}{${k}}`}$ doğrusu arasında kalan bölgenin alanı kaçtır?`,
        viz: { t: 'plot', x: [-0.5, k * k + 1], y: [-0.5, k + 1], fns: [{ f: root, tone: 'acc' }, { f: line, tone: 'warn' }], segs: hatch(root, line, 0, k * k) },
        ans: [k ** 3, 6],
        wrong: [[2 * k ** 3, 3], [k ** 3, 2], [k ** 3, 3], [k * k, 6], [-(k ** 3), 6]],
        sol: [`Kesişim: $\\sqrt{x} = ${k === 1 ? 'x' : `\\frac{x}{${k}}`}$ ise $x = 0$ ve $x = ${k * k}$. Arada kök eğrisi üstte.`, `$\\int_0^{${k * k}} \\sqrt{x}\\,dx = \\left[\\frac{2}{3}x\\sqrt{x}\\right]_0^{${k * k}} = ${fr(2 * k ** 3, 3)}$`, `$\\int_0^{${k * k}} ${k === 1 ? 'x' : `\\frac{x}{${k}}`}\\,dx = ${fr(k ** 3, 2)}$`, `$A = ${fr(2 * k ** 3, 3)} - ${fr(k ** 3, 2)} = ${fr(k ** 3, 6)}$`],
        hint: '$\\sqrt{x} = x^{\\frac{1}{2}}$ yaz; üs kuralıyla integral al.',
      });
    },
    // a cubic and a line through the origin
    (r, lv) => {
      const k = r.int(1, 3);
      const cub = (x: number) => x ** 3;
      const line = (x: number) => k * k * x;
      const lineTex = k === 1 ? 'x' : `${k * k}x`;
      if (lv === 1)
        return fracQ({
          text: `Birinci bölgede $y = x^3$ eğrisi ile $y = ${lineTex}$ doğrusu arasında kalan bölgenin alanı kaçtır?`,
          viz: { t: 'plot', x: [-0.5, k + 0.5], y: [-0.5, k ** 3 + 1], fns: [{ f: cub, tone: 'warn' }, { f: line, tone: 'acc' }], segs: hatch(line, cub, 0, k) },
          ans: [k ** 4, 4],
          wrong: [[k ** 4, 2], [3 * k ** 4, 4], [k ** 4, 1], [k ** 3, 4], [k ** 4, 12]],
          sol: [`Kesişim: $x^3 = ${lineTex}$ ise $x = 0$ ve $x = ${k}$ (birinci bölge).`, `Arada doğru üstte: $\\int_0^{${k}} (${lineTex} - x^3)\\,dx = ${fr(k ** 4, 2)} - ${fr(k ** 4, 4)} = ${fr(k ** 4, 4)}$`],
        });
      if (lv === 2)
        return fracQ({
          text: `$y = x^3$ eğrisi ile $y = ${lineTex}$ doğrusu arasında kalan bölgelerin toplam alanı kaçtır?`,
          viz: { t: 'plot', x: [-k - 0.5, k + 0.5], y: [-(k ** 3) - 1, k ** 3 + 1], fns: [{ f: cub, tone: 'warn' }, { f: line, tone: 'acc' }], segs: hatch(line, cub, -k, k, 20) },
          ans: [k ** 4, 2],
          wrong: [[0, 1], [k ** 4, 4], [k ** 4, 1], [3 * k ** 4, 2], [-(k ** 4), 2]],
          sol: [`Kesişim: $x^3 = ${lineTex}$ ise $x = -${k}$, $0$, $${k}$.`, `$[0, ${k}]$: $\\int_0^{${k}} (${lineTex} - x^3)\\,dx = ${fr(k ** 4, 4)}$`, `$[-${k}, 0]$ aralığında $x^3$ üstte; simetriden alan yine $${fr(k ** 4, 4)}$`, `Toplam: $${fr(k ** 4, 2)}$`],
          hint: 'Üstteki eğri $x = 0$ noktasında değişiyor.',
        });
      return fracQ({
        text: `$y = x^3$ eğrisi, $y = ${lineTex}$ doğrusu ve $x = ${2 * k}$ doğrusu arasında, $x \\ge 0$ için kalan bölgelerin toplam alanı kaçtır?`,
        viz: { t: 'plot', x: [-0.5, 2 * k + 0.5], y: [-1, 8 * k ** 3 + 1], fns: [{ f: cub, tone: 'warn' }, { f: line, tone: 'acc' }], segs: hatch(line, cub, 0, 2 * k, 20), vlines: [2 * k] },
        ans: [5 * k ** 4, 2],
        wrong: [[2 * k ** 4, 1], [9 * k ** 4, 4], [k ** 4, 4], [3 * k ** 4, 1], [7 * k ** 4, 4]],
        sol: [`Kesişim $x = ${k}$. $[0, ${k}]$ aralığında doğru, $[${k}, ${2 * k}]$ aralığında $x^3$ üstte.`, `$\\int_0^{${k}} (${lineTex} - x^3)\\,dx = ${fr(k ** 4, 4)}$`, `$\\int_{${k}}^{${2 * k}} (x^3 - ${lineTex})\\,dx = ${fr(15 * k ** 4, 4)} - ${fr(3 * k ** 4, 2)} = ${fr(9 * k ** 4, 4)}$`, `Toplam: $${fr(k ** 4, 4)} + ${fr(9 * k ** 4, 4)} = ${fr(5 * k ** 4, 2)}$`],
        hint: `Aralığı kesişim noktasından ikiye böl. Tek integral alırsan $${2 * k ** 4}$ bulursun; bu alan değildir.`,
      });
    },
  ],
};

export default [tersTurev, kurallar, degisken, riemann, belirli, alan, ikiEgri] satisfies Lesson[];
