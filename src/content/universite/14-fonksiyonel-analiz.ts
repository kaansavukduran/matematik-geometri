// Üniversite · Fonksiyonel analiz
import type { Lesson } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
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

const vec = (xs: number[]) => `(${xs.join(', ')})`;
const mat = (rows: (number | string)[][]) => `\\begin{pmatrix} ${rows.map((r) => r.join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;
const pp = (x: number) => (x < 0 ? `(${x})` : `${x}`);
const r2 = (x: number) => Math.round(x * 100) / 100;
type Seg = { a: [number, number]; b: [number, number]; tone?: 'acc' | 'info' | 'warn' | 'dim' | 'ok' | 'fg' | 'vio'; dash?: boolean; label?: string; arrow?: boolean };
/** a sequence drawn as stems: (n, x_n) for n = 1, 2, …; `dx` shifts the stems sideways so that two sequences can stand side by side */
function stems(xs: number[], tone: 'acc' | 'info' | 'warn', dx = 0): { segs: Seg[]; pts: { x: number; y: number; tone: 'acc' | 'info' | 'warn' }[] } {
  return {
    segs: xs.map((v, i) => ({ a: [i + 1 + dx, 0], b: [i + 1 + dx, v], tone })),
    pts: xs.map((v, i) => ({ x: i + 1 + dx, y: v, tone })),
  };
}

// ---------------------------------------------------------------- Normlu ve Banach uzayları
const normluUzay: Lesson = {
  id: 'uni-normlu-uzay',
  goal: 'Norm aksiyomlarını bilir, vektörlerin ve fonksiyonların farklı normlarını hesaplar, sonsuz boyutta normların neden denk olmadığını ve Banach uzayının ne olduğunu açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir sinyali başka bir sinyalle yaklaşık olarak gösteriyorsun. Hata ne kadar? "En büyük sapma" bir yanıt, "ortalama sapma" başka bir yanıttır.\n\nFonksiyonlar bir vektör uzayıdır. Onların "boyunu" ölçmenin birden çok yolu vardır ve seçim, hangi dizilerin yakınsadığını değiştirir.',
      viz: {
        t: 'plot',
        x: [0, 1.05],
        y: [-0.05, 1.05],
        fns: [
          { f: (x: number) => x * x, tone: 'acc', from: 0, to: 1 },
          { f: (x: number) => x, tone: 'info', from: 0, to: 1 },
        ],
        area: { f: (x: number) => x, g: (x: number) => x * x, from: 0, to: 1, tone: 'info' },
        segs: [{ a: [0.5, 0.25], b: [0.5, 0.5], tone: 'warn' }],
        texts: [
          { at: [0.74, 0.88], s: 'g = x', tone: 'info' },
          { at: [0.82, 0.48], s: 'f = x²', tone: 'acc' },
          { at: [0.3, 0.9], s: 'en büyük sapma: 1/4', tone: 'warn' },
          { at: [0.3, 0.74], s: 'alan = toplam sapma: 1/6', tone: 'info' },
        ],
      },
    },
    {
      k: 'explain',
      text: 'Bir $X$ vektör uzayında **norm** $\\|\\cdot\\|$, şu üç kuralı sağlayan bir fonksiyondur:\n\n- $\\|x\\| \\ge 0$ ve $\\|x\\| = 0 \\iff x = 0$\n- $\\|cx\\| = |c|\\,\\|x\\|$\n- $\\|x + y\\| \\le \\|x\\| + \\|y\\|$ (üçgen eşitsizliği)\n\n$d(x, y) = \\|x - y\\|$ bir metriktir.',
      viz: {
        t: 'plot',
        x: [-0.5, 4.5],
        y: [-0.5, 3.6],
        equal: true,
        segs: [
          { a: [0, 0], b: [3, 1], tone: 'acc', arrow: true, label: 'x' },
          { a: [3, 1], b: [4, 3], tone: 'info', arrow: true, label: 'y' },
          { a: [0, 0], b: [4, 3], tone: 'warn', arrow: true },
        ],
        texts: [
          { at: [1.55, 2.05], s: 'x + y', tone: 'warn' },
          { at: [2, 3.4], s: '‖x + y‖ = 5 ≤ √10 + √5 ≈ 5,40' },
        ],
      },
      rule: 'Norm: pozitif, ölçeklemeyle $|c|$ katına çıkan ve üçgen eşitsizliğini sağlayan uzunluk. $d(x, y) = \\|x - y\\|$.',
    },
    {
      k: 'explain',
      text: '$\\mathbb{R}^2$\'de $\\|x\\|_p = (|x_1|^p + |x_2|^p)^{1/p}$, $p \\ge 1$. $p = 1$: mutlak değerlerin toplamı; $p = 2$: Öklid; $p \\to \\infty$: $\\|x\\|_\\infty = \\max |x_i|$.\n\nSürgü $p$\'yi değiştirir; çizim **birim yuvarı** $\\{x : \\|x\\|_p = 1\\}$ gösterir.',
      viz: {
        t: 'dyn',
        param: { label: 'p', min: 1, max: 8, step: 0.5, value: 1 },
        view: (p) => ({
          t: 'plot',
          x: [-1.3, 1.3],
          y: [-1.3, 1.3],
          fns: [
            { f: (x: number) => (1 - Math.abs(x) ** p) ** (1 / p), tone: 'acc', from: -1, to: 1 },
            { f: (x: number) => -((1 - Math.abs(x) ** p) ** (1 / p)), tone: 'acc', from: -1, to: 1 },
          ],
          segs: [
            { a: [-1, -1], b: [1, -1], tone: 'dim', dash: true },
            { a: [1, -1], b: [1, 1], tone: 'dim', dash: true },
            { a: [1, 1], b: [-1, 1], tone: 'dim', dash: true },
            { a: [-1, 1], b: [-1, -1], tone: 'dim', dash: true },
          ],
        }),
        play: true,
        caption: (p) => (p === 1 ? '$p = 1$: birim yuvar bir eşkenar dörtgen.' : p === 2 ? '$p = 2$: bildiğin birim çember.' : `$p = ${tex(p)}$: $p$ büyüdükçe kesikli kareye ($\\|\\cdot\\|_\\infty$) yaklaşır.`),
      },
      rule: '$\\|x\\|_1 = \\sum |x_i|$, $\\|x\\|_2 = \\sqrt{\\sum x_i^2}$, $\\|x\\|_\\infty = \\max |x_i|$.',
    },
    {
      k: 'quiz',
      text: '$x = (3, -4)$ için $\\|x\\|_1$, $\\|x\\|_2$, $\\|x\\|_\\infty$ sırasıyla nedir?',
      options: ['$7, 5, 4$', '$-1, 5, 4$', '$7, 25, 4$', '$7, 5, 3$', '$5, 7, 4$'],
      answer: 0,
      why: '$|3| + |-4| = 7$; $\\sqrt{9 + 16} = 5$; $\\max(3, 4) = 4$. Mutlak değeri unutmak $-1$, karekökü unutmak $25$ verir.',
    },
    {
      k: 'explain',
      text: 'Fonksiyonlar için: $C[a, b]$, $[a, b]$ üzerindeki sürekli fonksiyonlar.\n\n- $\\|f\\|_\\infty = \\max |f(x)|$ (en büyük sapma)\n- $\\|f\\|_1 = \\int_a^b |f|$ (toplam sapma)\n- $\\|f\\|_2 = \\left(\\int_a^b |f|^2\\right)^{1/2}$ (enerji)\n\n$1, x, x^2, \\dots$ doğrusal bağımsızdır: bu uzay **sonsuz boyutludur**.',
      viz: {
        t: 'plot',
        x: [0, 1],
        y: [-1.3, 1.3],
        fns: [{ f: (x: number) => Math.sin(2 * Math.PI * x), label: 'f(x) = sin 2πx', tone: 'acc' }],
        areas: [
          { f: (x: number) => Math.sin(2 * Math.PI * x), from: 0, to: 0.5, tone: 'acc' },
          { f: (x: number) => Math.sin(2 * Math.PI * x), from: 0.5, to: 1, tone: 'acc' },
        ],
        hlines: [1, -1],
        texts: [
          { at: [0.75, 1.15], s: '‖f‖∞ = max|f| = 1', tone: 'warn' },
          { at: [0.3, -0.55], s: 'boyalı alan: ‖f‖₁ = 2/π', tone: 'acc' },
        ],
        legend: 'bl',
      },
      rule: '$C[a, b]$ sonsuz boyutludur. Normlar: $\\|f\\|_\\infty = \\max|f|$, $\\|f\\|_1 = \\int|f|$, $\\|f\\|_2 = (\\int |f|^2)^{1/2}$.',
    },
    {
      k: 'example',
      text: '$[0, 1]$ üzerinde $f_n(x) = x^n$. Bu dizi $0$\'a yakınsar mı?',
      lines: [
        '$\\|f_n\\|_\\infty = \\max_{[0,1]} x^n = 1$: her $n$ için $1$.',
        '$\\|f_n\\|_1 = \\int_0^1 x^n dx = \\frac{1}{n + 1} \\to 0$.',
        '$\\|f_n\\|_2^2 = \\int_0^1 x^{2n} dx = \\frac{1}{2n + 1} \\to 0$.',
        '$\\|\\cdot\\|_1$ ve $\\|\\cdot\\|_2$ normunda $f_n \\to 0$; $\\|\\cdot\\|_\\infty$ normunda yakınsamaz.',
        'Sonlu boyutta bütün normlar aynı yakınsak dizileri verir. Sonsuz boyutta vermez.',
      ],
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 1, max: 30, value: 1 },
        play: true,
        view: (n) => ({
          t: 'plot',
          x: [0, 1],
          y: [-0.05, 1.15],
          fns: [{ f: (x: number) => x ** n, tone: 'acc' }],
          area: { f: (x: number) => x ** n, from: 0, to: 1, tone: 'acc' },
          pts: [{ x: 1, y: 1, label: 'max = 1', tone: 'warn' }],
        }),
        caption: (n) => `$n = ${n}$: $\\|f_n\\|_\\infty = 1$ (nokta), $\\|f_n\\|_1 = \\frac{1}{${n + 1}}$ (boyalı alan).`,
      },
    },
    {
      k: 'explain',
      text: 'Her Cauchy dizisi yakınsıyorsa normlu uzaya **Banach uzayı** denir.\n\n$(C[a, b], \\|\\cdot\\|_\\infty)$ Banach\'tır: bu normda yakınsama düzgün yakınsamadır ve düzgün limit süreklidir. $(C[0, 1], \\|\\cdot\\|_1)$ ise tam değildir: sürekli fonksiyonlar bir basamak fonksiyonuna yaklaşabilir.',
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 1, max: 20, value: 1 },
        play: true,
        view: (n) => {
          const ramp = (x: number) => Math.min(1, Math.max(0, n * (x - 0.5) + 0.5));
          return {
            t: 'plot',
            x: [0, 1],
            y: [-0.15, 1.2],
            fns: [
              { f: () => 0, tone: 'dim', dash: true, from: 0, to: 0.5, label: 'basamak' },
              { f: () => 1, tone: 'dim', dash: true, from: 0.5, to: 1 },
              { f: ramp, tone: 'acc', label: 'fₙ (sürekli)' },
            ],
            areas: [
              { f: ramp, from: 0.5 - 1 / (2 * n), to: 0.5, tone: 'warn' },
              { f: () => 1, g: ramp, from: 0.5, to: 0.5 + 1 / (2 * n), tone: 'warn' },
            ],
          };
        },
        caption: (n) => `$n = ${n}$: boyalı alan $\\frac{1}{${4 * n}} \\to 0$; limit (basamak) sürekli değil.`,
      },
      rule: 'Banach uzayı: tam (her Cauchy dizisi yakınsak) normlu uzay. $(C[a,b], \\|\\cdot\\|_\\infty)$ bir Banach uzayıdır.',
    },
    {
      k: 'input',
      text: '$[0, 1]$ üzerinde $f(x) = 2x - 1$. $\\|f\\|_1$ kaçtır? ($\\|f\\|_\\infty = 1$.)',
      answer: '1/2',
      viz: {
        t: 'plot',
        x: [0, 1],
        y: [-1.2, 1.2],
        fns: [
          { f: (x: number) => 2 * x - 1, label: 'f(x) = 2x − 1', tone: 'acc' },
          { f: (x: number) => Math.abs(2 * x - 1), label: '|f|', tone: 'info', dash: true },
        ],
        legend: 'br',
      },
      hints: ['$f$, $x = \\frac{1}{2}$\'de işaret değiştirir.', '$|f|$ grafiği tabanı $\\frac12$, yüksekliği $1$ olan iki üçgendir.'],
      solution: '$\\int_0^1 |2x - 1| dx = 2 \\cdot \\frac{1}{2} \\cdot \\frac{1}{2} \\cdot 1 = \\frac{1}{2}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Sonlu boyutta kapalı ve sınırlı küme kompakttır; sonsuz boyutta değildir. $\\ell^2$\'de $e_n = (0, \\dots, 0, 1, 0, \\dots)$ birim vektörleri için $\\|e_n - e_m\\|_2 = \\sqrt 2$: dizinin yakınsak alt dizisi yoktur.\n\nAyrıca "yakınsar" demek yetmez; **hangi normda** yakınsadığını söylemelisin.',
      viz: {
        t: 'plot',
        x: [0.4, 8.6],
        y: [-0.25, 1.5],
        xLabel: 'n',
        segs: [...stems([0, 0, 1, 0, 0, 0, 0, 0], 'acc').segs, ...stems([0, 0, 0, 0, 1, 0, 0, 0], 'info').segs],
        pts: [
          { x: 3, y: 1, label: 'e₃', tone: 'acc' },
          { x: 5, y: 1, label: 'e₅', tone: 'info' },
        ],
        texts: [{ at: [4.5, 1.35], s: '‖e₃ − e₅‖₂ = √(1² + 1²) = √2' }],
      },
    },
    {
      k: 'quiz',
      text: '$C[0, 1]$\'de $f_n(x) = x^n$ dizisi için hangisi doğrudur?',
      options: ['Her normda $0$\'a yakınsar', 'Hiçbir normda yakınsamaz', '$\\|\\cdot\\|_\\infty$\'da $0$\'a yakınsar, $\\|\\cdot\\|_1$\'de yakınsamaz', '$\\|\\cdot\\|_1$\'de $0$\'a yakınsar, $\\|\\cdot\\|_\\infty$\'da yakınsamaz', 'Noktasal limiti süreklidir'],
      answer: 3,
      why: '$\\|f_n\\|_1 = \\frac{1}{n+1} \\to 0$ ama $\\|f_n\\|_\\infty = 1$. Noktasal limit $x = 1$\'de $1$, başka yerde $0$: süreksiz. Bu yüzden düzgün yakınsama olamaz.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1920\'ler',
      who: 'Stefan Banach',
      text: 'Banach ve Lwów\'daki arkadaşları normlu uzayları sistemli olarak incelediler. Problemlerini bir kafede bir deftere yazarlardı ("İskoç defteri").\n\nBanach\'ın 1932\'de yayımlanan *Lineer İşlemler Kuramı* kitabı fonksiyonel analizi bağımsız bir alan yaptı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Makine öğrenmesi: ağırlıkların $\\ell^1$ normunu cezalandırmak (lasso) birçok ağırlığı sıfır yapar; $\\ell^2$ (ridge) hepsini küçültür.\n- Sayısal analizde hata "en büyük" ($\\infty$) ya da "ortalama karesel" ($2$) normla ölçülür.\n- Sinyal işlemede $\\|f\\|_2^2$ sinyalin enerjisidir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Norm: üç aksiyom; $\\|\\cdot\\|_1$, $\\|\\cdot\\|_2$, $\\|\\cdot\\|_\\infty$.\n- Fonksiyon uzayları sonsuz boyutludur; normlar farklı yakınsama verir.\n- Banach uzayı: tam normlu uzay.\n\nKarıştırma: $\\|\\cdot\\|_1$\'de yakınsama ile düzgün ($\\|\\cdot\\|_\\infty$) yakınsama farklıdır.',
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 1, max: 20, value: 1 },
        play: true,
        view: (n) => ({
          t: 'plot',
          x: [0, 1],
          y: [-0.35, 1.15],
          fns: [{ f: (x: number) => Math.max(0, 1 - n * Math.abs(2 * x - 1)), label: 'gₙ', tone: 'acc' }],
          areas: [{ f: () => 0.2, g: () => -0.2, from: 0, to: 1, tone: 'ok' }],
          texts: [{ at: [0.5, -0.29], s: 'ε = 0,2 şeridi', tone: 'ok' }],
        }),
        caption: (n) => `$n = ${n}$: $\\|g_n\\|_1 = \\frac{1}{${2 * n}}$, ama tepe hep $1$: şeride girmez.`,
      },
    },
  ],
  gens: [
    // p-norms of vectors
    (r, lv) => {
      const sgn = () => (r.bool() ? 1 : -1);
      if (lv === 1) {
        const x = [r.nz(-9, 9), r.nz(-9, 9), r.nz(-9, 9)];
        const one = r.bool();
        const n1 = x.reduce((a, b) => a + Math.abs(b), 0);
        const ni = Math.max(...x.map(Math.abs));
        return numQ({
          text: `$x = ${vec(x)}$ için $\\|x\\|_${one ? '1' : '\\infty'}$ kaçtır?`,
          ans: one ? n1 : ni,
          wrong: one ? [x.reduce((a, b) => a + b, 0), ni, n1 + 1, Math.sqrt(x.reduce((a, b) => a + b * b, 0))] : [n1, Math.max(...x), Math.min(...x.map(Math.abs)), ni + 1],
          sol: [one ? `$|${x.join('| + |')}| = ${n1}$` : `$\\max(${x.map(Math.abs).join(', ')}) = ${ni}$`],
        });
      }
      const triples = [
        [3, 4, 0, 5],
        [5, 12, 0, 13],
        [6, 8, 0, 10],
        [2, 3, 6, 7],
        [1, 4, 8, 9],
        [2, 6, 9, 11],
        [4, 4, 7, 9],
      ];
      const [a, b, c, n] = r.pick(triples);
      const d = r.shuffle([a * sgn(), b * sgn(), c]);
      if (lv === 2) {
        return numQ({
          text: `$x = ${vec(d)}$ için $\\|x\\|_2$ kaçtır?`,
          ans: n,
          wrong: [n * n, d.reduce((s, v) => s + Math.abs(v), 0), Math.max(...d.map(Math.abs)), n + 1],
          sol: [`$\\|x\\|_2^2 = ${d.map((v) => `${pp(v)}^2`).join(' + ')} = ${n * n}$`, `$\\|x\\|_2 = ${n}$`],
        });
      }
      const u = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)];
      const v = u.map((ui, i) => ui - d[i]);
      const p = r.pick(['1', '2', '\\infty']);
      const ans = p === '1' ? d.reduce((s, t) => s + Math.abs(t), 0) : p === '2' ? n : Math.max(...d.map(Math.abs));
      const nu = (w: number[]) => (p === '1' ? w.reduce((s, t) => s + Math.abs(t), 0) : p === '2' ? Math.sqrt(w.reduce((s, t) => s + t * t, 0)) : Math.max(...w.map(Math.abs)));
      return numQ({
        text: `$u = ${vec(u)}$, $v = ${vec(v)}$. $d_${p === '\\infty' ? '{\\infty}' : p}(u, v) = \\|u - v\\|_${p === '\\infty' ? '{\\infty}' : p}$ kaçtır?`,
        ans,
        wrong: [Math.abs(nu(u) - nu(v)), p === '1' ? n : d.reduce((s, t) => s + Math.abs(t), 0), p === '\\infty' ? n : Math.max(...d.map(Math.abs)), ans + 1],
        sol: [`$u - v = ${vec(d)}$`, p === '1' ? `$\\|u - v\\|_1 = ${d.map((t) => Math.abs(t)).join(' + ')} = ${ans}$` : p === '2' ? `$\\|u - v\\|_2 = \\sqrt{${n * n}} = ${n}$` : `$\\|u - v\\|_\\infty = \\max(${d.map(Math.abs).join(', ')}) = ${ans}$`],
      });
    },
    // norms of functions on [0, 1]
    (r, lv) => {
      const c = r.nz(-6, 6);
      const n = r.int(1, 5);
      const body = `${c === 1 ? '' : c === -1 ? '-' : c}x${n === 1 ? '' : `^{${n}}`}`;
      if (lv === 1) {
        const which = r.bool();
        return which
          ? numQ({
              text: `$[0, 1]$ üzerinde $f(x) = ${body}$. $\\|f\\|_\\infty$ kaçtır?`,
              ans: Math.abs(c),
              wrong: [c, Math.abs(c) * n, Math.abs(c) / (n + 1), 0],
              sol: [`$|f(x)| = ${Math.abs(c) === 1 ? '' : Math.abs(c)}x^{${n}}$ artandır; en büyük değer $x = 1$\'de.`, `$\\|f\\|_\\infty = ${Math.abs(c)}$`],
            })
          : fracQ({
              text: `$[0, 1]$ üzerinde $f(x) = ${body}$. $\\|f\\|_1$ kaçtır?`,
              ans: [Math.abs(c), n + 1],
              wrong: [[Math.abs(c), n], [Math.abs(c), 1], [Math.abs(c) * n, 1], [Math.abs(c), 2 * n + 1]],
              sol: [`$\\int_0^1 ${Math.abs(c) === 1 ? '' : Math.abs(c)}x^{${n}} dx = \\frac{${Math.abs(c)}}{${n + 1}}$`],
            });
      }
      if (lv === 2)
        return fracQ({
          text: `$[0, 1]$ üzerinde $f(x) = ${body}$. $\\|f\\|_2^2$ kaçtır?`,
          ans: [c * c, 2 * n + 1],
          wrong: [[c * c, n + 1], [Math.abs(c), 2 * n + 1], [c * c, 2 * n], [Math.abs(c), n + 1]],
          sol: [`$\\|f\\|_2^2 = \\int_0^1 ${c * c === 1 ? '' : c * c}x^{${2 * n}} dx$`, `$= \\frac{${c * c}}{${2 * n + 1}}$`],
        });
      const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]);
      const a = q * r.int(1, 3);
      const b = (a * p) / q;
      // ∫|ax - b| on [0,1] with root t = p/q: a t²/2 + a (1 - t)²/2
      const num = a * (p * p + (q - p) * (q - p));
      const den = 2 * q * q;
      return fracQ({
        text: `$[0, 1]$ üzerinde $f(x) = ${sum([[a, 'x'], [-b, '']])}$. $\\|f\\|_1$ kaçtır?`,
        ans: [num, den],
        wrong: [[a - 2 * b, 2], [Math.abs(a - 2 * b), 2], [a, 2], [b, 1], [num, q * q]],
        sol: [`Kök: $x = ${fr(p, q)}$; burada $f$ işaret değiştirir.`, `$\\int_0^{${fr(p, q)}} (${b} - ${a}x) dx = \\frac{${a}}{2}\\left(${fr(p, q)}\\right)^2$`, `$\\int_{${fr(p, q)}}^1 (${a}x - ${b}) dx = \\frac{${a}}{2}\\left(${fr(q - p, q)}\\right)^2$`, `Toplam: $${fr(num, den)}$`],
      });
    },
    // concepts
    (r, lv) => {
      const pool: { q: string; right: string; wrong: string[]; sol: string }[][] = [
        [
          {
            q: 'Hangisi $\\mathbb{R}^2$\'de bir norm **değildir**?',
            right: '$\\|x\\| = |x_1|$',
            wrong: ['$\\|x\\| = |x_1| + |x_2|$', '$\\|x\\| = \\max(|x_1|, |x_2|)$', '$\\|x\\| = \\sqrt{x_1^2 + x_2^2}$', '$\\|x\\| = 2|x_1| + 3|x_2|$'],
            sol: '$|x_1|$ için $(0, 1) \\ne 0$ olduğu hâlde değer $0$: ilk aksiyom bozulur. Öteki dördü üç aksiyomu da sağlar.',
          },
          {
            q: '$\\|\\cdot\\|_1$ normunda $\\mathbb{R}^2$\'nin birim yuvarı hangi biçimdedir?',
            right: 'Köşeleri eksenler üzerinde olan bir kare (eşkenar dörtgen)',
            wrong: ['Çember', 'Kenarları eksenlere paralel bir kare', 'Elips', 'Bir doğru parçası'],
            sol: '$|x_1| + |x_2| = 1$: köşeleri $(\\pm1, 0)$, $(0, \\pm1)$. Kenarları eksenlere paralel kare $\\|\\cdot\\|_\\infty$\'un yuvarıdır.',
          },
        ],
        [
          {
            q: 'Hangisi bir Banach uzayıdır?',
            right: '$[0, 1]$ üzerinde sürekli fonksiyonlar, $\\|\\cdot\\|_\\infty$ ile',
            wrong: ['$[0, 1]$ üzerinde sürekli fonksiyonlar, $\\|\\cdot\\|_1$ ile', 'Polinomlar, $\\|\\cdot\\|_\\infty$ ile', 'Rasyonel sayılar, $|\\cdot|$ ile', 'Sonlu çoklukta terimi sıfırdan farklı diziler, $\\|\\cdot\\|_2$ ile'],
            sol: 'Düzgün limit süreklidir: $(C[0,1], \\|\\cdot\\|_\\infty)$ tamdır. Öteki uzaylarda limiti uzayın dışına çıkan Cauchy dizileri vardır (basamak fonksiyonu, $e^x$, $\\sqrt 2$, $(1, \\frac12, \\frac14, \\dots)$).',
          },
          {
            q: 'Sonlu boyutlu bir uzayda iki norm için hangisi her zaman doğrudur?',
            right: 'Denktirler: aynı diziler yakınsar',
            wrong: ['Her zaman eşittirler', 'Biri her zaman öbürünün iki katıdır', 'Yalnız $\\|\\cdot\\|_2$ ile yakınsama tanımlıdır', 'Birim yuvarları aynıdır'],
            sol: 'Sonlu boyutta $c\\|x\\|_a \\le \\|x\\|_b \\le C\\|x\\|_a$ sabitleri vardır. Normlar eşit değildir (yuvarlar farklı) ama aynı yakınsamayı verir.',
          },
        ],
        [
          {
            q: '$\\ell^2$\'nin kapalı birim yuvarı için hangisi doğrudur?',
            right: 'Kapalı ve sınırlıdır ama kompakt değildir',
            wrong: ['Kompakttır, çünkü kapalı ve sınırlıdır', 'Sınırlı değildir', 'Kapalı değildir', 'Yalnız sonlu çoklukta nokta içerir'],
            sol: '$e_n$ dizisinde $\\|e_n - e_m\\| = \\sqrt 2$: yakınsak alt dizi yok. Heine–Borel sonlu boyuta özgüdür.',
          },
          {
            q: '$f_n$ fonksiyonları $\\|\\cdot\\|_\\infty$ normunda $f$\'ye yakınsıyor. Hangisi kesindir?',
            right: '$[0, 1]$ üzerinde $\\|f_n - f\\|_1 \\to 0$',
            wrong: ['$f_n$ türevleri $f\'$\'ye yakınsar', '$\\|f_n\\|_\\infty = \\|f\\|_\\infty$', '$f_n = f$, yeterince büyük $n$ için', 'Yakınsama yalnız noktasaldır'],
            sol: '$\\|g\\|_1 = \\int_0^1 |g| \\le \\|g\\|_\\infty$. Öyleyse düzgün yakınsama $\\|\\cdot\\|_1$ yakınsamasını verir. Tersi doğru değildir; türevler de yakınsamayabilir.',
          },
        ],
      ];
      const it = r.pick(pool[lv - 1]);
      return mcq({ text: it.q, right: it.right, wrong: r.shuffle(it.wrong), sol: [it.sol] });
    },
  ],
};

// ---------------------------------------------------------------- Hilbert uzayları
const XNORM = (2 * Math.PI ** 3) / 3;
const xPartial = (N: number) => (x: number) => {
  let s = 0;
  for (let n = 1; n <= N; n++) s += (2 * (n % 2 ? 1 : -1) * Math.sin(n * x)) / n;
  return s;
};

const hilbertUzayi: Lesson = {
  id: 'uni-hilbert-uzayi',
  goal: 'Hilbert uzayını tanımlar, $\\ell^2$ ve $L^2$ örneklerini kullanır, ortonormal taban, Bessel ve Parseval eşitliğiyle Fourier serisini bir dik izdüşüm olarak okuyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Gram–Schmidt\'te bir vektörü dik bir tabanda yazmak için iç çarpım yeterdi: $v = \\sum \\langle v, e_k \\rangle e_k$. Fourier katsayıları da aynı formülle bulunuyordu.\n\nAçı, diklik ve izdüşüm fikrini sonsuz boyuta taşıyan uzay hangisidir?',
      viz: {
        t: 'dyn',
        param: { label: 'Gram–Schmidt adımı', min: 1, max: 4, value: 1 },
        play: true,
        view: (k) => {
          const segs: Seg[] = [
            { a: [0, 0], b: [3, 4], tone: k === 1 ? 'acc' : 'dim', arrow: true, label: 'v₁' },
            { a: [0, 0], b: [1, 3], tone: k === 4 ? 'dim' : 'info', arrow: true, label: 'v₂' },
          ];
          if (k >= 2) segs.push({ a: [0, 0], b: [0.6, 0.8], tone: 'acc', arrow: true });
          if (k === 3) segs.push({ a: [0, 0], b: [1.8, 2.4], tone: 'acc', dash: true }, { a: [1.8, 2.4], b: [1, 3], tone: 'warn', dash: true });
          if (k === 4) segs.push({ a: [0, 0], b: [-0.8, 0.6], tone: 'warn', arrow: true });
          return {
            t: 'plot',
            x: [-1.5, 3.5],
            y: [-0.5, 4.5],
            equal: true,
            segs,
            texts: [
              ...(k >= 2 ? [{ at: [0.75, 0.45] as [number, number], s: 'e₁', tone: 'acc' as const }] : []),
              ...(k === 4 ? [{ at: [-0.95, 0.85] as [number, number], s: 'e₂', tone: 'warn' as const }] : []),
            ],
          };
        },
        caption: (k) =>
          k === 1
            ? 'Başlangıç: $v_1 = (3, 4)$, $v_2 = (1, 3)$. Dik değiller.'
            : k === 2
              ? '$e_1 = v_1 / \\|v_1\\| = \\frac{1}{5}(3, 4)$: boyu $1$.'
              : k === 3
                ? '$\\langle v_2, e_1 \\rangle = \\frac{3 + 12}{5} = 3$: $v_2$\'nin $e_1$ yönündeki parçası $3e_1$. Kalan (sarı) $e_1$\'e diktir.'
                : '$v_2 - 3e_1 = \\frac{1}{5}(-4, 3)$, boyu zaten $1$: $e_2$. Artık $e_1 \\perp e_2$.',
      },
    },
    {
      k: 'explain',
      text: 'İç çarpımlı bir uzayda $\\|x\\| = \\sqrt{\\langle x, x \\rangle}$ bir normdur. Bu normla **tam** olan iç çarpım uzayına **Hilbert uzayı** denir.\n\n- $\\ell^2$: $\\sum |x_n|^2 < \\infty$ olan diziler, $\\langle x, y \\rangle = \\sum x_n \\overline{y_n}$.\n- $L^2[-\\pi, \\pi]$: $\\int |f|^2 < \\infty$ olan fonksiyonlar, $\\langle f, g \\rangle = \\int f \\overline{g}$.',
      rule: 'Hilbert uzayı: iç çarpımından gelen normla tam olan uzay. Örnekler: $\\ell^2$ ve $L^2$.',
    },
    {
      k: 'quiz',
      text: 'Hangi dizi $\\ell^2$\'dedir?',
      options: ['$x_n = 1$', '$x_n = \\frac{1}{\\sqrt n}$', '$x_n = \\frac{1}{n}$', '$x_n = (-1)^n$', '$x_n = \\frac{1}{\\sqrt[3]{n}}$'],
      answer: 2,
      why: '$\\sum \\frac{1}{n^2} = \\frac{\\pi^2}{6} < \\infty$. $\\frac{1}{\\sqrt n}$ için $\\sum \\frac1n$ ıraksar; kareler toplanır, terimlerin kendisi değil.',
    },
    {
      k: 'explain',
      text: '$(e_n)$ **ortonormal** olsun: $\\langle e_n, e_m \\rangle = 0$ ($n \\ne m$), $\\|e_n\\| = 1$. Katsayılar $c_n = \\langle f, e_n \\rangle$.\n\n**Bessel eşitsizliği**: $\\sum |c_n|^2 \\le \\|f\\|^2$. İlk $N$ terimin toplamı, $e_1, \\dots, e_N$\'nin gerdiği alt uzaya **dik izdüşümdür**: o alt uzayda $f$\'ye en yakın elemandır.',
      viz: {
        t: 'dyn',
        param: { label: '$g = t\\,e_1$ için $t$', min: -1, max: 5, step: 0.5, value: 1 },
        play: true,
        view: (t) => ({
          t: 'plot',
          x: [-1.5, 5.5],
          y: [-0.8, 3],
          equal: true,
          segs: [
            { a: [0, 0], b: [3, 2], tone: 'acc', arrow: true, label: 'f' },
            { a: [3, 0], b: [3, 2], tone: 'dim', dash: true },
            { a: [t, 0], b: [3, 2], tone: t === 3 ? 'ok' : 'info', dash: true },
          ],
          pts: [
            { x: 3, y: 0, tone: 'ok' },
            { x: t, y: 0, label: 'g', tone: t === 3 ? 'ok' : 'info' },
          ],
          texts: [{ at: [4.6, -0.45], s: 'e₁ ekseni', tone: 'dim' }],
        }),
        caption: (t) =>
          t === 3
            ? '$t = 3 = \\langle f, e_1 \\rangle$: uzaklık en küçük ($2$), fark eksene dik. Bessel: $3^2 = 9 \\le \\|f\\|^2 = 13$.'
            : `$t = ${tex(t)}$: $\\|f - g\\| = \\sqrt{${tex((3 - t) ** 2)} + 4} \\approx ${tex(r2(Math.hypot(3 - t, 2)))}$. En küçüğünü bul.`,
      },
      rule: 'Bessel: $\\sum |\\langle f, e_n \\rangle|^2 \\le \\|f\\|^2$. $\\sum_{n \\le N} \\langle f, e_n\\rangle e_n$, $f$\'ye en yakın elemandır.',
    },
    {
      k: 'explain',
      text: 'Her $f$ için Bessel eşitlik oluyorsa $(e_n)$ bir **ortonormal taban**dır: $f = \\sum c_n e_n$ ($L^2$ anlamında) ve **Parseval**: $\\|f\\|^2 = \\sum |c_n|^2$.\n\n$\\frac{e^{inx}}{\\sqrt{2\\pi}}$ fonksiyonları $L^2[-\\pi, \\pi]$\'nin ortonormal tabanıdır. Sürgü $f(x) = x$ için kısmi toplamı ve kalan hatayı gösterir.',
      rule: 'Parseval: ortonormal tabanda $\\|f\\|^2 = \\sum |\\langle f, e_n \\rangle|^2$.',
      viz: {
        t: 'dyn',
        param: { label: 'N', min: 1, max: 20, value: 2 },
        play: true,
        view: (N) => ({
          t: 'plot',
          x: [-3.2, 3.2],
          y: [-4, 4],
          fns: [
            { f: (x: number) => x, tone: 'dim', dash: true, from: -3.14, to: 3.14 },
            { f: xPartial(N), label: 'kısmi toplam', tone: 'acc' },
          ],
        }),
        caption: (N) => {
          let s = 0;
          for (let n = 1; n <= N; n++) s += 1 / (n * n);
          const rel = 1 - (4 * Math.PI * s) / XNORM;
          return `$N = ${N}$: $\\|f - S_N f\\|^2 / \\|f\\|^2 \\approx ${tex(Math.round(rel * 1000) / 1000)}$. Hata $0$\'a gider.`;
        },
      },
    },
    {
      k: 'example',
      text: 'Parseval\'i $f(x) = x$ için yaz: $\\sum \\frac{1}{n^2}$ çıkar.',
      lines: [
        '$x = \\sum b_n \\sin nx$, $b_n = \\frac{2(-1)^{n+1}}{n}$.',
        '$\\|\\sin nx\\|^2 = \\int_{-\\pi}^{\\pi} \\sin^2 nx\\, dx = \\pi$. Dik ama birim değil.',
        'Parseval: $\\int_{-\\pi}^{\\pi} x^2 dx = \\sum b_n^2 \\cdot \\pi$.',
        'Sol: $\\frac{2\\pi^3}{3}$. Sağ: $\\pi \\sum \\frac{4}{n^2}$.',
        '$\\sum_{n \\ge 1} \\frac{1}{n^2} = \\frac{2\\pi^3}{3} \\cdot \\frac{1}{4\\pi} = \\frac{\\pi^2}{6}$: Basel problemi.',
      ],
      viz: {
        t: 'dyn',
        param: { label: 'Terim sayısı $N$', min: 1, max: 20, value: 1 },
        play: true,
        view: (N) => {
          const pts: { x: number; y: number; tone: 'acc' }[] = [];
          let s = 0;
          for (let n = 1; n <= N; n++) {
            s += 1 / (n * n);
            pts.push({ x: n, y: s, tone: 'acc' });
          }
          return {
            t: 'plot',
            x: [0, 21],
            y: [0, 1.85],
            xLabel: 'N',
            hlines: [(Math.PI * Math.PI) / 6],
            pts,
            texts: [{ at: [10.5, 1.75], s: 'π²/6 ≈ 1,645', tone: 'warn' }],
          };
        },
        caption: (N) => {
          let s = 0;
          for (let n = 1; n <= N; n++) s += 1 / (n * n);
          return `$N = ${N}$: $\\sum_{n=1}^{${N}} \\frac{1}{n^2} \\approx ${tex(Math.round(s * 1000) / 1000)}$; toplam $\\frac{\\pi^2}{6}$ çizgisine yaklaşır.`;
        },
      },
    },
    {
      k: 'input',
      text: '$L^2[-\\pi, \\pi]$\'de $f(x) = 3\\sin x - 2\\sin 2x + \\sin 5x$. $\\|f\\|^2 / \\pi$ kaçtır?',
      answer: 14,
      viz: {
        t: 'plot',
        x: [0, 6],
        y: [-2.8, 3.6],
        xLabel: 'n',
        yLabel: 'bₙ',
        ...stems([3, -2, 0, 0, 1], 'acc'),
        texts: [{ at: [4, 2.8], s: 'f = Σ bₙ sin nx', tone: 'acc' }],
      },
      hints: ['Terimler diktir; $\\|\\sin nx\\|^2 = \\pi$.', 'Pisagor: katsayıların kareleri toplanır.'],
      solution: '$\\|f\\|^2 = \\pi(9 + 4 + 1) = 14\\pi$. Yanıt: $14$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$L^2$\'de yakınsama noktasal yakınsama değildir: Fourier serisi $L^2$ normunda her $f$\'ye yakınsar, ama bazı noktalarda yakınsamayabilir.\n\n$L^2$\'de yalnız sıfır ölçümlü bir kümede farklı olan iki fonksiyon aynı eleman sayılır. Ayrıca "taban" sonsuz toplama izin verir; cebirdeki (sonlu bileşimli) taban anlamında değildir.',
      viz: {
        t: 'plot',
        x: [-3.5, 3.5],
        y: [-4, 4.2],
        fns: [
          { f: (x: number) => x, label: 'f(x) = x', tone: 'dim', dash: true, from: -Math.PI, to: Math.PI },
          { f: xPartial(10), label: 'S₁₀ f', tone: 'acc', from: -Math.PI, to: Math.PI },
        ],
        pts: [
          { x: Math.PI, y: Math.PI, label: 'f(π) = π', tone: 'info', open: true },
          { x: Math.PI, y: 0, label: 'S₁₀ f(π) = 0', tone: 'warn' },
        ],
      },
    },
    {
      k: 'quiz',
      text: '$f \\in L^2[-\\pi, \\pi]$ ve $S_N f$, Fourier serisinin $N$. kısmi toplamı. Hangisi doğrudur?',
      options: ['$S_N f$, her $x$ için $f(x)$\'e yakınsar', '$S_N f$, $N$. dereceden trigonometrik polinomlar arasında $f$\'ye $L^2$ normunda en yakın olandır', '$\\|S_N f\\| > \\|f\\|$ olabilir', '$\\|f - S_N f\\|$, $N$ artınca büyüyebilir', '$S_N f$ yalnız sürekli $f$ için tanımlıdır'],
      answer: 1,
      why: '$S_N f$ dik izdüşümdür: en iyi yaklaşım. Bessel $\\|S_N f\\| \\le \\|f\\|$ verir; hata azalmaz değil, artmaz. Noktasal yakınsama ise $L^2$\'de garanti değildir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1904 – 1932',
      who: 'David Hilbert, Frigyes Riesz, John von Neumann',
      text: 'Hilbert integral denklemlerini çözerken kareleri toplanabilir dizilerle çalıştı. Riesz ve Fischer 1907\'de $L^2$\'nin tam olduğunu ve $\\ell^2$ ile özdeş olduğunu gösterdi.\n\nVon Neumann soyut Hilbert uzayı tanımını verdi ve onu kuantum mekaniğinin dili yaptı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Sıkıştırma: en büyük katsayıları tutup gerisini atmak, Parseval\'e göre en küçük $L^2$ hatasını verir.\n- En küçük kareler regresyonu, veri vektörünün bir alt uzaya dik izdüşümüdür.\n- Kuantum mekaniğinde bir sistemin durumu bir Hilbert uzayında birim vektördür.',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: 'f(x) = x: katsayı kareleri bₙ² = 4/n²',
        hideValues: true,
        data: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ label: `b${'₀₁₂₃₄₅₆₇₈₉'[n]}²`, value: 4 / (n * n), tone: n <= 3 ? ('acc' as const) : ('dim' as const) })),
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Hilbert uzayı: tam iç çarpım uzayı; $\\ell^2$, $L^2$.\n- Bessel: $\\sum |c_n|^2 \\le \\|f\\|^2$; kısmi toplam en iyi yaklaşımdır.\n- Ortonormal taban ve Parseval: $\\|f\\|^2 = \\sum |c_n|^2$.\n\nKarıştırma: $L^2$ normunda yakınsama ile noktasal yakınsama farklıdır.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], P: [4, 0], F: [4, 3] },
        segs: [
          { s: 'OP', label: 'Sₙf', tone: 'acc' },
          { s: 'PF', label: 'f − Sₙf', tone: 'warn', dash: true },
          { s: 'OF', label: 'f', tone: 'info' },
        ],
        rights: ['OPF'],
        hide: ['O', 'P', 'F'],
        texts: [{ at: [2, -0.9], s: '‖f‖² = ‖Sₙf‖² + ‖f − Sₙf‖²' }],
      },
    },
  ],
  gens: [
    // the norm (or an inner product) of a trigonometric polynomial
    (r, lv) => {
      const k = r.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 3).sort((a, b) => a - b);
      const a = [r.nz(-5, 5), r.nz(-5, 5), r.nz(-5, 5)];
      const sinSum = (cs: number[]) => sum(cs.map((c, i) => [c, `\\sin ${k[i] === 1 ? '' : k[i]}x`] as [number, string]));
      if (lv === 1) {
        const ans = a.reduce((s, c) => s + c * c, 0);
        return numQ({
          text: `$L^2[-\\pi, \\pi]$\'de $f(x) = ${sinSum(a)}$. $\\|f\\|^2 / \\pi$ kaçtır?`,
          ans,
          wrong: [a.reduce((s, c) => s + Math.abs(c), 0), a.reduce((s, c) => s + c, 0) ** 2, 2 * ans, Math.sqrt(ans) === Math.round(Math.sqrt(ans)) ? ans + 1 : a.reduce((s, c) => s + c, 0)],
          sol: ['$\\sin kx$ fonksiyonları diktir ve $\\|\\sin kx\\|^2 = \\pi$.', `$\\|f\\|^2 = \\pi(${a.map((c) => `${pp(c)}^2`).join(' + ')}) = ${ans}\\pi$`],
        });
      }
      if (lv === 2) {
        const c0 = r.nz(-4, 4);
        const ans = 2 * c0 * c0 + a.reduce((s, c) => s + c * c, 0);
        return numQ({
          text: `$L^2[-\\pi, \\pi]$\'de $f(x) = ${c0} ${sinSum(a).startsWith('-') ? '' : '+ '}${sinSum(a)}$. $\\|f\\|^2 / \\pi$ kaçtır?`,
          ans,
          wrong: [c0 * c0 + a.reduce((s, c) => s + c * c, 0), ans - 2 * c0 * c0, (c0 + a.reduce((s, c) => s + c, 0)) ** 2, ans + 1],
          sol: [`Sabit fonksiyon: $\\|${c0}\\|^2 = \\int_{-\\pi}^{\\pi} ${c0 * c0}\\, dx = ${2 * c0 * c0}\\pi$`, 'Sabit ile sinüsler diktir; sinüslerin her biri $\\pi$ katsayı verir.', `$\\|f\\|^2 / \\pi = ${2 * c0 * c0} + ${a.reduce((s, c) => s + c * c, 0)} = ${ans}$`],
        });
      }
      const b = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)];
      if (!b.some((x) => x !== 0)) b[0] = 1;
      const ans = a.reduce((s, c, i) => s + c * b[i], 0);
      return numQ({
        text: `$L^2[-\\pi, \\pi]$\'de $f = ${sinSum(a)}$ ve $g = ${sinSum(b)}$. $\\langle f, g \\rangle / \\pi$ kaçtır?`,
        ans,
        wrong: [a.reduce((s, c) => s + c, 0) * b.reduce((s, c) => s + c, 0), -ans, ans + 1, a.reduce((s, c, i) => s + Math.abs(c * b[i]), 0)],
        positive: false,
        sol: ['Farklı frekanslar diktir: yalnız aynı $\\sin kx$ terimleri çarpımda kalır.', `$\\langle f, g \\rangle = \\pi(${a.map((c, i) => `${pp(c)} \\cdot ${pp(b[i])}`).join(' + ')})$`, `$= ${ans}\\pi$`],
      });
    },
    // sequences in l^2
    (r, lv) => {
      if (lv === 1) {
        const x = [r.nz(-6, 6), r.nz(-6, 6), r.nz(-6, 6), r.nz(-6, 6)];
        const ans = x.reduce((s, v) => s + v * v, 0);
        return numQ({
          text: `$\\ell^2$\'de $x = ${vec(x).slice(0, -1)}, 0, 0, \\dots)$. $\\|x\\|^2$ kaçtır?`,
          ans,
          wrong: [x.reduce((s, v) => s + Math.abs(v), 0), x.reduce((s, v) => s + v, 0) ** 2, ans * 2, Math.max(...x.map(Math.abs)) ** 2],
          sol: [`$\\|x\\|^2 = ${x.map((v) => `${pp(v)}^2`).join(' + ')} = ${ans}$`],
        });
      }
      const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]]);
      if (lv === 2)
        return fracQ({
          text: `$x_n = \\left(${fr(p, q)}\\right)^n$, $n = 0, 1, 2, \\dots$ dizisinin $\\ell^2$ normunun karesi $\\|x\\|^2$ kaçtır?`,
          ans: [q * q, q * q - p * p],
          wrong: [[q, q - p], [q * q, q * q + p * p], [p * p, q * q - p * p], [q, q * q - p * p]],
          sol: [`$\\|x\\|^2 = \\sum_{n \\ge 0} \\left(${fr(p * p, q * q)}\\right)^n$: oranı $${fr(p * p, q * q)}$ olan geometrik seri.`, `$= \\frac{1}{1 - ${fr(p * p, q * q)}} = ${fr(q * q, q * q - p * p)}$`],
        });
      const N = r.int(1, 3);
      const num = p ** (2 * (N + 1)) * q * q;
      const den = q ** (2 * (N + 1)) * (q * q - p * p);
      return fracQ({
        text: `Bir ortonormal tabanda $f$\'nin katsayıları $c_n = \\left(${fr(p, q)}\\right)^n$, $n = 0, 1, 2, \\dots$ İlk $${N + 1}$ terimle ($n \\le ${N}$) yaklaşınca hatanın karesi $\\|f - S_${N} f\\|^2$ kaçtır?`,
        ans: [num, den],
        wrong: [[q * q, q * q - p * p], [p ** (2 * N) * q * q, q ** (2 * N) * (q * q - p * p)], [p ** (N + 1), q ** (N + 1)], [p ** (2 * (N + 1)), q ** (2 * (N + 1))]],
        sol: ['Parseval: hata$^2$ = atılan katsayıların kareleri toplamı.', `$\\sum_{n > ${N}} \\left(${fr(p * p, q * q)}\\right)^n = \\frac{(${fr(p * p, q * q)})^{${N + 1}}}{1 - ${fr(p * p, q * q)}}$`, `$= ${fr(num, den)}$`],
      });
    },
    // which sequence is (or is not) in l^2
    (r, lv) => {
      const inL2 = ['\\frac{1}{n}', '\\frac{1}{n^2}', '\\frac{1}{2^n}', '\\frac{(-1)^n}{n}', '\\frac{1}{n^{3/4}}', '\\frac{1}{n + 5}', '\\frac{\\sin n}{n}'];
      const notL2 = ['1', '\\frac{1}{\\sqrt n}', '(-1)^n', '\\frac{1}{\\sqrt[3]{n}}', '\\frac{1}{n^{1/4}}', '\\sqrt n'];
      if (lv === 3) {
        const pool = [
          { q: 'Hilbert uzayında ortonormal $(e_n)$ dizisi için hangisi **her zaman** doğrudur?', right: 'Her $f$ için $\\langle f, e_n \\rangle \\to 0$', wrong: ['$e_n$ normda $0$\'a yakınsar', 'Her $f = \\sum \\langle f, e_n \\rangle e_n$', '$\\sum \\|e_n\\|^2 < \\infty$', '$e_n$ yakınsak bir alt diziye sahiptir'], sol: 'Bessel: $\\sum |\\langle f, e_n \\rangle|^2 \\le \\|f\\|^2$, öyleyse terimler $0$\'a gider. $\\|e_n\\| = 1$ sabittir; açılım ancak taban ise geçerlidir.' },
          { q: 'Hangisi Parseval eşitliğinin söylediğidir?', right: '$\\|f\\|^2$, ortonormal tabandaki katsayıların mutlak değer karelerinin toplamıdır', wrong: ['$\\|f\\|$, katsayıların toplamıdır', 'Katsayıların toplamı $\\|f\\|^2$\'yi geçemez', 'Her $f$ sonlu sayıda katsayıyla yazılır', 'Fourier serisi her noktada yakınsar'], sol: 'Parseval sonsuz boyutta Pisagor teoremidir. Bessel eşitsizliği tabanda eşitliğe döner.' },
          { q: 'Ayrılabilir (sayılabilir yoğun alt kümesi olan) sonsuz boyutlu her Hilbert uzayı hangisine izomorftur?', right: '$\\ell^2$', wrong: ['$\\mathbb{R}^n$', '$\\ell^1$', '$C[0, 1]$', '$\\ell^\\infty$'], sol: 'Ortonormal taban $(e_n)$ seç; $f \\mapsto (\\langle f, e_n \\rangle)$ eşlemesi Parseval\'e göre normu korur ve örtendir (Riesz–Fischer).' },
        ];
        const it = r.pick(pool);
        return mcq({ text: it.q, right: it.right, wrong: r.shuffle(it.wrong), sol: [it.sol] });
      }
      const yes = lv === 1;
      const right = `$x_n = ${r.pick(yes ? inL2 : notL2)}$`;
      const wrong = r.shuffle(yes ? notL2 : inL2).slice(0, 4).map((w) => `$x_n = ${w}$`);
      return mcq({
        text: yes ? 'Hangi dizi $\\ell^2$\'dedir ($\\sum |x_n|^2 < \\infty$)?' : 'Hangi dizi $\\ell^2$\'de **değildir**?',
        right,
        wrong,
        sol: ['Ölçüt: $\\sum |x_n|^2$ yakınsamalı.', '$\\frac{1}{n^p}$ için $\\sum \\frac{1}{n^{2p}}$ ancak $2p > 1$, yani $p > \\frac{1}{2}$ iken yakınsar.', yes ? `${right} karesi toplanabilirdir; öteki dizilerde kareler toplamı ıraksar.` : `${right} için kareler toplamı ıraksar; ötekiler karesi toplanabilir dizilerdir.`],
      });
    },
  ],
};


// ---------------------------------------------------------------- shared: symmetric 2×2 matrices with whole eigenvalues
/** [[a, b], [b, d]] with eigenvalues hi ≥ lo, both whole numbers */
function symMat(r: { int(a: number, b: number): number; nz(a: number, b: number): number; pick<T>(l: readonly T[]): T; bool(p?: number): boolean }, lv: number) {
  const d = r.int(-3, 3);
  if (lv === 1) {
    const a = d;
    const b = r.nz(-5, 5);
    return { a, b, d, hi: a + Math.abs(b), lo: a - Math.abs(b) };
  }
  const [diff, bb, s] = r.pick([[3, 2, 5], [6, 4, 10], [8, 3, 10], [5, 6, 13], [3, -2, 5], [6, -4, 10], [8, -3, 10], [5, -6, 13]] as const);
  const a = d + diff;
  return { a, b: bb, d, hi: (a + d + s) / 2, lo: (a + d - s) / 2 };
}

/** a closed curve as many short segments */
function curve(pt: (t: number) => [number, number], tone: 'acc' | 'dim' | 'info', n = 60) {
  const out: { a: [number, number]; b: [number, number]; tone: 'acc' | 'dim' | 'info' }[] = [];
  for (let i = 0; i < n; i++) out.push({ a: pt((2 * Math.PI * i) / n), b: pt((2 * Math.PI * (i + 1)) / n), tone });
  return out;
}

// ---------------------------------------------------------------- Sınırlı lineer operatörler
const operator: Lesson = {
  id: 'uni-operator',
  goal: 'Sınırlı lineer operatörü ve operatör normunu tanımlar, matrislerin ve dizi operatörlerinin normunu hesaplar, türev operatörünün neden sınırsız olduğunu açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir lineer dönüşüm girdiyi en çok kaç kat büyütebilir? Bir denklem sistemini çözerken verideki küçük bir hata sonucu ne kadar bozar?\n\nSonlu boyutta her lineer dönüşüm süreklidir. Sonsuz boyutta öyle değildir: türev almak, küçük bir dalgalanmayı çok büyük yapabilir.',
      viz: {
        t: 'plot',
        x: [0, Math.PI],
        y: [-2.4, 3.4],
        piTicks: true,
        fns: [
          { f: (x: number) => 2 * Math.cos(20 * x), label: 'türevi: 2·cos 20x', tone: 'warn' },
          { f: (x: number) => 0.1 * Math.sin(20 * x), label: 'küçük dalga: 0,1·sin 20x', tone: 'acc' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$T: X \\to Y$ lineer olsun. Bir $C$ için $\\|Tx\\| \\le C\\|x\\|$ ise $T$ **sınırlıdır**. En küçük böyle $C$, **operatör normudur**:\n\n$\\|T\\| = \\sup_{x \\ne 0} \\frac{\\|Tx\\|}{\\|x\\|} = \\sup_{\\|x\\| = 1} \\|Tx\\|$.\n\nLineer bir operatör için: sınırlı $\\iff$ sürekli.',
      viz: {
        t: 'plot',
        x: [0, 1.25],
        y: [0, 5.2],
        xLabel: '‖x‖',
        yLabel: '‖Tx‖',
        fns: [
          { f: (t: number) => 4 * t, label: 'C = 4: sınır, ama en küçüğü değil', tone: 'dim', dash: true },
          { f: (t: number) => 3 * t, label: 'C = ‖T‖ = 3', tone: 'acc' },
        ],
        // T = (2 1; 1 2): ‖Tx‖ = ‖x‖·√(5 + 4 sin 2θ), between ‖x‖ and 3‖x‖
        pts: ([[0.4, 45], [0.7, 0], [1, 20], [0.9, 120], [0.55, 135], [1.1, 70], [0.8, 160], [1.2, 45]] as [number, number][]).map(([r, d]) => ({
          x: r,
          y: r * Math.sqrt(5 + 4 * Math.sin((2 * d * Math.PI) / 180)),
          tone: 'info' as const,
        })),
      },
      rule: '$\\|T\\| = \\sup_{\\|x\\| = 1} \\|Tx\\|$; $\\|Tx\\| \\le \\|T\\|\\,\\|x\\|$. Lineer $T$ için sınırlı $\\iff$ sürekli.',
    },
    {
      k: 'explain',
      text: '$A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}$ birim çemberi bir elipse götürür. Sürgü, birim vektör $x$\'in açısını değiştirir; $Ax$ elipsin üstünde dolaşır.\n\n$\\|A\\|$, elipsin en uzun yarı eksenidir.',
      viz: {
        t: 'dyn',
        param: { label: 'açı', min: 0, max: 180, step: 5, value: 0, unit: '°' },
        play: true,
        view: (deg) => {
          const t = (deg * Math.PI) / 180;
          const x: [number, number] = [Math.cos(t), Math.sin(t)];
          const ax: [number, number] = [2 * x[0] + x[1], x[0] + 2 * x[1]];
          return {
            t: 'plot',
            x: [-3.5, 3.5],
            y: [-3.5, 3.5],
            equal: true,
            segs: [
              ...curve((s) => [Math.cos(s), Math.sin(s)], 'dim'),
              ...curve((s) => [2 * Math.cos(s) + Math.sin(s), Math.cos(s) + 2 * Math.sin(s)], 'info'),
              { a: [0, 0], b: x, tone: 'fg', label: 'x' },
              { a: [0, 0], b: ax, tone: 'acc', label: 'Ax' },
            ],
          };
        },
        caption: (deg) => {
          const t = (deg * Math.PI) / 180;
          const n = Math.hypot(2 * Math.cos(t) + Math.sin(t), Math.cos(t) + 2 * Math.sin(t));
          const v = tex(Math.round(n * 100) / 100);
          return deg === 45 ? `$\\|Ax\\| = 3$: en büyük değer. $\\|A\\| = 3$.` : deg === 135 ? '$\\|Ax\\| = 1$: en küçük değer.' : `$\\|Ax\\| \\approx ${v}$. En büyüğünü bul.`;
        },
      },
    },
    {
      k: 'quiz',
      text: '$\\mathbb{R}^2$\'de Öklid normuyla $A = \\begin{pmatrix} 3 & 0 \\\\ 0 & -5 \\end{pmatrix}$ için $\\|A\\|$ kaçtır?',
      options: ['$5$', '$3$', '$-5$', '$8$', '$\\sqrt{34}$'],
      answer: 0,
      why: '$\\|Ax\\|^2 = 9x_1^2 + 25x_2^2 \\le 25\\|x\\|^2$; eşitlik $x = (0, 1)$\'de. Norm negatif olamaz; $\\sqrt{34}$, girdilerin karelerinin toplamının köküdür (başka bir norm).',
    },
    {
      k: 'explain',
      text: '$\\ell^2$\'de üç örnek:\n\n- Sağa kaydırma $S(x_1, x_2, \\dots) = (0, x_1, x_2, \\dots)$: $\\|Sx\\| = \\|x\\|$, öyleyse $\\|S\\| = 1$.\n- Çarpma $D(x_n) = (a_n x_n)$: $\\|D\\| = \\sup |a_n|$.\n- $C[0, 1]$\'de $(Kf)(x) = \\int_0^x f(t)\\,dt$: $|Kf(x)| \\le x\\|f\\|_\\infty$, $\\|K\\| = 1$.',
      viz: {
        t: 'plot',
        x: [0.3, 6.7],
        y: [-1.4, 3.8],
        xLabel: 'n',
        segs: [...stems([3, -1, 2, 1], 'acc', -0.12).segs, ...stems([0, 3, -1, 2, 1], 'info', 0.12).segs],
        pts: [...stems([3, -1, 2, 1], 'acc', -0.12).pts, ...stems([0, 3, -1, 2, 1], 'info', 0.12).pts],
        texts: [
          { at: [5.6, 3.4], s: 'x', tone: 'acc' },
          { at: [6.1, 3.4], s: 'Sx', tone: 'info' },
          { at: [4.6, 2.6], s: '‖x‖² = ‖Sx‖² = 15' },
        ],
      },
      rule: 'Kaydırma: $\\|S\\| = 1$. Çarpma operatörü $(a_n x_n)$: norm $\\sup |a_n|$; $(a_n)$ sınırsızsa operatör sınırsızdır.',
    },
    {
      k: 'example',
      text: '$C[0, \\pi]$\'de, $\\|\\cdot\\|_\\infty$ ile, türev operatörü $D f = f\'$ sınırlı mı?',
      lines: [
        '$f_n(x) = \\sin nx$ al: $\\|f_n\\|_\\infty = 1$.',
        '$D f_n = n\\cos nx$: $\\|D f_n\\|_\\infty = n$.',
        'Oran $\\frac{\\|D f_n\\|}{\\|f_n\\|} = n$, $n$ büyüdükçe sınırsız büyür.',
        'Hiçbir $C$ için $\\|Df\\| \\le C\\|f\\|$ olmaz: $D$ sınırsızdır.',
        'Küçük ama hızlı bir dalgalanma ($\\frac{1}{n}\\sin n^2x$) türevde büyük bir hataya ($n\\cos n^2x$) döner.',
      ],
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 1, max: 8, value: 1 },
        play: true,
        view: (n) => ({
          t: 'plot',
          x: [0, Math.PI],
          y: [-8.5, 8.5],
          piTicks: true,
          fns: [
            { f: (x: number) => Math.sin(n * x), label: 'sin nx', tone: 'acc' },
            { f: (x: number) => n * Math.cos(n * x), label: 'türevi', tone: 'warn' },
          ],
          legend: 'br',
        }),
        caption: (n) => `$\\|\\sin ${n === 1 ? '' : n}x\\|_\\infty = 1$, türevinin normu $${n}$.`,
      },
    },
    {
      k: 'explain',
      text: 'Matrisin normu, kullandığın vektör normuna bağlıdır:\n\n- $\\|\\cdot\\|_1$ ile: en büyük **sütun** mutlak değer toplamı.\n- $\\|\\cdot\\|_\\infty$ ile: en büyük **satır** mutlak değer toplamı.\n- $\\|\\cdot\\|_2$ ile, simetrik $A$ için: en büyük $|\\lambda|$ (özdeğer).',
      viz: {
        t: 'plot',
        x: [-4.6, 4.6],
        y: [-4.6, 4.6],
        equal: true,
        segs: [
          ...([[1, 0], [0, 1], [-1, 0], [0, -1]] as [number, number][]).map((p, i, a) => ({ a: p, b: a[(i + 1) % 4], tone: 'dim' as const })),
          ...([[1, -3], [2, 0], [-1, 3], [-2, 0]] as [number, number][]).map((p, i, a) => ({ a: p, b: a[(i + 1) % 4], tone: 'acc' as const })),
          ...([[4, 0], [0, 4], [-4, 0], [0, -4]] as [number, number][]).map((p, i, a) => ({ a: p, b: a[(i + 1) % 4], tone: 'info' as const, dash: true })),
        ],
        pts: [
          { x: 1, y: -3, label: 'Ae₁ = (1, −3)', tone: 'warn' },
          { x: 2, y: 0, label: 'Ae₂ = (2, 0)', tone: 'acc' },
        ],
        texts: [{ at: [-2.9, 3.9], s: '‖A‖₁ = 4', tone: 'info' }],
      },
      rule: '$\\|A\\|_1$ = en büyük sütun toplamı, $\\|A\\|_\\infty$ = en büyük satır toplamı (mutlak değerlerle). Simetrikse $\\|A\\|_2 = \\max |\\lambda|$.',
    },
    {
      k: 'input',
      text: '$A = \\begin{pmatrix} 1 & -2 \\\\ 3 & 4 \\end{pmatrix}$. $\\|\\cdot\\|_1$ normuna göre $\\|A\\|_1$ kaçtır?',
      answer: 6,
      viz: {
        t: 'plot',
        x: [-4.6, 4.6],
        y: [-4.6, 4.6],
        equal: true,
        segs: [
          ...([[1, 0], [0, 1], [-1, 0], [0, -1]] as [number, number][]).map((p, i, a) => ({ a: p, b: a[(i + 1) % 4], tone: 'dim' as const })),
          ...([[1, 3], [-2, 4], [-1, -3], [2, -4]] as [number, number][]).map((p, i, a) => ({ a: p, b: a[(i + 1) % 4], tone: 'acc' as const })),
        ],
        pts: [
          { x: 1, y: 3, label: 'Ae₁', tone: 'acc' },
          { x: -2, y: 4, label: 'Ae₂', tone: 'acc' },
        ],
      },
      hints: ['Sütunlara bak, mutlak değerleri topla.', '1. sütun: $1 + 3$; 2. sütun: $2 + 4$.'],
      solution: 'Sütun toplamları $4$ ve $6$. $\\|A\\|_1 = 6$ ($x = (0, 1)$ için $\\|Ax\\|_1 = 6$).',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\|A\\|$ en büyük girdi değildir, özdeğer de olmayabilir: $N = \\begin{pmatrix} 0 & 1 \\\\ 0 & 0 \\end{pmatrix}$\'nin özdeğerleri $0$ ama $N(0, 1) = (1, 0)$, öyleyse $\\|N\\|_2 = 1$.\n\n$\\max|\\lambda| = \\|A\\|_2$ yalnız simetrik (öz-eşlenik) matrislerde kesindir. Her zaman doğru olan: $\\|AB\\| \\le \\|A\\|\\,\\|B\\|$.',
      viz: {
        t: 'dyn',
        param: { label: '$x$\'in açısı', min: 0, max: 360, step: 10, value: 30, unit: '°' },
        play: true,
        view: (deg) => {
          const t = (deg * Math.PI) / 180;
          const x: [number, number] = [r2(Math.cos(t)), r2(Math.sin(t))];
          const nx: [number, number] = [x[1], 0];
          const segs: Seg[] = [
            { a: [-1, 0], b: [1, 0], tone: 'info' },
            { a: [0, 0], b: x, tone: 'fg', arrow: true, label: 'x' },
          ];
          if (nx[0] !== 0) segs.push({ a: [0, 0], b: nx, tone: 'acc', arrow: true, label: 'Nx' });
          return {
            t: 'plot',
            x: [-1.6, 1.6],
            y: [-1.3, 1.3],
            equal: true,
            curves: [{ p: (s: number) => [Math.cos(s), Math.sin(s)], t: [0, 2 * Math.PI], tone: 'dim' }],
            segs,
          };
        },
        caption: (deg) => {
          const v = Math.abs(r2(Math.sin((deg * Math.PI) / 180)));
          return v === 1 ? '$\\|Nx\\| = 1$ en büyük: $\\|N\\|_2 = 1$.' : `$\\|Nx\\| = |x_2| \\approx ${tex(v)}$; çember mavi parçaya ezilir.`;
        },
      },
    },
    {
      k: 'quiz',
      text: '$\\ell^2$ üzerinde hangi operatör **sınırsızdır**?',
      options: ['$(x_n) \\mapsto (0, x_1, x_2, \\dots)$', '$(x_n) \\mapsto (\\frac{x_n}{n})$', '$(x_n) \\mapsto (n\\,x_n)$', '$(x_n) \\mapsto ((-1)^n x_n)$', '$(x_n) \\mapsto (x_2, x_3, \\dots)$'],
      answer: 2,
      why: '$e_n$ için $\\|T e_n\\| = n$, $\\|e_n\\| = 1$: oran sınırsız. Ötekilerin normu $1$\'dir; çarpanları sınırlıdır. Ayrıca $(n x_n)$ her $\\ell^2$ dizisini $\\ell^2$\'ye bile götürmez.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1927',
      who: 'Stefan Banach, Hugo Steinhaus',
      text: 'Banach ve Steinhaus **düzgün sınırlılık ilkesini** kanıtladı: Banach uzayında her noktada sınırlı olan bir operatör ailesinin normları da sınırlıdır.\n\nBu ilkenin bir sonucu: Fourier serisi bir noktada ıraksayan sürekli fonksiyon vardır (böyle bir fonksiyonu du Bois-Reymond 1870\'lerde açıkça kurmuştu).',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Koşul sayısı $\\kappa(A) = \\|A\\|\\,\\|A^{-1}\\|$: veri hatası çözümde en çok $\\kappa$ kat büyür.\n- Sinir ağlarında katmanların operatör normu, ağın girdideki küçük değişime ne kadar duyarlı olduğunu sınırlar.\n- Sayısal türev almak hatayı büyütür; bu yüzden ölçülmüş veriler önce düzeltilir.',
      viz: {
        t: 'plot',
        x: [-4.4, 4.4],
        y: [-2, 2],
        equal: true,
        hideNums: ['y'],
        curves: [
          { p: (t: number) => [Math.cos(t), Math.sin(t)], t: [0, 2 * Math.PI], tone: 'dim', label: 'birim çember' },
          { p: (t: number) => [4 * Math.cos(t), Math.sin(t)], t: [0, 2 * Math.PI], tone: 'info', label: 'A = diag(4, 1) görüntüsü' },
        ],
        segs: [
          { a: [0, 0], b: [4, 0], tone: 'acc', arrow: true },
          { a: [0, 0], b: [0, 1], tone: 'warn', arrow: true },
        ],
        texts: [{ at: [2.4, -1.6], s: 'κ = 4 / 1 = 4' }],
        legend: 'bl',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\|T\\| = \\sup_{\\|x\\| = 1} \\|Tx\\|$; sınırlı $\\iff$ sürekli.\n- $\\|A\\|_1$: sütun toplamı, $\\|A\\|_\\infty$: satır toplamı, simetrikte $\\|A\\|_2 = \\max|\\lambda|$.\n- Türev operatörü sınırsızdır.\n\nKarıştırma: operatör normu en büyük girdi değildir.',
    },
  ],
  gens: [
    // matrix norms
    (r, lv) => {
      if (lv === 1) {
        const [x, y] = [r.nz(-9, 9), r.nz(-9, 9)];
        const ans = Math.max(Math.abs(x), Math.abs(y));
        return numQ({
          text: `$\\mathbb{R}^2$\'de Öklid normuyla $A = ${mat([[x, 0], [0, y]])}$ için $\\|A\\|$ kaçtır?`,
          ans,
          wrong: [Math.abs(x) + Math.abs(y), Math.min(Math.abs(x), Math.abs(y)), Math.abs(x * y), Math.max(x, y) === ans ? -ans : Math.max(x, y), x * x + y * y],
          positive: false,
          sol: [`$\\|Ax\\|^2 = ${x * x}x_1^2 + ${y * y}x_2^2 \\le ${ans * ans}\\|x\\|^2$`, `Eşitlik ilgili birim vektörde: $\\|A\\| = ${ans}$`],
        });
      }
      if (lv === 2) {
        const m = [[r.int(-6, 6), r.int(-6, 6)], [r.int(-6, 6), r.int(-6, 6)]];
        if (m[0][0] === 0) m[0][0] = 1;
        const col = [0, 1].map((j) => Math.abs(m[0][j]) + Math.abs(m[1][j]));
        const row = [0, 1].map((i) => Math.abs(m[i][0]) + Math.abs(m[i][1]));
        const one = r.bool();
        const ans = Math.max(...(one ? col : row));
        return numQ({
          text: `$A = ${mat(m)}$. $\\|\\cdot\\|_${one ? '1' : '{\\infty}'}$ normuna göre $\\|A\\|_${one ? '1' : '{\\infty}'}$ kaçtır?`,
          ans,
          wrong: [Math.max(...(one ? row : col)), Math.max(...m.flat().map(Math.abs)), m.flat().reduce((s, v) => s + Math.abs(v), 0), Math.max(...(one ? [m[0][0] + m[1][0], m[0][1] + m[1][1]] : [m[0][0] + m[0][1], m[1][0] + m[1][1]])), ans + 1],
          positive: false,
          sol: [one ? `Sütun toplamları (mutlak): $${col.join(', ')}$` : `Satır toplamları (mutlak): $${row.join(', ')}$`, `$\\|A\\|_${one ? '1' : '{\\infty}'} = ${ans}$`],
        });
      }
      const { a, b, d, hi, lo } = symMat(r, 2);
      const ans = Math.max(Math.abs(hi), Math.abs(lo));
      return numQ({
        text: `$A = ${mat([[a, b], [b, d]])}$ simetrik. Öklid normuyla $\\|A\\|_2$ kaçtır?`,
        ans,
        wrong: [Math.max(Math.abs(a), Math.abs(b), Math.abs(d)), Math.abs(a + d), Math.abs(a * d - b * b), Math.min(Math.abs(hi), Math.abs(lo)), Math.abs(a) + Math.abs(b)],
        sol: [`Karakteristik denklem: $${sum([[1, '\\lambda^2'], [-(a + d), '\\lambda'], [a * d - b * b, '']])} = 0$`, `Özdeğerler: $${hi}$ ve $${lo}$`, `Simetrik matriste $\\|A\\|_2 = \\max |\\lambda| = ${ans}$`],
      });
    },
    // operators on sequences and functions
    (r, lv) => {
      if (lv === 1) {
        const x = [r.nz(-4, 4), r.nz(-4, 4), r.nz(-4, 4)];
        const a = [r.nz(-3, 3), r.nz(-3, 3), r.nz(-3, 3)];
        const y = x.map((v, i) => v * a[i]);
        const ans = y.reduce((s, v) => s + v * v, 0);
        return numQ({
          text: `$\\ell^2$\'de $D(x_1, x_2, x_3, \\dots) = (${a[0]}x_1, ${a[1]}x_2, ${a[2]}x_3, 0, \\dots)$ ve $x = (${x.join(', ')}, 0, \\dots)$. $\\|Dx\\|^2$ kaçtır?`,
          ans,
          wrong: [x.reduce((s, v) => s + v * v, 0) * Math.max(...a.map(Math.abs)) ** 2, y.reduce((s, v) => s + v, 0) ** 2, y.reduce((s, v) => s + Math.abs(v), 0), x.reduce((s, v) => s + v * v, 0)],
          sol: [`$Dx = ${vec(y)}$`, `$\\|Dx\\|^2 = ${y.map((v) => `${pp(v)}^2`).join(' + ')} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const c = r.nz(-6, 6);
        const n = r.int(0, 4);
        const f = n === 0 ? `${c}` : `${c === 1 ? '' : c === -1 ? '-' : c}x${n === 1 ? '' : `^{${n}}`}`;
        return fracQ({
          text: `$C[0, 1]$\'de $(Kf)(x) = \\int_0^x f(t)\\,dt$ ve $f(x) = ${f}$. $\\|Kf\\|_\\infty$ kaçtır?`,
          ans: [Math.abs(c), n + 1],
          wrong: [[Math.abs(c), n + 2], [Math.abs(c), 1], [Math.abs(c) * (n + 1), 1], [Math.abs(c), n + 1 === 1 ? 3 : n], [Math.abs(c), 2 * (n + 1)]],
          sol: [`$(Kf)(x) = ${fr(c, n + 1)}x^{${n + 1}}$`, `$[0, 1]$\'de en büyük mutlak değer $x = 1$\'de: $${fr(Math.abs(c), n + 1)}$`, `Bu, $\\|K\\| = 1$ ile uyumlu: $\\|Kf\\|_\\infty \\le \\|f\\|_\\infty = ${Math.abs(c)}$.`],
        });
      }
      const ds = r.shuffle([r.nz(-9, 9), r.nz(-9, 9), r.nz(-9, 9)]);
      const ab = ds.map(Math.abs);
      const mx = Math.max(...ab);
      const mn = Math.min(...ab);
      return fracQ({
        text: `$A = \\mathrm{diag}(${ds.join(', ')})$. Öklid normuyla koşul sayısı $\\kappa(A) = \\|A\\|\\,\\|A^{-1}\\|$ kaçtır?`,
        ans: [mx, mn],
        wrong: [[mn, mx], [mx * mn, 1], [mx, 1], [Math.max(...ds), Math.min(...ds)], [ab.reduce((s, v) => s + v, 0), mn]],
        sol: [`$\\|A\\| = \\max |d_i| = ${mx}$`, `$A^{-1} = \\mathrm{diag}(${ds.map((v) => fr(1, v)).join(', ')})$, $\\|A^{-1}\\| = ${fr(1, mn)}$`, `$\\kappa = ${fr(mx, mn)}$`],
      });
    },
    // concepts
    (r, lv) => {
      const pool: { q: string; right: string; wrong: string[]; sol: string }[][] = [
        [
          {
            q: '$\\|T\\| = 4$ ve $\\|x\\| = 3$. Hangisi **kesindir**?',
            right: '$\\|Tx\\| \\le 12$',
            wrong: ['$\\|Tx\\| = 12$', '$\\|Tx\\| \\ge 12$', '$\\|Tx\\| \\le 7$', '$\\|Tx\\| = \\frac{4}{3}$'],
            sol: '$\\|Tx\\| \\le \\|T\\|\\,\\|x\\| = 12$. Eşitlik yalnız bazı $x$ için olur.',
          },
          {
            q: '$\\|S\\| = 2$ ve $\\|T\\| = 5$. $\\|ST\\|$ için hangisi **kesindir**?',
            right: '$\\|ST\\| \\le 10$',
            wrong: ['$\\|ST\\| = 10$', '$\\|ST\\| = 7$', '$\\|ST\\| \\ge 10$', '$\\|ST\\| \\le 7$'],
            sol: '$\\|STx\\| \\le \\|S\\|\\,\\|Tx\\| \\le 10\\|x\\|$. Eşitlik olmayabilir.',
          },
        ],
        [
          {
            q: 'Lineer bir $T$ operatörü için hangisi sınırlılığa **denktir**?',
            right: '$T$ süreklidir',
            wrong: ['$T$ birebirdir', '$T$ örtendir', '$T$\'nin bir özdeğeri vardır', '$T$\'nin tersi vardır'],
            sol: 'Lineerlik sayesinde $0$\'da süreklilik her yerde sürekliliği verir ve bu, $\\|Tx\\| \\le C\\|x\\|$ ile aynı şeydir.',
          },
          {
            q: '$\\ell^2$\'de sağa kaydırma $S(x_1, x_2, \\dots) = (0, x_1, x_2, \\dots)$ için hangisi doğrudur?',
            right: '$\\|Sx\\| = \\|x\\|$ ama $S$ örten değildir',
            wrong: ['$\\|S\\| = 0$', '$S$ hem birebir hem örtendir', '$S$ sınırsızdır', '$\\|S\\| = 2$'],
            sol: 'Kaydırma uzunluğu korur ($\\|S\\| = 1$), ama $(1, 0, 0, \\dots)$ görüntüde yok. Sonlu boyutta birebir ve örten aynıdır; sonsuz boyutta değil.',
          },
        ],
        [
          {
            q: '$C[0, \\pi]$\'de $\\|\\cdot\\|_\\infty$ ile türev operatörü $f \\mapsto f\'$ için hangisi doğrudur?',
            right: 'Sınırsızdır: $\\sin nx$ için oran $n$',
            wrong: ['Normu $1$\'dir', 'Normu $\\pi$\'dir', 'Sınırlıdır, çünkü lineerdir', 'Sınırlıdır, çünkü $\\sin$ ve $\\cos$ sınırlıdır'],
            sol: '$\\|\\sin nx\\|_\\infty = 1$, $\\|n\\cos nx\\|_\\infty = n$. Lineer olmak sonsuz boyutta sınırlılık getirmez.',
          },
          {
            q: '$N = \\begin{pmatrix} 0 & 1 \\\\ 0 & 0 \\end{pmatrix}$ için hangisi doğrudur (Öklid normu)?',
            right: 'Özdeğerleri $0$ ama $\\|N\\|_2 = 1$',
            wrong: ['$\\|N\\|_2 = 0$, çünkü özdeğerleri $0$', '$\\|N\\|_2 = 2$', '$\\|N\\|_2 = \\sqrt 2$', '$N$ sınırsızdır'],
            sol: '$N(0, 1) = (1, 0)$: $\\|N\\|_2 \\ge 1$; ve $\\|Nx\\| = |x_2| \\le \\|x\\|$. Simetrik olmayan matriste norm özdeğerden büyük olabilir.',
          },
        ],
      ];
      const it = r.pick(pool[lv - 1]);
      return mcq({ text: it.q, right: it.right, wrong: r.shuffle(it.wrong), sol: [it.sol] });
    },
  ],
};

// ---------------------------------------------------------------- Spektral kuram ve kuantum mekaniği
/** unit vectors with whole coordinates over N: (c1² + c2² + c3²) = N² */
const UNIT3: [number[], number][] = [
  [[1, 2, 2], 3],
  [[2, 3, 6], 7],
  [[1, 4, 8], 9],
  [[4, 4, 7], 9],
  [[2, 6, 9], 11],
  [[2, 1, 2], 3],
  [[6, 2, 3], 7],
];

const spektral: Lesson = {
  id: 'uni-spektral',
  goal: 'Öz-eşlenik operatörlerin spektral ayrışımını yazar, sonsuz boyutta spektrumun özdeğerlerden geniş olabileceğini bilir ve kuantum mekaniğinde ölçüm olasılıklarını ve beklenen değeri hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Simetrik bir matris, uygun bir dik tabanda yalnız eksenleri germektir: her eksen kendi özdeğeri kadar.\n\nTitreşen bir telin modları, bir atomun enerji düzeyleri de aynı resmin sonsuz boyutlu biçimidir. Bu ders o resmi kuruyor.',
      viz: {
        t: 'plot',
        x: [-3.2, 3.2],
        y: [-3.2, 3.2],
        equal: true,
        curves: [
          { p: (t: number) => [Math.cos(t), Math.sin(t)], t: [0, 2 * Math.PI], tone: 'dim', label: 'birim çember' },
          { p: (t: number) => [2 * Math.cos(t) + Math.sin(t), Math.cos(t) + 2 * Math.sin(t)], t: [0, 2 * Math.PI], tone: 'info', label: 'görüntüsü' },
        ],
        segs: [
          { a: [0, 0], b: [3 / Math.SQRT2, 3 / Math.SQRT2], tone: 'acc', arrow: true, label: '×3' },
          { a: [0, 0], b: [1 / Math.SQRT2, -1 / Math.SQRT2], tone: 'warn', arrow: true, label: '×1' },
        ],
        texts: [{ at: [1.9, -2.7], s: 'eksenler: ×3 ve ×1' }],
      },
    },
    {
      k: 'explain',
      text: '$T$ sınırlı bir operatör olsun. $T - \\lambda I$\'nın sınırlı bir tersi yoksa $\\lambda$, $T$\'nin **spektrumundadır**: $\\lambda \\in \\sigma(T)$.\n\nÖzdeğerler ($Tx = \\lambda x$, $x \\ne 0$) spektrumdadır. Sonlu boyutta spektrum yalnız özdeğerlerdir; sonsuz boyutta başka noktalar da olabilir.\n\nTahtada $\\ell^2$\'de $D(x_n) = (\\frac{x_n}{n})$: özdeğerler $\\frac1n$; $0$ özdeğer değil ama $\\sigma(D)$\'de.',
      viz: {
        t: 'numline',
        min: 0,
        max: 1,
        step: 0.1,
        labelEvery: 5,
        marks: [
          ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ x: 1 / n, label: n <= 3 ? (n === 1 ? '1' : `1/${n}`) : undefined, tone: 'acc' as const })),
          { x: 0, label: '0', tone: 'warn' as const },
        ],
      },
      rule: '$\\sigma(T) = \\{\\lambda : T - \\lambda I$ tersinir değil$\\}$. Sonlu boyutta $\\sigma(T)$ = özdeğerler.',
    },
    {
      k: 'explain',
      text: '$\\langle Tx, y \\rangle = \\langle x, Ty \\rangle$ ise $T$ **öz-eşleniktir** (simetrik matrisin genellemesi). O zaman özdeğerler gerçektir, farklı özdeğerlerin öz-vektörleri diktir.\n\n**Spektral teorem** (kompakt öz-eşlenik $T$): bir ortonormal $(e_n)$ ve $\\lambda_n \\to 0$ için $Tx = \\sum \\lambda_n \\langle x, e_n \\rangle e_n$.',
      viz: {
        t: 'dyn',
        param: { label: '$x$\'in açısı', min: 0, max: 360, step: 15, value: 15, unit: '°' },
        play: true,
        view: (deg) => {
          const t = (deg * Math.PI) / 180;
          const c = Math.cos(t);
          const s = Math.sin(t);
          const p1: [number, number] = [(c + s) / 2, (c + s) / 2];
          const p2: [number, number] = [(c - s) / 2, -(c - s) / 2];
          const ax: [number, number] = [3 * p1[0] + p2[0], 3 * p1[1] + p2[1]];
          const segs: Seg[] = [
            { a: [-3, -3], b: [3, 3], tone: 'dim', dash: true },
            { a: [-3, 3], b: [3, -3], tone: 'dim', dash: true },
            { a: [0, 0], b: [r2(c), r2(s)], tone: 'fg', arrow: true, label: 'x' },
          ];
          if (Math.abs(c + s) > 1e-6) segs.push({ a: [0, 0], b: [3 * p1[0], 3 * p1[1]], tone: 'acc', arrow: true, label: '3P₁x' });
          if (Math.abs(c - s) > 1e-6) segs.push({ a: [3 * p1[0], 3 * p1[1]], b: ax, tone: 'ok', arrow: true });
          return {
            t: 'plot',
            x: [-3.2, 3.2],
            y: [-3.2, 3.2],
            equal: true,
            segs,
            pts: [{ x: ax[0], y: ax[1], label: 'Ax', tone: 'warn' }],
          };
        },
        caption: (deg) => `${deg}°: $Ax = 3P_1x + P_2x$; yeşil ok $P_2x$ (sonraki adımın $A$\'sı).`,
      },
      rule: 'Öz-eşlenik: gerçek özdeğer, dik öz-vektör. Spektral ayrışım: $T = \\sum \\lambda_n P_n$, $P_n$ = öz-uzaya dik izdüşüm.',
    },
    {
      k: 'example',
      text: '$A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}$\'yı spektral olarak ayrıştır.',
      lines: [
        '$\\det(A - \\lambda I) = (2 - \\lambda)^2 - 1 = 0$: $\\lambda = 3$ ya da $\\lambda = 1$.',
        '$\\lambda = 3$: $e_1 = \\frac{1}{\\sqrt 2}(1, 1)$. $\\lambda = 1$: $e_2 = \\frac{1}{\\sqrt 2}(1, -1)$. Diktirler.',
        '$P_1 = e_1 e_1^T = \\frac12\\begin{pmatrix} 1 & 1 \\\\ 1 & 1 \\end{pmatrix}$, $P_2 = \\frac12\\begin{pmatrix} 1 & -1 \\\\ -1 & 1 \\end{pmatrix}$.',
        '$A = 3P_1 + 1P_2$. Denetle: $\\frac32 + \\frac12 = 2$, $\\frac32 - \\frac12 = 1$.',
        'Kazanç: $A^{10} = 3^{10}P_1 + P_2$; $f(A) = f(3)P_1 + f(1)P_2$.',
      ],
    },
    {
      k: 'quiz',
      text: '$A = \\begin{pmatrix} 5 & 2 \\\\ 2 & 2 \\end{pmatrix}$\'nın özdeğerleri nedir?',
      options: ['$6$ ve $1$', '$5$ ve $2$', '$7$ ve $6$', '$-6$ ve $-1$', '$3$ ve $4$'],
      answer: 0,
      why: 'İz $= 7$, determinant $= 10 - 4 = 6$: $\\lambda^2 - 7\\lambda + 6 = 0$, kökler $6$ ve $1$. Köşegen girdiler ancak matris köşegense özdeğerdir.',
    },
    {
      k: 'explain',
      text: '$[0, 1]$\'de $-u\'\' = \\lambda u$, $u(0) = u(1) = 0$. Çözümler $u_n = \\sin n\\pi x$, $\\lambda_n = n^2\\pi^2$.\n\nBu, öz-eşlenik $-\\frac{d^2}{dx^2}$ operatörünün spektral ayrışımıdır; Fourier sinüs serisi bu tabanda açılımdır. Kuantumda kutudaki parçacığın enerjileri $E_n \\propto n^2$.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 8, value: 1 },
        play: true,
        view: (n) => ({
          t: 'plot',
          x: [0, 1],
          y: [-1.3, 1.3],
          fns: [{ f: (x: number) => Math.sin(n * Math.PI * x), label: `u${'₀₁₂₃₄₅₆₇₈₉'[n]}`, tone: 'acc' }],
        }),
        caption: (n) => `$u_${n} = \\sin ${n === 1 ? '' : n}\\pi x$: ${n - 1} iç düğüm noktası, $\\lambda_${n} = ${n === 1 ? '' : n * n}\\pi^2$ (enerji $E_1$\'in ${n * n} katı).`,
      },
    },
    {
      k: 'explain',
      text: 'Kuantum mekaniğinde:\n\n- Durum: birim vektör $\\psi$.\n- Gözlenebilir (enerji, konum...): öz-eşlenik operatör $A$.\n- Ölçüm sonucu bir özdeğer $\\lambda_k$\'dır; olasılığı $p_k = |\\langle e_k, \\psi \\rangle|^2$.\n- Beklenen değer: $\\langle \\psi, A\\psi \\rangle = \\sum \\lambda_k p_k$.\n\nTahtada özdeğerler $0, 1, 2$ ve $\\psi = (\\frac13, \\frac23, \\frac23)$.',
      viz: {
        t: 'plot',
        x: [-0.6, 2.6],
        y: [0, 0.62],
        xLabel: 'λ',
        yLabel: 'p',
        hideNums: ['y'],
        segs: [
          { a: [0, 0], b: [0, 1 / 9], tone: 'acc' },
          { a: [1, 0], b: [1, 4 / 9], tone: 'acc' },
          { a: [2, 0], b: [2, 4 / 9], tone: 'acc' },
          { a: [4 / 3, 0], b: [4 / 3, 0.56], tone: 'warn', dash: true },
        ],
        pts: [
          { x: 0, y: 1 / 9, label: '1/9', tone: 'acc' },
          { x: 1, y: 4 / 9, label: '4/9', tone: 'acc' },
          { x: 2, y: 4 / 9, label: '4/9', tone: 'acc' },
        ],
        texts: [{ at: [4 / 3, 0.59], s: 'ortalama 4/3', tone: 'warn' }],
      },
      rule: 'Ölçüm: sonuç $\\lambda_k$, olasılık $|\\langle e_k, \\psi \\rangle|^2$. Beklenen değer $\\langle \\psi, A\\psi \\rangle = \\sum \\lambda_k p_k$.',
    },
    {
      k: 'input',
      text: '$A$\'nın öz-tabanında $\\psi = \\left(\\frac35, \\frac45\\right)$; özdeğerler $1$ ve $-1$. Beklenen değer $\\langle \\psi, A\\psi \\rangle$ kaçtır?',
      answer: '-7/25',
      viz: {
        t: 'plot',
        x: [-0.35, 1.25],
        y: [-0.25, 1.1],
        equal: true,
        hideNums: ['x', 'y'],
        xLabel: 'e₁ (λ = 1)',
        yLabel: 'e₂ (λ = −1)',
        curves: [{ p: (t: number) => [Math.cos(t), Math.sin(t)], t: [0, Math.PI / 2], tone: 'dim' }],
        segs: [
          { a: [0, 0], b: [0.6, 0.8], tone: 'acc', arrow: true, label: 'ψ' },
          { a: [0.6, 0], b: [0.6, 0.8], tone: 'dim', dash: true },
          { a: [0, 0.8], b: [0.6, 0.8], tone: 'dim', dash: true },
        ],
        texts: [
          { at: [0.6, -0.12], s: '3/5', tone: 'info' },
          { at: [-0.17, 0.8], s: '4/5', tone: 'info' },
        ],
      },
      hints: ['Olasılıklar: $\\left(\\frac35\\right)^2$ ve $\\left(\\frac45\\right)^2$.', '$1 \\cdot p_1 + (-1) \\cdot p_2$.'],
      solution: '$p_1 = \\frac{9}{25}$, $p_2 = \\frac{16}{25}$. Beklenen değer: $\\frac{9}{25} - \\frac{16}{25} = -\\frac{7}{25}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Sağa kaydırma $S$\'nin **hiç özdeğeri yoktur**: $Sx = \\lambda x$ ise ilk bileşenden başlayarak $x = 0$ çıkar. Yine de $0 \\in \\sigma(S)$, çünkü $S$ örten değil.\n\nAyrıca beklenen değer bir ölçüm sonucu olmak zorunda değildir: $-\\frac{7}{25}$ hiçbir zaman ölçülmez, yalnız ortalamadır.',
      viz: {
        t: 'plot',
        x: [0.3, 6.7],
        y: [-0.1, 1.35],
        xLabel: 'n',
        segs: [...stems([1, 1 / 2, 1 / 4, 1 / 8, 1 / 16], 'acc', -0.12).segs, ...stems([0, 1, 1 / 2, 1 / 4, 1 / 8, 1 / 16], 'info', 0.12).segs],
        pts: [...stems([1, 1 / 2, 1 / 4, 1 / 8, 1 / 16], 'acc', -0.12).pts, ...stems([0, 1, 1 / 2, 1 / 4, 1 / 8, 1 / 16], 'info', 0.12).pts],
        texts: [
          { at: [5.4, 1.2], s: 'x', tone: 'acc' },
          { at: [5.9, 1.2], s: 'Sx', tone: 'info' },
          { at: [3.6, 0.85], s: 'Sx, x\'in katı değil' },
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Bir gözlenebilirin özdeğerleri $2$ ve $5$, durum $\\psi = \\frac{1}{\\sqrt 3}e_1 + \\sqrt{\\frac{2}{3}}\\,e_2$. Hangisi doğrudur?',
      options: ['Ölçüm her zaman $4$ verir', 'Ölçüm $\\frac13$ olasılıkla $2$, $\\frac23$ olasılıkla $5$ verir; ortalama $4$', 'Ölçüm $\\frac{1}{\\sqrt 3}$ olasılıkla $2$ verir', 'Ölçüm $2$ ile $5$ arasında herhangi bir sayı verebilir', 'Ortalama $\\frac72$\'dir'],
      answer: 1,
      why: 'Olasılık katsayının mutlak değer karesidir: $\\frac13$, $\\frac23$. Ortalama $2 \\cdot \\frac13 + 5 \\cdot \\frac23 = 4$; ama tek bir ölçüm yalnız $2$ ya da $5$ verir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1904 – 1932',
      who: 'David Hilbert, John von Neumann',
      text: 'Hilbert integral denklemleri üzerine çalışmalarında (1904 – 1910) "spektrum" sözcüğünü kullandı. 1925\'te Heisenberg\'in matris mekaniğiyle bu kuramın kuantumun dili olduğu anlaşıldı.\n\nVon Neumann 1932\'deki *Kuantum Mekaniğinin Matematiksel Temelleri* kitabında sınırsız öz-eşlenik operatörlerin spektral kuramını kurdu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Temel bileşen analizi (PCA): kovaryans matrisinin en büyük özdeğerlerinin öz-vektörleri verinin ana yönleridir.\n- Köprü ve binaların titreşim modları, katılık operatörünün öz-vektörleridir.\n- Atomların renk tayfındaki çizgiler, enerji operatörünün özdeğerleri arasındaki farklardır.',
      viz: {
        t: 'plot',
        x: [-2.6, 2.6],
        y: [-2.2, 2.2],
        equal: true,
        hideNums: ['x', 'y'],
        // (u, v) in the frame of the axes (1, 1)/√2 and (1, −1)/√2; symmetric in u and v, so the covariance is diagonal there
        pts: ([[2, 0.5], [2, -0.5], [-2, 0.5], [-2, -0.5], [1, 0.8], [1, -0.8], [-1, 0.8], [-1, -0.8], [0, 0.3], [0, -0.3]] as [number, number][]).map(([u, v]) => ({
          x: (u + v) / Math.SQRT2,
          y: (u - v) / Math.SQRT2,
          tone: 'info' as const,
        })),
        segs: [
          { a: [0, 0], b: [1.75, 1.75], tone: 'acc', arrow: true },
          { a: [0, 0], b: [0.55, -0.55], tone: 'warn', arrow: true },
        ],
        texts: [
          { at: [1.85, 2.05], s: '1. ana yön', tone: 'acc' },
          { at: [1.0, -0.8], s: '2. yön', tone: 'warn' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\sigma(T)$: $T - \\lambda I$\'nın tersinir olmadığı $\\lambda$\'lar.\n- Öz-eşlenik: gerçek özdeğer, dik öz-vektör, $T = \\sum \\lambda_n P_n$.\n- Kuantum: olasılık $|\\langle e_k, \\psi \\rangle|^2$, ortalama $\\langle \\psi, A\\psi \\rangle$.\n\nKarıştırma: sonsuz boyutta spektrum yalnız özdeğerlerden oluşmayabilir.',
    },
  ],
  gens: [
    // eigenvalues of symmetric 2×2 matrices
    (r, lv) => {
      const { a, b, d, hi, lo } = symMat(r, lv);
      const charPoly = sum([[1, '\\lambda^2'], [-(a + d), '\\lambda'], [a * d - b * b, '']]);
      if (lv < 3) {
        const big = r.bool();
        const ans = big ? hi : lo;
        return numQ({
          text: `$A = ${mat([[a, b], [b, d]])}$. ${big ? 'Büyük' : 'Küçük'} özdeğer kaçtır?`,
          ans,
          wrong: [big ? lo : hi, big ? Math.max(a, d) : Math.min(a, d), a + d, a * d - b * b, -ans, ans + 1],
          positive: false,
          sol: [`İz $= ${a + d}$, determinant $= ${a * d - b * b}$`, `$${charPoly} = 0$`, `Kökler: $${hi}$ ve $${lo}$`],
        });
      }
      const k = r.pick([2, 3]);
      const ans = hi ** k + lo ** k;
      return numQ({
        text: `$A = ${mat([[a, b], [b, d]])}$. $A^${k}$ matrisinin izi kaçtır? (İpucu: spektral ayrışım.)`,
        ans,
        wrong: [(a + d) ** k, a ** k + d ** k, (hi + lo) * k, hi ** k - lo ** k, ans + 2],
        positive: false,
        sol: [`$${charPoly} = 0$: özdeğerler $${hi}$ ve $${lo}$`, `$A^${k} = ${pp(hi)}^${k} P_1 + ${pp(lo)}^${k} P_2$; özdeğerleri $${hi ** k}$ ve $${lo ** k}$`, `İz $= ${hi ** k} + ${pp(lo ** k)} = ${ans}$`],
      });
    },
    // quantum measurement
    (r, lv) => {
      const [cs, N] = r.pick(UNIT3);
      const c = r.shuffle(cs).map((v) => (r.bool() ? v : -v));
      const lam = r.shuffle([-2, -1, 0, 1, 2, 3, 4]).slice(0, 3).sort((x, y) => x - y);
      const psi = c.map((v) => fr(v, N)).join(', ');
      const N2 = N * N;
      const intro = `Bir gözlenebilirin öz-tabanı $e_1, e_2, e_3$; özdeğerleri sırasıyla $${lam.join(', ')}$. Durum bu tabanda $\\psi = \\left(${psi}\\right)$.`;
      if (lv === 1) {
        const k = r.int(0, 2);
        return fracQ({
          text: `${intro} Ölçümün $${lam[k]}$ çıkma olasılığı kaçtır?`,
          ans: [c[k] * c[k], N2],
          wrong: [[Math.abs(c[k]), N], [Math.abs(c[k]), N2], [c[(k + 1) % 3] ** 2, N2], [1, 3], [N2 - c[k] * c[k], N2]],
          sol: [`$p = |\\langle e_${k + 1}, \\psi \\rangle|^2 = \\left(${fr(c[k], N)}\\right)^2$`, `$= ${fr(c[k] * c[k], N2)}$`],
        });
      }
      const mean = lam.reduce((s, l, i) => s + l * c[i] * c[i], 0);
      if (lv === 2)
        return fracQ({
          text: `${intro} Beklenen değer $\\langle \\psi, A\\psi \\rangle$ kaçtır?`,
          ans: [mean, N2],
          wrong: [[lam.reduce((s, l, i) => s + l * c[i], 0), N], [lam.reduce((s, l) => s + l, 0), 3], [lam.reduce((s, l, i) => s + l * Math.abs(c[i]), 0), N], [-mean, N2], [mean, N], [Math.abs(mean) + N, N2], [lam[2], 1], [Math.abs(mean) * 2 + 1, N2]],
          sol: [`Olasılıklar: $${c.map((v) => fr(v * v, N2)).join(', ')}$`, `$\\langle A \\rangle = ${lam.map((l, i) => `${pp(l)} \\cdot ${fr(c[i] * c[i], N2)}`).join(' + ')}$`, `$= ${fr(mean, N2)}$`],
        });
      const sq = lam.reduce((s, l, i) => s + l * l * c[i] * c[i], 0);
      // variance = sq/N2 - mean²/N2² = (sq·N2 - mean²)/N2²
      return fracQ({
        text: `${intro} Ölçüm sonucunun varyansı $\\langle A^2 \\rangle - \\langle A \\rangle^2$ kaçtır?`,
        ans: [sq * N2 - mean * mean, N2 * N2],
        wrong: [[sq, N2], [sq - mean, N2], [sq * N2 + mean * mean, N2 * N2], [mean * mean, N2 * N2], [sq * N2 - mean * mean, N2]],
        sol: [`$\\langle A \\rangle = ${fr(mean, N2)}$`, `$\\langle A^2 \\rangle = ${lam.map((l, i) => `${l * l} \\cdot ${fr(c[i] * c[i], N2)}`).join(' + ')} = ${fr(sq, N2)}$`, `Varyans $= ${fr(sq, N2)} - \\left(${fr(mean, N2)}\\right)^2 = ${fr(sq * N2 - mean * mean, N2 * N2)}$`],
      });
    },
    // the operator -d²/dx² with u(0) = u(L) = 0
    (r, lv) => {
      if (lv === 1) {
        const [m, n] = r.shuffle(r.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 2));
        return fracQ({
          text: `Kutudaki parçacığın enerjileri $E_n = n^2 E_1$. $E_${m} / E_${n}$ oranı kaçtır?`,
          ans: [m * m, n * n],
          wrong: [[m, n], [n * n, m * m], [m * m - n * n, 1], [2 * m, 2 * n + 1], [m * m, n]],
          sol: [`$\\frac{E_${m}}{E_${n}} = \\frac{${m}^2}{${n}^2} = ${fr(m * m, n * n)}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(1, 5);
        const L = r.int(2, 5);
        return fracQ({
          text: `$[0, ${L}]$ aralığında $-u\'\' = \\lambda u$, $u(0) = u(${L}) = 0$. ${n}. özdeğer için $\\lambda_${n} / \\pi^2$ kaçtır?`,
          ans: [n * n, L * L],
          wrong: [[n, L], [n * n, L], [L * L, n * n], [n, L * L], [n * n * L * L, 1]],
          sol: [`Öz-fonksiyonlar $\\sin\\frac{n\\pi x}{${L}}$; uç koşulları sağlarlar.`, `$\\lambda_n = \\left(\\frac{n\\pi}{${L}}\\right)^2$`, `$\\lambda_${n} / \\pi^2 = ${fr(n * n, L * L)}$`],
        });
      }
      const ks = r.shuffle([1, 2, 3, 4]).slice(0, 2).sort((x, y) => x - y);
      const bs = [r.nz(-3, 3), r.nz(-3, 3)];
      const num = ks.reduce((s, k, i) => s + k * k * bs[i] * bs[i], 0);
      const fx = sum(ks.map((k, i) => [bs[i], `\\sin ${k === 1 ? '' : k}\\pi x`] as [number, string]));
      return fracQ({
        text: `$T = -\\frac{d^2}{dx^2}$, $[0, 1]$\'de $u(0) = u(1) = 0$ ile. $f(x) = ${fx}$ için $\\langle f, Tf \\rangle / \\pi^2 = \\frac{1}{\\pi^2}\\int_0^1 f\\,(Tf)\\,dx$ kaçtır?`,
        ans: [num, 2],
        wrong: [[num, 1], [bs.reduce((s, b) => s + b * b, 0), 2], [ks.reduce((s, k, i) => s + k * bs[i] * bs[i], 0), 2], [ks.reduce((s, k, i) => s + k * k * bs[i], 0), 2], [num, 4]],
        sol: [`$T \\sin k\\pi x = k^2\\pi^2 \\sin k\\pi x$`, '$\\int_0^1 \\sin^2 k\\pi x\\, dx = \\frac12$; farklı $k$ için integral $0$.', `$\\langle f, Tf \\rangle = \\pi^2 \\cdot \\frac12 (${ks.map((k, i) => `${k * k} \\cdot ${bs[i] * bs[i]}`).join(' + ')})$`, `$/\\pi^2$: $${fr(num, 2)}$`],
      });
    },
  ],
};

export default [normluUzay, hilbertUzayi, operator, spektral] satisfies Lesson[];
