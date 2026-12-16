// Ortaokul · Koordinat sistemi ve doğrular
import type { Geo, Lesson } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { poly, tex, tr } from '../../core/num';

/** a point as LaTeX: (-3, 4) */
const pt = (a: number, b: number) => `(${tex(a)}, ${tex(b)})`;
const uniq = (list: string[], right: string) => list.filter((w, i) => w !== right && list.indexOf(w) === i);
const coefOf = (a: number) => (a === 1 ? '' : a === -1 ? '-' : tex(a));
const sign = (x: number) => (x < 0 ? -1 : 1);
/** a line as plain text for a drawing: y = 2x − 3, y = −x, y = 4 */
const lineTxt = (m: number, n: number) => {
  const mx = m === 0 ? '' : `${m === 1 ? '' : m === -1 ? '−' : tr(m)}x`;
  const nn = n === 0 ? '' : mx ? ` ${n < 0 ? '−' : '+'} ${tr(Math.abs(n))}` : tr(n);
  return `y = ${mx}${nn}` + (mx || nn ? '' : '0');
};

/** quadrant of a point: 0 = on an axis */
const quad = (x: number, y: number) => (x === 0 || y === 0 ? 0 : x > 0 ? (y > 0 ? 1 : 4) : y > 0 ? 2 : 3);
const QUAD_TEXT = ['Hiçbir bölgede değil (eksen üzerinde)', 'I. bölge', 'II. bölge', 'III. bölge', 'IV. bölge'];
/** sample points that the quadrant slider walks through */
const QUAD_PTS: [number, number][] = [[3, 2], [-3, 2], [-2, -3], [2, -3], [-4, 1], [1, -2], [4, 0], [-3, -1]];

// ---------------------------------------------------------------- Koordinat sistemi
const koordinat: Lesson = {
  id: 'ort-koordinat',
  goal: 'Düzlemdeki bir noktayı sıralı ikiliyle yazabilir, verilen noktayı koordinat sisteminde bulabilir ve bölgesini söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Sinemada koltuğunu bulmak için iki bilgi gerekir: hangi sıra, kaçıncı numara. Tek sayı yetmez.\n\nKâğıt üzerindeki bir noktanın yerini de iki sayıyla söyleyebiliriz. Bunun için iki sayı doğrusundan bir ağ kuracağız.',
      viz: { t: 'geo', pts: { A: [3, 2], X: [3, 0], Y: [0, 2] }, hide: ['X', 'Y'], segs: [{ s: 'XA', dash: true }, { s: 'YA', dash: true }], axes: true },
    },
    {
      k: 'explain',
      text: 'Yatay bir sayı doğrusu ile dikey bir sayı doğrusunu $0$ noktasında dik kesiştir.\n\nYatay olana **x ekseni**, dikey olana **y ekseni** denir. Kesiştikleri $0$ noktasına **orijin** denir.',
      viz: { t: 'geo', pts: { O: [0, 0], P: [4, 3], Q: [-4, -3] }, hide: ['P', 'Q'], texts: [{ at: [3.2, 0.5], s: 'x ekseni' }, { at: [0.2, 2.8], s: 'y ekseni' }], axes: true },
      rule: 'Yatay eksen x ekseni, dikey eksen y ekseni, kesiştikleri nokta orijindir.',
    },
    {
      k: 'explain',
      text: 'Bir noktanın yeri **sıralı ikili** ile yazılır: $(a, b)$. Okunuşu: "a virgül b".\n\nÖnce $a$ kadar yatay git, sonra $b$ kadar dikey git. $(3, 2)$: orijinden 3 sağa, sonra 2 yukarı.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 5, step: 0.5, value: 5 },
        view: (v) => {
          const px = Math.min(v, 3);
          const py = Math.max(v - 3, 0);
          const segs: { s: string; tone: 'info' | 'warn'; arrow: boolean }[] = [];
          if (px > 0) segs.push({ s: 'OK', tone: 'info', arrow: px < 3 || py === 0 });
          if (py > 0) segs.push({ s: 'KA', tone: 'warn', arrow: true });
          const texts = [];
          if (px > 0) texts.push({ at: [Math.max(px / 2 - 0.6, 0.1), -0.6] as [number, number], s: `${tr(px)} sağa`, tone: 'info' as const });
          if (py > 0) texts.push({ at: [3.25, py / 2] as [number, number], s: `${tr(py)} yukarı`, tone: 'warn' as const });
          return { t: 'geo', pts: { O: [0, 0], K: [px, 0], A: [px, py], E: [-1, -1], F: [4.5, 3] }, hide: ['K', 'E', 'F'], segs, texts, axes: true };
        },
        caption: (v) => (v === 0 ? 'Orijinden başla.' : v <= 3 ? `Önce yatay: ${tr(v)} birim sağa.` : `Sonra dikey: ${tr(v - 3)} birim yukarı.${v === 5 ? ' $(3, 2)$ noktasına vardın.' : ''}`),
        play: true,
      },
      rule: '$(a, b)$ noktası: orijinden önce $a$ kadar yatay, sonra $b$ kadar dikey gidilir.',
    },
    {
      k: 'quiz',
      text: 'Şekildeki $A$ noktasının koordinatları hangisidir?',
      viz: { t: 'geo', pts: { A: [2, 5], X: [2, 0], Y: [0, 5] }, hide: ['X', 'Y'], segs: [{ s: 'XA', dash: true }, { s: 'YA', dash: true }], axes: true },
      options: ['$(5, 2)$', '$(2, 5)$', '$(2, 0)$', '$(0, 5)$'],
      answer: 1,
      why: 'Önce yatay: 2 sağa. Sonra dikey: 5 yukarı. Nokta $(2, 5)$. İlk seçenek sırayı ters yazar.',
    },
    {
      k: 'example',
      text: '$B(-3, 2)$ noktasını koordinat sisteminde göster.',
      viz: { t: 'geo', pts: { O: [0, 0], X: [-3, 0], B: [-3, 2] }, hide: ['X'], segs: [{ s: 'OX', tone: 'info', arrow: true }, { s: 'XB', tone: 'warn', arrow: true }], axes: true },
      lines: ['İlk sayı $-3$: yatay eksende. Negatif olduğu için orijinin soluna 3 birim git.', 'İkinci sayı $2$: dikey eksende. Pozitif olduğu için 2 birim yukarı çık.', 'Bulduğun yer $B$ noktasıdır.', 'Negatif $x$ sola, negatif $y$ aşağı götürür.'],
    },
    {
      k: 'explain',
      text: 'Eksenler düzlemi dört **bölgeye** ayırır. Numaralar saat yönünün tersine verilir: sağ üst I, sol üst II, sol alt III, sağ alt IV.\n\nBölgeyi koordinatların işaretleri belirler. Oynat ve noktayı izle.',
      viz: {
        t: 'dyn',
        param: { label: 'Nokta', min: 1, max: 8, value: 1 },
        view: (v) => {
          const [x, y] = QUAD_PTS[v - 1];
          const q = quad(x, y);
          const lab: [number, number, string][] = [[2.3, 4.2, 'I (+, +)'], [-4.6, 4.2, 'II (−, +)'], [-4.6, -4.4, 'III (−, −)'], [2.1, -4.4, 'IV (+, −)']];
          return {
            t: 'geo',
            pts: { P: [x, y], E: [-5, -5], F: [5, 5] },
            hide: ['E', 'F'],
            ptTone: { P: 'acc' },
            texts: lab.map(([a, b, s], i) => ({ at: [a, b] as [number, number], s, tone: i + 1 === q ? ('acc' as const) : ('dim' as const) })),
            axes: true,
          };
        },
        caption: (v) => {
          const [x, y] = QUAD_PTS[v - 1];
          const q = quad(x, y);
          return `$P${pt(x, y)}$: ` + (q === 0 ? 'bir koordinat $0$, nokta eksen üzerinde; hiçbir bölgede değil.' : `$x$ ${x > 0 ? 'pozitif' : 'negatif'}, $y$ ${y > 0 ? 'pozitif' : 'negatif'}: ${QUAD_TEXT[q]}.`);
        },
        play: true,
      },
      rule: 'Bölgeler: I $(+, +)$, II $(-, +)$, III $(-, -)$, IV $(+, -)$.',
    },
    {
      k: 'quiz',
      text: '$(2, -6)$ noktası hangi bölgededir?',
      options: ['I. bölge', 'II. bölge', 'III. bölge', 'IV. bölge'],
      answer: 3,
      why: '$x = 2$ pozitif: sağ taraf. $y = -6$ negatif: alt taraf. Sağ alt bölge IV. bölgedir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$(3, 2)$ ile $(2, 3)$ farklı noktalardır. Sıra değişirse yer değişir.\n\n$(4, 0)$ x ekseni üzerindedir, $(0, 4)$ y ekseni üzerindedir. Eksen üzerindeki noktalar hiçbir bölgede değildir.',
      viz: {
        t: 'geo',
        pts: { A: [3, 2], B: [2, 3], C: [4, 0], D: [0, 4] },
        noName: ['A', 'B', 'C', 'D'],
        ptTone: { A: 'acc', B: 'info', C: 'warn', D: 'vio' },
        texts: [{ at: [3.9, 1.6], s: '(3, 2)', tone: 'acc' }, { at: [1.5, 3.6], s: '(2, 3)', tone: 'info' }, { at: [4.1, 0.6], s: '(4, 0)', tone: 'warn' }, { at: [1.0, 4.3], s: '(0, 4)', tone: 'vio' }],
        axes: true,
      },
    },
    {
      k: 'input',
      text: '$A$ ve $B$ noktaları aynı dikey doğru üzerindedir. Aralarındaki uzaklık kaç birimdir?',
      viz: { t: 'geo', pts: { A: [4, -3], B: [4, 5] }, segs: [{ s: 'AB', dash: true }], axes: true },
      answer: 8,
      unit: 'birim',
      hints: ['İki noktanın x koordinatı aynı. Yalnız y değerlerine bak.', '$A$, x ekseninin 3 birim altında. $B$, x ekseninin 5 birim üstünde.'],
      solution: '$A$ ile x ekseni arası 3 birim, x ekseni ile $B$ arası 5 birim. Toplam $3 + 5 = 8$ birim.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1637',
      who: 'René Descartes',
      text: 'Descartes, bir noktayı iki sayıyla gösterdi. Böylece her eğri bir denklem, her denklem bir eğri oldu. Aynı fikri Fermat da bulmuştu.\n\nBu sisteme bugün **Kartezyen** koordinat sistemi denir. Ad, Descartes\'ın Latince adı Cartesius\'tan gelir.',
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: -4, max: 3, value: 1 },
        view: (v) => ({
          t: 'plot',
          short: true,
          x: [-5, 5],
          y: [-4, 5],
          fns: [{ f: (x) => x + 1, tone: 'info', label: 'y = x + 1' }],
          pts: [{ x: v, y: v + 1, tone: 'acc', label: `(${tr(v)}, ${tr(v + 1)})` }],
          segs: [{ a: [v, 0], b: [v, v + 1], dash: true, tone: 'dim' }, { a: [0, v + 1], b: [v, v + 1], dash: true, tone: 'dim' }],
          legend: 'br',
        }),
        caption: (v) => `Nokta $${pt(v, v + 1)}$ denklemi sağlar: $${tex(v + 1)} = ${tex(v)} + 1$.`,
        play: true,
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Ekrandaki her piksel iki sayıdır: kaçıncı sütun, kaçıncı satır. Oyunlarda karakterin konumu $(x, y)$ ile tutulur.\n\nSatranç tahtasında "e4" da bir koordinattır: harf sütunu, sayı satırı söyler. Haritadaki enlem ve boylam da böyledir.',
      viz: { t: 'grid', w: 8, h: 8, rects: [{ x: 4, y: 3, w: 1, h: 1, label: 'e4', tone: 'acc' }], note: 'Satranç tahtası: e sütunu (soldan 5.), 4. satır.' },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İki eksen orijinde dik kesişir.\n- $(a, b)$: önce yatay $a$, sonra dikey $b$.\n- Bölge, işaretlerden bulunur: I $(+, +)$, II $(-, +)$, III $(-, -)$, IV $(+, -)$.\n\nKarıştırma: $(a, b)$ ile $(b, a)$ aynı nokta değildir.',
    },
  ],
  gens: [
    // read the coordinates of a point from the drawing
    (r, lv) => {
      let a: number;
      let b: number;
      if (lv === 1) {
        a = r.int(1, 6);
        b = r.int(1, 6);
        if (a === b) b = (a % 6) + 1;
      } else if (lv === 2) {
        a = r.nz(-6, 6);
        b = r.nz(-6, 6);
        if (Math.abs(a) === Math.abs(b)) b = sign(b) * ((Math.abs(a) % 6) + 1);
      } else if (r.bool(0.5)) {
        const v = r.nz(-7, 7);
        [a, b] = r.bool() ? [0, v] : [v, 0];
      } else {
        a = r.nz(-7, 7);
        b = r.nz(-7, 7);
        if (Math.abs(a) === Math.abs(b)) b = sign(b) * ((Math.abs(a) % 7) + 1);
      }
      const right = `$${pt(a, b)}$`;
      const wrong = uniq([pt(b, a), pt(-a, b), pt(a, -b), pt(-a, -b), pt(b, -a), pt(-b, a), pt(-b, -a)].map((p) => `$${p}$`), right);
      const helpers = a !== 0 && b !== 0;
      return mcq({
        text: 'Şekildeki $P$ noktasının koordinatları hangisidir?',
        viz: helpers
          ? { t: 'geo', pts: { P: [a, b], X: [a, 0], Y: [0, b] }, hide: ['X', 'Y'], segs: [{ s: 'XP', dash: true }, { s: 'YP', dash: true }], axes: true }
          : { t: 'geo', pts: { P: [a, b] }, axes: true },
        right,
        wrong: wrong.slice(0, 4),
        sol: [`Önce yatay eksene bak: $x = ${tex(a)}$.`, `Sonra dikey eksene bak: $y = ${tex(b)}$.`, `Nokta $${pt(a, b)}$ olur. Sıra: önce $x$, sonra $y$.`],
      });
    },
    // the quadrant of a point
    (r, lv) => {
      let text: string;
      let q: number;
      let sol: string[];
      if (lv === 1) {
        const a = r.nz(-9, 9);
        const b = r.nz(-9, 9);
        q = quad(a, b);
        text = `$${pt(a, b)}$ noktası hangi bölgededir?`;
        sol = [`$x = ${tex(a)}$ ${a > 0 ? 'pozitif: sağ taraf' : 'negatif: sol taraf'}.`, `$y = ${tex(b)}$ ${b > 0 ? 'pozitif: üst taraf' : 'negatif: alt taraf'}.`, `Bu iki tarafın kesiştiği yer: ${QUAD_TEXT[q]}.`];
      } else if (lv === 2) {
        const a = r.nz(-9, 9);
        const b = r.nz(-9, 9);
        const c = r.int(0, 2);
        const [x, y, desc] = c === 0 ? [a, -b, `$${pt(a, -b)}$`] : c === 1 ? [-a, b, `$${pt(-a, b)}$`] : [-a, -b, `$${pt(-a, -b)}$`];
        q = quad(x, y);
        text = `$${pt(a, b)}$ noktasının koordinatlarından biri ya da ikisi işaret değiştirerek ${desc} noktası olmuştur. Yeni nokta hangi bölgededir?`;
        sol = [`Yeni noktanın $x$ değeri ${x > 0 ? 'pozitif' : 'negatif'}, $y$ değeri ${y > 0 ? 'pozitif' : 'negatif'}.`, `Bölge: ${QUAD_TEXT[q]}.`];
      } else {
        const a = r.int(1, 9);
        const b = r.int(1, 9);
        const q0 = r.int(1, 4);
        const sx = q0 === 1 || q0 === 4 ? 1 : -1;
        const sy = q0 === 1 || q0 === 2 ? 1 : -1;
        const x = sx * a;
        const y = sy * b;
        const t = r.int(0, 3);
        const forms: [string, number, number][] = [['(y, x)', y, x], ['(-y, x)', -y, x], ['(y, -x)', y, -x], ['(-x, -y)', -x, -y]];
        const [name, nx, ny] = forms[t];
        q = quad(nx, ny);
        text = `$(x, y)$ noktası ${QUAD_TEXT[q0]} içindedir. $${name}$ noktası hangi bölgededir?`;
        sol = [`${QUAD_TEXT[q0]}: $x$ ${sx > 0 ? 'pozitif' : 'negatif'}, $y$ ${sy > 0 ? 'pozitif' : 'negatif'}.`, `Örnek bir nokta al: $(x, y) = ${pt(x, y)}$.`, `Yeni nokta: $${pt(nx, ny)}$. Bu nokta ${QUAD_TEXT[q]} içindedir.`];
      }
      return mcq({ text, right: QUAD_TEXT[q], wrong: QUAD_TEXT.filter((_, i) => i !== q), sol });
    },
    // distance and area from coordinates
    (r, lv) => {
      if (lv === 1) {
        const y = r.int(1, 6);
        const x1 = r.int(1, 4);
        const d = r.int(2, 6);
        const x2 = x1 + d;
        return numQ({
          text: `$A${pt(x1, y)}$ ve $B${pt(x2, y)}$ noktaları arasındaki uzaklık kaç birimdir?`,
          viz: { t: 'geo', pts: { A: [x1, y], B: [x2, y] }, segs: ['AB'], axes: true },
          ans: d,
          wrong: [x1 + x2, y, x2 - x1 + y],
          sol: ['İki noktanın $y$ değeri aynı: doğru yataydır.', `Uzaklık, $x$ değerlerinin farkıdır: $${x2} - ${x1} = ${d}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 7);
        const b = r.int(2, 7);
        const x = r.int(-5, 5);
        const horizontal = r.bool();
        const A: [number, number] = horizontal ? [-a, x] : [x, -a];
        const B: [number, number] = horizontal ? [b, x] : [x, b];
        return numQ({
          text: `$A${pt(A[0], A[1])}$ ve $B${pt(B[0], B[1])}$ noktaları arasındaki uzaklık kaç birimdir?`,
          viz: { t: 'geo', pts: { A, B }, segs: ['AB'], axes: true },
          ans: a + b,
          wrong: [Math.abs(b - a), a * b, a + b + 1],
          sol: [`Noktalar ${horizontal ? 'y' : 'x'} değeri aynı olan bir ${horizontal ? 'yatay' : 'dikey'} doğru üzerinde.`, `Biri orijinin bir yanında $${a}$ birim, öbürü öbür yanında $${b}$ birim uzakta.`, `Uzaklık: $${a} + ${b} = ${a + b}$`],
        });
      }
      const x1 = r.int(-7, -1);
      const y1 = r.int(-6, -1);
      const w = r.int(3, 9);
      const h = r.int(2, 8);
      const x2 = x1 + w;
      const y2 = y1 + h;
      return numQ({
        text: `$A${pt(x1, y1)}$ ve $C${pt(x2, y2)}$, kenarları eksenlere paralel bir $ABCD$ dikdörtgeninin karşılıklı köşeleridir. Dikdörtgenin alanı kaç birimkaredir?`,
        viz: { t: 'geo', pts: { A: [x1, y1], B: [x2, y1], C: [x2, y2], D: [x1, y2] }, polys: ['ABCD'], axes: true },
        ans: w * h,
        wrong: [w + h, 2 * (w + h), Math.abs(x1 * y1) + Math.abs(x2 * y2)],
        sol: [`Genişlik: $x$ farkı $= ${x2} - (${x1}) = ${w}$`, `Yükseklik: $y$ farkı $= ${y2} - (${y1}) = ${h}$`, `Alan: $${w} \\cdot ${h} = ${w * h}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Doğrusal ilişkiler ve grafik
const iliski: Lesson = {
  id: 'ort-dogrusal-iliski',
  goal: 'Tablodan doğrusal ilişkinin denklemini $y = mx + n$ biçiminde yazabilir, doğrunun grafiğini çizebilir ve eksenleri kestiği noktaları bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Kumbarada 5 TL var. Her hafta 2 TL ekliyorsun. Kaç hafta sonra kaç TL olur?\n\nBir sayı (hafta) değişince öbürü (para) kendiliğinden değişir. Bu ilişkiyi tabloyla, grafikle ve denklemle anlatacağız.',
      viz: { t: 'table', head: ['Hafta $x$', 'Para $y$'], rows: [['0', '5'], ['1', '7'], ['2', '9'], ['3', '11']] },
    },
    {
      k: 'explain',
      text: 'Tablodaki her satır bir noktadır: $(0, 5)$, $(1, 7)$, $(2, 9)$, $(3, 11)$. Noktaları koordinat sistemine koy.\n\nHepsi aynı doğru üzerinde çıkar. Bu yüzden ilişkiye **doğrusal** denir.',
      viz: {
        t: 'dyn',
        param: { label: 'Hafta', min: 0, max: 7, value: 3 },
        view: (v) => ({
          t: 'plot',
          x: [0, 8],
          y: [0, 22],
          fns: v > 0 ? [{ f: (x) => 2 * x + 5, tone: 'info', from: 0, to: v }] : [],
          pts: Array.from({ length: v + 1 }, (_, i) => ({ x: i, y: 2 * i + 5, tone: i === v ? ('acc' as const) : ('ok' as const), label: i === v ? `(${i}, ${2 * i + 5})` : undefined })),
          xLabel: 'hafta',
          yLabel: 'TL',
        }),
        caption: (v) => `${v}. hafta: $${2 * v + 5}$ TL, nokta $(${v}, ${2 * v + 5})$.`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: '$x$ bir artınca $y$ hep 2 artıyor. Başlangıçta $y = 5$ idi. Yani:\n\n$$y = 2x + 5$$\n\nGenel biçim: $y = mx + n$. $m$: $x$ bir artınca $y$\'nin değişimi. $n$: $x = 0$ iken $y$.',
      viz: {
        t: 'plot',
        x: [0, 3],
        y: [0, 12],
        tick: 1,
        fns: [{ f: (x) => 2 * x + 5, tone: 'info', label: 'y = 2x + 5' }],
        segs: [{ a: [0, 5], b: [1, 5], dash: true, tone: 'dim', label: '1' }, { a: [1, 5], b: [1, 7], tone: 'warn', label: '+2' }, { a: [1, 7], b: [2, 7], dash: true, tone: 'dim', label: '1' }, { a: [2, 7], b: [2, 9], tone: 'warn', label: '+2' }],
        pts: [{ x: 0, y: 5, tone: 'ok', label: 'n = 5' }],
        legend: 'br',
      },
      rule: 'Doğrusal ilişki $y = mx + n$ biçimindedir. $n$, $x = 0$ iken $y$ değeridir.',
    },
    {
      k: 'quiz',
      text: 'Tablodaki ilişkinin denklemi hangisidir?',
      viz: { t: 'table', head: ['$x$', '$y$'], rows: [['1', '5'], ['2', '8'], ['3', '11']] },
      options: ['$y = 3x + 2$', '$y = 3x + 5$', '$y = 2x + 3$', '$y = x + 8$'],
      answer: 0,
      why: '$x$ birer artınca $y$ üçer artıyor: $m = 3$. $x = 1$ için $5 = 3 \\cdot 1 + n$ olur, $n = 2$. $y = 3x + 5$ ise $x = 1$ için $8$ verir.',
    },
    {
      k: 'explain',
      text: '$n$ değişince doğru ne yapar? Sürgüyü oynat. $y = x + n$ doğrusu yukarı ya da aşağı kayar; eğimi değişmez.\n\nDoğru, y eksenini her zaman $(0, n)$ noktasında keser.',
      viz: {
        t: 'dyn',
        param: { label: '$n$', min: -3, max: 3, value: 1 },
        view: (v) => ({ t: 'plot', x: [-4, 4], y: [-6, 6], fns: [{ f: (x) => x + v, tone: 'info', label: lineTxt(1, v) }], pts: [{ x: 0, y: v, tone: 'ok', label: `(0, ${tr(v)})` }] }),
        caption: (v) => `$${v === 0 ? 'y = x' : `y = ${poly([1, v])}`}$ y eksenini $(0, ${tex(v)})$ noktasında keser.`,
        play: true,
      },
      rule: '$y = mx + n$ doğrusu y eksenini $(0, n)$ noktasında keser.',
    },
    {
      k: 'example',
      text: '$y = 2x - 4$ doğrusunun grafiğini çiz.',
      viz: { t: 'plot', x: [-1, 5], y: [-6, 6], fns: [{ f: (x) => 2 * x - 4, tone: 'info' }], pts: [{ x: 0, y: -4 }, { x: 3, y: 2 }] },
      lines: ['İki nokta bir doğru belirler. İki $x$ değeri seç.', '$x = 0$ için $y = 2 \\cdot 0 - 4 = -4$. Nokta: $(0, -4)$', '$x = 3$ için $y = 2 \\cdot 3 - 4 = 2$. Nokta: $(3, 2)$', 'İki noktayı koordinat sisteminde işaretle.', 'Noktaları bir cetvelle birleştir ve iki yana uzat.'],
    },
    {
      k: 'explain',
      text: 'Doğru eksenleri nerede keser?\n\n- y eksenini keserken $x = 0$ olur: nokta $(0, n)$.\n- x eksenini keserken $y = 0$ olur: denklemde $y$ yerine $0$ yaz.\n\nÖrnek: $y = -2x + 6$. $y = 0$ ise $2x = 6$, $x = 3$.',
      viz: { t: 'plot', x: [-1, 5], y: [-2, 8], fns: [{ f: (x) => -2 * x + 6, tone: 'info' }], pts: [{ x: 0, y: 6, label: '(0, 6)', tone: 'warn' }, { x: 3, y: 0, label: '(3, 0)', tone: 'warn' }] },
      rule: 'x eksenini kesen noktada $y = 0$, y eksenini kesen noktada $x = 0$ olur.',
    },
    {
      k: 'input',
      text: '$y = 3x - 12$ doğrusu x eksenini $(a, 0)$ noktasında kesiyor. $a$ kaçtır?',
      viz: { t: 'balance', left: '3x − 12', right: '0', tilt: 0 },
      answer: 4,
      hints: ['x ekseni üzerinde $y = 0$ olur.', '$0 = 3x - 12$ denklemini çöz.'],
      solution: '$y = 0$ yaz: $3x - 12 = 0$. Her iki tarafa 12 ekle: $3x = 12$. Böl: $x = 4$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Tablo $x = 0$ ile başlamıyorsa ilk $y$ değeri $n$ değildir.\n\n$x = 1$ için $y = 5$ ve $m = 2$ olsun. Yerine koy: $5 = 2 \\cdot 1 + n$. Buradan $n = 3$. Ama $5$ değil.',
      viz: { t: 'plot', x: [-1, 4], y: [0, 10], fns: [{ f: (x) => 2 * x + 3, tone: 'info', label: 'y = 2x + 3' }], pts: [{ x: 1, y: 5, tone: 'warn', label: 'ilk satır (1, 5)' }, { x: 0, y: 3, tone: 'ok', label: 'n = 3' }], legend: 'br' },
    },
    {
      k: 'quiz',
      text: 'Hangi nokta $y = 2x + 1$ doğrusunun üzerindedir?',
      options: ['$(2, 6)$', '$(3, 6)$', '$(1, 3)$', '$(0, 2)$'],
      answer: 2,
      why: 'Bir nokta doğru üzerindeyse koordinatları denklemi sağlar. $(1, 3)$: $2 \\cdot 1 + 1 = 3$. Öbürleri: $(2, 6)$ için $5$, $(3, 6)$ için $7$, $(0, 2)$ için $1$ çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1350 dolayı',
      who: 'Nicole Oresme',
      text: 'Oresme, değişen bir büyüklüğü çizerek gösterdi: yatayda zaman, dikeyde hız. Çizginin altındaki alanın gidilen yolu verdiğini fark etti.\n\nBu, grafiğin ve integralin erken bir habercisidir.',
      viz: { t: 'plot', x: [0, 5], y: [0, 5], fns: [{ f: (x) => x, tone: 'info', label: 'hız' }], area: { f: (x) => x, from: 0, to: 4 }, texts: [{ at: [2.8, 1], s: 'yol' }], xLabel: 'zaman', yLabel: 'hız' },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Taksimetre açılış ücreti ($n$) artı kilometre başına ücret ($m$) ile işler. Telefon tarifesi de böyledir: sabit ücret artı dakika ücreti.\n\nSabit hızla giden aracın yol-zaman grafiği de bir doğrudur.',
      viz: {
        t: 'dyn',
        param: { label: 'Yol (km)', min: 0, max: 10, value: 4 },
        view: (v) => ({
          t: 'plot',
          x: [0, 10],
          y: [0, 130],
          yTick: 20,
          fns: [{ f: (x) => 10 * x + 20, tone: 'info', label: 'ücret = 10x + 20' }],
          pts: [{ x: 0, y: 20, tone: 'ok', label: 'açılış' }, { x: v, y: 10 * v + 20, tone: 'acc', label: `${10 * v + 20} TL` }],
          segs: [{ a: [v, 0], b: [v, 10 * v + 20], dash: true, tone: 'dim' }],
          xLabel: 'km',
          yLabel: 'TL',
          legend: 'br',
        }),
        caption: (v) => `${v} km: $20 + 10 \\cdot ${v} = ${10 * v + 20}$ TL (açılış $20$ TL).`,
        play: true,
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Doğrusal ilişkinin grafiği doğrudur: $y = mx + n$.\n- y eksenini $(0, n)$ noktasında keser.\n- x eksenini bulmak için $y = 0$ yaz.\n\nKarıştırma: $n$ ilk satırın $y$ değeri değildir; $x = 0$ iken $y$ değeridir.',
    },
  ],
  gens: [
    // table → equation
    (r, lv) => {
      const m = lv === 3 ? r.nz(-5, 5) : r.int(2, lv === 1 ? 5 : 6);
      const n = lv === 1 ? r.int(1, 9) : r.nz(-9, 9);
      const xs = lv === 1 ? [0, 1, 2, 3] : lv === 2 ? [1, 2, 3, 4] : r.pick([[1, 3, 5, 7], [2, 4, 6, 8], [-1, 1, 3, 5]]);
      const right = `$y = ${poly([m, n])}$`;
      const cands = [[n, m], [m, n + m], [-m, n], [m, -n], [m + 1, n], [m, n + 1], [m * 2, n]].map((c) => `$y = ${poly(c)}$`);
      return mcq({
        text: 'Tablodaki ilişkinin denklemi hangisidir?',
        viz: { t: 'table', head: ['$x$', '$y$'], rows: xs.map((x) => [String(x), String(m * x + n)]) },
        right,
        wrong: uniq(cands, right).slice(0, 4),
        sol: [`$x$ ${xs[1] - xs[0]} artınca $y$ ${tex(m * (xs[1] - xs[0]))} artıyor: $m = ${tex(m)}$.`, `$x = ${xs[0]}$ için $${tex(m * xs[0] + n)} = ${tex(m)} \\cdot (${xs[0]}) + n$, buradan $n = ${tex(n)}$.`, `Denklem: ${right}`],
      });
    },
    // where does the line cut the axes?
    (r, lv) => {
      if (lv === 3) {
        const m = r.int(1, 4) * r.pick([-1, 1]);
        const root = r.pick([2, 4, 6]) * r.pick([-1, 1]);
        const n = -m * root;
        const area = (Math.abs(root) * Math.abs(n)) / 2;
        return numQ({
          text: `$y = ${poly([m, n])}$ doğrusu eksenleri $A$ ve $B$ noktalarında kesiyor. $O$ orijin olmak üzere $OAB$ üçgeninin alanı kaç birimkaredir?`,
          ans: area,
          wrong: [Math.abs(root * n), Math.abs(root) + Math.abs(n), Math.abs(n)],
          sol: [`$y = 0$ için $x = ${tex(root)}$. Nokta: $(${tex(root)}, 0)$.`, `$x = 0$ için $y = ${tex(n)}$. Nokta: $(0, ${tex(n)})$.`, `Dik kenarlar ${Math.abs(root)} ve ${Math.abs(n)} birim.`, `Alan: $${Math.abs(root)} \\cdot ${Math.abs(n)} \\div 2 = ${area}$`],
        });
      }
      const m = lv === 1 ? r.int(1, 4) : -r.int(1, 4);
      const root = lv === 1 ? r.int(1, 6) : r.nz(-6, 6);
      const n = -m * root;
      const askX = lv === 2 || r.bool();
      const eq = `y = ${poly([m, n])}`;
      return numQ({
        text: askX ? `$${eq}$ doğrusu x eksenini $(a, 0)$ noktasında kesiyor. $a$ kaçtır?` : `$${eq}$ doğrusu y eksenini $(0, b)$ noktasında kesiyor. $b$ kaçtır?`,
        ans: askX ? root : n,
        wrong: askX ? [n, -root, m, root + m] : [root, -n, m, n + m],
        positive: false,
        sol: askX ? ['x ekseni üzerinde $y = 0$ olur.', `$0 = ${poly([m, n])}$ denklemini çöz.`, `$x = ${tex(root)}$`] : ['y ekseni üzerinde $x = 0$ olur.', `$y = ${tex(m)} \\cdot 0 + (${tex(n)}) = ${tex(n)}$`],
      });
    },
    // use the equation
    (r, lv) => {
      if (lv === 1) {
        const m = r.int(2, 5);
        const n = r.nz(-9, 9);
        const a = r.int(2, 6);
        return numQ({
          text: `$y = ${poly([m, n])}$ doğrusu üzerindeki noktanın $x$ değeri $${a}$ ise $y$ değeri kaçtır?`,
          ans: m * a + n,
          positive: false,
          wrong: [m * (a + n), (m + n) * a, m + a + n, m * a - n],
          sol: [`$x$ yerine $${a}$ yaz: $y = ${m} \\cdot ${a} + (${tex(n)})$`, `$y = ${m * a} + (${tex(n)}) = ${m * a + n}$`],
        });
      }
      if (lv === 2) {
        const m = r.nz(-5, 5);
        const n = r.nz(-9, 9);
        const x = r.nz(-6, 6);
        const y = m * x + n;
        return numQ({
          text: `$y = ${poly([m, n])}$ doğrusu üzerindeki bir noktanın $y$ değeri $${tex(y)}$ ise $x$ değeri kaçtır?`,
          ans: x,
          positive: false,
          wrong: [y - n, y + n, -x, (y + n) / m],
          sol: [`$y$ yerine $${tex(y)}$ yaz: $${tex(y)} = ${poly([m, n])}$`, `$${tex(n)}$ terimini karşıya at: $${tex(y - n)} = ${coefOf(m)}x$`, `Her iki tarafı $${tex(m)}$ ile böl: $x = ${tex(x)}$`],
        });
      }
      const m = r.nz(-5, 5);
      const n = r.nz(-9, 9);
      const a = r.nz(-5, 5);
      const b = m * a + n;
      return numQ({
        text: `$y = ${coefOf(m)}x + n$ doğrusu $(${tex(a)}, ${tex(b)})$ noktasından geçiyor. $n$ kaçtır?`,
        ans: n,
        positive: false,
        wrong: [b + m * a, b - m, b, -n],
        sol: [`Nokta doğru üzerinde: $${tex(b)} = ${tex(m)} \\cdot (${tex(a)}) + n$`, `$${tex(b)} = ${tex(m * a)} + n$`, `$n = ${tex(b)} - (${tex(m * a)}) = ${tex(n)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Eğim
const egim: Lesson = {
  id: 'ort-egim',
  goal: 'İki noktadan geçen doğrunun eğimini hesaplayabilir, eğimin işaretini yorumlayabilir ve $y = mx + n$ içindeki $m$\'nin eğim olduğunu söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'İki rampa düşün. Biri 4 m ilerlerken 1 m yükseliyor, öbürü 4 m ilerlerken 2 m yükseliyor. İkincisi daha diktir.\n\nDikliği "biraz dik" demeden bir sayıyla söylemek istiyoruz. Bu sayıya **eğim** diyeceğiz.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [4, 0], C: [4, 1], D: [5, 0], E: [9, 0], F: [9, 2] }, noName: ['A', 'B', 'C', 'D', 'E', 'F'], polys: [{ p: 'ABC', fill: 'info' }, { p: 'DEF', fill: 'warn' }], segs: [{ s: 'AB', label: '4 m' }, { s: 'BC', label: '1 m', tone: 'info' }, { s: 'AC', tone: 'info' }, { s: 'DE', label: '4 m' }, { s: 'EF', label: '2 m', tone: 'warn' }, { s: 'DF', tone: 'warn' }] },
    },
    {
      k: 'explain',
      text: 'Eğim, yükselmenin ilerlemeye oranıdır:\n\n$$\\text{eğim} = \\frac{\\text{dikey değişim}}{\\text{yatay değişim}}$$\n\nİlk rampa: $\\frac{1}{4}$. İkinci rampa: $\\frac{2}{4} = \\frac{1}{2}$. Büyük eğim, dik rampadır.',
      viz: {
        t: 'dyn',
        param: { label: 'Yükselme (m)', min: 0, max: 4, step: 0.5, value: 1 },
        view: (v): Geo => {
          if (v === 0) return { t: 'geo', pts: { A: [0, 0], B: [4, 0] }, segs: [{ s: 'AB', label: '4 m', tone: 'info' }] };
          return { t: 'geo', pts: { A: [0, 0], B: [4, 0], C: [4, v] }, polys: [{ p: 'ABC', fill: 'acc' }], segs: [{ s: 'AB', label: '4 m', tone: 'info' }, { s: 'BC', label: `${tr(v)} m`, tone: 'warn' }], rights: ['ABC'] };
        },
        caption: (v) => (v === 0 ? 'Yükselme $0$: eğim $0$, düz yol.' : `Eğim $= \\frac{${tex(v)}}{4} = ${tex(v / 4)}$`),
        play: true,
      },
      rule: 'Eğim $m = \\dfrac{\\text{dikey değişim}}{\\text{yatay değişim}}$.',
    },
    {
      k: 'explain',
      text: 'Koordinat sisteminde iki nokta $A(x_1, y_1)$ ve $B(x_2, y_2)$ olsun. Yatay değişim $x_2 - x_1$, dikey değişim $y_2 - y_1$.\n\nAynı sırayı pay ve paydada kullan.',
      viz: { t: 'geo', pts: { A: [1, 2], B: [5, 5], C: [5, 2] }, hide: ['C'], segs: ['AB', { s: 'AC', label: 'x₂ − x₁', tone: 'info', dash: true }, { s: 'CB', label: 'y₂ − y₁', tone: 'warn', dash: true }], axes: true },
      rule: '$A(x_1, y_1)$ ve $B(x_2, y_2)$ için $m = \\dfrac{y_2 - y_1}{x_2 - x_1}$.',
    },
    {
      k: 'example',
      text: '$A(1, 2)$ ve $B(5, 8)$ noktalarından geçen doğrunun eğimi kaçtır?',
      viz: { t: 'geo', pts: { A: [1, 2], B: [5, 8], C: [5, 2] }, hide: ['C'], segs: ['AB', { s: 'AC', label: '4', dash: true }, { s: 'CB', label: '6', dash: true }], axes: true },
      lines: ['Yatay değişim: $5 - 1 = 4$', 'Dikey değişim: $8 - 2 = 6$', 'Eğim: $m = \\frac{6}{4}$', 'Sadeleştir: $m = \\frac{3}{2}$'],
    },
    {
      k: 'input',
      text: '$A(1, -1)$ ve $B(7, 2)$ noktalarından geçen doğrunun eğimini sade kesir olarak yaz.',
      viz: { t: 'geo', pts: { A: [1, -1], B: [7, 2], C: [7, -1] }, hide: ['C'], segs: ['AB', { s: 'AC', tone: 'info', dash: true }, { s: 'CB', tone: 'warn', dash: true }], axes: true },
      answer: '1/2',
      lowest: true,
      hints: ['Dikey değişim: $2 - (-1)$. Yatay değişim: $7 - 1$.', 'Dikey değişim $3$, yatay değişim $6$. $\\frac{3}{6}$ sadeleşir.'],
      solution: 'Dikey: $2 - (-1) = 3$. Yatay: $7 - 1 = 6$. $m = \\frac{3}{6} = \\frac{1}{2}$.',
    },
    {
      k: 'explain',
      text: 'Sürgüyle $m$\'yi değiştir. $y = mx$ doğrusu orijinden geçer.\n\n$m > 0$: doğru sağa gidince yükselir. $m < 0$: alçalır. $m = 0$: yatay kalır. $|m|$ büyüdükçe doğru dikleşir.',
      viz: {
        t: 'dyn',
        param: { label: '$m$', min: -3, max: 3, step: 0.5, value: 1 },
        view: (v) => ({ t: 'plot', x: [-4, 4], y: [-6, 6], fns: [{ f: (x) => v * x, tone: 'info', label: lineTxt(v, 0) }] }),
        caption: (v) => (v > 0 ? `$m = ${tex(v)}$: doğru yükseliyor.` : v < 0 ? `$m = ${tex(v)}$: doğru alçalıyor.` : '$m = 0$: doğru yatay.'),
        play: true,
      },
      rule: '$m > 0$ doğru yükselir, $m < 0$ alçalır, $m = 0$ yataydır.',
    },
    {
      k: 'explain',
      text: '$y = mx + n$ içindeki $m$ eğimdir. Neden? $x$ yerine $x + 1$ yazarsan $y$, $m$ kadar değişir: $m(x + 1) + n = mx + n + m$.\n\nYani $x$ bir artınca $y$, $m$ artar: dikey değişim $m$, yatay değişim $1$.',
      viz: { t: 'plot', x: [-1, 4], y: [-1, 9], fns: [{ f: (x) => 2 * x + 1, tone: 'info', label: 'y = 2x + 1' }], segs: [{ a: [1, 3], b: [2, 3], dash: true, label: '1' }, { a: [2, 3], b: [2, 5], dash: true, label: '2' }] },
      rule: '$y = mx + n$ doğrusunun eğimi $m$\'dir.',
    },
    {
      k: 'quiz',
      text: '$y = 5 - 2x$ doğrusunun eğimi kaçtır?',
      options: ['$5$', '$-2$', '$2$', '$-5$'],
      answer: 1,
      why: 'Denklemi $y = -2x + 5$ diye sırala. $x$\'in katsayısı $-2$. Eğim negatiftir: doğru alçalır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Yatay doğrunun dikey değişimi $0$. Eğimi $\\frac{0}{4} = 0$.\n\nDikey doğrunun yatay değişimi $0$. $\\frac{3}{0}$ olur ve $0$\'a bölme yoktur. Dikey doğrunun eğimi **tanımsızdır**.',
      viz: { t: 'geo', pts: { A: [-3, 2], B: [3, 2], C: [1, -3], D: [1, 3] }, hide: ['A', 'B', 'C', 'D'], segs: [{ s: 'AB', tone: 'info' }, { s: 'CD', tone: 'warn' }], texts: [{ at: [-2.8, 2.6], s: 'm = 0' }, { at: [1.3, -2.4], s: 'tanımsız' }], axes: true },
      rule: 'Yatay doğrunun eğimi $0$; dikey doğrunun eğimi tanımsızdır.',
    },
    {
      k: 'quiz',
      text: '$x = 3$ doğrusunun eğimi nedir?',
      viz: { t: 'geo', pts: { P: [3, -3], Q: [3, 3], E: [-2, -3], F: [5, 3] }, hide: ['P', 'Q', 'E', 'F'], lines: [{ l: 'PQ', tone: 'warn' }], texts: [{ at: [4, 2.4], s: 'x = 3', tone: 'warn' }], axes: true },
      options: ['$0$', '$3$', 'Tanımsız', '$\\frac{1}{3}$'],
      answer: 2,
      why: '$x = 3$ doğrusu dikeydir; üzerindeki her noktanın $x$ değeri $3$. Yatay değişim $0$ olduğu için eğim tanımsızdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '17. yüzyıl',
      who: 'Fermat, Descartes, Newton, Leibniz',
      text: 'Fermat ve Descartes doğruyu denklemle yazınca eğim kendiliğinden ortaya çıktı. Newton ve Leibniz, bir eğrinin her noktasındaki eğimi hesaplayan yöntemi buldu.\n\nBu yöntem **türev**dir. Lisede öğreneceksin.',
      viz: {
        t: 'dyn',
        param: { label: 'Nokta', min: -2, max: 2, step: 0.25, value: 1 },
        view: (v) => ({
          t: 'plot',
          short: true,
          x: [-3, 3],
          y: [-1, 5],
          fns: [{ f: (x) => (x * x) / 2, tone: 'info', label: 'eğri' }, { f: (x) => v * (x - v) + (v * v) / 2, tone: 'warn', label: 'teğet' }],
          pts: [{ x: v, y: (v * v) / 2, tone: 'acc' }],
          legend: 'tr',
        }),
        caption: (v) => `Bu noktada eğim $${tex(v)}$.`,
        play: true,
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Yol işaretlerindeki "%8" eğimdir: 100 m ilerlerken 8 m yükselirsin. Engelli rampası ve çatı eğimi de eğimle belirlenir.\n\nHız-zaman ve yol-zaman grafiklerinde eğim, değişimin hızıdır.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [10, 0], C: [10, 2] }, polys: [{ p: 'ABC', fill: 'acc' }], segs: [{ s: 'AB', label: '100 m', tone: 'info' }, { s: 'BC', label: '8 m', tone: 'warn' }], rights: ['ABC'], texts: [{ at: [6, 1.9], s: 'eğim 8/100 = %8' }], note: 'Şekil ölçekli değildir.' },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $m = \\frac{y_2 - y_1}{x_2 - x_1}$.\n- $y = mx + n$ içinde eğim $m$\'dir.\n- Yatay: $0$. Dikey: tanımsız.\n\nKarıştırma: eğim dikey bölü **yatay**dir; ters yazarsan sonuç ters çıkar.',
    },
  ],
  gens: [
    // slope from two points
    (r, lv) => {
      let x1: number, y1: number, dx: number, dy: number;
      if (lv === 1) {
        x1 = r.int(0, 3);
        y1 = r.int(0, 3);
        dx = r.int(1, 4);
        dy = dx * r.int(1, 4);
      } else if (lv === 2) {
        x1 = r.int(0, 3);
        y1 = r.int(0, 3);
        dx = r.int(2, 6);
        dy = r.nz(-6, 6);
      } else {
        x1 = r.int(-4, 2);
        y1 = r.int(-4, 4);
        dx = r.int(2, 7);
        dy = r.nz(-8, 8);
      }
      const x2 = x1 + dx;
      const y2 = y1 + dy;
      const swap = lv === 3 && r.bool();
      const P = swap ? [x2, y2] : [x1, y1];
      const Q = swap ? [x1, y1] : [x2, y2];
      const vx = Q[0] - P[0];
      const vy = Q[1] - P[1];
      return fracQ({
        text: `$A${pt(P[0], P[1])}$ ve $B${pt(Q[0], Q[1])}$ noktalarından geçen doğrunun eğimi kaçtır?`,
        viz: lv < 3 ? { t: 'geo', pts: { A: [P[0], P[1]], B: [Q[0], Q[1]] }, segs: ['AB'], axes: true } : undefined,
        ans: vx < 0 ? [-vy, -vx] : [vy, vx],
        wrong: [[vx, vy], [-vy, vx], [vy + vx, vx], [vy, vx + 1]].map(([n, d]) => (d < 0 ? [-n, -d] : [n, d]) as [number, number]).filter(([, d]) => d !== 0),
        sol: [`Dikey değişim: $${tex(Q[1])} - (${tex(P[1])}) = ${tex(vy)}$`, `Yatay değişim: $${tex(Q[0])} - (${tex(P[0])}) = ${tex(vx)}$`, `Eğim: $m = \\frac{${tex(vy)}}{${tex(vx)}}$, sade hâli yanıttır.`],
      });
    },
    // slope from an equation
    (r, lv) => {
      if (lv === 3) {
        const a = r.nz(-6, 6);
        const b = r.int(2, 6);
        const c = r.nz(-12, 12);
        return fracQ({
          text: `$${coefOf(a)}x + ${b}y = ${tex(c)}$ doğrusunun eğimi kaçtır?`,
          ans: [-a, b],
          wrong: [[a, b], [b, -a], [-b, a], [a + b, b], [c - a, b]],
          sol: [`$${coefOf(a)}x$ terimini karşıya at: $${b}y = ${coefOf(-a)}x ${c < 0 ? '-' : '+'} ${Math.abs(c)}$`, `Her tarafı $${b}$ ile böl: $y = \\frac{${tex(-a)}}{${b}}x ${c < 0 ? '-' : '+'} \\frac{${Math.abs(c)}}{${b}}$`, `$x$'in katsayısı eğimdir: $\\frac{${tex(-a)}}{${b}}$, sade hâli yanıttır.`],
        });
      }
      const m = lv === 1 ? r.int(2, 6) : r.nz(-6, 6);
      const n = r.nz(-9, 9);
      const swapOrder = lv === 2;
      const eq = swapOrder ? `y = ${tex(n)} ${m < 0 ? '-' : '+'} ${Math.abs(m) === 1 ? '' : Math.abs(m)}x` : `y = ${poly([m, n])}`;
      return numQ({
        text: `$${eq}$ doğrusunun eğimi kaçtır?`,
        ans: m,
        positive: false,
        wrong: [n, -m, m + n, -n],
        sol: [`Denklemi $y = mx + n$ biçiminde sırala: $y = ${poly([m, n])}$`, `$x$'in katsayısı eğimdir: $m = ${tex(m)}$`],
      });
    },
    // find an unknown ordinate from the slope
    (r, lv) => {
      const x1 = r.int(-3, 3);
      const y1 = r.int(-5, 5);
      let p: number, q: number, t: number;
      if (lv === 1) [p, q, t] = [r.int(1, 4), 1, r.int(2, 5)];
      else if (lv === 2) [p, q, t] = [-r.int(1, 5), 1, r.int(2, 6)];
      else [p, q, t] = [r.nz(-5, 5), r.pick([2, 3]), r.int(1, 3)];
      const dx = q * t;
      const dy = (p * dx) / q;
      const k = y1 + dy;
      const mTex = q === 1 ? tex(p) : `\\frac{${tex(p)}}{${q}}`;
      return numQ({
        text: `$A${pt(x1, y1)}$ ve $B(${tex(x1 + dx)}, k)$ noktalarından geçen doğrunun eğimi $${mTex}$ ise $k$ kaçtır?`,
        ans: k,
        positive: false,
        wrong: [dy, y1 - dy, y1 + dx, k + y1],
        sol: [`Yatay değişim: $${tex(x1 + dx)} - (${tex(x1)}) = ${dx}$`, `Eğim $= \\frac{k - (${tex(y1)})}{${dx}} = ${mTex}$`, `Dikey değişim: $k - (${tex(y1)}) = ${tex(dy)}$`, `$k = ${tex(y1)} + (${tex(dy)}) = ${tex(k)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- İki bilinmeyenli denklem sistemleri
const coef = (a: number) => (a === 1 ? '' : a === -1 ? '-' : tex(a));
const eq2 = (a: number, b: number, c: number) => `${coef(a)}x ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = ${tex(c)}`;
const plainLine = (m: number, n: number) => lineTxt(m, n);

const sistem: Lesson = {
  id: 'ort-denklem-sistemi',
  goal: 'İki bilinmeyenli iki denklemi yok etme ve yerine koyma yöntemiyle çözebilir, çözümü iki doğrunun kesişimi olarak yorumlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir kalem ile bir silgi toplam 5 TL. Kalem kaç TL? Bu bilgiyle bulamazsın: 1 ve 4, 2 ve 3, 3 ve 2 de olur.\n\nİkinci bilgi gerekir: kalem, silgiden 1 TL pahalı. İki bilgi birlikte tek yanıt verir.',
      viz: {
        t: 'dyn',
        param: { label: 'Kalem (TL)', min: 0.5, max: 4.5, step: 0.5, value: 1 },
        view: (v) => ({
          t: 'plot',
          short: true,
          x: [0, 6],
          y: [0, 6],
          tick: 1,
          fns: [{ f: (x) => 5 - x, tone: 'info', label: 'x + y = 5' }],
          pts: [{ x: v, y: 5 - v, tone: v === 3 ? 'ok' : 'acc' }],
          xLabel: 'kalem',
          yLabel: 'silgi',
          legend: 'tr',
        }),
        caption: (v) => `Kalem ${tr(v)} TL, silgi ${tr(5 - v)} TL: toplam 5 TL.` + (v === 3 ? ' Fark da 1 TL!' : ` Fark ${tr(2 * v - 5)} TL.`),
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'İki bilgiyi yazalım: $x + y = 5$ ve $x - y = 1$. Birlikte bir **denklem sistemi** olur.\n\nHer denklem bir doğrudur. İkisini birden sağlayan $(x, y)$ çifti, doğruların kesiştiği noktadır: $(3, 2)$. Buna sistemin **çözümü** denir.',
      viz: { t: 'plot', x: [0, 6], y: [-4, 6], fns: [{ f: (x) => 5 - x, tone: 'info', label: 'x + y = 5' }, { f: (x) => x - 1, tone: 'warn', label: 'x − y = 1' }], pts: [{ x: 3, y: 2, label: '(3, 2)', tone: 'ok' }], legend: 'bl' },
      rule: 'Denklem sisteminin çözümü, iki doğrunun kesişim noktasıdır.',
    },
    {
      k: 'quiz',
      text: 'Hangi çift $x + y = 7$ ve $x - y = 1$ denklemlerini birlikte sağlar? Çifti $(x, y)$ olarak oku.',
      options: ['$(3, 4)$', '$(5, 2)$', '$(4, 3)$', '$(6, 1)$'],
      answer: 2,
      why: '$4 + 3 = 7$ ve $4 - 3 = 1$. $(3, 4)$ farkı $-1$ yapar, $(5, 2)$ farkı $3$, $(6, 1)$ farkı $5$ yapar.',
    },
    {
      k: 'explain',
      text: 'Eşit iki şeye eşit şeyler eklersen eşitlik bozulmaz. Denklemleri taraf tarafa topla:\n\n$(x + y) + (x - y) = 5 + 1$, yani $2x = 6$.\n\n$y$ yok oldu; $x = 3$ kaldı. Buna **yok etme** yöntemi denir.',
      viz: { t: 'table', head: ['', 'Sol', 'Sağ'], rows: [['1. denklem', '$x + y$', '$5$'], ['2. denklem', '$x - y$', '$1$'], [{ s: 'Toplam', tone: 'ok' }, { s: '$2x$', tone: 'ok' }, { s: '$6$', tone: 'ok' }]] },
      rule: 'Yok etme: bir bilinmeyenin katsayıları zıt ya da eşitse denklemleri toplayarak veya çıkararak onu yok et.',
    },
    {
      k: 'example',
      text: '$2x + y = 11$ ve $x - y = 1$ sistemini çöz.',
      viz: { t: 'plot', x: [-1, 6], y: [-2, 12], fns: [{ f: (x) => 11 - 2 * x, tone: 'info', label: '2x + y = 11' }, { f: (x) => x - 1, tone: 'warn', label: 'x − y = 1' }], pts: [{ x: 4, y: 3, tone: 'ok', label: '(4, 3)' }], legend: 'tr' },
      lines: ['$y$\'nin katsayıları $+1$ ve $-1$: zıt. Topla.', '$(2x + y) + (x - y) = 11 + 1$, yani $3x = 12$', '$x = 4$', '$x - y = 1$ içinde $x$ yerine $4$ yaz: $4 - y = 1$, $y = 3$', 'Kontrol: $2 \\cdot 4 + 3 = 11$ ve $4 - 3 = 1$. İki denklem de sağlanır.'],
    },
    {
      k: 'input',
      text: '$3x + y = 14$ ve $x + y = 8$ ise $x$ kaçtır?',
      viz: { t: 'table', head: ['', 'Sol', 'Sağ'], rows: [['1. denklem', '$3x + y$', '$14$'], ['2. denklem', '$x + y$', '$8$'], [{ s: 'Fark', tone: 'warn' }, { s: '?', tone: 'warn' }, { s: '?', tone: 'warn' }]] },
      answer: 3,
      hints: ['$y$\'nin katsayıları aynı. Çıkarırsan $y$ yok olur.', '$(3x + y) - (x + y) = 14 - 8$ işlemini yap.'],
      solution: 'Çıkar: $2x = 6$, yani $x = 3$. Kontrol: $y = 8 - 3 = 5$ ve $3 \\cdot 3 + 5 = 14$.',
    },
    {
      k: 'explain',
      text: 'Başka bir yol: bir denklemde bir bilinmeyeni yalnız bırak. $y = x + 1$ ise $y$ ile $x + 1$ aynı sayıdır. Öbür denklemde $y$ yerine $x + 1$ yaz.\n\nBöylece tek bilinmeyen kalır. Buna **yerine koyma** denir.',
      viz: { t: 'table', head: ['Adım', 'Denklem'], rows: [['$y$ yalnız', '$y = x + 1$'], ['Öbür denklem', '$2x + y = 10$'], [{ s: 'Yerine koy', tone: 'ok' }, { s: '$2x + (x + 1) = 10$', tone: 'ok' }]] },
      rule: 'Yerine koyma: bir bilinmeyeni yalnız bırak, öbür denklemde yerine yaz.',
    },
    {
      k: 'example',
      text: '$y = x + 1$ ve $2x + y = 10$ sistemini çöz.',
      viz: { t: 'plot', x: [-1, 6], y: [-1, 11], fns: [{ f: (x) => x + 1, tone: 'info', label: 'y = x + 1' }, { f: (x) => 10 - 2 * x, tone: 'warn', label: '2x + y = 10' }], pts: [{ x: 3, y: 4, tone: 'ok', label: '(3, 4)' }], legend: 'tr' },
      lines: ['İkinci denklemde $y$ yerine $x + 1$ yaz: $2x + (x + 1) = 10$', 'Sadeleştir: $3x + 1 = 10$', '$3x = 9$, yani $x = 3$', '$y = x + 1 = 4$', 'Kontrol: $2 \\cdot 3 + 4 = 10$. Doğru.'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Her sistemin tek çözümü olmaz. **Paralel** doğrular hiç kesişmez: çözüm yoktur. Doğrular **çakışıksa** sonsuz çözüm vardır.\n\n$x + y = 4$ ile $x + y = 6$ aynı anda doğru olamaz: çözüm yok.',
      viz: {
        t: 'dyn',
        param: { label: 'İkinci doğru: $x + y = c$', min: 0, max: 8, step: 2, value: 6 },
        view: (v) => ({ t: 'plot', short: true, x: [-1, 8], y: [-1, 8], tick: 1, fns: [{ f: (x) => 4 - x, tone: 'info', label: 'x + y = 4' }, { f: (x) => v - x, tone: 'warn', dash: v === 4, label: `x + y = ${tr(v)}` }], legend: 'tr' }),
        caption: (v) => (v === 4 ? 'İki doğru çakışık: sonsuz çözüm.' : 'Doğrular paralel, hiç kesişmez: çözüm yok.'),
        play: true,
      },
      rule: 'Paralel doğrular: çözüm yok. Çakışan doğrular: sonsuz çözüm.',
    },
    {
      k: 'quiz',
      text: '$x + y = 4$ ve $2x + 2y = 10$ sisteminin kaç çözümü vardır?',
      options: ['Tek çözümü vardır', 'Çözümü yoktur', 'Sonsuz çözümü vardır', '$(2, 2)$ çözümdür'],
      answer: 1,
      why: 'İkinci denklemi 2\'ye böl: $x + y = 5$. Aynı anda $x + y = 4$ olamaz. Doğrular paraleldir, çözüm yoktur. $(2, 2)$ ikinci denklemi sağlamaz: $8 \\neq 10$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 200 – MS 100 arası',
      who: 'Çinli matematikçiler',
      text: '"Dokuz Bölümde Matematik Sanatı" adlı kitapta kazanç kırmızı, borç siyah çubuklarla gösterilir. Bu, negatif sayıların bilinen ilk kullanımıdır.\n\nKitap, birden çok bilinmeyenli denklemleri bir tablo üzerinde yok ederek çözer.',
      viz: { t: 'table', head: ['', '1. sütun', '2. sütun'], rows: [['$x$', { s: '1', tone: 'err' }, { s: '1', tone: 'err' }], ['$y$', { s: '1', tone: 'err' }, { s: '−1', tone: 'fg' }], ['sonuç', { s: '5', tone: 'err' }, { s: '1', tone: 'err' }]] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'İki ürünün fiyatını iki alışverişten bulmak bir denklem sistemidir. Karışım problemleri de öyle: iki çözeltiden istenen yoğunluk.\n\nHaritada konum bulan sistemler de birden çok denklemi aynı anda çözer.',
      viz: { t: 'table', head: ['', 'Simit', 'Ayran', 'TL', 'Denklem'], rows: [['1.', '2', '1', '40', { s: '$2x + y = 40$', tone: 'info' }], ['2.', '1', '1', '25', { s: '$x + y = 25$', tone: 'info' }]] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Çözüm, iki doğrunun kesişim noktasıdır.\n- Yok etme: toplayarak veya çıkararak bir bilinmeyeni yok et.\n- Yerine koyma: bir bilinmeyeni yalnız bırak, öbürüne yaz.\n\nKarıştırma: $x$\'i bulunca durma; $y$\'yi de bul ve kontrol et.',
    },
  ],
  gens: [
    // elimination
    (r, lv) => {
      if (lv === 1) {
        const y = r.int(1, 8);
        const x = y + r.int(1, 6);
        return numQ({
          text: `$x + y = ${x + y}$ ve $x - y = ${x - y}$ ise $x$ kaçtır?`,
          ans: x,
          wrong: [y, x + y, x - y, x * y],
          sol: [`Topla: $2x = ${x + y} + ${x - y} = ${2 * x}$`, `$x = ${x}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 5);
        const x = r.int(1, 7);
        const y = r.int(1, 7);
        return numQ({
          text: `$${a}x + y = ${a * x + y}$ ve $x + y = ${x + y}$ ise $y$ kaçtır?`,
          ans: y,
          wrong: [x, a * x + y - (x + y), x + y, (a * x + y - (x + y)) / (a - 1) + 1],
          sol: [`Çıkar: $${a - 1}x = ${a * x + y} - ${x + y} = ${(a - 1) * x}$`, `$x = ${x}$`, `$x + y = ${x + y}$ içinde yerine yaz: $y = ${x + y} - ${x} = ${y}$`],
        });
      }
      let a1 = 0, b1 = 0, a2 = 0, b2 = 0;
      do {
        a1 = r.nz(-4, 4);
        b1 = r.nz(-4, 4);
        a2 = r.nz(-4, 4);
        b2 = r.nz(-4, 4);
      } while (a1 * b2 - a2 * b1 === 0);
      const x = r.nz(-5, 5);
      const y = r.nz(-5, 5);
      const c1 = a1 * x + b1 * y;
      const c2 = a2 * x + b2 * y;
      const ask = r.pick(['sum', 'diff', 'prod'] as const);
      const val = { sum: x + y, diff: x - y, prod: x * y };
      const name = { sum: 'x + y', diff: 'x - y', prod: 'x \\cdot y' };
      const others = [x, y, ...(['sum', 'diff', 'prod'] as const).filter((k) => k !== ask).map((k) => val[k])];
      return numQ({
        text: `$${eq2(a1, b1, c1)}$ ve $${eq2(a2, b2, c2)}$ ise $${name[ask]}$ kaçtır?`,
        ans: val[ask],
        positive: false,
        wrong: others,
        sol: [`$y$'yi yok etmek için denklemleri uygun sayılarla çarp, sonra topla veya çıkar.`, `Çözüm: $x = ${tex(x)}$ ve $y = ${tex(y)}$.`, `Kontrol: $${a1} \\cdot (${tex(x)}) + (${b1}) \\cdot (${tex(y)}) = ${tex(c1)}$`, `İstenen: $${name[ask]} = ${tex(val[ask])}$`],
      });
    },
    // shop problem
    (r, lv) => {
      const [a, abl, b] = r.pick([
        ['kalem', 'kalemden', 'defter'],
        ['simit', 'simitten', 'ayran'],
        ['elma', 'elmadan', 'armut'],
      ]);
      const p = r.int(2, 9);
      const q = r.int(2, 9);
      if (lv === 1) {
        const d = r.int(1, 4);
        const pp = p;
        const qq = pp + d;
        return numQ({
          text: `Bir ${a} ile bir ${b} birlikte ${pp + qq} TL. ${b[0].toUpperCase() + b.slice(1)}, ${abl} ${d} TL pahalı. ${b[0].toUpperCase() + b.slice(1)} kaç TL?`,
          ans: qq,
          unit: 'TL',
          wrong: [pp, pp + qq, d, qq + 1],
          sol: [`$x$: ${a}, $y$: ${b}. $x + y = ${pp + qq}$ ve $y = x + ${d}$.`, `Yerine koy: $2x + ${d} = ${pp + qq}$, $x = ${pp}$.`, `$y = ${pp} + ${d} = ${qq}$ TL.`],
        });
      }
      if (lv === 2) {
        const k = r.int(2, 4);
        return numQ({
          text: `${k} ${a} ile 1 ${b} ${k * p + q} TL, 1 ${a} ile 1 ${b} ${p + q} TL. ${b[0].toUpperCase() + b.slice(1)} kaç TL?`,
          ans: q,
          unit: 'TL',
          wrong: [p, p + q, (k - 1) * p, k * p + q - (p + q)],
          sol: [`$${k}x + y = ${k * p + q}$ ve $x + y = ${p + q}$.`, `Çıkar: $${k - 1}x = ${(k - 1) * p}$, $x = ${p}$.`, `$y = ${p + q} - ${p} = ${q}$ TL.`],
        });
      }
      const c1 = 3 * p + 2 * q;
      const c2 = 2 * p + 3 * q;
      return numQ({
        text: `3 ${a} ile 2 ${b} ${c1} TL, 2 ${a} ile 3 ${b} ${c2} TL. 1 ${a} ile 1 ${b} birlikte kaç TL?`,
        ans: p + q,
        unit: 'TL',
        wrong: [p, q, c1 - c2, c1 + c2],
        sol: [`$3x + 2y = ${c1}$ ve $2x + 3y = ${c2}$.`, `Topla: $5x + 5y = ${c1 + c2}$.`, `5'e böl: $x + y = ${p + q}$ TL.`],
      });
    },
    // intersection of two lines
    (r, lv) => {
      if (lv === 3) {
        const x0 = r.nz(-5, 5);
        const y0 = r.nz(-5, 5);
        const m1 = r.nz(-4, 4);
        const m2 = r.pick([-4, -3, -2, -1, 1, 2, 3, 4].filter((m) => m !== m1));
        const n1 = y0 - m1 * x0;
        const n2 = y0 - m2 * x0;
        return numQ({
          text: `$y = ${poly([m1, n1])}$ ve $y = ${poly([m2, n2])}$ doğruları $(a, b)$ noktasında kesişiyor. $a + b$ kaçtır?`,
          ans: x0 + y0,
          positive: false,
          wrong: [x0, y0, x0 - y0, x0 * y0],
          sol: ['Kesişimde iki $y$ eşit: ' + `$${poly([m1, n1])} = ${poly([m2, n2])}$`, `$x$'li terimleri bir yana topla: $${coefOf(m1 - m2)}x = ${tex(n2 - n1)}$, yani $a = ${tex(x0)}$.`, `İlk denklemde yerine yaz: $b = ${tex(m1 * x0)} ${n1 < 0 ? '-' : '+'} ${Math.abs(n1)} = ${tex(y0)}$`, `$a + b = ${tex(x0 + y0)}$`],
        });
      }
      const x0 = lv === 1 ? r.int(1, 4) : r.nz(-3, 3);
      const y0 = lv === 1 ? r.int(1, 4) : r.nz(-3, 3);
      const pool = [-2, -1, 1, 2];
      const m1 = r.pick(pool);
      const m2 = r.pick(pool.filter((m) => m !== m1));
      const n1 = y0 - m1 * x0;
      const n2 = y0 - m2 * x0;
      const askX = lv === 1;
      return numQ({
        text: `Grafikte iki doğru kesişiyor. Kesişim noktasının ${askX ? 'x' : 'y'} koordinatı kaçtır?`,
        viz: { t: 'plot', x: [-6, 6], y: [-8, 8], fns: [{ f: (x) => m1 * x + n1, tone: 'info', label: plainLine(m1, n1) }, { f: (x) => m2 * x + n2, tone: 'warn', label: plainLine(m2, n2) }] },
        ans: askX ? x0 : y0,
        positive: false,
        wrong: askX ? [y0, n1, n2, x0 + y0] : [x0, n1, n2, x0 + y0],
        sol: ['Kesişimde iki $y$ eşit: ' + `$${poly([m1, n1])} = ${poly([m2, n2])}$`, `Çözünce $x = ${tex(x0)}$ bulunur.`, `$y = ${tex(m1 * x0)} ${n1 < 0 ? '-' : '+'} ${Math.abs(n1)} = ${tex(y0)}$`, `İstenen: ${askX ? `$${tex(x0)}$` : `$${tex(y0)}$`}`],
      });
    },
  ],
};

export default [koordinat, iliski, egim, sistem] satisfies Lesson[];
