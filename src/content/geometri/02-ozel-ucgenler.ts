// Geometri · Özel üçgenler
import type { Geo, Lesson, Question } from '../types';
import { mcq, numQ } from '../../core/q';
import { sqrtTex, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
type P = [number, number];
const RAD = Math.PI / 180;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
/** a point at distance `len` and direction `deg` (degrees) from `o` */
const pol = (len: number, deg: number, o: P = [0, 0]): P => [r3(o[0] + len * Math.cos(deg * RAD)), r3(o[1] + len * Math.sin(deg * RAD))];
const dist = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const mid = (p: P, q: P): P => [r3((p[0] + q[0]) / 2), r3((p[1] + q[1]) / 2)];
/** the foot of the perpendicular from p to the line xy */
function foot(p: P, x: P, y: P): P {
  const d: P = [y[0] - x[0], y[1] - x[1]];
  const t = ((p[0] - x[0]) * d[0] + (p[1] - x[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
  return [r3(x[0] + t * d[0]), r3(x[1] + t * d[1])];
}
/** m(ABC) in LaTeX */
const m = (s: string) => `m(\\widehat{${s}})`;
/** k√n in LaTeX, simplified: rt(2, 12) = 4\sqrt{3}; rt(3, 1) = 3 */
const rt = (k: number, n: number) => {
  const s = sqrtTex(n);
  if (s === '1') return tex(k);
  if (!s.includes('\\sqrt')) return tex(k * Number(s));
  const [out, inside] = s.split('\\sqrt');
  return `${k * (out ? Number(out) : 1) === 1 ? '' : tex(k * (out ? Number(out) : 1))}\\sqrt${inside}`;
};
/** the same as a plain label: 4√3 */
const rl = (k: number, n: number) => rt(k, n).replace(/\\sqrt\{(\d+)\}/, '√$1');
/** an option with a square root: $4\sqrt{3}$ */
const o = (k: number, n: number) => `$${rt(k, n)}$`;
/** a multiple choice question whose options are k√n values; duplicates and the right value are removed from `wrong` */
function rootQ(q: { text: string; viz?: Geo; ans: [number, number]; wrong: [number, number][]; sol: string[]; unit?: string }): Question {
  const right = o(...q.ans);
  const seen = new Set([right]);
  const wrong: string[] = [];
  const extra: [number, number][] = [
    [q.ans[0] * 2, q.ans[1]],
    [q.ans[0] + 1, q.ans[1]],
    [q.ans[0], q.ans[1] === 3 ? 2 : 3],
    [q.ans[0] * 3, q.ans[1]],
    [q.ans[0] + 2, q.ans[1]],
  ];
  for (const w of [...q.wrong, ...extra]) {
    if (w[0] <= 0 || !Number.isFinite(w[0])) continue;
    const s = o(...w);
    if (seen.has(s)) continue;
    seen.add(s);
    wrong.push(s);
    if (wrong.length === 4) break;
  }
  return mcq({ text: q.text, viz: q.viz, right, wrong, sol: q.sol, unit: q.unit });
}
const isInt = (x: number) => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;

/** all right triangles with whole sides [leg, leg, hypotenuse], legs up to 40 */
const ALL_TRIPLES: [number, number, number][] = [];
for (let a = 3; a <= 40; a++)
  for (let b = a + 1; b <= 40; b++) {
    const c = Math.sqrt(a * a + b * b);
    if (isInt(c)) ALL_TRIPLES.push([a, b, c]);
  }
const BASE: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
];

/** right triangle with the right angle at C(0, 0), B(a, 0), A(0, b); side labels: BC, AC, AB */
function rtri(a: number, b: number, la?: string, lb?: string, lc?: string, note?: string): Geo {
  return {
    t: 'geo',
    pts: { C: [0, 0], B: [a, 0], A: [0, b] },
    polys: ['ABC'],
    segs: [
      { s: 'BC', label: la },
      { s: 'AC', label: lb },
      { s: 'AB', label: lc },
    ].filter((s) => s.label),
    rights: ['BCA'],
    note,
  };
}

// ---------------------------------------------------------------- Dik üçgen ve Pisagor
const dikUcgen: Lesson = {
  id: 'geo-dik-ucgen',
  goal: 'Pisagor teoremini ispatıyla bilir, özel üçlüleri tanır ve hipotenüse ait kenarortayı kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Televizyonlar "55 inç" diye satılır. Bu sayı ekranın eni ya da boyu değil, **köşegenidir**: bir köşeden karşı köşeye uzaklık.\n\nEn ve boy biliniyorsa köşegen ölçmeden hesaplanır. En, boy ve köşegen bir dik üçgen oluşturur.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [16, 0], C: [16, 9], D: [0, 9] }, polys: ['ABCD'], segs: [{ s: 'AB', label: 'en' }, { s: 'BC', label: 'boy' }, { s: 'AC', label: '?', dash: true }], rights: ['ABC'], hide: ['A', 'B', 'C', 'D'] },
    },
    {
      k: 'explain',
      text: 'Bir açısı $90^\\circ$ olan üçgene **dik üçgen** denir. Dik açının karşısındaki kenar **hipotenüstür**. Öbür iki kenar **dik kenarlardır**.\n\nHipotenüs en uzun kenardır: en büyük açı $90^\\circ$ olduğundan en büyük kenar onun karşısındadır.',
      viz: rtri(4, 3, 'a', 'b', 'c'),
      rule: 'Dik üçgende dik açının karşısındaki kenar hipotenüstür ve en uzun kenardır.',
    },
    {
      k: 'explain',
      text: 'Kenarı $a + b$ olan karenin içine dört eş dik üçgen yerleştir. Ortada kenarı $c$ olan bir kare kalır. Alanı iki yoldan yaz:\n\n$$(a + b)^2 = 4 \\cdot \\frac{ab}{2} + c^2$$\n\nAç: $a^2 + 2ab + b^2 = 2ab + c^2$. Sonuç: $a^2 + b^2 = c^2$.',
      viz: { t: 'geo', pts: { K: [0, 0], L: [7, 0], M: [7, 7], N: [0, 7], P: [3, 0], Q: [7, 3], R: [4, 7], S: [0, 4] }, polys: ['KLMN', { p: 'PQRS', fill: 'acc' }], segs: [{ s: 'KP', label: 'a' }, { s: 'PL', label: 'b' }, { s: 'PQ', label: 'c' }], hide: ['K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S'] },
      rule: 'Pisagor teoremi: dik kenarlar a ve b, hipotenüs c ise a² + b² = c² olur.',
    },
    {
      k: 'quiz',
      text: 'Hipotenüsü $17$, bir dik kenarı $8$ olan dik üçgenin öbür dik kenarı kaçtır?',
      viz: rtri(8, 15, '8', '?', '17'),
      options: ['$9$', '$15$', '$25$', '$\\sqrt{353}$'],
      answer: 1,
      why: '$8^2 + x^2 = 17^2$, $x^2 = 289 - 64 = 225$, $x = 15$. $\\sqrt{353}$: hipotenüsün karesine ekleme yapmak. $9$: kenarları çıkarmak.',
    },
    {
      k: 'explain',
      text: 'Kenarları tam sayı olan dik üçgenlere **Pisagor üçlüsü** denir. Hepsini bir kez denetle; sınavda zaman kazandırır.\n\nÜçlüyü $k$ ile çarparsan her kare $k^2$ ile çarpılır; eşitlik bozulmaz. $6, 8, 10$ ve $15, 20, 25$ da üçlüdür.',
      viz: { t: 'table', head: ['Üçlü', 'Denetim', 'Katları'], rows: [['$3, 4, 5$', '$9 + 16 = 25$', '$6, 8, 10$'], ['$5, 12, 13$', '$25 + 144 = 169$', '$10, 24, 26$'], ['$8, 15, 17$', '$64 + 225 = 289$', '$16, 30, 34$'], ['$7, 24, 25$', '$49 + 576 = 625$', '$14, 48, 50$']] },
      rule: 'Pisagor üçlüleri: 3-4-5, 5-12-13, 8-15-17, 7-24-25 ve bunların katları.',
    },
    {
      k: 'example',
      text: 'Hipotenüsü $26$, bir dik kenarı $10$ olan dik üçgenin öbür dik kenarı kaçtır?',
      viz: rtri(10, 24, '10', 'x', '26'),
      lines: ['Ortak böleni ayır: $10 = 2 \\cdot 5$, $26 = 2 \\cdot 13$', '$5$ ve $13$, $5, 12, 13$ üçlüsünden.', 'Üçgen bu üçlünün $2$ katı: $x = 2 \\cdot 12 = 24$', 'Denetle: $10^2 + 24^2 = 100 + 576 = 676 = 26^2$'],
    },
    {
      k: 'explain',
      text: 'Bir köşeyi karşı kenarın orta noktasına birleştiren doğru parçasına **kenarortay** denir.\n\nDik üçgeni bir dikdörtgenin yarısı say. Dikdörtgenin köşegenleri eşittir ve birbirini ortalar. Öyleyse hipotenüsün orta noktası $M$, üç köşeye eşit uzaklıktadır.',
      viz: { t: 'geo', pts: { C: [0, 0], B: [6, 0], A: [0, 4], D: [6, 4], M: [3, 2] }, polys: ['ABC'], segs: [{ s: 'AD', dash: true }, { s: 'BD', dash: true }, { s: 'MC', tick: 1, tone: 'warn' }, { s: 'MA', tick: 1 }, { s: 'MB', tick: 1 }, { s: 'MD', dash: true }], rights: ['BCA'], hide: ['D'] },
      rule: 'Dik üçgende hipotenüse ait kenarortay hipotenüsün yarısıdır.',
    },
    {
      k: 'input',
      text: 'Dik kenarları $9$ ve $12$ olan dik üçgende hipotenüse ait kenarortay kaçtır?',
      viz: { t: 'geo', pts: { C: [0, 0], B: [12, 0], A: [0, 9], M: [6, 4.5] }, polys: ['ABC'], segs: [{ s: 'BC', label: '12' }, { s: 'AC', label: '9' }, { s: 'CM', label: '?', dash: true }], rights: ['BCA'] },
      answer: '7,5',
      hints: ['Önce hipotenüsü bul: $9, 12$ hangi üçlünün katı?', 'Hipotenüs $15$. Kenarortay onun kaçta kaçı?'],
      solution: '$9, 12, 15$ üçlüsü ($3, 4, 5$\'in $3$ katı). Hipotenüs $15$. Kenarortay $15 : 2 = 7,5$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '"Kenarları $3$ ve $4$ olan dik üçgen" denirse üçüncü kenar hep $5$ değildir. $4$ hipotenüs olabilir: öbür kenar $\\sqrt{16 - 9} = \\sqrt{7}$ olur.\n\nÖnce dik açının yerini bul. Hipotenüs, dik açının karşısındaki kenardır.',
      viz: rtri(Math.sqrt(7), 3, '√7', '3', '4'),
    },
    {
      k: 'quiz',
      text: '$ABC$ dik üçgeninde $m(\\widehat{C}) = 90^\\circ$, $|AB| = 10$ ve $|BC| = 6$. $[CM]$ hipotenüse ait kenarortaydır. $|CM| + |AC|$ kaçtır?',
      viz: { t: 'geo', pts: { C: [0, 0], B: [6, 0], A: [0, 8], M: [3, 4] }, polys: ['ABC'], segs: [{ s: 'AB', label: '10' }, { s: 'BC', label: '6' }, { s: 'CM', dash: true }], rights: ['BCA'] },
      options: ['$11$', '$16$', '$18$', '$14$', '$13$'],
      answer: 4,
      why: '$|AC| = \\sqrt{100 - 36} = 8$. $|CM| = 10 : 2 = 5$. Toplam $13$. $11$: $|CM|$ için $|BC|$\'nin yarısını ($3$) almak. $18$: $|CM|$ yerine $|AB|$ almak.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1800 dolayı',
      who: 'Babil',
      text: 'Plimpton 322 adlı kil tablette dik üçgen oluşturan sayı üçlüleri sıralanır. Tablet, Pisagor\'dan yaklaşık 1200 yıl eskidir.\n\nBabilliler bağıntıyı biliyordu. Genel ispatı Yunanlılar verdi; ilk ispat Pisagor\'un (MÖ 530 dolayı) okuluna bağlanır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Ustalar zemine dik köşe kurarken ipi 60, 80 ve 100 cm olarak üçe böler: $3, 4, 5$ üçlüsünün $20$ katı.\n- Telefon ekranının "6,1 inç" ölçüsü köşegendir; en ve boydan Pisagor ile hesaplanır.\n- Haritada iki nokta arası kuş uçuşu uzaklık aynı bağıntıyla bulunur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $a^2 + b^2 = c^2$; $c$ hipotenüs.\n- Üçlüler: $3, 4, 5$ · $5, 12, 13$ · $8, 15, 17$ · $7, 24, 25$ ve katları.\n- Hipotenüse ait kenarortay $= \\frac{c}{2}$.\n\nKarıştırma: hipotenüsü bulurken kareleri **toplarsın**, dik kenarı bulurken **çıkarırsın**.',
    },
  ],
  gens: [
    // sides of a right triangle
    (r, lv) => {
      if (lv === 3) {
        // two right triangles with the same leg AC: D on [BC]
        const legs = new Map<number, [number, number][]>();
        for (const [x, y, z] of ALL_TRIPLES)
          for (const [l, o2] of [
            [x, y],
            [y, x],
          ]) {
            if (!legs.has(l)) legs.set(l, []);
            legs.get(l)!.push([o2, z]);
          }
        const choices = [...legs.entries()].filter(([, v]) => v.length >= 2);
        const [h, list] = r.pick(choices);
        const pair = r.shuffle(list).slice(0, 2).sort((u, v) => u[0] - v[0]);
        const [[d1, h1], [d2, h2]] = pair;
        const db = d2 - d1;
        return numQ({
          text: `$ABC$ dik üçgeninde $m(\\widehat{C}) = 90^\\circ$ ve $D$ noktası $[BC]$ üzerindedir. $|AC| = ${h}$, $|AD| = ${h1}$ ve $|DB| = ${db}$ olduğuna göre $|AB|$ kaçtır?`,
          viz: { t: 'geo', pts: { C: [0, 0], D: [d1, 0], B: [d2, 0], A: [0, h] }, polys: ['ABC'], segs: [{ s: 'AD' }, { s: 'AC', label: `${h}` }, { s: 'AD', label: `${h1}` }, { s: 'DB', label: `${db}` }, { s: 'AB', label: '?' }], rights: ['BCA'] },
          ans: h2,
          wrong: [h1 + db, h + d2, d2, h2 + 1],
          sol: [`$ACD$ dik üçgeninde: $|CD|^2 = ${h1}^2 - ${h}^2 = ${h1 * h1 - h * h}$, yani $|CD| = ${d1}$`, `$|CB| = ${d1} + ${db} = ${d2}$`, `$ACB$ dik üçgeninde: $|AB|^2 = ${h}^2 + ${d2}^2 = ${h2 * h2}$`, `$|AB| = ${h2}$`],
        });
      }
      const [a0, b0, c0] = r.pick(lv === 1 ? BASE.slice(0, 3) : BASE);
      const k = lv === 1 ? r.int(1, 3) : r.int(2, 4);
      const [a, b, c] = [a0 * k, b0 * k, c0 * k];
      if (lv === 1)
        return numQ({
          text: `Dik kenarları $${a}$ ve $${b}$ olan dik üçgenin hipotenüsü kaçtır?`,
          viz: rtri(a, b, `${a}`, `${b}`, '?'),
          ans: c,
          wrong: [a + b, c * c, b - a, c + k],
          sol: [`$c^2 = ${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$`, `$c = ${c}$${k > 1 ? ` (${a0}, ${b0}, ${c0} üçlüsünün ${k} katı)` : ''}`],
        });
      const swap = r.bool();
      const known = swap ? b : a;
      const ask = swap ? a : b;
      return numQ({
        text: `Hipotenüsü $${c}$, bir dik kenarı $${known}$ olan dik üçgenin öbür dik kenarı kaçtır?`,
        viz: rtri(known, ask, `${known}`, '?', `${c}`),
        ans: ask,
        wrong: [c - known, c + known, Math.round(Math.sqrt(c * c + known * known)), ask + k],
        sol: [`$x^2 = ${c}^2 - ${known}^2 = ${c * c} - ${known * known} = ${ask * ask}$`, `$x = ${ask}$ (${a0}, ${b0}, ${c0} üçlüsünün ${k} katı)`],
      });
    },
    // the median to the hypotenuse
    (r, lv) => {
      if (lv === 3) {
        const be = r.int(25, 65);
        const askAMC = r.bool();
        const B: P = [6, 0];
        const A: P = [0, r3(6 * Math.tan(be * RAD))];
        const M = mid(A, B);
        const ans = askAMC ? 2 * be : 90 - be;
        return numQ({
          text: `$ABC$ dik üçgeninde $m(\\widehat{C}) = 90^\\circ$ ve $[CM]$ hipotenüse ait kenarortaydır. $${m('ABC')} = ${be}^\\circ$ olduğuna göre $${askAMC ? m('AMC') : m('ACM')}$ kaç derecedir?`,
          viz: { t: 'geo', pts: { C: [0, 0], B, A, M }, polys: ['ABC'], segs: [{ s: 'CM', dash: true }, { s: 'MA', tick: 1 }, { s: 'MB', tick: 1 }, { s: 'MC', tick: 1 }], rights: ['BCA'], angles: [{ a: 'CBA', label: `${be}°` }, askAMC ? { a: 'CMA', label: '?' } : { a: 'MCA', label: '?' }] },
          ans,
          wrong: askAMC ? [be, 180 - 2 * be, 90 - be, 90 + be] : [be, 2 * be, 180 - 2 * be, 45],
          fmt: (x) => `$${tex(x)}^\\circ$`,
          sol: askAMC
            ? ['Kenarortay hipotenüsün yarısı: $|MC| = |MB|$', `$MBC$ ikizkenar: $${m('MCB')} = ${be}^\\circ$`, `$${m('AMC')}$, $MBC$ üçgeninin dış açısı: $${be} + ${be} = ${ans}^\\circ$`]
            : ['Kenarortay hipotenüsün yarısı: $|MC| = |MA|$', `$m(\\widehat{A}) = 90 - ${be} = ${90 - be}^\\circ$`, `$MAC$ ikizkenar: $${m('ACM')} = m(\\widehat{A}) = ${ans}^\\circ$`],
        });
      }
      const [a0, b0, c0] = r.pick(BASE.slice(0, 3));
      const k = r.int(1, 4);
      const [a, b, c] = [a0 * k, b0 * k, c0 * k];
      if (lv === 1)
        return numQ({
          text: `Dik kenarları $${a}$ ve $${b}$ olan dik üçgende hipotenüse ait kenarortay kaçtır?`,
          viz: { t: 'geo', pts: { C: [0, 0], B: [a, 0], A: [0, b], M: [a / 2, b / 2] }, polys: ['ABC'], segs: [{ s: 'BC', label: `${a}` }, { s: 'AC', label: `${b}` }, { s: 'CM', label: '?', dash: true }], rights: ['BCA'] },
          ans: c / 2,
          wrong: [c, a / 2, b / 2, (a + b) / 2],
          sol: [`Hipotenüs: $\\sqrt{${a * a} + ${b * b}} = ${c}$`, `Kenarortay hipotenüsün yarısı: $${c} : 2 = ${tex(c / 2)}$`],
        });
      return numQ({
        text: `Bir dik üçgende hipotenüse ait kenarortay $${tex(c / 2)}$, bir dik kenar $${a}$ uzunluğundadır. Öbür dik kenar kaçtır?`,
        viz: { t: 'geo', pts: { C: [0, 0], B: [a, 0], A: [0, b], M: [a / 2, b / 2] }, polys: ['ABC'], segs: [{ s: 'BC', label: `${a}` }, { s: 'AC', label: '?' }, { s: 'CM', label: tex(c / 2).replace('{,}', ','), dash: true }], rights: ['BCA'] },
        ans: b,
        wrong: [Math.sqrt((c / 2) ** 2 - a * a) > 0 && isInt(Math.sqrt((c / 2) ** 2 - a * a)) ? Math.sqrt((c / 2) ** 2 - a * a) : b + 2, c, c - a, b + k],
        sol: [`Hipotenüs, kenarortayın 2 katı: $${tex(c / 2)} \\cdot 2 = ${c}$`, `$x^2 = ${c}^2 - ${a}^2 = ${c * c - a * a}$`, `$x = ${b}$`],
      });
    },
    // perimeter and area
    (r, lv) => {
      const [a0, b0, c0] = r.pick(BASE.slice(0, 3));
      const k = r.int(1, 4);
      const [a, b, c] = [a0 * k, b0 * k, c0 * k];
      if (lv === 1) {
        const nm = r.pick(['Ali', 'Ece', 'Can', 'Elif', 'Mert', 'Zeynep']);
        return numQ({
          text: `${nm} dikdörtgen biçimli bir bahçenin bir köşesinden karşı köşesine düz yürüyor. Bahçenin eni $${a}$ m, boyu $${b}$ m olduğuna göre kaç metre yürür?`,
          viz: { t: 'geo', pts: { K: [0, 0], L: [b, 0], M: [b, a], N: [0, a] }, polys: ['KLMN'], segs: [{ s: 'KL', label: `${b} m` }, { s: 'LM', label: `${a} m` }, { s: 'KM', label: '?', dash: true }], rights: ['KLM'], hide: ['K', 'L', 'M', 'N'] },
          ans: c,
          unit: 'm',
          wrong: [a + b, 2 * (a + b), c * c, c + 1],
          sol: ['Köşegen, en ve boy ile dik üçgen oluşturur.', `$${a}^2 + ${b}^2 = ${c * c}$, köşegen $${c}$ m`],
        });
      }
      if (lv === 2)
        return numQ({
          text: `Hipotenüsü $${c}$, bir dik kenarı $${a}$ olan dik üçgenin çevresi kaçtır?`,
          viz: rtri(a, b, `${a}`, undefined, `${c}`),
          ans: a + b + c,
          wrong: [a + c, 2 * c + a, a + b + c + k, a * b / 2],
          sol: [`Öbür dik kenar: $\\sqrt{${c * c} - ${a * a}} = ${b}$`, `Çevre: $${a} + ${b} + ${c} = ${a + b + c}$`],
        });
      const s = a + b;
      const area = (a * b) / 2;
      return numQ({
        text: `Bir dik üçgenin dik kenarlarının toplamı $${s}$, hipotenüsü $${c}$ uzunluğundadır. Bu üçgenin alanı kaç birimkaredir?`,
        viz: rtri(a, b, 'x', 'y', `${c}`, 'Şekil ölçekli değildir.'),
        ans: area,
        wrong: [a * b, (s * s - c * c) / 2, (s * c) / 2, (c * c) / 4],
        sol: [`Dik kenarlar $x$ ve $y$: $x + y = ${s}$, $x^2 + y^2 = ${c * c}$`, `$(x + y)^2 = x^2 + y^2 + 2xy$: $${s * s} = ${c * c} + 2xy$`, `$2xy = ${s * s - c * c}$, yani $xy = ${a * b}$`, `Alan $= \\frac{xy}{2} = ${tex(area)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- 30-60-90 ve 45-45-90 üçgenleri
/** a√3 + b in LaTeX (a, b > 0) */
const sum3 = (a: number, b: number) => `$${a === 1 ? '' : a}\\sqrt{3} + ${b}$`;
/** 15-75-90 triangle on the hypotenuse B(0, 0)–C(c, 0): A, the foot H and the midpoint M */
function tri15(c: number, lh?: string, lc?: string): Geo {
  const A = pol(c * Math.cos(15 * RAD), 15);
  return {
    t: 'geo',
    pts: { B: [0, 0], C: [c, 0], A, H: [A[0], 0], M: [c / 2, 0] },
    polys: ['ABC'],
    segs: [{ s: 'AH', dash: true, label: lh }, { s: 'AM', dash: true }, { s: 'BC', label: lc }],
    rights: ['BAC', 'AHM'],
    angles: [{ a: 'CBA', label: '15°' }],
  };
}

const ozelUclu: Lesson = {
  id: 'geo-ozel-uclu',
  goal: '30-60-90, 45-45-90, 30-30-120 ve 15-75-90 üçgenlerinde bir kenardan öbür kenarları bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir eşkenar üçgeni tepesinden tabanına katla: iki eş dik üçgen çıkar. Bir kareyi köşegeninden kes: yine iki eş dik üçgen çıkar.\n\nBu üçgenlerin açıları hep aynıdır. Bu yüzden kenarlarının oranı da hep aynıdır. Oranı bilen, bir kenardan öbürlerini ölçmeden bulur.',
      viz: { t: 'geo', pts: { B: [0, 0], C: [4, 0], A: [2, r3(2 * Math.sqrt(3))], H: [2, 0], K: [6, 0], L: [9.4, 0], M: [9.4, 3.4], N: [6, 3.4] }, polys: ['ABC', 'KLMN'], segs: [{ s: 'AH', dash: true, tone: 'warn' }, { s: 'KM', dash: true, tone: 'warn' }], hide: ['H', 'K', 'L', 'M', 'N'] },
    },
    {
      k: 'explain',
      text: 'Kenarı $2k$ olan eşkenar üçgende yükseklik tabanı ikiye böler: $k$ ve $k$. Pisagor: $h^2 = (2k)^2 - k^2 = 3k^2$, yani $h = k\\sqrt{3}$.\n\nSonuç: $30^\\circ$ karşısı $k$, $60^\\circ$ karşısı $k\\sqrt{3}$, hipotenüs $2k$.',
      viz: { t: 'geo', pts: { H: [0, 0], B: [2, 0], A: [0, r3(2 * Math.sqrt(3))] }, polys: ['ABH'], segs: [{ s: 'HB', label: 'k' }, { s: 'AH', label: 'k√3' }, { s: 'AB', label: '2k' }], rights: ['BHA'], angles: [{ a: 'HBA', label: '60°' }, { a: 'BAH', label: '30°' }] },
      rule: '30-60-90 üçgeninde 30° karşısı k, 60° karşısı k√3, hipotenüs 2k olur.',
    },
    {
      k: 'quiz',
      text: 'Bir 30-60-90 üçgeninin hipotenüsü $10$ birimdir. $60^\\circ$ açısının karşısındaki kenar kaç birimdir?',
      viz: { t: 'geo', pts: { H: [0, 0], B: [5, 0], A: [0, r3(5 * Math.sqrt(3))] }, polys: ['ABH'], segs: [{ s: 'AB', label: '10' }, { s: 'AH', label: '?' }], rights: ['BHA'], angles: [{ a: 'HBA', label: '60°' }] },
      options: ['$5$', '$5\\sqrt{3}$', '$10\\sqrt{3}$', '$5\\sqrt{2}$'],
      answer: 1,
      why: 'Hipotenüs $2k = 10$, $k = 5$. $60^\\circ$ karşısı $k\\sqrt{3} = 5\\sqrt{3}$. $5$: $30^\\circ$\'nin karşısı. $10\\sqrt{3}$: hipotenüsü $\\sqrt{3}$ ile çarpmak.',
    },
    {
      k: 'explain',
      text: 'Kenarı $k$ olan karenin köşegeni kareyi iki eş üçgene ayırır. Açılar $45^\\circ$, $45^\\circ$, $90^\\circ$.\n\nPisagor: $d^2 = k^2 + k^2 = 2k^2$, yani $d = k\\sqrt{2}$. Hipotenüs, dik kenarın $\\sqrt{2}$ katıdır.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [3, 0], C: [3, 3], D: [0, 3] }, polys: ['ABCD'], segs: [{ s: 'AB', label: 'k' }, { s: 'BC', label: 'k' }, { s: 'AC', label: 'k√2' }], rights: ['ABC'], angles: [{ a: 'BAC', label: '45°' }] },
      rule: '45-45-90 üçgeninde kenarlar k, k ve k√2 olur.',
    },
    {
      k: 'example',
      text: 'İkizkenar dik üçgenin hipotenüsü $8$ birimdir. Dik kenarları kaç birimdir?',
      viz: { t: 'geo', pts: { C: [0, 0], B: [4, 0], A: [0, 4] }, polys: ['ABC'], segs: [{ s: 'AB', label: '8' }, { s: 'BC', label: 'k' }, { s: 'AC', label: 'k' }], rights: ['BCA'] },
      lines: ['İkizkenar dik üçgen bir 45-45-90 üçgenidir.', 'Hipotenüs $k\\sqrt{2}$: $k\\sqrt{2} = 8$', '$k = \\frac{8}{\\sqrt{2}}$', 'Payı ve paydayı $\\sqrt{2}$ ile çarp: $k = \\frac{8\\sqrt{2}}{2} = 4\\sqrt{2}$'],
    },
    {
      k: 'input',
      text: 'Bir 30-60-90 üçgeninde $60^\\circ$ açısının karşısındaki kenar $6\\sqrt{3}$ birimdir. Hipotenüs kaç birimdir?',
      answer: 12,
      hints: ['$60^\\circ$ karşısı $k\\sqrt{3}$. $k$ kaç?', '$k = 6$. Hipotenüs $2k$.'],
      solution: '$k\\sqrt{3} = 6\\sqrt{3}$ ise $k = 6$. Hipotenüs $2k = 12$.',
    },
    {
      k: 'explain',
      text: 'Tepe açısı $120^\\circ$ olan ikizkenar üçgende taban açıları $30^\\circ$\'dir. Tepeden yükseklik indir: iki tane 30-60-90 üçgeni çıkar.\n\nYan kenar $2k$ ise yükseklik $k$, taban yarısı $k\\sqrt{3}$. Taban $2k\\sqrt{3}$: yan kenarın $\\sqrt{3}$ katı.',
      viz: { t: 'geo', pts: { B: [0, 0], C: [r3(4 * Math.sqrt(3)), 0], A: [r3(2 * Math.sqrt(3)), 2], H: [r3(2 * Math.sqrt(3)), 0] }, polys: ['ABC'], segs: [{ s: 'AB', label: '2k' }, { s: 'AC', label: '2k' }, { s: 'AH', dash: true, label: 'k' }, { s: 'BC', label: '2k√3' }], angles: [{ a: 'BAC', label: '120°' }, { a: 'CBA', label: '30°' }], rights: ['AHC'] },
      rule: '30-30-120 üçgeninde taban, yan kenarın √3 katıdır.',
    },
    {
      k: 'explain',
      text: 'Açıları 15-75-90 olan üçgende hipotenüs $c$ olsun. Dik köşeden kenarortay çiz: $|AM| = \\frac{c}{2}$. $AMB$ ikizkenar; $M$\'deki dış açı $15 + 15 = 30^\\circ$.\n\n$AHM$ bir 30-60-90 üçgeni: yükseklik, $\\frac{c}{2}$\'nin yarısıdır: $h = \\frac{c}{4}$.',
      viz: tri15(8, 'h', 'c'),
      rule: '15-75-90 üçgeninde hipotenüse ait yükseklik, hipotenüsün dörtte biridir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\sqrt{3}$ çarpanı $60^\\circ$\'nin karşısındaki kenara gelir. $30^\\circ$\'nin karşısı en kısa kenardır.\n\nYazdığın sonucu "büyük açı karşısında büyük kenar" kuralıyla denetle: $k < k\\sqrt{3} < 2k$. Sıra bozuksa kenarları karıştırmışsın.',
    },
    {
      k: 'quiz',
      text: 'Açıları $15^\\circ$, $75^\\circ$ ve $90^\\circ$ olan üçgenin hipotenüsü $12$ birimdir. Bu üçgenin alanı kaç birimkaredir?',
      viz: tri15(12, '?', '12'),
      options: ['$36$', '$18$', '$9$', '$72$', '$24$'],
      answer: 1,
      why: 'Hipotenüse ait yükseklik $12 : 4 = 3$. Alan $= \\frac{12 \\cdot 3}{2} = 18$. $36$: ikiye bölmeyi unutmak. $72$: yüksekliği $12 : 2 = 6$ almak ve bölmemek.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1800 – 1600 arası',
      who: 'Babil',
      text: 'YBC 7289 adlı Babil tabletinde bir kare ve köşegenleri çizilidir. Üzerinde $\\sqrt{2}$ için yaklaşık $1,41421$ değeri yazar; virgülden sonraki 5 basamak doğrudur.\n\nBabilliler, karenin köşegeninin kenarın $\\sqrt{2}$ katı olduğunu biliyor ve kullanıyordu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Teknik çizim gönye takımı iki üçgendir: biri 45-45-90, öbürü 30-60-90. Çizimciler bu açıları ölçmeden çizer.\n- A4 kâğıdının uzun kenarı kısa kenarının $\\sqrt{2}$ katıdır; ikiye katlanınca biçimi bozulmaz.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- 30-60-90: $k$, $k\\sqrt{3}$, $2k$.\n- 45-45-90: $k$, $k$, $k\\sqrt{2}$.\n- 30-30-120: taban $=$ yan kenar $\\cdot \\sqrt{3}$.\n- 15-75-90: yükseklik $= \\frac{c}{4}$.\n\nKarıştırma: $\\sqrt{3}$ **60°**\'nin karşısına, $\\sqrt{2}$ **45-45-90** hipotenüsüne gelir.',
    },
  ],
  gens: [
    // 30-60-90
    (r, lv) => {
      const k = r.int(2, 9);
      const viz = (l30?: string, l60?: string, lh?: string): Geo => ({ t: 'geo', pts: { H: [0, 0], B: [2, 0], A: [0, r3(2 * Math.sqrt(3))] }, polys: ['ABH'], segs: [{ s: 'HB', label: l30 }, { s: 'AH', label: l60 }, { s: 'AB', label: lh }].filter((s) => s.label), rights: ['BHA'], angles: [{ a: 'HBA', label: '60°' }, { a: 'BAH', label: '30°' }] });
      if (lv === 1) {
        const fromHyp = r.bool();
        return rootQ({
          text: fromHyp ? `Bir 30-60-90 üçgeninin hipotenüsü $${2 * k}$ birimdir. $60^\\circ$ açısının karşısındaki kenar kaç birimdir?` : `Bir 30-60-90 üçgeninde $30^\\circ$ açısının karşısındaki kenar $${k}$ birimdir. $60^\\circ$ açısının karşısındaki kenar kaç birimdir?`,
          viz: fromHyp ? viz(undefined, '?', `${2 * k}`) : viz(`${k}`, '?'),
          ans: [k, 3],
          wrong: [[k, 1], [2 * k, 3], [k, 2], [2 * k, 1]],
          sol: fromHyp ? [`Hipotenüs $2k = ${2 * k}$, yani $k = ${k}$`, `$60^\\circ$ karşısı $k\\sqrt{3} = ${rt(k, 3)}$`] : [`$30^\\circ$ karşısı $k = ${k}$`, `$60^\\circ$ karşısı $k\\sqrt{3} = ${rt(k, 3)}$`],
        });
      }
      if (lv === 2) {
        const askHyp = r.bool();
        return rootQ({
          text: `Bir 30-60-90 üçgeninde $60^\\circ$ açısının karşısındaki kenar $${3 * k}$ birimdir. ${askHyp ? 'Hipotenüs' : '$30^\\circ$ açısının karşısındaki kenar'} kaç birimdir?`,
          viz: askHyp ? viz(undefined, `${3 * k}`, '?') : viz('?', `${3 * k}`),
          ans: askHyp ? [2 * k, 3] : [k, 3],
          wrong: askHyp ? [[6 * k, 1], [3 * k, 3], [k, 3], [3 * k, 2]] : [[3 * k, 3], [k, 1], [2 * k, 3], [3 * k, 1]],
          sol: [`$60^\\circ$ karşısı $k\\sqrt{3} = ${3 * k}$`, `$k = \\frac{${3 * k}}{\\sqrt{3}} = \\frac{${3 * k}\\sqrt{3}}{3} = ${rt(k, 3)}$`, askHyp ? `Hipotenüs $2k = ${rt(2 * k, 3)}$` : `$30^\\circ$ karşısı $k = ${rt(k, 3)}$`],
        });
      }
      // altitude splits a triangle into a 30-60-90 and a 45-45-90 triangle
      const t = r.int(2, 8);
      const askBC = r.bool();
      const H: P = [r3(t * Math.sqrt(3)), 0];
      const g: Geo = { t: 'geo', pts: { B: [0, 0], C: [r3(t * Math.sqrt(3) + t), 0], A: [H[0], t], H }, polys: ['ABC'], segs: [{ s: 'AH', dash: true }, { s: 'AB', label: `${2 * t}` }, askBC ? { s: 'BC', label: '?' } : { s: 'AC', label: '?' }], rights: ['AHC'], angles: [{ a: 'CBA', label: '30°' }, { a: 'ACB', label: '45°' }] };
      if (!askBC)
        return rootQ({
          text: `$ABC$ üçgeninde $m(\\widehat{B}) = 30^\\circ$, $m(\\widehat{C}) = 45^\\circ$ ve $|AB| = ${2 * t}$ birimdir. $|AC|$ kaç birimdir?`,
          viz: g,
          ans: [t, 2],
          wrong: [[t, 3], [2 * t, 2], [t, 1], [2 * t, 1]],
          sol: ['$A$\'dan $[BC]$\'ye $[AH]$ yüksekliğini indir.', `$ABH$ 30-60-90 üçgeni: $|AH| = ${2 * t} : 2 = ${t}$`, `$AHC$ 45-45-90 üçgeni: $|AC| = ${t}\\sqrt{2}$`],
        });
      return mcq({
        text: `$ABC$ üçgeninde $m(\\widehat{B}) = 30^\\circ$, $m(\\widehat{C}) = 45^\\circ$ ve $|AB| = ${2 * t}$ birimdir. $|BC|$ kaç birimdir?`,
        viz: g,
        right: sum3(t, t),
        wrong: [`$${rt(2 * t, 3)}$`, sum3(t, 2 * t), sum3(2 * t, t), `$${t}\\sqrt{2} + ${t}\\sqrt{3}$`],
        sol: ['$A$\'dan $[BC]$\'ye $[AH]$ yüksekliğini indir.', `$ABH$ 30-60-90 üçgeni: $|AH| = ${t}$, $|BH| = ${rt(t, 3)}$`, `$AHC$ 45-45-90 üçgeni: $|HC| = |AH| = ${t}$`, `$|BC| = ${rt(t, 3)} + ${t}$`],
      });
    },
    // 45-45-90
    (r, lv) => {
      const k = r.int(2, 9);
      const viz = (lleg?: string, lh?: string): Geo => ({ t: 'geo', pts: { C: [0, 0], B: [3, 0], A: [0, 3] }, polys: ['ABC'], segs: [{ s: 'BC', label: lleg }, { s: 'AC', tick: 1 as const }, { s: 'AB', label: lh }].filter((s) => s.label || s.tick), rights: ['BCA'], angles: [{ a: 'CBA', label: '45°' }] });
      if (lv === 1)
        return rootQ({
          text: `İkizkenar dik üçgenin dik kenarları $${k}$ birimdir. Hipotenüs kaç birimdir?`,
          viz: viz(`${k}`, '?'),
          ans: [k, 2],
          wrong: [[2 * k, 1], [k, 3], [2 * k, 2], [k * k, 1]],
          sol: ['45-45-90 üçgeninde hipotenüs, dik kenarın $\\sqrt{2}$ katıdır.', `Hipotenüs $= ${rt(k, 2)}$`],
        });
      if (lv === 2)
        return rootQ({
          text: `Bir 45-45-90 üçgeninin hipotenüsü $${2 * k}$ birimdir. Dik kenarlarından biri kaç birimdir?`,
          viz: viz('?', `${2 * k}`),
          ans: [k, 2],
          wrong: [[k, 1], [2 * k, 2], [k, 3], [4 * k, 2]],
          sol: [`$a\\sqrt{2} = ${2 * k}$`, `$a = \\frac{${2 * k}}{\\sqrt{2}} = \\frac{${2 * k}\\sqrt{2}}{2} = ${rt(k, 2)}$`],
        });
      const n = 2 * k;
      return numQ({
        text: `Bir karenin köşegeni $${n}$ birimdir. Karenin alanı kaç birimkaredir?`,
        viz: { t: 'geo', pts: { A: [0, 0], B: [3, 0], C: [3, 3], D: [0, 3] }, polys: ['ABCD'], segs: [{ s: 'AC', label: `${n}` }], rights: ['ABC'] },
        ans: (n * n) / 2,
        wrong: [n * n, (n * n) / 4, n * 4, 2 * n * n],
        sol: [`Köşegen, kareyi iki 45-45-90 üçgenine ayırır: kenar $a$ ise $a\\sqrt{2} = ${n}$`, `$a^2 = \\frac{${n}^2}{2} = ${(n * n) / 2}$`, `Alan $= a^2 = ${(n * n) / 2}$`],
      });
    },
    // 30-30-120 and 15-75-90
    (r, lv) => {
      if (lv === 1) {
        const s = r.int(2, 10);
        return rootQ({
          text: `Tepe açısı $120^\\circ$ olan ikizkenar üçgenin eş kenarları $${s}$ birimdir. Tabanı kaç birimdir?`,
          viz: { t: 'geo', pts: { B: [0, 0], C: [r3(2 * Math.sqrt(3)), 0], A: [r3(Math.sqrt(3)), 1] }, polys: ['ABC'], segs: [{ s: 'AB', label: `${s}` }, { s: 'AC', label: `${s}` }, { s: 'BC', label: '?' }], angles: [{ a: 'BAC', label: '120°' }] },
          ans: [s, 3],
          wrong: [[2 * s, 1], [s, 2], [2 * s, 3], [s, 1]],
          sol: ['Tepeden yükseklik indir: iki 30-60-90 üçgeni çıkar.', `Yan kenar hipotenüs: $2k = ${s}$, taban yarısı $k\\sqrt{3}$`, `Taban $= 2k\\sqrt{3} = ${rt(s, 3)}$`],
        });
      }
      const j = r.int(2, 7);
      const c = 4 * j;
      if (lv === 2) {
        const rev = r.bool();
        return numQ({
          text: rev ? `Açıları $15^\\circ$, $75^\\circ$, $90^\\circ$ olan üçgende hipotenüse ait yükseklik $${j}$ birimdir. Hipotenüs kaç birimdir?` : `Açıları $15^\\circ$, $75^\\circ$, $90^\\circ$ olan üçgenin hipotenüsü $${c}$ birimdir. Hipotenüse ait yükseklik kaç birimdir?`,
          viz: rev ? tri15(8, `${j}`, '?') : tri15(8, '?', `${c}`),
          ans: rev ? c : j,
          wrong: rev ? [2 * j, 8 * j, 3 * j, c + 2] : [2 * j, c / 8, j + 1, c / 2],
          sol: ['Hipotenüse kenarortay çiz: $M$\'deki açı $30^\\circ$, kenarortay $\\frac{c}{2}$.', 'Yükseklik, $30^\\circ$ karşısı: $h = \\frac{c}{4}$', rev ? `$c = 4 \\cdot ${j} = ${c}$` : `$h = ${c} : 4 = ${j}$`],
        });
      }
      return numQ({
        text: `Açıları $15^\\circ$, $75^\\circ$, $90^\\circ$ olan üçgenin hipotenüsü $${c}$ birimdir. Bu üçgenin alanı kaç birimkaredir?`,
        viz: tri15(8, 'h', `${c}`),
        ans: (c * c) / 8,
        wrong: [(c * c) / 4, (c * c) / 16, (c * c) / 2, c * 2],
        sol: [`Hipotenüse ait yükseklik $\\frac{c}{4} = ${j}$`, `Alan $= \\frac{${c} \\cdot ${j}}{2} = ${(c * c) / 8}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Öklid bağıntıları
/** right angle at A, foot H on the hypotenuse: B(0, 0), H(p, 0), C(p + k, 0), A(p, √(pk)) */
function okl(p: number, k: number, labs: Partial<Record<'p' | 'k' | 'h' | 'b' | 'c' | 'a', string>>, note?: string): Geo {
  const h = r3(Math.sqrt(p * k));
  const segs = [
    { s: 'BH', label: labs.p },
    { s: 'HC', label: labs.k },
    { s: 'AH', label: labs.h, dash: true },
    { s: 'AC', label: labs.b },
    { s: 'AB', label: labs.c },
  ];
  const g: Geo = { t: 'geo', pts: { B: [0, 0], H: [p, 0], C: [p + k, 0], A: [p, h] }, polys: ['ABC'], segs, rights: ['BAC', 'AHC'], note };
  if (labs.a) g.texts = [{ at: [(p + k) / 2, -0.12 * (p + k)], s: `a = ${labs.a}` }];
  return g;
}

const oklid: Lesson = {
  id: 'geo-oklid',
  goal: 'Dik üçgende hipotenüse inen yükseklikle oluşan Öklid bağıntılarını benzerlikten çıkarabilir ve kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Dik üçgende dik köşeden hipotenüse bir yükseklik indir. Bir üçgen üç üçgene dönüşür: büyük üçgen ve iki küçük üçgen.\n\nÜçünün açıları aynıdır; yani üçü **benzerdir**. Benzer üçgenlerde kenarlar orantılıdır. Bu oranlardan üç kısa formül çıkar.',
      viz: { ...okl(4, 9, {}), polys: ['ABC', { p: 'ABH', fill: 'info' }, { p: 'AHC', fill: 'acc' }] },
    },
    {
      k: 'explain',
      text: '$m(\\widehat{A}) = 90^\\circ$ ve $[AH] \\perp [BC]$ ("dik" diye okunur). $|BH| = p$, $|HC| = k$, $|AH| = h$ olsun.\n\n$B$ açısı $\\beta$ ise $\\widehat{BAH} = 90^\\circ - \\beta$, $\\widehat{HAC} = \\beta$. Üç üçgenin açıları $\\beta$, $90^\\circ - \\beta$, $90^\\circ$.',
      viz: { ...okl(4, 9, { p: 'p', k: 'k', h: 'h' }), angles: [{ a: 'HBA', label: 'β' }, { a: 'HAC', label: 'β' }] },
    },
    {
      k: 'explain',
      text: '$ABH$ ve $CAH$ benzer. İkisinde de $\\beta$ karşısındaki kenarı $90^\\circ - \\beta$ karşısındakine böl:\n\n$$\\frac{h}{p} = \\frac{k}{h}$$\n\nİçler dışlar çarpımı: $h^2 = p \\cdot k$.',
      viz: okl(4, 9, { p: 'p', k: 'k', h: 'h' }),
      rule: 'Öklid: h² = p · k. Hipotenüse ait yüksekliğin karesi, hipotenüste ayırdığı parçaların çarpımıdır.',
    },
    {
      k: 'quiz',
      text: '$m(\\widehat{A}) = 90^\\circ$, $[AH] \\perp [BC]$, $|BH| = 4$ ve $|HC| = 9$ ise $|AH|$ kaçtır?',
      viz: okl(4, 9, { p: '4', k: '9', h: '?' }),
      options: ['$13$', '$36$', '$6$', '$5$'],
      answer: 2,
      why: '$h^2 = 4 \\cdot 9 = 36$, $h = 6$. $36$: karekök almayı unutmak. $13$: parçaları toplamak. $5$: farkı almak.',
    },
    {
      k: 'explain',
      text: '$ABH$ ile $CBA$ benzer. İkisinde de $\\beta$\'nın komşu kenarını hipotenüse böl: $\\frac{p}{c} = \\frac{c}{a}$, yani $c^2 = p \\cdot a$.\n\nAynı yolla $b^2 = k \\cdot a$. Dik kenarın karesi, **kendi yanındaki** parça ile hipotenüsün çarpımıdır.',
      viz: okl(4, 9, { p: 'p', k: 'k', b: 'b', c: 'c' }),
      rule: 'Öklid: c² = p · a ve b² = k · a. Dik kenar, kendi yanındaki parça ile eşleşir.',
    },
    {
      k: 'example',
      text: '$m(\\widehat{A}) = 90^\\circ$, $[AH] \\perp [BC]$, $|BH| = 9$ ve $|HC| = 16$. $|AB|$, $|AC|$ ve $|AH|$ kaçtır?',
      viz: okl(9, 16, { p: '9', k: '16', h: '?', b: '?', c: '?' }),
      lines: ['Hipotenüs: $a = 9 + 16 = 25$', '$|AB|^2 = p \\cdot a = 9 \\cdot 25 = 225$, $|AB| = 15$', '$|AC|^2 = k \\cdot a = 16 \\cdot 25 = 400$, $|AC| = 20$', '$|AH|^2 = p \\cdot k = 9 \\cdot 16 = 144$, $|AH| = 12$', 'Denetle: $15, 20, 25$ bir Pisagor üçlüsü ($3, 4, 5$\'in $5$ katı).'],
    },
    {
      k: 'explain',
      text: 'Dik üçgenin alanını iki yoldan yaz. Dik kenarlarla: $\\frac{b \\cdot c}{2}$. Hipotenüs ve ona ait yükseklikle: $\\frac{a \\cdot h}{2}$.\n\nAynı alan olduğu için eşittir: $a \\cdot h = b \\cdot c$.',
      viz: okl(4, 9, { h: 'h', b: 'b', c: 'c', a: 'a' }),
      rule: 'Dik üçgende a · h = b · c (hipotenüs çarpı yükseklik = dik kenarların çarpımı).',
    },
    {
      k: 'input',
      text: 'Dik kenarları $6$ ve $8$ olan dik üçgende hipotenüse ait yükseklik kaçtır?',
      viz: okl(3.6, 6.4, { h: '?', c: '6', b: '8' }),
      answer: '4,8',
      hints: ['Önce hipotenüsü bul.', 'Hipotenüs $10$. $10 \\cdot h = 6 \\cdot 8$ yaz.'],
      solution: 'Hipotenüs $10$. $a \\cdot h = b \\cdot c$: $10h = 48$, $h = 4,8$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$c^2 = p \\cdot a$ bağıntısında $c$ ile $p$ **aynı köşeden** çıkar: $[AB]$ kenarı $[BH]$ parçasıyla eşleşir, $[AC]$ kenarı $[HC]$ ile.\n\nKarşıdaki parçayı yazmak en sık hatadır. $h^2 = p \\cdot k$ bağıntısında da toplam değil çarpım vardır.',
    },
    {
      k: 'quiz',
      text: '$m(\\widehat{A}) = 90^\\circ$, $[AH] \\perp [BC]$, $|AB| = 6$ ve $|BH| = 4$ ise $|HC|$ kaçtır?',
      viz: okl(4, 5, { c: '6', p: '4', k: '?' }),
      options: ['$9$', '$5$', '$2\\sqrt{5}$', '$4$', '$13$'],
      answer: 1,
      why: '$c^2 = p \\cdot a$: $36 = 4a$, $a = 9$. $|HC| = 9 - 4 = 5$. $9$: hipotenüste kalmak. $2\\sqrt{5}$: $|AH|$ değeri ($h^2 = 4 \\cdot 5$).',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, Elementler\'in altıncı kitabında şunu gösterdi: dik üçgende dik köşeden hipotenüse inen dikme, üçgeni birbirine ve bütüne benzer iki üçgene ayırır.\n\nBu derste kullandığımız bağıntıların hepsi bu sonuçtan çıkar. Türkiye\'deki ders kitapları onlara bu yüzden "Öklid bağıntıları" der.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Tepesi dik açılı bir çatıda ortadaki dikmenin boyu $h = \\sqrt{p \\cdot k}$ ile bulunur; $p$ ve $k$ dikmenin iki yanındaki taban parçalarıdır.\n- Teknik çizimde $\\sqrt{2}$, $\\sqrt{5}$ gibi uzunluklar bu bağıntıyla pergel ve cetvelle çizilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $h^2 = p \\cdot k$\n- $c^2 = p \\cdot a$, $b^2 = k \\cdot a$\n- $a \\cdot h = b \\cdot c$\n\nKarıştırma: dik kenar, **kendi yanındaki** parça ile eşleşir; karşıdaki parça ile değil.',
    },
  ],
  gens: [
    // h² = p · k
    (r, lv) => {
      let u = r.int(1, 4);
      let v = r.int(1, 5);
      if (u === v) v += 1;
      if (u > v) [u, v] = [v, u];
      const w = r.int(1, 3);
      const p = u * u * w;
      const k = v * v * w;
      const h = u * v * w;
      if (lv === 1)
        return numQ({
          text: `$ABC$ dik üçgeninde $m(\\widehat{A}) = 90^\\circ$, $[AH] \\perp [BC]$, $|BH| = ${p}$ ve $|HC| = ${k}$ olduğuna göre $|AH|$ kaçtır?`,
          viz: okl(p, k, { p: `${p}`, k: `${k}`, h: '?' }),
          ans: h,
          wrong: [p * k, p + k, k - p, (p + k) / 2],
          sol: [`$h^2 = p \\cdot k = ${p} \\cdot ${k} = ${p * k}$`, `$h = ${h}$`],
        });
      if (lv === 2)
        return numQ({
          text: `$ABC$ dik üçgeninde $m(\\widehat{A}) = 90^\\circ$, $[AH] \\perp [BC]$, $|AH| = ${h}$ ve $|BH| = ${p}$ olduğuna göre $|BC|$ kaçtır?`,
          viz: okl(p, k, { p: `${p}`, h: `${h}`, a: '?' }),
          ans: p + k,
          wrong: [k, h + p, (h * h) / p + h, p + k + 1],
          sol: [`$h^2 = p \\cdot k$: $${h * h} = ${p} \\cdot k$`, `$k = ${k}$`, `$|BC| = ${p} + ${k} = ${p + k}$`],
        });
      return numQ({
        text: `$ABC$ dik üçgeninde $m(\\widehat{A}) = 90^\\circ$ ve $[AH] \\perp [BC]$. $|AH| = ${h}$, $|BC| = ${p + k}$ ve $|BH| < |HC|$ olduğuna göre $|BH|$ kaçtır?`,
        viz: okl(p, k, { p: '?', h: `${h}`, a: `${p + k}` }),
        ans: p,
        wrong: [k, (p + k) / 2, p + k - h, h - p > 0 && h - p !== p ? h - p : p + 1],
        sol: [`$|BH| = x$ olsun: $|HC| = ${p + k} - x$`, `$h^2 = p \\cdot k$: $x(${p + k} - x) = ${h * h}$`, `$x^2 - ${p + k}x + ${h * h} = 0$`, `$(x - ${p})(x - ${k}) = 0$`, `$|BH| < |HC|$ olduğundan $|BH| = ${p}$`],
      });
    },
    // c² = p · a, b² = k · a
    (r, lv) => {
      const t = r.int(1, 3);
      const sw = r.bool();
      // 3-4-5 family scaled by 5t: p = 9t, k = 16t (or swapped)
      const p = (sw ? 16 : 9) * t;
      const k = (sw ? 9 : 16) * t;
      const c = (sw ? 20 : 15) * t;
      const b = (sw ? 15 : 20) * t;
      const a = 25 * t;
      const h = 12 * t;
      if (lv === 1)
        return numQ({
          text: `$ABC$ dik üçgeninde $m(\\widehat{A}) = 90^\\circ$, $[AH] \\perp [BC]$, $|BH| = ${p}$ ve $|HC| = ${k}$ olduğuna göre $|AB|$ kaçtır?`,
          viz: okl(p, k, { p: `${p}`, k: `${k}`, c: '?' }),
          ans: c,
          wrong: [b, h, p + k, Math.sqrt(p * p + k * k) > 0 && isInt(Math.sqrt(p * a)) ? c + 5 : c + 3],
          sol: [`$a = ${p} + ${k} = ${a}$`, `$|AB|^2 = p \\cdot a = ${p} \\cdot ${a} = ${p * a}$`, `$|AB| = ${c}$`],
        });
      if (lv === 2)
        return numQ({
          text: `$ABC$ dik üçgeninde $m(\\widehat{A}) = 90^\\circ$, $[AH] \\perp [BC]$, $|AB| = ${c}$ ve $|BH| = ${p}$ olduğuna göre $|HC|$ kaçtır?`,
          viz: okl(p, k, { p: `${p}`, k: '?', c: `${c}` }),
          ans: k,
          wrong: [a, h, (c * c) / k > 0 ? Math.round((c * c) / k) : k + 1, k + 2],
          sol: [`$c^2 = p \\cdot a$: $${c * c} = ${p} \\cdot a$`, `$a = ${a}$`, `$|HC| = ${a} - ${p} = ${k}$`],
        });
      const askB = r.bool();
      return numQ({
        text: `$ABC$ dik üçgeninde $m(\\widehat{A}) = 90^\\circ$, $[AH] \\perp [BC]$, $|AH| = ${h}$ ve $|AB| = ${c}$ olduğuna göre ${askB ? '$|AC|$' : '$|HC|$'} kaçtır?`,
        viz: okl(p, k, { h: `${h}`, c: `${c}`, ...(askB ? { b: '?' } : { k: '?' }) }),
        ans: askB ? b : k,
        wrong: askB ? [a, k, Math.round(Math.sqrt(c * c + h * h)), b + 5] : [p, a, b, k + 3],
        sol: [`$ABH$ dik üçgeninde: $|BH| = \\sqrt{${c * c} - ${h * h}} = ${p}$`, `$c^2 = p \\cdot a$: $${c * c} = ${p} \\cdot a$, yani $a = ${a}$`, askB ? `$b^2 = k \\cdot a = ${k} \\cdot ${a} = ${b * b}$, $|AC| = ${b}$` : `$|HC| = ${a} - ${p} = ${k}$`],
      });
    },
    // a · h = b · c
    (r, lv) => {
      // 3-4-5 family: every length is a terminating decimal
      const t = r.int(1, 6);
      const sw = r.bool();
      const [c, b, a] = sw ? [4 * t, 3 * t, 5 * t] : [3 * t, 4 * t, 5 * t];
      const h = (b * c) / a;
      const p = (c * c) / a;
      const k = a - p;
      if (lv === 1)
        return numQ({
          text: `Dik kenarları $${c}$ ve $${b}$ olan dik üçgende hipotenüse ait yükseklik kaçtır?`,
          viz: okl(p, k, { c: `${c}`, b: `${b}`, h: '?' }),
          ans: h,
          wrong: [(b * c) / 2, a / 2, b * c, (b + c) / 2],
          sol: [`Hipotenüs: $a = ${a}$`, `$a \\cdot h = b \\cdot c$: $${a}h = ${b * c}$`, `$h = ${tex(h)}$`],
        });
      if (lv === 2)
        return numQ({
          text: `Dik kenarları $${c}$ ve $${b}$ olan $ABC$ dik üçgeninde $m(\\widehat{A}) = 90^\\circ$ ve $[AH] \\perp [BC]$. $|AB| = ${c}$ ise $|BH|$ kaçtır?`,
          viz: okl(p, k, { c: `${c}`, b: `${b}`, p: '?' }),
          ans: p,
          wrong: [k, h, c / 2, (b * b) / a === p ? p + 1 : (b * b) / a],
          sol: [`Hipotenüs: $a = ${a}$`, `$c^2 = p \\cdot a$: $${c * c} = ${a}p$`, `$|BH| = ${tex(p)}$`],
        });
      const S = (b * c) / 2;
      return numQ({
        text: `Alanı $${tex(S)}$ birimkare olan bir dik üçgenin hipotenüsü $${a}$ birimdir. Hipotenüse ait yükseklik kaçtır?`,
        viz: okl(p, k, { h: '?', a: `${a}` }, 'Şekil ölçekli değildir.'),
        ans: h,
        wrong: [S / a, (4 * S) / a, a / 2, 2 * S],
        sol: [`Alan $= \\frac{a \\cdot h}{2}$`, `$${tex(S)} = \\frac{${a} \\cdot h}{2}$`, `$h = \\frac{2 \\cdot ${tex(S)}}{${a}} = ${tex(h)}$`],
      });
    },
  ],
};
// ---------------------------------------------------------------- İkizkenar üçgen
/** isosceles triangle with the apex angle `a` at A(0, h) and the legs `s`: B(−w, 0), C(w, 0) */
function iso(a: number, s: number): { A: P; B: P; C: P } {
  const w = r3(s * Math.sin((a / 2) * RAD));
  const h = r3(s * Math.cos((a / 2) * RAD));
  return { A: [0, h], B: [-w, 0], C: [w, 0] };
}
const isoGeo = (a: number, s: number, extra: Partial<Geo> = {}): Geo => ({ t: 'geo', pts: iso(a, s), polys: ['ABC'], segs: [{ s: 'AB', tick: 1 }, { s: 'AC', tick: 1 }], ...extra });
/** [base half m, height h, leg s] of the isosceles triangles with whole numbers */
const ISO: [number, number, number][] = [
  [3, 4, 5],
  [4, 3, 5],
  [5, 12, 13],
  [12, 5, 13],
  [8, 15, 17],
  [15, 8, 17],
  [6, 8, 10],
  [8, 6, 10],
];

const ikizkenar: Lesson = {
  id: 'geo-ikizkenar',
  goal: 'İkizkenar üçgenin açı ve yükseklik özelliklerini nedeniyle bilir, açı ve uzunluk sorularında kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir çadırın iki yan ipi eşit uzunlukta ve aynı direğin tepesine bağlı. İplerin yerle yaptığı açılar eşit mi?\n\nEşitse, birini ölçmek yeter. Bu dersin sorusu budur: iki kenar eşit olunca üçgende başka neler eşit olur?',
      viz: isoGeo(70, 4, { hide: ['A', 'B', 'C'], angles: [{ a: 'CBA', label: '?' }, { a: 'ACB', label: '?' }] }),
    },
    {
      k: 'explain',
      text: 'İki kenarı eş olan üçgene **ikizkenar üçgen** denir. Eş kenarların birleştiği köşe **tepe**, karşısındaki kenar **taban**dır.\n\nÜçgeni tepeden katla: eş kenarlar üst üste gelir, $B$ ile $C$ çakışır. Bu yüzden **taban açıları eşittir**.',
      viz: isoGeo(50, 4, { segs: [{ s: 'AB', tick: 1 }, { s: 'AC', tick: 1 }, { s: 'BC', label: 'taban' }], angles: [{ a: 'CBA', label: 'α' }, { a: 'ACB', label: 'α' }] }),
      rule: 'İkizkenar üçgende taban açıları eşittir.',
    },
    {
      k: 'quiz',
      text: '$|AB| = |AC|$ olan $ABC$ üçgeninde tepe açısı $m(\\widehat{A}) = 40^\\circ$ ise $m(\\widehat{B})$ kaç derecedir?',
      viz: isoGeo(40, 5, { angles: [{ a: 'BAC', label: '40°' }, { a: 'CBA', label: '?' }] }),
      options: ['$140^\\circ$', '$40^\\circ$', '$70^\\circ$', '$50^\\circ$'],
      answer: 2,
      why: 'Taban açıları eşit: $2x + 40 = 180$, $x = 70^\\circ$. $140$: ikiye bölmeyi unutmak. $50$: $90 - 40$ yapmak.',
    },
    {
      k: 'explain',
      text: 'Tersi de doğrudur: iki açısı eşit olan üçgende bu açıların karşısındaki kenarlar eşittir.\n\nNeden? Kenarlardan biri daha uzun olsaydı, "büyük kenar karşısında büyük açı" kuralıyla karşısındaki açı da büyük olurdu.',
      viz: { ...isoGeo(80, 4), segs: [{ s: 'AB', label: '?' }, { s: 'AC', label: '7' }], angles: [{ a: 'CBA', label: '50°' }, { a: 'ACB', label: '50°' }] },
      rule: 'İki açısı eşit olan üçgen ikizkenardır: eşit açıların karşısındaki kenarlar eşittir.',
    },
    {
      k: 'example',
      text: '$|AB| = |AC|$, $m(\\widehat{A}) = 40^\\circ$. $D$ noktası $[AC]$ üzerinde ve $|BD| = |BC|$. $m(\\widehat{ABD})$ kaç derecedir?',
      viz: (() => {
        const p = iso(40, 5);
        const D = pol(2 * p.C[0], 40, p.B);
        return { t: 'geo', pts: { ...p, D }, polys: ['ABC'], segs: [{ s: 'BD', tick: 2 }, { s: 'BC', tick: 2 }, { s: 'AB', tick: 1 }, { s: 'AC', tick: 1 }], angles: [{ a: 'BAC', label: '40°' }, { a: 'DBA', label: '?' }] } satisfies Geo;
      })(),
      lines: ['$ABC$ ikizkenar: $m(\\widehat{B}) = m(\\widehat{C}) = (180 - 40) : 2 = 70^\\circ$', '$BDC$ de ikizkenar ($|BD| = |BC|$): $m(\\widehat{BDC}) = m(\\widehat{C}) = 70^\\circ$', '$m(\\widehat{DBC}) = 180 - 70 - 70 = 40^\\circ$', '$m(\\widehat{ABD}) = 70 - 40 = 30^\\circ$'],
    },
    {
      k: 'explain',
      text: 'Tepeden tabana dikme indir: $H$. $ABH$ ve $ACH$ dik üçgenlerinde hipotenüsler eş, $[AH]$ ortak. Pisagor\'dan $|BH| = |HC|$.\n\nİki üçgen eştir; öyleyse $\\widehat{BAH} = \\widehat{HAC}$. Yani bu yükseklik aynı zamanda **açıortay** ve **kenarortaydır**.',
      viz: (() => {
        const p = iso(70, 4);
        return { t: 'geo', pts: { ...p, H: [0, 0] }, polys: ['ABC'], segs: [{ s: 'AB', tick: 1 }, { s: 'AC', tick: 1 }, { s: 'AH', dash: true }, { s: 'BH', tick: 2 }, { s: 'HC', tick: 2 }], rights: ['AHC'], angles: [{ a: 'BAH', label: 'θ' }, { a: 'HAC', label: 'θ' }] } satisfies Geo;
      })(),
      rule: 'İkizkenar üçgende tepeden tabana inen yükseklik, aynı zamanda açıortay ve kenarortaydır.',
    },
    {
      k: 'input',
      text: '$|AB| = |AC| = 13$ ve $|BC| = 10$ olan üçgende $A$ köşesinden tabana inen yükseklik kaçtır?',
      viz: { t: 'geo', pts: { A: [0, 12], B: [-5, 0], C: [5, 0], H: [0, 0] }, polys: ['ABC'], segs: [{ s: 'AB', label: '13' }, { s: 'AC', label: '13' }, { s: 'BC', label: '10' }, { s: 'AH', dash: true, label: '?' }], rights: ['AHC'] },
      answer: 12,
      hints: ['Yükseklik tabanı ikiye böler: $|BH| = 5$.', '$ABH$ dik üçgeninde $13^2 = 5^2 + h^2$.'],
      solution: '$|BH| = 5$. $h^2 = 169 - 25 = 144$, $h = 12$ ($5, 12, 13$ üçlüsü).',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '"Bir açısı $50^\\circ$ olan ikizkenar üçgen" denirse iki durum vardır:\n\n- $50^\\circ$ tepe açısıysa taban açıları $65^\\circ$.\n- $50^\\circ$ taban açısıysa tepe açısı $80^\\circ$.\n\nSoru hangi açının tepe olduğunu söylemiyorsa iki durumu da dene.',
    },
    {
      k: 'explain',
      text: 'Tabandaki bir $P$ noktasından yan kenarlara dikmeler indir: $x$ ve $y$. Alanı iki parçadan yaz: $\\frac{|AB| \\cdot x}{2} + \\frac{|AC| \\cdot y}{2}$.\n\n$|AB| = |AC|$ olduğundan $x + y$, $B$\'den $[AC]$\'ye inen yüksekliğe eşittir. $P$\'yi kaydır.',
      viz: {
        t: 'dyn',
        param: { label: 'P noktası', min: -2.5, max: 2.5, step: 0.5, value: -1 },
        view: (t) => {
          const A: P = [0, 4];
          const B: P = [-3, 0];
          const C: P = [3, 0];
          const Pp: P = [t, 0];
          return { t: 'geo', pts: { A, B, C, P: Pp, E: foot(Pp, A, B), F: foot(Pp, A, C) }, polys: ['ABC'], segs: [{ s: 'PE', label: 'x', dash: true }, { s: 'PF', label: 'y', dash: true }], rights: ['PEA', 'PFA'] };
        },
        caption: (t) => `$x = ${tex(r3(0.8 * (t + 3)))}$, $y = ${tex(r3(0.8 * (3 - t)))}$, $x + y = 4,8$: $P$ değişse de toplam aynı.`,
      },
      rule: 'İkizkenar üçgende tabandaki bir noktadan yan kenarlara inen dikmelerin toplamı, yan kenara ait yüksekliğe eşittir.',
    },
    {
      k: 'quiz',
      text: '$|AB| = |AC| = 10$ ve $|BC| = 12$. $P$ noktası $[BC]$ üzerinde, $P$\'den $[AB]$ ve $[AC]$\'ye inen dikmeler $x$ ve $y$. $x + y$ kaçtır?',
      viz: (() => {
        const A: P = [0, 8];
        const B: P = [-6, 0];
        const C: P = [6, 0];
        const Pp: P = [-2, 0];
        return { t: 'geo', pts: { A, B, C, P: Pp, E: foot(Pp, A, B), F: foot(Pp, A, C) }, polys: ['ABC'], segs: [{ s: 'AB', label: '10' }, { s: 'AC', label: '10' }, { s: 'BC', label: '12' }, { s: 'PE', label: 'x', dash: true }, { s: 'PF', label: 'y', dash: true }], rights: ['PEA', 'PFA'] } satisfies Geo;
      })(),
      options: ['$8$', '$9,6$', '$4,8$', '$12$', '$6$'],
      answer: 1,
      why: 'Tepeden yükseklik $\\sqrt{100 - 36} = 8$, alan $\\frac{12 \\cdot 8}{2} = 48$. $\\frac{10(x + y)}{2} = 48$, $x + y = 9,6$. $8$: tabana inen yüksekliği yazmak.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Taban açılarının eşitliği Elementler\'in birinci kitabında ispatlanır. Bu ispat Orta Çağ\'da "eşeklerin köprüsü" (pons asinorum) adını aldı: onu geçemeyen öğrenci geometride ilerleyemez sayılırdı.\n\nAnlatılana göre sonucu ilk bilen Thales\'ti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Beşik çatıda iki eğik kiriş eşit uzunluktadır; iki yandaki eğim açıları da bu yüzden eşittir.\n- A biçimli merdivenin iki ayağı eşit açılırsa merdiven dik durur; tepeden inen çekül, tabanın tam ortasına düşer.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Taban açıları eşittir; iki açısı eşit üçgen ikizkenardır.\n- Tepeden inen yükseklik = açıortay = kenarortay.\n- Tabandaki noktadan dikmeler toplamı = yan kenara ait yükseklik.\n\nKarıştırma: verilen açı **tepe** mi **taban** mı? Soru söylemiyorsa iki durumu da dene.',
    },
  ],
  gens: [
    // angles
    (r, lv) => {
      if (lv === 1) {
        const top = 2 * r.int(10, 70);
        const fromTop = r.bool();
        const base = (180 - top) / 2;
        return numQ({
          text: fromTop ? `$|AB| = |AC|$ olan $ABC$ üçgeninde $m(\\widehat{A}) = ${top}^\\circ$ ise $m(\\widehat{B})$ kaç derecedir?` : `$|AB| = |AC|$ olan $ABC$ üçgeninde $m(\\widehat{B}) = ${base}^\\circ$ ise $m(\\widehat{A})$ kaç derecedir?`,
          viz: isoGeo(top, 5, { angles: fromTop ? [{ a: 'BAC', label: `${top}°` }, { a: 'CBA', label: '?' }] : [{ a: 'BAC', label: '?' }, { a: 'CBA', label: `${base}°` }] }),
          ans: fromTop ? base : top,
          wrong: fromTop ? [180 - top, 90 - top / 2 === base ? top : 90 - top / 2, top, base + 10] : [180 - base, 90 - base, base, 180 - 3 * base > 0 ? 180 - 3 * base : top + 10],
          fmt: (x) => `$${tex(x)}^\\circ$`,
          sol: ['Taban açıları eşittir.', fromTop ? `$m(\\widehat{B}) = (180 - ${top}) : 2 = ${base}^\\circ$` : `$m(\\widehat{A}) = 180 - 2 \\cdot ${base} = ${top}^\\circ$`],
        });
      }
      if (lv === 2) {
        const b = r.int(40, 58);
        const top = 180 - 2 * b;
        const p = iso(top, 5);
        const dc = r3(p.C[0] / Math.cos(b * RAD));
        const D: P = [r3(p.C[0] - dc), 0];
        return numQ({
          text: `$|AB| = |AC|$ olan $ABC$ üçgeninde $D$ noktası $[BC]$ üzerindedir ve $|AD| = |DC|$. $m(\\widehat{B}) = ${b}^\\circ$ ise $${m('BAD')}$ kaç derecedir?`,
          viz: { t: 'geo', pts: { ...p, D }, polys: ['ABC'], segs: [{ s: 'AD', tick: 2 }, { s: 'DC', tick: 2 }], angles: [{ a: 'CBA', label: `${b}°` }, { a: 'BAD', label: '?' }] },
          ans: 180 - 3 * b,
          wrong: [top, b, 180 - 2 * b - b / 2, 90 - b],
          fmt: (x) => `$${tex(x)}^\\circ$`,
          sol: [`Taban açıları eşit: $m(\\widehat{C}) = ${b}^\\circ$, $m(\\widehat{A}) = 180 - ${2 * b} = ${top}^\\circ$`, `$ADC$ ikizkenar: $${m('DAC')} = m(\\widehat{C}) = ${b}^\\circ$`, `$${m('BAD')} = ${top} - ${b} = ${180 - 3 * b}^\\circ$`],
        });
      }
      const a = 2 * r.int(10, 28);
      const base = (180 - a) / 2;
      const p = iso(a, 5);
      const D = pol(2 * p.C[0], a, p.B);
      const ans = (180 - 3 * a) / 2;
      return numQ({
        text: `$|AB| = |AC|$ olan $ABC$ üçgeninde $D$ noktası $[AC]$ üzerindedir ve $|BD| = |BC|$. $m(\\widehat{A}) = ${a}^\\circ$ ise $${m('ABD')}$ kaç derecedir?`,
        viz: { t: 'geo', pts: { ...p, D }, polys: ['ABC'], segs: [{ s: 'BD', tick: 2 }, { s: 'BC', tick: 2 }], angles: [{ a: 'BAC', label: `${a}°` }, { a: 'DBA', label: '?' }] },
        ans,
        wrong: [a, base, base - a / 2, 180 - 2 * base],
        fmt: (x) => `$${tex(x)}^\\circ$`,
        sol: [`$m(\\widehat{B}) = m(\\widehat{C}) = (180 - ${a}) : 2 = ${base}^\\circ$`, `$BDC$ ikizkenar: $${m('BDC')} = ${base}^\\circ$, $${m('DBC')} = 180 - ${2 * base} = ${a}^\\circ$`, `$${m('ABD')} = ${base} - ${a} = ${ans}^\\circ$`],
      });
    },
    // the height from the apex
    (r, lv) => {
      const [m0, h0, s0] = r.pick(ISO);
      const k = r.int(1, 3);
      const [mm, h, s] = [m0 * k, h0 * k, s0 * k];
      const viz = (ls?: string, lb?: string, lh?: string, note?: string): Geo => ({ t: 'geo', pts: { A: [0, h], B: [-mm, 0], C: [mm, 0], H: [0, 0] }, polys: ['ABC'], segs: [{ s: 'AB', label: ls, tick: 1 as const }, { s: 'AC', tick: 1 as const }, { s: 'BC', label: lb }, { s: 'AH', dash: true, label: lh }], rights: ['AHC'], note });
      if (lv === 1)
        return numQ({
          text: `$|AB| = |AC| = ${s}$ ve $|BC| = ${2 * mm}$ olan üçgende $A$ köşesinden tabana inen yükseklik kaçtır?`,
          viz: viz(`${s}`, `${2 * mm}`, '?'),
          ans: h,
          wrong: [Math.sqrt(s * s - 4 * mm * mm) > 0 && isInt(Math.sqrt(s * s - 4 * mm * mm)) ? Math.sqrt(s * s - 4 * mm * mm) : h + 2, s - mm, s, h + k],
          sol: [`Yükseklik tabanı ikiye böler: $|BH| = ${mm}$`, `$h^2 = ${s}^2 - ${mm}^2 = ${h * h}$`, `$h = ${h}$`],
        });
      if (lv === 2)
        return numQ({
          text: `$|AB| = |AC| = ${s}$ olan üçgende $A$ köşesinden tabana inen yükseklik $${h}$ ise $|BC|$ kaçtır?`,
          viz: viz(`${s}`, '?', `${h}`),
          ans: 2 * mm,
          wrong: [mm, s + h, 2 * (s - h), 2 * mm + 2],
          sol: [`$|BH|^2 = ${s}^2 - ${h}^2 = ${mm * mm}$, $|BH| = ${mm}$`, `Yükseklik tabanı ikiye böler: $|BC| = 2 \\cdot ${mm} = ${2 * mm}$`],
        });
      const Pm = 2 * s + 2 * mm;
      return numQ({
        text: `$|AB| = |AC|$ olan $ABC$ üçgeninin çevresi $${Pm}$, $A$ köşesinden tabana inen yüksekliği $${h}$ birimdir. Üçgenin alanı kaç birimkaredir?`,
        viz: viz('x', '2y', `${h}`, 'Şekil ölçekli değildir.'),
        ans: mm * h,
        wrong: [2 * mm * h, s * h, (Pm * h) / 4, mm * h + h],
        sol: [`Yan kenar $x$, taban $2y$: $2x + 2y = ${Pm}$, yani $x = ${Pm / 2} - y$`, `$x^2 = ${h}^2 + y^2$: $(${Pm / 2} - y)^2 = ${h * h} + y^2$`, `$${(Pm / 2) ** 2} - ${Pm}y = ${h * h}$, yani $y = ${mm}$`, `Alan $= \\frac{2y \\cdot h}{2} = ${mm} \\cdot ${h} = ${mm * h}$`],
      });
    },
    // perpendiculars from a point of the base
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(1, 5);
        const wide = r.bool();
        const [mm, h, s] = wide ? [4 * k, 3 * k, 5 * k] : [3 * k, 4 * k, 5 * k];
        const sum = (2 * mm * h) / s;
        const A: P = [0, h];
        const B: P = [-mm, 0];
        const C: P = [mm, 0];
        const Pp: P = [r3(-mm / 3), 0];
        return numQ({
          text: `$|AB| = |AC| = ${s}$ ve $|BC| = ${2 * mm}$. $P$ noktası $[BC]$ üzerindedir. $P$\'den $[AB]$ ve $[AC]$\'ye inen dikmelerin uzunlukları toplamı kaçtır?`,
          viz: { t: 'geo', pts: { A, B, C, P: Pp, E: foot(Pp, A, B), F: foot(Pp, A, C) }, polys: ['ABC'], segs: [{ s: 'AB', label: `${s}` }, { s: 'AC', label: `${s}` }, { s: 'BC', label: `${2 * mm}` }, { s: 'PE', dash: true }, { s: 'PF', dash: true }], rights: ['PEA', 'PFA'] },
          ans: sum,
          wrong: [h, mm * h / s, 2 * h, s],
          sol: [`Tabana ait yükseklik: $\\sqrt{${s * s} - ${mm * mm}} = ${h}$`, `Alan $= \\frac{${2 * mm} \\cdot ${h}}{2} = ${mm * h}$`, `Dikmeler $x$, $y$: $\\frac{${s}(x + y)}{2} = ${mm * h}$`, `$x + y = ${tex(sum)}$`],
        });
      }
      if (lv === 2) {
        const s = r.int(6, 14);
        const x = r.int(1, Math.floor(s / 2) - 1);
        const y = r.int(1, s - x - 1);
        const sA = (x + y) / s;
        const Aang = Math.asin(sA) / RAD;
        const p = iso(Aang, 4);
        const Pp: P = [r3(p.B[0] * 0.4), 0];
        return numQ({
          text: `$|AB| = |AC| = ${s}$ olan $ABC$ üçgeninde $P$ noktası $[BC]$ üzerindedir. $P$\'den $[AB]$\'ye inen dikme $${x}$, $[AC]$\'ye inen dikme $${y}$ birimdir. $ABC$ üçgeninin alanı kaç birimkaredir?`,
          viz: { t: 'geo', pts: { ...p, P: Pp, E: foot(Pp, p.A, p.B), F: foot(Pp, p.A, p.C) }, polys: ['ABC'], segs: [{ s: 'AB', label: `${s}` }, { s: 'AC', label: `${s}` }, { s: 'PE', dash: true, label: `${x}` }, { s: 'PF', dash: true, label: `${y}` }], rights: ['PEA', 'PFA'], note: 'Şekil ölçekli değildir.' },
          ans: (s * (x + y)) / 2,
          wrong: [s * (x + y), (s * x * y) / 2, ((x + y) * (x + y)) / 2, s * x],
          sol: ['$ABC$ üçgenini $[AP]$ ile ikiye böl.', `$A(ABP) = \\frac{${s} \\cdot ${x}}{2}$, $A(APC) = \\frac{${s} \\cdot ${y}}{2}$`, `Toplam: $\\frac{${s}(${x} + ${y})}{2} = ${tex((s * (x + y)) / 2)}$`],
        });
      }
      // legs 25, base 30 or 40: the sum is always 24
      const wide = r.bool();
      const [mm, h] = wide ? [20, 15] : [15, 20];
      const sinB = h / 25;
      const j = r.int(1, 5);
      const BP = 5 * j;
      const PE = BP * sinB;
      const PF = 24 - PE;
      const A: P = [0, h];
      const B: P = [-mm, 0];
      const C: P = [mm, 0];
      const Pp: P = [-mm + BP, 0];
      return numQ({
        text: `$|AB| = |AC| = 25$ ve $|BC| = ${2 * mm}$. $P$ noktası $[BC]$ üzerinde ve $|BP| = ${BP}$. $P$\'den $[AC]$\'ye inen dikmenin uzunluğu kaçtır?`,
        viz: { t: 'geo', pts: { A, B, C, P: Pp, E: foot(Pp, A, B), F: foot(Pp, A, C) }, polys: ['ABC'], segs: [{ s: 'AB', label: '25' }, { s: 'AC', label: '25' }, { s: 'BP', label: `${BP}` }, { s: 'PE', dash: true }, { s: 'PF', dash: true, label: '?' }], rights: ['PEA', 'PFA'] },
        ans: PF,
        wrong: [PE, 24, h - PE, PF + 2],
        sol: [`Tabana ait yükseklik $${h}$, alan $${mm * h}$; dikmeler toplamı $\\frac{2 \\cdot ${mm * h}}{25} = 24$`, `$BPE$ dik üçgeni $ABH$\'ye benzer: $\\frac{|PE|}{${BP}} = \\frac{${h}}{25}$, $|PE| = ${tex(PE)}$`, `$|PF| = 24 - ${tex(PE)} = ${tex(PF)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Eşkenar üçgen
/** equilateral triangle with side a: B(0, 0), C(a, 0), A(a/2, a√3/2) */
const eq = (a: number): { A: P; B: P; C: P } => ({ A: [a / 2, r3((a * Math.sqrt(3)) / 2)], B: [0, 0], C: [a, 0] });
const eqGeo = (a: number, extra: Partial<Geo> = {}): Geo => ({ t: 'geo', pts: eq(a), polys: ['ABC'], ...extra });
/** P inside the equilateral triangle of side a with its feet on the three sides */
function vivi(a: number, P: P, labs: [string?, string?, string?] = []): Geo {
  const { A, B, C } = eq(a);
  return {
    t: 'geo',
    pts: { A, B, C, P, D: foot(P, B, C), E: foot(P, A, C), F: foot(P, A, B) },
    polys: ['ABC'],
    segs: [
      { s: 'PD', dash: true, label: labs[0] },
      { s: 'PE', dash: true, label: labs[1] },
      { s: 'PF', dash: true, label: labs[2] },
    ],
    rights: ['PDC', 'PEC', 'PFA'],
    hide: ['D', 'E', 'F'],
  };
}

const eskenar: Lesson = {
  id: 'geo-eskenar',
  goal: 'Eşkenar üçgenin açısını, yüksekliğini ve alanını kenardan bulabilir; içteki noktanın kenarlara uzaklıklarını kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Üç eşit çubukla bir üçgen kur. Çubukları nasıl yerleştirirsen yerleştir, hep aynı biçim çıkar.\n\nÖyleyse bu üçgenin her şeyi tek bir sayıya bağlıdır: kenar uzunluğuna. Açısı, yüksekliği ve alanı kenardan hesaplanır.',
      viz: eqGeo(4, { segs: [{ s: 'AB', tick: 1 }, { s: 'BC', tick: 1 }, { s: 'AC', tick: 1 }] }),
    },
    {
      k: 'explain',
      text: 'Üç kenarı eş üçgene **eşkenar üçgen** denir. Her kenar çifti için ikizkenar kuralı geçerlidir: $B = C$ ve $A = B$.\n\nÜç açı eşit, toplamları $180^\\circ$: her biri $60^\\circ$.',
      viz: eqGeo(4, { segs: [{ s: 'AB', tick: 1 }, { s: 'BC', tick: 1 }, { s: 'AC', tick: 1 }], angles: [{ a: 'BAC', label: '60°' }, { a: 'CBA', label: '60°' }, { a: 'ACB', label: '60°' }] }),
      rule: 'Eşkenar üçgenin her açısı 60° olur.',
    },
    {
      k: 'explain',
      text: 'Kenar $a$ olsun. Yükseklik tabanı ikiye böler ve iki 30-60-90 üçgeni oluşturur: hipotenüs $a$, kısa kenar $\\frac{a}{2}$.\n\nYükseklik $60^\\circ$ karşısındadır:\n\n$$h = \\frac{a\\sqrt{3}}{2}$$',
      viz: { t: 'geo', pts: { ...eq(4), H: [2, 0] }, polys: ['ABC'], segs: [{ s: 'AB', label: 'a' }, { s: 'BH', label: 'a/2' }, { s: 'AH', dash: true, label: 'h' }], rights: ['AHC'], angles: [{ a: 'CBA', label: '60°' }] },
      rule: 'Kenarı a olan eşkenar üçgenin yüksekliği h = a√3 / 2 olur.',
    },
    {
      k: 'quiz',
      text: 'Kenarı $8$ birim olan eşkenar üçgenin yüksekliği kaç birimdir?',
      viz: { t: 'geo', pts: { ...eq(8), H: [4, 0] }, polys: ['ABC'], segs: [{ s: 'BC', label: '8' }, { s: 'AH', dash: true, label: '?' }], rights: ['AHC'] },
      options: ['$8\\sqrt{3}$', '$4\\sqrt{3}$', '$4$', '$16\\sqrt{3}$'],
      answer: 1,
      why: '$h = \\frac{8\\sqrt{3}}{2} = 4\\sqrt{3}$. $8\\sqrt{3}$: ikiye bölmeyi unutmak. $4$: yalnız taban yarısı.',
    },
    {
      k: 'explain',
      text: 'Alan $= \\frac{\\text{taban} \\cdot \\text{yükseklik}}{2}$. Taban $a$, yükseklik $\\frac{a\\sqrt{3}}{2}$:\n\n$$A = \\frac{a^2\\sqrt{3}}{4}$$\n\nKenar 2 katına çıkınca alan 4 katına çıkar. Sürgüyle dene.',
      viz: {
        t: 'dyn',
        param: { label: 'Kenar a', min: 2, max: 8, step: 2, value: 4 },
        view: (a) => eqGeo(a, { segs: [{ s: 'BC', label: `${a}` }], texts: [{ at: [a / 2, a * 0.3], s: `${(a * a) / 4}√3` }] }),
        caption: (a) => `$a = ${a}$: alan $= \\frac{${a * a}\\sqrt{3}}{4} = ${rt((a * a) / 4, 3)}$`,
      },
      rule: 'Kenarı a olan eşkenar üçgenin alanı a²√3 / 4 olur.',
    },
    {
      k: 'example',
      text: 'Alanı $9\\sqrt{3}$ birimkare olan eşkenar üçgenin kenarı ve yüksekliği kaçtır?',
      viz: eqGeo(6, { segs: [{ s: 'BC', label: 'a' }] }),
      lines: ['$\\frac{a^2\\sqrt{3}}{4} = 9\\sqrt{3}$', 'İki yanı $\\sqrt{3}$\'e böl: $\\frac{a^2}{4} = 9$', '$a^2 = 36$, yani $a = 6$', '$h = \\frac{6\\sqrt{3}}{2} = 3\\sqrt{3}$'],
    },
    {
      k: 'input',
      text: 'Yüksekliği $6\\sqrt{3}$ birim olan eşkenar üçgenin kenarı kaç birimdir?',
      answer: 12,
      hints: ['$\\frac{a\\sqrt{3}}{2} = 6\\sqrt{3}$ yaz.', 'İki yanı $\\sqrt{3}$\'e böl: $\\frac{a}{2} = 6$.'],
      solution: '$\\frac{a\\sqrt{3}}{2} = 6\\sqrt{3}$ ise $\\frac{a}{2} = 6$, $a = 12$.',
    },
    {
      k: 'explain',
      text: 'İçteki bir $P$ noktasını köşelere birleştir; üçgen üç parçaya bölünür. Alanlar: $\\frac{a x}{2} + \\frac{a y}{2} + \\frac{a z}{2} = \\frac{a h}{2}$.\n\n$a$\'ları sadeleştir: $x + y + z = h$. $P$ içeride nerede olursa olsun toplam aynıdır.',
      viz: {
        t: 'dyn',
        param: { label: 'P noktası', min: 1.5, max: 4.5, step: 0.5, value: 2.5 },
        view: (t) => vivi(6, [t, 1.5], ['x', 'y', 'z']),
        caption: (t) => {
          const { A, B, C } = eq(6);
          const Pp: P = [t, 1.5];
          const d = (q: P) => Math.round(dist(Pp, q) * 100) / 100;
          return `$x \\approx ${tex(d(foot(Pp, B, C)))}$, $y \\approx ${tex(d(foot(Pp, A, C)))}$, $z \\approx ${tex(d(foot(Pp, A, B)))}$; toplam $h = 3\\sqrt{3} \\approx 5,2$`;
        },
      },
      rule: 'Eşkenar üçgenin içindeki bir noktadan kenarlara inen dikmelerin toplamı yüksekliğe eşittir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Yükseklik $\\frac{a\\sqrt{3}}{2}$, alan $\\frac{a^2\\sqrt{3}}{4}$. Birinde $a$, öbüründe $a^2$ var; birinde 2\'ye, öbüründe 4\'e bölünür.\n\nKenarı bulurken iki yandaki $\\sqrt{3}$\'ü sadeleştir; $\\sqrt{3}$ ile çarparak devam etme.',
    },
    {
      k: 'quiz',
      text: 'Eşkenar üçgenin içindeki bir noktanın kenarlara uzaklıkları $2$, $3$ ve $4$ birimdir. Üçgenin alanı kaç birimkaredir?',
      viz: vivi(6, [2.5, 1.3], ['2', '3', '4']),
      options: ['$81$', '$9\\sqrt{3}$', '$54\\sqrt{3}$', '$27\\sqrt{3}$', '$18\\sqrt{3}$'],
      answer: 3,
      why: '$h = 2 + 3 + 4 = 9$. $\\frac{a\\sqrt{3}}{2} = 9$, $a = 6\\sqrt{3}$. Alan $= \\frac{a \\cdot h}{2} = \\frac{6\\sqrt{3} \\cdot 9}{2} = 27\\sqrt{3}$. $54\\sqrt{3}$: ikiye bölmeyi unutmak.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Elementler\'in ilk önermesi, verilen bir doğru parçası üzerine pergel ve cetvelle eşkenar üçgen çizmektir: iki uçtan aynı yarıçaplı iki çember çiz; kesiştikleri nokta tepedir.\n\nİçteki noktanın dikmeleri kuralı ise 17. yüzyılda Viviani\'nin adıyla anılır.',
      viz: { t: 'geo', pts: { B: [0, 0], C: [4, 0], A: [2, r3(2 * Math.sqrt(3))] }, polys: ['ABC'], circles: [{ c: 'B', through: 'C', dash: true }, { c: 'C', through: 'B', dash: true }] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- "Yol ver" trafik levhası eşkenar üçgendir.\n- Bilardoda 15 top, eşkenar üçgen biçimli bir çerçeveyle dizilir.\n- Arı peteğinin her hücresi düzgün altıgendir; altıgen 6 eşkenar üçgene bölünür.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Her açı $60^\\circ$.\n- $h = \\frac{a\\sqrt{3}}{2}$, alan $= \\frac{a^2\\sqrt{3}}{4}$.\n- İçteki noktadan dikmeler toplamı $= h$.\n\nKarıştırma: **yükseklikte** $a$ ve 2, **alanda** $a^2$ ve 4 vardır.',
    },
  ],
  gens: [
    // side and height
    (r, lv) => {
      const mm = r.int(2, 9);
      if (lv === 1)
        return rootQ({
          text: `Kenarı $${2 * mm}$ birim olan eşkenar üçgenin yüksekliği kaç birimdir?`,
          viz: { t: 'geo', pts: { ...eq(4), H: [2, 0] }, polys: ['ABC'], segs: [{ s: 'BC', label: `${2 * mm}` }, { s: 'AH', dash: true, label: '?' }], rights: ['AHC'] },
          ans: [mm, 3],
          wrong: [[2 * mm, 3], [mm, 1], [mm, 2], [mm * mm, 3]],
          sol: [`$h = \\frac{a\\sqrt{3}}{2} = \\frac{${2 * mm}\\sqrt{3}}{2} = ${rt(mm, 3)}$`],
        });
      if (lv === 2) {
        const asInt = r.bool();
        if (asInt)
          return rootQ({
            text: `Yüksekliği $${3 * mm}$ birim olan eşkenar üçgenin kenarı kaç birimdir?`,
            viz: { t: 'geo', pts: { ...eq(4), H: [2, 0] }, polys: ['ABC'], segs: [{ s: 'BC', label: '?' }, { s: 'AH', dash: true, label: `${3 * mm}` }], rights: ['AHC'] },
            ans: [2 * mm, 3],
            wrong: [[6 * mm, 1], [mm, 3], [3 * mm, 3], [6 * mm, 3]],
            sol: [`$\\frac{a\\sqrt{3}}{2} = ${3 * mm}$`, `$a = \\frac{${6 * mm}}{\\sqrt{3}} = \\frac{${6 * mm}\\sqrt{3}}{3} = ${rt(2 * mm, 3)}$`],
          });
        return numQ({
          text: `Yüksekliği $${rt(mm, 3)}$ birim olan eşkenar üçgenin çevresi kaç birimdir?`,
          viz: { t: 'geo', pts: { ...eq(4), H: [2, 0] }, polys: ['ABC'], segs: [{ s: 'BC', label: 'a' }, { s: 'AH', dash: true, label: rl(mm, 3) }], rights: ['AHC'] },
          ans: 6 * mm,
          wrong: [2 * mm, 3 * mm, 9 * mm, 6 * mm + 3],
          sol: [`$\\frac{a\\sqrt{3}}{2} = ${rt(mm, 3)}$ ise $\\frac{a}{2} = ${mm}$, $a = ${2 * mm}$`, `Çevre $= 3a = ${6 * mm}$`],
        });
      }
      const [p, q, ans] = r.pick([
        [3, 5, 7],
        [5, 3, 7],
        [7, 8, 13],
        [8, 7, 13],
        [5, 16, 19],
        [16, 5, 19],
        [6, 10, 14],
        [10, 6, 14],
      ]);
      const a = p + q;
      const { A, B, C } = eq(a);
      return numQ({
        text: `$ABC$ eşkenar üçgeninde $D$ noktası $[BC]$ üzerindedir. $|BD| = ${p}$ ve $|DC| = ${q}$ olduğuna göre $|AD|$ kaçtır?`,
        viz: { t: 'geo', pts: { A, B, C, D: [p, 0], H: [a / 2, 0] }, polys: ['ABC'], segs: [{ s: 'AD', label: '?' }, { s: 'AH', dash: true }, { s: 'BD', label: `${p}` }, { s: 'DC', label: `${q}` }], rights: ['AHC'] },
        ans,
        wrong: [a, ans + 1, ans - 1, Math.max(p, q) + 2],
        sol: [`Kenar $a = ${a}$. $A$\'dan yükseklik indir: $|AH|^2 = \\frac{3a^2}{4} = ${tex((3 * a * a) / 4)}$`, `$H$, $[BC]$\'nin ortası: $|HD| = |${tex(a / 2)} - ${p}| = ${tex(Math.abs(a / 2 - p))}$`, `$|AD|^2 = ${tex((3 * a * a) / 4)} + ${tex((a / 2 - p) ** 2)} = ${ans * ans}$`, `$|AD| = ${ans}$`],
      });
    },
    // area
    (r, lv) => {
      const mm = r.int(2, 8);
      if (lv === 1)
        return rootQ({
          text: `Kenarı $${2 * mm}$ birim olan eşkenar üçgenin alanı kaç birimkaredir?`,
          viz: eqGeo(4, { segs: [{ s: 'BC', label: `${2 * mm}` }] }),
          ans: [mm * mm, 3],
          wrong: [[2 * mm * mm, 3], [mm * mm, 1], [4 * mm * mm, 3], [mm, 3]],
          sol: [`Alan $= \\frac{a^2\\sqrt{3}}{4} = \\frac{${4 * mm * mm}\\sqrt{3}}{4} = ${rt(mm * mm, 3)}$`],
        });
      if (lv === 2)
        return numQ({
          text: `Alanı $${rt(mm * mm, 3)}$ birimkare olan eşkenar üçgenin kenarı kaç birimdir?`,
          viz: eqGeo(4, { segs: [{ s: 'BC', label: '?' }] }),
          ans: 2 * mm,
          wrong: [mm, mm * mm, 4 * mm, 2 * mm + 1],
          sol: [`$\\frac{a^2\\sqrt{3}}{4} = ${rt(mm * mm, 3)}$`, `$\\sqrt{3}$\'leri sadeleştir: $a^2 = ${4 * mm * mm}$`, `$a = ${2 * mm}$`],
        });
      return rootQ({
        text: `Yüksekliği $${3 * mm}$ birim olan eşkenar üçgenin alanı kaç birimkaredir?`,
        viz: { t: 'geo', pts: { ...eq(4), H: [2, 0] }, polys: ['ABC'], segs: [{ s: 'AH', dash: true, label: `${3 * mm}` }], rights: ['AHC'] },
        ans: [3 * mm * mm, 3],
        wrong: [[6 * mm * mm, 3], [9 * mm * mm, 1], [9 * mm * mm, 3], [3 * mm * mm, 1]],
        sol: [`$\\frac{a\\sqrt{3}}{2} = ${3 * mm}$, yani $a = ${rt(2 * mm, 3)}$`, `Alan $= \\frac{a \\cdot h}{2} = \\frac{${rt(2 * mm, 3)} \\cdot ${3 * mm}}{2} = ${rt(3 * mm * mm, 3)}$`],
      });
    },
    // a point inside: the perpendiculars add up to the height
    (r, lv) => {
      if (lv === 1) {
        const mm = r.int(2, 9);
        return rootQ({
          text: `Kenarı $${2 * mm}$ birim olan eşkenar üçgenin içindeki bir noktadan kenarlara inen dikmelerin uzunlukları toplamı kaçtır?`,
          viz: vivi(6, [2.6, 1.4]),
          ans: [mm, 3],
          wrong: [[2 * mm, 3], [3 * mm, 1], [2 * mm, 1], [mm * mm, 3]],
          sol: ['Dikmelerin toplamı yüksekliğe eşittir.', `$h = \\frac{${2 * mm}\\sqrt{3}}{2} = ${rt(mm, 3)}$`],
        });
      }
      if (lv === 2) {
        const mm = r.int(2, 6);
        const h = 3 * mm;
        const x = r.int(1, h - 3);
        const y = r.int(1, h - x - 1);
        const z = h - x - y;
        return numQ({
          text: `Kenarı $${rt(2 * mm, 3)}$ birim olan eşkenar üçgenin içindeki bir noktadan iki kenara inen dikmeler $${x}$ ve $${y}$ birimdir. Üçüncü kenara inen dikme kaç birimdir?`,
          viz: vivi(6, [2.6, 1.4], [`${x}`, `${y}`, '?']),
          ans: z,
          wrong: [2 * mm - x - y > 0 ? 2 * mm - x - y : z + 2, h, x + y, z + 1],
          sol: [`Yükseklik: $h = \\frac{${rt(2 * mm, 3)} \\cdot \\sqrt{3}}{2} = \\frac{${6 * mm}}{2} = ${h}$`, 'Dikmelerin toplamı yüksekliğe eşittir.', `$${x} + ${y} + z = ${h}$, yani $z = ${z}$`],
        });
      }
      const n = r.int(2, 5);
      const h = 3 * n;
      const x = r.int(1, h - 3);
      const y = r.int(1, h - x - 1);
      const z = h - x - y;
      return rootQ({
        text: `Eşkenar üçgenin içindeki bir noktanın kenarlara uzaklıkları $${x}$, $${y}$ ve $${z}$ birimdir. Üçgenin alanı kaç birimkaredir?`,
        viz: vivi(6, [2.6, 1.4], [`${x}`, `${y}`, `${z}`]),
        ans: [3 * n * n, 3],
        wrong: [[6 * n * n, 3], [9 * n * n, 1], [9 * n * n, 3], [n * n, 3]],
        sol: [`Dikmelerin toplamı yüksekliktir: $h = ${h}$`, `$\\frac{a\\sqrt{3}}{2} = ${h}$, yani $a = ${rt(2 * n, 3)}$`, `Alan $= \\frac{a \\cdot h}{2} = \\frac{${rt(2 * n, 3)} \\cdot ${h}}{2} = ${rt(3 * n * n, 3)}$`],
      });
    },
  ],
};

export default [dikUcgen, ozelUclu, oklid, ikizkenar, eskenar] satisfies Lesson[];
