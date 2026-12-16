// Üniversite · Diferansiyel denklemler
import type { Geo, Lesson, Plot } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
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

/** x to a power: x, x^{2}, ... */
const xp = (k: number) => (k === 0 ? '' : k === 1 ? 'x' : `x^{${k}}`);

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

/** a slope field of y' = f(x, y): short segments on a grid, and some solution curves */
function slopes(f: (x: number, y: number) => number, x: [number, number], y: [number, number], fns: Plot['fns'] = []): Plot {
  const segs: NonNullable<Plot['segs']> = [];
  const h = 0.32;
  for (let i = Math.ceil(x[0]); i <= x[1]; i++)
    for (let j = Math.ceil(y[0]); j <= y[1]; j++) {
      const m = f(i, j);
      const d = h / Math.sqrt(1 + m * m);
      segs.push({ a: [i - d, j - m * d], b: [i + d, j + m * d], tone: 'dim' });
    }
  return { t: 'plot', x, y, segs, fns, tick: 1 };
}

const DER = ["y'", "y''", "y'''", 'y^{(4)}'];

/** a number rounded to k decimals (for captions) */
const rd = (x: number, k = 2) => Math.round(x * 10 ** k) / 10 ** k;

/** the solution of X' = F(X), X(0) = X0 on [0, T] with the Runge–Kutta method; between two nodes it is a straight line */
function flow(F: (X: number[]) => number[], X0: number[], T: number, n = 800): (t: number) => number[] {
  const h = T / n;
  const add = (A: number[], B: number[], c: number) => A.map((a, i) => a + c * B[i]);
  const out: number[][] = [X0];
  let X = X0;
  for (let i = 0; i < n; i++) {
    const k1 = F(X);
    const k2 = F(add(X, k1, h / 2));
    const k3 = F(add(X, k2, h / 2));
    const k4 = F(add(X, k3, h));
    X = X.map((x, j) => x + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    out.push(X);
  }
  return (t) => {
    const u = Math.min(Math.max(t / h, 0), n);
    const i = Math.min(Math.floor(u), n - 1);
    return out[i].map((a, j) => a + (u - i) * (out[i + 1][j] - a));
  };
}

// ---------------------------------------------------------------- Diferansiyel denklem nedir?
const odeNedir: Lesson = {
  id: 'uni-ode-nedir',
  goal: 'Bir diferansiyel denklemin mertebesini söyleyebilir, verilen fonksiyonun çözüm olup olmadığını denetleyebilir ve $y\' = ky$ büyüme modelini kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir bakteri kültüründe her an, o anki bakteri sayısıyla orantılı hızla yeni bakteri doğar.\n\nBildiğimiz şey sayının kendisi değil, **değişim hızı**. Hızdan sayıya nasıl gideriz? Bilinmeyen artık bir sayı değil, bir fonksiyondur.',
      viz: {
        t: 'dyn',
        play: true,
        param: { label: 't', min: 0, max: 5, step: 0.1, value: 2 },
        view: (t) => {
          const N = Math.exp(0.5 * t);
          const a = Math.max(0, t - 0.7);
          return {
            t: 'plot',
            x: [0, 6],
            y: [0, 18],
            fns: [{ f: (u) => Math.exp(0.5 * u), tone: 'acc' }],
            segs: [{ a: [a, N + 0.5 * N * (a - t)], b: [t + 0.7, N + 0.35 * N], tone: 'info', label: 'hız' }],
            pts: [{ x: t, y: N, tone: 'acc' }],
            xLabel: 't',
            yLabel: 'N',
          };
        },
        caption: (t) => `$t = ${tex(t)}$: sayı $\\approx ${tex(rd(Math.exp(0.5 * t)))}$, hız $\\approx ${tex(rd(0.5 * Math.exp(0.5 * t)))}$ (sayının yarısı).`,
      },
    },
    {
      k: 'explain',
      text: 'Bilinmeyen bir fonksiyonu ve türevlerini içeren denkleme **diferansiyel denklem** denir. Fonksiyon tek değişkenliyse **adi diferansiyel denklem** (ADD) denir.\n\nDenklemdeki en yüksek türevin derecesine **mertebe** denir. Denklemi sağlayan her fonksiyon bir **çözüm**dür.',
      rule: 'Mertebe: denklemdeki en yüksek türevin derecesi. Çözüm: denklemde yerine konunca özdeşlik veren fonksiyon.',
      viz: {
        t: 'table',
        head: ['Denklem', 'En yüksek türev', 'Mertebe'],
        rows: [
          ["$y' = 2y$", "$y'$", '$1$'],
          ["$y'' = -y$", "$y''$", '$2$'],
          ["$y''' = x$", "$y'''$", '$3$'],
        ],
      },
    },
    {
      k: 'quiz',
      text: '$y\'\' + 3(y\')^4 = x$ denkleminin mertebesi kaçtır?',
      options: ['$4$', '$2$', '$1$', '$3$', '$6$'],
      answer: 1,
      why: 'En yüksek türev $y\'\'$: mertebe $2$. $4$, türevin kuvvetidir; mertebe kuvvete değil türevin derecesine bakar.',
    },
    {
      k: 'explain',
      text: '$y\' = ky$ denklemini düşün: hız, miktarla orantılı. $y = Ce^{kt}$ dene: $y\' = kCe^{kt} = ky$. Her $C$ için çözüm: bir **çözüm ailesi**.\n\n$y(0) = y_0$ koşulu $C = y_0$ verir. Sürgü: $y_0 = 1$ için $k$\'yi değiştir.',
      rule: '$y\' = ky$ ve $y(0) = y_0$ ise $y = y_0 e^{kt}$. $k > 0$: üstel büyüme, $k < 0$: üstel azalma.',
      viz: {
        t: 'dyn',
        param: { label: 'k', min: -1, max: 1, step: 0.25, value: 0.5 },
        view: (k) => ({ t: 'plot', x: [0, 4], y: [0, 6], fns: [{ f: (t) => Math.exp(k * t), label: 'y = e^(kt)', tone: k > 0 ? 'ok' : k < 0 ? 'err' : 'dim' }], pts: [{ x: 0, y: 1, tone: 'acc' }], xLabel: 't' }),
        caption: (k) => `$k = ${tex(k)}$: ${k > 0 ? 'miktar büyür; her $\\frac{\\ln 2}{k}$ sürede iki katına çıkar.' : k < 0 ? 'miktar azalır; sıfıra yaklaşır ama sıfır olmaz.' : 'hız sıfır, miktar sabit kalır.'}`,
      },
    },
    {
      k: 'example',
      text: '$y = e^{2x}$, $y\'\' - 3y\' + 2y = 0$ denkleminin çözümü müdür?',
      viz: {
        t: 'plot',
        x: [-2, 1],
        y: [-1, 6],
        fns: [
          { f: () => 0, label: 'e^(2x): sol taraf = 0', tone: 'acc' },
          { f: (x) => 2 * Math.exp(3 * x), label: 'e^(3x): sol taraf ≠ 0', tone: 'err' },
        ],
      },
      lines: [
        'Türevleri al: $y\' = 2e^{2x}$, $y\'\' = 4e^{2x}$',
        'Yerine koy: $4e^{2x} - 3 \\cdot 2e^{2x} + 2e^{2x}$',
        '$e^{2x}$ ortak: $(4 - 6 + 2)e^{2x} = 0$',
        'Her $x$ için sıfır: $y = e^{2x}$ bir çözümdür.',
        '$y = e^{3x}$ dersen $(9 - 9 + 2)e^{3x} \\ne 0$: çözüm değil.',
      ],
    },
    {
      k: 'explain',
      text: 'Denklem ve bir başlangıç koşulu birlikte **başlangıç değer problemi** (BDP) oluşturur.\n\n$y\' = f(x, y)$ her noktada bir eğim verir. Kısa çizgilerle çizilen bu **eğim alanı**, çözümlerin yolunu gösterir. Şekil: $y\' = x - y$ ve iki çözüm.',
      rule: 'Varlık ve teklik: $f$ ve $\\frac{\\partial f}{\\partial y}$ sürekliyse $y\' = f(x, y)$, $y(x_0) = y_0$ problemi yakınlarda tek çözüme sahiptir.',
      viz: slopes((x, y) => x - y, [-1, 4], [-2, 4], [
        { f: (x) => x - 1 + 2 * Math.exp(-x), tone: 'acc' },
        { f: (x) => x - 1 - Math.exp(-x), tone: 'info' },
      ]),
    },
    {
      k: 'example',
      text: 'Bir kültürde $1000$ bakteri var. $3$ saat sonra $8000$ oluyor. Büyüme $N\' = kN$ ise $5$. saatte kaç bakteri olur?',
      viz: {
        t: 'plot',
        x: [0, 6],
        y: [0, 36],
        fns: [{ f: (t) => 2 ** t, tone: 'acc' }],
        pts: [
          { x: 0, y: 1, label: '1000', tone: 'ok' },
          { x: 3, y: 8, label: '8000', tone: 'ok' },
          { x: 5, y: 32, label: '?', tone: 'warn' },
        ],
        vlines: [5],
        xLabel: 't (saat)',
        yLabel: 'N (bin)',
      },
      lines: [
        'Çözüm: $N = 1000e^{kt}$',
        '$t = 3$: $1000e^{3k} = 8000$, yani $e^{3k} = 8$',
        '$e^{k} = 2$: sayı her saat iki katına çıkıyor. $N = 1000 \\cdot 2^t$',
        '$N(5) = 1000 \\cdot 32 = 32\\,000$',
      ],
    },
    {
      k: 'input',
      text: 'Bir nüfus $N\' = kN$ modeline uyuyor ve her $2$ saatte iki katına çıkıyor. Başta $500$ birey varsa $6$ saat sonra kaç birey olur?',
      viz: {
        t: 'numline',
        min: 0,
        max: 6,
        marks: [
          { x: 0, label: '500', tone: 'ok' },
          { x: 6, label: '?', tone: 'warn' },
        ],
        jumps: [{ from: 0, to: 2, label: '×2' }],
      },
      answer: 4000,
      hints: ['$6$ saatte kaç kez iki katına çıkar?', '$6 = 3 \\cdot 2$: üç kez.'],
      solution: '$N = 500 \\cdot 2^{t/2}$. $N(6) = 500 \\cdot 2^3 = 4000$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Teklik koşulsuz değildir. $y\' = 3y^{2/3}$, $y(0) = 0$ problemini hem $y = 0$ hem $y = x^3$ sağlar: $(x^3)\' = 3x^2 = 3(x^3)^{2/3}$.\n\nNeden? $\\frac{\\partial f}{\\partial y} = 2y^{-1/3}$, $y = 0$\'da tanımsız. Teoremin koşulu bozulunca teklik de bozulabilir.',
      viz: {
        t: 'plot',
        x: [-1.5, 1.5],
        y: [-2, 2],
        field: { f: (_x, y) => [1, 3 * Math.cbrt(y * y)], n: 9 },
        fns: [
          { f: (x) => x ** 3, label: 'y = x³', tone: 'acc' },
          { f: () => 0, label: 'y = 0', tone: 'info' },
        ],
        pts: [{ x: 0, y: 0, label: 'y(0) = 0', tone: 'ok' }],
      },
    },
    {
      k: 'quiz',
      text: 'Hangi fonksiyon $y\' = -2y$, $y(0) = 5$ problemini çözer?',
      viz: {
        t: 'plot',
        x: [0, 2],
        y: [-1.5, 6.5],
        field: { f: (_t, y) => [1, -2 * y] },
        pts: [{ x: 0, y: 5, label: 'y(0) = 5', tone: 'ok' }],
        xLabel: 't',
      },
      options: ['$y = e^{-2t} + 5$', '$y = 5e^{2t}$', '$y = -2e^{5t}$', '$y = 5e^{-2t}$', '$y = -10e^{-2t}$'],
      answer: 3,
      why: '$y = 5e^{-2t}$: $y\' = -10e^{-2t} = -2y$ ve $y(0) = 5$. $e^{-2t} + 5$ koşulu tutturmaz ($y(0) = 6$) ve denklemi sağlamaz. $5e^{2t}$ işaret hatasıdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1798',
      who: 'Thomas Malthus',
      text: 'Malthus, nüfusun kendi büyüklüğüyle orantılı, yani üstel arttığını; besin üretiminin ise daha yavaş arttığını ileri sürdü.\n\nModel kaba ama etkiliydi. Diferansiyel denklemler ise bir asır önce Newton ve Leibniz ile hareketin dili olmuştu.',
      viz: {
        t: 'plot',
        x: [0, 4],
        y: [0, 17],
        fns: [
          { f: (t) => 2 ** t, label: 'nüfus (üstel)', tone: 'acc' },
          { f: (t) => 1 + t, label: 'besin (doğrusal)', tone: 'info' },
        ],
        xLabel: 't',
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Radyoaktif bozunma $N\' = -\\lambda N$: karbon-14 ile yaş tayini.\n- Böbrekler ilacı kandaki miktarla orantılı hızla atar: doz aralıkları bu denklemle hesaplanır.\n- Sürekli bileşik faiz: $A\' = rA$.',
      viz: {
        t: 'plot',
        x: [0, 3.5],
        y: [0, 110],
        fns: [{ f: (t) => 100 * 0.5 ** t, tone: 'acc' }],
        pts: [
          { x: 0, y: 100, tone: 'ok' },
          { x: 1, y: 50, label: '50', tone: 'info' },
          { x: 2, y: 25, label: '25', tone: 'info' },
          { x: 3, y: 12.5, label: '12,5', tone: 'info' },
        ],
        xLabel: 'yarı ömür',
        yLabel: 'kalan (%)',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Diferansiyel denklem: bilinmeyen bir fonksiyon ve türevleri.\n- Mertebe: en yüksek türev. Çözüm: denklemi özdeşlik yapan fonksiyon.\n- $y\' = ky$, $y(0) = y_0$: $y = y_0e^{kt}$.\n\nKarıştırma: **mertebe** (türevin derecesi) ile türevin **kuvveti** farklıdır.',
    },
  ],
  gens: [
    // exponential growth and decay
    (r, lv) => {
      const T = r.int(2, 6);
      const n = r.int(2, lv === 1 ? 3 : 4);
      if (lv === 1) {
        const N0 = r.pick([100, 200, 300, 500, 1000]);
        return numQ({
          text: `Bir nüfus $N\' = kN$ modeline uyuyor ve her $${T}$ saatte iki katına çıkıyor. Başta $${N0}$ birey varsa $${n * T}$ saat sonra kaç birey olur?`,
          ans: N0 * 2 ** n,
          wrong: [N0 * 2 * n, N0 * (n + 1), N0 * 2 ** (n + 1), N0 * 2 ** (n - 1)],
          sol: [`$${n * T}$ saatte $${n * T} \\div ${T} = ${n}$ kez iki katına çıkar.`, `$N = ${N0} \\cdot 2^{${n}} = ${N0 * 2 ** n}$`],
        });
      }
      if (lv === 2) {
        const N0 = 2 ** n * r.int(5, 40);
        return numQ({
          text: `Radyoaktif bir maddenin yarı ömrü $${T}$ yıl ($N\' = -\\lambda N$). Başta $${N0}$ gram varsa $${n * T}$ yıl sonra kaç gram kalır?`,
          ans: N0 / 2 ** n,
          wrong: [N0 - N0 / 2 ** n, N0 / 2, N0 / 2 ** (n + 1), N0 / 2 ** (n - 1)],
          sol: [`$${n * T}$ yılda $${n}$ yarı ömür geçer.`, `$N = ${N0} \\cdot \\left(\\frac{1}{2}\\right)^{${n}} = ${N0 / 2 ** n}$`],
        });
      }
      const m = r.int(2, 3);
      const N0 = r.int(2, 9) * 10;
      return numQ({
        text: `$N\' = kN$ modelinde $N(0) = ${N0}$ ve $N(${T}) = ${N0 * m}$. $N(${n * T})$ kaçtır?`,
        ans: N0 * m ** n,
        wrong: [N0 * m * n, N0 + n * (N0 * m - N0), N0 * m ** (n + 1), N0 * m ** (n - 1)],
        sol: [`$N = ${N0}e^{kt}$ ve $e^{${T}k} = ${m}$`, `$N(${n * T}) = ${N0}e^{${n * T}k} = ${N0} \\cdot \\left(e^{${T}k}\\right)^{${n}} = ${N0} \\cdot ${m}^{${n}}$`, `$N(${n * T}) = ${N0 * m ** n}$`],
      });
    },
    // the order of an equation
    (r, lv) => {
      const n = r.int(1, lv === 1 ? 2 : 4);
      const pw = r.int(lv === 1 ? 1 : 2, 3);
      const lower = n > 1 ? r.int(0, n - 2) : -1;
      const lowPow = r.int(2, 5);
      const parts: string[] = [`(${DER[n - 1]})^{${pw}}`];
      if (lower >= 0) parts.push(`x(${DER[lower]})^{${lowPow}}`);
      if (lv === 3) parts.push(`y^{${r.int(2, 6)}}`);
      const rhs = r.pick(['\\sin x', 'e^{x}', 'x^2', '0']);
      const ordered = r.shuffle(parts).join(' + ');
      return numQ({
        text: `$${ordered} = ${rhs}$ diferansiyel denkleminin mertebesi kaçtır?`,
        ans: n,
        wrong: [pw, n + pw, lower >= 0 ? lowPow : n + 1, n + 1, parts.length],
        sol: [`Denklemdeki türevlere bak: en yüksek türev $${DER[n - 1]}$.`, `Kuvvet (${pw}) mertebeyi değiştirmez.`, `Mertebe: $${n}$`],
      });
    },
    // which exponent r makes e^{rx} a solution
    (r, lv) => {
      let roots: number[];
      let eq: string;
      if (lv === 1) {
        const k = r.nz(-6, 6);
        roots = [k];
        eq = `y\' ${k < 0 ? '+' : '-'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}y = 0`;
      } else if (lv === 2) {
        const k = r.int(2, 7);
        roots = [k, -k];
        eq = `y\'\' - ${k * k}y = 0`;
      } else {
        const a = r.nz(-5, 5);
        let b = r.nz(-5, 5);
        if (b === a) b = -b === a ? b + 1 : -b;
        roots = [a, b];
        eq = `y\'\' ${sum([[-(a + b), "y'"], [a * b, 'y']]).replace(/^(?!-)/, '+ ')} = 0`;
      }
      const right = roots[0];
      const bad = [-right, right * right, roots.length > 1 ? roots[0] + roots[1] : 2 * right, roots.length > 1 ? roots[0] * roots[1] : right + 1, right + 1, right - 1, 2 * right, 0, right + 2, right - 2, right + 3, right - 3, 3 * right].filter((x) => !roots.includes(x));
      return mcq({
        text: `$y = e^{rx}$ fonksiyonu $${eq}$ denklemini sağlıyor. $r$ aşağıdakilerden hangisi olabilir?`,
        right: `$r = ${right}$`,
        wrong: four(`$r = ${right}$`, bad.map((x) => `$r = ${x}$`)),
        sol: [
          '$y = e^{rx}$ ise $y\' = re^{rx}$ ve $y\'\' = r^2e^{rx}$.',
          lv === 1 ? `Yerine koy: $(r ${roots[0] < 0 ? '+' : '-'} ${Math.abs(roots[0])})e^{rx} = 0$` : `Yerine koy ve $e^{rx}$\'e böl: $${lv === 2 ? `r^2 - ${roots[0] ** 2}` : `(r ${roots[0] < 0 ? '+' : '-'} ${Math.abs(roots[0])})(r ${roots[1] < 0 ? '+' : '-'} ${Math.abs(roots[1])})`} = 0$`,
          `Kökler: $${roots.join(', \\; ')}$. Şıklarda olan: $r = ${right}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Değişkenlerine ayrılabilen denklemler
const ayrilabilir: Lesson = {
  id: 'uni-ayrilabilir',
  goal: 'Değişkenlerine ayrılabilen denklemleri tanıyıp çözebilir, sabit çözümleri bulabilir ve soğuma ile lojistik büyüme modellerini kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Masadaki çay soğuyor. Odayla arasındaki sıcaklık farkı büyükken hızlı, fark küçülünce yavaş soğur.\n\n$T\' = -k(T - 20)$ gibi denklemlerde $T$\'yi bir tarafa, $t$\'yi öbür tarafa toplayabilir miyiz? Bu derste bunu göreceğiz.',
      viz: {
        t: 'plot',
        x: [0, 40],
        y: [0, 120],
        field: { f: (_t, T) => [1, -(Math.LN2 / 10) * (T - 20)], n: 9 },
        fns: [
          { f: (t) => 20 + 70 * 0.5 ** (t / 10), label: 'çay', tone: 'acc' },
          { f: () => 20, label: 'oda: 20°C', tone: 'info', dash: true },
        ],
        xLabel: 't (dk)',
        yLabel: 'T (°C)',
      },
    },
    {
      k: 'explain',
      text: '$y\' = g(x)h(y)$ biçimindeki denkleme **değişkenlerine ayrılabilir** denir: sağ taraf, yalnız $x$\'e ve yalnız $y$\'ye bağlı iki çarpana ayrılır.\n\nYöntem: $y$\'leri sola, $x$\'leri sağa topla ve iki tarafın integralini al.',
      rule: '$y\' = g(x)h(y)$ ise $\\int \\frac{dy}{h(y)} = \\int g(x) \\, dx + C$ ($h(y) \\ne 0$ olan yerde).',
      viz: {
        t: 'table',
        head: ['Denklem', '$g(x)$', '$h(y)$'],
        rows: [
          ["$y' = xy$", '$x$', '$y$'],
          ["$y' = \\frac{x}{y}$", '$x$', '$\\frac{1}{y}$'],
          ["$y' = y^2 - 1$", '$1$', '$y^2 - 1$'],
          ["$y' = x + y$", 'yok', 'yok'],
        ],
      },
    },
    {
      k: 'example',
      text: 'Yöntem neden doğru? "$dy$ ile $dx$\'i ayırmak" neyin kısaltmasıdır?',
      lines: [
        '$h(y) \\ne 0$ olan yerde iki tarafı böl: $\\frac{y\'(x)}{h(y(x))} = g(x)$',
        '$H\' = \\frac{1}{h}$ olan bir $H$ al. Zincir kuralı: $\\frac{d}{dx}H(y(x)) = \\frac{y\'(x)}{h(y(x))}$',
        'Öyleyse $\\frac{d}{dx}H(y(x)) = g(x)$',
        'İki tarafın integrali: $H(y) = G(x) + C$, burada $G\' = g$',
        'Bu, $\\int \\frac{dy}{h(y)} = \\int g \\, dx$ yazımının ta kendisidir. Leibniz gösterimi zincir kuralını saklar.',
      ],
    },
    {
      k: 'quiz',
      text: 'Hangi denklem değişkenlerine ayrılabilir?',
      options: ['$y\' = x + y$', '$y\' = \\sin(xy)$', '$y\' = e^{x + y}$', '$y\' = x^2 + y^2$', '$y\' = \\ln(x + y)$'],
      answer: 2,
      why: '$e^{x + y} = e^x \\cdot e^y$: bir $x$ çarpanı ve bir $y$ çarpanı. Öbürleri çarpım biçimine getirilemez; örneğin $x + y$ bir toplamdır.',
    },
    {
      k: 'example',
      text: '$y\' = xy$, $y(0) = 2$ problemini çöz.',
      viz: {
        t: 'plot',
        x: [-2, 2],
        y: [-1, 9],
        field: { f: (x, y) => [1, x * y] },
        fns: [{ f: (x) => 2 * Math.exp((x * x) / 2), tone: 'acc' }],
        pts: [{ x: 0, y: 2, label: 'y(0) = 2', tone: 'ok' }],
      },
      lines: [
        'Ayır: $\\frac{dy}{y} = x \\, dx$',
        'İntegral al: $\\ln|y| = \\frac{x^2}{2} + C$',
        'Üstel al: $y = Ae^{x^2/2}$; burada $A = \\pm e^C$ (ve $y = 0$ da çözüm, yani $A = 0$)',
        '$y(0) = A = 2$',
        'Çözüm: $y = 2e^{x^2/2}$',
      ],
    },
    {
      k: 'explain',
      text: 'Üstel büyüme sınırsız süremez. **Lojistik model**: $P\' = rP\\left(1 - \\frac{P}{K}\\right)$; $K$ taşıma kapasitesidir. Denklem ayrılabilir; çözümü:\n\n$$P(t) = \\frac{K P_0}{P_0 + (K - P_0)e^{-rt}}$$\n\nSürgü: $P_0$\'ı değiştir ($K = 10$, $r = 1$).',
      rule: 'Lojistik model $P\' = rP(1 - P/K)$: $P$ küçükken üstel büyür, sonra $K$\'ye yaklaşır.',
      viz: {
        t: 'dyn',
        param: { label: 'P₀', min: 0.5, max: 15, step: 0.5, value: 1 },
        view: (P0) => ({ t: 'plot', x: [0, 8], y: [0, 16], fns: [{ f: (t) => (10 * P0) / (P0 + (10 - P0) * Math.exp(-t)), label: 'P(t)', tone: 'acc' }], hlines: [10], pts: [{ x: 0, y: P0, tone: 'acc' }], xLabel: 't', yLabel: 'P' }),
        caption: (P0) => (P0 < 10 ? `$P_0 = ${tex(P0)} < K$: nüfus artar ve $K = 10$\'a yaklaşır.` : P0 > 10 ? `$P_0 = ${tex(P0)} > K$: nüfus azalır ve $K = 10$\'a iner.` : '$P_0 = K$: sabit çözüm, nüfus değişmez.'),
      },
    },
    {
      k: 'input',
      text: '$y\' = \\frac{x}{y}$, $y(0) = 3$ ($y > 0$) problemini çöz. $y(4)$ kaçtır?',
      viz: {
        t: 'plot',
        x: [0, 5],
        y: [0, 7],
        field: { f: (x, y) => [1, x / y], n: 9 },
        pts: [{ x: 0, y: 3, label: 'y(0) = 3', tone: 'ok' }],
        vlines: [4],
      },
      answer: 5,
      hints: ['Ayır: $y \\, dy = x \\, dx$', 'İntegral: $\\frac{y^2}{2} = \\frac{x^2}{2} + C$. $y(0) = 3$ ile $C$\'yi bul.'],
      solution: '$y^2 = x^2 + 9$. $y(4) = \\sqrt{16 + 9} = 5$.',
    },
    {
      k: 'example',
      text: 'Bir çay $90^\\circ$C. Oda $20^\\circ$C. $10$ dakika sonra çay $55^\\circ$C. $T\' = -k(T - 20)$ ise $20$. dakikada sıcaklık kaçtır?',
      viz: {
        t: 'dyn',
        play: true,
        param: { label: 't', min: 0, max: 40, step: 1, value: 10, unit: ' dk' },
        view: (t) => {
          const T = 20 + 70 * 0.5 ** (t / 10);
          return {
            t: 'plot',
            x: [0, 44],
            y: [0, 100],
            fns: [{ f: (u) => 20 + 70 * 0.5 ** (u / 10), tone: 'acc' }],
            hlines: [20],
            segs: [{ a: [t, 20], b: [t, T], tone: 'info', label: 'fark' }],
            pts: [{ x: t, y: T, tone: 'acc' }],
            xLabel: 't (dk)',
            yLabel: 'T (°C)',
          };
        },
        caption: (t) => `$t = ${t}$ dk: $T \\approx ${tex(rd(20 + 70 * 0.5 ** (t / 10), 1))}^\\circ$C, odayla fark $\\approx ${tex(rd(70 * 0.5 ** (t / 10), 1))}^\\circ$C.`,
      },
      lines: [
        'Ayır: $\\frac{dT}{T - 20} = -k \\, dt$, yani $T - 20 = Ae^{-kt}$',
        '$T(0) = 90$: $A = 70$',
        '$T(10) = 55$: $35 = 70e^{-10k}$, yani $e^{-10k} = \\frac{1}{2}$',
        'Fark her $10$ dakikada yarıya iniyor.',
        '$T(20) = 20 + 70 \\cdot \\frac{1}{4} = 37{,}5$ derece',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$h(y)$\'ye bölerken $h(y) = 0$ olan durumu kaybedebilirsin. $h(y_0) = 0$ ise $y = y_0$ **sabit çözüm**dür: türevi $0$, sağ taraf da $0$.\n\n$y\' = y^2 - 1$ için $y = 1$ ve $y = -1$ sabit çözümlerdir. Ayırma yönteminin formülü bunları vermeyebilir; ayrıca yaz.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-2.5, 2.5],
        field: { f: (_x, y) => [1, y * y - 1] },
        fns: [
          { f: () => 1, label: 'y = 1', tone: 'acc' },
          { f: () => -1, label: 'y = −1', tone: 'acc' },
          { f: (x) => -Math.tanh(x), label: 'başka bir çözüm', tone: 'info', dash: true },
        ],
      },
    },
    {
      k: 'quiz',
      text: '$y\' = x^2 \\, y(y - 3)$ denkleminin sabit çözümleri hangileridir?',
      options: ['Yalnız $y = 3$', '$y = -3$ ve $y = 0$', 'Sabit çözüm yok', '$y = 0$, $y = 3$ ve $x = 0$', '$y = 0$ ve $y = 3$'],
      answer: 4,
      why: 'Sabit $y$ için $y\' = 0$; her $x$ için $x^2y(y - 3) = 0$ olmalı: $y = 0$ ya da $y = 3$. $x = 0$ bir çözüm değil, bir noktadır; sabit çözüm her $x$ için geçerli olmalı.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1690\'lar',
      who: 'Gottfried Leibniz ve Johann Bernoulli',
      text: 'Kalkülüsün ilk yıllarında Leibniz ve Bernoulli kardeşler mektuplarla birbirlerine denklem soruyordu. Değişkenleri ayırma yöntemi bu yazışmalarda ortaya çıktı.\n\nLeibniz\'in $\\frac{dy}{dx}$ gösterimi yöntemi doğal gösterdi: kesir gibi ayrılıyor.',
      viz: { t: 'formula', tex: '\\begin{aligned} \\frac{dy}{dx} &= g(x) \\, h(y) \\\\ \\frac{dy}{h(y)} &= g(x) \\, dx \\end{aligned}', note: '$dy$ ve $dx$ kesir gibi ayrılır.' },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Adli tıpta ölüm saati, vücut sıcaklığının soğuma denklemiyle tahmin edilir.\n- Balıkçılıkta stok lojistik modelle izlenir; en çok av $P = K/2$ civarında sürdürülebilir.\n- Kimyada birinci mertebe tepkimelerde derişim $c\' = -kc$ ile azalır.',
      viz: {
        t: 'plot',
        x: [0, 11],
        y: [0, 3.2],
        fns: [{ f: (P) => P * (1 - P / 10), to: 10, label: 'büyüme hızı: P(1 − P/K)', tone: 'acc' }],
        pts: [{ x: 5, y: 2.5, label: 'en hızlı: P = K/2', tone: 'ok' }],
        vlines: [5],
        xLabel: 'P',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $y\' = g(x)h(y)$: $\\int \\frac{dy}{h(y)} = \\int g \\, dx$.\n- Başlangıç koşuluyla sabiti bul.\n- $h(y_0) = 0$ ise $y = y_0$ sabit çözümdür; ayrıca yaz.\n\nKarıştırma: $y\' = e^{x+y}$ ayrılır ($e^x e^y$), $y\' = x + y$ ayrılmaz.',
    },
  ],
  gens: [
    // solve a separable problem and evaluate
    (r, lv) => {
      if (lv === 1) {
        const [a, b, c] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]] as const);
        return numQ({
          text: `$y\' = \\frac{x}{y}$, $y(0) = ${a}$ ($y > 0$) ise $y(${b})$ kaçtır?`,
          ans: c,
          wrong: [a + b, b, Math.abs(a - b), c * c],
          sol: ['Ayır: $y \\, dy = x \\, dx$', `$y^2 = x^2 + C$; $y(0) = ${a}$ ile $C = ${a * a}$`, `$y(${b}) = \\sqrt{${b * b} + ${a * a}} = ${c}$`],
        });
      }
      if (lv === 2) {
        // y' = k x / y: y^2 = k x^2 + y0^2, chosen so that the answer is whole
        const cands: [number, number, number, number][] = [];
        for (let k = 2; k <= 8; k++) for (let x = 1; x <= 4; x++) for (let y0 = 1; y0 <= 9; y0++) {
          const s = Math.round(Math.sqrt(k * x * x + y0 * y0));
          if (s * s === k * x * x + y0 * y0) cands.push([k, x, y0, s]);
        }
        const [k, x, y0, s] = r.pick(cands);
        return numQ({
          text: `$y\' = \\frac{${k}x}{y}$, $y(0) = ${y0}$ ($y > 0$) ise $y(${x})$ kaçtır?`,
          ans: s,
          wrong: [y0 + k * x, Math.round(Math.sqrt(k * x + y0 * y0)), s * s, y0 + x],
          sol: [`Ayır: $y \\, dy = ${k}x \\, dx$`, `$\\frac{y^2}{2} = ${fr(k, 2)}x^2 + C$, yani $y^2 = ${k}x^2 + ${y0 * y0}$`, `$y(${x}) = \\sqrt{${k * x * x} + ${y0 * y0}} = ${s}$`],
        });
      }
      const c0 = r.int(5, 20);
      const x1 = r.int(1, Math.floor(Math.sqrt(c0 - 1)));
      return fracQ({
        text: `$y\' = 2xy^2$, $y(0) = \\frac{1}{${c0}}$ ise $y(${x1})$ kaçtır?`,
        ans: [1, c0 - x1 * x1],
        wrong: [[1, c0 + x1 * x1], [c0 - x1 * x1, 1], [1 - c0 * x1 * x1, c0], [1, c0 - 2 * x1 * x1 || c0 + 1]],
        sol: ['Ayır: $\\frac{dy}{y^2} = 2x \\, dx$', 'İntegral: $-\\frac{1}{y} = x^2 + C$', `$y(0) = \\frac{1}{${c0}}$: $C = -${c0}$, yani $y = \\frac{1}{${c0} - x^2}$`, `$y(${x1}) = \\frac{1}{${c0} - ${x1 * x1}} = ${fr(1, c0 - x1 * x1)}$`],
      });
    },
    // Newton's law of cooling
    (r, lv) => {
      const A = r.pick([15, 20, 25]);
      const d0 = r.pick([16, 32, 48, 64]);
      const T0 = A + d0;
      const tau = r.int(5, 15);
      const n = lv === 1 ? 2 : lv === 2 ? 3 : r.int(2, 4);
      const half = A + d0 / 2;
      if (lv === 3) {
        const target = A + d0 / 2 ** n;
        return numQ({
          text: `Bir içecek $${T0}^\\circ$C, oda $${A}^\\circ$C. $T\' = -k(T - ${A})$. $${tau}$ dakika sonra içecek $${half}^\\circ$C oluyor. Kaçıncı dakikada $${tex(target)}^\\circ$C olur?`,
          ans: n * tau,
          wrong: [Math.round(((T0 - target) / (T0 - half)) * tau), (n + 1) * tau, (n - 1) * tau, 2 ** n * tau],
          sol: [`$T - ${A} = ${d0}e^{-kt}$`, `$${tau}$ dakikada fark yarıya iniyor: $${d0} \\to ${d0 / 2}$`, `Hedef fark: $${tex(target)} - ${A} = ${tex(d0 / 2 ** n)} = ${d0} \\cdot \\left(\\frac{1}{2}\\right)^{${n}}$`, `$${n}$ yarılanma: $t = ${n * tau}$ dakika`],
        });
      }
      const ans = A + d0 / 2 ** n;
      return numQ({
        text: `Bir içecek $${T0}^\\circ$C, oda $${A}^\\circ$C. $T\' = -k(T - ${A})$. $${tau}$ dakika sonra içecek $${half}^\\circ$C oluyor. $${n * tau}$. dakikada sıcaklık kaç derecedir?`,
        ans,
        wrong: [T0 - (n * d0) / 2, d0 / 2 ** n, A + d0 / 2 ** (n - 1), A + d0 / (2 * n)],
        sol: [`$T - ${A} = ${d0}e^{-kt}$`, `$${tau}$ dakikada fark yarıya iniyor: $e^{-${tau}k} = \\frac{1}{2}$`, `$${n * tau}$ dakika $= ${n}$ yarılanma: fark $${d0} \\cdot \\left(\\frac{1}{2}\\right)^{${n}} = ${tex(d0 / 2 ** n)}$`, `$T = ${A} + ${tex(d0 / 2 ** n)} = ${tex(ans)}$`],
      });
    },
    // constant (equilibrium) solutions
    (r, lv) => {
      const a = r.int(1, 6);
      let b = r.int(-6, 6);
      if (b === a || b === -a || b === 0) b = a + 1;
      const gx = r.pick(['x', 'x^2', '\\cos x', 'e^{x}']);
      let eq: string;
      let roots: number[];
      if (lv === 1) {
        eq = `${gx} \\, (y - ${a})`;
        roots = [a];
      } else if (lv === 2) {
        eq = `${gx} \\, (y - ${a})(y ${b < 0 ? '+' : '-'} ${Math.abs(b)})`;
        roots = [a, b];
      } else {
        eq = `${gx} \\, (y^2 - ${a * a})`;
        roots = [a, -a];
      }
      const set = (xs: number[]) => (xs.length ? `$${[...xs].sort((u, v) => u - v).map((v) => `y = ${v}`).join('$, $')}$` : 'Sabit çözüm yok');
      const right = set(roots);
      const cand = [set(roots.map((v) => -v)), set([...roots, 0]), set([roots[0]]), set([a * a]), set([0]), 'Sabit çözüm yok', set([...roots.map((v) => -v), ...roots].filter((v, i, s) => s.indexOf(v) === i))];
      return mcq({
        text: `$y\' = ${eq}$ denkleminin sabit çözümleri hangileridir?`,
        right,
        wrong: four(right, cand, [set([a + 1]), set([a, a + 1])]),
        sol: ['Sabit çözümde $y\' = 0$ olur; sağ taraf her $x$ için sıfır olmalı.', `$x$\'e bağlı çarpan ($${gx}$) her $x$ için sıfır değildir; $y$\'li çarpan sıfır olmalı.`, `Sabit çözümler: ${right}`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Birinci mertebe lineer denklemler
/** a mixing tank: what flows in (above), what is inside, what flows out (below, right) */
function tank(inText: string, outText: string): Geo {
  return {
    t: 'geo',
    pts: { A: [0, 0], B: [4, 0], C: [4, 3], D: [0, 3], E: [0, 2.3], F: [4, 2.3], G: [1, 4.4], H: [1, 2.6], K: [4, 0.5], L: [6, 0.5], M: [-3, 0], N: [7.6, 0] },
    polys: [{ p: 'ABFE', fill: 'info', tone: 'info' }],
    segs: ['DA', 'AB', 'BC', { s: 'GH', arrow: true, tone: 'ok' }, { s: 'KL', arrow: true, tone: 'vio' }],
    texts: [
      { at: [1, 4.9], s: inText, tone: 'ok' },
      { at: [2, 1.55], s: '100 L su' },
      { at: [2, 0.7], s: 'Q(t) kg tuz', tone: 'acc' },
      { at: [6.2, -0.5], s: outText, tone: 'vio' },
    ],
    hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'L', 'M', 'N'],
  };
}

const lineerBirinci: Lesson = {
  id: 'uni-lineer-birinci',
  goal: 'Birinci mertebe lineer bir denklemi integrasyon çarpanıyla çözebilir, çözümü geçici ve kalıcı kısımlarına ayırıp yorumlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$100$ litrelik bir tanka litresinde $0{,}2$ kg tuz olan su giriyor. Karışım aynı hızla dışarı akıyor. Tanktaki tuz miktarı $Q(t)$ nasıl değişir?\n\n$Q\'$, giren tuz hızı eksi çıkan tuz hızıdır. Çıkan, $Q$ ile orantılı. Bu denklem ayrılabilir olmayabilir; yeni bir yöntem gerekir.',
      viz: tank('giren su: litrede 0,2 kg tuz', 'çıkan karışım'),
    },
    {
      k: 'explain',
      text: '$y\' + p(x)y = q(x)$ biçimindeki denkleme **birinci mertebe lineer** denir. "Lineer": $y$ ve $y\'$ yalnız birinci kuvvetten bulunur, birbirleriyle çarpılmaz.\n\nÖrnek: $y\' + 2y = 4$ lineer. $y\' + y^2 = x$ lineer değil.',
      viz: {
        t: 'table',
        head: ['Denklem', 'Lineer mi?'],
        rows: [
          ["$y' + 2y = 4$", 'evet'],
          ["$y' + xy = x^2$", 'evet'],
          ["$y' + y^2 = x$", 'hayır: $y^2$ var'],
          ["$yy' = x$", "hayır: $y \\cdot y'$ var"],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Fikir: çarpım kuralını tersten oku. $(\\mu y)\' = \\mu y\' + \\mu\' y$.\n\nDenklemi bir $\\mu(x)$ ile çarp: $\\mu y\' + \\mu p y = \\mu q$. $\\mu\' = p\\mu$ seçersek sol taraf $(\\mu y)\'$ olur. Bu $\\mu$\'ye **integrasyon çarpanı** denir: $\\mu = e^{\\int p \\, dx}$.',
      rule: '$y\' + p y = q$ için $\\mu = e^{\\int p \\, dx}$. O zaman $(\\mu y)\' = \\mu q$ ve $y = \\frac{1}{\\mu}\\left(\\int \\mu q \\, dx + C\\right)$.',
    },
    {
      k: 'example',
      text: '$y\' + 2y = 4$ denklemini çöz.',
      viz: {
        t: 'plot',
        x: [0, 3],
        y: [-1, 6],
        field: { f: (_x, y) => [1, 4 - 2 * y], n: 9 },
        fns: [
          { f: (x) => 2 + 2 * Math.exp(-2 * x), label: 'C = 2', tone: 'acc' },
          { f: () => 2, label: 'C = 0', tone: 'ok' },
          { f: (x) => 2 - 2 * Math.exp(-2 * x), label: 'C = −2', tone: 'info' },
        ],
      },
      lines: [
        '$p = 2$: $\\mu = e^{\\int 2 \\, dx} = e^{2x}$',
        'Çarp: $e^{2x}y\' + 2e^{2x}y = 4e^{2x}$. Sol taraf $(e^{2x}y)\'$',
        'İntegral al: $e^{2x}y = 2e^{2x} + C$',
        'Böl: $y = 2 + Ce^{-2x}$',
        'Denetle: $y\' = -2Ce^{-2x}$ ve $y\' + 2y = -2Ce^{-2x} + 4 + 2Ce^{-2x} = 4$',
      ],
    },
    {
      k: 'quiz',
      text: '$y\' + \\frac{3}{x}y = x$ ($x > 0$) denkleminin integrasyon çarpanı hangisidir?',
      options: ['$\\frac{3}{x}$', '$e^{3x}$', '$x^{-3}$', '$3\\ln x$', '$x^3$'],
      answer: 4,
      why: '$\\mu = e^{\\int 3/x \\, dx} = e^{3\\ln x} = x^3$. $3\\ln x$, üstel almayı unutmaktır. $x^{-3}$ işaret hatasıdır.',
    },
    {
      k: 'explain',
      text: '$y = 2 + Ce^{-2x}$ iki parçadır: $2$ **kalıcı** kısım, $Ce^{-2x}$ **geçici** kısım. Başlangıç değeri ne olursa olsun geçici kısım söner.\n\nSürgüyle $y(0)$\'ı değiştir: bütün çözümler $y = 2$\'ye yaklaşır.',
      rule: 'Lineer denklemin genel çözümü = bir özel çözüm + homojen denklemin ($q = 0$) genel çözümü.',
      viz: {
        t: 'dyn',
        param: { label: 'y(0)', min: -2, max: 6, step: 0.5, value: 5 },
        view: (y0) => ({ t: 'plot', x: [0, 3], y: [-2, 6], fns: [{ f: (x) => 2 + (y0 - 2) * Math.exp(-2 * x), label: 'y(x)', tone: 'acc' }], hlines: [2], pts: [{ x: 0, y: y0, tone: 'acc' }] }),
        caption: (y0) => (y0 === 2 ? '$y(0) = 2$: $C = 0$, $y = 2$ (sabit çözüm, geçici kısım yok).' : `$y(0) = ${tex(y0)}$: $C = ${tex(y0 - 2)}$, $y = 2 ${y0 - 2 < 0 ? '-' : '+'} ${tex(Math.abs(y0 - 2))}e^{-2x}$`),
      },
    },
    {
      k: 'example',
      text: '$xy\' + y = 2x$, $y(1) = 3$ ($x > 0$) problemini çöz.',
      viz: {
        t: 'plot',
        x: [0, 5],
        y: [0, 7],
        fns: [{ f: (x) => x + 2 / x, from: 0.05, tone: 'acc' }],
        segs: [{ a: [0, 0], b: [5, 5], tone: 'dim', dash: true, label: 'y = x' }],
        pts: [{ x: 1, y: 3, label: 'y(1) = 3', tone: 'ok' }],
      },
      lines: [
        'Standart biçim: $x$\'e böl. $y\' + \\frac{1}{x}y = 2$',
        '$\\mu = e^{\\ln x} = x$. Aslında sol taraf zaten $(xy)\'$ idi.',
        '$(xy)\' = 2x$, integral: $xy = x^2 + C$',
        '$y = x + \\frac{C}{x}$',
        '$y(1) = 1 + C = 3$, $C = 2$. Çözüm: $y = x + \\frac{2}{x}$',
      ],
    },
    {
      k: 'input',
      text: '$xy\' + 2y = 4x^2$, $y(1) = 2$ ($x > 0$) problemini çöz. $y(2)$ kaçtır?',
      viz: {
        t: 'plot',
        x: [0, 3.2],
        y: [0, 8],
        field: { f: (x, y) => [1, 4 * x - (2 * y) / x], n: 9 },
        pts: [{ x: 1, y: 2, label: 'y(1) = 2', tone: 'ok' }],
        vlines: [2],
      },
      answer: '17/4',
      hints: ['Standart biçim: $y\' + \\frac{2}{x}y = 4x$. $\\mu = x^2$.', '$(x^2y)\' = 4x^3$, yani $x^2y = x^4 + C$.'],
      solution: '$y = x^2 + \\frac{C}{x^2}$. $y(1) = 1 + C = 2$, $C = 1$. $y(2) = 4 + \\frac{1}{4} = \\frac{17}{4}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Formül, $y\'$ katsayısı $1$ iken geçerlidir. $xy\' + 2y = 4x^2$ için $p = 2$ değil, $p = \\frac{2}{x}$\'tir: önce $x$\'e böl.\n\nİkinci sık hata: yalnız sol tarafı $\\mu$ ile çarpmak. Sağ taraf da $\\mu$ ile çarpılır: $(\\mu y)\' = \\mu q$.',
      viz: {
        t: 'table',
        head: ["$xy' + 2y = 4x^2$", '$p$', '$\\mu$'],
        rows: [
          ['Bölmeden (yanlış)', '$2$', '$e^{2x}$'],
          ["$x$'e bölünce (doğru)", '$\\frac{2}{x}$', '$x^2$'],
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Tank: $100$ L su, litresinde $0{,}2$ kg tuz olan su $5$ L/dk girer, karışım $5$ L/dk çıkar. $Q\' = 1 - \\frac{Q}{20}$. Uzun vadede tankta kaç kg tuz olur?',
      viz: tank('giren: 5 L/dk, litrede 0,2 kg tuz', 'çıkan: 5 L/dk'),
      options: ['$20$ kg', '$0$ kg', '$100$ kg', '$1$ kg', '$5$ kg'],
      answer: 0,
      why: '$Q = 20 + Ce^{-t/20}$: geçici kısım söner, $Q \\to 20$. Sezgi: sonunda tanktaki su giren suyla aynı derişimde olur: $0{,}2 \\cdot 100 = 20$ kg.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1695',
      who: 'Jacob Bernoulli',
      text: 'Jacob Bernoulli $y\' + py = qy^n$ denklemini çözüm için ortaya attı. Leibniz, değişken değiştirerek bunun lineer bir denkleme indiğini gösterdi.\n\nİntegrasyon çarpanı yöntemini 18. yüzyılda Euler genel bir yöntem olarak düzenledi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- RC devresi: kondansatör $RQ\' + \\frac{Q}{C} = E$ denklemiyle dolar; telefon flaşı böyle şarj olur.\n- Damardan sabit hızla verilen ilacın kandaki düzeyi kalıcı bir değere yerleşir.\n- Karışım tankları: arıtma tesislerinde kirlilik derişimi.',
      viz: {
        t: 'plot',
        x: [0, 5.2],
        y: [0, 1.25],
        fns: [{ f: (u) => 1 - Math.exp(-u), tone: 'acc' }],
        hlines: [1],
        pts: [
          { x: 1, y: 1 - Math.exp(-1), label: '%63', tone: 'info' },
          { x: 2, y: 1 - Math.exp(-2), label: '%86', tone: 'info' },
          { x: 3, y: 1 - Math.exp(-3), label: '%95', tone: 'info' },
        ],
        xLabel: 't / RC',
        yLabel: 'yük / tam yük',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $y\' + py = q$: $\\mu = e^{\\int p \\, dx}$, sonra $(\\mu y)\' = \\mu q$.\n- Önce standart biçim: $y\'$ katsayısı $1$.\n- Çözüm = kalıcı kısım + sönen geçici kısım.\n\nKarıştırma: **lineer** denklem ile **ayrılabilir** denklem farklıdır; $y\' + 2y = 4$ ikisidir, $y\' + xy = x^2$ yalnız lineerdir.',
    },
  ],
  gens: [
    // steady state, constant, or value of a linear equation
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(1, 6);
        const L = r.nz(-6, 6);
        const b = a * L;
        const y0 = r.int(-5, 9);
        return numQ({
          text: `$y\' + ${a === 1 ? '' : a}y = ${b}$, $y(0) = ${y0}$ ise $\\lim_{t \\to \\infty} y(t)$ kaçtır?`,
          ans: L,
          wrong: [-L, y0, b, y0 - L],
          positive: false,
          sol: [`$\\mu = e^{${a}t}$: $y = ${fr(b, a)} + Ce^{-${a}t}$`, `$e^{-${a}t} \\to 0$, geçici kısım söner.`, `Limit: $${L}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(1, 5);
        const L = r.nz(-5, 5);
        const b = a * L;
        const y0 = r.int(-6, 9);
        return numQ({
          text: `$y\' + ${a === 1 ? '' : a}y = ${b}$, $y(0) = ${y0}$ probleminin çözümü $y = ${L} + Ce^{-${a === 1 ? '' : a}t}$ biçimindedir. $C$ kaçtır?`,
          ans: y0 - L,
          wrong: [y0, y0 + L, L - y0, y0 - b],
          positive: false,
          sol: [`$t = 0$ koy: $y(0) = ${L} + C$`, `$${y0} = ${L} + C$`, `$C = ${y0 - L}$`],
        });
      }
      const n = r.int(1, 3);
      const m = r.int(0, 2);
      const k = m + n + 1;
      const c = k * r.int(1, 3);
      const y1 = r.int(1, 6);
      const K = y1 - c / k;
      // y = c x^{m+1}/k + K / x^n, at x = 2
      const num = (c / k) * 2 ** (m + 1) * 2 ** n + K;
      return fracQ({
        text: `$y\' + \\frac{${n}}{x}y = ${c}${m === 0 ? '' : m === 1 ? 'x' : `x^{${m}}`}$, $y(1) = ${y1}$ ($x > 0$) ise $y(2)$ kaçtır?`,
        ans: [num, 2 ** n],
        wrong: [[num, 1], [(c / k) * 2 ** (m + 1) * 2 ** n - K, 2 ** n], [c * 2 ** (m + 1) * 2 ** n + K, 2 ** n], [(c / k) * 2 ** (m + 1) + K, 1]],
        sol: [`$\\mu = e^{${n === 1 ? '' : n}\\ln x} = ${xp(n)}$`, `$(${xp(n)}y)\' = ${c}${xp(m + n)}$, integral: $${xp(n)}y = ${fr(c, k)}${xp(k)} + K$`, `$y = ${fr(c, k)}${xp(m + 1)} + \\frac{K}{${xp(n)}}$; $y(1) = ${y1}$ ile $K = ${K}$`, `$y(2) = ${fr(c, k)} \\cdot ${2 ** (m + 1)} + \\frac{${K}}{${2 ** n}} = ${fr(num, 2 ** n)}$`],
      });
    },
    // which integrating factor
    (r, lv) => {
      const a = r.int(2, 6);
      const kind = lv === 1 ? r.int(0, 1) : lv === 2 ? r.int(1, 3) : r.int(2, 4);
      const P = [`${a}`, `\\frac{${a}}{x}`, `${2 * a}x`, '\\tan x', `-\\frac{${a}}{x}`][kind];
      const right = [`e^{${a}x}`, `x^{${a}}`, `e^{${a}x^2}`, '\\frac{1}{\\cos x}', `x^{-${a}}`][kind];
      const wrong = [
        [`e^{-${a}x}`, `${a}x`, `e^{${a}}`, `${a}e^{x}`, `x^{${a}}`],
        [`x^{-${a}}`, `${a}\\ln x`, `e^{${a}x}`, `\\frac{${a}}{x}`, `e^{\\frac{${a}}{x}}`],
        [`e^{-${a}x^2}`, `e^{${2 * a}x}`, `${a}x^2`, `e^{${2 * a}x^2}`, `x^{${2 * a}}`],
        ['\\cos x', '-\\ln(\\cos x)', 'e^{\\tan x}', '\\frac{1}{\\cos^2 x}', '\\sin x'],
        [`x^{${a}}`, `-${a}\\ln x`, `e^{-${a}x}`, `-\\frac{${a}}{x}`, `x^{-${a - 1}}`],
      ][kind];
      const integral = [`${a}x`, `${a}\\ln x`, `${a}x^2`, '-\\ln(\\cos x)', `-${a}\\ln x`][kind];
      return mcq({
        text: `$y\' + ${P.startsWith('-') ? `\\left(${P}\\right)` : P}y = q(x)$ denkleminin integrasyon çarpanı hangisidir? (Gerekirse $x > 0$, $\\cos x > 0$.)`,
        right: `$${right}$`,
        wrong: wrong.slice(0, 4).map((w) => `$${w}$`),
        sol: [`$\\int p \\, dx = \\int ${P} \\, dx = ${integral}$`, `$\\mu = e^{${integral}} = ${right}$`],
      });
    },
    // a mixing tank
    (r, lv) => {
      const V = r.pick([50, 100, 200, 400]);
      const rate = r.pick([2, 4, 5, 10].filter((x) => V % x === 0));
      const c = r.pick([0.1, 0.2, 0.5, 1]);
      const tau = V / rate;
      const S = c * V;
      if (lv === 1)
        return numQ({
          text: `$${V}$ L\'lik tanka litresinde $${tex(c)}$ kg tuz olan su $${rate}$ L/dk girer, karışım aynı hızla çıkar. Uzun vadede tankta kaç kg tuz olur?`,
          ans: S,
          wrong: [c * rate, c, V, S / 2],
          unit: 'kg',
          sol: [`$Q\' = ${tex(c * rate)} - \\frac{Q}{${tau}}$`, `Kalıcı değerde $Q\' = 0$: $Q = ${tex(c * rate)} \\cdot ${tau} = ${tex(S)}$`, 'Sezgi: tanktaki derişim giren derişime eşitlenir.'],
        });
      const n = lv === 2 ? 1 : r.int(2, 3);
      const dQ = 2 ** n * r.int(1, 4);
      const Q0 = lv === 2 ? 0 : S - dQ >= 0 && r.bool() ? S - dQ : S + dQ;
      const ans = S + (Q0 - S) / 2 ** n;
      return numQ({
        text: `$${V}$ L\'lik tanka litresinde $${tex(c)}$ kg tuz olan su $${rate}$ L/dk girer, karışım aynı hızla çıkar. Başta tankta $${tex(Q0)}$ kg tuz var. $t = ${n * tau}\\ln 2$ dakikada kaç kg tuz olur?`,
        ans,
        wrong: [S, Q0 + (S - Q0) * n / 2 ** n, S - (Q0 - S) / 2 ** n, S + (Q0 - S) / 2 ** (n + 1)],
        unit: 'kg',
        positive: false,
        sol: [`$Q\' + \\frac{Q}{${tau}} = ${tex(c * rate)}$: $Q = ${tex(S)} + Ce^{-t/${tau}}$`, `$Q(0) = ${tex(Q0)}$: $C = ${tex(Q0 - S)}$`, `$e^{-t/${tau}} = e^{-${n === 1 ? '' : n}\\ln 2} = \\frac{1}{${2 ** n}}$`, `$Q = ${tex(S)} ${Q0 - S < 0 ? '-' : '+'} \\frac{${tex(Math.abs(Q0 - S))}}{${2 ** n}} = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- İkinci mertebe ve titreşim
/** x'' + c x' + 4x = 0, x(0) = 1, x'(0) = 0 */
function damped(c: number): (t: number) => number {
  const D = c * c - 16;
  if (Math.abs(D) < 1e-9) return (t) => (1 + 2 * t) * Math.exp(-2 * t);
  if (D < 0) {
    const al = -c / 2;
    const be = Math.sqrt(-D) / 2;
    return (t) => Math.exp(al * t) * (Math.cos(be * t) - (al / be) * Math.sin(be * t));
  }
  const r1 = (-c + Math.sqrt(D)) / 2;
  const r2 = (-c - Math.sqrt(D)) / 2;
  const C1 = r2 / (r2 - r1);
  const C2 = -r1 / (r2 - r1);
  return (t) => C1 * Math.exp(r1 * t) + C2 * Math.exp(r2 * t);
}

/** a mass that hangs on a spring; x: how far the mass is below its rest position (−1 … 1) */
function spring(x: number): Geo {
  const yc = -5 - 1.5 * x;
  const top = yc + 0.6;
  const pts: Geo['pts'] = { A: [-1.6, 0], B: [1.6, 0], S: [0, 0], T: [0, top], P: [-0.6, yc - 0.6], Q: [0.6, yc - 0.6], R: [0.6, yc + 0.6], U: [-0.6, yc + 0.6], D: [-1.8, -5], E: [1.8, -5], K: [-3.4, 0.4], L: [3.4, -7.6] };
  const segs: NonNullable<Geo['segs']> = ['AB', { s: 'DE', dash: true, tone: 'dim' }];
  let prev = 'S';
  for (let i = 1; i <= 8; i++) {
    pts[`Z${i}`] = [i % 2 ? 0.45 : -0.45, (top * i) / 9];
    segs.push({ s: `${prev}Z${i}`, tone: 'info' });
    prev = `Z${i}`;
  }
  segs.push({ s: `${prev}T`, tone: 'info' });
  // the restoring force: towards the rest position, as long as the displacement
  if (Math.abs(x) >= 0.08) {
    pts.F1 = [1.3, yc];
    pts.F2 = [1.3, yc + 1.4 * x];
    segs.push({ s: 'F1F2', arrow: true, tone: 'vio', label: 'F' });
  }
  return { t: 'geo', pts, polys: [{ p: 'PQRU', fill: 'acc', tone: 'acc' }], segs, texts: [{ at: [2.7, -5], s: 'denge', tone: 'dim' }], hide: Object.keys(pts) };
}

const DAMP = ['Aşırı sönümlü', 'Kritik sönümlü', 'Eksik sönümlü (sönen salınım)', 'Sönümsüz (sürekli salınım)', 'Kararsız (genlik büyür)'];

const ikinciMertebe: Lesson = {
  id: 'uni-ikinci-mertebe',
  goal: 'Sabit katsayılı ikinci mertebe lineer denklemleri karakteristik denklemle çözebilir, yay–kütle sisteminin salınımını ve sönümünü yorumlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir yaya kütle asılı. Aşağı çekip bırakırsın: kütle inip çıkar. Yay, uzamayla orantılı bir kuvvetle geri çeker: $F = -kx$ (Hooke yasası).\n\nNewton\'un ikinci yasası $F = mx\'\'$ ile birleşince bir **ikinci mertebe** denklem çıkar: $mx\'\' = -kx$.',
      viz: {
        t: 'dyn',
        play: true,
        param: { label: 't', min: 0, max: 12.5, step: 0.25, value: 0 },
        view: (t) => spring(Math.cos(t)),
        caption: (t) => {
          const c = Math.cos(t);
          const x = rd(c);
          return `$x = ${tex(x)}$: ${c >= 0.08 ? 'kütle dengenin altında, kuvvet yukarı.' : c <= -0.08 ? 'kütle dengenin üstünde, kuvvet aşağı.' : 'kütle dengede, kuvvet sıfır.'}`;
        },
      },
    },
    {
      k: 'explain',
      text: '$\\omega^2 = \\frac{k}{m}$ yaz: $x\'\' + \\omega^2 x = 0$. Hangi fonksiyonun ikinci türevi kendisinin eksi katıdır? $(\\cos \\omega t)\'\' = -\\omega^2 \\cos \\omega t$. Sinüs de öyle.\n\nDenklem **lineer**dir: iki çözümün toplamı da çözümdür. Genel çözüm:\n\n$$x = A\\cos \\omega t + B\\sin \\omega t$$',
      rule: '$x\'\' + \\omega^2 x = 0$ ise $x = A\\cos \\omega t + B\\sin \\omega t$. Periyot $T = \\frac{2\\pi}{\\omega}$.',
      viz: {
        t: 'plot',
        x: [0, 4 * Math.PI],
        y: [-2, 3],
        piTicks: true,
        fns: [
          { f: (t) => Math.cos(t), label: 'cos t', tone: 'info' },
          { f: (t) => Math.sin(t), label: 'sin t', tone: 'vio' },
          { f: (t) => Math.cos(t) + Math.sin(t), label: 'cos t + sin t', tone: 'acc' },
        ],
        xLabel: 't',
        yLabel: 'x',
      },
    },
    {
      k: 'explain',
      text: 'Sürgüyle $\\omega$\'yı değiştir: $x(0) = 1$, $x\'(0) = 0$ için $x = \\cos \\omega t$.\n\nYay sertleşirse ($k$ büyürse) ya da kütle hafiflerse $\\omega$ büyür, salınım hızlanır.',
      viz: {
        t: 'dyn',
        param: { label: 'ω', min: 0.5, max: 4, step: 0.5, value: 1 },
        view: (w) => ({ t: 'plot', x: [0, 10], y: [-1.5, 1.5], fns: [{ f: (t) => Math.cos(w * t), label: 'x = cos ωt', tone: 'acc' }], xLabel: 't', yLabel: 'x' }),
        caption: (w) => `$\\omega = ${tex(w)}$: periyot $T = \\frac{2\\pi}{${tex(w)}} \\approx ${tex(Math.round((2 * Math.PI * 100) / w) / 100)}$`,
      },
    },
    {
      k: 'quiz',
      text: '$x\'\' + 9x = 0$, $x(0) = 2$, $x\'(0) = 0$. Salınımın periyodu kaçtır?',
      options: ['$\\frac{2\\pi}{9}$', '$6\\pi$', '$\\frac{2\\pi}{3}$', '$3$', '$\\frac{\\pi}{3}$'],
      answer: 2,
      why: '$\\omega^2 = 9$, $\\omega = 3$: $x = 2\\cos 3t$. Periyot $\\frac{2\\pi}{3}$. $\\frac{2\\pi}{9}$, $\\omega^2$\'yi $\\omega$ sanmaktır. Genlik ($2$) periyodu etkilemez.',
    },
    {
      k: 'explain',
      text: 'Gerçek yaylarda sürtünme vardır: hızla orantılı bir $-cx\'$ kuvveti. Denklem $mx\'\' + cx\' + kx = 0$ olur.\n\n$x = e^{rt}$ dene. $e^{rt}$ hiç sıfır olmadığı için ona böl: $mr^2 + cr + k = 0$. Buna **karakteristik denklem** denir. Türev alma işi bir ikinci derece denkleme döndü.',
      rule: '$mx\'\' + cx\' + kx = 0$ için $x = e^{rt}$ denemesi karakteristik denklemi verir: $mr^2 + cr + k = 0$.',
      viz: {
        t: 'table',
        head: ['Terim', '$x = e^{rt}$ konunca'],
        rows: [
          ["$mx''$", '$mr^2e^{rt}$'],
          ["$cx'$", '$cre^{rt}$'],
          ['$kx$', '$ke^{rt}$'],
          ['Toplam', '$(mr^2 + cr + k)e^{rt}$'],
        ],
      },
    },
    {
      k: 'example',
      text: '$x\'\' + 3x\' + 2x = 0$, $x(0) = 1$, $x\'(0) = 0$ problemini çöz.',
      viz: {
        t: 'plot',
        x: [0, 5],
        y: [-1.5, 3.5],
        fns: [
          { f: (t) => 2 * Math.exp(-t), label: '2e^(−t)', tone: 'info', dash: true },
          { f: (t) => -Math.exp(-2 * t), label: '−e^(−2t)', tone: 'vio', dash: true },
          { f: (t) => 2 * Math.exp(-t) - Math.exp(-2 * t), label: 'x(t): toplam', tone: 'acc' },
        ],
        xLabel: 't',
        yLabel: 'x',
      },
      lines: [
        'Karakteristik denklem: $r^2 + 3r + 2 = 0$, yani $(r + 1)(r + 2) = 0$',
        'Kökler $-1$ ve $-2$: $x = C_1e^{-t} + C_2e^{-2t}$',
        '$x(0) = 1$: $C_1 + C_2 = 1$',
        '$x\'(0) = 0$: $-C_1 - 2C_2 = 0$',
        'Çöz: $C_1 = 2$, $C_2 = -1$. $x = 2e^{-t} - e^{-2t}$',
        'Salınım yok: kütle dengeye sallanmadan döner.',
      ],
    },
    {
      k: 'explain',
      text: 'Üç durum, diskriminanta göre:\n\n- İki gerçel kök: **aşırı sönüm**, salınım yok.\n- Çift kök $r$: $x = (C_1 + C_2t)e^{rt}$, **kritik sönüm**.\n- Karmaşık kökler $\\alpha \\pm i\\beta$: $x = e^{\\alpha t}(A\\cos \\beta t + B\\sin \\beta t)$, **eksik sönüm**: genliği azalan salınım.\n\nSürgü: $x\'\' + cx\' + 4x = 0$.',
      rule: 'Kökler $\\alpha \\pm i\\beta$ ise çözüm $e^{\\alpha t}(A\\cos \\beta t + B\\sin \\beta t)$. Neden: Euler formülü $e^{i\\beta t} = \\cos \\beta t + i\\sin \\beta t$.',
      viz: {
        t: 'dyn',
        param: { label: 'c', min: 0, max: 6, step: 0.5, value: 1 },
        view: (c) => ({ t: 'plot', x: [0, 8], y: [-1.2, 1.2], fns: [{ f: damped(c), label: 'x(t)', tone: c < 4 ? 'acc' : c === 4 ? 'ok' : 'info' }], hlines: [0], xLabel: 't', yLabel: 'x' }),
        caption: (c) => `$c^2 - 16 = ${tex(c * c - 16)}$: ${c === 0 ? 'sönüm yok, hep salınır.' : c < 4 ? 'eksik sönüm, salınarak durur.' : c === 4 ? 'kritik sönüm, en hızlı dönüş.' : 'aşırı sönüm, yavaş dönüş.'}`,
      },
    },
    {
      k: 'input',
      text: '$x\'\' + 6x\' + 25x = 0$ denkleminin çözümü $e^{\\alpha t}(A\\cos \\beta t + B\\sin \\beta t)$ biçimindedir ($\\beta > 0$). $\\beta$ kaçtır?',
      viz: {
        t: 'geo',
        pts: { A: [-4.6, 0], B: [2, 0], C: [0, -3], D: [0, 3], R: [-2.4, 2], S: [-2.4, -2], G: [-2.4, 0], H: [0, 2] },
        segs: [{ s: 'AB', arrow: true }, { s: 'CD', arrow: true }, { s: 'RG', dash: true, tone: 'dim' }, { s: 'RH', dash: true, tone: 'dim' }],
        circles: [
          { c: 'R', r: 0.13, fill: 'acc', tone: 'acc' },
          { c: 'S', r: 0.13, fill: 'acc', tone: 'acc' },
        ],
        texts: [
          { at: [-3.6, 2.5], s: 'α + iβ', tone: 'acc' },
          { at: [-3.6, -2.5], s: 'α − iβ', tone: 'acc' },
          { at: [0.9, 2], s: 'β = ?', tone: 'warn' },
          { at: [-2.4, -0.5], s: 'α' },
          { at: [2, -0.5], s: 'Re' },
          { at: [0.6, 3], s: 'Im' },
        ],
        hide: ['A', 'B', 'C', 'D', 'R', 'S', 'G', 'H'],
        note: 'Kökler karmaşık düzlemde. Şekil ölçekli değildir.',
      },
      answer: 4,
      hints: ['Karakteristik denklem: $r^2 + 6r + 25 = 0$', 'Diskriminant: $36 - 100 = -64$. $r = \\frac{-6 \\pm 8i}{2}$'],
      solution: '$r = -3 \\pm 4i$. Yani $\\alpha = -3$, $\\beta = 4$: $x = e^{-3t}(A\\cos 4t + B\\sin 4t)$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'İşarete dikkat: $x\'\' + 4x = 0$ salınım verir ($r = \\pm 2i$). $x\'\' - 4x = 0$ ise üstel çözüm verir ($r = \\pm 2$): $C_1e^{2t} + C_2e^{-2t}$.\n\nÇift kökte $C_1e^{rt} + C_2e^{rt}$ yazma: bu tek bir fonksiyondur. İkinci çözüm $te^{rt}$\'dir.',
      viz: {
        t: 'plot',
        x: [0, 3.5],
        y: [-2, 10],
        fns: [
          { f: (t) => Math.cos(2 * t), label: 'x″ + 4x = 0', tone: 'acc' },
          { f: (t) => Math.cosh(2 * t), label: 'x″ − 4x = 0', tone: 'info' },
        ],
        xLabel: 't',
        yLabel: 'x',
      },
    },
    {
      k: 'quiz',
      text: '$y\'\' - 4y = 0$ denkleminin genel çözümü hangisidir?',
      options: ['$A\\cos 2t + B\\sin 2t$', '$C_1e^{2t} + C_2e^{-2t}$', '$C_1e^{4t} + C_2e^{-4t}$', '$(C_1 + C_2t)e^{2t}$', '$C_1e^{2t}$'],
      answer: 1,
      why: '$r^2 - 4 = 0$, $r = \\pm 2$: iki gerçel kök. $A\\cos 2t + B\\sin 2t$, $y\'\' + 4y = 0$\'ın çözümüdür. Yalnız $C_1e^{2t}$ genel değildir: ikinci mertebe denklemin genel çözümünde iki sabit olur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1740\'lar',
      who: 'Leonhard Euler',
      text: 'Hooke, yay yasasını 1678\'de yayımladı. Sabit katsayılı lineer denklemleri genel olarak çözen yöntem Euler\'den gelir: $e^{rt}$ dene, cebirsel denklemi çöz.\n\nKarmaşık kökleri sinüs ve kosinüse çeviren de yine Euler\'in formülüdür.',
      viz: {
        t: 'dyn',
        play: true,
        param: { label: 'θ', min: 0, max: 360, step: 5, value: 60, unit: '°' },
        view: (d) => ({ t: 'ucircle', deg: d, show: ['sin', 'cos'] }),
        caption: (d) => {
          const c = rd(Math.cos((d * Math.PI) / 180));
          const sn = rd(Math.sin((d * Math.PI) / 180));
          return `$e^{i\\theta} = \\cos\\theta + i\\sin\\theta = ${tex(c)} ${sn < 0 ? '-' : '+'} ${tex(Math.abs(sn))}i$`;
        },
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Otomobil amortisörleri kritik sönüme yakın ayarlanır: tümsekten sonra araba sallanmadan oturur.\n- RLC devresi aynı denklemi sağlar: radyo, istasyonun frekansına bu devreyle ayarlanır.\n- Gökdelenlerdeki dev sönüm kütleleri depremde ve rüzgârda salınımı azaltır.',
      viz: {
        t: 'plot',
        x: [0, 8],
        y: [-1, 1.6],
        fns: [
          { f: damped(1), label: 'az sönüm: sallanır', tone: 'info' },
          { f: damped(4), label: 'kritik sönüm: oturur', tone: 'acc' },
        ],
        xLabel: 't',
        yLabel: 'x',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $x = e^{rt}$ dene: $mr^2 + cr + k = 0$.\n- Gerçel iki kök: aşırı sönüm. Çift kök: kritik. Karmaşık $\\alpha \\pm i\\beta$: salınım, frekans $\\beta$.\n- $x\'\' + \\omega^2x = 0$: periyot $\\frac{2\\pi}{\\omega}$.\n\nKarıştırma: $x\'\' + 4x = 0$ (salınım) ile $x\'\' - 4x = 0$ (üstel) farklıdır.',
    },
  ],
  gens: [
    // angular frequency and amplitude
    (r, lv) => {
      const w = r.int(2, 9);
      if (lv === 1)
        return numQ({
          text: `$x\'\' + ${w * w}x = 0$ salınımının açısal frekansı $\\omega$ kaçtır?`,
          ans: w,
          wrong: [w * w, w * w / 2, 2 * w, w + 1],
          sol: [`$\\omega^2 = ${w * w}$`, `$\\omega = ${w}$`],
        });
      if (lv === 2) {
        const m = r.int(2, 5);
        return numQ({
          text: `Kütlesi $${m}$ kg olan bir cisim yay sabiti $${m * w * w}$ N/m olan yaya bağlı: $${m}x\'\' + ${m * w * w}x = 0$. Açısal frekans $\\omega$ kaçtır (rad/s)?`,
          ans: w,
          wrong: [w * w, m * w, Math.round(Math.sqrt(m * w * w)), m * w * w],
          sol: [`$m$\'ye böl: $x\'\' + ${w * w}x = 0$`, `$\\omega = \\sqrt{\\frac{k}{m}} = \\sqrt{${w * w}} = ${w}$`],
        });
      }
      const [a, b0, c] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]] as const);
      const v0 = b0 * w;
      return numQ({
        text: `$x\'\' + ${w * w}x = 0$, $x(0) = ${a}$, $x\'(0) = ${v0}$. Salınımın genliği (en büyük $|x|$) kaçtır?`,
        ans: c,
        wrong: [a + b0, a, a + v0, Math.round(Math.sqrt(a * a + v0 * v0)), b0],
        sol: [`$\\omega = ${w}$: $x = A\\cos ${w}t + B\\sin ${w}t$`, `$x(0) = A = ${a}$. $x\'(0) = ${w}B = ${v0}$, $B = ${b0}$`, `Genlik: $\\sqrt{A^2 + B^2} = \\sqrt{${a * a} + ${b0 * b0}} = ${c}$`],
      });
    },
    // classify the damping
    (r, lv) => {
      const w = r.int(1, 4);
      const m = lv === 1 ? 1 : r.int(1, 3);
      const k = m * w * w;
      const crit = 2 * m * w;
      const kind = r.int(0, lv === 3 ? 4 : 3);
      // 0 over, 1 critical, 2 under, 3 undamped, 4 unstable
      const c = [crit + r.int(1, 4), crit, r.int(1, crit - 1), 0, -r.int(1, 5)][kind];
      const D = c * c - 4 * m * k;
      const eq = `${m === 1 ? '' : m}x\'\' ${c === 0 ? '' : c < 0 ? `- ${Math.abs(c)}x\' ` : `+ ${c}x\' `}+ ${k}x = 0`;
      return mcq({
        text: `$${eq}$ denklemi hangi hareketi anlatır?`,
        right: DAMP[kind],
        wrong: DAMP.filter((_, i) => i !== kind),
        sol: [`Karakteristik denklem: $${m === 1 ? '' : m}r^2 ${c === 0 ? '' : c < 0 ? `- ${Math.abs(c)}r ` : `+ ${c}r `}+ ${k} = 0$`, `Diskriminant: $${c * c} - ${4 * m * k} = ${D}$`, kind === 4 ? 'Köklerin gerçel kısmı pozitif: çözüm büyür.' : kind === 3 ? 'Kökler saf sanal: genlik sabit kalır.' : D > 0 ? 'İki farklı negatif gerçel kök: salınım yok.' : D === 0 ? 'Çift kök: kritik sönüm.' : 'Karmaşık kökler, gerçel kısım negatif: sönen salınım.', `Yanıt: ${DAMP[kind]}`],
      });
    },
    // fit the initial conditions
    (r, lv) => {
      if (lv === 1) {
        const w = r.int(2, 6);
        const a = r.nz(-5, 5);
        const B = r.nz(-5, 5);
        return numQ({
          text: `$x\'\' + ${w * w}x = 0$, $x(0) = ${a}$, $x\'(0) = ${B * w}$. Çözüm $x = A\\cos ${w}t + B\\sin ${w}t$ ise $B$ kaçtır?`,
          ans: B,
          wrong: [B * w, a, B * w * w, -B],
          positive: false,
          sol: [`$x\' = -${w}A\\sin ${w}t + ${w}B\\cos ${w}t$`, `$x\'(0) = ${w}B = ${B * w}$`, `$B = ${B}$`],
        });
      }
      const r1 = -r.int(1, 3);
      const r2 = r1 - r.int(1, 3);
      const C1 = r.nz(-4, 4);
      const C2 = r.nz(-4, 4);
      const a = C1 + C2;
      const b = r1 * C1 + r2 * C2;
      const S = -(r1 + r2);
      const P = r1 * r2;
      return numQ({
        text: `$x\'\' + ${S}x\' + ${P}x = 0$, $x(0) = ${a}$, $x\'(0) = ${b}$. Çözüm $x = C_1e^{${r1}t} + C_2e^{${r2}t}$ ise $C_1$ kaçtır?`,
        ans: C1,
        wrong: [C2, a, b, -C1, C1 + C2 === C1 ? C1 + 1 : C1 - C2],
        positive: false,
        sol: [`Kökler: $r^2 + ${S}r + ${P} = 0$, $r = ${r1}$ ve $r = ${r2}$`, `$x(0) = C_1 + C_2 = ${a}$`, `$x\'(0) = ${r1}C_1 ${r2 < 0 ? '-' : '+'} ${Math.abs(r2)}C_2 = ${b}$`, `İlk denklemi $${-r2}$ ile çarpıp ikinciye ekle: $${r1 - r2}C_1 = ${b - r2 * a}$`, `$C_1 = ${C1}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sistemler ve faz düzlemi
const M = (a: number, b: number, c: number, d: number) => `\\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix}`;
const PHASE = ['Kararlı düğüm', 'Kararsız düğüm', 'Eyer noktası', 'Kararlı odak (içe sarmal)', 'Kararsız odak (dışa sarmal)', 'Merkez (kapalı yörüngeler)'];
const phaseKind = (tr: number, det: number) => {
  if (det < 0) return 2;
  const D = tr * tr - 4 * det;
  if (D >= 0) return tr < 0 ? 0 : 1;
  return tr < 0 ? 3 : tr > 0 ? 4 : 5;
};

/** the path of X' = [[a, -1], [1, a]] X from (2, 0): a spiral, drawn as short segments */
function spiral(a: number) {
  const T = a > 0 ? Math.min(4 * Math.PI, Math.log(1.6) / a) : 4 * Math.PI;
  const n = 90;
  const segs: { a: [number, number]; b: [number, number]; tone: 'acc' }[] = [];
  const P = (t: number): [number, number] => [2 * Math.exp(a * t) * Math.cos(t), 2 * Math.exp(a * t) * Math.sin(t)];
  for (let i = 0; i < n; i++) segs.push({ a: P((T * i) / n), b: P((T * (i + 1)) / n), tone: 'acc' });
  return segs;
}

/** av–avcı örneği: x' = x(1 − y), y' = y(x − 1); denge (1, 1) */
const lvField = (x: number, y: number): [number, number] => [x * (1 - y), y * (x - 1)];
const lvPath = (x0: number, T: number) => {
  const f = flow(([x, y]) => lvField(x, y), [x0, 1], T);
  return (t: number): [number, number] => {
    const [x, y] = f(t);
    return [x, y];
  };
};
const LV = lvPath(2, 14);
const LV_ORBITS = [1.4, 2, 2.6].map((x0) => lvPath(x0, 8));
/** salgın modeli: s' = −0,4si, i' = 0,4si − 0,1i, r' = 0,1i */
const SIR = flow(([sv, iv]) => [-0.4 * sv * iv, 0.4 * sv * iv - 0.1 * iv, 0.1 * iv], [0.99, 0.01, 0], 80);

const fazDuzlemi: Lesson = {
  id: 'uni-faz-duzlemi',
  goal: 'İki boyutlu bir sistemin denge noktalarını bulabilir, lineer sistemi özdeğerlerle çözebilir ve dengenin türünü faz düzleminde yorumlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir adada tavşanlar ve tilkiler var. Tavşan çoğalınca tilkilerin yiyeceği artar, tilkiler çoğalır. Tilkiler çoğalınca tavşanlar azalır.\n\nİki nicelik birbirinin değişimini belirliyor. Tek bir denklem yetmez: bir **sistem** gerekir.',
      viz: {
        t: 'plot',
        x: [0, 14],
        y: [0, 3],
        fns: [
          { f: (t) => LV(t)[0], label: 'tavşan', tone: 'acc' },
          { f: (t) => LV(t)[1], label: 'tilki', tone: 'info' },
        ],
        xLabel: 't',
        yLabel: 'sayı',
      },
    },
    {
      k: 'explain',
      text: 'Bir **sistem**: $x\' = f(x, y)$, $y\' = g(x, y)$. Her an $(x(t), y(t))$ düzlemde bir noktadır. Zaman geçtikçe nokta bir yol çizer: **yörünge**. Bu düzleme **faz düzlemi** denir.\n\n$f = g = 0$ olan noktada hareket yoktur: **denge noktası**.',
      rule: 'Denge noktası: $f(x, y) = 0$ ve $g(x, y) = 0$. Orada başlayan çözüm sabit kalır.',
      viz: {
        t: 'dyn',
        play: true,
        param: { label: 't', min: 0, max: 7, step: 0.1, value: 1.5 },
        view: (t) => {
          const [x, y] = LV(t);
          return {
            t: 'plot',
            x: [0, 2.6],
            y: [0, 2.6],
            field: { f: lvField, n: 9 },
            curves: [{ p: LV, t: [0, t], tone: 'acc' }],
            pts: [
              { x: 1, y: 1, label: 'denge', tone: 'ok' },
              { x, y, tone: 'acc' },
            ],
            xLabel: 'tavşan x',
            yLabel: 'tilki y',
          };
        },
        caption: (t) => `$t = ${tex(t)}$: nokta $(x, y) \\approx (${tex(rd(LV(t)[0]))};\\ ${tex(rd(LV(t)[1]))})$`,
      },
    },
    {
      k: 'quiz',
      text: 'Av–avcı modeli: $x\' = x(3 - y)$, $y\' = y(x - 2)$. Denge noktaları hangileridir?',
      options: ['$(0, 0)$ ve $(3, 2)$', 'Yalnız $(2, 3)$', '$(0, 0)$, $(3, 0)$ ve $(0, 2)$', '$(2, 3)$ ve $(3, 2)$', '$(0, 0)$ ve $(2, 3)$'],
      answer: 4,
      why: '$x\' = 0$: $x = 0$ ya da $y = 3$. $y\' = 0$: $y = 0$ ya da $x = 2$. Uyumlu eşleşmeler: $(0, 0)$ ve $(2, 3)$. $(3, 2)$, koordinatları ters yazmaktır.',
    },
    {
      k: 'explain',
      text: '**Lineer sistem**: $\\mathbf{X}\' = A\\mathbf{X}$, $A$ bir $2 \\times 2$ matris. $\\mathbf{X} = \\mathbf{v}e^{\\lambda t}$ dene: $\\lambda \\mathbf{v} = A\\mathbf{v}$.\n\n$A\\mathbf{v} = \\lambda \\mathbf{v}$ sağlayan sıfırdan farklı $\\mathbf{v}$\'ye **özvektör**, $\\lambda$\'ya **özdeğer** denir. Özdeğerler $\\det(A - \\lambda I) = 0$ denkleminin kökleridir.\n\nTahta: $A$\'nın satırları $(1, 2)$ ve $(2, 1)$.',
      rule: '$\\mathbf{X}\' = A\\mathbf{X}$ için $\\mathbf{v}e^{\\lambda t}$ çözümdür $\\iff$ $A\\mathbf{v} = \\lambda\\mathbf{v}$. Özdeğerler: $\\lambda^2 - (\\operatorname{iz} A)\\lambda + \\det A = 0$.',
      viz: {
        t: 'dyn',
        play: true,
        param: { label: 'θ', min: 0, max: 180, step: 5, value: 20, unit: '°' },
        view: (d) => {
          const c = Math.cos((d * Math.PI) / 180);
          const sn = Math.sin((d * Math.PI) / 180);
          return {
            t: 'plot',
            x: [-3.3, 3.3],
            y: [-2.4, 2.4],
            equal: true,
            curves: [{ p: (a) => [Math.cos(a), Math.sin(a)], t: [0, 2 * Math.PI], tone: 'dim', dash: true }],
            segs: [
              { a: [0, 0], b: [c + 2 * sn, 2 * c + sn], tone: 'info', arrow: true, label: 'Au' },
              { a: [0, 0], b: [c, sn], tone: 'acc', arrow: true, label: 'u' },
            ],
          };
        },
        caption: (d) => (d === 45 ? '$\\theta = 45^\\circ$: $A\\mathbf{u} = 3\\mathbf{u}$. Özvektör, $\\lambda = 3$.' : d === 135 ? '$\\theta = 135^\\circ$: $A\\mathbf{u} = -\\mathbf{u}$. Özvektör, $\\lambda = -1$.' : `$\\theta = ${d}^\\circ$: $A\\mathbf{u}$ ile $\\mathbf{u}$ aynı doğruda değil.`),
      },
    },
    {
      k: 'example',
      text: '$x\' = x + 2y$, $y\' = 2x + y$ sistemini çöz.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-3, 4.2],
        equal: true,
        field: { f: (x, y) => [x + 2 * y, 2 * x + y] },
        fns: [
          { f: (x) => x, label: 'λ = 3: uzaklaşır', tone: 'acc' },
          { f: (x) => -x, label: 'λ = −1: yaklaşır', tone: 'info' },
        ],
      },
      lines: [
        `Matris: $A = ${M(1, 2, 2, 1)}$`,
        '$\\det(A - \\lambda I) = (1 - \\lambda)^2 - 4 = 0$: $\\lambda = 3$ ya da $\\lambda = -1$',
        '$\\lambda = 3$: $(A - 3I)\\mathbf{v} = \\mathbf{0}$, $\\mathbf{v} = (1, 1)$',
        '$\\lambda = -1$: $\\mathbf{v} = (1, -1)$',
        'Genel çözüm: $\\mathbf{X} = C_1(1, 1)e^{3t} + C_2(1, -1)e^{-t}$',
        'Bir yönde uzaklaşma, öbüründe yaklaşma: orijin bir **eyer** noktası.',
      ],
    },
    {
      k: 'explain',
      text: 'Dengenin türü özdeğerlerden okunur:\n\n- İki negatif gerçel: kararlı düğüm. İki pozitif: kararsız düğüm. Zıt işaretli: eyer.\n- Karmaşık $\\alpha \\pm i\\beta$: $\\alpha < 0$ içe sarmal, $\\alpha > 0$ dışa sarmal, $\\alpha = 0$ merkez.\n\nSürgü: $A = \\begin{pmatrix} a & -1 \\\\ 1 & a \\end{pmatrix}$, özdeğerler $a \\pm i$.',
      rule: 'Kararlılık: bütün özdeğerlerin gerçel kısmı negatifse denge kararlıdır. Karmaşık özdeğer dönme, gerçel kısım büyüme ya da sönme verir.',
      viz: {
        t: 'dyn',
        param: { label: 'a', min: -0.5, max: 0.5, step: 0.1, value: -0.2 },
        view: (a) => ({ t: 'plot', x: [-3.2, 3.2], y: [-3.2, 3.2], equal: true, segs: spiral(a), pts: [{ x: 2, y: 0, tone: 'info', label: 'başla' }, { x: 0, y: 0, tone: 'fg' }] }),
        caption: (a) => {
          const v = Math.round(a * 10) / 10;
          return `$\\lambda = ${tex(v)} \\pm i$: ${v < 0 ? 'içe sarmal, denge kararlı.' : v > 0 ? 'dışa sarmal, denge kararsız.' : 'merkez: yörünge kapalı bir çember.'}`;
        },
      },
    },
    {
      k: 'input',
      text: `$A = ${M(4, 1, 2, 3)}$ matrisinin büyük özdeğeri kaçtır?`,
      answer: 5,
      hints: ['$\\operatorname{iz} A = 4 + 3 = 7$, $\\det A = 12 - 2 = 10$', '$\\lambda^2 - 7\\lambda + 10 = 0$ denklemini çarpanlarına ayır.'],
      solution: '$(\\lambda - 5)(\\lambda - 2) = 0$. Özdeğerler $5$ ve $2$; büyük olan $5$. İkisi de pozitif: kararsız düğüm.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'İzin negatif olması kararlılığa yetmez. $\\det A < 0$ ise özdeğerler zıt işaretlidir ve denge her zaman eyerdir.\n\nLineer olmayan sistemde denge noktasının türünü, o noktadaki türev matrisinin (Jacobi matrisi) özdeğerleri belirler. Yalnız merkez durumunda bu yaklaşım karar veremez.',
      viz: {
        t: 'plot',
        x: [-4, 4],
        y: [-3, 5],
        areas: [{ f: () => 0, g: () => -3, from: -4, to: 4, tone: 'warn' }],
        fns: [{ f: (x) => (x * x) / 4, tone: 'dim' }],
        pts: [
          { x: 0, y: -1.6, label: 'eyer', tone: 'warn' },
          { x: -2.8, y: 1, label: 'kararlı düğüm', tone: 'ok' },
          { x: 2.8, y: 1, label: 'kararsız düğüm', tone: 'err' },
          { x: -2.2, y: 3.6, label: 'içe sarmal', tone: 'ok' },
          { x: 1.2, y: 3.6, label: 'dışa sarmal', tone: 'err' },
        ],
        xLabel: 'iz A',
        yLabel: 'det A',
      },
    },
    {
      k: 'quiz',
      text: `$x\' = y$, $y\' = -4x$ sisteminin matrisi $${M(0, 1, -4, 0)}$. Orijindeki denge noktası nedir?`,
      options: ['Kararlı odak (içe sarmal)', 'Eyer noktası', 'Kararsız düğüm', 'Merkez (kapalı yörüngeler)', 'Kararlı düğüm'],
      answer: 3,
      why: '$\\lambda^2 + 4 = 0$, $\\lambda = \\pm 2i$: gerçel kısım $0$. Yörüngeler kapalı elipslerdir. Bu sistem $x\'\' + 4x = 0$ yayının faz düzlemidir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1925–1926',
      who: 'Alfred Lotka ve Vito Volterra',
      text: 'Birinci Dünya Savaşı\'nda Adriyatik\'te balıkçılık azaldı ve ağlarda köpekbalığı gibi yırtıcıların oranı arttı. Volterra bu veriyi açıklamak için av–avcı modelini kurdu. Lotka aynı denklemlere bağımsız olarak ulaştı.\n\nModelde nüfuslar dengenin çevresinde kapalı yörüngelerde döner.',
      viz: {
        t: 'plot',
        x: [0, 3],
        y: [0, 3],
        curves: LV_ORBITS.map((p, i) => ({ p, t: [0, 8] as [number, number], tone: 'acc' as const, arrow: i === 1 })),
        pts: [{ x: 1, y: 1, label: 'denge', tone: 'ok' }],
        xLabel: 'av',
        yLabel: 'avcı',
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Salgın modelleri (SIR): sağlam, hasta ve iyileşmiş kişi sayıları birbirine bağlı bir sistemdir.\n- Kontrol mühendisliğinde bir uçağın ya da dronun dengesi, özdeğerlerin gerçel kısımlarıyla denetlenir.\n- Kimyada bazı tepkimeler renk değiştirerek salınır; faz düzleminde kapalı yörünge görünür.',
      viz: {
        t: 'plot',
        x: [0, 80],
        y: [0, 1.4],
        fns: [
          { f: (t) => SIR(t)[0], label: 'sağlam', tone: 'info' },
          { f: (t) => SIR(t)[1], label: 'hasta', tone: 'acc' },
          { f: (t) => SIR(t)[2], label: 'iyileşmiş', tone: 'ok' },
        ],
        xLabel: 'gün',
        yLabel: 'oran',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Denge noktası: $f = g = 0$.\n- $\\mathbf{X}\' = A\\mathbf{X}$: çözümler $\\mathbf{v}e^{\\lambda t}$, $\\lambda$ özdeğer.\n- Gerçel kısımlar negatif: kararlı. $\\det A < 0$: eyer. Saf sanal: merkez.\n\nKarıştırma: **yörünge** düzlemdeki yoldur, $x(t)$ grafiği zamana karşı çizilir; ikisi aynı çizim değildir.',
    },
  ],
  gens: [
    // the larger eigenvalue of a 2×2 matrix
    (r, lv) => {
      const l1 = r.int(-4, 6);
      let l2 = r.int(-5, 5);
      if (l2 === l1) l2 = l1 - r.int(1, 3);
      const hi = Math.max(l1, l2);
      const lo = Math.min(l1, l2);
      let a: number, b: number, c: number, d: number;
      if (lv === 1) {
        [a, b, c, d] = [l1, r.nz(-4, 4), 0, l2];
      } else {
        // A = P diag(l1, l2) P^{-1}, P with determinant 1
        const [p, q, s, t] = r.pick([[1, 1, 0, 1], [1, 0, 1, 1], [1, 1, 1, 2], [2, 1, 1, 1], [1, 2, 0, 1], [1, -1, 0, 1]] as const);
        // P^{-1} = [[t, -q], [-s, p]]
        a = p * l1 * t - q * l2 * s;
        b = -p * l1 * q + q * l2 * p;
        c = s * l1 * t - t * l2 * s;
        d = -s * l1 * q + t * l2 * p;
      }
      return numQ({
        text: `$A = ${M(a, b, c, d)}$ matrisinin büyük özdeğeri kaçtır?`,
        ans: hi,
        wrong: [lo, a + d, a * d - b * c, Math.max(a, d) === hi ? hi + 1 : Math.max(a, d), -hi],
        positive: false,
        sol: [`$\\operatorname{iz} A = ${a + d}$, $\\det A = ${a * d - b * c}$`, `$\\lambda^2 ${sum([[-(a + d), '\\lambda'], [a * d - b * c, '']]).replace(/^(?!-)/, '+ ')} = 0$`, `Kökler: $${hi}$ ve $${lo}$`, `Büyük özdeğer: $${hi}$`],
      });
    },
    // the type of the equilibrium
    (r, lv) => {
      let a = 0, b = 0, c = 0, d = 0, kind = 0;
      for (let g = 0; g < 80; g++) {
        a = r.int(-4, 4);
        b = r.int(-4, 4);
        c = r.int(-4, 4);
        d = lv === 1 ? r.int(-4, 4) : lv === 2 ? r.int(-4, 4) : -a + r.int(-1, 1);
        if (lv === 1) c = 0;
        const det = a * d - b * c;
        const tr = a + d;
        if (det === 0 || tr * tr - 4 * det === 0) continue;
        kind = phaseKind(tr, det);
        if (lv === 1 && kind > 2) continue;
        break;
      }
      const tr = a + d;
      const det = a * d - b * c;
      const D = tr * tr - 4 * det;
      const others = PHASE.filter((_, i) => i !== kind);
      return mcq({
        text: `$\\mathbf{X}\' = A\\mathbf{X}$, $A = ${M(a, b, c, d)}$. Orijindeki denge noktası nedir?`,
        right: PHASE[kind],
        wrong: r.shuffle(others).slice(0, 4),
        sol: [`$\\operatorname{iz} A = ${tr}$, $\\det A = ${det}$`, `$\\lambda^2 ${sum([[-tr, '\\lambda'], [det, '']]).replace(/^(?!-)/, '+ ')} = 0$, diskriminant $${D}$`, det < 0 ? '$\\det A < 0$: özdeğerler zıt işaretli gerçel.' : D > 0 ? `İki gerçel özdeğer, ikisi de ${tr < 0 ? 'negatif' : 'pozitif'}.` : `Karmaşık özdeğerler, gerçel kısım $${fr(tr, 2)}$.`, `Yanıt: ${PHASE[kind]}`],
      });
    },
    // the coexistence equilibrium of a predator–prey model
    (r, lv) => {
      const X = r.int(1, 6);
      let Y = r.int(1, 6);
      if (Y === X) Y = X + 1;
      const b = r.int(1, 3);
      const c = r.int(1, 3);
      const a = lv === 1 ? Y : b * Y;
      const d = lv === 1 ? X : c * X;
      const bb = lv === 1 ? 1 : b;
      const cc = lv === 1 ? 1 : c;
      const P = (u: string, v: string) => `$(${u}, ${v})$`;
      const right = P(`${X}`, `${Y}`);
      const eq = lv === 3
        ? `x\' = ${a}x - ${bb === 1 ? '' : bb}xy, \\quad y\' = ${cc === 1 ? '' : cc}xy - ${d}y`
        : `x\' = x(${a} - ${bb === 1 ? '' : bb}y), \\quad y\' = y(${cc === 1 ? '' : cc}x - ${d})`;
      return mcq({
        text: `Av–avcı modeli: $${eq}$. $x > 0$, $y > 0$ olan denge noktası hangisidir?`,
        right,
        wrong: four(right, [P(`${Y}`, `${X}`), P(`${d}`, `${a}`), P(`${a}`, `${d}`), P(`${fr(a, cc)}`, `${fr(d, bb)}`), P(`${X}`, `${a}`), P(`${d}`, `${Y}`)], [P('0', '0'), P(`${X + 1}`, `${Y}`), P(`${X}`, `${Y + 1}`), P(`${X}`, `${X}`), P(`${Y}`, `${Y}`), P(`${X + Y}`, `${Y}`)]),
        sol: [`$x\' = 0$ ve $x > 0$: $${a} - ${bb === 1 ? '' : bb}y = 0$, $y = ${fr(a, bb)}$`, `$y\' = 0$ ve $y > 0$: $${cc === 1 ? '' : cc}x - ${d} = 0$, $x = ${fr(d, cc)}$`, `Denge: ${right}`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Laplace dönüşümü
const sm = (a: number) => (a === 0 ? 's' : a > 0 ? `s - ${a}` : `s + ${-a}`);
/** the exponent a t without a 1: e^{t}, e^{-t}, e^{3t} */
const et = (a: number) => `e^{${a === 1 ? '' : a === -1 ? '-' : a}t}`;
/** s to a power */
const sp = (k: number) => (k === 1 ? 's' : `s^{${k}}`);

const laplace: Lesson = {
  id: 'uni-laplace-donusumu',
  goal: 'Temel fonksiyonların Laplace dönüşümünü bulabilir ve başlangıç değer problemlerini Laplace dönüşümüyle cebirsel denkleme çevirip çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Logaritma, çarpmayı toplamaya çevirir: zor işlem kolay işleme döner, sonra geri çevrilir.\n\nBir mühendis devreye ani bir gerilim verir ve akımı bulmak ister. Türevli bir denklemi cebirsel bir denkleme çeviren bir dönüşüm olsaydı? Laplace dönüşümü bunu yapar.',
      viz: {
        t: 'geo',
        pts: { A: [3.4, 4], B: [6.4, 4], C: [10, 3.2], D: [10, 0.8], E: [8.6, 0], F: [1.4, 0], G: [0, 3.2], H: [0, 0.8], M: [-2.6, 4.9], N: [12.6, -0.9] },
        segs: [
          { s: 'AB', arrow: true, tone: 'acc' },
          { s: 'CD', arrow: true, tone: 'ok' },
          { s: 'EF', arrow: true, tone: 'acc' },
          { s: 'GH', arrow: true, tone: 'dim', dash: true },
        ],
        texts: [
          { at: [0, 4], s: 'türevli denklem' },
          { at: [10, 4], s: 'cebirsel denklem' },
          { at: [10, 0], s: 'Y(s)' },
          { at: [0, 0], s: 'y(t)' },
          { at: [4.9, 4.7], s: 'L', tone: 'acc' },
          { at: [11.6, 2], s: 'cebir', tone: 'ok' },
          { at: [5, -0.7], s: 'L⁻¹', tone: 'acc' },
          { at: [-1.6, 2], s: 'zor yol', tone: 'dim' },
        ],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'M', 'N'],
      },
    },
    {
      k: 'explain',
      text: '$t \\ge 0$\'da tanımlı $f$ için **Laplace dönüşümü**:\n\n$$\\mathcal{L}\\{f\\}(s) = F(s) = \\int_0^\\infty e^{-st} f(t) \\, dt$$\n\n$\\mathcal{L}$ "Laplace" diye okunur. $e^{-st}$ ağırlığı büyük $t$\'leri bastırır. Sürgü: $f = 1$ için boyalı alan $\\frac{1}{s}$\'dir.',
      rule: '$\\mathcal{L}\\{f\\}(s) = \\int_0^\\infty e^{-st} f(t) \\, dt$. Bir $t$-fonksiyonunu bir $s$-fonksiyonuna götürür.',
      viz: {
        t: 'dyn',
        param: { label: 's', min: 0.25, max: 3, step: 0.25, value: 1 },
        view: (s) => ({ t: 'plot', x: [0, 8], y: [0, 1.2], fns: [{ f: (t) => Math.exp(-s * t), label: 'e^(−st)', tone: 'acc' }], area: { f: (t) => Math.exp(-s * t), from: 0, to: 8 }, xLabel: 't' }),
        caption: (s) => `$s = ${tex(s)}$: $\\int_0^\\infty e^{-st} \\, dt = \\frac{1}{s} = ${tex(Math.round(100 / s) / 100)}$`,
      },
    },
    {
      k: 'example',
      text: '$\\mathcal{L}\\{1\\}$ ve $\\mathcal{L}\\{e^{at}\\}$ dönüşümlerini hesapla.',
      viz: {
        t: 'dyn',
        play: true,
        param: { label: 'T', min: 0, max: 8, step: 0.2, value: 1 },
        view: (T) => ({ t: 'plot', x: [0, 8], y: [0, 1.2], fns: [{ f: (t) => Math.exp(-t), label: 'e^(−st), s = 1', tone: 'acc' }], area: { f: (t) => Math.exp(-t), from: 0, to: T }, vlines: [T], xLabel: 't' }),
        caption: (T) => `$\\int_0^{${tex(T)}} e^{-t} \\, dt \\approx ${tex(rd(1 - Math.exp(-T), 3))}$. $T$ büyüdükçe alan $\\frac{1}{s} = 1$\'e yaklaşır.`,
      },
      lines: [
        '$\\mathcal{L}\\{1\\} = \\int_0^\\infty e^{-st} \\, dt = \\left[-\\frac{e^{-st}}{s}\\right]_0^\\infty = \\frac{1}{s}$ ($s > 0$)',
        '$\\mathcal{L}\\{e^{at}\\} = \\int_0^\\infty e^{-(s - a)t} \\, dt$',
        'Aynı hesap, $s$ yerine $s - a$: $\\frac{1}{s - a}$ ($s > a$)',
        '$s \\le a$ ise integral ıraksar: dönüşüm yalnız $s > a$ için var.',
      ],
    },
    {
      k: 'quiz',
      text: '$\\mathcal{L}\\{e^{3t}\\}$ hangisidir?',
      options: ['$\\frac{1}{s + 3}$', '$\\frac{1}{s - 3}$', '$\\frac{3}{s}$', '$e^{3s}$', '$\\frac{s}{s - 3}$'],
      answer: 1,
      why: '$\\mathcal{L}\\{e^{at}\\} = \\frac{1}{s - a}$, $a = 3$: $\\frac{1}{s - 3}$. $\\frac{1}{s + 3}$, $e^{-3t}$\'nin dönüşümüdür.',
    },
    {
      k: 'explain',
      text: 'Asıl güç şurada: türev, $s$ ile çarpmaya döner.\n\n$$\\mathcal{L}\\{f\'\\} = sF(s) - f(0)$$\n\n$$\\mathcal{L}\\{f\'\'\\} = s^2F(s) - sf(0) - f\'(0)$$\n\nBaşlangıç koşulları formülün içine kendiliğinden girer.',
      rule: '$\\mathcal{L}\\{f\'\\} = sF - f(0)$ ve $\\mathcal{L}\\{f\'\'\\} = s^2F - sf(0) - f\'(0)$.',
      viz: {
        t: 'table',
        head: ['$f$', '$F$', '$sF - f(0)$'],
        rows: [
          ['$1$', '$\\frac{1}{s}$', '$1 - 1 = 0$'],
          ['$e^{2t}$', '$\\frac{1}{s - 2}$', '$\\frac{s}{s - 2} - 1 = \\frac{2}{s - 2}$'],
        ],
      },
    },
    {
      k: 'example',
      text: 'Türev kuralının ispatı: kısmi integrasyon.',
      lines: [
        '$\\mathcal{L}\\{f\'\\} = \\int_0^\\infty e^{-st} f\'(t) \\, dt$',
        '$u = e^{-st}$, $dv = f\' \\, dt$: $\\left[e^{-st}f(t)\\right]_0^\\infty + s\\int_0^\\infty e^{-st} f(t) \\, dt$',
        '$f$ çok hızlı büyümüyorsa $e^{-st}f(t) \\to 0$. Alt sınır $-f(0)$ verir.',
        'Sonuç: $\\mathcal{L}\\{f\'\\} = sF(s) - f(0)$',
        '$f\'\'$ için kuralı iki kez uygula: $s(sF - f(0)) - f\'(0)$',
      ],
    },
    {
      k: 'explain',
      text: 'Sık kullanılan dönüşümler. Dönüşüm **lineer**dir: $\\mathcal{L}\\{af + bg\\} = aF + bG$.',
      rule: 'Tablo: $1 \\to \\frac{1}{s}$, $t^n \\to \\frac{n!}{s^{n+1}}$, $e^{at} \\to \\frac{1}{s - a}$, $\\sin bt \\to \\frac{b}{s^2 + b^2}$, $\\cos bt \\to \\frac{s}{s^2 + b^2}$.',
      viz: {
        t: 'table',
        head: ['$f(t)$', '$F(s)$'],
        rows: [
          ['$1$', '$\\frac{1}{s}$'],
          ['$t^n$', '$\\frac{n!}{s^{n+1}}$'],
          ['$e^{at}$', '$\\frac{1}{s - a}$'],
          ['$\\sin bt$', '$\\frac{b}{s^2 + b^2}$'],
          ['$\\cos bt$', '$\\frac{s}{s^2 + b^2}$'],
        ],
      },
    },
    {
      k: 'example',
      text: '$y\' + 2y = 4$, $y(0) = 1$ problemini Laplace ile çöz.',
      viz: {
        t: 'plot',
        x: [0, 3],
        y: [0, 3],
        fns: [{ f: (t) => 2 - Math.exp(-2 * t), label: 'y = 2 − e^(−2t)', tone: 'acc' }],
        hlines: [2],
        pts: [{ x: 0, y: 1, label: 'y(0) = 1', tone: 'ok' }],
        xLabel: 't',
      },
      lines: [
        'Dönüştür: $sY - 1 + 2Y = \\frac{4}{s}$',
        'Cebir: $Y(s + 2) = 1 + \\frac{4}{s}$, yani $Y = \\frac{1}{s + 2} + \\frac{4}{s(s + 2)}$',
        'Basit kesirlere ayır: $\\frac{4}{s(s + 2)} = \\frac{2}{s} - \\frac{2}{s + 2}$',
        '$Y = \\frac{2}{s} - \\frac{1}{s + 2}$',
        'Tablodan geri dön: $y = 2 - e^{-2t}$',
        'Denetle: $y(0) = 1$ ve $y\' + 2y = 2e^{-2t} + 4 - 2e^{-2t} = 4$',
      ],
    },
    {
      k: 'input',
      text: '$y\'\' + 4y = 0$, $y(0) = 0$, $y\'(0) = 6$. Laplace ile çöz: çözüm $y = A\\sin 2t$ biçimindedir. $A$ kaçtır?',
      viz: {
        t: 'plot',
        x: [-0.2, 1.6],
        y: [-1, 4.5],
        fns: [{ f: (t) => Math.sin(2 * t), label: 'sin 2t: başta eğim 2', tone: 'dim', dash: true }],
        segs: [{ a: [0, 0], b: [0.6, 3.6], tone: 'ok', arrow: true, label: "eğim y'(0) = 6" }],
        pts: [{ x: 0, y: 0, label: 'y(0) = 0', tone: 'ok' }],
        xLabel: 't',
      },
      answer: 3,
      hints: ['Dönüştür: $s^2Y - s \\cdot 0 - 6 + 4Y = 0$', '$Y = \\frac{6}{s^2 + 4}$. Tabloda $\\sin 2t \\to \\frac{2}{s^2 + 4}$.'],
      solution: '$Y = \\frac{6}{s^2 + 4} = 3 \\cdot \\frac{2}{s^2 + 4}$. Geri dönüşüm: $y = 3\\sin 2t$, $A = 3$.',
    },
    {
      k: 'quiz',
      text: '$Y(s) = \\frac{2}{s - 1} - \\frac{1}{s + 3}$ ise $y(t)$ hangisidir?',
      options: ['$2e^{-t} - e^{3t}$', '$2e^{t} - e^{3t}$', '$2e^{t} - e^{-3t}$', '$2\\sin t - \\cos 3t$', '$2 - e^{-3t}$'],
      answer: 2,
      why: '$\\frac{1}{s - a} \\to e^{at}$: $a = 1$ ve $a = -3$. Sonuç $2e^{t} - e^{-3t}$. $s + 3 = s - (-3)$ olduğuna dikkat; işaret ters çevrilmez.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1780\'ler',
      who: 'Pierre-Simon Laplace',
      text: 'Laplace bu integrali olasılık kuramı üzerine çalışırken kullandı. 1890\'larda Oliver Heaviside, elektrik devrelerini türevi bir harf gibi ele alan bir "operatör hesabı" ile çözdü.\n\nHeaviside\'ın yöntemi işe yarıyordu ama kanıtı yoktu. Sağlam temeli 20. yüzyılda Laplace dönüşümü sağladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Kontrol mühendisliği: otomobilin hız sabitleyicisi ve dronların dengesi, $s$ düzleminde "transfer fonksiyonu" ile tasarlanır.\n- Elektrik devrelerinde anahtar kapanınca oluşan akım Laplace ile hesaplanır.\n- Sinyal işlemede filtreler $s$-düzlemindeki kutuplarıyla tanımlanır.',
      viz: {
        t: 'plot',
        x: [-1, 5],
        y: [0, 1.6],
        fns: [
          { f: () => 0, to: 0, label: 'gerilim: anahtar t = 0 anında kapanır', tone: 'info' },
          { f: () => 1, from: 0, tone: 'info' },
          { f: (t) => (t < 0 ? 0 : 1 - Math.exp(-t)), label: 'akım', tone: 'acc' },
        ],
        segs: [{ a: [0, 0], b: [0, 1], tone: 'info', dash: true }],
        xLabel: 't',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\mathcal{L}\\{f\\} = \\int_0^\\infty e^{-st} f \\, dt$.\n- Türev çarpmaya döner: $\\mathcal{L}\\{y\'\\} = sY - y(0)$.\n- Yol: dönüştür, $Y$ için cebir yap, basit kesirlere ayır, tablodan geri dön.\n\nKarıştırma: $\\frac{1}{s + 3}$, $e^{-3t}$\'den gelir; $e^{3t}$\'den değil.',
    },
  ],
  gens: [
    // the transform of a function
    (r, lv) => {
      const a = r.int(2, 6);
      const b = r.int(2, 5);
      const kind = lv === 1 ? r.int(0, 1) : lv === 2 ? r.int(2, 3) : 4;
      let f: string;
      let right: string;
      let wrong: string[];
      if (kind === 0) {
        const sg = r.pick([1, -1]);
        f = `${a}e^{${sg < 0 ? '-' : ''}${b}t}`;
        right = `\\frac{${a}}{${sm(sg * b)}}`;
        wrong = [`\\frac{${a}}{${sm(-sg * b)}}`, `\\frac{1}{${sm(sg * b)}}`, `\\frac{${a}s}{${sm(sg * b)}}`, `\\frac{${a}}{(${sm(sg * b)})^2}`];
      } else if (kind === 1) {
        const n = r.int(1, 4);
        f = n === 1 ? `${a}t` : `${a}t^{${n}}`;
        let fa = 1;
        for (let i = 2; i <= n; i++) fa *= i;
        right = `\\frac{${a * fa}}{${sp(n + 1)}}`;
        wrong = [`\\frac{${a}}{${sp(n + 1)}}`, `\\frac{${a * fa}}{${sp(n)}}`, `\\frac{${a * fa * (n + 1)}}{${sp(n + 1)}}`, `\\frac{${a * n}}{${sp(n + 2)}}`];
        if (n === 1) wrong[0] = `\\frac{${a}}{2s^{2}}`;
      } else if (kind === 2) {
        f = `${a}\\sin ${b}t`;
        right = `\\frac{${a * b}}{s^2 + ${b * b}}`;
        wrong = [`\\frac{${a}s}{s^2 + ${b * b}}`, `\\frac{${a}}{s^2 + ${b * b}}`, `\\frac{${a * b}}{s^2 - ${b * b}}`, `\\frac{${a * b}}{s^2 + ${b}}`];
      } else if (kind === 3) {
        f = `${a}\\cos ${b}t`;
        right = `\\frac{${a}s}{s^2 + ${b * b}}`;
        wrong = [`\\frac{${a * b}}{s^2 + ${b * b}}`, `\\frac{${a}}{s^2 + ${b * b}}`, `\\frac{${a}s}{s^2 - ${b * b}}`, `\\frac{${a}s}{s^2 + ${b}}`];
      } else {
        const c = r.int(2, 5);
        f = `${a}e^{${b}t} + ${c}\\sin t`;
        right = `\\frac{${a}}{s - ${b}} + \\frac{${c}}{s^2 + 1}`;
        wrong = [`\\frac{${a}}{s + ${b}} + \\frac{${c}}{s^2 + 1}`, `\\frac{${a}}{s - ${b}} + \\frac{${c}s}{s^2 + 1}`, `\\frac{${a}}{s - ${b}} \\cdot \\frac{${c}}{s^2 + 1}`, `\\frac{${a}}{s - ${b}} + \\frac{${c}}{s^2 - 1}`];
      }
      return mcq({
        text: `$\\mathcal{L}\\{${f}\\}$ hangisidir?`,
        right: `$${right}$`,
        wrong: wrong.map((w) => `$${w}$`),
        sol: ['Lineerlik: sabit çarpan dışarı çıkar, toplam terim terim dönüşür.', 'Tablo: $e^{at} \\to \\frac{1}{s - a}$, $t^n \\to \\frac{n!}{s^{n+1}}$, $\\sin bt \\to \\frac{b}{s^2 + b^2}$, $\\cos bt \\to \\frac{s}{s^2 + b^2}$', `Sonuç: $${right}$`],
      });
    },
    // partial fractions and the inverse transform
    (r, lv) => {
      const a = r.nz(-4, 4);
      if (lv === 3) {
        let b = r.nz(-4, 4);
        if (b === a) b = -a === a ? a + 1 : -a;
        if (b === a) b = a + 2;
        const K = (a - b) * r.nz(-3, 3);
        const C = K / (a - b);
        return numQ({
          text: `$Y(s) = \\frac{${K}}{(${sm(a)})(${sm(b)})}$. Ters dönüşüm $y = C${et(a)} + D${et(b)}$ biçimindedir. $C$ kaçtır?`,
          ans: C,
          wrong: [-C, K, K / (a + b) === C ? C + 1 : Math.round((K / (a + b)) * 100) / 100, C * (a - b) * 2],
          positive: false,
          sol: [`$\\frac{${K}}{(${sm(a)})(${sm(b)})} = \\frac{C}{${sm(a)}} + \\frac{D}{${sm(b)}}$`, `Paydaları eşitle ve $s = ${a}$ koy: $${K} = C \\cdot (${a} - ${b < 0 ? `(${b})` : b})$`, `$C = \\frac{${K}}{${a - b}} = ${C}$`],
        });
      }
      const A = r.nz(-5, 5);
      const B = r.nz(-5, 5);
      const pp = A + B;
      const q = -a * A;
      const num = sum([[pp, 's'], [q, '']]);
      const askB = lv === 2;
      return numQ({
        text: `$Y(s) = \\frac{${num}}{s(${sm(a)})}$. Ters dönüşüm $y = A + B${et(a)}$ biçimindedir. $${askB ? 'B' : 'A'}$ kaçtır?`,
        ans: askB ? B : A,
        wrong: askB ? [A, pp, -B, q] : [B, pp, -A, q],
        positive: false,
        sol: [`$\\frac{${num}}{s(${sm(a)})} = \\frac{A}{s} + \\frac{B}{${sm(a)}}$`, `$s = 0$ koy: $A = \\frac{${q}}{${-a}} = ${A}$`, `$s = ${a}$ koy: $B = \\frac{${pp * a + q}}{${a}} = ${B}$`, `Yanıt: $${askB ? 'B' : 'A'} = ${askB ? B : A}$`],
      });
    },
    // the transformed equation Y(s)
    (r, lv) => {
      const a = r.int(1, 6);
      const c = r.nz(-5, 5);
      let eq: string;
      let right: string;
      let wrong: string[];
      if (lv === 1) {
        eq = `y\' + ${a === 1 ? '' : a}y = 0, \\; y(0) = ${c}`;
        right = `\\frac{${c}}{s + ${a}}`;
        wrong = [`\\frac{${c}}{s - ${a}}`, `\\frac{${c}s}{s + ${a}}`, `\\frac{1}{s + ${a}}`, `\\frac{${a}}{s + ${c < 0 ? `(${c})` : c}}`];
      } else if (lv === 2) {
        const b = r.nz(-6, 6);
        eq = `y\' + ${a === 1 ? '' : a}y = ${b}, \\; y(0) = ${c}`;
        const top = sum([[c, 's'], [b, '']]);
        right = `\\frac{${top}}{s(s + ${a})}`;
        wrong = [`\\frac{${top}}{s + ${a}}`, `\\frac{${sum([[c, 's'], [-b, '']])}}{s(s + ${a})}`, `\\frac{${c + b}}{s(s + ${a})}`, `\\frac{${top}}{s(s - ${a})}`];
        if (c + b === 0) wrong[2] = `\\frac{${top}}{s^2 + ${a}}`;
      } else {
        const w = r.int(2, 5);
        const B = r.nz(-6, 6);
        eq = `y\'\' + ${w * w}y = 0, \\; y(0) = ${c}, \\; y\'(0) = ${B}`;
        const top = sum([[c, 's'], [B, '']]);
        right = `\\frac{${top}}{s^2 + ${w * w}}`;
        wrong = [`\\frac{${sum([[B, 's'], [c, '']])}}{s^2 + ${w * w}}`, `\\frac{${sum([[c, 's'], [-B, '']])}}{s^2 + ${w * w}}`, `\\frac{${top}}{s^2 - ${w * w}}`, `\\frac{${top}}{s^2 + ${w}}`];
      }
      return mcq({
        text: `$${eq}$ problemi Laplace ile dönüştürülüyor. $Y(s)$ hangisidir?`,
        right: `$${right}$`,
        wrong: four(`$${right}$`, wrong.map((w) => `$${w}$`), [`$\\frac{${c}}{s}$`, `$\\frac{${c}}{s^2}$`]),
        sol: [lv === 3 ? '$\\mathcal{L}\\{y\'\'\\} = s^2Y - sy(0) - y\'(0)$' : '$\\mathcal{L}\\{y\'\\} = sY - y(0)$', lv === 2 ? 'Sabitin dönüşümü: $\\mathcal{L}\\{b\\} = \\frac{b}{s}$' : 'Sağ taraf $0$.', `$Y$ için çöz: $Y = ${right}$`],
      });
    },
  ],
};

export default [odeNedir, ayrilabilir, lineerBirinci, ikinciMertebe, fazDuzlemi, laplace] satisfies Lesson[];
