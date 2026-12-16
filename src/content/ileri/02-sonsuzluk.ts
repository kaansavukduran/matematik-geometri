// İleri · Kümeler ve sonsuzluk
import type { Geo, Lesson, Tone } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { comb, gcd, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** the Turkish case ending of a number as it is read aloud: ek(6, 'e') = "'ya", ek(40, 'den') = "'tan" */
function ek(n: number, kind: 'e' | 'i' | 'de' | 'den' | 'in'): string {
  const ones = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const tens = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const m = Math.abs(Math.round(n));
  const word = m === 0 ? 'sıfır' : m % 10 ? ones[m % 10] : m % 100 ? tens[(m % 100) / 10] : m % 1000 ? 'yüz' : m % 1e6 ? 'bin' : 'milyon';
  const vowels = [...word].filter((c) => 'aeıioöuü'.includes(c));
  const v = vowels[vowels.length - 1];
  const back = 'aıou'.includes(v);
  const last = word[word.length - 1];
  const endsVowel = 'aeıioöuü'.includes(last);
  const hard = 'çfhkpsşt'.includes(last);
  const four = back ? ('ou'.includes(v) ? 'u' : 'ı') : 'öü'.includes(v) ? 'ü' : 'i';
  const two = back ? 'a' : 'e';
  switch (kind) {
    case 'e':
      return `'${endsVowel ? 'y' : ''}${two}`;
    case 'i':
      return `'${endsVowel ? 'y' : ''}${four}`;
    case 'in':
      return `'${endsVowel ? 'n' : ''}${four}n`;
    case 'de':
      return `'${hard ? 't' : 'd'}${two}`;
    default:
      return `'${hard ? 't' : 'd'}${two}n`;
  }
}

type Txt = { at: [number, number]; s: string; tone?: Tone };

/** Two set balloons and the arrows of a function (or a relation) from the left set to the right set.
 *  An arrow is [from, to] or [from, to, tone, dashed]; the numbers are places in the two lists. */
function arrows(left: string[], right: string[], map: [number, number, Tone?, boolean?][], o: { names?: [string, string]; toneL?: Record<number, Tone>; toneR?: Record<number, Tone>; note?: string } = {}): Geo {
  const G = 4.6;
  // half of the room a label needs, in drawing units
  const half = (xs: string[]) => 0.2 + 0.1 * Math.max(...xs.map((x) => x.length));
  const hl = half(left);
  const hr = half(right);
  const yL = (i: number) => (left.length - 1) / 2 - i;
  const yR = (i: number) => (right.length - 1) / 2 - i;
  const pts: Record<string, [number, number]> = { L: [0, 0], R: [G, 0] };
  const texts: Txt[] = [
    { at: [0, left.length / 2 + 0.75], s: o.names?.[0] ?? 'A', tone: 'dim' },
    { at: [G, right.length / 2 + 0.75], s: o.names?.[1] ?? 'B', tone: 'dim' },
  ];
  left.forEach((s, i) => {
    pts[`P${i + 1}`] = [hl, yL(i)];
    texts.push({ at: [0, yL(i)], s, tone: o.toneL?.[i] });
  });
  right.forEach((s, i) => {
    pts[`Q${i + 1}`] = [G - hr, yR(i)];
    texts.push({ at: [G, yR(i)], s, tone: o.toneR?.[i] });
  });
  return {
    t: 'geo',
    pts,
    ellipses: [
      { c: 'L', rx: hl + 0.3, ry: left.length / 2 + 0.3, tone: 'dim' },
      { c: 'R', rx: hr + 0.3, ry: right.length / 2 + 0.3, tone: 'dim' },
    ],
    segs: map.map(([a, b, tone, dash]) => ({ s: `P${a + 1}Q${b + 1}`, arrow: true, tone: tone ?? 'acc', dash })),
    texts,
    hide: Object.keys(pts),
    note: o.note,
  };
}

/** A row of hotel rooms 1..n; the row is open on the right (the hotel never ends) unless `closed`.
 *  A guest is a disc in the room `room` (a room between two rooms: the guest is walking); `y` lifts the disc above the rooms. */
function hotel(n: number, guests: { room: number; y?: number; s?: string; tone?: Tone }[], o: { free?: number[]; closed?: boolean; left?: number; top?: number; texts?: Txt[]; note?: string } = {}): Geo {
  const pts: Record<string, [number, number]> = { Z1: [o.left ?? -0.2, -0.75], Z2: [n + 0.9, o.top ?? 1.2] };
  for (let i = 0; i <= n; i++) {
    pts[`T${i}`] = [i, 1];
    pts[`B${i}`] = [i, 0];
  }
  const texts: Txt[] = Array.from({ length: n }, (_, i) => ({ at: [i + 0.5, -0.42] as [number, number], s: String(i + 1), tone: 'dim' as const }));
  if (!o.closed) texts.push({ at: [n + 0.45, 0.5], s: '…', tone: 'dim' });
  guests.forEach((g, i) => {
    pts[`G${i + 1}`] = [g.room - 0.5, g.y ?? 0.5];
    if (g.s) texts.push({ at: [g.room - 0.5, g.y ?? 0.5], s: g.s });
  });
  return {
    t: 'geo',
    pts,
    polys: (o.free ?? []).map((r) => ({ p: `B${r - 1}B${r}T${r}T${r - 1}`, fill: 'ok' as const, tone: 'ok' as const })),
    circles: guests.map((g, i) => ({ c: `G${i + 1}`, r: 0.34, tone: g.tone ?? 'acc', fill: g.tone ?? 'acc' })),
    segs: [`T0T${n}`, `B0B${n}`, ...Array.from({ length: n + (o.closed ? 1 : 0) }, (_, i) => `T${i}B${i}`)],
    texts: [...texts, ...(o.texts ?? [])],
    hide: Object.keys(pts),
    note: o.note,
  };
}

const BIJ = 'Birebir ve örten (eşleme)';
const INJ = 'Birebir ama örten değil';
const SUR = 'Örten ama birebir değil';
const NONE = 'Ne birebir ne örten';
const NOTF = 'Fonksiyon değil';
const KINDS = [BIJ, INJ, SUR, NONE, NOTF];

/** the position of an integer in the list 0, 1, −1, 2, −2, … (the first place is 1) */
const zPos = (z: number) => (z > 0 ? 2 * z : -2 * z + 1);
const zAt = (k: number) => (k % 2 === 0 ? k / 2 : -(k - 1) / 2);

/** positive fractions in lowest terms, diagonal by diagonal (p + q = 2, 3, …), p going down */
const QLIST: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (let s = 2; out.length < 400; s++) for (let p = s - 1; p >= 1; p--) if (gcd(p, s - p) === 1) out.push([p, s - p]);
  return out;
})();
const qPos = (p: number, q: number) => QLIST.findIndex(([a, b]) => a === p && b === q) + 1;

/** the fraction table: row p, column q */
const qTable = () => ({
  t: 'table' as const,
  head: ['', '$q{=}1$', '$q{=}2$', '$q{=}3$', '$q{=}4$'],
  rows: [1, 2, 3, 4].map((p) => [`$p{=}${p}$`, ...[1, 2, 3, 4].map((q) => `$\\frac{${p}}{${q}}$`)]),
});

/** The fraction table as a drawing that also fits a small board: p/q stands at the point (2q, −0,65·p); the rows are close, so the drawing is wide and low.
 *  `tone` colours a cell. */
function qGrid(n: number, tone: (p: number, q: number) => Tone, more: { pts?: Geo['pts']; segs?: Geo['segs']; texts?: Txt[]; note?: string } = {}): Geo {
  const pts: Record<string, [number, number]> = { Z1: [1.4, -0.65 * n - 0.3], Z2: [2 * n + 0.6, -0.3], ...more.pts };
  const texts: Txt[] = [];
  for (let p = 1; p <= n; p++) for (let q = 1; q <= n; q++) texts.push({ at: [2 * q, -0.65 * p], s: `${p}/${q}`, tone: tone(p, q) });
  return { t: 'geo', pts, segs: more.segs, texts: [...texts, ...(more.texts ?? [])], hide: Object.keys(pts), note: more.note };
}

/** the fractions p/q of [0, 1] in lowest terms with q ≤ n */
const farey = (n: number) => {
  const out: [number, number][] = [];
  for (let q = 1; q <= n; q++) for (let p = 0; p <= q; p++) if (gcd(p, q) === 1) out.push([p, q]);
  return out;
};

// ---------------------------------------------------------------- Eşlemeler
/** v viewers (discs) above 4 seats (squares); a line joins a viewer and the seat under it */
function cinema(v: number): Geo {
  const SEATS = 4;
  const X = (i: number) => 1.3 * i;
  const pts: Record<string, [number, number]> = { Z1: [-2.3, -0.45], Z2: [7, 1.8] };
  const polys: NonNullable<Geo['polys']> = [];
  const segs: NonNullable<Geo['segs']> = [];
  for (let i = 0; i < SEATS; i++) {
    const full = i < v;
    pts[`A${i}`] = [X(i) - 0.42, -0.42];
    pts[`B${i}`] = [X(i) + 0.42, -0.42];
    pts[`C${i}`] = [X(i) + 0.42, 0.42];
    pts[`D${i}`] = [X(i) - 0.42, 0.42];
    polys.push({ p: `A${i}B${i}C${i}D${i}`, tone: full ? 'info' : 'warn', fill: full ? 'info' : undefined, dash: !full });
  }
  for (let i = 0; i < v; i++) {
    pts[`V${i}`] = [X(i), 1.38];
    if (i < SEATS) {
      pts[`E${i}`] = [X(i), 0.98];
      pts[`F${i}`] = [X(i), 0.44];
      segs.push({ s: `E${i}F${i}`, tone: 'dim' });
    }
  }
  return {
    t: 'geo',
    pts,
    polys,
    segs,
    circles: Array.from({ length: v }, (_, i) => ({ c: `V${i}`, r: 0.4, tone: i < SEATS ? ('acc' as const) : ('warn' as const), fill: i < SEATS ? ('acc' as const) : ('warn' as const) })),
    texts: [
      { at: [-1.5, 1.38], s: 'Seyirci', tone: 'acc' },
      { at: [-1.5, 0], s: 'Koltuk', tone: 'info' },
    ],
    hide: Object.keys(pts),
  };
}

const eslemeler: Lesson = {
  id: 'ileri-eslemeler',
  goal: 'Bir fonksiyonun birebir, örten ya da eşleme olup olmadığını tanımla denetleyebilir; eleman sayısını eşlemeyle açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir sinema salonu düşün. Hiç saymadan seyirci sayısının koltuk sayısına eşit olduğunu anlayabilir misin?\n\nEvet: herkes bir koltuğa oturdu, hiçbir koltuk boş kalmadı ve kimse kimsenin kucağında değil. **Eşleştirmek**, saymaktan daha temel bir fikirdir.',
      viz: {
        t: 'dyn',
        param: { label: 'Seyirci', min: 1, max: 6, value: 4 },
        view: (v) => cinema(v),
        caption: (v) => (v < 4 ? `${4 - v} koltuk boş kaldı: seyirci daha az.` : v === 4 ? 'Herkes oturdu, boş koltuk yok: sayılar eşit.' : `${v - 4} seyirci ayakta kaldı: seyirci daha çok.`),
      },
    },
    {
      k: 'explain',
      text: '$f: A \\to B$ fonksiyonu $A$\'nın her elemanını $B$\'nin **tek** bir elemanına götürür.\n\n$f$ **birebir**dir: farklı elemanlar farklı yerlere gider. Kesin dille: $f(a) = f(b)$ ise $a = b$. Şekilde iki ok aynı yere gitmiyor.',
      viz: arrows(['1', '2', '3'], ['a', 'b', 'c', 'd'], [[0, 0], [1, 2], [2, 3]]),
      rule: 'Birebir: f(a) = f(b) ise a = b. Farklı elemanlar farklı yerlere gider.',
    },
    {
      k: 'explain',
      text: '$f$ **örten**dir: $B$\'nin her elemanına en az bir ok gelir. Hiçbir eleman açıkta kalmaz.\n\nŞekildeki fonksiyon örtendir ama birebir değildir: $1$ ve $2$ aynı yere gidiyor.',
      viz: arrows(['1', '2', '3', '4'], ['a', 'b', 'c'], [[0, 0, 'info'], [1, 0, 'info'], [2, 1], [3, 2]]),
      rule: 'Örten: B\'nin her y elemanı için f(x) = y olan en az bir x vardır.',
    },
    {
      k: 'quiz',
      text: '$f: \\{-2, -1, 0, 1, 2\\} \\to \\{0, 1, 4\\}$, $f(x) = x^2$. Bu fonksiyon için hangisi doğrudur?',
      viz: { t: 'table', head: ['$x$', '$-2$', '$-1$', '$0$', '$1$', '$2$'], rows: [['$f(x)$', '$4$', '$1$', '$0$', '$1$', '$4$']] },
      options: ['Birebir ve örten', 'Birebir ama örten değil', 'Örten ama birebir değil', 'Ne birebir ne örten', 'Fonksiyon değil'],
      answer: 2,
      why: '$0$, $1$ ve $4$\'ün hepsine ok gelir: örten. Ama $f(-1) = f(1) = 1$: iki farklı eleman aynı yere gider, birebir değil.',
    },
    {
      k: 'explain',
      text: 'Hem birebir hem örten fonksiyona **eşleme** (bire bir eşleme) denir. Her elemanın karşı tarafta **tam bir** eşi vardır.\n\nSinemada seyirci ile koltuk arasındaki eşleşme budur. Eşlemenin tersi de bir eşlemedir: okları ters çevir.',
      viz: arrows(['1', '2', '3'], ['a', 'b', 'c'], [[0, 1], [1, 2], [2, 0]]),
    },
    {
      k: 'explain',
      text: '"$A$\'nın $3$ elemanı var" ne demek? $\\{1, 2, 3\\}$ ile $A$ arasında bir eşleme var demek. Saymak budur: elemanlara $1, 2, 3$ etiketlerini birebir ve eksiksiz dağıtmak.\n\nİki sonlu kümenin eleman sayısı eşittir, ancak ve ancak aralarında bir eşleme vardır.',
      viz: arrows(['1', '2', '3'], ['▲', '■', '●'], [[0, 0], [1, 1], [2, 2]], { names: ['{1, 2, 3}', 'A'] }),
      rule: 'İki küme arasında eşleme varsa bu kümeler aynı büyüklüktedir (aynı kardinaliteye sahiptir).',
    },
    {
      k: 'example',
      text: '**Teorem.** $A$\'nın $m$, $B$\'nin $n$ elemanı olsun ve $m > n$. O zaman $A$\'dan $B$\'ye birebir fonksiyon yoktur.',
      viz: arrows(['1', '2', '3', '4'], ['a', 'b', 'c'], [[0, 0], [1, 1], [2, 2, 'err'], [3, 2, 'err']], { note: '4 eleman, 3 yer: iki ok aynı yere düşer.' }),
      lines: [
        'Olmayana ergi: $f: A \\to B$ birebir olsun.',
        '$A$\'nın $m$ elemanı $m$ farklı yere gider.',
        'Bu yerler $B$\'nin elemanlarıdır, öyleyse $B$\'nin en az $m$ elemanı vardır.',
        'Yani $n \\geq m$. Oysa $m > n$ idi. Çelişki.',
        'Bu, güvercin yuvası ilkesinin fonksiyon diliyle söylenişidir.',
      ],
    },
    {
      k: 'input',
      text: '$A = \\{1, 2, 3\\}$, $B = \\{a, b, c, d, e\\}$. $A$\'dan $B$\'ye kaç tane **birebir** fonksiyon vardır?',
      viz: arrows(['1', '2', '3'], ['a', 'b', 'c', 'd', 'e'], [[0, 1], [1, 3], [2, 0]], { note: 'Birebir fonksiyonlardan biri' }),
      answer: 60,
      hints: ['$1$\'in gideceği yer için kaç seçenek var?', '$1$ için 5, $2$ için kalan 4, $3$ için kalan 3 seçenek.'],
      solution: '$1$ için $5$, $2$ için $4$, $3$ için $3$ seçenek: $5 \\cdot 4 \\cdot 3 = 60$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '"Her elemandan tek bir ok çıkar" birebirlik değildir; fonksiyon olmanın tanımıdır.\n\nBirebirlik **gelen** oklarla ilgilidir: hiçbir elemana iki ok gelmez. Örtenlik de gelen oklarla ilgilidir: her elemana en az bir ok gelir.',
      viz: { t: 'table', head: ['', 'Hangi ok?', 'Kaç tane?'], rows: [['Fonksiyon', 'çıkan', 'tam 1'], ['Birebir', 'gelen', 'en çok 1'], ['Örten', 'gelen', 'en az 1']] },
    },
    {
      k: 'quiz',
      text: '$A$\'nın $5$, $B$\'nin $3$ elemanı var. Hangisi **mümkündür**?',
      options: ['$A$\'dan $B$\'ye birebir bir fonksiyon', '$A$\'dan $B$\'ye bir eşleme', '$B$\'den $A$\'ya örten bir fonksiyon', '$A$\'dan $B$\'ye örten bir fonksiyon', '$B$\'den $A$\'ya bir eşleme'],
      answer: 3,
      why: '$A$\'nın 5 elemanı $B$\'nin 3 elemanını kapsayabilir: örten olur. $5 > 3$ olduğu için birebir olamaz; eşleme de olamaz. $B$\'den $A$\'ya ise yalnız 3 ok çıkar; 5 elemanı kapsayamaz.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1874',
      who: 'Georg Cantor',
      text: 'Cantor iki kümeyi saymadan, elemanlarını eşleştirerek karşılaştırdı. Bu fikir sonsuz kümelere de uygulanabiliyordu.\n\nSonuç şaşırtıcıydı: bazı sonsuz kümeler arasında eşleme kurulabiliyor, bazıları arasında kurulamıyordu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bir şifreleme fonksiyonu birebir olmalıdır; yoksa iki farklı mesaj aynı şifreye düşer ve geri çözülemez.\n\nT.C. kimlik numarası da bir eşlemedir: her vatandaşa tek numara, her numaraya tek vatandaş.',
      viz: arrows(['evet', 'hayır'], ['k7'], [[0, 0, 'err'], [1, 0, 'err']], { names: ['Mesaj', 'Şifre'], note: 'Birebir değil: "k7" hangi mesajdı?' }),
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Birebir: farklı girdi, farklı çıktı.\n- Örten: her hedef elemana ok gelir.\n- Eşleme = birebir + örten; aynı büyüklük demektir.\n\nKarıştırma: "her elemandan bir ok çıkar" fonksiyon olmaktır; birebirlik gelen okları sayar.',
    },
  ],
  gens: [
    // count functions between two finite sets
    (r, lv) => {
      const m = r.int(2, lv === 1 ? 4 : 5);
      const n = r.int(lv === 2 ? m : 2, lv === 1 ? 4 : 6);
      if (lv === 1) {
        return numQ({
          text: `$A$\'nın $${m}$, $B$\'nin $${n}$ elemanı var. $A$\'dan $B$\'ye kaç farklı fonksiyon tanımlanabilir?`,
          ans: n ** m,
          wrong: [m ** n, m * n, comb(n, m) || n + m, n ** (m - 1)],
          sol: [`$A$\'nın her elemanı $B$\'nin $${n}$ elemanından birine gidebilir.`, `$${m}$ eleman, her biri için $${n}$ seçenek: $${n}^${m} = ${n ** m}$`],
        });
      }
      if (lv === 2) {
        let p = 1;
        for (let i = 0; i < m; i++) p *= n - i;
        return numQ({
          text: `$A$\'nın $${m}$, $B$\'nin $${n}$ elemanı var. $A$\'dan $B$\'ye kaç tane **birebir** fonksiyon vardır?`,
          ans: p,
          wrong: [n ** m, comb(n, m), m ** n, p / m],
          sol: [`İlk eleman için $${n}$, ikinci için $${n - 1}$, ... seçenek: kullanılan yer bir daha kullanılmaz.`, `$${Array.from({ length: m }, (_, i) => n - i).join(' \\cdot ')} = ${p}$`],
        });
      }
      // onto functions from an m-element set onto a 2- or 3-element set
      const k = r.pick([2, 3]);
      const mm = r.int(k + 1, k === 2 ? 7 : 5);
      const ans = k === 2 ? 2 ** mm - 2 : 3 ** mm - 3 * 2 ** mm + 3;
      return numQ({
        text: `$A$\'nın $${mm}$, $B$\'nin $${k}$ elemanı var. $A$\'dan $B$\'ye kaç tane **örten** fonksiyon vardır?`,
        ans,
        wrong: k === 2 ? [2 ** mm, 2 ** mm - 1, mm * 2, 2 ** (mm - 1)] : [3 ** mm, 3 ** mm - 3 * 2 ** mm, 3 ** mm - 2 ** mm, 3 ** mm - 3],
        sol:
          k === 2
            ? [`Bütün fonksiyonlar: $2^${mm} = ${2 ** mm}$.`, 'Örten olmayanlar her şeyi tek bir elemana gönderir: $2$ tane.', `$${2 ** mm} - 2 = ${ans}$`]
            : [`Bütün fonksiyonlar: $3^${mm} = ${3 ** mm}$.`, `Bir elemanı açıkta bırakanlar: her biri için $2^${mm}$, üç seçenek: $3 \\cdot ${2 ** mm}$. Ama iki elemanı açıkta bırakan $3$ fonksiyon iki kez çıkarıldı.`, `$${3 ** mm} - ${3 * 2 ** mm} + 3 = ${ans}$`],
      });
    },
    // classify a function given by a table
    (r, lv) => {
      const m = lv === 1 ? 3 : r.int(3, 5);
      const n = lv === 1 ? 3 : r.int(3, 5);
      const target = r.pick(lv === 3 ? [BIJ, INJ, SUR, NONE] : [BIJ, SUR, NONE, INJ]);
      let vals: number[] = [];
      for (let t = 0; t < 300; t++) {
        vals = Array.from({ length: m }, () => r.int(0, n - 1));
        const inj = new Set(vals).size === m;
        const sur = new Set(vals).size === n;
        const kind = inj && sur ? BIJ : inj ? INJ : sur ? SUR : NONE;
        if (kind === target) break;
      }
      const inj = new Set(vals).size === m;
      const sur = new Set(vals).size === n;
      const kind = inj && sur ? BIJ : inj ? INJ : sur ? SUR : NONE;
      const B = 'abcde'.slice(0, n).split('');
      const miss = B.filter((_, i) => !vals.includes(i));
      const dup = vals.findIndex((v, i) => vals.indexOf(v) !== i);
      return mcq({
        text: `$f: \\{${Array.from({ length: m }, (_, i) => i + 1).join(', ')}\\} \\to \\{${B.join(', ')}\\}$ fonksiyonu tablodaki gibidir. Hangisi doğrudur?`,
        viz: { t: 'table', head: ['$x$', ...vals.map((_, i) => `$${i + 1}$`)], rows: [['$f(x)$', ...vals.map((v) => `$${B[v]}$`)]] },
        right: kind,
        wrong: KINDS.filter((x) => x !== kind),
        sol: [
          inj ? 'Bütün değerler farklı: birebir.' : `$f(${vals.indexOf(vals[dup]) + 1}) = f(${dup + 1}) = ${B[vals[dup]]}$: birebir değil.`,
          sur ? 'Hedef kümenin her elemanı en az bir kez çıkıyor: örten.' : `$${miss.join(', ')}$ hiç çıkmıyor: örten değil.`,
          `Cevap: ${kind}`,
        ],
      });
    },
    // classify a rule on an infinite set
    (r, lv) => {
      const items: [string, string, string][] = [
        ['f: \\mathbb{N} \\to \\mathbb{N}, \\; f(n) = n + 1', INJ, 'Farklı $n$ farklı $n + 1$ verir; ama $0$ hiçbir $n + 1$\'e eşit değil.'],
        ['f: \\mathbb{Z} \\to \\mathbb{Z}, \\; f(n) = n + 1', BIJ, 'Tersi $n - 1$ de $\\mathbb{Z}$\'de tanımlı: her tam sayının tek bir ön görüntüsü var.'],
        ['f: \\mathbb{N} \\to \\mathbb{N}, \\; f(n) = 2n', INJ, '$2a = 2b$ ise $a = b$; ama tek sayılara ok gelmez.'],
        ['f: \\mathbb{Z} \\to \\mathbb{Z}, \\; f(n) = -n', BIJ, 'Kendi tersidir: $f(f(n)) = n$.'],
        ['f: \\mathbb{Z} \\to \\mathbb{Z}, \\; f(n) = n^2', NONE, '$f(-1) = f(1)$: birebir değil. $2$ bir kare değil: örten değil.'],
        ['f: \\mathbb{N} \\to \\mathbb{N}, \\; f(n) = n^2', INJ, 'Negatif yok, $a^2 = b^2$ ise $a = b$; ama $2$ bir kare değil.'],
        ['f: \\mathbb{N} \\to \\mathbb{N}, \\; f(n) = \\lfloor n/2 \\rfloor', SUR, '$f(0) = f(1) = 0$: birebir değil. $f(2k) = k$: her $k$\'ya ok gelir. ($\\lfloor x \\rfloor$: $x$\'i aşmayan en büyük tam sayı.)'],
        ['f: \\mathbb{Z} \\to \\mathbb{Z}, \\; f(n) = 3n + 1', INJ, '$3a + 1 = 3b + 1$ ise $a = b$; ama $f(n) = 0$ olacak tam sayı yok.'],
        ['f: \\mathbb{Z} \\to \\mathbb{Z}, \\; f(n) = n - 7', BIJ, 'Tersi $n + 7$: her tam sayının tek ön görüntüsü var.'],
        ['f: \\mathbb{N} \\to \\mathbb{N}, \\; f(n) = n/2', NOTF, '$f(1) = \\frac{1}{2}$ doğal sayı değil: kural $\\mathbb{N}$\'ye gitmiyor.'],
        ['f: \\mathbb{Z} \\to \\mathbb{N}, \\; f(n) = |n|', SUR, '$|-3| = |3|$: birebir değil. Her doğal sayı kendisinin mutlak değeri: örten.'],
        ['f: \\mathbb{N} \\to \\mathbb{N}, \\; f(n) = n \\bmod 3', NONE, 'Değerler yalnız $0, 1, 2$: örten değil. $f(0) = f(3)$: birebir değil. ($n \\bmod 3$: $3$\'e bölümden kalan.)'],
      ];
      const pool = lv === 1 ? items.slice(0, 6) : lv === 2 ? items.slice(2, 10) : items.slice(5);
      const [f, kind, why] = r.pick(pool);
      return mcq({
        text: `$\\mathbb{N} = \\{0, 1, 2, \\dots\\}$ ve $\\mathbb{Z}$ tam sayılar olsun. $${f}$ için hangisi doğrudur?`,
        right: kind,
        wrong: KINDS.filter((x) => x !== kind),
        sol: [why, `Cevap: ${kind}`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Hilbert oteli
/** guest n in room n, for n = 1..k */
const fullHotel = (k: number) => Array.from({ length: k }, (_, i) => ({ room: i + 1, s: String(i + 1) }));

/** The infinite bus, in 20 small steps: first the old guests walk n → 2n, then the passengers walk k → 2k − 1. */
function busMove(step: number): Geo {
  const t = Math.min(step, 10) / 10;
  const u = Math.max(step - 10, 0) / 10;
  const old = fullHotel(8)
    .map((g) => ({ ...g, room: g.room * (1 + t) }))
    .filter((g) => g.room <= 8.01);
  const bus = [1, 2, 3, 4].map((k) => ({ room: k + u * (k - 1), y: 2.3 - 1.8 * u, s: String(k), tone: 'info' as const }));
  return hotel(8, [...old, ...bus], { top: 2.75, free: step >= 10 && step < 20 ? [1, 3, 5, 7] : [], texts: step < 20 ? [{ at: [5.6, 2.3], s: 'otobüs', tone: 'info' }] : [] });
}

/** a hotel with 5 rooms: everybody moves one room to the right, the last guest has no room */
function finiteHotel(): Geo {
  const h = hotel(5, fullHotel(5), { closed: true, top: 1.9, note: 'Sonlu otel: 5 numaradaki misafirin gideceği oda yok.' });
  const pts = { ...h.pts };
  const segs = [...(h.segs ?? [])];
  for (let n = 1; n <= 5; n++) {
    pts[`U${n}`] = [n - 0.32, 1.45];
    pts[`W${n}`] = [n + 0.32, 1.45];
    segs.push({ s: `U${n}W${n}`, arrow: true, tone: n < 5 ? 'acc' : 'err' });
  }
  return { ...h, pts, segs, texts: [...(h.texts ?? []), { at: [5.75, 1.45], s: '?', tone: 'err' }], hide: Object.keys(pts) };
}

const hilbert: Lesson = {
  id: 'ileri-hilbert-oteli',
  goal: 'Hilbert oteli örnekleriyle sayılabilir sonsuzluğu açıklayabilir ve ℕ ile bir alt kümesi arasında eşleme kurabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir otelin sonsuz çok odası var: $1, 2, 3, \\dots$ Bütün odalar dolu. Kapıdan yeni bir misafir giriyor.\n\nResepsiyon diyor ki: "Yerimiz var." Hiç kimseyi çıkarmadan bu nasıl olur?',
      viz: hotel(7, [...fullHotel(7), { room: -0.7, s: '?', tone: 'warn' }], { left: -2, texts: [{ at: [-1.2, 1.3], s: 'yeni misafir', tone: 'warn' }] }),
    },
    {
      k: 'explain',
      text: 'Anons: "$n$ numaralı odadaki misafir $n + 1$ numaralı odaya geçsin."\n\nHerkesin gideceği bir oda var, kimse açıkta kalmıyor. $1$ numara boşalıyor. Sürgüyle yeni misafir sayısını değiştir: $n \\to n + k$ kaydırması $k$ oda boşaltır.',
      viz: {
        t: 'dyn',
        param: { label: 'Yeni misafir', min: 1, max: 4, value: 1 },
        view: (k) => ({ t: 'numline', min: 1, max: 9, marks: Array.from({ length: k }, (_, i) => ({ x: i + 1, label: 'boş', tone: 'ok' as const })), jumps: [1, 2, 3].map((n) => ({ from: n, to: n + k })) }),
        caption: (k) => `$n \\to n + ${k}$: $1$${k > 1 ? ` ile $${k}$ arası` : ''} boşalır.`,
      },
      rule: 'Dolu Hilbert oteline k yeni misafir: n numaralı misafir n + k\'ye geçer, 1..k boşalır.',
    },
    {
      k: 'quiz',
      text: 'Otel dolu ve $5$ yeni misafir geliyor. Herkes $n \\to n + 5$ kuralıyla taşınıyor. $17$ numaralı odadaki misafir hangi odaya gider?',
      viz: hotel(10, fullHotel(5).map((g) => ({ ...g, room: g.room + 5 })), { free: [1, 2, 3, 4, 5] }),
      options: ['$12$', '$85$', '$17$', '$22$', '$5$'],
      answer: 3,
      why: '$17 + 5 = 22$. $12$ ters yöne kaydırmaktan, $85$ çarpmaktan gelir. Boşalan odalar $1$\'den $5$\'e kadardır.',
    },
    {
      k: 'explain',
      text: 'Şimdi sonsuz uzunlukta bir otobüs geliyor: yolcular $1, 2, 3, \\dots$ Kaydırma işe yaramaz; sonsuz oda boşaltmak gerek.\n\nAnons: "$n$ numaradaki misafir $2n$\'ye geçsin." Eskiler çift odalara gider, **tek** odaların hepsi boşalır. Otobüsün $k$. yolcusu $2k - 1$ numaraya girer.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 20, value: 0 },
        view: busMove,
        caption: (v) => (v === 0 ? 'Bütün odalar dolu. Otobüs kapıda.' : v < 10 ? 'Eski misafirler yürüyor: $n \\to 2n$.' : v === 10 ? 'Eskiler çift odalarda. Tek odaların hepsi boş.' : v < 20 ? 'Yolcular yerleşiyor: $k \\to 2k - 1$.' : 'Herkesin bir odası var; hiçbir odada iki kişi yok.'),
        play: true,
      },
    },
    {
      k: 'example',
      text: 'Bu yerleşimin işe yaradığını ispatla: her misafir bir oda alır ve hiçbir odada iki kişi kalmaz.',
      viz: hotel(8, [...fullHotel(4).map((g) => ({ ...g, room: 2 * g.room })), ...fullHotel(4).map((g) => ({ ...g, room: 2 * g.room - 1, tone: 'info' as const }))], {
        top: 1.75,
        texts: [
          { at: [2, 1.45], s: 'eski: çift oda', tone: 'acc' },
          { at: [6, 1.45], s: 'yolcu: tek oda', tone: 'info' },
        ],
      }),
      lines: [
        'Eskiler: $n \\to 2n$ birebir: $2a = 2b$ ise $a = b$.',
        'Yeniler: $k \\to 2k - 1$ birebir, çünkü $2a - 1 = 2b - 1$ ise $a = b$.',
        'Eskiler çift odaya, yeniler tek odaya gider: iki grup çakışmaz.',
        'Her çift oda $2n$ bir eski misafire, her tek oda $2k - 1$ bir yeni yolcuya ait.',
        'Sonuç: misafirler ile odalar arasında bir eşleme var.',
      ],
    },
    {
      k: 'explain',
      text: '$\\mathbb{N}$ ile eşlenebilen kümeye **sayılabilir sonsuz** denir. Böyle bir kümenin elemanlarına $1., 2., 3., \\dots$ diye sıra numarası verilebilir.\n\n$n \\leftrightarrow 2n$ eşlemesi gösteriyor: çift sayılar, doğal sayılar kadardır. Parça, bütünle aynı büyüklükte. Sonlu kümelerde bu imkânsızdır.',
      viz: arrows(['0', '1', '2', '3', '…'], ['0', '2', '4', '6', '…'], [[0, 0], [1, 1], [2, 2], [3, 3]], { names: ['Doğal sayılar', 'Çift sayılar'] }),
      rule: 'Sayılabilir sonsuz küme: ℕ ile arasında eşleme olan küme. Çift sayılar sayılabilir sonsuzdur (n ↔ 2n).',
    },
    {
      k: 'quiz',
      text: 'Pozitif tam sayılar $\\{1, 2, 3, \\dots\\}$ ile pozitif **tek** sayılar arasında hangisi bir eşlemedir?',
      options: ['$n \\to 2n$', '$n \\to 2n - 1$', '$n \\to n + 1$', '$n \\to n^2$', '$n \\to 2n + 3$'],
      answer: 1,
      why: '$2n - 1$: $1, 3, 5, \\dots$ Her tek sayıya tam bir ok gelir. $2n$ çift sayılara gider. $2n + 3$ birebirdir ama $1$ ve $3$\'e ok gelmez: örten değil.',
    },
    {
      k: 'input',
      text: 'Sonsuz otobüsün yolcuları $k \\to 2k - 1$ kuralıyla yerleşiyor. $25$. yolcu kaç numaralı odaya girer?',
      viz: { t: 'table', head: ['Yolcu $k$', '$1$', '$2$', '$3$', '…', '$25$'], rows: [['Oda', '$1$', '$3$', '$5$', '…', '?']] },
      answer: 49,
      hints: ['$k = 25$ koy.'],
      solution: '$2 \\cdot 25 - 1 = 49$. Tek numaralı bir oda: eski misafirlerin hiçbiri orada değil.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '"Sonsuz + 1 = sonsuz" bir sayı işlemi değildir. Söylenen şudur: bir sayılabilir sonsuz kümeye bir eleman eklenince yine $\\mathbb{N}$ ile eşlenebilir.\n\nSonlu otelde bu hile çalışmaz: son odadaki misafirin gideceği oda yoktur.',
      viz: finiteHotel(),
    },
    {
      k: 'quiz',
      text: 'Bütün odaları dolu Hilbert oteli için hangisi **doğrudur**?',
      options: ['Yeni bir misafir ancak biri çıkarsa yerleşir.', 'Sonlu sayıda yeni misafir yerleşir, sonsuz sayıda yerleşmez.', 'Sonsuz çok yeni misafir de yerleştirilebilir.', 'Misafir sayısı oda sayısından fazladır.', 'Yeni misafir gelince bazı odalarda iki kişi kalır.'],
      answer: 2,
      why: '$n \\to 2n$ taşıması tek odaların hepsini boşaltır; sayılabilir sonsuz yeni misafir oraya sığar. Hiçbir odada iki kişi kalmaz.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1638 – 1920\'ler',
      who: 'Galileo, David Hilbert',
      text: 'Galileo 1638\'de bir tuhaflık fark etti: kare sayılar ($1, 4, 9, \\dots$) doğal sayılarla tek tek eşlenebiliyor; oysa doğal sayıların çoğu kare değil.\n\nHilbert 1920\'lerde Göttingen\'deki derslerinde sonsuzluğun bu davranışını otel örneğiyle anlattı.',
      viz: { t: 'numline', min: 0, max: 16, marks: [1, 2, 3, 4].map((n) => ({ x: n * n, label: `${n}²` })) },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bilgisayar programları sonlu metinlerdir. Bu yüzden bütün olası programlar bir listeye dizilebilir: sayılabilir sonsuzdurlar.\n\nBir arama motorunun dizini de yeni sayfa geldikçe büyür; her sayfaya bir sıra numarası verilmesi, bu fikrin gündelik hâlidir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $n \\to n + k$: $k$ yeni misafire yer açar.\n- $n \\to 2n$: sonsuz yeni misafire yer açar.\n- Sayılabilir sonsuz: $\\mathbb{N}$ ile eşlenebilen küme.\n\nKarıştırma: sonlu kümede parça bütünden küçüktür; sonsuz kümede parça bütünle aynı büyüklükte olabilir.',
    },
  ],
  gens: [
    // where does a guest go
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(2, 30);
        const n = r.int(5, 200);
        return numQ({
          text: `Hilbert oteli dolu. $${k}$ yeni misafir için herkes $n \\to n + ${k}$ kuralıyla taşınıyor. $${n}$ numaralı odadaki misafir hangi odaya gider?`,
          ans: n + k,
          wrong: [n - k > 0 ? n - k : n * k, n * k, n + k - 1, k],
          sol: [`Yeni oda $n + ${k}$: $${n} + ${k} = ${n + k}$`, `$1$'den $${k}$${ek(k, 'e')} kadar olan odalar yeni misafirlere kalır.`],
        });
      }
      if (lv === 2) {
        const n = r.int(10, 300);
        const old = r.bool();
        return numQ({
          text: old
            ? `Sonsuz bir otobüs geliyor. Eski misafirler $n \\to 2n$, otobüs yolcuları $k \\to 2k - 1$ kuralıyla yerleşiyor. Eskiden $${n}$ numarada kalan misafir hangi odaya gider?`
            : `Sonsuz bir otobüs geliyor. Eski misafirler $n \\to 2n$, otobüs yolcuları $k \\to 2k - 1$ kuralıyla yerleşiyor. Otobüsün $${n}$. yolcusu hangi odaya girer?`,
          ans: old ? 2 * n : 2 * n - 1,
          wrong: old ? [2 * n - 1, n + 1, 2 * n + 1, n] : [2 * n, 2 * n + 1, n, n + 1],
          sol: [old ? `Eski misafir: $2 \\cdot ${n} = ${2 * n}$` : `Yolcu: $2 \\cdot ${n} - 1 = ${2 * n - 1}$`],
        });
      }
      const bus = r.int(0, 2);
      const n = r.int(5, 120);
      const room = 3 * n - bus;
      const who = bus === 0 ? `Eskiden $${n}$ numarada kalan misafir` : `${bus}. otobüsün $${n}$. yolcusu`;
      return numQ({
        text: `İki sonsuz otobüs geliyor. Eski misafirler $n \\to 3n$, 1. otobüsün yolcuları $k \\to 3k - 1$, 2. otobüsün yolcuları $k \\to 3k - 2$ kuralıyla yerleşiyor. ${who} hangi odaya gider?`,
        ans: room,
        wrong: [3 * n, 3 * n - 1, 3 * n - 2, 2 * n, 3 * n + 1].filter((x) => x !== room),
        sol: ['Odalar $3$\'e bölümden kalana göre üç gruba ayrılır: kalan $0$ eskilere, $2$ birinci otobüse, $1$ ikinci otobüse.', `${who}: $${bus === 0 ? `3 \\cdot ${n}` : `3 \\cdot ${n} - ${bus}`} = ${room}$`],
      });
    },
    // who is in this room
    (r, lv) => {
      if (lv < 3) {
        const room = r.int(10, lv === 1 ? 80 : 400);
        const even = room % 2 === 0;
        return numQ({
          text: `Eski misafirler $n \\to 2n$, sonsuz otobüsün yolcuları $k \\to 2k - 1$ kuralıyla yerleşti. Şimdi $${room}$ numaralı odada kalan kişi ${even ? 'eskiden kaç numaralı odadaydı' : 'otobüsün kaçıncı yolcusudur'}?`,
          ans: even ? room / 2 : (room + 1) / 2,
          wrong: even ? [room * 2, room / 2 + 1, room - 1, room] : [(room - 1) / 2, room * 2 - 1, room, (room + 3) / 2],
          sol: even ? [`Oda çift: bir eski misafir. $2n = ${room}$`, `$n = ${room / 2}$`] : [`Oda tek: bir otobüs yolcusu. $2k - 1 = ${room}$`, `$k = ${(room + 1) / 2}$`],
        });
      }
      const room = r.int(20, 400);
      const rem = room % 3;
      const idx = rem === 0 ? room / 3 : (room + (3 - rem)) / 3;
      const grp = rem === 0 ? 'eski misafirlerden' : rem === 2 ? '1. otobüsün yolcularından' : '2. otobüsün yolcularından';
      return numQ({
        text: `Eski misafirler $n \\to 3n$, 1. otobüs $k \\to 3k - 1$, 2. otobüs $k \\to 3k - 2$ kuralıyla yerleşti. $${room}$ numaralı odadaki kişi kendi grubunun kaçıncı kişisidir?`,
        ans: idx,
        wrong: [Math.floor(room / 3), idx + 1, room, Math.floor(room / 2)],
        sol: [`$${room}$${ek(room, 'i')} $3$'e böl: kalan $${rem}$. Bu oda ${grp} birine ait.`, rem === 0 ? `$3n = ${room}$, $n = ${idx}$` : `$3k - ${3 - rem} = ${room}$, $k = ${idx}$`],
      });
    },
    // empty rooms after a move
    (r, lv) => {
      const N = lv === 3 ? r.int(30, 500) : r.int(20, 200);
      if (lv === 3) {
        const s = Math.floor(Math.sqrt(N));
        return numQ({
          text: `Otel dolu. Herkes $n \\to n^2$ kuralıyla taşınıyor (Galileo'nun kareleri). $1$'den $${N}$${ek(N, 'e')} kadar olan odalardan kaç tanesi **boş** kalır?`,
          ans: N - s,
          wrong: [s, N - s + 1, N - s - 1, Math.floor(N / 2)],
          sol: [`Dolu odalar kare sayılardır: $1, 4, 9, \\dots, ${s * s}$.`, `$${s}^2 \\leq ${N} < ${s + 1}^2$: $${s}$ dolu oda.`, `Boş: $${N} - ${s} = ${N - s}$`],
        });
      }
      const a = lv === 1 ? 2 : 3;
      const full = Math.floor(N / a);
      return numQ({
        text: `Otel dolu. Herkes $n \\to ${a}n$ kuralıyla taşınıyor. $1$'den $${N}$${ek(N, 'e')} kadar olan odalardan kaç tanesi **boş** kalır?`,
        ans: N - full,
        wrong: [full, N - full + 1, N - full - 1, N],
        sol: [`Dolu odalar $${a}$${ek(a, 'in')} katlarıdır: $${a}, ${2 * a}, \\dots, ${a * full}$, toplam $${full}$ oda.`, `Boş: $${N} - ${full} = ${N - full}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Kesirler sayılabilir
const kesirler: Lesson = {
  id: 'ileri-kesirler-sayilabilir',
  goal: 'ℤ\'nin ve pozitif kesirlerin sayılabilir olduğunu bir sıralama kurarak gösterebilir ve bu sıralamada bir elemanın yerini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Tam sayılar iki yöne sonsuz uzanır. Kesirler daha da sıktır: iki kesir arasında her zaman başka bir kesir vardır.\n\nBu kümeler $\\mathbb{N}$\'den "daha büyük" mü? Yoksa onların da her elemanına bir sıra numarası verebilir miyiz?',
      viz: {
        t: 'dyn',
        param: { label: 'En büyük payda', min: 1, max: 12, value: 3 },
        view: (n) => ({ t: 'numline', min: 0, max: 1, step: 0.25, marks: farey(n).map(([p, q]) => ({ x: p / q, tone: q === n ? ('info' as const) : ('acc' as const) })) }),
        caption: (n) => `$0$ ile $1$ arasında paydası en çok $${n}$ olan $${farey(n).length}$ kesir. Payda büyüdükçe aralar dolar.`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Tam sayılar: $0$\'dan başla, sağa ve sola sırayla zıpla: $0, 1, -1, 2, -2, 3, -3, \\dots$\n\nHer tam sayı sonlu adımda gelir: $z > 0$ ise $2z$. sırada, $z \\leq 0$ ise $(-2z + 1)$. sırada. Bu bir eşlemedir: $\\mathbb{Z}$ sayılabilirdir.',
      viz: {
        t: 'dyn',
        param: { label: 'Sıra', min: 1, max: 9, value: 1 },
        view: (k) => ({
          t: 'numline',
          min: -4,
          max: 4,
          marks: Array.from({ length: k }, (_, i) => ({ x: zAt(i + 1) || 0, tone: i + 1 === k ? ('acc' as const) : ('ok' as const) })),
          jumps: k > 1 ? [{ from: zAt(k - 1) || 0, to: zAt(k), label: `${k}.` }] : [],
        }),
        caption: (k) => `${k}. sırada $${tex(zAt(k) || 0)}$ var. Liste: $${Array.from({ length: k }, (_, i) => tex(zAt(i + 1) || 0)).join(', ')}$`,
        play: true,
      },
      rule: 'ℤ sayılabilirdir: 0, 1, −1, 2, −2, … sırası her tam sayıya bir sıra numarası verir.',
    },
    {
      k: 'quiz',
      text: '$0, 1, -1, 2, -2, 3, -3, \\dots$ listesinde $0$ birinci sıradadır. Onuncu sıradaki sayı hangisidir?',
      viz: { t: 'numline', min: -5, max: 5, marks: [1, 2, 3, 4, 5].map((k) => ({ x: zAt(k) || 0, label: `${k}.`, tone: 'ok' as const })) },
      options: ['$-5$', '$10$', '$-4$', '$4$', '$5$'],
      answer: 4,
      why: 'Çift sıralarda pozitifler var: $2z$. sırada $z$. $10 = 2 \\cdot 5$, öyleyse $5$. $-5$ on birinci sıradadır.',
    },
    {
      k: 'explain',
      text: 'Pozitif kesirleri bir tabloya yaz: $p$. satır, $q$. sütunda $\\frac{p}{q}$ olsun. Her pozitif kesir bu tabloda bir yerde görünür.\n\nAma satır satır gidemezsin: ilk satır hiç bitmez. Başka bir yol gerekir.',
      viz: qTable(),
    },
    {
      k: 'explain',
      text: '**Köşegenler** boyunca git: önce $p + q = 2$, sonra $p + q = 3$, sonra $4$... Her köşegen sonludur.\n\nSadeleşebilen kesirleri ($\\frac{2}{2}$, $\\frac{2}{4}$) atla; onlar daha önce geldi. Sürgüyle listede ilerle.',
      viz: {
        t: 'dyn',
        param: { label: 'Sıra', min: 1, max: 11, value: 4 },
        view: (k) => qGrid(5, (p, q) => (qPos(p, q) === k ? 'acc' : qPos(p, q) > 0 && qPos(p, q) < k ? 'ok' : 'dim')),
        caption: (k) => `${k}. kesir: $\\frac{${QLIST[k - 1][0]}}{${QLIST[k - 1][1]}}$. Liste: $${QLIST.slice(0, k)
          .map(([p, q]) => `\\tfrac{${p}}{${q}}`)
          .join(', ')}$`,
        play: true,
      },
      rule: 'Pozitif kesirler sayılabilirdir: p + q = 2, 3, 4, … köşegenlerini sırayla dolaş, sadeleşenleri atla.',
    },
    {
      k: 'quiz',
      text: 'Köşegen sırasında (her köşegende $p$ büyükten küçüğe, sadeleşenler atlanır) liste $\\frac{1}{1}, \\frac{2}{1}, \\frac{1}{2}, \\frac{3}{1}, \\frac{1}{3}, \\dots$ diye başlar. $\\frac{3}{2}$ kaçıncı sıradadır?',
      viz: qGrid(4, (p, q) => (p === 3 && q === 2 ? 'warn' : 'fg')),
      options: ['$5$', '$6$', '$7$', '$8$', '$9$'],
      answer: 2,
      why: '$p + q = 5$ köşegeni: $\\frac{4}{1}, \\frac{3}{2}, \\frac{2}{3}, \\frac{1}{4}$. Önceki köşegenlerden $5$ kesir geldi ($\\frac{2}{2}$ atlandı). $\\frac{4}{1}$ altıncı, $\\frac{3}{2}$ yedinci.',
    },
    {
      k: 'example',
      text: '**Teorem.** Pozitif kesirlerin kümesi sayılabilir sonsuzdur.',
      viz: qGrid(5, (p, q) => (p + q === 5 ? 'acc' : p + q < 5 ? 'ok' : 'dim'), { note: 'p + q = 5 köşegeni: 4 hücre. Ondan önce 1 + 2 + 3 = 6 hücre.' }),
      lines: [
        '$\\frac{p}{q}$ kesri, $p + q = s$ numaralı köşegendedir.',
        '$s$. köşegende $s - 1$ hücre var: sonlu.',
        'Öyleyse $\\frac{p}{q}$\'den önce sonlu sayıda hücre gelir.',
        'Her kesir sonlu adımda listeye girer; atlananlar listeyi bozmaz.',
        'Sıra numarası, $\\mathbb{N}$ ile bir eşleme verir.',
        'Negatifler için: $0$, sonra her kesrin önce artısı, sonra eksisi. $\\mathbb{Q}$ da sayılabilir.',
      ],
    },
    {
      k: 'input',
      text: 'Tabloda (sadeleşenler dahil) $p + q = 2, 3, \\dots, 10$ köşegenlerinde toplam kaç hücre vardır?',
      viz: qGrid(4, (p, q) => (({ 2: 'acc', 3: 'info', 4: 'vio' }) as Record<number, Tone>)[p + q] ?? 'dim'),
      answer: 45,
      hints: ['$s$. köşegende $s - 1$ hücre var.', '$1 + 2 + \\dots + 9$'],
      solution: 'Köşegenlerdeki hücre sayıları $1, 2, \\dots, 9$. Toplam $\\frac{9 \\cdot 10}{2} = 45$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Bir sıralama ancak **her** eleman sonlu adımda geliyorsa işe yarar.\n\n$\\frac{1}{1}, \\frac{1}{2}, \\frac{1}{3}, \\dots$ diye ilk satırdan gidersen $\\frac{2}{1}$\'e hiç ulaşamazsın. Sonsuz bir liste, bir sonsuz parçayı bitirmeden başka yere geçemez.',
      viz: qGrid(4, (p, q) => (p === 1 ? 'err' : p === 2 && q === 1 ? 'warn' : 'dim'), {
        pts: Object.fromEntries([1, 2, 3, 4].flatMap((i) => [[`A${i}`, [2 * i + 0.55, -0.65]], [`B${i}`, [2 * i + 1.45, -0.65]]])) as Record<string, [number, number]>,
        segs: [1, 2, 3, 4].map((i) => ({ s: `A${i}B${i}`, arrow: true, tone: 'err' as const })),
        texts: [{ at: [9.8, -0.65], s: '…', tone: 'err' }],
        note: 'İlk satır hiç bitmez: 2/1’e sıra gelmez.',
      }),
      rule: 'Bir sonsuz liste, ancak her eleman sonlu sayıda adımdan sonra geliyorsa bir eşleme verir.',
    },
    {
      k: 'quiz',
      text: 'Hangi sıralama $\\mathbb{N} \\times \\mathbb{N}$\'nin bütün $(a, b)$ ikililerini ($a, b \\geq 1$) sonlu adımlarda listeler?',
      options: ['$a = 1$ için bütün $b$\'ler, sonra $a = 2$ için bütün $b$\'ler, ...', 'Önce $a = b$ olanlar, sonra diğerleri', '$a + b = 2, 3, 4, \\dots$ köşegenleri sırayla', 'Önce $b = 1$ için bütün $a$\'lar, sonra $b = 2$, ...', 'Rastgele seçerek'],
      answer: 2,
      why: 'Her köşegen sonludur; $(a, b)$ ikilisi $a + b$. köşegende sonlu adımda gelir. Satır ya da sütun sırası ilk satırda sonsuza dek kalır; "önce $a = b$" de hiç bitmez.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1874',
      who: 'Georg Cantor',
      text: 'Cantor, 1874 tarihli makalesinde rasyonel sayıların, hatta tam katsayılı polinomların kökü olan bütün **cebirsel** sayıların sayılabilir olduğunu gösterdi.\n\nAynı makalede gerçel sayıların sayılamayacağını da ispatladı. İki sonucun yan yana gelmesi büyük şaşkınlık yarattı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '**Cantor eşleme fonksiyonu**, iki doğal sayıyı köşegen sırasıyla tek bir doğal sayıya çevirir ve geri açar (tahtada: $(a, b)$ ikilisinin numarası). Hesaplanabilirlik kuramında ve bazı veri yapılarında iki anahtarı tek anahtarda saklamak için kullanılır.\n\nBir arama programı da kesirleri köşegen sırasıyla tarayınca hiçbirini atlamaz.',
      viz: { t: 'table', head: ['', '$b{=}0$', '$b{=}1$', '$b{=}2$'], rows: [0, 1, 2].map((a) => [`$a{=}${a}$`, ...[0, 1, 2].map((b) => `$${((a + b) * (a + b + 1)) / 2 + b}$`)]) },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\mathbb{Z}$: $0, 1, -1, 2, -2, \\dots$ sırası.\n- Kesirler: $p + q$ köşegenleri boyunca, sadeleşenleri atla.\n- $\\mathbb{N}$, $\\mathbb{Z}$ ve $\\mathbb{Q}$ aynı büyüklüktedir.\n\nKarıştırma: "sık" (her iki kesir arasında başka kesir var) olmak "daha çok eleman" demek değildir.',
    },
  ],
  gens: [
    // positions in 0, 1, −1, 2, −2, …
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(4, 40);
        const z = zAt(k);
        return numQ({
          text: `$0, 1, -1, 2, -2, 3, -3, \\dots$ listesinde $0$ birinci sıradadır. $${k}$. sıradaki tam sayı kaçtır?`,
          ans: z,
          wrong: [-z, z + (z > 0 ? 1 : -1), k, Math.floor(k / 2)],
          positive: false,
          sol: [k % 2 === 0 ? `$${k}$ çift: pozitif bir sayı. $2z = ${k}$, $z = ${z}$` : `$${k}$ tek: sıfır ya da negatif. $-2z + 1 = ${k}$, $z = ${tex(z)}$`],
        });
      }
      const z = lv === 2 ? r.int(-30, 30) : r.pick([r.int(-500, -40), r.int(40, 500)]);
      return numQ({
        text: `$0, 1, -1, 2, -2, 3, -3, \\dots$ listesinde $0$ birinci sıradadır. $${tex(z)}$ kaçıncı sıradadır?`,
        ans: zPos(z),
        wrong: [zPos(-z), Math.abs(z), 2 * Math.abs(z) - 1 || 3, zPos(z) + 2],
        sol: [z > 0 ? `$${z} > 0$: pozitifler çift sıralarda, $${z}$ sayısı $2 \\cdot ${z} = ${2 * z}$. sırada.` : `$${tex(z)} \\leq 0$: sırası $-2z + 1 = ${-2 * z} + 1 = ${-2 * z + 1}$.`],
      });
    },
    // the diagonal list of fractions
    (r, lv) => {
      if (lv === 3) {
        const k = r.int(12, 60);
        const [p, q] = QLIST[k - 1];
        const [p1, q1] = QLIST[k];
        const [p0, q0] = QLIST[k - 2];
        return fracQ({
          text: `Pozitif kesirler köşegen sırasıyla listeleniyor: $p + q = 2, 3, \\dots$; her köşegende $p$ büyükten küçüğe; sadeleşebilen kesirler atlanıyor. Listenin $${k}$. kesri hangisidir?`,
          ans: [p, q],
          wrong: [[q, p], [p1, q1], [p0, q0], [p + 1, q]],
          sol: [`Köşegenleri tek tek say; her köşegende sade kesirleri ekle.`, `$${k - 1}$. kesir $\\frac{${p0}}{${q0}}$, $${k}$. kesir $\\frac{${p}}{${q}}$.`],
        });
      }
      const k = r.int(lv === 1 ? 4 : 10, lv === 1 ? 12 : 40);
      const [p, q] = QLIST[k - 1];
      const s = p + q;
      const before = QLIST.filter(([a, b]) => a + b < s).length;
      return numQ({
        text: `Pozitif kesirler köşegen sırasıyla listeleniyor: $p + q = 2, 3, \\dots$; her köşegende $p$ büyükten küçüğe; sadeleşebilen kesirler atlanıyor. $\\frac{${p}}{${q}}$ kaçıncı sıradadır?`,
        ans: k,
        wrong: [qPos(q, p), k + 1, k - 1, ((s - 1) * (s - 2)) / 2 + q],
        sol: [`$\\frac{${p}}{${q}}$, $p + q = ${s}$ köşegeninde.`, `Önceki köşegenlerde $${before}$ sade kesir var.`, `Bu köşegende sırası: $${QLIST.filter(([a, b]) => a + b === s && a >= p).map(([a, b]) => `\\tfrac{${a}}{${b}}`).join(', ')}$`, `Cevap: $${before} + ${k - before} = ${k}$`],
      });
    },
    // the full table without skipping: index = (s−1)(s−2)/2 + q
    (r, lv) => {
      const top = lv === 1 ? 6 : lv === 2 ? 15 : 40;
      const p = r.int(1, top);
      const q = r.int(1, top);
      const s = p + q;
      const ans = ((s - 1) * (s - 2)) / 2 + q;
      return numQ({
        text: `Tablonun bütün hücreleri (sadeleşenler dahil) köşegen sırasıyla numaralanıyor: $p + q = 2, 3, \\dots$; her köşegende $p$ büyükten küçüğe. $\\frac{${p}}{${q}}$ hücresi kaçıncıdır?`,
        ans,
        wrong: [((s - 1) * (s - 2)) / 2 + p, ((s - 1) * (s - 2)) / 2, (s * (s - 1)) / 2 + q, ans - 1],
        sol: [`Köşegen $s = ${s}$. Önceki köşegenlerde $1 + 2 + \\dots + ${s - 2} = ${((s - 1) * (s - 2)) / 2}$ hücre var.`, `Bu köşegende $p$ değeri $${s - 1}$${ek(s - 1, 'den')} başlar; $\\frac{${p}}{${q}}$ hücresi $${q}$. sırada.`, `Cevap: $${((s - 1) * (s - 2)) / 2} + ${q} = ${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Cantor'un köşegen yöntemi
/** the six listed numbers of the lesson (digits after "0,") */
const LIST6 = ['141592', '718281', '335333', '500000', '246852', '995127'];
/** the diagonal rule of the lesson: a 5 becomes 4, every other digit becomes 5 */
const flip = (c: string) => (c === '5' ? '4' : '5');

const diagTable = (rows: string[], upto: number) => ({
  t: 'table' as const,
  head: ['', ...rows[0].split('').map((_, j) => `${j + 1}.`)],
  rows: rows.map((r, i) => [`$r_{${i + 1}}$`, ...r.split('').map((c, j) => (i === j && j < upto ? `**${c}**` : c))]),
});

/** The list as a drawing that fits a small board: row n is r_n = 0,…; the first `upto` digits of the diagonal are circled.
 *  `withD`: the new number d stands under the list, with as many digits as there are circles. */
function diagGeo(rows: string[], upto: number, withD = false): Geo {
  const n = rows.length;
  const len = rows[0].length;
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  // rows are close together, so the drawing stays low and its digits stay large on a small board
  const g = 0.72;
  const last = -(n - 1) * g;
  const yD = last - 1.1;
  const pts: Record<string, [number, number]> = { Z1: [-2.3, withD ? yD - 0.45 : last - 0.5], Z2: [len + 0.3, 0.5] };
  const texts: Txt[] = [];
  rows.forEach((r, i) => {
    texts.push({ at: [-1.35, -i * g], s: `r${SUB[i + 1]} = 0,`, tone: 'dim' });
    r.split('').forEach((c, j) => texts.push({ at: [j, -i * g], s: c }));
    texts.push({ at: [len, -i * g], s: '…', tone: 'dim' });
  });
  const marked = Math.min(upto, n, len);
  for (let i = 0; i < marked; i++) pts[`D${i + 1}`] = [i, -i * g];
  const segs: NonNullable<Geo['segs']> = [];
  if (withD) {
    pts.U = [-2.2, last - 0.55];
    pts.W = [len + 0.2, last - 0.55];
    segs.push({ s: 'UW', tone: 'dim' });
    texts.push({ at: [-1.35, yD], s: 'd = 0,', tone: 'warn' });
    for (let j = 0; j < marked; j++) texts.push({ at: [j, yD], s: flip(rows[j][j]), tone: 'warn' });
    texts.push({ at: [marked, yD], s: '…', tone: 'warn' });
  }
  return { t: 'geo', pts, segs, circles: Array.from({ length: marked }, (_, i) => ({ c: `D${i + 1}`, r: 0.33, tone: 'acc' as const, fill: 'acc' as const })), texts, hide: Object.keys(pts) };
}

const kosegen: Lesson = {
  id: 'ileri-cantor-kosegen',
  goal: 'Köşegen yöntemiyle 0 ile 1 arasındaki gerçel sayıların sayılamayacağını ispatlayabilir ve bir listeye göre köşegen sayıyı kurabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\mathbb{Z}$ sayılabilir, kesirler de sayılabilir. Belki **her** sonsuz küme sayılabilirdir?\n\n$0$ ile $1$ arasındaki bütün gerçel sayıları bir listeye dizmeyi dene: $r_1, r_2, r_3, \\dots$ Hiçbirini atlamadan yapılabilir mi?',
      viz: { t: 'numline', min: 0, max: 1, step: 0.1, marks: LIST6.map((r, i) => ({ x: Number(`0.${r}`), label: `r${'₁₂₃₄₅₆'[i]}` })) },
    },
    {
      k: 'explain',
      text: 'Her gerçel sayı ondalık açılımla yazılır: $0{,}a_1 a_2 a_3 \\dots$ Örneğin $\\frac{1}{3} = 0{,}333\\dots$\n\nBirinin liste yaptığını **varsay**. Satır $n$\'de $r_n$ sayısının basamakları yazılı. Daire içindeki rakamlar **köşegeni** oluşturur: $r_n$\'nin $n$. basamağı.',
      viz: diagGeo(LIST6, 6),
    },
    {
      k: 'explain',
      text: 'Yeni bir sayı $d$ kur. $d$\'nin $n$. basamağı, $r_n$\'nin $n$. basamağından **farklı** olsun. Kural: köşegendeki rakam $5$ ise $4$, değilse $5$ yaz.\n\nSürgüyle köşegende ilerle ve $d$\'nin basamaklarını izle.',
      viz: {
        t: 'dyn',
        param: { label: 'Basamak', min: 1, max: 6, value: 3 },
        view: (k) => diagGeo(LIST6, k, true),
        caption: (k) => `$d = 0{,}${LIST6.slice(0, k).map((r, i) => flip(r[i])).join('')}\\dots$`,
      },
      rule: 'Köşegen sayı: n. basamağı, listedeki n. sayının n. basamağından farklı seçilir. Bu sayı listede olamaz.',
    },
    {
      k: 'quiz',
      text: 'Liste: $r_1 = 0{,}5271\\dots$, $r_2 = 0{,}3509\\dots$, $r_3 = 0{,}8814\\dots$, $r_4 = 0{,}6025\\dots$ Kural: köşegen rakamı $5$ ise $4$, değilse $5$. $d$\'nin ilk dört basamağı nedir?',
      viz: diagGeo(['5271', '3509', '8814', '6025'], 4),
      options: ['$0{,}5515$', '$0{,}4454$', '$0{,}4445$', '$0{,}6626$', '$0{,}5545$'],
      answer: 1,
      why: 'Köşegen: $r_1$\'in 1. basamağı $5$, $r_2$\'nin 2. basamağı $5$, $r_3$\'ün 3. basamağı $1$, $r_4$\'ün 4. basamağı $5$. Kurala göre $4, 4, 5, 4$. $0{,}5515$ köşegenin kendisidir.',
    },
    {
      k: 'example',
      text: '**Teorem.** $0$ ile $1$ arasındaki gerçel sayılar sayılamaz.',
      viz: diagGeo(LIST6.slice(0, 4).map((r) => r.slice(0, 4)), 4, true),
      lines: [
        'Olmayana ergi: hepsi $r_1, r_2, r_3, \\dots$ diye listelensin.',
        'Köşegen kuralıyla $d = 0{,}d_1 d_2 d_3 \\dots$ sayısını kur.',
        '$d$ yalnız $4$ ve $5$\'ten oluşur; $0$ ile $1$ arasındadır.',
        'Her $n$ için $d$, $r_n$\'den $n$. basamakta ayrılır: $d \\neq r_n$.',
        'Öyleyse $d$ listede yok. Ama liste hepsini içeriyordu. Çelişki.',
        'Öyleyse $(0, 1)$ aralığı sayılamaz.',
      ],
    },
    {
      k: 'explain',
      text: 'Demek ki iki farklı sonsuzluk var. $\\mathbb{N}$, $\\mathbb{Z}$, $\\mathbb{Q}$: sayılabilir; büyüklüğüne $\\aleph_0$ denir ("alef sıfır" diye okunur).\n\n$\\mathbb{R}$ sayılamaz; ondan **kesin olarak büyüktür**. $\\mathbb{N}$, $\\mathbb{R}$\'nin içine birebir girer ama örten bir eşleme yoktur.',
      viz: { t: 'table', head: ['Küme', 'Büyüklük'], rows: [['$\\mathbb{N}$, $\\mathbb{Z}$, $\\mathbb{Q}$', '$\\aleph_0$: sayılabilir'], ['$\\mathbb{R}$', '$\\aleph_0$\'dan büyük: sayılamaz']] },
      rule: 'ℕ, ℤ, ℚ sayılabilir (ℵ₀); ℝ sayılamaz ve ondan kesin olarak büyüktür.',
    },
    {
      k: 'input',
      text: 'Listedeki $1000$. sayının $1000$. basamağı $7$. Ders kuralıyla ($5$ ise $4$, değilse $5$) $d$\'nin $1000$. basamağı kaçtır?',
      viz: { t: 'table', head: ['Basamak', '999.', '1000.', '1001.'], rows: [['$r_{1000}$', '…', '$7$', '…'], ['$d$', '…', '?', '…']] },
      answer: 5,
      hints: ['Kural yalnız o basamağa bakar: $7$, $5$\'e eşit mi?'],
      solution: '$7 \\neq 5$, öyleyse $d$\'nin $1000$. basamağı $5$. Böylece $d$, $r_{1000}$\'den kesin farklıdır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Neden kuralda $0$ ve $9$ yok? Bazı sayıların iki ondalık yazılışı vardır: $0{,}4999\\dots = 0{,}5000\\dots$\n\n$d$ yalnız $4$ ve $5$\'ten oluşunca bu ikilik doğmaz. Basamakları farklı olan iki yazılış gerçekten farklı sayılardır.',
      viz: { t: 'table', head: ['Sayı', '$0{,}5$\'e uzaklık'], rows: [['$0{,}49$', '$0{,}01$'], ['$0{,}499$', '$0{,}001$'], ['$0{,}4999$', '$0{,}0001$'], ['$0{,}4999\\dots$', '$0$']] },
    },
    {
      k: 'quiz',
      text: 'Aynı köşegen yöntemi neden $\\mathbb{Q}$\'nun sayılamaz olduğunu ispatlamaz?',
      options: ['Kesirlerin ondalık açılımı yoktur.', 'Kesirler listelenemez.', '$\\mathbb{Q}$ sonlu bir kümedir.', 'Köşegen sayı $d$ rasyonel olmak zorunda değil; listede olmaması çelişki doğurmaz.', 'Köşegende her zaman $5$ çıkar.'],
      answer: 3,
      why: 'Kesirleri listelediğinde $d$ kurulur ama genelde irrasyoneldir. "Listede rasyonel olmayan bir sayı yok" bir çelişki değildir. Zaten kesirlerin köşegen sırasıyla listelendiğini gördün.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1874 – 1891',
      who: 'Georg Cantor',
      text: 'Cantor gerçel sayıların sayılamadığını ilk kez 1874\'te başka bir yolla ispatladı. Köşegen yöntemini 1891\'de yayımladı.\n\nDönemin bazı matematikçileri farklı sonsuzluk fikrine sert karşı çıktı. Bugün bu sonuç küme kuramının temelidir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Turing 1936\'da köşegen fikriyle şunu ispatladı: bir programın sonunda durup durmayacağını her program için doğru söyleyen bir program yazılamaz.\n\nBu yüzden hiçbir virüs tarayıcısı ya da derleyici, her programın davranışını kesin olarak önceden bilemez.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Liste var sayılır; köşegen sayı $d$ her satırdan bir basamakta ayrılır.\n- $d$ listede yok: $(0, 1)$ sayılamaz.\n- Sonsuzluklar farklıdır: $\\aleph_0 < |\\mathbb{R}|$.\n\nKarıştırma: "sonsuz" ile "sayılabilir sonsuz" aynı şey değildir.',
    },
  ],
  gens: [
    // build the diagonal number
    (r, lv) => {
      const k = lv === 1 ? 4 : lv === 2 ? 5 : 6;
      const rows = Array.from({ length: k }, () => Array.from({ length: k }, () => String(r.pick([r.int(0, 9), 5, 3]))).join(''));
      const three = lv === 3;
      const rule = three ? (c: string) => (c === '3' ? '7' : '3') : flip;
      const diag = rows.map((row, i) => row[i]).join('');
      const d = diag.split('').map(rule).join('');
      const alt = diag.split('').map((c) => (three ? flip(c) : c === '3' ? '7' : '3')).join('');
      const one = d.slice(0, -1) + diag[k - 1];
      const fromRow = rows[0].split('').map(rule).join('');
      const cands = [diag, alt, one, fromRow, d.split('').reverse().join(''), d.slice(1) + d[0]];
      const wrong = [...new Set(cands.filter((x) => x !== d))].slice(0, 4).map((x) => `$0{,}${x}$`);
      while (wrong.length < 4) wrong.push(`$0{,}${d.slice(0, wrong.length) + rule(d[wrong.length]) + d.slice(wrong.length + 1)}$`);
      return mcq({
        text: `Tablodaki satırlar listenin ilk $${k}$ sayısının ilk $${k}$ basamağıdır. Kural: köşegen rakamı ${three ? '$3$ ise $7$, değilse $3$' : '$5$ ise $4$, değilse $5$'}. Köşegen sayı $d$\'nin ilk $${k}$ basamağı nedir?`,
        viz: diagTable(rows, k),
        right: `$0{,}${d}$`,
        wrong,
        sol: [`Köşegen: her $r_n$\'nin $n$. basamağı: $${diag.split('').join(', ')}$`, `Kuralı her rakama uygula: $${d.split('').join(', ')}$`, `$d = 0{,}${d}\\dots$: her $r_n$\'den $n$. basamakta ayrılır.`],
      });
    },
    // countable or not
    (r, lv) => {
      const cnt = lv === 1 ? ['$\\mathbb{N}$', '$\\mathbb{Z}$', '$\\mathbb{Q}$', 'Çift doğal sayılar', 'Asal sayılar'] : lv === 2 ? ['$\\mathbb{Q}$', '$\\mathbb{N} \\times \\mathbb{N}$', '$[0, 1]$ aralığındaki kesirler', 'Tam kareler', '$\\mathbb{Z} \\times \\mathbb{Z}$'] : ['Cebirsel sayılar', 'Sonlu uzunluktaki 0-1 dizileri', '$\\mathbb{N}$\'nin sonlu alt kümeleri', 'Bütün bilgisayar programları', '$\\mathbb{Q} \\times \\mathbb{Q}$'];
      const unc = lv === 1 ? ['$\\mathbb{R}$', '$[0, 1]$ aralığı', '$(0, 1)$ aralığı', 'İrrasyonel sayılar', 'Karmaşık sayılar'] : lv === 2 ? ['$(0; 0{,}001)$ aralığı', 'İrrasyonel sayılar', 'Karmaşık sayılar', 'Sonsuz uzunluktaki 0-1 dizileri', '$[0, 1]$ aralığı'] : ['Sonsuz uzunluktaki 0-1 dizileri', '$\\mathbb{N}$\'nin bütün alt kümeleri', 'İrrasyonel sayılar', '$(0; 0{,}001)$ aralığı', 'Aşkın (cebirsel olmayan) gerçel sayılar'];
      const askUnc = r.bool();
      const right = askUnc ? r.pick(unc) : r.pick(cnt);
      const wrong = r.shuffle(askUnc ? cnt : unc).slice(0, 4);
      return mcq({
        text: askUnc ? 'Aşağıdaki kümelerden hangisi **sayılamaz**?' : 'Aşağıdaki kümelerden hangisi **sayılabilir**?',
        right,
        wrong,
        sol: askUnc
          ? [`${right}: köşegen yöntemiyle (ya da $\\mathbb{R}$ ile eşlenerek) sayılamaz.`, 'Diğerleri bir listeye dizilebilir: köşegen sırası ya da uzunluğa göre sıralama.']
          : [`${right}: elemanları bir listeye dizilebilir (köşegen sırası ya da uzunluğa göre sıralama).`, 'Diğerleri bir gerçel sayı aralığı kadar büyüktür; köşegen yöntemiyle sayılamaz.'],
      });
    },
    // the diagonal of 0-1 strings, read in base two
    (r, lv) => {
      const k = lv === 1 ? 3 : lv === 2 ? 4 : r.int(5, 6);
      const rows = Array.from({ length: k }, () => Array.from({ length: k }, () => String(r.int(0, 1))).join(''));
      const diag = rows.map((row, i) => row[i]).join('');
      const d = diag
        .split('')
        .map((c) => (c === '0' ? '1' : '0'))
        .join('');
      const val = (s: string) => parseInt(s, 2);
      return numQ({
        text: `Satırlar $${k}$ uzunluklu 0-1 dizileridir. Köşegendeki her rakamı tersine çevirerek ($0 \\to 1$, $1 \\to 0$) yeni dizi $d$\'yi kur. $d$\'yi ikilik tabanda bir sayı olarak oku. Onluk tabanda değeri kaçtır?`,
        viz: diagTable(rows, k),
        ans: val(d),
        wrong: [val(diag), val(d.split('').reverse().join('')), val(d) + 1, val(rows[0])],
        sol: [`Köşegen: $${diag}$. Ters çevir: $d = ${d}$`, `$d$ hiçbir satıra eşit değil: $n$. satırdan $n$. rakamda ayrılır.`, `$(${d})_2 = ${d.split('').map((c, i) => `${c} \\cdot 2^{${k - 1 - i}}`).join(' + ')} = ${val(d)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sonsuzluğun basamakları
const setTex = (xs: number[]) => (xs.length ? `\\{${[...xs].sort((a, b) => a - b).join(', ')}\\}` : '\\emptyset');

/** one set balloon with its elements in `cols` columns; `tone` colours an element */
function bag(items: string[], cols: number, name: string, tone: (i: number) => Tone | undefined = () => undefined, note?: string): Geo {
  const rows = Math.ceil(items.length / cols);
  const w = 1.5;
  const x = (i: number) => ((i % cols) - (cols - 1) / 2) * w;
  const y = (i: number) => ((rows - 1) / 2 - Math.floor(i / cols)) * 0.8;
  const rx = (cols * w) / 2 + 0.5;
  const ry = rows * 0.4 + 0.45;
  return {
    t: 'geo',
    pts: { O: [0, 0] },
    ellipses: [{ c: 'O', rx, ry, tone: 'dim' }],
    texts: [{ at: [0, ry + 0.3], s: name, tone: 'dim' }, ...items.map((s, i) => ({ at: [x(i), y(i)] as [number, number], s, tone: tone(i) }))],
    hide: ['O'],
    note,
  };
}

/** the subset of {a, b, c} with bits v = abc (a is the highest bit) */
const abcSubset = (v: number) => ['a', 'b', 'c'].filter((_, i) => (v >> (2 - i)) & 1);
const abcTex = (v: number) => (v ? `\\{${abcSubset(v).join(', ')}\\}` : '\\emptyset');

const kuvvet: Lesson = {
  id: 'ileri-kuvvet-kumesi',
  goal: 'Bir kümenin alt küme sayısını açıklayabilir, Cantor teoremini ispatlayabilir ve süreklilik hipotezinin durumunu doğru anlatabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\{a, b, c\\}$ kümesinden kaç farklı alt küme seçebilirsin? Boş küme $\\emptyset$ ve kümenin kendisi de sayılır.\n\nBir kümenin bütün alt kümelerinin kümesine **kuvvet kümesi** denir: $\\mathcal{P}(A)$ ("A\'nın kuvvet kümesi" diye okunur).',
      viz: {
        t: 'dyn',
        param: { label: 'Alt küme', min: 0, max: 7, value: 0 },
        view: (v) => {
          const on = (i: number) => (v >> (2 - i)) & 1;
          return {
            t: 'geo',
            pts: { O: [0, 0] },
            ellipses: [{ c: 'O', rx: 3.4, ry: 0.95, tone: 'dim' }],
            texts: [
              ...['a', 'b', 'c'].map((s, i) => ({ at: [2 * (i - 1), 0.25] as [number, number], s, tone: (on(i) ? 'acc' : 'dim') as Tone })),
              ...['a', 'b', 'c'].map((_, i) => ({ at: [2 * (i - 1), -0.4] as [number, number], s: on(i) ? 'al' : 'alma', tone: (on(i) ? 'acc' : 'dim') as Tone })),
            ],
            hide: ['O'],
          };
        },
        caption: (v) => `${v + 1}. alt küme: $${abcTex(v)}$.${v === 7 ? ' Hepsi bu kadar.' : ''}`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Bir alt küme kurarken her eleman için tek soru sorulur: alınacak mı? İki cevap var: evet ya da hayır.\n\n$n$ eleman, her biri için $2$ seçenek: $2 \\cdot 2 \\cdots 2 = 2^n$ alt küme.',
      viz: { t: 'tree', root: { label: '{a, b}', kids: [{ label: 'a var', edge: 'a ✓', tone: 'acc', kids: [{ label: '{a, b}', edge: 'b ✓', tone: 'acc' }, { label: '{a}', edge: 'b ✗', tone: 'acc' }] }, { label: 'a yok', edge: 'a ✗', kids: [{ label: '{b}', edge: 'b ✓' }, { label: '∅', edge: 'b ✗' }] }] } },
      rule: 'n elemanlı bir kümenin 2ⁿ alt kümesi vardır: |𝒫(A)| = 2ⁿ.',
    },
    {
      k: 'quiz',
      text: '$A = \\{1, 2, 3, 4, 5\\}$ kümesinin kaç alt kümesi vardır?',
      options: ['$10$', '$25$', '$32$', '$31$', '$120$'],
      answer: 2,
      viz: {
        t: 'geo',
        pts: { O: [2, 0] },
        ellipses: [{ c: 'O', rx: 3.1, ry: 1.1, tone: 'dim' }],
        texts: [
          { at: [-0.9, 1.35], s: 'A', tone: 'dim' },
          ...[1, 2, 3, 4, 5].map((k) => ({ at: [k - 1, 0.3] as [number, number], s: String(k) })),
          ...[1, 2, 3, 4, 5].map((k) => ({ at: [k - 1, -0.4] as [number, number], s: '✓ ✗', tone: 'dim' as const })),
        ],
        hide: ['O'],
      },
      why: '$2^5 = 32$. $31$, boş kümeyi unutmaktan; $25 = 5^2$, kuvvetle kareyi karıştırmaktan; $120 = 5!$, sıralamaları saymaktan gelir.',
    },
    {
      k: 'explain',
      text: 'Sonlu kümede $2^n > n$: kuvvet kümesi hep daha büyük. Sürgüyle dene.\n\n**Cantor teoremi**: **her** $A$ kümesi için, sonsuz olsa bile, $A$\'dan $\\mathcal{P}(A)$\'ya örten fonksiyon yoktur. Yani $\\mathcal{P}(A)$ her zaman $A$\'dan kesin büyüktür.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 0, max: 10, value: 3 },
        view: (n) => ({ t: 'chart', kind: 'bar', data: [{ label: 'n', value: n }, { label: '2ⁿ', value: 2 ** n }] }),
        caption: (n) => `$n = ${n}$, $2^{${n}} = ${2 ** n}$`,
        play: true,
      },
      rule: 'Cantor teoremi: hiçbir A kümesi için A\'dan 𝒫(A)\'ya örten fonksiyon yoktur; |A| < |𝒫(A)|.',
    },
    {
      k: 'example',
      text: '**İspat.** Her $f: A \\to \\mathcal{P}(A)$ için $f$ örten değildir. ($\\in$: "elemanıdır", $\\notin$: "elemanı değildir".)',
      lines: [
        '$f(x)$, $A$\'nın bir alt kümesi; $x$ ona ait olabilir ya da olmayabilir.',
        '$D = \\{x \\in A : x \\notin f(x)\\}$ kümesini kur.',
        '$f$ örten olsaydı bir $y$ için $f(y) = D$ olurdu.',
        '$y \\in D$ ise tanımdan $y \\notin f(y) = D$. Çelişki.',
        '$y \\notin D$ ise $y \\notin f(y)$; tanımdan $y \\in D$. Çelişki.',
        'Böyle $y$ yok: $D$\'ye ok gelmez, $f$ örten değil.',
      ],
      viz: arrows(['1', '2', '3'], ['{2}', '{1, 2, 3}', '{1, 3}', 'D = {1}'], [[0, 0], [1, 1], [2, 2]], { names: ['A', '𝒫(A)'], toneR: { 3: 'warn' }, note: 'Örnek: 1 ∉ f(1), 2 ∈ f(2), 3 ∈ f(3). D\'ye ok gelmez.' }),
    },
    {
      k: 'quiz',
      text: '$A = \\{1, 2, 3\\}$ ve $f(1) = \\{1, 2\\}$, $f(2) = \\{1\\}$, $f(3) = \\emptyset$. $D = \\{x : x \\notin f(x)\\}$ hangisidir?',
      options: ['$\\{1\\}$', '$\\{1, 2\\}$', '$\\emptyset$', '$\\{2, 3\\}$', '$\\{1, 2, 3\\}$'],
      answer: 3,
      viz: { t: 'table', head: ['$x$', '$f(x)$', '$x \\in f(x)$ mi?', '$x \\in D$ mi?'], rows: [['$1$', '$\\{1, 2\\}$', '?', '?'], ['$2$', '$\\{1\\}$', '?', '?'], ['$3$', '$\\emptyset$', '?', '?']] },
      why: '$1 \\in f(1)$: $1 \\notin D$. $2 \\notin f(2) = \\{1\\}$: $2 \\in D$. $3 \\notin \\emptyset$: $3 \\in D$. $D = \\{2, 3\\}$ ve gerçekten hiçbir $f(x)$\'e eşit değil.',
    },
    {
      k: 'explain',
      text: 'Teoremi tekrar tekrar uygula: $\\mathbb{N}$, $\\mathcal{P}(\\mathbb{N})$, $\\mathcal{P}(\\mathcal{P}(\\mathbb{N}))$, ... Her biri öncekinden büyük. **Sonsuzlukların sonu yoktur.**\n\nAyrıca $\\mathcal{P}(\\mathbb{N})$, $\\mathbb{R}$ ile aynı büyüklüktedir: $2^{\\aleph_0}$.',
      viz: { t: 'table', head: ['Küme', 'Büyüklük'], rows: [['$\\mathbb{N}$', '$\\aleph_0$'], ['$\\mathcal{P}(\\mathbb{N})$, $\\mathbb{R}$', '$2^{\\aleph_0}$'], ['$\\mathcal{P}(\\mathcal{P}(\\mathbb{N}))$', '$2^{2^{\\aleph_0}}$'], ['…', 'her satır öncekinden büyük']] },
    },
    {
      k: 'input',
      text: '$A = \\{a, b\\}$ olsun. $\\mathcal{P}(\\mathcal{P}(A))$ kümesinin kaç elemanı vardır?',
      answer: 16,
      viz: { t: 'table', head: ['Küme', 'Eleman sayısı'], rows: [['$A$', '$2$'], ['$\\mathcal{P}(A)$', '?'], ['$\\mathcal{P}(\\mathcal{P}(A))$', '?']] },
      hints: ['Önce $|\\mathcal{P}(A)|$ kaç?', '$|\\mathcal{P}(A)| = 4$. Şimdi 4 elemanlı kümenin alt küme sayısı.'],
      solution: '$|\\mathcal{P}(A)| = 2^2 = 4$. $|\\mathcal{P}(\\mathcal{P}(A))| = 2^4 = 16$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\mathcal{P}(A)$\'nın elemanları **kümelerdir**. $a \\in A$ ama $a \\in \\mathcal{P}(A)$ değil; $\\{a\\} \\in \\mathcal{P}(A)$.\n\n$\\emptyset$ her kümenin alt kümesidir; bu yüzden $\\emptyset \\in \\mathcal{P}(A)$ her zaman doğrudur.',
      viz: arrows(['a', 'b'], ['∅', '{a}', '{b}', '{a, b}'], [], { names: ['A', '𝒫(A)'], toneL: { 0: 'acc' }, toneR: { 1: 'acc' }, note: 'a, A\'nın elemanı; {a}, 𝒫(A)\'nın elemanı.' }),
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1878 – 1963',
      who: 'Cantor, Hilbert, Gödel, Cohen',
      text: '**Süreklilik hipotezi**: $\\aleph_0$ ile $2^{\\aleph_0}$ arasında başka bir büyüklük yoktur. Cantor 1878\'de ortaya attı; Hilbert 1900 listesinin ilk problemi yaptı.\n\nGödel 1940\'ta küme kuramının standart aksiyomlarıyla (ZFC) **çürütülemeyeceğini**, Cohen 1963\'te **ispatlanamayacağını** gösterdi.',
    },
    {
      k: 'quiz',
      text: 'Süreklilik hipotezinin bugünkü durumu hangisidir?',
      options: ['Cantor ispatladı.', 'Bir karşı örnekle çürütüldü.', 'Bilgisayarla büyük sınırlara kadar denendi.', 'ZFC aksiyomlarıyla ne ispatlanabilir ne çürütülebilir; bu ispatlanmış bir sonuçtur.', 'Henüz kimse üzerinde çalışmadı.'],
      answer: 3,
      why: 'Gödel (1940) ve Cohen (1963) birlikte hipotezin ZFC\'den **bağımsız** olduğunu ispatladı. Bu "henüz bilinmiyor" demek değildir: bu aksiyomlarla karar verilemeyeceği kesin olarak bilinir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bir alışveriş sitesinde 20 filtre seçeneği varsa olası filtre birleşimleri $2^{20} = 1\\,048\\,576$ tanedir. Bu yüzden siteler her birleşimi önceden hazırlamaz, istek gelince hesaplar.\n\nBilgisayarda bir kümenin alt kümeleri de 0-1 dizileriyle (bit maskesi) saklanır. Tahtada $\\{a, b\\}$ için.',
      viz: { t: 'table', head: ['$a$', '$b$', 'Alt küme'], rows: Array.from({ length: 4 }, (_, v) => [v & 2 ? '1' : '0', v & 1 ? '1' : '0', `$${abcTex(((v & 2) << 1) | ((v & 1) << 1))}$`]) },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $n$ elemanlı kümenin $2^n$ alt kümesi var.\n- Cantor: $|A| < |\\mathcal{P}(A)|$, sonsuz $A$ için de. Sonsuzlukların sonu yok.\n- Süreklilik hipotezi ZFC\'den bağımsızdır.\n\nKarıştırma: $a \\in A$ ile $\\{a\\} \\in \\mathcal{P}(A)$.',
    },
  ],
  gens: [
    // counting subsets
    (r, lv) => {
      const n = r.int(3, lv === 1 ? 8 : 10);
      if (lv === 1)
        return numQ({ text: `$${n}$ elemanlı bir kümenin kaç alt kümesi vardır?`, ans: 2 ** n, wrong: [2 ** n - 1, n * n, 2 * n, 2 ** (n - 1)], sol: [`Her eleman için iki seçenek: al ya da alma.`, `$2^{${n}} = ${2 ** n}$`] });
      if (lv === 2) {
        const kind = r.int(0, 2);
        if (kind === 0)
          return numQ({ text: `$A = \\{1, 2, \\dots, ${n}\\}$. $1$ elemanını **içeren** kaç alt küme vardır?`, ans: 2 ** (n - 1), wrong: [2 ** n, 2 ** n - 1, n, 2 ** (n - 1) - 1], sol: ['$1$ kesin alınıyor; kalan elemanlar için iki seçenek.', `$2^{${n - 1}} = ${2 ** (n - 1)}$`] });
        if (kind === 1) {
          const k = r.int(2, n - 1);
          return numQ({ text: `$${n}$ elemanlı bir kümenin tam $${k}$ elemanlı kaç alt kümesi vardır?`, ans: comb(n, k), wrong: [2 ** k, comb(n, k - 1) === comb(n, k) ? comb(n, k) + n : comb(n, k - 1), n * k, 2 ** n], sol: [`$${n}$ elemandan $${k}$ tanesini seçmek: $C(${n}, ${k})$`, `$C(${n}, ${k}) = ${comb(n, k)}$`] });
        }
        return numQ({ text: `$${n}$ elemanlı bir kümenin boş olmayan ve kendisine eşit olmayan (öz) kaç alt kümesi vardır?`, ans: 2 ** n - 2, wrong: [2 ** n, 2 ** n - 1, 2 ** (n - 1), 2 ** n - 3], sol: [`Bütün alt kümeler: $2^{${n}} = ${2 ** n}$`, `$\\emptyset$ ve kümenin kendisini çıkar: $${2 ** n} - 2 = ${2 ** n - 2}$`] });
      }
      if (r.bool()) {
        const m = r.int(1, 3);
        const P = 2 ** m;
        return numQ({ text: `$|A| = ${m}$ olsun. $\\mathcal{P}(\\mathcal{P}(A))$ kümesinin kaç elemanı vardır?`, ans: 2 ** P, wrong: [2 ** m, P * P, 2 ** (P - 1), 2 ** P - 1], sol: [`$|\\mathcal{P}(A)| = 2^{${m}} = ${P}$`, `$|\\mathcal{P}(\\mathcal{P}(A))| = 2^{${P}} = ${2 ** P}$`] });
      }
      return numQ({ text: `$A = \\{1, 2, \\dots, ${n}\\}$. $1$\'i içeren ama $2$\'yi içermeyen kaç alt küme vardır?`, ans: 2 ** (n - 2), wrong: [2 ** (n - 1), 2 ** n, 2 ** (n - 2) - 1, 2 ** (n - 3)], sol: ['$1$ alınıyor, $2$ alınmıyor: ikisi için seçim yok.', `Kalan $${n - 2}$ eleman için iki seçenek: $2^{${n - 2}} = ${2 ** (n - 2)}$`] });
    },
    // Cantor's set D for a given f
    (r, lv) => {
      const k = lv === 1 ? 3 : lv === 2 ? 4 : 5;
      const all = Array.from({ length: k }, (_, i) => i + 1);
      const f = all.map(() => all.filter(() => r.bool(0.45)));
      const D = all.filter((x) => !f[x - 1].includes(x));
      const notD = all.filter((x) => f[x - 1].includes(x));
      const key = (xs: number[]) => setTex(xs);
      const seen = new Set<string>([key(D)]);
      const wrong: string[] = [];
      const add = (xs: number[]) => {
        const s = key(xs);
        if (!seen.has(s)) {
          seen.add(s);
          wrong.push(`$${s}$`);
        }
      };
      add(notD);
      add(all);
      add(f[0]);
      add(D.slice(1));
      add([...D, ...notD.slice(0, 1)]);
      for (let t = 0; wrong.length < 4 && t < 50; t++) add(all.filter(() => r.bool()));
      return mcq({
        text: `$A = ${setTex(all)}$ ve $f: A \\to \\mathcal{P}(A)$ tablodaki gibi. $D = \\{x \\in A : x \\notin f(x)\\}$ hangisidir?`,
        viz: { t: 'table', head: ['$x$', ...all.map((x) => `$${x}$`)], rows: [['$f(x)$', ...f.map((s) => `$${setTex(s)}$`)]] },
        right: `$${key(D)}$`,
        wrong: wrong.slice(0, 4),
        sol: [...all.map((x) => `$${x} ${f[x - 1].includes(x) ? '\\in' : '\\notin'} ${setTex(f[x - 1])}$: $${x}$ ${f[x - 1].includes(x) ? "D'de yok" : "D'de var"}.`).slice(0, 6), `$D = ${key(D)}$. Hiçbir $f(x)$, $D$\'ye eşit değil.`],
      });
    },
    // which statement about sizes is true
    (r, lv) => {
      const T = ['$|\\mathbb{N}| = |\\mathbb{Z}|$', '$|\\mathbb{N}| = |\\mathbb{Q}|$', '$|\\mathbb{N}| < |\\mathbb{R}|$', '$|\\mathcal{P}(\\mathbb{N})| = |\\mathbb{R}|$', '$|\\mathbb{R}| < |\\mathcal{P}(\\mathbb{R})|$', '$|(0, 1)| = |\\mathbb{R}|$', '$|2\\mathbb{N}| = |\\mathbb{N}|$'];
      const F = ['$|\\mathbb{N}| < |\\mathbb{Q}|$', '$|\\mathbb{Q}| = |\\mathbb{R}|$', '$|\\mathbb{R}| = |\\mathcal{P}(\\mathbb{R})|$', '$|\\mathbb{N}| = |\\mathcal{P}(\\mathbb{N})|$', '$|\\mathbb{Z}| < |\\mathbb{Q}|$', '$|(0, 1)| < |\\mathbb{R}|$', '$|\\mathcal{P}(\\mathbb{N})| < |\\mathbb{R}|$', '$|2\\mathbb{N}| < |\\mathbb{N}|$'];
      const askFalse = lv === 3;
      const pT = lv === 1 ? T.slice(0, 3) : T;
      const pF = lv === 1 ? F.slice(0, 5) : F;
      const right = askFalse ? r.pick(pF) : r.pick(pT);
      const wrong = r.shuffle(askFalse ? pT : pF).slice(0, 4);
      return mcq({
        text: askFalse ? 'Aşağıdakilerden hangisi **yanlıştır**? ($|A|$: $A$\'nın büyüklüğü; $2\\mathbb{N}$: çift doğal sayılar)' : 'Aşağıdakilerden hangisi **doğrudur**? ($|A|$: $A$\'nın büyüklüğü; $2\\mathbb{N}$: çift doğal sayılar)',
        right,
        wrong,
        sol: ['$\\mathbb{N}$, $\\mathbb{Z}$, $\\mathbb{Q}$ ve çift sayılar sayılabilir: hepsi $\\aleph_0$.', '$\\mathbb{R}$, $(0, 1)$ ve $\\mathcal{P}(\\mathbb{N})$ aynı büyüklükte ve $\\aleph_0$\'dan büyük.', 'Cantor teoremi: her küme kuvvet kümesinden küçüktür.', `Cevap: ${right}`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Russell paradoksu
type El = number | number[];
const elTex = (e: El) => (typeof e === 'number' ? String(e) : setTex(e));
const elKey = (e: El) => (typeof e === 'number' ? `n${e}` : `s${[...e].sort().join(',')}`);

/** Two balloons: sets that do not contain themselves (left) and sets that do (right).
 *  `inRight`: we assume R ∈ R, so R stands in the right balloon and the rule sends it to the left one. */
function russellFlip(inRight: boolean): Geo {
  const y = -0.55;
  return {
    t: 'geo',
    pts: { L: [0, 0], M: [4.6, 0], R1: inRight ? [4.1, y] : [0.5, y], R2: inRight ? [0.7, y] : [3.9, y] },
    ellipses: [
      { c: 'L', rx: 1.5, ry: 1.3, tone: 'dim' },
      { c: 'M', rx: 1.5, ry: 1.3, tone: 'dim' },
    ],
    segs: [{ s: 'R1R2', arrow: true, tone: 'err', dash: true, label: 'kural' }],
    texts: [
      { at: [0, 1.65], s: 'x ∉ x', tone: 'dim' },
      { at: [4.6, 1.65], s: 'x ∈ x', tone: 'dim' },
      { at: [0, 0.45], s: '{1, 2}, ℕ', tone: 'info' },
      { at: [inRight ? 4.6 : 0, y], s: 'R', tone: 'warn' },
    ],
    hide: ['L', 'M', 'R1', 'R2'],
  };
}

const russell: Lesson = {
  id: 'ileri-russell',
  goal: 'Russell paradoksunu adım adım anlatabilir ve aksiyomatik küme kuramının bu paradoksu nasıl önlediğini açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir köyde tek bir berber var. Kural: berber, kendini tıraş **etmeyen** herkesi tıraş eder; kendini tıraş edeni tıraş etmez.\n\nSoru: berber kendini tıraş eder mi?',
      viz: arrows(['Berber'], ['Ali', 'Can', 'Berber', 'Ece', 'Efe'], [[0, 0], [0, 1]], { names: ['tıraş eden', 'tıraş edilen'], toneR: { 2: 'warn', 3: 'info', 4: 'info' }, note: 'Ece ile Efe kendini tıraş ediyor (mavi). Berbere ok gelecek mi?' }),
    },
    {
      k: 'explain',
      text: 'İki durum dene.\n\n- Ederse: kendini tıraş eden biridir. Kurala göre onu tıraş **etmemeli**.\n- Etmezse: kendini tıraş etmeyen biridir. Kurala göre onu tıraş **etmeli**.\n\nİki durumda da çelişki çıkar.',
      viz: { t: 'table', head: ['Varsayım', 'Kural ne der?', 'Sonuç'], rows: [['Eder', 'Etmemeli', 'Çelişki'], ['Etmez', 'Etmeli', 'Çelişki']] },
    },
    {
      k: 'quiz',
      text: 'Berber bilmecesinin doğru çözümü hangisidir?',
      options: ['Berber kendini tıraş eder.', 'Berber kendini tıraş etmez.', 'Böyle bir kurala uyan berber olamaz.', 'Mantık kuralları yanlıştır.', 'Berber kadın olmalıdır.'],
      answer: 2,
      why: 'İki seçenek de çelişkiye götürüyor. Öyleyse varsayım yanlıştır: bu kurala uyan bir berber yoktur. Olmayana ergi tam olarak bunu söyler.',
    },
    {
      k: 'explain',
      text: 'Eski sezgi: "her özellik bir küme belirler". Örneğin "kendini eleman olarak içermeyen kümeler".\n\n$\\{1, 2\\}$ kendini içermez: $\\{1, 2\\} \\notin \\{1, 2\\}$. Russell bu özellikle bir küme kurdu:\n\n$$R = \\{x : x \\notin x\\}$$',
      viz: {
        t: 'geo',
        pts: { L: [0, 0], M: [4.6, 0] },
        ellipses: [
          { c: 'L', rx: 1.5, ry: 1.3, tone: 'acc' },
          { c: 'M', rx: 1.5, ry: 1.3, tone: 'dim' },
        ],
        texts: [
          { at: [0, 1.65], s: 'x ∉ x', tone: 'acc' },
          { at: [4.6, 1.65], s: 'x ∈ x', tone: 'dim' },
          { at: [0, 0.4], s: '{1, 2}', tone: 'info' },
          { at: [0, -0.4], s: 'ℕ,  ∅', tone: 'info' },
          { at: [4.6, 0], s: '?', tone: 'dim' },
        ],
        hide: ['L', 'M'],
        note: 'R: soldaki balonun bütün elemanlarından oluşan küme.',
      },
      rule: 'Russell kümesi: R = {x : x ∉ x}, kendini içermeyen kümelerin kümesi.',
    },
    {
      k: 'example',
      text: '$R$, kendisinin bir elemanı mıdır?',
      lines: [
        'Durum 1: $R \\in R$. O zaman $R$, $R$\'nin özelliğini taşır: $R \\notin R$. Çelişki.',
        'Durum 2: $R \\notin R$. O zaman $R$ özelliği taşır, yani $R \\in R$. Çelişki.',
        'Her küme ya kendini içerir ya içermez; üçüncü yol yok.',
        'Öyleyse $R$ bir küme olamaz.',
        'Sonuç: "her özellik bir küme belirler" sezgisi yanlıştır.',
      ],
      viz: {
        t: 'dyn',
        param: { label: 'Deneme', min: 1, max: 8, value: 1 },
        view: (v) => russellFlip(v % 2 === 1),
        caption: (v) => (v % 2 === 1 ? `Deneme ${v}: $R \\in R$ varsay (sağ balon). Tanım "$R \\notin R$" der: sola geçmeli.` : `Deneme ${v}: $R \\notin R$ varsay (sol balon). Tanım "$R \\in R$" der: sağa geçmeli.`),
        play: true,
      },
    },
    {
      k: 'quiz',
      text: 'Russell kümesindeki kurgu, hangi ispattaki fikre benzer?',
      options: ['$\\sqrt{2}$\'nin irrasyonel olması', 'Tümevarımla toplam formülü', 'Cantor teoremindeki $D = \\{x : x \\notin f(x)\\}$ kümesi', 'Güvercin yuvası ilkesi', 'İki tek sayının toplamının çift olması'],
      answer: 2,
      why: 'İkisi de "kendine uygulanınca tersini söyleyen" bir küme kurar: $D$\'de $x \\notin f(x)$, $R$\'de $x \\notin x$. Bu, köşegen yönteminin bir biçimidir.',
    },
    {
      k: 'explain',
      text: 'Çözüm: kümeleri açıkça yazılmış **aksiyomlarla** kurmak. Bugünkü standart sistem **ZFC**\'dir (Zermelo-Fraenkel aksiyomları ve seçim aksiyomu).\n\n**Ayırma aksiyomu**: bir özellikle ancak **var olan** bir $A$ kümesinin içinden küme ayırabilirsin: $\\{x \\in A : P(x)\\}$.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], E: [0, 0.4] },
        ellipses: [
          { c: 'O', rx: 2.4, ry: 1.3, tone: 'dim' },
          { c: 'E', rx: 1.7, ry: 0.45, tone: 'acc', dash: true },
        ],
        texts: [
          { at: [-2.5, 1.45], s: 'A', tone: 'dim' },
          ...[2, 4, 6].map((k, i) => ({ at: [i - 1, 0.4] as [number, number], s: String(k), tone: 'acc' as const })),
          ...[1, 3, 5].map((k, i) => ({ at: [i - 1, -0.5] as [number, number], s: String(k), tone: 'dim' as const })),
          { at: [0, 1.75], s: '{x ∈ A : x çift}', tone: 'acc' },
        ],
        hide: ['O', 'E'],
      },
      rule: 'Ayırma aksiyomu: bir özellik yeni bir küme belirlemez; yalnız var olan bir A kümesinden {x ∈ A : P(x)} alt kümesini ayırır.',
    },
    {
      k: 'input',
      text: 'Ayırma aksiyomuyla bir küme kur: $A = \\mathcal{P}(\\{1, 2, 3\\})$ ve $B = \\{x \\in A : 1 \\in x\\}$. $B$ kümesinin kaç elemanı vardır?',
      answer: 4,
      viz: bag(['∅', '{1}', '{2}', '{3}', '{1, 2}', '{1, 3}', '{2, 3}', '{1, 2, 3}'], 4, 'A = 𝒫({1, 2, 3})'),
      hints: ['$\\{1, 2, 3\\}$\'ün $1$\'i içeren alt kümelerini yaz.', '$1$ kesin var; $2$ ve $3$ için al ya da alma.'],
      solution: '$B = \\{\\{1\\}, \\{1, 2\\}, \\{1, 3\\}, \\{1, 2, 3\\}\\}$: $2^2 = 4$ eleman.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Paradoks "mantık bozuk" demek değildir. Gösterdiği şey: sezgisel bir varsayım (her özellik bir küme belirler) yanlıştır.\n\nAyrıca ZFC\'de **bütün kümelerin kümesi** yoktur. Olsaydı ayırma aksiyomuyla ondan $R$ ayrılabilirdi ve paradoks geri gelirdi.',
      viz: {
        t: 'geo',
        pts: { V: [0, 0], R: [4.4, 0], P: [1.75, 0], Q: [3.45, 0] },
        ellipses: [
          { c: 'V', rx: 1.6, ry: 1.1, tone: 'err', dash: true },
          { c: 'R', rx: 0.8, ry: 0.7, tone: 'warn' },
        ],
        segs: [{ s: 'PQ', arrow: true, tone: 'dim', label: 'ayırma' }],
        texts: [
          { at: [0, 0.25], s: 'V', tone: 'err' },
          { at: [0, -0.35], s: 'bütün kümeler', tone: 'err' },
          { at: [4.4, 0], s: 'R', tone: 'warn' },
        ],
        hide: ['V', 'R', 'P', 'Q'],
        note: 'V olsaydı R ondan ayrılırdı: çelişki. Öyleyse V yoktur.',
      },
      rule: 'ZFC\'de bütün kümelerin kümesi yoktur; olsaydı ayırma ile Russell kümesi kurulurdu.',
    },
    {
      k: 'quiz',
      text: '$A$ herhangi bir küme ve $B = \\{x \\in A : x \\notin x\\}$. Hangisi kesin doğrudur?',
      options: ['$B \\in A$', '$B = A$', '$B = \\emptyset$', '$B \\notin A$', '$B$ bir küme değildir.'],
      answer: 3,
      why: '$B \\in A$ olsaydı Russell\'ın iki durumu aynen tekrar ederdi: $B \\in B \\iff B \\notin B$. Öyleyse $B \\notin A$. Sonuç: hiçbir küme bütün kümeleri içermez.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1901 – 1908',
      who: 'Bertrand Russell, Ernst Zermelo',
      text: 'Russell paradoksu 1901\'de buldu ve 1902\'de Frege\'ye bir mektupla bildirdi. Frege\'nin aritmetiği mantıktan kurma çalışması bu çelişkiyle sarsıldı.\n\nZermelo 1908\'de ilk aksiyom sistemini yayımladı. Fraenkel ve başkalarının eklemeleriyle bugünkü ZFC oluştu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bir hesap tablosunda hücre kendi değerine başvurursa program "döngüsel başvuru" uyarısı verir: kendine gönderme bir değer üretmez.\n\nProgramlama dillerinin tür sistemleri ve Lean gibi ispat denetleyicileri, Russell\'ın önerdiği **tipler kuramından** gelen katmanlarla bu tür çelişkileri önler.',
      viz: { t: 'table', head: ['Hücre', 'Formül', 'Değer'], rows: [['A1', '=B1 + 1', 'hata'], ['B1', '=A1 + 1', 'hata']] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $R = \\{x : x \\notin x\\}$: $R \\in R$ de $R \\notin R$ de çelişki.\n- Her özellik bir küme belirlemez.\n- ZFC: kümeler aksiyomlarla, ayırma ise var olan kümeden yapılır.\n\nKarıştırma: $x \\in A$ ("elemanıdır") ile $x \\subseteq A$ ("alt kümesidir").',
    },
  ],
  gens: [
    // sets made by separation
    (r, lv) => {
      if (lv === 1) {
        const N = r.int(20, 120);
        const k = r.int(3, 9);
        return numQ({
          text: `$A = \\{1, 2, \\dots, ${N}\\}$ ve $B = \\{x \\in A : ${k} \\mid x\\}$ ($${k} \\mid x$: "$${k}$, $x$'i böler"). $B$ kaç elemanlıdır?`,
          ans: Math.floor(N / k),
          wrong: [Math.ceil(N / k) === Math.floor(N / k) ? Math.floor(N / k) + 1 : Math.ceil(N / k), N - Math.floor(N / k), k, Math.floor(N / k) - 1],
          sol: [`$B = \\{${k}, ${2 * k}, \\dots, ${k * Math.floor(N / k)}\\}$`, `$\\lfloor ${N}/${k} \\rfloor = ${Math.floor(N / k)}$ eleman.`],
        });
      }
      if (lv === 2) {
        const N = r.int(20, 100);
        let c = 0;
        for (let i = 2; i <= N; i++) {
          let p = true;
          for (let j = 2; j * j <= i; j++) if (i % j === 0) p = false;
          if (p) c++;
        }
        return numQ({
          text: `$A = \\{1, 2, \\dots, ${N}\\}$ ve $B = \\{x \\in A : P(x)\\}$; $P(x)$: "$x$ asaldır". $B$ kaç elemanlıdır?`,
          ans: c,
          wrong: [c + 1, c - 1, Math.floor(N / 2), c + 2],
          sol: [`$${N}$${ek(N, 'e')} kadar asalları say (Eratosthenes kalburu): $2, 3, 5, 7, 11, \\dots$`, `$1$ asal değildir. Toplam $${c}$ asal.`],
        });
      }
      const n = r.int(4, 8);
      const kind = r.int(0, 2);
      if (kind === 0)
        return numQ({ text: `$A = \\mathcal{P}(\\{1, \\dots, ${n}\\})$ ve $B = \\{x \\in A : 1 \\in x, \\; 2 \\notin x\\}$. $B$ kaç elemanlıdır?`, ans: 2 ** (n - 2), wrong: [2 ** (n - 1), 2 ** n, 2 ** (n - 2) - 1, n - 2], sol: ['$1$ kesin var, $2$ kesin yok.', `Kalan $${n - 2}$ eleman serbest: $2^{${n - 2}} = ${2 ** (n - 2)}$`] });
      if (kind === 1) {
        const k = r.int(2, n - 2);
        return numQ({ text: `$A = \\mathcal{P}(\\{1, \\dots, ${n}\\})$ ve $B = \\{x \\in A : |x| = ${k}\\}$. $B$ kaç elemanlıdır?`, ans: comb(n, k), wrong: [2 ** k, n * k, 2 ** n, comb(n, k) + n], sol: [`$${k}$ elemanlı alt kümeler: $C(${n}, ${k}) = ${comb(n, k)}$`] });
      }
      const odd = Math.ceil(n / 2);
      return numQ({ text: `$A = \\mathcal{P}(\\{1, \\dots, ${n}\\})$ ve $B = \\{x \\in A : P(x)\\}$; $P(x)$: "$x$ hiç çift sayı içermez". $B$ kaç elemanlıdır?`, ans: 2 ** odd, wrong: [2 ** (n - odd) === 2 ** odd ? 2 ** odd - 1 : 2 ** (n - odd), 2 ** n, 2 ** odd - 1, odd], sol: [`Yalnız tek sayılardan seçilir: $${odd}$ tek sayı var.`, `$2^{${odd}} = ${2 ** odd}$ (boş küme dahil).`] });
    },
    // ∈ or ⊆
    (r, lv) => {
      const pool: El[] = [1, 2, 3, [], [1], [2], [1, 2], [1, 3]];
      for (let t = 0; t < 100; t++) {
        const A = r.shuffle(pool).slice(0, 4);
        const has = (e: El) => A.some((a) => elKey(a) === elKey(e));
        const st: [string, boolean][] = [];
        for (const e of pool) {
          st.push([`${elTex(e)} \\in A`, has(e)]);
          if (typeof e !== 'number' || lv > 1) st.push([`\\{${elTex(e)}\\} \\subseteq A`, has(e)]);
        }
        st.push(['\\{1, 2\\} \\subseteq A', has(1) && has(2)]);
        st.push(['\\emptyset \\subseteq A', true]);
        st.push(['|A| = 4', true]);
        st.push(['|A| = 3', false]);
        const askFalse = lv === 3;
        const rights = st.filter(([, v]) => v !== askFalse);
        const wrongs = st.filter(([, v]) => v === askFalse);
        if (!rights.length || wrongs.length < 4) continue;
        const [rs] = r.pick(rights);
        const ws = r.shuffle(wrongs).slice(0, 4).map(([s]) => `$${s}$`);
        return mcq({
          text: `$A = \\{${A.map(elTex).join(', ')}\\}$ olsun. Aşağıdakilerden hangisi **${askFalse ? 'yanlıştır' : 'doğrudur'}**? ($\\subseteq$: "alt kümesidir")`,
          right: `$${rs}$`,
          wrong: ws,
          sol: [`$A$\'nın tam $4$ elemanı var: $${A.map(elTex).join('$, $')}$.`, '$x \\in A$: $x$ bu listede var. $\\{x\\} \\subseteq A$ da tam olarak $x \\in A$ demektir.', '$\\emptyset$ her kümenin alt kümesidir; ama $\\emptyset \\in A$ ancak listede varsa doğrudur.', `Cevap: $${rs}$`],
        });
      }
      return mcq({ text: '$A = \\{1, \\{1\\}\\}$ olsun. Hangisi doğrudur?', right: '$\\{1\\} \\in A$', wrong: ['$2 \\in A$', '$\\{2\\} \\subseteq A$', '$|A| = 1$', '$\\emptyset \\in A$'], sol: ['$A$\'nın elemanları $1$ ve $\\{1\\}$.'] });
    },
    // numbers as sets: 0 = ∅, n + 1 = n ∪ {n}
    (r, lv) => {
      const n = lv === 1 ? r.int(2, 6) : lv === 2 ? r.int(3, 8) : r.int(5, 12);
      const intro = 'ZFC\'de sayılar bile kümedir: $0 = \\emptyset$, $1 = \\{\\emptyset\\}$, $2 = \\{\\emptyset, \\{\\emptyset\\}\\}$ ve genel olarak $n + 1 = n \\cup \\{n\\}$.';
      if (lv === 1)
        return numQ({ text: `${intro} Bu yazımda $${n} = \\{0, 1, \\dots, ${n - 1}\\}$. $\\mathcal{P}(${n})$ kümesinin kaç elemanı vardır?`, ans: 2 ** n, wrong: [n, 2 ** (n - 1), n * n, 2 ** n - 1], sol: [`$${n}$ kümesinin tam $${n}$ elemanı var.`, `Alt küme sayısı $2^{${n}} = ${2 ** n}$`] });
      if (lv === 2)
        return numQ({
          text: `${intro} $${n}$ sayısı yalnız $\\emptyset$ ve parantezlerle tam açılarak yazılırsa kaç tane $\\emptyset$ simgesi içerir?`,
          ans: 2 ** (n - 1),
          wrong: [n, 2 ** n, n * n, 2 ** (n - 1) + 1],
          sol: ['$1 = \\{\\emptyset\\}$: 1 tane. $2 = \\{\\emptyset, \\{\\emptyset\\}\\}$: 2 tane. $3$: 4 tane.', '$n + 1 = n \\cup \\{n\\}$: $n$\'nin içindekiler bir kez, $n$ bir kez daha yazılır. Sayı ikiye katlanır.', `$${n}$ için: $2^{${n - 1}} = ${2 ** (n - 1)}$`],
        });
      return numQ({
        text: `${intro} $${n}$ sayısı yalnız $\\emptyset$ ve küme parantezleriyle tam açılarak yazılırsa kaç çift $\\{\\,\\}$ parantezi içerir?`,
        ans: 2 ** n - 1,
        wrong: [2 ** (n - 1), 2 ** n, n, 2 ** (n - 1) - 1],
        sol: ['$0 = \\emptyset$: $0$ çift. $1 = \\{\\emptyset\\}$: $1$ çift. $2 = \\{\\emptyset, \\{\\emptyset\\}\\}$: $3$ çift.', '$n + 1$: $n$\'nin içindeki parantezler iki kez yazılır, bir dış parantez eklenir: $b_{n+1} = 2b_n + 1$.', `Kalıp $b_n = 2^n - 1$. $n = ${n}$: $${2 ** n - 1}$`],
      });
    },
  ],
};

export default [eslemeler, hilbert, kesirler, kosegen, kuvvet, russell] satisfies Lesson[];
