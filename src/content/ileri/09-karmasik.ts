// İleri · Karmaşık sayılar ve zeta
import type { Lesson, Tone, Visual } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, gcd, tex, tr } from '../../core/num';

type V = Exclude<Visual, { t: 'dyn' }>;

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
const mod = (a: number, n: number) => ((a % n) + n) % n;
const round = (x: number, d = 4) => Math.round(x * 10 ** d) / 10 ** d;
/** a number in a formula, in brackets when negative */
const P = (x: number) => (x < 0 ? `(${x})` : `${x}`);
const deg = (x: number) => `$${x}^\\circ$`;
/** an exact value of cos or sin at a multiple of 30° */
const exact = (v: number): string => {
  const a = Math.abs(v);
  const s = v < 0 ? '-' : '';
  if (a < 1e-9) return '0';
  if (Math.abs(a - 1) < 1e-9) return `${s}1`;
  if (Math.abs(a - 0.5) < 1e-9) return `${s}\\frac{1}{2}`;
  return `${s}\\frac{\\sqrt{3}}{2}`;
};
/** cos θ + i sin θ as a + bi, θ in degrees (a multiple of 30 or 90) */
const cisStr = (d: number): string => {
  const t = (mod(d, 360) * Math.PI) / 180;
  const re = round(Math.cos(t), 9);
  const im = round(Math.sin(t), 9);
  const reS = exact(re);
  const imAbs = Math.abs(im);
  const imBody = Math.abs(imAbs - 1) < 1e-9 ? 'i' : `${exact(imAbs)}i`;
  if (imAbs < 1e-9) return `$${reS}$`;
  if (Math.abs(re) < 1e-9) return `$${im < 0 ? '-' : ''}${imBody}$`;
  return `$${reS} ${im < 0 ? '-' : '+'} ${imBody}$`;
};
/** θ = k·π/d in radians as LaTeX */
const piTex = (k: number, d: number): string => {
  const g = gcd(Math.abs(k), d);
  const n = k / g;
  const m = d / g;
  if (n === 0) return '0';
  const top = `${n < 0 ? '-' : ''}${Math.abs(n) === 1 ? '' : Math.abs(n)}\\pi`;
  return m === 1 ? top : `${n < 0 ? '-' : ''}\\frac{${Math.abs(n) === 1 ? '' : Math.abs(n)}\\pi}{${m}}`;
};
/** points on the unit circle: the n-th roots of unity */
const rootsGeo = (n: number): V => {
  const pts: Record<string, [number, number]> = { O: [0, 0], X: [1.4, 0], Y: [0, 1.4], U: [-1.4, 0], W: [0, -1.4] };
  for (let k = 0; k < n; k++) pts[`P${k}`] = [round(Math.cos((2 * Math.PI * k) / n)), round(Math.sin((2 * Math.PI * k) / n))];
  const shape = Array.from({ length: n }, (_, k) => `P${k}`).join('');
  return {
    t: 'geo',
    pts,
    circles: [{ c: 'O', r: 1, tone: 'dim', dash: true }],
    polys: n >= 3 ? [{ p: shape, fill: 'acc' }] : [],
    segs: [{ s: 'UX', tone: 'dim', arrow: true }, { s: 'WY', tone: 'dim', arrow: true }, ...(n === 2 ? [{ s: 'P0P1', tone: 'acc' as const }] : [])],
    texts: [{ at: [1.25, 0.12], s: '1' }],
    hide: ['O', 'X', 'Y', 'U', 'W'],
    noName: Array.from({ length: n }, (_, k) => `P${k}`),
  };
};
const phi = (n: number): number => {
  let c = 0;
  for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) c++;
  return c;
};
/** complex numbers as [re, im] */
type C = [number, number];
const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cpow = (a: C, n: number): C => {
  let out: C = [1, 0];
  for (let k = 0; k < n; k++) out = cmul(out, a);
  return out;
};

// ---------------------------------------------------------------- complex plane drawings
const TAU = 2 * Math.PI;
type Curve = NonNullable<Extract<V, { t: 'plot' }>['curves']>[number];
/** an arc of the circle of radius r around 0, from angle a to angle b (radians) */
const arc = (r: number, a: number, b: number, tone: Tone = 'dim', dash = false, arrow = false): Curve => ({ p: (t) => [r * Math.cos(t), r * Math.sin(t)], t: [a, b], tone, dash, arrow });
const unitC = arc(1, 0, TAU, 'dim', true);
/** a + bi in LaTeX, rounded to d decimals */
const cTex = (re: number, im: number, d = 2): string => {
  const a = round(re, d);
  const b = round(im, d);
  const bs = Math.abs(b) === 1 ? 'i' : `${tex(Math.abs(b))}i`;
  if (b === 0) return tex(a);
  if (a === 0) return `${b < 0 ? '-' : ''}${bs}`;
  return `${tex(a)} ${b < 0 ? '-' : '+'} ${bs}`;
};
/** partial sums of the Taylor series of e^{iπ}: S_0 = 0, S_1 = 1, S_2 = 1 + iπ, ... */
const eulerSums = (): C[] => {
  const out: C[] = [[0, 0]];
  let term: C = [1, 0];
  for (let k = 0; k < 9; k++) {
    const last = out[out.length - 1];
    out.push([last[0] + term[0], last[1] + term[1]]);
    term = cmul(term, [0, Math.PI / (k + 1)]);
  }
  return out;
};

// ---------------------------------------------------------------- Kutupsal biçim ve Euler formülü
/** points with a known argument: [re, im, argument], √3 written as 's' */
const ARGS: [string, string, number][] = [
  ['1', '1', 45], ['-1', '1', 135], ['-1', '-1', 225], ['1', '-1', 315],
  ['0', '1', 90], ['-1', '0', 180], ['0', '-1', 270],
  ['s', '1', 30], ['1', 's', 60], ['-s', '1', 150], ['-1', 's', 120], ['-s', '-1', 210], ['-1', '-s', 240], ['1', '-s', 300], ['s', '-1', 330],
];
const partTex = (p: string, k: number, imag: boolean): string => {
  const neg = p.startsWith('-');
  const body = p.replace('-', '');
  if (body === '0') return '';
  const core = body === 's' ? `${k === 1 ? '' : k}\\sqrt{3}` : `${k}`;
  const withI = imag ? (body === '1' && k === 1 ? 'i' : `${core}i`) : core;
  return `${neg ? '-' : ''}${withI}`;
};
const zTex = (re: string, im: string, k: number): string => {
  const a = partTex(re, k, false);
  const b = partTex(im, k, true);
  if (!a) return b;
  if (!b) return a;
  return `${a} ${b.startsWith('-') ? '- ' + b.slice(1) : '+ ' + b}`;
};

const kutupsal: Lesson = {
  id: 'ileri-kutupsal',
  goal: 'Bir karmaşık sayıyı uzunluk ve açıyla yazabilir, çarpımda uzunlukların çarpılıp açıların toplandığını ispatlayabilir ve $e^{i\\theta} = \\cos\\theta + i\\sin\\theta$ formülünü kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$1$\'i $i$ ile çarp, çıkanı yine $i$ ile çarp: $1 \\to i \\to -1 \\to -i \\to 1$.\n\nDört çarpmada başa döndün. Noktaları düzleme koyunca bir şey görünür: $i$ ile çarpmak, sayıyı $90^\\circ$ döndürmek gibi davranıyor. Neden?',
      viz: {
        t: 'dyn',
        param: { label: 'Çarpma sayısı', min: 0, max: 8, value: 0 },
        play: true,
        view: (k) => {
          const Q: [number, number, string][] = [[1, 0, '1'], [0, 1, 'i'], [-1, 0, '−1'], [0, -1, '−i']];
          const [x, y] = Q[k % 4];
          return {
            t: 'plot',
            x: [-1.45, 1.45],
            y: [-1.45, 1.45],
            equal: true,
            hideNums: ['x', 'y'],
            curves: [unitC, ...(k > 0 ? [arc(1, ((k - 1) * Math.PI) / 2, (k * Math.PI) / 2, 'acc', false, true)] : [])],
            segs: [{ a: [0, 0], b: [x, y], tone: 'acc' }],
            pts: Q.map(([px, py, s], j) => ({ x: px, y: py, label: s, tone: j === k % 4 ? ('acc' as const) : ('dim' as const) })),
          };
        },
        caption: (k) => (k === 0 ? '$i^0 = 1$: başlangıç noktası.' : `$i^{${k}} = ${['1', 'i', '-1', '-i'][k % 4]}$: $${k}$ kez çarptın, toplam $${90 * k}^\\circ$ döndün.`),
      },
    },
    {
      k: 'explain',
      text: '$a + bi$ sayısını düzlemde $(a, b)$ noktası olarak çiz: **karmaşık düzlem**. Yatay eksen gerçel, dikey eksen sanal kısımdır.\n\nNoktanın orijine uzaklığı $r = |z| = \\sqrt{a^2 + b^2}$, pozitif gerçel eksenle açısı $\\theta$ (**argüman**). Öyleyse $a = r\\cos\\theta$, $b = r\\sin\\theta$.',
      viz: { t: 'geo', pts: { O: [0, 0], Z: [3, 4], A: [3, 0], X: [4.5, 0] }, segs: [{ s: 'OZ', label: 'r', tone: 'acc' }, { s: 'ZA', dash: true, label: 'b' }, { s: 'OA', label: 'a' }], angles: [{ a: 'XOZ', label: 'θ' }], rights: ['OAZ'], hide: ['O', 'A', 'X'], axes: true },
      rule: 'Kutupsal biçim: $z = r(\\cos\\theta + i\\sin\\theta)$; $r = \\sqrt{a^2 + b^2}$ uzunluk, $\\theta$ argüman.',
    },
    {
      k: 'quiz',
      text: '$z = 3 + 4i$ ise $|z|$ kaçtır?',
      viz: { t: 'geo', pts: { O: [0, 0], Z: [3, 4], A: [3, 0] }, segs: [{ s: 'OZ', label: '?', tone: 'warn' }, { s: 'ZA', dash: true, label: '4' }, { s: 'OA', label: '3' }], rights: ['OAZ'], hide: ['O', 'A'], axes: true },
      options: ['$7$', '$25$', '$5$', '$\\sqrt{7}$', '$1$'],
      answer: 2,
      why: '$\\sqrt{3^2 + 4^2} = \\sqrt{25} = 5$. $7$, $a$ ile $b$\'yi toplamaktan; $25$ karekök almayı unutmaktan gelir.',
    },
    {
      k: 'explain',
      text: 'İki karmaşık sayıyı çarpınca **uzunluklar çarpılır, açılar toplanır**. Sürgüde $w = 2 + i$ sabit; onu uzunluğu $1$, açısı $\\theta$ olan sayıyla çarpıyoruz. $w$ boyunu korur, yalnız $\\theta$ kadar döner.',
      viz: {
        t: 'dyn',
        param: { label: 'θ', min: 0, max: 360, step: 15, value: 90, unit: '°' },
        view: (t) => {
          const c = Math.cos((t * Math.PI) / 180);
          const s = Math.sin((t * Math.PI) / 180);
          return { t: 'geo', pts: { O: [0, 0], W: [2, 1], Z: [round(2 * c - s), round(2 * s + c)] }, segs: [{ s: 'OW', tone: 'dim', arrow: true }, { s: 'OZ', tone: 'acc', arrow: true }], circles: [{ c: 'O', r: 2.236, tone: 'dim', dash: true }], hide: ['O'], axes: true };
        },
        caption: (t) => `$|zw| = |w| = \\sqrt{5}$; $zw$, $w$\'nin $${t}^\\circ$ dönmüş hâli.`,
      },
      rule: 'Çarpım: $r_1(\\cos\\alpha + i\\sin\\alpha) \\cdot r_2(\\cos\\beta + i\\sin\\beta) = r_1r_2(\\cos(\\alpha + \\beta) + i\\sin(\\alpha + \\beta))$.',
    },
    {
      k: 'example',
      text: 'İspat: $(\\cos\\alpha + i\\sin\\alpha)(\\cos\\beta + i\\sin\\beta) = \\cos(\\alpha + \\beta) + i\\sin(\\alpha + \\beta)$.',
      lines: [
        'Çarpımı dağıt: $\\cos\\alpha\\cos\\beta + i\\cos\\alpha\\sin\\beta + i\\sin\\alpha\\cos\\beta + i^2\\sin\\alpha\\sin\\beta$',
        '$i^2 = -1$: gerçel kısım $\\cos\\alpha\\cos\\beta - \\sin\\alpha\\sin\\beta$',
        'Toplam formülü: bu tam olarak $\\cos(\\alpha + \\beta)$',
        'Sanal kısım $\\sin\\alpha\\cos\\beta + \\cos\\alpha\\sin\\beta = \\sin(\\alpha + \\beta)$',
        'Uzunluklar da gelirse $r_1$ ve $r_2$ öne çıkar ve çarpılır. İspat bitti.',
        'Sonuç (De Moivre): $(r(\\cos\\theta + i\\sin\\theta))^n = r^n(\\cos n\\theta + i\\sin n\\theta)$',
      ],
    },
    {
      k: 'input',
      text: '$(1 + i)^8$ kaçtır? (İpucu: $1 + i$\'nin uzunluğu $\\sqrt{2}$, açısı $45^\\circ$.)',
      answer: 16,
      viz: {
        t: 'plot',
        x: [-0.6, 1.8],
        y: [-0.6, 1.5],
        equal: true,
        tick: 1,
        curves: [arc(0.45, 0, Math.PI / 4, 'info')],
        segs: [{ a: [0, 0], b: [1, 1], tone: 'acc', arrow: true, label: '√2' }, { a: [1, 0], b: [1, 1], tone: 'dim', dash: true }],
        pts: [{ x: 1, y: 1, label: '1 + i', tone: 'acc' }],
        texts: [{ at: [0.62, 0.2], s: '45°', tone: 'info' }],
      },
      hints: ['Uzunluk: $(\\sqrt{2})^8$', 'Açı: $8 \\cdot 45^\\circ = 360^\\circ$'],
      solution: 'Uzunluk $(\\sqrt{2})^8 = 2^4 = 16$, açı $360^\\circ$, yani pozitif gerçel eksen. $(1 + i)^8 = 16$.',
    },
    {
      k: 'explain',
      text: 'Açılar toplanıyor, uzunluklar çarpılıyor: üstel fonksiyon gibi ($a^x a^y = a^{x+y}$). Euler bunu bir formüle döktü ($\\theta$ radyan): $e^{i\\theta} = \\cos\\theta + i\\sin\\theta$.\n\nBöylece $z = re^{i\\theta}$ yazılır. $\\theta = \\pi$ koyunca matematiğin beş temel sayısı tek eşitlikte buluşur.',
      viz: {
        t: 'dyn',
        param: { label: '$k$, açı $\\theta = \\frac{k\\pi}{5}$', min: 0, max: 10, value: 1 },
        play: true,
        view: (k) => {
          const th = (k * Math.PI) / 5;
          const c = round(Math.cos(th));
          const s = round(Math.sin(th));
          return {
            t: 'plot',
            x: [-1.3, 1.3],
            y: [-1.3, 1.3],
            equal: true,
            tick: 1,
            curves: [unitC, ...(k > 0 ? [arc(0.25, 0, th, 'dim')] : [])],
            segs: [
              ...(Math.abs(c) > 0.01 ? [{ a: [0, 0] as [number, number], b: [c, 0] as [number, number], tone: 'info' as const }] : []),
              ...(Math.abs(s) > 0.01 ? [{ a: [c, 0] as [number, number], b: [c, s] as [number, number], tone: 'vio' as const, dash: true }] : []),
              { a: [0, 0], b: [c, s], tone: 'acc', arrow: true },
            ],
            texts: [{ at: [-1.05, 1.15], s: 'cos θ', tone: 'info' }, { at: [-1.05, 0.95], s: 'sin θ', tone: 'vio' }],
          };
        },
        caption: (k) => (k === 5 ? '$\\theta = \\pi$: $e^{i\\pi} = -1$, yani $e^{i\\pi} + 1 = 0$.' : `$\\theta = ${piTex(k, 5)}$: $e^{i\\theta} ${k % 5 ? '\\approx' : '='} ${cTex(Math.cos((k * Math.PI) / 5), Math.sin((k * Math.PI) / 5))}$`),
      },
      rule: 'Euler formülü: $e^{i\\theta} = \\cos\\theta + i\\sin\\theta$ ($\\theta$ radyan). Özel durum: $e^{i\\pi} + 1 = 0$.',
    },
    {
      k: 'example',
      text: 'İspat taslağı: Taylor serisinde $x = i\\theta$ koy. Tahtada $\\theta = \\pi$: terimleri uç uca ekleyince toplam $-1$\'e sarılarak yaklaşır.',
      viz: (() => {
        const S = eulerSums();
        return {
          t: 'plot',
          x: [-4.4, 1.6],
          y: [-2.5, 3.6],
          equal: true,
          tick: 1,
          segs: S.slice(1).map((b, k) => ({ a: S[k], b, tone: 'acc' as const, arrow: true })),
          pts: [{ x: -1, y: 0, tone: 'ok' }],
          texts: [{ at: [-1.45, -0.45], s: '−1', tone: 'ok' }],
        } satisfies V;
      })(),
      lines: [
        '$e^x = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\frac{x^4}{4!} + \\dots$',
        '$i$\'nin kuvvetleri dörtlü döngü yapar: $i, -1, -i, 1, i, \\dots$',
        '$e^{i\\theta} = 1 + i\\theta - \\frac{\\theta^2}{2!} - i\\frac{\\theta^3}{3!} + \\frac{\\theta^4}{4!} + \\dots$',
        'Gerçel terimler: $1 - \\frac{\\theta^2}{2!} + \\frac{\\theta^4}{4!} - \\dots = \\cos\\theta$',
        'Sanal terimler: $i(\\theta - \\frac{\\theta^3}{3!} + \\frac{\\theta^5}{5!} - \\dots) = i\\sin\\theta$',
        '$\\theta = \\pi$: $e^{i\\pi} = \\cos\\pi + i\\sin\\pi = -1$.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$e^{i\\theta}$ formülünde $\\theta$ **radyandır**: $e^{i \\cdot 180}$ yazma, $e^{i\\pi}$ yaz.\n\nAçı tek değildir: $\\theta$ ile $\\theta + 2\\pi$ aynı noktayı verir. Bu yüzden argüman çoğunlukla $0$ ile $2\\pi$ (ya da $0^\\circ$ ile $360^\\circ$) arasında seçilir.',
      viz: (() => {
        const th = Math.PI / 3;
        const T = th + TAU;
        return {
          t: 'plot',
          x: [-1.4, 1.4],
          y: [-1.4, 1.4],
          equal: true,
          hideNums: ['x', 'y'],
          curves: [unitC, arc(0.25, 0, th, 'info'), { p: (t) => [(0.4 + (0.5 * t) / T) * Math.cos(t), (0.4 + (0.5 * t) / T) * Math.sin(t)], t: [0, T], tone: 'vio', arrow: true }],
          segs: [{ a: [0, 0], b: [round(Math.cos(th)), round(Math.sin(th))], tone: 'acc' }],
          pts: [{ x: round(Math.cos(th)), y: round(Math.sin(th)), tone: 'acc' }],
          texts: [{ at: [0.42, 0.12], s: 'θ', tone: 'info' }, { at: [-0.95, -1.15], s: 'θ + 2π', tone: 'vio' }],
        } satisfies V;
      })(),
    },
    {
      k: 'quiz',
      text: '$e^{i\\pi/2}$ kaçtır?',
      options: ['$-1$', '$i$', '$1$', '$-i$', '$\\frac{\\pi}{2}i$'],
      answer: 1,
      why: '$\\cos\\frac{\\pi}{2} + i\\sin\\frac{\\pi}{2} = 0 + i \\cdot 1 = i$: $90^\\circ$ dönme. $-1$, $e^{i\\pi}$\'dir; $\\frac{\\pi}{2}i$ ise üssün kendisidir, değeri değil.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1748',
      who: 'Leonhard Euler',
      text: 'Euler, *Introductio* kitabında üstel fonksiyon ile trigonometriyi bağlayan formülü verdi: $e^{ix} = \\cos x + i\\sin x$.\n\nKarmaşık sayıları düzlemde nokta olarak çizme fikri ise yaklaşık 50 yıl sonra Wessel ve Argand ile yaygınlaştı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Elektrik mühendisleri alternatif akımı $Ve^{i\\omega t}$ biçiminde yazar (onlar $i$ yerine $j$ der); devre hesabı çarpma ve toplamaya iner.\n- Ses ve görüntü işleme (MP3, JPEG) sinyali $e^{i\\theta}$ dalgalarına ayırır.\n- Kuantum mekaniğinde dalga fonksiyonları $e^{i\\theta}$ çarpanları taşır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $z = a + bi = r(\\cos\\theta + i\\sin\\theta) = re^{i\\theta}$.\n- Çarpımda uzunluklar çarpılır, açılar toplanır. İspat: toplam formülleri.\n- $e^{i\\theta} = \\cos\\theta + i\\sin\\theta$; $e^{i\\pi} + 1 = 0$.\n\nKarıştırma: $|z|$ uzunluktur, $\\theta$ açıdır; $|z| = a + b$ değildir.',
      viz: (() => {
        const [a, b] = [(20 * Math.PI) / 180, (45 * Math.PI) / 180];
        const tip = (t: number, r = 1): [number, number] => [round(r * Math.cos(t)), round(r * Math.sin(t))];
        return {
          t: 'plot',
          x: [-0.2, 1.3],
          y: [-0.2, 1.25],
          equal: true,
          hideNums: ['x', 'y'],
          curves: [arc(1, 0, Math.PI / 2, 'dim', true), arc(0.3, 0, a, 'info'), arc(0.45, 0, b, 'vio'), arc(0.6, 0, a + b, 'acc')],
          segs: [{ a: [0, 0], b: tip(a), tone: 'info', arrow: true }, { a: [0, 0], b: tip(b), tone: 'vio', arrow: true }, { a: [0, 0], b: tip(a + b), tone: 'acc', arrow: true }],
          texts: [{ at: tip(a, 1.13), s: 'α = 20°', tone: 'info' }, { at: tip(b, 1.13), s: 'β = 45°', tone: 'vio' }, { at: tip(a + b, 1.13), s: 'α + β = 65°', tone: 'acc' }],
        } satisfies V;
      })(),
    },
  ],
  gens: [
    // modulus and argument
    (r, lv) => {
      if (lv === 1) {
        const [a0, b0, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25], [20, 21, 29]] as [number, number, number][]);
        const sw = r.bool();
        const a = (sw ? b0 : a0) * (r.bool() ? 1 : -1);
        const b = (sw ? a0 : b0) * (r.bool() ? 1 : -1);
        return numQ({
          text: `$z = ${a} ${b < 0 ? '-' : '+'} ${Math.abs(b)}i$ ise $|z|$ kaçtır?`,
          ans: c,
          wrong: [Math.abs(a) + Math.abs(b), c * c, Math.abs(a + b), c + 1],
          sol: [`$|z| = \\sqrt{${P(a)}^2 + ${P(b)}^2} = \\sqrt{${a * a + b * b}}$`, `$|z| = ${c}$`],
        });
      }
      const [re, im, th] = r.pick(ARGS);
      const k = r.int(1, 4);
      if (lv === 2)
        return numQ({
          text: `$z = ${zTex(re, im, k)}$ sayısının argümanı ($0^\\circ$ ile $360^\\circ$ arası) kaç derecedir?`,
          ans: th,
          fmt: (x) => deg(x),
          wrong: [mod(180 - th, 360), mod(th + 180, 360), mod(90 - th, 360), mod(360 - th, 360)],
          sol: [`$z$, düzlemde $(${partTex(re, k, false) || 0}, ${partTex(im, k, false) || 0})$ noktasıdır${re.includes('s') || im.includes('s') ? ' ($\\sqrt{3} \\approx 1{,}73$)' : ''}.`, `Bölgesine ve $\\tan\\theta = \\frac{b}{a}$ değerine bak.`, `Argüman: $${th}^\\circ$`],
        });
      const n = r.int(2, 6);
      const ans = mod(n * th, 360);
      return numQ({
        text: `$z = ${zTex(re, im, k)}$ ise $z^{${n}}$ sayısının argümanı ($0^\\circ$ ile $360^\\circ$ arası) kaç derecedir?`,
        ans,
        fmt: (x) => deg(x),
        wrong: [mod(th + n, 360), mod(ans + 180, 360), mod(360 - ans, 360), th],
        sol: [`$z$\'nin argümanı $${th}^\\circ$.`, `Kuvvette açılar toplanır: $${n} \\cdot ${th}^\\circ = ${n * th}^\\circ$`, n * th >= 360 ? `$360^\\circ$\'nin katlarını at: $${ans}^\\circ$` : `Argüman: $${ans}^\\circ$`],
      });
    },
    // De Moivre
    (r, lv) => {
      if (lv === 1) {
        const rr = r.int(2, 3);
        const n = r.int(2, 5);
        const t = r.pick([20, 30, 40, 50, 70]);
        return numQ({
          text: `$z = ${rr}(\\cos ${t}^\\circ + i\\sin ${t}^\\circ)$ ise $|z^{${n}}|$ kaçtır?`,
          ans: rr ** n,
          wrong: [rr * n, rr ** n * n, rr + n, rr ** (n - 1)],
          sol: [`Kuvvette uzunluklar çarpılır: $|z^{${n}}| = ${rr}^{${n}}$`, `$= ${rr ** n}$ (açı $${n * t}^\\circ$ olur ama uzunluğu etkilemez).`],
        });
      }
      if (lv === 2) {
        const m = r.int(1, 3);
        const sgn = r.pick([1, -1]);
        const ans = (-4) ** m;
        return numQ({
          text: `$(1 ${sgn < 0 ? '-' : '+'} i)^{${4 * m}}$ kaçtır?`,
          ans,
          wrong: [-ans, 2 ** (4 * m), 2 ** (2 * m) * 2, 4 * m],
          positive: false,
          sol: [`$|1 ${sgn < 0 ? '-' : '+'} i| = \\sqrt{2}$, açı $${sgn < 0 ? '315' : '45'}^\\circ$`, `Uzunluk: $(\\sqrt{2})^{${4 * m}} = 2^{${2 * m}} = ${2 ** (2 * m)}$`, `Açı: $${4 * m} \\cdot ${sgn < 0 ? 315 : 45}^\\circ = ${4 * m * (sgn < 0 ? 315 : 45)}^\\circ$, yani $${m % 2 ? 180 : 0}^\\circ$`, `Sonuç: $${ans}$`],
        });
      }
      const m = r.int(1, 3);
      const neg = r.bool();
      const ans = neg ? 2 ** (3 * m) : 2 ** (3 * m) * (-1) ** m;
      const t = neg ? 120 : 60;
      return numQ({
        text: `$(${neg ? '-1' : '1'} + \\sqrt{3}i)^{${3 * m}}$ kaçtır?`,
        ans,
        wrong: [-ans, 4 ** (3 * m) * Math.sign(ans), 2 ** (3 * m - 1) * Math.sign(ans), 6 * m],
        positive: false,
        sol: [`Uzunluk $\\sqrt{1 + 3} = 2$, açı $${t}^\\circ$.`, `Uzunluk: $2^{${3 * m}} = ${2 ** (3 * m)}$; açı: $${3 * m} \\cdot ${t}^\\circ = ${3 * m * t}^\\circ$`, `$${3 * m * t}^\\circ$, $${mod(3 * m * t, 360)}^\\circ$ ile aynı yön: sonuç $${ans}$`],
      });
    },
    // values of e^{iθ}
    (r, lv) => {
      const quarter = ['$1$', '$i$', '$-1$', '$-i$'];
      if (lv === 1) {
        const k = r.int(1, 7);
        const d = mod(90 * k, 360);
        const right = quarter[d / 90];
        return mcq({
          text: `$e^{i${piTex(k, 2) === '\\pi' ? '\\pi' : `\\cdot ${piTex(k, 2)}`}}$ kaçtır?`,
          right,
          wrong: [...quarter.filter((q) => q !== right), '$0$'],
          sol: [`$\\theta = ${piTex(k, 2)}$, yani $${90 * k}^\\circ$${90 * k >= 360 ? ` ($${d}^\\circ$ ile aynı)` : ''}.`, `$\\cos\\theta + i\\sin\\theta = ${right.slice(1, -1)}$`],
        });
      }
      let d: number;
      let thetaTex: string;
      let sol0: string;
      if (lv === 2) {
        const k = r.pick([1, 2, 4, 5, 7, 8, 10, 11]);
        d = 30 * k;
        thetaTex = `e^{i\\cdot ${piTex(k, 6)}}`;
        sol0 = `$${piTex(k, 6)}$ radyan $= ${d}^\\circ$.`;
      } else {
        const k1 = r.int(1, 5);
        const n = r.int(2, 5);
        d = mod(30 * k1 * n, 360);
        if (d % 90 === 0) d = mod(d + 30, 360);
        const k = d / 30;
        const kk = k1;
        thetaTex = `\\left(e^{i\\cdot ${piTex(kk, 6)}}\\right)^{${n}} \\cdot e^{i\\cdot ${piTex(k - kk * n, 6)}}`;
        sol0 = `Üsler toplanır: $${n} \\cdot ${piTex(kk, 6)} ${k - kk * n < 0 ? '-' : '+'} ${piTex(Math.abs(k - kk * n), 6)} = ${piTex(k, 6)}$, yani $${d}^\\circ$.`;
      }
      const cand = [-d, d + 180, 90 - d, d + 90, d + 120, d - 90].map((x) => mod(x, 360)).filter((x, i, arr) => x !== d && arr.indexOf(x) === i);
      return mcq({
        text: `$${thetaTex}$ kaçtır?`,
        right: cisStr(d),
        wrong: cand.slice(0, 4).map(cisStr),
        sol: [sol0, `$\\cos ${d}^\\circ + i\\sin ${d}^\\circ = ${cisStr(d).slice(1, -1)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Birimin kökleri
const birim: Lesson = {
  id: 'ileri-birim-kokleri',
  goal: '$z^n = 1$ denkleminin $n$ kökünü bulabilir, köklerin düzgün çokgen köşeleri olduğunu görebilir ve toplamlarının neden $0$ olduğunu ispatlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$z^3 = 1$ denkleminin gerçel sayılarda tek kökü var: $1$. Ama üçüncü dereceden bir denklem.\n\nKarmaşık sayılarda başka kökler de var mı? Varsa düzlemde nerede dururlar?',
      viz: { t: 'plot', x: [-2, 2.2], y: [-3, 4], fns: [{ f: (x) => x ** 3, label: 'y = x³', tone: 'acc' }, { f: () => 1, label: 'y = 1', tone: 'info', dash: true }], pts: [{ x: 1, y: 1, label: 'x = 1', tone: 'ok' }], legend: 'br' },
    },
    {
      k: 'explain',
      text: '$z = r(\\cos\\theta + i\\sin\\theta)$ olsun. De Moivre: $z^n = r^n(\\cos n\\theta + i\\sin n\\theta)$.\n\n$z^n = 1$ için uzunluk $r^n = 1$, yani $r = 1$. Açı: $n\\theta$, $360^\\circ$\'nin bir katı olmalı. Öyleyse $\\theta = \\frac{360^\\circ \\cdot k}{n}$, $k = 0, 1, \\dots, n - 1$. Tahtada $n = 3$.',
      viz: {
        t: 'dyn',
        param: { label: 'Açı $\\theta$', min: 0, max: 360, step: 5, value: 40, unit: '°' },
        play: true,
        view: (t) => {
          const a = (t * Math.PI) / 180;
          const z: [number, number] = [round(Math.cos(a)), round(Math.sin(a))];
          const z3: [number, number] = [round(Math.cos(3 * a)), round(Math.sin(3 * a))];
          const same = (3 * t) % 360 === 0;
          const near = Math.hypot(z[0] - z3[0], z[1] - z3[1]) < 0.3;
          const found = [0, 120, 240].filter((d) => d <= t).map((d) => ({ x: round(Math.cos((d * Math.PI) / 180)), y: round(Math.sin((d * Math.PI) / 180)), tone: 'ok' as const }));
          return {
            t: 'plot',
            x: [-1.4, 1.4],
            y: [-1.4, 1.4],
            equal: true,
            hideNums: ['x', 'y'],
            curves: [unitC],
            segs: [{ a: [0, 0], b: z3, tone: 'info', arrow: true }, { a: [0, 0], b: z, tone: 'acc', arrow: true }],
            pts: [...found, ...(same ? [] : [{ x: z3[0], y: z3[1], label: near ? undefined : 'z³', tone: 'info' as const }]), { x: z[0], y: z[1], label: same ? 'z = z³' : 'z', tone: 'acc' }],
          };
        },
        caption: (t) => `$\\theta = ${t}^\\circ$, $z^3$\'ün açısı $3\\theta = ${3 * t}^\\circ$` + ((3 * t) % 360 === 0 ? ': $z^3 = 1$, $z$ bir kök.' : ': $z^3 \\neq 1$.'),
      },
      rule: '$z^n = 1$\'in kökleri: $\\cos\\frac{360^\\circ k}{n} + i\\sin\\frac{360^\\circ k}{n}$, $k = 0, 1, \\dots, n - 1$. Tam $n$ tane.',
    },
    {
      k: 'explain',
      text: 'Bu $n$ kök, birim çemberi $n$ eşit yaya böler: **düzgün $n$-genin köşeleridir** ve bir köşe hep $1$\'dedir.\n\nSürgüyle $n$\'yi değiştir. Bu köklere **birimin $n$. kökleri** denir.',
      viz: { t: 'dyn', param: { label: 'n', min: 2, max: 10, value: 5 }, view: (n) => rootsGeo(n), caption: (n) => `$z^{${n}} = 1$: $${n}$ kök, ardışık iki kök arasındaki açı $${tex(round(360 / n, 2))}^\\circ$.` },
      rule: 'Birimin $n$. kökleri birim çember üzerinde, $1$\'den başlayan düzgün $n$-genin köşeleridir.',
    },
    {
      k: 'quiz',
      text: 'Hangisi $z^6 = 1$ denkleminin kökü **değildir**?',
      options: ['$1$', '$-1$', '$i$', '$\\frac{1}{2} + \\frac{\\sqrt{3}}{2}i$', '$-\\frac{1}{2} - \\frac{\\sqrt{3}}{2}i$'],
      answer: 2,
      why: 'Kökler $60^\\circ$\'nin katlarındadır. $i$\'nin açısı $90^\\circ$: $i^6 = i^4 \\cdot i^2 = -1$. Ötekiler $0^\\circ$, $180^\\circ$, $60^\\circ$ ve $240^\\circ$\'dedir.',
    },
    {
      k: 'example',
      text: '$z^3 = 1$\'in köklerini iki yoldan bul ve karşılaştır.',
      viz: rootsGeo(3),
      lines: [
        'Açılar: $0^\\circ$, $120^\\circ$, $240^\\circ$.',
        'Kökler: $1$, $-\\frac{1}{2} + \\frac{\\sqrt{3}}{2}i$, $-\\frac{1}{2} - \\frac{\\sqrt{3}}{2}i$',
        'İkinci yol: $z^3 - 1 = (z - 1)(z^2 + z + 1)$',
        '$z^2 + z + 1 = 0$: $z = \\frac{-1 \\pm \\sqrt{1 - 4}}{2} = \\frac{-1 \\pm \\sqrt{3}i}{2}$',
        'İki yol aynı üç kökü verdi.',
      ],
    },
    {
      k: 'explain',
      text: '$\\omega = \\cos\\frac{360^\\circ}{n} + i\\sin\\frac{360^\\circ}{n}$ ("omega") yaz. Kökler $1, \\omega, \\omega^2, \\dots, \\omega^{n-1}$ olur.\n\nBu kökler çarpmaya göre bir **grup**tur: iki kökün çarpımı yine köktür, $\\omega^a\\omega^b = \\omega^{a+b}$ ve üsler mod $n$ toplanır. Yapısı $\\mathbb{Z}_n$ ile aynıdır. Tahtada $n = 3$ için çarpım tablosu.',
      viz: {
        t: 'table',
        head: ['$\\times$', '$1$', '$\\omega$', '$\\omega^2$'],
        rows: [
          ['$1$', { s: '$1$', tone: 'ok' }, '$\\omega$', '$\\omega^2$'],
          ['$\\omega$', '$\\omega$', '$\\omega^2$', { s: '$1$', tone: 'ok' }],
          ['$\\omega^2$', '$\\omega^2$', { s: '$1$', tone: 'ok' }, '$\\omega$'],
        ],
      },
      rule: '$\\omega^n = 1$; $\\omega^m$, üs $m$\'nin $n$\'ye bölümünden kalana bağlıdır. Kökler çarpmaya göre $\\mathbb{Z}_n$ gibi bir gruptur.',
    },
    {
      k: 'example',
      text: 'İspat: $n \\ge 2$ ise birimin $n$. köklerinin toplamı $0$\'dır. Tahtada $n = 6$: kökleri uç uca ekle, başa dönersin.',
      viz: (() => {
        const n = 6;
        const S: [number, number][] = [[0, 0]];
        for (let k = 0; k < n; k++) {
          const [x, y] = S[k];
          S.push([round(x + Math.cos((TAU * k) / n)), round(y + Math.sin((TAU * k) / n))]);
        }
        const names = ['1', 'ω', 'ω²', 'ω³', 'ω⁴', 'ω⁵'];
        return {
          t: 'plot',
          x: [-1.1, 2.1],
          y: [-0.5, 2.2],
          equal: true,
          tick: 1,
          segs: S.slice(1).map((b, k) => ({ a: S[k], b, tone: k === n - 1 ? ('info' as const) : ('acc' as const), arrow: true, label: names[k] })),
          pts: [{ x: 0, y: 0, label: '0', tone: 'ok' }],
        } satisfies V;
      })(),
      lines: [
        '$S = 1 + \\omega + \\omega^2 + \\dots + \\omega^{n-1}$',
        '$\\omega$ ile çarp: $\\omega S = \\omega + \\omega^2 + \\dots + \\omega^n$',
        '$\\omega^n = 1$: sağ taraf yine aynı $n$ terim, $\\omega S = S$',
        '$(\\omega - 1)S = 0$ ve $\\omega \\neq 1$: öyleyse $S = 0$.',
        'Geometrik bakış: $S$\'yi $\\omega$ ile çarpmak onu döndürür ama $S$ değişmez. Dönünce değişmeyen tek nokta $0$.',
      ],
    },
    {
      k: 'input',
      text: '$\\omega = \\cos 72^\\circ + i\\sin 72^\\circ$ (yani $\\omega^5 = 1$). $1 + \\omega + \\omega^2 + \\omega^3 + \\omega^4 + \\omega^5$ kaçtır?',
      answer: 1,
      hints: ['İlk beş terim birimin beşinci kökleridir.', 'Onların toplamı $0$. Geriye $\\omega^5$ kalır.'],
      solution: '$1 + \\omega + \\dots + \\omega^4 = 0$ (beş kökün toplamı). Kalan $\\omega^5 = 1$. Toplam $1$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\sqrt[n]{1} = 1$ yazımı yalnız **gerçel, pozitif** kökü gösterir. $z^n = 1$\'in ise tam $n$ kökü vardır.\n\nGerçel olanlar: $n$ tekse yalnız $1$; $n$ çiftse $1$ ve $-1$. Ötekiler gerçel eksenin iki yanında simetrik çiftler hâlinde durur. Tahtada $n = 5$.',
      viz: (() => {
        const P = (k: number): [number, number] => [round(Math.cos((TAU * k) / 5)), round(Math.sin((TAU * k) / 5))];
        return {
          t: 'plot',
          x: [-1.4, 1.4],
          y: [-1.4, 1.4],
          equal: true,
          hideNums: ['x', 'y'],
          curves: [unitC],
          segs: [{ a: P(1), b: P(4), tone: 'dim', dash: true }, { a: P(2), b: P(3), tone: 'dim', dash: true }],
          pts: [{ x: 1, y: 0, label: '1', tone: 'acc' }, ...[1, 2, 3, 4].map((k) => ({ x: P(k)[0], y: P(k)[1], tone: 'info' as const }))],
        } satisfies V;
      })(),
    },
    {
      k: 'quiz',
      text: '$z^{12} = 1$ denkleminin kaç kökü gerçel sayıdır?',
      options: ['$1$', '$12$', '$0$', '$2$', '$6$'],
      answer: 3,
      why: 'Kökler $30^\\circ$\'nin katlarında. Gerçel eksende yalnız $0^\\circ$ ($1$) ve $180^\\circ$ ($-1$) var. $12$, bütün kökleri gerçel sanmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1796',
      who: 'Carl Friedrich Gauss',
      text: 'Gauss, henüz 18 yaşındayken düzgün $17$-genin cetvel ve pergelle çizilebileceğini gösterdi. Anahtar, $z^{17} = 1$ denkleminin köklerini adım adım karekökle yazmaktı.\n\nAntik Yunan\'dan beri bu konuda yeni bir çokgen bulunamamıştı.',
      viz: rootsGeo(17),
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- **Hızlı Fourier dönüşümü** (FFT) birimin köklerini kullanır. MP3, JPEG, Wi-Fi ve 4G sinyal işleme onunla çalışır.\n- Çok büyük sayıların hızlı çarpımı (örneğin $\\pi$\'nin milyarlarca basamağını hesaplarken) yine FFT ve birimin köklerine dayanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $z^n = 1$\'in tam $n$ kökü var: $\\omega^k$, açıları $\\frac{360^\\circ k}{n}$.\n- Kökler birim çember üzerinde düzgün $n$-gen oluşturur ve çarpmaya göre bir gruptur.\n- $n \\ge 2$ için kökler toplamı $0$.\n\nKarıştırma: $\\sqrt[n]{1} = 1$ tek bir sayıdır; $z^n = 1$\'in $n$ kökü vardır.',
    },
  ],
  gens: [
    // angles of roots of unity
    (r, lv) => {
      const n = r.pick([3, 4, 5, 6, 8, 9, 10, 12]);
      const step = 360 / n;
      if (lv === 1)
        return numQ({
          text: `$z^{${n}} = 1$ denkleminin kökleri arasında açısı en küçük pozitif olanın açısı kaç derecedir?`,
          ans: step,
          fmt: (x) => deg(x),
          wrong: [360 * n > 1000 ? step * 2 : 360 * n, 180 / n, step * 2, n],
          sol: [`Kökler birim çemberi $${n}$ eşit parçaya böler.`, `$\\frac{360^\\circ}{${n}} = ${step}^\\circ$`],
        });
      if (lv === 2) {
        const k = r.int(2, n - 1);
        return numQ({
          text: `$z^{${n}} = 1$ denkleminin kökleri $1$'den başlayıp saat yönünün tersine $k = 0, 1, 2, \\dots$ diye numaralanıyor. $k = ${k}$ kökünün açısı kaç derecedir?`,
          ans: step * k,
          fmt: (x) => deg(x),
          wrong: [step * (k + 1), step * (k - 1), (180 / n) * k, mod(360 - step * k, 360)],
          sol: [`Açılar $\\frac{360^\\circ k}{${n}}$`, `$k = ${k}$: $\\frac{360^\\circ \\cdot ${k}}{${n}} = ${step * k}^\\circ$`],
        });
      }
      const m = r.int(n + 1, 6 * n);
      const ans = step * mod(m, n);
      return numQ({
        text: `$\\omega = \\cos ${step}^\\circ + i\\sin ${step}^\\circ$ ise $\\omega^{${m}}$ sayısının açısı ($0^\\circ$ ile $360^\\circ$ arası) kaç derecedir?`,
        ans,
        fmt: (x) => deg(x),
        wrong: [mod(step * m, 360) === ans ? mod(ans + step, 360) : mod(step * m, 360), step * mod(m, 10), mod(ans + 180, 360), step],
        sol: [`$\\omega^{${n}} = 1$: üs mod $${n}$ alınır. $${m} = ${Math.floor(m / n)} \\cdot ${n} + ${mod(m, n)}$`, `$\\omega^{${m}} = \\omega^{${mod(m, n)}}$, açı $${mod(m, n)} \\cdot ${step}^\\circ = ${ans}^\\circ$`],
      });
    },
    // sums and products of roots
    (r, lv) => {
      const n = r.int(3, 9);
      if (lv === 1) {
        const q = r.int(1, 3);
        const one = r.bool();
        const m = q * n - (one ? 0 : 1);
        const ans = one ? 1 : 0;
        return numQ({
          text: `$\\omega^{${n}} = 1$, $\\omega \\neq 1$ ve $\\omega$ birimin ilk köküdür ($\\omega = \\cos\\frac{360^\\circ}{${n}} + i\\sin\\frac{360^\\circ}{${n}}$). $1 + \\omega + \\omega^2 + \\dots + \\omega^{${m}}$ kaçtır?`,
          ans,
          wrong: [m + 1, n, -1, 2],
          positive: false,
          sol: [`Toplamda $${m + 1}$ terim var. Her ardışık $${n}$ terimlik blok bütün kökleri içerir ve toplamı $0$.`, one ? `$${q}$ blok ve fazladan $\\omega^{${m}} = 1$: toplam $1$` : `Tam $${q}$ blok: toplam $0$`],
        });
      }
      if (lv === 2) {
        const k = r.int(2, 12);
        const ans = k % n === 0 ? n : 0;
        return numQ({
          text: `$z^{${n}} = 1$ denkleminin bütün köklerinin ${k}. kuvvetlerinin toplamı kaçtır? ($1^{${k}} + \\omega^{${k}} + \\omega^{${2 * k}} + \\dots$)`,
          ans,
          wrong: [ans === 0 ? n : 0, 1, k, -1],
          positive: false,
          sol: k % n === 0 ? [`$${n}$, $${k}$\'yı böler: her $\\omega^{jk} = 1$.`, `Toplam: $${n}$`] : [`$\\omega^{${k}} \\neq 1$; toplam $1 + \\omega^{${k}} + \\omega^{${2 * k}} + \\dots$ bir geometrik dizi.`, `$\\omega^{${k}}$ ile çarpınca değişmez, öyleyse $0$.`],
        });
      }
      const ans = n % 2 ? 1 : -1;
      return numQ({
        text: `$z^{${n}} = 1$ denkleminin bütün köklerinin **çarpımı** kaçtır?`,
        ans,
        wrong: [-ans, 0, n, -n],
        positive: false,
        sol: [`$z^{${n}} - 1 = 0$. Vieta: kökler çarpımı $(-1)^{${n}} \\cdot \\frac{-1}{1}$.`, `$= (-1)^{${n + 1}} = ${ans}$`, n % 2 ? 'Denetim: tek $n$\'de kökler $1$ ve eşlenik çiftlerdir; her çiftin çarpımı $1$.' : 'Denetim: çift $n$\'de $1$, $-1$ ve eşlenik çiftler: çarpım $-1$.'],
      });
    },
    // counting roots
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(2, 20);
        const ans = n % 2 ? 1 : 2;
        return numQ({
          text: `$z^{${n}} = 1$ denkleminin kaç kökü gerçel sayıdır?`,
          ans,
          wrong: [n, n % 2 ? 2 : 1, 0, n / 2 > 2 ? Math.floor(n / 2) : 4],
          sol: [`Gerçel kök, açısı $0^\\circ$ ya da $180^\\circ$ olan köktür.`, n % 2 ? `$${n}$ tek: $-1$ kök değil ($(-1)^{${n}} = -1$). Yalnız $1$.` : `$${n}$ çift: $1$ ve $-1$.`],
        });
      }
      if (lv === 2) {
        const n = r.int(4, 30);
        const m = r.int(4, 30);
        const g = gcd(n, m);
        return numQ({
          text: `$z^{${n}} = 1$ ve $z^{${m}} = 1$ denklemlerinin kaç **ortak** kökü vardır?`,
          ans: g,
          wrong: [Math.min(n, m), (n * m) / g > 60 ? g + 1 : (n * m) / g, 1, g === 2 ? 4 : 2],
          sol: [`Ortak bir kökün açısı hem $\\frac{360^\\circ}{${n}}$ hem de $\\frac{360^\\circ}{${m}}$ açısının bir katıdır.`, `Bunlar $z^{\\text{EBOB}} = 1$\'in kökleridir: $\\text{EBOB}(${n}, ${m}) = ${g}$`],
        });
      }
      const n = r.int(6, 40);
      const u = phi(n);
      return numQ({
        text: `$z^{${n}} = 1$\'in kaç kökü **ilkel**dir? (İlkel kök: daha küçük hiçbir pozitif $m$ için $z^m = 1$ olmayan kök.)`,
        ans: u,
        wrong: [n - 1, n - u, u + 1, Math.floor(n / 2)],
        sol: [`$\\omega^k$ ilkeldir $\\iff$ $\\text{EBOB}(k, ${n}) = 1$.`, `Bu $k$\'ların sayısı $\\varphi(${n}) = ${u}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Cebirin temel teoremi
const linTex = (a: number) => (a === 0 ? 'x' : `(x ${a < 0 ? '+' : '-'} ${Math.abs(a)})`);

const cebirTemel: Lesson = {
  id: 'ileri-cebirin-temel',
  goal: 'Cebirin temel teoremini ifade edebilir, $n$. dereceden bir polinomun neden tam $n$ kökü olduğunu ispatlayabilir ve gerçel katsayılı polinomlarda karmaşık köklerin eşlenik çiftler hâlinde geldiğini gösterebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$x^2 + 1 = 0$ gerçel sayılarda çözümsüz: grafik $x$ eksenine hiç değmiyor. Bunun için $i$ sayısını icat ettik.\n\nPeki $x^2 = i$ ya da $x^5 + ix + 3 = 0$ için yeniden yeni sayılar mı icat etmek gerekecek? Bu iş hiç bitmeyecek mi?',
      viz: { t: 'plot', x: [-2.5, 2.5], y: [-1, 6], fns: [{ f: (x) => x * x + 1, label: 'y = x² + 1' }] },
    },
    {
      k: 'explain',
      text: 'Hayır. **Cebirin temel teoremi**: derecesi en az $1$ olan, karmaşık katsayılı her polinomun karmaşık sayılarda en az bir kökü vardır.\n\nYani karmaşık sayılar bu bakımdan "kapalıdır": polinom denklemleri bizi asla dışarı çıkarmaz. Tahtada $x^2 + 1 = 0$\'ın kökleri: $i$ ve $-i$.',
      viz: { t: 'plot', x: [-2, 2], y: [-1.8, 1.8], equal: true, tick: 1, pts: [{ x: 0, y: 1, label: 'i', tone: 'acc' }, { x: 0, y: -1, label: '−i', tone: 'acc' }], xLabel: 'gerçel', yLabel: 'sanal' },
      rule: 'Cebirin temel teoremi: derecesi en az $1$ olan her karmaşık katsayılı polinomun en az bir karmaşık kökü vardır.',
    },
    {
      k: 'example',
      text: 'İspat: $n$. dereceden bir polinomun, katlılıkla sayılınca **tam** $n$ kökü vardır. (Teoremi ve çarpan teoremini kullan.)',
      lines: [
        'Teorem: $P$\'nin bir kökü $z_1$ var.',
        'Çarpan teoremi: $P(z) = (z - z_1)Q(z)$, $Q$\'nun derecesi $n - 1$.',
        '$n - 1 \\ge 1$ ise $Q$\'ya aynı adımı uygula: bir kök $z_2$ ve derecesi $n - 2$ olan bir bölüm.',
        '$n$ adımda derece $0$\'a iner: $P(z) = a(z - z_1)(z - z_2)\\cdots(z - z_n)$.',
        'Çarpım $0$ ancak bir çarpan $0$ ise $0$ olur: başka kök yok.',
        'Bazı $z_k$\'lar eşit olabilir; aynı kök kaç kez geçiyorsa **katlılığı** odur.',
      ],
    },
    {
      k: 'quiz',
      text: '$(x - 2)^3(x^2 + 1)$ polinomunun karmaşık sayılarda kaç **farklı** kökü vardır?',
      options: ['$5$', '$3$', '$1$', '$2$', '$4$'],
      answer: 1,
      why: 'Kökler $2$ (üç katlı), $i$ ve $-i$: üç farklı kök. Katlılıkla sayınca $3 + 2 = 5$ eder. $1$, yalnız gerçel kökü saymaktır.',
    },
    {
      k: 'explain',
      text: '$z = a + bi$ sayısının **eşleniği** $\\bar{z} = a - bi$\'dir ("z çizgi" diye okunur): gerçel eksene göre aynadaki görüntü.\n\nKatsayılar **gerçel** ise karmaşık kökler eşleniğiyle birlikte gelir: $2 + 3i$ kökse $2 - 3i$ de köktür.',
      viz: { t: 'geo', pts: { O: [0, 0], Z: [2, 3], W: [2, -3], X: [3.5, 0], U: [-1, 0] }, segs: [{ s: 'UX', tone: 'dim', arrow: true }, { s: 'ZW', dash: true, tone: 'dim' }], texts: [{ at: [2.9, 3.1], s: '2 + 3i' }, { at: [2.9, -3.1], s: '2 − 3i' }], hide: ['O', 'X', 'U'], noName: ['Z', 'W'], ptTone: { Z: 'acc', W: 'acc' } },
      rule: 'Gerçel katsayılı polinomda $z$ kökse eşleniği $\\bar{z}$ de köktür: gerçel olmayan kökler eşlenik çiftler hâlinde gelir.',
    },
    {
      k: 'example',
      text: 'İspat: $P(x) = a_nx^n + \\dots + a_1x + a_0$, bütün $a_k$ gerçel ve $P(z) = 0$ olsun. $P(\\bar{z}) = 0$ olduğunu göster. Tahtada $\\overline{P(z)} = P(\\bar{z})$ ilişkisi: $P(z) = z^2 + 1$, $z = 2 + i$ (kök değil).',
      viz: {
        t: 'plot',
        x: [-1, 5.5],
        y: [-5, 5],
        equal: true,
        tick: 2,
        segs: [{ a: [2, 1], b: [2, -1], tone: 'dim', dash: true }, { a: [4, 4], b: [4, -4], tone: 'dim', dash: true }],
        pts: [{ x: 2, y: 1, label: 'z', tone: 'acc' }, { x: 2, y: -1, label: 'z̄', tone: 'acc' }, { x: 4, y: 4, label: 'P(z)', tone: 'info' }, { x: 4, y: -4, label: 'P(z̄)', tone: 'info' }],
      },
      lines: [
        'Eşlenik, toplama ve çarpmayla uyumludur: $\\overline{u + v} = \\bar{u} + \\bar{v}$, $\\overline{uv} = \\bar{u}\\,\\bar{v}$.',
        'Öyleyse $\\overline{z^k} = \\bar{z}^k$.',
        'Gerçel sayının eşleniği kendisidir: $\\overline{a_k} = a_k$.',
        '$\\overline{P(z)} = a_n\\bar{z}^n + \\dots + a_1\\bar{z} + a_0 = P(\\bar{z})$',
        '$P(z) = 0$ ise $P(\\bar{z}) = \\bar{0} = 0$. İspat bitti.',
      ],
    },
    {
      k: 'input',
      text: 'Gerçel katsayılı, $5$. dereceden bir polinomun kökleri arasında $1 + 2i$ ve $3 - i$ var. Bu polinomun **en az** kaç gerçel kökü vardır?',
      answer: 1,
      viz: { t: 'plot', x: [-1, 4.5], y: [-3, 3], equal: true, tick: 1, pts: [{ x: 1, y: 2, label: '1 + 2i', tone: 'ok' }, { x: 3, y: -1, label: '3 − i', tone: 'ok' }] },
      hints: ['Bu iki kökün eşlenikleri de köktür.', 'Toplam $5$ kök var; dördü belli.'],
      solution: 'Kökler: $1 \\pm 2i$ ve $3 \\pm i$, dört gerçel olmayan kök. Kalan bir kökün eşleniği yok, kendi eşleniği olmalı: gerçeldir. En az $1$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Teorem kökün **var** olduğunu söyler, nasıl bulunacağını söylemez. 5. derecede kök formülü yoktur (Galois).\n\nEşlenik kuralı yalnız gerçel katsayıda geçerlidir: $z - i = 0$\'ın tek kökü $i$; $-i$ kök değildir.',
      viz: { t: 'plot', x: [-2, 2], y: [-1.8, 1.8], equal: true, tick: 1, pts: [{ x: 0, y: 1, label: 'i: kök', tone: 'acc' }, { x: 0, y: -1, label: '−i: kök değil', tone: 'err', open: true }], texts: [{ at: [-1.7, 1.5], s: 'z − i = 0' }] },
    },
    {
      k: 'quiz',
      text: 'Gerçel katsayılı 3. dereceden bir polinomun, katlılıkla sayılınca kaç gerçel kökü olabilir? Sürgüyle $x^3 - 3x + c$ grafiğini incele.',
      viz: {
        t: 'dyn',
        param: { label: 'c', min: -4, max: 4, step: 0.5, value: 0 },
        play: true,
        view: (c) => ({ t: 'plot', x: [-3, 3], y: [-6, 6], fns: [{ f: (x) => x ** 3 - 3 * x + c, label: c === 0 ? 'y = x³ − 3x' : `y = x³ − 3x ${c < 0 ? '−' : '+'} ${tr(Math.abs(c))}` }] }),
        caption: (c) => (Math.abs(c) === 2 ? `$c = ${tex(c)}$: eğri $x$ eksenine bir yerde değiyor (çift katlı kök). Katlılıkla say.` : `$c = ${tex(c)}$: eğri $x$ eksenini kaç yerde kesiyor? Say.`),
      },
      options: ['$0, 1, 2$ veya $3$', 'Her zaman $3$', '$1$ veya $3$', '$0$ veya $2$', 'Yalnız $1$'],
      answer: 2,
      why: 'Gerçel olmayan kökler çift çift gelir: $0$ ya da $2$ tane. Geriye $3$ ya da $1$ gerçel kök kalır. Hiç gerçel kökün olmaması imkânsız: tek dereceli grafik $x$ eksenini mutlaka keser.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1799',
      who: 'Carl Friedrich Gauss',
      text: 'Gauss doktora tezinde, derecesi en az $1$ olan her polinomun karmaşık sayılarda bir kökü olduğunu ispatladı. Daha önce d\'Alembert ve Euler de denemiş, eksik bırakmıştı.\n\nGauss ömrü boyunca teoreme dört farklı ispat verdi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Otomobilin hız sabitleyicisi ya da bir uçağın otomatik pilotu tasarlanırken bir polinomun bütün köklerine bakılır. Köklerin gerçel kısımları negatifse (tahtada yeşil bölge) sistem kararlıdır.\n- Eşlenik kök çiftleri titreşimi gösterir: köprülerin ve binaların salınım frekansları bu köklerden okunur.',
      viz: {
        t: 'plot',
        x: [-4, 3],
        y: [-3, 3],
        equal: true,
        tick: 1,
        areas: [{ f: () => 3, g: () => -3, from: -4, to: 0, tone: 'ok' }],
        pts: [{ x: -1, y: 2, label: '−1 + 2i', tone: 'acc' }, { x: -1, y: -2, label: '−1 − 2i', tone: 'acc' }, { x: -2.5, y: 0, label: '−2,5', tone: 'acc' }],
        texts: [{ at: [1.5, 2.4], s: 'kararsız', tone: 'err' }, { at: [-3, 2.4], s: 'kararlı', tone: 'ok' }],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Derecesi $n \\ge 1$ olan polinomun katlılıkla tam $n$ karmaşık kökü var (Gauss, 1799).\n- İspat fikri: bir kök bul, çarpanı ayır, dereceyi düşür, tekrarla.\n- Gerçel katsayılıda karmaşık kökler eşlenik çiftler: tek derecede en az bir gerçel kök var.\n\nKarıştırma: "kök var" ile "kök formülü var" farklıdır.',
    },
  ],
  gens: [
    // counting roots
    (r, lv) => {
      if (lv < 3) {
        const a = r.int(-5, 5);
        let b = r.int(-5, 5);
        if (b === a) b = a + 1;
        const p = r.int(1, 4);
        const q = r.int(1, 3);
        const s = r.int(1, 2);
        const c = r.int(1, 9);
        const pw = (e: number) => (e > 1 ? `^{${e}}` : '');
        const expr = `${linTex(a)}${pw(p)}${linTex(b)}${pw(q)}(x^2 + ${c})${pw(s)}`;
        const deg2 = p + q + 2 * s;
        if (lv === 1)
          return numQ({
            text: `$${expr}$ polinomunun karmaşık sayılarda, katlılıkla sayılınca kaç kökü vardır?`,
            ans: deg2,
            wrong: [4, p + q, p + q + s, deg2 + 1],
            sol: [`Derece: $${p} + ${q} + 2 \\cdot ${s} = ${deg2}$`, `Teorem: katlılıkla tam $${deg2}$ kök.`],
          });
        return numQ({
          text: `$${expr}$ polinomunun karmaşık sayılarda kaç **farklı** kökü vardır?`,
          ans: 4,
          wrong: [deg2, 2, 3, 5],
          sol: [`Kökler: $${a}$, $${b}$ ve $x^2 = -${c}$${ek(c, 'den')} $\\pm ${c === 1 ? '' : Number.isInteger(Math.sqrt(c)) ? Math.sqrt(c) : `\\sqrt{${c}}`}i$.`, 'Dört farklı kök; katlılıklar sayıyı değiştirmez.'],
        });
      }
      const n = r.int(4, 12);
      const k = r.int(1, Math.floor(n / 2));
      return numQ({
        text: `Gerçel katsayılı, $${n}$. dereceden bir polinomun $${k}$ tane gerçel olmayan kökü biliniyor (hiçbiri bir ötekinin eşleniği değil). Polinomun **en çok** kaç gerçel kökü olabilir?`,
        ans: n - 2 * k,
        wrong: [n - k, n, 2 * k, n - 2 * k + 1],
        sol: [`Her bilinen kökün eşleniği de kök: $2 \\cdot ${k} = ${2 * k}$ gerçel olmayan kök.`, `Kalan: $${n} - ${2 * k} = ${n - 2 * k}$ kök; hepsi gerçel olabilir.`],
      });
    },
    // conjugate roots and coefficients
    (r, lv) => {
      const a = r.int(-5, 5);
      const b = r.int(1, 6);
      const zs = `${a} ${'+'} ${b === 1 ? '' : b}i`.replace(/^0 \+ /, '');
      if (lv < 3) {
        const askQ = lv === 1;
        const p = -2 * a;
        const q = a * a + b * b;
        return numQ({
          text: `Gerçel katsayılı $x^2 + px + q = 0$ denkleminin bir kökü $${zs}$. ${askQ ? '$q$' : '$p$'} kaçtır?`,
          ans: askQ ? q : p,
          wrong: askQ ? [a * a - b * b, a + b, q + 1, 2 * a * b || b] : [2 * a, -a, p + 2 * b, a === 0 ? 2 : 0],
          positive: false,
          sol: [`Öteki kök eşlenik: $${a} - ${b === 1 ? '' : b}i$.`.replace('$0 - ', '$-'), askQ ? `$q$ = kökler çarpımı $= ${P(a)}^2 + ${b}^2 = ${q}$` : `$-p$ = kökler toplamı $= 2 \\cdot ${P(a)} = ${2 * a}$, $p = ${p}$`],
        });
      }
      const t = r.nz(-4, 4);
      const ans = -t * (a * a + b * b);
      return numQ({
        text: `Gerçel katsayılı $x^3 + ax^2 + bx + c$ polinomunun kökleri arasında $${zs}$ ve $${t}$ var. $c$ kaçtır?`,
        ans,
        wrong: [-ans, t * (a * a - b * b), -t * (a * a + b), a * a + b * b],
        positive: false,
        sol: [`Üçüncü kök eşlenik: kökler $${zs}$, eşleniği ve $${t}$.`, `Eşlenik çiftin çarpımı: $${P(a)}^2 + ${b}^2 = ${a * a + b * b}$`, `$c = -(\\text{kökler çarpımı}) = -${a * a + b * b} \\cdot ${P(t)} = ${ans}$`],
      });
    },
    // evaluating at complex numbers
    (r, lv) => {
      const deg3 = lv === 1 ? 3 : 4;
      const c = Array.from({ length: deg3 + 1 }, () => r.int(-6, 6));
      c[deg3] = r.nz(-4, 4);
      const ptx = Array.from({ length: deg3 + 1 }, (_, k) => k)
        .reverse()
        .filter((k) => c[k] !== 0)
        .map((k, i) => {
          const v = c[k];
          const body = k === 0 ? `${Math.abs(v)}` : `${Math.abs(v) === 1 ? '' : Math.abs(v)}${k === 1 ? 'x' : `x^{${k}}`}`;
          return i === 0 ? `${v < 0 ? '-' : ''}${body}` : `${v < 0 ? '-' : '+'} ${body}`;
        })
        .join(' ');
      const z: C = lv === 3 ? [1, 1] : [0, 1];
      let val: C = [0, 0];
      c.forEach((v, k) => {
        const t = cpow(z, k);
        val = [val[0] + v * t[0], val[1] + v * t[1]];
      });
      const [A, B] = val;
      if (lv < 3) {
        const askRe = lv === 1;
        return numQ({
          text: `$P(x) = ${ptx}$ ise $P(i) = A + Bi$ yazılır. ${askRe ? '$A$' : '$B$'} kaçtır?`,
          ans: askRe ? A : B,
          wrong: askRe ? [B, c.reduce((x, y) => x + y, 0), -A, A + 1] : [A, c.reduce((x, y) => x + y, 0), -B, B + 1],
          positive: false,
          sol: ['$i^2 = -1$, $i^3 = -i$, $i^4 = 1$.', `Gerçel terimler: $A = ${A}$; $i$ içeren terimler: $B = ${B}$.`],
        });
      }
      return numQ({
        text: `$P(x) = ${ptx}$ ise $P(1 + i) = A + Bi$ yazılır. $A + B$ kaçtır?`,
        ans: A + B,
        wrong: [A - B, A, B, c.reduce((x, y) => x + y, 0)],
        positive: false,
        sol: ['$(1 + i)^2 = 2i$, $(1 + i)^3 = -2 + 2i$, $(1 + i)^4 = -4$.', `Topla: $A = ${A}$, $B = ${B}$`, `$A + B = ${A + B}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Zeta fonksiyonu ve Basel problemi
/** Σ_{n=1}^N 1/n^s as a reduced fraction */
const zetaPart = (N: number, s: number): [number, number] => {
  let p = 0;
  let q = 1;
  for (let n = 1; n <= N; n++) {
    const d = n ** s;
    p = p * d + q;
    q = q * d;
    const g = gcd(p, q);
    p /= g;
    q /= g;
  }
  return [p, q];
};

/** ζ(s) for s > 1: a partial sum and the Euler–Maclaurin tail */
const zetaApprox = (s: number): number => {
  const N = 40;
  let sum = 0;
  for (let n = 1; n < N; n++) sum += n ** -s;
  return sum + N ** (1 - s) / (s - 1) + 0.5 * N ** -s;
};
/** bars of height h(n) around n = from..to */
const bars = (h: (n: number) => number, from: number, to: number, tone: (n: number) => Tone, w = 0.35): { f: (x: number) => number; from: number; to: number; tone: Tone }[] =>
  Array.from({ length: to - from + 1 }, (_, i) => {
    const n = from + i;
    const v = h(n);
    return { f: () => v, from: n - w, to: n + w, tone: tone(n) };
  });
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
/** Π 1/(1 − p^{-2}) over the first k primes */
const eulerProd = (k: number): number => PRIMES.slice(0, k).reduce((acc, p) => acc / (1 - p ** -2), 1);
/** pairs (a, b), 1 ≤ a, b ≤ 12, with gcd 1 */
const COPRIME: [number, number][] = [];
for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) if (gcd(a, b) === 1) COPRIME.push([a - 1, b - 1]);

const zeta: Lesson = {
  id: 'ileri-zeta',
  goal: 'Zeta fonksiyonunu tanımlayabilir, $\\zeta(2)$\'nin yakınsadığını ispatlayabilir, Euler\'in $\\zeta(2) = \\frac{\\pi^2}{6}$ fikrini ve Euler çarpımının asallarla bağını açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Harmonik seri $1 + \\frac{1}{2} + \\frac{1}{3} + \\dots$ ıraksıyordu. Terimleri karelersek?\n\n$$1 + \\frac{1}{4} + \\frac{1}{9} + \\frac{1}{16} + \\dots$$\n\nBu toplam bir sayı mı? Öyleyse hangi sayı? Bu soru Basel problemi adıyla yaklaşık 90 yıl çözülemedi.',
      viz: {
        t: 'plot',
        x: [0, 8.6],
        y: [0, 1.1],
        tick: 1,
        areas: [...bars((n) => 1 / n, 1, 8, () => 'info'), ...bars((n) => 1 / n ** 2, 1, 8, () => 'acc')],
        texts: [{ at: [5.2, 0.62], s: 'mavi: 1/n', tone: 'info' }, { at: [5.2, 0.48], s: 'turuncu: 1/n²', tone: 'acc' }],
        xLabel: 'n',
      },
    },
    {
      k: 'explain',
      text: '$s > 1$ için **zeta fonksiyonu** ("zeta" diye okunur):\n\n$$\\zeta(s) = 1 + \\frac{1}{2^s} + \\frac{1}{3^s} + \\frac{1}{4^s} + \\dots$$\n\n$\\zeta(1)$ harmonik seridir, ıraksar. Basel problemi $\\zeta(2)$\'yi sorar.',
      viz: {
        t: 'plot',
        x: [0.5, 5],
        y: [0, 4.5],
        tick: 1,
        fns: [{ f: zetaApprox, from: 1.3, to: 5, label: 'y = ζ(s)', tone: 'acc' }],
        vlines: [1],
        pts: [{ x: 2, y: round(Math.PI ** 2 / 6), label: 'ζ(2)', tone: 'warn' }],
        xLabel: 's',
        legend: 'tr',
      },
      rule: '$\\zeta(s) = \\sum_{n=1}^{\\infty} \\frac{1}{n^s}$. $s = 1$\'de ıraksar (harmonik seri), $s > 1$\'de yakınsar.',
    },
    {
      k: 'example',
      text: 'İspat: $\\zeta(2)$ yakınsar ve $\\zeta(2) < 2$.',
      viz: {
        t: 'plot',
        x: [1.3, 8.7],
        y: [0, 0.55],
        tick: 1,
        areas: [...bars((n) => 1 / (n * (n - 1)), 2, 8, () => 'info'), ...bars((n) => 1 / n ** 2, 2, 8, () => 'acc')],
        texts: [{ at: [5, 0.42], s: 'mavi: 1/(n(n − 1))', tone: 'info' }, { at: [5, 0.34], s: 'turuncu: 1/n²', tone: 'acc' }],
        xLabel: 'n',
      },
      lines: [
        '$n \\ge 2$ için $n^2 > n(n - 1)$, öyleyse $\\frac{1}{n^2} < \\frac{1}{n(n - 1)} = \\frac{1}{n - 1} - \\frac{1}{n}$',
        '$\\frac{1}{4} + \\frac{1}{9} + \\dots + \\frac{1}{N^2} < (1 - \\frac{1}{2}) + (\\frac{1}{2} - \\frac{1}{3}) + \\dots + (\\frac{1}{N-1} - \\frac{1}{N})$',
        'Sağdaki terimler birbirini götürür: $1 - \\frac{1}{N} < 1$',
        'Öyleyse her kısmi toplam $1 + 1 = 2$\'den küçük.',
        'Kısmi toplamlar artıyor ve $2$ ile sınırlı. Tamlık: bir en küçük üst sınırları, yani limitleri var.',
      ],
    },
    {
      k: 'quiz',
      text: 'Hangisi doğrudur?',
      options: ['$\\zeta(1)$ yakınsar', '$\\zeta(2) < 2$', '$\\zeta(2) = 2$', '$\\zeta(2)$ ıraksar', '$\\zeta(3) > \\zeta(2)$'],
      answer: 1,
      why: 'Az önceki ispat: kısmi toplamlar $2$\'den küçük kalır. $\\zeta(1)$ harmonik seridir, ıraksar. $\\frac{1}{n^3} \\le \\frac{1}{n^2}$ olduğu için $\\zeta(3) < \\zeta(2)$.',
    },
    {
      k: 'explain',
      text: 'Euler değeri buldu:\n\n$$\\zeta(2) = \\frac{\\pi^2}{6} \\approx 1{,}6449$$\n\nSürgüyle terim ekle: kısmi toplamlar kesikli çizgiye yavaşça yaklaşır. Çemberle ilgisi olmayan bir toplamdan $\\pi$ çıkması herkesi şaşırttı.',
      viz: {
        t: 'dyn',
        param: { label: 'terim sayısı', min: 1, max: 30, value: 5 },
        play: true,
        view: (N) => ({ t: 'plot', x: [0, 31], y: [0.9, 1.75], hlines: [Math.PI ** 2 / 6], pts: Array.from({ length: N }, (_, i) => ({ x: i + 1, y: zetaPart(i + 1, 2)[0] / zetaPart(i + 1, 2)[1], tone: 'acc' as const })), xLabel: 'N' }),
        caption: (N) => `İlk $${N}$ terim: $${tex(round(zetaPart(N, 2)[0] / zetaPart(N, 2)[1], 4))}$; $\\frac{\\pi^2}{6} \\approx 1{,}6449$`,
      },
      rule: 'Basel problemi (Euler): $1 + \\frac{1}{4} + \\frac{1}{9} + \\dots = \\zeta(2) = \\frac{\\pi^2}{6}$.',
    },
    {
      k: 'example',
      text: 'Euler\'in fikri (taslak): $\\frac{\\sin x}{x}$ fonksiyonunu kökleriyle bir polinom gibi çarpanlara ayır.',
      lines: [
        '$\\frac{\\sin x}{x}$\'in kökleri $\\pm\\pi, \\pm 2\\pi, \\pm 3\\pi, \\dots$; $x = 0$\'da değeri $1$.',
        'Euler\'in cesur adımı: $\\frac{\\sin x}{x} = (1 - \\frac{x^2}{\\pi^2})(1 - \\frac{x^2}{4\\pi^2})(1 - \\frac{x^2}{9\\pi^2})\\cdots$',
        'Çarpımda $x^2$\'nin katsayısı: $-\\frac{1}{\\pi^2}(1 + \\frac{1}{4} + \\frac{1}{9} + \\dots) = -\\frac{\\zeta(2)}{\\pi^2}$',
        'Taylor: $\\frac{\\sin x}{x} = 1 - \\frac{x^2}{6} + \\dots$, katsayı $-\\frac{1}{6}$.',
        'Eşitle: $\\frac{\\zeta(2)}{\\pi^2} = \\frac{1}{6}$, yani $\\zeta(2) = \\frac{\\pi^2}{6}$.',
        'Sonsuz çarpım adımı o gün kanıtsızdı; 19. yüzyılda Weierstrass sağlam temele oturttu.',
      ],
    },
    {
      k: 'input',
      text: 'Çift sayıların karelerinin terslerinin toplamı $\\frac{1}{4} + \\frac{1}{16} + \\frac{1}{36} + \\dots$, $\\zeta(2)$\'nin kaçta kaçıdır?',
      answer: '1/4',
      lowest: true,
      viz: {
        t: 'plot',
        x: [0.3, 8.7],
        y: [0, 1.1],
        tick: 1,
        areas: bars((n) => 1 / n ** 2, 1, 8, (n) => (n % 2 ? 'dim' : 'warn')),
        texts: [{ at: [4.5, 0.6], s: 'sarı: çift n', tone: 'warn' }],
        xLabel: 'n',
      },
      hints: ['$\\frac{1}{(2n)^2} = \\frac{1}{4} \\cdot \\frac{1}{n^2}$'],
      solution: 'Her terim $\\frac{1}{4n^2}$: toplam $\\frac{1}{4}\\zeta(2) = \\frac{\\pi^2}{24}$. Oran $\\frac{1}{4}$.',
    },
    {
      k: 'explain',
      text: 'Euler bir köprü daha kurdu. $s > 1$ için:\n\n$$\\zeta(s) = \\frac{1}{1 - 2^{-s}} \\cdot \\frac{1}{1 - 3^{-s}} \\cdot \\frac{1}{1 - 5^{-s}} \\cdots$$\n\nÇarpım bütün **asal** sayılar üzerindendir. Solda bütün doğal sayılar, sağda yalnız asallar var. Tahtada $s = 2$.',
      viz: {
        t: 'dyn',
        param: { label: 'Asal sayısı', min: 1, max: 10, value: 2 },
        view: (k) => ({ t: 'plot', x: [0, 31], y: [1.2, 1.75], hlines: [Math.PI ** 2 / 6], pts: PRIMES.slice(0, k).map((p, i) => ({ x: p, y: eulerProd(i + 1), tone: 'acc' as const })), xLabel: 'p' }),
        caption: (k) => `${PRIMES.slice(0, k).map((p) => `$${p}$`).join(', ')} ${k === 1 ? 'çarpanı' : 'çarpanları'}: $${tex(round(eulerProd(k), 4))}$; $\\frac{\\pi^2}{6} \\approx 1{,}6449$`,
      },
      rule: 'Euler çarpımı: $s > 1$ için $\\zeta(s) = \\prod_{p \\text{ asal}} \\frac{1}{1 - p^{-s}}$ ($\\prod$: çarpım sembolü).',
    },
    {
      k: 'example',
      text: 'İspat fikri ve bir sonuç: Euler çarpımı nereden gelir, ne söyler?',
      lines: [
        'Geometrik seri: $\\frac{1}{1 - 2^{-s}} = 1 + \\frac{1}{2^s} + \\frac{1}{4^s} + \\frac{1}{8^s} + \\dots$',
        '$2$ ve $3$ çarpanlarını çarp: her $2^a3^b$ için $\\frac{1}{(2^a3^b)^s}$ terimi tam bir kez çıkar.',
        'Bütün asallarla çarp. Her doğal sayı asal çarpanlarına tek biçimde ayrılır: her $\\frac{1}{n^s}$ tam bir kez çıkar.',
        'Sonuç: çarpım $\\zeta(s)$\'ye eşittir.',
        '$s$, $1$\'e yaklaşınca sol taraf harmonik seriye döner ve sınırsız büyür.',
        'Asallar sonlu olsaydı sağ taraf sonlu bir çarpım kalırdı. Öyleyse asallar sonsuzdur (Euler\'in ispatı).',
      ],
    },
    {
      k: 'quiz',
      text: 'Tek sayıların karelerinin terslerinin toplamı $1 + \\frac{1}{9} + \\frac{1}{25} + \\dots$ kaçtır?',
      viz: {
        t: 'plot',
        x: [0.3, 8.7],
        y: [0, 1.1],
        tick: 1,
        areas: bars((n) => 1 / n ** 2, 1, 8, (n) => (n % 2 ? 'warn' : 'dim')),
        texts: [{ at: [4.5, 0.6], s: 'sarı: tek n', tone: 'warn' }],
        xLabel: 'n',
      },
      options: ['$\\frac{\\pi^2}{6}$', '$\\frac{\\pi^2}{24}$', '$\\frac{\\pi^2}{12}$', '$\\frac{\\pi^2}{8}$', '$\\frac{\\pi^2}{4}$'],
      answer: 3,
      why: 'Tek terimler = hepsi − çiftler $= \\frac{\\pi^2}{6} - \\frac{\\pi^2}{24} = \\frac{3\\pi^2}{24} = \\frac{\\pi^2}{8}$. $\\frac{\\pi^2}{24}$ çiftlerin toplamıdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1734 – 1735 dolayı',
      who: 'Leonhard Euler',
      text: 'Euler Basel problemini çözdü ve $\\zeta(4) = \\frac{\\pi^4}{90}$ gibi bütün çift değerleri buldu. Tek değerler bugün de gizemlidir: $\\zeta(3)$\'ün irrasyonel olduğu ancak 1970\'lerin sonunda Apéry tarafından ispatlandı.\n\n1859\'da Riemann zeta fonksiyonunu karmaşık sayılara genişletti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Rastgele seçilen iki tam sayının aralarında asal olma olasılığı $\\frac{1}{\\zeta(2)} = \\frac{6}{\\pi^2} \\approx \\%61$\'dir.\n- Fizikte sıcak bir cismin yaydığı toplam ışık enerjisi hesaplanırken $\\zeta(4) = \\frac{\\pi^4}{90}$ çıkar.\n- Şifreleme için büyük asal ararken asalların sıklığını veren teorem zeta fonksiyonuyla ispatlandı.',
      viz: { t: 'grid', w: 12, h: 12, cells: COPRIME, note: `1–12: ${COPRIME.length}/144 ≈ %${Math.round((COPRIME.length / 144) * 100)}; büyük sayılarda → %61` },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\zeta(s) = \\sum \\frac{1}{n^s}$; $\\zeta(1)$ ıraksar, $\\zeta(2) = \\frac{\\pi^2}{6}$ (Euler).\n- Euler çarpımı: $\\zeta(s) = \\prod_p \\frac{1}{1 - p^{-s}}$; asal çarpanlara tek ayrılışın başka bir yazımı.\n- Riemann hipotezi bu fonksiyonun sıfırlarıyla ilgilidir; çözülmemiş problemler ünitesinde.\n\nKarıştırma: $\\zeta(2)$ için $\\pi$ çıkar; $\\zeta(3)$\'ün kapalı formülü bilinmez.',
    },
  ],
  gens: [
    // partial sums and pieces of ζ(2)
    (r, lv) => {
      if (lv === 1) {
        const N = r.int(2, 5);
        return fracQ({
          text: `$1 + \\frac{1}{4} + \\dots + \\frac{1}{${N * N}}$ ($\\zeta(2)$\'nin ilk $${N}$ terimi) kaçtır?`,
          ans: zetaPart(N, 2),
          wrong: [zetaPart(N - 1, 2), zetaPart(N + 1, 2), zetaPart(N, 1), [N, N * N]],
          sol: [`Terimler: ${Array.from({ length: N }, (_, i) => `$\\frac{1}{${(i + 1) ** 2}}$`).join(', ')}`, `Ortak payda ile topla: $${fr(...zetaPart(N, 2))}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(2, 6);
        const s = r.pick([2, 4]);
        return fracQ({
          text: `$${k}$\'${ek(k, 'in').slice(1)} katlarının ${s === 2 ? 'karelerinin' : 'dördüncü kuvvetlerinin'} tersleri toplanıyor: $\\frac{1}{${k}^{${s}}} + \\frac{1}{${2 * k}^{${s}}} + \\dots$ Bu toplam $\\zeta(${s})$\'nin kaçta kaçıdır?`,
          ans: [1, k ** s],
          wrong: [[1, k], [1, k * s], [k ** s - 1, k ** s], [1, k ** (s === 2 ? 4 : 2)]],
          sol: [`$\\frac{1}{(${k}n)^{${s}}} = \\frac{1}{${k ** s}} \\cdot \\frac{1}{n^{${s}}}$`, `Toplam: $\\frac{1}{${k ** s}}\\zeta(${s})$`],
        });
      }
      const p = r.pick([2, 3, 5, 7]);
      return fracQ({
        text: `$${p}$${ek(p, 'e')} bölünmeyen $n$\'ler için $\\frac{1}{n^2}$ toplanıyor. Bu toplam $\\zeta(2)$\'nin kaçta kaçıdır?`,
        ans: [p * p - 1, p * p],
        wrong: [[1, p * p], [p - 1, p], [p * p, p * p - 1], [p * p - 1, p * p + 1]],
        sol: [`$${p}$${ek(p, 'in')} katlarının payı $\\frac{1}{${p * p}}\\zeta(2)$.`, `Kalan: $(1 - \\frac{1}{${p * p}})\\zeta(2) = ${fr(p * p - 1, p * p)}\\,\\zeta(2)$`],
      });
    },
    // telescoping bounds
    (r, lv) => {
      const N = r.int(4, 20);
      if (lv === 1)
        return fracQ({
          text: `$\\frac{1}{2 \\cdot 1} + \\frac{1}{3 \\cdot 2} + \\dots + \\frac{1}{${N} \\cdot ${N - 1}}$ toplamı kaçtır?`,
          ans: [N - 1, N],
          wrong: [[1, N], [N, N + 1], [N - 2, N - 1], [N - 1, N + 1]],
          sol: [`$\\frac{1}{n(n-1)} = \\frac{1}{n-1} - \\frac{1}{n}$`, `Terimler birbirini götürür: $1 - \\frac{1}{${N}} = ${fr(N - 1, N)}$`],
        });
      if (lv === 2) {
        const k = r.int(3, 6);
        const M = N + k;
        return fracQ({
          text: `$\\sum_{n=${k}}^{${M}} \\frac{1}{n(n-1)}$ toplamı kaçtır?`,
          ans: [M - k + 1, (k - 1) * M],
          wrong: [[M - k, k * M], [1, k - 1], [M - 1, M], [M - k + 1, k * M]],
          sol: [`$\\frac{1}{n(n-1)} = \\frac{1}{n-1} - \\frac{1}{n}$`, `Kalan: $\\frac{1}{${k - 1}} - \\frac{1}{${M}} = ${fr(M - k + 1, (k - 1) * M)}$`],
        });
      }
      const m = r.pick([10, 20, 50, 100, 200, 500, 1000]);
      return numQ({
        text: `$\\zeta(2)$\'nin ilk $N$ teriminden sonra kalan kuyruk, $\\frac{1}{N}$\'den küçüktür. Bu sınırı kullanarak kalanın $\\frac{1}{${m}}$\'den küçük olmasını garanti eden en küçük $N$ kaçtır?`,
        ans: m,
        wrong: [m - 1, m + 1, Math.round(Math.sqrt(m)), 2 * m],
        sol: [`Kuyruk $< \\sum_{n > N} (\\frac{1}{n-1} - \\frac{1}{n}) = \\frac{1}{N}$`, `$\\frac{1}{N} \\le \\frac{1}{${m}} \\iff N \\ge ${m}$`, `En küçük $N = ${m}$`],
      });
    },
    // Euler factors
    (r, lv) => {
      if (lv < 3) {
        const p = r.pick([2, 3, 5, 7, 11]);
        const s = lv;
        const ps = p ** s;
        return fracQ({
          text: `Euler çarpımında $p = ${p}$ çarpanı $\\frac{1}{1 - ${p}^{-${s}}}$ kaçtır? (Yani $1 + \\frac{1}{${p}^{${s}}} + \\frac{1}{${p}^{${2 * s}}} + \\dots$)`,
          ans: [ps, ps - 1],
          wrong: [[ps - 1, ps], [ps, ps + 1], [1, ps - 1], [p, p - 1 + s]],
          sol: [`Geometrik seri, $r = \\frac{1}{${ps}}$`, `$\\frac{1}{1 - \\frac{1}{${ps}}} = ${fr(ps, ps - 1)}$`],
        });
      }
      const [ps, s, ans] = r.pick([
        [[2, 3], 1, [3, 1]],
        [[2, 3, 5], 1, [15, 4]],
        [[2, 3, 5, 7], 1, [35, 8]],
        [[2, 3], 2, [3, 2]],
        [[2, 3, 5], 2, [25, 16]],
        [[2, 5], 1, [5, 2]],
      ] as [number[], number, [number, number]][]);
      const facs = ps.map((p) => fr(p ** s, p ** s - 1));
      return fracQ({
        text: `$\\prod_{p \\in \\{${ps.join(', ')}\\}} \\frac{1}{1 - p^{-${s}}}$ çarpımı kaçtır? (Yalnız bu asallar.)`,
        ans,
        wrong: [[ans[1], ans[0]], [ans[0] + 1, ans[1]], [ans[0], ans[1] + 1], [ps.length + 1, ps.length]],
        sol: [`Çarpanlar: $${facs.join(' \\cdot ')}$`, `Çarpım: $${fr(ans[0], ans[1])}$`, s === 1 ? 'Bu, asal çarpanları yalnız bunlar olan sayıların terslerinin toplamıdır; asal eklendikçe sınırsız büyür.' : `$\\zeta(2) \\approx 1{,}645$\'e soldan yaklaşır.`],
      });
    },
  ],
};

export default [kutupsal, birim, cebirTemel, zeta] satisfies Lesson[];
