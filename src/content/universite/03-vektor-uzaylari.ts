// Üniversite · Vektör uzayları
import type { Lesson, Plot, Tone } from '../types';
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

/** a number in parentheses when it is negative */
const p = (x: number) => (x < 0 ? `(${tex(x)})` : tex(x));

/** a vector (a, b, ...) */
const vec = (xs: number[]) => `(${xs.map((x) => tex(x)).join(', ')})`;

/** a matrix in LaTeX, row by row */
const mat = (rows: (number | string)[][]) => `\\begin{pmatrix} ${rows.map((r) => r.map((x) => (typeof x === 'number' ? tex(x) : x)).join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;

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

/** the rank of a small matrix (rows of numbers) by elimination */
function rank(rows: number[][]): number {
  const m = rows.map((r) => [...r]);
  let rk = 0;
  const cols = m[0].length;
  for (let c = 0; c < cols && rk < m.length; c++) {
    let piv = -1;
    for (let i = rk; i < m.length; i++) if (Math.abs(m[i][c]) > 1e-9) piv = piv < 0 ? i : piv;
    if (piv < 0) continue;
    [m[rk], m[piv]] = [m[piv], m[rk]];
    for (let i = 0; i < m.length; i++) {
      if (i === rk) continue;
      const f = m[i][c] / m[rk][c];
      for (let j = c; j < cols; j++) m[i][j] -= f * m[rk][j];
    }
    rk++;
  }
  return rk;
}

const dot = (u: number[], v: number[]) => u.reduce((s, x, i) => s + x * v[i], 0);

// ---------------------------------------------------------------- drawing helpers
type P2 = [number, number];
type PSeg = NonNullable<Plot['segs']>[number];
type PCurve = NonNullable<Plot['curves']>[number];
const TAU = 2 * Math.PI;
const r2d = (x: number) => Math.round(x * 100) / 100;

/** an arrow (vector) in a plot */
const arr = (b: P2, tone: Tone, label?: string, a: P2 = [0, 0], dash = false): PSeg => ({ a, b, tone, arrow: true, ...(label ? { label } : {}), ...(dash ? { dash } : {}) });

/** a plain segment in a plot */
const sg = (a: P2, b: P2, tone: Tone, dash = true, label?: string): PSeg => ({ a, b, tone, dash, ...(label ? { label } : {}) });

/** the image of the unit circle under the matrix [[a, b], [c, d]] (the unit circle itself for the identity) */
const ell = (m: [number, number, number, number], tone: Tone, dash = false, label?: string): PCurve => ({
  p: (t: number): P2 => [m[0] * Math.cos(t) + m[1] * Math.sin(t), m[2] * Math.cos(t) + m[3] * Math.sin(t)],
  t: [0, TAU],
  tone,
  dash,
  ...(label ? { label } : {}),
});

/** the matrix [[a, b], [c, d]] applied to a point */
const ap = (m: [number, number, number, number], x: P2): P2 => [m[0] * x[0] + m[1] * x[1], m[2] * x[0] + m[3] * x[1]];

/** the part of the segment ab inside the window w = [x0, x1, y0, y1] (plot segments are not clipped) */
function clip(a: P2, b: P2, w: [number, number, number, number]): [P2, P2] | null {
  let t0 = 0;
  let t1 = 1;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const sides: [number, number][] = [[-dx, a[0] - w[0]], [dx, w[1] - a[0]], [-dy, a[1] - w[2]], [dy, w[3] - a[1]]];
  for (const [p, q] of sides) {
    if (Math.abs(p) < 1e-12) {
      if (q < 0) return null;
      continue;
    }
    const r = q / p;
    if (p < 0) t0 = Math.max(t0, r);
    else t1 = Math.min(t1, r);
    if (t0 > t1) return null;
  }
  return [[a[0] + t0 * dx, a[1] + t0 * dy], [a[0] + t1 * dx, a[1] + t1 * dy]];
}

/** the lines x = i and y = i (|i| ≤ n) moved by the matrix m and cut to the window w: a bent grid */
function gridOf(m: [number, number, number, number], n: number, w: [number, number, number, number], tone: Tone = 'dim'): PSeg[] {
  const out: PSeg[] = [];
  for (let i = -n; i <= n; i++)
    for (const [a, b] of [[ap(m, [i, -n]), ap(m, [i, n])], [ap(m, [-n, i]), ap(m, [n, i])]] as [P2, P2][]) {
      const c = clip(a, b, w);
      if (c) out.push({ a: c[0], b: c[1], tone, dash: true });
    }
  return out;
}

// ---------------------------------------------------------------- Vektör uzayı ve alt uzay
const vektorUzayi: Lesson = {
  id: 'uni-vektor-uzayi',
  goal: 'Vektör uzayı aksiyomlarını bilir, polinomların ve fonksiyonların da vektör olduğunu görür ve bir kümenin alt uzay olup olmadığını üç koşulla denetleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Okları toplayabilir ve bir sayıyla uzatabilirsin. Polinomları da toplayabilir ve bir sayıyla çarpabilirsin. Ses sinyallerini de.\n\nBu nesneler çok farklı ama aynı iki işlemle aynı kurallara uyuyor. Kuralları bir kez incelersek sonuçlar hepsinde geçerli olur.',
      viz: {
        t: 'plot',
        x: [-0.5, 5],
        y: [-0.5, 3.8],
        equal: true,
        tick: 1,
        segs: [arr([3, 1], 'acc', 'u'), arr([1, 2], 'info', 'v'), sg([3, 1], [4, 3], 'dim'), sg([1, 2], [4, 3], 'dim'), arr([4, 3], 'ok', 'u + v')],
      },
    },
    {
      k: 'explain',
      text: 'Bir $V$ kümesinde iki işlem olsun: **toplama** ($\\mathbf{u} + \\mathbf{v}$) ve bir gerçel sayıyla **skalerle çarpma** ($c\\mathbf{v}$). Sonuçlar yine $V$\'de olmalı.\n\nAşağıdaki sekiz aksiyom sağlanıyorsa $V$\'ye **vektör uzayı**, elemanlarına **vektör** denir.',
      viz: {
        t: 'table',
        head: ['Toplama', 'Skalerle çarpma'],
        rows: [
          ['$\\mathbf{u} + \\mathbf{v} = \\mathbf{v} + \\mathbf{u}$', '$c(\\mathbf{u} + \\mathbf{v}) = c\\mathbf{u} + c\\mathbf{v}$'],
          ['$(\\mathbf{u} + \\mathbf{v}) + \\mathbf{w} = \\mathbf{u} + (\\mathbf{v} + \\mathbf{w})$', '$(c + d)\\mathbf{v} = c\\mathbf{v} + d\\mathbf{v}$'],
          ['$\\mathbf{v} + \\mathbf{0} = \\mathbf{v}$', '$c(d\\mathbf{v}) = (cd)\\mathbf{v}$'],
          ['$\\mathbf{v} + (-\\mathbf{v}) = \\mathbf{0}$', '$1\\mathbf{v} = \\mathbf{v}$'],
        ],
      },
      rule: 'Vektör uzayı: toplama ve skalerle çarpmaya kapalı, sekiz aksiyomu sağlayan küme. $\\mathbf{0}$ sıfır vektörüdür.',
    },
    {
      k: 'example',
      text: '$P_2$: derecesi en çok $2$ olan polinomlar. $P_2$ bir vektör uzayı mıdır?',
      lines: [
        'Topla: $(1 + 2x - x^2) + (3 - x + 4x^2) = 4 + x + 3x^2$. Derece en çok $2$: $P_2$\'de.',
        'Ölçekle: $5(1 + 2x - x^2) = 5 + 10x - 5x^2$: $P_2$\'de.',
        'Sıfır vektörü: sıfır polinomu $0$. Ters: $-p$.',
        'Aksiyomlar katsayılar üzerinde sayı kurallarıdır: hepsi sağlanır.',
        'Sonuç: $P_2$ bir vektör uzayıdır. $a + bx + cx^2$ ile $(a, b, c)$ aynı biçimde davranır.',
      ],
      viz: {
        t: 'table',
        head: ['Polinom', 'Katsayı vektörü'],
        rows: [
          ['$p = 1 + 2x - x^2$', '$(1, 2, -1)$'],
          ['$q = 3 - x + 4x^2$', '$(3, -1, 4)$'],
          ['$p + q = 4 + x + 3x^2$', '$(4, 1, 3)$'],
          ['$5p = 5 + 10x - 5x^2$', '$(5, 10, -5)$'],
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Olağan işlemlerle hangisi bir vektör uzayı **değildir**?',
      options: ['Derecesi en çok $3$ olan polinomlar', '$2 \\times 2$ gerçel matrisler', '$\\{(x, y) : x + y = 1\\}$', '$\\{(x, y) : y = 2x\\}$', '$[0, 1]$ üzerinde sürekli fonksiyonlar'],
      answer: 2,
      why: '$(0, 0)$ bu kümede değil: $0 + 0 \\ne 1$. Sıfır vektörü olmayan küme vektör uzayı olamaz. Ayrıca $(1, 0) + (0, 1) = (1, 1)$ kümenin dışına çıkar.',
    },
    {
      k: 'explain',
      text: '$V$\'nin bir $W$ alt kümesi aynı işlemlerle kendi başına vektör uzayıysa $W$\'ye **alt uzay** denir.\n\nSürgü: $y = \\frac{x}{2} + b$ doğrusu. $\\mathbf{u}$ ve $\\mathbf{v}$ doğrunun üstünde. Toplamları da üstünde mi?',
      rule: 'Alt uzay testi: $\\mathbf{0} \\in W$; $\\mathbf{u}, \\mathbf{v} \\in W \\Rightarrow \\mathbf{u} + \\mathbf{v} \\in W$; $c \\in \\mathbb{R}$, $\\mathbf{v} \\in W \\Rightarrow c\\mathbf{v} \\in W$.',
      viz: {
        t: 'dyn',
        param: { label: 'b', min: -2, max: 2, step: 0.5, value: 1 },
        view: (b) => ({
          t: 'plot',
          x: [-5, 5],
          y: [-5, 5],
          fns: [{ f: (x) => x / 2 + b, label: 'y = x/2 + b', tone: 'fg' }],
          pts: [
            { x: 2, y: 1 + b, label: 'u', tone: 'info' },
            { x: -4, y: -2 + b, label: 'v', tone: 'info' },
            { x: -2, y: -1 + 2 * b, label: 'u + v', tone: b === 0 ? 'ok' : 'err' },
          ],
          segs: [
            { a: [0, 0], b: [2, 1 + b], tone: 'info' },
            { a: [0, 0], b: [-4, -2 + b], tone: 'info' },
          ],
        }),
        caption: (b) => (b === 0 ? '$b = 0$: doğru orijinden geçer. $\\mathbf{u} + \\mathbf{v}$ de doğrunun üstünde: alt uzay.' : `$b = ${tex(b)}$: $\\mathbf{u} + \\mathbf{v}$ doğrudan çıkar ve $\\mathbf{0}$ doğruda değil. Alt uzay değil.`),
      },
    },
    {
      k: 'example',
      text: 'Neden yalnız üç koşul yeter? Sekiz aksiyomun hepsini denetlemek gerekmez mi?',
      lines: [
        'Değişme, birleşme, dağılma özdeşliktir: $V$\'nin her vektörü için doğruysa $W$\'dekiler için de doğrudur.',
        'Geriye "sonuç $W$\'de kalıyor mu?" soruları kalır.',
        'Sıfır vektörü: ilk koşul.',
        'Ters vektör: $-\\mathbf{v} = (-1)\\mathbf{v}$, ölçeklemeye kapalılıktan $W$\'de.',
        'Öyleyse üç koşul yeterlidir.',
      ],
      viz: {
        t: 'dyn',
        param: { label: 'c', min: -2, max: 2, step: 0.25, value: -1 },
        play: true,
        view: (c) => ({
          t: 'plot',
          x: [-4.5, 4.5],
          y: [-2.6, 2.6],
          equal: true,
          tick: 1,
          fns: [{ f: (x) => x / 2, tone: 'dim', dash: true }],
          segs: [arr([2, 1], 'info', 'v'), ...(c === 0 ? [] : [arr([2 * c, c], 'acc', 'cv')])],
          pts: c === 0 ? [{ x: 0, y: 0, label: '0', tone: 'acc' }] : [],
        }),
        caption: (c) => `$c\\mathbf{v} = (${tex(2 * c)}, ${tex(c)})$${c === -1 ? ' $= -\\mathbf{v}$' : c === 0 ? ' $= \\mathbf{0}$' : ''}, yine doğruda.`,
      },
    },
    {
      k: 'input',
      text: '$W = \\{(x, y, z) : x + 2y - z = 0\\}$ bir alt uzaydır. $(1, 2, z)$ vektörü $W$\'de ise $z$ kaçtır?',
      answer: 5,
      hints: ['Vektörü denkleme yaz: $1 + 2 \\cdot 2 - z = 0$'],
      solution: '$1 + 4 - z = 0$, yani $z = 5$. Denetle: $(1, 2, 5)$ ve onun her katı $W$\'dedir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Sıfır vektörünün olması yetmez. $\\{(x, y) : xy = 0\\}$ (iki eksen) $\\mathbf{0}$\'ı içerir ama $(1, 0) + (0, 1) = (1, 1)$ dışarıda kalır.\n\nBirinci bölge $\\{x \\ge 0, \\; y \\ge 0\\}$ toplamaya kapalıdır ama $(-1) \\cdot (1, 1)$ dışarı çıkar. Üç koşulun **hepsi** gerekir.',
      viz: {
        t: 'dyn',
        param: { label: 'Küme', min: 1, max: 2, step: 1, value: 1 },
        view: (k) =>
          k === 1
            ? {
                t: 'plot',
                x: [-2.5, 2.5],
                y: [-2.2, 2.2],
                equal: true,
                tick: 1,
                segs: [sg([-2.5, 0], [2.5, 0], 'acc', false), sg([0, -2.2], [0, 2.2], 'acc', false), arr([1, 0], 'ok'), arr([0, 1], 'ok')],
                pts: [{ x: 1, y: 1, label: '(1, 1)', tone: 'err' }],
              }
            : {
                t: 'plot',
                x: [-2.5, 2.5],
                y: [-2.2, 2.2],
                equal: true,
                tick: 1,
                areas: [{ f: () => 2.2, from: 0, to: 2.5, tone: 'acc' }],
                segs: [arr([1, 1], 'ok', '(1, 1)'), arr([-1, -1], 'err', '−(1, 1)')],
              },
        caption: (k) => (k === 1 ? 'Eksenler: $(1, 0) + (0, 1) = (1, 1)$ dışarıda.' : 'Birinci bölge: $-(1, 1)$ dışarıda.'),
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi $\\mathbb{R}^2$\'nin bir alt uzayıdır?',
      options: ['$\\{(x, y) : y = 3x + 1\\}$', '$\\{(x, y) : x \\ge 0\\}$', '$\\{(x, y) : xy = 0\\}$', '$\\{(x, y) : y = x^2\\}$', '$\\{(x, y) : y = 3x\\}$'],
      answer: 4,
      why: '$y = 3x$ orijinden geçen bir doğru: $\\mathbf{0}$ içerir, toplama ve ölçeklemeye kapalıdır. $y = 3x + 1$ orijini içermez. $y = x^2$\'de $(1, 1)$ var ama $2 \\cdot (1, 1)$ yok.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1888',
      who: 'Giuseppe Peano',
      text: 'Hermann Grassmann 1844\'te vektörlerle hesap yapan bir kitap yazdı, ama dönemin matematikçileri onu pek anlamadı.\n\nPeano 1888\'de Grassmann\'ın fikirlerini aksiyomlarla yazdı. Bugünkü vektör uzayı tanımının ilk açık hâli budur.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Gürültü önleyici kulaklık, dış sesi $\\mathbf{v}$ ile ölçer ve $-\\mathbf{v}$ sinyalini ekler: $\\mathbf{v} + (-\\mathbf{v}) = \\mathbf{0}$.\n- Kuantum mekaniğinde bir sistemin durumları bir vektör uzayının elemanlarıdır; "süperpozisyon" vektör toplamıdır.\n- Bilgisayar grafiğinde renkler ve konumlar vektör olarak işlenir.',
      viz: {
        t: 'plot',
        x: [0, TAU],
        y: [-1.4, 2.4],
        piTicks: true,
        fns: [
          { f: (x) => Math.sin(x), label: 'v: dış ses', tone: 'acc' },
          { f: (x) => -Math.sin(x), label: '−v: kulaklığın sesi', tone: 'info' },
          { f: () => 0, label: 'v + (−v) = 0', tone: 'ok' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Vektör uzayı: toplama ve skalerle çarpma, sekiz aksiyom.\n- $\\mathbb{R}^n$, polinomlar, matrisler, fonksiyonlar: hepsi vektör uzayı.\n- Alt uzay testi: $\\mathbf{0}$, toplamaya kapalılık, ölçeklemeye kapalılık.\n\nKarıştırma: "orijinden geçen doğru" alt uzaydır; orijinden geçmeyen doğru değildir.',
      viz: {
        t: 'plot',
        x: [-4, 4],
        y: [-2.5, 3.5],
        equal: true,
        tick: 1,
        fns: [
          { f: (x) => x / 2, label: 'y = x/2: alt uzay', tone: 'ok' },
          { f: (x) => x / 2 + 1, label: 'y = x/2 + 1: değil', tone: 'err', dash: true },
        ],
        pts: [{ x: 0, y: 0, label: '0', tone: 'ok' }],
      },
    },
  ],
  gens: [
    // complete a vector so that it lies in a subspace
    (r, lv) => {
      if (lv === 3) {
        const k = r.nz(-3, 3);
        const b = r.int(-5, 5);
        const c = -k * k - b * k;
        return numQ({
          text: `$W = \\{p \\in P_2 : p(${k}) = 0\\}$ bir alt uzaydır. $p(x) = x^2 ${b === 0 ? '' : `${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x`} + c$ polinomu $W$\'de ise $c$ kaçtır?`,
          ans: c,
          wrong: [k * k + b * k, -k * k + b * k, -c + 1, -k - b],
          positive: false,
          sol: [`$p(${k}) = ${p(k)}^2 ${b === 0 ? '' : `+ ${p(b)} \\cdot ${p(k)}`} + c = 0$`, `$${k * k + b * k} + c = 0$`, `$c = ${c}$`],
        });
      }
      const a = r.nz(-4, 4);
      const askZ = lv === 1 ? true : r.bool();
      // the coefficient of the unknown: ±1 on level 1, else 2 or 3 when the numbers allow it
      let b = r.nz(-4, 4);
      let cz = lv === 1 ? r.pick([1, -1]) : r.pick([2, 3, -2, -3]);
      let x = 0;
      let y = 0;
      let z = 0;
      let ok = false;
      for (let g = 0; g < 200 && !ok; g++) {
        x = r.int(-6, 6);
        if (askZ) {
          y = r.int(-6, 6);
          const rest = -(a * x + b * y);
          if (rest % cz === 0) [z, ok] = [rest / cz, true];
        } else {
          z = r.int(-6, 6);
          const rest = -(a * x + cz * z);
          if (rest % b === 0) [y, ok] = [rest / b, true];
        }
      }
      if (!ok) {
        if (askZ) {
          cz = 1;
          z = -(a * x + b * y);
        } else {
          b = 1;
          y = -(a * x + cz * z);
        }
      }
      const known = askZ ? `(${x}, ${y}, z)` : `(${x}, y, ${z})`;
      return numQ({
        text: `$W = \\{(x, y, z) : ${sum([[a, 'x'], [b, 'y'], [cz, 'z']])} = 0\\}$ bir alt uzaydır. $${known}$ vektörü $W$\'de ise ${askZ ? '$z$' : '$y$'} kaçtır?`,
        ans: askZ ? z : y,
        wrong: askZ ? [-z, z + 1, a * x + b * y, z - 1] : [-y, y + 1, y - 1, -cz * z - a * x],
        positive: false,
        sol: [`Denkleme yaz: $${sum([[a, ''], [0, '']])} \\cdot ${p(x)} + ${p(b)} \\cdot ${askZ ? p(y) : 'y'} + ${p(cz)} \\cdot ${askZ ? 'z' : p(z)} = 0$`, askZ ? `$${a * x + b * y} ${cz < 0 ? '-' : '+'} ${Math.abs(cz) === 1 ? '' : Math.abs(cz)}z = 0$` : `$${a * x + cz * z} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = 0$`, `${askZ ? '$z$' : '$y$'} $= ${askZ ? z : y}$`],
      });
    },
    // which set is (or is not) a subspace
    (r, lv) => {
      const m = r.nz(-4, 4);
      const c = r.nz(-5, 5);
      const k = r.nz(-3, 3);
      const sub = [
        `$\\{(x, y) : y = ${m === 1 ? '' : m === -1 ? '-' : m}x\\}$`,
        `$\\{(x, y, z) : z = ${sum([[m, 'x'], [k, 'y']])}\\}$`,
        `$\\{(x, y, z) : x = ${k === 1 ? '' : k === -1 ? '-' : k}y, \\; z = 0\\}$`,
        '$\\{p \\in P_2 : p(0) = 0\\}$',
        `$\\{p \\in P_2 : p(${k}) = 0\\}$`,
        '$\\{A \\in M_{2 \\times 2} : A$ köşegen$\\}$',
      ];
      const non = [
        `$\\{(x, y) : y = ${sum([[m, 'x'], [c, '']])}\\}$`,
        '$\\{(x, y) : x \\ge 0\\}$',
        '$\\{(x, y) : xy = 0\\}$',
        '$\\{(x, y) : y = x^2\\}$',
        `$\\{(x, y, z) : x + y + z = ${c}\\}$`,
        `$\\{p \\in P_2 : p(0) = ${c}\\}$`,
        '$\\{(x, y) : x, y \\in \\mathbb{Z}\\}$',
      ];
      const negative = lv === 3;
      const right = negative ? r.pick(non.slice(lv === 3 ? 4 : 0)) : r.pick(lv === 1 ? sub.slice(0, 2) : sub);
      const wrong = negative ? r.shuffle(sub).slice(0, 4) : r.shuffle(lv === 1 ? non.slice(0, 4) : non).slice(0, 4);
      return mcq({
        text: negative ? 'Olağan işlemlerle hangisi bir alt uzay **değildir**?' : 'Olağan işlemlerle hangisi bir alt uzaydır?',
        right,
        wrong,
        sol: ['Üç koşula bak: $\\mathbf{0}$ kümede mi, toplam kümede kalıyor mu, katlar kümede kalıyor mu?', 'Doğrusal ve sabit terimi olmayan ($= 0$) koşullar alt uzay verir.', 'Sabit terim, kare, mutlak değer, eşitsizlik ya da tam sayı koşulu bir kapalılığı bozar.', `Yanıt: ${right}`],
      });
    },
    // a linear combination in R^3, P_2 or M_2
    (r, lv) => {
      const al = r.nz(-4, 4);
      const be = r.nz(-4, 4);
      const u = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)];
      const v = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)];
      const i = r.int(0, 2);
      const ans = al * u[i] + be * v[i];
      const comb = `${al === 1 ? '' : al === -1 ? '-' : al}\\mathbf{u} ${be < 0 ? '-' : '+'} ${Math.abs(be) === 1 ? '' : Math.abs(be)}\\mathbf{v}`;
      if (lv === 1)
        return numQ({
          text: `$\\mathbf{u} = ${vec(u)}$, $\\mathbf{v} = ${vec(v)}$. $${comb}$ vektörünün ${i + 1}. bileşeni kaçtır?`,
          ans,
          wrong: [al * u[i] - be * v[i], u[i] + v[i], al * u[i] + v[i], -ans],
          positive: false,
          sol: [`${i + 1}. bileşen: $${al} \\cdot ${p(u[i])} + ${p(be)} \\cdot ${p(v[i])}$`, `$= ${ans}$`],
        });
      if (lv === 2) {
        const name = ['sabit terimi', '$x$\'in katsayısı', '$x^2$\'nin katsayısı'][i];
        const P = (w: number[]) => sum([[w[0], ''], [w[1], 'x'], [w[2], 'x^{2}']]);
        return numQ({
          text: `$p = ${P(u)}$, $q = ${P(v)}$. $${comb.replace('\\mathbf{u}', 'p').replace('\\mathbf{v}', 'q')}$ polinomunun ${name} kaçtır?`,
          ans,
          wrong: [al * u[i] - be * v[i], u[i] + v[i], al * u[i] + v[i], -ans],
          positive: false,
          sol: ['Polinomlar katsayı katsayı toplanır ve ölçeklenir.', `$${al} \\cdot ${p(u[i])} + ${p(be)} \\cdot ${p(v[i])} = ${ans}$`],
        });
      }
      const A = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)];
      const B = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)];
      const j = r.int(0, 3);
      const ansM = al * A[j] + be * B[j];
      const pos = ['sol üst', 'sağ üst', 'sol alt', 'sağ alt'][j];
      return numQ({
        text: `$A = ${mat([[A[0], A[1]], [A[2], A[3]]])}$, $B = ${mat([[B[0], B[1]], [B[2], B[3]]])}$. $${comb.replace('\\mathbf{u}', 'A').replace('\\mathbf{v}', 'B')}$ matrisinin ${pos} elemanı kaçtır?`,
        ans: ansM,
        wrong: [al * A[j] - be * B[j], A[j] + B[j], al * A[j] + B[j], -ansM],
        positive: false,
        sol: ['Matrisler eleman eleman toplanır ve ölçeklenir.', `$${al} \\cdot ${p(A[j])} + ${p(be)} \\cdot ${p(B[j])} = ${ansM}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Doğrusal bağımsızlık, taban, boyut
const bagimsizlik = ['Bağımsız ve $\\mathbb{R}^3$\'ü gerer (taban)', 'Bağımsız ama $\\mathbb{R}^3$\'ü germez', 'Bağımlı ama $\\mathbb{R}^3$\'ü gerer', 'Bağımlı ve $\\mathbb{R}^3$\'ü germez', 'Taban ama bağımlı'];

const tabanBoyut: Lesson = {
  id: 'uni-taban-boyut',
  goal: 'Vektörlerin doğrusal bağımsızlığını denetleyebilir, bir uzayın tabanını ve boyutunu bulabilir ve boyutun neden iyi tanımlı olduğunu açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Ekrandaki her renk kırmızı, yeşil ve mavi ışığın karışımıdır. Üç temel renk yeter; biri eksik olursa bazı renkler elde edilemez. Dördüncü bir renk eklemek de gereksizdir.\n\nBir vektör uzayı için de aynı soru: en az kaç "temel yön" her vektörü üretir?',
      viz: {
        t: 'plot',
        x: [-0.5, 4.5],
        y: [-0.5, 3],
        equal: true,
        tick: 1,
        segs: [arr([3, 0], 'acc', '3e₁'), arr([3, 2], 'info', '2e₂', [3, 0]), arr([3, 2], 'ok', 'w')],
      },
    },
    {
      k: 'explain',
      text: '$c_1\\mathbf{v}_1 + \\dots + c_k\\mathbf{v}_k$ biçimindeki vektöre **doğrusal birleşim** denir. Bütün doğrusal birleşimlerin kümesine **germe** (span) denir: $\\operatorname{span}\\{\\mathbf{v}_1, \\dots, \\mathbf{v}_k\\}$.\n\nGerme her zaman bir alt uzaydır.',
      rule: '$\\operatorname{span}\\{\\mathbf{v}_1, \\dots, \\mathbf{v}_k\\} = \\{c_1\\mathbf{v}_1 + \\dots + c_k\\mathbf{v}_k : c_i \\in \\mathbb{R}\\}$',
      viz: {
        t: 'dyn',
        param: { label: 'c₁', min: -2, max: 2, step: 0.25, value: 1 },
        play: true,
        view: (c) => {
          const w: [number, number, number, number] = [-4.5, 4.5, -3, 3];
          const line = clip([2 * c + 3, c - 3], [2 * c - 3, c + 3], w);
          return {
            t: 'plot',
            x: [-4.5, 4.5],
            y: [-3, 3],
            equal: true,
            tick: 1,
            segs: [...(line ? [sg(line[0], line[1], 'ok')] : []), arr([2, 1], 'acc', 'v₁'), arr([-1, 1], 'info', 'v₂')],
            pts: [{ x: 2 * c, y: c, label: 'c₁v₁', tone: 'acc' }],
          };
        },
        caption: (c) => `$c_1 = ${tex(c)}$: $c_2$ değişince $${tex(c)}\\mathbf{v}_1 + c_2\\mathbf{v}_2$ yeşil doğruyu çizer. Doğrular düzlemi doldurur.`,
      },
    },
    {
      k: 'explain',
      text: '$c_1\\mathbf{v}_1 + \\dots + c_k\\mathbf{v}_k = \\mathbf{0}$ eşitliği yalnız $c_1 = \\dots = c_k = 0$ ile sağlanıyorsa vektörler **doğrusal bağımsız**dır. Değilse **bağımlı**dır: biri ötekilerin birleşimidir.\n\nSürgü: $\\mathbf{v}_2$\'yi döndür. $\\mathbf{v}_1$ ile aynı doğruya düşünce bağımlı olur.',
      rule: 'Bağımsız: $\\sum c_i\\mathbf{v}_i = \\mathbf{0} \\Rightarrow$ bütün $c_i = 0$. $\\mathbb{R}^n$\'de $n$ vektör, $\\det \\ne 0$ ise bağımsızdır.',
      viz: {
        t: 'dyn',
        param: { label: 'v₂ açısı', min: 0, max: 180, step: 15, value: 90, unit: '°' },
        view: (d) => {
          const t = (d * Math.PI) / 180;
          return {
            t: 'geo',
            pts: { O: [0, 0], A: [2.5 * Math.cos(Math.PI / 6), 1.25], B: [2 * Math.cos(t), 2 * Math.sin(t)] },
            segs: [
              { s: 'OA', arrow: true, tone: 'acc', label: 'v₁' },
              { s: 'OB', arrow: true, tone: 'info', label: 'v₂' },
            ],
            hide: ['O', 'A', 'B'],
            axes: true,
          };
        },
        caption: (d) => {
          const t = (d * Math.PI) / 180;
          // v₁ = 2.5(cos 30°, sin 30°), v₂ = 2(cos t, sin t): det = 5 sin(t − 30°)
          const det = Math.round(5 * Math.sin(t - Math.PI / 6) * 100) / 100 || 0;
          return `$\\det(\\mathbf{v}_1, \\mathbf{v}_2) = ${tex(det)}$: ${det === 0 ? 'aynı doğrultu, bağımlı.' : 'bağımsız; ikisi birlikte düzlemi gerer.'}`;
        },
      },
    },
    {
      k: 'quiz',
      text: 'Hangi küme doğrusal bağımsızdır?',
      options: ['$\\{(1, 2), (2, 4)\\}$', '$\\{(1, 0), (0, 1), (1, 1)\\}$', '$\\{(0, 0), (1, 3)\\}$', '$\\{(1, 2), (2, 1)\\}$', '$\\{(3, -6), (-1, 2)\\}$'],
      answer: 3,
      why: '$\\det = 1 \\cdot 1 - 2 \\cdot 2 = -3 \\ne 0$. $(2, 4) = 2(1, 2)$; düzlemde üç vektör hep bağımlıdır; sıfır vektörünü içeren küme bağımlıdır; $(3, -6) = -3(-1, 2)$.',
    },
    {
      k: 'example',
      text: '$\\mathbf{v}_1 = (1, 0, 1)$, $\\mathbf{v}_2 = (0, 1, 1)$, $\\mathbf{v}_3 = (1, 1, 2)$ bağımsız mı?',
      lines: [
        `Determinant: $\\det ${mat([[1, 0, 1], [0, 1, 1], [1, 1, 2]])}$`,
        'İlk satıra göre aç: $1 \\cdot (2 - 1) - 0 + 1 \\cdot (0 - 1) = 0$',
        'Determinant $0$: bağımlı.',
        'Bağıntıyı bul: $\\mathbf{v}_1 + \\mathbf{v}_2 = (1, 1, 2) = \\mathbf{v}_3$',
        'Yani $\\mathbf{v}_1 + \\mathbf{v}_2 - \\mathbf{v}_3 = \\mathbf{0}$: katsayılar sıfır değil.',
      ],
      viz: {
        t: 'table',
        head: ['', '$x$', '$y$', '$z$'],
        rows: [
          ['$\\mathbf{v}_1$', '$1$', '$0$', '$1$'],
          ['$\\mathbf{v}_2$', '$0$', '$1$', '$1$'],
          ['$\\mathbf{v}_1 + \\mathbf{v}_2$', '$1$', '$1$', '$2$'],
          ['$\\mathbf{v}_3$', '$1$', '$1$', '$2$'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Hem bağımsız hem de $V$\'yi geren kümeye **taban** denir. Tabandaki vektör sayısına $V$\'nin **boyutu** denir: $\\dim V$.\n\n- $\\mathbb{R}^n$: $\\mathbf{e}_1, \\dots, \\mathbf{e}_n$, boyut $n$.\n- $P_n$: $1, x, \\dots, x^n$, boyut $n + 1$.\n- $2 \\times 2$ matrisler: boyut $4$.',
      rule: 'Taban: bağımsız ve geren küme. Boyut: tabandaki vektör sayısı. $\\dim \\mathbb{R}^n = n$, $\\dim P_n = n + 1$.',
      viz: {
        t: 'dyn',
        param: { label: 'Taban', min: 1, max: 2, step: 1, value: 1 },
        view: (k) => ({
          t: 'plot',
          x: [-0.5, 6.5],
          y: [-0.5, 6],
          equal: true,
          tick: 1,
          segs:
            k === 1
              ? [arr([4, 0], 'acc', '4e₁'), arr([4, 5], 'info', '5e₂', [4, 0])]
              : [...gridOf([2, 1, 1, 2], 4, [-0.5, 6.5, -0.5, 6]), arr([2, 1], 'acc', 'b₁'), arr([4, 5], 'info', '2b₂', [2, 1])],
          pts: [{ x: 4, y: 5, label: 'P', tone: 'ok' }],
        }),
        caption: (k) =>
          k === 1
            ? 'Standart taban: $P = 4\\mathbf{e}_1 + 5\\mathbf{e}_2$, koordinatlar $(4, 5)$.'
            : '$\\mathbf{b}_1 = (2, 1)$, $\\mathbf{b}_2 = (1, 2)$: $P = 1\\mathbf{b}_1 + 2\\mathbf{b}_2$, koordinatlar $(1, 2)$.',
      },
    },
    {
      k: 'example',
      text: 'Boyut iyi tanımlı mı: iki taban farklı sayıda vektör içerebilir mi? İspat fikri (değiş-tokuş lemması):',
      lines: [
        'İddia: $\\mathbf{w}_1, \\dots, \\mathbf{w}_m$ uzayı geriyorsa, bağımsız her küme en çok $m$ vektör içerir.',
        '$\\mathbf{u}_1$ bağımsız kümeden olsun. $\\mathbf{u}_1$, $\\mathbf{w}$\'lerin birleşimidir; katsayısı sıfır olmayan bir $\\mathbf{w}_j$ vardır.',
        'O $\\mathbf{w}_j$\'yi $\\mathbf{u}_1$ ile değiştir: yeni $m$ elemanlı küme de uzayı gerer.',
        'Aynı işi $\\mathbf{u}_2, \\mathbf{u}_3, \\dots$ için tekrarla. Bağımsızlık her adımda bir $\\mathbf{w}$ bulunmasını sağlar.',
        '$\\mathbf{u}$ sayısı $m$\'yi aşsaydı $\\mathbf{w}$\'ler biterdi ve bir $\\mathbf{u}$ ötekilerin birleşimi olurdu: çelişki.',
        'İki tabana iki yönde uygula: eleman sayıları eşittir.',
      ],
    },
    {
      k: 'input',
      text: '$W = \\{(x, y, z, w) \\in \\mathbb{R}^4 : x + y + z + w = 0\\}$ alt uzayının boyutu kaçtır?',
      answer: 3,
      hints: ['Bir denklem bir değişkeni ötekilere bağlar: $w = -x - y - z$.', '$x, y, z$ serbest. Her birine $1$, ötekilere $0$ ver: kaç vektör çıkar?'],
      solution: '$(1, 0, 0, -1)$, $(0, 1, 0, -1)$, $(0, 0, 1, -1)$ bağımsız ve $W$\'yi gerer. Boyut $3 = 4 - 1$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\mathbb{R}^n$\'de $n$\'den çok vektör her zaman bağımlıdır. $n$\'den az vektör $\\mathbb{R}^n$\'yi geremez.\n\nVektörler birbirinin katı değil diye bağımsız sayılmaz: $(1, 0, 1)$, $(0, 1, 1)$, $(1, 1, 2)$ ikişer ikişer katı değil ama üçü bağımlı.',
      viz: {
        t: 'plot',
        x: [-0.6, 2.4],
        y: [-0.4, 1.6],
        equal: true,
        tick: 1,
        segs: [arr([1, 0], 'acc', '(1, 0)'), arr([0, 1], 'info', '(0, 1)'), sg([1, 0], [1, 1], 'dim'), sg([0, 1], [1, 1], 'dim'), arr([1, 1], 'err', '(1, 1)')],
      },
    },
    {
      k: 'quiz',
      text: '$2 \\times 2$ **simetrik** matrislerin ($A^T = A$) uzayının boyutu kaçtır?',
      options: ['$4$', '$2$', '$3$', '$6$', '$1$'],
      answer: 2,
      why: `Simetrik matris $${mat([['a', 'b'], ['b', 'c']])}$: üç serbest sayı $a, b, c$. Taban: üç matris. $4$, simetri koşulunu unutmaktır; $2$ yalnız köşegeni saymaktır.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1844',
      who: 'Hermann Grassmann',
      text: 'Grassmann bir lise öğretmeniydi. 1844\'teki kitabında doğrusal bağımsızlık ve boyut kavramlarını, üçten çok boyut için de ele aldı.\n\nKitap o kadar alışılmadık bir dille yazılmıştı ki neredeyse hiç okunmadı. Fikirleri onlarca yıl sonra değer kazandı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- RGB renk uzayı üç boyutludur: her renk üç sayıyla tutulur.\n- JPEG, görüntü bloklarını kosinüs dalgalarından oluşan bir tabanda yazar; küçük katsayıları atar.\n- Robot kolunun serbestlik derecesi, hareketlerinin oluşturduğu uzayın boyutudur.',
      viz: {
        t: 'plot',
        x: [0, 1],
        y: [-1.3, 2.2],
        tick: 0.5,
        fns: [
          { f: () => 1, label: 'cos 0', tone: 'acc' },
          { f: (x) => Math.cos(Math.PI * x), label: 'cos πx', tone: 'info' },
          { f: (x) => Math.cos(2 * Math.PI * x), label: 'cos 2πx', tone: 'ok' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Bağımsız: $\\sum c_i\\mathbf{v}_i = \\mathbf{0}$ yalnız sıfır katsayılarla.\n- Taban: bağımsız + geren. Boyut: tabandaki vektör sayısı, her tabanda aynı.\n- $\\mathbb{R}^n$\'de $n$ vektör: $\\det \\ne 0 \\iff$ taban.\n\nKarıştırma: "ikişer ikişer katı değil" ile "bağımsız" aynı şey değildir.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [2, 1], B: [1, 2], C: [3, 3] },
        polys: [{ p: 'OACB', fill: 'acc' }],
        segs: [
          { s: 'OA', arrow: true, tone: 'acc', label: 'v₁' },
          { s: 'OB', arrow: true, tone: 'info', label: 'v₂' },
        ],
        texts: [{ at: [1.5, 1.5], s: '|det| = 3' }],
        hide: ['O', 'A', 'B', 'C'],
        axes: true,
        note: 'det ≠ 0: paralelkenar yassılaşmaz, v₁ ve v₂ bir taban.',
      },
    },
  ],
  gens: [
    // the value of k that makes the vectors dependent
    (r, lv) => {
      if (lv === 1) {
        const a = r.nz(-4, 4);
        const t = r.nz(-3, 3);
        const d = r.nz(-5, 5);
        // (a, k) and (t a, t k) with t k = d: choose d multiple of t
        const D = d * t;
        const k = D / t;
        return numQ({
          text: `$(${a}, k)$ ve $(${a * t}, ${D})$ vektörleri doğrusal bağımlıysa $k$ kaçtır?`,
          ans: k,
          wrong: [D * t, -k, D, a * D],
          positive: false,
          sol: [`Bağımlı: determinant $0$. $${a} \\cdot ${p(D)} - k \\cdot ${p(a * t)} = 0$`, `$k = \\frac{${a * D}}{${a * t}} = ${k}$`, `Gerçekten $(${a * t}, ${D}) = ${t} \\cdot (${a}, ${k})$`],
        });
      }
      const v1 = [r.int(-3, 3), r.int(-3, 3), r.nz(-3, 3)];
      const v2 = [r.nz(-3, 3), r.int(-3, 3), r.int(-3, 3)];
      const al = r.nz(-3, 3);
      const be = r.nz(-3, 3);
      const v3 = v1.map((x, i) => al * x + be * v2[i]);
      const i = lv === 2 ? 2 : r.int(0, 2);
      const shown = v3.map((x, j) => (j === i ? 'k' : String(x)));
      return numQ({
        text: `$${vec(v1)}$, $${vec(v2)}$ ve $(${shown.join(', ')})$ vektörleri doğrusal bağımlı (ve ilk ikisi bağımsız) ise $k$ kaçtır?`,
        ans: v3[i],
        wrong: [-v3[i], v1[i] + v2[i], al * v1[i] - be * v2[i], v3[i] + 1],
        positive: false,
        sol: [`Bağımlıysa üçüncü vektör ilk ikisinin birleşimidir: $a\\mathbf{v}_1 + b\\mathbf{v}_2$`, `Bilinen iki bileşenden $a = ${al}$, $b = ${be}$ bulunur.`, `$k = ${al} \\cdot ${p(v1[i])} + ${p(be)} \\cdot ${p(v2[i])} = ${v3[i]}$`],
      });
    },
    // the dimension of a space
    (r, lv) => {
      const n = r.int(2, 6);
      const m = r.int(2, 4);
      const kinds = lv === 1 ? [0, 1, 2] : lv === 2 ? [2, 3, 4] : [3, 4, 5];
      const kind = r.pick(kinds);
      const items: [string, number, number[], string][] = [
        [`$\\mathbb{R}^{${n + 1}}$`, n + 1, [n, n + 2, 1], `Standart taban $\\mathbf{e}_1, \\dots, \\mathbf{e}_{${n + 1}}$.`],
        [`$P_{${n}}$ (derecesi en çok $${n}$ olan polinomlar)`, n + 1, [n, n + 2, 2 * n], `Taban $1, x, \\dots, x^{${n}}$: $${n + 1}$ eleman.`],
        [`$${m} \\times ${n}$ gerçel matrisler`, m * n, [m + n, m, n], `Her konuma $1$, ötekilere $0$ koyan matrisler: $${m * n}$ tane.`],
        [`$\\{\\mathbf{x} \\in \\mathbb{R}^{${n + 2}} : x_1 + x_2 + \\dots + x_{${n + 2}} = 0\\}$`, n + 1, [n + 2, n, 1], `Bir denklem bir serbestliği yok eder: $${n + 2} - 1$.`],
        [`$\\{p \\in P_{${n}} : p(1) = 0\\}$`, n, [n + 1, n - 1, 1], `$P_{${n}}$ boyutu $${n + 1}$; bir doğrusal koşul boyutu $1$ azaltır.`],
        [`$${n} \\times ${n}$ simetrik matrisler`, (n * (n + 1)) / 2, [n * n, n, (n * (n - 1)) / 2], `Köşegen ve üstü serbest: $${n} + ${(n * (n - 1)) / 2}$.`],
      ];
      const [what, ans, wrong, why] = items[kind];
      return numQ({
        text: `${what} uzayının boyutu kaçtır?`,
        ans,
        wrong: [...wrong, ans + 1],
        sol: [why, `Boyut: $${ans}$`],
      });
    },
    // independent? spanning?
    (r, lv) => {
      const k = lv === 1 ? 3 : r.pick([2, 3, 4]);
      const rows: number[][] = [];
      const wantRank = r.int(Math.max(1, k - 2), Math.min(k, 3));
      const basis = [0, 1, 2].map(() => [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)]);
      // make the basis independent
      for (let g = 0; g < 50 && rank(basis) < 3; g++) basis[g % 3] = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)];
      for (let i = 0; i < k; i++) {
        if (i < wantRank) rows.push(basis[i]);
        else {
          const a = r.int(-2, 2) || 1;
          const b = r.int(-2, 2);
          rows.push(basis[0].map((x, j) => a * x + b * (wantRank > 1 ? basis[1][j] : 0)));
        }
      }
      const order = r.shuffle(rows);
      const rk = rank(order);
      const indep = rk === k;
      const spans = rk === 3;
      const kind = indep ? (spans ? 0 : 1) : spans ? 2 : 3;
      return mcq({
        text: `$\\{${order.map((v) => vec(v)).join(', ')}\\}$ kümesi için hangisi doğrudur?`,
        right: bagimsizlik[kind],
        wrong: bagimsizlik.filter((_, i) => i !== kind),
        sol: [`Vektörleri satır olarak yaz ve satır indirgemesi yap: rank $= ${rk}$.`, `Bağımsız $\\iff$ rank $=$ vektör sayısı ($${k}$): ${indep ? 'evet' : 'hayır'}.`, `$\\mathbb{R}^3$\'ü gerer $\\iff$ rank $= 3$: ${spans ? 'evet' : 'hayır'}.`, `Yanıt: ${bagimsizlik[kind]}`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Lineer dönüşüm, çekirdek, görüntü
const lineerDonusum: Lesson = {
  id: 'uni-lineer-donusum',
  goal: 'Bir dönüşümün lineer olup olmadığını denetleyebilir, matrisini yazabilir, çekirdek ve görüntüsünü bulup boyut teoremini kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir fotoğrafı döndürürsün, büyütürsün ya da aynalarsın. Her nokta yeni bir yere gider. Ama doğrular doğru kalır, orijin yerinde kalır, eşit aralıklı noktalar eşit aralıklı kalır.\n\nBu düzeni koruyan dönüşümler lineer cebirin asıl konusudur.',
      viz: {
        t: 'dyn',
        param: { label: 'Dönme', min: 0, max: 90, step: 5, value: 30, unit: '°' },
        play: true,
        view: (d) => {
          const t = (d * Math.PI) / 180;
          const R: [number, number, number, number] = [Math.cos(t), -Math.sin(t), Math.sin(t), Math.cos(t)];
          const sq = ([[0, 0], [1, 0], [1, 1], [0, 1]] as P2[]).map((q) => ap(R, q));
          return {
            t: 'plot',
            x: [-2.6, 2.6],
            y: [-2.2, 2.2],
            equal: true,
            tick: 1,
            segs: [...gridOf(R, 3, [-2.6, 2.6, -2.2, 2.2]), sg(sq[1], sq[2], 'acc', false), sg(sq[2], sq[3], 'acc', false), arr(sq[1], 'acc', 'T(e₁)'), arr(sq[3], 'info', 'T(e₂)')],
          };
        },
        caption: (d) => `$${d}^\\circ$ dönme: ızgaranın doğruları doğru, aralıkları eşit kalır; orijin yerinde.`,
      },
    },
    {
      k: 'explain',
      text: '$T: V \\to W$ dönüşümü, her $\\mathbf{u}, \\mathbf{v}$ ve her $c$ sayısı için\n\n$$T(\\mathbf{u} + \\mathbf{v}) = T(\\mathbf{u}) + T(\\mathbf{v}), \\quad T(c\\mathbf{v}) = cT(\\mathbf{v})$$\n\nsağlıyorsa **lineer**dir. Sonuç: $T(\\mathbf{0}) = \\mathbf{0}$, çünkü $T(0 \\cdot \\mathbf{v}) = 0 \\cdot T(\\mathbf{v})$.\n\nTahtada $T(x, y) = (2x, x + y)$; kesik oklar $\\mathbf{u} = (2, 0)$, $\\mathbf{v} = (1, 2)$.',
      rule: 'Lineer dönüşüm: toplamı korur ve skalerle çarpmayı korur. Her lineer dönüşüm $T(\\mathbf{0}) = \\mathbf{0}$ sağlar.',
      viz: {
        t: 'plot',
        x: [-0.5, 6.5],
        y: [-0.5, 5.5],
        equal: true,
        tick: 1,
        segs: [
          arr([2, 0], 'dim', undefined, [0, 0], true),
          arr([1, 2], 'dim', undefined, [0, 0], true),
          arr([4, 2], 'acc', 'T(u)'),
          arr([2, 3], 'info', 'T(v)'),
          sg([4, 2], [6, 5], 'dim'),
          sg([2, 3], [6, 5], 'dim'),
          arr([6, 5], 'ok', 'T(u + v)'),
        ],
      },
    },
    {
      k: 'explain',
      text: '$\\mathbb{R}^n \\to \\mathbb{R}^m$ her lineer dönüşüm bir matrisle çarpmadır. Matrisin $i$. sütunu $T(\\mathbf{e}_i)$\'dir: $\\mathbf{v} = \\sum v_i\\mathbf{e}_i$ ise $T(\\mathbf{v}) = \\sum v_iT(\\mathbf{e}_i)$.\n\nSürgü: kesme dönüşümü $\\begin{pmatrix} 1 & k \\\\ 0 & 1 \\end{pmatrix}$ birim kareyi bir paralelkenara götürür.',
      rule: 'Lineer $T: \\mathbb{R}^n \\to \\mathbb{R}^m$ için $T(\\mathbf{v}) = A\\mathbf{v}$; $A$\'nın sütunları $T(\\mathbf{e}_1), \\dots, T(\\mathbf{e}_n)$.',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: -2, max: 2, step: 0.5, value: 1 },
        view: (k) => ({
          t: 'geo',
          pts: { O: [0, 0], A: [1, 0], B: [1, 1], C: [0, 1], P: [1, 0], Q: [1 + k, 1], R: [k, 1] },
          polys: [{ p: 'OABC', dash: true }, { p: 'OPQR', fill: 'acc' }],
          segs: [{ s: 'OR', arrow: true, tone: 'info', label: 'T(e₂)' }],
          hide: ['O', 'A', 'B', 'C', 'P', 'Q', 'R'],
          axes: true,
        }),
        caption: (k) => `$T(\\mathbf{e}_1) = (1, 0)$, $T(\\mathbf{e}_2) = (${tex(k)}, 1)$. Alan değişmez: $\\det = 1$.`,
      },
    },
    {
      k: 'quiz',
      text: 'Hangi dönüşüm lineerdir?',
      options: ['$T(x, y) = (x + 1, y)$', '$T(x, y) = (x^2, y)$', '$T(x, y) = (xy, x)$', '$T(x, y) = (|x|, y)$', '$T(x, y) = (x + y, 2x)$'],
      answer: 4,
      why: '$(x + y, 2x)$ bir matrisle çarpımdır. $(x + 1, y)$ için $T(0, 0) = (1, 0) \\ne \\mathbf{0}$: öteleme lineer değildir. Kare, çarpım ve mutlak değer toplamı korumaz.',
    },
    {
      k: 'explain',
      text: '**Çekirdek**: $\\ker T = \\{\\mathbf{v} : T(\\mathbf{v}) = \\mathbf{0}\\}$, sıfıra giden vektörler. **Görüntü**: $\\operatorname{im} T = \\{T(\\mathbf{v})\\}$, ulaşılan vektörler. İkisi de alt uzaydır.\n\n$T$ birebir $\\iff$ $\\ker T = \\{\\mathbf{0}\\}$. Neden: $T(\\mathbf{u}) = T(\\mathbf{v}) \\iff T(\\mathbf{u} - \\mathbf{v}) = \\mathbf{0}$.\n\nTahtada $T$, $(1, 2)$ doğrusuna dik izdüşüm.',
      rule: '$\\ker T = \\{\\mathbf{v} : T(\\mathbf{v}) = \\mathbf{0}\\}$ ve $\\operatorname{im} T = \\{T(\\mathbf{v})\\}$. $T$ birebir $\\iff \\ker T = \\{\\mathbf{0}\\}$.',
      viz: {
        t: 'dyn',
        param: { label: 's', min: -1.5, max: 1.5, step: 0.25, value: 1 },
        play: true,
        view: (t) => ({
          t: 'plot',
          x: [-3, 4.5],
          y: [-1.6, 4],
          equal: true,
          tick: 1,
          fns: [
            { f: (x) => 2 * x, label: 'im T', tone: 'acc' },
            { f: (x) => -x / 2, label: 'ker T', tone: 'info' },
          ],
          segs: [...(t === 0 ? [] : [sg([1 + 2 * t, 2 - t], [1, 2], 'dim'), arr([1 + 2 * t, 2 - t], 'vio', 'v')]), arr([1, 2], 'ok', 'T(v)')],
        }),
        caption: (t) => `$\\mathbf{v} = (${tex(1 + 2 * t)}, ${tex(2 - t)})$ ama $T(\\mathbf{v}) = (1, 2)$ hep aynı: $\\mathbf{v} - T(\\mathbf{v})$ çekirdekte.`,
      },
    },
    {
      k: 'explain',
      text: '**Boyut teoremi** (rank–nullity): $V$ sonlu boyutluysa\n\n$$\\dim V = \\dim \\ker T + \\dim \\operatorname{im} T$$\n\nSezgi: $V$\'nin boyutları ya "ezilip" sıfıra gider ya da görüntüde yaşamaya devam eder. Hiçbir boyut kaybolmaz.',
      rule: 'Boyut teoremi: $\\dim V = \\dim \\ker T + \\dim \\operatorname{im} T$. $\\dim \\operatorname{im} T$\'ye rank denir.',
      viz: {
        t: 'table',
        head: ['Düzlemde', '$\\dim \\ker$', '$\\dim \\operatorname{im}$', '$\\dim V$'],
        rows: [
          ['Dönme', '$0$', '$2$', '$2$'],
          ['Doğruya izdüşüm', '$1$', '$1$', '$2$'],
          ['Sıfır dönüşümü', '$2$', '$0$', '$2$'],
        ],
      },
    },
    {
      k: 'example',
      text: `$A = ${mat([[1, 2, 3], [2, 4, 6]])}$ için $T(\\mathbf{v}) = A\\mathbf{v}$, $\\mathbb{R}^3 \\to \\mathbb{R}^2$. Çekirdek ve görüntüyü bul.`,
      lines: [
        'İkinci satır birincinin $2$ katı. $A\\mathbf{v} = \\mathbf{0}$ tek bir denkleme iner: $x + 2y + 3z = 0$',
        'Bu bir düzlem: $\\dim \\ker T = 2$',
        'Görüntü sütunların germesidir. Her sütun $(1, 2)$\'nin katı: $\\operatorname{im} T = \\operatorname{span}\\{(1, 2)\\}$',
        '$\\dim \\operatorname{im} T = 1$',
        'Denetle: $2 + 1 = 3 = \\dim \\mathbb{R}^3$',
      ],
      viz: {
        t: 'plot',
        x: [-0.5, 3.6],
        y: [-0.5, 6.6],
        equal: true,
        tick: 1,
        fns: [{ f: (x) => 2 * x, label: 'im T: y = 2x', tone: 'dim', dash: true }],
        segs: [arr([3, 6], 'ok', '(3, 6)'), arr([2, 4], 'info', '(2, 4)'), arr([1, 2], 'acc', '(1, 2)')],
      },
    },
    {
      k: 'example',
      text: 'Boyut teoreminin ispat fikri.',
      lines: [
        '$\\ker T$\'nin bir tabanını al: $\\mathbf{u}_1, \\dots, \\mathbf{u}_k$. Bunu $V$\'nin tabanına tamamla: $\\mathbf{w}_1, \\dots, \\mathbf{w}_r$ ekle.',
        'İddia: $T(\\mathbf{w}_1), \\dots, T(\\mathbf{w}_r)$, $\\operatorname{im} T$\'nin bir tabanıdır.',
        'Gerer: her $T(\\mathbf{v})$ bunların birleşimi, çünkü $T(\\mathbf{u}_i) = \\mathbf{0}$.',
        'Bağımsız: $\\sum c_iT(\\mathbf{w}_i) = \\mathbf{0}$ ise $\\sum c_i\\mathbf{w}_i \\in \\ker T$, yani $\\mathbf{u}$\'ların birleşimi.',
        'Taban bağımsız olduğu için bütün $c_i = 0$.',
        'Sonuç: $\\dim V = k + r = \\dim \\ker T + \\dim \\operatorname{im} T$',
      ],
    },
    {
      k: 'input',
      text: '$T: \\mathbb{R}^5 \\to \\mathbb{R}^3$ lineer ve **örten** (görüntüsü $\\mathbb{R}^3$\'ün tamamı). $\\dim \\ker T$ kaçtır?',
      answer: 2,
      hints: ['Örten ise $\\dim \\operatorname{im} T = 3$.', 'Boyut teoremi: $5 = \\dim \\ker T + 3$'],
      solution: '$\\dim \\ker T = 5 - 3 = 2$. Böyle bir $T$ birebir olamaz: çekirdeği sıfırdan büyük.',
    },
    {
      k: 'quiz',
      text: '$T: P_3 \\to P_3$, $T(p) = p\'$ (türev). $\\dim \\operatorname{im} T$ kaçtır?',
      options: ['$4$', '$3$', '$2$', '$1$', '$0$'],
      answer: 1,
      why: 'Türev lineerdir. Çekirdek: sabit polinomlar, boyut $1$. Görüntü: $P_2$, boyut $3$. Denetim: $1 + 3 = 4 = \\dim P_3$. $4$, çekirdeği unutmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1858',
      who: 'Arthur Cayley',
      text: 'James Sylvester 1850\'de "matris" sözcüğünü kullandı. Cayley 1858\'de matrislerle cebir yapmayı tanımladı: matris çarpımı, iki lineer dönüşümü art arda uygulamaktır.\n\nÇarpımın "satır çarpı sütun" kuralının nedeni budur: bileşke dönüşümün formülü.\n\nTahtada birim kare önce $S$ ile kesilir, sonra $R$ ile $90^\\circ$ döner: sonuç $RS$ matrisidir.',
      viz: {
        t: 'plot',
        x: [-1.6, 2.4],
        y: [-0.4, 2.4],
        equal: true,
        tick: 1,
        segs: [
          sg([0, 0], [1, 0], 'dim'), sg([1, 0], [1, 1], 'dim'), sg([1, 1], [0, 1], 'dim'), sg([0, 1], [0, 0], 'dim'),
          sg([0, 0], [1, 0], 'info', false, 'S'), sg([1, 0], [2, 1], 'info', false), sg([2, 1], [1, 1], 'info', false), sg([1, 1], [0, 0], 'info', false),
          sg([0, 0], [0, 1], 'acc', false), sg([0, 1], [-1, 2], 'acc', false, 'RS'), sg([-1, 2], [-1, 1], 'acc', false), sg([-1, 1], [0, 0], 'acc', false),
        ],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Oyunlarda her karede milyonlarca köşe noktası döndürme ve izdüşüm matrisleriyle çarpılır.\n- Türev bir lineer dönüşümdür: lineer diferansiyel denklemlerin çözüm kümesi bir çekirdektir.\n- Sinir ağının her katmanı bir lineer dönüşüm ve ardından basit bir doğrusal olmayan işlemdir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Lineer: $T(\\mathbf{u} + \\mathbf{v}) = T\\mathbf{u} + T\\mathbf{v}$, $T(c\\mathbf{v}) = cT\\mathbf{v}$; matrisin sütunları $T(\\mathbf{e}_i)$.\n- $\\ker T$: sıfıra gidenler, $\\operatorname{im} T$: ulaşılanlar.\n- $\\dim V = \\dim \\ker T + \\dim \\operatorname{im} T$.\n\nKarıştırma: öteleme $\\mathbf{v} + \\mathbf{b}$ ($\\mathbf{b} \\ne \\mathbf{0}$) lineer değildir; $T(\\mathbf{0}) \\ne \\mathbf{0}$.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [1, 0], B: [1, 1], C: [0, 1], P: [2, 1], Q: [3, 1], R: [3, 2], S: [2, 2] },
        polys: [{ p: 'OABC', dash: true, tone: 'dim' }, { p: 'PQRS', fill: 'err', tone: 'err' }],
        segs: [{ s: 'OP', arrow: true, tone: 'err', label: 'b' }],
        texts: [{ at: [2.5, 0.55], s: 'T(0) = b', tone: 'err' }],
        hide: ['A', 'B', 'C', 'P', 'Q', 'R', 'S'],
        axes: true,
      },
    },
  ],
  gens: [
    // rank–nullity
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(3, 9);
        const m = r.int(2, n);
        const rk = r.int(1, m);
        return numQ({
          text: `$T: \\mathbb{R}^{${n}} \\to \\mathbb{R}^{${m}}$ lineer ve $\\dim \\operatorname{im} T = ${rk}$. $\\dim \\ker T$ kaçtır?`,
          ans: n - rk,
          wrong: [m - rk, n - m, rk, n + rk],
          sol: [`Boyut teoremi: $${n} = \\dim \\ker T + ${rk}$`, `$\\dim \\ker T = ${n - rk}$`],
        });
      }
      // a matrix with a planned rank: later rows are combinations of the first ones
      const cols = lv === 2 ? 3 : 4;
      const rowsN = lv === 2 ? 2 : 3;
      const base = [0, 1].map(() => Array.from({ length: cols }, () => r.int(-3, 3)));
      while (rank(base) < 2) base[1] = Array.from({ length: cols }, () => r.int(-3, 3));
      const wantRank = lv === 2 ? r.int(1, 2) : 2;
      const rows: number[][] = [base[0]];
      for (let i = 1; i < rowsN; i++) {
        if (i < wantRank) rows.push(base[1]);
        else {
          const a = r.nz(-2, 2);
          const b = wantRank > 1 ? r.int(-2, 2) : 0;
          rows.push(base[0].map((x, j) => a * x + b * base[1][j]));
        }
      }
      const rk = rank(rows);
      const askKer = r.bool();
      return numQ({
        text: `$A = ${mat(rows)}$ ve $T(\\mathbf{v}) = A\\mathbf{v}$, $\\mathbb{R}^{${cols}} \\to \\mathbb{R}^{${rowsN}}$. $\\dim ${askKer ? '\\ker T' : '\\operatorname{im} T'}$ kaçtır?`,
        ans: askKer ? cols - rk : rk,
        wrong: askKer ? [rk, cols - rowsN, rowsN - rk, cols] : [cols - rk, rowsN, cols, rk + 1],
        sol: [`Satırlara bak: bağımsız satır sayısı (rank) $${rk}$.`, `$\\dim \\operatorname{im} T = ${rk}$`, `Boyut teoremi: $\\dim \\ker T = ${cols} - ${rk} = ${cols - rk}$`, `Yanıt: $${askKer ? cols - rk : rk}$`],
      });
    },
    // which map is (not) linear
    (r, lv) => {
      const a = r.nz(-4, 4);
      const b = r.nz(-4, 4);
      const c = r.int(1, 5);
      const lin = [
        `$T(x, y) = (${sum([[a, 'x'], [b, 'y']])}, \\; ${sum([[c, 'x']])})$`,
        '$T(x, y) = (y, x)$',
        `$T(x, y) = (${sum([[1, 'x'], [-c, 'y']])}, \\; 0)$`,
        "$T(p) = p'$ (polinomlarda türev)",
        '$T(p) = xp(x)$',
        '$T(f) = \\int_0^1 f(x) \\, dx$',
        '$T(A) = A^T$ (devrik)',
      ];
      const non = [
        `$T(x, y) = (x ${c < 0 ? '-' : '+'} ${c}, \\; y)$`,
        '$T(x, y) = (x^2, \\; y)$',
        '$T(x, y) = (xy, \\; x)$',
        '$T(x, y) = (|x|, \\; y)$',
        '$T(p) = p + 1$',
        '$T(x, y) = (\\sin x, \\; y)$',
        '$T(A) = \\det A$ ($2 \\times 2$ matrislerde)',
      ];
      const negative = lv === 3;
      const pool = lv === 1 ? 3 : 7;
      const right = negative ? r.pick(non.slice(4)) : r.pick(lin.slice(0, pool));
      const wrong = negative ? r.shuffle(lin).slice(0, 4) : r.shuffle(non.slice(0, lv === 1 ? 4 : 7)).slice(0, 4);
      return mcq({
        text: negative ? 'Hangi dönüşüm lineer **değildir**?' : 'Hangi dönüşüm lineerdir?',
        right,
        wrong,
        sol: ['Önce hızlı test: $T(\\mathbf{0}) = \\mathbf{0}$ mı? Değilse lineer değildir.', 'Sonra toplamı ve skalerle çarpmayı koruyor mu bak. Kare, çarpım, mutlak değer, sinüs ve determinant korumaz.', `Yanıt: ${right}`],
      });
    },
    // the image of a vector from the images of two vectors
    (r, lv) => {
      const c1 = [r.int(-4, 4), r.int(-4, 4)];
      const c2 = [r.int(-4, 4), r.int(-4, 4)];
      const x = r.nz(-4, 4);
      const y = r.nz(-4, 4);
      const comp = r.int(0, 1);
      const ans = x * c1[comp] + y * c2[comp];
      if (lv === 3) {
        // given T(1, 1) and T(1, -1)
        const s = c1.map((v, i) => v + c2[i]);
        const d = c1.map((v, i) => v - c2[i]);
        return numQ({
          text: `$T: \\mathbb{R}^2 \\to \\mathbb{R}^2$ lineer, $T(1, 1) = ${vec(s)}$ ve $T(1, -1) = ${vec(d)}$. $T(${x}, ${y})$ vektörünün ${comp + 1}. bileşeni kaçtır?`,
          ans,
          wrong: [x * s[comp] + y * d[comp], x * c2[comp] + y * c1[comp], -ans, ans + s[comp]],
          positive: false,
          sol: [`$\\mathbf{e}_1 = \\frac{1}{2}[(1, 1) + (1, -1)]$, yani $T(\\mathbf{e}_1) = ${vec(c1)}$`, `$\\mathbf{e}_2 = \\frac{1}{2}[(1, 1) - (1, -1)]$, yani $T(\\mathbf{e}_2) = ${vec(c2)}$`, `$T(${x}, ${y}) = ${x} \\cdot ${vec(c1)} + ${p(y)} \\cdot ${vec(c2)}$`, `${comp + 1}. bileşen: $${ans}$`],
        });
      }
      const given = lv === 1 ? `$T(\\mathbf{e}_1) = ${vec(c1)}$ ve $T(\\mathbf{e}_2) = ${vec(c2)}$` : `$T$\'nin matrisi $${mat([[c1[0], c2[0]], [c1[1], c2[1]]])}$`;
      return numQ({
        text: `$T: \\mathbb{R}^2 \\to \\mathbb{R}^2$ lineer, ${given}. $T(${x}, ${y})$ vektörünün ${comp + 1}. bileşeni kaçtır?`,
        ans,
        wrong: [x * c2[comp] + y * c1[comp], x * c1[comp] - y * c2[comp], x * c1[1 - comp] + y * c2[1 - comp], -ans],
        positive: false,
        sol: [`$(${x}, ${y}) = ${x}\\mathbf{e}_1 ${y < 0 ? '-' : '+'} ${Math.abs(y)}\\mathbf{e}_2$`, `Lineerlik: $T(${x}, ${y}) = ${x} \\cdot ${vec(c1)} + ${p(y)} \\cdot ${vec(c2)}$`, `${comp + 1}. bileşen: $${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- İç çarpım ve Gram–Schmidt
const cross = (u: number[], v: number[]) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];

const gramSchmidt: Lesson = {
  id: 'uni-gram-schmidt',
  goal: 'İç çarpımla uzunluk, açı ve izdüşüm hesaplayabilir, Gram–Schmidt yöntemiyle bir tabanı dik (ortonormal) bir tabana çevirebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Haritada kuzey ile doğu birbirine diktir. Bir noktanın doğu koordinatını bulmak için yalnız doğu yönüne bakarsın; kuzey işe karışmaz.\n\nEğik eksenlerde bu kolaylık kaybolur. Her tabanı dik bir tabana çevirebilir miyiz?',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [1, 0], P: [3, 2], Q: [3, 0], D: [2.5, 2.5] },
        lines: [{ l: 'OD', tone: 'dim', dash: true }],
        segs: [
          { s: 'OA', arrow: true, tone: 'acc', label: 'b₁' },
          { s: 'AP', arrow: true, tone: 'info', label: '2b₂' },
          { s: 'PQ', dash: true, tone: 'dim' },
        ],
        rights: ['OQP'],
        hide: ['O', 'A', 'Q', 'D'],
        axes: true,
        note: 'Eğik taban: P = 1·b₁ + 2·b₂. Dik inme 3 verir, 1 değil.',
      },
    },
    {
      k: 'explain',
      text: '$\\mathbb{R}^n$\'de **iç çarpım**: $\\langle \\mathbf{u}, \\mathbf{v} \\rangle = u_1v_1 + \\dots + u_nv_n$. $\\langle \\cdot, \\cdot \\rangle$ "iç çarpım" diye okunur. Simetriktir, her girdide lineerdir ve $\\langle \\mathbf{v}, \\mathbf{v} \\rangle > 0$ ($\\mathbf{v} \\ne \\mathbf{0}$).\n\nUzunluk: $\\|\\mathbf{v}\\| = \\sqrt{\\langle \\mathbf{v}, \\mathbf{v} \\rangle}$. Fonksiyonlarda: $\\langle f, g \\rangle = \\int_a^b f g \\, dx$.',
      rule: 'İç çarpım: simetrik, lineer, pozitif. $\\|\\mathbf{v}\\| = \\sqrt{\\langle \\mathbf{v}, \\mathbf{v} \\rangle}$; $\\langle \\mathbf{u}, \\mathbf{v} \\rangle = 0$ ise $\\mathbf{u}$ ile $\\mathbf{v}$ **dik**tir.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], U: [3, 1], V: [-1, 3] },
        segs: [
          { s: 'OU', arrow: true, tone: 'acc', label: 'u = (3, 1)' },
          { s: 'OV', arrow: true, tone: 'info', label: 'v = (−1, 3)' },
        ],
        rights: ['UOV'],
        hide: ['O', 'U', 'V'],
        axes: true,
        note: '⟨u, v⟩ = 3·(−1) + 1·3 = 0: dik.',
      },
    },
    {
      k: 'explain',
      text: '$\\mathbf{v}$\'nin $\\mathbf{u}$ üzerine **izdüşümü**, $\\mathbf{u}$ doğrultusunda $\\mathbf{v}$\'ye en yakın vektördür. $c\\mathbf{u}$ arıyoruz ve $\\mathbf{v} - c\\mathbf{u}$, $\\mathbf{u}$\'ya dik olmalı:\n\n$\\langle \\mathbf{v} - c\\mathbf{u}, \\mathbf{u} \\rangle = 0$, yani $c = \\frac{\\langle \\mathbf{v}, \\mathbf{u} \\rangle}{\\langle \\mathbf{u}, \\mathbf{u} \\rangle}$. Sürgüyle $\\mathbf{u}$\'yu döndür.',
      rule: 'İzdüşüm: $\\operatorname{proj}_{\\mathbf{u}} \\mathbf{v} = \\frac{\\langle \\mathbf{v}, \\mathbf{u} \\rangle}{\\langle \\mathbf{u}, \\mathbf{u} \\rangle}\\mathbf{u}$. Kalan $\\mathbf{v} - \\operatorname{proj}_{\\mathbf{u}} \\mathbf{v}$, $\\mathbf{u}$\'ya diktir.',
      viz: {
        t: 'dyn',
        param: { label: 'u açısı', min: 0, max: 180, step: 15, value: 15, unit: '°' },
        view: (d) => {
          const t = (d * Math.PI) / 180;
          const u = [Math.cos(t), Math.sin(t)];
          const c = 2 * u[0] + 3 * u[1];
          return {
            t: 'geo',
            pts: { O: [0, 0], U: [-4 * u[0], -4 * u[1]], W: [4 * u[0], 4 * u[1]], V: [2, 3], P: [c * u[0], c * u[1]] },
            lines: [{ l: 'UW', tone: 'dim', dash: true }],
            segs: [
              { s: 'OV', arrow: true, tone: 'acc', label: 'v' },
              { s: 'OP', arrow: true, tone: 'ok' },
              { s: 'PV', dash: true, tone: 'info' },
            ],
            rights: ['OPV'],
            hide: ['O', 'U', 'W', 'V'],
            axes: true,
          };
        },
        caption: (d) => {
          const t = (d * Math.PI) / 180;
          const c = Math.round((2 * Math.cos(t) + 3 * Math.sin(t)) * 100) / 100;
          return `$\\mathbf{v} = (2, 3)$, $\\mathbf{u}$ birim: $P = \\operatorname{proj}_{\\mathbf{u}} \\mathbf{v} = ${tex(c)} \\, \\mathbf{u}$`;
        },
      },
    },
    {
      k: 'quiz',
      text: '$\\mathbf{v} = (3, 1)$ vektörünün $\\mathbf{u} = (1, 1)$ üzerine izdüşümü hangisidir?',
      options: ['$(4, 4)$', '$(3, 0)$', '$(2, 2)$', '$(1, 1)$', '$(\\sqrt{2}, \\sqrt{2})$'],
      viz: {
        t: 'geo',
        pts: { O: [0, 0], U: [1, 1], V: [3, 1], D: [3, 3] },
        lines: [{ l: 'OD', tone: 'dim', dash: true }],
        segs: [
          { s: 'OV', arrow: true, tone: 'acc', label: 'v' },
          { s: 'OU', arrow: true, tone: 'info', label: 'u' },
        ],
        hide: ['O', 'U', 'V', 'D'],
        axes: true,
      },
      answer: 2,
      why: '$\\langle \\mathbf{v}, \\mathbf{u} \\rangle = 4$, $\\langle \\mathbf{u}, \\mathbf{u} \\rangle = 2$: $c = 2$, izdüşüm $(2, 2)$. $(4, 4)$, $\\langle \\mathbf{u}, \\mathbf{u} \\rangle$\'ya bölmeyi unutmaktır.',
    },
    {
      k: 'explain',
      text: '**Gram–Schmidt yöntemi**: bağımsız $\\mathbf{v}_1, \\mathbf{v}_2, \\dots$ vektörlerinden dik $\\mathbf{u}_1, \\mathbf{u}_2, \\dots$ üret. Her adımda öncekiler üzerine düşen izdüşümleri çıkar:\n\n$\\mathbf{u}_1 = \\mathbf{v}_1$\n\n$\\mathbf{u}_2 = \\mathbf{v}_2 - \\operatorname{proj}_{\\mathbf{u}_1} \\mathbf{v}_2$\n\n$\\mathbf{u}_3 = \\mathbf{v}_3 - \\operatorname{proj}_{\\mathbf{u}_1} \\mathbf{v}_3 - \\operatorname{proj}_{\\mathbf{u}_2} \\mathbf{v}_3$',
      rule: 'Gram–Schmidt: $\\mathbf{u}_k = \\mathbf{v}_k - \\sum_{j < k} \\frac{\\langle \\mathbf{v}_k, \\mathbf{u}_j \\rangle}{\\langle \\mathbf{u}_j, \\mathbf{u}_j \\rangle}\\mathbf{u}_j$. Sonra her $\\mathbf{u}_k$\'yı boyuna böl.',
      viz: {
        t: 'dyn',
        param: { label: 't', min: 0, max: 1, step: 0.1, value: 0 },
        play: true,
        view: (t) => ({
          t: 'plot',
          x: [-1.6, 2.6],
          y: [-0.4, 3.4],
          equal: true,
          tick: 1,
          segs: [
            arr([1, 3], 'dim', 'v₂', [0, 0], true),
            ...(t === 0 ? [] : [sg([1 - 2 * t, 3 - t], [1, 3], 'warn', true)]),
            arr([2, 1], 'acc', 'u₁ = v₁'),
            arr([1 - 2 * t, 3 - t], 'info', t === 1 ? 'u₂' : undefined),
          ],
        }),
        caption: (t) => `$\\mathbf{v}_2 - ${tex(r2d(t))} \\cdot (2, 1) = (${tex(r2d(1 - 2 * t))}, ${tex(r2d(3 - t))})$; $\\mathbf{u}_1$ ile iç çarpım $${tex(r2d(5 - 5 * t))}$`,
      },
    },
    {
      k: 'example',
      text: '$\\mathbf{v}_1 = (1, 1, 0)$ ve $\\mathbf{v}_2 = (1, 0, 1)$ vektörlerini dik birim vektörlere çevir.',
      lines: [
        '$\\mathbf{u}_1 = (1, 1, 0)$',
        '$\\langle \\mathbf{v}_2, \\mathbf{u}_1 \\rangle = 1$, $\\langle \\mathbf{u}_1, \\mathbf{u}_1 \\rangle = 2$: izdüşüm $\\frac{1}{2}(1, 1, 0)$',
        '$\\mathbf{u}_2 = (1, 0, 1) - \\left(\\frac{1}{2}, \\frac{1}{2}, 0\\right) = \\left(\\frac{1}{2}, -\\frac{1}{2}, 1\\right)$',
        'Denetle: $\\langle \\mathbf{u}_1, \\mathbf{u}_2 \\rangle = \\frac{1}{2} - \\frac{1}{2} + 0 = 0$',
        'Birimleştir: $\\mathbf{e}_1 = \\frac{1}{\\sqrt{2}}(1, 1, 0)$, $\\mathbf{e}_2 = \\frac{1}{\\sqrt{6}}(1, -1, 2)$',
      ],
    },
    {
      k: 'example',
      text: 'Yöntem neden dik vektör verir ve neden aynı alt uzayı gerer?',
      lines: [
        '$c = \\frac{\\langle \\mathbf{v}_2, \\mathbf{u}_1 \\rangle}{\\langle \\mathbf{u}_1, \\mathbf{u}_1 \\rangle}$ olsun. $\\langle \\mathbf{u}_2, \\mathbf{u}_1 \\rangle = \\langle \\mathbf{v}_2, \\mathbf{u}_1 \\rangle - c\\langle \\mathbf{u}_1, \\mathbf{u}_1 \\rangle$',
        '$c$\'nin tanımıyla bu fark $0$\'dır: $\\mathbf{u}_2 \\perp \\mathbf{u}_1$. $\\perp$ "diktir" diye okunur.',
        '$\\mathbf{u}_2 \\ne \\mathbf{0}$, yoksa $\\mathbf{v}_2 = c\\mathbf{v}_1$ olurdu.',
        '$\\mathbf{u}_2$, $\\mathbf{v}_1$ ve $\\mathbf{v}_2$\'nin birleşimi; $\\mathbf{v}_2$ de $\\mathbf{u}_1$ ve $\\mathbf{u}_2$\'nin. Germeler aynı.',
        'Sonraki adımlarda aynı hesap her önceki $\\mathbf{u}_j$ için tekrarlanır.',
      ],
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [3, 1], V: [1, 3], P: [1.8, 0.6], W: [-0.8, 2.4] },
        segs: [
          { s: 'OA', arrow: true, tone: 'acc', label: 'u₁' },
          { s: 'OV', arrow: true, tone: 'vio', label: 'v₂' },
          { s: 'OP', tone: 'ok', label: 'cu₁' },
          { s: 'PV', dash: true, tone: 'info' },
          { s: 'OW', arrow: true, tone: 'info', label: 'u₂' },
        ],
        rights: ['OPV', 'AOW'],
        hide: ['O', 'A', 'V', 'P', 'W'],
      },
    },
    {
      k: 'input',
      text: '$\\mathbf{v}_1 = (1, 2)$, $\\mathbf{v}_2 = (3, 1)$. Gram–Schmidt ile $\\mathbf{u}_2 = \\mathbf{v}_2 - \\operatorname{proj}_{\\mathbf{v}_1} \\mathbf{v}_2$ bulunuyor. $\\mathbf{u}_2$\'nin ikinci bileşeni kaçtır?',
      answer: -1,
      hints: ['$\\langle \\mathbf{v}_2, \\mathbf{v}_1 \\rangle = 3 + 2 = 5$ ve $\\langle \\mathbf{v}_1, \\mathbf{v}_1 \\rangle = 5$.', 'İzdüşüm $1 \\cdot (1, 2)$.'],
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [1, 2], B: [3, 1] },
        segs: [
          { s: 'OA', arrow: true, tone: 'acc', label: 'v₁' },
          { s: 'OB', arrow: true, tone: 'vio', label: 'v₂' },
        ],
        hide: ['O', 'A', 'B'],
        axes: true,
      },
      solution: '$\\mathbf{u}_2 = (3, 1) - (1, 2) = (2, -1)$. İkinci bileşen $-1$. Denetim: $(1, 2) \\cdot (2, -1) = 0$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'İzdüşümde $\\langle \\mathbf{u}, \\mathbf{u} \\rangle$\'ya bölmeyi unutma; yalnız $\\mathbf{u}$ birimse payda $1$ olur.\n\n**Dik** (ortogonal) taban ile **ortonormal** taban farklıdır: ortonormalde vektörler ayrıca birim uzunluktadır. Gram–Schmidt\'te birimleştirmeyi en sona bırakmak kesirleri azaltır.',
      viz: {
        t: 'plot',
        x: [-1.6, 2.4],
        y: [-1.2, 2.3],
        equal: true,
        tick: 1,
        curves: [ell([1, 0, 0, 1], 'dim', true)],
        segs: [arr([2, 1], 'acc', 'u₁'), arr([-1, 2], 'info', 'u₂'), arr([2 / Math.sqrt(5), 1 / Math.sqrt(5)], 'ok'), arr([-1 / Math.sqrt(5), 2 / Math.sqrt(5)], 'ok')],
      },
    },
    {
      k: 'quiz',
      text: '$P_2$ üzerinde $\\langle f, g \\rangle = \\int_{-1}^{1} f(x)g(x) \\, dx$ iç çarpımı veriliyor. Hangi çift diktir?',
      options: ['$1$ ve $x^2$', '$x$ ve $x^2$', '$1$ ve $1 + x$', '$x^2$ ve $1 - x$', '$x$ ve $x + 1$'],
      answer: 1,
      why: '$\\int_{-1}^{1} x^3 \\, dx = 0$: tek fonksiyonun simetrik aralıktaki integrali sıfırdır. $\\langle 1, x^2 \\rangle = \\frac{2}{3}$, $\\langle 1, 1 + x \\rangle = 2$, $\\langle x, x + 1 \\rangle = \\frac{2}{3}$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1883 ve 1907',
      who: 'Jørgen Pedersen Gram ve Erhard Schmidt',
      text: 'Danimarkalı aktüer Gram, 1883\'te en küçük kareler problemi üzerinde çalışırken fonksiyonları dikleştirdi. Schmidt 1907\'de yöntemi sonsuz boyutlu fonksiyon uzaylarında açıkça yazdı.\n\nBenzer hesaplar Laplace ve Cauchy\'de de görülür.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- $1, x, x^2, \\dots$ üzerine Gram–Schmidt uygulanınca **Legendre polinomları** çıkar; fizikte ve sayısal integralde kullanılır.\n- Wi-Fi ve 4G, birbirine dik frekans dalgalarıyla aynı anda çok veri taşır; dik sinyaller birbirini bozmaz.\n- Bilgisayarlar en küçük kareleri QR ayrışımıyla, yani Gram–Schmidt\'in kararlı bir biçimiyle çözer.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\langle \\mathbf{u}, \\mathbf{v} \\rangle = 0$: dik. $\\|\\mathbf{v}\\| = \\sqrt{\\langle \\mathbf{v}, \\mathbf{v} \\rangle}$.\n- $\\operatorname{proj}_{\\mathbf{u}} \\mathbf{v} = \\frac{\\langle \\mathbf{v}, \\mathbf{u} \\rangle}{\\langle \\mathbf{u}, \\mathbf{u} \\rangle}\\mathbf{u}$.\n- Gram–Schmidt: önceki yönlerdeki izdüşümleri çıkar, en sonda birimleştir.\n\nKarıştırma: **ortogonal** (dik) ile **ortonormal** (dik ve birim) farklıdır.',
    },
  ],
  gens: [
    // the projection coefficient
    (r, lv) => {
      if (lv === 3) {
        const m = r.int(0, 3);
        let n = r.int(1, 4);
        if (n === m) n++;
        const xp = (k: number) => (k === 0 ? '1' : k === 1 ? 'x' : `x^{${k}}`);
        return fracQ({
          text: `$[0, 1]$ üzerinde $\\langle f, g \\rangle = \\int_0^1 fg \\, dx$. $${xp(n)}$ fonksiyonunun $${xp(m)}$ üzerine izdüşümü $c \\cdot ${xp(m)}$ ise $c$ kaçtır?`,
          ans: [2 * m + 1, m + n + 1],
          wrong: [[1, m + n + 1], [m + n + 1, 2 * m + 1], [1, 2 * m + 1], [2 * m + 1, n + 1]],
          sol: [`$\\langle ${xp(n)}, ${xp(m)} \\rangle = \\int_0^1 x^{${m + n}} \\, dx = \\frac{1}{${m + n + 1}}$`, `$\\langle ${xp(m)}, ${xp(m)} \\rangle = \\frac{1}{${2 * m + 1}}$`, `$c = \\frac{1/${m + n + 1}}{1/${2 * m + 1}} = ${fr(2 * m + 1, m + n + 1)}$`],
        });
      }
      const dim = lv === 1 ? 2 : 3;
      const u = Array.from({ length: dim }, () => r.int(-3, 3));
      if (!u.some((x) => x !== 0)) u[0] = 1;
      const v = Array.from({ length: dim }, () => r.int(-4, 4));
      const d = dot(v, u);
      const uu = dot(u, u);
      return fracQ({
        text: `$\\mathbf{v} = ${vec(v)}$ vektörünün $\\mathbf{u} = ${vec(u)}$ üzerine izdüşümü $c\\mathbf{u}$ ise $c$ kaçtır?`,
        ans: [d, uu],
        wrong: [[d, 1], [uu, d || 1], [d, dot(v, v) || 1], [-d, uu]],
        sol: [`$\\langle \\mathbf{v}, \\mathbf{u} \\rangle = ${d}$`, `$\\langle \\mathbf{u}, \\mathbf{u} \\rangle = ${uu}$`, `$c = ${fr(d, uu)}$`],
      });
    },
    // one component of the second Gram–Schmidt vector
    (r, lv) => {
      const dim = lv === 1 ? 2 : 3;
      let v1: number[];
      let v2: number[];
      if (lv === 3) {
        v1 = [r.int(-2, 2), r.int(-2, 2), r.nz(-2, 2)];
        v2 = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)];
        while (rank([v1, v2]) < 2) v2 = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)];
      } else {
        v1 = dim === 2 ? [r.nz(-3, 3), r.int(-3, 3)] : [r.int(-2, 2), r.int(-2, 2), r.nz(-2, 2)];
        const k = r.nz(-2, 2);
        let w: number[];
        if (dim === 2) w = [];
        else w = cross(v1, [r.int(-2, 2), r.nz(-2, 2), r.int(-2, 2)]);
        if (dim === 2) {
          const t = r.nz(-2, 2);
          w = [-v1[1] * t, v1[0] * t];
        }
        if (!w.some((x) => x !== 0)) w = dim === 2 ? [-v1[1] || 1, v1[0]] : cross(v1, [1, 0, 0]).some((x) => x !== 0) ? cross(v1, [1, 0, 0]) : cross(v1, [0, 1, 0]);
        v2 = v1.map((x, i) => k * x + w[i]);
      }
      const d = dot(v2, v1);
      const uu = dot(v1, v1);
      const i = r.int(0, dim - 1);
      // u2_i = v2_i - (d / uu) v1_i
      const num = v2[i] * uu - d * v1[i];
      return fracQ({
        text: `$\\mathbf{v}_1 = ${vec(v1)}$, $\\mathbf{v}_2 = ${vec(v2)}$. Gram–Schmidt ile $\\mathbf{u}_2 = \\mathbf{v}_2 - \\operatorname{proj}_{\\mathbf{v}_1} \\mathbf{v}_2$. $\\mathbf{u}_2$\'nin ${i + 1}. bileşeni kaçtır?`,
        ans: [num, uu],
        wrong: [[v2[i], 1], [v2[i] * uu + d * v1[i], uu], [d * v1[i], uu], [-num, uu], [v2[i] - d * v1[i], 1]],
        sol: [`$\\langle \\mathbf{v}_2, \\mathbf{v}_1 \\rangle = ${d}$, $\\langle \\mathbf{v}_1, \\mathbf{v}_1 \\rangle = ${uu}$`, `İzdüşüm katsayısı: $${fr(d, uu)}$`, `$${i + 1}.$ bileşen: $${v2[i]} - ${d < 0 ? `\\left(${fr(d, uu)}\\right)` : fr(d, uu)} \\cdot ${p(v1[i])} = ${fr(num, uu)}$`],
      });
    },
    // a vector that is perpendicular
    (r, lv) => {
      const dim = lv === 1 ? 2 : 3;
      const a = Array.from({ length: dim }, () => r.int(-3, 3));
      if (!a.some((x) => x !== 0)) a[0] = 2;
      if (lv === 1 && a[1] === 0) a[1] = 1;
      let right: number[];
      let b: number[] = [];
      if (lv === 1) {
        const t = r.nz(-2, 2);
        right = [-a[1] * t, a[0] * t];
      } else if (lv === 2) {
        right = cross(a, [r.int(-2, 2), r.nz(-2, 2), r.int(-2, 2)]);
        if (!right.some((x) => x !== 0)) right = cross(a, [1, 0, 0]).some((x) => x !== 0) ? cross(a, [1, 0, 0]) : cross(a, [0, 1, 0]);
      } else {
        b = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)];
        while (rank([a, b]) < 2) b = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)];
        right = cross(a, b);
      }
      const bad = (w: number[]) => dot(w, a) !== 0 || (lv === 3 && dot(w, b) !== 0);
      const cands: number[][] = [a, right.map((x, i) => (i === 0 ? x + 1 : x)), right.map((x, i) => (i === dim - 1 ? x + 1 : x)), [...right].reverse(), right.map((x, i) => (i === 1 ? -x : x)), a.map((x) => 2 * x), right.map((x, i) => (i === 0 ? x - 1 : x)), lv === 3 ? b : a.map((x) => -x)];
      const wrong = four(`$${vec(right)}$`, cands.filter(bad).map((w) => `$${vec(w)}$`), [`$${vec(a.map((x) => x + 1))}$`, `$${vec(a.map((x) => x + 2))}$`].filter((_, i) => bad(a.map((x) => x + 1 + i))));
      return mcq({
        text: lv === 3 ? `Hangi vektör hem $\\mathbf{a} = ${vec(a)}$ hem $\\mathbf{b} = ${vec(b)}$ vektörüne diktir?` : `Hangi vektör $\\mathbf{a} = ${vec(a)}$ vektörüne diktir?`,
        right: `$${vec(right)}$`,
        wrong,
        sol: ['Dik $\\iff$ iç çarpım $0$. Her şıkkı $\\mathbf{a}$ ile çarp.', `$\\langle ${vec(right)}, ${vec(a)} \\rangle = 0$${lv === 3 ? `, $\\langle ${vec(right)}, ${vec(b)} \\rangle = 0$` : ''}`, lv === 3 ? 'Hızlı yol: $\\mathbf{a} \\times \\mathbf{b}$ vektörel çarpımı ikisine de diktir.' : 'Öbür şıkların iç çarpımı sıfır değil.', `Yanıt: $${vec(right)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Köşegenleştirme
const mul = (A: number[][], B: number[][]) => A.map((row) => B[0].map((_, j) => row.reduce((s, x, k) => s + x * B[k][j], 0)));
const mpow = (A: number[][], n: number) => {
  let R = [
    [1, 0],
    [0, 1],
  ];
  for (let i = 0; i < n; i++) R = mul(R, A);
  return R;
};
/** r^n with brackets for a negative base */
const pw = (r: number) => (r < 0 ? `(${r})^n` : `${r}^n`);
const term = (c: number, r: number) => (r === 1 ? tex(c) : c === 1 ? pw(r) : c === -1 ? `-${pw(r)}` : `${c} \\cdot ${pw(r)}`);
const closed = (al: number, r1: number, be: number, r2: number) => {
  const a = al === 0 ? '' : term(al, r1);
  if (be === 0) return a || '0';
  const b = term(Math.abs(be), r2);
  return a ? `${a} ${be < 0 ? '-' : '+'} ${b}` : term(be, r2);
};

const PHI = (1 + Math.sqrt(5)) / 2;
/** F₀, F₁, …, F₁₁ */
const FIB = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89];

/** a unit vector x at angle d° and its image Ax; dashed lines on the eigen directions (y = sx for each slope s) */
function eigView(m: [number, number, number, number], d: number, slopes: number[] | null, w = 0): Plot {
  const t = (d * Math.PI) / 180;
  const x: P2 = [Math.cos(t), Math.sin(t)];
  return {
    t: 'plot',
    x: w ? [-w, w] : [-3.2, 3.2],
    y: w ? [-w, w] : [-2.6, 3.2],
    equal: true,
    tick: 1,
    fns: (slopes ?? []).map((k) => ({ f: (z: number) => k * z, tone: 'dim' as const, dash: true })),
    curves: [ell([1, 0, 0, 1], 'dim', true)],
    segs: [...(slopes ? [] : [sg([w ? -w : -3.2, 0], [w || 3.2, 0], 'dim')]), arr(ap(m, x), 'acc', 'Ax'), arr(x, 'info', 'x')],
  };
}

/** angles 0°, 10°, …, 180° and the eigen directions 45° and 116.57° of (4 1; 2 3) */
const EIG_ANG = [...Array.from({ length: 19 }, (_, i) => i * 10), 45, (Math.atan2(2, -1) * 180) / Math.PI].sort((a, b) => a - b);

const kosegen: Lesson = {
  id: 'uni-kosegenlestirme',
  goal: 'Bir matrisi özvektörleriyle köşegenleştirebilir, $A^n$\'yi hızlıca hesaplayabilir ve Fibonacci sayılarının kapalı formülünü türetebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Fibonacci dizisi: $1, 1, 2, 3, 5, 8, \\dots$ Her terim önceki ikisinin toplamı. $F_{100}$\'ü bulmak için 100 adım mı gerekir?\n\nDiziyi bir matrisle yazınca soru $A^{100}$\'ü hesaplamaya döner. $A$ köşegen olsaydı bu çok kolay olurdu: köşegen matrisin kuvveti, köşegendeki sayıların kuvvetidir.',
      viz: {
        t: 'plot',
        x: [0, 9.6],
        y: [0, 38],
        fns: [{ f: (x) => PHI ** x / Math.sqrt(5), label: 'φⁿ/√5', tone: 'dim', dash: true, from: 0.5 }],
        pts: FIB.slice(1, 10).map((f, i) => ({ x: i + 1, y: f, tone: 'acc' as const })),
      },
    },
    {
      k: 'explain',
      text: '$A$\'nın $n$ tane bağımsız özvektörü $\\mathbf{v}_1, \\dots, \\mathbf{v}_n$ varsa, onları sütun yapan $P$ matrisi için\n\n$$A = PDP^{-1}$$\n\nolur; $D$ köşegendir ve köşegeninde özdeğerler durur. Buna **köşegenleştirme** denir. Neden: $AP$\'nin sütunları $A\\mathbf{v}_i = \\lambda_i\\mathbf{v}_i$, yani $AP = PD$.',
      rule: 'Köşegenleştirme: $A = PDP^{-1}$, $P$\'nin sütunları özvektörler, $D$ köşegeni özdeğerler. $n$ farklı özdeğer varsa mümkündür.',
    },
    {
      k: 'explain',
      text: '$A^2 = PDP^{-1}PDP^{-1} = PD^2P^{-1}$: ortadaki $P^{-1}P$ yok olur. Aynı yolla $A^n = PD^nP^{-1}$.\n\nSürgü: $A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}$ (özdeğerler $3$ ve $1$), $(1, 0)$\'a tekrar tekrar uygulanıyor. Yön, büyük özdeğerin özvektörü $(1, 1)$\'e döner.',
      rule: '$A = PDP^{-1}$ ise $A^n = PD^nP^{-1}$. Büyük $n$\'de $A^n\\mathbf{x}$, en büyük özdeğerin özvektörü yönüne döner.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 0, max: 7, value: 0 },
        play: true,
        view: (n) => {
          const a = (3 ** n + 1) / 2;
          const b = (3 ** n - 1) / 2;
          const L = Math.hypot(a, b);
          return {
            t: 'geo',
            pts: { O: [0, 0], E: [2, 2], V: [(2.5 * a) / L, (2.5 * b) / L] },
            lines: [{ l: 'OE', dash: true, tone: 'dim' }],
            segs: [{ s: 'OV', arrow: true, tone: 'acc', label: 'Aⁿx' }],
            hide: ['O', 'E', 'V'],
            axes: true,
            note: 'Ok yalnız yönü gösterir (boyu sabit).',
          };
        },
        caption: (n) => `$A^{${n}}(1, 0) = (${(3 ** n + 1) / 2}, ${(3 ** n - 1) / 2})$. Oran $${tex(Math.round(((3 ** n - 1) / (3 ** n + 1)) * 1000) / 1000)}$, $1$\'e yaklaşıyor.`,
      },
    },
    {
      k: 'quiz',
      text: '$A = PDP^{-1}$ ve $D = \\begin{pmatrix} 2 & 0 \\\\ 0 & -1 \\end{pmatrix}$. $A^3$\'ün özdeğerleri nelerdir?',
      options: ['$6$ ve $-3$', '$8$ ve $1$', '$2$ ve $-1$', '$4$ ve $1$', '$8$ ve $-1$'],
      answer: 4,
      why: '$A^3 = PD^3P^{-1}$ ve $D^3$\'ün köşegeni $2^3 = 8$, $(-1)^3 = -1$. $6$ ve $-3$, kuvvet yerine $3$ ile çarpmaktır. $(-1)^3$\'ün işareti korunur.',
      viz: {
        t: 'plot',
        x: [-0.6, 2.6],
        y: [-1.5, 1.5],
        equal: true,
        tick: 1,
        segs: [sg([1, 0], [1, 1], 'dim'), sg([1, 1], [0, 1], 'dim'), sg([2, 0], [2, -1], 'acc', false), sg([2, -1], [0, -1], 'acc', false), arr([2, 0], 'acc', 'De₁'), arr([0, -1], 'info', 'De₂')],
      },
    },
    {
      k: 'example',
      text: `$A = ${mat([[4, 1], [2, 3]])}$ matrisini köşegenleştir.`,
      lines: [
        'Özdeğerler: $\\lambda^2 - 7\\lambda + 10 = 0$, $\\lambda = 5$ ve $\\lambda = 2$',
        `$\\lambda = 5$: $A - 5I = ${mat([[-1, 1], [2, -2]])}$, özvektör $(1, 1)$`,
        `$\\lambda = 2$: $A - 2I = ${mat([[2, 1], [2, 1]])}$, özvektör $(1, -2)$`,
        `$P = ${mat([[1, 1], [1, -2]])}$, $D = ${mat([[5, 0], [0, 2]])}$`,
        'Artık $A^n = P \\, \\operatorname{diag}(5^n, 2^n) \\, P^{-1}$',
      ],
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: EIG_ANG.length - 1, step: 1, value: 3 },
        play: true,
        view: (k) => eigView([4, 1, 2, 3], EIG_ANG[k], [1, -2], 5.4),
        caption: (k) => {
          const d = EIG_ANG[k];
          return d === 45 ? '$\\mathbf{x} \\parallel (1, 1)$: $A\\mathbf{x} = 5\\mathbf{x}$, yön korunur.' : Math.abs(d - 116.57) < 0.01 ? '$\\mathbf{x} \\parallel (1, -2)$: $A\\mathbf{x} = 2\\mathbf{x}$, yön korunur.' : `$\\mathbf{x}$ açısı $${Math.round(d)}^\\circ$: $A\\mathbf{x}$ başka doğrultuda.`;
        },
      },
    },
    {
      k: 'explain',
      text: 'Fibonacci için $\\begin{pmatrix} F_{n+1} \\\\ F_n \\end{pmatrix} = A\\begin{pmatrix} F_n \\\\ F_{n-1} \\end{pmatrix}$, $A = \\begin{pmatrix} 1 & 1 \\\\ 1 & 0 \\end{pmatrix}$.\n\nÖzdeğerler $\\lambda^2 - \\lambda - 1 = 0$\'ın kökleridir: $\\varphi = \\frac{1 + \\sqrt{5}}{2}$ (altın oran, "fi") ve $\\psi = \\frac{1 - \\sqrt{5}}{2}$ ("psi").',
      rule: 'Binet formülü: $F_n = \\frac{\\varphi^n - \\psi^n}{\\sqrt{5}}$, $\\varphi = \\frac{1 + \\sqrt{5}}{2}$, $\\psi = \\frac{1 - \\sqrt{5}}{2}$.',
      viz: {
        t: 'plot',
        x: [0, 14],
        y: [0, 9.5],
        equal: true,
        tick: 2,
        xLabel: 'Fₙ₊₁',
        yLabel: 'Fₙ',
        fns: [{ f: (x) => x / PHI, label: '(φ, 1) özvektör yönü', tone: 'dim', dash: true }],
        pts: [1, 2, 3, 4, 5, 6].map((n) => ({ x: FIB[n + 1], y: FIB[n], tone: 'acc' as const })),
      },
    },
    {
      k: 'example',
      text: 'Binet formülünü köşegenleştirmeyle türet.',
      lines: [
        '$A\\mathbf{v} = \\lambda\\mathbf{v}$: $\\mathbf{v}_\\varphi = (\\varphi, 1)$ ve $\\mathbf{v}_\\psi = (\\psi, 1)$ özvektörlerdir.',
        'Başlangıç $(F_1, F_0) = (1, 0)$. $\\varphi - \\psi = \\sqrt{5}$ olduğu için $(1, 0) = \\frac{\\mathbf{v}_\\varphi - \\mathbf{v}_\\psi}{\\sqrt{5}}$',
        '$A^n$ uygula: $A^n\\mathbf{v}_\\varphi = \\varphi^n\\mathbf{v}_\\varphi$ ve $A^n\\mathbf{v}_\\psi = \\psi^n\\mathbf{v}_\\psi$',
        '$(F_{n+1}, F_n) = \\frac{\\varphi^n\\mathbf{v}_\\varphi - \\psi^n\\mathbf{v}_\\psi}{\\sqrt{5}}$',
        'İkinci bileşen: $F_n = \\frac{\\varphi^n - \\psi^n}{\\sqrt{5}}$',
        '$|\\psi| < 1$ olduğu için $\\psi^n \\to 0$: $F_n$, $\\frac{\\varphi^n}{\\sqrt{5}}$\'e en yakın tam sayıdır.',
      ],
    },
    {
      k: 'input',
      text: '$\\varphi \\approx 1{,}618$ ve $\\frac{\\varphi^{10}}{\\sqrt{5}} \\approx 55{,}004$. $F_{10}$ kaçtır?',
      answer: 55,
      hints: ['$F_n$, $\\frac{\\varphi^n}{\\sqrt{5}}$\'e en yakın tam sayıdır.', 'İstersen dizi ile denetle: $1, 1, 2, 3, 5, 8, 13, 21, 34, \\dots$'],
      solution: '$\\psi^{10}/\\sqrt{5} \\approx 0{,}004$ çok küçük. $F_{10} = 55$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Her matris köşegenleştirilemez. $\\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$ için özdeğer yalnız $1$ ve özvektörler yalnız $(1, 0)$ doğrultusunda: bağımsız iki özvektör yok.\n\nGerçel bir matrisin özdeğerleri karmaşık olabilir: $90^\\circ$ dönme hiçbir doğrultuyu yerinde bırakmaz.',
      viz: {
        t: 'dyn',
        param: { label: 'x açısı', min: 0, max: 180, step: 15, value: 60, unit: '°' },
        view: (d) => eigView([1, 1, 0, 1], d, null, 1.8),
        caption: (d) => (d === 0 || d === 180 ? '$A\\mathbf{x} = \\mathbf{x}$: tek özvektör doğrultusu $(1, 0)$.' : `$${d}^\\circ$: $A\\mathbf{x}$ başka yönde, özvektör değil.`),
      },
    },
    {
      k: 'quiz',
      text: 'Hangi matris (gerçel sayılarda) köşegenleştirilemez?',
      options: [`$${mat([[2, 0], [0, 3]])}$`, `$${mat([[1, 2], [2, 1]])}$`, `$${mat([[2, 1], [0, 3]])}$`, `$${mat([[0, 1], [1, 0]])}$`, `$${mat([[1, 1], [0, 1]])}$`],
      answer: 4,
      why: 'Son matrisin tek özdeğeri $1$ ve özvektör uzayı bir boyutlu. Öbürlerinin iki farklı gerçel özdeğeri var; farklı özdeğerlerin özvektörleri bağımsızdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1843',
      who: 'Jacques Binet',
      text: 'Binet, Fibonacci sayılarının kapalı formülünü 1843\'te yayımladı. Formül, 18. yüzyılda de Moivre ve Euler tarafından da biliniyordu.\n\nÖzdeğerlerin genel kuramı 19. yüzyılda Cauchy ile gelişti; "öz" (Almanca *eigen*) sözcüğünü Hilbert yaygınlaştırdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Google\'ın ilk sıralama yöntemi PageRank, web bağlantı matrisinin en büyük özdeğerine ait özvektördür; $A^n\\mathbf{x}$ tekrarıyla bulunur.\n- Köprü ve binaların titreşim biçimleri, sistem matrisinin özvektörleridir.\n- Kuantum mekaniğinde ölçülebilen enerji düzeyleri bir operatörün özdeğerleridir.',
      viz: {
        t: 'plot',
        x: [0, 1],
        y: [-1.3, 2.3],
        tick: 0.5,
        fns: [
          { f: (x) => Math.sin(Math.PI * x), label: '1. titreşim biçimi', tone: 'acc' },
          { f: (x) => Math.sin(2 * Math.PI * x), label: '2. titreşim biçimi', tone: 'info' },
          { f: (x) => Math.sin(3 * Math.PI * x), label: '3. titreşim biçimi', tone: 'ok' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $A = PDP^{-1}$: $P$ özvektörler, $D$ özdeğerler.\n- $A^n = PD^nP^{-1}$; uzun vadede en büyük özdeğer baskındır.\n- Fibonacci: $F_n = \\frac{\\varphi^n - \\psi^n}{\\sqrt{5}}$.\n\nKarıştırma: $A^n$\'nin elemanları, $A$\'nın elemanlarının $n$. kuvveti değildir; köşegen değilse bu yanlıştır.',
      viz: {
        t: 'plot',
        x: [0, 10.5],
        y: [0.8, 2.2],
        tick: 1,
        yLabel: 'Fₙ₊₁/Fₙ',
        xLabel: 'n',
        hlines: [PHI],
        pts: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ x: n, y: FIB[n + 1] / FIB[n], tone: 'acc' as const })),
      },
    },
  ],
  gens: [
    // quantities from the eigenvalues
    (r, lv) => {
      const l1 = r.nz(-4, 5);
      let l2 = r.nz(-4, 5);
      if (l2 === l1 || (lv === 3 && l1 + l2 === 0)) l2 = l1 === 5 || l1 === -1 ? 2 : l1 + 1;
      const ev = `$A$ matrisi $2 \\times 2$ ve özdeğerleri $${l1}$ ile $${l2}$.`;
      if (lv === 1)
        return numQ({
          text: `${ev} $A^2$\'nin izi (köşegen toplamı) kaçtır?`,
          ans: l1 * l1 + l2 * l2,
          wrong: [(l1 + l2) ** 2, 2 * (l1 + l2), l1 * l1 * l2 * l2, l1 * l1 - l2 * l2],
          positive: false,
          sol: [`$A^2$\'nin özdeğerleri $${l1}^2$ ve $${p(l2)}^2$`, `İz, özdeğerlerin toplamıdır: $${l1 * l1} + ${l2 * l2} = ${l1 * l1 + l2 * l2}$`],
        });
      if (lv === 2)
        return numQ({
          text: `${ev} $\\det(A^3)$ kaçtır?`,
          ans: (l1 * l2) ** 3,
          wrong: [3 * l1 * l2, l1 ** 3 + l2 ** 3, (l1 * l2) ** 2, -((l1 * l2) ** 3)],
          positive: false,
          sol: ['Determinant, özdeğerlerin çarpımıdır.', `$A^3$\'ün özdeğerleri $${p(l1)}^3$ ve $${p(l2)}^3$`, `$\\det(A^3) = (${l1 * l2})^3 = ${(l1 * l2) ** 3}$`],
        });
      return fracQ({
        text: `${ev} $A^{-1}$\'in izi kaçtır?`,
        ans: [l1 + l2, l1 * l2],
        wrong: [[l1 * l2, l1 + l2], [-(l1 + l2), l1 * l2], [1, l1 + l2], [l1 + l2, 1], [2, l1 + l2], [1, l1 * l2], [l1 + l2, 2 * l1 * l2]],
        sol: [`$A^{-1}$\'in özdeğerleri $\\frac{1}{${l1}}$ ve $\\frac{1}{${l2}}$: $A\\mathbf{v} = \\lambda\\mathbf{v}$ ise $A^{-1}\\mathbf{v} = \\frac{1}{\\lambda}\\mathbf{v}$`, `İz: $\\frac{1}{${l1}} + \\frac{1}{${l2}} = ${fr(l1 + l2, l1 * l2)}$`],
      });
    },
    // an entry of A^n
    (r, lv) => {
      const l1 = r.nz(-2, 3);
      let l2 = r.nz(-2, 3);
      if (l2 === l1) l2 = l1 === 3 ? -1 : l1 === -1 ? 2 : l1 + 1;
      const [pp, q, s, t] = r.pick([[1, 1, 0, 1], [1, 0, 1, 1], [1, 1, 1, 2], [2, 1, 1, 1], [1, -1, 0, 1]] as const);
      const P = [
        [pp, q],
        [s, t],
      ];
      const Pi = [
        [t, -q],
        [-s, pp],
      ];
      const A = mul(mul(P, [[l1, 0], [0, l2]]), Pi);
      const n = lv === 1 ? 2 : lv === 2 ? 3 : r.int(4, 5);
      const An = mpow(A, n);
      const i = r.int(0, 1);
      const j = r.int(0, 1);
      const pos = ['sol üst', 'sağ üst', 'sol alt', 'sağ alt'][2 * i + j];
      return numQ({
        text: `$A = ${mat(A)} = ${mat(P)}${mat([[l1, 0], [0, l2]])}${mat(Pi)}$. $A^{${n}}$ matrisinin ${pos} elemanı kaçtır?`,
        ans: An[i][j],
        wrong: [A[i][j] ** n, n * A[i][j], An[1 - i][1 - j], An[i][1 - j], (i === j ? [l1, l2][i] : 0) ** n],
        positive: false,
        sol: [`$A^{${n}} = P D^{${n}} P^{-1}$, $D^{${n}} = ${mat([[l1 ** n, 0], [0, l2 ** n]])}$`, `$A^{${n}} = ${mat(An)}$`, `${pos[0].toUpperCase() + pos.slice(1)} eleman: $${An[i][j]}$`],
      });
    },
    // the closed form of a linear recurrence
    (r, lv) => {
      const r1 = r.pick(lv === 1 ? [2, 3] : [2, 3, 4, -2]);
      let r2 = r.pick(lv === 3 ? [-1, -2, -3, 1] : [1, -1]);
      if (r2 === r1 || r2 === -r1) r2 = r1 > 0 ? -1 : 1;
      if (r2 === -r1) r2 = 1;
      const al = r.nz(-3, 3);
      let be = r.nz(-3, 3);
      if (be === al) be = -al;
      const a0 = al + be;
      const a1 = al * r1 + be * r2;
      const S = r1 + r2;
      const Pp = -r1 * r2;
      const right = `$a_n = ${closed(al, r1, be, r2)}$`;
      return mcq({
        text: `$a_n = ${sum([[S, 'a_{n-1}'], [Pp, 'a_{n-2}']])}$, $a_0 = ${a0}$, $a_1 = ${a1}$. Kapalı formül hangisidir?`,
        right,
        wrong: four(right, [`$a_n = ${closed(be, r1, al, r2)}$`, `$a_n = ${closed(al, -r1, be, -r2)}$`, `$a_n = ${closed(al, r2, be, r1)}$`, `$a_n = ${closed(-al, r1, -be, r2)}$`, `$a_n = ${closed(a0, r1, a1, r2)}$`], [`$a_n = ${closed(al + 1, r1, be, r2)}$`, `$a_n = ${closed(al, r1, be + 1, r2)}$`]),
        sol: [`Karakteristik denklem: $${sum([[1, '\\lambda^2'], [-S, '\\lambda'], [-Pp, '']])} = 0$, kökler $${r1}$ ve $${r2}$`, `$a_n = \\alpha \\cdot ${pw(r1)} + \\beta \\cdot ${pw(r2)}$`, `$a_0$: $\\alpha + \\beta = ${a0}$. $a_1$: $${r1}\\alpha ${r2 < 0 ? '-' : '+'} ${Math.abs(r2) === 1 ? '' : Math.abs(r2)}\\beta = ${a1}$`, `$\\alpha = ${al}$, $\\beta = ${be}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Tekil değer ayrışımı
type M2 = [number, number, number, number];
/** the product of two 2×2 matrices */
const mm = (a: M2, b: M2): M2 => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3]];
const rot = (deg: number): M2 => {
  const t = (deg * Math.PI) / 180;
  return [Math.cos(t), -Math.sin(t), Math.sin(t), Math.cos(t)];
};

/** A = (2 k; 0 1): the unit circle, its image and the two half-axes σ₁u₁, σ₂u₂ */
function svdView(k: number): Plot {
  const A: M2 = [2, k, 0, 1];
  // AᵀA = (4 2k; 2k k²+1): its larger eigenvector is at angle θ
  const th = 0.5 * Math.atan2(4 * k, 4 - (k * k + 1));
  const v1: P2 = [Math.cos(th), Math.sin(th)];
  const v2: P2 = [-Math.sin(th), Math.cos(th)];
  return {
    t: 'plot',
    x: [-3.1, 3.1],
    y: [-1.9, 1.9],
    equal: true,
    tick: 1,
    curves: [ell([1, 0, 0, 1], 'dim', true), ell(A, 'acc')],
    segs: [arr(ap(A, v1), 'ok', 'σ₁'), arr(ap(A, v2), 'info', 'σ₂')],
  };
}

/** V = rotation by 30°, Σ = diag(2, 1/2), U = rotation by 60°: the matrix after s of the three moves (0 ≤ s ≤ 3) */
function svdStage(s: number): M2 {
  const Vt = rot(-30);
  if (s <= 1) return rot(-30 * s);
  if (s <= 2) {
    const f = s - 1;
    return mm([1 + f, 0, 0, 1 - 0.5 * f], Vt);
  }
  return mm(rot(60 * (s - 2)), mm([2, 0, 0, 0.5], Vt));
}

const sigmas = (k: number) => {
  const tr = 5 + k * k;
  const s1 = Math.sqrt((tr + Math.sqrt(tr * tr - 16)) / 2);
  const s2 = Math.sqrt((tr - Math.sqrt(tr * tr - 16)) / 2);
  return [s1, s2];
};

const svd: Lesson = {
  id: 'uni-svd',
  goal: 'Bir matrisin tekil değerlerini bulabilir, tekil değer ayrışımının geometrik anlamını açıklayabilir ve düşük ranklı yaklaşımla veri sıkıştırmayı hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Gri tonlu bir fotoğraf, $1000 \\times 1000$ sayıdan oluşan bir matristir: bir milyon sayı. Bu fotoğrafı çok daha az sayıyla, gözün fark etmeyeceği kadar yakın saklayabilir miyiz?\n\nYanıt, her matrisi en önemli "katmanlarına" ayıran bir ayrışımdan geçer.',
    },
    {
      k: 'explain',
      text: 'Her $2 \\times 2$ matris birim çemberi bir elipse götürür. Elipsin yarı eksen uzunluklarına matrisin **tekil değerleri** denir: $\\sigma_1 \\ge \\sigma_2 \\ge 0$ ("sigma").\n\nSürgü: $A = \\begin{pmatrix} 2 & k \\\\ 0 & 1 \\end{pmatrix}$. Kesik çizgi birim çember.',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: -2, max: 2, step: 0.5, value: 1 },
        view: (k) => svdView(k),
        caption: (k) => {
          const [s1, s2] = sigmas(k);
          return `$\\sigma_1 \\approx ${tex(Math.round(s1 * 100) / 100)}$, $\\sigma_2 \\approx ${tex(Math.round(s2 * 100) / 100)}$. Çarpımları $|\\det A| = 2$.`;
        },
      },
    },
    {
      k: 'explain',
      text: '**Tekil değer ayrışımı** (SVD): her $m \\times n$ gerçel $A$ matrisi $A = U\\Sigma V^T$ biçiminde yazılır. $U$ ve $V$ **ortogonal** matrislerdir (sütunları ortonormal: dönme ya da yansıma). $\\Sigma$ köşegendir ve köşegeninde $\\sigma_i$ durur. Geometri: döndür, eksenler boyunca ger, yine döndür.',
      rule: 'SVD: $A = U\\Sigma V^T$. Tekil değerler $\\sigma_i = \\sqrt{\\lambda_i(A^TA)}$, yani $A^TA$\'nın özdeğerlerinin karekökleri.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 3, step: 0.1, value: 0 },
        play: true,
        view: (t) => {
          const M = svdStage(t);
          const c = Math.cos(Math.PI / 6);
          const h = 0.5;
          return {
            t: 'plot',
            x: [-2.3, 2.3],
            y: [-2.1, 2.1],
            equal: true,
            tick: 1,
            curves: [ell([1, 0, 0, 1], 'dim', true), ell(M, 'acc')],
            segs: [arr(ap(M, [c, h]), 'ok', t < 0.05 ? 'v₁' : undefined), arr(ap(M, [-h, c]), 'info', t < 0.05 ? 'v₂' : undefined)],
          };
        },
        caption: (t) =>
          t < 1.05
            ? '$V^T$: $-30^\\circ$ döndür, $\\mathbf{v}_1, \\mathbf{v}_2$ eksenlere oturur.'
            : t < 2.05
              ? '$\\Sigma$: yatayda $2$, dikeyde $0{,}5$ kat ger.'
              : '$U$: $60^\\circ$ döndür. $\\sigma_1 = 2$, $\\sigma_2 = 0{,}5$.',
      },
    },
    {
      k: 'quiz',
      text: '$A = \\begin{pmatrix} 3 & 0 \\\\ 0 & -2 \\end{pmatrix}$ matrisinin tekil değerleri nelerdir?',
      options: ['$3$ ve $-2$', '$3$ ve $2$', '$9$ ve $4$', '$\\sqrt{3}$ ve $\\sqrt{2}$', '$5$ ve $1$'],
      answer: 1,
      why: '$A^TA = \\operatorname{diag}(9, 4)$: özdeğerler $9$ ve $4$, karekökleri $3$ ve $2$. Tekil değer hiçbir zaman negatif değildir; $-2$\'nin işareti $U$ ya da $V$\'deki bir yansımaya gider.',
    },
    {
      k: 'example',
      text: `$A = ${mat([[3, 0], [4, 5]])}$ matrisinin tekil değerlerini bul.`,
      lines: [
        `$A^TA = ${mat([[3, 4], [0, 5]])}${mat([[3, 0], [4, 5]])} = ${mat([[25, 20], [20, 25]])}$`,
        'Özdeğerler: $(25 - \\lambda)^2 = 400$, yani $\\lambda = 45$ ya da $\\lambda = 5$',
        '$\\sigma_1 = \\sqrt{45} = 3\\sqrt{5}$, $\\sigma_2 = \\sqrt{5}$',
        'Denetle: $\\sigma_1\\sigma_2 = 15 = |\\det A|$',
        'Neden $A^TA$? $\\|A\\mathbf{x}\\|^2 = \\mathbf{x}^TA^TA\\mathbf{x}$: uzama miktarını $A^TA$ ölçer.',
      ],
      viz: {
        t: 'plot',
        x: [-4, 4],
        y: [-7, 7],
        equal: true,
        tick: 2,
        curves: [ell([1, 0, 0, 1], 'dim', true), ell([3, 0, 4, 5], 'acc')],
        segs: [arr([3 / Math.SQRT2, 9 / Math.SQRT2], 'ok', 'σ₁ = 3√5'), arr([3 / Math.SQRT2, -1 / Math.SQRT2], 'info', 'σ₂ = √5')],
      },
    },
    {
      k: 'explain',
      text: 'SVD, $A$\'yı rank-1 katmanların toplamı olarak yazar: $A = \\sigma_1\\mathbf{u}_1\\mathbf{v}_1^T + \\sigma_2\\mathbf{u}_2\\mathbf{v}_2^T + \\dots$\n\nİlk $k$ katmanı tut: $A_k$. **Eckart–Young teoremi**: $A_k$, rankı en çok $k$ olan matrisler içinde $A$\'ya en yakın olandır. Hata $\\sigma_{k+1}$ kadardır.',
      rule: 'En iyi rank-$k$ yaklaşım: $A_k = \\sum_{i=1}^{k} \\sigma_i\\mathbf{u}_i\\mathbf{v}_i^T$; hata $\\|A - A_k\\| = \\sigma_{k+1}$.',
      viz: {
        t: 'table',
        head: ['$A$', '$\\sigma_1\\mathbf{u}_1\\mathbf{v}_1^T$', '$\\sigma_2\\mathbf{u}_2\\mathbf{v}_2^T$'],
        rows: [[`$${mat([[3, 0], [4, 5]])}$`, `$${mat([['\\frac{3}{2}', '\\frac{3}{2}'], ['\\frac{9}{2}', '\\frac{9}{2}']])}$`, `$${mat([['\\frac{3}{2}', '-\\frac{3}{2}'], ['-\\frac{1}{2}', '\\frac{1}{2}']])}$`]],
      },
    },
    {
      k: 'example',
      text: '$1000 \\times 1000$ bir fotoğrafı $k = 50$ katmanla saklarsan kaç sayı gerekir?',
      lines: [
        'Bir katman: $\\sigma_i$ (1 sayı), $\\mathbf{u}_i$ (1000 sayı), $\\mathbf{v}_i$ (1000 sayı)',
        'Katman başına $2001$ sayı',
        '$50$ katman: $50 \\cdot 2001 = 100\\,050$ sayı',
        'Asıl matris $1\\,000\\,000$ sayı: yaklaşık yüzde 10\'u yeterli.',
        'Fotoğraflarda tekil değerler hızla küçüldüğü için fark gözle zor seçilir.',
      ],
      viz: {
        t: 'chart',
        kind: 'bar',
        title: 'Saklanan sayı (bin)',
        data: [
          { label: 'Asıl matris', value: 1000 },
          { label: '50 katman', value: 100.05 },
        ],
      },
    },
    {
      k: 'input',
      text: '$600 \\times 400$ bir matris $k = 20$ katmanlı SVD yaklaşımıyla saklanıyor. Kaç sayı gerekir?',
      answer: 20020,
      hints: ['Bir katman: $1$ tekil değer, $600$ sayılık $\\mathbf{u}$ ve $400$ sayılık $\\mathbf{v}$.', 'Katman başına $1001$ sayı.'],
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [4, 6], D: [0, 6], E: [-1, 0], F: [-0.6, 0], G: [-0.6, 6], H: [-1, 6], I: [0, 6.6], J: [4, 6.6], K: [4, 7], L: [0, 7] },
        polys: [{ p: 'ABCD', dash: true, tone: 'dim' }, { p: 'EFGH', fill: 'acc', tone: 'acc' }, { p: 'IJKL', fill: 'info', tone: 'info' }],
        texts: [
          { at: [2, 3], s: '600 × 400', tone: 'dim' },
          { at: [-0.8, -0.6], s: 'u: 600', tone: 'acc' },
          { at: [2, 7.5], s: 'v: 400', tone: 'info' },
        ],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'],
        note: 'Bir katman: u, v ve bir σ.',
      },
      solution: '$20 \\cdot (600 + 400 + 1) = 20 \\cdot 1001 = 20\\,020$. Asıl matris $240\\,000$ sayıdır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Tekil değerler özdeğerlerle aynı değildir. Özdeğer negatif ya da karmaşık olabilir; tekil değer hep $\\ge 0$\'dır. Dikdörtgen matrisin özdeğeri yoktur ama tekil değeri vardır.\n\nYalnız simetrik ve pozitif özdeğerli matrislerde ikisi çakışır.\n\nTahtada $\\begin{pmatrix} 0 & -2 \\\\ 1 & 0 \\end{pmatrix}$: özdeğerler $\\pm i\\sqrt{2}$, tekil değerler $2$ ve $1$.',
      viz: {
        t: 'plot',
        x: [-2.5, 2.5],
        y: [-1.4, 1.4],
        equal: true,
        tick: 1,
        curves: [ell([1, 0, 0, 1], 'dim', true), ell([0, -2, 1, 0], 'acc')],
        segs: [arr([2, 0], 'ok', 'σ₁ = 2'), arr([0, 1], 'info', 'σ₂ = 1')],
      },
    },
    {
      k: 'quiz',
      text: 'Bir $4 \\times 4$ matrisin tekil değerleri $7$, $3$, $0$, $0$. Matrisin rankı kaçtır?',
      options: ['$4$', '$3$', '$2$', '$0$', '$10$'],
      answer: 2,
      why: 'Rank, sıfır olmayan tekil değer sayısıdır: $2$. Matris yalnız iki rank-1 katmanın toplamıdır. $4$, sıfırları da saymaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1873–1874',
      who: 'Eugenio Beltrami ve Camille Jordan',
      text: 'Beltrami 1873\'te, Jordan 1874\'te birbirinden bağımsız olarak kare matrisler için ayrışımı buldu.\n\nEckart ve Young 1936\'da en iyi düşük ranklı yaklaşım teoremini ispatladı. SVD\'yi bilgisayarda kararlı biçimde hesaplayan yöntemler 1960\'larda geliştirildi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Görüntü sıkıştırma ve gürültü temizleme: küçük tekil değerler çoğunlukla gürültüdür.\n- Öneri sistemleri: kullanıcı–film puan matrisi düşük ranklı bir matrisle yaklaşılarak boş puanlar tahmin edilir.\n- Veri analizinde temel bileşen analizi (PCA), veri matrisinin SVD\'sidir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $A = U\\Sigma V^T$: döndür, ger, döndür. Her matrisin SVD\'si vardır.\n- $\\sigma_i = \\sqrt{\\lambda_i(A^TA)} \\ge 0$; rank = sıfır olmayan $\\sigma$ sayısı.\n- İlk $k$ katman en iyi rank-$k$ yaklaşımdır; $k(m + n + 1)$ sayı ister.\n\nKarıştırma: **tekil değer** ile **özdeğer** farklıdır.',
      viz: {
        t: 'plot',
        x: [-2.2, 2.2],
        y: [-1.6, 2],
        equal: true,
        tick: 1,
        curves: [ell([1, 0, 0, 1], 'dim', true), ell([1, 1, 1, 1], 'acc', false, 'rank 1: σ₂ = 0, elips ezilir')],
        segs: [arr([Math.SQRT2, Math.SQRT2], 'ok', 'σ₁ = 2')],
      },
    },
  ],
  gens: [
    // the largest singular value
    (r, lv) => {
      if (lv === 1) {
        const a = r.nz(-9, 9);
        let b = r.nz(-9, 9);
        if (Math.abs(b) === Math.abs(a)) b = b > 0 ? b - 1 || 2 : b + 1 || -2;
        const swap = r.bool();
        const A = swap ? [[0, a], [b, 0]] : [[a, 0], [0, b]];
        const ans = Math.max(Math.abs(a), Math.abs(b));
        return numQ({
          text: `$A = ${mat(A)}$ matrisinin en büyük tekil değeri kaçtır?`,
          ans,
          wrong: [Math.max(a, b) === ans ? Math.abs(a) + Math.abs(b) : Math.max(a, b), ans * ans, Math.abs(a) + Math.abs(b), Math.min(Math.abs(a), Math.abs(b))],
          sol: [`$A^TA = ${mat([[A[0][0] ** 2 + A[1][0] ** 2, 0], [0, A[0][1] ** 2 + A[1][1] ** 2]])}$`, `Tekil değerler: $${Math.abs(a)}$ ve $${Math.abs(b)}$ (her zaman $\\ge 0$)`, `En büyük: $${ans}$`],
        });
      }
      const [x, y, h] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [4, 3, 5], [8, 6, 10]] as const);
      if (lv === 2) {
        const sg = r.pick([1, -1]);
        const A = [[x, -sg * y], [sg * y, x]];
        return numQ({
          text: `$A = ${mat(A)}$ matrisinin en büyük tekil değeri kaçtır?`,
          ans: h,
          wrong: [x + y, h * h, x, y],
          sol: [`$A^TA = ${mat([[h * h, 0], [0, h * h]])}$`, `İki tekil değer de $\\sqrt{${h * h}} = ${h}$: $A$, $${h}$ ile ölçekleme ve bir dönmedir.`],
        });
      }
      // a rank-1 matrix u v^T
      const [c, d, e] = r.pick([[3, 4, 5], [1, 0, 1], [0, 1, 1], [4, 3, 5], [6, 8, 10]] as const);
      const A = [
        [x * c, x * d],
        [y * c, y * d],
      ];
      return numQ({
        text: `$A = ${mat(A)}$ matrisinin en büyük tekil değeri kaçtır? (İpucu: $A = \\mathbf{u}\\mathbf{v}^T$ biçiminde.)`,
        ans: h * e,
        wrong: [h * e * h * e, x * c + y * d, h + e, Math.max(...A.flat())],
        sol: [`$A = \\mathbf{u}\\mathbf{v}^T$, $\\mathbf{u} = (${x}, ${y})$, $\\mathbf{v} = (${c}, ${d})$: rank $1$`, `Tek sıfırdan farklı tekil değer $\\|\\mathbf{u}\\| \\, \\|\\mathbf{v}\\| = ${h} \\cdot ${e}$`, `$\\sigma_1 = ${h * e}$`],
      });
    },
    // storage of a low-rank approximation
    (r, lv) => {
      const m = r.pick([200, 300, 400, 500, 600, 800, 1000]);
      const n = r.pick([100, 200, 300, 400, 500].filter((x) => x <= m));
      const k = r.pick([5, 10, 20, 25, 40, 50]);
      if (lv === 1)
        return numQ({
          text: `$${m} \\times ${n}$ bir matris $k = ${k}$ katmanlı SVD yaklaşımıyla saklanıyor. Kaç sayı gerekir?`,
          ans: k * (m + n + 1),
          wrong: [k * (m + n), k * m * n, m * n, k * m],
          sol: ['Bir katman: $1$ tekil değer, $\\mathbf{u}$ ve $\\mathbf{v}$.', `Katman başına $${m} + ${n} + 1 = ${m + n + 1}$ sayı`, `Toplam: $${k} \\cdot ${m + n + 1} = ${tex(k * (m + n + 1))}$`],
        });
      if (lv === 2) {
        const N = r.pick([100, 200, 400, 500]);
        return numQ({
          text: `$${N} \\times ${N}$ bir görüntü kaç katmana kadar SVD ile saklanırsa, saklanan sayı asıl matristen **az** olur? En büyük $k$\'yi bul.`,
          ans: Math.floor((N * N - 1) / (2 * N + 1)),
          wrong: [N / 2, N, Math.floor((N * N - 1) / (2 * N + 1)) - 1, N / 2 + 1, 2 * N],
          sol: [`$k(2 \\cdot ${N} + 1) < ${N}^2$`, `$k < \\frac{${N * N}}{${2 * N + 1}} \\approx ${tex(Math.round((N * N * 100) / (2 * N + 1)) / 100)}$`, `En büyük $k = ${Math.floor((N * N - 1) / (2 * N + 1))}$`],
        });
      }
      const sig = [r.int(40, 60)];
      for (let i = 1; i < 7; i++) sig.push(Math.max(1, Math.floor(sig[i - 1] / r.pick([2, 3]))));
      const eps = r.int(2, 9);
      let kk = 0;
      while (kk < sig.length && sig[kk] > eps) kk++;
      return numQ({
        text: `Bir matrisin tekil değerleri $${sig.join(', ')}$ (devamı daha küçük). $\\|A - A_k\\| = \\sigma_{k+1} \\le ${eps}$ olması için en az kaç katman ($k$) gerekir?`,
        ans: kk,
        wrong: [kk + 1, kk - 1 >= 0 ? kk - 1 : kk + 2, sig.filter((x) => x >= eps).length + 1, eps],
        sol: ['Hata, ilk atılan tekil değerdir: $\\sigma_{k+1}$.', `$${eps}$\'den büyük olmayan ilk tekil değer: $\\sigma_{${kk + 1}} = ${sig[kk]}$`, `Öyleyse $k = ${kk}$`],
      });
    },
    // rank, determinant and error from the singular values
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(3, 6);
        const rk = r.int(1, n - 1);
        const sig = Array.from({ length: n }, (_, i) => (i < rk ? r.int(2, 20) : 0)).sort((a, b) => b - a);
        return numQ({
          text: `Bir $${n} \\times ${n}$ matrisin tekil değerleri $${sig.join(', ')}$. Rankı kaçtır?`,
          ans: rk,
          wrong: [n, n - rk, sig[0], rk + 1],
          sol: ['Rank, sıfırdan farklı tekil değer sayısıdır.', `Sıfır olmayanlar: $${sig.filter((x) => x).join(', ')}$`, `Rank $= ${rk}$`],
        });
      }
      if (lv === 2) {
        const s = [r.int(2, 9), r.int(1, 6)].sort((a, b) => b - a);
        return numQ({
          text: `Bir $2 \\times 2$ matrisin tekil değerleri $${s[0]}$ ve $${s[1]}$. $|\\det A|$ kaçtır?`,
          ans: s[0] * s[1],
          wrong: [s[0] + s[1], s[0] * s[0] * s[1] * s[1], s[0] - s[1], s[0]],
          sol: ['$|\\det A| = |\\det U| \\cdot \\det \\Sigma \\cdot |\\det V^T|$ ve ortogonal matrisin determinantı $\\pm 1$.', `$|\\det A| = \\sigma_1\\sigma_2 = ${s[0] * s[1]}$`],
        });
      }
      const s = [r.int(20, 40), r.int(8, 19), r.int(3, 7), r.int(1, 2)];
      const k = r.int(1, 3);
      return numQ({
        text: `Bir matrisin tekil değerleri $${s.join(', ')}$. En iyi rank-$${k}$ yaklaşım $A_{${k}}$ için $\\|A - A_{${k}}\\|$ (en büyük uzama ölçüsüyle) kaçtır?`,
        ans: s[k],
        wrong: [s[k - 1], s[k + 1] ?? s[k] + 1, s.slice(k).reduce((a, b) => a + b, 0), s[0] - s[k - 1] || s[0]],
        sol: [`Eckart–Young: hata, atılan en büyük tekil değerdir.`, `İlk $${k}$ katman tutuldu; ilk atılan $\\sigma_{${k + 1}} = ${s[k]}$`, `$\\|A - A_{${k}}\\| = ${s[k]}$`],
      });
    },
  ],
};

export default [vektorUzayi, tabanBoyut, lineerDonusum, gramSchmidt, kosegen, svd] satisfies Lesson[];
