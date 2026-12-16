// İleri · Çizge kuramı
import type { Geo, Lesson, Rng, SegSpec, Tone } from '../types';
import { mcq, numQ } from '../../core/q';
import { tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

/** points on a circle: the first point on top, then counter-clockwise */
function ring(n: number, r = 2): Record<string, [number, number]> {
  const out: Record<string, [number, number]> = {};
  for (let i = 0; i < n; i++) {
    const a = Math.PI / 2 + (2 * Math.PI * i) / n;
    out[LETTERS[i]] = [Math.round(r * Math.cos(a) * 1000) / 1000, Math.round(r * Math.sin(a) * 1000) / 1000];
  }
  return out;
}

/** a drawing of a graph whose vertices sit on a circle */
function ringGraph(n: number, edges: [number, number][]): Geo {
  return { t: 'geo', pts: ring(n), segs: edges.map(([a, b]) => LETTERS[a] + LETTERS[b]) };
}

/** a random connected simple graph on n vertices: a random tree and some extra edges */
function randomConnected(r: Rng, n: number, extra: number): [number, number][] {
  const edges: [number, number][] = [];
  const has = (a: number, b: number) => edges.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  for (let v = 1; v < n; v++) edges.push([r.int(0, v - 1), v]);
  let tries = 0;
  while (extra > 0 && tries < 200) {
    tries++;
    const a = r.int(0, n - 1);
    const b = r.int(0, n - 1);
    if (a === b || has(a, b)) continue;
    edges.push([Math.min(a, b), Math.max(a, b)]);
    extra--;
  }
  return edges;
}

function degrees(n: number, edges: [number, number][]): number[] {
  const d = Array(n).fill(0);
  for (const [a, b] of edges) {
    d[a]++;
    d[b]++;
  }
  return d;
}

/** a colouring with k colours (1..k), or null (brute force, n ≤ 8) */
function colourWith(n: number, edges: [number, number][], k: number): number[] | null {
  const col = Array(n).fill(0);
  const ok = (v: number): boolean => {
    if (v === n) return true;
    for (let c = 1; c <= k; c++) {
      if (edges.some(([a, b]) => (a === v && col[b] === c) || (b === v && col[a] === c))) continue;
      col[v] = c;
      if (ok(v + 1)) return true;
      col[v] = 0;
    }
    return false;
  };
  return ok(0) ? col : null;
}

/** the smallest number of colours */
function chromatic(n: number, edges: [number, number][]): number {
  for (let k = 1; k <= n; k++) if (colourWith(n, edges, k)) return k;
  return n;
}

/** greedy colouring in the order 0, 1, 2, ...: each vertex takes the smallest colour its earlier neighbours do not use */
function greedy(n: number, edges: [number, number][]): number[] {
  const col: number[] = [];
  for (let v = 0; v < n; v++) {
    const used = new Set<number>();
    for (const [a, b] of edges) {
      if (a === v && b < v) used.add(col[b]);
      if (b === v && a < v) used.add(col[a]);
    }
    let c = 1;
    while (used.has(c)) c++;
    col.push(c);
  }
  return col;
}

const degList = (d: number[]) => d.join(', ');

/** the colours 1, 2, 3, 4 of a colouring, the same in every drawing of the file */
const PAL: Tone[] = ['acc', 'info', 'ok', 'vio'];

/** a small coloured disc around each vertex: cols[name] = colour number (1..4) */
function paint(cols: Record<string, number>, r = 0.28): NonNullable<Geo['circles']> {
  return Object.entries(cols).map(([c, k]) => ({ c, r, fill: PAL[k - 1], tone: PAL[k - 1] }));
}

/** a walk drawn edge by edge: the first k edges in colour with an arrow, the rest dashed */
function walk(g: Geo, order: string[], k: number): Geo {
  const segs: SegSpec[] = order.map((s, i) => (i < k ? { s, tone: 'acc', arrow: true } : { s, tone: 'dim', dash: true }));
  const at = k === 0 ? order[0][0] : order[k - 1][1];
  return { ...g, segs, circles: [{ c: at, r: 0.3, tone: 'warn', fill: 'warn' }] };
}

// ---------------------------------------------------------------- Çizge: nokta ve çizgi
const TEMEL_G: Geo = {
  t: 'geo',
  pts: { A: [0, 2], B: [2, 3], C: [4, 2], D: [3, 0], E: [1, 0] },
  segs: ['AB', 'BC', 'CD', 'DE', 'EA', 'BD', 'BE'],
};

const temel: Lesson = {
  id: 'ileri-cizge-temel',
  goal: 'Bir çizgenin köşelerini, kenarlarını ve derecelerini okuyabilir, derece toplamının kenar sayısının iki katı olduğunu ispatlayıp tokalaşma sorularında kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir partide dört kişiye "kaç kişiyle tokalaştın?" diye soruyorsun. Yanıtlar: $3$, $3$, $2$, $1$.\n\nBiri yanlış sayıyor olmalı. Kimseyi izlemeden bunu nasıl anlarız? Bu dersin sonunda yanıt tek satır olacak.',
    },
    {
      k: 'explain',
      text: 'Bir **çizge**, noktalardan ve bazı nokta çiftlerini birleştiren çizgilerden oluşur. Noktalara **köşe**, çizgilere **kenar** denir.\n\nKenarla bağlı iki köşe **komşu**dur. Bu derste her kenar iki farklı köşeyi bağlar ve iki köşe arasında en çok bir kenar olur: **basit çizge**.',
      viz: TEMEL_G,
    },
    {
      k: 'explain',
      text: 'Bir köşeye değen kenar sayısına o köşenin **derecesi** denir; $d(v)$ diye yazılır.\n\nŞekilde $d(B) = 4$: $B$ köşesi $A$, $C$, $D$, $E$ ile komşudur. $d(A) = 2$.',
      viz: { ...TEMEL_G, texts: [{ at: [2, 3.6], s: 'd = 4', tone: 'acc' }] },
      rule: 'Bir köşenin derecesi, o köşeye değen kenar sayısıdır.',
    },
    {
      k: 'quiz',
      text: 'Aynı çizgede $E$ köşesinin derecesi kaçtır?',
      viz: TEMEL_G,
      options: ['$2$', '$4$', '$3$', '$1$', '$5$'],
      answer: 2,
      why: '$E$ köşesi $A$, $D$ ve $B$ ile komşu: $d(E) = 3$. $EB$ kenarını unutan $2$ bulur.',
    },
    {
      k: 'example',
      text: 'İspat: Her çizgede derecelerin toplamı, kenar sayısının iki katıdır.',
      lines: [
        'Her kenarın iki ucu var. Bütün uçları sayalım.',
        'Kenarlara göre say: $A$ kenar, her birinde $2$ uç. Toplam $2A$ uç.',
        'Köşelere göre say: $v$ köşesinde $d(v)$ uç var. Toplam $d(v_1) + d(v_2) + \\dots$',
        'Aynı şeyi iki yoldan saydık; sonuçlar eşit: $\\sum d(v) = 2A$. ($\\sum$: "toplam")',
        'Şekilde: $2 + 4 + 2 + 3 + 3 = 14 = 2 \\cdot 7$. Kenar sayısı $7$.',
      ],
      viz: {
        t: 'dyn',
        param: { label: 'Çizilen kenar', min: 0, max: 7, value: 0 },
        play: true,
        view: (k) => {
          const order = TEMEL_G.segs as string[];
          const d: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, E: 0 };
          for (const e of order.slice(0, k)) {
            d[e[0]]++;
            d[e[1]]++;
          }
          const off: Record<string, [number, number]> = { A: [-0.55, 2], B: [2, 3.55], C: [4.55, 2], D: [3.35, -0.45], E: [0.65, -0.45] };
          return {
            ...TEMEL_G,
            segs: order.map((s, i) => (i < k ? { s, tone: i === k - 1 ? 'warn' : 'acc' } : { s, tone: 'dim', dash: true })),
            texts: Object.keys(d).map((v) => ({ at: off[v], s: String(d[v]), tone: 'ok' as Tone })),
            hide: ['A', 'B', 'C', 'D', 'E'],
          };
        },
        caption: (k) => (k === 0 ? 'Henüz kenar yok: bütün dereceler $0$.' : `$${k}$ kenar çizildi. Son kenar iki ucundaki köşenin derecesini birer artırdı. Toplam: $${2 * k} = 2 \\cdot ${k}$.`),
      },
    },
    {
      k: 'explain',
      text: 'Herkesin herkesle tokalaştığı çizgeye **tam çizge** denir: $K_n$. Her köşenin derecesi $n - 1$. Derece toplamı $n(n-1)$, kenar sayısı bunun yarısı. Sürgüyle $n$\'yi değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 3, max: 7, value: 4 },
        view: (n) => {
          const e: [number, number][] = [];
          for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) e.push([i, j]);
          return ringGraph(n, e);
        },
        caption: (n) => `$K_{${n}}$: her köşenin derecesi $${n - 1}$, kenar sayısı $\\frac{${n} \\cdot ${n - 1}}{2} = ${(n * (n - 1)) / 2}$.`,
      },
      rule: '$n$ köşeli tam çizgede $\\frac{n(n-1)}{2}$ kenar vardır.',
    },
    {
      k: 'input',
      text: '$12$ kişilik bir toplantıda herkes herkesle bir kez tokalaşıyor. Toplam kaç tokalaşma olur?',
      answer: 66,
      viz: (() => {
        const pts: Record<string, [number, number]> = {};
        const names: string[] = [];
        for (let i = 0; i < 12; i++) {
          const a = Math.PI / 2 + (2 * Math.PI * i) / 12;
          const nm = i === 0 ? 'A' : `P${i}`;
          names.push(nm);
          pts[nm] = [Math.round(2 * Math.cos(a) * 1000) / 1000, Math.round(2 * Math.sin(a) * 1000) / 1000];
        }
        return { t: 'geo', pts, segs: names.slice(1).map((n) => ({ s: 'A' + n, tone: 'acc' as Tone })), circles: names.map((c) => ({ c, r: 0.12, fill: 'fg' as Tone })), hide: names, note: 'Bir kişinin tokalaşmaları: 11 kenar.' } as Geo;
      })(),
      hints: ['Her kişi $11$ kişiyle tokalaşır. Derece toplamı $12 \\cdot 11$.', 'Her tokalaşma iki kez sayıldı.'],
      solution: 'Derece toplamı $12 \\cdot 11 = 132$. Her tokalaşma iki ucunda sayılır: $132 / 2 = 66$ tokalaşma.',
    },
    {
      k: 'explain',
      tag: 'neden',
      text: 'Sonuç: **derecesi tek olan köşelerin sayısı çifttir.**\n\nNeden? Derece toplamı $2A$, yani çift. Çift dereceleri çıkar; kalan toplam yine çift. Kalan toplam tek sayılardan oluşuyor. Tek sayıda tek sayının toplamı tektir. O hâlde tek dereceli köşeler çift sayıdadır.\n\nŞekilde tek dereceli köşeler $D$ ve $E$: iki tane.',
      viz: { ...TEMEL_G, circles: [{ c: 'D', r: 0.3, tone: 'warn' }, { c: 'E', r: 0.3, tone: 'warn' }], texts: [{ at: [3.6, -0.5], s: 'd = 3', tone: 'warn' }, { at: [0.4, -0.5], s: 'd = 3', tone: 'warn' }] },
      rule: 'Her çizgede derecesi tek olan köşelerin sayısı çifttir (tokalaşma önermesi).',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Toplamın çift olması **yetmez**. $3, 3, 1, 1$ toplamı $8$, ama basit çizge olamaz.\n\nİki köşenin derecesi $3$ ise ikisi de öteki üç köşeyle komşudur. O zaman son iki köşenin derecesi en az $2$ olur, $1$ olamaz.',
      viz: {
        t: 'geo',
        pts: { A: [0, 1.5], B: [3, 1.5], C: [1.5, 3], D: [1.5, 0] },
        segs: [{ s: 'AB', tone: 'ok' }, { s: 'AC', tone: 'ok' }, { s: 'AD', tone: 'ok' }, { s: 'BC', tone: 'ok' }, { s: 'BD', tone: 'ok' }],
        texts: [{ at: [-0.75, 1.5], s: '3', tone: 'ok' }, { at: [3.75, 1.5], s: '3', tone: 'ok' }, { at: [1.5, 3.6], s: '2 (1 değil)', tone: 'err' }, { at: [1.5, -0.6], s: '2 (1 değil)', tone: 'err' }],
        hide: ['A', 'B', 'C', 'D'],
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi basit bir çizgenin köşe dereceleri **olamaz**?',
      options: ['$2, 2, 2$', '$3, 3, 3, 3$', '$2, 2, 1, 1$', '$3, 2, 2, 1, 1$', '$1, 1, 1, 1$'],
      answer: 3,
      why: '$3 + 2 + 2 + 1 + 1 = 9$ tektir; derece toplamı her zaman çifttir. Ötekiler: üçgen, $K_4$, dört köşeli bir yol ve iki ayrı kenar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1736',
      who: 'Leonhard Euler',
      text: 'Euler, Königsberg köprüleri sorusunu çözerken şehri noktalara ve çizgilere indirgedi. Mesafe ve şekil önemsizdi; yalnız neyin neye bağlı olduğu önemliydi. Çizge kuramı böyle doğdu.\n\n"Çizge" (İngilizce *graph*) adını 1878\'de James Joseph Sylvester kullandı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Sosyal ağda kişiler köşe, arkadaşlıklar kenardır; bir kişinin derecesi arkadaş sayısıdır.\n- Metro haritası bir çizgedir: duraklar köşe, raylar kenar.\n- Arama motorları web sayfalarını köşe, bağlantıları kenar olarak görür.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Çizge: köşeler ve kenarlar. Derece: köşeye değen kenar sayısı.\n- $\\sum d(v) = 2A$, çünkü her kenarın iki ucu var.\n- Tek dereceli köşe sayısı çifttir.\n\nKarıştırma: **köşe sayısı** ile **derece** farklıdır. Partideki $3, 3, 2, 1$ toplamı $9$: biri yanlış sayıyor.',
    },
  ],
  gens: [
    // edges from the degrees
    (r, lv) => {
      const n = lv === 1 ? r.int(4, 5) : lv === 2 ? r.int(6, 7) : 8;
      const edges = randomConnected(r, n, lv === 1 ? r.int(1, 2) : lv === 2 ? r.int(3, 6) : r.int(6, 12));
      const d = degrees(n, edges);
      const s = d.reduce((a, b) => a + b, 0);
      return numQ({
        text: `Bir çizgenin köşe dereceleri: $${degList(d)}$. Çizgenin kaç kenarı vardır?`,
        ans: s / 2,
        wrong: [s, n, s / 2 + 1, s / 2 - 1, Math.max(...d)],
        sol: [`Dereceleri topla: $${d.join(' + ')} = ${s}$`, 'Her kenar iki köşenin derecesine $1$ ekler: $\\sum d(v) = 2A$.', `$A = ${s} / 2 = ${s / 2}$`],
      });
    },
    // handshakes
    (r, lv) => {
      const n = lv === 1 ? r.int(4, 12) : r.int(8, 40);
      const all = (n * (n - 1)) / 2;
      if (lv === 3) {
        return numQ({
          text: `Bir toplantıda herkes herkesle tam bir kez tokalaştı. Toplam $${tex(all)}$ tokalaşma oldu. Toplantıda kaç kişi vardı?`,
          ans: n,
          wrong: [n - 1, n + 1, 2 * n, Math.round(Math.sqrt(all))],
          sol: ['$n$ kişide tokalaşma sayısı $\\frac{n(n-1)}{2}$.', `$\\frac{n(n-1)}{2} = ${all}$, yani $n(n-1) = ${2 * all}$`, `Ardışık iki sayının çarpımı: $${n} \\cdot ${n - 1} = ${2 * all}$`, `$n = ${n}$`],
        });
      }
      const miss = lv === 2 ? r.int(1, 5) : 0;
      return numQ({
        text: miss ? `$${n}$ kişilik bir toplantıda herkes herkesle bir kez tokalaşacaktı. Ama birbirine küs $${miss}$ çift tokalaşmadı. Kaç tokalaşma oldu?` : `$${n}$ kişilik bir toplantıda herkes herkesle bir kez tokalaşıyor. Toplam kaç tokalaşma olur?`,
        ans: all - miss,
        wrong: [n * (n - 1) - miss, n * n, all, all - 2 * miss, (n * (n + 1)) / 2 - miss],
        sol: [`Her kişi $${n - 1}$ kişiyle tokalaşır: derece toplamı $${n} \\cdot ${n - 1} = ${n * (n - 1)}$`, `Her tokalaşma iki kez sayıldı: $${n * (n - 1)} / 2 = ${all}$`, ...(miss ? [`Olmayan $${miss}$ tokalaşmayı çıkar: $${all} - ${miss} = ${all - miss}$`] : [])],
      });
    },
    // the missing degree
    (r, lv) => {
      const n = lv === 1 ? 5 : lv === 2 ? 6 : 8;
      const edges = randomConnected(r, n, lv === 1 ? r.int(1, 3) : lv === 2 ? r.int(3, 6) : r.int(6, 12));
      const d = degrees(n, edges);
      const m = edges.length;
      const known = d.slice(0, n - 1);
      const s = known.reduce((a, b) => a + b, 0);
      return numQ({
        text: `$${n}$ köşeli bir çizgede $${m}$ kenar var. Köşelerden $${n - 1}$ tanesinin dereceleri: $${degList(known)}$. Son köşenin derecesi kaçtır?`,
        ans: d[n - 1],
        wrong: [m - s > 0 ? m - s : d[n - 1] + 2, d[n - 1] + 1, d[n - 1] - 1, 2 * m - s + 2, n - 1],
        sol: [`Derece toplamı $2A = 2 \\cdot ${m} = ${2 * m}$`, `Bilinenlerin toplamı: $${s}$`, `Son köşe: $${2 * m} - ${s} = ${d[n - 1]}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Euler yolu
const KONIG: Geo = {
  t: 'geo',
  pts: { A: [0, 0], B: [0, 3], C: [0, -3], D: [4, 0], P1: [-0.9, 1.5], P2: [0.9, 1.5], P3: [-0.9, -1.5], P4: [0.9, -1.5] },
  segs: ['AP1', 'P1B', 'AP2', 'P2B', 'AP3', 'P3C', 'AP4', 'P4C', 'AD', 'BD', 'CD'],
  hide: ['P1', 'P2', 'P3', 'P4'],
  note: 'A: ada, B ve C: iki kıyı, D: doğu yakası. Her çizgi bir köprü.',
};

const HOUSE: Geo = {
  t: 'geo',
  pts: { A: [0, 0], B: [2, 0], C: [2, 2], D: [0, 2], E: [1, 3.2] },
  segs: ['AB', 'BC', 'CD', 'DA', 'AC', 'BD', 'DE', 'EC'],
};

const BOW: Geo = {
  t: 'geo',
  pts: { O: [0, 0], A: [-1.5, -1], B: [-3, 0], C: [-1.5, 1], D: [1.5, 1], E: [3, 0], F: [1.5, -1] },
};
const BOW_WALK = ['OA', 'AB', 'BC', 'CO', 'OD', 'DE', 'EF', 'FO'];
const HOUSE_WALK = ['AB', 'BC', 'CA', 'AD', 'DC', 'CE', 'ED', 'DB'];

const EULER_OPTS = ['Euler devresi var (yani Euler yolu da var).', 'Euler yolu var ama Euler devresi yok.', 'Ne Euler yolu ne Euler devresi var.', 'Euler devresi var ama Euler yolu yok.', 'Yalnız kenar sayısına bakarak karar verilir.'];

const eulerYolu: Lesson = {
  id: 'ileri-euler-yolu',
  goal: 'Bir çizgede Euler yolu ve Euler devresi olup olmadığına tek dereceli köşeleri sayarak karar verebilir ve bu koşulun neden gerekli olduğunu ispatlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Königsberg şehrinde bir nehir, bir ada ve yedi köprü vardı. Halkın sorusu: her köprüden **tam bir kez** geçen bir yürüyüş yapılabilir mi?\n\nŞehri sadeleştir: her kara parçası bir köşe, her köprü bir kenar.',
      viz: KONIG,
    },
    {
      k: 'explain',
      text: 'Her kenardan tam bir kez geçen yürüyüşe **Euler yolu** denir. Başladığı köşeye dönen Euler yoluna **Euler devresi** denir.\n\n"Bu şekli kalemi kaldırmadan, hiçbir çizgiden iki kez geçmeden çizebilir misin?" sorusu da aynı sorudur. Oynat: kalem her kenardan bir kez geçip başa dönüyor.',
      viz: {
        t: 'dyn',
        param: { label: 'Çizilen kenar', min: 0, max: 8, value: 0 },
        play: true,
        view: (k) => walk(BOW, BOW_WALK, k),
        caption: (k) => (k === 0 ? 'Kalem $O$ köşesinde, hiçbir kenar çizilmedi.' : k < 8 ? `$${k}$ kenar çizildi; kalem $${BOW_WALK[k - 1][1]}$ köşesinde.` : '$8$ kenarın hepsi bir kez çizildi ve kalem başladığı $O$ köşesine döndü: bir Euler devresi.'),
      },
    },
    {
      k: 'explain',
      tag: 'neden',
      text: 'Yürüyüşün ortasında bir köşeye her uğrayışında bir kenarla girer, başka bir kenarla çıkarsın. Kenarlar o köşede **ikişer ikişer** harcanır.\n\nO hâlde başlangıç ve bitiş dışındaki her köşenin derecesi çift olmalı.',
      viz: {
        t: 'geo',
        pts: { V: [0, 0], P: [-2.2, 1.1], Q: [2.2, 1.1], R: [-2.2, -1.1], S: [2.2, -1.1] },
        segs: [{ s: 'PV', arrow: true, tone: 'acc', label: 'gir' }, { s: 'VQ', arrow: true, tone: 'acc', label: 'çık' }, { s: 'RV', arrow: true, tone: 'info', label: 'gir' }, { s: 'VS', arrow: true, tone: 'info', label: 'çık' }],
        hide: ['P', 'Q', 'R', 'S'],
        note: 'İki uğrayış, her biri 2 kenar: d(V) = 4.',
      },
      rule: 'Euler yolunda başlangıç ve bitiş dışındaki her köşenin derecesi çifttir.',
    },
    {
      k: 'quiz',
      text: 'Königsberg çizgesinde kaç köşenin derecesi tektir?',
      viz: KONIG,
      options: ['$0$', '$2$', '$4$', '$1$', '$3$'],
      answer: 2,
      why: '$d(A) = 5$, $d(B) = 3$, $d(C) = 3$, $d(D) = 3$. Dördü de tek. Bir yürüyüşte en çok iki köşe (başlangıç ve bitiş) tek dereceli olabilir; demek ki yürüyüş imkânsız.',
    },
    {
      k: 'example',
      text: 'İspat: Bir çizgede Euler yolu varsa tek dereceli köşe sayısı $0$ veya $2$\'dir.',
      lines: [
        'Euler yolu $v_0 \\to v_1 \\to \\dots \\to v_m$ olsun; her kenar bir kez geçilir.',
        'Ara köşe: her geçişte bir giriş ve bir çıkış kenarı. Bu köşenin derecesine $2$ eklenir.',
        'Başlangıç $v_0$: geçişlere ek olarak bir çıkış kenarı. Bitiş $v_m$: ek bir giriş kenarı.',
        '$v_0 \\ne v_m$ ise bu ikisinin derecesi tek, ötekiler çift: tam $2$ tek köşe.',
        '$v_0 = v_m$ ise (devre) ek giriş ve çıkış aynı köşede birleşir: hiç tek köşe yok.',
      ],
    },
    {
      k: 'explain',
      text: 'Tersi de doğrudur. Çizge **bağlı** ise (her köşeden her köşeye bir yol varsa):\n\n- Tek dereceli köşe yoksa Euler devresi vardır.\n- Tam $2$ tek dereceli köşe varsa Euler yolu vardır; yol birinde başlar, ötekinde biter.\n\nŞekilde $A$ ve $B$ tek: çizime $A$\'dan başla.',
      viz: {
        t: 'dyn',
        param: { label: 'Çizilen kenar', min: 0, max: 8, value: 0 },
        play: true,
        view: (k) => walk(HOUSE, HOUSE_WALK, k),
        caption: (k) => (k === 0 ? 'Kalem tek dereceli $A$ köşesinde.' : k < 8 ? `$${k}$ kenar çizildi; kalem $${HOUSE_WALK[k - 1][1]}$ köşesinde.` : '$8$ kenarın hepsi bir kez çizildi. Yol $A$\'da başladı, öteki tek dereceli köşe $B$\'de bitti.'),
      },
      rule: 'Bağlı bir çizgede: tek dereceli köşe sayısı $0$ ise Euler devresi, $2$ ise Euler yolu vardır; başka durumda yoktur.',
    },
    {
      k: 'input',
      text: 'Königsberg\'e yeni köprüler yapılacak. Her köprüden tam bir kez geçip **başladığın yere dönen** bir yürüyüş için en az kaç yeni köprü gerekir?',
      answer: 2,
      viz: { ...KONIG, note: undefined, texts: [{ at: [1.5, 0.35], s: '5', tone: 'warn' }, { at: [0.6, 3.25], s: '3', tone: 'warn' }, { at: [0.6, -3.3], s: '3', tone: 'warn' }, { at: [4.45, -0.45], s: '3', tone: 'warn' }] },
      hints: ['Devre için tek dereceli köşe kalmamalı. Şimdi $4$ tane var.', 'Bir köprü iki köşenin derecesini birer artırır: iki tek köşeyi çift yapar.'],
      solution: 'Bir yeni köprü en çok $2$ tek köşeyi düzeltir. $4$ tek köşe için en az $2$ köprü gerekir. Örnek: $B$–$C$ ve $A$–$D$ arasına köprü. Artık bütün dereceler çift.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Derece koşulu **bağlı** çizge için geçerlidir. İki ayrı üçgende bütün dereceler $2$, yani çift. Ama tek yürüyüşle iki üçgeni birden dolaşamazsın.\n\nÖnce çizgenin tek parça olduğunu denetle.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [2, 0], C: [1, 1.7], D: [3.5, 0], E: [5.5, 0], F: [4.5, 1.7] },
        segs: ['AB', 'BC', 'CA', 'DE', 'EF', 'FD'],
      },
    },
    {
      k: 'quiz',
      text: 'Bağlı bir çizgenin köşe dereceleri $2, 4, 3, 3, 2$. Hangisi doğrudur?',
      options: EULER_OPTS,
      answer: 1,
      why: 'Tek dereceli köşe sayısı $2$: Euler yolu var, iki tek köşenin birinde başlar ötekinde biter. Devre için tek köşe olmamalıydı.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1736',
      who: 'Leonhard Euler',
      text: 'Euler, Königsberg yürüyüşünün imkânsız olduğunu ispatladı ve genel koşulu yazdı. Koşulun **yeterli** olduğunun tam ispatı 1873\'te Carl Hierholzer\'in ölümünden sonra yayımlanan makalesinde yer aldı.\n\nKönigsberg bugün Rusya\'daki Kaliningrad şehridir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Kar küreme ve çöp toplama araçları her sokaktan bir kez geçen rotalar arar: Euler yolu sorusu.\n- DNA dizilemede kısa parçalar bir çizgenin kenarları olur; genom, bir Euler yolu olarak birleştirilir.\n- Bir çizim robotu, kalemi en az kaldırarak çizmek için aynı hesabı yapar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Euler yolu: her kenardan bir kez. Euler devresi: üstelik başa dönen.\n- Bağlı çizgede tek köşe sayısı $0$ → devre; $2$ → yol; fazlası → hiçbiri.\n- Neden: ara köşelerde kenarlar ikişer harcanır.\n\nKarıştırma: Euler yolu **kenarlardan**, köşelerden değil, birer kez geçer.',
      viz: { t: 'table', head: ['Tek köşe sayısı (bağlı çizge)', 'Sonuç'], rows: [['$0$', 'Euler devresi'], ['$2$', 'Euler yolu, devre yok'], ['$4$ veya daha çok', 'Hiçbiri']] },
    },
  ],
  gens: [
    // decide from the degrees
    (r, lv) => {
      const n = lv === 1 ? r.int(4, 5) : lv === 2 ? r.int(5, 6) : r.int(7, 8);
      const target = r.pick([0, 2, 4]);
      let edges: [number, number][] = [];
      let odd = -1;
      for (let t = 0; t < 300 && odd !== target; t++) {
        edges = randomConnected(r, n, r.int(1, n + 2));
        odd = degrees(n, edges).filter((x) => x % 2).length;
      }
      const d = degrees(n, edges);
      const k = odd === 0 ? 0 : odd === 2 ? 1 : 2;
      return mcq({
        text: `Bağlı bir çizgenin köşe dereceleri: $${degList(d)}$. Hangisi doğrudur?`,
        right: EULER_OPTS[k],
        wrong: EULER_OPTS.filter((_, i) => i !== k),
        sol: [`Tek dereceli köşeler: $${d.filter((x) => x % 2).join(', ') || 'yok'}$. Sayısı: $${odd}$`, odd === 0 ? 'Tek köşe yok: Euler devresi var. Her devre aynı zamanda bir Euler yoludur.' : odd === 2 ? 'Tam iki tek köşe: Euler yolu var; devre yok.' : 'İkiden fazla tek köşe: Euler yolu da devresi de yok.'],
      });
    },
    // fewest new edges
    (r, lv) => {
      const n = lv === 1 ? 5 : lv === 2 ? 6 : 8;
      let edges: [number, number][] = [];
      let odd = 0;
      for (let t = 0; t < 300 && odd < (lv === 1 ? 2 : 4); t++) {
        edges = randomConnected(r, n, r.int(1, n));
        odd = degrees(n, edges).filter((x) => x % 2).length;
      }
      const d = degrees(n, edges);
      const circuit = lv !== 1 && r.bool(0.5) ? true : lv === 1;
      const ans = circuit ? odd / 2 : odd / 2 - 1;
      return numQ({
        text: `Bağlı bir çizgenin köşe dereceleri: $${degList(d)}$. İki köşe arasına yeni kenar eklenebiliyor (aynı iki köşe arasında birden çok kenar olabilir). ${circuit ? 'Euler **devresi**' : 'Euler **yolu**'} olması için en az kaç yeni kenar gerekir?`,
        ans,
        wrong: [odd, circuit ? odd / 2 - 1 : odd / 2, odd / 2 + 1, odd - 1],
        sol: [`Tek dereceli köşe sayısı: $${odd}$`, 'Bir yeni kenar iki köşenin derecesini birer artırır: en çok $2$ tek köşeyi çift yapar.', circuit ? `Devre için hiç tek köşe kalmamalı: $${odd} / 2 = ${ans}$ kenar.` : `Yol için $2$ tek köşe kalabilir: $(${odd} - 2) / 2 = ${ans}$ kenar.`],
      });
    },
    // odd vertices of a grid
    (r, lv) => {
      const a = lv === 1 ? r.int(2, 3) : lv === 2 ? r.int(3, 6) : r.int(4, 9);
      const b = lv === 1 ? r.int(1, 3) : lv === 2 ? r.int(2, 6) : r.int(4, 9);
      const odd = 2 * (a - 1) + 2 * (b - 1);
      if (lv === 3) {
        const strokes = Math.max(1, odd / 2);
        return numQ({
          text: `$${a} \\times ${b}$ kareden oluşan bir kareli ızgaranın bütün çizgileri çizilecek. Her parça kalemi kaldırmadan çiziliyor ve hiçbir çizgi iki kez çizilmiyor. En az kaç parça gerekir?`,
          ans: strokes,
          wrong: [odd, strokes + 1, a * b, strokes - 1 > 0 ? strokes - 1 : strokes + 2],
          sol: ['Köşelerdeki noktaların derecesi $2$, kenar boyundakilerin $3$, içtekilerin $4$.', `Tek dereceli noktalar kenar boyundakilerdir: $2(${a} - 1) + 2(${b} - 1) = ${odd}$`, 'Her parçanın iki ucu var; bir parça en çok $2$ tek noktayı "kapatır". Bağlı çizgede bu sayı yeter.', `En az $${odd} / 2 = ${strokes}$ parça.`],
        });
      }
      return numQ({
        text: `$${a} \\times ${b}$ kareden oluşan bir kareli ızgarayı çizge olarak düşün: çizgilerin kesişim noktaları köşe. Kaç köşenin derecesi tektir?`,
        ans: odd,
        wrong: [odd + 4, (a + 1) * (b + 1), 4, odd / 2, (a - 1) * (b - 1)],
        sol: ['Dış köşelerde derece $2$, iç noktalarda $4$.', 'Kenar boyunca, köşe olmayan noktalarda derece $3$ (tek).', `Bunların sayısı: $2(${a} - 1) + 2(${b} - 1) = ${odd}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Ağaçlar
const TREE_G: Geo = {
  t: 'geo',
  pts: { A: [2, 3], B: [0.5, 1.5], C: [2, 1.5], D: [3.5, 1.5], E: [0, 0], F: [1, 0], G: [3.5, 0] },
  segs: ['AB', 'AC', 'AD', 'BE', 'BF', 'DG'],
};

/** an 8-vertex tree and an order in which its leaves are deleted one by one */
const PRUNE_PTS: Record<string, [number, number]> = { A: [2, 2], B: [0.5, 1], C: [2, 1], D: [3.5, 1], E: [0, 0], F: [1, 0], G: [3, 0], H: [4, 0] };
const PRUNE_EDGES = ['AB', 'AC', 'AD', 'BE', 'BF', 'DG', 'DH'];
const PRUNE_ORDER = ['E', 'F', 'B', 'C', 'G', 'H', 'D'];

const agaclar: Lesson = {
  id: 'ileri-agaclar',
  goal: 'Ağacı tanıyabilir, $n$ köşeli her ağacın $n - 1$ kenarı olduğunu tümevarımla ispatlayabilir ve yaprak sayısını derecelerden hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$6$ köy yollarla birbirine bağlanacak. Her köyden her köye bir yoldan gidilebilmeli. Yol yapmak pahalı.\n\nEn az kaç yol yeter? Bir yolu kaldırınca bağlantı bozulmuyorsa o yol fazladır.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [2, 0.5], C: [4, 0], D: [0.5, 2], E: [2.5, 2.5], F: [4, 2] },
        segs: ['AB', 'BC', 'BE', 'DE', 'EF', { s: 'AD', dash: true, tone: 'dim' }, { s: 'CF', dash: true, tone: 'dim' }],
        note: 'Kesikli yollar silinse de her köy bağlı kalır.',
      },
    },
    {
      k: 'explain',
      text: 'Çizge **bağlı**dır: her köşeden her köşeye kenarlar boyunca gidilebilir. **Döngü**: aynı kenardan iki kez geçmeden başladığı köşeye dönen yol.\n\nBağlı ve döngüsüz çizgeye **ağaç** denir.',
      viz: TREE_G,
      rule: 'Ağaç: bağlı ve döngüsüz çizge.',
    },
    {
      k: 'explain',
      text: 'Derecesi $1$ olan köşeye **yaprak** denir. En az iki köşeli her ağacın en az iki yaprağı vardır.\n\nNeden? Ağaçta tekrarsız en uzun yolu al. Ucundaki köşenin yoldan başka komşusu olamaz: o komşu yolda olsa döngü, yolda olmasa daha uzun yol çıkardı.',
      viz: {
        ...TREE_G,
        segs: [{ s: 'BE', tone: 'acc' }, { s: 'AB', tone: 'acc' }, { s: 'AD', tone: 'acc' }, { s: 'DG', tone: 'acc' }, 'AC', 'BF'],
        circles: [{ c: 'E', r: 0.25, tone: 'ok', fill: 'ok' }, { c: 'G', r: 0.25, tone: 'ok', fill: 'ok' }],
        note: 'En uzun yol E–B–A–D–G; iki ucu yaprak.',
      },
      rule: 'En az iki köşeli her ağacın en az iki yaprağı vardır: en uzun yolun iki ucu.',
    },
    {
      k: 'quiz',
      text: 'Şekildeki ağacın kaç yaprağı var?',
      viz: TREE_G,
      options: ['$3$', '$7$', '$4$', '$6$', '$2$'],
      answer: 2,
      why: 'Derecesi $1$ olan köşeler: $C$, $E$, $F$, $G$. Toplam $4$ yaprak. $A$ en üstte çizildi ama derecesi $3$; yaprak değildir.',
    },
    {
      k: 'example',
      text: 'İspat: $n$ köşeli her ağacın tam $n - 1$ kenarı vardır. ($n$ üzerine tümevarım.)',
      lines: [
        '$n = 1$: tek köşe, $0 = 1 - 1$ kenar.',
        'Varsay: $n - 1$ köşeli her ağacın $n - 2$ kenarı var.',
        '$n$ köşeli ağacın bir yaprağını ve tek kenarını sil.',
        'Kalan çizge bağlı (yaprak bir yolun ortasında olamaz) ve döngüsüz: bir ağaç.',
        '$n - 1$ köşe kaldı; varsayımla $n - 2$ kenar var.',
        'Silinen kenarı geri koy: $n - 1$ kenar.',
      ],
      viz: {
        t: 'dyn',
        param: { label: 'Silinen yaprak', min: 0, max: 7, value: 0 },
        play: true,
        view: (k) => {
          const gone = new Set(PRUNE_ORDER.slice(0, k));
          const pts: Record<string, [number, number]> = {};
          for (const [v, p] of Object.entries(PRUNE_PTS)) if (!gone.has(v)) pts[v] = p;
          const segs = PRUNE_EDGES.filter((e) => !gone.has(e[0]) && !gone.has(e[1]));
          const next = PRUNE_ORDER[k];
          return {
            t: 'geo',
            pts,
            segs: segs.map((e) => (next && e.includes(next) ? { s: e, tone: 'warn' as Tone, dash: true } : e)),
            circles: next ? [{ c: next, r: 0.25, tone: 'warn', fill: 'warn' }] : [],
          };
        },
        caption: (k) => (k < 7 ? `$${8 - k}$ köşe, $${7 - k}$ kenar. Sıradaki yaprak: $${PRUNE_ORDER[k]}$.` : '$1$ köşe, $0$ kenar. Her silişte ikisi de $1$ azaldı.'),
      },
    },
    {
      k: 'explain',
      text: 'Ağaç tam sınırdadır. Bir kenar **silersen** bağlantı kopar. Bir kenar **eklersen** tam bir döngü oluşur.\n\nSürgüyle köşe sayısını değiştir: hangi ağacı çizersen çiz kenar sayısı köşe sayısından $1$ az kalır.',
      viz: {
        t: 'dyn',
        param: { label: 'Köşe', min: 2, max: 8, value: 5 },
        view: (n) => {
          const pts: Record<string, [number, number]> = {};
          const segs: string[] = [];
          for (let i = 0; i < n; i++) pts[LETTERS[i]] = [i, i % 2 === 0 ? 0 : 1];
          for (let i = 1; i < n; i++) segs.push(LETTERS[i % 2 === 0 ? i - 2 : i - 1] + LETTERS[i]);
          return { t: 'geo', pts, segs };
        },
        caption: (n) => `$${n}$ köşe, $${n - 1}$ kenar.`,
      },
      rule: '$n$ köşeli bir ağacın $n - 1$ kenarı vardır. Bir kenar silinirse bağlantı kopar; bir kenar eklenirse döngü oluşur.',
    },
    {
      k: 'input',
      text: 'Bir ağacın $40$ kenarı var. Kaç köşesi vardır?',
      answer: 41,
      hints: ['Ağaçta kenar sayısı $=$ köşe sayısı $- 1$.'],
      solution: '$A = n - 1$, yani $40 = n - 1$. Köşe sayısı $n = 41$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$n - 1$ kenar tek başına ağaç yapmaz. $4$ köşe, $3$ kenar: bir üçgen ve yalnız bir köşe. Döngü var ve bağlı değil.\n\nAğaç için iki şarttan birini de denetle: bağlı mı, ya da döngüsüz mü?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [2, 0], C: [1, 1.7], D: [3.5, 0.8] }, segs: ['AB', 'BC', 'CA'] },
      rule: '$n$ köşe ve $n - 1$ kenarlı bir çizge, bağlıysa (ya da döngüsüzse) ağaçtır.',
    },
    {
      k: 'quiz',
      text: '$10$ köşeli bir ağaçta derecelerin toplamı kaçtır?',
      options: ['$10$', '$20$', '$9$', '$18$', '$19$'],
      answer: 3,
      why: 'Ağaçta $10 - 1 = 9$ kenar var. Derece toplamı kenar sayısının iki katı: $2 \\cdot 9 = 18$. $20$ diyen kenar sayısını $10$ sanmıştır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1857',
      who: 'Arthur Cayley',
      text: 'İngiliz matematikçi Arthur Cayley 1857\'de bu çizgelere **ağaç** adını verdi. Sonra kimyadaki molekül türlerini ağaç sayarak inceledi.\n\nCayley, $n$ adlandırılmış köşeyi bağlayan farklı ağaçların sayısının $n^{n-2}$ olduğunu da gösterdi.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [1.2, 0], C: [0.6, 1], D: [2.6, 0], E: [3.8, 0], F: [3.2, 1], G: [5.2, 0], H: [6.4, 0], I: [5.8, 1] },
        segs: ['AB', 'AC', 'DE', 'EF', 'GI', 'HI'],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
        texts: [
          { at: [-0.3, -0.35], s: '1' }, { at: [1.5, -0.35], s: '2' }, { at: [0.6, 1.4], s: '3' },
          { at: [2.3, -0.35], s: '1' }, { at: [4.1, -0.35], s: '2' }, { at: [3.2, 1.4], s: '3' },
          { at: [4.9, -0.35], s: '1' }, { at: [6.7, -0.35], s: '2' }, { at: [5.8, 1.4], s: '3' },
        ],
        note: '3 köşe: 3¹ = 3 farklı ağaç.',
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bilgisayarındaki klasörler bir ağaçtır: her klasörün tek bir üst klasörü var.\n- Aile ağacı ve turnuva eşleşme tablosu ağaçtır.\n- Elektrik veya fiber hattı döşeyen şirket, bütün binaları en az kabloyla bağlayan ağacı arar.',
      viz: { t: 'tree', root: { label: 'Belgeler', kids: [{ label: 'Okul', kids: [{ label: 'Ödev', tone: 'ok' }, { label: 'Sınav', tone: 'ok' }] }, { label: 'Fotoğraf', kids: [{ label: 'Tatil', tone: 'ok' }] }] } },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Ağaç: bağlı ve döngüsüz.\n- $n$ köşe → $n - 1$ kenar; derece toplamı $2(n - 1)$.\n- En az iki yaprak var; ispatlarda yaprak silinir.\n\nKarıştırma: $n - 1$ kenar **gereklidir** ama tek başına **yetmez**; bağlılık da gerekir.',
    },
  ],
  gens: [
    // vertices and edges of trees and forests
    (r, lv) => {
      if (lv === 3) {
        const c = r.int(2, 6);
        const n = r.int(15, 80);
        return numQ({
          text: `Bir **orman** (her parçası bir ağaç olan çizge) $${c}$ ayrı ağaçtan oluşuyor ve toplam $${n}$ köşesi var. Kaç kenarı vardır?`,
          ans: n - c,
          wrong: [n - 1, n, n - c + 1, n - c - 1, 2 * (n - c)],
          sol: [`Ağaçların köşe sayıları $n_1, \\dots, n_{${c}}$ olsun; toplamları $${n}$.`, `Her ağaçta kenar $=$ köşe $- 1$.`, `Toplam kenar: $${n} - ${c} = ${n - c}$`],
        });
      }
      const n = lv === 1 ? r.int(5, 30) : r.int(30, 500);
      const askV = r.bool();
      return numQ({
        text: askV ? `Bir ağacın $${n - 1}$ kenarı var. Kaç köşesi vardır?` : `$${n}$ köşeli bir ağaçta ${lv === 2 ? 'derecelerin toplamı' : 'kaç kenar vardır'}${lv === 2 ? ' kaçtır?' : '?'}`,
        ans: askV ? n : lv === 2 ? 2 * (n - 1) : n - 1,
        wrong: askV ? [n - 1, n - 2, n + 1, 2 * n] : lv === 2 ? [2 * n, n - 1, 2 * n - 1, n] : [n, n - 2, n + 1, 2 * (n - 1)],
        sol: askV ? ['Ağaçta kenar $=$ köşe $- 1$.', `Köşe $= ${n - 1} + 1 = ${n}$`] : lv === 2 ? [`Kenar: $${n} - 1 = ${n - 1}$`, `Derece toplamı $= 2 \\cdot ${n - 1} = ${2 * (n - 1)}$`] : ['Ağaçta kenar $=$ köşe $- 1$.', `$${n} - 1 = ${n - 1}$`],
      });
    },
    // leaves from the other degrees
    (r, lv) => {
      const k = lv === 1 ? 1 : lv === 2 ? 2 : 3;
      const groups: [number, number][] = [];
      const used = new Set<number>();
      while (groups.length < k) {
        const d = r.int(2, lv === 1 ? 6 : 5);
        if (used.has(d)) continue;
        used.add(d);
        groups.push([lv === 1 ? 1 : r.int(1, 4), d]);
      }
      const inner = groups.reduce((s, [c]) => s + c, 0);
      const sumD = groups.reduce((s, [c, d]) => s + c * d, 0);
      const L = sumD - 2 * inner + 2;
      const desc = groups.map(([c, d]) => `$${c}$ köşenin derecesi $${d}$`).join(', ');
      return numQ({
        text: `Bir ağaçta ${desc}; öteki bütün köşeler yaprak. Kaç yaprak vardır?`,
        ans: L,
        wrong: [sumD - 2 * inner, sumD - inner, L + 2, sumD, L - 1],
        sol: [`Yaprak sayısı $L$ olsun. Köşe sayısı $n = ${inner} + L$, kenar sayısı $n - 1 = ${inner - 1} + L$.`, `Derece toplamı: $${sumD} + L = 2(${inner - 1} + L)$`, `$${sumD} + L = ${2 * (inner - 1)} + 2L$, yani $L = ${sumD} - ${2 * (inner - 1)} = ${L}$`],
      });
    },
    // edges to delete for a spanning tree
    (r, lv) => {
      const n = lv === 1 ? r.int(4, 8) : lv === 2 ? r.int(10, 30) : r.int(30, 200);
      const max = (n * (n - 1)) / 2;
      const m = Math.min(max, n - 1 + r.int(lv === 1 ? 1 : 3, lv === 1 ? 4 : 3 * n));
      return numQ({
        text: `$${n}$ köşeli bağlı bir çizgede $${m}$ kenar var. Bağlılığı bozmadan kenar silerek bir ağaç elde edilecek. Kaç kenar silinir?`,
        ans: m - (n - 1),
        wrong: [m - n, m - n + 2, n - 1, m - (n - 1) * 2 > 0 ? m - 2 * (n - 1) : m],
        sol: ['Döngü kaldıkça döngüdeki bir kenarı sil; bağlılık bozulmaz.', `Sonunda bir ağaç kalır: $${n} - 1 = ${n - 1}$ kenar.`, `Silinen: $${m} - ${n - 1} = ${m - n + 1}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Euler formülü
const PLATON: [string, number, number, number, number, number][] = [
  // name, p (edges of a face), q (faces at a vertex), K, A, Y
  ['dörtyüzlü', 3, 3, 4, 6, 4],
  ['küp', 4, 3, 8, 12, 6],
  ['sekizyüzlü', 3, 4, 6, 12, 8],
  ['onikiyüzlü', 5, 3, 20, 30, 12],
  ['yirmiyüzlü', 3, 5, 12, 30, 20],
];
const POLY_NAME: Record<number, string> = { 3: 'üçgen', 4: 'kare', 5: 'beşgen' };

/** a 3×3 grid of points: a spanning tree (a comb) and the edges added one by one, each closing one new face */
const GRID_PTS: Record<string, [number, number]> = { A: [0, 0], B: [2, 0], C: [4, 0], D: [0, 1], E: [2, 1], F: [4, 1], G: [0, 2], H: [2, 2], I: [4, 2] };
const GRID_TREE = ['AB', 'BC', 'AD', 'DG', 'BE', 'EH', 'CF', 'FI'];
const GRID_ADD = ['DE', 'EF', 'GH', 'HI', 'AE', 'BF', 'DH', 'EI'];

/** a pentagonal prism drawn in the plane: 10 vertices, 15 edges */
const PRISM5: Geo = (() => {
  const pts: Record<string, [number, number]> = {};
  const segs: string[] = [];
  for (let i = 0; i < 5; i++) {
    const a = Math.PI / 2 + (2 * Math.PI * i) / 5;
    pts[`P${i}`] = [Math.round(2.2 * Math.cos(a) * 1000) / 1000, Math.round(2.2 * Math.sin(a) * 1000) / 1000];
    pts[`Q${i}`] = [Math.round(1 * Math.cos(a) * 1000) / 1000, Math.round(1 * Math.sin(a) * 1000) / 1000];
  }
  for (let i = 0; i < 5; i++) segs.push(`P${i}P${(i + 1) % 5}`, `Q${i}Q${(i + 1) % 5}`, `P${i}Q${i}`);
  return { t: 'geo', pts, segs, hide: Object.keys(pts) };
})();

const eulerFormulu: Lesson = {
  id: 'ileri-euler-formulu',
  goal: 'Düzlemsel bağlı çizgelerde ve çokyüzlülerde $K - A + Y = 2$ formülünü kullanabilir, ispat fikrini açıklayabilir ve yalnız beş düzgün çokyüzlü olduğunu gösterebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir küpün $8$ köşesi, $12$ ayrıtı, $6$ yüzü var. Dene: $8 - 12 + 6 = 2$.\n\nKare piramit: $5$ köşe, $8$ ayrıt, $5$ yüz. $5 - 8 + 5 = 2$. Yine $2$. Rastlantı mı?',
      viz: { t: 'solid', kind: 'cube' },
    },
    {
      k: 'explain',
      text: 'Kenarları birbirini kesmeden düzleme çizilebilen çizgeye **düzlemsel** denir. Kenarlar düzlemi bölgelere ayırır; bu bölgelere **yüz** denir. Dışarıdaki sonsuz bölge de bir yüzdür.\n\nŞekilde $K = 4$ köşe, $A = 5$ kenar, $Y = 3$ yüz: $4 - 5 + 3 = 2$.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [3, 0], C: [3, 2], D: [0, 2] }, segs: ['AB', 'BC', 'CD', 'DA', 'AC'], texts: [{ at: [2.1, 0.6], s: '1' }, { at: [0.9, 1.4], s: '2' }, { at: [1.5, -0.45], s: '3 (dış)' }] },
      rule: 'Euler formülü: bağlı düzlemsel bir çizgede $K - A + Y = 2$ ($K$ köşe, $A$ kenar, $Y$ dış bölge dahil yüz sayısı).',
    },
    {
      k: 'quiz',
      text: 'Bağlı düzlemsel bir çizgenin $10$ köşesi ve $15$ kenarı var. Kaç yüzü vardır?',
      options: ['$5$', '$7$', '$6$', '$25$', '$3$'],
      answer: 1,
      viz: PRISM5,
      why: '$K - A + Y = 2$: $10 - 15 + Y = 2$, yani $Y = 7$. Dış bölgeyi saymayan $6$ bulur.',
    },
    {
      k: 'example',
      text: 'İspat taslağı: bağlı düzlemsel her çizgede $K - A + Y = 2$.',
      lines: [
        'Çizgenin içinden bir ağaç seç; bütün köşeleri bağlasın.',
        'Ağaçta $A = K - 1$, tek yüz: $K - (K - 1) + 1 = 2$.',
        'Eksik kenarları tek tek ekle: her biri bir döngü kapatır, bir yüzü ikiye böler.',
        'Her eklemede $A$ bir, $Y$ bir artar: $K - A + Y$ değişmez.',
        'Sonunda çizge tamam: $K - A + Y = 2$.',
      ],
      viz: {
        t: 'dyn',
        param: { label: 'Eklenen kenar', min: 0, max: 8, value: 0 },
        play: true,
        view: (k) => ({
          t: 'geo',
          pts: GRID_PTS,
          segs: [...GRID_TREE.map((s) => ({ s, tone: 'acc' as Tone })), ...GRID_ADD.slice(0, k).map((s, i) => ({ s, tone: (i === k - 1 ? 'warn' : 'ok') as Tone }))],
          hide: Object.keys(GRID_PTS),
        }),
        caption: (k) => (k === 0 ? 'Ağaç: $9 - 8 + 1 = 2$.' : `$${k}$ kenar eklendi: $9 - ${8 + k} + ${1 + k} = 2$.`),
      },
    },
    {
      k: 'explain',
      text: 'Bir çokyüzlüyü lastikten düşün. Bir yüzünü delip düzleme ger: köşeler köşe, ayrıtlar kenar, öteki yüzler bölge olur. Delinen yüz dış bölgeye dönüşür.\n\nÇizge düzlemsel ve bağlı. O yüzden her (deliksiz) çokyüzlüde $K - A + Y = 2$.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [4, 4], D: [0, 4], E: [1.2, 1.2], F: [2.8, 1.2], G: [2.8, 2.8], H: [1.2, 2.8] },
        segs: ['AB', 'BC', 'CD', 'DA', 'EF', 'FG', 'GH', 'HE', 'AE', 'BF', 'CG', 'DH'],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
        note: 'Küp düzleme gerildi: 8 köşe, 12 kenar, 5 iç bölge ve dış bölge.',
      },
    },
    {
      k: 'explain',
      text: 'Bütün yüzleri aynı düzgün çokgen olan ve her köşesinde aynı sayıda yüz birleşen çokyüzlüye **düzgün çokyüzlü** denir. Yalnız beş tane vardır.',
      viz: {
        t: 'table',
        head: ['Ad', 'Yüz', '$K$', '$A$', '$Y$'],
        rows: PLATON.map(([n, p, , K, A, Y]) => [n, POLY_NAME[p], `$${K}$`, `$${A}$`, `$${Y}$`]),
      },
    },
    {
      k: 'input',
      text: 'Futbol topu $12$ beşgen ve $20$ altıgenden dikilir. Her dikiş iki yüzü ayırır. Topun kaç köşesi vardır?',
      answer: 60,
      hints: ['Yüz: $12 + 20 = 32$. Kenar: her yüzün kenarlarını say, ikiye böl.', 'Kenar: $\\frac{12 \\cdot 5 + 20 \\cdot 6}{2} = 90$. Şimdi Euler formülünü kullan.'],
      solution: '$Y = 32$, $A = \\frac{60 + 120}{2} = 90$. $K = 2 + A - Y = 2 + 90 - 32 = 60$ köşe.',
    },
    {
      k: 'explain',
      tag: 'neden',
      text: 'Neden yalnız beş? Her yüz $p$ kenarlı, her köşede $q$ yüz olsun ($p, q \\ge 3$). Kenarları say: $pY = 2A$ ve $qK = 2A$. Euler\'e koy ve $2A$\'ya böl:\n\n$$\\frac{1}{p} + \\frac{1}{q} = \\frac{1}{2} + \\frac{1}{A} > \\frac{1}{2}$$\n\nBunu sağlayan çiftler yalnız $(3,3), (4,3), (3,4), (5,3), (3,5)$.',
      viz: {
        t: 'plot',
        x: [2, 7],
        y: [2, 7],
        tick: 1,
        xLabel: 'p',
        yLabel: 'q',
        fns: [{ f: (p) => (2 * p) / (p - 2), from: 2.8, to: 7, tone: 'dim', dash: true }],
        pts: [
          { x: 3, y: 3, tone: 'ok' }, { x: 4, y: 3, tone: 'ok' }, { x: 3, y: 4, tone: 'ok' }, { x: 5, y: 3, tone: 'ok' }, { x: 3, y: 5, tone: 'ok' },
          { x: 4, y: 4, tone: 'err', open: true }, { x: 3, y: 6, tone: 'err', open: true }, { x: 6, y: 3, tone: 'err', open: true },
        ],
        texts: [{ at: [5.6, 5.4], s: '1/p + 1/q = 1/2', tone: 'dim' }],
      },
      rule: 'Düzgün çokyüzlüde $\\frac{1}{p} + \\frac{1}{q} > \\frac{1}{2}$ olmalı; bu yüzden yalnız beş düzgün çokyüzlü vardır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Formül **bağlı** çizge içindir. Çizge $c$ parçaysa $K - A + Y = 1 + c$ olur.\n\nÇokyüzlüde de şart var: içinden delik geçen (simit biçimli) bir çokyüzlüde $K - A + Y = 0$ çıkar.',
      viz: {
        t: 'dyn',
        param: { label: 'Parça sayısı $c$', min: 1, max: 4, value: 2 },
        view: (c) => {
          const pts: Record<string, [number, number]> = {};
          const segs: string[] = [];
          for (let i = 0; i < c; i++) {
            const [a, b, t] = [`A${i}`, `B${i}`, `C${i}`];
            pts[a] = [2.4 * i, 0];
            pts[b] = [2.4 * i + 1.6, 0];
            pts[t] = [2.4 * i + 0.8, 1.4];
            segs.push(a + b, b + t, t + a);
          }
          return { t: 'geo', pts, segs, hide: Object.keys(pts) };
        },
        caption: (c) => `$${c}$ üçgen: $K = ${3 * c}$, $A = ${3 * c}$, $Y = ${c + 1}$ (her üçgenin içi ve tek dış bölge). $K - A + Y = ${c + 1} = 1 + ${c}$.`,
      },
    },
    {
      k: 'quiz',
      text: 'Yüzlerinin hepsi üçgen olan bir çokyüzlünün $12$ köşesi var. Kaç yüzü vardır?',
      options: ['$30$', '$12$', '$22$', '$18$', '$20$'],
      answer: 4,
      why: 'Üçgen yüzler: $3Y = 2A$, yani $A = \\frac{3Y}{2}$. Euler: $12 - \\frac{3Y}{2} + Y = 2$, buradan $\\frac{Y}{2} = 10$, $Y = 20$. Bu yirmiyüzlüdür; $30$ ayrıt sayısıdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1750 dolayı',
      who: 'Leonhard Euler',
      text: 'Euler, köşe, ayrıt ve yüz sayıları arasındaki bağıntıyı 1750 dolayında bir mektubunda yazdı. Benzer bir sonuç Descartes\'ın notlarında da vardı.\n\nBeş düzgün çokyüzlünün ispatı çok daha eskidir: MÖ 300 dolayı yazılan Öklid\'in *Elemanlar* kitabının son bölümündedir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- 3B oyun ve film modelleri üçgenlerden örülür; yazılımlar Euler formülüyle modelde delik veya hata arar.\n- Elektronik kart tasarımında hatların kesişmeden çizilmesi bir düzlemsellik sorusudur.\n- Beşgen ve altıgenlerden oluşan her topta tam $12$ beşgen bulunur; bu da Euler formülünden çıkar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Bağlı düzlemsel çizgede ve deliksiz çokyüzlüde $K - A + Y = 2$.\n- İspat: ağaçla başla ($K - A + Y = 2$), her yeni kenar $A$ ve $Y$\'yi birlikte artırır.\n- Yalnız beş düzgün çokyüzlü var.\n\nKarıştırma: **dış bölge** de bir yüzdür; unutma.',
    },
  ],
  gens: [
    // the third number from two
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(3, 12);
        const prism = r.bool();
        const K = prism ? 2 * n : n + 1;
        const A = prism ? 3 * n : 2 * n;
        const Y = prism ? n + 2 : n + 1;
        const ask = r.int(0, 2);
        const owner = prism ? `Tabanı $${n}$ kenarlı çokgen olan bir prizmanın` : `Tabanı $${n}$ kenarlı çokgen olan bir piramidin`;
        const vals = [K, A, Y];
        const labels = ['köşesi', 'ayrıtı', 'yüzü'];
        const given = [0, 1, 2].filter((i) => i !== ask);
        return numQ({
          text: `${owner} $${vals[given[0]]}$ ${labels[given[0]]} ve $${vals[given[1]]}$ ${labels[given[1]]} var. Kaç ${labels[ask]} vardır?`,
          ans: vals[ask],
          wrong: ask === 1 ? [K + Y - 2 + 2, K + Y, K + Y - 1] : ask === 0 ? [A - Y, A - Y + 4, A + Y - 2] : [A - K, A - K + 4, A + K - 2],
          sol: ['Euler formülü: $K - A + Y = 2$', ask === 0 ? `$K = 2 + A - Y = 2 + ${A} - ${Y} = ${K}$` : ask === 1 ? `$A = K + Y - 2 = ${K} + ${Y} - 2 = ${A}$` : `$Y = 2 - K + A = 2 - ${K} + ${A} = ${Y}$`],
        });
      }
      if (lv === 2) {
        const K = r.int(5, 30);
        const A = r.int(K, 3 * K - 6);
        const Y = 2 - K + A;
        return numQ({
          text: `Bağlı düzlemsel bir çizgenin $${K}$ köşesi ve $${A}$ kenarı var. Kaç yüzü vardır (dış bölge dahil)?`,
          ans: Y,
          wrong: [Y - 1, A - K, A + K - 2, Y + 2],
          sol: ['$K - A + Y = 2$', `$Y = 2 - ${K} + ${A} = ${Y}$`],
        });
      }
      const K = r.int(6, 40);
      const askA = r.bool();
      const A = 3 * K - 6;
      const Y = 2 * K - 4;
      return numQ({
        text: `Bütün yüzleri üçgen olan bir çokyüzlünün $${K}$ köşesi var. Kaç ${askA ? 'ayrıtı' : 'yüzü'} vardır?`,
        ans: askA ? A : Y,
        wrong: askA ? [Y, 3 * K, A + 6, 2 * K] : [A, 2 * K, Y + 4, K + 2],
        sol: ['Her yüz $3$ ayrıtlı, her ayrıt $2$ yüze ait: $3Y = 2A$.', 'Euler: $K - A + Y = 2$. $Y = \\frac{2A}{3}$ koy: $K - \\frac{A}{3} = 2$.', `$A = 3K - 6 = ${A}$, $Y = \\frac{2A}{3} = ${Y}$`],
      });
    },
    // components
    (r, lv) => {
      const c = lv === 1 ? 1 : lv === 2 ? r.int(2, 3) : r.int(3, 6);
      const K = r.int(6, 30);
      const A = r.int(K - c, 2 * K);
      const Y = 1 + c - K + A;
      return numQ({
        text: c === 1 ? `Bağlı düzlemsel bir çizgede $${K}$ köşe ve $${A}$ kenar var. Kaç yüz vardır (dış bölge dahil)?` : `Düzlemsel bir çizge birbirine değmeyen $${c}$ parçadan oluşuyor. Toplam $${K}$ köşe ve $${A}$ kenar var. Kaç yüz vardır (dış bölge dahil)?`,
        ans: Y,
        wrong: [2 - K + A === Y ? Y + 1 : 2 - K + A, Y - 1, Y + c, A - K],
        sol: c === 1 ? ['$K - A + Y = 2$', `$Y = 2 - ${K} + ${A} = ${Y}$`] : ['Her parçaya Euler: $K_i - A_i + Y_i = 2$, ama dış bölge her parçada sayıldı.', `Topla: $K - A + (Y + ${c - 1}) = 2 \\cdot ${c}$, yani $K - A + Y = 1 + ${c}$`, `$Y = 1 + ${c} - ${K} + ${A} = ${Y}$`],
      });
    },
    // regular solids from p and q
    (r, lv) => {
      const s = r.pick(PLATON);
      const [, p, q, K, A, Y] = s;
      const ask = lv === 1 ? 2 : lv === 2 ? 1 : 0;
      const vals = [K, A, Y];
      const labels = ['köşesi', 'ayrıtı', 'yüzü'];
      return numQ({
        text: `Bir düzgün çokyüzlünün her yüzü ${POLY_NAME[p]} ve her köşesinde $${q}$ yüz birleşiyor. Kaç ${labels[ask]} vardır?`,
        ans: vals[ask],
        wrong: [vals[(ask + 1) % 3], vals[(ask + 2) % 3], 2 * vals[ask], vals[ask] + 2],
        sol: [`$${p}Y = 2A$ ve $${q}K = 2A$`, `Euler'e koy: $\\frac{2A}{${q}} - A + \\frac{2A}{${p}} = 2$`, `Buradan $A = ${A}$, $Y = \\frac{2A}{${p}} = ${Y}$, $K = \\frac{2A}{${q}} = ${K}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Boyama
const WHEEL: Geo = {
  t: 'geo',
  pts: { O: [0, 0], ...ring(5) },
  segs: ['AB', 'BC', 'CD', 'DE', 'EA', 'OA', 'OB', 'OC', 'OD', 'OE'],
};

/** a 7-vertex graph for the greedy colouring: a 7-cycle and three chords */
const GREEDY_E: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [0, 6], [0, 3], [1, 5], [2, 6]];
const GREEDY_COL = greedy(7, GREEDY_E);

/** a cycle of length n coloured 1, 2, 1, 2, ...; an odd cycle needs colour 3 at the end */
function cycleColours(n: number): number[] {
  return Array.from({ length: n }, (_, i) => (n % 2 === 1 && i === n - 1 ? 3 : (i % 2) + 1));
}

const boyama: Lesson = {
  id: 'ileri-boyama',
  goal: 'Bir çizgeyi komşu köşeler farklı renkte olacak biçimde boyayabilir, en az renk sayısını gerekçelendirebilir ve dört renk teoreminin ne söylediğini doğru ifade edebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir haritayı boyuyorsun. Sınırı ortak olan iki ülke aynı renkte olmamalı; yoksa sınır görünmez.\n\nEn az kaç boya kalemi gerekir? Ülke sayısı kadar mı, yoksa her harita az sayıda renkle boyanabilir mi?\n\nŞekildeki beş ülkelik harita $3$ renkle boyandı.',
      viz: {
        t: 'geo',
        pts: { P: [0, 0], Q: [2, 0], R: [4, 0], S: [0, 1.5], T: [1.3, 1.5], U: [2, 1.5], V: [2.7, 1.5], W: [4, 1.5], X: [0, 3], Y: [1.3, 3], Z: [2.7, 3], K: [4, 3] },
        polys: [{ p: 'PQUTS', fill: 'acc' }, { p: 'QRWVU', fill: 'info' }, { p: 'STYX', fill: 'info' }, { p: 'TUVZY', fill: 'ok' }, { p: 'VWKZ', fill: 'acc' }],
        hide: ['P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'K'],
      },
    },
    {
      k: 'explain',
      text: 'Haritayı çizgeye çevir: her ülke bir köşe; sınırı ortak iki ülke arasına bir kenar.\n\nKomşu köşelere farklı renk verirsen bir **boyama** yapmış olursun. Gereken en az renk sayısına çizgenin **renk sayısı** denir: $\\chi$ ("ki").',
      viz: { t: 'geo', pts: { A: [0, 0], B: [2, 0], C: [1, 1.7], D: [3, 1.7] }, segs: ['AB', 'BC', 'CA', 'BD', 'CD'], texts: [{ at: [-0.4, -0.4], s: '1' }, { at: [2.4, -0.4], s: '2' }, { at: [1, 2.2], s: '3' }, { at: [3.4, 2.1], s: '1' }] },
      rule: 'Boyama: komşu köşelere farklı renk. Renk sayısı $\\chi$: gereken en az renk.',
    },
    {
      k: 'explain',
      text: 'Bir döngü düşün. Renkleri sırayla $1, 2, 1, 2, \\dots$ ver. Döngü **çift** uzunluktaysa son köşe ilkine uyar: $\\chi = 2$.\n\n**Tek** uzunlukta son köşe de $1$ almak zorunda kalır ve ilk köşeyle çakışır. $2$ renk yetmez: $\\chi = 3$. Sürgüyle döngünün uzunluğunu değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'Döngü uzunluğu $n$', min: 3, max: 8, value: 6 },
        view: (n) => {
          const col = cycleColours(n);
          const e: [number, number][] = Array.from({ length: n }, (_, i) => [i, (i + 1) % n]);
          const g = ringGraph(n, e);
          return { ...g, circles: paint(Object.fromEntries(col.map((c, i) => [LETTERS[i], c])), 0.36) };
        },
        caption: (n) => (n % 2 === 0 ? `$n = ${n}$ çift: son köşe $2$ alır. $\\chi = 2$.` : `$n = ${n}$ tek: son köşe yeşil, $3.$ renk. $\\chi = 3$.`),
      },
      rule: 'Çift uzunluktaki döngüde $\\chi = 2$, tek uzunluktaki döngüde $\\chi = 3$.',
    },
    {
      k: 'quiz',
      text: '$7$ ülke bir göl çevresinde halka hâlinde diziliyor; her ülke yalnız iki yanındakiyle komşu. En az kaç renk gerekir?',
      options: ['$2$', '$7$', '$4$', '$3$', '$1$'],
      answer: 3,
      viz: ringGraph(7, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]]),
      why: 'Bu, $7$ uzunlukta bir döngüdür. $1, 2$ diye değişen renklerle $7.$ ülke ilk ülkeyle aynı renge düşer. Bir üçüncü renk gerekir ve yeter: $\\chi = 3$.',
    },
    {
      k: 'example',
      text: 'İspat: En büyük derece $\\Delta$ ("delta") ise çizge en çok $\\Delta + 1$ renkle boyanır.',
      lines: [
        'Köşeleri bir sıraya diz; renkler $1, 2, 3, \\dots$',
        'Sırayla her köşeye, önceden boyanmış komşularının kullanmadığı en küçük rengi ver: **açgözlü boyama**.',
        'Bir köşenin en çok $\\Delta$ komşusu var; bu komşular en çok $\\Delta$ renk kullanır.',
        '$\\Delta + 1$ rengin en az biri boşta kalır. Köşe her zaman boyanır.',
        'Sonuç: $\\chi \\le \\Delta + 1$.',
      ],
      viz: {
        t: 'dyn',
        param: { label: 'Boyanan köşe', min: 0, max: 7, value: 0 },
        play: true,
        view: (k) => ({ ...ringGraph(7, GREEDY_E), circles: paint(Object.fromEntries(GREEDY_COL.slice(0, k).map((c, i) => [LETTERS[i], c]))) }),
        caption: (k) => {
          if (k === 0) return 'Sıra $A, B, C, \\dots, G$. En büyük derece $\\Delta = 3$: en çok $4$ renk gerekir.';
          const v = k - 1;
          const nb = GREEDY_E.filter(([a, b]) => (a === v && b < v) || (b === v && a < v)).map(([a, b]) => (a === v ? b : a));
          const used = [...new Set(nb.map((u) => GREEDY_COL[u]))].sort();
          return `$${LETTERS[v]}$: önceki komşuların renkleri ${used.length ? `$${used.join(', ')}$` : 'yok'}. En küçük boş renk $${GREEDY_COL[v]}$.${k === 7 ? ` Toplam $${Math.max(...GREEDY_COL)}$ renk $\\le \\Delta + 1 = 4$.` : ''}`;
        },
      },
    },
    {
      k: 'explain',
      text: '**Dört renk teoremi**: düzlemdeki her harita, komşular farklı renkte olacak biçimde $4$ renkle boyanabilir.\n\n$3$ renk her zaman yetmez: dört ülkenin her biri ötekilerin hepsiyle komşu olabilir. Şekildeki çizgede ortadaki ülke beş ülkelik bir halkayla çevrili.',
      viz: WHEEL,
      rule: 'Dört renk teoremi: düzlemsel her çizge (her harita) $4$ renkle boyanabilir.',
    },
    {
      k: 'input',
      text: 'Şekildeki haritada ortadaki ülke $O$, beş ülkelik bir halkayla çevrili. Bu çizge en az kaç renkle boyanır?',
      viz: WHEEL,
      answer: 4,
      hints: ['Halka $5$ uzunlukta bir döngü: tek uzunluk.', '$O$ halkadaki herkesle komşu; halkada kullanılan renkleri alamaz.'],
      solution: 'Halka tek uzunlukta döngü: $3$ renk ister. $O$ beş ülkenin hepsine komşu, bu $3$ rengin hiçbirini alamaz. $4$. renk gerekir ve yeter: $\\chi = 4$.',
    },
    {
      k: 'explain',
      text: 'Boyama haritanın dışında da işe yarar. Sınavlar köşe olsun. Aynı öğrencinin girdiği iki sınav arasına kenar koy.\n\nRenk, sınav saatidir. Komşu sınavlar aynı saate konmaz. En az oturum sayısı, çizgenin renk sayısıdır.',
      viz: {
        t: 'table',
        head: ['Sınav', 'Çakıştığı sınavlar', 'Oturum'],
        rows: [
          ['Matematik', 'Fizik, Kimya', '$1$'],
          ['Fizik', 'Matematik, Biyoloji', '$2$'],
          ['Kimya', 'Matematik, Biyoloji', '$2$'],
          ['Biyoloji', 'Fizik, Kimya', '$1$'],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Açgözlü boyama her zaman en az rengi bulmaz; sıra önemlidir. $A - B - C - D$ yolunda sıra $A, D, B, C$ olsun: $A = 1$, $D = 1$, $B = 2$. $C$, $B$ ($2$) ve $D$ ($1$) ile komşu: $C = 3$.\n\nOysa yol $2$ renkle boyanır. Açgözlü sonuç yalnız bir üst sınırdır.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [1.6, 0], C: [3.2, 0], D: [4.8, 0] },
        segs: ['AB', 'BC', 'CD'],
        circles: paint({ A: 1, B: 2, C: 3, D: 1 }),
        hide: ['A', 'B', 'C', 'D'],
        texts: [
          { at: [0, 0.6], s: 'A' }, { at: [1.6, 0.6], s: 'B' }, { at: [3.2, 0.6], s: 'C' }, { at: [4.8, 0.6], s: 'D' },
          { at: [0, -0.6], s: '1' }, { at: [1.6, -0.6], s: '2' }, { at: [3.2, -0.6], s: '3', tone: 'err' }, { at: [4.8, -0.6], s: '1' },
        ],
        note: 'Sıra A, D, B, C: 3 renk. Yol 2 renkle boyanırdı.',
      },
    },
    {
      k: 'quiz',
      text: 'Beş sınav var: $M$, $F$, $K$, $B$, $T$. Çakışan çiftler: $M$–$F$, $M$–$K$, $F$–$K$, $K$–$B$, $B$–$T$. En az kaç oturum gerekir?',
      options: ['$2$', '$5$', '$3$', '$4$', '$1$'],
      answer: 2,
      viz: {
        t: 'geo',
        pts: { M: [0, 1.6], F: [-1.2, 0], K: [1.2, 0], B: [3, 0.8], T: [4.6, 0.8] },
        segs: ['MF', 'MK', 'FK', 'KB', 'BT'],
      },
      why: '$M$, $F$, $K$ birbirine çakışıyor: bir üçgen, en az $3$ oturum. $3$ yeter: $M = 1$, $F = 2$, $K = 3$, $B = 1$, $T = 2$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1852 – 1976',
      who: 'Francis Guthrie; Kenneth Appel ve Wolfgang Haken',
      text: 'Soruyu 1852\'de İngiltere haritasını boyayan Francis Guthrie sordu. Yanlış ispatlarla geçen yüz yılı aşkın bir sürenin ardından, 1976\'da Appel ve Haken yaklaşık 1900 durumu bilgisayara denetletti.\n\nBilgisayarla yapılan ilk büyük ispat buydu; uzun süre tartışıldı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Okullar ders ve sınav programını bu yolla kurar: renk sayısı, en az oturum sayısıdır.\n- Telefon şebekesi komşu baz istasyonlarına farklı frekans verir; frekans bir renktir.\n- Derleyiciler, aynı anda kullanılan değişkenleri işlemcinin farklı yazmaçlarına koyarken çizge boyar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Boyama: komşulara farklı renk; $\\chi$ en az renk sayısı.\n- Tek döngü $3$, çift döngü $2$ renk ister; her çizge $\\Delta + 1$ renkle boyanır.\n- Düzlemsel her harita $4$ renkle boyanır (1976, bilgisayar destekli ispat).\n\nKarıştırma: dört renk teoremi **düzlemdeki** haritalar içindir; her çizge için değil.',
    },
  ],
  gens: [
    // colours of cycles and wheels
    (r, lv) => {
      const n = r.int(4, 12);
      if (lv === 1) {
        const ans = n % 2 === 0 ? 2 : 3;
        return numQ({
          text: `$${n}$ köşeli bir döngü (halka) en az kaç renkle boyanır?`,
          ans,
          wrong: [ans === 2 ? 3 : 2, n, 4, 1],
          sol: ['Renkleri $1, 2, 1, 2, \\dots$ diye değiştir.', n % 2 === 0 ? `$${n}$ çift: son köşe $2$ alır, ilk köşe $1$. Çakışma yok: $2$ renk.` : `$${n}$ tek: son köşe $1$ alır ve ilk köşeyle çakışır. Üçüncü renk gerekir: $3$ renk.`],
        });
      }
      if (lv === 2) {
        const ans = n % 2 === 0 ? 3 : 4;
        return numQ({
          text: `Ortadaki bir ülke, $${n}$ ülkelik bir halkayla çevrili; halkadaki her ülke iki yanındakiyle ve ortadakiyle komşu. Bu harita en az kaç renkle boyanır?`,
          ans,
          wrong: [ans === 3 ? 4 : 3, 2, n + 1, n],
          sol: [`Halka $${n}$ uzunlukta döngü: ${n % 2 === 0 ? '$2$' : '$3$'} renk ister.`, 'Ortadaki ülke halkadakilerin hepsine komşu; yeni bir renk ister.', `Toplam: $${ans}$ renk.`],
        });
      }
      const m = r.int(2, 6);
      const k = r.int(2, 6);
      const full = r.bool();
      return numQ({
        text: full ? `$${n}$ kişilik bir grupta herkes herkesle tanışıyor. Tanışan iki kişi aynı masaya oturmayacak. En az kaç masa gerekir?` : `$${m}$ öğrenci ve $${k}$ öğretmen var. Her öğrenci her öğretmenle görüşecek; öğrenciler kendi aralarında, öğretmenler kendi aralarında görüşmeyecek. Görüşenler aynı odada bekletilmeyecek. En az kaç oda gerekir?`,
        ans: full ? n : 2,
        wrong: full ? [n - 1, Math.ceil(n / 2), 4, n + 1] : [m + k, Math.max(m, k), 4, 3],
        sol: full ? ['Herkes herkesle komşu: tam çizge $K_n$.', `Her köşe ötekilerin hepsine komşu; hepsi farklı renk: $${n}$`] : ['Kenarlar yalnız öğrenci ile öğretmen arasında.', 'Bütün öğrencilere $1$, bütün öğretmenlere $2$ rengini ver; komşular hep farklı.', 'En az bir kenar var; $1$ renk yetmez. Cevap $2$.'],
      });
    },
    // run the greedy colouring
    (r, lv) => {
      const n = lv === 1 ? 5 : lv === 2 ? 6 : 7;
      let edges: [number, number][];
      let col: number[];
      do {
        edges = randomConnected(r, n, lv === 1 ? r.int(1, 3) : lv === 2 ? r.int(3, 6) : r.int(5, 9));
        col = greedy(n, edges);
      } while (Math.max(...col) < 3 && lv > 1);
      const used = Math.max(...col);
      const chi = chromatic(n, edges);
      const names = LETTERS.slice(0, n);
      return numQ({
        text: `Köşeler sırayla $${names.join(', ')}$ diye açgözlü boyanıyor: her köşe, önceki komşularının kullanmadığı en küçük numaralı rengi alıyor. Kaç farklı renk kullanılır?`,
        viz: ringGraph(n, edges),
        ans: used,
        wrong: [used + 1, used - 1, Math.max(...degrees(n, edges)) + 1, n, chi === used ? used + 2 : chi],
        sol: [`Renkler: ${names.map((v, i) => `$${v} = ${col[i]}$`).join(', ')}`, `Kullanılan renk sayısı: $${used}$`],
      });
    },
    // exam timetable
    (r, lv) => {
      const n = lv === 1 ? 4 : lv === 2 ? 5 : 6;
      const subj = ['M', 'F', 'K', 'B', 'T', 'C'].slice(0, n);
      let edges: [number, number][];
      let chi: number;
      do {
        edges = randomConnected(r, n, lv === 1 ? r.int(1, 2) : lv === 2 ? r.int(2, 5) : r.int(4, 9));
        chi = chromatic(n, edges);
      } while (lv === 3 && chi < 3);
      const deg = Math.max(...degrees(n, edges));
      return numQ({
        text: `${n} sınav var: $${subj.join('$, $')}$. Aynı öğrencinin girdiği (çakışan) sınav çiftleri: ${edges.map(([a, b]) => `$${subj[a]}$–$${subj[b]}$`).join(', ')}. Çakışan sınavlar aynı oturumda olamaz. En az kaç oturum gerekir?`,
        ans: chi,
        wrong: [deg + 1 === chi ? chi + 1 : deg + 1, n, chi - 1, edges.length, deg],
        sol: [
          'Sınavlar köşe, çakışmalar kenar; oturum bir renk.',
          `$${chi}$ oturum yeter: ${subj.map((x, i) => `$${x} = ${colourWith(n, edges, chi)![i]}$`).join(', ')}`,
          chi === 2 ? 'En az bir çakışma var; $1$ oturum yetmez.' : chi === 3 ? 'Çizgede tek uzunlukta bir döngü var (örneğin bir üçgen); $2$ oturum yetmez.' : `$${chi - 1}$ oturumla bütün dağılımlar denenince her birinde bir çakışma çıkar.`,
          `Cevap: $${chi}$ oturum.`,
        ],
      });
    },
  ],
};

export default [temel, eulerYolu, agaclar, eulerFormulu, boyama] satisfies Lesson[];
