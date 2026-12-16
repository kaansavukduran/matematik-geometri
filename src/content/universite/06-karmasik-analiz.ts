// Üniversite · Karmaşık analiz
import type { Lesson } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { comb, fact, fr, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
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

type Cx = [number, number];
const cmul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cadd = (a: Cx, b: Cx): Cx => [a[0] + b[0], a[1] + b[1]];
const csub = (a: Cx, b: Cx): Cx => [a[0] - b[0], a[1] - b[1]];
const cpow = (a: Cx, n: number): Cx => {
  let out: Cx = [1, 0];
  for (let i = 0; i < n; i++) out = cmul(out, a);
  return out;
};
/** a + bi in LaTeX */
function ctex(z: Cx): string {
  const [a, b] = z;
  if (b === 0) return tex(a);
  const bi = b === 1 ? 'i' : b === -1 ? '-i' : `${tex(b)}i`;
  if (a === 0) return bi;
  return `${tex(a)} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : tex(Math.abs(b))}i`;
}
/** k pi i in LaTeX, k = n/d */
function piI(n: number, d = 1): string {
  if (n === 0) return '0';
  const f = fr(n, d);
  if (f === '1') return '\\pi i';
  if (f === '-1') return '-\\pi i';
  return `${f}\\pi i`;
}
/** fracQ with spare wrong answers (answer + 1, + 2, ... in its own denominator) */
const fq = (o: Parameters<typeof fracQ>[0]) => {
  const [n, d] = o.ans;
  const dd = Math.abs(d) || 1;
  const nn = d < 0 ? -n : n;
  return fracQ({ ...o, wrong: [...(o.wrong ?? []), [nn + dd, dd], [nn + 2 * dd, dd], [nn + 1, dd], [nn + 3 * dd, dd]] });
};

/** a rounded number for captions */
const rd = (x: number, k = 3) => tex(Math.round(x * 10 ** k) / 10 ** k);
/** a + bi rounded, for captions */
const cr = (a: number, b: number, k = 2) => `${rd(a, k)} ${Math.round(b * 10 ** k) < 0 ? '-' : '+'} ${rd(Math.abs(b), k)}i`;
/** a circle as a parametric curve (use t in [0, 2π]) */
const circ = (cx: number, cy: number, r: number) => (t: number): [number, number] => [cx + r * Math.cos(t), cy + r * Math.sin(t)];
const TAU = 2 * Math.PI;

// ---------------------------------------------------------------- Karmaşık türev ve holomorf fonksiyon
const holomorf: Lesson = {
  id: 'uni-holomorf',
  goal: 'Karmaşık türevi limitle hesaplayabilir, bir fonksiyonun bir noktada türevli olup olmadığını yön denemesiyle sınayabilir ve holomorf fonksiyonları tanıyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Gerçel türevde $h$ yalnız sağdan ve soldan sıfıra gider. Karmaşık düzlemde $h$ sıfıra **sonsuz** yönden, hatta sarmal çizerek yaklaşabilir.\n\nTürev varsa her yönden aynı sayı çıkmalı. Bu çok güçlü bir koşul; ödülü de büyük olacak.',
      viz: {
        t: 'plot',
        x: [-2, 2],
        y: [-1.6, 1.6],
        equal: true,
        segs: [
          { a: [1.8, 0], b: [0.15, 0], arrow: true, tone: 'info', label: 'gerçel' },
          { a: [0, 1.5], b: [0, 0.15], arrow: true, tone: 'info', label: 'sanal' },
          { a: [-1.5, -1.2], b: [-0.12, -0.1], arrow: true, tone: 'info' },
        ],
        curves: [{ p: (t) => [1.4 * Math.exp(-0.25 * t) * Math.cos(t + 2), 1.4 * Math.exp(-0.25 * t) * Math.sin(t + 2)], t: [0, 11.5], arrow: true, tone: 'acc', label: 'h: sarmal yol' }],
        pts: [{ x: 0, y: 0, label: '0', tone: 'fg' }],
      },
    },
    {
      k: 'explain',
      text: '$U \\subseteq \\mathbb{C}$ açık, $f: U \\to \\mathbb{C}$, $z_0 \\in U$ olsun.\n\n$$f\'(z_0) = \\lim_{h \\to 0} \\frac{f(z_0 + h) - f(z_0)}{h}$$\n\nlimiti ($h$ karmaşık sayı, her yönden) varsa $f$, $z_0$\'da **karmaşık türevli**dir.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [6, 0], Z: [-0.7, -0.4], H: [0.6, 0.5], F: [5.4, -0.6], G: [6.9, 0.4], P: [2.2, 1.3], Q: [3.8, 1.3] },
        ellipses: [{ c: 'A', rx: 1.9, ry: 1.4, tone: 'dim', dash: true }, { c: 'B', rx: 1.9, ry: 1.4, tone: 'dim', dash: true }],
        segs: [{ s: 'ZH', arrow: true, tone: 'info', label: 'h' }, { s: 'FG', arrow: true, tone: 'acc', label: 'Δf' }, { s: 'PQ', arrow: true, tone: 'dim', label: 'f' }],
        texts: [{ at: [-0.7, -0.75], s: 'z₀' }, { at: [5.4, -0.95], s: 'f(z₀)' }, { at: [0, -1.75], s: 'U' }],
        hide: ['A', 'B', 'Z', 'H', 'F', 'G', 'P', 'Q'],
        note: 'Türev: Δf / h oranının h → 0 iken limiti.',
      },
      rule: 'Karmaşık türev: $f\'(z_0) = \\lim_{h \\to 0} \\frac{f(z_0 + h) - f(z_0)}{h}$; $h$ her yönden sıfıra gittiğinde limit aynı olmalı.',
    },
    {
      k: 'explain',
      text: '$f(z) = \\bar z$ (eşlenik) için fark oranı $\\frac{\\bar h}{h}$ olur. $h = te^{i\\theta}$ al: oran $e^{-2i\\theta}$, $t$\'den bağımsız.\n\nSürgüyle $h$\'nin yönünü ($\\theta$) değiştir. Oran (kırmızı nokta) çember üzerinde döner: tek bir limit yok.',
      viz: {
        t: 'dyn',
        param: { label: 'θ', min: 0, max: 180, step: 15, value: 30, unit: '°' },
        view: (d) => {
          const t = (d * Math.PI) / 180;
          return {
            t: 'geo',
            pts: { O: [0, 0], H: [Math.cos(t), Math.sin(t)], Q: [Math.cos(2 * t), -Math.sin(2 * t)] },
            segs: [{ s: 'OH', arrow: true, tone: 'info', label: 'h yönü' }, { s: 'OQ', arrow: true, tone: 'err', label: 'oran' }],
            circles: [{ c: 'O', r: 1, dash: true, tone: 'dim' }],
            hide: ['O', 'H'],
            noName: ['Q'],
            ptTone: { Q: 'err' },
            axes: true,
          };
        },
        caption: (d) => `$\\theta = ${d}^\\circ$: $\\frac{\\bar h}{h} = e^{-2i\\theta} = ${rd(Math.cos((2 * d * Math.PI) / 180), 2)} ${Math.sin((2 * d * Math.PI) / 180) > 0 ? '-' : '+'} ${rd(Math.abs(Math.sin((2 * d * Math.PI) / 180)), 2)}i$`,
      },
    },
    {
      k: 'example',
      text: '$z^2$ türevli, $\\bar z$ hiçbir yerde türevli değil.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım $k$', min: 0, max: 12, step: 1, value: 0 },
        play: true,
        view: (k) => {
          const m = 0.9 * 0.78 ** k;
          const th = (k * 50 * Math.PI) / 180;
          const h: Cx = [m * Math.cos(th), m * Math.sin(th)];
          return {
            t: 'plot',
            x: [-1.3, 3.2],
            y: [-1.4, 1.4],
            equal: true,
            curves: [{ p: circ(0, 0, 1), t: [0, TAU], tone: 'dim', dash: true }],
            segs: [{ a: [0, 0], b: h, arrow: true, tone: 'info', label: 'h' }],
            pts: [
              { x: 2, y: 0, tone: 'ok' },
              { x: 2 + h[0], y: h[1], tone: 'acc', label: 'z² oranı' },
              { x: Math.cos(2 * th), y: -Math.sin(2 * th), tone: 'err', label: 'z̄ oranı' },
            ],
            texts: [{ at: [2, -0.4], s: '2z₀ = 2', tone: 'ok' }],
          };
        },
        caption: (k) => {
          const m = 0.9 * 0.78 ** k;
          const th = (k * 50 * Math.PI) / 180;
          return `$z_0 = 1$, $|h| \\approx ${rd(m, 2)}$: $z^2$ için oran $2 + h \\approx ${cr(2 + m * Math.cos(th), m * Math.sin(th))}$, $2$\'ye yaklaşır. $\\bar z$ için $\\frac{\\bar h}{h} \\approx ${cr(Math.cos(2 * th), -Math.sin(2 * th))}$: çember üzerinde dolaşır.`;
        },
      },
      lines: [
        '$\\frac{(z + h)^2 - z^2}{h} = \\frac{2zh + h^2}{h} = 2z + h \\to 2z$, yönden bağımsız.',
        '$\\bar z$ için oran $\\frac{\\bar h}{h}$.',
        '$h$ gerçel ($h = t$): oran $\\frac{t}{t} = 1$',
        '$h$ sanal ($h = it$): oran $\\frac{-it}{it} = -1$',
        '$1 \\ne -1$: limit yok. $\\bar z$ çok "düzgün" görünse de karmaşık türevli değil.',
      ],
    },
    {
      k: 'quiz',
      text: '$f(z) = z^3$ ise $f\'(i)$ kaçtır?',
      options: ['$3$', '$-3i$', '$-3$', '$3i$', '$-1$'],
      answer: 2,
      why: 'Kuvvet kuralı karmaşıkta da geçerli: $f\' = 3z^2$. $3i^2 = -3$. $-3i$, $3i^3$ hesaplamaktır; $-1$, $i^2$\'yi bulup $3$\'ü unutmaktır.',
    },
    {
      k: 'explain',
      text: 'Açık $U$\'nun **her** noktasında karmaşık türevli $f$\'ye $U$\'da **holomorf** denir. Bütün $\\mathbb{C}$\'de holomorf olana **tam fonksiyon** denir.\n\nToplam, çarpım, bölüm ve zincir kuralları gerçeldekiyle aynıdır. Polinomlar tamdır; $\\frac{1}{z}$, $\\mathbb{C} \\setminus \\{0\\}$\'da holomorftur.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-2, 2],
        equal: true,
        curves: [
          { p: circ(1.3, 0.9, 0.6), t: [0, TAU], tone: 'acc' },
          { p: circ(-1.6, -0.7, 0.6), t: [0, TAU], tone: 'acc' },
          { p: circ(0.6, -0.4, 0.35), t: [0, TAU], tone: 'acc' },
        ],
        pts: [
          { x: 0, y: 0, open: true, tone: 'vio', label: '0: tanımsız' },
          { x: 1.3, y: 0.9, tone: 'acc' },
          { x: -1.6, y: -0.7, tone: 'acc' },
          { x: 0.6, y: -0.4, tone: 'acc' },
        ],
        texts: [{ at: [-1.9, 1.4], s: '1/z: ℂ ∖ {0}' }],
      },
      rule: 'Holomorf: açık bir kümenin her noktasında karmaşık türevli. Polinomlar, $e^z$, $\\sin z$ tam fonksiyonlardır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Bir noktada türevli olmak holomorf olmak değildir. $f(z) = |z|^2$ yalnız $z = 0$\'da türevlidir: $\\frac{|h|^2}{h} = \\bar h \\to 0$.\n\nBaşka bir $z$\'de fark oranı $\\bar z + z\\frac{\\bar h}{h} + \\bar h$ olur; $\\frac{\\bar h}{h}$ yine yöne bağlı. Hiçbir açık kümede holomorf değil.',
      viz: {
        t: 'plot',
        x: [-0.8, 2.8],
        y: [-1.4, 1.5],
        equal: true,
        curves: [{ p: circ(1, 0, 1), t: [0, TAU], tone: 'err', label: 'z = 1: olası limitler' }],
        pts: [
          { x: 2, y: 0, tone: 'info', label: 'h gerçel: 2' },
          { x: 0, y: 0, tone: 'vio', label: 'h sanal: 0' },
          { x: 1, y: -1, tone: 'acc', label: 'θ = 45°: 1 − i' },
        ],
      },
    },
    {
      k: 'input',
      text: '$f(z) = z^2 + 3z$ olsun. $f\'(1 + 2i)$ sayısının **sanal kısmı** kaçtır?',
      answer: 4,
      hints: ['$f\'(z) = 2z + 3$', '$2(1 + 2i) + 3$ hesapla.'],
      solution: '$f\'(1 + 2i) = 2 + 4i + 3 = 5 + 4i$. Sanal kısım $4$.',
    },
    {
      k: 'explain',
      text: '$e^{z} = e^{x}(\\cos y + i\\sin y)$, $z = x + iy$. Bu fonksiyon tamdır ve $(e^z)\' = e^z$.\n\nYakında göreceğin şaşırtıcı sonuç: holomorf bir fonksiyon **sonsuz kez** türevlidir ve kuvvet serisine açılır. Gerçelde böyle bir şey yok: $x|x|$ bir kez türevli, iki kez değil.',
      viz: {
        t: 'plot',
        x: [-2, 2],
        y: [-4, 4.5],
        fns: [
          { f: (x) => x * Math.abs(x), tone: 'acc', label: 'y = x|x|' },
          { f: (x) => 2 * Math.abs(x), tone: 'info', label: 'y′ = 2|x|' },
        ],
        pts: [{ x: 0, y: 0, tone: 'err' }],
        texts: [{ at: [0.95, -1.4], s: 'köşe: y″(0) yok', tone: 'err' }],
      },
      rule: 'Holomorf fonksiyon sonsuz kez türevlidir ve her noktanın çevresinde kuvvet serisine eşittir.',
    },
    {
      k: 'quiz',
      text: 'Hangisi bütün $\\mathbb{C}$\'de holomorftur?',
      options: ['$\\bar z$', '$|z|^2$', '$\\mathrm{Re}\\, z$', '$e^{z}$', '$|z|$'],
      answer: 3,
      why: '$e^z$ tamdır. Diğer dördü gerçel değerli ya da eşlenik içerir: fark oranı yönle değişir. $|z|^2$ yalnız $0$\'da türevli; açık bir kümede holomorf değil.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1814 ve 1851',
      who: 'Augustin-Louis Cauchy ve Bernhard Riemann',
      text: 'Cauchy, 1814\'te karmaşık değişkenli integraller üzerine bir inceleme sundu ve karmaşık fonksiyonların kuramını başlattı.\n\nRiemann 1851 doktora tezinde karmaşık türevi temel aldı: türevli fonksiyonları düzlemin açıları koruyan dönüşümleri olarak gördü.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- İki boyutlu ideal akışlar ve durgun elektrik alanları holomorf fonksiyonlarla tek formülde yazılır.\n- Elektrik devrelerinde empedans, karmaşık frekansın holomorf bir fonksiyonudur; filtre tasarımı buna dayanır.\n- Kuantum mekaniğinde saçılma genliğinin holomorf olması, ölçülebilir büyüklükler arasında bağıntılar verir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Karmaşık türev: fark oranı her yönden aynı limite gitmeli.\n- Holomorf: açık kümenin her noktasında türevli.\n- $z^n$, $e^z$ holomorf; $\\bar z$, $|z|$, $\\mathrm{Re}\\, z$ değil.\n\nKarıştırma: **bir noktada türevli** ile **holomorf** aynı değil; $|z|^2$ yalnız $0$\'da türevli.',
      viz: {
        t: 'table',
        head: ['Fonksiyon', 'Holomorf mu?'],
        rows: [
          ['$z^n$, $e^z$', 'Evet, tam'],
          ['$\\frac{1}{z}$', '$\\mathbb{C} \\setminus \\{0\\}$ üzerinde'],
          ['$\\bar z$, $|z|$, $\\mathrm{Re}\\, z$', 'Hayır'],
          ['$|z|^2$', 'Yalnız $0$\'da türevli'],
        ],
      },
    },
  ],
  gens: [
    // the derivative at a complex point
    (r, lv) => {
      const z0: Cx = [r.nz(-3, 3), r.nz(-3, 3)];
      const askRe = r.bool();
      const part = askRe ? '**gerçel kısmı**' : '**sanal kısmı**';
      if (lv === 1) {
        const b = r.nz(-6, 6);
        const d = cadd(cmul([2, 0], z0), [b, 0]);
        const ans = askRe ? d[0] : d[1];
        return numQ({
          text: `$f(z) = z^2 ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}z$ olsun. $f\'(${ctex(z0)})$ sayısının ${part} kaçtır?`,
          ans,
          wrong: [askRe ? d[1] : d[0], askRe ? z0[0] + b : z0[1], askRe ? 2 * z0[0] : 2 * z0[1] + b, -ans, askRe ? cpow(z0, 2)[0] + b * z0[0] : cpow(z0, 2)[1] + b * z0[1]],
          sol: [`$f\'(z) = 2z ${b < 0 ? '-' : '+'} ${Math.abs(b)}$`, `$f\'(${ctex(z0)}) = ${ctex(d)}$`, `Yanıt: $${ans}$`],
        });
      }
      if (lv === 2) {
        const s = cpow(z0, 2);
        const d = cmul([3, 0], s);
        const ans = askRe ? d[0] : d[1];
        return numQ({
          text: `$f(z) = z^3$ olsun. $f\'(${ctex(z0)})$ sayısının ${part} kaçtır?`,
          ans,
          wrong: [askRe ? d[1] : d[0], askRe ? s[0] : s[1], askRe ? cpow(z0, 3)[0] : cpow(z0, 3)[1], -ans, askRe ? 3 * (z0[0] ** 2 + z0[1] ** 2) : 3 * z0[0] * z0[1]],
          sol: ['$f\'(z) = 3z^2$', `$(${ctex(z0)})^2 = ${ctex(s)}$`, `$f\' = 3(${ctex(s)}) = ${ctex(d)}$`, `Yanıt: $${ans}$`],
        });
      }
      const [p, q] = z0;
      const N = (p * p + q * q) ** 2;
      const ans: [number, number] = askRe ? [-(p * p - q * q), N] : [2 * p * q, N];
      return fq({
        text: `$f(z) = \\frac{1}{z}$ olsun. $f\'(${ctex(z0)})$ sayısının ${part} kaçtır?`,
        ans,
        wrong: [askRe ? [2 * p * q, N] : [-(p * p - q * q), N], [ans[0], p * p + q * q], [-ans[0], N], askRe ? [p * p - q * q, N] : [-2 * p * q, N]],
        sol: ['$f\'(z) = -\\frac{1}{z^2} = -\\frac{\\bar z^2}{|z|^4}$', `$\\bar z^2 = ${ctex(cpow([p, -q], 2))}$, $|z|^4 = ${N}$`, `$f\' = ${fr(-(p * p - q * q), N)} ${2 * p * q < 0 ? '-' : '+'} ${fr(Math.abs(2 * p * q), N)}i$`],
      });
    },
    // the difference quotient along a direction
    (r, lv) => {
      const z0: Cx = [r.int(-4, 4), r.int(-4, 4)];
      if (lv < 3) {
        const h: Cx = lv === 1 ? [r.nz(-3, 3) / 10, 0] : [0, r.nz(-3, 3) / 10];
        const q = cadd(cmul([2, 0], z0), h);
        return numQ({
          text: `$f(z) = z^2$, $z_0 = ${ctex(z0)}$ ve $h = ${ctex(h)}$. $\\frac{f(z_0 + h) - f(z_0)}{h}$ fark oranının **sanal kısmı** kaçtır?`,
          ans: q[1],
          wrong: [q[0], 2 * z0[1], z0[1] + h[1], q[1] + 1, 2 * q[1]],
          sol: ['$\\frac{(z_0 + h)^2 - z_0^2}{h} = 2z_0 + h$', `$= ${ctex(cmul([2, 0], z0))} + ${ctex(h)} = ${ctex(q)}$`, `Sanal kısım: $${tex(q[1])}$. $h \\to 0$ iken $f\'(z_0) = 2z_0$.`],
        });
      }
      let a = r.nz(-4, 4);
      const b = r.nz(-4, 4);
      if (Math.abs(a) === Math.abs(b)) a = a > 0 ? a + 1 : a - 1;
      const h: Cx = [a, b];
      return fq({
        text: `$f(z) = \\bar z$ için $\\frac{f(z_0 + h) - f(z_0)}{h} = \\frac{\\bar h}{h}$. $h = t(${ctex(h)})$, $t > 0$ yönünden yaklaşınca bu oranın **gerçel kısmı** kaçtır?`,
        ans: [a * a - b * b, a * a + b * b],
        wrong: [[-2 * a * b, a * a + b * b], [1, 1], [a * a + b * b, a * a - b * b], [b * b - a * a, a * a + b * b]],
        sol: [`$\\frac{\\bar h}{h} = \\frac{\\bar h^2}{|h|^2}$; $t$ sadeleşir.`, `$\\bar h^2 = (${ctex([a, -b])})^2 = ${ctex(cpow([a, -b], 2))}$`, `$|h|^2 = ${a * a + b * b}$`, `Gerçel kısım: $${fr(a * a - b * b, a * a + b * b)}$. Yön değişince sonuç değişir: $\\bar z$ türevli değil.`],
      });
    },
    // which function is entire
    (r) => {
      const k = r.int(2, 9);
      const yes: [string, string][] = [
        [`$z^{${k}} - ${k}z$`, 'Polinomlar tamdır.'],
        [`$e^{${k}z}$`, 'Üstel fonksiyon tamdır; zincir kuralı.'],
        [`$\\sin(${k}z)$`, '$\\sin z = \\frac{e^{iz} - e^{-iz}}{2i}$ tamdır.'],
        [`$z e^{z} + ${k}$`, 'Tam fonksiyonların çarpımı ve toplamı tamdır.'],
        [`$\\cos z + z^{${k}}$`, '$\\cos z$ ve polinomlar tamdır.'],
      ];
      const no = ['$\\bar z$', '$|z|^2$', '$\\mathrm{Re}\\, z$', `$\\frac{1}{z - ${k}}$`, '$|z|$', `$z + ${k}\\bar z$`, '$\\mathrm{Im}\\, z$'];
      const [right, why] = r.pick(yes);
      return mcq({
        text: 'Hangisi bütün $\\mathbb{C}$\'de holomorf (tam fonksiyon) olur?',
        right,
        wrong: r.shuffle(no).slice(0, 4),
        sol: [why, 'Eşlenik, mutlak değer, gerçel ve sanal kısım içerenlerde fark oranı yöne bağlıdır.', `$\\frac{1}{z - ${k}}$, $z = ${k}$\'da tanımsız: tam değil.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Cauchy–Riemann denklemleri
const cauchyRiemann: Lesson = {
  id: 'uni-cauchy-riemann',
  goal: 'Cauchy–Riemann denklemleriyle bir fonksiyonun holomorf olup olmadığını denetleyebilir, harmonik fonksiyonu tanıyabilir ve harmonik eşleniği bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir fonksiyon $f(x + iy) = u(x, y) + i\\,v(x, y)$ biçiminde verilmiş. $u$ ve $v$ iki gerçel fonksiyon.\n\nHer seferinde limitle uğraşmak yerine, $u$ ile $v$\'nin kısmi türevlerine bakarak "holomorf mu?" sorusunu yanıtlayabilir miyiz?\n\nTabloda $f(z) = z^2$ için birkaç değer var.',
      viz: {
        t: 'table',
        head: ['$z$', '$(x, y)$', '$z^2$', '$(u, v)$'],
        rows: [
          ['$1$', '$(1, 0)$', '$1$', '$(1, 0)$'],
          ['$1 + i$', '$(1, 1)$', '$2i$', '$(0, 2)$'],
          ['$2 + i$', '$(2, 1)$', '$3 + 4i$', '$(3, 4)$'],
          ['$i$', '$(0, 1)$', '$-1$', '$(-1, 0)$'],
        ],
      },
    },
    {
      k: 'example',
      text: '$f$, $z_0$\'da türevliyse $h$\'yi iki farklı yönden sıfıra götür.',
      viz: {
        t: 'plot',
        x: [-0.3, 3],
        y: [-0.3, 2.6],
        equal: true,
        segs: [
          { a: [2.4, 1], b: [1.08, 1], arrow: true, tone: 'info', label: 'h = t' },
          { a: [1, 2.4], b: [1, 1.08], arrow: true, tone: 'vio', label: 'h = it' },
        ],
        pts: [{ x: 1, y: 1, tone: 'acc', label: 'z₀' }],
        texts: [{ at: [1.5, 0.3], s: 'İki limit aynı olmalı.' }],
      },
      lines: [
        '$h = t$ gerçel: $f\' = \\lim \\frac{f(z_0 + t) - f(z_0)}{t} = u_x + i v_x$',
        '$h = it$ sanal: $f\' = \\lim \\frac{f(z_0 + it) - f(z_0)}{it} = \\frac{u_y + i v_y}{i}$',
        '$\\frac{1}{i} = -i$: ikinci sonuç $v_y - i u_y$',
        'İki sonuç aynı olmalı. Gerçel kısımlar: $u_x = v_y$',
        'Sanal kısımlar: $v_x = -u_y$, yani $u_y = -v_x$',
      ],
    },
    {
      k: 'explain',
      text: '**Cauchy–Riemann denklemleri**:\n\n$$u_x = v_y, \\qquad u_y = -v_x$$\n\n**Teorem**: $u, v$\'nin kısmi türevleri $U$\'da sürekli ve CR sağlanıyorsa $f$, $U$\'da holomorftur; $f\' = u_x + i v_x$. Örnek: $z^2 = (x^2 - y^2) + i(2xy)$; $u_x = 2x = v_y$ ve $u_y = -2y = -v_x$.',
      viz: {
        t: 'table',
        head: ['$z^2$ için', 'Sol', 'Sağ'],
        rows: [
          ['$u_x = v_y$', '$u_x = 2x$', '$v_y = 2x$'],
          ['$u_y = -v_x$', '$u_y = -2y$', '$-v_x = -2y$'],
        ],
      },
      rule: 'Cauchy–Riemann: $u_x = v_y$ ve $u_y = -v_x$. Kısmi türevler sürekliyse bu, holomorf olmaya denktir; $f\' = u_x + i v_x$.',
    },
    {
      k: 'quiz',
      text: '$f(x + iy) = x^2 + i y^2$. Cauchy–Riemann denklemleri hangi noktalarda sağlanır?',
      options: ['Her yerde', 'Hiçbir yerde', 'Yalnız orijinde', '$y = -x$ doğrusunda', 'Yalnız $y = x$ doğrusunda'],
      answer: 4,
      why: '$u_x = 2x$, $v_y = 2y$: eşitlik $y = x$ ister. $u_y = 0 = -v_x$ her yerde sağlanır. Bir doğru açık küme değildir: $f$ hiçbir yerde holomorf değil.',
    },
    {
      k: 'explain',
      text: 'CR\'den bir türev daha al: $u_{xx} = v_{yx}$ ve $u_{yy} = -v_{xy}$. Karışık türevler eşit olduğundan\n\n$$u_{xx} + u_{yy} = 0$$\n\nBu denklemi sağlayan fonksiyona **harmonik** denir. Holomorf fonksiyonun gerçel ve sanal kısımları harmoniktir. $v$\'ye $u$\'nun **harmonik eşleniği** denir.',
      viz: {
        t: 'plot',
        x: [-2.2, 2.2],
        y: [-4.5, 4.5],
        xLabel: 't',
        fns: [
          { f: (t) => t * t, tone: 'acc', label: 'u(t, 0) = t²' },
          { f: (t) => -t * t, tone: 'info', label: 'u(0, t) = −t²' },
        ],
        texts: [{ at: [0, -3.3], s: 'u = x² − y²: 2 + (−2) = 0' }],
      },
      rule: 'Harmonik: $u_{xx} + u_{yy} = 0$ (Laplace denklemi). Holomorf $f = u + iv$ ise $u$ ve $v$ harmoniktir.',
    },
    {
      k: 'explain',
      text: '$f(z) = z^2$: $u = x^2 - y^2$, $v = 2xy$. Sürgüyle $c$\'yi seç: $u = c$ eğrisi (yeşil) ve $v = 1$ eğrisi (sarı).\n\nNerede kesişirlerse kesişsinler dik açıyla kesişirler: $\\nabla u$ ile $\\nabla v$, CR yüzünden diktir.',
      viz: {
        t: 'dyn',
        param: { label: 'c', min: -2, max: 2, step: 0.5, value: 1 },
        view: (c) => {
          const g = (x: number) => Math.sqrt(Math.max(0, x * x - c));
          const fns: { f: (x: number) => number; from?: number; to?: number; tone: 'ok' | 'warn'; label?: string }[] = [];
          if (c > 0) {
            const s = Math.sqrt(c);
            fns.push({ f: g, from: s, to: 3, tone: 'ok', label: `u = ${c}` }, { f: (x) => -g(x), from: s, to: 3, tone: 'ok' }, { f: g, from: -3, to: -s, tone: 'ok' }, { f: (x) => -g(x), from: -3, to: -s, tone: 'ok' });
          } else fns.push({ f: g, from: -3, to: 3, tone: 'ok', label: `u = ${c}` }, { f: (x) => -g(x), from: -3, to: 3, tone: 'ok' });
          fns.push({ f: (x) => 1 / (2 * x), from: 0.17, to: 3, tone: 'warn', label: 'v = 1' }, { f: (x) => 1 / (2 * x), from: -3, to: -0.17, tone: 'warn' });
          return { t: 'plot', x: [-3, 3], y: [-2.2, 2.2], equal: true, fns };
        },
        caption: (c) => `$x^2 - y^2 = ${tex(c)}$ ile $2xy = 1$: kesişim noktalarında açı $90^\\circ$.`,
      },
    },
    {
      k: 'example',
      text: '$u = x^2 - y^2 + 3x$ harmonik. Harmonik eşleniği $v$\'yi ve $f = u + iv$\'yi bul.',
      viz: {
        t: 'plot',
        x: [-4, 1],
        y: [-2, 2],
        equal: true,
        field: { f: (x, y) => [2 * x + 3, -2 * y], n: 13 },
        fns: [
          { f: (x) => 1 / (2 * x + 3), from: -1.4, to: 1, tone: 'vio', label: 'v = ±1; oklar ∇u, eğri boyunca' },
          { f: (x) => 1 / (2 * x + 3), from: -4, to: -1.6, tone: 'vio' },
          { f: (x) => -1 / (2 * x + 3), from: -1.4, to: 1, tone: 'vio' },
          { f: (x) => -1 / (2 * x + 3), from: -4, to: -1.6, tone: 'vio' },
        ],
      },
      lines: [
        'Denetim: $u_{xx} + u_{yy} = 2 - 2 = 0$',
        'CR: $v_y = u_x = 2x + 3$. $y$\'ye göre integral: $v = 2xy + 3y + g(x)$',
        'CR: $v_x = -u_y = 2y$. Öte yandan $v_x = 2y + g\'(x)$',
        '$g\'(x) = 0$: $g$ sabit. $v = 2xy + 3y$ ($v(0, 0) = 0$ seçimiyle)',
        '$f = (x^2 - y^2 + 3x) + i(2xy + 3y) = z^2 + 3z$',
      ],
    },
    {
      k: 'input',
      text: '$u = x^3 - 3xy^2$ harmoniktir. $v(0, 0) = 0$ olan harmonik eşleniği $v$ için $v(1, 1)$ kaçtır?',
      answer: 2,
      hints: ['$v_y = u_x = 3x^2 - 3y^2$. $y$\'ye göre integral al.', '$v = 3x^2y - y^3 + g(x)$; $v_x = -u_y$ koşulundan $g$ sabit çıkar.'],
      solution: '$v = 3x^2y - y^3$ (bu, $z^3$\'ün sanal kısmı). $v(1, 1) = 3 - 1 = 2$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'CR bir **noktada** sağlanıyor diye $f$ orada holomorf olmaz. $f = |z|^2$ için $u = x^2 + y^2$, $v = 0$: CR yalnız $(0, 0)$\'da sağlanır. $f$ orada türevli ama holomorf değil.\n\nHolomorfluk için CR bir **açık kümede** ve sürekli kısmi türevlerle sağlanmalı.',
      viz: {
        t: 'plot',
        x: [-2.5, 2.5],
        y: [-2, 2],
        equal: true,
        segs: [
          { a: [0, -1.9], b: [0, 1.9], tone: 'info' },
          { a: [-2.4, 0], b: [2.4, 0], tone: 'vio' },
        ],
        texts: [
          { at: [0.75, 1.5], s: '2x = 0', tone: 'info' },
          { at: [1.8, -0.4], s: '2y = 0', tone: 'vio' },
        ],
        pts: [{ x: 0, y: 0, tone: 'ok', label: 'CR yalnız burada' }],
      },
    },
    {
      k: 'quiz',
      text: '$u(x, y) = x^2 + a y^2$ fonksiyonu hangi $a$ değeri için harmoniktir?',
      options: ['$1$', '$0$', '$-1$', '$2$', '$-2$'],
      answer: 2,
      why: '$u_{xx} + u_{yy} = 2 + 2a = 0$ $\\iff$ $a = -1$. Gerçekten $x^2 - y^2 = \\mathrm{Re}(z^2)$. $a = 1$ ise $\\Delta u = 4$: $x^2 + y^2$ harmonik değil.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1752 – 1851',
      who: 'd\'Alembert, Euler, Cauchy ve Riemann',
      text: 'Denklemler ilk kez d\'Alembert\'in akışkanların direnci üzerine 1752 çalışmasında göründü. Euler onları karmaşık integral hesabında kullandı.\n\nCauchy 1814\'te kuramın merkezine koydu. Riemann 1851 tezinde holomorf fonksiyonu bu denklemlerle tanımladı. Adları bu iki kişiden gelir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- İki boyutlu ideal akışta hız potansiyeli $\\varphi$ ve akım fonksiyonu $\\psi$ bir holomorf fonksiyonun iki parçasıdır; $\\psi$ sabit eğrileri akım çizgileridir.\n- Durgun elektrikte potansiyel harmoniktir; eşpotansiyel çizgiler alan çizgilerine diktir.\n- Bir levhada denge sıcaklığı harmonik bir fonksiyondur.',
      viz: {
        t: 'plot',
        x: [0, 3],
        y: [0, 2.6],
        equal: true,
        field: { f: (x, y) => [2 * x, -2 * y], n: 9 },
        fns: [
          { f: (x) => 0.5 / (2 * x), from: 0.1, tone: 'acc', label: 'z²: köşe akışı, ψ = 2xy sabit' },
          { f: (x) => 2 / (2 * x), from: 0.3, tone: 'acc' },
          { f: (x) => 4 / (2 * x), from: 0.7, tone: 'acc' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- CR: $u_x = v_y$, $u_y = -v_x$.\n- $f\' = u_x + i v_x$.\n- Holomorf fonksiyonun $u$ ve $v$ parçaları harmoniktir; $u = c$ ve $v = d$ eğrileri dik kesişir.\n\nKarıştırma: CR\'yi **bir noktada** sağlamak ile **açık kümede** sağlamak farklıdır.',
    },
  ],
  gens: [
    // harmonic conjugate value
    (r, lv) => {
      const a = r.nz(-3, 3);
      const b = r.nz(-5, 5);
      const c = lv === 2 ? r.nz(-5, 5) : 0;
      const x = r.nz(-3, 3);
      const y = r.nz(-3, 3);
      let u: string;
      let v: (x: number, y: number) => number;
      let vs: string;
      let uv: (x: number, y: number) => number;
      if (lv < 3) {
        u = `${a === 1 ? '' : a === -1 ? '-' : a}(x^2 - y^2) ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x${c ? ` ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}y` : ''}`;
        v = (x, y) => 2 * a * x * y + b * y - c * x;
        vs = `v = ${2 * a}xy ${b < 0 ? '-' : '+'} ${Math.abs(b)}y${c ? ` ${-c < 0 ? '-' : '+'} ${Math.abs(c)}x` : ''}`;
        uv = (x, y) => a * (x * x - y * y) + b * x + c * y;
      } else {
        u = `${a === 1 ? '' : a === -1 ? '-' : a}(x^3 - 3xy^2) ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}(x^2 - y^2)`;
        v = (x, y) => a * (3 * x * x * y - y ** 3) + 2 * b * x * y;
        vs = `v = ${a}(3x^2y - y^3) ${b < 0 ? '-' : '+'} ${Math.abs(2 * b)}xy`;
        uv = (x, y) => a * (x ** 3 - 3 * x * y * y) + b * (x * x - y * y);
      }
      const ans = v(x, y);
      return numQ({
        text: `$u(x, y) = ${u}$ harmoniktir. $v(0, 0) = 0$ olan harmonik eşleniği $v$ için $v(${x}, ${y})$ kaçtır?`,
        ans,
        wrong: [-ans, uv(x, y), v(y, x), ans + 2 * c * x, lv === 3 ? a * (3 * x * x * y - y ** 3) : 2 * a * x * y],
        sol: ['$v_y = u_x$ eşitliğinden $y$\'ye göre integral al.', '$v_x = -u_y$ eşitliğiyle $x$\'e bağlı ek terimi bul.', `$${vs}$`, `$v(${x}, ${y}) = ${ans}$`],
      });
    },
    // the parameter that makes u harmonic
    (r, lv) => {
      const pp = r.nz(-6, 6);
      const q = r.nz(-5, 5);
      if (lv === 1)
        return numQ({
          text: `$u(x, y) = ${pp === 1 ? '' : pp === -1 ? '-' : pp}x^2 + a y^2 ${q < 0 ? '-' : '+'} ${Math.abs(q)}x$ hangi $a$ için harmoniktir?`,
          ans: -pp,
          wrong: [pp, 0, -2 * pp, pp + q],
          sol: [`$u_{xx} = ${2 * pp}$, $u_{yy} = 2a$`, `$${2 * pp} + 2a = 0$ $\\implies$ $a = ${-pp}$`],
        });
      if (lv === 2)
        return numQ({
          text: `$u(x, y) = ${pp === 1 ? '' : pp === -1 ? '-' : pp}x^3 + a x y^2$ hangi $a$ için harmoniktir?`,
          ans: -3 * pp,
          wrong: [-pp, 3 * pp, -6 * pp, pp],
          sol: [`$u_{xx} = ${6 * pp}x$, $u_{yy} = 2ax$`, `$${6 * pp}x + 2ax = 0$ her $x$ için: $a = ${-3 * pp}$`],
        });
      return fq({
        text: `$u(x, y) = ${pp === 1 ? '' : pp === -1 ? '-' : pp}x^2y + a y^3$ hangi $a$ için harmoniktir?`,
        ans: [-pp, 3],
        wrong: [[-pp, 1], [pp, 3], [-pp, 6], [-2 * pp, 3], [-3 * pp, 1]],
        sol: [`$u_{xx} = ${2 * pp}y$, $u_{yy} = 6ay$`, `$${2 * pp}y + 6ay = 0$ $\\implies$ $a = ${fr(-pp, 3)}$`],
      });
    },
    // f' from u and v
    (r, lv) => {
      const x0 = r.nz(-3, 3);
      const y0 = r.nz(-3, 3);
      const askRe = r.bool();
      if (lv < 3) {
        const b = r.nz(-5, 5);
        const ux = 2 * x0 + b;
        const vx = 2 * y0;
        const ans = askRe ? ux : vx;
        return numQ({
          text: `$f = u + iv$, $u = x^2 - y^2 ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x$, $v = 2xy ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y$. $f\'(${ctex([x0, y0])})$ sayısının ${askRe ? 'gerçel' : 'sanal'} kısmı kaçtır?`,
          ans,
          wrong: [askRe ? vx : ux, -2 * y0, askRe ? x0 * x0 - y0 * y0 + b * x0 : 2 * x0 * y0 + b * y0, -ans, ans + b],
          sol: ['CR sağlanıyor; $f\' = u_x + i v_x$.', `$u_x = 2x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$, $v_x = 2y$`, `$(${x0}, ${y0})$\'da: $f\' = ${ctex([ux, vx])}$`, `Yanıt: $${ans}$`],
        });
      }
      const ux = 3 * x0 * x0 - 3 * y0 * y0;
      const vx = 6 * x0 * y0;
      const ans = askRe ? ux : vx;
      return numQ({
        text: `$f = u + iv$, $u = x^3 - 3xy^2$, $v = 3x^2y - y^3$. $f\'(${ctex([x0, y0])})$ sayısının ${askRe ? 'gerçel' : 'sanal'} kısmı kaçtır?`,
        ans,
        wrong: [askRe ? vx : ux, -6 * x0 * y0 === ans ? ans + 3 : -6 * x0 * y0, askRe ? x0 ** 3 - 3 * x0 * y0 * y0 : 3 * x0 * x0 * y0 - y0 ** 3, -ans, ans + 6],
        sol: ['$f\' = u_x + i v_x$', '$u_x = 3x^2 - 3y^2$, $v_x = 6xy$', `$(${x0}, ${y0})$\'da: $f\' = ${ctex([ux, vx])}$ (gerçekten $f = z^3$, $f\' = 3z^2$)`, `Yanıt: $${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Eğri boyunca integral
const kontur: Lesson = {
  id: 'uni-kontur',
  goal: 'Bir eğriyi parametreleyip üzerinde karmaşık integral hesaplayabilir, $\\oint \\frac{dz}{z} = 2\\pi i$ sonucunu türetebilir ve ilkel fonksiyon varsa sonucun yoldan bağımsız olduğunu kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Gerçel integralde $a$\'dan $b$\'ye tek yol var: sayı doğrusu. Karmaşık düzlemde $0$\'dan $1 + i$\'ye sonsuz yol var: düz çizgi, kırık çizgi, yay.\n\nİntegrali bir **yol** boyunca tanımlamalıyız. Sonra şunu soracağız: sonuç yola bağlı mı?',
      viz: {
        t: 'plot',
        x: [-0.4, 1.7],
        y: [-0.3, 1.35],
        equal: true,
        segs: [
          { a: [0, 0], b: [1, 1], arrow: true, tone: 'acc' },
          { a: [0, 0], b: [1, 0], tone: 'info' },
          { a: [1, 0], b: [1, 1], arrow: true, tone: 'info' },
        ],
        curves: [{ p: (s) => [1 + Math.cos(Math.PI - s), Math.sin(Math.PI - s)], t: [0, Math.PI / 2], arrow: true, tone: 'vio' }],
        pts: [{ x: 0, y: 0, tone: 'fg', label: '0' }, { x: 1, y: 1, tone: 'fg', label: '1 + i' }],
        texts: [{ at: [0.62, 0.42], s: 'düz', tone: 'acc' }, { at: [1.3, 0.3], s: 'kırık', tone: 'info' }, { at: [0.05, 0.85], s: 'yay', tone: 'vio' }],
      },
    },
    {
      k: 'explain',
      text: 'Eğri $\\gamma: [a, b] \\to \\mathbb{C}$, türevli bir parametrelemedir. $f$, $\\gamma$ üzerinde sürekli olsun.\n\n$$\\int_\\gamma f(z)\\,dz = \\int_a^b f(\\gamma(t))\\,\\gamma\'(t)\\,dt$$\n\nKapalı eğri ($\\gamma(a) = \\gamma(b)$) için $\\oint$ yazılır. Birim çember: $\\gamma(t) = e^{it}$, $0 \\le t \\le 2\\pi$, saat yönünün tersine.',
      rule: 'Eğri boyunca integral: $\\int_\\gamma f\\,dz = \\int_a^b f(\\gamma(t))\\,\\gamma\'(t)\\,dt$.',
    },
    {
      k: 'example',
      text: 'Temel hesap: $\\oint_{|z| = 1} \\frac{dz}{z}$.',
      viz: {
        t: 'dyn',
        param: { label: '$t$', min: 0, max: 360, step: 15, value: 60, unit: '°' },
        play: true,
        view: (d) => {
          const t = (d * Math.PI) / 180;
          const P: [number, number] = [Math.cos(t), Math.sin(t)];
          return {
            t: 'plot',
            x: [-1.9, 1.9],
            y: [-1.9, 1.9],
            equal: true,
            curves: [{ p: circ(0, 0, 1), t: [0, TAU], tone: 'dim', dash: true }, ...(d > 0 ? [{ p: circ(0, 0, 1), t: [0, t] as [number, number], tone: 'acc' as const, arrow: true }] : [])],
            segs: [
              { a: [0, 0], b: P, tone: 'info', label: 'γ(t)' },
              { a: P, b: [P[0] - 0.7 * P[1], P[1] + 0.7 * P[0]], arrow: true, tone: 'vio', label: 'γ′(t)' },
            ],
            pts: [{ x: P[0], y: P[1], tone: 'acc' }],
          };
        },
        caption: (d) => `$t = ${d}^\\circ$: $\\frac{1}{\\gamma(t)} \\cdot \\gamma\'(t) = e^{-it} \\cdot ie^{it} = i$, her $t$ için aynı.`,
      },
      lines: [
        '$\\gamma(t) = e^{it}$, $\\gamma\'(t) = ie^{it}$, $0 \\le t \\le 2\\pi$',
        '$f(\\gamma(t)) = \\frac{1}{e^{it}} = e^{-it}$',
        'İntegrand: $e^{-it} \\cdot ie^{it} = i$',
        '$\\int_0^{2\\pi} i\\,dt = 2\\pi i$',
        'Sonuç sıfır değil: $\\frac{1}{z}$, $0$ etrafında "bir tur" sayar.',
      ],
    },
    {
      k: 'quiz',
      text: '$\\oint_{|z| = 3} \\frac{dz}{z}$ kaçtır?',
      viz: {
        t: 'plot',
        x: [-4, 4],
        y: [-3.6, 3.6],
        equal: true,
        curves: [{ p: circ(0, 0, 3), t: [0, TAU], tone: 'acc', arrow: true, label: '|z| = 3' }],
        pts: [{ x: 0, y: 0, tone: 'vio', label: '0' }],
      },
      options: ['$6\\pi i$', '$2\\pi i$', '$2\\pi$', '$0$', '$\\frac{2\\pi i}{3}$'],
      answer: 1,
      why: '$\\gamma = 3e^{it}$: $\\frac{1}{3e^{it}} \\cdot 3ie^{it} = i$. Yarıçap sadeleşir; sonuç yine $2\\pi i$. $2\\pi$, $i$\'yi unutmaktır; $6\\pi i$, yarıçapla çarpmaktır.',
    },
    {
      k: 'explain',
      text: 'Genel: $\\oint_{|z| = 1} z^n\\,dz = \\int_0^{2\\pi} i e^{i(n+1)t}\\,dt$. Sürgüyle $n$\'yi seç; grafik integrandın $\\cos((n + 1)t)$ kısmı.\n\nPozitif ve negatif alanlar birbirini götürür. Yalnız $n = -1$ için integrand sabittir.',
      rule: '$\\oint_{|z| = r} z^n\\,dz = 0$ ($n \\ne -1$), $\\oint_{|z| = r} \\frac{dz}{z} = 2\\pi i$.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: -3, max: 3, step: 1, value: 1 },
        view: (n) => ({
          t: 'plot',
          x: [0, 6.5],
          y: [-1.3, 1.3],
          fns: [{ f: (t) => Math.cos((n + 1) * t), from: 0, to: 2 * Math.PI, tone: 'acc', label: n === -1 ? 'cos 0 = 1' : `cos(${n + 1}t)` }],
          area: { f: (t) => Math.cos((n + 1) * t), from: 0, to: 2 * Math.PI, tone: 'info' },
          vlines: [2 * Math.PI],
          xLabel: 't',
        }),
        caption: (n) => (n === -1 ? '$n = -1$: integrand sabit, $\\oint \\frac{dz}{z} = 2\\pi i$.' : `$n = ${n}$: alanlar birbirini götürür, $\\oint z^{${n}}\\,dz = 0$.`),
      },
    },
    {
      k: 'example',
      text: '$\\int \\bar z\\,dz$, $0$\'dan $1 + i$\'ye iki farklı yoldan.',
      viz: {
        t: 'dyn',
        param: { label: 'Bükülme $k$', min: -1, max: 1, step: 0.25, value: 0.5 },
        view: (k) => ({
          t: 'plot',
          x: [-0.4, 1.5],
          y: [-0.4, 1.4],
          equal: true,
          segs: [{ a: [0, 0], b: [1, 1], tone: 'dim', dash: true }],
          // gamma(t) = (1 + i)t + 2k(-1 + i)t(1 - t)
          curves: [{ p: (t) => [t - 2 * k * t * (1 - t), t + 2 * k * t * (1 - t)], t: [0, 1], arrow: true, tone: 'acc' }],
          pts: [{ x: 0, y: 0, tone: 'fg', label: '0' }, { x: 1, y: 1, tone: 'fg', label: '1 + i' }],
        }),
        caption: (k) => `${k === 0 ? 'Düz yol. ' : ''}$\\int_\\gamma z\\,dz = i$ hep aynı; $\\int_\\gamma \\bar z\\,dz = ${k === 0 ? '1' : `1 ${k > 0 ? '-' : '+'} ${fr(Math.abs(16 * k), 12) === '1' ? '' : fr(Math.abs(16 * k), 12)}i`}$ değişir.`,
      },
      lines: [
        'Düz yol: $\\gamma = (1 + i)t$, $\\bar \\gamma = (1 - i)t$, $\\gamma\' = 1 + i$',
        '$\\int_0^1 (1 - i)(1 + i)\\,t\\,dt = \\int_0^1 2t\\,dt = 1$',
        'Kırık yol: önce $0 \\to 1$ ($z = x$): $\\int_0^1 x\\,dx = \\frac{1}{2}$',
        'Sonra $1 \\to 1 + i$ ($z = 1 + iy$, $dz = i\\,dy$): $\\int_0^1 (1 - iy)\\,i\\,dy = i + \\frac{1}{2}$',
        'Toplam $1 + i$. İki yol farklı sonuç verdi: $\\bar z$ için integral yola bağlı.',
      ],
    },
    {
      k: 'explain',
      text: '$F\' = f$ olan holomorf bir $F$ (ilkel fonksiyon) varsa\n\n$$\\int_\\gamma f\\,dz = F(\\text{bitiş}) - F(\\text{başlangıç})$$\n\nNeden: $\\frac{d}{dt}F(\\gamma(t)) = f(\\gamma(t))\\gamma\'(t)$. Sonuç yoldan bağımsız; kapalı eğride $0$. $\\oint \\frac{dz}{z} \\ne 0$ olduğundan $\\frac{1}{z}$\'nin $\\mathbb{C} \\setminus \\{0\\}$\'da ilkeli yok.',
      rule: 'İlkel varsa: $\\int_\\gamma f\\,dz = F(z_1) - F(z_0)$, yoldan bağımsız; kapalı eğride integral $0$.',
    },
    {
      k: 'input',
      text: '$\\int_\\gamma z^2\\,dz$ integralini $0$\'dan $1 + i$\'ye giden herhangi bir yolda hesapla. Sonucun **gerçel kısmı** kaçtır? (Kesir yaz.)',
      viz: {
        t: 'plot',
        x: [-0.4, 1.7],
        y: [-0.3, 1.35],
        equal: true,
        segs: [{ a: [0, 0], b: [1, 1], arrow: true, tone: 'acc' }],
        curves: [{ p: (s) => [1 + Math.cos(Math.PI - s), Math.sin(Math.PI - s)], t: [0, Math.PI / 2], arrow: true, tone: 'vio' }],
        pts: [{ x: 0, y: 0, tone: 'fg', label: '0' }, { x: 1, y: 1, tone: 'fg', label: '1 + i' }],
        texts: [{ at: [0.65, 0.4], s: 'γ₁', tone: 'acc' }, { at: [0.1, 0.85], s: 'γ₂', tone: 'vio' }],
      },
      answer: '-2/3',
      hints: ['İlkel: $F(z) = \\frac{z^3}{3}$', '$(1 + i)^2 = 2i$, $(1 + i)^3 = 2i(1 + i)$'],
      solution: '$(1 + i)^3 = -2 + 2i$. Sonuç $\\frac{-2 + 2i}{3}$; gerçel kısım $-\\frac{2}{3}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Yön önemlidir. Çemberi saat yönünde dolaşırsan $\\oint \\frac{dz}{z} = -2\\pi i$ olur: ters yön işareti değiştirir.\n\nAyrıca $|\\int_\\gamma f\\,dz| \\le L \\cdot \\max_\\gamma |f|$ ($L$: eğrinin uzunluğu). Bu "ML eşitsizliği" integrali hesaplamadan sınırlar.',
      viz: {
        t: 'plot',
        x: [-2.2, 2.2],
        y: [-1.9, 1.9],
        equal: true,
        curves: [
          { p: circ(0, 0, 1), t: [0, TAU], arrow: true, tone: 'acc', label: 'saat yönü tersi: 2πi' },
          { p: (t) => [1.6 * Math.cos(t), -1.6 * Math.sin(t)], t: [0, TAU], arrow: true, tone: 'err', label: 'saat yönü: −2πi' },
        ],
        pts: [{ x: 0, y: 0, tone: 'vio', label: '0' }],
      },
      rule: 'ML eşitsizliği: $\\left|\\int_\\gamma f\\,dz\\right| \\le L \\cdot \\max_\\gamma |f|$. Yön tersine dönünce integralin işareti değişir.',
    },
    {
      k: 'quiz',
      text: '$\\oint_{|z - 2| = 1} \\frac{dz}{z}$ (saat yönünün tersine) kaçtır?',
      options: ['$2\\pi i$', '$-2\\pi i$', '$\\pi i$', '$4\\pi i$', '$0$'],
      answer: 4,
      why: 'Çember $1 \\le |z| \\le 3$ bölgesinde, $0$\'ı çevrelemiyor. Bu bölgeyi içeren, $0$\'ı dışarıda bırakan bir diskte $\\frac{1}{z}$\'nin ilkeli ($\\log z$\'nin bir dalı) var: kapalı eğride integral $0$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1825',
      who: 'Augustin-Louis Cauchy',
      text: 'Cauchy, sınırları karmaşık sayı olan integraller üzerine bir inceleme yayımladı. İki noktayı birleştiren farklı yolların ne zaman aynı sonucu verdiğini sordu.\n\nYanıt, yolların arasında fonksiyonun "bozulduğu" bir nokta olup olmamasına bağlıydı. Karmaşık analizin bel kemiği bu soruydu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Kanadın çevresindeki dolaşım $\\oint$ ile hesaplanır; kaldırma kuvveti dolaşımla orantılıdır (Kutta–Joukowski teoremi).\n- Kontrol mühendisliğinde Nyquist ölçütü, bir eğrinin bir noktayı kaç kez dolandığını sayarak sistemin kararlılığına karar verir.\n- Ters Laplace dönüşümü, karmaşık düzlemde dikey bir doğru boyunca integraldir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\int_\\gamma f\\,dz = \\int f(\\gamma(t))\\gamma\'(t)\\,dt$.\n- $\\oint z^n\\,dz = 0$ ($n \\ne -1$), $\\oint \\frac{dz}{z} = 2\\pi i$.\n- İlkel varsa integral yoldan bağımsızdır.\n\nKarıştırma: $\\frac{1}{z}$ sıfır dışında holomorftur ama **ilkeli yoktur**; $\\oint \\frac{dz}{z} \\ne 0$ bunun kanıtıdır.',
      viz: {
        t: 'plot',
        x: [0, 7],
        y: [-1.3, 1.5],
        piTicks: true,
        xLabel: 't',
        fns: [
          { f: () => 1, from: 0, to: 2 * Math.PI, tone: 'acc', label: 'n = −1: alan 2π' },
          { f: (t) => Math.cos(2 * t), from: 0, to: 2 * Math.PI, tone: 'info', label: 'n = 1: alan 0' },
        ],
        areas: [{ f: (t) => Math.cos(2 * t), from: 0, to: 2 * Math.PI, tone: 'info' }],
      },
    },
  ],
  gens: [
    // integral along any path via an antiderivative
    (r, lv) => {
      const z1: Cx = lv === 1 ? [0, 0] : [r.int(-2, 2), r.int(-2, 2)];
      let z2: Cx = [r.int(-2, 3), r.nz(-2, 2)];
      if (z2[0] === z1[0] && z2[1] === z1[1]) z2 = [z2[0] + 1, z2[1]];
      const askRe = r.bool();
      let val: [Cx, number];
      let ftex: string;
      let Ftex: string;
      if (lv < 3) {
        const a = r.nz(-4, 4);
        const b = r.int(-4, 4);
        // a(z2^2 - z1^2)/2 + b(z2 - z1), kept over denominator 2
        const sq = csub(cpow(z2, 2), cpow(z1, 2));
        const lin = csub(z2, z1);
        val = [cadd(cmul([a, 0], sq), cmul([2 * b, 0], lin)), 2];
        ftex = `${a === 1 ? '' : a === -1 ? '-' : a}z${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : ''}`;
        Ftex = `F(z) = ${fr(a, 2)}z^2${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}z` : ''}`;
      } else {
        val = [csub(cpow(z2, 3), cpow(z1, 3)), 3];
        ftex = 'z^2';
        Ftex = 'F(z) = \\frac{z^3}{3}';
      }
      const [num, den] = val;
      const ans: [number, number] = askRe ? [num[0], den] : [num[1], den];
      return fq({
        text: `$\\int_\\gamma (${ftex})\\,dz$ integralini $z_1 = ${ctex(z1)}$ noktasından $z_2 = ${ctex(z2)}$ noktasına giden düz yolda hesapla. Sonucun **${askRe ? 'gerçel' : 'sanal'} kısmı** kaçtır?`,
        ans,
        wrong: [askRe ? [num[1], den] : [num[0], den], [-ans[0], ans[1]], [ans[0], 1], [ans[0] + den, den], [2 * ans[0] + 1, den]],
        sol: [`İlkel: $${Ftex}$. Sonuç yoldan bağımsız.`, `$F(${ctex(z2)}) - F(${ctex(z1)}) = ${fr(num[0], den)} ${num[1] < 0 ? '-' : '+'} ${fr(Math.abs(num[1]), den)}i$`, `Yanıt: $${fr(ans[0], ans[1])}$`],
      });
    },
    // closed integrals of A/(z - a) + B/(z - b)
    (r, lv) => {
      const R = r.int(2, 4);
      const a = r.int(-R + 1, R - 1);
      let b = r.pick([R + 1, R + 2, -R - 1, -R - 2]);
      if (lv === 2 && r.bool()) b = a === 0 ? 1 : 0;
      const A = r.nz(-5, 5);
      let B = r.nz(-5, 5);
      if (B === -A) B++;
      const cw = lv === 3;
      const inside = (p: number) => Math.abs(p) < R;
      const K = (inside(a) ? A : 0) + (inside(b) ? B : 0);
      const k = cw ? -2 * K : 2 * K;
      const right = `$${piI(k)}$`;
      const sgnB = B < 0 ? '-' : '+';
      return mcq({
        text: `$\\oint_{|z| = ${R}} \\left(\\frac{${A}}{z ${a < 0 ? '+' : '-'} ${Math.abs(a)}} ${sgnB} \\frac{${Math.abs(B)}}{z ${b < 0 ? '+' : '-'} ${Math.abs(b)}}\\right) dz$ ${cw ? '(**saat yönünde**)' : '(saat yönünün tersine)'} kaçtır?`.replace('z - 0', 'z').replace('z + 0', 'z'),
        right,
        wrong: four(right, [`$${piI(2 * (A + B))}$`, `$${piI(-k)}$`, `$${piI(k / 2)}$`, '$0$', `$${piI(2 * A)}$`, `$${piI(2 * B)}$`], [`$${piI(4 * K + 2)}$`, `$${piI(k + 2)}$`]),
        sol: [`$\\oint \\frac{dz}{z - p} = 2\\pi i$ eğer $|p| < ${R}$, değilse $0$ (ilkel var).`, `İçeride kalan kutuplar: ${[inside(a) ? `$${a}$` : '', inside(b) ? `$${b}$` : ''].filter(Boolean).join(' ve ') || 'yok'}`, `Katsayılar toplamı $${K}$: $2\\pi i \\cdot ${K}$${cw ? ', yön ters olduğundan işaret değişir' : ''}`, `Sonuç: ${right}`],
      });
    },
    // integrals of conj(z)
    (r, lv) => {
      const R = r.int(1, 6);
      if (lv === 1)
        return numQ({
          text: `$\\oint_{|z| = ${R}} \\bar z\\,dz = k\\pi i$ ise $k$ kaçtır?`,
          ans: 2 * R * R,
          wrong: [R * R, 2 * R, 0, 4 * R * R],
          sol: [`$\\gamma = ${R}e^{it}$, $\\bar\\gamma = ${R}e^{-it}$, $\\gamma\' = ${R}ie^{it}$`, `İntegrand: $${R * R}i$`, `$\\int_0^{2\\pi} ${R * R}i\\,dt = ${2 * R * R}\\pi i$`],
        });
      if (lv === 2)
        return numQ({
          text: `$\\gamma$: $|z| = ${R}$ çemberinin üst yarısı, $${R}$ noktasından $${-R}$ noktasına (saat yönünün tersine). $\\int_\\gamma \\bar z\\,dz = k\\pi i$ ise $k$ kaçtır?`,
          ans: R * R,
          wrong: [2 * R * R, R, 0, (R * R) / 2],
          sol: [`$\\gamma = ${R}e^{it}$, $0 \\le t \\le \\pi$`, `İntegrand: $\\bar\\gamma\\gamma\' = ${R * R}i$`, `$\\int_0^{\\pi} ${R * R}i\\,dt = ${R * R}\\pi i$`],
        });
      const a = r.nz(-4, 4);
      const b = r.nz(-4, 4);
      return fq({
        text: `$\\int_\\gamma \\bar z\\,dz$, $\\gamma$: $0$ noktasından $${ctex([a, b])}$ noktasına düz yol. Sonuç kaçtır?`,
        ans: [a * a + b * b, 2],
        wrong: [[a * a + b * b, 1], [a * a - b * b, 2], [Math.abs(a * b), 1], [a * a + b * b, 4]],
        sol: [`$\\gamma = (${ctex([a, b])})t$, $\\bar\\gamma = (${ctex([a, -b])})t$`, `$\\bar\\gamma\\gamma\' = |${ctex([a, b])}|^2 t = ${a * a + b * b}t$`, `$\\int_0^1 ${a * a + b * b}t\\,dt = ${fr(a * a + b * b, 2)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Cauchy teoremi ve integral formülü
const POLE = 1.5;

const cauchyTeoremi: Lesson = {
  id: 'uni-cauchy-teoremi',
  goal: 'Cauchy teoremiyle hangi kapalı eğri integrallerinin sıfır olduğunu söyleyebilir, Cauchy integral formülüyle integralleri ve türevleri hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\oint z^n\\,dz = 0$ çıktı ($n \\ge 0$). $\\oint e^z\\,dz$ ve $\\oint \\sin z\\,dz$ de $0$. Ama $\\oint \\frac{dz}{z} = 2\\pi i$.\n\nRastlantı mı? Fark şu: $\\frac{1}{z}$, çemberin içinde bir noktada tanımsız. Eğrinin içi "deliksiz" ise integral hep sıfır mı?',
      viz: {
        t: 'table',
        head: ['$f$', '$\\oint_{|z| = 1} f\\,dz$', 'İçte tanımsız'],
        rows: [
          ['$z^n$, $n \\ge 0$', '$0$', 'yok'],
          ['$e^z$', '$0$', 'yok'],
          ['$\\sin z$', '$0$', 'yok'],
          ['$\\frac{1}{z}$', '$2\\pi i$', '$z = 0$'],
        ],
      },
    },
    {
      k: 'explain',
      text: '**Cauchy teoremi**: $D$ basit bağlantılı (deliksiz) açık bir küme, $f$ $D$\'de holomorf, $\\gamma$ $D$ içinde kapalı bir eğri ise\n\n$$\\oint_\\gamma f(z)\\,dz = 0$$',
      viz: {
        t: 'plot',
        x: [-2.8, 2.8],
        y: [-1.9, 1.9],
        equal: true,
        curves: [
          { p: (t) => [2.4 * Math.cos(t) + 0.3 * Math.cos(2 * t), 1.6 * Math.sin(t) + 0.15 * Math.sin(3 * t)], t: [0, TAU], tone: 'dim', dash: true, label: 'D: deliksiz, f holomorf' },
          { p: (t) => [0.3 + 1.2 * Math.cos(t), 0.8 * Math.sin(t) + 0.15 * Math.sin(2 * t)], t: [0, TAU], tone: 'acc', arrow: true, label: 'γ: ∮ f dz = 0' },
        ],
      },
      rule: 'Cauchy teoremi: $f$, deliksiz bir bölgede holomorf ise o bölgedeki her kapalı eğri için $\\oint_\\gamma f\\,dz = 0$.',
    },
    {
      k: 'example',
      text: 'İspat fikri ($f\'$ sürekli varsayımıyla): Green teoremi ve Cauchy–Riemann.',
      viz: {
        t: 'plot',
        x: [-2, 2],
        y: [-1.6, 1.6],
        equal: true,
        areas: [{ f: (x) => Math.sqrt(Math.max(0, 1.44 - x * x)), g: (x) => -Math.sqrt(Math.max(0, 1.44 - x * x)), from: -1.2, to: 1.2, tone: 'info' }],
        curves: [{ p: circ(0, 0, 1.2), t: [0, TAU], tone: 'acc', arrow: true, label: 'sınırda: ∮ f dz' }],
        texts: [{ at: [0, 0.15], s: 'içeride: ∬ 0 dA', tone: 'info' }],
      },
      lines: [
        '$f = u + iv$, $dz = dx + i\\,dy$: $f\\,dz = (u\\,dx - v\\,dy) + i(v\\,dx + u\\,dy)$',
        'Green: $\\oint (P\\,dx + Q\\,dy) = \\iint (Q_x - P_y)\\,dA$',
        'Gerçel kısım: $\\iint (-v_x - u_y)\\,dA$. CR: $u_y = -v_x$, integrand $0$.',
        'Sanal kısım: $\\iint (u_x - v_y)\\,dA$. CR: $u_x = v_y$, integrand $0$.',
        'Sonuç: $\\oint f\\,dz = 0$. Holomorfluk, alan integralini yok ediyor.',
      ],
    },
    {
      k: 'quiz',
      text: '$\\oint_{|z| = 1} e^{z^2} \\cos z\\,dz$ kaçtır?',
      options: ['$2\\pi i$', '$0$', '$\\pi i$', '$2\\pi i e$', 'Hesaplanamaz'],
      answer: 1,
      why: '$e^{z^2}\\cos z$ tam fonksiyondur: birim diskte holomorf. Cauchy teoremi: integral $0$. İlkeli bulmaya gerek yok.',
    },
    {
      k: 'explain',
      text: 'Delik varsa integral yalnız deliğe bakar. Sürgüyle $|z| = r$ çemberinin yarıçapını değiştir; $\\frac{1}{z - 1{,}5}$ fonksiyonunun kutbu $1{,}5$\'te.\n\nÇember kutbu içine alınca integral $2\\pi i$ olur, almazsa $0$. Eğriyi kutbu geçmeden şekil değiştirmek sonucu değiştirmez.',
      viz: {
        t: 'dyn',
        param: { label: 'r', min: 0.5, max: 3, step: 0.25, value: 1 },
        play: true,
        view: (rr) => ({
          t: 'geo',
          pts: { O: [0, 0], P: [POLE, 0] },
          circles: [{ c: 'O', r: rr, tone: rr > POLE ? 'ok' : 'info' }],
          hide: ['O'],
          axes: true,
        }),
        caption: (rr) => (rr === POLE ? 'Çember kutuptan geçiyor: integral tanımsız.' : rr > POLE ? `$r = ${tex(rr)}$: kutup içeride, $\\oint \\frac{dz}{z - 1{,}5} = 2\\pi i$.` : `$r = ${tex(rr)}$: kutup dışarıda, integral $0$.`),
      },
    },
    {
      k: 'explain',
      text: '**Cauchy integral formülü**: $f$, kapalı diskte holomorf, $a$ diskin içinde ise\n\n$$f(a) = \\frac{1}{2\\pi i}\\oint_{\\gamma} \\frac{f(z)}{z - a}\\,dz$$\n\nŞaşırtıcı: diskin içindeki her değer, yalnız sınırdaki değerlerden belirlenir.',
      viz: {
        t: 'plot',
        x: [-2.2, 2.2],
        y: [-1.9, 1.9],
        equal: true,
        curves: [{ p: circ(0, 0, 1.6), t: [0, TAU], tone: 'ok', arrow: true, label: 'γ: f burada biliniyor' }],
        segs: [0, 1, 2, 3, 4, 5].map((k) => ({ a: [1.6 * Math.cos((k * Math.PI) / 3 + 0.3), 1.6 * Math.sin((k * Math.PI) / 3 + 0.3)] as [number, number], b: [0.5, 0.3] as [number, number], tone: 'dim' as const, dash: true })),
        pts: [{ x: 0.5, y: 0.3, tone: 'warn', label: 'f(a) = ?' }],
      },
      rule: 'Cauchy integral formülü: $\\oint_\\gamma \\frac{f(z)}{z - a}\\,dz = 2\\pi i\\,f(a)$ ($a$, $\\gamma$\'nın içinde, $f$ holomorf).',
    },
    {
      k: 'example',
      text: 'Formülün ispat fikri.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 10, step: 1, value: 0 },
        play: true,
        view: (k) => ({
          t: 'plot',
          x: [-2.2, 2.4],
          y: [-1.7, 1.7],
          equal: true,
          curves: [
            { p: (t) => [0.3 + 1.7 * Math.cos(t) + 0.2 * Math.cos(2 * t), 1.4 * Math.sin(t)], t: [0, TAU], tone: 'dim', dash: true, label: 'γ' },
            { p: circ(0.4, 0, 1.1 * 0.72 ** k), t: [0, TAU], tone: 'acc', arrow: true, label: '|z − a| = ε' },
          ],
          pts: [{ x: 0.4, y: 0, tone: 'warn', label: 'a' }],
        }),
        caption: (k) => `$\\varepsilon \\approx ${rd(1.1 * 0.72 ** k)}$: integral değişmez. İkinci terimin sınırı $2\\pi \\max |f(z) - f(a)|$ küçülür.`,
      },
      lines: [
        '$\\frac{f(z)}{z - a}$, $a$ dışında holomorf: $\\gamma$\'yı $a$ çevresinde küçük bir $|z - a| = \\varepsilon$ çemberine büzebilirsin.',
        'Yaz: $\\frac{f(z)}{z - a} = \\frac{f(a)}{z - a} + \\frac{f(z) - f(a)}{z - a}$',
        'Birinci terim: $f(a)\\oint \\frac{dz}{z - a} = 2\\pi i\\,f(a)$',
        'İkinci terim: ML ile en çok $2\\pi\\varepsilon \\cdot \\frac{\\max |f(z) - f(a)|}{\\varepsilon}$',
        '$\\varepsilon \\to 0$ iken süreklilikten bu sınır $0$\'a gider. Kalan: $2\\pi i\\,f(a)$',
      ],
    },
    {
      k: 'input',
      text: '$\\oint_{|z| = 3} \\frac{z^2}{z - 2}\\,dz = k\\pi i$ ise $k$ kaçtır?',
      viz: {
        t: 'plot',
        x: [-3.8, 3.8],
        y: [-3.5, 3.5],
        equal: true,
        curves: [{ p: circ(0, 0, 3), t: [0, TAU], tone: 'acc', arrow: true, label: '|z| = 3' }],
        pts: [{ x: 2, y: 0, tone: 'vio', label: 'a = 2' }],
      },
      answer: 8,
      hints: ['$a = 2$, çemberin içinde. $f(z) = z^2$ tam fonksiyon.', 'Formül: $2\\pi i\\,f(2)$'],
      solution: '$2\\pi i \\cdot 2^2 = 8\\pi i$. $k = 8$.',
    },
    {
      k: 'explain',
      text: 'Formülü $a$\'ya göre türevle (integralin içinde):\n\n$$f^{(n)}(a) = \\frac{n!}{2\\pi i}\\oint_\\gamma \\frac{f(z)}{(z - a)^{n+1}}\\,dz$$\n\nSağ taraf her $n$ için anlamlı: holomorf bir fonksiyon **sonsuz kez** türevlidir. Gerçel analizde böyle bir garanti yok.',
      viz: {
        t: 'table',
        head: ['$n$', '$\\oint_\\gamma \\frac{f(z)}{(z - a)^{n+1}}\\,dz$'],
        rows: [
          ['$0$', '$2\\pi i\\,f(a)$'],
          ['$1$', '$2\\pi i\\,f\'(a)$'],
          ['$2$', '$\\pi i\\,f\'\'(a)$'],
          ['$3$', '$\\frac{\\pi i}{3}\\,f\'\'\'(a)$'],
        ],
      },
      rule: 'Türev formülü: $\\oint_\\gamma \\frac{f(z)}{(z - a)^{n+1}}\\,dz = \\frac{2\\pi i}{n!} f^{(n)}(a)$.',
    },
    {
      k: 'quiz',
      text: '$\\oint_{|z| = 1} \\frac{\\cos z}{z^3}\\,dz$ kaçtır?',
      options: ['$\\pi i$', '$0$', '$-\\pi i$', '$-2\\pi i$', '$2\\pi i$'],
      answer: 2,
      why: '$n = 2$, $a = 0$: $\\frac{2\\pi i}{2!}(\\cos)\'\'(0) = \\pi i \\cdot (-1) = -\\pi i$. $-2\\pi i$, $2!$\'e bölmeyi unutmaktır; $\\pi i$, türevin işaretini kaçırmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1825 ve 1831',
      who: 'Augustin-Louis Cauchy',
      text: 'Cauchy 1825\'te iki uç noktası aynı olan yolların, arada fonksiyonun bozulduğu nokta yoksa aynı integrali verdiğini gösterdi. Teorem buradan doğdu.\n\nİntegral formülü 1831\'de, Torino\'da geçirdiği sürgün yıllarında yazdığı çalışmalarda yer aldı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Liouville teoremi (sınırlı tam fonksiyon sabittir) formülden çıkar; buradan cebirin temel teoremi kısa yoldan ispatlanır.\n- Sayısal yöntemler bir polinomun bir bölgedeki kök sayısını $\\frac{1}{2\\pi i}\\oint \\frac{p\'}{p}\\,dz$ ile sayar.\n- Kuantum fiziğinde Green fonksiyonları ve Feynman yayıcıları bu formülle hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Cauchy teoremi: deliksiz bölgede holomorf ise $\\oint f\\,dz = 0$.\n- $\\oint \\frac{f(z)}{z - a}dz = 2\\pi i\\,f(a)$.\n- $\\oint \\frac{f(z)}{(z - a)^{n+1}}dz = \\frac{2\\pi i}{n!}f^{(n)}(a)$.\n\nKarıştırma: integral $0$ çıkması teoremin **sonucudur**, koşulu değil; $\\oint \\frac{dz}{z^2} = 0$ ama $\\frac{1}{z^2}$ diskte holomorf değil.',
    },
  ],
  gens: [
    // Cauchy integral formula
    (r, lv) => {
      const R = r.int(2, 5);
      const c2 = r.int(1, 3);
      const c1 = r.int(-4, 4);
      const c0 = r.int(-5, 5);
      const pv = (x: number) => c2 * x * x + c1 * x + c0;
      const ptex = `${c2 === 1 ? '' : c2}z^2${c1 ? ` ${c1 < 0 ? '-' : '+'} ${Math.abs(c1) === 1 ? '' : Math.abs(c1)}z` : ''}${c0 ? ` ${c0 < 0 ? '-' : '+'} ${Math.abs(c0)}` : ''}`;
      const den = (a: number) => (a === 0 ? 'z' : `z ${a < 0 ? '+' : '-'} ${Math.abs(a)}`);
      if (lv < 3) {
        const a = lv === 1 ? r.int(-R + 1, R - 1) : r.pick([r.int(-R + 1, R - 1), R + r.int(1, 3), -R - r.int(1, 3)]);
        const ins = Math.abs(a) < R;
        const k = ins ? 2 * pv(a) : 0;
        return fq({
          text: `$\\oint_{|z| = ${R}} \\frac{${ptex}}{${den(a)}}\\,dz = k\\pi i$ ise $k$ kaçtır?`,
          ans: [k, 1],
          wrong: [[ins ? 0 : 2 * pv(a), 1], [pv(a), 1], [2 * pv(-a), 1], [2 * pv(0), 1], [k + 2, 1]],
          sol: [ins ? `$a = ${a}$ çemberin içinde; pay tam fonksiyon.` : `$a = ${a}$ çemberin dışında: integrand diskte holomorf.`, ins ? `Formül: $2\\pi i \\cdot f(${a}) = 2\\pi i \\cdot ${pv(a)}$` : 'Cauchy teoremi: integral $0$.', `$k = ${k}$`],
        });
      }
      const a = r.int(-R + 1, R - 1);
      const b = R + r.int(1, 3);
      return fq({
        text: `$\\oint_{|z| = ${R}} \\frac{${ptex}}{(${den(a)})(${den(b)})}\\,dz = k\\pi i$ ise $k$ kaçtır?`,
        ans: [2 * pv(a), a - b],
        wrong: [[2 * pv(a), b - a], [2 * pv(a) + 2 * pv(b), a - b], [pv(a), a - b], [2 * pv(b), b - a], [2 * pv(a), 1]],
        sol: [`Yalnız $${a}$ içeride ($|${b}| > ${R}$).`, `$g(z) = \\frac{${ptex}}{${den(b)}}$ diskte holomorf: integral $2\\pi i\\,g(${a})$`, `$g(${a}) = \\frac{${pv(a)}}{${a - b}}$`, `$k = ${fr(2 * pv(a), a - b)}$`],
      });
    },
    // derivative formula
    (r, lv) => {
      if (lv < 3) {
        const m = r.int(3, 6);
        const a = r.nz(-2, 2);
        const n = lv === 1 ? 1 : 2;
        const R = Math.abs(a) + 1;
        const deriv = n === 1 ? m * a ** (m - 1) : m * (m - 1) * a ** (m - 2);
        const k = (2 * deriv) / fact(n);
        return fq({
          text: `$\\oint_{|z| = ${R}} \\frac{z^{${m}}}{(z ${a < 0 ? '+' : '-'} ${Math.abs(a)})^{${n + 1}}}\\,dz = k\\pi i$ ise $k$ kaçtır?`,
          ans: [k, 1],
          wrong: [[2 * deriv, 1], [deriv, 1], [2 * a ** m, 1], [2 * comb(m, n + 1) * a ** (m - n - 1), 1], [-k, 1]],
          sol: [`Türev formülü, $n = ${n}$, $a = ${a}$: $\\frac{2\\pi i}{${n}!} f^{(${n})}(${a})$`, `$f = z^{${m}}$: $f^{(${n})}(${a}) = ${deriv}$`, `$k = \\frac{2 \\cdot ${deriv}}{${fact(n)}} = ${k}$`],
        });
      }
      const c = r.nz(-3, 3);
      const n = r.int(2, 3);
      return fq({
        text: `$\\oint_{|z| = 1} \\frac{e^{${c}z}}{z^{${n + 1}}}\\,dz = k\\pi i$ ise $k$ kaçtır?`,
        ans: [2 * c ** n, fact(n)],
        wrong: [[2 * c ** n, 1], [c ** n, fact(n)], [2 * c ** (n + 1), fact(n + 1)], [2, fact(n)], [2 * c ** n, n]],
        sol: [`$f = e^{${c}z}$, $a = 0$, $n = ${n}$`, `$f^{(${n})}(0) = ${c}^{${n}} = ${c ** n}$`, `$\\frac{2\\pi i}{${n}!} \\cdot ${c ** n}$: $k = ${fr(2 * c ** n, fact(n))}$`],
      });
    },
    // which integral is not zero
    (r) => {
      const R = r.int(1, 4);
      const a = R + r.int(1, 3);
      const b = r.int(0, R - 1);
      const nz: [string, string][] = [
        [`$\\oint_{|z| = ${R}} \\frac{dz}{z}$`, '$2\\pi i$.'],
        [`$\\oint_{|z| = ${R}} \\frac{e^z}{z}\\,dz$`, 'Formül: $2\\pi i\\,e^0 = 2\\pi i$.'],
        [`$\\oint_{|z| = ${R}} \\bar z\\,dz$`, `$\\bar z$ holomorf değil; değer $${2 * R * R}\\pi i$.`],
        [`$\\oint_{|z| = ${R}} \\frac{\\cos z}{z - ${b}}\\,dz$`.replace('z - 0', 'z'), `$${b}$ içeride: $2\\pi i\\cos ${b} \\ne 0$.`],
        [`$\\oint_{|z| = ${R}} \\frac{z^2 + 1}{z}\\,dz$`, 'Formül: $2\\pi i \\cdot 1$.'],
      ];
      const zero = [`$\\oint_{|z| = ${R}} z^{${a}}\\,dz$`, `$\\oint_{|z| = ${R}} e^{z}\\,dz$`, `$\\oint_{|z| = ${R}} \\frac{dz}{z^2}$`, `$\\oint_{|z| = ${R}} \\frac{dz}{z - ${a}}$`, `$\\oint_{|z| = ${R}} \\frac{\\sin z}{z}\\,dz$`, `$\\oint_{|z| = ${R}} \\frac{e^z}{z - ${a}}\\,dz$`];
      const [right, why] = r.pick(nz);
      return mcq({
        text: 'Saat yönünün tersine alınan bu integrallerden hangisi **sıfırdan farklıdır**?',
        right,
        wrong: r.shuffle(zero).slice(0, 4),
        sol: [why, `Diğerleri: holomorf integrand (Cauchy), dışarıdaki kutup ($${a}$), ilkeli olan $\\frac{1}{z^2}$ ($-\\frac{1}{z}$) ya da kaldırılabilir tekillik ($\\frac{\\sin z}{z}$): hepsi $0$.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Laurent serisi ve rezidü
const rezidu: Lesson = {
  id: 'uni-rezidu',
  goal: 'Laurent serisinden rezidüyü okuyabilir, basit kutuptaki rezidüyü hesaplayabilir ve rezidü teoremiyle gerçel integralleri bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\int_{-\\infty}^{\\infty} \\frac{dx}{x^4 + 1}$ gibi integrallerin ilkeli çok uğraştırır. Karmaşık düzleme çıkınca bunlar birkaç satırda biter.\n\nAnahtar: bir fonksiyonun kutbu çevresindeki tek bir katsayı, **rezidü**.',
      viz: {
        t: 'plot',
        x: [-4, 4],
        y: [-0.2, 1.3],
        fns: [{ f: (x) => 1 / (x ** 4 + 1), tone: 'acc', label: 'y = 1/(x⁴ + 1)' }],
        area: { f: (x) => 1 / (x ** 4 + 1), from: -4, to: 4, tone: 'acc' },
        texts: [{ at: [0, 0.3], s: 'alan = ?', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      text: '$f$, $0 < |z - a| < R$ halkasında holomorf olsun. O zaman $f$ negatif kuvvetleri de içeren bir seriye açılır:\n\n$$f(z) = \\sum_{n = -\\infty}^{\\infty} c_n (z - a)^n$$\n\nBu, **Laurent serisi**dir. Örnek: $\\frac{e^z}{z^2} = \\frac{1}{z^2} + \\frac{1}{z} + \\frac{1}{2} + \\frac{z}{6} + \\dots$',
      viz: {
        t: 'plot',
        x: [-2.2, 2.2],
        y: [-1.8, 1.8],
        equal: true,
        areas: [{ f: (x) => Math.sqrt(Math.max(0, 2.25 - x * x)), g: (x) => -Math.sqrt(Math.max(0, 2.25 - x * x)), from: -1.5, to: 1.5, tone: 'acc' }],
        curves: [{ p: circ(0, 0, 1.5), t: [0, TAU], tone: 'dim', dash: true }],
        segs: [{ a: [0, 0], b: [1.06, 1.06], tone: 'dim', label: 'R' }],
        pts: [{ x: 0, y: 0, open: true, tone: 'vio', label: 'a: kutup' }],
        texts: [{ at: [0, -0.8], s: '0 < |z − a| < R' }],
      },
      rule: 'Laurent serisi: kutbun çevresindeki halkada $f = \\sum_{n = -\\infty}^{\\infty} c_n (z - a)^n$.',
    },
    {
      k: 'explain',
      text: '$c_{-1}$ katsayısına $f$\'nin $a$\'daki **rezidüsü** denir: $\\mathrm{Res}(f, a)$. Neden özel? Seriyi terim terim integralle: $\\oint (z - a)^n dz$, yalnız $n = -1$ için sıfırdan farklı.\n\n**Rezidü teoremi**: $\\oint_\\gamma f\\,dz = 2\\pi i \\sum \\mathrm{Res}(f, a_k)$, toplam $\\gamma$\'nın içindeki kutuplar üzerinden.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-2, 2],
        equal: true,
        curves: [{ p: (t) => [2.1 * Math.cos(t), 1.35 * Math.sin(t)], t: [0, TAU], tone: 'acc', arrow: true, label: 'γ' }],
        pts: [
          { x: -1, y: 0.4, tone: 'vio', label: 'a₁' },
          { x: 0.9, y: -0.5, tone: 'vio', label: 'a₂' },
          { x: 2.5, y: 1.5, tone: 'dim', label: 'a₃: dışarıda' },
        ],
        texts: [{ at: [0, -1.75], s: '∮ = 2πi (Res a₁ + Res a₂)' }],
      },
      rule: 'Rezidü teoremi: $\\oint_\\gamma f\\,dz = 2\\pi i \\sum_{\\text{içerideki } a_k} \\mathrm{Res}(f, a_k)$; rezidü, Laurent serisinde $c_{-1}$.',
    },
    {
      k: 'quiz',
      text: '$f(z) = \\frac{1}{z(z - 2)}$ fonksiyonunun $z = 0$\'daki rezidüsü kaçtır?',
      options: ['$\\frac{1}{2}$', '$-2$', '$1$', '$-\\frac{1}{2}$', '$0$'],
      answer: 3,
      why: '$z \\cdot f(z) = \\frac{1}{z - 2} \\to -\\frac{1}{2}$ ($z \\to 0$). $\\frac{1}{2}$, işaret hatasıdır; $-2$, kesri ters çevirmektir.',
    },
    {
      k: 'explain',
      text: '**Basit kutup** ($(z - a)^{-1}$ en düşük terim): $\\mathrm{Res}(f, a) = \\lim_{z \\to a} (z - a) f(z)$. $f = \\frac{g}{h}$, $h(a) = 0$, $h\'(a) \\ne 0$ ise $\\mathrm{Res} = \\frac{g(a)}{h\'(a)}$.\n\n$m.$ mertebeden kutupta: $\\mathrm{Res} = \\frac{1}{(m - 1)!}\\lim \\frac{d^{m-1}}{dz^{m-1}}\\left[(z - a)^m f\\right]$.',
      viz: {
        t: 'plot',
        x: [-0.3, 3],
        y: [-5, 8],
        fns: [
          { f: (x) => (x + 3) / (x * x - 1), tone: 'dim', dash: true, label: 'f = (z + 3)/(z² − 1)' },
          { f: (x) => (x + 3) / (x + 1), tone: 'acc', label: '(z − 1)f = (z + 3)/(z + 1)' },
        ],
        pts: [{ x: 1, y: 2, open: true, tone: 'ok', label: 'Res(f, 1) = 2' }],
      },
      rule: 'Basit kutupta $\\mathrm{Res}(f, a) = \\lim_{z \\to a}(z - a)f(z) = \\frac{g(a)}{h\'(a)}$.',
    },
    {
      k: 'explain',
      text: 'Gerçel integral için yarım çember: $[-R, R]$ doğru parçası + üst yarım çember yayı. Sürgüyle $R$\'yi büyüt.\n\n$\\frac{1}{1 + z^2}$\'nin üst yarıdaki kutbu $i$. Yay üzerindeki integral $R \\to \\infty$ iken sıfıra gider.',
      viz: {
        t: 'dyn',
        param: { label: 'R', min: 1.5, max: 6, step: 0.5, value: 2 },
        play: true,
        view: (R) => ({
          t: 'geo',
          pts: { O: [0, 0], A: [R, 0], B: [-R, 0], P: [0, 1] },
          segs: [{ s: 'BA', arrow: true, tone: 'acc' }],
          arcs: [{ c: 'O', from: 'A', to: 'B', tone: 'info' }],
          hide: ['O', 'A', 'B'],
          noName: ['P'],
          ptTone: { P: 'vio' },
          texts: [{ at: [0.35, 1], s: 'i' }],
          axes: true,
        }),
        caption: (R) => `$R = ${tex(R)}$: yay integrali en çok $\\frac{\\pi R}{R^2 - 1} \\approx ${rd((Math.PI * R) / (R * R - 1))}$; doğru parçası $2\\arctan R \\approx ${rd(2 * Math.atan(R))}$, $\\pi \\approx 3{,}142$\'ye yaklaşır.`,
      },
    },
    {
      k: 'example',
      text: '$\\int_{-\\infty}^{\\infty} \\frac{dx}{1 + x^2}$\'yi rezidüyle hesapla.',
      viz: {
        t: 'plot',
        x: [-5, 5],
        y: [-0.15, 1.25],
        fns: [{ f: (x) => 1 / (1 + x * x), tone: 'acc', label: 'y = 1/(1 + x²)' }],
        area: { f: (x) => 1 / (1 + x * x), from: -5, to: 5, tone: 'acc' },
        texts: [{ at: [0, 0.3], s: '−∞..∞ alan = π' }],
      },
      lines: [
        '$f(z) = \\frac{1}{(z - i)(z + i)}$. Üst yarı düzlemdeki kutup: $i$',
        '$\\mathrm{Res}(f, i) = \\frac{1}{i + i} = \\frac{1}{2i}$',
        'Kapalı eğri (doğru + yay): $\\oint = 2\\pi i \\cdot \\frac{1}{2i} = \\pi$',
        'Yay: $|f| \\le \\frac{1}{R^2 - 1}$, uzunluk $\\pi R$; ML ile $\\le \\frac{\\pi R}{R^2 - 1} \\to 0$',
        'Sonuç: $\\int_{-\\infty}^{\\infty} \\frac{dx}{1 + x^2} = \\pi$. ($\\arctan$ ile de aynı.)',
      ],
    },
    {
      k: 'input',
      text: '$\\int_{-\\infty}^{\\infty} \\frac{dx}{x^2 + 4} = k\\pi$ ise $k$ kaçtır? (Kesir yaz.)',
      viz: {
        t: 'plot',
        x: [-3.8, 3.8],
        y: [-2.6, 3.6],
        equal: true,
        segs: [{ a: [-3, 0], b: [3, 0], tone: 'acc', arrow: true }],
        curves: [{ p: circ(0, 0, 3), t: [0, Math.PI], tone: 'acc', arrow: true }],
        pts: [
          { x: 0, y: 2, tone: 'vio', label: '2i' },
          { x: 0, y: -2, tone: 'dim', label: '−2i' },
        ],
      },
      answer: '1/2',
      hints: ['Üst yarıdaki kutup $2i$.', '$\\mathrm{Res} = \\frac{1}{2 \\cdot 2i} = \\frac{1}{4i}$; sonra $2\\pi i$ ile çarp.'],
      solution: '$2\\pi i \\cdot \\frac{1}{4i} = \\frac{\\pi}{2}$. $k = \\frac{1}{2}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Yalnız eğrinin **içindeki** kutuplar sayılır: yarım çember yönteminde alt yarı düzlemdeki $-i$ hesaba girmez.\n\nYay integralinin sıfıra gitmesi de denetlenmeli: paydanın derecesi payınkinden en az $2$ fazla olmalı. Yoksa yay bir katkı bırakır.',
      viz: {
        t: 'plot',
        x: [-3, 3],
        y: [-1.8, 2.6],
        equal: true,
        segs: [{ a: [-2.3, 0], b: [2.3, 0], tone: 'acc', arrow: true }],
        curves: [{ p: circ(0, 0, 2.3), t: [0, Math.PI], tone: 'acc', arrow: true }],
        pts: [
          { x: 0, y: 1, tone: 'vio', label: 'i: sayılır' },
          { x: 0, y: -1, tone: 'err', label: '−i: sayılmaz' },
        ],
      },
    },
    {
      k: 'quiz',
      text: '$\\int_{-\\infty}^{\\infty} \\frac{dx}{(x^2 + 1)^2}$ kaçtır?',
      options: ['$\\pi$', '$\\frac{\\pi}{4}$', '$2\\pi$', '$\\frac{\\pi}{2}$', '$0$'],
      answer: 3,
      why: '$i$, ikinci mertebeden kutup: $\\mathrm{Res} = \\frac{d}{dz}(z + i)^{-2}\\big|_{i} = -2(2i)^{-3} = \\frac{1}{4i}$. $2\\pi i \\cdot \\frac{1}{4i} = \\frac{\\pi}{2}$. $\\pi$, kutbu basit sanmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1826 ve 1843',
      who: 'Augustin-Louis Cauchy ve Pierre Alphonse Laurent',
      text: 'Cauchy 1826\'da "rezidü hesabı" adıyla bu yöntemi yayımladı ve onunla birçok gerçel integrali hesapladı.\n\nLaurent, negatif kuvvetli serileri 1843\'te bir çalışmada verdi. Weierstrass da aynı seriyi daha önce bulmuş ama yayımlamamıştı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Devre ve kontrol mühendisliğinde ters Laplace dönüşümü, transfer fonksiyonunun kutuplarındaki rezidülerin toplamıyla bulunur.\n- Sinyal işlemede sayısal filtrelerin tepkisi z-dönüşümünün rezidüleriyle hesaplanır.\n- Olasılıkta karakteristik fonksiyondan dağılımı geri elde etmek bu integrallerle yapılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Laurent serisi negatif kuvvetleri de içerir; $c_{-1}$ rezidüdür.\n- $\\oint f\\,dz = 2\\pi i \\sum \\mathrm{Res}$ (içerideki kutuplar).\n- Basit kutup: $\\mathrm{Res} = \\lim (z - a)f(z)$.\n\nKarıştırma: **rezidü** ile **fonksiyonun değeri** farklıdır; rezidü kutuptaki $c_{-1}$ katsayısıdır, $f(a)$ orada tanımsızdır.',
    },
  ],
  gens: [
    // residues
    (r, lv) => {
      if (lv < 3) {
        const a = r.int(-4, 4);
        let b = r.int(-4, 4);
        if (b === a) b = a + r.pick([1, 2, 3]);
        const p = lv === 1 ? 0 : r.nz(-4, 4);
        const q = r.nz(-6, 6);
        const den = (x: number) => (x === 0 ? 'z' : `(z ${x < 0 ? '+' : '-'} ${Math.abs(x)})`);
        const num = p ? `${p === 1 ? '' : p === -1 ? '-' : p}z ${q < 0 ? '-' : '+'} ${Math.abs(q)}` : `${q}`;
        return fq({
          text: `$f(z) = \\frac{${num}}{${den(a)}${den(b)}}$ fonksiyonunun $z = ${a}$ noktasındaki rezidüsü kaçtır?`,
          ans: [p * a + q, a - b],
          wrong: [[p * a + q, b - a], [p * b + q, b - a], [q, 1], [p * a + q, a + b || 1], [p * a + q, 1]],
          sol: ['Basit kutup: $\\mathrm{Res} = \\lim_{z \\to a}(z - a)f(z)$', `$(z - ${a})$ çarpanı sadeleşir: $\\frac{${p * a + q}}{${a} - (${b})}$`, `$\\mathrm{Res} = ${fr(p * a + q, a - b)}$`],
        });
      }
      const a = r.nz(-3, 3);
      const k = r.int(-5, 5);
      const g = (x: number) => x ** 3 + k * x;
      return numQ({
        text: `$f(z) = \\frac{z^3 ${k < 0 ? '-' : '+'} ${Math.abs(k)}z}{(z ${a < 0 ? '+' : '-'} ${Math.abs(a)})^2}$ fonksiyonunun $z = ${a}$ noktasındaki rezidüsü kaçtır?`.replace('+ 0z', ''),
        ans: 3 * a * a + k,
        wrong: [g(a), 6 * a, 3 * a * a, 0],
        sol: ['İkinci mertebeden kutup: $\\mathrm{Res} = \\frac{d}{dz}\\left[(z - a)^2 f\\right]_{z = a} = g\'(a)$', `$g(z) = z^3 ${k < 0 ? '-' : '+'} ${Math.abs(k)}z$, $g\'(z) = 3z^2 ${k < 0 ? '-' : '+'} ${Math.abs(k)}$`, `$g\'(${a}) = ${3 * a * a + k}$`],
      });
    },
    // real integrals
    (r, lv) => {
      const a = r.int(1, 6);
      if (lv === 1) {
        const c = r.int(1, 5);
        return fq({
          text: `$\\int_{-\\infty}^{\\infty} \\frac{${c}}{x^2 + ${a * a}}\\,dx = k\\pi$ ise $k$ kaçtır?`,
          ans: [c, a],
          wrong: [[c, a * a], [2 * c, a], [c, 2 * a], [c * a, 1]],
          sol: [`Üst yarıdaki kutup: $${a === 1 ? '' : a}i$`, `$\\mathrm{Res} = \\frac{${c}}{2 \\cdot ${a === 1 ? '' : a}i}$`, `$2\\pi i \\cdot \\frac{${c}}{${2 * a}i} = ${fr(c, a)}\\pi$`],
        });
      }
      if (lv === 2) {
        const p = r.nz(-4, 4);
        return fq({
          text: `$\\int_{-\\infty}^{\\infty} \\frac{dx}{x^2 ${p < 0 ? '-' : '+'} ${Math.abs(2 * p)}x + ${p * p + a * a}} = k\\pi$ ise $k$ kaçtır?`,
          ans: [1, a],
          wrong: [[1, p * p + a * a], [2, a], [1, 2 * a], [1, a * a], [1, Math.abs(p) + a]],
          sol: [`Payda: $(x ${p < 0 ? '-' : '+'} ${Math.abs(p)})^2 + ${a * a}$`, `Kutuplar $${-p} \\pm ${a === 1 ? '' : a}i$; üstteki $z_0 = ${-p} + ${a === 1 ? '' : a}i$`, `$\\mathrm{Res} = \\frac{1}{2 \\cdot ${a === 1 ? '' : a}i}$; kaydırma sonucu değiştirmez.`, `Sonuç: $${fr(1, a)}\\pi$`],
        });
      }
      let b = r.int(1, 6);
      if (b === a) b++;
      return fq({
        text: `$\\int_{-\\infty}^{\\infty} \\frac{dx}{(x^2 + ${a * a})(x^2 + ${b * b})} = k\\pi$ ise $k$ kaçtır?`,
        ans: [1, a * b * (a + b)],
        wrong: [[1, a * b], [2, a * b * (a + b)], [1, a * a * b * b], [1, a * b * Math.abs(a - b)]],
        sol: [`Üst yarıdaki kutuplar $${a}i$ ve $${b}i$.`, `$\\mathrm{Res}(${a}i) = \\frac{1}{2 \\cdot ${a}i(${b * b} - ${a * a})}$, $\\mathrm{Res}(${b}i) = \\frac{1}{2 \\cdot ${b}i(${a * a} - ${b * b})}$`, `Topla ve $2\\pi i$ ile çarp: $\\frac{\\pi}{${a} \\cdot ${b} \\cdot ${a + b}}$`, `$k = ${fr(1, a * b * (a + b))}$`],
      });
    },
    // residue theorem on a circle
    (r, lv) => {
      const R = r.int(2, 5);
      let a = r.int(-R + 1, R - 1);
      if (lv === 3 && a === 0) a = 1;
      let b: number;
      if (lv === 1) b = r.pick([R + 1, R + 2, -R - 1, -R - 2]);
      else if (lv === 2) b = r.bool() ? r.pick([R + 1, -R - 1]) : a === R - 1 ? a - 1 : a + 1;
      else {
        b = a === R - 1 ? a - 1 : a + 1;
        if (b === 0) b = a > 0 ? a + 1 : a - 1;
        if (Math.abs(b) >= R) b = -a;
      }
      const withZ = lv === 3;
      const ins = (x: number) => Math.abs(x) < R;
      const res = (x: number, y: number) => (withZ ? [x, x - y] : [1, x - y]);
      let n = 0;
      let d = 1;
      for (const [x, y] of [[a, b], [b, a]]) {
        if (!ins(x)) continue;
        const [pn, pd] = res(x, y);
        n = n * pd + pn * d;
        d = d * pd;
      }
      const den = (x: number) => (x === 0 ? 'z' : `(z ${x < 0 ? '+' : '-'} ${Math.abs(x)})`);
      return fq({
        text: `$\\oint_{|z| = ${R}} \\frac{${withZ ? 'z' : '1'}}{${den(a)}${den(b)}}\\,dz = k\\pi i$ ise $k$ kaçtır?`,
        ans: [2 * n, d],
        wrong: [[n, d], [2 * res(a, b)[0], res(a, b)[1]] , [-2 * n || 2, d], [2, a - b], [2 * res(b, a)[0], res(b, a)[1]]],
        sol: [`Kutuplar $${a}$ ve $${b}$; içeride: ${[a, b].filter(ins).map((x) => `$${x}$`).join(', ')}.`, ...[a, b].filter(ins).map((x) => `$\\mathrm{Res}(${x}) = ${fr(res(x, x === a ? b : a)[0], res(x, x === a ? b : a)[1])}$`), `$2\\pi i \\cdot ${fr(n, d)}$: $k = ${fr(2 * n, d)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Konform dönüşümler
const konform: Lesson = {
  id: 'uni-konform',
  goal: 'Holomorf bir fonksiyonun yerel olarak döndürme ve ölçekleme yaptığını açıklayabilir, Möbius dönüşümlerini hesaplayabilir ve çemberlerin görüntülerini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Mercator haritasında kuzeydoğuya giden bir gemi rotası düz bir çizgidir: harita **açıları** korur. Grönland ise olduğundan çok büyük görünür: alanlar bozulur.\n\nAçıyı koruyan dönüşümler hangileri? Yanıt: türevi sıfır olmayan holomorf fonksiyonlar.',
    },
    {
      k: 'explain',
      text: 'Kesişen iki eğri arasındaki açıyı, büyüklük ve yön olarak koruyan dönüşüme **konform** denir.\n\n**Teorem**: $f$ holomorf ve $f\'(z_0) \\ne 0$ ise $f$, $z_0$\'da konformdur. Neden: $f(z_0 + h) \\approx f(z_0) + f\'(z_0)h$. $f\'(z_0)$ ile çarpmak, $\\arg f\'(z_0)$ kadar döndürmek ve $|f\'(z_0)|$ kadar büyütmektir.',
      viz: {
        t: 'plot',
        x: [-2.6, 2.6],
        y: [-0.4, 2.9],
        equal: true,
        segs: [
          { a: [0, 0], b: [1, 0], arrow: true, tone: 'info', label: '1' },
          { a: [0, 0], b: [0, 1], arrow: true, tone: 'info', label: 'i' },
          { a: [0, 0], b: [2, 2], arrow: true, tone: 'acc', label: '2 + 2i' },
          { a: [0, 0], b: [-2, 2], arrow: true, tone: 'acc', label: '−2 + 2i' },
        ],
        texts: [{ at: [0, 2.65], s: '× (2 + 2i): 45° dönme, 2√2 kat', tone: 'acc' }],
      },
      rule: '$f$ holomorf, $f\'(z_0) \\ne 0$ ise $f$ konformdur: yakında $\\arg f\'(z_0)$ kadar döndürür, $|f\'(z_0)|$ kadar ölçekler.',
    },
    {
      k: 'explain',
      text: '$w = z^2$ dönüşümü. Sürgüyle $c$\'yi seç: $x = c$ dikey doğrusunun görüntüsü (yeşil) ve $y = c$ yatay doğrusunun görüntüsü (sarı). İkisi de parabol.\n\nDoğrular dik kesişiyordu; görüntüler de dik kesişir.',
      viz: {
        t: 'dyn',
        param: { label: 'c', min: 0.5, max: 1.5, step: 0.25, value: 1 },
        view: (c) => ({
          t: 'plot',
          x: [-5, 5],
          y: [-5, 5],
          equal: true,
          xLabel: 'u',
          yLabel: 'v',
          curves: [
            { p: (y) => [c * c - y * y, 2 * c * y], t: [-3, 3], tone: 'ok', label: 'x = c görüntüsü' },
            { p: (x) => [x * x - c * c, 2 * c * x], t: [-3, 3], tone: 'warn', label: 'y = c görüntüsü' },
          ],
          pts: [{ x: 0, y: 2 * c * c, tone: 'info' }, { x: 0, y: -2 * c * c, tone: 'info' }],
        }),
        caption: (c) => `$c = ${tex(c)}$: parabollar $w = \\pm ${tex(2 * c * c)}i$ noktalarında dik kesişir.`,
      },
    },
    {
      k: 'example',
      text: '$f(z) = z^2$, $z_0 = 1 + i$ noktasında ne yapar? Ya $z_0 = 0$\'da?',
      viz: {
        t: 'dyn',
        param: { label: 'α', min: 10, max: 90, step: 5, value: 30, unit: '°' },
        play: true,
        view: (d) => {
          const a = (d * Math.PI) / 180;
          return {
            t: 'plot',
            x: [-1.7, 1.7],
            y: [-0.3, 1.7],
            equal: true,
            segs: [
              { a: [0, 0], b: [1.5, 0], tone: 'fg' },
              { a: [0, 0], b: [1.2 * Math.cos(a), 1.2 * Math.sin(a)], arrow: true, tone: 'info', label: 'α' },
              { a: [0, 0], b: [1.5 * Math.cos(2 * a), 1.5 * Math.sin(2 * a)], arrow: true, tone: 'acc', label: '2α' },
            ],
            pts: [{ x: 0, y: 0, tone: 'vio', label: '0' }],
          };
        },
        caption: (d) => `$z_0 = 0$: $${d}^\\circ$ açılı ışın $z^2$ ile $${2 * d}^\\circ$ açılı ışına gider. Açı korunmaz.`,
      },
      lines: [
        '$f\'(z) = 2z$, $f\'(1 + i) = 2 + 2i$',
        '$|2 + 2i| = 2\\sqrt{2}$: küçük şekiller yaklaşık $2\\sqrt{2}$ kat büyür.',
        '$\\arg(2 + 2i) = 45^\\circ$: küçük şekiller $45^\\circ$ döner.',
        '$z_0 = 0$: $f\'(0) = 0$. $z = re^{i\\theta}$ ise $z^2 = r^2 e^{2i\\theta}$: açılar **ikiye katlanır**.',
        'Sonuç: $z^2$, $0$ dışında konform, $0$\'da değil.',
      ],
    },
    {
      k: 'quiz',
      text: '$f(z) = z^2$, $z_0 = i$ noktasında küçük şekilleri kaç derece döndürür?',
      options: ['$45^\\circ$', '$180^\\circ$', '$90^\\circ$', '$0^\\circ$', '$270^\\circ$'],
      answer: 2,
      why: '$f\'(i) = 2i$, $\\arg(2i) = 90^\\circ$. $180^\\circ$, $\\arg(z_0^2) = \\arg(-1)$ hesaplamaktır; döndürme $f$\'nin değerinden değil türevinden okunur.',
    },
    {
      k: 'explain',
      text: '**Möbius dönüşümü**: $T(z) = \\frac{az + b}{cz + d}$, $ad - bc \\ne 0$. Öteleme, döndürme-ölçekleme ve $\\frac{1}{z}$ dönüşümlerinin bileşkesidir.\n\n**Teorem**: Möbius dönüşümleri çember ve doğruları çember ya da doğrulara götürür (doğru, sonsuzdan geçen çember sayılır).',
      viz: {
        t: 'dyn',
        param: { label: 'Merkez $a$', min: 1.5, max: 4, step: 0.25, value: 2 },
        play: true,
        view: (a) => ({
          t: 'plot',
          x: [-0.6, 5.2],
          y: [-1.6, 1.6],
          equal: true,
          xLabel: 'Re',
          yLabel: 'Im',
          curves: [
            { p: circ(0, 0, 1), t: [0, TAU], tone: 'dim', dash: true },
            { p: circ(a, 0, 1), t: [0, TAU], tone: 'info', label: '|z − a| = 1' },
            { p: circ(a / (a * a - 1), 0, 1 / (a * a - 1)), t: [0, TAU], tone: 'acc', label: '1/z altında görüntüsü' },
          ],
        }),
        caption: (a) => `$a = ${tex(a)}$: görüntü yine çember, yarıçapı $\\approx ${rd(1 / (a * a - 1), 2)}$.`,
      },
      rule: 'Möbius: $T(z) = \\frac{az + b}{cz + d}$, $ad - bc \\ne 0$. Çember ve doğruları çember ya da doğrulara götürür; konformdur.',
    },
    {
      k: 'example',
      text: '$T(z) = \\frac{z - i}{z + i}$, üst yarı düzlemi birim diske götürür.',
      viz: {
        t: 'plot',
        x: [-1.7, 1.7],
        y: [-1.4, 1.4],
        equal: true,
        xLabel: 'Re w',
        yLabel: 'Im w',
        areas: [{ f: (x) => Math.sqrt(Math.max(0, 1 - x * x)), g: (x) => -Math.sqrt(Math.max(0, 1 - x * x)), from: -1, to: 1, tone: 'acc' }],
        curves: [{ p: circ(0, 0, 1), t: [0, TAU], tone: 'acc', label: 'gerçel eksenin görüntüsü' }],
        pts: [
          { x: 0, y: 0, tone: 'ok' },
          { x: -1, y: 0, tone: 'info' },
          { x: 1, y: 0, tone: 'vio' },
        ],
        texts: [
          { at: [0, 0.3], s: 'T(i) = 0', tone: 'ok' },
          { at: [-1.05, -0.35], s: 'T(0) = −1', tone: 'info' },
          { at: [1.05, 0.3], s: 'T(∞) = 1', tone: 'vio' },
        ],
      },
      lines: [
        '$|T(z)| = \\frac{|z - i|}{|z + i|}$: $z$\'nin $i$\'ye ve $-i$\'ye uzaklıklarının oranı.',
        '$\\mathrm{Im}\\, z > 0$ ise $z$, $i$\'ye $-i$\'den daha yakın: $|T(z)| < 1$',
        'Gerçel eksen ($i$ ile $-i$\'ye eşit uzak): $|T(x)| = 1$, birim çembere gider.',
        '$T(i) = 0$, $T(0) = -1$, $z \\to \\infty$ iken $T \\to 1$',
        'Üst yarı düzlemdeki bir problem, diskteki daha kolay bir probleme dönüşür.',
      ],
    },
    {
      k: 'input',
      text: '$T(z) = \\frac{z - i}{z + i}$ ise $|T(2i)|$ kaçtır? (Kesir yaz.)',
      answer: '1/3',
      hints: ['$T(2i) = \\frac{2i - i}{2i + i}$', 'Pay $i$, payda $3i$.'],
      solution: '$T(2i) = \\frac{i}{3i} = \\frac{1}{3}$. $2i$ üst yarı düzlemde; görüntü diskin içinde.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Konform, **uzunluk** ya da **alan** korur demek değildir. Yalnız açılar korunur; ölçek $|f\'(z)|$ noktadan noktaya değişir. Grönland bu yüzden büyük görünür.\n\n$f\'(z_0) = 0$ olan noktada konformluk bozulur: $z^n$, $0$\'da açıları $n$ katına çıkarır.',
      viz: {
        t: 'plot',
        x: [-2.4, 2.4],
        y: [0, 4.6],
        equal: true,
        xLabel: 'u',
        yLabel: 'v',
        curves: [
          ...[0.5, 1, 1.5].map((c) => ({ p: (y: number): [number, number] => [c * c - y * y, 2 * c * y], t: [0, 1.5] as [number, number], tone: 'ok' as const, label: c === 0.5 ? 'x = 0,5; 1; 1,5' : undefined })),
          ...[0.5, 1, 1.5].map((c) => ({ p: (x: number): [number, number] => [x * x - c * c, 2 * c * x], t: [0, 1.5] as [number, number], tone: 'warn' as const, label: c === 0.5 ? 'y = 0,5; 1; 1,5' : undefined })),
        ],
        texts: [{ at: [1.6, 3.6], s: 'z² ile ızgara' }],
      },
    },
    {
      k: 'quiz',
      text: '$w = \\frac{1}{z}$ dönüşümü $\\mathrm{Re}\\, z = 1$ doğrusunu neye götürür?',
      options: ['Yine $\\mathrm{Re}\\, w = 1$ doğrusuna', 'Birim çembere', 'Merkezi $\\frac{1}{2}$, yarıçapı $\\frac{1}{2}$ olan çembere ($0$ hariç)', 'Merkezi $1$, yarıçapı $1$ olan çembere', '$\\mathrm{Im}\\, w = 1$ doğrusuna'],
      answer: 2,
      why: '$w = \\frac{1}{1 + iy} = \\frac{1 - iy}{1 + y^2}$. $\\left|w - \\frac{1}{2}\\right|^2 = \\frac{1}{4}$ çıkar. $0$\'dan geçmeyen doğru, $0$\'dan geçen çembere gider; $0$\'ın kendisi $\\infty$\'un görüntüsüdür.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1569 ve 1910',
      who: 'Gerardus Mercator ve Nikolay Jukovski',
      text: 'Mercator denizciler için açıları koruyan dünya haritasını çizdi; matematiği sonradan anlaşıldı.\n\nJukovski, $w = z + \\frac{1}{z}$ dönüşümüyle çemberi uçak kanadı kesitine çevirdi. Çemberin çevresindeki kolay akış, kanadın çevresindeki akışa dönüştü.',
      viz: {
        t: 'plot',
        x: [-2.3, 2.3],
        y: [-1.2, 1.5],
        equal: true,
        curves: [
          { p: circ(-0.08, 0.08, Math.hypot(1.08, 0.08)), t: [0, TAU], tone: 'info', label: 'çember' },
          {
            p: (t) => {
              const x = -0.08 + Math.hypot(1.08, 0.08) * Math.cos(t);
              const y = 0.08 + Math.hypot(1.08, 0.08) * Math.sin(t);
              const q = x * x + y * y;
              return [x + x / q, y - y / q];
            },
            t: [0, TAU],
            tone: 'acc',
            label: 'w = z + 1/z: kanat kesiti',
          },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Uçak kanadı profilleri ve çevrelerindeki akış Jukovski dönüşümüyle hesaplanır.\n- Elektrostatikte karmaşık biçimli iletkenler arasındaki alan, konform dönüşümle iki paralel levhaya indirgenir.\n- Tıbbi görüntülemede beyin yüzeyi, açıları bozmadan düz bir diske konform olarak haritalanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $f\'(z_0) \\ne 0$ ise $f$ konform: $\\arg f\'$ kadar döndürür, $|f\'|$ kadar ölçekler.\n- Möbius dönüşümleri çember ve doğruları çember ya da doğrulara götürür.\n- $\\frac{z - i}{z + i}$: üst yarı düzlem $\\to$ birim disk.\n\nKarıştırma: **açı korumak** ile **uzunluk korumak** farklıdır.',
      viz: {
        t: 'table',
        head: ['Dönüşüm', 'Ne yapar?'],
        rows: [
          ['$f\'(z_0) \\ne 0$', 'Açıyı korur'],
          ['$z^2$, $z_0 = 0$', 'Açıyı ikiye katlar'],
          ['$\\frac{z - i}{z + i}$', 'Üst yarı düzlem → disk'],
        ],
      },
    },
  ],
  gens: [
    // scale or rotation of z^n
    (r, lv) => {
      if (lv < 3) {
        const [p, q] = r.pick([[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 6], [0, 2], [3, 0]] as const);
        const z0: Cx = [p * (r.bool() ? 1 : -1), q * (r.bool() ? 1 : -1)];
        const m = Math.sqrt(p * p + q * q);
        const n = lv === 1 ? 2 : 3;
        const ans = n * m ** (n - 1);
        return numQ({
          text: `$f(z) = z^{${n}}$, $z_0 = ${ctex(z0)}$ noktasının çevresindeki küçük şekilleri kaç kat büyütür? ($|f\'(z_0)|$)`,
          ans,
          wrong: [m ** n, m ** (n - 1), n * m, n * m ** n],
          sol: [`$f\'(z) = ${n}z^{${n - 1}}$`, `$|z_0| = ${m}$`, `$|f\'(z_0)| = ${n} \\cdot ${m}^{${n - 1}} = ${ans}$`],
        });
      }
      const n = r.int(2, 4);
      const th = r.pick([30, 45, 60, 120, 135, 150]);
      const rr = r.int(1, 3);
      const ans = ((n - 1) * th) % 360;
      return numQ({
        text: `$f(z) = z^{${n}}$, $z_0 = ${rr === 1 ? '' : rr}(\\cos ${th}^\\circ + i\\sin ${th}^\\circ)$. $f$, $z_0$ çevresinde küçük şekilleri kaç derece döndürür? ($0$ ile $360$ arası)`,
        ans,
        wrong: [(n * th) % 360, th, (ans + 180) % 360, (n * th + 180) % 360],
        unit: '°',
        sol: [`$f\'(z_0) = ${n}z_0^{${n - 1}}$`, `$\\arg f\'(z_0) = ${n - 1} \\cdot ${th}^\\circ = ${(n - 1) * th}^\\circ$`, `$360$\'a göre: $${ans}^\\circ$`],
      });
    },
    // Möbius computations
    (r, lv) => {
      let a = r.nz(-4, 4);
      const b = r.int(-5, 5);
      const c = r.nz(-3, 3);
      let d = r.int(-5, 5);
      if (a * d - b * c === 0) d++;
      if (lv === 2 && a === d) a = a + 1;
      if (a * d - b * c === 0) a++;
      const T = `\\frac{${a === 1 ? '' : a === -1 ? '-' : a}z ${b < 0 ? '-' : '+'} ${Math.abs(b)}}{${c === 1 ? '' : c === -1 ? '-' : c}z ${d < 0 ? '-' : '+'} ${Math.abs(d)}}`.replace(' + 0}', '}').replace(' - 0}', '}');
      if (lv === 1) {
        let x = r.int(-4, 4);
        if (c * x + d === 0) x++;
        return fq({
          text: `$T(z) = ${T}$ ise $T(${x})$ kaçtır?`,
          ans: [a * x + b, c * x + d],
          wrong: [[c * x + d, a * x + b], [a * x - b, c * x + d], [a * x + b, c * x - d], [a, c]],
          sol: [`Pay: $${a} \\cdot ${x < 0 ? `(${x})` : x} + ${b < 0 ? `(${b})` : b} = ${a * x + b}$`, `Payda: $${c} \\cdot ${x < 0 ? `(${x})` : x} + ${d < 0 ? `(${d})` : d} = ${c * x + d}$`, `$T(${x}) = ${fr(a * x + b, c * x + d)}$`],
        });
      }
      if (lv === 2)
        return fq({
          text: `$T(z) = ${T}$ dönüşümünün sabit noktalarının ($T(z) = z$) toplamı kaçtır?`,
          ans: [a - d, c],
          wrong: [[d - a, c], [a + d, c], [-b, c], [a - d, 1]],
          sol: [`$${a}z + ${b < 0 ? `(${b})` : b} = z(${c}z + ${d < 0 ? `(${d})` : d})$`, `$${c}z^2 + (${d - a})z ${-b < 0 ? '-' : '+'} ${Math.abs(b)} = 0$`, `Köklerin toplamı: $-\\frac{${d - a}}{${c}} = ${fr(a - d, c)}$`],
        });
      let w = r.int(-4, 4);
      if (-c * w + a === 0) w++;
      return fq({
        text: `$T(z) = ${T}$ ise $T(z) = ${w}$ eşitliğini sağlayan $z$ kaçtır?`,
        ans: [d * w - b, a - c * w],
        wrong: [[a * w + b, c * w + d], [d * w + b, a - c * w], [d * w - b, a + c * w], [b - d * w, a - c * w]],
        sol: [`$${a}z + ${b < 0 ? `(${b})` : b} = ${w}(${c}z + ${d < 0 ? `(${d})` : d})$`, `$z(${a} - ${c * w < 0 ? `(${c * w})` : c * w}) = ${d * w} - ${b < 0 ? `(${b})` : b}$`, `$z = ${fr(d * w - b, a - c * w)}$ (ters dönüşüm $T^{-1}(w) = \\frac{dw - b}{-cw + a}$)`],
      });
    },
    // radius of the image under 1/z
    (r, lv) => {
      if (lv === 1) {
        const R = r.int(2, 9);
        return fq({
          text: `$w = \\frac{1}{z}$ dönüşümü $|z| = ${R}$ çemberini bir çembere götürür. Görüntü çemberin yarıçapı kaçtır?`,
          ans: [1, R],
          wrong: [[R, 1], [1, 2 * R], [1, R * R], [2, R]],
          sol: [`$|w| = \\frac{1}{|z|} = \\frac{1}{${R}}$`, `Yarıçap $${fr(1, R)}$`],
        });
      }
      if (lv === 2) {
        const c = r.nz(-6, 6);
        return fq({
          text: `$w = \\frac{1}{z}$ dönüşümü $\\mathrm{Re}\\, z = ${c}$ doğrusunu bir çembere götürür. Bu çemberin yarıçapı kaçtır?`,
          ans: [1, 2 * Math.abs(c)],
          wrong: [[1, Math.abs(c)], [2, Math.abs(c)], [Math.abs(c), 2], [1, c * c]],
          sol: [`$w = \\frac{1}{${c} + iy} = \\frac{${c} - iy}{${c * c} + y^2}$`, `Görüntü $\\left|w - ${fr(1, 2 * c)}\\right| = ${fr(1, 2 * Math.abs(c))}$ çemberi`, `Yarıçap $${fr(1, 2 * Math.abs(c))}$`],
        });
      }
      const a = r.nz(-6, 6);
      let R = r.int(1, 7);
      if (R === Math.abs(a)) R++;
      const D = Math.abs(a * a - R * R);
      return fq({
        text: `$w = \\frac{1}{z}$ dönüşümü $|z ${a < 0 ? '+' : '-'} ${Math.abs(a)}| = ${R}$ çemberini bir çembere götürür. Görüntü çemberin yarıçapı kaçtır?`,
        ans: [R, D],
        wrong: [[1, R], [R, a * a + R * R], [1, D], [Math.abs(a), D]],
        sol: [`Gerçel eksendeki uç noktalar: $${a - R}$ ve $${a + R}$`, `Görüntüleri: $${fr(1, a - R)}$ ve $${fr(1, a + R)}$ (simetri ekseni yine gerçel eksen)`, `Yarıçap: $\\frac{1}{2}\\left|${fr(1, a - R)} - ${fr(1, a + R)}\\right| = \\frac{${R}}{|${a * a} - ${R * R}|} = ${fr(R, D)}$`],
      });
    },
  ],
};

export default [holomorf, cauchyRiemann, kontur, cauchyTeoremi, rezidu, konform] satisfies Lesson[];
