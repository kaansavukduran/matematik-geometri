// TYT · İkinci dereceden denklemler
import type { Lesson } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, frText, gcd, poly, sgn, sqrtTex, tex } from '../../core/num';

type F = [number, number];

/** a negative number in brackets for a product: par(-3) = '(-3)' */
const par = (x: number): string => (x < 0 ? `(${tex(x)})` : tex(x));

/** wrong options: different from the right one and from each other */
const others = (right: string, cands: (string | null)[], n = 4): string[] => {
  const out: string[] = [];
  for (const c of cands) if (c !== null && c !== right && !out.includes(c)) out.push(c);
  return out.slice(0, n);
};

/** a solution set from fractions [pay, payda], in order: {-1, 5/2} */
const setTex = (xs: F[]): string => {
  const seen = new Map<string, F>();
  for (const [n, d] of xs) seen.set(frText(n, d), [n, d]);
  const list = [...seen.values()].sort((p, q) => p[0] / p[1] - q[0] / q[1]);
  return `$\\{${list.map(([n, d]) => fr(n, d)).join(', ')}\\}$`;
};

/** x - m as a factor: '(x - 3)', '(x + 2)', 'x' */
const fac = (m: number): string => (m === 0 ? 'x' : `(${poly([1, -m])})`);

/** (p ± s√n) / d in lowest terms as an option; null when the roots are rational or not real */
const pmTex = (p: number, s: number, n: number, d: number): string | null => {
  if (n <= 0 || d === 0 || s === 0) return null;
  let out = Math.abs(s);
  let inside = n;
  for (let i = 2; i * i <= inside; i++)
    while (inside % (i * i) === 0) {
      out *= i;
      inside /= i * i;
    }
  if (inside === 1) return null;
  if (d < 0) {
    p = -p;
    d = -d;
  }
  const g = gcd(gcd(p, out), d);
  p /= g;
  out /= g;
  d /= g;
  const top = `${p === 0 ? '' : `${p} `}\\pm ${out === 1 ? '' : out}\\sqrt{${inside}}`;
  return d === 1 ? `$${top}$` : `$\\frac{${top}}{${d}}$`;
};

/** an equation from its coefficients as an option: '$x^2 - 3x + 2 = 0$' */
const eqTex = (c: number[]): string => `$${poly(c)} = 0$`;

/** a complex number a + bi in LaTeX: cTex(3, -2) = '3 - 2i', cTex(0, 1) = 'i' */
const cTex = (a: number, b: number): string => {
  if (b === 0) return tex(a);
  const im = Math.abs(b) === 1 ? 'i' : `${tex(Math.abs(b))}i`;
  if (a === 0) return b < 0 ? `-${im}` : im;
  return `${tex(a)} ${b < 0 ? '-' : '+'} ${im}`;
};

/** i to the power n: [real part, imaginary part] */
const iPow = (n: number): F => ([[1, 0], [0, 1], [-1, 0], [0, -1]] as F[])[((n % 4) + 4) % 4];

// ---------------------------------------------------------------- İkinci dereceden denklem
const ikinciDerece: Lesson = {
  id: 'tyt-ikinci-derece',
  goal: 'İkinci dereceden bir denklemi çarpanlarına ayırarak veya tam kareye tamamlayarak çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir bahçenin boyu eninden 2 metre uzun, alanı 15 metrekare. Eni kaç metre?\n\nEni $x$ olsun. Alan: $x(x + 2) = 15$. Parantezi aç ve her şeyi sola topla:\n\n$$x^2 + 2x - 15 = 0$$\n\nDenklemde $x^2$ var. Birinci dereceden denklemin yöntemleri burada yetmez.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [5, 0], C: [5, 3], D: [0, 3] },
        polys: [{ p: 'ABCD', fill: 'acc' }],
        segs: [
          { s: 'AB', label: 'x + 2' },
          { s: 'BC', label: 'x' },
        ],
        texts: [{ at: [2.5, 1.5], s: '15 m²' }],
        hide: ['A', 'B', 'C', 'D'],
      },
    },
    {
      k: 'explain',
      text: '$a$, $b$, $c$ gerçek sayılar ve $a \\ne 0$ olsun ($\\ne$: eşit değildir).\n\n$$ax^2 + bx + c = 0$$\n\nbiçimindeki denkleme **ikinci dereceden denklem** denir. $a$, $b$, $c$ sayılarına **katsayı** denir.\n\n$a = 0$ olursa $x^2$ kaybolur ve denklem birinci dereceye düşer. Şart bu yüzden vardır.',
      viz: {
        t: 'table',
        head: ['Denklem', '$a$', '$b$', '$c$'],
        rows: [
          ['$x^2 + 2x - 15 = 0$', '$1$', '$2$', '$-15$'],
          ['$2x^2 - 5x = 0$', '$2$', '$-5$', '$0$'],
          ['$x^2 - 9 = 0$', '$1$', '$0$', '$-9$'],
        ],
      },
      rule: 'İkinci dereceden denklem: $ax^2 + bx + c = 0$ ve $a \\ne 0$',
    },
    {
      k: 'explain',
      text: 'Denklemi sağlayan sayıya **kök** denir. Köklerin kümesi **çözüm kümesi**dir.\n\nSürgüyle $x$ değerini değiştir. Nokta yatay eksene değdiğinde $x^2 + 2x - 15$ ifadesi $0$ olur. Bu kaç farklı yerde oluyor?',
      viz: {
        t: 'dyn',
        param: { label: 'x', min: -6, max: 4, value: 0 },
        view: (v) => ({
          t: 'plot',
          x: [-7, 5],
          y: [-18, 12],
          fns: [{ f: (x) => x * x + 2 * x - 15, label: 'y = x² + 2x − 15' }],
          pts: [{ x: v, y: v * v + 2 * v - 15, tone: v * v + 2 * v - 15 === 0 ? 'ok' : 'warn' }],
        }),
        caption: (v) => {
          const y = v * v + 2 * v - 15;
          return y === 0 ? `$x = ${v}$ için ifade $0$ olur. $${v}$ bir **köktür**.` : `$x = ${v}$ için ifade $${y}$ olur. $${v}$ kök değildir.`;
        },
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi $x^2 - 5x + 6 = 0$ denkleminin bir köküdür?',
      options: ['$1$', '$-2$', '$2$', '$6$', '$-3$'],
      answer: 2,
      why: '$x = 2$ için $4 - 10 + 6 = 0$ olur. Diğerleri sıfır vermez: örneğin $x = 6$ için $36 - 30 + 6 = 12$ çıkar. $6$ sabit terimdir, kök değildir.',
    },
    {
      k: 'explain',
      text: 'Kökleri deneyerek aramak uzun sürer. Bir özellik işi kısaltır: iki sayının çarpımı $0$ ise en az biri $0$\'dır. Sıfırdan farklı iki sayının çarpımı sıfır edemez.\n\n$$x^2 + 2x - 15 = (x + 5)(x - 3) = 0$$\n\n$x + 5 = 0$ veya $x - 3 = 0$. Kökler $-5$ ve $3$. Bahçenin eni negatif olamaz: $3$ metre.',
      rule: '$A \\cdot B = 0$ ise $A = 0$ veya $B = 0$. Denklemi çarpanlarına ayır, her çarpanı sıfıra eşitle.',
    },
    {
      k: 'input',
      text: '$x^2 - 2x - 8 = 0$ denkleminin **büyük** kökü kaçtır?',
      answer: 4,
      hints: ['Çarpımı $-8$, toplamı $-2$ olan iki sayı ara.', 'Sayılar $-4$ ve $2$: $(x - 4)(x + 2) = 0$. Şimdi her çarpanı sıfıra eşitle.'],
      solution: '$(x - 4)(x + 2) = 0$. $x - 4 = 0$ ise $x = 4$; $x + 2 = 0$ ise $x = -2$. Büyük kök $4$\'tür.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$x^2 = 9$ denkleminin kökü yalnız $3$ değildir. $(-3)^2 = 9$ olduğu için $-3$ de köktür.\n\n- $k > 0$ ise $x^2 = k$ denkleminin iki kökü vardır: $\\sqrt{k}$ ve $-\\sqrt{k}$\n- $k = 0$ ise tek kök $0$\'dır.\n- $k < 0$ ise gerçek kök yoktur; çünkü bir gerçek sayının karesi negatif olamaz.',
      rule: '$x^2 = k$ ve $k > 0$ ise $x = \\sqrt{k}$ veya $x = -\\sqrt{k}$. $k < 0$ ise gerçek kök yoktur.',
    },
    {
      k: 'explain',
      text: '$x^2 + 6x + 2 = 0$ tam sayılarla çarpanlarına ayrılmaz. Başka bir yol gerekir.\n\nÇizime bak: $x^2 + 6x$, kenarı $x + 3$ olan kareden $9$ birim eksiktir. $9$ eklersen **tam kare** olur:\n\n$$x^2 + 6x + 9 = (x + 3)^2$$\n\nBu işe **tam kareye tamamlama** denir.',
      viz: {
        t: 'grid',
        w: 8,
        h: 8,
        rects: [
          { x: 0, y: 3, w: 5, h: 5, label: 'x²', tone: 'info' },
          { x: 5, y: 3, w: 3, h: 5, label: '3x', tone: 'ok' },
          { x: 0, y: 0, w: 5, h: 3, label: '3x', tone: 'ok' },
          { x: 5, y: 0, w: 3, h: 3, label: '9', tone: 'warn' },
        ],
        note: 'x² + 3x + 3x + 9 = (x + 3)²',
      },
      rule: '$x^2 + bx$ ifadesine $\\left(\\frac{b}{2}\\right)^2$ eklenirse tam kare olur: $\\left(x + \\frac{b}{2}\\right)^2$',
    },
    {
      k: 'example',
      text: '$x^2 + 6x + 2 = 0$ denklemini tam kareye tamamlayarak çöz.',
      lines: [
        'Sabit terimi karşıya at: $x^2 + 6x = -2$',
        '$x$\'in katsayısının yarısı $3$, karesi $9$. İki tarafa $9$ ekle: $x^2 + 6x + 9 = 7$',
        'Sol taraf tam kare oldu: $(x + 3)^2 = 7$',
        'Karesi $7$ olan iki sayı var: $x + 3 = \\sqrt{7}$ veya $x + 3 = -\\sqrt{7}$',
        'Kökler: $x = -3 + \\sqrt{7}$ ve $x = -3 - \\sqrt{7}$',
        'Kısa yazım: $x = -3 \\pm \\sqrt{7}$. Buradaki $\\pm$ işareti "artı eksi" diye okunur.',
      ],
    },
    {
      k: 'quiz',
      text: '$x^2 = 5x$ denkleminin çözüm kümesi hangisidir?',
      options: ['$\\{5\\}$', '$\\{0, 5\\}$', '$\\{-5, 5\\}$', '$\\{0\\}$', '$\\{-5, 0\\}$'],
      answer: 1,
      why: 'Her şeyi sola topla: $x^2 - 5x = 0$, yani $x(x - 5) = 0$. Kökler $0$ ve $5$. İki tarafı $x$\'e bölersen $x = 0$ kökünü kaybedersin. Sınavda $\\{5\\}$ şıkkı bu tuzak için konur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '820 dolayı',
      who: 'el-Hârizmî',
      text: 'Bağdat\'ta el-Hârizmî, $x^2 + 10x = 39$ gibi denklemleri bir kare çizip eksik köşeyi tamamlayarak çözdü. Tam kareye tamamlama adını buradan alır. O yalnız pozitif kökleri kabul ediyordu.\n\n1150\'de Hindistan\'da II. Bhaskara, bu denklemlerin iki kökü olabileceğini ve negatif kökün de çözüm olduğunu yazdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Yukarı atılan bir topun yüksekliği, zamanın ikinci dereceden bir ifadesidir. "Top yere ne zaman düşer?" sorusu bir ikinci derece denklemdir.\n\nAlanı bilinen bir bahçenin kenarını bulmak da aynı denkleme çıkar. Bir aracın fren mesafesi hızının karesiyle artar; fren izinden hızı bulan trafik uzmanı da bu denklemi çözer.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $ax^2 + bx + c = 0$ ve $a \\ne 0$: ikinci dereceden denklem.\n- Çarpanlarına ayır, her çarpanı sıfıra eşitle.\n- Ayrılmıyorsa tam kareye tamamla.\n\nKarıştırma: $x^2 = 9$ denkleminin iki kökü vardır ($3$ ve $-3$); $\\sqrt{9}$ ise yalnız $3$\'tür.',
    },
  ],
  gens: [
    // solve by factoring: the solution set
    (r, lv) => {
      if (lv === 1) {
        const p = r.nz(-7, 7);
        let q = r.nz(-7, 7);
        while (q === p || q === -p) q = r.nz(-7, 7);
        const right = setTex([
          [p, 1],
          [q, 1],
        ]);
        return mcq({
          text: `$${poly([1, -(p + q), p * q])} = 0$ denkleminin çözüm kümesi hangisidir?`,
          right,
          wrong: others(right, [
            setTex([
              [-p, 1],
              [-q, 1],
            ]),
            setTex([
              [p, 1],
              [-q, 1],
            ]),
            setTex([
              [-p, 1],
              [q, 1],
            ]),
            setTex([
              [p + q, 1],
              [p * q, 1],
            ]),
            setTex([[p, 1]]),
            setTex([[q, 1]]),
          ]),
          sol: [
            `Çarpımı $${p * q}$, toplamı $${-(p + q)}$ olan iki sayı ara: $${-p}$ ve $${-q}$`,
            `Çarpanlarına ayır: $${fac(p)}${fac(q)} = 0$`,
            `$${poly([1, -p])} = 0$ ise $x = ${p}$; $${poly([1, -q])} = 0$ ise $x = ${q}$`,
            `Çözüm kümesi: ${right}`,
          ],
        });
      }
      if (lv === 2) {
        // (ax - b)(x - q) = 0: one root is a fraction
        const a = r.pick([2, 3]);
        let b = r.nz(-5, 5);
        while (gcd(a, b) !== 1) b = r.nz(-5, 5);
        const q = r.nz(-5, 5);
        const right = setTex([
          [b, a],
          [q, 1],
        ]);
        return mcq({
          text: `$${poly([a, -(a * q + b), b * q])} = 0$ denkleminin çözüm kümesi hangisidir?`,
          right,
          wrong: others(right, [
            setTex([
              [-b, a],
              [-q, 1],
            ]),
            setTex([
              [b, 1],
              [q, 1],
            ]),
            setTex([
              [-b, a],
              [q, 1],
            ]),
            setTex([
              [b, a],
              [-q, 1],
            ]),
            setTex([
              [a, b],
              [q, 1],
            ]),
          ]),
          sol: [
            `Çarpanlarına ayır: $(${poly([a, -b])})${fac(q)} = 0$`,
            `$${poly([a, -b])} = 0$ ise $${a}x = ${b}$, yani $x = ${fr(b, a)}$`,
            `$${poly([1, -q])} = 0$ ise $x = ${q}$`,
            `Çözüm kümesi: ${right}`,
          ],
        });
      }
      // (x - m)(x - n) = k: the right side is not zero
      const p = r.nz(-6, 6);
      let q = r.nz(-6, 6);
      while (q === p || q === -p) q = r.nz(-6, 6);
      let d = r.nz(-3, 3);
      while (d === q - p) d = r.nz(-3, 3);
      const m = p + d;
      const n = q - d;
      const k = d * (q - p - d);
      const left = m === n ? `${fac(m)}^2` : n === 0 ? `${fac(n)}${fac(m)}` : `${fac(m)}${fac(n)}`;
      const right = setTex([
        [p, 1],
        [q, 1],
      ]);
      return mcq({
        text: `$${left} = ${k}$ denkleminin çözüm kümesi hangisidir?`,
        right,
        wrong: others(right, [
          setTex([
            [m, 1],
            [n, 1],
          ]),
          setTex([
            [m + k, 1],
            [n + k, 1],
          ]),
          setTex([
            [-p, 1],
            [-q, 1],
          ]),
          setTex([
            [p, 1],
            [-q, 1],
          ]),
          setTex([
            [-p, 1],
            [q, 1],
          ]),
          setTex([[p, 1]]),
          setTex([[q, 1]]),
        ]),
        sol: [
          'Sağ taraf $0$ değil. Çarpanları tek tek sıfıra eşitleyemezsin; önce çarpımı aç.',
          `$${poly([1, -(m + n), m * n])} = ${k}$`,
          `Her şeyi sola topla: $${poly([1, -(p + q), p * q])} = 0$`,
          `Çarpanlarına ayır: $${fac(p)}${fac(q)} = 0$`,
          `Çözüm kümesi: ${right}`,
        ],
      });
    },
    // square roots: x² = k and (x - h)² = k
    (r, lv) => {
      const big = r.bool();
      const which = big ? 'büyük' : 'küçük';
      if (lv === 1) {
        const k = r.int(2, 9);
        const a = r.pick([1, 2, 3, 5]);
        const ans = big ? k : -k;
        return numQ({
          text: `$${poly([a, 0, -a * k * k])} = 0$ denkleminin **${which}** kökü kaçtır?`,
          ans,
          positive: false,
          wrong: [-ans, k * k, -k * k, 2 * k],
          sol: [`Sabit terimi karşıya at: $${poly([a, 0, 0])} = ${a * k * k}$`, ...(a > 1 ? [`İki tarafı $${a}$ ile sadeleştir: $x^2 = ${k * k}$`] : []), `Karesi $${k * k}$ olan iki sayı var: $x = ${k}$ veya $x = ${-k}$`, `İstenen ${which} kök: $${ans}$`],
        });
      }
      if (lv === 2) {
        const h = r.nz(-6, 6);
        const k = r.int(2, 7);
        const ans = big ? h + k : h - k;
        return numQ({
          text: `$${fac(h)}^2 = ${k * k}$ denkleminin **${which}** kökü kaçtır?`,
          ans,
          positive: false,
          wrong: [big ? h - k : h + k, big ? -h + k : -h - k, big ? h + k * k : h - k * k, big ? k : -k],
          sol: [`Karesi $${k * k}$ olan iki sayı var: $${poly([1, -h])} = ${k}$ veya $${poly([1, -h])} = ${-k}$`, `$x = ${h + k}$ veya $x = ${h - k}$`, `İstenen ${which} kök: $${ans}$`],
        });
      }
      const a = r.pick([2, 3, 4, 5]);
      const h = r.nz(-5, 5);
      let k = r.int(2, 6);
      if (k === Math.abs(h)) k += 1;
      const ans = (h + k) * (h - k);
      return numQ({
        text: `$${a}${fac(h)}^2 - ${a * k * k} = 0$ denkleminin köklerinin çarpımı kaçtır?`,
        ans,
        positive: false,
        wrong: [h * h + k * k, -ans, (h + k) * (h + k), h + k, a * ans],
        sol: [
          `Sabit terimi karşıya at ve $${a}$ ile sadeleştir: $${fac(h)}^2 = ${k * k}$`,
          `$${poly([1, -h])} = ${k}$ veya $${poly([1, -h])} = ${-k}$`,
          `Kökler: $${h + k}$ ve $${h - k}$`,
          `Çarpım: $${par(h + k)} \\cdot ${par(h - k)} = ${ans}$`,
        ],
      });
    },
    // completing the square
    (r, lv) => {
      if (lv === 1) {
        const h = r.int(2, 9) * (r.bool() ? 1 : -1);
        const b = 2 * h;
        return numQ({
          text: `$x^2 ${sgn(b, 'x')} + \\square$ ifadesinin tam kare olması için $\\square$ yerine hangi sayı yazılmalıdır?`,
          ans: h * h,
          wrong: [Math.abs(b), b * b, 2 * h * h, Math.abs(h)],
          sol: [`$x$'in katsayısının yarısını al: $${h}$`, `Karesini al: $${par(h)}^2 = ${h * h}$`, `$x^2 ${sgn(b, 'x')} + ${h * h} = (${poly([1, h])})^2$`],
        });
      }
      if (lv === 2) {
        const h = r.int(2, 6) * (r.bool() ? 1 : -1);
        const b = 2 * h;
        const c = r.nz(-9, Math.min(9, h * h - 1));
        const q = h * h - c;
        return numQ({
          text: `$${poly([1, b, c])} = 0$ denklemi $(x + p)^2 = q$ biçiminde yazılıyor. $q$ kaçtır?`,
          ans: q,
          positive: false,
          wrong: [h * h + c, -c, b * b - c, h * h],
          sol: [`Sabit terimi karşıya at: $x^2 ${sgn(b, 'x')} = ${-c}$`, `$x$'in katsayısının yarısının karesi: $${par(h)}^2 = ${h * h}$. Bunu iki tarafa ekle.`, `$(${poly([1, h])})^2 = ${-c} + ${h * h} = ${q}$`, `$q = ${q}$`],
        });
      }
      // the leading coefficient is not 1, and the sign of p is a trap
      const a = r.pick([2, 3]);
      const h = r.nz(-5, 5);
      const b = 2 * h;
      const c = r.nz(-6, Math.min(6, h * h - 1));
      const q = h * h - c;
      return numQ({
        text: `$${poly([a, a * b, a * c])} = 0$ denklemi $(x + p)^2 = q$ biçiminde yazılıyor. $p + q$ kaçtır?`,
        ans: h + q,
        positive: false,
        wrong: [a * h + a * a * h * h - a * c, -h + q, h + h * h + c, q, h],
        sol: [
          `İki tarafı $${a}$ ile sadeleştir: $${poly([1, b, c])} = 0$`,
          `Sabit terimi karşıya at: $x^2 ${sgn(b, 'x')} = ${-c}$`,
          `İki tarafa $${par(h)}^2 = ${h * h}$ ekle: $(${poly([1, h])})^2 = ${q}$`,
          `$(x + p)^2 = q$ ile karşılaştır: $p = ${h}$ ve $q = ${q}$`,
          `$p + q = ${h + q}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Diskriminant ve kök formülü
const diskriminant: Lesson = {
  id: 'tyt-diskriminant',
  goal: 'Diskriminantı hesaplayarak bir denklemin kaç gerçek kökü olduğunu söyleyebilir ve kökleri formülle bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Geçen derste $x^2 + 6x + 2 = 0$ denklemini tam kareye tamamlayarak çözdün. Beş adım sürdü.\n\nAynı adımları her denklemde yeniden yapmak gerekmez. İşlemi bir kez harflerle yaparsan, bütün ikinci derece denklemleri çözen tek bir formül elde edersin.',
      viz: { t: 'formula', tex: 'ax^2 + bx + c = 0 \\;\\Rightarrow\\; x = \\;?' },
    },
    {
      k: 'example',
      text: '$ax^2 + bx + c = 0$ denklemini ($a \\ne 0$) tam kareye tamamlayarak çöz.',
      lines: [
        'İki tarafı $a$ ile böl: $x^2 + \\frac{b}{a}x + \\frac{c}{a} = 0$',
        'Sabit terimi karşıya at: $x^2 + \\frac{b}{a}x = -\\frac{c}{a}$',
        'Katsayının yarısının karesini ekle: $\\left(x + \\frac{b}{2a}\\right)^2 = \\frac{b^2}{4a^2} - \\frac{c}{a}$',
        'Sağ tarafta payda eşitle: $\\left(x + \\frac{b}{2a}\\right)^2 = \\frac{b^2 - 4ac}{4a^2}$',
        'Karekök al: $x + \\frac{b}{2a} = \\pm \\frac{\\sqrt{b^2 - 4ac}}{2a}$',
        'Yalnız bırak: $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$',
      ],
    },
    {
      k: 'explain',
      text: 'Formülde karekökün içindeki ifade belirleyicidir. Ona **diskriminant** denir ve $\\Delta$ (delta) harfiyle gösterilir:\n\n$$\\Delta = b^2 - 4ac$$\n\nBöylece **kök formülü** kısalır:\n\n$$x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$$',
      rule: 'Kök formülü: $x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$ ve $\\Delta = b^2 - 4ac$',
    },
    {
      k: 'quiz',
      text: '$2x^2 - 3x - 5 = 0$ denkleminin diskriminantı kaçtır?',
      options: ['$-31$', '$49$', '$29$', '$31$', '$19$'],
      answer: 1,
      why: '$\\Delta = (-3)^2 - 4 \\cdot 2 \\cdot (-5) = 9 + 40 = 49$. $c$ negatif olduğu için $-4ac$ terimi pozitif olur. $-31$ yanıtı bu işaret hatasından çıkar.',
    },
    {
      k: 'example',
      text: '$2x^2 - 3x - 5 = 0$ denklemini kök formülüyle çöz.',
      lines: [
        'Katsayıları oku: $a = 2$, $b = -3$, $c = -5$',
        'Diskriminant: $\\Delta = 9 + 40 = 49$, öyleyse $\\sqrt{\\Delta} = 7$',
        'Formüle yaz: $x = \\frac{-(-3) \\pm 7}{2 \\cdot 2} = \\frac{3 \\pm 7}{4}$',
        'Artı işaretiyle birinci kök ($x_1$, "x bir" diye okunur): $x_1 = \\frac{3 + 7}{4} = \\frac{5}{2}$',
        'Eksi işaretiyle ikinci kök: $x_2 = \\frac{3 - 7}{4} = -1$',
        'Çözüm kümesi: $\\left\\{-1, \\frac{5}{2}\\right\\}$',
      ],
    },
    {
      k: 'explain',
      text: 'Kök sayısını $\\Delta$ belirler:\n\n- $\\Delta > 0$: $\\pm \\sqrt{\\Delta}$ iki farklı kök verir.\n- $\\Delta = 0$: $\\pm 0$ bir şey değiştirmez. Kökler eşittir: $x = -\\frac{b}{2a}$. Buna **çakışık kök** (çift katlı kök) denir.\n- $\\Delta < 0$: negatif sayının gerçek karekökü yoktur. Gerçek kök yoktur.',
      viz: {
        t: 'table',
        head: ['$\\Delta$', 'Gerçek kök'],
        rows: [
          ['$\\Delta > 0$', 'iki farklı kök'],
          ['$\\Delta = 0$', 'çakışık (eşit) iki kök'],
          ['$\\Delta < 0$', 'yok'],
        ],
      },
      rule: '$\\Delta > 0$: iki farklı gerçek kök. $\\Delta = 0$: çakışık kök, $x = -\\frac{b}{2a}$. $\\Delta < 0$: gerçek kök yok.',
    },
    {
      k: 'explain',
      text: '$y = x^2 - 4x + c$ grafiğinin $x$ eksenini kestiği noktalarda $y = 0$ olur. O noktalar $x^2 - 4x + c = 0$ denkleminin kökleridir.\n\nSürgüyle $c$ değerini büyüt: grafik yukarı kayar. Kökler ne zaman birleşir, ne zaman kaybolur?',
      viz: {
        t: 'dyn',
        param: { label: 'c', min: 0, max: 8, value: 3 },
        view: (v) => {
          const D = 16 - 4 * v;
          const s = D > 0 ? Math.sqrt(D) / 2 : 0;
          return {
            t: 'plot',
            x: [-1, 5],
            y: [-5, 9],
            fns: [{ f: (x) => x * x - 4 * x + v, label: v === 0 ? 'y = x² − 4x' : `y = x² − 4x + ${v}` }],
            pts: D > 0 ? [{ x: 2 - s, y: 0 }, { x: 2 + s, y: 0 }] : D === 0 ? [{ x: 2, y: 0 }] : [],
          };
        },
        caption: (v) => {
          const D = 16 - 4 * v;
          if (D > 0) return `$\\Delta = 16 - 4 \\cdot ${v} = ${D} > 0$: grafik ekseni **iki** noktada keser.`;
          if (D === 0) return '$\\Delta = 16 - 16 = 0$: grafik eksene yalnız dokunur. Kökler birleşti: $x = 2$';
          return `$\\Delta = 16 - 4 \\cdot ${v} = ${D} < 0$: grafik ekseni kesmez. Gerçek kök yok.`;
        },
      },
      rule: 'Gerçek kökler, $y = ax^2 + bx + c$ grafiğinin $x$ eksenini kestiği noktalardır. $\\Delta < 0$ ise grafik ekseni kesmez.',
    },
    {
      k: 'quiz',
      text: '$x^2 + 2x + 5 = 0$ denkleminin kaç gerçek kökü vardır?',
      options: ['$2$', '$1$', '$0$', '$3$'],
      answer: 2,
      why: '$\\Delta = 2^2 - 4 \\cdot 1 \\cdot 5 = -16$. $\\Delta < 0$ olduğu için gerçek kök yoktur. İkinci dereceden bir denklemin en çok iki kökü olur; $3$ hiçbir zaman olamaz.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Katsayıları okumadan önce denklemi $ax^2 + bx + c = 0$ biçimine getir. $x^2 = 3x + 4$ denkleminde $b = 3$ değildir; çünkü düzenlenmiş biçim $x^2 - 3x - 4 = 0$ olur ve $b = -3$ çıkar.\n\nİşaretlere de dikkat et: $b = -3$ ise $b^2 = 9$ ve $-b = 3$ olur. $c$ negatifse $-4ac$ terimi pozitife döner.',
    },
    {
      k: 'input',
      text: '$x^2 - 8x + m = 0$ denkleminin kökleri birbirine eşittir. $m$ kaçtır?',
      answer: 16,
      hints: ['Köklerin eşit olması $\\Delta = 0$ demektir.', '$\\Delta = (-8)^2 - 4 \\cdot 1 \\cdot m = 64 - 4m$. Bunu sıfıra eşitle.'],
      solution: '$\\Delta = 64 - 4m = 0$ olmalı. $4m = 64$, yani $m = 16$. Denklem $x^2 - 8x + 16 = (x - 4)^2 = 0$ olur; çakışık kök $x = 4$\'tür.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1150',
      who: 'II. Bhaskara',
      text: 'Hindistan\'da II. Bhaskara, ikinci derece denklemin iki kökü olabileceğini açıkça yazdı. Negatif kökü de çözüm saydı.\n\nSonraki yüzyıllarda üçüncü ve dördüncü derece için de kök formülü bulundu. Beşinci derecede arayış sonuçsuz kaldı: 1824\'te Abel, genel bir formülün olamayacağını ispatladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bir top yukarı atılıyor; $t$ saniye sonraki yüksekliği $-5t^2 + 10t$ metre. Top 6 metreye çıkar mı? $-5t^2 + 10t = 6$ denkleminde $\\Delta = -20$ çıkar: çıkmaz.\n\nBilgisayar oyunları da aynı soruyu sorar: atılan ok hedefe değdi mi? Yanıtı bir diskriminantın işareti verir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\Delta = b^2 - 4ac$\n- $x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$\n- $\\Delta > 0$: iki kök. $\\Delta = 0$: çakışık kök. $\\Delta < 0$: gerçek kök yok.\n\nKarıştırma: $\\Delta$ kökün kendisi değildir. $\\Delta$, formüldeki karekökün içidir ve kök sayısını söyler.',
    },
  ],
  gens: [
    // the value of the discriminant
    (r, lv) => {
      let a: number;
      let b: number;
      let c: number;
      let text: string;
      const sol: string[] = [];
      const wrong: number[] = [];
      if (lv === 3) {
        // not in standard form: both sides have terms
        a = r.int(1, 3);
        const b0 = r.nz(-8, 8);
        const c0 = r.nz(-6, 6);
        const d = r.nz(-6, 6);
        const e = r.nz(-6, 6);
        b = b0 - d;
        c = c0 - e;
        text = `$${poly([a, b0, c0])} = ${poly([d, e])}$ denkleminin diskriminantı kaçtır?`;
        sol.push(`Önce her şeyi sola topla: $${poly([a, b, c])} = 0$`);
        wrong.push(b0 * b0 - 4 * a * c0, (b0 + d) * (b0 + d) - 4 * a * (c0 + e));
      } else {
        a = lv === 1 ? r.int(1, 3) : r.pick([1, 2, 3, -1, -2]);
        b = lv === 1 ? r.int(2, 9) : r.nz(-9, 9);
        c = lv === 1 ? r.int(1, 6) : r.nz(-7, 7);
        if (lv === 2 && a > 0 && b > 0 && c > 0) c = -c;
        text = `$${poly([a, b, c])} = 0$ denkleminin diskriminantı kaçtır?`;
      }
      const D = b * b - 4 * a * c;
      sol.push(`Katsayılar: $a = ${a}$, $b = ${b}$, $c = ${c}$`, `$\\Delta = b^2 - 4ac = ${par(b)}^2 - 4 \\cdot ${par(a)} \\cdot ${par(c)}$`, a * c === 0 ? `$\\Delta = ${b * b}$` : `$\\Delta = ${b * b} ${sgn(-4 * a * c)} = ${D}$`);
      return numQ({ text, ans: D, positive: false, wrong: [...wrong, b * b + 4 * a * c, -(b * b) - 4 * a * c, b * b - a * c, b * b - 4 * c, b - 4 * a * c], sol });
    },
    // a parameter and the number of roots
    (r, lv) => {
      if (lv === 1) {
        const h = r.nz(-9, 9);
        const b = 2 * h;
        return numQ({
          text: `$x^2 ${sgn(b, 'x')} + m = 0$ denkleminin birbirine eşit iki kökü vardır. $m$ kaçtır?`,
          ans: h * h,
          wrong: [b * b, 2 * h * h, Math.abs(b), Math.abs(h)],
          sol: ['Kökler eşitse $\\Delta = 0$ olur.', `$\\Delta = ${par(b)}^2 - 4 \\cdot 1 \\cdot m = ${b * b} - 4m$`, `$${b * b} - 4m = 0$ ise $m = ${h * h}$`],
        });
      }
      if (lv === 2) {
        if (r.bool()) {
          const a = r.pick([2, 3, 4]);
          const k = r.nz(-4, 4);
          const b = 2 * a * k;
          return numQ({
            text: `$${a}x^2 ${sgn(b, 'x')} + m = 0$ denkleminin çakışık (eşit) iki kökü vardır. $m$ kaçtır?`,
            ans: a * k * k,
            wrong: [a * a * k * k, k * k, b * b, 2 * a * k * k],
            sol: ['Kökler eşitse $\\Delta = 0$ olur.', `$\\Delta = ${par(b)}^2 - 4 \\cdot ${a} \\cdot m = ${b * b} - ${4 * a}m$`, `$${b * b} - ${4 * a}m = 0$ ise $m = ${a * k * k}$`],
          });
        }
        const s = r.int(2, 7);
        const c = s * s;
        return numQ({
          text: `$x^2 + mx + ${c} = 0$ denkleminin kökleri birbirine eşittir. $m$ pozitif olduğuna göre $m$ kaçtır?`,
          ans: 2 * s,
          wrong: [s, 4 * s, c, 2 * c],
          sol: ['Kökler eşitse $\\Delta = 0$ olur.', `$\\Delta = m^2 - 4 \\cdot 1 \\cdot ${c} = m^2 - ${4 * c}$`, `$m^2 = ${4 * c}$ ise $m = ${2 * s}$ veya $m = ${-2 * s}$`, `$m$ pozitif: $m = ${2 * s}$`],
        });
      }
      // an inequality for the discriminant and a whole-number bound
      const b = r.int(3, 11);
      const q = (b * b) / 4;
      const whole = Number.isInteger(q);
      const two = r.bool();
      const ans = two ? (whole ? q - 1 : Math.floor(q)) : Math.floor(q) + 1;
      return numQ({
        text: two
          ? `$x^2 - ${b}x + m = 0$ denkleminin iki farklı gerçek kökü vardır. Buna göre $m$'nin alabileceği en büyük tam sayı değeri kaçtır?`
          : `$x^2 - ${b}x + m = 0$ denkleminin gerçek kökü yoktur. Buna göre $m$'nin alabileceği en küçük tam sayı değeri kaçtır?`,
        ans,
        wrong: two ? [whole ? q : Math.floor(q) + 1, ans - 1, b * b - 1, ans + 2] : [whole ? q : Math.floor(q), ans + 1, b * b + 1, ans - 2],
        sol: [
          `$\\Delta = ${b * b} - 4m$`,
          two ? `İki farklı gerçek kök için $\\Delta > 0$: $${b * b} - 4m > 0$` : `Gerçek kök olmaması için $\\Delta < 0$: $${b * b} - 4m < 0$`,
          `$m ${two ? '<' : '>'} ${fr(b * b, 4)}${whole ? '' : ` = ${tex(q)}`}$`,
          whole ? `Eşitlik yok: $m = ${q}$ olursa $\\Delta = 0$ olur ve kökler çakışır.` : `$${tex(q)}$ bir tam sayı değil; ${two ? 'altındaki' : 'üstündeki'} ilk tam sayıya bak.`,
          `${two ? 'En büyük' : 'En küçük'} tam sayı: $m = ${ans}$`,
        ],
      });
    },
    // solve with the formula: irrational roots
    (r, lv) => {
      let a = 1;
      let b = 2;
      let c = -1;
      for (let t = 0; t < 60; t++) {
        let a1 = 1;
        let b1: number;
        let c1: number;
        if (lv === 1) {
          const h = r.nz(-5, 5);
          b1 = 2 * h;
          c1 = h * h - r.pick([2, 3, 5, 6, 7, 10, 11]);
        } else if (lv === 2) {
          b1 = 2 * r.int(-4, 3) + 1;
          c1 = r.nz(-6, 6);
        } else {
          a1 = r.pick([2, 3]);
          b1 = r.nz(-7, 7);
          c1 = r.nz(-5, 5);
        }
        const D1 = b1 * b1 - 4 * a1 * c1;
        if (D1 > 0 && !Number.isInteger(Math.sqrt(D1))) {
          a = a1;
          b = b1;
          c = c1;
          break;
        }
      }
      const D = b * b - 4 * a * c;
      const right = pmTex(-b, 1, D, 2 * a) ?? '';
      const simple = sqrtTex(D) !== `\\sqrt{${D}}`;
      return mcq({
        text: `$${poly([a, b, c])} = 0$ denkleminin kökleri hangisidir?`,
        right,
        wrong: others(right, [pmTex(b, 1, D, 2 * a), pmTex(-b, 1, b * b + 4 * a * c, 2 * a), pmTex(-b, 1, D, a), pmTex(-b, 2 * a, D, 2 * a), pmTex(b, 1, D, a), pmTex(-b, 1, b * b - a * c, 2 * a)]),
        sol: [
          `Katsayılar: $a = ${a}$, $b = ${b}$, $c = ${c}$`,
          `$\\Delta = ${par(b)}^2 - 4 \\cdot ${a} \\cdot ${par(c)} = ${D}$`,
          `$x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a} = \\frac{${-b} \\pm \\sqrt{${D}}}{${2 * a}}$`,
          ...(simple ? [`Kökü sadeleştir: $\\sqrt{${D}} = ${sqrtTex(D)}$`] : []),
          `Kökler: ${right}`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Kökler ile katsayılar
const kokKatsayi: Lesson = {
  id: 'tyt-kok-katsayi',
  goal: 'Kökleri bulmadan köklerin toplamını, çarpımını ve bunlardan kurulan ifadeleri hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Tablodaki denklemlerin köklerine bak. Köklerin toplamını ve çarpımını denklemin katsayılarıyla karşılaştır.\n\nBir düzen var mı? Varsa kökleri hiç bulmadan toplamlarını söyleyebilirsin.',
      viz: {
        t: 'table',
        head: ['Denklem', 'Kökler', 'Toplam', 'Çarpım'],
        rows: [
          ['$x^2 - 7x + 10 = 0$', '$2$, $5$', '$7$', '$10$'],
          ['$x^2 + x - 6 = 0$', '$2$, $-3$', '$-1$', '$-6$'],
          ['$x^2 - 4x - 5 = 0$', '$5$, $-1$', '$4$', '$-5$'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Kökleri $x_1$ ve $x_2$ olan denklem $a(x - x_1)(x - x_2) = 0$ biçiminde yazılır. Çarpımı aç:\n\n$$ax^2 - a(x_1 + x_2)x + a x_1 x_2 = 0$$\n\nBunu $ax^2 + bx + c = 0$ ile karşılaştır: $b = -a(x_1 + x_2)$ ve $c = a x_1 x_2$.',
      viz: { t: 'formula', tex: 'x_1 + x_2 = -\\frac{b}{a} \\qquad x_1 \\cdot x_2 = \\frac{c}{a}' },
      rule: 'Kökler toplamı $x_1 + x_2 = -\\frac{b}{a}$, kökler çarpımı $x_1 \\cdot x_2 = \\frac{c}{a}$',
    },
    {
      k: 'quiz',
      text: '$2x^2 - 6x - 8 = 0$ denkleminin köklerinin toplamı kaçtır?',
      options: ['$-3$', '$3$', '$-6$', '$-4$', '$6$'],
      answer: 1,
      why: '$x_1 + x_2 = -\\frac{b}{a} = -\\frac{-6}{2} = 3$. Eksi işaretini unutan $-3$ bulur. $a$ ile bölmeyi unutan $6$ bulur. $-4$ ise köklerin çarpımıdır.',
    },
    {
      k: 'explain',
      text: 'Sürgüyle $c$ değerini değiştir. Grafik yukarı aşağı kayar, kökler yer değiştirir.\n\nAma kökler hep $x = 3$ doğrusuna göre simetrik kalır. Bu yüzden toplamları değişmez: $-\\frac{b}{a} = 6$. Çarpımları ise $c$ ile birlikte değişir.',
      viz: {
        t: 'dyn',
        param: { label: 'c', min: -7, max: 8, value: 5 },
        view: (v) => {
          const s = Math.sqrt(9 - v);
          return {
            t: 'plot',
            x: [-2, 8],
            y: [-17, 10],
            fns: [{ f: (x) => x * x - 6 * x + v, label: 'y = x² − 6x + c' }],
            pts: [
              { x: 3 - s, y: 0, tone: 'ok' },
              { x: 3 + s, y: 0, tone: 'ok' },
            ],
            vlines: [3],
          };
        },
        caption: (v) => `$x^2 - 6x ${sgn(v)} = 0$: kökler toplamı $6$, kökler çarpımı $${v}$`,
      },
    },
    {
      k: 'example',
      text: 'Kökleri $3$ ve $-5$ olan, $x^2$\'nin katsayısı $1$ olan denklemi yaz.',
      lines: [
        'Toplam: $3 + (-5) = -2$',
        'Çarpım: $3 \\cdot (-5) = -15$',
        '$a = 1$ iken denklem $x^2 - Sx + P = 0$ biçimindedir ($S$ toplam, $P$ çarpım).',
        'Yerine yaz: $x^2 - (-2)x + (-15) = 0$',
        'Düzenle: $x^2 + 2x - 15 = 0$',
      ],
    },
    {
      k: 'input',
      text: 'Kökleri $-2$ ve $7$ olan denklem $x^2 + bx + c = 0$ biçimindedir. $b + c$ kaçtır?',
      answer: -19,
      hints: ['Köklerin toplamı $-b$, çarpımı $c$\'dir.', 'Toplam $5$, öyleyse $b = -5$. Çarpım $-14$, öyleyse $c = -14$.'],
      solution: 'Toplam: $-2 + 7 = 5 = -b$, yani $b = -5$. Çarpım: $(-2) \\cdot 7 = -14 = c$. $b + c = -5 + (-14) = -19$.',
    },
    {
      k: 'explain',
      text: 'Bazı ifadeler kökler yer değiştirince değişmez. Bunlara **simetrik ifade** denir. Hepsi toplam ve çarpımla yazılabilir:\n\n$$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$$\n\n$$\\frac{1}{x_1} + \\frac{1}{x_2} = \\frac{x_1 + x_2}{x_1 x_2}$$',
      rule: '$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$ ve $\\frac{1}{x_1} + \\frac{1}{x_2} = \\frac{x_1 + x_2}{x_1 x_2}$',
    },
    {
      k: 'example',
      text: '$x^2 - 5x + 3 = 0$ denkleminin kökleri $x_1$ ve $x_2$ olsun. $x_1^2 + x_2^2$ ve $\\frac{1}{x_1} + \\frac{1}{x_2}$ kaçtır?',
      lines: [
        'Kökler tam sayı değil. Onları bulmaya gerek yok.',
        'Toplam: $x_1 + x_2 = 5$. Çarpım: $x_1 x_2 = 3$',
        '$x_1^2 + x_2^2 = 5^2 - 2 \\cdot 3 = 25 - 6 = 19$',
        '$\\frac{1}{x_1} + \\frac{1}{x_2} = \\frac{5}{3}$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Toplam formülünde eksi vardır: $-\\frac{b}{a}$. Çarpım formülünde yoktur: $\\frac{c}{a}$. Sınavdaki yanlışların çoğu bu eksiden gelir.\n\nFormülü kullanmadan önce denklemi $ax^2 + bx + c = 0$ biçimine getir. $x^2 = 4x - 1$ denkleminde kökler toplamı $-4$ değil, $4$\'tür.',
      rule: 'Formülleri kullanmadan önce denklemi $ax^2 + bx + c = 0$ biçimine getir.',
    },
    {
      k: 'quiz',
      text: '$3x^2 + 6x - 2 = 0$ denkleminin kökleri $x_1$ ve $x_2$ ise $\\frac{1}{x_1} + \\frac{1}{x_2}$ kaçtır?',
      options: ['$-3$', '$\\frac{1}{3}$', '$2$', '$3$', '$-\\frac{1}{3}$'],
      answer: 3,
      why: 'Toplam $-\\frac{6}{3} = -2$, çarpım $-\\frac{2}{3}$. Oran: $\\frac{-2}{-2/3} = 3$. Kesri ters kuran $\\frac{1}{3}$ bulur. Toplamın eksisini unutan $-3$ bulur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1591',
      who: 'François Viète',
      text: 'Fransız matematikçi Viète, bilinmeyenler için de bilinen sayılar için de harf kullandı. Böylece tek bir denklemi değil, bütün bir denklem türünü inceleyebildi.\n\nKökler ile katsayılar arasındaki bağıntılar bugün de onun adıyla **Viète bağıntıları** diye anılır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Çevresi $14$ m, alanı $12$ m² olan bir halı düşün. Kenarlarının toplamı $7$, çarpımı $12$. Kenarlar $t^2 - 7t + 12 = 0$ denkleminin kökleridir: $3$ m ve $4$ m.\n\nHesap makineleri de kökleri bulurken bu bağı kullanır: bir kökü bulup ikincisini $\\frac{c}{a}$ değerini ona bölerek hesaplar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $x_1 + x_2 = -\\frac{b}{a}$, $x_1 \\cdot x_2 = \\frac{c}{a}$\n- Kökleri bilinen denklem: $x^2 - Sx + P = 0$ ($S$ toplam, $P$ çarpım)\n- $x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$\n\nKarıştırma: toplamda eksi işareti vardır, çarpımda yoktur.',
    },
  ],
  gens: [
    // sum and product of the roots
    (r, lv) => {
      if (lv === 1) {
        const p = r.nz(-7, 7);
        let q = r.nz(-7, 7);
        while (q === -p) q = r.nz(-7, 7);
        const S = p + q;
        const P = p * q;
        const sum = r.bool();
        return numQ({
          text: `$${poly([1, -S, P])} = 0$ denkleminin köklerinin ${sum ? 'toplamı' : 'çarpımı'} kaçtır?`,
          ans: sum ? S : P,
          positive: false,
          wrong: sum ? [-S, P, -P] : [-P, S, -S],
          sol: [`$a = 1$, $b = ${-S}$, $c = ${P}$`, sum ? `$x_1 + x_2 = -\\frac{b}{a} = ${S}$` : `$x_1 \\cdot x_2 = \\frac{c}{a} = ${P}$`],
        });
      }
      if (lv === 2) {
        const a = r.pick([2, 3, 4, 5]);
        let b = r.nz(-9, 9);
        let c = r.nz(-9, 9);
        while (c - b === 0 || b * b - 4 * a * c <= 0) {
          b = r.nz(-9, 9);
          c = r.nz(-9, 9);
        }
        return fracQ({
          text: `$${poly([a, b, c])} = 0$ denkleminin kökleri $x_1$ ve $x_2$ olsun. $x_1 + x_2 + x_1 \\cdot x_2$ toplamı kaçtır?`,
          ans: [c - b, a],
          wrong: [
            [b + c, a],
            [-b - c, a],
            [c - b, 1],
            [b - c, a],
          ],
          sol: [`$x_1 + x_2 = -\\frac{b}{a} = ${fr(-b, a)}$`, `$x_1 \\cdot x_2 = \\frac{c}{a} = ${fr(c, a)}$`, `Topla: $${fr(-b, a)} ${c * a > 0 ? '+' : '-'} ${fr(Math.abs(c), a)} = ${fr(c - b, a)}$`],
        });
      }
      // a parameter in the coefficients
      let p = 1;
      let q = 2;
      let s = 1;
      let m = 1;
      for (let t = 0; t < 80; t++) {
        p = r.nz(-4, 4);
        q = r.pick([2, 3, -2, -3]);
        s = r.nz(-6, 6);
        m = r.int(-5, 6);
        const S0 = m + p;
        if (S0 !== 0 && S0 * S0 - 4 * (q * m + s) >= 0) break;
      }
      const S = m + p;
      const P = q * m + s;
      return numQ({
        text: `$x^2 - (m ${sgn(p)})x ${sgn(q, 'm')} ${sgn(s)} = 0$ denkleminin köklerinin toplamı $${S}$ olduğuna göre köklerin çarpımı kaçtır?`,
        ans: P,
        positive: false,
        wrong: [q * (-S - p) + s, q * m - s, m, -P, q * (S + p) + s],
        sol: [`Kökler toplamı: $-\\frac{b}{a} = m ${sgn(p)}$`, `$m ${sgn(p)} = ${S}$ ise $m = ${m}$`, `Kökler çarpımı: $\\frac{c}{a} = ${q}m ${sgn(s)}$`, `$${q} \\cdot ${par(m)} ${sgn(s)} = ${P}$`],
      });
    },
    // the equation from its roots
    (r, lv) => {
      if (lv === 1) {
        const x1 = r.nz(-8, 8);
        let x2 = r.nz(-8, 8);
        while (x2 === x1 || x2 === -x1) x2 = r.nz(-8, 8);
        const S = x1 + x2;
        const P = x1 * x2;
        const right = eqTex([1, -S, P]);
        return mcq({
          text: `Kökleri $${x1}$ ve $${x2}$ olan, $x^2$'nin katsayısı $1$ olan denklem hangisidir?`,
          right,
          wrong: others(right, [eqTex([1, S, P]), eqTex([1, -S, -P]), eqTex([1, S, -P]), eqTex([1, -P, S]), eqTex([1, -S + 1, P]), eqTex([1, -S, P + 1])]),
          sol: [`Toplam: $${x1} ${sgn(x2)} = ${S}$`, `Çarpım: $${par(x1)} \\cdot ${par(x2)} = ${P}$`, `$x^2 - (${S})x + (${P}) = 0$`, `Denklem: ${right}`],
        });
      }
      if (lv === 2) {
        let a = 2;
        let b = 1;
        let q = 1;
        for (let t = 0; t < 80; t++) {
          a = r.pick([2, 3]);
          b = r.nz(-5, 5);
          q = r.nz(-4, 4);
          if (gcd(a, b) === 1 && a * q + b !== 0) break;
        }
        const right = eqTex([a, -(a * q + b), b * q]);
        return mcq({
          text: `Kökleri $${fr(b, a)}$ ve $${q}$ olan, $x^2$'nin katsayısı $${a}$ olan denklem hangisidir?`,
          right,
          wrong: others(right, [eqTex([a, a * q + b, b * q]), eqTex([a, -(a * q + b), -b * q]), eqTex([a, -(q + b), b * q]), eqTex([b, -(b * q + a), a * q]), eqTex([a, -(a * q + b), b * q + 1]), eqTex([a, -(a * q + b) + 1, b * q])]),
          sol: [
            `Toplam: $${fr(b, a)} ${sgn(q)} = ${fr(a * q + b, a)}$`,
            `Çarpım: $${fr(b, a)} \\cdot ${par(q)} = ${fr(b * q, a)}$`,
            `$x_1 + x_2 = -\\frac{b}{a}$ ve $x_1 x_2 = \\frac{c}{a}$, $a = ${a}$`,
            `$b = ${-(a * q + b)}$ ve $c = ${b * q}$`,
            `Denklem: ${right}`,
          ],
        });
      }
      // new roots built from the roots of a given equation
      let b = 1;
      let c = -1;
      do {
        b = r.nz(-6, 6);
        c = r.nz(-8, 8);
      } while (b * b - 4 * c <= 0);
      const S = -b;
      const P = c;
      const shift = r.bool();
      const k = shift ? r.pick([1, 2, 3, -1, -2]) : r.pick([2, 3, -2]);
      const S2 = shift ? S + 2 * k : k * S;
      const P2 = shift ? P + k * S + k * k : k * k * P;
      const right = eqTex([1, -S2, P2]);
      const cands = shift
        ? [eqTex([1, S2, P2]), eqTex([1, -(S + k), P + k]), eqTex([1, -S2, P + k * k]), eqTex([1, -S2, -P2])]
        : [eqTex([1, S2, P2]), eqTex([1, -S2, k * P]), eqTex([1, -S2, -P2]), eqTex([1, -S, P2])];
      const newRoots = shift ? `$x_1 ${sgn(k)}$ ve $x_2 ${sgn(k)}$` : `$${k}x_1$ ve $${k}x_2$`;
      return mcq({
        text: `$${poly([1, b, c])} = 0$ denkleminin kökleri $x_1$ ve $x_2$ olsun. Kökleri ${newRoots} olan ve $x^2$'nin katsayısı $1$ olan denklem hangisidir?`,
        right,
        wrong: others(right, [...cands, eqTex([1, -S2 + 1, P2]), eqTex([1, -S2, P2 + 1]), eqTex([1, -S2 - 1, P2])]),
        sol: [
          `Verilen denklemde $x_1 + x_2 = ${S}$ ve $x_1 x_2 = ${P}$`,
          shift ? `Yeni toplam: $(x_1 + x_2) ${sgn(2 * k)} = ${S2}$` : `Yeni toplam: $${k}(x_1 + x_2) = ${S2}$`,
          shift ? `Yeni çarpım: $x_1x_2 ${sgn(k, '(x_1 + x_2)')} + ${k * k} = ${P} ${sgn(k * S)} + ${k * k} = ${P2}$` : `Yeni çarpım: $${k * k} \\cdot x_1x_2 = ${P2}$`,
          `Denklem: ${right}`,
        ],
      });
    },
    // symmetric expressions
    (r, lv) => {
      if (lv === 1) {
        let b = 1;
        let c = -1;
        do {
          b = r.nz(-7, 7);
          c = r.nz(-9, 9);
        } while (b * b - 4 * c <= 0);
        const S = -b;
        const ans = S * S - 2 * c;
        return numQ({
          text: `$${poly([1, b, c])} = 0$ denkleminin kökleri $x_1$ ve $x_2$ olsun. $x_1^2 + x_2^2$ kaçtır?`,
          ans,
          positive: false,
          wrong: [S * S + 2 * c, S * S - c, S * S, -ans, S - 2 * c],
          sol: [`$x_1 + x_2 = ${S}$ ve $x_1 x_2 = ${c}$`, '$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$', `$= ${par(S)}^2 - 2 \\cdot ${par(c)} = ${S * S} ${sgn(-2 * c)} = ${ans}$`],
        });
      }
      let a = 2;
      let b = 1;
      let c = -1;
      do {
        a = r.pick([2, 3, 4, 5]);
        b = r.nz(-9, 9);
        c = r.nz(-9, 9);
      } while (b * b - 4 * a * c <= 0 || Math.abs(b) === Math.abs(c));
      const eq = `$${poly([a, b, c])} = 0$ denkleminin kökleri $x_1$ ve $x_2$ olsun.`;
      const base = [`$x_1 + x_2 = -\\frac{b}{a} = ${fr(-b, a)}$`, `$x_1 x_2 = \\frac{c}{a} = ${fr(c, a)}$`];
      if (lv === 2)
        return fracQ({
          text: `${eq} $\\frac{1}{x_1} + \\frac{1}{x_2}$ kaçtır?`,
          ans: [-b, c],
          wrong: [
            [b, c],
            [c, -b],
            [-b, a],
            [c, a],
          ],
          sol: [...base, '$\\frac{1}{x_1} + \\frac{1}{x_2} = \\frac{x_1 + x_2}{x_1 x_2}$', `$= ${fr(-b, a)} : ${fr(c, a)} = ${fr(-b, c)}$`],
        });
      if (r.bool()) {
        const D = b * b - 4 * a * c;
        return fracQ({
          text: `${eq} $(x_1 - x_2)^2$ kaçtır?`,
          ans: [D, a * a],
          wrong: [
            [b * b + 4 * a * c, a * a],
            [D, a],
            [b * b - 2 * a * c, a * a],
            [b * b, a * a],
          ],
          sol: [...base, '$(x_1 - x_2)^2 = (x_1 + x_2)^2 - 4x_1x_2$', `$= \\left(${fr(-b, a)}\\right)^2 - 4 \\cdot \\left(${fr(c, a)}\\right) = ${fr(D, a * a)}$`],
        });
      }
      const top = b * b - 2 * a * c;
      return fracQ({
        text: `${eq} $\\frac{x_1}{x_2} + \\frac{x_2}{x_1}$ kaçtır?`,
        ans: [top, a * c],
        wrong: [
          [b * b + 2 * a * c, a * c],
          [b * b - 4 * a * c, a * c],
          [top, a * a],
          [a * c, top],
        ],
        sol: [
          ...base,
          'Payda eşitle: $\\frac{x_1^2 + x_2^2}{x_1 x_2}$',
          `$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2 = ${fr(b * b, a * a)} ${c > 0 ? '-' : '+'} ${fr(Math.abs(2 * c), a)} = ${fr(top, a * a)}$`,
          `Böl: $${fr(top, a * a)} : ${fr(c, a)} = ${fr(top, a * c)}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Karmaşık sayılar
/** p ± qi as a root pair: '1 \pm 2i', '\pm 3i' */
const pmI = (p: number, q: number): string => `$${p === 0 ? '' : `${tex(p)} `}\\pm ${q === 1 ? '' : tex(q)}i$`;

/** i + i² + ... + iⁿ */
const iSum = (n: number): F => {
  let re = 0;
  let im = 0;
  for (let k = 1; k <= n % 4; k++) {
    re += iPow(k)[0];
    im += iPow(k)[1];
  }
  return [re, im];
};

const karmasik: Lesson = {
  id: 'tyt-karmasik',
  goal: 'i sayısını tanır, karmaşık sayılarla toplama ve çarpma yapar, Δ < 0 iken kökleri bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$x^2 + 1 = 0$ denklemi $x^2 = -1$ demektir. Hiçbir gerçek sayının karesi negatif olmaz. Grafik de $x$ eksenini kesmez: $\\Delta = -4 < 0$.\n\nDenklemin kökü gerçekten yok mu? Yoksa bildiğimiz sayılar mı yetmiyor?',
      viz: { t: 'plot', x: [-3, 3], y: [-2, 8], fns: [{ f: (x) => x * x + 1, label: 'y = x² + 1' }] },
    },
    {
      k: 'explain',
      text: 'Karesi $-1$ olan yeni bir sayı tanımlarız. Adı $i$ olur:\n\n$$i^2 = -1$$\n\n$i$ bir gerçek sayı değildir; sayı doğrusunda yeri yoktur. Onunla $\\sqrt{-4} = 2i$ yazabiliriz, çünkü $(2i)^2 = 4i^2 = -4$ olur.',
      rule: '$i^2 = -1$. $k > 0$ ise $\\sqrt{-k} = i\\sqrt{k}$.',
    },
    {
      k: 'explain',
      text: '$a$ ve $b$ gerçek sayılar olsun. $z = a + bi$ biçimindeki sayıya **karmaşık sayı** denir.\n\n- $a$: **gerçek kısım**, $\\operatorname{Re}(z)$\n- $b$: **sanal kısım**, $\\operatorname{Im}(z)$\n\nKarmaşık sayı düzlemde bir noktadır: yatayda $a$, dikeyde $b$.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], Z: [3, 2], A: [3, 0], B: [0, 2] },
        segs: [{ s: 'OZ', arrow: true }, { s: 'AZ', dash: true, label: '2' }, { s: 'BZ', dash: true, label: '3' }],
        texts: [{ at: [3.4, 2.4], s: '3 + 2i' }],
        hide: ['A', 'B'],
        axes: true,
      },
      rule: '$z = a + bi$ sayısında $a$ gerçek kısım, $b$ sanal kısımdır. Sanal kısım $b$\'dir, $bi$ değil.',
    },
    {
      k: 'quiz',
      text: '$z = 4 - 5i$ sayısının sanal kısmı kaçtır?',
      options: ['$5i$', '$-5$', '$4$', '$-5i$', '$5$'],
      answer: 1,
      why: '$z = a + bi$ biçiminde $a = 4$ ve $b = -5$. Sanal kısım $b$ sayısıdır: $-5$. $i$ harfi kısma dahil değildir; $-5i$ yaygın bir yanlıştır. $4$ gerçek kısımdır.',
    },
    {
      k: 'example',
      text: 'Toplarken gerçek kısımları ve sanal kısımları ayrı topla. Çarparken parantezleri dağıt, $i^2$ yerine $-1$ yaz.\n\n$z_1 = 2 + 3i$ ve $z_2 = 1 - i$ için $z_1 + z_2$ ve $z_1 \\cdot z_2$ nedir?',
      lines: [
        'Gerçek kısımlar: $2 + 1 = 3$. Sanal kısımlar: $3 + (-1) = 2$',
        'Toplam: $z_1 + z_2 = 3 + 2i$',
        'Çarpımı dağıt: $(2 + 3i)(1 - i) = 2 - 2i + 3i - 3i^2$',
        '$i^2 = -1$ olduğu için $-3i^2 = 3$',
        'Topla: $(2 + 3) + (-2i + 3i) = 5 + i$',
      ],
    },
    {
      k: 'input',
      text: '$(3 + 2i)(3 - 2i)$ çarpımı kaçtır?',
      answer: 13,
      hints: ['Dağıt: $9 - 6i + 6i - 4i^2$', 'Ortadaki iki terim birbirini götürür. $i^2$ yerine $-1$ yaz.'],
      solution: '$9 - 6i + 6i - 4i^2 = 9 - 4 \\cdot (-1) = 9 + 4 = 13$. Sonuç bir gerçek sayıdır; $i$ kayboldu.',
    },
    {
      k: 'explain',
      text: '$z = a + bi$ ise $\\overline{z} = a - bi$ sayısına $z$\'nin **eşleniği** denir ("z bar" diye okunur). Sanal kısmın işareti değişir. Düzlemde $z$ ile $\\overline{z}$, yatay eksene göre simetriktir.\n\nSayıyı eşleniğiyle çarpınca $i$ kaybolur: $z \\cdot \\overline{z} = a^2 + b^2$. Bölmede payı ve paydayı paydanın eşleniğiyle çarp.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], Z: [3, 2], W: [3, -2] },
        segs: [{ s: 'OZ', arrow: true }, { s: 'OW', arrow: true }, { s: 'ZW', dash: true }],
        texts: [
          { at: [3.6, 2.3], s: '3 + 2i' },
          { at: [3.6, -2.3], s: '3 − 2i' },
        ],
        hide: ['Z', 'W'],
        axes: true,
      },
      rule: '$z = a + bi$ ise eşleniği $\\overline{z} = a - bi$ ve $z \\cdot \\overline{z} = a^2 + b^2$',
    },
    {
      k: 'example',
      text: '$x^2 - 2x + 5 = 0$ denklemini karmaşık sayılarda çöz.',
      lines: [
        'Diskriminant: $\\Delta = (-2)^2 - 4 \\cdot 1 \\cdot 5 = -16$. Gerçek kök yok.',
        'Negatif sayının karekökü: $\\sqrt{-16} = 4i$',
        'Kök formülü: $x = \\frac{2 \\pm 4i}{2} = 1 \\pm 2i$',
        'Kökler $1 + 2i$ ve $1 - 2i$: birbirinin eşleniği.',
        'Denetim: toplam $2 = -\\frac{b}{a}$, çarpım $1 + 4 = 5 = \\frac{c}{a}$',
      ],
    },
    {
      k: 'explain',
      text: '$i$\'nin kuvvetlerini sırayla hesapla: $i^1 = i$, $i^2 = -1$, $i^3 = i^2 \\cdot i = -i$, $i^4 = i^2 \\cdot i^2 = 1$.\n\nSonra aynı dört değer tekrar eder. Sürgüyle $n$\'yi değiştir: ok her adımda çeyrek tur döner.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 12, value: 1 },
        view: (v) => ({
          t: 'geo',
          pts: { O: [0, 0], P: iPow(v), A: [1, 0], B: [0, 1], C: [-1, 0], D: [0, -1] },
          circles: [{ c: 'O', r: 1, dash: true }],
          segs: [{ s: 'OP', arrow: true, tone: 'acc' }],
          hide: ['O', 'P', 'A', 'B', 'C', 'D'],
          texts: [
            { at: [1.3, 0], s: '1' },
            { at: [0, 1.25], s: 'i' },
            { at: [-1.3, 0], s: '−1' },
            { at: [0, -1.25], s: '−i' },
          ],
        }),
        caption: (v) => `$${v}$ sayısının $4$ ile bölümünden kalan $${v % 4}$: $i^{${v}} = ${cTex(...iPow(v))}$`,
      },
      rule: '$i^4 = 1$. $i^n$ için $n$\'yi $4$\'e böl; kalan $k$ ise $i^n = i^k$ olur.',
    },
    {
      k: 'quiz',
      text: '$i^{15} + i^{26}$ toplamı hangisidir?',
      options: ['$1 - i$', '$-1 + i$', '$0$', '$-1 - i$', '$1 + i$'],
      answer: 3,
      why: '$15$\'in $4$ ile bölümünden kalan $3$: $i^{15} = i^3 = -i$. $26$\'nın kalanı $2$: $i^{26} = -1$. Toplam $-1 - i$. $i^3 = i$ sanan $-1 + i$ bulur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1572',
      who: 'Rafael Bombelli',
      text: '1545\'te Cardano, üçüncü derece denklemlerin formülünü yayımladı. Hesap sırasında negatif sayıların karekökü çıkıyordu. Cardano onlara "işe yaramaz" dedi.\n\nBombelli 1572\'de bu sayılarla toplama ve çarpma kurallarını yazdı. 1777\'de Euler, $\\sqrt{-1}$ için $i$ harfini kullandı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Elektrik mühendisleri alternatif akım devrelerini karmaşık sayılarla hesaplar. Bobin ve kondansatörün akıma etkisi sanal kısma yazılır.\n\nTelefonun sesi frekanslarına ayırırken kullandığı Fourier dönüşümü de karmaşık sayılarla çalışır. $i$ ile çarpmak düzlemde çeyrek tur döndürmektir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $i^2 = -1$; $z = a + bi$: $a$ gerçek, $b$ sanal kısım.\n- Eşlenik $\\overline{z} = a - bi$; $z \\cdot \\overline{z} = a^2 + b^2$\n- $\\Delta < 0$ ise kökler eşlenik iki karmaşık sayıdır.\n- $i^n$: $n$\'nin $4$ ile bölümünden kalana bak.\n\nKarıştırma: $\\sqrt{-4} \\cdot \\sqrt{-9}$, $\\sqrt{36}$ değildir: $2i \\cdot 3i = -6$.',
    },
  ],
  gens: [
    // addition, multiplication, division
    (r, lv) => {
      const a = r.nz(-6, 6);
      const b = r.nz(-6, 6);
      const c = r.nz(-5, 5);
      const d = r.nz(-5, 5);
      const z1 = cTex(a, b);
      const z2 = cTex(c, d);
      const near = (re: number, im: number) => [cTex(re + 1, im), cTex(re, im + 1), cTex(re - 1, im), cTex(re, im - 1)].map((s) => `$${s}$`);
      if (lv === 1) {
        const plus = r.bool();
        const re = plus ? a + c : a - c;
        const im = plus ? b + d : b - d;
        const right = `$${cTex(re, im)}$`;
        const cands = plus ? [cTex(a + c, b - d), cTex(a - c, b + d), cTex(im, re), cTex(re, -im)] : [cTex(a + c, b + d), cTex(a - c, b + d), cTex(a + c, b - d), cTex(-re, -im)];
        return mcq({
          text: `$z_1 = ${z1}$ ve $z_2 = ${z2}$ ise $z_1 ${plus ? '+' : '-'} z_2$ hangisidir?`,
          right,
          wrong: others(right, [...cands.map((s) => `$${s}$`), ...near(re, im)]),
          sol: [`Gerçek kısımlar: $${a} ${plus ? '+' : '-'} ${par(c)} = ${re}$`, `Sanal kısımlar: $${b} ${plus ? '+' : '-'} ${par(d)} = ${im}$`, `Sonuç: ${right}`],
        });
      }
      if (lv === 2) {
        const re = a * c - b * d;
        const im = a * d + b * c;
        const right = `$${cTex(re, im)}$`;
        const cands = [cTex(a * c + b * d, im), cTex(re, a * d - b * c), cTex(a * c, b * d), cTex(re, -im), cTex(a * c + b * d, a * d - b * c)];
        return mcq({
          text: `$(${z1})(${z2})$ çarpımı hangisidir?`,
          right,
          wrong: others(right, [...cands.map((s) => `$${s}$`), ...near(re, im)]),
          sol: [
            `Dağıt: $${a * c} ${sgn(a * d, 'i')} ${sgn(b * c, 'i')} ${sgn(b * d, 'i^2')}$`,
            `$i^2 = -1$: $${sgn(b * d, 'i^2')}$ terimi $${-b * d}$ olur`,
            `Gerçek kısım: $${a * c} ${sgn(-b * d)} = ${re}$`,
            `Sanal kısım: $${a * d} ${sgn(b * c)} = ${im}$`,
            `Sonuç: ${right}`,
          ],
        });
      }
      // division with a clean result: z1 = w · z2
      const p = r.nz(-4, 4);
      const q = r.nz(-4, 4);
      const c2 = r.nz(-3, 3);
      const d2 = r.nz(-3, 3);
      const n1 = cTex(p * c2 - q * d2, p * d2 + q * c2);
      const N = c2 * c2 + d2 * d2;
      const right = `$${cTex(p, q)}$`;
      return mcq({
        text: `$\\frac{${n1}}{${cTex(c2, d2)}}$ bölümü hangisidir?`,
        right,
        wrong: others(right, [cTex(q, p), cTex(p, -q), cTex(-p, q), cTex(-p, -q), cTex(p * N, q * N), ...near(p, q).map((s) => s.slice(1, -1))].map((s) => `$${s}$`)),
        sol: [
          `Payı ve paydayı paydanın eşleniğiyle çarp: $${cTex(c2, -d2)}$`,
          `Payda: $${par(c2)}^2 + ${par(d2)}^2 = ${N}$`,
          `Pay: $(${n1})(${cTex(c2, -d2)}) = ${cTex(p * N, q * N)}$`,
          `Böl: $\\frac{${cTex(p * N, q * N)}}{${N}} = ${cTex(p, q)}$`,
        ],
      });
    },
    // powers of i
    (r, lv) => {
      const all = ['1', '-1', 'i', '-i', '0', '1 + i', '1 - i', '-1 + i', '-1 - i'].map((s) => `$${s}$`);
      if (lv === 1) {
        const n = r.int(5, 99);
        const right = `$${cTex(...iPow(n))}$`;
        return mcq({
          text: `$i^{${n}}$ hangisidir?`,
          right,
          wrong: others(right, all),
          sol: [`$${n}$ sayısını $4$'e böl: kalan $${n % 4}$`, `$i^4 = 1$ olduğu için $i^{${n}} = i^{${n % 4}}$`, `Sonuç: ${right}`],
        });
      }
      if (lv === 2) {
        const m = r.int(5, 60);
        let n = r.int(5, 60);
        while ((n - m) % 4 === 0) n = r.int(5, 60);
        const [a, b] = iPow(m);
        const [c, d] = iPow(n);
        const right = `$${cTex(a + c, b + d)}$`;
        const w = (u: F, v: F) => `$${cTex(u[0] + v[0], u[1] + v[1])}$`;
        return mcq({
          text: `$i^{${m}} + i^{${n}}$ toplamı hangisidir?`,
          right,
          wrong: others(right, [w(iPow(m + 1), iPow(n)), w(iPow(m), iPow(n + 2)), w(iPow(m + 2), iPow(n)), `$${cTex(-(a + c), -(b + d))}$`, ...all]),
          sol: [`$${m}$ sayısının $4$ ile bölümünden kalan $${m % 4}$: $i^{${m}} = ${cTex(a, b)}$`, `$${n}$ sayısının $4$ ile bölümünden kalan $${n % 4}$: $i^{${n}} = ${cTex(c, d)}$`, `Topla: ${right}`],
        });
      }
      const n = r.int(10, 80);
      const s = iSum(n);
      const right = `$${cTex(...s)}$`;
      const w = (k: number) => `$${cTex(...iSum(k))}$`;
      return mcq({
        text: `$i + i^2 + i^3 + \\dots + i^{${n}}$ toplamı hangisidir?`,
        right,
        wrong: others(right, [w(n + 1), w(n - 1), w(n + 2), `$${cTex(...iPow(n))}$`, ...all]),
        sol: [
          'Ardışık dört kuvvetin toplamı sıfırdır: $i + (-1) + (-i) + 1 = 0$',
          `$${n} = 4 \\cdot ${Math.floor(n / 4)} + ${n % 4}$: ilk $${n - (n % 4)}$ terim toplamı $0$ eder`,
          n % 4 === 0 ? 'Geriye terim kalmaz.' : `Kalan terimler: ${[1, 2, 3].slice(0, n % 4).map((k) => `$${cTex(...iPow(k))}$`).join(', ')}`,
          `Toplam: ${right}`,
        ],
      });
    },
    // conjugates and complex roots
    (r, lv) => {
      if (lv === 1) {
        const a = r.nz(-7, 7);
        const b = r.nz(-7, 7);
        return numQ({
          text: `$z = ${cTex(a, b)}$ ise $z \\cdot \\overline{z}$ kaçtır?`,
          ans: a * a + b * b,
          positive: false,
          wrong: [a * a - b * b, (a + b) * (a + b), 2 * a, a * a + b],
          sol: [`Eşlenik: $\\overline{z} = ${cTex(a, -b)}$`, `$z \\cdot \\overline{z} = a^2 + b^2 = ${par(a)}^2 + ${par(b)}^2$`, `$= ${a * a} + ${b * b} = ${a * a + b * b}$`],
        });
      }
      let p = r.nz(-4, 4);
      let q = r.int(1, 5);
      while (q === Math.abs(p)) {
        p = r.nz(-4, 4);
        q = r.int(1, 5);
      }
      const B = -2 * p;
      const C = p * p + q * q;
      if (lv === 2) {
        const right = pmI(p, q);
        return mcq({
          text: `$${poly([1, B, C])} = 0$ denkleminin kökleri hangisidir?`,
          right,
          wrong: others(right, [pmI(-p, q), pmI(p, 2 * q), pmI(2 * p, 2 * q), pmI(q, p > 0 ? p : -p), pmI(p, q + 1), pmI(p + 1, q)]),
          sol: [`$\\Delta = ${par(B)}^2 - 4 \\cdot ${C} = ${B * B - 4 * C}$`, `$\\sqrt{${B * B - 4 * C}} = ${2 * q}i$`, `$x = \\frac{${-B} \\pm ${2 * q}i}{2}$`, `Kökler: ${right}`],
        });
      }
      return numQ({
        text: `Katsayıları gerçek sayı olan $x^2 + mx + n = 0$ denkleminin bir kökü $${cTex(p, q)}$ olduğuna göre $m + n$ kaçtır?`,
        ans: B + C,
        positive: false,
        wrong: [2 * p + C, B + p * p - q * q, -p + C, B - C, C],
        sol: [`Katsayılar gerçekse öteki kök eşleniktir: $${cTex(p, -q)}$`, `Kökler toplamı $${2 * p} = -m$, yani $m = ${B}$`, `Kökler çarpımı $${par(p)}^2 + ${q * q} = ${C} = n$`, `$m + n = ${B} ${sgn(C)} = ${B + C}$`],
      });
    },
  ],
};

export default [ikinciDerece, diskriminant, kokKatsayi, karmasik] satisfies Lesson[];
