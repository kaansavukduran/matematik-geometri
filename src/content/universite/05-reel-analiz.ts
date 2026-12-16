// Üniversite · Reel analiz
import type { Lesson } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, simp, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** a rounded number for captions */
const rd = (x: number, k = 3) => tex(Math.round(x * 10 ** k) / 10 ** k);

// ---------------------------------------------------------------- Metrik uzaylar
const metrikUzay: Lesson = {
  id: 'uni-metrik-uzay',
  goal: 'Bir uzaklık fonksiyonunun metrik olup olmadığını denetleyebilir, öklid, taksi ve maksimum metriklerini hesaplayabilir ve açık topu çizebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Kuş, $A$\'dan $B$\'ye düz uçar: $5$ birim. Taksi ise sokak ızgarasında gider: $4 + 3 = 7$ birim.\n\nİkisi de "uzaklık" ama sonuçları farklı. Hangi fonksiyonlara uzaklık diyebiliriz? Limit ve süreklilik yalnız bu soruya dayanır.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 3], C: [4, 0] },
        segs: [{ s: 'AB', label: '5', tone: 'info' }, { s: 'AC', label: '4', tone: 'acc', dash: true }, { s: 'CB', label: '3', tone: 'acc', dash: true }],
        hide: ['C'],
        axes: true,
      },
    },
    {
      k: 'explain',
      text: '$X$ bir küme olsun. $d: X \\times X \\to \\mathbb{R}$ her $x, y, z \\in X$ için şunları sağlıyorsa bir **metrik**tir:\n- $d(x, y) \\ge 0$ ve $d(x, y) = 0 \\iff x = y$\n- $d(x, y) = d(y, x)$ (simetri)\n- $d(x, z) \\le d(x, y) + d(y, z)$ (üçgen eşitsizliği)\n\n$(X, d)$ ikilisine **metrik uzay** denir.',
      rule: 'Metrik: $d \\ge 0$, $d(x, y) = 0 \\iff x = y$, simetri, üçgen eşitsizliği $d(x, z) \\le d(x, y) + d(y, z)$.',
      viz: {
        t: 'geo',
        pts: { x: [0, 0], y: [3.6, 2], z: [6, 0] },
        segs: [{ s: 'xy', label: 'd(x, y)', tone: 'acc' }, { s: 'yz', label: 'd(y, z)', tone: 'acc' }, { s: 'xz', label: 'd(x, z)', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      text: '$\\mathbb{R}^2$\'de $x = (x_1, x_2)$, $y = (y_1, y_2)$ için üç metrik:\n- Öklid: $d_2 = \\sqrt{(x_1 - y_1)^2 + (x_2 - y_2)^2}$\n- Taksi: $d_1 = |x_1 - y_1| + |x_2 - y_2|$\n- Maksimum: $d_\\infty = \\max(|x_1 - y_1|, |x_2 - y_2|)$\n\nHer zaman $d_\\infty \\le d_2 \\le d_1$.',
      rule: '$d_1 = \\sum |x_i - y_i|$, $d_2 = \\sqrt{\\sum (x_i - y_i)^2}$, $d_\\infty = \\max |x_i - y_i|$ ve $d_\\infty \\le d_2 \\le d_1$.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 3], C: [4, 0], E: [8.6, 0] },
        segs: [{ s: 'AB', label: '5', tone: 'info' }, { s: 'AC', label: '4', tone: 'acc' }, { s: 'CB', label: '3', tone: 'acc' }],
        texts: [{ at: [6.7, 2.5], s: 'd₁ = 4 + 3 = 7', tone: 'acc' }, { at: [6.7, 1.5], s: 'd₂ = 5', tone: 'info' }, { at: [6.7, 0.5], s: 'd∞ = 4', tone: 'vio' }],
        hide: ['C', 'E'],
      },
    },
    {
      k: 'quiz',
      text: '$P = (-1, 3)$ ve $Q = (2, -1)$ için taksi uzaklığı $d_1(P, Q)$ kaçtır?',
      viz: { t: 'geo', pts: { P: [-1, 3], Q: [2, -1], R: [-1, -1] }, segs: [{ s: 'PR', tone: 'acc', dash: true }, { s: 'RQ', tone: 'acc', dash: true }], hide: ['R'], axes: true },
      options: ['$5$', '$4$', '$7$', '$25$', '$1$'],
      answer: 2,
      why: 'Farklar $|{-1} - 2| = 3$ ve $|3 - (-1)| = 4$. $d_1 = 3 + 4 = 7$. $5$, öklid uzaklığıdır; $4$, maksimum uzaklığıdır; $1$, işaretli farkları toplamaktır.',
    },
    {
      k: 'explain',
      text: '$x$ merkezli, $r$ yarıçaplı **açık top**: $B(x, r) = \\{y : d(x, y) < r\\}$. Biçimi metriğe bağlıdır.\n\nSürgüyle $p$\'yi değiştir: $|x_1|^p + |x_2|^p < 1$ birim topu. $p = 1$ taksi, $p = 2$ öklid; $p$ büyüdükçe maksimum metriğinin karesine yaklaşır.',
      rule: 'Açık top: $B(x, r) = \\{y : d(x, y) < r\\}$. Birim top taksi metriğinde eşkenar dörtgen, öklidde daire, maksimumda karedir.',
      viz: {
        t: 'dyn',
        param: { label: 'p', min: 1, max: 10, step: 0.5, value: 2 },
        view: (pp) => ({
          t: 'plot',
          x: [-1.5, 1.5],
          y: [-1.5, 1.5],
          fns: [
            { f: (x) => (1 - Math.abs(x) ** pp) ** (1 / pp), from: -1, to: 1, tone: 'acc' },
            { f: (x) => -((1 - Math.abs(x) ** pp) ** (1 / pp)), from: -1, to: 1, tone: 'acc' },
          ],
          xLabel: 'x₁',
          yLabel: 'x₂',
          equal: true,
        }),
        caption: (pp) => (pp === 1 ? '$p = 1$: taksi metriği, birim top bir eşkenar dörtgen.' : pp === 2 ? '$p = 2$: öklid metriği, birim top bir daire.' : `$p = ${tex(pp)}$: ${pp > 2 ? 'kareye yaklaşıyor (maksimum metriği).' : 'dörtgen ile daire arasında.'}`),
      },
    },
    {
      k: 'explain',
      text: '$U \\subseteq X$ olsun. $U$\'nun her $x$ noktası için $B(x, r) \\subseteq U$ olan bir $r > 0$ varsa $U$ **açık küme**dir: her noktanın çevresinde biraz boşluk vardır.\n\n$d_1$, $d_2$, $d_\\infty$ aynı açık kümeleri verir: birinin her topunun içine diğerinin bir topu sığar.',
      rule: 'Açık küme: her noktası için içinde kalan bir açık top vardır.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], x: [-1.2, 0.2], y: [2.1, -0.3] },
        ellipses: [{ c: 'O', rx: 3.2, ry: 1.8, fill: 'acc', tone: 'acc', dash: true }],
        circles: [{ c: 'x', r: 1.1, tone: 'info' }, { c: 'y', r: 0.5, tone: 'info' }],
        texts: [{ at: [0.7, 1.15], s: 'U', tone: 'acc' }],
        hide: ['O'],
      },
    },
    {
      k: 'example',
      text: 'Teorem: her açık top bir açık kümedir. İspat (üçgen eşitsizliğiyle).',
      viz: {
        t: 'dyn',
        param: { label: 'd(x, y)', min: 0.1, max: 0.9, step: 0.05, value: 0.4 },
        view: (t) => ({
          t: 'geo',
          pts: { x: [0, 0], y: [t, 0], P: [1, 0], Q: [0, -1] },
          circles: [{ c: 'x', r: 1, tone: 'acc', dash: true }, { c: 'y', r: 1 - t, tone: 'info', fill: 'info' }],
          segs: [{ s: 'xy', tone: 'acc' }, { s: 'yP', tone: 'info' }],
          texts: [{ at: [t / 2, -0.14], s: 'd(x, y)', tone: 'acc' }, { at: [(1 + t) / 2, -0.14], s: 's', tone: 'info' }, { at: [-0.5, 0.55], s: 'B(x, r)', tone: 'acc' }],
          hide: ['P', 'Q'],
        }),
        caption: (t) => `$r = 1$, $d(x, y) = ${rd(t, 2)}$: $s = 1 - ${rd(t, 2)} = ${rd(1 - t, 2)} > 0$. $B(y, s)$ içeride kalır.`,
        play: true,
      },
      lines: [
        '$y \\in B(x, r)$ al. $s = r - d(x, y) > 0$ olsun.',
        '$B(y, s) \\subseteq B(x, r)$ olduğunu göstereceğiz.',
        '$z \\in B(y, s)$ al: $d(y, z) < s$',
        'Üçgen eşitsizliği: $d(x, z) \\le d(x, y) + d(y, z) < d(x, y) + s = r$',
        'Yani $z \\in B(x, r)$. Her $y$ için bir boşluk bulundu: top açıktır.',
      ],
    },
    {
      k: 'input',
      text: '$\\mathbb{R}^3$\'te $x = (2, -3, 5)$ ve $y = (-1, 1, 4)$ için $d_\\infty(x, y)$ kaçtır?',
      answer: 4,
      hints: ['Her koordinatta farkın mutlak değerini al.', '$|2 - (-1)|$, $|-3 - 1|$, $|5 - 4|$; en büyüğü hangisi?'],
      solution: 'Farklar $3, 4, 1$. En büyüğü $4$: $d_\\infty = 4$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$d(x, y) = (x - y)^2$, $\\mathbb{R}$\'de bir metrik **değildir**. İlk iki koşul sağlanır ama üçgen eşitsizliği bozulur:\n\n$d(0, 2) = 4$, oysa $d(0, 1) + d(1, 2) = 1 + 1 = 2$.\n\nKare almak uzak noktaları "fazla uzak" yapar. Üçgen eşitsizliğini her zaman ayrıca denetle.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [1, 0], C: [2, 0], M: [0.5, 0], N: [1.5, 0] },
        segs: [{ s: 'AC', tone: 'dim' }],
        arcs: [{ c: 'M', from: 'B', to: 'A', tone: 'ok', label: 'd = 1' }, { c: 'N', from: 'C', to: 'B', tone: 'ok', label: 'd = 1' }, { c: 'B', from: 'A', to: 'C', tone: 'err', label: 'd = 4' }],
        texts: [{ at: [-0.14, -0.16], s: '0' }, { at: [1, -0.2], s: '1' }, { at: [2.14, -0.16], s: '2' }],
        hide: ['A', 'B', 'C', 'M', 'N'],
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi $\\mathbb{R}$ üzerinde bir metriktir?',
      options: ['$d(x, y) = (x - y)^2$', '$d(x, y) = |x^3 - y^3|$', '$d(x, y) = |x^2 - y^2|$', '$d(x, y) = x - y$', '$d(x, y) = |x| + |y|$'],
      answer: 1,
      why: '$x \\mapsto x^3$ birebir olduğundan $|x^3 - y^3| = 0$ ancak $x = y$ iken. $|x^2 - y^2|$ için $d(1, -1) = 0$. $x - y$ negatif olabilir. $|x| + |y|$ için $d(1, 1) \\ne 0$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1906 ve 1914',
      who: 'Maurice Fréchet ve Felix Hausdorff',
      text: 'Fréchet doktora tezinde uzaklığı yalnız birkaç kuralla tanımladı. Böylece limit, noktalardan fonksiyonlara kadar her nesne için konuşulabildi.\n\n"Metrik uzay" adını Hausdorff, küme kuramı kitabında verdi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Makine öğrenmesinde $k$ en yakın komşu yöntemi, metriği seçerek çalışır: taksi metriği aykırı değerlere daha az duyarlıdır.\n- Yazım denetimi, iki sözcük arasındaki düzenleme uzaklığını (Levenshtein metriği) kullanır.\n- Hata düzelten kodlar, iki bit dizisinin kaç yerde farklı olduğunu sayan Hamming metriğiyle tasarlanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Metrik: pozitiflik, simetri, üçgen eşitsizliği.\n- $d_1$, $d_2$, $d_\\infty$: birim topları dörtgen, daire, kare.\n- Açık küme: her noktanın çevresinde içeride kalan bir top var.\n\nKarıştırma: $(x - y)^2$ gibi "uzaklığa benzeyen" her fonksiyon metrik değildir; **üçgen eşitsizliği** belirleyicidir.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [1, 0], B: [0, 1], C: [-1, 0], D: [0, -1], E: [1, 1], F: [-1, 1], G: [-1, -1], H: [1, -1] },
        polys: [{ p: 'EFGH', tone: 'vio' }, { p: 'ABCD', tone: 'acc', fill: 'acc' }],
        circles: [{ c: 'O', r: 1, tone: 'info' }],
        texts: [{ at: [0, 0], s: 'd₁', tone: 'acc' }, { at: [0.6, 0.6], s: 'd₂', tone: 'info' }, { at: [0.84, 0.86], s: 'd∞', tone: 'vio' }],
        hide: ['O', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      },
    },
  ],
  gens: [
    // distances between two points
    (r, lv) => {
      const dim = lv === 3 ? 3 : 2;
      let diff: number[];
      if (lv === 1) diff = [r.nz(-6, 6), r.nz(-6, 6)];
      else if (lv === 2) {
        const [a, b] = r.pick([[3, 4], [5, 12], [6, 8], [8, 15], [9, 12]] as const);
        diff = r.shuffle([a * (r.bool() ? 1 : -1), b * (r.bool() ? 1 : -1)]);
      } else {
        const [a, b, c] = r.pick([[1, 2, 2], [2, 3, 6], [1, 4, 8], [2, 6, 9], [4, 4, 7]] as const);
        const k = r.int(1, 2);
        diff = r.shuffle([a * k, -b * k, c * k]);
      }
      const x = Array.from({ length: dim }, () => r.int(-5, 5));
      const y = x.map((v, i) => v + diff[i]);
      const d1 = diff.reduce((s, v) => s + Math.abs(v), 0);
      const d2 = Math.sqrt(diff.reduce((s, v) => s + v * v, 0));
      const di = Math.max(...diff.map(Math.abs));
      const kind = lv === 1 ? r.pick(['1', '∞'] as const) : r.pick(['1', '2', '∞'] as const);
      const ans = kind === '1' ? d1 : kind === '2' ? d2 : di;
      const name = kind === '1' ? 'd_1' : kind === '2' ? 'd_2' : 'd_\\infty';
      const pt = (v: number[]) => `(${v.map(tex).join(', ')})`;
      return numQ({
        text: `$\\mathbb{R}^${dim}$\'te $x = ${pt(x)}$ ve $y = ${pt(y)}$ için $${name}(x, y)$ kaçtır?`,
        ans,
        wrong: [d1, Number.isInteger(d2) ? d2 : d1 + 1, di, Math.abs(diff.reduce((s, v) => s + v, 0)), diff.reduce((s, v) => s + v * v, 0)],
        sol: [`Koordinat farklarının mutlak değerleri: $${diff.map((v) => Math.abs(v)).join(', ')}$`, kind === '1' ? `Topla: $d_1 = ${d1}$` : kind === '2' ? `Karelerin toplamı: $${diff.reduce((s, v) => s + v * v, 0)}$, karekök: $d_2 = ${tex(d2)}$` : `En büyüğü: $d_\\infty = ${di}$`],
      });
    },
    // lattice points in a ball
    (r, lv) => {
      const rad = r.int(2, 8);
      const cases = [
        { m: 'd_\\infty', closed: true, f: (k: number) => (2 * k + 1) ** 2, how: `$|x| \\le ${rad}$ ve $|y| \\le ${rad}$: her koordinat için $${2 * rad + 1}$ seçenek.` },
        { m: 'd_1', closed: true, f: (k: number) => 2 * k * k + 2 * k + 1, how: `$|x| + |y| \\le ${rad}$: $x = 0$ için $${2 * rad + 1}$, $|x| = j$ için $2(${rad} - j) + 1$ nokta.` },
        { m: 'd_1', closed: false, f: (k: number) => 2 * k * k - 2 * k + 1, how: `$|x| + |y| < ${rad}$, yani $|x| + |y| \\le ${rad - 1}$ (tam sayılarda).` },
        { m: 'd_\\infty', closed: false, f: (k: number) => (2 * k - 1) ** 2, how: `$|x| < ${rad}$ ve $|y| < ${rad}$: her koordinat için $${2 * rad - 1}$ seçenek.` },
      ];
      const c = lv === 1 ? cases[0] : lv === 2 ? cases[1] : r.pick([cases[2], cases[3]]);
      const ans = c.f(rad);
      return numQ({
        text: `$\\mathbb{R}^2$\'de $${c.m}$ metriğine göre ${c.closed ? `$\\{y : ${c.m}(0, y) \\le ${rad}\\}$ kapalı topunda` : `$B(0, ${rad})$ açık topunda`} iki koordinatı da tam sayı olan kaç nokta vardır?`,
        ans,
        wrong: [...cases.map((k) => k.f(rad)), Math.round(Math.PI * rad * rad), (2 * rad + 1) ** 2 - 1],
        sol: [c.how, ...(c === cases[1] ? [`Toplam: $(2 \\cdot ${rad} + 1) + 2\\sum_{j=1}^{${rad}} (2(${rad} - j) + 1) = 2 \\cdot ${rad}^2 + 2 \\cdot ${rad} + 1$`] : c === cases[2] ? [`$${rad - 1}$ yarıçaplı kapalı taksi topu: $2 \\cdot ${rad - 1}^2 + 2 \\cdot ${rad - 1} + 1$`] : []), `Yanıt: $${ans}$`],
      });
    },
    // which function is a metric
    (r) => {
      const k = r.int(2, 9);
      const yes: [string, string][] = [
        [`$d(x, y) = ${k}|x - y|$`, 'Mutlak değer metriğinin pozitif bir katı yine metriktir.'],
        ['$d(x, y) = |x^3 - y^3|$', '$x^3$ birebir: $\\mathbb{R}$\'yi kendine birebir eşleyip mutlak değer almak metrik verir.'],
        ['$d(x, y) = \\min(1, |x - y|)$', 'Üçgen eşitsizliği iki durumda da korunur; uzaklık yalnız $1$\'de kesilir.'],
        ['$d(x, y) = \\frac{|x - y|}{1 + |x - y|}$', '$t \\mapsto \\frac{t}{1 + t}$ artan ve alt toplamsal: üçgen eşitsizliği korunur.'],
        ['$d(x, y) = \\sqrt{|x - y|}$', '$\\sqrt{a + b} \\le \\sqrt{a} + \\sqrt{b}$: üçgen eşitsizliği korunur.'],
        [`$d(x, y) = |e^{${k}x} - e^{${k}y}|$`, `$e^{${k}x}$ birebir: birebir eşlemeden sonra mutlak değer metrik verir.`],
        ['$d(x, y) = 1$ ($x \\ne y$), $d(x, x) = 0$', 'Ayrık metrik: üçgen eşitsizliğinin sağ tarafı en az $1$.'],
      ];
      const no = ['$d(x, y) = (x - y)^2$', '$d(x, y) = |x^2 - y^2|$', '$d(x, y) = x - y$', '$d(x, y) = |x| + |y|$', `$d(x, y) = |x - y| + ${k}$`, '$d(x, y) = |\\sin x - \\sin y|$'];
      const [right, why] = r.pick(yes);
      return mcq({
        text: 'Hangisi $\\mathbb{R}$ üzerinde bir metriktir?',
        right,
        wrong: r.shuffle(no).slice(0, 4),
        sol: ['Dört koşulu denetle: $d \\ge 0$, $d = 0 \\iff x = y$, simetri, üçgen eşitsizliği.', why, 'Diğerleri: $(x - y)^2$ üçgeni bozar; $|x^2 - y^2|$ ve $|\\sin x - \\sin y|$ farklı noktalara $0$ verir; $x - y$ negatif olur; sabit eklemek $d(x, x) \\ne 0$ yapar.'],
      });
    },
  ],
};

// ---------------------------------------------------------------- Cauchy dizileri ve tamlık
const ALT = Array.from({ length: 31 }, (_, n) => {
  let s = 0;
  for (let k = 1; k <= n; k++) s += (k % 2 ? 1 : -1) / k;
  return s;
});
/** x_n = 1 + (-1)^n / n: the terms after N lie within 1/N of 1 */
const OSC = (n: number) => 1 + (n % 2 ? -1 : 1) / n;
/** Newton iterates for √2: 1, 3/2, 17/12, 577/408 */
const NEWTON2 = [1, 3 / 2, 17 / 12, 577 / 408];

const cauchyDizisi: Lesson = {
  id: 'uni-cauchy-dizisi',
  goal: 'Bir dizinin Cauchy olup olmadığını denetleyebilir, tam metrik uzayı tanımlayabilir ve $\\mathbb{Q}$\'nun neden tam olmadığını gösterebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$1$; $1{,}4$; $1{,}41$; $1{,}414$; $\\dots$ dizisinin terimleri rasyoneldir ve birbirine giderek yaklaşır.\n\nAma limiti $\\sqrt{2}$, rasyonel değildir. Yalnız $\\mathbb{Q}$\'yu bilen biri bu dizinin "bir yere gittiğini" söyleyemez. Limiti bilmeden yakınsamayı nasıl anlarız?',
      viz: {
        t: 'plot',
        x: [0, 7],
        y: [0.9, 1.55],
        pts: [1, 1.4, 1.41, 1.414, 1.4142, 1.41421].map((v, i) => ({ x: i + 1, y: v, tone: 'acc' as const })),
        hlines: [Math.SQRT2],
        segs: [{ a: [0, Math.SQRT2], b: [0.9, Math.SQRT2], tone: 'err', label: '√2 ∉ ℚ' }],
        xLabel: 'n',
      },
    },
    {
      k: 'explain',
      text: '$(x_n)$ bir metrik uzayda dizi olsun. Her $\\varepsilon > 0$ için öyle bir $N$ varsa ki\n\n$$m, n \\ge N \\implies d(x_m, x_n) < \\varepsilon$$\n\noluyorsa $(x_n)$ bir **Cauchy dizisi**dir. Tanımda limit yok: yalnız terimlerin birbirine uzaklığı var.',
      rule: 'Cauchy dizisi: her $\\varepsilon > 0$ için bir $N$ vardır; $m, n \\ge N$ ise $d(x_m, x_n) < \\varepsilon$.',
      viz: {
        t: 'plot',
        x: [0, 17],
        y: [0, 1.6],
        areas: [{ f: () => 1.25, g: () => 0.75, from: 4.5, to: 17, tone: 'info' }],
        segs: [{ a: [16.6, 0.75], b: [16.6, 1.25], tone: 'info', label: 'ε' }],
        pts: [
          ...Array.from({ length: 16 }, (_, i) => i + 1).filter((n) => n !== 6 && n !== 9).map((n) => ({ x: n, y: OSC(n), tone: n >= 5 ? ('acc' as const) : ('dim' as const) })),
          { x: 6, y: OSC(6), tone: 'warn', label: 'xₘ' },
          { x: 9, y: OSC(9), tone: 'warn', label: 'xₙ' },
        ],
        vlines: [5],
        xLabel: 'n',
      },
    },
    {
      k: 'explain',
      text: 'Dizi: $s_n = 1 - \\frac{1}{2} + \\frac{1}{3} - \\dots \\pm \\frac{1}{n}$. Sürgüyle $N$\'yi seç. Kesikli çizgiler, $N$\'den sonraki bütün terimleri içine alan şerit.\n\n$N$ büyüdükçe şerit daralır: Cauchy koşulu budur.',
      viz: {
        t: 'dyn',
        param: { label: 'N', min: 1, max: 20, step: 1, value: 3 },
        view: (N) => {
          const tail = ALT.slice(N, 31);
          return {
            t: 'plot',
            x: [0, 31],
            y: [0.4, 1.05],
            pts: ALT.slice(1).map((s, i) => ({ x: i + 1, y: s, tone: i + 1 >= N ? ('acc' as const) : ('dim' as const) })),
            hlines: [Math.max(...tail), Math.min(...tail)],
            xLabel: 'n',
          };
        },
        caption: (N) => `$m, n \\ge ${N}$ için $|s_m - s_n| \\le \\frac{1}{${N + 1}} \\approx ${rd(1 / (N + 1))}$`,
        play: true,
      },
    },
    {
      k: 'example',
      text: 'Teorem: her yakınsak dizi Cauchy dizisidir.',
      lines: [
        '$x_n \\to L$ olsun. $\\varepsilon > 0$ ver.',
        'Yakınsaklık: $n \\ge N$ ise $d(x_n, L) < \\frac{\\varepsilon}{2}$ olan bir $N$ var.',
        '$m, n \\ge N$ al. Üçgen eşitsizliği: $d(x_m, x_n) \\le d(x_m, L) + d(L, x_n)$',
        'Toplam $< \\frac{\\varepsilon}{2} + \\frac{\\varepsilon}{2} = \\varepsilon$',
        'Tersi her uzayda doğru değil: limit uzayın dışında kalabilir.',
      ],
      viz: {
        t: 'dyn',
        param: { label: 'ε', min: 0.2, max: 1, step: 0.05, value: 0.5 },
        view: (e) => {
          const N = Math.floor(2 / e + 1e-9) + 1;
          return {
            t: 'plot',
            x: [0, 31],
            y: [0, 2],
            areas: [{ f: () => 1 + e / 2, g: () => 1 - e / 2, from: N - 0.5, to: 31, tone: 'info' }],
            segs: [{ a: [0, 1], b: [1.6, 1], tone: 'ok', label: 'L' }],
            pts: Array.from({ length: 30 }, (_, i) => ({ x: i + 1, y: OSC(i + 1), tone: i + 1 >= N ? ('acc' as const) : ('dim' as const) })),
            xLabel: 'n',
          };
        },
        caption: (e) => `$L = 1$, $\\varepsilon = ${rd(e, 2)}$: $n \\ge ${Math.floor(2 / e + 1e-9) + 1}$ ise $|x_n - L| < \\frac{\\varepsilon}{2}$`,
      },
    },
    {
      k: 'quiz',
      text: '$x_n = \\frac{1}{n}$ dizisini $X = (0, 1]$ uzayında, $d(x, y) = |x - y|$ ile düşün. Hangisi doğrudur?',
      options: ['Cauchy değildir', 'Yakınsar, limiti $0$', 'Cauchy dizisidir ama $X$\'te yakınsamaz', 'Sınırsız olduğu için ıraksar', 'Yakınsar ama Cauchy değildir'],
      answer: 2,
      why: '$\\mathbb{R}$\'de $0$\'a yakınsadığı için Cauchydir. Ama $0 \\notin X$: $X$ içinde limiti yok. "Yakınsar ama Cauchy değil" ise hiçbir uzayda olmaz.',
    },
    {
      k: 'explain',
      text: 'Her Cauchy dizisi uzayın **içinde** bir limite yakınsıyorsa metrik uzaya **tam** denir.\n\n$\\mathbb{R}$ tamdır: bu, gerçel sayıların tamlık aksiyomunun bir sonucudur. $\\mathbb{Q}$ tam değildir. $\\mathbb{R}$, $\\mathbb{Q}$\'daki "delikleri" doldurarak elde edilir.',
      rule: 'Tam metrik uzay: her Cauchy dizisi uzayın içindeki bir noktaya yakınsar. $\\mathbb{R}$ tamdır, $\\mathbb{Q}$ değildir.',
      viz: {
        t: 'table',
        head: ['Uzay', 'Cauchy dizisi', 'Limit', 'Tam mı?'],
        rows: [
          ['$\\mathbb{R}$', 'her biri', 'içeride', 'evet'],
          ['$(0, 1]$', '$\\frac{1}{n}$', '$0 \\notin (0, 1]$', 'hayır'],
          ['$\\mathbb{Q}$', '$1;\\ 1{,}4;\\ 1{,}41;\\ \\dots$', '$\\sqrt{2} \\notin \\mathbb{Q}$', 'hayır'],
        ],
      },
    },
    {
      k: 'example',
      text: '$\\mathbb{Q}$ tam değil: rasyonel bir Cauchy dizisi kur, limitinin rasyonel olmadığını göster.',
      lines: [
        '$x_1 = 1$, $x_{n+1} = \\frac{1}{2}\\left(x_n + \\frac{2}{x_n}\\right)$ (Newton yöntemi). Her terim rasyonel.',
        '$x_2 = \\frac{3}{2}$, $x_3 = \\frac{17}{12}$, $x_4 = \\frac{577}{408}$',
        '$\\mathbb{R}$\'de bu dizi $\\sqrt{2}$\'ye yakınsar; demek ki Cauchydir.',
        'Limit $L$ ise $L = \\frac{1}{2}(L + \\frac{2}{L})$, yani $L^2 = 2$.',
        '$\\sqrt{2} \\notin \\mathbb{Q}$: dizi $\\mathbb{Q}$\'da Cauchy ama limiti $\\mathbb{Q}$\'da yok.',
      ],
      viz: {
        t: 'plot',
        x: [0, 5],
        y: [0.9, 1.6],
        hlines: [Math.SQRT2],
        segs: [{ a: [0, Math.SQRT2], b: [0.7, Math.SQRT2], tone: 'err', label: '√2' }],
        pts: NEWTON2.map((v, i) => ({ x: i + 1, y: v, tone: 'acc' as const, label: ['1', '3/2', '17/12', '577/408'][i] })),
        xLabel: 'n',
      },
    },
    {
      k: 'input',
      text: '$\\sqrt{3}$ için Newton dizisi: $x_1 = 1$, $x_{n+1} = \\frac{1}{2}\\left(x_n + \\frac{3}{x_n}\\right)$. $x_3$ kaçtır? (Kesir olarak yaz.)',
      answer: '7/4',
      hints: ['Önce $x_2 = \\frac{1}{2}(1 + 3)$ hesapla.', '$x_2 = 2$. Şimdi $x_3 = \\frac{1}{2}\\left(2 + \\frac{3}{2}\\right)$'],
      solution: '$x_2 = 2$, $x_3 = \\frac{1}{2} \\cdot \\frac{7}{2} = \\frac{7}{4}$. Gerçekten $\\left(\\frac{7}{4}\\right)^2 = \\frac{49}{16} \\approx 3{,}06$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Ardışık terimlerin farkı sıfıra gidiyor diye dizi Cauchy olmaz.\n\n$x_n = \\sqrt{n}$ için $x_{n+1} - x_n = \\frac{1}{\\sqrt{n + 1} + \\sqrt{n}} \\to 0$. Ama $x_{4n} - x_n = \\sqrt{n} \\to \\infty$.\n\nCauchy koşulu **her** $m, n \\ge N$ çiftini ister, yalnız komşuları değil.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 9, step: 1, value: 4 },
        view: (n) => ({
          t: 'plot',
          x: [0, 37],
          y: [0, 6.6],
          fns: [{ f: (x) => Math.sqrt(x), from: 0, to: 37, tone: 'dim' }],
          segs: [
            { a: [n, Math.sqrt(n)], b: [4 * n, Math.sqrt(n)], tone: 'dim', dash: true },
            { a: [4 * n, Math.sqrt(n)], b: [4 * n, 2 * Math.sqrt(n)], tone: 'warn', label: '√n' },
          ],
          pts: [
            { x: n, y: Math.sqrt(n), tone: 'acc', label: 'xₙ' },
            { x: 4 * n, y: 2 * Math.sqrt(n), tone: 'warn', label: 'x₄ₙ' },
          ],
          xLabel: 'n',
        }),
        caption: (n) => `Komşu fark $\\approx ${rd(Math.sqrt(n + 1) - Math.sqrt(n), 2)}$, ama $x_{${4 * n}} - x_{${n}} \\approx ${rd(Math.sqrt(n), 2)}$.`,
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi öklid metriğiyle **tam** bir metrik uzaydır?',
      options: ['$(0, 1]$', '$\\mathbb{Q}$', '$\\mathbb{R} \\setminus \\{0\\}$', '$[0, 1]$', '$\\mathbb{Q} \\cap [0, 1]$'],
      answer: 3,
      why: '$\\mathbb{R}$ tamdır ve kapalı bir alt küme Cauchy dizilerinin limitlerini içerir. $\\frac{1}{n}$ dizisi $(0, 1]$\'den ve $\\mathbb{R} \\setminus \\{0\\}$\'dan kaçar; Newton dizisi $\\mathbb{Q}$\'dan kaçar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1821 ve 1872',
      who: 'Augustin-Louis Cauchy, Georg Cantor, Richard Dedekind',
      text: 'Cauchy, terimleri birbirine yaklaşan dizilerin yakınsadığını kullandı ama bunu ispatlayamadı: gerçel sayının kesin tanımı yoktu.\n\nCantor gerçel sayıları rasyonel Cauchy dizileriyle, Dedekind kesimlerle tanımladı. İkisinin yayını da 1872\'dedir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Sayısal yöntemler durma ölçütü olarak $|x_{n+1} - x_n| < 10^{-8}$ kullanır: limiti bilmeden Cauchy koşulunu yoklar.\n- Banach sabit nokta teoremi tam uzaylarda çalışır: diferansiyel denklemlerin çözüm varlığı ve PageRank\'in yakınsaması buna dayanır.\n- Kuantum mekaniğinin durum uzayı tam bir uzaydır (Hilbert uzayı).',
      viz: {
        t: 'table',
        head: ['$n$', '$x_n$', '$|x_{n+1} - x_n|$'],
        rows: [
          ['$3$', '$1{,}416667$', '$0{,}0025$'],
          ['$4$', '$1{,}414216$', '$2{,}1 \\cdot 10^{-6}$'],
          ['$5$', '$1{,}41421356$', '$1{,}6 \\cdot 10^{-12}$'],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Cauchy dizisi: terimler sonunda birbirine istenildiği kadar yakın.\n- Yakınsak $\\implies$ Cauchy. Tersi yalnız **tam** uzaylarda.\n- $\\mathbb{R}$ tam, $\\mathbb{Q}$ tam değil.\n\nKarıştırma: "ardışık farklar $\\to 0$" ile "Cauchy" aynı değildir; $\\sqrt{n}$ buna örnektir.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], P: [-1.1, -0.2] },
        ellipses: [{ c: 'O', rx: 4, ry: 2.4, tone: 'info' }, { c: 'P', rx: 2.4, ry: 1.5, tone: 'acc', fill: 'acc' }],
        texts: [{ at: [0, 1.85], s: 'Cauchy', tone: 'info' }, { at: [-1.1, -0.2], s: 'Yakınsak', tone: 'acc' }, { at: [2.5, -0.2], s: 'ℚ: √2 dizisi', tone: 'vio' }],
        hide: ['O', 'P'],
        note: 'Tam uzayda iki küme çakışır.',
      },
    },
  ],
  gens: [
    // Newton iterates for sqrt(a)
    (r, lv) => {
      const a = r.pick([2, 3, 5, 6, 7, 10, 11]);
      const x1 = r.int(1, 3);
      const x2 = simp(x1 * x1 + a, 2 * x1);
      if (lv === 1)
        return fracQ({
          text: `$\\sqrt{${a}}$ için Newton dizisi: $x_1 = ${x1}$, $x_{n+1} = \\frac{1}{2}\\left(x_n + \\frac{${a}}{x_n}\\right)$. $x_2$ kaçtır?`,
          ans: [x2.n, x2.d],
          wrong: [[x1 * x1 + a, x1], [x1 * x1 - a, 2 * x1], [a, 2 * x1], [x1 + a, 2]],
          sol: [`$x_2 = \\frac{1}{2}\\left(${x1} + \\frac{${a}}{${x1}}\\right)$`, `$= \\frac{1}{2} \\cdot ${fr(x1 * x1 + a, x1)} = ${fr(x2.n, x2.d)}$`],
        });
      const x3 = simp(x2.n * x2.n + a * x2.d * x2.d, 2 * x2.n * x2.d);
      if (lv === 2)
        return fracQ({
          text: `$\\sqrt{${a}}$ için Newton dizisi: $x_1 = ${x1}$, $x_{n+1} = \\frac{1}{2}\\left(x_n + \\frac{${a}}{x_n}\\right)$. $x_3$ kaçtır?`,
          ans: [x3.n, x3.d],
          wrong: [[x2.n, x2.d], [x2.n * x2.n + a * x2.d * x2.d, x2.n * x2.d], [x2.n * x2.n - a * x2.d * x2.d, 2 * x2.n * x2.d], [x2.n + a * x2.d, 2 * x2.d]],
          sol: [`$x_2 = \\frac{1}{2}\\left(${x1} + \\frac{${a}}{${x1}}\\right) = ${fr(x2.n, x2.d)}$`, `$x_3 = \\frac{1}{2}\\left(${fr(x2.n, x2.d)} + ${fr(a * x2.d, x2.n)}\\right)$`, `$x_3 = ${fr(x3.n, x3.d)}$`],
        });
      const dn = x2.n * x3.d - x3.n * x2.d;
      const dd = x2.d * x3.d;
      return fracQ({
        text: `$\\sqrt{${a}}$ için Newton dizisi: $x_1 = ${x1}$, $x_{n+1} = \\frac{1}{2}\\left(x_n + \\frac{${a}}{x_n}\\right)$. Cauchy koşulunu yoklamak için $|x_3 - x_2|$ hesapla.`,
        ans: [Math.abs(dn), dd],
        wrong: [[x3.n, x3.d], [x2.n, x2.d], [Math.abs(dn), 2 * dd], [Math.abs(x2.n * x2.n - a * x2.d * x2.d), x2.d * x2.d]],
        sol: [`$x_2 = ${fr(x2.n, x2.d)}$`, `$x_3 = ${fr(x3.n, x3.d)}$`, `$|x_3 - x_2| = ${fr(Math.abs(dn), dd)}$`],
      });
    },
    // the N of the Cauchy condition
    (r, lv) => {
      const c = r.int(2, 9);
      const k = lv === 3 ? r.int(3, 30) : r.pick([10, 20, 50, 100]);
      if (lv < 3) {
        const shift = lv === 2 ? r.int(1, 5) : 0;
        const xn = lv === 1 ? `\\frac{${c}}{n}` : `\\frac{${shift}n + ${c}}{n}`;
        const N = c * k;
        return numQ({
          text: `$x_n = ${xn}$ dizisi için, her $m, n \\ge N$ çiftinde $|x_m - x_n| < ${fr(1, k)}$ olmasını sağlayan **en küçük** $N$ kaçtır?`,
          ans: N,
          wrong: [N - 1, N + 1, k, 2 * N, Math.ceil(N / 2)],
          sol: [...(shift ? [`$x_n = ${shift} + \\frac{${c}}{n}$: sabit terim farkta gider.`] : []), `$m, n \\ge N$ ise $\\frac{${c}}{m}$ ve $\\frac{${c}}{n}$ ikisi de $(0, \\frac{${c}}{N}]$ aralığında.`, `Farkları $\\frac{${c}}{N}$\'den küçüktür ve bu sınıra istenildiği kadar yaklaşır ($n = N$, $m \\to \\infty$).`, `Koşul: $\\frac{${c}}{N} \\le ${fr(1, k)}$, yani $N \\ge ${c} \\cdot ${k} = ${N}$`, `En küçük $N = ${N}$`],
        });
      }
      const ck = c * k;
      const N = Math.ceil(Math.sqrt(ck) - 1e-9);
      return numQ({
        text: `$x_n = \\frac{${c}}{n^2}$ dizisi için, her $m, n \\ge N$ çiftinde $|x_m - x_n| < ${fr(1, k)}$ olmasını sağlayan **en küçük** $N$ kaçtır?`,
        ans: N,
        wrong: [ck, N + 1, N - 1, Math.ceil(Math.sqrt(2 * ck))],
        sol: [`$m, n \\ge N$ ise terimler $(0, \\frac{${c}}{N^2}]$ aralığında: fark $\\frac{${c}}{N^2}$\'den küçük ve ona yaklaşır.`, `Koşul: $\\frac{${c}}{N^2} \\le ${fr(1, k)}$, yani $N^2 \\ge ${ck}$`, `$${N - 1}^2 = ${(N - 1) ** 2} < ${ck} \\le ${N ** 2} = ${N}^2$`, `En küçük $N = ${N}$`],
      });
    },
    // which space is complete
    (r) => {
      const a = r.int(-5, 3);
      const b = a + r.int(1, 6);
      const c = r.int(-5, 5);
      const yes: [string, string][] = [
        [`$[${a}, ${b}]$`, 'Kapalı aralık: içindeki Cauchy dizisinin $\\mathbb{R}$\'deki limiti de aralıktadır.'],
        ['$\\mathbb{R}$', 'Gerçel sayıların tamlığı.'],
        ['$\\mathbb{Z}$', '$\\mathbb{Z}$\'de bir Cauchy dizisi sonunda sabit olur (farklar $< 1$ olunca eşittir).'],
        [`$[${c}, \\infty)$`, 'Kapalı bir alt küme: limitler içeride kalır.'],
        ['$\\mathbb{R}^2$', 'Her koordinat bir gerçel Cauchy dizisidir; koordinatlar yakınsar.'],
      ];
      const no: [string, string][] = [
        [`$(${a}, ${b})$`, `$${a} + \\frac{1}{n}$ dizisi uç noktaya kaçar.`],
        ['$\\mathbb{Q}$', 'Newton dizisi $\\sqrt{2}$\'ye kaçar.'],
        [`$(${a}, ${b}]$`, `$${a} + \\frac{1}{n}$ dizisi uç noktaya kaçar.`],
        [`$\\mathbb{R} \\setminus \\{${c}\\}$`, `$${c} + \\frac{1}{n}$ dizisi çıkarılan noktaya kaçar.`],
        [`$\\mathbb{Q} \\cap [${a}, ${b}]$`, 'İrrasyonel bir noktaya yakınsayan rasyonel diziler var.'],
        ['$(0, \\infty)$', '$\\frac{1}{n}$ dizisi $0$\'a kaçar.'],
      ];
      const [right, why] = r.pick(yes);
      const ws = r.shuffle(no).slice(0, 4);
      return mcq({
        text: 'Öklid metriğiyle hangisi **tam** bir metrik uzaydır?',
        right,
        wrong: ws.map((w) => w[0]),
        sol: [why, `Örneğin ${ws[0][0]} tam değil: ${ws[0][1]}`, 'Kural: $\\mathbb{R}$\'nin bir alt kümesi tamdır $\\iff$ kapalıdır.'],
      });
    },
  ],
};

// ---------------------------------------------------------------- Düzgün süreklilik
const EPS = 0.5;

const duzgunSureklilik: Lesson = {
  id: 'uni-duzgun-sureklilik',
  goal: 'Süreklilik ile düzgün sürekliliği ayırt edebilir, verilen $\\varepsilon$ için $\\delta$ bulabilir ve bir fonksiyonun düzgün sürekli olmadığını dizilerle gösterebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir makine $f(x) = \\frac{1}{x}$ değerini hesaplıyor. Girişte $0{,}01$ hata var. Çıkıştaki hata ne kadar?\n\n$x = 10$ civarında çok küçük. $x = 0{,}02$ civarında çok büyük. Tek bir giriş hassasiyeti her yerde yetmiyor. Tahtada eşit genişlikte iki giriş aralığı var; çıkışlarına bak.',
      viz: {
        t: 'plot',
        x: [0, 2.6],
        y: [0, 3.8],
        fns: [{ f: (x) => 1 / x, from: 0.24, to: 2.6, tone: 'acc', label: 'y = 1/x' }],
        areas: [
          { f: (x) => 1 / x, from: 0.3, to: 0.5, tone: 'info' },
          { f: () => 1 / 0.3, g: () => 2, from: 0, to: 0.3, tone: 'info' },
          { f: (x) => 1 / x, from: 2, to: 2.2, tone: 'vio' },
          { f: () => 0.5, g: () => 1 / 2.2, from: 0, to: 2, tone: 'vio' },
        ],
      },
    },
    {
      k: 'explain',
      text: 'Süreklilik: her $x$ ve her $\\varepsilon > 0$ için bir $\\delta > 0$ var; $|y - x| < \\delta$ ise $|f(y) - f(x)| < \\varepsilon$. Burada $\\delta$, $x$\'e bağlı olabilir.\n\n**Düzgün süreklilik**: $\\delta$ yalnız $\\varepsilon$\'a bağlıdır; aynı $\\delta$ **bütün** $x$\'ler için çalışır.',
      rule: 'Düzgün sürekli: her $\\varepsilon > 0$ için tek bir $\\delta > 0$ vardır; her $x, y$ için $|x - y| < \\delta$ ise $|f(x) - f(y)| < \\varepsilon$.',
      viz: {
        t: 'table',
        head: ['', 'Süreklilik', 'Düzgün süreklilik'],
        rows: [
          ['Niceleyici sırası', '$\\forall x\\ \\forall \\varepsilon\\ \\exists \\delta$', '$\\forall \\varepsilon\\ \\exists \\delta\\ \\forall x$'],
          ['$\\delta$ neye bağlı', '$x$ ve $\\varepsilon$', 'yalnız $\\varepsilon$'],
          ['$\\frac{1}{x}$, $(0, 1)$', 'evet', 'hayır'],
        ],
      },
    },
    {
      k: 'explain',
      text: '$f(x) = \\frac{1}{x}$, $\\varepsilon = 0{,}5$. Sürgüyle $x_0$\'ı $0$\'a yaklaştır. Yatay şerit $f(x_0) \\pm \\varepsilon$; dikey çizgiler, işe yarayan en geniş $x_0 \\pm \\delta$.\n\n$\\delta$ sıfıra iner: bütün noktalara yetecek tek bir $\\delta$ yok.',
      viz: {
        t: 'dyn',
        param: { label: 'x₀', min: 0.3, max: 2, step: 0.1, value: 1 },
        view: (x0) => {
          const d = (EPS * x0 * x0) / (1 + EPS * x0);
          return {
            t: 'plot',
            x: [0, 2.6],
            y: [0, 4.5],
            fns: [{ f: (x) => 1 / x, from: 0.22, to: 2.6, tone: 'acc', label: 'y = 1/x' }],
            pts: [{ x: x0, y: 1 / x0, tone: 'info' }],
            hlines: [1 / x0 - EPS, 1 / x0 + EPS].filter((v) => v > 0),
            vlines: [x0 - d, x0 + d],
          };
        },
        caption: (x0) => `$x_0 = ${tex(Math.round(x0 * 10) / 10)}$: $\\delta = \\frac{\\varepsilon x_0^2}{1 + \\varepsilon x_0} \\approx ${rd((EPS * x0 * x0) / (1 + EPS * x0))}$`,
      },
    },
    {
      k: 'example',
      text: '$f(x) = x^2$, $[0, 1]$ aralığında düzgün süreklidir. $\\delta$\'yı bul.',
      lines: [
        '$x, y \\in [0, 1]$ için $|x^2 - y^2| = |x + y| \\cdot |x - y|$',
        '$x + y \\le 2$, yani $|x^2 - y^2| \\le 2|x - y|$',
        '$\\delta = \\frac{\\varepsilon}{2}$ seç.',
        '$|x - y| < \\delta$ ise $|x^2 - y^2| < 2 \\cdot \\frac{\\varepsilon}{2} = \\varepsilon$',
        '$\\delta$, $x$\'e bağlı değil: süreklilik düzgündür.',
      ],
      viz: {
        t: 'dyn',
        param: { label: 'x₀', min: 0, max: 1, step: 0.05, value: 0.5 },
        view: (x0) => {
          const a = Math.max(0, x0 - EPS / 2);
          const b = Math.min(1, x0 + EPS / 2);
          return {
            t: 'plot',
            x: [-0.1, 1.2],
            y: [-0.6, 1.6],
            areas: [{ f: () => x0 * x0 + EPS, g: () => x0 * x0 - EPS, from: a, to: b, tone: 'info' }],
            fns: [{ f: (x) => x * x, from: 0, to: 1, tone: 'acc', label: 'y = x²' }],
            pts: [{ x: x0, y: x0 * x0, tone: 'warn' }],
          };
        },
        caption: (x0) => `$\\varepsilon = 0{,}5$, $\\delta = 0{,}25$, $x_0 = ${rd(x0, 2)}$: eğri kutudan çıkmıyor. Aynı $\\delta$ her yerde yeter.`,
        play: true,
      },
    },
    {
      k: 'quiz',
      text: '$f(x) = 3x + 1$, $\\mathbb{R}$\'de tanımlı. $\\varepsilon = 0{,}6$ için işe yarayan **en büyük** $\\delta$ kaçtır?',
      options: ['$0{,}6$', '$1{,}8$', '$0{,}2$', '$0{,}3$', '$2$'],
      answer: 2,
      why: '$|f(x) - f(y)| = 3|x - y| < 0{,}6$ $\\iff$ $|x - y| < 0{,}2$. $1{,}8$, $\\varepsilon$ ile $3$\'ü çarpmaktır. Doğrusal fonksiyonda $\\delta = \\frac{\\varepsilon}{|a|}$, her yerde aynı.',
    },
    {
      k: 'example',
      text: '$f(x) = \\frac{1}{x}$, $(0, 1)$ aralığında düzgün sürekli **değildir**. Dizilerle göster.',
      lines: [
        'Düzgün sürekli olsaydı: $|x_n - y_n| \\to 0$ ise $|f(x_n) - f(y_n)| \\to 0$ olurdu.',
        '$x_n = \\frac{1}{n}$, $y_n = \\frac{1}{n + 1}$ seç.',
        '$|x_n - y_n| = \\frac{1}{n(n + 1)} \\to 0$',
        'Ama $|f(x_n) - f(y_n)| = |n - (n + 1)| = 1$, hiç küçülmüyor.',
        '$\\varepsilon = 1$ için hiçbir $\\delta$ işe yaramaz.',
      ],
      viz: {
        t: 'plot',
        x: [0, 0.6],
        y: [0, 5.6],
        fns: [{ f: (x) => 1 / x, from: 0.17, to: 0.6, tone: 'acc', label: 'y = 1/x' }],
        hlines: [2, 3, 4, 5],
        vlines: [1 / 2, 1 / 3, 1 / 4, 1 / 5],
        pts: [2, 3, 4, 5].map((n) => ({ x: 1 / n, y: n, tone: 'warn' as const })),
      },
    },
    {
      k: 'explain',
      text: 'Her $x, y$ için $|f(x) - f(y)| \\le L|x - y|$ olan bir $L$ varsa $f$ **Lipschitz** süreklidir. O zaman $\\delta = \\frac{\\varepsilon}{L}$ her yerde işe yarar.\n\nTürevli $f$ için ortalama değer teoreminden $L = \\sup |f\'|$ alınabilir. $\\sin x$ için $L = 1$.',
      rule: 'Lipschitz: $|f(x) - f(y)| \\le L|x - y|$. Lipschitz fonksiyon düzgün süreklidir: $\\delta = \\varepsilon / L$.',
      viz: {
        t: 'plot',
        x: [-3.5, 3.5],
        y: [-2.5, 2.5],
        fns: [
          { f: (x) => Math.sin(x), tone: 'acc', label: 'y = sin x' },
          { f: (x) => Math.sin(1) + (x - 1), tone: 'dim', dash: true },
          { f: (x) => Math.sin(1) - (x - 1), tone: 'dim', dash: true },
        ],
        pts: [{ x: 1, y: Math.sin(1), tone: 'warn' }],
        equal: true,
      },
    },
    {
      k: 'input',
      text: '$f(x) = 5x - 2$, $\\varepsilon = 0{,}1$. Her $x$ için işe yarayan en büyük $\\delta$ kaçtır? (Ondalık yaz.)',
      answer: '0,02',
      hints: ['$|f(x) - f(y)| = 5|x - y|$', '$5|x - y| < 0{,}1$ koşulunu $|x - y|$ için çöz.'],
      solution: '$|x - y| < \\frac{0{,}1}{5} = 0{,}02$. $\\delta = 0{,}02$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$x^2$, $[0, 1]$\'de düzgün sürekli; $\\mathbb{R}$\'de değil. $x = n$, $y = n + \\frac{1}{n}$ al: fark $\\to 0$, ama $y^2 - x^2 = 2 + \\frac{1}{n^2} > 2$.\n\nFark aralığın türündedir. **Heine–Cantor**: kapalı ve sınırlı bir aralıkta sürekli her fonksiyon düzgün süreklidir.',
      rule: 'Heine–Cantor: $[a, b]$ üzerinde sürekli her fonksiyon düzgün süreklidir.',
      viz: {
        t: 'table',
        head: ['$x$', '$y = x + \\frac{1}{x}$', '$y - x$', '$y^2 - x^2$'],
        rows: [
          ['$1$', '$2$', '$1$', '$3$'],
          ['$2$', '$2{,}5$', '$0{,}5$', '$2{,}25$'],
          ['$4$', '$4{,}25$', '$0{,}25$', '$2{,}0625$'],
          ['$10$', '$10{,}1$', '$0{,}1$', '$2{,}01$'],
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi verilen aralıkta düzgün süreklidir?',
      options: ['$\\frac{1}{x}$, $(0, 1)$', '$x^2$, $\\mathbb{R}$', '$\\sin x$, $\\mathbb{R}$', '$e^x$, $\\mathbb{R}$', '$\\sin(1/x)$, $(0, 1)$'],
      answer: 2,
      why: '$|\\sin x - \\sin y| \\le |x - y|$: Lipschitz, $L = 1$. $\\frac{1}{x}$ ve $\\sin(1/x)$, $0$ yakınında çok hızlı değişir; $x^2$ ve $e^x$ sonsuzda gittikçe dikleşir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1872',
      who: 'Eduard Heine',
      text: 'Dirichlet 1850\'lerdeki derslerinde kapalı aralıkta sürekli fonksiyonların bu özelliğini kullanıyordu. Heine, kavramı açıkça tanımlayıp kapalı aralık için ispatını yayımladı.\n\nAmaç, integralin varlığını sağlam temele oturtmaktı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bir fonksiyonu bilgisayarda ızgara üzerinde tablolarken tek bir adım boyu seçilir; düzgün süreklilik, bu adımla her yerde aynı hata sınırını garanti eder.\n- Sürekli fonksiyonların Riemann integrallenebilirliği bu özelliğe dayanır.\n- Bazı üretken yapay zekâ modelleri (WGAN) ağın Lipschitz sabitini sınırlayarak kararlı eğitilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Süreklilik: $\\delta$, $x$\'e bağlı olabilir. Düzgün: tek $\\delta$ her yerde.\n- Lipschitz $\\implies$ düzgün sürekli.\n- $[a, b]$\'de sürekli $\\implies$ düzgün sürekli.\n\nKarıştırma: $\\frac{1}{x}$, $(0, 1)$\'de **sürekli** ama **düzgün sürekli değil**.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], P: [-1, -0.3], Q: [-2.2, -0.6] },
        ellipses: [{ c: 'O', rx: 5.4, ry: 3.7, tone: 'vio' }, { c: 'P', rx: 4.2, ry: 2.6, tone: 'info' }, { c: 'Q', rx: 2.4, ry: 1.6, tone: 'acc', fill: 'acc' }],
        texts: [
          { at: [0.4, 2.85], s: 'Sürekli: 1/x, (0, 1)', tone: 'vio' },
          { at: [1.4, -0.3], s: 'Düzgün', tone: 'info' },
          { at: [1.4, -0.9], s: '√x, [0, ∞)', tone: 'info' },
          { at: [-2.2, -0.3], s: 'Lipschitz', tone: 'acc' },
          { at: [-2.2, -0.9], s: 'sin x', tone: 'acc' },
        ],
        hide: ['O', 'P', 'Q'],
      },
    },
  ],
  gens: [
    // delta for a linear function, or a Lipschitz constant
    (r, lv) => {
      if (lv < 3) {
        const a = lv === 1 ? r.int(2, 9) : r.nz(-12, 12);
        const b = r.int(-9, 9);
        const [en, ed] = lv === 1 ? [r.int(1, 4) * Math.abs(a), 1] : [r.int(1, 9), r.pick([10, 100])];
        const eps = en / ed;
        const ans = eps / Math.abs(a);
        return numQ({
          text: `$f(x) = ${a === -1 ? '-' : a === 1 ? '' : a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$, $\\varepsilon = ${tex(eps)}$. Her $x$ için işe yarayan **en büyük** $\\delta$ kaçtır?`,
          ans,
          wrong: [eps * Math.abs(a), eps, ans * 2, ans / 2],
          sol: [`$|f(x) - f(y)| = ${Math.abs(a)}|x - y|$`, `$${Math.abs(a)}|x - y| < ${tex(eps)}$ $\\iff$ $|x - y| < \\frac{${tex(eps)}}{${Math.abs(a)}} = ${tex(ans)}$`, `$\\delta = ${tex(ans)}$`],
        });
      }
      const c = r.int(1, 5);
      const kind = r.int(0, 2);
      if (kind === 0)
        return numQ({
          text: `$f(x) = x^2$, $[${-c}, ${c}]$ aralığında. En küçük Lipschitz sabiti $L = \\sup |f\'|$ kaçtır?`,
          ans: 2 * c,
          wrong: [c * c, c, 4 * c, 2 * c * c],
          sol: ['$f\'(x) = 2x$', `$|2x|$ en çok $x = \\pm ${c}$\'de: $L = ${2 * c}$`],
        });
      if (kind === 1)
        return numQ({
          text: `$f(x) = x^3$, $[${-c}, ${c}]$ aralığında. En küçük Lipschitz sabiti $L = \\sup |f\'|$ kaçtır?`,
          ans: 3 * c * c,
          wrong: [c ** 3, 3 * c, 2 * c ** 3, 6 * c],
          sol: ['$f\'(x) = 3x^2$', `En büyük değer $x = \\pm ${c}$\'de: $L = 3 \\cdot ${c * c} = ${3 * c * c}$`],
        });
      const k = r.int(2, 9);
      return numQ({
        text: `$f(x) = ${c}\\sin(${k}x)$, $\\mathbb{R}$\'de. En küçük Lipschitz sabiti $L = \\sup |f\'|$ kaçtır?`,
        ans: c * k,
        wrong: [c, k, c + k, c * k * k],
        sol: [`$f\'(x) = ${c * k}\\cos(${k}x)$`, `$|\\cos| \\le 1$ ve $1$ değerini alır: $L = ${c * k}$`],
      });
    },
    // the best delta for 1/x at a point
    (r, lv) => {
      const [en, ed] = lv === 1 ? [1, 1] : [1, r.int(2, 5)];
      const [xa, xb] = lv === 3 ? r.pick([[2, 3], [3, 2], [3, 4], [2, 5], [4, 3]] as const) : [1, r.int(2, 6)];
      // delta = eps x0^2 / (1 + eps x0), eps = en/ed, x0 = xa/xb
      const num = en * xa * xa;
      const den = xb * (ed * xb + en * xa);
      const x0t = fr(xa, xb);
      const et = fr(en, ed);
      return fracQ({
        text: `$f(x) = \\frac{1}{x}$, $x_0 = ${x0t}$ ve $\\varepsilon = ${et}$. $|x - x_0| < \\delta$ iken $|f(x) - f(x_0)| < \\varepsilon$ sağlayan **en büyük** $\\delta$ kaçtır?`,
        ans: [num, den],
        wrong: [[en * xa * xa, ed * xb * xb], [num, xb * (ed * xb - en * xa) || 1], [en * xa, ed * xb], [en * xb * xb, ed * xa * xa]],
        sol: [`Sol taraf bağlayıcıdır: $\\frac{1}{x} < \\frac{1}{x_0} + \\varepsilon$ olmalı.`, `$x > \\frac{x_0}{1 + \\varepsilon x_0}$`, `$\\delta = x_0 - \\frac{x_0}{1 + \\varepsilon x_0} = \\frac{\\varepsilon x_0^2}{1 + \\varepsilon x_0}$`, `Yerine koy: $\\delta = ${fr(num, den)}$`],
      });
    },
    // which function is uniformly continuous
    (r) => {
      const k = r.int(2, 9);
      const yes: [string, string][] = [
        [`$\\sin(${k}x)$, $\\mathbb{R}$`, `Lipschitz: $L = ${k}$.`],
        [`$${k}x - ${k + 1}$, $\\mathbb{R}$`, `Lipschitz: $L = ${k}$, $\\delta = \\varepsilon / ${k}$.`],
        [`$x^2$, $[0, ${k}]$`, 'Kapalı sınırlı aralıkta sürekli: Heine–Cantor.'],
        ['$\\sqrt{x}$, $[0, \\infty)$', '$|\\sqrt{x} - \\sqrt{y}| \\le \\sqrt{|x - y|}$: $\\delta = \\varepsilon^2$.'],
        [`$\\frac{1}{x}$, $[${k}, \\infty)$`, `Türev en çok $\\frac{1}{${k * k}}$: Lipschitz.`],
        [`$e^{-${k}x}$, $[0, \\infty)$`, `Türevin mutlak değeri en çok $${k}$: Lipschitz.`],
      ];
      const no = ['$x^2$, $\\mathbb{R}$', '$\\frac{1}{x}$, $(0, 1)$', '$\\sin(1/x)$, $(0, 1)$', '$e^x$, $\\mathbb{R}$', '$\\ln x$, $(0, 1)$', '$\\tan x$, $(-\\frac{\\pi}{2}, \\frac{\\pi}{2})$', '$x \\sin x$, $\\mathbb{R}$'];
      const [right, why] = r.pick(yes);
      return mcq({
        text: 'Hangi fonksiyon, yanında yazan aralıkta **düzgün sürekli**dir?',
        right,
        wrong: r.shuffle(no).slice(0, 4),
        sol: [why, 'Diğerlerinde ya bir uç noktada ($0$ veya $\\pm\\frac{\\pi}{2}$) ya da sonsuzda fonksiyon gittikçe dikleşir; dizilerle $\\varepsilon$ sabit kalır.'],
      });
    },
  ],
};

// ---------------------------------------------------------------- Riemann integralinin kesin tanımı
type Area = { f: (x: number) => number; g?: (x: number) => number; from: number; to: number; tone: 'ok' | 'warn' | 'vio' | 'info' };
/** inf and sup of f on [a, b], read from 61 samples (enough for the smooth functions drawn here) */
const infSup = (f: (x: number) => number, a: number, b: number): [number, number] => {
  const ys = Array.from({ length: 61 }, (_, i) => f(a + ((b - a) * i) / 60));
  return [Math.min(...ys), Math.max(...ys)];
};
/** the rectangles of an upper (warn) and a lower (ok) sum over the cut points xs */
const darboux = (f: (x: number) => number, xs: number[], which: 'both' | 'upper' | 'lower' = 'both', upTone: Area['tone'] = 'warn'): Area[] => {
  const out: Area[] = [];
  for (let i = 1; i < xs.length; i++) {
    const [m, M] = infSup(f, xs[i - 1], xs[i]);
    if (which !== 'lower') out.push({ f: () => M, from: xs[i - 1], to: xs[i], tone: upTone });
    if (which !== 'upper') out.push({ f: () => m, from: xs[i - 1], to: xs[i], tone: 'ok' });
  }
  return out;
};
const cuts = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const WAVE = (x: number) => 1 + 0.5 * Math.sin(2 * Math.PI * x);
const riemannKesin: Lesson = {
  id: 'uni-riemann-kesin',
  goal: 'Alt ve üst toplamları hesaplayabilir, Riemann ölçütüyle bir fonksiyonun integrallenebilir olup olmadığına karar verebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Riemann toplamında her dilimden **bir** nokta seçtin. Sonuç seçime bağlı olabilir. Hangi fonksiyonların "alanı" vardır?\n\nKesin yanıt için seçimden kurtul: her dilimde en düşük ve en yüksek değeri al. İkisi aynı sayıya sıkışıyorsa alan odur.',
      viz: {
        t: 'plot',
        x: [0, 2.1],
        y: [0, 1.7],
        areas: darboux((x) => 1 + 0.5 * Math.sin(3 * x), [0.6, 1.2]),
        fns: [{ f: (x) => 1 + 0.5 * Math.sin(3 * x), from: 0, to: 2, tone: 'acc', label: 'y = f(x)' }],
        pts: [{ x: 0.9, y: 1 + 0.5 * Math.sin(2.7), tone: 'info', label: 'seçilen' }],
        vlines: [0.6, 1.2],
      },
    },
    {
      k: 'explain',
      text: '$[a, b]$\'nin bir **bölüntüsü** $P$: $a = x_0 < x_1 < \\dots < x_n = b$. $f$ sınırlı olsun. $i.$ dilimde $m_i = \\inf f$, $M_i = \\sup f$ ($\\inf$: en büyük alt sınır, $\\sup$: en küçük üst sınır).\n\n$$L = \\sum m_i \\Delta x_i, \\quad U = \\sum M_i \\Delta x_i$$\n\nAlt toplam $L(f, P)$ ve üst toplam $U(f, P)$.',
      rule: 'Alt toplam $L(f, P) = \\sum m_i \\Delta x_i$, üst toplam $U(f, P) = \\sum M_i \\Delta x_i$; $m_i$, $M_i$ dilimdeki inf ve sup.',
      viz: {
        t: 'plot',
        x: [0, 1.1],
        y: [0, 1.6],
        areas: darboux(WAVE, [0, 0.2, 0.45, 0.7, 1]),
        fns: [{ f: WAVE, from: 0, to: 1, tone: 'acc', label: 'y = f(x)' }],
        vlines: [0.2, 0.45, 0.7, 1],
      },
    },
    {
      k: 'explain',
      text: '$f(x) = x^2$, $[0, 1]$, $n$ eşit dilim. Alt basamaklar ve üst basamaklar arasında eğri sıkışır. Sürgüyle $n$\'yi büyüt.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 12, step: 1, value: 4 },
        view: (n) => ({
          t: 'plot',
          x: [0, 1.1],
          y: [0, 1.1],
          areas: darboux((x) => x * x, cuts(0, 1, n)),
          fns: [{ f: (x) => x * x, from: 0, to: 1, tone: 'acc', label: 'y = x²' }],
        }),
        caption: (n) => `$L = ${rd(((n - 1) * (2 * n - 1)) / (6 * n * n))}$, $U = ${rd(((n + 1) * (2 * n + 1)) / (6 * n * n))}$, $U - L = \\frac{1}{${n}}$. İkisi de $\\frac{1}{3}$\'e yaklaşır.`,
        play: true,
      },
    },
    {
      k: 'example',
      text: '$f(x) = x$, $[0, 1]$, $4$ eşit dilim: $L$ ve $U$\'yu hesapla.',
      lines: [
        'Dilimler: $[0, \\frac{1}{4}]$, $[\\frac{1}{4}, \\frac{1}{2}]$, $[\\frac{1}{2}, \\frac{3}{4}]$, $[\\frac{3}{4}, 1]$; her biri $\\Delta x = \\frac{1}{4}$',
        '$f$ artan: en küçük değer sol uçta, en büyük sağ uçta.',
        '$L = \\frac{1}{4}(0 + \\frac{1}{4} + \\frac{1}{2} + \\frac{3}{4}) = \\frac{3}{8}$',
        '$U = \\frac{1}{4}(\\frac{1}{4} + \\frac{1}{2} + \\frac{3}{4} + 1) = \\frac{5}{8}$',
        'Gerçek alan $\\frac{1}{2}$, ikisinin arasında. $U - L = \\frac{1}{4}$',
      ],
      viz: {
        t: 'plot',
        x: [-0.12, 1.1],
        y: [0, 1.1],
        areas: darboux((x) => x, cuts(0, 1, 4)),
        fns: [{ f: (x) => x, from: 0, to: 1, tone: 'acc', label: 'y = x' }],
        tick: 0.25,
      },
    },
    {
      k: 'quiz',
      text: '$f(x) = x^2$, $[0, 2]$ aralığı $2$ eşit parçaya bölünüyor. $U(f, P)$ kaçtır?',
      viz: { t: 'plot', x: [0, 2.2], y: [0, 4.4], fns: [{ f: (x) => x * x, from: 0, to: 2, tone: 'acc', label: 'y = x²' }], vlines: [1, 2] },
      options: ['$1$', '$5$', '$3$', '$\\frac{8}{3}$', '$4$'],
      answer: 1,
      why: 'Dilimler $[0, 1]$ ve $[1, 2]$, genişlik $1$. Üst değerler sağ uçlarda: $1$ ve $4$. $U = 1 + 4 = 5$. $1$ alt toplamdır; $\\frac{8}{3}$ gerçek integraldir.',
    },
    {
      k: 'explain',
      text: 'Bölüntüyü inceltince $L$ artar, $U$ azalır. Her $L$ her $U$\'dan küçüktür. Alt integral $\\sup_P L$, üst integral $\\inf_P U$. Eşitlerse $f$ **Riemann integrallenebilir** ve integral bu ortak değerdir.\n\n**Riemann ölçütü**: her $\\varepsilon > 0$ için $U(f, P) - L(f, P) < \\varepsilon$ olan bir $P$ var.',
      rule: 'Riemann ölçütü: $f$ integrallenebilir $\\iff$ her $\\varepsilon > 0$ için $U(f, P) - L(f, P) < \\varepsilon$ olan bir bölüntü $P$ vardır.',
      viz: {
        t: 'plot',
        x: [0, 1.1],
        y: [0, 1.1],
        // x² is increasing: the upper sum of 4 slices (info) and the part cut away from the upper sum of 2 slices (warn)
        areas: cuts(0, 1, 4).slice(1).flatMap((b): Area[] => {
          const M2 = (Math.ceil(b * 2 - 1e-9) / 2) ** 2;
          return [{ f: () => b * b, from: b - 0.25, to: b, tone: 'info' }, { f: () => M2, g: () => b * b, from: b - 0.25, to: b, tone: 'warn' }];
        }),
        fns: [{ f: (x) => x * x, from: 0, to: 1, tone: 'acc', label: 'y = x²' }],
        vlines: [0.25, 0.5, 0.75],
      },
    },
    {
      k: 'example',
      text: 'Teorem: $[a, b]$\'de monoton her fonksiyon integrallenebilir.',
      lines: [
        '$f$ artan olsun. $n$ eşit dilim, $\\Delta x = \\frac{b - a}{n}$',
        'Her dilimde $M_i = f(x_i)$, $m_i = f(x_{i-1})$',
        '$U - L = \\frac{b - a}{n}\\sum (f(x_i) - f(x_{i-1}))$',
        'Toplam iç içe sadeleşir: $f(x_n) - f(x_0) = f(b) - f(a)$',
        '$U - L = \\frac{(b - a)(f(b) - f(a))}{n} \\to 0$. Ölçüt sağlandı.',
        'Sürekli fonksiyonlar için de benzer: düzgün süreklilik her dilimde $M_i - m_i$\'yi küçültür.',
      ],
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 10, step: 1, value: 4 },
        view: (n) => {
          const xs = cuts(0, 1, n);
          const strips: Area[] = [];
          for (let i = 1; i <= n; i++) {
            const lo = xs[i - 1] ** 2;
            const hi = xs[i] ** 2;
            const tone = i % 2 ? 'warn' : 'vio';
            strips.push({ f: () => hi, g: () => lo, from: xs[i - 1], to: xs[i], tone }, { f: () => hi, g: () => lo, from: 1.15, to: 1.15 + 1 / n, tone });
          }
          return { t: 'plot', x: [0, 2.2], y: [0, 1.1], areas: strips, fns: [{ f: (x) => x * x, from: 0, to: 1, tone: 'acc', label: 'y = x²' }], vlines: [1.15] };
        },
        caption: (n) => `$f(x) = x^2$, $[0, 1]$: $U - L$ şeritleri sağda tek sütuna dizilir. Sütun $\\frac{1}{${n}}$ geniş, $1$ yüksek: $U - L = \\frac{1}{${n}}$.`,
      },
    },
    {
      k: 'input',
      text: '$f(x) = x^3$, $[0, 1]$, $n$ eşit dilim. $U - L < 0{,}01$ olması için en küçük $n$ kaçtır?',
      answer: 101,
      hints: ['$f$ artan: $U - L = \\frac{(b - a)(f(b) - f(a))}{n}$', '$U - L = \\frac{1}{n}$. Eşitsizlik katı: $\\frac{1}{n} < 0{,}01$'],
      solution: '$\\frac{1}{n} < \\frac{1}{100}$ $\\iff$ $n > 100$. En küçük $n = 101$. ($n = 100$ eşitlik verir, yetmez.)',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Her sınırlı fonksiyon integrallenebilir değildir. **Dirichlet fonksiyonu**: $x$ rasyonelse $1$, değilse $0$.\n\nHer dilimde hem rasyonel hem irrasyonel sayı vardır: $m_i = 0$, $M_i = 1$. Her $P$ için $L = 0$, $U = b - a$. Alt ve üst integral hiç buluşmaz.',
      viz: {
        t: 'plot',
        x: [0, 1.05],
        y: [-0.15, 1.3],
        areas: [{ f: () => 1, from: 0, to: 1, tone: 'warn' }],
        vlines: [0.25, 0.5, 0.75],
        pts: [
          ...[0, 1, 1 / 2, 1 / 3, 2 / 3, 1 / 4, 3 / 4, 1 / 5, 2 / 5, 3 / 5, 4 / 5, 1 / 6, 5 / 6, 1 / 8, 3 / 8, 5 / 8, 7 / 8].map((x) => ({ x, y: 1, tone: 'acc' as const })),
          ...Array.from({ length: 14 }, (_, k) => ({ x: ((k + 1) * Math.SQRT2) % 1, y: 0, tone: 'info' as const })),
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi $[0, 1]$ üzerinde Riemann integrallenebilir **değildir**?',
      options: ['$\\lfloor 3x \\rfloor$', '$x$ rasyonelse $1$, değilse $0$', '$\\sin(1/x)$ ($x > 0$), $f(0) = 0$', '$x^2$', 'Artan her fonksiyon'],
      answer: 1,
      why: 'Dirichlet fonksiyonunda $U - L = 1$ her bölüntüde. $\\lfloor 3x \\rfloor$ sonlu sıçramalı; $\\sin(1/x)$ sınırlı ve yalnız $0$\'da süreksiz: ikisi de integrallenebilir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1854 ve 1875',
      who: 'Bernhard Riemann ve Gaston Darboux',
      text: 'Riemann, integrali ince dikdörtgenlerin toplamıyla kesin olarak tanımladı ve hangi fonksiyonların integrallenebildiğini sordu.\n\nDarboux, alt ve üst toplamlarla bugünkü daha sade biçimi verdi. Bu yüzden $L$ ve $U$\'ya Darboux toplamları da denir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Sayısal integral programları $U - L$ farkını hata sınırı olarak kullanır: fark küçükse sonuç güvenilirdir.\n- Aralık aritmetiği (interval arithmetic) ile çalışan doğrulayıcı yazılımlar, alt ve üst toplamla integrali kesin aralığa hapseder.\n- Fizikte iş, kütle ve yük hesapları bu tanımın üstüne kuruludur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $L(f, P) \\le \\int f \\le U(f, P)$.\n- İntegrallenebilir $\\iff$ $U - L$ istenildiği kadar küçük olur.\n- Monoton ve sürekli fonksiyonlar integrallenebilir; Dirichlet fonksiyonu değil.\n\nKarıştırma: **sınırlı** olmak integrallenebilir olmak için yetmez.',
      viz: {
        t: 'plot',
        x: [0, 13],
        y: [0, 1.05],
        hlines: [1 / 3],
        pts: Array.from({ length: 12 }, (_, i) => i + 1).flatMap((n) => [
          { x: n, y: ((n + 1) * (2 * n + 1)) / (6 * n * n), tone: 'warn' as const },
          { x: n, y: ((n - 1) * (2 * n - 1)) / (6 * n * n), tone: 'ok' as const },
        ]),
        segs: [{ a: [12.3, 1 / 3], b: [13, 1 / 3], tone: 'acc', label: '1/3' }],
        xLabel: 'n',
      },
    },
  ],
  gens: [
    // lower or upper sum
    (r, lv) => {
      const n = r.int(2, 6);
      const b = r.int(1, 4);
      const upper = r.bool();
      let ans: [number, number];
      let other: [number, number];
      let exact: [number, number];
      let fx: string;
      let how: string;
      if (lv === 1) {
        const c = r.int(1, 5);
        fx = `${c === 1 ? '' : c}x`;
        ans = upper ? [c * b * b * (n + 1), 2 * n] : [c * b * b * (n - 1), 2 * n];
        other = upper ? [c * b * b * (n - 1), 2 * n] : [c * b * b * (n + 1), 2 * n];
        exact = [c * b * b, 2];
        how = `$f$ artan: ${upper ? 'üst toplam sağ uçları' : 'alt toplam sol uçları'} kullanır.`;
      } else {
        const sL: [number, number] = [b ** 3 * (n - 1) * (2 * n - 1), 6 * n * n];
        const sU: [number, number] = [b ** 3 * (n + 1) * (2 * n + 1), 6 * n * n];
        if (lv === 2) {
          fx = 'x^2';
          ans = upper ? sU : sL;
          other = upper ? sL : sU;
          exact = [b ** 3, 3];
          how = `$f$ artan: ${upper ? 'üst toplam sağ uçları' : 'alt toplam sol uçları'} kullanır.`;
        } else {
          fx = `${b * b} - x^2`;
          // decreasing: upper uses left ends = b^3 - L(x^2), lower uses right ends = b^3 - U(x^2)
          const T = 6 * n * n;
          ans = upper ? [b ** 3 * T - sL[0], T] : [b ** 3 * T - sU[0], T];
          other = upper ? [b ** 3 * T - sU[0], T] : [b ** 3 * T - sL[0], T];
          exact = [2 * b ** 3, 3];
          how = `$f$ azalan: ${upper ? 'üst toplam sol uçları' : 'alt toplam sağ uçları'} kullanır.`;
        }
      }
      return fracQ({
        text: `$f(x) = ${fx}$, $[0, ${b}]$ aralığı $${n}$ eşit parçaya bölünüyor. ${upper ? 'Üst toplam $U(f, P)$' : 'Alt toplam $L(f, P)$'} kaçtır?`,
        ans,
        wrong: [other, exact, [ans[0], ans[1] * n], [ans[0] + other[0], 2 * ans[1]]],
        sol: [`Dilim genişliği $\\Delta x = ${fr(b, n)}$`, how, `${upper ? '$U$' : '$L$'} $= ${fr(b, n)} \\cdot \\sum f(\\text{uç})$`, `Sonuç: $${fr(ans[0], ans[1])}$ (gerçek integral $${fr(exact[0], exact[1])}$)`],
      });
    },
    // smallest n with U - L < eps
    (r, lv) => {
      const b = r.int(2, 4);
      let fx: string;
      let K: [number, number];
      let range: string;
      if (lv === 1) {
        fx = 'x';
        K = [b * b, 1];
        range = `[0, ${b}]`;
      } else if (lv === 2) {
        fx = 'x^2';
        K = [b ** 3, 1];
        range = `[0, ${b}]`;
      } else {
        const c = r.int(1, 6);
        fx = `\\frac{${c}}{x}`;
        K = [c * (b - 1) * (b - 1), b];
        range = `[1, ${b}]`;
      }
      const m = lv === 3 ? b * r.int(2, 10) : r.pick([10, 20, 50, 100]);
      const Km = (K[0] * m) / K[1];
      return numQ({
        text: `$f(x) = ${fx}$, $${range}$ aralığı $n$ eşit parçaya bölünüyor. $U - L < ${fr(1, m)}$ olması için en küçük $n$ kaçtır?`,
        ans: Km + 1,
        wrong: [Km, Km - 1, 2 * Km + 1, Math.ceil(Km / 2) + 1],
        sol: [`$f$ monoton: $U - L = \\frac{(b - a)\\,|f(b) - f(a)|}{n} = \\frac{${fr(K[0], K[1])}}{n}$`, `$\\frac{${fr(K[0], K[1])}}{n} < ${fr(1, m)}$ $\\iff$ $n > ${Km}$`, `Eşitsizlik katı: en küçük $n = ${Km + 1}$`],
      });
    },
    // which function is not integrable
    (r) => {
      const c = r.pick([2, 3, 4, 5]);
      const k = r.int(2, 6);
      const no: [string, string][] = [
        ['$x$ rasyonelse $1$, değilse $0$', 'Her dilimde $m_i = 0$, $M_i = 1$: $U - L = 1$.'],
        [`$x$ rasyonelse $x^{${k}}$, değilse $0$`, `$[\\frac{1}{2}, 1]$ üzerindeki dilimlerde $M_i - m_i \\ge \\frac{1}{2^{${k}}}$: $U - L$ küçülmez.`],
        ['$\\frac{1}{x}$ ($x > 0$), $f(0) = 0$', 'Sınırsız: $0$\'ı içeren dilimde $M_i = \\infty$, üst toplam tanımsız.'],
        [`$\\frac{1}{x - \\frac{1}{${c}}}$ ($x \\ne \\frac{1}{${c}}$), $f(\\frac{1}{${c}}) = 0$`, `Sınırsız: $\\frac{1}{${c}}$ yakınında değerler sonsuza gider.`],
      ];
      const yes = [`$\\lfloor ${k}x \\rfloor$`, `$x^{${k}}$`, '$\\sin(1/x)$ ($x > 0$), $f(0) = 0$', `$x = \\frac{p}{q}$ (sade) ise $\\frac{1}{q}$, değilse $0$`, `$|x - \\frac{1}{${c}}|$`, 'Azalan her fonksiyon', `$\\operatorname{sgn}(x - \\frac{1}{${c}})$`];
      const [right, why] = r.pick(no);
      return mcq({
        text: 'Hangisi $[0, 1]$ üzerinde Riemann integrallenebilir **değildir**?',
        right,
        wrong: r.shuffle(yes).slice(0, 4),
        sol: [why, 'Diğerleri sınırlıdır ve süreksizlikleri "az"dır (sonlu ya da sayılabilir): her birinde $U - L$ istenildiği kadar küçük yapılabilir.', 'Örnek: $\\frac{1}{q}$ fonksiyonu (Thomae) rasyonellerde süreksiz ama integrali $0$.'],
      });
    },
  ],
};

// ---------------------------------------------------------------- Fonksiyon dizileri ve düzgün yakınsama
const fonksiyonDizisi: Lesson = {
  id: 'uni-fonksiyon-dizisi',
  goal: 'Noktasal ve düzgün yakınsamayı ayırt edebilir, $\\sup |f_n - f|$ hesaplayabilir ve düzgün limitin neden sürekli olduğunu açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$f_n(x) = x^n$, $[0, 1]$\'de: her $f_n$ süreklidir. $n$ büyüdükçe grafikler sağ uca yapışır.\n\nLimitte $x < 1$ için $0$, $x = 1$ için $1$ çıkar: süreksiz bir fonksiyon! Sürekli fonksiyonların limiti sürekli olmak zorunda değil mi?',
      viz: {
        t: 'plot',
        x: [0, 1.1],
        y: [0, 1.15],
        fns: [
          { f: (x) => x, from: 0, to: 1, tone: 'dim', label: 'n = 1' },
          { f: (x) => x ** 3, from: 0, to: 1, tone: 'info', label: 'n = 3' },
          { f: (x) => x ** 10, from: 0, to: 1, tone: 'ok', label: 'n = 10' },
          { f: (x) => x ** 40, from: 0, to: 1, tone: 'acc', label: 'n = 40' },
        ],
        pts: [{ x: 1, y: 1, tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      text: '$(f_n)$, $A$ kümesinde tanımlı fonksiyonlar olsun. Her $x \\in A$ için $f_n(x) \\to f(x)$ ise $(f_n)$, $f$\'ye **noktasal yakınsar**.\n\nε dilinde: her $x$ ve her $\\varepsilon > 0$ için bir $N$ var; $n \\ge N$ ise $|f_n(x) - f(x)| < \\varepsilon$. Burada $N$, $x$\'e bağlı olabilir.',
      rule: 'Noktasal yakınsama: her $x$ için $f_n(x) \\to f(x)$. Gereken $N$, $x$\'e bağlı olabilir.',
      viz: {
        t: 'plot',
        x: [0, 1.1],
        y: [0, 1.05],
        fns: [
          { f: (x) => x, from: 0, to: 1, tone: 'dim' },
          { f: (x) => x ** 8, from: 0, to: 1, tone: 'dim', dash: true },
        ],
        pts: [
          ...Array.from({ length: 8 }, (_, i) => ({ x: 0.5, y: 0.5 ** (i + 1), tone: 'info' as const })),
          ...Array.from({ length: 8 }, (_, i) => ({ x: 0.9, y: 0.9 ** (i + 1), tone: 'vio' as const })),
        ],
        vlines: [0.5, 0.9],
      },
    },
    {
      k: 'example',
      text: '$f_n(x) = x^n$ dizisinin $[0, 1]$\'deki noktasal limitini bul.',
      lines: [
        '$0 \\le x < 1$: $x^n \\to 0$ (geometrik dizi, oran $|x| < 1$)',
        '$x = 1$: $1^n = 1 \\to 1$',
        'Limit: $f(x) = 0$ ($x < 1$), $f(1) = 1$',
        '$x = 0{,}9$ için $0{,}9^n < 0{,}01$ olması $n \\ge 44$ ister; $x = 0{,}99$ için $n \\ge 459$.',
        '$x$, $1$\'e yaklaştıkça gereken $N$ sınırsız büyür.',
      ],
      viz: {
        t: 'plot',
        x: [0, 1.1],
        y: [-0.1, 1.15],
        fns: [{ f: (x) => x ** 20, from: 0, to: 1, tone: 'dim', dash: true, label: 'y = x²⁰' }],
        segs: [{ a: [0, 0], b: [1, 0], tone: 'acc' }],
        pts: [{ x: 1, y: 0, tone: 'acc', open: true }, { x: 1, y: 1, tone: 'acc', label: 'f(1) = 1' }],
      },
    },
    {
      k: 'explain',
      text: '$\\sup_{x \\in A} |f_n(x) - f(x)| \\to 0$ ise $(f_n)$ **düzgün yakınsar**: bir $N$ bütün $x$\'lere yeter. Resimde: $f_n$, $f$\'nin çevresindeki $\\varepsilon$ şeridine bütünüyle girer.\n\nSürgü: $[0, 1)$\'de $x^n$ ile limit $0$ arasındaki en büyük fark hep $1$\'e yakın kalır.',
      rule: 'Düzgün yakınsama: $\\sup_x |f_n(x) - f(x)| \\to 0$. Tek bir $N$ bütün $x$\'ler için çalışır.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 40, step: 1, value: 5 },
        view: (n) => ({
          t: 'plot',
          x: [0, 1.1],
          y: [-0.1, 1.15],
          areas: [{ f: () => 0.1, g: () => -0.1, from: 0, to: 1, tone: 'info' }],
          fns: [{ f: (x) => x ** n, from: 0, to: 1, tone: 'acc', label: `y = xⁿ` }],
        }),
        caption: (n) => `$n = ${n}$: $\\sup_{[0, 1)} x^{${n}} = 1$, eğri $\\varepsilon = 0{,}1$ şeridinden çıkar.`,
        play: true,
      },
    },
    {
      k: 'quiz',
      text: '$f_n(x) = x^n$, bu kez $\\left[0, \\frac{1}{2}\\right]$ aralığında. Hangisi doğrudur?',
      options: ['Noktasal yakınsar ama düzgün yakınsamaz', 'Sıfıra düzgün yakınsar', 'Hiç yakınsamaz', 'Limiti süreksizdir', '$x = \\frac{1}{2}$\'de ıraksar'],
      answer: 1,
      why: '$\\sup_{[0, 1/2]} x^n = \\left(\\frac{1}{2}\\right)^n \\to 0$. Sorun yalnız $1$\'in yakınındaydı; o bölgeyi çıkarınca yakınsama düzgün olur.',
    },
    {
      k: 'explain',
      text: '**Teorem**: Her $f_n$ sürekli ve $f_n \\to f$ düzgün ise $f$ süreklidir.\n\n$x^n$ örneğinde limit süreksizdi: demek ki $[0, 1]$\'de yakınsama düzgün olamaz. Teorem bir uyarı aracı olarak da kullanılır.',
      rule: 'Sürekli fonksiyonların düzgün limiti süreklidir. Limit süreksizse yakınsama düzgün değildir.',
      viz: {
        t: 'plot',
        x: [0, 2.1],
        y: [0, 1.2],
        areas: [{ f: (x) => 0.6 + 0.3 * Math.sin(3 * x) + 0.15, g: (x) => 0.6 + 0.3 * Math.sin(3 * x) - 0.15, from: 0, to: 2, tone: 'info' }],
        fns: [
          { f: (x) => 0.6 + 0.3 * Math.sin(3 * x), from: 0, to: 2, tone: 'dim', dash: true, label: 'f' },
          { f: (x) => 0.6 + 0.3 * Math.sin(3 * x) + 0.1 * Math.sin(14 * x), from: 0, to: 2, tone: 'acc', label: 'fₙ' },
        ],
      },
    },
    {
      k: 'example',
      text: 'Teoremin ispatı: "$\\varepsilon / 3$ hilesi".',
      lines: [
        '$\\varepsilon > 0$ ve $a \\in A$ ver. Düzgünlük: bir $n$ için her $x$\'te $|f_n(x) - f(x)| < \\frac{\\varepsilon}{3}$',
        '$f_n$, $a$\'da sürekli: $|x - a| < \\delta$ ise $|f_n(x) - f_n(a)| < \\frac{\\varepsilon}{3}$',
        '$|f(x) - f(a)| \\le |f(x) - f_n(x)| + |f_n(x) - f_n(a)| + |f_n(a) - f(a)|$',
        'Üç terimin her biri $< \\frac{\\varepsilon}{3}$: toplam $< \\varepsilon$',
        'Düzgünlük şarttı: aynı $n$, $x$ ne olursa olsun ilk terimi küçültmeliydi.',
      ],
    },
    {
      k: 'input',
      text: '$f_n(x) = \\frac{x}{1 + nx^2}$, $[0, \\infty)$\'da $0$\'a yakınsar. $n = 16$ için $\\sup_{x \\ge 0} |f_{16}(x)|$ kaçtır? (Kesir yaz.)',
      answer: '1/8',
      hints: ['Türevi sıfırla: $(1 + nx^2) - 2nx^2 = 0$', 'En büyük değer $x = \\frac{1}{\\sqrt{n}} = \\frac{1}{4}$ noktasında.'],
      solution: '$x = \\frac{1}{4}$: $f_{16} = \\frac{1/4}{1 + 1} = \\frac{1}{8}$. Genel olarak $\\sup = \\frac{1}{2\\sqrt{n}} \\to 0$: yakınsama düzgündür.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Limit fonksiyonu sürekli diye yakınsama düzgün olmaz. $f_n(x) = \\frac{nx}{1 + n^2x^2}$, $\\mathbb{R}$\'de her noktada $0$\'a gider; limit sürekli.\n\nAma $x = \\frac{1}{n}$\'de $f_n = \\frac{1}{2}$: $\\sup |f_n - 0| = \\frac{1}{2}$, hiç küçülmez. Tümsek sıfıra doğru kayar ama erimez.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 20, step: 1, value: 2 },
        view: (n) => ({
          t: 'plot',
          x: [0, 3],
          y: [0, 0.65],
          hlines: [0.5],
          fns: [{ f: (x) => (n * x) / (1 + n * n * x * x), from: 0, to: 3, tone: 'acc', label: 'y = fₙ(x)' }],
          pts: [{ x: 1 / n, y: 0.5, tone: 'warn' }],
        }),
        caption: (n) => `$n = ${n}$: tümsek $x = \\frac{1}{${n}}$\'de, yüksekliği hep $\\frac{1}{2}$.`,
      },
    },
    {
      k: 'quiz',
      text: '$f_n$\'ler $[a, b]$\'de sürekli olsun. Hangisi **her zaman** doğrudur?',
      options: ['$f_n \\to f$ noktasal ise $f$ süreklidir', '$f$ sürekliyse yakınsama düzgündür', '$f_n \\to f$ düzgün ise $f$ süreklidir', '$f_n \\to f$ düzgün ise $f_n\' \\to f\'$', 'Düzgün yakınsama noktasal yakınsamayı gerektirmez'],
      answer: 2,
      why: 'Teorem budur. $x^n$ ilk şıkkı, $\\frac{nx}{1 + n^2x^2}$ ikinciyi çürütür. $\\frac{\\sin(n^2x)}{n} \\to 0$ düzgün ama türevleri $n\\cos(n^2x)$ yakınsamaz.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1821 – 1840\'lar',
      who: 'Cauchy, Abel ve Weierstrass',
      text: 'Cauchy 1821\'de sürekli fonksiyonların yakınsak toplamının sürekli olduğunu yazdı. Abel 1826\'da sinüslerden oluşan bir seriyle buna karşı örnek gösterdi.\n\nHata, iki yakınsama türünün ayrılmamasıydı. Weierstrass düzgün yakınsamayı tanımlayıp derslerinde temel kavram yaptı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Fourier serisi kare dalgaya noktasal yakınsar ama sıçramada hep sıçramanın yüzde 9\'u kadar taşar (Gibbs olayı: tepe ≈ 1,18): yakınsama düzgün değildir. Ses ve görüntü sıkıştırmada bu yüzden halkalanma görülür.\n- Hesap makinesi $\\sin x$\'i bir polinomla hesaplar; düzgün yakınsama, aralığın her yerinde aynı hata sınırını garanti eder.',
      viz: {
        t: 'plot',
        x: [-Math.PI, Math.PI],
        y: [-1.5, 1.5],
        piTicks: true,
        fns: [
          { f: (x) => Math.sign(x), tone: 'dim', label: 'kare dalga' },
          { f: (x) => { let t = 0; for (let k = 1; k <= 25; k += 2) t += Math.sin(k * x) / k; return (4 / Math.PI) * t; }, tone: 'acc', label: 'Fourier (13 terim)' },
        ],
        segs: [{ a: [0.6, 1.18], b: [Math.PI, 1.18], tone: 'warn', dash: true, label: '1,18' }],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Noktasal: her $x$ için ayrı ayrı yakınsar.\n- Düzgün: $\\sup_x |f_n - f| \\to 0$.\n- Düzgün limit sürekliliği korur.\n\nKarıştırma: $x^n$, $[0, 1)$\'de $0$\'a **noktasal** yakınsar ama **düzgün** yakınsamaz.',
      viz: {
        t: 'table',
        head: ['$f_n$, aralık', 'Noktasal', 'Düzgün'],
        rows: [
          ['$x^n$, $[0, \\frac{1}{2}]$', 'evet', 'evet'],
          ['$x^n$, $[0, 1)$', 'evet', 'hayır'],
          ['$\\frac{nx}{1 + n^2x^2}$, $\\mathbb{R}$', 'evet', 'hayır'],
          ['$\\frac{x}{1 + nx^2}$, $[0, \\infty)$', 'evet', 'evet'],
        ],
      },
    },
  ],
  gens: [
    // the sup distance
    (r, lv) => {
      if (lv === 1) {
        const [a, b] = r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5]] as const);
        const n = r.int(2, 4);
        return fracQ({
          text: `$f_n(x) = x^n$, $\\left[0, ${fr(a, b)}\\right]$\'de $0$\'a yakınsar. $\\sup_x |f_{${n}}(x) - 0|$ kaçtır?`,
          ans: [a ** n, b ** n],
          wrong: [[1, 1], [a, b], [a * n, b], [a ** n, b], [a, b ** n]],
          sol: [`$x^{${n}}$ artan: en büyük değer sağ uçta.`, `$\\left(${fr(a, b)}\\right)^{${n}} = ${fr(a ** n, b ** n)}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(2, 9);
        const n = k * k;
        return fracQ({
          text: `$f_n(x) = \\frac{x}{1 + nx^2}$, $[0, \\infty)$\'da. $\\sup_{x \\ge 0} |f_{${n}}(x)|$ kaçtır?`,
          ans: [1, 2 * k],
          wrong: [[1, 2 * n], [1, k], [1, 2], [k, 1 + n]],
          sol: [`Türev: $\\frac{1 - nx^2}{(1 + nx^2)^2} = 0$ $\\implies$ $x = \\frac{1}{\\sqrt{${n}}} = ${fr(1, k)}$`, `$f_{${n}}\\left(${fr(1, k)}\\right) = \\frac{${fr(1, k)}}{1 + 1} = ${fr(1, 2 * k)}$`],
        });
      }
      const c = r.int(1, 9);
      const n = r.int(2, 30);
      return fracQ({
        text: `$f_n(x) = \\frac{${c === 1 ? '' : c}nx}{1 + n^2x^2}$, $\\mathbb{R}$\'de noktasal olarak $0$\'a gider. $\\sup_x |f_{${n}}(x)|$ kaçtır?`,
        ans: [c, 2],
        wrong: [[c, 2 * n], [c, n], [c, 1], [c, 4]],
        sol: [`$t = nx$ yaz: $f_n = \\frac{${c === 1 ? '' : c}t}{1 + t^2}$`, `$\\frac{t}{1 + t^2}$ en çok $t = 1$\'de, değeri $\\frac{1}{2}$`, `$\\sup = ${fr(c, 2)}$, $n$\'den bağımsız: yakınsama düzgün değil.`],
      });
    },
    // the pointwise limit at a point
    (r, lv) => {
      const a = r.nz(-6, 6);
      let b = r.nz(-6, 6);
      if (b === a) b = -b;
      const c = r.int(1, 5);
      let x0: [number, number];
      if (lv === 1) x0 = r.pick([[1, 2], [1, 3], [2, 3], [3, 4]]);
      else if (lv === 2) x0 = [1, 1];
      else x0 = r.pick([[3, 2], [2, 1], [5, 2], [3, 1]]);
      const xt = fr(x0[0], x0[1]);
      const lim: [number, number] = x0[0] < x0[1] ? [b, c] : x0[0] === x0[1] ? [a + b, 1 + c] : [a, 1];
      return fracQ({
        text: `$f_n(x) = \\frac{${a === 1 ? '' : a === -1 ? '-' : a}x^n ${b < 0 ? '-' : '+'} ${Math.abs(b)}}{x^n + ${c}}$, $x \\ge 0$. Noktasal limit $f(x) = \\lim_{n \\to \\infty} f_n(x)$ olsun. $f\\left(${xt}\\right)$ kaçtır?`,
        ans: lim,
        wrong: [[b, c], [a + b, 1 + c], [a, 1], [a + b, c], [b, 1 + c], [lim[0] + 1, lim[1]], [lim[0] + 2, lim[1]], [lim[0] + 3, lim[1]]],
        sol: [x0[0] < x0[1] ? `$${xt} < 1$: $x^n \\to 0$` : x0[0] === x0[1] ? '$x = 1$: $x^n = 1$ her $n$ için.' : `$${xt} > 1$: $x^n \\to \\infty$; pay ve paydayı $x^n$\'e böl.`, x0[0] < x0[1] ? `$f = \\frac{${b}}{${c}}$` : x0[0] === x0[1] ? `$f = \\frac{${a} + (${b})}{1 + ${c}}$` : `$\\frac{${a} + ${b}/x^n}{1 + ${c}/x^n} \\to ${a}$`, `$f\\left(${xt}\\right) = ${fr(lim[0], lim[1])}$`],
      });
    },
    // classify a sequence of functions
    (r) => {
      const S = ['$f = 0$ fonksiyonuna düzgün yakınsar', '$f = 0$ fonksiyonuna noktasal yakınsar ama düzgün yakınsamaz', 'Süreksiz bir fonksiyona noktasal yakınsar', 'Hiçbir noktada yakınsamaz', '$f = 1$ fonksiyonuna düzgün yakınsar'];
      const k = r.int(2, 9);
      const [a, b] = r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [4, 5]] as const);
      const cases: [string, number, string][] = [
        [`$f_n(x) = x^n$, $\\left[0, ${fr(a, b)}\\right]$`, 0, `$\\sup = \\left(${fr(a, b)}\\right)^n \\to 0$`],
        ['$f_n(x) = x^n$, $[0, 1)$', 1, 'Her $x < 1$ için $x^n \\to 0$ ama $\\sup_{[0, 1)} x^n = 1$.'],
        ['$f_n(x) = x^n$, $[0, 1]$', 2, 'Limit $x < 1$\'de $0$, $x = 1$\'de $1$: süreksiz.'],
        [`$f_n(x) = \\frac{x}{n}$, $[0, ${k}]$`, 0, `$\\sup = \\frac{${k}}{n} \\to 0$`],
        ['$f_n(x) = \\frac{x}{n}$, $\\mathbb{R}$', 1, 'Her $x$ için $\\frac{x}{n} \\to 0$ ama $\\sup_{\\mathbb{R}} \\frac{|x|}{n} = \\infty$.'],
        [`$f_n(x) = \\frac{\\sin(${k}nx)}{n}$, $\\mathbb{R}$`, 0, '$\\sup = \\frac{1}{n} \\to 0$'],
        [`$f_n(x) = \\frac{${k}nx}{1 + n^2x^2}$, $\\mathbb{R}$`, 1, `$x = \\frac{1}{n}$\'de değer $${fr(k, 2)}$: $\\sup$ küçülmez.`],
        [`$f_n(x) = (-1)^n(x^2 + ${k})$, $\\mathbb{R}$`, 3, `Değerler $x^2 + ${k}$ ile $-(x^2 + ${k})$ arasında gidip gelir.`],
        [`$f_n(x) = 1 + \\frac{x}{n}$, $[0, ${k}]$`, 4, `$\\sup |f_n - 1| = \\frac{${k}}{n} \\to 0$`],
      ];
      const [fn, idx, why] = r.pick(cases);
      return mcq({
        text: `${fn} aralığında. Hangisi doğrudur?`,
        right: S[idx],
        wrong: S.filter((_, i) => i !== idx),
        sol: ['Önce her $x$ için $\\lim f_n(x)$\'i bul, sonra $\\sup_x |f_n(x) - f(x)|$\'e bak.', why, `Yanıt: ${S[idx]}.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Ölçü ve Lebesgue integrali
const RATS: [number, number][] = [[0, 1], [1, 1], [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5]];
/** a few rationals of [0, 1] (Dirichlet: value 1) and a few irrationals k√2 mod 1 (value 0) */
const DIRICHLET_PTS = [
  ...[0, 1, 1 / 2, 1 / 3, 2 / 3, 1 / 4, 3 / 4, 1 / 5, 2 / 5, 3 / 5, 4 / 5, 1 / 6, 5 / 6, 1 / 8, 3 / 8, 5 / 8, 7 / 8].map((x) => ({ x, y: 1, tone: 'acc' as const })),
  ...Array.from({ length: 14 }, (_, k) => ({ x: ((k + 1) * Math.SQRT2) % 1, y: 0, tone: 'info' as const })),
];
const BUMP = (x: number) => 1 + 0.8 * Math.sin(3 * x);
/** the parts of [0, 2] where BUMP ≥ c, read from a fine grid */
const levelSet = (c: number): [number, number][] => {
  const out: [number, number][] = [];
  let start: number | null = null;
  for (let i = 0; i <= 4000; i++) {
    const x = (2 * i) / 4000;
    const inside = BUMP(x) >= c;
    if (inside && start === null) start = x;
    if ((!inside || i === 4000) && start !== null) {
      out.push([start, inside ? x : x - 2 / 4000]);
      start = null;
    }
  }
  return out;
};
const LEB_GAP = 2.4;

const lebesgue: Lesson = {
  id: 'uni-lebesgue',
  goal: 'Basit kümelerin ölçüsünü bulabilir, sayılabilir kümelerin ölçüsünün neden sıfır olduğunu açıklayabilir ve basit fonksiyonların Lebesgue integralini hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Dirichlet fonksiyonu ($\\mathbb{Q}$\'da $1$, değilse $0$) Riemann integrallenemez. Ama rasyonel sayılar "az"dır: sayılabilirler, irrasyoneller değil.\n\nSezgi şunu söyler: bu fonksiyonun "alanı" $0$ olmalı. Bunu kesinleştirmek için kümelerin büyüklüğünü ölçmek gerekir.',
      viz: { t: 'plot', x: [0, 1.05], y: [-0.15, 1.3], pts: DIRICHLET_PTS },
    },
    {
      k: 'explain',
      text: 'Aralığın uzunluğu $\\ell([a, b]) = b - a$. $A \\subseteq \\mathbb{R}$ için **Lebesgue dış ölçüsü**: $A$\'yı örten sayılabilir aralık ailelerinin toplam uzunluklarının infimumu.\n\n$$m^{*}(A) = \\inf \\Big\\{\\sum_k \\ell(I_k) : A \\subseteq \\bigcup_k I_k\\Big\\}$$\n\nÖlçülebilir kümelerde ayrık birleşimin ölçüsü, ölçülerin toplamıdır.',
      rule: 'Lebesgue ölçüsü: kümeyi sayılabilir aralıklarla ört, toplam uzunluğun en küçüğünü al. Ayrık birleşimde ölçüler toplanır.',
      viz: {
        t: 'plot',
        x: [0, 1],
        y: [-0.2, 1],
        segs: [
          { a: [0.1, 0], b: [0.4, 0], tone: 'acc', label: 'A' },
          { a: [0.6, 0], b: [0.7, 0], tone: 'acc', label: 'A' },
          { a: [0.07, 0.4], b: [0.45, 0.4], tone: 'info', label: 'I₁' },
          { a: [0.56, 0.4], b: [0.73, 0.4], tone: 'info', label: 'I₂' },
        ],
        vlines: [0.1, 0.4, 0.6, 0.7],
      },
    },
    {
      k: 'example',
      text: 'Teorem: $\\mathbb{Q} \\cap [0, 1]$\'in ölçüsü $0$\'dır.',
      lines: [
        'Rasyonelleri sırala: $q_1, q_2, q_3, \\dots$ (sayılabilir oldukları için mümkün).',
        '$\\varepsilon > 0$ ver. $q_k$\'yı uzunluğu $\\frac{\\varepsilon}{2^k}$ olan bir aralıkla ört.',
        'Toplam uzunluk: $\\frac{\\varepsilon}{2} + \\frac{\\varepsilon}{4} + \\dots = \\varepsilon$',
        'Her $\\varepsilon$ için $m^{*} \\le \\varepsilon$. Demek ki $m^{*} = 0$.',
        'Aynı ispat her sayılabilir küme için çalışır.',
      ],
      viz: {
        t: 'grid',
        w: 16,
        h: 2,
        rects: [
          { x: 0, y: 0, w: 8, h: 2, tone: 'acc', label: 'ε/2' },
          { x: 8, y: 0, w: 4, h: 2, tone: 'info', label: 'ε/4' },
          { x: 12, y: 0, w: 2, h: 2, tone: 'acc', label: 'ε/8' },
          { x: 14, y: 0, w: 1, h: 2, tone: 'info' },
        ],
        note: 'Bütün şerit ε uzunluğunda; parçalar onu hiç aşmaz.',
      },
    },
    {
      k: 'explain',
      text: 'İlk sekiz rasyonel, uzunlukları $\\frac{\\varepsilon}{2}, \\frac{\\varepsilon}{4}, \\dots$ olan aralıklarla örtülü. Sürgüyle $\\varepsilon$\'u küçült.\n\nÖrtü hep bütün rasyonelleri kapsayabilir ama toplam uzunluk $\\varepsilon$\'u aşmaz.',
      viz: {
        t: 'dyn',
        param: { label: 'ε', min: 0.1, max: 1, step: 0.1, value: 0.5 },
        view: (e) => ({
          t: 'plot',
          x: [-0.15, 1.15],
          y: [0, 9],
          segs: RATS.map(([a, b], i) => {
            const q = a / b;
            const h = e / 2 ** (i + 1);
            return { a: [q - h / 2, i + 1] as [number, number], b: [q + h / 2, i + 1] as [number, number], tone: 'acc' as const };
          }),
          pts: RATS.map(([a, b], i) => ({ x: a / b, y: i + 1, tone: 'info' as const })),
          xLabel: 'x',
          yLabel: 'k',
        }),
        caption: (e) => `İlk sekiz aralık: toplam $${rd(e * (1 - 1 / 256), 4)} < \\varepsilon = ${rd(e, 1)}$`,
      },
    },
    {
      k: 'quiz',
      text: '$A = [0, 2] \\cup [5;\\ 5{,}5] \\cup (\\mathbb{Q} \\cap [10, 20])$ kümesinin Lebesgue ölçüsü kaçtır?',
      options: ['$2$', '$12{,}5$', '$2{,}5$', 'Sonsuz', '$3$'],
      answer: 2,
      why: '$2 + 0{,}5 = 2{,}5$. Rasyonel parça sayılabilir: ölçüsü $0$. $12{,}5$, $[10, 20]$\'nin uzunluğunu da saymaktır.',
    },
    {
      k: 'explain',
      text: 'Riemann tanım kümesini dilimler. **Lebesgue** değer eksenini dilimler: "$f$ hangi kümede $c$ değerini alıyor, o kümenin ölçüsü ne?"\n\n**Basit fonksiyon** $s = \\sum c_i \\mathbf{1}_{A_i}$ ($A_i$ üzerinde $c_i$) için $\\int s = \\sum c_i\\, m(A_i)$. $f \\ge 0$ için $\\int f$, $f$\'nin altındaki basit fonksiyonların integrallerinin supremumudur.',
      rule: 'Basit fonksiyonun Lebesgue integrali: $\\int \\sum c_i \\mathbf{1}_{A_i} = \\sum c_i\\, m(A_i)$. Değerler, aldıkları kümenin ölçüsüyle çarpılır.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 12, step: 1, value: 4 },
        view: (n) => {
          const areas: Area[] = [];
          for (let i = 0; i < n; i++) {
            const a = (2 * i) / n;
            const b = (2 * (i + 1)) / n;
            areas.push({ f: () => infSup(BUMP, a, b)[0], from: a, to: b, tone: i % 2 ? 'info' : 'ok' });
          }
          const h = 2 / n;
          for (let j = 1; j <= n; j++)
            for (const [a, b] of levelSet(j * h)) areas.push({ f: () => j * h, g: () => (j - 1) * h, from: LEB_GAP + a, to: LEB_GAP + b, tone: j % 2 ? 'vio' : 'warn' });
          return {
            t: 'plot',
            x: [0, 4.5],
            y: [0, 2.5],
            areas,
            fns: [
              { f: BUMP, from: 0, to: 2, tone: 'acc', label: 'sol: dikey (Riemann)' },
              { f: (x) => BUMP(x - LEB_GAP), from: LEB_GAP, to: LEB_GAP + 2, tone: 'acc', label: 'sağ: yatay (Lebesgue)' },
            ],
            tick: 0.5,
          };
        },
        caption: (n) => {
          let r = 0;
          for (let i = 0; i < n; i++) r += (2 / n) * infSup(BUMP, (2 * i) / n, (2 * (i + 1)) / n)[0];
          let l = 0;
          for (let j = 1; j <= n; j++) for (const [a, b] of levelSet((2 * j) / n)) l += (2 / n) * (b - a);
          return `$n = ${n}$: sol $${rd(r, 2)}$, sağ $${rd(l, 2)}$ (gerçek $\\approx 2{,}01$)`;
        },
        play: true,
      },
    },
    {
      k: 'example',
      text: 'Dirichlet fonksiyonunun $[0, 1]$ üzerindeki Lebesgue integrali.',
      lines: [
        '$f = 1 \\cdot \\mathbf{1}_{A} + 0 \\cdot \\mathbf{1}_{B}$; $A$ rasyoneller, $B$ irrasyoneller',
        '$m(A) = 0$, $m(B) = 1 - 0 = 1$',
        '$\\int f = 1 \\cdot 0 + 0 \\cdot 1 = 0$',
        'Riemann tanımsız bırakmıştı; Lebesgue $0$ verir, sezgiyle uyumlu.',
        'Riemann integrallenebilen her fonksiyonun Lebesgue integrali vardır ve aynı değerdir.',
      ],
      viz: {
        t: 'table',
        head: ['Küme', 'Değer $c$', 'Ölçü $m$', '$c \\cdot m$'],
        rows: [
          ['rasyoneller', '$1$', '$0$', '$0$'],
          ['irrasyoneller', '$0$', '$1$', '$0$'],
          ['toplam', '', '$1$', '$0$'],
        ],
      },
    },
    {
      k: 'input',
      text: '$[0, 2]$ üzerinde $f(x) = 3$ ($x$ rasyonel), $f(x) = 5$ ($x$ irrasyonel). $\\int_{[0, 2]} f \\, dm$ kaçtır?',
      answer: 10,
      hints: ['Rasyonellerin ölçüsü $0$; irrasyonellerin ölçüsü?', '$\\int f = 3 \\cdot m(\\text{rasyoneller}) + 5 \\cdot m(\\text{irrasyoneller})$'],
      solution: '$3 \\cdot 0 + 5 \\cdot 2 = 10$. Fonksiyon "hemen her yerde" $5$\'tir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Ölçüsü $0$ olan küme boş olmak zorunda değil. $\\mathbb{Q}$ sonsuzdur; Cantor kümesi sayılamaz bile, yine de ölçüsü $0$.\n\nBir özellik ölçüsü $0$ olan bir küme dışında sağlanıyorsa "**hemen her yerde**" (h.h.y.) sağlanır denir. İki fonksiyon h.h.y. eşitse integralleri eşittir.',
      rule: 'Hemen her yerde: ölçüsü $0$ olan bir küme dışında. $f = g$ h.h.y. ise $\\int f = \\int g$.',
      viz: {
        t: 'plot',
        x: [0, 1],
        y: [0.4, 5.5],
        segs: Array.from({ length: 5 }, (_, k) => k).flatMap((k) => {
          let parts: [number, number][] = [[0, 1]];
          for (let i = 0; i < k; i++) parts = parts.flatMap(([a, b]) => [[a, a + (b - a) / 3], [b - (b - a) / 3, b]] as [number, number][]);
          return parts.map(([a, b]) => ({ a: [a, k + 1] as [number, number], b: [b, k + 1] as [number, number], tone: 'acc' as const }));
        }),
        yLabel: 'kat',
        tick: 1,
      },
    },
    {
      k: 'quiz',
      text: 'Cantor kümesi: $[0, 1]$\'den orta üçte biri sil, kalan her parçadan yine orta üçte biri sil, sonsuza kadar sürdür. Kalan kümenin ölçüsü kaçtır?',
      options: ['$\\frac{1}{3}$', '$\\frac{2}{3}$', '$0$', '$\\frac{1}{2}$', '$1$'],
      answer: 2,
      why: 'Silinenler: $\\frac{1}{3} + \\frac{2}{9} + \\frac{4}{27} + \\dots = \\frac{1/3}{1 - 2/3} = 1$. Kalan $1 - 1 = 0$. Ölçüsü $0$, ama elemanları sayılamaz.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1902',
      who: 'Henri Lebesgue',
      text: 'Lebesgue doktora tezinde ölçüyü ve yeni integrali tanımladı. Farkı şöyle anlattı: Riemann parayı cebinden çıktığı sırayla sayar; Lebesgue önce bozuklukları değerlerine göre ayırır, sonra her yığını sayar.\n\nYeni integral limitlerle çok daha uyumluydu.',
      viz: {
        t: 'table',
        head: ['', 'Nasıl sayar?', 'Toplam'],
        rows: [
          ['Riemann', '$1 + 5 + 1 + 2 + 5 + 1$', '$15$'],
          ['Lebesgue', '$3 \\cdot 1 + 1 \\cdot 2 + 2 \\cdot 5$', '$15$'],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Olasılık kuramı ölçü üzerine kuruludur: olasılık, toplam ölçüsü $1$ olan bir ölçüdür (Kolmogorov, 1933).\n- Kuantum mekaniğinde dalga fonksiyonları $\\int |\\psi|^2 < \\infty$ olan fonksiyonlardır; bu integral Lebesgue integralidir.\n- Makine öğrenmesinde beklenen kaybın türevini integralin içine almak, baskın yakınsama teoremiyle haklı çıkarılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Ölçü: uzunluk kavramının sayılabilir örtülerle genişlemesi.\n- Sayılabilir kümelerin ölçüsü $0$.\n- Lebesgue integrali değer ekseninden dilimler: $\\int \\sum c_i \\mathbf{1}_{A_i} = \\sum c_i\\, m(A_i)$.\n\nKarıştırma: **ölçüsü sıfır** ile **boş** ya da **sayılabilir** aynı şey değildir; Cantor kümesi sayılamaz ama ölçüsü $0$.',
    },
  ],
  gens: [
    // the measure of a union
    (r, lv) => {
      const a = r.int(-5, 3);
      const l1 = r.int(1, 8) / 2;
      let b = a + l1 + r.int(1, 6) / 2;
      const l2 = r.int(1, 8) / 2;
      let ans = l1 + l2;
      let extra = '';
      const parts: string[] = [];
      if (lv === 2) {
        b = a + l1 - r.int(1, Math.max(1, Math.floor(l1 * 2) - 1)) / 2;
        const right = Math.max(a + l1, b + l2);
        ans = right - a;
      }
      parts.push(`[${tex(a)};\\ ${tex(a + l1)}]`, `[${tex(b)};\\ ${tex(b + l2)}]`);
      if (lv === 3) {
        const c = r.int(10, 15);
        extra = r.bool() ? ` \\cup (\\mathbb{Q} \\cap [${c}, ${c + r.int(2, 9)}])` : ` \\cup \\{${c}, ${c + 1}, ${c + 2}\\}`;
      }
      const sum = l1 + l2;
      return numQ({
        text: `$A = ${parts.join(' \\cup ')}${extra}$ kümesinin Lebesgue ölçüsü kaçtır?`,
        ans,
        wrong: [sum === ans ? sum + 1 : sum, Math.max(a + l1, b + l2) - a === ans ? ans + 0.5 : Math.max(a + l1, b + l2) - a, ans + (lv === 3 ? 5 : 2), Math.abs(l1 - l2) || ans / 2],
        sol: [lv === 2 ? `İki aralık örtüşüyor: birleşim $[${tex(a)};\\ ${tex(Math.max(a + l1, b + l2))}]$` : `Aralıklar ayrık: uzunluklar $${tex(l1)}$ ve $${tex(l2)}$`, ...(lv === 3 ? ['Eklenen küme sayılabilir: ölçüsü $0$.'] : []), `$m(A) = ${tex(ans)}$`],
      });
    },
    // Lebesgue integral of a simple-looking function
    (r, lv) => {
      const L = r.int(2, 6);
      if (lv === 1) {
        const a = r.int(1, 9);
        let b = r.int(1, 9);
        if (b === a) b++;
        return numQ({
          text: `$[0, ${L}]$ üzerinde $f(x) = ${a}$ ($x$ rasyonel), $f(x) = ${b}$ ($x$ irrasyonel). $\\int_{[0, ${L}]} f \\, dm$ kaçtır?`,
          ans: b * L,
          wrong: [a * L, (a + b) * L, a, b, ((a + b) * L) / 2],
          sol: ['Rasyonellerin ölçüsü $0$.', `İrrasyonellerin ölçüsü $${L} - 0 = ${L}$`, `$\\int f = ${a} \\cdot 0 + ${b} \\cdot ${L} = ${b * L}$`],
        });
      }
      if (lv === 2) {
        const c = r.int(1, L - 1);
        const a = r.int(1, 9);
        const b = r.int(1, 9);
        const d = r.int(10, 20);
        return numQ({
          text: `$[0, ${L}]$ üzerinde $f(x) = ${d}$ ($x$ rasyonel); $x$ irrasyonelse $x < ${c}$ için $f(x) = ${a}$, $x \\ge ${c}$ için $f(x) = ${b}$. $\\int_{[0, ${L}]} f \\, dm$ kaçtır?`,
          ans: a * c + b * (L - c),
          wrong: [a * c + b * (L - c) + d, d * L, a * L, b * L, (a + b) * L],
          sol: ['Rasyonellerdeki değer integrali etkilemez (ölçü $0$).', `$f$ h.h.y. bir basamak fonksiyonu: $[0, ${c})$ üstünde $${a}$, $[${c}, ${L}]$ üstünde $${b}$`, `$\\int f = ${a} \\cdot ${c} + ${b} \\cdot ${L - c} = ${a * c + b * (L - c)}$`],
        });
      }
      const k = r.int(1, 6);
      return fracQ({
        text: `$[0, ${L}]$ üzerinde $f(x) = ${k === 1 ? '' : k}x$ ($x$ irrasyonel), $f(x) = x^2$ ($x$ rasyonel). $\\int_{[0, ${L}]} f \\, dm$ kaçtır?`,
        ans: [k * L * L, 2],
        wrong: [[L ** 3, 3], [k * L * L, 1], [k * L * L, 2 * 3], [0, 1], [k * L * L * 3 + 2 * L ** 3, 6]],
        sol: [`$f = ${k === 1 ? '' : k}x$ hemen her yerde (rasyoneller ölçüsü $0$ bir küme).`, `$\\int f = \\int_0^{${L}} ${k === 1 ? '' : k}x \\, dx = ${fr(k * L * L, 2)}$`, `Not: $f$, $${k === 1 ? '' : k}x = x^2$ olmayan her noktada süreksizdir; Riemann integrali yok ama Lebesgue integrali var.`],
      });
    },
    // Cantor-type sets
    (r, lv) => {
      const m = lv === 3 ? r.pick([4, 5]) : 3;
      const n = lv === 1 ? r.int(1, 2) : r.int(2, 4);
      const remN = (m - 1) ** n;
      const remD = m ** n;
      const askRemoved = r.bool();
      const ans: [number, number] = askRemoved ? [remD - remN, remD] : [remN, remD];
      const other: [number, number] = askRemoved ? [remN, remD] : [remD - remN, remD];
      return fracQ({
        text: `$[0, 1]$\'in her parçasından orta ${m === 3 ? 'üçte birlik' : m === 4 ? 'dörtte birlik' : 'beşte birlik'} kısmı siliniyor. Bu işlem $${n}$ kez yapılınca ${askRemoved ? '**silinen**' : '**kalan**'} kümenin toplam uzunluğu kaçtır?`,
        ans,
        wrong: [other, [1, m ** n], [m - 1, m * n], [(m - 1) * n, m * n], [m - 2, m]],
        sol: [`Her adımda her parçanın $${fr(m - 1, m)}$\'${m === 4 ? 'ü' : 'i'} kalır.`, `$${n}$ adım sonra kalan: $\\left(${fr(m - 1, m)}\\right)^{${n}} = ${fr(remN, remD)}$`, ...(askRemoved ? [`Silinen: $1 - ${fr(remN, remD)} = ${fr(remD - remN, remD)}$`] : []), 'Adım sayısı sonsuza giderken kalan $0$\'a gider.'],
      });
    },
  ],
};

export default [metrikUzay, cauchyDizisi, duzgunSureklilik, riemannKesin, fonksiyonDizisi, lebesgue] satisfies Lesson[];
