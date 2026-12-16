// Ortaokul · Üslü ve kareköklü ifadeler
import type { Cell, Lesson, Tone } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { tex } from '../../core/num';

/** a^e as [numerator, denominator] (negative e gives a fraction) */
const pw = (a: number, e: number): [number, number] => (e >= 0 ? [a ** e, 1] : [1, a ** -e]);

/** the integer a times 10^e as a plain decimal in LaTeX: dec(32, -4) = 0{,}0032 */
function dec(a: number, e: number): string {
  if (e >= 0) {
    const s = String(a) + '0'.repeat(e);
    return s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : s;
  }
  const s = String(a).padStart(-e + 1, '0');
  const k = s.length + e;
  return `${s.slice(0, k)}{,}${s.slice(k)}`;
}

/** the integer a times 10^e in scientific notation: mantissa digits (no trailing zeros), mantissa text, exponent */
function sci(a: number, e: number) {
  const full = String(a);
  const d = full.replace(/0+$/, '') || '0';
  const n = e + full.length - 1;
  const m = d.length > 1 ? `${d[0]}{,}${d.slice(1)}` : d;
  return { d, m, n, tex: `${m} \\cdot 10^{${n}}` };
}

/** small raised digits for drawing labels: sup(-3) = ⁻³ */
const sup = (n: number) => [...String(n)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)] ?? '⁻').join('');

/** k equal factors as coloured table cells: the expanded power */
const factors = (b: number, k: number, tone: Tone): Cell[] => Array.from({ length: k }, () => ({ s: `$${b}$`, tone }));

// ---------------------------------------------------------------- Üs kuralları
const usKurallari: Lesson = {
  id: 'ort-us-kurallari',
  goal: 'Üslü ifadelerde çarpma, bölme, üssün üssü ve çarpımın üssü kurallarını kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir bakteri her saat ikiye bölünüyor. İlk 3 saatte sayısı $2^3$ kat, sonraki 4 saatte $2^4$ kat artıyor. Toplam artış $2^3 \\cdot 2^4$ kat olur.\n\nBu çarpımı her seferinde açarak hesaplamak uzun sürer. Üs kuralları işi kısaltır.',
      viz: {
        t: 'dyn',
        param: { label: 'Geçen saat', min: 0, max: 7, value: 7 },
        view: (v) => ({
          t: 'chart',
          kind: 'bar',
          yMax: 128,
          data: Array.from({ length: v + 1 }, (_, h) => ({ label: `${h}`, value: 2 ** h, tone: (h === 0 ? 'dim' : h <= 3 ? 'acc' : 'info') as Tone })),
        }),
        caption: (v) =>
          v === 0
            ? 'Başlangıçta $1$ bakteri var.'
            : v <= 3
              ? `${v} saatte sayı $2^{${v}} = ${2 ** v}$ katına çıktı.`
              : `İlk 3 saatte $2^3$, sonraki ${v - 3} saatte $2^{${v - 3}}$ kat: toplam $2^3 \\cdot 2^{${v - 3}} = ${2 ** v}$ kat.`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Çarpımı açarak yaz:\n\n$$2^3 \\cdot 2^2 = (2 \\cdot 2 \\cdot 2) \\cdot (2 \\cdot 2) = 2^5$$\n\nToplam $3 + 2 = 5$ tane $2$ çarpıldı. Taban aynıysa üsler toplanır. Sürgüyü oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'İkinci üs', min: 1, max: 6, value: 2 },
        view: (v) => ({ t: 'table', head: Array.from({ length: 3 + v }, (_, i) => String(i + 1)), rows: [[...factors(2, 3, 'acc'), ...factors(2, v, 'info')]] }),
        caption: (v) => `$2^3 \\cdot 2^{${v}}$: $3 + ${v} = ${3 + v}$ tane $2$ çarpılır. $8 \\cdot ${tex(2 ** v)} = ${tex(8 * 2 ** v)} = 2^{${3 + v}}$`,
        play: true,
      },
      rule: '$a^m \\cdot a^n = a^{m+n}$ (tabanlar aynı olmalı).',
    },
    {
      k: 'quiz',
      text: '$3^2 \\cdot 3^4$ ifadesi hangisine eşittir?',
      options: ['$3^8$', '$9^6$', '$3^6$', '$3^{12}$'],
      answer: 2,
      why: 'Taban aynı, üsler toplanır: $2 + 4 = 6$. Sonuç $3^6$. $3^8$ üsleri çarpmaktan, $9^6$ tabanları çarpmaktan gelir.',
    },
    {
      k: 'explain',
      text: 'Bölmede aynı çarpanlar sadeleşir:\n\n$$\\frac{5^6}{5^2} = \\frac{5 \\cdot 5 \\cdot 5 \\cdot 5 \\cdot 5 \\cdot 5}{5 \\cdot 5} = 5^4$$\n\nPaydadaki iki $5$, paydaki iki $5$ ile gider. Üsler çıkarılır: $6 - 2 = 4$. Şimdilik üst, alttan büyük olsun.',
      viz: {
        t: 'table',
        rows: [
          ['Pay', { s: '$\\cancel{5}$', tone: 'err' }, { s: '$\\cancel{5}$', tone: 'err' }, ...factors(5, 4, 'acc')],
          ['Payda', { s: '$\\cancel{5}$', tone: 'err' }, { s: '$\\cancel{5}$', tone: 'err' }, '', '', '', ''],
          ['Kalan', '', '', ...factors(5, 4, 'ok')],
        ],
      },
      rule: 'Taban aynı ve $m > n$ iken $\\frac{a^m}{a^n} = a^{m-n}$.',
    },
    {
      k: 'example',
      text: 'Sadeleştir: $\\dfrac{2^3 \\cdot 2^5}{2^4}$',
      viz: { t: 'dots', groups: [3, 5], perRow: 5, strike: 4, labels: ['2³', '2⁵'], tones: ['acc', 'info'] },
      lines: ['Paydaki çarpımda taban aynı. Üsleri topla: $2^3 \\cdot 2^5 = 2^{3+5} = 2^8$', 'İfade şu hâle geldi: $\\dfrac{2^8}{2^4}$', 'Bölmede üsleri çıkar: $2^{8-4} = 2^4$', '$2^4 = 16$'],
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1614',
      who: 'John Napier',
      text: 'Napier, çarpmayı toplamaya çeviren logaritma tablolarını yayımladı. Fikir, ilk kurala benzer: üsleri toplamak, sayıları çarpmak demektir. Tabloda $4 \\cdot 8 = 32$ çarpımı, üstte $2 + 3 = 5$ toplamıdır.\n\nGök bilimcilerin aylar süren çarpma ve bölmeleri günlere indi.',
      viz: {
        t: 'table',
        rows: [
          ['$n$', '$1$', { s: '$2$', tone: 'info' }, { s: '$3$', tone: 'info' }, '$4$', { s: '$5$', tone: 'ok' }, '$6$'],
          ['$2^n$', '$2$', { s: '$4$', tone: 'info' }, { s: '$8$', tone: 'info' }, '$16$', { s: '$32$', tone: 'ok' }, '$64$'],
        ],
      },
    },
    {
      k: 'explain',
      text: '$(2^3)^2$, $2^3$ sayısının iki kez çarpılması demektir:\n\n$$(2^3)^2 = 2^3 \\cdot 2^3 = 2^{3+3} = 2^6$$\n\n$3 + 3 = 3 \\cdot 2$ olduğu için üsler çarpılır.',
      viz: {
        t: 'dyn',
        param: { label: 'Dış üs', min: 1, max: 4, value: 2 },
        view: (v) => ({ t: 'table', rows: Array.from({ length: v }, (_, i) => ['$2^3$', ...factors(2, 3, i % 2 ? 'info' : 'acc')]) }),
        caption: (v) => `$(2^3)^{${v}}$: ${v} satır, her satırda $3$ tane $2$. Toplam $3 \\cdot ${v} = ${3 * v}$ tane: $2^{${3 * v}}$.`,
      },
      rule: '$(a^m)^n = a^{m \\cdot n}$',
    },
    {
      k: 'quiz',
      text: '$(2^2)^3$ ifadesi hangisine eşittir?',
      options: ['$2^5$', '$2^6$', '$2^8$', '$6^2$'],
      answer: 1,
      why: 'Üssün üssünde üsler çarpılır: $2 \\cdot 3 = 6$, yani $2^6$. $2^5$ üsleri toplamaktan, $6^2$ tabanı üsle çarpmaktan gelir.',
    },
    {
      k: 'explain',
      text: '$(2 \\cdot 3)^2$ ifadesini aç:\n\n$$(2 \\cdot 3)^2 = (2 \\cdot 3)(2 \\cdot 3) = 2 \\cdot 2 \\cdot 3 \\cdot 3 = 2^2 \\cdot 3^2$$\n\nKontrol: $6^2 = 36$ ve $4 \\cdot 9 = 36$. Üs, çarpımdaki her çarpana dağılır. Tahtada $6 \\cdot 6$ kare, $2^2 = 4$ parçaya ayrılır; her parça $3^2 = 9$ kare.',
      viz: {
        t: 'grid',
        w: 6,
        h: 6,
        rects: [
          { x: 0, y: 0, w: 3, h: 3, tone: 'acc', label: '9' },
          { x: 3, y: 0, w: 3, h: 3, tone: 'info', label: '9' },
          { x: 0, y: 3, w: 3, h: 3, tone: 'info', label: '9' },
          { x: 3, y: 3, w: 3, h: 3, tone: 'acc', label: '9' },
        ],
      },
      rule: '$(a \\cdot b)^n = a^n \\cdot b^n$',
    },
    {
      k: 'input',
      text: '$\\dfrac{3^5 \\cdot 3^3}{3^6}$ kaçtır?',
      answer: 9,
      hints: ['Önce paydaki çarpımda üsleri topla.', 'Pay $3^8$ olur. Sonra üsleri çıkar.'],
      solution: 'Pay: $3^5 \\cdot 3^3 = 3^{8}$. Bölme: $3^{8-6} = 3^2 = 9$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Çarparken **taban değişmez**, üsler toplanır: $2^3 \\cdot 2^2 = 2^5$, $4^5$ değil.\n\nToplamada kural yoktur: $2^3 + 2^2 = 8 + 4 = 12$. Bu, $2^5 = 32$ değildir.\n\nTabanlar farklıysa ($2^3 \\cdot 3^2$) üsler toplanmaz.',
      viz: {
        t: 'chart',
        kind: 'bar',
        data: [
          { label: '2³ · 2²', value: 32, tone: 'ok' },
          { label: '2⁵', value: 32, tone: 'ok' },
          { label: '2³ + 2²', value: 12, tone: 'err' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bilgisayar belleği $2$\'nin kuvvetleriyle ölçülür. $1$ kilobayt $2^{10}$ bayttır. Bellek hesabında $1$ megabayt, $1$ kilobaytın $2^{10}$ katı sayılır: $2^{10} \\cdot 2^{10} = 2^{20}$ bayt.\n\nBakteri sayısı da böyle büyür: her yeni saat üssü bir artırır.',
      viz: {
        t: 'table',
        head: ['Birim', 'Kuvvet', 'Bayt'],
        rows: [
          ['1 KB', '$2^{10}$', '$1024$'],
          ['1 MB', '$2^{10} \\cdot 2^{10} = 2^{20}$', '$1\\,048\\,576$'],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Taban aynıysa çarparken üsler toplanır, bölerken çıkarılır.\n- Üssün üssünde üsler çarpılır.\n- Çarpımın üssü, her çarpanın üssüdür.\n\nKarıştırma: $2^3 \\cdot 2^2 = 2^5$ ile $(2^3)^2 = 2^6$.',
      viz: {
        t: 'table',
        head: ['Kural', 'Örnek'],
        rows: [
          ['Çarpma', '$2^3 \\cdot 2^2 = 2^5$'],
          ['Bölme', '$5^6 \\div 5^2 = 5^4$'],
          ['Üssün üssü', '$(2^3)^2 = 2^6$'],
          ['Çarpımın üssü', '$(2 \\cdot 3)^2 = 2^2 \\cdot 3^2$'],
        ],
      },
    },
  ],
  gens: [
    // find the exponent
    (r, lv) => {
      const a = r.pick([2, 3, 5, 7]);
      if (lv === 1) {
        const m = r.int(2, 8);
        const n = r.int(2, 8);
        return numQ({
          text: `$${a}^{${m}} \\cdot ${a}^{${n}} = ${a}^{x}$ ise $x$ kaçtır?`,
          ans: m + n,
          wrong: [m * n, Math.abs(m - n), m + n + 1],
          sol: ['Taban aynı. Çarpmada üsler toplanır.', `$x = ${m} + ${n} = ${m + n}$`],
        });
      }
      if (lv === 2) {
        const m = r.int(4, 9);
        const n = r.int(3, 8);
        const k = r.int(2, m + n - 2);
        const x = m + n - k;
        return numQ({
          text: `$\\dfrac{${a}^{${m}} \\cdot ${a}^{${n}}}{${a}^{${k}}} = ${a}^{x}$ ise $x$ kaçtır?`,
          ans: x,
          wrong: [m + n + k, m * n - k, m + n, m - n + k],
          sol: [`Paydaki çarpımda üsleri topla: $${a}^{${m}+${n}} = ${a}^{${m + n}}$`, `Bölmede üsleri çıkar: $${m + n} - ${k} = ${x}$`, `$x = ${x}$`],
        });
      }
      const m = r.int(2, 5);
      const n = r.int(2, 4);
      const p = r.int(2, 6);
      const q = r.int(2, m * n + p - 1);
      const x = m * n + p - q;
      return numQ({
        text: `$\\dfrac{(${a}^{${m}})^{${n}} \\cdot ${a}^{${p}}}{${a}^{${q}}} = ${a}^{x}$ ise $x$ kaçtır?`,
        ans: x,
        wrong: [m + n + p - q, m * n + p + q, m * (n + p - q), m * n - p + q],
        sol: [`Üssün üssünde çarp: $(${a}^{${m}})^{${n}} = ${a}^{${m * n}}$`, `Çarpmada topla: $${m * n} + ${p} = ${m * n + p}$`, `Bölmede çıkar: $${m * n + p} - ${q} = ${x}$`],
      });
    },
    // the value of a power expression
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([2, 3, 5]);
        const m = r.int(1, 3);
        const n = r.int(1, 3);
        return numQ({
          text: `$${a}^{${m}} \\cdot ${a}^{${n}}$ işleminin sonucu kaçtır?`,
          ans: a ** (m + n),
          wrong: [a ** (m * n), a ** m + a ** n, a ** (m + n - 1)],
          sol: [`Taban aynı, üsleri topla: $${a}^{${m}+${n}} = ${a}^{${m + n}}$`, `$${a}^{${m + n}} = ${tex(a ** (m + n))}$`],
        });
      }
      if (lv === 2) {
        const a = r.pick([2, 3]);
        const m = r.int(2, 4);
        const n = r.int(2, 4);
        const k = r.int(2, m + n - 1);
        const x = m + n - k;
        return numQ({
          text: `$\\dfrac{${a}^{${m}} \\cdot ${a}^{${n}}}{${a}^{${k}}}$ işleminin sonucu kaçtır?`,
          ans: a ** x,
          wrong: [a ** (x + 1), a ** (x - 1), a ** (m + n) - a ** k, a ** (m + n) / k].filter(Number.isInteger),
          sol: [`Pay: $${a}^{${m}} \\cdot ${a}^{${n}} = ${a}^{${m + n}}$`, `Bölme: $${a}^{${m + n}-${k}} = ${a}^{${x}}$`, `$${a}^{${x}} = ${tex(a ** x)}$`],
        });
      }
      const a = r.pick([2, 3]);
      const m = r.int(2, 3);
      const n = r.int(2, 3);
      const k = r.int(2, m * n - 1);
      const x = m * n - k;
      return numQ({
        text: `$\\dfrac{(${a}^{${m}})^{${n}}}{${a}^{${k}}}$ işleminin sonucu kaçtır?`,
        ans: a ** x,
        wrong: [a ** (m + n - k), a ** (m * n + k), a ** (x + 1), a ** (x - 1)].filter(Number.isInteger),
        sol: [`Üssün üssünde çarp: $(${a}^{${m}})^{${n}} = ${a}^{${m * n}}$`, `Bölmede çıkar: $${a}^{${m * n}-${k}} = ${a}^{${x}}$`, `$${a}^{${x}} = ${tex(a ** x)}$`],
      });
    },
    // power of a product
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 4);
        const b = r.pick([5, 6, 7]);
        const n = r.int(2, 3);
        return numQ({
          text: `$(${a} \\cdot ${b})^{${n}}$ işleminin sonucu kaçtır?`,
          ans: (a * b) ** n,
          wrong: [a * b ** n, a ** n + b ** n, a * b * n],
          sol: [`Önce parantezi hesapla: $${a} \\cdot ${b} = ${a * b}$`, `$${a * b}^{${n}} = ${tex((a * b) ** n)}$`],
        });
      }
      const [a, b] = r.pick([
        [2, 3],
        [2, 5],
        [3, 5],
      ]);
      const k = r.int(2, 4);
      const l = r.int(2, 4);
      const n = r.int(2, 4);
      if (lv === 2) {
        return numQ({
          text: `$(${a}^{${k}} \\cdot ${b}^{${l}})^{${n}} = ${a}^{p} \\cdot ${b}^{q}$ ise $p + q$ kaçtır?`,
          ans: n * (k + l),
          wrong: [k + l + n, k * n + l, k + l * n, k * l * n],
          sol: [`Üs her çarpana dağılır: $${a}^{${k} \\cdot ${n}} \\cdot ${b}^{${l} \\cdot ${n}}$`, `$p = ${k * n}$, $q = ${l * n}$`, `$p + q = ${n * (k + l)}$`],
        });
      }
      const c = r.int(2, 5);
      return numQ({
        text: `$(${a}^{${k}} \\cdot ${b}^{${l}})^{${n}} \\cdot ${a}^{${c}} = ${a}^{p} \\cdot ${b}^{q}$ ise $p + q$ kaçtır?`,
        ans: n * (k + l) + c,
        wrong: [n * (k + l), k * n + l + c, k + l + n + c, n * (k + l) * c],
        sol: [`Parantezde üs dağılır: $${a}^{${k * n}} \\cdot ${b}^{${l * n}}$`, `$${a}$ tabanlı çarpanlar birleşir: $${k * n} + ${c} = ${k * n + c}$`, `$p = ${k * n + c}$, $q = ${l * n}$, $p + q = ${n * (k + l) + c}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sıfırıncı kuvvet ve negatif üs
const negatifUs: Lesson = {
  id: 'ort-negatif-us',
  goal: 'Sıfırıncı kuvveti ve negatif üssü yorumlayabilir, 10\'un negatif kuvvetleriyle ondalık sayıyı çözümleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Her saat ikiye katlanan bakterilerin sayısı şimdi 8 olsun. Bir saat önce 4, ondan önce 2 idi.\n\nGeriye gitmeye devam edersek sayı kaç olur? Üs de geriye giderse sıfıra, sonra negatife iner. Bunun anlamını bulalım.',
      viz: { t: 'numline', min: 0, max: 8, step: 1, labelEvery: 1, jumps: [{ from: 8, to: 4, label: '÷2' }, { from: 4, to: 2, label: '÷2' }] },
    },
    {
      k: 'explain',
      text: 'Üs bir azalınca sonuç yarıya iner. Örüntüyü sürdür:\n\n$2^3 = 8$, $2^2 = 4$, $2^1 = 2$. Sıradaki $2^0$ için $2 \\div 2 = 1$.\n\nHer sayının (sıfır hariç) sıfırıncı kuvveti $1$\'dir.',
      viz: {
        t: 'table',
        head: ['Kuvvet', 'Değer'],
        rows: [
          ['$2^3$', '$8$'],
          ['$2^2$', '$4$'],
          ['$2^1$', '$2$'],
          ['$2^0$', '$1$'],
        ],
      },
      rule: '$a^0 = 1$ ($a \\neq 0$).',
    },
    {
      k: 'quiz',
      text: '$5^0 + 3^0$ kaçtır?',
      viz: {
        t: 'table',
        head: ['Kuvvet', 'Değer'],
        rows: [
          ['$5^2$', '$25$'],
          ['$5^1$', '$5$'],
          ['$5^0$', { s: '?', tone: 'warn' }],
        ],
      },
      options: ['$0$', '$1$', '$2$', '$8$'],
      answer: 2,
      why: '$5^0 = 1$ ve $3^0 = 1$. Toplam $1 + 1 = 2$. $8$ yanıtı tabanları toplamaktan gelir.',
    },
    {
      k: 'explain',
      text: 'Örüntü $2^0 = 1$\'de durmaz. Yarıya bölmeye devam et. Oynat: şerit her adımda yarıya iner.\n\n$2^{-1} = \\frac{1}{2}$, $2^{-2} = \\frac{1}{4}$, $2^{-3} = \\frac{1}{8}$. Negatif üs, sonucu negatif yapmaz; tersini alır.',
      viz: {
        t: 'dyn',
        param: { label: 'Üs $-n$ için $n$', min: 0, max: 4, value: 2 },
        view: (v) => ({
          t: 'frac',
          items: Array.from({ length: v + 1 }, (_, i) => ({ n: 1, d: 2 ** i, label: i === 0 ? '2⁰ = 1' : `2${sup(-i)} = 1/${2 ** i}`, tone: (i === v ? 'acc' : 'info') as Tone })),
        }),
        caption: (v) => (v === 0 ? '$2^0 = 1$: bütün şerit.' : `$2^{-${v}} = \\frac{1}{2^{${v}}} = \\frac{1}{${2 ** v}}$: boyalı parça her adımda yarıya iner.`),
        play: true,
      },
      rule: '$a^{-n} = \\dfrac{1}{a^n}$ ($a \\neq 0$).',
    },
    {
      k: 'quiz',
      text: '$3^{-2}$ hangisine eşittir?',
      viz: {
        t: 'table',
        head: ['Kuvvet', 'Değer'],
        rows: [
          ['$3^1$', '$3$'],
          ['$3^0$', '$1$'],
          ['$3^{-1}$', '$\\frac{1}{3}$'],
          ['$3^{-2}$', { s: '?', tone: 'warn' }],
        ],
      },
      options: ['$-9$', '$-6$', '$\\frac{1}{9}$', '$\\frac{1}{6}$'],
      answer: 2,
      why: '$3^{-2} = \\frac{1}{3^2} = \\frac{1}{9}$. Negatif üs sonucu negatif yapmaz. $\\frac{1}{6}$ yanıtı $3 \\cdot 2$ hatasından gelir.',
    },
    {
      k: 'example',
      text: '$\\left(\\dfrac{2}{3}\\right)^{-2}$ kaçtır?',
      viz: { t: 'grid', w: 3, h: 3, rects: [{ x: 0, y: 0, w: 2, h: 2, tone: 'acc', label: '4/9' }], note: 'tersi: 9/4' },
      lines: ['Negatif üs, tersini alır: $\\left(\\frac{2}{3}\\right)^{-2} = \\dfrac{1}{\\left(\\frac{2}{3}\\right)^2}$', 'Kesrin karesi: $\\left(\\frac{2}{3}\\right)^2 = \\frac{4}{9}$', '$\\dfrac{1}{\\frac{4}{9}} = \\frac{9}{4}$', 'Kısa yol: kesri ters çevir, üssü pozitif yap: $\\left(\\frac{3}{2}\\right)^2 = \\frac{9}{4}$'],
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '17. yüzyıl',
      who: 'John Wallis, Isaac Newton',
      text: 'Üs yazımını Descartes yerleştirdi. Onun üsleri yalnız pozitif tam sayıydı.\n\n17. yüzyılda Wallis ve Newton $x^{-1}$ ve $x^{1/2}$ gibi yazılışları kullandı. Böylece üs kuralları her tam sayı üssü için tek düzende çalıştı.',
    },
    {
      k: 'explain',
      text: '$10$\'un negatif kuvvetleri ondalık sayı verir. $10^{-n}$, virgülden sonra $n$. basamakta $1$ yazar.\n\n$10^{-1} = \\frac{1}{10} = 0{,}1$. Onda bir, yüzde bir, binde bir basamakları bunlardır.',
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 1, max: 5, value: 3 },
        view: (v) => ({
          t: 'table',
          head: ['Birler', '0,1', '0,01', '0,001', '0,0001', '0,00001'],
          rows: [Array.from({ length: 6 }, (_, i): Cell => (i === v ? { s: '$1$', tone: 'acc' } : i < v ? '$0$' : ''))],
        }),
        caption: (v) => `$10^{-${v}} = \\frac{1}{${tex(10 ** v)}} = ${dec(1, -v)}$`,
        play: true,
      },
      rule: '$10^{-n}$ ondalık yazılışta virgülden sonra $n$. basamağa $1$ yazar: $10^{-3} = 0{,}001$.',
    },
    {
      k: 'example',
      text: '$4{,}306$ sayısını $10$\'un kuvvetleriyle çözümle.',
      viz: {
        t: 'table',
        head: ['Birler', 'Onda bir', 'Yüzde bir', 'Binde bir'],
        rows: [
          [{ s: '$4$', tone: 'acc' }, { s: '$3$', tone: 'info' }, '$0$', { s: '$6$', tone: 'vio' }],
          ['$10^0$', '$10^{-1}$', '$10^{-2}$', '$10^{-3}$'],
        ],
      },
      lines: ['Birler basamağı: $4 \\cdot 10^0$', 'Onda birler basamağı: $3 \\cdot 10^{-1}$', 'Yüzde birler basamağı: $0 \\cdot 10^{-2}$', 'Binde birler basamağı: $6 \\cdot 10^{-3}$', '$4{,}306 = 4 \\cdot 10^0 + 3 \\cdot 10^{-1} + 0 \\cdot 10^{-2} + 6 \\cdot 10^{-3}$'],
    },
    {
      k: 'input',
      text: '$2^5 \\cdot 2^{-3}$ kaçtır?',
      answer: 4,
      hints: ['Taban aynı. Üsleri topla.', '$5 + (-3)$ kaçtır?'],
      solution: 'Üsler toplanır: $2^{5 + (-3)} = 2^2 = 4$. Kurallar negatif üsle de çalışır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Negatif üs, negatif sonuç demek değildir. $2^{-3} = \\frac{1}{8}$, $-8$ değil.\n\nSayı $0$\'a yaklaşır ama $0$ olmaz. $a^{-n}$, $a^n$\'in **tersidir**.\n\nBir de $0^0$ tanımsızdır. $a^0 = 1$ kuralı $a \\neq 0$ için geçerlidir.',
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 1, max: 6, value: 3 },
        view: (v) => ({
          t: 'numline',
          min: 0,
          max: 1,
          step: 0.25,
          labelEvery: 1,
          jumps: Array.from({ length: v }, (_, i) => ({ from: 2 ** -i, to: 2 ** -(i + 1), tone: 'info' as Tone })),
          marks: [{ x: 2 ** -v, tone: 'acc' }],
        }),
        caption: (v) => `$2^{-${v}} = \\frac{1}{${tex(2 ** v)}}$: $0$\'a yaklaşır ama hep $0$\'dan büyüktür.`,
        play: true,
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Küçük uzunluklar $10$\'un negatif kuvvetiyle yazılır. $1$ milimetre $10^{-3}$ metredir. $1$ mikrometre $10^{-6}$ metredir; bir bakterinin boyu birkaç mikrometredir.\n\nBilgisayar çok kısa zamanlarla çalışır: $1$ nanosaniye $10^{-9}$ saniyedir.',
      viz: {
        t: 'table',
        head: ['Birim', 'Kuvvet', 'Ondalık'],
        rows: [
          ['1 mm', '$10^{-3}$ m', '$0{,}001$ m'],
          ['1 μm', '$10^{-6}$ m', '$0{,}000001$ m'],
          ['1 ns', '$10^{-9}$ s', '$0{,}000000001$ s'],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $a^0 = 1$ ($a \\neq 0$).\n- $a^{-n} = \\frac{1}{a^n}$: negatif üs tersini alır.\n- $10^{-n}$, virgülden sonra $n$. basamakta $1$ yazar.\n\nKarıştırma: $2^{-3} = \\frac{1}{8}$ ile $-2^3 = -8$.',
    },
  ],
  gens: [
    // value of a negative power
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 5);
        const n = r.int(1, 3);
        return fracQ({
          text: `$${a}^{-${n}}$ kaçtır?`,
          ans: [1, a ** n],
          wrong: [[a ** n, 1], [1, a * n], [n, a], [1, a + n]],
          sol: [`Negatif üs tersini alır: $${a}^{-${n}} = \\frac{1}{${a}^{${n}}}$`, `$${a}^{${n}} = ${a ** n}$ olduğundan sonuç $\\frac{1}{${a ** n}}$`],
        });
      }
      const [p, q] = r.pick([
        [2, 3],
        [3, 2],
        [2, 5],
        [3, 4],
        [4, 3],
        [5, 2],
      ]);
      if (lv === 2) {
        const n = r.int(2, 3);
        return fracQ({
          text: `$\\left(\\dfrac{${p}}{${q}}\\right)^{-${n}}$ kaçtır?`,
          ans: [q ** n, p ** n],
          wrong: [[p ** n, q ** n], [q * n, p * n], [q ** n, p], [p, q ** n]],
          sol: [`Kesri ters çevir, üssü pozitif yap: $\\left(\\frac{${q}}{${p}}\\right)^{${n}}$`, `Pay ve paydanın kuvvetini al: $\\frac{${q ** n}}{${p ** n}}$`],
        });
      }
      const n = r.int(1, 4);
      const m = r.pick([1, 2, 3, 4].filter((x) => x !== n && Math.abs(x - n) <= 3));
      const e = m - n;
      const ans = e >= 0 ? ([p ** e, q ** e] as [number, number]) : ([q ** -e, p ** -e] as [number, number]);
      const flip = e >= 0 ? ([q ** e, p ** e] as [number, number]) : ([p ** -e, q ** -e] as [number, number]);
      return fracQ({
        text: `$\\left(\\dfrac{${p}}{${q}}\\right)^{-${n}} \\cdot \\left(\\dfrac{${p}}{${q}}\\right)^{${m}}$ kaçtır?`,
        ans,
        wrong: [flip, [p ** (m + n), q ** (m + n)], [p * Math.abs(e), q * Math.abs(e)]],
        sol: [`Taban aynı, üsleri topla: $-${n} + ${m} = ${e}$`, `İfade $\\left(\\frac{${p}}{${q}}\\right)^{${e}}$ olur.`, e >= 0 ? `Üs pozitif: $\\frac{${ans[0]}}{${ans[1]}}$` : `Üs negatif, kesri ters çevir: $\\left(\\frac{${q}}{${p}}\\right)^{${-e}} = \\frac{${ans[0]}}{${ans[1]}}$`],
      });
    },
    // powers of ten and decimals
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(1, 6);
        return numQ({
          text: `$${dec(1, -k)}$ sayısı $10^{x}$ biçiminde yazılırsa $x$ kaçtır?`,
          ans: -k,
          wrong: [k, -(k + 1), -(k - 1) || 1],
          sol: [`Virgülden sonra $${k}$. basamakta $1$ var.`, `Bu, $10^{-${k}}$ demektir. $x = -${k}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(2, 9);
        const k = r.int(2, 5);
        return numQ({
          text: `$${n} \\cdot 10^{-${k}}$ sayısının ondalık yazılışı hangisidir?`,
          ans: n / 10 ** k,
          wrong: [n / 10 ** (k - 1), n / 10 ** (k + 1), n * 10 ** -k * 100],
          fmt: (x) => `$${dec(Math.round(x * 10 ** 7), -7).replace(/(\{,\}\d*?)0+$/, '$1').replace(/\{,\}$/, '')}$`,
          sol: [`$10^{-${k}}$, virgülden sonra $${k}$. basamakta $1$ yazar: $${dec(1, -k)}$`, `$${n}$ ile çarp: $${dec(n, -k)}$`],
        });
      }
      const a = r.int(1, 9);
      const b = r.int(1, 9);
      const c = r.int(1, 9);
      const d = r.int(1, 9);
      const val = (a * 1000 + b * 100 + c * 10 + d) / 100;
      return numQ({
        text: `$${a} \\cdot 10^{1} + ${b} \\cdot 10^{0} + ${c} \\cdot 10^{-1} + ${d} \\cdot 10^{-2}$ işleminin sonucu kaçtır?`,
        ans: val,
        wrong: [val / 10, val * 10, (a * 1000 + b * 100 + d * 10 + c) / 100],
        sol: [`$${a} \\cdot 10 = ${a * 10}$ ve $${b} \\cdot 1 = ${b}$`, `$${c} \\cdot 10^{-1} = ${tex(c / 10)}$ ve $${d} \\cdot 10^{-2} = ${tex(d / 100)}$`, `Toplam: $${tex(val)}$`],
      });
    },
    // rules with zero and negative exponents
    (r, lv) => {
      const a = r.int(2, lv === 3 ? 3 : 5);
      if (lv === 1) {
        const m = r.int(1, 5);
        const n = r.pick([1, 2, 3, 4, 5].filter((x) => x !== m));
        const e = m - n;
        return fracQ({
          text: `$${a}^{${m}} \\cdot ${a}^{-${n}}$ kaçtır?`,
          ans: pw(a, e),
          wrong: [pw(a, -e), pw(a, m + n), pw(a, -(m + n)), pw(a, m * n)],
          sol: [`Taban aynı, üsleri topla: $${m} + (-${n}) = ${e}$`, e >= 0 ? `$${a}^{${e}} = ${a ** e}$` : `$${a}^{${e}} = \\frac{1}{${a ** -e}}$`],
        });
      }
      if (lv === 2) {
        const m = r.int(1, 3);
        const n = r.int(1, 3);
        return fracQ({
          text: `$${a}^{-${m}} \\cdot ${a}^{-${n}}$ kaçtır?`,
          ans: pw(a, -(m + n)),
          wrong: [pw(a, m + n), pw(a, -(m * n)), pw(a, -Math.abs(m - n) || 1), [1, a * (m + n)]],
          sol: [`Üsleri topla: $-${m} + (-${n}) = -${m + n}$`, `$${a}^{-${m + n}} = \\frac{1}{${a ** (m + n)}}$`],
        });
      }
      const p = r.int(1, 4);
      const q = r.int(1, 5);
      const s = r.int(1, 3);
      const e = p - q + s;
      return fracQ({
        text: `$\\dfrac{${a}^{${p}} \\cdot ${a}^{-${q}}}{${a}^{-${s}}}$ kaçtır?`,
        ans: pw(a, e),
        wrong: [pw(a, p - q - s), pw(a, -e), pw(a, p + q + s), pw(a, e + 1)],
        sol: [`Paydaki çarpımda üsleri topla: $${p} + (-${q}) = ${p - q}$`, `Bölmede üsleri çıkar: $${p - q} - (-${s}) = ${e}$`, e >= 0 ? `$${a}^{${e}} = ${a ** e}$` : `$${a}^{${e}} = \\frac{1}{${a ** -e}}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Bilimsel gösterim
const bilimsel: Lesson = {
  id: 'ort-bilimsel',
  goal: 'Çok büyük ve çok küçük sayıları $a \\cdot 10^n$ biçiminde yazabilir, karşılaştırabilir ve çarpabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Dünya ile Güneş arası yaklaşık $150\\,000\\,000$ km. Bir atomun boyu yaklaşık $0{,}0000000001$ m.\n\nBu kadar sıfırı yazmak ve okumak zordur. Karıştırmak da kolaydır. Bilim insanları bu sayılar için kısa bir yazılış kullanır.',
      viz: {
        t: 'table',
        head: ['Ölçü', 'Değer', 'Sıfır'],
        rows: [
          ['Dünya–Güneş', '$150\\,000\\,000$ km', { s: '$7$', tone: 'ok' }],
          ['Atom', '$0{,}0000000001$ m', { s: '$10$', tone: 'info' }],
        ],
      },
    },
    {
      k: 'explain',
      text: '$150\\,000\\,000 = 1{,}5 \\cdot 100\\,000\\,000 = 1{,}5 \\cdot 10^8$\n\nBu yazılışa **bilimsel gösterim** denir. Genel biçim $a \\cdot 10^n$: $a$, $1 \\le a < 10$ olan bir sayıdır ve $n$ bir tam sayıdır.',
      viz: {
        t: 'table',
        head: ['Sayı', 'Bilimsel gösterim'],
        rows: [
          ['$300\\,000$', '$3 \\cdot 10^5$'],
          ['$2\\,700\\,000$', '$2{,}7 \\cdot 10^6$'],
          ['$150\\,000\\,000$', '$1{,}5 \\cdot 10^8$'],
        ],
      },
      rule: 'Bilimsel gösterim $a \\cdot 10^n$ biçimindedir: $1 \\le a < 10$, $n$ tam sayıdır.',
    },
    {
      k: 'explain',
      text: 'Büyük sayıda virgülü, ilk rakamdan sonra gelene kadar sola kaydır. Kaç basamak kaydırdıysan $n$ odur. Sürgüyü oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Kaydırma $n$', min: 0, max: 8, value: 3 },
        view: (v) => ({
          t: 'table',
          head: Array.from({ length: 9 }, (_, i) => (i >= 9 - v ? String(9 - i) : '')),
          rows: [[...'150000000'].map((d, i): Cell => ({ s: i === 8 - v ? `$${d}{,}$` : `$${d}$`, tone: i <= 8 - v ? 'acc' : 'info' }))],
        }),
        caption: (v) => `$150\\,000\\,000 = ${tex(150000000 / 10 ** v)} \\cdot 10^{${v}}$` + (v === 8 ? '. $1 \\le 1{,}5 < 10$: bilimsel gösterim.' : ''),
        play: true,
      },
      rule: 'Büyük sayıda virgülü $n$ basamak sola kaydır: $n$ pozitif olur.',
    },
    {
      k: 'example',
      text: '$3\\,450\\,000$ sayısını bilimsel gösterimle yaz.',
      viz: {
        t: 'table',
        head: ['', '6', '5', '4', '3', '2', '1'],
        rows: [[{ s: '$3{,}$', tone: 'acc' }, ...[4, 5, 0, 0, 0, 0].map((d): Cell => ({ s: `$${d}$`, tone: 'info' }))]],
      },
      lines: ['Virgül sayının sonunda: $3\\,450\\,000{,}$', 'İlk rakamdan sonra gelene kadar sola kaydır: $3{,}45$', 'Virgül $6$ basamak kaydı. Üs: $n = 6$', '$3\\,450\\,000 = 3{,}45 \\cdot 10^6$', 'Kontrol: $1 \\le 3{,}45 < 10$'],
    },
    {
      k: 'explain',
      text: 'Küçük sayıda virgül sağa kayar. Üs negatif olur.\n\n$0{,}00032 = 3{,}2 \\cdot 0{,}0001 = 3{,}2 \\cdot 10^{-4}$\n\nVirgül $4$ basamak sağa kaydı, bu yüzden $n = -4$.',
      viz: {
        t: 'table',
        head: ['Sayı', 'Kaydırma', 'Gösterim'],
        rows: [
          ['$0{,}004$', '3 sağa', '$4 \\cdot 10^{-3}$'],
          ['$0{,}00032$', '4 sağa', '$3{,}2 \\cdot 10^{-4}$'],
        ],
      },
      rule: 'Küçük sayıda virgülü $n$ basamak sağa kaydır: üs $-n$ olur.',
    },
    {
      k: 'quiz',
      text: '$0{,}0007$ sayısının bilimsel gösterimi hangisidir?',
      options: ['$7 \\cdot 10^{-3}$', '$7 \\cdot 10^{-4}$', '$7 \\cdot 10^{4}$', '$0{,}7 \\cdot 10^{-3}$'],
      answer: 1,
      why: 'Virgül $4$ basamak sağa kayar: $7 \\cdot 10^{-4}$. $0{,}7 \\cdot 10^{-3}$ eşit sayıdır ama $a = 0{,}7$, $1$\'den küçüktür. $7 \\cdot 10^{4}$ büyük sayıdır.',
    },
    {
      k: 'example',
      text: '$(4 \\cdot 10^5) \\cdot (5 \\cdot 10^3)$ işlemini bilimsel gösterimle yaz.',
      viz: {
        t: 'table',
        head: ['', 'Katsayı', 'Kuvvet'],
        rows: [
          ['1. sayı', '$4$', '$10^5$'],
          ['2. sayı', '$5$', '$10^3$'],
          ['Çarpım', { s: '$20$', tone: 'err' }, '$10^8$'],
          ['Düzelt', { s: '$2$', tone: 'ok' }, { s: '$10^9$', tone: 'ok' }],
        ],
      },
      lines: ['Katsayıları çarp: $4 \\cdot 5 = 20$', '$10$\'un kuvvetlerini çarp: $10^5 \\cdot 10^3 = 10^8$', 'Sonuç $20 \\cdot 10^8$. Ama $20$, $10$\'dan küçük değil.', '$20 = 2 \\cdot 10$ olduğundan $20 \\cdot 10^8 = 2 \\cdot 10 \\cdot 10^8 = 2 \\cdot 10^9$'],
    },
    {
      k: 'input',
      text: '$48\\,000$ sayısı $a \\cdot 10^n$ biçiminde yazılırsa $n$ kaçtır?',
      answer: 4,
      hints: ['Önce $a$\'yı bul: $1 \\le a < 10$ olmalı.', '$a = 4{,}8$. Virgülü kaç basamak kaydırdın?'],
      solution: 'Virgülü sondan $4$ basamak sola kaydırınca $4{,}8$ olur. $48\\,000 = 4{,}8 \\cdot 10^4$, yani $n = 4$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Sayıları karşılaştırırken önce **üslere** bak. Üssü büyük olan sayı büyüktür. Üsler eşitse $a$\'ya bak.\n\n$3 \\cdot 10^5 = 300\\,000$ sayısı $9 \\cdot 10^4 = 90\\,000$ sayısından büyüktür. $9 > 3$ olması aldatmasın.',
      viz: {
        t: 'dyn',
        param: { label: '$a$', min: 1, max: 9, value: 9 },
        view: (v) => ({
          t: 'numline',
          min: 0,
          max: 300000,
          step: 50000,
          labelEvery: 2,
          ranges: [{ from: 0, to: v * 10000, tone: 'info' }],
          marks: [
            { x: v * 10000, label: `${v}·10⁴`, tone: 'info' },
            { x: 300000, label: '3·10⁵', tone: 'ok' },
          ],
        }),
        caption: (v) => `$${v} \\cdot 10^4 = ${tex(v * 10000)} < 300\\,000$: $a$ büyüse de üssü küçük olan küçük kalır.`,
        play: true,
      },
      rule: 'Önce üsleri karşılaştır; üsler eşitse $a$ değerlerini karşılaştır.',
    },
    {
      k: 'quiz',
      text: 'Hangisi en büyüktür?',
      options: ['$8 \\cdot 10^{3}$', '$2 \\cdot 10^{5}$', '$9 \\cdot 10^{4}$', '$6 \\cdot 10^{4}$'],
      answer: 1,
      why: 'En büyük üs $5$ olan sayıdır: $2 \\cdot 10^5 = 200\\,000$. Diğerleri: $8000$, $90\\,000$, $60\\,000$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 250 dolayı',
      who: 'Arşimet',
      text: 'Arşimet, evreni dolduracak kum tanelerinin sayısını bulmaya çalıştı. O zamanın sayı yazımıyla bu çok zordu. Bu yüzden büyük sayılar için yeni bir yazım kurdu.\n\nSonucu bugünkü yazımla yaklaşık $10^{63}$ civarındadır.',
      viz: {
        t: 'table',
        head: ['Arşimet', 'Bugün'],
        rows: [
          ['bir miryad', '$10\\,000 = 10^4$'],
          ['miryad kere miryad', '$10^8$'],
          ['kum taneleri', { s: 'yaklaşık $10^{63}$', tone: 'acc' }],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Işığın hızı yaklaşık $3 \\cdot 10^8$ m/s. Bir ışık yılı yaklaşık $9{,}46 \\cdot 10^{12}$ km.\n\nKüçük tarafta: bir kırmızı kan hücresinin çapı yaklaşık $7 \\cdot 10^{-6}$ m. Hesap makineleri taşan sayıları bu biçimde gösterir.',
      viz: {
        t: 'table',
        head: ['Ne?', 'Yaklaşık'],
        rows: [
          ['Işık hızı', { s: '$3 \\cdot 10^8$ m/s', tone: 'ok' }],
          ['Işık yılı', { s: '$9{,}46 \\cdot 10^{12}$ km', tone: 'ok' }],
          ['Kan hücresi', { s: '$7 \\cdot 10^{-6}$ m', tone: 'info' }],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Bilimsel gösterim: $a \\cdot 10^n$, $1 \\le a < 10$.\n- Büyük sayıda $n > 0$, küçük sayıda $n < 0$.\n- Çarparken katsayılar çarpılır, üsler toplanır. Gerekirse $a$\'yı $1$ ile $10$ arasına getir.\n\nKarıştırma: $10^{-4}$ negatif değil, küçük bir sayıdır.',
      viz: {
        t: 'table',
        head: ['Sayı', 'Gösterim', 'Üs'],
        rows: [
          ['$45\\,000$', '$4{,}5 \\cdot 10^4$', { s: '$n > 0$', tone: 'ok' }],
          ['$0{,}0032$', '$3{,}2 \\cdot 10^{-3}$', { s: '$n < 0$', tone: 'info' }],
        ],
      },
    },
  ],
  gens: [
    // write a number in scientific notation
    (r, lv) => {
      let shown: string;
      let s: ReturnType<typeof sci>;
      if (lv === 1) {
        const a = r.int(1, 9);
        const e = r.int(3, 8);
        shown = dec(a, e);
        s = sci(a, e);
      } else if (lv === 2) {
        const A = r.int(1, 9) * 10 + r.int(0, 9);
        const e = -r.int(3, 7);
        shown = dec(A, e);
        s = sci(A, e);
      } else if (r.bool()) {
        const A = r.int(1, 9) * 10 + r.int(1, 9);
        const p = r.int(3, 6);
        shown = `${A} \\cdot 10^{${p}}`;
        s = sci(A, p);
      } else {
        const A = r.int(1, 9) * 10 + r.int(1, 9);
        const p = r.int(3, 6);
        shown = `0{,}${A} \\cdot 10^{${p}}`;
        s = sci(A, p - 2);
      }
      const shifted = s.d.length >= 2 ? s.d[0] + s.d[1] + (s.d.length > 2 ? '{,}' + s.d.slice(2) : '') : `0{,}${s.d}`;
      const opt = (m: string, n: number) => `$${m} \\cdot 10^{${n}}$`;
      const right = opt(s.m, s.n);
      const wrong = [opt(s.m, s.n + 1), opt(s.m, s.n - 1), opt(s.m, -s.n), opt(shifted, s.n)];
      return mcq({
        text: lv === 3 ? `$${shown}$ sayısının bilimsel gösterimi hangisidir?` : `$${shown}$ sayısının bilimsel gösterimi hangisidir?`,
        right,
        wrong: wrong.filter((w, i) => w !== right && wrong.indexOf(w) === i).slice(0, 4),
        sol: [lv === 3 ? 'Önce $a$ sayısını $1$ ile $10$ arasına getir; kaydırma kadar üssü değiştir.' : 'Virgülü, ilk sıfırdan farklı rakamdan sonra gelene kadar kaydır.', `Katsayı: $${s.m}$`, `Üs: $${s.n}$. Sonuç $${s.tex}$`],
      });
    },
    // which is the largest / smallest
    (r, lv) => {
      const big = r.bool();
      let items: { A: number; n: number }[] = [];
      for (let tries = 0; tries < 50; tries++) {
        let ns: number[];
        if (lv === 1) ns = r.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
        else if (lv === 2) {
          const three = r.shuffle([3, 4, 5, 6, 7, 8]).slice(0, 3);
          ns = [...three, three[0]];
        } else ns = r.shuffle([-6, -5, -4, -3, -2, -1]).slice(0, 4);
        items = ns.map((n) => ({ A: r.int(11, 99), n }));
        const keys = items.map((it) => Math.log10(it.A) + it.n - 1);
        const sorted = [...keys].sort((x, y) => x - y);
        const gaps = sorted.slice(1).map((v, i) => v - sorted[i]);
        if (gaps.every((g) => g > 0.02) && items.every((it) => it.A % 10 !== 0) && lv >= 1) break;
      }
      const key = (it: { A: number; n: number }) => Math.log10(it.A) + it.n - 1;
      const sortedItems = [...items].sort((x, y) => key(y) - key(x));
      const pick = big ? sortedItems[0] : sortedItems[sortedItems.length - 1];
      const fmt = (it: { A: number; n: number }) => `$${sci(it.A, it.n - 1).tex}$`;
      return mcq({
        text: `Aşağıdaki sayılardan hangisi **en ${big ? 'büyük' : 'küçük'}**tür?`,
        right: fmt(pick),
        wrong: items.filter((it) => it !== pick).map(fmt),
        sol: ['Önce üsleri karşılaştır. Üssü büyük olan sayı büyüktür.', 'Üsler eşitse katsayıya bak.', `En ${big ? 'büyük' : 'küçük'} sayı: ${fmt(pick)}`],
      });
    },
    // multiply or divide
    (r, lv) => {
      const opt = (m: string, n: number) => `$${m} \\cdot 10^{${n}}$`;
      let text: string;
      let s: ReturnType<typeof sci>;
      let sol: string[];
      let extra: string[];
      if (lv === 1) {
        const a = r.int(2, 3);
        const b = r.int(2, 3);
        const m = r.int(2, 6);
        const n = r.int(2, 6);
        s = sci(a * b, m + n);
        text = `$(${a} \\cdot 10^{${m}}) \\cdot (${b} \\cdot 10^{${n}})$ işleminin sonucu hangisidir?`;
        sol = [`Katsayılar: $${a} \\cdot ${b} = ${a * b}$`, `Üsler: $10^{${m}} \\cdot 10^{${n}} = 10^{${m + n}}$`, `Sonuç: $${s.tex}$`];
        extra = [opt(String(a * b), m * n), opt(String(a + b), m + n)];
      } else if (lv === 2) {
        const a = r.int(3, 9);
        const b = r.int(3, 9);
        const m = r.int(2, 6);
        const n = r.int(-6, -2);
        s = sci(a * b, m + n);
        text = `$(${a} \\cdot 10^{${m}}) \\cdot (${b} \\cdot 10^{${n}})$ işleminin sonucu hangisidir?`;
        sol = [`Katsayılar: $${a} \\cdot ${b} = ${a * b}$`, `Üsler: $10^{${m}} \\cdot 10^{${n}} = 10^{${m + n}}$`, `$${a * b} \\cdot 10^{${m + n}}$ ifadesinde katsayı $10$'dan büyük. $${s.m} \\cdot 10^{${s.n}}$ yaz.`];
        extra = [opt(s.m, m + n), opt(s.m, m * n)];
      } else {
        const a = r.int(1, 9);
        const b = r.pick([2, 4, 5, 8]);
        const m = r.int(2, 8);
        const n = r.int(-5, 4);
        const R = (a * 1000) / b;
        s = sci(R, m - n - 3);
        text = `$\\dfrac{${a} \\cdot 10^{${m}}}{${b} \\cdot 10^{${n}}}$ işleminin sonucu hangisidir?`;
        sol = [`Katsayılar: $${a} \\div ${b} = ${tex(a / b)}$`, `Üsler: $10^{${m}} \\div 10^{${n}} = 10^{${m - n}}$`, `$${tex(a / b)} \\cdot 10^{${m - n}}$ ifadesini $a$ $1$ ile $10$ arasına getir: $${s.tex}$`];
        extra = [opt(s.m, m + n), opt(s.m, m - n + 2)];
      }
      const right = opt(s.m, s.n);
      const wrong = [opt(s.m, s.n + 1), opt(s.m, s.n - 1), ...extra, opt(s.m, s.n + 2), opt(s.m, s.n - 2)].filter((w, i, arr) => w !== right && arr.indexOf(w) === i);
      return mcq({ text, right, wrong: wrong.slice(0, 4), sol });
    },
  ],
};

// ---------------------------------------------------------------- Karekök
const isSquare = (n: number) => Number.isInteger(Math.sqrt(n));

const karekok: Lesson = {
  id: 'ort-karekok',
  goal: 'Karekökün ne demek olduğunu söyleyebilir, tam kare sayıların kökünü bulabilir ve diğer köklerin hangi iki tam sayı arasında olduğunu tahmin edebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Kare bir bahçenin alanı $25$ m². Kenarı kaç metredir?\n\nKenar, kendisiyle çarpılınca $25$ vermeli. $5 \\cdot 5 = 25$ olduğundan kenar $5$ m. Bu işleme **karekök almak** denir. Oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Kenar (m)', min: 1, max: 7, value: 5 },
        view: (v) => ({ t: 'grid', w: 7, h: 7, rects: [{ x: 0, y: 0, w: v, h: v, tone: (v * v < 25 ? 'info' : v * v === 25 ? 'ok' : 'err') as Tone, label: `${v * v}` }] }),
        caption: (v) =>
          v * v < 25 ? `Kenar ${v} m: alan $${v}^2 = ${v * v}$ m², $25$\'ten küçük.` : v * v === 25 ? 'Kenar 5 m: alan $5^2 = 25$ m². Aranan kenar bu.' : `Kenar ${v} m: alan $${v}^2 = ${v * v}$ m², $25$\'ten büyük.`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Karekök $\\sqrt{\\ }$ işaretiyle yazılır. $\\sqrt{25} = 5$, "karekök $25$ eşittir $5$" diye okunur.\n\nKare almanın tersidir. $5^2 = 25$ olduğu için $\\sqrt{25} = 5$ olur. Kök, alanı verilen karenin kenarıdır.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [5, 0], C: [5, 5], D: [0, 5] },
        polys: [{ p: 'ABCD', fill: 'acc' }],
        segs: [{ s: 'AB', label: '√25 = 5', tone: 'ok' }],
        texts: [{ at: [2.5, 2.5], s: 'alan 25' }],
        hide: ['A', 'B', 'C', 'D'],
      },
      rule: '$\\sqrt{a} = b$ demek $b^2 = a$ demektir ($b \\ge 0$).',
    },
    {
      k: 'quiz',
      text: '$\\sqrt{49}$ kaçtır?',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [7, 0], C: [7, 7], D: [0, 7] },
        polys: [{ p: 'ABCD', fill: 'acc' }],
        segs: [{ s: 'AB', label: '?', tone: 'warn' }],
        texts: [{ at: [3.5, 3.5], s: 'alan 49' }],
        hide: ['A', 'B', 'C', 'D'],
      },
      options: ['$24{,}5$', '$98$', '$7$', '$14$'],
      answer: 2,
      why: '$7 \\cdot 7 = 49$ olduğu için $\\sqrt{49} = 7$. $24{,}5$ yanıtı $49$\'u ikiye bölmekten, $14$ yanıtı $7 \\cdot 2$ hatasından gelir.',
    },
    {
      k: 'explain',
      text: 'Kenarı doğal sayı olan karenin alanına **tam kare sayı** denir: $1, 4, 9, 16, 25, \\dots$ Kenarı değiştir, alanı gör.',
      viz: {
        t: 'dyn',
        param: { label: 'Kenar', min: 1, max: 10, value: 4 },
        view: (v) => ({ t: 'grid', w: v, h: v, rects: [{ x: 0, y: 0, w: v, h: v, tone: 'info', label: String(v * v) }] }),
        caption: (v) => `$\\sqrt{${v * v}} = ${v}$ çünkü $${v}^2 = ${v * v}$`,
        play: true,
      },
      rule: 'Tam kare sayı, bir doğal sayının karesidir: $1, 4, 9, 16, 25, 36, 49, 64, 81, 100$.',
    },
    {
      k: 'example',
      text: 'Alanı $169$ cm² olan karenin çevresi kaç cm\'dir?',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [13, 0], C: [13, 13], D: [0, 13] },
        polys: [{ p: 'ABCD', fill: 'acc' }],
        segs: [{ s: 'AB', label: '√169 = 13', tone: 'ok' }, { s: 'BC', label: '13', tone: 'ok' }, { s: 'CD', label: '13', tone: 'ok' }, { s: 'DA', label: '13', tone: 'ok' }],
        texts: [{ at: [6.5, 6.5], s: '169 cm²' }],
        hide: ['A', 'B', 'C', 'D'],
      },
      lines: ['Kenar $= \\sqrt{169}$', '$13 \\cdot 13 = 169$ olduğundan kenar $13$ cm', 'Karenin $4$ kenarı vardır. Çevre $= 4 \\cdot 13$', 'Çevre $= 52$ cm'],
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1800 – 1600 arası',
      who: 'Babil',
      text: 'YBC 7289 adlı kil tablette bir kare ve köşegenleri çizilidir. Üzerinde $\\sqrt{2}$ için yazılan değer yaklaşık $1{,}41421$. Virgülden sonraki 5 basamağın hepsi doğrudur.\n\nTam kare olmayan sayıların kökü böyle yaklaşık bulunur.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [1, 0], C: [1, 1], D: [0, 1] },
        polys: ['ABCD'],
        segs: [{ s: 'AB', label: '1', tone: 'ok' }, { s: 'AC', label: '≈ 1,41421', tone: 'warn' }],
        hide: ['A', 'B', 'C', 'D'],
      },
    },
    {
      k: 'explain',
      text: '$20$ tam kare değil. $4^2 = 16$ ve $5^2 = 25$. $20$, bunların arasında. Alan büyüdükçe kenar büyür; bu yüzden $\\sqrt{20}$, $4$ ile $5$ arasındadır.',
      viz: { t: 'numline', min: 4, max: 5, step: 0.1, labelEvery: 5, marks: [{ x: 4, tone: 'ok' }, { x: Math.sqrt(20), label: '√20', tone: 'warn' }, { x: 5, tone: 'ok' }] },
      rule: '$n^2 < a < (n+1)^2$ ise $\\sqrt{a}$, $n$ ile $n+1$ arasındadır.',
    },
    {
      k: 'quiz',
      text: '$\\sqrt{50}$ hangi iki ardışık tam sayı arasındadır?',
      options: ['$6$ ile $7$', '$7$ ile $8$', '$8$ ile $9$', '$24$ ile $26$'],
      answer: 1,
      why: '$7^2 = 49$ ve $8^2 = 64$. $50$ bunların arasında, yani $7 < \\sqrt{50} < 8$. $24$ ile $26$ yanıtı $50$\'yi ikiye bölmekten gelir.',
    },
    {
      k: 'example',
      text: '$\\sqrt{20}$ değerini onda birler basamağına kadar bul.',
      viz: {
        t: 'dyn',
        param: { label: 'Denenen $x$', min: 4, max: 5, step: 0.1, value: 4.4 },
        view: (v) => {
          const x = Math.round(v * 10) / 10;
          return {
            t: 'plot',
            x: [4, 5],
            y: [15, 26],
            fns: [{ f: (t: number) => t * t, label: 'y = x²' }],
            hlines: [20],
            texts: [{ at: [4.08, 20.8], s: '20', tone: 'warn' }],
            pts: [{ x, y: x * x, tone: x * x < 20 ? 'info' : 'err' }],
          };
        },
        caption: (v) => {
          const x = Math.round(v * 10) / 10;
          return `$${tex(x)}^2 = ${tex(x * x)}$` + (x * x < 20 ? ': $20$\'den küçük.' : ': $20$\'den büyük.');
        },
        play: true,
      },
      lines: ['$4^2 = 16 < 20 < 25 = 5^2$. Demek $4 < \\sqrt{20} < 5$', 'Ortaya bak: $4{,}5^2 = 20{,}25$. Bu $20$\'den büyük, yani kök $4{,}5$\'ten küçük', '$4{,}4^2 = 19{,}36$. Bu $20$\'den küçük', '$4{,}4 < \\sqrt{20} < 4{,}5$. Yaklaşık $4{,}47$'],
    },
    {
      k: 'input',
      text: '$\\sqrt{36} + \\sqrt{64}$ kaçtır?',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [6, 0], C: [6, 6], D: [0, 6], E: [7, 0], F: [15, 0], G: [15, 8], H: [7, 8] },
        polys: [{ p: 'ABCD', fill: 'acc' }, { p: 'EFGH', fill: 'info' }],
        segs: [{ s: 'AB', label: '?', tone: 'warn' }, { s: 'EF', label: '?', tone: 'warn' }],
        texts: [{ at: [3, 3], s: '36' }, { at: [11, 4], s: '64' }],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      },
      answer: 14,
      hints: ['Her kökü ayrı hesapla.', '$\\sqrt{36} = 6$. $\\sqrt{64}$ kaçtır?'],
      solution: '$\\sqrt{36} = 6$ ve $\\sqrt{64} = 8$. Toplam $6 + 8 = 14$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Kökün içinde toplama varsa önce toplayıp sonra kök alma: $\\sqrt{9 + 16} = \\sqrt{25} = 5$. Ama $\\sqrt{9} + \\sqrt{16} = 3 + 4 = 7$. İkisi farklı.\n\nNegatif sayının karekökü yoktur. Hiçbir sayının karesi negatif çıkmaz.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [3, 0], C: [3, 3], D: [0, 3], F: [7, 0], G: [7, 4], H: [3, 4], I: [8.5, 0], J: [13.5, 0], K: [13.5, 5], L: [8.5, 5] },
        polys: [{ p: 'ABCD', fill: 'info' }, { p: 'BFGH', fill: 'info' }, { p: 'IJKL', fill: 'ok' }],
        segs: [{ s: 'AF', label: '3 + 4 = 7', tone: 'err' }, { s: 'IJ', label: '5', tone: 'ok' }],
        texts: [{ at: [1.5, 1.5], s: '9' }, { at: [5, 2], s: '16' }, { at: [11, 2.5], s: '25' }],
        hide: ['A', 'B', 'C', 'D', 'F', 'G', 'H', 'I', 'J', 'K', 'L'],
      },
      rule: '$\\sqrt{a + b}$, $\\sqrt{a} + \\sqrt{b}$ ile aynı değildir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Kare şeklindeki bir arsanın alanı $400$ m² ise kenarı $\\sqrt{400} = 20$ m. Çit uzunluğu buradan çıkar.\n\nA4 kâğıdının uzun kenarı, kısa kenarının $\\sqrt{2}$ katıdır. Kâğıt ikiye katlanınca biçimi değişmez.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\sqrt{a} = b$ demek $b^2 = a$ demektir.\n- Tam kare sayının kökü tam sayıdır.\n- Tam kare değilse iki tam kare arasına sıkıştır.\n\nKarıştırma: $\\sqrt{9 + 16} = 5$ ile $\\sqrt{9} + \\sqrt{16} = 7$.',
      viz: {
        t: 'table',
        head: ['$n$', '$n^2$', '$n$', '$n^2$'],
        rows: [1, 2, 3, 4, 5].map((n) => [`$${n}$`, { s: `$${n * n}$`, tone: 'acc' }, `$${n + 5}$`, { s: `$${(n + 5) ** 2}$`, tone: 'acc' }]),
      },
    },
  ],
  gens: [
    // side and area of a square
    (r, lv) => {
      const n = r.int(lv === 1 ? 2 : 6, lv === 1 ? 12 : 25);
      if (lv === 1) {
        return numQ({
          text: `Alanı $${n * n}$ cm² olan karenin bir kenarı kaç cm'dir?`,
          ans: n,
          wrong: [n * 2, n * n / 2, n * n / 4],
          sol: [`Kenar, alanın karekökü: $\\sqrt{${n * n}}$`, `$${n} \\cdot ${n} = ${n * n}$ olduğundan kenar $${n}$ cm`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: `Alanı $${n * n}$ cm² olan karenin çevresi kaç cm'dir?`,
          ans: 4 * n,
          wrong: [n, 2 * n, n * n / 4, n * n],
          sol: [`Kenar: $\\sqrt{${n * n}} = ${n}$ cm`, `Çevre: $4 \\cdot ${n} = ${4 * n}$ cm`],
        });
      }
      return numQ({
        text: `Çevresi $${4 * n}$ cm olan karenin alanı kaç cm²'dir?`,
        ans: n * n,
        wrong: [4 * n, 2 * n * n, n * 4 * 4, n * n * 4],
        sol: [`Çevre $4$ kenara eşit: $${4 * n} \\div 4 = ${n}$ cm`, `Alan: $${n} \\cdot ${n} = ${n * n}$ cm²`],
      });
    },
    // between which integers
    (r, lv) => {
      if (lv <= 2) {
        const k = lv === 1 ? r.int(1, 6) : r.int(6, 14);
        const m = r.int(k * k + 1, (k + 1) * (k + 1) - 1);
        return mcq({
          text: `$\\sqrt{${m}}$ hangi iki ardışık tam sayı arasındadır?`,
          right: `$${k}$ ile $${k + 1}$`,
          wrong: [`$${k - 1}$ ile $${k}$`, `$${k + 1}$ ile $${k + 2}$`, `$${k + 2}$ ile $${k + 3}$`],
          sol: [`$${k}^2 = ${k * k}$ ve $${k + 1}^2 = ${(k + 1) * (k + 1)}$`, `$${k * k} < ${m} < ${(k + 1) * (k + 1)}$ olduğundan $${k} < \\sqrt{${m}} < ${k + 1}$`],
        });
      }
      let m = r.int(10, 60);
      while (isSquare(m)) m++;
      let n = r.int(m + 20, 170);
      while (isSquare(n)) n++;
      const a = Math.floor(Math.sqrt(m));
      const b = Math.floor(Math.sqrt(n));
      return numQ({
        text: `$\\sqrt{${m}}$ ile $\\sqrt{${n}}$ arasında kaç tam sayı vardır?`,
        ans: b - a,
        wrong: [b - a + 1, b - a - 1, b, n - m],
        sol: [`$${a}^2 < ${m} < ${(a + 1) ** 2}$ olduğundan $\\sqrt{${m}}$, $${a}$ ile $${a + 1}$ arasında`, `$${b}^2 < ${n} < ${(b + 1) ** 2}$ olduğundan $\\sqrt{${n}}$, $${b}$ ile $${b + 1}$ arasında`, `Aradaki tam sayılar: $${a + 1}$'den $${b}$'ye kadar, yani $${b - a}$ tane`],
      });
    },
    // roots of perfect squares
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 9);
        const b = r.int(2, 9);
        return numQ({
          text: `$\\sqrt{${a * a}} + \\sqrt{${b * b}}$ işleminin sonucu kaçtır?`,
          ans: a + b,
          wrong: [a * a + b * b, a * b, Math.abs(a - b) || a + b + 1, a * a + b],
          sol: [`$\\sqrt{${a * a}} = ${a}$ ve $\\sqrt{${b * b}} = ${b}$`, `Toplam: $${a} + ${b} = ${a + b}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(3, 12);
        const b = r.int(2, 9);
        const c = r.int(2, a * b - 1);
        return numQ({
          text: `$\\sqrt{${a * a}} \\cdot \\sqrt{${b * b}} - \\sqrt{${c * c}}$ işleminin sonucu kaçtır?`,
          ans: a * b - c,
          wrong: [a * b + c, a + b - c, Math.sqrt(a * a * b * b) - c * c, a * a * b * b - c * c],
          sol: [`$\\sqrt{${a * a}} = ${a}$, $\\sqrt{${b * b}} = ${b}$, $\\sqrt{${c * c}} = ${c}$`, `$${a} \\cdot ${b} - ${c} = ${a * b - c}$`],
        });
      }
      const [a, b, c] = r.pick([
        [3, 4, 5],
        [5, 12, 13],
        [6, 8, 10],
        [8, 15, 17],
        [9, 12, 15],
        [7, 24, 25],
        [12, 16, 20],
      ]);
      return numQ({
        text: `$\\sqrt{${a * a} + ${b * b}}$ işleminin sonucu kaçtır?`,
        ans: c,
        wrong: [a + b, a * a + b * b, c * c, a * b],
        sol: [`Önce kökün içini topla: $${a * a} + ${b * b} = ${c * c}$`, `$\\sqrt{${c * c}} = ${c}$`, `Dikkat: $\\sqrt{${a * a}} + \\sqrt{${b * b}} = ${a + b}$ farklı bir işlemdir.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Kareköklü ifadelerle işlemler
const rt = (k: number, c: number) => (k === 1 ? `\\sqrt{${c}}` : `${k}\\sqrt{${c}}`);
/** [k, b] with k²·b: 8, 12, 18, 20, 27, 45, 63, 75 (no 50 or 48: later questions ask √50 and √48 ÷ √3) */
const ROOTS: [number, number][] = [
  [2, 2],
  [2, 3],
  [3, 2],
  [2, 5],
  [3, 3],
  [3, 5],
  [3, 7],
  [5, 3],
];

const karekokIslem: Lesson = {
  id: 'ort-karekok-islem',
  goal: 'Kareköklü sayıları $a\\sqrt{b}$ biçiminde yazabilir; çarpma, bölme, toplama ve çıkarma yapabilir, ondalık sayının karekökünü bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Alanı $3$ cm² olan karenin kenarı $\\sqrt{3}$ cm. Dört tanesini yan yana koyup alanı $12$ cm² olan büyük kare yaparsan kenarı $\\sqrt{12}$ cm olur.\n\nŞekil, büyük karenin kenarının küçüğün **iki katı** olduğunu gösterir: $\\sqrt{12} = 2\\sqrt{3}$.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [3.464, 0], C: [3.464, 3.464], D: [0, 3.464], M: [1.732, 0], N: [3.464, 1.732], P: [1.732, 3.464], Q: [0, 1.732] },
        polys: ['ABCD'],
        segs: [{ s: 'AM', label: '√3', tone: 'ok' }, { s: 'MB', label: '√3', tone: 'ok' }, { s: 'MP', dash: true }, { s: 'QN', dash: true }],
        texts: [{ at: [0.85, 0.85], s: '3' }, { at: [2.6, 0.85], s: '3' }, { at: [0.85, 2.6], s: '3' }, { at: [2.6, 2.6], s: '3' }],
        hide: ['A', 'B', 'C', 'D', 'M', 'N', 'P', 'Q'],
      },
    },
    {
      k: 'explain',
      text: 'Çarpma: $\\sqrt{4} \\cdot \\sqrt{9} = 2 \\cdot 3 = 6$ ve $\\sqrt{4 \\cdot 9} = \\sqrt{36} = 6$. İkisi eşit.\n\nBölme de böyle: $\\dfrac{\\sqrt{36}}{\\sqrt{4}} = \\dfrac{6}{2} = 3$ ve $\\sqrt{\\dfrac{36}{4}} = \\sqrt{9} = 3$.',
      viz: {
        t: 'dyn',
        param: { label: '$k$', min: 3, max: 7, value: 3 },
        view: (k) => ({
          t: 'grid',
          w: 2 * k,
          h: 2 * k,
          rects: [
            { x: 0, y: 0, w: k, h: k, tone: 'acc', label: `${k * k}` },
            { x: k, y: 0, w: k, h: k, tone: 'info', label: `${k * k}` },
            { x: 0, y: k, w: k, h: k, tone: 'info', label: `${k * k}` },
            { x: k, y: k, w: k, h: k, tone: 'acc', label: `${k * k}` },
          ],
        }),
        caption: (k) => `$4$ kare, her biri $${k * k}$: $\\sqrt{4} \\cdot \\sqrt{${k * k}} = 2 \\cdot ${k} = ${2 * k}$ ve $\\sqrt{${4 * k * k}} = ${2 * k}$.`,
        play: true,
      },
      rule: '$\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{ab}$ ve $\\dfrac{\\sqrt{a}}{\\sqrt{b}} = \\sqrt{\\dfrac{a}{b}}$ ($a \\ge 0$, $b > 0$).',
    },
    {
      k: 'quiz',
      text: '$\\sqrt{2} \\cdot \\sqrt{8}$ kaçtır?',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [2.828, 0], C: [2.828, 1.414], D: [0, 1.414] },
        polys: [{ p: 'ABCD', fill: 'acc' }],
        segs: [{ s: 'AB', label: '√8', tone: 'ok' }, { s: 'BC', label: '√2', tone: 'ok' }],
        texts: [{ at: [1.414, 0.707], s: 'alan ?', tone: 'warn' }],
        hide: ['A', 'B', 'C', 'D'],
      },
      options: ['$\\sqrt{10}$', '$4$', '$16$', '$2\\sqrt{2}$'],
      answer: 1,
      why: '$\\sqrt{2} \\cdot \\sqrt{8} = \\sqrt{16} = 4$. $\\sqrt{10}$ yanıtı kök içlerini toplamaktan gelir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1525',
      who: 'Christoff Rudolff',
      text: 'Kök işareti ilk kez Rudolff\'un cebir kitabında basıldı. Latince *radix* ("kök") sözünün baş harfi olan r\'den türediği düşünülür.\n\nÜstündeki çizgi sonradan eklendi.',
    },
    {
      k: 'explain',
      text: 'Kök içinde tam kare çarpan varsa dışarı çıkar: $\\sqrt{12} = \\sqrt{4 \\cdot 3} = \\sqrt{4} \\cdot \\sqrt{3} = 2\\sqrt{3}$.\n\nİçinden en büyük tam kare çarpanı ayır. Kökün içinde tam kare çarpan kalmayınca ifade sadedir.',
      viz: {
        t: 'dyn',
        param: { label: 'Örnek', min: 1, max: 8, value: 2 },
        view: (v) => {
          const [k, b] = ROOTS[v - 1];
          return { t: 'tree', root: { label: `√${k * k * b}`, kids: [{ label: `√${k * k} = ${k}`, tone: 'ok' }, { label: `√${b}`, tone: 'info' }] } };
        },
        caption: (v) => {
          const [k, b] = ROOTS[v - 1];
          return `$\\sqrt{${k * k * b}} = \\sqrt{${k * k} \\cdot ${b}} = ${k}\\sqrt{${b}}$`;
        },
        play: true,
      },
      rule: '$\\sqrt{a^2 b} = a\\sqrt{b}$: tam kare çarpanın kökü dışarı çıkar.',
    },
    {
      k: 'quiz',
      text: '$\\sqrt{50}$ sayısının sade yazılışı hangisidir?',
      options: ['$25\\sqrt{2}$', '$5\\sqrt{2}$', '$10\\sqrt{5}$', '$2\\sqrt{5}$'],
      answer: 1,
      why: '$50 = 25 \\cdot 2$ ve $\\sqrt{25} = 5$. Sonuç $5\\sqrt{2}$. $25\\sqrt{2}$ yanıtı $25$\'in kökünü almayı unutmaktan gelir.',
    },
    {
      k: 'explain',
      text: 'Toplama ve çıkarmada yalnız **kökleri aynı** olanlar birleşir. Bu, elma toplamaya benzer: $3$ elma $+$ $5$ elma $= 8$ elma.\n\n$3\\sqrt{2} + 5\\sqrt{2} = 8\\sqrt{2}$. Ama $\\sqrt{2} + \\sqrt{3}$ birleşmez; $\\sqrt{5}$ değildir. Tahtada her pul bir $\\sqrt{2}$.',
      viz: { t: 'dots', groups: [3, 5], perRow: 5, labels: ['3√2', '5√2'], tones: ['acc', 'info'] },
      rule: '$a\\sqrt{c} + b\\sqrt{c} = (a + b)\\sqrt{c}$. Kök içleri farklıysa toplanmaz.',
    },
    {
      k: 'example',
      text: '$\\sqrt{18} + \\sqrt{8} - \\sqrt{2}$ işlemini yap.',
      viz: {
        t: 'numline',
        min: 0,
        max: 6,
        tickText: [
          { x: 1, s: '√2' },
          { x: 2, s: '2√2' },
          { x: 3, s: '3√2' },
          { x: 4, s: '4√2' },
          { x: 5, s: '5√2' },
          { x: 6, s: '6√2' },
        ],
        jumps: [
          { from: 0, to: 2, label: '√8', tone: 'info' },
          { from: 2, to: 5, label: '+√18' },
          { from: 5, to: 4, label: '−√2', tone: 'err' },
        ],
        marks: [{ x: 4, tone: 'ok' }],
      },
      lines: ['Kök içleri farklı. Önce sadeleştir.', '$\\sqrt{18} = \\sqrt{9 \\cdot 2} = 3\\sqrt{2}$', '$\\sqrt{8} = \\sqrt{4 \\cdot 2} = 2\\sqrt{2}$', 'İfade: $3\\sqrt{2} + 2\\sqrt{2} - 1\\sqrt{2}$', 'Katsayıları işle: $(3 + 2 - 1)\\sqrt{2} = 4\\sqrt{2}$'],
    },
    {
      k: 'explain',
      text: 'Ondalık sayıda önce kesre çevir: $\\sqrt{0{,}49} = \\sqrt{\\dfrac{49}{100}} = \\dfrac{7}{10} = 0{,}7$.\n\nVirgülden sonra $2$ basamak varsa kökte $1$ basamak olur. Virgülden sonra $4$ basamak varsa kökte $2$ basamak olur. Tahtadaki büyük kare $1$ birim.',
      viz: {
        t: 'dyn',
        param: { label: 'Kenar (onda bir)', min: 1, max: 10, value: 7 },
        view: (k) => ({ t: 'grid', w: 10, h: 10, rects: [{ x: 0, y: 0, w: k, h: k, tone: 'acc', label: k === 10 ? '1' : `0,${String(k * k).padStart(2, '0')}` }] }),
        caption: (k) => `$\\sqrt{${tex((k * k) / 100)}} = ${tex(k / 10)}$: alan ${k * k} yüzde bir, kenar ${k} onda bir.`,
        play: true,
      },
      rule: '$\\sqrt{0{,}49} = \\sqrt{\\frac{49}{100}} = 0{,}7$: virgülden sonraki basamak sayısı kökte yarıya iner.',
    },
    {
      k: 'input',
      text: '$\\dfrac{\\sqrt{48}}{\\sqrt{3}}$ kaçtır?',
      answer: 4,
      hints: ['Bölme kuralını kullan: kök içlerini böl.', '$48 \\div 3$ kaçtır? Sonra kökünü al.'],
      solution: '$\\frac{\\sqrt{48}}{\\sqrt{3}} = \\sqrt{\\frac{48}{3}} = \\sqrt{16} = 4$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Dışarı çıkan sayı **kökü alınmış** olmalı. $\\sqrt{12} = 2\\sqrt{3}$, $4\\sqrt{3}$ değil.\n\nToplamada kök içlerini toplama: $\\sqrt{2} + \\sqrt{2} = 2\\sqrt{2}$, $\\sqrt{4} = 2$ değil.',
      viz: {
        t: 'numline',
        min: 0,
        max: 7,
        marks: [
          { x: 3.464, label: '√12 = 2√3', tone: 'ok' },
          { x: 6.928, label: '4√3', tone: 'err' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Kenarı $1$ olan karenin köşegeni $\\sqrt{2}$ olur. Kenarı $3$ olan karenin köşegeni $3\\sqrt{2}$.\n\nİnşaatta ve ekran boyutunda bu sayılar çıkar. Sade yazılış, hesabı kısaltır.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [3, 0], C: [3, 3], D: [0, 3] },
        polys: ['ABCD'],
        segs: [{ s: 'AB', label: '3', tone: 'ok' }, { s: 'BC', label: '3', tone: 'ok' }, { s: 'AC', label: '3√2', tone: 'acc' }],
        rights: ['ABC'],
        hide: ['A', 'B', 'C', 'D'],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{ab}$, bölmede de aynı.\n- $\\sqrt{a^2 b} = a\\sqrt{b}$.\n- Yalnız kök içleri aynı olanlar toplanır.\n\nKarıştırma: $\\sqrt{2} + \\sqrt{3}$ ile $\\sqrt{2} \\cdot \\sqrt{3} = \\sqrt{6}$.',
      viz: {
        t: 'table',
        head: ['İşlem', 'Örnek'],
        rows: [
          ['Çarpma', '$\\sqrt{3} \\cdot \\sqrt{12} = \\sqrt{36} = 6$'],
          ['Sadeleştirme', '$\\sqrt{18} = 3\\sqrt{2}$'],
          ['Toplama', '$2\\sqrt{5} + \\sqrt{5} = 3\\sqrt{5}$'],
          ['Toplanmaz', { s: '$\\sqrt{2} + \\sqrt{3}$', tone: 'err' }],
        ],
      },
    },
  ],
  gens: [
    // simplify a root
    (r, lv) => {
      const b = r.pick(lv === 1 ? [2, 3, 5] : [2, 3, 5, 6, 7]);
      const a = lv === 1 ? r.int(2, 4) : lv === 2 ? r.int(3, 9) : r.int(6, 15);
      const n = a * a * b;
      const right = `$${rt(a, b)}$`;
      const wrong = [`$${rt(b, a)}$`, `$${rt(a * a, b)}$`, `$${rt(a, a * b)}$`, `$${rt(2 * a, b)}$`, `$${rt(a + 1, b)}$`, `$${rt(a, b + 1)}$`].filter((w, i, arr) => w !== right && arr.indexOf(w) === i);
      return mcq({
        text: `$\\sqrt{${n}}$ sayısının sade yazılışı hangisidir?`,
        right,
        wrong,
        sol: [`$${n} = ${a * a} \\cdot ${b}$ ve $${a * a}$ tam karedir`, `$\\sqrt{${n}} = \\sqrt{${a * a}} \\cdot \\sqrt{${b}} = ${a}\\sqrt{${b}}$`],
      });
    },
    // add and subtract roots
    (r, lv) => {
      const c = r.pick([2, 3, 5, 6]);
      let k: number;
      let expr: string;
      let step: string;
      if (lv === 1) {
        const p = r.int(2, 6);
        const q = r.int(2, 6);
        k = p + q;
        expr = `${rt(p, c)} + ${rt(q, c)}`;
        step = `Kökler aynı: $${p} + ${q} = ${k}$`;
      } else if (lv === 2) {
        const a = r.int(2, 5);
        const q = r.int(2, 5);
        k = a + q;
        expr = `\\sqrt{${a * a * c}} + ${rt(q, c)}`;
        step = `$\\sqrt{${a * a * c}} = ${rt(a, c)}$. Sonra $${a} + ${q} = ${k}$`;
      } else {
        const a = r.int(3, 6);
        const b = r.int(2, a - 1);
        const d = r.int(2, 5);
        k = a - b + d;
        expr = `\\sqrt{${a * a * c}} - \\sqrt{${b * b * c}} + \\sqrt{${d * d * c}}`;
        step = `$${rt(a, c)} - ${rt(b, c)} + ${rt(d, c)}$. Sonra $${a} - ${b} + ${d} = ${k}$`;
      }
      const right = `$${rt(k, c)}$`;
      const wrong = [`$${rt(k + 1, c)}$`, `$${rt(k - 1, c)}$`, `$${rt(k, 2 * c)}$`, `$${rt(1, k * c)}$`].filter((w, i, arr) => w !== right && arr.indexOf(w) === i && !w.startsWith('$0'));
      return mcq({
        text: `$${expr}$ işleminin sonucu hangisidir?`,
        right,
        wrong,
        sol: ['Önce her kökü sadeleştir; kök içleri aynı olsun.', step, `Sonuç: $${rt(k, c)}$`],
      });
    },
    // multiply, divide, decimals
    (r, lv) => {
      if (lv === 1) {
        const u = r.pick([2, 3, 5]);
        const t = r.int(2, 4);
        return numQ({
          text: `$\\sqrt{${u}} \\cdot \\sqrt{${u * t * t}}$ işleminin sonucu kaçtır?`,
          ans: u * t,
          wrong: [u * t * t, u + u * t * t, t, u + t],
          sol: [`Kök içlerini çarp: $${u} \\cdot ${u * t * t} = ${u * u * t * t}$`, `$\\sqrt{${u * u * t * t}} = ${u * t}$`],
        });
      }
      if (lv === 2) {
        const u = r.pick([2, 3, 5, 6]);
        const t = r.int(2, 9);
        return numQ({
          text: `$\\dfrac{\\sqrt{${u * t * t}}}{\\sqrt{${u}}}$ işleminin sonucu kaçtır?`,
          ans: t,
          wrong: [t * t, u * t, u * t * t - u, t + 1],
          sol: [`Kök içlerini böl: $${u * t * t} \\div ${u} = ${t * t}$`, `$\\sqrt{${t * t}} = ${t}$`],
        });
      }
      const s = r.int(1, 2);
      const m = s === 1 ? r.int(2, 15) : r.int(2, 9);
      const ans = m / 10 ** s;
      const shown = dec(m * m, -2 * s);
      return numQ({
        text: `$\\sqrt{${shown}}$ kaçtır?`,
        ans,
        wrong: [ans * 10, ans / 10, (m * m) / 10 ** s / 10],
        sol: [`Kesre çevir: $${shown} = \\frac{${m * m}}{${10 ** (2 * s)}}$`, `$\\sqrt{${m * m}} = ${m}$ ve $\\sqrt{${10 ** (2 * s)}} = ${10 ** s}$`, `$\\frac{${m}}{${10 ** s}} = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Gerçek sayılar: rasyonel ve irrasyonel
/** √2 cut after 1..7 decimals and its exact square */
const SQRT2: [string, string][] = [
  ['1{,}4', '1{,}96'],
  ['1{,}41', '1{,}9881'],
  ['1{,}414', '1{,}999396'],
  ['1{,}4142', '1{,}99996164'],
  ['1{,}41421', '1{,}9999899241'],
  ['1{,}414213', '1{,}999998409369'],
  ['1{,}4142135', '1{,}99999982358225'],
];

const irrasyonel: Lesson = {
  id: 'ort-irrasyonel',
  goal: 'Rasyonel ve irrasyonel sayıyı ayırt edebilir, $\\sqrt{2}$\'nin neden kesir olmadığını anlatabilir, sayı kümelerinin ilişkisini söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Alanı $2$ olan bir karenin kenarı kaçtır? $1{,}4^2 = 1{,}96$ ve $1{,}5^2 = 2{,}25$. Kenar bunların arasında: $\\sqrt{2}$.\n\nPeki $\\sqrt{2}$ bir kesir olarak yazılabilir mi? Cevap şaşırtıcı: hayır.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [2, 0], C: [2, 2], D: [0, 2], P: [1, 0], Q: [2, 1], R: [1, 2], S: [0, 1] },
        polys: ['ABCD', { p: 'PQRS', fill: 'acc' }],
        texts: [{ at: [1, 1], s: 'alan 2' }],
        hide: ['A', 'B', 'C', 'D', 'P', 'Q', 'R', 'S'],
      },
    },
    {
      k: 'explain',
      text: '$\\dfrac{a}{b}$ biçiminde yazılabilen sayıya **rasyonel sayı** denir ($a$ ve $b$ tam sayı, $b \\neq 0$). $\\frac{3}{4}$, $-2$, $0{,}25$ rasyoneldir.\n\nRasyonel sayının ondalık yazılışı ya biter ya da bir basamak grubu tekrar eder: $\\frac{1}{3} = 0{,}333\\dots$',
      viz: {
        t: 'table',
        head: ['Sayı', 'Ondalık', 'Yazılış'],
        rows: [
          ['$\\frac{3}{4}$', '$0{,}75$', { s: 'biter', tone: 'ok' }],
          ['$-2$', '$-2$', { s: 'biter', tone: 'ok' }],
          ['$\\frac{1}{3}$', '$0{,}333\\dots$', { s: 'devreder', tone: 'info' }],
          ['$\\frac{2}{11}$', '$0{,}1818\\dots$', { s: 'devreder', tone: 'info' }],
        ],
      },
      rule: 'Rasyonel sayı $\\frac{a}{b}$ biçimindedir; ondalık yazılışı biter veya devreder.',
    },
    {
      k: 'explain',
      text: '$\\sqrt{2} = 1{,}41421356\\dots$ basamakları hiç bitmez ve tekrar da etmez. Böyle sayılar kesirle yazılamaz. Bunlara **irrasyonel sayı** denir.\n\n$\\pi = 3{,}14159\\dots$ da irrasyoneldir. Çemberin çevresinin çapına oranıdır. Oynat: her yeni basamakta kare $2$\'ye biraz daha yaklaşır.',
      viz: {
        t: 'dyn',
        param: { label: 'Basamak', min: 1, max: 7, value: 3 },
        view: (v) => ({
          t: 'table',
          head: ['$\\sqrt{2} \\approx$', 'Karesi'],
          rows: SQRT2.slice(0, v).map(([a, b], i): Cell[] => (i === v - 1 ? [{ s: `$${a}$`, tone: 'acc' }, { s: `$${b}$`, tone: 'acc' }] : [`$${a}$`, `$${b}$`])),
        }),
        caption: (v) => `Virgülden sonra ${v} basamak: karesi $2$\'den küçük, ama hiç $2$ olmuyor.`,
        play: true,
      },
      rule: 'İrrasyonel sayı, kesirle yazılamayan sayıdır; ondalık yazılışı ne biter ne devreder.',
    },
    {
      k: 'quiz',
      text: 'Hangisi rasyonel sayıdır?',
      options: ['$\\sqrt{2}$', '$\\sqrt{49}$', '$\\pi$', '$\\sqrt{3}$'],
      answer: 1,
      why: '$\\sqrt{49} = 7 = \\frac{7}{1}$ rasyoneldir. $\\sqrt{2}$ ve $\\sqrt{3}$ tam kare olmayan sayıların kökleri, $\\pi$ de irrasyoneldir.',
    },
    {
      k: 'explain',
      text: 'Neden kesir olamaz? $\\sqrt{2} = \\frac{a}{b}$ olsun ve kesir sade olsun. Kare al: $a^2 = 2b^2$. Demek $a^2$ çift, $a$ da çift: $a = 2k$.\n\n$4k^2 = 2b^2$ ise $b^2 = 2k^2$. Demek $b$ de çift. İkisi çift olunca kesir sadeleşir. Bu, "sade" demekle çelişir. Tablo: karesi çift olan sayı çifttir.',
      viz: {
        t: 'table',
        head: ['$a$', '$a^2$'],
        rows: [1, 2, 3, 4, 5, 6].map((a): Cell[] => (a % 2 ? [`$${a}$`, `$${a * a}$`] : [{ s: `$${a}$`, tone: 'info' }, { s: `$${a * a}$`, tone: 'info' }])),
      },
      rule: '$\\sqrt{2}$ rasyonel olsaydı sade kesir $\\frac{a}{b}$ için hem $a$ hem $b$ çift olurdu: çelişki.',
    },
    {
      k: 'explain',
      text: 'Rasyonel ve irrasyonel sayıların hepsi birlikte **gerçek sayıları** oluşturur. Sayı doğrusundaki her nokta bir gerçek sayıdır.\n\nKümeler iç içedir: doğal sayılar $\\subset$ tam sayılar $\\subset$ rasyonel sayılar $\\subset$ gerçek sayılar.',
      viz: {
        t: 'numline',
        min: 0,
        max: 4,
        step: 0.5,
        labelEvery: 2,
        marks: [{ x: 0.5, label: '1/2', tone: 'info' }, { x: 1.414, label: '√2', tone: 'warn' }, { x: 3, tone: 'info' }, { x: 3.1416, label: 'π', tone: 'warn' }],
      },
      rule: 'Doğal sayılar ⊂ tam sayılar ⊂ rasyonel sayılar ⊂ gerçek sayılar. İrrasyonel sayılar rasyonel değildir.',
    },
    {
      k: 'quiz',
      text: 'Hangisi irrasyonel sayıdır?',
      options: ['$\\sqrt{16}$', '$0{,}75$', '$\\sqrt{10}$', '$\\frac{22}{7}$'],
      answer: 2,
      why: '$10$ tam kare değil, $\\sqrt{10}$ irrasyonel. $\\sqrt{16} = 4$ ve $0{,}75 = \\frac{3}{4}$ ve $\\frac{22}{7}$ kesirdir. $\\frac{22}{7}$, $\\pi$\'ye yakın ama $\\pi$ değildir.',
    },
    {
      k: 'example',
      text: '$\\sqrt{18}$ sayısını sınıflandır ve sayı doğrusunda yerini bul.',
      viz: {
        t: 'dyn',
        param: { label: 'Denenen $x$', min: 4, max: 5, step: 0.1, value: 4.2 },
        view: (v) => {
          const x = Math.round(v * 10) / 10;
          return { t: 'numline', min: 4, max: 5, step: 0.1, labelEvery: 5, ranges: [{ from: 4, to: x, tone: x * x < 18 ? 'info' : 'err' }], marks: [{ x: Math.sqrt(18), label: '√18', tone: 'warn' }] };
        },
        caption: (v) => {
          const x = Math.round(v * 10) / 10;
          return `$${tex(x)}^2 = ${tex(x * x)}$` + (x * x < 18 ? ': $18$\'den küçük.' : ': $18$\'den büyük.');
        },
        play: true,
      },
      lines: ['$18$ tam kare değil. $\\sqrt{18}$ irrasyonel sayıdır.', '$4^2 = 16 < 18 < 25 = 5^2$. Demek $4 < \\sqrt{18} < 5$', '$18$, $16$\'ya yakın. $4{,}2^2 = 17{,}64$ ve $4{,}3^2 = 18{,}49$', '$4{,}2 < \\sqrt{18} < 4{,}3$'],
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 450 dolayı',
      who: 'Pisagorcular',
      text: 'Pisagorcular her uzunluğun iki tam sayının oranı olduğuna inanırdı. Sonra kenarı 1 olan karenin köşegenine baktılar: $\\sqrt{2}$.\n\nBu sayı hiçbir kesirle yazılamaz. Böylece **irrasyonel** sayılar bulundu.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [1, 0], B: [1, 1], C: [0, 1], P: [1.4142, 0], E: [2.3, 0], F: [-0.3, 0] },
        polys: ['OABC'],
        segs: [{ s: 'FE', tone: 'dim' }, { s: 'OB', label: '√2', tone: 'warn' }],
        arcs: [{ c: 'O', from: 'P', to: 'B', tone: 'warn' }],
        texts: [
          { at: [0, -0.2], s: '0' },
          { at: [1, -0.2], s: '1' },
          { at: [1.4142, -0.2], s: '√2', tone: 'warn' },
          { at: [2, -0.2], s: '2' },
        ],
        hide: ['O', 'A', 'B', 'C', 'E', 'F'],
        noName: ['P'],
      },
    },
    {
      k: 'input',
      text: '$\\sqrt{4},\\ \\sqrt{5},\\ \\pi,\\ \\frac{1}{3},\\ \\sqrt{8}$ sayılarından kaç tanesi irrasyoneldir?',
      answer: 3,
      hints: ['Her sayıyı ayrı değerlendir.', '$\\sqrt{4} = 2$ ve $\\frac{1}{3}$ kesirdir. Geri kalanlara bak.'],
      solution: '$\\sqrt{4} = 2$ ve $\\frac{1}{3}$ rasyonel. $\\sqrt{5}$, $\\pi$ ve $\\sqrt{8}$ irrasyonel. Toplam $3$ tane.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Ondalık yazılışı sonsuz giden her sayı irrasyonel değildir. $0{,}333\\dots = \\frac{1}{3}$ devreder, rasyoneldir.\n\n$3{,}14$ ve $\\frac{22}{7}$ de $\\pi$ değildir; yaklaşık değerleridir. $\\pi$ hiçbir kesre eşit olmaz.',
      viz: {
        t: 'numline',
        min: 3.139,
        max: 3.144,
        step: 0.001,
        labelEvery: 1,
        marks: [
          { x: 3.14, label: '3,14', tone: 'info' },
          { x: Math.PI, label: 'π', tone: 'warn' },
          { x: 22 / 7, label: '22/7', tone: 'info' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'A4 kâğıdının uzun kenarı, kısa kenarının $\\sqrt{2}$ katıdır. Böylece ikiye katlanınca biçimi değişmez.\n\nTekerleğin çevresi $\\pi$ ile hesaplanır. Hesap makinesindeki $\\pi$ tuşu bu irrasyonel sayının uzun bir yaklaşığını verir.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [1.4142, 0], C: [1.4142, 1], D: [0, 1], M: [0.7071, 0], N: [0.7071, 1] },
        polys: ['ABCD', { p: 'AMND', fill: 'info' }],
        segs: [{ s: 'AB', label: '√2', tone: 'warn' }, { s: 'BC', label: '1', tone: 'ok' }, { s: 'MN', dash: true }],
        hide: ['A', 'B', 'C', 'D', 'M', 'N'],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Rasyonel sayı kesir biçiminde yazılır.\n- İrrasyonel sayı kesirle yazılamaz: $\\sqrt{2}$, $\\pi$.\n- Rasyonel ve irrasyonel sayılar gerçek sayıları oluşturur.\n\nKarıştırma: $\\sqrt{16} = 4$ rasyoneldir; $\\sqrt{15}$ irrasyoneldir.',
      viz: {
        t: 'geo',
        pts: { P: [-5, -3], Q: [5, -3], R: [5, 3], S: [-5, 3], K: [-1.5, 0], L: [-2, 0], M: [-2.4, 0], T: [3.4, 0] },
        polys: ['PQRS'],
        ellipses: [
          { c: 'K', rx: 3.2, ry: 2.6, fill: 'info' },
          { c: 'L', rx: 2.2, ry: 1.8, fill: 'ok' },
          { c: 'M', rx: 1.1, ry: 0.9, fill: 'acc' },
          { c: 'T', rx: 1.3, ry: 2.2, fill: 'warn' },
        ],
        texts: [
          { at: [-2.4, 0], s: 'ℕ' },
          { at: [-0.75, 0], s: 'ℤ' },
          { at: [0.95, 0], s: 'ℚ' },
          { at: [3.4, 0], s: 'İrrasyonel' },
          { at: [4.4, 2.5], s: 'ℝ' },
        ],
        hide: ['P', 'Q', 'R', 'S', 'K', 'L', 'M', 'T'],
      },
    },
  ],
  gens: [
    // which is irrational
    (r, lv) => {
      const sq = (k: number) => `\\sqrt{${k * k}}`;
      const nonsq = (lo: number, hi: number) => {
        let n = r.int(lo, hi);
        while (isSquare(n)) n++;
        return n;
      };
      if (lv === 1) {
        const n = nonsq(2, 30);
        const ks = r.shuffle([2, 3, 4, 5, 6, 7, 8, 9]);
        return mcq({
          text: 'Aşağıdakilerden hangisi irrasyonel sayıdır?',
          right: `$\\sqrt{${n}}$`,
          wrong: [`$${sq(ks[0])}$`, `$\\frac{${ks[1]}}{${ks[2]}}$`, `$0{,}${ks[3]}$`],
          sol: [`$${n}$ tam kare değil, bu yüzden $\\sqrt{${n}}$ irrasyoneldir.`, `Diğerleri kesirle yazılır: $${sq(ks[0])} = ${ks[0]}$.`],
        });
      }
      if (lv === 2) {
        const n = nonsq(2, 40);
        const k = r.int(2, 7);
        const [p, q] = r.pick([[9, 4], [25, 16], [49, 25], [4, 9]]);
        return mcq({
          text: 'Aşağıdakilerden hangisi irrasyonel sayıdır?',
          right: `$\\sqrt{${n}}$`,
          wrong: [`$\\sqrt{${(k * k) / 100 * 100 === k * k ? dec(k * k, -2) : dec(k * k, -2)}}$`, `$\\sqrt{\\frac{${p}}{${q}}}$`, `$-\\sqrt{${(k + 1) ** 2}}$`],
          sol: [`$${n}$ tam kare değil, $\\sqrt{${n}}$ irrasyoneldir.`, `$\\sqrt{${dec(k * k, -2)}} = ${tex(k / 10)}$, $\\sqrt{\\frac{${p}}{${q}}} = \\frac{${Math.sqrt(p)}}{${Math.sqrt(q)}}$ ve $-\\sqrt{${(k + 1) ** 2}} = -${k + 1}$ rasyoneldir.`],
        });
      }
      const s = r.pick([2, 3, 5, 6, 7]);
      const t = r.int(2, 4);
      const k = r.int(1, 5);
      return mcq({
        text: 'Aşağıdakilerden hangisi irrasyonel sayıdır?',
        right: `$\\sqrt{${s}} + ${k}$`,
        wrong: [`$\\sqrt{${s}} \\cdot \\sqrt{${s * t * t}}$`, `$\\dfrac{\\sqrt{${s * t * t}}}{\\sqrt{${s}}}$`, `$(\\sqrt{${s}})^2$`],
        sol: [`$\\sqrt{${s}}$ irrasyoneldir; rasyonel bir sayı eklemek bunu değiştirmez.`, `$\\sqrt{${s}} \\cdot \\sqrt{${s * t * t}} = ${s * t}$, bölüm $= ${t}$ ve $(\\sqrt{${s}})^2 = ${s}$ rasyoneldir.`],
      });
    },
    // count the irrational numbers in a list
    (r, lv) => {
      const irr = ['\\sqrt{2}', '\\sqrt{3}', '\\sqrt{5}', '\\sqrt{7}', '\\sqrt{8}', '\\sqrt{10}', '\\sqrt{12}', '\\pi', '\\sqrt{20}'];
      const rat = ['\\sqrt{4}', '\\sqrt{9}', '\\sqrt{16}', '\\sqrt{25}', '\\frac{1}{3}', '0{,}25', '-7', '\\sqrt{0{,}49}', '\\frac{22}{7}', '\\dfrac{\\sqrt{8}}{\\sqrt{2}}'];
      const total = lv === 1 ? 4 : lv === 2 ? 5 : 6;
      const k = r.int(1, total - 1);
      const pickIrr = r.shuffle(irr).slice(0, k);
      const pickRat = r.shuffle(lv === 3 ? rat : rat.slice(0, 7)).slice(0, total - k);
      const list = r.shuffle([...pickIrr, ...pickRat]);
      return numQ({
        text: `$${list.join(',\\ ')}$ sayılarından kaç tanesi irrasyoneldir?`,
        ans: k,
        wrong: [k + 1, k - 1, total - k, k + 2],
        sol: [`İrrasyonel olanlar: $${pickIrr.join(',\\ ')}$`, `Diğerleri kesir veya tam sayı olarak yazılır.`, `İrrasyonel sayı adedi $${k}$`],
      });
    },
    // the smallest set a number belongs to
    (r, lv) => {
      const classes = ['Doğal sayılar', 'Tam sayılar', 'Rasyonel sayılar', 'İrrasyonel sayılar'];
      let shown: string;
      let cls: number;
      let why: string;
      if (lv === 1) {
        if (r.bool()) {
          const n = r.int(1, 99);
          shown = String(n);
          cls = 0;
          why = `$${n}$ sıfırdan büyük bir tam sayıdır; doğal sayıdır.`;
        } else {
          const n = r.int(1, 99);
          shown = `-${n}`;
          cls = 1;
          why = `$-${n}$ negatif; doğal sayı değil, tam sayıdır.`;
        }
      } else if (lv === 2) {
        const p = r.int(1, 9);
        const q = r.pick([2, 3, 4, 5, 7]);
        const n = p % q === 0 ? p + 1 : p;
        if (r.bool()) {
          shown = `\\frac{${n}}{${q}}`;
          cls = 2;
          why = `$\\frac{${n}}{${q}}$ tam sayı değil, kesirdir; rasyonel sayıdır.`;
        } else {
          shown = `-\\frac{${n}}{${q}}`;
          cls = 2;
          why = `$-\\frac{${n}}{${q}}$ tam sayı değil, kesirdir; rasyonel sayıdır.`;
        }
      } else {
        const k = r.int(2, 9);
        const t = r.int(2, 5);
        const kind = r.int(0, 3);
        if (kind === 0) {
          shown = `\\sqrt{${k * k}}`;
          cls = 0;
          why = `$\\sqrt{${k * k}} = ${k}$, doğal sayıdır.`;
        } else if (kind === 1) {
          shown = `-\\sqrt{${k * k}}`;
          cls = 1;
          why = `$-\\sqrt{${k * k}} = -${k}$, negatif tam sayıdır.`;
        } else if (kind === 2) {
          shown = `\\dfrac{${k * t}}{${t}}`;
          cls = 0;
          why = `$\\frac{${k * t}}{${t}} = ${k}$, doğal sayıdır.`;
        } else {
          let n = r.int(2, 40);
          while (isSquare(n)) n++;
          shown = `\\sqrt{${n}}`;
          cls = 3;
          why = `$${n}$ tam kare değil; $\\sqrt{${n}}$ irrasyoneldir.`;
        }
      }
      return mcq({
        text: `$${shown}$ sayısının ait olduğu **en küçük** küme hangisidir?`,
        right: classes[cls],
        wrong: classes.filter((_, i) => i !== cls),
        sol: [why, 'Kümeler iç içedir: doğal $\\subset$ tam $\\subset$ rasyonel. İrrasyonel sayılar rasyonel değildir.'],
      });
    },
  ],
};

export default [usKurallari, negatifUs, bilimsel, karekok, karekokIslem, irrasyonel] satisfies Lesson[];
