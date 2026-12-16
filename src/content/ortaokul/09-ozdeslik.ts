// Ortaokul · Özdeşlikler ve çarpanlara ayırma
import type { Geo, Lesson, Tone } from '../types';
import { mcq, numQ } from '../../core/q';
import { gcd, poly, tex } from '../../core/num';

/** a factor like (x + 3) or (x - 4) */
const fac = (v: number, x = 'x') => `(${x} ${v >= 0 ? '+' : '-'} ${Math.abs(v)})`;
const uniq = (list: string[], right: string) => list.filter((w, i) => w !== right && list.indexOf(w) === i);

type Piece = { x: number; y: number; w: number; h: number; fill?: Tone; tone?: Tone; dash?: boolean; s?: string; st?: Tone };
type Txt = { at: [number, number]; s: string; tone?: Tone };
/** an area model: rectangles (with a text in the middle) and free texts, drawn as a geo picture without point names */
const area = (pieces: Piece[], texts: Txt[] = [], note?: string): Geo => {
  const pts: Record<string, [number, number]> = {};
  const polys: { p: string; fill?: Tone; tone?: Tone; dash?: boolean }[] = [];
  const out: Txt[] = [];
  pieces.forEach((q, i) => {
    pts[`A${i}`] = [q.x, q.y];
    pts[`B${i}`] = [q.x + q.w, q.y];
    pts[`C${i}`] = [q.x + q.w, q.y + q.h];
    pts[`D${i}`] = [q.x, q.y + q.h];
    polys.push({ p: `A${i}B${i}C${i}D${i}`, fill: q.fill, tone: q.tone ?? q.fill ?? 'dim', dash: q.dash });
    if (q.s) out.push({ at: [q.x + q.w / 2, q.y + q.h / 2], s: q.s, tone: q.st ?? 'fg' });
  });
  return { t: 'geo', pts, polys, hide: Object.keys(pts), texts: [...out, ...texts], note };
};

/** a square of side a with a b × b square cut from its top right corner: the L is one shape, the cut is dashed */
const lShape = (a: number, b: number, texts: Txt[], note?: string): Geo => ({
  t: 'geo',
  pts: { P: [0, 0], Q: [a, 0], R: [a, a - b], S: [a - b, a - b], T: [a - b, a], U: [0, a], V: [a, a] },
  polys: [
    { p: 'PQRSTU', fill: 'ok', tone: 'ok' },
    { p: 'SRVT', tone: 'err', dash: true },
  ],
  hide: ['P', 'Q', 'R', 'S', 'T', 'U', 'V'],
  texts,
  note,
});

// ---------------------------------------------------------------- Dağılma özelliği
const dagilma: Lesson = {
  id: 'ort-dagilma',
  goal: '$a(b + c)$ ve $(a + b)(c + d)$ ifadelerini alan modeliyle açabilir, ortak çarpanı parantezine alabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir bahçenin eni $3$ m, boyu $5 + 2$ m. Alanı iki yoldan bulabilirsin: boyu önce toplayıp $3 \\cdot 7$ yap, ya da bahçeyi iki parçaya ayırıp alanları topla.\n\nİki yol da aynı sonucu verir. Bunun adı dağılma özelliğidir.',
      viz: {
        t: 'grid',
        w: 7,
        h: 3,
        rects: [
          { x: 0, y: 0, w: 5, h: 3, tone: 'ok', label: '3·5' },
          { x: 5, y: 0, w: 2, h: 3, tone: 'info', label: '3·2' },
        ],
      },
    },
    {
      k: 'explain',
      text: 'Sol parça $3 \\cdot 5 = 15$, sağ parça $3 \\cdot 2 = 6$. Toplam $21$ ve $3 \\cdot 7 = 21$.\n\nÇarpan, toplamdaki **her sayıya** dağılır. Sağ parçanın genişliğini sürgüyle değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'Sağ parçanın boyu', min: 1, max: 5, value: 2 },
        view: (v) => ({
          t: 'grid',
          w: 5 + v,
          h: 3,
          rects: [
            { x: 0, y: 0, w: 5, h: 3, tone: 'ok', label: '15' },
            { x: 5, y: 0, w: v, h: 3, tone: 'info', label: String(3 * v) },
          ],
        }),
        caption: (v) => `$3 \\cdot (5 + ${v}) = 15 + ${3 * v} = ${15 + 3 * v}$`,
      },
      rule: '$a(b + c) = ab + ac$: çarpan, parantezdeki her terimle çarpılır.',
    },
    {
      k: 'quiz',
      text: '$4 \\cdot (10 + 3)$ ifadesi hangisine eşittir?',
      options: ['$4 \\cdot 10 + 3$', '$4 \\cdot 10 + 4 \\cdot 3$', '$4 + 10 \\cdot 3$', '$(4 + 10)(4 + 3)$'],
      answer: 1,
      why: '$4$, hem $10$ ile hem $3$ ile çarpılır: $40 + 12 = 52$. İlk seçenek $3$\'ü çarpmayı unutur ve $43$ verir.',
      viz: {
        t: 'grid',
        w: 13,
        h: 4,
        rects: [
          { x: 0, y: 0, w: 10, h: 4, tone: 'ok', label: '?' },
          { x: 10, y: 0, w: 3, h: 4, tone: 'info', label: '?' },
        ],
        note: 'Eni 4, boyu 10 + 3',
      },
    },
    {
      k: 'explain',
      text: 'Harflerle de aynı: $2(x + 5) = 2x + 10$. Tahtada $x$ değişir, iki parça hep vardır.\n\nÇıkarma, negatif sayı toplamaktır: $3(x - 4) = 3x + 3 \\cdot (-4) = 3x - 12$. Önündeki sayı negatifse işaret de dağılır: $-2(x - 3) = -2x + 6$.',
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: 1, max: 8, value: 3 },
        view: (v) => ({
          t: 'grid',
          w: v + 5,
          h: 2,
          rects: [
            { x: 0, y: 0, w: v, h: 2, tone: 'ok', label: '2x' },
            { x: v, y: 0, w: 5, h: 2, tone: 'info', label: '10' },
          ],
        }),
        caption: (v) => `$x = ${v}$: $2(${v} + 5) = ${2 * v} + 10 = ${2 * v + 10}$`,
        play: true,
      },
      rule: '$a(b - c) = ab - ac$. Önündeki işaret de her terime dağılır.',
    },
    {
      k: 'explain',
      text: 'İki toplamın çarpımında her terim her terimle çarpılır. Alan modeli: $(4 + 2)(5 + 3)$ dikdörtgeni dört parçaya ayrılır.\n\n$20 + 12 + 10 + 6 = 48$ ve $6 \\cdot 8 = 48$.',
      viz: {
        t: 'grid',
        w: 8,
        h: 6,
        rects: [
          { x: 0, y: 0, w: 5, h: 4, tone: 'ok', label: '20' },
          { x: 5, y: 0, w: 3, h: 4, tone: 'info', label: '12' },
          { x: 0, y: 4, w: 5, h: 2, tone: 'info', label: '10' },
          { x: 5, y: 4, w: 3, h: 2, tone: 'warn', label: '6' },
        ],
      },
      rule: '$(a + b)(c + d) = ac + ad + bc + bd$: dört çarpım, dört parça.',
    },
    {
      k: 'quiz',
      text: '$(x + 2)(x + 3)$ ifadesi hangisine eşittir?',
      options: ['$x^2 + 6$', '$x^2 + 5x + 6$', '$x^2 + 5x + 5$', '$2x + 5$'],
      answer: 1,
      why: '$x \\cdot x = x^2$, $x \\cdot 3 = 3x$, $2 \\cdot x = 2x$, $2 \\cdot 3 = 6$. Benzer terimleri topla: $3x + 2x = 5x$. Sonuç $x^2 + 5x + 6$.',
      viz: area(
        [
          { x: 0, y: 0, w: 4, h: 4, fill: 'ok', s: '?' },
          { x: 4, y: 0, w: 3, h: 4, fill: 'info', s: '?' },
          { x: 0, y: 4, w: 4, h: 2, fill: 'info', s: '?' },
          { x: 4, y: 4, w: 3, h: 2, fill: 'warn', s: '?' },
        ],
        [
          { at: [2, -0.5], s: 'x' },
          { at: [5.5, -0.5], s: '3' },
          { at: [-0.5, 2], s: 'x' },
          { at: [-0.5, 5], s: '2' },
        ],
        'Şekil ölçekli değildir.',
      ),
    },
    {
      k: 'example',
      text: '$(x + 4)(x - 2)$ ifadesini aç.',
      viz: {
        t: 'table',
        head: ['$\\times$', '$x$', '$-2$'],
        rows: [
          ['$x$', { s: '$x^2$', tone: 'ok' }, { s: '$-2x$', tone: 'info' }],
          ['$4$', { s: '$4x$', tone: 'info' }, { s: '$-8$', tone: 'warn' }],
        ],
      },
      lines: ['İlk terim ile ilk terim: $x \\cdot x = x^2$', 'İlk terim ile ikinci terim: $x \\cdot (-2) = -2x$', 'İkinci terim ile ilk terim: $4 \\cdot x = 4x$', 'İkinci terim ile ikinci terim: $4 \\cdot (-2) = -8$', 'Topla: $x^2 - 2x + 4x - 8 = x^2 + 2x - 8$'],
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, Elementler\'in ikinci kitabında bu özdeşliği dikdörtgen alanlarıyla gösterdi. Bir doğru parçasını iki parçaya bölüp parçalarla yapılan dikdörtgenleri topladı.\n\nCebir harfleri çok sonra geldi. O zamanın cebiri şekillerle yapılırdı.',
    },
    {
      k: 'explain',
      text: 'Dağılmayı tersine çevirebilirsin. $6x + 9$ içinde iki terim de $3$\'e bölünür:\n\n$$6x + 9 = 3 \\cdot 2x + 3 \\cdot 3 = 3(2x + 3)$$\n\nBuna ortak çarpan parantezine alma denir. Dağıtarak doğrulayabilirsin: $3(2x + 3) = 6x + 9$.',
      viz: area(
        [
          { x: 0, y: 0, w: 4, h: 3, fill: 'ok', s: '6x' },
          { x: 4, y: 0, w: 3, h: 3, fill: 'info', s: '9' },
        ],
        [
          { at: [2, -0.45], s: '2x' },
          { at: [5.5, -0.45], s: '3' },
          { at: [-0.45, 1.5], s: '3', tone: 'acc' },
        ],
      ),
      rule: '$ab + ac = a(b + c)$: ortak çarpan parantezin dışına alınır.',
    },
    {
      k: 'input',
      text: '$7 \\cdot 38 + 7 \\cdot 62$ işleminin sonucu kaçtır?',
      answer: 700,
      hints: ['İki çarpımda $7$ ortak.', '$7(38 + 62)$ yaz. Parantezin içi kaç?'],
      solution: '$7(38 + 62) = 7 \\cdot 100 = 700$.',
      viz: area(
        [
          { x: 0, y: 0, w: 3.8, h: 2, fill: 'ok', s: '7·38' },
          { x: 3.8, y: 0, w: 6.2, h: 2, fill: 'info', s: '7·62' },
        ],
        [
          { at: [1.9, -0.35], s: '38' },
          { at: [6.9, -0.35], s: '62' },
          { at: [-0.35, 1], s: '7', tone: 'acc' },
        ],
        'Şekil ölçekli değildir.',
      ),
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Parantezdeki **her** terim çarpılır. $3(x + 2) = 3x + 6$, $3x + 2$ değil.\n\nİki parantezin çarpımında da dört çarpım var. $(x + 2)(x + 3)$ için $x^2 + 6$ yazmak, iki çarpımı unutmaktır.',
      viz: {
        t: 'table',
        head: ['$x$', '$3(x + 2)$', '$3x + 6$', '$3x + 2$'],
        rows: [
          ['$1$', '$9$', '$9$', { s: '$5$', tone: 'err' }],
          ['$2$', '$12$', '$12$', { s: '$8$', tone: 'err' }],
          ['$3$', '$15$', '$15$', { s: '$11$', tone: 'err' }],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Zihinden hızlı hesap: $7 \\cdot 98 = 7(100 - 2) = 700 - 14 = 686$.\n\nZemine döşenecek fayans alanını parçalara bölüp toplamak da dağılmadır. Bilgisayar ekranındaki görüntü, piksel gruplarının alanlarını böyle toplar.',
      viz: area(
        [
          { x: 0, y: 0, w: 8, h: 2.5, fill: 'ok', s: '686' },
          { x: 8, y: 0, w: 1.4, h: 2.5, fill: 'err', dash: true, s: '−14' },
        ],
        [
          { at: [4, -0.4], s: '98' },
          { at: [8.7, -0.4], s: '2' },
          { at: [4.7, 2.9], s: '100', tone: 'dim' },
          { at: [-0.4, 1.25], s: '7', tone: 'acc' },
        ],
        'Şekil ölçekli değildir.',
      ),
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $a(b + c) = ab + ac$ ve $a(b - c) = ab - ac$.\n- $(a + b)(c + d)$: dört çarpım yazılır.\n- Ortak çarpan parantezine alma, dağılmanın tersidir.\n\nKarıştırma: $3(x + 2) = 3x + 6$ ile $3x + 2$.',
    },
  ],
  gens: [
    // expand a(bx + c)
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(3, 9);
        const b = r.pick([10, 20, 30, 40, 50]);
        const c = r.int(2, 9);
        return numQ({
          text: `$${a} \\cdot (${b} + ${c})$ işleminin sonucu kaçtır?`,
          ans: a * (b + c),
          wrong: [a * b + c, a + b * c, a * b - a * c],
          sol: [`$${a}$, her terimle çarpılır: $${a} \\cdot ${b} + ${a} \\cdot ${c}$`, `$${a * b} + ${a * c} = ${a * (b + c)}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 8);
        const b = r.int(2, 7);
        const c = r.int(2, 9);
        const right = poly([a * b, -a * c]);
        return mcq({
          text: `$${a}(${poly([b, -c])})$ ifadesi hangisine eşittir?`,
          right: `$${right}$`,
          wrong: uniq([poly([a * b, -c]), poly([a * b, a * c]), poly([a + b, -a * c]), poly([a * b, -a - c]), poly([a * b, -a * c - a]), poly([a * b, a * c - a])].map((p) => `$${p}$`), `$${right}$`),
          sol: [`$${a}$, her terimle çarpılır: $${a} \\cdot ${b}x$ ve $${a} \\cdot (-${c})$`, `$${right}$`],
        });
      }
      const a = r.int(2, 6);
      const b = r.int(2, 5);
      const c = r.int(1, 7);
      const d = r.int(2, 5);
      const e = r.int(2, 5);
      const f = r.int(1, 7);
      const right = poly([a * b - d * e, -a * c - d * f]);
      return mcq({
        text: `$${a}(${poly([b, -c])}) - ${d}(${poly([e, f])})$ ifadesi hangisine eşittir?`,
        right: `$${right}$`,
        wrong: uniq([poly([a * b - d * e, -a * c + d * f]), poly([a * b + d * e, -a * c - d * f]), poly([a * b - d * e, -a * c - f]), poly([a * b - d * e, a * c - d * f]), poly([a * b - d * e, -a * c - d * f + 1])].map((p) => `$${p}$`), `$${right}$`),
        sol: [`Birinci parantez: $${poly([a * b, -a * c])}$`, `İkinci parantez: $-${d}(${poly([e, f])}) = ${poly([-d * e, -d * f])}$`, `Benzer terimleri topla: $${right}$`],
      });
    },
    // multiply two brackets
    (r, lv) => {
      let right: string;
      let wrong: string[];
      let text: string;
      let sol: string[];
      if (lv === 1) {
        const a = r.int(1, 6);
        const b = r.int(1, 6);
        right = poly([1, a + b, a * b]);
        wrong = [poly([1, 0, a * b]), poly([1, a * b, a + b]), poly([1, a + b, a + b]), poly([1, a + b, -a * b])];
        text = `$(x + ${a})(x + ${b})$ ifadesi hangisine eşittir?`;
        sol = [`$x^2 + ${b}x + ${a}x + ${a * b}$`, `$${right}$`];
      } else if (lv === 2) {
        const a = r.int(2, 8);
        const b = r.int(1, 7);
        right = poly([1, a - b, -a * b]);
        wrong = [poly([1, a + b, -a * b]), poly([1, a - b, a * b]), poly([1, 0, -a * b]), poly([1, b - a, -a * b]), poly([1, a - b, -a - b]), poly([1, a + b, a * b])];
        text = `$(x + ${a})(x - ${b})$ ifadesi hangisine eşittir?`;
        sol = [`$x^2 - ${b}x + ${a}x - ${a * b}$`, `$-${b}x + ${a}x = ${tex(a - b)}x$`, `$${right}$`];
      } else {
        const p = r.int(2, 4);
        const q = r.int(2, 3);
        const a = r.int(1, 6);
        const b = r.int(1, 6);
        right = poly([p * q, a * q - p * b, -a * b]);
        wrong = [poly([p * q, a * q + p * b, -a * b]), poly([p * q, a * q - p * b, a * b]), poly([p * q, 0, -a * b]), poly([p * q, a - b, -a * b]), poly([p * q, a * q + p * b, a * b]), poly([p + q, a * q - p * b, -a * b])];
        text = `$(${p}x + ${a})(${q}x - ${b})$ ifadesi hangisine eşittir?`;
        sol = [`$${p * q}x^2 - ${p * b}x + ${a * q}x - ${a * b}$`, `$-${p * b}x + ${a * q}x = ${tex(a * q - p * b)}x$`, `$${right}$`];
      }
      return mcq({ text, right: `$${right}$`, wrong: uniq(wrong.map((w) => `$${w}$`), `$${right}$`), sol });
    },
    // common factor in a number expression
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(3, 9);
        const b = r.int(21, 79);
        return numQ({
          text: `$${a} \\cdot ${b} + ${a} \\cdot ${100 - b}$ işleminin sonucu kaçtır?`,
          ans: a * 100,
          wrong: [a * 10, a * 100 + a, a + 100, a * b + 100 - b],
          sol: [`Ortak çarpan $${a}$: $${a}(${b} + ${100 - b})$`, `$${a} \\cdot 100 = ${a * 100}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(4, 9);
        const b = r.int(51, 99);
        const c = b - r.int(1, 49) * 2 < 1 ? 1 : b - 50;
        return numQ({
          text: `$${a} \\cdot ${b} - ${a} \\cdot ${c}$ işleminin sonucu kaçtır?`,
          ans: a * (b - c),
          wrong: [a * (b + c), a + b - c, a * b - c, a * (b - c) + a],
          sol: [`Ortak çarpan $${a}$: $${a}(${b} - ${c})$`, `$${a} \\cdot ${b - c} = ${a * (b - c)}$`],
        });
      }
      const a = r.int(2, 9);
      const d = r.int(10 - a >= 1 ? 1 : 1, 10 - a);
      const s = r.pick([50, 100, 200]);
      const b = r.int(10, s - 10);
      const c = s - b;
      return numQ({
        text: `$${a} \\cdot ${b} + ${a} \\cdot ${c} + ${d} \\cdot ${b} + ${d} \\cdot ${c}$ işleminin sonucu kaçtır?`,
        ans: (a + d) * s,
        wrong: [a * s + d, (a + d) * b, a * b + c * d, (a + d) * s + s],
        sol: [`Gruplayarak ortak çarpan al: $${a}(${b} + ${c}) + ${d}(${b} + ${c})$`, `$(${a} + ${d})(${b} + ${c})$`, `$${a + d} \\cdot ${s} = ${(a + d) * s}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Tam kare özdeşlikleri
const tamKare: Lesson = {
  id: 'ort-tam-kare',
  goal: '$(a + b)^2$ ve $(a - b)^2$ özdeşliklerini alan modeliyle açıklayabilir, ifadeleri açabilir ve sayısal hesapta kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Kenarı $5 + 2 = 7$ m olan karenin alanı $49$ m². Ama $5^2 + 2^2 = 25 + 4 = 29$.\n\n$20$ m² eksik. Eksik alan nerede? Karenin içine bak: $5$ ve $2$ kenarlı iki kare dışında iki dikdörtgen daha var.',
      viz: {
        t: 'grid',
        w: 7,
        h: 7,
        rects: [
          { x: 0, y: 0, w: 5, h: 5, tone: 'ok', label: '25' },
          { x: 5, y: 0, w: 2, h: 5, tone: 'info', label: '10' },
          { x: 0, y: 5, w: 5, h: 2, tone: 'info', label: '10' },
          { x: 5, y: 5, w: 2, h: 2, tone: 'warn', label: '4' },
        ],
      },
    },
    {
      k: 'explain',
      text: 'Kenarı $a + b$ olan kare dört parçadan oluşur: $a^2$, $b^2$ ve iki tane $ab$.\n\n$$(a + b)^2 = a^2 + 2ab + b^2$$\n\n$b$ değerini sürgüyle değiştir. İki dikdörtgen hep vardır.',
      viz: {
        t: 'dyn',
        param: { label: 'Küçük kenar b', min: 1, max: 5, value: 2 },
        view: (v) => ({
          t: 'grid',
          w: 5 + v,
          h: 5 + v,
          rects: [
            { x: 0, y: 0, w: 5, h: 5, tone: 'ok', label: '25' },
            { x: 5, y: 0, w: v, h: 5, tone: 'info', label: String(5 * v) },
            { x: 0, y: 5, w: 5, h: v, tone: 'info', label: String(5 * v) },
            { x: 5, y: 5, w: v, h: v, tone: 'warn', label: String(v * v) },
          ],
        }),
        caption: (v) => `$(5 + ${v})^2 = 25 + ${2 * 5 * v} + ${v * v} = ${(5 + v) ** 2}$`,
      },
      rule: '$(a + b)^2 = a^2 + 2ab + b^2$',
    },
    {
      k: 'quiz',
      text: '$(x + 3)^2$ ifadesi hangisine eşittir?',
      options: ['$x^2 + 9$', '$x^2 + 3x + 9$', '$x^2 + 6x + 9$', '$x^2 + 6x + 6$'],
      answer: 2,
      why: '$a = x$, $b = 3$. $a^2 = x^2$, $2ab = 6x$, $b^2 = 9$. Sonuç $x^2 + 6x + 9$. İlk seçenek ortadaki $2ab$ terimini unutur.',
      viz: area(
        [
          { x: 0, y: 0, w: 4, h: 4, fill: 'ok', s: 'x²' },
          { x: 4, y: 0, w: 2.4, h: 4, fill: 'info', s: '?' },
          { x: 0, y: 4, w: 4, h: 2.4, fill: 'info', s: '?' },
          { x: 4, y: 4, w: 2.4, h: 2.4, fill: 'warn', s: '?' },
        ],
        [
          { at: [2, -0.45], s: 'x' },
          { at: [5.2, -0.45], s: '3' },
          { at: [-0.45, 2], s: 'x' },
          { at: [-0.45, 5.2], s: '3' },
        ],
        'Şekil ölçekli değildir.',
      ),
    },
    {
      k: 'explain',
      text: '$(a - b)^2$ için $a - b = a + (-b)$ yaz ve aynı kuralı uygula: $(a - b)^2 = a^2 + 2a(-b) + (-b)^2 = a^2 - 2ab + b^2$.\n\nTahtada $7 \\times 7$ kareden iki şerit kesilir; köşe iki kez kesildiği için $b^2$ geri eklenir.',
      viz: {
        t: 'dyn',
        param: { label: 'Kesilen şerit $b$', min: 1, max: 3, value: 2 },
        view: (b) =>
          area(
            [
              { x: 0, y: 0, w: 7, h: 7 },
              { x: 0, y: 0, w: 7 - b, h: 7 - b, fill: 'ok', s: String((7 - b) ** 2) },
              { x: 7 - b, y: 0, w: b, h: 7, fill: 'info', dash: true, s: String(7 * b) },
              { x: 0, y: 7 - b, w: 7, h: b, fill: 'info', dash: true, s: String(7 * b) },
              { x: 7 - b, y: 7 - b, w: b, h: b, fill: 'warn', s: String(b * b) },
            ],
            [
              { at: [(7 - b) / 2, -0.45], s: String(7 - b) },
              { at: [7 - b / 2, -0.45], s: String(b), tone: 'info' },
              { at: [-0.45, 3.5], s: '7' },
            ],
          ),
        caption: (b) => `$(7 - ${b})^2 = 49 - 2 \\cdot ${7 * b} + ${b * b} = ${(7 - b) ** 2}$`,
      },
      rule: '$(a - b)^2 = a^2 - 2ab + b^2$. Son terim $b^2$ her zaman artıdır.',
    },
    {
      k: 'quiz',
      text: '$(x - 4)^2$ ifadesi hangisine eşittir?',
      options: ['$x^2 - 16$', '$x^2 - 8x - 16$', '$x^2 + 8x + 16$', '$x^2 - 8x + 16$'],
      answer: 3,
      why: '$a = x$, $b = 4$: $x^2 - 2 \\cdot x \\cdot 4 + 4^2 = x^2 - 8x + 16$. Son terim $(-4)^2 = +16$ olur.',
    },
    {
      k: 'example',
      text: '$(2x + 5)^2$ ifadesini aç.',
      viz: area(
        [
          { x: 0, y: 0, w: 4, h: 4, fill: 'ok', s: '4x²' },
          { x: 4, y: 0, w: 2.5, h: 4, fill: 'info', s: '10x' },
          { x: 0, y: 4, w: 4, h: 2.5, fill: 'info', s: '10x' },
          { x: 4, y: 4, w: 2.5, h: 2.5, fill: 'warn', s: '25' },
        ],
        [
          { at: [2, -0.45], s: '2x' },
          { at: [5.25, -0.45], s: '5' },
          { at: [-0.5, 2], s: '2x' },
          { at: [-0.45, 5.25], s: '5' },
        ],
        'Şekil ölçekli değildir.',
      ),
      lines: ['Burada $a = 2x$ ve $b = 5$.', '$a^2 = (2x)^2 = 4x^2$', '$2ab = 2 \\cdot 2x \\cdot 5 = 20x$', '$b^2 = 25$', '$(2x + 5)^2 = 4x^2 + 20x + 25$'],
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '820 dolayı',
      who: 'el-Hârizmî',
      text: 'Hârizmî ikinci derece denklemleri kare ve dikdörtgen alanlarıyla çözdü. $x^2 + 10x = 39$ için $x$ kenarlı kareye $2{,}5 \\cdot x$ boyutlu dört dikdörtgen ekledi.\n\nKöşeleri dört küçük kareyle tamamlayınca $(x + 5)^2 = 64$ buldu: $x = 3$.',
      viz: area(
        [
          { x: 2.5, y: 2.5, w: 3, h: 3, fill: 'ok', s: 'x²' },
          { x: 2.5, y: 0, w: 3, h: 2.5, fill: 'info', s: '2,5x' },
          { x: 2.5, y: 5.5, w: 3, h: 2.5, fill: 'info', s: '2,5x' },
          { x: 0, y: 2.5, w: 2.5, h: 3, fill: 'info', s: '2,5x' },
          { x: 5.5, y: 2.5, w: 2.5, h: 3, fill: 'info', s: '2,5x' },
          { x: 0, y: 0, w: 8, h: 8, tone: 'warn', dash: true },
        ],
        [],
        'Köşeler: 4 · 6,25 = 25. Kare: 39 + 25 = 64 = 8²',
      ),
    },
    {
      k: 'explain',
      text: 'Büyük sayıların karesini yuvarlak sayıdan yararlanarak hesapla:\n\n$$51^2 = (50 + 1)^2 = 2500 + 100 + 1 = 2601$$\n\n$$49^2 = (50 - 1)^2 = 2500 - 100 + 1 = 2401$$',
      viz: area(
        [
          { x: 0, y: 0, w: 5, h: 5, fill: 'ok', s: '2500' },
          { x: 5, y: 0, w: 1, h: 5, fill: 'info', s: '50' },
          { x: 0, y: 5, w: 5, h: 1, fill: 'info', s: '50' },
          { x: 5, y: 5, w: 1, h: 1, fill: 'warn', s: '1' },
        ],
        [
          { at: [2.5, -0.4], s: '50' },
          { at: [5.5, -0.4], s: '1' },
          { at: [-0.5, 2.5], s: '50' },
          { at: [-0.4, 5.5], s: '1' },
        ],
        'Şekil ölçekli değildir.',
      ),
      rule: 'Yuvarlak sayıya yakın sayının karesi: $(50 \\pm 1)^2 = 2500 \\pm 100 + 1$.',
    },
    {
      k: 'input',
      text: '$52^2$ kaçtır?',
      answer: 2704,
      hints: ['$52 = 50 + 2$ yaz.', '$50^2 + 2 \\cdot 50 \\cdot 2 + 2^2$ hesapla.'],
      solution: '$(50 + 2)^2 = 2500 + 200 + 4 = 2704$.',
      viz: area(
        [
          { x: 0, y: 0, w: 5, h: 5, fill: 'ok', s: '2500' },
          { x: 5, y: 0, w: 1.4, h: 5, fill: 'info', s: '?' },
          { x: 0, y: 5, w: 5, h: 1.4, fill: 'info', s: '?' },
          { x: 5, y: 5, w: 1.4, h: 1.4, fill: 'warn', s: '?' },
        ],
        [
          { at: [2.5, -0.4], s: '50' },
          { at: [5.7, -0.4], s: '2' },
          { at: [-0.5, 2.5], s: '50' },
          { at: [-0.4, 5.7], s: '2' },
        ],
        'Şekil ölçekli değildir.',
      ),
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$(a + b)^2$, $a^2 + b^2$ değildir. Ortadaki $2ab$ eksik kalır.\n\nSayıyla dene: $(3 + 4)^2 = 49$ ama $3^2 + 4^2 = 25$. Aradaki $24$, tam olarak $2 \\cdot 3 \\cdot 4$. Tahtada kırmızı iki dikdörtgen eksik kalan $2ab$.',
      viz: {
        t: 'dyn',
        param: { label: 'Kenar $a$', min: 1, max: 8, value: 3 },
        view: (a) => ({
          t: 'grid',
          w: a + 4,
          h: a + 4,
          rects: [
            { x: 0, y: 0, w: a, h: a, tone: 'ok', label: String(a * a) },
            { x: a, y: 0, w: 4, h: a, tone: 'err', label: String(4 * a) },
            { x: 0, y: a, w: a, h: 4, tone: 'err', label: String(4 * a) },
            { x: a, y: a, w: 4, h: 4, tone: 'warn', label: '16' },
          ],
        }),
        caption: (a) => `$(${a} + 4)^2 = ${(a + 4) ** 2}$, $${a}^2 + 4^2 = ${a * a + 16}$. Eksik: $${8 * a}$`,
        play: true,
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bir kare şeklindeki bahçenin kenarı $x$ kadar uzatılırsa alan $(a + x)^2$ olur. Eklenen alan, $2ax + x^2$.\n\nÖzdeşlik, bir kare alanın küçük bir uzamayla ne kadar büyüdüğünü hesaplar. Bu fikir mühendislikte ve fizikte sık geçer.',
      viz: area(
        [
          { x: 0, y: 0, w: 5, h: 5, fill: 'ok', s: 'a²' },
          { x: 5, y: 0, w: 1.6, h: 5, fill: 'info', s: 'ax' },
          { x: 0, y: 5, w: 5, h: 1.6, fill: 'info', s: 'ax' },
          { x: 5, y: 5, w: 1.6, h: 1.6, fill: 'warn', s: 'x²' },
        ],
        [
          { at: [2.5, -0.4], s: 'a' },
          { at: [5.8, -0.4], s: 'x', tone: 'info' },
          { at: [-0.4, 2.5], s: 'a' },
          { at: [-0.4, 5.8], s: 'x', tone: 'info' },
        ],
      ),
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $(a + b)^2 = a^2 + 2ab + b^2$\n- $(a - b)^2 = a^2 - 2ab + b^2$\n- Sayısal hesap: yuvarlak sayıdan ayır, özdeşliği uygula.\n\nKarıştırma: $(a + b)^2$ ile $a^2 + b^2$.',
    },
  ],
  gens: [
    // expand a square
    (r, lv) => {
      let p = 1;
      let q: number;
      let s: number;
      let shown: string;
      if (lv === 1) {
        q = r.int(2, 9);
        s = 1;
        shown = `(x + ${q})^2`;
      } else if (lv === 2) {
        q = r.int(2, 9);
        s = -1;
        shown = `(x - ${q})^2`;
      } else {
        p = r.int(2, 5);
        q = r.int(2, 7);
        s = r.pick([1, -1]);
        shown = `(${p}x ${s > 0 ? '+' : '-'} ${q})^2`;
      }
      const right = poly([p * p, 2 * s * p * q, q * q]);
      const wrong = [poly([p * p, 0, q * q]), poly([p * p, s * p * q, q * q]), poly([p * p, 2 * s * p * q, -q * q]), poly([p, 2 * s * p * q, q * q]), poly([p * p, -2 * s * p * q, q * q])];
      return mcq({
        text: `$${shown}$ ifadesi hangisine eşittir?`,
        right: `$${right}$`,
        wrong: uniq(wrong.map((w) => `$${w}$`), `$${right}$`).slice(0, 4),
        sol: [`$a = ${p === 1 ? 'x' : `${p}x`}$ ve $b = ${q}$. Kural: $a^2 ${s > 0 ? '+' : '-'} 2ab + b^2$`, `$a^2 = ${poly([p * p, 0, 0])}$, $2ab = ${2 * p * q}x$, $b^2 = ${q * q}$`, `$${right}$`],
      });
    },
    // squares of numbers
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(1, 4);
        const plus = r.bool();
        const n = plus ? 50 + k : 50 - k;
        return numQ({
          text: `$${n}^2$ kaçtır?`,
          ans: n * n,
          wrong: [2500 + k * k, plus ? 2500 - 100 * k + k * k : 2500 + 100 * k + k * k, 2500 + (plus ? 1 : -1) * 100 * k, n * 2],
          sol: [`$${n} = 50 ${plus ? '+' : '-'} ${k}$ yaz`, `$50^2 ${plus ? '+' : '-'} 2 \\cdot 50 \\cdot ${k} + ${k}^2 = 2500 ${plus ? '+' : '-'} ${100 * k} + ${k * k}$`, `$${n * n}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(1, 6);
        const plus = r.bool();
        const n = plus ? 100 + k : 100 - k;
        return numQ({
          text: `$${n}^2$ kaçtır?`,
          ans: n * n,
          wrong: [10000 + k * k, plus ? 10000 - 200 * k + k * k : 10000 + 200 * k + k * k, 10000 + (plus ? 1 : -1) * 200 * k],
          sol: [`$${n} = 100 ${plus ? '+' : '-'} ${k}$ yaz`, `$100^2 ${plus ? '+' : '-'} 2 \\cdot 100 \\cdot ${k} + ${k}^2 = 10\\,000 ${plus ? '+' : '-'} ${200 * k} + ${k * k}$`, `$${tex(n * n)}$`],
        });
      }
      const a = r.int(1, 9);
      const b = r.int(2, 9);
      const s = a + b;
      const prod = a * b;
      return numQ({
        text: `$x + y = ${s}$ ve $x \\cdot y = ${prod}$ ise $x^2 + y^2$ kaçtır?`,
        ans: s * s - 2 * prod,
        wrong: [s * s, s * s + 2 * prod, s * s - prod, s * s - 4 * prod],
        sol: [`$(x + y)^2 = x^2 + 2xy + y^2$ olduğundan $x^2 + y^2 = (x + y)^2 - 2xy$`, `$${s}^2 - 2 \\cdot ${prod} = ${s * s} - ${2 * prod}$`, `$${s * s - 2 * prod}$`],
      });
    },
    // recognise a perfect square
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 9);
        return numQ({
          text: `$x^2 + kx + ${a * a}$ ifadesi bir tam karedir ve $k > 0$ ise $k$ kaçtır?`,
          ans: 2 * a,
          wrong: [a, a * a, 4 * a, a + a * a],
          sol: [`$${a * a} = ${a}^2$ olduğundan $(x + ${a})^2$ olmalı`, `$(x + ${a})^2 = x^2 + ${2 * a}x + ${a * a}$`, `$k = ${2 * a}$`],
        });
      }
      if (lv === 2) {
        const p = r.int(2, 5);
        const q = r.int(2, 7);
        return numQ({
          text: `$${p * p}x^2 + kx + ${q * q}$ ifadesi bir tam karedir ve $k > 0$ ise $k$ kaçtır?`,
          ans: 2 * p * q,
          wrong: [p * q, p * p * q * q, 2 * (p + q), p + q],
          sol: [`$${p * p}x^2 = (${p}x)^2$ ve $${q * q} = ${q}^2$`, `$(${p}x + ${q})^2$ açılımında $2ab = 2 \\cdot ${p}x \\cdot ${q} = ${2 * p * q}x$`, `$k = ${2 * p * q}$`],
        });
      }
      const k = r.int(3, 8);
      return numQ({
        text: `$x + \\dfrac{1}{x} = ${k}$ ise $x^2 + \\dfrac{1}{x^2}$ kaçtır?`,
        ans: k * k - 2,
        wrong: [k * k, k * k + 2, 2 * k, k - 2],
        sol: [`Her iki tarafın karesini al: $\\left(x + \\frac{1}{x}\\right)^2 = ${k * k}$`, `Açılım: $x^2 + 2 \\cdot x \\cdot \\frac{1}{x} + \\frac{1}{x^2} = x^2 + 2 + \\frac{1}{x^2}$`, `$x^2 + \\frac{1}{x^2} = ${k * k} - 2 = ${k * k - 2}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- İki kare farkı
const ikiKareFarki: Lesson = {
  id: 'ort-iki-kare-farki',
  goal: '$a^2 - b^2 = (a - b)(a + b)$ özdeşliğini şekille açıklayabilir ve ifadelerde ve sayısal hesapta kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Kenarı $5$ olan kare bir levhanın köşesinden kenarı $2$ olan küçük bir kare kesiliyor. Kalan parçanın alanı $25 - 4 = 21$.\n\nBu L biçimli parçayı kesip yeniden yerleştirirsen sade bir dikdörtgen çıkar.',
      viz: {
        t: 'grid',
        w: 5,
        h: 5,
        rects: [
          { x: 0, y: 0, w: 5, h: 3, tone: 'ok', label: '15' },
          { x: 0, y: 3, w: 3, h: 2, tone: 'info', label: '6' },
        ],
        note: 'Sağ üst köşedeki 2 × 2 kare kesildi.',
      },
    },
    {
      k: 'explain',
      text: 'Üstteki $3 \\times 2$ parçayı döndürüp sağa koy. Elde edilen dikdörtgenin eni $5 - 2 = 3$, boyu $5 + 2 = 7$. Alan $3 \\cdot 7 = 21$.\n\n$b$ değerini sürgüyle değiştir ($a = 5$).',
      viz: {
        t: 'dyn',
        param: { label: 'Kesilen kenar b', min: 1, max: 4, value: 2 },
        view: (v) => ({
          t: 'grid',
          w: 5 + v,
          h: 5 - v,
          rects: [
            { x: 0, y: 0, w: 5, h: 5 - v, tone: 'ok', label: String(5 * (5 - v)) },
            { x: 5, y: 0, w: v, h: 5 - v, tone: 'info', label: String(v * (5 - v)) },
          ],
        }),
        caption: (v) => `$25 - ${v * v} = ${25 - v * v}$ ve $(5 - ${v})(5 + ${v}) = ${(5 - v) * (5 + v)}$`,
      },
      rule: '$a^2 - b^2 = (a - b)(a + b)$',
    },
    {
      k: 'quiz',
      text: '$x^2 - 9$ ifadesinin çarpanlarına ayrılmış hâli hangisidir?',
      options: ['$(x - 3)^2$', '$(x - 9)(x + 1)$', '$(x - 3)(x + 3)$', '$(x + 3)^2$'],
      answer: 2,
      why: '$x^2 - 3^2 = (x - 3)(x + 3)$. İlk ve son seçenek tam karedir; açılımlarında ortada $\\pm 6x$ vardır.',
      viz: lShape(
        6,
        3,
        [
          { at: [4.5, 4.5], s: '9', tone: 'err' },
          { at: [1.5, 1.5], s: 'x² − 9' },
          { at: [3, -0.4], s: 'x' },
          { at: [-0.4, 3], s: 'x' },
          { at: [4.5, 6.4], s: '3', tone: 'err' },
          { at: [6.4, 4.5], s: '3', tone: 'err' },
        ],
        'Şekil ölçekli değildir.',
      ),
    },
    {
      k: 'explain',
      text: 'Şekilsiz doğrulama: dağılma özelliğiyle aç.\n\n$$(a - b)(a + b) = a^2 + ab - ba - b^2$$\n\n$$= a^2 - b^2$$\n\n$ab$ ve $-ba$ birbirini götürür. Ortada terim kalmaz.',
      viz: {
        t: 'table',
        head: ['$\\times$', '$a$', '$+b$'],
        rows: [
          ['$a$', { s: '$a^2$', tone: 'ok' }, { s: '$+ab$', tone: 'err' }],
          ['$-b$', { s: '$-ab$', tone: 'err' }, { s: '$-b^2$', tone: 'warn' }],
        ],
      },
    },
    {
      k: 'example',
      text: '$49 \\cdot 51$ işlemini zihinden yap.',
      viz: {
        t: 'numline',
        min: 46,
        max: 54,
        marks: [
          { x: 49, label: '49', tone: 'info' },
          { x: 50, label: '50', tone: 'acc' },
          { x: 51, label: '51', tone: 'info' },
        ],
        jumps: [
          { from: 50, to: 49, label: '−1' },
          { from: 50, to: 51, label: '+1' },
        ],
      },
      lines: ['İki sayı $50$\'nin $1$ altında ve $1$ üstünde.', '$49 = 50 - 1$ ve $51 = 50 + 1$', '$(50 - 1)(50 + 1) = 50^2 - 1^2$', '$2500 - 1 = 2499$'],
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1643 dolayı',
      who: 'Pierre de Fermat',
      text: 'Fermat, büyük bir sayıyı çarpanlarına ayırmak için onu iki karenin farkı olarak yazmayı denedi: $N = a^2 - b^2 = (a - b)(a + b)$.\n\nÖrnek: $2021 = 45^2 - 2^2 = 43 \\cdot 47$.',
      viz: {
        t: 'table',
        head: ['$a$', '$a^2$', '$a^2 - 2021$'],
        rows: [
          ['$44$', '$1936$', { s: '$-85$', tone: 'err' }],
          ['$45$', '$2025$', { s: '$4 = 2^2$', tone: 'ok' }],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Özdeşlik kareköklü sayılarda da çalışır. Kök işareti, içindeki sayının karesini verir: $(\\sqrt{5})^2 = 5$.\n\n$$(\\sqrt{5} - \\sqrt{2})(\\sqrt{5} + \\sqrt{2}) = 5 - 2 = 3$$\n\nKökler yok olur. Paydadaki kökü atmak için bu yol kullanılır.',
      viz: lShape(
        2.236,
        1.414,
        [
          { at: [1.529, 1.529], s: '2', tone: 'err' },
          { at: [1.118, 0.411], s: '5 − 2 = 3' },
          { at: [1.118, -0.2], s: '√5' },
          { at: [-0.22, 1.118], s: '√5' },
          { at: [1.529, 2.436], s: '√2', tone: 'err' },
        ],
        'Kenarı √5 olan karenin alanı 5',
      ),
      rule: '$(\\sqrt{a} - \\sqrt{b})(\\sqrt{a} + \\sqrt{b}) = a - b$',
    },
    {
      k: 'input',
      text: '$103 \\cdot 97$ kaçtır?',
      answer: 9991,
      hints: ['İki sayı $100$\'ün $3$ üstünde ve $3$ altında.', '$(100 + 3)(100 - 3) = 100^2 - 3^2$'],
      solution: '$103 \\cdot 97 = (100 + 3)(100 - 3) = 10\\,000 - 9 = 9991$.',
      viz: {
        t: 'numline',
        min: 95,
        max: 105,
        marks: [
          { x: 97, label: '97', tone: 'info' },
          { x: 100, label: '100', tone: 'acc' },
          { x: 103, label: '103', tone: 'info' },
        ],
        jumps: [
          { from: 100, to: 97, label: '−3' },
          { from: 100, to: 103, label: '+3' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$(a - b)^2$ ile $a^2 - b^2$ aynı değildir. İlkinde ortada $-2ab$ vardır.\n\n$a^2 + b^2$ ise çarpanlarına ayrılmaz. $x^2 + 9$ için çarpım yoktur. Fark olması gerekir. Tahtada $a = 6$ için karşılaştır.',
      viz: {
        t: 'dyn',
        param: { label: '$b$', min: 1, max: 5, value: 2 },
        view: (b) => ({
          t: 'table',
          head: ['İfade', 'Değer'],
          rows: [
            [`$(6 - ${b})^2$`, { s: `$${(6 - b) ** 2}$`, tone: 'err' }],
            [`$6^2 - ${b}^2$`, { s: `$${36 - b * b}$`, tone: 'ok' }],
            [`$(6 - ${b})(6 + ${b})$`, { s: `$${(6 - b) * (6 + b)}$`, tone: 'ok' }],
          ],
        }),
        caption: (b) => `$b = ${b}$: $(a - b)^2 = ${(6 - b) ** 2}$, $a^2 - b^2 = ${36 - b * b}$. Farkları $2ab - 2b^2 = ${36 - b * b - (6 - b) ** 2}$.`,
      },
    },
    {
      k: 'quiz',
      text: '$(3x - 5)(3x + 5)$ ifadesi hangisine eşittir?',
      options: ['$9x^2 - 25$', '$9x^2 + 25$', '$9x^2 - 30x + 25$', '$3x^2 - 25$'],
      answer: 0,
      why: '$a = 3x$, $b = 5$. $a^2 - b^2 = 9x^2 - 25$. $3x^2$ yanıtı $(3x)^2$ yerine $3x^2$ yazmaktan gelir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'İç içe iki karenin arasındaki çerçevenin alanı, kenarların karelerinin farkıdır: resim çerçevesi, halı kenarlığı, fayans bordürü.\n\nHızlı çarpma: $48 \\cdot 52 = 50^2 - 2^2 = 2496$.',
      viz: {
        t: 'dyn',
        param: { label: 'İç kenar $b$', min: 1, max: 9, value: 6 },
        view: (b) => {
          const m = (10 - b) / 2;
          return area([
            { x: 0, y: 0, w: 10, h: m, fill: 'ok' },
            { x: 0, y: 10 - m, w: 10, h: m, fill: 'ok' },
            { x: 0, y: m, w: m, h: b, fill: 'ok' },
            { x: 10 - m, y: m, w: m, h: b, fill: 'ok' },
            { x: m, y: m, w: b, h: b, tone: 'dim', dash: true, s: `${b}²` },
          ], [{ at: [5, -0.5], s: '10' }]);
        },
        caption: (b) => `Çerçeve: $10^2 - ${b}^2 = ${100 - b * b} = (10 - ${b})(10 + ${b})$`,
        play: true,
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $a^2 - b^2 = (a - b)(a + b)$\n- Ortadaki terimler birbirini götürür.\n- Sayılar bir ortalamanın eşit uzaklığındaysa çarpım, kare farkı olur.\n\nKarıştırma: $(a - b)^2$ ile $a^2 - b^2$.',
    },
  ],
  gens: [
    // factor a difference of squares
    (r, lv) => {
      let expr: string;
      let right: string;
      let wrong: string[];
      let sol: string[];
      if (lv === 1) {
        const n = r.int(2, 12);
        expr = poly([1, 0, -n * n]);
        right = `(x - ${n})(x + ${n})`;
        wrong = [`(x - ${n})^2`, `(x + ${n})^2`, `(x - ${n * n})(x + 1)`, `(x - ${n})(x - ${n})`.replace('(x - ' + n + ')(x - ' + n + ')', `(x + ${n * n})(x - 1)`)];
        sol = [`$${n * n} = ${n}^2$ olduğundan $x^2 - ${n}^2$`, `$(x - ${n})(x + ${n})$`];
      } else if (lv === 2) {
        const p = r.int(2, 6);
        const q = r.int(2, 9);
        expr = poly([p * p, 0, -q * q]);
        right = `(${p}x - ${q})(${p}x + ${q})`;
        wrong = [`(${p}x - ${q})^2`, `(${p * p}x - ${q})(${p * p}x + ${q})`, `(${p}x - ${q * q})(${p}x + 1)`, `(${p}x + ${q})^2`];
        sol = [`$${p * p}x^2 = (${p}x)^2$ ve $${q * q} = ${q}^2$`, `$(${p}x - ${q})(${p}x + ${q})$`];
      } else {
        const k = r.int(2, 5);
        const n = r.int(2, 8);
        expr = poly([k, 0, -k * n * n]);
        right = `${k}(x - ${n})(x + ${n})`;
        wrong = [`${k}(x - ${n})^2`, `(${k}x - ${n})(${k}x + ${n})`, `${k}(x - ${n * n})(x + 1)`, `(x - ${n})(x + ${k * n})`];
        sol = [`Önce ortak çarpan: $${k}(x^2 - ${n * n})$`, `$x^2 - ${n}^2 = (x - ${n})(x + ${n})$`, `$${right}$`];
      }
      return mcq({
        text: `$${expr}$ ifadesinin çarpanlarına ayrılmış hâli hangisidir?`,
        right: `$${right}$`,
        wrong: uniq(wrong.map((w) => `$${w}$`), `$${right}$`),
        sol,
      });
    },
    // numeric use
    (r, lv) => {
      if (lv === 1) {
        const n = r.pick([20, 30, 40, 50, 60, 70, 80, 90, 100]);
        return numQ({
          text: `$${n - 1} \\cdot ${n + 1}$ işleminin sonucu kaçtır?`,
          ans: n * n - 1,
          wrong: [n * n, n * n + 1, n * n - 2, (n - 1) * (n + 1) + 2 * n],
          sol: [`$(${n} - 1)(${n} + 1) = ${n}^2 - 1^2$`, `$${tex(n * n)} - 1 = ${tex(n * n - 1)}$`],
        });
      }
      if (lv === 2) {
        const n = r.pick([50, 100, 200]);
        const k = r.int(2, 9);
        return numQ({
          text: `$${n - k} \\cdot ${n + k}$ işleminin sonucu kaçtır?`,
          ans: n * n - k * k,
          wrong: [n * n + k * k, n * n, n * n - 2 * k, n * n - k],
          sol: [`$(${n} - ${k})(${n} + ${k}) = ${n}^2 - ${k}^2$`, `$${tex(n * n)} - ${k * k} = ${tex(n * n - k * k)}$`],
        });
      }
      const a = r.int(300, 700);
      const s = r.pick([500, 1000]);
      const b = s - a;
      return numQ({
        text: `$\\dfrac{${a}^2 - ${b}^2}{${a} - ${b}}$ işleminin sonucu kaçtır?`,
        ans: s,
        wrong: [a - b, s + 1, s - 1, 2 * s],
        sol: [`Pay: $${a}^2 - ${b}^2 = (${a} - ${b})(${a} + ${b})$`, `$(${a} - ${b})$ sadeleşir. Geriye $${a} + ${b}$ kalır.`, `$${a} + ${b} = ${s}$`],
      });
    },
    // roots and unknowns
    (r, lv) => {
      if (lv === 1) {
        const b = r.int(2, 6);
        const a = r.int(b + 1, 12);
        return numQ({
          text: `$(\\sqrt{${a}} - \\sqrt{${b}})(\\sqrt{${a}} + \\sqrt{${b}})$ işleminin sonucu kaçtır?`,
          ans: a - b,
          wrong: [a + b, a * b, a - b + 1, Math.sqrt(a * b) | 0],
          sol: [`$(\\sqrt{a} - \\sqrt{b})(\\sqrt{a} + \\sqrt{b}) = a - b$`, `$${a} - ${b} = ${a - b}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 20);
        const k = r.int(1, 6);
        return numQ({
          text: `$(\\sqrt{${a}} - ${k})(\\sqrt{${a}} + ${k})$ işleminin sonucu kaçtır?`,
          ans: a - k * k,
          wrong: [a + k * k, a - k, a * k, a - 2 * k],
          sol: [`$(\\sqrt{${a}})^2 - ${k}^2$`, `$${a} - ${k * k} = ${a - k * k}$`],
        });
      }
      const d = r.int(2, 6);
      const s = r.int(d + 2, 14);
      return numQ({
        text: `$x^2 - y^2 = ${d * s}$ ve $x - y = ${d}$ ise $x + y$ kaçtır?`,
        ans: s,
        wrong: [d * s - d, d * s * d, s - d, s + d],
        sol: [`$x^2 - y^2 = (x - y)(x + y)$`, `$${d * s} = ${d} \\cdot (x + y)$`, `$x + y = ${d * s} \\div ${d} = ${s}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Çarpanlara ayırma
const carpanlaraAyirma: Lesson = {
  id: 'ort-carpanlara-ayirma',
  goal: 'Bir ifadeyi ortak çarpanla, özdeşliklerle ve $x^2 + bx + c$ yöntemiyle çarpanlarına ayırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Dağılmada $(x + 2)(x + 3)$ ifadesini $x^2 + 5x + 6$ biçimine açtın. Şimdi tersini yap: $12 = 3 \\cdot 4$ yazmak gibi, $x^2 + 5x + 6$ ifadesini çarpım olarak yaz.\n\nBuna **çarpanlara ayırma** denir.',
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: 1, max: 8, value: 4 },
        view: (v) => ({
          t: 'grid',
          w: v + 3,
          h: v + 2,
          rects: [
            { x: 0, y: 0, w: v, h: v, tone: 'ok', label: 'x²' },
            { x: v, y: 0, w: 3, h: v, tone: 'info', label: '3x' },
            { x: 0, y: v, w: v, h: 2, tone: 'info', label: '2x' },
            { x: v, y: v, w: 3, h: 2, tone: 'warn', label: '6' },
          ],
        }),
        caption: (v) => `$x = ${v}$: $${v * v} + ${5 * v} + 6 = ${v * v + 5 * v + 6} = (${v} + 2)(${v} + 3)$`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'İlk yöntem ortak çarpan: tüm terimleri bölen **en büyük** ifadeyi bul ve dışarı al.\n\n$$12x^2 - 8x = 4x(3x - 2)$$\n\n$4$ ve $x$, her iki terimde de var. Doğrulama: $4x \\cdot 3x = 12x^2$ ve $4x \\cdot (-2) = -8x$.',
      viz: {
        t: 'table',
        head: ['$\\times$', '$3x$', '$-2$'],
        rows: [['$4x$', { s: '$12x^2$', tone: 'ok' }, { s: '$-8x$', tone: 'info' }]],
      },
      rule: 'Önce ortak çarpanı bul ve parantez dışına al. Dağıtarak doğrula.',
    },
    {
      k: 'quiz',
      text: '$8x + 12$ ifadesinin en büyük ortak çarpanı parantezine alınmış hâli hangisidir?',
      options: ['$4(2x + 12)$', '$4(2x + 3)$', '$8(x + 12)$', '$4(x + 3)$'],
      answer: 1,
      why: '$8$ ve $12$ sayısının en büyük ortak böleni $4$. $4(2x + 3) = 8x + 12$. Diğerleri dağıtınca ilk ifadeyi vermez.',
      viz: {
        t: 'table',
        head: ['$\\times$', '?', '?'],
        rows: [['?', { s: '$8x$', tone: 'ok' }, { s: '$12$', tone: 'info' }]],
      },
    },
    {
      k: 'explain',
      text: 'İkinci yöntem özdeşlikler:\n\n- $a^2 - b^2 = (a - b)(a + b)$\n- $a^2 + 2ab + b^2 = (a + b)^2$\n- $a^2 - 2ab + b^2 = (a - b)^2$\n\nÖnce ortak çarpana bak, sonra özdeşlik ara.',
      viz: {
        t: 'table',
        head: ['Örnek', 'Çarpanlar'],
        rows: [
          ['$x^2 - 9$', { s: '$(x - 3)(x + 3)$', tone: 'ok' }],
          ['$x^2 + 6x + 9$', { s: '$(x + 3)^2$', tone: 'info' }],
          ['$x^2 - 6x + 9$', { s: '$(x - 3)^2$', tone: 'vio' }],
        ],
      },
      rule: 'Önce ortak çarpan, sonra özdeşlik: kare farkı ve tam kare.',
    },
    {
      k: 'example',
      text: '$2x^2 - 18$ ifadesini çarpanlarına ayır.',
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: 0, max: 8, value: 5 },
        view: (v) => ({
          t: 'table',
          head: ['$x$', '$2x^2 - 18$', '$2(x - 3)(x + 3)$'],
          rows: [[`$${v}$`, { s: `$${2 * v * v - 18}$`, tone: 'ok' }, { s: `$${2 * (v - 3) * (v + 3)}$`, tone: 'ok' }]],
        }),
        caption: (v) => `$x = ${v}$ için iki ifade de $${2 * v * v - 18}$ verir.`,
        play: true,
      },
      lines: ['İki terim de $2$\'ye bölünür: $2(x^2 - 9)$', '$x^2 - 9 = x^2 - 3^2$ bir kare farkıdır', '$x^2 - 9 = (x - 3)(x + 3)$', '$2x^2 - 18 = 2(x - 3)(x + 3)$'],
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1591',
      who: 'François Viète',
      text: 'Viète, bilinmeyenler için de bilinen sayılar için de harf kullandı. Kökler ile katsayılar arasındaki bağıntılar da onun adını taşır.\n\nBu derste kullanacağın "toplamı $b$, çarpımı $c$" kuralı bu bağıntıların en basit hâlidir.',
    },
    {
      k: 'explain',
      text: '$(x + p)(x + q)$ ifadesini aç: $x^2 + (p + q)x + pq$. Ortadaki katsayı $p + q$, sondaki sayı $pq$.\n\nTersini yap: $x^2 + bx + c$ için **çarpımı $c$, toplamı $b$** olan iki sayı bul. Örnek: $x^2 + 5x + 6$. Çarpımı $6$ olanlar: $(1, 6)$ ve $(2, 3)$. Toplamı $5$ olan $(2, 3)$.',
      viz: {
        t: 'table',
        head: ['Çarpımı 6 olan çift', 'Toplamı'],
        rows: [
          ['$1$ ve $6$', '$7$'],
          ['$2$ ve $3$', '$5$'],
        ],
      },
      rule: '$x^2 + bx + c = (x + p)(x + q)$: $p \\cdot q = c$ ve $p + q = b$.',
    },
    {
      k: 'quiz',
      text: '$x^2 + 7x + 12$ ifadesi hangisine eşittir?',
      viz: {
        t: 'table',
        head: ['Çarpımı $12$ olan çift', 'Toplamı'],
        rows: [
          ['$1$ ve $12$', '?'],
          ['$2$ ve $6$', '?'],
          ['$3$ ve $4$', '?'],
        ],
      },
      options: ['$(x + 2)(x + 6)$', '$(x + 3)(x + 4)$', '$(x + 1)(x + 12)$', '$(x - 3)(x - 4)$'],
      answer: 1,
      why: 'Çarpımı $12$, toplamı $7$ olan sayılar $3$ ve $4$. $(x + 2)(x + 6)$ toplamı $8$ verir. $(x - 3)(x - 4)$ ortada $-7x$ verir.',
    },
    {
      k: 'example',
      text: '$x^2 - x - 12$ ifadesini çarpanlarına ayır.',
      viz: {
        t: 'table',
        head: ['Çarpımı $-12$ olan çift', 'Toplamı'],
        rows: [
          ['$2$ ve $-6$', '$-4$'],
          ['$-2$ ve $6$', '$4$'],
          ['$3$ ve $-4$', { s: '$-1$', tone: 'ok' }],
          ['$-3$ ve $4$', '$1$'],
        ],
      },
      lines: ['Çarpımı $-12$ olmalı. Çarpım negatifse iki sayının işareti farklıdır.', 'Toplamı $-1$ olmalı. Büyük olan negatif olmalı.', '$-4$ ve $3$: çarpımı $-12$, toplamı $-1$', '$x^2 - x - 12 = (x - 4)(x + 3)$', 'Kontrol: $x^2 + 3x - 4x - 12 = x^2 - x - 12$'],
    },
    {
      k: 'input',
      text: '$x^2 + 9x + 20 = (x + m)(x + n)$ ve $m < n$ ise $n$ kaçtır?',
      answer: 5,
      hints: ['Çarpımı $20$, toplamı $9$ olan iki sayı ara.', '$4$ ve $5$ çarpımı $20$ yapar. Toplamı kaç?'],
      solution: '$4 \\cdot 5 = 20$ ve $4 + 5 = 9$. Yani $m = 4$ ve $n = 5$.',
      viz: area(
        [
          { x: 0, y: 0, w: 4, h: 4, fill: 'ok', s: 'x²' },
          { x: 4, y: 0, w: 2.5, h: 4, fill: 'info', s: 'nx' },
          { x: 0, y: 4, w: 4, h: 2, fill: 'info', s: 'mx' },
          { x: 4, y: 4, w: 2.5, h: 2, fill: 'warn', s: '20' },
        ],
        [
          { at: [2, -0.45], s: 'x' },
          { at: [5.25, -0.45], s: 'n', tone: 'warn' },
          { at: [-0.45, 2], s: 'x' },
          { at: [-0.45, 5], s: 'm', tone: 'warn' },
          { at: [3.25, 6.5], s: 'mx + nx = 9x', tone: 'info' },
        ],
        'Şekil ölçekli değildir.',
      ),
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Sırayı bozma: önce **ortak çarpan**. $3x^2 + 15x + 18$ ifadesinde $3$ dışarı çıkar: $3(x^2 + 5x + 6) = 3(x + 2)(x + 3)$.\n\nSonuçta her zaman dağıtıp kontrol et. $x^2 + 9$ gibi artı işaretli kare toplamı çarpanlara ayrılmaz.',
      viz: {
        t: 'table',
        head: ['$x$', '$3x^2 + 15x + 18$', '$3(x + 2)(x + 3)$'],
        rows: [
          ['$0$', '$18$', '$3 \\cdot 2 \\cdot 3 = 18$'],
          ['$1$', '$36$', '$3 \\cdot 3 \\cdot 4 = 36$'],
          ['$2$', '$60$', '$3 \\cdot 4 \\cdot 5 = 60$'],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Denklem çözümü: $x^2 + 5x + 6 = 0$ ise $(x + 2)(x + 3) = 0$. İki sayının çarpımı $0$ ise biri $0$ olmalıdır: $x = -2$ veya $x = -3$.\n\nKesir sadeleştirme: $\\dfrac{x^2 - 9}{x - 3} = x + 3$. Alan problemlerinde de kenarlar çarpanlardan çıkar.',
      viz: {
        t: 'plot',
        x: [-5.5, 0.5],
        y: [-1, 7],
        fns: [{ f: (x) => x * x + 5 * x + 6, label: 'y = x² + 5x + 6', tone: 'acc' }],
        pts: [
          { x: -3, y: 0, label: '−3', tone: 'warn' },
          { x: -2, y: 0, label: '−2', tone: 'warn' },
        ],
        legend: 'tr',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Önce ortak çarpanı dışarı al.\n- Sonra özdeşliklere bak: kare farkı, tam kare.\n- $x^2 + bx + c$: çarpımı $c$, toplamı $b$ olan iki sayı bul.\n\nKarıştırma: $x^2 + 9$ çarpanlarına ayrılmaz; $x^2 - 9$ ayrılır.',
    },
  ],
  gens: [
    // common factor
    (r, lv) => {
      let g: number;
      let coefs: number[];
      let inner: number[];
      let outer: string;
      let wrong: string[];
      if (lv === 1) {
        g = r.int(2, 6);
        let p = r.int(2, 5);
        let q = r.int(2, 7);
        while (gcd(p, q) !== 1) q = r.int(2, 7);
        inner = [p, q];
        coefs = [g * p, g * q];
        outer = `${g}(${poly(inner)})`;
        wrong = [`${g}(${poly([p, g * q])})`, `${g}(${poly([g * p, q])})`, `${g}(${poly([p, -q])})`, `${p}(${poly([g * 1, q])})`];
        p = 0;
      } else if (lv === 2) {
        g = r.int(2, 6);
        const p = r.int(1, 5);
        let q = r.int(2, 7);
        while (gcd(p, q) !== 1) q = r.int(2, 7);
        inner = [p, q];
        coefs = [g * p, g * q, 0];
        outer = `${g}x(${poly(inner)})`;
        wrong = [`${g}x(${poly([p, g * q])})`, `${g}x(${poly([g * p, q])})`, `${g}x(${poly([p, -q])})`, `${g}(${poly([p, q])})`];
      } else {
        g = r.int(2, 5);
        const p = r.int(2, 5);
        const q = r.int(2, 6);
        const s = 1;
        inner = [p, -q, s];
        coefs = [g * p, -g * q, g * s];
        outer = `${g}(${poly(inner)})`;
        wrong = [`${g}(${poly([p, -q, g * s])})`, `${g}(${poly([p, q, s])})`, `${g}(${poly([g * p, -q, s])})`, `(${poly([p, -q, s])})`];
      }
      const expr = poly(coefs);
      return mcq({
        text: `$${expr}$ ifadesinin ortak çarpanı en büyük biçimde dışarı alınmış hâli hangisidir?`,
        right: `$${outer}$`,
        wrong: uniq(wrong.map((w) => `$${w}$`), `$${outer}$`),
        sol: [`Terimlerin en büyük ortak çarpanı: $${lv === 2 ? `${g}x` : g}$`, `Her terimi buna böl: $${outer}$`, `Doğrula: dağıtınca $${expr}$ çıkar.`],
      });
    },
    // trinomial x^2 + bx + c
    (r, lv) => {
      let m: number;
      let n: number;
      let k = 1;
      if (lv === 1) {
        m = r.int(1, 9);
        n = r.int(1, 9);
      } else if (lv === 2) {
        m = r.int(1, 9);
        n = -r.int(1, 9);
        if (m === -n) m += 1;
      } else {
        m = -r.int(1, 9);
        n = -r.int(1, 9);
        k = r.int(2, 4);
        if (m === n) n -= 1;
      }
      const key = (a: number, b: number) => [a, b].sort((x, y) => x - y).join(',');
      const right = `${k > 1 ? k : ''}${fac(m)}${fac(n)}`;
      const cands: [number, number][] = [
        [-m, -n],
        [m, -n],
        [-m, n],
        [m + 1, n - 1],
        [m, n + 1],
      ];
      const wrong = cands.filter(([a, b]) => key(a, b) !== key(m, n)).map(([a, b]) => `${k > 1 ? k : ''}${fac(a)}${fac(b)}`);
      const expr = poly([k, k * (m + n), k * m * n]);
      return mcq({
        text: `$${expr}$ ifadesi hangisine eşittir?`,
        right: `$${right}$`,
        wrong: uniq(wrong.map((w) => `$${w}$`), `$${right}$`).slice(0, 4),
        sol: [k > 1 ? `Önce ortak çarpan: $${k}(${poly([1, m + n, m * n])})$` : `Çarpımı $${m * n}$, toplamı $${m + n}$ olan sayıları ara.`, `Bu sayılar $${m}$ ve $${n}$.`, `$${right}$`],
      });
    },
    // use factoring to simplify
    (r, lv) => {
      const k = r.int(10, 30);
      if (lv === 1) {
        const n = r.int(2, 9);
        return numQ({
          text: `$x = ${k}$ için $\\dfrac{x^2 - ${n * n}}{x - ${n}}$ ifadesinin değeri kaçtır?`,
          ans: k + n,
          wrong: [k - n, k * n, k + n * n, k],
          sol: [`Payı çarpanlarına ayır: $x^2 - ${n * n} = (x - ${n})(x + ${n})$`, `$(x - ${n})$ sadeleşir. Geriye $x + ${n}$ kalır.`, `$${k} + ${n} = ${k + n}$`],
        });
      }
      const m = r.int(1, 7);
      const n = lv === 2 ? r.int(1, 7) : -r.int(1, 7);
      return numQ({
        text: `$x = ${k}$ için $\\dfrac{${poly([1, m + n, m * n])}}{x + ${m}}$ ifadesinin değeri kaçtır?`,
        ans: k + n,
        wrong: [k + m, k - n, k + m + n, k * n],
        sol: [`Çarpımı $${m * n}$, toplamı $${m + n}$ olan sayılar: $${m}$ ve $${n}$`, `Pay $= (x + ${m})${fac(n)}$. $(x + ${m})$ sadeleşir.`, `Geriye $x ${n >= 0 ? '+' : '-'} ${Math.abs(n)}$ kalır: $${k + n}$`],
      });
    },
  ],
};

export default [dagilma, tamKare, ikiKareFarki, carpanlaraAyirma] satisfies Lesson[];
