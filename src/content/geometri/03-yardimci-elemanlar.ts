// Geometri · Açıortay, kenarortay, yükseklik
import type { Geo, Lesson, Question } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, gcd, sqrtTex, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
type P = [number, number];
const RAD = Math.PI / 180;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const pt = (x: number, y: number): P => [r3(x), r3(y)];
/** a point at distance `len` and angle `deg` from `o` */
const pol = (len: number, deg: number, o: P = [0, 0]): P => pt(o[0] + len * Math.cos(deg * RAD), o[1] + len * Math.sin(deg * RAD));
const dist = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const mid = (p: P, q: P): P => pt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
/** the point X on PQ with |PX| = t · |PQ| (t > 1 or t < 0: on the extension) */
const along = (p: P, q: P, t: number): P => pt(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t);
/** the foot of the perpendicular from p to the line ab */
const foot = (p: P, a: P, b: P): P => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return pt(a[0] + t * dx, a[1] + t * dy);
};
/** a triangle with |BC| = a on the x axis, |CA| = b, |AB| = c */
const tri = (a: number, b: number, c: number): { A: P; B: P; C: P } => {
  const x = (a * a + c * c - b * b) / (2 * a);
  return { A: pt(x, Math.sqrt(Math.max(0.01, c * c - x * x))), B: [0, 0], C: [a, 0] };
};
/** a triangle with the angles `be` at B and `ga` at C on the base BC = base */
const triAng = (be: number, ga: number, base = 6): { A: P; B: P; C: P } => {
  const c = (base * Math.sin(ga * RAD)) / Math.sin((be + ga) * RAD);
  return { A: pol(c, be), B: [0, 0], C: [base, 0] };
};
const incenter = (A: P, B: P, C: P): P => {
  const a = dist(B, C);
  const b = dist(C, A);
  const c = dist(A, B);
  const s = a + b + c;
  return pt((a * A[0] + b * B[0] + c * C[0]) / s, (a * A[1] + b * B[1] + c * C[1]) / s);
};
const centroid = (A: P, B: P, C: P): P => pt((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3);
const circumcenter = (A: P, B: P, C: P): P => {
  const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
  const s = (p: P) => p[0] * p[0] + p[1] * p[1];
  return pt((s(A) * (B[1] - C[1]) + s(B) * (C[1] - A[1]) + s(C) * (A[1] - B[1])) / d, (s(A) * (C[0] - B[0]) + s(B) * (A[0] - C[0]) + s(C) * (B[0] - A[0])) / d);
};
const orthocenter = (A: P, B: P, C: P): P => {
  const O = circumcenter(A, B, C);
  return pt(A[0] + B[0] + C[0] - 2 * O[0], A[1] + B[1] + C[1] - 2 * O[1]);
};
/** an angle option: $35^\circ$ */
const DEG = (x: number) => `$${tex(x)}^\\circ$`;
const isInt = (x: number) => Number.isInteger(Math.round(x * 1e9) / 1e9);
/** an answer √n, shown in simplest form; `wrong`: other numbers under the root (typical mistakes) */
function rootQ(o: { text: string; viz?: Geo; n: number; wrong: number[]; sol: string[]; hint?: string }): Question {
  const show = (n: number) => `$${sqrtTex(n)}$`;
  const right = show(o.n);
  const seen = new Set<string>([right]);
  const wrong: string[] = [];
  for (const w of [...o.wrong, o.n * 2, o.n + 1, o.n - 1, o.n * 4, o.n + 2, o.n - 2, o.n * 3, o.n + 5]) {
    if (wrong.length >= 4) break;
    if (!(w > 0) || !isInt(w)) continue;
    const s = show(Math.round(w));
    if (seen.has(s)) continue;
    seen.add(s);
    wrong.push(s);
  }
  const sq = Math.round(Math.sqrt(o.n));
  return mcq({ text: o.text, viz: o.viz, right, wrong, sol: o.sol, hint: o.hint, num: sq * sq === o.n ? sq : undefined });
}

/** the last spoken word of a whole number in Turkish: 40 → kırk, 300 → yüz */
function lastWord(x: number): string {
  const n = Math.abs(Math.round(x));
  const ones = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const tens = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  if (n === 0) return 'sıfır';
  if (n % 10) return ones[n % 10];
  if (n % 100) return tens[(n % 100) / 10];
  if (n % 1000) return 'yüz';
  return 'bin';
}
/** a Turkish case ending after a number, with the apostrophe: ek(10, 'e') = "'a", ek(4, 'dir') = "'tür" */
function ek(x: number, t: 'e' | 'den' | 'dir' | 'in' | 'i'): string {
  const w = lastWord(x);
  const vowels = [...w].filter((c) => 'aıoueiöü'.includes(c));
  const v = vowels[vowels.length - 1];
  const back = 'aıou'.includes(v);
  const four = v === 'a' || v === 'ı' ? 'ı' : v === 'o' || v === 'u' ? 'u' : v === 'e' || v === 'i' ? 'i' : 'ü';
  const endV = 'aıoueiöü'.includes(w[w.length - 1]);
  const hard = 'çfhkpsşt'.includes(w[w.length - 1]);
  const two = back ? 'a' : 'e';
  if (t === 'e') return `'${endV ? 'y' : ''}${two}`;
  if (t === 'den') return `'${hard ? 't' : 'd'}${two}n`;
  if (t === 'dir') return `'${hard ? 't' : 'd'}${four}r`;
  if (t === 'in') return `'${endV ? 'n' : ''}${four}n`;
  return `'${endV ? 'y' : ''}${four}`;
}

/** Pythagorean triples (legs, hypotenuse) */
const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [9, 12, 15],
  [8, 15, 17],
  [12, 16, 20],
  [7, 24, 25],
  [15, 20, 25],
  [10, 24, 26],
  [20, 21, 29],
];

// ---------------------------------------------------------------- Açıortay
/** a triangle with sides a, b, c and the bisector from A to D on BC; `lab`: labels of AB, AC, BD, DC */
const bisViz = (a: number, b: number, c: number, lab: { ab?: string; ac?: string; bd?: string; dc?: string }, note?: string): Geo => {
  const { A, B, C } = tri(a, b, c);
  const D = along(B, C, c / (b + c));
  return {
    t: 'geo',
    pts: { A, B, C, D },
    polys: ['ABC'],
    segs: [{ s: 'AD', tone: 'info' }, ...(lab.ab ? [{ s: 'AB', label: lab.ab }] : []), ...(lab.ac ? [{ s: 'CA', label: lab.ac }] : []), ...(lab.bd ? [{ s: 'DB', label: lab.bd }] : []), ...(lab.dc ? [{ s: 'CD', label: lab.dc }] : [])],
    angles: [
      { a: 'BAD', label: 'α', tone: 'info' },
      { a: 'DAC', label: 'α', tone: 'info' },
    ],
    note,
  };
};
/** a bisector from A with P on it and the feet H, K on the two arms; the angle at A is 2·half */
const armViz = (half: number, ap: number, labs: { h?: string; k?: string; ap?: string; ang?: string } = {}): Geo => {
  const Pp = pol(ap, half);
  const H: P = [Pp[0], 0];
  const K = pol(ap * Math.cos(half * RAD), 2 * half);
  return {
    t: 'geo',
    pts: { A: [0, 0], B: pol(ap * 1.5, 0), C: pol(ap * 1.5, 2 * half), P: Pp, H, K },
    segs: ['AB', 'AC', { s: 'AP', tone: 'info', label: labs.ap }, { s: 'PH', label: labs.h }, { s: 'PK', label: labs.k }],
    rights: ['AHP', 'AKP'],
    angles: labs.ang ? [{ a: 'BAC', label: labs.ang }] : [],
    hide: ['B', 'C'],
  };
};

/** sides of a triangle split by the bisector into whole numbers: c = p·u, b = q·u, a = (p + q)·s */
function bisFamily(r: { int(a: number, b: number): number; pick<T>(l: readonly T[]): T }) {
  for (;;) {
    const [p, q] = r.pick([
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [3, 5],
      [1, 3],
      [3, 2],
      [4, 3],
      [5, 3],
    ] as const);
    const u = r.int(2, 4);
    const s = r.int(1, u - 1);
    const a = (p + q) * s;
    const b = q * u;
    const c = p * u;
    if (a > Math.abs(b - c) && a < b + c) return { p, q, u, s, a, b, c, m: p * s, k: q * s };
  }
}

const aciortay: Lesson = {
  id: 'geo-aciortay',
  goal: 'Açıortayın kollara eşit uzaklığını, iç ve dış açıortay teoremlerini ve açıortay uzunluğunu kullanarak uzunluk bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'İki duvar $A$ köşesinde birleşiyor. Bir lambayı iki duvara **eşit uzaklıkta** asmak istiyorsun.\n\nUygun tek bir nokta mı var, yoksa bir sürü mü? Varsa hepsi nerede durur?',
      viz: armViz(25, 5, { h: '?', k: '?' }),
    },
    {
      k: 'explain',
      text: 'Bir açıyı iki eş parçaya bölen ışına **açıortay** denir. $P$ açıortay üzerinde olsun. $P$\'den kollara dikler in: $[PH]$ ve $[PK]$.\n\nSürgüyle $P$\'yi kaydır. İki uzaklık her konumda eşit kalır.',
      viz: {
        t: 'dyn',
        param: { label: '|AP|', min: 2, max: 8, value: 4 },
        view: (v) => armViz(30, v, { ang: '60°' }),
        caption: (v) => `Açı $60^\\circ$, $|AP| = ${v}$ iken $|PH| = |PK| = ${tex(v / 2)}$`,
      },
    },
    {
      k: 'explain',
      tag: 'neden',
      text: '$AHP$ ve $AKP$ dik üçgenlerine bak. Hipotenüs $[AP]$ ortak. $A$\'daki açılar eş, dik açılar eş; üçüncü açılar da eş olur.\n\nİki üçgen aynı hipotenüs üzerine aynı açılarla kurulmuş: üst üste çakışır. Bu yüzden $|PH| = |PK|$.',
      viz: armViz(25, 5, { h: 'd', k: 'd' }),
      rule: 'Açıortay üzerindeki her nokta, açının iki koluna eşit uzaklıktadır.',
    },
    {
      k: 'quiz',
      text: '$A$ açısı $90^\\circ$. $P$ noktası bu açının açıortayı üzerinde ve $[AB]$ koluna uzaklığı $4$ birim. $|AP|$ kaç birimdir?',
      viz: armViz(45, 5.66, { h: '4', ap: '?', ang: '90°' }),
      options: ['$4$', '$8$', '$4\\sqrt{2}$', '$2\\sqrt{2}$', '$4\\sqrt{3}$'],
      answer: 2,
      why: 'Açıortay $90^\\circ$\'yi $45^\\circ$ + $45^\\circ$ böler. $AHP$, $45$-$45$-$90$ üçgenidir: $|AH| = |PH| = 4$, hipotenüs $|AP| = 4\\sqrt{2}$.',
    },
    {
      k: 'explain',
      text: '$A$\'nın açıortayı $[BC]$\'yi $D$\'de kessin. $D$ iki kola eşit uzak: bu uzaklık $h$ olsun. $ABD$ ile $ADC$ üçgenlerinin alanları oranı $\\frac{|AB| \\cdot h}{|AC| \\cdot h}$ olur.\n\nAynı iki üçgenin $A$\'dan inen yüksekliği ortaktır. Alanlar oranı taban oranına da eşittir: $\\frac{|BD|}{|DC|}$.',
      viz: bisViz(7, 6, 4, { ab: 'c', ac: 'b', bd: 'm', dc: 'k' }),
      rule: 'İç açıortay teoremi: $\\frac{|BD|}{|DC|} = \\frac{|AB|}{|AC|}$. Açıortay karşı kenarı, komşu kenarların oranında böler.',
    },
    {
      k: 'example',
      text: '$|AB| = 6$, $|AC| = 9$, $|BC| = 10$. $[AD]$ açıortay. $|BD|$ kaçtır?',
      viz: bisViz(10, 9, 6, { ab: '6', ac: '9', bd: 'x' }),
      lines: ['Teorem: $\\frac{|BD|}{|DC|} = \\frac{6}{9} = \\frac{2}{3}$', '$|BD| = 2t$ ve $|DC| = 3t$ yaz.', 'Toplam: $2t + 3t = 10$, yani $t = 2$', '$|BD| = 2 \\cdot 2 = 4$'],
    },
    {
      k: 'input',
      text: '$[AD]$ açıortay. $|AB| = 8$, $|AC| = 12$, $|BD| = 6$. $|DC|$ kaçtır?',
      viz: bisViz(15, 12, 8, { ab: '8', ac: '12', bd: '6', dc: 'x' }),
      answer: 9,
      hints: ['Teoremi yaz: $\\frac{|BD|}{|DC|} = \\frac{|AB|}{|AC|}$', '$\\frac{6}{x} = \\frac{8}{12}$. İçler dışlar çarpımı yap.'],
      solution: '$\\frac{6}{x} = \\frac{8}{12}$, yani $8x = 72$ ve $x = 9$.',
    },
    {
      k: 'explain',
      text: '$A$\'daki **dış açının** açıortayı $BC$ doğrusunu $E$\'de keser ($|AB| \\neq |AC|$ ise). Aynı oran bu kez dışarıda kurulur.\n\nİç açı $2\\alpha$, dış açı $2\\beta$ ise $2\\alpha + 2\\beta = 180^\\circ$. Buradan $\\alpha + \\beta = 90^\\circ$: iç ve dış açıortay diktir.',
      viz: (() => {
        const { A, B, C } = tri(5, 6, 4);
        const E: P = [-10, 0];
        return {
          t: 'geo',
          pts: { A, B, C, E, F: along(C, A, 1.5), D: along(B, C, 0.4) },
          polys: ['ABC'],
          segs: [{ s: 'EB', dash: true }, { s: 'AE', tone: 'info' }, { s: 'AF', dash: true }, { s: 'AD', tone: 'info' }],
          rights: ['EAD'],
          hide: ['F'],
        } satisfies Geo;
      })(),
      rule: 'Dış açıortay teoremi: $\\frac{|EB|}{|EC|} = \\frac{|AB|}{|AC|}$. İç ve dış açıortay birbirine diktir.',
    },
    {
      k: 'explain',
      text: '$B$ ile $C$\'nin açıortayları $I$\'da kesişsin. $I$, $B$ açıortayında: $AB$ ile $BC$\'ye eşit uzak. $C$ açıortayında: $BC$ ile $CA$\'ya eşit uzak.\n\nO hâlde $I$ üç kenara eşit uzak; $A$ açıortayı da $I$\'dan geçer. $I$ merkezli, bu uzaklık yarıçaplı çember üç kenara değer: **iç teğet çember**.',
      viz: (() => {
        const { A, B, C } = tri(7, 6, 5);
        const I = incenter(A, B, C);
        const T = foot(I, B, C);
        return {
          t: 'geo',
          pts: { A, B, C, I, T },
          polys: ['ABC'],
          segs: [{ s: 'AI', dash: true }, { s: 'BI', dash: true }, { s: 'CI', dash: true }, { s: 'IT', label: 'r' }],
          circles: [{ c: 'I', through: 'T', tone: 'info' }],
          rights: ['ITC'],
          hide: ['T'],
        } satisfies Geo;
      })(),
      rule: 'Üç iç açıortay tek noktada kesişir. Bu nokta iç teğet çemberin merkezidir; üç kenara uzaklığı $r$ dir.',
    },
    {
      k: 'quiz',
      text: 'Açıortay uzunluğu için $n^2 = |AB| \\cdot |AC| - |BD| \\cdot |DC|$ bağıntısı vardır. $|AB| = 4$, $|AC| = 6$, $|BC| = 5$ ise $|AD| = n$ kaçtır?',
      viz: bisViz(5, 6, 4, { ab: '4', ac: '6' }),
      options: ['$\\sqrt{30}$', '$2\\sqrt{6}$', '$3\\sqrt{2}$', '$3\\sqrt{3}$', '$\\sqrt{6}$'],
      answer: 2,
      why: 'Önce parçalar: $\\frac{|BD|}{|DC|} = \\frac{4}{6}$, toplam $5$: $|BD| = 2$, $|DC| = 3$. Sonra $n^2 = 4 \\cdot 6 - 2 \\cdot 3 = 18$, $n = 3\\sqrt{2}$. $\\sqrt{30}$ çıkaran işareti karıştırmıştır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, *Elementler* adlı eserinin 6. kitabında iç açıortay teoremini ispatladı. 4. kitapta bir üçgenin içine çember çizmeyi gösterdi: iki açıortayın kesiştiği noktayı merkez aldı.\n\nAmaç, cetvel ve pergelle her çizimin nedenini göstermekti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Üçgen bir parka sığan en büyük dairesel havuzun merkezi, iç teğet çemberin merkezidir.\n- Bilardo topu banda çarpınca bandın dikmesi, geliş ve dönüş yollarının arasındaki açının açıortayıdır.\n- Haritada iki yola eşit uzak bir yer aranıyorsa yollar arasındaki açıortaya bakılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Açıortaydaki her nokta kollara eşit uzaktır.\n- İç ve dış açıortay: $\\frac{|BD|}{|DC|} = \\frac{|AB|}{|AC|}$, $\\frac{|EB|}{|EC|} = \\frac{|AB|}{|AC|}$.\n- $n^2 = b \\cdot c - m \\cdot k$. Açıortaylar iç teğet merkezinde kesişir.\n\nKarıştırma: $|BD|$, $B$\'ye komşu kenar $|AB|$ ile eşleşir; oranı ters kurma.',
    },
  ],
  gens: [
    // inner bisector theorem
    (r, lv) => {
      const f = bisFamily(r);
      if (lv === 1) {
        const ans = f.k;
        return numQ({
          text: `$ABC$ üçgeninde $[AD]$ açıortaydır. $|AB| = ${f.c}$, $|AC| = ${f.b}$, $|BD| = ${f.m}$ ise $|DC|$ kaçtır?`,
          viz: bisViz(f.a, f.b, f.c, { ab: `${f.c}`, ac: `${f.b}`, bd: `${f.m}`, dc: 'x' }),
          ans,
          wrong: [(f.m * f.c) / f.b, f.m + f.b - f.c, f.b - f.c, f.a].filter(isInt),
          sol: ['İç açıortay teoremi: $\\frac{|BD|}{|DC|} = \\frac{|AB|}{|AC|}$', `$\\frac{${f.m}}{x} = \\frac{${f.c}}{${f.b}}$`, `$${f.c}x = ${f.m * f.b}$, yani $x = ${ans}$`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: `$ABC$ üçgeninde $[AD]$ açıortaydır. $|AB| = ${f.c}$, $|AC| = ${f.b}$, $|BC| = ${f.a}$ ise $|BD|$ kaçtır?`,
          viz: bisViz(f.a, f.b, f.c, { ab: `${f.c}`, ac: `${f.b}`, bd: 'x' }),
          ans: f.m,
          wrong: [f.k, f.a / 2, f.a - f.c, (f.a * f.c) / f.b].filter(isInt),
          sol: [`$\\frac{|BD|}{|DC|} = \\frac{${f.c}}{${f.b}}$${f.p !== f.c ? ` $= \\frac{${f.p}}{${f.q}}$` : ''}`, `$|BD| = ${f.p}t$, $|DC| = ${f.q}t$ yaz: $${f.p + f.q}t = ${f.a}$, $t = ${f.s}$`, `$|BD| = ${f.p} \\cdot ${f.s} = ${f.m}$`],
        });
      }
      const per = f.a + f.b + f.c;
      return numQ({
        text: `$ABC$ üçgeninde $[AD]$ açıortaydır. $|BD| = ${f.m}$, $|DC| = ${f.k}$ ve üçgenin çevresi $${per}$${ek(per, 'dir')}. $|AB|$ kaçtır?`,
        viz: bisViz(f.a, f.b, f.c, { ab: 'x', bd: `${f.m}`, dc: `${f.k}` }),
        ans: f.c,
        wrong: [f.b, (per - f.a) / 2, per - f.a, f.m * 2].filter(isInt),
        sol: [`$|AB| + |AC| = ${per} - ${f.a} = ${f.b + f.c}$`, `Teorem: $\\frac{|AB|}{|AC|} = \\frac{${f.m}}{${f.k}}$${gcd(f.m, f.k) > 1 ? ` $= \\frac{${f.p}}{${f.q}}$` : ''}`, `$|AB| = ${f.p}t$, $|AC| = ${f.q}t$: $${f.p + f.q}t = ${f.b + f.c}$, $t = ${f.u}$`, `$|AB| = ${f.p} \\cdot ${f.u} = ${f.c}$`],
      });
    },
    // outer bisector theorem
    (r, lv) => {
      if (lv === 3) {
        const p = r.int(1, 3);
        const q = p + 1;
        const s = r.int(1, 3);
        const bd = p * s;
        const dc = q * s;
        const eb = p * (p + q) * s;
        return numQ({
          text: `$ABC$ üçgeninde $[AD]$ iç açıortay, $[AE]$ dış açıortaydır ($E$, $BC$ doğrusu üzerinde ve $B$ tarafında). $|BD| = ${bd}$, $|DC| = ${dc}$ ise $|EB|$ kaçtır?`,
          viz: {
            t: 'geo',
            pts: { E: [0, 0], B: [eb, 0], D: [eb + bd, 0], C: [eb + bd + dc, 0], A: [eb + bd * 0.6, (bd + dc) * 0.9] },
            polys: ['ABC'],
            segs: [{ s: 'EB', label: 'x', dash: true }, { s: 'BD', label: `${bd}` }, { s: 'DC', label: `${dc}` }, { s: 'AD', tone: 'info' }, { s: 'AE', tone: 'info' }],
            note: 'Şekil ölçekli değildir.',
          },
          ans: eb,
          wrong: [eb + bd + dc, bd + dc, (bd * bd) / dc, dc * p].filter(isInt),
          sol: [`İç teorem: $\\frac{|AB|}{|AC|} = \\frac{${bd}}{${dc}}$`, `Dış teorem: $\\frac{|EB|}{|EC|} = \\frac{${bd}}{${dc}}$`, `$|EC| = x + ${bd + dc}$: $\\frac{x}{x + ${bd + dc}} = \\frac{${bd}}{${dc}}$`, `$${dc}x = ${bd}x + ${bd * (bd + dc)}$, yani $${dc - bd}x = ${bd * (bd + dc)}$`, `$x = ${eb}$`],
        });
      }
      // c = p·u < b = q·u; E beyond B: |EB| = a·p / (q − p)
      for (;;) {
        const [p, q] = r.pick([
          [1, 2],
          [2, 3],
          [3, 4],
          [1, 3],
          [3, 5],
        ] as const);
        const u = r.int(2, 4);
        const a = r.int(q - p, (q + p) * u - 1);
        const c = p * u;
        const b = q * u;
        if (!(a > b - c && a < b + c)) continue;
        const eb = (a * p) / (q - p);
        const bd = (a * p) / (p + q);
        if (!isInt(eb)) continue;
        if (lv === 2 && !isInt(bd)) continue;
        const { A, B, C } = tri(a, b, c);
        const E: P = [-eb, 0];
        const D = along(B, C, p / (p + q));
        const viz: Geo = {
          t: 'geo',
          pts: { A, B, C, E, D },
          polys: ['ABC'],
          segs: [{ s: 'EB', label: lv === 1 ? 'x' : undefined, dash: true }, { s: 'AE', tone: 'info' }, { s: 'AB', label: `${c}` }, { s: 'CA', label: `${b}` }, { s: 'CB', label: `${a}` }, ...(lv === 2 ? [{ s: 'AD', tone: 'info' as const }] : [])],
        };
        if (lv === 1)
          return numQ({
            text: `$ABC$ üçgeninde $[AE]$, $A$ köşesindeki dış açının açıortayıdır. $|AB| = ${c}$, $|AC| = ${b}$, $|BC| = ${a}$ ise $|EB|$ kaçtır?`,
            viz,
            ans: eb,
            wrong: [eb + a, (a * p) / (p + q), (a * q) / (p + q), a].filter(isInt),
            sol: ['Dış açıortay teoremi: $\\frac{|EB|}{|EC|} = \\frac{|AB|}{|AC|}$', `$|EC| = x + ${a}$: $\\frac{x}{x + ${a}} = \\frac{${c}}{${b}}$`, `$${b}x = ${c}x + ${a * c}$, yani $${b - c}x = ${a * c}$`, `$x = ${eb}$`],
          });
        return numQ({
          text: `$ABC$ üçgeninde $[AD]$ iç açıortay, $[AE]$ dış açıortaydır. $|AB| = ${c}$, $|AC| = ${b}$, $|BC| = ${a}$ ise $|DE|$ kaçtır?`,
          viz: { ...viz, segs: [...(viz.segs ?? []), { s: 'ED', label: 'x', tone: 'warn' }] },
          ans: eb + bd,
          wrong: [eb, eb - bd, eb + a, bd + a].filter(isInt),
          sol: [`İç: $\\frac{|BD|}{|DC|} = \\frac{${c}}{${b}}$, toplam ${a}: $|BD| = ${tex(bd)}$`, `Dış: $\\frac{|EB|}{|EB| + ${a}} = \\frac{${c}}{${b}}$, buradan $|EB| = ${eb}$`, `$E$ ile $D$, $B$\'nin iki yanında: $|DE| = ${eb} + ${tex(bd)} = ${tex(eb + bd)}$`],
        });
      }
    },
    // distance from the bisector, length of the bisector
    (r, lv) => {
      if (lv === 1) {
        const d = r.int(2, 9);
        const right = r.bool();
        const n = right ? 2 * d * d : 4 * d * d;
        return rootQ({
          text: `$A$ açısı $${right ? 90 : 60}^\\circ$. $P$ noktası bu açının açıortayı üzerinde ve kollara uzaklığı $${d}$ birim. $|AP|$ kaç birimdir?`,
          viz: armViz(right ? 45 : 30, 5, { h: `${d}`, ap: '?', ang: right ? '90°' : '60°' }),
          n,
          wrong: right ? [d * d, 3 * d * d, 4 * d * d] : [d * d, 3 * d * d, 2 * d * d],
          sol: [`Açıortay açıyı ikiye böler: $AHP$ üçgeninde $A$\'daki açı $${right ? 45 : 30}^\\circ$.`, right ? `$45$-$45$-$90$ üçgeni: $|AH| = |PH| = ${d}$` : `$30^\\circ$ karşısı hipotenüsün yarısıdır: $|PH| = \\frac{|AP|}{2}$`, `$|AP| = ${sqrtTex(n)}$`],
        });
      }
      const f = bisFamily(r);
      const n = f.p * f.q * (f.u * f.u - f.s * f.s);
      const bc = f.b * f.c;
      const mk = f.m * f.k;
      if (lv === 2)
        return rootQ({
          text: `$[AD]$ açıortaydır. $|AB| = ${f.c}$, $|AC| = ${f.b}$, $|BD| = ${f.m}$, $|DC| = ${f.k}$ ise $|AD|$ kaçtır? ($n^2 = |AB| \\cdot |AC| - |BD| \\cdot |DC|$)`,
          viz: bisViz(f.a, f.b, f.c, { ab: `${f.c}`, ac: `${f.b}`, bd: `${f.m}`, dc: `${f.k}` }),
          n,
          wrong: [bc + mk, bc, bc - f.m * f.m, f.b * f.b - mk],
          sol: [`$n^2 = ${f.c} \\cdot ${f.b} - ${f.m} \\cdot ${f.k}$`, `$n^2 = ${bc} - ${mk} = ${n}$`, `$n = ${sqrtTex(n)}$`],
        });
      return rootQ({
        text: `$ABC$ üçgeninde $|AB| = ${f.c}$, $|AC| = ${f.b}$, $|BC| = ${f.a}$. $A$ köşesinden çizilen iç açıortayın uzunluğu kaçtır?`,
        viz: bisViz(f.a, f.b, f.c, { ab: `${f.c}`, ac: `${f.b}` }),
        n,
        wrong: [bc + mk, bc, bc - (f.a * f.a) / 4, bc - f.m * f.m],
        sol: [`Önce parçalar: $\\frac{|BD|}{|DC|} = \\frac{${f.c}}{${f.b}}$, toplam $${f.a}$`, `$|BD| = ${f.m}$, $|DC| = ${f.k}$`, `$n^2 = ${f.c} \\cdot ${f.b} - ${f.m} \\cdot ${f.k} = ${bc} - ${mk} = ${n}$`, `$n = ${sqrtTex(n)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Kenarortay ve ağırlık merkezi
/** whole-number triangles (a, b, c) whose median to a is a whole number V: 2b² + 2c² − a² = 4V² */
const APOL: { a: number; b: number; c: number; V: number }[] = [];
for (let a = 2; a <= 16; a++)
  for (let b = 2; b <= 15; b++)
    for (let c = b + 1; c <= 16; c++) {
      if (a >= b + c || c >= a + b) continue;
      const q = 2 * b * b + 2 * c * c - a * a;
      const V = Math.round(Math.sqrt(q) / 2);
      if (4 * V * V === q && V > 0) APOL.push({ a, b, c, V });
    }

/** triangle a, b, c with the median from A to the midpoint D of BC */
const medViz = (a: number, b: number, c: number, lab: { ab?: string; ac?: string; bc?: string; ad?: string } = {}, note?: string): Geo => {
  const { A, B, C } = tri(a, b, c);
  const D = mid(B, C);
  return {
    t: 'geo',
    pts: { A, B, C, D },
    polys: ['ABC'],
    segs: [{ s: 'AD', tone: 'info', label: lab.ad }, { s: 'BD', tick: 1 }, { s: 'DC', tick: 1 }, ...(lab.ab ? [{ s: 'AB', label: lab.ab }] : []), ...(lab.ac ? [{ s: 'CA', label: lab.ac }] : []), ...(lab.bc ? [{ s: 'CB', label: lab.bc }] : [])],
    note,
  };
};
/** a triangle with its three medians and the centroid G; D, E, F are the midpoints of BC, CA, AB */
const gViz = (A: P, B: P, C: P, segLab: Record<string, string> = {}): Geo => {
  const D = mid(B, C);
  const E = mid(C, A);
  const F = mid(A, B);
  const G = centroid(A, B, C);
  const seg = (s: string) => ({ s, label: segLab[s], tone: segLab[s] ? undefined : ('info' as const) });
  return { t: 'geo', pts: { A, B, C, D, E, F, G }, polys: ['ABC'], segs: [seg('AG'), seg('GD'), seg('BG'), seg('GE'), seg('CG'), seg('GF')] };
};
/** right angle at A: A at the origin, AB up, AC to the right; D the midpoint of BC */
const rightMed = (ab: number, ac: number, lab: { ab?: string; ac?: string; ad?: string; bc?: string } = {}, extra: Partial<Geo> = {}): Geo => {
  const A: P = [0, 0];
  const B: P = [0, ab];
  const C: P = [ac, 0];
  return {
    t: 'geo',
    pts: { A, B, C, D: mid(B, C) },
    polys: ['ABC'],
    segs: [{ s: 'AD', tone: 'info', label: lab.ad }, ...(lab.ab ? [{ s: 'AB', label: lab.ab }] : []), ...(lab.ac ? [{ s: 'CA', label: lab.ac }] : []), ...(lab.bc ? [{ s: 'BC', label: lab.bc }] : [])],
    rights: ['BAC'],
    ...extra,
  };
};

const kenarortay: Lesson = {
  id: 'geo-kenarortay',
  goal: 'Kenarortay, ağırlık merkezi ve 2 : 1 oranı, kenarortay teoremi ve dik üçgende hipotenüse ait kenarortay ile uzunluk bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Üçgen bir kartonu tek parmağının ucunda dengede tutmak istiyorsun. Parmağını bir kenara yakın koyarsan karton öbür yana devrilir.\n\nDenge noktası nerededir? Onu cetvelle bulabilir misin?',
      viz: { t: 'geo', pts: { A: [1.5, 4], B: [0, 0], C: [6, 0] }, polys: [{ p: 'ABC', fill: 'acc' }], texts: [{ at: [2.5, 1.33], s: '?' }] },
    },
    {
      k: 'explain',
      text: 'Bir köşeyi karşı kenarın **orta noktasına** birleştiren doğru parçasına **kenarortay** denir.\n\n$A$ köşesinden çizilen kenarortay $V_a$ ile gösterilir ("ve a" diye okunur). $D$ orta nokta olduğu için $|BD| = |DC|$.',
      viz: medViz(7, 5, 6, { ad: 'Va' }),
      rule: 'Kenarortay, köşeyi karşı kenarın orta noktasına birleştirir; o kenarı iki eş parçaya böler.',
    },
    {
      k: 'explain',
      text: 'Üç kenarortayı birlikte çiz. Hep **tek bir noktada** kesişirler. Bu noktaya **ağırlık merkezi** denir: $G$. Kartonun denge noktası budur.\n\nSürgüyle $A$\'yı kaydır. $|AG|$ her zaman $|GD|$\'nin 2 katıdır.',
      viz: {
        t: 'dyn',
        param: { label: 'A noktasının yeri', min: -1, max: 7, step: 0.5, value: 2 },
        view: (v) => gViz([v, 4.5], [0, 0], [6, 0]),
        caption: (v) => {
          const A: P = [v, 4.5];
          const gd = Math.round((dist(A, [3, 0]) / 3) * 100) / 100;
          return `$|GD| \\approx ${tex(gd)}$ ve $|AG| \\approx ${tex(2 * gd)}$: oran $2 : 1$`;
        },
      },
      rule: 'Üç kenarortay ağırlık merkezi $G$\'de kesişir. $G$ her kenarortayı köşeden başlayarak $2 : 1$ oranında böler.',
    },
    {
      k: 'quiz',
      text: '$G$, $ABC$ üçgeninin ağırlık merkezi. $[AD]$ kenarortay ve $|AD| = 12$. $|AG|$ kaçtır?',
      viz: gViz([2, 5], [0, 0], [7, 0], { AG: '?' }),
      options: ['$4$', '$6$', '$8$', '$9$', '$3$'],
      answer: 2,
      why: '$|AG| : |GD| = 2 : 1$. Kenarortay $3$ parçadır, her parça $12 : 3 = 4$. $|AG| = 2 \\cdot 4 = 8$. $6$ diyen yarıya bölmüştür; $4$ ise $|GD|$\'dir.',
    },
    {
      k: 'explain',
      tag: 'neden',
      text: 'Neden $2 : 1$? Üç köşeye eşit ağırlıkta birer bilye koy. $B$ ile $C$\'deki iki bilye, ortalarındaki $D$ noktasında duran 2 kat ağır bir bilye gibi davranır.\n\nArtık $A$\'da 1 birim, $D$\'de 2 birim ağırlık var. Tahterevalli ağır tarafa yakın dengelenir: $|AG| = 2|GD|$.',
      viz: { t: 'geo', pts: { A: [1.5, 4.5], D: [3, 0], G: [2.5, 1.5], B: [0, 0], C: [6, 0] }, polys: [{ p: 'ABC', dash: true }], segs: [{ s: 'AG', label: '2k' }, { s: 'GD', label: 'k' }] },
    },
    {
      k: 'example',
      text: '$G$ ağırlık merkezi, $[BE]$ kenarortay ve $|BG| = 10$. $|GE|$ ve $|BE|$ kaçtır?',
      viz: gViz([2, 5], [0, 0], [7, 0], { BG: '10', GE: '?' }),
      lines: ['$G$, kenarortayı köşeden $2 : 1$ böler: $|BG| = 2k$, $|GE| = k$', '$2k = 10$, yani $k = 5$', '$|GE| = 5$', '$|BE| = 10 + 5 = 15$'],
    },
    {
      k: 'explain',
      text: '**Kenarortay teoremi**: $b^2 + c^2 = 2V_a^2 + \\frac{a^2}{2}$\n\nNeden? $A$\'dan $BC$\'ye dikme in; $|AH| = h$, $|DH| = x$. Pisagor: $c^2 = h^2 + (\\frac{a}{2} + x)^2$ ve $b^2 = h^2 + (\\frac{a}{2} - x)^2$. Topla: $x$\'li çarpımlar sadeleşir, $h^2 + x^2 = V_a^2$ kalır.',
      viz: (() => {
        const { A, B, C } = tri(8, 5, 7);
        return { t: 'geo', pts: { A, B, C, D: mid(B, C), H: foot(A, B, C) }, polys: ['ABC'], segs: [{ s: 'AD', tone: 'info', label: 'Va' }, { s: 'AH', dash: true, label: 'h' }, { s: 'HD', label: 'x' }], rights: ['AHC'] } satisfies Geo;
      })(),
      rule: 'Kenarortay teoremi: $|AB|^2 + |AC|^2 = 2|AD|^2 + \\frac{|BC|^2}{2}$ ($D$, $[BC]$\'nin orta noktası).',
    },
    {
      k: 'input',
      text: '$[AD]$ kenarortay, $|AD| = 5$ ve $|BC| = 8$. $|AB|^2 + |AC|^2$ kaçtır?',
      viz: medViz(8, 7, 9, { ad: '5', bc: '8' }, 'Şekil ölçekli değildir.'),
      answer: 82,
      hints: ['Kenarortay teoremini yaz: $b^2 + c^2 = 2V_a^2 + \\frac{a^2}{2}$', '$2 \\cdot 5^2 = 50$ ve $\\frac{8^2}{2} = 32$'],
      solution: '$|AB|^2 + |AC|^2 = 2 \\cdot 25 + \\frac{64}{2} = 50 + 32 = 82$.',
    },
    {
      k: 'explain',
      text: '$A$ açısı dik olsun. Üçgeni bir dikdörtgene tamamla. Dikdörtgenin köşegenleri eşittir ve birbirini ortalar. Kesişme noktası $[BC]$\'nin orta noktası $D$\'dir.\n\nBu yüzden $|DA| = |DB| = |DC|$: hipotenüse ait kenarortay hipotenüsün yarısıdır.',
      viz: rightMed(3, 4, {}, { pts: { A: [0, 0], B: [0, 3], C: [4, 0], D: [2, 1.5], K: [4, 3] }, segs: [{ s: 'AD', tick: 1 }, { s: 'BD', tick: 1 }, { s: 'DC', tick: 1 }, { s: 'BK', dash: true }, { s: 'KC', dash: true }, { s: 'DK', dash: true }], hide: ['K'] }),
      rule: 'Dik üçgende hipotenüse ait kenarortay hipotenüsün yarısıdır: $|AD| = \\frac{|BC|}{2}$.',
    },
    {
      k: 'quiz',
      text: '$ABC$ dik üçgeninde $A$ açısı dik, $|AB| = 6$, $|AC| = 8$. $[AD]$ hipotenüse ait kenarortay ise $|AD|$ kaçtır?',
      viz: rightMed(6, 8, { ab: '6', ac: '8', ad: '?' }),
      options: ['$5$', '$10$', '$7$', '$4{,}8$', '$4$'],
      answer: 0,
      why: 'Pisagor: $|BC| = \\sqrt{36 + 64} = 10$. Hipotenüse ait kenarortay yarısıdır: $5$. $4{,}8$, hipotenüse ait **yüksekliktir**; kenarortayla karıştırma.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 250 dolayı',
      who: 'Arşimet',
      text: 'Arşimet, kaldıraçları ve denge noktalarını inceledi. *Düzlemlerin Dengesi* adlı eserinde üçgenin ağırlık merkezinin kenarortaylar üzerinde olduğunu gösterdi.\n\nKenarortay teoremi ise bugün çoğu kitapta Pergeli Apollonius\'un adıyla anılır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Vinç bir yükü ağırlık merkezinin tam üstünden kaldırır; yoksa yük havada döner.\n- Üç ayaklı bir sehpanın üçgen tablası, ağırlık merkezi ayakların arasında kaldıkça devrilmez.\n- Uçak yüklenirken ağırlık merkezi hesaplanır; yük bir yana yığılmaz.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Kenarortaylar $G$\'de kesişir; $G$ kenarortayı köşeden $2 : 1$ böler.\n- $b^2 + c^2 = 2V_a^2 + \\frac{a^2}{2}$\n- Dik üçgende hipotenüse ait kenarortay $= \\frac{\\text{hipotenüs}}{2}$.\n\nKarıştırma: **kenarortay** kenarı ikiye böler; **yükseklik** kenara diktir.',
    },
  ],
  gens: [
    // centroid 2 : 1
    (r, lv) => {
      const A: P = [r.int(1, 3), 5];
      const B: P = [0, 0];
      const C: P = [7, 0];
      if (lv === 1) {
        const k = r.int(2, 9);
        const askAG = r.bool();
        return numQ({
          text: `$G$, $ABC$ üçgeninin ağırlık merkezi ve $[AD]$ kenarortaydır. $|AD| = ${3 * k}$ ise $|${askAG ? 'AG' : 'GD'}|$ kaçtır?`,
          viz: gViz(A, B, C, askAG ? { AG: '?' } : { GD: '?' }),
          ans: askAG ? 2 * k : k,
          wrong: askAG ? [k, (3 * k) / 2, 3 * k] : [2 * k, (3 * k) / 2, 3 * k],
          sol: ['$G$ kenarortayı köşeden $2 : 1$ böler: $|AG| = 2t$, $|GD| = t$', `$3t = ${3 * k}$, yani $t = ${k}$`, `$|${askAG ? 'AG' : 'GD'}| = ${askAG ? 2 * k : k}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(2, 8);
        const j = r.int(2, 8);
        return numQ({
          text: `$G$ ağırlık merkezi; $[AD]$ ve $[BE]$ kenarortaydır. $|AG| = ${2 * k}$ ve $|GE| = ${j}$ ise $|AD| + |BE|$ kaçtır?`,
          viz: gViz(A, B, C, { AG: `${2 * k}`, GE: `${j}` }),
          ans: 3 * k + 3 * j,
          wrong: [2 * k + 2 * j, 3 * k + (3 * j) / 2, 2 * k + j, 3 * k + 2 * j].filter(isInt),
          sol: [`$|AG| = 2|GD|$: $|GD| = ${k}$, $|AD| = ${3 * k}$`, `$|BG| = 2|GE| = ${2 * j}$, $|BE| = ${3 * j}$`, `Toplam: $${3 * k} + ${3 * j} = ${3 * k + 3 * j}$`],
        });
      }
      const [x, y, z] = r.pick(TRIPLES.filter((t) => t[2] <= 17));
      const m = 3;
      const ab = x * m;
      const ac = y * m;
      const bc = z * m;
      return numQ({
        text: `$ABC$ dik üçgeninde $A$ açısı dik, $|AB| = ${ab}$, $|AC| = ${ac}$. $G$ ağırlık merkezi ise $|AG|$ kaçtır?`,
        viz: rightMed(x, y, { ab: `${ab}`, ac: `${ac}` }, { pts: { A: [0, 0], B: [0, x], C: [y, 0], D: [y / 2, x / 2], G: [y / 3, x / 3] }, segs: [{ s: 'AG', label: '?' }, { s: 'GD', tone: 'info' }] }),
        ans: bc / 3,
        wrong: [bc / 2, bc / 6, (2 * bc) / 3, (ab + ac) / 3].filter(isInt),
        sol: [`Pisagor: $|BC| = \\sqrt{${ab * ab} + ${ac * ac}} = ${bc}$`, `Hipotenüse ait kenarortay: $|AD| = \\frac{${bc}}{2} = ${tex(bc / 2)}$`, `$G$, $[AD]$\'yi $2 : 1$ böler: $|AG| = \\frac{2}{3} \\cdot ${tex(bc / 2)} = ${tex(bc / 3)}$`],
      });
    },
    // median theorem
    (r, lv) => {
      if (lv === 1) {
        const t = r.pick(APOL);
        return numQ({
          text: `$ABC$ üçgeninde $|AB| = ${t.b}$, $|AC| = ${t.c}$, $|BC| = ${t.a}$. $[AD]$ kenarortay ise $|AD|$ kaçtır?`,
          viz: medViz(t.a, t.c, t.b, { ab: `${t.b}`, ac: `${t.c}`, bc: `${t.a}`, ad: '?' }),
          ans: t.V,
          wrong: [t.a / 2, (t.b + t.c) / 2, Math.sqrt((t.b * t.b + t.c * t.c - t.a * t.a) / 2), t.V * 2].filter((w) => isInt(w) && w > 0),
          sol: ['$b^2 + c^2 = 2V_a^2 + \\frac{a^2}{2}$', `$${t.b * t.b} + ${t.c * t.c} = 2V_a^2 + ${tex((t.a * t.a) / 2)}$`, `$2V_a^2 = ${tex(t.b * t.b + t.c * t.c - (t.a * t.a) / 2)}$, $V_a^2 = ${t.V * t.V}$`, `$V_a = ${t.V}$`],
        });
      }
      if (lv === 2) {
        const t = r.pick(APOL.filter((x) => x.a % 2 === 0));
        const c2 = t.c * t.c;
        return rootQ({
          text: `$[AD]$ kenarortaydır. $|AD| = ${t.V}$, $|BC| = ${t.a}$, $|AB| = ${t.b}$ ise $|AC|$ kaçtır?`,
          viz: medViz(t.a, t.c, t.b, { ab: `${t.b}`, ac: '?', bc: `${t.a}`, ad: `${t.V}` }),
          n: c2,
          wrong: [2 * t.V * t.V + t.a * t.a - t.b * t.b, t.V * t.V + (t.a * t.a) / 4 - t.b * t.b + 2 * t.b * t.b, 2 * t.V * t.V - t.b * t.b + t.a * t.a * 2, c2 - (t.a * t.a) / 2],
          sol: [`$|AB|^2 + |AC|^2 = 2|AD|^2 + \\frac{|BC|^2}{2}$`, `$${t.b * t.b} + x^2 = ${2 * t.V * t.V} + ${(t.a * t.a) / 2}$`, `$x^2 = ${2 * t.V * t.V + (t.a * t.a) / 2 - t.b * t.b}$, $x = ${sqrtTex(c2)}$`],
        });
      }
      const t = r.pick(APOL);
      return fracQ({
        text: `$ABC$ üçgeninde $|AB| = ${t.b}$, $|AC| = ${t.c}$, $|BC| = ${t.a}$. $G$ ağırlık merkezi ise $|AG|$ kaçtır?`,
        viz: (() => {
          const v = medViz(t.a, t.c, t.b, { ab: `${t.b}`, ac: `${t.c}`, bc: `${t.a}` });
          const G = along(v.pts.A, v.pts.D, 2 / 3);
          return { ...v, pts: { ...v.pts, G }, segs: [{ s: 'AG', label: '?' }, ...(v.segs ?? []).slice(1)] };
        })(),
        ans: [2 * t.V, 3],
        wrong: [
          [t.V, 1],
          [t.V, 3],
          [t.V, 2],
          [4 * t.V, 3],
        ],
        sol: [`Kenarortay teoremi: $2V_a^2 = ${t.b * t.b} + ${t.c * t.c} - \\frac{${t.a * t.a}}{2}$`, `$V_a^2 = ${t.V * t.V}$, yani $|AD| = ${t.V}$`, `$|AG| = \\frac{2}{3} \\cdot ${t.V} = ${fr(2 * t.V, 3)}$`],
      });
    },
    // median to the hypotenuse
    (r, lv) => {
      if (lv === 3) {
        const c = r.pick([20, 25, 35, 40, 50, 55, 65, 70, 75]);
        const askB = r.bool();
        const B: P = [0, 4];
        const C: P = [4 / Math.tan(c * RAD), 0];
        const viz: Geo = { t: 'geo', pts: { A: [0, 0], B, C, D: mid(B, C) }, polys: ['ABC'], segs: [{ s: 'AD', tone: 'info' }, { s: 'BD', tick: 1 }, { s: 'DC', tick: 1 }], rights: ['BAC'], angles: [{ a: 'ACB', label: `${c}°` }, { a: askB ? 'ADB' : 'BAD', label: 'x' }] };
        const ans = askB ? 2 * c : 90 - c;
        return numQ({
          text: `$ABC$ dik üçgeninde $A$ açısı dik, $D$ noktası $[BC]$\'nin orta noktasıdır. $m(\\widehat{ACB}) = ${c}^\\circ$ ise $m(\\widehat{${askB ? 'ADB' : 'BAD'}}) = x$ kaç derecedir?`,
          viz,
          ans,
          wrong: askB ? [c, 180 - 2 * c, 90 - c, 90 + c] : [c, 2 * c, 180 - 2 * c, 90 + c],
          fmt: DEG,
          sol: ['Hipotenüse ait kenarortay: $|DA| = |DB| = |DC|$', askB ? `$DAC$ ikizkenar: $m(\\widehat{DAC}) = ${c}^\\circ$` : `$DAB$ ikizkenar: $m(\\widehat{BAD}) = m(\\widehat{ABC})$`, askB ? `$\\widehat{ADB}$, $DAC$ üçgeninin dış açısı: $${c} + ${c} = ${2 * c}^\\circ$` : `$m(\\widehat{ABC}) = 90^\\circ - ${c}^\\circ = ${90 - c}^\\circ$`, `$x = ${ans}^\\circ$`],
        });
      }
      const [x, y, z] = r.pick(TRIPLES);
      const m = r.int(1, 2);
      const ab = x * m;
      const ac = y * m;
      const bc = z * m;
      if (lv === 1)
        return numQ({
          text: `$ABC$ dik üçgeninde $A$ açısı dik, $|AB| = ${ab}$, $|AC| = ${ac}$. $[AD]$ hipotenüse ait kenarortay ise $|AD|$ kaçtır?`,
          viz: rightMed(x, y, { ab: `${ab}`, ac: `${ac}`, ad: '?' }),
          ans: bc / 2,
          wrong: [bc, (ab * ac) / bc, (ab + ac) / 2, bc / 4].filter((w) => isInt(w * 10)),
          sol: [`Pisagor: $|BC| = \\sqrt{${ab * ab} + ${ac * ac}} = ${bc}$`, `Hipotenüse ait kenarortay hipotenüsün yarısı: $|AD| = ${tex(bc / 2)}$`],
        });
      return numQ({
        text: `$ABC$ dik üçgeninde $A$ açısı dik, $[AD]$ hipotenüse ait kenarortaydır. $|AD| = ${tex(bc / 2)}$ ve $|AB| = ${ab}$ ise $|AC|$ kaçtır?`,
        viz: rightMed(x, y, { ab: `${ab}`, ac: '?', ad: tex(bc / 2).replace('{,}', ',') }),
        ans: ac,
        wrong: [Math.sqrt((bc / 2) ** 2 - ab * ab), bc / 2 + ab, bc - ab, bc].filter((w) => isInt(w) && w > 0),
        sol: [`$|BC| = 2|AD| = ${bc}$`, `Pisagor: $|AC|^2 = ${bc * bc} - ${ab * ab} = ${ac * ac}$`, `$|AC| = ${ac}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Yükseklik ve orta dikme
/** a triangle with |BC| = a on the base, the height ha from A, |CA| = b (ha < b); D, E: feet of the heights from A and B */
const hViz = (a: number, ha: number, b: number, lab: { a?: string; ha?: string; b?: string; hb?: string }): Geo => {
  const A = pt(a - Math.sqrt(b * b - ha * ha), ha);
  const B: P = [0, 0];
  const C: P = [a, 0];
  const D = foot(A, B, C);
  const E = foot(B, C, A);
  const extra: Geo['segs'] = D[0] < 0 ? [{ s: 'DB', dash: true }] : [];
  return {
    t: 'geo',
    pts: { A, B, C, D, E },
    polys: ['ABC'],
    segs: [...extra, { s: 'AD', dash: true, label: lab.ha }, { s: 'BE', dash: true, label: lab.hb }, ...(lab.a ? [{ s: 'CB', label: lab.a }] : []), ...(lab.b ? [{ s: 'CA', label: lab.b }] : [])],
    rights: ['ADC', 'BEC'],
  };
};

const yukseklik: Lesson = {
  id: 'geo-yukseklik',
  goal: 'Yükseklik, diklik merkezi, orta dikme ve çevrel çemberin merkezini tanır; a · h_a = b · h_b bağıntısıyla uzunluk ve açı bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir çatının yüksekliğini ölçeceksin. Metreyi tepeden yere eğik mi tutarsın, dik mi?\n\nEğik tutarsan sayı büyür ve her eğimde başka çıkar. Tek doğru sayı **dik** ölçüdür: bir noktadan bir doğruya en kısa yol diktir.',
      viz: { t: 'geo', pts: { A: [3, 3.5], B: [0, 0], C: [6, 0], D: [3, 0], K: [4.8, 0] }, polys: ['ABC'], segs: [{ s: 'AD', label: 'en kısa', tone: 'ok' }, { s: 'AK', dash: true, tone: 'err' }], rights: ['ADC'], hide: ['K'] },
    },
    {
      k: 'explain',
      text: 'Bir köşeden karşı kenara (veya uzantısına) inilen dik doğru parçasına **yükseklik** denir: $h_a$ ("h a" diye okunur).\n\nSürgüyle $A$\'yı kaydır. $B$ veya $C$ açısı geniş olunca dikmenin ayağı $H$, $[BC]$\'nin dışına düşer.',
      viz: {
        t: 'dyn',
        param: { label: 'A noktasının yeri', min: -3, max: 9, value: 2 },
        view: (v) => ({
          t: 'geo',
          pts: { A: [v, 3], B: [0, 0], C: [6, 0], H: [v, 0] },
          polys: ['ABC'],
          segs: [{ s: 'AH', dash: true, label: 'ha' }, ...(v < 0 ? [{ s: 'HB', dash: true }] : v > 6 ? [{ s: 'CH', dash: true }] : [])],
          rights: v === 6 ? ['AHB'] : ['AHC'],
          hide: v === 0 || v === 6 ? ['H'] : [],
        }),
        caption: (v) => (v < 0 ? '$B$ açısı geniş: $h_a$ dışarıya, $BC$\'nin uzantısına düşer.' : v === 0 ? '$B$ açısı dik: $h_a$, $[AB]$ kenarının kendisidir.' : v < 6 ? '$B$ ve $C$ dar: $H$, $[BC]$ üzerindedir.' : v === 6 ? '$C$ açısı dik: $h_a$, $[AC]$ kenarının kendisidir.' : '$C$ açısı geniş: $h_a$ dışarıya düşer.'),
      },
      rule: 'Yükseklik, köşeden karşı kenara (veya uzantısına) dik inen doğru parçasıdır. Geniş açılı üçgende iki yükseklik dışarı düşer.',
    },
    {
      k: 'quiz',
      text: '$ABC$ üçgeninde $A$ açısı dik. $C$ köşesinden $[AB]$ kenarına ait yükseklik hangisidir?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [0, 3], C: [4, 0] }, polys: ['ABC'], rights: ['BAC'] },
      options: ['$[CB]$', '$[CA]$', '$[AB]$', 'Üçgenin dışına düşer'],
      answer: 1,
      why: '$C$\'den $AB$ doğrusuna dik inen parça arıyoruz. $[CA]$ zaten $[AB]$\'ye diktir. Dik üçgende iki dik kenar birbirinin yüksekliğidir.',
    },
    {
      k: 'explain',
      text: 'Üç yüksekliği (gerekirse uzantılarını) çiz. Hep tek bir noktada kesişirler: **diklik merkezi**, $H$.\n\n$H$ dar açılı üçgende içte, dik üçgende dik köşede, geniş açılı üçgende dışta olur.',
      viz: (() => {
        const A: P = [2, 5];
        const B: P = [0, 0];
        const C: P = [6, 0];
        return { t: 'geo', pts: { A, B, C, D: foot(A, B, C), E: foot(B, C, A), F: foot(C, A, B), H: orthocenter(A, B, C) }, polys: ['ABC'], segs: [{ s: 'AD', dash: true }, { s: 'BE', dash: true }, { s: 'CF', dash: true }], rights: ['ADC', 'BEC'], hide: ['D', 'E', 'F'] } satisfies Geo;
      })(),
      rule: 'Üç yükseklik diklik merkezi $H$\'de kesişir. Dar açılı üçgende $H$ içte, dik üçgende dik köşede, geniş açılı üçgende dıştadır.',
    },
    {
      k: 'explain',
      text: 'Bir üçgenin alanını hangi kenarı taban seçersen seç aynı bulursun: $\\frac{a \\cdot h_a}{2} = \\frac{b \\cdot h_b}{2}$.\n\nAlan tek bir sayıdır; bu yüzden kenar ile ona ait yüksekliğin çarpımı hep aynıdır. Kısa kenara ait yükseklik uzun olur.',
      viz: hViz(7, 4.5, 5.6, { ha: 'ha', hb: 'hb', a: 'a', b: 'b' }),
      rule: '$a \\cdot h_a = b \\cdot h_b = c \\cdot h_c = 2 \\cdot A(ABC)$',
    },
    {
      k: 'example',
      text: '$|BC| = 12$, $h_a = 5$ ve $|AC| = 10$. $B$\'den $[AC]$\'ye inen yükseklik $h_b$ kaçtır?',
      viz: hViz(12, 5, 10, { a: '12', ha: '5', b: '10', hb: '?' }),
      lines: ['Alan iki yoldan aynı: $a \\cdot h_a = b \\cdot h_b$', '$12 \\cdot 5 = 10 \\cdot h_b$', '$60 = 10 \\cdot h_b$, yani $h_b = 6$', 'Kontrol: iki yoldan alan $30$ çıkar.'],
    },
    {
      k: 'input',
      text: '$|BC| = 15$, $h_a = 8$ ve $|AC| = 12$. $h_b$ kaçtır?',
      viz: hViz(15, 8, 12, { a: '15', ha: '8', b: '12', hb: '?' }),
      answer: 10,
      hints: ['Aynı alanı iki tabanla yaz: $a \\cdot h_a = b \\cdot h_b$', '$15 \\cdot 8 = 12 \\cdot h_b$'],
      solution: '$15 \\cdot 8 = 120 = 12 \\cdot h_b$, yani $h_b = 10$.',
    },
    {
      k: 'explain',
      text: 'Bir kenarın orta noktası $M$\'den o kenara çizilen dik doğruya **orta dikme** denir.\n\nÜzerindeki her $P$ noktası kenarın iki ucuna eşit uzaktır. Neden? Pisagor: $|PA|^2 = |PM|^2 + |AM|^2$ ve $|PB|^2 = |PM|^2 + |MB|^2$. $|AM| = |MB|$ olduğu için $|PA| = |PB|$.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [6, 0], M: [3, 0], P: [3, 3.5], Q: [3, 5], R: [3, -1] }, segs: ['AB', { s: 'AM', tick: 1 }, { s: 'MB', tick: 1 }, { s: 'PA', tick: 2 }, { s: 'PB', tick: 2 }, { s: 'QR', dash: true, tone: 'info' }], rights: ['BMP'], hide: ['Q', 'R'] },
      rule: 'Orta dikme üzerindeki her nokta, kenarın iki ucuna eşit uzaklıktadır.',
    },
    {
      k: 'explain',
      text: 'Üç kenarın orta dikmeleri tek noktada kesişir: $O$. $O$ üç köşeye eşit uzaktır: $|OA| = |OB| = |OC| = R$.\n\n$O$ merkezli, $R$ yarıçaplı çember üç köşeden geçer: **çevrel çember**. Dik üçgende $O$, hipotenüsün orta noktasıdır.',
      viz: (() => {
        const A: P = [1.5, 4.5];
        const B: P = [0, 0];
        const C: P = [6, 0];
        return { t: 'geo', pts: { A, B, C, O: circumcenter(A, B, C) }, polys: ['ABC'], segs: [{ s: 'OA', label: 'R' }, { s: 'OB', label: 'R' }, { s: 'OC', label: 'R' }], circles: [{ c: 'O', through: 'A', tone: 'info', dash: true }] } satisfies Geo;
      })(),
      rule: 'Orta dikmeler çevrel çemberin merkezi $O$\'da kesişir: $|OA| = |OB| = |OC| = R$. Dik üçgende $O$, hipotenüsün orta noktasıdır.',
    },
    {
      k: 'quiz',
      text: '$ABC$ dik üçgeninde $A$ açısı dik, $|AB| = 5$ ve $|AC| = 12$. Çevrel çemberin yarıçapı $R$ kaçtır?',
      viz: rightMed(5, 12, { ab: '5', ac: '12' }, { pts: { A: [0, 0], B: [0, 5], C: [12, 0], D: [6, 2.5] }, segs: [{ s: 'AD', label: 'R', tone: 'info' }], circles: [{ c: 'D', through: 'A', dash: true }] }),
      options: ['$13$', '$6{,}5$', '$8{,}5$', '$\\frac{60}{13}$', '$6$'],
      answer: 1,
      why: 'Hipotenüs $\\sqrt{25 + 144} = 13$. Dik üçgende çevrel merkez hipotenüsün ortasıdır: $R = \\frac{13}{2} = 6{,}5$. $\\frac{60}{13}$ hipotenüse ait yüksekliktir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1765 dolayı',
      who: 'Leonhard Euler',
      text: 'Çevrel çember Öklid\'in *Elementler*\'inde vardır. 18. yüzyılda Euler daha fazlasını gördü: diklik merkezi $H$, ağırlık merkezi $G$ ve çevrel merkez $O$ hep **aynı doğru** üzerindedir.\n\nBu doğruya bugün **Euler doğrusu** denir; üstelik $|HG| = 2|GO|$.',
      viz: (() => {
        const A: P = [1.2, 4.5];
        const B: P = [0, 0];
        const C: P = [7, 0];
        const H = orthocenter(A, B, C);
        const O = circumcenter(A, B, C);
        return { t: 'geo', pts: { A, B, C, H, G: centroid(A, B, C), O }, polys: ['ABC'], lines: [{ l: 'HO', dash: true, tone: 'vio' }] } satisfies Geo;
      })(),
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Üç köye eşit uzak bir su deposu, köylerin oluşturduğu üçgenin çevrel çember merkezine kurulur.\n- Kırık bir tabağın kenarından üç nokta seç. Bu noktaların çevrel çember merkezi tabağın merkezidir.\n- Bir tepenin yüksekliği haritada hep dik ölçüyle verilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Yükseklikler diklik merkezi $H$\'de, orta dikmeler çevrel merkez $O$\'da kesişir.\n- $a \\cdot h_a = b \\cdot h_b = c \\cdot h_c$\n- Orta dikmedeki nokta kenarın uçlarına eşit uzak; dik üçgende $R = \\frac{\\text{hipotenüs}}{2}$.\n\nKarıştırma: **orta dikme** kenarın ortasından geçer; **yükseklik** karşı köşeden geçer.',
    },
  ],
  gens: [
    // a · ha = b · hb
    (r, lv) => {
      if (lv === 1) {
        for (;;) {
          const b = r.int(6, 15);
          const hb = r.int(3, 12);
          const a = r.int(5, 18);
          const ha = (b * hb) / a;
          if (a === b || !isInt(ha) || ha >= b - 0.5 || hb >= a - 0.5 || ha < 2) continue;
          return numQ({
            text: `$ABC$ üçgeninde $|BC| = ${a}$, $|AC| = ${b}$ ve $A$\'dan $[BC]$\'ye inen yükseklik $${ha}$${ek(ha, 'dir')}. $B$\'den $[AC]$\'ye inen yükseklik kaçtır?`,
            viz: hViz(a, ha, b, { a: `${a}`, b: `${b}`, ha: `${ha}`, hb: '?' }),
            ans: hb,
            wrong: [(b * ha) / a, a + ha - b, a * ha, (a * ha) / 2].filter((w) => isInt(w) && w > 0),
            sol: ['Alan iki tabandan aynı: $a \\cdot h_a = b \\cdot h_b$', `$${a} \\cdot ${ha} = ${b} \\cdot h_b$`, `$${a * ha} = ${b} \\cdot h_b$, yani $h_b = ${hb}$`],
          });
        }
      }
      if (lv === 2) {
        for (;;) {
          const [m, n] = r.pick([
            [2, 3],
            [3, 4],
            [3, 5],
            [4, 5],
            [2, 5],
            [5, 6],
            [4, 3],
            [5, 3],
          ] as const);
          const a = n * r.int(2, 4);
          const b = (a * m) / n;
          const c = r.int(Math.abs(a - b) + 2, a + b - 2);
          if (c === a || c === b) continue;
          return numQ({
            text: `$ABC$ üçgeninde $h_a : h_b = ${m} : ${n}$ ve $|BC| = ${a}$${ek(a, 'dir')}. $|AC|$ kaçtır?`,
            viz: { ...hViz(a, (2 * Math.sqrt(Math.max(0.1, ((a + b + c) / 2) * ((b + c - a) / 2) * ((a - b + c) / 2) * ((a + b - c) / 2)))) / a, b, { a: `${a}`, b: '?', ha: 'ha', hb: 'hb' }) },
            ans: b,
            wrong: [(a * n) / m, a, a * m, a + n - m].filter((w) => isInt(w) && w > 0),
            sol: ['$a \\cdot h_a = b \\cdot h_b$, yani $\\frac{b}{a} = \\frac{h_a}{h_b}$', `$\\frac{b}{${a}} = \\frac{${m}}{${n}}$`, `$b = \\frac{${a} \\cdot ${m}}{${n}} = ${b}$`, 'Uzun yüksekliğe kısa kenar düşer.'],
          });
        }
      }
      const [x, y, z] = r.pick(TRIPLES);
      return fracQ({
        text: `$ABC$ dik üçgeninde $A$ açısı dik, $|AB| = ${x}$, $|AC| = ${y}$. $A$\'dan hipotenüse inen yükseklik kaçtır?`,
        viz: (() => {
          const v = rightMed(x, y, { ab: `${x}`, ac: `${y}` });
          const H = foot([0, 0], [0, x], [y, 0]);
          return { ...v, pts: { A: [0, 0], B: [0, x], C: [y, 0], H }, segs: [{ s: 'AH', label: '?', dash: true }, { s: 'AB', label: `${x}` }, { s: 'CA', label: `${y}` }], rights: ['BAC', 'AHC'] } satisfies Geo;
        })(),
        ans: [x * y, z],
        wrong: [
          [z, 2],
          [x * y, 2],
          [x + y, 2],
          [x * y, x + y],
        ],
        sol: [`Pisagor: $|BC| = \\sqrt{${x * x} + ${y * y}} = ${z}$`, `Alanı iki yoldan yaz: $|AB| \\cdot |AC| = |BC| \\cdot h$`, `$${x} \\cdot ${y} = ${z} \\cdot h$`, `$h = \\frac{${x * y}}{${z}}$${gcd(x * y, z) > 1 ? ` $= ${tex((x * y) / z)}$` : ''}`],
      });
    },
    // perpendicular bisector and circumcentre
    (r, lv) => {
      if (lv === 1) {
        const [x, y, z] = r.pick(TRIPLES);
        return numQ({
          text: `$ABC$ dik üçgeninde $A$ açısı dik, $|AB| = ${x}$, $|AC| = ${y}$. Bu üçgenin çevrel çemberinin yarıçapı kaçtır?`,
          viz: rightMed(x, y, { ab: `${x}`, ac: `${y}` }, { pts: { A: [0, 0], B: [0, x], C: [y, 0], O: [y / 2, x / 2] }, segs: [{ s: 'OA', label: 'R', tone: 'info' }], circles: [{ c: 'O', through: 'A', dash: true }] }),
          ans: z / 2,
          wrong: [z, (x * y) / z, (x + y) / 2, z / 3].filter((w) => isInt(w * 10)),
          sol: [`Pisagor: $|BC| = \\sqrt{${x * x} + ${y * y}} = ${z}$`, 'Dik üçgende çevrel merkez hipotenüsün orta noktasıdır.', `$R = \\frac{${z}}{2} = ${tex(z / 2)}$`],
        });
      }
      if (lv === 2) {
        const x0 = r.int(2, 9);
        const m = r.int(2, 5);
        const n = r.int(1, m - 1);
        const p = r.int(1, 9);
        const q = (m - n) * x0 + p;
        const pa = m * x0 + p;
        const t1 = `${m}x+${p}`;
        const t2 = `${n === 1 ? '' : n}x+${q}`;
        return numQ({
          text: `$d$ doğrusu $[AB]$\'nin orta dikmesidir ve $P \\in d$ ($P$, $d$\'nin elemanı). $|PA| = ${m}x + ${p}$ ve $|PB| = ${n === 1 ? '' : n}x + ${q}$ ise $|PA|$ kaçtır?`,
          viz: { t: 'geo', pts: { A: [0, 0], B: [6, 0], M: [3, 0], P: [3, 4], Q: [3, 5], R: [3, -1] }, segs: ['AB', { s: 'AM', tick: 1 }, { s: 'MB', tick: 1 }, { s: 'PA', label: t1 }, { s: 'PB', label: t2 }, { s: 'QR', dash: true, tone: 'info' }], rights: ['BMP'], hide: ['Q', 'R'], texts: [{ at: [3.4, 4.9], s: 'd' }] },
          ans: pa,
          wrong: [x0, x0 + p, 2 * pa, pa - p],
          sol: ['Orta dikmedeki nokta uçlara eşit uzak: $|PA| = |PB|$', `$${m}x + ${p} = ${n === 1 ? '' : n}x + ${q}$`, m - n === 1 ? `$x = ${x0}$` : `$${m - n}x = ${q - p}$, yani $x = ${x0}$`, `$|PA| = ${m} \\cdot ${x0} + ${p} = ${pa}$`],
        });
      }
      for (;;) {
        const x = r.int(3, 10) * 5;
        const y = r.int(3, 10) * 5;
        const z = 90 - x - y;
        if (z < 15) continue;
        const tA = 90;
        const tB = tA + 180 - 2 * x;
        const tC = tB + 180 - 2 * y;
        return numQ({
          text: `$O$, $ABC$ üçgeninin çevrel çemberinin merkezidir ve üçgenin içindedir. $m(\\widehat{OAB}) = ${x}^\\circ$ ve $m(\\widehat{OBC}) = ${y}^\\circ$ ise $m(\\widehat{OCA})$ kaç derecedir?`,
          viz: { t: 'geo', pts: { O: [0, 0], A: pol(3, tA), B: pol(3, tB), C: pol(3, tC) }, polys: ['ABC'], segs: [{ s: 'OA', tone: 'info' }, { s: 'OB', tone: 'info' }, { s: 'OC', tone: 'info' }], angles: [{ a: 'OAB', label: `${x}°` }, { a: 'OBC', label: `${y}°` }, { a: 'OCA', label: '?' }] },
          ans: z,
          wrong: [180 - x - y, x + y, 90 - x, 90 - y, 180 - 2 * x - 2 * y],
          fmt: DEG,
          sol: ['$|OA| = |OB| = |OC|$: üç ikizkenar üçgen oluşur.', `Taban açıları: $\\widehat{OBA} = ${x}^\\circ$, $\\widehat{OCB} = ${y}^\\circ$, $\\widehat{OAC} = \\widehat{OCA} = z$`, `Üçgenin açıları toplamı: $2 \\cdot (${x} + ${y} + z) = 180$`, `$${x} + ${y} + z = 90$, yani $z = ${z}^\\circ$`],
        });
      }
    },
    // angles with heights; a height that falls outside
    (r, lv) => {
      if (lv === 1) {
        const al = r.int(5, 16) * 5;
        const B = pol(4, al);
        return numQ({
          text: `$ABC$ üçgeninde $[BH] \\perp [AC]$ ($\\perp$: diktir). $m(\\widehat{BAC}) = ${al}^\\circ$ ise $m(\\widehat{ABH})$ kaç derecedir?`,
          viz: { t: 'geo', pts: { A: [0, 0], C: [7, 0], B, H: [B[0], 0] }, polys: ['ABC'], segs: [{ s: 'BH', dash: true }], rights: ['BHC'], angles: [{ a: 'BAC', label: `${al}°` }, { a: 'ABH', label: 'x' }] },
          ans: 90 - al,
          wrong: [al, 180 - al, 90 + al, 2 * al].filter((w) => w > 0 && w < 180),
          fmt: DEG,
          sol: ['$ABH$ dik üçgeni: $H$ köşesindeki açı $90^\\circ$', `$m(\\widehat{ABH}) = 180^\\circ - 90^\\circ - ${al}^\\circ = ${90 - al}^\\circ$`],
        });
      }
      if (lv === 2) {
        for (;;) {
          const al = r.int(8, 16) * 5;
          const be = r.int(8, 16) * 5;
          const ga = 180 - al - be;
          if (ga >= 90 || ga < 35) continue;
          const { A, B, C } = triAng(be, ga);
          const H = orthocenter(A, B, C);
          const E = foot(B, C, A);
          const F = foot(C, A, B);
          return numQ({
            text: `$H$, $ABC$ dar açılı üçgeninin diklik merkezidir. $m(\\widehat{BAC}) = ${al}^\\circ$ ise $m(\\widehat{BHC})$ kaç derecedir?`,
            viz: { t: 'geo', pts: { A, B, C, H, E, F }, polys: ['ABC'], segs: [{ s: 'BE', dash: true }, { s: 'CF', dash: true }], rights: ['BEC', 'CFB'], angles: [{ a: 'BAC', label: `${al}°` }, { a: 'BHC', label: 'x' }] },
            ans: 180 - al,
            wrong: [al, 90 - al, 90 + al, 2 * al, 180 - 2 * al].filter((w) => w > 0 && w < 180),
            fmt: DEG,
            sol: ['$E$ ve $F$, $B$ ile $C$\'den inen yüksekliklerin ayakları.', `$AFHE$ dörtgeninde $F$ ve $E$ açıları $90^\\circ$: $m(\\widehat{FHE}) = 360 - 90 - 90 - ${al} = ${180 - al}^\\circ$`, `$\\widehat{BHC}$ ile $\\widehat{FHE}$ ters açılardır: $x = ${180 - al}^\\circ$`],
          });
        }
      }
      const [h, w] = r.pick([
        [3, 4],
        [4, 3],
        [5, 12],
        [12, 5],
        [8, 15],
        [6, 8],
        [8, 6],
        [9, 12],
        [12, 9],
      ] as const);
      for (;;) {
        const p = r.int(1, w - 2);
        const a = w - p;
        if (a < 2) continue;
        return rootQ({
          text: `$ABC$ üçgeninde $B$ açısı geniştir. $A$\'dan $BC$ doğrusuna inen dikme $[AK]$, $|AK| = ${h}$, $|KB| = ${p}$, $|BC| = ${a}$ ise $|AC|$ kaçtır?`,
          viz: { t: 'geo', pts: { K: [0, 0], A: [0, h], B: [p, 0], C: [w, 0] }, polys: ['ABC'], segs: [{ s: 'AK', dash: true, label: `${h}` }, { s: 'KB', dash: true, label: `${p}` }, { s: 'BC', label: `${a}` }, { s: 'AC', label: '?' }], rights: ['AKC'] },
          n: h * h + w * w,
          wrong: [h * h + (a - p) * (a - p), h * h + a * a, h * h + p * p + a * a, h * h + p * p],
          sol: ['$B$ geniş olduğu için dikmenin ayağı $K$, $[BC]$\'nin dışında, $B$ tarafındadır.', `$|KC| = ${p} + ${a} = ${w}$`, `$AKC$ dik üçgeninde Pisagor: $|AC|^2 = ${h * h} + ${w * w} = ${h * h + w * w}$`, `$|AC| = ${sqrtTex(h * h + w * w)}$`],
        });
      }
    },
  ],
};

export default [aciortay, kenarortay, yukseklik] satisfies Lesson[];
