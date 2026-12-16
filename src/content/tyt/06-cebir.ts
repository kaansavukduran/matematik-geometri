// TYT · Cebir
import type { Geo, Lesson } from '../types';
import { mcq, numQ } from '../../core/q';
import { fr, gcd, poly, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** a negative number in brackets for a product: par(-3) = '(-3)' */
const par = (x: number): string => (x < 0 ? `(${tex(x)})` : tex(x));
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
/** a linear factor a·x + b in brackets: fac(2, -1) = '(2x - 1)' */
const fac = (a: number, b: number, v = 'x'): string => `(${poly([a, b], v)})`;
type Lin = [number, number];
/** the product of two linear factors, written in a fixed order, and the key of its expanded form */
function prod(p: Lin, q: Lin, k = 1): { s: string; key: string } {
  const [u, v] = [p, q].sort((s, t) => s[0] - t[0] || s[1] - t[1]);
  const body = u[0] === v[0] && u[1] === v[1] ? `${fac(u[0], u[1])}^2` : `${fac(u[0], u[1])}${fac(v[0], v[1])}`;
  const key = [k * p[0] * q[0], k * (p[0] * q[1] + p[1] * q[0]), k * p[1] * q[1]].join(',');
  return { s: `$${k === 1 ? '' : k}${body}$`, key };
}
/** options from products: every option has a different expanded form */
function prodOpts(right: [Lin, Lin, number?], cands: [Lin, Lin, number?][]): { right: string; wrong: string[] } {
  const R = prod(right[0], right[1], right[2] ?? 1);
  const seen = new Set<string>([R.key]);
  const wrong: string[] = [];
  for (const [p, q, k] of cands) {
    const W = prod(p, q, k ?? 1);
    if (seen.has(W.key) || wrong.length >= 4) continue;
    seen.add(W.key);
    wrong.push(W.s);
  }
  return { right: R.s, wrong };
}

// ---------------------------------------------------------------- Özdeşlikler
/** the square of side 4 + b cut into a², ab, ab, b² */
function squareCut(b: number): Geo {
  const a = 4;
  const s = a + b;
  return {
    t: 'geo',
    pts: { A: [0, 0], E: [a, 0], B: [s, 0], H: [s, a], C: [s, s], F: [a, s], D: [0, s], G: [0, a], K: [a, a] },
    polys: [
      { p: 'AEKG', fill: 'info' },
      { p: 'EBHK', fill: 'acc' },
      { p: 'GKFD', fill: 'acc' },
      { p: 'KHCF', fill: 'ok' },
    ],
    segs: [
      { s: 'AE', label: `${a}` },
      { s: 'EB', label: `${b}` },
    ],
    texts: [
      { at: [a / 2, a / 2], s: `${a * a}` },
      { at: [a + b / 2, a / 2], s: `${a * b}` },
      { at: [a / 2, a + b / 2], s: `${a * b}` },
      { at: [a + b / 2, a + b / 2], s: `${b * b}` },
    ],
    hide: ['A', 'E', 'B', 'H', 'C', 'F', 'D', 'G', 'K'],
  };
}

const ozdeslikler: Lesson = {
  id: 'tyt-ozdeslikler',
  goal: 'Tam kare, iki kare farkı ve küp özdeşliklerini kullanabilir, $x + \\frac{1}{x}$ türü soruları çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$99 \\cdot 101$ işlemini kâğıt kalemsiz yapabilir misin?\n\n$(100 - 1)(100 + 1)$ diye yazınca sonuç $10\\,000 - 1 = 9999$ olur. Bu kısa yol yalnız bu sayılar için değil, her sayı için çalışır. Neden çalıştığını bu derste göreceksin.`,
      viz: { t: 'formula', tex: '99 \\cdot 101 = (100 - 1)(100 + 1) = 9999' },
    },
    {
      k: 'explain',
      text: `$2(x + 3) = 2x + 6$ eşitliği, $x$ yerine hangi sayıyı koysan doğrudur. Böyle eşitliğe **özdeşlik** denir.\n\n$2x = 6$ ise yalnız $x = 3$ için doğrudur; bu bir **denklem**dir. Özdeşlik, bir ifadeyi başka biçimde yazmanın güvenli yoludur.`,
      viz: { t: 'table', head: ['$x$', '$2(x + 3)$', '$2x + 6$'], rows: [['$0$', '$6$', '$6$'], ['$1$', '$8$', '$8$'], ['$-4$', '$-2$', '$-2$']] },
    },
    {
      k: 'explain',
      text: `Kenarı $a + b$ olan kareyi dört parçaya böl: bir $a^2$, bir $b^2$ ve iki tane $ab$ dikdörtgeni. Alanları topla:\n\n$$(a + b)^2 = a^2 + 2ab + b^2$$\n\n$b$ yerine $-b$ yaz: $(a - b)^2 = a^2 - 2ab + b^2$. Bunlara **tam kare** özdeşliği denir.`,
      viz: {
        t: 'dyn',
        param: { label: '$b$', min: 1, max: 4, value: 2 },
        view: (b) => squareCut(b),
        caption: (b) => `$(4 + ${b})^2 = 16 + ${8 * b} + ${b * b} = ${(4 + b) ** 2}$`,
      },
      rule: '$(a \\pm b)^2 = a^2 \\pm 2ab + b^2$ (tam kare)',
    },
    {
      k: 'quiz',
      text: `$(2x - 3)^2$ ifadesinin eşiti hangisidir?`,
      options: ['$4x^2 - 9$', '$4x^2 - 6x + 9$', '$4x^2 - 12x + 9$', '$2x^2 - 12x + 9$', '$4x^2 + 12x + 9$'],
      answer: 2,
      why: `$a = 2x$, $b = 3$: $a^2 = 4x^2$, $2ab = 12x$, $b^2 = 9$. Yanıt $4x^2 - 12x + 9$. $4x^2 - 9$ ortadaki terimi unutur; $-6x$ ise $2$ çarpanını unutur.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `$(a + b)^2$ ile $a^2 + b^2$ aynı şey değildir. $a = b = 1$ dene: $(1 + 1)^2 = 4$, ama $1^2 + 1^2 = 2$.\n\nAradaki fark, iki dikdörtgenin alanıdır: $2ab$. Bu yüzden:\n\n$$a^2 + b^2 = (a + b)^2 - 2ab$$`,
      rule: '$a^2 + b^2 = (a + b)^2 - 2ab = (a - b)^2 + 2ab$',
    },
    {
      k: 'input',
      text: `$a + b = 7$ ve $a \\cdot b = 10$ ise $a^2 + b^2$ kaçtır?`,
      answer: 29,
      hints: ['$a$ ile $b$\'yi tek tek bulmana gerek yok. $(a + b)^2$ açılımını yaz.', '$(a + b)^2 = a^2 + b^2 + 2ab$, yani $49 = a^2 + b^2 + 20$.'],
      solution: `$a^2 + b^2 = (a + b)^2 - 2ab = 49 - 20 = 29$. Yanıt: $29$`,
    },
    {
      k: 'explain',
      text: `Kenarı $a$ olan kareden kenarı $b$ olan kareyi kes. Kalan alan $a^2 - b^2$.\n\nKalan parça iki dikdörtgendir. İkisinin de bir kenarı $a - b$, öbür kenarları $a$ ve $b$. Yan yana koyunca kenarları $a - b$ ve $a + b$ olan bir dikdörtgen olur.`,
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [5, 0], C: [5, 3], D: [0, 3], E: [3, 3], F: [3, 5], G: [0, 5], H: [5, 5] },
        polys: [{ p: 'ABCD', fill: 'info' }, { p: 'DEFG', fill: 'ok' }, { p: 'ECHF', dash: true }],
        segs: [
          { s: 'AB', label: 'a' },
          { s: 'BC', label: 'a − b' },
          { s: 'GF', label: 'a − b' },
          { s: 'DG', label: 'b' },
        ],
        texts: [{ at: [4, 4], s: 'b²' }],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      },
      rule: '$a^2 - b^2 = (a - b)(a + b)$ (iki kare farkı)',
    },
    {
      k: 'explain',
      text: `$(a + b)^3 = (a + b)^2(a + b)$. Çarpınca katsayılar $1, 3, 3, 1$ çıkar:\n\n$$(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$$\n\n$(a + b)(a^2 - ab + b^2)$ çarpımında ortadaki terimler birbirini götürür; geriye $a^3 + b^3$ kalır. Fark için $b$ yerine $-b$ yaz.`,
      rule: '$a^3 + b^3 = (a + b)(a^2 - ab + b^2)$, $a^3 - b^3 = (a - b)(a^2 + ab + b^2)$',
    },
    {
      k: 'example',
      text: `$x + \\frac{1}{x} = 4$ ise $x^2 + \\frac{1}{x^2}$ ve $x^3 + \\frac{1}{x^3}$ kaçtır?`,
      lines: [
        `İki tarafın karesini al: $\\left(x + \\frac{1}{x}\\right)^2 = 16$`,
        `Aç: $x^2 + 2 \\cdot x \\cdot \\frac{1}{x} + \\frac{1}{x^2} = 16$`,
        `Ortadaki terim sabittir: $2 \\cdot x \\cdot \\frac{1}{x} = 2$. Bu yüzden $x^2 + \\frac{1}{x^2} = 14$`,
        `Küp için $(a + b)^3 = a^3 + b^3 + 3ab(a + b)$ biçimini kullan; burada $ab = x \\cdot \\frac{1}{x} = 1$.`,
        `$4^3 = x^3 + \\frac{1}{x^3} + 3 \\cdot 4$, yani $x^3 + \\frac{1}{x^3} = 64 - 12 = 52$`,
      ],
    },
    {
      k: 'quiz',
      text: `$x - \\frac{1}{x} = 3$ ise $x^2 + \\frac{1}{x^2}$ kaçtır?`,
      options: ['$7$', '$9$', '$11$', '$13$', '$6$'],
      answer: 2,
      why: `Kare al: $x^2 - 2 + \\frac{1}{x^2} = 9$. Ortadaki terim bu kez $-2$; karşıya $+2$ olarak geçer: $11$. $7$ işareti karıştırır; $9$ ortadaki terimi unutur.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1000 dolayı',
      who: 'el-Kerecî',
      text: `Bağdatlı Kerecî, $x$, $x^2$, $x^3$ gibi kuvvetlerle sayılarla işlem yapar gibi işlem yaptı. Şekil çizmeye gerek duymadı.\n\n$(a + b)^n$ açılımının katsayılarını veren sayı üçgenini de kullandı. $(a + b)^3$ için bu katsayılar $1, 3, 3, 1$'dir.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Kafadan hesap: $49 \\cdot 51 = 50^2 - 1^2 = 2499$ ve $102^2 = 10\\,000 + 400 + 4 = 10\\,404$.\n\nKenarı $a$ metre olan kare bir bahçenin kenarı $1$ metre uzarsa alan $(a + 1)^2 - a^2 = 2a + 1$ metrekare artar. Çit ve fayans hesabı böyle yapılır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $(a \\pm b)^2 = a^2 \\pm 2ab + b^2$\n- $a^2 - b^2 = (a - b)(a + b)$; $a^3 \\pm b^3 = (a \\pm b)(a^2 \\mp ab + b^2)$\n- $x^2 + \\frac{1}{x^2} = \\left(x + \\frac{1}{x}\\right)^2 - 2$\n\nKarıştırma: $(a + b)^2 \\neq a^2 + b^2$; aradaki fark $2ab$'dir.`,
    },
  ],
  gens: [
    // expand a square, or simplify a difference
    (r, lv) => {
      if (lv < 3) {
        const a = lv === 1 ? 1 : r.int(2, 5);
        const b = lv === 1 ? r.nz(-9, 9) : r.nz(-7, 7);
        const right = `$${poly([a * a, 2 * a * b, b * b])}$`;
        const cands = [
          [a * a, 0, b * b],
          [a * a, a * b, b * b],
          [a * a, -2 * a * b, b * b],
          [a, 2 * a * b, b * b],
          [a * a, 2 * a * b, -b * b],
          [a * a, 2 * a * b, 2 * b],
        ].map((c) => `$${poly(c)}$`);
        return mcq({
          text: `$(${poly([a, b])})^2$ ifadesinin eşiti hangisidir?`,
          right,
          wrong: others(right, cands),
          sol: [
            `Tam kare: $(m + n)^2 = m^2 + 2mn + n^2$. Burada $m = ${poly([a, 0])}$, $n = ${par(b)}$.`,
            `$m^2 = ${poly([a * a, 0, 0])}$, $2mn = 2 \\cdot ${poly([a, 0])} \\cdot ${par(b)} = ${poly([2 * a * b, 0])}$, $n^2 = ${b * b}$`,
            `Sonuç: ${right}`,
          ],
        });
      }
      const a = r.int(1, 4);
      const b = r.nz(-6, 6);
      const c = r.int(1, 6);
      const sq = poly([a * a, 2 * a * b, b * b]);
      const df = poly([a * a, 0, -c * c]);
      const right = `$${poly([2 * a * b, b * b + c * c])}$`;
      const cands = [
        [2 * a * b, b * b - c * c],
        [2 * a * b, 0],
        [a * b, b * b + c * c],
        [-2 * a * b, b * b + c * c],
        [2 * a * a, 2 * a * b, b * b - c * c],
      ].map((x) => `$${poly(x)}$`);
      return mcq({
        text: `$(${poly([a, b])})^2 - (${poly([a, -c])})(${poly([a, c])})$ ifadesinin en sade hâli hangisidir?`,
        right,
        wrong: others(right, cands),
        sol: [
          `Tam kare: $(${poly([a, b])})^2 = ${sq}$`,
          `İki kare farkı: $(${poly([a, -c])})(${poly([a, c])}) = ${df}$`,
          `Çıkar; parantezin önündeki eksi her terimin işaretini değiştirir: $${sq} - (${df})$`,
          `$= ${sq} - ${poly([a * a, 0, 0])} + ${c * c}$`,
          `Sonuç: ${right}`,
        ],
      });
    },
    // a + b and ab are known: find a² + b², a³ + b³ ...
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(1, 9);
        const b = r.int(1, 9);
        const s = a + b;
        const p = a * b;
        return numQ({
          text: `$a + b = ${s}$ ve $a \\cdot b = ${p}$ ise $a^2 + b^2$ kaçtır?`,
          ans: s * s - 2 * p,
          wrong: [s * s + 2 * p, s * s, s * s - p],
          sol: [`$(a + b)^2 = a^2 + b^2 + 2ab$ olduğundan $a^2 + b^2 = (a + b)^2 - 2ab$`, `$= ${s}^2 - 2 \\cdot ${p} = ${s * s} - ${2 * p} = ${s * s - 2 * p}$`],
        });
      }
      if (lv === 2) {
        if (r.bool()) {
          const k = r.int(3, 9);
          const minus = r.bool();
          const ans = minus ? k * k + 2 : k * k - 2;
          return numQ({
            text: `$x ${minus ? '-' : '+'} \\frac{1}{x} = ${k}$ ise $x^2 + \\frac{1}{x^2}$ kaçtır?`,
            ans,
            wrong: [minus ? k * k - 2 : k * k + 2, k * k, 2 * k],
            sol: [
              `İki tarafın karesini al: $x^2 ${minus ? '-' : '+'} 2 \\cdot x \\cdot \\frac{1}{x} + \\frac{1}{x^2} = ${k * k}$`,
              `$x \\cdot \\frac{1}{x} = 1$, yani ortadaki terim $${minus ? '-2' : '2'}$`,
              `$x^2 + \\frac{1}{x^2} = ${k * k} ${minus ? '+' : '-'} 2 = ${ans}$`,
            ],
          });
        }
        const b = r.int(1, 8);
        const a = b + r.int(1, 6);
        const d = a - b;
        const p = a * b;
        return numQ({
          text: `$a - b = ${d}$ ve $a \\cdot b = ${p}$ ise $a^2 + b^2$ kaçtır?`,
          ans: d * d + 2 * p,
          wrong: [d * d - 2 * p, d * d, d * d + p],
          sol: [`$(a - b)^2 = a^2 + b^2 - 2ab$ olduğundan $a^2 + b^2 = (a - b)^2 + 2ab$`, `$= ${d}^2 + 2 \\cdot ${p} = ${d * d} + ${2 * p} = ${d * d + 2 * p}$`],
        });
      }
      if (r.bool()) {
        const k = r.int(3, 6);
        const ans = k ** 3 - 3 * k;
        return numQ({
          text: `$x + \\frac{1}{x} = ${k}$ ise $x^3 + \\frac{1}{x^3}$ kaçtır?`,
          ans,
          wrong: [k ** 3, k ** 3 + 3 * k, k ** 3 - k, k * k - 2],
          sol: [
            `$(a + b)^3 = a^3 + b^3 + 3ab(a + b)$ ve $x \\cdot \\frac{1}{x} = 1$`,
            `$${k}^3 = x^3 + \\frac{1}{x^3} + 3 \\cdot ${k}$`,
            `$x^3 + \\frac{1}{x^3} = ${k ** 3} - ${3 * k} = ${ans}$`,
          ],
        });
      }
      const a = r.int(1, 6);
      const b = r.int(1, 6);
      const s = a + b;
      const p = a * b;
      const ans = s ** 3 - 3 * p * s;
      return numQ({
        text: `$a + b = ${s}$ ve $a \\cdot b = ${p}$ ise $a^3 + b^3$ kaçtır?`,
        ans,
        wrong: [s ** 3, s ** 3 - p * s, s ** 3 + 3 * p * s, s ** 3 - 3 * p],
        sol: [
          `$(a + b)^3 = a^3 + b^3 + 3ab(a + b)$`,
          `$${s}^3 = a^3 + b^3 + 3 \\cdot ${p} \\cdot ${s}$`,
          `$a^3 + b^3 = ${s ** 3} - ${3 * p * s} = ${ans}$`,
        ],
      });
    },
    // mental arithmetic with identities
    (r, lv) => {
      if (lv === 1) {
        const m = r.int(51, 99);
        const n = 100 - m;
        const ans = (m - n) * (m + n);
        return numQ({
          text: `$${m}^2 - ${n}^2$ işleminin sonucu kaçtır?`,
          ans,
          wrong: [(m - n) ** 2, 2 * ans, m * m + n * n],
          sol: [`İki kare farkı: $a^2 - b^2 = (a - b)(a + b)$`, `$${m}^2 - ${n}^2 = (${m} - ${n})(${m} + ${n}) = ${m - n} \\cdot ${m + n}$`, `Sonuç: $${tex(ans)}$`],
        });
      }
      if (lv === 2) {
        const B = r.pick([100, 200, 300]);
        const k = r.nz(-9, 9);
        const ans = (B + k) ** 2;
        const s = k < 0 ? '-' : '+';
        return numQ({
          text: `$${B + k}^2$ işleminin sonucu kaçtır?`,
          ans,
          wrong: [B * B + k * k, B * B + B * k + k * k, B * B - k * k, B * B - 2 * B * k + k * k],
          sol: [
            `$${B + k} = ${B} ${s} ${Math.abs(k)}$ diye yaz ve tam kare özdeşliğini kullan.`,
            `$(${B} ${s} ${Math.abs(k)})^2 = ${tex(B * B)} ${s} 2 \\cdot ${B} \\cdot ${Math.abs(k)} + ${k * k}$`,
            `$= ${tex(B * B)} ${s} ${tex(2 * B * Math.abs(k))} + ${k * k} = ${tex(ans)}$`,
          ],
        });
      }
      const N = r.int(11, 30);
      const k = r.int(1, 5);
      const plus = r.bool();
      const ans = plus ? N + k : N - k;
      const text = plus
        ? `$\\frac{${N}^3 + ${k ** 3}}{${N}^2 - ${k * N} + ${k * k}}$ işleminin sonucu kaçtır?`
        : `$\\frac{${N}^3 - ${k ** 3}}{${N}^2 + ${k * N} + ${k * k}}$ işleminin sonucu kaçtır?`;
      return numQ({
        text,
        ans,
        wrong: [plus ? N - k : N + k, N, N * k, ans + 1],
        sol: [
          `$${k ** 3} = ${k}^3$ ve $${k * k} = ${k}^2$. Pay küplerin ${plus ? 'toplamıdır' : 'farkıdır'}.`,
          plus
            ? `$${N}^3 + ${k}^3 = (${N} + ${k})(${N}^2 - ${N} \\cdot ${k} + ${k}^2)$`
            : `$${N}^3 - ${k}^3 = (${N} - ${k})(${N}^2 + ${N} \\cdot ${k} + ${k}^2)$`,
          `İkinci çarpan paydaya eşittir; sadeleşir.`,
          `Sonuç: $${N} ${plus ? '+' : '-'} ${k} = ${ans}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Çarpanlara ayırma
const carpanAyirma: Lesson = {
  id: 'tyt-carpan-ayirma',
  goal: 'Ortak çarpan, gruplama, özdeşlik, çapraz çarpım ve terim ekleyip çıkarma yollarıyla ifadeleri çarpanlarına ayırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$x = 98$ için $x^2 + 5x + 6$ ifadesinin değerini bul. Doğrudan hesap uzun sürer.\n\nAynı ifade $(x + 2)(x + 3)$ diye de yazılabilir. O zaman sonuç $100 \\cdot 101 = 10\\,100$ olur. Toplamı çarpıma çevirmek çoğu zaman işi kısaltır.`,
    },
    {
      k: 'explain',
      text: `**Çarpanlara ayırma**, bir ifadeyi çarpım olarak yazmaktır. Dağılma özelliğini tersten uygularsın.\n\nHer terimde bulunan çarpana **ortak çarpan** denir. $6x^2 + 9x$ ifadesinde iki terim de $3x$ içerir: $6x^2 + 9x = 3x(2x + 3)$. Dağıtarak kontrol et.`,
      viz: {
        t: 'geo',
        pts: { A: [0, 0], E: [4, 0], B: [7, 0], C: [7, 3], F: [4, 3], D: [0, 3] },
        polys: [{ p: 'AEFD', fill: 'info' }, { p: 'EBCF', fill: 'ok' }],
        segs: [
          { s: 'AE', label: '2x' },
          { s: 'EB', label: '3' },
          { s: 'DA', label: '3x' },
        ],
        texts: [
          { at: [2, 1.5], s: '6x²' },
          { at: [5.5, 1.5], s: '9x' },
        ],
        hide: ['A', 'E', 'B', 'C', 'F', 'D'],
        note: 'Şekil ölçekli değildir.',
      },
      rule: '$ab + ac = a(b + c)$: her terimde bulunan çarpanı parantezin dışına al.',
    },
    {
      k: 'explain',
      text: `Ortak çarpan her terimde yoksa terimleri **grupla**:\n\n$$ax + ay + bx + by = a(x + y) + b(x + y)$$\n\nŞimdi $(x + y)$ iki grupta da ortaktır: $(a + b)(x + y)$. Şekilde dört küçük dikdörtgen, kenarları $a + b$ ve $x + y$ olan tek bir dikdörtgendir.`,
      viz: {
        t: 'geo',
        pts: { A: [0, 0], E: [3, 0], B: [5, 0], G: [0, 2], K: [3, 2], H: [5, 2], D: [0, 3.5], F: [3, 3.5], C: [5, 3.5] },
        polys: [
          { p: 'AEKG', fill: 'info' },
          { p: 'EBHK', fill: 'ok' },
          { p: 'GKFD', fill: 'acc' },
          { p: 'KHCF', fill: 'vio' },
        ],
        segs: [
          { s: 'AE', label: 'x' },
          { s: 'EB', label: 'y' },
          { s: 'GA', label: 'a' },
          { s: 'DG', label: 'b' },
        ],
        texts: [
          { at: [1.5, 1], s: 'ax' },
          { at: [4, 1], s: 'ay' },
          { at: [1.5, 2.75], s: 'bx' },
          { at: [4, 2.75], s: 'by' },
        ],
        hide: ['A', 'E', 'B', 'G', 'K', 'H', 'D', 'F', 'C'],
      },
      rule: '$ax + ay + bx + by = (a + b)(x + y)$: önce grupla, sonra ortak parantezi dışarı al.',
    },
    {
      k: 'quiz',
      text: `$xy - 3x + 2y - 6$ ifadesi hangisine eşittir?`,
      options: ['$(x - 2)(y + 3)$', '$(x + 2)(y - 3)$', '$(x - 3)(y + 2)$', '$(x + 3)(y - 2)$', '$(x + 2)(y + 3)$'],
      answer: 1,
      why: `Grupla: $x(y - 3) + 2(y - 3) = (x + 2)(y - 3)$. Dağıtarak kontrol et: $xy - 3x + 2y - 6$. Diğer şıklarda işaretler ya da harfler yer değiştirmiş.`,
    },
    {
      k: 'explain',
      text: `$(x + m)(x + n)$ çarpımını dağıt: $x^2 + (m + n)x + mn$.\n\nDemek ki $x^2 + bx + c$ ifadesini ayırmak için **çarpımı $c$, toplamı $b$** olan iki sayı ararsın. $x^2 + 7x + 12$ için bu sayılar $3$ ve $4$: $(x + 3)(x + 4)$.`,
      viz: {
        t: 'table',
        head: ['$m$, $n$', 'Çarpım', 'Toplam'],
        rows: [
          ['$1, 12$', '$12$', '$13$'],
          ['$2, 6$', '$12$', '$8$'],
          ['$3, 4$', '$12$', '$7$'],
        ],
      },
      rule: '$x^2 + bx + c = (x + m)(x + n)$: $m \\cdot n = c$ ve $m + n = b$.',
    },
    {
      k: 'quiz',
      text: `$x^2 - x - 12$ ifadesinin çarpanlarına ayrılmış biçimi hangisidir?`,
      options: ['$(x - 3)(x + 4)$', '$(x - 6)(x + 2)$', '$(x - 4)(x + 3)$', '$(x + 4)(x + 3)$', '$(x - 12)(x + 1)$'],
      answer: 2,
      why: `Çarpımı $-12$, toplamı $-1$ olan sayılar $-4$ ve $3$. $(x - 3)(x + 4)$ toplam olarak $+1$ verir; işaretler ters. $(x - 6)(x + 2)$ ortada $-4x$ verir.`,
    },
    {
      k: 'example',
      text: `$6x^2 + 7x + 2$ ifadesini çarpanlarına ayır.`,
      viz: { t: 'table', head: ['', ''], rows: [['$2x$', '$1$'], ['$3x$', '$2$']] },
      lines: [
        `Baştaki terimi iki çarpana böl: $6x^2 = 2x \\cdot 3x$`,
        `Sondaki terimi iki çarpana böl: $2 = 1 \\cdot 2$`,
        `Alt alta yaz ve **çapraz çarp**: $2x \\cdot 2 + 3x \\cdot 1 = 7x$`,
        `Ortadaki terim $7x$ çıktı; seçim doğru. Tutmasaydı başka çarpanları denerdin.`,
        `Satırları yatay oku: $6x^2 + 7x + 2 = (2x + 1)(3x + 2)$`,
      ],
    },
    {
      k: 'explain',
      text: `Özdeşlikleri tersten oku: $x^2 - 9 = (x - 3)(x + 3)$, $x^2 + 6x + 9 = (x + 3)^2$.\n\nBazen eksik terimi **ekleyip çıkarırsın**. $x^4 + x^2 + 1$ ifadesine $x^2$ ekle ve çıkar: $(x^4 + 2x^2 + 1) - x^2 = (x^2 + 1)^2 - x^2$. Bu bir iki kare farkıdır: $(x^2 - x + 1)(x^2 + x + 1)$.`,
      rule: 'Eksik terimi ekleyip çıkar, iki kare farkı elde et: $x^4 + x^2 + 1 = (x^2 + 1)^2 - x^2$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Önce ortak çarpanı al, sonra devam et: $3x^2 - 12 = 3(x^2 - 4) = 3(x - 2)(x + 2)$.\n\n$x^2 + 9$ gibi **iki kare toplamı** gerçek sayılarla çarpanlarına ayrılmaz. Neden? $x^2 + 9$ her $x$ için en az $9$'dur, hiç sıfır olmaz. Oysa $(x - a)$ gibi bir çarpan $x = a$ için sıfır olurdu.`,
    },
    {
      k: 'input',
      text: `$a$ ve $b$ pozitif tam sayılar ve $ab + 2a + 3b + 6 = 35$ ise $a + b$ kaçtır?`,
      answer: 7,
      hints: ['İlk iki terimde $a$, son iki terimde $3$ ortak.', '$a(b + 2) + 3(b + 2) = (a + 3)(b + 2) = 35$. $35$ hangi iki pozitif tam sayının çarpımıdır?'],
      solution: `$(a + 3)(b + 2) = 35 = 5 \\cdot 7$. $a + 3 = 5$, $b + 2 = 7$ ise $a = 2$, $b = 5$. $a + 3 = 7$, $b + 2 = 5$ ise $a = 4$, $b = 3$. İki durumda da $a + b = 7$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: `Öklid'in *Elementler* adlı eserinin II. kitabı cebiri şekille anlatır. Harf ve işaret yoktu; uzunluklar ve dikdörtgenler vardı.\n\nBugünkü $a^2 - b^2 = (a - b)(a + b)$ eşitliğinin karşılığı orada dikdörtgen alanlarıyla ispatlanır.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Kafadan hesap: $37 \\cdot 43 = (40 - 3)(40 + 3) = 1600 - 9 = 1591$.\n\nAlanı $x^2 + 5x + 6$ metrekare olan dikdörtgen bir arsanın kenarları $x + 2$ ve $x + 3$ olabilir. Bir sonraki derste kesirli ifadeleri sadeleştirirken de önce çarpanlara ayıracaksın.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Sıra: ortak çarpan, özdeşlik, $x^2 + bx + c$ veya çapraz çarpım, gruplama.\n- $x^2 + bx + c$: çarpımı $c$, toplamı $b$ olan iki sayı.\n- Eksik terimi ekleyip çıkararak iki kare farkı elde et.\n\nKarıştırma: $x^2 - 9$ çarpanlarına ayrılır, $x^2 + 9$ ayrılmaz.`,
    },
  ],
  gens: [
    // factor a quadratic
    (r, lv) => {
      if (lv === 3) {
        const a = r.pick([2, 3]);
        const c = r.pick([1, 2, 3]);
        let b = r.nz(-5, 5);
        while (gcd(a, b) !== 1) b = r.nz(-5, 5);
        let d = r.nz(-5, 5);
        while (gcd(c, d) !== 1 || (a === c && b === d)) d = r.nz(-5, 5);
        const P: Lin = [a, b];
        const Q: Lin = [c, d];
        const o = prodOpts(
          [P, Q],
          [
            [[a, -b], [c, -d]],
            [[a, d], [c, b]],
            [[a, b], [c, -d]],
            [[a, -b], [c, d]],
            [[a, -d], [c, -b]],
            [[a * c, b], [1, d]],
            [[c, b], [a, d]],
            [[a, b + 1], [c, d]],
            [[a, b], [c, d + 1]],
          ],
        );
        const coefs = [a * c, a * d + b * c, b * d];
        return mcq({
          text: `$${poly(coefs)}$ ifadesinin çarpanlarına ayrılmış biçimi hangisidir?`,
          right: o.right,
          wrong: o.wrong,
          sol: [
            `Baştaki terim: $${poly([a * c, 0, 0])} = ${poly([a, 0])} \\cdot ${poly([c, 0])}$`,
            `Sondaki terim: $${b * d} = ${par(b)} \\cdot ${par(d)}$`,
            `Çapraz çarp: $${poly([a, 0])} \\cdot ${par(d)} + ${poly([c, 0])} \\cdot ${par(b)} = ${poly([a * d + b * c, 0])}$; ortadaki terim tuttu.`,
            `Sonuç: ${o.right}`,
          ],
        });
      }
      const m = r.nz(-9, 9);
      let n = r.nz(-9, 9);
      while (n === m || n === -m) n = r.nz(-9, 9);
      const k = lv === 2 ? r.int(2, 4) : 1;
      const o = prodOpts(
        [[1, m], [1, n], k],
        [
          [[1, -m], [1, -n], k],
          [[1, m], [1, -n], k],
          [[1, -m], [1, n], k],
          [[1, m], [1, n]],
          [[k, m], [1, n]],
          [[1, m + n], [1, m * n], k],
        ],
      );
      const coefs = [k, k * (m + n), k * m * n];
      const sol = k === 1 ? [] : [`Önce ortak çarpanı al: $${poly(coefs)} = ${k}(${poly([1, m + n, m * n])})$`];
      return mcq({
        text: `$${poly(coefs)}$ ifadesinin çarpanlarına ayrılmış biçimi hangisidir?`,
        right: o.right,
        wrong: o.wrong,
        sol: [
          ...sol,
          `Çarpımı $${m * n}$, toplamı $${m + n}$ olan iki sayı ara: $${m}$ ve $${n}$`,
          `$${poly([1, m + n, m * n])} = ${fac(1, m)}${fac(1, n)}$`,
          `Sonuç: ${o.right}`,
        ],
      });
    },
    // which expression is a factor?
    (r, lv) => {
      if (lv === 1) {
        const m = r.int(2, 9);
        const right = r.pick([`$${poly([1, -m * m])}$`, `$${poly([1, m * m])}$`, `$${poly([1, 2 * m])}$`]);
        return mcq({
          text: `Hangisi $${poly([1, 0, -m * m, 0])}$ ifadesinin çarpanlarından biri **değildir**?`,
          right,
          wrong: ['$x$', `$${poly([1, -m])}$`, `$${poly([1, m])}$`, `$${poly([1, 0, -m * m])}$`],
          sol: [
            `Ortak çarpan $x$: $${poly([1, 0, -m * m, 0])} = x(${poly([1, 0, -m * m])})$`,
            `İki kare farkı: $${poly([1, 0, -m * m])} = ${fac(1, -m)}${fac(1, m)}$`,
            `Çarpanlar: $x$, $${poly([1, -m])}$, $${poly([1, m])}$ ve bunların çarpımları.`,
            `Çarpan olmayan: ${right}`,
          ],
        });
      }
      if (lv === 2) {
        const b = r.int(2, 6);
        let a = r.nz(-9, 9);
        while (a === b || a === -b || a === b * b || a === -b * b) a = r.nz(-9, 9);
        const coefs = [1, a, -b * b, -a * b * b];
        const right = r.pick([`$${poly([1, a])}$`, `$${poly([1, -b])}$`, `$${poly([1, b])}$`, `$${poly([1, 0, -b * b])}$`]);
        return mcq({
          text: `$${poly(coefs)}$ ifadesinin çarpanlarından biri hangisidir?`,
          right,
          wrong: [`$${poly([1, -a])}$`, `$${poly([1, b * b])}$`, `$${poly([1, 0, b * b])}$`, `$${fac(1, a)}^2$`],
          sol: [
            `İlk iki ve son iki terimi grupla: $x^2${fac(1, a)} - ${b * b}${fac(1, a)}$`,
            `Ortak parantez: $${fac(1, a)}(${poly([1, 0, -b * b])})$`,
            `İki kare farkı: $${fac(1, a)}${fac(1, -b)}${fac(1, b)}$`,
            `Çarpanlardan biri: ${right}`,
          ],
        });
      }
      const [c, m] = r.pick([
        [1, 1],
        [2, 2],
        [4, 2],
        [9, 3],
        [4, 1],
        [9, 1],
        [9, 2],
        [3, 1],
        [3, 2],
        [5, 2],
        [5, 3],
        [4, 3],
        [6, 2],
      ] as const);
      const mid = 2 * c - m * m;
      const mx2 = poly([m * m, 0, 0]);
      const sgnPick = r.bool() ? 1 : -1;
      const right = `$${poly([1, sgnPick * m, c])}$`;
      return mcq({
        text: `$${poly([1, 0, mid, 0, c * c])}$ ifadesinin çarpanlarından biri hangisidir?`,
        right,
        wrong: others(right, [`$${poly([1, 0, c])}$`, `$${poly([1, 0, -c])}$`, `$${poly([1, m, -c])}$`, `$${poly([1, c, m])}$`, `$${poly([1, m + 1, c])}$`]),
        sol: [
          `$(x^2 + ${c})^2 = ${poly([1, 0, 2 * c, 0, c * c])}$. Elimizdekinde $x^2$'li terim $${mid}$.`,
          `Eksik $${mx2}$ terimini ekleyip çıkar: $(x^2 + ${c})^2 - ${mx2}$`,
          `$${mx2} = (${poly([m, 0])})^2$ olduğu için iki kare farkı: $(${poly([1, -m, c])})(${poly([1, m, c])})$`,
          `Çarpanlardan biri: ${right}`,
        ],
      });
    },
    // numbers through factoring
    (r, lv) => {
      if (lv === 1) {
        const B = r.pick([100, 200, 1000]);
        const m = r.nz(-9, 9);
        const x = B - m;
        return numQ({
          text: `$x = ${x}$ için $${poly([1, 2 * m, m * m])}$ ifadesinin değeri kaçtır?`,
          ans: B * B,
          wrong: [B * B - m * m, B * B + m * m, x * x],
          sol: [`İfade bir tam karedir: $${poly([1, 2 * m, m * m])} = ${fac(1, m)}^2$`, `$x ${m < 0 ? '-' : '+'} ${Math.abs(m)} = ${x} ${m < 0 ? '-' : '+'} ${Math.abs(m)} = ${B}$`, `Değer: $${B}^2 = ${tex(B * B)}$`],
        });
      }
      if (lv === 2) {
        const K = r.int(2, 12);
        const Y = r.int(2, 12);
        const p = r.int(1, 9);
        const q = r.int(1, 9);
        const N = K * Y;
        const y = Y - p;
        return numQ({
          text: `$xy + ${p}x + ${q}y + ${p * q} = ${N}$ ve $x + ${q} = ${K}$ ise $y$ kaçtır?`,
          ans: y,
          wrong: [Y, Y + p, N - K, y - q],
          positive: false,
          sol: [
            `Grupla: $x(y + ${p}) + ${q}(y + ${p}) = (x + ${q})(y + ${p})$`,
            `$(x + ${q})(y + ${p}) = ${N}$ ve $x + ${q} = ${K}$`,
            `$y + ${p} = ${N} \\div ${K} = ${Y}$, yani $y = ${y}$`,
          ],
        });
      }
      const y = r.int(1, 12);
      const x = y + r.int(1, 8);
      const d = x - y;
      const N = (x - y) * (x + y);
      return numQ({
        text: `$x^2 - y^2 = ${N}$ ve $x - y = ${d}$ ise $x$ kaçtır?`,
        ans: x,
        wrong: [y, x + y, 2 * x],
        sol: [
          `İki kare farkı: $x^2 - y^2 = (x - y)(x + y)$`,
          `$${d}(x + y) = ${N}$, yani $x + y = ${x + y}$`,
          `İki denklemi topla: $2x = ${x + y} + ${d} = ${2 * x}$`,
          `$x = ${x}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Rasyonel ifadeler
/** a fraction in LaTeX without simplifying: dfrac('x + 1', 'x - 2') */
const dfrac = (n: string | number, d: string | number): string => `\\frac{${n}}{${d}}`;

const rasyonelIfade: Lesson = {
  id: 'tyt-rasyonel-ifade',
  goal: 'Rasyonel ifadeyi tanımsız yapan değerleri bulabilir; ifadeleri sadeleştirebilir, çarpıp bölebilir ve paydalarını eşitleyerek toplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$\\frac{x^2 - 4}{x - 2}$ ile $x + 2$ aynı ifade mi? Sürgüyle $x$'i değiştir ve iki sütunu karşılaştır.\n\nBir değer dışında hep aynı sonucu verirler. O değerde ne oluyor?`,
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: -2, max: 5, value: 0 },
        view: (x) => ({
          t: 'table',
          head: ['$x$', '$\\frac{x^2 - 4}{x - 2}$', '$x + 2$'],
          rows: [[`$${x}$`, x === 2 ? '$\\frac{0}{0}$' : `$${dfrac(x * x - 4, x - 2)} = ${x + 2}$`, `$${x + 2}$`]],
        }),
        caption: (x) => (x === 2 ? 'Payda $0$ oldu: soldaki ifade **tanımsız**.' : 'İki ifade aynı sonucu verdi.'),
      },
    },
    {
      k: 'explain',
      text: `Payı ve paydası cebirsel ifade olan kesre **rasyonel ifade** denir: $\\frac{x + 1}{x - 3}$ gibi.\n\nPayda $0$ olamaz, çünkü $0$'a bölme tanımsızdır. Paydayı sıfır yapan değerlerde ifade **tanımsız**dır. $\\frac{x + 1}{x - 3}$ için $x = 3$ yasaktır.`,
      viz: { t: 'numline', min: -2, max: 6, marks: [{ x: 3, label: '3: tanımsız', tone: 'err' }, { x: -1, label: '−1: değer 0', tone: 'info' }] },
      rule: 'Rasyonel ifade, paydasını sıfır yapan değerlerde tanımsızdır.',
    },
    {
      k: 'quiz',
      text: `$\\frac{x + 1}{x^2 - 9}$ ifadesini tanımsız yapan $x$ değerleri hangisidir?`,
      options: ['$3$', '$-3$ ve $3$', '$-1$', '$-1$ ve $3$', '$9$'],
      answer: 1,
      why: `Payda sıfır olmalı: $x^2 - 9 = (x - 3)(x + 3) = 0$, yani $x = 3$ veya $x = -3$. Payı sıfır yapan $-1$ ifadeyi tanımsız yapmaz; ifade o zaman $0$ olur.`,
    },
    {
      k: 'explain',
      text: `Kesirde pay ve payda aynı sayıyla bölünebilir: $\\frac{6}{9} = \\frac{2 \\cdot 3}{3 \\cdot 3} = \\frac{2}{3}$. Çünkü $\\frac{3}{3} = 1$.\n\nRasyonel ifadede de önce pay ve paydayı **çarpanlarına ayır**, sonra ortak çarpanı sadeleştir. Yalnız çarpanlar sadeleşir; toplanan terimler sadeleşmez.`,
      viz: { t: 'formula', tex: '\\frac{x^2 - 4}{x - 2} = \\frac{(x - 2)(x + 2)}{x - 2} = x + 2', note: '$x \\neq 2$ koşuluyla' },
      rule: 'Sadeleştirmek için pay ve paydayı çarpanlarına ayır; yalnız ortak çarpanları sil.',
    },
    {
      k: 'example',
      text: `$\\frac{x^2 - 5x + 6}{x^2 - 9}$ ifadesini sadeleştir.`,
      lines: [
        `Payı ayır: çarpımı $6$, toplamı $-5$ olan sayılar $-2$ ve $-3$: $(x - 2)(x - 3)$`,
        `Paydayı ayır: $x^2 - 9 = (x - 3)(x + 3)$`,
        `Kesir: $\\frac{(x - 2)(x - 3)}{(x - 3)(x + 3)}$`,
        `Ortak çarpan $(x - 3)$'ü sadeleştir: $\\frac{x - 2}{x + 3}$`,
        `Koşul: ilk paydayı sıfır yapan $x = 3$ ve $x = -3$ yine yasaktır.`,
      ],
    },
    {
      k: 'explain',
      text: `Rasyonel ifadeler kesirler gibi çarpılır: paylar çarpılır, paydalar çarpılır. Önce çarpanlara ayır, sonra sadeleştir.\n\nBölmek, ikinci kesrin **tersiyle** çarpmaktır. Neden? $\\frac{c}{d} \\cdot \\frac{d}{c} = 1$. Bir sayıya bölmek, sonucu o sayıyla çarpınca bölüneni veren sayıyı bulmaktır.`,
      viz: { t: 'formula', tex: '\\frac{x^2 - 1}{x} \\div \\frac{x + 1}{x^2} = \\frac{(x - 1)(x + 1)}{x} \\cdot \\frac{x^2}{x + 1} = x(x - 1)' },
      rule: '$\\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{ac}{bd}$ ve $\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}$',
    },
    {
      k: 'explain',
      text: `Toplamak için paydalar aynı olmalı; farklı büyüklükteki parçalar doğrudan toplanmaz.\n\n$\\frac{1}{x - 1} + \\frac{1}{x + 1}$ için ortak payda $(x - 1)(x + 1)$. Birinci kesri $(x + 1)$ ile, ikinciyi $(x - 1)$ ile genişlet:\n\n$$\\frac{x + 1 + x - 1}{x^2 - 1} = \\frac{2x}{x^2 - 1}$$`,
      rule: 'Toplama ve çıkarmada önce paydaları eşitle, sonra payları topla veya çıkar.',
    },
    {
      k: 'input',
      text: `$\\frac{2}{x - 2} - \\frac{8}{x^2 - 4}$ ifadesinin en sade hâli $\\frac{a}{x + b}$ ise $a + b$ kaçtır?`,
      answer: 4,
      hints: ['Ortak payda $x^2 - 4 = (x - 2)(x + 2)$.', 'Birinci kesri $(x + 2)$ ile genişlet: $\\frac{2x + 4 - 8}{x^2 - 4}$. Payı çarpanlarına ayır.'],
      solution: `$\\frac{2(x + 2) - 8}{(x - 2)(x + 2)} = \\frac{2x - 4}{(x - 2)(x + 2)} = \\frac{2(x - 2)}{(x - 2)(x + 2)} = \\frac{2}{x + 2}$. $a = 2$, $b = 2$, $a + b = 4$.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Terim sadeleşmez: $\\frac{x + 3}{3} \\neq x$. Dene: $x = 3$ için sol taraf $\\frac{6}{3} = 2$, sağ taraf $3$.\n\nSadeleştirmeden sonra koşulu unutma: $\\frac{x^2 - 4}{x - 2} = x + 2$ eşitliği yalnız $x \\neq 2$ için doğrudur.`,
    },
    {
      k: 'quiz',
      text: `$x \\neq \\pm 1$ olmak üzere $\\frac{x^2 - 1}{x + 1} \\div \\frac{x - 1}{3}$ işleminin sonucu hangisidir?`,
      options: ['$\\frac{1}{3}$', '$3$', '$\\frac{(x - 1)^2}{3}$', '$x + 1$', '$3(x - 1)$'],
      answer: 1,
      why: `Sadeleştir: $\\frac{(x - 1)(x + 1)}{x + 1} = x - 1$. Tersiyle çarp: $(x - 1) \\cdot \\frac{3}{x - 1} = 3$. $\\frac{(x - 1)^2}{3}$ bölmek yerine çarpar; $\\frac{1}{3}$ yanlış kesri ters çevirir.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1591',
      who: 'François Viète',
      text: `Viète, bilinmeyenler için de bilinen sayılar için de harf kullandı. Böylece tek bir problemi değil, bir problem **türünü** çözmek mümkün oldu.\n\nRasyonel ifadelerle yaptığın her işlem bu fikre dayanır: kuralı bir kez harflerle gösterirsin, her sayı için kullanırsın.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Paralel bağlı iki direncin eşdeğeri $\\frac{1}{R} = \\frac{1}{R_1} + \\frac{1}{R_2}$ ile bulunur. Paydaları eşitleyince $R = \\frac{R_1 R_2}{R_1 + R_2}$ çıkar.\n\nGidişte $60$, dönüşte $40$ km/sa hızla giden aracın ortalama hızı $\\frac{2 \\cdot 60 \\cdot 40}{60 + 40} = 48$ km/sa olur, $50$ değil.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Paydayı sıfır yapan değerlerde ifade tanımsızdır.\n- Sadeleştirmek için önce çarpanlarına ayır; yalnız çarpanlar sadeleşir.\n- Bölmek tersiyle çarpmaktır; toplamada paydaları eşitle.\n\nKarıştırma: payı sıfır yapan değer ifadeyi $0$ yapar; paydayı sıfır yapan değer tanımsız yapar.`,
    },
  ],
  gens: [
    // values that make the expression undefined
    (r, lv) => {
      if (lv === 1) {
        const b = r.nz(-9, 9);
        let a = r.nz(-9, 9);
        while (a === b || a === -b) a = r.nz(-9, 9);
        return numQ({
          text: `$${dfrac(poly([1, a]), poly([1, -b]))}$ ifadesini tanımsız yapan $x$ değeri kaçtır?`,
          ans: b,
          wrong: [-b, -a, a, 0],
          positive: false,
          sol: [`Paydayı sıfır yap: $${poly([1, -b])} = 0$`, `$x = ${b}$`, `Payı sıfır yapan $x = ${-a}$ ifadeyi tanımsız yapmaz; ifade o zaman $0$ olur.`],
        });
      }
      if (lv === 2) {
        const m = r.nz(-8, 8);
        let n = r.nz(-8, 8);
        while (n === m || n === -m) n = r.nz(-8, 8);
        let a = r.nz(-9, 9);
        while (-a === m || -a === n) a = r.nz(-9, 9);
        return numQ({
          text: `$${dfrac(poly([1, a]), poly([1, -(m + n), m * n]))}$ ifadesini tanımsız yapan $x$ değerlerinin toplamı kaçtır?`,
          ans: m + n,
          wrong: [-(m + n), m * n, m + n - a, -a],
          positive: false,
          sol: [
            `Paydayı çarpanlarına ayır: çarpımı $${m * n}$, toplamı $${-(m + n)}$ olan sayılar $${-m}$ ve $${-n}$`,
            `$${poly([1, -(m + n), m * n])} = ${fac(1, -m)}${fac(1, -n)} = 0$ ise $x = ${m}$ veya $x = ${n}$`,
            `Toplam: $${m} + ${par(n)} = ${m + n}$`,
          ],
        });
      }
      const vals = r.shuffle([-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4);
      const [a, b, c, d] = vals;
      return numQ({
        text: `$${dfrac(poly([1, -a]), poly([1, -b]))} \\div ${dfrac(poly([1, -c]), poly([1, -d]))}$ ifadesini tanımsız yapan $x$ değerlerinin toplamı kaçtır?`,
        ans: b + c + d,
        wrong: [b + d, a + b + d, a + b + c + d, b + d - c],
        positive: false,
        sol: [
          `İki payda sıfır olamaz: $x \\neq ${b}$ ve $x \\neq ${d}$`,
          `Bölen kesir de sıfır olamaz; sıfıra bölünmez. Bölenin payı: $x \\neq ${c}$`,
          `Bölmeyi tersiyle çarpmaya çevirince $${poly([1, -c])}$ paydaya iner; bu da aynı sonucu verir.`,
          `Toplam: $${b} + ${par(c)} + ${par(d)} = ${b + c + d}$`,
        ],
      });
    },
    // simplify
    (r, lv) => {
      if (lv === 1) {
        const m = r.int(2, 9);
        const s = r.pick([1, -1]);
        const right = `$${poly([1, -s * m])}$`;
        return mcq({
          text: `$x \\neq ${-s * m}$ olmak üzere $${dfrac(poly([1, 0, -m * m]), poly([1, s * m]))}$ ifadesinin en sade hâli hangisidir?`,
          right,
          wrong: others(right, [`$${poly([1, s * m])}$`, `$${poly([1, -s * m * m])}$`, `$${dfrac(1, poly([1, s * m]))}$`, `$${poly([1, 0, -m])}$`, `$x$`]),
          sol: [`İki kare farkı: $${poly([1, 0, -m * m])} = ${fac(1, -m)}${fac(1, m)}$`, `Ortak çarpan $${fac(1, s * m)}$ sadeleşir.`, `Sonuç: ${right}`],
        });
      }
      if (lv === 2) {
        const p = r.nz(-7, 7);
        let q = r.nz(-7, 7);
        while (q === p || q === -p) q = r.nz(-7, 7);
        const right = `$${dfrac(poly([1, q]), poly([1, -p]))}$`;
        return mcq({
          text: `$${dfrac(poly([1, p + q, p * q]), poly([1, 0, -p * p]))}$ ifadesinin en sade hâli hangisidir?`,
          right,
          wrong: others(right, [
            `$${dfrac(poly([1, q]), poly([1, p]))}$`,
            `$${dfrac(poly([1, -q]), poly([1, -p]))}$`,
            `$${dfrac(poly([1, -p]), poly([1, q]))}$`,
            `$${dfrac(poly([1, p]), poly([1, -q]))}$`,
            `$${fr(-q, p)}$`,
          ]),
          sol: [
            `Pay: çarpımı $${p * q}$, toplamı $${p + q}$ olan sayılar $${p}$ ve $${q}$: $${fac(1, p)}${fac(1, q)}$`,
            `Payda: $${poly([1, 0, -p * p])} = ${fac(1, -p)}${fac(1, p)}$`,
            `Ortak çarpan $${fac(1, p)}$ sadeleşir.`,
            `Sonuç: ${right}`,
          ],
        });
      }
      const p = r.int(1, 7);
      let q = r.int(1, 7);
      while (q === p) q = r.int(1, 7);
      const right = `$${dfrac(poly([1, p]), poly([1, q]))}$`;
      return mcq({
        text: `$${dfrac(poly([1, 0, -p * p]), poly([1, q, 0]))} \\cdot ${dfrac('x', poly([1, -p]))}$ işleminin en sade hâli hangisidir?`,
        right,
        wrong: others(right, [
          `$${dfrac(poly([1, -p]), poly([1, q]))}$`,
          `$${dfrac(poly([1, p]), poly([1, -q]))}$`,
          `$${dfrac(`x${fac(1, p)}`, poly([1, q]))}$`,
          `$${dfrac(poly([1, q]), poly([1, p]))}$`,
          `$${dfrac(poly([1, p]), `x${fac(1, q)}`)}$`,
        ]),
        sol: [
          `Çarpanlara ayır: $${poly([1, 0, -p * p])} = ${fac(1, -p)}${fac(1, p)}$ ve $${poly([1, q, 0])} = x${fac(1, q)}$`,
          `Çarpım: $${dfrac(`${fac(1, -p)}${fac(1, p)} \\cdot x`, `x${fac(1, q)}${fac(1, -p)}`)}$`,
          `$x$ ve $${fac(1, -p)}$ sadeleşir.`,
          `Sonuç: ${right}`,
        ],
      });
    },
    // common denominators
    (r, lv) => {
      if (lv === 1) {
        const m = r.int(1, 5);
        const p = r.int(1, 6);
        const den = poly([1, 0, -p * p]);
        const right = `$${dfrac(2 * m * p, den)}$`;
        return mcq({
          text: `$${dfrac(m, poly([1, -p]))} - ${dfrac(m, poly([1, p]))}$ işleminin sonucu hangisidir?`,
          right,
          wrong: others(right, [`$${dfrac(poly([2 * m, 0]), den)}$`, `$${dfrac(2 * m * p, poly([1, 0, p * p]))}$`, `$-${dfrac(2 * m * p, den)}$`, `$${dfrac(m, den)}$`, '$0$']),
          sol: [
            `Ortak payda: $${fac(1, -p)}${fac(1, p)} = ${den}$`,
            `Pay: $${m}${fac(1, p)} - ${m}${fac(1, -p)} = ${poly([m, m * p])} - (${poly([m, -m * p])})$`,
            `Pay: $${2 * m * p}$`,
            `Sonuç: ${right}`,
          ],
        });
      }
      if (lv === 2) {
        const a = r.int(1, 6);
        const p = r.int(1, 9);
        const right = `$${a}$`;
        return mcq({
          text: `$${dfrac(poly([a, 0]), poly([1, -p]))} + ${dfrac(a * p, `${p} - x`)}$ işleminin sonucu hangisidir?`,
          right,
          wrong: others(right, [`$${-a}$`, '$0$', `$${dfrac(poly([a, a * p]), poly([1, -p]))}$`, `$${dfrac(2 * a, poly([1, -p]))}$`, `$${poly([a, 0])}$`]),
          sol: [
            `Paydalar birbirinin ters işaretlisidir: $${p} - x = -(${poly([1, -p])})$`,
            `İkinci kesri yeniden yaz: $${dfrac(a * p, `${p} - x`)} = -${dfrac(a * p, poly([1, -p]))}$`,
            `Paydalar eşit oldu: $${dfrac(poly([a, -a * p]), poly([1, -p]))} = ${dfrac(`${a === 1 ? '' : a}${fac(1, -p)}`, poly([1, -p]))}$`,
            `Sonuç: ${right}`,
          ],
        });
      }
      const k = r.int(1, 6);
      const p = r.int(1, 7);
      const den = poly([1, 0, -p * p]);
      const right = `$${dfrac(k, poly([1, p]))}$`;
      return mcq({
        text: `$${dfrac(k, poly([1, -p]))} - ${dfrac(2 * k * p, den)}$ işleminin en sade hâli hangisidir?`,
        right,
        wrong: others(right, [`$${dfrac(k, poly([1, -p]))}$`, `$-${dfrac(k, poly([1, p]))}$`, `$${dfrac(2 * k, poly([1, p]))}$`, `$${dfrac(k, den)}$`]),
        sol: [
          `Ortak payda: $${den} = ${fac(1, -p)}${fac(1, p)}$. Birinci kesri $${fac(1, p)}$ ile genişlet.`,
          `Pay: $${k}${fac(1, p)} - ${2 * k * p} = ${poly([k, k * p - 2 * k * p])}$`,
          `Payı çarpanlarına ayır: $${k === 1 ? '' : k}${fac(1, -p)}$`,
          `$${fac(1, -p)}$ sadeleşir. Sonuç: ${right}`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Oran ve orantı
const oranOranti: Lesson = {
  id: 'tyt-oran-oranti',
  goal: 'Orantı özelliklerini, doğru ve ters orantıyı, bileşik orantıyı, aritmetik ve geometrik ortalamayı kullanarak problem çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir kek tarifi $4$ kişi için $200$ g un istiyor. $10$ kişilik kek için ne kadar un gerekir?\n\nBir işi $6$ işçi $10$ günde bitiriyor. $12$ işçi kaç günde bitirir? İki soru birbirine benzer görünür ama çözüm yolları terstir.`,
    },
    {
      k: 'explain',
      text: `İki çokluğun bölümüne **oran** denir: $\\frac{a}{b}$. İki oranın eşitliği **orantı**dır: $\\frac{a}{b} = \\frac{c}{d} = k$. $k$ sayısına **orantı sabiti** denir.\n\n$a = bk$, $c = dk$ olduğu için $ad = bc$ (içler dışlar çarpımı). Ayrıca $\\frac{a + c}{b + d} = \\frac{bk + dk}{b + d} = k$.`,
      viz: {
        t: 'table',
        head: ['', 'Pay', 'Payda', 'Oran'],
        rows: [
          ['1.', '$2$', '$3$', '$\\frac{2}{3}$'],
          ['2.', '$4$', '$6$', '$\\frac{2}{3}$'],
          ['3.', '$6$', '$9$', '$\\frac{2}{3}$'],
          ['Toplam', '$12$', '$18$', '$\\frac{2}{3}$'],
        ],
      },
      rule: '$\\frac{a}{b} = \\frac{c}{d} = k$ ise $ad = bc$ ve $\\frac{a + c}{b + d} = k$',
    },
    {
      k: 'quiz',
      text: `$\\frac{a}{3} = \\frac{b}{5} = \\frac{c}{7}$ ve $a + b + c = 45$ ise $b$ kaçtır?`,
      options: ['$9$', '$15$', '$21$', '$3$', '$25$'],
      answer: 1,
      why: `$\\frac{a + b + c}{3 + 5 + 7} = \\frac{45}{15} = 3 = k$. $b = 5k = 15$. $9$ ve $21$, $a$ ile $c$'dir; $3$ ise $k$'nin kendisidir.`,
    },
    {
      k: 'explain',
      text: `Biri kaç katına çıkınca öbürü de aynı kat artıyorsa iki çokluk **doğru orantılı**dır: $\\frac{y}{x} = k$, yani $y = kx$.\n\nGrafiği başlangıç noktasından geçen bir doğrudur. Ekmek sayısı ile ödenen para böyledir: $1$ ekmek $10$ TL ise $3$ ekmek $30$ TL.`,
      viz: { t: 'plot', x: [0, 5], y: [0, 50], fns: [{ f: (x) => 10 * x, label: 'y = 10x' }], pts: [{ x: 1, y: 10 }, { x: 3, y: 30, tone: 'acc' }], xLabel: 'ekmek', yLabel: 'TL' },
      rule: 'Doğru orantı: $\\frac{y}{x} = k$ (bölüm sabit), yani $y = kx$.',
    },
    {
      k: 'explain',
      text: `Biri kaç katına çıkınca öbürü aynı kat azalıyorsa iki çokluk **ters orantılı**dır: $x \\cdot y = k$.\n\nAynı işi yapan işçi sayısı ile süre böyledir. İş miktarı sabittir: $6 \\cdot 10 = 60$ işçi-gün. $12$ işçi gelirse iş $60 \\div 12 = 5$ gün sürer.`,
      viz: { t: 'plot', x: [0, 13], y: [0, 40], fns: [{ f: (x) => 60 / x, label: 'x · y = 60', from: 1.5 }], pts: [{ x: 6, y: 10 }, { x: 12, y: 5, tone: 'acc' }], xLabel: 'işçi', yLabel: 'gün' },
      rule: 'Ters orantı: $x \\cdot y = k$ (çarpım sabit), yani $y = \\frac{k}{x}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Biri artarken öbürünün azalması ters orantı için yetmez. $y = 10 - x$ dene: $x = 1$ iken $y = 9$, $x = 2$ iken $y = 8$. Çarpımlar $9$ ve $16$; sabit değil.\n\nDenetim yolu: bölüm sabitse doğru orantı, çarpım sabitse ters orantı. İkisi de değilse orantı yoktur.`,
    },
    {
      k: 'quiz',
      text: `$8$ işçi bir işi $6$ günde bitiriyor. Aynı hızda çalışan $4$ işçi bu işi kaç günde bitirir?`,
      options: ['$3$', '$12$', '$6$', '$10$', '$24$'],
      answer: 1,
      why: `İşçi azalınca süre uzar: ters orantı. $8 \\cdot 6 = 48$ işçi-gün; $48 \\div 4 = 12$ gün. $3$, doğru orantı kurmanın sonucudur.`,
    },
    {
      k: 'example',
      text: `$4$ makine $6$ saatte $240$ parça üretiyor. Aynı tür $6$ makine $5$ saatte kaç parça üretir?`,
      lines: [
        `Parça sayısı hem makine sayısıyla hem süreyle doğru orantılı. Buna **bileşik orantı** denir.`,
        `Bir makinenin bir saatte ürettiği: $\\frac{240}{4 \\cdot 6} = 10$ parça`,
        `Bu sayı her durumda aynıdır.`,
        `$6$ makine $5$ saatte: $6 \\cdot 5 \\cdot 10 = 300$ parça`,
      ],
    },
    {
      k: 'explain',
      text: `İki pozitif sayının **aritmetik ortalaması** (AO) $\\frac{a + b}{2}$, **geometrik ortalaması** (GO) $\\sqrt{ab}$'dir.\n\nGO, kenarları $a$ ve $b$ olan dikdörtgenle aynı alanlı karenin kenarıdır. Sürgüyle $b$'yi değiştir: AO hiçbir zaman GO'dan küçük olmaz.`,
      viz: {
        t: 'dyn',
        param: { label: '$b$', min: 1, max: 9, value: 1 },
        view: (b) => {
          const s = 2 * Math.sqrt(b);
          return {
            t: 'geo',
            pts: { A: [0, 0], B: [4, 0], C: [4, b], D: [0, b], E: [5, 0], F: [5 + s, 0], G: [5 + s, s], H: [5, s] },
            polys: [{ p: 'ABCD', fill: 'info' }, { p: 'EFGH', fill: 'ok' }],
            segs: [
              { s: 'AB', label: '4' },
              { s: 'BC', label: `${b}` },
              { s: 'EF', label: 'GO' },
            ],
            hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
          };
        },
        caption: (b) => {
          const g = 2 * Math.sqrt(b);
          const exact = Number.isInteger(g);
          return `AO $= \\frac{4 + ${b}}{2} = ${tex((4 + b) / 2)}$, GO $= \\sqrt{${4 * b}} ${exact ? '=' : '\\approx'} ${tex(Math.round(g * 100) / 100)}$`;
        },
      },
      rule: 'AO $= \\frac{a + b}{2}$, GO $= \\sqrt{ab}$ ve AO $\\ge$ GO. Eşitlik yalnız $a = b$ iken olur.',
    },
    {
      k: 'input',
      text: `İki pozitif sayının aritmetik ortalaması $5$, geometrik ortalaması $4$ ise bu sayıların kareleri toplamı kaçtır?`,
      answer: 68,
      hints: ['AO $= 5$ ise $a + b = 10$; GO $= 4$ ise $ab = 16$.', 'Özdeşlik: $a^2 + b^2 = (a + b)^2 - 2ab$.'],
      solution: `$a + b = 10$, $ab = 16$. $a^2 + b^2 = 100 - 32 = 68$. Sayılar $2$ ve $8$: $4 + 64 = 68$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 600 dolayı',
      who: 'Thales',
      text: `Anlatılana göre Thales, bir piramidin yüksekliğini gölgesinden buldu. Kendi boyunun gölgesine oranı, piramidin yüksekliğinin gölgesine oranıyla aynıydı.\n\nBugünkü dille: orantıdaki dört sayıdan üçü bilinince dördüncüsü bulunur.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Harita ölçeği bir orandır: $1 : 100\\,000$ ölçekli haritada $3$ cm, gerçekte $3$ km'dir.\n\nBisiklette dişli çarklar ters orantılı döner: diş sayısı ile tur sayısının çarpımı sabittir. Küçük dişli, büyük dişliden daha çok tur atar.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $\\frac{a}{b} = \\frac{c}{d} = k$ ise $ad = bc$ ve $\\frac{a + c}{b + d} = k$.\n- Doğru orantıda bölüm, ters orantıda çarpım sabittir.\n- AO $= \\frac{a + b}{2}$, GO $= \\sqrt{ab}$, AO $\\ge$ GO.\n\nKarıştırma: işçi artınca süre azalır (ters); ürün artınca maliyet artar (doğru).`,
    },
  ],
  gens: [
    // proportion with a constant
    (r, lv) => {
      const k = r.int(2, 9);
      if (lv === 1) {
        const p = r.int(1, 7);
        let q = r.int(2, 9);
        while (q === p || gcd(p, q) !== 1) q = r.int(2, 9);
        const askA = r.bool();
        const ans = askA ? p * k : q * k;
        return numQ({
          text: `$\\frac{a}{b} = \\frac{${p}}{${q}}$ ve $a + b = ${(p + q) * k}$ ise $${askA ? 'a' : 'b'}$ kaçtır?`,
          ans,
          wrong: [askA ? q * k : p * k, k, (p + q) * k - ans + k],
          sol: [`$a = ${p}k$, $b = ${q}k$ yaz.`, `$${p}k + ${q}k = ${p + q}k = ${(p + q) * k}$, yani $k = ${k}$`, `$${askA ? 'a' : 'b'} = ${askA ? p : q} \\cdot ${k} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const [p, q, s] = r.shuffle([2, 3, 4, 5, 6, 7, 8]).slice(0, 3).sort((x, y) => x - y);
        const which = r.int(0, 2);
        const name = ['a', 'b', 'c'][which];
        const ans = [p, q, s][which] * k;
        return numQ({
          text: `$\\frac{a}{${p}} = \\frac{b}{${q}} = \\frac{c}{${s}}$ ve $a + b + c = ${(p + q + s) * k}$ ise $${name}$ kaçtır?`,
          ans,
          wrong: [p * k, q * k, s * k, k],
          sol: [`Ortak değer $k$ olsun: $a = ${p}k$, $b = ${q}k$, $c = ${s}k$`, `$\\frac{a + b + c}{${p} + ${q} + ${s}} = \\frac{${(p + q + s) * k}}{${p + q + s}} = ${k}$`, `$${name} = ${[p, q, s][which]} \\cdot ${k} = ${ans}$`],
        });
      }
      // a/b = p/q, b/c = s/t: a chain
      let p = 0;
      let q = 0;
      let s = 0;
      let t = 0;
      let A = 0;
      let B = 0;
      let C = 0;
      do {
        p = r.int(1, 5);
        q = r.int(2, 6);
        s = r.int(2, 6);
        t = r.int(2, 7);
        A = p * s;
        B = q * s;
        C = q * t;
        const g = gcd(gcd(A, B), C);
        A /= g;
        B /= g;
        C /= g;
      } while (p === q || s === t || gcd(p, q) !== 1 || gcd(s, t) !== 1 || q === s || A + B + C > 40);
      const m = r.int(1, 4);
      const N = (A + B + C) * m;
      return numQ({
        text: `$\\frac{a}{b} = \\frac{${p}}{${q}}$, $\\frac{b}{c} = \\frac{${s}}{${t}}$ ve $a + b + c = ${N}$ ise $c$ kaçtır?`,
        ans: C * m,
        wrong: [A * m, B * m, Number.isInteger(N / (p + q + t)) ? (N / (p + q + t)) * t : t * m],
        sol: [
          `$b$ iki oranda da var. $b$'nin payını eşitle: $a : b = ${p} : ${q}$ ve $b : c = ${s} : ${t}$`,
          `Birinciyi $${s}$, ikinciyi $${q}$ ile genişlet: $a : b : c = ${p * s} : ${q * s} : ${q * t}$`,
          `Sadeleştir: $${A} : ${B} : ${C}$. $a = ${A}m$, $b = ${B}m$, $c = ${C}m$`,
          `$${A + B + C}m = ${N}$, yani $m = ${m}$`,
          `$c = ${C} \\cdot ${m} = ${C * m}$`,
        ],
      });
    },
    // direct, inverse and compound proportion
    (r, lv) => {
      if (lv === 1) {
        const p = r.int(2, 9);
        let q = r.int(2, 9);
        while (q === p) q = r.int(2, 9);
        const u = r.int(1, 5);
        let w = r.int(2, 9);
        while (w === u) w = r.int(2, 9);
        const [x1, y1, x2] = [q * u, p * u, q * w];
        const inv = (x1 * y1) / x2;
        return numQ({
          text: `$x$ ile $y$ doğru orantılıdır. $x = ${x1}$ iken $y = ${y1}$ ise $x = ${x2}$ iken $y$ kaçtır?`,
          ans: p * w,
          wrong: [inv, y1 + x2 - x1, x2 - x1 + y1 + 1].filter((v) => Number.isInteger(v)),
          sol: [`Doğru orantıda bölüm sabittir: $\\frac{y}{x} = \\frac{${y1}}{${x1}} = ${fr(p, q)}$`, `$y = ${fr(p, q)} \\cdot ${x2} = ${p * w}$`],
        });
      }
      if (lv === 2) {
        const thing = r.pick([
          { who: 'işçi', Who: 'İşçi', what: 'bir işi', obj: 'işi', unit: 'günde', v1: 'bitiriyor', v2: 'bitirir' },
          { who: 'musluk', Who: 'Musluk', what: 'boş bir havuzu', obj: 'havuzu', unit: 'saatte', v1: 'dolduruyor', v2: 'doldurur' },
          { who: 'makine', Who: 'Makine', what: 'bir siparişi', obj: 'siparişi', unit: 'günde', v1: 'tamamlıyor', v2: 'tamamlar' },
        ]);
        let n = 0;
        let d = 0;
        let m = 0;
        do {
          n = r.int(2, 12);
          d = r.int(2, 15);
          m = r.int(2, 12);
        } while (m === n || (n * d) % m !== 0);
        const ans = (n * d) / m;
        return numQ({
          text: `Aynı hızda çalışan $${n}$ ${thing.who} ${thing.what} $${d}$ ${thing.unit} ${thing.v1}. $${m}$ ${thing.who} aynı ${thing.obj} kaç ${thing.unit} ${thing.v2}?`,
          ans,
          wrong: [(d * m) / n, d, n * d].filter((v) => Number.isInteger(v)),
          sol: [`${thing.Who} sayısı ile süre ters orantılıdır: çarpım sabit.`, `$${n} \\cdot ${d} = ${n * d}$`, `$${n * d} \\div ${m} = ${ans}$`],
        });
      }
      let n1 = 0;
      let h1 = 0;
      let d1 = 0;
      let n2 = 0;
      let h2 = 0;
      let ans = 0;
      do {
        n1 = r.int(2, 12);
        h1 = r.int(4, 10);
        d1 = r.int(3, 20);
        n2 = r.int(2, 12);
        h2 = r.int(4, 10);
        ans = (n1 * h1 * d1) / (n2 * h2);
      } while (!Number.isInteger(ans) || ans === d1 || n1 === n2 || h1 === h2);
      return numQ({
        text: `$${n1}$ işçi günde $${h1}$ saat çalışarak bir işi $${d1}$ günde bitiriyor. Aynı hızda çalışan $${n2}$ işçi günde $${h2}$ saat çalışarak aynı işi kaç günde bitirir?`,
        ans,
        wrong: [(n2 * h2 * d1) / (n1 * h1), (d1 * n1) / n2, (d1 * h1) / h2].filter((v) => Number.isInteger(v)),
        sol: [
          `İş miktarı sabit: işçi $\\cdot$ saat $\\cdot$ gün çarpımı değişmez.`,
          `$${n1} \\cdot ${h1} \\cdot ${d1} = ${n1 * h1 * d1}$`,
          `$${n2} \\cdot ${h2} \\cdot g = ${n1 * h1 * d1}$, yani $g = \\frac{${n1 * h1 * d1}}{${n2 * h2}} = ${ans}$`,
        ],
      });
    },
    // arithmetic and geometric mean
    (r, lv) => {
      const pairs: [number, number][] = [
        [2, 8],
        [4, 9],
        [3, 12],
        [2, 18],
        [4, 16],
        [1, 9],
        [5, 20],
        [3, 27],
        [8, 18],
        [6, 24],
        [4, 25],
        [9, 16],
        [1, 16],
        [2, 32],
      ];
      if (lv === 1) {
        const [a, b] = r.pick(pairs);
        const g = Math.sqrt(a * b);
        const askG = r.bool();
        return numQ({
          text: `$${a}$ ile $${b}$ sayılarının ${askG ? 'geometrik' : 'aritmetik'} ortalaması kaçtır?`,
          ans: askG ? g : (a + b) / 2,
          wrong: askG ? [(a + b) / 2, a * b, a + b] : [g, a + b, (b - a) / 2],
          sol: askG ? [`GO $= \\sqrt{${a} \\cdot ${b}} = \\sqrt{${a * b}}$`, `$= ${g}$`] : [`AO $= \\frac{${a} + ${b}}{2} = \\frac{${a + b}}{2}$`, `$= ${tex((a + b) / 2)}$`],
        });
      }
      if (lv === 2) {
        let a = 0;
        let b = 0;
        do [a, b] = r.pick(pairs);
        while ((a + b) % 2 !== 0);
        const m = (a + b) / 2;
        const g = Math.sqrt(a * b);
        const ans = 4 * m * m - 2 * g * g;
        return numQ({
          text: `İki pozitif sayının aritmetik ortalaması $${m}$, geometrik ortalaması $${g}$ ise bu sayıların kareleri toplamı kaçtır?`,
          ans,
          wrong: [m * m + g * g, 4 * m * m - g * g, 4 * m * m + 2 * g * g, 2 * m * m - 2 * g * g],
          sol: [`$a + b = 2 \\cdot ${m} = ${2 * m}$ ve $ab = ${g}^2 = ${g * g}$`, `$a^2 + b^2 = (a + b)^2 - 2ab = ${4 * m * m} - ${2 * g * g} = ${ans}$`],
        });
      }
      const [m, g] = r.pick([
        [5, 4],
        [5, 3],
        [10, 8],
        [10, 6],
        [13, 12],
        [13, 5],
        [17, 15],
        [17, 8],
        [15, 12],
        [15, 9],
        [25, 24],
        [25, 7],
      ] as const);
      const t = Math.sqrt(m * m - g * g);
      return numQ({
        text: `İki pozitif sayının aritmetik ortalaması $${m}$, geometrik ortalaması $${g}$ ise bu iki sayının farkı (büyükten küçük) kaçtır?`,
        ans: 2 * t,
        wrong: [t, m - g, 2 * (m - g), m + g],
        sol: [
          `$a + b = ${2 * m}$ ve $ab = ${g * g}$`,
          `$(a - b)^2 = (a + b)^2 - 4ab = ${4 * m * m} - ${4 * g * g} = ${4 * t * t}$`,
          `$a - b = \\sqrt{${4 * t * t}} = ${2 * t}$`,
          `Sayılar $${m + t}$ ve $${m - t}$: farkları $${2 * t}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Birinci dereceden denklemler
/** a signed term for a sum: pm(3) = '+ 3', pm(-3) = '- 3' */
const pm = (x: number): string => `${x < 0 ? '-' : '+'} ${Math.abs(x)}`;
/** an integer value as a candidate wrong answer, or nothing */
const intOr = (x: number): number[] => (Number.isInteger(x) ? [x] : []);

const denklem: Lesson = {
  id: 'tyt-denklem',
  goal: 'Birinci dereceden bir denklemin tek çözümlü, çözümsüz ya da sonsuz çözümlü olduğunu ayırabilir; kesirli ve parametreli denklemleri çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir tarife ayda $100$ TL ve dakikası $2$ TL. Başka bir tarife ayda $50$ TL ve dakikası yine $2$ TL. Kaç dakikada iki fatura eşit olur?\n\n$100 + 2x = 50 + 2x$ denkleminin hiç çözümü yok. Her denklemin tek bir çözümü olmak zorunda değil.`,
      viz: {
        t: 'plot',
        x: [0, 50],
        y: [0, 220],
        fns: [
          { f: (x) => 100 + 2 * x, label: '100 + 2x' },
          { f: (x) => 50 + 2 * x, label: '50 + 2x', tone: 'info' },
        ],
        xLabel: 'dakika',
        yLabel: 'TL',
      },
    },
    {
      k: 'explain',
      text: `$ax + b = 0$ biçimindeki denkleme **birinci dereceden denklem** denir. $a \\neq 0$ ise iki taraftan $b$ çıkar, $a$'ya böl: $x = -\\frac{b}{a}$.\n\nBölme yalnız $a \\neq 0$ iken yapılabilir. Denklemi sağlayan değerlerin kümesine **çözüm kümesi** (ÇK) denir: ÇK $= \\{-\\frac{b}{a}\\}$.`,
      rule: '$ax + b = 0$ ve $a \\neq 0$ ise tek çözüm vardır: $x = -\\frac{b}{a}$.',
    },
    {
      k: 'explain',
      text: `$a = 0$ olursa denklem $0 \\cdot x + b = 0$, yani $b = 0$ olur. İçinde $x$ kalmaz.\n\n- $b \\neq 0$ ise eşitlik hiç sağlanmaz: ÇK $= \\emptyset$ (boş küme).\n- $b = 0$ ise $0 = 0$; her $x$ sağlar: ÇK $= \\mathbb{R}$.\n\nSürgüyle $a$'yı değiştir: $a = 0$ iken doğru $x$ eksenini kesmez.`,
      viz: {
        t: 'dyn',
        param: { label: '$a$', min: -2, max: 2, step: 0.5, value: 1 },
        view: (a) => ({
          t: 'plot',
          x: [-5, 5],
          y: [-4, 6],
          fns: [{ f: (x) => a * x + 2, label: 'y = ax + 2' }],
          pts: a === 0 ? [] : [{ x: -2 / a, y: 0, tone: 'acc' }],
        }),
        caption: (a) => (a === 0 ? '$0 \\cdot x + 2 = 0$ olur: doğru $x$ eksenini kesmez, çözüm yok.' : `$${a === 1 ? '' : a === -1 ? '-' : tex(a)}x + 2 = 0$ ise $x = ${fr(-4, 2 * a)}$: tek çözüm.`),
      },
      rule: '$a = 0$ ve $b \\neq 0$ ise çözüm yoktur ($\\emptyset$). $a = 0$ ve $b = 0$ ise her gerçek sayı çözümdür ($\\mathbb{R}$).',
    },
    {
      k: 'quiz',
      text: `$(m - 2)x = m + 3$ denkleminin çözüm kümesi boş küme ise $m$ kaçtır?`,
      options: ['$-3$', '$2$', '$3$', '$-2$', '$0$'],
      answer: 1,
      why: `Çözüm yoksa $x$'in katsayısı $0$, sağ taraf $0$ değildir. $m - 2 = 0$ ise $m = 2$; sağ taraf $5$. Denklem $0 = 5$ olur. $m = -3$ sağ tarafı sıfır yapar; o zaman tek çözüm $x = 0$ olur.`,
    },
    {
      k: 'example',
      text: `$(2a - 6)x + 4 = b$ denkleminin çözüm kümesi $\\mathbb{R}$ ise $a + b$ kaçtır?`,
      lines: [
        `Her $x$ sağlıyorsa denklem $0 = 0$ biçimine inmeli.`,
        `Hepsini sola topla: $(2a - 6)x + 4 - b = 0$`,
        `$x$'in katsayısı sıfır: $2a - 6 = 0$, yani $a = 3$`,
        `Sabit terim sıfır: $4 - b = 0$, yani $b = 4$`,
        `$a + b = 3 + 4 = 7$`,
      ],
    },
    {
      k: 'explain',
      text: `Paydalı denklemde iki tarafı paydaların **EKOK**'uyla çarp. Eşitliğin iki tarafını aynı sayıyla çarpmak eşitliği bozmaz; kesirler kaybolur.\n\n$\\frac{x}{2} + \\frac{x}{3} = 5$ denkleminde EKOK $6$: $3x + 2x = 30$, yani $x = 6$.`,
      viz: { t: 'balance', left: 'x/2 + x/3', right: '5', tilt: 0 },
      rule: 'Kesirli denklemde iki tarafı paydaların EKOK\'uyla çarp; sonra $ax + b = 0$ gibi çöz.',
    },
    {
      k: 'explain',
      text: `Bilinmeyen paydadaysa önce o paydayı sıfır yapan değeri **yasakla**, sonra içler dışlar çarpımı yap.\n\n$\\frac{x}{x - 1} = \\frac{1}{x - 1}$ çözülünce $x = 1$ bulunur. Ama $x = 1$ paydayı sıfır yapar; bu değer atılır. ÇK $= \\emptyset$.`,
      rule: 'Paydayı sıfır yapan değer çözüm olamaz. Bulduğun kökü paydada dene.',
    },
    {
      k: 'quiz',
      text: `$\\frac{x^2 - 4}{x - 2} = 4$ denkleminin çözüm kümesi hangisidir?`,
      options: ['$\\{2\\}$', '$\\{-2\\}$', '$\\emptyset$', '$\\{-2, 2\\}$', '$\\mathbb{R}$'],
      answer: 2,
      why: `$x \\neq 2$ koşuluyla sadeleştir: $x + 2 = 4$, yani $x = 2$. Ama $x = 2$ yasaktı. Çözüm yok: $\\emptyset$. $\\{2\\}$ yanıtı koşulu unutur.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `İki tarafı $x$'e bölme. $3x = 5x$ denkleminde $x$'e bölersen $3 = 5$ bulur, "çözüm yok" dersin. Oysa $x = 0$ denklemi sağlar.\n\nDoğru yol: hepsini bir tarafa topla. $5x - 3x = 0$, $2x = 0$, $x = 0$. Bilinmeyen içeren bir ifadeye bölmek bir çözümü kaybettirebilir.`,
    },
    {
      k: 'input',
      text: `$\\frac{x}{3} - \\frac{x - 2}{4} = 2$ denkleminin çözümü kaçtır?`,
      answer: 18,
      hints: ['Paydaların EKOK\'u $12$. İki tarafı $12$ ile çarp.', '$4x - 3(x - 2) = 24$. Parantezi açarken eksiyi iki terime de dağıt.'],
      solution: `$4x - 3x + 6 = 24$, $x + 6 = 24$, $x = 18$. Kontrol: $\\frac{18}{3} - \\frac{16}{4} = 6 - 4 = 2$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '820 dolayı',
      who: 'el-Hârizmî',
      text: `Bağdat'ta Hârizmî, denklem çözmeyi adım adım anlatan bir kitap yazdı. Kitabın adındaki *el-cebr* sözü "tamamlama" demektir: eksilen terimi karşıya geçirmek.\n\n**Cebir** sözü bu kitaptan, **algoritma** sözü ise yazarın adından gelir.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Taksi ücreti: açılış $40$ TL, kilometresi $20$ TL. $200$ TL ödediysen $40 + 20x = 200$, yani $x = 8$ km gittin.\n\nGiriş sorusundaki iki tarifenin dakika ücreti aynı olduğu için faturalar hiç eşitlenmez: denklemde $x$'in katsayısı $0$ olur.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $ax + b = 0$: $a \\neq 0$ ise tek çözüm $-\\frac{b}{a}$.\n- $a = 0$, $b \\neq 0$: çözüm yok. $a = 0$, $b = 0$: sonsuz çözüm.\n- Kesirli denklemde EKOK ile çarp; paydayı sıfır yapan kökü at.\n\nKarıştırma: ÇK $= \\emptyset$ (çözüm yok) ile ÇK $= \\{0\\}$ (çözüm $0$) farklıdır.`,
    },
  ],
  gens: [
    // solve a linear equation
    (r, lv) => {
      const x0 = r.int(-8, 9);
      if (lv === 1) {
        let a = r.nz(-9, 9);
        while (Math.abs(a) < 2) a = r.nz(-9, 9);
        const b = r.nz(-12, 12);
        const c = a * x0 + b;
        return numQ({
          text: `$${poly([a, b])} = ${c}$ denkleminin çözümü kaçtır?`,
          ans: x0,
          wrong: [-x0, ...intOr((c + b) / a), c - b],
          positive: false,
          sol: [b < 0 ? `İki tarafa $${-b}$ ekle: $${poly([a, 0])} = ${c - b}$` : `İki taraftan $${b}$ çıkar: $${poly([a, 0])} = ${c - b}$`, `İki tarafı $${par(a)}$ ile böl: $x = ${x0}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 6);
        let rr = r.int(-5, 9);
        while (rr === a) rr = r.int(-5, 9);
        const p = r.nz(-6, 6);
        const q = r.nz(-9, 9);
        const s = a * (x0 - p) + q - rr * x0;
        return numQ({
          text: `$${a}(${poly([1, -p])}) ${pm(q)} = ${poly([rr, s])}$ denkleminin çözümü kaçtır?`,
          ans: x0,
          wrong: [-x0, ...intOr((s + p - q) / (a - rr)), ...intOr((s - a * p - q) / (a - rr)), ...intOr((s + a * p - q) / (a + rr))],
          positive: false,
          sol: [
            `Parantezi aç: $${poly([a, -a * p])} ${pm(q)} = ${poly([rr, s])}$`,
            `$x$'li terimleri sola, sayıları sağa topla: $${poly([a - rr, 0])} = ${s + a * p - q}$`,
            `$x = ${s + a * p - q} \\div ${par(a - rr)} = ${x0}$`,
          ],
        });
      }
      const [p, t] = r.shuffle([2, 3, 4, 5, 6]).slice(0, 2);
      const L = (p * t) / gcd(p, t);
      const xs = L * r.nz(-3, 4);
      const u = r.nz(-3, 3);
      const q = t * u;
      const s = xs / p - (xs - q) / t;
      const A = L / p - L / t;
      return numQ({
        text: `$\\frac{x}{${p}} - \\frac{${poly([1, -q])}}{${t}} = ${s}$ denkleminin çözümü kaçtır?`,
        ans: xs,
        wrong: [-xs, ...intOr((L * s + (L / t) * q) / A), ...intOr((s - (L / t) * q) / A)],
        positive: false,
        sol: [
          `Paydaların EKOK'u $${L}$. İki tarafı $${L}$ ile çarp.`,
          `$${L / p === 1 ? '' : L / p}x - ${L / t}(${poly([1, -q])}) = ${L * s}$`,
          `Parantezi aç, eksiyi dağıt: $${poly([L / p, 0])} ${pm(-L / t)}x ${pm((L / t) * q)} = ${L * s}$`,
          `$${poly([A, 0])} = ${L * s - (L / t) * q}$`,
          `$x = ${xs}$`,
        ],
      });
    },
    // the number of solutions and parameters
    (r, lv) => {
      if (lv === 1) {
        const c1 = r.nz(-9, 9);
        let c2 = r.nz(-9, 9);
        while (c2 === c1) c2 = r.nz(-9, 9);
        return numQ({
          text: `$(m ${pm(c1)})x = m ${pm(c2)}$ denkleminin çözüm kümesi boş küme ise $m$ kaçtır?`,
          ans: -c1,
          wrong: [-c2, c1, c2, 0],
          positive: false,
          sol: [
            `Çözüm yoksa $x$'in katsayısı $0$ olmalı, sağ taraf $0$ olmamalı.`,
            `$m ${pm(c1)} = 0$ ise $m = ${-c1}$`,
            `Sağ taraf: $${-c1} ${pm(c2)} = ${c2 - c1} \\neq 0$. Denklem $0 = ${c2 - c1}$ olur; çözüm yok.`,
            `$m = ${-c1}$`,
          ],
        });
      }
      if (lv === 2) {
        const p = r.nz(-9, 9);
        const q = r.nz(-9, 9);
        return numQ({
          text: `$(a ${pm(-p)})x = b ${pm(-q)}$ denkleminin çözüm kümesi $\\mathbb{R}$ ise $a + b$ kaçtır?`,
          ans: p + q,
          wrong: [p - q, -p - q, q - p, p * q],
          positive: false,
          sol: [`Her $x$ sağlıyorsa denklem $0 = 0$ olmalı.`, `$a ${pm(-p)} = 0$ ise $a = ${p}$`, `$b ${pm(-q)} = 0$ ise $b = ${q}$`, `$a + b = ${p + q}$`],
        });
      }
      const p = r.nz(-6, 6);
      const q = r.nz(-6, 6);
      const rr = r.nz(-9, 9);
      return numQ({
        text: `$(a ${pm(p)})x - b = (2a ${pm(-q)})x ${pm(rr)}$ denkleminin çözüm kümesi $\\mathbb{R}$ ise $a + b$ kaçtır?`,
        ans: p + q - rr,
        wrong: [p + q + rr, p - q - rr, -p - q - rr, p + q],
        positive: false,
        sol: [
          `Her $x$ sağlıyorsa iki tarafta $x$'in katsayıları ve sabit terimler eşit olmalı.`,
          `$a ${pm(p)} = 2a ${pm(-q)}$ ise $a = ${p + q}$`,
          `$-b = ${rr}$ ise $b = ${-rr}$`,
          `$a + b = ${p + q} ${pm(-rr)} = ${p + q - rr}$`,
        ],
      });
    },
    // the unknown in the denominator
    (r, lv) => {
      if (lv === 1) {
        let x0 = 0;
        let b = 0;
        let c = 0;
        let a = 0;
        do {
          x0 = r.int(-8, 10);
          b = r.nz(-6, 6);
          c = r.pick([2, 3, 4, 5, -2, -3]);
          a = c * (x0 - b) - x0;
        } while (x0 === b || a === 0 || Math.abs(a) > 30);
        return numQ({
          text: `$\\frac{${poly([1, a])}}{${poly([1, -b])}} = ${c}$ denkleminin çözümü kaçtır?`,
          ans: x0,
          wrong: [-x0, ...intOr((a + b) / (c - 1)), ...intOr((a + c * b) / (c - 1)), b],
          positive: false,
          sol: [`Payda sıfır olamaz: $x \\neq ${b}$`, `İçler dışlar çarpımı: $${poly([1, a])} = ${c}(${poly([1, -b])}) = ${poly([c, -c * b])}$`, `$${poly([1 - c, 0])} = ${-c * b - a}$, yani $x = ${x0}$`, `$${x0} \\neq ${b}$; çözüm geçerli.`],
        });
      }
      if (lv === 2) {
        let x0 = 0;
        let p = 0;
        let q = 0;
        let a = 0;
        let b = 0;
        do {
          x0 = r.int(-6, 9);
          p = r.int(-6, 6);
          q = r.int(-6, 6);
          const k = r.pick([1, 2, 3]);
          a = k * (x0 - p);
          b = k * (x0 - q);
        } while (p === q || p === 0 || q === 0 || x0 === p || x0 === q || a === b || Math.abs(a) > 20 || Math.abs(b) > 20);
        return numQ({
          text: `$\\frac{${a}}{${poly([1, -p])}} = \\frac{${b}}{${poly([1, -q])}}$ denkleminin çözümü kaçtır?`,
          ans: x0,
          wrong: [-x0, ...intOr((a * p - b * q) / (a - b)), p + q, p],
          positive: false,
          sol: [
            `Paydalar sıfır olamaz: $x \\neq ${p}$ ve $x \\neq ${q}$`,
            `İçler dışlar çarpımı: $${a}(${poly([1, -q])}) = ${b}(${poly([1, -p])})$`,
            `$${poly([a, -a * q])} = ${poly([b, -b * p])}$`,
            `$${poly([a - b, 0])} = ${a * q - b * p}$, yani $x = ${x0}$`,
          ],
        });
      }
      const p = r.int(1, 7);
      const trap = r.bool();
      let k = 2 * p;
      if (!trap) while (k === 2 * p || k === 0) k = r.int(-5, 12);
      const right = trap ? '$\\emptyset$' : `$\\{${k - p}\\}$`;
      return mcq({
        text: `$\\frac{x^2 - ${p * p}}{${poly([1, -p])}} = ${k}$ denkleminin çözüm kümesi hangisidir?`,
        right,
        wrong: others(right, [trap ? `$\\{${k - p}\\}$` : '$\\emptyset$', `$\\{${p}\\}$`, `$\\{${-p}\\}$`, `$\\{${k + p}\\}$`, '$\\mathbb{R}$', `$\\{${k}\\}$`]),
        sol: [
          `Payda sıfır olamaz: $x \\neq ${p}$`,
          `Payı ayır ve sadeleştir: $\\frac{${fac(1, -p)}${fac(1, p)}}{${poly([1, -p])}} = ${poly([1, p])}$`,
          `$${poly([1, p])} = ${k}$, yani $x = ${k - p}$`,
          trap ? `Ama $x = ${p}$ yasaktı. Çözüm yok: $\\emptyset$` : `$${k - p} \\neq ${p}$; çözüm geçerli: ${right}`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Denklem sistemleri
/** a linear expression in two unknowns: lin2(2, -3) = '2x - 3y' */
const lin2 = (a: number, b: number): string => {
  const x = poly([a, 0], 'x');
  if (b === 0) return x;
  const yb = Math.abs(b) === 1 ? 'y' : `${Math.abs(b)}y`;
  return a === 0 ? `${b < 0 ? '-' : ''}${yb}` : `${x} ${b < 0 ? '-' : '+'} ${yb}`;
};

/** Turkish case endings after the letters x, y, z (read "iks", "ye", "ze") */
const ACC = { x: "'i", y: "'yi", z: "'yi" } as const;
const GEN = { x: "'in", y: "'nin", z: "'nin" } as const;

const denklemSistemi: Lesson = {
  id: 'tyt-denklem-sistemi',
  goal: 'İki bilinmeyenli denklem sistemlerini yok etme ve yerine koyma ile çözebilir, çözüm durumunu katsayılardan söyleyebilir, basit üç bilinmeyenli sistemleri çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$2$ kalem ve $1$ silgi $13$ TL. $1$ kalem ve $1$ silgi $8$ TL.\n\nİki alışverişin farkı tam $1$ kalemdir: kalem $5$ TL, silgi $3$ TL. İki bilinmeyeni bulmak için iki bilgi gerekti.`,
      viz: { t: 'table', head: ['Alışveriş', 'Kalem', 'Silgi', 'Tutar'], rows: [['1.', '$2$', '$1$', '$13$ TL'], ['2.', '$1$', '$1$', '$8$ TL'], ['Fark', '$1$', '$0$', '$5$ TL']] },
    },
    {
      k: 'explain',
      text: `Aynı anda sağlanması gereken denklemlere **denklem sistemi** denir. İki bilinmeyenli sistemin çözümü bir sıralı ikilidir: $(x, y)$.\n\nHer denklem düzlemde bir doğrudur. Çözüm, iki doğrunun **kesişim noktası**dır.`,
      viz: {
        t: 'plot',
        x: [-1, 6],
        y: [-2, 6],
        fns: [
          { f: (x) => 5 - x, label: 'x + y = 5' },
          { f: (x) => x - 1, label: 'x − y = 1', tone: 'info' },
        ],
        pts: [{ x: 3, y: 2, label: '(3, 2)', tone: 'acc' }],
      },
      rule: 'İki bilinmeyenli sistemin çözümü, iki doğrunun kesişim noktasıdır.',
    },
    {
      k: 'explain',
      text: `**Yok etme**: denklemleri taraf tarafa topla veya çıkar; bir bilinmeyen kaybolsun. Eşitlere eşit eklenirse eşitlik bozulmaz.\n\n$x + y = 5$ ve $x - y = 1$ topla: $2x = 6$, $x = 3$. Sonra $3 + y = 5$, $y = 2$. Katsayılar uymuyorsa önce bir denklemi bir sayıyla çarp.`,
      rule: 'Yok etme: katsayıları eşitle, denklemleri taraf tarafa topla veya çıkar.',
    },
    {
      k: 'quiz',
      text: `$x + y = 10$ ve $x - y = 4$ ise $x \\cdot y$ kaçtır?`,
      options: ['$24$', '$21$', '$40$', '$14$', '$6$'],
      answer: 1,
      why: `Topla: $2x = 14$, $x = 7$. $y = 10 - 7 = 3$. $x \\cdot y = 21$. $40$ verilen iki sayının çarpımıdır; $14$ ise $2x$'tir.`,
    },
    {
      k: 'example',
      text: `$3x + 2y = 12$ ve $y = x + 1$ sistemini çöz.`,
      lines: [
        `İkinci denklem $y$'yi zaten veriyor. Bu yönteme **yerine koyma** denir.`,
        `$y$ yerine $x + 1$ yaz: $3x + 2(x + 1) = 12$`,
        `Parantezi aç: $3x + 2x + 2 = 12$`,
        `$5x = 10$, yani $x = 2$`,
        `$y = 2 + 1 = 3$. Çözüm: $(2, 3)$`,
        `Kontrol: $3 \\cdot 2 + 2 \\cdot 3 = 12$. Doğru.`,
      ],
    },
    {
      k: 'explain',
      text: `$a_1x + b_1y = c_1$ ve $a_2x + b_2y = c_2$ sisteminde:\n\n- $\\frac{a_1}{a_2} \\neq \\frac{b_1}{b_2}$: doğrular kesişir, **tek çözüm**.\n- $\\frac{a_1}{a_2} = \\frac{b_1}{b_2} \\neq \\frac{c_1}{c_2}$: doğrular paralel, **çözüm yok**.\n- Üç oran eşit: doğrular çakışık, **sonsuz çözüm**.\n\nİlk iki oran eşitse doğruların eğimi aynıdır.`,
      viz: {
        t: 'dyn',
        param: { label: '$m$', min: 1, max: 6, value: 2 },
        view: (m) => ({
          t: 'plot',
          x: [-2, 8],
          y: [-3, 5],
          fns: [
            { f: (x) => (4 - x) / 2, label: 'x + 2y = 4' },
            { f: (x) => (6 - 2 * x) / m, label: '2x + my = 6', tone: 'info' },
          ],
          pts: m === 4 ? [] : [{ x: (12 - 4 * m) / (4 - m), y: 2 / (4 - m), tone: 'acc' }],
        }),
        caption: (m) =>
          m === 4
            ? 'Oranlar: $\\frac{1}{2} = \\frac{2}{4} \\neq \\frac{4}{6}$. Doğrular paralel, çözüm yok.'
            : `$\\frac{1}{2} \\neq \\frac{2}{${m}}$: tek çözüm $\\left(${fr(12 - 4 * m, 4 - m)}, ${fr(2, 4 - m)}\\right)$`,
      },
      rule: 'İlk iki oran farklıysa tek çözüm; ilk iki oran eşit, üçüncüsü farklıysa çözüm yok; üç oran eşitse sonsuz çözüm.',
    },
    {
      k: 'quiz',
      text: `$2x + ay = 5$ ve $4x + 6y = b$ sisteminin sonsuz çözümü varsa $a + b$ kaçtır?`,
      options: ['$13$', '$8$', '$10$', '$3$', '$16$'],
      answer: 0,
      why: `Üç oran eşit olmalı: $\\frac{2}{4} = \\frac{a}{6} = \\frac{5}{b} = \\frac{1}{2}$. $a = 3$, $b = 10$, toplam $13$. $3$ ve $10$ tek başına $a$ ile $b$'dir.`,
    },
    {
      k: 'explain',
      text: `Üç bilinmeyen için genelde üç denklem gerekir. Simetrik sistemlerde kısa yol var: hepsini topla.\n\n$x + y = 7$, $y + z = 9$, $x + z = 8$ topla: $2(x + y + z) = 24$, yani $x + y + z = 12$. Buradan $z = 12 - 7 = 5$, $x = 3$, $y = 4$.`,
      rule: 'Simetrik sistemde denklemleri topla; her bilinmeyen, bu toplamdan öbür ikisinin toplamı çıkarılarak bulunur.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Oranları kurmadan önce iki denklemi aynı biçime getir: $ax + by = c$. $2x = 5 - 3y$ denklemini $2x + 3y = 5$ diye yaz.\n\nOranları da sırayla kur: $x$'in katsayısını $x$'inkine, $y$'ninkini $y$'ninkine böl. Sırayı karıştırırsan sonuç değişir.`,
    },
    {
      k: 'input',
      text: `$x + y = 11$, $y + z = 15$ ve $x + z = 14$ ise $y$ kaçtır?`,
      answer: 6,
      hints: ['Üç denklemi taraf tarafa topla.', '$2(x + y + z) = 40$, yani $x + y + z = 20$. Hangi denklemde $y$ yok?'],
      solution: `$x + y + z = 20$ ve $x + z = 14$. $y = 20 - 14 = 6$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 200 – MS 100 arası',
      who: 'Çin',
      text: `Çin'de yazılan "Dokuz Bölümde Matematik Sanatı" kitabı, birden çok bilinmeyenli denklemleri çözer. Katsayıları bir tabloya dizer ve bilinmeyenleri tek tek yok eder.\n\nBugünkü yok etme yöntemi aynı fikre dayanır.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Market fişi problemi: iki farklı alışverişin tutarı bilinirse ürünlerin tek tek fiyatı bulunur.\n\nTelefonundaki konum alıcısı, uydulara olan uzaklıklardan kurulan bir denklem sistemini çözer. Elektrik devrelerinde kollardaki akımlar da denklem sistemiyle hesaplanır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Yok etme: katsayıları eşitle, taraf tarafa topla veya çıkar.\n- Yerine koyma: bir bilinmeyeni yalnız bırak, öbür denkleme yaz.\n- Oranlar: ilk ikisi farklıysa tek çözüm; ilk ikisi eşit, üçüncüsü farklıysa çözüm yok; üçü eşitse sonsuz çözüm.\n\nKarıştırma: paralel doğru çözümsüzdür, çakışık doğru sonsuz çözümlüdür.`,
    },
  ],
  gens: [
    // solve a system
    (r, lv) => {
      if (lv === 1) {
        const y0 = r.int(1, 12);
        const x0 = y0 + r.int(1, 10);
        const s = x0 + y0;
        const d = x0 - y0;
        const ask = r.pick(['x', 'y', 'xy'] as const);
        const ans = ask === 'x' ? x0 : ask === 'y' ? y0 : x0 * y0;
        return numQ({
          text: `$x + y = ${s}$ ve $x - y = ${d}$ ise $${ask === 'xy' ? 'x \\cdot y' : ask}$ kaçtır?`,
          ans,
          wrong: ask === 'xy' ? [s * d, s + d, x0 + y0] : [ask === 'x' ? y0 : x0, s + d, s - d],
          sol: [`Taraf tarafa topla: $2x = ${s + d}$, yani $x = ${x0}$`, `$y = ${s} - ${x0} = ${y0}$`, `İstenen: $${ans}$`],
        });
      }
      if (lv === 2) {
        let a1 = 0;
        let b1 = 0;
        let a2 = 0;
        let b2 = 0;
        do {
          a1 = r.nz(-5, 5);
          b1 = r.nz(-5, 5);
          a2 = r.nz(-5, 5);
          b2 = r.nz(-5, 5);
        } while (a1 * b2 - a2 * b1 === 0 || Math.abs(a1) === Math.abs(a2));
        const x0 = r.int(-6, 8);
        const y0 = r.int(-6, 8);
        const c1 = a1 * x0 + b1 * y0;
        const c2 = a2 * x0 + b2 * y0;
        const ans = x0 + y0;
        return numQ({
          text: `$${lin2(a1, b1)} = ${c1}$ ve $${lin2(a2, b2)} = ${c2}$ ise $x + y$ kaçtır?`,
          ans,
          wrong: [x0 - y0, x0, y0, -ans],
          positive: false,
          sol: [
            `$x$'i yok et: birinci denklemi $${par(a2)}$, ikinciyi $${par(a1)}$ ile çarp.`,
            `$${lin2(a1 * a2, b1 * a2)} = ${c1 * a2}$ ve $${lin2(a1 * a2, b2 * a1)} = ${c2 * a1}$`,
            `Taraf tarafa çıkar: $${poly([b1 * a2 - b2 * a1, 0], 'y')} = ${c1 * a2 - c2 * a1}$, yani $y = ${y0}$`,
            `Birinci denklemde yerine koy: $x = ${x0}$`,
            `$x + y = ${ans}$`,
          ],
        });
      }
      const [n1, n2] = r.pick([
        ['çay', 'tost'],
        ['kalem', 'defter'],
        ['simit', 'ayran'],
        ['elma', 'portakal'],
      ] as const);
      let a1 = 0;
      let b1 = 0;
      let a2 = 0;
      let b2 = 0;
      do {
        a1 = r.int(1, 4);
        b1 = r.int(1, 4);
        a2 = r.int(1, 4);
        b2 = r.int(1, 4);
      } while (a1 * b2 - a2 * b1 === 0);
      const u = 5 * r.int(2, 8);
      const v = 5 * r.int(4, 16);
      const P = a1 * u + b1 * v;
      const Q = a2 * u + b2 * v;
      const det = a1 * b2 - a2 * b1;
      return numQ({
        text: `$${a1}$ ${n1} ve $${b1}$ ${n2} $${P}$ TL; $${a2}$ ${n1} ve $${b2}$ ${n2} $${Q}$ TL tutuyor. $1$ ${n1} ile $1$ ${n2} birlikte kaç TL'dir?`,
        ans: u + v,
        wrong: [u, v, Math.abs(P - Q), v - u],
        unit: 'TL',
        sol: [
          `${n1[0].toLocaleUpperCase('tr') + n1.slice(1)} $x$, ${n2} $y$ TL olsun: $${lin2(a1, b1)} = ${P}$ ve $${lin2(a2, b2)} = ${Q}$`,
          `$y$'yi yok et: birinciyi $${b2}$, ikinciyi $${b1}$ ile çarpıp çıkar: $${poly([det, 0])} = ${P * b2 - Q * b1}$`,
          `$x = ${u}$. Yerine koy: $y = ${v}$`,
          `$x + y = ${u + v}$ TL`,
        ],
      });
    },
    // the number of solutions from the coefficients
    (r, lv) => {
      if (lv === 1) {
        const a0 = r.nz(-5, 5);
        const B1 = r.int(1, 5);
        const k = r.int(2, 4);
        const C1 = r.nz(-9, 9);
        let C2 = r.nz(-20, 20);
        while (C2 === k * C1) C2 = r.nz(-20, 20);
        return numQ({
          text: `$ax + ${lin2(0, B1)} = ${C1}$ ve $${lin2(k * a0, k * B1)} = ${C2}$ sisteminin çözümü yoksa $a$ kaçtır?`,
          ans: a0,
          wrong: [-a0, k * a0, a0 + k, k],
          positive: false,
          sol: [
            `Çözüm yoksa doğrular paraleldir: $\\frac{a}{${k * a0}} = \\frac{${B1}}{${k * B1}} \\neq \\frac{${C1}}{${C2}}$`,
            `$\\frac{${B1}}{${k * B1}} = \\frac{1}{${k}}$, yani $a = \\frac{${k * a0}}{${k}} = ${a0}$`,
            `Üçüncü oran $\\frac{${C1}}{${C2}} \\neq \\frac{1}{${k}}$; koşul sağlanıyor.`,
          ],
        });
      }
      if (lv === 2) {
        const A1 = r.int(1, 5);
        const a0 = r.nz(-6, 6);
        const k = r.int(2, 4);
        const C1 = r.nz(-9, 9);
        return numQ({
          text: `$${lin2(A1, 0)} + ay = ${C1}$ ve $${lin2(k * A1, k * a0)} = b$ sisteminin sonsuz çözümü varsa $a + b$ kaçtır?`,
          ans: a0 + k * C1,
          wrong: [a0 + C1, k * a0 + C1, k * (a0 + C1), a0 - k * C1],
          positive: false,
          sol: [
            `Sonsuz çözüm için üç oran eşit olmalı: $\\frac{${A1}}{${k * A1}} = \\frac{a}{${k * a0}} = \\frac{${C1}}{b}$`,
            `Oran $\\frac{1}{${k}}$: $a = \\frac{${k * a0}}{${k}} = ${a0}$ ve $b = ${k} \\cdot ${par(C1)} = ${k * C1}$`,
            `$a + b = ${a0 + k * C1}$`,
          ],
        });
      }
      let k = 0;
      let A = 0;
      let s = 0;
      let c = 0;
      do {
        [k, A, s] = r.pick([
          [3, 12, 6],
          [2, 8, 4],
          [4, 9, 6],
          [1, 9, 3],
          [2, 18, 6],
          [3, 3, 3],
          [4, 4, 4],
          [1, 16, 4],
          [2, 2, 2],
          [1, 4, 2],
          [9, 1, 3],
          [8, 2, 4],
        ]);
        c = r.int(1, 9);
      } while ((c * A) % s !== 0);
      const D = (c * A) / s;
      const none = r.bool();
      const ans = none ? -s : s;
      return numQ({
        text: `$mx + ${lin2(0, k)} = ${c}$ ve $${lin2(A, 0)} + my = ${D}$ sisteminin ${none ? 'çözümü yoksa' : 'sonsuz çözümü varsa'} $m$ kaçtır?`,
        ans,
        wrong: [-ans, s * s, k, 0],
        positive: false,
        sol: [
          `İlk iki oran eşit olmalı: $\\frac{m}{${A}} = \\frac{${k}}{m}$, yani $m^2 = ${k * A}$ ve $m = \\pm ${s}$`,
          `$m = ${s}$: oran $${fr(s, A)}$ ve $\\frac{${c}}{${D}} = ${fr(c, D)}$. Üçü eşit: sonsuz çözüm.`,
          `$m = ${-s}$: oran $${fr(-s, A)}$, ama $\\frac{${c}}{${D}} = ${fr(c, D)}$. Doğrular paralel: çözüm yok.`,
          `Yanıt: $m = ${ans}$`,
        ],
      });
    },
    // three unknowns
    (r, lv) => {
      const x = r.int(1, 12);
      const y = r.int(1, 12);
      const z = r.int(1, 12);
      if (lv < 3) {
        const a = x + y;
        const b = y + z;
        const c = x + z;
        const S = x + y + z;
        const ask = lv === 1 ? 'S' : r.pick(['x', 'y', 'z'] as const);
        const ans = ask === 'S' ? S : ask === 'x' ? x : ask === 'y' ? y : z;
        return numQ({
          text: `$x + y = ${a}$, $y + z = ${b}$ ve $x + z = ${c}$ ise $${ask === 'S' ? 'x + y + z' : ask}$ kaçtır?`,
          ans,
          wrong: ask === 'S' ? [2 * S, ...intOr(S / 3 + 1), S - 1, a + b] : [S, S - ans, ask === 'x' ? y : x, ask === 'z' ? y : z],
          sol: [
            `Üç denklemi taraf tarafa topla: $2x + 2y + 2z = ${2 * S}$`,
            `$x + y + z = ${S}$`,
            ...(ask === 'S' ? [] : [`$${ask}$${ACC[ask]} içermeyen denklemi çıkar: $${ask} = ${S} - ${ask === 'x' ? b : ask === 'y' ? c : a} = ${ans}$`]),
          ],
        });
      }
      const p = 2 * x + y + z;
      const q = x + 2 * y + z;
      const s = x + y + 2 * z;
      const S = x + y + z;
      const ask = r.pick(['x', 'y', 'z'] as const);
      const ans = ask === 'x' ? x : ask === 'y' ? y : z;
      const own = ask === 'x' ? p : ask === 'y' ? q : s;
      return numQ({
        text: `$2x + y + z = ${p}$, $x + 2y + z = ${q}$ ve $x + y + 2z = ${s}$ ise $${ask}$ kaçtır?`,
        ans,
        wrong: [S, ...intOr((p + q + s) / 3), own - S + 1, ask === 'x' ? y : x],
        sol: [
          `Üç denklemi topla: $4x + 4y + 4z = ${p + q + s}$`,
          `$x + y + z = ${S}$`,
          `$${ask}$${GEN[ask]} katsayısı $2$ olan denklemden bu toplamı çıkar: $${ask} = ${own} - ${S} = ${ans}$`,
        ],
      });
    },
  ],
};

export default [ozdeslikler, carpanAyirma, rasyonelIfade, oranOranti, denklem, denklemSistemi] satisfies Lesson[];
