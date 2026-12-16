// Üniversite · Diferansiyel ve projektif geometri
import type { Lesson, Plot } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, gcd, poly, simp, tex } from '../../core/num';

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

const p = (x: number) => (x < 0 ? `(${tex(x)})` : tex(x));
const R2 = (x: number) => Math.round(x * 100) / 100;

/** upper and lower halves of a circle as plot functions */
const circ = (cx: number, cy: number, r: number, tone: 'acc' | 'info' = 'info') => [
  { f: (x: number) => cy + Math.sqrt(Math.max(0, r * r - (x - cx) ** 2)), from: cx - r, to: cx + r, tone },
  { f: (x: number) => cy - Math.sqrt(Math.max(0, r * r - (x - cx) ** 2)), from: cx - r, to: cx + r, tone },
];

/** rounded to 2 places, without a "−0" */
const N2 = (x: number) => R2(x) || 0;
const DEG = Math.PI / 180;
/** the clothoid with κ = s: the point after arc length s (midpoint rule) */
const clothoid = (s: number): [number, number] => {
  const n = 60;
  const h = s / n;
  let x = 0;
  let y = 0;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * h;
    x += Math.cos((u * u) / 2) * h;
    y += Math.sin((u * u) / 2) * h;
  }
  return [x, y];
};

// ---------------------------------------------------------------- Eğriler ve eğrilik
const egrilik: Lesson = {
  id: 'uni-egrilik',
  goal: 'Eğriliği teğetin dönme hızı olarak tanımlayabilir, çember, parabol ve parametrik eğrilerde eğriliği ve eğrilik yarıçapını hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Arabayla bir virajı dönüyorsun. Geniş bir virajda direksiyonu az, dar bir virajda çok çevirirsin.\n\nYolun ne kadar "büküldüğünü" tek bir sayıyla ölçmek istiyoruz. Bu sayı yoldaki konuma göre değişebilmeli.',
      viz: {
        t: 'plot',
        x: [-0.5, 8],
        y: [-0.3, 3],
        equal: true,
        curves: [
          { p: (t) => [2.5 + 2.5 * Math.cos(t), 2.5 * Math.sin(t)], t: [Math.PI / 6, (5 * Math.PI) / 6], tone: 'info', arrow: true },
          { p: (t) => [6.5 + Math.cos(t), 1.5 + Math.sin(t)], t: [Math.PI / 6, (5 * Math.PI) / 6], tone: 'acc', arrow: true },
        ],
        texts: [
          { at: [2.5, 0.7], s: 'geniş viraj', tone: 'info' },
          { at: [6.5, 1.1], s: 'dar viraj', tone: 'acc' },
        ],
      },
    },
    {
      k: 'explain',
      text: 'Eğriyi birim hızla gez; $s$ gidilen yay uzunluğu olsun. $T$ birim teğet vektördür. **Eğrilik** $\\kappa$ ("kappa" diye okunur), $T$\'nin yay uzunluğuna göre dönme hızıdır: $\\kappa = \\left|\\frac{dT}{ds}\\right|$.\n\nYarıçapı $R$ olan çemberde $s$ kadar gidince teğet $s/R$ radyan döner. Yani $\\kappa = 1/R$.',
      rule: 'Eğrilik: $\\kappa = |dT/ds|$. Yarıçapı $R$ olan çemberde $\\kappa = 1/R$.',
      viz: {
        t: 'dyn',
        param: { label: 'Yol $s$', min: 0, max: 12, step: 0.5, value: 3 },
        play: true,
        view: (s) => {
          const th = s / 2;
          const P: [number, number] = [2 * Math.cos(th), 2 * Math.sin(th)];
          return {
            t: 'plot',
            x: [-3.6, 3.6],
            y: [-3.2, 3.2],
            equal: true,
            curves: [
              { p: (t) => [2 * Math.cos(t), 2 * Math.sin(t)], t: [0, 2 * Math.PI], tone: 'dim', dash: true },
              ...(s > 0 ? [{ p: (t: number): [number, number] => [2 * Math.cos(t), 2 * Math.sin(t)], t: [0, th] as [number, number], tone: 'acc' as const }] : []),
            ],
            segs: [
              { a: [2, 0], b: [2, 1.2], tone: 'dim', arrow: true },
              { a: P, b: [P[0] - 1.2 * Math.sin(th), P[1] + 1.2 * Math.cos(th)], tone: 'acc', arrow: true, label: 'T' },
            ],
            pts: [{ x: P[0], y: P[1], tone: 'acc' }],
          };
        },
        caption: (s) => `$R = 2$, $s = ${tex(s)}$: $T$ toplam $s/R = ${tex(N2(s / 2))}$ radyan (≈ $${Math.round(s / 2 / DEG)}^\\circ$) döndü. Dönme ÷ yol her yerde $1/2 = 1/R$.`,
      },
    },
    {
      k: 'explain',
      text: 'Bir noktada eğriye en iyi uyan çembere **oskülatör çember** denir; yarıçapı $1/\\kappa$ olan **eğrilik yarıçapı**dır. Sürgüyle $y = x^2$ üzerindeki noktayı kaydır.',
      rule: 'Eğrilik yarıçapı: $\\rho = 1/\\kappa$. Oskülatör çember eğriye o noktada en iyi uyan çemberdir.',
      viz: {
        t: 'dyn',
        param: { label: 'a', min: -1.2, max: 1.2, step: 0.3, value: 0 },
        view: (a) => {
          const s = Math.sqrt(1 + 4 * a * a);
          const k = 2 / s ** 3;
          const R = 1 / k;
          const cx = a + (R * -2 * a) / s;
          const cy = a * a + R / s;
          return { t: 'plot', x: [-3, 3], y: [-0.5, 5], equal: true, fns: [{ f: (x) => x * x, tone: 'fg', label: 'y = x²' }, ...circ(cx, cy, R, 'acc')], pts: [{ x: a, y: a * a, tone: 'acc' }] };
        },
        caption: (a) => `$a = ${tex(a)}$: $\\kappa = \\frac{2}{(1 + 4a^2)^{3/2}} \\approx ${tex(R2(2 / (1 + 4 * a * a) ** 1.5))}$. Tepeden uzaklaştıkça eğrilik azalır, çember büyür.`,
      },
    },
    {
      k: 'quiz',
      text: 'Yarıçapı $4$ cm olan bir çemberin eğriliği kaçtır?',
      options: ['$4$', '$16$', '$\\tfrac{1}{16}$', '$\\tfrac{1}{4}$', '$8\\pi$'],
      answer: 3,
      viz: { t: 'geo', pts: { O: [0, 0], A: [4, 0] }, circles: [{ c: 'O', r: 4, tone: 'acc' }], segs: [{ s: 'OA', label: '4 cm' }] },
      why: '$\\kappa = 1/R = 1/4$ (cm başına radyan). $4$, yarıçapın kendisidir. Büyük çember az bükülür: eğrilik yarıçapla ters orantılıdır.',
    },
    {
      k: 'explain',
      text: '$y = f(x)$ grafiği için:\n\n$$\\kappa = \\frac{|f\'\'(x)|}{\\left(1 + f\'(x)^2\\right)^{3/2}}$$\n\nParametrik $(x(t), y(t))$ eğrisi için: $\\kappa = \\frac{|x\'y\'\' - y\'x\'\'|}{(x\'^2 + y\'^2)^{3/2}}$.\n\nTahtada teğet $T$ ve açısı $\\varphi$: $\\kappa = |d\\varphi/ds|$.',
      rule: '$\\kappa = |f\'\'| / (1 + f\'^2)^{3/2}$. Parametrik: $\\kappa = |x\'y\'\' - y\'x\'\'| / (x\'^2 + y\'^2)^{3/2}$.',
      viz: {
        t: 'plot',
        x: [-1.2, 2.2],
        y: [-0.4, 2],
        equal: true,
        fns: [
          { f: (x) => x * x, tone: 'fg', label: 'y = f(x)' },
          { f: (x) => 0.36 + 1.2 * (x - 0.6), from: -0.1, to: 1.6, tone: 'dim', dash: true },
        ],
        segs: [
          { a: [0.6, 0.36], b: [1.8, 0.36], tone: 'dim', dash: true },
          { a: [0.6, 0.36], b: [0.6 + 0.64, 0.36 + 0.768], tone: 'acc', arrow: true, label: 'T' },
        ],
        pts: [{ x: 0.6, y: 0.36, tone: 'acc' }],
        texts: [{ at: [1.15, 0.5], s: 'φ', tone: 'warn' }],
      },
    },
    {
      k: 'example',
      text: 'Grafik formülünün nereden geldiğini göster.',
      lines: [
        'Teğetin $x$ ekseniyle yaptığı açı $\\varphi$ olsun: $\\tan \\varphi = f\'(x)$.',
        'Türev al: $\\frac{d\\varphi}{dx} = \\frac{f\'\'}{1 + f\'^2}$ (çünkü $(\\arctan u)\' = \\frac{u\'}{1 + u^2}$).',
        'Yay uzunluğu: $\\frac{ds}{dx} = \\sqrt{1 + f\'^2}$.',
        '$T = (\\cos \\varphi, \\sin \\varphi)$ birim vektör; dönme hızı $|d\\varphi/ds|$.',
        'Zincir kuralı: $\\kappa = \\left|\\frac{d\\varphi/dx}{ds/dx}\\right| = \\frac{|f\'\'|}{(1 + f\'^2)^{3/2}}$.',
      ],
    },
    {
      k: 'input',
      text: '$y = 3x^2$ parabolünün tepe noktasındaki eğrilik yarıçapı kaçtır?',
      answer: '1/6',
      hints: ['Tepe noktasında $f\'(0) = 0$.', '$f\'\'(x) = 6$. Önce $\\kappa$\'yı bul.'],
      solution: '$x = 0$\'da $f\' = 0$, $f\'\' = 6$. $\\kappa = 6 / 1 = 6$. Eğrilik yarıçapı $1/6$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Eğrilik ikinci türev değildir. $f\'\'$ yalnız tepe noktasında ($f\' = 0$) eğriliğe eşittir; eğim büyüdükçe payda büyür. Tahtada $y = x^2/2$ için ikisi.\n\nAyrıca $\\kappa$ hıza bağlı değildir: aynı eğri hızlı ya da yavaş gezilse de $\\kappa$ aynıdır. Doğrunun eğriliği her yerde $0$\'dır.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [0, 1.6],
        fns: [
          { f: () => 1, tone: 'info', dash: true, label: 'f″ = 1' },
          { f: (x) => 1 / (1 + x * x) ** 1.5, tone: 'acc', label: 'κ' },
        ],
        pts: [{ x: 0, y: 1, tone: 'acc', label: 'f′ = 0' }],
      },
    },
    {
      k: 'quiz',
      text: '$y = x^2$ eğrisinin $x = 1$ noktasındaki eğriliği hangisidir?',
      options: ['$2$', '$\\frac{2}{5\\sqrt{5}}$', '$\\frac{2}{5}$', '$\\frac{1}{2}$', '$\\frac{2}{\\sqrt{5}}$'],
      answer: 1,
      viz: { t: 'plot', x: [-1.5, 2], y: [-0.3, 2.5], equal: true, fns: [{ f: (x) => x * x, tone: 'fg', label: 'y = x²' }], pts: [{ x: 1, y: 1, label: 'x = 1', tone: 'warn' }] },
      why: '$f\'(1) = 2$, $f\'\'(1) = 2$. $\\kappa = 2 / (1 + 4)^{3/2} = 2 / (5\\sqrt{5})$. $2$, yalnız ikinci türevdir. $2/5$ ve $2/\\sqrt{5}$, üssü yanlış almaktan çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '17. yüzyıl',
      who: 'Christiaan Huygens ve Isaac Newton',
      text: 'Huygens sarkaçlı saati geliştirirken bir eğrinin her noktasına uyan çemberi ve onun merkezlerinin çizdiği eğriyi inceledi. Newton da türevle bir eğrinin eğrilik yarıçapını hesaplamanın yolunu verdi.\n\nİhtiyaç: daha doğru saatler ve gezegen yörüngeleri.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Demiryolu ve otoyol virajları düz yola doğrudan çember yayıyla bağlanmaz. Eğriliği yol boyunca doğrusal artan **klotoid** eğrisi kullanılır; yolcu ani bir yan kuvvet hissetmez.\n- Viraj yarıçapı, araç hızına göre gereken sürtünmeyi belirler: $a = v^2 \\kappa$.\n- Yazı tiplerinde eğriliğin sürekli olması harflerin pürüzsüz görünmesini sağlar.',
      viz: {
        t: 'plot',
        x: [-2, 1.8],
        y: [-0.4, 1.4],
        equal: true,
        segs: [{ a: [-2, 0], b: [0, 0], tone: 'info' }],
        curves: [{ p: clothoid, t: [0, 2], tone: 'acc', arrow: true }],
        pts: [{ x: 0, y: 0, tone: 'acc' }],
        texts: [
          { at: [-1.1, 0.25], s: 'düz: κ = 0', tone: 'info' },
          { at: [0.45, 0.85], s: 'κ = s', tone: 'acc' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\kappa = |dT/ds|$: teğetin dönme hızı. Çemberde $1/R$.\n- Grafik: $\\kappa = |f\'\'| / (1 + f\'^2)^{3/2}$.\n- Eğrilik yarıçapı $1/\\kappa$: oskülatör çemberin yarıçapı.\n\nKarıştırma: eğrilik ile ikinci türev. Yalnız $f\' = 0$ olan noktada eşittirler.',
    },
  ],
  gens: [
    // curvature of a circle
    (r, lv) => {
      const R = r.int(2, 12);
      const a = r.nz(-5, 5);
      const b = r.nz(-5, 5);
      if (lv === 1)
        return fracQ({ text: `Yarıçapı $${R}$ olan bir çemberin her noktasındaki eğriliği kaçtır?`, ans: [1, R], wrong: [[R, 1], [1, R * R], [2, R], [1, 2 * R]], sol: ['Çemberde teğet, $s$ yol boyunca $s/R$ radyan döner.', `$\\kappa = 1/R = ${fr(1, R)}$`] });
      if (lv === 2)
        return fracQ({
          text: `$(x ${a < 0 ? '+' : '-'} ${Math.abs(a)})^2 + (y ${b < 0 ? '+' : '-'} ${Math.abs(b)})^2 = ${R * R}$ çemberinin eğriliği kaçtır?`,
          ans: [1, R],
          wrong: [[1, R * R], [R, 1], [R * R, 1], [2, R]],
          sol: [`Yarıçap: $\\sqrt{${R * R}} = ${R}$`, `$\\kappa = ${fr(1, R)}$`],
        });
      const F = a * a + b * b - R * R;
      return fracQ({
        text: `$x^2 + y^2 ${a === 0 ? '' : `${-2 * a < 0 ? '-' : '+'} ${Math.abs(2 * a)}x`} ${b === 0 ? '' : `${-2 * b < 0 ? '-' : '+'} ${Math.abs(2 * b)}y`} ${F === 0 ? '' : `${F < 0 ? '-' : '+'} ${Math.abs(F)}`} = 0$ çemberinin eğriliği kaçtır?`,
        ans: [1, R],
        wrong: [[1, R * R], [1, Math.abs(F) || 2], [R, 1], [2, R]],
        sol: [`Tam kareye tamamla: $(x ${a <= 0 ? '+' : '-'} ${Math.abs(a)})^2 + (y ${b <= 0 ? '+' : '-'} ${Math.abs(b)})^2 = ${a * a + b * b - F}$`, `Yarıçap: $${R}$`, `$\\kappa = ${fr(1, R)}$`],
      });
    },
    // curvature on a parabola
    (r, lv) => {
      if (lv < 3) {
        const a = r.nz(-6, 6);
        const b = r.int(-6, 6);
        const c = r.int(-5, 5);
        const k = 2 * Math.abs(a);
        const askR = lv === 2;
        const f = lv === 1 ? [a, 0, 0] : [a, b, c];
        return fracQ({
          text: `$y = ${poly(f)}$ parabolünün tepe noktasındaki eğrilik ${askR ? 'yarıçapı' : ''} kaçtır?`,
          ans: askR ? [1, k] : [k, 1],
          wrong: askR ? [[k, 1], [1, Math.abs(a)], [1, 2 * k], [1, 3 * k], [2, k]] : [[1, k], [Math.abs(a), 1], [1, Math.abs(a)], [4 * Math.abs(a), 1]],
          sol: ['Tepe noktasında teğet yataydır: $f\' = 0$.', `$f\'\' = ${2 * a}$`, `$\\kappa = |f\'\'| / 1 = ${k}$`, ...(askR ? [`Eğrilik yarıçapı: $1/\\kappa = ${fr(1, k)}$`] : [])],
        });
      }
      // slope 3/4 or 4/3 makes 1 + f'^2 a perfect square
      const [sn, sd] = r.pick([[3, 4], [4, 3]] as const);
      const a = r.pick([1, 2, 3]);
      const hyp = sn * sn + sd * sd === 25 ? 5 : 5;
      // f = a x^2, f' = 2 a x0 = sn/sd → x0 = sn / (2 a sd)
      const x0 = [sn, 2 * a * sd] as const;
      const num = 2 * a * sd ** 3;
      const den = hyp ** 3;
      return fracQ({
        text: `$y = ${a === 1 ? '' : a}x^2$ eğrisinin $x = ${fr(x0[0], x0[1])}$ noktasındaki eğriliği kaçtır?`,
        ans: [num, den],
        wrong: [[2 * a, 1], [2 * a * sd * sd, 25], [2 * a * sd, 5], [num, den * 2]],
        sol: [`$f\'(x) = ${2 * a}x$, burada $f\' = ${fr(sn, sd)}$; $f\'\' = ${2 * a}$`, `$1 + f\'^2 = 1 + ${fr(sn * sn, sd * sd)} = ${fr(25, sd * sd)}$`, `$(1 + f\'^2)^{3/2} = ${fr(125, sd ** 3)}$`, `$\\kappa = ${2 * a} \\cdot ${fr(sd ** 3, 125)} = ${fr(num, den)}$`],
      });
    },
    // parametric curves
    (r, lv) => {
      if (lv === 1) {
        const R = r.int(2, 9);
        return fracQ({
          text: `$(x(t), y(t)) = (${R}\\cos t, ${R}\\sin t)$ eğrisinin eğriliği kaçtır?`,
          ans: [1, R],
          wrong: [[R, 1], [1, R * R], [1, 2 * R], [R * R, 1]],
          sol: [`$x\' = -${R}\\sin t$, $y\' = ${R}\\cos t$, $x\'\' = -${R}\\cos t$, $y\'\' = -${R}\\sin t$`, `$x\'y\'\' - y\'x\'\' = ${R * R}(\\sin^2 t + \\cos^2 t) = ${R * R}$`, `$(x\'^2 + y\'^2)^{3/2} = ${R ** 3}$`, `$\\kappa = ${fr(R * R, R ** 3)}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 7);
        let b = r.int(2, 7);
        if (b === a) b++;
        const atZero = r.bool();
        const ans: [number, number] = atZero ? [a, b * b] : [b, a * a];
        return fracQ({
          text: `$(x(t), y(t)) = (${a}\\cos t, ${b}\\sin t)$ elipsinin $t = ${atZero ? '0' : '\\frac{\\pi}{2}'}$ noktasındaki eğriliği kaçtır?`,
          ans,
          wrong: [[b, a * a], [a, b * b], [1, a], [1, b], [a, b]].filter(([n, d]) => n * ans[1] !== d * ans[0]) as [number, number][],
          sol: [`$x\' = -${a}\\sin t$, $y\' = ${b}\\cos t$, $x\'\' = -${a}\\cos t$, $y\'\' = -${b}\\sin t$`, `$x\'y\'\' - y\'x\'\' = ${a * b}$ (her $t$ için)`, atZero ? `$t = 0$: $x\'^2 + y\'^2 = ${b * b}$, $(${b * b})^{3/2} = ${b ** 3}$` : `$t = \\frac{\\pi}{2}$: $x\'^2 + y\'^2 = ${a * a}$, $(${a * a})^{3/2} = ${a ** 3}$`, `$\\kappa = ${fr(ans[0], ans[1])}$`],
        });
      }
      const [R, c] = r.pick([[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [1, 1], [2, 2]] as const);
      const L2 = R * R + c * c;
      return fracQ({
        text: `Uzayda $(${R}\\cos t, ${R}\\sin t, ${c}t)$ helisi veriliyor. Uzay eğrilerinde $\\kappa = \\frac{|r\' \\times r\'\'|}{|r\'|^3}$. Eğrilik kaçtır?`,
        ans: [R, L2],
        wrong: [[1, R], [c, L2], [R, c * c], [1, L2]],
        sol: [`$|r\'| = \\sqrt{${R * R} + ${c * c}} = \\sqrt{${L2}}$`, `$|r\' \\times r\'\'| = ${R}\\sqrt{${L2}}$`, `$\\kappa = \\frac{${R}\\sqrt{${L2}}}{${L2}\\sqrt{${L2}}} = ${fr(R, L2)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Yüzeyler ve Gauss eğriliği
const gaussEgriligi: Lesson = {
  id: 'uni-gauss-egriligi',
  goal: 'Asal eğrilikleri ve Gauss eğriliğini tanımlayabilir, bir grafiğin kritik noktasında Gauss eğriliğini hesaplayabilir ve Theorema Egregium\'un harita çizimine sonucunu açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir kâğıdı yırtmadan bir silindire sarabilirsin. Ama portakal kabuğunu masaya düz sermeye çalışırsan kabuk yırtılır.\n\nSilindir ve küre ikisi de "eğri" görünür. Aralarındaki fark ne?',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [0, 2.4], P: [-1, 0], Q: [-1, 2.4], R: [1, 0], S: [1, 2.4], U: [0.3, -0.29], V: [0.3, 2.11], O: [3.6, 1.2] },
        ellipses: [
          { c: 'B', rx: 1, ry: 0.3, tone: 'info' },
          { c: 'A', rx: 1, ry: 0.3, tone: 'info', dash: true },
          { c: 'O', rx: 1.2, ry: 0.35, tone: 'acc', dash: true },
        ],
        circles: [{ c: 'O', r: 1.2, tone: 'acc' }],
        segs: [{ s: 'PQ', tone: 'info' }, { s: 'RS', tone: 'info' }, { s: 'UV', tone: 'ok', label: 'düz' }],
        texts: [
          { at: [0, -0.75], s: 'silindir' },
          { at: [3.6, -0.75], s: 'küre' },
        ],
        hide: ['A', 'B', 'P', 'Q', 'R', 'S', 'U', 'V', 'O'],
      },
    },
    {
      k: 'explain',
      text: 'Yüzeyin bir noktasında normal vektörü içeren bir düzlemle kes. Kesit bir eğridir; işaretli eğriliğine **normal eğrilik** denir.\n\nDüzlemi normal etrafında döndür. Normal eğriliğin en büyük ve en küçük değerleri $\\kappa_1$ ve $\\kappa_2$\'dir: **asal eğrilikler**. Tahtada $z = (x^2 - y^2/2)/2$ yüzeyinin kesitleri.',
      rule: 'Asal eğrilikler $\\kappa_1, \\kappa_2$: normal kesitlerin işaretli eğriliklerinin en büyüğü ve en küçüğü.',
      viz: {
        t: 'dyn',
        param: { label: 'Düzlemin açısı $\\theta$', min: 0, max: 180, step: 10, value: 30, unit: '°' },
        play: true,
        view: (th) => {
          const k = Math.cos(th * DEG) ** 2 - 0.5 * Math.sin(th * DEG) ** 2;
          return {
            t: 'plot',
            x: [-2.5, 2.5],
            y: [-1.6, 2.4],
            fns: [
              { f: (x) => x * x / 2, tone: 'dim', dash: true },
              { f: (x) => -x * x / 4, tone: 'dim', dash: true },
              { f: (x) => (k * x * x) / 2, tone: 'acc' },
            ],
            pts: [{ x: 0, y: 0, tone: 'acc' }],
            texts: [
              { at: [1.75, 2.1], s: 'κ₁ = 1', tone: 'dim' },
              { at: [1.75, -1.3], s: 'κ₂ = −0,5', tone: 'dim' },
            ],
          };
        },
        caption: (th) => `$\\theta = ${th}^\\circ$: kesitin normal eğriliği $\\approx ${tex(N2(Math.cos(th * DEG) ** 2 - 0.5 * Math.sin(th * DEG) ** 2))}$ (en büyük $1$, en küçük $-0{,}5$).`,
      },
    },
    {
      k: 'explain',
      text: '**Gauss eğriliği**: $K = \\kappa_1 \\kappa_2$.',
      rule: 'Gauss eğriliği: $K = \\kappa_1 \\kappa_2$. Küre $1/R^2$, silindir $0$, eyer negatif.',
      viz: {
        t: 'table',
        head: ['Yüzey', '$\\kappa_1$', '$\\kappa_2$', '$K$'],
        rows: [
          ['Küre (yarıçap $R$)', '$1/R$', '$1/R$', '$1/R^2 > 0$'],
          ['Silindir', '$1/R$', '$0$', '$0$'],
          ['Eyer', '$> 0$', '$< 0$', '$< 0$'],
          ['Düzlem', '$0$', '$0$', '$0$'],
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Yarıçapı $2$ olan bir kürenin Gauss eğriliği kaçtır?',
      options: ['$\\tfrac{1}{2}$', '$4$', '$\\tfrac{1}{4}$', '$0$', '$4\\pi$'],
      answer: 2,
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [2, 0] },
        circles: [{ c: 'O', r: 2, tone: 'acc' }],
        ellipses: [{ c: 'O', rx: 2, ry: 0.6, tone: 'dim', dash: true }],
        segs: [{ s: 'OA', label: '2' }],
      },
      why: 'İki asal eğrilik de $1/2$: $K = \\tfrac{1}{2} \\cdot \\tfrac{1}{2} = \\tfrac{1}{4}$. $\\tfrac{1}{2}$ yalnız bir asal eğriliktir.',
    },
    {
      k: 'explain',
      text: '$z = f(x, y)$ yüzeyinin $f_x = f_y = 0$ olan bir noktasında $K = f_{xx}f_{yy} - f_{xy}^2$ olur (Hessian determinantı).\n\nSürgüyle $z = x^2 + cy^2$ yüzeyinde $c$\'yi değiştir. İki kesit: $z = x^2$ ve $z = cy^2$.',
      rule: 'Kritik noktada ($f_x = f_y = 0$): $K = f_{xx}f_{yy} - f_{xy}^2$.',
      viz: {
        t: 'dyn',
        param: { label: 'c', min: -2, max: 2, step: 0.5, value: 1 },
        view: (c) => ({ t: 'plot', x: [-2, 2], y: [-4, 4], xLabel: 'x, y', yLabel: 'z', fns: [{ f: (x) => x * x, label: 'x-kesiti', tone: 'info' }, { f: (y) => c * y * y, label: 'y-kesiti', tone: 'acc', dash: true }] }),
        caption: (c) => `$K = 2 \\cdot ${p(2 * c)} - 0 = ${tex(4 * c)}$: ${c > 0 ? 'iki kesit aynı yöne bükülür, çanak' : c < 0 ? 'kesitler zıt yöne bükülür, eyer' : 'bir yön düz, silindir gibi'}.`,
      },
    },
    {
      k: 'example',
      text: '$z = x^2 - y^2$ yüzeyinin orijindeki Gauss eğriliğini bul.',
      viz: {
        t: 'plot',
        x: [-2, 2],
        y: [-4, 4],
        xLabel: 'x, y',
        yLabel: 'z',
        fns: [
          { f: (x) => x * x, label: 'x-kesiti: z = x²', tone: 'info' },
          { f: (y) => -y * y, label: 'y-kesiti: z = −y²', tone: 'acc', dash: true },
        ],
      },
      lines: [
        '$f_x = 2x$, $f_y = -2y$: orijinde ikisi de $0$, kritik nokta.',
        '$f_{xx} = 2$, $f_{yy} = -2$, $f_{xy} = 0$',
        '$K = 2 \\cdot (-2) - 0^2 = -4$',
        '$K < 0$: $x$ yönünde yukarı, $y$ yönünde aşağı bükülen bir eyer.',
      ],
    },
    {
      k: 'input',
      text: '$z = 3x^2 + 2xy + y^2$ yüzeyinin orijindeki Gauss eğriliği kaçtır?',
      answer: 8,
      hints: ['Önce orijinin kritik nokta olduğunu denetle.', '$f_{xx} = 6$, $f_{yy} = 2$. $f_{xy}$ kaç?'],
      solution: '$f_{xx} = 6$, $f_{yy} = 2$, $f_{xy} = 2$. $K = 6 \\cdot 2 - 2^2 = 8$.',
    },
    {
      k: 'explain',
      text: '**Theorema Egregium** ("şaşırtıcı teorem"): $K$, yalnız yüzey üzerinde ölçülen uzunluklardan hesaplanabilir. Yüzeyi esnetmeden bükmek $K$\'yı değiştirmez.\n\nSonuç: $K = 0$ olan kâğıt silindir olabilir (tahtada oynat). $K > 0$ olan küre, uzunlukları koruyarak düzleme açılamaz. Her dünya haritası bir şeyi bozar.',
      rule: 'Theorema Egregium: Gauss eğriliği esnetmeden bükmeyle değişmez. Küre düzleme uzunluk koruyarak açılamaz.',
      viz: {
        t: 'dyn',
        param: { label: 'Bükme $\\kappa$', min: 0, max: 2, step: 0.1, value: 1 },
        play: true,
        view: (b) => ({
          t: 'plot',
          x: [-1.7, 1.7],
          y: [-0.5, 1.5],
          equal: true,
          curves: [{ p: (t) => (b < 1e-6 ? [t, 0] : [Math.sin(b * t) / b, (1 - Math.cos(b * t)) / b]), t: [-Math.PI / 2, Math.PI / 2], tone: 'acc' }],
        }),
        caption: (b) => `Kesit uzunluğu hep $\\pi$; $K = ${tex(N2(b))} \\cdot 0 = 0$.`,
      },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '**Ortalama eğrilik** $H = (\\kappa_1 + \\kappa_2)/2$ başka bir sayıdır ve bükmeyle değişir. Silindirde $H \\ne 0$ ama $K = 0$.\n\nPizza dilimini kenarından hafifçe bükünce ucu düşmez: dilim $K = 0$ kalmalı, bir yönde bükülünce öbür yönde düz kalır.',
    },
    {
      k: 'quiz',
      text: 'Hangi yüzey, uzunlukları koruyarak düzleme açılabilir?',
      options: ['Küre', 'Eyer yüzeyi', 'Simit', 'Elipsoid', 'Koni'],
      answer: 4,
      why: 'Koninin her noktasında bir asal eğrilik $0$: $K = 0$. Kesip açınca düz bir daire dilimi olur. Küre ve elipsoidde $K > 0$, eyerde $K < 0$; simitte $K$ işaret değiştirir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1827',
      who: 'Carl Friedrich Gauss',
      text: 'Gauss, Hannover bölgesinin arazi ölçümünü yönetirken eğri yüzeyler üzerinde ölçüm yapmanın kuramını kurdu. "Eğri yüzeyler üzerine genel araştırmalar" adlı çalışmasında $K$\'yı tanımladı ve Theorema Egregium\'u ispatladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Harita projeksiyonları: Mercator açıları korur ama alanları bozar (Grönland büyük görünür). Theorema Egregium hiçbir haritanın hepsini koruyamayacağını söyler.\n- Gemi ve uçak gövdesinde düz saclar yalnız $K = 0$ yüzeylere sorunsuz bükülür.\n- Genel görelilikte uzay-zamanın eğriliği kütleçekimini anlatır.',
      viz: {
        t: 'plot',
        x: [0, 80],
        y: [0, 14],
        xLabel: 'enlem (°)',
        yLabel: 'alan katı',
        fns: [{ f: (f) => 1 / Math.cos(f * DEG) ** 2, to: 76, tone: 'acc', label: 'Mercator: 1/cos²(enlem)' }],
        pts: [{ x: 72, y: 1 / Math.cos(72 * DEG) ** 2, tone: 'acc', label: '72° K: ×10,5' }],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Asal eğrilikler $\\kappa_1, \\kappa_2$; Gauss eğriliği $K = \\kappa_1 \\kappa_2$.\n- Kritik noktada $K = f_{xx}f_{yy} - f_{xy}^2$.\n- $K$ bükmeyle değişmez: küre düz haritaya bozulmadan açılamaz.\n\nKarıştırma: Gauss eğriliği (çarpım) ile ortalama eğrilik (toplamın yarısı).',
    },
  ],
  gens: [
    // K from principal curvatures
    (r, lv) => {
      if (lv === 1) {
        const R = r.int(2, 10);
        return fracQ({ text: `Yarıçapı $${R}$ olan kürenin Gauss eğriliği kaçtır?`, ans: [1, R * R], wrong: [[1, R], [2, R], [R * R, 1], [1, 2 * R]], sol: [`İki asal eğrilik de $${fr(1, R)}$`, `$K = ${fr(1, R)} \\cdot ${fr(1, R)} = ${fr(1, R * R)}$`] });
      }
      const a = r.int(2, 9);
      let b = r.int(2, 9);
      if (b === a) b++;
      const opp = lv === 3;
      return fracQ({
        text: `Bir yüzeyin bir noktasında asal eğrilik yarıçapları $${a}$ ve $${b}$. İki eğrilik merkezi yüzeyin ${opp ? 'zıt taraflarında' : 'aynı tarafında'}. Gauss eğriliği kaçtır?`,
        ans: [opp ? -1 : 1, a * b],
        wrong: [[opp ? 1 : -1, a * b], [1, a + b], [a + b, a * b], [1, 2 * a * b]],
        sol: [`Asal eğrilikler: $${fr(1, a)}$ ve $${opp ? '-' : ''}${fr(1, b)}$${opp ? ' (zıt taraf: zıt işaret)' : ''}`, `$K = ${fr(opp ? -1 : 1, a * b)}$`],
        ...(opp ? {} : {}),
      });
    },
    // K at a critical point
    (r, lv) => {
      const a = r.nz(-5, 5);
      const c = r.nz(-5, 5);
      const b = lv === 1 ? 0 : r.nz(-6, 6);
      const d = lv === 3 ? r.nz(-4, 4) : 0;
      const ans = 4 * a * c - b * b;
      const zt = `${poly([a, 0, 0])}${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}xy` : ''} ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}y^2${d ? ` ${d < 0 ? '-' : '+'} ${Math.abs(d) === 1 ? '' : Math.abs(d)}x^3` : ''}`;
      return numQ({
        text: `$z = ${zt}$ yüzeyinin orijindeki Gauss eğriliği kaçtır?`,
        ans,
        wrong: [4 * a * c + b * b, a * c - b * b, 4 * a * c, a * c - b * b / 4, -ans],
        sol: ['Orijinde $f_x = f_y = 0$: kritik nokta.', `$f_{xx} = ${2 * a}$${d ? ` (orijinde; $x^3$ teriminin $x$\'e göre ikinci türevi $${6 * d}x$, burada $0$)` : ''}, $f_{yy} = ${2 * c}$, $f_{xy} = ${b}$`, `$K = ${2 * a} \\cdot ${p(2 * c)} - ${p(b)}^2 = ${ans}$`],
      });
    },
    // type of point
    (r, lv) => {
      const T = ['$K > 0$: çanak gibi (eliptik nokta)', '$K < 0$: eyer gibi (hiperbolik nokta)', '$K = 0$: silindir gibi (parabolik nokta)', '$K < 0$: çanak gibi', '$K > 0$: eyer gibi'];
      let a: number;
      let b: number;
      let c: number;
      const kind = r.int(0, 2);
      if (kind === 2) {
        const m = r.nz(-3, 3);
        const n = r.nz(-3, 3);
        a = m * m;
        b = 2 * m * n;
        c = n * n;
        if (r.bool()) [a, b, c] = [-a, -b, -c];
      } else {
        do {
          a = r.nz(-5, 5);
          c = r.nz(-5, 5);
          b = lv === 1 ? 0 : r.int(-7, 7);
        } while (Math.sign(4 * a * c - b * b) !== (kind === 0 ? 1 : -1));
      }
      const K = 4 * a * c - b * b;
      const zt = `${poly([a, 0, 0])}${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}xy` : ''} ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}y^2`;
      const right = T[kind];
      return mcq({
        text: `$z = ${zt}$ yüzeyinin orijindeki noktası için hangisi doğrudur?`,
        right,
        wrong: T.filter((t) => t !== right),
        sol: [`$f_{xx} = ${2 * a}$, $f_{yy} = ${2 * c}$, $f_{xy} = ${b}$`, `$K = ${2 * a} \\cdot ${p(2 * c)} - ${p(b)}^2 = ${K}$`, K > 0 ? 'Pozitif: iki asal eğrilik aynı işaretli, yüzey bir yana bükülür.' : K < 0 ? 'Negatif: asal eğrilikler zıt işaretli, eyer.' : 'Sıfır: bir asal eğrilik $0$.'],
      });
    },
  ],
};

// ---------------------------------------------------------------- Jeodezikler
const RE = 6371;
const rad = (d: number) => (d * Math.PI) / 180;
/** central angle between two points given by latitude and longitude (degrees) */
const central = (f1: number, l1: number, f2: number, l2: number) => (Math.acos(Math.max(-1, Math.min(1, Math.sin(rad(f1)) * Math.sin(rad(f2)) + Math.cos(rad(f1)) * Math.cos(rad(f2)) * Math.cos(rad(l2 - l1))))) * 180) / Math.PI;
const lat = (f: number) => (f === 0 ? '0^\\circ' : `${Math.abs(f)}^\\circ \\text{${f > 0 ? 'K' : 'G'}}`);
/** unit vector of a place (latitude, longitude in degrees) */
const vec = (f: number, l: number) => [Math.cos(rad(f)) * Math.cos(rad(l)), Math.cos(rad(f)) * Math.sin(rad(l)), Math.sin(rad(f))];
/** the great circle between two places as [longitude, latitude], t from 0 to 1 */
const gcRoute = (f1: number, l1: number, f2: number, l2: number) => {
  const u = vec(f1, l1);
  const v = vec(f2, l2);
  const om = Math.acos(u[0] * v[0] + u[1] * v[1] + u[2] * v[2]);
  return (t: number): [number, number] => {
    const a = Math.sin((1 - t) * om) / Math.sin(om);
    const b = Math.sin(t * om) / Math.sin(om);
    const q = [0, 1, 2].map((i) => a * u[i] + b * v[i]);
    return [Math.atan2(q[1], q[0]) / (Math.PI / 180), Math.asin(q[2]) / (Math.PI / 180)];
  };
};

const jeodezik: Lesson = {
  id: 'uni-jeodezik',
  goal: 'Jeodeziği yüzeyde "düz giden" eğri olarak tanımlayabilir, kürede büyük çember uzaklığını hesaplayabilir ve uçuş rotalarının neden haritada eğri göründüğünü açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'İstanbul\'dan New York\'a giden uçak düz bir haritada kuzeye doğru kavis çizer. Pilot yolu uzatmıyor; tam tersine en kısa yolu izliyor.\n\nDüz haritadaki doğru, kürede en kısa yol değildir. Eğri bir yüzeyde "düz çizgi" ne demek?',
      viz: {
        t: 'plot',
        x: [-82, 36],
        y: [30, 62],
        xLabel: 'boylam',
        yLabel: 'enlem',
        segs: [{ a: [28.98, 41.01], b: [-74.01, 40.71], tone: 'dim', dash: true }],
        curves: [{ p: gcRoute(41.01, 28.98, 40.71, -74.01), t: [0, 1], tone: 'acc', label: 'en kısa yol (8070 km)' }],
        pts: [
          { x: 28.98, y: 41.01, tone: 'info', label: 'İstanbul' },
          { x: -74.01, y: 40.71, tone: 'info', label: 'New York' },
        ],
      },
    },
    {
      k: 'explain',
      text: 'Yüzey üzerinde sabit hızla giden bir eğri düşün. İvmesi her an yüzeye **dik** ise (yüzey boyunca hiç sağa sola dönmüyorsa) eğriye **jeodezik** denir.\n\nYüzeyde dümdüz yürüyen bir karıncanın izi jeodeziktir. Yeterince yakın iki nokta arasındaki en kısa yol bir jeodeziktir.',
      rule: 'Jeodezik: ivmesi her an yüzeye dik olan sabit hızlı eğri. Yerel olarak en kısa yoldur.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], P: [0, 2], V: [1.5, 2], A: [0, 0.8], L: [-1.8, 2], M: [1.8, 2] },
        circles: [{ c: 'O', r: 2, tone: 'dim' }],
        segs: [{ s: 'LM', tone: 'dim', dash: true }, { s: 'PV', tone: 'info', arrow: true, label: 'hız' }, { s: 'PA', tone: 'acc', arrow: true, label: 'ivme' }],
        rights: ['VPA'],
        hide: ['V', 'A', 'L', 'M'],
        note: 'Kesikli çizgi: P noktasında yüzeye teğet olan düzlem.',
      },
    },
    {
      k: 'explain',
      text: 'Kürede jeodezikler **büyük çemberler**dir: merkezden geçen düzlemle kesitler. Ekvator ve meridyenler büyük çemberdir; ekvator dışındaki enlem çemberleri değildir.\n\nNeden: büyük çemberde ivme kürenin merkezine yönelir, yani yüzeye diktir. Küçük çemberde ivme kendi merkezine yönelir; yüzeye dik değildir.',
      rule: 'Kürede jeodezikler büyük çemberlerdir. Uzaklık $d = R\\theta$, $\\theta$ merkez açı (radyan).',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], E: [-2, 0], F: [2, 0], G: [0.9, 0], K: [-1.29, 1.53], L: [1.29, 1.53], H: [0.35, 1.53] },
        circles: [{ c: 'O', r: 2, tone: 'dim' }],
        segs: [
          { s: 'EF', tone: 'acc' },
          { s: 'KL', tone: 'info' },
          { s: 'FG', tone: 'acc', arrow: true },
          { s: 'LH', tone: 'err', arrow: true },
          { s: 'LO', tone: 'dim', dash: true },
        ],
        texts: [
          { at: [-0.9, -0.35], s: 'büyük çember', tone: 'acc' },
          { at: [-0.6, 1.85], s: 'küçük çember', tone: 'info' },
        ],
        hide: ['E', 'F', 'G', 'K', 'L', 'H'],
        note: 'Yandan görünüş. Oklar ivme; kesikli çizgi yüzeyin normali.',
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi Dünya üzerinde bir jeodeziktir?',
      options: ['Kuzey $45^\\circ$ enlem çemberi', 'Yengeç dönencesi', 'Ekvator', 'Kutup çevresindeki küçük bir çember', 'Kuzey $60^\\circ$ enlem çemberi'],
      answer: 2,
      why: 'Ekvatorun düzlemi Dünya\'nın merkezinden geçer: büyük çember. Diğer enlem çemberlerinin düzlemi merkezden geçmez; üzerlerinde giden biri sürekli kutba doğru dönmek zorundadır.',
    },
    {
      k: 'explain',
      text: 'Enlemi $\\varphi_1, \\varphi_2$, boylam farkı $\\Delta\\lambda$ olan iki nokta için merkez açı:\n\n$$\\cos\\theta = \\sin\\varphi_1 \\sin\\varphi_2 + \\cos\\varphi_1 \\cos\\varphi_2 \\cos\\Delta\\lambda$$\n\nBu, iki konum vektörünün iç çarpımıdır: $\\cos\\theta = u \\cdot v$.',
      rule: 'Kürede merkez açı: $\\cos\\theta = \\sin\\varphi_1\\sin\\varphi_2 + \\cos\\varphi_1\\cos\\varphi_2\\cos\\Delta\\lambda$.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], U: [1.88, 0.68], V: [-0.35, 1.97] },
        circles: [{ c: 'O', r: 2, tone: 'dim' }],
        arcs: [{ c: 'O', from: 'U', to: 'V', tone: 'acc', label: 'd = Rθ' }],
        segs: [{ s: 'OU', tone: 'info', arrow: true, label: 'u' }, { s: 'OV', tone: 'info', arrow: true, label: 'v' }],
        angles: [{ a: 'UOV', label: 'θ' }],
        hide: ['U', 'V'],
      },
    },
    {
      k: 'explain',
      text: 'Aynı enlemde, boylam farkı $90^\\circ$ olan iki nokta. Sürgüyle enlemi değiştir: enlem çemberi boyunca yol ile büyük çember yolunu karşılaştır.',
      viz: {
        t: 'dyn',
        param: { label: 'enlem', min: 0, max: 80, step: 10, value: 50, unit: '°' },
        view: (f) => ({
          t: 'chart',
          kind: 'bar',
          unit: 'km',
          data: [
            { label: 'Enlem boyunca', value: Math.round(RE * Math.cos(rad(f)) * (Math.PI / 2)) },
            { label: 'Büyük çember', value: Math.round(RE * rad(central(f, 0, f, 90))) },
          ],
        }),
        caption: (f) => `Enlem $${f}^\\circ$: büyük çember yolu ${f === 0 ? 'aynı (ekvator zaten büyük çemberdir)' : `$${Math.round(RE * Math.cos(rad(f)) * (Math.PI / 2) - RE * rad(central(f, 0, f, 90)))}$ km kısa`}.`,
      },
    },
    {
      k: 'example',
      text: '$60^\\circ$ K enleminde, boylamları $0^\\circ$ ve $180^\\circ$ olan iki şehir. ($R \\approx 6371$ km)',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [1, 1.732], N: [0, 2], B: [-1, 1.732], E: [-2, 0], F: [2, 0] },
        circles: [{ c: 'O', r: 2, tone: 'dim' }],
        arcs: [{ c: 'O', from: 'A', to: 'B', tone: 'acc' }],
        segs: [{ s: 'EF', tone: 'dim' }, { s: 'AB', tone: 'info', dash: true }, { s: 'OA', tone: 'dim' }, { s: 'OB', tone: 'dim' }],
        angles: [{ a: 'AOB', label: '60°' }],
        texts: [{ at: [0, 1.45], s: 'enlem çemberi', tone: 'info' }],
        hide: ['E', 'F'],
      },
      lines: [
        'Enlem çemberinin yarıçapı $R\\cos 60^\\circ = R/2$.',
        'Enlem boyunca yarım tur: $\\pi \\cdot R/2 \\approx 10\\,007$ km.',
        'Büyük çember kutbun üstünden geçer: merkez açı $30^\\circ + 30^\\circ = 60^\\circ$.',
        'Büyük çember yolu: $R \\cdot \\pi/3 \\approx 6672$ km.',
        'Kutup üzerinden gitmek yaklaşık $3300$ km kısadır.',
      ],
    },
    {
      k: 'input',
      text: 'Aynı meridyen üzerinde iki nokta var: biri $20^\\circ$ K, öbürü $50^\\circ$ G enleminde. Aralarındaki merkez açı kaç derecedir?',
      answer: 70,
      unit: '°',
      hints: ['Meridyen bir büyük çemberdir; açılar meridyen boyunca toplanır.', 'Ekvatorun iki yanındalar.'],
      solution: 'Ekvatordan biri $20^\\circ$ kuzeyde, öbürü $50^\\circ$ güneyde. Merkez açı $20^\\circ + 50^\\circ = 70^\\circ$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Jeodezik her zaman en kısa yol değildir. Büyük çemberin uzun yayı da jeodeziktir ama kısa yaydan uzundur.\n\nKarşıt iki nokta (ör. iki kutup) arasında sonsuz tane en kısa yol vardır: bütün meridyenler. Jeodezik "yerel" olarak en kısadır.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], N: [0, 2], S: [0, -2] },
        circles: [{ c: 'O', r: 2, tone: 'acc' }],
        ellipses: [
          { c: 'O', rx: 0.6, ry: 2, tone: 'acc' },
          { c: 'O', rx: 1.4, ry: 2, tone: 'acc' },
        ],
        segs: [{ s: 'NS', tone: 'acc' }],
        ptTone: { N: 'warn', S: 'warn' },
        hide: ['O'],
        note: 'Kuzey ve güney kutbu arasındaki her meridyen en kısa yoldur.',
      },
    },
    {
      k: 'quiz',
      text: 'Bir silindirin yüzeyindeki jeodezikler hangileridir?',
      options: ['Yalnız yatay çemberler', 'Yalnız dikey doğrular', 'Dikey doğrular, yatay çemberler ve helisler', 'Yalnız helisler', 'Silindirde jeodezik yoktur'],
      answer: 2,
      why: 'Silindiri kesip açınca düzlem olur ($K = 0$). Düzlemdeki doğrular geri sarılınca dikey doğru, yatay çember ya da eğik doğrudan gelen helis olur. Üçü de jeodeziktir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1854',
      who: 'Bernhard Riemann',
      text: 'Riemann, Göttingen\'deki ünlü dersinde eğri uzayların geometrisini her boyutta anlattı: uzaklık her noktada değişebilen bir kuralla ölçülür, "doğrular" jeodeziklerdir.\n\nEinstein\'ın genel göreliliği bu dile dayanır: serbest düşen cisimler uzay-zamanda jeodezik izler.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Havayolları ve gemiler büyük çember rotalarını izler. Avrupa–Kuzey Amerika uçuşları bu yüzden Grönland üzerinden geçer (tahtada Frankfurt–Los Angeles).\n- Telefondaki konum uygulamaları iki nokta arası uzaklığı merkez açı formülüyle hesaplar.\n- GPS uydularının saatleri genel görelilik düzeltmesi ister.',
      viz: {
        t: 'plot',
        x: [-125, 15],
        y: [25, 75],
        xLabel: 'boylam',
        yLabel: 'enlem',
        segs: [{ a: [8.57, 50.03], b: [-118.41, 33.94], tone: 'dim', dash: true }],
        curves: [{ p: gcRoute(50.03, 8.57, 33.94, -118.41), t: [0, 1], tone: 'acc', label: 'büyük çember rotası' }],
        pts: [
          { x: 8.57, y: 50.03, tone: 'info', label: 'Frankfurt' },
          { x: -118.41, y: 33.94, tone: 'info', label: 'Los Angeles' },
        ],
        texts: [{ at: [-42, 70], s: 'Grönland', tone: 'dim' }],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Jeodezik: yüzeyde düz giden eğri; ivmesi yüzeye dik.\n- Kürede jeodezikler büyük çemberlerdir; uzaklık $R\\theta$.\n- Düz haritadaki doğru, kürede çoğu zaman en kısa yol değildir.\n\nKarıştırma: enlem çemberi ile büyük çember. Ekvator dışındaki enlem çemberleri jeodezik değildir.',
    },
  ],
  gens: [
    // central angle on a meridian or over the pole, distance as k·π
    (r, lv) => {
      const R = r.pick([6, 9, 12, 18, 20, 36]);
      let th: number;
      let text: string;
      let sol: string[];
      const f1 = r.pick([10, 20, 30, 40, 50, 60]);
      const f2 = r.pick([10, 20, 30, 40, 50, 60].filter((x) => x !== f1));
      if (lv === 1) {
        th = Math.abs(f1 - f2);
        text = `Yarıçapı $${R}$ olan bir kürede aynı meridyen üzerinde $${lat(f1)}$ ve $${lat(f2)}$ enlemindeki iki nokta var. Jeodezik uzaklık $k\\pi$ ise $k$ kaçtır?`;
        sol = [`Aynı yarıkürede: $\\theta = ${Math.max(f1, f2)}^\\circ - ${Math.min(f1, f2)}^\\circ = ${th}^\\circ$`];
      } else if (lv === 2) {
        th = f1 + f2;
        text = `Yarıçapı $${R}$ olan bir kürede aynı meridyen üzerinde $${lat(f1)}$ ve $${lat(-f2)}$ enlemindeki iki nokta var. Jeodezik uzaklık $k\\pi$ ise $k$ kaçtır?`;
        sol = [`Ekvatorun iki yanında: $\\theta = ${f1}^\\circ + ${f2}^\\circ = ${th}^\\circ$`];
      } else {
        th = 180 - f1 - f2;
        text = `Yarıçapı $${R}$ olan bir kürede $(${lat(f1)}, 0^\\circ)$ ve $(${lat(f2)}, 180^\\circ)$ noktaları veriliyor. Jeodezik uzaklık $k\\pi$ ise $k$ kaçtır?`;
        sol = ['Boylamlar karşıt: en kısa yol kuzey kutbunun üstünden geçer.', `$\\theta = (90^\\circ - ${f1}^\\circ) + (90^\\circ - ${f2}^\\circ) = ${th}^\\circ$`];
      }
      return fracQ({
        text,
        ans: [R * th, 180],
        wrong: [[R * th, 90], [th, 180], [R * (180 - th), 180], [R * Math.abs(f1 - f2 || 10), 180], [R * th, 360]],
        sol: [...sol, `Radyan: $${th}^\\circ = ${fr(th, 180)}\\pi$`, `$d = R\\theta = ${R} \\cdot ${fr(th, 180)}\\pi = ${fr(R * th, 180)}\\pi$`],
      });
    },
    // latitude path vs great circle for opposite longitudes
    (r, lv) => {
      const R = r.pick([6, 12, 18, 24, 30, 36]);
      const f = lv === 1 ? 60 : r.pick([30, 45, 60]);
      const gc: [number, number] = [R * (180 - 2 * f), 180];
      if (lv === 1)
        return fracQ({
          text: `Yarıçapı $${R}$ olan bir kürede $60^\\circ$ K enleminde, boylamları $0^\\circ$ ve $180^\\circ$ olan iki nokta var. Enlem çemberi boyunca gidilen yolun uzunluğu $k\\pi$ ise $k$ kaçtır?`,
          ans: [R, 2],
          wrong: [[R, 1], [R, 3], [R, 4], [2 * R, 3]],
          sol: [`Enlem çemberinin yarıçapı: $${R}\\cos 60^\\circ = ${fr(R, 2)}$`, `Yarım tur: $\\pi \\cdot ${fr(R, 2)}$, yani $k = ${fr(R, 2)}$`],
        });
      if (lv === 2)
        return fracQ({
          text: `Yarıçapı $${R}$ olan bir kürede $${f}^\\circ$ K enleminde, boylamları $0^\\circ$ ve $180^\\circ$ olan iki nokta var. Aralarındaki jeodezik uzaklık $k\\pi$ ise $k$ kaçtır?`,
          ans: gc,
          wrong: [[R * 2 * f, 180], [R, 1], [R * (180 - f), 180], [R * (90 - f), 180]],
          sol: ['En kısa yol kutbun üstünden geçen büyük çemberdir.', `Merkez açı: $2(90^\\circ - ${f}^\\circ) = ${180 - 2 * f}^\\circ$`, `$d = ${R} \\cdot ${fr(180 - 2 * f, 180)}\\pi = ${fr(gc[0], gc[1])}\\pi$`],
        });
      return fracQ({
        text: `Yarıçapı $${R}$ olan bir kürede $60^\\circ$ K enleminde, boylamları $0^\\circ$ ve $180^\\circ$ olan iki nokta var. Enlem yolu, kutup üzerinden giden yoldan kaç $\\pi$ birim uzundur?`,
        ans: [R, 6],
        wrong: [[R, 2], [R, 3], [2 * R, 3], [5 * R, 6]],
        sol: [`Enlem yolu: $\\pi \\cdot R\\cos 60^\\circ = ${fr(R, 2)}\\pi$`, `Kutup yolu: merkez açı $60^\\circ$, uzunluk $${fr(R, 3)}\\pi$`, `Fark: $${fr(R, 2)}\\pi - ${fr(R, 3)}\\pi = ${fr(R, 6)}\\pi$`],
      });
    },
    // central angle by the formula
    (r, lv) => {
      const CASES: [number, number, number][][] = [
        [[0, 0, 40], [0, 0, 70], [0, 0, 120], [0, 0, 150], [0, 30, 90], [0, 60, 90]],
        [[45, 45, 90], [45, 45, 180], [30, 30, 180], [60, 60, 180], [0, 45, 90]],
        [[30, -30, 0], [60, -60, 0], [45, -45, 180], [-45, -45, 90], [60, 60, 180]],
      ];
      const [f1, f2, dl] = r.pick(CASES[lv - 1]);
      const l1 = r.pick([0, 10, 20, 30, -20, -40]);
      const th = Math.round(central(f1, l1, f2, l1 + dl));
      const s1 = Math.sin(rad(f1)) * Math.sin(rad(f2));
      const c1 = Math.cos(rad(f1)) * Math.cos(rad(f2)) * Math.cos(rad(dl));
      return numQ({
        text: `$(${lat(f1)}, ${l1}^\\circ)$ ve $(${lat(f2)}, ${l1 + dl}^\\circ)$ noktaları arasındaki merkez açı kaç derecedir? (Enlem, boylam)`,
        ans: th,
        wrong: [dl, Math.abs(f1 - f2), 180 - th, Math.round(th / 2), th + 30, th + 15].filter((x) => x > 0 && x !== th),
        sol: ['$\\cos\\theta = \\sin\\varphi_1\\sin\\varphi_2 + \\cos\\varphi_1\\cos\\varphi_2\\cos\\Delta\\lambda$', `$\\Delta\\lambda = ${dl}^\\circ$`, `$\\cos\\theta = ${tex(Math.round(s1 * 100) / 100)} + ${p(Math.round(c1 * 100) / 100)} = ${tex(Math.round((s1 + c1) * 100) / 100)}$`, `$\\theta = ${th}^\\circ$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Projektif geometri
/** a x + b y as LaTeX */
const lin = (a: number, b: number) => `${poly([a, 0])} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y`;

/** a homogeneous point in lowest terms with a canonical sign */
function hom(x: number, y: number, z: number): string {
  const g = gcd(gcd(x, y), z) || 1;
  let [a, b, c] = [x / g, y / g, z / g];
  const lead = c !== 0 ? c : a !== 0 ? a : b;
  if (lead < 0) [a, b, c] = [-a, -b, -c];
  return `$[${a} : ${b} : ${c}]$`;
}

const rail = (D: number): Plot => {
  const segs: { a: [number, number]; b: [number, number]; tone?: 'acc' | 'dim' | 'info' }[] = [];
  const P = (x: number, d: number): [number, number] => [x / d, -1 / d];
  segs.push({ a: P(-1, 1), b: P(-1, D), tone: 'acc' }, { a: P(1, 1), b: P(1, D), tone: 'acc' });
  for (let d = 1; d <= D; d *= 2) segs.push({ a: P(-1, d), b: P(1, d), tone: 'dim' });
  return { t: 'plot', x: [-1.2, 1.2], y: [-1.1, 0.3], segs, pts: [{ x: 0, y: 0, label: 'kaçış noktası', tone: 'info' }], hlines: [0] };
};

/** a tiled floor in perspective: the camera is 1 unit above the floor */
const floor = (): Plot => {
  const P = (x: number, d: number): [number, number] => [x / d, -1 / d];
  const segs: { a: [number, number]; b: [number, number]; tone?: 'acc' | 'dim' }[] = [];
  for (let x = -2; x <= 2; x++) segs.push({ a: P(x, 1), b: P(x, 200), tone: 'acc' });
  for (const d of [1, 1.5, 2, 3, 5, 10]) segs.push({ a: P(-2, d), b: P(2, d), tone: 'dim' });
  return { t: 'plot', x: [-2.2, 2.2], y: [-1.1, 0.3], segs, pts: [{ x: 0, y: 0, label: 'kaçış noktası', tone: 'info' }], hlines: [0] };
};

const projektif: Lesson = {
  id: 'uni-projektif',
  goal: 'Homojen koordinatlarla çalışabilir, paralel doğruların sonsuzdaki noktada kesiştiğini gösterebilir ve perspektifin koruduğu çapraz oranı hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Demiryolu rayları paraleldir, hiç kesişmez. Ama bir fotoğrafta ufukta tek bir noktada birleşirler.\n\nResimdeki bu noktanın gerçek düzlemde karşılığı yok. Düzleme "sonsuzdaki noktalar" eklersek resim ile gerçek aynı dili konuşur.',
      viz: rail(16),
    },
    {
      k: 'explain',
      text: '**Projektif düzlem** $\\mathbb{RP}^2$: $\\mathbb{R}^3$\'te orijinden geçen doğruların kümesi. Bir doğruyu sıfırdan farklı bir $(x, y, z)$ vektörü belirler.\n\nBu noktayı $[x : y : z]$ diye yazarız: **homojen koordinatlar**. $[x : y : z] = [\\lambda x : \\lambda y : \\lambda z]$, her $\\lambda \\ne 0$ için. Tahtada bir boyut aşağısı: $[x : z]$.',
      rule: 'Homojen koordinat: $[x : y : z] = [\\lambda x : \\lambda y : \\lambda z]$, $\\lambda \\ne 0$; $(0, 0, 0)$ yasak.',
      viz: {
        t: 'plot',
        x: [-4.5, 4.5],
        y: [-2.5, 2.5],
        equal: true,
        yLabel: 'z',
        fns: [{ f: (x) => x / 2, tone: 'acc' }],
        pts: [
          { x: 2, y: 1, tone: 'acc' },
          { x: 4, y: 2, tone: 'acc' },
          { x: -2, y: -1, tone: 'acc' },
          { x: 0, y: 0, tone: 'dim', open: true },
        ],
        texts: [
          { at: [2.7, 0.55], s: '(2, 1)', tone: 'acc' },
          { at: [3.6, 1.55], s: '(4, 2)', tone: 'acc' },
          { at: [-1.3, -1.45], s: '(−2, −1)', tone: 'acc' },
          { at: [-2.4, 1.6], s: 'hepsi aynı nokta: [2 : 1]', tone: 'acc' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$z \\ne 0$ ise $[x : y : z] = [x/z : y/z : 1]$: bu, düzlemdeki $(x/z, y/z)$ noktasıdır.\n\n$z = 0$ olan $[x : y : 0]$ noktaları düzlemde yok. Bunlar **sonsuzdaki noktalar**dır: her biri bir **yön**dür. Hepsi birlikte **sonsuzdaki doğru**yu oluşturur. Tahtada bir boyut aşağısı: oynat.',
      rule: '$[x : y : z]$, $z \\ne 0$ ise $(x/z, y/z)$ noktasıdır. $[x : y : 0]$, $(x, y)$ yönündeki sonsuzdaki noktadır.',
      viz: {
        t: 'dyn',
        param: { label: 'Doğrunun açısı', min: 0, max: 180, step: 10, value: 60, unit: '°' },
        play: true,
        view: (a) => {
          const c = Math.cos(a * DEG);
          const s = Math.sin(a * DEG);
          const hit = s > 1e-9 ? c / s : NaN;
          return {
            t: 'plot',
            x: [-3, 3],
            y: [-1, 2.2],
            equal: true,
            yLabel: 'z',
            fns: [{ f: () => 1, tone: 'ok' }],
            texts: [{ at: [-2.5, 1.3], s: 'z = 1', tone: 'ok' }],
            segs: [{ a: [-6 * c, -6 * s], b: [6 * c, 6 * s], tone: 'acc' }],
            pts: Number.isFinite(hit) && Math.abs(hit) <= 3 ? [{ x: hit, y: 1, tone: 'acc' }] : [],
          };
        },
        caption: (a) => {
          const s = Math.sin(a * DEG);
          if (s < 1e-9) return 'Doğru yatay: $[1 : 0]$. $z = 1$ doğrusunu kesmez; bu bir **sonsuzdaki nokta**, yani bir yön.';
          return `Doğru $[${tex(N2(Math.cos(a * DEG)))} : ${tex(N2(s))}]$, $z = 1$ doğrusunu $x = ${tex(N2(Math.cos(a * DEG) / s))}$ noktasında keser.`;
        },
      },
    },
    {
      k: 'quiz',
      text: '$[6 : -4 : 2]$ homojen noktası düzlemdeki hangi noktadır?',
      options: ['$(6, -4)$', '$(3, -2)$', '$(-2, 3)$', '$(12, -8)$', 'Sonsuzdaki bir nokta'],
      answer: 1,
      why: '$z = 2$ ile böl: $(6/2, -4/2) = (3, -2)$. $(12, -8)$, bölmek yerine çarpmaktır. $z \\ne 0$ olduğu için nokta sonlu.',
    },
    {
      k: 'explain',
      text: 'Kamera yerden $1$ birim yüksekte. Derinliği $d$ olan yer noktası $(x, d)$ ekranda $(x/d, -1/d)$\'ye düşer. Bu, $[x : -1 : d]$ homojen noktasıdır. Sürgüyle görülen derinliği artır.',
      viz: {
        t: 'dyn',
        param: { label: 'derinlik', min: 2, max: 64, step: 2, value: 8 },
        view: (D) => rail(D),
        caption: (D) => `$d = ${D}$\'e kadar: raylar $(\\pm ${tex(R2(1 / D))}, ${tex(-R2(1 / D))})$ noktalarına ulaştı. $d \\to \\infty$ iken ikisi de $(0, 0)$\'a gider.`,
      },
    },
    {
      k: 'example',
      text: '$x + 2y = 3$ ve $x + 2y = 5$ paralel doğrularının projektif düzlemdeki kesişimini bul.',
      lines: [
        '$x \\to x/z$, $y \\to y/z$ koy ve $z$ ile çarp: $x + 2y - 3z = 0$ ve $x + 2y - 5z = 0$.',
        'İkinciyi birinciden çıkar: $2z = 0$, yani $z = 0$.',
        'Birinci denklem: $x + 2y = 0$, yani $x = -2y$.',
        'Kesişim: $[-2 : 1 : 0]$, sonsuzdaki bir nokta.',
        '$(-2, 1)$, iki doğrunun ortak yönüdür. Paraleller kendi yönlerinde kesişir.',
        'Sonuç: projektif düzlemde farklı iki doğru **her zaman** tam bir noktada kesişir.',
      ],
    },
    {
      k: 'input',
      text: '$x - y = 1$ ve $2x - 2y = 7$ doğrularının projektif kesişimi $[a : 1 : 0]$ biçimindedir. $a$ kaçtır?',
      answer: 1,
      hints: ['Homojen biçim: $x - y - z = 0$ ve $2x - 2y - 7z = 0$.', 'Birinciyi $2$ ile çarpıp ikinciden çıkar.'],
      solution: '$-5z = 0$, yani $z = 0$. Sonra $x - y = 0$: $x = y$. Nokta $[1 : 1 : 0]$; $a = 1$.',
    },
    {
      k: 'explain',
      text: 'Perspektif uzunlukları ve oranları bozar: eşit aralıklı traversler ekranda eşit görünmez. Ama bir sayı korunur. Doğru üzerinde $A, B, C, D$ için **çapraz oran**:\n\n$$(A, B; C, D) = \\frac{AC \\cdot BD}{BC \\cdot AD}$$',
      rule: 'Çapraz oran $(A, B; C, D) = \\frac{AC \\cdot BD}{BC \\cdot AD}$ projektif dönüşümlerde korunur.',
      viz: {
        t: 'geo',
        pts: { O: [-1, 3], A: [0, 0], B: [1, 0], C: [2, 0], D: [3, 0], "A'": [-0.358, 1.075], "B'": [0.162, 1.257], "C'": [0.593, 1.407], "D'": [0.955, 1.534] },
        segs: [
          { s: 'OA', tone: 'dim', dash: true },
          { s: 'OB', tone: 'dim', dash: true },
          { s: 'OC', tone: 'dim', dash: true },
          { s: 'OD', tone: 'dim', dash: true },
          { s: 'AD', tone: 'ok' },
          { s: "A'D'", tone: 'acc' },
        ],
        note: 'O noktasından izdüşüm: eşit aralıklar eşit kalmaz.',
      },
    },
    {
      k: 'quiz',
      text: 'Bir doğru üzerinde $A = 0$, $B = 1$, $C = 2$, $D = 3$ koordinatlı noktaların çapraz oranı kaçtır?',
      options: ['$1$', '$\\tfrac{3}{4}$', '$\\tfrac{4}{3}$', '$\\tfrac{2}{3}$', '$4$'],
      answer: 2,
      viz: { t: 'numline', min: 0, max: 3, marks: [{ x: 0, label: 'A' }, { x: 1, label: 'B' }, { x: 2, label: 'C' }, { x: 3, label: 'D' }] },
      why: '$AC = 2$, $BD = 2$, $BC = 1$, $AD = 3$. Oran $(2 \\cdot 2)/(1 \\cdot 3) = 4/3$. Eşit aralıklı noktalar için $1$ beklemek, uzunluk oranıyla çapraz oranı karıştırmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1639',
      who: 'Girard Desargues',
      viz: floor(),
      text: 'Rönesans ressamları 15. yüzyılda kaçış noktasıyla perspektif çizmeyi öğrenmişti (tahtada bir döşeme). Mimar ve mühendis Desargues bu çizim kurallarını geometriye çevirdi: paralel doğrulara sonsuzda ortak bir nokta ekledi.\n\nÇalışması uzun süre unutuldu; 19. yüzyılda projektif geometri yeniden doğdu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bilgisayar grafiğinde her köşe $(x, y, z, w)$ homojen koordinatla tutulur; ekran kartı perspektifi tek bir $4 \\times 4$ matris çarpımıyla yapar.\n- Panorama fotoğraflar, iki görüntüyü eşleyen projektif dönüşümle (homografi) birleştirilir.\n- Futbol yayınlarında ofsayt çizgisi, sahanın perspektifine bu yolla oturtulur.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [1.6, 0], C: [1.6, 1.6], D: [0, 1.6], P: [2.6, 0], Q: [4.6, 0], R: [4.1, 1], S: [3.1, 1] },
        polys: [{ p: 'ABCD', tone: 'ok' }, { p: 'PQRS', tone: 'acc' }],
        segs: [
          { s: 'AC', tone: 'dim', dash: true },
          { s: 'BD', tone: 'dim', dash: true },
          { s: 'PR', tone: 'dim', dash: true },
          { s: 'QS', tone: 'dim', dash: true },
        ],
        hide: ['A', 'B', 'C', 'D', 'P', 'Q', 'R', 'S'],
        note: 'Karenin merkezi, köşegenlerin kesişimine gider.',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Homojen koordinat $[x : y : z]$; $z \\ne 0$ ise $(x/z, y/z)$.\n- $z = 0$: sonsuzdaki noktalar, yani yönler. Paraleller orada kesişir.\n- Perspektif uzunluğu bozar, çapraz oranı korur.\n\nKarıştırma: sonsuzdaki nokta "çok uzak bir nokta" değil, bir yöndür.',
    },
  ],
  gens: [
    // homogeneous → affine
    (r, lv) => {
      const x = r.int(-6, 6);
      const y = r.int(-6, 6);
      const z = lv === 3 && r.bool(0.4) ? 0 : r.pick([2, 3, -2, 4, 5]);
      const k = lv === 1 ? 1 : 1;
      const [X, Y] = z === 0 ? [x || 1, y || 2] : [x * z * k, y * z * k];
      const right = z === 0 ? `$(${X}, ${Y})$ yönündeki sonsuzdaki nokta` : `$(${x}, ${y})$`;
      const cands = z === 0 ? [`$(${X}, ${Y})$`, `$(${Y}, ${X})$`, '$(0, 0)$', `$(${-Y}, ${X})$ yönündeki sonsuzdaki nokta`, `$(${X}, ${Y}, 0)$ noktası, düzlemde`] : [`$(${X}, ${Y})$`, `$(${y}, ${x})$`, `$(${X * z}, ${Y * z})$`, `$(${-x}, ${-y})$`, `$(${X}, ${y})$`, `$(${x}, ${Y})$`, 'Sonsuzdaki bir nokta'];
      return mcq({
        text: `$[${X} : ${Y} : ${z}]$ homojen noktası hangisidir?`,
        right,
        wrong: four(right, cands),
        sol: z === 0 ? ['Üçüncü koordinat $0$: nokta düzlemde değil.', `$[${X} : ${Y} : 0]$, $(${X}, ${Y})$ yönündeki sonsuzdaki noktadır.`] : [`Üçüncü koordinata böl: $(${X}/${p(z)}, ${Y}/${p(z)})$`, `$= (${x}, ${y})$`],
      });
    },
    // intersection of two lines
    (r, lv) => {
      const a = r.nz(-4, 4);
      const b = r.nz(-4, 4);
      if (lv === 1 || (lv === 3 && r.bool())) {
        const c1 = r.int(-6, 6);
        let c2 = r.int(-6, 6);
        if (c2 === c1) c2 += 3;
        const m = lv === 3 ? r.pick([2, 3, -2]) : 1;
        const right = hom(-b, a, 0);
        return mcq({
          text: `$${lin(a, b)} = ${c1}$ ve $${lin(m * a, m * b)} = ${m * c2}$ doğrularının projektif düzlemdeki kesişim noktası hangisidir?`,
          right,
          wrong: four(right, [hom(a, b, 0), hom(b, a, 0), hom(-b, a, 1), hom(a, -b, 0) === right ? hom(a, b, 1) : hom(a, -b, 0), hom(-b, a, c1 || 1), 'Kesişmezler']),
          sol: ['Doğrular paralel: normal vektörleri orantılı.', `Homojen biçim: $z$ katsayıları farklı, iki denklemden $z = 0$ çıkar.`, `Kalan: $${lin(a, b)} = 0$, çözüm $(x, y) = t(${-b}, ${a})$`, `Kesişim: ${right}`],
        });
      }
      // a non-parallel pair through an integer point
      const x0 = r.int(-4, 4);
      const y0 = r.int(-4, 4);
      let c = r.nz(-4, 4);
      let d = r.nz(-4, 4);
      if (a * d - b * c === 0) d += d > 0 ? 1 : -1;
      if (a * d - b * c === 0) c += 1;
      const e1 = a * x0 + b * y0;
      const e2 = c * x0 + d * y0;
      const right = hom(x0, y0, 1);
      return mcq({
        text: `$${lin(a, b)} = ${e1}$ ve $${lin(c, d)} = ${e2}$ doğrularının kesişimi homojen koordinatlarla hangisidir?`,
        right,
        wrong: four(right, [hom(y0, x0, 1), hom(x0, y0, 0), hom(-x0, -y0, 1), hom(x0 + 1, y0, 1), hom(x0, y0 + 1, 1), hom(x0, -y0, 1)]),
        sol: ['Doğrular paralel değil: kesişim sonlu bir noktadır.', `Denklemleri çöz: $x = ${x0}$, $y = ${y0}$`, `Homojen: ${right} (her $\\lambda$ katı da aynı nokta)`],
      });
    },
    // cross ratio
    (r, lv) => {
      const cr = (a: number, b: number, c: number, d: number): [number, number] => [(c - a) * (d - b), (c - b) * (d - a)];
      if (lv < 3) {
        let pts: number[];
        do {
          const s = r.int(lv === 1 ? 0 : -6, lv === 1 ? 3 : 2);
          pts = [s, s + r.int(1, 3), 0, 0];
          pts[2] = pts[1] + r.int(1, 3);
          pts[3] = pts[2] + r.int(1, 4);
          if (lv === 2) pts = r.shuffle([pts[0], pts[1], pts[2], pts[3]]);
        } while (new Set(pts).size < 4);
        const [A, B, C, D] = pts;
        const [n, m] = cr(A, B, C, D);
        return fracQ({
          text: `Bir doğru üzerinde $A = ${A}$, $B = ${B}$, $C = ${C}$, $D = ${D}$ koordinatlı noktalar var. $(A, B; C, D) = \\frac{(C - A)(D - B)}{(C - B)(D - A)}$ kaçtır?`,
          ans: [n, m],
          wrong: [[m, n], [C - A, D - B], [(C - A) * (C - B), (D - B) * (D - A)], [Math.abs(n), Math.abs(m) + 1]],
          sol: [`$C - A = ${C - A}$, $D - B = ${D - B}$`, `$C - B = ${C - B}$, $D - A = ${D - A}$`, `Oran: $\\frac{${p(C - A)} \\cdot ${p(D - B)}}{${p(C - B)} \\cdot ${p(D - A)}} = ${fr(n, m)}$`],
        });
      }
      // images 0, 1, c' and an unknown fourth point: x = 3c'/(4 - c')
      const [u, v] = r.pick([[3, 1], [5, 2], [7, 2], [11, 4], [13, 4], [9, 4], [7, 3], [10, 3], [8, 3]] as const);
      const s = simp(3 * u, 4 * v - u);
      return fracQ({
        text: `Bir fotoğrafta düz bir yol üzerinde eşit aralıklı dört direğin görüntüleri $0$, $1$, $${fr(u, v)}$ ve $x$ konumunda. Gerçekte direkler $0, 1, 2, 3$ konumunda. Çapraz oran korunduğuna göre $x$ kaçtır?`,
        ans: [s.n, s.d],
        wrong: [[u + v, v], [2 * u - v, v], [u * u, v * v], [4 * u, 3 * v]],
        sol: ['Gerçek çapraz oran: $\\frac{2 \\cdot 2}{1 \\cdot 3} = \\frac{4}{3}$', `Görüntüde: $\\frac{${fr(u, v)}(x - 1)}{(${fr(u, v)} - 1) x} = \\frac{4}{3}$`, `$3 \\cdot ${fr(u, v)}(x - 1) = 4(${fr(u - v, v)})x$`, `$x = \\frac{3 \\cdot ${fr(u, v)}}{4 - ${fr(u, v)}} = ${fr(s.n, s.d)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Hiperbolik düzlem modelleri
const SQ3 = Math.sqrt(3);
type Pt = [number, number];
/** the equilateral triangle of the Poincaré disk with vertices at Euclidean radius r: its picture and one angle (degrees) */
const hypTri = (r: number, names = false): { plot: Plot; angle: number } => {
  const V: Pt[] = [90, 210, 330].map((d) => [r * Math.cos(d * DEG), r * Math.sin(d * DEG)]);
  // the circle through u and v that meets the unit circle at right angles: centre on the bisector, |c|² = 1 + ρ²
  const centre = (u: Pt, v: Pt): Pt => {
    const m = Math.atan2(u[1] + v[1], u[0] + v[0]);
    const D = (r * r + 1) / r;
    return [D * Math.cos(m), D * Math.sin(m)];
  };
  const side = (u: Pt, v: Pt) => {
    const c = centre(u, v);
    const rho = Math.hypot(u[0] - c[0], u[1] - c[1]);
    const a1 = Math.atan2(u[1] - c[1], u[0] - c[0]);
    let d = Math.atan2(v[1] - c[1], v[0] - c[0]) - a1;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    return { p: (t: number): Pt => [c[0] + rho * Math.cos(a1 + d * t), c[1] + rho * Math.sin(a1 + d * t)], t: [0, 1] as Pt, tone: 'acc' as const };
  };
  // the unit tangent at u of the side towards v
  const tangent = (u: Pt, v: Pt): Pt => {
    const c = centre(u, v);
    let t: Pt = [-(u[1] - c[1]), u[0] - c[0]];
    const n = Math.hypot(t[0], t[1]);
    t = [t[0] / n, t[1] / n];
    return t[0] * (v[0] - u[0]) + t[1] * (v[1] - u[1]) < 0 ? [-t[0], -t[1]] : t;
  };
  const t1 = tangent(V[0], V[1]);
  const t2 = tangent(V[0], V[2]);
  const angle = Math.acos(Math.min(1, t1[0] * t2[0] + t1[1] * t2[1])) / DEG;
  const plot: Plot = {
    t: 'plot',
    x: [-1.15, 1.15],
    y: [-1.15, 1.15],
    equal: true,
    tick: 1,
    curves: [{ p: (t) => [Math.cos(t), Math.sin(t)], t: [0, 2 * Math.PI], tone: 'dim' }, side(V[0], V[1]), side(V[1], V[2]), side(V[2], V[0])],
    pts: V.map(([x, y]) => ({ x, y, tone: 'acc' as const })),
    ...(names ? { texts: [{ at: [0, r * 0.62] as Pt, s: 'α', tone: 'warn' as const }, { at: [-r * 0.6, -r * 0.33] as Pt, s: 'β', tone: 'warn' as const }, { at: [r * 0.6, -r * 0.33] as Pt, s: 'γ', tone: 'warn' as const }] } : {}),
  };
  return { plot, angle };
};
const hiperbolik: Lesson = {
  id: 'uni-hiperbolik',
  goal: 'Poincaré disk ve üst yarı düzlem modellerinde doğruları tanıyabilir, uzaklık hesaplayabilir ve hiperbolik üçgenin alanını açılarından bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Lobaçevski ve Bolyai, Öklid\'in paralel aksiyomunu değiştirip yeni bir geometri kurdu. Ama bu geometri çelişkili olabilir miydi?\n\nYanıt bir **model** ile verildi: bildiğimiz Öklid düzleminin içinde, yeni geometrinin bütün aksiyomlarını sağlayan bir dünya.',
    },
    {
      k: 'explain',
      text: '**Poincaré disk modeli**: noktalar birim diskin içidir ($x^2 + y^2 < 1$). Sınır çemberi modele ait değildir; "sonsuzdadır".\n\n"Doğrular": diskin çapları ve sınır çemberini dik kesen çember yayları.',
      rule: 'Poincaré diski: noktalar $|z| < 1$; doğrular çaplar ve sınırı dik kesen çember yaylarıdır.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], C: [2 / SQ3, 0], A: [SQ3 / 2, -0.5], B: [SQ3 / 2, 0.5], P: [Math.SQRT1_2, Math.SQRT1_2], Q: [-Math.SQRT1_2, -Math.SQRT1_2], S: [-Math.SQRT1_2, Math.SQRT1_2], T: [Math.SQRT1_2, -Math.SQRT1_2] },
        circles: [{ c: 'O', r: 1, tone: 'dim' }],
        arcs: [{ c: 'C', from: 'B', to: 'A', tone: 'acc', label: 'l' }],
        segs: [{ s: 'PQ', tone: 'info' }, { s: 'ST', tone: 'info' }],
        hide: ['C', 'A', 'B', 'P', 'Q', 'S', 'T'],
      },
    },
    {
      k: 'explain',
      text: 'Merkezden Öklid uzaklığı $r$ olan noktanın hiperbolik uzaklığı:\n\n$$d = \\ln \\frac{1 + r}{1 - r}$$\n\nSürgüyle $r$\'yi $1$\'e yaklaştır: $d$ sınırsız büyür. Sınır sonsuz uzaktadır.',
      rule: 'Diskte merkezden uzaklık: $d = \\ln \\frac{1 + r}{1 - r}$. $r \\to 1$ iken $d \\to \\infty$.',
      viz: {
        t: 'dyn',
        param: { label: 'r', min: 0.05, max: 0.95, step: 0.1, value: 0.35 },
        play: true,
        view: (rr) => ({ t: 'plot', x: [0, 1], y: [0, 5], fns: [{ f: (x) => Math.log((1 + x) / (1 - x)), to: 0.985, tone: 'acc', label: 'd(r)' }], pts: [{ x: rr, y: Math.log((1 + rr) / (1 - rr)), tone: 'acc' }], xLabel: 'r', yLabel: 'd' }),
        caption: (rr) => `$r = ${tex(rr)}$: $d \\approx ${tex(R2(Math.log((1 + rr) / (1 - rr))))}$`,
      },
    },
    {
      k: 'quiz',
      text: 'Poincaré diskinde merkezden Öklid uzaklığı $\\tfrac{1}{2}$ olan noktanın hiperbolik uzaklığı hangisidir?',
      options: ['$\\tfrac{1}{2}$', '$\\ln 2$', '$1$', '$\\ln 3$', '$\\ln \\tfrac{3}{2}$'],
      answer: 3,
      viz: { t: 'geo', pts: { O: [0, 0], P: [0.5, 0] }, circles: [{ c: 'O', r: 1, tone: 'dim', dash: true }], segs: [{ s: 'OP', label: '1/2' }], ptTone: { P: 'warn' } },
      why: '$\\frac{1 + 1/2}{1 - 1/2} = \\frac{3/2}{1/2} = 3$; $d = \\ln 3 \\approx 1,10$. $\\tfrac{1}{2}$, Öklid uzaklığıdır. $\\ln \\tfrac{3}{2}$ paydayı unutmaktır.',
    },
    {
      k: 'explain',
      text: 'Tahtadaki $l$ yayı bir doğrudur. Merkezden geçen iki çap $l$\'yi kesmez. Aradaki her çap da kesmez.\n\nDemek ki $l$\'nin dışındaki bir noktadan $l$\'ye paralel **sonsuz** doğru geçer. Öklid\'in paralel aksiyomu burada geçersizdir.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], C: [2 / SQ3, 0], A: [SQ3 / 2, -0.5], B: [SQ3 / 2, 0.5], P: [Math.SQRT1_2, Math.SQRT1_2], Q: [-Math.SQRT1_2, -Math.SQRT1_2], S: [-Math.SQRT1_2, Math.SQRT1_2], T: [Math.SQRT1_2, -Math.SQRT1_2], U: [0, 1], V: [0, -1] },
        circles: [{ c: 'O', r: 1, tone: 'dim' }],
        arcs: [{ c: 'C', from: 'B', to: 'A', tone: 'acc', label: 'l' }],
        segs: [{ s: 'PQ', tone: 'info' }, { s: 'ST', tone: 'info' }, { s: 'UV', tone: 'info' }],
        ptTone: { O: 'warn' },
        hide: ['C', 'A', 'B', 'P', 'Q', 'S', 'T', 'U', 'V'],
      },
    },
    {
      k: 'explain',
      text: 'Bu modelde Gauss eğriliği $K = -1$. Bir üçgenin açıları $\\alpha, \\beta, \\gamma$ ise **Gauss–Bonnet** teoremi alanı verir:\n\n$$\\text{Alan} = \\pi - (\\alpha + \\beta + \\gamma)$$\n\nAlan pozitif olduğu için açılar toplamı $\\pi$\'den küçüktür. Sürgüyle köşeleri sınıra götür.',
      rule: 'Hiperbolik üçgen ($K = -1$): alan $= \\pi - (\\alpha + \\beta + \\gamma)$. Açılar toplamı $\\pi$\'den küçüktür.',
      viz: {
        t: 'dyn',
        param: { label: 'Köşelerin uzaklığı $r$', min: 0.1, max: 0.95, step: 0.05, value: 0.3 },
        play: true,
        view: (r) => hypTri(r).plot,
        caption: (r) => {
          const a = hypTri(r).angle;
          return `Açılar toplamı $\\approx ${Math.round(3 * a)}^\\circ$, alan $\\approx ${tex(N2(Math.PI - 3 * a * DEG))}$.`;
        },
      },
    },
    {
      k: 'example',
      text: 'Açıları $\\tfrac{\\pi}{4}$, $\\tfrac{\\pi}{4}$, $\\tfrac{\\pi}{4}$ olan üçgen ile köşeleri sınırda olan üçgeni karşılaştır.',
      lines: [
        'Açılar toplamı: $\\tfrac{3\\pi}{4}$.',
        'Alan: $\\pi - \\tfrac{3\\pi}{4} = \\tfrac{\\pi}{4}$.',
        'Köşeler sınıra (sonsuza) giderse kenarlar orada teğet olur: açılar $0$.',
        'Böyle bir **ideal üçgen**in alanı $\\pi - 0 = \\pi$.',
        'Kenarları sonsuz uzun olduğu hâlde alanı sonludur; hiçbir hiperbolik üçgenin alanı $\\pi$\'yi geçmez.',
      ],
    },
    {
      k: 'input',
      text: 'Açıları $30^\\circ$, $45^\\circ$ ve $60^\\circ$ olan hiperbolik üçgenin ($K = -1$) alanı $k\\pi$ ise $k$ kaçtır?',
      answer: '1/4',
      hints: ['Açıları topla.', '$180^\\circ$ farkını radyana çevir: $180^\\circ = \\pi$.'],
      solution: 'Toplam $135^\\circ$. Eksik $45^\\circ = \\tfrac{\\pi}{4}$. Alan $\\tfrac{\\pi}{4}$, yani $k = \\tfrac{1}{4}$.',
    },
    {
      k: 'explain',
      text: '**Üst yarı düzlem modeli**: noktalar $y > 0$. Doğrular: dikey yarı doğrular ve merkezi $x$ ekseninde olan yarı çemberler. Uzunluk ölçüsü $ds = \\frac{\\sqrt{dx^2 + dy^2}}{y}$: aşağıda adımlar uzar.\n\n$(x, a)$ ile $(x, b)$ arası uzaklık $\\ln(b/a)$.',
      rule: 'Üst yarı düzlem: $ds = |dz|/y$. Dikey uzaklık: $d((x, a), (x, b)) = \\ln(b/a)$, $b > a$.',
      viz: { t: 'plot', x: [-4, 4], y: [0, 4], fns: [...circ(0, 0, 2, 'acc'), ...circ(2, 0, 1, 'acc')].filter((_, i) => i % 2 === 0), segs: [{ a: [-3, 0], b: [-3, 4], tone: 'info' }] },
    },
    {
      k: 'quiz',
      text: 'Üst yarı düzlemde $(3, 2)$ ile $(3, 18)$ arasındaki hiperbolik uzaklık hangisidir?',
      options: ['$16$', '$\\ln 16$', '$\\ln 9$', '$9$', '$\\ln 2$'],
      answer: 2,
      viz: {
        t: 'plot',
        x: [0, 6],
        y: [0, 20],
        segs: [{ a: [3, 2], b: [3, 18], tone: 'warn', label: '?' }],
        pts: [
          { x: 3, y: 2, tone: 'info', label: '(3, 2)' },
          { x: 3, y: 18, tone: 'info', label: '(3, 18)' },
        ],
      },
      why: 'Aynı dikey doğrudalar: $d = \\ln(18/2) = \\ln 9$. $16$ Öklid uzaklığıdır; $\\ln 16$ farkı oranla karıştırır. Uzaklık oranla ölçülür: aşağıya inildikçe aynı Öklid adımı daha uzundur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1829 – 1832',
      who: 'Nikolay Lobaçevski ve János Bolyai',
      viz: hypTri(0.6, true).plot,
      text: 'İki matematikçi birbirinden habersiz, paralel aksiyomu olmayan çelişkisiz bir geometri kurdu. Üçgenin açıları toplamı $180^\\circ$\'den küçüktü (tahtada Poincaré diskinde bir üçgen).\n\nModeller sonra geldi: Beltrami 1868\'de, Poincaré 1880\'lerde bugün adını taşıyan modelleri verdi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Escher\'in "Çember Limiti" gravürleri Poincaré diskinin döşemeleridir: balıklar sınıra yaklaştıkça küçülür ama hiperbolik ölçüde hepsi eşittir.\n- Makine öğrenmesinde ağaç biçimli veriler (sözcük hiyerarşileri, sosyal ağlar) hiperbolik uzaya az bozulmayla gömülür.\n- Özel görelilikte hızların uzayı hiperbolik geometriye uyar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Disk: doğrular çaplar ve sınıra dik yaylar; $d = \\ln\\frac{1 + r}{1 - r}$.\n- Yarı düzlem: dikey doğrular ve yarı çemberler; dikey uzaklık $\\ln(b/a)$.\n- Üçgen alanı $\\pi - (\\alpha + \\beta + \\gamma)$.\n\nKarıştırma: çizimdeki Öklid uzunluğu ile hiperbolik uzunluk. Açılar doğru görünür, uzunluklar görünmez.',
    },
  ],
  gens: [
    // vertical distance in the half plane
    (r, lv) => {
      const x = r.int(-5, 5);
      let a: number;
      let b: number;
      if (lv === 1) {
        a = r.int(1, 4);
        b = a * r.int(2, 9);
      } else if (lv === 2) {
        const [m, n] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 7], [5, 8]] as const);
        const s = r.int(1, 3);
        [a, b] = [m * s, n * s];
      } else {
        const k = r.int(2, 4);
        a = r.int(1, 3);
        b = a * k * k;
      }
      const f = simp(b, a);
      const L = (n: number, d: number) => {
        const s = simp(n, d);
        return `$\\ln ${s.d === 1 ? s.n : `\\frac{${s.n}}{${s.d}}`}$`;
      };
      const right = lv === 3 ? `$2\\ln ${Math.round(Math.sqrt(b / a))}$` : L(b, a);
      const cands = [L(b - a, 1), `$${b - a}$`, L(b + a, 1), `$${fr(b, a)}$`, L(b * b, a * a), `$\\ln ${b - a}$`, L(b, 1)];
      return mcq({
        text: `Üst yarı düzlemde $(${x}, ${a})$ ile $(${x}, ${b})$ noktaları arasındaki hiperbolik uzaklık hangisidir?`,
        right,
        wrong: four(right, lv === 3 ? [L(b, a), ...cands].filter((c) => c !== L(b, a)) : cands),
        sol: ['İki nokta aynı dikey doğru üzerinde.', `$d = \\ln\\frac{${b}}{${a}} = \\ln ${f.d === 1 ? f.n : fr(f.n, f.d)}$`, ...(lv === 3 ? [`$\\ln ${f.n} = 2\\ln ${Math.round(Math.sqrt(b / a))}$`] : [])],
      });
    },
    // area of a triangle or polygon
    (r, lv) => {
      const ANG = [15, 20, 30, 36, 45, 60];
      let angs: number[];
      let n = 3;
      if (lv === 1) angs = [r.pick(ANG), r.pick(ANG), r.pick(ANG)];
      else if (lv === 2) angs = [0, r.pick(ANG), r.pick(ANG)];
      else {
        n = r.int(4, 6);
        const t = r.pick([30, 45, 60, 72].filter((x) => x * n < (n - 2) * 180));
        angs = Array(n).fill(t);
      }
      const sum = angs.reduce((s, x) => s + x, 0);
      const def = (n - 2) * 180 - sum;
      const desc = lv === 3 ? `Her açısı $${angs[0]}^\\circ$ olan düzgün hiperbolik ${n}-genin` : `Açıları ${angs.map((x) => `$${x}^\\circ$`).join(', ')} olan hiperbolik üçgenin`;
      return fracQ({
        text: `${desc} ($K = -1$) alanı $k\\pi$ ise $k$ kaçtır?${lv === 2 ? ' (Açısı $0^\\circ$ olan köşe sınırdadır.)' : ''}`,
        ans: [def, 180],
        wrong: [[sum, 180], [180 - sum, 180], [def, 90], [(n - 2) * 180, 180 + def]],
        sol: [lv === 3 ? `Çokgeni $${n - 2}$ üçgene böl: alan $= (${n} - 2)\\pi - \\text{açılar}$` : 'Alan $= \\pi - (\\alpha + \\beta + \\gamma)$', `Açılar toplamı: $${sum}^\\circ$`, `Eksik: $${(n - 2) * 180}^\\circ - ${sum}^\\circ = ${def}^\\circ = ${fr(def, 180)}\\pi$`, `$k = ${fr(def, 180)}$`],
      });
    },
    // disk distances
    (r, lv) => {
      const R: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 5], [1, 5], [2, 5], [3, 4]];
      const [pn, pd] = r.pick(R);
      const kk: [number, number] = [pd + pn, pd - pn];
      if (lv === 1)
        return fracQ({
          text: `Poincaré diskinde merkezden Öklid uzaklığı $${fr(pn, pd)}$ olan noktanın hiperbolik uzaklığı $\\ln k$ ise $k$ kaçtır?`,
          ans: kk,
          wrong: [[pd - pn, pd + pn], [pd + pn, pd], [pn, pd], [2 * pn, pd]],
          sol: [`$\\frac{1 + r}{1 - r} = \\frac{${fr(pd + pn, pd)}}{${fr(pd - pn, pd)}}$`, `$= ${fr(kk[0], kk[1])}$`],
        });
      if (lv === 2) {
        const s = simp(kk[0], kk[1]);
        return fracQ({
          text: `Poincaré diskinde merkezden hiperbolik uzaklığı $\\ln ${s.d === 1 ? s.n : `\\frac{${s.n}}{${s.d}}`}$ olan noktanın merkeze Öklid uzaklığı kaçtır?`,
          ans: [pn, pd],
          wrong: [[s.n - s.d, s.n], [s.d, s.n], [s.n - s.d, 2 * s.d], [pd - pn, pd]],
          sol: ['$\\frac{1 + r}{1 - r} = k$ ise $r = \\frac{k - 1}{k + 1}$', `$k = ${fr(s.n, s.d)}$: $r = \\frac{${s.n} - ${s.d}}{${s.n} + ${s.d}} = ${fr(pn, pd)}$`],
        });
      }
      const [qn, qd] = r.pick(R.filter(([a, b]) => a * pd !== b * pn));
      const k2: [number, number] = [qd + qn, qd - qn];
      const opp = r.bool();
      const ans: [number, number] = opp ? [kk[0] * k2[0], kk[1] * k2[1]] : [kk[0] * k2[1], kk[1] * k2[0]];
      const big = ans[0] >= ans[1];
      return fracQ({
        text: `Poincaré diskinde aynı çap üzerinde, merkezden Öklid uzaklıkları $${fr(pn, pd)}$ ve $${fr(qn, qd)}$ olan iki nokta merkezin ${opp ? 'zıt yanlarında' : 'aynı yanında'}. Aralarındaki hiperbolik uzaklık $\\ln k$ ($k \\ge 1$) ise $k$ kaçtır?`,
        ans: big ? ans : [ans[1], ans[0]],
        wrong: [opp ? [kk[0] * k2[1], kk[1] * k2[0]] : [kk[0] * k2[0], kk[1] * k2[1]], [kk[0] + k2[0], kk[1] + k2[1]], [pn * qd + qn * pd, pd * qd], [kk[0], kk[1]]],
        sol: [`Merkezden uzaklıklar: $\\ln ${fr(kk[0], kk[1])}$ ve $\\ln ${fr(k2[0], k2[1])}$`, opp ? 'Zıt yanlarda: uzaklıklar toplanır, logaritmanın içleri çarpılır.' : 'Aynı yanda: uzaklıklar çıkarılır, logaritmanın içleri bölünür.', `$k = ${fr(big ? ans[0] : ans[1], big ? ans[1] : ans[0])}$`],
      });
    },
  ],
};

export default [egrilik, gaussEgriligi, jeodezik, projektif, hiperbolik] satisfies Lesson[];
