// Geometri · Doğruda ve üçgende açılar
import type { Geo, Lesson, Question } from '../types';
import { mcq, numQ } from '../../core/q';
import { poly, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
type P = [number, number];
const RAD = Math.PI / 180;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
/** a point at distance `len` and direction `deg` (degrees) from `o` */
const pol = (len: number, deg: number, o: P = [0, 0]): P => [r3(o[0] + len * Math.cos(deg * RAD)), r3(o[1] + len * Math.sin(deg * RAD))];
/** apex A of a triangle on the base B(0, 0)–C(base, 0) with the angle b at B and c at C */
const apex = (b: number, c: number, base = 5): P => pol((base * Math.sin(c * RAD)) / Math.sin((b + c) * RAD), b);
/** m(ABC) in LaTeX */
const m = (s: string) => `m(\\widehat{${s}})`;
/** an angle in LaTeX: 40^\circ */
const dg = (x: number) => `${tex(x)}^\\circ`;
/** an angle written with x in LaTeX: (3x - 20)^\circ */
const dx = (p: number, q: number) => `(${poly([p, q])})^\\circ`;
/** the same as a plain label of a drawing: (3x − 20)° */
const lx = (p: number, q: number) => {
  const body = `${p === 1 ? '' : p}x${q ? (q < 0 ? ' − ' : ' + ') + Math.abs(q) : ''}`;
  return q ? `(${body})°` : `${body}°`;
};
/** a question whose answer is an angle in degrees */
const degQ = (o: Parameters<typeof numQ>[0]): Question => numQ({ ...o, fmt: (x) => `$${tex(x)}^\\circ$` });
/** p·x + q with the value of x written in: 3 \cdot 20 - 5 */
const ev = (p: number, x: number, q: number) => `${p === 1 ? '' : `${p} \\cdot `}${x}${q ? ` ${q < 0 ? '-' : '+'} ${Math.abs(q)}` : ''}`;
const isInt = (x: number) => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;

/** two lines that cross at O: the angle AOC is `a` degrees; labels for AOC, COB, BOD, DOA */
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

/** rays from O: each item is [point name, direction in degrees]; angles between neighbours get labels */
function fan(rays: [string, number][], labels: (string | undefined)[], extra: Partial<Geo> = {}): Geo {
  const pts: Record<string, P> = { O: [0, 0] };
  for (const [n, d] of rays) pts[n] = pol(4, d);
  const angles = rays.slice(0, -1).map(([n], i) => ({ a: `${n}O${rays[i + 1][0]}`, label: labels[i] }));
  return { t: 'geo', pts, segs: rays.map(([n]) => `O${n}`), angles: angles.filter((a) => a.label), ...extra };
}

// ---------------------------------------------------------------- Nokta, doğru, düzlem, açı
const temel: Lesson = {
  id: 'geo-temel',
  goal: 'Nokta, doğru, ışın, doğru parçası ve açıyı tanımlayabilir; tümler, bütünler, ters açılar ve açıortay ile açı hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Haritada her şehir bir noktadır. İki şehri bağlayan düz yol bir çizgidir. İki yol bir kavşakta buluşunca aralarında bir açıklık oluşur.\n\nGeometri bu üç fikirle başlar. Sınavdaki her soru, bu fikirlerin kesin tanımlarına dayanır.',
      viz: { t: 'geo', pts: { A: [0, 0], B: pol(4, 10), C: pol(3.5, 70) }, segs: ['AB', 'AC'], angles: ['BAC'] },
    },
    {
      k: 'explain',
      text: '**Nokta** bir yer belirtir; boyutu yoktur. **Doğru** iki yönde sonsuza uzanır; iki noktadan tek doğru geçer.\n\n**Işın** bir noktadan başlar, tek yönde gider: $[AB$. **Doğru parçası** iki uç arasında kalır: $[AB]$, uzunluğu $|AB|$. **Düzlem** her yöne sonsuz uzanan düz yüzeydir.',
      viz: {
        t: 'geo',
        pts: { K: [0, 3], L: [4, 3], C: [0, 1.5], D: [4, 1.5], A: [0, 0], B: [4, 0] },
        lines: ['KL', { l: 'CD', ray: true }],
        segs: ['AB'],
        texts: [
          { at: [6.6, 3], s: 'doğru' },
          { at: [6.6, 1.5], s: 'ışın' },
          { at: [6.6, 0], s: 'parça' },
        ],
      },
      rule: 'Doğrunun ucu yoktur, ışının bir ucu, doğru parçasının iki ucu vardır. Yalnız doğru parçasının uzunluğu ölçülür.',
    },
    {
      k: 'quiz',
      text: 'Aşağıdakilerden hangisinin uzunluğu bir sayı ile ölçülebilir?',
      options: ['$AB$ doğrusu', '$[AB$ ışını', '$[AB]$ doğru parçası', '$A$ noktası'],
      answer: 2,
      why: 'Doğru parçasının iki ucu vardır; aradaki uzaklık bir sayıdır: $|AB|$. Doğru iki yönde, ışın bir yönde sonsuza gider. Noktanın boyutu yoktur.',
    },
    {
      k: 'explain',
      text: 'Başlangıç noktası ortak iki ışın bir **açı** oluşturur. Ortak noktaya **köşe** denir.\n\n$B$ köşeli açının ölçüsü $m(\\widehat{ABC})$ diye yazılır, "$ABC$ açısının ölçüsü" diye okunur. Sürgüyü kaydır.',
      viz: {
        t: 'dyn',
        param: { label: 'Açının ölçüsü', min: 10, max: 180, step: 5, value: 50, unit: '°' },
        view: (v) => ({ t: 'geo', pts: { B: [0, 0], A: pol(4, 0), C: pol(4, v) }, segs: ['BA', 'BC'], angles: [{ a: 'ABC', label: `${v}°` }] }),
        caption: (v) => `$${v}^\\circ$: ${v < 90 ? '**dar açı** ($0^\\circ$ ile $90^\\circ$ arası)' : v === 90 ? '**dik açı**' : v < 180 ? '**geniş açı** ($90^\\circ$ ile $180^\\circ$ arası)' : '**doğru açı**: kenarlar bir doğru oluşturur'}`,
      },
      rule: 'Dar açı 0° ile 90° arası, dik açı 90°, geniş açı 90° ile 180° arası, doğru açı 180° olur.',
    },
    {
      k: 'explain',
      text: 'Köşesi ve bir kenarı ortak, iç bölgeleri çakışmayan iki açı **komşu açılardır**.\n\nToplamı $90^\\circ$ olan iki açı **tümler**, toplamı $180^\\circ$ olan iki açı **bütünler** açılardır. $x$ açısının tümleri $90^\\circ - x$, bütünleri $180^\\circ - x$ olur.',
      viz: { t: 'geo', pts: { B: [0, 0], A: pol(4, 0), D: pol(4, 35), C: pol(4, 90), E: pol(4, 180) }, segs: ['BA', 'BD', 'BC', { s: 'BE', dash: true }], angles: [{ a: 'ABD', label: '35°' }, { a: 'DBC', label: '55°' }, { a: 'CBE', label: '90°' }], hide: ['E'] },
      rule: 'x açısının tümleri 90° − x, bütünleri 180° − x olur.',
    },
    {
      k: 'example',
      text: 'Bir açının tümleri ile bütünlerinin toplamı $200^\\circ$ olduğuna göre bu açı kaç derecedir?',
      lines: ['Açıya $x$ de. Tümleri $90 - x$, bütünleri $180 - x$ olur.', 'Toplamı yaz: $(90 - x) + (180 - x) = 200$', 'Sadeleştir: $270 - 2x = 200$', '$2x = 70$, yani $x = 35^\\circ$', 'Denetle: tümleri $55^\\circ$, bütünleri $145^\\circ$; toplam $200^\\circ$.'],
    },
    {
      k: 'explain',
      text: 'İki doğru kesişince karşılıklı duran açılara **ters açılar** denir.\n\nNeden eşittir? $a + b = 180^\\circ$, çünkü ikisi bir doğru üzerinde. Aynı nedenle $b + c = 180^\\circ$. İki eşitlikte de $b$ var; öyleyse $a = c$.',
      viz: cross(50, ['a', 'b', 'c']),
      rule: 'Ters açıların ölçüleri eşittir.',
    },
    {
      k: 'explain',
      text: 'Bir açıyı iki eş açıya bölen ışına **açıortay** denir.\n\n$[BD$ ışını $\\widehat{ABC}$ açısının açıortayı ise $m(\\widehat{ABD}) = m(\\widehat{DBC})$ olur. Her parça, bütün açının yarısıdır.',
      viz: { t: 'geo', pts: { B: [0, 0], A: pol(4, 0), D: pol(4, 35), C: pol(4, 70) }, segs: ['BA', 'BC', { s: 'BD', dash: true }], angles: [{ a: 'ABD', label: 'α' }, { a: 'DBC', label: 'α' }] },
      rule: 'Açıortay, açıyı iki eş parçaya böler: her parça açının yarısıdır.',
    },
    {
      k: 'input',
      text: 'İki doğru kesişiyor. Ters iki açının ölçüleri $(3x - 20)^\\circ$ ve $(x + 40)^\\circ$ olarak veriliyor. Soru işaretli açı kaç derecedir?',
      viz: cross(70, ['(3x − 20)°', '?', '(x + 40)°']),
      answer: 110,
      unit: '°',
      hints: ['Ters açılar eşittir: $3x - 20 = x + 40$.', '$x = 30$ bulunur; açı $70^\\circ$. Soru işaretli açı onunla bir doğru üzerinde.'],
      solution: '$3x - 20 = x + 40$ ise $x = 30$. Ters açılar $70^\\circ$. Soru işaretli açı ile toplamı $180^\\circ$: $180 - 70 = 110^\\circ$.',
    },
    {
      k: 'quiz',
      text: 'Bir açının bütünleri, tümlerinin 3 katıdır. Bu açı kaç derecedir?',
      options: ['$67,5^\\circ$', '$135^\\circ$', '$45^\\circ$', '$30^\\circ$'],
      answer: 2,
      why: '$180 - x = 3(90 - x)$ yaz: $180 - x = 270 - 3x$, $2x = 90$, $x = 45^\\circ$. $67,5$: açının kendisini tümlerin 3 katı sanmak. $135$: bütünleri yanıt sanmak.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, Elementler adlı eserine tanımlarla başladı: "Nokta, parçası olmayandır." Sonra birkaç açık kabulden her sonucu ispatla çıkardı.\n\nTürkçede "açı" sözü ise 1937\'de Atatürk\'ün yazdığı "Geometri" kitabıyla "zaviye" sözünün yerine yerleşti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Makasın iki kolu kesişen iki doğrudur. Uçlar ne kadar açılırsa saptaki ters açı da o kadar açılır.\n- Bilardo topu banta çarpınca geliş ve gidiş açıları eşittir; banta dik doğru bu açının açıortayıdır. Ayna da ışığı böyle yansıtır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Tümler: toplam $90^\\circ$. Bütünler: toplam $180^\\circ$.\n- Ters açılar eşittir.\n- Açıortay açıyı iki eş parçaya böler.\n\nKarıştırma: **tümler** $90^\\circ$\'ye, **bütünler** $180^\\circ$\'ye tamamlar. Denklemi yazarken hangisinin sorulduğunu bir kez daha oku.',
    },
  ],
  gens: [
    // complementary and supplementary angles
    (r, lv) => {
      if (lv === 1) {
        const x = r.pick([15, 20, 25, 28, 32, 35, 40, 50, 55, 62, 65, 70, 75]);
        const tum = r.bool();
        const ans = tum ? 90 - x : 180 - x;
        return degQ({
          text: `Ölçüsü $${dg(x)}$ olan açının ${tum ? 'tümleri' : 'bütünleri'} kaç derecedir?`,
          viz: tum
            ? { t: 'geo', pts: { B: [0, 0], A: pol(4, 0), D: pol(4, x), C: pol(4, 90) }, segs: ['BA', 'BD', 'BC'], angles: [{ a: 'ABD', label: `${x}°` }, { a: 'DBC', label: '?' }], rights: [] }
            : { t: 'geo', pts: { B: [0, 0], A: pol(4, 0), D: pol(4, x), C: pol(4, 180) }, segs: ['BA', 'BD', 'BC'], angles: [{ a: 'ABD', label: `${x}°` }, { a: 'DBC', label: '?' }] },
          ans,
          wrong: [tum ? 180 - x : 90 - x, 360 - x, x, ans + 10],
          sol: [tum ? 'Tümler açıların toplamı $90^\\circ$.' : 'Bütünler açıların toplamı $180^\\circ$.', `$${tum ? 90 : 180} - ${x} = ${ans}^\\circ$`],
        });
      }
      if (lv === 2) {
        const k = r.pick([3, 4, 7, 10]);
        const x = (90 * k - 180) / (k - 1);
        return degQ({
          text: `Bir açının bütünlerinin ölçüsü, tümlerinin ölçüsünün $${k}$ katıdır. Bu açı kaç derecedir?`,
          ans: x,
          wrong: [90 - x, 180 - x, (90 * k) / (k + 1), (180 * k) / (k + 1)].filter(isInt),
          sol: ['Açıya $x$ de. Tümleri $90 - x$, bütünleri $180 - x$.', `$180 - x = ${k}(90 - x)$`, `$180 - x = ${90 * k} - ${k}x$`, `$${k - 1}x = ${90 * k - 180}$, yani $x = ${x}^\\circ$`],
        });
      }
      const a = r.int(2, 4);
      const b = r.pick([2, 3].filter((y) => y !== a));
      const x = r.pick([10, 15, 20, 25, 30, 35, 40, 50, 55, 60, 65, 70]);
      const S = 90 * a + 180 * b - (a + b) * x;
      const swapped = (180 * a + 90 * b - S) / (a + b);
      return degQ({
        text: `Bir açının tümlerinin $${a}$ katı ile bütünlerinin $${b}$ katının toplamı $${dg(S)}$ olduğuna göre bu açı kaç derecedir?`,
        ans: x,
        wrong: [isInt(swapped) && swapped > 0 && swapped < 180 ? swapped : x + 15, 90 - x, 180 - x, x + 5],
        sol: ['Açıya $x$ de. Tümleri $90 - x$, bütünleri $180 - x$.', `$${a}(90 - x) + ${b}(180 - x) = ${S}$`, `$${90 * a + 180 * b} - ${a + b}x = ${S}$`, `$${a + b}x = ${90 * a + 180 * b - S}$, yani $x = ${x}^\\circ$`],
      });
    },
    // vertical angles and angles on a line
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([35, 40, 48, 55, 62, 70, 75, 110, 115, 124, 130, 140]);
        const ters = r.bool();
        const ans = ters ? a : 180 - a;
        return degQ({
          text: `İki doğru kesişiyor. Şekilde bir açı $${dg(a)}$ olarak verilmiştir. Soru işaretli açı kaç derecedir?`,
          viz: cross(a, ters ? [`${a}°`, undefined, '?'] : [`${a}°`, '?']),
          ans,
          wrong: [ters ? 180 - a : a, Math.abs(90 - a), 360 - a, ans + 10],
          sol: ters ? ['Soru işaretli açı, verilen açının ters açısıdır.', `Ters açılar eşittir: $${dg(a)}$`] : ['İki açı bir doğru üzerinde komşudur; toplamları $180^\\circ$.', `$180 - ${a} = ${180 - a}^\\circ$`],
        });
      }
      const p = r.int(2, 5);
      const s = r.int(1, p - 1);
      const x = r.int(8, 30);
      if (lv === 2) {
        const v = r.int(30, 150);
        const q = v - p * x;
        const t = v - s * x;
        const sup = (180 - q - t) / (p + s);
        return numQ({
          text: `İki doğru kesişiyor. Ters iki açının ölçüleri $${dx(p, q)}$ ve $${dx(s, t)}$ olarak veriliyor. Buna göre $x$ kaçtır?`,
          viz: cross(Math.min(150, Math.max(30, v)), [lx(p, q), undefined, lx(s, t)]),
          ans: x,
          wrong: [isInt(sup) && sup > 0 ? sup : x + 4, v, 180 - v, x * 2],
          sol: ['Ters açılar eşittir.', `$${poly([p, q])} = ${poly([s, t])}$`, p - s === 1 ? `$x = ${t - q}$` : `$${p - s}x = ${t - q}$, yani $x = ${x}$`],
        });
      }
      const v = r.int(35, 145);
      const q = v - p * x;
      const t = 180 - v - s * x;
      const eqx = (t - q) / (p - s);
      return degQ({
        text: `İki doğru kesişiyor. Komşu iki açının ölçüleri $${dx(p, q)}$ ve $${dx(s, t)}$ olarak veriliyor. Soru işaretli açı kaç derecedir?`,
        viz: cross(v, [lx(p, q), lx(s, t), '?']),
        ans: v,
        wrong: [180 - v, x, isInt(eqx) && eqx > 0 ? eqx : v + 10, 90],
        sol: ['Komşu iki açı bir doğru üzerinde: toplamları $180^\\circ$.', `$${poly([p, q])} + ${poly([s, t])} = 180$`, `$${poly([p + s, q + t])} = 180$, yani $x = ${x}$`, `İlk açı: $${p} \\cdot ${x} ${q >= 0 ? '+' : '-'} ${Math.abs(q)} = ${v}^\\circ$`, `Soru işaretli açı ona terstir: $${dg(v)}$`],
      });
    },
    // angle bisectors
    (r, lv) => {
      if (lv === 1) {
        const a = 2 * r.int(25, 80);
        return degQ({
          text: `$[OB$ ışını, $\\widehat{AOC}$ açısının açıortayıdır. $${m('AOC')} = ${dg(a)}$ ise $${m('AOB')}$ kaç derecedir?`,
          viz: { t: 'geo', pts: { O: [0, 0], A: pol(4, 0), B: pol(4, a / 2), C: pol(4, a) }, segs: ['OA', { s: 'OB', dash: true }, 'OC'], angles: [{ a: 'AOB', label: '?' }, { a: 'BOC', label: '' }] },
          ans: a / 2,
          wrong: [a, 2 * a, 90 - a / 2, 180 - a],
          sol: ['Açıortay açıyı iki eş parçaya böler.', `$${m('AOB')} = ${a} : 2 = ${a / 2}^\\circ$`],
        });
      }
      if (lv === 2) {
        const a = 2 * r.int(15, 50);
        const b = 2 * r.int(15, 40);
        const ans = (a + b) / 2;
        return degQ({
          text: `$${m('AOB')} = ${dg(a)}$ ve $${m('BOC')} = ${dg(b)}$ olan komşu açılarda $[OD$ ışını $\\widehat{AOB}$ açısının, $[OE$ ışını $\\widehat{BOC}$ açısının açıortayıdır. $${m('DOE')}$ kaç derecedir?`,
          viz: { t: 'geo', pts: { O: [0, 0], A: pol(4, 0), D: pol(3, a / 2), B: pol(4, a), E: pol(3, a + b / 2), C: pol(4, a + b) }, segs: ['OA', 'OB', 'OC', { s: 'OD', dash: true }, { s: 'OE', dash: true }], angles: [{ a: 'DOE', label: '?' }] },
          ans,
          wrong: [a + b, Math.abs(a - b) / 2, ans / 2, 90],
          sol: [`$${m('DOB')} = ${a} : 2 = ${a / 2}^\\circ$`, `$${m('BOE')} = ${b} : 2 = ${b / 2}^\\circ$`, `$${m('DOE')} = ${a / 2} + ${b / 2} = ${ans}^\\circ$`],
        });
      }
      const b = r.int(15, 50);
      const a = b + 2 * r.int(5, 25);
      const ans = (a - b) / 2;
      const c = (a + b) / 2;
      return degQ({
        text: `$[OB$ ışını $\\widehat{AOC}$ açısının içindedir. $[OK$ ışını $\\widehat{AOC}$ açısının açıortayıdır. $${m('AOB')} = ${dg(a)}$ ve $${m('BOC')} = ${dg(b)}$ ise $${m('KOB')}$ kaç derecedir?`,
        viz: { t: 'geo', pts: { O: [0, 0], A: pol(4, 0), K: pol(4, c), B: pol(4, a), C: pol(4, a + b) }, segs: ['OA', 'OB', 'OC', { s: 'OK', dash: true }], angles: [{ a: 'KOB', label: '?' }] },
        ans,
        wrong: [c, a - b, b / 2, a / 2],
        sol: [`$${m('AOC')} = ${a} + ${b} = ${a + b}^\\circ$`, `Açıortay yarıya böler: $${m('KOC')} = ${c}^\\circ$`, `$${m('KOB')} = ${m('KOC')} - ${m('BOC')} = ${c} - ${b} = ${ans}^\\circ$`, `Kısa yol: $(${a} - ${b}) : 2 = ${ans}^\\circ$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Doğruda açılar
/** A, O, B on a line (A left, B right); rays from O at the given directions; labels of the angles from B to A */
function onLine(dirs: [string, number][], labels: (string | undefined)[], extra: Partial<Geo> = {}): Geo {
  return fan([['B', 0], ...dirs, ['A', 180]], labels, extra);
}
/** rays around O; the angles between neighbours (and from the last back to the first) get labels */
function around(dirs: [string, number][], labels: (string | undefined)[]): Geo {
  const g = fan(dirs, labels);
  const last = dirs[dirs.length - 1][0];
  const first = dirs[0][0];
  const lab = labels[dirs.length - 1];
  if (lab) (g.angles as { a: string; label?: string }[]).push({ a: `${last}O${first}`, label: lab });
  return g;
}

const dogruda: Lesson = {
  id: 'geo-dogruda-aci',
  goal: 'Bir doğru üzerindeki ve bir nokta etrafındaki açıların toplamını kullanarak denklem kurup açı bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir cetveli masaya koy. Bir kalemi cetvelin ortasına dayayıp çevir. Kalemin iki yanındaki açılar değişir: biri büyürken öbürü küçülür.\n\nAma bir şey hiç değişmez. Ne olduğunu bulursan, bilinmeyen açıyı denklemle hesaplayabilirsin.',
      viz: onLine([['C', 65]], ['?', '?']),
    },
    {
      k: 'explain',
      text: '$A$, $O$, $B$ aynı doğru üzerinde olsun. $\\widehat{AOB}$ bir **doğru açıdır**: yarım dönüş, $180^\\circ$.\n\n$[OC$ ışını bu açıyı ikiye böler. Parçalar birlikte yine doğru açıyı doldurur. Sürgüyü kaydır; toplam hep $180^\\circ$.',
      viz: {
        t: 'dyn',
        param: { label: 'Işının yönü', min: 10, max: 170, step: 5, value: 60, unit: '°' },
        view: (v) => onLine([['C', v]], [`${v}°`, `${180 - v}°`]),
        caption: (v) => `$${v}^\\circ + ${180 - v}^\\circ = 180^\\circ$`,
      },
      rule: 'Bir doğru üzerinde, doğrunun aynı yanında yan yana duran açıların toplamı 180° olur.',
    },
    {
      k: 'explain',
      text: 'Işın sayısı artınca da kural değişmez. Doğrunun bir yanındaki bütün komşu açılar yan yana dizilir ve doğru açıyı doldurur.\n\nŞekilde: $40^\\circ + x + 65^\\circ = 180^\\circ$. Bilinmeyeni bulmak için bu denklemi kurarsın.',
      viz: onLine([['C', 40], ['D', 115]], ['40°', 'x', '65°']),
    },
    {
      k: 'quiz',
      text: '$A$, $O$, $B$ doğrusal. Şekildeki $x$ kaç derecedir?',
      viz: onLine([['C', 40], ['D', 115]], ['40°', 'x', '65°']),
      options: ['$65^\\circ$', '$75^\\circ$', '$105^\\circ$', '$255^\\circ$'],
      answer: 1,
      why: '$40 + x + 65 = 180$, yani $x = 75^\\circ$. $105$: yalnız iki açının toplamı. $255$: toplamı $360^\\circ$ sanmak.',
    },
    {
      k: 'explain',
      text: 'Bir noktanın çevresinde tam bir tur dönersen $360^\\circ$ dönmüş olursun. Bu bir **tam açıdır**.\n\nBir noktadan çıkan ışınların arasındaki açılar bu turu parçalara böler. Hepsinin toplamı $360^\\circ$ olur.',
      viz: around([['A', 0], ['B', 80], ['C', 190], ['D', 260]], ['80°', '110°', '70°', '100°']),
      rule: 'Bir nokta etrafındaki açıların toplamı 360° olur.',
    },
    {
      k: 'example',
      text: 'Bir noktadan çıkan dört ışın arasındaki açılar $2x$, $3x$, $x + 20^\\circ$ ve $4x - 30^\\circ$ olarak veriliyor. En büyük açı kaç derecedir?',
      viz: around([['A', 0], ['B', 74], ['C', 185], ['D', 242]], ['2x', '3x', '(x + 20)°', '(4x − 30)°']),
      lines: ['Nokta etrafındaki açılar toplamı $360^\\circ$.', '$2x + 3x + (x + 20) + (4x - 30) = 360$', 'Topla: $10x - 10 = 360$', '$10x = 370$, yani $x = 37$', 'Açılar: $74^\\circ$, $111^\\circ$, $57^\\circ$, $118^\\circ$. Toplamları $360^\\circ$.', 'En büyük açı $4x - 30 = 118^\\circ$'],
    },
    {
      k: 'explain',
      text: 'Bir doğru üzerindeki komşu iki açının açıortaylarını çiz. Aralarındaki açı hep $90^\\circ$ olur.\n\nNeden? Açılar $2a$ ve $2b$ olsun: $2a + 2b = 180^\\circ$. Açıortaylar arası açı $a + b$, yani $90^\\circ$.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], B: pol(4, 0), E: pol(3.2, 35), C: pol(4, 70), F: pol(3.2, 125), A: pol(4, 180) },
        segs: ['OA', 'OB', 'OC', { s: 'OE', dash: true }, { s: 'OF', dash: true }],
        angles: [{ a: 'BOE', label: 'a' }, { a: 'EOC', label: 'a' }, { a: 'COF', label: 'b' }, { a: 'FOA', label: 'b' }],
      },
      rule: 'Bir doğru üzerindeki komşu iki açının açıortayları arasındaki açı 90° olur.',
    },
    {
      k: 'input',
      text: '$A$, $O$, $B$ doğrusal. Doğrunun bir yanındaki üç komşu açı $x + 15^\\circ$, $2x$ ve $3x - 15^\\circ$ olarak veriliyor. En büyük açı kaç derecedir?',
      viz: onLine([['C', 75], ['D', 135]], ['(3x − 15)°', '2x', '(x + 15)°']),
      answer: 75,
      unit: '°',
      hints: ['Üç açının toplamı $180^\\circ$.', '$(x + 15) + 2x + (3x - 15) = 180$ ise $6x = 180$.'],
      solution: '$6x = 180$, $x = 30$. Açılar: $45^\\circ$, $60^\\circ$, $75^\\circ$. En büyüğü $3x - 15 = 75^\\circ$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$180^\\circ$ kuralı yalnız üç nokta **aynı doğru üzerindeyse** geçerlidir. Soruda "doğrusal" sözünü ya da düz bir çizgiyi ara.\n\nŞekle bakarak karar verme. Sınav şekilleri ölçekli olmayabilir; neredeyse düz görünen bir kırık çizgi doğru değildir.',
      viz: { t: 'geo', pts: { O: [0, 0], B: pol(4, 0), A: pol(4, 172), C: pol(4, 80) }, segs: ['OA', 'OB', 'OC'], angles: [{ a: 'BOC', label: '80°' }, { a: 'COA', label: '92°' }], note: 'A, O, B doğrusal değil: 80° + 92° = 172°' },
    },
    {
      k: 'quiz',
      text: 'Bir doğru üzerindeki komşu üç açının ölçüleri $2$, $3$ ve $4$ sayılarıyla orantılıdır. En büyük açı kaç derecedir?',
      options: ['$60^\\circ$', '$100^\\circ$', '$40^\\circ$', '$80^\\circ$', '$160^\\circ$'],
      answer: 3,
      why: 'Açılar $2k$, $3k$, $4k$ olsun. $9k = 180$, $k = 20$. En büyük açı $4k = 80^\\circ$. $160$: toplamı $360^\\circ$ almak. $40$: en küçük açı.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 3000 dolayı',
      who: 'Sümerler ve Babilliler',
      text: 'Tam dönüşün $360$ dereceye bölünmesi Mezopotamya\'dan kalır. Sümerler ve Babilliler $60$\'ar $60$\'ar sayıyordu.\n\n$360$ sayısı $2, 3, 4, 5, 6, 8, 9, 10, 12$ ile kalansız bölünür. Bir dönüşü eşit parçalara paylaştırmak bu yüzden kolaydır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Pusulada yön, kuzeyden saat yönünde açıyla verilir: doğu $90^\\circ$, güney $180^\\circ$, batı $270^\\circ$.\n- Saatte yelkovan $60$ dakikada $360^\\circ$ döner; dakikada $6^\\circ$.\n- Pasta dilimleri merkezde $360^\\circ$\'yi paylaşır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Doğru üzerinde, bir yandaki komşu açılar: toplam $180^\\circ$.\n- Nokta etrafındaki açılar: toplam $360^\\circ$.\n- Komşu bütünler açıların açıortayları dik kesişir.\n\nKarıştırma: **doğru** üzerinde $180^\\circ$, **nokta** çevresinde $360^\\circ$. Önce noktaların doğrusal olup olmadığına bak.',
    },
  ],
  gens: [
    // angles on a line
    (r, lv) => {
      if (lv === 1) {
        const v1 = r.int(25, 70);
        const v2 = r.int(30, 80);
        const v3 = 180 - v1 - v2;
        return degQ({
          text: `$A$, $O$, $B$ doğrusal. Şekildeki $x$ kaç derecedir?`,
          viz: onLine([['C', v1], ['D', v1 + v2]], [`${v1}°`, `${v2}°`, 'x']),
          ans: v3,
          wrong: [360 - v1 - v2, v1 + v2, 90 - Math.min(v1, v2), v3 + 10],
          sol: ['Doğru üzerindeki komşu açıların toplamı $180^\\circ$.', `$${v1} + ${v2} + x = 180$`, `$x = ${v3}^\\circ$`],
        });
      }
      const x = r.int(10, 25);
      const as = [r.int(1, 3), r.int(1, 3), r.int(1, 3)];
      let v1 = r.int(30, 70);
      let v2 = r.int(30, 70);
      if (180 - v1 - v2 < 25) v2 = 180 - v1 - 40;
      const v = [v1, v2, 180 - v1 - v2];
      const bs = v.map((vi, i) => vi - as[i] * x);
      const A = as[0] + as[1] + as[2];
      const B = bs[0] + bs[1] + bs[2];
      const labs = as.map((a, i) => lx(a, bs[i]));
      const texs = as.map((a, i) => `${poly([a, bs[i]])}`);
      const viz = onLine([['C', v[0]], ['D', v[0] + v[1]]], labs);
      const lines = ['Doğru üzerindeki komşu açıların toplamı $180^\\circ$.', `$(${texs[0]}) + (${texs[1]}) + (${texs[2]}) = 180$`, `$${poly([A, B])} = 180$, yani $x = ${x}$`];
      if (lv === 2) {
        const w360 = (360 - B) / A;
        return numQ({
          text: `$A$, $O$, $B$ doğrusal. Şekilde verilenlere göre $x$ kaçtır?`,
          viz,
          ans: x,
          wrong: [isInt(w360) ? w360 : x + 3, isInt((90 - B) / A) && (90 - B) / A > 0 ? (90 - B) / A : x - 2, Math.max(...v), x + 4],
          sol: lines,
        });
      }
      const big = Math.max(...v);
      const sorted = [...v].sort((a, b) => b - a);
      return degQ({
        text: `$A$, $O$, $B$ doğrusal. Şekilde verilenlere göre en büyük açı kaç derecedir?`,
        viz,
        ans: big,
        wrong: [x, sorted[1], 180 - big, sorted[2]],
        sol: [...lines, `Açılar: $${v[0]}^\\circ$, $${v[1]}^\\circ$, $${v[2]}^\\circ$. En büyüğü $${big}^\\circ$.`],
      });
    },
    // angles around a point
    (r, lv) => {
      if (lv === 3) {
        const R = r.pick([
          [1, 2, 3, 4],
          [2, 3, 4, 6],
          [1, 2, 4, 5],
          [3, 4, 5, 6],
          [2, 3, 5, 8],
          [1, 3, 4, 7],
        ]);
        const S = R[0] + R[1] + R[2] + R[3];
        const k = 360 / S;
        const v = R.map((x) => x * k);
        const order = r.shuffle([0, 1, 2, 3]);
        const vs = order.map((i) => v[i]);
        const dirs: [string, number][] = [['A', 0], ['B', vs[0]], ['C', vs[0] + vs[1]], ['D', vs[0] + vs[1] + vs[2]]];
        const ans = v[3] - v[0];
        return degQ({
          text: `Bir noktadan çıkan dört ışın arasındaki açılar $${R.join('$, $')}$ sayılarıyla orantılıdır. En büyük açı ile en küçük açının farkı kaç derecedir?`,
          viz: around(dirs, order.map((i) => (R[i] === 1 ? 'k' : `${R[i]}k`))),
          ans,
          wrong: [v[3], v[0], ((R[3] - R[0]) * 180) / S, k],
          sol: [`Açılar $${R.map((x) => (x === 1 ? 'k' : `${x}k`)).join(', ')}$ olsun.`, `Toplam $360^\\circ$: $${S}k = 360$, yani $k = ${k}$`, `En büyük açı $${v[3]}^\\circ$, en küçük açı $${v[0]}^\\circ$`, `Fark: $${v[3]} - ${v[0]} = ${ans}^\\circ$`],
        });
      }
      const v = [r.int(62, 100), r.int(62, 100), r.int(62, 100)];
      v.push(360 - v[0] - v[1] - v[2]);
      const dirs: [string, number][] = [['A', 0], ['B', v[0]], ['C', v[0] + v[1]], ['D', v[0] + v[1] + v[2]]];
      if (lv === 1)
        return degQ({
          text: 'Bir noktadan çıkan dört ışın arasındaki açılardan üçü şekilde verilmiştir. $x$ kaç derecedir?',
          viz: around(dirs, [`${v[0]}°`, `${v[1]}°`, `${v[2]}°`, 'x']),
          ans: v[3],
          wrong: [v[0] + v[1] + v[2] - 180, v[0] + v[1] + v[2], v[3] + 20, 180 - v[3]],
          sol: ['Nokta etrafındaki açıların toplamı $360^\\circ$.', `$${v[0]} + ${v[1]} + ${v[2]} + x = 360$`, `$x = 360 - ${v[0] + v[1] + v[2]} = ${v[3]}^\\circ$`],
        });
      const x = r.int(8, 20);
      const as = [r.int(2, 4), r.int(1, 3), r.int(2, 5), r.int(1, 3)];
      const bs = v.map((vi, i) => vi - as[i] * x);
      const A = as.reduce((s, a) => s + a, 0);
      const B = bs.reduce((s, b) => s + b, 0);
      const w180 = (180 - B) / A;
      return numQ({
        text: 'Bir noktadan çıkan dört ışın arasındaki açılar şekilde verilmiştir. Buna göre $x$ kaçtır?',
        viz: around(dirs, as.map((a, i) => lx(a, bs[i]))),
        ans: x,
        wrong: [isInt(w180) && w180 > 0 ? w180 : x - 3, 360 / A, Math.max(...v), x + 5],
        sol: ['Nokta etrafındaki açıların toplamı $360^\\circ$.', `$${as.map((a, i) => `(${poly([a, bs[i]])})`).join(' + ')} = 360$`, `$${poly([A, B])} = 360$`, `$${A}x = ${360 - B}$, yani $x = ${x}$`],
      });
    },
    // supplementary neighbours and bisectors on a line
    (r, lv) => {
      if (lv === 1) {
        const k = r.pick([2, 3, 4, 5, 8, 9]);
        const small = 180 / (k + 1);
        const askBig = r.bool();
        const ans = askBig ? k * small : small;
        return degQ({
          text: `$A$, $O$, $B$ doğrusal. $${m('AOC')} = ${k} \\cdot ${m('COB')}$ olarak veriliyor. $${askBig ? m('AOC') : m('COB')}$ kaç derecedir?`,
          viz: onLine([['C', small]], [askBig ? 'α' : '?', askBig ? '?' : `${k}α`]),
          ans,
          wrong: [askBig ? small : k * small, 180 / k, 90 / (k + 1), 360 / (k + 1)].filter(isInt),
          sol: [`$${m('COB')} = a$ olsun. $${m('AOC')} = ${k}a$.`, `Doğru üzerinde: $a + ${k}a = 180$, yani $${k + 1}a = 180$`, `$a = ${small}^\\circ$`, askBig ? `$${m('AOC')} = ${k} \\cdot ${small} = ${ans}^\\circ$` : `$${m('COB')} = ${small}^\\circ$`],
        });
      }
      if (lv === 2) {
        const a = 2 * r.int(20, 70);
        const askEOB = r.bool();
        const ans = askEOB ? 90 - a / 2 : 90;
        return degQ({
          text: `$A$, $O$, $B$ doğrusal. $[OD$ ışını $\\widehat{AOC}$ açısının, $[OE$ ışını $\\widehat{COB}$ açısının açıortayıdır. $${m('AOC')} = ${dg(a)}$ ise $${askEOB ? m('EOB') : m('DOE')}$ kaç derecedir?`,
          viz: { t: 'geo', pts: { O: [0, 0], B: pol(4, 0), E: pol(3.2, (180 - a) / 2), C: pol(4, 180 - a), D: pol(3.2, 180 - a / 2), A: pol(4, 180) }, segs: ['OA', 'OB', 'OC', { s: 'OD', dash: true }, { s: 'OE', dash: true }], angles: [{ a: 'COA', label: `${a}°` }, askEOB ? { a: 'BOE', label: '?' } : { a: 'EOD', label: '?' }] },
          ans,
          wrong: askEOB ? [a / 2, 180 - a, 90, a] : [a / 2, 180 - a, 90 - a / 2, a],
          sol: askEOB
            ? [`$${m('COB')} = 180 - ${a} = ${180 - a}^\\circ$`, `Açıortay yarıya böler: $${m('EOB')} = ${180 - a} : 2 = ${ans}^\\circ$`]
            : [`$${m('DOC')} = ${a} : 2 = ${a / 2}^\\circ$`, `$${m('COE')} = (180 - ${a}) : 2 = ${90 - a / 2}^\\circ$`, `$${m('DOE')} = ${a / 2} + ${90 - a / 2} = 90^\\circ$`, 'Komşu bütünler açıların açıortayları her zaman diktir.'],
        });
      }
      const c = 2 * r.int(10, 50);
      const al = 2 * r.int(10, (180 - c - 20) / 2);
      const de = 180 - c - al;
      const ans = 90 + c / 2;
      return degQ({
        text: `$A$, $O$, $B$ doğrusal; $[OC$ ve $[OD$ ışınları doğrunun aynı yanındadır. $[OE$ ışını $\\widehat{AOC}$ açısının, $[OF$ ışını $\\widehat{DOB}$ açısının açıortayıdır. $${m('COD')} = ${dg(c)}$ ise $${m('EOF')}$ kaç derecedir?`,
        viz: { t: 'geo', pts: { O: [0, 0], B: pol(4, 0), F: pol(3.2, de / 2), D: pol(4, de), C: pol(4, de + c), E: pol(3.2, 180 - al / 2), A: pol(4, 180) }, segs: ['OA', 'OB', 'OC', 'OD', { s: 'OE', dash: true }, { s: 'OF', dash: true }], angles: [{ a: 'DOC', label: `${c}°` }] },
        ans,
        wrong: [90, 90 - c / 2, 180 - c, c + 45],
        sol: [`$${m('AOC')} = 2a$, $${m('DOB')} = 2b$ olsun.`, `Doğru üzerinde: $2a + ${c} + 2b = 180$, yani $a + b = ${(180 - c) / 2}$`, `$${m('EOF')} = a + ${c} + b = ${(180 - c) / 2} + ${c} = ${ans}^\\circ$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Paralel doğrular ve kesen
/** two parallel lines d₁ (CD, y = 3) and d₂ (AB, y = 0) and a transversal EF that makes the angle `a` with them.
 *  At K (on d₂): BKF = AKE = a, AKF = BKE = 180 − a. At L (on d₁): DLF = CLK = a, CLF = DLK = 180 − a. */
const par = (a: number, labs: Record<string, string> = {}, note?: string): Geo => {
  const c = r3(1.5 / Math.tan(a * RAD));
  const u: P = [Math.cos(a * RAD), Math.sin(a * RAD)];
  return {
    t: 'geo',
    pts: { A: [-4.5, 0], B: [4.5, 0], C: [-4.5, 3], D: [4.5, 3], K: [-c, 0], L: [c, 3], E: [r3(-c - 1.4 * u[0]), r3(-1.4 * u[1])], F: [r3(c + 1.4 * u[0]), r3(3 + 1.4 * u[1])] },
    segs: ['AB', 'CD', 'EF'],
    hide: ['A', 'B', 'C', 'D', 'E', 'F', 'K', 'L'],
    angles: Object.entries(labs).map(([n, label]) => ({ a: n, label })),
    texts: [
      { at: [-4.1, 3.4], s: 'd₁' },
      { at: [-4.1, 0.4], s: 'd₂' },
    ],
    note,
  };
};
const PAR_EQ = ['BKF', 'AKE', 'DLF', 'CLK'];
const parVal = (name: string, a: number) => (PAR_EQ.includes(name) ? a : 180 - a);
/** pairs of angles of `par`: names, the name of the pair, equal (true) or supplementary (false) */
const PAIRS: [string, string, string, boolean][] = [
  ['BKF', 'DLF', 'yöndeş', true],
  ['AKF', 'CLF', 'yöndeş', true],
  ['AKE', 'CLK', 'yöndeş', true],
  ['BKE', 'DLK', 'yöndeş', true],
  ['BKF', 'CLK', 'iç ters (Z)', true],
  ['AKF', 'DLK', 'iç ters (Z)', true],
  ['AKE', 'DLF', 'dış ters', true],
  ['BKE', 'CLF', 'dış ters', true],
  ['BKF', 'DLK', 'karşı durumlu (U)', false],
  ['AKF', 'CLK', 'karşı durumlu (U)', false],
  ['AKE', 'CLF', 'dış karşı durumlu', false],
  ['BKE', 'DLF', 'dış karşı durumlu', false],
];

/** a broken line A → B → C between d₁ (through A) and d₂ (through C); α at A and γ at C are measured from the right rays.
 *  `inner`: the angles at A and C are measured from the left rays (the angles that face the bend: 180 − α, 180 − γ). */
function zig(al: number, ga: number, labs: [string?, string?, string?], inner = false, helper = false): Geo {
  const H = 4;
  const ta = Math.tan(al * RAD);
  const tg = Math.tan(ga * RAD);
  const bx = r3(H / (ta + tg));
  const by = r3((H * tg) / (ta + tg));
  const names = inner ? ['KAB', 'ABC', 'MCB'] : ['LAB', 'ABC', 'NCB'];
  const g: Geo = {
    t: 'geo',
    pts: { A: [0, H], B: [bx, by], C: [0, 0], K: [-2.5, H], L: [r3(bx + 2), H], M: [-2.5, 0], N: [r3(bx + 2), 0] },
    segs: ['KL', 'MN', 'AB', 'BC'],
    angles: names.map((a, i) => ({ a, label: labs[i] })).filter((x) => x.label),
    hide: ['K', 'L', 'M', 'N'],
    texts: [
      { at: [-2.2, H + 0.4], s: 'd₁' },
      { at: [-2.2, 0.4], s: 'd₂' },
    ],
  };
  if (helper) {
    g.pts.S = [-2.5, by];
    g.pts.T = [r3(bx + 2), by];
    g.segs!.push({ s: 'ST', dash: true, tone: 'info' });
    g.hide!.push('S', 'T');
  }
  return g;
}
/** a broken line A → P → Q → C with two bends: angles LAP = α, APQ = α + β, PQC = β + γ, MCQ = γ */
function zigW(al: number, be: number, ga: number, labs: [string?, string?, string?, string?]): Geo {
  const h = 1.5;
  const A: P = [0, 3 * h];
  const Pp: P = [r3(h / Math.tan(al * RAD)), 2 * h];
  const Q: P = [r3(Pp[0] - h / Math.tan(be * RAD)), h];
  const C: P = [r3(Q[0] + h / Math.tan(ga * RAD)), 0];
  const lo = Math.min(0, Q[0]) - 1.8;
  const hi = Math.max(Pp[0], C[0]) + 1.8;
  return {
    t: 'geo',
    pts: { A, P: Pp, Q, C, K: [r3(lo), 3 * h], L: [r3(hi), 3 * h], M: [r3(lo), 0], N: [r3(hi), 0] },
    segs: ['KL', 'MN', 'AP', 'PQ', 'QC'],
    angles: ['LAP', 'APQ', 'PQC', 'MCQ'].map((a, i) => ({ a, label: labs[i] })).filter((x) => x.label),
    hide: ['K', 'L', 'M', 'N'],
    texts: [
      { at: [r3(lo + 0.3), 3 * h + 0.4], s: 'd₁' },
      { at: [r3(lo + 0.3), 0.4], s: 'd₂' },
    ],
  };
}

const paralel: Lesson = {
  id: 'geo-paralel',
  goal: 'Paralel iki doğruyu kesen doğrunun oluşturduğu açıları tanıyabilir; Z, F, U ve kırık çizgi kurallarıyla açı bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir yol, iki demiryolu rayını eğik olarak kesiyor. Kesişme noktalarında toplam sekiz açı oluşur.\n\nSekiz açıyı tek tek ölçmek gerekir mi? Hayır. Raylar paralel olduğu için yalnız iki farklı ölçü vardır. Hangi açıların eşit olduğunu bilen, tek açıdan hepsini bulur.',
      viz: par(60, { BKF: '', AKF: '', AKE: '', BKE: '', DLF: '', CLF: '', CLK: '', DLK: '' }),
    },
    {
      k: 'explain',
      text: 'Aynı düzlemde olup hiç kesişmeyen iki doğruya **paralel** denir: $d_1 \\parallel d_2$ ("$d_1$ paralel $d_2$" diye okunur).\n\nİkisini birden kesen doğruya **kesen** denir. Kesen, iki doğrunun her biriyle dört açı yapar.',
      viz: par(60),
    },
    {
      k: 'explain',
      text: 'Kesenin iki doğruda **aynı konumda** duran açılarına **yöndeş açılar** denir (F biçimi).\n\nNeden eşit? $d_1$\'i kesen boyunca kaydırıp $d_2$\'nin üstüne koy. Paralel oldukları için tam çakışır; açılar da çakışır. Sürgüyle keseni çevir.',
      viz: {
        t: 'dyn',
        param: { label: 'Kesenin açısı', min: 30, max: 150, step: 5, value: 60, unit: '°' },
        view: (v) => par(v, { BKF: `${v}°`, DLF: `${v}°` }),
        caption: (v) => `Yöndeş açılar ikisi de $${v}^\\circ$. Kesen dönünce ikisi birlikte değişir.`,
      },
      rule: 'Paralel iki doğruyu kesen bir doğrunun oluşturduğu yöndeş açılar (F) eşittir.',
    },
    {
      k: 'quiz',
      text: '$d_1 \\parallel d_2$. Şekilde verilene göre $x$ kaç derecedir?',
      viz: par(65, { AKF: '115°', CLF: 'x' }),
      options: ['$65^\\circ$', '$115^\\circ$', '$25^\\circ$', '$130^\\circ$'],
      answer: 1,
      why: 'İki açı, kesenin iki doğruyla yaptığı açılarda aynı konumdadır: yöndeş açılar. Eşittir: $115^\\circ$. $65^\\circ$: bütünler sanmak.',
    },
    {
      k: 'explain',
      text: 'Paralellerin **arasında**, kesenin **zıt yanlarında** duran açılara **iç ters açılar** denir (Z biçimi).\n\nNeden eşit? Alttaki $a$, üstteki açının yöndeşinin ters açısıdır. Paralellerin dışında aynı biçimde duranlar **dış ters açılardır**; onlar da eşittir.',
      viz: par(55, { BKF: 'a', CLK: 'a', DLF: 'a' }),
      rule: 'Paralellerde iç ters açılar (Z) ve dış ters açılar eşittir.',
    },
    {
      k: 'explain',
      text: 'Paralellerin arasında, kesenin **aynı yanında** duran iki açıya **karşı durumlu açılar** denir (U biçimi).\n\nToplamları $180^\\circ$: alttaki açı $a$ ise üstteki, $a$ ile bir doğru üzerinde komşu olan açının iç tersidir; yani $180^\\circ - a$.',
      viz: par(60, { BKF: 'a', DLK: '180° − a' }),
      rule: 'Karşı durumlu açıların (U) toplamı 180° olur.',
    },
    {
      k: 'example',
      text: '$d_1 \\parallel d_2$. Şekildeki açılar $(3x - 20)^\\circ$ ve $(x + 40)^\\circ$ olarak veriliyor. Büyük açı kaç derecedir?',
      viz: par(100, { BKF: '(3x − 20)°', DLK: '(x + 40)°' }),
      lines: ['İki açı paralellerin arasında, kesenin aynı yanında: karşı durumlu (U).', 'Toplamları $180^\\circ$: $(3x - 20) + (x + 40) = 180$', '$4x + 20 = 180$, yani $x = 40$', 'Açılar: $3 \\cdot 40 - 20 = 100^\\circ$ ve $40 + 40 = 80^\\circ$', 'Büyük açı $100^\\circ$.'],
    },
    {
      k: 'explain',
      text: 'Paraleller arasında kırılan bir çizgide, kırılma noktasından bir **yardımcı paralel** çiz. $x$ ikiye ayrılır: üst parça $a$\'nın, alt parça $c$\'nin iç tersidir. Yani $x = a + c$.\n\nKural: **sola bakan açıların toplamı, sağa bakan açıların toplamına eşittir.**',
      viz: zig(40, 30, ['a', 'x', 'c'], false, true),
      rule: 'Paraleller arasındaki kırık çizgide sola bakan açıların toplamı, sağa bakan açıların toplamına eşittir.',
    },
    {
      k: 'input',
      text: '$d_1 \\parallel d_2$. Çizgi iki kez kırılıyor. Şekilde verilenlere göre $x$ kaç derecedir?',
      viz: zigW(30, 30, 40, ['30°', 'x', '70°', '40°']),
      answer: 60,
      unit: '°',
      hints: ['Her açının ağzı hangi yana açılıyor? $30^\\circ$ ve $70^\\circ$ sağa, $x$ ve $40^\\circ$ sola bakıyor.', 'Sola bakanlar toplamı = sağa bakanlar toplamı: $x + 40 = 30 + 70$.'],
      solution: 'Sağa bakanlar: $30 + 70 = 100$. Sola bakanlar: $x + 40$. Eşitle: $x + 40 = 100$, $x = 60^\\circ$.',
    },
    {
      k: 'quiz',
      text: '$d_1 \\parallel d_2$. Şekildeki üç açı da paraleller arasındaki bölgeye bakıyor. $x$ kaç derecedir?',
      viz: zig(50, 60, ['130°', 'x', '120°'], true),
      options: ['$250^\\circ$', '$70^\\circ$', '$110^\\circ$', '$125^\\circ$', '$55^\\circ$'],
      answer: 2,
      why: 'Bu bir U biçimi. Yardımcı paralel çiz: üst parça $180 - 130 = 50$, alt parça $180 - 120 = 60$. $x = 110^\\circ$. Kısa yol: üç açının toplamı $360^\\circ$. $250$: açıları körü körüne toplamak.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 240 dolayı',
      who: 'Eratosthenes',
      text: 'Güneş ışınları Dünya\'ya paralel gelir. Yaz ortası öğlesinde Asvan\'da gölge oluşmuyordu. Aynı anda İskenderiye\'de bir çubuğun gölgesi yaklaşık $7,2^\\circ$ açı gösterdi.\n\nİç ters açılar eşit: Dünya\'nın merkezinde de $7,2^\\circ$ var. Bu tam turun $\\frac{1}{50}$\'si; çevre, iki şehir arasının 50 katıdır.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], S: pol(4, 90), I: pol(4, 82.8), T: pol(5.2, 82.8), U: [r3(4 * Math.cos(82.8 * RAD)), 5.2], V: [0, 5.2] },
        circles: [{ c: 'O', r: 4 }],
        segs: [{ s: 'OS', dash: true }, { s: 'OT', dash: true }, { s: 'VS', tone: 'warn' }, { s: 'UI', tone: 'warn' }],
        angles: [{ a: 'IOS', label: '7,2°' }],
        hide: ['T', 'U', 'V'],
        texts: [{ at: [1.9, 3.9], s: 'S: Asvan' }, { at: [-1.6, 4.4], s: 'I: İskenderiye' }],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Periskopta iki ayna paraleldir. Işık ilk aynada ne kadar dönerse ikincide iç ters açı kadar geri döner ve ilk yönünde çıkar.\n- Marangoz gönyeyi tahta kenarı boyunca kaydırıp aynı açıyla çizer. Yöndeş açılar eşit olduğu için çizgiler paralel olur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Yöndeş (F), iç ters (Z), dış ters açılar eşittir.\n- Karşı durumlu (U) açıların toplamı $180^\\circ$.\n- Kırık çizgi: sola bakanlar toplamı = sağa bakanlar toplamı.\n\nKarıştırma: **Z** eşitlik verir, **U** toplam $180^\\circ$ verir. Önce açının paralellerin arasında mı dışında mı olduğuna bak.',
    },
  ],
  gens: [
    // the eight angles
    (r, lv) => {
      let a = r.int(35, 145);
      if (Math.abs(a - 90) < 8) a += 20;
      const [n1, n2, kind, eq] = r.pick(PAIRS);
      const v1 = parVal(n1, a);
      const v2 = parVal(n2, a);
      const why = eq ? `${kind.charAt(0).toUpperCase() + kind.slice(1)} açılar eşittir.` : `${kind.charAt(0).toUpperCase() + kind.slice(1)} açıların toplamı $180^\\circ$.`;
      if (lv === 1)
        return degQ({
          text: '$d_1 \\parallel d_2$. Şekilde verilene göre $x$ kaç derecedir?',
          viz: par(a, { [n1]: `${v1}°`, [n2]: 'x' }),
          ans: v2,
          wrong: [180 - v2, Math.abs(90 - v2), v2 / 2, 360 - v2],
          sol: [`İki açı ${kind} konumdadır.`, why, eq ? `$x = ${v1}^\\circ$` : `$x = 180 - ${v1} = ${v2}^\\circ$`],
        });
      const x = r.int(10, 30);
      const p = r.int(2, 5);
      let s2 = r.int(1, 4);
      if (s2 === p) s2 = p - 1;
      const q = v1 - p * x;
      const t = v2 - s2 * x;
      const lines = [`İki açı ${kind} konumdadır. ${why}`, eq ? `$${poly([p, q])} = ${poly([s2, t])}$` : `$(${poly([p, q])}) + (${poly([s2, t])}) = 180$`, eq ? (p > s2 ? `$${poly([p - s2, 0])} = ${t - q}$, yani $x = ${x}$` : `$${poly([s2 - p, 0])} = ${q - t}$, yani $x = ${x}$`) : `$${poly([p + s2, q + t])} = 180$, yani $x = ${x}$`];
      const other = eq ? (180 - q - t) / (p + s2) : (t - q) / (p - s2);
      if (lv === 2)
        return numQ({
          text: `$d_1 \\parallel d_2$. Şekildeki açılar $${dx(p, q)}$ ve $${dx(s2, t)}$ olarak veriliyor. Buna göre $x$ kaçtır?`,
          viz: par(a, { [n1]: lx(p, q), [n2]: lx(s2, t) }),
          ans: x,
          wrong: [isInt(other) && other > 0 ? other : x + 5, v1, x * 2, x - 2],
          sol: lines,
        });
      const n3 = r.pick(['BKF', 'AKF', 'AKE', 'BKE', 'DLF', 'CLF', 'CLK', 'DLK'].filter((n) => n !== n1 && n !== n2));
      const v3 = parVal(n3, a);
      return degQ({
        text: `$d_1 \\parallel d_2$. Şekildeki iki açı $${dx(p, q)}$ ve $${dx(s2, t)}$ olarak veriliyor. Soru işaretli açı kaç derecedir?`,
        viz: par(a, { [n1]: lx(p, q), [n2]: lx(s2, t), [n3]: '?' }),
        ans: v3,
        wrong: [180 - v3, x, Math.abs(90 - v3), v3 + 10],
        sol: [...lines, `Açılardan biri $${ev(p, x, q)} = ${v1}^\\circ$`, `Soru işaretli açı ${v3 === v1 ? 'onunla eşittir' : 'onun bütünleridir'}: $${dg(v3)}$`],
      });
    },
    // broken line between parallels
    (r, lv) => {
      if (lv === 1) {
        const al = r.int(20, 65);
        const ga = r.int(20, 65);
        return degQ({
          text: '$d_1 \\parallel d_2$. Şekilde verilenlere göre $x$ kaç derecedir?',
          viz: zig(al, ga, [`${al}°`, 'x', `${ga}°`]),
          ans: al + ga,
          wrong: [180 - al - ga, 360 - al - ga, Math.abs(al - ga), (al + ga) / 2],
          sol: ['Kırılma noktasından paralellere bir paralel çiz.', `Üst parça $${al}^\\circ$, alt parça $${ga}^\\circ$ (iç ters açılar).`, `$x = ${al} + ${ga} = ${al + ga}^\\circ$`],
        });
      }
      if (lv === 2) {
        const x = r.int(8, 20);
        const p = r.int(2, 4);
        const s2 = r.int(1, 3);
        const al = r.int(25, 60);
        const ga = r.int(25, 60);
        const q = al - p * x;
        const t = ga - s2 * x;
        return numQ({
          text: `$d_1 \\parallel d_2$. Şekildeki açılar $${dx(p, q)}$, $${dx(s2, t)}$ ve $${dg(al + ga)}$ olarak veriliyor. Buna göre $x$ kaçtır?`,
          viz: zig(al, ga, [lx(p, q), `${al + ga}°`, lx(s2, t)]),
          ans: x,
          wrong: [isInt((180 - al - ga - q - t) / (p + s2)) ? (180 - al - ga - q - t) / (p + s2) : x + 3, al, ga, x + 6],
          sol: ['Sola bakan açı, sağa bakan iki açının toplamına eşittir.', `$(${poly([p, q])}) + (${poly([s2, t])}) = ${al + ga}$`, `$${poly([p + s2, q + t])} = ${al + ga}$, yani $x = ${x}$`],
        });
      }
      const al = r.int(20, 50);
      const be = r.int(20, 50);
      const ga = r.int(20, 50);
      const vals = [al, al + be, be + ga, ga];
      const ask = r.int(0, 3);
      const labs = vals.map((v, i) => (i === ask ? 'x' : `${v}°`)) as [string, string, string, string];
      const right = [vals[0], vals[2]];
      const left = [vals[1], vals[3]];
      return degQ({
        text: '$d_1 \\parallel d_2$. Çizgi iki kez kırılıyor. Şekilde verilenlere göre $x$ kaç derecedir?',
        viz: zigW(al, be, ga, labs),
        ans: vals[ask],
        wrong: [360 - vals.reduce((s, v, i) => (i === ask ? s : s + v), 0), vals.reduce((s, v, i) => (i === ask ? s : s + v), 0) - 180, Math.abs(vals[(ask + 1) % 4] - vals[(ask + 3) % 4]), vals[ask] + 10],
        sol: ['Her açının ağzının hangi yana açıldığına bak.', `Sağa bakanlar: $${labs[0]}$ ve $${labs[2]}$. Sola bakanlar: $${labs[1]}$ ve $${labs[3]}$.`.replace(/°/g, '^\\circ'), `Kural: $${right[0] === vals[ask] && ask === 0 ? 'x' : right[0]} + ${ask === 2 ? 'x' : right[1]} = ${ask === 1 ? 'x' : left[0]} + ${ask === 3 ? 'x' : left[1]}$`, `$x = ${dg(vals[ask])}$`],
      });
    },
    // U shape: the angles that face the bend add up to 360°
    (r, lv) => {
      const al = r.int(25, 65);
      const ga = r.int(25, 65);
      const A = 180 - al;
      const C = 180 - ga;
      const B = al + ga;
      if (lv === 1) {
        const ask = r.int(0, 2);
        const vals = [A, B, C];
        const labs = vals.map((v, i) => (i === ask ? 'x' : `${v}°`)) as [string, string, string];
        const rest = vals.filter((_, i) => i !== ask);
        return degQ({
          text: '$d_1 \\parallel d_2$. Şekildeki üç açı da paraleller arasındaki bölgeye bakıyor. $x$ kaç derecedir?',
          viz: zig(al, ga, labs, true),
          ans: vals[ask],
          wrong: [rest[0] + rest[1], Math.abs(180 - rest[0] - rest[1]), 180 - vals[ask], vals[ask] + 10],
          sol: ['Kırılma noktasından bir yardımcı paralel çiz.', 'U biçimlerinden iki karşı durumlu çift çıkar: üç açının toplamı $360^\\circ$.', `$x = 360 - ${rest[0]} - ${rest[1]} = ${vals[ask]}^\\circ$`],
        });
      }
      if (lv === 2) {
        const x = r.int(8, 20);
        const p = r.int(2, 5);
        const s2 = r.int(1, 4);
        const q = A - p * x;
        const t = C - s2 * x;
        return numQ({
          text: `$d_1 \\parallel d_2$. Şekildeki açılar $${dx(p, q)}$, $${dg(B)}$ ve $${dx(s2, t)}$ olarak veriliyor. Buna göre $x$ kaçtır?`,
          viz: zig(al, ga, [lx(p, q), `${B}°`, lx(s2, t)], true),
          ans: x,
          wrong: [isInt((B - q - t) / (p + s2)) && (B - q - t) / (p + s2) > 0 ? (B - q - t) / (p + s2) : x + 4, isInt((180 - q - t) / (p + s2)) ? (180 - q - t) / (p + s2) : x - 3, x * 2, B],
          sol: ['Üç açı da kırılma noktasına bakıyor: toplamları $360^\\circ$.', `$(${poly([p, q])}) + ${B} + (${poly([s2, t])}) = 360$`, `$${poly([p + s2, q + t + B])} = 360$, yani $x = ${x}$`],
        });
      }
      // mixed reading: the angle at A faces the bend, the angle at C is measured from the right ray
      const g: Geo = zig(al, ga, [`${A}°`, 'x', undefined], true);
      (g.angles as { a: string; label?: string }[]).push({ a: 'NCB', label: `${ga}°` });
      return degQ({
        text: '$d_1 \\parallel d_2$. Şekilde verilenlere göre $x$ kaç derecedir?',
        viz: g,
        ans: B,
        wrong: [A + ga, 360 - A - ga, 180 - B, A - ga],
        sol: ['$B$ noktasından paralellere bir yardımcı paralel çiz.', `Üst parça: $${A}^\\circ$ ile U oluşturur, yani $180 - ${A} = ${al}^\\circ$`, `Alt parça: $${ga}^\\circ$ ile Z oluşturur, yani $${ga}^\\circ$`, `$x = ${al} + ${ga} = ${B}^\\circ$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Üçgende açılar
/** triangle ABC with B(0, 0), C(base, 0) and the angles b at B and c at C; labels of the three inner angles */
function tri(b: number, c: number, labs: { A?: string; B?: string; C?: string } = {}, base = 5): Geo {
  return {
    t: 'geo',
    pts: { A: apex(b, c, base), B: [0, 0], C: [base, 0] },
    polys: ['ABC'],
    angles: [
      { a: 'BAC', label: labs.A },
      { a: 'ABC', label: labs.B },
      { a: 'BCA', label: labs.C },
    ].filter((x) => x.label !== undefined),
  };
}
/** a weighted point: (wa·A + wb·B + wc·C) / (wa + wb + wc) — incentre with the side lengths, excentres with one sign changed */
function wpt(A: P, B: P, C: P, wa: number, wb: number, wc: number): P {
  const s = wa + wb + wc;
  return [r3((wa * A[0] + wb * B[0] + wc * C[0]) / s), r3((wa * A[1] + wb * B[1] + wc * C[1]) / s)];
}
const dist = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);

const ucgenAci: Lesson = {
  id: 'geo-ucgen-aci',
  goal: 'Üçgenin iç ve dış açı kurallarını ispatıyla bilir; açıortayların oluşturduğu açıları hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Kâğıttan bir üçgen kes. Üç köşesini yırt ve köşeleri yan yana koy. Üç parça birlikte düz bir çizgi oluşturur.\n\nBaşka bir üçgende de olur mu? Sürgüyle üçgeni değiştir ve açıları topla. Her seferinde aynı sonuç çıkıyorsa bunun bir nedeni olmalı.',
      viz: {
        t: 'dyn',
        param: { label: 'B açısı', min: 30, max: 110, step: 10, value: 60, unit: '°' },
        view: (v) => tri(v, 45, { A: `${135 - v}°`, B: `${v}°`, C: '45°' }),
        caption: (v) => `$${135 - v}^\\circ + ${v}^\\circ + 45^\\circ = 180^\\circ$`,
      },
    },
    {
      k: 'explain',
      text: '$A$ köşesinden $BC$\'ye paralel bir $d$ doğrusu çiz. $A$\'nın iki yanında oluşan açılar, $B$ ve $C$ açılarının iç tersidir (Z).\n\nÜç açı $d$ üzerinde yan yana durur ve doğru açıyı doldurur. Öyleyse $a + b + c = 180^\\circ$.',
      viz: (() => {
        const A = apex(60, 70);
        return {
          t: 'geo',
          pts: { A, B: [0, 0], C: [5, 0], D: [r3(A[0] - 2.6), A[1]], E: [r3(A[0] + 2.6), A[1]] },
          polys: ['ABC'],
          segs: [{ s: 'DE', dash: true, tone: 'info' }],
          angles: [{ a: 'DAB', label: 'b' }, { a: 'BAC', label: 'a' }, { a: 'CAE', label: 'c' }, { a: 'ABC', label: 'b' }, { a: 'BCA', label: 'c' }],
          hide: ['D', 'E'],
        } satisfies Geo;
      })(),
      rule: 'Üçgenin iç açılarının toplamı 180° olur.',
    },
    {
      k: 'quiz',
      text: '$ABC$ üçgeninde $m(\\widehat{B}) = 48^\\circ$ ve $m(\\widehat{C}) = 75^\\circ$ olduğuna göre $m(\\widehat{A})$ kaç derecedir?',
      viz: tri(48, 75, { A: '?', B: '48°', C: '75°' }),
      options: ['$123^\\circ$', '$237^\\circ$', '$57^\\circ$', '$67^\\circ$'],
      answer: 2,
      why: '$180 - (48 + 75) = 180 - 123 = 57^\\circ$. $123$: iki açının toplamında kalmak. $237$: toplamı $360^\\circ$ sanmak.',
    },
    {
      k: 'explain',
      text: '$BC$ kenarını $C$\'den öteye uzat. Oluşan $e$ açısına **dış açı** denir.\n\n$e + c = 180^\\circ$, çünkü ikisi bir doğru üzerinde. Ayrıca $a + b + c = 180^\\circ$. İki eşitlikten: $e = a + b$.',
      viz: { ...tri(55, 50, { A: 'a', B: 'b', C: 'c' }), pts: { A: apex(55, 50), B: [0, 0], C: [5, 0], D: [7.5, 0] }, segs: ['CD'], angles: [{ a: 'BAC', label: 'a' }, { a: 'ABC', label: 'b' }, { a: 'BCA', label: 'c' }, { a: 'DCA', label: 'e' }], hide: ['D'] },
      rule: 'Bir dış açı, kendisine komşu olmayan iki iç açının toplamına eşittir.',
    },
    {
      k: 'example',
      text: '$ABC$ üçgeninde $m(\\widehat{A}) = (2x + 5)^\\circ$, $m(\\widehat{B}) = (x + 15)^\\circ$ ve $C$ köşesindeki dış açı $(4x - 20)^\\circ$ olarak veriliyor. $m(\\widehat{C})$ kaç derecedir?',
      viz: { t: 'geo', pts: { A: apex(55, 40), B: [0, 0], C: [5, 0], D: [7.5, 0] }, polys: ['ABC'], segs: ['CD'], angles: [{ a: 'BAC', label: '(2x + 5)°' }, { a: 'ABC', label: '(x + 15)°' }, { a: 'DCA', label: '(4x − 20)°' }, { a: 'BCA', label: '?' }], hide: ['D'] },
      lines: ['Dış açı, komşu olmayan iki iç açının toplamıdır.', '$(2x + 5) + (x + 15) = 4x - 20$', '$3x + 20 = 4x - 20$, yani $x = 40$', 'Dış açı: $4 \\cdot 40 - 20 = 140^\\circ$', 'İç ve dış açı bütünlerdir: $m(\\widehat{C}) = 180 - 140 = 40^\\circ$'],
    },
    {
      k: 'explain',
      text: 'Her köşede iç açı ile dış açı bütünlerdir. Üç köşede toplam $3 \\cdot 180 = 540^\\circ$ eder.\n\nBunun $180^\\circ$\'si iç açılardır. Dış açılara $540 - 180 = 360^\\circ$ kalır. Üçgen ne biçimde olursa olsun sonuç aynıdır.',
      viz: (() => {
        const A = apex(65, 55);
        const B: P = [0, 0];
        const C: P = [5, 0];
        const E = pol(1.8, 245, B);
        const F = pol(2, Math.atan2(A[1] - C[1], A[0] - C[0]) / RAD, A);
        return { t: 'geo', pts: { A, B, C, D: [7, 0], E, F }, polys: ['ABC'], segs: ['CD', 'BE', 'AF'], angles: [{ a: 'DCA', label: 'e₁' }, { a: 'FAB', label: 'e₂' }, { a: 'EBC', label: 'e₃' }], hide: ['D', 'E', 'F'] } satisfies Geo;
      })(),
      rule: 'Üçgenin dış açılarının toplamı 360° olur.',
    },
    {
      k: 'input',
      text: 'Bir üçgenin dış açılarının ölçüleri $3$, $4$ ve $5$ sayılarıyla orantılıdır. Bu üçgenin en küçük iç açısı kaç derecedir?',
      answer: 30,
      unit: '°',
      hints: ['Dış açılar $3k$, $4k$, $5k$ olsun. Toplamları kaç derece?', '$12k = 360$, $k = 30$. Dış açılar $90^\\circ$, $120^\\circ$, $150^\\circ$. En büyük dış açının yanındaki iç açı en küçüktür.'],
      solution: '$12k = 360$, $k = 30$. Dış açılar $90^\\circ$, $120^\\circ$, $150^\\circ$; iç açılar $90^\\circ$, $60^\\circ$, $30^\\circ$. En küçük iç açı $30^\\circ$.',
    },
    {
      k: 'explain',
      text: '$B$ ve $C$ iç açıortayları $I$\'da kesişsin. $BIC$ üçgeninde $m(\\widehat{BIC}) = 180 - \\frac{B + C}{2}$. $B + C = 180 - A$ olduğundan:\n\n$$m(\\widehat{BIC}) = 90^\\circ + \\frac{A}{2}$$\n\nAynı yolla iki dış açıortay $90^\\circ - \\frac{A}{2}$, bir iç bir dış açıortay $\\frac{A}{2}$ açı yapar.',
      viz: (() => {
        const A = apex(70, 50);
        const B: P = [0, 0];
        const C: P = [5, 0];
        const I = wpt(A, B, C, dist(B, C), dist(A, C), dist(A, B));
        return { t: 'geo', pts: { A, B, C, I }, polys: ['ABC'], segs: [{ s: 'BI', dash: true }, { s: 'CI', dash: true }], angles: [{ a: 'BAC', label: 'A' }, { a: 'CIB', label: '90° + A/2' }] } satisfies Geo;
      })(),
      rule: 'İki iç açıortay arası açı 90° + A/2, iki dış açıortay arası 90° − A/2, bir iç bir dış açıortay arası A/2 olur.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Açıortay formüllerindeki $A$, açıortayları çizilen iki köşenin **dışında kalan** köşedir.\n\n$B$ ve $C$ açıortayları kesişiyorsa formülde $A$ kullanılır. $A$ ve $B$ açıortayları kesişiyorsa formülde $C$ kullanılır. Yanlış köşeyi yazmak en sık hatadır.',
    },
    {
      k: 'quiz',
      text: '$ABC$ üçgeninde $m(\\widehat{A}) = 70^\\circ$. $B$ ve $C$ köşelerinin iç açıortayları $I$ noktasında kesişiyor. $m(\\widehat{BIC})$ kaç derecedir?',
      viz: (() => {
        const A = apex(60, 50);
        const B: P = [0, 0];
        const C: P = [5, 0];
        const I = wpt(A, B, C, dist(B, C), dist(A, C), dist(A, B));
        return { t: 'geo', pts: { A, B, C, I }, polys: ['ABC'], segs: [{ s: 'BI', dash: true }, { s: 'CI', dash: true }], angles: [{ a: 'BAC', label: '70°' }, { a: 'CIB', label: '?' }] } satisfies Geo;
      })(),
      options: ['$55^\\circ$', '$35^\\circ$', '$125^\\circ$', '$145^\\circ$', '$110^\\circ$'],
      answer: 2,
      why: '$m(\\widehat{BIC}) = 90 + \\frac{70}{2} = 125^\\circ$. $55$: dış açıortay formülü ($90 - 35$). $35$: iç-dış formülü. $110$: $B + C$ toplamı.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, Elementler\'de üçgenin iç açılarının toplamının iki dik açıya eşit olduğunu ispatladı. İspat, bu dersteki gibi bir paralel doğruya dayanır.\n\n1830\'larda Lobaçevski ve Bolyai paralel kabulünü değiştirdi. O geometride iç açılar toplamı $180^\\circ$\'den küçüktür.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Haritacılar **üçgenleme** yapar: bir kenar ve iki açı ölçülür, üçüncü açı $180^\\circ$\'den çıkarılarak bulunur.\n- Çatı ustası iki eğim açısını ölçer; tepe açısını hesaplar.\n- Robot kol, eklemlerinin açılarını bu kurallarla ayarlar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İç açılar toplamı $180^\\circ$, dış açılar toplamı $360^\\circ$.\n- Dış açı = komşu olmayan iki iç açının toplamı.\n- Açıortaylar: $90 + \\frac{A}{2}$, $90 - \\frac{A}{2}$, $\\frac{A}{2}$.\n\nKarıştırma: dış açı, **komşu** iç açının bütünleridir; **komşu olmayan** iki iç açının toplamıdır.',
    },
  ],
  gens: [
    // inner and outer angles
    (r, lv) => {
      if (lv === 1) {
        const b = r.int(35, 80);
        const c = r.int(35, 80);
        return degQ({
          text: `$ABC$ üçgeninde $m(\\widehat{B}) = ${dg(b)}$ ve $m(\\widehat{C}) = ${dg(c)}$ olduğuna göre $m(\\widehat{A})$ kaç derecedir?`,
          viz: tri(b, c, { A: '?', B: `${b}°`, C: `${c}°` }),
          ans: 180 - b - c,
          wrong: [b + c, 360 - b - c, 180 - c, 180 - b],
          sol: ['İç açılar toplamı $180^\\circ$.', `$m(\\widehat{A}) = 180 - (${b} + ${c}) = ${180 - b - c}^\\circ$`],
        });
      }
      if (lv === 2) {
        const x = r.int(10, 25);
        const a = r.int(45, 85);
        const b = r.int(35, 75);
        const e = a + b;
        const p = r.int(1, 3);
        const s2 = r.int(1, 3);
        const k = r.int(2, 5);
        const qa = a - p * x;
        const qb = b - s2 * x;
        const qe = e - k * x;
        if (k === p + s2) return degQ({ text: `Bir üçgende iki iç açı $${dg(a)}$ ve $${dg(b)}$ ise üçüncü köşedeki dış açı kaç derecedir?`, viz: { t: 'geo', pts: { A: apex(b, 180 - a - b), B: [0, 0], C: [5, 0], D: [7.5, 0] }, polys: ['ABC'], segs: ['CD'], angles: [{ a: 'BAC', label: `${a}°` }, { a: 'ABC', label: `${b}°` }, { a: 'DCA', label: '?' }], hide: ['D'] }, ans: e, wrong: [180 - e, 360 - e, a, e / 2], sol: [`Dış açı, komşu olmayan iki iç açının toplamı: $${a} + ${b} = ${e}^\\circ$`] });
        return numQ({
          text: `$ABC$ üçgeninde $m(\\widehat{A}) = ${dx(p, qa)}$, $m(\\widehat{B}) = ${dx(s2, qb)}$ ve $C$ köşesindeki dış açı $${dx(k, qe)}$ olarak veriliyor. Buna göre $x$ kaçtır?`,
          viz: { t: 'geo', pts: { A: apex(b, 180 - a - b), B: [0, 0], C: [5, 0], D: [7.5, 0] }, polys: ['ABC'], segs: ['CD'], angles: [{ a: 'BAC', label: lx(p, qa) }, { a: 'ABC', label: lx(s2, qb) }, { a: 'DCA', label: lx(k, qe) }], hide: ['D'] },
          ans: x,
          wrong: [isInt((180 - qa - qb - qe) / (p + s2 + k)) ? (180 - qa - qb - qe) / (p + s2 + k) : x + 3, e, x + 5, x - 4],
          sol: ['Dış açı, komşu olmayan iki iç açının toplamıdır.', `$(${poly([p, qa])}) + (${poly([s2, qb])}) = ${poly([k, qe])}$`, `$${poly([p + s2, qa + qb])} = ${poly([k, qe])}$`, `$x = ${x}$`],
        });
      }
      // D on [BC]: two small triangles
      const b = r.int(40, 70);
      const a1 = r.int(20, 40);
      const a2 = r.int(20, 40);
      const c = 180 - b - a1 - a2;
      const A = apex(b, c);
      const AB = dist(A, [0, 0]);
      const BD = r3((AB * Math.sin(a1 * RAD)) / Math.sin((a1 + b) * RAD));
      return degQ({
        text: `$ABC$ üçgeninde $D$ noktası $[BC]$ üzerindedir. $${m('BAD')} = ${dg(a1)}$, $${m('ABD')} = ${dg(b)}$ ve $${m('DAC')} = ${dg(a2)}$ olduğuna göre $${m('ACB')}$ kaç derecedir?`,
        viz: { t: 'geo', pts: { A, B: [0, 0], C: [5, 0], D: [BD, 0] }, polys: ['ABC'], segs: ['AD'], angles: [{ a: 'BAD', label: `${a1}°` }, { a: 'DAC', label: `${a2}°` }, { a: 'ABD', label: `${b}°` }, { a: 'BCA', label: '?' }] },
        ans: c,
        wrong: [a1 + b, 180 - a1 - b, 180 - b - a2, c + 10],
        sol: [`$ABD$ üçgeninde $D$\'deki dış açı: $${m('ADC')} = ${a1} + ${b} = ${a1 + b}^\\circ$`, `$ADC$ üçgeninde: $${m('ACB')} = 180 - ${a1 + b} - ${a2} = ${c}^\\circ$`],
      });
    },
    // angles between angle bisectors
    (r, lv) => {
      const b = 2 * r.int(18, 38);
      const c = 2 * r.int(18, 38);
      const a = 180 - b - c;
      const A = apex(b, c);
      const B: P = [0, 0];
      const C: P = [5, 0];
      const la = dist(B, C);
      const lb = dist(A, C);
      const lc = dist(A, B);
      const kind = lv === 1 ? 0 : r.int(0, 2);
      const vals = [90 + a / 2, 90 - a / 2, a / 2];
      const names = ['iç açıortayları', 'dış açıortayları', null];
      const ans = vals[kind];
      const K = kind === 0 ? wpt(A, B, C, la, lb, lc) : kind === 1 ? wpt(A, B, C, -la, lb, lc) : wpt(A, B, C, la, -lb, lc);
      const viz: Geo = { t: 'geo', pts: { A, B, C, K }, polys: ['ABC'], segs: [{ s: 'BK', dash: true }, { s: 'CK', dash: true }], angles: [{ a: kind === 1 ? 'CKB' : 'BKC', label: '?' }] };
      if (kind === 2) viz.angles = [{ a: 'CKB', label: '?' }];
      const given = lv === 3 ? `$m(\\widehat{B}) = ${dg(b)}$ ve $m(\\widehat{C}) = ${dg(c)}$` : `$m(\\widehat{A}) = ${dg(a)}$`;
      if (lv === 3) (viz.angles as { a: string; label?: string }[]).push({ a: 'ABC', label: `${b}°` }, { a: 'BCA', label: `${c}°` });
      else (viz.angles as { a: string; label?: string }[]).push({ a: 'BAC', label: `${a}°` });
      const what = kind === 2 ? '$B$ köşesinin iç açıortayı ile $C$ köşesinin dış açıortayı' : `$B$ ve $C$ köşelerinin ${names[kind]}`;
      return degQ({
        text: `$ABC$ üçgeninde ${given}. ${what} $K$ noktasında kesişiyor. $${m('BKC')}$ kaç derecedir?`,
        viz,
        ans,
        wrong: [...vals.filter((v) => v !== ans), a, 180 - ans],
        sol: [
          ...(lv === 3 ? [`$m(\\widehat{A}) = 180 - ${b} - ${c} = ${a}^\\circ$`] : []),
          kind === 0 ? 'İki iç açıortay arası açı: $90 + \\frac{A}{2}$' : kind === 1 ? 'İki dış açıortay arası açı: $90 - \\frac{A}{2}$' : 'Bir iç ve bir dış açıortay arası açı: $\\frac{A}{2}$',
          kind === 2 ? `$${m('BKC')} = \\frac{${a}}{2} = ${ans}^\\circ$` : `$${m('BKC')} = 90 ${kind === 0 ? '+' : '-'} \\frac{${a}}{2} = ${ans}^\\circ$`,
        ],
      });
    },
    // sums of outer angles, ratios
    (r, lv) => {
      if (lv === 1) {
        const i1 = r.int(40, 80);
        const i2 = r.int(40, 80);
        const e1 = 180 - i1;
        const e2 = 180 - i2;
        const e3 = 360 - e1 - e2;
        return degQ({
          text: `Bir üçgenin iki dış açısı $${dg(e1)}$ ve $${dg(e2)}$ olduğuna göre üçüncü dış açısı kaç derecedir?`,
          ans: e3,
          wrong: [180 - e3, e1 + e2 - 180, 540 - e1 - e2, e3 + 10],
          sol: ['Dış açıların toplamı $360^\\circ$.', `$360 - (${e1} + ${e2}) = ${e3}^\\circ$`],
        });
      }
      if (lv === 2) {
        const R = r.pick([
          [3, 4, 5],
          [2, 3, 4],
          [4, 5, 6],
          [5, 6, 7],
          [3, 5, 7],
          [7, 8, 9],
        ]);
        const k = 360 / (R[0] + R[1] + R[2]);
        const ext = R.map((x) => x * k);
        const inn = ext.map((x) => 180 - x);
        const small = r.bool();
        const ans = small ? Math.min(...inn) : Math.max(...inn);
        return degQ({
          text: `Bir üçgenin dış açılarının ölçüleri $${R.join('$, $')}$ sayılarıyla orantılıdır. Bu üçgenin en ${small ? 'küçük' : 'büyük'} iç açısı kaç derecedir?`,
          ans,
          wrong: [small ? Math.min(...ext) : Math.max(...ext), small ? Math.max(...inn) : Math.min(...inn), (R[small ? 0 : 2] * 180) / (R[0] + R[1] + R[2]), 180 - ans],
          sol: [`Dış açılar $${R[0]}k$, $${R[1]}k$, $${R[2]}k$; toplamları $360^\\circ$.`, `$${R[0] + R[1] + R[2]}k = 360$, yani $k = ${k}$`, `Dış açılar: $${ext.join('^\\circ$, $')}^\\circ$`, `İç açılar: $${inn.join('^\\circ$, $')}^\\circ$`, `En ${small ? 'küçük' : 'büyük'} iç açı $${ans}^\\circ$`],
        });
      }
      const R = r.pick([
        [2, 3, 4],
        [1, 2, 3],
        [3, 4, 5],
        [2, 3, 5],
        [1, 3, 5],
        [4, 5, 6],
        [2, 5, 8],
      ]);
      const k = 180 / (R[0] + R[1] + R[2]);
      const inn = R.map((x) => x * k);
      const ans = 180 - inn[0];
      return degQ({
        text: `Bir üçgenin iç açılarının ölçüleri $${R.join('$, $')}$ sayılarıyla orantılıdır. Bu üçgenin en büyük dış açısı kaç derecedir?`,
        viz: tri(inn[1], inn[0], { A: `${R[2] === 1 ? '' : R[2]}k`, B: `${R[1] === 1 ? '' : R[1]}k`, C: `${R[0] === 1 ? '' : R[0]}k` }),
        ans,
        wrong: [180 - inn[2], inn[2], 180 - inn[1], inn[0] + inn[1]],
        sol: [`İç açılar $${R.map((x) => (x === 1 ? 'k' : `${x}k`)).join(', ')}$: toplam $180^\\circ$, yani $k = ${k}$`, `İç açılar: $${inn.join('^\\circ$, $')}^\\circ$`, 'En büyük dış açı, en küçük iç açının yanındadır.', `$180 - ${inn[0]} = ${ans}^\\circ$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Açı-kenar bağıntıları
/** the third vertex A of a triangle with B(0, 0), C(a, 0), |AB| = c, |AC| = b (above the base, or below with `down`) */
function bySides(a: number, b: number, c: number, down = false): P {
  const x = (a * a + c * c - b * b) / (2 * a);
  const y = Math.sqrt(Math.max(0, c * c - x * x));
  return [r3(x), r3(down ? -y : y)];
}
const ORDERS = ['a > b > c', 'a > c > b', 'b > a > c', 'b > c > a', 'c > a > b', 'c > b > a'];
/** the order of the sides a, b, c from the angles A, B, C (all different) */
const sideOrder = (A: number, B: number, C: number) =>
  [
    ['a', A],
    ['b', B],
    ['c', C],
  ]
    .sort((x, y) => (y[1] as number) - (x[1] as number))
    .map((x) => x[0])
    .join(' > ');
const typeOf = (x: number, y: number, z: number) => {
  const [p, q, big] = [x, y, z].sort((u, v) => u - v);
  if (big >= p + q) return 3;
  const d = big * big - p * p - q * q;
  return d < 0 ? 0 : d === 0 ? 1 : 2;
};
const TYPES = ['Dar açılı üçgen', 'Dik üçgen', 'Geniş açılı üçgen', 'Böyle bir üçgen yoktur', 'Eşkenar üçgen'];

const aciKenar: Lesson = {
  id: 'geo-aci-kenar',
  goal: 'Açılara bakarak kenarları sıralayabilir, üçgen eşitsizliğini kullanabilir ve kenarlardan üçgenin dar, dik ya da geniş açılı olduğunu bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Pergelin iki kolu sabit uzunluktadır. Kolları açtıkça iki uç arasındaki uzaklık artar.\n\nÜçgende de böyle mi? İki kenar 3 ve 4 birim olsun. Aradaki açıyı sürgüyle büyüt ve karşıdaki kenara bak.',
      viz: {
        t: 'dyn',
        param: { label: 'B açısı', min: 20, max: 160, step: 10, value: 60, unit: '°' },
        view: (v) => ({ t: 'geo', pts: { B: [0, 0], A: pol(3, v), C: [4, 0] }, polys: ['ABC'], segs: [{ s: 'BA', label: '3' }, { s: 'BC', label: '4' }], angles: [{ a: 'ABC', label: `${v}°` }] }),
        caption: (v) => `$B = ${v}^\\circ$ iken karşı kenar $|AC| \\approx ${tex(Math.round(Math.sqrt(25 - 24 * Math.cos(v * RAD)) * 100) / 100)}$. Açı büyüdükçe karşı kenar uzar.`,
      },
    },
    {
      k: 'explain',
      text: 'Bir açının karşısındaki kenar, o açının küçük harfiyle adlandırılır: $a = |BC|$, $b = |AC|$, $c = |AB|$.\n\nKural: **büyük açının karşısında büyük kenar**, küçük açının karşısında küçük kenar bulunur. Tersi de doğrudur.',
      viz: { ...tri(75, 40, { A: '65°', B: '75°', C: '40°' }), segs: [{ s: 'BC', label: 'a' }, { s: 'AC', label: 'b' }, { s: 'AB', label: 'c' }] },
      rule: 'Üçgende büyük açının karşısında büyük kenar bulunur: m(A) > m(B) ise a > b olur; tersi de doğrudur.',
    },
    {
      k: 'quiz',
      text: '$ABC$ üçgeninde $m(\\widehat{A}) = 50^\\circ$ ve $m(\\widehat{B}) = 60^\\circ$ olduğuna göre kenarların sıralaması hangisidir?',
      viz: tri(60, 70, { A: '50°', B: '60°', C: '?' }),
      options: ['$a > b > c$', '$c > b > a$', '$b > c > a$', '$c > a > b$'],
      answer: 1,
      why: '$m(\\widehat{C}) = 180 - 110 = 70^\\circ$. Açılar: $C > B > A$. Kenarlar da aynı sırada: $c > b > a$. $a > b > c$: sıralamayı ters çevirmek.',
    },
    {
      k: 'explain',
      text: 'İki nokta arasındaki en kısa yol doğru parçasıdır. $B$\'den $C$\'ye $A$ üzerinden gitmek daha uzundur: $b + c > a$.\n\nHer kenar için aynı yazılır. Birleştirince **üçgen eşitsizliği** çıkar: bir kenar, öbür ikisinin farkından büyük, toplamından küçüktür. Sürgüyle dene.',
      viz: {
        t: 'dyn',
        param: { label: 'Taban a', min: 1, max: 8, step: 0.5, value: 5 },
        view: (a) => {
          const ok = a > 1 && a < 7;
          const A = ok ? bySides(a, 4, 3) : ([3, 0] as P);
          const D: P = ok ? A : [a - 4, 0];
          return { t: 'geo', pts: { B: [0, 0], C: [a, 0], A, D }, segs: [{ s: 'BC', label: tex(a).replace('{,}', ',') }, { s: 'BA', label: '3', tone: 'info' }, { s: 'CD', label: '4', tone: 'vio' }], hide: ok ? ['D'] : ['A', 'D'] };
        },
        caption: (a) => (a > 1 && a < 7 ? `$4 - 3 < ${tex(a)} < 4 + 3$: üçgen kurulur.` : `$${tex(a)}$ bu aralıkta değil: çubukların uçları buluşmaz.`),
      },
      rule: 'Üçgen eşitsizliği: |b − c| < a < b + c. Bir kenar, öbür iki kenarın farkından büyük, toplamından küçüktür.',
    },
    {
      k: 'example',
      text: 'Bir üçgenin iki kenarı $5$ cm ve $9$ cm\'dir. Üçüncü kenar tam sayı olduğuna göre kaç farklı değer alabilir?',
      lines: ['Üçüncü kenar $x$ olsun: $9 - 5 < x < 9 + 5$', '$4 < x < 14$', 'Tam sayı değerler: $5, 6, \\ldots, 13$', 'Sayısı: $13 - 5 + 1 = 9$', 'Uçlar dahil değildir: $x = 4$ ya da $x = 14$ olursa üç nokta bir doğruya yatar.'],
    },
    {
      k: 'input',
      text: 'Bir üçgenin iki kenarı $6$ cm ve $11$ cm\'dir. Üçüncü kenar tam sayıdır. Üçüncü kenarın alabileceği en büyük değer ile en küçük değerin toplamı kaçtır?',
      answer: 22,
      hints: ['$11 - 6 < x < 11 + 6$ yaz.', '$5 < x < 17$. Uçlar dahil değil: en küçük $6$, en büyük kaç?'],
      solution: '$5 < x < 17$. En küçük tam değer $6$, en büyük $16$. Toplam $6 + 16 = 22$.',
    },
    {
      k: 'explain',
      text: '$A = 90^\\circ$ ise Pisagor\'dan $a^2 = b^2 + c^2$. $A$ küçülürse $a$ kısalır: $a^2 < b^2 + c^2$. $A$ büyürse $a$ uzar: $a^2 > b^2 + c^2$.\n\nEn uzun kenarın karesine bakarak üçgenin türünü bulursun.',
      viz: {
        t: 'dyn',
        param: { label: 'A açısı', min: 40, max: 140, step: 10, value: 90, unit: '°' },
        view: (v) => ({ t: 'geo', pts: { A: [0, 0], C: [4, 0], B: pol(3, v) }, polys: ['ABC'], segs: [{ s: 'AB', label: 'c = 3' }, { s: 'AC', label: 'b = 4' }, { s: 'BC', label: 'a' }], angles: [{ a: 'CAB', label: `${v}°` }], rights: v === 90 ? ['CAB'] : [] }),
        caption: (v) => {
          const a2 = Math.round((25 - 24 * Math.cos(v * RAD)) * 10) / 10;
          return `$a^2 \\approx ${tex(a2)}$, $b^2 + c^2 = 25$: ${v < 90 ? '$a^2 < 25$, **dar açı**' : v === 90 ? '$a^2 = 25$, **dik açı**' : '$a^2 > 25$, **geniş açı**'}.`;
        },
      },
      rule: 'En uzun kenar a ise: a² < b² + c² dar açılı, a² = b² + c² dik, a² > b² + c² geniş açılı üçgen.',
    },
    {
      k: 'quiz',
      text: 'Kenarları $5$, $7$ ve $9$ birim olan üçgen hangi türdendir?',
      options: ['Dar açılı üçgen', 'Dik üçgen', 'Geniş açılı üçgen', 'Böyle bir üçgen yoktur'],
      answer: 2,
      why: 'En uzun kenar $9$: $9^2 = 81$. Öbür ikisi: $25 + 49 = 74$. $81 > 74$, yani en uzun kenarın karşısındaki açı geniştir. Üçgen vardır, çünkü $9 < 5 + 7$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Türü bulurken **en uzun** kenarın karesini öbür iki karenin toplamıyla karşılaştır. Kısa bir kenarla karşılaştırırsan hep "dar" çıkar.\n\nÜçgen eşitsizliğinde eşitlik yoktur. $3$, $4$, $7$ ile üçgen kurulmaz: iki çubuk düz bir çizgiye yatar.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [3, 0], C: [7, 0] }, segs: [{ s: 'AB', label: '3' }, { s: 'BC', label: '4' }], note: '3 + 4 = 7: üç nokta aynı doğru üzerinde' },
    },
    {
      k: 'quiz',
      text: 'Kenarları $6$, $8$ ve $x$ olan üçgen dar açılıdır. $x$ tam sayı olduğuna göre kaç farklı değer alabilir?',
      options: ['$11$', '$3$', '$5$', '$4$', '$7$'],
      answer: 3,
      why: 'Üçgen: $2 < x < 14$. $x$ en uzunsa $x^2 < 100$: $x \\le 9$. $8$ en uzunsa $64 < 36 + x^2$: $x \\ge 6$. Değerler $6, 7, 8, 9$. $11$: yalnız üçgen eşitsizliği.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, Elementler\'in birinci kitabında hem "büyük açı karşısında büyük kenar" kuralını hem üçgen eşitsizliğini ispatladı.\n\nAnlatılana göre bazı filozoflar alay etti: "Bunu eşek bile bilir; samana giderken düz yürür." Öklid ise apaçık görünen şeyi de ispatla bağladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Ustalar köşe kontrolünde 60, 80 ve 100 cm ölçer. Köşegen 100 cm\'den kısaysa köşe dar, uzunsa geniştir.\n- Navigasyon uygulaması aktarmalı rotanın doğrudan yoldan kısa olamayacağını bilir; bu bilgiyle gereksiz rotaları eler.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Büyük açı karşısında büyük kenar.\n- $|b - c| < a < b + c$.\n- En uzun kenar $a$: $a^2$ ile $b^2 + c^2$ karşılaştırılır.\n\nKarıştırma: eşitsizlikte uçlar **dahil değil**; tür bulurken **en uzun** kenarın karesi kullanılır.',
    },
  ],
  gens: [
    // order of the sides
    (r, lv) => {
      if (lv === 3) {
        // quadrilateral ABCD with the diagonal BD: BD is the longest side of ABD and the shortest of BCD
        const Aa = r.int(85, 110);
        let u = r.int(25, 180 - Aa - 25);
        const ad = 180 - Aa - u;
        if (u === ad) u += 1;
        const adb = 180 - Aa - u;
        const Cc = r.int(30, 48);
        let w = r.int(Cc + 8, 180 - 2 * Cc - 8);
        if (w === 180 - Cc - w) w += 1;
        const bdc = 180 - Cc - w;
        const A = apex(u, adb);
        const Cp = apex(w, bdc);
        const C: P = [Cp[0], -Cp[1]];
        const longest = w > bdc ? 'CD' : 'BC';
        const shortest = u > adb ? 'AB' : 'AD';
        const askLong = r.bool();
        const right = askLong ? longest : shortest;
        const all = ['AB', 'AD', 'BD', 'BC', 'CD'];
        return mcq({
          text: `Şekildeki $ABCD$ dörtgeninde $${m('ABD')} = ${dg(u)}$, $${m('ADB')} = ${dg(adb)}$, $${m('DBC')} = ${dg(w)}$ ve $${m('BDC')} = ${dg(bdc)}$ olarak veriliyor. Şekildeki en ${askLong ? 'uzun' : 'kısa'} doğru parçası hangisidir?`,
          viz: { t: 'geo', pts: { A, B: [0, 0], C, D: [5, 0] }, polys: ['ABCD'], segs: ['BD'], angles: [{ a: 'ABD', label: `${u}°` }, { a: 'BDA', label: `${adb}°` }, { a: 'CBD', label: `${w}°` }, { a: 'BDC', label: `${bdc}°` }] },
          right: `$[${right}]$`,
          wrong: all.filter((x) => x !== right).map((x) => `$[${x}]$`),
          sol: [`$ABD$ üçgeninde $m(\\widehat{A}) = ${Aa}^\\circ$ en büyük açı: $[BD]$ bu üçgenin en uzun kenarı.`, `$BCD$ üçgeninde $m(\\widehat{C}) = ${Cc}^\\circ$ en küçük açı: $[BD]$ bu üçgenin en kısa kenarı.`, askLong ? `En uzun, $BCD$\'nin en büyük açısının karşısındadır: $[${longest}]$` : `En kısa, $ABD$\'nin en küçük açısının karşısındadır: $[${shortest}]$`],
        });
      }
      let B = r.int(35, 75);
      let C = r.int(35, 75);
      if (C === B) C += 7;
      let A = 180 - B - C;
      if (A === B || A === C) {
        B += 3;
        A -= 3;
      }
      const right = sideOrder(A, B, C);
      const wrong = r.shuffle(ORDERS.filter((o) => o !== right)).slice(0, 4).map((o) => `$${o}$`);
      if (lv === 1)
        return mcq({
          text: `$ABC$ üçgeninde $m(\\widehat{B}) = ${dg(B)}$ ve $m(\\widehat{C}) = ${dg(C)}$ olduğuna göre kenarların sıralaması hangisidir?`,
          viz: tri(B, C, { A: '?', B: `${B}°`, C: `${C}°` }),
          right: `$${right}$`,
          wrong,
          sol: [`$m(\\widehat{A}) = 180 - ${B} - ${C} = ${A}^\\circ$`, 'Büyük açının karşısında büyük kenar bulunur.', `Kenarlar: $${right}$`],
        });
      const x = r.int(10, 20);
      const ps = [r.int(1, 3), r.int(1, 3), r.int(1, 3)];
      const vals = [A, B, C];
      const qs = vals.map((v, i) => v - ps[i] * x);
      return mcq({
        text: `$ABC$ üçgeninde $m(\\widehat{A}) = ${dx(ps[0], qs[0])}$, $m(\\widehat{B}) = ${dx(ps[1], qs[1])}$ ve $m(\\widehat{C}) = ${dx(ps[2], qs[2])}$ olarak veriliyor. Kenarların sıralaması hangisidir?`,
        viz: { ...tri(B, C, { A: lx(ps[0], qs[0]), B: lx(ps[1], qs[1]), C: lx(ps[2], qs[2]) }), note: 'Şekil ölçekli değildir.' },
        right: `$${right}$`,
        wrong,
        sol: [`İç açılar toplamı: $${poly([ps[0] + ps[1] + ps[2], qs[0] + qs[1] + qs[2]])} = 180$, yani $x = ${x}$`, `Açılar: $A = ${A}^\\circ$, $B = ${B}^\\circ$, $C = ${C}^\\circ$`, `Büyük açı karşısında büyük kenar: $${right}$`],
      });
    },
    // triangle inequality
    (r, lv) => {
      if (lv === 3) {
        let p1 = r.int(4, 12);
        let q1 = r.int(4, 12);
        let p2 = r.int(4, 12);
        let q2 = r.int(4, 12);
        let lo = Math.max(Math.abs(p1 - q1), Math.abs(p2 - q2));
        let hi = Math.min(p1 + q1, p2 + q2);
        if (hi - lo < 3) {
          p1 = 7;
          q1 = 4;
          p2 = 9;
          q2 = 6;
          lo = 3;
          hi = 11;
        }
        const ans = hi - lo - 1;
        const x0 = (lo + hi) / 2;
        const B = bySides(x0, q1, p1);
        const D = bySides(x0, p2, q2, true);
        const c1 = p1 + q1 - Math.abs(p1 - q1) - 1;
        const c2 = p2 + q2 - Math.abs(p2 - q2) - 1;
        return numQ({
          text: `$ABCD$ dörtgeninde $|AB| = ${p1}$, $|BC| = ${q1}$, $|CD| = ${p2}$ ve $|DA| = ${q2}$ birimdir. $|AC| = x$ köşegeni tam sayı olduğuna göre $x$ kaç farklı değer alabilir?`,
          viz: { t: 'geo', pts: { A: [0, 0], B, C: [x0, 0], D }, polys: ['ABCD'], segs: [{ s: 'AC', label: 'x', dash: true }, { s: 'AB', label: `${p1}` }, { s: 'BC', label: `${q1}` }, { s: 'CD', label: `${p2}` }, { s: 'DA', label: `${q2}` }], note: 'Şekil ölçekli değildir.' },
          ans,
          wrong: [c1, c2, ans + 2, hi - lo + 1],
          sol: [`$ABC$ üçgeni: $${Math.abs(p1 - q1)} < x < ${p1 + q1}$`, `$ACD$ üçgeni: $${Math.abs(p2 - q2)} < x < ${p2 + q2}$`, `İkisi birden: $${lo} < x < ${hi}$`, `Tam sayılar $${lo + 1}$ ile $${hi - 1}$ arası: $${ans}$ değer`],
        });
      }
      const p = r.int(3, 15);
      let q = r.int(3, 15);
      if (q === p) q += 2;
      const lo = Math.abs(p - q);
      const hi = p + q;
      const viz: Geo = { ...tri(55, 50), segs: [{ s: 'AB', label: `${p}` }, { s: 'AC', label: `${q}` }, { s: 'BC', label: 'x' }], note: 'Şekil ölçekli değildir.' };
      if (lv === 1) {
        const ans = hi - lo - 1;
        return numQ({
          text: `Bir üçgenin iki kenarı $${p}$ ve $${q}$ birimdir. Üçüncü kenar tam sayı olduğuna göre kaç farklı değer alabilir?`,
          viz,
          ans,
          wrong: [hi - lo + 1, hi - lo, hi - 1, ans - 2],
          sol: [`$${Math.max(p, q)} - ${Math.min(p, q)} < x < ${p} + ${q}$`, `$${lo} < x < ${hi}$`, `Tam değerler $${lo + 1}$ ile $${hi - 1}$ arası: $${ans}$ tane`],
        });
      }
      const per = r.bool();
      return numQ({
        text: per ? `Bir üçgenin iki kenarı $${p}$ ve $${q}$ birimdir. Üçüncü kenar tam sayı olduğuna göre üçgenin çevresi en çok kaç birimdir?` : `Bir üçgenin iki kenarı $${p}$ ve $${q}$ birimdir. Üçüncü kenar tam sayı olduğuna göre üçgenin çevresi en az kaç birimdir?`,
        viz,
        ans: per ? p + q + hi - 1 : p + q + lo + 1,
        wrong: per ? [p + q + hi, 2 * (p + q), hi - 1, p + q + hi - 2] : [p + q + lo, lo + 1, p + q + lo + 2, p + q + 1],
        sol: [`$${lo} < x < ${hi}$`, per ? `En büyük tam değer: $x = ${hi - 1}$` : `En küçük tam değer: $x = ${lo + 1}$`, `Çevre: $${p} + ${q} + ${per ? hi - 1 : lo + 1} = ${per ? p + q + hi - 1 : p + q + lo + 1}$`],
      });
    },
    // acute, right or obtuse
    (r, lv) => {
      if (lv === 1) {
        const triples = [
          [3, 4, 5],
          [5, 12, 13],
          [8, 15, 17],
          [6, 8, 10],
        ];
        let sides: number[];
        const kind = r.int(0, 3);
        if (kind === 1) sides = r.pick(triples).map((x) => x * r.int(1, 2));
        else {
          do sides = [r.int(3, 14), r.int(3, 14), r.int(3, 14)];
          while (typeOf(sides[0], sides[1], sides[2]) !== kind || new Set(sides).size < 3);
        }
        const t = typeOf(sides[0], sides[1], sides[2]);
        const [p, q, big] = [...sides].sort((u, v) => u - v);
        const shown = r.shuffle(sides);
        return mcq({
          text: `Kenar uzunlukları $${shown.join('$, $')}$ birim olan üçgen için aşağıdakilerden hangisi doğrudur?`,
          right: TYPES[t],
          wrong: TYPES.filter((_, i) => i !== t),
          sol: t === 3 ? [`En uzun kenar $${big}$, öbür ikisinin toplamı $${p + q}$.`, `$${big} \\ge ${p + q}$: üçgen eşitsizliği bozulur, böyle bir üçgen yoktur.`] : [`Üçgen vardır: $${big} < ${p} + ${q}$.`, `En uzun kenarın karesi: $${big}^2 = ${big * big}$`, `Öbür iki karenin toplamı: $${p * p} + ${q * q} = ${p * p + q * q}$`, `$${big * big} ${t === 0 ? '<' : t === 1 ? '=' : '>'} ${p * p + q * q}$: ${TYPES[t].toLowerCase()}.`],
        });
      }
      const p = r.int(4, 10);
      let q = r.int(5, 12);
      if (q <= p) q = p + r.int(1, 4);
      if (lv === 2) {
        const xs: number[] = [];
        for (let x = q + 1; x < p + q; x++) if (x * x > p * p + q * q) xs.push(x);
        const triOnly = p + q - q - 1;
        return numQ({
          text: `Kenarları $${p}$, $${q}$ ve $x$ birim olan üçgende $x$ en uzun kenardır ve üçgen geniş açılıdır. $x$ tam sayı olduğuna göre kaç farklı değer alabilir?`,
          viz: { t: 'geo', pts: { A: [0, 0], B: [5, 0], C: pol(3, 115) }, polys: ['ABC'], segs: [{ s: 'AC', label: `${p}` }, { s: 'AB', label: `${q}` }, { s: 'BC', label: 'x' }], note: 'Şekil ölçekli değildir.' },
          ans: xs.length,
          wrong: [triOnly, 2 * p - 1, xs.length + 1, xs.length + 2],
          sol: [`Üçgen ve $x$ en uzun: $${q} < x < ${p + q}$`, `Geniş açılı: $x^2 > ${p}^2 + ${q}^2 = ${p * p + q * q}$`, `Uyan değerler: $${xs.join(', ')}$`, `Toplam $${xs.length}$ değer`],
        });
      }
      const xs: number[] = [];
      let tri0 = 0;
      for (let x = q - p + 1; x < p + q; x++) {
        tri0++;
        if (typeOf(p, q, x) === 0) xs.push(x);
      }
      const onlyLong = xs.filter((x) => x > q).length + 0;
      return numQ({
        text: `Kenarları $${p}$, $${q}$ ve $x$ birim olan üçgen dar açılıdır. $x$ tam sayı olduğuna göre kaç farklı değer alabilir?`,
        viz: { t: 'geo', pts: { A: [0, 0], B: [5, 0], C: pol(3.6, 70) }, polys: ['ABC'], segs: [{ s: 'AC', label: `${p}` }, { s: 'AB', label: `${q}` }, { s: 'BC', label: 'x' }], note: 'Şekil ölçekli değildir.' },
        ans: xs.length,
        wrong: [tri0, onlyLong === xs.length ? xs.length + 2 : onlyLong, xs.length + 1, xs.length - 1],
        sol: [`Üçgen: $${q - p} < x < ${p + q}$`, `$x$ en uzunsa $x^2 < ${p * p} + ${q * q} = ${p * p + q * q}$`, `$${q}$ en uzunsa $${q * q} < ${p * p} + x^2$, yani $x^2 > ${q * q - p * p}$`, `Uyan değerler: $${xs.join(', ')}$`, `Toplam $${xs.length}$ değer`],
      });
    },
  ],
};

export default [temel, dogruda, paralel, ucgenAci, aciKenar] satisfies Lesson[];
