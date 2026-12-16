// AYT · Parabol ve eşitsizlikler
import type { Lesson, NumLine, Rng } from '../types';
import { mcq, numQ } from '../../core/q';
import { fr, poly, sgn, sqrtTex, tex, tr } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** a negative number in brackets for a product: par(-3) = '(-3)' */
const par = (x: number): string => (x < 0 ? `(${tex(x)})` : tex(x));
/** wrong options: different from the right one and from each other */
const others = (right: string, cands: (string | null)[], n = 4): string[] => {
  const out: string[] = [];
  for (const c of cands) if (c !== null && c !== right && !out.includes(c)) out.push(c);
  return out.slice(0, n);
};
/** x - m as a factor: '(x - 3)', '(x + 2)', 'x' */
const fac = (m: number): string => (m === 0 ? 'x' : `(${poly([1, -m])})`);
/** the coefficient of x² in a plain-text label: 1 → '', -1 → '−', 2 → '2' */
const cl = (a: number): string => (a === 1 ? '' : a === -1 ? '−' : tr(a));
/** two different whole numbers from [lo, hi], in order */
function twoInts(r: Rng, lo: number, hi: number, avoid: number[] = []): [number, number] {
  for (;;) {
    const a = r.int(lo, hi);
    const b = r.int(lo, hi);
    if (a !== b && !avoid.includes(a) && !avoid.includes(b)) return [Math.min(a, b), Math.max(a, b)];
  }
}

type Op = '>' | '<' | '\\ge' | '\\le';
const holds = (v: number, op: Op): boolean => (op === '>' ? v > 0 : op === '<' ? v < 0 : op === '\\ge' ? v >= 0 : v <= 0);
const OPS: Op[] = ['>', '<', '\\ge', '\\le'];
/** f(x) op 0 for a function that may be undefined (NaN) at a pole */
const test = (f: (x: number) => number, op: Op) => (x: number): boolean => {
  const v = f(x);
  return Number.isFinite(v) && holds(v, op);
};

interface Piece {
  lo: number | null;
  hi: number | null;
  loC: boolean;
  hiC: boolean;
}
/** the set of x where ok(x) is true, when it can change only at the critical points */
function pieces(ok: (x: number) => boolean, crit: number[]): Piece[] {
  const c = [...new Set(crit)].sort((a, b) => a - b);
  const k = c.length;
  // elements in order: interval 0, point 0, interval 1, ..., point k-1, interval k
  const inc: boolean[] = [];
  for (let i = 0; i <= k; i++) {
    const t = k === 0 ? 0 : i === 0 ? c[0] - 1 : i === k ? c[k - 1] + 1 : (c[i - 1] + c[i]) / 2;
    inc.push(ok(t));
    if (i < k) inc.push(ok(c[i]));
  }
  const out: Piece[] = [];
  let start = -1;
  for (let e = 0; e <= inc.length; e++) {
    if (e < inc.length && inc[e]) {
      if (start < 0) start = e;
      continue;
    }
    if (start < 0) continue;
    const end = e - 1;
    const lo = start % 2 === 0 ? (start === 0 ? null : c[start / 2 - 1]) : c[(start - 1) / 2];
    const hi = end % 2 === 0 ? (end / 2 === k ? null : c[end / 2]) : c[(end - 1) / 2];
    out.push({ lo, hi, loC: start % 2 === 1, hiC: end % 2 === 1 });
    start = -1;
  }
  return out;
}
const num = (x: number): string => (Number.isInteger(x) ? tex(x) : fr(Math.round(x * 2), 2));
/** a solution set in LaTeX: (-\infty, 2) \cup [3, 5], \{4\}, \mathbb{R} - \{1\}, \emptyset */
function setTex(ok: (x: number) => boolean, crit: number[]): string {
  const ps = pieces(ok, crit);
  if (!ps.length) return '\\emptyset';
  if (ps.length === 1 && ps[0].lo === null && ps[0].hi === null) return '\\mathbb{R}';
  const holes = ps[0].lo === null && ps[ps.length - 1].hi === null && ps.every((p, i) => i === 0 || (p.lo === ps[i - 1].hi && !p.loC && !ps[i - 1].hiC));
  if (holes) return `\\mathbb{R} - \\{${ps.slice(1).map((p) => num(p.lo as number)).join(', ')}\\}`;
  return ps
    .map((p) => (p.lo !== null && p.lo === p.hi ? `\\{${num(p.lo)}\\}` : `${p.loC ? '[' : '('}${p.lo === null ? '-\\infty' : num(p.lo)}, ${p.hi === null ? '\\infty' : num(p.hi)}${p.hiC ? ']' : ')'}`))
    .join(' \\cup ');
}
/** the same set on a number line */
function setLine(ok: (x: number) => boolean, crit: number[], min: number, max: number): NumLine {
  const ps = pieces(ok, crit);
  return {
    t: 'numline',
    min,
    max,
    marks: [...new Set(crit)].map((x) => ({ x, label: tr(x), tone: ok(x) ? ('ok' as const) : ('dim' as const) })),
    ranges: ps.filter((p) => p.lo === null || p.lo !== p.hi).map((p) => ({ from: p.lo ?? undefined, to: p.hi ?? undefined, openFrom: !p.loC, openTo: !p.hiC, tone: 'ok' as const })),
  };
}
/** plain interval options from the outer critical points: used when the typical mistakes give too few options */
function fallback(crit: number[]): string[] {
  const c = [...new Set(crit)].sort((a, b) => a - b);
  const p = num(c[0]);
  const q = num(c[c.length - 1]);
  return [`$(${p}, ${q})$`, `$[${p}, ${q}]$`, `$[${p}, ${q})$`, `$(${p}, ${q}]$`, `$(-\\infty, ${p}) \\cup (${q}, \\infty)$`, `$(-\\infty, ${p}] \\cup [${q}, \\infty)$`, `$(${q}, \\infty)$`, `$(-\\infty, ${p})$`];
}
/** sign of f in each interval between the critical points, for a solution line */
function signLine(f: (x: number) => number, crit: number[]): string {
  const c = [...new Set(crit)].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i <= c.length; i++) {
    const t = i === 0 ? c[0] - 1 : i === c.length ? c[c.length - 1] + 1 : (c[i - 1] + c[i]) / 2;
    const lo = i === 0 ? '-\\infty' : num(c[i - 1]);
    const hi = i === c.length ? '\\infty' : num(c[i]);
    parts.push(`$(${lo}, ${hi})$: $${f(t) > 0 ? '+' : '-'}$`);
  }
  return 'İşaretler: ' + parts.join(', ');
}
const countInts = (ok: (x: number) => boolean, lo = -60, hi = 60): number => {
  let n = 0;
  for (let x = lo; x <= hi; x++) if (ok(x)) n++;
  return n;
};

// ---------------------------------------------------------------- Parabol
const parabol: Lesson = {
  id: 'ayt-parabol',
  goal: 'y = ax² + bx + c grafiğinin kollarının yönünü, eksenleri kestiği noktaları ve x eksenini kaç noktada kestiğini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Fıskiyeden fışkıran su ve potaya atılan top aynı biçimde bir eğri çizer: önce yükselir, sonra simetrik olarak iner.\n\nBu eğri, $y = ax^2 + bx + c$ ($a \\ne 0$) fonksiyonunun grafiğidir. Adı **parabol**dür.',
      viz: { t: 'plot', x: [0, 8], y: [0, 6], fns: [{ f: (x) => -0.35 * (x - 4) ** 2 + 5.6, from: 0, to: 8, tone: 'info', label: 'y = −0,35(x − 4)² + 5,6' }] },
    },
    {
      k: 'explain',
      text: 'En sade parabol $y = ax^2$. $x^2 \\ge 0$ olduğu için $a > 0$ ise bütün değerler pozitif ya da sıfırdır: kollar yukarı bakar. $a < 0$ ise kollar aşağı bakar.\n\n$|a|$ büyüdükçe $y$ değerleri hızla büyür; parabol daralır. Sürgüyle $a$ değerini değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'a', min: -3, max: 3, step: 0.5, value: 2 },
        view: (a) => ({
          t: 'plot',
          x: [-4, 4],
          y: [-8, 8],
          fns: [
            { f: (x) => x * x, label: 'y = x²', tone: 'dim', dash: true },
            { f: (x) => a * x * x, label: a === 0 ? 'y = 0' : `y = ${cl(a)}x²`, tone: 'acc' },
          ],
        }),
        caption: (a) => (a === 0 ? '$a = 0$: grafik bir doğruya döndü. Bu artık parabol değildir.' : `$a = ${tex(a)}$: kollar ${a > 0 ? 'yukarı' : 'aşağı'} bakıyor. ${Math.abs(a) > 1 ? '$y = x^2$ parabolünden daha dar.' : Math.abs(a) < 1 ? '$y = x^2$ parabolünden daha geniş.' : '$y = x^2$ ile aynı açıklıkta.'}`),
      },
      rule: '$y = ax^2 + bx + c$ grafiğinde $a > 0$ ise kollar yukarı, $a < 0$ ise aşağı bakar. $|a|$ büyüdükçe parabol daralır.',
    },
    {
      k: 'quiz',
      text: 'Aşağıdaki parabollerden hangisinin kolları **en dar** açıklıktadır?',
      options: ['$y = x^2$', '$y = 2x^2$', '$y = -x^2$', '$y = -3x^2$', '$y = \\frac{1}{2}x^2$'],
      answer: 3,
      why: 'Açıklığı $|a|$ belirler; işaret yalnız yönü söyler. $|-3| = 3$ en büyük değerdir. $2x^2$ diyen, negatif katsayıyı küçük saymıştır.',
    },
    {
      k: 'explain',
      text: '$y = ax^2 + bx + c$ parabolünde $x = 0$ yazınca $y = c$ çıkar. Parabol $y$ eksenini $(0, c)$ noktasında keser.\n\n$x$ eksenindeki noktalarda $y = 0$ olur. Bu noktaların $x$ değerleri $ax^2 + bx + c = 0$ denkleminin kökleridir.',
      viz: {
        t: 'plot',
        x: [-3, 5],
        y: [-5, 6],
        fns: [{ f: (x) => x * x - 2 * x - 3, label: 'y = x² − 2x − 3', tone: 'acc' }],
        pts: [
          { x: 0, y: -3, label: '(0, −3)', tone: 'info' },
          { x: -1, y: 0, label: '−1', tone: 'warn' },
          { x: 3, y: 0, label: '3', tone: 'warn' },
        ],
      },
      rule: 'Parabol $y$ eksenini $(0, c)$ noktasında keser. $x$ eksenini kestiği noktalar $ax^2 + bx + c = 0$ denkleminin kökleridir.',
    },
    {
      k: 'explain',
      text: 'Kök sayısını $\\Delta = b^2 - 4ac$ söyler; öyleyse $x$ ekseniyle ilişkiyi de $\\Delta$ söyler.\n\n$\\Delta > 0$: iki noktada keser. $\\Delta = 0$: eksene tek noktada değer; buna **teğet** denir. $\\Delta < 0$: ekseni hiç kesmez.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-5, 6],
        fns: [
          { f: (x) => x * x - 4, label: 'Δ > 0', tone: 'ok' },
          { f: (x) => x * x, label: 'Δ = 0', tone: 'warn' },
          { f: (x) => x * x + 2, label: 'Δ < 0', tone: 'info' },
        ],
      },
      rule: '$\\Delta > 0$: parabol $x$ eksenini iki noktada keser. $\\Delta = 0$: eksene teğettir. $\\Delta < 0$: ekseni kesmez.',
    },
    {
      k: 'quiz',
      text: '$y = x^2 - 6x + 9$ parabolü için hangisi doğrudur?',
      options: ['$x$ eksenini iki noktada keser.', '$x$ eksenine $x = 3$ noktasında teğettir.', '$x$ eksenine $x = -3$ noktasında teğettir.', '$x$ eksenini kesmez.', '$y$ eksenini $(0, -9)$ noktasında keser.'],
      answer: 1,
      why: '$\\Delta = 36 - 36 = 0$: teğet. $x^2 - 6x + 9 = (x - 3)^2$ olduğu için değme noktası $x = 3$. $y$ eksenini $(0, 9)$ noktasında keser.',
    },
    {
      k: 'example',
      text: '$y = 2x^2 - 4x - 6$ parabolünü tanı: kollar, eksenleri kestiği noktalar.',
      viz: {
        t: 'plot',
        x: [-3, 5],
        y: [-9, 8],
        fns: [{ f: (x) => 2 * x * x - 4 * x - 6, label: 'y = 2x² − 4x − 6', tone: 'acc' }],
        pts: [
          { x: 0, y: -6, label: '(0, −6)', tone: 'info' },
          { x: -1, y: 0, label: '−1', tone: 'warn' },
          { x: 3, y: 0, label: '3', tone: 'warn' },
        ],
      },
      lines: [
        '$a = 2 > 0$: kollar yukarı bakar.',
        '$x = 0$ için $y = -6$: $y$ eksenini $(0, -6)$ noktasında keser.',
        '$\\Delta = 16 + 48 = 64 > 0$: $x$ eksenini iki noktada keser.',
        'Kökler: $2x^2 - 4x - 6 = 2(x - 3)(x + 1) = 0$',
        '$x$ eksenini $x = -1$ ve $x = 3$ noktalarında keser.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$c$ sayısı $y$ eksenini kesen noktayı verir; $x$ eksenini kesen noktaları kökler verir. İkisini karıştırma.\n\nKolların yönünü yalnız $a$ belirler, $b$ değil. $y = -x^2$ için $x = -2$ yazınca $y = -(-2)^2 = -4$ olur, $4$ değil.',
    },
    {
      k: 'input',
      text: '$y = 2x^2 + bx + c$ parabolü $y$ eksenini $(0, -6)$ noktasında, $x$ eksenini $x = 3$ noktasında kesiyor. Parabolün $x$ eksenini kestiği diğer noktanın $x$ değeri kaçtır?',
      answer: -1,
      hints: ['$y$ eksenini kestiği nokta $c$ değerini verir: $c = -6$.', 'Köklerin çarpımı $\\frac{c}{a}$ olur.'],
      solution: '$c = -6$ ve $a = 2$. Köklerin çarpımı $\\frac{-6}{2} = -3$. Bir kök $3$ ise öbürü $\\frac{-3}{3} = -1$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 200 dolayı',
      who: 'Apollonius',
      text: 'Pergeli Apollonius bir koniyi bir düzlemle kesince oluşan eğrileri inceledi. Onlara bugünkü adlarını verdi: **parabol**, **elips**, **hiperbol**.\n\nPerge, bugün Antalya sınırları içindedir. Parabolün denklemle yazılması ise yaklaşık 1800 yıl sonra geldi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Çanak antenin kesiti bir paraboldür: gelen sinyalleri tek bir noktada toplar. Araç farındaki yansıtıcı aynı özelliği ters yönde kullanır: ışığı paralel bir demet yapar.\n\nAtılan bir topun yolu da paraboldür; oyunlar topun yerini bu denklemle hesaplar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $a > 0$: kollar yukarı; $a < 0$: aşağı. $|a|$ büyüdükçe parabol daralır.\n- $y$ eksenini $(0, c)$ noktasında keser.\n- $x$ eksenini kestiği yerler denklemin kökleridir; kaç tane olduğunu $\\Delta$ söyler.\n\nKarıştırma: $c$, $y$ eksenindeki noktayı verir; $x$ eksenindeki noktaları kökler verir.',
    },
  ],
  gens: [
    // the distance between the points on the x axis
    (r, lv) => {
      if (lv === 3) {
        const h = r.int(-4, 4);
        const k = r.int(1, 4);
        const m = h * h - k * k;
        return numQ({
          text: `$y = ${poly([1, -2 * h, 0])} + m$ parabolü $x$ eksenini $A$ ve $B$ noktalarında kesiyor. $|AB| = ${2 * k}$ birim olduğuna göre $m$ kaçtır?`,
          ans: m,
          positive: false,
          wrong: [h * h + k * k, k * k - h * h, h * h - 2 * k, h * h - 4 * k * k, -m - 1],
          sol: [`Kökler simetri ekseninin iki yanında eşit uzaklıktadır. Köklerin toplamı $${2 * h}$, ortası $${h}$.`, `$|AB| = ${2 * k}$ ise kökler $${h} - ${k} = ${h - k}$ ve $${h} + ${k} = ${h + k}$.`, `Köklerin çarpımı $m$: $m = ${par(h - k)} \\cdot ${par(h + k)} = ${m}$`],
        });
      }
      const [r1, r2] = twoInts(r, -6, 6);
      const a = lv === 1 ? 1 : r.pick([2, 3, -1, -2]);
      const d = r2 - r1;
      return numQ({
        text: `$y = ${poly([a, -a * (r1 + r2), a * r1 * r2])}$ parabolünün $x$ eksenini kestiği iki nokta arasındaki uzaklık kaç birimdir?`,
        ans: d,
        wrong: [Math.abs(r1 + r2), Math.abs(a) * d, d * d, Math.abs(r1 * r2), d + 2],
        sol: [`$y = 0$ yaz: $${poly([a, -a * (r1 + r2), a * r1 * r2])} = 0$`, `Çarpanlarına ayır: $${a === 1 ? '' : a === -1 ? '-' : a}${fac(r1)}${fac(r2)} = 0$`, `Kökler: $${r1}$ ve $${r2}$`, `Uzaklık: $${r2} - ${par(r1)} = ${d}$`],
      });
    },
    // the signs of a, b, c from a graph
    (r, lv) => {
      const a = lv === 1 ? r.pick([1, 2]) : r.pick([1, -1, 2, -2]);
      const [r1, r2] = twoInts(r, -5, 5, [0, -1, 1]);
      return parabolSigns(r, lv, a, r1, r1 + r2 === 0 ? r2 + 1 : r2);
    },
    // the equation from the roots and one more point
    (r, lv) => {
      const [r1, r2] = twoInts(r, -5, 5, [0]);
      const a = r.pick([1, 2, 3, -1, -2]);
      const c = a * r1 * r2;
      if (lv === 1) {
        return numQ({
          text: `$y = x^2 + bx + c$ parabolü $x$ eksenini $x = ${r1}$ ve $x = ${r2}$ noktalarında kesiyor. Buna göre $b + c$ kaçtır?`,
          ans: -(r1 + r2) + r1 * r2,
          positive: false,
          wrong: [r1 + r2 + r1 * r2, r1 + r2 - r1 * r2, -(r1 + r2) - r1 * r2, r1 * r2],
          sol: [`$y = ${fac(r1)}${fac(r2)}$`, `Aç: $y = ${poly([1, -(r1 + r2), r1 * r2])}$`, `$b = ${-(r1 + r2)}$, $c = ${r1 * r2}$`, `$b + c = ${-(r1 + r2) + r1 * r2}$`],
        });
      }
      if (lv === 2) {
        const f1 = a * (1 - r1) * (1 - r2);
        return numQ({
          text: `$y = ax^2 + bx + c$ parabolü $x$ eksenini $x = ${r1}$ ve $x = ${r2}$ noktalarında, $y$ eksenini $(0, ${c})$ noktasında kesiyor. Buna göre $a + b + c$ kaçtır?`,
          ans: f1,
          positive: false,
          wrong: [(1 - r1) * (1 - r2), a + c, -f1, a * (1 + r1) * (1 + r2), f1 + c],
          sol: [`Kökler bilindiği için $y = a${fac(r1)}${fac(r2)}$`, `$x = 0$: $a \\cdot ${par(-r1)} \\cdot ${par(-r2)} = ${c}$, öyleyse $a = ${a}$`, '$a + b + c$, $x = 1$ yazınca çıkan değerdir.', `$${a} \\cdot ${par(1 - r1)} \\cdot ${par(1 - r2)} = ${f1}$`],
          hint: '$a + b + c$ toplamını görünce $x = 1$ yazmayı düşün.',
        });
      }
      let p = r.int(-4, 5);
      while (p === r1 || p === r2) p++;
      const q = a * (p - r1) * (p - r2);
      return numQ({
        text: `Bir parabol $x$ eksenini $x = ${r1}$ ve $x = ${r2}$ noktalarında kesiyor ve $(${p}, ${q})$ noktasından geçiyor. Bu parabol $y$ eksenini hangi noktada keser? (Noktanın $y$ değerini bul.)`,
        ans: c,
        positive: false,
        wrong: [r1 * r2, -c, a, q, c + a],
        sol: [`$y = a${fac(r1)}${fac(r2)}$`, `$(${p}, ${q})$ yerine koy: $${q} = a \\cdot ${par(p - r1)} \\cdot ${par(p - r2)}$, öyleyse $a = ${a}$`, `$x = 0$: $y = ${a} \\cdot ${par(-r1)} \\cdot ${par(-r2)} = ${c}$`],
      });
    },
  ],
};

/** the question about the signs of a, b, c (or of expressions of them) from a drawn parabola */
function parabolSigns(r: Rng, lv: 1 | 2 | 3, a: number, r1: number, r2: number) {
  const b = -a * (r1 + r2);
  const c = a * r1 * r2;
  const f = (x: number) => a * (x - r1) * (x - r2);
  const xlo = Math.min(r1, -1) - 2;
  const xhi = Math.max(r2, 1) + 2;
  const ys = [f(xlo), f(xhi), f((r1 + r2) / 2), c];
  const viz = { t: 'plot' as const, x: [xlo, xhi] as [number, number], y: [Math.min(...ys, 0) - 1, Math.max(...ys, 0) + 1] as [number, number], fns: [{ f, label: 'y = ax² + bx + c', tone: 'acc' as const }] };
  const s = (v: number) => (v > 0 ? '>' : '<');
  const sol = [`Kollar ${a > 0 ? 'yukarı' : 'aşağı'}: $a ${s(a)} 0$`, `$y$ eksenini ${c > 0 ? 'üstte' : 'altta'} kesiyor: $c ${s(c)} 0$`, `Kökler ${r1 + r2 > 0 ? 'toplamı pozitif' : 'toplamı negatif'}: $-\\frac{b}{a} ${s(r1 + r2)} 0$, öyleyse $b ${s(b)} 0$`];
  if (lv < 3) {
    const opt = (x: number, y: number, z: number) => `$a ${s(x)} 0$, $b ${s(y)} 0$, $c ${s(z)} 0$`;
    const right = opt(a, b, c);
    return mcq({
      text: '$y = ax^2 + bx + c$ parabolünün grafiği verilmiştir. Buna göre $a$, $b$, $c$ için hangisi doğrudur?',
      viz,
      right,
      wrong: others(right, [opt(a, -b, c), opt(-a, b, c), opt(a, b, -c), opt(a, -b, -c), opt(-a, -b, c)]),
      sol: [...sol, `Yanıt: ${right}`],
    });
  }
  const ex: [string, number][] = [
    ['a \\cdot b', a * b],
    ['a \\cdot c', a * c],
    ['b \\cdot c', b * c],
    ['a + b + c', f(1)],
    ['a - b + c', f(-1)],
  ];
  const stmts = r.shuffle(ex).map(([e, v]) => ({ t: `$${e} ${s(v)} 0$`, f: `$${e} ${s(-v)} 0$` }));
  const right = stmts[0].t;
  return mcq({
    text: '$y = ax^2 + bx + c$ parabolünün grafiği verilmiştir. Buna göre aşağıdakilerden hangisi doğrudur?',
    viz,
    right,
    wrong: stmts.slice(0, 4).map((x, i) => (i === 0 ? stmts[4].f : x.f)),
    sol: [...sol, `$a + b + c = f(1)$: $x = 1$ noktasında grafik eksenin ${f(1) > 0 ? 'üstünde' : 'altında'}.`, `$a - b + c = f(-1)$: $x = -1$ noktasında grafik eksenin ${f(-1) > 0 ? 'üstünde' : 'altında'}.`, `Doğru olan: ${right}`],
  });
}

// ---------------------------------------------------------------- Tepe noktası ve simetri ekseni
const tepe: Lesson = {
  id: 'ayt-tepe',
  goal: 'Parabolün simetri eksenini ve tepe noktasını bulabilir, en büyük veya en küçük değeri hesaplayabilir, verilen bilgilerden parabolün denklemini yazabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '40 metre tel ile dikdörtgen bir bahçe çevireceksin. Bir kenar $x$ ise öbür kenar $20 - x$ olur. Alan $A = x(20 - x)$.\n\nAlan en çok kaç olabilir? $A$ bir paraboldür. En büyük değer, parabolün en yüksek noktasındadır.',
      viz: { t: 'plot', x: [0, 20], y: [0, 110], fns: [{ f: (x) => x * (20 - x), label: 'A = x(20 − x)', tone: 'acc' }], pts: [{ x: 10, y: 100, label: '(10, 100)', tone: 'warn' }], xLabel: 'x', yLabel: 'A' },
    },
    {
      k: 'explain',
      text: 'Parabol dikey bir doğruya göre simetriktir. Bu doğruya **simetri ekseni** denir. Kökler eksene eşit uzaklıktadır; eksen tam ortalarından geçer: $r = \\frac{x_1 + x_2}{2}$.\n\nKöklerin toplamı $-\\frac{b}{a}$ olduğu için $r = -\\frac{b}{2a}$ çıkar.',
      viz: {
        t: 'plot',
        x: [-3, 5],
        y: [-5, 6],
        fns: [{ f: (x) => x * x - 2 * x - 3, label: 'y = x² − 2x − 3', tone: 'acc' }],
        pts: [
          { x: -1, y: 0, label: '−1', tone: 'warn' },
          { x: 3, y: 0, label: '3', tone: 'warn' },
        ],
        vlines: [1],
      },
      rule: 'Simetri ekseni: $x = r = -\\frac{b}{2a}$. Kökler varsa $r$ onların ortalamasıdır.',
    },
    {
      k: 'quiz',
      text: '$y = x^2 - 6x + 5$ parabolünün simetri ekseni hangisidir?',
      options: ['$x = -3$', '$x = 3$', '$x = 6$', '$x = 5$', '$x = \\frac{5}{2}$'],
      answer: 1,
      why: '$r = -\\frac{-6}{2 \\cdot 1} = 3$. Denetim: kökler $1$ ve $5$; ortaları $3$. $x = -3$ yanıtı, $-b$ yerine $b$ yazmaktan çıkar.',
    },
    {
      k: 'explain',
      text: 'Simetri ekseni parabolü **tepe noktası**nda keser: $T(r, k)$ ve $k = f(r)$.\n\nTam kareye tamamlayınca $y = a(x - r)^2 + k$ olur. $(x - r)^2 \\ge 0$ olduğu için $a > 0$ ise en küçük değer $k$, $a < 0$ ise en büyük değer $k$ olur. Bu değer $x = r$ iken alınır.',
      viz: { t: 'formula', tex: 'y = a(x - r)^2 + k', note: 'Tepe noktası: $T(r, k)$' },
      rule: 'Tepe biçimi $y = a(x - r)^2 + k$, tepe $T(r, k)$, $k = f(r)$. $a > 0$ ise en küçük, $a < 0$ ise en büyük değer $k$.',
    },
    {
      k: 'explain',
      text: 'Sürgüyle $y = a(x - 2)^2 + 1$ parabolündeki $a$ değerini değiştir. Tepe yerinden oynamaz.\n\n$a$ pozitifken tepe en alçak noktadır; negatifken en yüksek nokta olur. Tepenin $y$ değeri, yani $1$, en küçük ya da en büyük değerdir.',
      viz: {
        t: 'dyn',
        param: { label: 'a', min: -2, max: 2, step: 0.5, value: 1 },
        view: (a) => ({
          t: 'plot',
          x: [-1, 5],
          y: [-6, 8],
          fns: [{ f: (x) => a * (x - 2) ** 2 + 1, label: a === 0 ? 'y = 1' : `y = ${cl(a)}(x − 2)² + 1`, tone: 'acc' }],
          pts: [{ x: 2, y: 1, label: 'T(2, 1)', tone: 'warn' }],
          vlines: [2],
        }),
        caption: (a) => (a === 0 ? '$a = 0$: grafik yatay bir doğru oldu, parabol değil.' : a > 0 ? `$a = ${tex(a)} > 0$: en küçük değer $1$; en büyük değer yok.` : `$a = ${tex(a)} < 0$: en büyük değer $1$; en küçük değer yok.`),
      },
    },
    {
      k: 'example',
      text: '$y = 2x^2 - 8x + 3$ parabolünün tepe noktasını ve en küçük değerini bul.',
      lines: [
        'Katsayılar: $a = 2$, $b = -8$, $c = 3$',
        'Simetri ekseni: $r = -\\frac{-8}{2 \\cdot 2} = 2$',
        'Tepenin $y$ değeri: $k = f(2) = 8 - 16 + 3 = -5$',
        'Tepe noktası: $T(2, -5)$; tepe biçimi $y = 2(x - 2)^2 - 5$',
        '$a = 2 > 0$: en küçük değer $-5$, en büyük değer yok.',
      ],
    },
    {
      k: 'quiz',
      text: '$f(x) = -x^2 + 4x + 1$ fonksiyonunun en büyük değeri kaçtır?',
      options: ['$2$', '$1$', '$5$', '$-11$', '$13$'],
      answer: 2,
      why: '$r = -\\frac{4}{2 \\cdot (-1)} = 2$ ve $f(2) = -4 + 8 + 1 = 5$. $2$ yanıtı değerin alındığı $x$\'tir. $13$, $-x^2$ terimini $+4$ sayar.',
    },
    {
      k: 'explain',
      text: 'Tepe $T(r, k)$ biliniyorsa $y = a(x - r)^2 + k$ yaz. Bir nokta daha yerine konunca $a$ bulunur.\n\nTepe bilinmiyorsa üç nokta gerekir: $y = ax^2 + bx + c$ içine üç noktayı koy. Üç bilinmeyenli üç denklem çıkar.',
      viz: {
        t: 'plot',
        x: [-1, 4],
        y: [-5, 6],
        fns: [{ f: (x) => 2 * (x - 1) ** 2 - 4, label: 'y = a(x − 1)² − 4', tone: 'acc' }],
        pts: [
          { x: 1, y: -4, label: 'T(1, −4)', tone: 'warn' },
          { x: 3, y: 4, label: '(3, 4)', tone: 'ok' },
        ],
      },
      rule: 'Tepe ve bir nokta: $y = a(x - r)^2 + k$ yaz, noktayı koy, $a$ bul. Tepe yoksa üç nokta gerekir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$y = 2(x + 3)^2 - 1$ parabolünün tepesi $(3, -1)$ değil, $(-3, -1)$ noktasıdır: parantezi sıfır yapan $x$ değerine bak.\n\n"En büyük değer" sorusunun yanıtı $k$\'dir, $r$ değil. $r$, o değerin alındığı $x$ değeridir.',
    },
    {
      k: 'input',
      text: 'Tepe noktası $T(1, -4)$ olan parabol $(3, 4)$ noktasından geçiyor. Bu parabol $y$ eksenini hangi noktada keser? Noktanın $y$ değerini yaz.',
      answer: -2,
      hints: ['$y = a(x - 1)^2 - 4$ yaz.', '$(3, 4)$ noktasını koy: $4 = a \\cdot 4 - 4$.'],
      solution: '$4 = 4a - 4$ ise $a = 2$. Parabol $y = 2(x - 1)^2 - 4$. $x = 0$ için $y = 2 - 4 = -2$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1638',
      who: 'Galileo Galilei',
      text: 'Galileo, atılan bir cismin yolunun parabol olduğunu gösterdi ve 1638\'de yayımlanan son kitabında anlattı. Yatay hız sabit kalır; düşey yönde cisim düzgün hızlanarak yavaşlar ve düşer.\n\nTopun çıkabileceği en yüksek nokta, bu parabolün tepesidir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Fiyatı artıran bir işletme daha az ürün satar. Gelir çoğu zaman $-ax^2 + bx$ biçiminde bir parabol olur; en yüksek gelir tepede alınır.\n\nAsma köprünün taşıyıcı halatı yaklaşık bir paraboldür. Halatın en alçak noktası tepe noktasıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Simetri ekseni $x = -\\frac{b}{2a}$; tepe $T(r, f(r))$.\n- $y = a(x - r)^2 + k$: $a > 0$ ise en küçük, $a < 0$ ise en büyük değer $k$.\n- Tepe ve bir noktadan ya da üç noktadan denklem yazılır.\n\nKarıştırma: en büyük değer $k$\'dir; $r$ yalnız o değerin alındığı yerdir.',
    },
  ],
  gens: [
    // the vertex
    (r, lv) => {
      if (lv === 3) {
        // the vertex is on a line: m^2 + pm + (s - c) = 0 with roots m1 > 0 > m2
        const m1 = r.int(1, 5);
        const m2 = -r.int(1, 5);
        const p = -(m1 + m2);
        const c = r.int(-6, 6);
        const s = m1 * m2 + c;
        const line = p === 0 ? `y = ${s}` : `y = ${poly([p, s])}`;
        return numQ({
          text: `$y = x^2 - 2mx ${sgn(c)}$ parabolünün tepe noktası $${line}$ doğrusu üzerindedir. Buna göre $m$'nin pozitif değeri kaçtır?`,
          ans: m1,
          wrong: [-m2, m1 + 1, Math.abs(m1 + m2), Math.abs(m1 * m2), m1 * m1],
          sol: [
            'Tepe: $r = -\\frac{-2m}{2} = m$',
            `$k = f(m) = m^2 - 2m^2 ${sgn(c)} = -m^2 ${sgn(c)}$`,
            `Tepe doğrunun üzerinde: $-m^2 ${sgn(c)} = ${poly([p, s], 'm')}$`,
            `Düzenle: $${poly([1, p, s - c], 'm')} = 0$, yani $(m - ${m1})(m + ${-m2}) = 0$`,
            `Pozitif değer: $m = ${m1}$`,
          ],
        });
      }
      const a = lv === 1 ? 1 : r.pick([2, 3, -1, -2, -3]);
      const rr = r.nz(-4, 4);
      const k = r.int(-9, 9);
      const b = -2 * a * rr;
      const c = a * rr * rr + k;
      return numQ({
        text: `$y = ${poly([a, b, c])}$ parabolünün tepe noktası $T(r, k)$ olduğuna göre $r + k$ kaçtır?`,
        ans: rr + k,
        positive: false,
        wrong: [-rr + k, rr - k, -rr + (a * rr * rr - b * rr + c), rr + c, k],
        sol: [`$r = -\\frac{b}{2a} = -\\frac{${b}}{${2 * a}} = ${rr}$`, `$k = f(${rr}) = ${k}$`, `$r + k = ${rr} + ${par(k)} = ${rr + k}$`],
      });
    },
    // the greatest / least value
    (r, lv) => {
      if (lv === 3) {
        const t = r.int(2, 10);
        const L = 4 * t;
        return numQ({
          text: `${L} metre uzunluğundaki tel ile bir kenarı duvar olan dikdörtgen bir bahçe çevrilecek. Duvar tarafına tel çekilmeyecek. Bahçenin alanı en çok kaç metrekare olabilir?`,
          ans: 2 * t * t,
          wrong: [4 * t * t, t * t, 3 * t * t, 8 * t * t],
          unit: 'm²',
          sol: [`Duvara dik kenarlar $x$ ise duvara paralel kenar $${L} - 2x$.`, `Alan: $A = x(${L} - 2x) = -2x^2 + ${L}x$`, `Tepe: $x = -\\frac{${L}}{2 \\cdot (-2)} = ${t}$`, `Alan: $${t} \\cdot (${L} - ${2 * t}) = ${2 * t * t}$`],
        });
      }
      const a = lv === 1 ? 1 : r.pick([-1, -2, -3]);
      const rr = r.nz(-5, 5);
      const k = r.int(-9, 9);
      const b = -2 * a * rr;
      const c = a * rr * rr + k;
      const word = a > 0 ? 'küçük' : 'büyük';
      return numQ({
        text: `$f(x) = ${poly([a, b, c])}$ fonksiyonunun en ${word} değeri kaçtır?`,
        ans: k,
        positive: false,
        wrong: [rr, c, a * rr * rr + Math.abs(b) * rr + c, -k, k + a],
        sol: [`$a = ${a} ${a > 0 ? '> 0' : '< 0'}$: tepe en ${a > 0 ? 'alçak' : 'yüksek'} noktadır.`, `$r = -\\frac{${b}}{${2 * a}} = ${rr}$`, `$f(${rr}) = ${k}$`, `En ${word} değer: $${k}$`],
      });
    },
    // the equation from given points
    (r, lv) => {
      const a = r.pick([1, 2, 3, -1, -2]);
      const rr = r.int(-3, 3);
      const k = lv === 2 ? -a * r.int(1, 4) : r.int(-6, 6);
      const c = a * rr * rr + k;
      if (lv === 1) {
        let p = rr + r.nz(-3, 3);
        if (p === 0) p = rr + 4;
        const q = a * (p - rr) ** 2 + k;
        return numQ({
          text: `Tepe noktası $T(${rr}, ${k})$ olan parabol $(${p}, ${q})$ noktasından geçiyor. Bu parabol $y$ eksenini hangi noktada keser? (Noktanın $y$ değerini bul.)`,
          ans: c,
          positive: false,
          wrong: [k, a, q, a * rr + k, -a * rr * rr + k],
          sol: [`$y = a${fac(rr)}^2 ${sgn(k)}$`, `$(${p}, ${q})$: $${q} = a \\cdot ${(p - rr) ** 2} ${sgn(k)}$, öyleyse $a = ${a}$`, `$x = 0$: $y = ${a} \\cdot ${rr * rr} ${sgn(k)} = ${c}$`],
        });
      }
      if (lv === 2) {
        const prod = c / a;
        return numQ({
          text: `Tepe noktası $T(${rr}, ${k})$ olan bir parabol $y$ eksenini $(0, ${c})$ noktasında kesiyor. Bu parabolün $x$ eksenini kestiği noktaların $x$ değerlerinin çarpımı kaçtır?`,
          ans: prod,
          positive: false,
          wrong: [c, -prod, 2 * rr, k / a, prod + 1],
          sol: [`$y = a${fac(rr)}^2 ${sgn(k)}$`, `$x = 0$: $a \\cdot ${rr * rr} ${sgn(k)} = ${c}$, öyleyse $a = ${a}$`, `Kökler çarpımı $\\frac{c}{a} = \\frac{${c}}{${a}} = ${prod}$`],
        });
      }
      // three points
      const A = a;
      const B = r.int(-5, 5);
      const C = r.int(-6, 6);
      const f = (x: number) => A * x * x + B * x + C;
      return numQ({
        text: `$y = ax^2 + bx + c$ parabolü $(-1, ${f(-1)})$, $(1, ${f(1)})$ ve $(2, ${f(2)})$ noktalarından geçiyor. Buna göre $c$ kaçtır?`,
        ans: C,
        positive: false,
        wrong: [A, B, A + C, f(2) - 4 * A, C + B],
        sol: [`$(1, ${f(1)})$: $a + b + c = ${f(1)}$`, `$(-1, ${f(-1)})$: $a - b + c = ${f(-1)}$`, `Farkın yarısı: $b = ${B}$; toplamın yarısı: $a + c = ${A + C}$`, `$(2, ${f(2)})$: $4a + 2b + c = ${f(2)}$, yani $4a + c = ${f(2) - 2 * B}$`, `Çıkar: $3a = ${f(2) - 2 * B - A - C}$, $a = ${A}$`, `$c = ${A + C} - ${par(A)} = ${C}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Parabol ile doğru
const parabolDogru: Lesson = {
  id: 'ayt-parabol-dogru',
  goal: 'Bir parabol ile bir doğrunun veya iki parabolün kesişim noktalarını bulabilir, Δ ile kesişme, teğet olma ve kesişmeme durumlarını ayırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir oyunda top parabol çizerek uçuyor, rampa ise düz bir doğru. Top rampaya çarpar mı, çarparsa nerede?\n\nÇarpma noktası iki grafiğin **ortak noktası**dır. Onu bulmak için iki denklemi birlikte çözersin.',
      viz: {
        t: 'plot',
        x: [-2, 5],
        y: [-3, 8],
        fns: [
          { f: (x) => x * x - 2 * x - 1, label: 'y = x² − 2x − 1', tone: 'acc' },
          { f: (x) => x + 3, label: 'y = x + 3', tone: 'info' },
        ],
      },
    },
    {
      k: 'explain',
      text: 'Ortak noktada iki grafiğin $y$ değeri aynıdır. Öyleyse iki ifadeyi eşitle:\n\n$$ax^2 + bx + c = mx + n$$\n\nHer şeyi bir yana topla. Çıkan ikinci derece denklemin kökleri, ortak noktaların $x$ değerleridir (**apsis**). $y$ değerini (**ordinat**) doğrudan bulursun.',
      rule: 'Ortak noktalar için denklemleri eşitle: $ax^2 + bx + c = mx + n$. Köklerin her biri bir ortak noktanın apsisidir.',
    },
    {
      k: 'example',
      text: '$y = x^2 - 2x - 1$ parabolü ile $y = x + 3$ doğrusunun ortak noktalarını bul.',
      viz: {
        t: 'plot',
        x: [-2, 5],
        y: [-3, 8],
        fns: [
          { f: (x) => x * x - 2 * x - 1, label: 'y = x² − 2x − 1', tone: 'acc' },
          { f: (x) => x + 3, label: 'y = x + 3', tone: 'info' },
        ],
        pts: [
          { x: -1, y: 2, label: '(−1, 2)', tone: 'warn' },
          { x: 4, y: 7, label: '(4, 7)', tone: 'warn' },
        ],
      },
      lines: [
        'Eşitle: $x^2 - 2x - 1 = x + 3$',
        'Bir yana topla: $x^2 - 3x - 4 = 0$',
        'Çarpanlara ayır: $(x - 4)(x + 1) = 0$, yani $x = 4$ veya $x = -1$',
        'Doğruya koy: $x = 4$ için $y = 7$; $x = -1$ için $y = 2$',
        'Ortak noktalar: $(4, 7)$ ve $(-1, 2)$',
      ],
    },
    {
      k: 'quiz',
      text: '$y = x^2$ parabolü ile $y = 2x + 3$ doğrusunun kesişim noktalarının apsisleri toplamı kaçtır?',
      options: ['$-2$', '$3$', '$2$', '$-3$', '$10$'],
      answer: 2,
      why: '$x^2 = 2x + 3$ ise $x^2 - 2x - 3 = 0$. Kökler toplamı $-\\frac{b}{a} = 2$ (kökler $3$ ve $-1$). $10$, ordinatlar toplamıdır: $9 + 1$.',
    },
    {
      k: 'explain',
      text: 'Eşitlemeden çıkan denklemin $\\Delta$ değeri, kaç ortak nokta olduğunu söyler.\n\n$\\Delta > 0$: doğru parabolü iki noktada keser. $\\Delta = 0$: tek ortak nokta vardır; doğru parabole **teğet**tir. $\\Delta < 0$: ortak nokta yoktur. Sürgüyle $n$ değerini değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: -3, max: 3, value: 1 },
        view: (n) => {
          const D = 4 + 4 * n;
          const s = D > 0 ? Math.sqrt(1 + n) : 0;
          return {
            t: 'plot',
            x: [-3, 4],
            y: [-4, 10],
            fns: [
              { f: (x) => x * x, label: 'y = x²', tone: 'acc' },
              { f: (x) => 2 * x + n, label: `y = 2x${n === 0 ? '' : n > 0 ? ` + ${n}` : ` − ${-n}`}`, tone: 'info' },
            ],
            pts: D > 0 ? [{ x: 1 - s, y: (1 - s) ** 2, tone: 'warn' }, { x: 1 + s, y: (1 + s) ** 2, tone: 'warn' }] : D === 0 ? [{ x: 1, y: 1, tone: 'ok' }] : [],
          };
        },
        caption: (n) => {
          const D = 4 + 4 * n;
          return `$x^2 = 2x ${sgn(n)}$ için $\\Delta = 4 + 4 \\cdot ${par(n)} = ${D}$: ${D > 0 ? 'iki ortak nokta.' : D === 0 ? 'doğru parabole $(1, 1)$ noktasında teğet.' : 'ortak nokta yok.'}`.replace('2x  ', '2x ');
        },
      },
      rule: 'Eşitlemeden çıkan denklemde $\\Delta > 0$: iki noktada keser; $\\Delta = 0$: teğettir; $\\Delta < 0$: kesişmez.',
    },
    {
      k: 'quiz',
      text: '$y = x^2 + 4$ parabolü ile $y = mx$ doğrusu birbirine teğettir. $m$ pozitif olduğuna göre $m$ kaçtır?',
      options: ['$2$', '$16$', '$8$', '$4$', '$-4$'],
      answer: 3,
      why: '$x^2 - mx + 4 = 0$ için teğetlik $\\Delta = m^2 - 16 = 0$ demektir. $m = \\pm 4$; pozitif olan $4$. $16$ diyen $m^2$ ile $m$\'yi karıştırmıştır.',
    },
    {
      k: 'explain',
      text: 'İki parabolün ortak noktaları da aynı yolla bulunur: denklemleri eşitle.\n\n$y = x^2 - 1$ ve $y = -x^2 + 2x + 3$ için $2x^2 - 2x - 4 = 0$, yani $x^2 - x - 2 = 0$. Kökler $2$ ve $-1$; ortak noktalar $(2, 3)$ ve $(-1, 0)$.',
      viz: {
        t: 'plot',
        x: [-3, 4],
        y: [-3, 6],
        fns: [
          { f: (x) => x * x - 1, label: 'y = x² − 1', tone: 'acc' },
          { f: (x) => -x * x + 2 * x + 3, label: 'y = −x² + 2x + 3', tone: 'info' },
        ],
        pts: [
          { x: 2, y: 3, label: '(2, 3)', tone: 'warn' },
          { x: -1, y: 0, label: '(−1, 0)', tone: 'warn' },
        ],
      },
      rule: 'İki eğrinin ortak noktaları, denklemleri eşitlenerek bulunur. Eşitlemeden çıkan denklemin kökleri ortak noktaların apsisleridir.',
    },
    {
      k: 'example',
      text: '$y = x^2 - 4x + 5$ parabolü ile $y = 2x + n$ doğrusu teğettir. $n$ kaçtır? Değme noktası nedir?',
      lines: [
        'Eşitle: $x^2 - 4x + 5 = 2x + n$',
        'Bir yana topla: $x^2 - 6x + 5 - n = 0$',
        'Teğet: $\\Delta = 36 - 4(5 - n) = 16 + 4n = 0$',
        '$n = -4$',
        'Çakışık kök: $x = \\frac{6}{2} = 3$; doğrudan $y = 6 - 4 = 2$',
        'Değme noktası: $(3, 2)$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\Delta$, eşitlemeden sonra çıkan denklemin diskriminantıdır; parabolün kendi diskriminantı değil. Önce her şeyi bir yana topla.\n\nİki parabolde $x^2$ terimleri birbirini götürebilir. O zaman denklem birinci derece olur ve en çok bir ortak nokta vardır; bu bir teğetlik değildir.',
    },
    {
      k: 'input',
      text: '$y = x^2 + 2x + 7$ parabolü ile $y = -2x + n$ doğrusu teğettir. $n$ kaçtır?',
      answer: 3,
      hints: ['Eşitle ve bir yana topla: $x^2 + 4x + 7 - n = 0$.', 'Teğetlik için $\\Delta = 16 - 4(7 - n) = 0$ olmalı.'],
      solution: '$x^2 + 4x + 7 - n = 0$ ve $\\Delta = 16 - 28 + 4n = 4n - 12 = 0$. Buradan $n = 3$. Değme noktası $x = -2$, $y = 7$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1070 dolayı',
      who: 'Ömer Hayyam',
      text: 'Şair olarak da tanınan Ömer Hayyam, Semerkant\'ta üçüncü derece denklemleri sınıflandırdı. Kökleri bir parabol ile bir çemberin kesişim noktası olarak buldu.\n\nBir denklemin kökünü iki grafiğin ortak noktası olarak görmek, bu dersin temel fikridir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Oyunlarda çarpışma denetimi böyle yapılır: topun parabol yolu ile duvarın veya zeminin doğrusu eşitlenir. $\\Delta < 0$ ise top hiç değmez.\n\nFar yansıtıcısında ışığın aynaya çarptığı nokta da bir doğru ile parabolün ortak noktasıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Ortak nokta için denklemleri eşitle, her şeyi bir yana topla.\n- $\\Delta > 0$: iki nokta; $\\Delta = 0$: teğet; $\\Delta < 0$: ortak nokta yok.\n- Apsisler toplamı ve çarpımı için kökleri bulmana gerek yok.\n\nKarıştırma: apsis $x$ değeridir, ordinat $y$ değeridir. Ordinatlar toplamını doğru denklemiyle bul.',
    },
  ],
  gens: [
    // the common points
    (r, lv) => {
      const [r1, r2] = twoInts(r, -5, 5);
      const S = r1 + r2;
      if (lv < 3) {
        const m = r.nz(-4, 4);
        const n = r.int(-6, 6);
        const b = m - S;
        const c = n + r1 * r2;
        const intro = `$y = ${poly([1, b, c])}$ parabolü ile $y = ${poly([m, n])}$ doğrusu $A$ ve $B$ noktalarında kesişiyor.`;
        const eqs = [`Eşitle: $${poly([1, b, c])} = ${poly([m, n])}$`, `Bir yana topla: $${poly([1, b - m, c - n])} = 0$`];
        if (lv === 1)
          return numQ({
            text: `${intro} $A$ ve $B$ noktalarının apsisleri toplamı kaçtır?`,
            ans: S,
            positive: false,
            wrong: [-S, -b, b, r1 * r2, m * S + 2 * n],
            sol: [...eqs, `Kökler toplamı: $-\\frac{${b - m}}{1} = ${S}$`],
          });
        const Y = m * S + 2 * n;
        return numQ({
          text: `${intro} $A$ ve $B$ noktalarının ordinatları toplamı kaçtır?`,
          ans: Y,
          positive: false,
          wrong: [S, m * S + n, -Y, Y + 2 * m, 2 * n],
          sol: [...eqs, `Apsisler toplamı: $x_1 + x_2 = ${S}$`, `Ordinatlar doğrudan: $y_1 + y_2 = ${m}(x_1 + x_2) + 2 \\cdot ${par(n)}$`, `$y_1 + y_2 = ${m * S} ${sgn(2 * n)} = ${Y}$`],
        });
      }
      const a2 = r.pick([1, -1, 2]);
      const b2 = r.int(-4, 4);
      const c2 = r.int(-5, 5);
      let d = r.pick([1, -1, 2, -2]);
      if (a2 + d === 0) d = -2 * d;
      const P2 = (x: number) => a2 * x * x + b2 * x + c2;
      const p1: number[] = [a2 + d, b2 - d * S, c2 + d * r1 * r2];
      const ans = P2(r1) + P2(r2);
      return numQ({
        text: `$y = ${poly(p1)}$ ve $y = ${poly([a2, b2, c2])}$ parabolleri $A$ ve $B$ noktalarında kesişiyor. $A$ ve $B$ noktalarının ordinatları toplamı kaçtır?`,
        ans,
        positive: false,
        wrong: [S, -ans, P2(r1) * P2(r2), ans + S, c2 + p1[2]],
        sol: [`Eşitle ve topla: $${poly([d, -d * S, d * r1 * r2])} = 0$`, `Sadeleştir: $${poly([1, -S, r1 * r2])} = 0$, kökler $${r1}$ ve $${r2}$`, `$x = ${r1}$ için $y = ${P2(r1)}$`, `$x = ${r2}$ için $y = ${P2(r2)}$`, `Toplam: $${ans}$`],
      });
    },
    // tangency
    (r, lv) => {
      if (lv === 1) {
        const s = r.int(1, 6);
        return numQ({
          text: `$y = x^2 + ${s * s}$ parabolü ile $y = mx$ doğrusu teğettir. $m$ pozitif olduğuna göre $m$ kaçtır?`,
          ans: 2 * s,
          wrong: [s, 4 * s * s, s * s, 4 * s],
          sol: [`Eşitle: $x^2 - mx + ${s * s} = 0$`, `Teğet: $\\Delta = m^2 - ${4 * s * s} = 0$`, `$m = \\pm ${2 * s}$; pozitif olan $${2 * s}$`],
        });
      }
      const b = r.int(-6, 6);
      const c = r.int(-5, 8);
      if (lv === 2) {
        const e = 2 * r.nz(-3, 3);
        const m = b - e;
        const n = c - (e * e) / 4;
        return numQ({
          text: `$y = ${poly([1, b, c])}$ parabolü ile $y = ${poly([m, 0])} + n$ doğrusu teğettir. Buna göre $n$ kaçtır?`.replace('y = 0 + n', 'y = n'),
          ans: n,
          positive: false,
          wrong: [c + (e * e) / 4, c - e * e, -n, c - b * b / 4, n + 1].filter((x) => Number.isInteger(x)),
          sol: [`Eşitle ve topla: $${poly([1, e, c])} - n = 0$`, `Teğet: $\\Delta = ${e * e} - 4(${c} - n) = 0$`.replace('(0 - n)', '(-n)'), `$${c} - n = ${(e * e) / 4}$`, `$n = ${n}$`],
        });
      }
      const m = r.nz(-4, 4);
      const s = r.int(1, 4);
      const n = c - s * s;
      const askSum = r.bool();
      const ans = askSum ? 2 * m : m * m - 4 * s * s;
      return numQ({
        text: `$y = x^2 + kx ${sgn(c)}$ parabolü ile $y = ${poly([m, n])}$ doğrusu teğettir. Buna göre $k$'nin alabileceği değerlerin ${askSum ? 'toplamı' : 'çarpımı'} kaçtır?`,
        ans,
        positive: false,
        wrong: askSum ? [m, -2 * m, 4 * s, m + 2 * s, 0] : [m * m + 4 * s * s, -ans, 4 * s * s, m * m, m * m - s * s],
        sol: [`Eşitle ve topla: $x^2 + (k ${sgn(-m)})x ${sgn(c - n)} = 0$`, `Teğet: $(k ${sgn(-m)})^2 - ${4 * s * s} = 0$`, `$k ${sgn(-m)} = \\pm ${2 * s}$`, `$k = ${m + 2 * s}$ veya $k = ${m - 2 * s}$`, `${askSum ? 'Toplam' : 'Çarpım'}: $${ans}$`],
      });
    },
    // a parameter range
    (r, lv) => {
      const b = r.int(-6, 6);
      const p = r.nz(-4, 4);
      const q = r.int(-6, 6);
      const e = b - p;
      const T = q + (e * e) / 4;
      const intro = `$y = x^2 ${sgn(b, 'x')} + m$ parabolü ile $y = ${poly([p, q])}$ doğrusu`.replace('x^2  + m', 'x^2 + m');
      const eq = [`Eşitle ve topla: $x^2 ${sgn(e, 'x')} + m ${sgn(-q)} = 0$`.replace('x^2  + m', 'x^2 + m'), `$\\Delta = ${e * e} - 4(m ${sgn(-q)})$`];
      if (lv === 1) {
        const ans = Math.floor(T) + 1;
        return numQ({
          text: `${intro} kesişmiyor. Buna göre $m$'nin alabileceği en küçük tam sayı değeri kaçtır?`,
          ans,
          positive: false,
          wrong: [Math.ceil(T) === T ? T : Math.floor(T), ans + 1, ans - 2, q - Math.floor((e * e) / 4) - 1],
          sol: [...eq, `Kesişmeme: $\\Delta < 0$ ise $m > ${tex(T)}$`, `En küçük tam sayı: $${ans}$`],
        });
      }
      if (lv === 2) {
        const ans = Math.ceil(T) - 1;
        return numQ({
          text: `${intro} iki farklı noktada kesişiyor. Buna göre $m$'nin alabileceği en büyük tam sayı değeri kaçtır?`,
          ans,
          positive: false,
          wrong: [Number.isInteger(T) ? T : Math.ceil(T), ans - 1, ans + 2, -ans],
          sol: [...eq, `İki nokta: $\\Delta > 0$ ise $m < ${tex(T)}$`, `En büyük tam sayı: $${ans}$`],
        });
      }
      const s = r.int(1, 4);
      const c = q + s * s;
      return numQ({
        text: `$y = x^2 + kx ${sgn(c)}$ parabolü ile $y = ${poly([p, q])}$ doğrusu kesişmiyor. Buna göre $k$'nin alabileceği kaç tam sayı değeri vardır?`,
        ans: 4 * s - 1,
        wrong: [4 * s + 1, 4 * s, 2 * s - 1, 2 * s + 1],
        sol: [`Eşitle ve topla: $x^2 + (k ${sgn(-p)})x + ${s * s} = 0$`, `Kesişmeme: $(k ${sgn(-p)})^2 - ${4 * s * s} < 0$`, `$-${2 * s} < k ${sgn(-p)} < ${2 * s}$`, `$${p - 2 * s} < k < ${p + 2 * s}$: arada $${4 * s - 1}$ tam sayı var.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- İşaret tablosu
const isaret: Lesson = {
  id: 'ayt-isaret',
  goal: 'Birinci ve ikinci derece ifadelerin ve çarpımlarının işaretini işaret tablosuyla bulabilir, çift katlı kökün etkisini bilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$x^2 - x - 6$ ifadesi hangi $x$ değerlerinde pozitiftir? Her sayıyı tek tek deneyemezsin.\n\nAma ifade yalnız sıfır olduğu yerlerde işaret değiştirebilir. Kökleri bulursan sayı doğrusu parçalara ayrılır; her parçada tek bir sayı denemek yeter.',
      viz: { t: 'numline', min: -5, max: 6, marks: [{ x: -2, label: '−2', tone: 'warn' }, { x: 3, label: '3', tone: 'warn' }] },
    },
    {
      k: 'explain',
      text: '$ax + b$ ifadesi $x = -\\frac{b}{a}$ noktasında sıfır olur. Grafiği bir doğrudur; ekseni bir kez keser.\n\nKökün sağında işaret $a$ ile aynı, solunda $a$\'nın tersidir. Örnek: $2x - 4$ ifadesi $x > 2$ iken pozitif, $x < 2$ iken negatiftir.',
      viz: { t: 'plot', x: [-1, 5], y: [-5, 6], fns: [{ f: (x) => 2 * x - 4, label: 'y = 2x − 4', tone: 'acc' }], pts: [{ x: 2, y: 0, label: '2', tone: 'warn' }] },
      rule: '$ax + b$ ifadesi kökün ($x = -\\frac{b}{a}$) sağında $a$ ile aynı, solunda ters işaretlidir.',
    },
    {
      k: 'quiz',
      text: '$-3x + 6$ ifadesi hangi $x$ değerleri için pozitiftir?',
      options: ['$x > 2$', '$x < 2$', '$x > -2$', '$x < -2$', '$x > 6$'],
      answer: 1,
      why: 'Kök $x = 2$. $a = -3$ negatif: kökün sağında ifade negatif, solunda pozitiftir. $x > 2$ diyen $a$\'nın işaretini unutmuştur.',
    },
    {
      k: 'explain',
      text: '$\\Delta > 0$ ise $ax^2 + bx + c$ iki kökte sıfır olur. Grafik bir paraboldür: $a > 0$ ise kollar yukarı bakar.\n\nKöklerin dışında grafik eksenin üstündedir: işaret $a$ ile aynı. Kökler arasında eksenin altındadır: işaret $a$\'nın tersi.',
      viz: { t: 'plot', x: [-4, 5], y: [-8, 8], fns: [{ f: (x) => x * x - x - 6, label: 'y = x² − x − 6', tone: 'acc' }], area: { f: (x) => x * x - x - 6, from: -2, to: 3, tone: 'err' } },
      rule: '$\\Delta > 0$ ise $ax^2 + bx + c$ köklerin dışında $a$ ile aynı, kökler arasında $a$ ile ters işaretlidir.',
    },
    {
      k: 'explain',
      text: 'Çarpımda her çarpanın işaretini ayrı bul, sonra çarp. Bu tabloya **işaret tablosu** denir.\n\n$(x + 2)(x - 3)$ için: iki çarpan da negatifse çarpım pozitif, biri negatifse çarpım negatiftir. Kural buradan gelir.',
      viz: {
        t: 'table',
        head: ['', '$x < -2$', '$-2 < x < 3$', '$x > 3$'],
        rows: [
          ['$x + 2$', '$-$', '$+$', '$+$'],
          ['$x - 3$', '$-$', '$-$', '$+$'],
          ['çarpım', '$+$', '$-$', '$+$'],
        ],
      },
      rule: 'Çarpım ve bölümün işareti, çarpanların işaretlerinin çarpımıdır.',
    },
    {
      k: 'quiz',
      text: '$(x - 1)(x + 4)$ ifadesi hangi aralıkta negatiftir?',
      options: ['$(-\\infty, -4)$', '$(-4, 1)$', '$(1, \\infty)$', '$(-1, 4)$', '$(-\\infty, -4) \\cup (1, \\infty)$'],
      answer: 1,
      why: 'Kökler $-4$ ve $1$. Baş katsayı pozitif: kökler arasında ifade negatiftir. $(-1, 4)$ yanıtı köklerin işaretini ters almaktan çıkar.',
    },
    {
      k: 'explain',
      text: '$\\Delta = 0$ ise ifade $a(x - r)^2$ olur. $(x - r)^2$ hiç negatif olmaz: işaret her yerde $a$ ile aynıdır, yalnız $x = r$ iken $0$ olur.\n\n$\\Delta < 0$ ise ifade hiç sıfır olmaz. Grafik ekseni kesmez; işaret her yerde $a$ ile aynıdır.',
      viz: {
        t: 'plot',
        x: [-2, 5],
        y: [-1, 7],
        fns: [
          { f: (x) => (x - 2) ** 2, label: 'Δ = 0: (x − 2)²', tone: 'warn' },
          { f: (x) => x * x - 2 * x + 3, label: 'Δ < 0: x² − 2x + 3', tone: 'info' },
        ],
      },
      rule: '$\\Delta \\le 0$ ise $ax^2 + bx + c$ her yerde $a$ ile aynı işaretlidir ($\\Delta = 0$ ise kökte $0$ olur).',
    },
    {
      k: 'explain',
      text: 'Bir kök kaç kez çarpan olarak geçiyorsa o kadar **katlı**dır. Sürgüyle $(x - 1)^n (x + 2)$ ifadesindeki $n$ değerini değiştir.\n\nTek katlı kökte işaret değişir. **Çift katlı** kökte değişmez, çünkü $(x - 1)^n$ çift kuvvette iki yanda da pozitiftir.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 4, value: 2 },
        view: (n) => ({
          t: 'table',
          head: ['', '$x < -2$', '$-2 < x < 1$', '$x > 1$'],
          rows: [
            ['$x + 2$', '$-$', '$+$', '$+$'],
            [`$(x - 1)^{${n}}$`, n % 2 ? '$-$' : '$+$', n % 2 ? '$-$' : '$+$', '$+$'],
            ['çarpım', n % 2 ? '$+$' : '$-$', n % 2 ? '$-$' : '$+$', '$+$'],
          ],
        }),
        caption: (n) => (n % 2 ? `$n = ${n}$ tek: $x = 1$ noktasında işaret değişti.` : `$n = ${n}$ çift: $x = 1$ noktasında işaret değişmedi.`),
      },
      rule: 'Tek katlı kökte işaret değişir; çift katlı kökte işaret değişmez.',
    },
    {
      k: 'example',
      text: '$f(x) = (x + 1)(x - 2)^2(3 - x)$ ifadesinin işaret tablosunu yap.',
      viz: {
        t: 'table',
        head: ['$x$', '$(-\\infty, -1)$', '$(-1, 2)$', '$(2, 3)$', '$(3, \\infty)$'],
        rows: [['$f(x)$', '$-$', '$+$', '$+$', '$-$']],
      },
      lines: [
        'Kökler: $-1$, $2$ (çift katlı) ve $3$.',
        'En sağdaki işaret: baş terimler $x \\cdot x^2 \\cdot (-x) = -x^4$, yani $-$.',
        '$(3, \\infty)$: $-$. $3$ tek katlı; işaret değişir.',
        '$(2, 3)$: $+$. $2$ çift katlı; işaret değişmez.',
        '$(-1, 2)$: $+$. $-1$ tek katlı; işaret değişir: $(-\\infty, -1)$ aralığında $-$.',
        'Denetim: $x = 0$ için $1 \\cdot 4 \\cdot 3 = 12 > 0$. Doğru.',
      ],
    },
    {
      k: 'input',
      text: '$(x + 3)(x - 4)$ ifadesini negatif yapan kaç tam sayı vardır?',
      answer: 6,
      hints: ['Kökler $-3$ ve $4$. Baş katsayı pozitif.', 'İfade kökler arasında negatiftir: $-3 < x < 4$. Uçlar dahil değil.'],
      solution: 'İfade $-3 < x < 4$ iken negatiftir. Bu aralıktaki tam sayılar $-2, -1, 0, 1, 2, 3$: toplam $6$ tane.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1637',
      who: 'René Descartes',
      text: 'Descartes, 1637\'de yayımlanan La Géométrie kitabında bir kural verdi: polinomun katsayılarında işaret kaç kez değişiyorsa, pozitif kök sayısı en çok o kadardır.\n\nKökleri bulmadan yalnız işaretlere bakarak bilgi edinmek, bu derste yaptığın işin aynısıdır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Kâr fonksiyonunun işaret tablosu, hangi üretim miktarlarında kâr, hangilerinde zarar edildiğini gösterir.\n\nFizikte hız pozitifken cisim ileri, negatifken geri gider. Hız fonksiyonunun işaret tablosu hareketin yönünü söyler.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İşaret yalnız köklerde değişebilir; her aralıkta bir sayı dene.\n- $\\Delta > 0$: köklerin dışında $a$ ile aynı, arasında ters işaret.\n- Tek katlı kökte işaret değişir, çift katlı kökte değişmez.\n\nKarıştırma: $(3 - x)$ çarpanının baş katsayısı negatiftir; en sağdaki işareti bulurken bunu say.',
    },
  ],
  gens: [
    // the solution set from a sign table
    (r, lv) => {
      const op = r.pick(OPS);
      let f: (x: number) => number;
      let crit: number[];
      let expr: string;
      let simple: ((x: number) => number) | null = null;
      if (lv === 1) {
        const [a, b] = twoInts(r, -6, 6);
        f = (x) => (x - a) * (x - b);
        crit = [a, b];
        expr = `${fac(a)}${fac(b)}`;
      } else {
        const xs = r.shuffle([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]).slice(0, 3).sort((p, q) => p - q);
        const [p, q, s] = lv === 2 ? xs : r.shuffle(xs);
        if (lv === 2) {
          f = (x) => (x - p) * (x - q) * (s - x);
          expr = `${fac(p)}${fac(q)}(${s} - x)`;
        } else {
          // p is a double root
          f = (x) => (x - p) ** 2 * (x - q) * (s - x);
          simple = (x) => (x - p) * (x - q) * (s - x);
          expr = `${fac(p)}^2${fac(q)}(${s} - x)`;
        }
        crit = xs;
      }
      const right = `$${setTex(test(f, op), crit)}$`;
      const c = [...crit].sort((p, q) => p - q);
      const cands = [
        ...OPS.filter((o) => o !== op).map((o) => `$${setTex(test(f, o), crit)}$`),
        simple ? `$${setTex(test(simple, op), crit)}$` : null,
        `$${setTex(test((x) => f(-x), op), crit.map((x) => -x))}$`,
        `$(${c[0]}, ${c[c.length - 1]})$`,
        `$(-\\infty, ${c[0]}) \\cup (${c[c.length - 1]}, \\infty)$`,
        `$[${c[0]}, ${c[1]}]$`,
        ...fallback(crit),
      ];
      return mcq({
        text: `$f(x) = ${expr}$ olduğuna göre $f(x) ${op} 0$ koşulunu sağlayan $x$ değerlerinin kümesi hangisidir?`,
        right,
        wrong: others(right, cands),
        sol: [`Kökler: ${c.map((x) => `$${x}$`).join(', ')}${simple ? ' (ilki çift katlı)' : ''}`, signLine(f, crit), op === '\\ge' || op === '\\le' ? 'Eşitlik olduğu için kökler de kümeye girer.' : 'Eşitlik yok; kökler kümeye girmez.', `Yanıt: ${right}`],
      });
    },
    // how many whole numbers?
    (r, lv) => {
      if (lv === 1) {
        const [a, b] = twoInts(r, -7, 7);
        const strict = r.bool();
        const ok = (x: number) => (strict ? (x - a) * (x - b) < 0 : (x - a) * (x - b) <= 0);
        const ans = countInts(ok);
        return numQ({
          text: `$${fac(a)}${fac(b)} ${strict ? '<' : '\\le'} 0$ koşulunu sağlayan kaç tam sayı vardır?`,
          ans,
          wrong: [strict ? ans + 2 : ans - 2, ans + 1, b - a, ans - 1],
          sol: [`Kökler $${a}$ ve $${b}$; baş katsayı pozitif.`, `İfade kökler arasında negatif: $${a} ${strict ? '<' : '\\le'} x ${strict ? '<' : '\\le'} ${b}$`, `Tam sayı sayısı: $${ans}$`],
        });
      }
      if (lv === 2) {
        const [a, b] = twoInts(r, -7, 7);
        const ok = (x: number) => (x - a) * (b - x) >= 0;
        const ans = countInts(ok);
        return numQ({
          text: `$${fac(a)}(${b} - x) \\ge 0$ koşulunu sağlayan kaç tam sayı vardır?`,
          ans,
          wrong: [ans - 2, ans - 1, ans + 1, b - a - 1],
          sol: [`Kökler $${a}$ ve $${b}$. $(${b} - x)$ çarpanı yüzünden baş katsayı negatif.`, `En sağda işaret $-$; kökler arasında $+$.`, `$${a} \\le x \\le ${b}$: $${ans}$ tam sayı.`],
        });
      }
      const [a, b] = twoInts(r, -5, 5);
      let c = r.int(-8, 8);
      while (c === a || c === b) c = r.int(-8, 8);
      const ok = (x: number) => (x - a) * (x - b) * (x - c) ** 2 <= 0;
      const ans = countInts(ok);
      const inside = c > a && c < b;
      return numQ({
        text: `$(${poly([1, -(a + b), a * b])})${fac(c)}^2 \\le 0$ koşulunu sağlayan kaç tam sayı vardır?`,
        ans,
        wrong: [inside ? ans + 1 : ans - 1, ans - 2, b - a - 1, ans + 2],
        sol: [`Çarpanlara ayır: $${fac(a)}${fac(b)}${fac(c)}^2 \\le 0$`, `$${fac(c)}^2 \\ge 0$; işareti değiştirmez, yalnız $x = ${c}$ iken ifadeyi $0$ yapar.`, `$${fac(a)}${fac(b)} \\le 0$ için $${a} \\le x \\le ${b}$: $${b - a + 1}$ tam sayı.`, inside ? `$${c}$ zaten bu aralıkta.` : `$x = ${c}$ de çözümdür: $1$ tam sayı daha.`, `Toplam: $${ans}$`],
        hint: 'Kare çarpanı unutma: sıfır olduğu nokta da $\\le 0$ koşulunu sağlar.',
      });
    },
    // the sign is the same for every x
    (r, lv) => {
      if (lv === 1) {
        const s = r.int(2, 6);
        if (r.bool())
          return numQ({
            text: `$x^2 - 2mx + ${s * s} > 0$ eşitsizliği her $x$ gerçek sayısı için sağlanıyor. Buna göre $m$'nin alabileceği kaç tam sayı değeri vardır?`,
            ans: 2 * s - 1,
            wrong: [2 * s + 1, 2 * s, s, s - 1],
            sol: ['Baş katsayı pozitif; her $x$ için pozitif olması için $\\Delta < 0$ gerekir.', `$\\Delta = 4m^2 - ${4 * s * s} < 0$ ise $m^2 < ${s * s}$`, `$-${s} < m < ${s}$: $${2 * s - 1}$ tam sayı.`],
          });
        return numQ({
          text: `$x^2 + mx + ${s * s} > 0$ eşitsizliği her $x$ gerçek sayısı için sağlanıyor. Buna göre $m$'nin alabileceği kaç tam sayı değeri vardır?`,
          ans: 4 * s - 1,
          wrong: [4 * s + 1, 2 * s - 1, 4 * s, 2 * s + 1],
          sol: ['Baş katsayı pozitif; her $x$ için pozitif olması için $\\Delta < 0$ gerekir.', `$\\Delta = m^2 - ${4 * s * s} < 0$ ise $m^2 < ${4 * s * s}$`, `$-${2 * s} < m < ${2 * s}$: $${4 * s - 1}$ tam sayı.`],
        });
      }
      if (lv === 2) {
        const k = r.int(1, 6);
        return numQ({
          text: `$mx^2 - ${2 * k}x + m < 0$ eşitsizliği her $x$ gerçek sayısı için sağlanıyor. Buna göre $m$'nin alabileceği en büyük tam sayı değeri kaçtır?`,
          ans: -k - 1,
          positive: false,
          wrong: [-k, k + 1, k, -1],
          sol: ['Her $x$ için negatif: kollar aşağı ($m < 0$) ve $\\Delta < 0$.', `$\\Delta = ${4 * k * k} - 4m^2 < 0$ ise $m^2 > ${k * k}$`, `$m < 0$ ile birlikte: $m < -${k}$`, `En büyük tam sayı: $${-k - 1}$`],
        });
      }
      const p = r.int(-3, 3);
      const q = r.int(2, 7);
      const lead = p === 0 ? 'm' : `(m ${sgn(-p)})`;
      return numQ({
        text: `$${lead}x^2 - 2${lead}x + ${q} > 0$ eşitsizliği her $x$ gerçek sayısı için sağlanıyor. Buna göre $m$'nin alabileceği kaç tam sayı değeri vardır?`,
        ans: q,
        wrong: [q - 1, q + 1, 2 * q, q - 2],
        sol: [`$t = ${lead}$ olsun: $tx^2 - 2tx + ${q} > 0$`, `$t = 0$ ise ifade $${q} > 0$: her $x$ için doğru. $m = ${p}$ çözümdür.`, `$t > 0$ ve $\\Delta = 4t^2 - ${4 * q}t < 0$ ise $0 < t < ${q}$`, `$t < 0$ olamaz: kollar aşağı bakar.`, `$0 \\le t < ${q}$, yani $${p} \\le m < ${p + q}$: $${q}$ tam sayı.`],
        hint: 'Baş katsayının sıfır olduğu durumu ayrıca dene.',
      });
    },
  ],
};

// ---------------------------------------------------------------- İkinci dereceden eşitsizlikler
/** (x - a) / (x - b), undefined at x = b */
const ratio = (a: number, b: number) => (x: number): number => (x === b ? NaN : (x - a) / (x - b));

const ikinciEsitsizlik: Lesson = {
  id: 'ayt-ikinci-esitsizlik',
  goal: 'İkinci dereceden, çarpım ve bölüm biçimindeki eşitsizlikleri işaret tablosuyla çözebilir, çözüm kümesini sayı doğrusunda gösterebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir atölyenin günlük kârı $K(x) = -x^2 + 12x - 20$ bin TL; $x$ üretilen ürün sayısı (yüz adet).\n\nHangi üretim miktarlarında kâr edilir? Bu, $-x^2 + 12x - 20 > 0$ eşitsizliğinin sorusudur. Grafikte yeşil bölge yanıttır: $2 < x < 10$.',
      viz: { t: 'plot', x: [0, 12], y: [-22, 18], fns: [{ f: (x) => -x * x + 12 * x - 20, label: 'K(x)', tone: 'acc' }], area: { f: (x) => -x * x + 12 * x - 20, from: 2, to: 10, tone: 'ok' } },
    },
    {
      k: 'explain',
      text: 'Bir eşitsizliği çözmek için:\n\n- Her şeyi bir yana topla; öbür yan $0$ kalsın.\n- Kökleri bul ve işaret tablosunu yap.\n- İstenen işaretteki aralıkları seç. $\\ge$ veya $\\le$ varsa kökler de çözüme girer.',
      rule: 'Eşitsizlikte her şeyi bir yana topla, işaret tablosu yap, istenen işaretli aralıkları seç. $\\ge$, $\\le$ ise kökler dahil.',
    },
    {
      k: 'example',
      text: '$x^2 - x - 6 \\le 0$ eşitsizliğini çöz.',
      viz: setLine((x) => x * x - x - 6 <= 0, [-2, 3], -5, 6),
      lines: [
        'Kökler: $(x - 3)(x + 2) = 0$, yani $x = -2$ ve $x = 3$',
        'Baş katsayı pozitif: kökler arasında ifade negatif.',
        '$\\le 0$ istendiği için kökler arasını ve kökleri al.',
        'Çözüm kümesi: $[-2, 3]$',
      ],
    },
    {
      k: 'quiz',
      text: '$x^2 > 9$ eşitsizliğinin çözüm kümesi hangisidir?',
      options: ['$(3, \\infty)$', '$(-3, 3)$', '$(-\\infty, -3) \\cup (3, \\infty)$', '$[-3, 3]$', '$\\mathbb{R} - \\{3\\}$'],
      answer: 2,
      why: '$x^2 - 9 > 0$, yani $(x - 3)(x + 3) > 0$. Köklerin dışında pozitif. $(3, \\infty)$ diyen, $(-4)^2 = 16 > 9$ olduğunu unutmuştur.',
    },
    {
      k: 'explain',
      text: '$\\frac{A}{B}$ ile $A \\cdot B$ her zaman aynı işaretlidir. Bu yüzden bölümün işaret tablosu çarpımınki gibi yapılır.\n\nTek fark: paydayı sıfır yapan değerde ifade tanımsızdır. O değer $\\ge$ ya da $\\le$ olsa bile çözüme **girmez**.',
      rule: 'Bölüm eşitsizliğinde işaret tablosu çarpımdaki gibidir. Paydayı sıfır yapan değer hiçbir zaman çözüme girmez.',
    },
    {
      k: 'example',
      text: '$\\frac{(x - 1)(x + 2)}{x - 3} \\le 0$ eşitsizliğini çöz.',
      viz: setLine(test((x) => (x === 3 ? NaN : ((x - 1) * (x + 2)) / (x - 3)), '\\le'), [-2, 1, 3], -5, 6),
      lines: [
        'Pay kökleri: $1$ ve $-2$. Payda kökü: $3$.',
        'En sağda ($x > 3$) işaret $+$; her tek katlı kökte değişir.',
        'İşaretler: $(-\\infty, -2)$: $-$, $(-2, 1)$: $+$, $(1, 3)$: $-$, $(3, \\infty)$: $+$',
        'Negatif aralıkları ve pay köklerini al; $3$ hariç.',
        'Çözüm kümesi: $(-\\infty, -2] \\cup [1, 3)$',
      ],
    },
    {
      k: 'quiz',
      text: '$\\frac{x + 4}{x - 2} < 0$ eşitsizliğinin çözüm kümesi hangisidir?',
      options: ['$[-4, 2)$', '$(-4, 2]$', '$(-\\infty, -4) \\cup (2, \\infty)$', '$(-4, 2)$', '$(-2, 4)$'],
      answer: 3,
      why: 'Kritik noktalar $-4$ ve $2$. Aralarında pay pozitif, payda negatif: bölüm negatif. Eşitlik yok, $-4$ girmez; $2$ ise hiçbir zaman girmez.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'İşareti belli olmayan bir ifadeyle iki yanı çarpma. $\\frac{x + 1}{x - 2} \\ge 1$ için $x + 1 \\ge x - 2$ yazmak yanlıştır; $x - 2$ negatif olabilir.\n\nDoğru yol: $1$ çıkar. $\\frac{x + 1}{x - 2} - 1 = \\frac{3}{x - 2} \\ge 0$ ise $x > 2$.',
    },
    {
      k: 'explain',
      text: 'Sürgüyle $x^2 - 4x + c \\le 0$ eşitsizliğindeki $c$ değerini değiştir. $\\Delta = 16 - 4c$.\n\n$\\Delta > 0$ iken çözüm iki kök arasıdır. $\\Delta = 0$ iken tek bir sayıdır. $\\Delta < 0$ iken çözüm yoktur, çünkü ifade hep pozitiftir.',
      viz: {
        t: 'dyn',
        param: { label: 'c', min: 0, max: 6, value: 3 },
        view: (c) => {
          const D = 16 - 4 * c;
          const s = D > 0 ? Math.sqrt(4 - c) : 0;
          return { t: 'numline', min: -1, max: 5, marks: D >= 0 ? [{ x: 2 - s, tone: 'ok' as const }, { x: 2 + s, tone: 'ok' as const }] : [], ranges: D > 0 ? [{ from: 2 - s, to: 2 + s, tone: 'ok' as const }] : [] };
        },
        caption: (c) => {
          const D = 16 - 4 * c;
          if (D > 0) return `$\\Delta = ${D} > 0$: çözüm $[2 - ${sqrtTex(4 - c)}, 2 + ${sqrtTex(4 - c)}]$`;
          if (D === 0) return '$\\Delta = 0$: çözüm yalnız $\\{2\\}$';
          return `$\\Delta = ${D} < 0$: çözüm kümesi boş, $\\emptyset$`;
        },
      },
    },
    {
      k: 'input',
      text: '$\\frac{x - 5}{x + 3} \\le 0$ eşitsizliğini sağlayan kaç tam sayı vardır?',
      answer: 8,
      hints: ['Kritik noktalar $-3$ ve $5$. Aralarında bölüm negatiftir.', '$5$ çözüme girer (pay sıfır); $-3$ girmez (payda sıfır).'],
      solution: 'Çözüm kümesi $(-3, 5]$. Tam sayılar: $-2, -1, 0, 1, 2, 3, 4, 5$. Toplam $8$ tane.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1631',
      who: 'Thomas Harriot',
      text: 'Bugün kullandığımız $<$ ve $>$ işaretleri, Harriot\'ın ölümünden sonra 1631\'de İngiltere\'de basılan kitabında yer aldı.\n\nO zamana kadar "küçüktür" ve "büyüktür" sözle yazılıyordu. Kısa işaretler, eşitsizliklerle işlem yapmayı kolaylaştırdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bir aracın durma mesafesi hızın ikinci dereceden bir fonksiyonudur. "Durma mesafesi 50 metreyi geçmesin" koşulu bir ikinci derece eşitsizliktir; çözümü güvenli hız aralığını verir.\n\nİşletmeler de kârın pozitif olduğu üretim aralığını böyle bulur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Her şeyi bir yana topla, işaret tablosu yap, istenen aralıkları seç.\n- $\\ge$, $\\le$ ise pay kökleri dahil; payda kökleri hiçbir zaman dahil değil.\n- İşareti bilinmeyen ifadeyle iki yanı çarpma.\n\nKarıştırma: $x^2 > 9$ çözümü $x > 3$ değildir; $x < -3$ de çözümdür.',
    },
  ],
  gens: [
    // a quadratic inequality
    (r, lv) => {
      const op = r.pick(OPS);
      if (lv === 3) {
        const h = r.int(-5, 5);
        const e = r.bool() ? 0 : r.int(1, 5);
        const f = (x: number) => (x - h) ** 2 + e;
        const right = `$${setTex(test(f, op), [h])}$`;
        return mcq({
          text: `$${poly([1, -2 * h, h * h + e])} ${op} 0$ eşitsizliğinin çözüm kümesi hangisidir?`,
          right,
          wrong: others(right, ['$\\mathbb{R}$', '$\\emptyset$', `$\\{${h}\\}$`, `$\\mathbb{R} - \\{${h}\\}$`, `$(${h}, \\infty)$`, `$(-\\infty, ${h})$`]),
          sol: [`$\\Delta = ${4 * h * h} - ${4 * (h * h + e)} = ${-4 * e}$`, e === 0 ? `İfade $${fac(h)}^2$: her yerde $\\ge 0$, yalnız $x = ${h}$ iken $0$.` : 'Baş katsayı pozitif ve $\\Delta < 0$: ifade her yerde pozitif.', `Çözüm kümesi: ${right}`],
        });
      }
      const [a, b] = twoInts(r, -6, 6);
      const f = (x: number) => (x - a) * (x - b);
      let text: string;
      let first: string;
      let g = f;
      if (lv === 1) {
        text = `$${poly([1, -(a + b), a * b])} ${op} 0$`;
        first = `Kökler: $${fac(a)}${fac(b)} = 0$, yani $${a}$ ve $${b}$`;
      } else if (r.bool()) {
        g = (x) => -f(x);
        text = `$${poly([-1, a + b, -a * b])} ${op} 0$`;
        first = `Baş katsayı negatif; kökler $${a}$ ve $${b}$. Kökler arasında ifade pozitif.`;
      } else {
        text = `$x^2 ${op} ${poly([a + b, -a * b])}$`;
        first = `Bir yana topla: $${poly([1, -(a + b), a * b])} ${op} 0$; kökler $${a}$ ve $${b}$`;
      }
      const right = `$${setTex(test(g, op), [a, b])}$`;
      return mcq({
        text: `${text} eşitsizliğinin çözüm kümesi hangisidir?`,
        right,
        wrong: others(right, [...OPS.filter((o) => o !== op).map((o) => `$${setTex(test(g, o), [a, b])}$`), `$${setTex(test((x) => g(-x), op), [-a, -b])}$`, ...fallback([a, b])]),
        sol: [first, signLine(g, [a, b]), `Çözüm kümesi: ${right}`],
      });
    },
    // a quotient
    (r, lv) => {
      const op = r.pick(OPS);
      if (lv === 3) {
        const [a, b] = twoInts(r, -5, 5);
        const op3 = r.pick(['\\ge', '\\le'] as Op[]);
        const g = (x: number) => ratio(a, b)(x) - 2;
        const crit = [b, 2 * b - a];
        const right = `$${setTex(test(g, op3), crit)}$`;
        return mcq({
          text: `$\\frac{${poly([1, -a])}}{${poly([1, -b])}} ${op3} 2$ eşitsizliğinin çözüm kümesi hangisidir?`,
          right,
          wrong: others(right, [
            `$${setTex(test((x) => -x + 2 * b - a, op3), [2 * b - a])}$`,
            `$${setTex(test((x) => (-x + 2 * b - a) * (x - b), op3), crit)}$`,
            `$${setTex(test(g, op3 === '\\ge' ? '\\le' : '\\ge'), crit)}$`,
            `$${setTex(test(g, op3 === '\\ge' ? '>' : '<'), crit)}$`,
            ...fallback(crit),
          ]),
          sol: [`İki yandan $2$ çıkar: $\\frac{${poly([1, -a])} - 2${fac(b)}}{${poly([1, -b])}} ${op3} 0$`, `Pay: $${poly([-1, 2 * b - a])}$; kritik noktalar $${2 * b - a}$ ve $${b}$`, signLine(g, crit), `$${b}$ paydayı sıfır yapar; çözüme girmez.`, `Çözüm kümesi: ${right}`],
          hint: 'Paydayla çarpma; önce $2$\'yi sol yana al.',
        });
      }
      let f: (x: number) => number;
      let crit: number[];
      let expr: string;
      let prod: (x: number) => number;
      let pole: number;
      if (lv === 1) {
        const [a, b] = r.bool() ? twoInts(r, -6, 6) : twoInts(r, -6, 6).reverse();
        f = ratio(a, b);
        prod = (x) => (x - a) * (x - b);
        crit = [a, b];
        pole = b;
        expr = `\\frac{${poly([1, -a])}}{${poly([1, -b])}}`;
      } else {
        const xs = r.shuffle([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 3);
        const [a, b, c] = xs;
        f = (x) => (x === c ? NaN : ((x - a) * (x - b)) / (x - c));
        prod = (x) => (x - a) * (x - b) * (x - c);
        crit = xs;
        pole = c;
        expr = `\\frac{${fac(a)}${fac(b)}}{${poly([1, -c])}}`;
      }
      const right = `$${setTex(test(f, op), crit)}$`;
      return mcq({
        text: `$${expr} ${op} 0$ eşitsizliğinin çözüm kümesi hangisidir?`,
        right,
        wrong: others(right, [`$${setTex(test(prod, op), crit)}$`, ...OPS.filter((o) => o !== op).map((o) => `$${setTex(test(f, o), crit)}$`), `$${setTex(test((x) => -prod(x), op), crit)}$`, ...fallback(crit)]),
        sol: [`Kritik noktalar: ${[...crit].sort((p, q) => p - q).map((x) => `$${x}$`).join(', ')}; payda kökü $${pole}$`, signLine(f, crit), `$${pole}$ paydayı sıfır yapar; çözüme girmez.`, `Çözüm kümesi: ${right}`],
      });
    },
    // whole-number solutions
    (r, lv) => {
      if (lv === 1) {
        const [a, b] = twoInts(r, -6, 7);
        const strict = r.bool();
        const ok = test((x) => (x - a) * (x - b), strict ? '<' : '\\le');
        const ans = countInts(ok);
        return numQ({
          text: `$${poly([1, -(a + b), a * b])} ${strict ? '<' : '\\le'} 0$ eşitsizliğini sağlayan kaç tam sayı vardır?`,
          ans,
          wrong: [strict ? ans + 2 : ans - 2, ans + 1, ans - 1, b - a],
          sol: [`Kökler: $${a}$ ve $${b}$`, `Çözüm: $${setTex(ok, [a, b])}$`, `Tam sayı sayısı: $${ans}$`],
        });
      }
      if (lv === 2) {
        const [a, b] = r.bool() ? twoInts(r, -6, 6) : twoInts(r, -6, 6).reverse();
        const ok = test(ratio(a, b), '\\le');
        const ans = countInts(ok);
        return numQ({
          text: `$\\frac{${poly([1, -a])}}{${poly([1, -b])}} \\le 0$ eşitsizliğini sağlayan kaç tam sayı vardır?`,
          ans,
          wrong: [ans + 1, ans - 1, Math.abs(a - b), ans + 2],
          sol: [`Kritik noktalar $${a}$ ve $${b}$; aralarında bölüm negatif.`, `$${a}$ dahil, $${b}$ hariç (payda).`, `Çözüm: $${setTex(ok, [a, b])}$`, `Tam sayı sayısı: $${ans}$`],
        });
      }
      const p = r.int(2, 5);
      const c = r.nz(-p + 1, p - 1);
      const f = (x: number) => (x === c ? NaN : (x * x - p * p) / (x - c) ** 2);
      const ok = test(f, '\\le');
      let ans = 0;
      for (let x = -20; x <= 20; x++) if (ok(x)) ans += x;
      return numQ({
        text: `$\\frac{x^2 - ${p * p}}{${poly([1, -2 * c, c * c])}} \\le 0$ eşitsizliğini sağlayan tam sayıların toplamı kaçtır?`,
        ans,
        positive: false,
        wrong: [0, c, -2 * c, 2 * p, ans + 1],
        sol: [`Payda $${fac(c)}^2$: işaret değiştirmez, $x = ${c}$ iken tanımsız.`, `Pay: $x^2 - ${p * p} \\le 0$ ise $-${p} \\le x \\le ${p}$`, `$-${p}$ ile $${p}$ arasındaki tam sayıların toplamı $0$.`, `$${c}$ çözüm değil; toplamdan çıkar: $0 - ${par(c)} = ${ans}$`],
        hint: 'Paydayı sıfır yapan değeri unutma.',
      });
    },
  ],
};

// ---------------------------------------------------------------- Eşitsizlik sistemleri
const esitsizlikSistemi: Lesson = {
  id: 'ayt-esitsizlik-sistemi',
  goal: 'Birden çok eşitsizliğin ortak çözümünü bulabilir, ikinci derece denklemin köklerinin varlığı ve işaretleri için koşul yazabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir sayı iki koşulu birden sağlamalı: $x^2 < 16$ **ve** $x > 1$. Her koşulun çözümü sayı doğrusunda bir bölgedir.\n\nİstenen sayılar iki bölgenin üst üste geldiği yerdedir: $1 < x < 4$.',
      viz: {
        t: 'numline',
        min: -6,
        max: 6,
        ranges: [
          { from: -4, to: 4, openFrom: true, openTo: true, tone: 'info' },
          { from: 1, openFrom: true, tone: 'warn' },
        ],
        marks: [{ x: -4, label: '−4' }, { x: 1, label: '1' }, { x: 4, label: '4' }],
      },
    },
    {
      k: 'explain',
      text: 'Birlikte sağlanması gereken eşitsizliklere **eşitsizlik sistemi** denir. Çözüm yolu:\n\n- Her eşitsizliği ayrı çöz.\n- Çözümleri aynı sayı doğrusunda göster.\n- Hepsinin ortak olduğu kısmı, yani kesişimi al.',
      rule: 'Eşitsizlik sisteminde her eşitsizliği ayrı çöz; çözüm kümesi, tek tek çözümlerin kesişimidir.',
    },
    {
      k: 'example',
      text: '$x^2 - 4x < 0$ ve $x^2 - x - 2 \\ge 0$ eşitsizliklerinin ortak çözümünü bul.',
      viz: setLine((x) => x * x - 4 * x < 0 && x * x - x - 2 >= 0, [-1, 0, 2, 4], -3, 6),
      lines: [
        'Birinci: $x(x - 4) < 0$ ise $0 < x < 4$',
        'İkinci: $(x - 2)(x + 1) \\ge 0$ ise $x \\le -1$ veya $x \\ge 2$',
        'Kesişim: $0 < x < 4$ içinde $x \\ge 2$ olan kısım.',
        'Ortak çözüm: $[2, 4)$',
      ],
    },
    {
      k: 'quiz',
      text: '$x > 1$ ve $x^2 < 9$ eşitsizliklerinin ortak çözüm kümesi hangisidir?',
      options: ['$(-3, 3)$', '$(1, \\infty)$', '$(3, \\infty)$', '$(1, 3)$', '$(-3, 1)$'],
      answer: 3,
      why: '$x^2 < 9$ ise $-3 < x < 3$. Bunun $x > 1$ olan kısmı $(1, 3)$. $(-3, 3)$ yalnız ikinci eşitsizliğin çözümüdür; kesişim alınmamıştır.',
    },
    {
      k: 'explain',
      text: '$ax^2 + bx + c = 0$ köklerinin işaretini kökleri bulmadan söyleyebilirsin. Çarpım $x_1 x_2 = \\frac{c}{a}$, toplam $x_1 + x_2 = -\\frac{b}{a}$.\n\nÇarpım negatifse kökler zıt işaretlidir. Çarpım pozitifse aynı işaretlidir; hangisi olduğunu toplamın işareti söyler.',
      viz: {
        t: 'table',
        head: ['Kökler', 'Koşullar'],
        rows: [
          ['iki farklı pozitif', '$\\Delta > 0$, $x_1 x_2 > 0$, $x_1 + x_2 > 0$'],
          ['iki farklı negatif', '$\\Delta > 0$, $x_1 x_2 > 0$, $x_1 + x_2 < 0$'],
          ['zıt işaretli', '$x_1 x_2 < 0$'],
        ],
      },
      rule: 'İki farklı pozitif kök: $\\Delta > 0$, $\\frac{c}{a} > 0$, $-\\frac{b}{a} > 0$. Zıt işaretli kökler: $\\frac{c}{a} < 0$ yeter.',
    },
    {
      k: 'quiz',
      text: '$x^2 - 5x + m = 0$ denkleminin zıt işaretli iki kökü olması için $m$ hangi koşulu sağlamalıdır?',
      options: ['$m > 0$', '$m < \\frac{25}{4}$', '$m < 0$', '$m > \\frac{25}{4}$', '$m < 5$'],
      answer: 2,
      why: 'Zıt işaretli kökler için çarpım negatif olmalı: $\\frac{m}{1} < 0$. O zaman $\\Delta = 25 - 4m$ kendiliğinden pozitiftir. $m < \\frac{25}{4}$ yalnız gerçek kök koşuludur.',
    },
    {
      k: 'explain',
      text: 'Neden zıt işaret için $\\Delta$ koşulu gerekmez? $\\frac{c}{a} < 0$ ise $-4ac > 0$ olur; $\\Delta = b^2 - 4ac$ pozitiftir.\n\nSürgüyle $y = x^2 - 2x + m$ parabolünü kaydır ve köklerin işaretini izle.',
      viz: {
        t: 'dyn',
        param: { label: 'm', min: -3, max: 2, step: 0.5, value: -1 },
        view: (m) => {
          const s = m <= 1 ? Math.sqrt(1 - m) : 0;
          return {
            t: 'plot',
            x: [-3, 5],
            y: [-5, 6],
            fns: [{ f: (x) => x * x - 2 * x + m, label: 'y = x² − 2x + m', tone: 'acc' }],
            pts: m < 1 ? [{ x: 1 - s, y: 0, tone: 'warn' }, { x: 1 + s, y: 0, tone: 'warn' }] : m === 1 ? [{ x: 1, y: 0, tone: 'ok' }] : [],
          };
        },
        caption: (m) => (m < 0 ? `Çarpım $m = ${tex(m)} < 0$: kökler zıt işaretli.` : m === 0 ? 'Çarpım $0$: köklerden biri $0$.' : m < 1 ? `Çarpım $${tex(m)} > 0$, toplam $2 > 0$: iki pozitif kök.` : m === 1 ? '$\\Delta = 0$: çakışık kök $x = 1$.' : '$\\Delta < 0$: gerçek kök yok.'),
      },
    },
    {
      k: 'example',
      text: '$x^2 - 2(m - 1)x + m + 5 = 0$ denkleminin iki farklı pozitif kökü olması için $m$ ne olmalıdır?',
      lines: [
        '$\\Delta > 0$: $4(m - 1)^2 - 4(m + 5) > 0$, yani $m^2 - 3m - 4 > 0$',
        '$(m - 4)(m + 1) > 0$ ise $m < -1$ veya $m > 4$',
        'Çarpım pozitif: $m + 5 > 0$ ise $m > -5$',
        'Toplam pozitif: $2(m - 1) > 0$ ise $m > 1$',
        'Üç koşulun kesişimi: $m > 4$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Çarpım ve toplam pozitif olsa da kökler gerçek olmayabilir. $x^2 - x + 5 = 0$ için çarpım $5$, toplam $1$; ama $\\Delta = -19 < 0$. Aynı işaretli kökler için $\\Delta$ koşulunu unutma.\n\nBaş katsayıda parametre varsa ayrıca $a \\ne 0$ olmalıdır.',
    },
    {
      k: 'input',
      text: '$x^2 - 6x + m = 0$ denkleminin iki farklı pozitif kökü vardır. $m$ kaç farklı tam sayı değeri alabilir?',
      answer: 8,
      hints: ['Üç koşul: $\\Delta > 0$, çarpım $> 0$, toplam $> 0$.', '$\\Delta = 36 - 4m > 0$ ise $m < 9$. Çarpım $m > 0$. Toplam $6 > 0$ her zaman doğru.'],
      solution: '$\\Delta > 0$ için $m < 9$; çarpım için $m > 0$; toplam $6$ zaten pozitif. Kesişim $0 < m < 9$: $1$\'den $8$\'e kadar $8$ tam sayı.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1947',
      who: 'George Dantzig',
      text: 'ABD Hava Kuvvetleri için planlama yapan Dantzig, 1947\'de **simpleks yöntemi**ni geliştirdi. Yöntem, yüzlerce eşitsizliği birlikte sağlayan çözümler arasından en iyisini bulur.\n\nBu alana doğrusal programlama denir; temelinde eşitsizlik sistemleri vardır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bir fabrika sınırlı hammadde, işçi saati ve depo alanıyla üretim yapar. Her sınır bir eşitsizliktir; uygulanabilir üretim planları sistemin çözüm kümesidir.\n\nHavayolları uçuş ve mürettebat planını da binlerce eşitsizlikten oluşan sistemlerle kurar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Sistemde her eşitsizliği ayrı çöz, sonra kesişimi al.\n- Aynı işaretli iki farklı kök: $\\Delta > 0$ ve $x_1 x_2 > 0$; işaretini toplam söyler.\n- Zıt işaretli kökler: $x_1 x_2 < 0$ yeter.\n\nKarıştırma: sistemde kesişim alınır, birleşim değil.',
    },
  ],
  gens: [
    // the common solution set
    (r, lv) => {
      let ok: (x: number) => boolean;
      let alt: ((x: number) => boolean)[];
      let crit: number[];
      let text: string;
      let sol: string[];
      if (lv === 3) {
        const h = r.int(-3, 3);
        const d1 = r.int(1, 2);
        const d2 = d1 + r.int(1, 3);
        const lo = d1 * d1 - h * h;
        const hi = d2 * d2 - h * h;
        const g = (x: number) => x * x - 2 * h * x;
        ok = (x) => g(x) > lo && g(x) < hi;
        alt = [(x) => g(x) < hi, (x) => g(x) > lo, (x) => g(x) >= lo && g(x) <= hi, (x) => g(x) > lo || g(x) < hi];
        crit = [h - d2, h - d1, h + d1, h + d2];
        text = `$${lo} < ${poly([1, -2 * h, 0])} < ${hi}$ eşitsizliğinin çözüm kümesi hangisidir?`;
        sol = [
          `İki eşitsizlik: $${poly([1, -2 * h, -lo])} > 0$ ve $${poly([1, -2 * h, -hi])} < 0$`,
          `Birincinin kökleri $${h - d1}$ ve $${h + d1}$: çözüm bunların dışı.`,
          `İkincinin kökleri $${h - d2}$ ve $${h + d2}$: çözüm bunların arası.`,
        ];
      } else {
        const [a, b] = twoInts(r, -5, 5);
        const op2 = r.pick(OPS);
        const q = (x: number) => (x - a) * (x - b);
        if (lv === 1) {
          let k = r.int(-5, 5);
          while (k === a || k === b) k = r.int(-5, 5);
          const op1 = r.pick(['>', '<'] as Op[]);
          ok = (x) => holds(x - k, op1) && holds(q(x), op2);
          alt = [(x) => holds(x - k, op1) || holds(q(x), op2), (x) => holds(q(x), op2), (x) => holds(k - x, op1) && holds(q(x), op2), (x) => holds(x - k, op1)];
          crit = [k, a, b];
          text = `$x ${op1} ${k}$ ve $${poly([1, -(a + b), a * b])} ${op2} 0$ eşitsizliklerinin ortak çözüm kümesi hangisidir?`;
          sol = [`Birinci: $x ${op1} ${k}$`, `İkinci: $${setTex((x) => holds(q(x), op2), [a, b])}$`];
        } else {
          const [c, d] = twoInts(r, -5, 5, [a, b]);
          const op1 = r.pick(OPS);
          const p = (x: number) => (x - c) * (x - d);
          ok = (x) => holds(p(x), op1) && holds(q(x), op2);
          alt = [(x) => holds(p(x), op1) || holds(q(x), op2), (x) => holds(q(x), op2), (x) => holds(p(x), op1), (x) => holds(-p(x), op1) && holds(q(x), op2)];
          crit = [a, b, c, d];
          text = `$${fac(c)}${fac(d)} ${op1} 0$ ve $${fac(a)}${fac(b)} ${op2} 0$ eşitsizliklerinin ortak çözüm kümesi hangisidir?`;
          sol = [`Birinci: $${setTex((x) => holds(p(x), op1), [c, d])}$`, `İkinci: $${setTex((x) => holds(q(x), op2), [a, b])}$`];
        }
      }
      const right = `$${setTex(ok, crit)}$`;
      const c = [...crit].sort((p, q) => p - q);
      return mcq({
        text,
        right,
        wrong: others(right, [...alt.map((g) => `$${setTex(g, crit)}$`), `$(${c[0]}, ${c[c.length - 1]})$`, `$[${c[0]}, ${c[c.length - 1]}]$`, '$\\emptyset$', `$(${c[1]}, ${c[c.length - 1]})$`, ...fallback(crit)]),
        sol: [...sol, `Kesişim: ${right}`],
      });
    },
    // conditions on the signs of the roots
    (r, lv) => {
      if (lv === 1) {
        const b = r.nz(-8, 8);
        const p = r.int(-6, 6);
        return numQ({
          text: `$x^2 ${sgn(b, 'x')} + m ${sgn(-p)} = 0$ denkleminin zıt işaretli iki kökü vardır. Buna göre $m$'nin alabileceği en büyük tam sayı değeri kaçtır?`.replace('+ m  =', '+ m ='),
          ans: p - 1,
          positive: false,
          wrong: [p, p + 1, -p - 1, -1],
          sol: [`Zıt işaretli kökler için çarpım negatif: $m ${sgn(-p)} < 0$`, `$m < ${p}$`, `En büyük tam sayı: $${p - 1}$`],
        });
      }
      if (lv === 2) {
        const s = r.int(3, 9);
        const ans = countInts((m) => m > 0 && s * s - 4 * m > 0);
        return numQ({
          text: `$x^2 - ${s}x + m = 0$ denkleminin iki farklı pozitif kökü vardır. Buna göre $m$'nin alabileceği kaç tam sayı değeri vardır?`,
          ans,
          wrong: [ans + 1, ans - 1, countInts((m) => s * s - 4 * m > 0 && m >= -5) , ans + 2],
          sol: [`$\\Delta = ${s * s} - 4m > 0$ ise $m < ${tex((s * s) / 4)}$`, 'Çarpım pozitif: $m > 0$', `Toplam $${s} > 0$: her zaman doğru.`, `$0 < m < ${tex((s * s) / 4)}$: $${ans}$ tam sayı.`],
        });
      }
      const p = r.int(-3, 4);
      const neg = r.bool();
      const s = neg ? r.pick([5, 7]) : r.pick([3, 5, 7]);
      const q = (s * s - 1) / 4 - p;
      const m1 = p - (s - 1) / 2;
      const m2 = p + (s + 1) / 2;
      const mid = p === 1 ? '2(m - 1)' : p === 0 ? '2m' : `2(m ${sgn(-p)})`;
      const eq = `x^2 - ${mid}x + m ${sgn(q)} = 0`.replace('m  =', 'm =');
      const conds = [`$\\frac{\\Delta}{4} = (m ${sgn(-p)})^2 - (m ${sgn(q)}) > 0$ ise $m < ${m1}$ veya $m > ${m2}$`.replace('(m )', 'm'), `Çarpım: $m ${sgn(q)} > 0$ ise $m > ${-q}$`.replace('m  >', 'm >')];
      if (!neg) {
        const ans = m2 + 1;
        return numQ({
          text: `$${eq}$ denkleminin iki farklı pozitif kökü olması için $m$'nin alabileceği en küçük tam sayı değeri kaçtır?`,
          ans,
          positive: false,
          wrong: [m2, p + 1, -q + 1, m1 - 1, ans + 1],
          sol: [...conds, `Toplam: $${mid} > 0$ ise $m > ${p}$`, `Kesişim: $m > ${m2}$`, `En küçük tam sayı: $${ans}$`],
        });
      }
      const ans = countInts((m) => m > -q && m < m1);
      return numQ({
        text: `$${eq}$ denkleminin iki farklı negatif kökü olması için $m$'nin alabileceği kaç tam sayı değeri vardır?`,
        ans,
        wrong: [ans + 1, ans - 1, ans + 2, m1 + q],
        sol: [...conds, `Toplam: $${mid} < 0$ ise $m < ${p}$`, `Kesişim: $${-q} < m < ${m1}$`, `Tam sayı sayısı: $${ans}$`],
      });
    },
    // whole numbers in a system
    (r, lv) => {
      let ok: (x: number) => boolean;
      let text: string;
      let sol: string[];
      if (lv === 1) {
        const [a, b] = twoInts(r, -6, 7);
        const k = r.int(a, b);
        ok = (x) => (x - a) * (x - b) < 0 && x >= k;
        text = `$${poly([1, -(a + b), a * b])} < 0$ ve $x \\ge ${k}$ eşitsizliklerini birlikte sağlayan kaç tam sayı vardır?`;
        sol = [`Birinci: $${a} < x < ${b}$`, `İkinci: $x \\ge ${k}$`, `Kesişim: $${setTex(ok, [a, b, k])}$`];
      } else if (lv === 2) {
        const n = r.int(3, 6);
        const [a, b] = twoInts(r, -n + 1, n - 1);
        ok = (x) => x * x <= n * n && (x - a) * (x - b) > 0;
        text = `$x^2 \\le ${n * n}$ ve $${fac(a)}${fac(b)} > 0$ eşitsizliklerini birlikte sağlayan kaç tam sayı vardır?`;
        sol = [`Birinci: $-${n} \\le x \\le ${n}$`, `İkinci: $x < ${a}$ veya $x > ${b}$`, `Kesişim: $${setTex(ok, [-n, n, a, b])}$`];
      } else {
        const h = r.int(-3, 3);
        const d1 = r.int(1, 2);
        const d2 = d1 + r.int(2, 4);
        const lo = d1 * d1 - h * h;
        const hi = d2 * d2 - h * h;
        const g = (x: number) => x * x - 2 * h * x;
        ok = (x) => g(x) > lo && g(x) < hi;
        text = `$${lo} < ${poly([1, -2 * h, 0])} < ${hi}$ eşitsizliğini sağlayan kaç tam sayı vardır?`;
        sol = [`Sol: $${poly([1, -2 * h, -lo])} > 0$ ise $x < ${h - d1}$ veya $x > ${h + d1}$`, `Sağ: $${poly([1, -2 * h, -hi])} < 0$ ise $${h - d2} < x < ${h + d2}$`, `Kesişim: $${setTex(ok, [h - d2, h - d1, h + d1, h + d2])}$`];
      }
      const ans = countInts(ok);
      return numQ({ text, ans, wrong: [ans + 1, ans - 1, ans + 2, ans - 2], sol: [...sol, `Tam sayı sayısı: $${ans}$`] });
    },
  ],
};

export default [parabol, tepe, parabolDogru, isaret, ikinciEsitsizlik, esitsizlikSistemi] satisfies Lesson[];
