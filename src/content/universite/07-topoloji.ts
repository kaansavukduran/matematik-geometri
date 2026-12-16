// Üniversite · Genel ve cebirsel topoloji
import type { Lesson } from '../types';
import { mcq, numQ } from '../../core/q';
import { poly, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** wrong options that differ from the right one and from each other, up to 4 */
function four(right: string, cands: string[]): string[] {
  const seen = new Set<string>([right]);
  const out: string[] = [];
  for (const c of cands) {
    if (out.length >= 4) break;
    if (seen.has(c)) continue;
    seen.add(c);
    out.push(c);
  }
  return out;
}

/** a piece of the real line with integer end points: an interval or a single point */
interface Piece {
  l: number;
  r: number;
  lc: boolean;
  rc: boolean;
}
const pt = (x: number): Piece => ({ l: x, r: x, lc: true, rc: true });
const iv = (l: number, r: number, lc: boolean, rc: boolean): Piece => ({ l, r, lc, rc });
const inPiece = (p: Piece, x: number) => (x > p.l && x < p.r) || (x === p.l && p.lc) || (x === p.r && p.rc);
const inUnion = (ps: Piece[], x: number) => ps.some((p) => inPiece(p, x));
const pieceTex = (p: Piece) => (p.l === p.r ? `\\{${p.l}\\}` : `${p.lc ? '[' : '('}${p.l}, ${p.r}${p.rc ? ']' : ')'}`);
const unionTex = (ps: Piece[]) => ps.map(pieceTex).join(' \\cup ');

/** boundary points of a union of pieces with integer end points */
function boundary(ps: Piece[]): number[] {
  const out: number[] = [];
  for (let k = -20; k <= 30; k++) {
    const a = inUnion(ps, k - 0.5);
    const b = inUnion(ps, k);
    const c = inUnion(ps, k + 0.5);
    if (!(a === b && b === c)) out.push(k);
  }
  return out;
}

/** connected components of a union of pieces: maximal runs on the half-integer grid */
function components(ps: Piece[]): number {
  let n = 0;
  let prev = false;
  for (let x = -20; x <= 30; x += 0.5) {
    const m = inUnion(ps, x);
    if (m && !prev) n++;
    prev = m;
  }
  return n;
}

// ---------------------------------------------------------------- Açık ve kapalı kümeler
const acikKume: Lesson = {
  id: 'uni-acik-kume',
  goal: 'Gerçek sayılarda açık, kapalı ve sınır noktası kavramlarını tanımlayabilir, bir kümenin açık ya da kapalı olduğunu gerekçeyle söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$(0, 1)$ aralığının en büyük elemanı var mı? $0,9$ seçersen $0,99$ daha büyük. $0,999$ daha da büyük.\n\nAralıktaki her noktanın sağında ve solunda hâlâ aralığa ait noktalar var. Bu özelliğin bir adı olmalı.',
      viz: { t: 'numline', min: -1, max: 2, step: 0.5, ranges: [{ from: 0, to: 1, openFrom: true, openTo: true, tone: 'info' }], marks: [{ x: 0.9, label: '0,9', tone: 'acc' }] },
    },
    {
      k: 'explain',
      text: '$\\varepsilon$ ("epsilon" diye okunur) küçük pozitif bir sayıdır. $(a - \\varepsilon, a + \\varepsilon)$ aralığına $a$\'nın **$\\varepsilon$-komşuluğu** denir.\n\nSürgüyle $a$\'yı kaydır. $(0, 1)$ içinde kalan en geniş komşuluğun yarıçapı, $a$\'nın uçlara olan uzaklıklarının küçüğüdür.',
      viz: {
        t: 'dyn',
        param: { label: 'a', min: 0.1, max: 0.9, step: 0.05, value: 0.3 },
        view: (a) => {
          const e = Math.min(a, 1 - a);
          return {
            t: 'numline',
            min: 0,
            max: 1,
            step: 0.1,
            labelEvery: 5,
            ranges: [{ from: a - e + 0.002, to: a + e - 0.002, openFrom: true, openTo: true, tone: 'acc' }],
            marks: [{ x: a, label: 'a', tone: 'acc' }],
          };
        },
        caption: (a) => `$a = ${tex(a)}$: en geniş komşuluk $\\varepsilon = ${tex(Math.min(a, 1 - a))}$. Ne kadar uca yaklaşsan da $\\varepsilon > 0$ kalır.`,
      },
      rule: '$a$\'nın $\\varepsilon$-komşuluğu: $(a - \\varepsilon, a + \\varepsilon)$, burada $\\varepsilon > 0$.',
    },
    {
      k: 'explain',
      text: '$U \\subseteq \\mathbb{R}$ olsun. Her $a \\in U$ için $(a - \\varepsilon, a + \\varepsilon) \\subseteq U$ olacak biçimde bir $\\varepsilon > 0$ varsa $U$ **açık küme**dir.\n\nYani açık kümenin her noktası, küme içinde "nefes alacak yere" sahiptir. $\\varepsilon$ noktaya göre değişebilir: tahtada $U = (0, 2) \\cup (3, 4)$ için en büyük $\\varepsilon$.',
      rule: '$U$ açıktır: her $a \\in U$ için bir $\\varepsilon > 0$ vardır ve $(a - \\varepsilon, a + \\varepsilon) \\subseteq U$.',
      viz: {
        t: 'plot',
        x: [-0.5, 4.5],
        y: [-0.2, 1.3],
        xLabel: 'a',
        yLabel: 'ε',
        fns: [
          { f: (a) => Math.min(a, 2 - a), from: 0, to: 2, tone: 'acc' },
          { f: (a) => Math.min(a - 3, 4 - a), from: 3, to: 4, tone: 'acc' },
        ],
        segs: [
          { a: [0, 0], b: [2, 0], tone: 'info' },
          { a: [3, 0], b: [4, 0], tone: 'info' },
        ],
        pts: [
          { x: 0, y: 0, open: true, tone: 'info' },
          { x: 2, y: 0, open: true, tone: 'info' },
          { x: 3, y: 0, open: true, tone: 'info' },
          { x: 4, y: 0, open: true, tone: 'info' },
        ],
        texts: [{ at: [1, 1.15], s: 'en büyük ε', tone: 'acc' }],
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi $\\mathbb{R}$\'de açık bir kümedir?',
      options: ['$[0, 1)$', '$(2, 5)$', '$[2, 5]$', '$\\{3\\}$', '$\\mathbb{Z}$'],
      answer: 1,
      why: '$(2, 5)$\'in her noktasının uçlara uzaklığı pozitiftir. $[0, 1)$\'de $0$ noktasının solunda kümeye ait nokta yok. $\\{3\\}$ ve $\\mathbb{Z}$\'de hiçbir noktanın komşuluğu kümede kalmaz.',
    },
    {
      k: 'explain',
      text: 'Tümleyeni $\\mathbb{R} \\setminus F$ açık olan $F$ kümesine **kapalı küme** denir.\n\nÖrnek: $[0, 1]$ kapalıdır. Tümleyeni $(-\\infty, 0) \\cup (1, \\infty)$ açıktır. Eşdeğer tanım: $F$\'deki her yakınsak dizinin limiti yine $F$\'dedir.',
      rule: '$F$ kapalıdır: $\\mathbb{R} \\setminus F$ açıktır. Eşdeğeri: $F$\'deki yakınsak dizilerin limitleri $F$\'dedir.',
      viz: {
        t: 'numline',
        min: -1,
        max: 2,
        step: 0.5,
        ranges: [
          { to: 0, openTo: true, tone: 'info' },
          { from: 1, openFrom: true, tone: 'info' },
          { from: 0, to: 1, tone: 'ok' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$p$ noktasının her komşuluğu hem $A$\'dan hem tümleyenden nokta içeriyorsa $p$, $A$\'nın **sınır noktası**dır.\n\n$[0, 1)$\'in sınır noktaları $0$ ve $1$\'dir. $0$ kümede, $1$ değil. Kural: açık küme hiçbir sınır noktasını, kapalı küme bütün sınır noktalarını içerir.',
      rule: 'Açık küme sınır noktalarının hiçbirini, kapalı küme hepsini içerir. Bir kısmını içeren küme ne açık ne kapalıdır.',
      viz: { t: 'numline', min: -1, max: 2, step: 0.5, ranges: [{ from: 0, to: 1, openTo: true, tone: 'info' }], marks: [{ x: 0, label: '0', tone: 'ok' }, { x: 1, label: '1', tone: 'err' }] },
    },
    {
      k: 'example',
      text: 'Açık kümelerin birleşimi açıktır; iki açık kümenin kesişimi açıktır. İspatla. Sonsuz kesişim açık olmak zorunda mı?',
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 1, max: 20, step: 1, value: 1 },
        view: (n) => ({ t: 'numline', min: -1, max: 1, step: 0.25, labelEvery: 2, ranges: [{ from: -1 / n, to: 1 / n, openFrom: true, openTo: true, tone: 'acc' }], marks: [{ x: 0, tone: 'ok' }] }),
        caption: (n) => `$U_{${n}} = (-\\tfrac{1}{${n}}, \\tfrac{1}{${n}})$: $0$ hep içeride.`,
        play: true,
      },
      lines: [
        'Birleşim: $a$ bir $U_j$\'de ise $U_j$\'deki $\\varepsilon$-komşuluğu birleşimde de kalır.',
        'Kesişim: $a \\in U \\cap V$. $U$ için $\\varepsilon_1$, $V$ için $\\varepsilon_2$ var.',
        '$\\varepsilon = \\min(\\varepsilon_1, \\varepsilon_2)$ ikisinde de çalışır: kesişim açık.',
        'Sonsuz kesişim: $U_n = (-\\tfrac{1}{n}, \\tfrac{1}{n})$ için $\\bigcap U_n = \\{0\\}$, açık değil.',
        'Sonsuz tane $\\varepsilon$\'un en büyük alt sınırı $0$ olabilir (burada $\\tfrac{1}{n} \\to 0$); ispat burada kırılır.',
      ],
    },
    {
      k: 'input',
      text: '$U = (2, 7)$ ve $a = 5,5$ olsun. $(a - \\varepsilon, a + \\varepsilon) \\subseteq U$ olacak biçimde seçilebilecek en büyük $\\varepsilon$ kaçtır?',
      answer: '1,5',
      viz: { t: 'numline', min: 1, max: 8, step: 0.5, labelEvery: 2, ranges: [{ from: 2, to: 7, openFrom: true, openTo: true, tone: 'info' }], marks: [{ x: 5.5, label: 'a', tone: 'acc' }] },
      hints: ['$a$\'nın iki uca uzaklığını bul.', 'Komşuluk iki yana eşit açılır; kısa olan uzaklık sınırlar.'],
      solution: 'Sol uca uzaklık $5,5 - 2 = 3,5$; sağ uca $7 - 5,5 = 1,5$. Küçüğü: $\\varepsilon = 1,5$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '"Kapalı", "açık"ın zıttı değildir. Kapıdan farklı olarak bir küme ikisi birden ya da hiçbiri olabilir.\n\n- $[0, 1)$ ne açık ne kapalıdır.\n- $\\mathbb{R}$ ve $\\varnothing$ (boş küme) hem açık hem kapalıdır.\n\n"Açık değil, öyleyse kapalı" çıkarımı yanlıştır.',
      viz: {
        t: 'table',
        head: ['Küme', 'Açık', 'Kapalı'],
        rows: [
          ['$(0, 1)$', 'evet', 'hayır'],
          ['$[0, 1]$', 'hayır', 'evet'],
          ['$[0, 1)$', 'hayır', 'hayır'],
          ['$\\mathbb{R}$, $\\varnothing$', 'evet', 'evet'],
        ],
      },
    },
    {
      k: 'quiz',
      text: '$\\bigcap_{n=1}^{\\infty} \\left[-\\tfrac{1}{n}, 1 + \\tfrac{1}{n}\\right)$ kümesi hangisidir?',
      options: ['$(0, 1)$', '$[-1, 2)$', '$[0, 1]$', '$[0, 1)$', '$\\varnothing$'],
      answer: 2,
      viz: {
        t: 'plot',
        x: [-1.3, 2.3],
        y: [0, 4.6],
        yLabel: 'n',
        segs: [1, 2, 3, 4].map((n) => ({ a: [-1 / n, n] as [number, number], b: [1 + 1 / n, n] as [number, number], tone: 'acc' as const })),
        pts: [1, 2, 3, 4].flatMap((n) => [
          { x: -1 / n, y: n, tone: 'acc' as const },
          { x: 1 + 1 / n, y: n, open: true, tone: 'acc' as const },
        ]),
      },
      why: '$0$ ve $1$ bütün aralıklarda var: $1 < 1 + 1/n$. $1$\'den büyük $x$, $1/n < x - 1$ olunca dışarıda kalır. Sonuç $[0, 1]$. Sağ uçların açık olması limite taşınmaz.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1872',
      who: 'Georg Cantor',
      text: 'Cantor, bir trigonometrik serinin tekliğini incelerken "kötü" noktaların kümesine baktı. Bir kümenin limit noktalarından oluşan **türev kümeyi** tanımladı.\n\nAçık ve kapalı küme dili bu çalışmalardan doğdu. Küme kuramının kendisi de buradan başladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Optimizasyonda açık bir bölgedeki en iyi noktada türev sıfırdır. Kapalı bölgede ayrıca sınır denetlenir.\n- Mühendislikte tolerans: "değer $(4,9; 5,1)$ içindeyse küçük bir sapma da güvenlidir" demek, kümenin açık olmasıdır.\n- Kararlılık: açık kümedeki durum, küçük bir sarsıntıyla kümeden çıkmaz.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Açık: her noktanın kümede kalan bir komşuluğu var.\n- Kapalı: tümleyen açık; sınır noktalarının hepsi içeride.\n- Birleşim ve sonlu kesişim açıklığı korur.\n\nKarıştırma: "kapalı değil" ile "açık" aynı şey değildir. $[0, 1)$ ikisi de değildir.',
    },
  ],
  gens: [
    // the largest epsilon in an open set
    (r, lv) => {
      const p = r.int(-6, 3);
      const q = p + r.int(3, 9);
      let a: number;
      let s = 0;
      if (lv === 1) a = r.int(p + 1, q - 1);
      else a = p + r.int(1, 2 * (q - p) - 1) / 2;
      if (lv === 3) s = q + r.int(2, 6);
      const ans = Math.min(a - p, q - a);
      const U = lv === 3 ? `(${p}, ${q}) \\cup (${q}, ${s})` : `(${p}, ${q})`;
      return numQ({
        text: `$U = ${U}$ ve $a = ${tex(a)}$ olsun. $(a - \\varepsilon, a + \\varepsilon) \\subseteq U$ olacak biçimde en büyük $\\varepsilon$ kaçtır?`,
        ans,
        wrong: [Math.max(a - p, q - a), q - p, (q - p) / 2, lv === 3 ? Math.min(a - p, s - a) : a - p + 1, a],
        sol: [
          ...(lv === 3 ? [`$${q}$ noktası $U$\'da yok. $a$ içeren parça: $(${p}, ${q})$.`] : []),
          `Sol uca uzaklık: $${tex(a)} - (${p}) = ${tex(a - p)}$`,
          `Sağ uca uzaklık: $${q} - ${a < 0 ? `(${tex(a)})` : tex(a)} = ${tex(q - a)}$`,
          `Komşuluk iki yana eşit açılır; küçüğü al: $\\varepsilon = ${tex(ans)}$`,
        ],
      });
    },
    // which set is open / closed
    (r, lv) => {
      const a = r.int(-5, 0);
      const b = a + r.int(1, 3);
      const c = b + r.int(1, 3);
      const d = c + r.int(1, 3);
      const OPEN = [`(${a}, ${b})`, `(${a}, \\infty)`, `(-\\infty, ${a}) \\cup (${b}, \\infty)`, `(${a}, ${b}) \\cup (${c}, ${d})`, ...(lv === 3 ? ['\\mathbb{R} \\setminus \\mathbb{Z}', `\\mathbb{R} \\setminus \\{${a}\\}`] : [])];
      const CLOSED = [`[${a}, ${b}]`, `[${a}, \\infty)`, `\\{${a}, ${b}\\}`, '\\mathbb{Z}', `[${a}, ${b}] \\cup [${c}, ${d}]`, ...(lv === 3 ? ['\\{0\\} \\cup \\{\\tfrac{1}{n} : n \\geq 1\\}', `\\{${c}\\}`] : [])];
      const NEITHER = [`[${a}, ${b})`, `(${a}, ${b}]`, `[${a}, ${b}) \\cup (${c}, ${d})`, ...(lv >= 2 ? [`(${a}, ${b}) \\cup \\{${c}\\}`] : []), ...(lv === 3 ? ['\\mathbb{Q}', '\\{\\tfrac{1}{n} : n \\geq 1\\}'] : [])];
      const askOpen = r.bool();
      const right = r.pick(askOpen ? OPEN : CLOSED);
      const pool = r.shuffle([...(askOpen ? CLOSED : OPEN), ...NEITHER]);
      const wrong = four(`$${right}$`, pool.map((x) => `$${x}$`));
      return mcq({
        text: `Hangisi $\\mathbb{R}$\'de ${askOpen ? 'açık' : 'kapalı'} bir kümedir?`,
        right: `$${right}$`,
        wrong,
        sol: askOpen
          ? [`$${right}$ kümesinin her noktası, kümede kalan bir $(a - \\varepsilon, a + \\varepsilon)$ komşuluğuna sahiptir.`, 'Diğerleri en az bir sınır noktasını içerir; o noktanın hiçbir komşuluğu kümede kalmaz.']
          : [`$${right}$ kümesinin tümleyeni açıktır; küme bütün sınır noktalarını içerir.`, 'Diğerlerinin her biri en az bir sınır noktasını dışarıda bırakır (ya da limiti dışarıda kalan bir dizi içerir).'],
      });
    },
    // number of boundary points
    (r, lv) => {
      const a = r.int(-4, 2);
      const b = a + r.int(2, 4);
      const c = b + r.int(1, 3);
      const d = c + r.int(2, 3);
      const e = d + r.int(1, 3);
      let ps: Piece[];
      if (lv === 1) ps = [iv(a, b, r.bool(), r.bool()), pt(d)];
      else if (lv === 2) ps = [iv(a, b, r.bool(), false), iv(b, c, false, r.bool()), pt(e)];
      else ps = r.pick([[iv(a, b, r.bool(), true), iv(b, c, false, r.bool()), pt(d), pt(e)], [iv(a, b, true, false), iv(b, c, false, true), pt(d), pt(e)], [iv(a, b, false, true), iv(b, c, true, false), pt(d)]]);
      const bd = boundary(ps);
      const ends = new Set(ps.flatMap((p) => [p.l, p.r]));
      const merged = ps.length >= 2 && ps[0].r === ps[1].l && (ps[0].rc || ps[1].lc);
      return numQ({
        text: `$A = ${unionTex(ps)}$ kümesinin kaç sınır noktası vardır?`,
        ans: bd.length,
        wrong: [ends.size, ps.flatMap((p) => [p.l, p.r]).length, bd.length - ps.filter((p) => p.l === p.r).length, 2],
        sol: [
          'Sınır noktası: her komşuluğu hem $A$\'dan hem tümleyenden nokta içerir.',
          'Aralığın uç noktaları sınırdadır; tek başına duran nokta da sınırdadır.',
          merged ? `$${ps[0].r}$ noktası kümede ve iki yanı da kümede: iç nokta, sınır değil.` : `Uç noktaları tek tek denetle.`,
          `Sınır: $\\{${bd.join(', ')}\\}$, yani $${bd.length}$ nokta.`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Topolojik uzay ve süreklilik
type Fam = string[];
/** does a family of subsets of {a,b,c} form a topology? sets are strings of letters, '' is the empty set */
function isTop(F: Fam, X: string): boolean {
  const norm = (s: string) => [...new Set(s)].sort().join('');
  const has = new Set(F.map(norm));
  if (!has.has('') || !has.has(norm(X))) return false;
  for (const u of has)
    for (const v of has) {
      if (!has.has(norm(u + v))) return false;
      if (!has.has(norm([...u].filter((c) => v.includes(c)).join('')))) return false;
    }
  return true;
}
const famTex = (F: Fam, X: string) => `\\{${F.map((s) => (s === '' ? '\\varnothing' : s === X ? 'X' : `\\{${[...s].sort().join(', ')}\\}`)).join(', ')}\\}`;

const topolojikUzay: Lesson = {
  id: 'uni-topolojik-uzay',
  goal: 'Topoloji aksiyomlarını denetleyebilir, sürekliliği açık kümelerin ters görüntüsüyle tanımlayabilir ve ters görüntü hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\mathbb{R}$\'de açık kümeyi uzaklıkla tanımladın. Ama süreklilik gibi kavramlar için uzaklığın kendisi gerekmez; yalnız hangi kümelerin açık olduğu yeter.\n\nTahtadaki üç uzaklığın yuvarları farklı, açık kümeleri aynı. Açık kümeleri doğrudan kurallarla vermek mümkün mü?',
      viz: {
        t: 'plot',
        x: [-2.7, 1.25],
        y: [-1.15, 1.15],
        equal: true,
        curves: [
          { p: (t) => [Math.cos(t), Math.sin(t)], t: [0, 2 * Math.PI], tone: 'acc', label: 'Öklid' },
          { p: (t) => [Math.cos(t) / (Math.abs(Math.cos(t)) + Math.abs(Math.sin(t))), Math.sin(t) / (Math.abs(Math.cos(t)) + Math.abs(Math.sin(t)))], t: [0, 2 * Math.PI], tone: 'info', label: 'taksi' },
          { p: (t) => [Math.cos(t) / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))), Math.sin(t) / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t)))], t: [0, 2 * Math.PI], tone: 'vio', label: 'maksimum' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$X$ bir küme, $\\tau$ ("tau" diye okunur) $X$\'in bazı alt kümelerinden oluşan bir aile olsun. Şu üç kural sağlanıyorsa $\\tau$ bir **topoloji**dir:\n\n- $\\varnothing \\in \\tau$ ve $X \\in \\tau$\n- $\\tau$\'daki kümelerin her birleşimi $\\tau$\'dadır.\n- $\\tau$\'daki iki kümenin kesişimi $\\tau$\'dadır.',
      rule: 'Topoloji: $\\varnothing, X \\in \\tau$; her birleşim ve her sonlu kesişim $\\tau$\'da kalır. $\\tau$\'daki kümelere açık denir.',
      viz: {
        t: 'geo',
        pts: { a: [0, 0], b: [1.6, 0], c: [3.4, 0], P: [0, 0], Q: [0.8, 0], R: [1.7, 0] },
        hide: ['P', 'Q', 'R'],
        ellipses: [
          { c: 'P', rx: 0.5, ry: 0.5, tone: 'acc', fill: 'acc' },
          { c: 'Q', rx: 1.45, ry: 0.95, tone: 'info' },
          { c: 'R', rx: 2.5, ry: 1.45, tone: 'vio' },
        ],
        texts: [
          { at: [0, 0.75], s: '{a}', tone: 'acc' },
          { at: [0.8, 1.2], s: '{a, b}', tone: 'info' },
          { at: [3.6, 1.2], s: 'X', tone: 'vio' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$(X, \\tau)$ ikilisine **topolojik uzay** denir. Aynı küme üzerinde farklı topolojiler olabilir.\n\n$X = \\{a, b, c\\}$ için örnekler tabloda. Kurallar, önceki derste $\\mathbb{R}$\'nin açık kümeleri için ispatladığın özelliklerin aynısıdır.',
      viz: {
        t: 'table',
        head: ['Ad', '$\\tau$'],
        rows: [
          ['Aşikâr', '$\\{\\varnothing, X\\}$'],
          ['Ayrık', 'Bütün alt kümeler ($8$ tane)'],
          ['Başka biri', '$\\{\\varnothing, \\{a\\}, \\{a, b\\}, X\\}$'],
          ['$\\mathbb{R}$\'de standart', '$\\varepsilon$-komşuluk tanımıyla açık kümeler'],
        ],
      },
    },
    {
      k: 'quiz',
      text: '$X = \\{a, b, c\\}$ üzerinde hangisi bir topolojidir?',
      options: ['$\\{\\varnothing, \\{a\\}, \\{b\\}, X\\}$', '$\\{\\{a\\}, X\\}$', '$\\{\\varnothing, \\{a, b\\}, \\{b, c\\}, X\\}$', '$\\{\\varnothing, \\{b\\}, \\{b, c\\}, X\\}$', '$\\{\\varnothing, \\{a\\}, \\{a, b\\}\\}$'],
      answer: 3,
      why: 'Dördüncüde birleşimler ve kesişimler ailede kalır. Birincide $\\{a, b\\}$ birleşimi yok. İkincide $\\varnothing$ yok. Üçüncüde $\\{b\\}$ kesişimi yok. Beşincide $X$ yok.',
    },
    {
      k: 'explain',
      text: '$f: X \\to Y$ ve $V \\subseteq Y$ olsun. $f^{-1}(V) = \\{x \\in X : f(x) \\in V\\}$ kümesine $V$\'nin **ters görüntüsü** denir. $f$\'nin tersinin olması gerekmez.\n\n$f(x) = x^2$ için $f^{-1}((1, 4)) = (-2, -1) \\cup (1, 2)$.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-1, 5],
        fns: [{ f: (x) => x * x, label: 'y = x²', tone: 'fg' }],
        hlines: [1, 4],
        segs: [
          { a: [0, 1], b: [0, 4], tone: 'info', label: 'V' },
          { a: [-2, 0], b: [-1, 0], tone: 'acc' },
          { a: [1, 0], b: [2, 0], tone: 'acc' },
        ],
        vlines: [-2, -1, 1, 2],
      },
    },
    {
      k: 'explain',
      text: '$f: X \\to Y$, $Y$\'deki her açık $V$ için $f^{-1}(V)$ açıksa **sürekli**dir.\n\nSürgüyle $V = (c - 0,4; c + 0,4)$ aralığını kaydır. Basamak fonksiyonunda $V$ yalnız $1$\'i içerince ters görüntü $[0, \\infty)$ olur: açık değil. Bu yüzden $f$, $0$\'da sürekli değil.',
      rule: '$f$ süreklidir: $Y$\'deki her açık $V$ için $f^{-1}(V)$, $X$\'te açıktır.',
      viz: {
        t: 'dyn',
        param: { label: 'c', min: -0.5, max: 1.5, step: 0.25, value: 1 },
        view: (c) => ({
          t: 'plot',
          x: [-3, 3],
          y: [-1, 2],
          fns: [
            { f: () => 0, from: -3, to: 0, tone: 'fg' },
            { f: () => 1, from: 0, to: 3, tone: 'fg' },
          ],
          pts: [
            { x: 0, y: 1, tone: 'fg' },
            { x: 0, y: 0, open: true, tone: 'fg' },
          ],
          segs: [{ a: [-0.2, c - 0.4], b: [-0.2, c + 0.4], tone: 'info', label: 'V' }],
        }),
        caption: (c) => {
          const h0 = Math.abs(c) < 0.4;
          const h1 = Math.abs(c - 1) < 0.4;
          const pre = h0 && h1 ? '\\mathbb{R}' : h1 ? '[0, \\infty)' : h0 ? '(-\\infty, 0)' : '\\varnothing';
          return `$f^{-1}(V) = ${pre}$: ${h1 && !h0 ? 'açık değil' : 'açık'}.`;
        },
      },
    },
    {
      k: 'example',
      text: '$\\mathbb{R}$\'de $\\varepsilon$-$\\delta$ sürekliliği, açık küme tanımını verir. Göster.',
      viz: {
        t: 'dyn',
        param: { label: '$\\varepsilon$', min: 0.2, max: 0.8, step: 0.05, value: 0.6 },
        view: (e) => {
          const d = Math.sqrt(1 + e) - 1;
          return {
            t: 'plot',
            x: [-0.2, 1.8],
            y: [-0.2, 2.2],
            fns: [{ f: (x) => x * x, tone: 'fg' }],
            hlines: [1 - e, 1 + e],
            vlines: [1 - d, 1 + d],
            segs: [
              { a: [0, 1 - e], b: [0, 1 + e], tone: 'info', label: 'V' },
              { a: [1 - d, 0], b: [1 + d, 0], tone: 'acc', label: 'δ' },
            ],
            pts: [{ x: 1, y: 1, tone: 'acc' }],
          };
        },
        caption: (e) => `$f(x) = x^2$, $a = 1$, $\\varepsilon = ${tex(e)}$: $\\delta \\approx ${tex(Math.round((Math.sqrt(1 + e) - 1) * 100) / 100)}$ yeter.`,
      },
      lines: [
        '$V$ açık ve $a \\in f^{-1}(V)$ olsun: $f(a) \\in V$.',
        '$V$ açık: $(f(a) - \\varepsilon, f(a) + \\varepsilon) \\subseteq V$ olacak bir $\\varepsilon > 0$ var.',
        'Süreklilik: $|x - a| < \\delta$ ise $|f(x) - f(a)| < \\varepsilon$ olan bir $\\delta$ var.',
        'Yani $(a - \\delta, a + \\delta) \\subseteq f^{-1}(V)$: $a$ bir iç nokta.',
        '$a$ keyfiydi: $f^{-1}(V)$ açıktır. Ters yön de benzer biçimde ispatlanır.',
      ],
    },
    {
      k: 'input',
      text: '$X = \\{1, 2, 3, 4, 5\\}$ üzerinde ayrık topoloji (bütün alt kümeler açık) kaç açık kümeden oluşur?',
      answer: 32,
      hints: ['Ayrık topolojide her alt küme açıktır.', 'Her eleman için iki seçenek var: alt kümede ya var ya yok.'],
      solution: 'Alt küme sayısı $2^5 = 32$. Ayrık topolojide hepsi açıktır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Tanım ters görüntü ister, görüntü değil. Sürekli bir fonksiyon açık kümeyi açık kümeye götürmek zorunda değildir.\n\n$f(x) = x^2$ süreklidir ama $f((-1, 1)) = [0, 1)$ açık değildir. $f^{-1}$ yazımı da ters fonksiyon anlamına gelmez; $x^2$\'nin tersi yoktur.',
      viz: {
        t: 'plot',
        x: [-1.6, 1.6],
        y: [-0.4, 1.6],
        fns: [{ f: (x) => x * x, tone: 'fg', label: 'y = x²' }],
        segs: [
          { a: [-1, 0], b: [1, 0], tone: 'acc' },
          { a: [0, 0], b: [0, 1], tone: 'info' },
        ],
        pts: [
          { x: -1, y: 0, open: true, tone: 'acc' },
          { x: 1, y: 0, open: true, tone: 'acc' },
          { x: 0, y: 0, tone: 'info' },
          { x: 0, y: 1, open: true, tone: 'info', label: '[0, 1)' },
        ],
        texts: [{ at: [0.75, -0.25], s: '(−1, 1)', tone: 'acc' }],
      },
    },
    {
      k: 'quiz',
      text: '$f(x) = x^2$ için $f^{-1}((4, 9))$ hangisidir?',
      options: ['$(2, 3)$', '$(16, 81)$', '$(-3, -2) \\cup (2, 3)$', '$(-3, 3)$', '$[-3, -2] \\cup [2, 3]$'],
      answer: 2,
      viz: {
        t: 'plot',
        x: [-3.5, 3.5],
        y: [-1, 10],
        fns: [{ f: (x) => x * x, tone: 'fg', label: 'y = x²' }],
        hlines: [4, 9],
        segs: [{ a: [0, 4], b: [0, 9], tone: 'info', label: 'V' }],
        pts: [
          { x: 0, y: 4, open: true, tone: 'info' },
          { x: 0, y: 9, open: true, tone: 'info' },
        ],
      },
      why: '$4 < x^2 < 9$ eşitsizliği $2 < |x| < 3$ demektir. Negatif çözümler de sayılır. $(2, 3)$ yalnız pozitif tarafı alır. $(16, 81)$ görüntüyü hesaplar. Uçlar dahil değil, çünkü $4$ ve $9$ dahil değil.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1914',
      who: 'Felix Hausdorff',
      text: 'Hausdorff, "Küme kuramının temelleri" kitabında uzaklık kullanmadan, komşuluk kurallarıyla soyut bir uzay tanımladı.\n\nBugünkü açık küme aksiyomları sonraki yıllarda bu tanımdan sadeleşerek yerleşti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Robotikte kolun bütün olası duruşları bir topolojik uzaydır (konfigürasyon uzayı). Hareket planı bu uzayda sürekli bir yoldur.\n- Topolojik veri analizi, nokta bulutlarındaki delik ve kümeleri bulur; tıbbi görüntülerde ve malzeme biliminde kullanılır.\n- Fizikte uzay-zaman bir topolojik uzay olarak modellenir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Topoloji: $\\varnothing$ ve $X$ içinde; birleşim ve sonlu kesişim kapalı.\n- Sürekli: açık kümenin ters görüntüsü açık.\n- $\\mathbb{R}$\'de bu, $\\varepsilon$-$\\delta$ tanımıyla aynıdır.\n\nKarıştırma: ters görüntü $f^{-1}(V)$ ile görüntü $f(U)$. Süreklilik yalnız ters görüntüden söz eder.',
      viz: {
        t: 'geo',
        pts: { P: [0, 0], Q: [5, 0], M: [0, 0.6], N: [5, 0.6], A: [0.75, 0.6], B: [4.35, 0.6], C: [0.3, -1.2], D: [4.6, -1.2] },
        hide: ['P', 'Q', 'M', 'N', 'A', 'B', 'C', 'D'],
        ellipses: [
          { c: 'P', rx: 1.5, ry: 2.1, tone: 'fg' },
          { c: 'Q', rx: 1.5, ry: 2.1, tone: 'fg' },
          { c: 'M', rx: 0.95, ry: 0.75, tone: 'acc', fill: 'acc' },
          { c: 'N', rx: 0.95, ry: 0.75, tone: 'info', fill: 'info' },
        ],
        segs: [
          { s: 'AB', arrow: true, tone: 'dim' },
          { s: 'CD', arrow: true, tone: 'dim' },
        ],
        texts: [
          { at: [0, 2.45], s: 'X' },
          { at: [5, 2.45], s: 'Y' },
          { at: [0, 0.6], s: 'f⁻¹(V)', tone: 'acc' },
          { at: [5.1, 0.6], s: 'V', tone: 'info' },
          { at: [2.5, 0.95], s: 'f', tone: 'dim' },
        ],
      },
    },
  ],
  gens: [
    // length of a preimage
    (r, lv) => {
      if (lv === 3) {
        const p = r.int(1, 4);
        const q = p + r.int(1, 4);
        const ans = 2 * (q - p);
        return numQ({
          text: `$f(x) = x^2$ olsun. $f^{-1}((${p * p}, ${q * q}))$ kümesinin toplam uzunluğu kaçtır?`,
          ans,
          wrong: [q - p, q * q - p * p, 2 * q, (q * q - p * p) * 2],
          sol: [`$${p * p} < x^2 < ${q * q}$ demek $${p} < |x| < ${q}$ demektir.`, `Ters görüntü: $(-${q}, -${p}) \\cup (${p}, ${q})$`, `Her parçanın uzunluğu $${q - p}$; toplam $${ans}$.`],
        });
      }
      const a = lv === 1 ? r.int(2, 5) : -r.int(2, 5);
      const L = r.int(1, 4);
      const b = r.int(-6, 6);
      const x0 = r.int(-4, 4);
      const p = a * x0 + b;
      const q = p + Math.abs(a) * L;
      const lo = (p - b) / a;
      const hi = (q - b) / a;
      return numQ({
        text: `$f(x) = ${poly([a, b])}$ olsun. $f^{-1}((${p}, ${q}))$ bir aralıktır. Uzunluğu kaçtır?`,
        ans: L,
        wrong: [q - p, (q - p) * Math.abs(a), L + 1, Math.abs(hi + lo)],
        sol: [`$${p} < ${poly([a, b])} < ${q}$ eşitsizliğini çöz.`, `$${b} $ çıkar ve $${a}$ ile böl${a < 0 ? '; negatifle bölünce eşitsizlik yön değiştirir' : ''}.`, `Ters görüntü: $(${tex(Math.min(lo, hi))}, ${tex(Math.max(lo, hi))})$`, `Uzunluk: $${tex(q - p)} / ${Math.abs(a)} = ${L}$`],
      });
    },
    // which family is a topology on {x, y, z}
    (r, lv) => {
      const [x, y, z] = r.shuffle(['a', 'b', 'c']);
      const X = 'abc';
      const VALID: Fam[] = [
        ['', x, X],
        ['', x, x + y, X],
        ['', x, y, x + y, X],
        ['', x, y + z, X],
        ['', x + y, X],
        ['', x, x + y, x + z, X],
      ];
      const BAD1: Fam[] = [[x, X], ['', x, x + y], [x, x + y, X]];
      const BAD2: Fam[] = [['', x, y, X], ['', x, y, z, X], ['', x, y, x + z, X]];
      const BAD3: Fam[] = [['', x + y, y + z, X], ['', x + y, x + z, X], ['', x, x + y, y + z, X]];
      const right = r.pick(VALID);
      const bad = lv === 1 ? [...BAD1, ...BAD2] : lv === 2 ? [...BAD2, ...BAD3, BAD1[0]] : [...BAD3, ...BAD2];
      const pool = r.shuffle(bad).filter((F) => !isTop(F, X));
      if (!isTop(right, X)) throw new Error('not a topology');
      const rt = `$${famTex(right, X)}$`;
      return mcq({
        text: `$X = \\{a, b, c\\}$ üzerinde hangisi bir topolojidir?`,
        right: rt,
        wrong: four(rt, pool.map((F) => `$${famTex(F, X)}$`)),
        sol: [`$${famTex(right, X)}$ ailesinde $\\varnothing$ ve $X$ var.`, 'İki kümenin birleşimi ve kesişimi de ailede: üç kural sağlanıyor.', 'Diğerlerinde ya $\\varnothing$ veya $X$ eksik, ya bir birleşim ya da bir kesişim ailede yok.'],
      });
    },
    // counting open sets
    (r, lv) => {
      const n = r.int(3, 7);
      if (lv === 1)
        return numQ({
          text: `$X = \\{1, 2, \\dots, ${n}\\}$ üzerinde ayrık topoloji kaç açık kümeden oluşur?`,
          ans: 2 ** n,
          wrong: [n, 2 * n, 2 ** n - 1, 2 ** (n - 1)],
          sol: ['Ayrık topolojide her alt küme açıktır.', `Alt küme sayısı: $2^{${n}} = ${2 ** n}$`],
        });
      if (lv === 2)
        return numQ({
          text: `$X = \\{1, 2, \\dots, ${n}\\}$ üzerinde $\\tau = \\{\\varnothing\\} \\cup \\{U \\subseteq X : 1 \\in U\\}$ bir topolojidir. Kaç açık küme vardır?`,
          ans: 2 ** (n - 1) + 1,
          wrong: [2 ** (n - 1), 2 ** n, 2 ** n - 1, n + 1],
          sol: ['$1$\'i içeren bir alt küme kurarken $1$ zorunlu; kalan elemanlar serbest.', `Böyle $2^{${n - 1}} = ${2 ** (n - 1)}$ küme var.`, `Boş kümeyi ekle: $${2 ** (n - 1) + 1}$`],
        });
      const k = r.int(2, Math.min(3, n - 1));
      const S = Array.from({ length: k }, (_, i) => i + 1).join(', ');
      return numQ({
        text: `$X = \\{1, 2, \\dots, ${n}\\}$ üzerinde $\\tau = \\{\\varnothing\\} \\cup \\{U \\subseteq X : \\{${S}\\} \\subseteq U\\}$ bir topolojidir. Kaç açık küme vardır?`,
        ans: 2 ** (n - k) + 1,
        wrong: [2 ** (n - k), 2 ** n - 2 ** (n - k), 2 ** (n - 1) + 1, 2 ** k + 1],
        sol: [`$\\{${S}\\}$ her açık kümede olmalı; geri kalan $${n - k}$ eleman serbest.`, `Böyle $2^{${n - k}} = ${2 ** (n - k)}$ küme var.`, `Boş kümeyi ekle: $${2 ** (n - k) + 1}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Kompaktlık
const kompaktlik: Lesson = {
  id: 'uni-kompaktlik',
  goal: 'Açık örtü ve kompaktlık tanımını kullanabilir, Heine–Borel teoremiyle $\\mathbb{R}$\'deki kompakt kümeleri tanıyabilir ve uç değer teoremini uygulayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$f(x) = x^2$, $[0, 1]$ üzerinde en büyük değerini alır: $f(1) = 1$. Ama $(0, 1)$ üzerinde $f(x) = x$ hiç en büyük değer almaz.\n\n$\\tfrac{1}{x}$ ise $(0, 1]$ üzerinde sınırsız büyür. Kümenin hangi özelliği en büyük değeri garanti eder?',
      viz: { t: 'plot', x: [0, 1.5], y: [0, 6], fns: [{ f: (x) => 1 / x, from: 0.17, to: 1, label: 'y = 1/x', tone: 'acc' }], pts: [{ x: 1, y: 1, tone: 'acc' }], vlines: [1] },
    },
    {
      k: 'explain',
      text: 'Açık kümelerden oluşan bir $\\{U_i\\}$ ailesi $A$\'yı kapsıyorsa ($A \\subseteq \\bigcup U_i$), bu aileye $A$\'nın **açık örtüsü** denir.\n\nÖrtüden seçilen ve $A$\'yı yine kapsayan bir alt aileye **alt örtü** denir.',
      rule: 'Açık örtü: $A \\subseteq \\bigcup_i U_i$, her $U_i$ açık. Alt örtü: bu ailenin $A$\'yı yine kapsayan bir parçası.',
      viz: {
        t: 'plot',
        x: [-0.4, 1.4],
        y: [-0.4, 3.6],
        yLabel: 'i',
        segs: [
          { a: [0, 0], b: [1, 0], tone: 'acc', label: 'A' },
          ...([[-0.2, 0.45], [0.35, 0.75], [0.65, 1.2]] as [number, number][]).map(([l, r], i) => ({ a: [l, i + 1] as [number, number], b: [r, i + 1] as [number, number], tone: 'info' as const })),
        ],
        pts: [
          { x: 0, y: 0, tone: 'acc' },
          { x: 1, y: 0, tone: 'acc' },
          ...([[-0.2, 0.45], [0.35, 0.75], [0.65, 1.2]] as [number, number][]).flatMap(([l, r], i) => [
            { x: l, y: i + 1, open: true, tone: 'info' as const },
            { x: r, y: i + 1, open: true, tone: 'info' as const },
          ]),
        ],
        texts: [{ at: [1.25, 2], s: 'Uᵢ', tone: 'info' }],
      },
    },
    {
      k: 'explain',
      text: '$A$\'nın **her** açık örtüsünün **sonlu** bir alt örtüsü varsa $A$ **kompakt**tır.\n\n$(0, 1)$\'i $U_n = (\\tfrac{1}{n}, 1)$ ile ört. Sürgüyle $n$\'yi büyüt: sonlu tane $U_n$\'nin birleşimi hep $0$\'a yakın bir noktayı dışarıda bırakır.',
      rule: 'Kompakt: her açık örtünün sonlu bir alt örtüsü vardır.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 2, max: 20, step: 1, value: 4 },
        view: (n) => ({
          t: 'numline',
          min: 0,
          max: 1,
          step: 0.1,
          labelEvery: 5,
          ranges: [{ from: 1 / n, to: 1, openFrom: true, openTo: true, tone: 'acc' }],
          marks: [{ x: 1 / (2 * n), label: 'x', tone: 'err' }],
        }),
        caption: (n) => `$U_1 \\cup \\dots \\cup U_{${n}} = (\\tfrac{1}{${n}}, 1)$. $x = \\tfrac{1}{${2 * n}}$ örtülmedi. Hiçbir sonlu seçim yetmez.`,
        play: true,
      },
    },
    {
      k: 'input',
      text: '$U_n = (\\tfrac{1}{n}, 1)$ ailesi $(0, 1)$\'i örter ve $U_1 \\subseteq U_2 \\subseteq \\dots$ olur. $x = 0,04$ noktasını içeren en küçük $n$ kaçtır?',
      answer: 26,
      viz: {
        t: 'numline',
        min: 0,
        max: 0.12,
        step: 0.01,
        labelEvery: 2,
        marks: [
          { x: 0.04, label: 'x', tone: 'acc' },
          { x: 0.1, label: '1/10', tone: 'info' },
        ],
      },
      hints: ['$x \\in U_n$ için $\\tfrac{1}{n} < 0,04$ olmalı.', 'Eşitsizlik kesin: $\\tfrac{1}{25} = 0,04$ yetmez.'],
      solution: '$\\tfrac{1}{n} < 0,04$ ise $n > 25$. En küçük tam sayı $n = 26$.',
    },
    {
      k: 'explain',
      text: '**Heine–Borel teoremi**: $\\mathbb{R}^n$\'nin bir alt kümesi ancak ve ancak **kapalı ve sınırlı** ise kompakttır.\n\n$(0, 1)$ sınırlı ama kapalı değil. $[0, \\infty)$ kapalı ama sınırlı değil. $[0, 1]$ ikisi birden: kompakt.',
      rule: 'Heine–Borel: $\\mathbb{R}^n$\'de kompakt $\\iff$ kapalı ve sınırlı.',
      viz: {
        t: 'table',
        head: ['Küme', 'Kapalı', 'Sınırlı', 'Kompakt'],
        rows: [
          ['$(0, 1)$', 'hayır', 'evet', 'hayır'],
          ['$[0, \\infty)$', 'evet', 'hayır', 'hayır'],
          ['$[0, 1]$', 'evet', 'evet', 'evet'],
        ],
      },
    },
    {
      k: 'example',
      text: '$[0, 1]$\'in kompakt olduğunu ikiye bölerek ispatla.',
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: 0, max: 8, step: 1, value: 0 },
        view: (n) => {
          const c = 1 / 3;
          const lo = Math.floor(c * 2 ** n) / 2 ** n;
          return {
            t: 'geo',
            pts: { E: [0, 0], F: [1, 0], c: [c, 0], A: [lo, 0.25], B: [lo + 2 ** -n, 0.25], L: [c - 0.05, 0.45], R: [c + 0.05, 0.45] },
            hide: ['E', 'F', 'A', 'B', 'L', 'R'],
            segs: [
              { s: 'EF', tone: 'dim' },
              { s: 'AB', tone: 'acc' },
              { s: 'LR', tone: 'info', dash: true },
            ],
            texts: [
              { at: [0, -0.1], s: '0', tone: 'dim' },
              { at: [1, -0.1], s: '1', tone: 'dim' },
              { at: [-0.07, 0.25], s: 'Iₙ', tone: 'acc' },
              { at: [-0.07, 0.45], s: 'U', tone: 'info' },
            ],
          };
        },
        caption: (n) => {
          const c = 1 / 3;
          const lo = Math.floor(c * 2 ** n) / 2 ** n;
          const inside = lo > c - 0.05 && lo + 2 ** -n < c + 0.05;
          return `Uzunluk $2^{-${n}}$. ${inside ? '$I_n \\subseteq U$: tek küme yetti, çelişki.' : '$I_n$ henüz $U$\'ya sığmıyor.'}`;
        },
        play: true,
      },
      lines: [
        'Varsay: bir açık örtünün sonlu alt örtüsü yok.',
        'Aralığı ikiye böl. Yarılardan en az biri sonlu alt örtüyle örtülemez. Onu seç.',
        'Sürdür: iç içe aralıklar $I_1 \\supset I_2 \\supset \\dots$, uzunluk $2^{-n}$.',
        'Tamlık: bu aralıkların ortak bir $c$ noktası var.',
        '$c$ örtüdeki bir $U$\'dadır. $U$ açık: $(c - \\varepsilon, c + \\varepsilon) \\subseteq U$.',
        '$2^{-n} < \\varepsilon$ olunca $I_n \\subseteq U$: tek küme yetti. Çelişki.',
      ],
    },
    {
      k: 'quiz',
      text: 'Hangisi $\\mathbb{R}$\'de kompakttır?',
      options: ['$(0, 1]$', '$[0, \\infty)$', '$\\mathbb{Q} \\cap [0, 1]$', '$[0, 1] \\cup \\{2\\}$', '$\\mathbb{Z}$'],
      answer: 3,
      why: '$[0, 1] \\cup \\{2\\}$ kapalı ve sınırlı. $(0, 1]$ kapalı değil: $0$ dışarıda. $[0, \\infty)$ ve $\\mathbb{Z}$ sınırlı değil. $\\mathbb{Q} \\cap [0, 1]$ kapalı değil: kesirlilerle $\\sqrt{2}/2$\'ye yaklaşan dizi var.',
    },
    {
      k: 'explain',
      text: 'Sürekli bir fonksiyon kompakt kümeyi kompakt kümeye götürür: $f(K)$\'nin bir örtüsünün ters görüntüleri $K$\'yı örter.\n\nSonuç (**uç değer teoremi**): $K$ kompakt ve boş değilse, sürekli $f: K \\to \\mathbb{R}$ en büyük ve en küçük değerini alır. Çünkü $f(K)$ kapalı ve sınırlıdır.',
      rule: 'Uç değer teoremi: kompakt küme üzerinde sürekli fonksiyon en büyük ve en küçük değerini alır.',
      viz: {
        t: 'plot',
        x: [-1.5, 2.5],
        y: [-2.6, 2.8],
        fns: [{ f: (x) => -x * x + 2 * x + 1, from: -1, to: 2, tone: 'acc', label: 'K = [−1, 2]' }],
        vlines: [-1, 2],
        pts: [
          { x: 1, y: 2, tone: 'ok', label: 'en büyük' },
          { x: -1, y: -2, tone: 'info', label: 'en küçük' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'İki koşul birlikte gerekir. Yalnız sınırlı: $(0, 1)$ kompakt değil. Yalnız kapalı: $[0, \\infty)$ kompakt değil. Tahtada onun $U_n = (-1, n)$ örtüsü: sonlu tanesi bir yerde biter.\n\nHeine–Borel yalnız $\\mathbb{R}^n$ için geçerli. Sonsuz boyutlu uzaylarda birim yuvar kapalı ve sınırlıdır ama kompakt değildir.',
      viz: {
        t: 'plot',
        x: [-1.5, 6.5],
        y: [-0.5, 4.6],
        yLabel: 'n',
        segs: [
          { a: [0, 0], b: [6.4, 0], tone: 'acc', arrow: true },
          ...[1, 2, 3, 4].map((n) => ({ a: [-1, n] as [number, number], b: [n, n] as [number, number], tone: 'info' as const })),
        ],
        pts: [
          { x: 0, y: 0, tone: 'acc' },
          ...[1, 2, 3, 4].flatMap((n) => [
            { x: -1, y: n, open: true, tone: 'info' as const },
            { x: n, y: n, open: true, tone: 'info' as const },
          ]),
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Hangi fonksiyon, verilen kümede en büyük değerini kesinlikle alır?',
      options: ['$f(x) = x$, $(0, 1)$ üzerinde', '$f(x) = \\tfrac{1}{x}$, $(0, 1]$ üzerinde', '$f(x) = \\arctan x$, $\\mathbb{R}$ üzerinde', '$f(x) = x$, $[0, \\infty)$ üzerinde', '$f(x) = x^3 - x$, $[-2, 2]$ üzerinde'],
      answer: 4,
      why: '$[-2, 2]$ kompakt ve $f$ sürekli: uç değer teoremi uygulanır (en büyük değer $f(2) = 6$). Diğer kümeler kompakt değil; değerler bir sınıra yaklaşır ama ona ulaşmaz ya da sınırsız büyür.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1872 – 1895',
      who: 'Eduard Heine ve Émile Borel',
      text: 'Heine, kapalı aralıkta sürekli fonksiyonun düzgün sürekli olduğunu ispatlarken örtü fikrini kullandı. Borel, 1895 dolayında sayılabilir örtüler için bugünkü teoremi açıkça yazdı.\n\nTeorem ikisinin adını taşır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Mühendislik tasarımında parametreler kapalı ve sınırlı aralıklarda seçilir. Böylece en düşük maliyetli tasarımın **var olduğu** bilinir.\n- Oyun kuramında Nash dengesinin varlık ispatı, strateji kümelerinin kompaktlığına dayanır.\n- Sayısal yöntemlerde kompaktlık, ardışık yaklaşımların yakınsayan bir alt dizisini garanti eder.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Kompakt: her açık örtünün sonlu alt örtüsü var.\n- $\\mathbb{R}^n$\'de kompakt $\\iff$ kapalı ve sınırlı.\n- Kompakt üzerinde sürekli fonksiyon uç değerlerini alır.\n\nKarıştırma: sınırlı ile kompakt. $(0, 1)$ sınırlıdır ama kompakt değildir.',
    },
  ],
  gens: [
    // smallest n in a nested cover
    (r, lv) => {
      let text: string;
      let ok: (n: number) => boolean;
      let sol: string[];
      if (lv === 1) {
        const p = r.pick([2, 3, 4, 6, 7, 8, 9, 11, 12, 15, 16, 22]);
        text = `$U_n = (\\tfrac{1}{n}, 1)$ ailesi $(0, 1)$\'i örter ve iç içedir. $x = ${tex(p / 100)}$ noktasını içeren en küçük $n$ kaçtır?`;
        ok = (n) => n * p > 100;
        sol = [`$\\tfrac{1}{n} < ${tex(p / 100)}$ olmalı, yani $n > \\tfrac{100}{${p}} \\approx ${tex(Math.round((100 / p) * 100) / 100)}$.`];
      } else if (lv === 2) {
        const p = r.pick([3, 4, 6, 7, 8, 9, 12]);
        const q = r.pick([2, 3, 5, 11, 15, 16]);
        text = `$U_n = (\\tfrac{1}{n}, 2 - \\tfrac{1}{n})$ ailesi $(0, 2)$\'yi örter ve iç içedir. $x = ${tex(p / 100)}$ ve $y = ${tex(2 - q / 100)}$ noktalarının ikisini de içeren en küçük $n$ kaçtır?`;
        ok = (n) => n * p > 100 && n * q > 100;
        sol = [`$x$ için $\\tfrac{1}{n} < ${tex(p / 100)}$: $n > ${tex(Math.round((100 / p) * 100) / 100)}$`, `$y$ için $\\tfrac{1}{n} < ${tex(q / 100)}$: $n > ${tex(Math.round((100 / q) * 100) / 100)}$`];
      } else {
        const p = r.pick([3, 5, 7, 11, 13, 17]);
        const q = r.pick([4, 6, 7, 9, 12]);
        text = `$U_n = (\\tfrac{1}{n^2}, 1 - \\tfrac{1}{n})$ ailesi $(0, 1)$\'i örter ve iç içedir. $x = ${tex(p / 1000)}$ ve $y = ${tex(1 - q / 100)}$ noktalarının ikisini de içeren en küçük $n$ kaçtır?`;
        ok = (n) => n * n * p > 1000 && n * q > 100;
        sol = [`$x$ için $\\tfrac{1}{n^2} < ${tex(p / 1000)}$: $n^2 > ${tex(Math.round((1000 / p) * 100) / 100)}$`, `$y$ için $\\tfrac{1}{n} < ${tex(q / 100)}$: $n > ${tex(Math.round((100 / q) * 100) / 100)}$`];
      }
      let n = 1;
      while (!ok(n)) n++;
      return numQ({
        text,
        ans: n,
        wrong: [n - 1, n + 1, 2 * n, Math.max(1, n - 2)],
        sol: [...sol, 'Aile iç içe olduğu için iki koşulu da sağlayan ilk $n$ yeter.', `En küçük tam sayı: $n = ${n}$`],
      });
    },
    // which set is compact
    (r, lv) => {
      const a = r.int(-5, 2);
      const b = a + r.int(1, 4);
      const c = b + r.int(1, 3);
      const COMP = [`[${a}, ${b}]`, `[${a}, ${b}] \\cup \\{${c}\\}`, `\\{${a}, ${b}, ${c}\\}`, `[${a}, ${b}] \\cup [${c}, ${c + 2}]`, ...(lv >= 2 ? ['\\{0\\} \\cup \\{\\tfrac{1}{n} : n \\geq 1\\}'] : [])];
      const NON = [`(${a}, ${b})`, `[${a}, ${b})`, `[${a}, \\infty)`, '\\mathbb{Z}', ...(lv >= 2 ? ['\\{\\tfrac{1}{n} : n \\geq 1\\}', `(${a}, ${b}] \\cup \\{${c}\\}`] : []), ...(lv === 3 ? ['\\mathbb{Q} \\cap [0, 1]', '\\mathbb{N}', `[${a}, ${b}] \\cup (${c}, ${c + 1}]`] : [])];
      const right = `$${r.pick(COMP)}$`;
      return mcq({
        text: 'Hangisi $\\mathbb{R}$\'de kompakttır?',
        right,
        wrong: four(right, r.shuffle(NON).map((x) => `$${x}$`)),
        sol: ['Heine–Borel: $\\mathbb{R}$\'de kompakt $\\iff$ kapalı ve sınırlı.', `${right} sınırlıdır ve bütün sınır (limit) noktalarını içerir.`, 'Diğerlerinin her biri ya sınırsızdır ya da kümede olmayan bir limit noktası vardır.'],
      });
    },
    // the maximum on a closed interval
    (r, lv) => {
      let coefs: number[];
      let p: number;
      let q: number;
      let crit: number[];
      if (lv === 1) {
        const h = r.int(-2, 3);
        const k = r.int(-3, 9);
        p = h - r.int(1, 3);
        q = h + r.int(1, 3);
        coefs = [-1, 2 * h, k - h * h];
        crit = [h];
      } else if (lv === 2) {
        const h = r.int(-2, 2);
        const k = r.int(-5, 5);
        p = h - r.int(1, 4);
        q = h + r.int(1, 4);
        coefs = [1, -2 * h, h * h + k];
        crit = [h];
      } else {
        const s = r.int(1, 2);
        p = -r.int(s + 1, 3 * s);
        q = r.int(1, 3 * s);
        coefs = [1, 0, -3 * s * s, 0];
        crit = [-s, s];
      }
      const f = (x: number) => coefs.reduce((acc, c) => acc * x + c, 0);
      const cand = [p, q, ...crit.filter((x) => x > p && x < q)];
      const vals = cand.map(f);
      const ans = Math.max(...vals);
      const mn = Math.min(...vals);
      return numQ({
        text: `$f(x) = ${poly(coefs)}$ fonksiyonunun $[${p}, ${q}]$ aralığındaki en büyük değeri kaçtır?`,
        ans,
        wrong: [mn, f(p), f(q), ...crit.map(f), ans + 1],
        sol: [
          '$[' + p + ', ' + q + ']$ kompakt, $f$ sürekli: en büyük değer vardır.',
          `Adaylar: uç noktalar ve $f'(x) = 0$ olan iç noktalar: $${cand.join(', ')}$`,
          `Değerler: $${cand.map((x) => `f(${x}) = ${f(x)}`).join(', \\; ')}$`,
          `En büyüğü: $${ans}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Bağlantılılık
/** a root of f in [a, b] when f changes sign there (bisection) */
function rootIn(f: (x: number) => number, a: number, b: number): number {
  let lo = a;
  let hi = b;
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2;
    if (f(lo) * f(m) <= 0) hi = m;
    else lo = m;
  }
  return (lo + hi) / 2;
}

const baglantililik: Lesson = {
  id: 'uni-baglantililik',
  goal: 'Bağlantılı kümeyi tanımlayabilir, $\\mathbb{R}$\'nin bağlantılı kümelerinin aralıklar olduğunu kullanabilir ve ara değer teoremini bağlantılılıktan çıkarabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$[0, 1] \\cup [2, 3]$ kümesi iki parçadan oluşur. $[0, 3]$ ise tek parçadır. Gözle fark açık.\n\nAma "tek parça" sözünü kesin bir tanıma çevirmek gerekir. Yoksa $\\mathbb{Q}$ gibi delikli kümeler hakkında karar veremezsin.',
      viz: { t: 'numline', min: -1, max: 4, ranges: [{ from: 0, to: 1, tone: 'info' }, { from: 2, to: 3, tone: 'acc' }] },
    },
    {
      k: 'explain',
      text: '$X$, boş olmayan, ayrık iki açık kümenin birleşimi olarak yazılabiliyorsa ($X = U \\cup V$, $U \\cap V = \\varnothing$) **bağlantısız**dır. Yazılamıyorsa **bağlantılı**dır.\n\nAçıklık $X$ içinde ölçülür: $[0, 1]$, $[0, 1] \\cup [2, 3]$ içinde açıktır.',
      rule: '$X$ bağlantılıdır: $X$, boş olmayan ayrık iki açık kümenin birleşimi olarak yazılamaz.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [1, 0], C: [2, 0], D: [3, 0], L: [0.5, 0.45], R: [1.5, 0.45] },
        hide: ['A', 'B', 'C', 'D', 'L', 'R'],
        segs: [
          { s: 'AB', tone: 'info' },
          { s: 'CD', tone: 'acc' },
          { s: 'LR', tone: 'dim', dash: true },
        ],
        texts: [
          { at: [0, -0.22], s: '0', tone: 'dim' },
          { at: [1, -0.22], s: '1', tone: 'dim' },
          { at: [2, -0.22], s: '2', tone: 'dim' },
          { at: [3, -0.22], s: '3', tone: 'dim' },
          { at: [0.5, 0.17], s: 'U', tone: 'info' },
          { at: [2.5, 0.17], s: 'V', tone: 'acc' },
          { at: [1, 0.68], s: '(0,5; 1,5)', tone: 'dim' },
        ],
        note: '1\'in bu komşuluğu X\'ten yalnız U\'ya değer.',
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi bağlantısızdır?',
      options: ['$[0, 2]$', '$(0, \\infty)$', '$[0, 1] \\cup [1, 2]$', '$\\mathbb{R}$', '$(0, 1) \\cup (1, 2)$'],
      answer: 4,
      why: '$(0, 1)$ ve $(1, 2)$ ayrık, açık ve boş değil. $1$ noktası eksik olduğu için iki parça birleşmez. $[0, 1] \\cup [1, 2] = [0, 2]$ tek parçadır.',
    },
    {
      k: 'explain',
      text: '**Teorem**: $\\mathbb{R}$\'nin boş olmayan bir alt kümesi ancak ve ancak bir **aralık** ise bağlantılıdır. Aralık: $a < c < b$ ve $a, b$ kümede ise $c$ de kümede.\n\nBağlantısız bir küme en büyük bağlantılı parçalarına ayrılır. Bunlara **bileşen** denir.\n\nTahtada $(0, 1) \\cup (2, 3)$ aralık değil: $a, b$ içeride, $c$ dışarıda.',
      rule: '$\\mathbb{R}$\'de bağlantılı kümeler tam olarak aralıklardır.',
      viz: {
        t: 'numline',
        min: -0.5,
        max: 3.5,
        step: 0.5,
        labelEvery: 2,
        ranges: [
          { from: 0, to: 1, openFrom: true, openTo: true, tone: 'info' },
          { from: 2, to: 3, openFrom: true, openTo: true, tone: 'info' },
        ],
        marks: [
          { x: 0.5, label: 'a', tone: 'ok' },
          { x: 2.5, label: 'b', tone: 'ok' },
          { x: 1.5, label: 'c', tone: 'err' },
        ],
      },
    },
    {
      k: 'example',
      text: '$[0, 1]$\'in bağlantılı olduğunu ispatla.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], s: [0.6, 0], B: [1, 0], L: [0.45, 0.25], R: [0.75, 0.25] },
        hide: ['A', 'B', 'L', 'R'],
        segs: [
          { s: 'As', tone: 'acc' },
          { s: 'sB', tone: 'dim' },
          { s: 'LR', tone: 'info', dash: true },
        ],
        texts: [
          { at: [0, -0.12], s: '0', tone: 'dim' },
          { at: [1, -0.12], s: '1', tone: 'dim' },
          { at: [0.25, 0.1], s: '[0, s) ⊆ U', tone: 'acc' },
          { at: [0.6, 0.38], s: 's\'nin komşuluğu', tone: 'info' },
        ],
      },
      lines: [
        'Varsay: $[0, 1] = U \\cup V$, ayrık, açık, boş değil. $0 \\in U$ olsun.',
        '$s = \\sup\\{t : [0, t] \\subseteq U\\}$ al ("sup": en küçük üst sınır).',
        '$s \\in V$ ise $V$ açık: $s$\'nin solunda $V$\'den noktalar var. Ama $[0, s)\\subseteq U$. Çelişki.',
        'Demek ki $s \\in U$. $U$ açık: $s < 1$ ise $[0, s + \\varepsilon] \\subseteq U$, $\\sup$ ile çelişki.',
        'O hâlde $s = 1$ ve $[0, 1] \\subseteq U$. $V$ boş olur. Çelişki.',
      ],
    },
    {
      k: 'explain',
      text: 'Sürekli fonksiyon bağlantılı kümeyi bağlantılı kümeye götürür. $f(X) = U \\cup V$ bölünseydi, $f^{-1}(U)$ ve $f^{-1}(V)$ da $X$\'i bölerdi.\n\n**Ara değer teoremi**: $f$, $[a, b]$\'de sürekli ve $c$, $f(a)$ ile $f(b)$ arasındaysa $f(x) = c$ olan bir $x$ vardır. Çünkü $f([a, b])$ bir aralıktır. Tahtada $f([-2, 2]) = [-1, 3]$.',
      rule: 'Ara değer teoremi: $f$ sürekli, $c$ değeri $f(a)$ ile $f(b)$ arasında ise bir $x \\in [a, b]$ için $f(x) = c$.',
      viz: {
        t: 'plot',
        x: [-2.5, 2.5],
        y: [-2, 4],
        fns: [{ f: (x) => x * x * x - 3 * x + 1, from: -2, to: 2, tone: 'fg', label: 'y = x³ − 3x + 1' }],
        hlines: [-1, 3],
        segs: [
          { a: [-2, 0], b: [2, 0], tone: 'acc' },
          { a: [0, -1], b: [0, 3], tone: 'info' },
        ],
        pts: [
          { x: -2, y: 0, tone: 'acc' },
          { x: 2, y: 0, tone: 'acc' },
          { x: 0, y: -1, tone: 'info' },
          { x: 0, y: 3, tone: 'info' },
        ],
      },
    },
    {
      k: 'explain',
      text: 'Sürgüyle $c$ değerini $f(-2) = -1$ ile $f(2) = 3$ arasında değiştir. $y = c$ doğrusu $f(x) = x^3 - 3x + 1$ grafiğini her seferinde en az bir kez keser.',
      viz: {
        t: 'dyn',
        param: { label: 'c', min: -1, max: 3, step: 0.25, value: 0.5 },
        view: (c) => {
          const f = (x: number) => x * x * x - 3 * x + 1;
          const x0 = rootIn((x) => f(x) - c, -2, 2);
          return { t: 'plot', x: [-2.5, 2.5], y: [-2, 4], fns: [{ f, label: 'y = x³ − 3x + 1', tone: 'fg', from: -2, to: 2 }], hlines: [c], pts: [{ x: x0, y: c, tone: 'acc', label: 'x' }] };
        },
        caption: (c) => `$c = ${tex(c)}$: bir çözüm $x \\approx ${tex(Math.round(rootIn((x) => x * x * x - 3 * x + 1 - c, -2, 2) * 100) / 100)}$.`,
        play: true,
      },
    },
    {
      k: 'input',
      text: '$A = [0, 1] \\cup (1, 2) \\cup (3, 4) \\cup \\{5\\} \\cup [5, 6]$ kümesinin kaç bileşeni vardır?',
      answer: 3,
      hints: ['$[0, 1]$ ile $(1, 2)$ birleşir mi? $1$ noktası kümede mi?', '$\\{5\\}$ zaten $[5, 6]$ içinde.'],
      solution: '$[0, 1] \\cup (1, 2) = [0, 2)$ tek parça. $(3, 4)$ ayrı. $\\{5\\} \\cup [5, 6] = [5, 6]$. Bileşenler: $[0, 2)$, $(3, 4)$, $[5, 6]$: $3$ tane.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Teoremin iki koşulu var: süreklilik ve tanım kümesinin bir aralık olması.\n\n$f(x) = \\tfrac{1}{x}$ için $f(-1) = -1$ ve $f(1) = 1$, ama $f(x) = 0$ olan $x$ yok: $f$, $0$\'da tanımsız. Ayrıca teorem çözümün yerini söylemez; yalnız var olduğunu söyler.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-3, 3],
        fns: [{ f: (x) => 1 / x, tone: 'acc', label: 'y = 1/x' }],
        pts: [
          { x: -1, y: -1, tone: 'ok', label: '(−1, −1)' },
          { x: 1, y: 1, tone: 'ok', label: '(1, 1)' },
        ],
      },
    },
    {
      k: 'quiz',
      text: '$f: [0, 1] \\to [0, 1]$ sürekli olsun. $f(x) = x$ olan bir $x$ bulunduğunu ara değer teoremini hangi fonksiyona uygulayarak gösterirsin?',
      options: ['$f(x) + x$', '$g(x) = f(x) - x$', '$x \\cdot f(x)$', '$f(x) - 1$', '$f\'(x)$'],
      answer: 1,
      why: '$g(0) = f(0) \\ge 0$ ve $g(1) = f(1) - 1 \\le 0$. $g$ sürekli: bir $x$ için $g(x) = 0$, yani $f(x) = x$. $f\'$ kullanılamaz: $f$\'nin türevli olduğu verilmedi.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1817',
      who: 'Bernard Bolzano',
      text: 'Ara değer teoremi uzun süre "grafiğe bakınca belli" sayıldı. Bolzano, Prag\'da yayımladığı bir çalışmada onu geometrik sezgiye başvurmadan, yalnız sayıların özellikleriyle ispatlamaya girişti.\n\nBağlantılılık kavramı ise topolojiyle birlikte 20. yüzyılın başında olgunlaştı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Kök bulmada ikiye bölme yöntemi: işaret değişen aralığı yarılayarak kökü sıkıştırır. Dayanağı ara değer teoremidir.\n- Dört ayağı eşit sallanan bir masa, yerinde döndürülerek dengelenebilir. İspatı ara değer teoremidir.\n- Ekvatorda her an, sıcaklıkları eşit iki karşıt nokta vardır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Bağlantılı: ayrık iki boş olmayan açık kümeye bölünemez.\n- $\\mathbb{R}$\'de bağlantılı = aralık.\n- Sürekli görüntü bağlantılılığı korur; ara değer teoremi buradan çıkar.\n\nKarıştırma: $f(a) \\cdot f(b) < 0$ kökü **garanti** eder; $f(a) \\cdot f(b) > 0$ ise kök **olmadığını** göstermez.',
      viz: {
        t: 'plot',
        x: [-2.5, 2.5],
        y: [-1.5, 4],
        fns: [{ f: (x) => x * x - 1, from: -2, to: 2, tone: 'acc' }],
        pts: [
          { x: -2, y: 3, tone: 'ok', label: 'f(−2) = 3' },
          { x: 2, y: 3, tone: 'ok', label: 'f(2) = 3' },
          { x: -1, y: 0, tone: 'warn' },
          { x: 1, y: 0, tone: 'warn' },
        ],
        texts: [{ at: [0, 3.5], s: 'y = x² − 1', tone: 'acc' }],
      },
    },
  ],
  gens: [
    // number of components
    (r, lv) => {
      const a = r.int(-3, 1);
      const b = a + r.int(1, 3);
      const c = b + r.int(1, 2);
      const d = c + r.int(1, 2);
      const e = d + r.int(1, 2);
      let ps: Piece[];
      if (lv === 1) ps = [iv(a, b, r.bool(), r.bool()), iv(c, d, r.bool(), r.bool()), pt(e + 1)];
      else if (lv === 2) ps = [iv(a, b, r.bool(), r.bool()), iv(b, c, r.bool(), r.bool()), iv(d, e, r.bool(), r.bool())];
      else ps = [iv(a, b, r.bool(), r.bool()), iv(b, c, r.bool(), r.bool()), pt(d), iv(d, e, r.bool(), r.bool()), pt(e + 2)];
      const ans = components(ps);
      return numQ({
        text: `$A = ${unionTex(ps)}$ kümesinin kaç bağlantılı bileşeni vardır?`,
        ans,
        wrong: [ps.length, ps.length - 1, ans + 1, ans - 1],
        sol: [
          'Bileşen: en büyük bağlantılı parça. $\\mathbb{R}$\'de her bileşen bir aralıktır.',
          'Uç uca gelen iki parça, ortak uç noktası kümedeyse birleşir; değilse ayrı kalır.',
          'Tek nokta, kendisini içeren kapalı uçlu bir aralığa yapışırsa ona katılır.',
          `Sonuç: $${ans}$ bileşen.`,
        ],
      });
    },
    // which interval surely contains a root
    (r, lv) => {
      for (let tries = 0; tries < 200; tries++) {
        let coefs: number[];
        if (lv === 1) coefs = [1, 0, -r.pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13])];
        else if (lv === 2) coefs = [1, 0, r.int(-6, 2), r.int(-6, 6)];
        else coefs = [r.pick([1, -1]), r.int(-3, 3), r.int(-6, 4), r.int(-7, 7)];
        const f = (x: number) => coefs.reduce((s, c) => s * x + c, 0);
        const ints: [number, number][] = [];
        for (let k = -4; k < 4; k++) ints.push([k, k + 1]);
        if (ints.some(([u]) => f(u) === 0) || f(4) === 0) continue;
        const yes = ints.filter(([u, v]) => f(u) * f(v) < 0);
        const no = ints.filter(([u, v]) => f(u) * f(v) > 0);
        if (!yes.length || no.length < 4) continue;
        const [u, v] = r.pick(yes);
        const it = ([s, t]: [number, number]) => `$[${s}, ${t}]$`;
        return mcq({
          text: `$f(x) = ${poly(coefs)}$. Ara değer teoremi hangi aralıkta $f$\'nin bir kökü olduğunu **garanti eder**?`,
          right: it([u, v]),
          wrong: r.shuffle(no).slice(0, 4).map(it),
          sol: [`$f$ bir polinom, her yerde sürekli.`, `$f(${u}) = ${f(u)}$ ve $f(${v}) = ${f(v)}$: işaretler zıt.`, `$0$ bu iki değer arasında: $[${u}, ${v}]$ aralığında bir kök vardır.`, 'Diğer aralıklarda uçlardaki değerler aynı işaretli; teorem bir şey söylemez.'],
        });
      }
      throw new Error('no polynomial found');
    },
    // integer parameters that give a sign change
    (r, lv) => {
      const a = lv === 1 ? r.int(0, 2) : r.int(1, 4);
      const m = lv === 3 ? r.int(-2, 0) : 0;
      const n = m + r.int(1, 2);
      const pm = (x: number) => (x < 0 ? `- ${-x}` : `+ ${x}`);
      const A = m ** 3 + a * m;
      const B = n ** 3 + a * n;
      const ans = B - A + 1;
      const fx = a === 0 ? 'x^3 + k' : `x^3 + ${a === 1 ? '' : a}x + k`;
      return numQ({
        text: `$f(x) = ${fx}$ olsun. $f(${m}) \\cdot f(${n}) \\le 0$ koşulunu, yani $[${m}, ${n}]$ aralığında kökü ara değer teoremiyle garanti eden kaç tam sayı $k$ vardır?`,
        ans,
        wrong: [B - A, B - A - 1, B + A + 1, B + 1],
        sol: [`$f(${m}) = k ${pm(A)}$ ve $f(${n}) = k ${pm(B)}$`, `$(k ${pm(A)})(k ${pm(B)}) \\le 0$ ise $k$, $${-B}$ ile $${-A}$ arasındadır (uçlar dahil).`, `Tam sayılar: $${-A} - (${-B}) + 1 = ${ans}$ tane.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Temel grup
const temelGrup: Lesson = {
  id: 'uni-temel-grup',
  goal: 'İlmek ve homotopi kavramlarını kullanabilir, sarma sayısıyla çemberin temel grubunu hesaplayabilir ve küre, düzlem, simit gibi uzayların temel gruplarını ayırt edebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir topun üzerine lastik bant geçir. Bandı top üzerinde kaydırarak bir noktaya büzebilirsin.\n\nAynı bandı bir simidin deliğinden geçirirsen büzemezsin. Uzaydaki "delik", içinden geçen ilmeklerin büzülememesiyle anlaşılır.',
      viz: {
        t: 'geo',
        pts: { S: [-3.2, 0], K: [-3.4, 0.55], T: [1.6, 0], H: [1.6, 0.1], M: [3.25, 0] },
        hide: ['S', 'K', 'T', 'H', 'M'],
        circles: [{ c: 'S', r: 1.3, tone: 'fg' }],
        ellipses: [
          { c: 'S', rx: 1.3, ry: 0.32, tone: 'dim', dash: true },
          { c: 'K', rx: 0.38, ry: 0.18, tone: 'acc' },
          { c: 'T', rx: 2.4, ry: 1.3, tone: 'fg' },
          { c: 'H', rx: 0.9, ry: 0.3, tone: 'fg' },
          { c: 'M', rx: 0.28, ry: 0.72, tone: 'acc' },
        ],
        texts: [
          { at: [-3.2, -1.65], s: 'top: büzülür', tone: 'acc' },
          { at: [1.6, -1.65], s: 'simit: büzülmez', tone: 'acc' },
        ],
        note: 'Şekil ölçekli değildir.',
      },
    },
    {
      k: 'explain',
      text: '$X$\'te bir **yol**, sürekli bir $\\gamma: [0, 1] \\to X$ fonksiyonudur. $\\gamma(0) = \\gamma(1) = x_0$ ise $\\gamma$\'ya $x_0$ tabanlı **ilmek** denir.\n\nÖrnek: $\\gamma(t) = (\\cos 2\\pi k t, \\sin 2\\pi k t)$ birim çemberde $k$ kez saat yönünün tersine dolanır.',
      viz: {
        t: 'plot',
        x: [-1.5, 1.5],
        y: [-1.3, 1.3],
        equal: true,
        curves: [
          { p: (u) => [Math.cos(u), Math.sin(u)], t: [0, 1.85 * Math.PI], tone: 'acc', arrow: true },
          { p: (u) => [Math.cos(u), Math.sin(u)], t: [1.85 * Math.PI, 2 * Math.PI], tone: 'acc' },
        ],
        pts: [{ x: 1, y: 0, tone: 'ok', label: 'x₀' }],
      },
    },
    {
      k: 'quiz',
      text: '$\\gamma(t) = (\\cos 6\\pi t, \\sin 6\\pi t)$, $t \\in [0, 1]$ ilmeği birim çemberde kaç kez dolanır?',
      options: ['$6$', '$1$', '$3$', '$2$', '$6\\pi$'],
      answer: 2,
      why: '$6\\pi t = 2\\pi \\cdot 3t$: $t$, $0$\'dan $1$\'e giderken açı $3$ tam tur ($6\\pi$ radyan) döner. $6$, açıyı tur sanmaktır.',
    },
    {
      k: 'explain',
      text: 'İki ilmek, uçlar $x_0$\'da sabit kalarak biri ötekine sürekli deforme edilebiliyorsa **homotopik**tir. Deformasyon: $H(\\cdot, 0) = \\gamma_0$, $H(\\cdot, 1) = \\gamma_1$ olan sürekli bir $H(s, t)$.\n\nSabit ilmeğe homotopik ilmek **büzülebilir**dir.',
      rule: 'Homotopi: $\\gamma_0$\'ı $\\gamma_1$\'e taban noktası sabit kalarak sürekli deforme eden $H(s, t)$.',
      viz: {
        t: 'dyn',
        param: { label: '$t$', min: 0, max: 1, step: 0.05, value: 0 },
        view: (t) => {
          const g0 = (u: number): [number, number] => [1 - Math.cos(u), Math.sin(u)];
          const g1 = (u: number): [number, number] => [-0.7 * (1 - Math.cos(u)), 1.2 * Math.sin(u) + 0.3 * Math.sin(2 * u)];
          return {
            t: 'plot',
            x: [-1.8, 2.3],
            y: [-1.6, 1.6],
            equal: true,
            curves: [
              { p: g0, t: [0, 2 * Math.PI], tone: 'dim', dash: true },
              { p: g1, t: [0, 2 * Math.PI], tone: 'info', dash: true },
              { p: (u) => [(1 - t) * g0(u)[0] + t * g1(u)[0], (1 - t) * g0(u)[1] + t * g1(u)[1]], t: [0, 1.9 * Math.PI], tone: 'acc', arrow: true },
              { p: (u) => [(1 - t) * g0(u)[0] + t * g1(u)[0], (1 - t) * g0(u)[1] + t * g1(u)[1]], t: [1.9 * Math.PI, 2 * Math.PI], tone: 'acc' },
            ],
            pts: [{ x: 0, y: 0, tone: 'ok', label: 'x₀' }],
            texts: [
              { at: [1.9, 1.05], s: 'γ₀', tone: 'dim' },
              { at: [-1.35, 1.2], s: 'γ₁', tone: 'info' },
            ],
          };
        },
        caption: (t) => `$t = ${tex(t)}$: $H(\\cdot, t)$ ilmeği. Taban noktası $x_0$ hiç kımıldamaz.`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Düzlemden orijini çıkar. Sürgüyle ilmeğin merkezini kaydır. Delik ilmeğin içindeyken ilmek, deliği geçmeden noktaya büzülemez.',
      viz: {
        t: 'dyn',
        param: { label: 'merkez', min: 0, max: 3, step: 0.25, value: 0.5 },
        view: (c) => ({ t: 'geo', pts: { O: [0, 0], C: [c, 0], L: [-2, -2], R: [4.5, 2] }, circles: [{ c: 'C', r: 1.4, tone: 'acc' }, { c: 'O', r: 0.08, fill: 'err', tone: 'err' }], hide: ['C', 'L', 'R'] }),
        caption: (c) => (c < 1.4 ? `Delik ilmeğin içinde: ilmek bir kez dolanır, büzülemez.` : `Delik dışarıda: ilmek merkezine doğru büzülebilir.`),
      },
    },
    {
      k: 'explain',
      text: 'Taban noktası $x_0$ olan ilmeklerin homotopi sınıfları, art arda gezme işlemiyle bir grup oluşturur: **temel grup** $\\pi_1(X, x_0)$.\n\n$\\gamma \\cdot \\delta$: önce $\\gamma$, sonra $\\delta$. Birim: sabit ilmek. Ters: aynı ilmeği geri gezmek.',
      rule: '$\\pi_1(X, x_0)$: $x_0$ tabanlı ilmeklerin homotopi sınıfları; işlem art arda gezme.',
      viz: {
        t: 'plot',
        x: [-2.4, 2.4],
        y: [-1.4, 1.4],
        equal: true,
        curves: [
          { p: (u) => [-1 + Math.cos(u), Math.sin(u)], t: [0, 1.6 * Math.PI], tone: 'acc', arrow: true },
          { p: (u) => [-1 + Math.cos(u), Math.sin(u)], t: [1.6 * Math.PI, 2 * Math.PI], tone: 'acc' },
          { p: (u) => [1 - Math.cos(u), Math.sin(u)], t: [0, 1.6 * Math.PI], tone: 'info', arrow: true },
          { p: (u) => [1 - Math.cos(u), Math.sin(u)], t: [1.6 * Math.PI, 2 * Math.PI], tone: 'info' },
        ],
        pts: [{ x: 0, y: 0, tone: 'ok', label: 'x₀' }],
        texts: [
          { at: [-1, 1.22], s: '1. γ', tone: 'acc' },
          { at: [1, 1.22], s: '2. δ', tone: 'info' },
        ],
      },
    },
    {
      k: 'example',
      text: 'Çemberin temel grubu: $\\pi_1(S^1) \\cong \\mathbb{Z}$.',
      viz: {
        t: 'dyn',
        param: { label: '$t$', min: 0, max: 1, step: 0.02, value: 1 },
        view: (t) => {
          const r = (u: number) => 0.8 + (0.35 * u) / (4 * Math.PI);
          const end = Math.max(4 * Math.PI * t, 0.01);
          return {
            t: 'plot',
            x: [-1.4, 1.4],
            y: [-1.3, 1.3],
            equal: true,
            curves: [
              { p: (u) => [Math.cos(u), Math.sin(u)], t: [0, 2 * Math.PI], tone: 'dim', dash: true },
              { p: (u) => [r(u) * Math.cos(u), r(u) * Math.sin(u)], t: [0, end], tone: 'acc', arrow: true },
            ],
            pts: [{ x: r(end) * Math.cos(end), y: r(end) * Math.sin(end), tone: 'acc' }],
          };
        },
        caption: (t) => `$\\theta = ${tex(Math.round(720 * t))}°$: $${tex(Math.round(200 * t) / 100)}$ tur.`,
        play: true,
      },
      lines: [
        'Açıyı sürekli izle ("kaldırma"): $\\theta(0) = 0$ ise $\\theta(1) = 2\\pi n$. $n$\'ye **sarma sayısı** denir.',
        'Homotopi açıyı sürekli değiştirir; tam sayı $n$ sıçrayamaz, korunur.',
        'Aynı sarma sayılı iki ilmek homotopiktir: açılarını doğrusal olarak birbirine kaydır.',
        'Art arda gezme sarma sayılarını toplar: $n + m$.',
        'Sonuç: ilmek sınıfı $\\mapsto$ sarma sayısı bir izomorfizmadır. $\\pi_1(S^1) \\cong \\mathbb{Z}$.',
      ],
    },
    {
      k: 'explain',
      text: 'Kürede ($S^2$) her ilmek büzülür: ilmeğin geçmediği bir nokta seçilir; küre eksi bir nokta düzleme benzer ve düzlemde her ilmek büzülür. $\\pi_1(S^2) = 0$ (tek elemanlı grup).\n\nSimitte iki bağımsız dolanma var: delik çevresinde ve gövde çevresinde. $\\pi_1 \\cong \\mathbb{Z} \\times \\mathbb{Z}$.',
      rule: '$\\pi_1(S^1) \\cong \\mathbb{Z}$, $\\pi_1(S^2) = 0$, $\\pi_1(\\text{simit}) \\cong \\mathbb{Z} \\times \\mathbb{Z}$.',
      viz: {
        t: 'geo',
        pts: { T: [0, 0], H: [0, 0.1], M: [1.8, 0] },
        hide: ['T', 'H', 'M'],
        ellipses: [
          { c: 'T', rx: 2.6, ry: 1.4, tone: 'fg' },
          { c: 'H', rx: 1, ry: 0.32, tone: 'fg' },
          { c: 'T', rx: 1.8, ry: 0.85, tone: 'acc', dash: true },
          { c: 'M', rx: 0.25, ry: 0.62, tone: 'info' },
        ],
        texts: [
          { at: [0, -1.05], s: 'delik çevresinde', tone: 'acc' },
          { at: [2.05, 0.85], s: 'gövde', tone: 'info' },
        ],
        note: 'Şekil ölçekli değildir.',
      },
    },
    {
      k: 'input',
      text: 'Çemberde sarma sayısı $3$ olan ilmeği, sarma sayısı $-5$ olan ilmek izliyor. Birleşik ilmeğin sarma sayısı kaçtır?',
      answer: -2,
      hints: ['Art arda gezmek sarma sayılarını ne yapar?', 'Negatif sarma sayısı saat yönünde dolanmaktır.'],
      solution: '$3 + (-5) = -2$. Birleşik ilmek saat yönünde $2$ kez dolanan ilmeğe homotopiktir.',
    },
    {
      k: 'quiz',
      text: 'Hangisinin temel grubu aşikâr (tek elemanlı) **değildir**?',
      options: ['Düzlem $\\mathbb{R}^2$', 'Küre $S^2$', 'Kapalı disk', 'Orijini çıkarılmış düzlem', '$\\mathbb{R}^3$ eksi bir nokta'],
      answer: 3,
      why: 'Orijini çıkarılmış düzlemde orijin çevresinde dolanan ilmek büzülemez: $\\pi_1 \\cong \\mathbb{Z}$. $\\mathbb{R}^3$ eksi bir noktada ilmek noktanın "üstünden" kaydırılır; delik bir boyut yukarıda olduğu için ilmeği tutmaz.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1895',
      who: 'Henri Poincaré',
      text: 'Poincaré "Analysis Situs" adlı çalışmasında uzayları ilmeklerle ayırt etmek için temel grubu tanımladı.\n\n1904\'te sorduğu bir soru (Poincaré sanısı) bir asır açık kaldı. Perelman 2002 – 2003\'te çözdü.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Robotikte dönen bir ekleme bağlı kablo, sarma sayısı kadar sarılır. Planlayıcı bunu izler.\n- Karmaşık analizde bir eğri boyunca integral, eğrinin kutup çevresindeki sarma sayısıyla hesaplanır.\n- Fizikte süperiletken halkadaki manyetik akı kuantumludur: bir sarma sayısıyla sayılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İlmek: başlangıç ve bitişi aynı yol. Homotopi: sürekli deformasyon.\n- $\\pi_1$: ilmek sınıfları, art arda gezme işlemiyle.\n- Çember $\\mathbb{Z}$, küre $0$, simit $\\mathbb{Z} \\times \\mathbb{Z}$.\n\nKarıştırma: kürenin içi boştur ama küre yüzeyinde ilmeği tutan delik yoktur.',
      viz: {
        t: 'table',
        head: ['Uzay', '$\\pi_1$'],
        rows: [
          ['Düzlem, disk, küre', '$0$'],
          ['Çember, delikli düzlem', '$\\mathbb{Z}$'],
          ['Simit', '$\\mathbb{Z} \\times \\mathbb{Z}$'],
        ],
      },
    },
  ],
  gens: [
    // winding numbers
    (r, lv) => {
      const a = r.nz(-5, 5);
      const b = r.nz(-5, 5);
      if (lv === 1)
        return numQ({
          text: `Çemberde sarma sayısı $${a}$ olan ilmeği, sarma sayısı $${b}$ olan ilmek izliyor. Birleşik ilmeğin sarma sayısı kaçtır?`,
          ans: a + b,
          wrong: [a * b, a - b, b - a, Math.abs(a) + Math.abs(b)],
          sol: ['Art arda gezme sarma sayılarını toplar.', `$${a} + (${b}) = ${a + b}$`],
        });
      if (lv === 2) {
        const c = r.nz(-4, 4);
        return numQ({
          text: `Çemberde $\\gamma_n$, $n$ kez saat yönünün tersine dolanan ilmek olsun. $\\gamma_{${a}} \\cdot \\gamma_{${b}}^{-1} \\cdot \\gamma_{${c}}$ ilmeğinin sarma sayısı kaçtır?`,
          ans: a - b + c,
          wrong: [a + b + c, a * c - b, -a + b - c, a - b - c],
          sol: ['Ters ilmek aynı yolu geri gezer: sarma sayısı işaret değiştirir.', `$${a} - (${b}) + (${c}) = ${a - b + c}$`],
        });
      }
      const k = r.int(2, 4);
      return numQ({
        text: `$f: S^1 \\to S^1$, $f(z) = z^{${k}}$ (karmaşık sayılarla). $\\gamma$, sarma sayısı $${a}$ olan ilmeği sarma sayısı $${b}$ olan ilmeğin izlediği birleşik ilmek olsun. $f \\circ \\gamma$\'nın sarma sayısı kaçtır?`,
        ans: k * (a + b),
        wrong: [a + b, k + a + b, k * a + b, -k * (a + b), k * (a - b)],
        sol: ['$z^k$ açıyı $k$ ile çarpar: $e^{i\\theta} \\mapsto e^{ik\\theta}$.', `$\\gamma$\'nın sarma sayısı $${a} + (${b}) = ${a + b}$`, `$f \\circ \\gamma$: $${k} \\cdot (${a + b}) = ${k * (a + b)}$`],
      });
    },
    // which space has the given fundamental group
    (r, lv) => {
      const G: Record<string, string[][]> = {
        '0': [['Düzlem $\\mathbb{R}^2$', 'Küre $S^2$', 'Kapalı disk'], ['Kapalı disk', '$\\mathbb{R}^3$', 'Küre $S^2$'], ['$\\mathbb{R}^3$ eksi bir nokta', 'Küre $S^2$', '$\\mathbb{R}^3$']],
        Z: [['Çember $S^1$', 'Orijini çıkarılmış düzlem'], ['Silindir yüzeyi', 'Halka (iki çember arası bölge)'], ['Möbius şeridi', '$\\mathbb{R}^3$ eksi bir doğru']],
        ZZ: [['Simit yüzeyi'], ['Simit yüzeyi'], ['Simit yüzeyi', 'Çemberle çemberin çarpımı $S^1 \\times S^1$']],
        F2: [['Sekiz rakamı (bir noktada değen iki çember)'], ['İki noktası çıkarılmış düzlem'], ['İki noktası çıkarılmış düzlem', 'Sekiz rakamı (bir noktada değen iki çember)']],
      };
      const NAME: Record<string, string> = { '0': 'aşikâr (tek elemanlı)', Z: '$\\mathbb{Z}$', ZZ: '$\\mathbb{Z} \\times \\mathbb{Z}$', F2: 'iki üreteçli serbest grup' };
      const keys = lv === 1 ? ['0', 'Z'] : ['0', 'Z', 'ZZ', 'F2'];
      const key = r.pick(keys);
      const right = r.pick(G[key][lv - 1]);
      const others = Object.keys(G)
        .filter((k) => k !== key)
        .flatMap((k) => G[k].flat());
      const wrong = four(right, r.shuffle(others));
      const why: Record<string, string> = {
        '0': 'Her ilmek bir noktaya büzülür.',
        Z: 'Uzay bir çembere büzülür (sürekli olarak çembere çekilir); ilmek tek bir delik çevresinde dolanır.',
        ZZ: 'İki bağımsız ve değişmeli dolanma var: delik çevresinde ve gövde çevresinde.',
        F2: 'İki ayrı delik çevresinde dolanma var ve sırası önemli: $ab \\ne ba$.',
      };
      return mcq({
        text: `Hangi uzayın temel grubu ${NAME[key]} gruptur?`,
        right,
        wrong,
        sol: [`${right}: ${why[key]}`, 'Diğer seçeneklerin temel grupları farklıdır: düzlem, disk ve küre aşikâr; çember ve delikli düzlem $\\mathbb{Z}$; simit $\\mathbb{Z} \\times \\mathbb{Z}$.'],
      });
    },
    // loops on the torus
    (r, lv) => {
      const m = r.nz(-4, 4);
      const n = r.nz(-4, 4);
      const p = r.nz(-4, 4);
      const q = r.nz(-4, 4);
      const pr = (x: number, y: number) => `$(${x}, ${y})$`;
      let right: string;
      let cands: string[];
      let text: string;
      let sol: string[];
      if (lv === 3) {
        right = pr(2 * m - p, 2 * n - q);
        cands = [pr(2 * m + p, 2 * n + q), pr(m - p, n - q), pr(m * m - p, n * n - q), pr(2 * m - q, 2 * n - p), pr(p - 2 * m, q - 2 * n), pr(2 * n - q, 2 * m - p), pr(2 * m - p, 2 * n + q), pr(2 * m + p, 2 * n - q)];
        text = `Simitte $(a, b)$, delik çevresinde $a$, gövde çevresinde $b$ kez dolanan ilmeğin sınıfıdır. $\\alpha = ${pr(m, n).slice(1, -1)}$, $\\beta = ${pr(p, q).slice(1, -1)}$ ise $\\alpha \\cdot \\beta^{-1} \\cdot \\alpha$ hangi sınıftadır?`;
        sol = ['$\\pi_1 \\cong \\mathbb{Z} \\times \\mathbb{Z}$: işlem bileşen bileşen toplama.', `$\\beta^{-1} = (${-p}, ${-q})$`, `Toplam: $(2 \\cdot (${m}) - (${p}), 2 \\cdot (${n}) - (${q})) = (${2 * m - p}, ${2 * n - q})$`];
      } else {
        right = pr(m + p, n + q);
        cands = [pr(m + n, p + q), pr(m * p, n * q), pr(m - p, n - q), pr(m + q, n + p), pr(n + q, m + p), pr(m + p, n - q), pr(m - p, n + q), pr(m + p + 1, n + q)];
        text = `Simitte $(a, b)$, delik çevresinde $a$, gövde çevresinde $b$ kez dolanan ilmeğin sınıfıdır. ${pr(m, n)} ilmeğini ${pr(p, q)} ilmeği izliyor. Birleşik ilmek hangi sınıftadır?`;
        sol = ['$\\pi_1 \\cong \\mathbb{Z} \\times \\mathbb{Z}$: art arda gezme bileşen bileşen toplar.', `$(${m} + (${p}), ${n} + (${q})) = (${m + p}, ${n + q})$`];
      }
      return mcq({ text, right, wrong: four(right, cands), sol });
    },
  ],
};

// ---------------------------------------------------------------- Yüzeylerin sınıflandırılması
const holes = (g: number) => {
  const fns: { f: (x: number) => number; from: number; to: number; tone: 'acc' | 'fg' }[] = [
    { f: (x) => 2.5 * Math.sqrt(Math.max(0, 1 - (x * x) / 36)), from: -6, to: 6, tone: 'fg' },
    { f: (x) => -2.5 * Math.sqrt(Math.max(0, 1 - (x * x) / 36)), from: -6, to: 6, tone: 'fg' },
  ];
  for (let i = 0; i < g; i++) {
    const c = -4.5 + (9 * (i + 0.5)) / g;
    const w = Math.min(0.8, 3.6 / g);
    fns.push({ f: (x) => 0.5 * Math.sqrt(Math.max(0, w * w - (x - c) ** 2)), from: c - w, to: c + w, tone: 'acc' });
    fns.push({ f: (x) => -0.5 * Math.sqrt(Math.max(0, w * w - (x - c) ** 2)), from: c - w, to: c + w, tone: 'acc' });
  }
  return fns;
};

const SURF = ['Küre', 'Simit', 'İki delikli simit (cins 2)', 'Cins 3 yüzey', 'Cins 4 yüzey'];

const yuzeyler: Lesson = {
  id: 'uni-yuzeyler',
  goal: 'Homeomorfizmayı tanımlayabilir, Euler karakteristiğini hesaplayabilir ve kapalı yüzeyleri cins ile yönlendirilebilirliğe göre sınıflandırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Kilden bir kahve fincanını yırtmadan ve yapıştırmadan bir simide dönüştürebilirsin: kulp deliğe dönüşür. Ama bir topu simide dönüştüremezsin.\n\nTopoloji için fincan ile simit aynı şekildir. Hangi sayılar iki yüzeyi ayırt eder?',
      viz: {
        t: 'geo',
        pts: { A: [-4, -1], B: [-2, -1], C: [-2, 1], D: [-4, 1], H: [-2, 0], P: [-2, -0.75], Q: [-2, 0.75], R: [-2, -0.38], S: [-2, 0.38], T: [2, 0], O: [2, 0.05] },
        hide: ['A', 'B', 'C', 'D', 'H', 'P', 'Q', 'R', 'S', 'T', 'O'],
        polys: ['ABCD'],
        arcs: [
          { c: 'H', from: 'P', to: 'Q', tone: 'fg' },
          { c: 'H', from: 'R', to: 'S', tone: 'acc' },
        ],
        ellipses: [
          { c: 'T', rx: 1.8, ry: 1, tone: 'fg' },
          { c: 'O', rx: 0.7, ry: 0.25, tone: 'acc' },
        ],
        texts: [
          { at: [-2.7, -1.45], s: 'fincan' },
          { at: [2, -1.45], s: 'simit' },
        ],
        note: 'Turuncu: ikisindeki tek delik.',
      },
    },
    {
      k: 'explain',
      text: '$f: X \\to Y$ sürekli, bire bir, örten ve tersi de sürekliyse bir **homeomorfizma**dır. O zaman $X$ ile $Y$ **homeomorf**tur: topolojik olarak aynıdır. Tahtada kare çembere dönüşür.\n\n**Yüzey**: her noktasının çevresi düzlemdeki küçük bir diske homeomorf olan uzay.',
      rule: 'Homeomorfizma: sürekli, bire bir, örten ve tersi sürekli fonksiyon.',
      viz: {
        t: 'dyn',
        param: { label: '$s$', min: 0, max: 1, step: 0.05, value: 0 },
        view: (s) => {
          const m = (u: number): [number, number] => {
            const c = Math.cos(u);
            const n = Math.sin(u);
            const k = (1 - s) / Math.max(Math.abs(c), Math.abs(n)) + s;
            return [k * c, k * n];
          };
          const q = m(Math.PI / 4);
          return {
            t: 'plot',
            x: [-1.6, 1.6],
            y: [-1.3, 1.3],
            equal: true,
            curves: [
              { p: (u) => [Math.cos(u), Math.sin(u)], t: [0, 2 * Math.PI], tone: 'dim', dash: true },
              { p: m, t: [0, 2 * Math.PI], tone: 'acc' },
            ],
            pts: [{ x: q[0], y: q[1], tone: 'info', label: 'köşe' }],
          };
        },
        caption: (s) => (s < 1 ? `$s = ${tex(s)}$: şekil sürekli değişiyor; yırtma ve yapıştırma yok.` : `$s = 1$: kare çember oldu. Kare ile çember homeomorftur.`),
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Yüzeyi çokgenlere böl. $V$ köşe, $E$ kenar, $F$ yüz sayısı olsun. **Euler karakteristiği** $\\chi = V - E + F$ ("ki" diye okunur).\n\nŞaşırtıcı olan: bölmeyi nasıl yaparsan yap, $\\chi$ değişmez. Bir kenarı ikiye bölmek $V$\'yi ve $E$\'yi birer artırır.',
      rule: 'Euler karakteristiği: $\\chi = V - E + F$. Yüzeyin nasıl bölündüğüne bağlı değildir.',
      viz: { t: 'table', head: ['Çokyüzlü', '$V$', '$E$', '$F$', '$\\chi$'], rows: [['Dörtyüzlü', '4', '6', '4', '2'], ['Küp', '8', '12', '6', '2'], ['Sekizyüzlü', '6', '12', '8', '2']] },
    },
    {
      k: 'quiz',
      text: 'Bir futbol topu $12$ beşgen ve $20$ altıgenden oluşur; $90$ kenarı ve $60$ köşesi vardır. Euler karakteristiği kaçtır?',
      options: ['$0$', '$32$', '$2$', '$-2$', '$1$'],
      answer: 2,
      why: '$F = 12 + 20 = 32$. $\\chi = 60 - 90 + 32 = 2$. Top bir küredir; küre için $\\chi$ hep $2$ çıkar. $32$, yalnız yüzleri saymaktır.',
    },
    {
      k: 'explain',
      text: 'Yüzeydeki kulp (delik) sayısına **cins** denir: $g$. Her kulp $\\chi$\'yi $2$ azaltır.\n\nSürgüyle $g$\'yi değiştir.',
      rule: 'Yönlendirilebilir kapalı yüzeyde: $\\chi = 2 - 2g$.',
      viz: {
        t: 'dyn',
        param: { label: 'g', min: 0, max: 4, step: 1, value: 1 },
        view: (g) => ({ t: 'plot', x: [-7, 7], y: [-3.5, 3.5], fns: holes(g) }),
        caption: (g) => `Cins $g = ${g}$: $\\chi = 2 - 2 \\cdot ${g} = ${2 - 2 * g}$. ${SURF[g]}.`,
      },
    },
    {
      k: 'example',
      text: 'Simidin Euler karakteristiğini bir kareyle hesapla.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [2, 0], C: [2, 2], D: [0, 2] },
        hide: ['A', 'B', 'C', 'D'],
        polys: [{ p: 'ABCD', fill: 'dim', tone: 'dim' }],
        segs: [
          { s: 'AB', arrow: true, tick: 1, tone: 'acc', label: 'a' },
          { s: 'DC', arrow: true, tick: 1, tone: 'acc', label: 'a' },
          { s: 'AD', arrow: true, tick: 2, tone: 'info', label: 'b' },
          { s: 'BC', arrow: true, tick: 2, tone: 'info', label: 'b' },
        ],
        texts: [
          { at: [-0.2, -0.2], s: 'v', tone: 'ok' },
          { at: [2.2, -0.2], s: 'v', tone: 'ok' },
          { at: [2.2, 2.2], s: 'v', tone: 'ok' },
          { at: [-0.2, 2.2], s: 'v', tone: 'ok' },
        ],
      },
      lines: [
        'Simit, karşılıklı kenarları yapıştırılmış bir karedir: üst = alt, sol = sağ.',
        'Yapıştırınca dört köşe tek bir noktada buluşur: $V = 1$.',
        'Dört kenar iki çift olur: $E = 2$. İç bölge tek yüz: $F = 1$.',
        '$\\chi = 1 - 2 + 1 = 0$.',
        'Formül de aynısını verir: $g = 1$ için $2 - 2 \\cdot 1 = 0$.',
      ],
    },
    {
      k: 'explain',
      text: '**Sınıflandırma teoremi**: Her kapalı (kompakt, kenarsız), bağlantılı yüzey şunlardan birine homeomorftur:\n\n- küre ya da $g$ kulplu simit (yönlendirilebilir),\n- projektif düzlem ($\\chi = 1$), Klein şişesi ($\\chi = 0$) ya da onların türevleri (yönlendirilemez).\n\n$\\chi$ ve yönlendirilebilirlik yüzeyi belirler.',
      rule: 'Kapalı bağlantılı yüzeyi Euler karakteristiği ve yönlendirilebilirlik tek başına belirler.',
      viz: {
        t: 'table',
        head: ['$\\chi$', 'Yönlendirilebilir', 'Yönlendirilemez'],
        rows: [
          ['$2$', 'küre', '—'],
          ['$1$', '—', 'projektif düzlem'],
          ['$0$', 'simit', 'Klein şişesi'],
        ],
      },
    },
    {
      k: 'input',
      text: '$\\chi = -6$ olan yönlendirilebilir kapalı bir yüzeyin cinsi kaçtır?',
      answer: 4,
      hints: ['$\\chi = 2 - 2g$ formülünü kullan.', '$2 - 2g = -6$ denklemini çöz.'],
      solution: '$2 - 2g = -6$ ise $2g = 8$, $g = 4$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Sınıflandırma **kapalı** yüzeyler içindir. Möbius şeridinin (tahtada) bir kenarı vardır; listeye girmez.\n\n"Delik" sözü kulptur. Kürenin içinin boş olması bir delik değildir: küre için $g = 0$. Ayrıca $\\chi$ tek başına yetmez: simit ve Klein şişesinin ikisinde de $\\chi = 0$.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [3, 0], C: [3, 1.2], D: [0, 1.2] },
        hide: ['A', 'B', 'C', 'D'],
        polys: [{ p: 'ABCD', fill: 'dim', tone: 'dim' }],
        segs: [
          { s: 'AD', arrow: true, tick: 1, tone: 'acc' },
          { s: 'CB', arrow: true, tick: 1, tone: 'acc' },
          { s: 'AB', tone: 'info', label: 'kenar' },
          { s: 'DC', tone: 'info', label: 'kenar' },
        ],
        note: 'Oklar ters yönde: şerit bir kez bükülür, iki "kenar" tek çember olur.',
      },
    },
    {
      k: 'quiz',
      text: 'Hangi yüzey simitle aynı Euler karakteristiğine sahip olduğu hâlde ona homeomorf değildir?',
      options: ['Kahve fincanı yüzeyi', 'Küre', 'İki delikli simit', 'Klein şişesi', 'Projektif düzlem'],
      answer: 3,
      why: 'Klein şişesinde $\\chi = 0$ ama yönlendirilemez; simit yönlendirilebilir. Fincan simide homeomorftur. Kürede $\\chi = 2$, iki delikli simitte $-2$, projektif düzlemde $1$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1750 dolayı',
      who: 'Leonhard Euler',
      text: 'Euler, Goldbach\'a yazdığı bir mektupta çokyüzlüler için $V - E + F = 2$ bağıntısını bildirdi.\n\n19. yüzyılda Möbius ve Riemann bu sayıyı yüzeylere taşıdı. Kapalı yüzeylerin tam sınıflandırmasının kesin ispatı 20. yüzyılın başında tamamlandı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Görüntü işlemede bir resimdeki nesne sayısı eksi delik sayısı, Euler sayısıyla hızlıca hesaplanır (hücre ve harf tanıma). Tahtada $2 - 1 = 1$.\n- 3B yazıcı ve oyun motorları, bir model ağının (mesh) kapalı ve deliksiz olduğunu $V - E + F$ ile denetler.\n- Kimyada karbon kafes moleküllerinde $12$ beşgen bulunması bu formülden çıkar.',
      viz: {
        t: 'grid',
        w: 9,
        h: 5,
        cells: [[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 3], [2, 3], [3, 3], [6, 1], [7, 1], [6, 2], [7, 2]],
        note: '2 nesne − 1 delik = 1',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Homeomorf: yırtmadan ve yapıştırmadan biri ötekine dönüşür.\n- $\\chi = V - E + F$; yönlendirilebilir kapalı yüzeyde $\\chi = 2 - 2g$.\n- Kapalı yüzeyi $\\chi$ ve yönlendirilebilirlik belirler.\n\nKarıştırma: simit ($\\chi = 0$, yönlendirilebilir) ile Klein şişesi ($\\chi = 0$, yönlendirilemez).',
    },
  ],
  gens: [
    // genus from V, E, F
    (r, lv) => {
      const g = lv === 1 ? 0 : lv === 2 ? r.int(1, 2) : r.int(2, 5);
      const F = r.int(6, 40);
      const E = F + r.int(10, 40) + 2 * g;
      const V = 2 - 2 * g + E - F;
      const chi = V - E + F;
      return numQ({
        text: `Yönlendirilebilir kapalı bir yüzey $${V}$ köşe, $${E}$ kenar ve $${F}$ yüzlü çokgenlere bölünmüş. Yüzeyin cinsi kaçtır?`,
        ans: g,
        wrong: [chi, (2 + chi) / 2, g + 1, Math.abs(chi), 2 - chi],
        sol: [`$\\chi = ${V} - ${E} + ${F} = ${chi}$`, `$2 - 2g = ${chi}$`, `$g = ${g}$`],
      });
    },
    // Euler characteristic, connected sums
    (r, lv) => {
      if (lv === 1) {
        const g = r.int(0, 8);
        return numQ({
          text: `Cinsi $${g}$ olan yönlendirilebilir kapalı yüzeyin Euler karakteristiği kaçtır?`,
          ans: 2 - 2 * g,
          wrong: [2 - g, 2 + 2 * g, -2 * g, g],
          sol: ['$\\chi = 2 - 2g$', `$\\chi = 2 - 2 \\cdot ${g} = ${2 - 2 * g}$`],
        });
      }
      const g1 = r.int(1, 4);
      const g2 = r.int(1, 4);
      const ans = 2 - 2 * (g1 + g2);
      if (lv === 2)
        return numQ({
          text: `Cinsi $${g1}$ ve $${g2}$ olan iki yönlendirilebilir yüzeyden birer küçük disk çıkarılıp kenarlar birbirine yapıştırılıyor (bağlantılı toplam). Yeni yüzeyin Euler karakteristiği kaçtır?`,
          ans,
          wrong: [4 - 2 * (g1 + g2), 2 - 2 * g1 * g2, ans + 2, -(g1 + g2)],
          sol: [`$\\chi_1 = ${2 - 2 * g1}$, $\\chi_2 = ${2 - 2 * g2}$`, 'Her disk bir yüz; ikisini çıkarınca $2$ azalır. Yapıştırılan çember $V - E$\'ye $0$ katar.', `$\\chi = ${2 - 2 * g1} + ${2 - 2 * g2} - 2 = ${ans}$`],
        });
      const k = r.int(2, 4);
      return numQ({
        text: `Cinsi $${g1}$ olan yüzey ile $${k}$ tane simidin bağlantılı toplamı alınıyor. Sonucun cinsi kaçtır? (Bağlantılı toplamda $\\chi(M \\# N) = \\chi(M) + \\chi(N) - 2$.)`,
        ans: g1 + k,
        wrong: [g1 * k, g1 + k - 1, 2 - 2 * (g1 + k), g1 + 2 * k],
        sol: [`$\\chi = (2 - 2 \\cdot ${g1}) + ${k} \\cdot 0 - 2 \\cdot ${k} = ${2 - 2 * g1 - 2 * k}$`, `$2 - 2g = ${2 - 2 * g1 - 2 * k}$ ise $g = ${g1 + k}$`, 'Her simit bir kulp ekler.'],
      });
    },
    // which surface
    (r, lv) => {
      const OPTS = ['Küre', 'Simit', 'İki delikli simit (cins 2)', 'Cins 3 yüzey', 'Projektif düzlem', 'Klein şişesi'];
      let right: string;
      let chi: number;
      let ori = true;
      if (lv < 3 || r.bool(0.4)) {
        const g = r.int(0, lv === 1 ? 1 : 3);
        chi = 2 - 2 * g;
        right = OPTS[g];
      } else {
        ori = false;
        chi = r.int(0, 1);
        right = chi === 1 ? 'Projektif düzlem' : 'Klein şişesi';
      }
      const F = r.int(8, 30);
      const E = F + r.int(8, 30);
      const V = chi + E - F;
      return mcq({
        text: `${ori ? 'Yönlendirilebilir' : 'Yönlendirilemez'} kapalı bağlantılı bir yüzey $${V}$ köşe, $${E}$ kenar, $${F}$ yüze bölünmüş. Yüzey hangisine homeomorftur?`,
        right,
        wrong: four(right, r.shuffle(OPTS)),
        sol: [`$\\chi = ${V} - ${E} + ${F} = ${chi}$`, ori ? `Yönlendirilebilir: $2 - 2g = ${chi}$, $g = ${(2 - chi) / 2}$.` : `Yönlendirilemez ve $\\chi = ${chi}$: ${right}.`, `Yanıt: ${right}.`],
      });
    },
  ],
};

export default [acikKume, topolojikUzay, kompaktlik, baglantililik, temelGrup, yuzeyler] satisfies Lesson[];
