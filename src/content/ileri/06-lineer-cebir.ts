// İleri · Lineer cebir
import type { Geo, Lesson, Rng, Visual } from '../types';
import { mcq, numQ } from '../../core/q';
import { tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
type M2 = [[number, number], [number, number]];
type V2 = [number, number];

/** a matrix in LaTeX */
const mat = (rows: (number | string)[][]) => `\\begin{pmatrix} ${rows.map((r) => r.join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;
/** a column vector in LaTeX */
const col = (v: number[]) => mat(v.map((x) => [x]));
/** a vector written as a pair: (3, -2) */
const pair = (v: (number | string)[]) => `(${v.join(', ')})`;
/** a number in a product: negative numbers get brackets */
const pn = (x: number) => (x < 0 ? `(${x})` : String(x));
/** a coefficient before a name: 1 is not written */
const cf = (x: number) => (x === 1 ? '' : pn(x));

const mul = (A: M2, v: V2): V2 => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
const mm = (A: number[][], B: number[][]): number[][] => A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => s + a * B[k][j], 0)));
const det2 = (A: number[][]) => A[0][0] * A[1][1] - A[0][1] * A[1][0];
const dot = (u: number[], v: number[]) => u.reduce((s, a, i) => s + a * v[i], 0);

/** vector options: the right one and different wrong ones (padded with near vectors) */
function vecQ(o: { text: string; ans: number[]; wrong: number[][]; sol: string[]; viz?: Visual; r: Rng }) {
  const key = (v: number[]) => v.join(',');
  const seen = new Set([key(o.ans)]);
  const wrong: string[] = [];
  const add = (v: number[]) => {
    if (seen.has(key(v)) || wrong.length >= 4) return;
    seen.add(key(v));
    wrong.push(`$${pair(v)}$`);
  };
  o.wrong.forEach(add);
  for (let t = 0; wrong.length < 4 && t < 50; t++) add(o.ans.map((x, i) => (i === t % o.ans.length ? x + o.r.pick([-2, -1, 1, 2]) : x)));
  return mcq({ text: o.text, viz: o.viz, right: `$${pair(o.ans)}$`, wrong, sol: o.sol });
}

/** a geometry drawing of arrows from the origin */
function arrows(vs: { v: V2; name: string; tone?: 'ok' | 'info' | 'warn' | 'acc' | 'err' | 'vio' }[], extra: Partial<Geo> = {}): Geo {
  const pts: Record<string, [number, number]> = { O: [0, 0] };
  vs.forEach((a) => (pts[a.name] = a.v));
  return { t: 'geo', axes: true, pts, segs: vs.map((a) => ({ s: 'O' + a.name, arrow: true, tone: a.tone ?? 'acc' })), hide: ['O'], ...extra };
}

// ---------------------------------------------------------------- Vektörler
const vektorler: Lesson = {
  id: 'ileri-vektorler',
  goal: 'Vektörleri bileşenleriyle toplayabilir, bir sayıyla çarpabilir, uzunluğunu bulabilir ve iç çarpımla iki vektörün dik olup olmadığına karar verebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir uçak kuzeye uçuyor, rüzgâr doğudan batıya esiyor. Uçak gerçekte nereye gider?\n\n"Saatte 300 km" demek yetmez; **hangi yöne** olduğu da gerekir. Hem büyüklüğü hem yönü olan niceliklere **vektör** denir: hız, kuvvet, yer değiştirme.',
      viz: { t: 'geo', pts: { O: [0, 0], N: [0, 3], G: [-1, 3] }, segs: [{ s: 'ON', arrow: true, tone: 'info', label: 'uçak' }, { s: 'NG', arrow: true, tone: 'ok', label: 'rüzgâr' }, { s: 'OG', arrow: true, tone: 'acc', label: 'gerçek yol' }], hide: ['O', 'N', 'G'], note: 'Şekil ölçekli değildir.' },
    },
    {
      k: 'explain',
      text: 'Vektörü bir ok olarak çiz. "$3$ birim sağa, $4$ birim yukarı" giden ok: $\\vec v = (3, 4)$. Bu sayılara **bileşen** denir.\n\nOkun boyu, **uzunluk** $|\\vec v|$, Pisagor\'dan gelir: $|\\vec v| = \\sqrt{3^2 + 4^2} = 5$.',
      viz: { t: 'geo', axes: true, pts: { O: [0, 0], P: [3, 0], V: [3, 4] }, segs: [{ s: 'OV', arrow: true, tone: 'acc', label: '5' }, { s: 'OP', dash: true, label: '3' }, { s: 'PV', dash: true, label: '4' }], rights: ['OPV'], hide: ['O', 'P'] },
      rule: '$\\vec v = (a, b)$ vektörünün uzunluğu $|\\vec v| = \\sqrt{a^2 + b^2}$ (Pisagor).',
    },
    {
      k: 'explain',
      text: 'İki vektörü toplamak için ikinciyi birincinin ucundan başlat. Başlangıçtan son uca giden ok toplamdır: **uç uca ekleme**.\n\nBileşenlerde bu, ayrı ayrı toplamaktır: $(3, 1) + (1, 2) = (4, 3)$. Önce sağa $3 + 1$, yukarı $1 + 2$ gittin.',
      viz: { t: 'geo', axes: true, pts: { O: [0, 0], U: [3, 1], W: [4, 3] }, segs: [{ s: 'OU', arrow: true, tone: 'info' }, { s: 'UW', arrow: true, tone: 'ok' }, { s: 'OW', arrow: true, tone: 'acc' }], hide: ['O'] },
      rule: '$(a, b) + (c, d) = (a + c, b + d)$: vektörler bileşen bileşen toplanır.',
    },
    {
      k: 'quiz',
      text: '$\\vec u = (2, -1)$ ve $\\vec v = (-3, 4)$ ise $\\vec u + \\vec v$ nedir?',
      options: ['$(5, -5)$', '$(-1, 3)$', '$(-6, -4)$', '$(1, 3)$', '$(-1, 5)$'],
      answer: 1,
      viz: arrows([{ v: [2, -1], name: 'U', tone: 'info' }, { v: [-3, 4], name: 'V', tone: 'ok' }]),
      why: '$(2 + (-3), \\; -1 + 4) = (-1, 3)$. $(5, -5)$ çıkarma yapılmış; $(-6, -4)$ bileşenler çarpılmış.',
    },
    {
      k: 'explain',
      text: 'Vektörü bir $k$ sayısıyla çarpmak her bileşeni $k$ ile çarpar: $k(a, b) = (ka, kb)$. Ok aynı doğru üzerinde kalır; boyu $|k|$ katına çıkar. $k < 0$ ise yön ters döner. Sürgüyle $k$\'yi değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: -2, max: 3, step: 0.5, value: 2 },
        view: (k) => arrows([{ v: [2, 1], name: 'V', tone: 'info' }, ...(k === 0 ? [] : [{ v: [2 * k, k] as V2, name: 'K', tone: 'acc' as const }])], { hide: ['O', 'K'] }),
        caption: (k) => `$${tex(k)} \\cdot (2, 1) = (${tex(2 * k)}, ${tex(k)})$`,
      },
      rule: '$k(a, b) = (ka, kb)$: boy $|k|$ katına çıkar; $k < 0$ ise yön ters döner.',
    },
    {
      k: 'input',
      text: '$\\vec v = (-5, 12)$ vektörünün uzunluğu kaçtır?',
      answer: 13,
      viz: { t: 'geo', axes: true, pts: { O: [0, 0], P: [-5, 0], V: [-5, 12] }, segs: [{ s: 'OV', arrow: true, tone: 'warn', label: '?' }, { s: 'OP', dash: true, label: '5' }, { s: 'PV', dash: true, label: '12' }], rights: ['OPV'], hide: ['O', 'P'] },
      hints: ['$|\\vec v| = \\sqrt{a^2 + b^2}$', '$(-5)^2 = 25$ ve $12^2 = 144$.'],
      solution: '$|\\vec v| = \\sqrt{25 + 144} = \\sqrt{169} = 13$. Eksi işareti kare alınınca kaybolur: uzunluk negatif olmaz.',
    },
    {
      k: 'explain',
      text: '$\\vec u = (a, b)$ ve $\\vec v = (c, d)$ için **iç çarpım** bir sayıdır: $\\vec u \\cdot \\vec v = ac + bd$.\n\nÖrnek: $(3, 1) \\cdot (1, 2) = 3 + 2 = 5$. Bu sayı, iki okun arasındaki açıyı söyler. Tahtada açıyı değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'θ', min: 0, max: 180, step: 15, value: 45, unit: '°' },
        view: (deg) => {
          const a = Math.atan2(1, 3);
          const t = (deg * Math.PI) / 180;
          const r5 = Math.sqrt(5);
          return {
            t: 'plot',
            x: [-2.5, 3.5],
            y: [-1, 2.5],
            equal: true,
            segs: [
              { a: [0, 0], b: [3, 1], arrow: true, tone: 'acc', label: 'u' },
              { a: [0, 0], b: [r5 * Math.cos(a + t), r5 * Math.sin(a + t)], arrow: true, tone: 'info', label: 'v' },
            ],
            curves: deg > 0 ? [{ p: (s) => [0.8 * Math.cos(s), 0.8 * Math.sin(s)], t: [a, a + t], tone: 'dim' }] : [],
          };
        },
        caption: (deg) => {
          const d = Math.round(Math.sqrt(50) * Math.cos((deg * Math.PI) / 180) * 100) / 100 + 0;
          const what = deg === 0 ? ' > 0$: oklar aynı yönde' : deg === 180 ? ' < 0$: oklar zıt yönde' : d > 0 ? ' > 0$: dar açı' : d < 0 ? ' < 0$: geniş açı' : '$: iki ok dik';
          return `$\\theta = ${deg}^\\circ$: $\\vec u \\cdot \\vec v = ${tex(d)}${what}.`;
        },
        play: true,
      },
      rule: 'İç çarpım: $(a, b) \\cdot (c, d) = ac + bd$. Sonuç bir sayıdır.',
    },
    {
      k: 'example',
      text: 'İspat: $\\vec u \\cdot \\vec v = |\\vec u| \\, |\\vec v| \\cos\\theta$ ($\\theta$: iki ok arasındaki açı). Sonuç: dik olmak $\\vec u \\cdot \\vec v = 0$ demektir.',
      viz: { t: 'geo', pts: { O: [0, 0], U: [3, 1], V: [1, 2] }, segs: [{ s: 'OU', arrow: true, tone: 'acc', label: 'u' }, { s: 'OV', arrow: true, tone: 'info', label: 'v' }, { s: 'VU', arrow: true, dash: true, tone: 'dim', label: 'u − v' }], angles: [{ a: 'UOV', label: 'θ' }], hide: ['O', 'U', 'V'] },
      lines: [
        'Okların uçlarını birleştir: üçgenin üçüncü kenarı $\\vec u - \\vec v = (a - c, b - d)$.',
        'Bileşenlerle: $|\\vec u - \\vec v|^2 = (a-c)^2 + (b-d)^2 = |\\vec u|^2 + |\\vec v|^2 - 2(ac + bd)$',
        'Kosinüs teoremiyle: $|\\vec u - \\vec v|^2 = |\\vec u|^2 + |\\vec v|^2 - 2|\\vec u||\\vec v|\\cos\\theta$',
        'İki satırı karşılaştır: $ac + bd = |\\vec u||\\vec v|\\cos\\theta$',
        '$\\theta = 90^\\circ$ ise $\\cos\\theta = 0$. Sıfır olmayan iki vektör ancak iç çarpımları $0$ ise diktir.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Uzunluklar toplanmaz. $(3, 0) + (0, 4) = (3, 4)$ ve uzunluğu $5$, $3 + 4 = 7$ değil. Üçgende bir kenar öteki ikisinin toplamından kısadır: $|\\vec u + \\vec v| \\le |\\vec u| + |\\vec v|$.\n\nİç çarpımın sonucu da vektör değil, bir sayıdır.',
      viz: { t: 'geo', axes: true, pts: { O: [0, 0], A: [3, 0], B: [3, 4] }, segs: [{ s: 'OA', arrow: true, tone: 'info', label: '3' }, { s: 'AB', arrow: true, tone: 'ok', label: '4' }, { s: 'OB', arrow: true, tone: 'acc', label: '5' }], hide: ['O', 'A', 'B'] },
      rule: 'Üçgen eşitsizliği: $|\\vec u + \\vec v| \\le |\\vec u| + |\\vec v|$.',
    },
    {
      k: 'quiz',
      text: 'Hangisi $(2, 3)$ vektörüne **diktir**?',
      options: ['$(3, 2)$', '$(-2, -3)$', '$(-3, 2)$', '$(2, -3)$', '$(1, 1)$'],
      answer: 2,
      why: '$(2, 3) \\cdot (-3, 2) = -6 + 6 = 0$. Bileşenleri yer değiştirip birinin işaretini çevirmek $90^\\circ$ döndürür. $(2, -3)$ için iç çarpım $4 - 9 = -5$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1880 dolayı',
      who: 'Josiah Willard Gibbs ve Oliver Heaviside',
      text: 'Kuvvetlerin paralelkenarla toplandığı yüzyıllardır biliniyordu. 1840\'larda Hamilton ve Grassmann daha genel cebirler kurdu.\n\nBugünkü vektör yazımını 1880 dolayında fizikçiler Gibbs ve Heaviside, elektrik ve manyetizma hesapları için sadeleştirdi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Oyunlarda her karakterin konumu ve hızı bir vektördür; her karede konum $+$ hız hesaplanır.\n- Fizikte bir kuvvetin yaptığı iş, kuvvet ile yer değiştirmenin iç çarpımıdır.\n- Arama motorları belgeleri vektöre çevirir; iki belgenin benzerliğini aralarındaki açının kosinüsüyle ölçer.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Vektör: büyüklük ve yön; $(a, b)$ bileşenleriyle yazılır, uzunluğu $\\sqrt{a^2 + b^2}$.\n- Toplama bileşen bileşen; $k\\vec v$ boyu $|k|$ katına çıkarır.\n- $\\vec u \\cdot \\vec v = ac + bd = |\\vec u||\\vec v|\\cos\\theta$; $0$ ise diktir.\n\nKarıştırma: iç çarpım bir **sayıdır**, vektör değildir.',
    },
  ],
  gens: [
    // linear combination
    (r, lv) => {
      const u: V2 = [r.int(-5, 5), r.int(-5, 5)];
      const v: V2 = [r.nz(-5, 5), r.int(-5, 5)];
      const k = lv === 1 ? 1 : r.pick([2, 3, -2]);
      const m = lv === 3 ? r.pick([-1, -2, -3, 2]) : 1;
      const ans = [k * u[0] + m * v[0], k * u[1] + m * v[1]];
      const ku = k === 1 ? '\\vec u' : `${k}\\vec u`;
      const mv = m === 1 ? '+ \\vec v' : m === -1 ? '- \\vec v' : m < 0 ? `- ${-m}\\vec v` : `+ ${m}\\vec v`;
      return vecQ({
        r,
        text: `$\\vec u = ${pair(u)}$ ve $\\vec v = ${pair(v)}$ ise $${ku} ${mv}$ nedir?`,
        ans,
        wrong: [
          [k * u[0] - m * v[0], k * u[1] - m * v[1]],
          [u[0] + m * v[0], u[1] + m * v[1]],
          [k * u[0] + m * v[1], k * u[1] + m * v[0]],
          [k * u[0] * m * v[0], k * u[1] * m * v[1]],
          [-ans[0], ans[1]],
        ],
        sol: [`$${ku} = ${pair([k * u[0], k * u[1]])}$`, `$${m}\\vec v = ${pair([m * v[0], m * v[1]])}$`.replace('$1\\vec v', '$\\vec v'), `Bileşen bileşen topla: $${pair(ans)}$`],
      });
    },
    // length
    (r, lv) => {
      const triples: V2[] = [[3, 4], [5, 12], [8, 15], [7, 24], [6, 8], [9, 12], [20, 21]];
      const [p, q] = r.pick(triples);
      const s = lv === 1 ? 1 : r.int(1, 3);
      const a = s * p * (r.bool() ? 1 : -1);
      const b = s * q * (r.bool() ? 1 : -1);
      const len = Math.sqrt(a * a + b * b);
      if (lv === 3) {
        // the length of u - v
        const u: V2 = [r.int(-6, 6), r.int(-6, 6)];
        const v: V2 = [u[0] - a, u[1] - b];
        return numQ({
          text: `$A${pair(u)}$ ve $B${pair(v)}$ noktaları veriliyor. $\\overrightarrow{BA}$ vektörünün uzunluğu (yani $|AB|$) kaçtır?`,
          ans: len,
          wrong: [Math.abs(a) + Math.abs(b), a * a + b * b, Math.abs(Math.abs(a) - Math.abs(b)), len + s],
          sol: [`$\\overrightarrow{BA} = A - B = ${pair([a, b])}$`, `Uzunluk: $\\sqrt{${pn(a)}^2 + ${pn(b)}^2} = \\sqrt{${a * a + b * b}} = ${len}$`],
        });
      }
      return numQ({
        text: `$\\vec v = ${pair([a, b])}$ vektörünün uzunluğu kaçtır?`,
        ans: len,
        wrong: [Math.abs(a) + Math.abs(b), a * a + b * b, Math.abs(a + b), len + 1],
        sol: [`$|\\vec v| = \\sqrt{${pn(a)}^2 + ${pn(b)}^2}$`, `$= \\sqrt{${a * a} + ${b * b}} = \\sqrt{${a * a + b * b}} = ${len}$`],
      });
    },
    // dot product and right angles
    (r, lv) => {
      if (lv === 1) {
        const u: V2 = [r.int(-6, 6), r.int(-6, 6)];
        const v: V2 = [r.int(-6, 6), r.nz(-6, 6)];
        const ans = dot(u, v);
        return numQ({
          text: `$\\vec u = ${pair(u)}$ ve $\\vec v = ${pair(v)}$ ise $\\vec u \\cdot \\vec v$ kaçtır?`,
          ans,
          wrong: [u[0] * v[1] + u[1] * v[0], u[0] * v[0] - u[1] * v[1], u[0] + v[0] + u[1] + v[1], -ans],
          positive: false,
          sol: [`$\\vec u \\cdot \\vec v = ${pn(u[0])} \\cdot ${pn(v[0])} + ${pn(u[1])} \\cdot ${pn(v[1])}$`, `$= ${u[0] * v[0]} + ${pn(u[1] * v[1])} = ${ans}$`],
        });
      }
      if (lv === 2) {
        // (a, x) ⊥ (c, d): ac + xd = 0
        const d = r.pick([1, 2, 3, -2, 4]);
        const x = r.nz(-6, 6);
        const c = r.nz(-6, 6);
        const a0 = (-x * d) / c;
        const a = Number.isInteger(a0) ? a0 : -x * d;
        const cc = Number.isInteger(a0) ? c : 1;
        return numQ({
          text: `$\\vec u = (${a}, x)$ ve $\\vec v = (${cc}, ${d})$ vektörleri birbirine dik. $x$ kaçtır?`,
          ans: x,
          wrong: [-x, x + 1, d === 0 ? x + 2 : a * cc, x * 2],
          positive: false,
          sol: ['Dik vektörlerin iç çarpımı $0$.', `$${pn(a)} \\cdot ${pn(cc)} + x \\cdot ${pn(d)} = 0$`, `$${a * cc} ${d < 0 ? '-' : '+'} ${Math.abs(d) === 1 ? '' : Math.abs(d)}x = 0$, yani $x = ${x}$`],
        });
      }
      const u: V2 = [r.int(-6, 6), r.nz(-6, 6)];
      const v: V2 = [r.nz(-6, 6), r.int(-6, 6)];
      const ans = dot(u, u) - dot(v, v);
      return numQ({
        text: `$\\vec u = ${pair(u)}$ ve $\\vec v = ${pair(v)}$ ise $(\\vec u + \\vec v) \\cdot (\\vec u - \\vec v)$ kaçtır?`,
        ans,
        wrong: [dot(u, u) + dot(v, v), -ans, dot(u, v), ans + 2 * dot(u, v)],
        positive: false,
        sol: [`$\\vec u + \\vec v = ${pair([u[0] + v[0], u[1] + v[1]])}$, $\\vec u - \\vec v = ${pair([u[0] - v[0], u[1] - v[1]])}$`, `İç çarpım: $${pn(u[0] + v[0])} \\cdot ${pn(u[0] - v[0])} + ${pn(u[1] + v[1])} \\cdot ${pn(u[1] - v[1])} = ${ans}$`, `Kısa yol: $|\\vec u|^2 - |\\vec v|^2 = ${dot(u, u)} - ${dot(v, v)} = ${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Matrisler
const SCALE_A = [
  [2, -1],
  [0, 3],
];

const matrisler: Lesson = {
  id: 'ileri-matrisler',
  goal: 'Matrisi okuyabilir, toplayıp bir sayıyla çarpabilir, bir denklem sistemini $A\\vec x = \\vec b$ biçiminde yazabilir ve birim matrisin rolünü açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir sistem:\n\n$$2x + 3y = 8$$\n\n$$x - y = -1$$\n\nBilinmeyen adlarını sil; geriye yalnız katsayılar kalır. Bütün bilgi bu sayılarda ve **yerlerinde**. Sayıları bir tabloya diz, tabloyla hesap yap.',
      viz: { t: 'table', head: ['$x$', '$y$', 'sağ taraf'], rows: [['$2$', '$3$', '$8$'], ['$1$', '$-1$', '$-1$']] },
    },
    {
      k: 'explain',
      text: 'Dikdörtgen biçiminde dizilmiş sayı tablosuna **matris** denir. $m$ satır ve $n$ sütunu varsa matris $m \\times n$ boyutludur.\n\n$a_{ij}$: $i$. satır, $j$. sütundaki eleman. Aşağıda $a_{12} = 3$, $a_{21} = 1$.',
      viz: { t: 'formula', tex: 'A = \\begin{pmatrix} 2 & 3 \\\\ 1 & -1 \\end{pmatrix}', note: '$2 \\times 2$ matris: sistemin katsayıları' },
      rule: '$m \\times n$ matris: $m$ satır, $n$ sütun. $a_{ij}$: $i$. satır, $j$. sütundaki eleman.',
    },
    {
      k: 'explain',
      text: 'Aynı boyuttaki iki matris **eleman eleman** toplanır. Bir sayıyla çarpmak her elemanı o sayıyla çarpar. Sürgüyle $k$\'yi değiştir ve $kA$\'yı izle.',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: -2, max: 3, value: 2 },
        view: (k) => ({ t: 'formula', tex: `${k} \\cdot ${mat(SCALE_A)} = ${mat(SCALE_A.map((r) => r.map((x) => k * x)))}` }),
        caption: (k) => `Her eleman $${k}$ ile çarpıldı.`,
      },
      rule: 'Aynı boyuttaki matrisler eleman eleman toplanır: $(A + B)_{ij} = a_{ij} + b_{ij}$. $kA$: her eleman $k$ ile çarpılır.',
    },
    {
      k: 'quiz',
      text: `$${mat([[1, -2], [0, 4]])} + ${mat([[3, 5], [-1, 2]])}$ toplamı nedir?`,
      options: [`$${mat([[4, 3], [-1, 6]])}$`, `$${mat([[4, -7], [1, 6]])}$`, `$${mat([[3, -10], [0, 8]])}$`, `$${mat([[4, 3], [1, 6]])}$`, `$${mat([[-2, -7], [1, 2]])}$`],
      answer: 0,
      why: 'Her konumu ayrı topla: $1 + 3 = 4$, $-2 + 5 = 3$, $0 + (-1) = -1$, $4 + 2 = 6$. Üçüncü şık elemanları çarpmış, ikinci şık çıkarmış.',
    },
    {
      k: 'explain',
      text: 'Matris ile vektörün çarpımı: her **satırın**, vektörle iç çarpımı.\n\n$$\\begin{pmatrix} 2 & 3 \\\\ 1 & -1 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} 2x + 3y \\\\ x - y \\end{pmatrix}$$\n\nBöylece sistem kısaca $A\\vec x = \\vec b$ olur: $\\vec b = (8, -1)$.',
      viz: { t: 'table', head: ['$A$\'nın satırı', '$\\cdot \\, (x, y)$'], rows: [['$(2, 3)$', '$2x + 3y$'], ['$(1, -1)$', '$x - y$']] },
      rule: '$A\\vec x$: $A$\'nın her satırı ile $\\vec x$\'in iç çarpımı. Her denklem sistemi $A\\vec x = \\vec b$ biçiminde yazılır.',
    },
    {
      k: 'example',
      text: `$A = ${mat([[2, 3], [1, -1]])}$ ve $\\vec x = ${col([1, 2])}$ için $A\\vec x$\'i hesapla. Sistemin çözümü bu mu?`,
      viz: { t: 'plot', x: [-1, 4], y: [-1, 5], fns: [{ f: (x) => (8 - 2 * x) / 3, label: '2x + 3y = 8', tone: 'info' }, { f: (x) => x + 1, label: 'x − y = −1', tone: 'ok' }], pts: [{ x: 1, y: 2, label: '(1, 2)', tone: 'acc' }] },
      lines: [
        '1. satır: $(2, 3) \\cdot (1, 2) = 2 \\cdot 1 + 3 \\cdot 2 = 8$',
        '2. satır: $(1, -1) \\cdot (1, 2) = 1 - 2 = -1$',
        `Sonuç: $A\\vec x = ${col([8, -1])}$`,
        'Bu tam olarak $\\vec b$. Demek ki $x = 1$, $y = 2$ sistemin çözümüdür.',
      ],
    },
    {
      k: 'input',
      text: `$A = ${mat([[3, 0, -1], [2, 5, 4]])}$ ve $\\vec x = ${col([2, -1, 3])}$ ise $A\\vec x$ vektörünün **ikinci** bileşeni kaçtır?`,
      answer: 11,
      hints: ['İkinci bileşen için ikinci satırı kullan: $(2, 5, 4)$.', '$(2, 5, 4) \\cdot (2, -1, 3)$ iç çarpımını hesapla.'],
      solution: '$2 \\cdot 2 + 5 \\cdot (-1) + 4 \\cdot 3 = 4 - 5 + 12 = 11$.',
    },
    {
      k: 'explain',
      text: 'Köşegeninde $1$, başka her yerde $0$ olan kare matrise **birim matris** denir: $I$.\n\n$I\\vec x = \\vec x$. Neden? $I$\'nın $i$. satırında yalnız $i$. yerde $1$ var. Bu satır, $\\vec x$\'ten yalnız $i$. bileşeni seçer.',
      viz: { t: 'table', head: ['$I$\'nın satırı', '$\\cdot \\, (x, y, z)$'], rows: [['$(1, 0, 0)$', '$x$'], ['$(0, 1, 0)$', '$y$'], ['$(0, 0, 1)$', '$z$']] },
      rule: 'Birim matris $I$: köşegende $1$, başka yerde $0$. Her $\\vec x$ için $I\\vec x = \\vec x$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Boyutlar uymalı. $2 \\times 3$ bir matrisle $3 \\times 2$ bir matris toplanmaz.\n\n$A\\vec x$ için $A$\'nın **sütun** sayısı, $\\vec x$\'in bileşen sayısına eşit olmalı. Sonuç vektörün bileşen sayısı ise $A$\'nın **satır** sayısıdır.',
      viz: { t: 'table', head: ['$A$', '$\\vec x$', '$A\\vec x$'], rows: [['$m \\times n$', '$n$ bileşen', '$m$ bileşen'], ['$2 \\times 3$', '$3$ bileşen', '$2$ bileşen']] },
    },
    {
      k: 'quiz',
      text: '$A$ matrisi $4 \\times 3$ boyutlu. $A\\vec x$ çarpımı tanımlıysa $\\vec x$ ve $A\\vec x$ kaçar bileşenlidir?',
      viz: { t: 'array', rows: 4, cols: 3 },
      options: ['$\\vec x$: 4, $A\\vec x$: 3', '$\\vec x$: 3, $A\\vec x$: 3', '$\\vec x$: 3, $A\\vec x$: 4', '$\\vec x$: 4, $A\\vec x$: 4', '$\\vec x$: 12, $A\\vec x$: 1'],
      answer: 2,
      why: 'Her satır $\\vec x$ ile iç çarpılır: satırda $3$ sayı var, $\\vec x$ de $3$ bileşenli olmalı. $4$ satır, $4$ iç çarpım verir: $A\\vec x$ $4$ bileşenli.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1850 – 1858',
      who: 'James Joseph Sylvester ve Arthur Cayley',
      text: 'Katsayıları tabloya dizerek denklem çözmek çok eskidir: Çin\'deki *Dokuz Bölüm* kitabında, yaklaşık 2000 yıl önce, vardır.\n\n**Matris** adını 1850\'de Sylvester verdi. Cayley 1858\'de matrislerle hesap yapmanın kurallarını yazdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Telefonundaki her fotoğraf bir sayı matrisidir: her eleman bir pikselin parlaklığı.\n- Hesap tabloları (Excel) satır ve sütunlarıyla bir matristir.\n- Makine öğrenmesi modelleri milyonlarca sayıyı matrislerde tutar ve her adımda matrisle vektör çarpar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Matris: $m \\times n$ sayı tablosu; $a_{ij}$ satır $i$, sütun $j$.\n- Toplama ve sayıyla çarpma eleman eleman.\n- $A\\vec x$: satırlarla iç çarpım; sistem $A\\vec x = \\vec b$ olur. $I\\vec x = \\vec x$.\n\nKarıştırma: $a_{ij}$\'de önce **satır**, sonra **sütun** gelir.',
    },
  ],
  gens: [
    // an entry of kA + mB
    (r, lv) => {
      const n = lv === 1 ? 2 : 3;
      const A = Array.from({ length: n }, () => Array.from({ length: n }, () => r.int(-5, 6)));
      const B = Array.from({ length: n }, () => Array.from({ length: n }, () => r.int(-5, 6)));
      const k = lv === 1 ? 1 : r.pick([2, 3]);
      const m = lv === 3 ? r.pick([-1, -2, 2]) : 1;
      let i = r.int(1, n);
      let j = r.int(1, n);
      if (i === j && n > 1) j = (j % n) + 1;
      const ans = k * A[i - 1][j - 1] + m * B[i - 1][j - 1];
      const expr = `${k === 1 ? '' : k}A ${m < 0 ? '-' : '+'} ${Math.abs(m) === 1 ? '' : Math.abs(m)}B`;
      return numQ({
        text: `$A = ${mat(A)}$ ve $B = ${mat(B)}$ ise $${expr}$ matrisinin $(${i}, ${j})$ elemanı (${i}. satır, ${j}. sütun) kaçtır?`,
        ans,
        wrong: [k * A[j - 1][i - 1] + m * B[j - 1][i - 1], k * A[i - 1][j - 1] - m * B[i - 1][j - 1], A[i - 1][j - 1] + B[i - 1][j - 1], ans + 1],
        positive: false,
        sol: [`$a_{${i}${j}} = ${A[i - 1][j - 1]}$, $b_{${i}${j}} = ${B[i - 1][j - 1]}$`, `$${k} \\cdot ${pn(A[i - 1][j - 1])} + ${pn(m)} \\cdot ${pn(B[i - 1][j - 1])} = ${ans}$`],
      });
    },
    // A times a vector
    (r, lv) => {
      const n = lv === 1 ? 2 : 3;
      const A = Array.from({ length: n }, () => Array.from({ length: n }, () => r.int(lv === 3 ? -5 : -2, 5)));
      const x = Array.from({ length: n }, () => r.int(lv === 1 ? 0 : -3, 4));
      const ans = A.map((row) => dot(row, x));
      const colwise = A[0].map((_, j) => A.reduce((s, row, i) => s + row[j] * x[i], 0));
      return vecQ({
        r,
        text: `$A = ${mat(A)}$ ve $\\vec x = ${col(x)}$ ise $A\\vec x$ nedir?`,
        ans,
        wrong: [colwise, A.map((row) => row.reduce((s, a) => s + a, 0) * x[0]), A.map((row, i) => row[i] * x[i]), ans.map((v, i) => (i === 0 ? -v : v))],
        sol: A.map((row, i) => `${i + 1}. satır: $${row.map((a, j) => `${pn(a)} \\cdot ${pn(x[j])}`).join(' + ')} = ${ans[i]}$`).concat([`$A\\vec x = ${pair(ans)}$`]),
      });
    },
    // the coefficient matrix of a system
    (r, lv) => {
      const vars = ['x', 'y', 'z'];
      const n = lv === 1 ? 2 : 3;
      const A = Array.from({ length: n }, () => Array.from({ length: n }, () => r.int(-4, 5)));
      if (lv === 3) A[r.int(0, n - 1)][r.int(0, n - 1)] = 0;
      A.forEach((row) => {
        if (row.filter((a) => a !== 0).length === 0) row[0] = 1;
      });
      const b = Array.from({ length: n }, () => r.int(-9, 9));
      const term = (a: number, v: string, first: boolean) => (a === 0 ? '' : `${a < 0 ? (first ? '-' : ' - ') : first ? '' : ' + '}${Math.abs(a) === 1 ? '' : Math.abs(a)}${v}`);
      const eq = (row: number[], bi: number) => {
        let s = '';
        row.forEach((a, j) => (s += term(a, vars[j], s === '')));
        return `${s} = ${bi}`;
      };
      const i = r.int(1, n);
      const j = r.int(1, n);
      const ans = A[i - 1][j - 1];
      return numQ({
        text: `Sistem $A\\vec x = \\vec b$ biçiminde yazılıyor ($\\vec x = ${pair(vars.slice(0, n))}$):\n\n${A.map((row, k) => `$$${eq(row, b[k])}$$`).join('\n\n')}\n\nKatsayı matrisi $A$\'nın $(${i}, ${j})$ elemanı kaçtır?`,
        ans,
        wrong: [A[j - 1][i - 1], -ans, b[i - 1], ans === 0 ? 1 : ans + 1],
        positive: false,
        sol: [`$${i}$. satır, $${i}$. denklemin katsayılarıdır.`, `$${j}$. sütun, $${vars[j - 1]}$ bilinmeyeninin katsayısıdır${ans === 0 ? ' (denklemde yoksa katsayısı $0$)' : ''}.`, `$a_{${i}${j}} = ${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Matris çarpımı
const TRI: [number, number][] = [
  [1, 0],
  [3, 0],
  [1, 2],
];

/** a triangle and its image under A */
function beforeAfter(A: M2): Geo {
  const img = TRI.map((p) => mul(A, p as V2));
  return {
    t: 'geo',
    axes: true,
    pts: { A: TRI[0], B: TRI[1], C: TRI[2], "A'": img[0], "B'": img[1], "C'": img[2] },
    polys: [{ p: 'ABC', fill: 'info' }, { p: "A'B'C'", fill: 'acc' }],
  };
}

const ROT90: M2 = [
  [0, -1],
  [1, 0],
];
const REFX: M2 = [
  [1, 0],
  [0, -1],
];

const TRANSFORMS: { name: string; M: M2 }[] = [
  { name: 'orijin etrafında $90^\\circ$ döndürme', M: ROT90 },
  { name: 'orijin etrafında $180^\\circ$ döndürme', M: [[-1, 0], [0, -1]] },
  { name: '$x$ eksenine göre yansıma', M: REFX },
  { name: '$y$ eksenine göre yansıma', M: [[-1, 0], [0, 1]] },
  { name: '$y = x$ doğrusuna göre yansıma', M: [[0, 1], [1, 0]] },
  { name: '$2$ kat büyütme', M: [[2, 0], [0, 2]] },
];

const carpim: Lesson = {
  id: 'ileri-matris-carpimi',
  goal: 'İki matrisi satır × sütun kuralıyla çarpabilir, bir matrisin düzlemi nasıl döndürdüğünü, yansıttığını, büyüttüğünü görebilir ve $AB \\ne BA$ olabileceğini açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir oyunda karakteri önce $90^\\circ$ döndürüp sonra aynada yansıtıyorsun. Her karede milyonlarca nokta için iki ayrı hesap mı yapılmalı?\n\nİki işlemi **tek** matrise toplayabilirsek bir hesap yeter. Bunun yolu matris çarpımıdır.',
      viz: {
        t: 'geo',
        axes: true,
        pts: { A: [1, 0], B: [3, 0], C: [1, 2], P: [0, 1], Q: [0, 3], R: [-2, 1], K: [0, -1], L: [0, -3], M: [-2, -1] },
        polys: [{ p: 'ABC', fill: 'info' }, { p: 'PQR', fill: 'ok' }, { p: 'KLM', fill: 'acc' }],
        hide: ['A', 'B', 'C', 'P', 'Q', 'R', 'K', 'L', 'M'],
        texts: [{ at: [2.3, 1.3], s: '1', tone: 'info' }, { at: [-1.6, 2.3], s: '2', tone: 'ok' }, { at: [-1.6, -2.3], s: '3', tone: 'acc' }],
        note: '1 → 2: 90° döndürme; 2 → 3: x eksenine göre yansıma.',
      },
    },
    {
      k: 'explain',
      text: '$2 \\times 2$ bir matris düzlemdeki her noktayı başka bir noktaya taşır: $\\vec p \\mapsto A\\vec p$. Önemli gözlem:\n\n$A(1, 0)$, $A$\'nın **1. sütunu**; $A(0, 1)$, **2. sütunudur**. Matris, iki birim okun nereye gittiğini söyler. Aşağıda $A = 2I$: üçgen iki kat büyüdü.',
      viz: beforeAfter([
        [2, 0],
        [0, 2],
      ]),
      rule: '$A$\'nın sütunları, $(1, 0)$ ve $(0, 1)$ birim vektörlerinin görüntüleridir.',
    },
    {
      k: 'explain',
      text: '$\\theta$ açısı kadar döndürmede $(1, 0) \\mapsto (\\cos\\theta, \\sin\\theta)$ ve $(0, 1) \\mapsto (-\\sin\\theta, \\cos\\theta)$. Bunlar sütunlara yazılır. Sürgüyle açıyı değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'θ', min: 0, max: 360, step: 30, value: 90, unit: '°' },
        view: (deg) => {
          const t = (deg * Math.PI) / 180;
          const c = Math.round(Math.cos(t) * 1000) / 1000;
          const s = Math.round(Math.sin(t) * 1000) / 1000;
          const R: M2 = [
            [c, -s],
            [s, c],
          ];
          return { ...beforeAfter(R), note: `θ = ${deg}°` };
        },
        play: true,
        caption: (deg) => `Döndürme matrisi: $\\begin{pmatrix} \\cos ${deg}^\\circ & -\\sin ${deg}^\\circ \\\\ \\sin ${deg}^\\circ & \\cos ${deg}^\\circ \\end{pmatrix}$`,
      },
      rule: '$\\theta$ kadar döndürme: $\\begin{pmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{pmatrix}$',
    },
    {
      k: 'quiz',
      text: `$90^\\circ$ döndürme matrisi $${mat(ROT90)}$. $(3, 1)$ noktası nereye gider?`,
      options: ['$(1, 3)$', '$(-1, 3)$', '$(1, -3)$', '$(-3, -1)$', '$(3, -1)$'],
      answer: 1,
      viz: { t: 'geo', axes: true, pts: { O: [0, 0], P: [3, 1] }, segs: [{ s: 'OP', arrow: true, tone: 'info' }], circles: [{ c: 'O', through: 'P', dash: true, tone: 'dim' }], hide: ['O'] },
      why: '1. satır: $0 \\cdot 3 + (-1) \\cdot 1 = -1$. 2. satır: $1 \\cdot 3 + 0 \\cdot 1 = 3$. Sonuç $(-1, 3)$. $(1, -3)$ ise saat yönünde döndürmedir.',
    },
    {
      k: 'explain',
      text: 'Önce $B$, sonra $A$ uygula: $A(B\\vec p)$. Bunu tek bir matris yapar: $AB$. Elemanları **satır × sütun** kuralıyla bulunur:\n\n$(AB)_{ij}$ $=$ $A$\'nın $i$. satırı ile $B$\'nin $j$. sütununun iç çarpımı.',
      viz: {
        t: 'geo',
        axes: true,
        pts: { O: [0, 0], P: [2, 1], Q: [-1, 2], S: [-2, 4] },
        segs: [{ s: 'OP', arrow: true, tone: 'info' }, { s: 'OQ', arrow: true, tone: 'ok' }, { s: 'OS', arrow: true, tone: 'acc' }, { s: 'PQ', dash: true, tone: 'dim', label: 'B' }, { s: 'QS', dash: true, tone: 'dim', label: 'A' }],
        hide: ['O', 'P', 'Q', 'S'],
        texts: [{ at: [2.3, 0.6], s: 'p', tone: 'info' }, { at: [-1.6, 1.6], s: 'Bp', tone: 'ok' }, { at: [-2.7, 4], s: 'ABp', tone: 'acc' }],
        note: 'B: 90° döndürme, A: 2 kat büyütme.',
      },
      rule: '$(AB)_{ij}$: $A$\'nın $i$. satırı ile $B$\'nin $j$. sütununun iç çarpımı. $AB$ önce $B$\'yi, sonra $A$\'yı uygular.',
    },
    {
      k: 'example',
      text: `$A = ${mat([[1, 2], [3, 4]])}$ ve $B = ${mat([[0, 1], [5, -1]])}$ için $AB$\'yi hesapla.`,
      viz: { t: 'table', head: ['', 'sütun $(0, 5)$', 'sütun $(1, -1)$'], rows: [['satır $(1, 2)$', '$10$', '$-1$'], ['satır $(3, 4)$', '$20$', '$-1$']] },
      lines: [
        '$(1, 1)$: 1. satır $\\cdot$ 1. sütun $= 1 \\cdot 0 + 2 \\cdot 5 = 10$',
        '$(1, 2)$: 1. satır $\\cdot$ 2. sütun $= 1 \\cdot 1 + 2 \\cdot (-1) = -1$',
        '$(2, 1)$: 2. satır $\\cdot$ 1. sütun $= 3 \\cdot 0 + 4 \\cdot 5 = 20$',
        '$(2, 2)$: 2. satır $\\cdot$ 2. sütun $= 3 \\cdot 1 + 4 \\cdot (-1) = -1$',
        `Sonuç: $AB = ${mat([[10, -1], [20, -1]])}$`,
      ],
    },
    {
      k: 'input',
      text: `$A = ${mat([[2, -1], [0, 3]])}$ ve $B = ${mat([[4, 1], [2, 5]])}$ ise $AB$ matrisinin $(1, 2)$ elemanı kaçtır?`,
      answer: -3,
      hints: ['$A$\'nın 1. satırı: $(2, -1)$. $B$\'nin 2. sütunu: $(1, 5)$.', 'İç çarpım: $2 \\cdot 1 + (-1) \\cdot 5$'],
      solution: '$(AB)_{12} = 2 \\cdot 1 + (-1) \\cdot 5 = 2 - 5 = -3$.',
    },
    {
      k: 'explain',
      tag: 'neden',
      text: 'Sıra önemlidir. $R$: $90^\\circ$ döndürme, $Y$: $x$ eksenine yansıma. $(1, 0)$ noktasını izle:\n\n- $Y$ sonra $R$: $(1, 0) \\to (1, 0) \\to (0, 1)$\n- $R$ sonra $Y$: $(1, 0) \\to (0, 1) \\to (0, -1)$\n\nSonuç farklı: $RY \\ne YR$.',
      viz: { t: 'geo', axes: true, pts: { O: [0, 0], P: [1, 0], Q: [0, 1], S: [0, -1] }, segs: [{ s: 'OP', arrow: true, tone: 'info' }, { s: 'OQ', arrow: true, tone: 'ok' }, { s: 'OS', arrow: true, tone: 'err' }], hide: ['O', 'Q', 'S'], texts: [{ at: [0.35, 1], s: 'RY', tone: 'ok' }, { at: [0.35, -1], s: 'YR', tone: 'err' }] },
      rule: 'Matris çarpımı değişmeli değildir: genel olarak $AB \\ne BA$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$AB$ için $A$\'nın **sütun** sayısı, $B$\'nin **satır** sayısına eşit olmalı: satır ile sütun aynı uzunlukta olmalı ki iç çarpım yapılsın.\n\n$A$: $m \\times n$, $B$: $n \\times p$ ise $AB$: $m \\times p$. Örnek: $2 \\times 3$ çarpı $3 \\times 4$ $=$ $2 \\times 4$.',
      viz: { t: 'table', head: ['$A$', '$B$', '$AB$'], rows: [['$m \\times n$', '$n \\times p$', '$m \\times p$'], ['$2 \\times 3$', '$3 \\times 4$', '$2 \\times 4$']] },
    },
    {
      k: 'quiz',
      text: `$A = ${mat([[1, 1], [0, 1]])}$ ve $B = ${mat([[1, 0], [1, 1]])}$. Hangisi doğrudur?`,
      options: [`$AB = BA = ${mat([[2, 1], [1, 1]])}$`, `$AB = ${mat([[1, 1], [1, 2]])}$, $BA = ${mat([[2, 1], [1, 1]])}$`, `$AB = ${mat([[1, 1], [0, 1]])}$`, `$AB = ${mat([[2, 1], [1, 1]])}$, $BA = ${mat([[1, 1], [1, 2]])}$`, `$AB = ${mat([[1, 0], [0, 1]])}$`],
      answer: 3,
      why: '$(AB)_{11} = 1 \\cdot 1 + 1 \\cdot 1 = 2$, $(AB)_{22} = 0 \\cdot 0 + 1 \\cdot 1 = 1$. $(BA)_{11} = 1$, $(BA)_{22} = 1 + 1 = 2$. İki çarpım farklıdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1858',
      who: 'Arthur Cayley',
      text: 'Cayley, iki doğrusal dönüşümü art arda uygulamanın sonucunu hesaplarken matris çarpımını tanımladı. Çarpmanın sırasının önemli olduğunu ve birim matrisin $1$ gibi davrandığını o yazdı.\n\nSayılarda $ab = ba$ doğruydu; matrisler bu alışkanlığı bozan ilk büyük örneklerden oldu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- 3B oyunlarda ekran kartı her karede milyonlarca noktayı döndürme ve büyütme matrisleriyle çarpar.\n- Robot kolun eklemleri art arda dönüşümdür; uç noktanın yeri matrislerin çarpımıyla bulunur.\n- Yapay sinir ağlarının hesabının çoğu büyük matris çarpımlarıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Matrisin sütunları, birim vektörlerin görüntüleridir.\n- $(AB)_{ij}$ $=$ $i$. satır $\\cdot$ $j$. sütun; $AB$ önce $B$\'yi sonra $A$\'yı uygular.\n- $m \\times n$ çarpı $n \\times p$ $=$ $m \\times p$.\n\nKarıştırma: $AB$ ile $BA$ genelde **farklıdır**.',
    },
  ],
  gens: [
    // an entry of a product
    (r, lv) => {
      const n = lv === 3 ? 3 : 2;
      const lo = lv === 1 ? 0 : -4;
      const A = Array.from({ length: n }, () => Array.from({ length: n }, () => r.int(lo, 5)));
      const B = Array.from({ length: n }, () => Array.from({ length: n }, () => r.int(lo, 5)));
      const P = mm(A, B);
      const Q = mm(B, A);
      const i = r.int(1, n);
      const j = r.int(1, n);
      const ans = P[i - 1][j - 1];
      const rowA = A[i - 1];
      const colB = B.map((row) => row[j - 1]);
      return numQ({
        text: `$A = ${mat(A)}$ ve $B = ${mat(B)}$ ise $AB$ matrisinin $(${i}, ${j})$ elemanı kaçtır?`,
        ans,
        wrong: [Q[i - 1][j - 1], A[i - 1][j - 1] * B[i - 1][j - 1], dot(rowA, B[j - 1]), dot(A.map((row) => row[i - 1]), colB)],
        positive: false,
        sol: [`$A$\'nın ${i}. satırı: $${pair(rowA)}$; $B$\'nin ${j}. sütunu: $${pair(colB)}$`, `İç çarpım: $${rowA.map((a, k) => `${pn(a)} \\cdot ${pn(colB[k])}`).join(' + ')} = ${ans}$`],
      });
    },
    // the image of a point
    (r, lv) => {
      const p: V2 = [r.nz(-4, 4), r.nz(-4, 4)];
      if (lv === 3) {
        const [t1, t2] = r.shuffle(TRANSFORMS.slice(0, 5)).slice(0, 2);
        const ans = mul(t2.M, mul(t1.M, p));
        return vecQ({
          r,
          text: `$${pair(p)}$ noktasına önce ${t1.name}, sonra ${t2.name} uygulanıyor. Nokta nereye gider?`,
          ans,
          wrong: [mul(t1.M, mul(t2.M, p)), mul(t1.M, p), mul(t2.M, p), [-ans[0], -ans[1]]],
          sol: [`Birinci: $${mat(t1.M)}${col(p)} = ${col(mul(t1.M, p))}$`, `İkinci: $${mat(t2.M)}${col(mul(t1.M, p))} = ${col(ans)}$`, pair(mul(t1.M, mul(t2.M, p))) === pair(ans) ? `Sonuç: $${pair(ans)}$. Bu iki dönüşümde sıra sonucu değiştirmiyor.` : `Sonuç: $${pair(ans)}$. Sıra değişseydi $${pair(mul(t1.M, mul(t2.M, p)))}$ çıkardı.`],
        });
      }
      const M: M2 = lv === 1 ? r.pick(TRANSFORMS).M : [[r.int(-3, 3), r.int(-3, 3)], [r.int(-3, 3), r.int(-3, 3)]];
      const ans = mul(M, p);
      return vecQ({
        r,
        text: `$A = ${mat(M)}$ matrisi $${pair(p)}$ noktasını hangi noktaya götürür?`,
        ans,
        wrong: [[M[0][0] * p[0] + M[1][0] * p[1], M[0][1] * p[0] + M[1][1] * p[1]], [ans[1], ans[0]], [-ans[0], ans[1]], [ans[0], -ans[1]]],
        sol: [`1. satır: $${pn(M[0][0])} \\cdot ${pn(p[0])} + ${pn(M[0][1])} \\cdot ${pn(p[1])} = ${ans[0]}$`, `2. satır: $${pn(M[1][0])} \\cdot ${pn(p[0])} + ${pn(M[1][1])} \\cdot ${pn(p[1])} = ${ans[1]}$`, `Görüntü: $${pair(ans)}$`],
      });
    },
    // the size of a product
    (r, lv) => {
      const m = r.int(1, 6);
      const n = r.int(2, 6);
      const p = r.int(1, 6);
      const q = r.int(2, 5);
      const bad = r.bool(0.25);
      if (lv === 3) {
        const right = `$${m} \\times ${q}$`;
        return mcq({
          text: `$A$: $${m} \\times ${n}$, $B$: $${n} \\times ${p}$, $C$: $${p} \\times ${q}$ boyutlu. $ABC$ çarpımının boyutu nedir?`,
          right,
          wrong: [...new Set([`$${q} \\times ${m}$`, `$${m} \\times ${p}$`, `$${n} \\times ${p}$`, 'Tanımsız', `$${m} \\times ${n}$`, `$${n} \\times ${q}$`, `$${m + 1} \\times ${q}$`, `$${m} \\times ${q + 1}$`])].filter((w) => w !== right).slice(0, 4),
          sol: [`$AB$: $${m} \\times ${n}$ çarpı $${n} \\times ${p}$ $=$ $${m} \\times ${p}$`, `$(AB)C$: $${m} \\times ${p}$ çarpı $${p} \\times ${q}$ $=$ $${m} \\times ${q}$`],
        });
      }
      const n2 = bad ? n + 1 : n;
      const right = bad ? 'Tanımsız' : `$${m} \\times ${p}$`;
      const pool = [`$${n} \\times ${n2}$`, `$${p} \\times ${m}$`, `$${m} \\times ${n}$`, `$${n2} \\times ${p}$`, `$${m} \\times ${p + 1}$`, 'Tanımsız', `$${m + 1} \\times ${p}$`, `$${n} \\times ${p}$`, `$${p} \\times ${n}$`, `$${m} \\times ${n2}$`, `$${m + 1} \\times ${p + 1}$`, `$${m + 2} \\times ${p}$`];
      const wrong = [...new Set(pool.filter((w) => w !== right))].slice(0, 4);
      return mcq({
        text: `$A$ matrisi $${m} \\times ${n}$, $B$ matrisi $${n2} \\times ${p}$ boyutlu. $AB$ çarpımının boyutu nedir?`,
        right,
        wrong,
        sol: bad ? [`$A$\'nın sütun sayısı $${n}$, $B$\'nin satır sayısı $${n2}$.`, 'Eşit değiller: satır ile sütunun iç çarpımı yapılamaz. $AB$ tanımsız.'] : [`$A$\'nın sütun sayısı $=$ $B$\'nin satır sayısı $= ${n}$: çarpım tanımlı.`, `Sonuç: $A$\'nın satır sayısı $\\times$ $B$\'nin sütun sayısı $=$ $${m} \\times ${p}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Determinant
/** the parallelogram spanned by the columns of A */
function para(A: number[][], extra: Partial<Geo> = {}): Geo {
  const u: [number, number] = [A[0][0], A[1][0]];
  const v: [number, number] = [A[0][1], A[1][1]];
  return {
    t: 'geo',
    axes: true,
    pts: { O: [0, 0], U: u, V: v, S: [u[0] + v[0], u[1] + v[1]] },
    polys: [{ p: 'OUSV', fill: 'acc' }],
    segs: [{ s: 'OU', arrow: true, tone: 'info' }, { s: 'OV', arrow: true, tone: 'ok' }],
    hide: ['O', 'S'],
    ...extra,
  };
}

const determinant: Lesson = {
  id: 'ileri-determinant',
  goal: '$2 \\times 2$ bir matrisin determinantını hesaplayabilir, onu birim karenin görüntüsünün alanı olarak yorumlayabilir ve determinant $0$ iken matrisin neden tersinin olmadığını açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir matris düzlemi gerer, döndürür, ezer. Kenarı $1$ olan bir kareyi düşün: **birim kare**. Matris onu bir paralelkenara götürür.\n\nAlan kaç katına çıktı? Bu tek sayı, matris hakkında çok şey söyler. Oynat: kare yavaşça gerilir.',
      viz: {
        t: 'dyn',
        param: { label: 'Germe', min: 0, max: 10, step: 1, value: 10 },
        view: (n) => {
          const k = n / 10;
          const u: V2 = [1 + 2 * k, k];
          const w: V2 = [k, 1 + k];
          return {
            t: 'geo',
            axes: true,
            pts: { O: [0, 0], X: [1, 0], Z: [1, 1], Y: [0, 1], U: u, V: w, S: [u[0] + w[0], u[1] + w[1]] },
            polys: [{ p: 'OXZY', dash: true }, { p: 'OUSV', fill: 'acc' }],
            hide: ['O', 'X', 'Z', 'Y', 'U', 'V', 'S'],
          };
        },
        caption: (n) => {
          const k = n / 10;
          const area = Math.round(((1 + 2 * k) * (1 + k) - k * k) * 100) / 100;
          return n === 0 ? 'Birim kare: alan $1$.' : n === 10 ? 'Paralelkenar: alan $5$. Alan $5$ katına çıktı.' : `Ara durum: alan $${tex(area)}$.`;
        },
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Birim karenin köşeleri $(1, 0)$ ve $(0, 1)$ oklarıyla kurulur. Matris bu okları **sütunlarına** götürür. Kare, sütunların kurduğu paralelkenara dönüşür.\n\nŞekilde $A = \\begin{pmatrix} 3 & 1 \\\\ 1 & 2 \\end{pmatrix}$: oklar $(3, 1)$ ve $(1, 2)$.',
      viz: para([
        [3, 1],
        [1, 2],
      ]),
    },
    {
      k: 'explain',
      text: '$A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$ için **determinant**:\n\n$$\\det A = ad - bc$$\n\nBu sayı, sütunların kurduğu paralelkenarın (işaretli) alanıdır. Örnekte $3 \\cdot 2 - 1 \\cdot 1 = 5$: birim kare $5$ birimkarelik bir paralelkenara döndü.',
      viz: para([[3, 1], [1, 2]], { texts: [{ at: [2, 1.5], s: 'alan 5' }] }),
      rule: '$\\det \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc$: birim karenin görüntüsünün işaretli alanı.',
    },
    {
      k: 'quiz',
      text: `$\\det ${mat([[4, 1], [2, 3]])}$ kaçtır?`,
      options: ['$14$', '$12$', '$10$', '$-10$', '$11$'],
      answer: 2,
      viz: para([[4, 1], [2, 3]]),
      why: '$ad - bc = 4 \\cdot 3 - 1 \\cdot 2 = 12 - 2 = 10$. $14$ diyen çıkarma yerine toplamış; $12$ diyen $bc$\'yi unutmuş.',
    },
    {
      k: 'example',
      text: 'İspat: sütunlar $(a, c)$ ve $(b, d)$ olsun ($a, b, c, d > 0$, şekildeki gibi). Paralelkenarın alanı $ad - bc$\'dir.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], U: [3, 1], V: [1, 2], S: [4, 3], X: [4, 0], Y: [0, 3] },
        polys: [{ p: 'OXSY', dash: true }, { p: 'OUSV', fill: 'acc' }],
        hide: ['X', 'Y'],
      },
      lines: [
        'Paralelkenarı $(a + b) \\times (c + d)$ boyutlu dikdörtgenin içine yerleştir.',
        'Dışta kalanlar: alanı $\\frac{ac}{2}$ olan $2$ üçgen, alanı $\\frac{bd}{2}$ olan $2$ üçgen, alanı $bc$ olan $2$ dikdörtgen.',
        'Alan $= (a + b)(c + d) - ac - bd - 2bc$',
        'Aç: $ac + ad + bc + bd - ac - bd - 2bc = ad - bc$',
        'Şekilde: $4 \\cdot 3 - 3 - 2 - 2 = 5 = 3 \\cdot 2 - 1 \\cdot 1$.',
      ],
    },
    {
      k: 'explain',
      tag: 'neden',
      text: 'Sürgüyle $t$\'yi değiştir: $A = \\begin{pmatrix} 2 & 1 \\\\ 1 & t \\end{pmatrix}$. $t = 0{,}5$ iken iki ok aynı doğruya düşer; paralelkenar ezilip bir çizgiye döner. Alan, yani determinant $0$ olur.',
      viz: {
        t: 'dyn',
        param: { label: 't', min: -1, max: 3, step: 0.5, value: 2 },
        view: (t) => para([
          [2, 1],
          [1, t],
        ]),
        play: true,
        caption: (t) => `$\\det A = 2 \\cdot ${t < 0 ? `(${tex(t)})` : tex(t)} - 1 \\cdot 1 = ${tex(2 * t - 1)}$${2 * t - 1 === 0 ? ': düzlem bir doğruya ezildi.' : 2 * t - 1 < 0 ? ': yön ters döndü.' : '.'}`,
      },
    },
    {
      k: 'input',
      text: `$\\det ${mat([[3, -2], [5, 4]])}$ kaçtır?`,
      answer: 22,
      viz: para([[3, -2], [5, 4]]),
      hints: ['$ad - bc$: $a = 3$, $b = -2$, $c = 5$, $d = 4$.', '$bc = (-2) \\cdot 5 = -10$. Eksiyi çıkarmak eklemektir.'],
      solution: '$3 \\cdot 4 - (-2) \\cdot 5 = 12 + 10 = 22$.',
    },
    {
      k: 'explain',
      text: '$\\det A = 0$ ise matris düzlemi bir doğruya (ya da noktaya) ezer. Farklı noktalar aynı yere düşer; hangisinden geldiğini bilemezsin. Bu yüzden işlemi geri alan bir matris, **ters matris**, yoktur.\n\nArt arda iki dönüşümde alan çarpanları çarpılır.',
      viz: {
        t: 'geo',
        axes: true,
        pts: { O: [0, 0], P: [2, 0], Q: [0, 1], R: [2, 4] },
        lines: [{ l: 'OR', dash: true, tone: 'dim' }],
        segs: [{ s: 'PR', arrow: true, dash: true, tone: 'info' }, { s: 'QR', arrow: true, dash: true, tone: 'info' }],
        hide: ['O'],
        note: 'A = (1 2; 2 4), det A = 0: P ve Q aynı R noktasına gider.',
      },
      rule: '$\\det A = 0$ ise $A$ ezer ve tersi yoktur; $\\det A \\ne 0$ ise tersi vardır. Ayrıca $\\det(AB) = \\det A \\cdot \\det B$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Determinant negatif olabilir. $\\det \\begin{pmatrix} 1 & 0 \\\\ 0 & -1 \\end{pmatrix} = -1$: bu, $x$ eksenine göre yansımadır. Alan değişmez ama şekil ters döner.\n\nAlan çarpanı $|\\det A|$\'dır; işaret yönü söyler.',
      viz: { t: 'geo', axes: true, pts: { A: [1, 1], B: [3, 1], C: [1, 2], "A'": [1, -1], "B'": [3, -1], "C'": [1, -2] }, polys: [{ p: 'ABC', fill: 'info' }, { p: "A'B'C'", fill: 'acc' }] },
      rule: 'Alan $|\\det A|$ katına çıkar; $\\det A < 0$ ise şekil ayna görüntüsüne döner.',
    },
    {
      k: 'quiz',
      text: `$${mat([[2, 'k'], [3, 6]])}$ matrisinin tersinin olmaması için $k$ kaç olmalı?`,
      options: ['$9$', '$-4$', '$1$', '$4$', '$12$'],
      answer: 3,
      why: 'Tersi yoksa determinant $0$: $2 \\cdot 6 - 3k = 0$, yani $k = 4$. O zaman sütunlar $(2, 3)$ ve $(4, 6)$; ikincisi birincinin iki katı, aynı doğru üzerinde.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1683 – 1693',
      who: 'Seki Takakazu ve Gottfried Wilhelm Leibniz',
      text: 'Japon matematikçi Seki Takakazu 1683\'te, Leibniz ondan habersiz 1693\'te denklem sistemlerini çözerken determinantı kullandı. Matris adı ortada yokken determinant vardı.\n\nAlan ve hacimle bağlantısı, sonraki yüzyılda kalkülüste değişken değiştirirken öne çıktı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- 3B grafik yazılımı bir dönüşümün determinantı negatifse modelin ters yüz olduğunu anlar.\n- Bilgisayar, bir denklem sisteminin tek çözümü olup olmadığını determinanta bakarak anlar.\n- Harita projeksiyonlarında bir bölgenin alanının ne kadar büyüdüğü yerel bir determinantla ölçülür.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\det \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc$.\n- $|\\det A|$: alanın kaç katına çıktığı. İşaret: yön.\n- $\\det A = 0$: ezilme, ters matris yok. $\\det(AB) = \\det A \\det B$.\n\nKarıştırma: $ad - bc$, $ac - bd$ değil: **köşegen** çarpımları çıkarılır.',
    },
  ],
  gens: [
    // compute a determinant
    (r, lv) => {
      const lo = lv === 1 ? 1 : -6;
      const A = [
        [r.nz(lo, 9), r.nz(lo, 9)],
        [r.nz(lo, 9), r.nz(lo, 9)],
      ];
      const [[a, b], [c, d]] = A;
      const ans = a * d - b * c;
      return numQ({
        text: `$\\det ${mat(A)}$ kaçtır?`,
        ans,
        wrong: [a * d + b * c, a * c - b * d, b * c - a * d, a * b - c * d],
        positive: false,
        sol: [`$ad - bc = ${pn(a)} \\cdot ${pn(d)} - ${pn(b)} \\cdot ${pn(c)}$`, `$= ${a * d} - ${pn(b * c)} = ${ans}$`],
      });
    },
    // area of an image
    (r, lv) => {
      let A: number[][];
      do A = [[r.int(-4, 5), r.int(-4, 5)], [r.int(-4, 5), r.int(-4, 5)]];
      while (det2(A) === 0);
      const D = Math.abs(det2(A));
      if (lv === 3) {
        let B: number[][];
        do B = [[r.int(-3, 4), r.int(-3, 4)], [r.int(-3, 4), r.int(-3, 4)]];
        while (det2(B) === 0);
        const ans = Math.abs(det2(A) * det2(B));
        return numQ({
          text: `$A = ${mat(A)}$ ve $B = ${mat(B)}$. Birim kareye önce $B$, sonra $A$ uygulanıyor. Ortaya çıkan şeklin alanı kaçtır?`,
          ans,
          wrong: [Math.abs(det2(A) + det2(B)), Math.abs(det2(A)) + Math.abs(det2(B)), ans + 1, Math.abs(det2(A) - det2(B)) || ans * 2],
          sol: [`$\\det A = ${det2(A)}$, $\\det B = ${det2(B)}$`, 'Art arda dönüşümde alan çarpanları çarpılır: $\\det(AB) = \\det A \\cdot \\det B$.', `Alan $= |${det2(A)} \\cdot ${pn(det2(B))}| = ${ans}$`],
        });
      }
      const w = lv === 1 ? 1 : r.int(2, 5);
      const h = lv === 1 ? 1 : r.int(2, 5);
      const ans = D * w * h;
      return numQ({
        text: lv === 1 ? `$A = ${mat(A)}$ matrisi birim kareyi bir paralelkenara götürüyor. Paralelkenarın alanı kaçtır?` : `Alanı $${w * h}$ olan bir dikdörtgene $A = ${mat(A)}$ dönüşümü uygulanıyor. Görüntünün alanı kaçtır?`,
        ans,
        wrong: [Math.abs(A[0][0] * A[1][1] + A[0][1] * A[1][0]) * w * h, D + w * h, D, Math.abs(A[0][0] * A[1][0] - A[0][1] * A[1][1]) * w * h || ans + 2],
        sol: [`$\\det A = ${pn(A[0][0])} \\cdot ${pn(A[1][1])} - ${pn(A[0][1])} \\cdot ${pn(A[1][0])} = ${det2(A)}$`, `Alan çarpanı $|\\det A| = ${D}$`, lv === 1 ? `Birim karenin alanı $1$: sonuç $${ans}$` : `$${D} \\cdot ${w * h} = ${ans}$`],
      });
    },
    // singular matrix
    (r, lv) => {
      if (lv === 3) {
        const k = r.int(2, 9);
        const divs = [1, 2, 3, 4, 6, 8, 9, 12, 16].filter((x) => (k * k) % x === 0 && x !== k);
        const a = r.pick(divs);
        const b = (k * k) / a;
        return numQ({
          text: `$${mat([['k', a], [b, 'k']])}$ matrisinin tersi yok ve $k > 0$. $k$ kaçtır?`,
          ans: k,
          wrong: [a * b, a + b, k * 2, k + 1],
          sol: [`Tersi yoksa $\\det = 0$: $k \\cdot k - ${a} \\cdot ${b} = 0$`, `$k^2 = ${a * b}$`, `$k > 0$ olduğundan $k = ${k}$`],
        });
      }
      const c = r.nz(-4, 5);
      const k = r.nz(-6, 6);
      const d = r.nz(-5, 6);
      const a = (k * c) / d;
      const aa = Number.isInteger(a) && a !== 0 ? a : k * c;
      const dd = Number.isInteger(a) && a !== 0 ? d : 1;
      return numQ({
        text: lv === 1 ? `$${mat([[aa, 'k'], [c, dd]])}$ matrisinin determinantı $0$. $k$ kaçtır?` : `$${mat([[aa, 'k'], [c, dd]])}$ matrisinin tersinin olmaması için $k$ kaç olmalıdır?`,
        ans: k,
        wrong: [-k, aa * dd, c * dd, k + 1],
        positive: false,
        sol: [`$\\det = ${pn(aa)} \\cdot ${pn(dd)} - k \\cdot ${pn(c)} = 0$`, `$${c === 1 ? '' : c === -1 ? '-' : c}k = ${aa * dd}$`, `$k = ${k}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Gauss eleme
const gauss: Lesson = {
  id: 'ileri-gauss-eleme',
  goal: 'Üç bilinmeyenli bir denklem sistemini satır işlemleriyle merdiven biçime getirip çözebilir, sistemin çözümsüz veya sonsuz çözümlü olduğunu tanıyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Üç bilinmeyen, üç denklem. Birinden $x$\'i çekip ötekilere koymak işe yarar ama karışık olur; $100$ bilinmeyende hiç bitmez.\n\nBilgisayara verilecek, her sistemde aynı adımlarla ilerleyen düzenli bir yöntem gerekiyor.',
    },
    {
      k: 'explain',
      text: 'Bilinmeyenleri yazmayı bırak. Katsayıları ve sağ tarafı bir tabloya diz: **genişletilmiş matris**.\n\n$x + y + z = 6$, $\\;2x + y - z = 1$, $\\;x - y + 2z = 5$',
      viz: { t: 'table', head: ['$x$', '$y$', '$z$', 'sağ taraf'], rows: [['$1$', '$1$', '$1$', '$6$'], ['$2$', '$1$', '$-1$', '$1$'], ['$1$', '$-1$', '$2$', '$5$']] },
    },
    {
      k: 'explain',
      text: 'Üç **satır işlemi** çözümü değiştirmez: iki satırın yerini değiştirmek, bir satırı $0$ olmayan sayıyla çarpmak, bir satıra başka satırın katını eklemek. Hepsi geri alınabilir.\n\nOynat: $R_2 - cR_1$ döner ama hep çözümden, $(1, 2)$\'den geçer.',
      viz: {
        t: 'dyn',
        param: { label: '$c$', min: 0, max: 2, step: 0.25, value: 1 },
        view: (c) => {
          // R2 - c R1: (2 - c)x + (-1 - c)y = -3c, always through (1, 2)
          const a = 2 - c;
          const b = -1 - c;
          const n = Math.hypot(a, b);
          const d: V2 = [(6 * b) / n, (-6 * a) / n];
          return {
            t: 'plot',
            x: [-1, 3.5],
            y: [-1, 5],
            fns: [{ f: (x) => 3 - x, tone: 'info', label: 'R₁: x + y = 3' }, { f: (x) => 2 * x, tone: 'dim', dash: true, label: 'R₂: 2x − y = 0' }],
            segs: [{ a: [1 - d[0], 2 - d[1]], b: [1 + d[0], 2 + d[1]], tone: 'acc' }],
            pts: [{ x: 1, y: 2, label: '(1, 2)', tone: 'ok' }],
          };
        },
        caption: (c) => {
          const a = 2 - c;
          const b = 1 + c;
          const xs = a === 0 ? '-' : `${a === 1 ? '' : tex(a)}x - `;
          return `$R_2 - ${c === 1 ? '' : tex(c)}R_1$: $${xs}${b === 1 ? '' : tex(b)}y = ${tex(-3 * c + 0)}$`;
        },
        play: true,
      },
      rule: 'Satır işlemleri (yer değiştirme, $0$ olmayan sayıyla çarpma, bir satırın katını ekleme) sistemin çözümünü değiştirmez.',
    },
    {
      k: 'quiz',
      text: 'Satırlar $R_1 = (1, \\; 2 \\mid 5)$ ve $R_2 = (2, \\; 3 \\mid 8)$. $R_2 \\to R_2 - 2R_1$ işleminden sonra $R_2$ ne olur?',
      options: ['$(0, \\; -1 \\mid -2)$', '$(0, \\; 1 \\mid 2)$', '$(0, \\; -1 \\mid 8)$', '$(1, \\; 1 \\mid 3)$', '$(0, \\; 7 \\mid 18)$'],
      answer: 0,
      why: '$2 - 2 \\cdot 1 = 0$, $3 - 2 \\cdot 2 = -1$, $8 - 2 \\cdot 5 = -2$. Sağ tarafı değiştirmeyi unutan $(0, -1 \\mid 8)$ bulur.',
    },
    {
      k: 'explain',
      text: 'Hedef **merdiven biçim**: köşegenin altında hep $0$. Önce 1. sütunda alttaki sayıları sıfırla, sonra 2. sütunda.\n\nSon satır tek bilinmeyenli kalır. Oradan geriye doğru yerine koyarak öteki bilinmeyenler bulunur.',
      viz: { t: 'table', head: ['$x$', '$y$', '$z$', 'sağ'], rows: [['$\\ast$', '$\\ast$', '$\\ast$', '$\\ast$'], ['$0$', '$\\ast$', '$\\ast$', '$\\ast$'], ['$0$', '$0$', '$\\ast$', '$\\ast$']] },
      rule: 'Gauss eleme: satır işlemleriyle köşegenin altını sıfırla, sonra sondan başa doğru yerine koy.',
    },
    {
      k: 'example',
      text: 'Önceki sistemi çöz: $x + y + z = 6$, $2x + y - z = 1$, $x - y + 2z = 5$.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 3, step: 1, value: 0 },
        view: (n) => {
          const R1 = ['$1$', '$1$', '$1$', '$6$'];
          const R2 = n >= 1 ? ['$0$', '$-1$', '$-3$', '$-11$'] : ['$2$', '$1$', '$-1$', '$1$'];
          const R3 = n >= 3 ? ['$0$', '$0$', '$7$', '$21$'] : n >= 2 ? ['$0$', '$-2$', '$1$', '$-1$'] : ['$1$', '$-1$', '$2$', '$5$'];
          return { t: 'table', head: ['$x$', '$y$', '$z$', 'sağ'], rows: [R1, R2, R3] };
        },
        caption: (n) => ['Başlangıç: genişletilmiş matris.', '$R_2 \\to R_2 - 2R_1$: 2. satırda $x$ silindi.', '$R_3 \\to R_3 - R_1$: 3. satırda $x$ silindi.', '$R_3 \\to R_3 - 2R_2$: merdiven biçim. $7z = 21$, $z = 3$.'][n],
      },
      lines: [
        '$R_2 \\to R_2 - 2R_1$: $(0, \\; -1, \\; -3 \\mid -11)$',
        '$R_3 \\to R_3 - R_1$: $(0, \\; -2, \\; 1 \\mid -1)$',
        '$R_3 \\to R_3 - 2R_2$: $(0, \\; 0, \\; 7 \\mid 21)$. Merdiven biçim tamam.',
        'Son satır: $7z = 21$, yani $z = 3$.',
        '2. satır: $-y - 3 \\cdot 3 = -11$, yani $y = 2$.',
        '1. satır: $x + 2 + 3 = 6$, yani $x = 1$. Denetim: $1 - 2 + 6 = 5$.',
      ],
    },
    {
      k: 'input',
      text: 'Sistemi Gauss eleme ile çöz; $y$ kaçtır?\n\n$x + y + z = 2$, $\\;2x + 3y + z = 2$, $\\;x - y + 2z = 5$',
      answer: -1,
      viz: { t: 'table', head: ['$x$', '$y$', '$z$', 'sağ'], rows: [['$1$', '$1$', '$1$', '$2$'], ['$2$', '$3$', '$1$', '$2$'], ['$1$', '$-1$', '$2$', '$5$']] },
      hints: ['$R_2 - 2R_1$ ve $R_3 - R_1$ ile $x$\'i alt satırlardan sil.', 'Yeni satırlar $(0, 1, -1 \\mid -2)$ ve $(0, -2, 1 \\mid 3)$. Şimdi $R_3 + 2R_2$.'],
      solution: '$R_3 + 2R_2$: $(0, 0, -1 \\mid -1)$, yani $z = 1$. 2. satır: $y - z = -2$, yani $y = -1$. ($x = 2$; denetim: $2 + 1 + 2 = 5$.)',
    },
    {
      k: 'explain',
      text: 'Eleme sonunda her satır bir şey söyler. Bir satır $(0, \\; 0, \\; 0 \\mid 4)$ olursa $0 = 4$ demektir: sistemin **çözümü yoktur**. Satır $(0, \\; 0, \\; 0 \\mid 0)$ olursa bir denklem boşa çıkmıştır: **sonsuz çözüm** olabilir.\n\nİki bilinmeyende bu, paralel ya da çakışık doğrulardır.',
      viz: { t: 'plot', x: [0, 5], y: [-1, 6], fns: [{ f: (x) => 2 - x, label: 'x + y = 2', tone: 'info' }, { f: (x) => 4 - x, label: 'x + y = 4', tone: 'warn' }] },
      rule: 'Elemede $0 = c$ ($c \\ne 0$) satırı çıkarsa çözüm yoktur; $0 = 0$ satırı çıkarsa sonsuz çözüm olabilir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'İki sık hata:\n\n- Satır işlemini yalnız katsayılara uygulayıp sağ tarafı unutmak.\n- Bir satırı $0$ ile çarpmak: o zaman denklem kaybolur ve işlem geri alınamaz.\n\nHer adımdan sonra bulduğun değerleri ilk denklemlerde denetle.',
      viz: { t: 'table', rows: [['$R_1$', '$(1, \\; 2 \\mid 5)$'], ['$R_2$', '$(2, \\; 3 \\mid 8)$'], ['$R_2 - 2R_1$, doğru', '$(0, \\; -1 \\mid -2)$'], ['sağ taraf unutulursa', '$(0, \\; -1 \\mid 8)$']] },
    },
    {
      k: 'quiz',
      text: 'Eleme sonunda genişletilmiş matrisin son satırı $(0, \\; 0, \\; 0 \\mid 4)$ oldu. Sistem hakkında ne söylenir?',
      options: ['Tek çözümü vardır: $z = 4$.', 'Sonsuz çözümü vardır.', 'Çözümü yoktur.', 'Tek çözümü vardır: $z = 0$.', 'Hesapta hata vardır; böyle satır çıkamaz.'],
      answer: 2,
      why: 'Bu satır $0x + 0y + 0z = 4$, yani $0 = 4$ der. Hiçbir $x, y, z$ bunu sağlamaz: sistem çelişkilidir, çözümü yoktur. Böyle satır gerçekten çıkabilir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MS 1. yüzyıl dolayı; 1800\'lerin başı',
      who: 'Dokuz Bölüm (Çin); Carl Friedrich Gauss',
      text: 'Çin\'deki *Dokuz Bölüm* kitabı, katsayıları çubuklarla tabloya dizip satırları birbirinden çıkararak sistem çözer. Yöntem bugünkü elemenin aynısıdır.\n\nGauss 1800\'lerin başında gökbilim hesaplarında yöntemi düzenli kullandı; adı bu yüzden onunla anılır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Mühendisler bir köprüdeki binlerce kuvveti, binlerce bilinmeyenli sistemlerle hesaplar.\n- Elektrik devre çözümleyiciler akımları Kirchhoff denklemlerinden elemeyle bulur.\n- Hava tahmini modelleri her adımda dev doğrusal sistemleri bu yöntemin türevleriyle çözer.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Genişletilmiş matris: katsayılar ve sağ taraf.\n- Satır işlemleriyle merdiven biçime getir, sondan başa yerine koy.\n- $0 = c$ satırı: çözüm yok; $0 = 0$ satırı: sonsuz çözüm olabilir.\n\nKarıştırma: satır işlemi **sağ tarafı da** değiştirir.',
      viz: { t: 'table', head: ['Elemenin sonu', 'Çözüm'], rows: [['$(0, 0, 0 \\mid c)$, $c \\ne 0$', 'yok'], ['$(0, 0, 0 \\mid 0)$', 'sonsuz olabilir'], ['köşegende $0$ yok', 'tek']] },
    },
  ],
  gens: [
    // solve 2 × 2
    (r, lv) => {
      const x = r.int(-5, 6);
      const y = r.int(-5, 6);
      let a: number, b: number, c: number, d: number;
      do {
        a = lv === 1 ? 1 : r.nz(-3, 4);
        b = r.nz(-4, 5);
        c = r.nz(-4, 5);
        d = r.nz(-4, 5);
      } while (a * d - b * c === 0 || (lv === 1 && c === 0));
      const e = a * x + b * y;
      const f = c * x + d * y;
      const askX = r.bool();
      const ans = askX ? x : y;
      const t = (k: number, v: string, first: boolean) => `${k < 0 ? (first ? '-' : ' - ') : first ? '' : ' + '}${Math.abs(k) === 1 ? '' : Math.abs(k)}${v}`;
      const D = a * d - b * c;
      return numQ({
        text: `Sistemi eleme yöntemiyle çöz. ${askX ? '$x$' : '$y$'} kaçtır?\n\n$$${t(a, 'x', true)}${t(b, 'y', false)} = ${e}$$\n\n$$${t(c, 'x', true)}${t(d, 'y', false)} = ${f}$$`,
        ans,
        wrong: [askX ? y : x, -ans, ans + 1, askX ? e : f],
        positive: false,
        sol: [`$R_2 \\to ${a === 1 ? '' : `${pn(a)}`}R_2 - ${pn(c)}R_1$: $${D}y = ${a * f - c * e}$`, `$y = ${y}$`, `1. denklem: $${a === 1 ? '' : a}x ${b * y < 0 ? '-' : '+'} ${Math.abs(b * y)} = ${e}$, yani $x = ${x}$`],
      });
    },
    // one row operation
    (r, lv) => {
      const a = lv === 1 ? 1 : r.pick([1, 2, -1]);
      const k = r.nz(-4, 4);
      const c = a * k;
      const r1 = [a, r.int(-5, 5), ...(lv === 3 ? [r.int(-5, 5)] : []), r.int(-9, 9)];
      const r2 = [c, r.int(-5, 5), ...(lv === 3 ? [r.int(-5, 5)] : []), r.int(-9, 9)];
      const n = r1.length;
      const ans = r2[n - 1] - k * r1[n - 1];
      const row = (v: number[]) => `(${v.slice(0, -1).join(', \\; ')} \\mid ${v[n - 1]})`;
      return numQ({
        text: `Genişletilmiş matriste $R_1 = ${row(r1)}$ ve $R_2 = ${row(r2)}$. $R_2$\'nin ilk elemanını sıfırlamak için $R_2 \\to R_2 - k R_1$ uygulanıyor. İşlemden sonra $R_2$\'nin **sağ tarafı** kaç olur?`,
        ans,
        wrong: [r2[n - 1], r2[n - 1] + k * r1[n - 1], r2[n - 1] - r1[n - 1], -ans],
        positive: false,
        sol: [`İlk elemanı sıfırla: $${c} - k \\cdot ${pn(a)} = 0$, yani $k = ${k}$`, `Sağ taraf: $${r2[n - 1]} - ${pn(k)} \\cdot ${pn(r1[n - 1])} = ${ans}$`],
      });
    },
    // solve 3 × 3
    (r, lv) => {
      const sol = [r.int(-4, 5), r.int(-4, 5), r.int(-4, 5)];
      // A = L · U with whole numbers, so the elimination stays whole
      const l21 = r.nz(-3, 3);
      const l31 = lv === 1 ? 0 : r.nz(-2, 3);
      const l32 = lv === 3 ? r.nz(-2, 2) : 0;
      const U = [
        [1, r.int(-3, 3), r.int(-3, 3)],
        [0, r.pick([1, -1, 2]), r.int(-3, 3)],
        [0, 0, r.pick([1, -1, 2, 3])],
      ];
      const L = [
        [1, 0, 0],
        [l21, 1, 0],
        [l31, l32, 1],
      ];
      const A = mm(L, U);
      const b = A.map((row) => dot(row, sol));
      const c = U.map((row) => dot(row, sol));
      const vars = ['x', 'y', 'z'];
      const k = lv === 1 ? 0 : lv === 2 ? 1 : r.int(0, 2);
      const t = (a: number, v: string, first: boolean) => (a === 0 ? '' : `${a < 0 ? (first ? '-' : ' - ') : first ? '' : ' + '}${Math.abs(a) === 1 ? '' : Math.abs(a)}${v}`);
      const eq = (row: number[], bi: number) => {
        let s = '';
        row.forEach((a, j) => (s += t(a, vars[j], s === '')));
        return `${s} = ${bi}`;
      };
      return numQ({
        text: `Sistemi Gauss eleme ile çöz. $${vars[k]}$ kaçtır?\n\n${A.map((row, i) => `$$${eq(row, b[i])}$$`).join('\n\n')}`,
        ans: sol[k],
        wrong: [sol[(k + 1) % 3], sol[(k + 2) % 3], -sol[k], sol[k] + 1],
        positive: false,
        sol: [
          `Satır işlemleri: $R_2 - ${cf(l21)}R_1$${l31 ? `, $R_3 - ${cf(l31)}R_1$` : ''}${l32 ? `, sonra $R_3 - ${cf(l32)}R_2$` : ''}`,
          `Merdiven biçim: ${U.map((row, i) => `$${eq(row, c[i])}$`).join(', ')}`,
          `Sondan başla: $z = ${sol[2]}$, sonra $y = ${sol[1]}$, sonra $x = ${sol[0]}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Özdeğer
const EIG_A: M2 = [
  [2, 1],
  [1, 2],
];

/** a 2 × 2 matrix with A v = λ v for the given v = (p, q), p = 1 or q = 1 */
function withEigen(r: Rng, v: V2, lam: number): M2 {
  const [p, q] = v;
  if (p === 1) {
    const b = r.int(-3, 3);
    const d = r.int(-3, 3);
    return [
      [lam - q * b, b],
      [q * lam - q * d, d],
    ];
  }
  // q = 1: p a + b = p λ and p c + d = λ
  const a = r.int(-3, 3);
  const c = r.int(-3, 3);
  return [
    [a, p * lam - p * a],
    [c, lam - p * c],
  ];
}

const ozdeger: Lesson = {
  id: 'ileri-ozdeger',
  goal: 'Bir vektörün özvektör olup olmadığını denetleyebilir, $2 \\times 2$ bir matrisin özdeğerlerini karakteristik denklemle bulabilir ve özdeğerlerin neden önemli olduğunu açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir matris neredeyse her oku hem döndürür hem uzatır. Ama bazı okların **yönü hiç değişmez**; yalnız uzar, kısalır ya da ters döner.\n\nBu özel yönler matrisin "iskeletidir": matrisi tekrar tekrar uygulayınca ne olacağını onlar söyler.',
      viz: {
        t: 'geo',
        axes: true,
        pts: { O: [0, 0], P: [1, 0], Q: [2, 1], V: [1, 1], W: [3, 3] },
        segs: [{ s: 'OW', arrow: true, tone: 'acc' }, { s: 'OV', arrow: true, tone: 'info' }, { s: 'OQ', arrow: true, tone: 'acc' }, { s: 'OP', arrow: true, tone: 'info' }],
        hide: ['O', 'P', 'Q', 'V', 'W'],
        texts: [{ at: [1, -0.4], s: 'v', tone: 'info' }, { at: [2.4, 0.9], s: 'Av', tone: 'acc' }, { at: [0.6, 1.2], s: 'v', tone: 'info' }, { at: [2.5, 3.2], s: 'Av', tone: 'acc' }],
        note: 'A = (2 1; 1 2): (1, 0) döner, (1, 1) yalnız uzar.',
      },
    },
    {
      k: 'explain',
      text: 'Sıfır olmayan bir $\\vec v$ için $A\\vec v = \\lambda \\vec v$ ise $\\vec v$\'ye $A$\'nın **özvektörü**, $\\lambda$ sayısına ("lamda") **özdeğeri** denir.\n\nÖrnek: $A = \\begin{pmatrix} 2 & 0 \\\\ 0 & 3 \\end{pmatrix}$ için $A(1, 0) = (2, 0) = 2 \\cdot (1, 0)$: özdeğer $2$.',
      viz: {
        t: 'geo',
        axes: true,
        pts: { O: [0, 0], X: [1, 0], P: [2, 0], Y: [0, 1], Q: [0, 3] },
        segs: [{ s: 'OP', arrow: true, tone: 'acc' }, { s: 'OX', arrow: true, tone: 'info' }, { s: 'OQ', arrow: true, tone: 'acc' }, { s: 'OY', arrow: true, tone: 'info' }],
        hide: ['O', 'X', 'P', 'Y', 'Q'],
        texts: [{ at: [1.5, 0.4], s: '×2', tone: 'acc' }, { at: [0.45, 2.2], s: '×3', tone: 'acc' }],
      },
      rule: '$A\\vec v = \\lambda \\vec v$ ve $\\vec v \\ne \\vec 0$ ise $\\vec v$ özvektör, $\\lambda$ özdeğerdir: $A$, $\\vec v$\'nin yönünü değiştirmez.',
    },
    {
      k: 'explain',
      text: '$A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}$. Sürgüyle $\\vec v$ okunu (mavi) döndür; $A\\vec v$ (turuncu) çoğu zaman başka yöne bakar. Hangi açılarda ikisi aynı doğru üzerinde?',
      viz: {
        t: 'dyn',
        param: { label: 'açı', min: 0, max: 180, step: 15, value: 15, unit: '°' },
        view: (deg) => {
          const t = (deg * Math.PI) / 180;
          const v: V2 = [Math.round(Math.cos(t) * 1000) / 1000, Math.round(Math.sin(t) * 1000) / 1000];
          return arrows([
            { v, name: 'V', tone: 'info' },
            { v: mul(EIG_A, v), name: 'W', tone: 'acc' },
          ], { hide: ['O', 'V', 'W'] });
        },
        play: true,
        caption: (deg) => (deg === 45 ? '$45^\\circ$: $A\\vec v$, $\\vec v$ ile aynı yönde, yalnız daha uzun. $(1, 1)$ yönü bir özvektör.' : deg === 135 ? '$135^\\circ$: $A\\vec v = 1 \\cdot \\vec v$. Özdeğer $1$, özvektör $(1, -1)$ yönünde.' : `$${deg}^\\circ$: $A\\vec v$, $\\vec v$ ile aynı doğruda değil.`),
      },
    },
    {
      k: 'quiz',
      text: `$A = ${mat(EIG_A)}$ ve $\\vec v = (1, 1)$. $A\\vec v = \\lambda \\vec v$ ise $\\lambda$ kaçtır?`,
      options: ['$2$', '$1$', '$4$', '$3$', '$6$'],
      answer: 3,
      why: '$A(1, 1) = (2 + 1, \\; 1 + 2) = (3, 3) = 3 \\cdot (1, 1)$. Yani $\\lambda = 3$. $6$ diyen bileşenleri toplamış.',
    },
    {
      k: 'explain',
      text: '$\\lambda$\'yı nasıl buluruz? $A\\vec v = \\lambda \\vec v$ eşitliğini $(A - \\lambda I)\\vec v = \\vec 0$ diye yaz.\n\nSıfır olmayan bir ok sıfıra gidiyor: $A - \\lambda I$ düzlemi eziyor. Ezen matrisin determinantı $0$\'dır: $\\det(A - \\lambda I) = 0$. Tahtada önceki $A$ için $\\lambda$\'yı değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'λ', min: 0, max: 4, step: 0.5, value: 0 },
        view: (l) => para([
          [2 - l, 1],
          [1, 2 - l],
        ]),
        caption: (l) => {
          const d = (2 - l) * (2 - l) - 1;
          return `$\\lambda = ${tex(l)}$: $\\det(A - \\lambda I) = ${tex(d)}$${d === 0 ? ': paralelkenar ezildi, $\\lambda$ bir özdeğer.' : '.'}`;
        },
      },
      rule: 'Özdeğerler, $\\det(A - \\lambda I) = 0$ **karakteristik denkleminin** kökleridir.',
    },
    {
      k: 'example',
      text: `$A = ${mat([[4, 1], [2, 3]])}$ matrisinin özdeğerlerini ve özvektörlerini bul.`,
      viz: {
        t: 'geo',
        axes: true,
        pts: { O: [0, 0], P: [1, 1], Q: [5, 5], R: [1, -2], S: [2, -4] },
        segs: [{ s: 'OQ', arrow: true, tone: 'acc' }, { s: 'OP', arrow: true, tone: 'info' }, { s: 'OS', arrow: true, tone: 'acc' }, { s: 'OR', arrow: true, tone: 'info' }],
        hide: ['O', 'P', 'Q', 'R', 'S'],
        texts: [{ at: [3.6, 2.8], s: '×5', tone: 'acc' }, { at: [2.4, -2.6], s: '×2', tone: 'acc' }],
      },
      lines: [
        '$A - \\lambda I = \\begin{pmatrix} 4 - \\lambda & 1 \\\\ 2 & 3 - \\lambda \\end{pmatrix}$',
        '$\\det = (4 - \\lambda)(3 - \\lambda) - 2 = \\lambda^2 - 7\\lambda + 10$',
        '$(\\lambda - 2)(\\lambda - 5) = 0$: $\\lambda = 2$ veya $\\lambda = 5$.',
        '$\\lambda = 5$: $-x + y = 0$, özvektör $(1, 1)$. Denetim: $A(1, 1) = (5, 5)$.',
        '$\\lambda = 2$: $2x + y = 0$, özvektör $(1, -2)$. Denetim: $A(1, -2) = (2, -4)$.',
      ],
    },
    {
      k: 'input',
      text: `$A = ${mat([[5, 2], [2, 2]])}$ matrisinin **büyük** özdeğeri kaçtır?`,
      answer: 6,
      hints: ['$\\det(A - \\lambda I) = (5 - \\lambda)(2 - \\lambda) - 4$', 'Aç: $\\lambda^2 - 7\\lambda + 6 = 0$. Çarpanlarına ayır.'],
      solution: '$(5 - \\lambda)(2 - \\lambda) - 4 = \\lambda^2 - 7\\lambda + 6 = (\\lambda - 1)(\\lambda - 6)$. Özdeğerler $1$ ve $6$; büyüğü $6$.',
    },
    {
      k: 'explain',
      text: 'Neden önemli? $A\\vec v = \\lambda\\vec v$ ise $A^n \\vec v = \\lambda^n \\vec v$: matrisi $n$ kez uygulamak, özvektörü yalnız $\\lambda^n$ ile çarpar.\n\nBir oku tekrar tekrar $A$ ile çarparsan, mutlak değeri en büyük özdeğerin yönü baskın çıkar. Tahtada oynat.',
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 0, max: 8, step: 1, value: 0 },
        view: (n) => {
          // A = (2 1; 1 2): A^n (1, 0) = ((3^n + 1)/2, (3^n - 1)/2)
          const a = (3 ** n + 1) / 2;
          const b = (3 ** n - 1) / 2;
          const h = Math.hypot(a, b);
          return {
            t: 'plot',
            x: [-0.1, 1.1],
            y: [-0.1, 1.1],
            equal: true,
            segs: [
              { a: [0, 0], b: [1, 1], dash: true, tone: 'ok' },
              { a: [0, 0], b: [a / h, b / h], arrow: true, tone: 'acc' },
            ],
            texts: [{ at: [0.8, 0.95], s: '(1, 1)', tone: 'ok' }],
          };
        },
        caption: (n) => {
          const a = (3 ** n + 1) / 2;
          const b = (3 ** n - 1) / 2;
          const ang = Math.round((45 - (Math.atan2(b, a) * 180) / Math.PI) * 10) / 10;
          return `$A^{${n}}(1, 0) = (${a}, ${b})$: $(1, 1)$ yönüyle açı $${ang === 0 ? '\\approx 0' : tex(ang)}^\\circ$.`;
        },
        play: true,
      },
      rule: '$A\\vec v = \\lambda \\vec v$ ise $A^n \\vec v = \\lambda^n \\vec v$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Her matrisin gerçel özvektörü yoktur. $90^\\circ$ döndürme hiçbir okun yönünü korumaz: karakteristik denklemi $\\lambda^2 + 1 = 0$, gerçel kökü yok.\n\nAyrıca $\\vec v = \\vec 0$ özvektör sayılmaz: $A\\vec 0 = \\lambda \\vec 0$ her $\\lambda$ için doğrudur, bir şey söylemez.',
      viz: {
        t: 'geo',
        axes: true,
        pts: { O: [0, 0], V: [2, 1], W: [-1, 2] },
        segs: [{ s: 'OV', arrow: true, tone: 'info' }, { s: 'OW', arrow: true, tone: 'acc' }],
        rights: ['VOW'],
        hide: ['O', 'V', 'W'],
        texts: [{ at: [2.2, 0.6], s: 'v', tone: 'info' }, { at: [-1.4, 2.1], s: 'Av', tone: 'acc' }],
        note: '90° döndürme: Av her zaman v\'ye diktir.',
      },
    },
    {
      k: 'quiz',
      text: `$A = ${mat([[1, 2], [2, 1]])}$ matrisinin özdeğerleri nelerdir?`,
      options: ['$1$ ve $2$', '$3$ ve $1$', '$2$ ve $-2$', '$3$ ve $-1$', '$-3$ ve $1$'],
      answer: 3,
      why: '$(1 - \\lambda)^2 - 4 = 0$, yani $1 - \\lambda = \\pm 2$: $\\lambda = 3$ veya $\\lambda = -1$. Denetim: toplam $2$ köşegen toplamına, çarpım $-3$ determinanta eşit.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1904; 1998',
      who: 'David Hilbert; Larry Page ve Sergey Brin',
      text: 'Karakteristik denklem 1800\'lerde mekanik ve gökbilim çalışmalarında ortaya çıktı. Almanca *eigen* ("kendi, öz") sözünü bu anlamda yaygınlaştıranlardan biri 1904 dolayında Hilbert oldu.\n\n1998\'de Page ve Brin, web sayfalarını bir özvektörle sıralayan PageRank yöntemini yayımladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Google\'ın ilk sıralama fikri: sayfalar arası bağlantı matrisinin özdeğeri $1$ olan özvektörü, sayfaların önemini verir.\n- Köprü ve binaların doğal titreşim frekansları özdeğerlerdir; mühendisler rüzgârla rezonansı böyle önler.\n- Kuantum fiziğinde ölçülen enerji değerleri bir operatörün özdeğerleridir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Özvektör: yönü değişmeyen ok, $A\\vec v = \\lambda\\vec v$.\n- Özdeğerler: $\\det(A - \\lambda I) = 0$ denkleminin kökleri.\n- $A^n\\vec v = \\lambda^n\\vec v$; en büyük $|\\lambda|$ uzun vadeyi belirler.\n\nKarıştırma: **özdeğer** bir sayıdır, **özvektör** bir oktur.',
      viz: {
        t: 'geo',
        axes: true,
        pts: { O: [0, 0], P: [1, 1], Q: [3, 3], R: [1, -1] },
        segs: [{ s: 'OQ', arrow: true, tone: 'acc' }, { s: 'OP', arrow: true, tone: 'info' }, { s: 'OR', arrow: true, tone: 'info' }],
        hide: ['O', 'P', 'Q', 'R'],
        texts: [{ at: [2.2, 3.1], s: 'λ = 3', tone: 'acc' }, { at: [1.6, -1.1], s: 'λ = 1', tone: 'info' }],
        note: 'A = (2 1; 1 2) için iki özvektör yönü.',
      },
    },
  ],
  gens: [
    // the eigenvalue of a given eigenvector
    (r, lv) => {
      const v: V2 = lv === 1 ? r.pick([[1, 0], [1, 1]] as V2[]) : r.pick([[1, 1], [1, -1], [1, 2], [2, 1], [1, -2]] as V2[]);
      const lam = lv === 3 ? r.nz(-5, 6) : r.int(1, 6);
      const A = withEigen(r, v, lam);
      const Av = mul(A, v);
      return numQ({
        text: `$A = ${mat(A)}$ ve $\\vec v = ${pair(v)}$. $A\\vec v = \\lambda\\vec v$ ise $\\lambda$ kaçtır?`,
        ans: lam,
        wrong: [Av[0] + Av[1], A[0][0] + A[1][1], -lam, Av[1] === lam ? lam + 1 : Av[1]],
        positive: false,
        sol: [`$A\\vec v = ${pair(Av)}$`, `$${pair(Av)} = ${lam} \\cdot ${pair(v)}$`, `$\\lambda = ${lam}$`],
      });
    },
    // eigenvalues from the characteristic equation
    (r, lv) => {
      let l1: number, l2: number;
      do {
        l1 = r.int(lv === 1 ? 1 : -3, 7);
        l2 = r.int(lv === 1 ? 1 : -4, 6);
      } while (l1 === l2);
      const s = l1 + l2;
      const p = l1 * l2;
      let A: number[][] = [];
      for (let t = 0; t < 100; t++) {
        const a = r.int(-2, 6);
        const d = s - a;
        const need = a * d - p; // b c must equal this
        if (need === 0) {
          A = [[a, r.int(1, 3)], [0, d]];
          break;
        }
        const divs = [1, 2, 3, 4, -1, -2, -3, -4].filter((x) => need % x === 0 && Math.abs(need / x) <= 9);
        if (!divs.length) continue;
        const b = r.pick(divs);
        A = [[a, b], [need / b, d]];
        break;
      }
      if (!A.length) A = [[l1, 0], [0, l2]];
      const big = Math.max(l1, l2);
      const small = Math.min(l1, l2);
      const askBig = lv !== 3 || r.bool();
      const ans = askBig ? big : small;
      return numQ({
        text: `$A = ${mat(A)}$ matrisinin ${askBig ? '**büyük**' : '**küçük**'} özdeğeri kaçtır?`,
        ans,
        wrong: [askBig ? small : big, s, p, -ans],
        positive: false,
        sol: [`$\\det(A - \\lambda I) = (${A[0][0]} - \\lambda)(${A[1][1]} - \\lambda) - ${pn(A[0][1] * A[1][0])}$`, `$= \\lambda^2 ${s === 0 ? '' : `${s < 0 ? '+' : '-'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}\\lambda`} ${p === 0 ? '' : `${p < 0 ? '-' : '+'} ${Math.abs(p)}`}$`, `Kökler: $\\lambda = ${l1}$ ve $\\lambda = ${l2}$`, `${askBig ? 'Büyüğü' : 'Küçüğü'}: $${ans}$`],
      });
    },
    // powers: A^n v = λ^n v
    (r, lv) => {
      const v: V2 = r.pick([[1, 1], [1, -1], [1, 2], [2, 1]] as V2[]);
      const lam = lv === 3 ? r.pick([-3, -2, 2, 3]) : r.pick([2, 3]);
      const n = lv === 1 ? 2 : lv === 2 ? 3 : r.int(3, 5);
      const A = withEigen(r, v, lam);
      const ans = lam ** n * v[0];
      return numQ({
        text: `$A = ${mat(A)}$ ve $\\vec v = ${pair(v)}$. $A^{${n}}\\vec v$ vektörünün **birinci** bileşeni kaçtır? (İpucu: önce $A\\vec v$\'yi hesapla.)`,
        ans,
        wrong: [n * lam * v[0], lam ** (n - 1) * v[0], -ans, lam ** n + v[0], (lam * v[0]) ** n === ans ? ans + lam : (lam * v[0]) ** n],
        positive: false,
        sol: [`$A\\vec v = ${pair(mul(A, v))} = ${lam} \\cdot ${pair(v)}$: özdeğer $${lam}$.`, `$A^n\\vec v = \\lambda^n \\vec v$, yani $A^{${n}}\\vec v = ${pn(lam)}^{${n}} \\cdot ${pair(v)}$`, `Birinci bileşen: $${pn(lam)}^{${n}} \\cdot ${v[0]} = ${ans}$`],
      });
    },
  ],
};

export default [vektorler, matrisler, carpim, determinant, gauss, ozdeger] satisfies Lesson[];
