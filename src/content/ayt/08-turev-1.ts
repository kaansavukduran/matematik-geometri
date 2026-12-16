// AYT · Türev: tanım ve kurallar
import type { Lesson, Plot, Rng } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, poly, sgn, tex, tr } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** a negative number in brackets for a product: par(-3) = '(-3)' */
const par = (x: number): string => (x < 0 ? `(${tex(x)})` : tex(x));
/** wrong options: different from the right one and from each other */
const others = (right: string, cands: string[], n = 4): string[] => {
  const out: string[] = [];
  for (const c of cands) if (c !== right && !out.includes(c)) out.push(c);
  return out.slice(0, n);
};
/** a coefficient in front of a letter: 1 → '', -1 → '-', 3 → '3' */
const co = (k: number): string => (k === 1 ? '' : k === -1 ? '-' : tex(k));
/** keep only whole numbers */
const ints = (xs: number[]): number[] => xs.filter((x) => Number.isInteger(x));
/** the value of a polynomial (coefficients from the highest power) */
const ev = (c: number[], x: number): number => c.reduce((s, k) => s * x + k, 0);
/** the derivative of a polynomial */
const der = (c: number[]): number[] => c.slice(0, -1).map((k, i) => k * (c.length - 1 - i));
/** two different whole numbers from [lo, hi] */
function two(r: Rng, lo: number, hi: number, avoid: number[] = []): [number, number] {
  for (;;) {
    const a = r.int(lo, hi);
    const b = r.int(lo, hi);
    if (a !== b && !avoid.includes(a) && !avoid.includes(b)) return [a, b];
  }
}
/** a curve with its tangent line at x = a */
function tanPlot(f: (x: number) => number, a: number, m: number, x: [number, number], y: [number, number], label?: string): Plot {
  return {
    t: 'plot',
    x,
    y,
    fns: [
      { f, tone: 'acc', label },
      { f: (t) => f(a) + m * (t - a), tone: 'warn', dash: true, label: 'teğet' },
    ],
    pts: [{ x: a, y: f(a), tone: 'info', label: `(${tr(a)}, ${tr(f(a))})` }],
  };
}

// ---------------------------------------------------------------- Anlık değişim oranı
const degisimOrani: Lesson = {
  id: 'ayt-degisim-orani',
  goal: 'Ortalama değişim oranından anlık değişim oranına geçebilir, kesen doğrunun eğiminin teğetin eğimine yaklaştığını görebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir top bırakılıyor. $t$ saniyede düştüğü yol $s(t) = 5t^2$ metre. İlk 2 saniyede $20$ m düştü: ortalama hızı $10$ m/sn.\n\nAma top hızlanıyor. Tam 2. saniyedeki hızı nedir? Tek bir anda alınan yol da süre de $0$\'dır: $\\frac{0}{0}$.',
    },
    {
      k: 'explain',
      text: '$[a, b]$ aralığındaki **ortalama değişim oranı** $\\frac{f(b) - f(a)}{b - a}$ idi: iki noktadan geçen kesenin eğimi.\n\nTopa uygula: $[2, 3]$ aralığında $\\frac{45 - 20}{3 - 2} = 25$ m/sn. Bu, 2. saniyedeki hızdan büyüktür; çünkü top 3. saniyeye kadar hızlanmaya devam eder.',
      viz: {
        t: 'plot',
        x: [0, 3.5],
        y: [0, 60],
        xLabel: 't',
        yLabel: 's',
        fns: [{ f: (t) => 5 * t * t, tone: 'acc', label: 's = 5t²' }],
        segs: [{ a: [2, 20], b: [3, 45], tone: 'info', label: 'kesen' }],
        pts: [
          { x: 2, y: 20, tone: 'info', label: '(2, 20)' },
          { x: 3, y: 45, tone: 'info', label: '(3, 45)' },
        ],
      },
      rule: '$[a, b]$ aralığında ortalama değişim oranı $\\frac{f(b) - f(a)}{b - a}$, yani kesenin eğimidir.',
    },
    {
      k: 'explain',
      text: 'Aralığı küçült: $[2, 2 + h]$. Ortalama hız $\\frac{s(2 + h) - s(2)}{h}$ olur.\n\n$h$ küçüldükçe ortalama hız $20$\'ye yaklaşıyor. Topun tam 2. saniyedeki hızı $20$ m/sn.',
      viz: {
        t: 'table',
        head: ['$h$', 'Ortalama hız'],
        rows: [
          ['$1$', '$25$'],
          ['$0{,}1$', '$20{,}5$'],
          ['$0{,}01$', '$20{,}05$'],
          ['$0{,}001$', '$20{,}005$'],
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Aynı top için $[1, 1 + h]$ aralığındaki ortalama hız $10 + 5h$ m/sn çıkıyor. Topun tam 1. saniyedeki hızı kaç m/sn\'dir?',
      options: ['$5$', '$10$', '$15$', '$0$', '$10 + 5h$'],
      answer: 1,
      why: '$h \\to 0$ iken $10 + 5h \\to 10$. $15$, $h = 1$ alınarak bulunan ortalama hızdır, anlık hız değil. $10 + 5h$ ise henüz limit alınmamış ifadedir.',
    },
    {
      k: 'explain',
      text: '$h$ küçüldükçe ortalama oranların yaklaştığı sayıya **anlık değişim oranı** denir:\n\n$$\\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h}$$\n\nBu bir $\\frac{0}{0}$ limitidir. Geçen ünitedeki gibi önce sadeleştirilir, sonra $h = 0$ yazılır.',
      rule: '$x = a$ noktasındaki anlık değişim oranı: $\\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h}$',
    },
    {
      k: 'explain',
      text: '$f(x) = x^2$ için $(1, 1)$ ve $(1 + h, (1 + h)^2)$ noktalarından geçen kesenin eğimi $2 + h$. $h$ küçülünce ikinci nokta birinciye kayar.\n\nKesen, eğriye $(1, 1)$ noktasında değen **teğet** doğrusuna yaklaşır. Teğetin eğimi $2$. Sürgüyle $h$\'yi küçült.',
      viz: {
        t: 'dyn',
        param: { label: 'h', min: 0.1, max: 2, step: 0.1, value: 1.5 },
        view: (v) => {
          const h = Math.round(v * 10) / 10;
          return {
            t: 'plot',
            x: [-1, 3.5],
            y: [-1, 9],
            fns: [
              { f: (x) => x * x, tone: 'acc', label: 'y = x²' },
              { f: (x) => 1 + (2 + h) * (x - 1), tone: 'info', label: 'kesen' },
              { f: (x) => 1 + 2 * (x - 1), tone: 'warn', dash: true, label: 'teğet' },
            ],
            pts: [
              { x: 1, y: 1, tone: 'info' },
              { x: 1 + h, y: (1 + h) ** 2, tone: 'info' },
            ],
          };
        },
        caption: (v) => `$h = ${tex(Math.round(v * 10) / 10)}$: kesenin eğimi $${tex(Math.round((2 + v) * 10) / 10)}$. $h \\to 0$ iken eğim $2$\'ye, kesen teğete yaklaşır.`,
      },
      rule: 'Kesenin eğiminin $h \\to 0$ iken limiti, o noktadaki teğetin eğimidir: anlık değişim oranı.',
    },
    {
      k: 'example',
      text: '$f(x) = x^2 - 3x$ fonksiyonunun $x = 2$ noktasındaki anlık değişim oranını bul.',
      lines: [
        '$f(2 + h) = (2 + h)^2 - 3(2 + h) = h^2 + h - 2$',
        '$f(2) = 4 - 6 = -2$',
        'Fark: $f(2 + h) - f(2) = h^2 + h$',
        '$h$\'ye böl ($h \\ne 0$): $\\frac{h^2 + h}{h} = h + 1$',
        '$h \\to 0$: anlık değişim oranı $1$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Ortalama oran bir **aralığa** aittir, anlık oran bir **noktaya**. $[2, 3]$ aralığında ortalama hız $25$, ama 2. saniyedeki hız $20$.\n\n$\\frac{f(a + h) - f(a)}{h}$ ifadesinde hemen $h = 0$ yazamazsın: $\\frac{0}{0}$ çıkar. Önce sadeleştir.',
    },
    {
      k: 'quiz',
      text: 'Bir aracın $t$ saatte aldığı yol $s(t) = 60t + 5t^2$ km. Aracın $[0, 2]$ zaman aralığındaki ortalama hızı kaç km/sa\'tir?',
      options: ['$70$', '$80$', '$60$', '$140$', '$65$'],
      answer: 0,
      why: '$\\frac{s(2) - s(0)}{2 - 0} = \\frac{140 - 0}{2} = 70$. $140$ diyen süreye bölmeyi unutmuştur. $80$ ise $t = 2$ anındaki anlık hızdır; aralığın ortalaması değil.',
    },
    {
      k: 'input',
      text: '$f(x) = 2x^2 + 1$ fonksiyonunun $x = 3$ noktasındaki anlık değişim oranı kaçtır?',
      answer: 12,
      hints: ['$f(3 + h) = 2(3 + h)^2 + 1$ ifadesini aç.', '$f(3 + h) - f(3) = 12h + 2h^2$'],
      solution: '$f(3 + h) = 19 + 12h + 2h^2$, $f(3) = 19$. Fark $12h + 2h^2$; $h$\'ye bölünce $12 + 2h$. $h \\to 0$: $12$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1665 – 1666',
      who: 'Isaac Newton',
      text: 'Veba yüzünden Cambridge kapandı. Newton Woolsthorpe\'taki köyüne döndü ve iki yılda hareketin matematiğini kurdu: bir büyüklüğün **o andaki** değişim hızı.\n\nBugün buna türev deriz. Newton bu çalışmayı yıllarca yayımlamadı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Arabanın hız göstergesi, konumun anlık değişim oranını gösterir; yol bilgisayarındaki "ortalama hız" ise ortalama oranı.\n\nBir salgında "günlük vaka artışı" ya da bir bataryada "şarj olma hızı" da değişim oranlarıdır: hangi anda ne kadar hızlı değiştiğini söyler.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Ortalama değişim oranı $\\frac{f(b) - f(a)}{b - a}$: kesenin eğimi.\n- Anlık değişim oranı $\\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h}$: teğetin eğimi.\n- Önce sadeleştir, sonra $h \\to 0$.\n\nKarıştırma: aralıktaki ortalama hız ile bir andaki hız.',
    },
  ],
  gens: [
    // average rate of change
    (r, lv) => {
      if (lv === 3) {
        const [p, q] = two(r, -3, 5);
        const [lo, hi] = [Math.min(p, q), Math.max(p, q)];
        const m = r.nz(-6, 6);
        const R = lo + hi + m;
        return numQ({
          text: `$f(x) = x^2 + mx$ fonksiyonunun $[${lo}, ${hi}]$ aralığındaki ortalama değişim oranı $${tex(R)}$ olduğuna göre $m$ kaçtır?`,
          ans: m,
          positive: false,
          wrong: [R - hi, R + lo + hi, R * (hi - lo) - lo - hi, -m, R - (hi - lo)],
          sol: [`$f(${hi}) - f(${lo}) = (${hi * hi} - ${par(lo * lo)}) + m(${hi} - ${par(lo)}) = ${hi * hi - lo * lo} + ${co(hi - lo)}m$`, `$${hi - lo}$ ile böl: $${tex(lo + hi)} + m = ${tex(R)}$`, `$m = ${tex(m)}$`],
        });
      }
      const c = lv === 1 ? [r.nz(-3, 3), r.int(-5, 5), r.int(-6, 6)] : [r.nz(-2, 2), r.int(-3, 3), r.int(-5, 5), r.int(-5, 5)];
      const [a, b] = two(r, -3, 4);
      const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
      const fl = ev(c, lo);
      const fh = ev(c, hi);
      const d = hi - lo;
      const ans = (fh - fl) / d;
      return numQ({
        text: `$f(x) = ${poly(c)}$ fonksiyonunun $[${lo}, ${hi}]$ aralığındaki ortalama değişim oranı kaçtır?`,
        ans,
        positive: false,
        wrong: ints([fh - fl, (fh + fl) / d, -ans, fh / hi, ans + c[c.length - 1]]),
        sol: [`$f(${hi}) = ${tex(fh)}$, $f(${lo}) = ${tex(fl)}$`, `$\\frac{f(${hi}) - f(${lo})}{${hi} - ${par(lo)}} = \\frac{${tex(fh - fl)}}{${d}} = ${tex(ans)}$`],
      });
    },
    // instantaneous rate of change from the definition
    (r, lv) => {
      const x0 = r.int(-3, 4);
      if (lv === 3) {
        const a = r.nz(-4, 4);
        const x1 = x0 === 0 ? 2 : x0;
        const b = r.int(-6, 6);
        const R = 2 * a * x1 + b;
        return numQ({
          text: `$f(x) = ax^2 ${sgn(b, 'x')}$ fonksiyonunun $x = ${x1}$ noktasındaki anlık değişim oranı $${tex(R)}$ olduğuna göre $a$ kaçtır?`,
          ans: a,
          positive: false,
          wrong: ints([(R - b) / x1, (R - b) / (x1 * x1), -a, R - b, (R + b) / (2 * x1)]),
          sol: [`$f(${tex(x1)} + h) - f(${tex(x1)}) = a(${tex(2 * x1)}h + h^2) ${sgn(b, 'h')}$`, `$h$\'ye böl: $${co(2 * x1)}a + ah ${sgn(b)}$. $h \\to 0$: $${co(2 * x1)}a ${sgn(b)}$`, `$${co(2 * x1)}a ${sgn(b)} = ${tex(R)}$, öyleyse $a = ${tex(a)}$`],
        });
      }
      const a = lv === 1 ? 1 : r.nz(-3, 3);
      const b = r.int(-5, 5);
      const c = r.int(-5, 5);
      const ans = 2 * a * x0 + b;
      return numQ({
        text: `$f(x) = ${poly([a, b, c])}$ fonksiyonunun $x = ${x0}$ noktasındaki anlık değişim oranı kaçtır?`,
        ans,
        positive: false,
        wrong: [a * x0 * x0 + b * x0 + c, a * x0 + b, 2 * a * x0, ans + c, a * (2 * x0 + 1) + b],
        sol: [`$f(${tex(x0)} + h) - f(${tex(x0)}) = ${co(a)}(${tex(2 * x0)}h + h^2) ${sgn(b, 'h')}$`.replace('(0h + h^2)', 'h^2'), `$h$\'ye böl: $${poly([a, 2 * a * x0 + b], 'h')}$`, `$h \\to 0$: $${tex(ans)}$`],
      });
    },
    // simplify the difference quotient
    (r, lv) => {
      const x0 = r.int(-3, 3);
      if (lv === 3) {
        const b = r.int(-5, 5);
        const k = 3 * x0 * x0 + b;
        const right = `$${poly([1, 3 * x0, k], 'h')}$`;
        const cands = [`$${poly([1, 3 * x0, 3 * x0 * x0], 'h')}$`, `$${poly([1, x0, x0 * x0 + b], 'h')}$`, `$${poly([3 * x0, k], 'h')}$`, `$${poly([1, 3 * x0, k, 0], 'h')}$`, `$${tex(k)}$`, `$${poly([3, 3 * x0, k], 'h')}$`];
        return mcq({
          text: `$f(x) = ${poly([1, 0, b, 0])}$ için $h \\ne 0$ iken $\\frac{f(${tex(x0)} + h) - f(${tex(x0)})}{h}$ ifadesi hangisine eşittir?`,
          right,
          wrong: others(right, cands),
          sol: [`$(${tex(x0)} + h)^3 = ${poly([1, 3 * x0, 3 * x0 * x0, x0 ** 3], 'h')}$`, `Fark: $${poly([1, 3 * x0, k, 0], 'h')}$`, `$h$\'ye böl: $${poly([1, 3 * x0, k], 'h')}$`],
        });
      }
      const a = lv === 1 ? 1 : r.pick([2, 3, -1, -2]);
      const b = r.int(-5, 5);
      const k = 2 * a * x0 + b;
      const right = `$${poly([a, k], 'h')}$`;
      const cands = [`$${poly([a, a * x0 + b], 'h')}$`, `$${poly([a, k, 0], 'h')}$`, `$${poly([2 * a, k], 'h')}$`, `$${tex(k)}$`, `$${poly([a, 2 * a * x0], 'h')}$`, `$${poly([a, k + 1], 'h')}$`];
      return mcq({
        text: `$f(x) = ${poly([a, b, 0])}$ için $h \\ne 0$ iken $\\frac{f(${tex(x0)} + h) - f(${tex(x0)})}{h}$ ifadesi hangisine eşittir?`,
        right,
        wrong: others(right, cands),
        sol: [`$f(${tex(x0)} + h) - f(${tex(x0)}) = ${poly([a, k, 0], 'h')}$`, `$h$\'ye böl: $${poly([a, k], 'h')}$`, `Bu ifade $h \\to 0$ iken $${tex(k)}$ olur; ama soru limiti değil, ifadeyi soruyor.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Türevin tanımı
/** a piecewise function as a centred formula */
const cases = (rows: [string, string][], name = 'f(x)'): string => `$$${name} = \\begin{cases} ${rows.map(([e, c]) => `${e} & ${c}`).join(' \\\\ ')} \\end{cases}$$`;

const turevTanim: Lesson = {
  id: 'ayt-turev-tanim',
  goal: 'Türevi limitle tanımlayıp hesaplayabilir, türevi teğetin eğimi olarak yorumlayabilir, sağdan ve soldan türevle köşe noktasında türevin olmadığını gösterebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Önceki derste anlık değişim oranını hesapladın. Bu sayı o kadar sık kullanılır ki kendine ait bir adı ve yazımı vardır.\n\nBir soru da açıkta: her fonksiyonun her noktada anlık değişim oranı var mı? Grafiği sivri bir köşe yapan $|x|$ için ne olur?',
    },
    {
      k: 'explain',
      text: '$f$ fonksiyonunun $x = a$ noktasındaki **türevi**:\n\n$$f\'(a) = \\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h}$$\n\n$f\'(a)$, "$f$ türev $a$" diye okunur. Bu limit bir gerçek sayıysa $f$, $a$ noktasında **türevlenebilir** denir.',
      rule: '$f\'(a) = \\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h}$. Limit varsa $f$, $a$ noktasında türevlenebilirdir.',
    },
    {
      k: 'explain',
      text: '$f\'(a)$, grafiğin $(a, f(a))$ noktasındaki teğetinin eğimidir. Eğim pozitifse grafik orada yükselir, negatifse alçalır, $0$ ise teğet yataydır.\n\n$f(x) = x^2 - 1$ için tanımdan $f\'(a) = 2a$ çıkar. Sürgüyle $a$\'yı değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'a', min: -2, max: 2, step: 0.5, value: 1 },
        view: (a) => tanPlot((x) => x * x - 1, a, 2 * a, [-3, 3], [-2, 8], 'y = x² − 1'),
        caption: (a) => `$a = ${tex(a)}$: $f'(a) = ${tex(2 * a)}$. ${a > 0 ? 'Teğet yükseliyor.' : a < 0 ? 'Teğet alçalıyor.' : 'Teğet yatay.'}`,
      },
      rule: '$f\'(a)$, $y = f(x)$ grafiğinin $(a, f(a))$ noktasındaki teğetinin eğimidir.',
    },
    {
      k: 'quiz',
      text: '$f(x) = x^2 - 1$ için $f\'(a) = 2a$. Grafiğin hangi noktasında teğet yataydır?',
      options: ['$(1, 0)$', '$(0, -1)$', '$(-1, 0)$', '$(0, 0)$', '$(2, 3)$'],
      answer: 1,
      why: 'Yatay teğetin eğimi $0$: $2a = 0$, $a = 0$. Nokta $(0, f(0)) = (0, -1)$. $(1, 0)$ ve $(-1, 0)$ grafiğin $x$ eksenini kestiği yerlerdir; orada eğim $\\pm 2$.',
    },
    {
      k: 'example',
      text: '$f(x) = x^2 + 3x$ için $f\'(1)$ değerini tanımla bul.',
      viz: tanPlot((x) => x * x + 3 * x, 1, 5, [-4, 2.5], [-3, 11], 'y = x² + 3x'),
      lines: [
        '$f(1 + h) = (1 + h)^2 + 3(1 + h) = h^2 + 5h + 4$',
        '$f(1) = 1 + 3 = 4$',
        'Fark: $h^2 + 5h$',
        '$h$\'ye böl: $h + 5$',
        '$h \\to 0$: $f\'(1) = 5$. Teğetin eğimi $5$.',
      ],
    },
    {
      k: 'quiz',
      text: '$h$ yerine $x - a$ yazınca tanım $f\'(a) = \\lim_{x \\to a} \\frac{f(x) - f(a)}{x - a}$ biçimini alır. $f(x) = x^3$ için $\\lim_{x \\to 2} \\frac{f(x) - 8}{x - 2}$ kaçtır?',
      options: ['$8$', '$4$', '$12$', '$6$', '$0$'],
      answer: 2,
      why: '$\\frac{x^3 - 8}{x - 2} = x^2 + 2x + 4$; $x = 2$: $4 + 4 + 4 = 12$. Bu sayı $f\'(2)$\'dir. $8$, $f(2)$ değeridir; türev değil.',
    },
    {
      k: 'explain',
      text: '$h \\to 0^-$ ile **soldan türev**, $h \\to 0^+$ ile **sağdan türev** bulunur. Türev, ancak ikisi eşitse vardır.\n\n$f(x) = |x|$, $x = 0$: kesir $\\frac{|h|}{h}$. Sağdan $1$, soldan $-1$. Eşit değil: $f\'(0)$ yoktur. Grafikte bu sivri bir **köşe**dir.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-1, 3],
        fns: [{ f: (x) => Math.abs(x), tone: 'acc', label: 'y = |x|' }],
        segs: [
          { a: [-2.5, 2.5], b: [0, 0], tone: 'info', dash: true, label: 'eğim −1' },
          { a: [0, 0], b: [2.5, 2.5], tone: 'warn', dash: true, label: 'eğim 1' },
        ],
        pts: [{ x: 0, y: 0, tone: 'info', label: 'köşe' }],
      },
      rule: 'Türev ancak soldan ve sağdan türev eşitse vardır. Köşe noktasında bu iki sayı farklıdır; türev yoktur.',
    },
    {
      k: 'explain',
      text: 'Türevlenebilen fonksiyon o noktada süreklidir. Neden? $f(a + h) - f(a) = h \\cdot \\frac{f(a + h) - f(a)}{h}$ ve $h \\to 0$ iken bu çarpım $0 \\cdot f\'(a) = 0$ olur.\n\nTersi doğru değildir: $|x|$, $x = 0$ noktasında süreklidir ama türevlenemez.',
      rule: 'Türevlenebilen fonksiyon süreklidir. Sürekli bir fonksiyon türevlenemeyebilir (köşe).',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$f\'(a)$ ile $f(a)$\'yı karıştırma: biri teğetin eğimi, öbürü noktanın yüksekliği.\n\nKöşe noktasında "türev $0$" deme; türev yoktur. Süreksiz bir noktada da türev aramaya gerek yoktur: süreksizse türevlenemez.',
    },
    {
      k: 'input',
      text: cases([['x^2', 'x < 1'], ['2x - 1', 'x \\ge 1']]) + '\n\nolduğuna göre $f\'(1)$ kaçtır?',
      answer: 2,
      hints: ['Önce sürekliliğe bak: $1^2 = 2 \\cdot 1 - 1$, sürekli.', 'Soldan: $\\frac{(1 + h)^2 - 1}{h} = 2 + h$. Sağdan: $\\frac{2(1 + h) - 1 - 1}{h}$'],
      solution: 'Sürekli: iki parça da $x = 1$\'de $1$ verir. Soldan türev $2 + h \\to 2$. Sağdan türev $\\frac{2h}{h} = 2$. Eşit: $f\'(1) = 2$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1797',
      who: 'Joseph-Louis Lagrange',
      text: 'Lagrange, bir fonksiyondan **türetilen** yeni fonksiyona "türev" dedi ve onu bir kesme işaretiyle gösterdi: $f\'(x)$.\n\nBugün bu yazım, Leibniz\'in $\\frac{dy}{dx}$ yazımıyla birlikte kullanılır. İkisi aynı şeyi söyler.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Engelli rampasının eğimi yönetmelikle sınırlıdır; tasarımcı her noktadaki eğime, yani türeve bakar.\n\nLunapark rayları ve tren yolları köşesiz tasarlanır. Türevin olmadığı sivri bir köşede yön bir anda değişir ve vagon sarsılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $f\'(a) = \\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h}$: teğetin eğimi.\n- Türev için soldan ve sağdan türev eşit olmalı; köşede türev yoktur.\n- Türevlenebilen fonksiyon süreklidir; tersi her zaman doğru değildir.\n\nKarıştırma: $f\'(a)$ (eğim) ile $f(a)$ (değer).',
    },
  ],
  gens: [
    // the derivative from the definition
    (r, lv) => {
      const a = r.int(-3, 3);
      if (lv === 2) {
        const q = r.int(-6, 6);
        const ans = 3 * a * a + q;
        return numQ({
          text: `$f(x) = ${poly([1, 0, q, 0])}$ olduğuna göre türevin tanımını kullanarak $f'(${tex(a)})$ değerini bul.`,
          ans,
          positive: false,
          wrong: [a ** 3 + q * a, 3 * a * a, a * a + q, 3 * a + q, 2 * a * a + q],
          sol: [`$(${tex(a)} + h)^3 = ${poly([1, 3 * a, 3 * a * a, a ** 3], 'h')}$`, `$f(${tex(a)} + h) - f(${tex(a)}) = ${poly([1, 3 * a, 3 * a * a + q, 0], 'h')}$`, `$h$\'ye böl: $${poly([1, 3 * a, 3 * a * a + q], 'h')}$`, `$h \\to 0$: $f'(${tex(a)}) = ${tex(ans)}$`],
        });
      }
      const p = r.nz(-3, 3);
      const q = r.int(-5, 5);
      const c = r.int(-5, 5);
      const d = 2 * p * a + q;
      if (lv === 1) {
        const b = a === 0 ? 1 : a;
        const d1 = 2 * p * b + q;
        const fa = ev([p, q, c], b);
        return numQ({
          text: `$f(x) = ${poly([p, q, c])}$ olduğuna göre $\\lim_{x \\to ${tex(b)}} \\frac{f(x) - f(${tex(b)})}{${poly([1, -b])}}$ kaçtır?`,
          ans: d1,
          positive: false,
          wrong: [fa, p * b + q, 2 * p * b, d1 + c, -d1],
          sol: [`Bu limit $f'(${tex(b)})$ değeridir.`, `$f(x) - f(${tex(b)}) = ${co(p)}(x^2 - ${tex(b * b)})${q ? ` ${sgn(q)}(${poly([1, -b])})` : ''}$`, `$${poly([1, -b])}$ sadeleşir: $${co(p)}(${poly([1, b])})${q ? ` ${sgn(q)}` : ''}$`, `$x = ${tex(b)}$: $${tex(p)} \\cdot ${par(2 * b)} ${sgn(q)} = ${tex(d1)}$`],
        });
      }
      const k = r.pick([2, 3, 4]);
      const j = r.pick([1, 2, 3]);
      const ans = (k + j) * d;
      return numQ({
        text: `$f(x) = ${poly([p, q, c])}$ olduğuna göre $\\lim_{h \\to 0} \\frac{f(${tex(a)} + ${k}h) - f(${tex(a)} - ${co(j)}h)}{h}$ kaçtır?`,
        ans,
        positive: false,
        wrong: [(k - j) * d, k * d, d, k * j * d, (k + j) * (p * a + q)],
        sol: [`$f'(${tex(a)}) = ${tex(p)} \\cdot ${par(2 * a)} ${sgn(q)} = ${tex(d)}$`, `Payı böl: $[f(${tex(a)} + ${k}h) - f(${tex(a)})] + [f(${tex(a)}) - f(${tex(a)} - ${co(j)}h)]$`, `Birinci parça $h$\'ye bölünce $${k} \\cdot f'(${tex(a)})$\'ya, ikincisi $${j} \\cdot f'(${tex(a)})$\'ya gider.`, `Toplam: $${k + j} \\cdot ${par(d)} = ${tex(ans)}$`],
        hint: '$\\frac{f(a + kh) - f(a)}{h} = k \\cdot \\frac{f(a + kh) - f(a)}{kh}$',
      });
    },
    // read the derivative from the tangent line in a graph
    (r, lv) => {
      const a = r.int(-1, 3);
      const m = r.nz(-3, 3);
      const u = r.pick([1, -1, 0.5, -0.5]);
      if (lv === 3) {
        const k = r.pick([1, 2, 3, -1, -2]);
        const p = a - k;
        const F = m * k;
        const f = (x: number) => u * (x - a) ** 2 + m * (x - a) + F;
        const lo = Math.min(a, p) - 2;
        const hi = Math.max(a, p) + 2;
        const ys = [f(lo), f(hi), F, 0, F + m * (hi - a), F + m * (lo - a)];
        return numQ({
          text: `Grafikte $f$ fonksiyonu ve $x = ${tex(a)}$ noktasındaki teğeti verilmiştir. Teğet $x$ eksenini $(${tex(p)}, 0)$ noktasında kesiyor ve $f(${tex(a)}) = ${tex(F)}$. Buna göre $f'(${tex(a)})$ kaçtır?`,
          viz: { ...tanPlot(f, a, m, [lo, hi], [Math.max(Math.min(...ys), -12) - 1, Math.min(Math.max(...ys), 12) + 1]), pts: [{ x: a, y: F, tone: 'info', label: `(${tr(a)}, ${tr(F)})` }, { x: p, y: 0, tone: 'ok', label: `(${tr(p)}, 0)` }] },
          ans: m,
          positive: false,
          wrong: ints([-m, F, k, F / p, p]),
          sol: [`Teğet $(${tex(p)}, 0)$ ve $(${tex(a)}, ${tex(F)})$ noktalarından geçer.`, `Eğim: $\\frac{${tex(F)} - 0}{${tex(a)} - ${par(p)}} = \\frac{${tex(F)}}{${tex(k)}} = ${tex(m)}$`, `$f'(${tex(a)})$, teğetin eğimidir: $${tex(m)}$`],
        });
      }
      const F = r.int(-2, 4);
      const d = r.pick([1, 2]);
      const f = (x: number) => u * (x - a) ** 2 + m * (x - a) + F;
      const Q = F + m * d;
      const ys = [f(a - 3), f(a + 3), F, Q];
      const viz: Plot = { ...tanPlot(f, a, m, [a - 3, a + 3], [Math.max(Math.min(...ys, 0), -12) - 1, Math.min(Math.max(...ys, 0), 12) + 1]), pts: [{ x: a, y: F, tone: 'info', label: `(${tr(a)}, ${tr(F)})` }, { x: a + d, y: Q, tone: 'ok', label: `(${tr(a + d)}, ${tr(Q)})` }] };
      const ask = lv === 1 ? `f'(${tex(a)})` : `f(${tex(a)}) + f'(${tex(a)})`;
      const ans = lv === 1 ? m : F + m;
      return numQ({
        text: `Grafikte $f$ fonksiyonu ve $x = ${tex(a)}$ noktasındaki teğeti (kesikli) verilmiştir. Buna göre $${ask}$ kaçtır?`,
        viz,
        ans,
        positive: false,
        wrong: lv === 1 ? ints([-m, F, Q, Q - F + 1, m * d === m ? 2 * m : m * d]) : [F - m, F + Q, Q, 2 * F, m],
        sol: [`Teğet $(${tex(a)}, ${tex(F)})$ ve $(${tex(a + d)}, ${tex(Q)})$ noktalarından geçer.`, `Eğim: $\\frac{${tex(Q)} - ${par(F)}}{${d}} = ${tex(m)}$, öyleyse $f'(${tex(a)}) = ${tex(m)}$`, ...(lv === 1 ? [] : [`$f(${tex(a)}) = ${tex(F)}$; toplam $${tex(F)} + ${par(m)} = ${tex(F + m)}$`])],
      });
    },
    // left and right derivatives
    (r, lv) => {
      const c = r.nz(-2, 3);
      if (lv === 1) {
        const k = r.nz(-3, 3);
        const dd = c + r.pick([-2, -1, 1, 2]);
        const s = dd > c ? 1 : -1;
        const ans = s + k;
        return numQ({
          text: `$f(x) = |${poly([1, -c])}| ${sgn(k, 'x')}$ olduğuna göre $f'(${tex(dd)})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [k, k - s, s, Math.abs(dd - c) + k * dd, -ans],
          sol: [`$x = ${tex(dd)}$ civarında $${poly([1, -c])} ${s > 0 ? '>' : '<'} 0$`, `Orada $f(x) = ${s > 0 ? '' : '-'}(${poly([1, -c])}) ${sgn(k, 'x')} = ${poly([s + k, -s * c])}$`, `Bu bir doğrudur; teğeti kendisidir. Eğim: $${tex(ans)}$`],
        });
      }
      const m = r.nz(-4, 5);
      if (lv === 2) {
        const p = r.int(-4, 4);
        const q = c * c + p - m * c;
        const ans = m - 2 * c;
        return numQ({
          text: cases([[poly([1, 0, p]), `x < ${tex(c)}`], [poly([m, q]), `x \\ge ${tex(c)}`]]) + `\n\nfonksiyonu için $x = ${tex(c)}$ noktasındaki sağdan türev ile soldan türevin farkı (sağ − sol) kaçtır?`,
          ans,
          positive: false,
          wrong: [2 * c - m, m + 2 * c, m - c, m - c * c, 0 === ans ? 1 : 0],
          sol: [`Önce süreklilik: iki parça da $x = ${tex(c)}$ için $${tex(c * c + p)}$ verir.`, `Soldan: $\\frac{(${tex(c)} + h)^2 - ${par(c)}^2}{h} = ${tex(2 * c)} + h \\to ${tex(2 * c)}$`, `Sağdan: doğrunun eğimi $${tex(m)}$`, `Fark: $${tex(m)} - ${par(2 * c)} = ${tex(ans)}$`],
        });
      }
      const a = r.nz(-3, 3);
      const q = r.int(-5, 5);
      const m3 = 2 * a * c;
      const b = a * c * c + q;
      return numQ({
        text: cases([['ax^2 + b', `x < ${tex(c)}`], [poly([m3, q]), `x \\ge ${tex(c)}`]]) + `\n\nfonksiyonu $x = ${tex(c)}$ noktasında türevlenebilir olduğuna göre $a + b$ kaçtır?`,
        ans: a + b,
        positive: false,
        wrong: [a - b, b, m3 + b, a + q, -a - b],
        sol: [`Türevlenebilir ise süreklidir ve iki yanın türevi eşittir.`, `Türevler: soldan $${co(2 * c)}a$, sağdan $${tex(m3)}$. Öyleyse $a = ${tex(a)}$`, `Süreklilik: $${tex(a)} \\cdot ${par(c)}^2 + b = ${tex(m3)} \\cdot ${par(c)} ${sgn(q)}$`, `$${tex(a * c * c)} + b = ${tex(m3 * c + q)}$, $b = ${tex(b)}$`, `$a + b = ${tex(a + b)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Kuvvet ve toplam kuralı
const turevKurallar: Lesson = {
  id: 'ayt-turev-kurallar',
  goal: 'Sabitin, xⁿ ifadesinin, sabit katın ve toplamın türevini alabilir; kesirli ve negatif üslerde kuvvet kuralını kullanabilir ve ikinci türevi bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Her türevi limitle hesaplamak uzun sürer. $f(x) = x^5 - 3x^2 + 7$ için $(x + h)^5$ ifadesini açman gerekir.\n\nTanımdan birkaç sonuç hesaplayıp bir örüntü yakalarsan kısa yolu bulursun. Türev her $x$ için bir sayı verdiği için $f\'(x)$ de bir fonksiyondur.',
    },
    {
      k: 'explain',
      text: 'Tanımdan: sabit değişmez, $(c)\' = 0$. $(x)\' = \\frac{(x + h) - x}{h} = 1$.\n\n$x^2$: $\\frac{(x + h)^2 - x^2}{h} = 2x + h \\to 2x$. $x^3$: aynı yolla $3x^2 + 3xh + h^2 \\to 3x^2$.\n\nÖrüntü: üs başa çarpan olarak iner, üs bir azalır.',
      viz: {
        t: 'table',
        head: ['$f(x)$', '$f\'(x)$'],
        rows: [
          ['$c$', '$0$'],
          ['$x$', '$1$'],
          ['$x^2$', '$2x$'],
          ['$x^3$', '$3x^2$'],
          ['$x^4$', '$4x^3$'],
        ],
      },
      rule: '$(c)\' = 0$ ve $(x^n)\' = n \\cdot x^{n - 1}$',
    },
    {
      k: 'quiz',
      text: '$(x^7)\'$ ifadesi hangisine eşittir?',
      options: ['$7x^7$', '$x^6$', '$7x^6$', '$6x^7$', '$7x^8$'],
      answer: 2,
      why: 'Üs başa iner ($7$), üs bir azalır ($6$): $7x^6$. $7x^7$ diyen üssü azaltmayı, $x^6$ diyen üssü başa indirmeyi unutmuştur.',
    },
    {
      k: 'explain',
      text: 'Limit sabit kata ve toplama dağılıyordu. Türev de bir limit olduğu için aynısı geçerlidir:\n\n$$(k \\cdot f)\' = k \\cdot f\' \\qquad (f \\pm g)\' = f\' \\pm g\'$$\n\nÖrnek: $(5x^3 - 4x + 2)\' = 15x^2 - 4$. Sabit terim $2$ kaybolur.',
      rule: '$(k \\cdot f)\' = k \\cdot f\'$ ve $(f \\pm g)\' = f\' \\pm g\'$: türev terim terim alınır.',
    },
    {
      k: 'explain',
      text: 'Kuvvet kuralı her gerçek üs için geçerlidir (ispatı ileri düzeydedir). Kökü ve kesri önce üs olarak yaz:\n\n$\\sqrt{x} = x^{1/2}$, öyleyse $(\\sqrt{x})\' = \\frac{1}{2}x^{-1/2} = \\frac{1}{2\\sqrt{x}}$\n\n$\\frac{1}{x} = x^{-1}$, öyleyse $\\left(\\frac{1}{x}\\right)\' = -x^{-2} = -\\frac{1}{x^2}$',
      viz: tanPlot((x) => Math.sqrt(Math.max(x, 0)), 4, 0.25, [0, 8], [0, 4], 'y = √x'),
      rule: 'Kökü ve kesri üs olarak yaz: $\\sqrt{x} = x^{1/2}$, $\\frac{1}{x^n} = x^{-n}$. Sonra $(x^n)\' = n \\cdot x^{n - 1}$ kuralını uygula.',
    },
    {
      k: 'quiz',
      text: '$f(x) = \\frac{4}{x^2}$ ise $f\'(1)$ kaçtır?',
      options: ['$8$', '$-8$', '$-4$', '$4$', '$-2$'],
      answer: 1,
      why: '$f(x) = 4x^{-2}$, $f\'(x) = -8x^{-3}$, $f\'(1) = -8$. $8$ diyen üssün eksi işaretini kaybetmiştir.',
    },
    {
      k: 'example',
      text: '$f(x) = 2x^3 - 6\\sqrt{x} + \\frac{3}{x} + 5$ için $f\'(1)$ değerini bul.',
      lines: [
        'Üs olarak yaz: $f(x) = 2x^3 - 6x^{1/2} + 3x^{-1} + 5$',
        '$(2x^3)\' = 6x^2$',
        '$(-6x^{1/2})\' = -6 \\cdot \\frac{1}{2}x^{-1/2} = -\\frac{3}{\\sqrt{x}}$',
        '$(3x^{-1})\' = -3x^{-2} = -\\frac{3}{x^2}$ ve $(5)\' = 0$',
        '$f\'(x) = 6x^2 - \\frac{3}{\\sqrt{x}} - \\frac{3}{x^2}$',
        '$f\'(1) = 6 - 3 - 3 = 0$',
      ],
    },
    {
      k: 'explain',
      text: 'Türev de bir fonksiyon olduğu için onun da türevi alınabilir. Buna **ikinci türev** denir: $f\'\'(x)$, "$f$ iki türev $x$" diye okunur.\n\n$f(x) = x^4$: $f\'(x) = 4x^3$, $f\'\'(x) = 12x^2$. Konumun türevi hız, hızın türevi ivmedir.',
      rule: '$f\'\'(x) = (f\'(x))\'$: türevin türevi. Konumun türevi hız, ikinci türevi ivmedir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Sabit terimin türevi $0$\'dır; çarpan olan sabit ise korunur: $(7)\' = 0$ ama $(7x)\' = 7$.\n\nKuvvet kuralı yalnız $x$\'in kuvveti için geçerlidir. **İleri bilgi:** $2^x$, $\\ln x$, $\\sin x$ gibi fonksiyonların türevlerinin ayrı kuralları vardır; güncel programda sınav kapsamı dışındadır.',
    },
    {
      k: 'input',
      text: '$f(x) = x^3 - 2x^2 + 5x$ ise $f\'\'(2)$ kaçtır?',
      answer: 8,
      hints: ['Önce $f\'(x)$\'i bul.', '$f\'(x) = 3x^2 - 4x + 5$. Bir kez daha türev al.'],
      solution: '$f\'(x) = 3x^2 - 4x + 5$, $f\'\'(x) = 6x - 4$. $f\'\'(2) = 12 - 4 = 8$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1684',
      who: 'Gottfried Wilhelm Leibniz',
      text: 'Leibniz türevi Newton\'dan bağımsız buldu ve ilk yayımlayan o oldu. Bugün kullandığımız $\\frac{dy}{dx}$ yazımını o seçti: "$y$\'nin $x$\'e göre türevi".\n\nAynı yazımla ikinci türev $\\frac{d^2y}{dx^2}$ diye gösterilir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Arabadaki hava yastığı sensörü hızdaki ani değişimi, yani ivmeyi ölçer; ivme bir sınırı aşınca yastık açılır.\n\nEkonomide **marjinal maliyet**, bir ürün daha üretmenin ek maliyetidir: maliyet fonksiyonunun türevi.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $(c)\' = 0$, $(x^n)\' = nx^{n - 1}$; her gerçek üs için.\n- Türev sabit kata ve toplama dağılır.\n- Kök ve kesri önce üs olarak yaz. $f\'\'$, türevin türevidir.\n\nKarıştırma: sabit terim ($(7)\' = 0$) ile sabit çarpan ($(7x)\' = 7$).',
    },
  ],
  gens: [
    // the derivative of a polynomial at a point
    (r, lv) => {
      const x0 = r.int(-2, 3);
      if (lv === 3) {
        const a = r.nz(-3, 3);
        const b = r.int(-4, 4);
        const c = r.int(-5, 5);
        const R = 3 * a + 2 * b + c;
        return numQ({
          text: `$f(x) = ax^3 ${sgn(b, 'x^2')} ${sgn(c, 'x')} + 4$ ve $f'(1) = ${tex(R)}$ olduğuna göre $a$ kaçtır?`.replace('  ', ' ').replace('  ', ' '),
          ans: a,
          positive: false,
          wrong: ints([R - 2 * b - c, (R - b - c) / 3, (R - 2 * b - c - 4) / 3, -a, R - b - c]),
          sol: [`$f'(x) = 3ax^2 ${sgn(2 * b, 'x')} ${sgn(c)}$`.replace('  ', ' '), `$f'(1) = 3a ${sgn(2 * b)} ${sgn(c)} = ${tex(R)}$`.replace('  ', ' '), `$3a = ${tex(3 * a)}$, öyleyse $a = ${tex(a)}$`],
        });
      }
      const cf = lv === 1 ? [r.nz(-4, 4), r.int(-6, 6), r.int(-6, 6)] : [r.nz(-3, 3), r.int(-4, 4), r.int(-5, 5), r.int(-6, 6)];
      const n = cf.length - 1;
      const dv = ev(der(cf), x0);
      const noDrop = cf.slice(0, -1).reduce((s, k, i) => s + k * (n - i) * x0 ** (n - i), 0);
      const noMul = cf.slice(0, -1).reduce((s, k, i) => s + k * x0 ** (n - i - 1), 0);
      return numQ({
        text: `$f(x) = ${poly(cf)}$ ise $f'(${tex(x0)})$ kaçtır?`,
        ans: dv,
        positive: false,
        wrong: [noDrop, noMul, dv + cf[n], ev(cf, x0), -dv],
        sol: [`Terim terim türev al: $f'(x) = ${poly(der(cf))}$`, `$x = ${tex(x0)}$ yaz: $f'(${tex(x0)}) = ${tex(dv)}$`],
      });
    },
    // negative and fractional powers
    (r, lv) => {
      if (lv === 1) {
        const q = r.int(1, 5);
        const k = r.pick([1, 2, 3, 4, 6, -2]);
        return fracQ({
          text: `$f(x) = ${co(k)}\\sqrt{x}$ ise $f'(${q * q})$ kaçtır?`,
          ans: [k, 2 * q],
          wrong: [[k, q], [k * q, 2], [k, 2 * q * q], [2 * k, q], [k, 4 * q]],
          sol: [`$f(x) = ${co(k)}x^{1/2}$`, `$f'(x) = ${fr(k, 2)}x^{-1/2} = \\frac{${tex(k)}}{2\\sqrt{x}}$`, `$x = ${q * q}$: $\\frac{${tex(k)}}{2 \\cdot ${q}} = ${fr(k, 2 * q)}$`],
        });
      }
      if (lv === 2) {
        const n = r.pick([1, 2, 3]);
        const a = r.pick([1, 2, 3, 4, 6, -2, -3]);
        const x0 = r.pick([1, -1, 2]);
        const num = -n * a;
        const den = x0 ** (n + 1);
        return fracQ({
          text: `$f(x) = \\frac{${tex(a)}}{${n === 1 ? 'x' : `x^${n}`}}$ ise $f'(${tex(x0)})$ kaçtır?`,
          ans: [num, den],
          wrong: [[n * a, den], [-n * a, x0 ** n], [-(n - 1) * a, x0 ** n], [a, x0 ** (n + 1)], [-n * a, den * 2]],
          sol: [`$f(x) = ${tex(a)}x^{${-n}}$`, `$f'(x) = ${tex(-n * a)}x^{${-n - 1}} = \\frac{${tex(-n * a)}}{x^{${n + 1}}}$`, `$x = ${tex(x0)}$: $\\frac{${tex(num)}}{${par(x0)}^{${n + 1}}} = ${fr(num, den)}$`],
        });
      }
      const x0 = r.pick([1, -1, 2, -2]);
      const t = r.nz(-4, 4);
      const b = t * x0 * x0;
      const a = r.int(-5, 5);
      const ans = 2 * x0 - t;
      return numQ({
        text: `$f(x) = \\frac{x^3 ${sgn(a, 'x')} ${sgn(b)}}{x}$ ise $f'(${tex(x0)})$ kaçtır?`.replace('  ', ' '),
        ans,
        positive: false,
        wrong: [3 * x0 * x0 + a, 2 * x0 + t, 2 * x0, 2 * x0 - t + a, -ans],
        sol: [`Önce böl: $f(x) = x^2 ${sgn(a)} ${sgn(b)}x^{-1}$`.replace('  ', ' '), `$f'(x) = 2x ${sgn(-b)}x^{-2} = 2x ${sgn(-b)} \\cdot \\frac{1}{x^2}$`, `$x = ${tex(x0)}$: $${tex(2 * x0)} ${sgn(-b)} \\cdot \\frac{1}{${x0 * x0}} = ${tex(ans)}$`],
      });
    },
    // the second derivative
    (r, lv) => {
      if (lv === 3) {
        const k = r.int(1, 4);
        const p = 3 * k;
        const q = r.int(3 * k * k + 1, 3 * k * k + 12);
        const v = q - 3 * k * k;
        return numQ({
          text: `Bir hareketlinin $t$ saniyedeki konumu $s(t) = t^3 - ${p}t^2 + ${q}t$ metredir. İvmesinin $0$ olduğu anda hızı kaç m/sn\'dir?`,
          ans: v,
          positive: false,
          wrong: [q, k ** 3 - p * k * k + q * k, q - 6 * k * k, -v, q - 3 * k],
          sol: [`Hız: $v(t) = s'(t) = 3t^2 - ${2 * p}t + ${q}$`, `İvme: $a(t) = v'(t) = 6t - ${2 * p}$`, `$a(t) = 0$: $t = ${k}$`, `$v(${k}) = ${3 * k * k} - ${2 * p * k} + ${q} = ${tex(v)}$`],
        });
      }
      const x0 = r.int(-2, 3);
      const cf = lv === 1 ? [r.nz(-3, 3), r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)] : [r.nz(-2, 2), r.int(-3, 3), r.int(-4, 4), r.int(-5, 5), r.int(-5, 5)];
      const d1 = der(cf);
      const d2 = der(d1);
      const ans = ev(d2, x0);
      return numQ({
        text: `$f(x) = ${poly(cf)}$ ise $f''(${tex(x0)})$ kaçtır?`,
        ans,
        positive: false,
        wrong: [ev(d1, x0), ev(cf, x0), ans + d1[d1.length - 1], ans + 2, -ans],
        sol: [`$f'(x) = ${poly(d1)}$`, `$f''(x) = ${poly(d2)}$`, `$f''(${tex(x0)}) = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Çarpım ve bölüm türevi
const carpimBolum: Lesson = {
  id: 'ayt-carpim-bolum',
  goal: 'Çarpımın ve bölümün türevini alabilir, çarpımın türevinin türevlerin çarpımı olmadığını bir örnekle gösterebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$f(x) = x^2$ ve $g(x) = x^3$ olsun. Türevlerin çarpımı $2x \\cdot 3x^2 = 6x^3$.\n\nAma $f \\cdot g = x^5$ ve $(x^5)\' = 5x^4$. İkisi tutmuyor. Demek ki çarpımın türevi, türevlerin çarpımı değil. Doğrusu ne?',
    },
    {
      k: 'explain',
      text: 'Kenarları $f$ ve $g$ olan bir dikdörtgen düşün; alanı $f \\cdot g$. Kenarlar biraz uzarsa ($\\Delta f$ ve $\\Delta g$) alan üç parça kazanır: $g \\cdot \\Delta f$, $f \\cdot \\Delta g$ ve köşedeki $\\Delta f \\cdot \\Delta g$.\n\nKöşe parçası, öbür ikisinin yanında yok olacak kadar küçüktür.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [4, 3], D: [0, 3], E: [5, 0], F: [5, 3], G: [5, 4], H: [4, 4], I: [0, 4] },
        polys: [{ p: 'ABCD', fill: 'acc' }, { p: 'BEFC', fill: 'info' }, { p: 'DCHI', fill: 'ok' }, { p: 'CFGH', fill: 'warn' }],
        segs: [{ s: 'AB', label: 'f' }, { s: 'DA', label: 'g' }],
        texts: [
          { at: [2, 1.5], s: 'f·g' },
          { at: [4.5, 1.5], s: 'g·Δf' },
          { at: [2, 3.5], s: 'f·Δg' },
        ],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
      },
    },
    {
      k: 'explain',
      text: 'Köşe atılınca alan artışı $g \\cdot \\Delta f + f \\cdot \\Delta g$ olur. $\\Delta x$\'e bölüp limit alınca:\n\n$$(f \\cdot g)\' = f\' \\cdot g + f \\cdot g\'$$\n\nDenetim: $(x^2 \\cdot x^3)\' = 2x \\cdot x^3 + x^2 \\cdot 3x^2 = 5x^4$. Tuttu.',
      rule: 'Çarpımın türevi: $(f \\cdot g)\' = f\' \\cdot g + f \\cdot g\'$. Türevlerin çarpımı değildir.',
    },
    {
      k: 'quiz',
      text: '$f(x) = (x^2 + 1)(3x - 2)$ ise $f\'(1)$ kaçtır?',
      options: ['$6$', '$8$', '$5$', '$2$', '$11$'],
      answer: 1,
      why: '$f\'(x) = 2x(3x - 2) + (x^2 + 1) \\cdot 3$. $x = 1$: $2 \\cdot 1 + 2 \\cdot 3 = 8$. $6$ diyen türevleri çarpmıştır: $2 \\cdot 3$.',
    },
    {
      k: 'explain',
      text: 'Bölüm için kural ($g \\ne 0$):\n\n$$\\left(\\frac{f}{g}\\right)\' = \\frac{f\' \\cdot g - f \\cdot g\'}{g^2}$$\n\nNeden? $q = \\frac{f}{g}$ ise $f = q \\cdot g$. Çarpım kuralı: $f\' = q\'g + qg\'$. Buradan $q\'$ çekilip $q = \\frac{f}{g}$ yazılınca bu formül çıkar.',
      viz: { t: 'formula', tex: '\\left(\\frac{f}{g}\\right)\' = \\frac{f\'g - fg\'}{g^2}', note: 'Paydaki sıra önemli: önce $f\'g$.' },
      rule: 'Bölümün türevi: $\\left(\\frac{f}{g}\\right)\' = \\frac{f\' \\cdot g - f \\cdot g\'}{g^2}$',
    },
    {
      k: 'example',
      text: '$f(x) = \\frac{2x + 1}{x - 3}$ için $f\'(4)$ değerini bul.',
      lines: [
        'Pay $2x + 1$, türevi $2$. Payda $x - 3$, türevi $1$.',
        '$f\'(x) = \\frac{2(x - 3) - (2x + 1) \\cdot 1}{(x - 3)^2}$',
        'Payı sadeleştir: $2x - 6 - 2x - 1 = -7$',
        '$f\'(x) = \\frac{-7}{(x - 3)^2}$',
        '$x = 4$: $f\'(4) = \\frac{-7}{1} = -7$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Bölüm kuralında paydaki sıra önemlidir: $f\'g - fg\'$. Sırayı değiştirirsen sonucun işareti değişir.\n\nBazen kurala gerek yoktur: $\\frac{x^3 + 2x}{x} = x^2 + 2$ ($x \\ne 0$). Önce sadeleştirmek işi kısaltır.',
    },
    {
      k: 'input',
      text: '$f(x) = \\frac{x^2}{x + 1}$ ise $f\'(1)$ kaçtır?',
      answer: '3/4',
      hints: ['Pay $x^2$, türevi $2x$. Payda $x + 1$, türevi $1$.', '$f\'(x) = \\frac{2x(x + 1) - x^2}{(x + 1)^2}$'],
      solution: '$f\'(x) = \\frac{2x(x + 1) - x^2}{(x + 1)^2}$. $x = 1$: $\\frac{4 - 1}{4} = \\frac{3}{4}$.',
    },
    {
      k: 'quiz',
      text: '$f(1) = 2$, $f\'(1) = 3$, $g(1) = -1$ ve $g\'(1) = 4$ veriliyor. $h(x) = f(x) \\cdot g(x)$ ise $h\'(1)$ kaçtır?',
      options: ['$12$', '$-11$', '$5$', '$-5$', '$11$'],
      answer: 2,
      why: '$h\'(1) = f\'(1)g(1) + f(1)g\'(1) = 3 \\cdot (-1) + 2 \\cdot 4 = 5$. $12$ diyen türevleri çarpmış, $-11$ diyen toplamı fark yapmıştır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1684',
      who: 'Gottfried Wilhelm Leibniz',
      text: 'Leibniz, türev üzerine ilk yayımlanan makalesinde toplamın, çarpımın ve bölümün türev kurallarını birlikte verdi. Çarpım kuralını kendi yazımıyla şöyle gösterdi:\n\n$$d(xv) = x \\, dv + v \\, dx$$',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Gelir, fiyat ile satış miktarının çarpımıdır. Fiyat artınca satış genelde düşer. Gelirin nasıl değiştiğini çarpım kuralı söyler: $(p \\cdot q)\' = p\'q + pq\'$.\n\nOrtalama maliyet ya da ilacın kandaki yoğunluğu gibi oranların değişimi bölüm kuralıyla hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $(f \\cdot g)\' = f\'g + fg\'$\n- $\\left(\\frac{f}{g}\\right)\' = \\frac{f\'g - fg\'}{g^2}$; paydaki sıra önemli.\n- Sadeleşebilen ifadeyi önce sadeleştir.\n\nKarıştırma: $(f \\cdot g)\'$ ile $f\' \\cdot g\'$.',
    },
  ],
  gens: [
    // the product rule
    (r, lv) => {
      const x0 = r.nz(-2, 3);
      if (lv === 3) {
        const k = r.int(-4, 4);
        const F = r.nz(-5, 5);
        const D = r.nz(-4, 4);
        const ans = 2 * x0 * F + (x0 * x0 + k) * D;
        return numQ({
          text: `$f(${tex(x0)}) = ${tex(F)}$ ve $f'(${tex(x0)}) = ${tex(D)}$ veriliyor. $h(x) = (${poly([1, 0, k])}) \\cdot f(x)$ ise $h'(${tex(x0)})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [2 * x0 * D, 2 * x0 * F, (x0 * x0 + k) * D, 2 * x0 * F - (x0 * x0 + k) * D, (x0 * x0 + k) * F + 2 * x0 * D],
          sol: [`$h'(x) = 2x \\cdot f(x) + (${poly([1, 0, k])}) \\cdot f'(x)$`, `$h'(${tex(x0)}) = ${tex(2 * x0)} \\cdot ${par(F)} + ${par(x0 * x0 + k)} \\cdot ${par(D)}$`, `$= ${tex(2 * x0 * F)} ${sgn((x0 * x0 + k) * D)} = ${tex(ans)}$`],
        });
      }
      if (lv === 2) {
        const p = r.int(-4, 4);
        const q = r.nz(-3, 3);
        const s = r.int(-5, 5);
        const ans = 2 * x0 * (q * x0 + s) + (x0 * x0 + p) * q;
        return numQ({
          text: `$f(x) = (${poly([1, 0, p])})(${poly([q, s])})$ ise $f'(${tex(x0)})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [2 * x0 * q, 2 * x0 * (q * x0 + s), (x0 * x0 + p) * q, 2 * x0 * (q * x0 + s) - (x0 * x0 + p) * q, (x0 * x0 + p) * (q * x0 + s)],
          sol: [`$f'(x) = 2x(${poly([q, s])}) + (${poly([1, 0, p])}) \\cdot ${par(q)}$`, `$x = ${tex(x0)}$: $${tex(2 * x0)} \\cdot ${par(q * x0 + s)} + ${par(x0 * x0 + p)} \\cdot ${par(q)}$`, `$= ${tex(ans)}$`],
        });
      }
      const a = r.nz(-3, 3);
      const b = r.int(-5, 5);
      const c = r.nz(-3, 3);
      const d = r.int(-5, 5);
      const ans = a * (c * x0 + d) + c * (a * x0 + b);
      return numQ({
        text: `$f(x) = (${poly([a, b])})(${poly([c, d])})$ ise $f'(${tex(x0)})$ kaçtır?`,
        ans,
        positive: false,
        wrong: [a * c, a * (c * x0 + d), (a * x0 + b) * (c * x0 + d), a * (c * x0 + d) - c * (a * x0 + b), 2 * a * c * x0],
        sol: [`$f'(x) = ${tex(a)}(${poly([c, d])}) + ${par(c)}(${poly([a, b])})$`, `$x = ${tex(x0)}$: $${tex(a)} \\cdot ${par(c * x0 + d)} + ${par(c)} \\cdot ${par(a * x0 + b)} = ${tex(ans)}$`],
      });
    },
    // the quotient rule
    (r, lv) => {
      if (lv === 3) {
        const F = r.int(-4, 4);
        const D = r.nz(-4, 4);
        const G = r.pick([1, 2, -1, -2, 3]);
        const E = r.nz(-3, 3);
        const x0 = r.int(-2, 3);
        return fracQ({
          text: `$f(${tex(x0)}) = ${tex(F)}$, $f'(${tex(x0)}) = ${tex(D)}$, $g(${tex(x0)}) = ${tex(G)}$ ve $g'(${tex(x0)}) = ${tex(E)}$ veriliyor. $h(x) = \\frac{f(x)}{g(x)}$ ise $h'(${tex(x0)})$ kaçtır?`,
          ans: [D * G - F * E, G * G],
          wrong: [[D, E], [F * E - D * G, G * G], [D * G - F * E, G], [D * G + F * E, G * G], [D * E, G * G]],
          sol: [`$h' = \\frac{f'g - fg'}{g^2}$`, `$= \\frac{${tex(D)} \\cdot ${par(G)} - ${par(F)} \\cdot ${par(E)}}{${par(G)}^2} = \\frac{${tex(D * G - F * E)}}{${G * G}}$`, `$= ${fr(D * G - F * E, G * G)}$`],
        });
      }
      if (lv === 2) {
        const x0 = r.int(-2, 3);
        const g0 = r.pick([1, 2, 3, -1, -2]);
        const q = g0 - x0;
        const p = r.int(-4, 5);
        const num = 2 * x0 * g0 - (x0 * x0 + p);
        return fracQ({
          text: `$f(x) = \\frac{${poly([1, 0, p])}}{${poly([1, q])}}$ ise $f'(${tex(x0)})$ kaçtır?`,
          ans: [num, g0 * g0],
          wrong: [[2 * x0, 1], [-num, g0 * g0], [num, g0], [2 * x0 * g0 + x0 * x0 + p, g0 * g0], [num + 1, g0 * g0]],
          sol: [`$f'(x) = \\frac{2x(${poly([1, q])}) - (${poly([1, 0, p])}) \\cdot 1}{(${poly([1, q])})^2}$`, `$x = ${tex(x0)}$: pay $${tex(2 * x0)} \\cdot ${par(g0)} - ${par(x0 * x0 + p)} = ${tex(num)}$, payda $${par(g0)}^2 = ${g0 * g0}$`, `$f'(${tex(x0)}) = ${fr(num, g0 * g0)}$`],
        });
      }
      const x0 = r.int(-2, 3);
      const c = r.pick([1, 2, -1]);
      const g0 = r.pick([1, 2, -1, -2]);
      const d = g0 - c * x0;
      const a = r.nz(-4, 4);
      let b = r.int(-5, 5);
      if (a * d - b * c === 0) b += 1;
      return fracQ({
        text: `$f(x) = \\frac{${poly([a, b])}}{${poly([c, d])}}$ ise $f'(${tex(x0)})$ kaçtır?`,
        ans: [a * d - b * c, g0 * g0],
        wrong: [[a, c], [-(a * d - b * c), g0 * g0], [a * d - b * c, g0], [a * d + b * c, g0 * g0], [a * d - b * c + 1, g0 * g0]],
        sol: [`$f'(x) = \\frac{${tex(a)}(${poly([c, d])}) - (${poly([a, b])}) \\cdot ${par(c)}}{(${poly([c, d])})^2}$`, `Paydaki $x$\'li terimler sadeleşir: pay $${tex(a * d)} - ${par(b * c)} = ${tex(a * d - b * c)}$`, `$x = ${tex(x0)}$: payda $${par(g0)}^2 = ${g0 * g0}$`, `$f'(${tex(x0)}) = ${fr(a * d - b * c, g0 * g0)}$`],
      });
    },
    // x times g(x), g(x) over x
    (r, lv) => {
      const G = r.int(-5, 5);
      const E = r.nz(-4, 4);
      if (lv === 1) {
        const x0 = r.nz(-3, 4);
        const ans = G + x0 * E;
        return numQ({
          text: `$g(${tex(x0)}) = ${tex(G)}$ ve $g'(${tex(x0)}) = ${tex(E)}$ veriliyor. $f(x) = x \\cdot g(x)$ ise $f'(${tex(x0)})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [E, x0 * E, G * E, G - x0 * E, x0 * G + E],
          sol: [`$f'(x) = 1 \\cdot g(x) + x \\cdot g'(x)$`, `$f'(${tex(x0)}) = ${tex(G)} + ${par(x0)} \\cdot ${par(E)} = ${tex(ans)}$`],
        });
      }
      const x0 = r.pick([1, -1, 2, -2]);
      if (lv === 2) {
        return fracQ({
          text: `$g(${tex(x0)}) = ${tex(G)}$ ve $g'(${tex(x0)}) = ${tex(E)}$ veriliyor. $f(x) = \\frac{g(x)}{x}$ ise $f'(${tex(x0)})$ kaçtır?`,
          ans: [E * x0 - G, x0 * x0],
          wrong: [[E, 1], [G - E * x0, x0 * x0], [E * x0 - G, x0], [E * x0 + G, x0 * x0], [E - G, x0 * x0 * 2]],
          sol: [`$f'(x) = \\frac{g'(x) \\cdot x - g(x) \\cdot 1}{x^2}$`, `$f'(${tex(x0)}) = \\frac{${tex(E)} \\cdot ${par(x0)} - ${par(G)}}{${x0 * x0}} = ${fr(E * x0 - G, x0 * x0)}$`],
        });
      }
      const s = x0 > 0 ? 1 : -1;
      const ans = 2 * s * G + E - (E * s - G);
      return numQ({
        text: `$g(${tex(s)}) = ${tex(G)}$ ve $g'(${tex(s)}) = ${tex(E)}$ veriliyor. $f(x) = x^2 \\cdot g(x) - \\frac{g(x)}{x}$ ise $f'(${tex(s)})$ kaçtır?`,
        ans,
        positive: false,
        wrong: [2 * s * G + E - (E * s + G), 2 * s * E - E, 2 * s * G + E, 2 * s * G - E * s + G + 2 * E, -ans],
        sol: [`$(x^2 g)' = 2x \\cdot g + x^2 \\cdot g'$: $x = ${tex(s)}$ için $${tex(2 * s * G)} ${sgn(E)} = ${tex(2 * s * G + E)}$`, `$\\left(\\frac{g}{x}\\right)' = \\frac{g' \\cdot x - g}{x^2}$: $x = ${tex(s)}$ için $\\frac{${tex(E * s)} - ${par(G)}}{1} = ${tex(E * s - G)}$`, `$f'(${tex(s)}) = ${tex(2 * s * G + E)} - ${par(E * s - G)} = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Zincir kuralı
/** a small non-zero value for an inner expression, so that powers stay small */
const small = (r: Rng): number => r.pick([1, -1, 2, -2]);

const zincir: Lesson = {
  id: 'ayt-zincir',
  goal: 'Bileşke fonksiyonun türevini zincir kuralıyla alabilir; (uⁿ)\' ve köklü ifadelerin türevini hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$(2x + 1)^{10}$ ifadesinin türevini nasıl alırsın? On kez çarpıp açmak çok uzun sürer.\n\nBu bir **bileşke**dir: içte $u = 2x + 1$, dışta $u^{10}$. Türevi de iç ve dış parçaların türevlerinden kurulur.',
    },
    {
      k: 'explain',
      text: 'Üç dişli düşün. A dişlisi B\'den 3 kat hızlı, B de C\'den 2 kat hızlı dönüyor. A, C\'den $3 \\cdot 2 = 6$ kat hızlı döner.\n\nBileşkede de değişim oranları çarpılır. $\\frac{dy}{dx}$, "$y$\'nin $x$\'e göre türevi" demektir:\n\n$$\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}$$',
      viz: {
        t: 'tree',
        root: { label: 'y', kids: [{ label: 'u', edge: 'dy/du', tone: 'info', kids: [{ label: 'x', edge: 'du/dx', tone: 'ok' }] }] },
      },
      rule: 'Zincir kuralı: $\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}$. Bileşkede değişim oranları çarpılır.',
    },
    {
      k: 'explain',
      text: 'Aynı kural $f$ ve $g$ ile: dıştakinin türevini al, içini olduğu gibi bırak; sonra içtekinin türeviyle çarp.\n\nDenetim: $(x^2)^3 = x^6$, türevi $6x^5$. Kuralla: $3(x^2)^2 \\cdot 2x = 6x^5$. Tuttu.',
      viz: { t: 'formula', tex: '[f(g(x))]\' = f\'(g(x)) \\cdot g\'(x)', note: 'Dış türev (iç aynen kalır) çarpı iç türev.' },
      rule: '$[f(g(x))]\' = f\'(g(x)) \\cdot g\'(x)$',
    },
    {
      k: 'quiz',
      text: '$[(x^2 + 1)^3]\'$ ifadesi hangisine eşittir?',
      options: ['$3(x^2 + 1)^2$', '$6x(x^2 + 1)^2$', '$3(2x)^2$', '$6x(x^2 + 1)^3$', '$2x(x^2 + 1)^2$'],
      answer: 1,
      why: 'Dış: $3(x^2 + 1)^2$, iç türev: $2x$. Çarpım $6x(x^2 + 1)^2$. $3(x^2 + 1)^2$ diyen iç türevi unutmuş, $3(2x)^2$ diyen içi de türevlemiştir.',
    },
    {
      k: 'explain',
      text: 'En sık kullanılan biçim:\n\n$$(u^n)\' = n \\cdot u^{n - 1} \\cdot u\'$$\n\nKök de bir kuvvettir: $(\\sqrt{u})\' = \\frac{1}{2}u^{-1/2} \\cdot u\' = \\frac{u\'}{2\\sqrt{u}}$. Sürgüyle $f(x) = (x^2 - 1)^2$ eğrisinde noktayı gezdir.',
      viz: {
        t: 'dyn',
        param: { label: 'a', min: -1.5, max: 1.5, step: 0.25, value: 1.25 },
        view: (a) => tanPlot((x) => (x * x - 1) ** 2, a, 4 * a * (a * a - 1), [-2, 2], [-1, 3], 'y = (x² − 1)²'),
        caption: (a) => `$f'(a) = 2(a^2 - 1) \\cdot 2a$. $a = ${tex(a)}$ için eğim $${tex(Math.round(4 * a * (a * a - 1) * 1000) / 1000)}$.`,
      },
      rule: '$(u^n)\' = n \\cdot u^{n - 1} \\cdot u\'$ ve $(\\sqrt{u})\' = \\frac{u\'}{2\\sqrt{u}}$',
    },
    {
      k: 'example',
      text: '$f(x) = \\sqrt{x^2 + 9}$ için $f\'(4)$ değerini bul.',
      lines: [
        'İç: $u = x^2 + 9$, $u\' = 2x$',
        '$f\'(x) = \\frac{2x}{2\\sqrt{x^2 + 9}} = \\frac{x}{\\sqrt{x^2 + 9}}$',
        '$x = 4$: $\\sqrt{16 + 9} = 5$',
        '$f\'(4) = \\frac{4}{5}$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'En sık hata iç türevi unutmaktır: $[(3x - 1)^4]\' = 4(3x - 1)^3$ yazmak yanlış; $\\cdot \\, 3$ eksik.\n\nİkinci hata içi de türevlemektir. Dış türevde iç ifade **olduğu gibi** kalır: $4(3)^3$ yazılmaz.',
    },
    {
      k: 'input',
      text: '$f(x) = (2x - 3)^5$ ise $f\'(2)$ kaçtır?',
      answer: 10,
      hints: ['Dış türev $5(2x - 3)^4$, iç türev $2$.', '$x = 2$ için $2x - 3 = 1$.'],
      solution: '$f\'(x) = 5(2x - 3)^4 \\cdot 2 = 10(2x - 3)^4$. $x = 2$: $10 \\cdot 1^4 = 10$.',
    },
    {
      k: 'quiz',
      text: '$f(x) = \\frac{1}{(x^2 + 1)^2}$ ise $f\'(1)$ kaçtır?',
      options: ['$-\\frac{1}{4}$', '$-\\frac{1}{2}$', '$\\frac{1}{2}$', '$-1$', '$-2$'],
      answer: 1,
      why: '$f = (x^2 + 1)^{-2}$, $f\' = -2(x^2 + 1)^{-3} \\cdot 2x$. $x = 1$: $-2 \\cdot \\frac{1}{8} \\cdot 2 = -\\frac{1}{2}$. $-\\frac{1}{4}$ diyen iç türev $2x$\'i unutmuştur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1684',
      who: 'Gottfried Wilhelm Leibniz',
      text: 'Leibniz türev için $\\frac{dy}{dx}$ yazımını seçti. Bu yazımda zincir kuralı kesir sadeleştirir gibi görünür: $\\frac{dy}{du} \\cdot \\frac{du}{dx} = \\frac{dy}{dx}$.\n\nBunlar gerçekte kesir değildir; ama iyi bir yazım kuralı hatırlamayı kolaylaştırır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Şişen bir balonun hacmi yarıçapa, yarıçap da zamana bağlıdır. Hacmin zamana göre değişimi zincir kuralıyla bulunur.\n\nYapay zekâ modelleri de bu kuralla eğitilir: hata, katmanlar boyunca türevler çarpılarak geriye doğru yayılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $[f(g(x))]\' = f\'(g(x)) \\cdot g\'(x)$: dış türev çarpı iç türev.\n- $(u^n)\' = nu^{n - 1} \\cdot u\'$; $(\\sqrt{u})\' = \\frac{u\'}{2\\sqrt{u}}$.\n- Dış türevde iç ifade değişmeden kalır.\n\nKarıştırma: iç türevi unutmak ile içi de türevlemek.',
    },
  ],
  gens: [
    // (u)^n
    (r, lv) => {
      const x0 = r.int(-2, 3);
      const u0 = small(r);
      const n = r.int(2, Math.abs(u0) === 2 ? 4 : 6);
      if (lv === 1) {
        const a = r.pick([2, 3, -2, -1, 4]);
        const b = u0 - a * x0;
        const ans = n * a * u0 ** (n - 1);
        return numQ({
          text: `$f(x) = (${poly([a, b])})^${n}$ ise $f'(${tex(x0)})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [n * u0 ** (n - 1), n * a * u0 ** n, a * u0 ** (n - 1), n * a ** (n - 1), -ans],
          sol: [`$f'(x) = ${n}(${poly([a, b])})^${n - 1} \\cdot ${par(a)}$`, `$x = ${tex(x0)}$: iç ifade $${tex(u0)}$`, `$${n} \\cdot ${par(u0)}^${n - 1} \\cdot ${par(a)} = ${tex(ans)}$`],
        });
      }
      if (lv === 2) {
        const x2 = x0 === 0 ? 1 : x0;
        const p = u0 - x2 * x2;
        const ans = n * u0 ** (n - 1) * 2 * x2;
        return numQ({
          text: `$f(x) = (${poly([1, 0, p])})^${n}$ ise $f'(${tex(x2)})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [n * u0 ** (n - 1), n * u0 ** n * 2 * x2, n * (2 * x2) ** (n - 1), 2 * x2 * u0 ** (n - 1), ans + 2],
          sol: [`$f'(x) = ${n}(${poly([1, 0, p])})^${n - 1} \\cdot 2x$`, `$x = ${tex(x2)}$: iç ifade $${tex(u0)}$, iç türev $${tex(2 * x2)}$`, `$${n} \\cdot ${par(u0)}^${n - 1} \\cdot ${par(2 * x2)} = ${tex(ans)}$`],
        });
      }
      const k = r.pick([2, 3, -1, -2]);
      const p = r.int(-4, 4);
      const q = u0 - x0 * x0 - p * x0;
      const du = 2 * x0 + p;
      const n3 = Math.min(n, 4);
      const ans = k * n3 * u0 ** (n3 - 1) * du;
      return numQ({
        text: `$f(x) = ${co(k)}(${poly([1, p, q])})^${n3}$ ise $f'(${tex(x0)})$ kaçtır?`,
        ans,
        positive: false,
        wrong: [k * n3 * u0 ** (n3 - 1), k * n3 * u0 ** n3 * du, n3 * u0 ** (n3 - 1) * du, k * u0 ** (n3 - 1) * du, -ans],
        sol: [`$f'(x) = ${tex(k * n3)}(${poly([1, p, q])})^${n3 - 1} \\cdot (${poly([2, p])})$`, `$x = ${tex(x0)}$: iç ifade $${tex(u0)}$, iç türev $${tex(du)}$`, `$${tex(k * n3)} \\cdot ${par(u0)}^${n3 - 1} \\cdot ${par(du)} = ${tex(ans)}$`],
      });
    },
    // roots
    (r, lv) => {
      const x0 = r.int(-2, 4);
      if (lv === 1) {
        const a = r.int(1, 4);
        const m = r.int(1, 5);
        const b = m * m - a * x0;
        return fracQ({
          text: `$f(x) = \\sqrt{${poly([a, b])}}$ ise $f'(${tex(x0)})$ kaçtır?`,
          ans: [a, 2 * m],
          wrong: [[1, 2 * m], [a, m], [a, 2 * m * m], [2 * a, m], [a, m * m]],
          sol: [`$f'(x) = \\frac{${a}}{2\\sqrt{${poly([a, b])}}}$`, `$x = ${tex(x0)}$: $\\sqrt{${m * m}} = ${m}$`, `$f'(${tex(x0)}) = \\frac{${a}}{${2 * m}} = ${fr(a, 2 * m)}$`],
        });
      }
      const y0 = x0 === 0 ? 2 : x0;
      if (lv === 2) {
        const m = Math.abs(y0) + r.int(1, 3);
        const p = m * m - y0 * y0;
        return fracQ({
          text: `$f(x) = \\sqrt{${poly([1, 0, p])}}$ ise $f'(${tex(y0)})$ kaçtır?`,
          ans: [y0, m],
          wrong: [[1, 2 * m], [2 * y0, m], [y0, 2 * m], [y0, m * m], [m, y0]],
          sol: [`$f'(x) = \\frac{2x}{2\\sqrt{${poly([1, 0, p])}}} = \\frac{x}{\\sqrt{${poly([1, 0, p])}}}$`, `$x = ${tex(y0)}$: $\\sqrt{${y0 * y0 + p}} = ${m}$`, `$f'(${tex(y0)}) = ${fr(y0, m)}$`],
        });
      }
      const m = r.pick([1, 2, 3, -1]);
      const p = m ** 3 - y0 * y0;
      return fracQ({
        text: `$f(x) = \\sqrt[3]{${poly([1, 0, p])}}$ ise $f'(${tex(y0)})$ kaçtır?`,
        ans: [2 * y0, 3 * m * m],
        wrong: [[2 * y0, 3 * m], [1, 3 * m * m], [2 * y0, m * m], [y0, 3 * m * m], [2 * y0, 2 * m * m]],
        sol: [`$f(x) = (${poly([1, 0, p])})^{1/3}$`, `$f'(x) = \\frac{1}{3}(${poly([1, 0, p])})^{-2/3} \\cdot 2x$`, `$x = ${tex(y0)}$: iç ifade $${tex(m ** 3)}$, $(${tex(m ** 3)})^{2/3} = ${m * m}$`, `$f'(${tex(y0)}) = \\frac{${tex(2 * y0)}}{3 \\cdot ${m * m}} = ${fr(2 * y0, 3 * m * m)}$`],
      });
    },
    // composition with given values
    (r, lv) => {
      const x0 = r.int(-2, 3);
      if (lv === 1) {
        const p = r.int(-4, 4);
        const q = r.nz(-3, 3);
        const s = r.int(-4, 4);
        const g0 = q * x0 + s;
        const ans = (2 * g0 + p) * q;
        return numQ({
          text: `$f(x) = ${poly([1, p, 0])}$ ve $g(x) = ${poly([q, s])}$ ise $(f \\circ g)'(${tex(x0)})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [2 * g0 + p, (2 * x0 + p) * q, (2 * g0 + p) + q, g0 * g0 + p * g0, -ans],
          sol: [`$(f \\circ g)'(x) = f'(g(x)) \\cdot g'(x)$`, `$g(${tex(x0)}) = ${tex(g0)}$, $g'(x) = ${tex(q)}$`, `$f'(x) = ${poly([2, p])}$, $f'(${tex(g0)}) = ${tex(2 * g0 + p)}$`, `$${tex(2 * g0 + p)} \\cdot ${par(q)} = ${tex(ans)}$`],
        });
      }
      if (lv === 2) {
        let b = r.int(-3, 5);
        if (b === x0) b += 1;
        const D = r.nz(-4, 4);
        const E = r.nz(-5, 5);
        let W = r.nz(-5, 5);
        if (W === E) W = -E;
        return numQ({
          text: `$g(${tex(x0)}) = ${tex(b)}$, $g'(${tex(x0)}) = ${tex(D)}$, $f'(${tex(x0)}) = ${tex(W)}$ ve $f'(${tex(b)}) = ${tex(E)}$ veriliyor. $h(x) = f(g(x))$ ise $h'(${tex(x0)})$ kaçtır?`,
          ans: E * D,
          positive: false,
          wrong: [W * D, E, D, E + D, W * E],
          sol: [`$h'(x) = f'(g(x)) \\cdot g'(x)$`, `$h'(${tex(x0)}) = f'(g(${tex(x0)})) \\cdot g'(${tex(x0)}) = f'(${tex(b)}) \\cdot ${par(D)}$`, `$= ${tex(E)} \\cdot ${par(D)} = ${tex(E * D)}$`],
        });
      }
      let k = r.int(-4, 4);
      if (2 * x0 + k === 0) k += 1;
      const c = x0 * x0 + k * x0;
      const du = 2 * x0 + k;
      const E = r.nz(-4, 4);
      const R = E * du;
      return numQ({
        text: `$f$ türevlenebilir bir fonksiyondur. $h(x) = f(${poly([1, k, 0])})$ ve $h'(${tex(x0)}) = ${tex(R)}$ olduğuna göre $f'(${tex(c)})$ kaçtır?`,
        ans: E,
        positive: false,
        wrong: ints([R, R * du, -E, R - du, R / (x0 + k)]),
        sol: [`$h'(x) = f'(${poly([1, k, 0])}) \\cdot (${poly([2, k])})$`, `$x = ${tex(x0)}$: iç ifade $${tex(c)}$, iç türev $${tex(du)}$`, `$f'(${tex(c)}) \\cdot ${par(du)} = ${tex(R)}$, öyleyse $f'(${tex(c)}) = ${tex(E)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Teğet ve normal
const tegetNormal: Lesson = {
  id: 'ayt-teget-normal',
  goal: 'Bir eğrinin bir noktasındaki teğet ve normal doğrusunun denklemini yazabilir, yatay teğeti ve bir doğruya paralel teğeti bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Virajlı bir yolda kayan bir araba yoldan düz çıkar: kaydığı noktadaki **teğet** doğrultusunda gider.\n\nTeğetin eğimini türev veriyor. Bir doğrunun denklemi için bir nokta ve bir eğim yeter. Öyleyse teğetin denklemini yazabiliriz.',
      viz: tanPlot((x) => 4 - 0.5 * x * x, 1, -1, [-3, 4], [-2, 6], 'yol'),
    },
    {
      k: 'explain',
      text: 'Eğimi $m$ olan ve $(x_1, y_1)$ noktasından geçen doğru: $y - y_1 = m(x - x_1)$.\n\nTeğette nokta $(a, f(a))$, eğim $f\'(a)$:\n\n$$y - f(a) = f\'(a)(x - a)$$',
      rule: 'Teğet denklemi: $y - f(a) = f\'(a)(x - a)$',
    },
    {
      k: 'example',
      text: '$f(x) = x^2 - 2x + 3$ eğrisinin $x = 2$ noktasındaki teğetinin denklemini yaz.',
      viz: tanPlot((x) => x * x - 2 * x + 3, 2, 2, [-1, 4], [-2, 8], 'y = x² − 2x + 3'),
      lines: [
        'Nokta: $f(2) = 4 - 4 + 3 = 3$, yani $(2, 3)$',
        'Türev: $f\'(x) = 2x - 2$, eğim $f\'(2) = 2$',
        'Denklem: $y - 3 = 2(x - 2)$',
        'Düzenle: $y = 2x - 1$',
      ],
    },
    {
      k: 'quiz',
      text: '$f(x) = x^3$ eğrisinin $x = 1$ noktasındaki teğeti hangisidir?',
      options: ['$y = 3x - 2$', '$y = 3x + 1$', '$y = x$', '$y = 3x - 3$', '$y = 3x$'],
      answer: 0,
      why: 'Nokta $(1, 1)$, eğim $f\'(1) = 3$. $y - 1 = 3(x - 1)$, yani $y = 3x - 2$. $y = 3x - 3$ diyen noktanın $y$ değerini eklemeyi unutmuştur.',
    },
    {
      k: 'explain',
      text: '**Normal**, değme noktasında teğete dik olan doğrudur. Dik iki doğrunun eğimleri çarpımı $-1$\'dir. Teğetin eğimi $m$ ise normalinki $-\\frac{1}{m}$.\n\nÖrnekte teğet eğimi $2$, normal: $y - 3 = -\\frac{1}{2}(x - 2)$.',
      viz: {
        t: 'plot',
        x: [-1, 5],
        y: [0.7, 5.01],
        tick: 1,
        fns: [
          { f: (x) => x * x - 2 * x + 3, tone: 'acc', label: 'eğri' },
          { f: (x) => 2 * x - 1, tone: 'warn', dash: true, label: 'teğet' },
          { f: (x) => 3 - 0.5 * (x - 2), tone: 'ok', dash: true, label: 'normal' },
        ],
        pts: [{ x: 2, y: 3, tone: 'info', label: '(2, 3)' }],
      },
      rule: 'Normalin eğimi $-\\frac{1}{f\'(a)}$ ($f\'(a) \\ne 0$). Normal: $y - f(a) = -\\frac{1}{f\'(a)}(x - a)$',
    },
    {
      k: 'explain',
      text: 'Teğet yataysa eğimi $0$\'dır: $f\'(a) = 0$. Parabolün tepe noktasında teğet yataydır.\n\nBir doğruya **paralel** teğet aranıyorsa eğimler eşittir: $f\'(a) = m$. Sürgüyle noktayı gezdir ve eğime bak.',
      viz: {
        t: 'dyn',
        param: { label: 'a', min: 0, max: 4, step: 0.5, value: 3 },
        view: (a) => tanPlot((x) => x * x - 4 * x + 5, a, 2 * a - 4, [-1, 5], [-1, 7], 'y = x² − 4x + 5'),
        caption: (a) => `$f'(${tex(a)}) = ${tex(2 * a - 4)}$. ${a === 2 ? 'Eğim $0$: teğet yatay. Bu nokta tepe noktasıdır.' : 'Eğim $0$ değil: teğet yatay değil.'}`,
      },
      rule: 'Yatay teğet: $f\'(a) = 0$. $y = mx + n$ doğrusuna paralel teğet: $f\'(a) = m$. Dik teğet: $f\'(a) = -\\frac{1}{m}$.',
    },
    {
      k: 'quiz',
      text: '$f(x) = x^2 - 6x + 1$ eğrisinin hangi noktasındaki teğeti yataydır?',
      options: ['$(3, 1)$', '$(-3, 28)$', '$(6, 1)$', '$(3, -8)$', '$(0, 1)$'],
      answer: 3,
      why: '$f\'(x) = 2x - 6 = 0$, $x = 3$. $f(3) = 9 - 18 + 1 = -8$. $(3, 1)$ diyen $y$ değerini hesaplamamış; $(-3, 28)$ diyen işareti ters almıştır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Teğet denkleminde eğim bir **sayıdır**: $f\'(a)$. $f\'(x)$ formülünü olduğu gibi yazma; önce $x = a$ yaz.\n\nNormal eğiminde iki iş var: ters çevir **ve** işaret değiştir. Yalnız birini yapmak sık bir hatadır.',
    },
    {
      k: 'input',
      text: '$f(x) = x^2 + 3x$ eğrisinin $y = 5x + 1$ doğrusuna paralel olan teğeti eğriye hangi noktada değer? O noktanın ordinatını ($y$ değerini) yaz.',
      answer: 4,
      hints: ['Paralel doğruların eğimleri eşittir: $f\'(a) = 5$.', '$f\'(x) = 2x + 3 = 5$, öyleyse $x = 1$.'],
      solution: '$2a + 3 = 5$, $a = 1$. Nokta $(1, f(1)) = (1, 4)$. Ordinat $4$.',
    },
    {
      k: 'quiz',
      text: '$f(x) = \\sqrt{x}$ eğrisinin $x = 4$ noktasındaki normalinin eğimi kaçtır?',
      options: ['$\\frac{1}{4}$', '$-4$', '$4$', '$-\\frac{1}{4}$', '$2$'],
      answer: 1,
      why: '$f\'(x) = \\frac{1}{2\\sqrt{x}}$, $f\'(4) = \\frac{1}{4}$: teğetin eğimi. Normalinki $-\\frac{1}{1/4} = -4$. $4$ diyen işareti, $-\\frac{1}{4}$ diyen ters çevirmeyi unutmuştur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1630\'lar',
      who: 'Pierre de Fermat ve René Descartes',
      text: 'Türevden önce de teğet aranıyordu. Fermat 1630\'larda bir eğrinin teğetini ve en büyük, en küçük değerlerini bulan bir yöntem geliştirdi.\n\nDescartes 1637\'de yayımlanan *Geometri* kitabında eğrinin normalini bir çember yardımıyla buldu. Newton ve Leibniz bu yöntemleri genel bir kurala bağladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bazı arabalarda farlar direksiyonla döner: ışık, virajda yolun teğeti yerine yolun kendisini aydınlatsın diye.\n\nAyna ve merceklerde yansıma normale göre hesaplanır: gelen ışık ve yansıyan ışık normalle eşit açı yapar. Çanak antenin şekli bu hesapla seçilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Teğet: $y - f(a) = f\'(a)(x - a)$.\n- Normal eğimi $-\\frac{1}{f\'(a)}$: ters çevir ve işaret değiştir.\n- Yatay teğet $f\'(a) = 0$; $y = mx + n$ doğrusuna paralel teğet $f\'(a) = m$.\n\nKarıştırma: teğetin eğimi ($f\'(a)$) ile normalin eğimi ($-\\frac{1}{f\'(a)}$).',
    },
  ],
  gens: [
    // the tangent line
    (r, lv) => {
      if (lv === 3) {
        const k = r.int(1, 6);
        const a = r.pick([1, 2, 3, 4]);
        return numQ({
          text: `$f(x) = \\frac{${k}}{x}$ eğrisine $x = ${a}$ noktasında çizilen teğet ile koordinat eksenleri arasında kalan üçgenin alanı kaç birimkaredir?`,
          ans: 2 * k,
          wrong: [k, 4 * k, k * a, 2 * k * a, k + a],
          sol: [`Nokta $(${a}, ${fr(k, a)})$; $f'(x) = -\\frac{${k}}{x^2}$, eğim $${fr(-k, a * a)}$`, `Teğet: $y = ${fr(k, a)} ${fr(-k, a * a).startsWith('-') ? '-' : '+'} ${fr(k, a * a)}(x - ${a})$`, `$y$ eksenini $${fr(2 * k, a)}$ noktasında, $x$ eksenini $${2 * a}$ noktasında keser.`, `Alan: $\\frac{1}{2} \\cdot ${2 * a} \\cdot ${fr(2 * k, a)} = ${2 * k}$`],
        });
      }
      const cf = lv === 1 ? [r.nz(-3, 3), r.int(-5, 5), r.int(-6, 6)] : [r.pick([1, -1]), r.int(-3, 3), r.int(-4, 4), r.int(-5, 5)];
      let a = r.nz(-2, 3);
      if (ev(der(cf), a) === 0) a = a === 3 ? -1 : a + 1;
      if (ev(der(cf), a) === 0) a = a === 3 ? -2 : a + 1;
      const F = ev(cf, a);
      const m = ev(der(cf), a);
      const ans = F - a * m;
      return numQ({
        text: `$f(x) = ${poly(cf)}$ eğrisine $x = ${tex(a)}$ noktasında çizilen teğet $y$ eksenini hangi noktada keser? (Noktanın ordinatını bul.)`,
        ans,
        positive: false,
        wrong: [F + a * m, F, m, cf[cf.length - 1], -ans],
        sol: [`Nokta: $f(${tex(a)}) = ${tex(F)}$. Eğim: $f'(x) = ${poly(der(cf))}$, $f'(${tex(a)}) = ${tex(m)}$`, `Teğet: $y - ${par(F)} = ${tex(m)}(x - ${par(a)})$`, `$x = 0$: $y = ${tex(F)} ${sgn(-a * m)} = ${tex(ans)}$`],
      });
    },
    // the normal line
    (r, lv) => {
      if (lv === 3) {
        const s = r.int(1, 4);
        const a = r.int(-2, 4);
        const p = s * s - a;
        const ans = s + 2 * s * a;
        return numQ({
          text: `$f(x) = \\sqrt{${poly([1, p])}}$ eğrisinin $x = ${tex(a)}$ noktasındaki normali $y$ eksenini hangi noktada keser? (Ordinatını bul.)`,
          ans,
          positive: false,
          wrong: [s - 2 * s * a, 2 * s * a, s + 2 * s, -ans, s * a + s],
          sol: [`Nokta: $f(${tex(a)}) = \\sqrt{${s * s}} = ${s}$`, `$f'(x) = \\frac{1}{2\\sqrt{${poly([1, p])}}}$, teğet eğimi $${fr(1, 2 * s)}$`, `Normal eğimi: $${tex(-2 * s)}$. Normal: $y - ${s} = ${tex(-2 * s)}(x - ${par(a)})$`, `$x = 0$: $y = ${s} ${sgn(2 * s * a)} = ${tex(ans)}$`],
        });
      }
      const p = r.pick([1, -1, 2]);
      const a = r.int(-2, 3);
      const m = r.pick([1, 2, 3, -1, -2, -3]);
      const F = r.int(-3, 3);
      const q = m - 2 * p * a;
      const c = p * a * a - m * a + F;
      if (lv === 1) {
        return fracQ({
          text: `$f(x) = ${poly([p, q, c])}$ eğrisinin $x = ${tex(a)}$ noktasındaki normalinin eğimi kaçtır?`,
          ans: [-1, m],
          wrong: [[1, m], [-m, 1], [m, 1], [-1, F], [1, F]],
          sol: [`$f'(x) = ${poly([2 * p, q])}$, teğet eğimi $f'(${tex(a)}) = ${tex(m)}$`, `Normal eğimi: $-\\frac{1}{${tex(m)}} = ${fr(-1, m)}$`],
        });
      }
      const ans = a + m * F;
      return numQ({
        text: `$f(x) = ${poly([p, q, c])}$ eğrisinin $x = ${tex(a)}$ noktasındaki normali $x$ eksenini hangi noktada keser? (Apsisini bul.)`,
        ans,
        positive: false,
        wrong: ints([a - m * F, m * F, a + F / m, a - F / m, -ans]),
        sol: [`Nokta $(${tex(a)}, ${tex(F)})$, teğet eğimi $${tex(m)}$, normal eğimi $${fr(-1, m)}$`, `Normal: $y - ${par(F)} = ${fr(-1, m)}(x - ${par(a)})$`, `$y = 0$: $x - ${par(a)} = ${tex(m)} \\cdot ${par(F)}$`, `$x = ${tex(ans)}$`],
      });
    },
    // horizontal and parallel tangents
    (r, lv) => {
      if (lv === 3) {
        let [s, t] = two(r, -3, 4);
        if ((s + t) % 2 !== 0) t += t < 4 ? 1 : -3;
        if (s === t) t = s + 2;
        const a = (-3 * (s + t)) / 2;
        const b = 3 * s * t;
        return numQ({
          text: `$f(x) = x^3 + ax^2 + bx$ eğrisine $x = ${tex(s)}$ ve $x = ${tex(t)}$ noktalarında çizilen teğetler yataydır. Buna göre $a + b$ kaçtır?`,
          ans: a + b,
          positive: false,
          wrong: [-(a + b), a - b, s + t + s * t, b - a, 3 * s * t + 3 * (s + t)],
          sol: [`$f'(x) = 3x^2 + 2ax + b$; kökleri $${tex(s)}$ ve $${tex(t)}$.`, `Öyleyse $f'(x) = 3${s === 0 ? 'x' : `(${poly([1, -s])})`}(${poly([1, -t])}) = ${poly([3, -3 * (s + t), 3 * s * t])}$`, `$2a = ${tex(-3 * (s + t))}$, $a = ${tex(a)}$; $b = ${tex(b)}$`, `$a + b = ${tex(a + b)}$`],
        });
      }
      if (lv === 1) {
        const p = r.nz(-3, 3);
        const h = r.int(-3, 3);
        const c = r.int(-5, 5);
        const b = -2 * p * h;
        const f = (x: number) => p * x * x + b * x + c;
        return numQ({
          text: `$f(x) = ${poly([p, b, c])}$ eğrisinin teğeti yatay olan noktasının ordinatı kaçtır?`,
          ans: f(h),
          positive: false,
          wrong: [c, f(-h), h, -f(h), f(h + 1)],
          sol: [`$f'(x) = ${poly([2 * p, b])} = 0$, öyleyse $x = ${tex(h)}$`, `$f(${tex(h)}) = ${tex(f(h))}$`],
        });
      }
      const x1 = r.int(-3, 3);
      const m = r.nz(-5, 5);
      const n = r.int(-5, 5);
      const p = m - 2 * x1;
      const q = r.int(-5, 5);
      const y1 = x1 * x1 + p * x1 + q;
      return numQ({
        text: `$f(x) = ${poly([1, p, q])}$ eğrisinin $y = ${poly([m, n])}$ doğrusuna paralel olan teğeti eğriye hangi noktada değer? Noktanın ordinatını bul.`,
        ans: y1,
        positive: false,
        wrong: [m * x1 + n, x1, x1 * x1 - p * x1 + q, m, -y1],
        sol: [`Paralel: eğimler eşit. $f'(x) = ${poly([2, p])} = ${tex(m)}$`, `$x = ${tex(x1)}$`, `$f(${tex(x1)}) = ${tex(y1)}$`],
      });
    },
  ],
};

export default [degisimOrani, turevTanim, turevKurallar, carpimBolum, zincir, tegetNormal] satisfies Lesson[];
