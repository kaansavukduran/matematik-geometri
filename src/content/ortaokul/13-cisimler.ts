// Ortaokul · Geometrik cisimler
import type { Geo, Lesson, Tone, Visual } from '../types';
import { mcq, numQ } from '../../core/q';
import { tex } from '../../core/num';

/** an answer written with π: the option is "$12\pi$" (wrong options: positive whole numbers, all different) */
const piQ = (o: { text: string; viz?: Visual; ans: number; wrong: number[]; sol: string[] }) => {
  const seen = new Set<number>([o.ans]);
  const w: number[] = [];
  for (const x of [...o.wrong, o.ans * 2, o.ans + 3, o.ans - 3, o.ans + 6, o.ans * 3]) {
    if (x > 0 && Number.isInteger(x) && !seen.has(x)) {
      seen.add(x);
      w.push(x);
    }
  }
  return mcq({ text: o.text, viz: o.viz, right: `$${o.ans}\\pi$`, wrong: w.slice(0, 4).map((x) => `$${x}\\pi$`), sol: o.sol });
};

// ---------------------------------------------------------------- drawing helpers
type P2 = [number, number];
const r3 = (x: number) => Math.round(x * 1000) / 1000;
/** oblique view: x along the width, y along the depth (to the back), z up */
const ob = (x: number, y: number, z: number): P2 => [r3(x + 0.55 * y), r3(z + 0.4 * y)];

/** a point store for geo drawings: every point gets a hidden helper name */
function pen() {
  const pts: Record<string, P2> = {};
  let n = 0;
  const pt = (p: P2) => {
    const k = `Q${++n}`;
    pts[k] = p;
    return k;
  };
  return { pts, pt, hide: () => Object.keys(pts) };
}

/** an a × b × c box; the lowest `fill` layers are unit cubes; the box keeps the size of a `top`-high box */
function cubeBox(a: number, b: number, c: number, fill: number, top: number, lab: { w?: string; d?: string; h?: string }): Geo {
  const { pts, pt, hide } = pen();
  const P = (x: number, y: number, z: number) => pt(ob(x, y, z));
  const polys: Geo['polys'] = [];
  const segs: Geo['segs'] = [];
  // the empty box: dashed outline
  polys.push({ p: P(0, 0, 0) + P(a, 0, 0) + P(a, 0, c) + P(0, 0, c), tone: 'dim', dash: true });
  polys.push({ p: P(0, 0, c) + P(a, 0, c) + P(a, b, c) + P(0, b, c), tone: 'dim', dash: true });
  polys.push({ p: P(a, 0, 0) + P(a, b, 0) + P(a, b, c) + P(a, 0, c), tone: 'dim', dash: true });
  if (fill > 0) {
    polys.push({ p: P(0, 0, 0) + P(a, 0, 0) + P(a, 0, fill) + P(0, 0, fill), fill: 'acc', tone: 'acc' });
    polys.push({ p: P(0, 0, fill) + P(a, 0, fill) + P(a, b, fill) + P(0, b, fill), fill: 'acc', tone: 'acc' });
    polys.push({ p: P(a, 0, 0) + P(a, b, 0) + P(a, b, fill) + P(a, 0, fill), fill: 'acc', tone: 'acc' });
    // a geo segment joins only two points: every grid line is drawn face by face
    const bent = (p: string, q: string, r: string) => segs.push({ s: p + q, tone: 'acc' }, { s: q + r, tone: 'acc' });
    for (let i = 1; i < a; i++) bent(P(i, 0, 0), P(i, 0, fill), P(i, b, fill));
    for (let j = 1; j < b; j++) bent(P(0, j, fill), P(a, j, fill), P(a, j, 0));
    for (let k = 1; k < fill; k++) bent(P(0, 0, k), P(a, 0, k), P(a, b, k));
  }
  if (lab.w) segs.push({ s: P(0, 0, 0) + P(a, 0, 0), label: lab.w });
  if (lab.d) segs.push({ s: P(a, 0, 0) + P(a, b, 0), label: lab.d });
  if (lab.h) segs.push({ s: P(0, 0, fill > 0 ? fill : c) + P(0, 0, 0), label: lab.h });
  P(0, 0, top);
  P(a, b, top);
  return { t: 'geo', pts, polys, segs, hide: hide() };
}

/** the lower (visible) half of each ellipse [cx, cy, rx, ry, tone] as short segments; the back half stays as drawn (dashed) */
function frontArcs(g: Geo, arcs: [number, number, number, number, Tone][]): Geo {
  let n = 0;
  const segs = [...(g.segs ?? [])];
  const hide = [...(g.hide ?? [])];
  for (const [cx, cy, rx, ry, tone] of arcs) {
    let prev = '';
    for (let i = 0; i <= 16; i++) {
      const t = Math.PI + (i / 16) * Math.PI;
      const k = `Y${++n}`;
      g.pts[k] = [r3(cx + rx * Math.cos(t)), r3(cy + ry * Math.sin(t))];
      hide.push(k);
      if (prev) segs.push({ s: prev + k, tone });
      prev = k;
    }
  }
  return { ...g, segs, hide };
}

/** an upright cylinder (radius rr, height top0) filled with `fill0` layers of 1 unit; heights are drawn at 0.3 scale (a wide picture stays large on a phone) */
function cylLayers(rr: number, fill0: number, top0: number, lab: { r: string; h: string }): Geo {
  const hs = 0.3;
  const fill = fill0 * hs;
  const top = top0 * hs;
  const ry = 0.2 * rr;
  const { pts, pt, hide } = pen();
  let body = '';
  for (let i = 0; i <= 16; i++) {
    const t = Math.PI + (i / 16) * Math.PI;
    body += pt([r3(rr * Math.cos(t)), r3(ry * Math.sin(t))]);
  }
  body += pt([rr, fill]) + pt([-rr, fill]);
  const O = pt([0, fill]);
  const R = pt([rr, fill]);
  const T = pt([0, top]);
  const g: Geo = {
    t: 'geo',
    pts,
    polys: [{ p: body, fill: 'acc', tone: 'acc' }],
    ellipses: [{ c: O, rx: rr, ry, fill: 'acc', tone: 'acc' }, { c: T, rx: rr, ry, tone: 'dim', dash: true }],
    segs: [
      { s: pt([-rr, fill]) + pt([-rr, top]), tone: 'dim', dash: true },
      { s: R + pt([rr, top]), tone: 'dim', dash: true },
      { s: O + R, label: lab.r },
      { s: pt([-rr, 0]) + pt([-rr, fill]), label: lab.h },
    ],
    hide: hide(),
    note: 'Şekil ölçekli değildir.',
  };
  const layers: [number, number, number, number, Tone][] = [];
  for (let k = 1; k < fill0; k++) layers.push([0, k * hs, rr, ry, 'acc']);
  return frontArcs(g, layers);
}

/** the net of the 4 × 3 × 2 box, face by face: [x, y, w, h, tone, label, area] */
const NET: [number, number, number, number, Tone, string, number][] = [
  [3, 5, 4, 2, 'acc', 'ön 4×2', 8],
  [3, 0, 4, 2, 'acc', 'arka 4×2', 8],
  [3, 7, 4, 3, 'info', 'üst 4×3', 12],
  [3, 2, 4, 3, 'info', 'alt 4×3', 12],
  [0, 5, 3, 2, 'vio', 'sol 3×2', 6],
  [7, 5, 3, 2, 'vio', 'sağ 3×2', 6],
];

// ---------------------------------------------------------------- Prizmalar: yüzey alanı ve hacim
const prizma: Lesson = {
  id: 'ort-prizma',
  goal: 'Dikdörtgenler prizmasının, küpün ve üçgen prizmanın yüzey alanını ve hacmini hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir ayakkabı kutusunu hediye kâğıdıyla kaplayacaksın. Kaç cm² kâğıt gerekir? Aynı kutuya kaç cm³ eşya sığar?\n\nİlki **yüzey alanını** (dış yüzün toplam alanı), ikincisi **hacmi** (cismin kapladığı yer) sorar.',
      viz: { t: 'solid', kind: 'prism', labels: { w: 'a', d: 'b', h: 'c' } },
    },
    {
      k: 'explain',
      text: '**Prizma**: iki eş ve paralel tabanı olan, yan yüzleri dikdörtgen olan cisimdir. Kutu şekli **dikdörtgenler prizması**dır: $6$ **yüz** (düz yüzey), $12$ **ayrıt** (kenar), $8$ **köşe**.\n\nTüm ayrıtları eşit prizma **küp**tür.',
      viz: { t: 'solid', kind: 'cube', labels: { w: 'a', d: 'a', h: 'a' } },
      rule: 'Dikdörtgenler prizmasının $6$ yüzü, $12$ ayrıtı, $8$ köşesi vardır.',
    },
    {
      k: 'explain',
      text: 'Kutuyu ayrıtlarından keserek düz kâğıda aç. Bu düz şekle **açınım** denir. Altı dikdörtgen çıkar; karşılıklı yüzler eştir. Yüzey alanı, açınımın alanıdır. Oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Açılan yüz', min: 1, max: 6, step: 1, value: 6 },
        view: (v) => ({ t: 'grid', w: 10, h: 10, rects: NET.slice(0, v).map(([x, y, w, h, tone, label]) => ({ x, y, w, h, tone, label })), note: '4 × 3 × 2 kutunun açınımı' }),
        caption: (v) => {
          const sum = NET.slice(0, v).reduce((t, f) => t + f[6], 0);
          return v < 6 ? `$${v}$ yüz açıldı; alanları toplamı $${sum}$ birim kare.` : `Altı yüz: $2 \\cdot (8 + 12 + 6) = ${sum}$ birim kare. Bu, kutunun yüzey alanıdır.`;
        },
        play: true,
      },
      rule: 'Yüzey alanı, cismin açınımındaki bütün yüzlerin alanları toplamıdır.',
    },
    {
      k: 'quiz',
      text: 'Boyutları $3$ cm, $2$ cm ve $1$ cm olan kutunun açınımında alanı $3$ cm² olan kaç dikdörtgen vardır?',
      viz: { t: 'solid', kind: 'prism', labels: { w: '3 cm', d: '2 cm', h: '1 cm' } },
      options: ['$1$', '$2$', '$3$', '$6$'],
      answer: 1,
      why: 'Alanı $3 \\cdot 1 = 3$ olan yüzler ön ve arka yüzlerdir: $2$ tane. Karşılıklı yüzler eş olduğu için dikdörtgenler hep çift gelir.',
    },
    {
      k: 'explain',
      text: 'Boyutlar $a$, $b$, $c$ ise üç çift eş yüz vardır: alanları $ab$, $ac$ ve $bc$. Her birini iki kez say.\n\n$$S = 2(ab + ac + bc)$$\n\nKüpte $a = b = c$ olduğundan altı eş kare vardır: $S = 6a^2$.',
      viz: {
        t: 'geo',
        pts: { A: ob(0, 0, 0), B: ob(4, 0, 0), C: ob(4, 0, 2), D: ob(0, 0, 2), E: ob(4, 3, 0), F: ob(4, 3, 2), G: ob(0, 3, 2), H: ob(0, 3, 0) },
        polys: [{ p: 'ABCD', fill: 'acc', tone: 'acc' }, { p: 'DCFG', fill: 'info', tone: 'info' }, { p: 'BEFC', fill: 'vio', tone: 'vio' }],
        segs: [{ s: 'AH', dash: true, tone: 'dim' }, { s: 'HE', dash: true, tone: 'dim' }, { s: 'HG', dash: true, tone: 'dim' }, { s: 'AB', label: 'a' }, { s: 'BE', label: 'b' }, { s: 'DA', label: 'c' }],
        texts: [{ at: ob(2, 1.5, 2), s: 'ab', tone: 'info' }, { at: ob(2, 0, 1), s: 'ac', tone: 'acc' }, { at: ob(4, 1.5, 1), s: 'bc', tone: 'vio' }],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
        note: 'Görünmeyen üç yüz, bu üçünün eşidir.',
      },
      rule: 'Dikdörtgenler prizmasının yüzey alanı $2(ab + ac + bc)$, küpün yüzey alanı $6a^2$ dir.',
    },
    {
      k: 'example',
      text: 'Boyutları $5$ cm, $3$ cm ve $2$ cm olan kutunun yüzey alanı kaç cm² dir?',
      viz: { t: 'solid', kind: 'prism', labels: { w: '5 cm', d: '3 cm', h: '2 cm' } },
      lines: ['Üç yüz alanını bul: $5 \\cdot 3 = 15$, $5 \\cdot 2 = 10$, $3 \\cdot 2 = 6$', 'Topla: $15 + 10 + 6 = 31$', 'Her yüz iki kez var: $2 \\cdot 31 = 62$', 'Yüzey alanı $62$ cm² dir.'],
    },
    {
      k: 'explain',
      text: 'Kutuyu $1$ cm ayrıtlı küplerle doldur; bir küp $1$ cm³ yer kaplar. Tabana $3 \\cdot 2 = 6$ küp sığar; bu bir **kat**tır. $h$ kat varsa $6h$ küp sığar. Oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Yükseklik', min: 1, max: 5, step: 1, value: 3, unit: ' cm' },
        view: (v) => cubeBox(3, 2, 5, v, 5, { w: '3 cm', d: '2 cm', h: `${v} cm` }),
        caption: (v) => `$${v}$ kat: $6 \\cdot ${v} = ${6 * v}$ küp, yani $${6 * v}$ cm³.`,
        play: true,
      },
      rule: 'Dikdörtgenler prizmasının hacmi $V = a \\cdot b \\cdot c$ dir.',
    },
    {
      k: 'explain',
      text: 'Tabanı üçgen olan prizmada da katlar aynı üçgenlerden oluşur. Hacim yine **taban alanı $\\times$ yükseklik** tir. Dik üçgenin alanı: $\\frac{1}{2} \\cdot$ dik kenarların çarpımı.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [0, 3], D: [1.6, 1.2], E: [5.6, 1.2], F: [1.6, 4.2] },
        polys: ['ABC'],
        segs: ['BE', 'CF', 'EF', { s: 'AD', dash: true }, { s: 'DE', dash: true }, { s: 'DF', dash: true }, { s: 'AB', label: '4 cm' }, { s: 'AC', label: '3 cm' }],
        rights: ['BAC'],
        hide: ['D', 'E', 'F'],
        note: 'Şekil ölçekli değildir.',
      },
      rule: 'Her prizmada hacim $V = $ taban alanı $\\cdot$ yükseklik.',
    },
    {
      k: 'input',
      text: 'Tabanı dik kenarları $3$ cm ve $4$ cm olan dik üçgen, yüksekliği $6$ cm olan üçgen prizmanın hacmi kaç cm³ tür?',
      viz: {
        t: 'geo',
        pts: { A: ob(0, 0, 0), B: ob(4, 0, 0), C: ob(0, 0, 3), D: ob(0, 6, 0), E: ob(4, 6, 0), F: ob(0, 6, 3) },
        polys: [{ p: 'ABC', fill: 'acc', tone: 'acc' }],
        segs: ['BE', 'CF', 'EF', { s: 'AD', dash: true, tone: 'dim' }, { s: 'DE', dash: true, tone: 'dim' }, { s: 'DF', dash: true, tone: 'dim' }, { s: 'AB', label: '4 cm' }, { s: 'AC', label: '3 cm' }, { s: 'EB', label: '6 cm' }],
        rights: ['BAC'],
        hide: ['A', 'B', 'C', 'D', 'E', 'F'],
      },
      answer: 36,
      unit: 'cm³',
      hints: ['Önce taban alanını bul: dik üçgenin alanı dik kenarların çarpımının yarısıdır.', 'Taban alanı $\\frac{3 \\cdot 4}{2} = 6$ cm². Şimdi yükseklikle çarp.'],
      solution: 'Taban alanı: $\\frac{3 \\cdot 4}{2} = 6$ cm². Hacim: $6 \\cdot 6 = 36$ cm³.',
    },
    {
      k: 'quiz',
      text: 'Bir küpün ayrıtı $2$ katına çıkarsa hacmi kaç katına çıkar?',
      options: ['$2$ katına', '$4$ katına', '$8$ katına', '$6$ katına'],
      answer: 2,
      why: 'Ayrıt $a$ iken hacim $a^3$. Ayrıt $2a$ olunca hacim $(2a)^3 = 8a^3$. Üç boyutun her biri iki katına çıkar: $2 \\cdot 2 \\cdot 2 = 8$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1635',
      who: 'Bonaventura Cavalieri',
      text: 'İtalyan matematikçi Cavalieri, 1635\'te şu ilkeyi yazdı: yüksekliği aynı olan iki cismin her yükseklikteki kesiti aynı alanlıysa hacimleri eşittir.\n\nBir kitap destesini yana kaydırırsan şekil eğilir, hacmi değişmez. Taban alanı çarpı yükseklik kuralı buna dayanır.',
      viz: {
        t: 'dyn',
        param: { label: 'Kaydırma', min: 0, max: 8, step: 1, value: 0 },
        view: (v) => {
          const { pts, pt, hide } = pen();
          const polys: Geo['polys'] = [{ p: pt([0, 0]) + pt([3, 0]) + pt([3, 3]) + pt([0, 3]), tone: 'dim', dash: true }];
          for (let i = 0; i < 6; i++) {
            const x = r3(i * v * 0.1);
            polys.push({ p: pt([x, i * 0.5]) + pt([x + 3, i * 0.5]) + pt([x + 3, i * 0.5 + 0.5]) + pt([x, i * 0.5 + 0.5]), fill: i % 2 ? 'info' : 'acc', tone: 'fg' });
          }
          pt([7, 3]);
          return { t: 'geo', pts, polys, hide: hide() };
        },
        caption: (v) => (v === 0 ? 'Düz deste: $6$ kitap üst üste.' : 'Deste eğildi; her kat yine aynı kitap, yükseklik aynı. Hacim değişmedi.'),
        play: true,
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Ambalaj kartonunun maliyeti kutunun yüzey alanına, kargo kutusuna sığan eşya miktarı hacmine bağlıdır. Konteyner, sınıf, buzdolabı ve yüzme havuzu prizmadır.\n\nSu miktarı hacimle bulunur: $1$ dm³ $= 1$ litre ve $1000$ cm³ $= 1$ litre.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Yüzey alanı: açınımın alanı. Dikdörtgenler prizmasında $2(ab + ac + bc)$, küpte $6a^2$.\n- Hacim: taban alanı $\\cdot$ yükseklik.\n\nKarıştırma: **yüzey alanı** cm² ile, **hacim** cm³ ile ölçülür.',
      viz: {
        t: 'table',
        head: ['Cisim', 'Yüzey alanı (cm²)', 'Hacim (cm³)'],
        rows: [
          ['Küp', '$6a^2$', '$a^3$'],
          ['Dikdörtgenler prizması', '$2(ab + ac + bc)$', '$abc$'],
          ['Her prizma', 'açınımın alanı', '$T \\cdot h$'],
        ],
      },
    },
  ],
  gens: [
    // surface area
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 9);
        return numQ({
          text: `Ayrıtı $${a}$ cm olan küpün yüzey alanı kaç cm² dir?`,
          ans: 6 * a * a,
          wrong: [a * a * a, 4 * a * a, 3 * a * a],
          unit: 'cm²',
          sol: ['Küpün $6$ yüzü eş karedir.', `Bir yüz: $${a} \\cdot ${a} = ${a * a}$`, `$6 \\cdot ${a * a} = ${6 * a * a}$ cm²`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 9);
        const b = r.int(2, 8);
        const c = r.int(2, 7);
        return numQ({
          text: `Boyutları $${a}$ cm, $${b}$ cm ve $${c}$ cm olan dikdörtgenler prizmasının yüzey alanı kaç cm² dir?`,
          viz: { t: 'solid', kind: 'prism', labels: { w: `${a} cm`, d: `${b} cm`, h: `${c} cm` } },
          ans: 2 * (a * b + a * c + b * c),
          wrong: [a * b + a * c + b * c, a * b * c, 2 * a * b + 2 * a * c],
          unit: 'cm²',
          sol: [`Yüz alanları: $${a} \\cdot ${b} = ${a * b}$, $${a} \\cdot ${c} = ${a * c}$, $${b} \\cdot ${c} = ${b * c}$`, `Toplam: $${a * b + a * c + b * c}$`, `Her yüz iki kez: $2 \\cdot ${a * b + a * c + b * c} = ${2 * (a * b + a * c + b * c)}$ cm²`],
        });
      }
      const a = r.int(2, 9);
      return numQ({
        text: `Yüzey alanı $${6 * a * a}$ cm² olan küpün hacmi kaç cm³ tür?`,
        ans: a * a * a,
        wrong: [a * a, 6 * a * a * a, a * a * a * 2],
        unit: 'cm³',
        sol: [`$6a^2 = ${6 * a * a}$ olduğundan $a^2 = ${a * a}$`, `$a = ${a}$ cm`, `Hacim: $${a}^3 = ${a * a * a}$ cm³`],
      });
    },
    // volume
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 9);
        const b = r.int(2, 8);
        const c = r.int(2, 7);
        return numQ({
          text: `Boyutları $${a}$ cm, $${b}$ cm ve $${c}$ cm olan dikdörtgenler prizmasının hacmi kaç cm³ tür?`,
          ans: a * b * c,
          wrong: [a + b + c, 2 * (a * b + a * c + b * c), a * b * c + a],
          unit: 'cm³',
          sol: ['Hacim = taban alanı $\\cdot$ yükseklik', `Taban alanı: $${a} \\cdot ${b} = ${a * b}$`, `$${a * b} \\cdot ${c} = ${a * b * c}$ cm³`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 8);
        const b = r.int(2, 8);
        const c = r.int(2, 9);
        return numQ({
          text: `Hacmi $${a * b * c}$ cm³, taban kenarları $${a}$ cm ve $${b}$ cm olan dikdörtgenler prizmasının yüksekliği kaç cm dir?`,
          ans: c,
          wrong: [a * b, a * b * c - a * b, a + b],
          unit: 'cm',
          sol: [`Taban alanı: $${a} \\cdot ${b} = ${a * b}$ cm²`, `$${a * b} \\cdot h = ${a * b * c}$`, `$h = ${a * b * c} \\div ${a * b} = ${c}$ cm`],
        });
      }
      const p = r.int(2, 5) * 2;
      const q = r.int(3, 9);
      const h = r.int(3, 10);
      return numQ({
        text: `Tabanı dik kenarları $${p}$ cm ve $${q}$ cm olan dik üçgen, yüksekliği $${h}$ cm olan üçgen prizmanın hacmi kaç cm³ tür?`,
        ans: (p * q * h) / 2,
        wrong: [p * q * h, p * q / 2 + h, (p + q) * h / 2],
        unit: 'cm³',
        sol: [`Taban alanı: $\\frac{${p} \\cdot ${q}}{2} = ${(p * q) / 2}$ cm²`, `Hacim: $${(p * q) / 2} \\cdot ${h} = ${(p * q * h) / 2}$ cm³`],
      });
    },
    // litres and edges
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 8);
        const b = r.int(2, 8);
        const c = r.int(2, 6);
        return numQ({
          text: `Boyutları $${a}$ cm, $${b}$ cm ve $${c}$ cm olan kutunun tüm ayrıtlarının uzunlukları toplamı kaç cm dir?`,
          ans: 4 * (a + b + c),
          wrong: [a + b + c, 2 * (a + b + c), 12 * a],
          unit: 'cm',
          sol: [`Kutunun $12$ ayrıtı var: $4$ tanesi $${a}$, $4$ tanesi $${b}$, $4$ tanesi $${c}$ cm.`, `$4 \\cdot (${a} + ${b} + ${c}) = ${4 * (a + b + c)}$ cm`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 9);
        return numQ({
          text: `Bir küpün bütün ayrıtlarının uzunlukları toplamı $${12 * a}$ cm dir. Bu küpün yüzey alanı kaç cm² dir?`,
          ans: 6 * a * a,
          wrong: [a * a * a, 6 * a, 12 * a * a],
          unit: 'cm²',
          sol: [`Küpün $12$ eş ayrıtı var: $12a = ${12 * a}$`, `$a = ${a}$ cm`, `$6a^2 = 6 \\cdot ${a * a} = ${6 * a * a}$ cm²`],
        });
      }
      const a = r.int(4, 8);
      const b = r.int(3, 6);
      const c = r.int(4, 7);
      const h = r.int(2, c - 1);
      return numQ({
        text: `Taban kenarları $${a}$ dm ve $${b}$ dm, yüksekliği $${c}$ dm olan prizma biçimli akvaryumda su yüksekliği $${h}$ dm dir. Akvaryumu doldurmak için kaç litre su daha gerekir? ($1$ dm³ $= 1$ litre)`,
        ans: a * b * (c - h),
        wrong: [a * b * h, a * b * c, (c - h) * (a + b)],
        unit: 'litre',
        sol: ['Boş kısım da bir prizmadır: yüksekliği $c - h$.', `Boş yükseklik: $${c} - ${h} = ${c - h}$ dm`, `Hacim: $${a} \\cdot ${b} \\cdot ${c - h} = ${a * b * (c - h)}$ dm³ $= ${a * b * (c - h)}$ litre`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Silindir
const silindir: Lesson = {
  id: 'ort-silindir',
  goal: 'Silindirin açınımını çizebilir, yüzey alanını ve hacmini $\\pi$ cinsinden hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Konserve kutusunun etiketini keserek aç: düz bir dikdörtgen çıkar. Kutunun şekli **silindir**dir: üstte ve altta eş birer daire (**taban**), yanda kıvrık bir yüzey.\n\nTabanın yarıçapı $r$, iki taban arası uzaklık **yükseklik** $h$ dir.',
      viz: { t: 'solid', kind: 'cylinder', labels: { r: 'r', h: 'h' } },
    },
    {
      k: 'explain',
      text: 'Silindirin açınımı iki daire ve bir dikdörtgendir. Dikdörtgenin eni, dairenin çevresi kadardır: $2\\pi r$. Boyu yüksekliktir: $h$.\n\nEtiket kutuya tam sarılır; çevresi tabanın çevresine eşit olmak zorundadır.',
      viz: {
        t: 'dyn',
        param: { label: 'Dönüş (onikide)', min: 0, max: 12, step: 1, value: 0 },
        view: (v) => {
          const x = r3((v / 12) * 2 * Math.PI);
          const th = (v / 12) * 2 * Math.PI;
          const g: Geo = {
            t: 'geo',
            pts: { A: [0, 0], B: [r3(2 * Math.PI), 0], C: [r3(2 * Math.PI), 2.4], D: [0, 2.4], O: [x, 3.4], K: [r3(x - Math.sin(th)), r3(3.4 - Math.cos(th))], P: [5.1, -1], X: [x, 0], Y: [x, 2.4], Z1: [-1.2, -2.1], Z2: [r3(2 * Math.PI + 1.2), 4.5] },
            polys: [{ p: 'ABCD', tone: 'dim', dash: true }],
            circles: [{ c: 'O', r: 1, fill: 'info', tone: 'info' }, { c: 'P', r: 1, fill: 'info', tone: 'info' }],
            segs: [{ s: 'OK', tone: 'warn' }, { s: 'AD', label: 'h' }],
            ptTone: { K: 'warn' },
            hide: ['A', 'B', 'C', 'D', 'O', 'P', 'X', 'Y', 'Z1', 'Z2'],
            noName: ['K'],
          };
          if (v > 0) g.polys!.push({ p: 'AXYD', fill: 'acc', tone: 'acc' });
          if (v === 12) g.segs!.push({ s: 'AB', label: '2πr' });
          return g;
        },
        caption: (v) => (v === 0 ? 'Taban dairesi etiketin üst kenarında yuvarlanacak. Oynat.' : v < 12 ? `Daire turun $\\frac{${v}}{12}$ kadarını döndü; o kadar etiket açıldı.` : 'Bir tam tur: etiketin eni dairenin çevresidir, $2\\pi r$.'),
        play: true,
      },
      rule: 'Silindirin yan yüzünün açınımı: eni $2\\pi r$, boyu $h$ olan dikdörtgen.',
    },
    {
      k: 'explain',
      text: 'Yüzey alanı, açınımın alanıdır: iki daire ve bir dikdörtgen. Daire alanı $\\pi r^2$, dikdörtgen alanı $2\\pi r \\cdot h$.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [6.28, 0], C: [6.28, 2.4], D: [0, 2.4], O: [1.3, 3.4], P: [5.1, -1] },
        polys: [{ p: 'ABCD', fill: 'acc', tone: 'acc' }],
        circles: [{ c: 'O', r: 1, fill: 'info', tone: 'info' }, { c: 'P', r: 1, fill: 'info', tone: 'info' }],
        segs: [{ s: 'AB', label: '2πr' }, { s: 'AD', label: 'h' }],
        texts: [{ at: [3.14, 1.2], s: '2πr · h', tone: 'acc' }, { at: [1.3, 3.4], s: 'πr²', tone: 'info' }, { at: [5.1, -1], s: 'πr²', tone: 'info' }],
        hide: ['A', 'B', 'C', 'D', 'O', 'P'],
      },
      rule: 'Silindirin yüzey alanı $A = 2\\pi r^2 + 2\\pi r h$ dir.',
    },
    {
      k: 'example',
      text: 'Yarıçapı $3$ cm, yüksekliği $5$ cm olan silindirin yüzey alanı kaç cm² dir? ($\\pi$ cinsinden yaz.)',
      viz: { t: 'solid', kind: 'cylinder', labels: { r: '3 cm', h: '5 cm' } },
      lines: ['Bir taban: $\\pi r^2 = \\pi \\cdot 9 = 9\\pi$. İki taban: $18\\pi$', 'Yan yüz: $2\\pi r h = 2 \\cdot \\pi \\cdot 3 \\cdot 5 = 30\\pi$', 'Toplam: $18\\pi + 30\\pi = 48\\pi$ cm²'],
    },
    {
      k: 'quiz',
      text: 'Yarıçapı $2$ cm, yüksekliği $6$ cm olan silindirin yüzey alanı kaç cm² dir?',
      viz: { t: 'solid', kind: 'cylinder', labels: { r: '2 cm', h: '6 cm' } },
      options: ['$32\\pi$', '$24\\pi$', '$28\\pi$', '$48\\pi$'],
      answer: 0,
      why: 'İki taban: $2 \\cdot 4\\pi = 8\\pi$. Yan yüz: $2\\pi \\cdot 2 \\cdot 6 = 24\\pi$. Toplam $32\\pi$. $24\\pi$ yalnız yan yüzdür; $28\\pi$ tek taban eklemekle bulunur.',
    },
    {
      k: 'explain',
      text: 'Silindiri $1$ cm kalınlığında dairesel katlardan oluşan bir yığın düşün. Her katın alanı taban alanı $\\pi r^2$ dir. $h$ kat varsa $V = \\pi r^2 h$.\n\nBu, prizmadaki "taban alanı $\\times$ yükseklik" kuralıdır. Sürgüyü oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Yükseklik', min: 1, max: 8, step: 1, value: 4, unit: ' cm' },
        view: (v) => cylLayers(4, v, 8, { r: '4 cm', h: `${v} cm` }),
        caption: (v) => `Taban $\\pi \\cdot 4^2 = 16\\pi$, $${v}$ kat: $V = 16\\pi \\cdot ${v} = ${16 * v}\\pi$ cm³.`,
        play: true,
      },
      rule: 'Silindirin hacmi $V = \\pi r^2 h$ dir.',
    },
    {
      k: 'input',
      text: 'Yarıçapı $2$ cm, yüksekliği $7$ cm olan silindirin hacmi kaç cm³ tür? ($\\pi = 3$ al.)',
      viz: { t: 'solid', kind: 'cylinder', labels: { r: '2 cm', h: '7 cm' } },
      answer: 84,
      unit: 'cm³',
      hints: ['Önce taban alanını bul: $\\pi r^2$.', 'Taban alanı $3 \\cdot 2^2 = 12$ cm². Yükseklikle çarp.'],
      solution: 'Taban alanı: $3 \\cdot 4 = 12$ cm². Hacim: $12 \\cdot 7 = 84$ cm³.',
    },
    {
      k: 'quiz',
      text: 'Çapı $6$ cm, yüksekliği $5$ cm olan silindirin hacmi kaç cm³ tür?',
      viz: frontArcs(
        {
          t: 'geo',
          pts: { O: [0, 5], P: [0, 0], A: [-3, 5], B: [3, 5], C: [3, 0], D: [-3, 0] },
          ellipses: [{ c: 'O', rx: 3, ry: 0.9, fill: 'info' }, { c: 'P', rx: 3, ry: 0.9, tone: 'dim', dash: true }],
          segs: ['DA', { s: 'AB', label: '6 cm' }, { s: 'BC', label: '5 cm' }],
          hide: ['O', 'P', 'A', 'B', 'C', 'D'],
        },
        [[0, 0, 3, 0.9, 'fg']],
      ),
      options: ['$180\\pi$', '$45\\pi$', '$30\\pi$', '$90\\pi$'],
      answer: 1,
      why: 'Çap $6$ ise yarıçap $3$ tür. $V = \\pi \\cdot 3^2 \\cdot 5 = 45\\pi$. $180\\pi$, çapı yarıçap yerine koymakla bulunur ($\\pi \\cdot 36 \\cdot 5$).',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1650 dolayı',
      who: 'Ahmes, Mısır',
      text: 'Rhind Papirüsü\'nü Mısırlı yazıcı Ahmes kopyaladı. İçinde yuvarlak tahıl ambarlarının hacmini bulma kuralları vardır.\n\nKural: çapın dokuzda birini çıkar, kalanın karesini al, yükseklikle çarp. Bu, $\\pi$ için yaklaşık $3{,}16$ almak demektir.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [-4, -4], B: [4, -4], C: [4, 4], D: [-4, 4], E: [-4.5, 0], F: [4.5, 0] },
        circles: [{ c: 'O', r: 4.5, fill: 'info', tone: 'info' }],
        polys: [{ p: 'ABCD', fill: 'acc', tone: 'acc' }],
        segs: [{ s: 'EF', label: 'çap 9', tone: 'info', dash: true }, { s: 'AB', label: '8' }],
        hide: ['O', 'A', 'B', 'C', 'D', 'E', 'F'],
        note: 'Daire ≈ 63,6; kare = 64 birim kare.',
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Varil, su borusu, pil, kalem ve konserve silindirdir. Bir borunun içine sığan su $\\pi r^2 h$ ile bulunur; uzunluk arttıkça hacim doğru orantılı artar.\n\nEtiket, kutu çevresine tam sarılır: kâğıdın eni $2\\pi r$ olmalıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Açınım: iki daire ve eni $2\\pi r$, boyu $h$ olan dikdörtgen.\n- Yüzey alanı: $2\\pi r^2 + 2\\pi r h$.\n- Hacim: $\\pi r^2 h$.\n\nKarıştırma: formüllerde **yarıçap** $r$ vardır, çap değil.',
    },
  ],
  gens: [
    // volume
    (r, lv) => {
      if (lv === 1) {
        const rr = r.int(2, 6);
        const h = r.int(2, 9);
        return piQ({
          text: `Yarıçapı $${rr}$ cm, yüksekliği $${h}$ cm olan silindirin hacmi kaç cm³ tür?`,
          viz: { t: 'solid', kind: 'cylinder', labels: { r: `${rr} cm`, h: `${h} cm` } },
          ans: rr * rr * h,
          wrong: [2 * rr * h, rr * h, 2 * rr * rr * h],
          sol: ['$V = \\pi r^2 h$', `$V = \\pi \\cdot ${rr}^2 \\cdot ${h} = ${rr * rr * h}\\pi$ cm³`],
        });
      }
      if (lv === 2) {
        const rr = r.int(2, 7);
        const h = r.int(2, 9);
        return piQ({
          text: `Çapı $${2 * rr}$ cm, yüksekliği $${h}$ cm olan silindirin hacmi kaç cm³ tür?`,
          ans: rr * rr * h,
          wrong: [4 * rr * rr * h, 2 * rr * h, rr * h],
          sol: [`Yarıçap: $${2 * rr} \\div 2 = ${rr}$ cm`, `$V = \\pi \\cdot ${rr}^2 \\cdot ${h} = ${rr * rr * h}\\pi$ cm³`],
        });
      }
      const rr = r.int(2, 6);
      const h = r.int(3, 12);
      return numQ({
        text: `Hacmi $${rr * rr * h}\\pi$ cm³, yarıçapı $${rr}$ cm olan silindirin yüksekliği kaç cm dir?`,
        ans: h,
        wrong: [rr * h, h * 2, rr * rr],
        unit: 'cm',
        sol: [`$\\pi r^2 h = ${rr * rr * h}\\pi$`, `$${rr * rr} \\cdot h = ${rr * rr * h}$`, `$h = ${h}$ cm`],
      });
    },
    // surface area
    (r, lv) => {
      const rr = r.int(2, 7);
      const h = r.int(2, 10);
      if (lv === 1) {
        return piQ({
          text: `Yarıçapı $${rr}$ cm, yüksekliği $${h}$ cm olan silindirin yan yüzünün alanı kaç cm² dir?`,
          ans: 2 * rr * h,
          wrong: [rr * h, 2 * rr * rr, 4 * rr * h],
          sol: ['Yan yüz: eni $2\\pi r$, boyu $h$ olan dikdörtgen.', `$2\\pi \\cdot ${rr} \\cdot ${h} = ${2 * rr * h}\\pi$ cm²`],
        });
      }
      if (lv === 2) {
        return piQ({
          text: `Yarıçapı $${rr}$ cm, yüksekliği $${h}$ cm olan silindirin yüzey alanı kaç cm² dir?`,
          viz: { t: 'solid', kind: 'cylinder', labels: { r: `${rr} cm`, h: `${h} cm` } },
          ans: 2 * rr * rr + 2 * rr * h,
          wrong: [2 * rr * h, rr * rr + 2 * rr * h, 2 * rr * rr * h],
          sol: [`İki taban: $2 \\cdot \\pi \\cdot ${rr}^2 = ${2 * rr * rr}\\pi$`, `Yan yüz: $2\\pi \\cdot ${rr} \\cdot ${h} = ${2 * rr * h}\\pi$`, `Toplam: $${2 * rr * rr + 2 * rr * h}\\pi$ cm²`],
        });
      }
      const k = r.pick([2, 3, 4]);
      return piQ({
        text: `Bir silindirin yüksekliği yarıçapının $${k}$ katıdır ve yarıçapı $${rr}$ cm dir. Yüzey alanı kaç cm² dir?`,
        ans: 2 * rr * rr * (1 + k),
        wrong: [2 * rr * rr * k, 2 * rr * rr + 2 * rr * k, rr * rr * (1 + k)],
        sol: [`Yükseklik: $${k} \\cdot ${rr} = ${k * rr}$ cm`, `İki taban: $2\\pi \\cdot ${rr * rr} = ${2 * rr * rr}\\pi$`, `Yan yüz: $2\\pi \\cdot ${rr} \\cdot ${k * rr} = ${2 * k * rr * rr}\\pi$`, `Toplam: $${2 * rr * rr * (1 + k)}\\pi$ cm²`],
      });
    },
    // with pi = 3
    (r, lv) => {
      if (lv === 1) {
        const C = r.int(3, 9) * 2;
        const h = r.int(3, 12);
        return numQ({
          text: `Taban çevresi $${C}$ cm, yüksekliği $${h}$ cm olan silindirin yan yüzünün alanı kaç cm² dir?`,
          ans: C * h,
          wrong: [C + h, 2 * C * h, C * h / 2],
          unit: 'cm²',
          sol: ['Yan yüzün açınımı: eni taban çevresi, boyu yükseklik olan dikdörtgen.', `$${C} \\cdot ${h} = ${C * h}$ cm²`],
        });
      }
      if (lv === 2) {
        const rr = r.int(2, 6);
        const h = r.int(3, 9);
        return numQ({
          text: `Yarıçapı $${rr}$ cm ve yüksekliği $${h}$ cm olan silindirin yan yüzünün alanı kaç cm² dir? ($\\pi = 3$ al.)`,
          ans: 6 * rr * h,
          wrong: [3 * rr * h, 3 * rr * rr * h, 6 * rr * rr],
          unit: 'cm²',
          sol: ['Yan yüz alanı: $2\\pi r h$', `$2 \\cdot 3 \\cdot ${rr} \\cdot ${h} = ${6 * rr * h}$ cm²`],
        });
      }
      const rr = r.pick([5, 10]);
      const h = rr === 5 ? r.pick([8, 16, 24, 40]) : r.pick([2, 4, 6, 10, 20]);
      const v = 3 * rr * rr * h;
      return numQ({
        text: `Yarıçapı $${rr}$ cm, yüksekliği $${h}$ cm olan silindir biçimli bir kap kaç litre su alır? ($\\pi = 3$ al; $1000$ cm³ $= 1$ litre)`,
        ans: v / 1000,
        wrong: [v, v / 100, v / 10000],
        unit: 'litre',
        sol: [`Hacim: $3 \\cdot ${rr}^2 \\cdot ${h} = ${v}$ cm³`, `$${v} \\div 1000 = ${tex(v / 1000)}$ litre`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Piramit, koni ve küre
const piramit: Lesson = {
  id: 'ort-piramit-koni-kure',
  goal: 'Piramit, koni ve kürenin hacmini ve kürenin yüzey alanını formülle hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir dondurma külahı ile aynı tabanlı, aynı yükseklikteki bir bardağa aynı miktar dondurma sığar mı? Bardağın hacmini biliyorsun: $\\pi r^2 h$.\n\nKülahın hacmi bunun kaçta kaçıdır? Bu derste göreceksin.',
      viz: { t: 'solid', kind: 'cone', labels: { r: 'r', h: 'h', s: 's' } },
    },
    {
      k: 'explain',
      text: '**Piramit**: tabanı bir çokgen, yan yüzleri üçgen olan ve tek bir **tepe** noktasında birleşen cisimdir. Tepenin tabana uzaklığı **yükseklik** $h$ dir.\n\nTabanı kare olan piramide kare piramit denir.',
      viz: { t: 'solid', kind: 'pyramid', labels: { w: 'a', d: 'a', h: 'h' } },
    },
    {
      k: 'explain',
      text: 'Bir küpü bir köşesinden üç eş piramide ayırabilirsin. Her birinin tabanı küpün bir yüzü ($a^2$), yüksekliği $a$ dır. Üçü küpü doldurur: $3V = a^3$, yani $V = \\frac{1}{3} a^2 \\cdot a$.',
      viz: {
        t: 'dyn',
        param: { label: 'Boşaltılan piramit', min: 0, max: 3, step: 1, value: 0 },
        view: (v) => ({
          t: 'geo',
          pts: { A: [0, 0], B: [3, 0], T: [1.5, 3], K: [4.5, 0], L: [7.5, 0], M: [7.5, 3], N: [4.5, 3], P: [7.5, v], Q: [4.5, v] },
          polys: [{ p: 'ABT', fill: 'acc', tone: 'acc' }, 'KLMN', ...(v > 0 ? [{ p: 'KLPQ', fill: 'info' as Tone, tone: 'info' as Tone }] : [])],
          segs: [{ s: 'AB', label: 'a' }, { s: 'KL', label: 'a' }, { s: 'LM', label: 'a' }],
          hide: ['A', 'B', 'T', 'K', 'L', 'M', 'N', 'P', 'Q'],
          note: 'Önden görünüş: aynı taban, aynı yükseklik.',
        }),
        caption: (v) => (v === 0 ? 'Piramidi suyla doldur, küpe boşalt. Oynat.' : v < 3 ? `$${v}$ piramit dolusu su: küpün $\\frac{${v}}{3}$ ü doldu.` : 'Üç piramit dolusu su küpü tam doldurur: piramit küpün $\\frac{1}{3}$ üdür.'),
        play: true,
      },
      rule: 'Piramidin hacmi, aynı tabanlı ve aynı yükseklikli prizmanın üçte biridir: $V = \\frac{1}{3} \\cdot T \\cdot h$.',
    },
    {
      k: 'quiz',
      text: 'Tabanı kenarı $6$ cm olan kare, yüksekliği $5$ cm olan piramidin hacmi kaç cm³ tür?',
      viz: { t: 'solid', kind: 'pyramid', labels: { w: '6 cm', d: '6 cm', h: '5 cm' } },
      options: ['$180$', '$60$', '$30$', '$90$'],
      answer: 1,
      why: 'Taban alanı $36$ cm². $V = \\frac{1}{3} \\cdot 36 \\cdot 5 = 60$ cm³. $180$, üçte birini unutmakla bulunur (prizmanın hacmi).',
    },
    {
      k: 'explain',
      text: '**Koni**: tabanı daire, tek tepesi olan cisimdir. Yükseklik $h$, taban yarıçapı $r$, yan kenar uzunluğu $s$ (**ana doğru**). Dik üçgenden $s^2 = r^2 + h^2$.\n\nKoni de aynı tabanlı silindirin üçte biridir: $V = \\frac{1}{3}\\pi r^2 h$.',
      viz: frontArcs(
        {
          t: 'geo',
          pts: { T: [0, 4], O: [0, 0], A: [3, 0], B: [-3, 0] },
          ellipses: [{ c: 'O', rx: 3, ry: 0.75, fill: 'info', tone: 'dim', dash: true }],
          polys: [{ p: 'TOA', fill: 'acc', tone: 'acc' }],
          segs: ['TB', { s: 'TA', label: 's' }, { s: 'TO', label: 'h', dash: true }, { s: 'OA', label: 'r' }],
          rights: ['TOA'],
          hide: ['T', 'O', 'A', 'B'],
        },
        [[0, 0, 3, 0.75, 'fg']],
      ),
      rule: 'Koninin hacmi $V = \\frac{1}{3}\\pi r^2 h$ dir; ana doğru $s^2 = r^2 + h^2$.',
    },
    {
      k: 'example',
      text: 'Yarıçapı $3$ cm, yüksekliği $4$ cm olan koninin ana doğrusu ve hacmi nedir?',
      viz: { t: 'solid', kind: 'cone', labels: { r: '3 cm', h: '4 cm', s: '?' } },
      lines: ['$r$, $h$ ve $s$ bir dik üçgenin kenarlarıdır.', '$s^2 = 3^2 + 4^2 = 25$, yani $s = 5$ cm', 'Hacim: $\\frac{1}{3} \\cdot \\pi \\cdot 3^2 \\cdot 4 = \\frac{1}{3} \\cdot 36\\pi = 12\\pi$ cm³'],
    },
    {
      k: 'input',
      text: 'Yarıçapı $6$ cm, yüksekliği $5$ cm olan koninin hacmi kaç cm³ tür? ($\\pi = 3$ al.)',
      viz: { t: 'solid', kind: 'cone', labels: { r: '6 cm', h: '5 cm' } },
      answer: 180,
      unit: 'cm³',
      hints: ['Formül: $\\frac{1}{3}\\pi r^2 h$.', '$\\pi = 3$ ise $\\frac{1}{3} \\cdot 3 = 1$ olur. Geriye $r^2 h$ kalır.'],
      solution: '$V = \\frac{1}{3} \\cdot 3 \\cdot 6^2 \\cdot 5 = 36 \\cdot 5 = 180$ cm³.',
    },
    {
      k: 'explain',
      text: '**Küre**: bir merkezden eşit uzaklıktaki noktaların oluşturduğu yüzeydir; yarıçapı $r$. Arşimet, küre yüzeyinin aynı yarıçaplı **dört dairenin** alanına eşit olduğunu buldu.\n\n$$A = 4\\pi r^2$$',
      viz: frontArcs({
        t: 'geo',
        pts: { O: [0, 0], R: [1, 0], P1: [3.2, 1.1], P2: [5.4, 1.1], P3: [3.2, -1.1], P4: [5.4, -1.1] },
        circles: [{ c: 'O', r: 1, fill: 'info', tone: 'info' }, { c: 'P1', r: 1, fill: 'acc', tone: 'acc' }, { c: 'P2', r: 1, fill: 'acc', tone: 'acc' }, { c: 'P3', r: 1, fill: 'acc', tone: 'acc' }, { c: 'P4', r: 1, fill: 'acc', tone: 'acc' }],
        ellipses: [{ c: 'O', rx: 1, ry: 0.25, tone: 'dim', dash: true }],
        segs: [{ s: 'OR', label: 'r' }],
        texts: [{ at: [1.75, 0], s: '=' }, { at: [3.2, 1.1], s: 'πr²', tone: 'acc' }, { at: [5.4, 1.1], s: 'πr²', tone: 'acc' }, { at: [3.2, -1.1], s: 'πr²', tone: 'acc' }, { at: [5.4, -1.1], s: 'πr²', tone: 'acc' }],
        hide: ['O', 'R', 'P1', 'P2', 'P3', 'P4'],
        note: 'Küre yüzeyi = aynı yarıçaplı 4 daire',
      }, [[0, 0, 1, 0.25, 'dim']]),
      rule: 'Kürenin yüzey alanı $A = 4\\pi r^2$ dir.',
    },
    {
      k: 'explain',
      text: 'Küreyi saran silindirin (yarıçap $r$, yükseklik $2r$) hacmi $2\\pi r^3$. Arşimet: küre bunun $\\frac{2}{3}$\'üdür. Sürgüyü oynat.\n\n$$V = \\frac{4}{3}\\pi r^3$$',
      viz: {
        t: 'dyn',
        param: { label: 'Yarıçap', min: 1, max: 5, step: 1, value: 3, unit: ' cm' },
        view: (v) => ({
          t: 'chart',
          kind: 'bar',
          title: 'Hacim (π cm³), yükseklik 2r',
          hideValues: true,
          data: [
            { label: 'Koni', value: r3((2 * v ** 3) / 3), tone: 'info' },
            { label: 'Küre', value: r3((4 * v ** 3) / 3), tone: 'acc' },
            { label: 'Silindir', value: 2 * v ** 3, tone: 'vio' },
          ],
        }),
        caption: (v) => `$r = ${v}$: silindir $2\\pi \\cdot ${v}^3 = ${2 * v ** 3}\\pi$. Küre bunun $\\frac{2}{3}$\'ü, koni $\\frac{1}{3}$\'ü: $1 : 2 : 3$.`,
        play: true,
      },
      rule: 'Kürenin hacmi $V = \\frac{4}{3}\\pi r^3$ tür.',
    },
    {
      k: 'quiz',
      text: 'Yarıçapı $6$ cm olan kürenin hacmi kaç cm³ tür?',
      viz: { t: 'solid', kind: 'sphere', labels: { r: '6 cm' } },
      options: ['$144\\pi$', '$288\\pi$', '$864\\pi$', '$48\\pi$'],
      answer: 1,
      why: '$V = \\frac{4}{3}\\pi \\cdot 6^3 = \\frac{4}{3}\\pi \\cdot 216 = 288\\pi$. $144\\pi$ yüzey alanıdır ($4\\pi \\cdot 36$). $864\\pi$, $\\frac{1}{3}$ unutulunca çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 225 dolayı',
      who: 'Arşimet, Siraküza',
      text: 'Arşimet, "Küre ve Silindir Üzerine" kitabında kürenin hacmini ve yüzey alanını buldu. Küre, kendisini saran silindirin hacminin $\\frac{2}{3}$\'üdür.\n\nBunu en değerli buluşu saydığı, mezar taşına silindir içinde bir küre çizilmesini istediği anlatılır.',
      viz: frontArcs({
        t: 'geo',
        pts: { O: [0, 0], U: [0, 2], W: [0, -2], A: [-2, -2], B: [2, -2], C: [2, 2], D: [-2, 2] },
        circles: [{ c: 'O', r: 2, fill: 'acc', tone: 'acc' }],
        ellipses: [{ c: 'U', rx: 2, ry: 0.5, fill: 'vio', tone: 'vio' }, { c: 'W', rx: 2, ry: 0.5, tone: 'vio', dash: true }, { c: 'O', rx: 2, ry: 0.5, tone: 'dim', dash: true }],
        segs: [{ s: 'AD', tone: 'vio' }, { s: 'BC', tone: 'vio' }],
        hide: ['O', 'U', 'W', 'A', 'B', 'C', 'D'],
        note: 'Küre, saran silindirin hacminin ⅔ ü',
      }, [[0, -2, 2, 0.5, 'vio'], [0, 0, 2, 0.5, 'acc']]),
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Mısır piramitleri kare piramittir; hacimleri üçte bir kuralıyla bulunur. Külah, huni ve kum saati koniye benzer.\n\nFutbol topu ve Dünya\'ya yakın şekiller küredir; boya miktarı yüzey alanı, hava miktarı hacimle hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Piramit: $\\frac{1}{3} \\cdot T \\cdot h$. Koni: $\\frac{1}{3}\\pi r^2 h$.\n- Küre: $V = \\frac{4}{3}\\pi r^3$, $A = 4\\pi r^2$.\n\nKarıştırma: piramit ve koninin hacminde **üçte bir** vardır; prizma ve silindirde yoktur.',
    },
  ],
  gens: [
    // pyramid
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([3, 6, 9, 12]);
        const h = r.int(2, 9);
        return numQ({
          text: `Tabanı kenarı $${a}$ cm olan kare, yüksekliği $${h}$ cm olan piramidin hacmi kaç cm³ tür?`,
          viz: { t: 'solid', kind: 'pyramid', labels: { w: `${a} cm`, d: `${a} cm`, h: `${h} cm` } },
          ans: (a * a * h) / 3,
          wrong: [a * a * h, (a * h) / 3, (a * a * h) / 2],
          unit: 'cm³',
          sol: [`Taban alanı: $${a} \\cdot ${a} = ${a * a}$ cm²`, `$V = \\frac{1}{3} \\cdot ${a * a} \\cdot ${h} = ${(a * a * h) / 3}$ cm³`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 9);
        const b = r.pick([3, 6, 9]);
        const h = r.int(2, 8);
        return numQ({
          text: `Tabanı $${a}$ cm ve $${b}$ cm kenarlı dikdörtgen, yüksekliği $${h}$ cm olan piramidin hacmi kaç cm³ tür?`,
          ans: (a * b * h) / 3,
          wrong: [a * b * h, (a + b) * h / 3, (a * b * h) / 6],
          unit: 'cm³',
          sol: [`Taban alanı: $${a} \\cdot ${b} = ${a * b}$ cm²`, `$V = \\frac{1}{3} \\cdot ${a * b} \\cdot ${h} = ${(a * b * h) / 3}$ cm³`],
        });
      }
      const a = r.pick([3, 6, 9]);
      const h = r.int(2, 9);
      const V = (a * a * h) / 3;
      return numQ({
        text: `Tabanı kenarı $${a}$ cm olan kare, hacmi $${V}$ cm³ olan piramidin yüksekliği kaç cm dir?`,
        ans: h,
        wrong: [h * 3, a, V],
        unit: 'cm',
        sol: [`Taban alanı: $${a * a}$ cm²`, `$\\frac{1}{3} \\cdot ${a * a} \\cdot h = ${V}$`, `$h = ${V} \\cdot 3 \\div ${a * a} = ${h}$ cm`],
      });
    },
    // cone
    (r, lv) => {
      if (lv === 1) {
        const rr = r.pick([3, 6, 9]);
        const h = r.int(2, 8);
        return piQ({
          text: `Yarıçapı $${rr}$ cm, yüksekliği $${h}$ cm olan koninin hacmi kaç cm³ tür?`,
          viz: { t: 'solid', kind: 'cone', labels: { r: `${rr} cm`, h: `${h} cm` } },
          ans: (rr * rr * h) / 3,
          wrong: [rr * rr * h, (rr * h) / 3, (2 * rr * rr * h) / 3],
          sol: ['$V = \\frac{1}{3}\\pi r^2 h$', `$V = \\frac{1}{3} \\cdot \\pi \\cdot ${rr * rr} \\cdot ${h} = ${(rr * rr * h) / 3}\\pi$ cm³`],
        });
      }
      if (lv === 2) {
        const [rr, h, s] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [12, 5, 13], [6, 8, 10], [8, 6, 10]]);
        return piQ({
          text: `Yarıçapı $${rr}$ cm, ana doğrusu $${s}$ cm olan koninin hacmi kaç cm³ tür?`,
          viz: { t: 'solid', kind: 'cone', labels: { r: `${rr} cm`, h: '?', s: `${s} cm` } },
          ans: (rr * rr * h) / 3,
          wrong: [(rr * rr * s) / 3, rr * rr * h, (rr * h * s) / 3],
          sol: [`$h^2 = ${s}^2 - ${rr}^2 = ${s * s - rr * rr}$, $h = ${h}$ cm`, `$V = \\frac{1}{3}\\pi \\cdot ${rr * rr} \\cdot ${h} = ${(rr * rr * h) / 3}\\pi$ cm³`],
        });
      }
      const rr = r.int(2, 7);
      const h = r.pick([3, 6, 9]);
      return piQ({
        text: `Bir silindirin hacmi $${rr * rr * h}\\pi$ cm³ tür. Aynı taban ve aynı yükseklikli koninin hacmi kaç cm³ tür?`,
        ans: (rr * rr * h) / 3,
        wrong: [rr * rr * h * 3, (rr * rr * h) / 2, rr * rr * h],
        sol: ['Koninin hacmi, aynı tabanlı ve aynı yükseklikli silindirin üçte biridir.', `$${rr * rr * h}\\pi \\div 3 = ${(rr * rr * h) / 3}\\pi$ cm³`],
      });
    },
    // sphere
    (r, lv) => {
      if (lv === 1) {
        const rr = r.pick([3, 6, 9]);
        return piQ({
          text: `Yarıçapı $${rr}$ cm olan kürenin hacmi kaç cm³ tür?`,
          viz: { t: 'solid', kind: 'sphere', labels: { r: `${rr} cm` } },
          ans: (4 * rr * rr * rr) / 3,
          wrong: [4 * rr * rr, 4 * rr * rr * rr, (2 * rr * rr * rr) / 3],
          sol: ['$V = \\frac{4}{3}\\pi r^3$', `$V = \\frac{4}{3} \\cdot \\pi \\cdot ${rr * rr * rr} = ${(4 * rr * rr * rr) / 3}\\pi$ cm³`],
        });
      }
      if (lv === 2) {
        const rr = r.int(2, 9);
        return piQ({
          text: `Çapı $${2 * rr}$ cm olan kürenin yüzey alanı kaç cm² dir?`,
          ans: 4 * rr * rr,
          wrong: [16 * rr * rr, 2 * rr * rr, (4 * rr * rr * rr) / 3],
          sol: [`Yarıçap: $${rr}$ cm`, `$A = 4\\pi r^2 = 4\\pi \\cdot ${rr * rr} = ${4 * rr * rr}\\pi$ cm²`],
        });
      }
      const rr = r.pick([3, 6, 9]);
      return piQ({
        text: `Yüzey alanı $${4 * rr * rr}\\pi$ cm² olan kürenin hacmi kaç cm³ tür?`,
        ans: (4 * rr * rr * rr) / 3,
        wrong: [4 * rr * rr, rr * rr * rr, 4 * rr * rr * rr],
        sol: [`$4\\pi r^2 = ${4 * rr * rr}\\pi$ olduğundan $r^2 = ${rr * rr}$, $r = ${rr}$ cm`, `$V = \\frac{4}{3}\\pi \\cdot ${rr}^3 = \\frac{4}{3}\\pi \\cdot ${rr * rr * rr} = ${(4 * rr * rr * rr) / 3}\\pi$ cm³`],
      });
    },
  ],
};

export default [prizma, silindir, piramit] satisfies Lesson[];
