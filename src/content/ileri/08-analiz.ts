// İleri · Gerçel analiz
import type { Lesson } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, gcd, tex, tr } from '../../core/num';

// ---------------------------------------------------------------- helpers
const DIG = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const TEN = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
/** the last word of a number as it is read aloud */
const lastWord = (x: number): string => {
  const s = tr(Math.abs(x));
  if (s.includes(',')) return DIG[+s[s.length - 1]];
  const n = Math.round(Math.abs(x));
  if (n === 0) return 'sıfır';
  if (n % 10) return DIG[n % 10];
  if (Math.floor(n / 10) % 10) return TEN[Math.floor(n / 10) % 10];
  if (Math.floor(n / 100) % 10) return 'yüz';
  return n % 1e6 ? 'bin' : 'milyon';
};
/** a Turkish case ending after a number, with the apostrophe: ek(4, 'in') = "'ün", ek(6, 'de') = "'da" */
const ek = (x: number, k: 'in' | 'e' | 'de' | 'den' | 'i'): string => {
  const w = lastWord(x);
  const vow = [...w].filter((c) => 'aeıioöuü'.includes(c)).pop() ?? 'e';
  const v2 = 'aıou'.includes(vow) ? 'a' : 'e';
  const v4 = 'aı'.includes(vow) ? 'ı' : 'ou'.includes(vow) ? 'u' : 'ei'.includes(vow) ? 'i' : 'ü';
  const endV = 'aeıioöuü'.includes(w[w.length - 1]);
  const hard = 'fstkçşhp'.includes(w[w.length - 1]);
  const s = k === 'in' ? (endV ? 'n' : '') + v4 + 'n' : k === 'e' ? (endV ? 'y' : '') + v2 : k === 'i' ? (endV ? 'y' : '') + v4 : (hard ? 't' : 'd') + v2 + (k === 'den' ? 'n' : '');
  return "'" + s;
};
/** 1 + 1/2 + … + 1/n as a reduced fraction */
const harmonic = (n: number): [number, number] => {
  let p = 0;
  let q = 1;
  for (let k = 1; k <= n; k++) {
    p = p * k + q;
    q = q * k;
    const g = gcd(p, q);
    p /= g;
    q /= g;
  }
  return [p, q];
};
const H = Array.from({ length: 31 }, (_, n) => (n === 0 ? 0 : harmonic(n)[0] / harmonic(n)[1]));
const round = (x: number, d = 4) => Math.round(x * 10 ** d) / 10 ** d;
/** a number in a formula, in brackets when negative */
const P = (x: number) => (x < 0 ? `(${x})` : `${x}`);

// ---------------------------------------------------------------- Gerçel sayılar ve tamlık
const gercel: Lesson = {
  id: 'ileri-gercel-sayilar',
  goal: 'Üst sınır ve en küçük üst sınır kavramlarını kullanabilir, rasyonel sayılardaki deliği gösterebilir ve $0{,}999\\ldots = 1$ eşitliğini ispatlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Alanı $2$ olan bir karenin kenarını kesirlerle yakala: $1{,}4^2 = 1{,}96$, $1{,}41^2 = 1{,}9881$, $1{,}414^2 = 1{,}999396$.\n\nGittikçe yaklaşıyorsun ama hiçbir kesir tam tutmaz: $\\sqrt{2}$ rasyonel değil. Kesirlerin sayı doğrusunda tam bu noktada bir **delik** mi var?',
      viz: { t: 'geo', pts: { A: [1, 0], B: [2, 1], C: [1, 2], D: [0, 1] }, polys: [{ p: 'ABCD', fill: 'acc' }], segs: [{ s: 'AB', label: '√2' }], texts: [{ at: [1, 1], s: 'alan 2' }], noName: ['A', 'B', 'C', 'D'], axes: true },
    },
    {
      k: 'explain',
      text: '$A$ bir sayı kümesi olsun. $A$\'nın her elemanından büyük ya da ona eşit olan sayıya $A$\'nın bir **üst sınırı** denir.\n\n$A = \\{q \\in \\mathbb{Q} : q > 0, \\; q^2 < 2\\}$ kümesinin üst sınırları çok: $2$, $1{,}5$, $1{,}42$... Peki en küçüğü hangisi?',
      viz: { t: 'numline', min: 0, max: 2, step: 0.25, labelEvery: 2, ranges: [{ from: 0, to: 1.414, openFrom: true, openTo: true, tone: 'info' }], marks: [{ x: 1.414, label: '√2', tone: 'acc' }, { x: 2, label: '2', tone: 'ok' }] },
    },
    {
      k: 'explain',
      text: 'Üst sınırların en küçüğüne **en küçük üst sınır** ya da **supremum** denir: $\\sup A$ ("supremum A" diye okunur).\n\nYukarıdaki $A$ için en küçük üst sınır $\\sqrt{2}$ olurdu. Ama $\\sqrt{2} \\notin \\mathbb{Q}$. Kesirler içinde $A$\'nın en küçük üst sınırı **yoktur**. İşte delik bu. Sürgüyle bir aday $s$ seç.',
      viz: {
        t: 'dyn',
        param: { label: 'Aday $s$', min: 1, max: 2, step: 0.05, value: 1.5 },
        view: (v) => ({ t: 'numline', min: 0, max: 2, step: 0.25, labelEvery: 2, ranges: [{ from: 0, to: 1.4142, openFrom: true, openTo: true, tone: 'info' }], marks: [{ x: round(v, 2), label: 's', tone: 'warn' }] }),
        caption: (v) => {
          const s = round(v, 2);
          return s * s > 2 ? `$s = ${tex(s)}$ üst sınır, çünkü $s^2 > 2$. Ama $1{,}42$ de üst sınır ve daha küçük.` : `$s = ${tex(s)}$ üst sınır değil: $1{,}41 \\in A$ ve $1{,}41 > s$.`;
        },
      },
      rule: 'Tamlık aksiyomu: üstten sınırlı, boş olmayan her gerçel sayı kümesinin $\\mathbb{R}$ içinde bir en küçük üst sınırı vardır.',
    },
    {
      k: 'quiz',
      text: '$A = \\{x : 0 < x < 3\\}$ kümesinin en küçük üst sınırı nedir?',
      viz: { t: 'numline', min: 0, max: 4, step: 0.5, labelEvery: 2, ranges: [{ from: 0, to: 3, openFrom: true, openTo: true, tone: 'info' }] },
      options: ['$2$', 'Yoktur, çünkü $3 \\notin A$', '$3$', '$\\infty$', '$0$'],
      answer: 2,
      why: '$3$ bir üst sınır. $3$\'ten küçük her $s$ için $s$ ile $3$ arasında $A$\'dan bir sayı var; o yüzden $s$ üst sınır olamaz. Supremumun kümede olması gerekmez.',
    },
    {
      k: 'explain',
      text: 'Sonsuz ondalık açılım ne demek? $0{,}999\\ldots$ yazınca şu kümenin en küçük üst sınırını kastederiz:\n\n$$\\{0{,}9; \\; 0{,}99; \\; 0{,}999; \\; \\dots\\}$$\n\nTamlık sayesinde bu sayı vardır. Şimdi hangi sayı olduğunu bulalım.',
      viz: { t: 'plot', x: [0, 7], y: [0.85, 1.03], hlines: [1], pts: [1, 2, 3, 4, 5, 6].map((n) => ({ x: n, y: 1 - 10 ** -n, tone: 'acc' as const })), xLabel: 'n', yLabel: 'kesik' },
      rule: 'Sonsuz ondalık açılım, sonlu kesiklerinin en küçük üst sınırıdır.',
    },
    {
      k: 'example',
      text: 'İspat: $0{,}999\\ldots = 1$. Yani $B = \\{0{,}9; \\; 0{,}99; \\; \\dots\\}$ için $\\sup B = 1$.',
      lines: [
        '$n$ dokuzlu kesik: $1 - 10^{-n}$. Bu $1$\'den küçük: $1$ bir üst sınırdır.',
        '$1$\'den küçük bir $s$ al. Fark $1 - s > 0$.',
        '$10^{-n} < 1 - s$ olacak kadar büyük bir $n$ seç.',
        'O zaman $1 - 10^{-n} > s$: $B$\'de $s$\'yi aşan bir eleman var.',
        '$s$ üst sınır değil. $1$\'den küçük hiçbir sayı üst sınır değil.',
        'En küçük üst sınır $1$: $0{,}999\\ldots = 1$.',
      ],
    },
    {
      k: 'input',
      text: '$A = \\{1 - \\frac{1}{n} : n = 1, 2, 3, \\dots\\}$ kümesinin en küçük üst sınırı kaçtır?',
      viz: { t: 'numline', min: 0, max: 1.25, step: 0.25, marks: [1, 2, 3, 4, 5, 6].map((n) => ({ x: 1 - 1 / n, tone: 'acc' as const })) },
      answer: 1,
      hints: ['İlk elemanlar: $0, \\frac{1}{2}, \\frac{2}{3}, \\frac{3}{4}, \\dots$', '$1$\'den küçük bir $s$ için $1 - \\frac{1}{n} > s$ olan bir $n$ bulunur mu?'],
      solution: 'Her eleman $1$\'den küçük: $1$ üst sınır. $s < 1$ ise $\\frac{1}{n} < 1 - s$ olan $n$ için $1 - \\frac{1}{n} > s$. Supremum $1$, ama $1 \\notin A$.',
    },
    {
      k: 'explain',
      text: 'Tamlık olmasa ne olurdu? $y = x^2 - 2$ eğrisi $x = 1$\'de negatif, $x = 2$\'de pozitif. Arada $x$ eksenini kesmeli.\n\nYalnız kesirleri kullansaydık eğri, eksenden bir **delikten** geçerdi: kesim noktası $\\sqrt{2}$ rasyonel değil. Gerçel sayılarda böyle delik yoktur.',
      viz: { t: 'plot', x: [0, 2.2], y: [-2.5, 3], fns: [{ f: (x) => x * x - 2, label: 'y = x² − 2' }], pts: [{ x: 1.4142, y: 0, label: '√2', tone: 'acc', open: true }] },
      rule: 'Sayı doğrusu deliksizdir: $\\mathbb{R}$ tamdır, $\\mathbb{Q}$ tam değildir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '**En büyük eleman** ile **en küçük üst sınırı** karıştırma. En büyük eleman kümenin içindedir; supremum içinde olmayabilir.\n\n$\\{x : 0 < x < 1\\}$ kümesinin en büyük elemanı yok: her elemandan daha büyüğü var. Ama supremumu var: $1$.',
      viz: { t: 'numline', min: 0, max: 1.2, step: 0.1, labelEvery: 5, ranges: [{ from: 0, to: 1, openFrom: true, openTo: true, tone: 'info' }], jumps: [{ from: 0.7, to: 0.85 }, { from: 0.85, to: 0.95 }] },
    },
    {
      k: 'quiz',
      text: 'Hangi kümenin **kesirler içinde** en küçük üst sınırı yoktur?',
      options: ['$\\{q \\in \\mathbb{Q} : q < 5\\}$', '$\\{q \\in \\mathbb{Q} : q^2 < 9\\}$', '$\\{\\frac{1}{n} : n \\ge 1\\}$', '$\\{q \\in \\mathbb{Q} : q^2 < 3\\}$', '$\\{q \\in \\mathbb{Q} : q \\le 0\\}$'],
      answer: 3,
      why: 'Onun supremumu $\\sqrt{3}$ olurdu, ama $\\sqrt{3}$ rasyonel değil. Ötekilerin supremumları $5$, $3$, $1$ ve $0$: hepsi kesir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1872',
      who: 'Richard Dedekind',
      text: 'Kalkülüs 200 yıl gerçel sayının ne olduğu tam bilinmeden kullanıldı. Dedekind, ders verirken bu boşluğu fark etti.\n\nGerçel sayıyı kesirlerin bir "kesimi" olarak tanımladı ve sayı doğrusunun deliksiz olduğunu ispatladı. Aynı yıl Cantor da başka bir yolla aynı sonuca ulaştı.',
      viz: { t: 'numline', min: 0, max: 3, step: 0.5, ranges: [{ to: 1.4142, openTo: true, tone: 'info' }, { from: 1.4142, openFrom: true, tone: 'ok' }], marks: [{ x: 1.4142, label: '√2', tone: 'acc' }] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Hesap makinesi $\\sqrt{2}$\'yi her adımı bir kesir olan bir yöntemle yaklaşık bulur. Yaklaşımların gerçekten bir sayıya gittiğini tamlık garanti eder.\n- Bilgisayar sayıları sonlu basamakla tutar: $0{,}1 + 0{,}2$ işleminde küçük bir yuvarlama hatası çıkar. Bu hatanın neye göre ölçüldüğünü gerçel sayılar belirler.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Üst sınır: kümenin her elemanından büyük ya da eşit. Supremum: üst sınırların en küçüğü.\n- Tamlık: $\\mathbb{R}$\'de her üstten sınırlı küme bir supremuma sahip; $\\mathbb{Q}$\'da değil.\n- $0{,}999\\ldots = 1$, çünkü $\\sup\\{0{,}9; 0{,}99; \\dots\\} = 1$.\n\nKarıştırma: supremum kümede olmayabilir; en büyük eleman ise hep kümededir.',
    },
  ],
  gens: [
    // supremum of a set
    (r, lv) => {
      const a = r.int(1, 9);
      if (lv === 1) {
        if (r.bool()) {
          const b = r.int(a + 1, a + 9);
          return numQ({
            text: `$A = \\{x : ${a} < x < ${b}\\}$ kümesinin en küçük üst sınırı kaçtır?`,
            ans: b,
            wrong: [a, b - 1, b + 1, b - a],
            sol: [`$${b}$ bir üst sınır.`, `$${b}$${ek(b, 'den')} küçük her $s$ ile $${b}$ arasında $A$\'dan bir sayı var: $s$ üst sınır değil.`, `$\\sup A = ${b}$ (kümede olmasa da).`],
          });
        }
        const b = r.int(1, 5);
        return numQ({
          text: `$A = \\{${a} - \\frac{${b}}{n} : n = 1, 2, 3, \\dots\\}$ kümesinin en küçük üst sınırı kaçtır?`,
          ans: a,
          wrong: [a - b, a + b, a - 1, b],
          positive: false,
          sol: [`Elemanlar $${a - b}$${ek(a - b, 'den')} başlayıp artar ve hep $${a}$${ek(a, 'den')} küçüktür.`, `$\\frac{${b}}{n}$ istenen kadar küçülür: $${a}$${ek(a, 'den')} küçük hiçbir sayı üst sınır değil.`, `$\\sup A = ${a}$`],
        });
      }
      if (lv === 2) {
        const c = r.int(1, 6);
        return numQ({
          text: `$A = \\{${a} + \\frac{${c}}{n} : n = 1, 2, 3, \\dots\\}$ kümesinin en küçük üst sınırı kaçtır?`,
          ans: a + c,
          wrong: [a, a + c / 2, c, a + c + 1],
          sol: [`$n$ büyüdükçe $\\frac{${c}}{n}$ küçülür: elemanlar azalır.`, `En büyük eleman $n = 1$\'de: $${a} + ${c} = ${a + c}$`, `Kümede en büyük eleman varsa supremum odur: $${a + c}$`],
        });
      }
      const plus = r.bool();
      const ans = plus ? a + 0.5 : a + 1;
      return numQ({
        text: `$A = \\{${a} ${plus ? '+' : '-'} \\frac{(-1)^n}{n} : n = 1, 2, 3, \\dots\\}$ kümesinin en küçük üst sınırı kaçtır?`,
        ans,
        wrong: [a, plus ? a + 1 : a + 0.5, a - 1, a + 0.25],
        positive: false,
        sol: [plus ? `İlk elemanlar: $${a - 1}$, $${tex(a + 0.5)}$, $${a} - \\frac{1}{3}$, $${a} + \\frac{1}{4}$, ...` : `İlk elemanlar: $${a + 1}$, $${tex(a - 0.5)}$, $${a} + \\frac{1}{3}$, $${a} - \\frac{1}{4}$, ...`, `$${a}$${ek(a, 'in')} üstündeki elemanlar ${plus ? '$n$ çiftken: $\\frac{1}{2}, \\frac{1}{4}, \\dots$ eklenir' : '$n$ tekken: $1, \\frac{1}{3}, \\dots$ eklenir'}. En büyüğü ilkidir.`, `$\\sup A = ${tex(ans)}$ (kümenin en büyük elemanı).`],
      });
    },
    // repeating decimals
    (r, lv) => {
      if (lv === 1) {
        const d = r.int(1, 8);
        return fracQ({
          text: `$0{,}\\overline{${d}} = 0{,}${d}${d}${d}\\ldots$ sayısı hangi kesre eşittir?`,
          ans: [d, 9],
          wrong: [[d, 10], [d, 99], [d, 90], [d + 1, 9]],
          sol: [`$x = 0{,}\\overline{${d}}$ olsun. $10x = ${d}{,}\\overline{${d}}$`, `Çıkar: $10x - x = ${d}$, $9x = ${d}$`, `$x = ${fr(d, 9)}$`],
        });
      }
      if (lv === 2) {
        const ab = r.int(10, 98);
        return fracQ({
          text: `$0{,}\\overline{${ab}} = 0{,}${ab}${ab}\\ldots$ sayısı hangi kesre eşittir?`,
          ans: [ab, 99],
          wrong: [[ab, 100], [ab, 90], [ab, 999], [ab + 1, 99]],
          sol: [`$x = 0{,}\\overline{${ab}}$. İki basamak tekrar ediyor: $100x = ${ab}{,}\\overline{${ab}}$`, `$100x - x = ${ab}$, $x = \\frac{${ab}}{99}$`, `Sade hâli: $${fr(ab, 99)}$`],
        });
      }
      const a = r.int(1, 8);
      let b = r.int(1, 9);
      if (b === a) b = a === 9 ? 1 : a + 1;
      return fracQ({
        text: `$0{,}${a}\\overline{${b}} = 0{,}${a}${b}${b}${b}\\ldots$ sayısı hangi kesre eşittir?`,
        ans: [10 * a + b - a, 90],
        wrong: [[10 * a + b, 90], [10 * a + b, 99], [10 * a + b, 100], [b, 90]],
        sol: [`$x = 0{,}${a}\\overline{${b}}$. $100x = ${a}${b}{,}\\overline{${b}}$ ve $10x = ${a}{,}\\overline{${b}}$`, `Çıkar: $90x = ${10 * a + b} - ${a} = ${9 * a + b}$`, `$x = \\frac{${9 * a + b}}{90} = ${fr(9 * a + b, 90)}$`],
      });
    },
    // how close is 0,99…9 to 1
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(2, 5);
        return numQ({
          text: `$1 - 0{,}${'9'.repeat(n)}$ farkı kaçtır?`,
          ans: 10 ** -n,
          wrong: [10 ** -(n + 1), 10 ** -(n - 1), 9 * 10 ** -n, 0],
          sol: [`$${n}$ dokuzlu kesik $1 - 10^{-${n}}$ olur.`, `Fark: $10^{-${n}} = ${tex(10 ** -n)}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(2, 8);
        return numQ({
          text: `$1 - 0{,}99\\ldots9$ ($n$ tane $9$) farkının $10^{-${k}}$\'dan **küçük** olması için en az kaç dokuz gerekir?`,
          ans: k + 1,
          wrong: [k, k - 1, k + 2, 2 * k],
          sol: [`Fark $10^{-n}$. İstenen: $10^{-n} < 10^{-${k}}$`, `Bu $n > ${k}$ demektir. $n = ${k}$${ek(k, 'de')} fark tam $10^{-${k}}$, küçük değil.`, `En az $${k + 1}$ dokuz.`],
        });
      }
      const k = r.int(2, 5);
      const c = r.int(2, 9);
      const eps = c * 10 ** -k;
      return numQ({
        text: `$1 - 0{,}99\\ldots9$ ($n$ tane $9$) farkının $${tex(eps)}$${ek(eps, 'den')} küçük olması için en az kaç dokuz gerekir?`,
        ans: k,
        wrong: [k + 1, k - 1, k + 2, c + k],
        sol: [`Fark $10^{-n}$. İstenen: $10^{-n} < ${tex(eps)} = ${c} \\cdot 10^{-${k}}$`, `$n = ${k}$: $10^{-${k}} < ${c} \\cdot 10^{-${k}}$ doğru.`, `$n = ${k - 1}$: $10^{-${k - 1}} = 10 \\cdot 10^{-${k}}$, büyük. En az $${k}$.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Limitin kesin tanımı
const epsilon: Lesson = {
  id: 'ileri-epsilon',
  goal: 'Dizi limitinin ve fonksiyon limitinin ε–δ tanımını okuyabilir, verilen bir ε için uygun $N$ ya da δ bulabilir ve basit bir limiti tanımdan ispatlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\frac{1}{n}$ dizisi $1, \\frac{1}{2}, \\frac{1}{3}, \\dots$ diye gider ve "$0$\'a yaklaşır" deriz. Ama hiçbir terim $0$ olmaz.\n\nÜstelik her terim $-1$\'e de bir öncekinden biraz daha yakın! O hâlde "yaklaşmak" tam olarak ne demek?',
      viz: { t: 'plot', x: [0, 13], y: [-1.3, 1.1], hlines: [-1], pts: Array.from({ length: 12 }, (_, i) => ({ x: i + 1, y: 1 / (i + 1), tone: 'acc' as const })), texts: [{ at: [11.5, -0.8], s: '−1', tone: 'err' }], xLabel: 'n', yLabel: '1/n' },
    },
    {
      k: 'explain',
      text: '$\\varepsilon$ ("epsilon") küçük bir pozitif sayı olsun. $|a_n - L| < \\varepsilon$, "$a_n$ ile $L$ arasındaki uzaklık $\\varepsilon$\'dan küçük" demektir.\n\nSürgüyle $\\varepsilon$\'u küçült. Şeridin dışında kalan terimler hep **sonlu** sayıda: belli bir $N$\'den sonra hepsi içeride.',
      viz: {
        t: 'dyn',
        param: { label: 'ε', min: 0.05, max: 0.5, step: 0.05, value: 0.25 },
        view: (e) => ({
          t: 'plot',
          x: [0, 21],
          y: [-0.6, 1.05],
          hlines: [e, -e],
          vlines: [Math.floor(1 / e + 1e-9) + 0.5],
          pts: Array.from({ length: 20 }, (_, i) => ({ x: i + 1, y: 1 / (i + 1), tone: 1 / (i + 1) < e ? ('ok' as const) : ('err' as const) })),
          xLabel: 'n',
          yLabel: '1/n',
        }),
        caption: (e) => `$\\varepsilon = ${tex(round(e, 2))}$: $n > ${Math.floor(1 / e + 1e-9)}$ olan her terim şeridin içinde.`,
      },
    },
    {
      k: 'explain',
      text: '**Tanım**: $\\lim a_n = L$ demek şudur: her $\\varepsilon > 0$ için öyle bir $N$ vardır ki $n > N$ olan **her** $n$ için $|a_n - L| < \\varepsilon$.\n\nBir oyun gibi düşün: rakibin $\\varepsilon$\'u seçer, ne kadar küçük isterse. Sen her seferinde bir $N$ bulabiliyorsan limit $L$\'dir.',
      viz: {
        t: 'dyn',
        param: { label: 'Terim $n$', min: 1, max: 40, value: 1 },
        view: (n) => ({
          t: 'plot',
          x: [0, 41],
          y: [-0.3, 1.05],
          areas: [{ f: () => 0.1, g: () => -0.1, from: 0, to: 41, tone: 'ok' }],
          pts: Array.from({ length: n }, (_, i) => ({ x: i + 1, y: 1 / (i + 1), tone: 1 / (i + 1) < 0.1 - 1e-12 ? ('ok' as const) : ('err' as const) })),
          xLabel: 'n',
          yLabel: '1/n',
        }),
        caption: (n) => `$\\varepsilon = 0{,}1$. ` + (n <= 10 ? `$a_{${n}} = \\frac{1}{${n}}$ ${n === 10 ? 'tam $0{,}1$: şeridin sınırında, içinde değil' : 'şeridin dışında'}.` : `$a_{${n}} = \\frac{1}{${n}} < 0{,}1$: içeride. $n > 10$ olan her terim içeride; $N = 10$ yeter.`),
        play: true,
      },
      rule: '$\\lim a_n = L$: her $\\varepsilon > 0$ için bir $N$ var; $n > N$ ise $|a_n - L| < \\varepsilon$.',
    },
    {
      k: 'quiz',
      text: '$a_n = \\frac{1}{n}$, $L = 0$, $\\varepsilon = 0{,}01$. Tanıma uyan **en küçük** tam sayı $N$ hangisidir?',
      options: ['$N = 10$', '$N = 99$', '$N = 100$', '$N = 101$', '$N = 50$'],
      answer: 2,
      why: '$n > 100$ ise $\\frac{1}{n} < 0{,}01$. $N = 99$ olmaz: $n = 100$ için $\\frac{1}{100} = 0{,}01$, küçük değil. $N = 101$ de çalışır ama en küçük değil.',
    },
    {
      k: 'example',
      text: 'İspat: $\\lim \\frac{1}{n} = 0$. (Çizimde $\\varepsilon = 0{,}25$.)',
      lines: [
        'Bir $\\varepsilon > 0$ verilsin.',
        '$N$ olarak $\\frac{1}{\\varepsilon}$\'dan büyük ya da eşit bir tam sayı seç. (Tamlıktan gelir: doğal sayılar üstten sınırlı değildir.)',
        '$n > N$ olsun. O zaman $n > \\frac{1}{\\varepsilon}$.',
        'İki yanı ters çevir: $\\frac{1}{n} < \\varepsilon$.',
        '$|\\frac{1}{n} - 0| = \\frac{1}{n} < \\varepsilon$.',
        'Her $\\varepsilon$ için bir $N$ bulduk: limit $0$\'dır.',
      ],
      viz: {
        t: 'plot',
        x: [0, 10.5],
        y: [0, 1.1],
        fns: [{ f: (x) => 1 / x, from: 0.9, tone: 'dim', dash: true }],
        segs: [{ a: [0, 0.25], b: [10.5, 0.25], tone: 'ok', label: 'ε' }],
        vlines: [4],
        pts: Array.from({ length: 10 }, (_, i) => ({ x: i + 1, y: 1 / (i + 1), tone: i + 1 > 4 ? ('ok' as const) : ('acc' as const) })),
        texts: [{ at: [4.9, 0.85], s: 'N = 1/ε = 4', tone: 'fg' }],
        xLabel: 'n',
      },
    },
    {
      k: 'input',
      text: '$a_n = \\frac{2n + 1}{n}$ dizisinin limiti $2$. $\\varepsilon = 0{,}001$ için tanıma uyan en küçük tam sayı $N$ kaçtır?',
      viz: { t: 'plot', x: [0, 21], y: [1.8, 3.2], hlines: [2], pts: Array.from({ length: 20 }, (_, i) => ({ x: i + 1, y: 2 + 1 / (i + 1), tone: 'acc' as const })), texts: [{ at: [19, 1.9], s: 'L = 2', tone: 'ok' }], xLabel: 'n', yLabel: 'aₙ' },
      answer: 1000,
      hints: ['$|a_n - 2|$ farkını sadeleştir.', '$a_n - 2 = \\frac{1}{n}$. $\\frac{1}{n} < 0{,}001$ ne zaman olur?'],
      solution: '$a_n - 2 = \\frac{2n + 1 - 2n}{n} = \\frac{1}{n}$. $\\frac{1}{n} < 0{,}001 \\iff n > 1000$. En küçük $N = 1000$.',
    },
    {
      k: 'explain',
      text: 'Fonksiyonda da aynı oyun. $\\lim_{x \\to a} f(x) = L$: her $\\varepsilon > 0$ için öyle bir $\\delta > 0$ ("delta") vardır ki $0 < |x - a| < \\delta$ ise $|f(x) - L| < \\varepsilon$.\n\nÇıktıda $\\varepsilon$ yakınlık istenir; girdiyi $\\delta$ yakınlıkta tutarak bunu sağlarsın.',
      viz: { t: 'plot', x: [0, 2], y: [1, 5], fns: [{ f: (x) => 2 * x + 1, label: 'y = 2x + 1' }], hlines: [2.6, 3.4], vlines: [0.8, 1.2], pts: [{ x: 1, y: 3, label: '(1, 3)', tone: 'acc' }] },
      rule: '$\\lim_{x \\to a} f(x) = L$: her $\\varepsilon > 0$ için bir $\\delta > 0$ var; $0 < |x - a| < \\delta$ ise $|f(x) - L| < \\varepsilon$.',
    },
    {
      k: 'example',
      text: 'İspat: $\\lim_{x \\to 1} (2x + 1) = 3$. (Çizimde $\\varepsilon = 0{,}4$, $\\delta = 0{,}2$.)',
      lines: [
        'Bir $\\varepsilon > 0$ verilsin. Hedef: $|(2x + 1) - 3| < \\varepsilon$.',
        'Sadeleştir: $|2x - 2| = 2|x - 1|$.',
        '$2|x - 1| < \\varepsilon \\iff |x - 1| < \\frac{\\varepsilon}{2}$.',
        '$\\delta = \\frac{\\varepsilon}{2}$ seç.',
        '$0 < |x - 1| < \\delta$ ise $|f(x) - 3| = 2|x - 1| < 2\\delta = \\varepsilon$.',
      ],
      viz: {
        t: 'dyn',
        param: { label: '$\\varepsilon$', min: 0.1, max: 1, step: 0.1, value: 0.4 },
        view: (v) => {
          const e = round(v, 1);
          return {
            t: 'plot',
            x: [0, 2],
            y: [1, 5],
            areas: [
              { f: () => 3 + e, g: () => 3 - e, from: 0, to: 2, tone: 'ok' },
              { f: () => 5, g: () => 1, from: 1 - e / 2, to: 1 + e / 2, tone: 'info' },
            ],
            fns: [{ f: (x) => 2 * x + 1, label: 'y = 2x + 1', tone: 'acc' }],
            pts: [{ x: 1, y: 3, tone: 'acc' }],
          };
        },
        caption: (v) => `$\\varepsilon = ${tex(round(v, 1))}$, $\\delta = \\frac{\\varepsilon}{2} = ${tex(round(v / 2, 2))}$: dikey şeritteki her $x$ için grafik yatay şeridin içinde.`,
      },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Sözcüklerin sırası önemli: "**her** $\\varepsilon$ için **bir** $N$". $N$, $\\varepsilon$\'a bağlıdır; $\\varepsilon$ küçüldükçe $N$ büyür.\n\n"Bir $N$ var ki her $\\varepsilon$ için..." bambaşka bir cümledir ve dizinin sonunda sabit olmasını ister. $\\frac{1}{n}$ için yanlıştır.',
      viz: { t: 'table', head: ['$\\varepsilon$', '$\\frac{1}{n}$ için en küçük $N$'], rows: [['$0{,}1$', '$10$'], ['$0{,}01$', '$100$'], ['$0{,}001$', '$1000$']] },
    },
    {
      k: 'quiz',
      text: '$f(x) = 5x$, $a = 1$, $L = 5$, $\\varepsilon = 0{,}1$. Tanımda işe yarayan **en büyük** $\\delta$ hangisidir?',
      options: ['$0{,}1$', '$0{,}5$', '$0{,}01$', '$0{,}02$', '$0{,}2$'],
      answer: 3,
      why: '$|5x - 5| = 5|x - 1| < 0{,}1 \\iff |x - 1| < 0{,}02$. $0{,}01$ da çalışır ama en büyük değil. $0{,}1$ ve $0{,}5$, $\\varepsilon$ ile $5$\'i yanlış yerde kullanmaktan gelir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1821 – 1860\'lar',
      who: 'Augustin-Louis Cauchy ve Karl Weierstrass',
      text: 'Newton ve Leibniz "sonsuz küçük" büyüklüklerle çalıştı; bunların ne olduğu belirsizdi. Cauchy 1821\'de kalkülüsü limit kavramı üzerine kurdu.\n\nBugün kullandığımız $\\varepsilon$–$\\delta$ dilini Weierstrass, Berlin\'deki derslerinde tam kesinliğe kavuşturdu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Üretimde tolerans: bir milin çapı $\\varepsilon$ hassasiyetle tutturulacaksa, tezgâh ayarı $\\delta$ hassasiyetle tutulur.\n- GPS alıcısı konumu yaklaşık hesaplarla iyileştirir ve iki tahmin arasındaki fark belli bir $\\varepsilon$\'un altına inince durur.\n- Makine öğrenmesinde eğitim, hata değişimi $\\varepsilon$\'dan küçük olunca durdurulur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Dizi: her $\\varepsilon$ için bir $N$; $n > N$ ise $|a_n - L| < \\varepsilon$.\n- Fonksiyon: her $\\varepsilon$ için bir $\\delta$; $0 < |x - a| < \\delta$ ise $|f(x) - L| < \\varepsilon$.\n- İspat: $|a_n - L|$\'yi sadeleştir, sonra $N$\'yi (ya da $\\delta$\'yı) $\\varepsilon$ cinsinden seç.\n\nKarıştırma: $N$, $\\varepsilon$\'a bağlıdır; tersi değil.',
    },
  ],
  gens: [
    // find N for a given ε
    (r, lv) => {
      if (lv === 1) {
        const m = r.pick([5, 8, 10, 20, 25, 40, 50, 100, 200, 250, 500]);
        return numQ({
          text: `$a_n = \\frac{1}{n}$, $L = 0$, $\\varepsilon = \\frac{1}{${m}}$. "$n > N$ ise $|a_n - L| < \\varepsilon$" koşulunu sağlayan en küçük tam sayı $N$ kaçtır?`,
          ans: m,
          wrong: [m - 1, m + 1, 2 * m, m / 5],
          sol: [`$\\frac{1}{n} < \\frac{1}{${m}} \\iff n > ${m}$`, `$N = ${m - 1}$ olmaz: $n = ${m}$\'te fark tam $\\varepsilon$.`, `En küçük $N = ${m}$`],
        });
      }
      if (lv === 2) {
        const c = r.int(2, 9);
        const k = r.int(1, 3);
        const ans = c * 10 ** k;
        return numQ({
          text: `$a_n = \\frac{${c}}{n}$, $L = 0$, $\\varepsilon = ${tex(10 ** -k)}$. "$n > N$ ise $|a_n - L| < \\varepsilon$" koşulunu sağlayan en küçük tam sayı $N$ kaçtır?`,
          ans,
          wrong: [10 ** k, ans - 1, ans + 1, c * 10 ** (k - 1)],
          sol: [`$\\frac{${c}}{n} < ${tex(10 ** -k)} \\iff n > \\frac{${c}}{${tex(10 ** -k)}} = ${ans}$`, `En küçük $N = ${ans}$`],
        });
      }
      const a = r.int(1, 5);
      const d = r.int(1, 7);
      const b = r.bool() || a - d === 0 ? a + d : a - d;
      const m = r.pick([10, 20, 50, 100]);
      const M = d * m;
      return numQ({
        text: `$a_n = \\frac{${a}n ${b < 0 ? `- ${-b}` : `+ ${b}`}}{n + 1}$ dizisinin limiti $${a}$. $\\varepsilon = \\frac{1}{${m}}$ için "$n > N$ ise $|a_n - ${a}| < \\varepsilon$" koşulunu sağlayan en küçük tam sayı $N$ kaçtır?`,
        ans: M - 1,
        wrong: [M, M + 1, m, M - 2],
        sol: [`$a_n - ${a} = \\frac{${a}n ${b < 0 ? `- ${-b}` : `+ ${b}`} - ${a}n - ${a}}{n + 1} = \\frac{${b - a}}{n + 1}$`, `$\\frac{${d}}{n + 1} < \\frac{1}{${m}} \\iff n + 1 > ${M} \\iff n > ${M - 1}$`, `En küçük $N = ${M - 1}$`],
      });
    },
    // find δ for a given ε
    (r, lv) => {
      const delta = r.pick([0.01, 0.02, 0.05, 0.1, 0.002, 0.005, 0.2]);
      const k = r.int(2, 9);
      const eps = round(k * delta, 6);
      const a = r.int(-3, 4);
      if (lv < 3) {
        const kk = lv === 1 ? k : -k;
        const b = r.int(-5, 5);
        const L = kk * a + b;
        return numQ({
          text: `$f(x) = ${kk}x ${b < 0 ? `- ${-b}` : `+ ${b}`}$, $a = ${a}$, $L = ${L}$, $\\varepsilon = ${tex(eps)}$. "$0 < |x - a| < \\delta$ ise $|f(x) - L| < \\varepsilon$" koşulunu sağlayan **en büyük** $\\delta$ kaçtır?`,
          ans: delta,
          wrong: [eps, round(eps * k, 6), round(delta * 10, 6), round(eps / 2, 6)],
          sol: [`$|f(x) - L| = |${kk}x - ${P(kk * a)}| = ${k}|x - ${a < 0 ? `(${a})` : a}|$`, `$${k}|x - a| < ${tex(eps)} \\iff |x - a| < \\frac{${tex(eps)}}{${k}} = ${tex(delta)}$`, `En büyük $\\delta = ${tex(delta)}$`],
        });
      }
      const kk = r.bool() ? k : -k;
      const L = 2 * kk * a;
      return numQ({
        text: `$f(x) = \\frac{${kk}x^2 ${kk * a * a < 0 ? `+ ${-kk * a * a}` : `- ${kk * a * a}`}}{x ${a < 0 ? `+ ${-a}` : `- ${a}`}}$ ($x \\neq ${a}$), $L = ${L}$, $\\varepsilon = ${tex(eps)}$. $x \\to ${a}$ için "$0 < |x - ${a < 0 ? `(${a})` : a}| < \\delta$ ise $|f(x) - L| < \\varepsilon$" koşulunu sağlayan en büyük $\\delta$ kaçtır?`,
        ans: delta,
        wrong: [eps, round(eps * k, 6), round(eps / (2 * k), 6), round(eps / 2, 6)],
        sol: [`$x \\neq ${a}$ için sadeleştir: $f(x) = ${kk}(x ${a < 0 ? `- ${-a}` : `+ ${a}`})$`, `$|f(x) - ${L}| = ${k}|x - ${a < 0 ? `(${a})` : a}|$`, `$${k}|x - a| < ${tex(eps)} \\iff |x - a| < ${tex(delta)}$`, `En büyük $\\delta = ${tex(delta)}$`],
      });
    },
    // limits of rational sequences
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 9);
        const b = r.nz(-9, 9);
        return numQ({
          text: `$a_n = \\frac{${a}n ${b < 0 ? `- ${-b}` : `+ ${b}`}}{n}$ dizisinin limiti kaçtır?`,
          ans: a,
          wrong: [b, a + b, 0, a * b],
          positive: false,
          sol: [`$a_n = ${a} ${b < 0 ? `- \\frac{${-b}}{n}` : `+ \\frac{${b}}{n}`}$`, `$\\frac{${Math.abs(b)}}{n} \\to 0$, öyleyse limit $${a}$`],
        });
      }
      if (lv === 2) {
        const a = r.nz(-9, 9);
        const c = r.int(2, 9);
        const b = r.int(1, 9);
        const d = r.int(1, 9);
        return fracQ({
          text: `$a_n = \\frac{${a}n + ${b}}{${c}n + ${d}}$ dizisinin limiti kaçtır?`,
          ans: [a, c],
          wrong: [[b, d], [a + b, c + d], [a, d], [b, c]],
          sol: [`Pay ve paydayı $n$\'ye böl: $a_n = \\frac{${a} + ${b}/n}{${c} + ${d}/n}$`, `$\\frac{1}{n} \\to 0$: limit $${fr(a, c)}$`],
        });
      }
      const a = r.int(1, 6);
      let b = r.int(-6, 9);
      if (b === a) b = a + 2;
      const m = r.int(3, 30);
      const d = Math.abs(b - a);
      return fracQ({
        text: `$a_n = \\frac{${a}n ${b < 0 ? `- ${-b}` : `+ ${b}`}}{n + 1}$ dizisinin limiti $${a}$. $n = ${m}$ için $|a_n - ${a}|$ kaçtır?`,
        ans: [d, m + 1],
        wrong: [[d, m], [Math.abs(b), m + 1], [d, m + 2], [b + a, m + 1]],
        sol: [`$a_n - ${a} = \\frac{${b - a}}{n + 1}$`, `$n = ${m}$: $|a_n - ${a}| = \\frac{${d}}{${m + 1}}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sonsuz toplamlar
const DIVERGENT = ['$\\sum \\frac{1}{4n}$', '$\\sum \\frac{1}{n + 5}$', '$\\sum \\frac{n}{n + 1}$', '$\\sum \\frac{1}{\\sqrt{n}}$', '$\\sum (1{,}01)^n$', '$\\sum (-1)^n$'];
const CONVERGENT = ['$\\sum \\frac{1}{n^2}$', '$\\sum \\frac{1}{3^n}$', '$\\sum \\frac{1}{n(n + 1)}$', '$\\sum (0{,}99)^n$', '$\\sum \\frac{1}{2^n}$', '$\\sum \\frac{1}{n^3}$', '$\\sum \\left(-\\frac{1}{2}\\right)^n$'];
const WHY_DIV: Record<string, string> = {
  '$\\sum \\frac{1}{4n}$': 'Harmonik serinin dörtte biridir; harmonik seri ıraksadığı için bu da ıraksar.',
  '$\\sum \\frac{1}{n + 5}$': 'Harmonik serinin ilk $5$ terimi atılmış hâlidir; o da ıraksar.',
  '$\\sum \\frac{n}{n + 1}$': 'Terimler $1$\'e gider, $0$\'a değil: toplam sınırsız büyür.',
  '$\\sum \\frac{1}{\\sqrt{n}}$': '$\\frac{1}{\\sqrt{n}} \\ge \\frac{1}{n}$: harmonik seriden büyük, o da ıraksar.',
  '$\\sum (1{,}01)^n$': 'Oran $1{,}01 > 1$: terimler büyür.',
  '$\\sum (-1)^n$': 'Kısmi toplamlar $-1, 0, -1, 0, \\dots$ diye salınır; terimler $0$\'a gitmez.',
};

/** the unit square cut into 1/2, 1/4, 1/8, ...: the first k pieces as coloured regions */
const halves = (k: number) => {
  let x0 = 0;
  let y0 = 0;
  const out: { f: (x: number) => number; g: (x: number) => number; from: number; to: number; tone: 'acc' | 'info' }[] = [];
  for (let i = 1; i <= k; i++) {
    const tone = i % 2 ? ('acc' as const) : ('info' as const);
    const yb = y0;
    if (i % 2) {
      const m = (x0 + 1) / 2;
      out.push({ f: () => 1, g: () => yb, from: x0, to: m, tone });
      x0 = m;
    } else {
      const m = (y0 + 1) / 2;
      out.push({ f: () => m, g: () => yb, from: x0, to: 1, tone });
      y0 = m;
    }
  }
  return out;
};
const PIECE_TXT: { at: [number, number]; s: string }[] = [
  { at: [0.25, 0.5], s: '1/2' },
  { at: [0.75, 0.25], s: '1/4' },
  { at: [0.625, 0.75], s: '1/8' },
];

const seriler: Lesson = {
  id: 'ileri-seriler',
  goal: 'Bir sonsuz toplamı kısmi toplamların limiti olarak tanımlayabilir, geometrik serinin toplam formülünü ispatlayabilir ve harmonik serinin neden ıraksadığını gösterebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir koşucu yolun yarısını koşar, sonra kalanın yarısını, sonra kalanın yarısını: $\\frac{1}{2} + \\frac{1}{4} + \\frac{1}{8} + \\dots$\n\nSonsuz sayıda parça topluyor. Bu toplam sonsuz mu olur, yoksa bir sayı mı?',
      viz: {
        t: 'dyn',
        param: { label: 'Parça sayısı', min: 1, max: 10, value: 1 },
        view: (k) => ({
          t: 'plot',
          x: [0, 1],
          y: [0, 1],
          bare: true,
          equal: true,
          areas: halves(k),
          segs: [
            { a: [0, 0], b: [1, 0], tone: 'dim' },
            { a: [1, 0], b: [1, 1], tone: 'dim' },
            { a: [1, 1], b: [0, 1], tone: 'dim' },
            { a: [0, 1], b: [0, 0], tone: 'dim' },
          ],
          texts: PIECE_TXT.slice(0, Math.min(k, 3)),
        }),
        caption: (k) => `Alanı $1$ olan kare. İlk $${k}$ parçanın toplamı $1 - \\frac{1}{${2 ** k}}$.`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'İlk $n$ terimin toplamına **kısmi toplam** denir: $S_n$. Sonsuz toplam, kısmi toplamların limitidir.\n\nLimit varsa seri **yakınsak**, yoksa **ıraksak** adını alır. Grafikte $\\frac{1}{2} + \\frac{1}{4} + \\dots$ serisinin kısmi toplamları $1$\'e tırmanıyor.',
      viz: { t: 'chart', kind: 'bar', data: [1, 2, 3, 4, 5, 6].map((n) => ({ label: `S${'₀₁₂₃₄₅₆'[n]}`, value: round(1 - 2 ** -n, 3) })), title: 'Kısmi toplamlar' },
      rule: 'Sonsuz toplam = kısmi toplamların limiti. Limit varsa seri yakınsak, yoksa ıraksaktır.',
    },
    {
      k: 'example',
      text: 'İspat: $|r| < 1$ ise $1 + r + r^2 + \\dots = \\frac{1}{1 - r}$.',
      lines: [
        '$S_n = 1 + r + r^2 + \\dots + r^{n-1}$',
        '$r$ ile çarp: $rS_n = r + r^2 + \\dots + r^n$',
        'Çıkar; ortadaki terimler gider: $S_n - rS_n = 1 - r^n$',
        '$S_n = \\frac{1 - r^n}{1 - r}$',
        '$|r| < 1$ ise $r^n \\to 0$.',
        'Limit: $\\frac{1}{1 - r}$. $r = \\frac{1}{2}$ için $2$; koşucunun toplamı $2 - 1 = 1$.',
      ],
      viz: {
        t: 'table',
        rows: [
          ['$S_n$', '$1$', '$r$', '$r^2$', '$\\dots$', '$r^{n-1}$', ''],
          ['$rS_n$', '', '$r$', '$r^2$', '$\\dots$', '$r^{n-1}$', '$r^n$'],
          [{ s: 'fark', tone: 'fg' }, { s: '$1$', tone: 'ok' }, { s: '$0$', tone: 'dim' }, { s: '$0$', tone: 'dim' }, '$\\dots$', { s: '$0$', tone: 'dim' }, { s: '$-r^n$', tone: 'ok' }],
        ],
      },
    },
    {
      k: 'quiz',
      text: '$1 + \\frac{1}{3} + \\frac{1}{9} + \\frac{1}{27} + \\dots$ kaçtır?',
      options: ['$\\frac{4}{3}$', '$\\frac{3}{2}$', '$3$', '$\\frac{1}{2}$', 'Sonsuzdur'],
      answer: 1,
      why: '$r = \\frac{1}{3}$: $\\frac{1}{1 - 1/3} = \\frac{3}{2}$. $3 = \\frac{1}{r}$ formülü yanlış uygulamaktan, $\\frac{1}{2}$ ise $1$ ile başlayan terimi unutup $\\frac{r}{1 - r}$ almaktan gelir.',
    },
    {
      k: 'explain',
      text: 'Sürgüyle oranı değiştir. $r$, $1$\'e yaklaştıkça kısmi toplamlar daha yavaş tırmanır ve daha yükseğe çıkar. Kesikli çizgi $\\frac{1}{1 - r}$.',
      viz: {
        t: 'dyn',
        param: { label: 'r', min: 0.1, max: 0.8, step: 0.1, value: 0.5 },
        view: (rr) => ({
          t: 'plot',
          x: [0, 16],
          y: [0, 5.5],
          hlines: [1 / (1 - rr)],
          pts: Array.from({ length: 15 }, (_, i) => ({ x: i + 1, y: (1 - rr ** (i + 1)) / (1 - rr), tone: 'acc' as const })),
          xLabel: 'n',
          yLabel: 'Sₙ',
        }),
        caption: (rr) => `$r = ${tex(round(rr, 1))}$: toplam $\\frac{1}{1 - r} = ${tex(round(1 / (1 - rr), 3))}$`,
      },
      rule: 'Geometrik seri: $|r| < 1$ ise $a + ar + ar^2 + \\dots = \\frac{a}{1 - r}$; $|r| \\ge 1$ ise ıraksar.',
    },
    {
      k: 'input',
      text: '$6 + 2 + \\frac{2}{3} + \\frac{2}{9} + \\dots$ toplamı kaçtır?',
      answer: 9,
      hints: ['İlk terim $a = 6$. Oran $r$ kaç?', '$r = \\frac{2}{6} = \\frac{1}{3}$'],
      solution: '$a = 6$, $r = \\frac{1}{3}$: $\\frac{6}{1 - 1/3} = \\frac{6}{2/3} = 9$.',
    },
    {
      k: 'explain',
      text: '**Harmonik seri**: $1 + \\frac{1}{2} + \\frac{1}{3} + \\frac{1}{4} + \\dots$ Terimler $0$\'a gidiyor. Toplam bir sayı mı?\n\nKısmi toplamlar çok yavaş büyür: $S_{30} \\approx 4$. Kesikli eğri $\\ln x + 0{,}58$: kısmi toplamlar logaritma gibi büyür, ama durmaz.',
      viz: { t: 'plot', x: [0, 31], y: [0, 4.5], fns: [{ f: (x) => Math.log(x) + 0.5772, from: 1, dash: true, tone: 'dim', label: 'ln x + 0,58' }], pts: Array.from({ length: 30 }, (_, i) => ({ x: i + 1, y: H[i + 1], tone: 'acc' as const })), xLabel: 'n', yLabel: 'Sₙ' },
    },
    {
      k: 'example',
      text: 'İspat (Oresme): harmonik seri ıraksar. Terimleri gruplara ayır.',
      lines: [
        '$1 + \\frac{1}{2} + \\left(\\frac{1}{3} + \\frac{1}{4}\\right) + \\left(\\frac{1}{5} + \\dots + \\frac{1}{8}\\right) + \\dots$',
        '$\\frac{1}{3} + \\frac{1}{4} > \\frac{1}{4} + \\frac{1}{4} = \\frac{1}{2}$',
        '$\\frac{1}{5} + \\dots + \\frac{1}{8} > 4 \\cdot \\frac{1}{8} = \\frac{1}{2}$',
        'Her grubun $2^{k-1}$ terimi var ve her terim en az $\\frac{1}{2^k}$: grup toplamı en az $\\frac{1}{2}$.',
        'Öyleyse $S_{2^k} \\ge 1 + \\frac{k}{2}$.',
        '$k$ büyüdükçe sınır sonsuza gider: toplam sonlu bir sayı olamaz.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Terimlerin $0$\'a gitmesi yakınsaklık için **yetmez**: harmonik seri kanıt.\n\nTersi ise doğrudur: terimler $0$\'a gitmiyorsa seri kesin ıraksar. Çünkü yakınsak bir seride $a_n = S_n - S_{n-1} \\to L - L = 0$ olur.',
      viz: {
        t: 'dyn',
        param: { label: 'Terim sayısı $n$', min: 1, max: 60, value: 1 },
        view: (n) => {
          const hs: { x: number; y: number; tone: 'acc' | 'info' }[] = [];
          let a = 0;
          let b = 0;
          for (let k = 1; k <= n; k++) {
            a += 1 / k;
            b += 1 / (k * k);
            hs.push({ x: k, y: a, tone: 'acc' }, { x: k, y: b, tone: 'info' });
          }
          return { t: 'plot', x: [0, 61], y: [0, 5], hlines: [Math.PI ** 2 / 6], pts: hs, texts: [{ at: [30, 4.6], s: 'Σ 1/k', tone: 'acc' }, { at: [45, 2.1], s: 'Σ 1/k²', tone: 'info' }], xLabel: 'n', yLabel: 'Sₙ' };
        },
        caption: (n) => {
          let a = 0;
          let b = 0;
          for (let k = 1; k <= n; k++) {
            a += 1 / k;
            b += 1 / (k * k);
          }
          return `$n = ${n}$: $\\sum \\frac{1}{k} \\approx ${tex(round(a, 2))}$, $\\sum \\frac{1}{k^2} \\approx ${tex(round(b, 3))}$`;
        },
        play: true,
      },
      rule: 'Seri yakınsaksa terimleri $0$\'a gider. Tersi yanlış: $\\sum \\frac{1}{n}$ ıraksar.',
    },
    {
      k: 'quiz',
      text: 'Hangisi **ıraksar**?',
      options: ['$\\sum \\frac{1}{2^n}$', '$\\sum \\left(\\frac{2}{3}\\right)^n$', '$\\sum \\frac{1}{n^2}$', '$\\sum \\left(-\\frac{1}{2}\\right)^n$', '$\\sum \\frac{1}{3n}$'],
      answer: 4,
      why: '$\\sum \\frac{1}{3n}$, harmonik serinin üçte biridir ve ıraksar. Üç geometrik seride $|r| < 1$. $\\sum \\frac{1}{n^2}$ yakınsar: değerini zeta dersinde göreceksin.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1350 dolayı',
      who: 'Nicole Oresme',
      text: 'Oresme, harmonik serinin ıraksadığını gruplama yöntemiyle gösterdi. Bu, sonsuz toplamlar üzerine bilinen en eski ispatlardan biridir.\n\nAynı dönemde Hindistan\'da Madhava $\\pi$ için sonsuz toplamlar buldu. Kesin limit tanımı ise ancak 19. yüzyılda geldi.',
      viz: {
        t: 'plot',
        x: [0, 8.5],
        y: [0, 1.1],
        areas: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ f: () => 1 / n, from: n - 1, to: n, tone: n <= 2 ? ('acc' as const) : n <= 4 ? ('info' as const) : ('ok' as const) })),
        segs: [
          { a: [2, 0.25], b: [4, 0.25], tone: 'info', dash: true },
          { a: [4, 0.125], b: [8, 0.125], tone: 'ok', dash: true },
        ],
        texts: [
          { at: [3, 0.48], s: '≥ 1/2', tone: 'info' },
          { at: [6, 0.32], s: '≥ 1/2', tone: 'ok' },
        ],
        xLabel: 'n',
        yLabel: '1/n',
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bir kira ya da kâr payı her yıl aynı oranda azalarak sonsuza dek ödeniyorsa bugünkü değeri bir geometrik seridir.\n- Bilgisayarlar $\\pi$\'nin trilyonlarca basamağını çok hızlı yakınsayan serilerle hesaplar.\n- Ses ve görüntü sıkıştırma, bir sinyali sonsuz bir toplamın ilk terimleriyle saklar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Seri = kısmi toplamların limiti.\n- Geometrik: $|r| < 1$ ise $\\frac{a}{1 - r}$. İspat: $S_n - rS_n = a(1 - r^n)$.\n- Harmonik seri ıraksar: Oresme gruplaması, $S_{2^k} \\ge 1 + \\frac{k}{2}$.\n\nKarıştırma: "terimler $0$\'a gidiyor" ile "seri yakınsak" aynı şey değildir.',
      viz: {
        t: 'table',
        head: ['Seri', 'Terim $\\to 0$?', 'Toplam'],
        rows: [
          ['$\\sum \\frac{1}{2^n}$', 'evet', { s: '$1$', tone: 'ok' }],
          ['$\\sum \\frac{1}{n}$', 'evet', { s: 'ıraksar', tone: 'err' }],
          ['$\\sum (-1)^n$', 'hayır', { s: 'ıraksar', tone: 'err' }],
        ],
      },
    },
  ],
  gens: [
    // geometric series
    (r, lv) => {
      if (lv === 1) {
        const m = r.int(2, 9);
        return fracQ({
          text: `$1 + \\frac{1}{${m}} + \\frac{1}{${m * m}} + \\frac{1}{${m ** 3}} + \\dots$ toplamı kaçtır?`,
          ans: [m, m - 1],
          wrong: [[1, m - 1], [m, m + 1], [m + 1, m], [1, m]],
          sol: [`$r = \\frac{1}{${m}}$, $a = 1$`, `$\\frac{1}{1 - \\frac{1}{${m}}} = \\frac{1}{\\frac{${m - 1}}{${m}}} = ${fr(m, m - 1)}$`],
        });
      }
      let q = r.int(3, 7);
      let p = r.int(1, q - 1);
      while (gcd(p, q) !== 1) {
        q = r.int(3, 7);
        p = r.int(1, q - 1);
      }
      const a = r.int(1, 9);
      if (lv === 2)
        return fracQ({
          text: `$\\sum_{k=0}^{\\infty} ${a} \\cdot \\left(\\frac{${p}}{${q}}\\right)^k = ${a} + ${a} \\cdot \\frac{${p}}{${q}} + \\dots$ toplamı kaçtır?`,
          ans: [a * q, q - p],
          wrong: [[a * q, q + p], [a * p, q - p], [q, q - p], [a * q, p]],
          sol: [`$a = ${a}$, $r = \\frac{${p}}{${q}}$, $|r| < 1$`, `$\\frac{${a}}{1 - \\frac{${p}}{${q}}} = \\frac{${a}}{\\frac{${q - p}}{${q}}} = ${fr(a * q, q - p)}$`],
        });
      return fracQ({
        text: `$\\sum_{k=1}^{\\infty} ${a} \\cdot \\left(-\\frac{${p}}{${q}}\\right)^k$ toplamı kaçtır? (Toplam $k = 1$\'den başlıyor.)`,
        ans: [-a * p, q + p],
        wrong: [[-a * p, q - p], [a * q, q + p], [a * p, q + p], [-a * q, q + p]],
        sol: [`İlk terim ($k = 1$): $-\\frac{${a * p}}{${q}}$, oran $r = -\\frac{${p}}{${q}}$`, `Toplam $= \\frac{\\text{ilk terim}}{1 - r} = \\frac{-${fr(a * p, q)}}{1 + \\frac{${p}}{${q}}} = \\frac{-${fr(a * p, q)}}{\\frac{${q + p}}{${q}}}$`, `$= ${fr(-a * p, q + p)}$`],
      });
    },
    // partial sums
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(2, 7);
        const t = 2 ** n;
        return fracQ({
          text: `$\\frac{1}{2} + \\frac{1}{4} + \\dots + \\frac{1}{${t}}$ kısmi toplamı ($${n}$ terim) kaçtır?`,
          ans: [t - 1, t],
          wrong: [[1, t], [t - 1, t / 2], [2 * t - 1, t], [n, t]],
          sol: [`Koşucu örneği: $${n}$ adımdan sonra yolun $\\frac{1}{${t}}$\'i kalır.`, `$S_{${n}} = 1 - \\frac{1}{${t}} = ${fr(t - 1, t)}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(2, 7);
        const [p, q] = harmonic(n);
        const [p1, q1] = harmonic(n - 1);
        const [p2, q2] = harmonic(n + 1);
        return fracQ({
          text: `Harmonik serinin $${n}$. kısmi toplamı $S_{${n}} = 1 + \\frac{1}{2} + \\dots + \\frac{1}{${n}}$ kaçtır?`,
          ans: [p, q],
          wrong: [[p1, q1], [p2, q2], [n, (n * (n + 1)) / 2], [p + 1, q]],
          sol: [`Ortak payda ile topla: $S_{${n}} = S_{${n - 1}} + \\frac{1}{${n}} = ${fr(p1, q1)} + \\frac{1}{${n}}$`, `$S_{${n}} = ${fr(p, q)}$`],
        });
      }
      const third = r.bool();
      const M = r.pick([10, 50, 100, 500, 1000, 5000, 10000, 100000]);
      let n = 1;
      if (third) while (2 * 3 ** n <= M) n++;
      else while (2 ** n <= M) n++;
      return numQ({
        text: third
          ? `$\\frac{1}{3} + \\frac{1}{9} + \\frac{1}{27} + \\dots = \\frac{1}{2}$. İlk $n$ terimden sonra kalan $\\frac{1}{2 \\cdot 3^n}$\'dir. Kalanın $\\frac{1}{${M}}$\'den küçük olması için en az kaç terim gerekir?`
          : `$\\frac{1}{2} + \\frac{1}{4} + \\dots = 1$. İlk $n$ terimden sonra kalan $\\frac{1}{2^n}$\'dir. Kalanın $\\frac{1}{${M}}$\'den küçük olması için en az kaç terim gerekir?`,
        ans: n,
        wrong: [n - 1, n + 1, Math.round(Math.log10(M)), n + 2],
        sol: third ? [`İstenen: $2 \\cdot 3^n > ${M}$`, `$2 \\cdot 3^{${n - 1}} = ${2 * 3 ** (n - 1)}$, $2 \\cdot 3^{${n}} = ${2 * 3 ** n}$`, `En az $${n}$ terim.`] : [`İstenen: $2^n > ${M}$`, `$2^{${n - 1}} = ${2 ** (n - 1)}$, $2^{${n}} = ${2 ** n}$`, `En az $${n}$ terim.`],
      });
    },
    // divergence: Oresme's bound and tests
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(2, 12);
        return numQ({
          text: `Oresme gruplamasına göre harmonik serinin $S_{${2 ** k}} = S_{2^{${k}}}$ kısmi toplamı en az kaçtır? ($S_{2^k} \\ge 1 + \\frac{k}{2}$ sınırını kullan.)`,
          ans: 1 + k / 2,
          wrong: [k / 2, 1 + k, k, 1 + k / 4],
          sol: [`$1 + \\frac{1}{2}$ ve ardından $${k - 1}$ grup; her grup en az $\\frac{1}{2}$.`, `$S_{2^{${k}}} \\ge 1 + \\frac{${k}}{2} = ${tex(1 + k / 2)}$`],
        });
      }
      if (lv === 2) {
        const M = r.int(3, 20);
        return numQ({
          text: `Oresme sınırı $S_{2^k} \\ge 1 + \\frac{k}{2}$. Bu sınırın $S_{2^k} \\ge ${M}$ olduğunu garanti ettiği en küçük $k$ kaçtır?`,
          ans: 2 * M - 2,
          wrong: [2 * M, M - 1, M, 2 * M - 1],
          sol: [`$1 + \\frac{k}{2} \\ge ${M} \\iff \\frac{k}{2} \\ge ${M - 1} \\iff k \\ge ${2 * M - 2}$`, `En küçük $k = ${2 * M - 2}$. Yani ilk $2^{${2 * M - 2}}$ terim toplamı $${M}$${ek(M, 'i')} geçer.`],
        });
      }
      const right = r.pick(DIVERGENT);
      return mcq({
        text: 'Hangi seri **ıraksar**? ($n = 1, 2, 3, \\dots$)',
        right,
        wrong: r.shuffle(CONVERGENT).slice(0, 4),
        sol: [WHY_DIV[right], 'Ötekiler yakınsar: geometrik olanlarda $|r| < 1$; $\\frac{1}{n(n+1)} = \\frac{1}{n} - \\frac{1}{n+1}$ toplamı $1$; $\\frac{1}{n^2}$ ve $\\frac{1}{n^3}$ yakınsar.'],
      });
    },
  ],
};

// ---------------------------------------------------------------- Taylor serisi
/** Taylor polynomial of sin with the first `terms` non-zero terms */
const sinP = (terms: number) => (x: number) => {
  let s = 0;
  let t = x;
  for (let k = 0; k < terms; k++) {
    s += t;
    t *= (-x * x) / ((2 * k + 2) * (2 * k + 3));
  }
  return s;
};
const sinTex = (terms: number): string => {
  const parts = ['x'];
  for (let k = 1; k < terms; k++) parts.push(`${k % 2 ? '-' : '+'} \\frac{x^{${2 * k + 1}}}{${2 * k + 1}!}`);
  return parts.join(' ');
};
const fct = (n: number): number => (n <= 1 ? 1 : n * fct(n - 1));
/** a polynomial in increasing powers: 3 − 2x + x² */
const upPoly = (c: number[]): string =>
  c
    .map((v, k) => [v, k] as const)
    .filter(([v]) => v !== 0)
    .map(([v, k], i) => {
      const body = k === 0 ? `${Math.abs(v)}` : `${Math.abs(v) === 1 ? '' : Math.abs(v)}${k === 1 ? 'x' : `x^{${k}}`}`;
      return i === 0 ? (v < 0 ? `-${body}` : body) : `${v < 0 ? '-' : '+'} ${body}`;
    })
    .join(' ');

const taylor: Lesson = {
  id: 'ileri-taylor',
  goal: 'Bir fonksiyonun Taylor polinomunu türevlerinden kurabilir, katsayıların neden $\\frac{f^{(k)}(0)}{k!}$ olduğunu açıklayabilir ve $e^x$, $\\sin x$ için yaklaşık değer hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Hesap makinesinin içindeki çip, temelde yalnız toplar ve çarpar. Ama $\\sin 0{,}5$ ya da $e^{0{,}3}$ değerini bir anda verir.\n\nYalnız toplama ve çarpmayla hesaplanan fonksiyonlar **polinomlar**dır. O hâlde soru şu: $\\sin x$ gibi bir fonksiyonu bir polinomla taklit edebilir miyiz?',
      viz: { t: 'plot', x: [-4, 4], y: [-2, 2], fns: [{ f: Math.sin, label: 'y = sin x', tone: 'acc' }, { f: (x) => x - x ** 3 / 6, label: 'y = x − x³/6', tone: 'ok', dash: true }] },
    },
    {
      k: 'explain',
      text: '$e^x$\'i $0$ yakınında taklit et. Önce aynı değer: $1$. Sonra aynı eğim: $1 + x$ (teğet doğru). Sonra aynı bükülme: $1 + x + \\frac{x^2}{2}$.\n\nPolinomun $0$\'daki türevleri fonksiyonunkilerle ne kadar çok eşleşirse, eğriye o kadar uzun süre yapışık kalır.',
      viz: { t: 'plot', x: [-2.5, 2], y: [-1, 6], fns: [{ f: (x) => Math.exp(x), label: 'y = eˣ' }, { f: (x) => 1 + x, tone: 'dim', dash: true, label: '1 + x' }, { f: (x) => 1 + x + (x * x) / 2, tone: 'ok', label: '1 + x + x²/2' }], pts: [{ x: 0, y: 1, tone: 'acc' }] },
    },
    {
      k: 'example',
      text: 'İspat: $P(x) = c_0 + c_1x + c_2x^2 + \\dots$ polinomunun $0$\'daki $k$. türevi $P^{(k)}(0) = k! \\cdot c_k$\'dır. ($f^{(k)}$: $k$. türev.)',
      lines: [
        '$x^k$\'nın türevlerini al: $kx^{k-1}$, sonra $k(k-1)x^{k-2}$, ...',
        '$k$ kez türev alınca: $k(k-1)\\cdots 1 = k!$, sabit bir sayı.',
        'Daha küçük kuvvetler $k$ türevden önce sıfırlanır.',
        'Daha büyük kuvvetlerin türevinde $x$ kalır; $x = 0$\'da sıfırdır.',
        'Geriye yalnız $k! \\cdot c_k$ kalır. Eşleşme $P^{(k)}(0) = f^{(k)}(0)$ ise $c_k = \\frac{f^{(k)}(0)}{k!}$.',
      ],
    },
    {
      k: 'explain',
      text: 'Bu katsayılarla kurulan polinoma $f$\'nin $0$ çevresindeki **Taylor polinomu** denir. Terim sayısı sonsuza giderse **Taylor serisi** olur (tahtada $x^3$\'ün türevleri):\n\n$$\\begin{aligned} f(x) = {} & f(0) + f\'(0)x \\\\ & + \\frac{f\'\'(0)}{2!}x^2 + \\frac{f\'\'\'(0)}{3!}x^3 + \\dots \\end{aligned}$$',
      viz: {
        t: 'table',
        head: ['$k$', '$0$', '$1$', '$2$', '$3$', '$4$'],
        rows: [
          ['$k$. türev', '$x^3$', '$3x^2$', '$6x$', { s: '$6 = 3!$', tone: 'ok' }, '$0$'],
          ['$x = 0$\'da', '$0$', '$0$', '$0$', { s: '$6$', tone: 'ok' }, '$0$'],
        ],
      },
      rule: 'Taylor serisi: $f(x) = \\sum_k \\frac{f^{(k)}(0)}{k!} x^k$. Katsayı $k!$\'e bölünür, çünkü $x^k$\'nın $k$. türevi $k!$\'dir.',
    },
    {
      k: 'quiz',
      text: '$e^x$\'in Taylor serisinde $x^3$\'ün katsayısı kaçtır? ($e^x$\'in her türevi yine $e^x$.)',
      options: ['$\\frac{1}{3}$', '$1$', '$\\frac{1}{6}$', '$3$', '$\\frac{1}{9}$'],
      answer: 2,
      why: '$f\'\'\'(0) = e^0 = 1$ ve $3! = 6$: katsayı $\\frac{1}{6}$. $\\frac{1}{3}$, $k!$ yerine $k$\'ya bölmekten; $1$, hiç bölmemekten gelir.',
    },
    {
      k: 'example',
      text: '$e^x$\'in serisini kur ve $e$\'yi yaklaşık hesapla.',
      lines: [
        'Her türev $e^x$, $0$\'da değeri $1$: $c_k = \\frac{1}{k!}$.',
        '$e^x = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\frac{x^4}{4!} + \\dots$',
        '$x = 1$ koy: $e \\approx 1 + 1 + 0{,}5 + 0{,}1667 + 0{,}0417 + 0{,}0083$',
        'Toplam: $e \\approx 2{,}7167$. Gerçek değer $2{,}71828\\ldots$',
        'Altı terimle ilk iki ondalık basamak doğru. Terimler $k!$ yüzünden çok hızlı küçülür.',
      ],
      viz: {
        t: 'table',
        head: ['$k$', '$\\frac{1}{k!}$', 'Toplam'],
        rows: [0, 1, 2, 3, 4, 5].map((k) => [`$${k}$`, `$${tex(round(1 / fct(k), 4))}$`, `$${tex(round(Array.from({ length: k + 1 }, (_, j) => round(1 / fct(j), 4)).reduce((a, b) => a + b, 0), 4))}$`]),
      },
    },
    {
      k: 'input',
      text: '$e^x \\approx 1 + x + \\frac{x^2}{2}$ yaklaşımıyla $e^{0{,}2}$ kaçtır?',
      viz: { t: 'plot', x: [-1, 1], y: [0, 3], vlines: [0.2], fns: [{ f: (x) => Math.exp(x), label: 'y = eˣ', tone: 'acc' }, { f: (x) => 1 + x + (x * x) / 2, label: '1 + x + x²/2', tone: 'ok', dash: true }] },
      answer: '1,22',
      hints: ['$x = 0{,}2$ koy.', '$\\frac{0{,}04}{2} = 0{,}02$'],
      solution: '$1 + 0{,}2 + 0{,}02 = 1{,}22$. Gerçek değer $1{,}2214\\ldots$: hata yaklaşık bir sonraki terim kadar, $\\frac{0{,}008}{6} \\approx 0{,}0013$.',
    },
    {
      k: 'explain',
      text: '$\\sin$\'in türevleri döngü yapar: $\\sin, \\cos, -\\sin, -\\cos$. $0$\'daki değerleri $0, 1, 0, -1$. Çift kuvvetler düşer:\n\nSürgüyle terim ekle. Her yeni terim, eğriye yapışık bölgeyi biraz daha genişletir.',
      viz: {
        t: 'dyn',
        param: { label: 'Terim sayısı', min: 1, max: 8, value: 2 },
        view: (n) => ({ t: 'plot', x: [-7, 7], y: [-2.5, 2.5], fns: [{ f: Math.sin, label: 'y = sin x', tone: 'dim' }, { f: sinP(n), tone: 'acc' }] }),
        caption: (n) => `$${n}$ terim: $\\sin x \\approx ${n <= 3 ? sinTex(n) : `x - \\frac{x^3}{3!} + \\dots ${n % 2 ? '+' : '-'} \\frac{x^{${2 * n - 1}}}{${2 * n - 1}!}`}$`,
        play: true,
      },
      rule: '$\\sin x = x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\dots$ ve $e^x = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\dots$',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Taylor polinomu $0$ çevresinde iyidir; uzaklaştıkça bozulur. Sürgüdeki çizimde polinom bir yerden sonra eğriden kopar.\n\nHatanın büyüklüğü kabaca **ilk atılan terim** kadardır. $\\sin 0{,}5 \\approx 0{,}5 - \\frac{0{,}5^3}{6}$ için hata yaklaşık $\\frac{0{,}5^5}{120} \\approx 0{,}0003$.',
      viz: { t: 'plot', x: [-4, 4], y: [-2, 2], area: { f: Math.sin, g: (x) => x - x ** 3 / 6, from: -4, to: 4, tone: 'err' }, fns: [{ f: Math.sin, label: 'y = sin x', tone: 'acc' }, { f: (x) => x - x ** 3 / 6, label: 'y = x − x³/6', tone: 'ok', dash: true }] },
    },
    {
      k: 'quiz',
      text: '$\\cos x$\'in türevleri: $\\cos, -\\sin, -\\cos, \\sin$. Taylor serisinin ilk iki sıfırdan farklı terimi hangisidir?',
      options: ['$x - \\frac{x^3}{6}$', '$1 + \\frac{x^2}{2}$', '$1 - x^2$', '$1 - \\frac{x}{2}$', '$1 - \\frac{x^2}{2}$'],
      answer: 4,
      why: '$0$\'daki değerler $1, 0, -1, 0$: $c_0 = 1$, $c_2 = \\frac{-1}{2!} = -\\frac{1}{2}$. $x - \\frac{x^3}{6}$ sinüsündür. $1 + \\frac{x^2}{2}$ işaret hatası, $1 - x^2$ ise $2!$\'e bölmeyi unutmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1400 dolayı – 1715',
      who: 'Madhava ve Brook Taylor',
      text: 'Hindistan\'da Kerala okulundan Madhava, sinüs ve kosinüs için sonsuz toplamlar buldu. Avrupa\'da Newton ve Gregory de benzer seriler kullandı.\n\nTaylor 1715\'te genel yöntemi yayımladı: türevlerden polinom kurmak. $0$ çevresindeki özel hâline sonradan Maclaurin serisi de denildi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bilgisayar kütüphaneleri $\\sin$, $e^x$, $\\ln$ değerlerini çoğunlukla kısa polinomlarla hesaplar; önce açıyı küçük bir aralığa indirir.\n- Fizikte sarkaç: küçük açıda $\\sin \\theta \\approx \\theta$ alınır; salınım süresi formülü buradan çıkar.\n- GPS uydularının saat düzeltmesinde göreliliğin formülleri Taylor ile sadeleştirilir.',
      viz: { t: 'plot', x: [0, 1.6], y: [0, 1.6], equal: true, fns: [{ f: (x) => x, label: 'y = θ', tone: 'ok', dash: true }, { f: Math.sin, label: 'y = sin θ', tone: 'acc' }], xLabel: 'θ', legend: 'br' },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Taylor katsayısı: $c_k = \\frac{f^{(k)}(0)}{k!}$. Neden: $x^k$\'nın $k$. türevi $k!$.\n- $e^x = \\sum \\frac{x^k}{k!}$, $\\sin x = x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\dots$\n- Yaklaşım $0$ yakınında iyi; hata kabaca ilk atılan terim.\n\nKarıştırma: katsayı $k!$\'e bölünür, $k$\'ya değil.',
    },
  ],
  gens: [
    // Taylor coefficients
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(2, 6);
        return fracQ({
          text: `$e^x$\'in Taylor serisinde $x^{${k}}$ teriminin katsayısı kaçtır?`,
          ans: [1, fct(k)],
          wrong: [[1, k], [1, fct(k - 1)], [k, 1], [1, fct(k + 1)]],
          sol: [`$e^x$\'in $${k}$. türevi $e^x$; $0$\'da değeri $1$.`, `Katsayı: $\\frac{1}{${k}!} = ${fr(1, fct(k))}$`],
        });
      }
      const a = r.int(2, 3);
      if (lv === 2) {
        const k = r.int(2, 5);
        return fracQ({
          text: `$e^{${a}x}$ fonksiyonunun Taylor serisinde $x^{${k}}$ teriminin katsayısı kaçtır?`,
          ans: [a ** k, fct(k)],
          wrong: [[a ** k, k], [a, fct(k)], [1, fct(k)], [a * k, fct(k)]],
          sol: [`$e^{${a}x}$\'in $${k}$. türevi $${a}^{${k}} e^{${a}x}$; $0$\'da $${a ** k}$.`, `Katsayı: $\\frac{${a ** k}}{${k}!} = \\frac{${a ** k}}{${fct(k)}} = ${fr(a ** k, fct(k))}$`],
        });
      }
      const k = r.pick([3, 5, 7]);
      const sg = ((k - 1) / 2) % 2 ? -1 : 1;
      return fracQ({
        text: `$\\sin(${a}x)$ fonksiyonunun Taylor serisinde $x^{${k}}$ teriminin katsayısı kaçtır?`,
        ans: [sg * a ** k, fct(k)],
        wrong: [[-sg * a ** k, fct(k)], [sg * a ** k, k], [sg * a, fct(k)], [sg, fct(k)]],
        sol: [`$\\sin u = u - \\frac{u^3}{3!} + \\frac{u^5}{5!} - \\dots$; $u = ${a}x$ koy.`, `$x^{${k}}$ terimi: $${sg < 0 ? '-' : ''}\\frac{(${a}x)^{${k}}}{${k}!} = ${sg < 0 ? '-' : ''}\\frac{${a ** k}}{${fct(k)}}x^{${k}}$`, `Katsayı: $${fr(sg * a ** k, fct(k))}$`],
      });
    },
    // evaluating Taylor polynomials
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(2, 5);
        const S = (m: number): [number, number] => [Array.from({ length: m + 1 }, (_, k) => fct(m) / fct(k)).reduce((x, y) => x + y, 0), fct(m)];
        return fracQ({
          text: `$e^x \\approx 1 + x + \\frac{x^2}{2!} + \\dots + \\frac{x^{${n}}}{${n}!}$ yaklaşımıyla $e$ ($x = 1$) için hangi kesir bulunur?`,
          ans: S(n),
          wrong: [S(n - 1), S(n + 1), [n + 1, 1], [S(n)[0] + 1, S(n)[1]]],
          sol: [`$1 + 1 + ${Array.from({ length: n - 1 }, (_, k) => `\\frac{1}{${fct(k + 2)}}`).join(' + ')}$`, `Ortak payda $${fct(n)}$: $${fr(...S(n))}$`],
        });
      }
      const m = r.int(2, 5);
      if (lv === 2)
        return fracQ({
          text: `$e^x \\approx 1 + x + \\frac{x^2}{2}$ yaklaşımıyla $e^{1/${m}}$ için hangi değer bulunur?`,
          ans: [2 * m * m + 2 * m + 1, 2 * m * m],
          wrong: [[m * m + m + 1, m * m], [m + 1, m], [6 * m ** 3 + 6 * m * m + 3 * m + 1, 6 * m ** 3], [4 * m * m + 2 * m + 1, 4 * m * m]],
          sol: [`$x = \\frac{1}{${m}}$: $1 + \\frac{1}{${m}} + \\frac{1}{2 \\cdot ${m * m}}$`, `Ortak payda $${2 * m * m}$: $\\frac{${2 * m * m} + ${2 * m} + 1}{${2 * m * m}} = ${fr(2 * m * m + 2 * m + 1, 2 * m * m)}$`],
        });
      return fracQ({
        text: `$\\sin x \\approx x - \\frac{x^3}{6}$ yaklaşımıyla $\\sin \\frac{1}{${m}}$ için hangi değer bulunur?`,
        ans: [6 * m * m - 1, 6 * m ** 3],
        wrong: [[3 * m * m - 1, 3 * m ** 3], [6 * m * m + 1, 6 * m ** 3], [2 * m - 1, 2 * m * m], [1, m]],
        sol: [`$x = \\frac{1}{${m}}$, $x^3 = \\frac{1}{${m ** 3}}$`, `$\\frac{1}{${m}} - \\frac{1}{${6 * m ** 3}} = \\frac{${6 * m * m} - 1}{${6 * m ** 3}} = ${fr(6 * m * m - 1, 6 * m ** 3)}$`],
      });
    },
    // derivatives from the Taylor polynomial
    (r, lv) => {
      const k = lv === 1 ? 2 : lv === 2 ? 3 : r.int(4, 5);
      const c = Array.from({ length: k + 2 }, () => r.int(-6, 6));
      c[k] = r.nz(-6, 6);
      c[0] = r.int(1, 6);
      const ans = fct(k) * c[k];
      return numQ({
        text: `$f$ fonksiyonunun $0$ çevresindeki Taylor polinomu $${upPoly(c)} + \\dots$ ise $f^{(${k})}(0)$ kaçtır? ($f^{(${k})}$: $${k}$. türev)`,
        ans,
        wrong: [c[k], k * c[k], fct(k + 1) * c[k], -ans],
        positive: false,
        sol: [`$x^{${k}}$ teriminin katsayısı $c_{${k}} = \\frac{f^{(${k})}(0)}{${k}!}$`, `$c_{${k}} = ${c[k]}$, öyleyse $f^{(${k})}(0) = ${k}! \\cdot ${P(c[k])} = ${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- e ve π
const TRANS = ['$\\pi$', '$e$', '$2\\pi$', '$\\pi^2$', '$e^2$', '$\\pi + 1$', '$\\sqrt{\\pi}$', '$3e$', '$\\frac{\\pi}{2}$'];
const ALG = ['$\\sqrt{2}$', '$\\sqrt[3]{5}$', '$1 + \\sqrt{3}$', '$\\frac{22}{7}$', '$\\sqrt{2} + \\sqrt{3}$', '$\\frac{1 + \\sqrt{5}}{2}$', '$0{,}\\overline{3}$'];
const ALG_TRICKY = ['$\\sqrt{3 + 2\\sqrt{2}}$', '$\\sqrt[3]{2} + 1$', '$\\sqrt{2} \\cdot \\sqrt{8}$', '$\\cos 60^\\circ$', '$\\sqrt[5]{7}$', '$i$ (sanal birim)'];
const ALG_WHY: Record<string, string> = {
  '$\\sqrt{3 + 2\\sqrt{2}}$': '$(1 + \\sqrt{2})^2 = 3 + 2\\sqrt{2}$: sayı $1 + \\sqrt{2}$, kökü olduğu denklem $x^2 - 2x - 1 = 0$.',
  '$\\sqrt[3]{2} + 1$': '$x = \\sqrt[3]{2} + 1$ ise $(x - 1)^3 = 2$: tam sayı katsayılı bir denklem.',
  '$\\sqrt{2} \\cdot \\sqrt{8}$': '$\\sqrt{16} = 4$: rasyonel, dolayısıyla cebirsel ($x - 4 = 0$).',
  '$\\cos 60^\\circ$': '$\\cos 60^\\circ = \\frac{1}{2}$: $2x - 1 = 0$ denkleminin kökü.',
  '$\\sqrt[5]{7}$': '$x^5 - 7 = 0$ denkleminin kökü.',
  '$i$ (sanal birim)': '$x^2 + 1 = 0$ denkleminin kökü. Cebirsel sayı karmaşık da olabilir.',
};
/** a·√m as LaTeX */
const rt = (a: number, m: number) => (m === 1 ? `${a}` : `${a === 1 ? '' : a}\\sqrt{${m}}`);
/** perimeters of the regular n-gons inside and outside a circle of diameter d, as [a, m] = a√m */
const PER: Record<number, { in: (d: number) => [number, number]; out: (d: number) => [number, number] }> = {
  3: { in: (d) => [(3 * d) / 2, 3], out: (d) => [3 * d, 3] },
  4: { in: (d) => [2 * d, 2], out: (d) => [4 * d, 1] },
  6: { in: (d) => [3 * d, 1], out: (d) => [2 * d, 3] },
};
const polyPts = (n: number, rad: number, name: string): Record<string, [number, number]> => {
  const out: Record<string, [number, number]> = {};
  for (let k = 0; k < n; k++) {
    const t = Math.PI / 2 + (2 * Math.PI * k) / n;
    out[`${name}${k + 1}`] = [round(rad * Math.cos(t), 4), round(rad * Math.sin(t), 4)];
  }
  return out;
};

const ePi: Lesson = {
  id: 'ileri-e-pi',
  goal: '$e$ sayısını bileşik faizin limiti olarak, $\\pi$\'yi Arşimet\'in çokgenleriyle tanıyabilir; cebirsel ve aşkın sayıyı ayırt edebilir ve çemberi kareleştirmenin neden imkânsız olduğunu açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bankaya $1$ lira yatır; yıllık faiz yüzde $100$. Yıl sonunda $2$ lira.\n\nFaiz altı ayda bir yüzde $50$ eklenirse: $1{,}5^2 = 2{,}25$. Ayda bir eklenirse daha çok olur. Her saniye eklense? Para sınırsız mı büyür?',
      viz: { t: 'chart', kind: 'bar', title: 'Yıl sonu tutarı (lira)', data: [1, 2, 12, 365].map((n) => ({ label: `yılda ${n}`, value: round((1 + 1 / n) ** n, 3) })) },
    },
    {
      k: 'explain',
      text: 'Yıl $n$ parçaya bölünürse yıl sonu tutarı $\\left(1 + \\frac{1}{n}\\right)^n$ olur. Sürgüyle $n$\'yi büyüt: tutar artar ama bir sınırı geçmez.\n\nBu sınıra $e$ denir: $e = 2{,}71828\\ldots$ Taylor serisinden de aynı sayı çıkar: $e = 1 + 1 + \\frac{1}{2!} + \\frac{1}{3!} + \\dots$',
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 2, max: 62, step: 3, value: 2 },
        play: true,
        view: (n) => ({ t: 'plot', x: [0, 64], y: [1.8, 2.9], fns: [{ f: (x) => (1 + 1 / x) ** x, from: 1, tone: 'dim' }], hlines: [Math.E], pts: [{ x: n, y: (1 + 1 / n) ** n, tone: 'acc' }], xLabel: 'n' }),
        caption: (n) => `$\\left(1 + \\frac{1}{${n}}\\right)^{${n}} \\approx ${tex(round((1 + 1 / n) ** n, 4))}$; kesikli çizgi $e \\approx 2{,}7183$`,
      },
      rule: '$e = \\lim_{n \\to \\infty} \\left(1 + \\frac{1}{n}\\right)^n = 2{,}71828\\ldots$',
    },
    {
      k: 'quiz',
      text: 'Faiz yılda $4$ kez eklenirse (her seferinde yüzde $25$), $1$ lira yıl sonunda kaç lira olur?',
      options: ['$2{,}25$', '$2{,}44$ dolayı', '$2{,}72$ dolayı', '$5$', '$2$'],
      answer: 1,
      why: '$1{,}25^4 = 1{,}5625^2 \\approx 2{,}4414$. $2$ basit faizdir; $2{,}72$ sürekli faizin sınırı $e$; $5 = 1 + 4$ ise yüzdeleri toplamaktır.',
    },
    {
      k: 'explain',
      text: '**$\\pi$**: çapı $1$ olan çemberin çevresi. Arşimet bu sayıyı iki çokgenin arasına sıkıştırdı. Çemberin içine çizilen düzgün çokgenin çevresi $\\pi$\'den küçük, dışına çizileninki büyüktür.\n\nSürgüyle kenar sayısını artır: iki çevre birbirine yaklaşır.',
      viz: {
        t: 'dyn',
        param: { label: 'kenar sayısı', min: 4, max: 24, step: 2, value: 6 },
        view: (n) => {
          const pts = { O: [0, 0] as [number, number], ...polyPts(n, 1, 'P'), ...polyPts(n, 1 / Math.cos(Math.PI / n), 'Q') };
          return {
            t: 'geo',
            pts,
            circles: [{ c: 'O', r: 1, tone: 'acc' }],
            polys: [
              { p: Array.from({ length: n }, (_, k) => `Q${k + 1}`).join(''), tone: 'dim' },
              { p: Array.from({ length: n }, (_, k) => `P${k + 1}`).join(''), fill: 'info' },
            ],
            hide: Object.keys(pts),
          };
        },
        caption: (n) => `Çap $1$: $${tex(round(n * Math.sin(Math.PI / n), 4))} < \\pi < ${tex(round(n * Math.tan(Math.PI / n), 4))}$`,
      },
      rule: 'Çapı $1$ olan çemberde: iç düzgün çokgenin çevresi $< \\pi <$ dış düzgün çokgenin çevresi.',
    },
    {
      k: 'example',
      text: 'İspat: $\\pi > 3$. Çapı $1$ olan çemberin içine düzgün altıgen çiz.',
      lines: [
        'Merkezi altı köşeye birleştir: $6$ eş üçgen, tepe açıları $\\frac{360^\\circ}{6} = 60^\\circ$.',
        'Her üçgenin iki kenarı yarıçap, $\\frac{1}{2}$: ikizkenar, taban açıları da $60^\\circ$.',
        'Üçgenler eşkenar: altıgenin kenarı $\\frac{1}{2}$.',
        'Altıgenin çevresi $6 \\cdot \\frac{1}{2} = 3$.',
        'İki köşe arasındaki en kısa yol doğru parçasıdır; yay daha uzundur.',
        'Öyleyse çember çevresi $\\pi > 3$.',
      ],
    },
    {
      k: 'input',
      text: 'Çapı $1$ olan çemberin dışına bir kare çiziliyor (kenarları çembere teğet). Karenin çevresi kaçtır? (Bu, $\\pi$ için bir üst sınırdır.)',
      viz: { t: 'geo', pts: { O: [0, 0], A: [-0.5, -0.5], B: [0.5, -0.5], C: [0.5, 0.5], D: [-0.5, 0.5], E: [-0.5, 0], F: [0.5, 0] }, circles: [{ c: 'O', r: 0.5, tone: 'acc' }], polys: [{ p: 'ABCD', tone: 'info' }], segs: [{ s: 'EF', label: 'çap 1', tone: 'ok' }], noName: ['O', 'A', 'B', 'C', 'D', 'E', 'F'] },
      answer: 4,
      hints: ['Karenin kenarı, çemberin çapına eşittir.'],
      solution: 'Kenar $1$, çevre $4$. Yani $\\pi < 4$. Arşimet $96$ kenarlı çokgenlerle $\\frac{223}{71} < \\pi < \\frac{22}{7}$ buldu.',
    },
    {
      k: 'explain',
      text: 'Tam sayı katsayılı, sıfır olmayan bir polinomun kökü olan sayıya **cebirsel** denir. $\\sqrt{2}$, $x^2 - 2 = 0$\'ın köküdür; $\\frac{3}{4}$, $4x - 3 = 0$\'ın.\n\nHiçbir böyle polinomun kökü olmayan sayıya **aşkın** denir. $e$ ve $\\pi$ aşkındır. Tahtada aşkın sayılar ayrı renkte.',
      viz: { t: 'numline', min: 0, max: 4, step: 0.5, labelEvery: 2, marks: [{ x: 0.75, label: '3/4', tone: 'info' }, { x: Math.SQRT2, label: '√2', tone: 'info' }, { x: Math.E, label: 'e', tone: 'acc' }, { x: Math.PI, label: 'π', tone: 'acc' }] },
      rule: 'Cebirsel sayı: tam sayı katsayılı bir polinomun kökü. Aşkın sayı: hiçbirinin kökü değil. $e$ ve $\\pi$ aşkındır.',
    },
    {
      k: 'quiz',
      text: 'Hangisi aşkın **değildir**?',
      options: ['$\\pi$', '$e$', '$\\sqrt{2} + \\sqrt{3}$', '$2\\pi$', '$e^2$'],
      answer: 2,
      why: '$x = \\sqrt{2} + \\sqrt{3}$ ise $x^2 = 5 + 2\\sqrt{6}$, $(x^2 - 5)^2 = 24$: $x^4 - 10x^2 + 1 = 0$. Cebirsel. $2\\pi$ cebirsel olsaydı $\\pi$ da olurdu; $e^2$ için de aynısı.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Her irrasyonel sayı aşkın değildir: $\\sqrt{2}$ irrasyonel ama cebirseldir.\n\nTersi doğrudur: her aşkın sayı irrasyoneldir, çünkü $\\frac{p}{q}$ sayısı $qx - p = 0$\'ın köküdür. Bilinmeyenler de var: $\\pi + e$\'nin aşkın, hatta irrasyonel olup olmadığı **henüz bilinmiyor**.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], C: [-1.2, -0.1], D: [-1.8, -0.2] },
        ellipses: [
          { c: 'O', rx: 4, ry: 2.4, tone: 'dim' },
          { c: 'C', rx: 2.4, ry: 1.9, fill: 'info', tone: 'info' },
          { c: 'D', rx: 1.1, ry: 0.85, fill: 'ok', tone: 'ok' },
        ],
        texts: [
          { at: [-1.8, 0.15], s: 'ℚ: 3/4', tone: 'ok' },
          { at: [-1.2, 1.25], s: 'cebirsel', tone: 'info' },
          { at: [0.25, -0.75], s: '√2', tone: 'info' },
          { at: [2.6, 0.6], s: 'aşkın', tone: 'acc' },
          { at: [2.6, -0.2], s: 'π, e', tone: 'acc' },
          { at: [3.2, 1.9], s: 'ℝ', tone: 'dim' },
        ],
        hide: ['O', 'C', 'D'],
      },
    },
    {
      k: 'example',
      text: 'İspat taslağı: Cetvel ve pergelle, alanı yarıçapı $1$ olan daireninkine eşit bir kare çizilemez.',
      lines: [
        'Cetvel ve pergel, $1$ uzunluğundan başlayıp yalnız dört işlem ve karekök alma yapabilir.',
        'Böyle çizilen her uzunluk cebirseldir: karekökler sırayla kare alınarak yok edilir, geriye tam sayı katsayılı bir denklem kalır.',
        'Dairenin alanı $\\pi$. Kare için kenar $\\sqrt{\\pi}$ gerekir.',
        '$\\sqrt{\\pi}$ çizilebilseydi cebirsel olurdu; o zaman $\\pi = (\\sqrt{\\pi})^2$ de cebirsel olurdu.',
        'Ama $\\pi$ aşkındır (Lindemann). Çelişki: böyle bir kare çizilemez.',
      ],
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1873 – 1882',
      who: 'Charles Hermite ve Ferdinand von Lindemann',
      text: 'Hermite 1873\'te $e$\'nin aşkın olduğunu kanıtladı. Lindemann 1882\'de onun yöntemini geliştirerek $\\pi$\'nin de aşkın olduğunu gösterdi.\n\nBöylece Antik Yunan\'dan beri sorulan "çemberi kareleştirme" problemi kapandı: imkânsızdır.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], R: [1, 0], A: [1.5, -0.8862], B: [3.2725, -0.8862], C: [3.2725, 0.8862], D: [1.5, 0.8862] },
        circles: [{ c: 'O', r: 1, fill: 'acc', tone: 'acc' }],
        polys: [{ p: 'ABCD', fill: 'warn', tone: 'warn' }],
        segs: [{ s: 'OR', label: '1', tone: 'ok' }, { s: 'AB', label: '√π ?', tone: 'warn' }],
        texts: [{ at: [0, -0.45], s: 'alan π' }, { at: [2.386, 0], s: 'alan π' }],
        noName: ['O', 'R', 'A', 'B', 'C', 'D'],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bankalar sürekli bileşik faizi $e^{rt}$ ile hesaplar.\n- İlacın kandan atılması ve radyoaktif bozunma $e^{-kt}$ eğrisini izler; karbon ile yaş tayini bunu kullanır.\n- Bilgisayarlar $\\pi$\'yi yaklaşık $16$ anlamlı basamakla saklar; uydu yörüngesi gibi mühendislik hesapları için fazlasıyla yeterlidir.',
      viz: { t: 'plot', x: [0, 4.5], y: [0, 1.1], fns: [{ f: (t) => Math.exp(-Math.LN2 * t), label: 'y = e⁻ᵏᵗ', tone: 'acc' }], pts: [{ x: 1, y: 0.5, label: '1/2', tone: 'acc' }, { x: 2, y: 0.25, label: '1/4', tone: 'acc' }, { x: 3, y: 0.125, label: '1/8', tone: 'acc' }], xLabel: 't', yLabel: 'kalan', legend: 'tr' },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $e = \\lim (1 + \\frac{1}{n})^n$: bileşik faizin sınırı.\n- $\\pi$, iç ve dış çokgenlerin çevreleri arasında sıkışır (Arşimet).\n- $e$ (Hermite 1873) ve $\\pi$ (Lindemann 1882) aşkındır; bu yüzden çember kareleştirilemez.\n\nKarıştırma: **irrasyonel** kesir olarak yazılamaz; **aşkın** hiçbir tam sayı katsayılı denklemin kökü değildir.',
    },
  ],
  gens: [
    // compound interest and the limit
    (r, lv) => {
      if (lv < 3) {
        const opts: [number, number][] = lv === 1 ? [[20, 2], [40, 2], [10, 2], [60, 2], [80, 2], [100, 2]] : [[40, 4], [60, 3], [30, 3], [20, 4], [120, 3], [80, 4]];
        const [pc, n] = r.pick(opts);
        const P = r.pick([1000, 2000, 5000, 10000]);
        const f = 1 + pc / 100 / n;
        const amt = round(P * f ** n, 4);
        return numQ({
          text: `${r.pick(['Ali', 'Ece', 'Can', 'Elif', 'Deniz'])} bankaya $${tex(P)}$ TL yatırıyor. Yıllık faiz yüzde $${pc}$; faiz yılda $${n}$ kez, her seferinde yüzde $${tex(pc / n)}$ olarak ekleniyor. Yıl sonunda kaç TL olur?`,
          ans: amt,
          unit: 'TL',
          wrong: [round(P * (1 + pc / 100), 4), round(P * f ** (n - 1), 4), round(P * f ** (n + 1), 4), round(P * (1 + pc / 100) ** n, 4)],
          sol: [`Her eklemede tutar $${tex(f)}$ ile çarpılır.`, `$${tex(P)} \\cdot ${tex(f)}^{${n}} = ${tex(amt)}$`],
        });
      }
      const a = r.int(1, 6);
      const b = r.int(2, 5);
      return numQ({
        text: `$\\lim_{n \\to \\infty} \\left(1 + \\frac{${a}}{n}\\right)^{${b}n} = e^k$ ise $k$ kaçtır?`,
        ans: a * b,
        wrong: [a + b, a, b, a * b + 1],
        sol: [`$m = \\frac{n}{${a}}$ koy: $\\left(1 + \\frac{${a}}{n}\\right)^{n} = \\left(\\left(1 + \\frac{1}{m}\\right)^{m}\\right)^{${a}} \\to e^{${a}}$`, `Üs $${b}$ ile çarpılır: $(e^{${a}})^{${b}} = e^{${a * b}}$`, `$k = ${a * b}$`],
      });
    },
    // Archimedes' polygons
    (r, lv) => {
      const d = r.pick([2, 4, 6, 8, 10]);
      if (lv < 3) {
        const n = lv === 1 ? r.pick([4, 6]) : r.pick([3, 4, 6]);
        const inside = r.bool();
        const all: [number, 'in' | 'out'][] = [3, 4, 6].flatMap((m) => [[m, 'in'], [m, 'out']] as [number, 'in' | 'out'][]);
        const val = (m: number, w: 'in' | 'out') => {
          const [a, s] = PER[m][w](d);
          return `$${rt(a, s)}$`;
        };
        const right = val(n, inside ? 'in' : 'out');
        const swapped = val(n, inside ? 'out' : 'in');
        const rest = r.shuffle(all.filter(([m, w]) => !(m === n)).map(([m, w]) => val(m, w)));
        const names: Record<number, string> = { 3: 'eşkenar üçgen', 4: 'kare', 6: 'düzgün altıgen' };
        return mcq({
          text: `Çapı $${d}$ olan bir çemberin ${inside ? 'içine' : 'dışına'} bir ${names[n]} çiziliyor (${inside ? 'köşeleri çemberin üzerinde' : 'kenarları çembere teğet'}). Çokgenin çevresi kaçtır?`,
          right,
          wrong: [swapped, ...rest].slice(0, 4),
          sol: inside
            ? [n === 6 ? 'Merkezden köşelere: $6$ eşkenar üçgen, kenar = yarıçap.' : n === 4 ? 'Karenin köşegeni çaptır: kenar $\\frac{d}{\\sqrt{2}}$.' : 'Üçgenin kenarı $\\sqrt{3}$ çarpı yarıçaptır.', `Çevre: ${right}`, `Bu, çevresi $${d}\\pi$ olan çemberden kısadır.`]
            : [n === 4 ? 'Karenin kenarı çapa eşittir.' : n === 6 ? 'Merkezden kenara uzaklık yarıçaptır; kenar $\\frac{2}{\\sqrt{3}}$ çarpı yarıçap.' : 'Merkezden kenara uzaklık yarıçaptır; kenar $2\\sqrt{3}$ çarpı yarıçap.', `Çevre: ${right}`, `Bu, çevresi $${d}\\pi$ olan çemberden uzundur.`],
        });
      }
      const n = r.pick([4, 6]);
      const [ia, is] = PER[n].in(d);
      const [oa, os] = PER[n].out(d);
      const diff = (A: [number, number], B: [number, number]) => `$${rt(A[0], A[1])} - ${rt(B[0], B[1])}$`;
      const m = n === 4 ? 6 : 4;
      return mcq({
        text: `Çapı $${d}$ olan çembere dışarıdan ve içeriden birer ${n === 4 ? 'kare' : 'düzgün altıgen'} çiziliyor. Dıştaki çokgenin çevresi, içtekinden ne kadar uzundur?`,
        right: diff([oa, os], [ia, is]),
        wrong: [diff([ia, is], [oa, os]), `$${rt(oa, os)} + ${rt(ia, is)}$`, diff(PER[m].out(d), PER[m].in(d)), diff(PER[n].out(d / 2), PER[n].in(d / 2))],
        sol: [`Dış çevre: $${rt(oa, os)}$, iç çevre: $${rt(ia, is)}$`, `Fark: ${diff([oa, os], [ia, is])}`, `$${d}\\pi$ bu iki sayının arasındadır.`],
      });
    },
    // algebraic or transcendental
    (r, lv) => {
      if (lv === 1) {
        const right = r.pick(TRANS);
        return mcq({
          text: 'Hangisi **aşkın** bir sayıdır?',
          right,
          wrong: r.shuffle(ALG).slice(0, 4),
          sol: [`${right}: $\\pi$ ve $e$ aşkındır; aşkın bir sayıdan dört işlem ve rasyonel kuvvetle elde edilen bu sayı da aşkındır.`, 'Ötekiler tam sayı katsayılı bir denklemin köküdür: örneğin $\\sqrt{2}$, $x^2 - 2 = 0$\'ın.'],
        });
      }
      if (lv === 2) {
        const a = r.nz(-5, 5);
        const b = r.pick([2, 3, 5, 6, 7, 10, 11]);
        const askP = r.bool();
        const p = -2 * a;
        const q = a * a - b;
        return numQ({
          text: `$${a} + \\sqrt{${b}}$ sayısı $x^2 + px + q = 0$ denkleminin bir köküdür ($p$, $q$ tam sayı). ${askP ? '$p$' : '$q$'} kaçtır?`,
          ans: askP ? p : q,
          wrong: askP ? [2 * a, a, -a, p + 1] : [a * a + b, b - a * a, a * a, q - 1],
          positive: false,
          sol: [`$x = ${a} + \\sqrt{${b}}$ ise $x - ${P(a)} = \\sqrt{${b}}$`, `Kare al: $x^2 ${-2 * a < 0 ? '-' : '+'} ${Math.abs(2 * a)}x + ${a * a} = ${b}$`, `$x^2 ${p < 0 ? '-' : '+'} ${Math.abs(p)}x ${q < 0 ? '-' : '+'} ${Math.abs(q)} = 0$: ${askP ? `$p = ${p}$` : `$q = ${q}$`}`],
        });
      }
      const right = r.pick(ALG_TRICKY);
      return mcq({
        text: 'Hangisi **cebirsel** bir sayıdır?',
        right,
        wrong: r.shuffle(TRANS).slice(0, 4),
        sol: [ALG_WHY[right], 'Ötekiler $\\pi$ ya da $e$\'den elde edilir ve aşkındır.'],
      });
    },
  ],
};

export default [gercel, epsilon, seriler, taylor, ePi] satisfies Lesson[];
