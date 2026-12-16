// Geometri · Benzerlik ve alan
import type { Geo, Lesson, Rng } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, gcd, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
type P = [number, number];
const RAD = Math.PI / 180;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const pt = (x: number, y: number): P => [r3(x), r3(y)];
/** a point at distance `len` and angle `deg` from `o` */
const pol = (len: number, deg: number, o: P = [0, 0]): P => pt(o[0] + len * Math.cos(deg * RAD), o[1] + len * Math.sin(deg * RAD));
const mid = (p: P, q: P): P => pt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
/** the point X on PQ with |PX| = t · |PQ| */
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
const shift = (p: P, dx: number, dy = 0): P => pt(p[0] + dx, p[1] + dy);
const DEG = (x: number) => `$${tex(x)}^\\circ$`;
const isInt = (x: number) => Number.isInteger(Math.round(x * 1e9) / 1e9);
/** a whole third side for a triangle with sides p and q */
const third = (r: Rng, p: number, q: number) => r.int(Math.abs(p - q) + 1, p + q - 1);
/** an option with a root: 6√3, √3, 3/2 √3 */
const radTex = (coef: number, root: number) => {
  if (root === 1) return tex(coef);
  const f = fr(Math.round(coef * 4), 4);
  return `${coef === 1 ? '' : f}\\sqrt{${root}}`;
};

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

/** small coprime ratios p : q */
const RATIOS: [number, number][] = [
  [1, 2],
  [2, 3],
  [3, 4],
  [2, 5],
  [3, 5],
  [1, 3],
  [4, 5],
  [3, 2],
  [5, 3],
];

// ---------------------------------------------------------------- Eşlik
/** triangle ABC and a copy DEF to its right (E ↔ B, F ↔ C, D ↔ A) */
const pairViz = (a: number, b: number, c: number, o: { k?: number; segs?: Geo['segs']; angles?: Geo['angles']; note?: string } = {}): Geo => {
  const { A, B, C } = tri(a, b, c);
  const k = o.k ?? 1;
  const dx = a + 1.5;
  return {
    t: 'geo',
    pts: { A, B, C, D: shift([A[0] * k, A[1] * k], dx), E: shift([0, 0], dx), F: shift([a * k, 0], dx) },
    polys: ['ABC', 'DEF'],
    segs: o.segs,
    angles: o.angles,
    note: o.note,
  };
};
/** two segments AD and BE that cross at their common midpoint C: ABC ≅ DEC */
const xViz = (segs: Geo['segs'], k = 1, note?: string): Geo => ({
  t: 'geo',
  pts: { A: [-3, 2], B: [-2.6, -1.2], C: [0, 0], D: pt(3 * k, -2 * k), E: pt(2.6 * k, 1.2 * k) },
  polys: ['ABC', 'DEC'],
  segs,
  note,
});
/** a kite ABCD on the diagonal AC: AB = AD, CB = CD, the angle at A is 2p, the angle at C is 2g */
const kiteViz = (p: number, g: number, labs: { A?: string; C?: string; B?: string; BCA?: string; ABC?: string }): Geo => {
  const L = 6;
  const B = pol((L * Math.sin(g * RAD)) / Math.sin((p + g) * RAD), p);
  const D: P = [B[0], -B[1]];
  const angles: Geo['angles'] = [];
  if (labs.A) angles.push({ a: 'BAD', label: labs.A });
  if (labs.C) angles.push({ a: 'BCD', label: labs.C });
  if (labs.ABC) angles.push({ a: 'ABC', label: labs.ABC });
  if (labs.BCA) angles.push({ a: 'BCA', label: labs.BCA });
  return { t: 'geo', pts: { A: [0, 0], B, C: [L, 0], D }, polys: ['ABCD'], segs: [{ s: 'AC', dash: true }, { s: 'AB', tick: 1 }, { s: 'AD', tick: 1 }, { s: 'CB', tick: 2 }, { s: 'CD', tick: 2 }], angles };
};

const W = (x: string) => `$\\widehat{${x}}$`;
interface EsCase {
  info: string;
  ans: 'KKK' | 'KAK' | 'AKA' | 'NO';
  why: string;
}
const ES_OPTS: Record<EsCase['ans'], string> = { KKK: 'KKK', KAK: 'KAK', AKA: 'AKA', NO: 'Eş oldukları kesin değil' };
const ES_CASES: EsCase[][] = [
  [
    { info: '$|AB| = |DE|$, $|BC| = |EF|$, $|CA| = |FD|$', ans: 'KKK', why: 'Üç kenar karşılıklı eşit.' },
    { info: `$|AB| = |DE|$, ${W('B')} $=$ ${W('E')}, $|BC| = |EF|$`, ans: 'KAK', why: '$\\widehat{B}$, $[AB]$ ile $[BC]$ arasındaki açıdır: iki kenar ve aradaki açı.' },
    { info: `${W('B')} $=$ ${W('E')}, $|BC| = |EF|$, ${W('C')} $=$ ${W('F')}`, ans: 'AKA', why: '$[BC]$ kenarının iki ucundaki açılar eşit: açı, kenar, açı.' },
  ],
  [
    { info: `$|CA| = |FD|$, ${W('C')} $=$ ${W('F')}, $|CB| = |FE|$`, ans: 'KAK', why: '$\\widehat{C}$, $[CA]$ ile $[CB]$ arasındadır.' },
    { info: `${W('A')} $=$ ${W('D')}, $|AB| = |DE|$, ${W('B')} $=$ ${W('E')}`, ans: 'AKA', why: '$[AB]$ kenarının iki ucundaki açılar eşit.' },
    { info: '$|BC| = |EF|$, $|AB| = |DE|$, $|AC| = |DF|$', ans: 'KKK', why: 'Sıra karışık yazılmış ama üç kenar karşılıklı eşit.' },
  ],
  [
    { info: `$|AB| = |DE|$, $|BC| = |EF|$, ${W('A')} $=$ ${W('D')}`, ans: 'NO', why: '$\\widehat{A}$, iki kenarın arasında değil (KKA). Bu bilgiyle iki farklı üçgen çizilebilir.' },
    { info: `${W('A')} $=$ ${W('D')}, ${W('B')} $=$ ${W('E')}, ${W('C')} $=$ ${W('F')}`, ans: 'NO', why: 'Üç açının eşitliği boyu belirlemez. Üçgenler benzerdir ama eş olmayabilir.' },
    { info: `${W('A')} $=$ ${W('D')}, ${W('B')} $=$ ${W('E')}, $|BC| = |EF|$`, ans: 'AKA', why: 'İki açı eşitse üçüncüler de eşittir: $\\widehat{C} = \\widehat{F}$. $[BC]$ ve iki ucundaki açılar: AKA.' },
    { info: `$|AC| = |DF|$, ${W('A')} $=$ ${W('D')}, $|AB| = |DE|$`, ans: 'KAK', why: '$\\widehat{A}$, $[AB]$ ile $[AC]$ arasındadır.' },
  ],
];

const eslik: Lesson = {
  id: 'geo-eslik',
  goal: 'KKK, KAK ve AKA kurallarıyla iki üçgenin eş olduğunu gösterebilir, eş üçgenlerden uzunluk ve açı bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir atölye aynı üçgen camdan yüzlerce keser. Her parçanın üç kenarını ve üç açısını ölçmek çok zaman alır.\n\nİki üçgenin tıpatıp aynı olduğunu anlamak için **en az kaç ölçü** yeter?',
      viz: pairViz(5, 4, 3.5, { segs: [{ s: 'AB', tick: 1 }, { s: 'DE', tick: 1 }, { s: 'BC', tick: 2 }, { s: 'EF', tick: 2 }, { s: 'CA', tick: 3 }, { s: 'FD', tick: 3 }] }),
    },
    {
      k: 'explain',
      text: 'Üst üste konunca tam çakışan iki üçgene **eş** denir: $ABC \\cong DEF$ ("eştir" diye okunur).\n\nHarf sırası eşleşmeyi söyler: $A \\leftrightarrow D$, $B \\leftrightarrow E$, $C \\leftrightarrow F$. Karşılıklı kenarlar ve karşılıklı açılar eşittir.',
      viz: pairViz(5, 4, 3.5, { angles: [{ a: 'BAC', label: 'α', tone: 'info' }, { a: 'EDF', label: 'α', tone: 'info' }], segs: [{ s: 'BC', tick: 2 }, { s: 'EF', tick: 2 }] }),
      rule: '$ABC \\cong DEF$ ise $|AB| = |DE|$, $|BC| = |EF|$, $|CA| = |FD|$ ve karşılıklı açılar eşittir. Harf sırası eşleşmeyi gösterir.',
    },
    {
      k: 'explain',
      text: 'Üç kenarı verilen bir üçgeni çiz: $[BC]$\'yi koy. $B$ merkezli $|AB|$, $C$ merkezli $|AC|$ yarıçaplı iki çember çiz. Kesişim $A$\'yı verir.\n\nBaşka seçenek yok (alttaki kesişim aynı üçgenin aynadaki görüntüsüdür). Bu yüzden üç kenar yeter: **KKK** (kenar, kenar, kenar).',
      viz: (() => {
        const { A, B, C } = tri(5, 4, 3.5);
        return { t: 'geo', pts: { A, B, C }, polys: ['ABC'], circles: [{ c: 'B', r: 3.5, dash: true, tone: 'dim' }, { c: 'C', r: 4, dash: true, tone: 'dim' }], segs: [{ s: 'AB', label: 'c' }, { s: 'CA', label: 'b' }, { s: 'BC', label: 'a' }] } satisfies Geo;
      })(),
      rule: 'KKK: Üç kenarı karşılıklı eşit olan iki üçgen eştir.',
    },
    {
      k: 'quiz',
      text: '$ABC$ ve $DEF$ üçgenlerinde $|AB| = |DE|$, $|BC| = |EF|$, $|CA| = |FD|$. $m(\\widehat{A}) = 50^\\circ$, $m(\\widehat{E}) = 70^\\circ$ ise $m(\\widehat{F})$ kaç derecedir?',
      viz: pairViz(5, 4.3, 3.6, { segs: [{ s: 'AB', tick: 1 }, { s: 'DE', tick: 1 }, { s: 'BC', tick: 2 }, { s: 'EF', tick: 2 }, { s: 'CA', tick: 3 }, { s: 'FD', tick: 3 }], note: 'Şekil ölçekli değildir.' }),
      options: ['$50^\\circ$', '$70^\\circ$', '$60^\\circ$', '$120^\\circ$', '$110^\\circ$'],
      answer: 2,
      why: 'KKK ile $ABC \\cong DEF$. Karşılıklı açılar eşit: $m(\\widehat{D}) = m(\\widehat{A}) = 50^\\circ$. Üçgende toplam $180^\\circ$: $m(\\widehat{F}) = 180 - 50 - 70 = 60^\\circ$.',
    },
    {
      k: 'explain',
      text: '**KAK**: İki kenar ve **aralarındaki** açı eşitse üçgenler eştir. Açı iki kenarı kilitler; üçüncü kenarın uçları sabitlenir.\n\n**AKA**: Bir kenar ve **iki ucundaki** açılar eşitse üçgenler eştir. Kenarın uçlarından çıkan iki ışın tek bir noktada kesişir.',
      viz: (() => {
        const { A, B, C } = tri(5, 4, 3.5);
        return { t: 'geo', pts: { A, B, C }, polys: ['ABC'], segs: [{ s: 'BC', tick: 1 }], angles: [{ a: 'ABC', label: 'β', tone: 'info' }, { a: 'BCA', label: 'θ', tone: 'vio' }], note: 'AKA: [BC] ve iki ucundaki açılar' } satisfies Geo;
      })(),
      rule: 'KAK: iki kenar ve aradaki açı eşitse; AKA: bir kenar ve iki ucundaki açılar eşitse iki üçgen eştir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Üç açının eşit olması eşlik için **yetmez**. Sürgüyü kaydır: açılar aynı kalır, boy değişir.\n\nİki kenar ve aralarında **olmayan** bir açı (KKA) da yetmez: aynı bilgiyle iki farklı üçgen çizilebilir.',
      viz: {
        t: 'dyn',
        param: { label: 'Büyütme', min: 0.5, max: 1.5, step: 0.25, value: 1 },
        view: (v) => pairViz(4, 3.2, 2.8, { k: v, angles: [{ a: 'BAC' }, { a: 'EDF' }, { a: 'ABC' }, { a: 'DEF' }] }),
        caption: (v) => (v === 1 ? 'Büyütme $1$: bu durumda üçgenler eştir.' : `Açılar aynı ama kenarlar $${tex(v)}$ katı: üçgenler eş değil.`),
      },
    },
    {
      k: 'quiz',
      text: '$ABC$ ve $DEF$ üçgenleri için verilen bilgilerden hangisi eşliği **garanti etmez**?',
      options: ['Üç kenar karşılıklı eşit', 'İki kenar ve aradaki açı eşit', 'Bir kenar ve iki ucundaki açılar eşit', 'Üç açı karşılıklı eşit'],
      answer: 3,
      why: 'Üç açı eşitse üçgenler aynı biçimdedir ama biri ötekinin büyütülmüşü olabilir. İlk üçü KKK, KAK ve AKA kurallarıdır.',
    },
    {
      k: 'example',
      text: '$[AD]$ ile $[BE]$, $C$ noktasında kesişiyor. $C$ ikisinin de orta noktası. $|AB| = 9$ ise $|DE|$ kaçtır?',
      viz: xViz([{ s: 'AC', tick: 1 }, { s: 'CD', tick: 1 }, { s: 'BC', tick: 2 }, { s: 'CE', tick: 2 }, { s: 'AB', label: '9' }, { s: 'DE', label: '?' }]),
      lines: ['$|AC| = |CD|$ ve $|BC| = |CE|$ (orta nokta)', '$\\widehat{ACB}$ ile $\\widehat{DCE}$ ters açılardır: eşit.', 'İki kenar ve aradaki açı: KAK ile $ACB \\cong DCE$', 'Karşılıklı kenarlar: $|DE| = |AB| = 9$'],
    },
    {
      k: 'explain',
      text: 'Eşlik, bildiğin kuralların **nedenini** verir. $|AB| = |AC|$ olan ikizkenar üçgende $A$\'nın açıortayını çiz; $[BC]$\'yi $D$\'de kessin.\n\n$ABD$ ve $ACD$: $|AB| = |AC|$, açılar eş, $[AD]$ ortak. KAK ile eş. Sonuç: $\\widehat{B} = \\widehat{C}$, $|BD| = |DC|$ ve $[AD] \\perp [BC]$.',
      viz: { t: 'geo', pts: { A: [3, 4.5], B: [0, 0], C: [6, 0], D: [3, 0] }, polys: ['ABC'], segs: [{ s: 'AD', tone: 'info' }, { s: 'AB', tick: 1 }, { s: 'AC', tick: 1 }, { s: 'BD', tick: 2 }, { s: 'DC', tick: 2 }], angles: [{ a: 'BAD', tone: 'info' }, { a: 'DAC', tone: 'info' }], rights: ['ADC'] },
      rule: 'İkizkenar üçgende tepe açısının açıortayı tabanı ortalar ve tabana diktir; taban açıları eşittir.',
    },
    {
      k: 'input',
      text: '$m(\\widehat{B}) = m(\\widehat{E})$, $m(\\widehat{C}) = m(\\widehat{F})$ ve $|BC| = |EF|$. $|AB| = 2x + 1$ ve $|DE| = 11$ ise $x$ kaçtır?',
      viz: pairViz(5, 4.3, 3.6, { angles: [{ a: 'ABC', tone: 'info' }, { a: 'DEF', tone: 'info' }, { a: 'BCA', tone: 'vio' }, { a: 'EFD', tone: 'vio' }], segs: [{ s: 'BC', tick: 1 }, { s: 'EF', tick: 1 }, { s: 'AB', label: '2x+1' }, { s: 'DE', label: '11' }], note: 'Şekil ölçekli değildir.' }),
      answer: 5,
      hints: ['Hangi kural? $[BC]$ kenarı ve iki ucundaki açılar verilmiş.', 'AKA ile $ABC \\cong DEF$; $[AB]$ ile $[DE]$ karşılıklı kenarlardır.'],
      solution: 'AKA ile üçgenler eş, $|AB| = |DE|$: $2x + 1 = 11$, yani $x = 5$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, *Elementler*\'in ilk kitabında KAK, KKK ve AKA kurallarını ispatladı. Sonraki pek çok ispat bu üç kurala dayanır.\n\nAnlatılana göre Thales, kıyıdan gemiye uzaklığı AKA fikriyle bulmuştu: aynı açılarla karada eş bir üçgen kurup ölçtü.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Fabrikada aynı kalıptan çıkan parçalar eştir; biri bozulunca yerine öbürü takılır.\n- Çatı makaslarında eş üçgenler kullanılır; yük iki yana eşit dağılır.\n- Bir nehrin genişliği, kıyıda kurulan eş bir üçgenle karşıya geçmeden ölçülür.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Eş üçgenlerde karşılıklı kenarlar ve açılar eşittir; harf sırası eşleşmeyi verir.\n- Eşlik kuralları: **KKK**, **KAK**, **AKA**.\n- AAA ve KKA eşlik için yetmez.\n\nKarıştırma: KAK\'ta açı iki kenarın **arasında**dır; arada değilse kural çalışmaz.',
    },
  ],
  gens: [
    // which rule?
    (r, lv) => {
      const c = r.pick(ES_CASES[lv - 1]);
      const all: EsCase['ans'][] = ['KKK', 'KAK', 'AKA', 'NO'];
      return mcq({
        text: `$ABC$ ve $DEF$ üçgenlerinde ${c.info}. Bu bilgiyle hangi sonuç çıkar?`,
        right: ES_OPTS[c.ans],
        wrong: [...all.filter((x) => x !== c.ans).map((x) => ES_OPTS[x]), c.ans === 'NO' ? 'AAA' : 'AAA (açı, açı, açı)'],
        sol: [c.why, c.ans === 'NO' ? 'Eşlik kurallarından hiçbiri uymuyor.' : `Kural: ${c.ans}. Üçgenler eştir.`],
      });
    },
    // lengths from congruent triangles
    (r, lv) => {
      const x0 = r.int(2, 9);
      const m = r.int(2, 5);
      const n = r.int(1, m - 1);
      const p = r.int(-3, 6);
      const q = (m - n) * x0 + p;
      const ab = m * x0 + p;
      const t1 = `${m}x${p < 0 ? '−' + -p : p > 0 ? '+' + p : ''}`;
      const t2 = `${n === 1 ? '' : n}x+${q}`;
      const e1 = `${m}x ${p < 0 ? '- ' + -p : p > 0 ? '+ ' + p : ''}`.trim();
      const e2 = `${n === 1 ? '' : n}x + ${q}`;
      const solve = [`$${e1} = ${e2}$`, m - n === 1 ? `$x = ${x0}$` : `$${m - n}x = ${q - p}$, yani $x = ${x0}$`];
      if (lv === 1)
        return numQ({
          text: `$ABC \\cong DEF$ veriliyor. $|AB| = ${e1}$ ve $|DE| = ${e2}$ ise $|AB|$ kaçtır?`,
          viz: pairViz(5, 4.3, 3.6, { segs: [{ s: 'AB', label: t1 }, { s: 'DE', label: t2 }], note: 'Şekil ölçekli değildir.' }),
          ans: ab,
          wrong: [x0, ab + m, 2 * ab, q],
          sol: ['Eş üçgenlerde karşılıklı kenarlar eşittir: $|AB| = |DE|$', ...solve, `$|AB| = ${ab}$`],
        });
      if (lv === 2)
        return numQ({
          text: `$[AD]$ ile $[BE]$, $C$ noktasında kesişiyor ve $C$ ikisinin de orta noktası. $|AB| = ${e1}$ ve $|DE| = ${e2}$ ise $|AB|$ kaçtır?`,
          viz: xViz([{ s: 'AC', tick: 1 }, { s: 'CD', tick: 1 }, { s: 'BC', tick: 2 }, { s: 'CE', tick: 2 }, { s: 'AB', label: t1 }, { s: 'DE', label: t2 }]),
          ans: ab,
          wrong: [x0, ab + m, 2 * ab, q],
          sol: ['Orta nokta: $|AC| = |CD|$, $|BC| = |CE|$; ters açılar eşit.', 'KAK ile $ACB \\cong DCE$, yani $|AB| = |DE|$', ...solve, `$|AB| = ${ab}$`],
        });
      // AB ∥ DE, C the midpoint of AD: AKA
      const y0 = r.int(2, 6);
      const ab3 = 3 * y0 - 2;
      const ce = r.int(Math.max(2, Math.ceil(ab3 / 2)), ab3 + 3);
      const ac = third(r, ab3, ce);
      const per = ab3 + ce + ac;
      return numQ({
        text: `$[AB] \\parallel [DE]$ ($\\parallel$: paraleldir), $C$ noktası $[AD]$\'nin orta noktası ve $B$, $C$, $E$ doğrusal. $|AB| = 3x - 2$, $|DE| = x + ${2 * y0 - 2 + 2}$, $|CE| = ${ce}$, $|AC| = ${ac}$ ise $ABC$ üçgeninin çevresi kaçtır?`,
        viz: xViz([{ s: 'AC', tick: 1 }, { s: 'CD', tick: 1 }, { s: 'AB', label: '3x−2' }, { s: 'DE', label: `x+${2 * y0}` }, { s: 'CE', label: `${ce}` }, { s: 'AC', label: `${ac}` }], 1, 'Şekil ölçekli değildir.'),
        ans: per,
        wrong: [ab3 + ac + 2 * ce, y0 + ce + ac, 2 * per, per - ce],
        sol: ['$[AB] \\parallel [DE]$: $\\widehat{BAC} = \\widehat{EDC}$ (iç ters açılar)', '$\\widehat{ACB} = \\widehat{DCE}$ (ters açılar), $|AC| = |CD|$', 'AKA ile $ABC \\cong DEC$: $|AB| = |DE|$ ve $|BC| = |CE|$', `$3x - 2 = x + ${2 * y0}$, yani $x = ${y0}$ ve $|AB| = ${ab3}$`, `Çevre: $${ab3} + ${ce} + ${ac} = ${per}$`],
      });
    },
    // angles from congruent triangles
    (r, lv) => {
      if (lv === 1) {
        const al = r.int(6, 14) * 5;
        const be = r.int(6, 14) * 5;
        const ga = 180 - al - be;
        if (ga < 20) return numQ({ text: `$ABC \\cong DEF$, $m(\\widehat{A}) = 50^\\circ$ ve $m(\\widehat{E}) = 75^\\circ$ ise $m(\\widehat{F})$ kaç derecedir?`, viz: pairViz(5, 4.3, 3.6), ans: 55, wrong: [50, 75, 125, 105], fmt: DEG, sol: ['$\\widehat{D} = \\widehat{A} = 50^\\circ$', '$m(\\widehat{F}) = 180 - 50 - 75 = 55^\\circ$'] });
        return numQ({
          text: `$ABC \\cong DEF$, $m(\\widehat{A}) = ${al}^\\circ$ ve $m(\\widehat{E}) = ${be}^\\circ$ ise $m(\\widehat{F})$ kaç derecedir?`,
          viz: pairViz(5, 4.3, 3.6, { angles: [{ a: 'BAC', label: `${al}°` }, { a: 'DEF', label: `${be}°` }, { a: 'EFD', label: '?' }], note: 'Şekil ölçekli değildir.' }),
          ans: ga,
          wrong: [al, be, 180 - be, 180 - al],
          fmt: DEG,
          sol: [`Karşılıklı açılar eşit: $m(\\widehat{D}) = m(\\widehat{A}) = ${al}^\\circ$`, `$m(\\widehat{F}) = 180^\\circ - ${al}^\\circ - ${be}^\\circ = ${ga}^\\circ$`],
        });
      }
      for (;;) {
        const p = r.int(4, 14) * 5;
        const g = r.int(4, 14) * 5;
        const q = 180 - p - g;
        if (q < 30 || q > 150) continue;
        if (lv === 2)
          return numQ({
            text: `$ABCD$ dörtgeninde $|AB| = |AD|$ ve $|CB| = |CD|$. $m(\\widehat{BAD}) = ${2 * p}^\\circ$ ve $m(\\widehat{ABC}) = ${q}^\\circ$ ise $m(\\widehat{BCA})$ kaç derecedir?`,
            viz: kiteViz(p, g, { A: `${2 * p}°`, ABC: `${q}°`, BCA: '?' }),
            ans: g,
            wrong: [180 - 2 * p - q, 2 * g, 180 - p, 90 - p].filter((w) => w > 0 && w < 180),
            fmt: DEG,
            sol: ['$[AC]$ ortak, $|AB| = |AD|$, $|CB| = |CD|$: KKK ile $ABC \\cong ADC$', `Bu yüzden $\\widehat{BAC} = \\widehat{CAD} = \\frac{${2 * p}}{2} = ${p}^\\circ$`, `$ABC$ üçgeninde: $m(\\widehat{BCA}) = 180 - ${p} - ${q} = ${g}^\\circ$`],
          });
        return numQ({
          text: `$ABCD$ dörtgeninde $|AB| = |AD|$ ve $|CB| = |CD|$. $m(\\widehat{BAD}) = ${2 * p}^\\circ$ ve $m(\\widehat{BCD}) = ${2 * g}^\\circ$ ise $m(\\widehat{ABC})$ kaç derecedir?`,
          viz: kiteViz(p, g, { A: `${2 * p}°`, C: `${2 * g}°`, ABC: '?' }),
          ans: q,
          wrong: [2 * q, p + g, 180 - 2 * p, 180 - 2 * g].filter((w) => w > 0 && w < 360),
          fmt: DEG,
          sol: ['KKK ile $ABC \\cong ADC$ ($[AC]$ ortak).', `$\\widehat{B} = \\widehat{D}$; dörtgenin açıları toplamı $360^\\circ$`, `$2 \\cdot m(\\widehat{B}) = 360 - ${2 * p} - ${2 * g} = ${2 * q}$`, `$m(\\widehat{ABC}) = ${q}^\\circ$`],
        });
      }
    },
  ],
};

// ---------------------------------------------------------------- Benzerlik
/** butterfly: AB ∥ DE, the lines AD and BE cross at C; triangle DEC is triangle ABC scaled by −k */
const flyViz = (k: number, segs: Geo['segs'], note?: string): Geo => {
  const A: P = [-3, 1.6];
  const B: P = [-3.4, -1.2];
  return { t: 'geo', pts: { A, B, C: [0, 0], D: pt(-A[0] * k, -A[1] * k), E: pt(-B[0] * k, -B[1] * k) }, polys: ['ABC', 'DEC'], segs, note };
};
/** A at the origin, AB on the x axis, AC at 55°; D on AB, E on AC */
const nestViz = (ad: number, ab: number, ae: number, ac: number, segs: Geo['segs'], angles: Geo['angles'] = []): Geo => ({
  t: 'geo',
  pts: { A: [0, 0], D: [ad, 0], B: [ab, 0], E: pol(ae, 55), C: pol(ac, 55) },
  polys: ['ABC'],
  segs: [{ s: 'DE', tone: 'info' }, ...(segs ?? [])],
  angles,
});
/** triangle ABC with DE ∥ BC, |AD| : |AB| = t */
const parViz = (a: number, b: number, c: number, t: number, segs: Geo['segs'] = [], o: { fill?: boolean; note?: string } = {}): Geo => {
  const { A, B, C } = tri(a, b, c);
  return { t: 'geo', pts: { A, B, C, D: along(A, B, t), E: along(A, C, t) }, polys: o.fill ? [{ p: 'ADE', fill: 'acc' }, 'ABC'] : ['ABC'], segs: [{ s: 'DE', tone: 'info' }, ...(segs ?? [])], note: o.note };
};

const benzerlik: Lesson = {
  id: 'geo-benzerlik',
  goal: 'AA, KAK ve KKK ile benzer üçgenleri tanır; benzerlik oranından kenar, çevre ve alan bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Telefonda bir fotoğrafı iki parmakla büyüt. Yüzler bozulmaz: bütün uzunluklar aynı oranda büyür, açılar hiç değişmez.\n\nİki üçgenin biri ötekinin büyütülmüşü mü? Bunu anlamak için hangi ölçüler yeter?',
      viz: pairViz(3, 2.6, 2.2, { k: 1.6 }),
    },
    {
      k: 'explain',
      text: 'Açıları karşılıklı eşit, kenarları karşılıklı orantılı iki üçgene **benzer** denir: $ABC \\sim DEF$ ("benzer" diye okunur).\n\nOran $k = \\frac{|DE|}{|AB|} = \\frac{|EF|}{|BC|} = \\frac{|FD|}{|CA|}$: **benzerlik oranı**. Sürgüyle $k$\'yı değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: 0.5, max: 2, step: 0.25, value: 1.5 },
        view: (v) => pairViz(3, 2.6, 2.2, { k: v, angles: [{ a: 'BAC', tone: 'info' }, { a: 'EDF', tone: 'info' }] }),
        caption: (v) => `$|AB| = 2{,}2$ ise $|DE| = ${tex(2.2 * v)}$; her kenar $${tex(v)}$ ile çarpılır.`,
      },
      rule: 'Benzer üçgenlerde karşılıklı açılar eşit, karşılıklı kenarların oranı aynıdır: bu ortak orana benzerlik oranı $k$ denir.',
    },
    {
      k: 'explain',
      text: 'İki açısı eşit olan üçgenlerin üçüncü açıları da eşittir (toplam $180^\\circ$). Açılar şekli belirler, boyu belirlemez. Bu yüzden **AA** benzerlik için yeter.\n\nKenarlarla da olur. **KAK**: iki kenar aynı oranda, aradaki açı eşit. **KKK**: üç kenar aynı oranda.',
      viz: pairViz(3, 2.6, 2.2, { k: 1.5, angles: [{ a: 'ABC', label: 'β', tone: 'info' }, { a: 'DEF', label: 'β', tone: 'info' }, { a: 'BCA', label: 'θ', tone: 'vio' }, { a: 'EFD', label: 'θ', tone: 'vio' }] }),
      rule: 'Benzerlik kuralları: AA (iki açı eşit), KAK (iki kenar orantılı ve aradaki açı eşit), KKK (üç kenar orantılı).',
    },
    {
      k: 'quiz',
      text: 'Bir üçgenin iki açısı $40^\\circ$ ve $75^\\circ$; başka bir üçgenin iki açısı $65^\\circ$ ve $40^\\circ$. Bu üçgenler için ne söylenir?',
      options: ['Benzer değiller', 'Eşler', 'Bilgi yetmez', 'Benzerler (AA)'],
      answer: 3,
      why: 'Birincinin üçüncü açısı $180 - 40 - 75 = 65^\\circ$. İki üçgenin de açıları $40^\\circ$, $65^\\circ$, $75^\\circ$: AA ile benzer. Kenarlar bilinmediği için eş oldukları söylenemez.',
    },
    {
      k: 'example',
      text: '$ABC \\sim DEF$. $|AB| = 4$, $|BC| = 6$, $|CA| = 5$ ve $|DE| = 6$. $|EF|$ ile $|FD|$ kaçtır?',
      viz: pairViz(6, 5, 4, { k: 1.5, segs: [{ s: 'AB', label: '4' }, { s: 'BC', label: '6' }, { s: 'CA', label: '5' }, { s: 'DE', label: '6' }] }),
      lines: ['Eşleşme harf sırasından: $AB \\leftrightarrow DE$, $BC \\leftrightarrow EF$, $CA \\leftrightarrow FD$', 'Oran: $k = \\frac{|DE|}{|AB|} = \\frac{6}{4} = 1{,}5$', '$|EF| = 6 \\cdot 1{,}5 = 9$', '$|FD| = 5 \\cdot 1{,}5 = 7{,}5$'],
    },
    {
      k: 'explain',
      text: 'Benzerlik oranı $k$ ise çevreler oranı da $k$ olur: her kenar $k$ katıdır.\n\nAlan ise $k^2$ katıdır. Neden? Alan $\\frac{\\text{taban} \\cdot \\text{yükseklik}}{2}$; taban da yükseklik de $k$ katı olur. Şekilde $k = 2$: büyük üçgene küçükten tam $4$ tane sığar.',
      viz: { t: 'geo', pts: { A: [2, 4], B: [0, 0], C: [6, 0], D: [1, 2], E: [4, 2], F: [3, 0] }, polys: [{ p: 'ADE', fill: 'acc' }, 'ABC', 'DBF', 'EFC', 'DEF'] },
      rule: 'Benzerlik oranı $k$ ise çevreler oranı $k$, alanlar oranı $k^2$ dir.',
    },
    {
      k: 'input',
      text: 'İki benzer üçgenin benzerlik oranı $\\frac{3}{5}$. Küçük üçgenin alanı $18$ ise büyük üçgenin alanı kaçtır?',
      answer: 50,
      hints: ['Alanlar oranı benzerlik oranının karesidir.', '$\\frac{18}{S} = \\frac{9}{25}$'],
      solution: 'Alanlar oranı $\\frac{9}{25}$. $\\frac{18}{S} = \\frac{9}{25}$, yani $9S = 450$ ve $S = 50$.',
    },
    {
      k: 'explain',
      text: '**Kelebek**: $[AB] \\parallel [DE]$ ve $AD$ ile $BE$ doğruları $C$\'de kesişsin. $\\widehat{ACB} = \\widehat{DCE}$ (ters açılar), $\\widehat{BAC} = \\widehat{EDC}$ (iç ters açılar).\n\nAA ile $ABC \\sim DEC$: $\\frac{|AB|}{|DE|} = \\frac{|AC|}{|DC|} = \\frac{|BC|}{|EC|}$.',
      viz: flyViz(1.5, [{ s: 'AB', tone: 'info' }, { s: 'DE', tone: 'info' }]),
      rule: 'Kelebek: $[AB] \\parallel [DE]$ ve $[AD]$ ile $[BE]$ $C$\'de kesişirse $\\frac{|AB|}{|DE|} = \\frac{|AC|}{|DC|} = \\frac{|BC|}{|EC|}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '**İç içe** benzerlikte $[DE]$, $[BC]$\'ye paralel olmayabilir. $m(\\widehat{ADE}) = m(\\widehat{ACB})$ ise $A$ ortak açıyla $ADE \\sim ACB$ olur.\n\nEşleşmeye dikkat: $D \\leftrightarrow C$, $E \\leftrightarrow B$. Oran $\\frac{|AD|}{|AC|} = \\frac{|AE|}{|AB|}$; $\\frac{|AD|}{|AB|}$ yazmak yanlıştır.',
      viz: nestViz(3, 8, 4, 6, [], [{ a: 'ADE', label: 'α', tone: 'info' }, { a: 'ACB', label: 'α', tone: 'info' }]),
    },
    {
      k: 'quiz',
      text: '$D \\in [AB]$, $E \\in [AC]$ ve $m(\\widehat{ADE}) = m(\\widehat{ACB})$. $|AD| = 3$, $|DB| = 5$, $|AE| = 4$ ise $|EC|$ kaçtır?',
      viz: nestViz(3, 8, 4, 6, [{ s: 'AD', label: '3' }, { s: 'DB', label: '5' }, { s: 'AE', label: '4' }, { s: 'EC', label: '?' }], [{ a: 'ADE', tone: 'info' }, { a: 'ACB', tone: 'info' }]),
      options: ['$2$', '$6$', '$\\frac{20}{3}$', '$4$', '$3$'],
      answer: 0,
      why: '$ADE \\sim ACB$: $\\frac{|AD|}{|AC|} = \\frac{|AE|}{|AB|}$, yani $\\frac{3}{|AC|} = \\frac{4}{8}$ ve $|AC| = 6$. $|EC| = 6 - 4 = 2$. $\\frac{20}{3}$, $[DE]$\'yi paralel sanınca çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 600 dolayı',
      who: 'Thales',
      text: 'Anlatılana göre Thales, Mısır\'da bir piramidin yüksekliğini gölgesinden buldu. Kendi boyunun gölgesine oranı, piramidin yüksekliğinin gölgesine oranıyla aynıydı.\n\nGüneş ışınları paralel gelir; bu yüzden iki üçgen benzerdir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Haritanın ölçeği bir benzerlik oranıdır: $1 : 100\\,000$ haritada $1$ cm, yerde $1$ km eder.\n- Maket uçak gerçeğine benzerdir; boyası alana göre, yani $k^2$ ile hesaplanır.\n- Fotoğraf makinesinde mercek, nesnenin benzer küçük bir görüntüsünü oluşturur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Benzerlik: açılar eşit, kenarlar orantılı. Kurallar: AA, KAK, KKK.\n- Kenar ve çevre oranı $k$, alan oranı $k^2$.\n- Kelebek ($[AB] \\parallel [DE]$) ve iç içe (eş açı) biçimleri.\n\nKarıştırma: eşleşmeyi **açılardan** kur; kenarları şekildeki yerine göre eşleme.',
    },
  ],
  gens: [
    // a side from the ratio
    (r, lv) => {
      const [m, n] = r.pick(RATIOS);
      if (lv === 1) {
        const s = r.int(1, 3);
        const t = r.int(2, 5);
        const c = m * s;
        const a = m * t;
        if (a === c) return numQ({ text: '$ABC \\sim DEF$. $|AB| = 4$, $|BC| = 6$, $|DE| = 10$ ise $|EF|$ kaçtır?', viz: pairViz(6, 5, 4, { k: 2.5 }), ans: 15, wrong: [12, 8, 24, 10], sol: ['$k = \\frac{10}{4} = \\frac{5}{2}$', '$|EF| = 6 \\cdot \\frac{5}{2} = 15$'] });
        return numQ({
          text: `$ABC \\sim DEF$. $|AB| = ${c}$, $|BC| = ${a}$ ve $|DE| = ${n * s}$ ise $|EF|$ kaçtır?`,
          viz: pairViz(a, third(r, a, c), c, { k: n / m, segs: [{ s: 'AB', label: `${c}` }, { s: 'BC', label: `${a}` }, { s: 'DE', label: `${n * s}` }, { s: 'EF', label: '?' }] }),
          ans: n * t,
          wrong: [(a * m) / n, a + (n - m) * s, n * s * t, a * n].filter((w) => isInt(w) && w > 0),
          sol: [`Oran: $k = \\frac{|DE|}{|AB|} = \\frac{${n * s}}{${c}}$${gcd(n * s, c) > 1 ? ` $= ${fr(n, m)}$` : ''}`, `$|EF| = ${a} \\cdot ${fr(n, m)} = ${n * t}$`],
        });
      }
      if (lv === 2) {
        const s = r.int(1, 3);
        const t = r.int(1, 4);
        const k = n / m;
        return numQ({
          text: `$[AB] \\parallel [DE]$; $AD$ ile $BE$, $C$ noktasında kesişiyor. $|AC| = ${m * s}$, $|CD| = ${n * s}$ ve $|AB| = ${m * t}$ ise $|DE|$ kaçtır?`,
          viz: flyViz(k, [{ s: 'AC', label: `${m * s}` }, { s: 'CD', label: `${n * s}` }, { s: 'AB', label: `${m * t}` }, { s: 'DE', label: '?' }], 'Şekil ölçekli değildir.'),
          ans: n * t,
          wrong: [(m * t * m) / n, m * t + (n - m) * s, (m + n) * t, n * s].filter((w) => isInt(w) && w > 0),
          sol: ['Ters açılar ve iç ters açılar: AA ile $ABC \\sim DEC$', `$\\frac{|DE|}{|AB|} = \\frac{|DC|}{|AC|} = \\frac{${n * s}}{${m * s}}$`, `$|DE| = ${m * t} \\cdot ${fr(n, m)} = ${n * t}$`],
        });
      }
      for (;;) {
        const ad = r.int(2, 6);
        const db = r.int(2, 8);
        const ab = ad + db;
        const ae = r.int(2, 9);
        const ac = (ad * ab) / ae;
        if (!isInt(ac) || ae === ad || ac <= ae || ac > 1.6 * ab || ac < 0.6 * ab) continue;
        const ec = ac - ae;
        return numQ({
          text: `$ABC$ üçgeninde $D \\in [AB]$, $E \\in [AC]$ ve $m(\\widehat{ADE}) = m(\\widehat{ACB})$. $|AD| = ${ad}$, $|DB| = ${db}$, $|AE| = ${ae}$ ise $|EC|$ kaçtır?`,
          viz: nestViz(ad, ab, ae, ac, [{ s: 'AD', label: `${ad}` }, { s: 'DB', label: `${db}` }, { s: 'AE', label: `${ae}` }, { s: 'EC', label: '?' }], [{ a: 'ADE', tone: 'info' }, { a: 'ACB', tone: 'info' }]),
          ans: ec,
          wrong: [(ae * db) / ad, ac, (ae * ab) / ad - ae, db].filter((w) => isInt(w) && w > 0),
          sol: ['$\\widehat{A}$ ortak, $\\widehat{ADE} = \\widehat{ACB}$: AA ile $ADE \\sim ACB$', 'Eşleşme: $D \\leftrightarrow C$, $E \\leftrightarrow B$. $\\frac{|AD|}{|AC|} = \\frac{|AE|}{|AB|}$', `$\\frac{${ad}}{|AC|} = \\frac{${ae}}{${ab}}$, yani $|AC| = ${ac}$`, `$|EC| = ${ac} - ${ae} = ${ec}$`],
        });
      }
    },
    // perimeter and area ratios
    (r, lv) => {
      const [m, n] = r.pick(RATIOS.filter(([a, b]) => a < b));
      if (lv === 1)
        return fracQ({
          text: `İki benzer üçgenin karşılıklı kenarları oranı $${fr(m, n)}$${ek(n, 'dir')}. Bu üçgenlerin alanları oranı kaçtır?`,
          ans: [m * m, n * n],
          wrong: [
            [m, n],
            [2 * m, 2 * n + 1],
            [m * m * m, n * n * n],
            [n * n, m * m],
          ],
          sol: ['Alanlar oranı, benzerlik oranının karesidir.', `$\\left(${fr(m, n)}\\right)^2 = ${fr(m * m, n * n)}$`],
        });
      if (lv === 2) {
        const t = r.int(2, 6);
        return numQ({
          text: `İki benzer üçgenin alanları $${m * m * t}$ ve $${n * n * t}$ birimkaredir. Küçük üçgenin çevresi $${m * t * 2}$ ise büyük üçgenin çevresi kaçtır?`,
          ans: n * t * 2,
          wrong: [(2 * m * t * n * n) / (m * m), 2 * m * t + (n - m) * t, 2 * m * t + (n * n - m * m) * t, m * t * 2 * n].filter((w) => isInt(w) && w > 0),
          sol: [`Alanlar oranı $\\frac{${m * m * t}}{${n * n * t}} = ${fr(m * m, n * n)}$, yani $k^2 = ${fr(m * m, n * n)}$`, `$k = ${fr(m, n)}$: çevreler oranı da $${fr(m, n)}$`, `Büyük çevre: $${2 * m * t} \\cdot ${fr(n, m)} = ${2 * n * t}$`],
        });
      }
      const p = m;
      const q = n - m;
      const u = r.int(1, 4);
      const small = p * p * u;
      const rest = (n * n - m * m) * u;
      return numQ({
        text: `$ABC$ üçgeninde $[DE] \\parallel [BC]$, $|AD| = ${p}$, $|DB| = ${q}$. $A(ADE) = ${small}$ ise $DBCE$ dörtgeninin alanı kaçtır?`,
        viz: parViz(6, 5, 4.5, p / n, [{ s: 'AD', label: `${p}` }, { s: 'DB', label: `${q}` }], { fill: true }),
        ans: rest,
        wrong: [n * n * u, (small * n) / p - small, (small * q * q) / (p * p), (small * q) / p].filter((w) => isInt(w) && w > 0),
        sol: ['$[DE] \\parallel [BC]$: yöndeş açılar eşit, AA ile $ADE \\sim ABC$', `$k = \\frac{|AD|}{|AB|} = \\frac{${p}}{${n}}$, alan oranı $${fr(p * p, n * n)}$`, `$A(ABC) = ${small} \\cdot ${fr(n * n, p * p)} = ${n * n * u}$`, `$A(DBCE) = ${n * n * u} - ${small} = ${rest}$`],
      });
    },
    // shadows, mirrors, lamps
    (r, lv) => {
      const [name, nameIn] = r.pick([
        ['Ali', "Ali'nin"],
        ['Ece', "Ece'nin"],
        ['Can', "Can'ın"],
        ['Elif', "Elif'in"],
        ['Mert', "Mert'in"],
        ['Zeynep', "Zeynep'in"],
      ] as const);
      if (lv === 1) {
        const h = r.int(1, 3);
        const s = r.int(2, 5);
        const k = r.int(3, 8);
        return numQ({
          text: `Boyu $${h}$ m olan bir çubuğun gölgesi $${s}$ m. Aynı anda bir ağacın gölgesi $${s * k}$ m ise ağacın boyu kaç metredir?`,
          viz: { t: 'geo', pts: { A: [0, 0], B: [0, h * k], C: [s * k, 0], K: [s * k - s, 0], L: [s * k - s, h] }, segs: [{ s: 'AB', label: '?' }, { s: 'AC', label: `${s * k} m` }, { s: 'KL', label: `${h} m` }, { s: 'BC', dash: true }], rights: ['BAC', 'LKC'], hide: ['A', 'B', 'C', 'K', 'L'] },
          ans: h * k,
          wrong: [s * k - s + h, (s * s * k) / h, s * k, h + k].filter((w) => isInt(w) && w > 0),
          unit: 'm',
          sol: ['Güneş ışınları paralel: iki dik üçgen AA ile benzer.', `$\\frac{x}{${s * k}} = \\frac{${h}}{${s}}$`, `$x = ${h * k}$ m`],
        });
      }
      if (lv === 2) {
        const h = r.pick([1.5, 1.6, 1.8]);
        const d1 = r.int(2, 4);
        const k = r.int(3, 8);
        const d2 = d1 * k;
        return numQ({
          text: `${name}, yerdeki bir aynaya $${d1}$ m uzakta duruyor ve gözü yerden $${tex(h)}$ m yukarıda. Aynanın öbür yanında, aynaya $${d2}$ m uzaktaki direğin tepesini aynada görüyor. Direk kaç metredir? (Işık aynaya geldiği açıyla yansır.)`,
          viz: { t: 'geo', pts: { G: [0, h], K: [0, 0], M: [d1, 0], T: [d1 + d2, h * k], N: [d1 + d2, 0] }, segs: ['GK', 'KN', { s: 'GM', dash: true }, { s: 'MT', dash: true }, { s: 'NT', label: '?' }, { s: 'KM', label: `${d1}` }, { s: 'MN', label: `${d2}` }], rights: ['GKM', 'TNM'], hide: ['K', 'N'], note: 'Şekil ölçekli değildir.' },
          ans: h * k,
          wrong: [(d1 * d2) / h, h + d2 - d1, h * k + h, d2 / h].filter((w) => isInt(w * 100) && w > 0),
          unit: 'm',
          sol: ['Geliş ve yansıma açıları eşit; dik açılar da eşit: AA ile iki üçgen benzer.', `$\\frac{x}{${tex(h)}} = \\frac{${d2}}{${d1}} = ${k}$`, `$x = ${tex(h)} \\cdot ${k} = ${tex(h * k)}$ m`],
        });
      }
      const [H, h, dv] = r.pick([
        [4.5, 1.5, 2],
        [6, 1.5, 3],
        [4.8, 1.6, 2],
        [6.4, 1.6, 3],
        [5.4, 1.8, 2],
        [7.2, 1.8, 3],
      ] as const);
      const t = r.int(1, 4);
      const d = dv * t;
      return numQ({
        text: `Bir sokak lambası $${tex(H)}$ m yüksekliğinde. Boyu $${tex(h)}$ m olan ${name}, lambanın dibinden $${d}$ m uzakta duruyor. ${nameIn} gölgesi kaç metredir?`,
        viz: { t: 'geo', pts: { L: [0, H], O: [0, 0], K: [d, 0], T: [d, h], S: [d + t, 0] }, segs: [{ s: 'LO', label: `${tex(H)} m` }, { s: 'KT', label: `${tex(h)} m` }, { s: 'OK', label: `${d} m` }, { s: 'KS', label: '?' }, { s: 'LS', dash: true }], rights: ['LOK', 'TKS'], hide: ['O', 'K'] },
        ans: t,
        wrong: [(h * d) / H, (d * h) / (H + h), d / dv + 1, d - t].filter((w) => isInt(w * 100) && w > 0),
        unit: 'm',
        sol: ['Lamba, kişinin başı ve gölgenin ucu aynı doğruda: iki dik üçgen benzer.', `Gölge $x$ olsun: $\\frac{${tex(h)}}{${tex(H)}} = \\frac{x}{x + ${d}}$`, `$${tex(H)}x = ${tex(h)}x + ${tex(h * d)}$, yani $${tex(H - h)}x = ${tex(h * d)}$`, `$x = ${t}$ m`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Thales
/** three parallel lines d1, d2, d3 cut by two lines: A, B, C on the left, D, E, F on the right */
const threeViz = (ratio: number, segs: Geo['segs'], note = 'Şekil ölçekli değildir.'): Geo => {
  const y1 = 2;
  const y2 = y1 + 2 * ratio;
  return {
    t: 'geo',
    pts: { A: [0, 0], B: [0.6, y1], C: pt(0.6 + 0.3 * 2 * ratio, y2), D: [6, 0], E: [5, y1], F: pt(5 - 0.5 * 2 * ratio, y2), K: [-1.5, 0], L: [8, 0], M: [-1.5, y1], N: [8, y1], R: [-1.5, y2], S: [8, y2] },
    lines: [{ l: 'KL', tone: 'dim' }, { l: 'MN', tone: 'dim' }, { l: 'RS', tone: 'dim' }],
    segs: [{ s: 'AC', tone: 'info' }, { s: 'DF', tone: 'info' }, ...(segs ?? [])],
    texts: [
      { at: [-1.2, 0.35], s: 'd₁' },
      { at: [-1.2, y1 + 0.35], s: 'd₂' },
      { at: [-1.2, y2 + 0.35], s: 'd₃' },
    ],
    hide: ['K', 'L', 'M', 'N', 'R', 'S'],
    note,
  };
};

const thales: Lesson = {
  id: 'geo-thales',
  goal: 'Temel orantı teoremini, paralel doğruların kesenlerde oluşturduğu oranları ve orta taban özelliğini kullanarak uzunluk bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir tahtayı cetvelin bölmelerine bakmadan tam $3$ eş parçaya ayırmak istiyorsun.\n\nUcundan eğik bir çizgi çek, üzerine pergelle $3$ eş adım at. Son adımı tahtanın öbür ucuna bağla ve ona paralel çizgiler çiz. Tahta neden eş parçalara bölünür?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [6, 0], P: [1.2, 1.2], Q: [2.4, 2.4], R: [3.6, 3.6], X: [2, 0], Y: [4, 0] }, segs: ['AB', { s: 'AR', dash: true }, { s: 'RB', tone: 'info' }, { s: 'QY', tone: 'info', dash: true }, { s: 'PX', tone: 'info', dash: true }, { s: 'AP', tick: 1 }, { s: 'PQ', tick: 1 }, { s: 'QR', tick: 1 }], hide: ['P', 'Q', 'R'] },
    },
    {
      k: 'explain',
      text: '$ABC$ üçgeninde $[DE] \\parallel [BC]$ olsun. Yöndeş açılar eşittir: $\\widehat{ADE} = \\widehat{ABC}$. AA ile $ADE \\sim ABC$.\n\nSürgüyle $[DE]$\'yi kaydır. $\\frac{|AD|}{|AB|}$ ile $\\frac{|AE|}{|AC|}$ hep aynı kalır. Buradan $\\frac{|AD|}{|DB|} = \\frac{|AE|}{|EC|}$ de çıkar.',
      viz: {
        t: 'dyn',
        param: { label: '|AD| : |AB|', min: 0.2, max: 0.8, step: 0.1, value: 0.4 },
        view: (v) => parViz(6, 5, 4.5, v),
        caption: (v) => `$\\frac{|AD|}{|AB|} = \\frac{|AE|}{|AC|} = \\frac{|DE|}{|BC|} = ${tex(Math.round(v * 10) / 10)}$`,
      },
      rule: 'Temel orantı teoremi: $[DE] \\parallel [BC]$ ise $\\frac{|AD|}{|DB|} = \\frac{|AE|}{|EC|}$ ve $\\frac{|AD|}{|AB|} = \\frac{|AE|}{|AC|} = \\frac{|DE|}{|BC|}$.',
    },
    {
      k: 'quiz',
      text: '$[DE] \\parallel [BC]$. $|AD| = 4$, $|DB| = 6$, $|AE| = 6$ ise $|EC|$ kaçtır?',
      viz: parViz(8, 7.5, 6.7, 0.4, [{ s: 'AD', label: '4' }, { s: 'DB', label: '6' }, { s: 'AE', label: '6' }, { s: 'EC', label: '?' }], { note: 'Şekil ölçekli değildir.' }),
      options: ['$4$', '$8$', '$9$', '$15$', '$10$'],
      answer: 2,
      why: '$\\frac{|AD|}{|DB|} = \\frac{|AE|}{|EC|}$: $\\frac{4}{6} = \\frac{6}{x}$, yani $4x = 36$ ve $x = 9$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$|DE|$\'yi bulurken parçaları değil **bütünü** kullan: $\\frac{|DE|}{|BC|} = \\frac{|AD|}{|AB|}$.\n\n$\\frac{|DE|}{|BC|} = \\frac{|AD|}{|DB|}$ yazmak en sık hatadır. $[DE]$ küçük üçgenin kenarı, $[BC]$ büyük üçgenin kenarıdır; $[DB]$ hiçbir üçgenin kenarı değildir.',
      viz: parViz(6, 5, 4.5, 0.4, [{ s: 'AD', label: '2k' }, { s: 'DB', label: '3k' }, { s: 'DE', label: '?' }]),
      rule: 'Paralel kesitin uzunluğu: $\\frac{|DE|}{|BC|} = \\frac{|AD|}{|AB|}$ (parça değil, bütün kenar).',
    },
    {
      k: 'example',
      text: '$[DE] \\parallel [BC]$. $|AD| = 3$, $|DB| = 6$, $|BC| = 12$. $|DE|$ kaçtır?',
      viz: parViz(12, 10, 9, 1 / 3, [{ s: 'AD', label: '3' }, { s: 'DB', label: '6' }, { s: 'BC', label: '12' }, { s: 'DE', label: '?' }]),
      lines: ['$|AB| = 3 + 6 = 9$', 'Oran: $\\frac{|DE|}{|BC|} = \\frac{|AD|}{|AB|} = \\frac{3}{9} = \\frac{1}{3}$', '$|DE| = \\frac{12}{3} = 4$', 'Tuzak: $\\frac{3}{6}$ kullanan $6$ bulur.'],
    },
    {
      k: 'input',
      text: '$[DE] \\parallel [BC]$. $|AE| = 5$, $|EC| = 10$, $|DE| = 7$ ise $|BC|$ kaçtır?',
      viz: parViz(7.5, 6, 5.5, 1 / 3, [{ s: 'AE', label: '5' }, { s: 'EC', label: '10' }, { s: 'DE', label: '7' }, { s: 'BC', label: '?' }], { note: 'Şekil ölçekli değildir.' }),
      answer: 21,
      hints: ['Bütün kenar: $|AC| = 5 + 10 = 15$', '$\\frac{|DE|}{|BC|} = \\frac{|AE|}{|AC|} = \\frac{5}{15}$'],
      solution: '$\\frac{7}{|BC|} = \\frac{5}{15} = \\frac{1}{3}$, yani $|BC| = 21$.',
    },
    {
      k: 'explain',
      text: 'Birbirine paralel üç doğruyu iki doğru kessin. Paraleller, iki kesen üzerinde **aynı oranda** parçalar ayırır: $\\frac{|AB|}{|BC|} = \\frac{|DE|}{|EF|}$.\n\nNeden? $D$\'den $AC$\'ye paralel çiz; şekil paralelkenarlara ve temel orantı teoremindeki üçgene ayrılır.',
      viz: threeViz(1.5, [{ s: 'AB', label: 'a' }, { s: 'BC', label: 'b' }, { s: 'DE', label: 'c' }, { s: 'EF', label: 'd' }]),
      rule: '$d_1 \\parallel d_2 \\parallel d_3$ ve iki kesen varsa: $\\frac{|AB|}{|BC|} = \\frac{|DE|}{|EF|}$.',
    },
    {
      k: 'explain',
      text: '$D$ ve $E$, $[AB]$ ile $[AC]$\'nin **orta noktaları** olsun. Oran $\\frac{1}{2}$ olduğu için $[DE] \\parallel [BC]$ ve $|DE| = \\frac{|BC|}{2}$. $[DE]$\'ye **orta taban** denir.\n\nTersi de doğrudur: bir kenarın orta noktasından öbür kenara paralel çizilen doğru, üçüncü kenarı da ortalar.',
      viz: parViz(6, 5, 4.5, 0.5, [{ s: 'AD', tick: 1 }, { s: 'DB', tick: 1 }, { s: 'AE', tick: 2 }, { s: 'EC', tick: 2 }, { s: 'DE', label: 'a/2' }, { s: 'BC', label: 'a' }]),
      rule: 'Orta taban: iki kenarın orta noktalarını birleştiren doğru parçası üçüncü kenara paraleldir ve onun yarısıdır.',
    },
    {
      k: 'quiz',
      text: 'Kenarları $8$, $10$ ve $12$ olan bir üçgenin kenarlarının orta noktaları birleştiriliyor. Oluşan üçgenin çevresi kaçtır?',
      viz: (() => {
        const { A, B, C } = tri(12, 10, 8);
        return { t: 'geo', pts: { A, B, C, D: mid(A, B), E: mid(A, C), F: mid(B, C) }, polys: ['ABC', { p: 'DEF', fill: 'acc' }], segs: [{ s: 'AB', label: '8' }, { s: 'CA', label: '10' }, { s: 'BC', label: '12' }] } satisfies Geo;
      })(),
      options: ['$30$', '$7{,}5$', '$10$', '$15$', '$20$'],
      answer: 3,
      why: 'Her orta taban karşısındaki kenarın yarısıdır: $4$, $5$, $6$. Çevre $4 + 5 + 6 = 15$, yani büyük çevrenin yarısı.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 600 dolayı',
      who: 'Thales',
      text: 'Milet\'te (bugün Aydın) yaşayan Thales, geometride bir bilginin **neden** doğru olduğunu gösteren ilk kişi sayılır. Paralel ışınlar ve gölgelerle uzunluk ölçtüğü anlatılır.\n\nTürkiye\'deki kitaplarda temel orantı teoremine bu yüzden **Thales teoremi** de denir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Marangoz, bir tahtayı cetvelsiz eş parçalara paralel çizgilerle böler.\n- Bir yokuşun eğimi her yerde aynıysa, yolun yarısında yüksekliğin de yarısına çıkarsın.\n- Merdiven basamakları paralel olduğu için korkuluk direkleri eşit aralıklarla dizilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $[DE] \\parallel [BC]$: $\\frac{|AD|}{|DB|} = \\frac{|AE|}{|EC|}$ ve $\\frac{|DE|}{|BC|} = \\frac{|AD|}{|AB|}$.\n- Paralel doğrular kesenleri aynı oranda böler.\n- Orta taban üçüncü kenara paralel ve onun yarısıdır.\n\nKarıştırma: $|DE|$ için oran **bütün** kenarla kurulur, parça ile değil.',
    },
  ],
  gens: [
    // basic proportionality
    (r, lv) => {
      const [p, q] = r.pick(RATIOS);
      const t = r.int(1, 3);
      const u = r.int(1, 3);
      const ab = (p + q) * t;
      const ac = (p + q) * u;
      const bc = third(r, ab, ac);
      const tt = p / (p + q);
      if (lv === 1)
        return numQ({
          text: `$ABC$ üçgeninde $[DE] \\parallel [BC]$. $|AD| = ${p * t}$, $|DB| = ${q * t}$, $|AE| = ${p * u}$ ise $|EC|$ kaçtır?`,
          viz: parViz(bc, ac, ab, tt, [{ s: 'AD', label: `${p * t}` }, { s: 'DB', label: `${q * t}` }, { s: 'AE', label: `${p * u}` }, { s: 'EC', label: '?' }]),
          ans: q * u,
          wrong: [(p * u * p) / q, p * u + (q - p) * t, ac, q * t].filter((w) => isInt(w) && w > 0),
          sol: ['$\\frac{|AD|}{|DB|} = \\frac{|AE|}{|EC|}$', `$\\frac{${p * t}}{${q * t}} = \\frac{${p * u}}{x}$`, `$x = ${q * u}$`],
        });
      if (lv === 2) {
        const w = r.int(1, 3);
        const bc2 = (p + q) * w;
        const ab2 = (p + q) * r.int(1, 3);
        const ac2 = third(r, ab2, bc2);
        const k2 = ab2 / (p + q);
        return numQ({
          text: `$ABC$ üçgeninde $[DE] \\parallel [BC]$. $|AD| = ${p * k2}$, $|DB| = ${q * k2}$, $|BC| = ${bc2}$ ise $|DE|$ kaçtır?`,
          viz: parViz(bc2, ac2, ab2, tt, [{ s: 'AD', label: `${p * k2}` }, { s: 'DB', label: `${q * k2}` }, { s: 'BC', label: `${bc2}` }, { s: 'DE', label: '?' }]),
          ans: p * w,
          wrong: [(bc2 * p) / q, q * w, bc2 / 2, bc2 - p * k2].filter((x) => isInt(x) && x > 0),
          sol: [`$|AB| = ${p * k2} + ${q * k2} = ${ab2}$`, `$\\frac{|DE|}{|BC|} = \\frac{|AD|}{|AB|} = ${fr(p, p + q)}$`, `$|DE| = ${bc2} \\cdot ${fr(p, p + q)} = ${p * w}$`],
        });
      }
      for (;;) {
        const m = r.int(2, 8);
        const n = r.int(m + 1, 12);
        const k = r.int(1, 6);
        const x = (m * k) / (n - m);
        if (!isInt(x) || x > 12 || x < 2) continue;
        return numQ({
          text: `$ABC$ üçgeninde $[DE] \\parallel [BC]$. $|AD| = x$, $|DB| = x + ${k}$, $|AE| = ${m}$, $|EC| = ${n}$ ise $|AB|$ kaçtır?`,
          viz: parViz(6, 5, 4.5, m / (m + n), [{ s: 'AD', label: 'x' }, { s: 'DB', label: `x+${k}` }, { s: 'AE', label: `${m}` }, { s: 'EC', label: `${n}` }], { note: 'Şekil ölçekli değildir.' }),
          ans: 2 * x + k,
          wrong: [x, x + k, m + n, 2 * x].filter((w) => w > 0),
          sol: [`$\\frac{x}{x + ${k}} = \\frac{${m}}{${n}}$`, `$${n}x = ${m}x + ${m * k}$, yani $${n - m}x = ${m * k}$`, `$x = ${x}$`, `$|AB| = x + (x + ${k}) = ${2 * x + k}$`],
        });
      }
    },
    // parallel lines and two transversals
    (r, lv) => {
      const [p, q] = r.pick(RATIOS);
      const t = r.int(1, 4);
      const u = r.int(1, 4);
      if (lv === 1)
        return numQ({
          text: `$d_1 \\parallel d_2 \\parallel d_3$. Soldaki kesende $|AB| = ${p * t}$, $|BC| = ${q * t}$; sağdakinde $|DE| = ${p * u}$ ise $|EF|$ kaçtır?`,
          viz: threeViz(q / p, [{ s: 'AB', label: `${p * t}` }, { s: 'BC', label: `${q * t}` }, { s: 'DE', label: `${p * u}` }, { s: 'EF', label: '?' }]),
          ans: q * u,
          wrong: [(p * u * p) / q, p * u + (q - p) * t, q * t, (p + q) * u].filter((w) => isInt(w) && w > 0),
          sol: ['$\\frac{|AB|}{|BC|} = \\frac{|DE|}{|EF|}$', `$\\frac{${p * t}}{${q * t}} = \\frac{${p * u}}{x}$`, `$x = ${q * u}$`],
        });
      if (lv === 2) {
        const x0 = r.int(2, 6);
        const ab = 2 * x0 - 1;
        const s = r.int(1, 3);
        return numQ({
          text: `$d_1 \\parallel d_2 \\parallel d_3$. $|AB| = 2x - 1$, $|BC| = ${ab * s}$, $|DE| = ${p}$, $|EF| = ${p * s}$ ise $x$ kaçtır?`,
          viz: threeViz(s, [{ s: 'AB', label: '2x−1' }, { s: 'BC', label: `${ab * s}` }, { s: 'DE', label: `${p}` }, { s: 'EF', label: `${p * s}` }]),
          ans: x0,
          wrong: [ab, x0 + 1, ab * s, (ab + 1) / 2 + s].filter((w) => isInt(w) && w > 0),
          sol: [`$\\frac{2x - 1}{${ab * s}} = \\frac{${p}}{${p * s}}${p > 1 ? ` = ${fr(1, s)}` : ''}$`, `$2x - 1 = ${ab}$`, `$x = ${x0}$`],
        });
      }
      const ac = (p + q) * t;
      return numQ({
        text: `$d_1 \\parallel d_2 \\parallel d_3$. $|AC| = ${ac}$, $|DE| = ${p * u}$, $|EF| = ${q * u}$ ise $|AB|$ kaçtır? ($B$, $[AC]$ üzerinde.)`,
        viz: threeViz(q / p, [{ s: 'AB', label: '?' }, { s: 'DE', label: `${p * u}` }, { s: 'EF', label: `${q * u}` }, { s: 'AC', label: `${ac}`, tone: 'info' }]),
        ans: p * t,
        wrong: [q * t, (ac * p) / q, ac - p * u, ac / 2].filter((w) => isInt(w) && w > 0 && w < ac),
        sol: [`$\\frac{|AB|}{|BC|} = \\frac{${p * u}}{${q * u}} = ${fr(p, q)}$`, `$|AB| = ${p}k$, $|BC| = ${q}k$: $${p + q}k = ${ac}$, $k = ${t}$`, `$|AB| = ${p * t}$`],
      });
    },
    // midline
    (r, lv) => {
      if (lv === 1) {
        const bc = 2 * r.int(3, 15);
        const ab = third(r, bc, bc);
        const ac = third(r, bc, ab);
        return numQ({
          text: `$ABC$ üçgeninde $D$ ve $E$, $[AB]$ ile $[AC]$\'nin orta noktalarıdır. $|BC| = ${bc}$ ise $|DE|$ kaçtır?`,
          viz: parViz(bc, ac, ab, 0.5, [{ s: 'AD', tick: 1 }, { s: 'DB', tick: 1 }, { s: 'AE', tick: 2 }, { s: 'EC', tick: 2 }, { s: 'BC', label: `${bc}` }, { s: 'DE', label: '?' }]),
          ans: bc / 2,
          wrong: [bc, 2 * bc, bc / 4, bc / 3].filter((w) => isInt(w)),
          sol: ['$[DE]$ orta tabandır: $[BC]$\'ye paralel ve onun yarısıdır.', `$|DE| = \\frac{${bc}}{2} = ${bc / 2}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(4, 14);
        const b = r.int(4, 14);
        const c = third(r, a, b);
        const per = a + b + c;
        return numQ({
          text: `Kenarları $${a}$, $${b}$ ve $${c}$ olan bir üçgende kenarların orta noktaları birleştiriliyor. Oluşan küçük üçgenin çevresi kaçtır?`,
          viz: (() => {
            const T = tri(c, b, a);
            return { t: 'geo', pts: { ...T, D: mid(T.A, T.B), E: mid(T.A, T.C), F: mid(T.B, T.C) }, polys: ['ABC', { p: 'DEF', fill: 'acc' }] } satisfies Geo;
          })(),
          ans: per / 2,
          wrong: [per, per / 4, per / 3, 2 * per].filter((w) => isInt(w * 10)),
          sol: ['Her orta taban, karşısındaki kenarın yarısıdır.', `Kenarlar: $${tex(a / 2)}$, $${tex(b / 2)}$, $${tex(c / 2)}$`, `Çevre: $\\frac{${per}}{2} = ${tex(per / 2)}$`],
        });
      }
      const x0 = r.int(2, 7);
      const m = r.int(2, 3);
      const n = r.int(1, m - 1);
      const p = r.int(1, 5);
      const q = (m - n) * x0 + p;
      const half = m * x0 + p;
      return numQ({
        text: `$ABC$ üçgeninde $D$, $[AB]$\'nin orta noktası; $E \\in [AC]$ ve $[DE] \\parallel [BC]$. $|AE| = ${m}x + ${p}$ ve $|EC| = ${n === 1 ? '' : n}x + ${q}$ ise $|AC|$ kaçtır?`,
        viz: parViz(6, 5, 4.5, 0.5, [{ s: 'AD', tick: 1 }, { s: 'DB', tick: 1 }, { s: 'AE', label: `${m}x+${p}` }, { s: 'EC', label: `${n === 1 ? '' : n}x+${q}` }], { note: 'Şekil ölçekli değildir.' }),
        ans: 2 * half,
        wrong: [half, x0, 2 * half + m, half + q - p].filter((w) => w > 0),
        sol: ['Orta noktadan paralel çizilen doğru öbür kenarı da ortalar: $|AE| = |EC|$', `$${m}x + ${p} = ${n === 1 ? '' : n}x + ${q}$, yani $x = ${x0}$`, `$|AE| = ${half}$`, `$|AC| = 2 \\cdot ${half} = ${2 * half}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Üçgenin alanı
/** whole-number triangles that a height splits into two right triangles: base, |AB|, |AC|, h, |BH| */
const SPLIT: [number, number, number, number, number][] = [
  [14, 13, 15, 12, 5],
  [6, 5, 5, 4, 3],
  [12, 10, 10, 8, 6],
  [10, 13, 13, 12, 5],
  [21, 10, 17, 8, 6],
  [21, 13, 20, 12, 5],
  [28, 17, 25, 15, 8],
  [15, 13, 14, 12, 5],
];
/** triangle with base BC on the x axis, A above at height h, foot H */
const baseViz = (bh: number, a: number, h: number, segs: Geo['segs'] = [], fill = true): Geo => {
  const A: P = [bh, h];
  const H: P = [bh, 0];
  return { t: 'geo', pts: { A, B: [0, 0], C: [a, 0], H }, polys: [fill ? { p: 'ABC', fill: 'acc' } : 'ABC'], segs: [{ s: 'AH', dash: true }, ...(segs ?? [])], rights: ['AHC'], ...(bh < 0 ? { segs: [{ s: 'AH', dash: true }, { s: 'HB', dash: true }, ...(segs ?? [])], rights: ['AHB'] } : {}) };
};

const ucgenAlan: Lesson = {
  id: 'geo-ucgen-alan',
  goal: 'Üçgenin alanını taban ve yükseklikle hesaplayabilir, aynı taban veya aynı yükseklikteki üçgenlerin alanlarını karşılaştırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Üçgen biçiminde bir arsanın alanını bulacaksın. Dikdörtgenin alanını biliyorsun: en çarpı boy.\n\nÜçgen bir dikdörtgenin içine nasıl yerleşir? Dikdörtgenin ne kadarını kaplar?',
      viz: { t: 'geo', pts: { A: [2, 4], B: [0, 0], C: [6, 0], K: [0, 4], L: [6, 4] }, polys: [{ p: 'BCLK', dash: true }, { p: 'ABC', fill: 'acc' }], hide: ['K', 'L'] },
    },
    {
      k: 'explain',
      text: 'Bir dikdörtgeni köşegeniyle kes: iki **eş** dik üçgen çıkar (KKK). Her biri dikdörtgenin yarısıdır.\n\nDik kenarları $a$ ve $b$ olan dik üçgenin alanı bu yüzden $\\frac{a \\cdot b}{2}$ olur.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [0, 3], C: [5, 0], K: [5, 3] }, polys: [{ p: 'ABC', fill: 'acc' }, { p: 'BKC', dash: true }], segs: [{ s: 'AB', label: 'b' }, { s: 'CA', label: 'a' }], rights: ['BAC'], hide: ['K'] },
      rule: 'Dik üçgenin alanı, dik kenarların çarpımının yarısıdır: $\\frac{a \\cdot b}{2}$.',
    },
    {
      k: 'explain',
      text: 'Herhangi bir üçgende $A$\'dan tabana yükseklik in. Üçgen iki dik üçgene ayrılır; ikisi de kendi dikdörtgeninin yarısıdır. Toplam: $\\frac{\\text{taban} \\cdot \\text{yükseklik}}{2}$.\n\nSürgüyle $A$\'yı tabana paralel kaydır: taban ve yükseklik değişmez, alan da değişmez.',
      viz: {
        t: 'dyn',
        param: { label: 'A noktasının yeri', min: -2, max: 8, value: 2 },
        view: (v) => baseViz(v, 6, 4, [{ s: 'BC', label: '6' }, { s: 'AH', label: '4', dash: true }]),
        caption: () => 'Alan $= \\frac{6 \\cdot 4}{2} = 12$ her konumda.',
      },
      rule: 'Üçgenin alanı $\\frac{\\text{taban} \\cdot \\text{yükseklik}}{2}$. Tabanı ve yüksekliği aynı olan üçgenlerin alanları eşittir.',
    },
    {
      k: 'quiz',
      text: 'Tabanı $10$ cm, bu tabana ait yüksekliği $6$ cm olan üçgenin alanı kaç cm²\'dir?',
      viz: baseViz(3, 10, 6, [{ s: 'BC', label: '10' }, { s: 'AH', label: '6', dash: true }]),
      options: ['$60$', '$16$', '$30$', '$15$', '$32$'],
      answer: 2,
      why: '$\\frac{10 \\cdot 6}{2} = 30$. $60$ diyen ikiye bölmeyi unutmuştur.',
    },
    {
      k: 'example',
      text: '$ABC$ dik üçgeninde $A$ dik, $|AB| = 6$, $|AC| = 8$. Alanı ve hipotenüse ait yüksekliği bul.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [0, 6], C: [8, 0], H: foot([0, 0], [0, 6], [8, 0]) }, polys: ['ABC'], segs: [{ s: 'AB', label: '6' }, { s: 'CA', label: '8' }, { s: 'AH', label: '?', dash: true }], rights: ['BAC', 'AHC'] },
      lines: ['Dik kenarlar birbirinin yüksekliği: Alan $= \\frac{6 \\cdot 8}{2} = 24$', 'Pisagor: $|BC| = \\sqrt{36 + 64} = 10$', 'Aynı alanı hipotenüsle yaz: $\\frac{10 \\cdot h}{2} = 24$', '$h = 4{,}8$'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Geniş açılı üçgende yükseklik tabanın **dışına**, uzantısına düşer. Formül yine çalışır: taban $[BC]$, yükseklik $|AH|$.\n\nTabana $|BH|$\'yi ekleme: $[HB]$ üçgenin kenarı değildir. Alan $\\frac{|BC| \\cdot |AH|}{2}$ olur.',
      viz: baseViz(-2, 5, 3.5, [{ s: 'BC', label: 'taban' }, { s: 'AH', label: 'h', dash: true }]),
    },
    {
      k: 'input',
      text: '$B$ açısı geniştir. $|BC| = 7$ ve $A$\'dan $BC$ doğrusuna inen dikmenin uzunluğu $6$. $A(ABC)$ kaçtır?',
      viz: baseViz(-2.5, 7, 6, [{ s: 'BC', label: '7' }, { s: 'AH', label: '6', dash: true }]),
      answer: 21,
      hints: ['Taban $[BC]$, yükseklik $[AH]$; $H$ dışarıda olsa da formül aynı.', '$\\frac{7 \\cdot 6}{2}$'],
      solution: '$A(ABC) = \\frac{7 \\cdot 6}{2} = 21$.',
    },
    {
      k: 'explain',
      text: '$D$, $[BC]$ üzerinde olsun. $ABD$ ile $ADC$ üçgenlerinin yüksekliği aynıdır: $A$\'dan $BC$\'ye inen $h$.\n\nAlanlar $\\frac{|BD| \\cdot h}{2}$ ve $\\frac{|DC| \\cdot h}{2}$. Oranlarında $h$ sadeleşir: alanlar oranı **tabanlar oranına** eşittir.',
      viz: { t: 'geo', pts: { A: [2, 4], B: [0, 0], C: [7.5, 0], D: [3, 0], H: [2, 0] }, polys: [{ p: 'ABD', fill: 'acc' }, { p: 'ADC', fill: 'info' }], segs: [{ s: 'AH', dash: true, label: 'h' }, { s: 'BD', label: '2' }, { s: 'DC', label: '3' }], rights: ['AHC'] },
      rule: 'Yükseklikleri eşit üçgenlerin alanları oranı, tabanları oranına eşittir.',
    },
    {
      k: 'quiz',
      text: '$D \\in [BC]$, $|BD| = 4$, $|DC| = 6$ ve $A(ABD) = 10$. $A(ADC)$ kaçtır?',
      viz: { t: 'geo', pts: { A: [2, 4], B: [0, 0], C: [7.5, 0], D: [3, 0] }, polys: [{ p: 'ABD', fill: 'acc' }, 'ADC'], segs: [{ s: 'BD', label: '4' }, { s: 'DC', label: '6' }], texts: [{ at: [1.7, 1.2], s: '10' }, { at: [4.2, 1.2], s: '?' }] },
      options: ['$12$', '$6$', '$25$', '$15$', '$20$'],
      answer: 3,
      why: 'Yükseklik ortak: $\\frac{A(ADC)}{10} = \\frac{6}{4}$, yani $A(ADC) = 15$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Mısırlılar Nil taşkınından sonra tarlaların sınırlarını yeniden ölçerdi; üçgen tarlaların alanını da hesaplıyorlardı.\n\nÖklid, *Elementler*\'in 1. kitabında bunun nedenini gösterdi: aynı taban üzerinde ve aynı paraleller arasındaki paralelkenar, üçgenin iki katıdır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Tapu kayıtlarında arsalar üçgenlere bölünüp alanları toplanır.\n- Bilgisayar oyunlarında 3B modeller binlerce küçük üçgenden oluşur.\n- Çatı kaplamasında üçgen yüzeylerin alanı malzeme miktarını belirler.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Alan $= \\frac{\\text{taban} \\cdot \\text{yükseklik}}{2}$; dik üçgende $\\frac{a \\cdot b}{2}$.\n- Taban ve yükseklik aynıysa alan aynıdır.\n- Aynı yükseklikte alanlar oranı = taban oranı.\n\nKarıştırma: yükseklik tabana **dik** ölçülür; eğik kenar yükseklik değildir.',
    },
  ],
  gens: [
    // area from base and height
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(3, 16);
        const h = r.int(2, 12);
        const ar = (a * h) / 2;
        return numQ({
          text: `Bir üçgenin bir kenarı $${a}$ cm ve bu kenara ait yüksekliği $${h}$ cm. Alanı kaç cm²\'dir?`,
          viz: baseViz(r.int(1, a - 1), a, h, [{ s: 'BC', label: `${a}` }, { s: 'AH', label: `${h}`, dash: true }]),
          ans: ar,
          wrong: [a * h, a + h, (a + h) / 2, ar + a].filter((w) => isInt(w * 10)),
          sol: ['Alan $= \\frac{\\text{taban} \\cdot \\text{yükseklik}}{2}$', `$\\frac{${a} \\cdot ${h}}{2} = ${tex(ar)}$`],
        });
      }
      if (lv === 2) {
        const [x, y, z] = r.pick([
          [3, 4, 5],
          [6, 8, 10],
          [5, 12, 13],
          [9, 12, 15],
          [8, 15, 17],
          [7, 24, 25],
        ] as const);
        return numQ({
          text: `$ABC$ dik üçgeninde $A$ açısı dik, $|BC| = ${z}$ ve $|AB| = ${x}$. $A(ABC)$ kaçtır?`,
          viz: { t: 'geo', pts: { A: [0, 0], B: [0, x], C: [y, 0] }, polys: [{ p: 'ABC', fill: 'acc' }], segs: [{ s: 'AB', label: `${x}` }, { s: 'BC', label: `${z}` }], rights: ['BAC'] },
          ans: (x * y) / 2,
          wrong: [(x * z) / 2, x * y, (y * z) / 2, x + y + z].filter((w) => isInt(w * 10)),
          sol: [`Pisagor: $|AC| = \\sqrt{${z * z} - ${x * x}} = ${y}$`, 'Dik kenarlar birbirinin yüksekliği.', `Alan $= \\frac{${x} \\cdot ${y}}{2} = ${tex((x * y) / 2)}$`],
        });
      }
      const [a, c, b, h, bh] = r.pick(SPLIT);
      return numQ({
        text: `$ABC$ üçgeninde $|AB| = ${c}$, $|AC| = ${b}$ ve $|BC| = ${a}$. $A(ABC)$ kaçtır?`,
        viz: baseViz(bh, a, h, [{ s: 'AB', label: `${c}` }, { s: 'CA', label: `${b}` }, { s: 'BC', label: `${a}` }]),
        ans: (a * h) / 2,
        wrong: [a * h, (b * c) / 2, (a * c) / 2, (a + b + c) * 2].filter((w) => isInt(w)),
        sol: [`$A$\'dan yükseklik in: $|BH| = x$, $|HC| = ${a} - x$`, `İki Pisagor: $${c * c} - x^2 = ${b * b} - (${a} - x)^2$`, `Açınca: $${2 * a}x = ${c * c - b * b + a * a}$, yani $x = ${bh}$`, `$h^2 = ${c * c} - ${bh * bh} = ${h * h}$, $h = ${h}$`, `Alan $= \\frac{${a} \\cdot ${h}}{2} = ${(a * h) / 2}$`],
      });
    },
    // same height: areas like bases
    (r, lv) => {
      const [p, q] = r.pick(RATIOS);
      const t = r.int(1, 4);
      const u = r.int(2, 9);
      const viz = (labs: Record<string, string>): Geo => ({ t: 'geo', pts: { A: [2, 4], B: [0, 0], C: [8, 0], D: pt((8 * p) / (p + q), 0) }, polys: [{ p: 'ABD', fill: 'acc' }, 'ADC'], segs: Object.entries(labs).map(([s, label]) => ({ s, label })) });
      if (lv === 1)
        return numQ({
          text: `$D \\in [BC]$, $|BD| = ${p * t}$, $|DC| = ${q * t}$ ve $A(ABD) = ${p * u}$. $A(ADC)$ kaçtır?`,
          viz: viz({ BD: `${p * t}`, DC: `${q * t}` }),
          ans: q * u,
          wrong: [(p * u * p) / q, (p + q) * u, p * u + (q - p) * t, q * t].filter((w) => isInt(w) && w > 0),
          sol: ['$A$\'dan inen yükseklik ortak: alanlar oranı = tabanlar oranı', `$\\frac{A(ADC)}{${p * u}} = \\frac{${q * t}}{${p * t}}$`, `$A(ADC) = ${q * u}$`],
        });
      if (lv === 2)
        return numQ({
          text: `$D \\in [BC]$ ve $\\frac{|BD|}{|DC|} = ${fr(p, q)}$. $A(ABC) = ${(p + q) * u}$ ise $A(ABD)$ kaçtır?`,
          viz: viz({}),
          ans: p * u,
          wrong: [q * u, ((p + q) * u) / 2, ((p + q) * u * p) / q, (p + q) * u - p].filter((w) => isInt(w) && w > 0),
          sol: [`$A(ABD) = ${p}k$, $A(ADC) = ${q}k$`, `$${p + q}k = ${(p + q) * u}$, yani $k = ${u}$`, `$A(ABD) = ${p * u}$`],
        });
      const s = r.int(1, 4);
      const tot = p + q + s;
      return numQ({
        text: `$D$ ve $E$, $[BC]$ üzerinde ($B$, $D$, $E$, $C$ sırasıyla). $|BD| = ${p}$, $|DE| = ${q}$, $|EC| = ${s}$ ve $A(ADE) = ${q * u}$ ise $A(ABC)$ kaçtır?`,
        viz: { t: 'geo', pts: { A: [2.5, 4], B: [0, 0], C: pt((8 * tot) / tot, 0), D: pt((8 * p) / tot, 0), E: pt((8 * (p + q)) / tot, 0) }, polys: ['ABC', { p: 'ADE', fill: 'acc' }], segs: [{ s: 'BD', label: `${p}` }, { s: 'DE', label: `${q}` }, { s: 'EC', label: `${s}` }] },
        ans: tot * u,
        wrong: [(p + s) * u, tot * q * u, q * u + tot, (tot * u) / 2].filter((w) => isInt(w) && w > 0),
        sol: ['Üç üçgenin de yüksekliği aynı: alan tabanla orantılı.', `$|DE| = ${q}$ birime $${q * u}$ alan: birim başına $${u}$`, `$|BC| = ${tot}$: $A(ABC) = ${tot} \\cdot ${u} = ${tot * u}$`],
      });
    },
    // height from area; equilateral triangle
    (r, lv) => {
      if (lv === 3) {
        const k = r.int(1, 6);
        return mcq({
          text: `Yüksekliği $${k === 1 ? '' : k}\\sqrt{3}$ cm olan eşkenar üçgenin alanı kaç cm²\'dir?`,
          viz: { t: 'geo', pts: { A: [2, 3.464], B: [0, 0], C: [4, 0], H: [2, 0] }, polys: [{ p: 'ABC', fill: 'acc' }], segs: [{ s: 'AH', dash: true, label: `${k === 1 ? '' : k}√3` }, { s: 'AB', tick: 1 }, { s: 'AC', tick: 1 }, { s: 'BC', tick: 1 }], rights: ['AHC'] },
          right: `$${radTex(k * k, 3)}$`,
          wrong: [`$${radTex(2 * k * k, 3)}$`, `$${radTex(k * k * 3, 1)}$`, `$${radTex((k * k) / 2, 3)}$`, `$${radTex(4 * k * k, 3)}$`],
          sol: [`Eşkenar üçgende $h = \\frac{a\\sqrt{3}}{2}$: $\\frac{a\\sqrt{3}}{2} = ${k === 1 ? '' : k}\\sqrt{3}$`, `$a = ${2 * k}$`, `Alan $= \\frac{a \\cdot h}{2} = \\frac{${2 * k} \\cdot ${k === 1 ? '' : k}\\sqrt{3}}{2} = ${radTex(k * k, 3)}$`],
        });
      }
      const a = r.int(4, 16);
      const h = r.int(2, 12);
      const S = (a * h) / 2;
      if (lv === 1)
        return numQ({
          text: `Alanı $${tex(S)}$ cm² olan bir üçgenin bir kenarı $${a}$ cm. Bu kenara ait yükseklik kaç cm\'dir?`,
          viz: baseViz(r.int(1, a - 1), a, h, [{ s: 'BC', label: `${a}` }, { s: 'AH', label: '?', dash: true }]),
          ans: h,
          wrong: [S / a, 2 * S, S - a, a].filter((w) => isInt(w * 10) && w > 0),
          sol: [`$\\frac{${a} \\cdot h}{2} = ${tex(S)}$`, `$${a} \\cdot h = ${tex(2 * S)}$`, `$h = ${h}$`],
        });
      let c = 0;
      for (let i = 0; i < 60 && !c; i++) {
        const cc = r.int(h + 1, a + h);
        if (cc !== a && isInt(((2 * S) / cc) * 10)) c = cc;
      }
      const hc = (2 * S) / c;
      if (!c) return numQ({ text: '$ABC$ üçgeninde $|BC| = 12$, $h_a = 5$ ve $|AB| = 10$. $C$\'den $[AB]$\'ye inen yükseklik kaçtır?', viz: baseViz(4, 12, 5, [{ s: 'BC', label: '12' }]), ans: 6, wrong: [5, 12, 60, 30], sol: ['$A(ABC) = \\frac{12 \\cdot 5}{2} = 30$', '$\\frac{10 \\cdot h_c}{2} = 30$, yani $h_c = 6$'] });
      return numQ({
        text: `$ABC$ üçgeninde $|BC| = ${a}$ ve $A$\'dan inen yükseklik $${h}$. $|AB| = ${c}$ ise $C$\'den $[AB]$\'ye inen yükseklik kaçtır?`,
        viz: baseViz(Math.sqrt(c * c - h * h), a, h, [{ s: 'BC', label: `${a}` }, { s: 'AH', label: `${h}`, dash: true }], false),
        ans: hc,
        wrong: [(c * h) / a, S, h, (a * h) / (2 * c)].filter((w) => isInt(w * 10) && w > 0),
        sol: [`Alan: $\\frac{${a} \\cdot ${h}}{2} = ${tex(S)}$`, `Aynı alanı $[AB]$ tabanıyla yaz: $\\frac{${c} \\cdot h_c}{2} = ${tex(S)}$`, `$h_c = ${tex(hc)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Alan oranları
const TA: P = [2, 5];
const TB: P = [0, 0];
const TC: P = [8, 0];
/** the fixed triangle A(2, 5), B(0, 0), C(8, 0) with extra points and texts */
const areaViz = (pts: Record<string, P>, polys: Geo['polys'], segs: Geo['segs'] = [], texts: Geo['texts'] = []): Geo => ({ t: 'geo', pts: { A: TA, B: TB, C: TC, ...pts }, polys: ['ABC', ...(polys ?? [])], segs, texts });

const alanOran: Lesson = {
  id: 'geo-alan-oran',
  goal: 'Aynı yükseklik, kenarortay, açıortay ve benzerlik yoluyla üçgen alanlarının oranlarını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Üçgen bir tarlayı iki kardeşe **eşit alanla** paylaştıracaksın. Bir köşeden karşı kenara düz bir çit çekeceksin.\n\nÇit karşı kenarın neresine varmalı? Ortası mı, başka bir yer mi?',
      viz: areaViz({ D: [4, 0] }, [], [{ s: 'AD', dash: true, label: '?' }]),
    },
    {
      k: 'explain',
      text: 'Tabanları aynı doğru üzerinde, tepe noktası ortak üçgenlerin yüksekliği aynıdır. Alan $\\frac{\\text{taban} \\cdot h}{2}$ olduğu için $h$ oranda sadeleşir.\n\nSonuç: alanlar oranı **tabanlar oranıdır**. $|BD| : |DC| = 2 : 3$ ise alanlar da $2 : 3$.',
      viz: areaViz({ D: pt(3.2, 0) }, [{ p: 'ABD', fill: 'acc' }], [{ s: 'BD', label: '2k' }, { s: 'DC', label: '3k' }], [{ at: [1.8, 1.4], s: '2S' }, { at: [4.4, 1.4], s: '3S' }]),
      rule: 'Yükseklikleri eşit üçgenlerde alanlar oranı = tabanlar oranı.',
    },
    {
      k: 'explain',
      text: 'Kenarortay tabanı iki eş parçaya böler; yükseklik ortak. Bu yüzden **kenarortay alanı iki eşit parçaya böler**. Tarlanın cevabı: çit karşı kenarın orta noktasına gider.\n\nÜç kenarortay çizilince üçgen $6$ eşit alana ayrılır; $G$\'ye bağlı her parça $\\frac{S}{6}$ olur.',
      viz: areaViz({ D: mid(TB, TC), E: mid(TC, TA), F: mid(TA, TB), G: pt(10 / 3, 5 / 3) }, [{ p: 'GBD', fill: 'acc' }], [{ s: 'AD', tone: 'info' }, { s: 'BE', tone: 'info' }, { s: 'CF', tone: 'info' }]),
      rule: 'Kenarortay üçgenin alanını iki eş parçaya böler. Üç kenarortay alanı $6$ eş parçaya ayırır.',
    },
    {
      k: 'quiz',
      text: '$G$, $ABC$ üçgeninin ağırlık merkezi ve $A(ABC) = 48$. $A(AGB)$ kaçtır?',
      viz: areaViz({ G: pt(10 / 3, 5 / 3) }, [{ p: 'AGB', fill: 'acc' }], [{ s: 'GC', dash: true }]),
      options: ['$24$', '$8$', '$16$', '$12$', '$32$'],
      answer: 2,
      why: 'Üç kenarortay alanı $6$ eş parçaya böler: her biri $8$. $AGB$ iki parçadan oluşur: $16$. Ayrıca $AGB$, $AGC$, $BGC$ eşittir: $\\frac{48}{3}$.',
    },
    {
      k: 'explain',
      text: '$[AD]$ açıortay ise $\\frac{|BD|}{|DC|} = \\frac{|AB|}{|AC|}$ (iç açıortay teoremi). Yükseklik ortak olduğu için alanlar da bu oranda olur.\n\nBaşka bir bakış: $D$ iki kola eşit uzaktır; iki üçgende bu uzaklık yükseklik, $[AB]$ ile $[AC]$ taban olur.',
      viz: areaViz({ D: pt((8 * Math.hypot(2, 5)) / (Math.hypot(2, 5) + Math.hypot(6, 5)), 0) }, [{ p: 'ABD', fill: 'acc' }], [{ s: 'AD', tone: 'info' }, { s: 'AB', label: 'c' }, { s: 'CA', label: 'b' }]),
      rule: 'Açıortay $[AD]$ ise $\\frac{A(ABD)}{A(ADC)} = \\frac{|AB|}{|AC|}$.',
    },
    {
      k: 'example',
      text: '$[AD]$ açıortay, $|AB| = 6$, $|AC| = 9$ ve $A(ABC) = 45$. $A(ABD)$ kaçtır?',
      viz: areaViz({ D: pt(3.2, 0) }, [{ p: 'ABD', fill: 'acc' }], [{ s: 'AD', tone: 'info' }, { s: 'AB', label: '6' }, { s: 'CA', label: '9' }]),
      lines: ['Alanlar oranı kenarlar oranıdır: $\\frac{A(ABD)}{A(ADC)} = \\frac{6}{9} = \\frac{2}{3}$', '$A(ABD) = 2k$, $A(ADC) = 3k$', '$5k = 45$, yani $k = 9$', '$A(ABD) = 18$'],
    },
    {
      k: 'explain',
      text: '$[DE] \\parallel [BC]$ ise $ADE \\sim ABC$. Oran $k$ ise alanlar oranı $k^2$: hem taban hem yükseklik $k$ katıdır.\n\nSürgüyle $k = \\frac{|AD|}{|AB|}$ değerini değiştir; renkli üçgenin payı $k^2$ olur.',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: 0.2, max: 0.9, step: 0.1, value: 0.5 },
        view: (v) => areaViz({ D: along(TA, TB, v), E: along(TA, TC, v) }, [{ p: 'ADE', fill: 'acc' }], [{ s: 'DE', tone: 'info' }]),
        caption: (v) => `$k = ${tex(Math.round(v * 10) / 10)}$ iken $\\frac{A(ADE)}{A(ABC)} = ${tex(Math.round(v * v * 100) / 100)}$`,
      },
      rule: 'Benzer üçgenlerde alanlar oranı benzerlik oranının karesidir: $k^2$.',
    },
    {
      k: 'input',
      text: '$[DE] \\parallel [BC]$, $|AD| = 2$, $|DB| = 1$ ve $A(ABC) = 27$. $A(ADE)$ kaçtır?',
      viz: areaViz({ D: along(TA, TB, 2 / 3), E: along(TA, TC, 2 / 3) }, [{ p: 'ADE', fill: 'acc' }], [{ s: 'DE', tone: 'info' }, { s: 'AD', label: '2' }, { s: 'DB', label: '1' }]),
      answer: 12,
      hints: ['Oran bütün kenarla: $k = \\frac{|AD|}{|AB|} = \\frac{2}{3}$', 'Alan oranı $k^2 = \\frac{4}{9}$'],
      solution: '$k = \\frac{2}{3}$, alan oranı $\\frac{4}{9}$. $A(ADE) = 27 \\cdot \\frac{4}{9} = 12$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Hangi oran ne zaman? Tepe noktası ortak, tabanları aynı doğruda olan üçgenlerde alan oranı **taban oranıdır** ($k$).\n\nKare ($k^2$) yalnız **benzer** üçgenlerde kullanılır. $[DE] \\parallel [BC]$ çizimi görünce kareyi, tabanı bölen bir doğru görünce düz oranı düşün.',
    },
    {
      k: 'quiz',
      text: '$D \\in [BC]$ ve $|BD| : |DC| = 1 : 2$. $E$, $[AD]$\'nin orta noktası. $\\frac{A(EBD)}{A(ABC)}$ kaçtır?',
      viz: areaViz({ D: pt(8 / 3, 0), E: mid(TA, [8 / 3, 0]) }, [{ p: 'EBD', fill: 'acc' }], [{ s: 'AD', tone: 'info' }, { s: 'EB', dash: true }]),
      options: ['$\\frac{1}{3}$', '$\\frac{1}{6}$', '$\\frac{1}{4}$', '$\\frac{1}{9}$', '$\\frac{1}{2}$'],
      answer: 1,
      why: '$A(ABD) = \\frac{1}{3} A(ABC)$ (taban oranı). $[BE]$, $ABD$ üçgeninin kenarortayıdır: $A(EBD) = \\frac{1}{2} A(ABD) = \\frac{1}{6} A(ABC)$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, *Elementler*\'in 6. kitabına şu önermeyle başlar: aynı yükseklikteki üçgenlerin alanları tabanları gibi oranlıdır.\n\nAynı kitapta benzer üçgenlerin alanlarının, kenar oranının "iki katlı oranı" ile, yani karesiyle orantılı olduğunu da ispatladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Miras kalan üçgen bir tarla, köşeden karşı kenarın ortasına çekilen çitle eşit iki parçaya ayrılır.\n- Pizza dilimi ikiye büyüyünce ($k = 2$) üstüne giden malzeme $4$ katına çıkar.\n- Harita ölçeği $1 : 1000$ ise haritadaki alan gerçek alanın milyonda biridir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Aynı yükseklik: alan oranı = taban oranı.\n- Kenarortay alanı ikiye, üç kenarortay altıya böler.\n- Açıortay: alan oranı = $\\frac{|AB|}{|AC|}$. Benzer üçgenler: $k^2$.\n\nKarıştırma: taban oranı $k$ ile benzerlik alan oranı $k^2$.',
    },
  ],
  gens: [
    // medians and the centroid
    (r, lv) => {
      const u = r.int(2, 12);
      if (lv === 1)
        return numQ({
          text: `$ABC$ üçgeninde $[AD]$ kenarortay ve $A(ABC) = ${2 * u}$. $A(ADC)$ kaçtır?`,
          viz: areaViz({ D: mid(TB, TC) }, [{ p: 'ADC', fill: 'acc' }], [{ s: 'AD', tone: 'info' }, { s: 'BD', tick: 1 }, { s: 'DC', tick: 1 }]),
          ans: u,
          wrong: [2 * u, u / 2, (2 * u) / 3, 4 * u].filter((w) => isInt(w)),
          sol: ['Kenarortay tabanı ikiye böler; yükseklik ortak.', `$A(ADC) = \\frac{${2 * u}}{2} = ${u}$`],
        });
      const G = pt(10 / 3, 5 / 3);
      if (lv === 2) {
        const big = r.bool();
        return numQ({
          text: `$G$, $ABC$ üçgeninin ağırlık merkezi, $D$ ise $[BC]$\'nin orta noktası. $A(ABC) = ${6 * u}$ ise $A(${big ? 'GBC' : 'GBD'})$ kaçtır?`,
          viz: areaViz({ G, D: mid(TB, TC) }, [{ p: big ? 'GBC' : 'GBD', fill: 'acc' }], [{ s: 'AD', tone: 'info' }, { s: 'GB', dash: true }, { s: 'GC', dash: true }]),
          ans: big ? 2 * u : u,
          wrong: (big ? [u, 3 * u, 4 * u, (3 * u) / 2] : [2 * u, 3 * u, u / 2, (3 * u) / 2]).filter((w) => isInt(w)),
          sol: ['Üç kenarortay alanı $6$ eş parçaya böler.', `Her parça $\\frac{${6 * u}}{6} = ${u}$`, big ? `$GBC$ iki parça: $${2 * u}$` : `$GBD$ tek parça: $${u}$`],
        });
      }
      const D = mid(TB, TC);
      const E = mid(TA, D);
      const half = r.bool();
      return numQ({
        text: `$ABC$ üçgeninde $D$, $[BC]$\'nin; $E$, $[AD]$\'nin orta noktası. $A(ABC) = ${4 * u}$ ise $A(${half ? 'EBC' : 'ABE'})$ kaçtır?`,
        viz: areaViz({ D, E }, [{ p: half ? 'EBC' : 'ABE', fill: 'acc' }], [{ s: 'AD', tone: 'info' }, { s: 'EB', dash: true }, { s: 'EC', dash: true }]),
        ans: half ? 2 * u : u,
        wrong: (half ? [u, 3 * u, (4 * u) / 3, 4 * u] : [2 * u, (4 * u) / 3, (4 * u) / 6, 3 * u]).filter((w) => isInt(w)),
        sol: ['$[AD]$ kenarortay: $A(ABD) = A(ADC) = ' + 2 * u + '$', '$E$ orta nokta: $[BE]$, $ABD$\'nin; $[CE]$, $ADC$\'nin kenarortayıdır.', `$A(ABE) = A(EBD) = ${u}$ ve $A(EDC) = ${u}$`, half ? `$A(EBC) = ${u} + ${u} = ${2 * u}$` : `$A(ABE) = ${u}$`],
      });
    },
    // the bisector splits the area
    (r, lv) => {
      const [p, q] = r.pick(RATIOS.filter(([a, b]) => a < b));
      const u = r.int(1, 3);
      const w = r.int(1, 4);
      const c = p * u;
      const b = q * u;
      const a = third(r, b, c);
      const T = tri(a, b, c);
      const D = along(T.B, T.C, c / (b + c));
      const viz = (fillP: string, extra: Geo['segs'] = []): Geo => ({ t: 'geo', pts: { ...T, D, E: mid(T.B, T.C) }, polys: ['ABC', { p: fillP, fill: 'acc' }], segs: [{ s: 'AD', tone: 'info' }, { s: 'AB', label: `${c}` }, { s: 'CA', label: `${b}` }, ...(extra ?? [])], hide: lv === 3 ? [] : ['E'] });
      if (lv === 1)
        return numQ({
          text: `$[AD]$ açıortay, $|AB| = ${c}$, $|AC| = ${b}$ ve $A(ABD) = ${p * w * 2}$. $A(ADC)$ kaçtır?`,
          viz: viz('ABD'),
          ans: q * w * 2,
          wrong: [(p * w * 2 * p) / q, (p + q) * w * 2, p * w * 2 + (q - p) * u, (q * q * w * 2) / p].filter((x) => isInt(x) && x > 0),
          sol: ['Açıortay: $\\frac{A(ABD)}{A(ADC)} = \\frac{|AB|}{|AC|}$', `$\\frac{${p * w * 2}}{x} = \\frac{${c}}{${b}}$`, `$x = ${q * w * 2}$`],
        });
      const S = 2 * (p + q) * w;
      if (lv === 2)
        return numQ({
          text: `$[AD]$ açıortay, $|AB| = ${c}$, $|AC| = ${b}$ ve $A(ABC) = ${S}$. $A(ABD)$ kaçtır?`,
          viz: viz('ABD'),
          ans: 2 * p * w,
          wrong: [2 * q * w, S / 2, (S * p) / q, S - p].filter((x) => isInt(x) && x > 0),
          sol: [`$A(ABD) : A(ADC) = ${c} : ${b}$${gcd(c, b) > 1 ? ` $= ${p} : ${q}$` : ''}`, `$${p}k + ${q}k = ${S}$, yani $k = ${2 * w}$`, `$A(ABD) = ${2 * p * w}$`],
        });
      return numQ({
        text: `$ABC$ üçgeninde $[AD]$ açıortay, $[AE]$ kenarortay. $|AB| = ${c}$, $|AC| = ${b}$ ve $A(ABC) = ${S}$ ise $A(ADE)$ kaçtır?`,
        viz: viz('ADE', [{ s: 'AE', dash: true }, { s: 'BE', tick: 1 }, { s: 'EC', tick: 1 }]),
        ans: (q - p) * w,
        wrong: [2 * p * w, (p + q) * w, 2 * (q - p) * w, q * w].filter((x) => isInt(x) && x > 0),
        sol: [`Kenarortay: $A(ABE) = \\frac{${S}}{2} = ${(p + q) * w}$`, `Açıortay: $A(ABD) = ${S} \\cdot ${fr(p, p + q)} = ${2 * p * w}$`, `$D$, $B$ ile $E$ arasında: $A(ADE) = ${(p + q) * w} - ${2 * p * w} = ${(q - p) * w}$`],
      });
    },
    // similar triangles: k²
    (r, lv) => {
      const [m, n] = r.pick(RATIOS.filter(([a, b]) => a < b));
      const t = r.int(1, 5);
      if (lv === 1)
        return numQ({
          text: `İki benzer üçgenin benzerlik oranı $${fr(m, n)}$. Küçük üçgenin alanı $${m * m * t}$ ise büyük üçgenin alanı kaçtır?`,
          ans: n * n * t,
          wrong: [m * n * t, (n * n * n * t) / m, m * m * t + (n - m) * t, n * t].filter((w) => isInt(w) && w > 0),
          sol: [`Alanlar oranı $\\left(${fr(m, n)}\\right)^2 = ${fr(m * m, n * n)}$`, `$\\frac{${m * m * t}}{S} = ${fr(m * m, n * n)}$`, `$S = ${n * n * t}$`],
        });
      if (lv === 2)
        return fracQ({
          text: `$[DE] \\parallel [BC]$, $A(ADE) = ${m * m * t}$ ve $A(ABC) = ${n * n * t}$. $\\frac{|DE|}{|BC|}$ kaçtır?`,
          viz: areaViz({ D: along(TA, TB, m / n), E: along(TA, TC, m / n) }, [{ p: 'ADE', fill: 'acc' }], [{ s: 'DE', label: '?' }]),
          ans: [m, n],
          wrong: [
            [m * m, n * n],
            [m, n - m],
            [n, m],
            [m * m, n * n - m * m],
          ],
          sol: [`$ADE \\sim ABC$; alan oranı $\\frac{${m * m * t}}{${n * n * t}} = ${fr(m * m, n * n)} = k^2$`, `$k = ${fr(m, n)}$`, `$\\frac{|DE|}{|BC|} = k = ${fr(m, n)}$`],
        });
      const rest = (n * n - m * m) * t;
      return fracQ({
        text: `$[DE] \\parallel [BC]$, $A(ADE) = ${m * m * t}$ ve $DBCE$ dörtgeninin alanı $${rest}$. $\\frac{|AD|}{|DB|}$ kaçtır?`,
        viz: areaViz({ D: along(TA, TB, m / n), E: along(TA, TC, m / n) }, [{ p: 'ADE', fill: 'acc' }], [{ s: 'DE', tone: 'info' }]),
        ans: [m, n - m],
        wrong: [
          [m, n],
          [m * m, rest / t],
          [m * m, n * n],
          [n - m, m],
        ],
        sol: [`$A(ABC) = ${m * m * t} + ${rest} = ${n * n * t}$`, `$k^2 = ${fr(m * m, n * n)}$, yani $\\frac{|AD|}{|AB|} = ${fr(m, n)}$`, `$|AD| = ${m}x$, $|AB| = ${n}x$, $|DB| = ${n - m}x$`, `$\\frac{|AD|}{|DB|} = ${fr(m, n - m)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sinüslü alan ve Heron
/** whole-number triangles with a whole-number area (a ≤ b ≤ c) */
const HERON: { a: number; b: number; c: number; S: number }[] = [];
for (let a = 3; a <= 25; a++)
  for (let b = a; b <= 25; b++)
    for (let c = b; c < a + b && c <= 26; c++) {
      const q = (a + b + c) * (-a + b + c) * (a - b + c) * (a + b - c);
      const s4 = Math.round(Math.sqrt(q));
      if (s4 * s4 === q && s4 % 4 === 0) HERON.push({ a, b, c, S: s4 / 4 });
    }
const SIN: Record<number, { tex: string; v: number; root: number; coef: number }> = {
  30: { tex: '\\frac{1}{2}', v: 0.5, root: 1, coef: 0.5 },
  45: { tex: '\\frac{\\sqrt{2}}{2}', v: Math.SQRT1_2, root: 2, coef: 0.5 },
  60: { tex: '\\frac{\\sqrt{3}}{2}', v: Math.sqrt(3) / 2, root: 3, coef: 0.5 },
  90: { tex: '1', v: 1, root: 1, coef: 1 },
  120: { tex: '\\frac{\\sqrt{3}}{2}', v: Math.sqrt(3) / 2, root: 3, coef: 0.5 },
  135: { tex: '\\frac{\\sqrt{2}}{2}', v: Math.SQRT1_2, root: 2, coef: 0.5 },
  150: { tex: '\\frac{1}{2}', v: 0.5, root: 1, coef: 0.5 },
};
/** C at the origin, B on the x axis at distance a, A at distance b and angle th */
const sasViz = (a: number, b: number, th: number, labs: { a?: string; b?: string; th?: string }): Geo => ({
  t: 'geo',
  pts: { C: [0, 0], B: [a, 0], A: pol(b, th) },
  polys: [{ p: 'ABC', fill: 'acc' }],
  segs: [...(labs.a ? [{ s: 'CB', label: labs.a }] : []), ...(labs.b ? [{ s: 'AC', label: labs.b }] : [])],
  angles: labs.th ? [{ a: 'BCA', label: labs.th }] : [],
});

const alanFormulleri: Lesson = {
  id: 'geo-alan-formulleri',
  goal: 'Üçgenin alanını iki kenar ve aradaki açıdan, üç kenardan (Heron) ve iç teğet ile çevrel çemberin yarıçaplarından bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir arsanın iki kenarını ve aralarındaki açıyı ölçtün. Yüksekliği ölçemiyorsun: arsanın ortasında bir bina var.\n\nYükseklik olmadan alanı bulabilir misin? Açı bunu nasıl sağlar?',
      viz: sasViz(6, 4, 60, { a: '6 m', b: '4 m', th: '60°' }),
    },
    {
      k: 'explain',
      text: 'Bir dik üçgende $\\theta$ açısının **sinüsü**, karşısındaki dik kenarın hipotenüse oranıdır: $\\sin \\theta = \\frac{\\text{karşı}}{\\text{hipotenüs}}$ ("sinüs teta").\n\nÖzel üçgenlerden: $30^\\circ$ karşısı hipotenüsün yarısı, yani $\\sin 30^\\circ = \\frac{1}{2}$. Tabloda öbürleri var.',
      viz: { t: 'table', head: ['$\\theta$', '$30^\\circ$', '$45^\\circ$', '$60^\\circ$', '$90^\\circ$'], rows: [['$\\sin \\theta$', '$\\frac{1}{2}$', '$\\frac{\\sqrt{2}}{2}$', '$\\frac{\\sqrt{3}}{2}$', '$1$']] },
    },
    {
      k: 'explain',
      text: '$A$\'dan $BC$\'ye yükseklik in. $AHC$ dik üçgeninde $\\sin C = \\frac{h}{b}$, yani $h = b \\cdot \\sin C$.\n\nAlan $\\frac{a \\cdot h}{2}$ olduğu için $\\frac{1}{2} \\cdot a \\cdot b \\cdot \\sin C$. Sürgüyle açıyı değiştir: en büyük alan $90^\\circ$\'de çıkar.',
      viz: {
        t: 'dyn',
        param: { label: 'C açısı', min: 30, max: 150, step: 15, value: 60, unit: '°' },
        view: (v) => ({ ...sasViz(6, 4, v, { a: '6', b: '4', th: `${v}°` }), pts: { C: [0, 0], B: [6, 0], A: pol(4, v), H: [r3(4 * Math.cos(v * RAD)), 0] }, segs: [{ s: 'CB', label: '6' }, { s: 'AC', label: '4' }, { s: 'AH', dash: true, label: 'h' }, ...(v > 90 ? [{ s: 'HC', dash: true }] : [])], hide: ['H'] }),
        caption: (v) => `Alan $= \\frac{1}{2} \\cdot 6 \\cdot 4 \\cdot \\sin ${v}^\\circ \\approx ${tex(Math.round(12 * Math.sin(v * RAD) * 100) / 100)}$`,
      },
      rule: 'Üçgenin alanı: $\\frac{1}{2} \\cdot a \\cdot b \\cdot \\sin C$ (iki kenar ve aralarındaki açı).',
    },
    {
      k: 'quiz',
      text: '$|BC| = 6$, $|CA| = 8$ ve $m(\\widehat{C}) = 30^\\circ$. $A(ABC)$ kaçtır?',
      viz: sasViz(6, 8, 30, { a: '6', b: '8', th: '30°' }),
      options: ['$24$', '$12\\sqrt{3}$', '$48$', '$12$', '$6$'],
      answer: 3,
      why: '$\\frac{1}{2} \\cdot 6 \\cdot 8 \\cdot \\sin 30^\\circ = 24 \\cdot \\frac{1}{2} = 12$. $12\\sqrt{3}$ çıkaran $\\sin 60^\\circ$ kullanmıştır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$C$ geniş açıysa yükseklik dışarı düşer ve dik üçgende $C$\'nin dışındaki $180^\\circ - C$ açısı oluşur: $h = b \\cdot \\sin(180^\\circ - C)$.\n\nFormülün her zaman çalışması için $\\sin C = \\sin(180^\\circ - C)$ alınır. Örnek: $\\sin 120^\\circ = \\sin 60^\\circ = \\frac{\\sqrt{3}}{2}$.',
      viz: sasViz(5, 4, 120, { a: '5', b: '4', th: '120°' }),
      rule: '$\\sin(180^\\circ - x) = \\sin x$. Örnek: $\\sin 150^\\circ = \\frac{1}{2}$, $\\sin 120^\\circ = \\frac{\\sqrt{3}}{2}$.',
    },
    {
      k: 'example',
      text: '$|BC| = 4$, $|CA| = 6$ ve $m(\\widehat{C}) = 120^\\circ$. $A(ABC)$ kaçtır?',
      viz: sasViz(4, 6, 120, { a: '4', b: '6', th: '120°' }),
      lines: ['$\\sin 120^\\circ = \\sin 60^\\circ = \\frac{\\sqrt{3}}{2}$', 'Alan $= \\frac{1}{2} \\cdot 4 \\cdot 6 \\cdot \\frac{\\sqrt{3}}{2}$', '$= 12 \\cdot \\frac{\\sqrt{3}}{2} = 6\\sqrt{3}$'],
    },
    {
      k: 'explain',
      text: 'Yalnız üç kenar biliniyorsa **Heron formülü** kullanılır. $u$ çevrenin yarısı olsun: $u = \\frac{a + b + c}{2}$.\n\n$$A = \\sqrt{u(u-a)(u-b)(u-c)}$$\n\nDene: $3$, $4$, $5$ için $u = 6$ ve $\\sqrt{6 \\cdot 3 \\cdot 2 \\cdot 1} = 6$. Dik üçgenden de $\\frac{3 \\cdot 4}{2} = 6$.',
      rule: 'Heron: $u = \\frac{a + b + c}{2}$ ise $A = \\sqrt{u(u-a)(u-b)(u-c)}$.',
    },
    {
      k: 'input',
      text: 'Kenarları $13$, $14$ ve $15$ olan üçgenin alanı kaçtır?',
      viz: (() => {
        const T = tri(14, 15, 13);
        return { t: 'geo', pts: T, polys: [{ p: 'ABC', fill: 'acc' }], segs: [{ s: 'AB', label: '13' }, { s: 'BC', label: '14' }, { s: 'CA', label: '15' }] } satisfies Geo;
      })(),
      answer: 84,
      hints: ['Yarı çevre: $u = \\frac{13 + 14 + 15}{2} = 21$', '$A = \\sqrt{21 \\cdot 8 \\cdot 7 \\cdot 6}$'],
      solution: '$u = 21$. $A = \\sqrt{21 \\cdot 8 \\cdot 7 \\cdot 6} = \\sqrt{7056} = 84$.',
    },
    {
      k: 'explain',
      text: '$I$ iç teğet merkezi olsun. Üçgeni $IBC$, $ICA$, $IAB$ diye üçe böl; her birinin yüksekliği $r$. Toplam: $\\frac{ar}{2} + \\frac{br}{2} + \\frac{cr}{2} = u \\cdot r$.\n\nÇevrel çemberin yarıçapı $R$ ise $A = \\frac{abc}{4R}$ olur (ispatı çember dersinde). Dik üçgende $R = \\frac{c}{2}$ koy: $\\frac{ab}{2}$ çıkar.',
      viz: (() => {
        const T = tri(7, 6, 5);
        const s = 18;
        const I = pt((7 * T.A[0] + 6 * T.B[0] + 5 * T.C[0]) / s, (7 * T.A[1] + 6 * T.B[1] + 5 * T.C[1]) / s);
        const K = foot(I, T.B, T.C);
        return { t: 'geo', pts: { ...T, I, K }, polys: ['ABC'], segs: [{ s: 'IA', dash: true }, { s: 'IB', dash: true }, { s: 'IC', dash: true }, { s: 'IK', label: 'r' }], circles: [{ c: 'I', through: 'K', tone: 'info' }], rights: ['IKC'], hide: ['K'] } satisfies Geo;
      })(),
      rule: 'İç teğet çember: $A = u \\cdot r$. Çevrel çember: $A = \\frac{a \\cdot b \\cdot c}{4R}$.',
    },
    {
      k: 'quiz',
      text: 'Kenarları $13$, $14$, $15$ olan üçgenin alanı $84$. İç teğet çemberinin yarıçapı $r$ kaçtır?',
      options: ['$2$', '$6$', '$4$', '$8$', '$\\frac{65}{8}$'],
      answer: 2,
      why: '$u = 21$ ve $A = u \\cdot r$: $84 = 21r$, yani $r = 4$. Çevre $42$ ile bölen $2$ bulur. $\\frac{65}{8}$ ise çevrel çemberin yarıçapı $R$\'dir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MS 60 dolayı',
      who: 'Heron',
      text: 'İskenderiyeli Heron, yüksekliği bilmeden üçgenin alanını veren formülü yazdı: üç kenar yeter.\n\nAmaç pratikti: arazi ölçümünde yükseklik çizmek zordur, kenarları ölçmek kolaydır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Kadastro ölçümünde tarla üçgenlere bölünür; kenarlar ölçülüp Heron ile alan bulunur.\n- GPS ile alan ölçen uygulamalar, köşe noktalarından üçgen alanlarını toplar.\n- Yelkenin alanı iki kenar ve aradaki açıdan hesaplanır; rüzgârın gücü buna bağlıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $A = \\frac{1}{2} a b \\sin C$; $\\sin(180^\\circ - x) = \\sin x$.\n- Heron: $A = \\sqrt{u(u-a)(u-b)(u-c)}$.\n- $A = u \\cdot r$ ve $A = \\frac{abc}{4R}$.\n\nKarıştırma: $u$ çevrenin **yarısıdır**; $r$ iç teğet, $R$ çevrel çemberin yarıçapıdır.',
    },
  ],
  gens: [
    // ½ · a · b · sin C
    (r, lv) => {
      if (lv === 3) {
        const th = r.pick([30, 150]);
        for (;;) {
          const c = r.int(3, 14);
          const b = r.int(3, 14);
          if ((b * c) % 4 || b === c) continue;
          const S = (b * c) / 4;
          return numQ({
            text: `$ABC$ üçgeninde $|AB| = ${c}$, $m(\\widehat{A}) = ${th}^\\circ$ ve $A(ABC) = ${S}$. $|AC|$ kaçtır?`,
            viz: (() => {
              const v = sasViz(c, b, th, { a: `${c}`, b: '?', th: `${th}°` });
              return { ...v, pts: { A: [0, 0], B: [c, 0], C: pol(b, th) }, segs: [{ s: 'AB', label: `${c}` }, { s: 'CA', label: '?' }], angles: [{ a: 'BAC', label: `${th}°` }] } satisfies Geo;
            })(),
            ans: b,
            wrong: [(2 * S) / c, b / 2, 2 * b, S / c].filter((w) => isInt(w) && w > 0),
            sol: [`$\\frac{1}{2} \\cdot ${c} \\cdot |AC| \\cdot \\sin ${th}^\\circ = ${S}$`, `$\\sin ${th}^\\circ = \\frac{1}{2}$: $\\frac{${c} \\cdot |AC|}{4} = ${S}$`, `$|AC| = \\frac{${4 * S}}{${c}} = ${b}$`],
          });
        }
      }
      const th = lv === 1 ? r.pick([30, 90, 150]) : r.pick([45, 60, 120, 135]);
      const sn = SIN[th];
      let a = 0;
      let b = 0;
      do {
        a = r.int(2, 12);
        b = r.int(2, 12);
      } while ((a * b) % 4 || a === b);
      const coef = (a * b * sn.coef) / 2;
      const show = (k: number, root: number) => `$${radTex(k, root)}$`;
      const right = show(coef, sn.root);
      const cands = [show(coef * 2, sn.root), show(coef, 1), show(coef / 2, sn.root), show(a * b, sn.root), show(coef * 2, 1), show(coef, sn.root === 1 ? 3 : sn.root === 3 ? 2 : 3), show(coef + 1, sn.root)];
      const wrong = [...new Set(cands)].filter((x) => x !== right).slice(0, 4);
      return mcq({
        text: `$ABC$ üçgeninde $|BC| = ${a}$, $|CA| = ${b}$ ve $m(\\widehat{C}) = ${th}^\\circ$. $A(ABC)$ kaçtır?`,
        viz: sasViz(a, b, th, { a: `${a}`, b: `${b}`, th: `${th}°` }),
        right,
        wrong,
        num: sn.root === 1 ? coef : undefined,
        sol: [...(th > 90 ? [`$\\sin ${th}^\\circ = \\sin ${180 - th}^\\circ = ${sn.tex}$`] : [`$\\sin ${th}^\\circ = ${sn.tex}$`]), `Alan $= \\frac{1}{2} \\cdot ${a} \\cdot ${b} \\cdot ${sn.tex}$`, `$= ${radTex(coef, sn.root)}$`],
      });
    },
    // Heron
    (r, lv) => {
      const t = r.pick(HERON.filter((h) => (lv === 1 ? h.c <= 13 : h.c >= 10)));
      const { a, b, c, S } = t;
      const u = (a + b + c) / 2;
      const T = tri(c, b, a);
      const viz: Geo = { t: 'geo', pts: T, polys: [{ p: 'ABC', fill: 'acc' }], segs: [{ s: 'AB', label: `${a}` }, { s: 'CA', label: `${b}` }, { s: 'BC', label: `${c}` }] };
      const heron = [`Yarı çevre: $u = \\frac{${a} + ${b} + ${c}}{2} = ${tex(u)}$`, `$A = \\sqrt{${tex(u)} \\cdot ${tex(u - a)} \\cdot ${tex(u - b)} \\cdot ${tex(u - c)}}$`, `$A = \\sqrt{${S * S}} = ${S}$`];
      if (lv < 3)
        return numQ({
          text: `Kenarları $${a}$, $${b}$ ve $${c}$ olan üçgenin alanı kaçtır?`,
          viz,
          ans: S,
          wrong: [2 * S, (a * b) / 2, S / 2, (a * b * c) / 4 / u].filter((w) => isInt(w) && w > 0),
          sol: heron,
        });
      return fracQ({
        text: `Kenarları $${a}$, $${b}$ ve $${c}$ olan üçgenin en uzun kenarına ait yüksekliği kaçtır?`,
        viz: { ...viz, pts: { ...T, H: foot(T.A, T.B, T.C) }, segs: [...(viz.segs ?? []), { s: 'AH', dash: true, label: '?' }], rights: ['AHC'] },
        ans: [2 * S, c],
        wrong: [
          [S, c],
          [4 * S, c],
          [2 * S, a],
          [2 * S, a + b],
        ],
        sol: [...heron, `$\\frac{${c} \\cdot h}{2} = ${S}$, yani $h = ${fr(2 * S, c)}$`],
      });
    },
    // A = u · r and A = abc / 4R
    (r, lv) => {
      if (lv === 1) {
        const rr = r.int(1, 4);
        const u = r.int(6 * rr, 6 * rr + 10);
        return numQ({
          text: `Çevresi $${2 * u}$ olan bir üçgenin iç teğet çemberinin yarıçapı $${rr}$${ek(rr, 'dir')}. Üçgenin alanı kaçtır?`,
          viz: { t: 'geo', pts: { A: [2, 5], B: [0, 0], C: [7, 0], I: [2.6, 1.55], K: [2.6, 0] }, polys: ['ABC'], circles: [{ c: 'I', through: 'K', tone: 'info' }], segs: [{ s: 'IK', label: `${rr}` }], hide: ['K'], note: 'Şekil ölçekli değildir.' },
          ans: u * rr,
          wrong: [2 * u * rr, (u * rr) / 2, u + rr, 2 * u + rr].filter((w) => isInt(w)),
          sol: ['$A = u \\cdot r$; $u$ çevrenin yarısı.', `$u = \\frac{${2 * u}}{2} = ${u}$`, `$A = ${u} \\cdot ${rr} = ${u * rr}$`],
        });
      }
      if (lv === 2) {
        const [x, y, z] = r.pick([
          [3, 4, 5],
          [6, 8, 10],
          [5, 12, 13],
          [8, 15, 17],
          [9, 12, 15],
          [7, 24, 25],
          [20, 21, 29],
        ] as const);
        const S = (x * y) / 2;
        const u = (x + y + z) / 2;
        return numQ({
          text: `Dik kenarları $${x}$ ve $${y}$ olan dik üçgenin iç teğet çemberinin yarıçapı kaçtır?`,
          ans: S / u,
          wrong: [S / (2 * u), z / 2, (x + y) / 2, S / z].filter((w) => isInt(w * 10) && w > 0),
          sol: [`Hipotenüs: $\\sqrt{${x * x} + ${y * y}} = ${z}$`, `Alan $= \\frac{${x} \\cdot ${y}}{2} = ${S}$, $u = \\frac{${x + y + z}}{2} = ${u}$`, `$r = \\frac{A}{u} = \\frac{${S}}{${u}} = ${tex(S / u)}$`],
        });
      }
      const t = r.pick(HERON.filter((h) => h.a !== h.c && h.c >= 10));
      const { a, b, c, S } = t;
      return fracQ({
        text: `Kenarları $${a}$, $${b}$, $${c}$ olan üçgenin alanı $${S}$${ek(S, 'dir')}. Çevrel çemberinin yarıçapı $R$ kaçtır?`,
        ans: [a * b * c, 4 * S],
        wrong: [
          [a * b * c, 2 * S],
          [a * b * c, S],
          [2 * S, a + b + c],
          [c, 2],
        ],
        sol: ['$A = \\frac{a \\cdot b \\cdot c}{4R}$, yani $R = \\frac{abc}{4A}$', `$R = \\frac{${a} \\cdot ${b} \\cdot ${c}}{4 \\cdot ${S}} = \\frac{${a * b * c}}{${4 * S}}$`, `$R = ${fr(a * b * c, 4 * S)}$`],
      });
    },
  ],
};

export default [eslik, benzerlik, thales, ucgenAlan, alanOran, alanFormulleri] satisfies Lesson[];
