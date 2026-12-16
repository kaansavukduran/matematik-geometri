// İleri · Soyut cebir
import type { Lesson, SegSpec, Visual } from '../types';

type V = Exclude<Visual, { t: 'dyn' }>;
import { mcq, numQ } from '../../core/q';
import { fact, gcd, isPrime, tr } from '../../core/num';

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
/** a number in a formula, in brackets when negative */
const P = (x: number) => (x < 0 ? `(${x})` : `${x}`);
/** a^k mod n by repeated squaring */
const modpow = (a: number, k: number, n: number): number => {
  let out = 1;
  let b = mod(a, n);
  let e = k;
  while (e > 0) {
    if (e & 1) out = (out * b) % n;
    b = (b * b) % n;
    e >>= 1;
  }
  return out;
};
/** the multiplicative inverse of a mod n (a and n coprime) */
const inv = (a: number, n: number): number => {
  for (let x = 1; x < n; x++) if (mod(a * x, n) === 1) return x;
  return 0;
};
const phi = (n: number): number => {
  let c = 0;
  for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) c++;
  return c;
};
const divs = (n: number): number[] => {
  const out: number[] = [];
  for (let d = 1; d <= n; d++) if (n % d === 0) out.push(d);
  return out;
};
/** an operation table drawn as a picture (it shrinks with the board): head = top row, rows[i][0] = row name;
 *  tone(i, j) colours body cell j of row i */
const opTable = (head: string[], rows: string[][], tone: (i: number, j: number) => 'acc' | 'ok' | 'err' | 'info' | undefined = () => undefined): V => {
  const N = head.length;
  const R = rows.length + 1;
  const pts: Record<string, [number, number]> = {};
  const segs: { s: string; tone: 'dim' | 'fg' }[] = [];
  const polys: { p: string; fill: 'acc' | 'ok' | 'err' | 'info' | 'dim' }[] = [];
  const texts: { at: [number, number]; s: string; tone?: 'fg' | 'dim' }[] = [];
  for (let c = 0; c <= N; c++) {
    pts[`V${c}`] = [c - 0.5, 0.5];
    pts[`v${c}`] = [c - 0.5, 0.5 - R];
    segs.push({ s: `V${c}v${c}`, tone: c === 1 ? 'fg' : 'dim' });
  }
  for (let r = 0; r <= R; r++) {
    pts[`H${r}`] = [-0.5, 0.5 - r];
    pts[`h${r}`] = [N - 0.5, 0.5 - r];
    segs.push({ s: `H${r}h${r}`, tone: r === 1 ? 'fg' : 'dim' });
  }
  const cell = (c: number, r: number, fill: 'acc' | 'ok' | 'err' | 'info' | 'dim') => {
    const m = polys.length;
    pts[`K${m}`] = [c - 0.5, 0.5 - r];
    pts[`L${m}`] = [c + 0.5, 0.5 - r];
    pts[`M${m}`] = [c + 0.5, -0.5 - r];
    pts[`N${m}`] = [c - 0.5, -0.5 - r];
    polys.push({ p: `K${m}L${m}M${m}N${m}`, fill });
  };
  head.forEach((h, c) => texts.push({ at: [c, 0], s: h, tone: 'dim' }));
  rows.forEach((row, i) =>
    row.forEach((x, c) => {
      const t = c ? tone(i, c - 1) : undefined;
      if (t) cell(c, i + 1, t);
      texts.push({ at: [c, -(i + 1)], s: x, tone: c ? 'fg' : 'dim' });
    }),
  );
  return { t: 'geo', pts, segs, polys, texts, hide: Object.keys(pts) };
};
const range = (n: number) => Array.from({ length: n }, (_, k) => k);
/** the addition table of Z_n */
const addTable = (n: number): V => opTable(['+', ...range(n).map(String)], range(n).map((i) => [String(i), ...range(n).map((j) => String((i + j) % n))]));
/** the multiplication table of Z_n: the 1s green, the zero divisors red */
const mulTableC = (n: number, ones = true, zeros = true): V =>
  opTable(
    ['·', ...range(n).map(String)],
    range(n).map((i) => [String(i), ...range(n).map((j) => String((i * j) % n))]),
    (i, j) => ((i * j) % n === 1 && ones ? 'ok' : (i * j) % n === 0 && i && j && zeros ? 'err' : undefined),
  );
/** a regular n-gon: vertices P1..Pn, centre O, axes of symmetry dashed */
const ngon = (n: number): V => {
  const pts: Record<string, [number, number]> = { O: [0, 0] };
  for (let k = 0; k < n; k++) {
    const a = Math.PI / 2 + (2 * Math.PI * k) / n;
    pts[`P${k + 1}`] = [Math.round(3 * Math.cos(a) * 1000) / 1000, Math.round(3 * Math.sin(a) * 1000) / 1000];
    const b = a + Math.PI / n;
    const m = 3 * Math.cos(Math.PI / n);
    pts[`M${k + 1}`] = [Math.round(m * Math.cos(b) * 1000) / 1000, Math.round(m * Math.sin(b) * 1000) / 1000];
  }
  const lines: { l: string; dash: boolean; tone: 'dim' }[] = [];
  if (n % 2) for (let k = 1; k <= n; k++) lines.push({ l: `OP${k}`, dash: true, tone: 'dim' });
  else
    for (let k = 1; k <= n / 2; k++) {
      lines.push({ l: `OP${k}`, dash: true, tone: 'dim' });
      lines.push({ l: `OM${k}`, dash: true, tone: 'dim' });
    }
  return {
    t: 'geo',
    pts,
    polys: [{ p: Array.from({ length: n }, (_, k) => `P${k + 1}`).join(''), fill: 'info' }],
    lines,
    hide: Object.keys(pts),
  };
};
/** the equilateral triangle with positions 1, 2, 3 (counter-clockwise) and its three axes */
const TRI: V = {
  t: 'geo',
  pts: { A: [0, 2], B: [-1.732, -1], C: [1.732, -1], D: [0, -1], E: [0.866, 0.5], F: [-0.866, 0.5] },
  polys: [{ p: 'ABC', fill: 'info' }],
  segs: [
    { s: 'AD', dash: true, tone: 'dim' },
    { s: 'BE', dash: true, tone: 'dim' },
    { s: 'CF', dash: true, tone: 'dim' },
  ],
  texts: [
    { at: [0, 2.45], s: '1' },
    { at: [-2.1, -1.25], s: '2' },
    { at: [2.1, -1.25], s: '3' },
  ],
  hide: ['A', 'B', 'C', 'D', 'E', 'F'],
};
type Tn = 'fg' | 'dim' | 'acc' | 'ok' | 'info' | 'warn' | 'err' | 'vio';
const rd = (x: number) => Math.round(x * 1000) / 1000;
/** arrows between named points, shortened at both ends so that the heads stay visible */
const arrowsOf = (pts: Record<string, [number, number]>, list: { a: string; b: string; tone?: Tn }[], cut = 0.28) => {
  const segs: { s: string; arrow: true; tone: Tn }[] = [];
  const hide: string[] = [];
  list.forEach(({ a, b, tone }, i) => {
    const [x1, y1] = pts[a];
    const [x2, y2] = pts[b];
    const l = Math.hypot(x2 - x1, y2 - y1) || 1;
    const c = Math.min(cut, l / 4);
    pts[`U${i}`] = [rd(x1 + ((x2 - x1) * c) / l), rd(y1 + ((y2 - y1) * c) / l)];
    pts[`W${i}`] = [rd(x2 - ((x2 - x1) * c) / l), rd(y2 - ((y2 - y1) * c) / l)];
    segs.push({ s: `U${i}W${i}`, arrow: true, tone: tone ?? 'acc' });
    hide.push(`U${i}`, `W${i}`);
  });
  return { segs, hide };
};
/** n numbers on a circle, clockwise from the top like a clock face */
const ring = (
  n: number,
  o: { tone?: Record<number, Tn>; arrows?: { from: number; to: number; tone?: Tn }[]; polys?: { els: number[]; tone: Tn; fill?: boolean }[]; labels?: string[]; centre?: string; dimRest?: boolean } = {},
): V => {
  const pts: Record<string, [number, number]> = { O: [0, 0] };
  const texts: { at: [number, number]; s: string; tone?: Tn }[] = [];
  const ptTone: Record<string, Tn> = {};
  for (let k = 0; k < n; k++) {
    const t = Math.PI / 2 - (2 * Math.PI * k) / n;
    pts[`Q${k}`] = [rd(3 * Math.cos(t)), rd(3 * Math.sin(t))];
    const tn = o.tone?.[k];
    if (tn) ptTone[`Q${k}`] = tn;
    texts.push({ at: [rd(3.65 * Math.cos(t)), rd(3.65 * Math.sin(t))], s: o.labels?.[k] ?? String(k), tone: tn ?? (o.dimRest ? 'dim' : 'fg') });
  }
  if (o.centre) texts.push({ at: [0, 0], s: o.centre, tone: 'warn' });
  const ar = arrowsOf(pts, (o.arrows ?? []).map((x) => ({ a: `Q${x.from}`, b: `Q${x.to}`, tone: x.tone })));
  const polys = (o.polys ?? []).filter((p) => p.els.length >= 3).map((p) => (p.fill ? { p: p.els.map((k) => `Q${k}`).join(''), fill: p.tone } : { p: p.els.map((k) => `Q${k}`).join(''), tone: p.tone }));
  const twos = (o.polys ?? []).filter((p) => p.els.length === 2).map((p) => ({ s: `Q${p.els[0]}Q${p.els[1]}`, tone: p.tone }));
  return {
    t: 'geo',
    pts,
    circles: [{ c: 'O', r: 3, tone: 'dim', dash: true }],
    polys,
    segs: [...twos, ...ar.segs],
    texts,
    ptTone,
    noName: Object.keys(pts).filter((k) => k.startsWith('Q')),
    hide: ['O', ...ar.hide],
  };
};
/** an arrow diagram: x in the left column goes to f(x) in the right column */
const mapView = (xs: number[], ys: number[], f: (x: number) => number, o: { left: string; right: string; tone?: (x: number) => Tn }): V => {
  const pts: Record<string, [number, number]> = {};
  const texts: { at: [number, number]; s: string; tone?: Tn }[] = [
    { at: [0, xs.length + 0.2], s: o.left, tone: 'ok' },
    { at: [4, xs.length + 0.2], s: o.right, tone: 'acc' },
  ];
  xs.forEach((x, i) => {
    pts[`X${i}`] = [0, xs.length - 1 - i];
    texts.push({ at: [-0.6, xs.length - 1 - i], s: String(x) });
  });
  ys.forEach((y, i) => {
    pts[`Y${i}`] = [4, ys.length - 1 - i];
    texts.push({ at: [4.6, ys.length - 1 - i], s: String(y) });
  });
  const ar = arrowsOf(
    pts,
    xs.map((x, i) => ({ a: `X${i}`, b: `Y${ys.indexOf(f(x))}`, tone: o.tone?.(x) ?? 'acc' })),
    0.15,
  );
  return { t: 'geo', pts, segs: ar.segs, texts, noName: Object.keys(pts).filter((k) => !k.startsWith('U') && !k.startsWith('W')), hide: ar.hide };
};
/** the positions 1, 2, 3 of the equilateral triangle (counter-clockwise from the top) */
const TPOS: [number, number][] = [
  [0, 2],
  [-1.732, -1],
  [1.732, -1],
];

// ---------------------------------------------------------------- Grup nedir?
type Struct = { name: string; fails: number; why: string };
const AXIOMS = ['Kapalılık', 'Birleşme', 'Etkisiz eleman', 'Ters eleman', 'Hepsi sağlanır; bu bir gruptur'];
const STRUCTS_EASY: Struct[] = [
  { name: '$(\\mathbb{Z}, +)$: tam sayılar, toplama', fails: 4, why: 'Etkisiz $0$, $a$\'nın tersi $-a$; toplama kapalı ve birleşmeli.' },
  { name: '$(\\mathbb{N}, +)$: $\\{0, 1, 2, \\dots\\}$, toplama', fails: 3, why: 'Etkisiz $0$ var ama $3 + x = 0$ eşitliğini sağlayan bir doğal sayı yok.' },
  { name: '$(\\mathbb{Z}, \\cdot)$: tam sayılar, çarpma', fails: 3, why: 'Etkisiz $1$ var ama $2 \\cdot x = 1$ ise $x = \\frac{1}{2}$, tam sayı değil.' },
  { name: '$(\\{-1, 0, 1\\}, +)$', fails: 0, why: '$1 + 1 = 2$ kümede yok. Etkisiz $0$, tersler ($1$ ile $-1$) ve birleşme var.' },
  { name: '$(\\mathbb{R}, +)$: gerçel sayılar, toplama', fails: 4, why: 'Etkisiz $0$, her $a$\'nın tersi $-a$; toplama birleşmeli.' },
  { name: '$(\\{1, -1\\}, \\cdot)$', fails: 4, why: 'Tablo: $1 \\cdot 1 = 1$, $1 \\cdot (-1) = -1$, $(-1)(-1) = 1$. Etkisiz $1$; her eleman kendi tersi.' },
];
const STRUCTS_HARD: Struct[] = [
  { name: '$(\\mathbb{Q}, \\cdot)$: bütün kesirler, çarpma', fails: 3, why: '$0 \\cdot x = 1$ olacak bir $x$ yok. $0$ çıkarılırsa grup olur.' },
  { name: 'Tek tam sayılar, çarpma', fails: 3, why: 'Tek $\\cdot$ tek = tek (kapalı), etkisiz $1$. Ama $3 \\cdot x = 1$ ise $x = \\frac{1}{3}$, tam sayı değil.' },
  { name: '$\\{0, 1, \\dots, 5\\}$, mod $6$ çarpma', fails: 3, why: 'Etkisiz $1$. Ama $2 \\cdot x$ mod $6$ hep çift çıkar, hiç $1$ olmaz: $2$\'nin tersi yok.' },
  { name: 'Bütün $2 \\times 2$ matrisler, çarpma', fails: 3, why: 'Etkisiz birim matris. Determinantı $0$ olan matrisin tersi yok.' },
  { name: '$(\\{-2, -1, 0, 1, 2\\}, +)$', fails: 0, why: '$2 + 1 = 3$ kümede yok. Etkisiz $0$ ve tersler kümede.' },
  { name: '$\\{1, 2, 3, 4\\}$, mod $5$ çarpma', fails: 4, why: 'Kapalı, etkisiz $1$, tersler: $2 \\cdot 3 = 6 \\equiv 1$, $4 \\cdot 4 = 16 \\equiv 1$.' },
  { name: 'Determinantı $0$ olmayan $2 \\times 2$ matrisler, çarpma', fails: 4, why: '$\\det(AB) = \\det A \\cdot \\det B \\neq 0$: kapalı. Birim matris etkisiz; her birinin tersi var.' },
  { name: 'Çift tam sayılar, toplama', fails: 4, why: 'Çift + çift = çift. Etkisiz $0$ çift; $a$ çiftse $-a$ da çift.' },
];
const GROUPS = [
  '$(\\mathbb{Z}, +)$: tam sayılar, toplama',
  '$(\\mathbb{Q} \\setminus \\{0\\}, \\cdot)$: sıfırdan farklı kesirler, çarpma',
  '$(\\mathbb{R}, +)$: gerçel sayılar, toplama',
  '$(\\{1, -1\\}, \\cdot)$',
  'Çift tam sayılar, toplama',
  '$\\{0, 1, 2, 3\\}$, mod $4$ toplama',
];
const NON_GROUPS = [
  '$(\\mathbb{N}, +)$: doğal sayılar, toplama',
  '$(\\mathbb{Z}, \\cdot)$: tam sayılar, çarpma',
  '$(\\mathbb{Z}, -)$: tam sayılar, çıkarma',
  'Tek tam sayılar, toplama',
  '$(\\mathbb{Q}, \\cdot)$: bütün kesirler, çarpma',
  '$(\\{-1, 0, 1\\}, +)$',
];

const grup: Lesson = {
  id: 'ileri-grup',
  goal: 'Grup aksiyomlarını sayabilir, bir küme ile işlemin grup olup olmadığını denetleyebilir ve mod $n$ toplamada hesap yapabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Saat şimdi $9$. Beş saat sonra kaç olur? $14$ değil, $2$.\n\nSaat yalnız $12$ sayıyla yaşar ve kendi toplamasını yapar. Bu toplama, sıradan toplamanın hangi özelliklerini korur? Bu soru bizi **grup** kavramına götürür.',
      viz: { t: 'clock', h: 2, m: 0 },
    },
    {
      k: 'explain',
      text: '$12$ yerine $0$ yazalım. Kümemiz $\\mathbb{Z}_{12} = \\{0, 1, \\dots, 11\\}$ ("Z on iki" diye okunur).\n\n**Mod 12 toplama**: iki sayıyı topla, sonucun $12$\'ye bölümünden kalanı al. $9 + 5 = 14$, kalan $2$. Kısaca $9 + 5 \\equiv 2 \\pmod{12}$.',
      rule: 'Mod $n$ toplama: $a + b$\'nin $n$\'ye bölümünden kalan alınır. Sonuç hep $\\{0, 1, \\dots, n - 1\\}$ içindedir.',
      viz: {
        t: 'dyn',
        param: { label: 'Eklenen $b$', min: 0, max: 12, value: 5 },
        view: (b) => ring(12, { tone: { 9: 'ok', [(9 + b) % 12]: 'acc' }, arrows: Array.from({ length: b }, (_, i) => ({ from: (9 + i) % 12, to: (10 + i) % 12 })) }),
        caption: (b) => (9 + b < 12 ? `$9 + ${b} = ${9 + b}$: $12$\'yi geçmedik.` : `$9 + ${b} = ${9 + b}$, kalan $${(9 + b) % 12}$: ${9 + b === 21 ? 'tam bir tur atıp başa döndük' : '$12$\'den sonra $0$\'dan devam ettik'}.`),
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Küçük bir $n$ seç ve **işlem tablosuna** bak. Satırla sütunun kesiştiği yer, ikisinin toplamıdır.\n\nHer satırda ve her sütunda her eleman **tam bir kez** görünüyor. Bunun bir rastlantı olmadığını birazdan ispatlayacağız.',
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 2, max: 7, value: 4 },
        view: (n) => addTable(n),
        caption: (n) => `$\\mathbb{Z}_{${n}}$ toplama tablosu: $0$ satırı başlık satırının aynısı. $0$ etkisiz elemandır.`,
      },
    },
    {
      k: 'quiz',
      text: '$\\mathbb{Z}_{12}$\'de $8 + 7$ kaçtır?',
      viz: ring(12, { tone: { 8: 'ok' }, centre: '8 + 7 = ?' }),
      options: ['$15$', '$1$', '$3$', '$4$', '$5$'],
      answer: 2,
      why: '$8 + 7 = 15$, $15 = 12 + 3$, kalan $3$. $15$ kümede yok; $1$ ve $5$ ise kalanı yanlış almaktan gelir.',
    },
    {
      k: 'explain',
      text: 'Bir küme $G$ ve bir işlem $*$ şu dört koşulu sağlıyorsa $(G, *)$ bir **grup**tur:\n\n- **Kapalılık**: $a * b$ yine $G$\'de.\n- **Birleşme**: $(a * b) * c = a * (b * c)$.\n- **Etkisiz eleman** $e$: $a * e = e * a = a$.\n- **Ters eleman**: her $a$ için $a * a\' = a\' * a = e$ olan bir $a\'$ var.',
      rule: 'Grup: kapalılık, birleşme, etkisiz eleman ve ters eleman özelliklerini sağlayan küme ile işlem.',
      viz: {
        t: 'table',
        head: ['Aksiyom', '$\\mathbb{Z}_{12}$\'de örnek'],
        rows: [
          ['Kapalılık', '$9 + 5 \\equiv 2$, kümede'],
          ['Birleşme', '$(9 + 5) + 1 = 9 + (5 + 1) \\equiv 3$'],
          ['Etkisiz', '$7 + 0 = 7$'],
          ['Ters', '$5 + 7 \\equiv 0$'],
        ],
      },
    },
    {
      k: 'example',
      text: 'İspat: Bir grupta $a * x = b$ denkleminin **tek** çözümü vardır. Bu yüzden tablo satırlarında tekrar yoktur.',
      viz: {
        t: 'dyn',
        param: { label: '$a$', min: 0, max: 4, value: 2 },
        view: (a) => mapView([0, 1, 2, 3, 4], [0, 1, 2, 3, 4], (x) => (a + x) % 5, { left: 'x', right: `${a} + x` }),
        caption: (a) => `$\\mathbb{Z}_5$\'te $${a}$ satırı: $x \\mapsto ${a} + x$. Sağdaki her sayıya tam bir ok gelir.`,
      },
      lines: [
        '$a$\'nın tersi $a\'$. İki yanı soldan $a\'$ ile işle: $a\' * (a * x) = a\' * b$',
        'Birleşme: $(a\' * a) * x = a\' * b$',
        'Ters eleman: $e * x = a\' * b$',
        'Etkisiz eleman: $x = a\' * b$, başka çözüm yok.',
        'Var da: $a * (a\' * b) = e * b = b$.',
        'Satır $a$\'da $b$ bir kez görünür; dört aksiyom da kullanıldı.',
      ],
    },
    {
      k: 'input',
      text: '$\\mathbb{Z}_{12}$\'de $5$\'in tersi kaçtır? (Hangi sayıyı eklersen $0$ elde edersin?)',
      viz: ring(12, { tone: { 5: 'ok', 0: 'warn' }, centre: '5 + ? = 0' }),
      answer: 7,
      hints: ['$5 + x$ toplamı $12$\'nin katı olmalı.', '$x$, $0$ ile $11$ arasında olsun.'],
      solution: '$5 + 7 = 12 \\equiv 0$. Yani $5$\'in tersi $7$\'dir. Genel olarak $a$\'nın tersi $12 - a$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Grup bir küme değil, **küme ile işlemin ikilisidir**.\n\n$(\\mathbb{Z}, +)$ bir gruptur: $3$\'ün tersi $-3$. Ama $(\\mathbb{Z}, \\cdot)$ grup değildir: $2 \\cdot x = 1$ ise $x = \\frac{1}{2}$, tam sayı değil. $(\\mathbb{N}, +)$ de grup değildir: $3$\'ün tersi $-3$, doğal sayı değil.',
      rule: '$(\\mathbb{Z}, +)$ gruptur; $(\\mathbb{N}, +)$ ve $(\\mathbb{Z}, \\cdot)$ grup değildir: ters eleman eksik.',
      viz: {
        t: 'table',
        head: ['İkili', 'Etkisiz', 'Örnek ters', 'Grup?'],
        rows: [
          ['$(\\mathbb{Z}, +)$', '$0$', '$3 \\to -3$', { s: 'Evet', tone: 'ok' }],
          ['$(\\mathbb{N}, +)$', '$0$', '$3 \\to -3 \\notin \\mathbb{N}$', { s: 'Hayır', tone: 'err' }],
          ['$(\\mathbb{Z}, \\cdot)$', '$1$', '$2 \\to \\frac{1}{2} \\notin \\mathbb{Z}$', { s: 'Hayır', tone: 'err' }],
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi bir gruptur?',
      options: ['$(\\mathbb{Z}, \\cdot)$', '$(\\mathbb{N}, +)$', 'Tek tam sayılar, toplama', '$(\\mathbb{Z}, -)$', '$(\\mathbb{Q} \\setminus \\{0\\}, \\cdot)$'],
      answer: 4,
      why: 'Sıfırdan farklı kesirlerin çarpımı sıfırdan farklı kesirdir; etkisiz $1$, $\\frac{p}{q}$\'nun tersi $\\frac{q}{p}$. Çıkarma birleşmeli değil: $(5 - 3) - 1 = 1$ ama $5 - (3 - 1) = 3$. Tek + tek = çift: kapalı değil.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1824 – 1832',
      who: 'Niels Henrik Abel ve Évariste Galois',
      text: '"Grup" sözünü ilk kez Galois, bir denklemin köklerini yer değiştiren dönüşümler için kullandı. Amacı denklemlerin neden kökle çözülebildiğini anlamaktı.\n\nDört aksiyomlu bugünkü tanım ise 19. yüzyılın sonunda netleşti. Değişmeli gruplara Abel\'in onuruna **Abel grubu** denir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Rubik küpünün bütün hamleleri bir gruptur; çözüm algoritmaları bu grubun yapısını kullanır.\n- Telefonundaki şifreli mesajlaşma, bir eliptik eğrinin noktalarından oluşan bir grupta hesap yapar.\n- Kimyacılar kristalleri simetri gruplarıyla sınıflandırır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Grup: küme + işlem; kapalılık, birleşme, etkisiz, ters.\n- $\\mathbb{Z}_n$ mod $n$ toplamayla gruptur; $a$\'nın tersi $n - a$.\n- Grupta $a * x = b$ denkleminin tek çözümü var: $x = a\' * b$.\n\nKarıştırma: **etkisiz eleman** her şeyi olduğu gibi bırakır; **ters eleman** bir elemanı etkisize götürür.',
    },
  ],
  gens: [
    // computing in Z_n
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(4, 11);
        const b = r.int(12 - a + 1, 11);
        const ans = (a + b) % 12;
        return numQ({
          text: `$\\mathbb{Z}_{12}$\'de $${a} + ${b}$ kaçtır?`,
          ans,
          wrong: [a + b, ans + 1, a + b - 10, Math.abs(a - b)],
          sol: [`$${a} + ${b} = ${a + b}$`, `$${a + b} = 12 + ${ans}$, kalan $${ans}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(5, 11);
        const a = r.int(2, n - 1);
        const b = r.int(2, n - 1);
        const c = r.int(2, n - 1);
        const ans = (a + b + c) % n;
        return numQ({
          text: `$\\mathbb{Z}_{${n}}$${ek(n, 'de')} $${a} + ${b} + ${c}$ kaçtır?`,
          ans,
          wrong: [a + b + c, ((a + b) % n) + c, (ans + 1) % n, n - ans],
          sol: [`$${a} + ${b} + ${c} = ${a + b + c}$`, `$${a + b + c}$ sayısının $${n}$${ek(n, 'e')} bölümünden kalan: $${ans}$`],
        });
      }
      const n = r.int(7, 20);
      const a = r.int(2, n - 1);
      const k = r.int(15, 60);
      const ans = (k * a) % n;
      return numQ({
        text: `$\\mathbb{Z}_{${n}}$${ek(n, 'de')} $${a}$ sayısı kendisiyle toplanıyor: $${a} + ${a} + \\dots + ${a}$ ($${k}$ tane). Sonuç kaçtır?`,
        ans,
        wrong: [k % n, (k + a) % n, (ans + 1) % n, n - ans],
        sol: [`$${k}$ tane $${a}$${ek(a, 'in')} toplamı $${k} \\cdot ${a} = ${k * a}$`, `$${k * a}$ sayısının $${n}$${ek(n, 'e')} bölümünden kalan: $${ans}$`],
      });
    },
    // inverses and equations
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(1, 11);
        const ans = 12 - a;
        return numQ({
          text: `$\\mathbb{Z}_{12}$\'de (mod $12$ toplama) $${a}$${ek(a, 'in')} tersi kaçtır?`,
          ans,
          wrong: [a, 12, ans + 1, ans - 1],
          sol: [`$${a} + x \\equiv 0$ olmalı.`, `$${a} + ${ans} = 12 \\equiv 0$, ters: $${ans}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(7, 25);
        const a = r.int(2, n - 1);
        let b = r.int(0, n - 1);
        if (b >= a) b = r.int(0, a - 1);
        const ans = mod(b - a, n);
        return numQ({
          text: `$\\mathbb{Z}_{${n}}$${ek(n, 'de')} $${a} + x = ${b}$ denklemini çöz. $x$ kaçtır?`,
          ans,
          wrong: [a - b, (a + b) % n, mod(b + a + 1, n), b],
          sol: [`İki yana $${a}$${ek(a, 'in')} tersi olan $${n - a}$${ek(n - a, 'i')} ekle.`, b + n - a >= n ? `$x = ${b} + ${n - a} = ${b + n - a} \\equiv ${ans}$` : `$x = ${b} + ${n - a} = ${ans}$`, `Denetim: $${a} + ${ans} = ${a + ans} \\equiv ${b}$`],
        });
      }
      const p = r.pick([7, 11, 13, 17, 19, 23]);
      const a = r.int(2, p - 2);
      const ans = inv(a, p);
      return numQ({
        text: `$\\{1, 2, \\dots, ${p - 1}\\}$ kümesi mod $${p}$ çarpmaya göre bir gruptur; etkisiz eleman $1$. Bu grupta $${a}$${ek(a, 'in')} tersi kaçtır?`,
        ans,
        wrong: [p - a, a, ans + 1, mod(-ans, p)],
        sol: [`$${a} \\cdot x \\equiv 1 \\pmod{${p}}$ olmalı.`, `$${a} \\cdot ${ans} = ${a * ans} = ${(a * ans - 1) / p} \\cdot ${p} + 1$`, `Ters: $${ans}$`],
      });
    },
    // which axiom fails
    (r, lv) => {
      if (lv === 1) {
        const right = r.pick(GROUPS);
        return mcq({
          text: 'Hangisi bir gruptur?',
          right,
          wrong: r.shuffle(NON_GROUPS).slice(0, 4),
          sol: [`${right}: kapalı, birleşmeli, etkisiz eleman ve her elemanın tersi var.`, 'Ötekilerin her birinde bir aksiyom bozulur: ters eleman, kapalılık veya birleşme.'],
        });
      }
      const s = r.pick(lv === 2 ? STRUCTS_EASY : STRUCTS_HARD);
      return mcq({
        text: `${s.name} için grup aksiyomlarından hangisi **sağlanmaz**?`,
        right: AXIOMS[s.fails],
        wrong: AXIOMS.filter((_, i) => i !== s.fails),
        sol: [s.why],
      });
    },
  ],
};

// ---------------------------------------------------------------- Simetri grupları
const ROT = ['$e$ (etkisiz, $0^\\circ$ dönme)', '$d$ ($120^\\circ$ dönme)', '$d^2$ ($240^\\circ$ dönme)'];
const REF = ['$y_1$ (1. eksene göre yansıma)', '$y_2$ (2. eksene göre yansıma)', '$y_3$ (3. eksene göre yansıma)'];
const D3 = [...ROT, ...REF];
const D3_SHORT = ['e', 'd', 'd^2', 'y_1', 'y_2', 'y_3'];
const D3_UNI = ['e', 'd', 'd²', 'y₁', 'y₂', 'y₃'];
/** element i of D3 as a map on positions 0, 1, 2 */
const d3map = (i: number): number[] => [0, 1, 2].map((p) => (i < 3 ? mod(p + i, 3) : mod(2 * (i - 3) - p, 3)));
const d3find = (m: number[]): number => [0, 1, 2, 3, 4, 5].find((i) => d3map(i).every((v, p) => v === m[p])) ?? 0;
/** first f, then g */
const d3then = (f: number, g: number): number => d3find(d3map(f).map((p) => d3map(g)[p]));
/** the corner letters arr[0], arr[1], arr[2] sit at positions 1, 2, 3; `orient`: arrows A → B → C; `axis`: the mirror through position axis + 1 */
const triAt = (arr: string[], o: { orient?: boolean; axis?: number } = {}): V => {
  const pts: Record<string, [number, number]> = { M: [0, 0] };
  arr.forEach((L, i) => (pts[L] = TPOS[i]));
  const [a, b, c] = [pts.A, pts.B, pts.C];
  const ccw = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
  const tone: Tn = ccw ? 'acc' : 'err';
  const segs: SegSpec[] = [];
  const hide = ['M'];
  if (o.axis !== undefined) {
    pts.M = [-TPOS[o.axis][0] / 2, -TPOS[o.axis][1] / 2];
    segs.push({ s: `${arr[o.axis]}M`, dash: true, tone: 'dim' });
  }
  if (o.orient) {
    // arrows along the sides, shortened so that the heads are not hidden under the corners
    const ar = arrowsOf(pts, [{ a: 'A', b: 'B', tone }, { a: 'B', b: 'C', tone }, { a: 'C', b: 'A', tone }], 0.7);
    segs.push(...ar.segs);
    hide.push(...ar.hide);
  }
  return { t: 'geo', pts, polys: [{ p: 'ABC', fill: 'info' }], segs, hide };
};
/** the triangle turned by deg degrees counter-clockwise over its hole */
const triTurn = (deg: number): V => {
  const pts: Record<string, [number, number]> = {};
  'ABC'.split('').forEach((L, i) => {
    const t = ((90 + 120 * i + deg) * Math.PI) / 180;
    pts[L] = [rd(2 * Math.cos(t)), rd(2 * Math.sin(t))];
    pts[`H${i}`] = TPOS[i];
  });
  return { t: 'geo', pts, polys: [{ p: 'H0H1H2', dash: true, tone: 'dim' }, { p: 'ABC', fill: 'info' }], hide: ['H0', 'H1', 'H2'] };
};
/** two triangles side by side: the results of the two orders */
const twoTri = (left: string[], right: string[], capL: string, capR: string): V => {
  const pts: Record<string, [number, number]> = {};
  const texts: { at: [number, number]; s: string; tone?: Tn }[] = [];
  [left, right].forEach((arr, side) => {
    const dx = side ? 2.6 : -2.6;
    TPOS.forEach(([x, y], i) => {
      pts[`${side ? 'R' : 'L'}${i}`] = [rd(dx + 0.8 * x), rd(0.8 * y)];
      texts.push({ at: [rd(dx + 1.12 * x), rd(1.12 * y + (i ? -0.1 : 0.05))], s: arr[i], tone: 'fg' });
    });
    texts.push({ at: [dx, -2], s: side ? capR : capL, tone: side ? 'info' : 'acc' });
  });
  return { t: 'geo', pts, polys: [{ p: 'L0L1L2', fill: 'acc' }, { p: 'R0R1R2', fill: 'info' }], texts, hide: Object.keys(pts) };
};

const simetri: Lesson = {
  id: 'ileri-simetri-grubu',
  goal: 'Eşkenar üçgenin altı simetrisini bulabilir, simetrilerin bileşkesini hesaplayabilir ve bu grubun neden değişmeli olmadığını açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Kartondan bir eşkenar üçgen kes ve kartonda kalan üçgen deliğe bak. Üçgeni kaldır, istediğin gibi çevir, sonra deliğe geri yerleştir.\n\nKaç farklı biçimde geri koyabilirsin? Ve bu hareketler arka arkaya yapılınca ne olur?',
      viz: {
        t: 'dyn',
        param: { label: 'Dönme açısı', min: 0, max: 360, step: 15, value: 0, unit: '°' },
        view: (a) => triTurn(a),
        caption: (a) => (a % 120 === 0 ? `$${a}^\\circ$: üçgen deliğe tam oturdu.` : `$${a}^\\circ$: köşeler deliğin köşelerine denk gelmiyor.`),
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Bir şekli kendi üstüne götüren harekete **simetri** denir.\n\nEşkenar üçgenin üç **dönme**si var: $0^\\circ$, $120^\\circ$, $240^\\circ$ (merkez çevresinde, saat yönünün tersine). Üç de **yansıma**sı var: her köşeden karşı kenarın ortasına giden kesikli eksen bir aynadır.',
      viz: TRI,
      rule: 'Eşkenar üçgenin 6 simetrisi var: 3 dönme ($0^\\circ$, $120^\\circ$, $240^\\circ$) ve 3 yansıma.',
    },
    {
      k: 'example',
      text: 'İspat: Eşkenar üçgenin **tam** $6$ simetrisi vardır, ne eksik ne fazla.',
      viz: opTable(['', '1.', '2.', '3.'], range(6).map((i) => [D3_UNI[i], ...[0, 1, 2].map((q) => 'ABC'[d3map(i).indexOf(q)])])),
      lines: [
        'Bir simetri köşeleri köşelere götürür.',
        '1. konumdaki köşe $3$ konumdan birine gidebilir: $3$ seçenek.',
        '2. konumdaki köşe kalan $2$ konumdan birine: $2$ seçenek.',
        'Son köşenin tek yeri kalır. En çok $3 \\cdot 2 = 6$ simetri var.',
        '3 dönme ve 3 yansıma, köşeleri $6$ farklı biçimde dizer. Hepsi gerçekleşir: tam $6$.',
      ],
    },
    {
      k: 'quiz',
      text: 'Aynı sayma yöntemiyle: bir karenin kaç simetrisi vardır?',
      viz: { t: 'geo', pts: { A: [-1, 1], B: [-1, -1], C: [1, -1], D: [1, 1] }, polys: [{ p: 'ABCD', fill: 'info' }], ptTone: { A: 'acc', B: 'ok', D: 'ok' } },
      options: ['$4$', '$6$', '$8$', '$16$', '$24$'],
      answer: 2,
      why: 'Bir köşe $4$ konuma gidebilir. Komşusu ancak onun iki komşusundan birine gider: $4 \\cdot 2 = 8$. ($4$ dönme, $4$ yansıma.) $24 = 4!$ köşeleri rastgele dizmektir; çoğu kareyi bozar.',
    },
    {
      k: 'explain',
      text: 'Önce $f$, sonra $g$ yap: sonuç yine bir simetri. Buna **bileşke** denir, $g \\circ f$ yazılır. Tahtada önce satırdaki, sonra sütundaki.\n\nEtkisiz eleman $e$ ($0^\\circ$ dönme); dönmenin tersi geri dönmek, yansımanın tersi kendisi. Bileşke hep birleşmelidir: bir grup.',
      viz: opTable(['∘', ...D3_UNI], range(6).map((f) => [D3_UNI[f], ...range(6).map((g) => D3_UNI[d3then(f, g)])]), (f, g) => (d3then(f, g) === 0 ? 'ok' : undefined)),
      rule: 'Bir şeklin simetrileri bileşke işlemiyle bir grup oluşturur: o şeklin simetri grubu.',
    },
    {
      k: 'example',
      text: 'Köşeler $A$, $B$, $C$ sırayla $1$, $2$, $3$. konumda. $d$: $120^\\circ$ dönme; $y_1$: 1. konumdan geçen eksene göre yansıma. "Önce $d$ sonra $y_1$" ile "önce $y_1$ sonra $d$" aynı mı?',
      viz: twoTri(['C', 'B', 'A'], ['B', 'A', 'C'], 'önce d, sonra y₁', 'önce y₁, sonra d'),
      lines: [
        'Konumlara göre sıralama: $(A, B, C)$.',
        '$d$ her köşeyi bir sonraki konuma taşır: $(C, A, B)$.',
        'Sonra $y_1$: 2. ve 3. konumu değiştirir: $(C, B, A)$.',
        'Öbür sıra: önce $y_1$, $(A, C, B)$; sonra $d$, $(B, A, C)$.',
        '$(C, B, A) \\neq (B, A, C)$: sıra sonucu değiştirdi.',
      ],
    },
    {
      k: 'explain',
      text: 'Her $a$, $b$ için $a * b = b * a$ ise grup **değişmeli** (Abel grubu) adını alır. $(\\mathbb{Z}, +)$ ve $\\mathbb{Z}_n$ değişmelidir.\n\nEşkenar üçgenin simetri grubu **değişmeli değildir**: az önceki örnek bir karşı örnektir. Günlük hayatta da öyle: önce çorap sonra ayakkabı, tersinden farklıdır.',
      rule: 'Değişmeli grup: her $a, b$ için $a * b = b * a$. Eşkenar üçgenin simetri grubu değişmeli değildir.',
    },
    {
      k: 'input',
      text: 'Aynı sayma yöntemini düzgün beşgene uygula. Düzgün beşgenin kaç simetrisi vardır?',
      viz: { t: 'geo', pts: { A: [0.0, 2.0], B: [-1.902, 0.618], C: [-1.176, -1.618], D: [1.176, -1.618], E: [1.902, 0.618] }, polys: [{ p: 'ABCDE', fill: 'info' }], ptTone: { A: 'acc', B: 'ok', E: 'ok' } },
      answer: 10,
      hints: ['Bir köşe kaç konuma gidebilir?', 'O köşenin komşusu kaç yere gidebilir?'],
      solution: 'Bir köşe $5$ konuma, komşusu onun $2$ komşusundan birine: $5 \\cdot 2 = 10$. Yani $5$ dönme ve $5$ yansıma. Düzgün $n$-genin $2n$ simetrisi vardır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'İki yansımanın bileşkesi **yansıma değil, dönmedir**.\n\nNeden? Yansıma, köşelerin dolanım yönünü ($1 \\to 2 \\to 3$ saat yönünün tersi) tersine çevirir. İki kez çevirince yön eski hâline döner. Yönü koruyan simetriler yalnız dönmelerdir.',
      viz: {
        t: 'dyn',
        param: { label: 'Yapılan yansıma', min: 0, max: 2, value: 0 },
        view: (k) => triAt([['A', 'B', 'C'], ['A', 'C', 'B'], ['B', 'C', 'A']][k], { orient: true, axis: k < 2 ? k : undefined }),
        caption: (k) =>
          [
            '$A \\to B \\to C$: saat yönünün tersi. Kesikli: $y_1$.',
            '$y_1$\'den sonra saat yönünde. Kesikli: $y_2$.',
            '$y_2$\'den sonra yine saat yönünün tersine.',
          ][k],
      },
    },
    {
      k: 'quiz',
      text: 'Eşkenar üçgende iki **farklı** yansımanın bileşkesi hangisidir?',
      viz: TRI,
      options: ['Üçüncü yansıma', 'Etkisiz eleman', '$120^\\circ$ veya $240^\\circ$ dönme', '$180^\\circ$ dönme', 'Üçgeni bozar, simetri değildir'],
      answer: 2,
      why: 'İki yansıma dolanım yönünü iki kez çevirir, yön korunur: sonuç bir dönme. Etkisiz olamaz, çünkü yansımalar farklı. $180^\\circ$ dönme üçgenin simetrisi değildir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1872',
      who: 'Felix Klein',
      text: 'Klein, Erlangen\'de sunduğu programda bir fikir öne sürdü: bir geometriyi, şekilleri değiştirmeyen dönüşümlerin grubu belirler.\n\nÖklid geometrisi, uzunluk ve açıyı koruyan dönme, öteleme ve yansımaların grubudur. Simetri artık bir süs değil, bir tanım aracıydı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Kimyacılar molekülleri simetri gruplarına göre sınıflar. Bir molekülün hangi ışığı soğuracağı bu gruptan okunur.\n- Kristalografide üç boyutlu kristal düzenleri tam $230$ simetri grubuna ayrılır.\n- Bilgisayar oyunlarında karakterin dönmeleri bir grup oluşturur; sıra önemlidir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: { t: 'dyn', param: { label: 'kenar sayısı $n$', min: 3, max: 6, value: 3 }, view: (n) => ngon(n), caption: (n) => `Düzgün $${n}$-gen: $${n}$ dönme, $${n}$ yansıma ekseni, toplam $${2 * n}$ simetri.` },
      text: '- Simetri: şekli kendi üstüne götüren hareket. Simetriler bileşkeyle bir grup oluşturur.\n- Düzgün $n$-gen: $n$ dönme, $n$ yansıma, toplam $2n$.\n- Eşkenar üçgenin grubu değişmeli değil.\n\nKarıştırma: "önce $f$ sonra $g$" $g \\circ f$ diye yazılır; sağdaki önce yapılır.',
    },
  ],
  gens: [
    // counting symmetries
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(3, 12);
        return numQ({
          text: `Düzgün $${n}$-genin kaç simetrisi vardır?`,
          ans: 2 * n,
          wrong: [n, n <= 6 ? fact(n) : n * (n - 1), n + 2, 4 * n],
          sol: [`Bir köşe $${n}$ konuma, komşusu onun $2$ komşusundan birine gider.`, `$${n} \\cdot 2 = ${2 * n}$: $${n}$ dönme ve $${n}$ yansıma.`],
        });
      }
      if (lv === 2) {
        const shapes: [string, number, string][] = [
          ['kare olmayan bir dikdörtgen', 4, '$0^\\circ$ ve $180^\\circ$ dönme, yatay ve dikey eksene göre yansıma.'],
          ['kare olmayan bir eşkenar dörtgen', 4, '$0^\\circ$ ve $180^\\circ$ dönme, iki köşegene göre yansıma.'],
          ['eşkenar olmayan bir ikizkenar üçgen', 2, 'Etkisiz eleman ve tepe köşesinden geçen eksene göre yansıma.'],
          ['bir çeşitkenar üçgen', 1, 'Yalnız etkisiz eleman: kenarlar farklı, hiçbir köşe yer değiştiremez.'],
          ['dikdörtgen ve eşkenar dörtgen olmayan bir paralelkenar', 2, '$0^\\circ$ ve $180^\\circ$ dönme; yansıma ekseni yok.'],
          ['paralelkenar olmayan bir ikizkenar yamuk', 2, 'Etkisiz eleman ve iki tabanın ortasından geçen eksene göre yansıma.'],
          ['düzgün altıgen', 12, '$6$ dönme ve $6$ yansıma.'],
        ];
        const [name, ans, why] = r.pick(shapes);
        return numQ({
          text: `${name[0].toUpperCase() + name.slice(1)} şeklinin kaç simetrisi vardır? (Etkisiz eleman da sayılır.)`,
          ans,
          wrong: [ans * 2, ans + 1, ans === 1 ? 3 : ans - 1, 8],
          sol: [why, `Toplam: $${ans}$`],
        });
      }
      const n = r.int(3, 12);
      const ans = n % 2 ? n : n + 1;
      return numQ({
        text: `Düzgün $${n}$-genin simetrilerinden kaç tanesi **iki kez** uygulanınca ilk kez başa döner (kendisi etkisiz değil, karesi etkisiz)?`,
        ans,
        wrong: [n % 2 ? n + 1 : n, 2 * n, 1, n - 1],
        sol: [`$${n}$ yansımanın her biri iki kez yapılınca başa döner.`, n % 2 ? `$n$ tek: $180^\\circ$ dönme bir simetri değil.` : `$n$ çift: $180^\\circ$ dönme de bir simetri ve iki kez yapılınca $360^\\circ$ olur.`, `Toplam: $${ans}$`],
      });
    },
    // composition in D3
    (r, lv) => {
      let ops: number[];
      if (lv === 1) ops = [r.int(1, 2), r.int(1, 2)];
      else if (lv === 2) ops = r.bool() ? [r.int(1, 2), r.int(3, 5)] : [r.int(3, 5), r.int(1, 2)];
      else ops = [r.int(1, 5), r.int(3, 5), r.int(1, 5)];
      let res = 0;
      for (const o of ops) res = d3then(res, o);
      const rev = [...ops].reverse().reduce((acc, o) => d3then(acc, o), 0);
      const others = [0, 1, 2, 3, 4, 5].filter((i) => i !== res && i !== rev);
      const wrongIdx = (rev !== res ? [rev, ...r.shuffle(others)] : r.shuffle(others)).slice(0, 4);
      const seq = ops.map((o) => `$${D3_SHORT[o]}$`).join(', sonra ');
      const m = ops.reduce((acc: number[], o) => acc.map((p) => d3map(o)[p]), [0, 1, 2]);
      return mcq({
        text: `Eşkenar üçgende konumlar saat yönünün tersine $1, 2, 3$. $d$: $120^\\circ$ dönme (saat yönünün tersine); $y_k$: $k$. konumdan geçen eksene göre yansıma. Önce ${seq} uygulanıyor. Sonuç hangi simetridir?`,
        viz: TRI,
        right: D3[res],
        wrong: wrongIdx.map((i) => D3[i]),
        sol: [`Her konumdaki köşenin nereye gittiğini izle: $1 \\to ${m[0] + 1}$, $2 \\to ${m[1] + 1}$, $3 \\to ${m[2] + 1}$.`, res < 3 ? 'Her köşe yer değiştiriyor ya da hepsi yerinde: bu bir dönme.' : `Yalnız ${res - 2}. konum yerinde kalıyor: o eksene göre yansıma.`, `Sonuç: ${D3[res]}`],
      });
    },
    // order of a rotation
    (r, lv) => {
      if (lv < 3) {
        const n = lv === 1 ? r.int(3, 6) : r.int(6, 12);
        let k = r.int(1, n - 1);
        if (lv === 2 && gcd(k, n) === 1 && n % 2 === 0) k = 2 * r.int(1, n / 2 - 1);
        const deg = (360 * k) / n;
        const ans = n / gcd(n, k);
        return numQ({
          text: `Düzgün $${n}$-genin $${deg}^\\circ$ dönmesi en az kaç kez arka arkaya uygulanınca şekil ilk hâline döner?`,
          ans,
          wrong: [n, k, 2 * ans, ans === n ? (n % 2 ? n + 1 : n / 2) : ans + 1],
          sol: [`$m$ kez uygulayınca $${deg} \\cdot m$ derece döner; bu $360$\'ın katı olmalı.`, `$${deg} \\cdot m$ sayısı $360$\'ın katı olan en küçük $m$: $${ans}$`],
        });
      }
      const n = r.pick([8, 9, 10, 12, 15, 18, 20, 24]);
      const step = 360 / n;
      const a = step * r.int(1, n - 1);
      const b = step * r.int(1, n - 1);
      const c = (a + b) % 360;
      const ans = c === 0 ? 1 : 360 / gcd(c, 360);
      return numQ({
        text: `Düzgün $${n}$-gende önce $${a}^\\circ$, sonra $${b}^\\circ$ dönme yapılıyor. Bu bileşke en az kaç kez arka arkaya uygulanınca şekil ilk hâline döner?`,
        ans,
        wrong: [n, 360 / gcd(a, 360), 360 / gcd(b, 360), ans === 2 ? 4 : 2],
        sol: [`Bileşke: $${a}^\\circ + ${b}^\\circ = ${a + b}^\\circ$${a + b >= 360 ? `, yani $${c}^\\circ$ dönme` : ''}.`, c === 0 ? 'Bu zaten etkisiz eleman: $1$ kez yeter.' : `$${c} \\cdot m$ sayısının $360$\'ın katı olduğu en küçük $m$: $\\frac{360}{${gcd(c, 360)}} = ${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Alt grup ve Lagrange teoremi
const LET12 = 'ABCDEFGHIJKL';
/** Z_12 on a clock face, the subgroup generated by a drawn as a polygon */
const clock12 = (a: number): V => {
  const pts: Record<string, [number, number]> = { O: [0, 0] };
  const texts: { at: [number, number]; s: string; tone?: 'acc' | 'dim' }[] = [];
  const sub = new Set<number>();
  for (let x = 0; !sub.has(x); x = (x + a) % 12) sub.add(x);
  for (let k = 0; k < 12; k++) {
    const t = Math.PI / 2 - (Math.PI * k) / 6;
    pts[LET12[k]] = [Math.round(3 * Math.cos(t) * 1000) / 1000, Math.round(3 * Math.sin(t) * 1000) / 1000];
    texts.push({ at: [Math.round(3.6 * Math.cos(t) * 1000) / 1000, Math.round(3.6 * Math.sin(t) * 1000) / 1000], s: String(k), tone: sub.has(k) ? 'acc' : 'dim' });
  }
  const els = [...sub].sort((x, y) => x - y);
  const shape = els.map((k) => LET12[k]).join('');
  return {
    t: 'geo',
    pts,
    circles: [{ c: 'O', r: 3, tone: 'dim', dash: true }],
    polys: els.length >= 3 ? [{ p: shape, fill: 'acc' }] : [],
    segs: els.length === 2 ? [{ s: shape, tone: 'acc' }] : [],
    texts,
    hide: Object.keys(pts),
  };
};
const subgroup = (a: number, n: number): number[] => {
  const s: number[] = [];
  for (let x = 0; !s.includes(x); x = (x + a) % n) s.push(x);
  return s.sort((x, y) => x - y);
};

const CTONE: Tn[] = ['acc', 'info', 'ok', 'vio'];
/** Z_12 split into the copies g + H of H = {0, 4, 8}; copies up to that of g are coloured, g is the big dot */
const cosets = (g: number, mark = true): V => {
  const seen = Math.min(g, 3);
  const tone: Record<number, Tn> = {};
  for (let k = 0; k < 12; k++) if (k % 4 <= seen) tone[k] = CTONE[k % 4];
  const v = ring(12, { polys: Array.from({ length: seen + 1 }, (_, c) => ({ els: [c, c + 4, c + 8], tone: CTONE[c] })), dimRest: true }) as Extract<V, { t: 'geo' }>;
  v.texts = v.texts!.map((t, k) => (k < 12 ? { ...t, tone: tone[k] ?? 'dim' } : t));
  v.ptTone = mark ? { [`Q${g}`]: CTONE[g % 4] } : {};
  return v;
};
/** the powers of a mod 7: 1 → a → a² → ... → 1 */
const powCycle = (a: number): number[] => {
  const out = [1];
  for (let x = a % 7; x !== 1; x = (x * a) % 7) out.push(x);
  return out;
};

const lagrange: Lesson = {
  id: 'ileri-lagrange',
  goal: 'Alt grubu tanıyabilir, Lagrange teoremini ve ispat fikrini açıklayabilir ve teoremden Fermat\'nın küçük teoremini çıkarabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\mathbb{Z}_{12}$ saatinde yalnız çift saatleri kullan: $\\{0, 2, 4, 6, 8, 10\\}$.\n\nİki çift saati toplayınca yine çift saat çıkar. $0$ içeride, her çift saatin tersi de çift. Büyük grubun içinde kendi başına küçük bir grup yaşıyor. Bu küçük grupların boyu rastgele olabilir mi?',
      viz: clock12(2),
    },
    {
      k: 'explain',
      text: 'Bir $G$ grubunun, aynı işlemle kendi başına grup olan bir parçasına **alt grup** denir.\n\nDenetim için üç şey yeter: kapalılık, etkisiz eleman içeride, her elemanın tersi içeride. Birleşme büyük gruptan miras kalır.',
      rule: 'Alt grup: grubun, aynı işlemle grup olan bir alt kümesi. Kapalılık, etkisiz ve terslerin içeride olması yeter.',
      viz: {
        t: 'table',
        head: ['$\\mathbb{Z}_{12}$\'de küme', 'Denetim', 'Alt grup?'],
        rows: [
          ['$\\{0, 4, 8\\}$', '$4 + 8 \\equiv 0$, $4$\'ün tersi $8$', { s: 'Evet', tone: 'ok' }],
          ['$\\{0, 1, 2\\}$', '$1 + 2 = 3$ kümede yok', { s: 'Hayır', tone: 'err' }],
          ['$\\{1, 5, 9\\}$', '$0$ kümede yok', { s: 'Hayır', tone: 'err' }],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Bir $a$ seç ve $0$\'dan başlayıp $a$ ekle, ekle... Başa dönünce durursun. Bulduğun küme bir alt gruptur: $a$\'nın **ürettiği alt grup**, $\\langle a \\rangle$ ("a\'nın ürettiği" diye okunur).\n\nSürgüyle $a$\'yı değiştir. Eleman sayısına bak.',
      viz: {
        t: 'dyn',
        param: { label: '$a$', min: 0, max: 8, value: 4 },
        view: (a) => clock12(a),
        caption: (a) => `$\\langle ${a} \\rangle = \\{${subgroup(a, 12).join(', ')}\\}$: $${subgroup(a, 12).length}$ eleman. $12$\'yi böler.`,
      },
    },
    {
      k: 'quiz',
      text: '$\\mathbb{Z}_{12}$\'de $\\langle 9 \\rangle$ kaç elemanlıdır?',
      viz: ring(12, { tone: { 0: 'ok', 9: 'warn' }, centre: '0, 9, ...?' }),
      options: ['$3$', '$4$', '$9$', '$12$', '$6$'],
      answer: 1,
      why: '$0, 9, 18 \\equiv 6, 15 \\equiv 3, 12 \\equiv 0$: küme $\\{0, 3, 6, 9\\}$, $4$ eleman. $3 = \\text{EBOB}(9, 12)$ adım boyudur, eleman sayısı değil: $12 / 3 = 4$.',
    },
    {
      k: 'explain',
      text: '**Lagrange teoremi**: $G$ sonlu bir grup, $H$ onun bir alt grubu ise $H$\'nin eleman sayısı $G$\'nin eleman sayısını böler.\n\n$|G|$ yazımı "G\'nin eleman sayısı" diye okunur. $\\mathbb{Z}_{12}$\'nin alt gruplarının boyları: $1, 2, 3, 4, 6, 12$. Hepsi $12$\'nin böleni.',
      rule: 'Lagrange teoremi: sonlu bir grupta her alt grubun eleman sayısı, grubun eleman sayısını böler.',
      viz: {
        t: 'table',
        head: ['Alt grup', 'Elemanlar', 'Boy'],
        rows: [
          ['$\\langle 0 \\rangle$', '$\\{0\\}$', '$1$'],
          ['$\\langle 6 \\rangle$', '$\\{0, 6\\}$', '$2$'],
          ['$\\langle 4 \\rangle$', '$\\{0, 4, 8\\}$', '$3$'],
          ['$\\langle 3 \\rangle$', '$\\{0, 3, 6, 9\\}$', '$4$'],
          ['$\\langle 2 \\rangle$', '$\\{0, 2, 4, 6, 8, 10\\}$', '$6$'],
          ['$\\langle 1 \\rangle$', '$\\mathbb{Z}_{12}$', '$12$'],
        ],
      },
    },
    {
      k: 'example',
      text: 'İspat fikri: $G = \\mathbb{Z}_{12}$\'yi $H = \\{0, 4, 8\\}$\'in kopyalarına böl.',
      viz: {
        t: 'dyn',
        param: { label: '$g$', min: 0, max: 11, value: 0 },
        view: (g) => cosets(g),
        caption: (g) => `$${g} + H = \\{${[g % 4, (g % 4) + 4, (g % 4) + 8].join(', ')}\\}$: ${g === 0 ? '$H$\'nin kendisi.' : g < 4 ? 'yeni bir kopya.' : `$${g % 4} + H$ ile aynı kopya.`}`,
        play: true,
      },
      lines: [
        'Kaydır: $1 + H = \\{1, 5, 9\\}$, $2 + H$, $3 + H$ (tahtada renkli).',
        'Her kopya $3$ elemanlı: kaydırma birebirdir.',
        'İki kopya ya aynı ya ayrık: ortak eleman varsa ikisi aynı kopyadır.',
        'Her $g$, $g + H$ içinde: kopyalar $G$\'yi kaplar. $12 = 4 \\cdot 3$.',
        'Genelde $|G| = k \\cdot |H|$: $|H|$, $|G|$\'yi böler.',
      ],
    },
    {
      k: 'input',
      text: '$35$ elemanlı bir grubun, grubun kendisinden küçük bir alt grubu en çok kaç elemanlı olabilir?',
      answer: 7,
      hints: ['Alt grubun eleman sayısı $35$\'in bir böleni olmalı.', '$35$\'in bölenleri: $1, 5, 7, 35$.'],
      solution: 'Lagrange: alt grubun boyu $35$\'i böler. $35$ dışındaki en büyük bölen $7$. (Örneğin $\\mathbb{Z}_{35}$\'te $\\langle 5 \\rangle$ tam $7$ elemanlıdır.)',
    },
    {
      k: 'example',
      text: 'Fermat\'nın küçük teoremi Lagrange\'dan çıkar. $p$ asal, $p \\nmid a$ ise $a^{p-1} \\equiv 1 \\pmod p$.',
      viz: {
        t: 'dyn',
        param: { label: '$a$', min: 1, max: 6, value: 2 },
        view: (a) => {
          const c = powCycle(a);
          const tone: Record<number, Tn> = {};
          c.forEach((x) => (tone[x - 1] = 'acc'));
          tone[0] = 'ok';
          return ring(6, { labels: ['1', '2', '3', '4', '5', '6'], tone, dimRest: true, arrows: c.length > 1 ? c.map((x, i) => ({ from: x - 1, to: c[(i + 1) % c.length] - 1 })) : [] });
        },
        caption: (a) => {
          const c = powCycle(a);
          return `Mod $7$: $${a}$${ek(a, 'in')} kuvvetleri $${[...c.slice(1), 1].join(', ')}$. Boy $d = ${c.length}$ ve $${c.length} \\mid 6$.`;
        },
      },
      lines: [
        '$\\{1, 2, \\dots, p - 1\\}$ mod $p$ çarpmayla bir gruptur: $p - 1$ eleman.',
        '$a, a^2, a^3, \\dots$ kuvvetleri bir alt grup üretir; boyu $d$ olsun. $a^d \\equiv 1$ olur.',
        'Lagrange: $d$, $p - 1$\'i böler. $p - 1 = d \\cdot m$ yaz.',
        '$a^{p-1} = (a^d)^m \\equiv 1^m = 1$. İspat bitti.',
        'Örnek $p = 7$, $a = 2$: $2, 4, 8 \\equiv 1$; $d = 3$ ve $3 \\mid 6$. $2^6 = 64 = 9 \\cdot 7 + 1$.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Lagrange\'ın **tersi** genelde doğru değildir: $k$, $|G|$\'yi bölüyor diye $k$ elemanlı bir alt grup olmak zorunda değil. $12$ elemanlı bazı grupların $6$ elemanlı alt grubu yoktur.\n\nAma $\\mathbb{Z}_n$\'de her $k \\mid n$ için tam bir tane $k$ elemanlı alt grup vardır.',
      rule: '$\\mathbb{Z}_n$\'nin her böleni $k$ için tam bir alt grubu vardır: $\\langle n/k \\rangle$. Alt grup sayısı bölen sayısıdır.',
    },
    {
      k: 'quiz',
      text: '$20$ elemanlı bir grubun alt grubunun eleman sayısı hangisi **olamaz**?',
      options: ['$4$', '$10$', '$5$', '$2$', '$8$'],
      answer: 4,
      why: '$8$, $20$\'yi bölmez; Lagrange bunu yasaklar. $2$, $4$, $5$ ve $10$ birer bölendir; örneğin $\\mathbb{Z}_{20}$\'de hepsi gerçekten bir alt grubun boyudur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1770 – 1771',
      who: 'Joseph-Louis Lagrange',
      text: 'Lagrange, bir denklemin köklerinin yerini değiştirince bir ifadenin kaç farklı değer aldığını inceledi. Bu sayının, kök sayısının faktöriyelini böldüğünü gösterdi.\n\n"Grup" sözü henüz yoktu. Teoremin bugünkü genel biçimi, grup kavramı netleşince yazıldı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- RSA şifrelemesinde çözme adımı Euler teoremine dayanır: $a^{\\varphi(n)} \\equiv 1$. Bu, Lagrange\'ın mod $n$ çarpma grubuna uygulanmış hâlidir.\n- Diffie–Hellman anahtar değişiminde eleman sayısı büyük bir asal olan alt grup seçilir. Lagrange\'a göre böyle bir grubun küçük, saldırıya açık alt grubu olamaz.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: cosets(11, false),
      text: '- Alt grup: aynı işlemle grup olan parça. $\\langle a \\rangle$: $a$\'nın ürettiği alt grup.\n- Lagrange: $|H|$, $|G|$\'yi böler. İspat: $G$, $H$\'nin eşit boylu ayrık kopyalarına bölünür.\n- Sonuç: Fermat\'nın küçük teoremi.\n\nKarıştırma: Lagrange "alt grubun boyu böler" der; "her bölen için alt grup var" demez.',
    },
  ],
  gens: [
    // size of <a> in Z_n
    (r, lv) => {
      let n = lv === 1 ? 12 : lv === 2 ? r.int(15, 40) : r.int(40, 120);
      while (isPrime(n)) n++;
      let a = r.int(2, n - 1);
      if (lv > 1) while (gcd(a, n) === 1) a = r.int(2, n - 1);
      const g = gcd(a, n);
      const ans = n / g;
      return numQ({
        text: `$\\mathbb{Z}_{${n}}$${ek(n, 'de')} (mod $${n}$ toplama) $\\langle ${a} \\rangle$ alt grubu kaç elemanlıdır?`,
        ans,
        wrong: [g, Math.floor(n / a), n, a, ans + g],
        sol: [`$${a}$${ek(a, 'in')} katları mod $${n}$, $\\text{EBOB}(${a}, ${n}) = ${g}$${ek(g, 'in')} katlarını verir.`, `$\\langle ${a} \\rangle = \\{${ans <= 6 ? subgroup(a, n).join(', ') : `0, ${g}, ${2 * g}, \\dots, ${n - g}`}\\}$`, `Eleman sayısı: $\\frac{${n}}{${g}} = ${ans}$`],
      });
    },
    // possible sizes of subgroups
    (r, lv) => {
      if (lv < 3) {
        const n = lv === 1 ? 12 : r.pick([18, 20, 24, 28, 30, 36, 40, 42, 48]);
        const ds = divs(n).filter((d) => d < n);
        const non = Array.from({ length: n - 2 }, (_, i) => i + 2).filter((k) => n % k !== 0);
        const right = r.pick(non);
        return mcq({
          text: `$${n}$ elemanlı bir grubun alt grubunun eleman sayısı hangisi **olamaz**?`,
          right: `$${right}$`,
          wrong: r.shuffle(ds).slice(0, 4).map((d) => `$${d}$`),
          sol: [`Lagrange: alt grubun eleman sayısı $${n}$${ek(n, 'i')} bölmeli.`, `$${n}$${ek(n, 'in')} bölenleri: $${divs(n).join(', ')}$`, `$${right}$ bölen değil: olamaz.`],
        });
      }
      const n = r.int(20, 100);
      const ds = divs(n);
      return numQ({
        text: `$\\mathbb{Z}_{${n}}$${ek(n, 'in')} kaç tane alt grubu vardır? (Tek elemanlı $\\{0\\}$ ve grubun kendisi de sayılır.)`,
        ans: ds.length,
        wrong: [ds.length - 2, ds.length - 1, ds.length + 1, Math.floor(n / 2)],
        sol: [`$\\mathbb{Z}_n$\'de her bölen $k$ için tam bir alt grup var.`, `$${n}$${ek(n, 'in')} bölenleri: $${ds.join(', ')}$`, `Alt grup sayısı: $${ds.length}$`],
      });
    },
    // Fermat through Lagrange
    (r, lv) => {
      if (lv === 1) {
        const p = r.pick([5, 7, 11, 13]);
        const a = r.int(2, p - 1);
        let d = 1;
        while (modpow(a, d, p) !== 1) d++;
        const pw = Array.from({ length: d }, (_, i) => modpow(a, i + 1, p));
        return numQ({
          text: `Mod $${p}$ çarpmada $${a}$${ek(a, 'in')} kuvvetleri kaçıncı kuvvette ilk kez $1$ olur? (Bu sayı $${p - 1}$${ek(p - 1, 'i')} bölmeli.)`,
          ans: d,
          wrong: [p - 1, p, (p - 1) / 2, a],
          sol: [`Kuvvetler mod $${p}$: $${pw.join(', ')}$`, `İlk kez $1$: $${d}$. kuvvet. $${d}$, $${p - 1}$${ek(p - 1, 'i')} böler.`],
        });
      }
      const p = lv === 2 ? r.pick([5, 7, 11, 13]) : r.pick([17, 19, 23, 29]);
      const a = r.int(2, p - 1);
      const k = lv === 2 ? r.int(p + 2, 6 * p) : r.int(100, 999);
      const rr = k % (p - 1);
      const ans = modpow(a, k, p);
      return numQ({
        text: `$${a}^{${k}}$ sayısının $${p}$${ek(p, 'e')} bölümünden kalan kaçtır?`,
        ans,
        wrong: [modpow(a, k % p, p), rr, (a * k) % p, ans === 1 ? p - 1 : 1],
        sol: [`Fermat: $${a}^{${p - 1}} \\equiv 1 \\pmod{${p}}$`, `$${k} = ${(k - rr) / (p - 1)} \\cdot ${p - 1} + ${rr}$`, `$${a}^{${k}} \\equiv ${a}^{${rr}} \\equiv ${ans} \\pmod{${p}}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Halka ve cisim
const PRIMES_BIG = [31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139];
const FAKE_PRIMES = [51, 57, 87, 91, 111, 119, 133, 143, 161, 169, 187, 203, 209, 217, 221];

const halka: Lesson = {
  id: 'ileri-halka-cisim',
  goal: 'Halka ve cisim kavramlarını ayırt edebilir, $\\mathbb{Z}_n$\'nin neden yalnız $n$ asalken cisim olduğunu ispatlayabilir ve mod $p$\'de bölme yapabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Grupta tek işlem vardı. Ama sayılarla iki işlem yaparız: toplama ve çarpma.\n\n$3x = 2$ denklemini tam sayılarda çözebilir misin? Kesirlerde? Mod $5$\'te? Mod $6$\'da $3x = 2$? Bölme yapabilmek, hangi sayı dünyasında olduğuna bağlı.',
      viz: {
        t: 'table',
        head: ['$x$', '$0$', '$1$', '$2$', '$3$', '$4$', '$5$'],
        rows: [
          ['$3x$ mod $5$', '$0$', '$3$', '$1$', '$4$', '$2$', '—'],
          ['$3x$ mod $6$', '$0$', '$3$', '$0$', '$3$', '$0$', '$3$'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'İki işlemli bir küme şu koşulları sağlıyorsa bir **halka**dır:\n\n- Toplamaya göre değişmeli bir grup.\n- Çarpma kapalı ve birleşmeli, etkisiz elemanı $1$.\n- **Dağılma**: $a(b + c) = ab + ac$ ve $(b + c)a = ba + ca$.\n\n$\\mathbb{Z}$, $\\mathbb{Z}_n$ ve polinomlar birer halkadır.',
      rule: 'Halka: toplamaya göre değişmeli grup; çarpma birleşmeli ve $1$\'i var; iki işlem dağılmayla bağlı.',
      viz: {
        t: 'grid',
        w: 7,
        h: 3,
        rects: [
          { x: 0, y: 0, w: 4, h: 3, label: '3·4', tone: 'acc' },
          { x: 4, y: 0, w: 3, h: 3, label: '3·3', tone: 'info' },
        ],
        note: 'Dağılma: 3·(4 + 3) = 3·4 + 3·3 = 21',
      },
    },
    {
      k: 'explain',
      text: 'Çarpması değişmeli, $1 \\neq 0$ olan ve **sıfırdan farklı her elemanın çarpmaya göre tersi** bulunan halkaya **cisim** denir. Cisimde bölme yapılabilir: $\\frac{a}{b} = a \\cdot b^{-1}$.\n\n$\\mathbb{Q}$ ve $\\mathbb{R}$ cisimdir. $\\mathbb{Z}$ cisim değildir: $2$\'nin tersi $\\frac{1}{2}$, tam sayı değil.',
      rule: 'Cisim: değişmeli bir halkada sıfırdan farklı her elemanın çarpmaya göre tersi var. $\\mathbb{Q}$, $\\mathbb{R}$ cisim; $\\mathbb{Z}$ değil.',
      viz: {
        t: 'table',
        head: ['Küme', '$2$\'nin tersi', 'Cisim?'],
        rows: [
          ['$\\mathbb{Q}$', '$\\frac{1}{2}$', { s: 'Evet', tone: 'ok' }],
          ['$\\mathbb{R}$', '$\\frac{1}{2}$', { s: 'Evet', tone: 'ok' }],
          ['$\\mathbb{Z}$', '$\\frac{1}{2} \\notin \\mathbb{Z}$: yok', { s: 'Hayır', tone: 'err' }],
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi bir cisimdir?',
      options: ['$\\mathbb{Z}$', '$\\mathbb{N}$', '$\\mathbb{Q}$', 'Bütün $2 \\times 2$ matrisler', 'Tam sayı katsayılı polinomlar'],
      answer: 2,
      why: 'Sıfırdan farklı her kesrin tersi kesirdir. $\\mathbb{Z}$\'de $2$\'nin, polinomlarda $x$\'in tersi yok. Determinantı $0$ olan matrisin tersi yok. $\\mathbb{N}$ toplamaya göre grup bile değil.',
    },
    {
      k: 'explain',
      text: '$\\mathbb{Z}_5$\'in çarpma tablosuna bak. $0$ dışındaki her satırda $1$ tam bir kez var: $1 \\cdot 1$, $2 \\cdot 3$, $3 \\cdot 2$, $4 \\cdot 4$.\n\nYani sıfırdan farklı her elemanın tersi var: $\\mathbb{Z}_5$ bir cisimdir. Mod $5$\'te $3x = 2$ çözülür: $x = 2 \\cdot 2 = 4$.',
      viz: mulTableC(5, true, false),
    },
    {
      k: 'example',
      text: 'İspat: $\\mathbb{Z}_6$ cisim değildir. Tabloda $2 \\cdot 3 = 0$. İki sıfır olmayan sayının çarpımı $0$ ise bunlara **sıfır bölen** denir.',
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 2, max: 8, value: 6 },
        view: (n) => mulTableC(n),
        caption: (n) => {
          if (isPrime(n)) return `$n = ${n}$ asal: kırmızı hücre yok, $0$ dışında her satırda bir yeşil $1$ var. Cisim.`;
          const a = divs(n)[1];
          return `$n = ${n}$ bileşik: kırmızı hücrelerde sıfır bölenler çarpılıp $0$ verir, örneğin $${a} \\cdot ${n / a} \\equiv 0$. Cisim değil.`;
        },
      },
      lines: [
        '$2$\'nin bir tersi $b$ olsun: $2b \\equiv 1$ (olmayana ergi).',
        '$3 = 3 \\cdot 1 = 3 \\cdot (2b)$',
        'Birleşme: $3 \\cdot (2b) = (3 \\cdot 2) \\cdot b = 0 \\cdot b = 0$',
        'Böylece $3 \\equiv 0$ çıktı. Ama $3 \\neq 0$: çelişki.',
        'Sonuç: $2$\'nin tersi yok. Sıfır böleni olan halka cisim olamaz.',
      ],
    },
    {
      k: 'input',
      text: '$\\mathbb{Z}_7$\'de $3$\'ün çarpmaya göre tersi kaçtır?',
      viz: ring(7, { tone: { 3: 'ok', 1: 'warn' }, centre: '3 · ? ≡ 1' }),
      answer: 5,
      hints: ['$3 \\cdot x$ sayısının $7$\'ye bölümünden kalan $1$ olmalı.', '$x = 1, 2, 3, \\dots$ dene.'],
      solution: '$3 \\cdot 5 = 15 = 2 \\cdot 7 + 1$. Ters: $5$.',
    },
    {
      k: 'example',
      text: 'İspat: $p$ asal ise $\\mathbb{Z}_p$ bir cisimdir.',
      viz: {
        t: 'dyn',
        param: { label: '$a$', min: 1, max: 6, value: 3 },
        view: (a) => mapView([1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6], (x) => (a * x) % 7, { left: 'x', right: `${a}x mod 7`, tone: (x) => ((a * x) % 7 === 1 ? 'ok' : 'acc') }),
        caption: (a) => `$p = 7$, $a = ${a}$: altı ok altı farklı sayıya gider. Yeşil ok $1$\'e gider: $${a} \\cdot ${inv(a, 7)} \\equiv 1$.`,
      },
      lines: [
        '$a \\not\\equiv 0$ al. $a \\cdot 1, a \\cdot 2, \\dots, a \\cdot (p - 1)$ çarpımlarına bak.',
        '$ax \\equiv ay$ olsun. O zaman $p \\mid a(x - y)$.',
        '$p$ asal ve $p \\nmid a$: öyleyse $p \\mid x - y$, yani $x \\equiv y$.',
        'Bu $p - 1$ çarpımın hepsi farklı ve hiçbiri $0$ değil.',
        '$p - 1$ farklı değer, $\\{1, \\dots, p - 1\\}$\'i tam doldurur. Biri $1$\'dir: $a$\'nın tersi var.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Mod $n$\'de sadeleştirme tehlikelidir. Mod $6$\'da $2 \\cdot 1 \\equiv 2 \\cdot 4$ (ikisi de $2$), ama $1 \\not\\equiv 4$.\n\n$2$\'yi "sadeleştirmek", $2$\'nin tersiyle çarpmaktır. Tersi yoksa sadeleştiremezsin. Cisimde bu sorun yoktur.',
      viz: mapView([0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5], (x) => (2 * x) % 6, { left: 'x', right: '2x mod 6', tone: (x) => (x === 1 || x === 4 ? 'err' : 'dim') }),
      rule: '$\\mathbb{Z}_n$ cisimdir $\\iff$ $n$ asaldır. Bileşik $n$\'de sıfır bölenler vardır.',
    },
    {
      k: 'quiz',
      text: 'Hangi $n$ için $\\mathbb{Z}_n$ bir cisimdir?',
      options: ['$n = 9$', '$n = 15$', '$n = 21$', '$n = 13$', '$n = 27$'],
      answer: 3,
      why: '$13$ asal. Ötekiler bileşik ve sıfır bölen var: mod $9$\'da $3 \\cdot 3 \\equiv 0$, mod $15$\'te $3 \\cdot 5 \\equiv 0$, mod $21$\'de $3 \\cdot 7 \\equiv 0$, mod $27$\'de $3 \\cdot 9 \\equiv 0$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1921',
      who: 'Emmy Noether',
      text: 'Halka ve cisim fikirleri 19. yüzyılda denklemler ve sayılar kuramı içinden doğdu. Noether, halkalardaki idealleri inceleyen makalesiyle soyut cebirin bugünkü dilini kurdu.\n\nArtık tek tek sayılar değil, işlemlerin kuralları inceleniyordu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- AES şifrelemesi, $256$ elemanlı bir sonlu cisimde hesap yapar: her bayt bu cismin bir elemanıdır.\n- QR kodlar ve CD\'ler Reed–Solomon kodlarını kullanır. Kod sonlu bir cisimde polinom hesabıyla çalışır; bu yüzden kirlenmiş bir QR kod yine okunur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Halka: toplama (değişmeli grup), çarpma ve dağılma.\n- Cisim: sıfırdan farklı her elemanın tersi var; bölme yapılır.\n- $\\mathbb{Z}_p$ ($p$ asal) cisimdir; bileşik $n$\'de sıfır bölen var, $\\mathbb{Z}_n$ cisim değil.\n\nKarıştırma: $\\mathbb{Z}$ halkadır ama cisim değildir; $\\mathbb{Q}$ ikisi birden.',
    },
  ],
  gens: [
    // division mod p
    (r, lv) => {
      if (lv < 3) {
        const p = lv === 1 ? r.pick([5, 7]) : r.pick([11, 13, 17, 19, 23]);
        const a = r.int(2, p - 1);
        const ans = inv(a, p);
        return numQ({
          text: `$\\mathbb{Z}_{${p}}$${ek(p, 'de')} $${a}$${ek(a, 'in')} çarpmaya göre tersi kaçtır?`,
          ans,
          wrong: [p - a, a, ans + 1, mod(-ans, p)],
          sol: [`$${a} \\cdot x \\equiv 1 \\pmod{${p}}$ olmalı.`, `$${a} \\cdot ${ans} = ${a * ans} = ${(a * ans - 1) / p} \\cdot ${p} + 1$`, `Ters: $${ans}$`],
        });
      }
      const p = r.pick([7, 11, 13, 17, 19, 23]);
      const a = r.int(2, p - 1);
      const b = r.int(1, p - 1);
      const c = r.int(0, p - 1);
      const ia = inv(a, p);
      const ans = mod(ia * (c - b), p);
      return numQ({
        text: `$\\mathbb{Z}_{${p}}$${ek(p, 'de')} $${a}x + ${b} \\equiv ${c}$ denklemini çöz. $x$ kaçtır? ($0 \\le x < ${p}$)`,
        ans,
        wrong: [mod(c - b, p), ia, mod((c - b) * a, p), mod(ans + 1, p)],
        sol: [`İki yandan $${b}$ çıkar: $${a}x \\equiv ${mod(c - b, p)}$`, `$${a}$${ek(a, 'in')} tersi $${ia}$ ($${a} \\cdot ${ia} = ${a * ia} \\equiv 1$).`, `$x \\equiv ${ia} \\cdot ${mod(c - b, p)} = ${ia * mod(c - b, p)} \\equiv ${ans}$`],
      });
    },
    // zero divisors and units
    (r, lv) => {
      if (lv === 1) {
        const n = r.pick([6, 8, 9, 10, 12, 14, 15, 16, 18, 20]);
        const cands = Array.from({ length: n - 2 }, (_, i) => i + 2).filter((a) => gcd(a, n) > 1);
        const a = r.pick(cands);
        const ans = n / gcd(a, n);
        return numQ({
          text: `$\\mathbb{Z}_{${n}}$${ek(n, 'de')} $${a} \\cdot b \\equiv 0$ olan, $0$\'dan farklı en küçük $b$ kaçtır?`,
          ans,
          wrong: [gcd(a, n), n - a, n, a],
          sol: [`$${a}b$, $${n}$${ek(n, 'in')} katı olmalı. $\\text{EBOB}(${a}, ${n}) = ${gcd(a, n)}$`, `$b$, $\\frac{${n}}{${gcd(a, n)}} = ${ans}$${ek(ans, 'in')} katı olmalı. En küçüğü $${ans}$`, `Denetim: $${a} \\cdot ${ans} = ${a * ans} \\equiv 0$`],
        });
      }
      const n = lv === 2 ? r.pick([8, 9, 10, 12, 14, 15, 16, 18, 20, 21]) : r.int(24, 60);
      const u = phi(n);
      if (lv === 2)
        return numQ({
          text: `$\\mathbb{Z}_{${n}}$${ek(n, 'de')} $0$\'dan farklı kaç tane sıfır bölen vardır? (Bir $a \\neq 0$ için $ab \\equiv 0$ olan bir $b \\neq 0$ varsa $a$ sıfır bölendir.)`,
          ans: n - 1 - u,
          wrong: [u, n - u, divs(n).length - 2, n - 2],
          sol: [`$a$ sıfır bölendir $\\iff$ $\\text{EBOB}(a, ${n}) > 1$.`, `$1$ ile $${n - 1}$ arasında $${n}$ ile aralarında asal olan $${u}$ sayı var.`, `Sıfır bölen: $${n - 1} - ${u} = ${n - 1 - u}$`],
        });
      return numQ({
        text: `$\\mathbb{Z}_{${n}}$${ek(n, 'de')} çarpmaya göre tersi olan kaç eleman vardır?`,
        ans: u,
        wrong: [n - 1, n - 1 - u, n / 2, u + 1],
        sol: [`$a$\'nın tersi var $\\iff$ $\\text{EBOB}(a, ${n}) = 1$.`, `Bu sayılar $\\varphi(${n})$ tanedir.`, `$\\varphi(${n}) = ${u}$`],
      });
    },
    // which is a field
    (r, lv) => {
      if (lv === 1) {
        const p = r.pick([5, 7, 11, 13]);
        const comp = r.shuffle([4, 6, 8, 9, 10, 12, 14, 15]).slice(0, 4);
        return mcq({
          text: 'Hangisi bir cisimdir?',
          right: `$\\mathbb{Z}_{${p}}$`,
          wrong: comp.map((m) => `$\\mathbb{Z}_{${m}}$`),
          sol: [`$${p}$ asal: $\\mathbb{Z}_{${p}}$ cisimdir.`, `Ötekiler bileşik; örneğin $\\mathbb{Z}_{${comp[0]}}$${ek(comp[0], 'de')} sıfır bölen var.`],
        });
      }
      if (lv === 2) {
        const fields = ['$\\mathbb{Q}$: kesirler', '$\\mathbb{R}$: gerçel sayılar', '$\\mathbb{Z}_{2}$', '$\\mathbb{Z}_{3}$', '$\\mathbb{Z}_{7}$'];
        const rings = ['$\\mathbb{Z}$: tam sayılar', 'Gerçel katsayılı polinomlar', 'Bütün $2 \\times 2$ gerçel matrisler', '$\\mathbb{Z}_{6}$', '$\\mathbb{Z}_{4}$', '$\\mathbb{Z}_{9}$'];
        const right = r.pick(fields);
        return mcq({
          text: 'Hangisi bir cisimdir?',
          right,
          wrong: r.shuffle(rings).slice(0, 4),
          sol: [`${right}: sıfırdan farklı her elemanın çarpmaya göre tersi var.`, 'Ötekilerde tersi olmayan sıfırdan farklı bir eleman var ($2$, $x$, determinantı $0$ olan matris ya da bir sıfır bölen).'],
        });
      }
      const p = r.pick(PRIMES_BIG);
      const fakes = r.shuffle(FAKE_PRIMES).slice(0, 4);
      const fac = (m: number) => {
        for (let d = 2; d < m; d++) if (m % d === 0) return `${d} \\cdot ${m / d}`;
        return String(m);
      };
      return mcq({
        text: 'Hangi $n$ için $\\mathbb{Z}_n$ bir cisimdir?',
        right: `$n = ${p}$`,
        wrong: fakes.map((m) => `$n = ${m}$`),
        sol: [`$${p}$ asal${isPrime(p) ? '' : ' değil'}: $\\mathbb{Z}_{${p}}$ cisimdir.`, `Ötekiler asal görünür ama bileşiktir: ${fakes.map((m) => `$${m} = ${fac(m)}$`).join(', ')}`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Galois: beşinci dereceden denklem
/** the n roots of x^n = r^n on the circle of radius r */
const rootsView = (n: number, r: number, realLabel: string): V => ({
  t: 'plot',
  x: [-1.6 * r, 1.6 * r],
  y: [-1.4 * r, 1.4 * r],
  equal: true,
  curves: [{ p: (t) => [r * Math.cos(t), r * Math.sin(t)], t: [0, 2 * Math.PI], tone: 'dim', dash: true }],
  segs: Array.from({ length: n }, (_, k) => ({
    a: [r * Math.cos((2 * Math.PI * k) / n), r * Math.sin((2 * Math.PI * k) / n)] as [number, number],
    b: [r * Math.cos((2 * Math.PI * (k + 1)) / n), r * Math.sin((2 * Math.PI * (k + 1)) / n)] as [number, number],
    tone: 'info' as const,
  })),
  pts: Array.from({ length: n }, (_, k) => ({ x: r * Math.cos((2 * Math.PI * k) / n), y: r * Math.sin((2 * Math.PI * k) / n), tone: k ? ('info' as const) : ('acc' as const), label: k ? undefined : realLabel })),
  xLabel: 'gerçel',
  yLabel: 'sanal',
});

const galois: Lesson = {
  id: 'ileri-galois',
  goal: 'Hangi derecelerde kök formülü olduğunu, beşinci derecede neden genel formül olmadığının fikrini ve Galois\'nın köklerin simetrisi düşüncesini açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$ax^2 + bx + c = 0$ denkleminin kökleri bir formülle bulunur:\n\n$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$\n\nFormül yalnız dört işlem ve kök almayla çalışır. Üçüncü, dördüncü, beşinci derece için de böyle bir formül var mı?',
      viz: { t: 'plot', x: [-2.5, 4.5], y: [-5, 6], fns: [{ f: (x) => x * x - 2 * x - 3, label: 'y = x² − 2x − 3' }], pts: [{ x: -1, y: 0, label: '−1', tone: 'acc' }, { x: 3, y: 0, label: '3', tone: 'acc' }] },
    },
    {
      k: 'explain',
      text: 'Kökler, katsayılardan dört işlem ve $\\sqrt{\\ }$, $\\sqrt[3]{\\ }$ gibi kök almalarla yazılabiliyorsa denklem **kökle çözülebilir**.\n\n1545\'te Cardano, $x^3 + px + q = 0$ için bir formül yayımladı. Aynı kitapta Ferrari\'nin dördüncü derece formülü de vardı.',
      viz: { t: 'formula', tex: 'x = \\sqrt[3]{-\\frac{q}{2} + \\sqrt{\\frac{q^2}{4} + \\frac{p^3}{27}}} + \\sqrt[3]{-\\frac{q}{2} - \\sqrt{\\frac{q^2}{4} + \\frac{p^3}{27}}}', note: 'Cardano formülü' },
      rule: '2., 3. ve 4. derece denklemlerin genel kök formülü vardır (3. derece: del Ferro, Tartaglia, Cardano; 4. derece: Ferrari).',
    },
    {
      k: 'example',
      text: 'Cardano formülünü $x^3 + 6x - 20 = 0$ denklemine uygula ($p = 6$, $q = -20$).',
      viz: { t: 'plot', x: [-1.5, 3.5], y: [-30, 30], fns: [{ f: (x) => x ** 3 + 6 * x - 20, label: 'y = x³ + 6x − 20' }], pts: [{ x: 2, y: 0, label: '2', tone: 'acc' }] },
      lines: [
        '$\\frac{q^2}{4} + \\frac{p^3}{27} = 100 + 8 = 108$, $\\sqrt{108} = 6\\sqrt{3}$',
        '$x = \\sqrt[3]{10 + 6\\sqrt{3}} + \\sqrt[3]{10 - 6\\sqrt{3}}$',
        'Dene: $(1 + \\sqrt{3})^3 = 1 + 3\\sqrt{3} + 9 + 3\\sqrt{3} = 10 + 6\\sqrt{3}$',
        'Benzer biçimde $(1 - \\sqrt{3})^3 = 10 - 6\\sqrt{3}$',
        '$x = (1 + \\sqrt{3}) + (1 - \\sqrt{3}) = 2$',
        'Denetim: $8 + 12 - 20 = 0$. Kök $2$.',
      ],
    },
    {
      k: 'quiz',
      text: 'Hangi dereceler için **genel** bir kök formülü vardır?',
      options: ['Yalnız 2. derece', '2., 3. ve 4. derece', 'Her derece', '2. ve 3. derece', '5. dereceden büyükler hariç hepsi'],
      answer: 1,
      why: 'Kare formülü, Cardano (3. derece) ve Ferrari (4. derece) formülleri var. 5. derece ve üstü için genel formül yoktur; "5\'ten büyükler hariç" demek 5. dereceyi yanlışlıkla içerir.',
    },
    {
      k: 'explain',
      text: 'Beşinci derece için yaklaşık 250 yıl formül arandı. 1824\'te Abel bunun **imkânsız** olduğunu ispatladı: genel 5. derece denklemin köklerini katsayılardan dört işlem ve kök almayla yazan bir formül **yoktur**.\n\nÖrneğin $x^5 - x - 1 = 0$\'ın bir gerçel kökü var ama kökle yazılamaz.',
      viz: { t: 'plot', x: [-1.5, 1.8], y: [-4, 4], fns: [{ f: (x) => x ** 5 - x - 1, label: 'y = x⁵ − x − 1' }], pts: [{ x: 1.1673, y: 0, label: '≈ 1,167', tone: 'acc' }] },
      rule: 'Abel–Ruffini teoremi: 5. ve daha yüksek dereceli genel denklem için kökle yazılan bir formül yoktur.',
    },
    {
      k: 'explain',
      text: 'Galois nedenini buldu. Her denkleme bir grup bağladı: köklerin, aralarındaki bütün cebirsel bağıntıları koruyan yer değiştirmeleri. Buna **Galois grubu** denir.\n\nKök almak, bu grubu değişmeli parçalara ayırmaya karşılık gelir. Genel 5. derece denklemin grubu böyle parçalanamaz.',
      rule: 'Galois: bir denklem kökle çözülebilir $\\iff$ Galois grubu değişmeli basamaklara ayrılabilir ("çözülebilir grup").',
      viz: {
        t: 'dyn',
        param: { label: '$x^n = 1$ için $n$', min: 2, max: 12, value: 3 },
        view: (n) => rootsView(n, 1, '1'),
        caption: (n) => (n === 2 ? '$2$ kök, $1$ ve $-1$: $180^\\circ$ dönme ikisini yer değiştirir.' : `$${n}$ kök, düzgün $${n}$-gen: $${tr(Math.round(3600 / n) / 10)}^\\circ$ dönme kökleri birbirine taşır.`),
        play: true,
      },
    },
    {
      k: 'example',
      text: 'İkinci derecede bu fikri gör: kök almak, kökleri değiştirince bozulan bir şeyi yakalamaktır. Kökler $r_1, r_2$; $x^2 + bx + c = (x - r_1)(x - r_2)$.',
      lines: [
        'Aç ve karşılaştır: $r_1 + r_2 = -b$, $r_1 r_2 = c$.',
        'Bu ikisi simetriktir: $r_1$ ile $r_2$ yer değiştirince değişmez.',
        '$r_1 - r_2$ yer değişince işaret değiştirir. Karesi değişmez: $(r_1 - r_2)^2 = b^2 - 4c$.',
        'Karekök al: $r_1 - r_2 = \\pm\\sqrt{b^2 - 4c}$. İki işaret, köklerin iki sırasıdır.',
        'Toplamla birleştir: $r_1 = \\frac{-b + \\sqrt{b^2 - 4c}}{2}$. Kök formülü çıktı.',
        'Grup $2$ elemanlı ve değişmeli: tek bir karekök yetti.',
      ],
    },
    {
      k: 'input',
      text: 'Genel bir 5. derece denklemin $5$ kökü vardır. Bu $5$ kökü kaç farklı biçimde yer değiştirebilirsin? (Genel denklemin Galois grubunun eleman sayısı budur.)',
      viz: (() => {
        const pts: Record<string, [number, number]> = {};
        const texts: { at: [number, number]; s: string; tone?: Tn }[] = [];
        const sub = '₁₂₃₄₅';
        for (let i = 0; i < 5; i++) {
          pts[`T${i}`] = [i * 1.5, 2];
          pts[`B${i}`] = [i * 1.5, 0];
          texts.push({ at: [i * 1.5, 2.5], s: `r${sub[i]}` }, { at: [i * 1.5, -0.5], s: `r${sub[i]}` });
        }
        const ar = arrowsOf(pts, [2, 0, 1, 4, 3].map((j, i) => ({ a: `T${i}`, b: `B${j}` })), 0.2);
        return { t: 'geo', pts, segs: ar.segs, texts, noName: Object.keys(pts).filter((k) => !ar.hide.includes(k)), hide: ar.hide, note: 'Yer değiştirmelerden biri' } as V;
      })(),
      answer: 120,
      hints: ['İlk kök $5$ yerden birine gider, ikincisi kalan $4$ yerden birine...', '$5!$'],
      solution: '$5 \\cdot 4 \\cdot 3 \\cdot 2 \\cdot 1 = 120$. Bu $120$ elemanlı grup, kök almanın gerektirdiği değişmeli basamaklara ayrılamaz.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Teorem "5. derece denklemin kökü yok" demez. Kökler vardır ve bilgisayar onları istediğin kadar basamakla hesaplar.\n\n"Hiçbir 5. derece denklem kökle çözülemez" de yanlıştır: $x^5 - 32 = 0$\'ın kökü $2$. Yalnız **bütün** denklemler için çalışan tek bir formül yoktur.',
      viz: rootsView(5, 2, '2'),
    },
    {
      k: 'quiz',
      text: 'Abel–Ruffini teoremi ne der?',
      options: ['5. derece denklemlerin gerçel kökü yoktur', 'Hiçbir 5. derece denklem kökle çözülemez', 'Formül var ama henüz bulunamadı', 'Genel 5. derece denklem için kökle yazılan bir formül yoktur', '5. derecenin kökleri hep karmaşıktır'],
      answer: 3,
      why: 'Teorem genel bir formülün olamayacağını söyler. Tek tek bazı denklemler kökle çözülür ($x^5 = 32$). Tek dereceli her gerçel katsayılı denklemin en az bir gerçel kökü vardır. "Henüz bulunamadı" değil: imkânsız olduğu ispatlandı.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1824 – 1832',
      who: 'Niels Henrik Abel ve Évariste Galois',
      text: 'Abel ispatını 1824\'te kendi parasıyla bastırdı. Galois, okul sınavlarında başarısız sayılan genç bir devrimciydi; makaleleri geri çevrildi.\n\n1832\'de, 20 yaşında bir düelloda öldü. Önceki gece fikirlerini bir arkadaşına mektupla yazdı. Değerleri ancak yıllar sonra anlaşıldı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Galois\'nın sonlu cisimleri (**Galois cisimleri**) AES şifrelemesinin ve QR kodların hata düzeltmesinin temelidir.\n- Aynı kuram, cetvel ve pergelle açıyı üçe bölmenin ve küpü iki katına çıkarmanın imkânsız olduğunu ispatlar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: {
        t: 'table',
        head: ['Derece', 'Formül', 'Kim'],
        rows: [
          ['$2$', { s: 'var', tone: 'ok' }, 'Babil'],
          ['$3$', { s: 'var', tone: 'ok' }, 'Cardano 1545'],
          ['$4$', { s: 'var', tone: 'ok' }, 'Ferrari 1545'],
          ['$5+$', { s: 'yok', tone: 'err' }, 'Abel 1824'],
        ],
      },
      text: '- 2., 3., 4. derece: kök formülü var (Cardano 1545, Ferrari).\n- 5. derece: genel formül yok (Abel 1824). Nedeni köklerin simetri grubu (Galois).\n- Kök almak, Galois grubunu değişmeli basamaklara ayırmaktır.\n\nKarıştırma: "formül yok" ile "kök yok" farklıdır; kökler vardır.',
    },
  ],
  gens: [
    // symmetric functions of roots (Vieta)
    (r, lv) => {
      let r1 = r.nz(-6, 6);
      let r2 = r.nz(-6, 6);
      if (r1 === r2) r2 = r1 + 1 || 2;
      if (r1 === 0) r1 = -3;
      const s = r1 + r2;
      const p = r1 * r2;
      const eq = `$x^2 ${s === 0 ? '' : -s > 0 ? `+ ${-s}x` : `- ${s}x`} ${p >= 0 ? `+ ${p}` : `- ${-p}`} = 0$`;
      if (lv === 1)
        return numQ({
          text: `${eq} denkleminin köklerinin **toplamı** kaçtır? (Denklemi çözmeden bul.)`,
          ans: s,
          wrong: [-s, p, -p, s + 1],
          positive: false,
          sol: [`$(x - r_1)(x - r_2) = x^2 - (r_1 + r_2)x + r_1 r_2$`, `$x$\'in katsayısı $${-s}$, öyleyse $r_1 + r_2 = ${s}$`],
        });
      if (lv === 2)
        return numQ({
          text: `${eq} denkleminin kökleri $r_1, r_2$. $r_1^2 + r_2^2$ kaçtır? (Çözmeden, simetrik ifadelerle bul.)`,
          ans: s * s - 2 * p,
          wrong: [s * s + 2 * p, s * s - p, s * s, p * p],
          positive: false,
          sol: [`$r_1 + r_2 = ${s}$, $r_1 r_2 = ${p}$`, `$r_1^2 + r_2^2 = (r_1 + r_2)^2 - 2r_1r_2$`, `$= ${s * s} - ${2 * p < 0 ? `(${2 * p})` : 2 * p} = ${s * s - 2 * p}$`],
        });
      return numQ({
        text: `${eq} denkleminin kökleri $r_1, r_2$. $r_1^3 + r_2^3$ kaçtır? (Çözmeden bul.)`,
        ans: s ** 3 - 3 * p * s,
        wrong: [s ** 3 - p * s, s ** 3, s ** 3 + 3 * p * s, s * s - 2 * p],
        positive: false,
        sol: [`$r_1 + r_2 = ${s}$, $r_1 r_2 = ${p}$`, `$(r_1 + r_2)^3 = r_1^3 + r_2^3 + 3r_1r_2(r_1 + r_2)$`, `$r_1^3 + r_2^3 = ${s ** 3} - 3 \\cdot (${p}) \\cdot (${s}) = ${s ** 3 - 3 * p * s}$`],
      });
    },
    // reducing a cubic: x = y − a/3
    (r, lv) => {
      if (lv === 1) {
        const u = r.int(-4, 4);
        const v = r.int(-8, 8);
        const p = 3 * u;
        const q = 2 * v;
        const D = v * v + u * u * u;
        return numQ({
          text: `Cardano formülündeki kök içi $D = \\frac{q^2}{4} + \\frac{p^3}{27}$. $x^3 ${p < 0 ? `- ${-p}` : `+ ${p}`}x ${q < 0 ? `- ${-q}` : `+ ${q}`} = 0$ için $D$ kaçtır?`,
          ans: D,
          wrong: [v * v - u * u * u, q * q + p * p * p, v * v, D + 1],
          positive: false,
          sol: [`$\\frac{q^2}{4} = \\frac{${q * q}}{4} = ${v * v}$`, `$\\frac{p^3}{27} = \\frac{${p ** 3}}{27} = ${u ** 3}$`, `$D = ${v * v} + (${u ** 3}) = ${D}$`],
        });
      }
      const m = r.nz(-3, 3);
      const a = 3 * m;
      const b = r.int(-9, 9);
      const c = r.int(-9, 9);
      const p = b - 3 * m * m;
      const q = 2 * m ** 3 - m * b + c;
      const cubic = `$x^3 ${a < 0 ? `- ${-a}` : `+ ${a}`}x^2 ${b < 0 ? `- ${-b}x` : b > 0 ? `+ ${b}x` : ''} ${c < 0 ? `- ${-c}` : c > 0 ? `+ ${c}` : ''} = 0$`;
      if (lv === 2)
        return numQ({
          text: `Cardano önce $x^2$ terimini yok eder: ${cubic} denkleminde $x = y ${m > 0 ? `- ${m}` : `+ ${-m}`}$ koyunca $y^3 + py + q = 0$ çıkar. $p$ kaçtır?`,
          ans: p,
          wrong: [b + 3 * m * m, b - m * m, b, b - 6 * m * m],
          positive: false,
          sol: [`$p = b - \\frac{a^2}{3}$, burada $a = ${a}$, $b = ${b}$`, `$p = ${b} - \\frac{${a * a}}{3} = ${b} - ${3 * m * m} = ${p}$`],
        });
      return numQ({
        text: `${cubic} denkleminde $x = y ${m > 0 ? `- ${m}` : `+ ${-m}`}$ koyunca $y^3 + py + q = 0$ çıkar. $q$ kaçtır?`,
        ans: q,
        wrong: [2 * m ** 3 + m * b + c, -(m ** 3) - m * b + c, c, q + 2 * m ** 3],
        positive: false,
        sol: [`$y = 0$ koyunca sabit terim kalır: $q$, $x = ${-m}$ için denklemin sol tarafıdır.`, `$q = (${-m})^3 + ${P(a)} \\cdot (${-m})^2 + ${P(b)} \\cdot (${-m}) + ${P(c)}$`, `$q = ${P(-(m ** 3))} + ${P(a * m * m)} + ${P(-b * m)} + ${P(c)} = ${q}$`],
      });
    },
    // permutations of roots
    (r, lv) => {
      const n = lv === 1 ? r.int(3, 6) : r.int(4, 7);
      if (lv === 1)
        return numQ({
          text: `Bir denklemin $${n}$ farklı kökü var. Bu kökler kaç farklı biçimde yer değiştirebilir?`,
          ans: fact(n),
          wrong: [n * n, 2 * n, fact(n - 1), n * (n - 1)],
          sol: [`İlk kök $${n}$ yere, ikincisi $${n - 1}$ yere, ...`, `$${n}! = ${fact(n)}$`],
        });
      if (lv === 2)
        return numQ({
          text: `$${n}$ kökün yer değiştirmelerinden kaç tanesi belirli bir $r_1$ kökünü yerinde bırakır?`,
          ans: fact(n - 1),
          wrong: [fact(n), fact(n - 2), n - 1, fact(n) - fact(n - 1)],
          sol: [`$r_1$ sabit; kalan $${n - 1}$ kök serbestçe yer değiştirir.`, `$(${n} - 1)! = ${fact(n - 1)}$`],
        });
      return numQ({
        text: `$${n}$ kökün yer değiştirmelerinden kaç tanesi $\\{r_1, r_2\\}$ çiftini çift olarak korur? ($r_1$ ve $r_2$ ya yerinde kalır ya da birbiriyle yer değiştirir.)`,
        ans: 2 * fact(n - 2),
        wrong: [fact(n - 2), fact(n - 1), 2 * fact(n - 1), fact(n) / 2],
        sol: [`$r_1, r_2$ için $2$ seçenek: yerinde ya da yer değiştirmiş.`, `Kalan $${n - 2}$ kök: $${n - 2}! = ${fact(n - 2)}$ biçim`, `Toplam: $2 \\cdot ${fact(n - 2)} = ${2 * fact(n - 2)}$`],
      });
    },
  ],
};

export default [grup, simetri, lagrange, halka, galois] satisfies Lesson[];
