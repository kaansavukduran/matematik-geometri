// Geometri · Çember ve daire
import type { Geo, Lesson } from '../types';
import { mcq, numQ } from '../../core/q';
import { fr, gcd, sqrtTex, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
type P = [number, number];
const RAD = Math.PI / 180;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const pt = (x: number, y: number): P => [r3(x), r3(y)];
/** a point at distance `len` and angle `deg` from `o` */
const pol = (len: number, deg: number, o: P = [0, 0]): P => pt(o[0] + len * Math.cos(deg * RAD), o[1] + len * Math.sin(deg * RAD));
const mid = (p: P, q: P): P => pt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
const dist = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** the meeting point of the lines ab and cd */
const cross = (a: P, b: P, c: P, d: P): P => {
  const d1x = b[0] - a[0];
  const d1y = b[1] - a[1];
  const d2x = d[0] - c[0];
  const d2y = d[1] - c[1];
  const den = d1x * d2y - d1y * d2x;
  const t = ((c[0] - a[0]) * d2y - (c[1] - a[1]) * d2x) / den;
  return pt(a[0] + t * d1x, a[1] + t * d1y);
};
/** the two points where the tangents from p touch the circle (centre o, radius r) */
const tangents = (o: P, r: number, p: P): [P, P] => {
  const d = dist(o, p);
  const base = Math.atan2(p[1] - o[1], p[0] - o[0]) / RAD;
  const a = Math.acos(r / d) / RAD;
  return [pol(r, base + a, o), pol(r, base - a, o)];
};
/** the vertex where the tangents at the angles t1 and t2 meet (circle at the origin) */
const tanVertex = (r: number, t1: number, t2: number): P => pol(r / Math.cos(((t2 - t1) / 2) * RAD), (t1 + t2) / 2);
const DEG = (x: number) => `$${tex(x)}^\\circ$`;
/** k·π in LaTeX, k = n/d */
const piT = (n: number, d = 1): string => {
  const g = gcd(Math.abs(n), Math.abs(d)) || 1;
  const a = n / g;
  const b = d / g;
  if (a === 0) return '0';
  if (b === 1) return a === 1 ? '\\pi' : `${a}\\pi`;
  return `${fr(a, b)}\\pi`;
};
const $ = (s: string) => `$${s}$`;
const lab = (x: number) => tex(x).replace('{,}', ',');

/** right triangles with whole sides [a, b, c] */
const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [9, 12, 15],
  [8, 15, 17],
  [12, 16, 20],
  [7, 24, 25],
  [15, 20, 25],
  [20, 21, 29],
];
/** a chord at distance d below the centre: half length h, radius r */
const chordViz = (h: number, d: number, r: number, l: { c?: string; d?: string; r?: string; note?: string }): Geo => ({
  t: 'geo',
  pts: { O: [0, 0], A: [-h, -d], B: [h, -d], H: [0, -d] },
  circles: [{ c: 'O', r }],
  segs: [{ s: 'AB', label: l.c }, { s: 'OB', label: l.r }, { s: 'OH', label: l.d, dash: true }],
  rights: ['OHB'],
  note: l.note,
});

// ---------------------------------------------------------------- Çemberin elemanları
const temel: Lesson = {
  id: 'geo-cember-temel',
  goal: 'Çemberin elemanlarını tanır, merkezden kirişe inen dikmeyle kiriş, yarıçap ve uzaklık bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Elinde yuvarlak bir tabla var ama merkezi işaretli değil. Yalnız bir cetvel ve bir gönye var.\n\nMerkezi nasıl bulursun? Bu derste çemberin parçalarını tanıyacak ve bu soruyu çözeceksin.',
      viz: { t: 'geo', pts: { O: [0, 0], A: pol(3, 200), B: pol(3, 320) }, circles: [{ c: 'O', r: 3 }], segs: ['AB'], hide: ['O'] },
    },
    {
      k: 'explain',
      text: 'Bir noktaya eşit uzaklıktaki noktaların hepsi bir **çember** oluşturur. O noktaya **merkez** denir.\n\nMerkezi çemberdeki bir noktaya bağlayan parça **yarıçap**tır ($r$). Merkezden geçen ve iki ucu çemberde olan parça **çap**tır; uzunluğu $2r$.',
      viz: { t: 'geo', pts: { O: [0, 0], A: [-3, 0], B: [3, 0], C: pol(3, 115) }, circles: [{ c: 'O', r: 3 }], segs: [{ s: 'AB', label: '2r' }, { s: 'OC', label: 'r', tone: 'info' }] },
      rule: 'Çemberin bütün yarıçapları eşittir. Çap, yarıçapın iki katıdır: $|AB| = 2r$.',
    },
    {
      k: 'explain',
      text: 'Çemberdeki iki noktayı birleştiren parçaya **kiriş** denir. Çap, merkezden geçen kiriştir.\n\nÇap en uzun kiriştir: $|CD| \\le |OC| + |OD| = 2r$ (üçgen eşitsizliği).\n\nÇemberin iki nokta arasında kalan parçası **yay**dır. $C$ ve $D$ çemberi bir küçük, bir büyük yaya ayırır.',
      viz: { t: 'geo', pts: { O: [0, 0], C: pol(3, 20), D: pol(3, 110) }, circles: [{ c: 'O', r: 3, tone: 'dim' }], arcs: [{ c: 'O', from: 'C', to: 'D', label: 'küçük yay' }], segs: ['CD', { s: 'OC', dash: true }, { s: 'OD', dash: true }] },
    },
    {
      k: 'quiz',
      text: 'Yarıçapı $6$ cm olan bir çemberde bir kiriş en çok kaç cm olabilir?',
      options: ['$6$', '$36$', '$12$', '$18$', '$3$'],
      answer: 2,
      why: 'En uzun kiriş çaptır: $2 \\cdot 6 = 12$ cm. $6$ yarıçapın kendisidir; $36$ ise $6^2$.',
    },
    {
      k: 'explain',
      text: 'Bir doğru çemberle kaç noktada buluşur? Sürgüyle doğruyu merkezden uzaklaştır.\n\n- İki noktada keserse doğru **kesen**dir.\n- Tek noktada değerse **teğet**tir. O noktaya **değme noktası** denir.\n- Hiç buluşmayabilir de.',
      viz: {
        t: 'dyn',
        param: { label: 'Uzaklık d', min: 0, max: 5, step: 0.5, value: 1.5 },
        view: (v) => {
          const g: Geo = { t: 'geo', pts: { O: [0, 0], K: [-5, v], L: [5, v], H: [0, v] }, circles: [{ c: 'O', r: 3 }], lines: [{ l: 'KL', tone: 'info' }], hide: ['K', 'L', 'H'], segs: [] };
          if (v > 0) g.segs!.push({ s: 'OH', label: lab(v), dash: true });
          if (v < 3) {
            g.pts.A = pt(-Math.sqrt(9 - v * v), v);
            g.pts.B = pt(Math.sqrt(9 - v * v), v);
          }
          return g;
        },
        caption: (v) => (v < 3 ? `$d = ${tex(v)} < r = 3$: doğru çemberi iki noktada keser.` : v === 3 ? '$d = r = 3$: doğru çembere teğettir.' : `$d = ${tex(v)} > r = 3$: ortak nokta yok.`),
      },
      rule: 'Merkezin doğruya uzaklığı $d$ olsun. $d < r$ ise doğru keser, $d = r$ ise teğettir, $d > r$ ise ortak nokta yoktur.',
    },
    {
      k: 'explain',
      tag: 'neden',
      text: 'Merkezden bir kirişe dikme in. Dikme kirişi tam ortadan böler. Neden?\n\n$|OA| = |OB| = r$ olduğu için $OAB$ ikizkenar üçgendir. İkizkenar üçgende tepeden tabana inen yükseklik tabanı ortalar: $|AH| = |HB|$.',
      viz: { t: 'geo', pts: { O: [0, 0], A: pol(4, 215), B: pol(4, 325), H: mid(pol(4, 215), pol(4, 325)) }, circles: [{ c: 'O', r: 4, tone: 'dim' }], segs: [{ s: 'OA', label: 'r' }, { s: 'OB', label: 'r' }, { s: 'AH', tick: 1 }, { s: 'HB', tick: 1 }, { s: 'OH', dash: true }], rights: ['OHB'] },
      rule: 'Merkezden kirişe inen dikme kirişi ortalar: $r^2 = d^2 + \\left(\\frac{c}{2}\\right)^2$ ($c$: kiriş, $d$: kirişin merkeze uzaklığı).',
    },
    {
      k: 'example',
      text: 'Yarıçapı $5$ cm olan çemberde $8$ cm uzunluğunda bir kiriş var. Kirişin merkeze uzaklığı kaç cm?',
      viz: chordViz(4, 3, 5, { c: '8', r: '5', d: '?' }),
      lines: ['Merkezden kirişe dikme in; dikme kirişi ortalar.', '$|HB| = \\frac{8}{2} = 4$ cm (kirişin yarısı)', '$OHB$ dik üçgen, hipotenüs $|OB| = 5$ cm', '$|OH|^2 = 5^2 - 4^2 = 9$', '$|OH| = 3$ cm'],
    },
    {
      k: 'input',
      text: 'Yarıçapı $13$ birim olan çemberde bir kiriş merkezden $5$ birim uzakta. Kirişin uzunluğu kaç birimdir?',
      viz: chordViz(12, 5, 13, { c: '?', r: '13', d: '5' }),
      answer: 24,
      hints: ['Merkezden kirişe dikme in. Oluşan dik üçgenin hipotenüsü yarıçaptır.', '$13^2 - 5^2 = 144$. Bu, kirişin **yarısının** karesidir.'],
      solution: 'Kirişin yarısı: $\\sqrt{13^2 - 5^2} = \\sqrt{144} = 12$. Kiriş: $2 \\cdot 12 = 24$ birim.',
    },
    {
      k: 'explain',
      text: 'İki kiriş eşit uzunluktaysa yarıları da eşittir. $r$ aynı olduğu için $d^2 = r^2 - \\left(\\frac{c}{2}\\right)^2$ de aynı çıkar.\n\nSonuç: eş kirişler merkeze eşit uzaklıktadır. Kiriş uzadıkça merkeze yaklaşır; en uzun kiriş (çap) merkezden geçer.',
      viz: (() => {
        const rot = (p: P, a: number): P => pt(p[0] * Math.cos(a * RAD) - p[1] * Math.sin(a * RAD), p[0] * Math.sin(a * RAD) + p[1] * Math.cos(a * RAD));
        return {
          t: 'geo',
          pts: { O: [0, 0], A: [-3, -4], B: [3, -4], H: [0, -4], C: rot([-3, -4], 130), D: rot([3, -4], 130), K: rot([0, -4], 130) },
          circles: [{ c: 'O', r: 5, tone: 'dim' }],
          segs: [{ s: 'AB', tick: 1 }, { s: 'CD', tick: 1 }, { s: 'OH', dash: true, tick: 2 }, { s: 'OK', dash: true, tick: 2 }],
          rights: ['OHB', 'OKD'],
        } satisfies Geo;
      })(),
      rule: 'Eş kirişler merkeze eşit uzaklıktadır. Merkeze daha yakın olan kiriş daha uzundur.',
    },
    {
      k: 'quiz',
      text: 'Yarıçapı $10$ birim olan çemberde $12$ birimlik bir kiriş, merkezden kaç birim uzaktadır?',
      options: ['$2\\sqrt{11}$', '$8$', '$4$', '$6$', '$2$'],
      answer: 1,
      why: 'Kirişin yarısı $6$: $d = \\sqrt{10^2 - 6^2} = \\sqrt{64} = 8$. Yarıyı almayıp $12$ ile işlem yapan $144 - 100 = 44$ bulur: $2\\sqrt{11}$. $4 = 10 - 6$ ise Pisagor değildir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, *Elementler*\'in 3. kitabını çembere ayırdı. Kitabın ilk önermesi bu dersin ilk sorusudur: bir çemberin merkezini bulmak.\n\nYolu: bir kiriş çiz, orta dikmesini çiz. Bu dikme bir çaptır. Onun orta noktası merkezdir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Arkeologlar kırık bir çömlek parçasına iki kiriş çizer. Orta dikmelerin kesiştiği yer merkezdir; kabın çapı böyle bulunur.\n- Marangoz, yuvarlak bir tablanın ortasını bir kiriş ve onun orta dikmesiyle işaretler.\n- Bisiklet jantında teller merkezden çıkar; her biri bir yarıçaptır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Yarıçap $r$, çap $2r$. Çap en uzun kiriştir.\n- Merkezden kirişe inen dikme kirişi ortalar: $r^2 = d^2 + \\left(\\frac{c}{2}\\right)^2$.\n- Eş kirişler merkeze eşit uzaklıktadır. $d < r$ kesen, $d = r$ teğet.\n\nKarıştırma: Pisagor\'da kirişin tamamını değil, **yarısını** kullan.',
    },
  ],
  gens: [
    // chord, distance, radius
    (r, lv) => {
      const [a, b, c] = r.pick(TRIPLES);
      const sw = r.bool();
      const h = sw ? a : b;
      const d = sw ? b : a;
      if (lv === 1)
        return numQ({
          text: `Yarıçapı $${c}$ birim olan çemberde bir kiriş merkezden $${d}$ birim uzaktadır. Kirişin uzunluğu kaç birimdir?`,
          viz: chordViz(h, d, c, { c: '?', r: `${c}`, d: `${d}` }),
          ans: 2 * h,
          wrong: [h, 2 * d, 2 * c, c - d, h + d],
          sol: ['Merkezden kirişe dikme in; dikme kirişi ortalar.', `Kirişin yarısı: $\\sqrt{${c}^2 - ${d}^2} = \\sqrt{${c * c - d * d}} = ${h}$`, `Kiriş: $2 \\cdot ${h} = ${2 * h}$`],
        });
      if (lv === 2)
        return numQ({
          text: `Yarıçapı $${c}$ birim olan çemberde $${2 * h}$ birim uzunluğunda bir kiriş var. Kirişin merkeze uzaklığı kaç birimdir?`,
          viz: chordViz(h, d, c, { c: `${2 * h}`, r: `${c}`, d: '?' }),
          ans: d,
          wrong: [c - h, 2 * d, h, c - d],
          sol: ['Merkezden kirişe dikme in; dikme kirişi ortalar.', `Kirişin yarısı: $\\frac{${2 * h}}{2} = ${h}$`, `$d^2 = ${c}^2 - ${h}^2 = ${d * d}$`, `$d = ${d}$`],
        });
      // two parallel chords
      const POOL: [number, [number, number][]][] = [
        [5, [[3, 4], [4, 3]]],
        [10, [[6, 8], [8, 6]]],
        [13, [[5, 12], [12, 5]]],
        [15, [[9, 12], [12, 9]]],
        [17, [[8, 15], [15, 8]]],
        [25, [[7, 24], [24, 7], [15, 20], [20, 15]]],
      ];
      const [R, pairs] = r.pick(POOL);
      const [p1, p2] = r.shuffle(pairs);
      const [h1, d1] = p1;
      const [h2, d2] = p2;
      const between = r.bool();
      const ans = between ? d1 + d2 : Math.abs(d1 - d2);
      const y2 = between ? -d2 : d2;
      return numQ({
        text: `Yarıçapı $${R}$ birim olan çemberde $[AB] \\parallel [CD]$ ($\\parallel$: paraleldir), $|AB| = ${2 * h1}$ ve $|CD| = ${2 * h2}$ birimdir. Merkez, iki kirişin ${between ? 'arasındadır' : 'arasında değildir'}. Kirişler arasındaki uzaklık kaç birimdir?`,
        viz: { t: 'geo', pts: { O: [0, 0], A: [-h1, d1], B: [h1, d1], C: [-h2, y2], D: [h2, y2], H: [0, d1], K: [0, y2] }, circles: [{ c: 'O', r: R }], segs: [{ s: 'AB', label: `${2 * h1}` }, { s: 'CD', label: `${2 * h2}` }, { s: 'HK', dash: true, label: '?' }], hide: ['H', 'K'] },
        ans,
        wrong: [between ? Math.abs(d1 - d2) : d1 + d2, h1 + h2, 2 * R - ans, Math.abs(h1 - h2)],
        sol: [`Her kirişin merkeze uzaklığı: $d^2 = ${R}^2 - \\left(\\frac{c}{2}\\right)^2$`, `$[AB]$ için: $\\sqrt{${R * R} - ${h1 * h1}} = ${d1}$`, `$[CD]$ için: $\\sqrt{${R * R} - ${h2 * h2}} = ${d2}$`, between ? `Merkez arada: uzaklıklar toplanır, $${d1} + ${d2} = ${ans}$` : `Kirişler aynı tarafta: uzaklıklar çıkarılır, $|${d1} - ${d2}| = ${ans}$`],
      });
    },
    // equal chords
    (r, lv) => {
      if (lv === 1) {
        const x0 = r.int(2, 8);
        const m = r.pick([2, 3]);
        const p = r.int(-3, 2);
        const q = (m - 1) * x0 + p;
        const dval = m * x0 + p;
        const e1 = `${m}x ${p < 0 ? '- ' + -p : p > 0 ? '+ ' + p : ''}`.trim();
        const e2 = `x ${q < 0 ? '- ' + -q : q > 0 ? '+ ' + q : ''}`.trim();
        return numQ({
          text: `Bir çemberde $|AB| = |CD|$ veriliyor. Merkezin $[AB]$ kirişine uzaklığı $${e1}$, $[CD]$ kirişine uzaklığı $${e2}$ birimdir. Buna göre $x$ kaçtır?`,
          viz: { t: 'geo', pts: { O: [0, 0], A: [-3, -4], B: [3, -4], H: [0, -4], C: pol(5, 233.13 + 130), D: pol(5, 306.87 + 130), K: pol(4, 270 + 130) }, circles: [{ c: 'O', r: 5, tone: 'dim' }], segs: [{ s: 'AB', tick: 1 }, { s: 'CD', tick: 1 }, { s: 'OH', dash: true, label: e1.replace(/ /g, '') }, { s: 'OK', dash: true, label: e2.replace(/ /g, '') }], rights: ['OHB', 'OKD'] },
          ans: x0,
          wrong: [dval, x0 + 1, x0 - 1, 2 * x0],
          sol: ['Eş kirişler merkeze eşit uzaklıktadır.', `$${e1} = ${e2}$`, `$${m - 1 === 1 ? '' : m - 1}x = ${q - p}$, yani $x = ${x0}$`],
        });
      }
      if (lv === 2) {
        const [a, b, c] = r.pick(TRIPLES);
        const sw = r.bool();
        const h = sw ? a : b;
        const d = sw ? b : a;
        const p = r.int(1, d - 1);
        return numQ({
          text: `Yarıçapı $${c}$ birim olan çemberde $|AB| = |CD| = ${2 * h}$ birimdir. Merkezin $[CD]$ kirişine uzaklığı $x + ${p}$ birim ise $x$ kaçtır?`,
          viz: chordViz(h, d, c, { c: `${2 * h}`, r: `${c}`, d: `x+${p}` }),
          ans: d - p,
          wrong: [h - p, d, d + p, c - p],
          sol: ['$[AB]$ ile $[CD]$ eş; ikisi de merkeze aynı uzaklıktadır.', `Kirişin yarısı $${h}$: uzaklık $\\sqrt{${c}^2 - ${h}^2} = ${d}$`, `$x + ${p} = ${d}$, yani $x = ${d - p}$`],
        });
      }
      // compare three chords
      const POOL: [number, number, number][] = [
        [10, 8, 6],
        [13, 12, 5],
        [13, 5, 12],
        [25, 24, 7],
        [25, 20, 15],
        [17, 15, 8],
        [15, 12, 9],
      ];
      const [R, h, d] = r.pick(POOL);
      let dc = r.int(0, R - 1);
      while (dc === d) dc = r.int(0, R - 1);
      let de = r.int(1, R - 1);
      while (de === d || de === dc) de = r.int(1, R - 1);
      const items: [string, number][] = [
        ['a', d],
        ['b', dc],
        ['c', de],
      ];
      const order = (list: [string, number][]) => list.map((x) => x[0]).join(' > ');
      const right = [...items].sort((x, y) => x[1] - y[1]);
      const perms: [string, number][][] = [
        [items[0], items[1], items[2]],
        [items[0], items[2], items[1]],
        [items[1], items[0], items[2]],
        [items[1], items[2], items[0]],
        [items[2], items[0], items[1]],
        [items[2], items[1], items[0]],
      ];
      const rt = order(right);
      const wrong = perms.map(order).filter((s) => s !== rt);
      const rev = [...right].reverse();
      return mcq({
        text: `Yarıçapı $${R}$ birim olan çemberde $|AB| = a = ${2 * h}$ birimdir. $[CD]$ kirişi (uzunluğu $b$) merkezden $${dc}$ birim, $[EF]$ kirişi (uzunluğu $c$) merkezden $${de}$ birim uzaktadır. Buna göre $a$, $b$, $c$ arasındaki sıralama hangisidir?`,
        right: $(rt),
        wrong: [order(rev), ...wrong.filter((s) => s !== order(rev))].map($),
        sol: [`$[AB]$ kirişinin merkeze uzaklığı: $\\sqrt{${R}^2 - ${h}^2} = ${d}$`, `Uzaklıklar: $[AB]$ için $${d}$, $[CD]$ için $${dc}$, $[EF]$ için $${de}$`, 'Merkeze yakın olan kiriş daha uzundur.', `Sıralama: $${rt}$`],
      });
    },
    // arch: sagitta
    (r, lv) => {
      const [a, b, c] = r.pick(TRIPLES);
      const sw = r.bool();
      const h = sw ? a : b;
      const d = sw ? b : a;
      const archViz = (s: number, up: boolean, l: { c: string; s: string; r?: string }): Geo => {
        const y = up ? d : -d;
        return {
          t: 'geo',
          pts: { O: [0, 0], A: [-h, y], B: [h, y], M: [0, y], T: [0, c] },
          circles: [{ c: 'O', r: c, dash: true, tone: 'dim' }],
          arcs: [{ c: 'O', from: 'B', to: 'A' }],
          segs: [{ s: 'AB', label: l.c }, { s: 'MT', label: l.s, tone: 'info' }, ...(l.r ? [{ s: 'OB', label: l.r, dash: true }] : [])],
          rights: ['TMB'],
          note: s > c ? 'Kemer, yarım çemberden büyüktür.' : undefined,
        };
      };
      if (lv === 1)
        return numQ({
          text: `Yarıçapı $${c}$ birim olan çemberde $${2 * h}$ birimlik $[AB]$ kirişi var. $[AB]$'nin orta noktası $M$, küçük yayın orta noktası $T$ ise $|MT|$ kaç birimdir?`,
          viz: archViz(c - d, true, { c: `${2 * h}`, s: '?', r: `${c}` }),
          ans: c - d,
          wrong: [d, c + d, c - h, h],
          sol: ['Merkezden kirişe dikme: $O$, $M$, $T$ aynı doğru üzerinde.', `$|OM| = \\sqrt{${c}^2 - ${h}^2} = ${d}$`, `$|MT| = r - |OM| = ${c} - ${d} = ${c - d}$`],
        });
      const up = lv === 2 || r.bool(0.3);
      const s = up ? c - d : c + d;
      const k = lv === 3 ? r.pick([1, 2]) : 1;
      const sol = ['Merkez $O$, $MT$ doğrusu üzerindedir. Yarıçap $r$ olsun.', up ? `$|OM| = r - ${s * k}$` : `Kemer yarım çemberden büyük: $|OM| = ${s * k} - r$`, `$OMB$ dik üçgen: $r^2 = ${h * k}^2 + (r - ${s * k})^2$`, `$0 = ${h * h * k * k} - ${2 * s * k}r + ${s * s * k * k}$, yani $${2 * s * k}r = ${(h * h + s * s) * k * k}$`, `$r = ${c * k}$`];
      if (lv === 2)
        return numQ({
          text: `Bir çember yayının iki ucunu birleştiren $[AB]$ kirişi $${2 * h}$ birimdir. Kirişin orta noktası $M$ ile yayın orta noktası $T$ arasındaki uzaklık $${s}$ birimdir. Çemberin yarıçapı kaç birimdir?`,
          viz: archViz(s, true, { c: `${2 * h}`, s: `${s}` }),
          ans: c,
          wrong: [h, s + h, (h * h) / s, 2 * c, d],
          sol,
        });
      return numQ({
        text: `Bir tünelin ağzı çember yayı biçimindedir. Yerdeki genişliği $${2 * h * k}$ m, en yüksek noktasının yere uzaklığı $${s * k}$ m'dir. Tünel ağzı yarım çemberden ${up ? 'küçüktür' : 'büyüktür'}. Bu yayın yarıçapı kaç metredir?`,
        viz: archViz(s, up, { c: `${2 * h * k}`, s: `${s * k}` }),
        ans: c * k,
        wrong: [h * k, (s - c) * k > 0 ? (s - c) * k : d * k, Math.round((((h * h) / s) * k) * 10) / 10, (s * k) / 2, s * k],
        unit: 'm',
        sol,
      });
    },
  ],
};

// ---------------------------------------------------------------- Çemberde açılar
const aci: Lesson = {
  id: 'geo-cember-aci',
  goal: 'Merkez, çevre, teğet-kiriş, iç ve dış açıları gördükleri yaylarla hesaplayabilir; kirişler dörtgeninde açı bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir futbolcu kaleyi geniş açıyla görürse gol atması kolaylaşır. Kaleyi **aynı açıyla** gören noktalar nerededir?\n\nCevap şaşırtıcı: kale direklerinden geçen bir çember yayı üzerinde. Bu derste nedenini göreceksin.',
      viz: { t: 'geo', pts: { O: [0, 0], K: pol(4, 240), L: pol(4, 300), P: pol(4, 125), R: pol(4, 70) }, circles: [{ c: 'O', r: 4, dash: true, tone: 'dim' }], segs: [{ s: 'KL', tone: 'acc' }, 'PK', 'PL', 'RK', 'RL'], angles: [{ a: 'KPL', label: 'α' }, { a: 'KRL', label: 'α' }], hide: ['O'] },
    },
    {
      k: 'explain',
      text: 'Köşesi merkezde olan açıya **merkez açı** denir. Kolları arasında kalan yay, açının **gördüğü yay**dır.\n\nBir yayın ölçüsü, onu gören merkez açının ölçüsüdür. $\\overset{\\frown}{AB}$ ("$AB$ yayı") için: $m(\\overset{\\frown}{AB}) = m(\\widehat{AOB})$. Bütün çember $360^\\circ$ eder.',
      viz: { t: 'geo', pts: { O: [0, 0], A: pol(3, 20), B: pol(3, 100) }, circles: [{ c: 'O', r: 3, tone: 'dim' }], arcs: [{ c: 'O', from: 'A', to: 'B', label: '80°' }], segs: ['OA', 'OB'], angles: [{ a: 'AOB', label: '80°' }] },
    },
    {
      k: 'explain',
      text: 'Köşesi çemberde, kolları kiriş olan açı **çevre açı**dır. Sürgüyle $C$\'yi gezdir: $\\widehat{ACB}$ değişmez.\n\nNeden yarısı? $C$\'den geçen çapı çiz. İki ikizkenar üçgen oluşur (kenarlar $r$). Her birinde merkezdeki dış açı, eş iki iç açının toplamıdır: çevre açının iki katı.',
      viz: {
        t: 'dyn',
        param: { label: 'C noktası', min: 80, max: 300, step: 20, value: 180, unit: '°' },
        view: (v) => ({ t: 'geo', pts: { O: [0, 0], A: pol(3, -30), B: pol(3, 50), C: pol(3, v) }, circles: [{ c: 'O', r: 3, tone: 'dim' }], arcs: [{ c: 'O', from: 'A', to: 'B', label: '80°' }], segs: ['CA', 'CB', { s: 'OA', dash: true }, { s: 'OB', dash: true }], angles: [{ a: 'ACB', label: '40°' }, { a: 'AOB', tone: 'acc' }] }),
        caption: () => '$C$ nerede olursa olsun $m(\\widehat{ACB}) = 40^\\circ$: $80^\\circ$\'lik yayın yarısı.',
      },
      rule: 'Merkez açı gördüğü yaya eşittir. Çevre açı gördüğü yayın yarısıdır: $m(\\widehat{ACB}) = \\frac{m(\\overset{\\frown}{AB})}{2}$.',
    },
    {
      k: 'quiz',
      text: '$O$ merkezli çemberde $m(\\widehat{AOB}) = 110^\\circ$. $C$ noktası büyük yay üzerinde ise $m(\\widehat{ACB})$ kaç derecedir?',
      viz: { t: 'geo', pts: { O: [0, 0], A: pol(3, -35), B: pol(3, 75), C: pol(3, 200) }, circles: [{ c: 'O', r: 3 }], segs: ['OA', 'OB', 'CA', 'CB'], angles: [{ a: 'AOB', label: '110°' }, { a: 'ACB', label: '?' }] },
      options: ['$110^\\circ$', '$55^\\circ$', '$220^\\circ$', '$125^\\circ$', '$70^\\circ$'],
      answer: 1,
      why: 'Çevre açı, gördüğü yayın yarısıdır: $\\frac{110}{2} = 55^\\circ$. $220^\\circ$ iki katını almaktır. $125^\\circ = \\frac{360 - 110}{2}$; $C$ küçük yayda olsaydı doğru olurdu.',
    },
    {
      k: 'explain',
      text: 'Çevre açının iki uç durumu:\n\n- $[AB]$ çap ise gördüğü yay $180^\\circ$\'dir. Çevre açı $90^\\circ$ olur.\n- $C$ noktası $B$\'ye yaklaştıkça $[CB]$ kirişi teğete dönüşür. Teğet ile kiriş arasındaki **teğet-kiriş açı** da gördüğü yayın yarısıdır.',
      viz: { t: 'geo', pts: { O: [0, 0], A: [-3, 0], B: [3, 0], C: pol(3, 120) }, circles: [{ c: 'O', r: 3, tone: 'dim' }], segs: [{ s: 'AB', label: 'çap' }, 'CA', 'CB'], rights: ['ACB'] },
      rule: 'Çapı gören çevre açı $90^\\circ$\'dir. Teğet-kiriş açı, gördüğü yayın yarısıdır.',
    },
    {
      k: 'explain',
      text: 'İki kiriş çemberin **içinde** kesişirse açı, gördüğü iki yayın toplamının yarısıdır. İki kesen **dışarıda** kesişirse, büyük yay ile küçük yayın farkının yarısıdır.\n\nNeden? $[BC]$\'yi çiz. $\\widehat{APB}$, $PBC$ üçgeninin dış açısıdır: iki çevre açının toplamı.',
      viz: (() => {
        const A = pol(3, 100);
        const B = pol(3, 200);
        const C = pol(3, 290);
        const D = pol(3, 40);
        return { t: 'geo', pts: { O: [0, 0], A, B, C, D, P: cross(A, C, B, D) }, circles: [{ c: 'O', r: 3, tone: 'dim' }], arcs: [{ c: 'O', from: 'A', to: 'B', label: '100°' }, { c: 'O', from: 'C', to: 'D', label: '110°' }], segs: ['AC', 'BD', { s: 'BC', dash: true }], angles: [{ a: 'APB', label: '105°' }], hide: ['O'] } satisfies Geo;
      })(),
      rule: 'İç açı $= \\frac{a + b}{2}$, dış açı $= \\frac{a - b}{2}$. Burada $a$ ve $b$ açının gördüğü yaylardır ($a$ büyük olan).',
    },
    {
      k: 'example',
      text: '$P$ noktasından çizilen iki kesen çemberi $A$, $B$ ve $C$, $D$ noktalarında kesiyor. $m(\\overset{\\frown}{BD}) = 130^\\circ$ ve $m(\\overset{\\frown}{AC}) = 40^\\circ$ ise $m(\\widehat{BPD})$ kaç derecedir?',
      viz: (() => {
        const A = pol(3, 20);
        const C = pol(3, -20);
        const B = pol(3, 115);
        const D = pol(3, -115);
        return { t: 'geo', pts: { O: [0, 0], A, B, C, D, P: cross(B, A, D, C) }, circles: [{ c: 'O', r: 3, tone: 'dim' }], arcs: [{ c: 'O', from: 'B', to: 'D', label: '130°' }, { c: 'O', from: 'C', to: 'A', label: '40°' }], segs: ['PB', 'PD', { s: 'AD', dash: true }], angles: [{ a: 'BPD', label: '?' }], hide: ['O'] } satisfies Geo;
      })(),
      lines: ['Köşe çemberin dışında: dış açı kuralı.', '$m(\\widehat{P}) = \\frac{130 - 40}{2} = \\frac{90}{2} = 45^\\circ$', 'Kontrol: $[AD]$\'yi çiz. $\\widehat{BAD}$, $PAD$ üçgeninin dış açısıdır.', '$m(\\widehat{BAD}) = \\frac{130}{2} = 65^\\circ$ ve $m(\\widehat{ADP}) = \\frac{40}{2} = 20^\\circ$', '$m(\\widehat{P}) = 65 - 20 = 45^\\circ$'],
    },
    {
      k: 'explain',
      text: 'Dört köşesi de aynı çember üzerinde olan dörtgene **kirişler dörtgeni** denir.\n\nKarşılıklı $\\widehat{A}$ ve $\\widehat{C}$ açıları çemberin iki yayını görür. Bu iki yay birlikte $360^\\circ$ eder. Yarıları toplanınca: $m(\\widehat{A}) + m(\\widehat{C}) = 180^\\circ$.',
      viz: { t: 'geo', pts: { O: [0, 0], A: pol(3, 200), B: pol(3, 290), C: pol(3, 30), D: pol(3, 110) }, circles: [{ c: 'O', r: 3, tone: 'dim' }], polys: ['ABCD'], angles: [{ a: 'DAB', label: 'α' }, { a: 'BCD', label: '180°−α', tone: 'info' }], hide: ['O'] },
      rule: 'Kirişler dörtgeninde karşılıklı açıların toplamı $180^\\circ$\'dir.',
    },
    {
      k: 'input',
      text: '$ABCD$ kirişler dörtgeninde $m(\\widehat{A}) = 3x + 10$ ve $m(\\widehat{C}) = 2x + 20$ derecedir. $x$ kaçtır?',
      viz: { t: 'geo', pts: { O: [0, 0], A: pol(3, 200), B: pol(3, 290), C: pol(3, 30), D: pol(3, 110) }, circles: [{ c: 'O', r: 3, tone: 'dim' }], polys: ['ABCD'], angles: [{ a: 'DAB', label: '3x+10' }, { a: 'BCD', label: '2x+20' }], hide: ['O'], note: 'Şekil ölçekli değildir.' },
      answer: 30,
      hints: ['$\\widehat{A}$ ile $\\widehat{C}$ karşılıklı açılardır.', 'Toplamları $180^\\circ$: $3x + 10 + 2x + 20 = 180$.'],
      solution: '$5x + 30 = 180$, $5x = 150$, $x = 30$. Kontrol: $100^\\circ + 80^\\circ = 180^\\circ$.',
    },
    {
      k: 'quiz',
      text: 'İki kiriş çemberin içinde $P$ noktasında kesişiyor. $\\widehat{APB}$ açısının gördüğü yaylar $70^\\circ$ ve $30^\\circ$ ise $m(\\widehat{APB})$ kaç derecedir?',
      options: ['$20^\\circ$', '$100^\\circ$', '$50^\\circ$', '$35^\\circ$', '$40^\\circ$'],
      answer: 2,
      why: 'Köşe içte: yayların toplamının yarısı, $\\frac{70 + 30}{2} = 50^\\circ$. $20^\\circ$ dış açı kuralıyla (fark) bulunur. $100^\\circ$ ise yarıya bölmeyi unutmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MS 150 dolayı',
      who: 'Batlamyus',
      text: 'Batlamyus, *Almagest* adlı eserinde gök hesapları için kiriş uzunluklarından bir tablo kurdu.\n\nTabloyu kurarken kirişler dörtgenine ait bir bağıntı kullandı: köşegenlerin çarpımı, karşılıklı kenarların çarpımlarının toplamına eşittir. Bugün buna **Batlamyus teoremi** denir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- İki fener arasındaki açıyı ölçen kaptan, fenerlerden geçen bir çember yayı üzerindedir. İkinci bir ölçümle yerini bulur.\n- Koşu çizgisinde kaleyi en geniş açıyla gören nokta, direklerden geçip çizgiye teğet olan çemberin değme noktasıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Merkez açı = gördüğü yay. Çevre açı ve teğet-kiriş açı = yayın yarısı.\n- Çapı gören çevre açı $90^\\circ$. İç açı $\\frac{a + b}{2}$, dış açı $\\frac{a - b}{2}$.\n- Kirişler dörtgeninde karşılıklı açıların toplamı $180^\\circ$.\n\nKarıştırma: köşe içteyse yaylar **toplanır**, dıştaysa **çıkarılır**.',
    },
  ],
  gens: [
    // central, inscribed, tangent-chord
    (r, lv) => {
      if (lv === 1) {
        const t = r.int(4, 16) * 5;
        const back = r.bool();
        const viz: Geo = { t: 'geo', pts: { O: [0, 0], A: pol(3, -t), B: pol(3, t), C: pol(3, 180) }, circles: [{ c: 'O', r: 3 }], segs: ['OA', 'OB', 'CA', 'CB'], angles: [{ a: 'AOB', label: back ? '?' : `${2 * t}°` }, { a: 'ACB', label: back ? `${t}°` : '?' }] };
        return numQ({
          text: back ? `$O$ merkezli çemberde $C$ büyük yay üzerindedir. $m(\\widehat{ACB}) = ${t}^\\circ$ ise $m(\\widehat{AOB})$ kaç derecedir?` : `$O$ merkezli çemberde $C$ büyük yay üzerindedir. $m(\\widehat{AOB}) = ${2 * t}^\\circ$ ise $m(\\widehat{ACB})$ kaç derecedir?`,
          viz,
          ans: back ? 2 * t : t,
          wrong: back ? [t, 4 * t, 180 - t, 360 - 2 * t, 180 - 2 * t] : [2 * t, 180 - t, 90 - t, 180 - 2 * t, 90 + t, t / 2],
          fmt: DEG,
          sol: back ? [`$\\widehat{ACB}$ çevre açı, $\\widehat{AOB}$ merkez açı; ikisi de $\\overset{\\frown}{AB}$\'yi görür.`, `Merkez açı, çevre açının iki katıdır: $2 \\cdot ${t} = ${2 * t}^\\circ$`] : [`$m(\\overset{\\frown}{AB}) = ${2 * t}^\\circ$`, `Çevre açı yayın yarısıdır: $\\frac{${2 * t}}{2} = ${t}^\\circ$`],
        });
      }
      if (lv === 2) {
        const t = r.int(5, 16) * 5;
        const A: P = [0, -3];
        const B = pol(3, -90 + 2 * t);
        return numQ({
          text: `$d$ doğrusu $O$ merkezli çembere $A$ noktasında teğettir. $[AB]$ kirişi ile $d$ arasındaki açı (küçük yay tarafında) $${t}^\\circ$ ise $m(\\widehat{OAB})$ kaç derecedir?`,
          viz: { t: 'geo', pts: { O: [0, 0], A, B, T: [4, -3], S: [-4, -3] }, circles: [{ c: 'O', r: 3 }], lines: [{ l: 'ST', tone: 'info' }], segs: ['AB', { s: 'OA', dash: true }, 'OB'], angles: [{ a: 'TAB', label: `${t}°` }, { a: 'OAB', label: '?' }], hide: ['T', 'S'] },
          ans: 90 - t,
          wrong: [t, 2 * t, 180 - 2 * t, 90 + t, 180 - t],
          fmt: DEG,
          sol: ['Teğet-kiriş açı yayın yarısıdır: $m(\\overset{\\frown}{AB}) = ' + `${2 * t}^\\circ$`, `Teğet, değme noktasında yarıçapa diktir: $m(\\widehat{OAT}) = 90^\\circ$`, `$m(\\widehat{OAB}) = 90 - ${t} = ${90 - t}^\\circ$`],
        });
      }
      const a = r.int(4, 13) * 5;
      const dAng = -r.int(4, 14) * 10;
      return numQ({
        text: `$[AB]$, $O$ merkezli çemberin çapıdır. $C$ ve $D$ noktaları çember üzerinde ve $[AB]$\'nin farklı taraflarındadır. $m(\\widehat{CAB}) = ${a}^\\circ$ ise $m(\\widehat{ADC})$ kaç derecedir?`,
        viz: { t: 'geo', pts: { O: [0, 0], A: [-3, 0], B: [3, 0], C: pol(3, 2 * a), D: pol(3, dAng) }, circles: [{ c: 'O', r: 3 }], segs: ['AB', 'AC', 'CB', 'AD', 'DC'], angles: [{ a: 'CAB', label: `${a}°` }, { a: 'ADC', label: '?' }], hide: ['O'] },
        ans: 90 - a,
        wrong: [a, 2 * a, 90 + a, 180 - 2 * a, 180 - a, 45 + a / 2],
        fmt: DEG,
        sol: ['$[AB]$ çap: $m(\\widehat{ACB}) = 90^\\circ$', `$ACB$ üçgeninde $m(\\widehat{ABC}) = 180 - 90 - ${a} = ${90 - a}^\\circ$`, '$\\widehat{ABC}$ ile $\\widehat{ADC}$ aynı yayı ($\\overset{\\frown}{AC}$) görür.', `$m(\\widehat{ADC}) = ${90 - a}^\\circ$`],
      });
    },
    // angles inside and outside
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(5, 14) * 10;
        let b = r.int(2, 10) * 10;
        if (b === a) b += 10;
        const A = pol(3, 100);
        const B = pol(3, 100 + a);
        const C = pol(3, 100 + a + 70);
        const D = pol(3, 100 + a + 70 + b);
        return numQ({
          text: `$[AC]$ ve $[BD]$ kirişleri çemberin içinde $P$ noktasında kesişiyor. $m(\\overset{\\frown}{AB}) = ${a}^\\circ$ ve $m(\\overset{\\frown}{CD}) = ${b}^\\circ$ ise $m(\\widehat{APB})$ kaç derecedir?`,
          viz: { t: 'geo', pts: { O: [0, 0], A, B, C, D, P: cross(A, C, B, D) }, circles: [{ c: 'O', r: 3, tone: 'dim' }], arcs: [{ c: 'O', from: 'A', to: 'B', label: `${a}°` }, { c: 'O', from: 'C', to: 'D', label: `${b}°` }], segs: ['AC', 'BD'], angles: [{ a: 'APB', label: '?' }], hide: ['O'], note: 'Şekil ölçekli değildir.' },
          ans: (a + b) / 2,
          wrong: [Math.abs(a - b) / 2, a + b, Math.abs(a - b), 180 - (a + b) / 2],
          fmt: DEG,
          sol: ['Köşe çemberin içinde: iç açı kuralı.', `$m(\\widehat{APB}) = \\frac{${a} + ${b}}{2} = ${(a + b) / 2}^\\circ$`],
        });
      }
      if (lv === 2) {
        const y = r.int(2, 8) * 10;
        const x = y + r.int(3, 12) * 10;
        if (x + y >= 340) return numQ({ text: 'Bir dış noktadan çizilen iki kesenin gördüğü yaylar $150^\\circ$ ve $50^\\circ$ ise kesenler arasındaki açı kaç derecedir?', ans: 50, wrong: [100, 75, 130, 25], fmt: DEG, sol: ['Dış açı kuralı: $\\frac{150 - 50}{2} = 50^\\circ$'] });
        const A = pol(3, y / 2);
        const C = pol(3, -y / 2);
        const B = pol(3, 180 - x / 2);
        const D = pol(3, 180 + x / 2);
        return numQ({
          text: `$P$ noktasından çizilen iki kesen çemberi $A$, $B$ ve $C$, $D$ noktalarında kesiyor. $m(\\overset{\\frown}{BD}) = ${x}^\\circ$ ve $m(\\overset{\\frown}{AC}) = ${y}^\\circ$ ise $m(\\widehat{BPD})$ kaç derecedir?`,
          viz: { t: 'geo', pts: { O: [0, 0], A, B, C, D, P: cross(B, A, D, C) }, circles: [{ c: 'O', r: 3, tone: 'dim' }], arcs: [{ c: 'O', from: 'B', to: 'D', label: `${x}°` }, { c: 'O', from: 'C', to: 'A', label: `${y}°` }], segs: ['PB', 'PD'], angles: [{ a: 'BPD', label: '?' }], hide: ['O'] },
          ans: (x - y) / 2,
          wrong: [(x + y) / 2, x - y, 180 - (x - y) / 2, x / 2],
          fmt: DEG,
          sol: ['Köşe çemberin dışında: dış açı kuralı.', `$m(\\widehat{P}) = \\frac{${x} - ${y}}{2} = ${(x - y) / 2}^\\circ$`],
        });
      }
      // inner and outer angle on the same two arcs
      const y = r.int(2, 8) * 10;
      const x = y + r.int(3, 14) * 10;
      const al = (x + y) / 2;
      const be = (x - y) / 2;
      if (x + y >= 340) return numQ({ text: '$[AC]$ ile $[BD]$ kirişleri içte $E$ noktasında, $AD$ ile $BC$ doğruları dışta $P$ noktasında kesişiyor. $m(\\widehat{AEB}) = 80^\\circ$ ve $m(\\widehat{APB}) = 40^\\circ$ ise $m(\\overset{\\frown}{CD})$ kaç derecedir?', ans: 120, wrong: [40, 80, 60, 160], fmt: DEG, sol: ['$\\frac{x + y}{2} = 80$, $\\frac{x - y}{2} = 40$', 'Toplayınca $x = 120^\\circ$'] });
      const t1 = y / 2;
      const t2 = 180 - x / 2;
      const A = pol(3, t1);
      const B = pol(3, -t1);
      const D = pol(3, t2);
      const C = pol(3, -t2);
      return numQ({
        text: `Bir çemberde $[AC]$ ile $[BD]$ kirişleri içte $E$ noktasında; $AD$ ile $BC$ doğruları dışta $P$ noktasında kesişiyor. $m(\\widehat{AEB}) = ${al}^\\circ$ ve $m(\\widehat{APB}) = ${be}^\\circ$ ise $m(\\overset{\\frown}{CD})$ kaç derecedir?`,
        viz: { t: 'geo', pts: { O: [0, 0], A, B, C, D, E: cross(A, C, B, D), P: cross(A, D, B, C) }, circles: [{ c: 'O', r: 3, tone: 'dim' }], segs: ['AC', 'BD', 'PD', 'PC'], angles: [{ a: 'AEB', label: `${al}°` }, { a: 'APB', label: `${be}°` }], hide: ['O'] },
        ans: x,
        wrong: [y, al, al + be / 2, 2 * al, x / 2],
        fmt: DEG,
        sol: [`$m(\\overset{\\frown}{CD}) = x$, $m(\\overset{\\frown}{AB}) = y$ olsun. İki açı da bu yayları görür.`, `İç açı: $\\frac{x + y}{2} = ${al}$, yani $x + y = ${2 * al}$`, `Dış açı: $\\frac{x - y}{2} = ${be}$, yani $x - y = ${2 * be}$`, `Toplayınca: $2x = ${2 * al + 2 * be}$, $x = ${x}^\\circ$`],
      });
    },
    // cyclic quadrilateral
    (r, lv) => {
      const pts4 = { O: [0, 0] as P, A: pol(3, 200), B: pol(3, 290), C: pol(3, 30), D: pol(3, 110) };
      if (lv === 1) {
        const a = r.int(8, 28) * 5;
        return numQ({
          text: `$ABCD$ kirişler dörtgeninde $m(\\widehat{DAB}) = ${a}^\\circ$ ise $m(\\widehat{BCD})$ kaç derecedir?`,
          viz: { t: 'geo', pts: pts4, circles: [{ c: 'O', r: 3, tone: 'dim' }], polys: ['ABCD'], angles: [{ a: 'DAB', label: `${a}°` }, { a: 'BCD', label: '?' }], hide: ['O'], note: 'Şekil ölçekli değildir.' },
          ans: 180 - a,
          wrong: [a, 360 - a, 90 - a / 2, 2 * a],
          fmt: DEG,
          sol: ['Kirişler dörtgeninde karşılıklı açıların toplamı $180^\\circ$.', `$m(\\widehat{C}) = 180 - ${a} = ${180 - a}^\\circ$`],
        });
      }
      if (lv === 2) {
        for (;;) {
          const x0 = r.int(10, 40);
          const p = r.int(2, 4);
          const s = r.int(1, 3);
          const A = p * x0 + r.int(-20, 20);
          const q = A - p * x0;
          const t = 180 - A - s * x0;
          if (A < 40 || A > 140 || t === 0) continue;
          const e1 = `${p}x ${q < 0 ? '- ' + -q : q > 0 ? '+ ' + q : ''}`.trim();
          const e2 = `${s === 1 ? '' : s}x ${t < 0 ? '- ' + -t : '+ ' + t}`;
          return numQ({
            text: `$ABCD$ kirişler dörtgeninde $m(\\widehat{A}) = ${e1}$ ve $m(\\widehat{C}) = ${e2}$ derecedir. Buna göre $m(\\widehat{A})$ kaç derecedir?`,
            viz: { t: 'geo', pts: pts4, circles: [{ c: 'O', r: 3, tone: 'dim' }], polys: ['ABCD'], angles: [{ a: 'DAB', label: e1.replace(/ /g, '') }, { a: 'BCD', label: e2.replace(/ /g, '') }], hide: ['O'], note: 'Şekil ölçekli değildir.' },
            ans: A,
            wrong: [x0, 180 - A, 90, A + p],
            fmt: DEG,
            sol: ['Karşılıklı açılar: $m(\\widehat{A}) + m(\\widehat{C}) = 180^\\circ$', `$${e1} + ${e2} = 180$`, `$${p + s}x = ${180 - q - t}$, yani $x = ${x0}$`, `$m(\\widehat{A}) = ${p} \\cdot ${x0} ${q < 0 ? '- ' + -q : '+ ' + q} = ${A}^\\circ$`],
          });
        }
      }
      const a = r.int(4, 12) * 5;
      let b = r.int(4, 12) * 5;
      if (b === a) b += 5;
      return numQ({
        text: `$ABCD$ kirişler dörtgeninde $[AC]$ köşegeni çemberin çapıdır. $m(\\widehat{BAC}) = ${a}^\\circ$ ve $m(\\widehat{DCA}) = ${b}^\\circ$ ise $m(\\widehat{BAD})$ kaç derecedir?`,
        viz: { t: 'geo', pts: { O: [0, 0], A: [-3, 0], B: pol(3, 2 * a), C: [3, 0], D: pol(3, 180 + 2 * b) }, circles: [{ c: 'O', r: 3, tone: 'dim' }], polys: ['ABCD'], segs: [{ s: 'AC', dash: true }], angles: [{ a: 'BAC', label: `${a}°` }, { a: 'DCA', label: `${b}°` }, { a: 'BAD', label: '?' }], hide: ['O'] },
        ans: 90 + a - b,
        wrong: [90 - a + b, a + b, 180 - a - b, 90 + a + b].filter((w) => w > 0 && w < 180),
        fmt: DEG,
        sol: ['$[AC]$ çap: $m(\\widehat{ADC}) = 90^\\circ$', `$ADC$ üçgeninde $m(\\widehat{CAD}) = 180 - 90 - ${b} = ${90 - b}^\\circ$`, `$m(\\widehat{BAD}) = ${a} + ${90 - b} = ${90 + a - b}^\\circ$`, `Kontrol: $m(\\widehat{BCD}) = (90 - ${a}) + ${b} = ${90 - a + b}^\\circ$; toplam $180^\\circ$.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Kiriş ve teğet
/** a triangle with |BC| = a on the x axis, |CA| = b, |AB| = c */
const tri = (a: number, b: number, c: number): { A: P; B: P; C: P } => {
  const x = (a * a + c * c - b * b) / (2 * a);
  return { A: pt(x, Math.sqrt(Math.max(0.01, c * c - x * x))), B: [0, 0], C: [a, 0] };
};
/** the inscribed circle of ABC: centre, radius, touch points on AB (D), BC (E), CA (F) */
const incircle = (A: P, B: P, C: P) => {
  const a = dist(B, C);
  const b = dist(C, A);
  const c = dist(A, B);
  const s = (a + b + c) / 2;
  const I = pt((a * A[0] + b * B[0] + c * C[0]) / (2 * s), (a * A[1] + b * B[1] + c * C[1]) / (2 * s));
  const r = Math.sqrt(((s - a) * (s - b) * (s - c)) / s);
  const on = (p: P, q: P, t: number): P => pt(p[0] + ((q[0] - p[0]) * t) / dist(p, q), p[1] + ((q[1] - p[1]) * t) / dist(p, q));
  return { I, r: r3(r), D: on(A, B, s - a), E: on(B, C, s - b), F: on(A, C, s - a) };
};
/** two circles (centres M, N) and a common tangent AB; K makes the right triangle MKN */
const commonViz = (R: number, r: number, d: number, inner: boolean, l: { t?: string; d?: string; R?: string; r?: string }): Geo => {
  const ang = Math.acos((inner ? R + r : R - r) / d) / RAD;
  const N: P = [d, 0];
  const A = pol(R, ang);
  const B = inner ? pol(r, 180 + ang, N) : pol(r, ang, N);
  const K = pol(inner ? R + r : R - r, ang);
  return {
    t: 'geo',
    pts: { M: [0, 0], N, A, B, K },
    circles: [{ c: 'M', r: R }, { c: 'N', r }],
    segs: [{ s: 'AB', label: l.t, tone: 'acc' }, { s: 'MN', label: l.d, dash: true }, { s: 'MA', label: l.R }, { s: 'NB', label: l.r }, { s: 'NK', dash: true, tone: 'dim' }, ...(inner ? [{ s: 'AK', dash: true, tone: 'dim' as const }] : [])],
    rights: ['MKN'],
    hide: ['K'],
  };
};
/** an option with a square root: k·√s, k may be a fraction n/d */
const radT = (n: number, d: number, s: number): string => {
  const g = gcd(Math.abs(n), Math.abs(d)) || 1;
  const a = n / g;
  const b = d / g;
  const k = b === 1 ? (a === 1 && s !== 1 ? '' : `${a}`) : fr(a, b);
  return s === 1 ? (b === 1 ? `${a}` : fr(a, b)) : `${k}\\sqrt{${s}}`;
};
const uniq = (right: string, list: string[]) => [...new Set(list)].filter((x) => x !== right);

const kirisTeget: Lesson = {
  id: 'geo-kiris-teget',
  goal: 'Teğetin yarıçapa dikliğini, eşit teğet parçalarını ve ortak teğet uzunluğunu kullanarak uzunluk bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bisiklet zinciri iki dişliyi sarar. Zincirin düz kısmı iki dişliye de yalnız değer: ikisine de **teğet**tir.\n\nBu düz kısmın uzunluğu, dişlilerin boyuna ve aralarındaki uzaklığa bağlıdır. Nasıl hesaplanır? Önce teğetin bir özelliğini bulalım.',
      viz: (() => {
        const f = Math.acos(1.5 / 7) / RAD;
        return { t: 'geo', pts: { M: [0, 0], N: [7, 0], A: pol(3, f), B: pol(1.5, f, [7, 0]), C: pol(3, -f), D: pol(1.5, -f, [7, 0]) }, circles: [{ c: 'M', r: 3 }, { c: 'N', r: 1.5 }], segs: [{ s: 'AB', tone: 'acc' }, { s: 'CD', tone: 'acc' }], hide: ['M', 'N', 'A', 'B', 'C', 'D'] } satisfies Geo;
      })(),
    },
    {
      k: 'explain',
      text: 'Teğet çembere $T$ noktasında değsin. Teğetin $T$ dışındaki her noktası çemberin dışındadır; $O$\'ya uzaklığı $r$\'den büyüktür.\n\nDemek ki $[OT]$, $O$\'dan teğete giden en kısa yoldur. En kısa yol dikmedir: $[OT] \\perp$ teğet ($\\perp$: diktir).',
      viz: (() => {
        const T = pol(3, -60);
        return { t: 'geo', pts: { O: [0, 0], T, S: pol(3.5, 30, T), U: pol(3.5, 210, T), X: pol(2.6, 30, T) }, circles: [{ c: 'O', r: 3 }], lines: [{ l: 'US', tone: 'info' }], segs: [{ s: 'OT', label: 'r' }, { s: 'OX', dash: true, tone: 'dim' }], rights: ['OTS'], hide: ['S', 'U'] } satisfies Geo;
      })(),
      rule: 'Teğet, değme noktasında yarıçapa diktir.',
    },
    {
      k: 'quiz',
      text: '$P$ noktasından çizilen teğet, $O$ merkezli çembere $T$ noktasında değiyor. $|OP| = 13$ ve $r = 5$ ise $|PT|$ kaçtır?',
      viz: (() => {
        const [T] = tangents([0, 0], 5, [13, 0]);
        return { t: 'geo', pts: { O: [0, 0], P: [13, 0], T }, circles: [{ c: 'O', r: 5 }], segs: [{ s: 'OP', label: '13' }, { s: 'OT', label: '5' }, { s: 'PT', label: '?' }], rights: ['OTP'] } satisfies Geo;
      })(),
      options: ['$8$', '$\\sqrt{194}$', '$18$', '$12$', '$10$'],
      answer: 3,
      why: '$OTP$ üçgeni $T$\'de diktir: $|PT| = \\sqrt{13^2 - 5^2} = \\sqrt{144} = 12$. $8 = 13 - 5$ farkı almaktır. $\\sqrt{194}$ kareleri toplamaktır.',
    },
    {
      k: 'explain',
      text: 'Dış bir $P$ noktasından çembere iki teğet çizilir. Değme noktaları $A$ ve $B$ olsun.\n\n$OAP$ ve $OBP$ dik üçgenlerinde $|OA| = |OB| = r$ ve $[OP]$ ortak. Pisagor\'dan $|PA| = |PB|$ çıkar. Üçgenler eş olduğu için $[OP]$, $\\widehat{APB}$\'nin açıortayıdır.',
      viz: (() => {
        const [A, B] = tangents([0, 0], 3, [7, 0]);
        return { t: 'geo', pts: { O: [0, 0], P: [7, 0], A, B }, circles: [{ c: 'O', r: 3 }], segs: [{ s: 'PA', tick: 1 }, { s: 'PB', tick: 1 }, 'OA', 'OB', { s: 'OP', dash: true }], rights: ['OAP', 'OBP'] } satisfies Geo;
      })(),
      rule: 'Dış bir noktadan çembere çizilen iki teğet parçası eşittir: $|PA| = |PB|$.',
    },
    {
      k: 'example',
      text: 'Üç kenara da teğet olan çembere **iç teğet çember** denir. $ABC$ üçgeninde $|AB| = 7$, $|BC| = 8$, $|AC| = 9$. İç teğet çember $[AB]$\'ye $D$\'de değiyor. $|AD|$ kaçtır?',
      viz: (() => {
        const { A, B, C } = tri(8, 9, 7);
        const ic = incircle(A, B, C);
        return { t: 'geo', pts: { A, B, C, D: ic.D, E: ic.E, F: ic.F, I: ic.I }, polys: ['ABC'], circles: [{ c: 'I', r: ic.r, tone: 'info' }], segs: [{ s: 'AD', label: '?' }], hide: ['I'] } satisfies Geo;
      })(),
      lines: ['Her köşeden çıkan iki teğet parçası eşittir: $|AD| = |AF| = x$, $|BD| = |BE| = y$, $|CE| = |CF| = z$', '$x + y = 7$, $y + z = 8$, $x + z = 9$', 'Üçünü topla: $2(x + y + z) = 24$, yani $x + y + z = 12$', '$x = 12 - (y + z) = 12 - 8 = 4$', '$|AD| = 4$'],
    },
    {
      k: 'explain',
      text: 'Dört kenarı da bir çembere teğet olan dörtgene **teğetler dörtgeni** denir. Her köşeden iki eşit teğet parçası çıkar.\n\n$a + c$ toplamında da $b + d$ toplamında da bu dört eşit çiftin birer parçası vardır. Bu yüzden $a + c = b + d$.',
      viz: { t: 'geo', pts: { O: [0, 0], A: tanVertex(3, 150, 250), B: tanVertex(3, 250, 340), C: tanVertex(3, 340, 420), D: tanVertex(3, 60, 150) }, circles: [{ c: 'O', r: 3, tone: 'info' }], polys: ['ABCD'], segs: [{ s: 'AB', label: 'a' }, { s: 'BC', label: 'b' }, { s: 'CD', label: 'c' }, { s: 'DA', label: 'd' }], hide: ['O'] },
      rule: 'Teğetler dörtgeninde karşılıklı kenarların toplamları eşittir: $|AB| + |CD| = |BC| + |DA|$.',
    },
    {
      k: 'input',
      text: '$ABCD$ teğetler dörtgeninde $|AB| = 9$, $|BC| = 7$ ve $|CD| = 6$ birimdir. $|DA|$ kaç birimdir?',
      viz: { t: 'geo', pts: { O: [0, 0], A: tanVertex(3, 150, 250), B: tanVertex(3, 250, 340), C: tanVertex(3, 340, 420), D: tanVertex(3, 60, 150) }, circles: [{ c: 'O', r: 3, tone: 'info' }], polys: ['ABCD'], segs: [{ s: 'AB', label: '9' }, { s: 'BC', label: '7' }, { s: 'CD', label: '6' }, { s: 'DA', label: '?' }], hide: ['O'], note: 'Şekil ölçekli değildir.' },
      answer: 8,
      hints: ['Karşılıklı kenarlar: $[AB]$ ile $[CD]$, $[BC]$ ile $[DA]$.', '$|AB| + |CD| = |BC| + |DA|$'],
      solution: '$9 + 6 = 7 + |DA|$, yani $|DA| = 8$ birim.',
    },
    {
      k: 'explain',
      text: 'İki çembere birden teğet olan doğruya **ortak teğet** denir. Merkezler arası $d$, yarıçaplar $R$ ve $r$ olsun.\n\nKüçük merkezden teğete paralel çiz. Bir dik üçgen oluşur: hipotenüs $d$, bir dik kenar $R - r$. Öbür dik kenar, teğet parçasına eşittir.',
      viz: commonViz(7, 2, 13, false, { t: '?', d: 'd', R: 'R', r: 'r' }),
      rule: 'Dış ortak teğet $\\sqrt{d^2 - (R - r)^2}$, iç ortak teğet $\\sqrt{d^2 - (R + r)^2}$ ($d$: merkezler arası uzaklık).',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Dış ortak teğette iki çember teğetin **aynı** tarafındadır: $R - r$ kullanılır.\n\n**İç ortak teğet** iki çemberin **arasından** geçer. Bu kez yardımcı dik kenar $R + r$ olur. İç ortak teğet yalnız çemberler birbirinden ayrıksa ($d > R + r$) vardır.',
      viz: commonViz(5, 3, 17, true, { t: '?', d: 'd', R: 'R', r: 'r' }),
    },
    {
      k: 'quiz',
      text: 'Yarıçapları $5$ ve $3$ olan iki çemberin merkezleri arası $17$ birimdir. İç ortak teğet parçasının uzunluğu kaç birimdir?',
      options: ['$\\sqrt{285}$', '$9$', '$8$', '$15$', '$\\sqrt{255}$'],
      answer: 3,
      why: 'İç ortak teğette $R + r = 8$: $\\sqrt{17^2 - 8^2} = \\sqrt{225} = 15$. $\\sqrt{285}$ dış ortak teğet formülüyle ($R - r = 2$) bulunur. $9 = 17 - 8$ ise Pisagor değildir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 140 dolayı',
      who: 'Hipparkhos',
      text: 'İznikli Hipparkhos, yıldızların yerini hesaplamak için çemberde açılara karşılık gelen kiriş uzunluklarının tablosunu hazırladı. Bu, bilinen ilk trigonometri tablosudur.\n\nTeğetin yarıçapa dik olduğu ise daha önce Öklid\'in *Elementler*\'inde ispatlanmıştı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bisiklet zincirinin iki dişli arasındaki düz kısmı, iki çemberin dış ortak teğetidir.\n- Motorda kasnakları saran kayışın boyu ortak teğet ve yay uzunluklarıyla hesaplanır. Çapraz bağlanan kayış iç ortak teğet boyunca gider.\n- Yolda düz kesimden virajlı kesime geçiş teğet boyunca yapılır; araç ani dönüş yapmaz.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Teğet, değme noktasında yarıçapa diktir.\n- Dış noktadan çizilen iki teğet parçası eşittir. Teğetler dörtgeninde $a + c = b + d$.\n- Dış ortak teğet $\\sqrt{d^2 - (R - r)^2}$, iç ortak teğet $\\sqrt{d^2 - (R + r)^2}$.\n\nKarıştırma: dış ortak teğette **fark**, iç ortak teğette **toplam** kullanılır.',
    },
  ],
  gens: [
    // tangent length
    (r, lv) => {
      const [a, b, c] = r.pick(TRIPLES);
      const tv = (l: { op?: string; r?: string; t?: string; s?: string }): Geo => {
        const [T] = tangents([0, 0], a, [c, 0]);
        return { t: 'geo', pts: { O: [0, 0], P: [c, 0], T, Q: [a, 0] }, circles: [{ c: 'O', r: a }], segs: [{ s: 'OT', label: l.r }, { s: 'PT', label: l.t }, ...(l.s ? [{ s: 'QP', label: l.s }, { s: 'OQ', dash: true }] : [{ s: 'OP', label: l.op }])], rights: ['OTP'], hide: ['Q'] };
      };
      if (lv === 1)
        return numQ({
          text: `$P$ noktasından çizilen teğet, $O$ merkezli ve $${a}$ birim yarıçaplı çembere $T$ noktasında değiyor. $|OP| = ${c}$ ise $|PT|$ kaç birimdir?`,
          viz: tv({ op: `${c}`, r: `${a}`, t: '?' }),
          ans: b,
          wrong: [c - a, c + a, 2 * b, a + b - c + b],
          sol: ['Teğet yarıçapa diktir: $OTP$ dik üçgen.', `$|PT|^2 = ${c}^2 - ${a}^2 = ${b * b}$`, `$|PT| = ${b}$`],
        });
      if (lv === 2)
        return numQ({
          text: `$O$ merkezli çemberin yarıçapı $${a}$ birimdir. Dışarıdaki $P$ noktasının çembere en yakın uzaklığı $${c - a}$ birimdir. $P$\'den çizilen teğet parçasının uzunluğu kaç birimdir?`,
          viz: tv({ r: `${a}`, t: '?', s: `${c - a}` }),
          ans: b,
          wrong: [c - a, c, 2 * b, a + (c - a)],
          sol: ['En yakın nokta $Q$, $[OP]$ üzerindedir: $|OP| = r + |QP|$', `$|OP| = ${a} + ${c - a} = ${c}$`, `$|PT| = \\sqrt{${c}^2 - ${a}^2} = ${b}$`],
        });
      const ang = r.pick([60, 90, 120]);
      const rr = ang === 120 ? r.pick([3, 6, 9]) : r.int(2, 8);
      // PA = rr·√3 (60°), rr (90°), rr/√3 (120°); area of OAPB = rr · PA
      const [n, d, s] = ang === 60 ? [rr * rr, 1, 3] : ang === 90 ? [rr * rr, 1, 1] : [rr * rr, 3, 3];
      const right = radT(n, d, s);
      const [A, B] = tangents([0, 0], 3, [3 / Math.cos(((90 - ang / 2) * RAD)), 0]);
      return mcq({
        text: `$P$ noktasından $O$ merkezli çembere çizilen teğetler çembere $A$ ve $B$ noktalarında değiyor. $m(\\widehat{APB}) = ${ang}^\\circ$ ve $r = ${rr}$ birim ise $OAPB$ dörtgeninin alanı kaç birimkaredir?`,
        viz: { t: 'geo', pts: { O: [0, 0], P: pt(3 / Math.cos((90 - ang / 2) * RAD), 0), A, B }, circles: [{ c: 'O', r: 3 }], segs: ['PA', 'PB', { s: 'OA', label: `${rr}` }, 'OB', { s: 'OP', dash: true }], angles: [{ a: 'APB', label: `${ang}°` }], rights: ['OAP', 'OBP'] },
        right: $(right),
        wrong: uniq(right, [radT(n, 2 * d, s), radT(2 * n, d, s), radT(n, d, s === 3 ? 1 : 3), radT(n, s === 3 && d === 1 ? 3 : 1, 3), radT(n, 4 * d, s)]).slice(0, 4).map($),
        sol: ['Teğet yarıçapa dik; $[OP]$ açıortay: $m(\\widehat{APO}) = ' + `${ang / 2}^\\circ$`, ang === 90 ? `$OAP$ ikizkenar dik üçgen: $|PA| = ${rr}$` : ang === 60 ? `$OAP$ bir 30-60-90 üçgeni: $|PA| = ${rr}\\sqrt{3}$` : `$OAP$ bir 30-60-90 üçgeni: $|PA| = \\frac{${rr}}{\\sqrt{3}} = ${radT(rr, 3, 3)}$`, `$OAP$ ve $OBP$ eş; alan $= 2 \\cdot \\frac{1}{2} \\cdot r \\cdot |PA| = ${rr} \\cdot |PA|$`, `Alan $= ${right}$`],
      });
    },
    // equal tangent segments
    (r, lv) => {
      if (lv === 1) {
        for (;;) {
          const a = r.int(6, 15);
          const b = r.int(4, 14);
          const c = r.int(4, 12);
          const d = a + c - b;
          if (d < 3 || d === a || b === c) continue;
          const pts = { O: [0, 0] as P, A: tanVertex(3, 150, 250), B: tanVertex(3, 250, 340), C: tanVertex(3, 340, 420), D: tanVertex(3, 60, 150) };
          return numQ({
            text: `$ABCD$ teğetler dörtgeninde $|AB| = ${a}$, $|BC| = ${b}$ ve $|CD| = ${c}$ birimdir. $|DA|$ kaç birimdir?`,
            viz: { t: 'geo', pts, circles: [{ c: 'O', r: 3, tone: 'info' }], polys: ['ABCD'], segs: [{ s: 'AB', label: `${a}` }, { s: 'BC', label: `${b}` }, { s: 'CD', label: `${c}` }, { s: 'DA', label: '?' }], hide: ['O'], note: 'Şekil ölçekli değildir.' },
            ans: d,
            wrong: [a + b - c, b + c - a, a + c, Math.abs(a - b)],
            sol: ['Teğetler dörtgeninde karşılıklı kenarların toplamı eşittir.', `$|AB| + |CD| = |BC| + |DA|$`, `$${a} + ${c} = ${b} + |DA|$, yani $|DA| = ${d}$`],
          });
        }
      }
      if (lv === 2) {
        const x = r.int(2, 9);
        let y = r.int(2, 9);
        let z = r.int(2, 9);
        if (y === x) y = x + 1;
        if (z === x || z === y) z = Math.max(x, y) + 1;
        const ab = x + y;
        const bc = y + z;
        const ac = x + z;
        const { A, B, C } = tri(bc, ac, ab);
        const ic = incircle(A, B, C);
        return numQ({
          text: `$ABC$ üçgeninin iç teğet çemberi $[AB]$ kenarına $D$ noktasında değiyor. $|AB| = ${ab}$, $|BC| = ${bc}$ ve $|AC| = ${ac}$ ise $|AD|$ kaçtır?`,
          viz: { t: 'geo', pts: { A, B, C, D: ic.D, I: ic.I }, polys: ['ABC'], circles: [{ c: 'I', r: ic.r, tone: 'info' }], segs: [{ s: 'AB', label: `${ab}` }, { s: 'BC', label: `${bc}` }, { s: 'CA', label: `${ac}` }, { s: 'AD', label: '?', tone: 'warn' }], hide: ['I'] },
          ans: x,
          wrong: [y, z, x + y + z, ab / 2],
          sol: ['Köşelerden çıkan teğet parçaları: $|AD| = x$, $|BD| = y$, $|CE| = z$', `$x + y = ${ab}$, $y + z = ${bc}$, $x + z = ${ac}$`, `Toplayınca: $x + y + z = \\frac{${ab + bc + ac}}{2} = ${x + y + z}$`, `$x = ${x + y + z} - ${bc} = ${x}$`],
        });
      }
      const [p, q, h] = r.pick(TRIPLES);
      const k = r.pick([1, 2]);
      const [a, b, c] = [p * k, q * k, h * k];
      const ir = (a + b - c) / 2;
      return numQ({
        text: `$ABC$ dik üçgeninde $m(\\widehat{C}) = 90^\\circ$, $|BC| = ${a}$, $|AC| = ${b}$ ve $|AB| = ${c}$ birimdir. Üçgenin iç teğet çemberinin yarıçapı kaç birimdir?`,
        viz: { t: 'geo', pts: { C: [0, 0], B: [a, 0], A: [0, b], I: [ir, ir], D: [ir, 0], E: [0, ir] }, polys: ['ABC'], circles: [{ c: 'I', r: ir, tone: 'info' }], segs: [{ s: 'ID', label: '?', dash: true }, { s: 'IE', dash: true }], rights: ['BCA'], hide: ['D', 'E'] },
        ans: ir,
        wrong: [a + b - c, c / 2, (a * b) / c, (a + b + c) / 2 - b],
        sol: ['$C$ köşesinden çıkan teğet parçaları ve iki yarıçap bir kare oluşturur: ikisi de $r$.', `$A$\'dan: $${b} - r$; $B$\'den: $${a} - r$. İkisinin toplamı hipotenüs:`, `$(${b} - r) + (${a} - r) = ${c}$`, `$2r = ${a + b - c}$, yani $r = ${tex(ir)}$`],
      });
    },
    // common tangents
    (r, lv) => {
      if (lv < 3) {
        const [a, b, c] = r.pick(TRIPLES.filter((t) => t[2] <= 25));
        const sw = r.bool();
        const m = sw ? a : b;
        const L = sw ? b : a;
        const inner = lv === 2;
        const rs = inner ? r.int(1, m - 1) : r.int(1, 6);
        const R = inner ? m - rs : rs + m;
        if (R === rs) return numQ({ text: 'Yarıçapları $7$ ve $2$, merkezleri arası $13$ olan iki çemberin dış ortak teğet parçası kaç birimdir?', viz: commonViz(7, 2, 13, false, { t: '?', d: '13', R: '7', r: '2' }), ans: 12, wrong: [11, 8, 5, 9], sol: ['$\\sqrt{13^2 - 5^2} = 12$'] });
        const other = inner ? (R - rs) : R + rs;
        const alt = c * c - other * other;
        return numQ({
          text: `Yarıçapları $${R}$ ve $${rs}$ birim olan iki çemberin merkezleri arası $${c}$ birimdir. ${inner ? 'İç' : 'Dış'} ortak teğet parçasının uzunluğu kaç birimdir?`,
          viz: commonViz(R, rs, c, inner, { t: '?', d: `${c}`, R: `${R}`, r: `${rs}` }),
          ans: L,
          wrong: [c - m, m, alt > 0 && Number.isInteger(Math.sqrt(alt)) ? Math.sqrt(alt) : c + m, c],
          sol: [inner ? 'İç ortak teğet: yardımcı dik kenar $R + r$.' : 'Dış ortak teğet: yardımcı dik kenar $R - r$.', `$${inner ? `${R} + ${rs}` : `${R} - ${rs}`} = ${m}$`, `Uzunluk: $\\sqrt{${c}^2 - ${m}^2} = \\sqrt{${L * L}} = ${L}$`],
        });
      }
      const R = r.int(3, 12);
      let rs = r.int(1, 8);
      if (rs >= R) rs = R - 1;
      const right = sqrtTex(4 * R * rs);
      return mcq({
        text: `Yarıçapları $${R}$ ve $${rs}$ birim olan iki çember birbirine dıştan teğettir (tek noktada değer). Bu çemberlerin dış ortak teğet parçasının uzunluğu kaç birimdir?`,
        viz: commonViz(R, rs, R + rs, false, { t: '?', R: `${R}`, r: `${rs}` }),
        right: $(right),
        wrong: uniq(right, [sqrtTex(R * rs), `${R + rs}`, sqrtTex(R * R + rs * rs), sqrtTex(2 * R * rs), `${2 * (R - rs) || 1}`, `${R * rs}`]).slice(0, 4).map($),
        sol: ['Dıştan teğet: merkezler arası $d = R + r = ' + `${R + rs}$`, `Dış ortak teğet: $\\sqrt{d^2 - (R - r)^2} = \\sqrt{${(R + rs) ** 2} - ${(R - rs) ** 2}}$`, `$= \\sqrt{${4 * R * rs}} = ${right}$`, 'Genel sonuç: $2\\sqrt{R \\cdot r}$'],
      });
    },
  ],
};

// ---------------------------------------------------------------- Kuvvet
/** P inside a circle: chords AB and CD through P with |PA| = a, |PB| = b, |PC| = c, |PD| = d (a·b = c·d) */
const innerViz = (a: number, b: number, c: number, d: number, labs: [string?, string?, string?, string?], extra: Geo['segs'] = []): Geo => {
  const N = a * b;
  const R = Math.max(a + b, c + d) / 2 + 0.6;
  const OP = Math.sqrt(R * R - N);
  const Pp: P = [OP, 0];
  const ch = (p: number, side: 1 | -1): [P, P] => {
    const cs = Math.max(-1, Math.min(1, (N - p * p) / (2 * p * OP)));
    const al = side * Math.acos(cs);
    const u: P = [Math.cos(al), Math.sin(al)];
    return [pt(OP + p * u[0], p * u[1]), pt(OP - (N / p) * u[0], -(N / p) * u[1])];
  };
  const [A, B] = ch(a, 1);
  const [C, D] = ch(c, -1);
  return {
    t: 'geo',
    pts: { O: [0, 0], P: pt(Pp[0], 0), A, B, C, D },
    circles: [{ c: 'O', r: r3(R) }],
    segs: [{ s: 'PA', label: labs[0] }, { s: 'PB', label: labs[1] }, { s: 'PC', label: labs[2], tone: 'info' }, { s: 'PD', label: labs[3], tone: 'info' }, ...extra],
    hide: ['O'],
  };
};
/** P outside: secants P-A-B (|PA| = a, |PB| = b) and P-C-D, and optionally the tangent PT */
const outerViz = (a: number, b: number, c: number | null, d: number | null, labs: { a?: string; ab?: string; c?: string; cd?: string; t?: string }, tangent = false, r0?: number): Geo => {
  const N = a * b;
  const OP = Math.max(a + b, c && d ? c + d : 0) / 2 + (r0 === undefined ? 0.6 : 0);
  const R = r0 ?? Math.sqrt(OP * OP - N);
  const sec = (p: number, side: 1 | -1): [P, P] => {
    const q = N / p;
    const cs = Math.max(-1, Math.min(1, -(p + q) / (2 * OP)));
    const al = side * Math.acos(cs);
    return [pt(OP + p * Math.cos(al), p * Math.sin(al)), pt(OP + q * Math.cos(al), q * Math.sin(al))];
  };
  const [A, B] = sec(a, 1);
  const g: Geo = { t: 'geo', pts: { O: [0, 0], P: [r3(OP), 0], A, B }, circles: [{ c: 'O', r: r3(R) }], segs: [{ s: 'PA', label: labs.a }, { s: 'AB', label: labs.ab }], hide: ['O'] };
  if (c && d) {
    const [C, D] = sec(c, -1);
    g.pts.C = C;
    g.pts.D = D;
    g.segs!.push({ s: 'PC', label: labs.c, tone: 'info' }, { s: 'CD', label: labs.cd, tone: 'info' });
  }
  if (tangent) {
    const [, T] = tangents([0, 0], R, [OP, 0]);
    g.pts.T = T;
    g.segs!.push({ s: 'PT', label: labs.t, tone: 'acc' });
  }
  return g;
};

const kuvvet: Lesson = {
  id: 'geo-cember-uzunluk',
  goal: 'Kesişen kirişler, teğet ve kesenler için kuvvet bağıntılarıyla çemberde uzunluk bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'İki kiriş bir çemberin içinde kesişince dört parça oluşur. Üç parçayı bilirsen dördüncüyü bulabilir misin?\n\nBu şekildeki parçaları ölç: $4$ ile $6$, $3$ ile $8$. Çarpımlara bak: $4 \\cdot 6 = 24$ ve $3 \\cdot 8 = 24$. Rastlantı mı?',
      viz: innerViz(4, 6, 3, 8, ['4', '6', '3', '8']),
    },
    {
      k: 'explain',
      text: '$[AC]$ ve $[BD]$\'yi çiz. $\\widehat{BAC}$ ile $\\widehat{BDC}$ aynı yayı ($\\overset{\\frown}{BC}$) görür: eşittir. $\\widehat{APC}$ ile $\\widehat{DPB}$ ters açılardır.\n\nAA ile $APC \\sim DPB$. Oran: $\\frac{|PA|}{|PD|} = \\frac{|PC|}{|PB|}$, yani $|PA| \\cdot |PB| = |PC| \\cdot |PD|$.',
      viz: innerViz(4, 6, 3, 8, ['4', '6', '3', '8'], [{ s: 'AC', dash: true, tone: 'vio' }, { s: 'BD', dash: true, tone: 'vio' }]),
      rule: 'Kirişler içte $P$ noktasında kesişirse: $|PA| \\cdot |PB| = |PC| \\cdot |PD|$.',
    },
    {
      k: 'quiz',
      text: 'İki kiriş çemberin içinde $P$ noktasında kesişiyor. $|PA| = 4$, $|PB| = 9$ ve $|PC| = 3$ ise $|PD|$ kaçtır?',
      viz: innerViz(4, 9, 3, 12, ['4', '9', '3', '?']),
      options: ['$10$', '$\\frac{27}{4}$', '$12$', '$6$', '$16$'],
      answer: 2,
      why: '$4 \\cdot 9 = 3 \\cdot |PD|$, yani $|PD| = 12$. $10$, çarpım yerine toplamları eşitlemektir. $\\frac{27}{4}$ ise oranı yanlış kurmaktır.',
    },
    {
      k: 'explain',
      text: '$P$ dışarıda olsun. $P$\'den bir teğet ($T$\'de değer) ve bir kesen ($A$ ve $B$\'den geçer) çiz.\n\n$\\widehat{PTA}$ teğet-kiriş açı, $\\widehat{PBT}$ çevre açıdır; ikisi de $\\overset{\\frown}{AT}$\'nin yarısı. $\\widehat{P}$ ortak. AA ile $PTA \\sim PBT$: $\\frac{|PT|}{|PB|} = \\frac{|PA|}{|PT|}$.',
      viz: outerViz(4, 9, null, null, {}, true),
      rule: 'Teğet ve kesen: $|PT|^2 = |PA| \\cdot |PB|$ ($A$ yakın, $B$ uzak kesişim noktası).',
    },
    {
      k: 'example',
      text: '$P$ dışarıda bir nokta. $|PA| = 4$ ve $|AB| = 5$. $[PT]$ teğet ise $|PT|$ kaçtır?',
      viz: outerViz(4, 9, null, null, { a: '4', ab: '5', t: '?' }, true),
      lines: ['Kesenin tamamı: $|PB| = |PA| + |AB| = 4 + 5 = 9$', '$|PT|^2 = |PA| \\cdot |PB| = 4 \\cdot 9 = 36$', '$|PT| = 6$', 'Dikkat: $4 \\cdot 5$ değil, $4 \\cdot 9$. Dış parça, **tüm** kesenle çarpılır.'],
    },
    {
      k: 'explain',
      text: 'Aynı $P$ noktasından iki kesen çizilirse ikisinin çarpımı da aynı $|PT|^2$ değerine eşittir:\n\n$$|PA| \\cdot |PB| = |PT|^2 = |PC| \\cdot |PD|$$\n\nHer kesende dış parça ile tüm kesen çarpılır.',
      viz: outerViz(3, 12, 4, 9, { a: '3', ab: '9', c: '4', cd: '5' }),
      rule: 'İki kesen: $|PA| \\cdot |PB| = |PC| \\cdot |PD|$ (dış parça · tüm kesen).',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'En sık hata: dış parçayı iç parçayla çarpmak. $|PA| \\cdot |AB|$ **yanlış**tır; $|PA| \\cdot |PB|$ doğrudur.\n\nKural tek bir dille söylenebilir: uzunluklar hep $P$\'den ölçülür. İçte $P$ iki parçanın arasındadır; dışta iki nokta da $P$\'nin aynı yanındadır.',
    },
    {
      k: 'input',
      text: '$P$ dışarıda bir nokta. $|PA| = 3$, $|AB| = 9$ ve $|PC| = 4$ birimdir. $|CD|$ kaç birimdir?',
      viz: outerViz(3, 12, 4, 9, { a: '3', ab: '9', c: '4', cd: '?' }),
      answer: 5,
      hints: ['Önce tüm keseni yaz: $|PB| = 3 + 9 = 12$.', '$3 \\cdot 12 = 4 \\cdot |PD|$'],
      solution: '$|PD| = \\frac{36}{4} = 9$. $|CD| = |PD| - |PC| = 9 - 4 = 5$ birim.',
    },
    {
      k: 'explain',
      text: 'Çarpım yalnız $P$\'ye bağlıdır; hangi kesen çizilirse çizilsin aynı çıkar. Bu sayıya $P$\'nin çembere göre **kuvveti** denir.\n\nMerkezden geçen keseni seç. $P$ dışarıdaysa parçalar $|OP| - r$ ve $|OP| + r$; çarpım $|OP|^2 - r^2$. $P$ içerideyse çarpım $r^2 - |OP|^2$.',
      viz: { t: 'geo', pts: { O: [0, 0], P: [10, 0], A: [6, 0], B: [-6, 0], T: tangents([0, 0], 6, [10, 0])[0] }, circles: [{ c: 'O', r: 6 }], segs: [{ s: 'PA', label: '|OP|−r' }, { s: 'AB', dash: true }, { s: 'OT', label: 'r' }, { s: 'PT', tone: 'acc' }], rights: ['OTP'] },
      rule: '$P$\'nin kuvveti: dışarıda $|OP|^2 - r^2$, içeride $r^2 - |OP|^2$. Her kesen için çarpım bu sayıdır.',
    },
    {
      k: 'quiz',
      text: 'Yarıçapı $7$ olan çemberin içinde, merkezden $3$ birim uzakta bir $P$ noktası var. $P$\'den geçen bir kirişin bir parçası $5$ ise öbür parçası kaçtır?',
      options: ['$\\frac{58}{5}$', '$8$', '$5$', '$\\frac{21}{5}$'],
      answer: 1,
      why: 'Kuvvet: $r^2 - |OP|^2 = 49 - 9 = 40$. $5 \\cdot x = 40$, $x = 8$. $\\frac{58}{5}$ kareleri toplamaktır. $5$, $P$\'yi kirişin orta noktası sanmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Bu dersin bağıntıları Öklid\'in *Elementler*\'inin 3. kitabındadır. İçte kesişen kirişlerde çarpımların eşitliği ile dış noktadan teğet ve kesen bağıntısı art arda iki önerme olarak ispatlanır.\n\n"Kuvvet" adı ise çok sonra, 19. yüzyılda verildi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Ufuk uzaklığı: $h$ yükseklikteki göz, Dünya\'ya teğet bakar. $d^2 = h(2R + h)$ ($R$: Dünya\'nın yarıçapı). $100$ m yükseklikten ufuk yaklaşık $36$ km uzaktadır.\n- Restoratörler bir kemerin yarıçapını, kemerin genişliği ve yüksekliğinden kesişen kirişler bağıntısıyla bulur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İçte: $|PA| \\cdot |PB| = |PC| \\cdot |PD|$.\n- Dışta: $|PT|^2 = |PA| \\cdot |PB| = |PC| \\cdot |PD|$.\n- Bu çarpım $P$\'nin kuvvetidir: dışta $|OP|^2 - r^2$, içte $r^2 - |OP|^2$.\n\nKarıştırma: dışarıda dış parça, iç parçayla değil, **tüm** kesenle çarpılır.',
    },
  ],
  gens: [
    // chords inside
    (r, lv) => {
      if (lv === 1) {
        for (;;) {
          const a = r.int(2, 9);
          const b = r.int(a + 1, 14);
          const c = r.int(2, 12);
          const N = a * b;
          if (N % c || c === a || c === b) continue;
          const d = N / c;
          if (d === c) continue;
          return numQ({
            text: `İki kiriş çemberin içinde $P$ noktasında kesişiyor. $|PA| = ${a}$, $|PB| = ${b}$ ve $|PC| = ${c}$ ise $|PD|$ kaçtır?`,
            viz: innerViz(a, b, c, d, [`${a}`, `${b}`, `${c}`, '?']),
            ans: d,
            wrong: [a + b - c, (c * b) / a, (a * c) / b, N],
            sol: ['İçte kesişen kirişler: $|PA| \\cdot |PB| = |PC| \\cdot |PD|$', `$${a} \\cdot ${b} = ${c} \\cdot |PD|$`, `$|PD| = \\frac{${N}}{${c}} = ${d}$`],
          });
        }
      }
      if (lv === 2) {
        for (;;) {
          const x0 = r.int(2, 8);
          const k = r.int(1, 6);
          const N = x0 * (x0 + k);
          const ds = [];
          for (let i = 2; i * i < N; i++) if (N % i === 0 && i !== x0) ds.push(i);
          if (!ds.length) continue;
          const c = r.pick(ds);
          const d = N / c;
          return numQ({
            text: `İki kiriş çemberin içinde $P$ noktasında kesişiyor. $|PA| = x$, $|PB| = x + ${k}$, $|PC| = ${c}$ ve $|PD| = ${d}$ ise $x$ kaçtır?`,
            viz: innerViz(x0, x0 + k, c, d, ['x', `x+${k}`, `${c}`, `${d}`]),
            ans: x0,
            wrong: [x0 + k, (c + d - k) / 2, x0 + 1, x0 - 1],
            sol: [`$x(x + ${k}) = ${c} \\cdot ${d} = ${N}$`, `$x^2 + ${k}x - ${N} = 0$`, `$(x - ${x0})(x + ${x0 + k}) = 0$`, `Uzunluk pozitif: $x = ${x0}$`],
          });
        }
      }
      for (;;) {
        const x = r.int(3, 12);
        const a = r.int(Math.ceil(x / 3), x - 1);
        if ((x * x) % a) continue;
        const b = (x * x) / a;
        const rad = (a + b) / 2;
        const R = rad;
        const OP = R - a;
        return numQ({
          text: `$[AB]$ çaplı çemberde $[CD]$ kirişi $[AB]$\'ye diktir ve onu $P$ noktasında kesiyor. $|CD| = ${2 * x}$ ve $|PA| = ${a}$ ise çemberin yarıçapı kaç birimdir?`,
          viz: { t: 'geo', pts: { O: [0, 0], A: [-R, 0], B: [R, 0], P: pt(-OP, 0), C: pt(-OP, x), D: pt(-OP, -x) }, circles: [{ c: 'O', r: R }], segs: ['AB', { s: 'CD', label: `${2 * x}` }, { s: 'PA', label: `${a}`, tone: 'info' }], rights: ['BPC'], note: undefined },
          ans: rad,
          wrong: [a + b, x, b, (x + a) / 2],
          sol: ['Çap, kendisine dik kirişi ortalar: $|PC| = |PD| = ' + `${x}$`, `$|PA| \\cdot |PB| = |PC| \\cdot |PD|$: $${a} \\cdot |PB| = ${x * x}$`, `$|PB| = ${b}$, çap $= ${a} + ${b} = ${a + b}$`, `Yarıçap: $\\frac{${a + b}}{2} = ${tex(rad)}$`],
        });
      }
    },
    // tangent and secant from outside
    (r, lv) => {
      for (;;) {
        const t = r.int(4, 12);
        const a = r.int(2, t - 1);
        if ((t * t) % a) continue;
        const b = (t * t) / a;
        if (lv === 1)
          return numQ({
            text: `$P$ noktasından çizilen kesen çemberi $A$ ve $B$ noktalarında kesiyor; $[PT]$ teğettir. $|PA| = ${a}$ ve $|AB| = ${b - a}$ ise $|PT|$ kaçtır?`,
            viz: outerViz(a, b, null, null, { a: `${a}`, ab: `${b - a}`, t: '?' }, true),
            ans: t,
            wrong: [Math.sqrt(a * (b - a)), b, a * (b - a), (a + b) / 2, b - a].filter((w) => w !== t && Number.isInteger(w)),
            sol: [`Tüm kesen: $|PB| = ${a} + ${b - a} = ${b}$`, `$|PT|^2 = |PA| \\cdot |PB| = ${a} \\cdot ${b} = ${t * t}$`, `$|PT| = ${t}$`],
          });
        if (lv === 2)
          return numQ({
            text: `$P$ noktasından çembere çizilen teğet parçası $|PT| = ${t}$ birimdir. $P$\'den geçen bir kesen çemberi $A$ ve $B$ noktalarında kesiyor ve $|PA| = ${a}$. $|AB|$ kaç birimdir?`,
            viz: outerViz(a, b, null, null, { a: `${a}`, ab: '?', t: `${t}` }, true),
            ans: b - a,
            wrong: [b, (t * t) / a - 2 * a > 0 ? (t * t) / a - 2 * a : t - a, t - a, t + a],
            sol: [`$|PT|^2 = |PA| \\cdot |PB|$: $${t * t} = ${a} \\cdot |PB|$`, `$|PB| = ${b}$`, `$|AB| = ${b} - ${a} = ${b - a}$`],
          });
        // secant through the centre
        if (b - a < 2) continue;
        const R = (b - a) / 2;
        return numQ({
          text: `$P$ noktasından çembere çizilen teğet parçası $${t}$ birimdir. $P$\'den çizilen bir kesen çemberin merkezinden geçiyor ve çembere $P$\'ye yakın olan noktası $P$\'den $${a}$ birim uzakta. Çemberin yarıçapı kaç birimdir?`,
          viz: outerViz(a, b, null, null, { a: `${a}`, t: `${t}` }, true, R),
          ans: R,
          wrong: [b - a, b, t - a, (t * t) / (2 * a)].filter((w) => w !== R),
          sol: [`$|PT|^2 = |PA| \\cdot |PB|$: $${t * t} = ${a} \\cdot |PB|$, yani $|PB| = ${b}$`, `Kesen merkezden geçiyor: $[AB]$ bir çap.`, `Çap $= ${b} - ${a} = ${b - a}$`, `Yarıçap $= ${tex(R)}$`],
        });
      }
    },
    // power from r and |OP|
    (r, lv) => {
      if (lv === 3) {
        const [a, b, c] = r.pick(TRIPLES);
        const k = r.pick([1, 2]);
        const R = a * k;
        const h = (c - a) * k;
        const name = r.pick(['Ali', 'Ece', 'Can', 'Elif']);
        return numQ({
          text: `Yarıçapı $${R}$ m olan dairesel bir göletin kıyısı bir çemberdir. ${name}, kıyıya en yakın uzaklığı $${h}$ m olan bir noktada duruyor. Buradan kıyıya teğet olarak gerilen ipin değme noktasına kadar uzunluğu kaç metredir?`,
          viz: { t: 'geo', pts: { O: [0, 0], P: [c, 0], Q: [a, 0], T: tangents([0, 0], a, [c, 0])[0] }, circles: [{ c: 'O', r: a }], segs: [{ s: 'QP', label: `${h}` }, { s: 'OQ', label: `${R}`, dash: true }, { s: 'PT', label: '?', tone: 'acc' }], hide: ['Q', 'O'] },
          ans: b * k,
          wrong: [c * k, h, R + h, 2 * R, b * k + h].filter((w) => w !== b * k),
          unit: 'm',
          sol: ['Merkezden geçen keseni düşün: $|PA| = ' + `${h}$, $|PB| = ${h} + 2 \\cdot ${R} = ${h + 2 * R}$`, `$|PT|^2 = ${h} \\cdot ${h + 2 * R} = ${h * (h + 2 * R)}$`, `$|PT| = ${b * k}$ m`],
        });
      }
      for (;;) {
        const R = r.int(4, 12);
        const OP = lv === 1 ? r.int(1, R - 1) : r.int(R + 1, R + 8);
        const N = Math.abs(R * R - OP * OP);
        const ds: number[] = [];
        for (let i = 1; i * i < N; i++) if (N % i === 0) ds.push(i);
        const ok = ds.filter((p) => (lv === 1 ? p + N / p <= 2 * R && N / p - p <= 2 * OP : p + N / p <= 2 * OP));
        if (!ok.length) continue;
        const p = r.pick(ok);
        const q = N / p;
        if (lv === 1)
          return numQ({
            text: `Yarıçapı $${R}$ birim olan çemberin içinde, merkezden $${OP}$ birim uzakta bir $P$ noktası var. $P$\'den geçen bir kirişin bir parçası $${p}$ birim ise öbür parçası kaç birimdir?`,
            viz: innerViz(p, q, p, q, [`${p}`, '?', undefined, undefined]),
            ans: q,
            wrong: [(R * R + OP * OP) / p, p, 2 * R - p, (R - OP) * (R + OP) - p],
            sol: [`$P$\'nin kuvveti: $r^2 - |OP|^2 = ${R * R} - ${OP * OP} = ${N}$`, `$${p} \\cdot x = ${N}$`, `$x = ${q}$`],
          });
        return numQ({
          text: `Yarıçapı $${R}$ birim olan çemberin merkezine $${OP}$ birim uzaklıkta bir $P$ noktası var. $P$\'den çizilen bir kesen çemberi $A$ ve $B$ noktalarında kesiyor; $|PA| = ${p}$. $|AB|$ kaç birimdir?`,
          viz: outerViz(p, q, null, null, { a: `${p}`, ab: '?' }),
          ans: q - p,
          wrong: [q, (R * R + OP * OP) / p - p, 2 * R, OP - R],
          sol: [`$P$\'nin kuvveti: $|OP|^2 - r^2 = ${OP * OP} - ${R * R} = ${N}$`, `$|PA| \\cdot |PB| = ${N}$: $|PB| = \\frac{${N}}{${p}} = ${q}$`, `$|AB| = ${q} - ${p} = ${q - p}$`],
        });
      }
    },
  ],
};

// ---------------------------------------------------------------- Daire
/** a sector with radius r (drawn with radius 3) and central angle a */
const sectorViz = (a: number, l: { r?: string; a?: string; arc?: string; chord?: boolean }): Geo => ({
  t: 'geo',
  pts: { O: [0, 0], A: [3, 0], B: pol(3, a) },
  circles: [{ c: 'O', r: 3, dash: true, tone: 'dim' }],
  arcs: [{ c: 'O', from: 'A', to: 'B', label: l.arc }],
  segs: [{ s: 'OA', label: l.r }, 'OB', ...(l.chord ? ['AB'] : [])],
  angles: [{ a: 'AOB', label: l.a, reflex: a > 180 }],
});
const ALPHAS = [30, 36, 40, 45, 60, 72, 90, 120, 135, 150, 180, 240, 270];

const daire: Lesson = {
  id: 'geo-daire',
  goal: 'Dairenin, daire diliminin, daire kesmesinin ve halkanın alanını; yay uzunluğunu hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir pizza $8$ eşit dilime kesiliyor. Bir dilimin alanı ne kadar? Dilimin kenarındaki kabuk ne kadar uzun?\n\nİkisi de dilimin **merkez açısına** bağlıdır: $\\frac{360^\\circ}{8} = 45^\\circ$. Bu derste hesabın nedenini göreceksin.',
      viz: (() => {
        const p = (i: number) => pol(3, i * 45);
        return { t: 'geo', pts: { O: [0, 0], A: p(0), B: p(1), C: p(2), D: p(3), E: p(4), F: p(5), G: p(6), H: p(7) }, circles: [{ c: 'O', r: 3 }], segs: ['AE', 'BF', 'CG', 'DH'], arcs: [{ c: 'O', from: 'A', to: 'B', label: '?' }], angles: [{ a: 'AOB', label: '45°' }], hide: ['O', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] } satisfies Geo;
      })(),
    },
    {
      k: 'explain',
      text: 'Ortaokuldan biliyorsun: çevre $2\\pi r$, alan $\\pi r^2$. $\\pi \\approx 3,14$ her çemberde çevrenin çapa oranıdır.\n\nAlan neden $\\pi r^2$? Daireyi dilimlere kes, dilimleri ters düz yan yana diz. Dilim arttıkça şekil, eni $\\pi r$ (çevrenin yarısı) ve boyu $r$ olan dikdörtgene yaklaşır.',
      viz: {
        t: 'dyn',
        param: { label: 'Dilim sayısı', min: 4, max: 16, step: 2, value: 8 },
        view: (v) => {
          const m = v / 2;
          const R = 2;
          const w = (Math.PI * R) / m;
          const pts: Record<string, P> = {};
          let path = '';
          for (let i = 0; i <= m; i++) {
            pts[`B${i}`] = pt(i * w, 0);
            pts[`T${i}`] = pt((i + 0.5) * w, R);
            path += `B${i}T${i}`;
          }
          return { t: 'geo', pts, polys: [{ p: path + 'T0', fill: 'acc' }], segs: [{ s: `B0B${m}`, label: 'πr' }, { s: 'B0T0', label: 'r' }], hide: Object.keys(pts) };
        },
        caption: (v) => `$${v}$ dilim: şekil, eni $\\pi r$ ve boyu $r$ olan bir dikdörtgene benziyor. Alan $\\pi r \\cdot r = \\pi r^2$.`,
      },
      rule: 'Çemberin çevresi $2\\pi r$, dairenin alanı $\\pi r^2$\'dir.',
    },
    {
      k: 'explain',
      text: 'Merkez açısı $\\alpha$ olan yay, çemberin $\\frac{\\alpha}{360}$\'ı kadardır. Bu yüzden uzunluğu da çevrenin o kadarıdır:\n\n$$\\ell = 2\\pi r \\cdot \\frac{\\alpha}{360}$$\n\nSürgüyle açıyı değiştir: yay uzunluğu açıyla aynı oranda büyür.',
      viz: {
        t: 'dyn',
        param: { label: 'α', min: 30, max: 330, step: 30, value: 90, unit: '°' },
        view: (v) => sectorViz(v, { r: '6', a: `${v}°`, arc: 'ℓ' }),
        caption: (v) => `$r = 6$ için $\\ell = 2\\pi \\cdot 6 \\cdot \\frac{${v}}{360} = ${piT(v, 30)}$`,
      },
      rule: 'Yay uzunluğu: $\\ell = 2\\pi r \\cdot \\frac{\\alpha}{360^\\circ}$ ($\\alpha$: merkez açı).',
    },
    {
      k: 'quiz',
      text: 'Yarıçapı $9$ cm olan çemberde merkez açısı $40^\\circ$ olan yayın uzunluğu kaç cm\'dir?',
      viz: sectorViz(40, { r: '9', a: '40°', arc: '?' }),
      options: ['$9\\pi$', '$\\pi$', '$18\\pi$', '$2\\pi$'],
      answer: 3,
      why: '$\\ell = 2\\pi \\cdot 9 \\cdot \\frac{40}{360} = 18\\pi \\cdot \\frac{1}{9} = 2\\pi$. $9\\pi$ dilimin alanıdır; $18\\pi$ bütün çevredir; $\\pi$, $2$ çarpanını unutmaktır.',
    },
    {
      k: 'explain',
      text: 'İki yarıçap ve aralarındaki yayın sınırladığı bölgeye **daire dilimi** denir. Alanı da dairenin $\\frac{\\alpha}{360}$\'ı kadardır:\n\n$$A = \\pi r^2 \\cdot \\frac{\\alpha}{360}$$\n\nKısa yol: dilim, tabanı $\\ell$ ve yüksekliği $r$ olan bir üçgene benzer: $A = \\frac{\\ell \\cdot r}{2}$.',
      viz: sectorViz(100, { r: 'r', a: 'α', arc: 'ℓ' }),
      rule: 'Daire dilimi alanı: $\\pi r^2 \\cdot \\frac{\\alpha}{360^\\circ} = \\frac{\\ell \\cdot r}{2}$.',
    },
    {
      k: 'example',
      text: 'Yarıçapı $6$ cm, merkez açısı $120^\\circ$ olan daire diliminin alanı ve yay uzunluğu nedir?',
      viz: sectorViz(120, { r: '6', a: '120°' }),
      lines: ['Dilim, dairenin $\\frac{120}{360} = \\frac{1}{3}$\'üdür.', 'Alan: $\\pi \\cdot 6^2 \\cdot \\frac{1}{3} = 12\\pi$ cm²', 'Yay: $\\ell = 2\\pi \\cdot 6 \\cdot \\frac{1}{3} = 4\\pi$ cm', 'Kontrol: $\\frac{\\ell \\cdot r}{2} = \\frac{4\\pi \\cdot 6}{2} = 12\\pi$'],
    },
    {
      k: 'explain',
      text: 'Bir kiriş ile gördüğü yay arasındaki bölgeye **daire kesmesi** denir.\n\nKesme = dilim − üçgen. Merkez açı $90^\\circ$ ise $OAB$ dik üçgendir: kesme $\\frac{\\pi r^2}{4} - \\frac{r^2}{2}$ olur.',
      viz: { t: 'geo', pts: { O: [0, 0], A: [3, 0], B: [0, 3] }, circles: [{ c: 'O', r: 3, dash: true, tone: 'dim' }], polys: [{ p: 'OAB', fill: 'info' }], arcs: [{ c: 'O', from: 'A', to: 'B', label: 'kesme' }], segs: [{ s: 'OA', label: 'r' }, { s: 'OB', label: 'r' }], rights: ['AOB'] },
      rule: 'Daire kesmesi = daire dilimi − $OAB$ üçgeni. Üçgenin alanı: $\\frac{1}{2} r^2 \\sin \\alpha$.',
    },
    {
      k: 'input',
      text: 'Yarıçapı $10$ cm, merkez açısı $72^\\circ$ olan daire diliminin alanı $k\\pi$ cm² ise $k$ kaçtır?',
      viz: sectorViz(72, { r: '10', a: '72°' }),
      answer: 20,
      hints: ['$\\frac{72}{360} = \\frac{1}{5}$', 'Dairenin alanı $100\\pi$; dilim bunun beşte biri.'],
      solution: '$\\pi \\cdot 10^2 \\cdot \\frac{72}{360} = 100\\pi \\cdot \\frac{1}{5} = 20\\pi$, yani $k = 20$.',
    },
    {
      k: 'explain',
      text: 'Aynı merkezli iki çember arasında kalan bölgeye **daire halkası** denir. Alanı: büyük daire − küçük daire.\n\n$$A = \\pi R^2 - \\pi r^2 = \\pi(R^2 - r^2)$$\n\nDikkat: $\\pi(R - r)^2$ değildir. $R = 5$, $r = 3$ için doğrusu $16\\pi$, yanlışı $4\\pi$.',
      viz: { t: 'geo', pts: { O: [0, 0], A: pol(5, 30), B: pol(3, 150) }, circles: [{ c: 'O', r: 5, fill: 'acc' }, { c: 'O', r: 3 }], segs: [{ s: 'OA', label: 'R' }, { s: 'OB', label: 'r' }] },
      rule: 'Daire halkasının alanı: $\\pi(R^2 - r^2)$.',
    },
    {
      k: 'quiz',
      text: 'Aynı merkezli iki çemberden büyüğünün $[AB]$ kirişi küçük çembere teğettir. $|AB| = 12$ ise halkanın alanı kaçtır?',
      viz: { t: 'geo', pts: { O: [0, 0], A: [-6, -3], B: [6, -3], T: [0, -3] }, circles: [{ c: 'O', r: 6.708 }, { c: 'O', r: 3 }], segs: [{ s: 'AB', label: '12' }, { s: 'OT', dash: true }, { s: 'OB', dash: true }], rights: ['OTB'] },
      options: ['$144\\pi$', '$12\\pi$', '$36\\pi$', '$6\\pi$', '$72\\pi$'],
      answer: 2,
      why: 'Teğet yarıçapa diktir ve $T$ kirişi ortalar. $OTB$ üçgeninde $R^2 - r^2 = 6^2 = 36$. Alan $\\pi(R^2 - r^2) = 36\\pi$. $144\\pi$ kirişin tamamını kullanmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 250 dolayı',
      who: 'Arşimet',
      text: 'Arşimet, *Dairenin Ölçümü* adlı kısa eserinde dairenin alanının, dik kenarları $r$ ve $2\\pi r$ olan dik üçgenin alanına eşit olduğunu ispatladı.\n\nAynı eserde çemberin içine ve dışına 96 kenarlı çokgenler çizerek $\\frac{223}{71} < \\pi < \\frac{22}{7}$ buldu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Pizza ve pasta dilimleri daire dilimidir. Farklı boydaki pizzalar alanlarıyla karşılaştırılır.\n- Koşu pistinde dış kulvarın yayı iç kulvarınkinden uzundur. Bu yüzden virajlı yarışlarda başlangıç çizgileri kaydırılır.\n- Borunun kesiti bir halkadır; malzeme miktarı halkanın alanıyla hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Çevre $2\\pi r$, alan $\\pi r^2$.\n- Yay $2\\pi r \\cdot \\frac{\\alpha}{360}$; dilim $\\pi r^2 \\cdot \\frac{\\alpha}{360} = \\frac{\\ell \\cdot r}{2}$.\n- Kesme = dilim − üçgen. Halka $\\pi(R^2 - r^2)$.\n\nKarıştırma: yay uzunluğunda $r$, alanda $r^2$ vardır.',
    },
  ],
  gens: [
    // arc length
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick(ALPHAS);
        const rr = r.int(2, 12);
        const right = piT(rr * a, 180);
        return mcq({
          text: `Yarıçapı $${rr}$ cm olan çemberde merkez açısı $${a}^\\circ$ olan yayın uzunluğu kaç cm\'dir?`,
          viz: sectorViz(a, { r: `${rr}`, a: `${a}°`, arc: '?' }),
          right: $(right),
          wrong: uniq(right, [piT(rr * rr * a, 360), piT(rr * a, 360), piT(2 * rr), piT(rr * (360 - a), 180), piT(rr * a, 90), piT(a, 180), piT(rr * rr * a, 180), piT(rr * a, 60), piT(rr * a, 120), piT(rr * (360 - a), 360)]).slice(0, 4).map($),
          sol: [`$\\ell = 2\\pi r \\cdot \\frac{\\alpha}{360}$`, `$\\ell = 2\\pi \\cdot ${rr} \\cdot \\frac{${a}}{360} = ${right}$ cm`],
        });
      }
      if (lv === 2) {
        const a = r.pick(ALPHAS);
        const rr = r.int(2, 12);
        return numQ({
          text: `Yarıçapı $${rr}$ cm olan çemberde bir yayın uzunluğu $${piT(rr * a, 180)}$ cm\'dir. Bu yayı gören merkez açı kaç derecedir?`,
          viz: sectorViz(a, { r: `${rr}`, a: '?' }),
          ans: a,
          wrong: [a / 2, 2 * a, 360 - a, 180 - a].filter((w) => w > 0 && w < 360),
          fmt: DEG,
          sol: [`$2\\pi \\cdot ${rr} \\cdot \\frac{\\alpha}{360} = ${piT(rr * a, 180)}$`, `Her iki yanı $2\\pi \\cdot ${rr}$ ile böl: $\\frac{\\alpha}{360} = ${fr(a / gcd(a, 360), 360 / gcd(a, 360))}$`, `$\\alpha = ${a}^\\circ$`],
        });
      }
      const t = r.pick([15, 20, 25, 30, 36, 40, 45, 50, 60, 70, 75, 80]);
      const rr = r.int(3, 12);
      const right = piT(rr * t, 90);
      return mcq({
        text: `Yarıçapı $${rr}$ cm olan çemberde $C$ noktası büyük yay üzerindedir ve $m(\\widehat{ACB}) = ${t}^\\circ$. Küçük $AB$ yayının uzunluğu kaç cm\'dir?`,
        viz: { t: 'geo', pts: { O: [0, 0], A: pol(3, -t), B: pol(3, t), C: [-3, 0] }, circles: [{ c: 'O', r: 3, tone: 'dim' }], arcs: [{ c: 'O', from: 'A', to: 'B', label: '?' }], segs: ['CA', 'CB', { s: 'OA', label: `${rr}`, dash: true }], angles: [{ a: 'ACB', label: `${t}°` }] },
        right: $(right),
        wrong: uniq(right, [piT(rr * t, 180), piT(rr * (360 - 2 * t), 180), piT(rr * rr * t, 180), piT(rr * t, 45), piT(rr * t, 360)]).slice(0, 4).map($),
        sol: [`Çevre açı yayın yarısıdır: $m(\\overset{\\frown}{AB}) = 2 \\cdot ${t} = ${2 * t}^\\circ$`, `$\\ell = 2\\pi \\cdot ${rr} \\cdot \\frac{${2 * t}}{360} = ${right}$ cm`],
      });
    },
    // sector and segment
    (r, lv) => {
      if (lv < 3) {
        const a = r.pick(ALPHAS);
        const rr = r.int(2, 12);
        const right = piT(rr * rr * a, 360);
        if (lv === 1)
          return mcq({
            text: `Yarıçapı $${rr}$ cm, merkez açısı $${a}^\\circ$ olan daire diliminin alanı kaç cm²\'dir?`,
            viz: sectorViz(a, { r: `${rr}`, a: `${a}°` }),
            right: $(right),
            wrong: uniq(right, [piT(rr * a, 180), piT(rr * rr * a, 180), piT(rr * rr * (360 - a), 360), piT(rr * rr), piT(rr * a, 360), piT(rr * rr * a, 720), piT(rr * rr * a, 90)]).slice(0, 4).map($),
            sol: [`$A = \\pi r^2 \\cdot \\frac{\\alpha}{360}$`, `$A = \\pi \\cdot ${rr * rr} \\cdot \\frac{${a}}{360} = ${right}$ cm²`],
          });
        const l = piT(rr * a, 180);
        return mcq({
          text: `Yarıçapı $${rr}$ cm olan bir daire diliminin yay uzunluğu $${l}$ cm\'dir. Dilimin alanı kaç cm²\'dir?`,
          viz: sectorViz(a, { r: `${rr}`, arc: l.replace('\\pi', 'π').replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2') }),
          right: $(right),
          wrong: uniq(right, [piT(rr * rr * a, 180), l, piT(rr * rr), piT(rr * rr * a, 720), piT(rr * rr * rr * a, 360)]).slice(0, 4).map($),
          sol: ['Dilim alanı: $A = \\frac{\\ell \\cdot r}{2}$', `$A = \\frac{${l} \\cdot ${rr}}{2} = ${right}$ cm²`],
        });
      }
      const a = r.pick([90, 60]);
      const rr = 2 * r.int(1, 6);
      const R2 = rr * rr;
      const right = a === 90 ? `${piT(R2, 4)} - ${R2 / 2}` : `${piT(R2, 6)} - ${radT(R2, 4, 3)}`;
      const wrong = a === 90 ? [`${piT(R2, 4)} + ${R2 / 2}`, `${piT(R2, 4)} - ${R2}`, `${piT(R2, 2)} - ${R2 / 2}`, `${piT(R2)} - ${R2 / 2}`] : [`${piT(R2, 6)} + ${radT(R2, 4, 3)}`, `${piT(R2, 6)} - ${radT(R2, 2, 3)}`, `${piT(R2, 3)} - ${radT(R2, 4, 3)}`, `${piT(R2, 6)} - ${R2 / 2}`];
      return mcq({
        text: `$O$ merkezli, $${rr}$ cm yarıçaplı çemberde $m(\\widehat{AOB}) = ${a}^\\circ$. $[AB]$ kirişi ile küçük $AB$ yayı arasındaki daire kesmesinin alanı kaç cm²\'dir?`,
        viz: { t: 'geo', pts: { O: [0, 0], A: [3, 0], B: pol(3, a) }, circles: [{ c: 'O', r: 3, dash: true, tone: 'dim' }], polys: [{ p: 'OAB', fill: 'info' }], arcs: [{ c: 'O', from: 'A', to: 'B', label: '?' }], segs: [{ s: 'OA', label: `${rr}` }], angles: [{ a: 'AOB', label: `${a}°` }] },
        right: $(right),
        wrong: wrong.map($),
        sol: [`Dilim: $\\pi \\cdot ${R2} \\cdot \\frac{${a}}{360} = ${piT(R2, a === 90 ? 4 : 6)}$`, a === 90 ? `Dik üçgen $OAB$: $\\frac{${rr} \\cdot ${rr}}{2} = ${R2 / 2}$` : `Eşkenar üçgen $OAB$: $\\frac{1}{2} \\cdot ${rr}^2 \\cdot \\sin 60^\\circ = ${radT(R2, 4, 3)}$`, `Kesme = dilim − üçgen $= ${right}$`],
      });
    },
    // circle and annulus
    (r, lv) => {
      if (lv === 1) {
        const rr = r.int(2, 12);
        const back = r.bool();
        const right = back ? piT(2 * rr) : piT(rr * rr);
        return mcq({
          text: back ? `Alanı $${piT(rr * rr)}$ cm² olan dairenin çevresi kaç cm\'dir?` : `Çevresi $${piT(2 * rr)}$ cm olan dairenin alanı kaç cm²\'dir?`,
          viz: { t: 'geo', pts: { O: [0, 0], A: [3, 0] }, circles: [{ c: 'O', r: 3, fill: 'acc' }], segs: [{ s: 'OA', label: 'r' }] },
          right: $(right),
          wrong: uniq(right, back ? [piT(rr), piT(4 * rr), piT(rr * rr), piT(2 * rr * rr), piT(rr, 2), piT(8 * rr), piT(rr * rr * 4)] : [piT(4 * rr * rr), piT(2 * rr * rr), piT(rr * rr, 2), piT(2 * rr), piT(rr), piT(rr * rr, 4), piT(4 * rr)]).slice(0, 4).map($),
          sol: back ? [`$\\pi r^2 = ${piT(rr * rr)}$, yani $r = ${rr}$`, `Çevre: $2\\pi \\cdot ${rr} = ${right}$ cm`] : [`$2\\pi r = ${piT(2 * rr)}$, yani $r = ${rr}$`, `Alan: $\\pi \\cdot ${rr}^2 = ${right}$ cm²`],
        });
      }
      if (lv === 2) {
        const R = r.int(4, 13);
        const rs = r.int(1, R - 1);
        const right = piT(R * R - rs * rs);
        return mcq({
          text: `Aynı merkezli iki çemberin yarıçapları $${R}$ cm ve $${rs}$ cm\'dir. Aralarında kalan daire halkasının alanı kaç cm²\'dir?`,
          viz: { t: 'geo', pts: { O: [0, 0], A: pol(R, 30), B: pol(rs, 150) }, circles: [{ c: 'O', r: R, fill: 'acc' }, { c: 'O', r: rs }], segs: [{ s: 'OA', label: `${R}` }, { s: 'OB', label: `${rs}` }] },
          right: $(right),
          wrong: uniq(right, [piT((R - rs) ** 2), piT(R * R + rs * rs), piT(2 * (R - rs)), piT(R * R), piT(2 * (R * R - rs * rs))]).slice(0, 4).map($),
          sol: ['Halka = büyük daire − küçük daire', `$\\pi \\cdot ${R}^2 - \\pi \\cdot ${rs}^2 = \\pi(${R * R} - ${rs * rs}) = ${right}$ cm²`],
        });
      }
      const a = r.int(2, 10);
      const right = piT(a * a);
      return mcq({
        text: `Aynı merkezli iki çemberden büyüğünün $[AB]$ kirişi küçük çembere teğettir. $|AB| = ${2 * a}$ cm ise iki çember arasındaki halkanın alanı kaç cm²\'dir?`,
        viz: { t: 'geo', pts: { O: [0, 0], A: [-4, -2], B: [4, -2], T: [0, -2] }, circles: [{ c: 'O', r: Math.sqrt(20) }, { c: 'O', r: 2 }], segs: [{ s: 'AB', label: `${2 * a}` }, { s: 'OT', label: 'r', dash: true }, { s: 'OB', label: 'R', dash: true }], rights: ['OTB'], note: 'Şekil ölçekli değildir.' },
        right: $(right),
        wrong: uniq(right, [piT(4 * a * a), piT(2 * a), piT(a * a, 2), piT(2 * a * a), piT(a), piT(a * a, 4), piT(4 * a)]).slice(0, 4).map($),
        sol: ['Teğet, değme noktasında yarıçapa diktir; $T$ kirişi ortalar: $|TB| = ' + `${a}$`, `$OTB$ dik üçgen: $R^2 - r^2 = ${a}^2 = ${a * a}$`, `Halka: $\\pi(R^2 - r^2) = ${right}$ cm²`],
      });
    },
  ],
};

export default [temel, aci, kirisTeget, kuvvet, daire] satisfies Lesson[];
