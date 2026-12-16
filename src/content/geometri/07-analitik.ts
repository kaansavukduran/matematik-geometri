// Geometri · Analitik geometri
import type { Geo, Lesson } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, gcd, poly, sqrtTex, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
type P = [number, number];
/** a point in LaTeX: (2, -3) */
const PT = (x: number, y: number) => `(${tex(x)}, ${tex(y)})`;
const $ = (s: string) => `$${s}$`;
/** a number in a sum: negative numbers in parentheses */
const pn = (x: number): string => (x < 0 ? `(${tex(x)})` : tex(x));
/** a coefficient before a letter: 1 -> '', -1 -> '-' */
const cf = (m: number) => (m === 1 ? '' : m === -1 ? '-' : `${tex(m)}`);
const DEG = (x: number) => `$${tex(x)}^\\circ$`;
/** a x + b y + c = 0 in LaTeX */
const lin = (a: number, b: number, c: number): string => {
  const parts: string[] = [];
  const term = (k: number, v: string) => {
    if (k === 0) return;
    const abs = Math.abs(k);
    const body = v && abs === 1 ? v : `${tex(abs)}${v}`;
    parts.push(parts.length ? `${k < 0 ? '-' : '+'} ${body}` : `${k < 0 ? '-' : ''}${body}`);
  };
  term(a, 'x');
  term(b, 'y');
  term(c, '');
  return `${parts.join(' ') || '0'} = 0`;
};
/** y = m x + n in LaTeX (m, n whole numbers) */
const yForm = (m: number, n: number) => `y = ${poly([m, n])}`;
/** a geo drawing on axes */
const ax = (pts: Record<string, P>, more: Omit<Geo, 't' | 'pts'> = {}): Geo => ({ t: 'geo', pts, axes: true, ...more });
/** twice the signed area of the triangle ABC */
const area2 = (A: P, B: P, C: P) => A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]);
/** distinct wrong options; options with a decimal inside a point are dropped (2,5 next to a comma reads badly) */
const uniq = (right: string, list: string[]) => [...new Set(list)].filter((x) => x !== right && !(x.startsWith('(') && x.includes('{,}')));

const TRI: [number, number, number][] = [
  [3, 4, 5],
  [4, 3, 5],
  [6, 8, 10],
  [8, 6, 10],
  [5, 12, 13],
  [12, 5, 13],
];

// ---------------------------------------------------------------- Noktanın analitiği
const nokta: Lesson = {
  id: 'geo-nokta-analitik',
  goal: 'Koordinatları verilen noktalar için uzaklık, orta nokta, bölen nokta, ağırlık merkezi ve üçgen alanı bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir haritada iki şehrin konumu iki sayıyla verilmiş: $A(1, 1)$ ve $B(5, 4)$. Elinde cetvel yok; yalnız bu sayılar var.\n\nİki şehir arasındaki kuş uçuşu uzaklığı bulabilir misin? Bu derste noktaları sayılarla ölçeceksin.',
      viz: ax({ A: [1, 1], B: [5, 4] }, { segs: [{ s: 'AB', label: '?' }] }),
    },
    {
      k: 'explain',
      text: '$A(x_1, y_1)$ ile $B(x_2, y_2)$ arasında bir dik üçgen kur. Yatay kenar $|x_2 - x_1|$, dikey kenar $|y_2 - y_1|$. Pisagor ile:\n\n$$|AB| = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$$\n\nŞekilde: $\\sqrt{4^2 + 3^2} = 5$.',
      viz: ax({ A: [1, 1], B: [5, 4], C: [5, 1] }, { segs: [{ s: 'AB', label: '5' }, { s: 'AC', label: '4', dash: true }, { s: 'CB', label: '3', dash: true }], rights: ['ACB'], hide: ['C'] }),
      rule: 'İki nokta arası uzaklık: $|AB| = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$.',
    },
    {
      k: 'quiz',
      text: '$A(-2, 1)$ ile $B(4, 9)$ noktaları arasındaki uzaklık kaç birimdir?',
      options: ['$14$', '$2\\sqrt{26}$', '$10$', '$100$', '$2\\sqrt{17}$'],
      answer: 2,
      why: '$\\sqrt{(4 - (-2))^2 + (9 - 1)^2} = \\sqrt{36 + 64} = 10$. $14 = 6 + 8$, karekök almadan toplamaktır. $2\\sqrt{17}$, $-2$\'nin eksisini kaçırmaktır.',
    },
    {
      k: 'explain',
      text: '$[AB]$\'nin **orta noktası** $M$, iki ucun tam ortasındadır. Yatayda $x_1$ ile $x_2$\'nin, dikeyde $y_1$ ile $y_2$\'nin tam ortasına düşer:\n\n$$M\\left(\\frac{x_1 + x_2}{2}, \\frac{y_1 + y_2}{2}\\right)$$\n\nŞekilde $A(1, 1)$, $B(7, 5)$ için $M(4, 3)$.',
      viz: ax({ A: [1, 1], B: [7, 5], M: [4, 3] }, { segs: [{ s: 'AM', tick: 1 }, { s: 'MB', tick: 1 }] }),
      rule: 'Orta nokta: $M\\left(\\frac{x_1 + x_2}{2}, \\frac{y_1 + y_2}{2}\\right)$.',
    },
    {
      k: 'explain',
      text: '$P$, $[AB]$ üzerinde ve $|AP| : |PB| = m : n$ olsun. $[AB]$\'yi $m + n$ eş parçaya böl; $P$, $A$\'dan $m$ parça ötededir. Her koordinat da aynı oranda ilerler:\n\n$$x_P = x_1 + \\frac{m}{m + n}(x_2 - x_1)$$\n\n$y_P$ aynı yolla bulunur. Şekilde oran $1 : 2$.',
      viz: ax({ A: [1, 1], B: [10, 7], P: [4, 3], Q: [7, 5] }, { segs: [{ s: 'AP', tick: 1 }, { s: 'PQ', tick: 1 }, { s: 'QB', tick: 1 }], hide: ['Q'] }),
      rule: '$|AP| : |PB| = m : n$ ise $x_P = x_1 + \\frac{m}{m + n}(x_2 - x_1)$; $y_P$ de aynı yolla bulunur.',
    },
    {
      k: 'input',
      text: '$A(2, 1)$ ve $B(14, 9)$ veriliyor. $P$ noktası $[AB]$ üzerinde ve $|AP| : |PB| = 3 : 1$. $P$\'nin apsisi ($x$ koordinatı) kaçtır?',
      viz: ax({ A: [2, 1], B: [14, 9], P: [11, 7] }, { segs: ['AP', 'PB'] }),
      answer: 11,
      hints: ['$[AB]$\'yi $3 + 1 = 4$ eş parçaya böl. $P$, $A$\'dan $3$ parça ötededir.', '$x_P = 2 + \\frac{3}{4}(14 - 2)$'],
      solution: '$x_P = 2 + \\frac{3}{4} \\cdot 12 = 2 + 9 = 11$. Ordinat: $1 + \\frac{3}{4} \\cdot 8 = 7$. Yani $P(11, 7)$.',
    },
    {
      k: 'explain',
      text: 'Ağırlık merkezi $G$, kenarortayı köşeden başlayarak $2 : 1$ böler. $M$, $[BC]$\'nin orta noktası olsun. Bölen nokta kuralını $A$ ile $M$ arasında uygula; sonuç sadeleşir:\n\n$$G\\left(\\frac{x_1 + x_2 + x_3}{3}, \\frac{y_1 + y_2 + y_3}{3}\\right)$$',
      viz: ax({ A: [2, 7], B: [0, 1], C: [7, 1], M: [3.5, 1], G: [3, 3] }, { polys: ['ABC'], segs: [{ s: 'AG', tick: 1, tone: 'info' }, { s: 'GM', tone: 'info' }] }),
      rule: 'Ağırlık merkezi: $G\\left(\\frac{x_1 + x_2 + x_3}{3}, \\frac{y_1 + y_2 + y_3}{3}\\right)$.',
    },
    {
      k: 'example',
      text: '$A(1, 1)$, $B(6, 2)$ ve $C(3, 5)$ köşeli üçgenin alanı kaç birimkaredir?',
      viz: ax({ A: [1, 1], B: [6, 2], C: [3, 5], D: [6, 1], E: [6, 5], F: [1, 5] }, { polys: [{ p: 'ABC', fill: 'acc' }, { p: 'ADEF', dash: true, tone: 'dim' }], hide: ['D', 'E', 'F'] }),
      lines: ['Üçgeni, kenarları eksenlere paralel bir dikdörtgenin içine al: $x$ için $1$ ile $6$, $y$ için $1$ ile $5$ arası.', 'Dikdörtgen: $5 \\cdot 4 = 20$', 'Dışarıda kalan üç dik üçgen: $\\frac{5 \\cdot 1}{2} = 2,5$, $\\frac{3 \\cdot 3}{2} = 4,5$, $\\frac{2 \\cdot 4}{2} = 4$', '$20 - (2,5 + 4,5 + 4) = 9$', 'Alan: $9$ birimkare'],
    },
    {
      k: 'explain',
      text: 'Bu yol her üçgende işler ve kısa bir formüle dönüşür:\n\n$$S = \\frac{1}{2}\\left|x_1(y_2 - y_3) + x_2(y_3 - y_1) + x_3(y_1 - y_2)\\right|$$\n\nDeneme: $\\frac{1}{2}|1 \\cdot (2 - 5) + 6 \\cdot (5 - 1) + 3 \\cdot (1 - 2)| = \\frac{1}{2} \\cdot 18 = 9$. Köşe sırası değişince işaret değişir; mutlak değer bu yüzden var.',
      rule: 'Üçgenin alanı: $S = \\frac{1}{2}\\left|x_1(y_2 - y_3) + x_2(y_3 - y_1) + x_3(y_1 - y_2)\\right|$.',
    },
    {
      k: 'quiz',
      text: '$A(0, 1)$, $B(4, -1)$ ve $C(2, 5)$ köşeli üçgenin alanı kaç birimkaredir?',
      viz: ax({ A: [0, 1], B: [4, -1], C: [2, 5] }, { polys: [{ p: 'ABC', fill: 'acc' }] }),
      options: ['$20$', '$10$', '$12$', '$5$', '$8$'],
      answer: 1,
      why: '$\\frac{1}{2}|0 \\cdot (-1 - 5) + 4 \\cdot (5 - 1) + 2 \\cdot (1 - (-1))| = \\frac{1}{2}|16 + 4| = 10$. $20$, $\\frac{1}{2}$ çarpanını unutmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1637',
      who: 'René Descartes',
      text: 'Descartes, 1637\'de yayımlanan *Geometri* adlı eserinde noktaları sayılarla, eğrileri denklemlerle anlattı. Böylece bir geometri sorusu cebir sorusuna dönüştü.\n\nAynı fikre Fermat da ulaşmıştı. "Kartezyen" sözü, Descartes\'ın Latince adından (Cartesius) gelir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Navigasyon uygulamaları, yakın iki konum arasındaki kuş uçuşu uzaklığı koordinatlardan hesaplar.\n- Oyunlarda bir karakterin hedefe uzaklığı her karede koordinatlardan bulunur.\n- Tapu ve harita mühendisliğinde arsanın alanı köşe koordinatlarından hesaplanır. Bu yüzden alan formülüne "arazi ölçücü formülü" de denir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Uzaklık: $\\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$ (Pisagor). Orta nokta: koordinatların ortalaması.\n- $m : n$ bölen nokta: $x_1 + \\frac{m}{m + n}(x_2 - x_1)$. Ağırlık merkezi: üç köşenin ortalaması.\n- Alan: $\\frac{1}{2}|x_1(y_2 - y_3) + x_2(y_3 - y_1) + x_3(y_1 - y_2)|$.\n\nKarıştırma: orta noktada koordinatlar **toplanır**, uzaklıkta **çıkarılır**.',
    },
  ],
  gens: [
    // distance
    (r, lv) => {
      const [a, b, c] = r.pick(TRI);
      const x1 = r.int(-5, 4);
      const y1 = r.int(-5, 4);
      const sx = r.pick([1, -1]);
      const sy = r.pick([1, -1]);
      const x2 = x1 + sx * a;
      const y2 = y1 + sy * b;
      if (lv === 1)
        return numQ({
          text: `$A${PT(x1, y1)}$ ile $B${PT(x2, y2)}$ noktaları arasındaki uzaklık kaç birimdir?`,
          viz: ax({ A: [x1, y1], B: [x2, y2] }, { segs: [{ s: 'AB', label: '?' }] }),
          ans: c,
          wrong: [a + b, Math.abs(a - b), c * c, Math.abs(x2 + x1) + Math.abs(y2 + y1)],
          sol: [`Yatay fark: $${tex(x2)} - ${pn(x1)} = ${tex(x2 - x1)}$, dikey fark: $${tex(y2)} - ${pn(y1)} = ${tex(y2 - y1)}$`, `$|AB| = \\sqrt{${(x2 - x1) ** 2} + ${(y2 - y1) ** 2}} = \\sqrt{${c * c}} = ${c}$`],
        });
      if (lv === 2)
        return numQ({
          text: `$A(${tex(x1)}, k)$ ile $B${PT(x2, y1)}$ noktaları arasındaki uzaklık $${c}$ birimdir. $k$\'nin alabileceği değerlerin toplamı kaçtır?`,
          viz: ax({ A: [x1, y1 + b], A1: [x1, y1 - b], B: [x2, y1] }, { segs: [{ s: 'AB', label: `${c}` }, { s: 'A1B', label: `${c}`, dash: true }] }),
          ans: 2 * y1,
          wrong: [y1 + b, y1 - b, b, 2 * b],
          sol: [`$(${tex(x2)} - ${pn(x1)})^2 + (${tex(y1)} - k)^2 = ${c}^2$`, `$${a * a} + (${tex(y1)} - k)^2 = ${c * c}$, yani $(${tex(y1)} - k)^2 = ${b * b}$`, `$k - ${pn(y1)} = ${b}$ veya $-${b}$: $k = ${y1 + b}$ veya $k = ${y1 - b}$`, `Toplam: $${2 * y1}$`],
        });
      for (;;) {
        const p = r.int(-4, 6);
        const ax1 = r.int(-5, 7);
        const ay = r.nz(-6, 6);
        const d2 = (ax1 - p) ** 2 + ay * ay;
        const cands: P[] = [];
        for (let bx = -8; bx <= 10; bx++)
          for (let by = -8; by <= 8; by++) if (by !== 0 && bx !== ax1 && (bx - p) ** 2 + by * by === d2 && !(bx === 2 * p - ax1 && by === ay)) cands.push([bx, by]);
        if (!cands.length) continue;
        const [bx, by] = r.pick(cands);
        const k1 = 2 * (bx - ax1);
        const k2 = bx * bx + by * by - ax1 * ax1 - ay * ay;
        return numQ({
          text: `$A${PT(ax1, ay)}$ ve $B${PT(bx, by)}$ veriliyor. $x$ ekseni üzerinde, $A$ ve $B$\'ye eşit uzaklıktaki $P$ noktasının apsisi kaçtır?`,
          viz: ax({ A: [ax1, ay], B: [bx, by], P: [p, 0] }, { segs: [{ s: 'PA', tick: 1 }, { s: 'PB', tick: 1 }] }),
          ans: p,
          wrong: [(ax1 + bx) / 2, (ay + by) / 2, -p, p + 1],
          positive: false,
          sol: [`$P(x, 0)$ olsun: $|PA|^2 = |PB|^2$`, `$(x - ${pn(ax1)})^2 + ${ay * ay} = (x - ${pn(bx)})^2 + ${by * by}$`, `$x^2$\'ler sadeleşir: $${tex(k1)}x = ${tex(k2)}$`, `$x = ${p}$`],
        });
      }
    },
    // midpoint and dividing point
    (r, lv) => {
      if (lv === 1) {
        const x1 = r.int(-6, 6);
        const y1 = r.int(-6, 6);
        const x2 = x1 + 2 * r.nz(-5, 5);
        const y2 = y1 + 2 * r.nz(-5, 5);
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const right = PT(mx, my);
        return mcq({
          text: `$A${PT(x1, y1)}$ ve $B${PT(x2, y2)}$ ise $[AB]$\'nin orta noktası hangisidir?`,
          viz: ax({ A: [x1, y1], B: [x2, y2], M: [mx, my] }, { segs: [{ s: 'AM', tick: 1 }, { s: 'MB', tick: 1 }] }),
          right: $(right),
          wrong: uniq(right, [PT((x2 - x1) / 2, (y2 - y1) / 2), PT(x1 + x2, y1 + y2), PT(my, mx), PT(-mx, my), PT(mx, -my)]).slice(0, 4).map($),
          sol: [`$x_M = \\frac{${tex(x1)} + ${pn(x2)}}{2} = ${tex(mx)}$`, `$y_M = \\frac{${tex(y1)} + ${pn(y2)}}{2} = ${tex(my)}$`, `$M${right}$`],
        });
      }
      if (lv === 2) {
        const x1 = r.int(-6, 6);
        const y1 = r.int(-6, 6);
        const mx = x1 + r.nz(-4, 4);
        const my = y1 + r.nz(-4, 4);
        const bx = 2 * mx - x1;
        const by = 2 * my - y1;
        const right = PT(bx, by);
        return mcq({
          text: `$[AB]$\'nin orta noktası $M${PT(mx, my)}$ ve $A${PT(x1, y1)}$ ise $B$ noktası hangisidir?`,
          viz: ax({ A: [x1, y1], B: [bx, by], M: [mx, my] }, { segs: [{ s: 'AM', tick: 1 }, { s: 'MB', tick: 1 }] }),
          right: $(right),
          wrong: uniq(right, [PT((x1 + mx) / 2, (y1 + my) / 2), PT(mx - x1, my - y1), PT(x1 + mx, y1 + my), PT(2 * x1 - mx, 2 * y1 - my), PT(2 * mx + x1, 2 * my + y1)]).slice(0, 4).map($),
          sol: [`$\\frac{${tex(x1)} + x_B}{2} = ${tex(mx)}$, yani $x_B = 2 \\cdot ${tex(mx)} - ${pn(x1)} = ${tex(bx)}$`, `$\\frac{${tex(y1)} + y_B}{2} = ${tex(my)}$, yani $y_B = ${tex(by)}$`, `$B${right}$`],
        });
      }
      const [m, n] = r.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]] as [number, number][]);
      const u = r.nz(-2, 2);
      const v = r.nz(-2, 2);
      const x1 = r.int(-5, 3);
      const y1 = r.int(-5, 3);
      const B: P = [x1 + (m + n) * u, y1 + (m + n) * v];
      const p: P = [x1 + m * u, y1 + m * v];
      const right = PT(p[0], p[1]);
      return mcq({
        text: `$A${PT(x1, y1)}$ ve $B${PT(B[0], B[1])}$ veriliyor. $P$ noktası $[AB]$ üzerinde ve $\\frac{|AP|}{|PB|} = \\frac{${m}}{${n}}$ ise $P$ noktası hangisidir?`,
        viz: ax({ A: [x1, y1], B, P: p }, { segs: ['AP', 'PB'] }),
        right: $(right),
        wrong: uniq(right, [PT(x1 + n * u, y1 + n * v), PT((x1 + B[0]) / 2, (y1 + B[1]) / 2), PT(p[0] + u, p[1] + v), PT(p[0] - u, p[1] - v), PT(p[1], p[0]), PT(p[0], p[1] + v), PT(p[0] + u, p[1])]).slice(0, 4).map($),
        sol: [`$[AB]$\'yi $${m} + ${n} = ${m + n}$ eş parçaya böl; $P$, $A$\'dan $${m}$ parça ötede.`, `$x_P = ${tex(x1)} + \\frac{${m}}{${m + n}} \\cdot ${pn(B[0] - x1)} = ${tex(p[0])}$`, `$y_P = ${tex(y1)} + \\frac{${m}}{${m + n}} \\cdot ${pn(B[1] - y1)} = ${tex(p[1])}$`, `$P${right}$`],
      });
    },
    // centroid and area
    (r, lv) => {
      const gx = r.int(-3, 4);
      const gy = r.int(-3, 4);
      let A: P;
      let B: P;
      let C: P;
      for (;;) {
        A = [gx + r.int(-5, 5), gy + r.int(-5, 5)];
        B = [gx + r.int(-5, 5), gy + r.int(-5, 5)];
        C = [3 * gx - A[0] - B[0], 3 * gy - A[1] - B[1]];
        if (Math.abs(area2(A, B, C)) >= 6 && Math.abs(C[0]) <= 10 && Math.abs(C[1]) <= 10) break;
      }
      const S = Math.abs(area2(A, B, C)) / 2;
      const names = `$A${PT(A[0], A[1])}$, $B${PT(B[0], B[1])}$`;
      if (lv === 1) {
        const right = PT(gx, gy);
        return mcq({
          text: `${names} ve $C${PT(C[0], C[1])}$ köşeli üçgenin ağırlık merkezi hangisidir?`,
          viz: ax({ A, B, C, G: [gx, gy] }, { polys: ['ABC'] }),
          right: $(right),
          wrong: uniq(right, [PT(3 * gx, 3 * gy), PT((B[0] + C[0]) / 2, (B[1] + C[1]) / 2), PT(gy, gx), PT(-gx, gy), PT(gx, -gy), PT(gx + 1, gy)]).slice(0, 4).map($),
          sol: [`$x_G = \\frac{${tex(A[0])} + ${pn(B[0])} + ${pn(C[0])}}{3} = ${tex(gx)}$`, `$y_G = \\frac{${tex(A[1])} + ${pn(B[1])} + ${pn(C[1])}}{3} = ${tex(gy)}$`, `$G${right}$`],
        });
      }
      const t1 = A[0] * (B[1] - C[1]);
      const t2 = B[0] * (C[1] - A[1]);
      const t3 = C[0] * (A[1] - B[1]);
      const areaSol = [`$S = \\frac{1}{2}|x_1(y_2 - y_3) + x_2(y_3 - y_1) + x_3(y_1 - y_2)|$`, `$= \\frac{1}{2}|${tex(t1)} + ${pn(t2)} + ${pn(t3)}| = \\frac{1}{2} \\cdot ${tex(2 * S)} = ${tex(S)}$`];
      if (lv === 2)
        return numQ({
          text: `${names} ve $C${PT(C[0], C[1])}$ köşeli üçgenin alanı kaç birimkaredir?`,
          viz: ax({ A, B, C }, { polys: [{ p: 'ABC', fill: 'acc' }] }),
          ans: S,
          wrong: [2 * S, S / 2, Math.abs(t1 + t2 - t3) / 2, S + 1],
          sol: areaSol,
        });
      return numQ({
        text: `$ABC$ üçgeninde ${names} ve ağırlık merkezi $G${PT(gx, gy)}$ veriliyor. $ABC$ üçgeninin alanı kaç birimkaredir?`,
        viz: ax({ A, B, G: [gx, gy] }, { segs: ['AB'] }),
        ans: S,
        wrong: [2 * S, S / 3, S / 2, Math.abs(area2(A, B, [gx, gy])) / 2],
        sol: [`$x_C = 3 \\cdot ${tex(gx)} - ${pn(A[0])} - ${pn(B[0])} = ${tex(C[0])}$, $y_C = ${tex(C[1])}$`, ...areaSol],
      });
    },
  ],
};

// ---------------------------------------------------------------- Doğrunun denklemi
const dogru: Lesson = {
  id: 'geo-dogru-denklem',
  goal: 'İki noktadan veya bir nokta ve eğimden doğru denklemi yazabilir, genel biçimden eğim ve eksen kesişimlerini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Yol levhasında **yüzde 10 eğim** yazıyor. Bu, yatayda $100$ m ilerleyince $10$ m yükselmek demektir.\n\nBir doğrunun dikliğini tek bir sayıyla söyleyebilir miyiz? Bu sayıya **eğim** denir.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [10, 1], C: [10, 0] }, polys: [{ p: 'ABC', fill: 'acc' }], segs: [{ s: 'AC', label: '100 m' }, { s: 'CB', label: '10 m' }], rights: ['ACB'] },
    },
    {
      k: 'explain',
      text: 'Doğru üzerinde iki nokta seç: $A(x_1, y_1)$ ve $B(x_2, y_2)$. Dikey değişimi yatay değişime böl:\n\n$$m = \\frac{y_2 - y_1}{x_2 - x_1}$$\n\nŞekilde $m = \\frac{2}{4} = \\frac{1}{2}$: sağa $1$ birim gidince $\\frac{1}{2}$ birim yükselir.',
      viz: ax({ A: [1, 1], B: [5, 3], C: [5, 1] }, { lines: ['AB'], segs: [{ s: 'AC', label: '4', dash: true }, { s: 'CB', label: '2', dash: true }], rights: ['ACB'], hide: ['C'] }),
      rule: 'Eğim: $m = \\frac{y_2 - y_1}{x_2 - x_1}$ (dikey değişim bölü yatay değişim).',
    },
    {
      k: 'explain',
      tag: 'neden',
      text: 'Hangi iki noktayı seçersen seç, oluşan dik üçgenler benzerdir; oran değişmez. Bu oran, doğrunun $x$ ekseniyle yaptığı $\\alpha$ açısının **tanjantı**dır: $\\tan \\alpha$, karşı dik kenarın komşu dik kenara oranıdır.\n\nSürgüyle eğimi değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'Eğim m', min: -3, max: 3, step: 0.5, value: 1 },
        view: (v) => ({ t: 'plot', x: [-4, 4], y: [-4, 4], fns: [{ f: (x) => v * x + 1, label: `m = ${tex(v).replace('{,}', ',')}` }], pts: [{ x: 0, y: 1 }] }),
        caption: (v) => (v > 0 ? `$m = ${tex(v)} > 0$: doğru sağa doğru yükselir, açı dar.` : v < 0 ? `$m = ${tex(v)} < 0$: doğru sağa doğru alçalır, açı geniş.` : '$m = 0$: doğru yataydır.'),
      },
      rule: 'Eğim, doğrunun $x$ ekseninin pozitif yönüyle yaptığı açının tanjantıdır: $m = \\tan \\alpha$.',
    },
    {
      k: 'quiz',
      text: '$A(-1, 2)$ ve $B(3, 10)$ noktalarından geçen doğrunun eğimi kaçtır?',
      options: ['$\\frac{1}{2}$', '$-2$', '$2$', '$6$', '$4$'],
      answer: 2,
      why: '$m = \\frac{10 - 2}{3 - (-1)} = \\frac{8}{4} = 2$. $\\frac{1}{2}$, oranı ters kurmaktır. $4$ ise paydada $3 - 1$ alıp $-1$\'in eksisini kaçırmaktır.',
    },
    {
      k: 'explain',
      text: 'Eğimi $m$ olan ve $A(x_1, y_1)$\'den geçen doğruda başka bir $(x, y)$ noktası al. Eğim her yerde $m$ olduğu için $\\frac{y - y_1}{x - x_1} = m$, yani:\n\n$$y - y_1 = m(x - x_1)$$\n\nDoğru $y$ eksenini $(0, n)$\'de kesiyorsa bu $y = mx + n$ olur.',
      viz: ax({ A: [2, 3], N: [0, -1] }, { lines: ['NA'], texts: [{ at: [3.2, 3], s: 'A(2, 3)' }, { at: [1.4, -1.4], s: '(0, n)' }] }),
      rule: 'Nokta ve eğimle: $y - y_1 = m(x - x_1)$. Eğimi $m$, $y$ eksenini $(0, n)$\'de kesen doğru: $y = mx + n$.',
    },
    {
      k: 'example',
      text: '$A(2, 3)$ ve $B(4, 7)$ noktalarından geçen doğrunun denklemi nedir?',
      viz: ax({ A: [2, 3], B: [4, 7] }, { lines: ['AB'] }),
      lines: ['Eğim: $m = \\frac{7 - 3}{4 - 2} = 2$', 'Nokta ve eğim: $y - 3 = 2(x - 2)$', 'Parantezi aç: $y - 3 = 2x - 4$', '$y = 2x - 1$', 'Kontrol: $x = 4$ için $y = 7$; doğru $B$\'den de geçer.'],
    },
    {
      k: 'input',
      text: 'Eğimi $3$ olan ve $(1, 5)$ noktasından geçen doğru, $y$ eksenini $(0, n)$ noktasında kesiyor. $n$ kaçtır?',
      answer: 2,
      hints: ['Nokta ve eğim: $y - 5 = 3(x - 1)$.', '$y$ ekseninde $x = 0$\'dır.'],
      solution: '$x = 0$ için $y - 5 = 3 \\cdot (0 - 1) = -3$, yani $y = 2$. Doğru $y = 3x + 2$, $n = 2$.',
    },
    {
      k: 'explain',
      text: 'Doğru çoğu zaman **genel biçimde** verilir: $ax + by + c = 0$. $y$\'yi yalnız bırakınca eğim çıkar: $m = -\\frac{a}{b}$.\n\nEksen kesişimleri için $x = 0$ ve $y = 0$ koy. $2x + 3y - 12 = 0$ doğrusu eksenleri $(0, 4)$ ve $(6, 0)$\'da keser. Bu doğru $\\frac{x}{6} + \\frac{y}{4} = 1$ diye de yazılır.',
      viz: ax({ O: [0, 0], P: [6, 0], Q: [0, 4] }, { lines: ['PQ'], segs: [{ s: 'OP', label: '6', tone: 'info' }, { s: 'OQ', label: '4', tone: 'info' }], hide: ['O'] }),
      rule: '$ax + by + c = 0$ doğrusunun eğimi $-\\frac{a}{b}$\'dir. Eksenleri $(p, 0)$ ve $(0, q)$\'da kesen doğru: $\\frac{x}{p} + \\frac{y}{q} = 1$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$x = 3$ gibi dikey bir doğruda yatay değişim $0$\'dır. Sıfıra bölünemez: eğimi **tanımsızdır**. $y = 2$ gibi yatay bir doğrunun eğimi ise $0$\'dır.\n\nİkinci tuzak: $ax + by + c = 0$\'da eğim $\\frac{a}{b}$ değil, $-\\frac{a}{b}$\'dir.',
      viz: ax({ K: [3, -1], L: [3, 4], M: [-1, 2], N: [5, 2] }, { lines: [{ l: 'KL', tone: 'info' }, { l: 'MN', tone: 'vio' }], texts: [{ at: [3.9, 3.6], s: 'x = 3', tone: 'info' }, { at: [-0.3, 2.5], s: 'y = 2', tone: 'vio' }], hide: ['K', 'L', 'M', 'N'] }),
    },
    {
      k: 'quiz',
      text: '$3x - 2y + 6 = 0$ doğrusunun eğimi kaçtır?',
      options: ['$-\\frac{3}{2}$', '$\\frac{3}{2}$', '$\\frac{2}{3}$', '$-\\frac{2}{3}$', '$3$'],
      answer: 1,
      why: '$-2y = -3x - 6$, yani $y = \\frac{3}{2}x + 3$. Kısa yol: $-\\frac{a}{b} = -\\frac{3}{-2} = \\frac{3}{2}$. $-\\frac{3}{2}$, $b$\'nin eksisini unutmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1636 dolayı',
      who: 'Pierre de Fermat',
      text: 'Fermat, Descartes\'tan bağımsız olarak koordinat fikrine ulaştı. Kısa bir yazısında birinci dereceden, iki bilinmeyenli her denklemin bir doğru çizdiğini gösterdi.\n\nBu yazı, Fermat\'nın ölümünden sonra basıldı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Taksi ücreti: açılış $n$ TL, kilometre başına $m$ TL. Ücret $y = mx + n$ doğrusudur.\n- Yol ve rampa yapımında eğim yüzdeyle verilir: yüzde 8 eğim, $m = 0,08$ demektir.\n- Sabit hızla giden bir aracın zaman-konum grafiği bir doğrudur; eğimi hızdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Eğim: $m = \\frac{y_2 - y_1}{x_2 - x_1} = \\tan \\alpha$.\n- $y - y_1 = m(x - x_1)$ ve $y = mx + n$. Genel biçim $ax + by + c = 0$, eğim $-\\frac{a}{b}$.\n- Dikey doğrunun eğimi tanımsız, yatay doğrununki $0$.\n\nKarıştırma: eğimde dikey değişim **pay**, yatay değişim **payda**dır.',
    },
  ],
  gens: [
    // slope
    (r, lv) => {
      if (lv === 1) {
        const x1 = r.int(-6, 5);
        const y1 = r.int(-6, 6);
        let x2 = r.int(-6, 7);
        if (x2 === x1) x2 = x1 + 3;
        let y2 = r.int(-6, 7);
        if (y2 === y1) y2 = y1 - 2;
        const dx = x2 - x1;
        const dy = y2 - y1;
        return fracQ({
          text: `$A${PT(x1, y1)}$ ve $B${PT(x2, y2)}$ noktalarından geçen doğrunun eğimi kaçtır?`,
          viz: ax({ A: [x1, y1], B: [x2, y2] }, { lines: ['AB'] }),
          ans: [dy, dx],
          wrong: [[dx, dy], [-dy, dx], [y2 + y1, x2 + x1], [dy, x2 + x1]],
          sol: [`$m = \\frac{${tex(y2)} - ${pn(y1)}}{${tex(x2)} - ${pn(x1)}} = \\frac{${dy}}{${dx}}$`, `$m = ${fr(dy, dx)}$`],
        });
      }
      if (lv === 2) {
        const T: [number, string, string][] = [
          [30, '\\frac{\\sqrt{3}}{3}', '30-60-90 üçgeninde $30^\\circ$\'nin karşısı $1$, komşusu $\\sqrt{3}$: $\\tan 30^\\circ = \\frac{1}{\\sqrt{3}} = \\frac{\\sqrt{3}}{3}$'],
          [45, '1', 'İkizkenar dik üçgende iki dik kenar eşit: $\\tan 45^\\circ = 1$'],
          [60, '\\sqrt{3}', '30-60-90 üçgeninde $60^\\circ$\'nin karşısı $\\sqrt{3}$, komşusu $1$: $\\tan 60^\\circ = \\sqrt{3}$'],
          [120, '-\\sqrt{3}', 'Eğim negatif: açı geniş. Doğru, $x$ ekseniyle öbür yanda $60^\\circ$ yapar; $\\tan 60^\\circ = \\sqrt{3}$'],
          [135, '-1', 'Eğim negatif: açı geniş. Öbür yanda $45^\\circ$; $\\tan 45^\\circ = 1$'],
          [150, '-\\frac{\\sqrt{3}}{3}', 'Eğim negatif: açı geniş. Öbür yanda $30^\\circ$; $\\tan 30^\\circ = \\frac{\\sqrt{3}}{3}$'],
        ];
        const [a, m, why] = r.pick(T);
        const k = Math.tan((a * Math.PI) / 180);
        return numQ({
          text: `Eğimi $${m}$ olan bir doğrunun $x$ ekseninin pozitif yönüyle yaptığı açı kaç derecedir?`,
          viz: { t: 'plot', x: [-4, 4], y: [-4, 4], fns: [{ f: (x) => k * x }] },
          ans: a,
          wrong: [180 - a, Math.abs(90 - a), a + 90, 90 + (180 - a)].filter((w) => w > 0 && w < 180),
          fmt: DEG,
          sol: ['$m = \\tan \\alpha$', why, a > 90 ? `$\\alpha = 180^\\circ - ${180 - a}^\\circ = ${a}^\\circ$` : `$\\alpha = ${a}^\\circ$`],
        });
      }
      const p = r.nz(-3, 3);
      const q = r.int(1, 3);
      const g = gcd(Math.abs(p), q);
      const [pp, qq] = [p / g, q / g];
      const x1 = r.int(-4, 2);
      const y1 = r.int(-4, 3);
      const t = r.pick([1, 2]);
      const s = t + r.int(1, 2);
      const B: P = [x1 + t * qq, y1 + t * pp];
      const C: P = [x1 + s * qq, y1 + s * pp];
      return numQ({
        text: `$A${PT(x1, y1)}$, $B${PT(B[0], B[1])}$ ve $C(k, ${tex(C[1])})$ noktaları aynı doğru üzerindedir. $k$ kaçtır?`,
        viz: ax({ A: [x1, y1], B, C }, { lines: ['AB'] }),
        ans: C[0],
        wrong: [C[0] + qq, x1 + s * pp, C[1], -C[0]],
        positive: false,
        sol: [`$AB$ eğimi: $\\frac{${tex(B[1])} - ${pn(y1)}}{${tex(B[0])} - ${pn(x1)}} = ${fr(pp, qq)}$`, `$AC$ eğimi de aynı olmalı: $\\frac{${tex(C[1])} - ${pn(y1)}}{k - ${pn(x1)}} = ${fr(pp, qq)}$`, `$k - ${pn(x1)} = ${tex(C[0] - x1)}$`, `$k = ${tex(C[0])}$`],
      });
    },
    // writing the equation
    (r, lv) => {
      if (lv < 3) {
        const m = r.nz(-4, 4);
        const x1 = r.nz(-4, 4);
        const y1 = r.int(-5, 5);
        const n = y1 - m * x1;
        const d = r.pick([1, 2]);
        const B: P = [x1 + d, y1 + m * d];
        const right = yForm(m, n);
        const wrong = uniq(right, [yForm(m, y1 + m * x1), yForm(m, -n), yForm(-m, y1 + m * x1), yForm(m, y1), yForm(-m, n), yForm(m, n + 1)]).slice(0, 4).map($);
        const solHead = lv === 1 ? [] : [`Eğim: $m = \\frac{${tex(B[1])} - ${pn(y1)}}{${tex(B[0])} - ${pn(x1)}} = ${m}$`];
        return mcq({
          text: lv === 1 ? `Eğimi $${m}$ olan ve $${PT(x1, y1)}$ noktasından geçen doğrunun denklemi hangisidir?` : `$A${PT(x1, y1)}$ ve $B${PT(B[0], B[1])}$ noktalarından geçen doğrunun denklemi hangisidir?`,
          viz: ax(lv === 1 ? { A: [x1, y1] } : { A: [x1, y1], B }, { lines: lv === 1 ? undefined : ['AB'] }),
          right: $(right),
          wrong,
          sol: [...solHead, `$y - ${pn(y1)} = ${cf(m)}(x - ${pn(x1)})$`, `$y = ${m}x ${m * x1 >= 0 ? '-' : '+'} ${Math.abs(m * x1)} ${y1 >= 0 ? '+' : '-'} ${Math.abs(y1)}$`, `$${right}$`],
        });
      }
      const p = r.int(2, 9);
      let q = r.int(2, 9);
      if (q === p) q += 1;
      const g = gcd(p, q);
      const a = q / g;
      const b = p / g;
      const c = -(p * q) / g;
      return numQ({
        text: `$${lin(a, b, c)}$ doğrusu ile koordinat eksenleri arasında kalan üçgenin alanı kaç birimkaredir?`,
        viz: ax({ O: [0, 0], P: [p, 0], Q: [0, q] }, { polys: [{ p: 'OPQ', fill: 'acc' }], lines: ['PQ'], hide: ['O'] }),
        ans: (p * q) / 2,
        wrong: [p * q, p + q, (p + q) / 2, a * b],
        sol: [`$y = 0$ koy: $${a}x = ${-c}$, $x = ${p}$`, `$x = 0$ koy: $${b === 1 ? '' : b}y = ${-c}$, $y = ${q}$`, 'Eksenlerle dik üçgen oluşur.', `Alan: $\\frac{${p} \\cdot ${q}}{2} = ${tex((p * q) / 2)}$`],
      });
    },
    // the general form
    (r, lv) => {
      if (lv === 1) {
        const a = r.nz(-6, 6);
        let b = r.nz(-6, 6);
        if (Math.abs(b) === Math.abs(a)) b = b > 0 ? b + 1 : b - 1;
        const c = r.int(-9, 9);
        return fracQ({
          text: `$${lin(a, b, c)}$ doğrusunun eğimi kaçtır?`,
          ans: [-a, b],
          wrong: [[a, b], [-b, a], [b, a], [-c || 1, b]],
          sol: [`$y$\'yi yalnız bırak: $${cf(b)}y = ${poly([-a, -c])}$`, `Eğim: $m = -\\frac{a}{b} = ${fr(-a, b)}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(-6, 6);
        const y0 = r.int(-5, 5);
        const a = r.nz(-4, 4);
        const b = r.nz(-4, 4);
        const c = -(a * k + b * y0);
        return numQ({
          text: `$(k, ${tex(y0)})$ noktası $${lin(a, b, c)}$ doğrusu üzerindedir. $k$ kaçtır?`,
          ans: k,
          wrong: [-k, k + 1, k - 1, y0],
          positive: false,
          sol: [`Noktayı denklemde yerine koy: $${a}k ${b * y0 >= 0 ? '+' : '-'} ${Math.abs(b * y0)} ${c >= 0 ? '+' : '-'} ${Math.abs(c)} = 0$`, `$${a}k = ${tex(a * k)}$`, `$k = ${k}$`],
        });
      }
      const m = r.nz(-3, 3);
      const a = r.nz(-4, 4);
      let x1 = r.int(-4, 5);
      if (x1 === a) x1 += 2;
      const y1 = m * (x1 - a);
      const n = -m * a;
      return numQ({
        text: `$x$ eksenini $(${tex(a)}, 0)$ noktasında kesen doğru, $${PT(x1, y1)}$ noktasından da geçiyor. Bu doğru $y$ eksenini hangi noktada keser? Noktanın ordinatı kaçtır?`,
        viz: ax({ A: [a, 0], B: [x1, y1] }, { lines: ['AB'] }),
        ans: n,
        wrong: [m * a, -a, a, y1],
        positive: false,
        sol: [`Eğim: $m = \\frac{${tex(y1)} - 0}{${tex(x1)} - ${pn(a)}} = ${m}$`, `$y - 0 = ${cf(m)}(x - ${pn(a)})$`, `$x = 0$ için $y = ${m} \\cdot ${pn(-a)} = ${tex(n)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- İki doğrunun durumu
/** y = (p/q)x + n in LaTeX */
const lineY = (p: number, q: number, n: number) => {
  const k = fr(p, q);
  const c = k === '1' ? '' : k === '-1' ? '-' : k;
  return `y = ${c}x${n ? ` ${n < 0 ? '-' : '+'} ${Math.abs(n)}` : ''}`;
};
/** a x + b y + c = 0 with no common factor and a > 0 */
const norm = (a: number, b: number, c: number): [number, number, number] => {
  const g = gcd(gcd(Math.abs(a), Math.abs(b)), Math.abs(c)) || 1;
  const s = a < 0 || (a === 0 && b < 0) ? -1 : 1;
  return [(s * a) / g, (s * b) / g, (s * c) / g];
};
const linN = (a: number, b: number, c: number) => lin(...norm(a, b, c));
/** lines a x + b y + c = 0 with √(a² + b²) whole */
const LINES: [number, number, number][] = [
  [3, 4, 5],
  [4, 3, 5],
  [3, -4, 5],
  [4, -3, 5],
  [5, 12, 13],
  [12, -5, 13],
  [6, 8, 10],
  [8, -6, 10],
];

const durum: Lesson = {
  id: 'geo-dogru-durum',
  goal: 'İki doğrunun paralel, dik veya kesişen olduğunu eğimlerden anlayabilir; kesişim noktasını, noktanın doğruya ve paralel doğruların birbirine uzaklığını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Tren rayları hiç kesişmez. Bazı kavşaklarda iki yol dik kesişir. Bir köyden düz bir yola en kısa bağlantı yolu da yola diktir.\n\nDoğruların denklemlerine bakarak bunları nasıl anlarsın? Cevap eğimdedir.',
      viz: { t: 'plot', x: [-4, 4], y: [-4, 4], fns: [{ f: (x) => 0.5 * x + 1, tone: 'acc' }, { f: (x) => 0.5 * x - 2, tone: 'acc' }, { f: (x) => -2 * x + 3, tone: 'info' }] },
    },
    {
      k: 'explain',
      text: 'Paralel doğrular, $x$ ekseniyle aynı açıyı yapar (yöndeş açılar). Açıları aynı olduğu için tanjantları, yani eğimleri de aynıdır.\n\nTersi de doğru: eğimleri eşit olan iki farklı doğru paraleldir. Eğimleri de $y$ eksenini kestikleri nokta da aynıysa doğrular **çakışıktır**.',
      viz: { t: 'plot', x: [-4, 4], y: [-4, 4], fns: [{ f: (x) => 0.5 * x + 2, label: 'y = 0,5x + 2', tone: 'acc' }, { f: (x) => 0.5 * x - 1, label: 'y = 0,5x − 1', tone: 'acc' }] },
      rule: 'Paralel doğruların eğimleri eşittir: $m_1 = m_2$.',
    },
    {
      k: 'explain',
      tag: 'neden',
      text: '$[OA]$\'yı $O$ etrafında $90^\\circ$ döndür: $A(3, 1)$ noktası $B(-1, 3)$ olur. Yatay ve dikey adımlar yer değiştirir, biri işaret değiştirir.\n\nEğimler $\\frac{1}{3}$ ve $\\frac{3}{-1} = -3$. Çarpımları: $\\frac{1}{3} \\cdot (-3) = -1$.',
      viz: ax({ O: [0, 0], A: [3, 1], C: [3, 0], B: [-1, 3], E: [0, 3] }, { polys: [{ p: 'OCA', fill: 'acc' }, { p: 'OEB', fill: 'info' }], rights: ['AOB'], hide: ['C', 'E'] }),
      rule: 'Dik doğrularda (ikisi de eksenlere paralel değilse) eğimlerin çarpımı $-1$\'dir: $m_1 \\cdot m_2 = -1$.',
    },
    {
      k: 'quiz',
      text: '$y = 2x + 1$ doğrusuna dik olan bir doğrunun eğimi kaçtır?',
      options: ['$2$', '$-2$', '$\\frac{1}{2}$', '$-\\frac{1}{2}$', '$1$'],
      answer: 3,
      why: '$2 \\cdot m = -1$, $m = -\\frac{1}{2}$: eğimi ters çevir ve işaretini değiştir. $-2$ yalnız işaret değiştirmek, $\\frac{1}{2}$ yalnız ters çevirmektir. $2$ paralel doğrunun eğimidir.',
    },
    {
      k: 'explain',
      text: 'İki doğrunun **kesişim noktası**, iki denklemi birden sağlayan noktadır. Bu yüzden denklemleri **ortak çöz**.\n\nEğimler farklıysa tek bir kesişim noktası vardır. Eğimler eşitse doğrular ya hiç kesişmez (paralel) ya da çakışıktır.',
      viz: { t: 'plot', x: [-2, 5], y: [-3, 6], fns: [{ f: (x) => 2 * x - 1, label: 'y = 2x − 1' }, { f: (x) => -x + 5, label: 'x + y = 5' }], pts: [{ x: 2, y: 3, label: 'K(2, 3)' }] },
    },
    {
      k: 'example',
      text: '$y = 2x - 1$ ve $x + y = 5$ doğrularının kesişim noktası nedir?',
      lines: ['İkinci denklemde $y$ yerine $2x - 1$ yaz: $x + 2x - 1 = 5$', '$3x = 6$, yani $x = 2$', '$y = 2 \\cdot 2 - 1 = 3$', 'Kesişim noktası: $K(2, 3)$', 'Kontrol: $2 + 3 = 5$; ikinci denklem de sağlanır.'],
    },
    {
      k: 'explain',
      text: '$P(x_0, y_0)$\'ın $ax + by + c = 0$ doğrusuna uzaklığı, $P$\'den doğruya inen dikmenin boyudur:\n\n$$d = \\frac{|ax_0 + by_0 + c|}{\\sqrt{a^2 + b^2}}$$\n\nNeden? $P$\'den çizilen yatay ve dikey çizgiler doğruyla bir dik üçgen kurar. $d$, hipotenüse ait yüksekliktir: dik kenarların çarpımı bölü hipotenüs.',
      viz: ax({ K: [4, 0], L: [0, 3], P: [4, 5], H: [1.6, 1.8] }, { lines: ['KL'], segs: [{ s: 'PH', label: 'd', dash: true }], rights: ['PHK'], hide: ['K', 'L'] }),
      rule: '$P(x_0, y_0)$ noktasının $ax + by + c = 0$ doğrusuna uzaklığı: $d = \\frac{|ax_0 + by_0 + c|}{\\sqrt{a^2 + b^2}}$.',
    },
    {
      k: 'input',
      text: '$P(1, 2)$ noktasının $3x + 4y + 4 = 0$ doğrusuna uzaklığı kaç birimdir?',
      answer: 3,
      hints: ['Payda: $\\sqrt{3^2 + 4^2} = 5$.', 'Pay: $|3 \\cdot 1 + 4 \\cdot 2 + 4|$'],
      solution: '$d = \\frac{|3 + 8 + 4|}{5} = \\frac{15}{5} = 3$ birim.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Paralel iki doğru $ax + by + c_1 = 0$ ve $ax + by + c_2 = 0$ arasındaki uzaklık $\\frac{|c_1 - c_2|}{\\sqrt{a^2 + b^2}}$.\n\nTuzak: $x$ ve $y$ katsayıları **aynı** olmalı. $3x + 4y - 2 = 0$ ile $6x + 8y + 1 = 0$ için önce ilkini $2$ ile çarp: $6x + 8y - 4 = 0$. Sonra $\\frac{|-4 - 1|}{10} = \\frac{1}{2}$.',
      rule: 'Paralel doğrular arası uzaklık: $\\frac{|c_1 - c_2|}{\\sqrt{a^2 + b^2}}$. Önce $x$ ve $y$ katsayılarını eşitle.',
    },
    {
      k: 'quiz',
      text: '$3x - 4y + 2 = 0$ ile $6x - 8y - 6 = 0$ doğruları arasındaki uzaklık kaç birimdir?',
      options: ['$\\frac{8}{5}$', '$1$', '$\\frac{4}{5}$', '$8$', '$\\frac{1}{2}$'],
      answer: 1,
      why: 'İkinciyi $2$\'ye böl: $3x - 4y - 3 = 0$. $d = \\frac{|2 - (-3)|}{\\sqrt{9 + 16}} = \\frac{5}{5} = 1$. $\\frac{8}{5}$, katsayıları eşitlemeden $|2 - (-6)|$ almaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '17. yüzyıl',
      who: 'Descartes ve Fermat',
      text: 'Koordinat fikriyle birlikte geometri soruları denklem sorusuna dönüştü. İki doğrunun kesişim noktası bir denklem sistemi oldu. Paralellik ve diklik, cetvelle değil eğimle sınanır hâle geldi.\n\nBu yol, çizilemeyecek kadar büyük ya da uzak şekillerde (haritalar, gök cisimleri) hesap yapmayı sağladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Haritada bir köyün düz bir yola en kısa uzaklığı, noktanın doğruya uzaklığıdır. Bağlantı yolu yola dik çizilir.\n- Mimari çizim programları iki duvarın paralel ya da dik olup olmadığını eğimlerden denetler.\n- İki aracın düz rotası denklemle yazılınca, yolların kesiştiği kavşak denklem sistemiyle bulunur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Paralel: $m_1 = m_2$. Dik: $m_1 \\cdot m_2 = -1$.\n- Kesişim noktası: iki denklemi ortak çöz.\n- Nokta–doğru: $\\frac{|ax_0 + by_0 + c|}{\\sqrt{a^2 + b^2}}$. Paralel doğrular: $\\frac{|c_1 - c_2|}{\\sqrt{a^2 + b^2}}$.\n\nKarıştırma: dik eğim için **ters çevir ve işaret değiştir**; yalnız birini yapma.',
    },
  ],
  gens: [
    // parallel and perpendicular
    (r, lv) => {
      if (lv === 1) {
        const p0 = r.nz(-5, 5);
        const q0 = r.int(1, 3);
        const g = gcd(Math.abs(p0), q0);
        const [p, q] = [p0 / g, q0 / g];
        const n = r.int(-5, 5);
        const perp = r.bool();
        return fracQ({
          text: `$${lineY(p, q, n)}$ doğrusuna ${perp ? 'dik' : 'paralel'} olan bir doğrunun eğimi kaçtır?`,
          viz: { t: 'plot', x: [-5, 5], y: [-5, 5], fns: [{ f: (x) => (p / q) * x + n }] },
          ans: perp ? [-q, p] : [p, q],
          wrong: perp ? [[q, p], [-p, q], [p, q], [n || 2, 1]] : [[-q, p], [q, p], [-p, q], [n || 2, 1]],
          sol: perp ? [`Verilen doğrunun eğimi: $${fr(p, q)}$`, `Diklik: $${fr(p, q)} \\cdot m = -1$`, `$m = ${fr(-q, p)}$`] : [`Verilen doğrunun eğimi: $${fr(p, q)}$`, `Paralel doğruların eğimleri eşittir: $m = ${fr(p, q)}$`],
        });
      }
      if (lv === 2) {
        const m = r.nz(-3, 3);
        const b = r.pick([1, 2, 3, 4, 6]);
        const s = r.int(-4, 4);
        const n = r.int(-5, 5);
        const c = r.int(-6, 6);
        const perp = b % m === 0 && r.bool();
        const k = perp ? b / m - s : -m * b - s;
        const other = perp ? -m * b - s : b % m === 0 ? b / m - s : k + 2 * s + 1;
        const ks = s === 0 ? 'k' : `k ${s < 0 ? '-' : '+'} ${Math.abs(s)}`;
        const kx = s === 0 ? 'kx' : `(${ks})x`;
        return numQ({
          text: `$${kx} ${b < 0 ? '-' : '+'} ${cf(Math.abs(b))}y ${c ? `${c < 0 ? '-' : '+'} ${Math.abs(c)} ` : ''}= 0$ doğrusu $${yForm(m, n)}$ doğrusuna ${perp ? 'diktir' : 'paraleldir'}. Buna göre $k$ kaçtır?`,
          ans: k,
          wrong: [other, -k, k + 2 * s || k + 3, m * b - s],
          positive: false,
          sol: [`Birinci doğrunun eğimi: $-\\frac{${ks}}{${b}}$`, perp ? `Diklik: $-\\frac{${ks}}{${b}} \\cdot ${pn(m)} = -1$, yani $${ks} = ${b / m}$` : `Paralellik: $-\\frac{${ks}}{${b}} = ${m}$, yani $${ks} = ${-m * b}$`, `$k = ${k}$`],
        });
      }
      const A: P = [r.int(-5, 3), r.int(-5, 3)];
      const u = r.nz(-3, 3);
      const v = r.nz(-3, 3);
      const B: P = [A[0] + 2 * u, A[1] + 2 * v];
      const M: P = [A[0] + u, A[1] + v];
      const right = linN(u, v, -(u * M[0] + v * M[1]));
      const wrong = uniq(right, [linN(v, -u, -(v * M[0] - u * M[1])), linN(u, v, -(u * A[0] + v * A[1])), linN(u, -v, -(u * M[0] - v * M[1])), linN(v, u, -(v * M[0] + u * M[1])), linN(u, v, u * M[0] + v * M[1] + 1), linN(u, v, -(u * B[0] + v * B[1])), linN(v, -u, -(v * A[0] - u * A[1]))]).slice(0, 4).map($);
      return mcq({
        text: `$A${PT(A[0], A[1])}$ ve $B${PT(B[0], B[1])}$ noktalarını birleştiren doğru parçasının orta dikmesinin denklemi hangisidir?`,
        viz: ax({ A, B, M }, { segs: [{ s: 'AM', tick: 1 }, { s: 'MB', tick: 1 }] }),
        right: $(right),
        wrong,
        sol: ['Orta dikme, $[AB]$\'nin orta noktasından geçer ve $[AB]$\'ye diktir.', `Orta nokta: $M${PT(M[0], M[1])}$`, `$AB$ eğimi $${fr(v, u)}$; dik eğim $${fr(-u, v)}$`, `$y - ${pn(M[1])} = ${fr(-u, v)}(x - ${pn(M[0])})$`, `Düzenle: $${right}$`],
      });
    },
    // the meeting point
    (r, lv) => {
      const x0 = r.nz(-4, 4);
      const y0 = r.int(-4, 5);
      if (lv === 1) {
        const m1 = r.nz(-3, 3);
        let m2 = r.nz(-3, 3);
        if (m2 === m1) m2 = m1 === 3 ? -2 : m1 + 1;
        const n1 = y0 - m1 * x0;
        const n2 = y0 - m2 * x0;
        const right = PT(x0, y0);
        return mcq({
          text: `$${yForm(m1, n1)}$ ve $${yForm(m2, n2)}$ doğrularının kesişim noktası hangisidir?`,
          viz: { t: 'plot', x: [-6, 6], y: [-6, 7], fns: [{ f: (x) => m1 * x + n1 }, { f: (x) => m2 * x + n2 }], pts: [{ x: x0, y: y0, label: '?' }] },
          right: $(right),
          wrong: uniq(right, [PT(y0, x0), PT(-x0, y0), PT(x0, -y0), PT(-x0, -y0), PT(x0 + 1, y0), PT(x0, y0 + 1), PT(x0 - 1, y0)]).slice(0, 4).map($),
          sol: [`$${poly([m1, n1])} = ${poly([m2, n2])}$`, `$${cf(m1 - m2)}x = ${n2 - n1}$, yani $x = ${x0}$`, `$y = ${pn(m1)} \\cdot ${pn(x0)} ${n1 < 0 ? '-' : '+'} ${Math.abs(n1)} = ${y0}$`, `Kesişim: $${right}$`],
        });
      }
      if (lv === 2) {
        for (;;) {
          const a1 = r.nz(-4, 4);
          const b1 = r.nz(-4, 4);
          const a2 = r.nz(-4, 4);
          const b2 = r.nz(-4, 4);
          if (a1 * b2 - a2 * b1 === 0) continue;
          const e1 = a1 * x0 + b1 * y0;
          const e2 = a2 * x0 + b2 * y0;
          return numQ({
            text: `$${lin(a1, b1, -e1)}$ ve $${lin(a2, b2, -e2)}$ doğruları $K(x, y)$ noktasında kesişiyor. $x + y$ kaçtır?`,
            ans: x0 + y0,
            wrong: [x0 - y0, x0, y0, -(x0 + y0)],
            positive: false,
            sol: [`Denklemler: $${cf(a1)}x ${b1 < 0 ? '-' : '+'} ${cf(Math.abs(b1))}y = ${e1}$ ve $${cf(a2)}x ${b2 < 0 ? '-' : '+'} ${cf(Math.abs(b2))}y = ${e2}$`, `Birinciyi $${pn(a2)}$, ikinciyi $${pn(a1)}$ ile çarpıp çıkar: $${b1 * a2 - b2 * a1}y = ${e1 * a2 - e2 * a1}$`, `$y = ${y0}$; yerine koyunca $x = ${x0}$`, `$x + y = ${x0 + y0}$`],
          });
        }
      }
      const m1 = r.nz(-3, 3);
      let m2 = r.nz(-3, 3);
      if (m2 === m1) m2 = m1 === 3 ? -2 : m1 + 1;
      const n1 = y0 - m1 * x0;
      const n2 = y0 - m2 * x0;
      const k = r.nz(-5, 5);
      const b3 = r.nz(-4, 4);
      const c3 = -(k * x0 + b3 * y0);
      return numQ({
        text: `$${yForm(m1, n1)}$, $${yForm(m2, n2)}$ ve $kx ${b3 < 0 ? '-' : '+'} ${cf(Math.abs(b3))}y ${c3 ? `${c3 < 0 ? '-' : '+'} ${Math.abs(c3)} ` : ''}= 0$ doğruları aynı noktadan geçiyor. $k$ kaçtır?`,
        ans: k,
        wrong: [-k, k + 1, k - 1, x0],
        positive: false,
        sol: [`İlk iki doğrunun kesişimi: $${poly([m1, n1])} = ${poly([m2, n2])}$`, `$x = ${x0}$, $y = ${y0}$`, `Üçüncü doğru bu noktadan geçer: $${pn(x0)}k ${b3 * y0 < 0 ? '-' : '+'} ${Math.abs(b3 * y0)} ${c3 < 0 ? '-' : '+'} ${Math.abs(c3)} = 0$`, `$k = ${k}$`],
      });
    },
    // distances
    (r, lv) => {
      const [a, b, h] = r.pick(LINES);
      if (lv === 1) {
        const x0 = r.int(-4, 5);
        const y0 = r.int(-4, 5);
        const d = r.int(1, 5);
        const c = r.pick([1, -1]) * d * h - a * x0 - b * y0;
        return numQ({
          text: `$P${PT(x0, y0)}$ noktasının $${lin(a, b, c)}$ doğrusuna uzaklığı kaç birimdir?`,
          ans: d,
          wrong: [d * h, Math.round((Math.abs(c) / h) * 100) / 100, d + 1, 2 * d],
          sol: [`$\\sqrt{a^2 + b^2} = \\sqrt{${a * a} + ${b * b}} = ${h}$`, `$|${pn(a)} \\cdot ${pn(x0)} + ${pn(b)} \\cdot ${pn(y0)} + ${pn(c)}| = ${d * h}$`, `$d = \\frac{${d * h}}{${h}} = ${d}$`],
        });
      }
      if (lv === 2) {
        const k = r.pick([2, 3]);
        const d = r.int(1, 4);
        const c1 = r.int(-9, 9);
        const c2 = c1 + r.pick([1, -1]) * d * h;
        const trap = Math.abs(c1 - k * c2) / h;
        const nice = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9;
        return numQ({
          text: `$${lin(a, b, c1)}$ ve $${lin(k * a, k * b, k * c2)}$ doğruları arasındaki uzaklık kaç birimdir?`,
          ans: d,
          wrong: [trap, trap / k, d * h, d * k].filter(nice),
          sol: [`İkinciyi $${k}$${k === 2 ? "\'ye" : "\'e"} böl: $${lin(a, b, c2)}$`, `$\\sqrt{${a * a} + ${b * b}} = ${h}$`, `$d = \\frac{|${c1} - ${pn(c2)}|}{${h}} = \\frac{${d * h}}{${h}} = ${d}$`],
        });
      }
      const y0 = r.int(-4, 4);
      const c = r.int(-9, 9);
      const d = r.int(1, 3);
      const S = -(b * y0 + c);
      return fracQ({
        text: `$P(k, ${tex(y0)})$ noktasının $${lin(a, b, c)}$ doğrusuna uzaklığı $${d}$ birimdir. $k$\'nin alabileceği değerlerin toplamı kaçtır?`,
        ans: [2 * S, a],
        wrong: [[S, a], [-2 * S, a], [2 * d * h, a], [2 * S, b]],
        sol: [`$\\frac{|${a}k ${b * y0 + c < 0 ? '-' : '+'} ${Math.abs(b * y0 + c)}|}{${h}} = ${d}$`, `$${a}k ${b * y0 + c < 0 ? '-' : '+'} ${Math.abs(b * y0 + c)} = ${d * h}$ veya $-${d * h}$`, `İki denklemi taraf tarafa topla: $${a}(k_1 + k_2) = ${2 * S}$`, `$k_1 + k_2 = ${fr(2 * S, a)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Dönüşümler
const TR: Record<string, (x: number, y: number) => P> = {
  x: (x, y) => [x, -y],
  y: (x, y) => [-x, y],
  o: (x, y) => [-x, -y],
  d: (x, y) => [y, x],
  r90: (x, y) => [-y, x],
  r270: (x, y) => [y, -x],
};

const donusum: Lesson = {
  id: 'geo-donusum',
  goal: 'Bir noktayı ötelemeyle, eksenlere, orijine, $y = x$ doğrusuna ve bir noktaya göre yansıtabilir; orijin etrafında döndürebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir oyunda karakter sağa koşar, aynaya bakar, döner. Bilgisayar bunu nasıl çizer? Şeklin her köşesine bir **koordinat kuralı** uygular.\n\nBu derste üç hareketi göreceksin: öteleme, yansıma, dönme. Üçü de şeklin boyunu ve açılarını korur.',
      viz: ax({ A: [1, 1], B: [3, 1], C: [1, 2], D: [5, 3], E: [7, 3], F: [5, 4] }, { polys: [{ p: 'ABC', fill: 'acc' }, { p: 'DEF', fill: 'info' }], segs: [{ s: 'AD', dash: true, arrow: true, tone: 'dim' }], hide: ['B', 'C', 'E', 'F'] }),
    },
    {
      k: 'explain',
      text: 'Şekli kaydırmaya **öteleme** denir. $a$ birim sağa, $b$ birim yukarı öteleme:\n\n$$(x, y) \\to (x + a, y + b)$$\n\nSola gitmek $a < 0$, aşağı gitmek $b < 0$ demektir. Şekilde her köşe $4$ sağa, $2$ yukarı gitti.',
      viz: ax({ A: [1, 1], B: [3, 1], C: [1, 2], D: [5, 3], E: [7, 3], F: [5, 4] }, { polys: [{ p: 'ABC', fill: 'acc' }, { p: 'DEF', fill: 'info' }], segs: [{ s: 'AD', dash: true, arrow: true, tone: 'dim' }, { s: 'BE', dash: true, arrow: true, tone: 'dim' }] }),
      rule: 'Öteleme: $(x, y) \\to (x + a, y + b)$.',
    },
    {
      k: 'explain',
      text: 'Ayna gibi düşün: nokta, aynaya dik gider ve öbür yana eşit uzaklıkta geçer.\n\n- $x$ eksenine göre: $(x, y) \\to (x, -y)$\n- $y$ eksenine göre: $(x, y) \\to (-x, y)$\n- Orijine göre: $(x, y) \\to (-x, -y)$',
      viz: ax({ A: [3, 2], B: [3, -2], C: [-3, 2], D: [-3, -2] }, { segs: [{ s: 'AB', dash: true, tone: 'info' }, { s: 'AC', dash: true, tone: 'vio' }, { s: 'AD', dash: true, tone: 'dim' }] }),
      rule: '$x$ eksenine göre yansıma $(x, -y)$, $y$ eksenine göre $(-x, y)$, orijine göre $(-x, -y)$ verir.',
    },
    {
      k: 'quiz',
      text: '$A(3, -5)$ noktasının $x$ eksenine göre yansıması hangisidir?',
      options: ['$(-3, -5)$', '$(3, 5)$', '$(-3, 5)$', '$(5, 3)$', '$(-5, 3)$'],
      answer: 1,
      why: '$x$ eksenine göre yansımada $x$ aynı kalır, $y$ işaret değiştirir: $(3, 5)$. $(-3, -5)$ $y$ eksenine göre, $(-3, 5)$ orijine göre yansımadır.',
    },
    {
      k: 'explain',
      text: '$y = x$ doğrusu birinci bölgedeki dik açıyı ikiye böler. Bu doğruya göre yansımada $x$ ile $y$ yer değiştirir: $(x, y) \\to (y, x)$.\n\nNeden? $(5, 1)$ ile $(1, 5)$\'in orta noktası $(3, 3)$, $y = x$ üzerindedir. İkisini birleştiren parçanın eğimi $-1$; $y = x$\'e diktir.',
      viz: ax({ A: [5, 1], B: [1, 5], K: [-1, -1], L: [6, 6] }, { lines: [{ l: 'KL', tone: 'info' }], segs: [{ s: 'AB', dash: true }], texts: [{ at: [5, 4.2], s: 'y = x', tone: 'info' }], hide: ['K', 'L'] }),
      rule: '$y = x$ doğrusuna göre yansıma: $(x, y) \\to (y, x)$.',
    },
    {
      k: 'explain',
      text: '$M(a, b)$ noktasına göre yansımada $M$, $A$ ile görüntüsü $A\'$ arasındaki parçanın orta noktasıdır. Orta nokta kuralından:\n\n$$A\'(2a - x, 2b - y)$$\n\nAynı fikirle $x = k$ doğrusuna göre yansıma $(2k - x, y)$ verir.',
      viz: ax({ A: [1, 4], M: [3, 1], "A'": [5, -2] }, { segs: [{ s: 'AM', tick: 1 }, { s: "MA'", tick: 1 }] }),
      rule: '$M(a, b)$ noktasına göre yansıma: $(x, y) \\to (2a - x, 2b - y)$. $x = k$ doğrusuna göre: $(2k - x, y)$.',
    },
    {
      k: 'example',
      text: '$A(1, 4)$ noktasının $M(3, 1)$ noktasına göre yansıması nedir?',
      lines: ['$M$, $[AA\']$\'nün orta noktasıdır.', '$\\frac{1 + x}{2} = 3$, yani $x = 5$', '$\\frac{4 + y}{2} = 1$, yani $y = -2$', 'Kısa yol: $(2 \\cdot 3 - 1, 2 \\cdot 1 - 4) = (5, -2)$', '$A\'(5, -2)$'],
    },
    {
      k: 'explain',
      text: 'Orijin etrafında, saat yönünün tersine $90^\\circ$ dönmede $(x, y) \\to (-y, x)$; $180^\\circ$ dönmede $(x, y) \\to (-x, -y)$ olur. Sürgüyle dene.\n\nNeden? Dönünce yatay ve dikey adımlar yer değiştirir. Dikkat: $y = x$\'e göre yansıma $(y, x)$ verir; $90^\\circ$ dönme $(-y, x)$.',
      viz: {
        t: 'dyn',
        param: { label: 'Dönme açısı', min: 0, max: 270, step: 90, value: 90, unit: '°' },
        view: (v) => {
          const imgs: Record<number, P> = { 0: [4, 2], 90: [-2, 4], 180: [-4, -2], 270: [2, -4] };
          const B = imgs[v] ?? [4, 2];
          const g: Geo = ax({ O: [0, 0], A: [4, 2], B }, { segs: [{ s: 'OA' }], hide: ['O'] });
          if (v > 0) {
            g.segs!.push({ s: 'OB', tone: 'info' });
            g.angles = [{ a: 'AOB', label: `${v}°`, reflex: v > 180 }];
          }
          return g;
        },
        caption: (v) => (v === 0 ? 'Dönme yok: $A(4, 2)$.' : v === 90 ? '$90^\\circ$: $(4, 2) \\to (-2, 4)$' : v === 180 ? '$180^\\circ$: $(4, 2) \\to (-4, -2)$' : '$270^\\circ$: $(4, 2) \\to (2, -4)$'),
      },
      rule: 'Orijin etrafında pozitif yönde $90^\\circ$ dönme: $(x, y) \\to (-y, x)$. $180^\\circ$ dönme: $(x, y) \\to (-x, -y)$.',
    },
    {
      k: 'input',
      text: '$A(2, 5)$ noktası orijin etrafında saat yönünün tersine $90^\\circ$ döndürülüyor. Görüntünün apsisi kaçtır?',
      answer: -5,
      hints: ['Kural: $(x, y) \\to (-y, x)$.', '$y = 5$; yeni apsis $-y$\'dir.'],
      solution: '$(2, 5) \\to (-5, 2)$. Apsis: $-5$.',
    },
    {
      k: 'quiz',
      text: '$A(4, 1)$ noktası önce $x$ eksenine göre yansıtılıyor, sonra $2$ birim sola öteleniyor. Son durumdaki nokta hangisidir?',
      options: ['$(6, -1)$', '$(2, 1)$', '$(2, -1)$', '$(4, -3)$', '$(-2, -1)$'],
      answer: 2,
      why: 'Yansıma: $(4, -1)$. Sola öteleme $x$\'ten çıkarır: $(4 - 2, -1) = (2, -1)$. $(6, -1)$ sağa ötelemektir; $(4, -3)$ aşağı ötelemektir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1872',
      who: 'Felix Klein',
      text: 'Klein, 1872\'de Erlangen\'de geometriyi yeniden tanımladı: bir geometri, belli dönüşümler altında **değişmeyen** özellikleri inceler.\n\nÖteleme, dönme ve yansıma uzunluğu ve açıyı korur. Öklid geometrisi bu dönüşümlerin geometrisidir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Oyunlarda ve animasyonda her hareket bir dönüşümdür: karakter ötelenir, döndürülür, sola bakınca yansıtılır.\n- Fotoğraf düzenleyicideki "yatay çevir" komutu, dikey bir eksene göre yansımadır.\n- Kilim ve duvar kâğıdı desenleri, bir motifin ötelenmesi ve yansıtılmasıyla üretilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Öteleme $(x + a, y + b)$. Yansıma: $x$ ekseni $(x, -y)$, $y$ ekseni $(-x, y)$, orijin $(-x, -y)$, $y = x$ için $(y, x)$.\n- $M(a, b)$\'ye göre $(2a - x, 2b - y)$. Dönme: $90^\\circ$ için $(-y, x)$, $180^\\circ$ için $(-x, -y)$.\n\nKarıştırma: $y = x$\'e göre yansıma $(y, x)$, $90^\\circ$ dönme $(-y, x)$.',
    },
  ],
  gens: [
    // reflections
    (r, lv) => {
      const x = r.nz(-7, 7);
      let y = r.nz(-7, 7);
      if (Math.abs(y) === Math.abs(x)) y = y > 0 ? y + 1 : y - 1;
      const all = (list: P[]) => list.map(([a, b]) => PT(a, b));
      if (lv === 1) {
        const kind = r.pick(['x', 'y', 'o'] as const);
        const name = { x: '$x$ eksenine', y: '$y$ eksenine', o: 'orijine' }[kind];
        const [rx, ry] = TR[kind](x, y);
        const right = PT(rx, ry);
        return mcq({
          text: `$A${PT(x, y)}$ noktasının ${name} göre yansıması hangisidir?`,
          viz: ax({ A: [x, y] }),
          right: $(right),
          wrong: uniq(right, all([TR.x(x, y), TR.y(x, y), TR.o(x, y), TR.d(x, y), TR.r90(x, y)])).slice(0, 4).map($),
          sol: [kind === 'x' ? '$x$ eksenine göre: $(x, y) \\to (x, -y)$' : kind === 'y' ? '$y$ eksenine göre: $(x, y) \\to (-x, y)$' : 'Orijine göre: $(x, y) \\to (-x, -y)$', `$A\'${right}$`],
        });
      }
      if (lv === 2) {
        if (r.bool()) {
          const right = PT(y, x);
          return mcq({
            text: `$A${PT(x, y)}$ noktasının $y = x$ doğrusuna göre yansıması hangisidir?`,
            viz: ax({ A: [x, y], K: [-7, -7], L: [7, 7] }, { lines: [{ l: 'KL', tone: 'info' }], hide: ['K', 'L'] }),
            right: $(right),
            wrong: uniq(right, all([TR.r90(x, y), TR.o(x, y), TR.x(x, y), [-y, -x], TR.r270(x, y)])).slice(0, 4).map($),
            sol: ['$y = x$ doğrusuna göre: $(x, y) \\to (y, x)$', `$A\'${right}$`],
          });
        }
        const a = r.int(-4, 4);
        const b = r.int(-4, 4);
        const right = PT(2 * a - x, 2 * b - y);
        return mcq({
          text: `$A${PT(x, y)}$ noktasının $M${PT(a, b)}$ noktasına göre yansıması hangisidir?`,
          viz: ax({ A: [x, y], M: [a, b], "A'": [2 * a - x, 2 * b - y] }, { segs: [{ s: 'AM', tick: 1 }, { s: "MA'", tick: 1 }], hide: ["A'"] }),
          right: $(right),
          wrong: uniq(right, [PT((a + x) / 2, (b + y) / 2), PT(2 * a + x, 2 * b + y), PT(a - x, b - y), PT(x - 2 * a, y - 2 * b), PT(2 * a - y, 2 * b - x)]).slice(0, 4).map($),
          sol: ['$M$, $[AA\']$\'nün orta noktasıdır: $A\' = (2a - x, 2b - y)$', `$(2 \\cdot ${pn(a)} - ${pn(x)}, 2 \\cdot ${pn(b)} - ${pn(y)}) = ${right}$`],
        });
      }
      const k = r.nz(-4, 4);
      const vert = r.bool();
      const right = vert ? PT(2 * k - x, y) : PT(x, 2 * k - y);
      return mcq({
        text: `$A${PT(x, y)}$ noktasının $${vert ? 'x' : 'y'} = ${k}$ doğrusuna göre yansıması hangisidir?`,
        viz: ax(vert ? { A: [x, y], K: [k, -7], L: [k, 7] } : { A: [x, y], K: [-7, k], L: [7, k] }, { lines: [{ l: 'KL', tone: 'info' }], hide: ['K', 'L'] }),
        right: $(right),
        wrong: uniq(right, vert ? [PT(2 * k + x, y), PT(k - x, y), PT(-x, y), PT(2 * k - x, -y), PT(x - 2 * k, y)] : [PT(x, 2 * k + y), PT(x, k - y), PT(x, -y), PT(-x, 2 * k - y), PT(x, y - 2 * k)]).slice(0, 4).map($),
        sol: [vert ? `$x = ${k}$ doğrusu dikeydir: $y$ aynı kalır.` : `$y = ${k}$ doğrusu yataydır: $x$ aynı kalır.`, vert ? `Doğru, $A$ ile $A'$\'nün ortasındadır: $\\frac{${tex(x)} + x'}{2} = ${k}$` : `Doğru, $A$ ile $A'$\'nün ortasındadır: $\\frac{${tex(y)} + y'}{2} = ${k}$`, `$A\'${right}$`],
      });
    },
    // rotations
    (r, lv) => {
      const x = r.nz(-7, 7);
      let y = r.nz(-7, 7);
      if (Math.abs(y) === Math.abs(x)) y = y > 0 ? y + 1 : y - 1;
      const all = (list: P[]) => list.map(([a, b]) => PT(a, b));
      if (lv < 3) {
        const kind = lv === 1 ? 'o' : r.pick(['r90', 'r270'] as const);
        const [rx, ry] = TR[kind](x, y);
        const right = PT(rx, ry);
        const words = { o: '$180^\\circ$', r90: 'saat yönünün tersine $90^\\circ$', r270: 'saat yönünde $90^\\circ$' }[kind];
        return mcq({
          text: `$A${PT(x, y)}$ noktası orijin etrafında ${words} döndürülüyor. Görüntü hangisidir?`,
          viz: ax({ O: [0, 0], A: [x, y], B: [rx, ry] }, { segs: ['OA', { s: 'OB', label: '?', tone: 'info' }], hide: ['O', 'B'] }),
          right: $(right),
          wrong: uniq(right, all([TR.y(x, y), TR.x(x, y), TR.d(x, y), TR.r90(x, y), TR.r270(x, y), TR.o(x, y)])).slice(0, 4).map($),
          sol: [kind === 'o' ? '$180^\\circ$ dönme: $(x, y) \\to (-x, -y)$' : kind === 'r90' ? 'Saat yönünün tersine $90^\\circ$: $(x, y) \\to (-y, x)$' : 'Saat yönünde $90^\\circ$ (yani tersine $270^\\circ$): $(x, y) \\to (y, -x)$', `Görüntü: $${right}$`],
        });
      }
      const s2 = x * x + y * y;
      const right = sqrtTex(2 * s2);
      const B = TR.r90(x, y);
      return mcq({
        text: `$A${PT(x, y)}$ noktası orijin etrafında saat yönünün tersine $90^\\circ$ döndürülünce $B$ noktası elde ediliyor. $|AB|$ kaç birimdir?`,
        viz: ax({ O: [0, 0], A: [x, y], B }, { segs: ['OA', 'OB', { s: 'AB', label: '?' }], rights: ['AOB'], hide: ['O'] }),
        right: $(right),
        wrong: uniq(right, [sqrtTex(s2), sqrtTex(4 * s2), `${Math.abs(x) + Math.abs(y)}`, `${2 * (Math.abs(x) + Math.abs(y))}`, sqrtTex(2 * (x - y) ** 2 || 2)]).slice(0, 4).map($),
        sol: [`$B${PT(B[0], B[1])}$`, '$|OA| = |OB|$ ve $\\widehat{AOB} = 90^\\circ$: $AOB$ ikizkenar dik üçgen.', `$|AB| = \\sqrt{(${tex(B[0])} - ${pn(x)})^2 + (${tex(B[1])} - ${pn(y)})^2} = \\sqrt{${2 * s2}}$`, `$|AB| = ${right}$`],
      });
    },
    // translation and composition
    (r, lv) => {
      if (lv === 1) {
        const x = r.int(-5, 5);
        const y = r.int(-5, 5);
        const a = r.nz(-4, 4);
        let b = r.nz(-4, 4);
        if (b === a) b = -a;
        const bx = r.int(-5, 5);
        const by = r.int(-5, 5);
        const right = PT(bx + a, by + b);
        return mcq({
          text: `Bir öteleme $A${PT(x, y)}$ noktasını $A'${PT(x + a, y + b)}$ noktasına götürüyor. Aynı öteleme $B${PT(bx, by)}$ noktasını nereye götürür?`,
          viz: ax({ A: [x, y], "A'": [x + a, y + b] }, { segs: [{ s: "AA'", dash: true, arrow: true }] }),
          right: $(right),
          wrong: uniq(right, [PT(bx - a, by - b), PT(bx + b, by + a), PT(bx + a, by - b), PT(x + a + bx, y + b + by), PT(bx - a, by + b)]).slice(0, 4).map($),
          sol: [`Öteleme: $x$\'e $${tex(a)}$, $y$\'ye $${tex(b)}$ eklenir.`, `$B' = (${tex(bx)} ${a < 0 ? '-' : '+'} ${Math.abs(a)}, ${tex(by)} ${b < 0 ? '-' : '+'} ${Math.abs(b)}) = ${right}$`],
        });
      }
      if (lv === 2) {
        let A: P;
        let B: P;
        let C: P;
        do {
          A = [r.int(-5, 5), r.int(-5, 5)];
          B = [r.int(-5, 5), r.int(-5, 5)];
          C = [r.int(-5, 5), r.int(-5, 5)];
        } while (Math.abs(area2(A, B, C)) < 6);
        const S = Math.abs(area2(A, B, C)) / 2;
        const move = r.pick(['orijin etrafında $90^\\circ$ döndürülüyor', '$y = x$ doğrusuna göre yansıtılıyor', 'orijine göre yansıtılıyor', '$(3, -2)$ kadar öteleniyor']);
        return numQ({
          text: `$A${PT(A[0], A[1])}$, $B${PT(B[0], B[1])}$, $C${PT(C[0], C[1])}$ köşeli üçgen ${move}. Görüntü üçgenin alanı kaç birimkaredir?`,
          viz: ax({ A, B, C }, { polys: [{ p: 'ABC', fill: 'acc' }] }),
          ans: S,
          wrong: [2 * S, S / 2, 4 * S, S + 2],
          sol: ['Öteleme, yansıma ve dönme uzunlukları korur: görüntü üçgen eş bir üçgendir, alanı aynıdır.', `$S = \\frac{1}{2}|${pn(A[0])}(${tex(B[1])} - ${pn(C[1])}) + ${pn(B[0])}(${tex(C[1])} - ${pn(A[1])}) + ${pn(C[0])}(${tex(A[1])} - ${pn(B[1])})|$`, `$S = \\frac{1}{2} \\cdot ${2 * S} = ${tex(S)}$`],
        });
      }
      const x = r.nz(-5, 5);
      let y = r.nz(-5, 5);
      if (y === x) y = -x || 2;
      const a = r.nz(-4, 4);
      const b = r.nz(-4, 4);
      const B: P = [y + a, x + b];
      const right = PT(x, y);
      return mcq({
        text: `Bir $A$ noktası önce $y = x$ doğrusuna göre yansıtılıyor, sonra $${PT(a, b)}$ kadar ötelenince $B${PT(B[0], B[1])}$ noktası elde ediliyor. $A$ noktası hangisidir?`,
        right: $(right),
        wrong: uniq(right, [PT(B[0] - a, B[1] - b), PT(B[1] + b, B[0] + a), PT(B[0] + a, B[1] + b), PT(B[1] - a, B[0] - b), PT(y, x), PT(-x, -y), PT(y - a, x - b), PT(x + a, y + b)]).slice(0, 4).map($),
        sol: ['Geriye doğru git: önce ötelemeyi geri al, sonra yansımayı.', `Ötelemeyi geri al: $(${tex(B[0])} - ${pn(a)}, ${tex(B[1])} - ${pn(b)}) = ${PT(y, x)}$`, `$y = x$\'e göre yansıma kendi kendini geri alır: $${PT(y, x)} \\to ${right}$`, `$A${right}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Çemberin analitiği
/** (x - a)^2, x^2 when a = 0 */
const sq = (v: string, a: number) => (a === 0 ? `${v}^2` : `(${v} ${a > 0 ? '-' : '+'} ${Math.abs(a)})^2`);
/** (x - a)^2 + (y - b)^2 = r2 */
const stdC = (a: number, b: number, r2: number | string) => `${sq('x', a)} + ${sq('y', b)} = ${r2}`;
/** x^2 + y^2 + D x + E y + F = 0 */
const genC = (D: number, E: number, F: number) => {
  let s = 'x^2 + y^2';
  const term = (k: number, v: string) => {
    if (k === 0) return;
    const abs = Math.abs(k);
    s += ` ${k < 0 ? '-' : '+'} ${v && abs === 1 ? '' : abs}${v}`;
  };
  term(D, 'x');
  term(E, 'y');
  term(F, '');
  return `${s} = 0`;
};
/** lines with √(a² + b²) = 5 */
const L5 = LINES.filter((l) => l[2] === 5);

const cemberA: Lesson = {
  id: 'geo-cember-analitik',
  goal: 'Çemberin denklemini yazabilir, genel denklemden merkez ve yarıçapı bulabilir; bir doğrunun çemberi kesip kesmediğini uzaklıkla anlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir baz istasyonu $M(1, 1)$ noktasında ve $3$ km uzağa kadar çekiyor. Sinyalin tam sınırında duran bütün noktalar bir çember oluşturur.\n\nBir telefonun konumu $(x, y)$ ise sınırda olduğunu hangi eşitlik söyler? Bu derste çemberi bir denklemle yazacaksın.',
      viz: ax({ M: [1, 1], P: [4, 1] }, { circles: [{ c: 'M', r: 3, fill: 'acc' }], segs: [{ s: 'MP', label: '3 km' }], hide: ['P'] }),
    },
    {
      k: 'explain',
      text: 'Merkezi $M(a, b)$, yarıçapı $r$ olan çemberde her $P(x, y)$ noktası için $|MP| = r$. Uzaklık formülünü yaz ve iki tarafın karesini al:\n\n$$(x - a)^2 + (y - b)^2 = r^2$$\n\nŞekilde $M(1, 1)$, $r = 5$. $P(4, 5)$ için $3^2 + 4^2 = 25$: $P$ çemberin üzerinde.',
      viz: ax({ M: [1, 1], P: [4, 5], K: [4, 1] }, { circles: [{ c: 'M', through: 'P' }], segs: [{ s: 'MP', label: '5' }, { s: 'MK', label: '3', dash: true }, { s: 'KP', label: '4', dash: true }], rights: ['MKP'], hide: ['K'] }),
      rule: 'Merkezi $M(a, b)$, yarıçapı $r$ olan çember: $(x - a)^2 + (y - b)^2 = r^2$.',
    },
    {
      k: 'quiz',
      text: '$(x - 3)^2 + (y + 2)^2 = 16$ çemberinin merkezi ve yarıçapı hangisidir?',
      options: ['$M(-3, 2)$, $r = 4$', '$M(3, -2)$, $r = 4$', '$M(3, -2)$, $r = 16$', '$M(3, 2)$, $r = 4$', '$M(-3, 2)$, $r = 16$'],
      answer: 1,
      why: '$(y + 2)^2 = (y - (-2))^2$, yani $b = -2$. Merkez $M(3, -2)$. Sağ taraf $r^2$\'dir: $r = \\sqrt{16} = 4$. Parantezdeki işareti olduğu gibi almak en sık hatadır.',
    },
    {
      k: 'explain',
      text: 'Parantezleri açınca denklem $x^2 + y^2 + Dx + Ey + F = 0$ biçimine döner. Burada $D = -2a$, $E = -2b$.\n\nGeri dönmek için **tam kareye tamamla**: merkez $M\\left(-\\frac{D}{2}, -\\frac{E}{2}\\right)$, ve $r^2 = a^2 + b^2 - F$.',
      rule: '$x^2 + y^2 + Dx + Ey + F = 0$ çemberinde merkez $M\\left(-\\frac{D}{2}, -\\frac{E}{2}\\right)$, $r^2 = a^2 + b^2 - F$.',
    },
    {
      k: 'example',
      text: '$x^2 + y^2 - 4x + 6y - 12 = 0$ çemberinin merkezini ve yarıçapını bul.',
      viz: ax({ M: [2, -3], P: [5, 1] }, { circles: [{ c: 'M', through: 'P' }], segs: [{ s: 'MP', label: '5' }], hide: ['P'] }),
      lines: ['$x$\'li ve $y$\'li terimleri grupla: $(x^2 - 4x) + (y^2 + 6y) = 12$', 'Tam kare için iki tarafa $4$ ve $9$ ekle: $(-4 : 2)^2 = 4$, $(6 : 2)^2 = 9$.', '$(x - 2)^2 + (y + 3)^2 = 12 + 4 + 9 = 25$', 'Merkez $M(2, -3)$, yarıçap $r = 5$'],
    },
    {
      k: 'input',
      text: '$x^2 + y^2 + 8x - 2y + 8 = 0$ çemberinin yarıçapı kaç birimdir?',
      answer: 3,
      hints: ['Merkez: $\\left(-\\frac{8}{2}, -\\frac{-2}{2}\\right) = (-4, 1)$', '$r^2 = (-4)^2 + 1^2 - 8$'],
      solution: '$(x + 4)^2 + (y - 1)^2 = -8 + 16 + 1 = 9$. Merkez $M(-4, 1)$, $r = 3$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Her ikinci derece denklem çember değildir. Çember olması için:\n\n- $x^2$ ile $y^2$\'nin katsayıları **eşit** olmalı,\n- $xy$ terimi **olmamalı**,\n- tam kareden sonra sağ taraf **pozitif** çıkmalı.\n\n$x^2 + y^2 - 2x + 5 = 0$ için $(x - 1)^2 + y^2 = -4$: hiçbir nokta bunu sağlamaz.',
    },
    {
      k: 'explain',
      text: 'Bir doğru çemberle ne yapar? Merkezin doğruya uzaklığı $d$ ile yarıçap $r$\'yi karşılaştır.\n\nŞekilde $x^2 + y^2 = 8$ çemberi ($r = 2\\sqrt{2}$) ve $x + y = c$ doğrusu var. $c$\'yi değiştir: $c = 4$ olunca doğru çembere yalnız bir noktada değer.',
      viz: {
        t: 'dyn',
        param: { label: 'c', min: 0, max: 6, step: 1, value: 2 },
        view: (c) => ax({ O: [0, 0], K: [c + 3, -3], L: [c - 3, 3] }, { circles: [{ c: 'O', r: Math.sqrt(8) }], lines: [{ l: 'KL', tone: 'info' }], hide: ['K', 'L'] }),
        caption: (c) => `$d = \\frac{${c}}{\\sqrt{2}}$, $r = \\frac{4}{\\sqrt{2}}$: ${c < 4 ? '$d < r$, doğru çemberi **iki noktada keser**.' : c === 4 ? '$d = r$, doğru çembere **teğet**.' : '$d > r$, doğru çemberi **kesmez**.'}`,
      },
      rule: '$d < r$ ise doğru çemberi iki noktada keser; $d = r$ ise teğettir; $d > r$ ise kesmez.',
    },
    {
      k: 'explain',
      text: 'Teğet, değme noktasındaki yarıçapa diktir. $x^2 + y^2 = 25$ çemberine $T(3, 4)$\'te teğet olan doğruyu bul: $OT$\'nin eğimi $\\frac{4}{3}$, teğetin eğimi $-\\frac{3}{4}$.\n\n$y - 4 = -\\frac{3}{4}(x - 3)$, yani $3x + 4y = 25$.',
      viz: ax({ O: [0, 0], T: [3, 4], K: [7, 1], L: [-1, 7] }, { circles: [{ c: 'O', through: 'T' }], segs: ['OT'], lines: [{ l: 'KL', tone: 'info' }], rights: ['OTK'], hide: ['K', 'L'] }),
      rule: 'Teğet, değme noktasındaki yarıçapa diktir. Bir doğrunun teğet olma koşulu: merkezin doğruya uzaklığı $d = r$.',
    },
    {
      k: 'quiz',
      text: 'Merkezi $M(2, -1)$ olan çember $3x - 4y + 5 = 0$ doğrusuna teğettir. Çemberin yarıçapı kaç birimdir?',
      options: ['$15$', '$9$', '$3$', '$\\sqrt{3}$', '$\\frac{7}{5}$'],
      answer: 2,
      why: '$r = d = \\frac{|3 \\cdot 2 - 4 \\cdot (-1) + 5|}{\\sqrt{3^2 + 4^2}} = \\frac{15}{5} = 3$. $15$, paydaya bölmeyi unutmaktır. $\\frac{7}{5}$, $-4 \\cdot (-1)$ işaretini kaçırmaktır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '17. yüzyıl',
      who: 'Fermat ve Descartes',
      text: 'Apollonius MÖ 200 dolayında çemberi ve konikleri yalnız şekillerle inceledi. 17. yüzyılda Fermat ve Descartes koordinatları kullanınca çember bir denkleme dönüştü.\n\nArtık "bu doğru çemberi keser mi?" sorusu, bir uzaklığı yarıçapla karşılaştırmaya indi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Telefonun yaklaşık konumu, baz istasyonlarının çevresindeki çemberlerin kesişiminden tahmin edilir.\n- Depremin merkez üssü, üç istasyondaki uzaklıklardan çizilen üç çemberin ortak noktasıdır.\n- Oyunlarda iki yuvarlak cisim, merkezleri arası uzaklık yarıçaplar toplamından küçükse çarpışmış sayılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Çember: $(x - a)^2 + (y - b)^2 = r^2$; merkez $M(a, b)$.\n- Genel biçim: $x^2 + y^2 + Dx + Ey + F = 0$; merkez $\\left(-\\frac{D}{2}, -\\frac{E}{2}\\right)$, $r^2 = a^2 + b^2 - F$.\n- Doğru ile çember: $d < r$ keser, $d = r$ teğet, $d > r$ kesmez.\n\nKarıştırma: $(x - 3)^2$\'de merkezin apsisi $3$, $(x + 3)^2$\'de $-3$.',
    },
  ],
  gens: [
    // centre and radius
    (r, lv) => {
      const a = r.nz(-6, 6);
      let b = r.nz(-6, 6);
      if (Math.abs(b) === Math.abs(a)) b = b > 0 ? b - 7 : b + 7;
      if (lv === 1) {
        const R = r.int(2, 7);
        const opt = (x: number, y: number, k: number) => `$M${PT(x, y)}$, $r = ${k}$`;
        const right = opt(a, b, R);
        return mcq({
          text: `$${stdC(a, b, R * R)}$ çemberinin merkezi ve yarıçapı hangisidir?`,
          right,
          wrong: uniq(right, [opt(-a, -b, R), opt(a, b, R * R), opt(-a, -b, R * R), opt(b, a, R), opt(a, -b, R)]).slice(0, 4),
          sol: [`$${sq('x', a)}$: merkezin apsisi $${a}$. $${sq('y', b)}$: ordinatı $${b}$.`, `$r^2 = ${R * R}$, $r = ${R}$`, `Merkez $M${PT(a, b)}$, $r = ${R}$`],
        });
      }
      const s = a * a + b * b;
      if (lv === 2) {
        const R = r.int(2, 6);
        const F = s - R * R;
        return numQ({
          text: `$${genC(-2 * a, -2 * b, F)}$ çemberinin yarıçapı kaç birimdir?`,
          ans: R,
          wrong: [R * R, Math.abs(F), R + 1, Math.abs(a) + Math.abs(b)],
          sol: [`Merkez: $\\left(-\\frac{${-2 * a}}{2}, -\\frac{${-2 * b}}{2}\\right) = ${PT(a, b)}$`, `$r^2 = ${pn(a)}^2 + ${pn(b)}^2 - ${pn(F)} = ${s} - ${pn(F)} = ${R * R}$`, `$r = ${R}$`],
        });
      }
      return numQ({
        text: `$${genC(-2 * a, -2 * b, 0).replace(' = 0', ' + k = 0')}$ denklemi bir çember belirtiyor. $k$\'nin alabileceği en büyük tam sayı değeri kaçtır?`,
        ans: s - 1,
        wrong: [s, s + 1, 4 * s - 1, Math.abs(a) + Math.abs(b)],
        sol: [`Merkez $${PT(a, b)}$. Tam kareye tamamla: $${stdC(a, b, `${s} - k`)}$`, `Çember için sağ taraf pozitif olmalı: $${s} - k > 0$, yani $k < ${s}$.`, `En büyük tam sayı: $k = ${s - 1}$`],
      });
    },
    // writing the equation
    (r, lv) => {
      const a = r.nz(-5, 5);
      let b = r.nz(-5, 5);
      if (Math.abs(b) === Math.abs(a)) b = b > 0 ? b - 6 : b + 6;
      if (lv === 1) {
        const R = r.int(2, 6);
        const right = $(stdC(a, b, R * R));
        return mcq({
          text: `Merkezi $M${PT(a, b)}$ ve yarıçapı $${R}$ birim olan çemberin denklemi hangisidir?`,
          viz: ax({ M: [a, b], P: [a + R, b] }, { circles: [{ c: 'M', r: R }], segs: [{ s: 'MP', label: `${R}` }], hide: ['P'] }),
          right,
          wrong: uniq(right, [stdC(-a, -b, R * R), stdC(a, b, R), stdC(-a, -b, R), stdC(b, a, R * R)].map($)).slice(0, 4),
          sol: ['$(x - a)^2 + (y - b)^2 = r^2$', `$a = ${a}$, $b = ${b}$, $r^2 = ${R * R}$`, right],
        });
      }
      if (lv === 2) {
        let u = 0;
        let v = 0;
        while (u === 0 || v === 0) {
          u = r.int(-4, 4);
          v = r.int(-4, 4);
        }
        const s = u * u + v * v;
        const A: P = [a + u, b + v];
        const B: P = [a - u, b - v];
        const right = $(stdC(a, b, s));
        return mcq({
          text: `Bir çemberin çapının uç noktaları $A${PT(A[0], A[1])}$ ve $B${PT(B[0], B[1])}$. Çemberin denklemi hangisidir?`,
          viz: ax({ A, B, M: [a, b] }, { circles: [{ c: 'M', through: 'A' }], segs: [{ s: 'AM', tick: 1 }, { s: 'MB', tick: 1 }] }),
          right,
          wrong: uniq(right, [stdC(a, b, 4 * s), stdC(-a, -b, s), stdC(A[0], A[1], s), stdC(a, b, 2 * s), stdC(-a, -b, 4 * s)].map($)).slice(0, 4),
          sol: [`Merkez, çapın orta noktasıdır: $M\\left(\\frac{${tex(A[0])} + ${pn(B[0])}}{2}, \\frac{${tex(A[1])} + ${pn(B[1])}}{2}\\right) = ${PT(a, b)}$`, `$r^2 = |MA|^2 = ${pn(u)}^2 + ${pn(v)}^2 = ${s}$`, right],
        });
      }
      const [p, q, h] = r.pick(L5);
      const R = r.int(2, 4);
      const c = R * h * (r.bool() ? 1 : -1) - p * a - q * b;
      const k = -(p * a + q * b + c) / (h * h);
      const right = $(stdC(a, b, R * R));
      return mcq({
        text: `Merkezi $M${PT(a, b)}$ olan çember $${lin(p, q, c)}$ doğrusuna teğettir. Çemberin denklemi hangisidir?`,
        viz: ax({ M: [a, b], T: [a + k * p, b + k * q], K: [a + k * p - 3 * q, b + k * q + 3 * p], L: [a + k * p + 3 * q, b + k * q - 3 * p] }, { circles: [{ c: 'M', r: R, dash: true }], lines: [{ l: 'KL', tone: 'info' }], segs: [{ s: 'MT', label: 'r' }], rights: ['MTK'], hide: ['K', 'L'] }),
        right,
        wrong: uniq(right, [stdC(a, b, (R * h) ** 2), stdC(a, b, R), stdC(-a, -b, R * R), stdC(a, b, (R + 1) ** 2), stdC(a, b, R * h)].map($)).slice(0, 4),
        sol: ['Teğet ise yarıçap, merkezin doğruya uzaklığıdır.', `$r = \\frac{|${p} \\cdot ${pn(a)} ${q < 0 ? '-' : '+'} ${Math.abs(q)} \\cdot ${pn(b)} ${c < 0 ? '-' : '+'} ${Math.abs(c)}|}{\\sqrt{${p * p} + ${q * q}}} = \\frac{${R * h}}{${h}} = ${R}$`, right],
      });
    },
    // points, tangents and chords
    (r, lv) => {
      if (lv === 1) {
        const [l1, l2, R] = r.pick(TRI.slice(0, 4));
        const x0 = r.bool() ? l1 : -l1;
        return numQ({
          text: `$P(${x0}, k)$ noktası $x^2 + y^2 = ${R * R}$ çemberinin üzerindedir. $k > 0$ ise $k$ kaçtır?`,
          viz: ax({ O: [0, 0], P: [x0, l2] }, { circles: [{ c: 'O', r: R }], segs: ['OP'], hide: ['O'] }),
          ans: l2,
          wrong: [l2 * l2, R - l1, R, R + l1],
          sol: [`Noktayı denklemde yerine koy: $${pn(x0)}^2 + k^2 = ${R * R}$`, `$k^2 = ${R * R} - ${l1 * l1} = ${l2 * l2}$`, `$k > 0$ olduğundan $k = ${l2}$`],
        });
      }
      const [p, q, h] = r.pick(L5);
      let a = 0;
      let b = 0;
      while (p * a + q * b === 0) {
        a = r.int(-4, 4);
        b = r.int(-4, 4);
      }
      const m = p * a + q * b;
      if (lv === 2) {
        const R = r.int(1, 4);
        return numQ({
          text: `$${lin(p, q, 0).replace(' = 0', ' + c = 0')}$ doğrusu $${stdC(a, b, R * R)}$ çemberine teğettir. $c$\'nin alabileceği değerlerin toplamı kaçtır?`,
          ans: -2 * m,
          wrong: [2 * m, -m, 2 * h * R, -m + h * R],
          positive: false,
          sol: [`Teğet: $d = r$, yani $\\frac{|${m} + c|}{${h}} = ${R}$`, `$${m} + c = ${h * R}$ ya da $${m} + c = ${-h * R}$`, `$c = ${h * R - m}$ ya da $c = ${-h * R - m}$`, `Toplam: $${-2 * m}$`],
        });
      }
      const [d, t, R] = r.pick(TRI.slice(0, 4));
      const c = d * h * (r.bool() ? 1 : -1) - m;
      const k = -(m + c) / (h * h);
      const H: P = [a + k * p, b + k * q];
      const A: P = [H[0] - (t * q) / h, H[1] + (t * p) / h];
      const B: P = [H[0] + (t * q) / h, H[1] - (t * p) / h];
      return numQ({
        text: `$${lin(p, q, c)}$ doğrusu $${genC(-2 * a, -2 * b, a * a + b * b - R * R)}$ çemberini $A$ ve $B$ noktalarında kesiyor. $|AB|$ kaç birimdir?`,
        viz: ax({ M: [a, b], H, A, B }, { circles: [{ c: 'M', through: 'A' }], lines: [{ l: 'AB', tone: 'info' }], segs: [{ s: 'AB', label: '?' }, { s: 'MH', dash: true }, { s: 'MA', dash: true }], rights: ['MHA'], hide: ['H'] }),
        ans: 2 * t,
        wrong: [t, 2 * d, 2 * R, R + d],
        sol: [`Merkez $M${PT(a, b)}$, $r^2 = ${R * R}$, $r = ${R}$`, `Merkezin doğruya uzaklığı: $d = \\frac{|${m} ${c < 0 ? '-' : '+'} ${Math.abs(c)}|}{${h}} = ${d}$`, `Dikme kirişi ortalar. Pisagor: $\\frac{|AB|}{2} = \\sqrt{${R * R} - ${d * d}} = ${t}$`, `$|AB| = ${2 * t}$`],
      });
    },
  ],
};

export default [nokta, dogru, durum, donusum, cemberA] satisfies Lesson[];
