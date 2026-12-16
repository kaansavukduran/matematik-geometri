// AYT · Diziler
import type { Lesson } from '../types';
import { fracQ, numQ } from '../../core/q';
import { fr, poly, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** a negative number in brackets for a product: par(-3) = '(-3)' */
const par = (x: number): string => (x < 0 ? `(${tex(x)})` : tex(x));
const range = (a: number, b: number): number[] => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
/** a polynomial in n: pn([3, 1]) = '3n + 1' */
const pn = (c: number[]): string => poly(c, 'n');
/** 1 + 2 + ... + n */
const tri = (n: number): number => (n * (n + 1)) / 2;
/** 1² + 2² + ... + n² */
const sq = (n: number): number => (n * (n + 1) * (2 * n + 1)) / 6;
/** only the whole numbers of a list (wrong options) */
const ints = (xs: number[]): number[] => xs.filter((x) => Number.isInteger(x));

// ---------------------------------------------------------------- Dizi ve genel terim
const dizi: Lesson = {
  id: 'ayt-dizi',
  goal: 'Bir dizinin terimlerini genel terimden veya indirgemeli tanımdan bulabilir, bir sayının dizinin terimi olup olmadığına karar verebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Kibrit çöpleriyle yan yana kareler yapıyorsun. 1 kare için 4, 2 kare için 7, 3 kare için 10 çöp gerekir.\n\n100 kare için kaç çöp gerekir? Hepsini çizmeden bulmak için sayıların düzenini yakalamalısın.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [1, 0], C: [2, 0], D: [3, 0], E: [0, 1], F: [1, 1], G: [2, 1], H: [3, 1] },
        polys: ['ABFE', 'BCGF', 'CDHG'],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
        note: '3 kare: 10 çöp',
      },
    },
    {
      k: 'explain',
      text: 'Belli bir sırayla dizilmiş sayılara **dizi** denir: $4, 7, 10, 13, \\dots$ Her sayı bir **terim**dir. 1. terim $a_1$, 2. terim $a_2$, $n$. terim $a_n$ ("a n" diye okunur).\n\nDizi bir fonksiyondur: her pozitif tam sayıya ($1, 2, 3, \\dots$) bir gerçek sayı karşılık getirir.',
      viz: {
        t: 'table',
        head: ['$n$', '$1$', '$2$', '$3$', '$4$'],
        rows: [['$a_n$', '$4$', '$7$', '$10$', '$13$']],
      },
      rule: 'Dizi, pozitif tam sayılardan gerçek sayılara bir fonksiyondur. $a_n$, dizinin $n$. terimidir.',
    },
    {
      k: 'explain',
      text: 'İlk kare 4 çöp ister, her yeni kare 3 çöp ekler: $a_n = 3n + 1$. Bu formüle **genel terim** denir. Artık her terim hemen bulunur: $a_{100} = 301$.\n\nDizinin grafiği ayrık noktalardır: $n$ yalnız pozitif tam sayıdır, noktaların arasında terim yoktur.',
      viz: {
        t: 'plot',
        x: [0, 7],
        y: [0, 21],
        pts: [1, 2, 3, 4, 5, 6].map((n) => ({ x: n, y: 3 * n + 1, tone: 'acc' as const })),
        xLabel: 'n',
        yLabel: 'aₙ',
      },
      rule: 'Genel terim $a_n$: $n$ yerine sıra numarasını yazınca terimi veren formül.',
    },
    {
      k: 'quiz',
      text: '$a_n = n^2 - 2n$ dizisi için $a_5 - a_2$ kaçtır?',
      options: ['$9$', '$15$', '$3$', '$21$', '$12$'],
      answer: 1,
      why: '$a_5 = 25 - 10 = 15$ ve $a_2 = 4 - 4 = 0$. Fark $15$. $3$ yanıtı $a_{5-2} = a_3$ hesaplamaktan gelir; $a_5 - a_2$ ile $a_{5-2}$ aynı değildir.',
    },
    {
      k: 'explain',
      text: 'Bir terimi önceki terimlerden veren kurala **indirgemeli tanım** denir. Örnek: $a_1 = 1$, $a_2 = 1$ ve $a_{n+2} = a_{n+1} + a_n$.\n\nHer terim önceki ikisinin toplamıdır. Bu, **Fibonacci dizisi**dir. Başlangıç terimleri verilmezse dizi belirlenmez.',
      viz: {
        t: 'table',
        head: ['$n$', '$1$', '$2$', '$3$', '$4$', '$5$', '$6$', '$7$'],
        rows: [['$a_n$', '$1$', '$1$', '$2$', '$3$', '$5$', '$8$', '$13$']],
      },
      rule: 'İndirgemeli tanım: ilk terim(ler) ve bir terimi öncekilerden veren kural birlikte verilir.',
    },
    {
      k: 'example',
      text: '$a_1 = 2$ ve $a_{n+1} = 2a_n - 1$ ise $a_5$ kaçtır?',
      lines: [
        '$n = 1$: $a_2 = 2 \\cdot 2 - 1 = 3$',
        '$n = 2$: $a_3 = 2 \\cdot 3 - 1 = 5$',
        '$n = 3$: $a_4 = 2 \\cdot 5 - 1 = 9$',
        '$n = 4$: $a_5 = 2 \\cdot 9 - 1 = 17$',
        'Terimler $2, 3, 5, 9, 17$: her biri $2^{n-1} + 1$. Bu, genel terimdir.',
      ],
    },
    {
      k: 'quiz',
      text: 'Bütün terimleri birbirine eşit olan diziye **sabit dizi** denir. Aşağıdakilerden hangisi sabit dizidir?',
      options: ['$a_n = \\frac{n + 6}{n + 3}$', '$a_n = \\frac{2n + 6}{n + 3}$', '$a_n = 2^n$', '$a_n = (-1)^n$', '$a_n = n^0 + n$'],
      answer: 1,
      why: '$\\frac{2n + 6}{n + 3} = \\frac{2(n + 3)}{n + 3} = 2$; her $n$ için aynı. $(-1)^n$ dizisi $-1, 1, -1, \\dots$ diye değişir. $\\frac{n + 6}{n + 3}$ ise $\\frac{7}{4}, \\frac{8}{5}, \\dots$ olur.',
    },
    {
      k: 'explain',
      text: '$a_n = 3n + 1$ dizisinde $100$ bir terim mi? $3n + 1 = 100$ ise $n = 33$: evet, 33. terim.\n\n$200$ bir terim mi? $3n + 1 = 200$ ise $n = \\frac{199}{3}$. Sıra numarası tam sayı olmalı; öyleyse $200$ bu dizinin terimi değildir.',
      rule: 'Bir $k$ sayısı dizinin terimi mi? $a_n = k$ denklemini çöz; $n$ pozitif tam sayı çıkarsa evet.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$a_{n+1}$ ile $a_n + 1$ farklıdır. $a_n = n^2$ için $a_{n+1} = (n + 1)^2$, ama $a_n + 1 = n^2 + 1$.\n\n$a_{2n}$ için de formülde $n$ yerine $2n$ yaz. Dizide $n = 0$ ya da $n = \\frac{1}{2}$ olmaz: sıra numarası pozitif tam sayıdır.',
    },
    {
      k: 'input',
      text: '$a_n = \\frac{5n - 2}{n + 1}$ dizisinin kaçıncı terimi $4$\'tür?',
      answer: 6,
      hints: ['$\\frac{5n - 2}{n + 1} = 4$ denklemini çöz.', 'İçler dışlar çarpımı: $5n - 2 = 4n + 4$.'],
      solution: '$5n - 2 = 4(n + 1) = 4n + 4$, öyleyse $n = 6$. Denetim: $a_6 = \\frac{28}{7} = 4$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1202',
      who: 'Pisalı Leonardo (Fibonacci)',
      text: 'Fibonacci, *Liber Abaci* adlı kitabıyla Hint-Arap rakamlarını Avrupa\'ya tanıttı. Aynı kitapta bir tavşan problemi vardı.\n\nHer tavşan çifti ikinci ayından başlayarak her ay yeni bir çift doğuruyor. Aylık çift sayıları ünlü diziyi verir: $1, 1, 2, 3, 5, 8, 13, \\dots$',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Tablo programında bir hücreye "üstteki hücre + 3" yazıp aşağı çekince indirgemeli bir dizi kurarsın.\n- Bir kredinin aylık kalan borcu bir dizidir.\n- Ayçiçeğindeki tohum sarmallarının sayıları çoğu zaman ardışık iki Fibonacci sayısıdır, 34 ve 55 gibi.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Dizi: pozitif tam sayılardan gerçek sayılara fonksiyon; $a_n$ $n$. terimdir.\n- Genel terim her terimi doğrudan verir; indirgemeli tanım öncekilerden verir.\n- $k$ terim mi? $a_n = k$ çöz, $n$ pozitif tam sayı mı bak.\n\nKarıştırma: $a_{n+1}$ (sonraki terim) ile $a_n + 1$ (terime 1 eklemek).',
    },
  ],
  gens: [
    // terms from the general term
    (r, lv) => {
      if (lv === 1) {
        const p = r.nz(-5, 7);
        const q = r.int(-9, 9);
        const k = r.int(5, 20);
        const ans = p * k + q;
        return numQ({
          text: `$a_n = ${pn([p, q])}$ dizisinin ${k}. terimi kaçtır?`,
          ans,
          positive: false,
          wrong: [p * (k - 1) + q, p + q * k, p * k, k + q],
          sol: [`$n = ${k}$ yaz: $a_{${k}} = ${p === 1 ? '' : p === -1 ? '-' : `${p} \\cdot `}${k}${q ? ` ${q < 0 ? '-' : '+'} ${Math.abs(q)}` : ''}$`, `$a_{${k}} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const p = r.int(-6, 6);
        const q = r.int(-9, 9);
        const i = r.int(1, 4);
        const j = i + r.int(2, 5);
        const f = (n: number) => n * n + p * n + q;
        const ans = f(j) - f(i);
        return numQ({
          text: `$a_n = ${pn([1, p, q])}$ dizisi için $a_{${j}} - a_{${i}}$ kaçtır?`,
          ans,
          positive: false,
          wrong: [f(j - i), j * j - i * i, ans + 2 * q === ans ? ans + 1 : ans + 2 * q, f(j) + f(i)],
          sol: [`$a_{${j}} = ${j * j} ${p < 0 ? '-' : '+'} ${Math.abs(p * j)} ${q < 0 ? '-' : '+'} ${Math.abs(q)} = ${f(j)}$`, `$a_{${i}} = ${i * i} ${p < 0 ? '-' : '+'} ${Math.abs(p * i)} ${q < 0 ? '-' : '+'} ${Math.abs(q)} = ${f(i)}$`, `Fark: $${f(j)} - ${par(f(i))} = ${ans}$`],
          hint: `$a_{${j}} - a_{${i}}$ ile $a_{${j - i}}$ aynı şey değildir.`,
        });
      }
      const m = r.pick([2, 3, 5]);
      const c = r.pick([-1, 1, 3]);
      const f = (n: number) => (n % 2 === 0 ? n / 2 : m * n + c);
      const k = r.int(5, 30);
      const a1 = f(k);
      const ans = f(a1);
      const wrongBranch = a1 % 2 === 0 ? m * a1 + c : a1 / 2;
      return numQ({
        text: `Bir dizide $n$ çift ise $a_n = \\frac{n}{2}$, $n$ tek ise $a_n = ${pn([m, c])}$ veriliyor. Buna göre $a_{a_{${k}}}$ kaçtır?`,
        ans,
        wrong: [a1, wrongBranch, f(k + 1), 2 * ans].filter((v) => Number.isInteger(v) && v > 0),
        sol: [`İçten başla: $${k}$ ${k % 2 === 0 ? 'çift' : 'tek'}, öyleyse $a_{${k}} = ${a1}$`, `Şimdi $a_{${a1}}$: $${a1}$ ${a1 % 2 === 0 ? 'çift' : 'tek'}, öyleyse $a_{${a1}} = ${ans}$`],
      });
    },
    // recursive definitions
    (r, lv) => {
      if (lv === 1) {
        const p = r.pick([2, 3]);
        const c = r.nz(-3, 3);
        const s = r.int(1, 4);
        const t = [s];
        for (let i = 0; i < 3; i++) t.push(p * t[i] + c);
        return numQ({
          text: `$a_1 = ${s}$ ve $a_{n+1} = ${p}a_n ${c < 0 ? '-' : '+'} ${Math.abs(c)}$ ise $a_4$ kaçtır?`,
          ans: t[3],
          positive: false,
          wrong: [t[2], p * 4 + c, t[3] + c, p * t[2]],
          sol: [`$a_2 = ${p} \\cdot ${par(t[0])} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${t[1]}$`, `$a_3 = ${p} \\cdot ${par(t[1])} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${t[2]}$`, `$a_4 = ${p} \\cdot ${par(t[2])} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${t[3]}$`],
        });
      }
      if (lv === 2) {
        const p = r.int(1, 3);
        const c = r.int(-2, 2);
        const s = r.int(1, 9);
        const t = [s];
        for (let n = 1; n <= 5; n++) t.push(t[n - 1] + p * n + c);
        return numQ({
          text: `$a_1 = ${s}$ ve $a_{n+1} = a_n + ${pn([p, c])}$ ise $a_6$ kaçtır?`,
          ans: t[5],
          positive: false,
          wrong: [t[4], s + p * 6 + c, s + 5 * (p * 6 + c), t[5] + p * 6 + c],
          sol: [`Her adımda $${pn([p, c])}$ eklenir; $n = 1, 2, 3, 4, 5$ için eklenenler: $${range(1, 5).map((n) => p * n + c).join(', ')}$`, `$a_6 = ${s} + ${range(1, 5).map((n) => par(p * n + c)).join(' + ')}$`, `$a_6 = ${t[5]}$`],
        });
      }
      const a1 = r.int(1, 6);
      const a2 = r.int(1, 8);
      const a3 = a1 + a2;
      const a4 = a2 + a3;
      const a5 = a3 + a4;
      return numQ({
        text: `Bir dizide $a_{n+2} = a_{n+1} + a_n$ kuralı geçerlidir. $a_1 = ${a1}$ ve $a_4 = ${a4}$ ise $a_5$ kaçtır?`,
        ans: a5,
        wrong: [a4 + a1, a4 + (a4 - a1), 2 * a4, a5 - a1],
        sol: [`$a_2 = x$ de. $a_3 = ${a1} + x$`, `$a_4 = a_3 + a_2 = ${a1} + 2x = ${a4}$, öyleyse $x = ${a2}$`, `$a_3 = ${a3}$`, `$a_5 = a_4 + a_3 = ${a4} + ${a3} = ${a5}$`],
      });
    },
    // which term? is it a term?
    (r, lv) => {
      if (lv === 1) {
        const p = r.int(2, 9);
        const q = r.int(-9, 9);
        const k = r.int(8, 40);
        const T = p * k + q;
        return numQ({
          text: `$a_n = ${pn([p, q])}$ dizisinin kaçıncı terimi $${T}$ sayısıdır?`,
          ans: k,
          wrong: [k + 1, k - 1, T - q, (T + q) % p === 0 ? (T + q) / p : k + 2],
          sol: [`$${pn([p, q])} = ${T}$`, `$${p}n = ${T - q}$`, `$n = ${k}$`],
        });
      }
      if (lv === 2) {
        for (;;) {
          const p = r.int(1, 5);
          const v = r.pick([1, 2, 3, 4, 5, 6].filter((x) => x !== p));
          const rr = r.int(1, 5);
          const n = r.int(2, 15);
          const q = v * (n + rr) - p * n;
          if (q === 0) continue;
          return numQ({
            text: `$a_n = \\frac{${pn([p, q])}}{${pn([1, rr])}}$ dizisinin kaçıncı terimi $${v}$ sayısıdır?`,
            ans: n,
            wrong: [n + 1, n - 1, n + rr, Math.abs(q)],
            sol: [`$\\frac{${pn([p, q])}}{${pn([1, rr])}} = ${v}$`, `$${pn([p, q])} = ${pn([v, v * rr])}$`, `$${tex(q - v * rr)} = ${pn([v - p, 0])}$, öyleyse $n = ${n}$`],
          });
        }
      }
      const r1 = r.int(1, 6);
      const r2 = r1 + r.int(3, 9);
      const ans = r2 - r1 - 1;
      return numQ({
        text: `$a_n = ${pn([1, -(r1 + r2), r1 * r2])}$ dizisinin kaç terimi negatiftir?`,
        ans,
        wrong: [r2 - r1 + 1, r2 - r1, r2 - 1, r1 + r2],
        sol: [`$a_n = (n - ${r1})(n - ${r2})$`, `Negatif olması için $${r1} < n < ${r2}$ olmalı.`, `$n = ${r1 + 1}, \\dots, ${r2 - 1}$: $${ans}$ terim`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Aritmetik dizi
const aritmetik: Lesson = {
  id: 'ayt-aritmetik',
  goal: 'Aritmetik dizide ortak farkı, genel terimi ve ilk n terimin toplamını bulabilir, orta terim özelliğini kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir tiyatroda ilk sırada 20 koltuk var. Her sıra öncekinden 2 koltuk fazla. 15. sırada kaç koltuk var? Salonda toplam kaç koltuk var?\n\nSayılar her adımda aynı miktarda artıyor. Bu düzen iki soruyu da saymadan yanıtlatır.',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: 'Sıradaki koltuk sayısı',
        data: [1, 2, 3, 4, 5, 6].map((n) => ({ label: `${n}. sıra`, value: 18 + 2 * n })),
      },
    },
    {
      k: 'explain',
      text: 'Ardışık iki terimin farkı hep aynı olan diziye **aritmetik dizi** denir. Bu sabit farka **ortak fark** denir ve $d$ ile gösterilir: $a_{n+1} - a_n = d$.\n\n$3, 7, 11, 15, \\dots$ dizisinde $d = 4$.',
      viz: {
        t: 'numline',
        min: 0,
        max: 16,
        labelEvery: 4,
        marks: [3, 7, 11, 15].map((x) => ({ x, label: String(x), tone: 'acc' as const })),
        jumps: [
          { from: 3, to: 7, label: '+4' },
          { from: 7, to: 11, label: '+4' },
          { from: 11, to: 15, label: '+4' },
        ],
      },
      rule: 'Aritmetik dizi: $a_{n+1} - a_n = d$ sabittir. $d$, ortak farktır.',
    },
    {
      k: 'explain',
      text: '$a_1$\'den $a_n$\'e $n - 1$ adım var; her adım $d$ ekler: $a_n = a_1 + (n - 1)d$.\n\nSürgüyle $d$ değerini değiştir ($a_1 = 2$). $d > 0$ ise dizi artan, $d < 0$ ise azalan, $d = 0$ ise sabittir. Noktalar hep bir doğru üzerindedir.',
      viz: {
        t: 'dyn',
        param: { label: 'd', min: -3, max: 3, step: 1, value: 2 },
        view: (d) => ({
          t: 'plot',
          x: [0, 7],
          y: [-15, 15],
          segs: [{ a: [1, 2], b: [6, 2 + 5 * d], dash: true, tone: 'dim' }],
          pts: [1, 2, 3, 4, 5, 6].map((n) => ({ x: n, y: 2 + (n - 1) * d, tone: 'acc' as const })),
          xLabel: 'n',
          yLabel: 'aₙ',
        }),
        caption: (d) => `$d = ${d}$: ${d > 0 ? 'artan dizi' : d < 0 ? 'azalan dizi' : 'sabit dizi'}. $a_6 = 2 + 5 \\cdot ${par(d)} = ${2 + 5 * d}$`,
      },
      rule: 'Genel terim: $a_n = a_1 + (n - 1)d$. $a_1$\'den $a_n$\'e $n - 1$ adım vardır.',
    },
    {
      k: 'quiz',
      text: 'İlk terimi $5$, ortak farkı $3$ olan aritmetik dizinin 20. terimi kaçtır?',
      options: ['$65$', '$62$', '$60$', '$57$', '$68$'],
      answer: 1,
      why: '$a_{20} = 5 + 19 \\cdot 3 = 62$. $65$ yanıtı $20$ adım saymaktan gelir; 1. terimden 20. terime $19$ adım vardır.',
    },
    {
      k: 'explain',
      text: 'İki terim arasında da aynı fikir: $a_n = a_k + (n - k)d$. Örnek: $a_{10} - a_4 = 6d$.\n\n$a_{k-m}$ ile $a_{k+m}$, $a_k$ teriminden eşit uzaklıktadır: biri $md$ eksik, öbürü $md$ fazla. Toplamları $2a_k$ eder; $a_k$ ikisinin ortalamasıdır. Buna **orta terim** özelliği denir.',
      viz: {
        t: 'numline',
        min: 0,
        max: 20,
        labelEvery: 5,
        marks: [
          { x: 4, label: 'a₃', tone: 'info' },
          { x: 10, label: 'a₅', tone: 'warn' },
          { x: 16, label: 'a₇', tone: 'info' },
        ],
        jumps: [
          { from: 4, to: 10, label: '+2d' },
          { from: 10, to: 16, label: '+2d' },
        ],
      },
      rule: '$a_n = a_k + (n - k)d$. Orta terim: $a_k = \\frac{a_{k-m} + a_{k+m}}{2}$.',
    },
    {
      k: 'example',
      text: 'Bir aritmetik dizide $a_3 = 11$ ve $a_8 = 31$. $a_{20}$ kaçtır?',
      lines: [
        '$a_8 = a_3 + 5d$: $31 = 11 + 5d$',
        '$5d = 20$, öyleyse $d = 4$',
        '$a_1 = a_3 - 2d = 11 - 8 = 3$',
        '$a_{20} = a_1 + 19d = 3 + 76 = 79$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$4, 7, 10, \\dots, 100$ dizisinde kaç terim var? $\\frac{100 - 4}{3} = 32$ adım var. Terim sayısı adım sayısından $1$ fazladır: $33$.\n\nÇit direği gibi düşün: 32 aralık için 33 direk gerekir.',
      rule: 'Terim sayısı: son terimden ilk terimi çıkar, $d$ ile böl, $1$ ekle.',
    },
    {
      k: 'explain',
      text: '$S_n = a_1 + a_2 + \\dots + a_n$ toplamını bir de tersten yaz ve alt alta topla. Her sütun $a_1 + a_n$ eder: biri $d$ artarken öbürü $d$ azalır.\n\n$n$ sütun var: $2S_n = n(a_1 + a_n)$.',
      viz: {
        t: 'table',
        rows: [
          ['$S$', '$1$', '$+\\;2$', '$+\\;3$', '$+\\;4$', '$+\\;5$'],
          ['$S$', '$5$', '$+\\;4$', '$+\\;3$', '$+\\;2$', '$+\\;1$'],
          ['$2S$', '$6$', '$+\\;6$', '$+\\;6$', '$+\\;6$', '$+\\;6$'],
        ],
      },
      rule: '$S_n = \\frac{n(a_1 + a_n)}{2}$: terim sayısı çarpı ilk ve son terimin ortalaması.',
    },
    {
      k: 'quiz',
      text: '$1 + 3 + 5 + \\dots + 39$ toplamı kaçtır?',
      options: ['$400$', '$800$', '$390$', '$420$', '$380$'],
      answer: 0,
      why: 'Terim sayısı: $\\frac{39 - 1}{2} + 1 = 20$. $S = \\frac{20 \\cdot (1 + 39)}{2} = 400$. $800$ yanıtı $2$\'ye bölmeyi unutmaktan gelir.',
    },
    {
      k: 'input',
      text: 'Bir aritmetik dizide $a_2 + a_9 = 40$ ise ilk 10 terimin toplamı kaçtır?',
      answer: 200,
      hints: ['$a_1 + a_{10}$ ile $a_2 + a_9$ eşittir: biri $d$ azalırken öbürü $d$ artar.', '$S_{10} = \\frac{10(a_1 + a_{10})}{2}$'],
      solution: '$a_1 + a_{10} = a_2 + a_9 = 40$. $S_{10} = \\frac{10 \\cdot 40}{2} = 200$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1801',
      who: 'Carl Friedrich Gauss',
      text: 'Gauss 24 yaşında yazdığı kitapla sayılar kuramına yön verdi. Anlatılana göre çocukken öğretmeni sınıfa 1\'den 100\'e kadar sayıları toplatmıştı.\n\nGauss baştan ve sondan eşleştirdi: $1 + 100$, $2 + 99$, ... 50 çift, her çift 101. Yanıt: $5050$.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Tiyatro ve stadyum basamaklarında her sıra öncekinden aynı sayıda koltuk fazladır.\n- Taksi ücreti: açılış ücreti artı her kilometre için aynı ek ücret.\n- Her ay aynı miktarda biriktirilen paranın aylık toplamı bir aritmetik dizidir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $a_n = a_1 + (n - 1)d$ ve $a_n = a_k + (n - k)d$.\n- Orta terim: eşit uzaklıktaki iki terimin ortalaması.\n- $S_n = \\frac{n(a_1 + a_n)}{2}$.\n- Terim sayısı, adım sayısından $1$ fazladır.\n\nKarıştırma: adım sayısı ($n - 1$) ile terim sayısı ($n$).',
    },
  ],
  gens: [
    // general term
    (r, lv) => {
      if (lv === 1) {
        const a1 = r.int(-10, 15);
        const d = r.nz(-5, 6);
        const n = r.int(8, 30);
        const ans = a1 + (n - 1) * d;
        return numQ({
          text: `İlk terimi $${a1}$, ortak farkı $${d}$ olan aritmetik dizinin ${n}. terimi kaçtır?`,
          ans,
          positive: false,
          wrong: [a1 + n * d, n * d, a1 + (n - 2) * d, a1 * n + d],
          sol: [`$a_{${n}} = a_1 + ${n - 1}d$`, `$= ${a1} + ${n - 1} \\cdot ${par(d)} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const a1 = r.int(-10, 15);
        const d = r.nz(-5, 6);
        const p = r.int(2, 6);
        const q = p + r.int(2, 6);
        const m = q + r.int(3, 12);
        const t = (n: number) => a1 + (n - 1) * d;
        return numQ({
          text: `Bir aritmetik dizide $a_{${p}} = ${t(p)}$ ve $a_{${q}} = ${t(q)}$ ise $a_{${m}}$ kaçtır?`,
          ans: t(m),
          positive: false,
          wrong: [t(m) + d, t(m) - d, t(q) + (m - q) * (t(q) - t(p)), t(q) + m * d],
          sol: [`$a_{${q}} - a_{${p}} = ${q - p}d$: $${t(q) - t(p)} = ${q - p}d$, öyleyse $d = ${d}$`, `$a_{${m}} = a_{${q}} + ${m - q}d = ${t(q)} + ${m - q} \\cdot ${par(d)}$`, `$a_{${m}} = ${t(m)}$`],
        });
      }
      const a1 = r.int(-8, 12);
      const d = r.nz(-4, 5);
      const t = (n: number) => a1 + (n - 1) * d;
      const k = r.int(4, 7);
      const m = r.int(1, k - 2);
      const j = k + r.int(2, 6);
      return numQ({
        text: `Bir aritmetik dizide $a_{${k - m}} + a_{${k + m}} = ${t(k - m) + t(k + m)}$ ve $a_{${j}} = ${t(j)}$ ise ilk terim $a_1$ kaçtır?`,
        ans: a1,
        positive: false,
        wrong: [t(k), d, a1 + d, t(k) - k * d],
        sol: [`Orta terim: $a_{${k}} = \\frac{${t(k - m) + t(k + m)}}{2} = ${t(k)}$`, `$a_{${j}} - a_{${k}} = ${j - k}d$: $${t(j) - t(k)} = ${j - k}d$, öyleyse $d = ${d}$`, `$a_1 = a_{${k}} - ${k - 1}d = ${t(k)} - ${k - 1} \\cdot ${par(d)} = ${a1}$`],
        hint: 'Eşit uzaklıktaki iki terimin toplamı, ortadaki terimin iki katıdır.',
      });
    },
    // sums
    (r, lv) => {
      if (lv === 1) {
        const a1 = r.int(-5, 12);
        const d = r.nz(-3, 5);
        const n = r.int(6, 20);
        const an = a1 + (n - 1) * d;
        const S = (n * (a1 + an)) / 2;
        return numQ({
          text: `İlk terimi $${a1}$, ortak farkı $${d}$ olan aritmetik dizinin ilk ${n} teriminin toplamı kaçtır?`,
          ans: S,
          positive: false,
          wrong: ints([n * (a1 + an), (n * (a1 + an + d)) / 2, an, ((n - 1) * (a1 + an)) / 2, S + a1]),
          sol: [`$a_{${n}} = ${a1} + ${n - 1} \\cdot ${par(d)} = ${an}$`, `$S_{${n}} = \\frac{${n}(${a1} + ${par(an)})}{2} = ${S}$`],
        });
      }
      if (lv === 2) {
        const a1 = r.int(1, 12);
        const d = r.int(2, 7);
        const n = r.int(10, 25);
        const an = a1 + (n - 1) * d;
        const S = (n * (a1 + an)) / 2;
        return numQ({
          text: `$${a1} + ${a1 + d} + ${a1 + 2 * d} + \\dots + ${an}$ toplamı kaçtır?`,
          ans: S,
          wrong: ints([((n - 1) * (a1 + an)) / 2, ((n + 1) * (a1 + an)) / 2, n * (a1 + an), S + an, S - a1]),
          sol: [`$d = ${d}$. Terim sayısı: $\\frac{${an} - ${a1}}{${d}} + 1 = ${n}$`, `$S = \\frac{${n}(${a1} + ${an})}{2} = ${S}$`],
          hint: 'Önce terim sayısını bul: adım sayısı $+ 1$.',
        });
      }
      const A = r.nz(-3, 4);
      const B = r.int(-6, 6);
      const k = r.int(5, 15);
      const S = (n: number) => A * n * n + B * n;
      const ans = S(k) - S(k - 1);
      return numQ({
        text: `Bir aritmetik dizinin ilk $n$ teriminin toplamı $S_n = ${pn([A, B, 0])}$ ise ${k}. terim kaçtır?`,
        ans,
        positive: false,
        wrong: ints([S(k), S(k) - S(k - 2), ans + 2 * A, S(k) / k, ans - 2 * A]),
        sol: [`$a_{${k}} = S_{${k}} - S_{${k - 1}}$`, `$S_{${k}} = ${S(k)}$ ve $S_{${k - 1}} = ${S(k - 1)}$`, `$a_{${k}} = ${S(k)} - ${par(S(k - 1))} = ${ans}$`],
        hint: 'İlk $k$ terimin toplamından ilk $k - 1$ terimin toplamını çıkar.',
      });
    },
    // three terms, inserting numbers, seats
    (r, lv) => {
      if (lv === 1) {
        for (;;) {
          const m = r.pick([4, 5]);
          const x = r.int(1, 8);
          const p = r.int(-5, 5);
          const q = r.int(-5, 5);
          const s = 4 * x + 2 * q - (1 + m) * x - p;
          if (p === 0 && q === 0) continue;
          return numQ({
            text: `$${poly([1, p])}$, $${poly([2, q])}$ ve $${poly([m, s])}$ sayıları bu sırayla bir aritmetik dizinin ardışık üç terimidir. Buna göre $x$ kaçtır?`,
            ans: x,
            positive: false,
            wrong: [-x, x + 1, x - 1, 2 * x],
            sol: [`Ortadaki terim, öbür ikisinin ortalamasıdır: $2(${poly([2, q])}) = (${poly([1, p])}) + (${poly([m, s])})$`, `$${poly([4, 2 * q])} = ${poly([1 + m, p + s])}$`, `$x = ${x}$`],
          });
        }
      }
      if (lv === 2) {
        const k = r.int(3, 9);
        const d = r.nz(-6, 8);
        const A = r.int(-10, 20);
        const B = A + (k + 1) * d;
        return numQ({
          text: `$${A}$ ile $${B}$ arasına ${k} sayı yerleştiriliyor. Oluşan ${k + 2} sayı bir aritmetik dizi oluşturuyor. Bu dizinin ortak farkı kaçtır?`,
          ans: d,
          positive: false,
          wrong: ints([(B - A) / k, (B - A) / (k + 2), -d, B - A, 2 * d]),
          sol: [`Toplam ${k + 2} terim, yani $${k + 1}$ adım var.`, `$${B} - ${par(A)} = ${k + 1}d$`, `$d = ${fr(B - A, k + 1)}$`],
        });
      }
      const a = r.int(10, 30);
      const d = r.int(1, 4);
      const n = r.int(8, 20);
      const T = (n * (2 * a + (n - 1) * d)) / 2;
      return numQ({
        text: `Bir salonun ilk sırasında $${a}$ koltuk var ve her sıra öncekinden $${d}$ koltuk fazla. Salonda toplam $${tex(T)}$ koltuk olduğuna göre salon kaç sıradır?`,
        ans: n,
        wrong: [n + 1, n - 1, Math.round(T / a), n + 2],
        sol: [`$n$ sıra olsun. Son sıra: $${a} + (n - 1) \\cdot ${d}$`, `$S_n = \\frac{n(2 \\cdot ${a} + (n - 1) \\cdot ${d})}{2} = ${tex(T)}$`, `Düzenle: $${pn([d, 2 * a - d, -2 * T])} = 0$`, `Pozitif kök: $n = ${n}$. Denetim: $\\frac{${n} \\cdot ${2 * a + (n - 1) * d}}{2} = ${tex(T)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Geometrik dizi
const geometrik: Lesson = {
  id: 'ayt-geometrik',
  goal: 'Geometrik dizide ortak çarpanı, genel terimi ve ilk n terimin toplamını bulabilir; |r| < 1 iken sonsuz toplamın ne olduğunu açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$0{,}1$ mm kalınlığında bir kâğıdı ortadan katla: kalınlık her katta ikiye katlanır. 10 katta $102{,}4$ mm olur.\n\n42 kez katlayabilseydin kalınlık yaklaşık 440 bin km olurdu; Ay\'ın uzaklığından fazla. Her adımda **aynı sayıyla çarpmak** çok hızlı büyütür.',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: 'Kalınlık (mm)',
        data: [0, 1, 2, 3, 4, 5].map((k) => ({ label: `${k} kat`, value: Math.round(0.1 * 2 ** k * 10) / 10 })),
      },
    },
    {
      k: 'explain',
      text: 'Ardışık iki terimin oranı hep aynı olan diziye **geometrik dizi** denir. Bu sabit orana **ortak çarpan** denir ve $r$ ile gösterilir: $\\frac{a_{n+1}}{a_n} = r$.\n\n$3, 6, 12, 24, \\dots$ dizisinde $r = 2$. Terimler ve $r$ sıfır olamaz; yoksa oran tanımsız kalır.',
      viz: {
        t: 'table',
        head: ['$a_1$', '$a_2$', '$a_3$', '$a_4$'],
        rows: [
          ['$3$', '$6$', '$12$', '$24$'],
          ['', '$\\times 2$', '$\\times 2$', '$\\times 2$'],
        ],
      },
      rule: 'Geometrik dizi: $\\frac{a_{n+1}}{a_n} = r$ sabittir. $r$, ortak çarpandır.',
    },
    {
      k: 'explain',
      text: '$a_1$\'den $a_n$\'e $n - 1$ adım var; her adım $r$ ile çarpar: $a_n = a_1 \\cdot r^{n-1}$.\n\nSürgüyle $r$ değerini değiştir ($a_1 = 1$). $r > 1$ iken terimler hızla büyür. $0 < r < 1$ iken sıfıra yaklaşır. $r < 0$ iken işaret her adımda değişir.',
      viz: {
        t: 'dyn',
        param: { label: 'r', min: -2, max: 2, step: 0.5, value: 2 },
        view: (q) => ({
          t: 'plot',
          x: [0, 7],
          y: [-34, 34],
          pts: (q === 0 ? [1] : [1, 2, 3, 4, 5, 6]).map((n) => ({ x: n, y: q ** (n - 1), tone: 'acc' as const })),
          hlines: [0],
          xLabel: 'n',
          yLabel: 'aₙ',
        }),
        caption: (q) =>
          q === 0
            ? '$r = 0$ olamaz: ikinci terimden sonra hepsi $0$ olur, oran tanımsız kalır.'
            : `$r = ${tex(q)}$: ${q === 1 ? 'sabit dizi' : q > 1 ? 'terimler büyüyor' : q > 0 ? 'terimler sıfıra yaklaşıyor' : 'işaret her adımda değişiyor'}. $a_6 = ${tex(q ** 5)}$`,
      },
      rule: 'Genel terim: $a_n = a_1 \\cdot r^{n-1}$. $a_1$\'den $a_n$\'e $n - 1$ kez $r$ ile çarpılır.',
    },
    {
      k: 'quiz',
      text: '$3, 6, 12, \\dots$ geometrik dizisinin 8. terimi kaçtır?',
      options: ['$768$', '$48$', '$384$', '$192$', '$24$'],
      answer: 2,
      why: '$a_8 = 3 \\cdot 2^7 = 3 \\cdot 128 = 384$. $768$ yanıtı üssü $n$ almaktan ($2^8$), $24$ yanıtı $3 \\cdot 8$ çarpmaktan gelir.',
    },
    {
      k: 'explain',
      text: 'İki terim arasında: $a_n = a_k \\cdot r^{n-k}$. Örnek: $a_8 = a_5 \\cdot r^3$.\n\n$a_{k-m} = \\frac{a_k}{r^m}$ ve $a_{k+m} = a_k \\cdot r^m$. Çarpımları $a_k^2$ eder. Ardışık üç terim $a, b, c$ ise $b^2 = ac$. Buna **orta terim** özelliği denir.',
      rule: '$a_n = a_k \\cdot r^{n-k}$. Orta terim: $a_k^2 = a_{k-m} \\cdot a_{k+m}$; ardışık $a, b, c$ için $b^2 = ac$.',
    },
    {
      k: 'example',
      text: 'Bir geometrik dizide $a_2 = 6$ ve $a_5 = 162$. $a_7$ kaçtır?',
      lines: [
        '$a_5 = a_2 \\cdot r^3$: $162 = 6r^3$',
        '$r^3 = 27$, öyleyse $r = 3$',
        '$a_7 = a_5 \\cdot r^2 = 162 \\cdot 9 = 1458$',
        'Denetim: $a_1 = \\frac{6}{3} = 2$ ve $a_7 = 2 \\cdot 3^6 = 1458$.',
      ],
    },
    {
      k: 'explain',
      text: '$S_n = a_1 + a_1 r + \\dots + a_1 r^{n-1}$ olsun. Bunu $r$ ile çarp: $rS_n = a_1 r + \\dots + a_1 r^n$. İkisini alt alta çıkar; ortadaki terimler gider:\n\n$rS_n - S_n = a_1 r^n - a_1$.\n\n($r = 1$ ise terimler eşittir: $S_n = n \\cdot a_1$.)',
      viz: { t: 'formula', tex: 'S_n = a_1 \\cdot \\frac{r^n - 1}{r - 1}' },
      rule: 'Geometrik dizide ilk $n$ terimin toplamı: $S_n = a_1 \\cdot \\frac{r^n - 1}{r - 1}$ ($r \\ne 1$).',
    },
    {
      k: 'input',
      text: '$2 + 6 + 18 + \\dots$ geometrik dizisinin ilk 6 teriminin toplamı kaçtır?',
      answer: 728,
      hints: ['$a_1 = 2$ ve $r = 3$.', '$S_6 = 2 \\cdot \\frac{3^6 - 1}{3 - 1}$ ve $3^6 = 729$.'],
      solution: '$S_6 = 2 \\cdot \\frac{729 - 1}{2} = 728$. Denetim: $2 + 6 + 18 + 54 + 162 + 486 = 728$.',
    },
    {
      k: 'explain',
      text: '$|r| < 1$ iken terimler küçülür ve toplam bir sayıya yaklaşır. Sürgüyle terim ekle: $\\frac{1}{2} + \\frac{1}{4} + \\frac{1}{8} + \\dots$ toplamı $1$\'e yaklaşır ama onu geçmez.\n\nFormülde $r^n$ sıfıra yaklaşır; geriye $\\frac{a_1}{1 - r}$ kalır.',
      viz: {
        t: 'dyn',
        param: { label: 'Terim sayısı', min: 1, max: 10, step: 1, value: 3 },
        view: (n) => ({
          t: 'plot',
          x: [0, 11],
          y: [0, 1.2],
          pts: range(1, n).map((k) => ({ x: k, y: 1 - 0.5 ** k, tone: 'acc' as const })),
          hlines: [1],
          xLabel: 'n',
          yLabel: 'Sₙ',
        }),
        caption: (n) => `İlk ${n} terimin toplamı: $${fr(2 ** n - 1, 2 ** n)}$. $1$'e uzaklık: $${fr(1, 2 ** n)}$`,
      },
      rule: '$|r| < 1$ ise terimler sonsuza kadar toplanınca sonuç $\\frac{a_1}{1 - r}$ sayısına yaklaşır.',
    },
    {
      k: 'quiz',
      text: '$6 + 2 + \\frac{2}{3} + \\frac{2}{9} + \\dots$ sonsuz toplamı kaçtır?',
      options: ['$9$', '$12$', '$8$', '$18$', '$\\frac{9}{2}$'],
      answer: 0,
      why: '$a_1 = 6$, $r = \\frac{1}{3}$. Toplam: $\\frac{6}{1 - \\frac{1}{3}} = \\frac{6}{\\frac{2}{3}} = 9$. $\\frac{9}{2}$ yanıtı paydaya $1 + r$ yazmaktan gelir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1400 dolayı',
      who: 'Madhava',
      text: 'Hindistan\'ın Kerala bölgesinde Madhava, $\\pi$ ve sinüs için sonsuz sayıda terimin toplamından oluşan formüller buldu. Terim ekledikçe sonuç gerçek değere yaklaşıyordu.\n\nBu fikir, Avrupa\'daki kalkülüsten yaklaşık 250 yıl öncedir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- A4 kâğıdı, A0 kâğıdın 4 kez ortadan ikiye kesilmesiyle elde edilir; alanı $\\left(\\frac{1}{2}\\right)^4 = \\frac{1}{16}$ katıdır.\n- Bileşik faizde her yılın bakiyesi bir geometrik dizidir.\n- Yere bırakılan top her sekişte öncekinin aynı kesri kadar yükselir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $a_n = a_1 r^{n-1}$ ve $a_n = a_k r^{n-k}$.\n- Ardışık $a, b, c$ için $b^2 = ac$.\n- $S_n = a_1 \\cdot \\frac{r^n - 1}{r - 1}$; $|r| < 1$ ise sonsuz toplam $\\frac{a_1}{1 - r}$.\n\nKarıştırma: aritmetik dizide sabit sayı **eklenir**, geometrik dizide sabit sayıyla **çarpılır**.',
    },
  ],
  gens: [
    // general term
    (r, lv) => {
      if (lv === 1) {
        const a1 = r.int(1, 5);
        const q = r.pick([2, 3, -2]);
        const n = r.int(4, q === 3 ? 6 : 7);
        const ans = a1 * q ** (n - 1);
        return numQ({
          text: `İlk terimi $${a1}$, ortak çarpanı $${q}$ olan geometrik dizinin ${n}. terimi kaçtır?`,
          ans,
          positive: false,
          wrong: [a1 * q ** n, a1 + (n - 1) * q, a1 * q * (n - 1), a1 * q ** (n - 2), -ans],
          sol: [`$a_{${n}} = a_1 \\cdot r^{${n - 1}}$`, `$= ${a1} \\cdot ${par(q)}^{${n - 1}} = ${a1} \\cdot ${par(q ** (n - 1))} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const a1 = r.int(1, 3);
        const q = r.pick([2, 3]);
        const p = r.int(1, 3);
        const s = p + r.pick([2, 3]);
        const m = s + r.int(1, 2);
        const t = (n: number) => a1 * q ** (n - 1);
        return numQ({
          text: `Terimleri pozitif bir geometrik dizide $a_{${p}} = ${t(p)}$ ve $a_{${s}} = ${t(s)}$ ise $a_{${m}}$ kaçtır?`,
          ans: t(m),
          wrong: [t(m - 1), t(m + 1), t(s) + (m - s) * (t(s) - t(p)), t(s) * (m - s) * q],
          sol: [`$a_{${s}} = a_{${p}} \\cdot r^{${s - p}}$: $r^{${s - p}} = \\frac{${t(s)}}{${t(p)}} = ${q ** (s - p)}$`, `Terimler pozitif: $r = ${q}$`, `$a_{${m}} = a_{${s}} \\cdot r^{${m - s}} = ${t(s)} \\cdot ${q ** (m - s)} = ${t(m)}$`],
        });
      }
      const q = r.pick([2, 2, 3]);
      const m = q === 3 ? 1 : r.int(1, 3);
      const a5 = m * q ** 4;
      const a8 = a5 * q ** 3;
      return numQ({
        text: `Terimleri pozitif bir geometrik dizide $a_3 \\cdot a_7 = ${tex(a5 * a5)}$ ve $a_8 = ${tex(a8)}$ ise $a_1$ kaçtır?`,
        ans: m,
        wrong: [a5, q, a5 / q ** 3, m * q, a5 / q ** 2].filter((v) => Number.isInteger(v)),
        sol: [`Orta terim: $a_5^2 = a_3 \\cdot a_7 = ${tex(a5 * a5)}$, öyleyse $a_5 = ${a5}$`, `$a_8 = a_5 \\cdot r^3$: $r^3 = \\frac{${tex(a8)}}{${a5}} = ${q ** 3}$, $r = ${q}$`, `$a_1 = \\frac{a_5}{r^4} = \\frac{${a5}}{${q ** 4}} = ${m}$`],
        hint: '$a_3$ ile $a_7$, $a_5$ teriminden eşit uzaklıktadır.',
      });
    },
    // sums
    (r, lv) => {
      if (lv === 1) {
        const a1 = r.int(1, 5);
        const q = r.pick([2, 3]);
        const n = r.int(4, q === 2 ? 8 : 6);
        const S = (a1 * (q ** n - 1)) / (q - 1);
        return numQ({
          text: `İlk terimi $${a1}$, ortak çarpanı $${q}$ olan geometrik dizinin ilk ${n} teriminin toplamı kaçtır?`,
          ans: S,
          wrong: [a1 * q ** (n - 1), (a1 * (q ** (n + 1) - 1)) / (q - 1), (a1 * (q ** (n - 1) - 1)) / (q - 1), a1 * (q ** n - 1)],
          sol: [`$S_{${n}} = ${a1} \\cdot \\frac{${q}^{${n}} - 1}{${q} - 1}$`, `$= ${a1} \\cdot \\frac{${q ** n - 1}}{${q - 1}} = ${S}$`],
        });
      }
      if (lv === 2) {
        const a1 = r.int(1, 5);
        const q = r.pick([2, 3]);
        const n = r.int(5, q === 2 ? 9 : 6);
        const an = a1 * q ** (n - 1);
        const S = (a1 * (q ** n - 1)) / (q - 1);
        return numQ({
          text: `$${a1} + ${a1 * q} + ${a1 * q * q} + \\dots + ${tex(an)}$ toplamı kaçtır?`,
          ans: S,
          wrong: [(a1 * (q ** (n + 1) - 1)) / (q - 1), (a1 * (q ** (n - 1) - 1)) / (q - 1), (n * (a1 + an)) / 2, S - a1].filter((v) => Number.isInteger(v)),
          sol: [`$r = ${q}$. $${tex(an)} = ${a1} \\cdot ${q}^{${n - 1}}$, öyleyse $${n}$ terim var.`, `$S = ${a1} \\cdot \\frac{${q}^{${n}} - 1}{${q - 1}} = ${S}$`],
          hint: 'Son terimi $a_1 \\cdot r^{n-1}$ biçiminde yazıp terim sayısını bul.',
        });
      }
      const k = r.pick([2, 3]);
      const q = k === 2 ? r.pick([2, 3, 4]) : r.pick([2, 3, -2]);
      const R = 1 + q ** k;
      return numQ({
        text: `${k === 2 ? 'Terimleri pozitif bir' : 'Bir'} geometrik dizide ilk $n$ terimin toplamı $S_n$ ile gösteriliyor. $\\frac{S_{${2 * k}}}{S_{${k}}} = ${R}$ ise ortak çarpan kaçtır?`,
        ans: q,
        positive: false,
        wrong: [R - 1, (R - 1) / k, q + 1, -q, R / 2].filter((v) => Number.isInteger(v)),
        sol: [`$S_{${2 * k}} = S_{${k}} + r^{${k}}(${k === 2 ? 'a_1 + a_2' : 'a_1 + a_2 + a_3'}) = S_{${k}}(1 + r^{${k}})$`, `$1 + r^{${k}} = ${R}$, öyleyse $r^{${k}} = ${R - 1}$`, `$r = ${q}$`],
        hint: `Son ${k} terim, ilk ${k} terimin $r^{${k}}$ katıdır.`,
      });
    },
    // middle term, infinite sum
    (r, lv) => {
      if (lv === 1) {
        const x = r.int(4, 18);
        const ds = range(2, x - 1).filter((d) => (x * x) % d === 0);
        const a = r.pick(ds);
        const c = (x * x) / a;
        return numQ({
          text: `$${a}$, $x$ ve $${c}$ sayıları bu sırayla terimleri pozitif bir geometrik dizinin ardışık üç terimidir. $x$ kaçtır?`,
          ans: x,
          wrong: [(a + c) / 2, a + c, x * x, c - a].filter((v) => Number.isInteger(v)),
          sol: [`Orta terim: $x^2 = ${a} \\cdot ${c} = ${x * x}$`, `Terimler pozitif: $x = ${x}$`],
        });
      }
      if (lv === 2) {
        for (;;) {
          const p = r.int(1, 8);
          const q = r.int(p + 1, p + 10);
          if ((p * q) % (q - p) !== 0) continue;
          const x = (p * q) / (q - p);
          if (x <= p) continue;
          return numQ({
            text: `$x - ${p}$, $x$ ve $x + ${q}$ sayıları bu sırayla bir geometrik dizinin ardışık üç terimidir. $x$ kaçtır?`,
            ans: x,
            wrong: [(p + q) / 2, q - p, x + 1, p * q].filter((v) => Number.isInteger(v)),
            sol: [`Orta terim: $x^2 = (x - ${p})(x + ${q})$`, `$x^2 = x^2 + ${poly([q - p, -p * q])}$`, `$${poly([q - p, 0])} = ${p * q}$, öyleyse $x = ${x}$`],
          });
        }
      }
      const [p, q] = r.pick([
        [1, 2],
        [1, 3],
        [2, 3],
        [1, 4],
        [3, 4],
        [-1, 2],
        [-1, 3],
        [-1, 4],
      ]);
      const a = r.int(1, 9) * (q - p > 0 ? 1 : 1);
      return fracQ({
        text: `İlk terimi $${a}$, ortak çarpanı $${fr(p, q)}$ olan geometrik dizinin bütün terimlerinin toplamı kaçtır?`,
        ans: [a * q, q - p],
        wrong: [
          [a * q, q + p],
          [a * q, p],
          [a, q - p],
          [a * (q - p), q],
        ],
        sol: [`$|r| < 1$: sonsuz toplam $\\frac{a_1}{1 - r}$`, `$1 - ${p < 0 ? `(${fr(p, q)})` : fr(p, q)} = ${fr(q - p, q)}$`, `$\\frac{${a}}{${fr(q - p, q)}} = ${fr(a * q, q - p)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Toplam sembolü
const toplam: Lesson = {
  id: 'ayt-toplam-sembolu',
  goal: 'Σ gösterimini okuyup yazabilir, özelliklerini kullanabilir ve Σk ile Σk² formülleriyle toplamları hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$1 + 2 + 3 + \\dots + 100$ uzun bir yazı. $1^2 + 2^2 + \\dots + 20^2$ daha da uzun.\n\nMatematikçiler toplamı kısa yazmak için bir sembol kullanır. Bu derste o sembolü ve bu toplamları tek tek toplamadan bulan formülleri göreceksin.',
      viz: { t: 'formula', tex: '\\sum_{k=1}^{100} k = 1 + 2 + 3 + \\dots + 100' },
    },
    {
      k: 'explain',
      text: '$\\Sigma$, Yunan alfabesinin büyük S harfidir; "sigma" diye okunur. $\\sum_{k=1}^{n} a_k$ şunu söyler: $k$ sayacını $1$\'den $n$\'ye kadar sırayla al, her biri için $a_k$ terimini yaz, hepsini topla.\n\nÖrnek: $\\sum_{k=1}^{4} 2k = 2 + 4 + 6 + 8 = 20$.',
      viz: { t: 'formula', tex: '\\sum_{k=1}^{n} a_k = a_1 + a_2 + \\dots + a_n', note: '$k = 1$: alt sınır, $n$: üst sınır' },
      rule: '$\\sum_{k=1}^{n} a_k = a_1 + a_2 + \\dots + a_n$ ("sigma" diye okunur).',
    },
    {
      k: 'quiz',
      text: '$\\sum_{k=2}^{5} k^2$ kaçtır?',
      options: ['$55$', '$54$', '$14$', '$50$', '$30$'],
      answer: 1,
      why: '$k = 2, 3, 4, 5$: $4 + 9 + 16 + 25 = 54$. $55$ yanıtı $k = 1$\'den başlamaktan, $14$ yanıtı kare almayı unutmaktan gelir.',
    },
    {
      k: 'explain',
      text: 'Toplam sembolü sıradan toplamadır; toplamanın özellikleri ona da geçer.\n\n$\\sum (a_k + b_k) = \\sum a_k + \\sum b_k$. Ortak çarpan dışarı çıkar: $\\sum c \\cdot a_k = c \\sum a_k$. Sabit sayı $n$ kez toplanır: $\\sum_{k=1}^{n} c = n \\cdot c$.',
      rule: '$\\sum (a_k + b_k) = \\sum a_k + \\sum b_k$, $\\sum c \\cdot a_k = c\\sum a_k$, $\\sum_{k=1}^{n} c = nc$.',
    },
    {
      k: 'explain',
      text: '$1 + 2 + \\dots + n$ toplamını kareli kâğıtta bir merdiven olarak çiz. Aynı merdivenden bir tane daha, ters çevrilmiş olarak yanına koy: $n \\times (n + 1)$ boyutunda bir dikdörtgen oluşur.\n\nMerdiven bu dikdörtgenin yarısıdır.',
      viz: {
        t: 'grid',
        w: 5,
        h: 4,
        cells: [0, 1, 2, 3].flatMap((y) => range(0, y).map((x) => [x, y] as [number, number])),
        note: '$n = 4$: $1 + 2 + 3 + 4 = \\frac{4 \\cdot 5}{2} = 10$',
      },
      rule: '$\\sum_{k=1}^{n} k = \\frac{n(n + 1)}{2}$',
    },
    {
      k: 'explain',
      text: 'Kareler toplamının da bir formülü vardır:\n\n$$\\sum_{k=1}^{n} k^2 = \\frac{n(n + 1)(2n + 1)}{6}$$\n\nTabloda ilk değerler için denetle: formül her satırda doğru toplamı veriyor.',
      viz: {
        t: 'table',
        head: ['$n$', '$1^2 + \\dots + n^2$', 'Formül'],
        rows: [1, 2, 3, 4].map((n) => [`$${n}$`, `$${sq(n)}$`, `$\\frac{${n} \\cdot ${n + 1} \\cdot ${2 * n + 1}}{6} = ${sq(n)}$`]),
      },
      rule: '$\\sum_{k=1}^{n} k^2 = \\frac{n(n + 1)(2n + 1)}{6}$',
    },
    {
      k: 'example',
      text: '$\\sum_{k=1}^{10} (3k + 2)$ toplamı kaçtır?',
      lines: [
        'Toplamı ayır: $\\sum_{k=1}^{10} 3k + \\sum_{k=1}^{10} 2$',
        'Çarpanı dışarı al: $3\\sum_{k=1}^{10} k = 3 \\cdot \\frac{10 \\cdot 11}{2} = 3 \\cdot 55 = 165$',
        'Sabit $10$ kez toplanır: $\\sum_{k=1}^{10} 2 = 20$',
        'Sonuç: $165 + 20 = 185$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Alt sınır $1$ değilse formülü doğrudan kullanma. Baştan topla ve fazlasını çıkar:\n\n$\\sum_{k=5}^{10} k = \\sum_{k=1}^{10} k - \\sum_{k=1}^{4} k = 55 - 10 = 45$.\n\nTerim sayısı: üst sınır $-$ alt sınır $+ 1 = 6$.',
      rule: '$\\sum_{k=m}^{n} a_k = \\sum_{k=1}^{n} a_k - \\sum_{k=1}^{m-1} a_k$. Terim sayısı: $n - m + 1$.',
    },
    {
      k: 'input',
      text: '$\\sum_{k=11}^{20} k$ toplamı kaçtır?',
      answer: 155,
      hints: ['$\\sum_{k=1}^{20} k - \\sum_{k=1}^{10} k$', '$\\frac{20 \\cdot 21}{2} = 210$ ve $\\frac{10 \\cdot 11}{2} = 55$.'],
      solution: '$210 - 55 = 155$. Denetim: 10 terim var, ortalaması $\\frac{11 + 20}{2} = 15{,}5$; $10 \\cdot 15{,}5 = 155$.',
    },
    {
      k: 'quiz',
      text: 'Çarpım için $\\prod$ sembolü kullanılır (büyük pi; "çarpım" diye okunur): $\\prod_{k=1}^{4} k = 1 \\cdot 2 \\cdot 3 \\cdot 4 = 24$. Buna göre $\\prod_{k=1}^{9} \\frac{k + 1}{k}$ kaçtır?',
      options: ['$9$', '$10$', '$\\frac{10}{9}$', '$45$', '$1$'],
      answer: 1,
      why: '$\\frac{2}{1} \\cdot \\frac{3}{2} \\cdot \\frac{4}{3} \\cdots \\frac{10}{9}$: her pay, sonraki kesrin paydasıyla sadeleşir. Geriye $\\frac{10}{1} = 10$ kalır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1755',
      who: 'Leonhard Euler',
      text: 'Euler Berlin\'de uzun toplamları kısa yazmak için Yunan alfabesindeki büyük S harfini seçti: $\\Sigma$ (sigma). S, "toplam" anlamına gelen Latince *summa* sözcüğünün ilk harfidir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Tablo programlarındaki TOPLA işlevi bir $\\Sigma$\'dır.\n- Programlardaki sayaçlı döngü aynı işi yapar: sayaç bir sınırdan öbürüne gider, her adımda bir terim eklenir.\n- Sınıf ortalaması: $\\frac{1}{n}\\sum_{k=1}^{n} x_k$ ($x_k$: $k$. öğrencinin notu).',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\sum_{k=1}^{n} a_k = a_1 + \\dots + a_n$; terim sayısı üst $-$ alt $+ 1$.\n- Toplam ayrılır, çarpan dışarı çıkar, sabit $n$ kez toplanır.\n- $\\sum k = \\frac{n(n+1)}{2}$, $\\sum k^2 = \\frac{n(n+1)(2n+1)}{6}$.\n\nKarıştırma: $\\sum k^2$ ile $\\left(\\sum k\\right)^2$. $1 + 4 = 5$, ama $(1 + 2)^2 = 9$.',
    },
  ],
  gens: [
    // evaluate a sum
    (r, lv) => {
      if (lv < 3) {
        const p = r.nz(-3, 5);
        const q = r.int(-5, 6);
        const n = lv === 1 ? r.int(3, 6) : r.int(10, 30);
        const ans = p * tri(n) + q * n;
        return numQ({
          text: `$\\sum_{k=1}^{${n}} (${poly([p, q], 'k')})$ toplamı kaçtır?`,
          ans,
          positive: false,
          wrong: [p * tri(n) + q, p * n + q, p * n * (n + 1) + q * n, p * tri(n - 1) + q * n],
          sol: [`Ayır: $${p === 1 ? '' : p === -1 ? '-' : p}\\sum_{k=1}^{${n}} k${q ? ` ${q < 0 ? '-' : '+'} \\sum_{k=1}^{${n}} ${Math.abs(q)}` : ''}$`, `$\\sum_{k=1}^{${n}} k = \\frac{${n} \\cdot ${n + 1}}{2} = ${tri(n)}$${q ? `; sabit $${n}$ kez: $${n} \\cdot ${Math.abs(q)} = ${n * Math.abs(q)}$` : ''}`, `Sonuç: $${par(p)} \\cdot ${tri(n)} ${q < 0 ? '-' : '+'} ${Math.abs(q * n)} = ${ans}$`],
        });
      }
      const n = r.int(5, 12);
      const p = r.int(-3, 4);
      const ans = sq(n) + p * tri(n);
      const body = p === 0 ? 'k^2' : `k^2 ${p < 0 ? '-' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}k`;
      return numQ({
        text: `$\\sum_{k=1}^{${n}} (${body})$ toplamı kaçtır?`,
        ans,
        positive: false,
        wrong: [tri(n) ** 2 + p * tri(n), sq(n) + p * n, sq(n - 1) + p * tri(n - 1), sq(n) - p * tri(n)],
        sol: [`$\\sum k^2 = \\frac{${n} \\cdot ${n + 1} \\cdot ${2 * n + 1}}{6} = ${sq(n)}$`, `$\\sum k = \\frac{${n} \\cdot ${n + 1}}{2} = ${tri(n)}$`, `Sonuç: $${sq(n)} ${p < 0 ? '-' : '+'} ${Math.abs(p) === 1 ? '' : `${Math.abs(p)} \\cdot `}${tri(n)} = ${ans}$`],
        hint: '$\\sum k^2$ ile $\\left(\\sum k\\right)^2$ aynı değildir.',
      });
    },
    // sums of consecutive numbers
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(10, 40);
        return numQ({
          text: `$1 + 2 + 3 + \\dots + ${n}$ toplamı, yani $\\sum_{k=1}^{${n}} k$ kaçtır?`,
          ans: tri(n),
          wrong: [n * (n + 1), (n * (n - 1)) / 2, tri(n) + n + 1, n * n],
          sol: [`$\\sum_{k=1}^{${n}} k = \\frac{${n} \\cdot ${n + 1}}{2} = ${tri(n)}$`],
        });
      }
      if (lv === 2) {
        const m = r.int(5, 20);
        const n = m + r.int(8, 25);
        const ans = tri(n) - tri(m - 1);
        return numQ({
          text: `$\\sum_{k=${m}}^{${n}} k$ toplamı kaçtır?`,
          ans,
          wrong: [tri(n) - tri(m), tri(n - m), tri(n) - tri(m - 1) - m, tri(n) - m],
          sol: [`$\\sum_{k=1}^{${n}} k - \\sum_{k=1}^{${m - 1}} k$`, `$= ${tri(n)} - ${tri(m - 1)} = ${ans}$`],
          hint: `Baştan $${n}$'ye kadar topla, $${m - 1}$'e kadar olanı çıkar.`,
        });
      }
      if (r.bool()) {
        const n = r.int(8, 30);
        return numQ({
          text: `$\\sum_{k=1}^{n} k = ${tri(n)}$ olduğuna göre $n$ kaçtır?`,
          ans: n,
          wrong: [n + 1, n - 1, 2 * n, Math.round(tri(n) / 2)],
          sol: [`$\\frac{n(n + 1)}{2} = ${tri(n)}$, öyleyse $n(n + 1) = ${2 * tri(n)}$`, `$${n} \\cdot ${n + 1} = ${2 * tri(n)}$: $n = ${n}$`],
        });
      }
      const n = r.int(6, 25);
      return numQ({
        text: `$\\sum_{k=1}^{n} (2k - 1) = ${n * n}$ olduğuna göre $n$ kaçtır?`,
        ans: n,
        wrong: [n + 1, n - 1, 2 * n, (n * n + 1) / 2].filter((v) => Number.isInteger(v)),
        sol: [`$\\sum (2k - 1) = 2\\sum k - n = n(n + 1) - n = n^2$`, `$n^2 = ${n * n}$, öyleyse $n = ${n}$`],
        hint: 'Ardışık tek sayıların toplamı bir tam karedir.',
      });
    },
    // properties of the sum
    (r, lv) => {
      const n = r.int(8, 25);
      if (lv === 1) {
        const A = r.int(-20, 60);
        const c = r.nz(-5, 6);
        return numQ({
          text: `$\\sum_{k=1}^{${n}} a_k = ${A}$ olduğuna göre $\\sum_{k=1}^{${n}} (a_k ${c < 0 ? '-' : '+'} ${Math.abs(c)})$ kaçtır?`,
          ans: A + c * n,
          positive: false,
          wrong: [A + c, A * c, A + c * (n - 1), A - c * n],
          sol: [`$\\sum (a_k ${c < 0 ? '-' : '+'} ${Math.abs(c)}) = \\sum a_k ${c < 0 ? '-' : '+'} \\sum ${Math.abs(c)}$`, `Sabit $${n}$ kez toplanır: $${n} \\cdot ${Math.abs(c)} = ${n * Math.abs(c)}$`, `Sonuç: $${A} ${c < 0 ? '-' : '+'} ${n * Math.abs(c)} = ${A + c * n}$`],
        });
      }
      if (lv === 2) {
        const A = r.int(-20, 40);
        const B = r.int(-20, 40);
        const p = r.int(2, 5);
        const q = r.int(2, 4);
        const ans = p * A - q * B;
        return numQ({
          text: `$\\sum_{k=1}^{${n}} a_k = ${A}$ ve $\\sum_{k=1}^{${n}} b_k = ${B}$ olduğuna göre $\\sum_{k=1}^{${n}} (${p}a_k - ${q}b_k)$ kaçtır?`,
          ans,
          positive: false,
          wrong: [p * A + q * B, (p - q) * (A - B), A - B, p * A - B],
          sol: [`Toplam ayrılır, çarpanlar dışarı çıkar: $${p}\\sum a_k - ${q}\\sum b_k$`, `$${p} \\cdot ${par(A)} - ${q} \\cdot ${par(B)} = ${ans}$`],
        });
      }
      const M = r.int(5, 12);
      const N = M + r.int(5, 12);
      const B = r.int(5, 40);
      const A = B + r.int(10, 60);
      const p = r.int(2, 4);
      const c = r.nz(-3, 3);
      const ans = p * (A - B) + c * (N - M);
      return numQ({
        text: `$\\sum_{k=1}^{${N}} a_k = ${A}$ ve $\\sum_{k=1}^{${M}} a_k = ${B}$ olduğuna göre $\\sum_{k=${M + 1}}^{${N}} (${p}a_k ${c < 0 ? '-' : '+'} ${Math.abs(c)})$ kaçtır?`,
        ans,
        positive: false,
        wrong: [p * (A - B) + c * (N - M + 1), p * (A - B) + c * N, p * A + c * (N - M), p * (A - B) + c],
        sol: [`$\\sum_{k=${M + 1}}^{${N}} a_k = ${A} - ${B} = ${A - B}$`, `Terim sayısı: $${N} - ${M + 1} + 1 = ${N - M}$`, `$${p} \\cdot ${A - B} ${c < 0 ? '-' : '+'} ${N - M} \\cdot ${Math.abs(c)} = ${ans}$`],
        hint: 'Alt sınır $1$ değil: terim sayısını dikkatli say.',
      });
    },
  ],
};

export default [dizi, aritmetik, geometrik, toplam] satisfies Lesson[];
