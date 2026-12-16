// Üniversite · Sayısal analiz
import type { Lesson } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, poly, simp, tex } from '../../core/num';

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
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;

/** a number in scientific notation for LaTeX: 1{,}23 \cdot 10^{-5} */
function sci(x: number): string {
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  let m = Math.round((x / 10 ** e) * 100) / 100;
  let k = e;
  if (Math.abs(m) >= 10) {
    m /= 10;
    k += 1;
  }
  return k === 0 ? tex(m) : `${tex(m)} \\cdot 10^{${k}}`;
}

/** like sci, with `d` digits after the decimal comma */
function sciD(x: number, d: number): string {
  if (x === 0) return '0';
  const [m, e] = x.toExponential(d).split('e');
  const k = Number(e);
  const ms = m.replace('.', '{,}');
  return k === 0 ? ms : `${ms} \\cdot 10^{${k}}`;
}

/** x with at most d decimals, for LaTeX: 0{,}0999 */
const dec = (x: number, d: number) => x.toFixed(d).replace(/\.?0+$/, '').replace('.', '{,}');

/** an index as Unicode subscript digits: 12 → ₁₂ */
const sub = (n: number) => String(n).replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)]);

const horner = (c: number[], x: number) => c.reduce((s, a) => s * x + a, 0);

/** the value at x of the polynomial through (xs[i], ys[i]) (Lagrange form) */
function lagrange(xs: number[], ys: number[], x: number): number {
  let s = 0;
  for (let i = 0; i < xs.length; i++) {
    let L = 1;
    for (let j = 0; j < xs.length; j++) if (j !== i) L *= (x - xs[j]) / (xs[i] - xs[j]);
    s += ys[i] * L;
  }
  return s;
}

// ---------------------------------------------------------------- Bilgisayarda sayılar ve hata
const kayanNokta: Lesson = {
  id: 'uni-kayan-nokta',
  goal: 'Kayan noktalı sayıların neden yuvarlama hatası taşıdığını açıklayabilir, mutlak ve göreli hatayı hesaplayabilir ve yok etme hatasından kaçınan biçimi seçebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Hemen her programlama dilinde $0,1 + 0,2$ işleminin sonucu $0,3$ değil, $0,30000000000000004$ çıkar. "$0,1 + 0,2 = 0,3$ mü?" sorusuna bilgisayar "hayır" der.\n\nBilgisayar yanlış mı toplar? Hayır: sayıları baştan tam saklayamaz.',
      viz: {
        t: 'table',
        head: ['', '$0,1 + 0,2$'],
        rows: [
          ['Kâğıtta', { s: '$0,3$', tone: 'ok' }],
          ['Bilgisayarda', { s: '$0,30000000000000004$', tone: 'err' }],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Bilgisayar sayıları ikilik tabanda saklar. Ondalıkta $\\tfrac{1}{3} = 0,333\\dots$ bitmez; ikilikte de $\\tfrac{1}{10}$ bitmez:\n\n$$0,1 = 0,0\\overline{0011}_2$$\n\nSonsuz açılım belli bir basamakta kesilir; saklanan sayı $0,1$\'e yalnız çok yakındır.',
      rule: 'Sade bir kesir, ancak paydası $2$\'nin bir kuvveti ise ikilik tabanda sonlu yazılır.',
      viz: {
        t: 'dyn',
        param: { label: 'İkilik basamak sayısı $n$', min: 1, max: 24, step: 1, value: 4 },
        play: true,
        view: (n) => {
          const v = Math.floor(0.1 * 2 ** n) / 2 ** n;
          return { t: 'numline', min: 0, max: 0.1, step: 0.01, labelEvery: 5, marks: [{ x: v, tone: 'acc' }, { x: 0.1, tone: 'ok' }], ranges: v < 0.1 ? [{ from: v, to: 0.1, tone: 'warn' }] : [] };
        },
        caption: (n) => {
          const v = Math.floor(0.1 * 2 ** n) / 2 ** n;
          return `$n = ${n}$: $${dec(v, 8)}$, eksik $${sciD(0.1 - v, 1)}$.`;
        },
      },
    },
    {
      k: 'explain',
      text: 'Bir **kayan noktalı sayı** $\\pm m \\cdot 2^e$ biçimindedir: $m$ belli sayıda bitle yazılan **anlamlı kısım**, $e$ üstür. Yaygın "double" türünde $m$ için $53$ bit vardır.\n\n$1$ ile ondan büyük ilk sayı arasındaki fark **makine epsilonu**dur: $\\varepsilon = 2^{-52} \\approx 2,2 \\cdot 10^{-16}$.\n\nTahtada $2$ bitlik oyuncak sistem ($\\varepsilon = 2^{-2}$): aralar her ikilikte iki katına çıkar.',
      rule: 'Double sayıda göreli yuvarlama hatası en çok $\\varepsilon / 2 \\approx 1,1 \\cdot 10^{-16}$\'dır ($\\varepsilon = 2^{-52}$).',
      viz: {
        t: 'numline',
        min: 1,
        max: 8,
        step: 1,
        // 1,b1b2 · 2^e for e = 0, 1, 2, and 8
        marks: [0, 1, 2].flatMap((e) => Array.from({ length: 4 }, (_, j) => ({ x: (1 + j / 4) * 2 ** e, tone: (['acc', 'info', 'vio'] as const)[e] }))).concat([{ x: 8, tone: 'acc' }]),
        jumps: [{ from: 1, to: 1.25, label: 'ε' }, { from: 4, to: 5, label: '4ε' }],
      },
    },
    {
      k: 'quiz',
      text: 'Hangi sayı ikilik tabanda sonlu sayıda basamakla tam yazılır?',
      options: ['$0,1$', '$0,3$', '$\\tfrac{1}{3}$', '$0,375$', '$0,2$'],
      answer: 3,
      why: '$0,375 = \\tfrac{3}{8}$ ve $8 = 2^3$: $0,011_2$. Diğerlerinin sade paydası $10$, $5$ ya da $3$; içinde $2$\'den başka asal çarpan var, açılım sonsuzdur.',
    },
    {
      k: 'explain',
      text: '$x$ gerçek değer, $\\tilde{x}$ yaklaşık değer olsun. **Mutlak hata** $|x - \\tilde{x}|$, **göreli hata** $\\frac{|x - \\tilde{x}|}{|x|}$.\n\nBir metre için $1$ cm hata küçüktür; $2$ cm\'lik bir vida için büyüktür. Göreli hata bu farkı ölçer ve kayan noktada sınırlı olan odur.',
      rule: 'Mutlak hata $|x - \\tilde{x}|$; göreli hata $|x - \\tilde{x}| / |x|$.',
      viz: {
        t: 'table',
        head: ['', 'Gerçek', 'Mutlak hata', 'Göreli hata'],
        rows: [
          ['Metre', '$100$ cm', '$1$ cm', { s: '$0,01$', tone: 'ok' }],
          ['Vida', '$2$ cm', '$1$ cm', { s: '$0,5$', tone: 'err' }],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Tablo, bilgisayarın gerçekten hesapladığı $(1 + 10^{-k}) - 1$ sonucunu gösterir. Sürgüyle $k$\'yı büyüt. $1$\'e eklenen küçük sayı yuvarlamada kaybolur: yakın iki sayıyı çıkarınca göreli hata büyür. Buna **yok etme** denir.',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: 1, max: 17, step: 1, value: 8 },
        view: (k) => {
          const exact = 10 ** -k;
          const got = 1 + exact - 1;
          return { t: 'table', head: ['', 'değer'], rows: [['Doğru sonuç', `$10^{-${k}}$`], ['Bilgisayar', `$${sci(got)}$`], ['Göreli hata', `$${sci(Math.abs(got - exact) / exact)}$`]] };
        },
        caption: (k) => {
          const exact = 10 ** -k;
          const got = 1 + exact - 1;
          if (got === 0) return 'Sonuç $0$: bütün basamaklar kayboldu.';
          const d = Math.max(0, Math.round(-Math.log10(Math.abs(got - exact) / exact)));
          return `Yaklaşık $${d}$ doğru basamak kaldı (double\'da $16$ civarı).`;
        },
      },
    },
    {
      k: 'example',
      text: '$0,1 + 0,2$ neden $0,3$ etmiyor?',
      lines: [
        '$0,1$ en yakın double sayıya yuvarlanır: $0,1000000000000000055\\dots$',
        '$0,2$ de yuvarlanır: $0,200000000000000011\\dots$',
        'Toplam ve sonra yeniden yuvarlama: $0,3000000000000000444\\dots$',
        '$0,3$ ise $0,299999999999999988\\dots$ diye saklanır. İki sayı farklıdır.',
        'Fark $5,5 \\cdot 10^{-17}$ kadar; göreli hata $\\varepsilon$ düzeyinde.',
        'Ders: ondalıklı sayıları $==$ ile değil, $|a - b| < \\text{tolerans}$ ile karşılaştır.',
      ],
      viz: {
        t: 'geo',
        // consecutive doubles near 0.3, 2^-54 apart; the true 0.3 is 0.2 of a gap above the stored one
        pts: { A: [-1, 0], P: [0, 0], T: [0.2, 0], Q: [1, 0], B: [2, 0], U: [0, 0.75], D: [0, -0.75] },
        segs: [{ s: 'AB', tone: 'dim' }],
        hide: ['U', 'D'],
        noName: ['A', 'P', 'T', 'Q', 'B'],
        ptTone: { P: 'info', T: 'ok', Q: 'err' },
        texts: [
          { at: [0.2, 0.42], s: 'gerçek 0,3', tone: 'ok' },
          { at: [-0.15, -0.42], s: 'saklanan 0,3', tone: 'info' },
          { at: [1.15, -0.42], s: '0,1 + 0,2', tone: 'err' },
        ],
        note: 'Noktalar art arda gelen double sayılar; aralık 2⁻⁵⁴ ≈ 5,55 · 10⁻¹⁷.',
      },
    },
    {
      k: 'input',
      text: 'Bir uzunluğun gerçek değeri $250$ mm, ölçülen değeri $247,5$ mm. Göreli hata kaçtır? (Ondalık sayı olarak yaz.)',
      answer: '0,01',
      hints: ['Önce mutlak hatayı bul.', 'Mutlak hatayı gerçek değere böl.'],
      viz: {
        t: 'numline',
        min: 246,
        max: 251,
        step: 0.5,
        labelEvery: 2,
        marks: [{ x: 250, label: 'gerçek', tone: 'ok' }, { x: 247.5, label: 'ölçülen', tone: 'info' }],
        ranges: [{ from: 247.5, to: 250, tone: 'warn' }],
      },
      solution: 'Mutlak hata $|250 - 247,5| = 2,5$. Göreli hata $2,5 / 250 = 0,01$ (yüzde 1).',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Yok etme formülü değiştirerek önlenir. $x$ büyükken $\\sqrt{x + 1} - \\sqrt{x}$ yakın iki sayının farkıdır. Eşleniğiyle çarp:\n\n$$\\sqrt{x + 1} - \\sqrt{x} = \\frac{1}{\\sqrt{x + 1} + \\sqrt{x}}$$\n\nSağdaki biçimde çıkarma yok.',
      viz: {
        t: 'dyn',
        param: { label: '$x = 10^k$ için $k$', min: 1, max: 16, step: 1, value: 8 },
        view: (k) => {
          const x = 10 ** k;
          const bad = Math.sqrt(x + 1) - Math.sqrt(x);
          const good = 1 / (Math.sqrt(x + 1) + Math.sqrt(x));
          const off = Math.abs(bad - good) / good > 1e-6;
          return { t: 'table', rows: [['$\\sqrt{x + 1} - \\sqrt{x}$', off ? { s: `$${sciD(bad, 5)}$`, tone: 'err' } : `$${sciD(bad, 5)}$`], ['$1 / (\\sqrt{x + 1} + \\sqrt{x})$', { s: `$${sciD(good, 5)}$`, tone: 'ok' }]] };
        },
        caption: (k) => {
          const x = 10 ** k;
          const bad = Math.sqrt(x + 1) - Math.sqrt(x);
          const good = 1 / (Math.sqrt(x + 1) + Math.sqrt(x));
          const rel = Math.abs(bad - good) / good;
          return `$x = 10^{${k}}$: ${bad === 0 ? 'çıkarma her basamağı yok etti.' : rel > 1e-6 ? `üstteki biçimin göreli hatası $${sciD(rel, 1)}$.` : 'iki biçim aynı.'}`;
        },
      },
    },
    {
      k: 'quiz',
      text: '$x$ çok küçük ($x \\approx 10^{-9}$) iken $1 - \\cos x$ için hangi formül sayısal olarak en güvenilirdir?',
      options: ['$1 - \\cos x$', '$2\\sin^2(x/2)$', '$\\cos 0 - \\cos x$', '$1 - \\sqrt{1 - \\sin^2 x}$', '$(1 - \\cos x)(1 + \\cos x)$'],
      answer: 1,
      why: '$\\cos x$, $1$\'e çok yakın: doğrudan çıkarma bütün basamakları yok eder. $2\\sin^2(x/2)$ eşit bir ifadedir ama çıkarma içermez. Diğerleri yine $1$\'e yakın iki sayıyı çıkarır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1985',
      who: 'William Kahan ve IEEE 754 komitesi',
      text: '1980\'lere kadar her bilgisayar üreticisi kayan noktalı sayıları başka biçimde saklıyordu; aynı program farklı makinelerde farklı sonuç veriyordu.\n\nKahan\'ın öncülük ettiği IEEE 754 standardı, sayıların biçimini ve yuvarlama kurallarını herkes için aynı yaptı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- 1991\'de bir Patriot füze savunma sistemi, $0,1$ saniyenin kesilerek saklanması yüzünden $100$ saat çalıştıktan sonra yaklaşık $0,34$ saniye kaymıştı; bir füzeyi kaçırdı.\n- 1996\'da Ariane 5 roketi, büyük bir kayan noktalı sayı küçük bir tam sayı türüne sığmayınca düştü.\n- Bankalar parayı kuruş cinsinden tam sayıyla tutar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Kayan nokta: $\\pm m \\cdot 2^e$; çoğu ondalık sayı tam saklanamaz.\n- Double\'da göreli hata en çok $\\approx 10^{-16}$.\n- Yakın sayıların farkı göreli hatayı büyütür; formülü yeniden yaz.\n\nKarıştırma: mutlak hata ile göreli hata. Kayan noktada sınırlı olan göreli hatadır.',
    },
  ],
  gens: [
    // absolute and relative error
    (r, lv) => {
      if (lv === 1) {
        const x = r.int(100, 999) / 10;
        const e = r.nz(-9, 9) / 100;
        const xt = r6(x + e);
        return numQ({
          text: `Gerçek değer $${tex(x)}$, yaklaşık değer $${tex(xt)}$. Mutlak hata kaçtır?`,
          ans: Math.abs(e),
          wrong: [r6(Math.abs(e) / x), r6(Math.abs(e) * 10), r6(Math.abs(e) / 10), r6(x - Math.abs(e))],
          sol: [`$|${tex(x)} - ${tex(xt)}| = ${tex(Math.abs(e))}$`],
        });
      }
      if (lv === 2) {
        const x = r.pick([20, 25, 40, 50, 80, 125, 200, 250, 400, 500]);
        const e = r.pick([0.5, 1, 2, 2.5, 4, 5]);
        const xt = x - e;
        return numQ({
          text: `Gerçek değer $${tex(x)}$, ölçülen değer $${tex(xt)}$. Göreli hata kaçtır?`,
          ans: r6(e / x),
          wrong: [e, r6(e / xt), r6((e / x) * 100), r6(e / x / 10)],
          sol: [`Mutlak hata: $${tex(e)}$`, `Göreli hata: $${tex(e)} / ${tex(x)} = ${tex(r6(e / x))}$`],
        });
      }
      const a = r.int(1, 5);
      const b = r.int(1, 5);
      const op = r.pick(['çarpım', 'bölüm']);
      return numQ({
        text: `$x$ değeri yüzde $${a}$, $y$ değeri yüzde $${b}$ göreli hatayla ölçülüyor. $${op === 'çarpım' ? 'x \\cdot y' : 'x / y'}$ için göreli hatanın birinci mertebe üst sınırı yüzde kaçtır?`,
        ans: a + b,
        wrong: [a * b, Math.abs(a - b) || a + b + 1, (a + b) / 2, Math.max(a, b)],
        sol: ['$\\ln$ al: $\\ln(xy) = \\ln x + \\ln y$ ve $\\ln(x/y) = \\ln x - \\ln y$.', 'Türev: göreli hatalar $\\frac{dx}{x}$ ve $\\frac{dy}{y}$ toplanır ya da çıkarılır.', `En kötü durumda mutlak değerler toplanır: yüzde $${a} + ${b} = ${a + b}$`],
      });
    },
    // which number is exact in binary
    (r, lv) => {
      const good = lv === 1 ? [[1, 2], [1, 4], [3, 4], [1, 8], [5, 8]] : lv === 2 ? [[3, 8], [7, 8], [5, 16], [9, 16], [3, 16]] : [[13, 32], [21, 64], [11, 32], [27, 64], [7, 32]];
      const bad = [[1, 10], [1, 5], [3, 10], [1, 3], [2, 5], [7, 10], [1, 6], [3, 5], [9, 20], [11, 25], [1, 12]];
      const [n, d] = r.pick(good);
      const dec = (a: number, b: number) => `$${tex(r6(a / b))}$`;
      const show = (a: number, b: number) => (b % 3 === 0 || b === 12 ? `$\\tfrac{${a}}{${b}}$` : dec(a, b));
      const right = show(n, d);
      return mcq({
        text: 'Hangi sayı ikilik tabanda sonlu sayıda basamakla tam yazılır?',
        right,
        wrong: four(right, r.shuffle(bad).map(([a, b]) => show(a, b))),
        sol: [`${right} $= \\frac{${n}}{${d}}$ ve $${d} = 2^{${Math.log2(d)}}$.`, 'Paydası $2$\'nin kuvveti olan sade kesir ikilikte sonlu yazılır.', 'Diğerlerinin sade paydasında $3$ ya da $5$ çarpanı var: açılım sonsuzdur.'],
      });
    },
    // a toy floating point system
    (r, lv) => {
      const t = r.int(2, 5);
      if (lv === 1)
        return numQ({
          text: `Bir oyuncak sistemde sayılar $1,b_1b_2\\dots b_{${t}} \\cdot 2^e$ biçiminde ($${t}$ ikilik basamak). $1$\'den büyük ilk sayı kaçtır?`,
          ans: 1 + 2 ** -t,
          wrong: [1 + 2 ** -(t - 1), 1 + 2 ** -(t + 1), 1 + 10 ** -t, 2],
          sol: [`$1 = 1,${'0'.repeat(t)}_2$. Son basamağı $1$ yap.`, `$1 + 2^{-${t}} = ${tex(1 + 2 ** -t)}$`],
        });
      if (lv === 2) {
        const e = r.int(1, 3);
        return numQ({
          text: `Bir oyuncak sistemde sayılar $1,b_1b_2\\dots b_{${t}} \\cdot 2^e$ biçiminde. $2^{${e}}$ ile $2^{${e + 1}}$ arasında art arda gelen iki sayının farkı kaçtır?`,
          ans: 2 ** (e - t),
          wrong: [2 ** -t, 2 ** (e - t + 1), 2 ** e / t, 2 ** (e - t - 1)],
          sol: [`Bu aralıkta üs $e = ${e}$.`, `Son basamağın değeri $2^{-${t}}$; üsle çarp: $2^{-${t}} \\cdot 2^{${e}} = ${tex(2 ** (e - t))}$`, 'Sayılar büyüdükçe aralar açılır; göreli aralık sabit kalır.'],
        });
      }
      const k = r.int(2, 4);
      return numQ({
        text: `Bir oyuncak sistemde sayılar $1,b_1b_2\\dots b_{${t}} \\cdot 2^e$ biçiminde, $e$ tam sayı. $[1, 2^{${k}})$ aralığında bu sistemde kaç sayı vardır?`,
        ans: k * 2 ** t,
        wrong: [2 ** t, 2 ** (t + k), k * 2 ** (t - 1), (k + 1) * 2 ** t],
        sol: [`Her üs için $${t}$ basamak serbest: $2^{${t}} = ${2 ** t}$ sayı.`, `$[1, 2^{${k}})$ aralığında $e = 0, 1, \\dots, ${k - 1}$: $${k}$ üs.`, `Toplam: $${k} \\cdot ${2 ** t} = ${k * 2 ** t}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Kök bulma: ikiye bölme ve Newton
const newtonSteps = (x0: number, n: number) => {
  const xs = [x0];
  for (let i = 0; i < n + 1; i++) {
    const x = xs[xs.length - 1];
    xs.push(x - (x * x - 2) / (2 * x));
  }
  return xs;
};

/** the interval [a, b] after n bisection steps for x² − 2 on [0, 2] */
const bisect = (n: number): [number, number] => {
  let a = 0;
  let b = 2;
  for (let i = 0; i < n; i++) {
    const m = (a + b) / 2;
    if (m * m - 2 < 0) a = m;
    else b = m;
  }
  return [a, b];
};

const newtonYontemi: Lesson = {
  id: 'uni-newton-yontemi',
  goal: 'İkiye bölme ve Newton yöntemini uygulayabilir, adım sayısını hata payından hesaplayabilir ve iki yöntemin yakınsama hızını karşılaştırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$x^5 + x - 1 = 0$ denkleminin kökleri için köklü bir formül yoktur; Abel bunun imkânsız olduğunu gösterdi. Hesap makinesinin $\\sqrt{2}$ tuşu da bir formülden okumaz.\n\nİkisinde de çözüm: kökü adım adım sıkıştıran bir **algoritma**.',
      viz: {
        t: 'plot',
        x: [-0.6, 1.4],
        y: [-2.5, 3],
        fns: [{ f: (x) => x ** 5 + x - 1, tone: 'fg', label: 'y = x⁵ + x − 1' }],
        pts: [{ x: 0.7549, y: 0, tone: 'warn', label: 'kök = ?' }],
      },
    },
    {
      k: 'explain',
      text: '**İkiye bölme**: $f$ sürekli ve $f(a) \\cdot f(b) < 0$ ise $[a, b]$\'de kök var (ara değer teoremi). Orta nokta $m$\'de $f$\'nin işaretine bak; işaretin değiştiği yarıyı tut.\n\nHer adımda aralık yarıya iner: $n$ adım sonra uzunluk $\\frac{b - a}{2^n}$ olur.',
      rule: 'İkiye bölme: $n$ adım sonra kök, uzunluğu $(b - a)/2^n$ olan bir aralıktadır.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım $n$', min: 0, max: 8, step: 1, value: 0 },
        play: true,
        view: (n) => {
          const [a, b] = bisect(n);
          const f = (x: number) => x * x - 2;
          const big = b - a >= 0.25;
          return {
            t: 'plot',
            x: [-0.1, 2.1],
            y: [-2.5, 2.5],
            fns: [{ f, tone: 'fg', label: 'y = x² − 2' }],
            segs: [{ a: [a, 0], b: [b, 0], tone: 'acc' }, { a: [a, 0], b: [a, f(a)], tone: 'dim', dash: true }, { a: [b, 0], b: [b, f(b)], tone: 'dim', dash: true }],
            pts: [{ x: a, y: f(a), tone: 'info', label: big ? '−' : undefined }, { x: b, y: f(b), tone: 'ok', label: big ? '+' : undefined }, { x: (a + b) / 2, y: 0, tone: 'warn' }],
          };
        },
        caption: (n) => {
          const [a, b] = bisect(n);
          return `Kök $[${tex(a)}; ${tex(b)}]$ aralığında; uzunluk $2/2^{${n}} ${r6(b - a) === b - a ? '=' : '\\approx'} ${tex(r6(b - a))}$.`;
        },
      },
    },
    {
      k: 'input',
      text: '$[0, 8]$ aralığında ikiye bölmeye başlıyorsun. Aralık uzunluğunun $0,01$\'den küçük olması için en az kaç adım gerekir?',
      answer: 10,
      hints: ['$8 / 2^n < 0,01$ olmalı.', '$2^n > 800$. $2^9 = 512$, $2^{10} = 1024$.'],
      viz: { t: 'chart', kind: 'bar', title: 'Aralık uzunluğu', data: [0, 1, 2, 3, 4, 5].map((n) => ({ label: `n = ${n}`, value: 8 / 2 ** n })) },
      solution: '$8 / 2^n < 0,01$ ise $2^n > 800$. $2^9 = 512$ yetmez, $2^{10} = 1024$ yeter: $n = 10$.',
    },
    {
      k: 'explain',
      text: '**Newton yöntemi**: $x_n$\'de eğriye teğet çiz. Teğet $y = f(x_n) + f\'(x_n)(x - x_n)$; $x$ eksenini kestiği yer yeni tahmindir:\n\n$$x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}$$\n\nFikir: eğriyi yerel olarak doğruyla değiştir, doğrunun kökünü al.',
      rule: 'Newton: $x_{n+1} = x_n - f(x_n) / f\'(x_n)$.',
      viz: {
        t: 'plot',
        x: [0.9, 2.4],
        y: [-1.2, 3.2],
        // f = x² − 2 at xₙ = 2: f = 2, f' = 4, so xₙ₊₁ = 1.5
        fns: [{ f: (x) => x * x - 2, tone: 'fg', label: 'y = f(x)' }, { f: (x) => 2 + 4 * (x - 2), tone: 'acc', dash: true, label: 'teğet' }],
        segs: [{ a: [2, 0], b: [2, 2], tone: 'ok', label: 'f(xₙ)' }],
        pts: [{ x: 2, y: 2, tone: 'acc' }, { x: 2, y: 0, tone: 'acc', label: 'xₙ' }, { x: 1.5, y: 0, tone: 'info', label: 'xₙ₊₁' }],
      },
    },
    {
      k: 'explain',
      text: '$f(x) = x^2 - 2$ ve $x_0 = 3$. Oynat: her adımda teğeti çiz, teğetin $x$ eksenini kestiği yere geç. Tahminler kökü $\\sqrt{2}$\'ye hızla yaklaşır.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 8, step: 1, value: 0 },
        play: true,
        // even s: the tangent at x_k; odd s: the tangent meets the axis at x_(k+1)
        view: (s) => {
          const k = Math.floor(s / 2);
          const xs = newtonSteps(3, 4);
          const x = xs[k];
          const y = x * x - 2;
          const nx = xs[k + 1];
          const pts: { x: number; y: number; tone: 'acc' | 'info'; label?: string }[] = [{ x, y, tone: 'acc', label: `x${sub(k)}` }];
          const segs: { a: [number, number]; b: [number, number]; tone: 'dim'; dash: true }[] = [{ a: [x, 0], b: [x, y], tone: 'dim', dash: true }];
          if (s % 2) pts.push({ x: nx, y: 0, tone: 'info', label: x - nx > 0.15 ? `x${sub(k + 1)}` : undefined });
          return { t: 'plot', x: [0, 3.5], y: [-2.5, 8], fns: [{ f: (t) => t * t - 2, tone: 'fg', label: 'y = x² − 2' }, { f: (t) => y + 2 * x * (t - x), tone: 'acc', dash: true }], pts, segs };
        },
        caption: (s) => {
          const k = Math.floor(s / 2);
          const xs = newtonSteps(3, 4);
          if (s % 2 === 0) return `$x_{${k}} = ${tex(r6(xs[k]))}$ noktasında teğet.`;
          return `Teğet ekseni $x_{${k + 1}} = ${tex(r6(xs[k + 1]))}$\'de keser. Hata $\\approx ${sci(Math.abs(xs[k + 1] - Math.SQRT2))}$.`;
        },
      },
    },
    {
      k: 'example',
      text: '$\\sqrt{2}$\'yi Newton yöntemiyle $x_0 = 1$\'den başlayarak hesapla.',
      lines: [
        '$f(x) = x^2 - 2$, $f\'(x) = 2x$. Adım: $x_{n+1} = x_n - \\frac{x_n^2 - 2}{2x_n} = \\frac{1}{2}\\left(x_n + \\frac{2}{x_n}\\right)$',
        '$x_1 = \\frac{1}{2}(1 + 2) = 1,5$',
        '$x_2 = \\frac{1}{2}(1,5 + 1,3333) = 1,41667$',
        '$x_3 = 1,4142157$; gerçek $\\sqrt{2} = 1,4142136$',
        'Doğru basamaklar: $1$, $3$, $6$. Her adımda yaklaşık ikiye katlanıyor.',
      ],
      viz: {
        t: 'table',
        head: ['$n$', '$x_n$', 'hata'],
        rows: newtonSteps(1, 3).map((x, i) => [`$${i}$`, `$${dec(x, 10)}$`, `$${sci(Math.abs(x - Math.SQRT2))}$`]),
      },
    },
    {
      k: 'explain',
      text: 'Neden bu kadar hızlı? Kök $r$, hata $e_n = x_n - r$ olsun. Taylor açılımından $e_{n+1} \\approx \\frac{f\'\'(r)}{2f\'(r)} e_n^2$ çıkar: **karesel yakınsama**.\n\nİkiye bölmede ise $e_{n+1} \\approx e_n / 2$: **doğrusal yakınsama**, adım başına yalnız bir ikilik basamak.',
      rule: 'Newton (basit kökte) karesel yakınsar: $|e_{n+1}| \\approx C|e_n|^2$. İkiye bölme doğrusal: hata her adımda yarıya iner.',
      viz: (() => {
        // log10 of the errors for √2: Newton from x0 = 1, bisection bound 2^-n on [1, 2]
        const ln = newtonSteps(1, 3).map((x) => Math.log10(Math.abs(x - Math.SQRT2)));
        return {
          t: 'plot',
          x: [0, 4.6],
          y: [-13, 1],
          xLabel: 'n',
          yLabel: 'log₁₀ hata',
          fns: [{ f: (n) => -n * Math.log10(2), tone: 'info' }],
          segs: ln.slice(1).map((y, i) => ({ a: [i, ln[i]] as [number, number], b: [i + 1, y] as [number, number], tone: 'acc' as const })),
          pts: ln.map((y, i) => ({ x: i, y, tone: 'acc' as const })),
          texts: [{ at: [3.2, -10], s: 'Newton', tone: 'acc' }, { at: [3.4, -3], s: 'ikiye bölme', tone: 'info' }],
        };
      })(),
    },
    {
      k: 'quiz',
      text: '$a > 0$ için $f(x) = x^2 - a$ fonksiyonuna Newton yöntemi uygulanınca adım formülü hangisi olur?',
      options: ['$x_{n+1} = x_n - \\frac{x_n}{2}$', '$x_{n+1} = \\frac{x_n + a}{2}$', '$x_{n+1} = \\frac{1}{2}\\left(x_n + \\frac{a}{x_n}\\right)$', '$x_{n+1} = \\frac{a}{x_n}$', '$x_{n+1} = x_n - (x_n^2 - a)$'],
      answer: 2,
      why: '$x_n - \\frac{x_n^2 - a}{2x_n} = \\frac{2x_n^2 - x_n^2 + a}{2x_n} = \\frac{1}{2}(x_n + a/x_n)$. $a/x_n$ tek başına iki değer arasında gidip gelir; son şık türeve bölmeyi unutur.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Newton her zaman yakınsamaz. $f\'(x_n) = 0$ ise adım tanımsızdır. Kötü başlangıç döngüye girebilir: $f(x) = x^3 - 2x + 2$ için $x_0 = 0$ alırsan $x_1 = 1$, $x_2 = 0$, ... sonsuza kadar döner.\n\nGüvenli yol: önce ikiye bölmeyle kökü sıkıştır, sonra Newton\'a geç.',
      viz: {
        t: 'plot',
        x: [-2.2, 1.8],
        y: [-1.5, 3.5],
        fns: [{ f: (x) => x ** 3 - 2 * x + 2, tone: 'fg', label: 'y = x³ − 2x + 2' }],
        // tangent at 0 meets the axis at 1, tangent at 1 meets it at 0
        segs: [
          { a: [0, 2], b: [1, 0], tone: 'acc', arrow: true },
          { a: [1, 0], b: [1, 1], tone: 'dim', dash: true },
          { a: [1, 1], b: [0, 0], tone: 'acc', arrow: true },
          { a: [0, 0], b: [0, 2], tone: 'dim', dash: true },
        ],
        pts: [{ x: 0, y: 0, tone: 'err', label: 'x₀ = x₂' }, { x: 1, y: 0, tone: 'err', label: 'x₁' }, { x: -1.7693, y: 0, tone: 'ok', label: 'kök' }],
      },
    },
    {
      k: 'quiz',
      text: '$f(x) = x^3 - 2x - 5$ ve $x_0 = 2$. Newton yönteminin ilk adımı $x_1$ kaçtır?',
      options: ['$2,1$', '$1,9$', '$2,5$', '$2,2$', '$2,01$'],
      answer: 0,
      why: '$f(2) = 8 - 4 - 5 = -1$, $f\'(x) = 3x^2 - 2$, $f\'(2) = 10$. $x_1 = 2 - (-1)/10 = 2,1$. $1,9$, işaret hatasıdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1669 – 1690',
      who: 'Isaac Newton ve Joseph Raphson',
      text: 'Newton, yöntemi $x^3 - 2x - 5 = 0$ denklemi üzerinde, düzeltmeleri polinomla hesaplayarak gösterdi. Raphson 1690\'da bugünkü yinelemeli biçime yakın bir anlatım yayımladı.\n\n$\\sqrt{2}$ için aynı adım çok daha eskidir: Babil\'de kullanılmıştır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- İşlemciler bölmeyi ve karekökü çoğu zaman Newton adımlarıyla hesaplar: birkaç adım bütün basamakları doldurur.\n- Elektronik devre benzetim programları, devre denklemlerini her zaman adımında Newton yöntemiyle çözer.\n- Makine öğrenmesinde lojistik regresyon, Newton yöntemiyle birkaç adımda eğitilebilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İkiye bölme: her zaman yakınsar, yavaş (adım başına yarı).\n- Newton: $x_{n+1} = x_n - f/f\'$; kök yakınında karesel, çok hızlı.\n- Newton kötü başlangıçta ıraksayabilir.\n\nKarıştırma: doğrusal yakınsama (hata sabit oranla küçülür) ile karesel yakınsama (doğru basamaklar ikiye katlanır).',
    },
  ],
  gens: [
    // number of bisection steps
    (r, lv) => {
      const L = lv === 1 ? r.pick([1, 2, 4]) : r.pick([1, 3, 5, 6, 10]);
      const tol = lv === 1 ? r.pick([0.1, 0.05]) : lv === 2 ? r.pick([0.01, 0.001]) : r.pick([1e-4, 1e-5, 1e-6]);
      let n = 0;
      while (L / 2 ** n >= tol) n++;
      const a = r.int(-3, 3);
      return numQ({
        text: `$[${a}, ${a + L}]$ aralığında ikiye bölme uyguluyorsun. $n$ adım sonra kökü içeren aralığın uzunluğu $L_n$ olsun. $L_n < ${tol < 0.001 ? sci(tol) : tex(tol)}$ için en az kaç adım gerekir?`,
        ans: n,
        wrong: [n - 1, n + 1, Math.ceil(L / tol), Math.max(1, Math.round(n / 2))],
        sol: [`$\\frac{${L}}{2^n} < ${tol < 0.001 ? sci(tol) : tex(tol)}$, yani $2^n > ${tex(r6(L / tol))}$`, `$2^{${n - 1}} = ${2 ** (n - 1)}$ yetmez, $2^{${n}} = ${2 ** n}$ yeter.`, `$n = ${n}$`],
      });
    },
    // one or two Newton steps
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 30);
        const x0 = r.int(1, 6);
        const ans = simp(x0 * x0 + a, 2 * x0);
        return fracQ({
          text: `$f(x) = x^2 - ${a}$ ve $x_0 = ${x0}$. Newton yönteminin ilk adımı $x_1$ kaçtır?`,
          ans: [ans.n, ans.d],
          wrong: [[x0 * x0 - a, 2 * x0], [x0 + a, 2], [a, x0], [x0 * x0 + a, x0]],
          sol: [`$f(${x0}) = ${x0 * x0 - a}$, $f\'(${x0}) = ${2 * x0}$`, `$x_1 = ${x0} - \\frac{${x0 * x0 - a}}{${2 * x0}} = ${fr(ans.n, ans.d)}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 40);
        const x0 = r.int(1, 4);
        const n = 2 * x0 ** 3 + a;
        const d = 3 * x0 * x0;
        return fracQ({
          text: `$f(x) = x^3 - ${a}$ ve $x_0 = ${x0}$. Newton yönteminin ilk adımı $x_1$ kaçtır?`,
          ans: [n, d],
          wrong: [[4 * x0 ** 3 - a, d], [x0 ** 3 + a, d], [a, x0 * x0], [n, 2 * x0]],
          sol: [`$f(${x0}) = ${x0 ** 3 - a}$, $f\'(${x0}) = ${d}$`, `$x_1 = ${x0} - \\frac{${x0 ** 3 - a}}{${d}} = ${fr(n, d)}$`],
        });
      }
      const a = r.pick([2, 3, 5, 6, 7]);
      const x0 = r.int(1, 2);
      const x1 = simp(x0 * x0 + a, 2 * x0);
      // x2 = (x1 + a/x1)/2 = (n^2 + a d^2) / (2 n d)
      const x2 = simp(x1.n * x1.n + a * x1.d * x1.d, 2 * x1.n * x1.d);
      return fracQ({
        text: `$f(x) = x^2 - ${a}$ ve $x_0 = ${x0}$. Newton yönteminin ikinci adımı $x_2$ kaçtır?`,
        ans: [x2.n, x2.d],
        wrong: [[x1.n, x1.d], [x1.n * x1.n + a, 2 * x1.n], [x2.n + x2.d, x2.d * 2], [x2.n, x2.d + 1]],
        sol: ['Adım: $x_{n+1} = \\frac{1}{2}\\left(x_n + \\frac{' + a + '}{x_n}\\right)$', `$x_1 = \\frac{1}{2}\\left(${x0} + \\frac{${a}}{${x0}}\\right) = ${fr(x1.n, x1.d)}$`, `$x_2 = \\frac{1}{2}\\left(${fr(x1.n, x1.d)} + ${fr(a * x1.d, x1.n)}\\right) = ${fr(x2.n, x2.d)}$`],
      });
    },
    // speed of convergence
    (r, lv) => {
      if (lv === 1) {
        const d = r.int(1, 4);
        const k = r.int(2, 4);
        return numQ({
          text: `Newton yöntemi bir köke karesel yakınsıyor; doğru basamak sayısı her adımda yaklaşık ikiye katlanıyor. Şu an $${d}$ doğru basamak varsa $${k}$ adım sonra yaklaşık kaç doğru basamak olur?`,
          ans: d * 2 ** k,
          wrong: [d + 2 * k, d * k * 2, d + k, d ** k],
          sol: [`Her adımda iki katı: $${d} \\cdot 2^{${k}} = ${d * 2 ** k}$`],
        });
      }
      if (lv === 2) {
        const e = r.int(1, 3);
        const k = r.int(2, 3);
        return numQ({
          text: `Bir yöntemde $|e_{n+1}| \\approx |e_n|^2$. $|e_0| = 10^{-${e}}$ ise $|e_{${k}}| = 10^{-m}$ olur. $m$ kaçtır?`,
          ans: e * 2 ** k,
          wrong: [e * 2 * k, e + 2 * k, e ** k, e * 2 ** (k - 1)],
          sol: [`Kare almak üssü ikiye katlar: $10^{-${e}} \\to 10^{-${2 * e}}$`, `$${k}$ adımda: $m = ${e} \\cdot 2^{${k}} = ${e * 2 ** k}$`],
        });
      }
      const a = r.int(1, 3);
      const b = r.pick([8, 10, 12, 15, 16]);
      const n = Math.ceil((b - a) * Math.log2(10));
      return numQ({
        text: `İkiye bölme ile hata payını $10^{-${a}}$ değerinden $10^{-${b}}$ değerine indirmek için en az kaç adım gerekir? ($\\log_2 10 \\approx 3,3219$)`,
        ans: n,
        wrong: [b - a, Math.ceil(Math.log2(b - a)) + 1, 2 * (b - a), Math.floor((b - a) * 3.3219)],
        sol: [`Hata $10^{${b - a}}$ kat küçülmeli; her adım $2$ kat küçültür.`, `$2^n \\ge 10^{${b - a}}$ ise $n \\ge ${b - a} \\cdot 3,3219 \\approx ${tex(Math.round((b - a) * 3.3219 * 100) / 100)}$`, `$n = ${n}$ (Newton aynı işi birkaç adımda yapar.)`],
      });
    },
  ],
};

// ---------------------------------------------------------------- İnterpolasyon
const runge = (x: number) => 1 / (1 + 25 * x * x);
const rungeNodes = (n: number) => Array.from({ length: n + 1 }, (_, i) => -1 + (2 * i) / n);

const interpolasyon: Lesson = {
  id: 'uni-interpolasyon',
  goal: 'Verilen noktalardan geçen polinomu Lagrange biçimiyle kurabilir, ara değer tahmin edebilir, interpolasyon hatasını sınırlayabilir ve Runge olgusunu açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir hava istasyonu sıcaklığı yalnız saat $12$\'de ve $14$\'te ölçmüş. Saat $13$\'teki sıcaklığı nasıl tahmin edersin?\n\nEldeki noktalardan geçen basit bir eğri seçip onun değerini okursun. Bu işe **interpolasyon** denir.',
      viz: {
        t: 'plot',
        x: [11.5, 14.5],
        y: [15, 25],
        xLabel: 'saat',
        yLabel: '°C',
        segs: [{ a: [12, 18], b: [14, 22], tone: 'dim', dash: true }],
        pts: [{ x: 12, y: 18, tone: 'ok', label: '18°' }, { x: 14, y: 22, tone: 'ok', label: '22°' }, { x: 13, y: 20, tone: 'warn', label: '?' }],
      },
    },
    {
      k: 'explain',
      text: '**Teorem**: $x$ değerleri farklı $n + 1$ noktadan geçen, derecesi en çok $n$ olan **tek** bir polinom vardır.\n\nTeklik: iki tane olsaydı farkları en çok $n$. dereceden olup $n + 1$ köke sahip olurdu. Böyle polinom yalnız sıfır polinomudur.',
      rule: '$n + 1$ farklı noktadan derecesi en çok $n$ olan tek bir interpolasyon polinomu geçer.',
      viz: {
        t: 'plot',
        x: [-0.5, 3.5],
        y: [-0.5, 7],
        // x² − 2x + 2 and a cubic through the same three points
        fns: [
          { f: (x) => x * x - 2 * x + 2, tone: 'acc', label: 'derece 2: tek' },
          { f: (x) => x * x - 2 * x + 2 + 0.5 * x * (x - 1) * (x - 3), tone: 'info', dash: true, label: 'derece 3: çok sayıda' },
        ],
        pts: [{ x: 0, y: 2, tone: 'ok' }, { x: 1, y: 1, tone: 'ok' }, { x: 3, y: 5, tone: 'ok' }],
      },
    },
    {
      k: 'explain',
      text: 'Kuruluş: her nokta için bir **Lagrange taban polinomu** yaz.\n\n$$L_i(x) = \\prod_{j \\ne i} \\frac{x - x_j}{x_i - x_j}$$\n\n$L_i(x_i) = 1$, diğer düğümlerde $L_i = 0$. Bu yüzden $P(x) = \\sum_i y_i L_i(x)$ her noktadan geçer. ($\\prod$: çarpım işareti, "pi" diye okunur.)',
      rule: 'Lagrange: $P(x) = \\sum y_i L_i(x)$, $L_i(x) = \\prod_{j \\ne i} \\frac{x - x_j}{x_i - x_j}$.',
      viz: (() => {
        // basis polynomials for the nodes 0, 1, 2, 3
        const xs = [0, 1, 2, 3];
        const L = (i: number) => (x: number) => lagrange(xs, xs.map((_, j) => (j === i ? 1 : 0)), x);
        return {
          t: 'plot',
          x: [-0.2, 3.2],
          y: [-0.8, 1.6],
          hlines: [1],
          fns: [
            { f: L(1), tone: 'acc', label: 'L₁' },
            { f: L(2), tone: 'info', dash: true, label: 'L₂' },
          ],
          pts: [{ x: 1, y: 1, tone: 'acc' }, { x: 2, y: 1, tone: 'info' }, ...xs.map((x) => ({ x, y: 0, tone: 'dim' as const }))],
        };
      })(),
    },
    {
      k: 'quiz',
      text: '$(0, 1)$, $(1, 3)$, $(2, 7)$ noktalarından geçen en çok ikinci dereceden polinom hangisidir?',
      options: ['$2x + 1$', '$x^2 + x + 1$', '$3x^2 - x + 1$', '$x^2 + 2x + 1$', '$2x^2 + 1$'],
      answer: 1,
      viz: { t: 'plot', x: [-0.5, 2.6], y: [0, 8], pts: [{ x: 0, y: 1, tone: 'ok', label: '(0, 1)' }, { x: 1, y: 3, tone: 'ok', label: '(1, 3)' }, { x: 2, y: 7, tone: 'ok', label: '(2, 7)' }] },
      why: '$P(0) = 1$, $P(1) = 3$, $P(2) = 4 + 2 + 1 = 7$. Teklik teoremi bu polinomun tek olduğunu söyler. $2x + 1$ üçüncü noktadan geçmez ($5 \\ne 7$).',
    },
    {
      k: 'example',
      text: '$(1, 2)$, $(2, 3)$, $(4, 11)$ noktalarından geçen polinomun $x = 3$\'teki değerini Lagrange biçimiyle bul.',
      lines: [
        '$L_0(3) = \\frac{(3 - 2)(3 - 4)}{(1 - 2)(1 - 4)} = \\frac{-1}{3}$',
        '$L_1(3) = \\frac{(3 - 1)(3 - 4)}{(2 - 1)(2 - 4)} = \\frac{-2}{-2} = 1$',
        '$L_2(3) = \\frac{(3 - 1)(3 - 2)}{(4 - 1)(4 - 2)} = \\frac{2}{6} = \\frac{1}{3}$',
        '$P(3) = 2 \\cdot (-\\tfrac{1}{3}) + 3 \\cdot 1 + 11 \\cdot \\tfrac{1}{3} = 6$',
        'Denetim: polinom $x^2 - 2x + 3$; $9 - 6 + 3 = 6$.',
      ],
      viz: {
        t: 'plot',
        x: [0, 4.6],
        y: [0, 13],
        vlines: [3],
        fns: [{ f: (x) => x * x - 2 * x + 3, tone: 'acc', label: 'P(x) = x² − 2x + 3' }],
        pts: [{ x: 1, y: 2, tone: 'ok' }, { x: 2, y: 3, tone: 'ok' }, { x: 4, y: 11, tone: 'ok' }, { x: 3, y: 6, tone: 'acc', label: 'P(3) = 6' }],
      },
    },
    {
      k: 'input',
      text: '$(-1, 2)$, $(0, 1)$, $(1, 4)$ noktalarından geçen ikinci dereceden polinomun $x = 2$\'deki değeri kaçtır?',
      answer: 11,
      hints: ['$P(x) = ax^2 + bx + c$ yaz. $P(0) = 1$ ise $c = 1$.', '$a - b = 1$ ve $a + b = 3$.'],
      viz: { t: 'plot', x: [-1.5, 2.5], y: [0, 6], vlines: [2], pts: [{ x: -1, y: 2, tone: 'ok' }, { x: 0, y: 1, tone: 'ok' }, { x: 1, y: 4, tone: 'ok' }], texts: [{ at: [2.2, 5], s: '?', tone: 'warn' }] },
      solution: '$c = 1$; $a - b = 1$ ve $a + b = 3$ ise $a = 2$, $b = 1$. $P(x) = 2x^2 + x + 1$ ve $P(2) = 8 + 2 + 1 = 11$.',
    },
    {
      k: 'explain',
      text: 'Hata formülü: $f$ yeterince türevliyse bir $\\xi$ ("ksi") için\n\n$$f(x) - P(x) = \\frac{f^{(n+1)}(\\xi)}{(n + 1)!} \\prod_{i=0}^{n} (x - x_i)$$\n\nHata iki şeye bağlı: $f$\'nin yüksek türevleri ve düğümlerin konumu. Tahtada $7$ düğüm için $\\prod (x - x_i)$.',
      rule: 'İnterpolasyon hatası: $f(x) - P(x) = \\frac{f^{(n+1)}(\\xi)}{(n+1)!} \\prod (x - x_i)$.',
      viz: (() => {
        const eq = rungeNodes(6);
        const ch = Array.from({ length: 7 }, (_, i) => Math.cos(((2 * i + 1) * Math.PI) / 14));
        const w = (xs: number[]) => (x: number) => xs.reduce((s, v) => s * (x - v), 1);
        return {
          t: 'plot',
          x: [-1.05, 1.05],
          y: [-0.05, 0.05],
          fns: [
            { f: w(eq), tone: 'acc', label: 'eşit aralıklı' },
            { f: w(ch), tone: 'info', dash: true, label: 'Chebyshev' },
          ],
          pts: eq.map((x) => ({ x, y: 0, tone: 'acc' as const })),
        };
      })(),
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Daha çok nokta her zaman daha iyi değildir. $f(x) = \\frac{1}{1 + 25x^2}$ fonksiyonunu eşit aralıklı noktalarla interpole et ve derece $n$\'yi artır: kenarlarda salınım büyür (**Runge olgusu**). Çare: kenarlarda sıklaşan Chebyshev noktaları ya da parçalı polinomlar.',
      viz: {
        t: 'dyn',
        param: { label: 'Derece $n$', min: 2, max: 16, step: 2, value: 6 },
        play: true,
        view: (n) => {
          const xs = rungeNodes(n);
          const ys = xs.map(runge);
          return { t: 'plot', x: [-1.05, 1.05], y: [-1, 2], fns: [{ f: runge, tone: 'fg', label: 'f' }, { f: (x) => lagrange(xs, ys, x), tone: 'acc', label: 'P' }], pts: xs.map((x, i) => ({ x, y: ys[i], tone: 'info' as const })) };
        },
        caption: (n) => {
          const xs = rungeNodes(n);
          const ys = xs.map(runge);
          let m = 0;
          for (let i = 0; i <= 400; i++) {
            const x = -1 + i / 200;
            m = Math.max(m, Math.abs(runge(x) - lagrange(xs, ys, x)));
          }
          return `$n = ${n}$: en büyük hata $\\approx ${tex(Math.round(m * 100) / 100)}$.`;
        },
      },
    },
    {
      k: 'quiz',
      text: '$\\frac{1}{1 + 25x^2}$ fonksiyonunu $[-1, 1]$\'de **eşit aralıklı** düğümlerle interpole ederken düğüm sayısını artırırsan ne olur?',
      options: ['Hata her yerde sıfıra gider.', 'Ortada hata azalır ama kenarlarda en büyük hata sınırsız büyür.', 'Polinom hep aynı kalır.', 'Hata yalnız düğümlerde büyür.', 'Polinomun derecesi düşer.'],
      answer: 1,
      why: 'Bu Runge olgusudur: $\\prod (x - x_i)$ çarpımı ve yüksek türevler kenarlarda çok büyür. Düğümlerde hata hep $0$\'dır. Noktasal yaklaşmayı tüm aralıkta yaklaşma sanmak tipik hatadır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1779 – 1795',
      who: 'Edward Waring ve Joseph-Louis Lagrange',
      text: 'Bugün Lagrange adıyla bilinen formülü önce Waring 1779\'da yayımladı; Lagrange 1795\'te yeniden buldu. Gökbilimciler tablolar arasındaki değerleri bulmak için interpolasyonu çok önceden kullanıyordu.\n\nRunge, eşit aralıklı düğümlerin tehlikesini 1901\'de gösterdi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Shamir\'in gizli paylaşım yönteminde bir şifre polinomun sabit terimidir. $k$ kişi bir araya gelince polinomu interpolasyonla kurar ve şifreyi açar; daha az kişi hiçbir şey öğrenemez.\n- Yazı tipleri ve çizim programlarındaki eğriler parçalı polinomlardır.\n- Görüntü büyütürken ara piksellerin rengi interpolasyonla bulunur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $n + 1$ noktadan derecesi en çok $n$ olan tek polinom geçer.\n- Lagrange: $P = \\sum y_i L_i$, $L_i(x_j)$ birim ya da sıfır.\n- Hata $\\frac{f^{(n+1)}(\\xi)}{(n+1)!}\\prod(x - x_i)$; eşit aralıklarda Runge salınımı.\n\nKarıştırma: interpolasyon (noktalar arası) ile ekstrapolasyon (aralık dışı, çok daha riskli).',
    },
  ],
  gens: [
    // value of the interpolating polynomial
    (r, lv) => {
      const deg = lv;
      const coefs = Array.from({ length: deg + 1 }, (_, i) => (i === 0 ? r.nz(-3, 3) : r.int(-5, 5)));
      const f = (x: number) => horner(coefs, x);
      const pool = r.shuffle([-3, -2, -1, 0, 1, 2, 3, 4]);
      const xs = pool.slice(0, deg + 1).sort((a, b) => a - b);
      const xq = pool[deg + 1];
      const ys = xs.map(f);
      const ans = f(xq);
      const lin = Math.round(lagrange(xs.slice(0, 2), ys.slice(0, 2), xq) * 100) / 100;
      return numQ({
        text: `${xs.map((x, i) => `$(${x}, ${ys[i]})$`).join(', ')} noktalarından geçen, derecesi en çok $${deg}$ olan $P$ polinomu için $P(${xq})$ kaçtır?`,
        ans,
        wrong: [lin, ans + coefs[0], -ans, ans - 2 * coefs[0]],
        sol: [`Polinomu kur (Lagrange ya da katsayılarla): $P(x) = ${poly(coefs)}$`, `Denetim: ${xs.map((x, i) => `$P(${x}) = ${ys[i]}$`).join(', ')}`, `$P(${xq}) = ${ans}$`],
      });
    },
    // a Lagrange basis value
    (r, lv) => {
      const n = lv + 1;
      const pool = r.shuffle([-2, -1, 0, 1, 2, 3, 4, 5]);
      const xs = pool.slice(0, n).sort((a, b) => a - b);
      const xq = pool[n];
      const i = r.int(0, n - 1);
      let num = 1;
      let den = 1;
      for (let j = 0; j < n; j++)
        if (j !== i) {
          num *= xq - xs[j];
          den *= xs[i] - xs[j];
        }
      const s = simp(num, den);
      return fracQ({
        text: `Düğümler ${xs.map((x) => `$${x}$`).join(', ')}. $x_{${i}} = ${xs[i]}$ düğümüne ait Lagrange taban polinomu $L_{${i}}$ için $L_{${i}}(${xq})$ kaçtır?`,
        ans: [s.n, s.d],
        wrong: [[s.d, s.n || 1], [-s.n, s.d], [Math.abs(num), Math.abs(den) + 1], [s.n + s.d, s.d]],
        sol: [`$L_{${i}}(x) = \\prod_{j \\ne ${i}} \\frac{x - x_j}{x_{${i}} - x_j}$`, `Pay: ${xs.filter((_, j) => j !== i).map((x) => `$(${xq} - ${p(x)})$`).join(' ')} $= ${num}$`, `Payda: ${xs.filter((_, j) => j !== i).map((x) => `$(${xs[i]} - ${p(x)})$`).join(' ')} $= ${den}$`, `$L_{${i}}(${xq}) = ${fr(num, den)}$`],
      });
    },
    // error bound
    (r, lv) => {
      const M = r.int(1, 6);
      const n = lv;
      const xs = Array.from({ length: n + 1 }, (_, i) => i);
      const xq = r.pick([0.5, 1.5, 2.5].filter((x) => x < n));
      const prod = xs.reduce((s, x) => s * Math.abs(xq - x), 1);
      // prod has denominator 2^(n+1)
      const pn = Math.round(prod * 2 ** (n + 1));
      const fact = [1, 1, 2, 6, 24][n + 1];
      const s = simp(M * pn, fact * 2 ** (n + 1));
      return fracQ({
        text: `$f$, ${xs.map((x) => `$${x}$`).join(', ')} düğümlerinde derecesi en çok $${n}$ olan $P$ ile interpole ediliyor. $|f^{(${n + 1})}| \\le ${M}$ biliniyor. $x = ${tex(xq)}$ noktasında $|f(x) - P(x)|$ için hata formülünün verdiği üst sınır kaçtır?`,
        ans: [s.n, s.d],
        wrong: [[M * pn, 2 ** (n + 1)], [M * pn, fact * 2 ** n], [M, fact], [pn, fact * 2 ** (n + 1)]],
        sol: [`Sınır: $\\frac{M}{(${n + 1})!} \\prod |x - x_i|$`, `$\\prod |${tex(xq)} - x_i| = ${fr(pn, 2 ** (n + 1))}$`, `$\\frac{${M}}{${fact}} \\cdot ${fr(pn, 2 ** (n + 1))} = ${fr(s.n, s.d)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sayısal integral
const trap = (f: (x: number) => number, a: number, b: number, n: number) => {
  const h = (b - a) / n;
  let s = (f(a) + f(b)) / 2;
  for (let i = 1; i < n; i++) s += f(a + i * h);
  return s * h;
};
const simpson = (f: (x: number) => number, a: number, b: number, n: number) => {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
};

const sayisalIntegral: Lesson = {
  id: 'uni-sayisal-integral',
  goal: 'Yamuk ve Simpson kurallarını uygulayabilir, hatalarının adım uzunluğuyla nasıl küçüldüğünü açıklayabilir ve gereken aralık sayısını kestirebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\int_0^1 e^{-x^2}\\,dx$ integralinin ilkel fonksiyonu temel fonksiyonlarla yazılamaz. Oysa bu integral normal dağılımın, yani her istatistik tablosunun temelidir.\n\nÇözüm: alanı küçük, hesaplanabilir parçalarla yaklaşık bul.',
      viz: {
        t: 'plot',
        x: [0, 1.4],
        y: [0, 1.2],
        fns: [{ f: (x) => Math.exp(-x * x), tone: 'fg', label: 'y = e^(−x²)' }],
        area: { f: (x) => Math.exp(-x * x), from: 0, to: 1, tone: 'warn' },
        texts: [{ at: [0.5, 0.4], s: 'alan = ?', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      text: '$[a, b]$\'yi $n$ eşit parçaya böl: $h = \\frac{b - a}{n}$, $f_i = f(a + ih)$. Her parçada eğri yerine düz bir kiriş al; alan yamukların toplamı olur.\n\nSürgüyle $n$\'yi artır: $f(x) = x^2$, $[0, 2]$, gerçek alan $\\tfrac{8}{3}$.',
      rule: 'Yamuk kuralı: $T_n = \\frac{h}{2}\\left[f_0 + 2f_1 + \\dots + 2f_{n-1} + f_n\\right]$.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 8, step: 1, value: 2 },
        play: true,
        view: (n) => {
          const h = 2 / n;
          const segs: { a: [number, number]; b: [number, number]; tone: 'acc' | 'dim' }[] = [];
          for (let i = 0; i < n; i++) {
            const x0 = i * h;
            const x1 = x0 + h;
            segs.push({ a: [x0, x0 * x0], b: [x1, x1 * x1], tone: 'acc' }, { a: [x1, 0], b: [x1, x1 * x1], tone: 'dim' });
          }
          return { t: 'plot', x: [0, 2.2], y: [0, 4.5], fns: [{ f: (x) => x * x, tone: 'fg', from: 0, to: 2 }], segs };
        },
        caption: (n) => `$T_{${n}} = ${tex(r6(trap((x) => x * x, 0, 2, n)))}$. Hata $= \\frac{4}{3n^2} \\approx ${tex(Math.round((4 / (3 * n * n)) * 1e4) / 1e4)}$.`,
      },
    },
    {
      k: 'quiz',
      text: '$\\int_0^2 x^2\\,dx$ için $n = 2$ ile yamuk kuralı hangi değeri verir?',
      options: ['$\\tfrac{8}{3}$', '$2$', '$4$', '$3$', '$6$'],
      answer: 3,
      viz: {
        t: 'plot',
        x: [0, 2.4],
        y: [0, 4.6],
        fns: [{ f: (x) => x * x, tone: 'fg', label: 'y = x²', to: 2 }],
        segs: [{ a: [0, 0], b: [1, 1], tone: 'acc' }, { a: [1, 1], b: [2, 4], tone: 'acc' }, { a: [1, 0], b: [1, 1], tone: 'dim' }, { a: [2, 0], b: [2, 4], tone: 'dim' }],
        pts: [{ x: 0, y: 0, tone: 'ok' }, { x: 1, y: 1, tone: 'ok', label: 'f₁ = 1' }, { x: 2, y: 4, tone: 'ok', label: 'f₂ = 4' }],
      },
      why: '$h = 1$, $f_0 = 0$, $f_1 = 1$, $f_2 = 4$. $T_2 = \\frac{1}{2}(0 + 2 + 4) = 3$. Gerçek değer $\\tfrac{8}{3}$; $x^2$ dışbükey olduğu için kirişler eğrinin üstünde kalır ve fazla tahmin eder.',
    },
    {
      k: 'explain',
      text: '**Simpson kuralı**: ardışık iki parçadaki üç noktadan bir parabol geçir ve onun alanını al. $n$ çift olmalı:\n\n$$S_n = \\frac{h}{3}\\left[f_0 + 4f_1 + 2f_2 + \\dots + 4f_{n-1} + f_n\\right]$$',
      rule: 'Simpson ($n$ çift): $S_n = \\frac{h}{3}[f_0 + 4f_1 + 2f_2 + \\dots + 4f_{n-1} + f_n]$.',
      viz: {
        t: 'plot',
        x: [-0.1, 3.4],
        y: [0, 1.25],
        piTicks: true,
        // sin x on [0, π], n = 2: the parabola 4x(π − x)/π² and the two chords
        fns: [
          { f: Math.sin, tone: 'fg', label: 'y = sin x', from: 0, to: Math.PI },
          { f: (x) => (4 * x * (Math.PI - x)) / Math.PI ** 2, tone: 'acc', label: 'parabol (Simpson)', from: 0, to: Math.PI },
          { f: (x) => 1 - Math.abs(1 - (2 * x) / Math.PI), tone: 'dim', dash: true, label: 'kirişler (yamuk)', from: 0, to: Math.PI },
        ],
        pts: [{ x: 0, y: 0, tone: 'ok' }, { x: Math.PI / 2, y: 1, tone: 'ok' }, { x: Math.PI, y: 0, tone: 'ok' }],
      },
    },
    {
      k: 'example',
      text: '$\\int_0^1 e^{-x^2}dx$ için $n = 2$ ile Simpson kuralı.',
      lines: [
        '$h = 0,5$. Noktalar: $f(0) = 1$, $f(0,5) = e^{-0,25} \\approx 0,7788$, $f(1) = e^{-1} \\approx 0,3679$.',
        '$S_2 = \\frac{0,5}{3}(1 + 4 \\cdot 0,7788 + 0,3679)$',
        '$= \\frac{1}{6} \\cdot 4,4831 \\approx 0,7472$',
        'Gerçek değer $0,7468$: yalnız üç noktayla hata $0,0004$.',
        'Aynı noktalarla yamuk: $0,25(1 + 2 \\cdot 0,7788 + 0,3679) \\approx 0,7314$; hata $0,015$.',
      ],
      viz: (() => {
        const f = (x: number) => Math.exp(-x * x);
        const xs = [0, 0.5, 1];
        const ys = xs.map(f);
        return {
          t: 'plot',
          x: [0, 1.25],
          y: [0, 1.2],
          fns: [
            { f, tone: 'fg', label: 'y = e^(−x²)', to: 1 },
            { f: (x: number) => lagrange(xs, ys, x), tone: 'acc', dash: true, label: 'parabol', to: 1 },
          ],
          pts: [{ x: 0, y: 1, tone: 'ok' }, { x: 0.5, y: ys[1], tone: 'ok', label: '0,7788' }, { x: 1, y: ys[2], tone: 'ok', label: '0,3679' }],
        };
      })(),
    },
    {
      k: 'explain',
      text: 'Hata formülleri ($\\xi$, aralıkta bir nokta):\n\n- Yamuk: $-\\frac{(b - a)h^2}{12} f\'\'(\\xi)$\n- Simpson: $-\\frac{(b - a)h^4}{180} f^{(4)}(\\xi)$\n\n$h$ yarıya inince yamuk hatası $4$, Simpson hatası $16$ kat küçülür. Simpson\'da $f^{(4)}$ geçtiği için kübik polinomlarda hata $0$\'dır.',
      rule: 'Yamuk hatası $h^2$ ile, Simpson hatası $h^4$ ile orantılıdır. Simpson üçüncü dereceye kadar polinomlarda tamdır.',
      viz: {
        t: 'dyn',
        param: { label: '$n = 2^k$ aralık, $k$', min: 1, max: 5, step: 1, value: 3 },
        view: (k) => {
          const n = 2 ** k;
          const f = (x: number) => Math.exp(-x * x);
          const I = 0.746824132812427;
          const et = Math.abs(trap(f, 0, 1, n) - I);
          const es = Math.abs(simpson(f, 0, 1, n) - I);
          const rt = Math.abs(trap(f, 0, 1, n / 2) - I) / et;
          const rs = k > 1 ? Math.abs(simpson(f, 0, 1, n / 2) - I) / es : 0;
          return {
            t: 'table',
            head: ['', `$n = ${n}$ hata`, 'küçülme'],
            rows: [
              ['Yamuk', `$${sciD(et, 2)}$`, k > 1 ? `$${dec(rt, 1)}$ kat` : '–'],
              ['Simpson', `$${sciD(es, 2)}$`, k > 1 ? `$${dec(rs, 1)}$ kat` : '–'],
            ],
          };
        },
        caption: (k) => `$\\int_0^1 e^{-x^2}dx$, $n = ${2 ** k}$, $h = ${tex(1 / 2 ** k)}$.${k > 1 ? ' Küçülme: $n$ yarısıyken olan hataya göre.' : ''}`,
      },
    },
    {
      k: 'input',
      text: '$\\int_0^2 x^3\\,dx$ integralini $n = 4$ ile yamuk kuralıyla hesapla.',
      answer: '4,25',
      hints: ['$h = 0,5$. Değerler: $0$, $0,125$, $1$, $3,375$, $8$.', '$T = \\frac{0,5}{2}[f_0 + 2(f_1 + f_2 + f_3) + f_4]$'],
      viz: {
        t: 'plot',
        x: [0, 2.3],
        y: [0, 8.6],
        fns: [{ f: (x) => x ** 3, tone: 'fg', label: 'y = x³', to: 2 }],
        segs: [0, 1, 2, 3].flatMap((i) => {
          const a = i / 2;
          const b = a + 0.5;
          return [
            { a: [a, a ** 3] as [number, number], b: [b, b ** 3] as [number, number], tone: 'acc' as const },
            { a: [b, 0] as [number, number], b: [b, b ** 3] as [number, number], tone: 'dim' as const },
          ];
        }),
      },
      solution: '$T = 0,25[0 + 2(0,125 + 1 + 3,375) + 8] = 0,25 \\cdot 17 = 4,25$. Gerçek değer $4$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Hata formülleri $f$\'nin türevlerinin sınırlı olduğunu varsayar. $\\sqrt{x}$ gibi $0$\'da türevi patlayan bir fonksiyonda Simpson beklenen hızla yakınsamaz.\n\nSimpson için $n$ tek olursa kural uygulanamaz. Ayrıca yamuk kuralı dışbükey fonksiyonda her zaman fazla tahmin eder (tahtada $x^2$).',
      viz: {
        t: 'plot',
        x: [0, 2.3],
        y: [0, 4.4],
        fns: [{ f: (x) => x * x, tone: 'fg', label: 'y = x²', to: 2 }],
        segs: [{ a: [0, 0], b: [2, 4], tone: 'acc', label: 'kiriş' }, { a: [2, 0], b: [2, 4], tone: 'dim' }],
        areas: [{ f: (x) => 2 * x, g: (x) => x * x, from: 0, to: 2, tone: 'err' }],
        texts: [{ at: [0.75, 1.15], s: 'fazla sayılan', tone: 'err' }],
      },
    },
    {
      k: 'quiz',
      text: 'Simpson kuralı (her $n$ çift değeri için) derecesi en çok kaç olan bütün polinomları tam olarak integre eder?',
      options: ['$1$', '$2$', '$3$', '$4$', 'Her dereceyi'],
      answer: 2,
      why: 'Hata $f^{(4)}$ ile orantılı; kübik polinomda $f^{(4)} = 0$. Parabolle yaklaştırdığı için $2$ beklenir; simetri sayesinde bir derece fazlası da tam çıkar. $x^4$ için hata sıfır değildir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1615 – 1743',
      who: 'Johannes Kepler ve Thomas Simpson',
      text: 'Kepler, düğününe aldığı şarap fıçılarının hacmini hesaplarken üç ölçüme dayanan bir kural kullandı; Almanca\'da hâlâ "Kepler\'in fıçı kuralı" denir. Simpson 1743\'te aynı kuralı genel biçimde yayımladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Gemi mühendisleri teknenin su altındaki hacmini, eşit aralıklı kesit alanlarına Simpson kuralı uygulayarak hesaplar.\n- Ölçülen hız verisinden gidilen yol (araç, koşu saati) yamuk kuralıyla bulunur.\n- İstatistik programları normal dağılım olasılıklarını sayısal integralle hesaplar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Yamuk: kirişler, hata $\\propto h^2$.\n- Simpson: paraboller, $n$ çift, hata $\\propto h^4$; kübiklerde tam.\n- $h$ yarıya: yamuk hatası $4$, Simpson hatası $16$ kat küçülür.\n\nKarıştırma: Simpson\'ın tam olduğu derece $3$\'tür, $2$ değil.',
    },
  ],
  gens: [
    // trapezoid rule on a polynomial
    (r, lv) => {
      const coefs = lv === 1 ? [r.nz(-3, 3), r.int(-4, 4)] : [r.nz(-2, 3), r.int(-4, 4), r.int(-3, 3)];
      const f = (x: number) => horner(coefs, x);
      const a = r.int(-1, 1);
      const n = lv === 1 ? r.int(1, 2) : lv === 2 ? r.int(2, 4) : 4;
      const h = lv === 3 ? 0.5 : 1;
      const b = a + n * h;
      const T = r6(trap(f, a, b, n));
      const vals = Array.from({ length: n + 1 }, (_, i) => r6(f(a + i * h)));
      if (lv === 3) {
        // error of the trapezoid rule against the exact value
        const F = (x: number) => (coefs[0] * x ** 3) / 3 + (coefs[1] * x * x) / 2 + coefs[2] * x;
        const ex = F(b) - F(a);
        const e0 = trap(f, a, b, n) - ex;
        const err = r6(e0);
        return numQ({
          text: `$\\int_{${a}}^{${b}} (${poly(coefs)})\\,dx$ için $n = ${n}$ ile yamuk kuralının hatası $T_n - I$ kaçtır?`,
          ans: err,
          wrong: [-err, r6(e0 * 2), r6(e0 / 2), r6(e0 * 4)],
          positive: false,
          sol: [`$h = ${tex(h)}$; ikinci dereceden polinomda hata tam olarak $\\frac{(b - a)h^2}{12} f\'\'$.`, `$f\'\' = ${2 * coefs[0]}$`, `$\\frac{${b - a} \\cdot ${tex(h * h)}}{12} \\cdot ${p(2 * coefs[0])} = ${tex(err)}$`],
        });
      }
      return numQ({
        text: `$f(x) = ${poly(coefs)}$ için $\\int_{${a}}^{${b}} f(x)\\,dx$ integralini $n = ${n}$ ile yamuk kuralıyla hesapla.`,
        ans: T,
        wrong: [r6(T * 2), r6(h * vals.reduce((s, v) => s + v, 0)), r6(T - (vals[0] + vals[n]) / 2), r6(h * vals.slice(0, n).reduce((s, v) => s + v, 0))],
        positive: false,
        sol: [`$h = ${tex(h)}$, değerler: ${vals.map((v) => `$${tex(v)}$`).join(', ')}`, `$T = \\frac{${tex(h)}}{2}[${tex(vals[0])} + 2 \\cdot (${vals.slice(1, n).map(tex).join(' + ') || '0'}) + ${p(vals[n])}]$`, `$T = ${tex(T)}$`],
      });
    },
    // Simpson's rule
    (r, lv) => {
      const k = r.nz(-3, 3);
      const deg = lv + 1;
      const coefs = [k, ...Array(deg).fill(0)];
      coefs[deg] = r.int(-3, 3);
      const f = (x: number) => horner(coefs, x);
      const a = 0;
      const b = lv === 3 ? 2 : r.pick([2, 4]);
      const n = 2;
      const h = (b - a) / n;
      const S = simpson(f, a, b, n);
      const sN = Math.round(S * 3);
      const I = (k * b ** (deg + 1)) / (deg + 1) + coefs[deg] * b;
      const T = trap(f, a, b, n);
      return fracQ({
        text: `$\\int_{0}^{${b}} (${poly(coefs)})\\,dx$ integralini $n = 2$ ile Simpson kuralıyla hesapla.`,
        ans: [sN, 3],
        wrong: [[Math.round(T * 2), 2], [Math.round(I * (deg + 1)) + (lv === 3 ? 1 : 0), deg + 1], [sN, 6], [Math.round(h * (f(a) + f(b)) * 3), 3]],
        sol: [`$h = ${tex(h)}$: $f(0) = ${f(0)}$, $f(${tex(h)}) = ${f(h)}$, $f(${b}) = ${f(b)}$`, `$S = \\frac{${tex(h)}}{3}[${f(0)} + 4 \\cdot ${p(f(h))} + ${p(f(b))}] = ${fr(sN, 3)}$`, lv === 3 ? `Gerçek değer $${fr(Math.round(I * 5), 5)}$: $x^4$ için Simpson tam değildir.` : 'Polinomun derecesi en çok $3$: Simpson tam sonuç verir.'],
      });
    },
    // how the error scales
    (r, lv) => {
      if (lv < 3) {
        const E = r.pick([0.08, 0.16, 0.32, 0.64, 0.48]);
        const k = r.pick([2, 4]);
        const pw = lv === 1 ? 2 : 4;
        const ans = r6(E / k ** pw);
        return numQ({
          text: `${lv === 1 ? 'Yamuk' : 'Simpson'} kuralıyla bir integralin hatası $${tex(E)}$ çıktı. Aralık sayısı $${k}$ katına çıkarılırsa hata yaklaşık kaç olur?`,
          ans,
          wrong: [r6(E / k), r6(E / k ** (6 - pw)), r6(E / (2 * k)), r6(E / k ** (pw + 1))],
          sol: [`${lv === 1 ? 'Yamuk' : 'Simpson'} hatası $h^{${pw}}$ ile orantılı.`, `$h$, $${k}$ kat küçülür: hata $${k}^{${pw}} = ${k ** pw}$ kat küçülür.`, `$${tex(E)} / ${k ** pw} = ${tex(ans)}$`],
        });
      }
      const L = r.pick([1, 2]);
      const M = r.pick([2, 6, 12]);
      const tol = r.pick([1e-2, 1e-3, 1e-4]);
      let n = 1;
      while ((L ** 3 * M) / (12 * n * n) > tol) n++;
      return numQ({
        text: `$[0, ${L}]$ üzerinde $|f\'\'| \\le ${M}$. Yamuk kuralının hata sınırı $\\frac{(b - a)^3 M}{12n^2}$. Bu sınırın en çok $${sci(tol)}$ olması için en az kaç aralık gerekir?`,
        ans: n,
        wrong: [n - 1, n + 1, Math.ceil(Math.sqrt(n)), 2 * n],
        sol: [`$\\frac{${L ** 3} \\cdot ${M}}{12n^2} \\le ${sci(tol)}$`, `$n^2 \\ge ${tex(r6((L ** 3 * M) / (12 * tol)))}$`, `$n = ${n}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Diferansiyel denklemleri sayısal çözme
const eulerYontemi: Lesson = {
  id: 'uni-euler-yontemi',
  goal: 'Euler yöntemiyle bir başlangıç değer problemini adım adım çözebilir, yöntemin hata mertebesini ve kararlılık koşulunu açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir sarkacın açısı $\\theta\'\' = -\\sin\\theta$ denklemine uyar. Bu denklemin çözümü temel fonksiyonlarla yazılamaz. Hava, gezegen yörüngeleri ve salgın modelleri de böyledir.\n\nFormül yoksa çözümü küçük adımlarla, bir hesap kuralıyla ilerletiriz.',
    },
    {
      k: 'explain',
      text: '$y\' = f(t, y)$, $y(t_0) = y_0$ verilsin. $t_n$ noktasında eğim $f(t_n, y_n)$ bellidir. Bu eğimle $h$ kadar düz git:\n\n$$y_{n+1} = y_n + h\\,f(t_n, y_n), \\quad t_{n+1} = t_n + h$$\n\nBu **Euler yöntemi**dir: teğet doğrusuyla küçük adımlar.',
      rule: 'Euler yöntemi: $y_{n+1} = y_n + h\\,f(t_n, y_n)$.',
      viz: {
        t: 'plot',
        x: [-0.1, 0.8],
        y: [0.8, 1.9],
        xLabel: 't',
        // y' = y from (0, 1) with h = 0.5: the slope is 1, so y₁ = 1.5
        fns: [{ f: Math.exp, tone: 'fg', label: 'gerçek çözüm' }],
        segs: [
          { a: [0, 1], b: [0.5, 1], tone: 'dim', dash: true, label: 'h' },
          { a: [0.5, 1], b: [0.5, 1.5], tone: 'dim', dash: true, label: 'h · f' },
          { a: [0, 1], b: [0.5, 1.5], tone: 'acc', arrow: true },
        ],
        pts: [{ x: 0, y: 1, tone: 'acc', label: '(tₙ, yₙ)' }, { x: 0.5, y: 1.5, tone: 'acc', label: '(tₙ₊₁, yₙ₊₁)' }],
      },
    },
    {
      k: 'explain',
      text: '$y\' = y$, $y(0) = 1$; gerçek çözüm $e^t$. $[0, 1]$\'i $n$ adıma böl: her adım $y$\'yi $(1 + \\tfrac{1}{n})$ ile çarpar. Sürgüyle $n$\'yi artır.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım sayısı $n$', min: 1, max: 12, step: 1, value: 3 },
        play: true,
        view: (n) => {
          const segs: { a: [number, number]; b: [number, number]; tone: 'acc' }[] = [];
          let y = 1;
          for (let i = 0; i < n; i++) {
            const y1 = y * (1 + 1 / n);
            segs.push({ a: [i / n, y], b: [(i + 1) / n, y1], tone: 'acc' });
            y = y1;
          }
          return { t: 'plot', x: [0, 1.1], y: [0.8, 3], fns: [{ f: Math.exp, tone: 'fg', label: 'eᵗ' }], segs, pts: [{ x: 1, y, tone: 'acc' }] };
        },
        caption: (n) => `$y_{${n}} = (1 + \\tfrac{1}{${n}})^{${n}} \\approx ${tex(Math.round((1 + 1 / n) ** n * 1e4) / 1e4)}$; gerçek $e \\approx 2,7183$.`,
      },
    },
    {
      k: 'quiz',
      text: '$y\' = y$, $y(0) = 1$. $h = 0,5$ ile Euler yöntemi $y(1)$ için hangi değeri verir?',
      options: ['$2$', '$2,5$', '$2,25$', '$e$', '$1,5$'],
      answer: 2,
      viz: {
        t: 'plot',
        x: [0, 1.2],
        y: [0, 3],
        xLabel: 't',
        field: { f: (_t, y) => [1, y], n: 9 },
        vlines: [0.5, 1],
        pts: [{ x: 0, y: 1, tone: 'ok', label: 'y(0) = 1' }],
        texts: [{ at: [1.08, 2.6], s: '?', tone: 'warn' }],
      },
      why: '$y_1 = 1 + 0,5 \\cdot 1 = 1,5$; $y_2 = 1,5 + 0,5 \\cdot 1,5 = 2,25$. $1,5$, ikinci adımı unutmaktır. $2$, $h = 1$ ile tek adımdır.',
    },
    {
      k: 'example',
      text: '$y\' = t + y$, $y(0) = 1$, $h = 0,1$ ile $y(0,2)$\'yi yaklaşık bul.',
      lines: [
        '$f(0; 1) = 0 + 1 = 1$. $y_1 = 1 + 0,1 \\cdot 1 = 1,1$',
        '$f(0,1; 1,1) = 1,2$. $y_2 = 1,1 + 0,1 \\cdot 1,2 = 1,22$',
        'Gerçek çözüm: $y = 2e^t - t - 1$. $y(0,2) = 2e^{0,2} - 1,2 \\approx 1,2428$',
        'Hata $\\approx 0,023$. Euler eğimi hep adımın başında ölçer; çözüm büküldükçe geride kalır.',
      ],
      viz: {
        t: 'plot',
        x: [0, 0.3],
        y: [1, 1.26],
        xLabel: 't',
        fns: [{ f: (t) => 2 * Math.exp(t) - t - 1, tone: 'fg', label: 'gerçek çözüm' }],
        segs: [{ a: [0, 1], b: [0.1, 1.1], tone: 'acc' }, { a: [0.1, 1.1], b: [0.2, 1.22], tone: 'acc' }],
        pts: [{ x: 0.1, y: 1.1, tone: 'acc' }, { x: 0.2, y: 1.22, tone: 'acc', label: 'y₂ = 1,22' }, { x: 0.2, y: 2 * Math.exp(0.2) - 1.2, tone: 'fg', label: '1,2428' }],
      },
    },
    {
      k: 'explain',
      text: 'Taylor: $y(t + h) = y(t) + h\\,y\'(t) + \\frac{h^2}{2}y\'\'(\\xi)$. Euler ilk iki terimi alır; her adımda $O(h^2)$ hata yapar.\n\n$[t_0, T]$\'ye varmak için $\\frac{T - t_0}{h}$ adım gerekir. Toplam hata $O(h)$: $h$ yarıya inince hata da yaklaşık yarıya iner. Euler **birinci mertebeden**dir.',
      rule: 'Euler: adım başına hata $O(h^2)$, toplam hata $O(h)$. $h$ yarıya inince hata yaklaşık yarıya iner.',
      viz: {
        t: 'chart',
        kind: 'bar',
        title: "y' = y için y(1) hatası",
        data: [1, 2, 4, 8, 16].map((n) => ({ label: n === 1 ? 'h = 1' : `h = 1/${n}`, value: Math.E - (1 + 1 / n) ** n })),
      },
    },
    {
      k: 'input',
      text: '$y\' = 2y$, $y(0) = 3$. $h = 0,5$ ile Euler yönteminden iki adım sonra $y_2$ kaçtır?',
      answer: 12,
      hints: ['Her adımda $y_{n+1} = y_n + 0,5 \\cdot 2y_n$.', 'Yani her adımda $y$, $2$ ile çarpılır.'],
      viz: {
        t: 'plot',
        x: [0, 1.2],
        y: [0, 15],
        xLabel: 't',
        field: { f: (_t, y) => [1, 2 * y], n: 9 },
        vlines: [0.5, 1],
        pts: [{ x: 0, y: 3, tone: 'ok', label: 'y(0) = 3' }],
        texts: [{ at: [1.08, 13], s: '?', tone: 'warn' }],
      },
      solution: '$y_1 = 3 + 0,5 \\cdot 6 = 6$, $y_2 = 6 + 0,5 \\cdot 12 = 12$. Gerçek değer $3e^2 \\approx 22,2$: $h$ büyük olduğu için hata büyük.',
    },
    {
      k: 'explain',
      text: 'Eğimi tek noktada değil, adımın içinde birkaç yerde ölçen yöntemler daha doğrudur. **Heun** (geliştirilmiş Euler) iki eğimin ortalamasını alır: hata $O(h^2)$. **Runge–Kutta 4** dört eğim kullanır: hata $O(h^4)$.\n\nAynı doğruluk için çok daha az adım yeter. Tahtada $y\' = y$, $h = 0,5$ ile iki adım.',
      rule: 'Heun yöntemi ikinci, Runge–Kutta 4 dördüncü mertebedendir: toplam hata $O(h^2)$ ve $O(h^4)$.',
      viz: (() => {
        // y' = y, y(0) = 1, h = 0.5: one step multiplies y by 1.5 (Euler), 1.625 (Heun), 1.6484375 (RK4)
        const path = (g: number, tone: 'acc' | 'info' | 'vio') => [
          { a: [0, 1] as [number, number], b: [0.5, g] as [number, number], tone },
          { a: [0.5, g] as [number, number], b: [1, g * g] as [number, number], tone },
        ];
        return {
          t: 'plot',
          x: [0, 1.6],
          y: [0.9, 3.1],
          xLabel: 't',
          fns: [{ f: Math.exp, tone: 'fg', label: 'eᵗ', to: 1 }],
          segs: [...path(1.5, 'acc'), ...path(1.625, 'info'), ...path(1.6484375, 'vio')],
          pts: [{ x: 1, y: 2.25, tone: 'acc' }, { x: 1, y: 1.625 ** 2, tone: 'info' }, { x: 1, y: 1.6484375 ** 2, tone: 'vio' }],
          texts: [
            { at: [1.3, 2.9], s: 'RK4: 2,7173', tone: 'vio' },
            { at: [1.3, 2.55], s: 'Heun: 2,6406', tone: 'info' },
            { at: [1.3, 2.2], s: 'Euler: 2,25', tone: 'acc' },
          ],
        };
      })(),
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$h$ küçük olmazsa sayısal çözüm patlayabilir. $y\' = -\\lambda y$ ($\\lambda > 0$) için gerçek çözüm söner. Euler: $y_{n+1} = (1 - h\\lambda)y_n$. $|1 - h\\lambda| > 1$ ise, yani $h > 2/\\lambda$ ise $y_n$ işaret değiştirerek büyür. Bu bir **kararlılık** sorunudur, doğruluk sorunu değil.',
      viz: (() => {
        // λ = 5: h = 0.1 gives the factor 0.5, h = 0.5 gives −1.5
        const poly = (g: number, tone: 'ok' | 'err', len: number) =>
          Array.from({ length: len }, (_, n) => ({ a: [n, g ** n] as [number, number], b: [n + 1, g ** (n + 1)] as [number, number], tone }));
        return {
          t: 'plot',
          x: [0, 8.4],
          y: [-3, 3],
          xLabel: 'n',
          yLabel: 'yₙ',
          segs: [...poly(0.5, 'ok', 8), ...poly(-1.5, 'err', 3)],
          pts: [
            ...[1, 2].map((n) => ({ x: n, y: (-1.5) ** n, tone: 'err' as const })),
            ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ x: n, y: 0.5 ** n, tone: 'ok' as const })),
          ],
          texts: [
            { at: [6.6, 2.5], s: 'λ = 5', tone: 'fg' },
            { at: [5.5, 0.6], s: 'h = 0,1: söner', tone: 'ok' },
            { at: [4.4, -2.2], s: 'h = 0,5: büyür', tone: 'err' },
          ],
        };
      })(),
    },
    {
      k: 'quiz',
      text: '$y\' = -20y$ denklemi Euler yöntemiyle çözülecek. Sayısal çözümün sönmesi ($y_n \\to 0$) için hangi adım uzunluğu uygundur?',
      options: ['$h = 0,15$', '$h = 0,2$', '$h = 0,5$', '$h = 0,05$', '$h = 1$'],
      answer: 3,
      why: 'Koşul $|1 - 20h| < 1$, yani $0 < h < 0,1$. $h = 0,05$ ile çarpan $0$. $h = 0,15$ ile çarpan $-2$: çözüm salınarak büyür. $h = 0,2$ ile çarpan $-3$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1768',
      who: 'Leonhard Euler',
      text: 'Euler, integral hesabı kitabında çözümü bulunamayan diferansiyel denklemler için bu adım adım yöntemi verdi.\n\nRunge ve Kutta 1895 – 1901 arasında adımın içinde birden çok eğim kullanan, çok daha doğru yöntemler geliştirdi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Oyun fizik motorları her karede konumu "konum + hız $\\cdot$ süre" ile günceller: bir Euler adımı.\n- Hava tahmini, uydu yörüngesi ve salgın modelleri (SIR) Runge–Kutta türü yöntemlerle çözülür.\n- Devre benzetim programları kararlılık için örtük (kapalı) yöntemler kullanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Euler: $y_{n+1} = y_n + h\\,f(t_n, y_n)$; teğetle ilerle.\n- Toplam hata $O(h)$; Heun $O(h^2)$, RK4 $O(h^4)$.\n- Kararlılık: $y\' = -\\lambda y$ için $h < 2/\\lambda$.\n\nKarıştırma: yerel hata (adım başına, $O(h^2)$) ile toplam hata (sonda birikmiş, $O(h)$).',
    },
  ],
  gens: [
    // Euler steps
    (r, lv) => {
      let f: (t: number, y: number) => number;
      let fx: string;
      if (lv === 1) {
        const a = r.nz(-3, 3);
        f = (_t, y) => a * y;
        fx = `${a === 1 ? '' : a === -1 ? '-' : a}y`;
      } else if (lv === 2) {
        const a = r.nz(-2, 2);
        const b = r.nz(-2, 2);
        f = (t, y) => a * t + b * y;
        fx = `${a === 1 ? '' : a === -1 ? '-' : a}t ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y`;
      } else {
        const a = r.nz(-2, 2);
        f = (t, y) => t * t - a * y;
        fx = `t^2 ${a < 0 ? '+' : '-'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}y`;
      }
      const h = lv === 1 ? r.pick([0.5, 0.1, 0.2]) : 0.1;
      const n = lv === 3 ? 3 : 2;
      const y0 = r.int(1, 4);
      let y = y0;
      let t = 0;
      const lines: string[] = [];
      for (let i = 0; i < n; i++) {
        const s = r6(f(t, y));
        const y1 = r6(y + h * s);
        lines.push(`$f(${tex(r6(t))}; ${tex(y)}) = ${tex(s)}$, $y_{${i + 1}} = ${tex(y)} + ${tex(h)} \\cdot ${p(s)} = ${tex(y1)}$`);
        y = y1;
        t = r6(t + h);
      }
      const one = r6(y0 + n * h * f(0, y0));
      return numQ({
        text: `$y\' = ${fx}$, $y(0) = ${y0}$. $h = ${tex(h)}$ ile Euler yönteminden $${n}$ adım sonra $y_{${n}}$ kaçtır?`,
        ans: y,
        wrong: [one, r6(y + h), r6(y - h), r6(y0 + h * f(0, y0))],
        positive: false,
        sol: lines.concat([`$y_{${n}} = ${tex(y)}$`]),
      });
    },
    // stability of y' = -λ y
    (r, lv) => {
      const lam = r.pick([4, 5, 8, 10, 20, 25, 40, 50]);
      if (lv === 1) {
        const h = r.pick([0.01, 0.02, 0.05, 0.1]);
        return numQ({
          text: `$y\' = -${lam}y$ için Euler yönteminde her adım $y$\'yi hangi sayıyla çarpar? ($h = ${tex(h)}$)`,
          ans: r6(1 - h * lam),
          positive: false,
          wrong: [r6(1 + h * lam), r6(-h * lam), r6(h * lam), r6(1 - h)],
          sol: [`$y_{n+1} = y_n + ${tex(h)} \\cdot (-${lam}y_n) = (1 - ${tex(r6(h * lam))})y_n$`, `Çarpan: $${tex(r6(1 - h * lam))}$`],
        });
      }
      if (lv === 2) {
        const h = r.pick([0.1, 0.2, 0.25, 0.5]);
        const y0 = r.int(1, 3);
        const g = r6(1 - h * lam);
        const ans = r6(y0 * g ** 3);
        return numQ({
          text: `$y\' = -${lam}y$, $y(0) = ${y0}$. $h = ${tex(h)}$ ile Euler yönteminden $3$ adım sonra $y_3$ kaçtır?`,
          ans,
          positive: false,
          wrong: [r6(-ans), r6(y0 * g ** 2), r6(y0 * g * 3), r6(y0 * (1 + h * lam) ** 3)],
          sol: [`Her adımda çarpan $1 - ${tex(h)} \\cdot ${lam} = ${tex(g)}$`, `$y_3 = ${y0} \\cdot ${p(g)}^3 = ${tex(ans)}$`, Math.abs(g) > 1 ? 'Çarpanın mutlak değeri $1$\'den büyük: çözüm kararsız.' : 'Çarpanın mutlak değeri $1$\'den küçük: çözüm söner.'],
        });
      }
      return fracQ({
        text: `$y\' = -${lam}y$ denkleminde Euler çözümünün sönmesi için adım uzunluğu $h$ hangi sayıdan küçük olmalıdır?`,
        ans: [2, lam],
        wrong: [[1, lam], [lam, 2], [4, lam], [2, lam * lam]],
        sol: [`Çarpan $1 - ${lam}h$; koşul $|1 - ${lam}h| < 1$.`, `$-1 < 1 - ${lam}h$ ise $h < ${fr(2, lam)}$`],
      });
    },
    // error order
    (r, lv) => {
      const E = r.pick([0.08, 0.16, 0.32, 0.4]);
      const k = r.pick([2, 4]);
      const pw = lv === 1 ? 1 : lv === 2 ? 2 : 4;
      const name = ['Euler', 'Heun', 'Runge–Kutta 4'][lv - 1];
      const ans = r6(E / k ** pw);
      return numQ({
        text: `${name} yöntemiyle $h$ adımıyla bulunan çözümün sondaki hatası $${tex(E)}$. Adım $h / ${k}$ yapılırsa hata yaklaşık kaç olur?`,
        ans,
        wrong: [r6(E / k ** (pw === 1 ? 2 : pw - 1)), r6(E / k ** (pw + 1)), r6(E * k), r6(E / (k + pw))],
        sol: [`${name}: toplam hata $O(h^{${pw}})$.`, `$h$, $${k}$ kat küçülür: hata $${k}^{${pw}} = ${k ** pw}$ kat küçülür.`, `$${tex(E)} / ${k ** pw} = ${tex(ans)}$`],
      });
    },
  ],
};

export default [kayanNokta, newtonYontemi, interpolasyon, sayisalIntegral, eulerYontemi] satisfies Lesson[];
