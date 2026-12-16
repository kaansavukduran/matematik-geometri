// Üniversite · Fourier analizi ve kısmi türevli denklemler
import type { Lesson } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** wrong options that differ from the right one and from each other, filled from `pad` up to 4 */
function four(right: string, cands: string[], pad: string[] = []): string[] {
  const seen = new Set<string>([right]);
  const out: string[] = [];
  for (const c of [...cands, ...pad]) {
    if (out.length >= 4) break;
    if (seen.has(c)) continue;
    seen.add(c);
    out.push(c);
  }
  return out;
}

const r3 = (x: number) => Math.round(x * 1000) / 1000;

/** a sum of terms [coefficient, body] in LaTeX */
function sum(terms: [number, string][]): string {
  let out = '';
  for (const [c, b] of terms) {
    if (c === 0) continue;
    const a = Math.abs(c);
    const coef = b && a === 1 ? '' : tex(a);
    if (!out) out = `${c < 0 ? '-' : ''}${coef}${b}`;
    else out += ` ${c < 0 ? '-' : '+'} ${coef}${b}`;
  }
  return out || '0';
}

/** partial sum of the square wave series with n non-zero terms */
const square = (n: number) => (x: number) => {
  let s = 0;
  for (let k = 1; k <= n; k++) s += Math.sin((2 * k - 1) * x) / (2 * k - 1);
  return (4 / Math.PI) * s;
};

const PI = Math.PI;
const SUB = '₀₁₂₃₄₅₆₇₈₉';
/** a small whole number in subscript digits: 12 → ₁₂ */
const sub = (n: number) => String(n).replace(/\d/g, (d) => SUB[Number(d)]);
/** a number in plain text with a decimal comma */
const dec = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',').replace('-', '−');
/** sin(πξ)/(πξ): the transform of the pulse of width 1 */
const sinc = (x: number) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(PI * x) / (PI * x));
/** the triangle 1 − |2x − 1| on [0, 1] as a sine series, each mode multiplied by m(n) */
const triSeries = (m: (n: number) => number) => (x: number) => {
  let s = 0;
  for (let n = 1; n <= 99; n += 2) s += (8 / (n * n * PI * PI)) * Math.sin((n * PI) / 2) * m(n) * Math.sin(n * PI * x);
  return s;
};

// ---------------------------------------------------------------- Fourier serisi
const fourierSerisi: Lesson = {
  id: 'uni-fourier-serisi',
  goal: 'Dikliği kullanarak Fourier katsayılarını hesaplayabilir, kare dalganın serisini yazabilir ve serinin süreksizlik noktalarında neye yakınsadığını söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Keman ve flüt aynı notayı çalınca ses aynı yükseklikte ama farklı renktedir. Fark, dalganın biçimindedir.\n\nFourier şunu iddia etti: periyodik her dalga, frekansları $1, 2, 3, \\dots$ katı olan sinüs ve kosinüslerin toplamıdır. Bu toplamın katsayılarını nasıl buluruz?',
      viz: {
        t: 'plot',
        x: [-3.2, 3.2],
        y: [-1.8, 1.8],
        piTicks: true,
        legend: 'br',
        fns: [
          { f: (x) => Math.sin(x), label: 'sin x', tone: 'info' },
          { f: (x) => Math.sin(x) + Math.sin(2 * x) / 2 + Math.sin(3 * x) / 3, label: 'sin x + ½ sin 2x + ⅓ sin 3x', tone: 'acc' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$f$, periyodu $2\\pi$ olan bir fonksiyon olsun. **Fourier serisi**:\n\n$$f(x) \\sim \\frac{a_0}{2} + \\sum_{n=1}^{\\infty} \\left(a_n \\cos nx + b_n \\sin nx\\right)$$\n\n$\\sim$ işareti "serisi şudur" demektir; eşitlik ayrıca ispat ister.',
      rule: 'Fourier serisi: $\\frac{a_0}{2} + \\sum_{n \\ge 1} (a_n \\cos nx + b_n \\sin nx)$.',
    },
    {
      k: 'explain',
      text: '$[-\\pi, \\pi]$ üzerinde $\\langle f, g \\rangle = \\int f g \\, dx$ bir iç çarpımdır. Bu iç çarpıma göre $\\cos nx$ ve $\\sin nx$ fonksiyonları birbirine **diktir**: $m \\ne n$ ise $\\int_{-\\pi}^{\\pi} \\sin mx \\sin nx \\, dx = 0$.\n\nSürgü: $\\sin x \\sin nx$. $n \\ne 1$ iken artı ve eksi alanlar birbirini götürür.',
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 1, max: 4, value: 2 },
        view: (n) => ({
          t: 'plot',
          x: [-3.2, 3.2],
          y: [-1.2, 1.2],
          piTicks: true,
          fns: [{ f: (x: number) => Math.sin(x) * Math.sin(n * x), label: n === 1 ? 'sin x · sin x' : `sin x · sin ${n}x`, tone: 'acc' }],
          area: { f: (x: number) => Math.sin(x) * Math.sin(n * x), from: -Math.PI, to: Math.PI, tone: 'info' },
        }),
        caption: (n) => (n === 1 ? '$n = 1$: çarpım $\\sin^2 x \\ge 0$; eksi alan yok, integral $\\pi$.' : `$n = ${n}$: artı ve eksi alanlar eşit; integral $0$.`),
      },
      rule: '$m \\ne n$ için $\\int_{-\\pi}^{\\pi} \\sin mx \\sin nx \\, dx = 0$; $m = n \\ge 1$ için $\\pi$. Kosinüsler için de aynısı.',
    },
    {
      k: 'quiz',
      text: '$\\int_{-\\pi}^{\\pi} \\sin 3x \\cos 5x \\, dx$ kaçtır?',
      options: ['$\\pi$', '$2\\pi$', '$0$', '$\\frac{1}{8}$', '$-\\pi$'],
      answer: 2,
      why: 'İntegrali alınan fonksiyon tektir (tek · çift = tek); simetrik aralıkta integrali $0$\'dır. Ayrıca sinüs ve kosinüs her zaman diktir.',
      viz: {
        t: 'plot',
        x: [-3.2, 3.2],
        y: [-1.3, 1.3],
        piTicks: true,
        legend: 'br',
        fns: [
          { f: (x) => Math.sin(3 * x), label: 'sin 3x', tone: 'acc' },
          { f: (x) => Math.cos(5 * x), label: 'cos 5x', tone: 'info', dash: true },
        ],
      },
    },
    {
      k: 'example',
      text: 'Katsayı formülü: $f = \\sum b_m \\sin mx$ ise her iki yanı $\\sin nx$ ile çarpıp integral al.',
      lines: [
        '$\\int_{-\\pi}^{\\pi} f(x) \\sin nx \\, dx = \\sum_m b_m \\int_{-\\pi}^{\\pi} \\sin mx \\sin nx \\, dx$.',
        'Diklik: sağda yalnız $m = n$ terimi kalır, o da $b_n \\pi$.',
        'Öyleyse $b_n = \\frac{1}{\\pi} \\int_{-\\pi}^{\\pi} f(x) \\sin nx \\, dx$. Benzer biçimde $a_n$ kosinüsle bulunur.',
        'Kare dalga: $(0, \\pi)$ üzerinde $1$, $(-\\pi, 0)$ üzerinde $-1$. Tektir: $a_n = 0$.',
        '$b_n = \\frac{2}{\\pi} \\int_0^{\\pi} \\sin nx \\, dx = \\frac{2}{n\\pi}(1 - \\cos n\\pi)$.',
        '$n$ tekse $b_n = \\frac{4}{n\\pi}$, çiftse $0$.',
        '$f(x) \\sim \\frac{4}{\\pi}\\left(\\sin x + \\frac{\\sin 3x}{3} + \\frac{\\sin 5x}{5} + \\dots\\right)$.',
      ],
    },
    {
      k: 'explain',
      text: 'Sürgü toplanan terim sayısını değiştirir. Terim arttıkça kısmi toplam kare dalgaya yaklaşır. Ama sıçramanın yanındaki tepe kaybolmaz: yaklaşık $1{,}18$\'de kalır. Buna **Gibbs olayı** denir.',
      viz: {
        t: 'dyn',
        param: { label: 'Terim', min: 1, max: 25, value: 3 },
        view: (n) => ({
          t: 'plot',
          x: [-3.2, 3.2],
          y: [-1.5, 1.5],
          fns: [
            { f: (x: number) => (x > 0 ? 1 : -1), tone: 'dim', dash: true, from: -3.14, to: 3.14 },
            { f: square(n), label: 'kısmi toplam', tone: 'acc' },
          ],
          hlines: [1.179],
        }),
        caption: (n) => {
          const S = square(n);
          let m = 0;
          for (let i = 1; i < 2000; i++) m = Math.max(m, S((i / 2000) * Math.PI));
          return `$${n}$ terim: en yüksek değer $\\approx ${tex(r3(m))}$. Kesikli çizgi: $1{,}179$.`;
        },
        play: true,
      },
    },
    {
      k: 'explain',
      text: '**Dirichlet teoremi**: $f$ parça parça düzgünse (sonlu sayıda sıçrama, türevi parça parça sürekli) seri, $f$\'nin sürekli olduğu her noktada $f(x)$\'e yakınsar. Sıçrama noktasında ise iki yan limitin ortalamasına yakınsar.\n\nGibbs olayı yakınsamanın **düzgün** olmadığını gösterir.',
      rule: 'Dirichlet: seri sürekli noktada $f(x)$\'e, sıçramada $\\frac{f(x^+) + f(x^-)}{2}$ değerine yakınsar.',
      viz: {
        t: 'plot',
        x: [-3.2, 3.2],
        y: [-1.5, 1.5],
        piTicks: true,
        fns: [
          { f: () => -1, tone: 'dim', dash: true, from: -PI, to: 0 },
          { f: () => 1, tone: 'dim', dash: true, from: 0, to: PI },
          { f: square(15), label: '15 terim', tone: 'acc' },
        ],
        pts: [
          { x: 0, y: 1, open: true, tone: 'dim' },
          { x: 0, y: -1, open: true, tone: 'dim' },
          { x: 0, y: 0, label: 'ortalama 0', tone: 'warn' },
        ],
      },
    },
    {
      k: 'input',
      text: '$(-\\pi, \\pi)$ üzerinde $f(x) = x$ olsun (sonra $2\\pi$ periyotla sürdürülür). $b_2$ kaçtır? (Kısmi integrasyonla $b_n = \\frac{2(-1)^{n+1}}{n}$ bulunur.)',
      answer: -1,
      viz: {
        t: 'plot',
        x: [-3.3, 9.6],
        y: [-3.5, 3.5],
        piTicks: true,
        legend: 'br',
        fns: [
          { f: (x) => x, label: 'f(x) = x', tone: 'acc', from: -PI, to: PI },
          { f: (x) => x - 2 * PI, tone: 'acc', from: PI, to: 3 * PI },
          { f: (x) => Math.sin(2 * x), label: 'sin 2x', tone: 'info', dash: true },
        ],
      },
      hints: ['$n = 2$ koy.', '$(-1)^{3} = -1$.'],
      solution: '$b_2 = \\frac{2 \\cdot (-1)^3}{2} = -1$. Öyleyse $x \\sim 2\\sin x - \\sin 2x + \\frac{2}{3}\\sin 3x - \\dots$',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Sıçrama noktasında seri $f$\'nin tanımlı değerini değil, **ortalamayı** verir: kare dalga serisi $x = 0$\'da $0$ olur.\n\nKatsayı formüllerindeki çarpana dikkat et: $a_n$ ve $b_n$ için $\\frac{1}{\\pi}$, sabit terim ise $\\frac{a_0}{2}$ diye yazıldığı için aynı formülle hesaplanır.',
    },
    {
      k: 'quiz',
      text: 'Kare dalganın ($0 < x < \\pi$ için $1$, $-\\pi < x < 0$ için $-1$) Fourier serisi $x = \\pi$ noktasında hangi değere yakınsar?',
      options: ['$1$', '$-1$', '$\\frac{4}{\\pi}$', '$0$', 'Iraksar'],
      answer: 3,
      viz: {
        t: 'plot',
        x: [-0.2, 6.5],
        y: [-1.5, 1.6],
        piTicks: true,
        fns: [
          { f: () => 1, tone: 'acc', from: 0, to: PI },
          { f: () => -1, tone: 'acc', from: PI, to: 2 * PI },
        ],
        pts: [
          { x: PI, y: 1, open: true, tone: 'acc' },
          { x: PI, y: -1, open: true, tone: 'acc' },
        ],
        vlines: [PI],
        texts: [{ at: [PI + 0.45, 1.35], s: 'x = π ?', tone: 'warn' }],
      },
      why: 'Periyodik sürdürmede $x = \\pi$ bir sıçramadır: soldan $1$, sağdan $-1$. Ortalama $0$. Ayrıca her terim $\\sin(n\\pi) = 0$ olduğu için toplam doğrudan $0$\'dır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1807 ve 1822',
      who: 'Joseph Fourier',
      text: 'Fourier ısının yayılmasını incelerken her periyodik dalganın sinüs ve kosinüslerin toplamı olduğunu öne sürdü. Bu iddia dönemin matematikçilerince kuşkuyla karşılandı.\n\nDirichlet 1829\'da yakınsama için ilk kesin koşulları ispatladı. "Fonksiyon nedir?" sorusu bu tartışmayla netleşti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Elektrik şebekesinde $50$ Hz\'in katlarındaki **harmonikler** ölçülür; trafoları ısıtan bunlardır.\n- Sentezleyiciler sesi sinüslerin toplamı olarak kurar.\n- Matematik: $f(x) = x^2$ serisi $\\sum \\frac{1}{n^2} = \\frac{\\pi^2}{6}$ sonucunu verir.',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: 'Kare dalganın harmonikleri (bₙ)',
        data: [1, 2, 3, 4, 5, 6, 7].map((n) => ({ label: `b${sub(n)}`, value: n % 2 ? 4 / (n * PI) : 0, tone: n % 2 ? ('acc' as const) : ('dim' as const) })),
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $a_n = \\frac{1}{\\pi}\\int f \\cos nx$, $b_n = \\frac{1}{\\pi}\\int f \\sin nx$: dikliğin sonucu.\n- Tek fonksiyon: yalnız sinüs; çift fonksiyon: yalnız kosinüs.\n- Sıçramada seri ortalamaya yakınsar; Gibbs tepesi kalır.\n\nKarıştırma: noktasal yakınsama ile düzgün yakınsama; kare dalga serisi noktasal yakınsar, düzgün yakınsamaz.',
    },
  ],
  gens: [
    // a Fourier coefficient
    (r, lv) => {
      const n = r.int(1, 6);
      const sg = n % 2 ? 1 : -1; // (-1)^{n+1}
      if (lv === 1) {
        const c = r.pick([1, 2, 3]);
        return fracQ({
          text: `$(-\\pi, \\pi)$ üzerinde $f(x) = ${c === 1 ? '' : c}x$ fonksiyonunun Fourier serisinde $b_${n}$ kaçtır? ($x$ için $b_n = \\frac{2(-1)^{n+1}}{n}$.)`,
          ans: [2 * c * sg, n],
          wrong: [[-2 * c * sg, n], [2 * c, n], [c * sg, n], [2 * c * sg, n * n]],
          sol: [`$b_n$ doğrusaldır: $b_n(${c === 1 ? '' : c}x) = ${c === 1 ? '' : `${c} \\cdot `}\\frac{2(-1)^{n+1}}{n}$`, `$n = ${n}$: $(-1)^{${n + 1}} = ${sg}$`, `$b_${n} = ${fr(2 * c * sg, n)}$`],
        });
      }
      if (lv === 2) {
        const A = r.pick([1, 2, 3, 5]);
        const odd = n % 2 === 1;
        return fracQ({
          text: `Kare dalga: $(0, \\pi)$ üzerinde $${A}$, $(-\\pi, 0)$ üzerinde $-${A}$. Fourier serisinde $\\pi \\cdot b_${n}$ kaçtır?`,
          ans: odd ? [4 * A, n] : [0, 1],
          wrong: odd ? [[2 * A, n], [4 * A, n * n], [4, n], [-4 * A, n]] : [[4 * A, n], [2 * A, n], [4 * A, n * n], [4 * A, 1], [2 * A, 1], [A, n]],
          sol: [`$b_n = \\frac{2}{\\pi}\\int_0^{\\pi} ${A} \\sin nx \\, dx = \\frac{2 \\cdot ${A}}{n\\pi}(1 - \\cos n\\pi)$`, `$n = ${n}$: $\\cos ${n}\\pi = ${odd ? -1 : 1}$`, odd ? `$\\pi b_${n} = \\frac{4 \\cdot ${A}}{${n}} = ${fr(4 * A, n)}$` : `$1 - \\cos n\\pi = 0$: $b_${n} = 0$`],
        });
      }
      const k = r.nz(-3, 3);
      return fracQ({
        text: `$(-\\pi, \\pi)$ üzerinde $f(x) = x^2 ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}x$. Fourier serisinde $b_${n}$ kaçtır? ($x^2$ için $a_n = \\frac{4(-1)^n}{n^2}$, $x$ için $b_n = \\frac{2(-1)^{n+1}}{n}$.)`,
        ans: [2 * k * sg, n],
        wrong: [[-4 * sg, n * n], [-4 * sg + 2 * k * sg * n, n * n], [-2 * k * sg, n], [2 * sg, n]],
        sol: ['$x^2$ çifttir: sinüs katsayıları $0$\'dır.', `Yalnız $${k}x$ katkı verir: $b_n = ${k} \\cdot \\frac{2(-1)^{n+1}}{n}$`, `$b_${n} = ${fr(2 * k * sg, n)}$`],
      });
    },
    // the value of the series at a point
    (r, lv) => {
      if (lv === 3) {
        const c = r.nz(-5, 5);
        return numQ({
          text: `$f$, periyodu $2\\pi$ olan fonksiyon; $(-\\pi, \\pi)$ üzerinde $f(x) = x ${c < 0 ? '-' : '+'} ${Math.abs(c)}$. Fourier serisi $x = \\pi$ noktasında hangi değere yakınsar?`,
          ans: c,
          wrong: [Math.PI + c, -Math.PI + c, 0, 2 * c, Math.PI],
          fmt: (v: number) => (Math.abs(v - (Math.PI + c)) < 1e-6 ? `$\\pi ${c < 0 ? '-' : '+'} ${Math.abs(c)}$` : Math.abs(v - (c - Math.PI)) < 1e-6 ? `$${c} - \\pi$` : Math.abs(v - Math.PI) < 1e-6 ? '$\\pi$' : `$${tex(v)}$`),
          positive: false,
          sol: ['$x = \\pi$ periyodik sürdürmede bir sıçramadır.', `Soldan limit $\\pi ${c < 0 ? '-' : '+'} ${Math.abs(c)}$, sağdan limit ($-\\pi$\'nin sağı) $-\\pi ${c < 0 ? '-' : '+'} ${Math.abs(c)}$.`, `Ortalama: $${c}$`],
        });
      }
      const a = r.int(-4, 6);
      let b = r.int(-6, 4);
      if (b === a) b = a - 2;
      const x0 = lv === 1 ? r.pick(['\\frac{\\pi}{2}', '\\frac{\\pi}{3}', '-\\frac{\\pi}{4}', '-\\frac{2\\pi}{3}']) : '0';
      const neg = x0.startsWith('-');
      const ans = lv === 1 ? (neg ? b : a) : (a + b) / 2;
      return numQ({
        text: `$f$, periyodu $2\\pi$ olan fonksiyon: $(0, \\pi)$ üzerinde $${a}$, $(-\\pi, 0)$ üzerinde $${b}$. Fourier serisi $x = ${x0}$ noktasında hangi değere yakınsar?`,
        ans,
        wrong: [neg ? a : b, lv === 1 ? (a + b) / 2 : a, lv === 1 ? 0 : b, a + b, (a - b) / 2],
        positive: false,
        sol: lv === 1 ? [`$x = ${x0}$ noktasında $f$ süreklidir.`, `Dirichlet: seri $f(x) = ${ans}$ değerine yakınsar.`] : [`$x = ${x0}$ bir sıçrama noktasıdır.`, `Seri ortalamaya yakınsar: $\\frac{${a} + ${b < 0 ? `(${b})` : b}}{2} = ${tex(ans)}$`],
      });
    },
    // orthogonality integrals and parity
    (r, lv) => {
      if (lv === 1) {
        const m = r.int(1, 6);
        const n = r.bool(0.4) ? m : r.int(1, 6);
        const kind = r.pick(['ss', 'cc', 'sc']);
        const tr = (t: string, k: number) => `\\${t === 's' ? 'sin' : 'cos'} ${k === 1 ? '' : k}x`;
        const ans = kind === 'sc' || m !== n ? '$0$' : '$\\pi$';
        return mcq({
          text: `$\\int_{-\\pi}^{\\pi} ${tr(kind[0], m)} \\, ${tr(kind[1], n)} \\, dx$ kaçtır?`,
          right: ans,
          wrong: four(ans, ['$0$', '$\\pi$', '$2\\pi$', '$\\frac{\\pi}{2}$', '$-\\pi$', '$1$']),
          sol: [kind === 'sc' ? 'Sinüs ve kosinüs her zaman diktir (integrali alınan fonksiyon tek).' : m !== n ? `$${m} \\ne ${n}$: farklı frekanslar diktir.` : `$m = n$: $\\int_{-\\pi}^{\\pi} ${tr(kind[0], m)}^2 dx = \\pi$ (ortalama değer $\\frac{1}{2}$, aralık $2\\pi$).`, `Sonuç: ${ans}`],
        });
      }
      const pool =
        lv === 2
          ? [
              { q: '$f$ çift bir fonksiyonsa Fourier serisinde hangisi kesinlikle sıfırdır?', right: 'Bütün $b_n$ katsayıları', wrong: ['Bütün $a_n$ katsayıları', 'Yalnız $a_0$', 'Tek indisli $a_n$\'ler', 'Hiçbiri'], sol: 'Çift $f$ ile tek $\\sin nx$ çarpımı tektir; simetrik aralıkta integrali $0$. Kosinüs katsayıları kalır.' },
              { q: '$f$ tek bir fonksiyonsa Fourier serisinde hangisi kesinlikle sıfırdır?', right: 'Bütün $a_n$ katsayıları ($a_0$ dahil)', wrong: ['Bütün $b_n$ katsayıları', 'Yalnız $b_1$', 'Çift indisli $b_n$\'ler', 'Hiçbiri'], sol: 'Tek $f$ ile çift $\\cos nx$ çarpımı tektir; integrali $0$. Yalnız sinüsler kalır.' },
              { q: '$b_n$ katsayısı hangi formülle bulunur?', right: '$\\frac{1}{\\pi}\\int_{-\\pi}^{\\pi} f(x) \\sin nx \\, dx$', wrong: ['$\\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi} f(x) \\sin nx \\, dx$', '$\\int_{-\\pi}^{\\pi} f(x) \\sin nx \\, dx$', '$\\frac{1}{\\pi}\\int_{-\\pi}^{\\pi} f(x) \\cos nx \\, dx$', '$\\frac{1}{\\pi}\\int_{0}^{\\pi} f(x) \\sin x \\, dx$'], sol: '$\\int \\sin^2 nx = \\pi$ olduğu için iç çarpımı $\\pi$\'ye bölersin.' },
            ]
          : [
              { q: 'Kare dalganın kısmi toplamlarında Gibbs tepesi ne gösterir?', right: 'Yakınsama noktasaldır ama düzgün değildir', wrong: ['Seri hiçbir noktada yakınsamaz', 'Seri düzgün yakınsar', 'Katsayılar yanlış hesaplanmıştır', 'Terim sayısı artınca tepe yok olur'], sol: 'Her sabit $x$ için toplam yakınsar; ama $\\sup |S_N - f|$ sıfıra gitmez (tepe yaklaşık $0{,}18$ kalır). Düzgün yakınsamada bu supremum sıfıra giderdi.' },
              { q: 'Sürekli fonksiyonların düzgün limiti süreklidir. Bu, kare dalga serisi için ne söyler?', right: 'Sürekli kısmi toplamlar süreksiz bir limite düzgün yakınsayamaz', wrong: ['Kare dalga aslında süreklidir', 'Kısmi toplamlar süreksizdir', 'Seri düzgün yakınsar', 'Seri hiç yakınsamaz'], sol: 'Kısmi toplamlar sürekli, limit sıçramalı. Yakınsama düzgün olsaydı limit sürekli olurdu. Öyleyse yakınsama düzgün değildir.' },
              { q: 'Hangi koşul altında Fourier serisi her noktada $f(x)$\'e yakınsar?', right: '$f$ sürekli ve parça parça düzgünse', wrong: ['$f$ yalnız integrallenebilirse', '$f$ sıçramalıysa', '$a_n$ ve $b_n$ sıfırdan farklıysa', '$f$ tekse'], sol: 'Dirichlet: parça parça düzgün $f$ için seri sürekli noktalarda $f$\'e, sıçramalarda ortalamaya yakınsar. Sıçrama yoksa her noktada $f$\'e.' },
            ];
      const it = r.pick(pool);
      return mcq({ text: it.q, right: it.right, wrong: r.shuffle(it.wrong), sol: [it.sol] });
    },
  ],
};

// ---------------------------------------------------------------- Fourier dönüşümü
const fourierDonusumu: Lesson = {
  id: 'uni-fourier-donusumu',
  goal: 'Fourier dönüşümünü tanımlayabilir, dikdörtgen darbenin dönüşümünü hesaplayabilir, zaman ile frekans arasındaki ters ilişkiyi ve örnekleme kuralını kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir el çırpması ya da söylenen bir kelime periyodik değildir. Yine de içinde hangi frekansların ne kadar bulunduğunu sorabiliriz.\n\nFikir: periyodu sonsuza götür. Frekanslar $1, 2, 3, \\dots$ gibi ayrık olmaktan çıkar, sürekli bir eksen olur; toplam integrale döner.',
      viz: {
        t: 'dyn',
        param: { label: 'Periyot $P$', min: 2, max: 10, step: 0.5, value: 2 },
        view: (P) => {
          const segs: { a: [number, number]; b: [number, number]; tone: 'acc' }[] = [];
          for (let k = -Math.floor(3 * P); k <= Math.floor(3 * P); k++) segs.push({ a: [k / P, 0], b: [k / P, sinc(k / P)], tone: 'acc' });
          return { t: 'plot', x: [-3, 3], y: [-0.35, 1.15], fns: [{ f: sinc, tone: 'dim', dash: true }], segs, xLabel: 'ξ' };
        },
        caption: (P) => `Çizgi aralığı $1/P = ${tex(r3(1 / P))}$.`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: '**Fourier dönüşümü** ($\\xi$: "ksi", frekans):\n\n$$\\hat f(\\xi) = \\int_{-\\infty}^{\\infty} f(x)\\, e^{-2\\pi i x \\xi} \\, dx$$\n\n**Ters dönüşüm** $f(x) = \\int \\hat f(\\xi)\\, e^{2\\pi i x \\xi} \\, d\\xi$ fonksiyonu geri verir. $|\\hat f(\\xi)|$, $\\xi$ frekansının sinyaldeki payıdır.',
      viz: {
        t: 'plot',
        x: [-2.5, 2.5],
        y: [-0.1, 1.2],
        fns: [{ f: (x) => Math.exp(-PI * x * x), label: 'f(x) = e^(−πx²), f̂(ξ) = e^(−πξ²)', tone: 'acc' }],
      },
      rule: '$\\hat f(\\xi) = \\int f(x) e^{-2\\pi i x \\xi} dx$; ters dönüşüm $f(x) = \\int \\hat f(\\xi) e^{2\\pi i x \\xi} d\\xi$.',
    },
    {
      k: 'quiz',
      text: 'Tanıma göre $\\hat f(0)$ neye eşittir?',
      options: ['$f(0)$', '$\\int f(x)\\, dx$, yani grafiğin altındaki toplam alan', '$0$', 'Her zaman $1$', '$f$\'nin en büyük değeri'],
      answer: 1,
      why: '$\\xi = 0$ için $e^{0} = 1$: $\\hat f(0) = \\int f(x) dx$. Sıfır frekansı sinyalin ortalama düzeyini (doğru akım bileşenini) ölçer.',
    },
    {
      k: 'explain',
      text: 'Genişliği $a$, yüksekliği $1$ olan dikdörtgen darbenin dönüşümü:\n\n$$\\hat f(\\xi) = \\frac{\\sin(\\pi a \\xi)}{\\pi \\xi}$$\n\nSürgüyle $a$\'yı değiştir: darbe daraldıkça dönüşüm genişler. İlk sıfır $\\xi = 1/a$\'dadır.',
      viz: {
        t: 'dyn',
        param: { label: 'a', min: 0.5, max: 2, step: 0.25, value: 1 },
        view: (a) => ({
          t: 'plot',
          x: [-4, 4],
          y: [-0.6, 2.2],
          fns: [{ f: (x: number) => (Math.abs(x) < 1e-9 ? a : Math.sin(Math.PI * a * x) / (Math.PI * x)), label: 'f̂(ξ)', tone: 'acc' }],
          pts: [{ x: 1 / a, y: 0, label: '1/a', tone: 'warn' }],
          xLabel: 'ξ',
        }),
        caption: (a) => `$\\hat f(0) = ${tex(a)}$, ilk sıfır $\\xi = ${tex(r3(1 / a))}$.`,
      },
      rule: 'Belirsizlik ilkesi: sinyal zamanda ne kadar dar ise frekansta o kadar geniştir.',
    },
    {
      k: 'example',
      text: 'Dikdörtgen darbe: $|x| < a/2$ için $f(x) = 1$, dışarıda $0$. $\\hat f$\'yi hesapla.\n\nTahtada $a = 1$, $\\xi = 1$: $\\cos 2\\pi x$\'in artı ve eksi alanı eşit, $\\hat f(1) = 0$.',
      viz: {
        t: 'plot',
        x: [-1, 1],
        y: [-1.2, 1.3],
        legend: 'tl',
        fns: [
          { f: (x) => (Math.abs(x) < 0.5 ? 1 : 0), label: 'f (a = 1)', tone: 'dim', dash: true },
          { f: (x) => Math.cos(2 * PI * x), label: 'cos 2πx', tone: 'acc', from: -0.5, to: 0.5 },
        ],
        area: { f: (x) => Math.cos(2 * PI * x), from: -0.5, to: 0.5, tone: 'info' },
      },
      lines: [
        '$\\hat f(\\xi) = \\int_{-a/2}^{a/2} e^{-2\\pi i x \\xi} \\, dx$.',
        '$\\xi \\ne 0$: ilkel $\\frac{e^{-2\\pi i x \\xi}}{-2\\pi i \\xi}$.',
        'Sınırları koy: $\\frac{e^{\\pi i a \\xi} - e^{-\\pi i a \\xi}}{2\\pi i \\xi}$.',
        'Euler: $e^{i\\theta} - e^{-i\\theta} = 2i \\sin\\theta$.',
        '$\\hat f(\\xi) = \\frac{\\sin(\\pi a \\xi)}{\\pi \\xi}$; $\\xi \\to 0$ iken limit $a$.',
        'Sıfırlar: $\\pi a \\xi = k\\pi$, yani $\\xi = k/a$ ($k \\ne 0$).',
      ],
    },
    {
      k: 'explain',
      text: 'Temel özellikler:\n\n- Kaydırma: $f(x - x_0) \\to e^{-2\\pi i x_0 \\xi}\\, \\hat f(\\xi)$.\n- Ölçekleme ($c > 0$): $f(x/c) \\to c\\, \\hat f(c\\xi)$.\n- Türev: $f\' \\to 2\\pi i \\xi\\, \\hat f$.\n- **Evrişim** $(f * g)(x) = \\int f(y) g(x - y) dy$ için $\\widehat{f * g} = \\hat f \\cdot \\hat g$.\n\nTahtada: iki eş darbenin evrişimi üçgendir; dönüşümü $\\hat f^{\\,2}$.',
      viz: {
        t: 'plot',
        x: [-1.6, 1.6],
        y: [-0.15, 1.3],
        legend: 'tr',
        fns: [
          { f: (x) => (Math.abs(x) < 0.5 ? 1 : 0), label: 'f (darbe)', tone: 'info', dash: true },
          { f: (x) => Math.max(0, 1 - Math.abs(x)), label: 'f * f (üçgen)', tone: 'acc' },
        ],
      },
      rule: 'Evrişim teoremi: $\\widehat{f * g} = \\hat f \\cdot \\hat g$. Türev, frekansta $2\\pi i \\xi$ ile çarpmaya döner.',
    },
    {
      k: 'input',
      text: 'Genişliği $a = 5$ olan dikdörtgen darbenin dönüşümü hangi pozitif $\\xi$ değerinde ilk kez sıfır olur?',
      answer: '1/5',
      viz: {
        t: 'plot',
        x: [-4, 4],
        y: [-0.2, 1.5],
        fns: [{ f: (x) => (Math.abs(x) < 2.5 ? 1 : 0), label: 'f(x)', tone: 'acc' }],
        segs: [{ a: [-2.5, 1.2], b: [2.5, 1.2], tone: 'ok', label: 'a = 5' }],
        xLabel: 'x',
      },
      hints: ['$\\sin(\\pi a \\xi) = 0$ olmalı.', '$\\pi \\cdot 5 \\cdot \\xi = \\pi$.'],
      solution: '$5\\pi\\xi = \\pi$, $\\xi = \\frac{1}{5} = 0{,}2$.',
    },
    {
      k: 'explain',
      text: 'Bilgisayar sinyali $N$ örnekle tutar: $x_0, \\dots, x_{N-1}$. **Ayrık Fourier dönüşümü** (DFT):\n\n$$X_k = \\sum_{n=0}^{N-1} x_n\\, e^{-2\\pi i k n / N}$$\n\nDoğrudan hesap yaklaşık $N^2$ işlem ister; **hızlı Fourier dönüşümü** (FFT) yaklaşık $N \\log_2 N$.',
      rule: 'DFT: $X_k = \\sum_{n=0}^{N-1} x_n e^{-2\\pi i kn/N}$. FFT bunu $N \\log N$ işlemle hesaplar.',
      viz: {
        t: 'table',
        head: ['$N$', '$N^2$', '$N \\log_2 N$'],
        rows: [
          ['$8$', '$64$', '$24$'],
          ['$1024$', '$1\\,048\\,576$', { s: '$10\\,240$', tone: 'ok' }],
          ['$2^{20} \\approx 10^6$', '$\\approx 10^{12}$', { s: '$\\approx 2 \\cdot 10^{7}$', tone: 'ok' }],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Örnekleme hızı $f_s$ ise yalnız $f_s / 2$\'den küçük frekanslar doğru temsil edilir (**Nyquist** sınırı). Daha yüksek bir frekans, daha alçak bir frekans gibi görünür: **örtüşme**. Filmlerde geriye dönüyormuş gibi görünen tekerlek bunun örneğidir.\n\nAyrıca kitaplar $2\\pi$ çarpanını farklı yerlere koyar; formülleri karıştırma.',
      viz: {
        t: 'dyn',
        param: { label: 'Sinyal frekansı', min: 1, max: 9, step: 0.5, value: 3, unit: 'Hz' },
        view: (f) => {
          const fa = f <= 5 ? f : 10 - f;
          const fns: { f: (x: number) => number; label?: string; tone: 'acc' | 'err'; dash?: boolean }[] = [{ f: (x: number) => Math.cos(2 * PI * f * x), label: `${dec(f)} Hz`, tone: 'acc' }];
          if (f > 5) fns.push({ f: (x: number) => Math.cos(2 * PI * fa * x), label: `${dec(fa)} Hz (görünen)`, tone: 'err', dash: true });
          return {
            t: 'plot',
            x: [0, 1],
            y: [-1.3, 1.6],
            legend: 'tr',
            fns,
            pts: Array.from({ length: 11 }, (_, n) => ({ x: n / 10, y: Math.cos(2 * PI * f * (n / 10)), tone: 'ok' as const })),
            xLabel: 't (s)',
          };
        },
        caption: (f) =>
          f < 5
            ? `$f_s = 10$ Hz: $${tex(f)}$ Hz doğru görünür.`
            : f === 5
              ? '$f_s = 10$ Hz: $5$ Hz tam sınırda.'
              : `$f_s = 10$ Hz: $${tex(f)}$ Hz, $${tex(10 - f)}$ Hz gibi görünür.`,
        play: true,
      },
    },
    {
      k: 'quiz',
      text: 'CD sesi saniyede $44\\,100$ örnekle kaydedilir. Doğru temsil edilebilen en yüksek frekans kaç Hz\'dir?',
      options: ['$44\\,100$', '$88\\,200$', '$22\\,050$', '$11\\,025$', '$20\\,000$'],
      answer: 2,
      why: 'Nyquist sınırı $f_s / 2 = 22\\,050$ Hz. İnsan kulağı yaklaşık $20\\,000$ Hz\'e kadar duyar; bu yüzden bu örnekleme hızı seçildi.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1822 ve 1965',
      who: 'Joseph Fourier; James Cooley ve John Tukey',
      text: 'Fourier 1822\'deki ısı kitabında periyodik olmayan fonksiyonlar için integral biçimini de kullandı.\n\nCooley ve Tukey 1965\'te FFT algoritmasını yayımladı. Benzer bir fikri Gauss çok önce kullanmıştı ama yayımlamamıştı. FFT, dijital sinyal işlemeyi pratik hâle getirdi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- JPEG: görüntüyü $8 \\times 8$ bloklara böler, kosinüs dönüşümü alır, gözün fark etmediği yüksek frekansları atar.\n- MP3: sesi frekans bantlarına ayırıp duyulmayan bileşenleri atar.\n- MR cihazı ölçümleri frekans uzayında toplar; görüntü ters Fourier dönüşümüyle çıkar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\hat f(\\xi) = \\int f e^{-2\\pi i x\\xi}$: frekans içeriği. $\\hat f(0) = \\int f$.\n- Dar darbe, geniş dönüşüm. Evrişim çarpıma döner.\n- DFT ve FFT; Nyquist sınırı $f_s/2$.\n\nKarıştırma: Fourier serisi periyodik fonksiyonlar içindir (ayrık frekanslar); dönüşüm periyodik olmayanlar içindir (sürekli frekans).',
    },
  ],
  gens: [
    // the rectangular pulse and its transform
    (r, lv) => {
      const a = r.int(2, 9);
      const h = r.int(1, 5);
      if (lv === 1)
        return numQ({
          text: `Genişliği $${a}$, yüksekliği $${h}$ olan dikdörtgen darbe için $\\hat f(0)$ kaçtır?`,
          ans: a * h,
          wrong: [h, a, a + h, (a * h) / 2],
          sol: ['$\\hat f(0) = \\int f(x)\\, dx$: altındaki alan.', `$${a} \\cdot ${h} = ${a * h}$`],
        });
      if (lv === 2)
        return fracQ({
          text: `Genişliği $${a}$ olan dikdörtgen darbenin Fourier dönüşümü $\\frac{\\sin(\\pi a \\xi)}{\\pi \\xi}$. İlk pozitif sıfırı hangi $\\xi$\'dedir?`,
          ans: [1, a],
          wrong: [[a, 1], [1, 2 * a], [2, a], [1, a + 1]],
          sol: [`$\\sin(${a}\\pi\\xi) = 0$ ve $\\xi > 0$`, `$${a}\\pi\\xi = \\pi$: $\\xi = ${fr(1, a)}$`],
        });
      const c = r.int(2, 4);
      return fracQ({
        text: `$f$ genişliği $${a}$ olan dikdörtgen darbe; $g(x) = f(x / ${c})$. $\\hat g$\'nin ilk pozitif sıfırı hangi $\\xi$\'dedir?`,
        ans: [1, a * c],
        wrong: [[c, a], [1, a], [1, a + c], [a * c, 1]],
        sol: [`$g$, genişliği $${a} \\cdot ${c} = ${a * c}$ olan darbedir.`, `Ölçekleme: $\\hat g(\\xi) = ${c}\\hat f(${c}\\xi)$; sıfır $${c}\\xi = ${fr(1, a)}$`, `$\\xi = ${fr(1, a * c)}$`],
      });
    },
    // sampling and aliasing
    (r, lv) => {
      if (lv === 1) {
        const fs = r.pick([8000, 16000, 22050, 32000, 44100, 48000, 96000]);
        return numQ({
          text: `Bir kayıt saniyede $${tex(fs)}$ örnek alıyor. Doğru temsil edilebilen en yüksek frekans kaç Hz\'dir?`,
          ans: fs / 2,
          wrong: [fs, 2 * fs, fs / 4, fs / 2 - 1000],
          sol: ['Nyquist sınırı: $f_s / 2$', `$${tex(fs)} / 2 = ${tex(fs / 2)}$ Hz`],
        });
      }
      if (lv === 2) {
        const F = r.pick([3, 4, 5, 8, 10, 12, 15, 20]) * 1000;
        return numQ({
          text: `Bir sinyalde en yüksek frekans $${tex(F)}$ Hz. Örtüşme olmaması için örnekleme hızı en az kaç Hz\'den **büyük** olmalıdır?`,
          ans: 2 * F,
          wrong: [F, F / 2, 4 * F, 2 * F + 1000],
          sol: ['$f_s / 2 > F$ olmalı.', `$f_s > 2 \\cdot ${tex(F)} = ${tex(2 * F)}$ Hz`],
        });
      }
      const fs = r.pick([1000, 2000, 4000]);
      const f = fs / 2 + r.int(1, 9) * (fs / 20);
      return numQ({
        text: `Saniyede $${tex(fs)}$ örnek alınıyor. $${tex(f)}$ Hz\'lik bir sinüs kaydediliyor. Örtüşme sonucu kayıtta kaç Hz\'lik bir sinüs gibi görünür?`,
        ans: fs - f,
        wrong: [f, f - fs / 2, fs / 2, f + fs],
        sol: [`$${tex(f)} > ${tex(fs / 2)}$: Nyquist sınırının üstünde.`, `Örneklerde $f$ ile $f_s - f$ ayırt edilemez: $\\cos(2\\pi f n / f_s) = \\cos(2\\pi (f_s - f) n / f_s)$.`, `Görünen frekans: $${tex(fs)} - ${tex(f)} = ${tex(fs - f)}$ Hz`],
      });
    },
    // a 4-point DFT
    (r, lv) => {
      const x = [r.int(-3, 5), r.int(-3, 5), r.int(-3, 5), r.int(-3, 5)];
      const xs = `(${x.join(', ')})`;
      const pp = (v: number) => (v < 0 ? `(${v})` : `${v}`);
      if (lv === 1) {
        const s = x.reduce((a, b) => a + b, 0);
        return numQ({
          text: `$N = 4$ örnek: $(x_0, x_1, x_2, x_3) = ${xs}$. DFT\'nin $X_0$ katsayısı kaçtır?`,
          ans: s,
          wrong: [s / 4, x[0], x[0] - x[1] + x[2] - x[3], s + 1],
          positive: false,
          sol: ['$k = 0$: her üstel çarpan $e^0 = 1$.', `$X_0 = ${x.map(pp).join(' + ')} = ${s}$`],
        });
      }
      if (lv === 2) {
        const v = x[0] - x[1] + x[2] - x[3];
        return numQ({
          text: `$N = 4$ örnek: $(x_0, x_1, x_2, x_3) = ${xs}$. DFT\'nin $X_2$ katsayısı kaçtır?`,
          ans: v,
          wrong: [x.reduce((a, b) => a + b, 0), x[0] + x[1] - x[2] - x[3], -v, x[0] - x[2]],
          positive: false,
          sol: ['$k = 2$: $e^{-2\\pi i \\cdot 2n/4} = e^{-i\\pi n} = (-1)^n$.', `$X_2 = ${pp(x[0])} - ${pp(x[1])} + ${pp(x[2])} - ${pp(x[3])} = ${v}$`],
        });
      }
      const re = x[0] - x[2];
      const im = -(x[1] - x[3]);
      const ans = re * re + im * im;
      return numQ({
        text: `$N = 4$ örnek: $(x_0, x_1, x_2, x_3) = ${xs}$. DFT\'nin $X_1$ katsayısı için $|X_1|^2$ kaçtır?`,
        ans,
        wrong: [Math.abs(re) + Math.abs(im), re * re - im * im, (x[0] + x[2]) ** 2 + (x[1] + x[3]) ** 2, re * re],
        sol: ['$k = 1$: $e^{-2\\pi i n/4} = (-i)^n$: sırayla $1, -i, -1, i$.', `$X_1 = (${pp(x[0])} - ${pp(x[2])}) - i(${pp(x[1])} - ${pp(x[3])}) = ${re} ${im < 0 ? '-' : '+'} ${Math.abs(im)}i$`, `$|X_1|^2 = ${pp(re)}^2 + ${pp(im)}^2 = ${ans}$`],
      });
    },
  ],
};


// ---------------------------------------------------------------- Isı denklemi
const BC: { cond: string; right: (L: number) => string }[] = [
  { cond: 'X(0) = 0, \\; X(L) = 0', right: (L) => `\\sin \\frac{n\\pi x}{${L}}` },
  { cond: "X'(0) = 0, \\; X'(L) = 0", right: (L) => `\\cos \\frac{n\\pi x}{${L}}` },
  { cond: "X(0) = 0, \\; X'(L) = 0", right: (L) => `\\sin \\frac{(2n-1)\\pi x}{${2 * L}}` },
  { cond: "X'(0) = 0, \\; X(L) = 0", right: (L) => `\\cos \\frac{(2n-1)\\pi x}{${2 * L}}` },
];

const isiDenklemi: Lesson = {
  id: 'uni-isi-denklemi',
  goal: 'Isı denklemini türetir, uçları sabit sıcaklıktaki bir çubuk için değişkenlere ayırma ve Fourier sinüs serisiyle çözer, modların neden farklı hızla söndüğünü açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Ortası ısıtılmış bir metal çubuğun uçlarını buza değdiriyorsun. Sıcaklık çubuk boyunca zamanla nasıl değişir?\n\nBilinmeyen artık tek değişkenli bir fonksiyon değil: $u(x, t)$, $x$ noktasında $t$ anındaki sıcaklık. Denklem iki değişkenli türevleri içerir: **kısmi türevli denklem** (KTD).',
      viz: {
        t: 'dyn',
        param: { label: 'Zaman $t$', min: 0, max: 0.1, step: 0.0025, value: 0 },
        view: (t) => ({
          t: 'plot',
          x: [0, 1],
          y: [-0.1, 1.15],
          fns: [
            { f: (x: number) => Math.max(0, 1 - Math.abs(2 * x - 1)), tone: 'dim', dash: true },
            { f: triSeries((n) => Math.exp(-n * n * PI * PI * t)), label: 'u(x, t)', tone: 'err' },
          ],
          pts: [
            { x: 0, y: 0, label: 'buz', tone: 'info' },
            { x: 1, y: 0, label: 'buz', tone: 'info' },
          ],
          xLabel: 'x',
        }),
        caption: (t) => `$t = ${tex(t)}$: ortası $\\approx ${tex(r3(triSeries((n) => Math.exp(-n * n * PI * PI * t))(0.5)))}$.`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Bir nokta, iki komşusunun ortalamasından sıcaksa soğur, soğuksa ısınır. Komşuların ortalaması ile noktanın farkı yaklaşık $\\frac{h^2}{2} u_{xx}$\'tir ($h$: komşu uzaklığı). Öyleyse:\n\n$$u_t = k\\, u_{xx}$$\n\n$k > 0$ ısı yayılım katsayısıdır; $u_t = \\frac{\\partial u}{\\partial t}$.',
      viz: {
        t: 'plot',
        x: [0, 1],
        y: [-0.1, 1.2],
        fns: [{ f: (x) => Math.sin(PI * x), label: 'u(x)', tone: 'err' }],
        segs: [
          { a: [0.25, Math.SQRT1_2], b: [0.75, Math.SQRT1_2], tone: 'dim', dash: true },
          { a: [0.5, 1], b: [0.5, 0.75], tone: 'info', arrow: true },
        ],
        pts: [
          { x: 0.25, y: Math.SQRT1_2, label: 'x − h', tone: 'acc' },
          { x: 0.5, y: 1, label: 'x', tone: 'acc' },
          { x: 0.75, y: Math.SQRT1_2, label: 'x + h', tone: 'acc' },
          { x: 0.5, y: Math.SQRT1_2, label: 'ortalama', tone: 'warn' },
        ],
        xLabel: 'x',
      },
      rule: 'Isı denklemi: $u_t = k\\, u_{xx}$. Sıcaklığın değişim hızı, profilin eğriliğiyle orantılıdır.',
    },
    {
      k: 'explain',
      text: 'Tek çözüm için ek koşullar gerekir. Uzunluğu $L$ olan çubuk:\n\n- **Sınır koşulu**: uçlar $0$ derecede, $u(0, t) = u(L, t) = 0$.\n- **Başlangıç koşulu**: $u(x, 0) = f(x)$.\n\nBu üçü birlikte iyi konmuş bir problemdir: çözüm vardır, tektir ve $f$\'ye sürekli bağlıdır.',
      viz: {
        t: 'plot',
        x: [-0.05, 1.05],
        y: [-0.1, 1.2],
        hideNums: ['y'],
        fns: [{ f: (x) => 4 * x * (1 - x), label: 'u(x, 0) = f(x)', tone: 'err', from: 0, to: 1 }],
        pts: [
          { x: 0, y: 0, label: 'u(0, t) = 0', tone: 'info' },
          { x: 1, y: 0, label: 'u(L, t) = 0', tone: 'info' },
        ],
        xLabel: 'x',
      },
    },
    {
      k: 'quiz',
      text: 'Bir noktada sıcaklık profili yerel bir tepe yapıyor ($u_{xx} < 0$). O noktada $u_t$ için ne söylenir?',
      options: ['$u_t > 0$: nokta ısınır', '$u_t = 0$', '$u_t < 0$: nokta soğur', '$u_t$ için bilgi yetmez', '$u_t = u_{xx}^2$'],
      answer: 2,
      viz: {
        t: 'plot',
        x: [0, 1],
        y: [0, 1.1],
        hideNums: ['y'],
        fns: [{ f: (x) => 0.45 + 0.45 * Math.exp(-(((x - 0.5) / 0.13) ** 2)), label: 'u(x, t)', tone: 'err' }],
        pts: [{ x: 0.5, y: 0.9, label: 'tepe', tone: 'warn' }],
        xLabel: 'x',
      },
      why: '$u_t = k u_{xx}$ ve $k > 0$: işaret $u_{xx}$\'inkiyle aynıdır. Tepe noktası komşularından sıcaktır; ısı dışarı akar, nokta soğur.',
    },
    {
      k: 'example',
      text: 'Değişkenlere ayırma: $u(x, t) = X(x)\\, T(t)$ biçiminde çözüm ara.',
      viz: {
        t: 'dyn',
        param: { label: 'Mod $n$', min: 1, max: 5, value: 2 },
        view: (n) => ({
          t: 'plot',
          x: [0, 1],
          y: [-1.2, 1.3],
          fns: [{ f: (x: number) => Math.sin(n * PI * x), label: n === 1 ? 'X₁ = sin πx' : `X${sub(n)} = sin ${n}πx`, tone: 'acc' }],
          pts: Array.from({ length: n - 1 }, (_, j) => ({ x: (j + 1) / n, y: 0, tone: 'warn' as const })),
          xLabel: 'x (L = 1)',
        }),
        caption: (n) => `$\\lambda_{${n}} = ${n === 1 ? '' : n * n}\\pi^2$, $${n - 1}$ iç sıfır, çarpan $e^{-${n === 1 ? '' : n * n}\\pi^2 k t}$.`,
      },
      lines: [
        'Denkleme koy: $X T\' = k X\'\' T$, yani $\\frac{T\'}{kT} = \\frac{X\'\'}{X}$.',
        'Sol yalnız $t$\'ye, sağ yalnız $x$\'e bağlı: ikisi aynı sabite eşittir, $-\\lambda$ de.',
        '$X\'\' + \\lambda X = 0$, $X(0) = X(L) = 0$: sıfırdan farklı çözüm yalnız $\\lambda_n = \\left(\\frac{n\\pi}{L}\\right)^2$ için.',
        '$X_n = \\sin \\frac{n\\pi x}{L}$, $n = 1, 2, 3, \\dots$',
        '$T\' = -k\\lambda_n T$: $T_n = e^{-k \\lambda_n t}$.',
        'Her $u_n = e^{-k(n\\pi/L)^2 t} \\sin \\frac{n\\pi x}{L}$ bir çözümdür.',
      ],
    },
    {
      k: 'explain',
      text: 'Denklem doğrusal: çözümlerin toplamı da çözümdür.\n\n$$u(x, t) = \\sum_{n \\ge 1} b_n\\, e^{-k (n\\pi/L)^2 t} \\sin \\frac{n\\pi x}{L}$$\n\n$t = 0$ koy: $f(x) = \\sum b_n \\sin \\frac{n\\pi x}{L}$. Öyleyse $b_n$, $f$\'nin **Fourier sinüs katsayılarıdır**. Fourier\'nin seriyi bulma nedeni budur.',
      rule: '$b_n = \\frac{2}{L}\\int_0^L f(x) \\sin \\frac{n\\pi x}{L} dx$; $n$. mod $e^{-k(n\\pi/L)^2 t}$ hızıyla söner.',
      viz: {
        t: 'dyn',
        param: { label: 't', min: 0, max: 0.2, step: 0.01, value: 0 },
        view: (t) => ({
          t: 'plot',
          x: [0, 1],
          y: [-0.2, 1.2],
          fns: [
            { f: (x: number) => Math.exp(-Math.PI * Math.PI * t) * Math.sin(Math.PI * x) + 0.5 * Math.exp(-9 * Math.PI * Math.PI * t) * Math.sin(3 * Math.PI * x), label: 'u(x, t)', tone: 'err' },
            { f: (x: number) => Math.sin(Math.PI * x) + 0.5 * Math.sin(3 * Math.PI * x), tone: 'dim', dash: true },
          ],
          xLabel: 'x',
        }),
        caption: (t) => `$t = ${tex(t)}$: 1. mod genliği $${tex(r3(Math.exp(-Math.PI * Math.PI * t)))}$, 3. mod genliği $${tex(r3(0.5 * Math.exp(-9 * Math.PI * Math.PI * t)))}$.`,
        play: true,
      },
    },
    {
      k: 'input',
      text: '$L = \\pi$, $k = 1$, $f(x) = 3\\sin x + 2\\sin 2x$. $u\\left(\\frac{\\pi}{2}, \\ln 2\\right)$ kaçtır?',
      answer: '3/2',
      viz: {
        t: 'plot',
        x: [0, 3.2],
        y: [-2.3, 3.4],
        piTicks: true,
        legend: 'tr',
        fns: [
          { f: (x) => 3 * Math.sin(x), label: '3 sin x', tone: 'acc' },
          { f: (x) => 2 * Math.sin(2 * x), label: '2 sin 2x', tone: 'info' },
        ],
        vlines: [PI / 2],
        texts: [{ at: [PI / 2 + 0.25, -1.9], s: 'x = π/2', tone: 'warn' }],
      },
      hints: ['$u = 3e^{-t}\\sin x + 2e^{-4t}\\sin 2x$.', '$\\sin \\pi = 0$ ve $e^{-\\ln 2} = \\frac{1}{2}$.'],
      solution: '$u\\left(\\frac{\\pi}{2}, t\\right) = 3e^{-t} \\cdot 1 + 2e^{-4t} \\cdot 0 = 3e^{-t}$. $t = \\ln 2$: $\\frac{3}{2}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Yüksek modlar çok hızlı söner: üsteki $n^2$ yüzünden. Bu yüzden ısı her pürüzü hızla düzeltir; çözüm $t > 0$ için düzgündür.\n\nTersine çalışmaz: geçmişteki sıcaklığı bulmak ($t$\'yi geri almak) yüksek modları $e^{+n^2 t}$ ile büyütür. Geri ısı denklemi iyi konmuş değildir.',
      viz: {
        t: 'plot',
        x: [0, 1.5],
        y: [0, 1.1],
        legend: 'tr',
        fns: [
          { f: (t) => Math.exp(-t), label: 'n = 1', tone: 'acc' },
          { f: (t) => Math.exp(-4 * t), label: 'n = 2', tone: 'info' },
          { f: (t) => Math.exp(-9 * t), label: 'n = 3', tone: 'ok' },
        ],
        xLabel: 't',
        yLabel: 'genlik',
      },
    },
    {
      k: 'quiz',
      text: '$L = \\pi$, $k = 1$. $\\sin 3x$ modunun üsteki sönme katsayısı, $\\sin x$ modununkinin kaç katıdır?',
      options: ['$3$', '$27$', '$\\frac{1}{9}$', '$9$', '$1$'],
      answer: 3,
      why: '$n$. mod $e^{-n^2 t}$ ile söner: $3^2 = 9$. Isı denklemi zamanda birinci, uzayda ikinci türev içerir; bu yüzden kare gelir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1807 ve 1822',
      who: 'Joseph Fourier',
      text: 'Fourier ısı iletimini inceledi. Isı denklemini türetti ve değişkenlere ayırma ile trigonometrik serileri bu denklemi çözmek için geliştirdi.\n\nÇalışması 1822\'de *Isının Analitik Kuramı* adıyla kitap olarak yayımlandı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Görüntü işleme: Gauss bulanıklığı, görüntüye ısı denklemini bir süre uygulamaktır.\n- Finans: Black–Scholes opsiyon fiyat denklemi değişken değiştirerek ısı denklemine döner.\n- İşlemci soğutucuları ve bina yalıtımı bu denklemle tasarlanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $u_t = k u_{xx}$: değişim hızı eğrilikle orantılı.\n- $u = XT$ → $X_n = \\sin \\frac{n\\pi x}{L}$, $T_n = e^{-k(n\\pi/L)^2 t}$.\n- $b_n$: başlangıç profilinin sinüs katsayıları.\n\nKarıştırma: ısı denkleminde modlar söner ($e^{-\\dots t}$); dalga denkleminde salınır ($\\cos$).',
    },
  ],
  gens: [
    // decay constant of a mode, or the coefficient of a constant start
    (r, lv) => {
      const n = r.int(1, 5);
      const k = r.int(1, 4);
      if (lv === 1)
        return numQ({
          text: `$0 \\le x \\le \\pi$ çubuğunda $u_t = ${k === 1 ? '' : k}u_{xx}$, uçlar $0$. $u = e^{-ct} \\sin ${n === 1 ? '' : n}x$ bir çözümse $c$ kaçtır?`,
          ans: k * n * n,
          wrong: [k * n, n * n, k * k * n * n, k + n * n],
          sol: [`$u_t = -c\\,u$ ve $u_{xx} = -${n * n}\\,u$.`, `$-c = ${k} \\cdot (-${n * n})$`, `$c = ${k * n * n}$`],
        });
      if (lv === 2) {
        const L = r.pick([1, 2, 3, 4]);
        return fracQ({
          text: `$0 \\le x \\le ${L}$ çubuğunda $u_t = ${k === 1 ? '' : k}u_{xx}$, uçlar $0$. $u = e^{-ct} \\sin \\frac{${n}\\pi x}{${L}}$ bir çözümdür. $c / \\pi^2$ kaçtır?`,
          ans: [k * n * n, L * L],
          wrong: [[k * n * n, L], [k * n, L * L], [n * n, L * L], [k * n * n * L * L, 1]],
          sol: [`$u_{xx} = -\\left(\\frac{${n}\\pi}{${L}}\\right)^2 u$`, `$c = ${k} \\cdot \\frac{${n * n}\\pi^2}{${L * L}}$`, `$c / \\pi^2 = ${fr(k * n * n, L * L)}$`],
        });
      }
      const c0 = r.int(1, 6) * 5;
      const odd = n % 2 === 1;
      return fracQ({
        text: `$0 \\le x \\le \\pi$ çubuğunun başlangıç sıcaklığı her yerde $${c0}$; uçlar $0$\'a getiriliyor. Çözüm $u = \\sum b_n e^{-n^2 t}\\sin nx$. $\\pi \\cdot b_${n}$ kaçtır?`,
        ans: odd ? [4 * c0, n] : [0, 1],
        wrong: odd ? [[2 * c0, n], [4 * c0, n * n], [c0, n], [4 * c0, 1]] : [[4 * c0, n], [2 * c0, n], [c0, 1], [4 * c0, n * n], [4 * c0, 1], [c0, n]],
        sol: [`$b_n = \\frac{2}{\\pi}\\int_0^{\\pi} ${c0} \\sin nx \\, dx = \\frac{2 \\cdot ${c0}}{n\\pi}(1 - \\cos n\\pi)$`, `$n = ${n}$: $1 - \\cos ${n}\\pi = ${odd ? 2 : 0}$`, `$\\pi b_${n} = ${odd ? fr(4 * c0, n) : 0}$`],
      });
    },
    // eigenfunctions for different boundary conditions
    (r, lv) => {
      const L = r.pick([1, 2, 3, 4, 5]);
      const i = lv === 1 ? 0 : lv === 2 ? 1 : r.pick([2, 3]);
      const right = `$${BC[i].right(L)}$`;
      const cands = [...BC.filter((_, j) => j !== i).map((b) => `$${b.right(L)}$`), `$\\sin \\frac{n x}{${L}}$`, `$e^{n x / ${L}}$`];
      return mcq({
        text: `$X'' + \\lambda X = 0$, $${BC[i].cond.replace(/L/g, String(L))}$ problemi için $\\lambda > 0$ özfonksiyonları hangisidir? ($n = 1, 2, \\dots$)`,
        right,
        wrong: four(right, cands),
        sol: ['$\\lambda > 0$ için genel çözüm $X = A\\cos\\sqrt\\lambda x + B\\sin\\sqrt\\lambda x$.', i === 0 || i === 2 ? '$X(0) = 0$ ise $A = 0$: yalnız sinüs kalır.' : "$X'(0) = 0$ ise $B = 0$: yalnız kosinüs kalır.", i < 2 ? `İkinci koşul: $\\sqrt\\lambda \\cdot ${L} = n\\pi$.` : `İkinci koşul: $\\sqrt\\lambda \\cdot ${L} = \\frac{(2n-1)\\pi}{2}$.`, `Özfonksiyon: ${right}`],
      });
    },
    // steady state and the insulated rod
    (r, lv) => {
      if (lv === 3) {
        const a = r.int(2, 9) * 10;
        const b = r.int(0, 8) * 10;
        const [p, q] = r.pick([[1, 4], [1, 2], [3, 4], [2, 5]]);
        const ans = (a * p + b * (q - p)) / q;
        return numQ({
          text: `Uçları yalıtılmış ($u_x = 0$) bir çubukta, soldan uzunluğun $${fr(p, q)}$ kadarlık parçası $${a}$ derecede, kalanı $${b}$ derecede. Uzun süre sonra çubuğun sıcaklığı kaç derece olur?`,
          ans,
          wrong: [(a + b) / 2, a, b, a * p / q],
          sol: ['Yalıtılmış çubukta ısı kaybolmaz: $\\int_0^L u\\, dx$ sabittir.', 'Sonunda sıcaklık her yerde aynıdır: başlangıç ortalamasına eşit.', `Ortalama: $${a} \\cdot ${fr(p, q)} + ${b} \\cdot ${fr(q - p, q)} = ${tex(ans)}$`],
        });
      }
      const T1 = r.int(0, 10) * 10;
      const T2 = r.int(0, 10) * 10;
      const L = 10;
      const x0 = lv === 1 ? 5 : r.pick([1, 2, 3, 4, 6, 7, 8, 9]);
      const ans = T1 + ((T2 - T1) * x0) / L;
      return numQ({
        text: `$L = ${L}$ cm uzunluğundaki çubuğun sol ucu $${T1}$, sağ ucu $${T2}$ derecede tutuluyor. Uzun süre sonra ($u_t = 0$) $x = ${x0}$ cm noktasındaki sıcaklık kaç derecedir?`,
        ans,
        wrong: [(T1 + T2) / 2, T2 + ((T1 - T2) * x0) / L, T1, T2],
        sol: ['Kararlı durumda $u_t = 0$, yani $u_{xx} = 0$: $u$ doğrusaldır.', `$u(x) = ${T1} + \\frac{${T2} - ${T1}}{${L}}x$`, `$u(${x0}) = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Dalga denklemi
const tri = (x: number) => Math.max(0, 1 - Math.abs(x));

const dalgaDenklemi: Lesson = {
  id: 'uni-dalga-denklemi',
  goal: 'Dalga denklemini telin hareketinden türetir, d\'Alembert çözümünü ve uçları sabit telin harmoniklerini kullanarak frekans hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Gitarın teli çekilince bir nota duyulur. Ama tek bir frekans yoktur: aynı anda iki katı, üç katı... frekanslar da titreşir. Telin boyu yarıya inince nota bir oktav yükselir.\n\nBunların hepsi tek bir denklemden çıkar.',
      viz: {
        t: 'dyn',
        param: { label: 'Zaman $t$', min: 0, max: 2, step: 0.05, value: 0 },
        view: (t) => ({
          t: 'plot',
          x: [0, 1],
          y: [-1.2, 1.2],
          hideNums: ['y'],
          fns: [
            { f: (x: number) => Math.max(0, 1 - Math.abs(2 * x - 1)), tone: 'dim', dash: true },
            { f: triSeries((n) => Math.cos(n * PI * t)), label: 'tel', tone: 'acc' },
          ],
          xLabel: 'x',
        }),
        caption: (t) => `$t = ${tex(t)}$: tel $t = 1$\'de ters, $t = 2$\'de başta.`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: '$u(x, t)$: telin $x$ noktasının dikey yer değiştirmesi. Küçük bir parçaya Newton\'un ikinci yasasını uygula: kütle $\\mu\\, dx$ ($\\mu$: birim boy kütlesi), net kuvvet yaklaşık $T u_{xx}\\, dx$ ($T$: gerilme).\n\n$$u_{tt} = c^2 u_{xx}, \\quad c = \\sqrt{T / \\mu}$$',
      viz: {
        t: 'plot',
        x: [0, 1],
        y: [-0.02, 0.42],
        bare: true,
        fns: [
          { f: (x) => 0.3 * Math.sin(PI * x), tone: 'dim' },
          { f: (x) => 0.3 * Math.sin(PI * x), tone: 'acc', from: 0.2, to: 0.45 },
        ],
        segs: [
          { a: [0.2, 0.1763], b: [0.081, 0.0853], tone: 'info', arrow: true, label: 'T' },
          { a: [0.45, 0.2963], b: [0.598, 0.3182], tone: 'info', arrow: true, label: 'T' },
          { a: [0.325, 0.2558], b: [0.325, 0.16], tone: 'err', arrow: true, label: 'net' },
        ],
        texts: [{ at: [0.3, 0.34], s: 'μ dx', tone: 'acc' }],
      },
      rule: 'Dalga denklemi: $u_{tt} = c^2 u_{xx}$. Telde dalga hızı $c = \\sqrt{T/\\mu}$.',
    },
    {
      k: 'explain',
      text: 'Her $F(x - ct)$ bir çözümdür: biçimi bozulmadan $c$ hızıyla sağa giden dalga. $G(x + ct)$ sola gider.\n\nSürgü: başlangıçta duran bir tümsek ($c = 1$) iki eş yarıya ayrılır.',
      viz: {
        t: 'dyn',
        param: { label: 't', min: 0, max: 3, step: 0.25, value: 0 },
        view: (t) => ({
          t: 'plot',
          x: [-5, 5],
          y: [-0.2, 1.2],
          fns: [
            { f: (x: number) => 0.5 * (tri(x - t) + tri(x + t)), label: 'u(x, t)', tone: 'acc' },
            { f: tri, tone: 'dim', dash: true },
          ],
          xLabel: 'x',
        }),
        caption: (t) => (t >= 1 ? `$t = ${tex(t)}$: iki yarı ayrıldı; tepeler $x = \\pm ${tex(t)}$ noktasında, yükseklik $\\frac{1}{2}$.` : `$t = ${tex(t)}$: iki yarı hâlâ üst üste.`),
        play: true,
      },
      rule: 'd\'Alembert: $u = F(x - ct) + G(x + ct)$; iki yöne $c$ hızıyla giden dalgaların toplamı.',
    },
    {
      k: 'quiz',
      text: 'Gerilmesi $T = 100$ N, birim boy kütlesi $\\mu = 0{,}01$ kg/m olan telde dalga hızı kaçtır?',
      options: ['$10\\,000$ m/s', '$10$ m/s', '$100$ m/s', '$1$ m/s', '$1000$ m/s'],
      answer: 2,
      why: '$c = \\sqrt{100 / 0{,}01} = \\sqrt{10\\,000} = 100$ m/s. Karekökü almayı unutmak $10\\,000$ verir.',
    },
    {
      k: 'example',
      text: '$F(x - ct)$ neden çözümdür? Başlangıç koşulları verilince $F$ ve $G$ nasıl bulunur?',
      viz: {
        t: 'plot',
        x: [-2, 4],
        y: [-0.2, 1.5],
        fns: [
          { f: tri, label: 'F(x)', tone: 'dim', dash: true },
          { f: (x) => tri(x - 2), label: 'F(x − ct)', tone: 'acc' },
        ],
        segs: [{ a: [0, 1.15], b: [2, 1.15], tone: 'info', arrow: true, label: 'ct' }],
        xLabel: 'x',
      },
      lines: [
        'Zincir kuralı: $\\partial_t F(x - ct) = -cF\'$, $\\partial_t^2 = c^2 F\'\'$.',
        '$\\partial_x^2 F(x - ct) = F\'\'$. Öyleyse $u_{tt} = c^2 u_{xx}$.',
        'Başlangıç: $u(x, 0) = f(x)$ ve $u_t(x, 0) = g(x)$.',
        '$F + G = f$ ve $-cF\' + cG\' = g$ denklemlerini çöz.',
        'Sonuç: $u = \\frac{f(x - ct) + f(x + ct)}{2} + \\frac{1}{2c}\\int_{x - ct}^{x + ct} g(s)\\, ds$.',
        '$g = 0$ ise tümsek iki yarıya ayrılır: sürgüde gördüğün budur.',
      ],
    },
    {
      k: 'explain',
      text: 'Uçları sabit telde ($u(0, t) = u(L, t) = 0$) değişkenlere ayırma yine $\\sin \\frac{n\\pi x}{L}$ verir. Ama zaman kısmı sönmez, salınır: $\\cos \\frac{n\\pi c t}{L}$.\n\n$n$. modun frekansı $f_n = \\frac{nc}{2L}$: temel frekansın tam katları. Bunlara **harmonik** denir.',
      viz: {
        t: 'dyn',
        param: { label: 'Zaman $t$', min: 0, max: 2, step: 0.05, value: 0 },
        view: (t) => ({
          t: 'plot',
          x: [0, 1],
          y: [-1.2, 1.2],
          legend: 'br',
          fns: [
            { f: (x: number) => Math.sin(PI * x) * Math.cos(PI * t), label: 'n = 1', tone: 'acc' },
            { f: (x: number) => Math.sin(2 * PI * x) * Math.cos(2 * PI * t), label: 'n = 2', tone: 'info' },
            { f: (x: number) => Math.sin(3 * PI * x) * Math.cos(3 * PI * t), label: 'n = 3', tone: 'ok' },
          ],
          xLabel: 'x',
        }),
        caption: (t) => `$n$. mod $\\cos n\\pi t$ ile salınır; düğümler kıpırdamaz.`,
        play: true,
      },
      rule: 'Uçları sabit tel: $f_n = \\frac{n c}{2L}$, $n = 1, 2, 3, \\dots$ $n$. modda $n - 1$ iç düğüm vardır.',
    },
    {
      k: 'example',
      text: 'Bir gitar telinin titreşen boyu $L = 0{,}65$ m, dalga hızı $c = 286$ m/s. Temel frekans kaçtır?',
      lines: [
        '$f_1 = \\frac{c}{2L} = \\frac{286}{2 \\cdot 0{,}65}$.',
        '$2 \\cdot 0{,}65 = 1{,}3$.',
        '$f_1 = 286 / 1{,}3 = 220$ Hz: bu bir La notasıdır.',
        '$f_2 = 440$ Hz: bir oktav üstündeki La.',
        'Perdeye basıp boyu yarıya indirirsen $f_1$ iki katına çıkar.',
      ],
      viz: {
        t: 'plot',
        x: [0, 0.65],
        y: [-0.3, 0.3],
        hideNums: ['y'],
        fns: [
          { f: (x) => 0.2 * Math.sin((PI * x) / 0.65), label: '1. mod', tone: 'acc' },
          { f: (x) => -0.2 * Math.sin((PI * x) / 0.65), tone: 'acc', dash: true },
        ],
        segs: [{ a: [0, -0.25], b: [0.65, -0.25], tone: 'ok', label: 'L = 0,65 m' }],
        texts: [{ at: [0.325, 0.25], s: 'dalga boyu 2L = 1,3 m', tone: 'info' }],
        xLabel: 'x (m)',
      },
    },
    {
      k: 'input',
      text: 'Aynı telin üçüncü harmoniğinin frekansı kaç Hz\'dir?',
      answer: 660,
      unit: 'Hz',
      viz: {
        t: 'plot',
        x: [0, 0.65],
        y: [-0.3, 0.3],
        hideNums: ['y'],
        fns: [
          { f: (x) => 0.2 * Math.sin((3 * PI * x) / 0.65), label: '3. harmonik', tone: 'acc' },
          { f: (x) => -0.2 * Math.sin((3 * PI * x) / 0.65), tone: 'acc', dash: true },
        ],
        pts: [
          { x: 0.65 / 3, y: 0, tone: 'warn' },
          { x: 1.3 / 3, y: 0, tone: 'warn' },
        ],
        xLabel: 'x (m)',
      },
      hints: ['$f_n = n f_1$.'],
      solution: '$f_3 = 3 \\cdot 220 = 660$ Hz.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Dalga denklemi enerjiyi korur: modlar sönmez, yalnız salınır. Isı denkleminde ise her mod söner. Fark, zaman türevinin mertebesidir: $u_{tt}$ ile $u_t$.\n\nFrekans gerilmenin **karekökü** ile artar: gerilmeyi iki katına çıkarmak frekansı iki katına değil, $\\sqrt 2$ katına çıkarır.',
      viz: {
        t: 'plot',
        x: [0, 10],
        y: [-1.2, 1.5],
        legend: 'tr',
        fns: [
          { f: (t) => Math.cos(2 * t), label: 'dalga: cos ωt', tone: 'acc' },
          { f: (t) => Math.exp(-0.5 * t), label: 'ısı: e^(−λt)', tone: 'err' },
        ],
        xLabel: 't',
        yLabel: 'mod genliği',
      },
    },
    {
      k: 'quiz',
      text: 'Telin gerilmesi $4$ katına çıkarılıyor; boy ve kütle aynı. Temel frekans ne olur?',
      options: ['$4$ katına çıkar', 'Yarıya iner', 'Değişmez', '$16$ katına çıkar', '$2$ katına çıkar'],
      answer: 4,
      why: '$f_1 = \\frac{1}{2L}\\sqrt{T/\\mu}$; $\\sqrt 4 = 2$. Gitar akort edilirken burgu gerilmeyi değiştirir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1747',
      who: 'Jean le Rond d\'Alembert',
      text: 'd\'Alembert 1747\'de titreşen telin denklemini yazdı ve $F(x - ct) + G(x + ct)$ çözümünü buldu.\n\nDaniel Bernoulli çözümün sinüslerin toplamı olduğunu savundu; Euler buna karşı çıktı. "Her fonksiyon sinüslerin toplamı mı?" tartışması Fourier\'ye kadar sürdü.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Müzik aletleri: perde aralıkları, $f \\propto 1/L$ kuralıyla yerleştirilir.\n- Deprem bilimi: P ve S dalgaları farklı hızla gider; varış farkı depremin uzaklığını verir.\n- Maxwell denklemlerinden elektrik ve manyetik alan için dalga denklemi çıkar; hızı ışık hızıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $u_{tt} = c^2 u_{xx}$, $c = \\sqrt{T/\\mu}$.\n- d\'Alembert: $u = F(x - ct) + G(x + ct)$.\n- Sabit uçlu tel: $f_n = \\frac{nc}{2L}$, harmonikler.\n\nKarıştırma: frekans gerilmeyle değil gerilmenin karekökü ile, boyla ters orantılı değişir.',
    },
  ],
  gens: [
    // frequencies of a string
    (r, lv) => {
      if (lv === 1) {
        const L = r.pick([0.5, 1, 2]);
        const c = r.int(3, 12) * 40;
        const n = r.int(1, 4);
        const f = (n * c) / (2 * L);
        return numQ({
          text: `Uçları sabit bir telin boyu $${tex(L)}$ m, dalga hızı $${c}$ m/s. $${n}$. harmoniğin frekansı kaç Hz\'dir?`,
          ans: f,
          wrong: [(n * c) / L, c / (2 * L), (n * c * 2) / L, n * c],
          unit: 'Hz',
          sol: ['$f_n = \\frac{nc}{2L}$', `$f_${n} = \\frac{${n} \\cdot ${c}}{2 \\cdot ${tex(L)}} = ${tex(f)}$ Hz`],
        });
      }
      if (lv === 2) {
        const c = r.pick([100, 150, 200, 250, 300, 400]);
        const mu = r.pick([0.001, 0.002, 0.004, 0.005, 0.01]);
        const T = Math.round(c * c * mu * 1000) / 1000;
        const L = r.pick([0.5, 1]);
        const f = c / (2 * L);
        return numQ({
          text: `Telin gerilmesi $${tex(T)}$ N, birim boy kütlesi $${tex(mu)}$ kg/m, boyu $${tex(L)}$ m. Temel frekans kaç Hz\'dir?`,
          ans: f,
          wrong: [c / L, (c * c) / (2 * L), c, T / (2 * L)],
          unit: 'Hz',
          sol: [`$c = \\sqrt{${tex(T)} / ${tex(mu)}} = \\sqrt{${tex(c * c)}} = ${c}$ m/s`, `$f_1 = \\frac{c}{2L} = \\frac{${c}}{${tex(2 * L)}} = ${tex(f)}$ Hz`],
        });
      }
      let f0 = 220;
      let a = 4;
      let b = 2;
      for (let g = 0; g < 50; g++) {
        f0 = r.pick([110, 220, 330, 440]);
        a = r.pick([4, 9, 16]);
        b = r.pick([2, 3, 4]);
        if ((f0 * Math.sqrt(a)) % b === 0) break;
      }
      if ((f0 * Math.sqrt(a)) % b !== 0) [f0, a, b] = [220, 4, 2];
      const ans = (f0 * Math.sqrt(a)) / b;
      return numQ({
        text: `Bir telin temel frekansı $${f0}$ Hz. Gerilme $${a}$ katına çıkarılıyor, titreşen boy $${b}$ katına uzatılıyor. Yeni temel frekans kaç Hz\'dir?`,
        ans,
        wrong: [(f0 * a) / b, f0 * Math.sqrt(a) * b, f0 * Math.sqrt(a), (f0 * b) / Math.sqrt(a)],
        unit: 'Hz',
        sol: ['$f_1 = \\frac{1}{2L}\\sqrt{T/\\mu}$', `Gerilme $${a}$ kat: $\\sqrt{${a}} = ${Math.sqrt(a)}$ kat. Boy $${b}$ kat: $\\frac{1}{${b}}$ kat.`, `$${f0} \\cdot \\frac{${Math.sqrt(a)}}{${b}} = ${tex(ans)}$ Hz`],
      });
    },
    // d'Alembert with a triangular bump
    (r, lv) => {
      const c = r.int(1, 3);
      const w = r.pick([1, 2, 3]);
      if (lv === 1) {
        const x0 = r.int(-3, 3);
        const t = r.int(1, 4);
        return numQ({
          text: `Telde başlangıçta $x = ${x0}$ merkezli, duran bir tümsek var; $c = ${c}$. $t = ${t}$ anında sağa giden yarının tepesi hangi $x$ noktasındadır?`,
          ans: x0 + c * t,
          wrong: [x0 - c * t, x0 + t, c * t, x0 + 2 * c * t],
          positive: false,
          sol: ['$g = 0$: $u = \\frac{f(x - ct) + f(x + ct)}{2}$.', `Sağa giden yarı $f(x - ${c}t)$: tepe $x - ${c}t = ${x0}$ iken.`, `$x = ${x0} + ${c} \\cdot ${t} = ${x0 + c * t}$`],
        });
      }
      if (lv === 2)
        return fracQ({
          text: `Başlangıçta duran, genişliği $${2 * w}$ olan bir tümsek ($|x| \\le ${w}$ dışında sıfır) var; $c = ${c}$. İki yarı hangi $t$ anında birbirinden tamamen ayrılır?`,
          ans: [w, c],
          wrong: [[2 * w, c], [w, 2 * c], [c, w], [w * c, 1]],
          sol: [`Sağa giden yarı $[-${w} + ${c}t,\\; ${w} + ${c}t]$, sola giden $[-${w} - ${c}t,\\; ${w} - ${c}t]$ aralığında.`, `Ayrılma: $${w} - ${c}t \\le -${w} + ${c}t$, yani $${2 * c}t \\ge ${2 * w}$.`, `$t = ${fr(w, c)}$`],
        });
      const h = 4;
      const f = (s: number) => (h * Math.max(0, 2 - Math.abs(s))) / 2;
      const t = r.int(1, 2);
      const x = r.int(-3, 3);
      const A = f(x - c * t);
      const B = f(x + c * t);
      const ans = (A + B) / 2;
      return numQ({
        text: `$f(x) = 2(2 - |x|)$ ($|x| \\le 2$), dışarıda $0$; $u(x, 0) = f(x)$, $u_t(x, 0) = 0$, $c = ${c}$. $u(${x}, ${t})$ kaçtır?`,
        ans,
        wrong: [A + B, f(x), A, B === A ? A + 1 : B, f(x - t)],
        sol: [`$u(x, t) = \\frac{f(x - ${c}t) + f(x + ${c}t)}{2}$`, `$f(${x - c * t}) = ${A}$, $f(${x + c * t}) = ${B}$`, `$u(${x}, ${t}) = \\frac{${A} + ${B}}{2} = ${tex(ans)}$`],
      });
    },
    // nodes and missing modes
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(2, 9);
        return numQ({
          text: `Uçları sabit telde $${n}$. mod titreşiyor. Uçlar dışında kaç düğüm (hiç kıpırdamayan nokta) vardır?`,
          ans: n - 1,
          wrong: [n, n + 1, n - 2, 2 * n],
          sol: [`Mod biçimi $\\sin \\frac{${n}\\pi x}{L}$.`, `Sıfırları $x = \\frac{jL}{${n}}$, $j = 1, \\dots, ${n - 1}$`, `İç düğüm sayısı: $${n - 1}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(3, 8);
        const j = r.int(1, n - 1);
        const L = r.pick([1, 2, 3]);
        return fracQ({
          text: `Boyu $${L}$ m olan telde $${n}$. mod titreşiyor. Soldan $${j}$. iç düğüm kaç metrededir?`,
          ans: [j * L, n],
          wrong: [[j * L, n - 1], [j, n], [(j + 1) * L, n], [j * L, 2 * n]],
          sol: [`$\\sin \\frac{${n}\\pi x}{${L}} = 0$: $x = \\frac{j \\cdot ${L}}{${n}}$`, `$j = ${j}$: $x = ${fr(j * L, n)}$ m`],
        });
      }
      const m = r.int(2, 5);
      const N = r.int(8, 20);
      return numQ({
        text: `Tel tam $L/${m}$ noktasından çekilip bırakılıyor. O noktada düğümü olan modlar hiç uyarılmaz. İlk $${N}$ moddan kaçı **hiç** duyulmaz?`,
        ans: Math.floor(N / m),
        wrong: [N - Math.floor(N / m), Math.floor(N / m) + 1, Math.ceil(N / (m + 1)), m],
        sol: [`$n$. modun $x = L/${m}$ noktasında düğümü olması: $\\sin \\frac{n\\pi}{${m}} = 0$, yani $${m} \\mid n$.`, `$1, \\dots, ${N}$ arasında $${m}$ ile bölünen sayılar: $\\lfloor ${N}/${m} \\rfloor = ${Math.floor(N / m)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Laplace denklemi
/** Jacobi steps on a 5×5 grid: top edge 100, the other edges 0 */
function jacobi(k: number): number[][] {
  let g: number[][] = Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, () => (i === 0 ? 100 : 0)));
  for (let s = 0; s < k; s++) {
    const n = g.map((row) => [...row]);
    for (let i = 1; i < 4; i++) for (let j = 1; j < 4; j++) n[i][j] = (g[i - 1][j] + g[i + 1][j] + g[i][j - 1] + g[i][j + 1]) / 4;
    g = n;
  }
  return g;
}

const laplaceDenklemi: Lesson = {
  id: 'uni-laplace-denklemi',
  goal: 'Laplace denklemini kararlı sıcaklık olarak yorumlar, harmonik fonksiyonları tanır, ortalama değer özelliğini ve maksimum ilkesini kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'İnce bir metal levhanın kenarlarını farklı sabit sıcaklıklarda tutuyorsun. Uzun süre sonra sıcaklık artık değişmez. Bu son durumu, zamanı hiç hesaba katmadan bulabilir miyiz?\n\nIsı denkleminde $u_t = 0$ koy: geriye yalnız uzay türevleri kalır.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [4, 4], D: [0, 4], M: [2, 2] },
        polys: ['ABCD'],
        segs: [{ s: 'DC', tone: 'err' }],
        texts: [
          { at: [2, 4.4], s: '100°', tone: 'err' },
          { at: [2, -0.4], s: '0°', tone: 'info' },
          { at: [-0.5, 2], s: '0°', tone: 'info' },
          { at: [4.5, 2], s: '0°', tone: 'info' },
          { at: [2, 1.5], s: 'u = ?', tone: 'warn' },
        ],
        hide: ['A', 'B', 'C', 'D'],
        noName: ['M'],
      },
    },
    {
      k: 'explain',
      text: 'İki boyutta kararlı sıcaklık:\n\n$$\\Delta u = u_{xx} + u_{yy} = 0$$\n\n$\\Delta$ ("Laplasyen") ikinci kısmi türevlerin toplamıdır. Bu denklemi sağlayan fonksiyonlara **harmonik** denir. Örnekler: $x^2 - y^2$, $xy$, $e^x \\sin y$.\n\nTahtada $x^2 - y^2$\'nin düzey eğrileri: tepe ya da çukur yok, eyer var.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-3, 3],
        equal: true,
        legend: 'tr',
        curves: [
          { p: (s) => [Math.cosh(s), Math.sinh(s)], t: [-1.85, 1.85], tone: 'err', label: 'u = 1' },
          { p: (s) => [-Math.cosh(s), Math.sinh(s)], t: [-1.85, 1.85], tone: 'err' },
          { p: (s) => [Math.sinh(s), Math.cosh(s)], t: [-1.85, 1.85], tone: 'info', label: 'u = −1' },
          { p: (s) => [Math.sinh(s), -Math.cosh(s)], t: [-1.85, 1.85], tone: 'info' },
        ],
        segs: [
          { a: [-3, -3], b: [3, 3], tone: 'dim', dash: true, label: 'u = 0' },
          { a: [-3, 3], b: [3, -3], tone: 'dim', dash: true },
        ],
      },
      rule: 'Laplace denklemi: $\\Delta u = u_{xx} + u_{yy} = 0$. Çözümleri harmonik fonksiyonlardır.',
    },
    {
      k: 'explain',
      text: '**Ortalama değer özelliği**: $u$ harmonikse, merkezi $p$ olan her çember üzerinde $u$\'nun ortalaması $u(p)$\'dir.\n\nSonuç (**maksimum ilkesi**): sabit olmayan harmonik bir fonksiyon en büyük ve en küçük değerini bölgenin içinde değil, sınırında alır.',
      viz: {
        t: 'dyn',
        param: { label: 'Açı $\\theta$', min: 0, max: 360, step: 15, value: 30, unit: '°' },
        view: (d) => {
          const a = (d * PI) / 180;
          return {
            t: 'plot',
            x: [-1.6, 1.6],
            y: [-1.6, 1.6],
            equal: true,
            curves: [{ p: (s: number) => [Math.cos(s), Math.sin(s)], t: [0, 2 * PI], tone: 'info' }],
            segs: [{ a: [0, 0], b: [Math.cos(a), Math.sin(a)], tone: 'dim', dash: true }],
            pts: [
              { x: 0, y: 0, label: 'P', tone: 'ok' },
              { x: Math.cos(a), y: Math.sin(a), label: `u = ${dec(Math.cos(2 * a) + 0)}`, tone: 'acc' },
            ],
          };
        },
        caption: (d) => `$x^2 - y^2 \\approx ${tex(r3(Math.cos((2 * d * PI) / 180)) + 0)}$; ortalama $0 = u(P)$.`,
        play: true,
      },
      rule: 'Ortalama değer: $u(p) = \\frac{1}{2\\pi}\\int_0^{2\\pi} u(p + re^{i\\theta}) d\\theta$. Maksimum ilkesi: uç değerler sınırdadır.',
    },
    {
      k: 'quiz',
      text: 'Hangisi harmoniktir?',
      options: ['$x^2 + y^2$', '$x^3$', '$x^2 - y^2 + 3x$', '$xy + x^2$', '$e^x \\cos x$'],
      answer: 2,
      why: '$(x^2 - y^2 + 3x)_{xx} = 2$, $_{yy} = -2$: toplam $0$. $x^2 + y^2$ için toplam $4$; $xy + x^2$ için $2$; $x^3$ için $6x$.',
    },
    {
      k: 'example',
      text: '$u = x^3 - 3xy^2$ harmonik midir? Karmaşık analizle bağı nedir?\n\nTahtada $u$\'nun işareti: üç doğru üzerinde $u = 0$, arada $+$ ve $-$ sırayla gelir.',
      viz: {
        t: 'plot',
        x: [-2, 2],
        y: [-2, 2],
        equal: true,
        bare: true,
        segs: [
          { a: [0, -2], b: [0, 2], tone: 'dim', dash: true },
          { a: [-2, -2 / Math.sqrt(3)], b: [2, 2 / Math.sqrt(3)], tone: 'dim', dash: true },
          { a: [-2, 2 / Math.sqrt(3)], b: [2, -2 / Math.sqrt(3)], tone: 'dim', dash: true },
        ],
        texts: [0, 60, 120, 180, 240, 300].map((d, i) => ({
          at: [1.35 * Math.cos((d * PI) / 180), 1.35 * Math.sin((d * PI) / 180)] as [number, number],
          s: i % 2 ? '−' : '+',
          tone: i % 2 ? ('info' as const) : ('err' as const),
        })),
      },
      lines: [
        '$u_x = 3x^2 - 3y^2$, $u_{xx} = 6x$.',
        '$u_y = -6xy$, $u_{yy} = -6x$.',
        '$\\Delta u = 6x - 6x = 0$: harmonik.',
        '$z^3 = (x + iy)^3 = (x^3 - 3xy^2) + i(3x^2y - y^3)$.',
        'Holomorf bir fonksiyonun gerçel ve sanal kısımları harmoniktir: Cauchy–Riemann\'dan $u_{xx} = v_{yx} = -u_{yy}$.',
      ],
    },
    {
      k: 'explain',
      text: 'Bilgisayar levhayı bir ızgaraya böler. Ayrık biçimde $\\Delta u = 0$, her iç noktanın dört komşusunun ortalaması olması demektir. Her adımda her iç noktayı komşularının ortalamasıyla değiştir (**Jacobi yöntemi**).\n\nSürgü: üst kenar $100$, öteki kenarlar $0$.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 20, value: 0 },
        view: (k) => {
          const g = jacobi(k);
          return { t: 'table', rows: g.map((row, i) => row.map((v, j) => ((i === 0 || i === 4) && (j === 0 || j === 4) ? '·' : `$${tex(Math.round(v * 10) / 10)}$`))) };
        },
        caption: (k) => `$${k}$ adım: merkez $\\approx ${tex(Math.round(jacobi(k)[2][2] * 100) / 100)}$ (sonunda $25$).`,
        play: true,
      },
      rule: 'Ayrık Laplace: her iç nokta dört komşusunun ortalamasıdır, $u_{i,j} = \\frac{1}{4}(u_{i\\pm1,j} + u_{i,j\\pm1})$.',
    },
    {
      k: 'example',
      text: 'Kare levhanın üst kenarı $100$, öteki üç kenarı $0$ derece. Merkezin kararlı sıcaklığı neden tam $25$\'tir?',
      lines: [
        'Levhayı $90^\\circ$ döndür: sıcak kenar yana geçer, merkez yerinde kalır.',
        'Dört konum için dört çözüm al; merkezde hepsi aynı $m$ değerini verir.',
        'Denklem doğrusal: dört çözümün toplamı da harmoniktir.',
        'Toplamda her kenar $100$: tek çözüm sabit $100$ (maksimum ilkesi teklik verir).',
        'Öyleyse $4m = 100$, yani $m = 25$.',
      ],
      viz: {
        t: 'table',
        head: ['', 'Üst', 'Sağ', 'Alt', 'Sol', 'Merkez'],
        rows: [
          ['1', { s: '$100$', tone: 'err' }, '$0$', '$0$', '$0$', '$m$'],
          ['2', '$0$', { s: '$100$', tone: 'err' }, '$0$', '$0$', '$m$'],
          ['3', '$0$', '$0$', { s: '$100$', tone: 'err' }, '$0$', '$m$'],
          ['4', '$0$', '$0$', '$0$', { s: '$100$', tone: 'err' }, '$m$'],
          ['Toplam', '$100$', '$100$', '$100$', '$100$', { s: '$4m$', tone: 'ok' }],
        ],
      },
    },
    {
      k: 'input',
      text: 'Kare levhanın kenarları $100$, $60$, $20$ ve $0$ derecede tutuluyor. Kararlı durumda merkezin sıcaklığı kaç derecedir?',
      answer: 45,
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [4, 4], D: [0, 4], M: [2, 2] },
        polys: ['ABCD'],
        texts: [
          { at: [2, 4.4], s: '100°', tone: 'ok' },
          { at: [4.6, 2], s: '60°', tone: 'ok' },
          { at: [2, -0.4], s: '20°', tone: 'ok' },
          { at: [-0.5, 2], s: '0°', tone: 'ok' },
          { at: [2, 1.5], s: '?', tone: 'warn' },
        ],
        hide: ['A', 'B', 'C', 'D'],
        noName: ['M'],
      },
      hints: ['Her kenarın merkeze katkısı, o kenarın sıcaklığının dörtte biridir.'],
      solution: '$\\frac{100 + 60 + 20 + 0}{4} = 45$ derece.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Ortalama değer özelliği yalnız harmonik fonksiyonlar için doğrudur. $u = x^2 + y^2$ için merkezde $0$, çember üzerinde ortalama $r^2$ (tahtada $y = 0$ kesiti, $r = 1$).\n\nKenar sıcaklıkları verilince (**Dirichlet problemi**) çözüm tektir: iki çözümün farkı sınırda $0$ olan harmonik bir fonksiyondur; maksimum ilkesiyle her yerde $0$.',
      viz: {
        t: 'plot',
        x: [-1.5, 1.5],
        y: [-0.3, 1.6],
        fns: [{ f: (x) => x * x, tone: 'err' }],
        pts: [
          { x: 0, y: 0, label: 'merkez: 0', tone: 'warn' },
          { x: -1, y: 1, label: 'çember: 1', tone: 'ok' },
          { x: 1, y: 1, label: 'çember: 1', tone: 'ok' },
        ],
        hlines: [1],
      },
    },
    {
      k: 'quiz',
      text: 'Bir diskte harmonik $u$ fonksiyonunun sınırdaki değerleri $10$ ile $50$ arasında. Diskin içindeki bir noktada $u$ hangisi olabilir?',
      options: ['$60$', '$5$', '$-10$', '$30$', '$55$'],
      answer: 3,
      why: 'Maksimum ilkesi: iç değerler sınır değerlerinin en küçüğü ile en büyüğü arasındadır. $10$–$50$ aralığında yalnız $30$ var.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '18. yüzyıl sonu',
      who: 'Pierre-Simon Laplace',
      text: 'Laplace, gezegenlerin ve Ay\'ın hareketini incelerken kütle çekim potansiyelinin boş uzayda $\\Delta u = 0$ denklemini sağladığını kullandı.\n\nAynı denklem sonra elektrostatikte, ısıda ve akışkanlarda ortaya çıktı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Elektrostatik: yüksüz bölgede elektrik potansiyeli harmoniktir; kondansatör ve sensör tasarımı böyle yapılır.\n- İdeal akışkanın kanat çevresindeki akışı harmonik bir potansiyelle hesaplanır.\n- Görüntü onarma: silinen bölge, kenarlarından harmonik olarak doldurulur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\Delta u = 0$: kararlı durum; çözümler harmonik.\n- Ortalama değer özelliği ve maksimum ilkesi; Dirichlet problemi tek çözümlü.\n- Ayrık biçim: her nokta komşularının ortalaması.\n\nKarıştırma: harmonik fonksiyonun merkezdeki değeri çember üzerindeki **ortalamasıdır**, çemberin bir noktasındaki değeri değil.',
    },
  ],
  gens: [
    // the Laplacian of a polynomial
    (r, lv) => {
      if (lv === 1) {
        const a = r.nz(-5, 5);
        const b = r.nz(-5, 5);
        const c = r.int(-4, 4);
        const d = r.int(-4, 4);
        const u = [[a, 'x^2'], [b, 'y^2'], [c, 'xy'], [d, 'x']] as [number, string][];
        const s = u.filter(([k]) => k).map(([k, t], i) => `${k < 0 ? '-' : i ? '+' : ''} ${Math.abs(k) === 1 ? '' : Math.abs(k)}${t}`).join(' ');
        return numQ({
          text: `$u(x, y) = ${s}$ için $\\Delta u$ kaçtır?`,
          ans: 2 * a + 2 * b,
          wrong: [a + b, 2 * a, 2 * a + 2 * b + c, 2 * a - 2 * b],
          positive: false,
          sol: [`$u_{xx} = ${2 * a}$, $u_{yy} = ${2 * b}$ ($xy$ ve $x$ terimleri katkı vermez)`, `$\\Delta u = ${2 * a + 2 * b}$`],
        });
      }
      if (lv === 2) {
        const a = r.nz(-3, 3);
        const b = r.nz(-4, 4);
        const c = r.nz(-2, 2);
        const px = r.int(-3, 3);
        const py = r.int(-3, 3);
        const ans = 6 * a * px + 2 * b * px + 6 * c * py;
        return numQ({
          text: `$u(x, y) = ${sum([[a, 'x^3'], [b, 'xy^2'], [c, 'y^3']])}$ için $\\Delta u$ fonksiyonunun $(${px}, ${py})$ noktasındaki değeri kaçtır?`,
          ans,
          wrong: [6 * a * px + 6 * c * py, 6 * a * px - 2 * b * px + 6 * c * py, 2 * b * px, 3 * a * px + b * px + 3 * c * py],
          positive: false,
          sol: [`$u_{xx} = ${sum([[6 * a, 'x']])}$, $u_{yy} = ${sum([[2 * b, 'x'], [6 * c, 'y']])}$`, `$\\Delta u = ${sum([[6 * a + 2 * b, 'x'], [6 * c, 'y']])}$`, `$(${px}, ${py})$: $${ans}$`],
        });
      }
      const a = r.nz(-6, 6);
      if (r.bool())
        return fracQ({
          text: `$u(x, y) = ${sum([[a, 'x^3']])} + kxy^2$ harmonik olsun. $k$ kaçtır?`,
          ans: [-3 * a, 1],
          wrong: [[3 * a, 1], [-a, 3], [-a, 1], [-6 * a, 1]],
          sol: [`$u_{xx} = ${6 * a}x$, $u_{yy} = 2kx$`, `$${6 * a}x + 2kx = 0$`, `$k = ${-3 * a}$`],
        });
      return fracQ({
        text: `$u(x, y) = ${sum([[a, 'x^2y']])} + ky^3$ harmonik olsun. $k$ kaçtır?`,
        ans: [-a, 3],
        wrong: [[a, 3], [-3 * a, 1], [-a, 6], [-a, 1]],
        sol: [`$u_{xx} = ${2 * a}y$, $u_{yy} = 6ky$`, `$${2 * a}y + 6ky = 0$`, `$k = ${fr(-a, 3)}$`],
      });
    },
    // the discrete mean value
    (r, lv) => {
      const T = [r.int(0, 10) * 10, r.int(0, 10) * 10, r.int(0, 10) * 10, r.int(0, 10) * 10];
      const S = T.reduce((a, b) => a + b, 0);
      if (lv === 1) {
        const v = [r.int(0, 40), r.int(0, 40), r.int(0, 40), r.int(0, 40)];
        const s = v.reduce((a, b) => a + b, 0);
        return numQ({
          text: `Ayrık Laplace denkleminin bir çözümünde bir iç noktanın dört komşusunun değerleri $${v.join(', ')}$. Noktadaki değer kaçtır?`,
          ans: s / 4,
          wrong: [s, s / 2, (Math.max(...v) + Math.min(...v)) / 2, s / 5],
          sol: ['Ayrık Laplace: nokta, dört komşusunun ortalamasıdır.', `$\\frac{${v.join(' + ')}}{4} = ${tex(s / 4)}$`],
        });
      }
      if (lv === 2)
        return numQ({
          text: `Kare levhanın kenarları $${T.join('$, $')}$ derecede tutuluyor. Kararlı durumda merkezin sıcaklığı kaç derecedir?`,
          ans: S / 4,
          wrong: [(Math.max(...T) + Math.min(...T)) / 2, S, S / 2, T[0]],
          sol: ['Döndürme ve toplama: her kenar merkeze sıcaklığının dörtte birini katar.', `$\\frac{${T.join(' + ')}}{4} = ${tex(S / 4)}$`],
        });
      return numQ({
        text: `$5 \\times 5$ ızgarada $3 \\times 3$ iç nokta var. Kenarlar: üst $${T[0]}$, sağ $${T[1]}$, alt $${T[2]}$, sol $${T[3]}$. İç noktalar $0$ ile başlıyor. İki Jacobi adımından sonra merkezdeki değer kaçtır?`,
        ans: S / 16,
        wrong: [S / 4, 0, S / 8, T[0] / 4],
        sol: ['1. adım: merkezin komşuları hep iç nokta ($0$): merkez $0$ kalır.', `1. adım: kenar ortasındaki iç noktalar $\\frac{${T[0]}}{4}, \\frac{${T[1]}}{4}, \\frac{${T[2]}}{4}, \\frac{${T[3]}}{4}$ olur.`, `2. adım: merkez $= \\frac{1}{4} \\cdot \\frac{${S}}{4} = ${tex(S / 16)}$`],
      });
    },
    // mean value property: the average over a circle
    (r, lv) => {
      const a = r.nz(-3, 3);
      const b = r.nz(-4, 4);
      const c = r.nz(-4, 4);
      const d = r.nz(-5, 9);
      const x0 = lv === 1 ? 0 : r.int(-2, 2);
      const y0 = lv === 1 ? 0 : r.int(-2, 2);
      const R = r.int(1, 3);
      const cubic = lv === 3;
      const u = (x: number, y: number) => (cubic ? a * (x ** 3 - 3 * x * y * y) : a * (x * x - y * y)) + b * x + c * y + d;
      const us = `${a === 1 ? '' : a === -1 ? '-' : a}(${cubic ? 'x^3 - 3xy^2' : 'x^2 - y^2'}) ${sum([[b, 'x'], [c, 'y'], [d, '']]).replace(/^(?!-)/, '+ ').replace(/^-/, '- ')}`;
      const ans = u(x0, y0);
      return numQ({
        text: `$u(x, y) = ${us}$ harmoniktir. Merkezi $(${x0}, ${y0})$, yarıçapı $${R}$ olan çember üzerinde $u$ fonksiyonunun ortalaması kaçtır?`,
        ans,
        wrong: [u(x0 + R, y0), u(x0, y0 + R), d, ans + R * R, u(0, 0) === ans ? ans + 1 : u(0, 0)],
        positive: false,
        sol: ['Ortalama değer özelliği: ortalama, merkezdeki değere eşittir.', `$u(${x0}, ${y0}) = ${ans}$`],
      });
    },
  ],
};

export default [fourierSerisi, fourierDonusumu, isiDenklemi, dalgaDenklemi, laplaceDenklemi] satisfies Lesson[];
