// Üniversite · Çok değişkenli analiz
import type { Lesson, Plot } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** a monomial body: x^m y^n */
function body(m: number, n: number): string {
  const px = m === 0 ? '' : m === 1 ? 'x' : `x^{${m}}`;
  const py = n === 0 ? '' : n === 1 ? 'y' : `y^{${n}}`;
  return px + py;
}

/** a sum of terms [coefficient, body] in LaTeX */
function sum(terms: [number, string][]): string {
  let out = '';
  for (const [c, b] of terms) {
    if (c === 0) continue;
    const a = Math.abs(c);
    const coef = b && a === 1 ? '' : tex(a);
    if (!out) out = `${c < 0 ? '-' : ''}${coef}${b}`;
    else out += ` ${c < 0 ? '-' : '+'} ${coef}${b}`;
  }
  return out || '0';
}

/** a number in parentheses when it is negative */
const p = (x: number) => (x < 0 ? `(${tex(x)})` : tex(x));

/** a number to a power for a substitution line: '' for power 0 */
const pw = (x: number, e: number) => (e === 0 ? '' : e === 1 ? p(x) : `${p(x)}^{${e}}`);

/** wrong options that differ from the right one and from each other, filled from `pad` up to 4 */
function four(right: string, cands: string[], pad: string[] = []): string[] {
  const seen = new Set<string>([right]);
  const out: string[] = [];
  for (const c of [...cands, ...pad]) {
    if (out.length >= 4) break;
    if (seen.has(c)) continue;
    seen.add(c);
    out.push(c);
  }
  return out;
}

/** a picture of a vector field: a grid of arrows that show the direction of F */
const flow = (F: (x: number, y: number) => P2, more: Partial<Plot> = {}): Plot => ({ t: 'plot', x: [-3, 3], y: [-2.15, 2.15], equal: true, tick: 1, field: { f: F, n: 11, tone: 'acc' }, ...more });

type P2 = [number, number];
const TAU = 2 * Math.PI;
const RAD = Math.PI / 180;
/** a circle or an axis-aligned ellipse as a parametric curve (t from 0 to TAU) */
const ell =
  (rx: number, ry = rx, cx = 0, cy = 0) =>
  (t: number): P2 => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
/** two decimals */
const r2 = (x: number) => Math.round(x * 100) / 100;

// ---------------------------------------------------------------- İki değişkenli fonksiyonlar ve yüzeyler
const cokDegiskenli: Lesson = {
  id: 'uni-cok-degiskenli',
  goal: 'İki değişkenli bir fonksiyonu değerlendirebilir, tanım kümesini bulabilir, yüzeyi kesitleri ve seviye eğrileriyle okuyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir dağın yüksekliği tek bir sayıya bağlı değildir. Doğuya ne kadar gittiğine ve kuzeye ne kadar gittiğine bağlıdır.\n\nTek değişkenli $y = f(x)$ bu durumu anlatamaz. İki girdi alan bir fonksiyon gerekir.',
      viz: {
        t: 'plot',
        x: [-4.6, 4.6],
        y: [-3.3, 3.3],
        equal: true,
        curves: [
          { p: ell(3), t: [0, TAU], tone: 'info', label: 'z = 0' },
          { p: ell(2), t: [0, TAU], tone: 'ok', label: 'z = 5' },
          { p: ell(1), t: [0, TAU], tone: 'acc', label: 'z = 8' },
        ],
        pts: [{ x: 0, y: 0, label: 'tepe', tone: 'acc' }],
        xLabel: 'doğu',
        yLabel: 'kuzey',
      },
    },
    {
      k: 'explain',
      text: '$\\mathbb{R}^2$ ("R iki" diye okunur), bütün $(x, y)$ sıralı ikililerinin kümesidir: düzlem.\n\n$D \\subseteq \\mathbb{R}^2$ olsun. $D$\'deki her $(x, y)$ ikilisine tek bir $z = f(x, y)$ sayısı eşleyen kurala **iki değişkenli fonksiyon** denir. $D$ onun **tanım kümesi**dir.',
      rule: 'İki değişkenli fonksiyon: $f: D \\to \\mathbb{R}$, $D \\subseteq \\mathbb{R}^2$. Her $(x, y)$ için tek bir $z = f(x, y)$.',
      // an arrow diagram: three points of the plane and their values for f = x + y
      viz: {
        t: 'geo',
        pts: { A: [0, 2.2], B: [0, 0], C: [0, -2.2], K: [6, 2.2], L: [6, 0], M: [6, -2.2], D: [-1, 0], R: [6.6, 0] },
        ellipses: [
          { c: 'D', rx: 2.4, ry: 3.6, tone: 'info', fill: 'info' },
          { c: 'R', rx: 1.6, ry: 3.6, tone: 'acc', fill: 'acc' },
        ],
        segs: [
          { s: 'AK', arrow: true, tone: 'dim' },
          { s: 'BL', arrow: true, tone: 'dim' },
          { s: 'CM', arrow: true, tone: 'dim' },
        ],
        texts: [
          { at: [-1.2, 2.2], s: '(1, 2)' },
          { at: [-1.2, 0], s: '(0, 0)' },
          { at: [-1.3, -2.2], s: '(2, −1)' },
          { at: [6.8, 2.2], s: '3' },
          { at: [6.8, 0], s: '0' },
          { at: [6.8, -2.2], s: '1' },
          { at: [-1, 4.3], s: 'D (düzlem)', tone: 'info' },
          { at: [6.6, 4.3], s: 'ℝ (sayılar)', tone: 'acc' },
          { at: [3.2, 3], s: 'f(x, y) = x + y', tone: 'dim' },
        ],
        hide: ['A', 'B', 'C', 'K', 'L', 'M', 'D', 'R'],
      },
    },
    {
      k: 'quiz',
      text: '$f(x, y) = x^2y - 3y$ ise $f(2, -1)$ kaçtır?',
      options: ['$-4$', '$-7$', '$-1$', '$7$', '$1$'],
      answer: 2,
      why: '$f(2, -1) = 4 \\cdot (-1) - 3 \\cdot (-1) = -4 + 3 = -1$. $-4$, $x$ ile $y$ yer değiştirince çıkar. $-7$, $-3y$ teriminde işaret hatasıdır.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-2, 2],
        equal: true,
        segs: [
          { a: [2, 0], b: [2, -1], dash: true, tone: 'dim' },
          { a: [0, -1], b: [2, -1], dash: true, tone: 'dim' },
        ],
        pts: [{ x: 2, y: -1, label: 'f(2, −1) = ?', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      text: '$f$\'nin **grafiği** $\\{(x, y, f(x, y))\\}$ kümesidir: uzayda bir **yüzey**.\n\nYüzeyi görmek için onu dilimle. $y$\'yi bir $y_0$ değerinde sabit tut: $z = f(x, y_0)$ tek değişkenli bir eğridir. Buna **kesit** denir. Sürgüyle $y_0$\'ı değiştir: $z = 9 - x^2 - y^2$ yüzeyinin kesitleri.',
      viz: {
        t: 'dyn',
        param: { label: 'y₀', min: -3, max: 3, step: 0.5, value: 0 },
        play: true,
        view: (y0) => ({
          t: 'plot',
          x: [-3.5, 3.5],
          y: [-4, 10],
          fns: [{ f: (x) => 9 - y0 * y0 - x * x, label: 'z = f(x, y₀)', tone: 'acc' }],
          pts: [{ x: 0, y: 9 - y0 * y0, label: tex(9 - y0 * y0), tone: 'acc' }],
          yLabel: 'z',
        }),
        caption: (y0) => `$y_0 = ${tex(y0)}$: kesit $z = ${tex(9 - y0 * y0)} - x^2$. Tepe noktası $${tex(9 - y0 * y0)}$ yüksekliğinde.`,
      },
    },
    {
      k: 'explain',
      text: 'Yüzeyi yatay dilimle de kesebilirsin. $f(x, y) = c$ eşitliğini sağlayan noktalar düzlemde bir eğri çizer. Buna **seviye eğrisi** (eş yükselti eğrisi) denir.\n\nGrafikte $f(x, y) = xy$ için $c = 1$ ve $c = 4$ seviye eğrileri var: hiperboller.',
      rule: 'Seviye eğrisi: $\\{(x, y) : f(x, y) = c\\}$. Yüzeyi $z = c$ yüksekliğinde yatay kesince görünen eğrinin düzleme izdüşümüdür.',
      viz: {
        t: 'plot',
        x: [-4, 4],
        y: [-4, 4],
        fns: [
          { f: (x) => 1 / x, from: 0.2, to: 4, tone: 'info', label: 'xy = 1' },
          { f: (x) => 1 / x, from: -4, to: -0.2, tone: 'info' },
          { f: (x) => 4 / x, from: 0.9, to: 4, tone: 'acc', label: 'xy = 4' },
          { f: (x) => 4 / x, from: -4, to: -0.9, tone: 'acc' },
        ],
      },
    },
    {
      k: 'example',
      text: '$f(x, y) = 9 - x^2 - y^2$ için seviye eğrilerini bul.',
      // the section y = 0 of the surface: the level z = c cuts it at x = ±√(9 − c)
      viz: {
        t: 'plot',
        x: [-3.6, 3.6],
        y: [-1.5, 10.5],
        fns: [{ f: (x) => 9 - x * x, label: 'kesit: z = 9 − x²', tone: 'fg' }],
        segs: [
          { a: [-1, 8], b: [1, 8], tone: 'acc', label: 'c = 8: r = 1' },
          { a: [-2, 5], b: [2, 5], tone: 'ok', label: 'c = 5: r = 2' },
          { a: [-3, 0], b: [3, 0], tone: 'info', label: 'c = 0: r = 3' },
        ],
        yLabel: 'z',
      },
      lines: [
        '$f(x, y) = c$ yaz: $9 - x^2 - y^2 = c$',
        'Düzenle: $x^2 + y^2 = 9 - c$',
        '$c < 9$ ise bu, merkezi orijin ve yarıçapı $\\sqrt{9 - c}$ olan çemberdir.',
        '$c = 0, 5, 8$ için yarıçap $3, 2, 1$.',
        '$c = 9$: tek nokta, $(0, 0)$: dağın tepesi. $c > 9$: boş küme.',
        'İlk adımdaki harita bu çemberlerdir. Çember küçüldükçe yükseklik artar.',
      ],
    },
    {
      k: 'input',
      text: '$f(x, y) = \\sqrt{25 - x^2 - y^2}$ yarım küre yüzeyidir. $f(x, y) = 3$ seviye eğrisi bir çemberdir. Yarıçapı kaçtır?',
      answer: 4,
      // the section y = 0 of the half sphere: a 3-4-5 triangle, the asked side is not written
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [-5, 0], B: [5, 0], C: [0, 3], P: [4, 3], Q: [-4, 3] },
        arcs: [{ c: 'O', from: 'B', to: 'A', tone: 'acc' }],
        segs: ['AB', { s: 'QC', dash: true, tone: 'info' }, { s: 'CP', label: 'r = ?', tone: 'warn' }, { s: 'OC', label: '3', tone: 'ok' }, { s: 'OP', label: '5', tone: 'ok' }],
        rights: ['OCP'],
        texts: [{ at: [-2.6, 3.6], s: 'z = 3', tone: 'info' }],
        hide: ['A', 'B', 'C', 'P', 'Q'],
      },
      hints: ['İki tarafın karesini al: $25 - x^2 - y^2 = 9$', '$x^2 + y^2 = r^2$ biçimine getir.'],
      solution: '$25 - x^2 - y^2 = 9$, yani $x^2 + y^2 = 16$. Yarıçap $4$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'İki seviye eğrisi kesişmez: bir nokta aynı anda iki farklı yükseklikte olamaz.\n\nEğriler eşit $c$ aralıklarıyla çizildiyse, **sık** eğriler yüzeyin **dik** olduğunu gösterir. Seyrek eğriler yamacın yatık olduğunu söyler. Eğrinin büyüklüğü yüksekliği değil, eğrinin üstündeki $c$ değeri söyler.',
      // z = x² + y² for c = 1 … 6: the radii are √c, so the circles get closer where the bowl is steeper
      viz: {
        t: 'plot',
        x: [-3.9, 3.9],
        y: [-2.8, 2.8],
        equal: true,
        curves: [1, 2, 3, 4, 5, 6].map((c) => ({ p: ell(Math.sqrt(c)), t: [0, TAU] as P2, tone: 'info' as const, ...(c === 1 ? { label: 'x² + y² = 1, 2, …, 6' } : {}) })),
        pts: [
          { x: 0, y: 0, label: 'seyrek: yatık', tone: 'ok' },
          { x: 1.66, y: -1.66, label: 'sık: dik', tone: 'warn' },
        ],
      },
    },
    {
      k: 'quiz',
      text: '$f(x, y) = \\ln(x - y)$ fonksiyonunun tanım kümesi hangisidir?',
      options: ['Bütün düzlem', '$y = x$ doğrusunun üstü (doğru hariç)', '$y = x$ doğrusu ve altı', '$y = x$ doğrusunun altı (doğru hariç)', 'Yalnız $x > 0$ ve $y > 0$ bölgesi'],
      answer: 3,
      why: '$\\ln$ yalnız pozitif sayılarda tanımlı: $x - y > 0$, yani $y < x$. Bu, $y = x$ doğrusunun altındaki açık yarı düzlemdir. Eşitlik durumunda $\\ln 0$ tanımsızdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1701',
      who: 'Edmond Halley',
      text: 'Halley, Atlas Okyanusu\'nda pusulanın gerçek kuzeyden sapmasını ölçtü. Sapması eşit olan noktaları eğrilerle birleştirdi.\n\nBu, "eşit değer eğrileri" kullanan ilk basılı haritalardan biridir. Yükseklik eğrili haritalar sonradan yaygınlaştı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Topografik haritalardaki eş yükselti eğrileri, yükseklik fonksiyonunun seviye eğrileridir.\n- Hava durumu haritasındaki **izobar**lar, basıncın seviye eğrileridir.\n- Makine öğrenmesinde iki ağırlığa bağlı hata fonksiyonu bir yüzeydir. Eğitim, bu yüzeyin çukurunu arar.',
      // a sketch of a contour map: the curves are close on the east side (steep) and far apart on the west side
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [0.6, 0], C: [1.2, 0], D: [1.7, 0] },
        ellipses: [
          { c: 'A', rx: 4, ry: 3, tone: 'info' },
          { c: 'B', rx: 2.9, ry: 2.1, tone: 'info' },
          { c: 'C', rx: 1.8, ry: 1.2, tone: 'info' },
          { c: 'D', rx: 0.7, ry: 0.45, tone: 'info', fill: 'info' },
        ],
        texts: [
          { at: [0, -3], s: '100 m', tone: 'info' },
          { at: [0.6, -2.1], s: '200 m', tone: 'info' },
          { at: [1.2, -1.2], s: '300 m', tone: 'info' },
          { at: [-1.45, 0.3], s: 'yatık', tone: 'ok' },
          { at: [4.7, 0], s: 'dik', tone: 'warn' },
        ],
        hide: ['A', 'B', 'C', 'D'],
        note: 'Eş yükselti eğrileri (taslak harita)',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $z = f(x, y)$: her noktaya bir sayı. Grafiği bir yüzeydir.\n- Kesit: bir değişkeni sabit tut, eğri elde et.\n- Seviye eğrisi: $f(x, y) = c$.\n\nKarıştırma: **kesit** dikey dilimdir ($y = y_0$), **seviye eğrisi** yatay dilimdir ($z = c$).',
      viz: {
        t: 'table',
        head: ['', 'Kesit', 'Seviye eğrisi'],
        rows: [
          ['Dilim', 'dikey', 'yatay'],
          ['Sabit tutulan', '$y = y_0$', '$z = c$'],
          ['$9 - x^2 - y^2$ için', 'parabol', 'çember'],
        ],
      },
    },
  ],
  gens: [
    // evaluate f at a point
    (r, lv) => {
      const x = r.nz(-3, 3);
      let y = r.nz(-3, 3);
      if (y === x) y = -y;
      let terms: [number, number, number][];
      if (lv === 1) terms = [[r.nz(-5, 5), 1, 0], [r.nz(-5, 5), 0, 1], [r.int(-9, 9), 0, 0]];
      else if (lv === 2) terms = [[r.nz(-3, 3), 2, 1], [r.nz(-4, 4), 1, 1], [r.nz(-5, 5), 0, 1]];
      else terms = [[r.nz(-3, 3), 2, 1], [r.nz(-3, 3), 1, 2], [r.nz(-4, 4), 0, 2]];
      const ev = (a: number, b: number) => terms.reduce((s, [c, m, n]) => s + c * a ** m * b ** n, 0);
      const ans = ev(x, y);
      const tx = sum(terms.map(([c, m, n]) => [c, body(m, n)]));
      return numQ({
        text: `$f(x, y) = ${tx}$ ise $f(${tex(x)}, ${tex(y)})$ kaçtır?`,
        ans,
        wrong: [ev(y, x), ev(-x, y), ev(x, -y), -ans],
        sol: [`$x = ${tex(x)}$ ve $y = ${tex(y)}$ yaz.`, ...terms.map(([c, m, n]) => `$${[tex(c), pw(x, m), pw(y, n)].filter(Boolean).join(' \\cdot ')} = ${tex(c * x ** m * y ** n)}$`), `Topla: $f(${tex(x)}, ${tex(y)}) = ${tex(ans)}$`],
      });
    },
    // the radius of a level curve
    (r, lv) => {
      if (lv === 1) {
        const rad = r.int(2, 9);
        return numQ({
          text: `$f(x, y) = x^2 + y^2$ için $f(x, y) = ${rad * rad}$ seviye eğrisi bir çemberdir. Yarıçapı kaçtır?`,
          ans: rad,
          wrong: [rad * rad, 2 * rad, rad * rad / 2, rad + 1],
          sol: [`$x^2 + y^2 = ${rad * rad}$`, `Yarıçap: $\\sqrt{${rad * rad}} = ${rad}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 5);
        const d = r.int(-6, 6);
        const rad = r.int(1, 4);
        const c = a * rad * rad + d;
        return numQ({
          text: `$f(x, y) = ${a}(x^2 + y^2) ${d < 0 ? '-' : '+'} ${Math.abs(d)}$ için $f(x, y) = ${c}$ seviye eğrisinin yarıçapı kaçtır?`,
          ans: rad,
          wrong: [rad * rad, a * rad, c - d, Math.round(Math.sqrt(Math.abs(c)))],
          sol: [`$${a}(x^2 + y^2) = ${c} ${d < 0 ? '+' : '-'} ${Math.abs(d)} = ${c - d}$`, `$x^2 + y^2 = ${(c - d) / a}$`, `Yarıçap: $${rad}$`],
        });
      }
      const [a, b, R] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]] as const);
      const [rad, c] = r.bool() ? [a, b] : [b, a];
      return numQ({
        text: `$f(x, y) = \\sqrt{${R * R} - x^2 - y^2}$ için $f(x, y) = ${c}$ seviye eğrisinin yarıçapı kaçtır?`,
        ans: rad,
        wrong: [R - c, c, Math.round(Math.sqrt(R * R - c)), rad * rad],
        sol: [`İki tarafın karesini al: $${R * R} - x^2 - y^2 = ${c * c}$`, `$x^2 + y^2 = ${R * R - c * c}$`, `Yarıçap: $\\sqrt{${R * R - c * c}} = ${rad}$`],
      });
    },
    // the shape of the level curves
    (r, lv) => {
      const SH = ['Çember', 'Elips (çember değil)', 'Hiperbol', 'Doğru', 'Parabol'];
      const a = r.int(2, 6);
      const b = r.int(1, 7);
      const kind = r.int(0, 4);
      const sx = lv === 3 ? `(x ${r.bool() ? '-' : '+'} ${b})` : 'x';
      const sy = lv === 3 ? `(y ${r.bool() ? '-' : '+'} ${r.int(1, 5)})` : 'y';
      const fx = [
        `${a}${sx}^2 + ${a}${sy}^2`,
        lv === 1 ? `${sx}^2 + ${a * a}${sy}^2` : `${a}${sx}^2 + ${a + b}${sy}^2`,
        lv === 1 ? `${sx}^2 - ${sy}^2` : `${a}${sx}^2 - ${b}${sy}^2`,
        `${a}${sx} ${lv === 1 ? '+' : '-'} ${b}${sy}`,
        `${sy} - ${a}${sx}^2`,
      ][kind];
      const why = [
        'Kareli terimlerin katsayıları eşit ve aynı işaretli: $x^2 + y^2 = k$ biçimi.',
        'Kareli terimler aynı işaretli ama katsayıları farklı: elips.',
        'Kareli terimler zıt işaretli: hiperbol.',
        'İki değişken de birinci dereceden: $ax + by = k$ bir doğrudur.',
        'Yalnız bir değişken kareli: $y = ax^2 + k$ bir paraboldür.',
      ][kind];
      return mcq({
        text: `$f(x, y) = ${fx}$ fonksiyonunun $f(x, y) = c$ seviye eğrileri (eğri boş ya da tek nokta olmadığında) hangi eğrilerdir?`,
        right: SH[kind],
        wrong: SH.filter((_, i) => i !== kind),
        sol: [`$f(x, y) = c$ eşitliğini yaz: $${fx} = c$`, why, `Yanıt: ${SH[kind]}.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Kısmi türev
const kismiTurev: Lesson = {
  id: 'uni-kismi-turev',
  goal: 'Bir değişkeni sabit tutarak kısmi türev alabilir, ikinci kısmi türevleri hesaplayabilir ve karışık türevlerin eşitliğini açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir metal levhanın sıcaklığı konuma bağlı: $T(x, y)$.\n\nDoğuya küçük bir adım atarsan sıcaklık ne hızla değişir? Kuzeye atarsan? İki farklı yön, iki farklı değişim hızı. Tek bir türev yetmez.\n\nTahtada kuzey adımı $6^\\circ$, doğu adımı $3^\\circ$ soğutur.',
      // T = 40 − x² − 2y²: P(1, 1) is on T = 37, (2, 1) on T = 34, (1, 2) on T = 31
      viz: {
        t: 'plot',
        x: [-3.3, 3.3],
        y: [-2.37, 2.37],
        equal: true,
        tick: 1,
        curves: [
          { p: ell(Math.sqrt(3), Math.sqrt(1.5)), t: [0, TAU], tone: 'info', label: 'T = 37°, 34°, 31° (içten dışa)' },
          { p: ell(Math.sqrt(6), Math.sqrt(3)), t: [0, TAU], tone: 'info' },
          { p: ell(3, Math.sqrt(4.5)), t: [0, TAU], tone: 'info' },
        ],
        segs: [
          { a: [1, 1], b: [2, 1], arrow: true, tone: 'acc', label: 'doğu' },
          { a: [1, 1], b: [1, 2], arrow: true, tone: 'vio', label: 'kuzey' },
        ],
        pts: [{ x: 1, y: 1, tone: 'fg' }],
      },
    },
    {
      k: 'explain',
      text: '$y$\'yi $b$ değerinde sabit tut. $g(x) = f(x, b)$ tek değişkenli bir fonksiyondur. Onun $a$\'daki türevine $f$\'nin $x$\'e göre **kısmi türevi** denir.\n\n$\\partial$ işareti "kısmi" ya da "del" diye okunur. Kısa yazım: $f_x$.\n\nSürgü: $f = x^2y$, $(a, b) = (1, 1)$. $h$\'yi küçült.',
      rule: '$\\frac{\\partial f}{\\partial x}(a, b) = \\lim_{h \\to 0} \\frac{f(a + h, b) - f(a, b)}{h}$. Hesaplarken $y$\'yi sabit say, $x$\'e göre türev al.',
      viz: {
        t: 'dyn',
        param: { label: 'h', min: 0.1, max: 1.5, step: 0.1, value: 1 },
        view: (h) => ({
          t: 'plot',
          x: [-0.5, 3],
          y: [-1, 7],
          fns: [
            { f: (x) => x * x, label: 'z = f(x, 1) = x²', tone: 'acc' },
            { f: (x) => 1 + (2 + h) * (x - 1), label: 'kiriş', tone: 'info', dash: true },
          ],
          pts: [
            { x: 1, y: 1, tone: 'acc' },
            { x: 1 + h, y: (1 + h) ** 2, tone: 'info' },
          ],
          yLabel: 'z',
        }),
        caption: (h) => `$h = ${tex(h)}$: $\\frac{f(1 + h, 1) - f(1, 1)}{h} = ${tex(r2(2 + h))}$. $h \\to 0$ iken $f_x(1, 1) = 2$.`,
      },
    },
    {
      k: 'explain',
      text: 'Geometrik anlam: $f(x, y) = x^2y$ yüzeyini $y = y_0$ düzlemiyle kes. Kesit eğrisi $z = y_0x^2$ olur. $x = 1$\'deki teğetin eğimi $f_x(1, y_0)$\'dır.\n\nSürgüyle $y_0$\'ı değiştir. Eğim de değişir: kısmi türev, sabit tuttuğun değere bağlıdır.',
      viz: {
        t: 'dyn',
        param: { label: 'y₀', min: -2, max: 2, step: 0.5, value: 1 },
        view: (y0) => ({
          t: 'plot',
          x: [-2.5, 2.5],
          y: [-6, 6],
          fns: [
            { f: (x) => y0 * x * x, label: 'z = y₀x²', tone: 'acc' },
            { f: (x) => y0 + 2 * y0 * (x - 1), label: 'teğet', tone: 'info', dash: true },
          ],
          pts: [{ x: 1, y: y0, tone: 'info' }],
          yLabel: 'z',
        }),
        caption: (y0) => `$y_0 = ${tex(y0)}$: $f_x(1, y_0) = 2 \\cdot 1 \\cdot y_0 = ${tex(2 * y0)}$`,
      },
    },
    {
      k: 'example',
      text: '$f(x, y) = x^3y^2 + 4xy$ için $f_x$ ve $f_y$\'yi bul. Sonra $(1, 2)$ noktasında hesapla.',
      // the two sections through (1, 2): t is the distance walked from the point
      viz: {
        t: 'plot',
        x: [-0.6, 0.6],
        y: [0, 26],
        fns: [
          { f: (t) => 4 * (1 + t) ** 3 + 8 * (1 + t), label: 'x yönü: f(1 + t, 2)', tone: 'acc' },
          { f: (t) => (2 + t) ** 2 + 4 * (2 + t), label: 'y yönü: f(1, 2 + t)', tone: 'vio' },
        ],
        pts: [{ x: 0, y: 12, label: 'f(1, 2) = 12', tone: 'fg' }],
        xLabel: 't',
        yLabel: 'z',
      },
      lines: [
        '$f_x$: $y$ sabit. $x^3y^2$ terimi $3x^2y^2$ olur, $4xy$ terimi $4y$ olur.',
        '$f_x = 3x^2y^2 + 4y$',
        '$f_y$: $x$ sabit. $x^3y^2$ terimi $2x^3y$ olur, $4xy$ terimi $4x$ olur.',
        '$f_y = 2x^3y + 4x$',
        '$(1, 2)$\'de: $f_x = 3 \\cdot 4 + 8 = 20$ ve $f_y = 4 + 4 = 8$',
        'Yorum: $x$ yönünde artış $2,5$ kat hızlı.',
      ],
    },
    {
      k: 'quiz',
      text: '$f(x, y) = x^2y^3$ ise $\\frac{\\partial f}{\\partial y}$ hangisidir?',
      options: ['$2xy^3$', '$3y^2$', '$3x^2y^2$', '$2xy^3 + 3x^2y^2$', '$6xy^2$'],
      answer: 2,
      why: '$x^2$ sabit bir katsayıdır; $y^3$\'ün türevi $3y^2$. Sonuç $3x^2y^2$. $2xy^3$, $x$\'e göre türevdir. $3y^2$, sabit katsayıyı düşürmektir.',
    },
    {
      k: 'explain',
      text: 'Kısmi türevin de kısmi türevi alınır. **İkinci kısmi türevler**: $f_{xx}$, $f_{yy}$ ve karışık olanlar. $f_{xy}$, önce $x$\'e sonra $y$\'ye göre türevdir.\n\n**Schwarz (Clairaut) teoremi**: $f_{xy}$ ve $f_{yx}$ bir bölgede sürekliyse orada $f_{xy} = f_{yx}$.',
      rule: 'Schwarz teoremi: karışık kısmi türevler sürekliyse $f_{xy} = f_{yx}$. Türev alma sırası önemli değildir.',
      viz: {
        t: 'tree',
        root: {
          label: 'f',
          kids: [
            { label: 'fx', edge: 'x\'e göre', kids: [{ label: 'fxx', edge: 'x', tone: 'info' }, { label: 'fxy', edge: 'y', tone: 'ok' }] },
            { label: 'fy', edge: 'y\'ye göre', kids: [{ label: 'fyx', edge: 'x', tone: 'ok' }, { label: 'fyy', edge: 'y', tone: 'info' }] },
          ],
        },
      },
    },
    {
      k: 'example',
      text: 'Teoremi önceki örnekte dene, sonra nedenini gör.',
      lines: [
        '$f_x = 3x^2y^2 + 4y$ ifadesinin $y$\'ye göre türevi: $f_{xy} = 6x^2y + 4$',
        '$f_y = 2x^3y + 4x$ ifadesinin $x$\'e göre türevi: $f_{yx} = 6x^2y + 4$. Aynı.',
        'Neden? Şu ikinci farka bak: $\\Delta = f(a + h, b + k) - f(a + h, b) - f(a, b + k) + f(a, b)$',
        '$\\Delta$\'yı "$y$ farkının $x$ farkı" diye gruplarsan $\\frac{\\Delta}{hk} \\to f_{yx}$ olur.',
        '"$x$ farkının $y$ farkı" diye gruplarsan $\\frac{\\Delta}{hk} \\to f_{xy}$ olur.',
        'Aynı sayının iki okunuşu. Süreklilik varsa iki limit eşittir.',
      ],
    },
    {
      k: 'input',
      text: '$f(x, y) = x^3 - 2xy^2 + y$ ise $\\frac{\\partial f}{\\partial x}(1, 2)$ kaçtır?',
      answer: -5,
      hints: ['$y$\'yi sabit say. $y$ terimi sabittir; türevi $0$.', '$f_x = 3x^2 - 2y^2$'],
      solution: '$f_x = 3x^2 - 2y^2$. $(1, 2)$\'de: $3 - 8 = -5$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Tek değişkende türevli fonksiyon süreklidir. İki değişkende kısmi türevlerin var olması bunu **sağlamaz**.\n\n$f = \\frac{xy}{x^2 + y^2}$, $f(0, 0) = 0$ olsun. Eksenler üstünde $f = 0$, yani $f_x(0, 0) = f_y(0, 0) = 0$. Ama $y = x$ üstünde $f = \\frac{1}{2}$: $f$ orijinde sürekli değil.',
      // f = xy / (x² + y²) is constant on every line through the origin: 0 on the axes, 1/2 on y = x, −1/2 on y = −x
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-2.15, 2.15],
        equal: true,
        segs: [
          { a: [-2.6, 0], b: [2.6, 0], tone: 'ok' },
          { a: [0, -1.9], b: [0, 1.9], tone: 'ok' },
          { a: [-1.8, -1.8], b: [1.8, 1.8], tone: 'acc' },
          { a: [-1.8, 1.8], b: [1.8, -1.8], tone: 'vio' },
        ],
        pts: [
          { x: 2.2, y: 0, label: 'f = 0', tone: 'ok' },
          { x: 1.5, y: 1.5, label: 'f = 1/2', tone: 'acc' },
          { x: 1.5, y: -1.5, label: 'f = −1/2', tone: 'vio' },
          { x: 0, y: 0, label: 'f(0, 0) = 0', tone: 'warn' },
        ],
      },
    },
    {
      k: 'quiz',
      text: '$f(x, y) = \\frac{x^2y}{x^4 + y^2}$ ve $f(0, 0) = 0$ olsun. $y = x^2$ parabolü boyunca orijine yaklaşınca $f$ hangi değere yaklaşır?',
      options: ['$0$', '$\\frac{1}{2}$', '$1$', '$2$', 'Sonsuza gider'],
      answer: 1,
      why: '$f(x, x^2) = \\frac{x^4}{x^4 + x^4} = \\frac{1}{2}$. Oysa $f(0, 0) = 0$: $f$ sürekli değil. Yine de iki kısmi türev de orijinde $0$\'dır.',
      viz: {
        t: 'plot',
        x: [-2.2, 2.2],
        y: [-0.6, 2.6],
        equal: true,
        fns: [{ f: (x) => x * x, label: 'y = x²', tone: 'dim', dash: true }],
        curves: [{ p: (t) => [1.5 - t, (1.5 - t) ** 2], t: [0, 1.38], tone: 'acc', arrow: true, label: 'yaklaşma yolu' }],
        pts: [{ x: 0, y: 0, label: 'f(0, 0) = 0', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1747',
      who: 'Jean le Rond d\'Alembert',
      text: 'd\'Alembert titreşen bir telin hareketini inceledi. Telin yüksekliği hem konuma hem zamana bağlıydı. Ortaya çıkan **dalga denklemi**, kısmi türevli ilk büyük denklemlerden biridir.\n\nEuler aynı dönemde bu hesabı geliştirdi. $\\partial$ işareti 19. yüzyılda Jacobi ile yerleşti.',
      viz: {
        t: 'dyn',
        param: { label: 't', min: 0, max: 2, step: 0.05, value: 0 },
        play: true,
        view: (t) => ({
          t: 'plot',
          x: [0, 1],
          y: [-1.3, 1.3],
          fns: [
            { f: (x) => Math.sin(Math.PI * x), tone: 'dim', dash: true },
            { f: (x) => -Math.sin(Math.PI * x), tone: 'dim', dash: true },
            { f: (x) => Math.sin(Math.PI * x) * Math.cos(Math.PI * t), label: 'tel: u(x, t)', tone: 'acc' },
          ],
          pts: [
            { x: 0, y: 0, tone: 'fg' },
            { x: 1, y: 0, tone: 'fg' },
          ],
          yLabel: 'u',
        }),
        caption: (t) => `$t = ${tex(t)}$: $u = \\sin(\\pi x)\\cos(\\pi t)$`,
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Ekonomide $\\frac{\\partial Q}{\\partial L}$: sermaye sabitken bir işçi daha eklemenin üretime katkısı (marjinal ürün).\n- Termodinamikte hacim sabitken basıncın sıcaklıkla değişimi.\n- Sinir ağları, hatanın her ağırlığa göre kısmi türevini hesaplayarak öğrenir (geri yayılım).',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $f_x$: $y$ sabit, $x$\'e göre türev. $f_y$: $x$ sabit, $y$\'ye göre türev.\n- Kısmi türev, kesit eğrisinin teğet eğimidir.\n- Karışık türevler sürekliyse $f_{xy} = f_{yx}$.\n\nKarıştırma: kısmi türevlerin **varlığı** ile **süreklilik** aynı şey değildir.',
    },
  ],
  gens: [
    // a first partial derivative at a point
    (r, lv) => {
      const deg = lv === 1 ? 2 : lv === 2 ? 3 : 4;
      const terms: [number, number, number][] = [];
      const used = new Set<string>();
      for (let guard = 0; terms.length < 3 && guard < 50; guard++) {
        const m = r.int(lv === 1 ? 0 : 1, deg - 1);
        const n = r.int(m === 0 ? 1 : lv === 1 ? 0 : 1, deg - m);
        if (used.has(`${m},${n}`)) continue;
        used.add(`${m},${n}`);
        terms.push([r.nz(-4, 4), m, n]);
      }
      const x = lv === 3 ? r.nz(-2, 2) : r.int(1, 3);
      const y = lv === 3 ? r.nz(-2, 2) : r.int(1, 3);
      const byX = r.bool();
      // keepExp = false: the mistake of not bringing the power down
      const d = (a: number, b: number, wx: boolean, keepExp = true) =>
        terms.reduce((s, [c, m, n]) => {
          const e = wx ? m : n;
          if (e === 0) return s;
          return s + c * (keepExp ? e : 1) * (wx ? a ** (m - 1) * b ** n : a ** m * b ** (n - 1));
        }, 0);
      const ans = d(x, y, byX);
      const v = byX ? 'x' : 'y';
      const derivTerms: [number, string][] = terms.map(([c, m, n]) => (byX ? [c * m, body(m - 1, n)] : [c * n, body(m, n - 1)]));
      return numQ({
        text: `$f(x, y) = ${sum(terms.map(([c, m, n]) => [c, body(m, n)]))}$ ise $\\frac{\\partial f}{\\partial ${v}}(${tex(x)}, ${tex(y)})$ kaçtır?`,
        ans,
        wrong: [d(x, y, !byX), d(x, y, byX, false), d(y, x, byX), terms.reduce((s, [c, m, n]) => s + c * x ** m * y ** n, 0)],
        sol: [`${byX ? '$y$' : '$x$'} sabit, $${v}$\'${byX ? 'e' : 'ye'} göre türev al.`, `$f_${v} = ${sum(derivTerms)}$`, `$(${tex(x)}, ${tex(y)})$ noktasını yaz: $f_${v} = ${tex(ans)}$`],
      });
    },
    // a mixed second partial derivative
    (r, lv) => {
      const c = r.nz(-3, 3);
      const m = r.int(lv === 1 ? 1 : 2, lv === 3 ? 4 : 3);
      const n = r.int(lv === 1 ? 1 : 2, 3);
      const dd = lv === 1 ? 0 : r.nz(-5, 5);
      const x = lv === 3 ? r.nz(-2, 2) : r.int(1, 2);
      const y = r.nz(-2, 2);
      const ans = c * m * n * x ** (m - 1) * y ** (n - 1) + dd;
      const fxx = c * m * (m - 1) * x ** Math.max(m - 2, 0) * y ** n;
      const fyy = c * n * (n - 1) * x ** m * y ** Math.max(n - 2, 0);
      return numQ({
        text: `$f(x, y) = ${sum([[c, body(m, n)], [dd, 'xy']])}$ ise $f_{xy}(${tex(x)}, ${tex(y)})$ kaçtır?`,
        ans,
        wrong: [fxx, fyy, ans - dd === ans ? ans + c : ans - dd, c * m * n * x ** m * y ** n + dd, c * m * x ** (m - 1) * y ** n + dd * y],
        sol: [`Önce $x$\'e göre: $f_x = ${sum([[c * m, body(m - 1, n)], [dd, 'y']])}$`, `Sonra $y$\'ye göre: $f_{xy} = ${sum([[c * m * n, body(m - 1, n - 1)], [dd, '']])}$`, `$(${tex(x)}, ${tex(y)})$\'de: $f_{xy} = ${tex(ans)}$`],
      });
    },
    // which expression is the partial derivative
    (r, lv) => {
      const a = r.int(2, 6);
      const b = r.pick([2, 3, 4, 5, 6, 7].filter((k) => k !== a));
      const byX = r.bool();
      let f: string;
      let right: string;
      let wrong: string[];
      if (lv === 1) {
        const m = r.int(2, 5);
        const n = r.int(2, 5);
        f = `x^{${m}}y^{${n}}`;
        const dx = `${m}${body(m - 1, n)}`;
        const dy = `${n}${body(m, n - 1)}`;
        right = byX ? dx : dy;
        wrong = byX ? [dy, `${m}${body(m - 1, 0)}`, `${m * n}${body(m - 1, n - 1)}`, `${dx} + ${dy}`] : [dx, `${n}${body(0, n - 1)}`, `${m * n}${body(m - 1, n - 1)}`, `${dx} + ${dy}`];
      } else if (lv === 2) {
        f = `e^{${a}x}\\sin(${b}y)`;
        right = byX ? `${a}e^{${a}x}\\sin(${b}y)` : `${b}e^{${a}x}\\cos(${b}y)`;
        wrong = byX
          ? [`${b}e^{${a}x}\\cos(${b}y)`, `e^{${a}x}\\sin(${b}y)`, `${a}e^{${a}x}`, `${a * b}e^{${a}x}\\cos(${b}y)`]
          : [`${a}e^{${a}x}\\sin(${b}y)`, `e^{${a}x}\\cos(${b}y)`, `${b}\\cos(${b}y)`, `${a * b}e^{${a}x}\\cos(${b}y)`];
      } else {
        f = `\\ln(x^2 + ${a}y^2)`;
        right = byX ? `\\frac{2x}{x^2 + ${a}y^2}` : `\\frac{${2 * a}y}{x^2 + ${a}y^2}`;
        wrong = byX
          ? [`\\frac{1}{x^2 + ${a}y^2}`, `\\frac{${2 * a}y}{x^2 + ${a}y^2}`, `\\frac{2x + ${2 * a}y}{x^2 + ${a}y^2}`, `2x\\ln(x^2 + ${a}y^2)`]
          : [`\\frac{1}{x^2 + ${a}y^2}`, `\\frac{2x}{x^2 + ${a}y^2}`, `\\frac{2x + ${2 * a}y}{x^2 + ${a}y^2}`, `\\frac{${a}y}{x^2 + ${a}y^2}`];
      }
      const v = byX ? 'x' : 'y';
      return mcq({
        text: `$f(x, y) = ${f}$ ise $\\frac{\\partial f}{\\partial ${v}}$ hangisidir?`,
        right: `$${right}$`,
        wrong: wrong.map((w) => `$${w}$`),
        sol: [`${byX ? '$y$' : '$x$'} içeren her çarpan sabit bir katsayıdır.`, `$${v}$ içeren çarpanın türevini al; iç fonksiyon varsa zincir kuralını uygula.`, `$\\frac{\\partial f}{\\partial ${v}} = ${right}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Gradyan ve yönlü türev
const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [6, 8, 10],
  [7, 24, 25],
] as const;

/** level curves x² + 2y² = k of the hill 12 − x² − 2y² (and of the bowl x² + 2y²) */
const hillCurves = (ks: number[], label?: string) => ks.map((k, i) => ({ p: ell(Math.sqrt(k), Math.sqrt(k / 2)), t: [0, TAU] as P2, tone: 'ok' as const, ...(label && i === 0 ? { label } : {}) }));
/** gradient descent on x² + 2y² with step size 0.1, from (−3, 2): the point after n steps */
const descent = (n: number): P2 => [-3 * 0.8 ** n, 2 * 0.6 ** n];

const gradyan: Lesson = {
  id: 'uni-gradyan',
  goal: 'Gradyanı hesaplayabilir, herhangi bir yöndeki türevi bulabilir ve en hızlı artış yönünün neden gradyan olduğunu açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Sisli bir dağdasın. Yalnız ayağının altındaki eğimi hissedebiliyorsun. Tepeye en çabuk ulaşmak için hangi yöne adım atmalısın?\n\nKısmi türevler yalnız doğu ve kuzey yönlerini söyler. Bize **her** yöndeki eğim gerekir.',
      // the hill 12 − x² − 2y² and the point (2, 1): eight possible directions
      viz: {
        t: 'plot',
        x: [-3.5, 3.5],
        y: [-2.5, 2.5],
        equal: true,
        tick: 1,
        curves: hillCurves([2, 6, 10], 'eş yükselti eğrileri'),
        segs: [0, 45, 90, 135, 180, 225, 270, 315].map((d) => ({ a: [2, 1] as P2, b: [2 + 0.62 * Math.cos(d * RAD), 1 + 0.62 * Math.sin(d * RAD)] as P2, arrow: true, tone: 'warn' as const })),
        pts: [
          { x: 0, y: 0, label: 'tepe', tone: 'ok' },
          { x: 2, y: 1, label: 'hangi yön?', tone: 'warn' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$\\mathbf{u} = (u_1, u_2)$ bir **birim vektör** olsun: uzunluğu $1$. $f$\'nin $(a, b)$ noktasında $\\mathbf{u}$ yönündeki **yönlü türevi**:\n\n$$D_{\\mathbf{u}} f = \\lim_{h \\to 0} \\frac{f(a + hu_1, b + hu_2) - f(a, b)}{h}$$\n\n$\\mathbf{u} = (1, 0)$ alırsan $f_x$ çıkar.',
      viz: {
        t: 'plot',
        x: [-0.5, 4.4],
        y: [-0.3, 3.2],
        equal: true,
        tick: 1,
        segs: [
          { a: [1, 1], b: [3.56, 2.92], dash: true, tone: 'dim' },
          { a: [1, 1], b: [1.8, 1.6], arrow: true, tone: 'info', label: 'u' },
        ],
        pts: [
          { x: 1, y: 1, label: 'P(a, b)', tone: 'fg' },
          { x: 3, y: 2.5, label: 'P + hu', tone: 'warn' },
        ],
      },
    },
    {
      k: 'explain',
      text: '**Gradyan**: $\\nabla f = (f_x, f_y)$. $\\nabla$ "nabla" diye okunur.\n\n**Teorem**: $f$ türevlenebilirse $D_{\\mathbf{u}} f = \\nabla f \\cdot \\mathbf{u} = f_x u_1 + f_y u_2$. İspat fikri: $g(h) = f(a + hu_1, b + hu_2)$ de, zincir kuralıyla $g\'(0)$\'ı hesapla.\n\nTahtada $12 - x^2 - 2y^2$ tepesinin gradyan yönleri var.',
      rule: 'Yönlü türev: $D_{\\mathbf{u}} f = \\nabla f \\cdot \\mathbf{u}$, burada $\\nabla f = (f_x, f_y)$ ve $\\mathbf{u}$ birim vektör.',
      viz: {
        t: 'plot',
        x: [-3.5, 3.5],
        y: [-2.5, 2.5],
        equal: true,
        tick: 1,
        field: { f: (x, y) => [-2 * x, -4 * y], n: 9, tone: 'acc' },
        curves: hillCurves([2, 6, 10]),
        pts: [{ x: 0, y: 0, label: 'tepe', tone: 'ok' }],
      },
    },
    {
      k: 'example',
      text: '$f(x, y) = x^2y$ için $(1, 2)$ noktasında $\\mathbf{v} = (3, 4)$ yönündeki türevi bul.',
      // ∇f = (4, 1) and its shadow on the direction (3, 4): the foot is (16/5)·(3/5, 4/5)
      viz: {
        t: 'geo',
        pts: { P: [0, 0], G: [4, 1], V: [3, 4], F: [1.92, 2.56] },
        segs: [
          { s: 'PV', arrow: true, tone: 'info' },
          { s: 'PG', arrow: true, tone: 'acc', label: '∇f = (4, 1)' },
          { s: 'GF', dash: true, tone: 'dim' },
          { s: 'PF', tone: 'warn' },
        ],
        rights: ['PFG'],
        texts: [
          { at: [0.35, 1.75], s: '∇f · u', tone: 'warn' },
          { at: [3, 4.45], s: 'v = (3, 4)', tone: 'info' },
        ],
        hide: ['G', 'V', 'F'],
      },
      lines: [
        'Kısmi türevler: $f_x = 2xy$, $f_y = x^2$',
        '$(1, 2)$\'de: $\\nabla f = (4, 1)$',
        '$\\mathbf{v}$ birim değil: $|\\mathbf{v}| = \\sqrt{9 + 16} = 5$',
        'Birim vektör: $\\mathbf{u} = \\left(\\frac{3}{5}, \\frac{4}{5}\\right)$',
        '$D_{\\mathbf{u}} f = 4 \\cdot \\frac{3}{5} + 1 \\cdot \\frac{4}{5} = \\frac{16}{5}$',
      ],
    },
    {
      k: 'explain',
      text: '$\\nabla f = (3, 4)$ olan bir noktadasın. $\\mathbf{u}$ birim vektörünü $\\theta$ açısıyla döndür ve yönlü türevi izle.\n\nEn büyük değer nerede? Hangi açıda sıfır olur?',
      viz: {
        t: 'dyn',
        param: { label: 'θ', min: 0, max: 360, step: 15, value: 0, unit: '°' },
        play: true,
        view: (d) => {
          const t = (d * Math.PI) / 180;
          return {
            t: 'geo',
            pts: { O: [0, 0], G: [3, 4], U: [2 * Math.cos(t), 2 * Math.sin(t)] },
            segs: [
              { s: 'OG', arrow: true, tone: 'acc', label: '∇f' },
              { s: 'OU', arrow: true, tone: 'info', label: 'u' },
            ],
            circles: [{ c: 'O', r: 2, dash: true, tone: 'dim' }],
            hide: ['O', 'G', 'U'],
            axes: true,
            note: 'u iki kat büyütülerek çizildi.',
          };
        },
        caption: (d) => {
          const t = (d * Math.PI) / 180;
          return `$\\theta = ${d}^\\circ$: $D_{\\mathbf{u}} f = 3\\cos\\theta + 4\\sin\\theta = ${tex(Math.round((3 * Math.cos(t) + 4 * Math.sin(t)) * 100) / 100)}$`;
        },
      },
    },
    {
      k: 'example',
      text: 'Teorem: $\\nabla f \\ne \\mathbf{0}$ ise $f$ en hızlı $\\nabla f$ yönünde artar. Bu yöndeki artış hızı $|\\nabla f|$\'dir.',
      lines: [
        'Nokta çarpımın açı biçimi: $\\nabla f \\cdot \\mathbf{u} = |\\nabla f| \\, |\\mathbf{u}| \\cos\\alpha$',
        '$\\mathbf{u}$ birim: $D_{\\mathbf{u}} f = |\\nabla f| \\cos\\alpha$. $\\alpha$, iki vektör arasındaki açı.',
        '$\\cos\\alpha$ en çok $1$ olur; o zaman $\\alpha = 0$: $\\mathbf{u}$, $\\nabla f$ ile aynı yönde.',
        'En büyük değer $|\\nabla f|$. En küçük değer $-|\\nabla f|$, ters yönde.',
        '$\\alpha = 90^\\circ$: $D_{\\mathbf{u}} f = 0$. Seviye eğrisi boyunca $f$ değişmez.',
        'Sonuç: $\\nabla f$, seviye eğrisine diktir.',
      ],
    },
    {
      k: 'quiz',
      text: '$f(x, y) = x^2 + 3y^2$ ise $(1, 1)$ noktasında yönlü türevin alabileceği **en büyük** değer kaçtır?',
      options: ['$8$', '$2\\sqrt{10}$', '$40$', '$6$', '$2\\sqrt{2}$'],
      answer: 1,
      why: '$\\nabla f = (2x, 6y) = (2, 6)$. En büyük değer $|\\nabla f| = \\sqrt{4 + 36} = \\sqrt{40} = 2\\sqrt{10}$. $8$, bileşenleri toplamaktır; $40$, karekökü unutmaktır.',
    },
    {
      k: 'input',
      text: '$f(x, y) = xy^2$ olsun. $(2, 1)$ noktasında $\\mathbf{u} = \\left(\\frac{3}{5}, -\\frac{4}{5}\\right)$ yönündeki türev kaçtır?',
      answer: '-13/5',
      // two level curves of xy² and the direction u at (2, 1)
      viz: {
        t: 'plot',
        x: [0, 4.2],
        y: [0, 3],
        equal: true,
        tick: 1,
        fns: [
          { f: (x) => Math.sqrt(2 / x), from: 0.31, to: 4.2, label: 'xy² = 2', tone: 'ok' },
          { f: (x) => Math.sqrt(1 / x), from: 0.16, to: 4.2, label: 'xy² = 1', tone: 'dim', dash: true },
        ],
        segs: [{ a: [2, 1], b: [2.6, 0.2], arrow: true, tone: 'info', label: 'u' }],
        pts: [{ x: 2, y: 1, label: '(2, 1)', tone: 'fg' }],
      },
      hints: ['Önce gradyanı bul: $f_x = y^2$, $f_y = 2xy$.', '$(2, 1)$\'de $\\nabla f = (1, 4)$. $\\mathbf{u}$ zaten birim.'],
      solution: '$\\nabla f(2, 1) = (1, 4)$. $D_{\\mathbf{u}} f = 1 \\cdot \\frac{3}{5} + 4 \\cdot \\left(-\\frac{4}{5}\\right) = \\frac{3 - 16}{5} = -\\frac{13}{5}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Yönlü türev formülü **birim** vektör ister. $\\mathbf{v} = (3, 4)$ ile doğrudan çarparsan sonuç $|\\mathbf{v}| = 5$ kat büyük çıkar.\n\nÖnce $\\mathbf{u} = \\frac{\\mathbf{v}}{|\\mathbf{v}|}$ ile birimleştir. Yön aynı kalır, yalnız uzunluk $1$ olur.',
      viz: {
        t: 'plot',
        x: [-2.5, 5.3],
        y: [-1.2, 4.4],
        equal: true,
        tick: 1,
        curves: [{ p: ell(1), t: [0, TAU], tone: 'dim', dash: true }],
        segs: [
          { a: [0, 0], b: [3, 4], arrow: true, tone: 'vio' },
          { a: [0, 0], b: [0.6, 0.8], arrow: true, tone: 'info' },
        ],
        pts: [
          { x: 3, y: 4, label: 'v: uzunluk 5', tone: 'vio' },
          { x: 0.6, y: 0.8, label: 'u: uzunluk 1', tone: 'info' },
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Bir $P$ noktasında $\\nabla f(P) = (2, -1)$. Hangi yönde $f$ ilk anda **değişmez** (yönlü türev $0$)?',
      options: ['$(2, -1)$ yönü', '$(-2, 1)$ yönü', '$(1, 2)$ yönü', '$(2, 1)$ yönü', '$(-1, -2)$ yönü dahil hiçbiri'],
      answer: 2,
      why: '$(2, -1) \\cdot (1, 2) = 2 - 2 = 0$: gradyana dik yön. $(2, -1)$ en hızlı artış, $(-2, 1)$ en hızlı azalış yönüdür. $(-1, -2)$ de diktir, yani son şık yanlış.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1880\'ler',
      who: 'Josiah Willard Gibbs ve Oliver Heaviside',
      text: 'Maxwell\'in elektromanyetizma denklemleri bileşen bileşen yazılınca çok uzundu. Gibbs ve Heaviside birbirinden bağımsız olarak vektör analizini bugünkü biçimine getirdi.\n\n$\\nabla$ işaretinin adı, biçimi benzeyen eski bir arp çalgısından gelir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- **Gradyan inişi**: makine öğrenmesi hatayı azaltmak için ağırlıkları $-\\nabla$ yönünde küçük adımlarla değiştirir (tahtada oynat).\n- Görüntü işlemede parlaklığın gradyanı büyük olan yerler nesnelerin kenarlarıdır.\n- Isı, sıcaklığın $-\\nabla T$ yönünde akar.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 12, value: 0 },
        play: true,
        view: (n) => ({
          t: 'plot',
          x: [-3.5, 3.5],
          y: [-2.5, 2.5],
          equal: true,
          tick: 1,
          curves: hillCurves([2, 6, 12]),
          segs: Array.from({ length: n }, (_, i) => ({ a: descent(i), b: descent(i + 1), arrow: true, tone: 'acc' as const })),
          pts: [
            { x: -3, y: 2, tone: 'fg' },
            { x: descent(n)[0], y: descent(n)[1], tone: 'acc' },
          ],
        }),
        caption: (n) => {
          const [x, y] = descent(n);
          return `Adım ${n}: $(x; y) = (${tex(r2(x))}; ${tex(r2(y))})$, $f = x^2 + 2y^2 = ${tex(r2(x * x + 2 * y * y))}$`;
        },
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\nabla f = (f_x, f_y)$ ve $D_{\\mathbf{u}} f = \\nabla f \\cdot \\mathbf{u}$.\n- En hızlı artış $\\nabla f$ yönünde; hızı $|\\nabla f|$.\n- $\\nabla f$, seviye eğrisine diktir.\n\nKarıştırma: $\\mathbf{v}$ ile $\\mathbf{u} = \\frac{\\mathbf{v}}{|\\mathbf{v}|}$ aynı şey değildir; formül birim vektör ister.',
      // the level curve x² + 2y² = 6 of the hill through P(2, 1): ∇f = (−4, −4), the tangent direction is (1, −1)
      viz: {
        t: 'geo',
        pts: { O: [0, 0], P: [2, 1], G: [1.1, 0.1], T: [2.9, 0.1] },
        ellipses: [{ c: 'O', rx: Math.sqrt(6), ry: Math.sqrt(3), tone: 'ok' }],
        segs: [
          { s: 'PG', arrow: true, tone: 'acc', label: '∇f' },
          { s: 'PT', arrow: true, tone: 'info', label: 'u' },
        ],
        rights: ['GPT'],
        texts: [{ at: [-0.9, 1.1], s: 'seviye eğrisi', tone: 'ok' }],
        hide: ['O', 'G', 'T'],
        note: 'f = 12 − x² − 2y², P(2, 1). ∇f kısaltılarak çizildi.',
      },
    },
  ],
  gens: [
    // directional derivative along a direction given by a Pythagorean triple
    (r, lv) => {
      const [a, b, c] = r.pick(TRIPLES);
      const sx = r.pick([1, -1]);
      const sy = lv === 1 ? 1 : r.pick([1, -1]);
      const u1 = sx * a;
      const u2 = sy * b;
      const x = r.int(1, 3);
      const y = lv === 3 ? r.nz(-3, 3) : r.int(1, 3);
      // f = A x^2 + B xy (lv 1, 2) or A x^2 y + B y^2 (lv 3)
      const A = r.nz(-3, 3);
      const B = r.nz(-3, 3);
      const g1 = lv === 3 ? 2 * A * x * y : 2 * A * x + B * y;
      const g2 = lv === 3 ? A * x * x + 2 * B * y : B * x;
      const f = lv === 3 ? sum([[A, 'x^{2}y'], [B, 'y^{2}']]) : sum([[A, 'x^{2}'], [B, 'xy']]);
      const num = g1 * u1 + g2 * u2;
      return fracQ({
        text: `$f(x, y) = ${f}$ olsun. $(${x}, ${tex(y)})$ noktasında $\\mathbf{v} = (${u1}, ${u2})$ yönündeki yönlü türev kaçtır?`,
        ans: [num, c],
        wrong: [[num, 1], [g1 * u2 + g2 * u1, c], [g1 * u1, c], [-num, c]],
        sol: [
          lv === 3 ? `$f_x = ${sum([[2 * A, 'xy']])}$, $f_y = ${sum([[A, 'x^{2}'], [2 * B, 'y']])}$` : `$f_x = ${sum([[2 * A, 'x'], [B, 'y']])}$, $f_y = ${sum([[B, 'x']])}$`,
          `$\\nabla f(${x}, ${tex(y)}) = (${g1}, ${g2})$`,
          `$|\\mathbf{v}| = \\sqrt{${a * a} + ${b * b}} = ${c}$, $\\mathbf{u} = \\left(${fr(u1, c)}, ${fr(u2, c)}\\right)$`,
          `$D_{\\mathbf{u}} f = \\frac{${p(g1)} \\cdot ${p(u1)} + ${p(g2)} \\cdot ${p(u2)}}{${c}} = ${fr(num, c)}$`,
        ],
      });
    },
    // the largest rate of increase |∇f|
    (r, lv) => {
      const [a, b, c] = r.pick(TRIPLES);
      const [g1, g2] = r.bool() ? [a, b] : [b, a];
      const s1 = lv === 1 ? 1 : r.pick([1, -1]);
      const G1 = s1 * g1;
      const G2 = g2;
      const x = r.int(1, 3);
      const y = r.int(-3, 3);
      let f: string;
      let parts: string;
      if (lv === 3) {
        // f = A x + B y + x^2 y: ∇f = (A + 2xy, B + x^2)
        const A = G1 - 2 * x * y;
        const B = G2 - x * x;
        f = sum([[A, 'x'], [B, 'y'], [1, 'x^{2}y']]);
        parts = `$f_x = ${sum([[A, ''], [2, 'xy']])}$, $f_y = ${sum([[B, ''], [1, 'x^{2}']])}$`;
      } else {
        // f = A x + B y + x y: ∇f = (A + y, B + x)
        const A = G1 - y;
        const B = G2 - x;
        f = sum([[A, 'x'], [B, 'y'], [1, 'xy']]);
        parts = `$f_x = ${sum([[A, ''], [1, 'y']])}$, $f_y = ${sum([[B, ''], [1, 'x']])}$`;
      }
      return numQ({
        text: `$f(x, y) = ${f}$ fonksiyonu $(${x}, ${tex(y)})$ noktasından çıkan yönlerden birinde en hızlı artar. Bu en büyük artış hızı (en büyük yönlü türev) kaçtır?`,
        ans: c,
        wrong: [Math.abs(G1) + G2, c * c, Math.max(Math.abs(G1), G2), Math.abs(Math.abs(G1) - G2)],
        sol: [parts, `$\\nabla f(${x}, ${tex(y)}) = (${G1}, ${G2})$`, `En büyük yönlü türev $|\\nabla f|$\'dir.`, `$|\\nabla f| = \\sqrt{${G1 * G1} + ${G2 * G2}} = ${c}$`],
      });
    },
    // which direction: steepest ascent, descent, or no change
    (r, lv) => {
      let a = r.nz(-5, 5);
      let b = r.nz(-5, 5);
      if (Math.abs(a) === Math.abs(b)) b = b > 0 ? b + 1 : b - 1;
      if (lv === 1) {
        a = Math.abs(a);
        b = Math.abs(b);
      }
      const kind = lv === 1 ? r.int(0, 1) : r.int(0, 2);
      const v = (x: number, y: number) => `$(${x}, ${y})$`;
      const ask = ['en hızlı **arttığı**', 'en hızlı **azaldığı**', 'ilk anda **değişmediği**'][kind];
      const right = [v(a, b), v(-a, -b), v(-b, a)][kind];
      const cands = [v(a, b), v(-a, -b), v(b, a), v(a, -b), v(-a, b), v(-b, -a)];
      const pool = kind === 2 ? cands : [v(-b, a), ...cands];
      return mcq({
        text: `Bir $P$ noktasında $\\nabla f(P) = (${a}, ${b})$. $f$\'nin $P$\'den ${ask} yön hangisidir?`,
        right,
        wrong: four(right, pool.filter((w) => w !== v(b, -a))),
        sol: [
          '$D_{\\mathbf{u}} f = |\\nabla f| \\cos\\alpha$; $\\alpha$, $\\mathbf{u}$ ile $\\nabla f$ arasındaki açı.',
          ['$\\alpha = 0$: en hızlı artış $\\nabla f$ yönündedir.', '$\\alpha = 180^\\circ$: en hızlı azalış $-\\nabla f$ yönündedir.', `$\\alpha = 90^\\circ$: dik yön. $(${a}, ${b}) \\cdot (${-b}, ${a}) = 0$`][kind],
          `Yanıt: ${right}`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Ekstremum ve Lagrange çarpanları
const KINDS = ['Yerel minimum', 'Yerel maksimum', 'Eyer noktası', 'Test karar vermez'];

/** the kind of a critical point from A = f_xx, B = f_xy, C = f_yy */
const classify = (A: number, B: number, C: number) => {
  const D = A * C - B * B;
  return D > 0 ? (A > 0 ? 0 : 1) : D < 0 ? 2 : 3;
};

const ekstremum: Lesson = {
  id: 'uni-ekstremum',
  goal: 'Kritik noktaları bulabilir, ikinci türev testiyle sınıflandırabilir ve kısıtlı problemleri Lagrange çarpanlarıyla çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir fabrikanın kârı iki ürünün üretim miktarına bağlı: $K(x, y)$. Kâr en çok nerede olur?\n\nBir başka soru: elindeki kartonun alanı belli. Bu kartonla en büyük hacimli kutuyu nasıl yaparsın? İkisi de çok değişkenli bir fonksiyonun en büyük değerini arar.',
      // a profit map: K = 20 − (x − 3)² − 2(y − 2)²
      viz: {
        t: 'plot',
        x: [-0.6, 6.6],
        y: [-0.6, 4.6],
        equal: true,
        tick: 1,
        curves: [
          { p: ell(3, Math.sqrt(4.5), 3, 2), t: [0, TAU], tone: 'info', label: 'K = 11' },
          { p: ell(2, Math.sqrt(2), 3, 2), t: [0, TAU], tone: 'ok', label: 'K = 16' },
          { p: ell(1, Math.sqrt(0.5), 3, 2), t: [0, TAU], tone: 'acc', label: 'K = 19' },
        ],
        pts: [{ x: 3, y: 2, label: 'en büyük kâr', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      text: '$f$, $P$ noktasında **yerel maksimum** alıyorsa, $P$\'den geçen her kesit de orada en yüksektir. Tek değişkenli Fermat teoremine göre her kesitin türevi $0$\'dır: $f_x = f_y = 0$.\n\n$\\nabla f(P) = \\mathbf{0}$ olan noktaya **kritik nokta** denir.',
      rule: 'Türevlenebilir $f$ yerel ekstremumunu kritik noktada alır: $\\nabla f = \\mathbf{0}$, yani $f_x = 0$ ve $f_y = 0$.',
      // the two sections of 4 − x² − 2y² through its top
      viz: {
        t: 'plot',
        x: [-2, 2],
        y: [-2, 6],
        fns: [
          { f: (t) => 4 - t * t, label: 'x yönünde kesit', tone: 'acc' },
          { f: (t) => 4 - 2 * t * t, label: 'y yönünde kesit', tone: 'vio' },
          { f: () => 4, from: -1, to: 1, tone: 'dim', dash: true },
        ],
        pts: [{ x: 0, y: 4, label: 'P: teğet yatay', tone: 'fg' }],
        xLabel: 't',
        yLabel: 'z',
      },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Kritik nokta ekstremum olmak zorunda değildir. $f = x^2 - y^2$ için $\\nabla f(0, 0) = \\mathbf{0}$. Ama $x$ yönünde orijin en alçak, $y$ yönünde en yüksek noktadır. Buna **eyer noktası** denir.\n\nSürgüyle kesitin yönünü döndür.',
      viz: {
        t: 'dyn',
        param: { label: 'Yön açısı', min: 0, max: 180, step: 15, value: 0, unit: '°' },
        play: true,
        view: (d) => {
          const c2 = Math.cos((2 * d * Math.PI) / 180);
          return { t: 'plot', x: [-2, 2], y: [-4, 4], fns: [{ f: (t) => c2 * t * t, label: 'kesit', tone: c2 > 1e-9 ? 'ok' : c2 < -1e-9 ? 'err' : 'dim' }], pts: [{ x: 0, y: 0, tone: 'acc' }], xLabel: 't', yLabel: 'z' };
        },
        caption: (d) => {
          const c2 = Math.round(Math.cos((2 * d * Math.PI) / 180) * 100) / 100;
          return `Kesit: $z = t^2 \\cos(2 \\cdot ${d}^\\circ) = ${tex(c2)} \\, t^2$. ${c2 > 0 ? 'Bu yönde orijin en alçak nokta.' : c2 < 0 ? 'Bu yönde orijin en yüksek nokta.' : 'Bu yönde $f$ sabit.'}`;
        },
      },
    },
    {
      k: 'quiz',
      text: '$f(x, y) = x^2 + y^2 - 4x + 6y$ fonksiyonunun kritik noktası hangisidir?',
      options: ['$(-2, 3)$', '$(4, -6)$', '$(2, 3)$', '$(2, -3)$', '$(-4, 6)$'],
      answer: 3,
      why: '$f_x = 2x - 4 = 0$ ve $f_y = 2y + 6 = 0$. Buradan $(2, -3)$. $(-2, 3)$ işaret hatasıdır; $(4, -6)$, $2$\'ye bölmeyi unutmaktır.',
    },
    {
      k: 'explain',
      text: '**İkinci türev testi.** Kritik $P$ noktasında $A = f_{xx}$, $B = f_{xy}$, $C = f_{yy}$ ve $D = AC - B^2$ olsun.\n\n- $D > 0$, $A > 0$: yerel minimum.\n- $D > 0$, $A < 0$: yerel maksimum.\n- $D < 0$: eyer noktası.\n- $D = 0$: test karar vermez.\n\nSürgü: $f = x^2 + kxy + y^2$ için $D = 4 - k^2$.',
      // sections of x² + kxy + y² along y = x and y = −x: (1 + k/2)t² and (1 − k/2)t²
      viz: {
        t: 'dyn',
        param: { label: 'k', min: -4, max: 4, step: 0.5, value: 1 },
        view: (k) => ({
          t: 'plot',
          x: [-2, 2],
          y: [-4, 6],
          fns: [
            { f: (t) => (1 + k / 2) * t * t, label: 'y = x yönünde kesit', tone: 'acc' },
            { f: (t) => (1 - k / 2) * t * t, label: 'y = −x yönünde kesit', tone: 'vio' },
          ],
          pts: [{ x: 0, y: 0, tone: 'fg' }],
          xLabel: 't',
          yLabel: 'z',
        }),
        caption: (k) => {
          const D = 4 - k * k;
          return `$k = ${tex(k)}$: $D = ${tex(D)} ${D > 0 ? '> 0$, **yerel minimum**.' : D < 0 ? '< 0$, **eyer noktası**.' : '$, **test karar vermez**.'}`;
        },
      },
      rule: 'Kritik noktada $D = f_{xx}f_{yy} - f_{xy}^2$. $D > 0$: ekstremum ($f_{xx}$ işaretine göre min ya da max). $D < 0$: eyer. $D = 0$: karar yok.',
    },
    {
      k: 'example',
      text: 'Test neden doğru? Kritik noktada $f$\'yi ikinci dereceden terimlere kadar aç.',
      lines: [
        '$f(a + h, b + k) \\approx f(a, b) + \\frac{1}{2}Q(h, k)$. Birinci dereceden terimler yok: $\\nabla f = \\mathbf{0}$.',
        '$Q(h, k) = Ah^2 + 2Bhk + Ck^2$',
        '$A \\ne 0$ ise kareye tamamla: $A \\cdot Q = (Ah + Bk)^2 + (AC - B^2)k^2$',
        '$D > 0$: sağ taraf her $(h, k) \\ne (0, 0)$ için pozitif. $Q$, $A$ ile aynı işaretli.',
        '$A > 0$ ise her yönde $f$ artar: minimum. $A < 0$ ise maksimum.',
        '$D < 0$: $k = 0$ seçimi $A \\cdot Q > 0$, $Ah + Bk = 0$ seçimi $A \\cdot Q < 0$ verir. İki yön zıt davranır: eyer.',
      ],
    },
    {
      k: 'input',
      text: '$f(x, y) = x^2 + xy + y^2 - 3x$ fonksiyonunun tek bir kritik noktası var ve orada yerel minimum alıyor. Bu en küçük değer kaçtır?',
      answer: -3,
      // level curves f = −2, 0, 3 around the critical point (2, −1): with u = x − 2, v = y + 1, f = u² + uv + v² − 3
      viz: {
        t: 'plot',
        x: [-1.2, 5.2],
        y: [-4.2, 2.2],
        equal: true,
        tick: 1,
        curves: [1, 3, 6].map((K, i) => ({
          p: (th: number): P2 => {
            const s = Math.sqrt(K / 1.5) * Math.cos(th);
            const w = Math.sqrt(2 * K) * Math.sin(th);
            return [2 + (s + w) / Math.SQRT2, -1 + (s - w) / Math.SQRT2];
          },
          t: [0, TAU] as P2,
          tone: 'info' as const,
          ...(i === 0 ? { label: 'seviye eğrileri' } : {}),
        })),
        pts: [{ x: 2, y: -1, label: 'en küçük: f = ?', tone: 'warn' }],
      },
      hints: ['$f_x = 2x + y - 3 = 0$ ve $f_y = x + 2y = 0$ sistemini çöz.', 'İkinci denklemden $x = -2y$. Birinciye yaz.'],
      solution: '$x = -2y$ ise $-4y + y = 3$, $y = -1$, $x = 2$. $D = 2 \\cdot 2 - 1 = 3 > 0$, $A = 2 > 0$: minimum. $f(2, -1) = 4 - 2 + 1 - 6 = -3$.',
    },
    {
      k: 'explain',
      text: '**Kısıtlı problem**: $g(x, y) = k$ eğrisi üzerinde $f$\'yi en büyük yap. Grafikte $x + y = 4$ doğrusu üzerinde $f = xy$ aranıyor. $c$\'yi büyüt.\n\nEn iyi noktada $f$\'nin seviye eğrisi kısıt eğrisine **teğet** olur. Teğet eğrilerin normalleri paraleldir: $\\nabla f = \\lambda \\nabla g$. $\\lambda$ ("lambda") **Lagrange çarpanı**dır.',
      rule: 'Lagrange: $g = k$ kısıtında ekstremum noktalarında $\\nabla f = \\lambda \\nabla g$ (burada $\\nabla g \\ne \\mathbf{0}$).',
      viz: {
        t: 'dyn',
        param: { label: 'c', min: 1, max: 6, step: 0.25, value: 2 },
        play: true,
        view: (c) => {
          const d = Math.sqrt(Math.max(0, 4 - c));
          return {
            t: 'plot',
            x: [0, 5],
            y: [0, 5],
            fns: [
              { f: (x) => 4 - x, label: 'x + y = 4', tone: 'ok' },
              { f: (x) => c / x, from: c / 4.3, to: 5, label: `xy = ${tex(c).replace('{,}', ',')}`, tone: 'acc' },
            ],
            pts: c < 4 ? [{ x: 2 - d, y: 2 + d, tone: 'acc' }, { x: 2 + d, y: 2 - d, tone: 'acc' }] : c === 4 ? [{ x: 2, y: 2, label: '(2, 2)', tone: 'warn' }] : [],
          };
        },
        caption: (c) => (c < 4 ? `$c = ${tex(c)}$: eğri doğruyu keser, $c$ büyüyebilir.` : c === 4 ? '$c = 4$: **teğet**, $(2, 2)$. En büyük değer.' : `$c = ${tex(c)}$: eğri doğruya değmez.`),
      },
    },
    {
      k: 'example',
      text: 'Yüzey alanı $24$ cm² olan kapalı dikdörtgenler prizması biçiminde kutuların en büyük hacmi kaç cm³\'tür?',
      lines: [
        'Büyütülecek: $V = xyz$. Kısıt: $g = 2(xy + yz + xz) = 24$',
        '$\\nabla V = \\lambda \\nabla g$: $yz = 2\\lambda(y + z)$, $xz = 2\\lambda(x + z)$, $xy = 2\\lambda(x + y)$',
        'İlkini $x$ ile, ikincisini $y$ ile çarp: $xyz = 2\\lambda(xy + xz) = 2\\lambda(xy + yz)$',
        '$\\lambda \\ne 0$ (yoksa $yz = 0$). Buradan $xz = yz$ ve $x = y$. Aynı yolla $y = z$.',
        'Kısıt: $6x^2 = 24$, $x = y = z = 2$',
        'En büyük hacim $V = 8$ cm³. Verilen yüzey alanıyla en büyük kutu küptür.',
      ],
    },
    {
      k: 'quiz',
      text: 'Bir kritik noktada $f_{xx} = 2$, $f_{yy} = -8$, $f_{xy} = 1$. Bu nokta nedir?',
      options: ['Yerel minimum', 'Yerel maksimum', 'Test karar vermez', 'Eyer noktası', 'Mutlak minimum'],
      answer: 3,
      why: '$D = 2 \\cdot (-8) - 1^2 = -17 < 0$: eyer noktası. "Yerel minimum" yanıtı yalnız $f_{xx} > 0$\'a bakmaktan gelir; önce $D$\'nin işaretine bakılır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1788',
      who: 'Joseph-Louis Lagrange',
      text: 'Lagrange, *Analitik Mekanik* kitabında kısıtlı hareketi inceledi: telden ayrılamayan bir boncuk, ipe bağlı bir sarkaç gibi.\n\nKısıtı bir çarpanla fonksiyona ekleyip kısıtsız bir probleme dönüştürdü. Kitapta tek bir şekil yoktur; her şey hesapla yapılır.',
      // a pendulum of length 3: the bob moves but stays on x² + y² = 9
      viz: {
        t: 'dyn',
        param: { label: 'Zaman', min: 0, max: 4, step: 0.1, value: 0 },
        play: true,
        view: (t) => {
          const a = 50 * RAD * Math.cos(Math.PI * t);
          const b: P2 = [3 * Math.sin(a), -3 * Math.cos(a)];
          return {
            t: 'plot',
            x: [-3.3, 3.3],
            y: [-3.7, 1],
            equal: true,
            tick: 1,
            curves: [{ p: (u) => [3 * Math.sin(u), -3 * Math.cos(u)], t: [-1.2, 1.2], tone: 'ok', dash: true, label: 'kısıt: x² + y² = 9' }],
            segs: [{ a: [0, 0], b, tone: 'fg' }],
            pts: [
              { x: 0, y: 0, tone: 'fg' },
              { x: b[0], y: b[1], tone: 'acc' },
            ],
          };
        },
        caption: (t) => {
          const a = 50 * RAD * Math.cos(Math.PI * t);
          return `Top: $(x; y) = (${tex(r2(3 * Math.sin(a)))}; ${tex(r2(-3 * Math.cos(a)))})$. Her an $x^2 + y^2 = 9$.`;
        },
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Ekonomide bütçe kısıtı altında faydayı en büyük yapan alışveriş sepeti $\\nabla U = \\lambda \\nabla B$ ile bulunur.\n- Mühendislikte belli dayanımı en az malzemeyle veren kesit aranır.\n- Makine öğrenmesinde destek vektör makineleri Lagrange çarpanlarıyla eğitilir.',
      // utility U = xy, budget 2x + y = 8: they touch at (2, 4)
      viz: {
        t: 'plot',
        x: [0, 5],
        y: [0, 10],
        fns: [
          { f: (x) => 8 - 2 * x, to: 4, label: 'bütçe: 2x + y = 8', tone: 'ok' },
          { f: (x) => 8 / x, from: 0.98, to: 5, label: 'fayda: xy = 8', tone: 'acc' },
          { f: (x) => 4 / x, from: 0.5, to: 5, tone: 'dim', dash: true },
          { f: (x) => 12 / x, from: 1.47, to: 5, tone: 'dim', dash: true },
        ],
        pts: [{ x: 2, y: 4, label: '(2, 4)', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Kritik nokta: $\\nabla f = \\mathbf{0}$.\n- $D = f_{xx}f_{yy} - f_{xy}^2$: $D > 0$ ekstremum, $D < 0$ eyer.\n- Kısıtlı problem: $\\nabla f = \\lambda \\nabla g$ ve $g = k$.\n\nKarıştırma: **kritik nokta** ile **ekstremum** aynı değil; eyer noktası da kritik noktadır.',
    },
  ],
  gens: [
    // the critical point of a quadratic function
    (r, lv) => {
      const x0 = r.nz(-4, 4);
      const y0 = r.pick([-4, -3, -2, -1, 1, 2, 3, 4].filter((v) => Math.abs(v) !== Math.abs(x0)));
      const a = r.int(1, 3);
      const c = r.int(1, 3);
      let b = lv === 1 ? 0 : r.nz(-3, 3);
      if (4 * a * c === b * b) b += 1;
      const d = -(2 * a * x0 + b * y0);
      const e = -(b * x0 + 2 * c * y0);
      const P = (u: number, v: number) => `$(${tex(u)}, ${tex(v)})$`;
      const right = P(x0, y0);
      const noCross = `$\\left(${fr(-d, 2 * a)}, ${fr(-e, 2 * c)}\\right)$`;
      const f = sum([[a, 'x^{2}'], [b, 'xy'], [c, 'y^{2}'], [d, 'x'], [e, 'y']]);
      return mcq({
        text: `$f(x, y) = ${f}$ fonksiyonunun kritik noktası hangisidir?`,
        right,
        wrong: four(right, [b !== 0 ? noCross : P(-x0, -y0), P(-x0, -y0), P(y0, x0), P(x0, -y0), P(-x0, y0)], [P(x0 + 1, y0), P(x0, y0 + 1), P(2 * x0, 2 * y0)]),
        sol: [`$f_x = ${sum([[2 * a, 'x'], [b, 'y'], [d, '']])} = 0$`, `$f_y = ${sum([[b, 'x'], [2 * c, 'y'], [e, '']])} = 0$`, b !== 0 ? 'İki denklemi birlikte çöz (yerine koyma ya da yok etme).' : 'Denklemler ayrı ayrı çözülür.', `Kritik nokta: ${right}`],
      });
    },
    // classify a critical point
    (r, lv) => {
      let A: number;
      let B: number;
      let C: number;
      let text: string;
      let first: string;
      if (lv === 1) {
        A = r.nz(-6, 6);
        C = r.nz(-6, 6);
        B = r.bool(0.2) ? r.pick([1, -1]) * Math.round(Math.sqrt(Math.abs(A * C))) : r.int(-4, 4);
        if (A * C < 0 && B === 0) B = 1;
        text = `Bir kritik noktada $f_{xx} = ${A}$, $f_{yy} = ${C}$, $f_{xy} = ${B}$. Bu nokta nedir?`;
        first = `$A = ${A}$, $B = ${B}$, $C = ${C}$`;
      } else if (lv === 2) {
        const a = r.nz(-4, 4);
        const c = r.nz(-4, 4);
        const b = r.int(-5, 5);
        A = 2 * a;
        B = b;
        C = 2 * c;
        text = `$f(x, y) = ${sum([[a, 'x^{2}'], [b, 'xy'], [c, 'y^{2}']])}$ fonksiyonunun $(0, 0)$ kritik noktası nedir?`;
        first = `$f_{xx} = ${A}$, $f_{xy} = ${B}$, $f_{yy} = ${C}$`;
      } else {
        const k = r.int(1, 3);
        const atK = r.bool();
        // f = x^3 + y^3 - 3k xy: critical points (0, 0) and (k, k)
        A = atK ? 6 * k : 0;
        C = A;
        B = -3 * k;
        text = `$f(x, y) = x^3 + y^3 - ${3 * k}xy$ fonksiyonunun $(${atK ? k : 0}, ${atK ? k : 0})$ kritik noktası nedir?`;
        first = `$f_{xx} = 6x$, $f_{yy} = 6y$, $f_{xy} = ${-3 * k}$. Noktada: $A = ${A}$, $C = ${C}$, $B = ${B}$`;
      }
      const kind = classify(A, B, C);
      const D = A * C - B * B;
      return mcq({
        text,
        right: KINDS[kind],
        wrong: [...KINDS.filter((_, i) => i !== kind), 'Kritik nokta değildir'],
        sol: [first, `$D = AC - B^2 = ${p(A)} \\cdot ${p(C)} - ${p(B)}^2 = ${D}$`, D > 0 ? `$D > 0$ ve $A ${A > 0 ? '>' : '<'} 0$: ${KINDS[kind].toLowerCase()}.` : D < 0 ? '$D < 0$: eyer noktası.' : '$D = 0$: test karar vermez.'],
      });
    },
    // a constrained maximum
    (r, lv) => {
      if (lv === 1) {
        const m = r.int(2, 12);
        return numQ({
          text: `$x + y = ${2 * m}$ ve $x, y > 0$ koşulunda $f = xy$ çarpımının en büyük değeri kaçtır?`,
          ans: m * m,
          wrong: [2 * m * m, 4 * m * m, 2 * m, m * m - 1],
          sol: ['$\\nabla f = (y, x)$, $\\nabla g = (1, 1)$', '$\\nabla f = \\lambda \\nabla g$: $y = \\lambda$ ve $x = \\lambda$, yani $x = y$', `$2x = ${2 * m}$, $x = y = ${m}$`, `En büyük değer: $${m} \\cdot ${m} = ${m * m}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(1, 4);
        let b = r.int(1, 5);
        if (b === a) b++;
        const k = r.int(1, 4);
        const c = 2 * a * b * k;
        return numQ({
          text: `$${a === 1 ? '' : a}x + ${b}y = ${c}$ ve $x, y > 0$ koşulunda $f = xy$ çarpımının en büyük değeri kaçtır?`,
          ans: a * b * k * k,
          wrong: [(c * c) / 4, a * b * k, 2 * a * b * k * k, (a * b * k * k) / 2, k * k],
          sol: [`$\\nabla f = (y, x)$, $\\nabla g = (${a}, ${b})$`, `$y = ${a}\\lambda$, $x = ${b}\\lambda$, yani $${a === 1 ? '' : a}x = ${b}y$`, `Kısıt: $2 \\cdot ${a}x = ${c}$, $x = ${b * k}$, $y = ${a * k}$`, `En büyük değer: $${b * k} \\cdot ${a * k} = ${a * b * k * k}$`],
        });
      }
      const k = r.int(1, 4);
      const S = 12 * k * k;
      return numQ({
        text: `Kapaksız bir kutunun tabanı $x \\times y$, yüksekliği $z$. Yüzey alanı $xy + 2xz + 2yz = ${S}$ ise hacmin ($V = xyz$) en büyük değeri kaçtır?`,
        ans: 4 * k ** 3,
        wrong: [8 * k ** 3, 2 * k ** 3, k ** 3, 4 * k * k, 16 * k ** 3],
        sol: ['$yz = \\lambda(y + 2z)$, $xz = \\lambda(x + 2z)$, $xy = \\lambda(2x + 2y)$', 'İlk ikisinden $x = y$; üçüncüyle karşılaştırınca $x = y = 2z$', `Kısıt: $4z^2 + 4z^2 + 4z^2 = 12z^2 = ${S}$, $z = ${k}$`, `$x = y = ${2 * k}$, $V = ${2 * k} \\cdot ${2 * k} \\cdot ${k} = ${4 * k ** 3}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Katlı integral
const INT = (o: [string, string], i: [string, string], inner: string) => `$\\int_{${o[0]}}^{${o[1]}} \\int_{${i[0]}}^{${i[1]}} f \\, d${inner} \\, d${inner === 'x' ? 'y' : 'x'}$`;

/** the triangle 0 ≤ x ≤ y ≤ 1 (upper) or 0 ≤ y ≤ x ≤ 1 (lower) with one strip from a to b */
const triangle = (upper: boolean, a: P2, b: P2, tone: 'info' | 'vio'): Plot => ({
  t: 'plot',
  x: [-0.2, 1.3],
  y: [-0.2, 1.3],
  equal: true,
  tick: 0.5,
  fns: [{ f: (x) => x, from: 0, to: 1, tone: 'dim', label: 'y = x' }],
  areas: [upper ? { f: () => 1, g: (x) => x, from: 0, to: 1, tone: 'acc' } : { f: (x) => x, from: 0, to: 1, tone: 'acc' }],
  segs: [{ a, b, tone }],
});

const katliIntegral: Lesson = {
  id: 'uni-katli-integral',
  goal: 'Dikdörtgen ve genel bölgelerde çift katlı integrali ardışık integrallerle hesaplayabilir ve integrasyon sırasını değiştirebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir çatıya kar yağdı ama kalınlığı her yerde farklı: $f(x, y)$ cm. Çatıdaki toplam kar hacmi nedir?\n\nTek değişkende eğri altındaki alanı ince şeritlerle bulmuştuk (tahtada). Şimdi yüzey altındaki **hacmi** ince kutularla bulacağız.',
      // midpoint sums of 4 − x² on [0, 2]: 16/3 + 2/(3n²)
      viz: {
        t: 'dyn',
        param: { label: 'Şerit', min: 1, max: 24, value: 4 },
        play: true,
        view: (n) => ({
          t: 'plot',
          x: [0, 2.3],
          y: [0, 4.8],
          fns: [{ f: (x) => 4 - x * x, from: 0, to: 2, label: 'y = 4 − x²', tone: 'acc' }],
          areas: Array.from({ length: n }, (_, i) => {
            const m = (2 * i + 1) / n;
            return { f: () => 4 - m * m, from: (2 * i) / n, to: (2 * i + 2) / n, tone: 'ok' as const };
          }),
        }),
        caption: (n) => `$${n}$ şerit: toplam $${tex(Math.round((16 / 3 + 2 / (3 * n * n)) * 1000) / 1000)}$. Gerçek alan $\\frac{16}{3} \\approx 5{,}333$.`,
      },
    },
    {
      k: 'explain',
      text: '$R$ dikdörtgenini $n \\times n$ küçük dikdörtgene böl. Her birinde bir nokta seç ve $f \\cdot \\Delta A$ kutusunu say. Toplama **Riemann toplamı** denir. $n \\to \\infty$ limitine **çift katlı integral** denir: $\\iint_R f \\, dA$.\n\nSürgü: $[0, 1]^2$ üzerinde $f = x^2 + y^2$, orta nokta toplamı.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 8, value: 2 },
        view: (n) => ({ t: 'grid', w: n, h: n, cells: [[0, 0]], note: `${n * n} küçük kare` }),
        caption: (n) => `$n = ${n}$: $S_n = ${tex(Math.round((2 / 3 - 1 / (6 * n * n)) * 10000) / 10000)}$. Gerçek değer $\\frac{2}{3} \\approx 0{,}6667$.`,
      },
    },
    {
      k: 'explain',
      text: 'Hacmi dilimle: her $x$ için kesit alanı $A(x) = \\int_c^d f(x, y) \\, dy$. Sonra dilimleri topla: $\\int_a^b A(x) \\, dx$.\n\n**Fubini teoremi**: $f$, $R = [a, b] \\times [c, d]$ üzerinde sürekliyse iki sıra da aynı sonucu verir.\n\nSürgü: $f = x + 2y$, $R = [0, 2] \\times [0, 1]$.',
      // the slice at x: the area under z = x + 2y for 0 ≤ y ≤ 1 is x + 1
      viz: {
        t: 'dyn',
        param: { label: 'x', min: 0, max: 2, step: 0.1, value: 1 },
        play: true,
        view: (x0) => ({
          t: 'plot',
          x: [0, 1.2],
          y: [0, 4.5],
          fns: [{ f: (y) => x0 + 2 * y, from: 0, to: 1, label: 'kesit: z = x + 2y', tone: 'acc' }],
          area: { f: (y) => x0 + 2 * y, from: 0, to: 1, tone: 'ok' },
          xLabel: 'y',
          yLabel: 'z',
        }),
        caption: (x0) => `$x = ${tex(x0)}$ dilimi: $A(x) = \\int_0^1 (x + 2y) \\, dy = ${tex(r2(x0 + 1))}$`,
      },
      rule: 'Fubini: $\\iint_R f \\, dA = \\int_a^b \\int_c^d f \\, dy \\, dx = \\int_c^d \\int_a^b f \\, dx \\, dy$ ($f$ sürekli, $R$ dikdörtgen).',
    },
    {
      k: 'example',
      text: '$\\iint_R (x + 2y) \\, dA$ integralini $R = [0, 2] \\times [0, 1]$ üzerinde iki sırayla hesapla.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [2, 0], B: [2, 1], C: [0, 1], D: [0.6, 0], E: [0.6, 1], F: [0, 0.65], G: [2, 0.65] },
        polys: [{ p: 'OABC', fill: 'acc' }],
        segs: [
          { s: 'DE', tone: 'info' },
          { s: 'FG', tone: 'vio' },
        ],
        texts: [
          { at: [0.6, 1.3], s: 'x sabit', tone: 'info' },
          { at: [2.5, 0.65], s: 'y sabit', tone: 'vio' },
        ],
        hide: ['O', 'A', 'B', 'C', 'D', 'E', 'F', 'G'],
        axes: true,
      },
      lines: [
        'İç integral ($x$ sabit): $\\int_0^1 (x + 2y) \\, dy = \\left[xy + y^2\\right]_0^1 = x + 1$',
        'Dış integral: $\\int_0^2 (x + 1) \\, dx = 2 + 2 = 4$',
        'Ters sıra, iç integral ($y$ sabit): $\\int_0^2 (x + 2y) \\, dx = 2 + 4y$',
        'Dış integral: $\\int_0^1 (2 + 4y) \\, dy = 2 + 2 = 4$',
        'İki sıra da $4$ verir: Fubini.',
      ],
    },
    {
      k: 'quiz',
      text: '$\\iint_R xy^2 \\, dA$ kaçtır? $R = [0, 1] \\times [0, 2]$',
      options: ['$\\frac{8}{3}$', '$\\frac{4}{3}$', '$\\frac{2}{3}$', '$4$', '$\\frac{1}{3}$'],
      answer: 1,
      why: '$f = x \\cdot y^2$ çarpım biçiminde: integral de çarpılır. $\\int_0^1 x \\, dx \\cdot \\int_0^2 y^2 \\, dy = \\frac{1}{2} \\cdot \\frac{8}{3} = \\frac{4}{3}$. $\\frac{8}{3}$, $\\frac{1}{2}$ çarpanını unutmaktır.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [1, 0], B: [1, 2], C: [0, 2] },
        polys: [{ p: 'OABC', fill: 'acc' }],
        texts: [{ at: [0.5, 1], s: 'R' }],
        hide: ['O', 'A', 'B', 'C'],
        axes: true,
      },
    },
    {
      k: 'explain',
      text: 'Bölge dikdörtgen değilse iç integralin sınırları dış değişkene bağlıdır. Şekildeki üçgen:\n\n- Dikey şeritlerle: $0 \\le x \\le 1$, $x \\le y \\le 1$\n- Yatay şeritlerle: $0 \\le y \\le 1$, $0 \\le x \\le y$\n\nAynı bölge, iki tarif.',
      rule: 'Sıra değiştirmek için bölgeyi çiz ve öbür yöndeki şeritlerle yeniden tarif et. Dış sınırlar sayı, iç sınırlar dış değişkene bağlı olur.',
      viz: {
        t: 'dyn',
        param: { label: 'Şerit', min: 0.1, max: 0.9, step: 0.05, value: 0.4 },
        play: true,
        view: (c) => ({
          ...triangle(true, [c, c], [c, 1], 'info'),
          segs: [
            { a: [c, c], b: [c, 1], tone: 'info' },
            { a: [0, c], b: [c, c], tone: 'vio' },
          ],
        }),
        caption: (c) => `Dikey şerit $x = ${tex(c)}$: $${tex(c)} \\le y \\le 1$. Yatay şerit $y = ${tex(c)}$: $0 \\le x \\le ${tex(c)}$.`,
      },
    },
    {
      k: 'example',
      text: '$\\int_0^1 \\int_x^1 e^{y^2} \\, dy \\, dx$ integralini hesapla.',
      viz: triangle(true, [0, 0.6], [0.6, 0.6], 'vio'),
      lines: [
        '$e^{y^2}$\'nin temel fonksiyonlarla yazılan bir ilkeli yok. Bu sırayla hesaplanamaz.',
        'Bölge: $0 \\le x \\le 1$, $x \\le y \\le 1$. Şekildeki üçgen.',
        'Yatay şeritlerle: $0 \\le y \\le 1$, $0 \\le x \\le y$',
        '$\\int_0^1 \\int_0^y e^{y^2} \\, dx \\, dy = \\int_0^1 y e^{y^2} \\, dy$',
        '$u = y^2$, $du = 2y \\, dy$: $\\frac{1}{2} \\int_0^1 e^u \\, du = \\frac{e - 1}{2}$',
      ],
    },
    {
      k: 'input',
      text: '$\\int_0^1 \\int_y^1 6x \\, dx \\, dy$ kaçtır?',
      answer: 2,
      viz: triangle(false, [0.4, 0.4], [1, 0.4], 'vio'),
      hints: ['Doğrudan hesaplayabilirsin: iç integral $\\int_y^1 6x \\, dx = 3 - 3y^2$.', 'Ya da sırayı değiştir: bölge $0 \\le y \\le x \\le 1$, yani $\\int_0^1 \\int_0^x 6x \\, dy \\, dx$.'],
      solution: 'Sıra değişince: $\\int_0^1 6x \\cdot x \\, dx = \\int_0^1 6x^2 \\, dx = 2$. Doğrudan: $\\int_0^1 (3 - 3y^2) \\, dy = 3 - 1 = 2$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Sıra değiştirmek, sınırları yer değiştirmek değildir. $\\int_0^1 \\int_x^1 \\dots \\, dy \\, dx$ yerine $\\int_0^1 \\int_y^1 \\dots \\, dx \\, dy$ yazarsan öbür üçgeni alırsın.\n\nKural: dış integralin sınırları **sayı** olur. İç sınırlar yalnız dış değişkene bağlıdır. Her seferinde bölgeyi çiz.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [1, 0], P: [1, 1], Q: [0, 1] },
        polys: [
          { p: 'OPQ', fill: 'acc' },
          { p: 'OAP', fill: 'err' },
        ],
        texts: [
          { at: [0.33, 0.7], s: 'x ≤ y ≤ 1', tone: 'acc' },
          { at: [0.67, 0.3], s: 'y ≤ x ≤ 1', tone: 'err' },
        ],
        hide: ['O', 'A', 'P', 'Q'],
        axes: true,
      },
    },
    {
      k: 'quiz',
      text: '$\\int_0^1 \\int_{x^2}^1 f \\, dy \\, dx$ integralinin sırası değiştirilince hangisi olur?',
      options: [INT(['0', '1'], ['\\sqrt{y}', '1'], 'x'), INT(['0', '1'], ['y^2', '1'], 'x'), INT(['0', '1'], ['0', 'y^2'], 'x'), INT(['0', '1'], ['0', '\\sqrt{y}'], 'x'), '$\\int_{x^2}^1 \\int_0^1 f \\, dx \\, dy$'],
      answer: 3,
      why: 'Bölge: $0 \\le x \\le 1$, $x^2 \\le y \\le 1$. Yatay şeritte $y$ sabit; $x$ soldan $0$\'dan, sağdan $y = x^2$ eğrisine, yani $x = \\sqrt{y}$\'ye kadar gider.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1907',
      who: 'Guido Fubini',
      text: 'Dilimleyerek hacim bulmak eskidir: 17. yüzyılda Cavalieri, kesit alanları eşit iki cismin hacimlerinin eşit olduğunu kullandı.\n\nFubini 1907\'de, sıranın hangi koşulda değiştirilebileceğini Lebesgue integrali için kesin olarak ispatladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bir levhanın kütlesi: $\\iint_D \\rho(x, y) \\, dA$; $\\rho$ yoğunluk.\n- Olasılık: $(X, Y)$ çiftinin $D$ bölgesine düşme olasılığı, ortak yoğunluğun $D$ üzerindeki integralidir.\n- Bir havzaya düşen toplam yağmur, yağış haritasının havza üzerindeki integralidir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\iint_R f \\, dA$: Riemann toplamlarının limiti, yüzey altındaki hacim.\n- Fubini: ardışık iki tek katlı integral, iki sıra da aynı.\n- Genel bölgede iç sınırlar dış değişkene bağlıdır.\n\nKarıştırma: **sıra değiştirmek** ile **sınırları yer değiştirmek** farklıdır; bölgeyi yeniden tarif et.',
    },
  ],
  gens: [
    // a double integral over a rectangle
    (r, lv) => {
      const pp = r.int(1, 4);
      const q = r.int(1, 4);
      if (lv === 1) {
        const a = r.int(1, 5);
        const b = r.int(1, 5);
        // ∫0^p ∫0^q (a x + b y) dy dx = a p^2 q / 2 + b p q^2 / 2
        const num = a * pp * pp * q + b * pp * q * q;
        return fracQ({
          text: `$\\iint_R (${a === 1 ? '' : a}x + ${b === 1 ? '' : b}y) \\, dA$ kaçtır? $R = [0, ${pp}] \\times [0, ${q}]$`,
          ans: [num, 2],
          wrong: [[num, 1], [a * pp + b * q, 1], [a * pp * pp * q + b * pp * q * q, 4], [(a + b) * pp * q, 1]],
          sol: [`İç integral: $\\int_0^{${q}} (${sum([[a, 'x'], [b, 'y']])}) \\, dy = ${a * q}x + ${fr(b * q * q, 2)}$`, `Dış integral: $\\int_0^{${pp}} \\left(${a * q}x + ${fr(b * q * q, 2)}\\right) dx = ${fr(a * q * pp * pp, 2)} + ${fr(b * q * q * pp, 2)}$`, `Sonuç: $${fr(num, 2)}$`],
        });
      }
      const m = r.int(1, 3);
      const n = r.int(1, lv === 3 ? 3 : 2);
      const c = lv === 3 ? r.int(2, 6) : 1;
      // ∫0^p ∫0^q c x^m y^n = c p^{m+1}/(m+1) · q^{n+1}/(n+1)
      const num = c * pp ** (m + 1) * q ** (n + 1);
      const den = (m + 1) * (n + 1);
      return fracQ({
        text: `$\\iint_R ${c === 1 ? '' : c}${body(m, n)} \\, dA$ kaçtır? $R = [0, ${pp}] \\times [0, ${q}]$`,
        ans: [num, den],
        wrong: [[c * pp ** m * q ** n * pp * q, 1], [num, m + 1], [num, n + 1], [c * pp ** (m + 1), m + 1]],
        sol: [`Çarpım biçimi: $${c === 1 ? '' : c + ' \\cdot '}\\int_0^{${pp}} ${body(m, 0)} \\, dx \\cdot \\int_0^{${q}} ${body(0, n)} \\, dy$`, `$\\int_0^{${pp}} ${body(m, 0)} \\, dx = ${fr(pp ** (m + 1), m + 1)}$ ve $\\int_0^{${q}} ${body(0, n)} \\, dy = ${fr(q ** (n + 1), n + 1)}$`, `Sonuç: $${fr(num, den)}$`],
      });
    },
    // change the order of integration
    (r, lv) => {
      const kind = lv === 3 ? r.int(3, 4) : lv === 2 ? r.int(0, 2) : r.int(0, 1);
      const a = r.int(2, 6);
      const k = r.int(2, 4);
      const A = String(a);
      const A2 = String(a * a);
      const KA = String(k * a);
      let given: string;
      let right: string;
      let wrong: string[];
      let region: string;
      if (kind === 0) {
        given = `\\int_0^{${a}} \\int_x^{${a}} f \\, dy \\, dx`;
        right = INT(['0', A], ['0', 'y'], 'x');
        wrong = [INT(['0', A], ['y', A], 'x'), INT(['0', A], ['0', A], 'x'), INT(['0', A], [A, 'y'], 'x'), INT(['0', A], ['0', 'y'], 'y')];
        region = `$0 \\le x \\le ${a}$, $x \\le y \\le ${a}$: üstteki üçgen. Yatay şeritte $0 \\le x \\le y$.`;
      } else if (kind === 1) {
        given = `\\int_0^{${a}} \\int_0^x f \\, dy \\, dx`;
        right = INT(['0', A], ['y', A], 'x');
        wrong = [INT(['0', A], ['0', 'y'], 'x'), INT(['0', A], ['0', A], 'x'), INT(['0', A], ['y', A], 'y'), INT(['0', A], [A, 'y'], 'x')];
        region = `$0 \\le x \\le ${a}$, $0 \\le y \\le x$: alttaki üçgen. Yatay şeritte $y \\le x \\le ${a}$.`;
      } else if (kind === 2) {
        given = `\\int_0^{${a}} \\int_0^{${k}x} f \\, dy \\, dx`;
        right = INT(['0', KA], [`\\frac{y}{${k}}`, A], 'x');
        wrong = [INT(['0', KA], ['0', `\\frac{y}{${k}}`], 'x'), INT(['0', A], [`\\frac{y}{${k}}`, A], 'x'), INT(['0', KA], [`${k}y`, A], 'x'), INT(['0', KA], ['0', A], 'x')];
        region = `$0 \\le y \\le ${k}x$ ve $x \\le ${a}$. $y$ en çok $${k * a}$ olur. Yatay şeritte $\\frac{y}{${k}} \\le x \\le ${a}$.`;
      } else if (kind === 3) {
        given = `\\int_0^{${a}} \\int_{x^2}^{${a * a}} f \\, dy \\, dx`;
        right = INT(['0', A2], ['0', '\\sqrt{y}'], 'x');
        wrong = [INT(['0', A2], ['\\sqrt{y}', A], 'x'), INT(['0', A], ['0', '\\sqrt{y}'], 'x'), INT(['0', A2], ['0', 'y^2'], 'x'), INT(['0', A2], ['y^2', A], 'x')];
        region = `$0 \\le x \\le ${a}$, $x^2 \\le y \\le ${a * a}$: parabolün üstü. Yatay şeritte $0 \\le x \\le \\sqrt{y}$.`;
      } else {
        given = `\\int_0^{${a}} \\int_0^{x^2} f \\, dy \\, dx`;
        right = INT(['0', A2], ['\\sqrt{y}', A], 'x');
        wrong = [INT(['0', A2], ['0', '\\sqrt{y}'], 'x'), INT(['0', A], ['\\sqrt{y}', A], 'x'), INT(['0', A2], ['y^2', A], 'x'), INT(['0', A2], ['\\sqrt{y}', A2], 'x')];
        region = `$0 \\le x \\le ${a}$, $0 \\le y \\le x^2$: parabolün altı. Yatay şeritte $\\sqrt{y} \\le x \\le ${a}$.`;
      }
      return mcq({
        text: `$${given}$ integralinin sırası değiştirilince hangisi olur?`,
        right,
        wrong,
        sol: ['Bölgeyi sınırlardan oku ve çiz.', region, `Sonuç: ${right}`],
      });
    },
    // an integral over a triangle
    (r, lv) => {
      const a = r.int(1, 4);
      const k = r.int(1, 3);
      const D = `$D = \\{(x, y) : 0 \\le x \\le ${a}, \\; 0 \\le y \\le ${k === 1 ? '' : k}x\\}$`;
      if (lv === 1)
        return fracQ({
          text: `${D} üçgeni için $\\iint_D 1 \\, dA$ (alan) kaçtır?`,
          ans: [k * a * a, 2],
          wrong: [[k * a * a, 1], [a * a, 2], [k * a, 1], [k * a ** 3, 3]],
          sol: [`$\\int_0^{${a}} \\int_0^{${k}x} 1 \\, dy \\, dx = \\int_0^{${a}} ${k}x \\, dx$`, `$= ${fr(k, 2)} \\cdot ${a * a} = ${fr(k * a * a, 2)}$`],
        });
      if (lv === 2)
        return fracQ({
          text: `${D} bölgesinde $\\iint_D x \\, dA$ kaçtır?`,
          ans: [k * a ** 3, 3],
          wrong: [[k * a ** 3, 2], [k * a ** 3, 1], [a ** 3, 3], [k * a * a, 2]],
          sol: [`İç integral: $\\int_0^{${k}x} x \\, dy = ${k}x^2$`, `Dış integral: $\\int_0^{${a}} ${k}x^2 \\, dx = ${fr(k * a ** 3, 3)}$`],
        });
      return fracQ({
        text: `${D} bölgesinde $\\iint_D (x + y) \\, dA$ kaçtır?`,
        ans: [k * (2 + k) * a ** 3, 6],
        wrong: [[k * (1 + k) * a ** 3, 3], [k * a ** 3, 3], [k * k * a ** 3, 6], [k * (2 + k) * a ** 3, 3]],
        sol: [`İç integral: $\\int_0^{${k}x} (x + y) \\, dy = ${k}x^2 + ${fr(k * k, 2)}x^2 = ${fr(k * (2 + k), 2)}x^2$`, `Dış integral: $${fr(k * (2 + k), 2)} \\cdot \\frac{${a ** 3}}{3} = ${fr(k * (2 + k) * a ** 3, 6)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Diverjans, rotasyonel ve Green teoremi
type Terms = [number, number, number][];
const val = (t: Terms, x: number, y: number) => t.reduce((s, [c, m, n]) => s + c * x ** m * y ** n, 0);
/** a partial derivative of a polynomial at a point */
const dval = (t: Terms, wx: boolean, x: number, y: number) =>
  t.reduce((s, [c, m, n]) => {
    const e = wx ? m : n;
    return e === 0 ? s : s + c * e * (wx ? x ** (m - 1) * y ** n : x ** m * y ** (n - 1));
  }, 0);
const show = (t: Terms) => sum(t.map(([c, m, n]) => [c, body(m, n)]));
/** a random polynomial with `k` different terms of degree at most `deg` */
function randPoly(r: { int(a: number, b: number): number; nz(a: number, b: number): number }, k: number, deg: number): Terms {
  const out: Terms = [];
  const used = new Set<string>();
  for (let g = 0; out.length < k && g < 60; g++) {
    const m = r.int(0, deg);
    const n = r.int(0, deg - m);
    if (m + n === 0 || used.has(`${m},${n}`)) continue;
    used.add(`${m},${n}`);
    out.push([r.nz(-4, 4), m, n]);
  }
  return out;
}

const vektorAnalizi: Lesson = {
  id: 'uni-vektor-analizi',
  goal: 'Bir vektör alanının diverjansını ve rotasyonelini hesaplayıp yorumlayabilir, Green teoremiyle kapalı eğri integralini çift katlı integrale çevirebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Rüzgâr haritasında her noktada bir ok vardır: rüzgârın yönü ve hızı. Böyle bir harita bir **vektör alanı**dır.\n\nİki soru: Bir noktadan hava dışarı mı fışkırıyor? Hava bir noktanın çevresinde dönüyor mu? Şekildeki alan dönüyor.',
      viz: flow((x, y) => [-y, x]),
    },
    {
      k: 'explain',
      text: '$\\mathbf{F}(x, y) = (P(x, y), Q(x, y))$ bir vektör alanı olsun. **Diverjans**:\n\n$$\\operatorname{div} \\mathbf{F} = \\nabla \\cdot \\mathbf{F} = \\frac{\\partial P}{\\partial x} + \\frac{\\partial Q}{\\partial y}$$\n\nPozitifse nokta bir **kaynak**tır: akış dışarı. Şekil: $\\mathbf{F} = (x, y)$, $\\operatorname{div} = 2$.',
      rule: '$\\operatorname{div} \\mathbf{F} = P_x + Q_y$: birim alandan dışarı net akış. Pozitif: kaynak, negatif: kuyu.',
      viz: flow((x, y) => [x, y], { pts: [{ x: 0, y: 0, label: 'kaynak', tone: 'warn' }] }),
    },
    {
      k: 'quiz',
      text: '$\\mathbf{F} = (x^2y, \\; 3y - x)$ alanının $(1, 2)$ noktasındaki diverjansı kaçtır?',
      options: ['$0$', '$-2$', '$5$', '$7$', '$4$'],
      answer: 3,
      why: '$P_x = 2xy = 4$ ve $Q_y = 3$. Toplam $7$. $5$, $Q_y$ yerine $P_y = x^2 = 1$ almaktır. $-2$ rotasyoneldir: $Q_x - P_y = -1 - 1$.',
    },
    {
      k: 'explain',
      text: '**Rotasyonel** (iki boyutta): $\\operatorname{rot} \\mathbf{F} = Q_x - P_y$. Akışa küçük bir çark bırak: rotasyonel, çarkın dönme hızını ölçer. Pozitif: saat yönünün tersine.\n\nSürgü: $\\mathbf{F} = (kx - y, \\; x + ky)$. $k$ değişince diverjans değişir, rotasyonel değişmez.',
      rule: '$\\operatorname{rot} \\mathbf{F} = Q_x - P_y$: küçük bir çarkın dönme eğilimi. Pozitif: saat yönünün tersi.',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: -1, max: 1, step: 0.125, value: 0 },
        play: true,
        view: (k) => flow((x, y) => [k * x - y, x + k * y]),
        caption: (k) => `$\\operatorname{div} \\mathbf{F} = 2k = ${tex(2 * k)}$ ve $\\operatorname{rot} \\mathbf{F} = 1 - (-1) = 2$`,
      },
    },
    {
      k: 'example',
      text: 'Diverjans neden "birim alandan net dışarı akış"tır?',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [2, 0], C: [2, 2], D: [0, 2], K: [-0.95, 1], L: [-0.05, 1], M: [2.05, 1], N: [3.3, 1], R: [1, -0.95], S: [1, -0.05], T: [1, 2.05], U: [1, 3.1] },
        polys: [{ p: 'ABCD', fill: 'dim' }],
        segs: [
          { s: 'KL', arrow: true, tone: 'acc' },
          { s: 'MN', arrow: true, tone: 'acc' },
          { s: 'RS', arrow: true, tone: 'vio' },
          { s: 'TU', arrow: true, tone: 'vio' },
        ],
        texts: [
          { at: [-0.8, 1.45], s: 'P(x, y)', tone: 'acc' },
          { at: [3.05, 1.45], s: 'P(x+h, y)', tone: 'acc' },
          { at: [1.9, -0.6], s: 'Q(x, y)', tone: 'vio' },
          { at: [2.1, 2.7], s: 'Q(x, y+h)', tone: 'vio' },
          { at: [0.4, 0.3], s: 'h × h' },
        ],
        hide: ['A', 'B', 'C', 'D', 'K', 'L', 'M', 'N', 'R', 'S', 'T', 'U'],
      },
      lines: [
        'Kenarı $h$ olan küçük kare al: $[x, x + h] \\times [y, y + h]$',
        'Sağ kenardan dışarı akan miktar yaklaşık $P(x + h, y) \\cdot h$',
        'Sol kenardan içeri giren yaklaşık $P(x, y) \\cdot h$. Fark: $(P(x + h, y) - P(x, y))h \\approx P_x h^2$',
        'Üst ve alt kenarlar aynı yolla $Q_y h^2$ verir.',
        'Net dışarı akış $\\approx (P_x + Q_y)h^2$. Karenin alanına böl: $P_x + Q_y$',
      ],
    },
    {
      k: 'explain',
      text: '**Green teoremi**: $C$, $D$ bölgesinin sınırı olsun ve saat yönünün tersine dolanılsın. $P, Q$ türevleri sürekliyse:\n\n$$\\oint_C P \\, dx + Q \\, dy = \\iint_D (Q_x - P_y) \\, dA$$\n\n$\\oint$ "kapalı eğri integrali" diye okunur. Sezgi: içteki küçük çarkların ortak kenarları zıt yönde geçilir ve birbirini götürür. Geriye dış sınır kalır.',
      rule: 'Green: $\\oint_C P \\, dx + Q \\, dy = \\iint_D (Q_x - P_y) \\, dA$. $C$ saat yönünün tersine dolanılır.',
      viz: {
        t: 'geo',
        pts: {
          A: [0, 0], B: [4, 0], C: [4, 2], D: [0, 2], E: [2, 0], F: [2, 2], K: [1, 1], L: [3, 1],
          K1: [1.6, 0.8], K2: [1.6, 1.2], K3: [0.4, 1.2], K4: [0.4, 0.8], L1: [2.4, 1.2], L2: [2.4, 0.8], L3: [3.6, 0.8], L4: [3.6, 1.2],
        },
        circles: [
          { c: 'K', r: 0.6, tone: 'info' },
          { c: 'L', r: 0.6, tone: 'info' },
        ],
        segs: [
          { s: 'EF', dash: true, tone: 'dim' },
          { s: 'K1K2', arrow: true, tone: 'info' },
          { s: 'K3K4', arrow: true, tone: 'info' },
          { s: 'L1L2', arrow: true, tone: 'info' },
          { s: 'L3L4', arrow: true, tone: 'info' },
          { s: 'AB', arrow: true, tone: 'acc', label: 'C' },
          { s: 'BC', arrow: true, tone: 'acc' },
          { s: 'CD', arrow: true, tone: 'acc' },
          { s: 'DA', arrow: true, tone: 'acc' },
        ],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'K', 'L', 'K1', 'K2', 'K3', 'K4', 'L1', 'L2', 'L3', 'L4'],
      },
    },
    {
      k: 'example',
      text: '$C$ birim çember olsun. $\\oint_C -y \\, dx + x \\, dy$ integralini iki yolla hesapla.',
      viz: {
        t: 'plot',
        x: [-2.1, 2.1],
        y: [-1.5, 1.5],
        equal: true,
        tick: 1,
        field: { f: (x, y) => [-y, x], n: 11, tone: 'dim' },
        curves: [{ p: ell(1), t: [0, TAU], tone: 'acc', arrow: true, label: 'C' }],
      },
      lines: [
        '$P = -y$, $Q = x$. $Q_x - P_y = 1 - (-1) = 2$',
        'Green: $\\iint_D 2 \\, dA = 2 \\cdot \\pi \\cdot 1^2 = 2\\pi$',
        'Doğrudan: $x = \\cos t$, $y = \\sin t$, $0 \\le t \\le 2\\pi$',
        '$dx = -\\sin t \\, dt$, $dy = \\cos t \\, dt$',
        '$-y \\, dx + x \\, dy = (\\sin^2 t + \\cos^2 t) \\, dt = dt$',
        '$\\int_0^{2\\pi} dt = 2\\pi$. İki yol aynı sonucu verir.',
      ],
    },
    {
      k: 'input',
      text: '$C$, $[0, 2] \\times [0, 3]$ dikdörtgeninin sınırı, saat yönünün tersine. $\\oint_C xy \\, dx + x^2 \\, dy$ kaçtır?',
      answer: 6,
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [2, 0], B: [2, 3], C: [0, 3] },
        polys: [{ p: 'OABC', fill: 'acc' }],
        segs: [
          { s: 'OA', arrow: true, tone: 'acc' },
          { s: 'AB', arrow: true, tone: 'acc' },
          { s: 'BC', arrow: true, tone: 'acc' },
          { s: 'CO', arrow: true, tone: 'acc' },
        ],
        texts: [{ at: [1, 1.5], s: 'D' }],
        hide: ['O', 'A', 'B', 'C'],
        axes: true,
      },
      hints: ['$P = xy$, $Q = x^2$. $Q_x - P_y$\'yi bul.', '$Q_x - P_y = 2x - x = x$. Şimdi $\\iint_D x \\, dA$.'],
      solution: '$Q_x - P_y = x$. $\\iint_D x \\, dA = \\int_0^3 \\int_0^2 x \\, dx \\, dy = 2 \\cdot 3 = 6$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Green teoremi alanın bölgenin **her** noktasında türevli olmasını ister.\n\n$\\mathbf{F} = \\frac{(-y, x)}{x^2 + y^2}$ için her yerde $Q_x - P_y = 0$. Ama birim çember üstünde $\\oint = 2\\pi \\ne 0$. Çelişki yok: $\\mathbf{F}$ orijinde tanımsız, teorem uygulanamaz. Yön de önemli: saat yönünde dolanırsan işaret değişir.',
      viz: {
        t: 'plot',
        x: [-2.1, 2.1],
        y: [-1.5, 1.5],
        equal: true,
        tick: 1,
        field: { f: (x, y) => [-y / (x * x + y * y), x / (x * x + y * y)], n: 11, tone: 'dim' },
        curves: [{ p: ell(1), t: [0, TAU], tone: 'acc', arrow: true, label: 'C: birim çember' }],
        pts: [{ x: 0, y: 0, label: 'tanımsız', tone: 'err', open: true }],
      },
    },
    {
      k: 'quiz',
      text: '$C$: $\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1$ elipsi, saat yönünün tersine. Green teoremine göre $\\oint_C x \\, dy$ kaçtır?',
      options: ['$2\\pi ab$', '$0$', '$\\pi ab$', '$\\frac{\\pi ab}{2}$', '$\\pi(a + b)$'],
      answer: 2,
      why: '$P = 0$, $Q = x$: $Q_x - P_y = 1$. İntegral, elipsin alanına eşit: $\\pi ab$. Alan ölçen planimetre bu fikirle çalışır.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [3, 0], B: [0, 2], K: [-3, 0.3], L: [-3, -0.3] },
        ellipses: [{ c: 'O', rx: 3, ry: 2, tone: 'acc' }],
        segs: [
          { s: 'OA', label: 'a', tone: 'ok' },
          { s: 'OB', label: 'b', tone: 'ok' },
          { s: 'KL', arrow: true, tone: 'acc' },
        ],
        texts: [{ at: [-2.1, 1.9], s: 'C', tone: 'acc' }],
        hide: ['A', 'B', 'K', 'L'],
      },
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1828',
      who: 'George Green',
      text: 'Green, Nottingham yakınında bir değirmenciydi ve okula yalnız birkaç yıl gitti. Matematiği kendi kendine öğrendi.\n\n1828\'de elektrik ve manyetizma üzerine bir deneme yayımladı. Teorem bu çalışmadan çıktı. Değeri, ölümünden sonra Kelvin onu yeniden bulunca anlaşıldı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Maxwell denklemleri: elektrik alanın diverjansı yük yoğunluğuyla orantılıdır.\n- Sıkıştırılamaz akışkanda (su) hız alanının diverjansı $0$\'dır. Tahtada: $\\mathbf{F} = (x, -y)$.\n- **Planimetre**: haritadaki bir gölün sınırını izleyen bu alet, Green teoremiyle alanı ölçer.',
      viz: flow((x, y) => [x, -y]),
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\operatorname{div} \\mathbf{F} = P_x + Q_y$: kaynak ölçüsü.\n- $\\operatorname{rot} \\mathbf{F} = Q_x - P_y$: dönme ölçüsü.\n- Green: sınır üzerindeki dolaşım $= \\iint_D \\operatorname{rot} \\mathbf{F} \\, dA$.\n\nKarıştırma: diverjansta **aynı** değişkenlere göre türev ($P_x$, $Q_y$), rotasyonelde **çapraz** türev ($Q_x$, $P_y$).',
      viz: {
        t: 'table',
        head: ['', 'div', 'rot'],
        rows: [
          ['Formül', '$P_x + Q_y$', '$Q_x - P_y$'],
          ['Ölçtüğü', 'kaynak', 'dönme'],
          ['$(x, y)$', '$2$', '$0$'],
          ['$(-y, x)$', '$0$', '$2$'],
        ],
      },
    },
  ],
  gens: [
    // divergence at a point
    (r, lv) => {
      const P = randPoly(r, 2, lv === 1 ? 1 : lv === 2 ? 2 : 3);
      const Q = randPoly(r, 2, lv === 1 ? 1 : lv === 2 ? 2 : 3);
      const x = r.nz(-2, 2);
      const y = r.nz(-2, 2);
      const Px = dval(P, true, x, y);
      const Py = dval(P, false, x, y);
      const Qx = dval(Q, true, x, y);
      const Qy = dval(Q, false, x, y);
      return numQ({
        text: `$\\mathbf{F} = \\left(${show(P)}, \\; ${show(Q)}\\right)$ alanının $(${x}, ${y})$ noktasındaki diverjansı kaçtır?`,
        ans: Px + Qy,
        wrong: [Py + Qx, Qx - Py, Px - Qy, Px, val(P, x, y) + val(Q, x, y)],
        positive: false,
        sol: [`$P_x = ${tex(Px)}$ (noktada)`, `$Q_y = ${tex(Qy)}$ (noktada)`, `$\\operatorname{div} \\mathbf{F} = P_x + Q_y = ${tex(Px + Qy)}$`],
      });
    },
    // divergence and rotation together
    (r, lv) => {
      let Px: number, Py: number, Qx: number, Qy: number, F: string, where: string;
      if (lv === 1) {
        const [a, b, c, d] = [r.int(-4, 4), r.nz(-4, 4), r.nz(-4, 4), r.int(-4, 4)];
        [Px, Py, Qx, Qy] = [a, b, c, d];
        F = `\\left(${sum([[a, 'x'], [b, 'y']])}, \\; ${sum([[c, 'x'], [d, 'y']])}\\right)`;
        where = 'her noktada';
      } else {
        const P = randPoly(r, 2, lv === 2 ? 2 : 3);
        const Q = randPoly(r, 2, lv === 2 ? 2 : 3);
        const x = r.nz(-2, 2);
        const y = r.nz(-2, 2);
        [Px, Py, Qx, Qy] = [dval(P, true, x, y), dval(P, false, x, y), dval(Q, true, x, y), dval(Q, false, x, y)];
        F = `\\left(${show(P)}, \\; ${show(Q)}\\right)`;
        where = `$(${x}, ${y})$ noktasında`;
      }
      const dv = Px + Qy;
      const rt = Qx - Py;
      const o = (d: number, t: number) => `$\\operatorname{div} = ${tex(d)}$, $\\operatorname{rot} = ${tex(t)}$`;
      const right = o(dv, rt);
      return mcq({
        text: `$\\mathbf{F} = ${F}$ için ${where} diverjans ve rotasyonel nedir?`,
        right,
        wrong: four(right, [o(rt, dv), o(dv, -rt), o(Px - Qy, rt), o(dv, Qx + Py), o(Py + Qx, rt)], [o(dv + 1, rt), o(dv, rt + 1), o(dv - 1, rt - 1)]),
        sol: [`$P_x = ${tex(Px)}$, $P_y = ${tex(Py)}$, $Q_x = ${tex(Qx)}$, $Q_y = ${tex(Qy)}$`, `$\\operatorname{div} = P_x + Q_y = ${tex(dv)}$`, `$\\operatorname{rot} = Q_x - P_y = ${tex(rt)}$`],
      });
    },
    // Green's theorem on a rectangle
    (r, lv) => {
      const pp = r.int(1, 4);
      const q = r.int(1, 4);
      const R = `$C$, $[0, ${pp}] \\times [0, ${q}]$ dikdörtgeninin sınırı (saat yönünün tersine)`;
      if (lv === 1) {
        const a = r.nz(-4, 4);
        const b = r.nz(-4, 4);
        const ex = r.nz(-3, 3);
        // P = -b y + ex x^2, Q = a x: Q_x - P_y = a + b
        const Pt: [number, string][] = [[-b, 'y'], [ex, 'x^{2}']];
        const ans = (a + b) * pp * q;
        return numQ({
          text: `${R}. $\\oint_C (${sum(Pt)}) \\, dx + ${a === 1 ? '' : a === -1 ? '-' : a}x \\, dy$ kaçtır?`,
          ans,
          wrong: [-ans, (a - b) * pp * q, a + b, (a + b) * (pp + q)],
          positive: false,
          sol: [`$Q_x = ${a}$, $P_y = ${-b}$`, `$Q_x - P_y = ${a + b}$`, `Green: $\\iint_D ${a + b} \\, dA = ${a + b} \\cdot ${pp * q} = ${ans}$`],
        });
      }
      if (lv === 2) {
        // al is odd, so 2 ga - al is never 0
        const al = r.pick([-3, -1, 1, 3]);
        const ga = r.nz(-3, 3);
        const be = r.nz(-3, 3);
        // P = al x y, Q = ga x^2 + be y: Q_x - P_y = (2 ga - al) x
        const k = 2 * ga - al;
        const num = k * pp * pp * q;
        return fracQ({
          text: `${R}. $\\oint_C ${sum([[al, 'xy']])} \\, dx + (${sum([[ga, 'x^{2}'], [be, 'y']])}) \\, dy$ kaçtır?`,
          ans: [num, 2],
          wrong: [[-num, 2], [num, 1], [(2 * ga + al) * pp * pp * q, 2], [k * pp * q, 1]],
          sol: [`$Q_x = ${sum([[2 * ga, 'x']])}$, $P_y = ${sum([[al, 'x']])}$`, `$Q_x - P_y = ${sum([[k, 'x']])}$`, `$\\iint_D ${k}x \\, dA = ${k} \\cdot \\frac{${pp * pp}}{2} \\cdot ${q} = ${fr(num, 2)}$`],
        });
      }
      const al = r.nz(-3, 3);
      const ga = r.pick([-3, -1, 1, 3]);
      const de = r.nz(-3, 3);
      const k = ga - 2 * al;
      // P = al y^2 + de x, Q = ga x y: Q_x - P_y = (ga - 2 al) y
      const num = k * pp * q * q;
      return fracQ({
        text: `${R}. $\\oint_C (${sum([[al, 'y^{2}'], [de, 'x']])}) \\, dx + ${sum([[ga, 'xy']])} \\, dy$ kaçtır?`,
        ans: [num, 2],
        wrong: [[-num, 2], [num, 1], [(ga + 2 * al) * pp * q * q, 2], [k * pp * pp * q, 2]],
        sol: [`$Q_x = ${sum([[ga, 'y']])}$, $P_y = ${sum([[2 * al, 'y']])}$`, `$Q_x - P_y = ${sum([[k, 'y']])}$`, `$\\iint_D ${k}y \\, dA = ${k} \\cdot ${pp} \\cdot \\frac{${q * q}}{2} = ${fr(num, 2)}$`],
      });
    },
  ],
};

export default [cokDegiskenli, kismiTurev, gradyan, ekstremum, katliIntegral, vektorAnalizi] satisfies Lesson[];
