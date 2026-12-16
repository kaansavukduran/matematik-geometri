// Ortaokul · Açılar ve çokgenler
import type { Geo, Lesson, Tone } from '../types';
import { mcq, numQ } from '../../core/q';

const RAD = Math.PI / 180;
/** an angle option: $35^\\circ$ */
const DEG = (x: number) => `$${Math.round(x * 1e6) / 1e6}^\\circ$`;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
/** a point at distance `len` and angle `deg` (degrees) from the origin */
const pol = (len: number, deg: number): [number, number] => [r3(len * Math.cos(deg * RAD)), r3(len * Math.sin(deg * RAD))];
const add = (p: [number, number], q: [number, number]): [number, number] => [r3(p[0] + q[0]), r3(p[1] + q[1])];

/** two lines that cross: the angle AOC is `a` degrees; labels for AOC, COB, BOD, DOA */
const cross = (a: number, labs: (string | undefined)[] = []): Geo => ({
  t: 'geo',
  pts: { O: [0, 0], A: pol(4, 0), C: pol(4, a), B: pol(4, 180), D: pol(4, 180 + a) },
  segs: ['AB', 'CD'],
  hide: ['A', 'B', 'C', 'D'],
  angles: [
    { a: 'AOC', label: labs[0] },
    { a: 'COB', label: labs[1] },
    { a: 'BOD', label: labs[2] },
    { a: 'DOA', label: labs[3] },
  ].filter((x) => x.label),
});

/** two parallel lines (AB, CD) and a transversal (EF) that makes the angle `a` with them.
 *  Angles by position, at K (lower line) and L (upper line): BKF/AKF/AKE/BKE and DLF/CLF/CLK/DLK.
 *  BKF, AKE, DLF and CLK are `a` degrees; the other four are 180 − a. */
const par = (a: number, labs: Record<string, string | [string, Tone]> = {}): Geo => {
  const c = r3(1.5 / Math.tan(a * RAD));
  const u: [number, number] = [Math.cos(a * RAD), Math.sin(a * RAD)];
  return {
    t: 'geo',
    pts: { A: [-4.5, 0], B: [4.5, 0], C: [-4.5, 3], D: [4.5, 3], K: [-c, 0], L: [c, 3], E: [r3(-c - 1.3 * u[0]), r3(-1.3 * u[1])], F: [r3(c + 1.3 * u[0]), r3(3 + 1.3 * u[1])] },
    segs: ['AB', 'CD', 'EF'],
    hide: ['A', 'B', 'C', 'D', 'E', 'F', 'K', 'L'],
    angles: Object.entries(labs).map(([n, l]) => (typeof l === 'string' ? { a: n, label: l } : { a: n, label: l[0], tone: l[1] })),
    texts: [
      { at: [-4.1, 0.4], s: 'd₁' },
      { at: [-4.1, 3.4], s: 'd₂' },
    ],
  };
};
/** true value of each of the eight angles of `par` */
const PAR_EQ = ['BKF', 'AKE', 'DLF', 'CLK'];
const PAR_SUP = ['AKF', 'BKE', 'CLF', 'DLK'];
const parVal = (name: string, a: number) => (PAR_EQ.includes(name) ? a : 180 - a);

/** a triangle on the base P1P2 (length `base`) with the angles `al` at P1 and `be` at P2 */
const triApex = (al: number, be: number, base = 5): [number, number] => pol((base * Math.sin(be * RAD)) / Math.sin((al + be) * RAD), al);

// ---------------------------------------------------------------- Açı ölçme ve açı çeşitleri
const KINDS = ['Dar açı', 'Dik açı', 'Geniş açı', 'Doğru açı', 'Tam açı'];
const kindOf = (d: number) => (d < 90 ? 0 : d === 90 ? 1 : d < 180 ? 2 : d === 180 ? 3 : 4);

const acilar: Lesson = {
  id: 'ort-acilar',
  goal: 'Bir açıyı derece ile ölçebilir, açının türünü söyleyebilir; tümler, bütünler ve ters açıları bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir kapıyı azıcık aç, sonra biraz daha aç. Kapı kanadı menteşenin çevresinde döner. Bu dönme miktarına **açı** denir.\n\nAçıyı başlangıçları aynı olan iki **ışın** (bir yöne sonsuza giden çizgi) oluşturur. Ortak nokta **köşe**, ışınlar **kenar**dır. Şekilde $\\angle ABC$.',
      viz: { t: 'geo', pts: { B: [0, 0], A: pol(4, 0), C: pol(4, 50) }, segs: [{ s: 'BA', arrow: true }, { s: 'BC', arrow: true }], angles: ['ABC'] },
    },
    {
      k: 'explain',
      text: 'Bir tam dönüşü 360 eşit parçaya böl. Her parça **1 derece** olur: $1^\\circ$. Dik duran iki yol $90^\\circ$ yapar.\n\nAçıyı **açıölçer** ile ölçersin: köşeyi merkeze, bir kenarı $0$ çizgisine koy; öbür kenarın geçtiği sayıyı oku.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: pol(3, 0), B: pol(3, 90), C: pol(3, 180), D: pol(3, 270) },
        circles: [{ c: 'O', r: 3 }],
        segs: [{ s: 'OA', dash: true }, { s: 'OB', dash: true }, { s: 'OC', dash: true }, { s: 'OD', dash: true }],
        hide: ['A', 'B', 'C', 'D'],
        texts: [
          { at: [3.7, 0], s: '0° ve 360°' },
          { at: [0, 3.5], s: '90°' },
          { at: [-3.7, 0], s: '180°' },
          { at: [0, -3.5], s: '270°' },
        ],
      },
      rule: 'Tam dönüş $360^\\circ$ dir. Açı derece ile ölçülür.',
    },
    {
      k: 'explain',
      text: 'Açılar büyüklüğüne göre ad alır. Sürgüyü kaydır.\n\n$90^\\circ$ **dik açı**, $180^\\circ$ **doğru açı** olur. $360^\\circ$ ise tam bir dönüştür: **tam açı**.',
      viz: {
        t: 'dyn',
        param: { label: 'Açının ölçüsü', min: 10, max: 180, step: 10, value: 50, unit: '°' },
        view: (v) => ({ t: 'geo', pts: { B: [0, 0], A: pol(4, 0), C: pol(4, v) }, segs: [{ s: 'BA', tone: 'acc' }, { s: 'BC', tone: 'acc' }], angles: v === 90 ? [] : [{ a: 'ABC', label: `${v}°`, tone: v < 90 ? 'ok' : v < 180 ? 'warn' : 'vio' }], rights: v === 90 ? ['ABC'] : [], texts: v === 90 ? [{ at: [0.9, 0.9], s: '90°', tone: 'info' }] : [] }),
        play: true,
        caption: (v) => `$${v}^\\circ$: ${v < 90 ? '**dar açı** ($90^\\circ$\'den küçük)' : v === 90 ? '**dik açı**' : v < 180 ? '**geniş açı** ($90^\\circ$ ile $180^\\circ$ arası)' : '**doğru açı**'}`,
      },
      rule: 'Dar açı $<90^\\circ$, dik açı $90^\\circ$, geniş açı $90^\\circ$–$180^\\circ$ arası, doğru açı $180^\\circ$, tam açı $360^\\circ$.',
    },
    {
      k: 'quiz',
      text: '$135^\\circ$ ölçülü açı hangi türdendir?',
      viz: { t: 'geo', pts: { B: [0, 0], A: pol(4, 0), C: pol(4, 135) }, segs: ['BA', 'BC'], angles: [{ a: 'ABC', label: '135°' }] },
      options: ['Dar açı', 'Dik açı', 'Geniş açı', 'Doğru açı'],
      answer: 2,
      why: '$135^\\circ$, $90^\\circ$\'den büyük ve $180^\\circ$\'den küçüktür. Böyle açılara geniş açı denir.',
    },
    {
      k: 'explain',
      text: 'Köşesi ve bir kenarı ortak olan, birbirinin içine girmeyen açılar **komşu açılar**dır.\n\nToplamı $90^\\circ$ olan iki açı **tümler**, toplamı $180^\\circ$ olan iki açı **bütünler** açılardır. Doğru üzerinde komşu iki açı bütünlerdir.',
      viz: {
        t: 'dyn',
        param: { label: 'Kolu çevir', min: 15, max: 165, step: 15, value: 60, unit: '°' },
        view: (v) => ({ t: 'geo', pts: { B: [0, 0], A: pol(4, 0), C: pol(4, 180), D: pol(4, v) }, segs: ['BA', 'BC', { s: 'BD', tone: 'acc' }], angles: [{ a: 'ABD', label: `${v}°`, tone: 'ok' }, { a: 'DBC', label: `${180 - v}°`, tone: 'info' }] }),
        caption: (v) => `Komşu iki açı: $${v}^\\circ + ${180 - v}^\\circ = 180^\\circ$. Kol dönse de toplam değişmez: **bütünler**.`,
        play: true,
      },
      rule: 'Tümler açıların toplamı $90^\\circ$, bütünler açıların toplamı $180^\\circ$ dir.',
    },
    {
      k: 'example',
      text: 'Bir açı $65^\\circ$ dir. Tümleri ve bütünleri kaç derecedir?',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: pol(3, 0), P: pol(3, 65), Q: pol(3, 90), K: [6.4, 0], L: [8.9, 0], M: add([6.4, 0], pol(3, 65)), N: [3.9, 0] },
        segs: ['OA', { s: 'OP', tone: 'acc' }, 'OQ', 'KL', { s: 'KM', tone: 'acc' }, 'KN'],
        hide: ['O', 'A', 'P', 'Q', 'K', 'L', 'M', 'N'],
        angles: [{ a: 'AOP', label: '65°', tone: 'ok' }, { a: 'POQ', tone: 'info' }, { a: 'LKM', label: '65°', tone: 'ok' }, { a: 'MKN', label: '115°', tone: 'vio' }],
        texts: [{ at: pol(2.4, 77.5), s: '25°', tone: 'info' }, { at: [1.5, -0.7], s: 'tümler: 90°' }, { at: [6.4, -0.7], s: 'bütünler: 180°' }],
      },
      lines: ['Tümler toplam $90^\\circ$ eder: $90^\\circ - 65^\\circ = 25^\\circ$', 'Bütünler toplam $180^\\circ$ eder: $180^\\circ - 65^\\circ = 115^\\circ$', 'Kontrol: $65 + 25 = 90$ ve $65 + 115 = 180$'],
    },
    {
      k: 'explain',
      text: 'İki doğru kesişince dört açı oluşur. Karşılıklı olanlara **ters açılar** denir.\n\nNeden eşittir? $a + b = 180^\\circ$ ve $c + b = 180^\\circ$. İkisinde de $b$ var, bu yüzden $a = c$.',
      viz: {
        t: 'dyn',
        param: { label: 'a açısı', min: 30, max: 150, step: 15, value: 45, unit: '°' },
        view: (v) => {
          const g = cross(v, [`${v}°`, `${180 - v}°`, `${v}°`, `${180 - v}°`]);
          g.angles = (g.angles ?? []).map((x, i) => (typeof x === 'string' ? x : { ...x, tone: i % 2 ? 'info' : 'acc' }));
          return { ...g, hide: [...(g.hide ?? []), 'O'] };
        },
        caption: (v) => `$a = c = ${v}^\\circ$ (turuncu), $b = d = ${180 - v}^\\circ$ (mavi): karşılıklı açılar hep eşit.`,
      },
      rule: 'Ters açılar eşittir.',
    },
    {
      k: 'quiz',
      text: 'İki doğru kesişiyor. $x$ kaç derecedir?',
      viz: cross(70, ['70°', 'x']),
      options: ['$70^\\circ$', '$20^\\circ$', '$90^\\circ$', '$110^\\circ$'],
      answer: 3,
      why: '$x$ ile $70^\\circ$ komşu açılardır ve doğru üzerinde bulunurlar. Bütünlerdir: $180^\\circ - 70^\\circ = 110^\\circ$.',
    },
    {
      k: 'input',
      text: 'Bir açının tümleri $38^\\circ$ dir. Bu açının bütünleri kaç derecedir?',
      viz: { t: 'geo', pts: { B: [0, 0], A: pol(3, 0), D: pol(4, 52), C: pol(4, 90), E: pol(3, 180) }, segs: ['BA', { s: 'BD', tone: 'acc' }, { s: 'BC', dash: true }, 'BE'], hide: ['A', 'C', 'D', 'E'], rights: ['ABC'], angles: [{ a: 'DBC', label: '38°', tone: 'ok' }, { a: 'DBE', tone: 'warn' }], texts: [{ at: pol(0.9, 130), s: '?', tone: 'warn' }] },
      answer: 128,
      unit: '°',
      hints: ['Önce açının kendisini bul. Tümleri $38^\\circ$ ise açı $90^\\circ$ ile $38^\\circ$ arasındaki farktır.', 'Açı $90 - 38 = 52^\\circ$ dir. Şimdi bütünlerini bul.'],
      solution: 'Açı: $90^\\circ - 38^\\circ = 52^\\circ$. Bütünleri: $180^\\circ - 52^\\circ = 128^\\circ$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'Babil dönemi (MÖ 2. – 1. binyıl)',
      who: 'Babilli gökbilimciler',
      text: 'Çemberi 360 parçaya bölme alışkanlığı Babil\'den gelir. Babilliler sayıları 60\'lık düzende yazardı. 360 sayısı 60\'a tam bölünür; yıl da yaklaşık 360 gün sürer.\n\nGökbilimciler yıldızların yerini bu birimle yazdı. Seçimin tek nedeni kesin bilinmez.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'clock', h: 3, m: 0 },
      text: 'Saat $3$ iken akrep ile yelkovan dik açı yapar. Merdivenin duvara dayanma açısı, güneş panelinin eğimi, uçağın kalkış açısı derece ile söylenir.\n\nSatranç tahtasının her köşesi dik açıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Açı iki ışının aralığıdır; derece ile ölçülür.\n- Dar $<90^\\circ$, dik $=90^\\circ$, geniş $90^\\circ$–$180^\\circ$, doğru $180^\\circ$, tam $360^\\circ$.\n- Tümler toplamı $90^\\circ$, bütünler toplamı $180^\\circ$, ters açılar eşit.\n\nKarıştırma: **tümler** $90^\\circ$, **bütünler** $180^\\circ$ eder.',
    },
  ],
  gens: [
    // the kind of an angle
    (r, lv) => {
      let deg: number;
      let text: string;
      const sol: string[] = [];
      if (lv === 1) {
        deg = r.pick([20, 35, 40, 50, 65, 75, 110, 125, 140, 155, 170]);
        text = `$${deg}^\\circ$ ölçülü açı hangi türdendir?`;
      } else if (lv === 2) {
        deg = r.pick([90, 180, 360, 15, 45, 100, 135, 180, 90]);
        text = `$${deg}^\\circ$ ölçülü açı hangi türdendir?`;
      } else if (r.bool()) {
        const b = r.int(2, 34) * 5;
        deg = 180 - b;
        text = `Bütünleri $${b}^\\circ$ olan açı hangi türdendir?`;
        sol.push(`Açı: $180^\\circ - ${b}^\\circ = ${deg}^\\circ$`);
      } else {
        const t = r.int(1, 17) * 5;
        deg = 90 - t;
        text = `Tümleri $${t}^\\circ$ olan açı hangi türdendir?`;
        sol.push(`Açı: $90^\\circ - ${t}^\\circ = ${deg}^\\circ$`);
      }
      const k = kindOf(deg);
      sol.push(`$${deg}^\\circ$ için ölçüt: dar $<90^\\circ$, dik $90^\\circ$, geniş $90^\\circ$ ile $180^\\circ$ arası, doğru $180^\\circ$, tam $360^\\circ$.`, `Bu açı bir ${KINDS[k].toLowerCase()}dır.`);
      return mcq({ text, right: KINDS[k], wrong: KINDS.filter((_, i) => i !== k), sol });
    },
    // complement and supplement
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(1, 17) * 5;
        return numQ({
          text: `$${a}^\\circ$ ölçülü açının tümleri kaç derecedir?`,
          ans: 90 - a,
          wrong: [180 - a, 90 + a, a],
          fmt: DEG,
          sol: ['Tümler açıların toplamı $90^\\circ$ dir.', `$90^\\circ - ${a}^\\circ = ${90 - a}^\\circ$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 34) * 5;
        return numQ({
          text: `$${a}^\\circ$ ölçülü açının bütünleri kaç derecedir?`,
          ans: 180 - a,
          wrong: [a > 90 ? a - 90 : 90 - a, 360 - a, a],
          fmt: DEG,
          sol: ['Bütünler açıların toplamı $180^\\circ$ dir.', `$180^\\circ - ${a}^\\circ = ${180 - a}^\\circ$`],
        });
      }
      const sup = r.bool();
      const k = sup ? r.pick([2, 3, 4, 5, 8]) : r.pick([2, 4, 5, 9]);
      const tot = sup ? 180 : 90;
      const x = (tot * k) / (k + 1);
      return numQ({
        text: `Bir açı, kendisinin ${sup ? 'bütünleri' : 'tümleri'}nin $${k}$ katıdır. Bu açı kaç derecedir?`,
        ans: x,
        wrong: [tot - x, tot / k, tot / (k + 1)],
        fmt: DEG,
        sol: [`Açıya $x$ de. ${sup ? 'Bütünleri' : 'Tümleri'}: $${tot} - x$`, `$x = ${k}(${tot} - x)$`, `$x = ${k * tot} - ${k}x$, yani $${k + 1}x = ${k * tot}$`, `$x = ${x}^\\circ$`],
      });
    },
    // vertical and adjacent angles
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 17) * 10;
        return numQ({
          text: `İki doğru kesişiyor. Şekildeki $x$ açısı kaç derecedir?`,
          viz: cross(a, [`${a}°`, undefined, 'x']),
          ans: a,
          wrong: [180 - a, 90, 360 - a],
          fmt: DEG,
          sol: ['$x$ ile işaretli açı karşılıklıdır: ters açılardır.', `Ters açılar eşittir: $x = ${a}^\\circ$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 8) * 10 + r.pick([0, 5]);
        return numQ({
          text: `İki doğru kesişiyor. Şekildeki $x$ açısı kaç derecedir?`,
          viz: cross(a, [`${a}°`, 'x']),
          ans: 180 - a,
          wrong: [a, 90 - a, 360 - a],
          fmt: DEG,
          sol: ['$x$ ile $' + a + '^\\circ$ komşudur ve bir doğru üzerindedir: bütünlerdir.', `$x = 180^\\circ - ${a}^\\circ = ${180 - a}^\\circ$`],
        });
      }
      const m = r.pick([2, 3]);
      const x0 = r.int(10, 30);
      const p = r.int(5, 20);
      const q = (m - 1) * x0 + p;
      const ang = m * x0 + p;
      return numQ({
        text: `İki doğru kesişiyor. Karşılıklı iki açı $${m}x + ${p}$ ve $x + ${q}$ derecedir. Bu açılardan biri kaç derecedir?`,
        viz: cross(Math.min(ang, 170), [`${m}x+${p}`, undefined, `x+${q}`]),
        ans: ang,
        wrong: [x0, 180 - ang, ang + x0],
        fmt: DEG,
        sol: ['Karşılıklı açılar ters açıdır: eşittir.', `$${m}x + ${p} = x + ${q}$`, `$${m === 2 ? '' : m - 1}x = ${q - p}$ olur, $x = ${x0}$`, `Açı: $x + ${q} = ${ang}^\\circ$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Paralel doğrularda açılar
const POS_TR: Record<string, string> = { BKF: 'alt doğrunun sağ üstü', AKF: 'alt doğrunun sol üstü', AKE: 'alt doğrunun sol altı', BKE: 'alt doğrunun sağ altı', DLF: 'üst doğrunun sağ üstü', CLF: 'üst doğrunun sol üstü', CLK: 'üst doğrunun sol altı', DLK: 'üst doğrunun sağ altı' };

const paralel: Lesson = {
  id: 'ort-paralel-acilar',
  goal: 'İki paralel doğruyu bir kesen kestiğinde oluşan açıların hangilerinin eşit, hangilerinin bütünler olduğunu bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir cadde, birbirine paralel iki sokağı keser. Kavşaklarda sekiz köşe oluşur.\n\nBir köşenin açısını ölçersen, öbür yedisini ölçmeden bulabilir misin? Bu derste göreceğin gibi evet: hepsi ya aynı ya da toplamı $180^\\circ$ dir.',
      viz: par(60, { BKF: '60°', AKF: '?', AKE: '?', BKE: '?', DLF: '?', CLF: '?', CLK: '?', DLK: '?' }),
    },
    {
      k: 'explain',
      text: 'Hiç kesişmeyen iki doğruya **paralel** denir. $d_1 \\parallel d_2$ yazılır ve "d bir, d ikiye paraleldir" diye okunur.\n\nİkisini birden kesen üçüncü doğruya **kesen** denir. Kesen, her kesişimde 4 açı, toplam 8 açı oluşturur.',
      viz: { ...par(60, { BKF: ['1', 'info'], AKF: ['2', 'info'], AKE: ['3', 'info'], BKE: ['4', 'info'], DLF: ['5', 'vio'], CLF: ['6', 'vio'], CLK: ['7', 'vio'], DLK: ['8', 'vio'] }), segs: ['AB', 'CD', { s: 'EF', tone: 'acc' }] },
    },
    {
      k: 'explain',
      text: 'Her kesişimde aynı konumda duran açılar **yöndeş açılar**dır. Üst doğruyu kesen boyunca aşağı kaydır: iki doğru üst üste biner, yöndeş açılar da üst üste biner. Bu yüzden eşittir.',
      viz: {
        t: 'dyn',
        param: { label: 'Kesenin eğimi', min: 40, max: 140, step: 10, value: 60, unit: '°' },
        view: (v) => par(v, { BKF: [`${v}°`, 'acc'], DLF: [`${v}°`, 'acc'] }),
        caption: (v) => `Kesen döndü: yöndeş açılar ikisi de $${v}^\\circ$.`,
        play: true,
      },
      rule: 'Paralel doğrularda yöndeş açılar eşittir.',
    },
    {
      k: 'quiz',
      text: '$d_1 \\parallel d_2$ ise $x$ kaç derecedir?',
      viz: par(115, { BKF: '115°', DLF: 'x' }),
      options: ['$65^\\circ$', '$115^\\circ$', '$75^\\circ$', '$245^\\circ$'],
      answer: 1,
      why: 'İşaretli iki açı aynı konumda: yöndeş. Paralel doğrularda yöndeş açılar eşittir, $x = 115^\\circ$. $65^\\circ$ komşu açıdır.',
    },
    {
      k: 'explain',
      text: 'Paralellerin **arasında** ve kesenin zıt yanlarında kalan açılar **iç ters açılar**dır. Neden eşit? $b$\'nin ters açısı $c$, $c$ da $a$\'nın yöndeşidir. Ters açılar eşit, yöndeş açılar eşit: $a = b$.',
      viz: par(65, { BKF: ['a', 'acc'], DLF: ['c', 'vio'], CLK: ['b', 'acc'] }),
      rule: 'Paralel doğrularda iç ters açılar eşittir.',
    },
    {
      k: 'explain',
      text: 'Dışta ve zıt yanlarda kalan açılar **dış ters açılar**dır; onlar da eşittir.\n\nKesenin aynı yanında kalan iç iki açı **karşı durumlu**dur. Neden? Bir iç açı $a$ ise onun iç tersi de $a$ dır; iç tersinin komşusu $180^\\circ - a$ eder.',
      viz: {
        t: 'dyn',
        param: { label: 'Kesenin eğimi', min: 40, max: 140, step: 10, value: 70, unit: '°' },
        view: (v) => par(v, { AKE: [`${v}°`, 'vio'], DLF: [`${v}°`, 'vio'], BKF: [`${v}°`, 'acc'], DLK: [`${180 - v}°`, 'info'] }),
        caption: () => `Dış ters (mor) eşit; turuncu + mavi $= 180^\\circ$.`,
      },
      rule: 'Karşı durumlu açıların toplamı $180^\\circ$; dış ters açılar eşittir.',
    },
    {
      k: 'explain',
      text: 'Şekilde harf ara: **Z** biçimi iç ters açıları (eşit), **F** biçimi yöndeş açıları (eşit), **U** biçimi karşı durumlu açıları (toplam $180^\\circ$) gösterir.',
      viz: {
        t: 'dyn',
        param: { label: 'Biçim (1: Z, 2: F, 3: U)', min: 1, max: 3, step: 1, value: 1 },
        view: (v) => {
          const g = par(60, v === 1 ? { CLK: ['60°', 'acc'], BKF: ['60°', 'acc'] } : v === 2 ? { DLK: ['120°', 'info'], BKE: ['120°', 'info'] } : { DLK: ['120°', 'info'], BKF: ['60°', 'acc'] });
          const hi = v === 1 ? ['CL', 'LK', 'KB'] : v === 2 ? ['EL', 'LD', 'KB'] : ['LD', 'LK', 'KB'];
          return { ...g, segs: [...(g.segs ?? []), ...hi.map((x) => ({ s: x, tone: 'warn' as const }))] };
        },
        caption: (v) => (v === 1 ? '**Z**: iç ters açılar eşit, $60^\\circ = 60^\\circ$.' : v === 2 ? '**F**: yöndeş açılar eşit, $120^\\circ = 120^\\circ$.' : '**U**: karşı durumlu açılar, $60^\\circ + 120^\\circ = 180^\\circ$.'),
      },
      rule: 'Z: iç ters eşit. F: yöndeş eşit. U: karşı durumlu açılar toplamı $180^\\circ$.',
    },
    {
      k: 'example',
      text: '$d_1 \\parallel d_2$ ve $50^\\circ$ gösterilmiştir. $x$ ve $y$\'yi bul.',
      viz: par(50, { BKF: '50°', CLK: 'x', DLK: 'y' }),
      lines: ['$50^\\circ$ ile $x$ iç ters açılardır (Z biçimi).', 'Paralel olduğu için $x = 50^\\circ$.', '$x$ ile $y$ komşudur ve bir doğru üzerindedir: toplam $180^\\circ$.', '$y = 180^\\circ - 50^\\circ = 130^\\circ$', 'Kontrol: $50^\\circ$ ile $y$ karşı durumludur ve toplamı $180^\\circ$ dir.'],
    },
    {
      k: 'quiz',
      text: '$d_1 \\parallel d_2$ ise $x$ kaç derecedir?',
      viz: par(65, { BKF: '65°', DLK: 'x' }),
      options: ['$65^\\circ$', '$25^\\circ$', '$115^\\circ$', '$125^\\circ$'],
      answer: 2,
      why: 'İşaretli açılar kesenin aynı yanında ve paralellerin arasında: karşı durumlu (U). Toplamları $180^\\circ$: $x = 115^\\circ$.',
    },
    {
      k: 'input',
      text: '$d_1 \\parallel d_2$. Şekildeki iki açı $2x + 10$ ve $x + 40$ derecedir. $x$ kaçtır?',
      viz: par(70, { BKF: '2x+10', CLK: 'x+40' }),
      answer: 30,
      hints: ['İşaretli açılar iç ters açılardır. Eşittir.', '$2x + 10 = x + 40$ denklemini çöz.'],
      solution: 'İç ters açılar eşit: $2x + 10 = x + 40$. Buradan $x = 30$. Kontrol: $2 \\cdot 30 + 10 = 70$ ve $30 + 40 = 70$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 240 dolayı',
      who: 'Eratosthenes',
      text: 'Eratosthenes Güneş ışınlarını paralel kabul etti. Siyene\'de öğle Güneş\'i tam tepedeydi. İskenderiye\'deki bir çubuğun gölgesi ise yaklaşık $7{,}2^\\circ$ açı yapıyordu.\n\nİç ters açılar eşit olduğundan bu, iki şehri Dünya\'nın merkezinden gören açıdır. Çemberin yaklaşık 50\'de biri: Dünya\'nın çevresi buradan çıktı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Demiryolu rayları, defter çizgileri ve merdiven basamakları paraleldir. Bir yol onları kesince açıların hepsi yukarıdaki kurallarla bulunur.\n\nÇatı makasları ve köprü bağlantıları paralel kirişleri çapraz çubuklarla bağlar; ustalar açıları bu kurallarla hesaplar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Yöndeş (F), iç ters (Z) ve dış ters açılar eşittir.\n- Karşı durumlu (U) açıların toplamı $180^\\circ$ dir.\n- Hepsi için doğruların paralel olması gerekir.\n\nKarıştırma: **iç ters** eşittir; **karşı durumlu** açıların toplamı $180^\\circ$ dir.',
    },
  ],
  gens: [
    // a named pair of angles
    (r, lv) => {
      const a = r.pick([40, 50, 55, 60, 65, 70, 110, 115, 120, 130, 135]);
      const pairs: { n: string; from: string; to: string; same: boolean }[] = [
        { n: 'iç ters', from: 'BKF', to: 'CLK', same: true },
        { n: 'yöndeş', from: 'BKF', to: 'DLF', same: true },
        { n: 'dış ters', from: 'AKE', to: 'DLF', same: true },
        { n: 'karşı durumlu (iç)', from: 'BKF', to: 'DLK', same: false },
        { n: 'karşı durumlu (dış)', from: 'DLF', to: 'BKE', same: false },
      ];
      const pr = lv === 1 ? r.pick(pairs.slice(0, 3)) : r.pick(pairs);
      const val = pr.same ? a : 180 - a;
      return numQ({
        text: `$d_1 \\parallel d_2$ ise işaretli $x$ açısı kaç derecedir? İki açı **${pr.n}** açılardır.`,
        viz: par(a, { [pr.from]: `${a}°`, [pr.to]: 'x' }),
        ans: val,
        wrong: pr.same ? [180 - a, a + 10, 360 - a] : [a, 90 - a, 360 - a],
        fmt: DEG,
        sol: pr.same ? [`${pr.n[0].toUpperCase() + pr.n.slice(1)} açılar eşittir.`, `$x = ${a}^\\circ$`] : ['Karşı durumlu açıların toplamı $180^\\circ$ dir.', `$x = 180^\\circ - ${a}^\\circ = ${180 - a}^\\circ$`],
      });
    },
    // two angles found from their positions
    (r, lv) => {
      const a = r.pick([35, 40, 50, 55, 65, 70]);
      const names = [...PAR_EQ, ...PAR_SUP];
      const from = r.pick(names);
      let to = r.pick(names.filter((n) => n !== from));
      if (lv === 1) {
        to = r.pick(names.filter((n) => n[1] !== from[1]));
      }
      const vf = parVal(from, a);
      const vt = parVal(to, a);
      return numQ({
        text: `$d_1 \\parallel d_2$ ise $x$ kaç derecedir?\n\nİşaretli açılar: ${POS_TR[from]} ve ${POS_TR[to]}.`,
        viz: par(a, { [from]: `${vf}°`, [to]: 'x' }),
        ans: vt,
        wrong: [180 - vt, vt + 10, vt - 10, 360 - vt],
        fmt: DEG,
        sol: vf === vt ? ['Bu iki açı eşittir: yöndeş, iç ters veya dış ters konumdadırlar.', `$x = ${vf}^\\circ$`] : [`Açılardan biri $a$, öbürü $180^\\circ - a$ biçimindedir: toplamları $180^\\circ$ dir.`, `$x = 180^\\circ - ${vf}^\\circ = ${vt}^\\circ$`],
      });
    },
    // equations with the angles
    (r, lv) => {
      if (lv === 1) {
        const x0 = r.int(20, 60);
        const p = r.int(5, 30);
        return numQ({
          text: `$d_1 \\parallel d_2$. İç ters iki açı $x + ${p}$ ve $${x0 + p}^\\circ$ dir. $x$ kaçtır?`,
          viz: par(Math.min(x0 + p, 140), { BKF: `x+${p}`, CLK: `${x0 + p}°` }),
          ans: x0,
          wrong: [x0 + p, x0 + 2 * p, 180 - x0 - p],
          sol: ['İç ters açılar eşittir.', `$x + ${p} = ${x0 + p}$`, `$x = ${x0}$`],
        });
      }
      if (lv === 2) {
        const x0 = r.int(10, 30);
        const p = r.int(5, 20);
        const q = x0 + p;
        return numQ({
          text: `$d_1 \\parallel d_2$. Yöndeş iki açı $2x + ${p}$ ve $x + ${q}$ derecedir. $x$ kaçtır?`,
          viz: par(2 * x0 + p, { BKF: `2x+${p}`, DLF: `x+${q}` }),
          ans: x0,
          wrong: [2 * x0 + p, q - p, x0 + p],
          sol: ['Yöndeş açılar eşittir.', `$2x + ${p} = x + ${q}$`, `$x = ${q} - ${p} = ${x0}$`],
        });
      }
      const x0 = r.int(20, 40);
      const p = r.int(10, 30);
      const q = 180 - 3 * x0 - p;
      return numQ({
        text: `$d_1 \\parallel d_2$. Karşı durumlu iki açı $x + ${p}$ ve $2x + ${q}$ derecedir. $x$ kaçtır?`,
        viz: par(Math.min(Math.max(x0 + p, 40), 140), { BKF: `x+${p}`, DLK: `2x+${q}` }),
        ans: x0,
        wrong: [x0 + p, 2 * x0 + q, 180 - 3 * x0],
        sol: ['Karşı durumlu açıların toplamı $180^\\circ$ dir.', `$(x + ${p}) + (2x + ${q}) = 180$`, `$3x + ${p + q} = 180$, $3x = ${180 - p - q}$`, `$x = ${x0}$`],
      });
    },
  ],
};

/** a triangle on a base from (x0, 0) to (x0 + base, 0): names of the left, right and top points */
const triPts = (n: string, x0: number, al: number, be: number, base = 3): Record<string, [number, number]> => ({
  [n[0]]: [x0, 0],
  [n[1]]: [r3(x0 + base), 0],
  [n[2]]: add([x0, 0], triApex(al, be, base)),
});
const lin = (m: number, c: number) => `${m === 1 ? '' : m}x ${c < 0 ? '-' : '+'} ${Math.abs(c)}`;

/** a triangle ABC with the angles al at A and be at B (base AB = 5); labels for the angles at A, B, C */
const triABC = (al: number, be: number, labs: [string?, string?, string?], extra: Partial<Geo> = {}): Geo => ({
  t: 'geo',
  pts: { A: [0, 0], B: [5, 0], C: triApex(al, be, 5) },
  polys: ['ABC'],
  angles: [
    { a: 'BAC', label: labs[0] },
    { a: 'ABC', label: labs[1] },
    { a: 'ACB', label: labs[2] },
  ].filter((x) => x.label),
  ...extra,
});

// ---------------------------------------------------------------- Üçgenler ve iç açılar toplamı
/** the corners B (55°) and C (65°) of a triangle are cut and carried to A; `s` from 0 (cut) to 1 (on the parallel through A) */
const cutTri = (s: number): Geo => {
  const A = triApex(55, 65, 5);
  const B: [number, number] = [0, 0];
  const C: [number, number] = [5, 0];
  const k = 1.1;
  const rot = (v: [number, number], d: number): [number, number] => [v[0] * Math.cos(d * RAD) - v[1] * Math.sin(d * RAD), v[0] * Math.sin(d * RAD) + v[1] * Math.cos(d * RAD)];
  const piece = (V: [number, number], u: [number, number], w: [number, number], d: number): [number, number][] => {
    const P = add(V, [s * (A[0] - V[0]), s * (A[1] - V[1])]);
    return [P, add(P, rot(u, d * s)), add(P, rot(w, d * s))];
  };
  const lenBA = Math.hypot(A[0], A[1]);
  const lenCA = Math.hypot(A[0] - 5, A[1]);
  const [B1, B2, B3] = piece(B, [(k * A[0]) / lenBA, (k * A[1]) / lenBA], [k, 0], 180);
  const [C1, C2, C3] = piece(C, [(k * (A[0] - 5)) / lenCA, (k * A[1]) / lenCA], [-k, 0], -180);
  const mid = (p: [number, number][]): [number, number] => [r3((p[0][0] + p[1][0] + p[2][0]) / 3), r3((p[0][1] + p[1][1] + p[2][1]) / 3)];
  return {
    t: 'geo',
    pts: { A, B, C, P: add(A, [-2.6, 0]), Q: add(A, [2.6, 0]), B1, B2, B3, C1, C2, C3 },
    hide: ['P', 'Q', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3'],
    polys: ['ABC', { p: 'B1B2B3', fill: 'info', tone: 'info' }, { p: 'C1C2C3', fill: 'vio', tone: 'vio' }],
    segs: [{ s: 'PQ', dash: true, tone: 'dim' }],
    angles: [{ a: 'BAC', label: 'a', tone: 'acc' }],
    texts: [
      { at: mid([B1, B2, B3]), s: 'b', tone: 'info' },
      { at: mid([C1, C2, C3]), s: 'c', tone: 'vio' },
    ],
  };
};

const TYPES = ['Eşkenar üçgen', 'Dar açılı ikizkenar üçgen', 'Dik açılı ikizkenar üçgen', 'Geniş açılı ikizkenar üçgen', 'Dar açılı çeşitkenar üçgen', 'Dik açılı çeşitkenar üçgen', 'Geniş açılı çeşitkenar üçgen'];
const typeOf = (a: number, b: number, c: number) => {
  const eq = a === b && b === c ? 3 : a === b || b === c || a === c ? 2 : 1;
  const m = Math.max(a, b, c);
  const ang = m < 90 ? 0 : m === 90 ? 1 : 2;
  return eq === 3 ? 0 : eq === 2 ? 1 + ang : 4 + ang;
};

const ucgen: Lesson = {
  id: 'ort-ucgen',
  goal: 'Üçgenleri kenarlarına ve açılarına göre sınıflandırabilir, iç açılar toplamını ve dış açıyı kullanarak bilinmeyen açıyı bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Çatı kirişleri, köprü kafesleri, bisiklet iskeleti: hepsi üçgenlerle kurulur. Neden? Üç çubuğun uzunluklarını verirsen şekil tek türlü kurulur, eğilmez.\n\nDört çubuk ise eğilip başka şekle döner. Üçgeni tanıyarak başlayalım.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [5, 0], C: [1.6, 3.2] }, polys: ['ABC'] },
    },
    {
      k: 'explain',
      text: 'Kenarlarına göre üç tür vardır. **Eşkenar**: üç kenarı eşit. **İkizkenar**: iki kenarı eşit. **Çeşitkenar**: kenarlarının hepsi farklı. Eşit kenarlar aynı sayıda çentikle gösterilir.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [2, 0], C: [1, 1.732], D: [3.5, 0], E: [5.5, 0], F: [4.5, 2.2], G: [7, 0], H: [9.5, 0], I: [7.8, 1.6] },
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
        polys: ['ABC', 'DEF', 'GHI'],
        segs: [{ s: 'AB', tick: 1 }, { s: 'BC', tick: 1 }, { s: 'CA', tick: 1 }, { s: 'DF', tick: 1 }, { s: 'EF', tick: 1 }],
        texts: [
          { at: [1, -0.6], s: 'eşkenar' },
          { at: [4.5, -0.6], s: 'ikizkenar' },
          { at: [8.2, -0.6], s: 'çeşitkenar' },
        ],
      },
      rule: 'Eşkenar: 3 kenar eşit. İkizkenar: 2 kenar eşit. Çeşitkenar: hiçbir kenar eşit değil.',
    },
    {
      k: 'explain',
      text: 'Açılarına göre de üç tür vardır. **Dar açılı**: üç açısı da dar. **Dik açılı**: bir açısı $90^\\circ$. **Geniş açılı**: bir açısı geniştir.',
      viz: {
        t: 'geo',
        pts: { ...triPts('ABC', 0, 70, 60), ...triPts('DEF', 4, 90, 50), ...triPts('GHI', 8, 30, 35) },
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
        polys: ['ABC', 'DEF', 'GHI'],
        rights: ['EDF'],
        angles: [{ a: 'GIH', tone: 'ok' }],
        texts: [
          { at: [9.644, 1.5], s: '115°', tone: 'ok' },
          { at: [1.5, -0.6], s: 'dar açılı' },
          { at: [5.5, -0.6], s: 'dik açılı' },
          { at: [9.5, -0.6], s: 'geniş açılı' },
        ],
      },
      rule: 'Dar açılı: 3 açı dar. Dik açılı: bir açı $90^\\circ$. Geniş açılı: bir açı geniş.',
    },
    {
      k: 'quiz',
      text: 'Açıları $35^\\circ$, $55^\\circ$ ve $90^\\circ$ olan üçgen hangi türdendir?',
      viz: triABC(35, 55, ['35°', '55°', '90°']),
      options: ['Dar açılı üçgen', 'Dik açılı üçgen', 'Geniş açılı üçgen', 'Eşkenar üçgen'],
      answer: 1,
      why: 'Açılardan biri $90^\\circ$ olduğu için üçgen dik açılıdır. Açıları farklı olduğundan kenarları da farklıdır.',
    },
    {
      k: 'explain',
      text: 'Üçgenin iç açılarına $a$, $b$, $c$ de. Bir köşeden karşı kenara paralel çiz. Z kuralı: iki yandaki açılar $b$ ve $c$ dir. Üçü bir doğruyu doldurur.\n\n$$a + b + c = 180^\\circ$$',
      viz: {
        t: 'dyn',
        param: { label: 'Kesip taşı', min: 0, max: 10, step: 1, value: 0 },
        view: (v) => cutTri(v / 10),
        caption: (v) => (v === 0 ? '$b$ ve $c$ köşelerini kes.' : v < 10 ? 'Parçalar dönerek $A$ köşesine gidiyor.' : '$b$, $a$ ve $c$ bir doğruyu doldurdu: $a + b + c = 180^\\circ$.'),
        play: true,
      },
      rule: 'Üçgenin iç açıları toplamı $180^\\circ$ dir.',
    },
    {
      k: 'explain',
      text: 'İkizkenar üçgeni simetri ekseninden katla: iki yarısı üst üste biner. Eş kenarların karşısındaki açılar eşittir. Tersi de doğrudur.\n\nEşkenar üçgenin üç açısı eşittir: $180^\\circ \\div 3 = 60^\\circ$.',
      viz: {
        t: 'dyn',
        param: { label: 'Tepe açısı', min: 40, max: 140, step: 20, value: 60, unit: '°' },
        view: (v) => ({ t: 'geo', pts: { B: [0, 0], C: [4, 0], A: triApex((180 - v) / 2, (180 - v) / 2, 4) }, polys: ['ABC'], segs: [{ s: 'AB', tick: 1 }, { s: 'AC', tick: 1 }, ...(v === 60 ? [{ s: 'BC', tick: 1 as const }] : [])], angles: [{ a: 'BAC', label: `${v}°`, tone: 'acc' }, { a: 'ABC', label: `${(180 - v) / 2}°`, tone: 'info' }, { a: 'BCA', label: `${(180 - v) / 2}°`, tone: 'info' }] }),
        caption: (v) => (v === 60 ? 'Üç açı da $60^\\circ$: **eşkenar** üçgen.' : `Taban açıları eşit: $(180^\\circ - ${v}^\\circ) \\div 2 = ${(180 - v) / 2}^\\circ$.`),
      },
      rule: 'İkizkenar üçgende eş kenarların karşısındaki açılar eşittir. Eşkenar üçgenin her açısı $60^\\circ$ dir.',
    },
    {
      k: 'example',
      text: 'Eş kenarlar arasındaki açısı $40^\\circ$ olan ikizkenar üçgende diğer açılar kaç derecedir?',
      viz: { t: 'geo', pts: { B: [0, 0], C: [2.74, 0], A: triApex(70, 70, 2.74) }, polys: ['ABC'], segs: [{ s: 'AB', tick: 1 }, { s: 'AC', tick: 1 }], angles: [{ a: 'BAC', label: '40°' }, { a: 'ABC', label: 'x' }, { a: 'BCA', label: 'x' }] },
      lines: ['Diğer iki açı, eş kenarların karşısındadır: eşittir. Her birine $x$ de.', 'İç açılar toplamı: $x + x + 40^\\circ = 180^\\circ$', '$2x = 140^\\circ$', '$x = 70^\\circ$', 'Kontrol: $70 + 70 + 40 = 180$'],
    },
    {
      k: 'input',
      text: 'Bir üçgenin iki açısı $48^\\circ$ ve $67^\\circ$ dir. Üçüncü açı kaç derecedir?',
      viz: triABC(48, 67, ['48°', '67°', '?']),
      answer: 65,
      unit: '°',
      hints: ['Üç açının toplamı $180^\\circ$ dir.', 'Önce bilinen iki açıyı topla: $48 + 67$.'],
      solution: '$48 + 67 = 115$. Üçüncü açı: $180^\\circ - 115^\\circ = 65^\\circ$.',
    },
    {
      k: 'explain',
      text: 'Bir kenarı uzatınca oluşan açıya **dış açı** denir. Dış açı, komşusu olan iç açıyla $180^\\circ$ yapar.\n\nİç açıların toplamı da $180^\\circ$ olduğundan dış açı, komşu olmayan iki iç açının toplamına eşittir. Sürgüyü kaydır.',
      viz: {
        t: 'dyn',
        param: { label: 'A açısı', min: 30, max: 100, step: 5, value: 60, unit: '°' },
        view: (v) => ({
          t: 'geo',
          pts: { B: [0, 0], C: [5, 0], A: triApex(50, 130 - v, 5), D: [7.5, 0] },
          segs: ['BD', 'AB', 'AC'],
          angles: [{ a: 'ABC', label: '50°' }, { a: 'BAC', label: `${v}°` }, { a: 'ACD', label: `${v + 50}°` }],
        }),
        caption: (v) => `Dış açı: $${v}^\\circ + 50^\\circ = ${v + 50}^\\circ$`,
        play: true,
      },
      rule: 'Dış açı, komşu olmayan iki iç açının toplamına eşittir.',
    },
    {
      k: 'quiz',
      text: 'Şekilde $x$ kaç derecedir?',
      viz: { t: 'geo', pts: { B: [0, 0], C: [5, 0], A: triApex(40, 65, 5), D: [7.5, 0] }, segs: ['BD', 'AB', 'AC'], angles: [{ a: 'ABC', label: '40°' }, { a: 'BAC', label: 'x' }, { a: 'ACD', label: '115°' }] },
      options: ['$65^\\circ$', '$75^\\circ$', '$85^\\circ$', '$155^\\circ$'],
      answer: 1,
      why: 'Dış açı, komşu olmayan iki iç açının toplamıdır: $115^\\circ = 40^\\circ + x$, yani $x = 75^\\circ$. $65^\\circ$, $C$ köşesindeki iç açıdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1937',
      who: 'Mustafa Kemal Atatürk',
      text: 'Atatürk, 1937\'de basılan "Geometri" kitabını yazdı. Arapça terimlerin yerine Türkçe karşılıklar önerdi.\n\n"Müselles" **üçgen**, "zaviye" **açı**, "dılı" **kenar** oldu. Bu derste okuduğun terimler o kitapla yerleşti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'geo', pts: { A: [0, 0], B: [5, 0], C: triApex(50, 60, 5) }, segs: [{ s: 'AB', tone: 'acc', label: 'ölçülen' }, { s: 'AC', dash: true }, { s: 'BC', dash: true }], angles: [{ a: 'BAC', label: '50°' }, { a: 'ABC', label: '60°' }], texts: [{ at: add(triApex(50, 60, 5), [0, 0.6]), s: 'hedef', tone: 'warn' }], hide: ['C'] },
      text: 'Çatı makası, vinç kolu ve köprü kafesi üçgenlerden kurulur; üçgen eğilmediği için yapı sağlam kalır.\n\nHaritacılar bir noktanın yerini iki açıyı ölçerek bulur. Bu yönteme üçgenleme denir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İç açılar toplamı $180^\\circ$ dir.\n- İkizkenarda eş kenarların karşısındaki açılar eşittir; eşkenarda her açı $60^\\circ$.\n- Dış açı = komşu olmayan iki iç açının toplamı.\n\nKarıştırma: **iç açıların** toplamı $180^\\circ$, **dış açının** değeri iki iç açının toplamıdır.',
    },
  ],
  gens: [
    // find an unknown angle
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(30, 80);
        const b = r.int(30, 80);
        const x = 180 - a - b;
        return numQ({
          text: 'Üçgenin iki açısı şekilde verilmiştir. $x$ kaç derecedir?',
          viz: triABC(a, b, [`${a}°`, `${b}°`, 'x']),
          ans: x,
          wrong: [a + b, 180 - a, 90 - a],
          fmt: DEG,
          sol: ['İç açılar toplamı $180^\\circ$ dir.', `$${a} + ${b} + x = 180$`, `$x = 180 - ${a + b} = ${x}^\\circ$`],
        });
      }
      if (lv === 2) {
        if (r.bool()) {
          const t = r.int(1, 8) * 10;
          const x = 90 - t / 2;
          return numQ({
            text: `İkizkenar bir üçgende eş kenarlar arasındaki açı $${t}^\\circ$ dir. Diğer açılardan biri kaç derecedir?`,
            ans: x,
            wrong: [180 - t, t, (180 - t) / 4 + 10],
            fmt: DEG,
            sol: [`Kalan iki açı eşit: $2x + ${t} = 180$`, `$2x = ${180 - t}$`, `$x = ${x}^\\circ$`],
          });
        }
        const b = r.int(40, 80);
        return numQ({
          text: `İkizkenar bir üçgenin eşit açılarından her biri $${b}^\\circ$ dir. Üçüncü açı kaç derecedir?`,
          ans: 180 - 2 * b,
          wrong: [180 - b, 90 - b, 2 * b],
          fmt: DEG,
          sol: [`İki eşit açının toplamı: $${b} + ${b} = ${2 * b}$`, `Üçüncü açı: $180^\\circ - ${2 * b}^\\circ = ${180 - 2 * b}^\\circ$`],
        });
      }
      let x0 = 0, p = 0, q = 0, s = 0, A = 0, B = 0, C = 0;
      do {
        x0 = r.int(10, 25);
        p = r.int(5, 20);
        q = r.nz(-10, 20);
        s = 180 - 6 * x0 - p - q;
        A = x0 + p;
        B = 2 * x0 + q;
        C = 3 * x0 + s;
      } while (s === 0 || new Set([A, B, C]).size < 3);
      return numQ({
        text: `Bir üçgenin açıları $${lin(1, p)}$, $${lin(2, q)}$ ve $${lin(3, s)}$ derecedir. En büyük açısı kaç derecedir?`,
        ans: Math.max(A, B, C),
        wrong: [x0, [A, B, C].sort((u, v) => v - u)[1], [A, B, C].sort((u, v) => u - v)[0]],
        fmt: DEG,
        sol: [`Toplam $180$: $(${lin(1, p)}) + (${lin(2, q)}) + (${lin(3, s)}) = 180$`, `$6x + ${p + q + s} = 180$, buradan $x = ${x0}$`, `Açılar: $${A}^\\circ$, $${B}^\\circ$, $${C}^\\circ$`, `En büyüğü $${Math.max(A, B, C)}^\\circ$`],
      });
    },
    // exterior angle
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(30, 80);
        const c = r.int(30, 70);
        return numQ({
          text: 'Şekildeki $x$ dış açısı kaç derecedir?',
          viz: { t: 'geo', pts: { A: [0, 0], B: [5, 0], C: triApex(a, 180 - a - c, 5), D: [7.5, 0] }, segs: ['AD', 'AC', 'BC'], angles: [{ a: 'BAC', label: `${a}°` }, { a: 'ACB', label: `${c}°` }, { a: 'CBD', label: 'x' }] },
          ans: a + c,
          wrong: [180 - a - c, 180 - a, 180 - c],
          fmt: DEG,
          sol: ['Dış açı, komşu olmayan iki iç açının toplamıdır.', `$x = ${a} + ${c} = ${a + c}^\\circ$`],
        });
      }
      if (lv === 2) {
        const al = r.int(30, 70);
        const th = r.int(105, 150);
        return numQ({
          text: 'Şekilde $x$ kaç derecedir?',
          viz: { t: 'geo', pts: { A: [0, 0], B: [5, 0], C: triApex(al, 180 - th, 5), D: [7.5, 0] }, segs: ['AD', 'AC', 'BC'], angles: [{ a: 'BAC', label: `${al}°` }, { a: 'ACB', label: 'x' }, { a: 'CBD', label: `${th}°` }] },
          ans: th - al,
          wrong: [th + al, 180 - th, 180 - al],
          fmt: DEG,
          sol: ['Dış açı = komşu olmayan iki iç açının toplamı.', `$${th} = ${al} + x$`, `$x = ${th - al}^\\circ$`],
        });
      }
      if (r.bool()) {
        const th = r.pick([110, 120, 130, 140, 150]);
        return numQ({
          text: `İkizkenar bir üçgenin eşit açılarından birinin dış açısı $${th}^\\circ$ dir. Eş kenarlar arasındaki açı kaç derecedir?`,
          ans: 2 * th - 180,
          wrong: [180 - th, th, 360 - 2 * th],
          fmt: DEG,
          sol: [`Eşit açı: $180^\\circ - ${th}^\\circ = ${180 - th}^\\circ$`, `İki eşit açının toplamı: $${2 * (180 - th)}^\\circ$`, `Üçüncü açı: $180^\\circ - ${2 * (180 - th)}^\\circ = ${2 * th - 180}^\\circ$`],
        });
      }
      const th = r.pick([100, 110, 120, 130, 140, 150, 160]);
      return numQ({
        text: `İkizkenar bir üçgende eş kenarlar arasındaki açının dış açısı $${th}^\\circ$ dir. Eşit açılardan biri kaç derecedir?`,
        ans: th / 2,
        wrong: [th, 180 - th, 180 - th / 2],
        fmt: DEG,
        sol: [`Dış açı iki eşit açının toplamına eşittir: $${th}^\\circ$`, `Her biri: $${th} \\div 2 = ${th / 2}^\\circ$`],
      });
    },
    // the type of a triangle
    (r, lv) => {
      let a: number, b: number, c: number;
      if (lv === 1) {
        [a, b, c] = r.pick([[60, 60, 60], [90, 45, 45], [50, 50, 80], [70, 55, 55], [30, 30, 120], [40, 60, 80], [30, 60, 90], [20, 30, 130]]);
      } else if (lv === 2) {
        do {
          a = r.int(20, 100);
          b = r.int(20, 100);
          c = 180 - a - b;
        } while (c < 15 || new Set([a, b, c]).size < 3);
      } else {
        const t = r.pick([20, 30, 35, 40, 45, 50, 55, 65, 70, 75, 80]);
        [a, b, c] = [t, t, 180 - 2 * t];
      }
      const k = typeOf(a, b, c);
      const lead = lv === 3 ? 'İkizkenar bir üçgenin eşit açıları' : 'Bir üçgenin açıları';
      return mcq({
        text: lv === 3 ? `${lead} $${a}^\\circ$ ve $${a}^\\circ$ dir. Bu üçgen hangi türdendir?` : `${lead} $${a}^\\circ$, $${b}^\\circ$ ve $${c}^\\circ$ dir. Bu üçgen hangi türdendir?`,
        right: TYPES[k],
        wrong: r.shuffle(TYPES.filter((_, i) => i !== k)).slice(0, 4),
        sol: [`Açıların büyüğü $${Math.max(a, b, c)}^\\circ$: ${Math.max(a, b, c) < 90 ? 'dar' : Math.max(a, b, c) === 90 ? 'dik' : 'geniş'} açılı.`, new Set([a, b, c]).size === 1 ? 'Üç açı eşit: üç kenar eşit.' : new Set([a, b, c]).size === 2 ? 'İki açı eşit: iki kenar eşit (ikizkenar).' : 'Açıların hepsi farklı: kenarlar da farklı (çeşitkenar).', `Tür: ${TYPES[k].toLowerCase()}.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Üçgen eşitsizliği
const canTri = (a: number, b: number, c: number) => a + b > c && a + c > b && b + c > a;
const stick = (a: number, b: number, c: number): Geo => {
  const x = (c * c + b * b - a * a) / (2 * c);
  const y2 = b * b - x * x;
  if (y2 > 0.0001 && c > 0) {
    return { t: 'geo', pts: { A: [0, 0], B: [c, 0], C: [r3(x), r3(Math.sqrt(y2))] }, polys: ['ABC'], segs: [{ s: 'AB', label: String(c) }, { s: 'AC', label: String(b) }, { s: 'BC', label: String(a) }], hide: ['A', 'B', 'C'] };
  }
  const far = c >= a + b;
  return {
    t: 'geo',
    pts: { A: [0, 0], B: [c, 0], P: [0, 0.7], Q: [b, 0.7], R: [c, 0.7], S: [c - a, 0.7] },
    segs: [{ s: 'AB', label: String(c) }, { s: 'PQ', tone: 'warn', label: String(b) }, { s: 'RS', tone: 'warn', label: String(a) }],
    hide: ['A', 'B', 'P', 'Q', 'R', 'S'],
    texts: [{ at: [(far ? c : Math.max(b, c)) / 2, -0.9], s: 'Üçgen oluşmuyor', tone: 'err' }],
  };
};

const esitsizlik: Lesson = {
  id: 'ort-ucgen-esitsizligi',
  goal: 'Üç uzunluğun bir üçgenin kenarı olup olamayacağını söyleyebilir, üçüncü kenarın alabileceği değerleri bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Elinde $2$ cm, $3$ cm ve $7$ cm uzunluğunda üç çubuk var. Uçlarını birleştirip üçgen kurmak istiyorsun.\n\nKısa iki çubuğu ne kadar yatırsan da $7$ cm\'lik çubuğa ulaşamazsın. Her uzunluk üçlüsü üçgen yapmaz.',
      viz: { t: 'geo', pts: { A: [0, 2], B: [2, 2], C: [0, 1], D: [3, 1], E: [0, 0], F: [7, 0] }, hide: ['A', 'B', 'C', 'D', 'E', 'F'], segs: [{ s: 'AB', label: '2 cm' }, { s: 'CD', label: '3 cm' }, { s: 'EF', label: '7 cm' }] },
    },
    {
      k: 'explain',
      text: 'İki nokta arasındaki en kısa yol doğru çizgidir. $B$\'den $C$\'ye doğrudan gitmek, $A$ üzerinden dolaşmaktan kısadır: $a < b + c$.\n\nYani bir kenar, diğer ikisinin toplamından **küçük** olmalı.',
      viz: { t: 'geo', pts: { A: [1, 2.4], B: [0, 0], C: [4.5, 0] }, polys: ['ABC'], segs: [{ s: 'BC', label: 'a', tone: 'ok' }, { s: 'AB', label: 'c' }, { s: 'AC', label: 'b' }] },
      rule: 'Üçgende bir kenar, diğer iki kenarın toplamından küçüktür: $a < b + c$.',
    },
    {
      k: 'explain',
      text: 'Kenarları $3$ ve $4$ olsun. Üçüncü kenar $c$\'yi sürgüyle değiştir. Hangi $c$ değerlerinde üçgen kapanıyor?',
      viz: {
        t: 'dyn',
        param: { label: 'Üçüncü kenar c', min: 1, max: 8, step: 1, value: 5 },
        view: (v) => stick(4, 3, v),
        play: true,
        caption: (v) => (canTri(4, 3, v) ? `$1 < ${v} < 7$ sağlanıyor: üçgen kurulur.` : `$${v}$, $1$ ile $7$ arasında değil: üçgen kurulmaz.`),
      },
    },
    {
      k: 'quiz',
      text: 'Hangi üç uzunlukla (cm) bir üçgen kurulabilir?',
      options: ['$2, 3, 6$', '$4, 4, 9$', '$5, 7, 11$', '$3, 5, 8$'],
      answer: 2,
      why: '$5 + 7 = 12 > 11$ ve diğer koşullar da sağlanır. Öbürlerinde en uzun kenar, kısa ikisinin toplamından büyük ya da ona eşit. Eşitlikte de kenarlar düz bir çizgi olur.',
    },
    {
      k: 'explain',
      text: 'Aynı kural her kenar için geçerlidir: $a < b + c$, $b < a + c$, $c < a + b$. Birinci ile üçüncüden $c > a - b$ çıkar. Kısaca: $|a - b| < c < a + b$.\n\nTahtada $a = 5$. Sürgüyle $b$\'yi değiştir; $c$\'nin aralığına bak.',
      viz: {
        t: 'dyn',
        param: { label: 'İkinci kenar $b$', min: 1, max: 9, step: 1, value: 3 },
        view: (v) => ({ t: 'numline', min: 0, max: 15, ranges: [{ from: Math.abs(5 - v), to: 5 + v, openFrom: true, openTo: true, tone: 'acc' }], marks: [{ x: Math.abs(5 - v), label: String(Math.abs(5 - v)), tone: 'info' }, { x: 5 + v, label: String(5 + v), tone: 'info' }] }),
        caption: (v) => `$a = 5$, $b = ${v}$: $|5 - ${v}| < c < 5 + ${v}$, yani $${Math.abs(5 - v)} < c < ${5 + v}$.`,
        play: true,
      },
      rule: 'İki kenarı $a$ ve $b$ olan üçgenin üçüncü kenarı için $|a - b| < c < a + b$ dir.',
    },
    {
      k: 'example',
      text: 'İki kenarı $5$ ve $9$ olan üçgenin üçüncü kenarı kaç farklı tam sayı değeri alabilir?',
      viz: { t: 'numline', min: 0, max: 15, ranges: [{ from: 4, to: 14, openFrom: true, openTo: true }], marks: [5, 6, 7, 8, 9, 10, 11, 12, 13].map((x) => ({ x, tone: 'acc' as const })) },
      lines: ['Farkı bul: $|9 - 5| = 4$', 'Toplamı bul: $9 + 5 = 14$', 'Aralık: $4 < c < 14$', 'Tam sayılar: $5, 6, 7, \\dots, 13$', 'Sayısı: $13 - 5 + 1 = 9$'],
    },
    {
      k: 'input',
      text: 'İki kenarı $6$ ve $11$ olan üçgenin üçüncü kenarı kaç farklı tam sayı değeri alabilir?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [11, 0], C: [4.227, 4.258] }, polys: ['ABC'], segs: [{ s: 'AB', label: '11' }, { s: 'AC', label: '6' }, { s: 'BC', label: '?' }], hide: ['A', 'B', 'C'] },
      answer: 11,
      hints: ['Önce farkı ve toplamı bul.', '$5 < c < 17$ olur. Uçlar dahil değildir. İlk tam sayı $6$, son tam sayı $16$.'],
      solution: '$|11 - 6| = 5$ ve $11 + 6 = 17$. $5 < c < 17$. Tam sayılar $6$ ile $16$ arası: $16 - 6 + 1 = 11$.',
    },
    {
      k: 'explain',
      text: 'Bir üçgende **büyük açının karşısındaki kenar büyüktür**. Açıyı açtıkça kenarın iki ucu birbirinden uzaklaşır.\n\nEşit açıların karşısındaki kenarlar eşittir. En büyük açının karşısı en uzun kenardır.',
      viz: {
        t: 'dyn',
        param: { label: 'A açısı', min: 30, max: 140, step: 10, value: 60, unit: '°' },
        view: (v) => ({ t: 'geo', pts: { A: [0, 0], B: [4, 0], C: pol(3, v) }, polys: ['ABC'], segs: [{ s: 'AB', label: '4' }, { s: 'AC', label: '3' }, { s: 'BC', tone: 'acc', label: String(Math.round(Math.sqrt(25 - 24 * Math.cos(v * RAD)) * 10) / 10).replace('.', ',') }], angles: [{ a: 'BAC', label: `${v}°`, tone: 'acc' }] }),
        caption: (v) => `$A = ${v}^\\circ$: karşısındaki $BC \\approx ${String(Math.round(Math.sqrt(25 - 24 * Math.cos(v * RAD)) * 10) / 10).replace('.', '{,}')}$. Açı büyüdükçe karşı kenar uzar.`,
        play: true,
      },
      rule: 'Büyük açının karşısındaki kenar büyüktür.',
    },
    {
      k: 'quiz',
      text: '$A = 50^\\circ$, $B = 70^\\circ$, $C = 60^\\circ$ olan $ABC$ üçgeninde en uzun kenar hangisidir?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [5, 0], C: triApex(50, 70, 5) }, polys: ['ABC'], angles: [{ a: 'BAC', label: '50°' }, { a: 'ABC', label: '70°' }, { a: 'ACB', label: '60°' }] },
      options: ['$AB$', '$BC$', '$AC$', 'Hepsi eşittir'],
      answer: 2,
      why: 'En büyük açı $B = 70^\\circ$. Onun karşısındaki kenar $AC$ dir. $AB$, $60^\\circ$ olan $C$\'nin; $BC$, $50^\\circ$ olan $A$\'nın karşısındadır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, "Elemanlar" kitabında bu kuralı ispatladı: bir üçgenin herhangi iki kenarının toplamı üçüncüden büyüktür.\n\nEski bir anlatıya göre bazı filozoflar bunu ispatsız görürdü: eşek bile yemeğe en kısa yoldan gider. Öklid yine de ispat yazdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'geo', pts: { A: [0, 0], B: [6, 0], C: [2.5, 2.5] }, segs: [{ s: 'AB', label: '6 km', tone: 'ok' }, { s: 'AC', label: '3,5 km', tone: 'info', dash: true }, { s: 'CB', label: '4,3 km', tone: 'info', dash: true }], texts: [{ at: [3, -0.8], s: 'doğrudan yol en kısa', tone: 'ok' }] },
      text: 'Navigasyon, iki şehir arasındaki doğrudan yoldan kısa bir güzergâh bulamaz; başka bir şehir üzerinden gitmek yolu uzatır.\n\nMarangoz, üç çıtayı üçgen çatıda birleştirmeden önce uzunlukları bu kurala göre denetler.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Üçgenin her kenarı, diğer ikisinin toplamından küçüktür.\n- Üçüncü kenar: $|a - b| < c < a + b$.\n- Büyük açının karşısı büyük kenardır.\n\nKarıştırma: **eşitlik** ($c = a + b$) olursa üçgen kurulmaz; kenarlar düz çizgi olur.',
    },
  ],
  gens: [
    // which lengths make a triangle
    (r, lv) => {
      const valid = (): [number, number, number] => {
        const a = r.int(3, lv === 1 ? 8 : 15);
        const b = r.int(3, lv === 1 ? 8 : 15);
        const lo = Math.abs(a - b) + 1;
        const hi = a + b - 1;
        return [a, b, r.int(lo, hi)];
      };
      const [a, b, c] = valid();
      const sortT = (t: number[]) => t.slice().sort((x, y) => x - y);
      const show = (t: number[]) => `$${sortT(t).join(', ')}$`;
      const d = r.int(1, 3);
      const pool: [number, number, number][] = [
        [a, b, a + b],
        [a, b, a + b + d],
        [a, a, 2 * a + d],
        [b, b, 2 * b],
        [a, a + b + d, b],
        [a + d, b, a + b + 2 * d + 1],
        [a, a + d, 2 * a + d + 1],
      ];
      const wrongs: string[] = [];
      for (const t of r.shuffle(pool)) {
        const k = show(t);
        if (!canTri(...t) && k !== show([a, b, c]) && !wrongs.includes(k)) wrongs.push(k);
      }
      let extra = 0;
      while (wrongs.length < 4) {
        const k = show([a, b, a + b + 2 + extra++]);
        if (!wrongs.includes(k)) wrongs.push(k);
      }
      return mcq({
        text: 'Hangi üç uzunlukla (cm) bir üçgen kurulabilir?',
        right: show([a, b, c]),
        wrong: wrongs.slice(0, 4),
        sol: [`Her kenar, diğer ikisinin toplamından küçük olmalı.`, `$${a}, ${b}, ${c}$: $${a} + ${b} = ${a + b} > ${c}$, $${a} + ${c} > ${b}$ ve $${b} + ${c} > ${a}$`, 'Öbür seçeneklerde en uzun kenar, kısa ikisinin toplamından büyük veya ona eşittir.'],
      });
    },
    // the values of the third side
    (r, lv) => {
      const a = r.int(3, lv === 1 ? 9 : 14);
      let b = r.int(2, lv === 1 ? 9 : 14);
      if (a === b) b += 1;
      const lo = Math.abs(a - b);
      const hi = a + b;
      if (lv === 1) {
        return numQ({
          text: `Bir üçgenin iki kenarı $${a}$ cm ve $${b}$ cm dir. Üçüncü kenar en çok kaç cm olabilir? (Üçüncü kenar tam sayıdır.)`,
          ans: hi - 1,
          wrong: [hi, hi + 1, lo + 1],
          unit: 'cm',
          sol: [`Üçüncü kenar toplamdan küçük olmalı: $c < ${a} + ${b} = ${hi}$`, `En büyük tam sayı: $${hi - 1}$ cm`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: `Bir üçgenin iki kenarı $${a}$ cm ve $${b}$ cm dir. Üçüncü kenar kaç farklı tam sayı değeri alabilir?`,
          ans: hi - lo - 1,
          wrong: [hi - lo, hi - lo + 1, hi],
          sol: [`Fark: $|${a} - ${b}| = ${lo}$, toplam: $${hi}$`, `$${lo} < c < ${hi}$`, `Tam sayılar $${lo + 1}$ ile $${hi - 1}$ arası: $${hi - 1} - ${lo + 1} + 1 = ${hi - lo - 1}$`],
        });
      }
      return numQ({
        text: `Bir üçgenin iki kenarı $${a}$ cm ve $${b}$ cm, üçüncü kenarı tam sayı cm dir. Bu üçgenin çevresi en çok kaç cm olabilir?`,
        ans: a + b + hi - 1,
        wrong: [a + b + hi, a + b + lo + 1, 2 * hi],
        unit: 'cm',
        sol: [`Üçüncü kenar: $${lo} < c < ${hi}$`, `En büyük tam sayı: $c = ${hi - 1}$`, `Çevre: $${a} + ${b} + ${hi - 1} = ${a + b + hi - 1}$ cm`],
      });
    },
    // the longest side
    (r, lv) => {
      let A = 0, B = 0, C = 0;
      let text: string;
      let sol: string[];
      if (lv < 3) {
        do {
          A = r.int(30, 80);
          B = r.int(30, 80);
          C = 180 - A - B;
        } while (new Set([A, B, C]).size < 3);
        text = lv === 1 ? `Bir $ABC$ üçgeninde $A = ${A}^\\circ$, $B = ${B}^\\circ$ ve $C = ${C}^\\circ$ dir. En uzun kenar hangisidir?` : `Bir $ABC$ üçgeninde $A = ${A}^\\circ$ ve $B = ${B}^\\circ$ dir. En uzun kenar hangisidir?`;
        sol = lv === 1 ? [] : [`$C = 180^\\circ - ${A}^\\circ - ${B}^\\circ = ${C}^\\circ$`];
      } else {
        let x0 = 0, p = 0, q = 0, s = 0;
        do {
          x0 = r.int(10, 25);
          p = r.int(5, 20);
          q = r.nz(-10, 20);
          s = 180 - 6 * x0 - p - q;
          A = x0 + p;
          B = 2 * x0 + q;
          C = 3 * x0 + s;
        } while (s === 0 || new Set([A, B, C]).size < 3);
        text = `Bir $ABC$ üçgeninde $A = ${lin(1, p)}$, $B = ${lin(2, q)}$ ve $C = ${lin(3, s)}$ derecedir. En uzun kenar hangisidir?`;
        sol = [`Toplam $180^\\circ$: $6x + ${p + q + s} = 180$, $x = ${x0}$`, `$A = ${A}^\\circ$, $B = ${B}^\\circ$, $C = ${C}^\\circ$`];
      }
      const opp = ['BC', 'AC', 'AB'];
      const vals = [A, B, C];
      const big = vals.indexOf(Math.max(...vals));
      sol.push(`En büyük açı $${'ABC'[big]} = ${vals[big]}^\\circ$. Karşısındaki kenar $${opp[big]}$ en uzundur.`);
      return mcq({ text, right: `$${opp[big]}$`, wrong: opp.filter((_, i) => i !== big).map((o) => `$${o}$`).concat(['Hepsi eşittir', 'Bilinemez']), sol });
    },
  ],
};

// ---------------------------------------------------------------- Dörtgenler
/** the five quadrilaterals side by side (letters A..T, names hidden) */
const family = (): Geo => {
  const shapes: { name: string; x: number; y: number; p: [number, number][] }[] = [
    { name: 'kare', x: 0, y: 3.8, p: [[0, 0], [2, 0], [2, 2], [0, 2]] },
    { name: 'dikdörtgen', x: 5, y: 3.8, p: [[0, 0], [3, 0], [3, 2], [0, 2]] },
    { name: 'paralelkenar', x: 10, y: 3.8, p: [[0, 0], [3, 0], [4, 2], [1, 2]] },
    { name: 'eşkenar dörtgen', x: 0.5, y: 0, p: [[1.5, 0], [3, 1.1], [1.5, 2.2], [0, 1.1]] },
    { name: 'yamuk', x: 6, y: 0, p: [[0, 0], [3.4, 0], [2.6, 2], [0.8, 2]] },
  ];
  const L = 'ABCDEFGHIJKLMNOPQRST';
  const pts: Record<string, [number, number]> = {};
  const polys: string[] = [];
  const texts: { at: [number, number]; s: string }[] = [];
  shapes.forEach((s, i) => {
    const names = s.p.map((_, j) => L[i * 4 + j]);
    s.p.forEach((q, j) => (pts[names[j]] = [r3(s.x + q[0]), r3(s.y + q[1])]));
    polys.push(names.join(''));
    texts.push({ at: [r3(s.x + 1.7), r3(s.y - 0.6)], s: s.name });
  });
  return { t: 'geo', pts, polys, texts, hide: Object.keys(pts) };
};

/** a trapezoid ABCD with AB ∥ DC, the angles al at A and be at B; the height is 2 */
const yamuk = (al: number, be: number, labs: Record<string, string> = {}): Geo => ({
  t: 'geo',
  pts: { A: [0, 0], B: [5, 0], C: [r3(5 - 2 / Math.tan(be * RAD)), 2], D: [r3(2 / Math.tan(al * RAD)), 2] },
  polys: ['ABCD'],
  segs: [{ s: 'AB', tone: 'info' }, { s: 'DC', tone: 'info' }],
  angles: Object.entries(labs).map(([n, label]) => ({ a: n, label })),
});

const CATS = ['Kare', 'Dikdörtgen', 'Paralelkenar', 'Eşkenar dörtgen', 'Yamuk'];

const dortgenler: Lesson = {
  id: 'ort-dortgenler',
  goal: 'Kare, dikdörtgen, paralelkenar, eşkenar dörtgen ve yamuğun özelliklerini söyleyebilir, bunların ilişkisini ve açılarını kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Kapı, defter, fayans, tarla: dört kenarlı şekiller her yerde. Ama hepsine "dörtgen" demek yetmez; bir kapıyla bir yamuk tarla aynı şey değildir.\n\nHer birinin özelliği farklıdır. Özelliği bilirsen ölçmeden hesaplarsın.',
      viz: family(),
    },
    {
      k: 'explain',
      text: 'Dörtgende köşegen çizersen iki üçgen oluşur. **Köşegen**, komşu olmayan iki köşeyi birleştiren doğru parçasıdır. Her üçgenin açıları toplamı $180^\\circ$ dir; ikisi $360^\\circ$ eder.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [4, 0.5], C: [4.5, 3.5], D: [0.5, 3] }, polys: ['ABCD'], segs: [{ s: 'AC', dash: true }], texts: [{ at: [2.8, 1.2], s: '180°' }, { at: [1.5, 2.3], s: '180°' }] },
      rule: 'Dörtgenin iç açılarının toplamı $360^\\circ$ dir.',
    },
    {
      k: 'input',
      text: 'Bir dörtgenin üç açısı $85^\\circ$, $100^\\circ$ ve $70^\\circ$ dir. Dördüncü açı kaç derecedir?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [4, 0], C: [4.521, 2.954], D: [0.192, 2.191] }, polys: ['ABCD'], angles: [{ a: 'DAB', label: '85°' }, { a: 'ABC', label: '100°' }, { a: 'BCD', label: '70°' }, { a: 'CDA', label: '?' }] },
      answer: 105,
      unit: '°',
      hints: ['Dört açının toplamı $360^\\circ$ dir.', 'Önce üç açıyı topla: $85 + 100 + 70$.'],
      solution: '$85 + 100 + 70 = 255$. Dördüncü açı: $360^\\circ - 255^\\circ = 105^\\circ$.',
    },
    {
      k: 'explain',
      text: '**Dikdörtgen**: dört açısı da diktir; karşılıklı kenarları eşit ve paraleldir. **Kare**: dört açısı dik ve dört kenarı eşit olan dikdörtgendir.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [4, 0], C: [4, 2], D: [0, 2] }, polys: ['ABCD'], segs: [{ s: 'AB', tick: 1 }, { s: 'DC', tick: 1 }, { s: 'BC', tick: 2 }, { s: 'AD', tick: 2 }], rights: ['DAB', 'ABC', 'BCD', 'CDA'] },
      rule: 'Dikdörtgenin dört açısı diktir. Karenin ayrıca dört kenarı eşittir.',
    },
    {
      k: 'explain',
      text: '**Paralelkenar**: karşılıklı kenarları paralel ve eşit. Karşılıklı açıları eşit; komşu açıları paralel doğrular arasında karşı durumlu olduğu için bütünlerdir.\n\n**Eşkenar dörtgen**: dört kenarı eşit paralelkenardır; köşegenleri dik kesişir.',
      viz: {
        t: 'dyn',
        param: { label: 'Paralelkenarı eğ: $a$', min: 40, max: 140, step: 10, value: 60, unit: '°' },
        view: (v) => ({ t: 'geo', pts: { A: [0, 0], B: [4, 0], C: add([4, 0], pol(2.3, v)), D: pol(2.3, v) }, polys: ['ABCD'], segs: [{ s: 'AB', tick: 1 }, { s: 'DC', tick: 1 }, { s: 'BC', tick: 2 }, { s: 'AD', tick: 2 }], angles: [{ a: 'DAB', label: `${v}°`, tone: 'acc' }, { a: 'BCD', label: `${v}°`, tone: 'acc' }, { a: 'ABC', label: `${180 - v}°`, tone: 'info' }, { a: 'CDA', label: `${180 - v}°`, tone: 'info' }] }),
        caption: (v) => `$a = ${v}^\\circ$, $b = ${180 - v}^\\circ$, toplam $180^\\circ$.`,
        play: true,
      },
      rule: 'Paralelkenarda karşılıklı açılar eşit, komşu açılar bütünlerdir: $a + b = 180^\\circ$.',
    },
    {
      k: 'explain',
      text: '**Yamuk**: yalnız bir çift kenarı paralel olan dörtgendir. Paralel kenarlara **taban** denir.\n\nTabanlar arasındaki yan kenar bir kesendir: yan kenarın iki ucundaki açılar karşı durumludur, toplamları $180^\\circ$.',
      viz: {
        t: 'dyn',
        param: { label: 'A açısı', min: 50, max: 120, step: 10, value: 60, unit: '°' },
        view: (v) => {
          const g = yamuk(v, 55, { DAB: `${v}°`, ADC: `${180 - v}°` });
          return { ...g, segs: [...(g.segs ?? []), { s: 'AD', tone: 'acc' }] };
        },
        caption: (v) => `$AD$ kesen: $${v}^\\circ + ${180 - v}^\\circ = 180^\\circ$.`,
      },
      rule: 'Yamukta yan kenarın iki ucundaki açıların toplamı $180^\\circ$ dir.',
    },
    {
      k: 'quiz',
      text: 'Dört kenarı eşit olan ama açıları dik olmayan dörtgen hangisidir?',
      options: ['Kare', 'Dikdörtgen', 'Eşkenar dörtgen', 'Yamuk'],
      answer: 2,
      why: 'Dört kenarı eşit paralelkenara eşkenar dörtgen denir. Açıları dik olursa kare olurdu.',
    },
    {
      k: 'explain',
      text: 'Bir şekil birden fazla adı taşıyabilir. Karenin özellikleri dikdörtgeninkini ve eşkenar dörtgeninkini içerir. İkisi de paralelkenardır.\n\nBu derste yamuk, yalnız bir çift paralel kenarı olan şeklin adıdır; paralelkenar yamuk sayılmaz.',
      viz: {
        t: 'table',
        head: ['Dörtgen', 'Karşılıklı kenarlar paralel', 'Dört açı dik', 'Dört kenar eşit'],
        rows: [
          ['Kare', 'evet', 'evet', 'evet'],
          ['Dikdörtgen', 'evet', 'evet', 'hayır'],
          ['Eşkenar dörtgen', 'evet', 'hayır', 'evet'],
          ['Paralelkenar', 'evet', 'hayır', 'hayır'],
          ['Yamuk', 'yalnız bir çift', 'hayır', 'hayır'],
        ],
      },
      rule: 'Her kare bir dikdörtgen ve bir eşkenar dörtgendir; ikisi de paralelkenardır.',
    },
    {
      k: 'example',
      text: '$ABCD$ yamuğunda $AB \\parallel DC$, $A = 70^\\circ$ ve $B = 55^\\circ$. $x$ ve $y$ açılarını bul.',
      viz: yamuk(70, 55, { DAB: '70°', ABC: '55°', ADC: 'x', BCD: 'y' }),
      lines: ['$AD$ yan kenarı bir kesendir: $A$ ile $D$ karşı durumludur.', '$x = 180^\\circ - 70^\\circ = 110^\\circ$', '$BC$ yan kenarında $B$ ile $C$ karşı durumludur.', '$y = 180^\\circ - 55^\\circ = 125^\\circ$', 'Kontrol: $70 + 55 + 110 + 125 = 360$'],
    },
    {
      k: 'quiz',
      text: 'Hangi cümle doğrudur?',
      options: ['Her dikdörtgen bir karedir.', 'Her kare bir dikdörtgendir.', 'Her paralelkenar bir dikdörtgendir.', 'Her eşkenar dörtgen bir karedir.'],
      answer: 1,
      why: 'Karenin dört açısı diktir ve karşılıklı kenarları paraleldir; dikdörtgenin her koşulunu sağlar. Tersi doğru değil: kenarları farklı olan dikdörtgen kare değildir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, "Elemanlar"ın birinci kitabında kare, dikdörtgen ve eşkenar dörtgeni tanımladı. Paralelkenarın karşılıklı kenar ve açılarının eşit olduğunu da ispatladı.\n\n"Yamuk" için Yunanca "trapeza" (masa) sözcüğünden türeyen bir ad kullandı; ama o, bunların dışında kalan tüm dörtgenleri kapsıyordu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [2.4, 0], C: add([2.4, 0], pol(2.4, 65)), D: pol(2.4, 65), E: [0, 2.4], F: [2.4, 2.4], G: [5, 0], H: [7.4, 0], I: [7.4, 2.4], J: [5, 2.4] },
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'],
        polys: [{ p: 'ABFE', dash: true, tone: 'dim' }, 'ABCD', 'GHIJ'],
        segs: [{ s: 'GI', tone: 'acc' }],
        texts: [{ at: [1.8, -0.6], s: 'eğilir', tone: 'err' }, { at: [6.2, -0.6], s: 'köşegenle sağlam', tone: 'ok' }],
      },
      text: 'Kapı, pencere ve fayans dikdörtgendir. Makas asansör ve çekmeceli alet kutuları paralelkenar mekanizmasıyla açılır: kenarlar paralel kalır, açı değişir.\n\nDört kenarlı çerçeve eğilir; bu yüzden onu bir köşegenle üçgenlere bölerek sağlamlaştırırız.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: { t: 'tree', root: { label: 'paralelkenar', kids: [{ label: 'dikdörtgen', tone: 'info', kids: [{ label: 'kare', tone: 'acc' }] }, { label: 'eşkenar d.', tone: 'vio', kids: [{ label: 'kare', tone: 'acc' }] }] } },
      text: '- Dörtgenin iç açıları toplamı $360^\\circ$.\n- Paralelkenar: karşılıklı kenar ve açılar eşit, komşu açılar bütünler.\n- Kare $\\subset$ dikdörtgen ve eşkenar dörtgen $\\subset$ paralelkenar.\n\nKarıştırma: **dikdörtgenin** açıları diktir; **eşkenar dörtgenin** kenarları eşittir.',
    },
  ],
  gens: [
    // angles of a quadrilateral
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(70, 110);
        const b = r.int(70, 110);
        const c = r.int(70, 110);
        const x = 360 - a - b - c;
        return numQ({
          text: `Bir dörtgenin üç açısı $${a}^\\circ$, $${b}^\\circ$ ve $${c}^\\circ$ dir. Dördüncü açı kaç derecedir?`,
          ans: x,
          wrong: [a + b + c, 180 - a, 360 - a - b],
          fmt: DEG,
          sol: ['İç açılar toplamı $360^\\circ$ dir.', `$${a} + ${b} + ${c} = ${a + b + c}$`, `$360^\\circ - ${a + b + c}^\\circ = ${x}^\\circ$`],
        });
      }
      if (lv === 2) {
        const a = r.int(50, 85);
        return numQ({
          text: `Bir paralelkenarın bir açısı $${a}^\\circ$ dir. Komşu açısı kaç derecedir?`,
          ans: 180 - a,
          wrong: [a, 360 - 2 * a, 90 - a],
          fmt: DEG,
          sol: ['Paralelkenarda komşu açılar bütünlerdir.', `$180^\\circ - ${a}^\\circ = ${180 - a}^\\circ$`],
        });
      }
      const x0 = r.int(20, 40);
      const p = r.int(5, 25);
      const q = 180 - 3 * x0 - p;
      return numQ({
        text: `Bir paralelkenarın komşu iki açısı $${lin(2, p)}$ ve $${lin(1, q)}$ derecedir. $${lin(2, p)}$ açısı kaç derecedir?`,
        ans: 2 * x0 + p,
        wrong: [x0, x0 + q, 180 - 2 * x0 - p + x0],
        fmt: DEG,
        sol: ['Komşu açılar bütünlerdir: toplamları $180^\\circ$.', `$(${lin(2, p)}) + (${lin(1, q)}) = 180$`, `$3x + ${p + q} = 180$, $x = ${x0}$`, `$${lin(2, p)} = ${2 * x0 + p}^\\circ$`],
      });
    },
    // which quadrilateral
    (r, lv) => {
      const pool: [string, number][][] = [
        [['Dört kenarı eşit ve dört açısı dik olan dörtgen', 0], ['Dört açısı dik olan ve kenarları eşit olmayan dörtgen', 1], ['Yalnız bir çift kenarı paralel olan dörtgen', 4]],
        [['Karşılıklı kenarları paralel ve eşit, açıları dik değil, komşu kenarları eşit olmayan dörtgen', 2], ['Dört kenarı eşit, köşegenleri dik kesişen, açıları dik olmayan dörtgen', 3], ['Dört açısı dik ve karşılıklı kenarları eşit, komşu kenarları farklı olan dörtgen', 1]],
        [['Hem dikdörtgen hem eşkenar dörtgen olan dörtgen', 0], ['Karşılıklı kenarları paralel olan ve komşu açıları bütünler, ama kenarları ve açıları özel olmayan dörtgen', 2], ['Yan kenarlarındaki açıları bütünler olan ve yalnız iki kenarı paralel olan dörtgen', 4]],
      ];
      const [d, k] = r.pick(pool[lv - 1]);
      return mcq({
        text: `${d} hangisidir?`,
        right: CATS[k],
        wrong: CATS.filter((_, i) => i !== k),
        sol: [`Özelliklere bak: ${d.toLowerCase()}.`, `Bu özelliklerin hepsini taşıyan dörtgen: ${CATS[k].toLowerCase()}.`],
      });
    },
    // perimeter
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(3, 15);
        const sq = r.bool();
        return numQ({
          text: `${sq ? 'Bir karenin' : 'Bir eşkenar dörtgenin'} çevresi $${4 * a}$ cm dir. Bir kenarı kaç cm dir?`,
          ans: a,
          wrong: [4 * a - 4, 2 * a, a * a],
          unit: 'cm',
          sol: ['Dört kenar eşittir: çevre $= 4 \\cdot$ kenar.', `$${4 * a} \\div 4 = ${a}$ cm`],
        });
      }
      if (lv === 2) {
        const a = r.int(4, 12);
        const b = r.int(3, 11);
        return numQ({
          text: `Bir paralelkenarın çevresi $${2 * (a + b)}$ cm, bir kenarı $${a}$ cm dir. Komşu kenarı kaç cm dir?`,
          ans: b,
          wrong: [2 * (a + b) - a, a + b, 2 * (a + b) - 2 * a - 2],
          unit: 'cm',
          sol: ['Karşılıklı kenarlar eşit: çevre $= 2(a + b)$.', `$a + b = ${2 * (a + b)} \\div 2 = ${a + b}$`, `$b = ${a + b} - ${a} = ${b}$ cm`],
        });
      }
      const k = r.pick([2, 3, 4]);
      const x = r.int(3, 9);
      return numQ({
        text: `Bir dikdörtgenin uzun kenarı kısa kenarının $${k}$ katıdır ve çevresi $${2 * (k + 1) * x}$ cm dir. Alanı kaç cm$^2$ dir?`,
        ans: k * x * x,
        wrong: [x * x, k * x, (k + 1) * x * x],
        sol: [`Kısa kenar $x$, uzun kenar $${k}x$: çevre $2(x + ${k}x) = ${2 * (k + 1)}x$`, `$${2 * (k + 1)}x = ${2 * (k + 1) * x}$, $x = ${x}$`, `Uzun kenar: $${k * x}$ cm`, `Alan: $${x} \\cdot ${k * x} = ${k * x * x}$ cm$^2$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Çokgenler
const NAMES = 'ABCDEFGHIJKL';
const regPts = (n: number, R = 3): Record<string, [number, number]> => Object.fromEntries(Array.from({ length: n }, (_, i) => [NAMES[i], pol(R, 90 + (360 / n) * i)]));
const reg = (n: number): string => NAMES.slice(0, n);
const POLY_NAMES: Record<number, string> = { 3: 'üçgen', 4: 'dörtgen', 5: 'beşgen', 6: 'altıgen', 7: 'yedigen', 8: 'sekizgen', 9: 'dokuzgen', 10: 'ongen', 12: 'onikigen' };
const diag = (n: number) => (n * (n - 3)) / 2;
/** a regular n-gon cut into n − 2 triangles by the diagonals from A */
const fan = (n: number): Geo => {
  const L = reg(n);
  const tris = Array.from({ length: n - 2 }, (_, i) => ({ p: 'A' + L[i + 1] + L[i + 2], fill: (i % 2 ? 'info' : 'acc') as Tone, tone: 'fg' as Tone }));
  return { t: 'geo', pts: regPts(n), polys: tris, hide: [...L] };
};
/** a regular pentagon walked A → B → C → D → E → A: the turns (exterior angles) at the first k corners */
const walk5 = (k: number): Geo => {
  const P5 = regPts(5);
  const order = ['B', 'C', 'D', 'E', 'A'];
  const prev: Record<string, string> = { B: 'A', C: 'B', D: 'C', E: 'D', A: 'E' };
  const next: Record<string, string> = { B: 'C', C: 'D', D: 'E', E: 'A', A: 'B' };
  const ext = 'PQRST';
  const pts: Record<string, [number, number]> = { ...P5 };
  const segs: Geo['segs'] = [];
  const angles: Geo['angles'] = [];
  order.forEach((v, i) => {
    const a = P5[prev[v]];
    const b = P5[v];
    pts[ext[i]] = add(b, [r3((b[0] - a[0]) * 0.6), r3((b[1] - a[1]) * 0.6)]);
    if (i >= k) return;
    segs.push({ s: v + ext[i], dash: true, tone: 'dim' });
    angles.push({ a: ext[i] + v + next[v], label: '72°', tone: 'acc' });
  });
  return { t: 'geo', pts, polys: [reg(5)], segs, angles, hide: [...ext] };
};

const cokgenler: Lesson = {
  id: 'ort-cokgenler',
  goal: '$n$ kenarlı bir çokgenin iç ve dış açılar toplamını, düzgün çokgenin bir açısını ve köşegen sayısını hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Arı peteğinin gözleri altıgendir. Stop tabelası sekizgendir. Bu şekillerin hepsi kapalı ve düz kenarlıdır.\n\nBu tür şekillere **çokgen** denir. Kenar sayısını bilirsen açılarını ölçmeden hesaplayabilirsin.',
      viz: { t: 'geo', pts: regPts(6), polys: [reg(6)], hide: [...reg(6)] },
    },
    {
      k: 'explain',
      text: 'Çokgenin kenar sayısı $n$ ise $n$ köşesi ve $n$ iç açısı vardır. Adı kenar sayısından gelir.',
      viz: {
        t: 'table',
        head: ['Kenar sayısı $n$', 'Adı'],
        rows: [['3', 'üçgen'], ['4', 'dörtgen'], ['5', 'beşgen'], ['6', 'altıgen'], ['8', 'sekizgen'], ['10', 'ongen']],
      },
    },
    {
      k: 'explain',
      text: 'Bir köşeden komşu olmayan köşelere **köşegen** çiz. Altıgen $4$ üçgene bölünür. Her üçgen $180^\\circ$ olduğundan toplam $4 \\cdot 180^\\circ = 720^\\circ$.\n\n$n$ kenarlı çokgen $n - 2$ üçgene bölünür.',
      viz: {
        t: 'dyn',
        param: { label: 'Kenar sayısı $n$', min: 3, max: 7, step: 1, value: 6 },
        view: (v) => fan(v),
        caption: (v) => `$n = ${v}$: $${v - 2}$ üçgen, toplam $${v - 2} \\cdot 180^\\circ = ${(v - 2) * 180}^\\circ$.`,
        play: true,
      },
      rule: '$n$ kenarlı çokgenin iç açıları toplamı $(n - 2) \\cdot 180^\\circ$ dir.',
    },
    {
      k: 'quiz',
      text: 'Sekizgenin iç açıları toplamı kaç derecedir?',
      options: ['$900^\\circ$', '$1080^\\circ$', '$1260^\\circ$', '$1440^\\circ$'],
      answer: 1,
      why: '$(8 - 2) \\cdot 180^\\circ = 6 \\cdot 180^\\circ = 1080^\\circ$. $1440^\\circ$, $2$ çıkarmayı unutmakla bulunur ($8 \\cdot 180^\\circ$).',
    },
    {
      k: 'explain',
      text: 'Kenarları ve açıları eşit olan çokgene **düzgün çokgen** denir. Toplamı $n$ eşit açıya böl: bir iç açı $\\dfrac{(n-2) \\cdot 180^\\circ}{n}$.\n\nDüzgün beşgen: $540^\\circ \\div 5 = 108^\\circ$.',
      viz: { t: 'geo', pts: regPts(5), polys: [reg(5)], segs: reg(5).split('').map((c, i) => ({ s: c + reg(5)[(i + 1) % 5], tick: 1 as const })), angles: [{ a: 'EAB', label: '108°' }], hide: [...reg(5)] },
      rule: 'Düzgün $n$-genin bir iç açısı $\\dfrac{(n - 2) \\cdot 180^\\circ}{n}$ dir.',
    },
    {
      k: 'example',
      text: 'Düzgün sekizgenin bir iç açısı kaç derecedir?',
      viz: { t: 'geo', pts: regPts(8), polys: [reg(8)], angles: [{ a: 'HAB', label: '?' }], hide: [...reg(8)] },
      lines: ['İç açılar toplamı: $(8 - 2) \\cdot 180^\\circ = 1080^\\circ$', 'Sekiz açı eşit: $1080^\\circ \\div 8 = 135^\\circ$', 'Kontrol: $8 \\cdot 135 = 1080$'],
    },
    {
      k: 'explain',
      text: 'Bir kenarı uzatınca iç açının komşusu olan **dış açı** oluşur: iç + dış $= 180^\\circ$.\n\nÇokgenin çevresinde yürürsen her köşede biraz dönersin. Bu dönmeler bir tam turu doldurur: $360^\\circ$.',
      viz: {
        t: 'dyn',
        param: { label: 'Dönülen köşe', min: 1, max: 5, step: 1, value: 1 },
        view: (v) => walk5(v),
        caption: (v) => (v < 5 ? `$${v}$ köşede dönüş: $${v} \\cdot 72^\\circ = ${72 * v}^\\circ$.` : 'Beş köşede dönüş: $5 \\cdot 72^\\circ = 360^\\circ$, bir tam tur.'),
        play: true,
      },
      rule: 'Çokgenin dış açıları toplamı $360^\\circ$ dir. Düzgün $n$-genin bir dış açısı $\\dfrac{360^\\circ}{n}$ dir.',
    },
    {
      k: 'input',
      text: 'Düzgün bir çokgenin bir dış açısı $40^\\circ$ dir. Bu çokgenin kaç kenarı vardır?',
      viz: { t: 'geo', pts: { A: [-3, 0], B: [0, 0], C: pol(3, 40), X: [1.8, 0] }, segs: ['AB', 'BC', { s: 'BX', dash: true, tone: 'dim' }], hide: ['X'], angles: [{ a: 'XBC', label: '40°' }], texts: [{ at: [-1.6, 1.4], s: 'kenar sayısı: ?', tone: 'warn' }] },
      answer: 9,
      hints: ['Bütün dış açıların toplamı $360^\\circ$ dir ve hepsi eşittir.', 'Kaç tane $40^\\circ$ yan yana gelirse $360^\\circ$ olur?'],
      solution: 'Dış açı sayısı $= 360 \\div 40 = 9$. Her köşede bir dış açı olduğu için çokgenin $9$ kenarı vardır.',
    },
    {
      k: 'explain',
      text: 'Her köşeden kendisi ve iki komşusu dışındaki $n - 3$ köşeye köşegen çizilir. $n$ köşeden $n(n-3)$ doğru parçası çıkar.\n\nHer köşegen iki uçtan sayıldığı için ikiye böl. Altıgen: $6 \\cdot 3 \\div 2 = 9$.',
      viz: {
        t: 'dyn',
        param: { label: 'Kenar sayısı $n$', min: 4, max: 7, step: 1, value: 6 },
        view: (v) => {
          const L = reg(v);
          const segs: { s: string; dash?: boolean; tone?: Tone }[] = [];
          for (let i = 0; i < v; i++) for (let j = i + 2; j < v; j++) if (!(i === 0 && j === v - 1)) segs.push({ s: L[i] + L[j], dash: i > 0, tone: i === 0 ? 'acc' : 'dim' });
          return { t: 'geo', pts: regPts(v), polys: [L], segs };
        },
        caption: (v) => `$A$'dan $${v - 3}$ köşegen. Toplam: $${v} \\cdot ${v - 3} \\div 2 = ${diag(v)}$.`,
        play: true,
      },
      rule: '$n$ kenarlı çokgenin köşegen sayısı $\\dfrac{n(n - 3)}{2}$ dir.',
    },
    {
      k: 'quiz',
      text: 'Sekizgenin kaç köşegeni vardır?',
      options: ['$40$', '$24$', '$28$', '$20$'],
      answer: 3,
      why: '$\\dfrac{8 \\cdot 5}{2} = 20$. $40$, ikiye bölmeyi unutmakla bulunur. $28$ ise tüm köşe çiftlerinin sayısıdır; kenarlar da içindedir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 250 dolayı',
      who: 'Arşimet',
      viz: { t: 'geo', pts: { O: [0, 0], ...regPts(12) }, circles: [{ c: 'O', r: 3, tone: 'dim' }], polys: [{ p: 'ACEGIK', tone: 'info', dash: true }, { p: reg(12), tone: 'acc' }], hide: ['O', ...reg(12)], texts: [{ at: [0, 0.5], s: '6 kenar', tone: 'info' }, { at: [0, -0.5], s: '12 kenar', tone: 'acc' }] },
      text: 'Arşimet, çemberin içine ve dışına 96 kenarlı düzgün çokgenler çizdi. Çevrelerini hesaplayıp $\\pi$ sayısını şu aralıkta buldu:\n\n$$\\tfrac{223}{71} < \\pi < \\tfrac{22}{7}$$\n\nKenar sayısı arttıkça çokgen çembere yaklaşır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: (() => {
        const hex = (c: [number, number], ns: string) => Object.fromEntries(ns.split('').map((n, k) => [n, add(c, pol(1, 30 + 60 * k))]));
        return {
          t: 'geo' as const,
          pts: { ...hex([0, 1], 'ABCDEF'), ...hex(pol(1, 210), 'GHIJKL'), ...hex(pol(1, 330), 'MNOPQR') },
          polys: [{ p: 'ABCDEF', fill: 'acc' as Tone }, { p: 'GHIJKL', fill: 'acc' as Tone }, { p: 'MNOPQR', fill: 'acc' as Tone }],
          angles: [{ a: 'DEF', label: '120°' }, { a: 'LGH', label: '120°' }, { a: 'NOP', label: '120°' }],
          hide: [...'ABCDEFGHIJKLMNOPQR'],
        };
      })(),
      text: 'Arılar petek gözünü altıgen yapar: gözler boşluk bırakmadan yan yana dizilir. Vida somunları altıgendir, anahtar her $60^\\circ$ dönüşte oturur.\n\nStop tabelası sekizgendir. Futbol topu $12$ beşgen ve $20$ altıgen parçadan dikilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: {
        t: 'table',
        head: ['Düzgün çokgen', 'Bir iç açı', 'Bir dış açı'],
        rows: [3, 4, 5, 6, 8, 10, 12].map((n) => [`${n}: ${POLY_NAMES[n]}`, `$${((n - 2) * 180) / n}^\\circ$`, `$${360 / n}^\\circ$`]),
      },
      text: '- İç açılar toplamı $(n-2) \\cdot 180^\\circ$, dış açılar toplamı $360^\\circ$.\n- Düzgün çokgende bir iç açı $\\frac{(n-2) \\cdot 180^\\circ}{n}$, bir dış açı $\\frac{360^\\circ}{n}$.\n- Köşegen sayısı $\\frac{n(n-3)}{2}$.\n\nKarıştırma: **$n$ kenar** için $n - 2$ üçgen, $n - 3$ köşegen (bir köşeden).',
    },
  ],
  gens: [
    // sum of interior angles
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(5, 9);
        return numQ({
          text: `${POLY_NAMES[n][0].toUpperCase() + POLY_NAMES[n].slice(1)}in iç açıları toplamı kaç derecedir?`.replace('beşgenin', 'Beşgenin'),
          ans: (n - 2) * 180,
          wrong: [n * 180, (n - 1) * 180, (n - 3) * 180],
          fmt: DEG,
          sol: [`$n = ${n}$ için $(n - 2) \\cdot 180^\\circ$ kullanılır.`, `$(${n} - 2) \\cdot 180 = ${n - 2} \\cdot 180 = ${(n - 2) * 180}^\\circ$`],
        });
      }
      if (lv === 2) {
        const n = r.int(5, 14);
        return numQ({
          text: `Bir çokgenin iç açıları toplamı $${(n - 2) * 180}^\\circ$ dir. Bu çokgenin kaç kenarı vardır?`,
          ans: n,
          wrong: [n - 2, n + 1, n - 1],
          sol: [`$(n - 2) \\cdot 180 = ${(n - 2) * 180}$`, `$n - 2 = ${n - 2}$`, `$n = ${n}$`],
        });
      }
      const n = r.int(5, 12);
      return numQ({
        text: `Bir dışbükey $${n}$ kenarlı çokgenin iç açıları toplamı ile dış açıları toplamı arasındaki fark kaç derecedir?`,
        ans: (n - 2) * 180 - 360,
        wrong: [(n - 2) * 180, 360, (n - 2) * 180 + 360],
        fmt: DEG,
        sol: [`İç açılar toplamı: $(${n} - 2) \\cdot 180^\\circ = ${(n - 2) * 180}^\\circ$`, 'Dış açılar toplamı: $360^\\circ$', `Fark: $${(n - 2) * 180} - 360 = ${(n - 2) * 180 - 360}^\\circ$`],
      });
    },
    // regular polygons
    (r, lv) => {
      if (lv === 1) {
        const n = r.pick([5, 6, 8, 9, 10, 12]);
        return numQ({
          text: `Düzgün ${POLY_NAMES[n]}in bir iç açısı kaç derecedir?`.replace('beşgenin', 'beşgenin'),
          ans: ((n - 2) * 180) / n,
          wrong: [(n - 2) * 180, 360 / n, ((n - 2) * 180) / n + 10],
          fmt: DEG,
          sol: [`İç açılar toplamı: $(${n} - 2) \\cdot 180^\\circ = ${(n - 2) * 180}^\\circ$`, `Bir iç açı: $${(n - 2) * 180} \\div ${n} = ${((n - 2) * 180) / n}^\\circ$`],
        });
      }
      if (lv === 2) {
        const n = r.pick([8, 9, 10, 12, 15, 18, 20]);
        const ang = ((n - 2) * 180) / n;
        return numQ({
          text: `Düzgün bir çokgenin bir iç açısı $${ang}^\\circ$ dir. Bu çokgenin kaç kenarı vardır?`,
          ans: n,
          wrong: [180 - ang, n - 2, n + 2],
          sol: [`Bir dış açı: $180^\\circ - ${ang}^\\circ = ${180 - ang}^\\circ$`, `Kenar sayısı: $360 \\div ${180 - ang} = ${n}$`],
        });
      }
      const k = r.pick([2, 3, 4, 5, 8, 11]);
      return numQ({
        text: `Düzgün bir çokgenin bir iç açısı, bir dış açısının $${k}$ katıdır. Bu çokgenin kaç kenarı vardır?`,
        ans: 2 * (k + 1),
        wrong: [k + 1, 360 / k, 2 * k],
        sol: [`Dış açı $d$ olsun, iç açı $${k}d$. Toplamları $180^\\circ$: $${k + 1}d = 180$`, `$d = ${180 / (k + 1)}^\\circ$`, `Kenar sayısı: $360 \\div ${180 / (k + 1)} = ${2 * (k + 1)}$`],
      });
    },
    // diagonals
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(5, 10);
        return numQ({
          text: `Bir ${n} kenarlı çokgenin kaç köşegeni vardır?`,
          ans: diag(n),
          wrong: [n * (n - 3), n * (n - 1) / 2, n - 3],
          sol: ['Köşegen sayısı: $\\dfrac{n(n - 3)}{2}$', `$\\dfrac{${n} \\cdot ${n - 3}}{2} = ${diag(n)}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(6, 14);
        return numQ({
          text: `Bir çokgenin $${diag(n)}$ köşegeni vardır. Kaç kenarlıdır?`,
          ans: n,
          wrong: [n - 1, n + 1, diag(n) / 2],
          sol: [`$\\dfrac{n(n - 3)}{2} = ${diag(n)}$, yani $n(n - 3) = ${2 * diag(n)}$`, `Farkı $3$ olan iki ardışık çarpan: $${n} \\cdot ${n - 3} = ${n * (n - 3)}$`, `$n = ${n}$`],
        });
      }
      const k = r.pick([2, 3, 4, 5]);
      return numQ({
        text: `Bir çokgenin köşegen sayısı, kenar sayısının $${k}$ katıdır. Bu çokgenin kaç kenarı vardır?`,
        ans: 2 * k + 3,
        wrong: [2 * k, k + 3, 2 * k + 2],
        sol: [`$\\dfrac{n(n - 3)}{2} = ${k}n$`, `$n \\ne 0$ olduğundan $n - 3 = ${2 * k}$`, `$n = ${2 * k + 3}$`],
      });
    },
  ],
};

export default [acilar, paralel, ucgen, esitsizlik, dortgenler, cokgenler] satisfies Lesson[];
