// İlkokul · Toplama ve çıkarma
import type { Geo, GridViz, Lesson } from '../types';
import { numQ, mcq } from '../../core/q';
import { tex } from '../../core/num';

/** Kareli kâğıtta onluk ve birlik: her bütün onluk 10 karelik yeşil bir çubuk, her birlik tek turuncu kare.
 *  Çubuklar üstten dizilir (`skip`: üstte boş bırakılan satır), birlikler çubukların altında onar onar sıralanır. */
const onlukBirlik = (tens: number, ones: number, skip = 0): GridViz => {
  const h = 4;
  const cells: [number, number][] = [];
  for (let i = 0; i < ones; i++) cells.push([i % 10, h - 1 - skip - tens - Math.floor(i / 10)]);
  return {
    t: 'grid',
    w: 10,
    h,
    rects: Array.from({ length: tens }, (_, i) => ({ x: 0, y: h - 1 - skip - i, w: 10, h: 1, tone: 'ok' as const, label: '10' })),
    cells,
  };
};

/** İki sayı ve aralarında gidiş-dönüş okları: ters işlemin resmi. Üstteki ok gidiş, alttaki ok dönüş. */
const gidisDonus = (a: string, b: string, go: string, back: string): Geo => ({
  t: 'geo',
  pts: { A: [0, 0], B: [6, 0], C: [1.3, 0.8], D: [4.7, 0.8], E: [4.7, -0.8], F: [1.3, -0.8] },
  ellipses: [
    { c: 'A', rx: 1.1, ry: 0.75, tone: 'acc', fill: 'acc' },
    { c: 'B', rx: 1.1, ry: 0.75, tone: 'ok', fill: 'ok' },
  ],
  segs: [
    { s: 'CD', arrow: true, label: go, tone: 'acc' },
    { s: 'EF', arrow: true, label: back, tone: 'info' },
  ],
  texts: [
    { at: [0, 0], s: a },
    { at: [6, 0], s: b },
  ],
  hide: ['A', 'B', 'C', 'D', 'E', 'F'],
});

// ---------------------------------------------------------------- Toplama nedir?
const toplama: Lesson = {
  id: 'ilk-toplama',
  goal: 'İki sayıyı toplayabilir, toplananların yeri değişince toplamın değişmediğini söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Sepette 3 elma var. Annen 5 elma daha koydu. Sepette kaç elma oldu?\n\nİki grubu bir araya getirip saymak gerekir.',
      viz: { t: 'dots', groups: [3, 5], labels: ['3', '5'] },
    },
    {
      k: 'explain',
      text: 'İki grubu birleştirmeye **toplama** denir.\n\n$+$ işareti "artı", $=$ işareti "eşittir" diye okunur.\n\n$$3 + 5 = 8$$',
      viz: { t: 'dots', groups: [3, 5], labels: ['3', '5'] },
      rule: 'Birleştirmek toplamaktır: $3 + 5 = 8$',
    },
    {
      k: 'quiz',
      text: 'Tahtada iki grup var. İkisini birleştirirsen kaç pul olur?',
      viz: { t: 'dots', groups: [4, 3], labels: ['4', '3'] },
      options: ['$6$', '$8$', '$7$', '$1$'],
      answer: 2,
      why: '4 pul ile 3 pulu birleştirdik: $4 + 3 = 7$. $1$, çıkarmanın sonucudur; burada birleştiriyoruz.',
    },
    {
      k: 'explain',
      text: 'Toplamayı sayı doğrusunda da gösterebilirsin. 3\'ten başla, 5 adım **ileri** (sağa) say: 4, 5, 6, 7, 8.\n\nVardığın yer toplamdır.',
      viz: { t: 'numline', min: 0, max: 10, marks: [{ x: 3, label: '3' }, { x: 8, label: '8', tone: 'ok' }], jumps: [{ from: 3, to: 8, label: '+5' }] },
      rule: 'Toplamak, sayı doğrusunda sağa doğru ilerlemektir.',
    },
    {
      k: 'input',
      text: '4\'ten başla, sayı doğrusunda 3 adım ileri git. Nereye varırsın?',
      viz: { t: 'numline', min: 0, max: 10, marks: [{ x: 4, label: '4' }] },
      answer: 7,
      hints: ['Sağa doğru say: 5, 6, ...'],
      solution: '$4 + 3 = 7$. Üç adım: 5, 6, 7. Vardığın yer $7$.',
    },
    {
      k: 'explain',
      text: 'Bazı çiftler toplanınca tam **10** eder. Buna 10\'a tamamlama denir.\n\n$$7 + 3 = 10$$\n\nBu çiftleri bilirsen büyük toplamalar kolaylaşır.',
      viz: { t: 'dots', groups: [7, 3], labels: ['7', '3'] },
      rule: 'Toplamı 10 olan çiftler: $1+9$, $2+8$, $3+7$, $4+6$, $5+5$',
    },
    {
      k: 'example',
      text: '$8 + 5$ işlemini 10\'a tamamlayarak yap.',
      viz: { t: 'numline', min: 0, max: 15, labelEvery: 5, marks: [{ x: 8, label: '8' }, { x: 13, label: '13', tone: 'ok' }], jumps: [{ from: 8, to: 10, label: '+2' }, { from: 10, to: 13, label: '+3', tone: 'info' }] },
      lines: ['8\'i 10\'a tamamlamak için 2 gerekir.', '5\'i ikiye böl: $5 = 2 + 3$', 'Önce $8 + 2 = 10$', 'Sonra $10 + 3 = 13$', 'Sonuç: $8 + 5 = 13$'],
    },
    {
      k: 'explain',
      text: 'Sayıların yerini değiştir. Sürgüyü oynat: sayılar yer değiştirir, toplam hep 8 kalır.\n\nToplanan sayılara **toplanan**, sonuca **toplam** denir.',
      viz: {
        t: 'dyn',
        param: { label: 'Soldaki sayı', min: 1, max: 7, value: 3 }, play: true,
        view: (v) => ({ t: 'dots', groups: [v, 8 - v], labels: [String(v), String(8 - v)] }),
        caption: (v) => `$${v} + ${8 - v} = 8$`,
      },
      rule: 'Toplananların yeri değişirse toplam değişmez: $3 + 5 = 5 + 3$',
    },
    {
      k: 'explain',
      text: '$0$ "hiç yok" demektir. Bir sayıya hiçbir şey eklemezsen sayı aynı kalır.\n\n$$6 + 0 = 6 \\qquad 0 + 6 = 6$$',
      viz: { t: 'dots', groups: [6, 0], labels: ['6', '0'] },
      rule: 'Bir sayıya $0$ eklersen sayı değişmez: $6 + 0 = 6$',
    },
    {
      k: 'quiz',
      text: 'Hangi eşitlik **yanlıştır**?',
      options: ['$4 + 6 = 6 + 4$', '$9 + 0 = 9$', '$7 + 3 = 10$', '$5 + 2 = 2 + 6$'],
      answer: 3,
      why: '$5 + 2 = 7$ ama $2 + 6 = 8$. Eşit değiller. Diğer üçü doğrudur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1489',
      who: 'Johannes Widmann',
      text: 'Önceleri "ve" ve "eksik" sözleri yazıyla yazılırdı. Artı ve eksi işaretleri ilk kez Leipzig\'de, Widmann\'ın ticaret hesabı kitabında basıldı.\n\nİşaretler önce sandıkların fazla ve eksik ağırlığını gösterdi.',
    },
    {
      k: 'explain',
      viz: { t: 'numline', min: 0, max: 16, labelEvery: 2, marks: [{ x: 15, label: '15', tone: 'ok' }], jumps: [{ from: 8, to: 10, label: '+2' }, { from: 10, to: 15, label: '+5', tone: 'info' }] },
      tag: 'kullanim',
      text: 'Market fişindeki toplam, maç skoru, cüzdandaki para: hepsi toplamadır.\n\n$8 + 7$ için önce $8 + 2 = 10$ yaparsan işlem hızlanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: { t: 'table', head: ['Toplanan', 'Toplanan', 'Toplam'], rows: [['3', '5', '8'], ['5', '3', '8']] },
      text: '- Toplama, iki grubu birleştirmektir.\n- Toplananların yeri değişirse toplam değişmez.\n- Bir sayıya $0$ eklersen sayı değişmez.\n\nKarıştırma: **toplanan** giren sayılardır, **toplam** sonuçtur.',
    },
  ],
  gens: [
    // add two numbers
    (r, lv) => {
      let a: number;
      let b: number;
      if (lv === 1) {
        a = r.int(1, 6);
        b = r.int(1, 10 - a);
      } else if (lv === 2) {
        a = r.int(6, 9);
        b = r.int(5, 9);
      } else {
        const o = r.int(2, 9);
        a = 10 * r.int(1, 8) + o;
        b = r.int(10 - o, 9);
      }
      const s = a + b;
      return numQ({
        text: `$${a} + ${b}$ işleminin sonucu kaçtır?`,
        viz: lv === 1 ? { t: 'dots', groups: [a, b], labels: [String(a), String(b)] } : undefined,
        ans: s,
        wrong: [s + 1, s - 1, s + 10, s - 10],
        sol: lv === 1 ? [`İki grubu birleştir ve say.`, `$${a} + ${b} = ${s}$`] : ['İlk sayıyı bir sonraki onluğa tamamla.', 'Kalan sayıyı sonra ekle.', `$${a} + ${b} = ${s}$`],
      });
    },
    // the pair that makes ten (twenty, a hundred)
    (r, lv) => {
      const target = lv === 1 ? 10 : lv === 2 ? 20 : 100;
      const a = lv === 1 ? r.int(1, 9) : lv === 2 ? r.int(11, 19) : 10 * r.int(1, 9);
      const b = target - a;
      return numQ({
        text: `$${a} + \\square = ${target}$ eşitliğinde kutuya hangi sayı gelir?`,
        ans: b,
        wrong: [a, target, b + 1, b - 1],
        sol: [`Toplam $${target}$ olmalı. Kayıp sayı: $${target} - ${a} = ${b}$`, `Sağlama: $${a} + ${b} = ${target}$`],
      });
    },
    // order of the addends
    (r, lv) => {
      const a = lv === 1 ? r.int(1, 9) : r.int(10, 49);
      const b = lv === 3 ? r.pick([0, r.int(10, 49)]) : lv === 1 ? r.int(1, 9) : r.int(10, 49);
      const left = r.bool();
      return numQ({
        text: `Kutuya hangi sayı gelir?\n\n$$${left ? `${a} + ${b} = ${b} + \\square` : `${a} + ${b} = \\square + ${a}`}$$`,
        ans: left ? a : b,
        wrong: [a + b, left ? b : a, 0, (left ? a : b) + 1],
        sol: ['Toplananların yeri değişince toplam değişmez.', left ? `Sağ tarafta $${b}$ var. Eksik olan toplanan: $${a}$` : `Sağ tarafta $${a}$ var. Eksik olan toplanan: $${b}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Eldeli toplama
const eldeli: Lesson = {
  id: 'ilk-eldeli',
  goal: 'İki ve üç basamaklı sayıları alt alta yazıp eldeli toplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Ali\'nin 27 bilyesi var. Arkadaşı ona 15 bilye verdi.\n\nBilyeleri tek tek saymak uzun sürer. Sayıları alt alta yazıp basamak basamak toplamak daha hızlıdır.',
      viz: { t: 'blocks', n: 27 },
    },
    {
      k: 'explain',
      text: 'Sayıları alt alta yazarken **basamakları hizala**: birler birlerin, onlar onların altına gelsin.\n\nToplamaya her zaman **birlerden** başla.',
      viz: { t: 'table', head: ['Onlar', 'Birler'], rows: [['2', '3'], ['+ 1', '4']] },
      rule: 'Alt alta toplarken basamakları hizala ve birlerden başla.',
    },
    {
      k: 'explain',
      text: '$7 + 5 = 12$ olur. 12 birlik, 1 onluk ve 2 birliktir.\n\n10 birlik bir araya gelince 1 onluk olur. Bu onluğu onlar basamağına taşırız. Buna **elde** denir.\n\nSürgüyü oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Eklenen birlik', min: 1, max: 9, value: 5 }, play: true,
        view: (v) => ({ t: 'blocks', n: 7 + v }),
        caption: (v) => (7 + v >= 10 ? `$7 + ${v} = ${7 + v}$: 1 onluk ve ${7 + v - 10} birlik. Elde var.` : `$7 + ${v} = ${7 + v}$: 10 birlik olmadı. Elde yok.`),
      },
      rule: '10 birlik 1 onluk eder. Birler toplamı 10 veya fazlaysa 1 onluk elde olarak onlara gider.',
    },
    {
      k: 'quiz',
      viz: { t: 'dots', groups: [8, 6], labels: ['8', '6'] },
      text: 'Birler basamağında $8 + 6 = 14$ çıktı. Kaç yazılır, kaç elde olur?',
      options: ['4 yazılır, 1 elde', '1 yazılır, 4 elde', '14 yazılır, elde yok', '4 yazılır, elde yok'],
      answer: 0,
      why: '14 birlik = 1 onluk ve 4 birlik. 4 birler basamağına yazılır, 1 onluk elde olarak onlara gider.',
    },
    {
      k: 'example',
      text: '$27 + 15$ işlemini alt alta yap.',
      viz: { t: 'table', head: ['Onlar', 'Birler'], rows: [['1 (elde)', ''], ['2', '7'], ['+ 1', '5'], ['4', '2']] },
      lines: ['Birler: $7 + 5 = 12$', '2\'yi yaz, 1 onluğu elde olarak onlara taşı.', 'Onlar: $2 + 1 + 1 = 4$ (elde dahil)', '4\'ü yaz.', 'Sonuç: $27 + 15 = 42$'],
    },
    {
      k: 'input',
      viz: { t: 'table', head: ['Onlar', 'Birler'], rows: [['3', '8'], ['+ 2', '4']] },
      text: '$38 + 24$ işlemini alt alta yap. Sonuç kaç?',
      answer: 62,
      hints: ['Birlerden başla: $8 + 4$.', '$8 + 4 = 12$. 2 yaz, 1 elde. Onlarda elde ile birlikte topla.'],
      solution: 'Birler: $8 + 4 = 12$. 2 yaz, 1 elde. Onlar: $3 + 2 + 1 = 6$. Sonuç $62$.',
    },
    {
      k: 'explain',
      text: 'Üç basamaklı sayılarda aynı kural sürer. 10 onluk 1 yüzlük eder; onlar toplamı 10 veya fazlaysa 1 yüzlük elde olarak yüzlere gider.\n\nSırayla birler, onlar, yüzler.',
      viz: { t: 'blocks', n: 150 },
      rule: 'Onlar toplamı 10 veya fazlaysa 1 yüzlük elde yüzlere gider.',
    },
    {
      k: 'example',
      text: '$268 + 175$ işlemini yap.',
      viz: { t: 'table', head: ['Yüzler', 'Onlar', 'Birler'], rows: [['1', '1', ''], ['2', '6', '8'], ['+ 1', '7', '5'], ['4', '4', '3']] },
      lines: ['Birler: $8 + 5 = 13$. 3 yaz, 1 elde.', 'Onlar: $6 + 7 + 1 = 14$. 4 yaz, 1 elde.', 'Yüzler: $2 + 1 + 1 = 4$. 4 yaz.', 'Sonuç: $268 + 175 = 443$'],
    },
    {
      k: 'explain',
      viz: { t: 'table', head: ['Onlar', 'Birler'], rows: [['2', '7'], ['+ 1', '5'], ['3', '2 (yanlış)']] },
      tag: 'dikkat',
      text: 'En sık hata: eldeyi **unutmak**.\n\n$27 + 15$ işleminde eldeyi unutursan $32$ bulursun. Doğru sonuç $42$\'dir.\n\nEldeyi yazmak için küçük bir yer ayır ve onu topla.',
    },
    {
      k: 'quiz',
      viz: { t: 'table', head: ['Yüzler', 'Onlar', 'Birler'], rows: [['4', '5', '6'], ['+ 2', '8', '7']] },
      text: '$456 + 287$ işleminin sonucu kaçtır?',
      options: ['$633$', '$743$', '$733$', '$643$'],
      answer: 1,
      why: 'Birler: $6 + 7 = 13$, 3 yaz, 1 elde. Onlar: $5 + 8 + 1 = 14$, 4 yaz, 1 elde. Yüzler: $4 + 2 + 1 = 7$. Sonuç $743$. İki elde de unutulursa $633$ çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1642',
      who: 'Blaise Pascal, Rouen',
      text: 'Pascal 19 yaşındaydı. Vergi memuru olan babasının toplama işlerini kolaylaştırmak için dişli çarklı bir makine yaptı.\n\nBir çark 9\'dan 0\'a dönünce yanındaki çarkı bir diş ilerletir. Bu, **elde**dir.',
    },
    {
      k: 'explain',
      viz: { t: 'table', head: ['Binler', 'Yüzler', 'Onlar', 'Birler'], rows: [['', '9', '9', '9'], ['+', '', '', '1'], ['1', '0', '0', '0']] },
      tag: 'kullanim',
      text: 'Arabalardaki eski kilometre sayaçları aynı düzenle çalışır: bir tekerlek 9\'dan 0\'a dönünce yandaki tekerlek bir ilerler.\n\nMarkette alışveriş toplamını da alt alta toplayarak bulabilirsin.',
    },
    {
      k: 'explain',
      viz: { t: 'table', head: ['Onlar', 'Birler'], rows: [['1 (elde)', ''], ['2', '7'], ['+ 1', '5'], ['4', '2']] },
      tag: 'ozet',
      text: '- Alt alta toplarken basamakları hizala.\n- Birlerden başla.\n- 10 veya fazlası olunca 1 elde yan basamağa gider.\n\nKarıştırma: elde toplamda **eklenir**, sonuca ayrıca yazılmaz.',
    },
  ],
  gens: [
    // column addition, more difficult with each level
    (r, lv) => {
      let a: number;
      let b: number;
      if (lv === 1) {
        const o1 = r.int(2, 9);
        const o2 = r.int(10 - o1, 9);
        const t1 = r.int(1, 4);
        const t2 = r.int(1, 4);
        a = 10 * t1 + o1;
        b = 10 * t2 + o2;
      } else if (lv === 2) {
        const o1 = r.int(2, 9);
        const o2 = r.int(10 - o1, 9);
        const t1 = r.int(3, 9);
        const t2 = r.int(10 - t1, 9);
        a = 10 * t1 + o1;
        b = 10 * t2 + o2;
      } else {
        a = r.int(120, 880);
        b = r.int(110, 999 - a);
      }
      const s = a + b;
      return numQ({
        text: `$${a} + ${b}$ işlemini alt alta yap. Sonuç kaçtır?`,
        ans: s,
        wrong: [s - 10, s - 100, s + 10, s - 1],
        sol: [`Basamakları hizala, birlerden başla.`, `Birler basamağında 10 olunca 1 elde yan basamağa gider.`, `$${a} + ${b} = ${s}$`],
      });
    },
    // how much is carried
    (r, lv) => {
      const tensStep = lv === 3;
      const carry = r.bool() ? 1 : 0;
      let a: number;
      let b: number;
      let place: string;
      if (!tensStep) {
        const o1 = r.int(2, 9);
        const o2 = carry ? r.int(10 - o1, 9) : r.int(0, 9 - o1);
        a = 10 * r.int(1, 4) + o1;
        b = 10 * r.int(1, 4) + o2;
        place = 'birler';
      } else {
        const t1 = r.int(2, 9);
        const t2 = carry ? r.int(10 - t1, 9) : r.int(0, 9 - t1);
        a = 100 * r.int(1, 4) + 10 * t1 + r.int(0, 4);
        b = 100 * r.int(1, 4) + 10 * t2 + r.int(0, 4);
        place = 'onlar';
      }
      const col = tensStep ? Math.floor(a / 10) % 10 + (Math.floor(b / 10) % 10) : (a % 10) + (b % 10);
      return numQ({
        text: `$${a} + ${b}$ işleminde ${place} basamağından bir sonraki basamağa **kaç elde** gider?`,
        ans: carry,
        wrong: [1 - carry, col, 2],
        positive: true,
        sol: [`${place[0].toUpperCase()}${place.slice(1)} basamağını topla: $${col}$`, col >= 10 ? '10 veya fazla: 1 elde gider.' : '10\'dan az: elde yok.'],
      });
    },
    // find the right result after a forgotten carry
    (r, lv) => {
      const name = r.pick(['Ali', 'Ece', 'Can', 'Elif']);
      let a: number;
      let b: number;
      if (lv === 1) {
        const o1 = r.int(2, 9);
        a = 10 * r.int(1, 4) + o1;
        b = 10 * r.int(1, 4) + r.int(10 - o1, 9);
      } else if (lv === 2) {
        const o1 = r.int(2, 9);
        a = 10 * r.int(1, 8) + o1;
        b = 10 * r.int(1, 8) + r.int(10 - o1, 9);
      } else {
        const o1 = r.int(2, 9);
        const t1 = r.int(2, 9);
        a = 100 * r.int(1, 4) + 10 * t1 + o1;
        b = 100 * r.int(1, 4) + 10 * r.int(10 - t1, 9) + r.int(10 - o1, 9);
      }
      const s = a + b;
      // the learner forgets the carry from the ones
      const bad = s - 10;
      return numQ({
        text: `${name}, $${a} + ${b}$ işleminde birlerdeki eldeyi unuttu ve $${bad}$ buldu. Doğru sonuç kaçtır?`,
        ans: s,
        wrong: [bad, s + 10, bad - 10, s - 1],
        sol: [`Birler basamağı 10 veya fazla çıkıyor. 1 elde unutulmuş.`, `Eldeyi ekle: $${bad} + 10 = ${s}$`, `Doğru sonuç: $${s}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Çıkarma nedir?
const cikarma: Lesson = {
  id: 'ilk-cikarma',
  goal: 'Bir sayıdan başka bir sayıyı çıkarabilir, iki sayı arasındaki farkı bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Elinde 8 bilye var. 3 bilyeni arkadaşına verdin. Kaç bilyen kaldı?\n\nBir miktardan bir parçayı almak gerekir.',
      viz: { t: 'dots', groups: [8], strike: 3 },
    },
    {
      k: 'explain',
      text: 'Bir miktardan bir parçayı ayırmaya **çıkarma** denir.\n\n$-$ işareti "eksi" diye okunur.\n\n$$8 - 3 = 5$$\n\nÇizilen 3 pul gider, 5 pul kalır.',
      viz: { t: 'dots', groups: [8], strike: 3 },
      rule: 'Ayırmak çıkarmaktır: $8 - 3 = 5$',
    },
    {
      k: 'quiz',
      text: 'Tahtadaki 9 pulun 4\'ü çizildi. Kaç pul kaldı?',
      viz: { t: 'dots', groups: [9], strike: 4 },
      options: ['$13$', '$4$', '$5$', '$6$'],
      answer: 2,
      why: '$9 - 4 = 5$. $13$ sayısı toplamadan çıkar ($9 + 4$); burada pul çıkarıyoruz.',
    },
    {
      k: 'explain',
      text: 'Çıkarmadaki sayıların adları vardır: $8 - 3 = 5$\n\n**Eksilen**: başladığın sayı (8). **Çıkan**: aldığın sayı (3). **Fark**: kalan sonuç (5).',
      viz: { t: 'table', head: ['Eksilen', 'Çıkan', 'Fark'], rows: [['8', '3', '5']] },
      rule: 'Eksilen $-$ çıkan $=$ fark',
    },
    {
      k: 'explain',
      text: 'Sayı doğrusunda çıkarmak, **geri** (sola) saymaktır. 8\'den başla, 5 adım geri say: 7, 6, 5, 4, 3.',
      viz: { t: 'numline', min: 0, max: 10, marks: [{ x: 8, label: '8' }, { x: 3, label: '3', tone: 'ok' }], jumps: [{ from: 8, to: 3, label: '−5' }] },
      rule: 'Çıkarmak, sayı doğrusunda sola doğru geri saymaktır.',
    },
    {
      k: 'input',
      text: '12\'den başla, 4 adım geri git. Nereye varırsın?',
      viz: { t: 'numline', min: 0, max: 12, marks: [{ x: 12, label: '12' }] },
      answer: 8,
      hints: ['Sola doğru say: 11, 10, ...'],
      solution: '$12 - 4 = 8$. Dört adım: 11, 10, 9, 8. Vardığın yer $8$.',
    },
    {
      k: 'explain',
      text: 'Çıkarma "biri ötekinden kaç fazla?" sorusunu da yanıtlar.\n\nAli\'nin 7, Ece\'nin 4 bilyesi var. Eşleştirince 3 bilye artar. Aradaki **fark** 3\'tür.\n\n$$7 - 4 = 3$$',
      viz: { t: 'grid', w: 7, h: 2, rects: [{ x: 0, y: 1, w: 7, h: 1, label: 'Ali 7' }, { x: 0, y: 0, w: 4, h: 1, tone: 'info', label: 'Ece 4' }, { x: 4, y: 0, w: 3, h: 1, tone: 'warn', label: 'fark 3' }] },
      rule: 'İki sayının farkını bulmak için büyükten küçüğü çıkar.',
    },
    {
      k: 'example',
      text: '$15 - 7$ işlemini 10\'dan geçerek yap.',
      viz: { t: 'numline', min: 0, max: 15, labelEvery: 5, marks: [{ x: 8, label: '8', tone: 'ok' }], jumps: [{ from: 15, to: 10, label: '−5' }, { from: 10, to: 8, label: '−2', tone: 'info' }] },
      lines: ['7\'yi ikiye böl: $7 = 5 + 2$', 'Önce $15 - 5 = 10$', 'Sonra $10 - 2 = 8$', 'Sonuç: $15 - 7 = 8$'],
    },
    {
      k: 'explain',
      viz: { t: 'dyn', param: { label: 'Çıkan', min: 0, max: 6, value: 3 }, play: true, view: (v) => ({ t: 'dots', groups: [6], perRow: 6, strike: v }), caption: (v) => (v === 0 ? '$6 - 0 = 6$: hiçbir şey çıkmadı, sayı aynı.' : v === 6 ? '$6 - 6 = 0$: hepsi çıktı, hiç kalmadı.' : `$6 - ${v} = ${6 - v}$`) },
      tag: 'dikkat',
      text: 'Çıkarmada sıra önemlidir. 2 bilyen varsa 5 bilye veremezsin. Bu yüzden büyük sayıdan küçük sayı çıkarılır.\n\nBir sayıdan $0$ çıkarırsan sayı değişmez: $6 - 0 = 6$.\n\nBir sayıdan kendisini çıkarırsan $0$ kalır: $6 - 6 = 0$.',
      rule: 'Büyük sayıdan küçük sayı çıkarılır. $6 - 0 = 6$ ve $6 - 6 = 0$.',
    },
    {
      k: 'quiz',
      viz: { t: 'grid', w: 14, h: 2, rects: [{ x: 0, y: 1, w: 14, h: 1, label: 'Ece 14' }, { x: 0, y: 0, w: 9, h: 1, tone: 'info', label: 'Can 9' }] },
      text: 'Ece\'nin 14, Can\'ın 9 kalemi var. Ece\'nin kaç kalemi fazla?',
      options: ['$23$', '$6$', '$5$', '$9$'],
      answer: 2,
      why: 'Fark için büyükten küçüğü çıkarırız: $14 - 9 = 5$. $23$ toplama sonucudur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1489',
      who: 'Johannes Widmann',
      text: 'Eksi işareti de artı gibi ilk kez Leipzig\'de, Widmann\'ın ticaret hesabı kitabında basıldı. Önce sandıklarda eksik kalan ağırlığı gösterdi.\n\nOndan önce "eksik" sözü yazıyla yazılırdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Para üstü hesaplarken ödediğin paradan fiyatı çıkarırsın. Telefonda kalan şarj, bitmesine kalan gün sayısı da çıkarmayla bulunur.\n\nİki şeyi kıyaslarken de "kaç fazla?" diye çıkarırsın.',
    },
    {
      k: 'explain',
      viz: { t: 'dots', groups: [8], perRow: 4, strike: 3, labels: ['8 − 3 = 5'] },
      tag: 'ozet',
      text: '- Çıkarma, bir miktardan parça ayırmaktır.\n- Eksilen $-$ çıkan $=$ fark.\n- Fark, biri ötekinden kaç fazla olduğunu da söyler.\n\nKarıştırma: **eksilen** büyük olandır, **çıkan** alınan parçadır.',
    },
  ],
  gens: [
    // subtract a smaller number
    (r, lv) => {
      let a: number;
      let b: number;
      if (lv === 1) {
        a = r.int(3, 10);
        b = r.int(1, a - 1);
      } else if (lv === 2) {
        a = r.int(11, 20);
        b = r.int(2, 9);
      } else {
        const o1 = r.int(1, 9);
        const t1 = r.int(3, 9);
        a = 10 * t1 + o1;
        b = 10 * r.int(1, t1 - 1) + r.int(0, o1);
      }
      const s = a - b;
      return numQ({
        text: `$${a} - ${b}$ işleminin sonucu kaçtır?`,
        viz: lv === 1 ? { t: 'dots', groups: [a], strike: b } : undefined,
        ans: s,
        wrong: [a + b, s + 1, s - 1, s + 10],
        sol: lv === 1 ? [`$${a}$ pulun $${b}$ tanesi çizildi.`, `Kalan: $${a} - ${b} = ${s}$`] : lv === 2 ? ['Çıkanı iki parçaya böl, önce 10\'a in.', `$${a} - ${b} = ${s}$`] : [`Birlerden başla, sonra onları çıkar.`, `$${a} - ${b} = ${s}$`],
      });
    },
    // the difference of two amounts
    (r, lv) => {
      const people = [
        ['Ali', 'Ali\'nin'],
        ['Ece', 'Ece\'nin'],
        ['Can', 'Can\'ın'],
        ['Elif', 'Elif\'in'],
      ];
      const items = [
        ['bilye', 'bilyesi'],
        ['kalem', 'kalemi'],
        ['kart', 'kartı'],
        ['çıkartma', 'çıkartması'],
      ];
      const [p1, p2] = r.shuffle(people);
      const item = r.pick(items);
      let a: number;
      let b: number;
      if (lv === 1) {
        a = r.int(5, 12);
        b = r.int(1, a - 1);
      } else if (lv === 2) {
        a = r.int(13, 30);
        b = r.int(5, a - 2);
      } else {
        const o1 = r.int(2, 9);
        const t1 = r.int(4, 9);
        a = 10 * t1 + o1;
        b = 10 * r.int(1, t1 - 1) + r.int(1, o1);
      }
      const s = a - b;
      return numQ({
        text: `${p1[1]} ${a}, ${p2[1]} ${b} ${item[1]} var. Aradaki fark kaçtır?`,
        ans: s,
        wrong: [a + b, s + 1, s - 1, b],
        sol: ['Fark için büyükten küçüğü çıkar.', `$${a} - ${b} = ${s}$`],
      });
    },
    // names of the numbers
    (r, lv) => {
      const role = r.pick(['eksilen', 'çıkan', 'fark']);
      const bMax = lv === 1 ? 9 : lv === 2 ? 49 : 399;
      const aMax = lv === 1 ? 10 : lv === 2 ? 99 : 999;
      const b = r.int(1, bMax);
      const c = r.int(1, aMax - b);
      const a = b + c;
      const ans = role === 'eksilen' ? a : role === 'çıkan' ? b : c;
      const others = role === 'eksilen' ? [b, c] : role === 'çıkan' ? [a, c] : [a, b];
      return numQ({
        text: `$${tex(a)} - ${tex(b)} = ${tex(c)}$ işleminde **${role}** sayı kaçtır?`,
        ans,
        wrong: [...others, a + b, ans + 1],
        sol: [`Eksilen: başlangıç sayısı, $${tex(a)}$.`, `Çıkan: alınan sayı, $${tex(b)}$.`, `Fark: sonuç, $${tex(c)}$.`, `**${role[0].toUpperCase()}${role.slice(1)}** sayı: $${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Onluk bozarak çıkarma
const onlukBozma: Lesson = {
  id: 'ilk-onluk-bozma',
  goal: 'Birler yetmediğinde onluk bozarak iki ve üç basamaklı sayılarda alt alta çıkarma yapabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '32 bilyen var. 15 bilyeni verdin.\n\nBirlerde 2\'den 5 çıkmaz. Bir onluğu açıp 10 birliğe çevirmek gerekir.',
      viz: { t: 'blocks', n: 32 },
    },
    {
      k: 'explain',
      text: '1 onluk, 10 birliğe çevrilebilir. Buna **onluk bozmak** denir.\n\n$32$: 3 onluk 2 birlik. Bir onluk bozunca 2 onluk 12 birlik olur. Sayı değişmedi.',
      viz: {
        t: 'dyn',
        param: { label: 'Bozulan onluk', min: 0, max: 3, value: 1 },
        view: (v) => onlukBirlik(3 - v, 2 + 10 * v),
        caption: (v) => `${3 - v} onluk, ${2 + 10 * v} birlik. Sayı hâlâ $32$.`,
      },
      rule: '1 onluk = 10 birlik. Birler yetmezse 1 onluk bozulur.',
    },
    {
      k: 'quiz',
      viz: { t: 'blocks', n: 45 },
      text: '$45$ sayısında 1 onluk bozulursa kaç onluk ve kaç birlik olur?',
      options: ['4 onluk 15 birlik', '3 onluk 5 birlik', '3 onluk 15 birlik', '4 onluk 5 birlik'],
      answer: 2,
      why: '$45$: 4 onluk 5 birlik. Bir onluk bozulunca 3 onluk kalır. Birlikler $5 + 10 = 15$ olur.',
    },
    {
      k: 'explain',
      text: 'Çıkarmada da sayıları alt alta yaz, basamakları hizala ve birlerden başla.\n\nBirler yetmezse yandaki onluktan bir tane boz.',
      viz: { t: 'table', head: ['Onlar', 'Birler'], rows: [['3', '2'], ['− 1', '5']] },
      rule: 'Alt alta çıkarırken birlerden başla. Birler yetmezse onlardan 1 onluk boz.',
    },
    {
      k: 'example',
      text: '$42 - 17$ işlemini alt alta yap.',
      viz: { t: 'table', head: ['Onlar', 'Birler'], rows: [['3', '12'], ['− 1', '7'], ['2', '5']] },
      lines: ['Birler: 2\'den 7 çıkmaz.', 'Onlardan 1 onluk boz: 4 onluk 3 olur, 2 birlik 12 olur.', 'Birler: $12 - 7 = 5$', 'Onlar: $3 - 1 = 2$', 'Sonuç: $42 - 17 = 25$'],
    },
    {
      k: 'input',
      viz: { t: 'table', head: ['Onlar', 'Birler'], rows: [['5', '4'], ['− 2', '8']] },
      text: '$54 - 28$ işlemini alt alta yap. Sonuç kaç?',
      answer: 26,
      hints: ['Birler: 4\'ten 8 çıkmaz. Bir onluk boz.', 'Birler $14 - 8$ olur. Onlarda 5 onluk 4\'e düştü.'],
      solution: 'Birler: $14 - 8 = 6$. Onlar: $4 - 2 = 2$. Sonuç $26$.',
    },
    {
      k: 'example',
      text: '$354 - 178$ işlemini yap. İki basamakta da bozma gerekir.',
      viz: { t: 'table', head: ['Yüzler', 'Onlar', 'Birler'], rows: [['2', '14', '14'], ['− 1', '7', '8'], ['1', '7', '6']] },
      lines: ['Birler: 4\'ten 8 çıkmaz. Onluk boz: $14 - 8 = 6$. Onlar 5\'ten 4 olur.', 'Onlar: 4\'ten 7 çıkmaz. Yüzlük boz: $14 - 7 = 7$. Yüzler 3\'ten 2 olur.', 'Yüzler: $2 - 1 = 1$', 'Sonuç: $354 - 178 = 176$'],
    },
    {
      k: 'explain',
      text: '$300 - 147$ gibi işlemlerde onlar ve birler sıfırdır; bozacak onluk yok.\n\nÖnce yüzlüğü boz: 3 yüzlük = 2 yüzlük ve 10 onluk. Sonra bir onluğu da boz: 9 onluk ve 10 birlik kalır.',
      viz: { t: 'table', head: ['Yüzler', 'Onlar', 'Birler'], rows: [['3', '0', '0'], ['2', '9', '10']] },
      rule: 'Sıfırlı sayıda yüzlük bozulur: $300$ = 2 yüzlük, 9 onluk, 10 birlik.',
    },
    {
      k: 'example',
      text: '$300 - 147$ işlemini yap.',
      viz: { t: 'table', head: ['Yüzler', 'Onlar', 'Birler'], rows: [['2', '9', '10'], ['− 1', '4', '7'], ['1', '5', '3']] },
      lines: ['$300$ = 2 yüzlük, 9 onluk, 10 birlik.', 'Birler: $10 - 7 = 3$', 'Onlar: $9 - 4 = 5$', 'Yüzler: $2 - 1 = 1$', 'Sonuç: $300 - 147 = 153$'],
    },
    {
      k: 'quiz',
      viz: { t: 'table', head: ['Yüzler', 'Onlar', 'Birler'], rows: [['4', '0', '0'], ['− 2', '5', '6']] },
      text: '$400 - 256$ işleminin sonucu kaçtır?',
      options: ['$256$', '$156$', '$144$', '$244$'],
      answer: 2,
      why: '$400$ = 3 yüzlük, 9 onluk, 10 birlik. Birler: $10 - 6 = 4$. Onlar: $9 - 5 = 4$. Yüzler: $3 - 2 = 1$. Sonuç $144$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1642',
      who: 'Blaise Pascal, Rouen',
      text: 'Pascal, 19 yaşında dişli çarklı bir toplama makinesi yaptı. Bir çark 9\'dan 0\'a dönünce yanındaki çarkı bir diş ilerletir: elde.\n\nÇıkarmada olay tersine işler: bozma, eldenin tersidir.',
    },
    {
      k: 'explain',
      viz: { t: 'numline', min: 30, max: 50, labelEvery: 5, marks: [{ x: 37, label: '37 TL', tone: 'info' }, { x: 50, label: '50 TL', tone: 'ok' }], jumps: [{ from: 37, to: 50, label: '13 TL', tone: 'warn' }] },
      tag: 'kullanim',
      text: 'Para üstü hesabı onluk bozmaktır: 50 TL verip 37 TL\'lik alışveriş yaparsan para üstü $50 - 37 = 13$ TL olur.\n\nBanknot bozmak da aynı fikirdir: 1 onluk, 10 birliğe çevrilir.',
    },
    {
      k: 'explain',
      // 32 − 15, adım adım: onluk boz, birlerden 5 çıkar, onlardan 1 çıkar
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 7, value: 0 },
        play: true,
        view: (v) => (v === 0 ? onlukBirlik(3, 2) : v <= 6 ? onlukBirlik(2, 13 - v) : onlukBirlik(1, 7, 1)),
        caption: (v) =>
          v === 0
            ? '$32$: 3 onluk, 2 birlik. Birlerde 2\'den 5 çıkmaz.'
            : v === 1
              ? '1 onluk bozuldu: 2 onluk, 12 birlik.'
              : v <= 5
                ? `Birlerden ${v - 1} çıktı: ${13 - v} birlik kaldı.`
                : v === 6
                  ? 'Birler: $12 - 5 = 7$'
                  : 'Onlar: $2 - 1 = 1$. Sonuç: $32 - 15 = 17$',
      },
      tag: 'ozet',
      text: '- Birlerden başla.\n- Birler yetmezse 1 onluk boz: 1 onluk = 10 birlik.\n- Sıfırlı sayıda önce soldaki yüzlüğü boz.\n\nKarıştırma: bozunca soldaki basamak **1 azalır**, sağdaki basamak **10 artar**.',
    },
  ],
  gens: [
    // column subtraction with borrowing
    (r, lv) => {
      let a: number;
      let b: number;
      if (lv === 1) {
        const o1 = r.int(0, 7);
        const o2 = r.int(o1 + 1, 9);
        const t1 = r.int(3, 9);
        a = 10 * t1 + o1;
        b = 10 * r.int(1, t1 - 1) + o2;
      } else if (lv === 2) {
        const o1 = r.int(0, 7);
        a = 100 * r.int(3, 9) + 10 * r.int(1, 9) + o1;
        b = 100 * r.int(1, 2) + 10 * r.int(0, 9) + r.int(o1 + 1, 9);
      } else {
        const h = r.int(3, 9);
        const o1 = r.pick([0, r.int(1, 5)]);
        a = 100 * h + o1;
        b = 100 * r.int(1, h - 2) + 10 * r.int(1, 9) + r.int(o1 + 1, 9);
      }
      const dig = (x: number) => [Math.floor(x / 100), Math.floor(x / 10) % 10, x % 10];
      const [da, db] = [dig(a), dig(b)];
      const slip = 100 * Math.abs(da[0] - db[0]) + 10 * Math.abs(da[1] - db[1]) + Math.abs(da[2] - db[2]);
      const s = a - b;
      return numQ({
        text: `$${a} - ${b}$ işleminin sonucu kaçtır?`,
        ans: s,
        wrong: [slip, s + 10, s - 10, s + 1],
        sol: ['Birlerden başla. Yetmeyen basamakta soldan 1 boz.', 'Her basamağı ayrı çıkar.', `$${a} - ${b} = ${s}$`],
      });
    },
    // what is left after a trade
    (r, lv) => {
      if (lv === 3) {
        const h = r.int(3, 9);
        const ask = r.pick(['birler', 'onlar', 'yüzler']);
        const ans = ask === 'birler' ? 10 : ask === 'onlar' ? 9 : h - 1;
        const name = ask === 'birler' ? 'birlik' : ask === 'onlar' ? 'onluk' : 'yüzlük';
        return numQ({
          text: `$${h}00 - 147$ işleminde önce yüzlük, sonra onluk bozuluyor. ${ask[0].toUpperCase()}${ask.slice(1)} basamağında kaç ${name} olur?`,
          ans,
          wrong: [0, h, 10 - ans, ans + 1],
          positive: true,
          sol: [`$${h}00$: ${h} yüzlük.`, `Yüzlük bozulunca ${h - 1} yüzlük ve 10 onluk olur.`, 'Bir onluk bozulunca 9 onluk ve 10 birlik olur.', `${ask[0].toUpperCase()}${ask.slice(1)} basamağı: $${ans}$`],
        });
      }
      const t = r.int(2, 9);
      const o = r.int(0, 8);
      const n = 10 * t + o;
      const askOnes = lv === 1 || r.bool();
      return numQ({
        text: `$${n}$ sayısında 1 onluk bozuluyor. ${askOnes ? 'Birler basamağında kaç birlik' : 'Onlar basamağında kaç onluk'} olur?`,
        ans: askOnes ? o + 10 : t - 1,
        wrong: askOnes ? [o, 10, o + 1, t] : [t, t + 1, o + 10, t - 2],
        positive: true,
        sol: [`$${n}$: ${t} onluk, ${o} birlik.`, `Bir onluk bozulunca ${t - 1} onluk ve ${o + 10} birlik olur.`, askOnes ? `Birler: $${o + 10}$` : `Onlar: $${t - 1}$`],
      });
    },
    // find the right result after a slip
    (r, lv) => {
      const name = r.pick(['Ali', 'Ece', 'Can', 'Elif']);
      let a: number;
      let b: number;
      if (lv === 1) {
        const o1 = r.int(0, 7);
        a = 10 * r.int(4, 9) + o1;
        b = 10 * r.int(1, 3) + r.int(o1 + 1, 9);
      } else if (lv === 2) {
        const o1 = r.int(0, 7);
        a = 100 * r.int(4, 9) + 10 * r.int(1, 9) + o1;
        b = 100 * r.int(1, 3) + 10 * r.int(0, 8) + r.int(o1 + 1, 9);
      } else {
        a = 100 * r.int(4, 9);
        b = 100 * r.int(1, 3) + 10 * r.int(1, 8) + r.int(1, 9);
      }
      const dig = (x: number) => [Math.floor(x / 100), Math.floor(x / 10) % 10, x % 10];
      const [da, db] = [dig(a), dig(b)];
      const slip = 100 * Math.abs(da[0] - db[0]) + 10 * Math.abs(da[1] - db[1]) + Math.abs(da[2] - db[2]);
      const s = a - b;
      return numQ({
        text: `${name}, $${a} - ${b}$ işleminde her basamakta büyük sayıdan küçüğünü çıkardı ve $${slip}$ buldu. Doğru sonuç kaçtır?`,
        ans: s,
        wrong: [slip, s + 10, s - 10, s + 100],
        sol: ['Çıkarmada eksilenden çıkan çıkarılır; sıra değişmez.', 'Yetmeyen basamakta soldan 1 onluk (yüzlük) boz.', `Doğru sonuç: $${a} - ${b} = ${s}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Toplama ile çıkarma arasındaki bağ
const iliski: Lesson = {
  id: 'ilk-top-cik-iliski',
  goal: 'Toplama ile çıkarmanın ters işlem olduğunu bilir, kayıp sayıyı bulur ve sağlama yapabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Sepette 8 elma var. 5\'ini yedin: 3 elma kaldı. Sonra 5 elma geri koydun: yine 8 elma oldu.\n\nÇıkarma, toplamayı geri alıyor.',
      viz: { t: 'dots', groups: [8], strike: 5 },
    },
    {
      k: 'explain',
      text: 'Toplama ile çıkarma birbirinin **ters işlemidir**. Biri ileri gider, öteki aynı kadar geri getirir.\n\nSürgüyü oynat: ileri gidip aynı kadar geri dönersen başladığın yere varırsın.',
      viz: {
        t: 'dyn',
        // 3'ten 5 adım ileri (8'e), sonra 5 adım geri (yine 3'e). Aynı anda tek ok çizilir; iki ok üst üste binmez.
        param: { label: 'Adım', min: 0, max: 10, value: 10 }, play: true,
        view: (v) => {
          const fwd = Math.min(v, 5);
          const back = Math.max(v - 5, 0);
          return {
            t: 'numline',
            min: 0,
            max: 10,
            marks: [
              { x: 3, label: '3' },
              ...(fwd > 0 ? [{ x: 3 + fwd, label: String(3 + fwd), tone: 'ok' as const }] : []),
              ...(back > 0 && back < 5 ? [{ x: 8 - back, label: String(8 - back), tone: 'info' as const }] : []),
            ],
            jumps: back > 0 ? [{ from: 8, to: 8 - back, label: `−${back}`, tone: 'info' as const }] : fwd > 0 ? [{ from: 3, to: 3 + fwd, label: `+${fwd}` }] : [],
          };
        },
        caption: (v) => (v === 0 ? 'Başlangıç: $3$' : v <= 5 ? `İleri ${v} adım: $3 + ${v} = ${3 + v}$` : v < 10 ? `Geri ${v - 5} adım: $8 - ${v - 5} = ${13 - v}$` : 'İleri 5, geri 5: $3 + 5 - 5 = 3$'),
      },
      rule: 'Toplama ile çıkarma ters işlemlerdir: $3 + 5 - 5 = 3$',
    },
    {
      k: 'quiz',
      viz: { t: 'numline', min: 0, max: 10, jumps: [{ from: 6, to: 10, label: '+4' }] },
      text: '$6 + 4 = 10$ olduğuna göre $10 - 4$ kaçtır?',
      options: ['$14$', '$4$', '$6$', '$10$'],
      answer: 2,
      why: '4\'ü ekleyip 10 yaptık. 4\'ü çıkarınca başladığımız 6\'ya döneriz: $10 - 4 = 6$.',
    },
    {
      k: 'explain',
      text: 'Üç sayı bir **işlem ailesi** kurar. 3, 5 ve 8 ile iki toplama ve iki çıkarma yazılır.\n\nEn büyük sayı toplamdır. Çıkarmada eksilendir.',
      viz: { t: 'table', head: ['Toplama', 'Çıkarma'], rows: [['$3 + 5 = 8$', '$8 - 3 = 5$'], ['$5 + 3 = 8$', '$8 - 5 = 3$']] },
      rule: 'Üç sayıyla iki toplama ve iki çıkarma yazılır. En büyük sayı toplamdır.',
    },
    {
      k: 'explain',
      text: 'Kayıp sayıyı ters işlemle bulursun. Kutu, kayıp sayıyı gösterir.\n\n$$\\square + 7 = 12$$\n\nToplam 12, bir toplanan 7. Öteki toplanan: $12 - 7 = 5$.',
      viz: { t: 'balance', left: '□ + 7', right: '12' },
      rule: 'Kayıp toplanan = toplam $-$ bilinen toplanan',
    },
    {
      k: 'example',
      text: '$\\square + 8 = 15$ eşitliğinde kutuya hangi sayı gelir?',
      viz: { t: 'balance', left: '□ + 8', right: '15' },
      lines: ['Toplam 15, bilinen toplanan 8.', 'Kayıp sayıyı bulmak için çıkar: $15 - 8 = 7$', 'Sağlama: $7 + 8 = 15$. Doğru.', 'Kutu: $7$'],
    },
    {
      k: 'explain',
      viz: { t: 'balance', left: '□ − 6', right: '9' },
      text: 'Eksilen kayıpsa toplayarak bul: $\\square - 6 = 9$ için $9 + 6 = 15$.\n\nÇıkan kayıpsa çıkararak bul: $10 - \\square = 4$ için $10 - 4 = 6$.',
      rule: 'Kayıp eksilen = fark $+$ çıkan. Kayıp çıkan = eksilen $-$ fark.',
    },
    {
      k: 'quiz',
      viz: { t: 'balance', left: '□ − 5', right: '12' },
      text: '$\\square - 5 = 12$ ise kutuya hangi sayı gelir?',
      options: ['$7$', '$17$', '$12$', '$5$'],
      answer: 1,
      why: 'Kutudan 5 alınınca 12 kalmış. 5\'i geri eklersen kutuya varırsın: $12 + 5 = 17$. Kontrol: $17 - 5 = 12$.',
    },
    {
      k: 'explain',
      viz: gidisDonus('47', '72', '+25', '−25'),
      text: 'Bir işlemi bitirince **sağlama** yap: ters işlemle başa dönmeyi dene.\n\n$47 + 25 = 72$ ise $72 - 25$ sayısı $47$ etmeli.\n\n$63 - 28 = 35$ ise $35 + 28$ sayısı $63$ etmeli.',
      rule: 'Sağlama: toplamadan toplananı çıkar; farka çıkanı ekle. Başladığın sayıya dönmelisin.',
    },
    {
      k: 'input',
      viz: { t: 'table', head: ['Onlar', 'Birler'], rows: [['3', '5'], ['+ 2', '8']] },
      text: 'Ece $63 - 28 = 35$ buldu. Sağlama için $35 + 28$ işlemini yap. Sonuç kaç?',
      answer: 63,
      hints: ['Birlerden başla: $5 + 8$.', '$5 + 8 = 13$. 3 yaz, 1 elde. Onlar: $3 + 2 + 1$.'],
      solution: '$35 + 28 = 63$. Başladığımız sayıya (eksilene) döndük, işlem doğru.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1557',
      who: 'Robert Recorde',
      text: 'Recorde, "eşittir" sözünü tekrar tekrar yazmaktan yoruldu. Yerine iki paralel çizgi koydu: $=$\n\nGerekçesi şuydu: "Hiçbir iki şey, iki paralel çizgiden daha eşit olamaz."',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Hesap makinesinde yanlış tuşa basınca ters işlemle geri dönebilirsin.\n\nPara üstünü kontrol ederken de sağlama yaparsın: para üstü ile fiyatı topla. Verdiğin paraya eşit çıkmalı.',
    },
    {
      k: 'explain',
      viz: gidisDonus('3', '8', '+5', '−5'),
      tag: 'ozet',
      text: '- Toplama ile çıkarma ters işlemlerdir.\n- Üç sayıyla iki toplama, iki çıkarma yazılır.\n- Kayıp sayıyı ters işlemle bulursun; sağlamayla kontrol edersin.\n\nKarıştırma: kayıp **toplanan** için çıkar, kayıp **eksilen** için topla.',
    },
  ],
  gens: [
    // a missing addend
    (r, lv) => {
      const [aMax, bMax] = lv === 1 ? [8, 8] : lv === 2 ? [40, 40] : [450, 450];
      const a = r.int(lv === 1 ? 1 : 10, aMax);
      const b = r.int(lv === 1 ? 1 : 10, bMax);
      const c = a + b;
      const first = r.bool();
      const known = first ? b : a;
      const ans = first ? a : b;
      return numQ({
        text: `Kutuya hangi sayı gelir?\n\n$$${first ? `\\square + ${tex(known)}` : `${tex(known)} + \\square`} = ${tex(c)}$$`,
        ans,
        wrong: [c + known, known, c, ans + 1],
        sol: [`Toplam $${tex(c)}$, bilinen toplanan $${tex(known)}$.`, `Kayıp toplanan: $${tex(c)} - ${tex(known)} = ${tex(ans)}$`, `Sağlama: $${tex(ans)} + ${tex(known)} = ${tex(c)}$`],
      });
    },
    // a missing minuend or subtrahend
    (r, lv) => {
      const [cMax, bMax] = lv === 1 ? [8, 8] : lv === 2 ? [40, 40] : [450, 450];
      const c = r.int(lv === 1 ? 1 : 10, cMax);
      const b = r.int(lv === 1 ? 1 : 10, bMax);
      const a = c + b;
      const minuend = r.bool();
      if (minuend) {
        return numQ({
          text: `Kutuya hangi sayı gelir?\n\n$$\\square - ${tex(b)} = ${tex(c)}$$`,
          ans: a,
          wrong: [Math.abs(c - b), b, c, a + 1],
          sol: [`Eksilenden $${tex(b)}$ alınınca $${tex(c)}$ kalmış.`, `Kayıp eksilen: $${tex(c)} + ${tex(b)} = ${tex(a)}$`, `Sağlama: $${tex(a)} - ${tex(b)} = ${tex(c)}$`],
        });
      }
      return numQ({
        text: `Kutuya hangi sayı gelir?\n\n$$${tex(a)} - \\square = ${tex(c)}$$`,
        ans: b,
        wrong: [a + c, c, a, b + 1],
        sol: [`Eksilen $${tex(a)}$, fark $${tex(c)}$.`, `Kayıp çıkan: $${tex(a)} - ${tex(c)} = ${tex(b)}$`, `Sağlama: $${tex(a)} - ${tex(b)} = ${tex(c)}$`],
      });
    },
    // the fact family
    (r, lv) => {
      if (lv === 3) {
        const y = r.int(120, 480);
        const z = r.int(110, 480);
        const x = y + z;
        return numQ({
          text: `$${x} - ${y} = ${z}$ olduğuna göre $${z} + ${y}$ kaçtır?`,
          ans: x,
          wrong: [y, z, x + y, x - 1],
          sol: ['Toplama ile çıkarma ters işlemlerdir.', `Fark ile çıkanı toplarsan eksilene dönersin.`, `$${z} + ${y} = ${x}$`],
        });
      }
      const [lo, hi] = lv === 1 ? [1, 9] : [10, 50];
      const a = r.int(lo, hi);
      let b = r.int(lo, hi);
      if (b === a) b = a + 1;
      const c = a + b;
      const useA = r.bool();
      return mcq({
        text: `$${a} + ${b} = ${c}$ olduğuna göre aşağıdakilerden hangisi doğrudur?`,
        right: useA ? `$${c} - ${a} = ${b}$` : `$${c} - ${b} = ${a}$`,
        wrong: [`$${a} - ${b} = ${c}$`, `$${b} - ${a} = ${c}$`, `$${c} + ${a} = ${b}$`, `$${c} + ${b} = ${a}$`],
        sol: ['Üç sayı: ' + `$${a}$, $${b}$ ve $${c}$.`, `En büyük sayı $${c}$ toplamdır; çıkarmada eksilen olur.`, useA ? `$${c} - ${a} = ${b}$` : `$${c} - ${b} = ${a}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Toplama ve çıkarma problemleri
const problem: Lesson = {
  id: 'ilk-top-cik-problem',
  goal: 'Toplama ve çıkarma problemlerini dört adımda çözebilir, iki adımlı problemlerde ara sonuç bulabilirsin.',
  steps: [
    {
      k: 'explain',
      viz: { t: 'numline', min: 0, max: 30, step: 5, labelEvery: 1, marks: [{ x: 18, label: 'kitap 18', tone: 'info' }, { x: 25, label: 'para 25', tone: 'ok' }] },
      tag: 'neden',
      text: 'Ece\'nin 25 TL\'si var. 18 TL\'lik bir kitap almak istiyor. Parası yeter mi, kaç TL artar?\n\nBunu bulmak için önce bir plan gerekir.',
    },
    {
      k: 'explain',
      viz: { t: 'table', head: ['1', '2', '3', '4'], rows: [['Anla', 'Planla', 'Çöz', 'Kontrol et']] },
      text: 'Bir **problem**, sorusu olan kısa bir öyküdür. Çözerken dört adım izle:\n\n1. **Anla**: Ne verilmiş, ne soruluyor?\n2. **Planla**: Hangi işlemi yapacaksın?\n3. **Çöz**: İşlemi yap.\n4. **Kontrol et**: Sonuç mantıklı mı?',
      rule: 'Problem adımları: anla, planla, çöz, kontrol et.',
    },
    {
      k: 'explain',
      text: 'Sorudaki sözler işlemi gösterir. Tabloya bak.',
      viz: {
        t: 'table',
        head: ['Söz', 'İşlem'],
        rows: [['toplam, hepsi, birlikte', 'toplama'], ['kaldı, verdi, harcadı', 'çıkarma'], ['kaç fazla, kaç eksik', 'fark: çıkarma']],
      },
      rule: 'Toplam, hepsi: topla. Kaldı, verdi: çıkar. Kaç fazla, kaç eksik: farkı bul.',
    },
    {
      k: 'quiz',
      viz: { t: 'dots', groups: [12], perRow: 6, labels: ['12 bilye'] },
      text: 'Ali\'nin 12 bilyesi var. 5 tanesini kaybetti. Kaç bilyesi kaldı?',
      options: ['$17$', '$7$', '$5$', '$8$'],
      answer: 1,
      why: '"Kaldı" sözü çıkarmayı gösterir: $12 - 5 = 7$. $17$ sonucu toplamadan çıkar.',
    },
    {
      k: 'example',
      viz: { t: 'chart', kind: 'bar', data: [{ label: 'Kız', value: 27 }, { label: 'Erkek', value: 19 }], unit: 'öğrenci' },
      text: 'Sınıfta 27 kız ve 19 erkek öğrenci var. Sınıfta kaç öğrenci var?',
      lines: ['Anla: kız 27, erkek 19. Soru: hepsi kaç?', 'Planla: "hepsi" için topla.', 'Çöz: $27 + 19 = 46$', 'Kontrol: 46, 27\'den büyük. Mantıklı.', 'Cevap: 46 öğrenci'],
    },
    {
      k: 'input',
      viz: { t: 'chart', kind: 'bar', data: [{ label: 'Ece', value: 35 }, { label: 'Can', value: 28 }], unit: 'kalem' },
      text: 'Ece\'nin 35, Can\'ın 28 kalemi var. Ece\'nin kaç kalemi fazla?',
      answer: 7,
      hints: ['"Kaç fazla" için büyükten küçüğü çıkar.', '$35 - 28$ işlemini yap. Birler yetmez, onluk boz.'],
      solution: '$35 - 28 = 7$. Ece\'nin $7$ kalemi fazla.',
    },
    {
      k: 'explain',
      viz: { t: 'numline', min: 20, max: 40, labelEvery: 5, marks: [{ x: 28, label: '28' }, { x: 35, label: '35', tone: 'ok' }], jumps: [{ from: 28, to: 35, label: '+7' }] },
      tag: 'dikkat',
      text: '"Fazla" sözü seni yanıltmasın.\n\nEce\'nin 28 kalemi var. Can\'ın Ece\'den 7 fazla kalemi var. Can\'ın kalemi: $28 + 7 = 35$. Burada "fazla" topla demektir.\n\n"Kaç fazla?" diye sorulursa fark bulunur: çıkarılır.',
    },
    {
      k: 'explain',
      viz: { t: 'dyn', param: { label: 'Kalemin fiyatı (TL)', min: 1, max: 13, value: 8 }, play: true, view: (v) => ({ t: 'numline', min: 0, max: 25, step: 1, labelEvery: 5, marks: [{ x: 13, label: '13', tone: 'info' }], jumps: [{ from: 25, to: 13, label: '−12', tone: 'info' }, { from: 13, to: 13 - v, label: `−${v}`, tone: 'warn' }] }), caption: (v) => `Önce $12$ TL, sonra $${v}$ TL gitti. Kalan: $25 - 12 - ${v} = ${13 - v}$ TL.` },
      text: 'Bazı problemlerde tek işlem yetmez. Önce bir **ara sonuç** bul, sonra onunla asıl soruyu çöz.\n\nHer adıma bir cümle yaz: "Önce şunu buldum. Sonra şunu buldum."',
      rule: 'İki adımlı problemde önce ara sonucu bul, sonra asıl soruyu çöz.',
    },
    {
      k: 'example',
      viz: { t: 'numline', min: 0, max: 25, labelEvery: 5, marks: [{ x: 13, label: '13', tone: 'info' }], jumps: [{ from: 25, to: 13, label: '−12', tone: 'info' }, { from: 13, to: 5, label: '−8', tone: 'warn' }] },
      text: 'Ali\'nin 25 TL\'si var. 12 TL\'lik defter ile 8 TL\'lik kalem aldı. Kaç TL\'si kaldı?',
      lines: ['Anla: para 25 TL. İki şey aldı. Soru: kalan.', '1. adım, harcanan para: $12 + 8 = 20$', '2. adım, kalan para: $25 - 20 = 5$', 'Kontrol: $20 + 5 = 25$. Doğru.', 'Cevap: 5 TL'],
    },
    {
      k: 'quiz',
      viz: { t: 'numline', min: 20, max: 45, labelEvery: 5, marks: [{ x: 34, label: '34 yolcu' }] },
      text: 'Bir otobüste 34 yolcu vardı. Durakta 9 yolcu indi, 15 yolcu bindi. Otobüste kaç yolcu oldu?',
      options: ['$25$', '$58$', '$10$', '$40$'],
      answer: 3,
      why: 'Önce inenler: $34 - 9 = 25$. Sonra binenler: $25 + 15 = 40$. $25$ ara sonuçtur; $58$ üç sayının toplamıdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1650 dolayı',
      who: 'Kâtip Ahmes, Mısır',
      text: 'Ahmes adlı kâtip, 84 problem içeren bir papirüs yazdı: ekmek paylaştırma, tarla alanı, ambar hacmi.\n\nProblemler gerçek ihtiyaçtan çıkmıştı: ne kadar ekmek, ne kadar tarla.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Alışverişte paranın yetip yetmediğine bakarken, yolculukta kalan kilometreyi hesaplarken, tarifte malzemeyi kontrol ederken problem çözersin.\n\nHer birinde aynı dört adım işe yarar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Dört adım: anla, planla, çöz, kontrol et.\n- Toplam: topla. Kaldı: çıkar. Kaç fazla: farkı bul.\n- İki adımlıda önce ara sonucu bul.\n\nKarıştırma: "fazla" bazen **topla**, bazen **fark bul** demektir.',
    },
  ],
  gens: [
    // one step: more, or what is left
    (r, lv) => {
      const [c, i] = r.pick([
        ['Sepette', 'elma'],
        ['Kutuda', 'bilye'],
        ['Rafta', 'kitap'],
        ['Çantada', 'kalem'],
      ]);
      const [lo, hi] = lv === 1 ? [3, 12] : lv === 2 ? [20, 90] : [120, 480];
      const b = r.int(lv === 1 ? 1 : 10, lv === 1 ? 8 : hi - lo + 1);
      const a = r.int(lo, hi);
      const add = r.bool();
      return numQ({
        text: add ? `${c} ${a} ${i} vardı. ${b} ${i} daha kondu. ${c} kaç ${i} oldu?` : `${c} ${a + b} ${i} vardı. ${b} ${i} alındı. ${c} kaç ${i} kaldı?`,
        ans: add ? a + b : a,
        wrong: add ? [a - b < 0 ? b : a - b, a, a + b + 10, a + b - 1] : [a + 2 * b, b, a + 1, a - 1],
        sol: add ? ['"Daha kondu": topla.', `$${a} + ${b} = ${a + b}$`] : ['"Alındı", "kaldı": çıkar.', `$${a + b} - ${b} = ${a}$`],
      });
    },
    // compare two amounts
    (r, lv) => {
      const people = [
        ['Ali', 'Ali\'nin', 'Ali\'den'],
        ['Ece', 'Ece\'nin', 'Ece\'den'],
        ['Can', 'Can\'ın', 'Can\'dan'],
        ['Elif', 'Elif\'in', 'Elif\'ten'],
      ];
      const items = [
        ['bilye', 'bilyesi'],
        ['kalem', 'kalemi'],
        ['kart', 'kartı'],
        ['çıkartma', 'çıkartması'],
      ];
      const [p1, p2] = r.shuffle(people);
      const it = r.pick(items);
      const b = lv === 1 ? r.int(2, 8) : r.int(12, 49);
      const d = lv === 1 ? r.int(1, 5) : r.int(5, 40);
      const a = b + d;
      if (lv === 3) {
        const more = r.bool();
        return numQ({
          text: more ? `${p2[1]} ${b} ${it[1]} var. ${p1[1]} ${p2[2]} ${d} fazla ${it[1]} var. ${p1[1]} kaç ${it[1]} var?` : `${p2[1]} ${a} ${it[1]} var. ${p1[1]} ${p2[2]} ${d} eksik ${it[1]} var. ${p1[1]} kaç ${it[1]} var?`,
          ans: more ? a : b,
          wrong: more ? [d, b - d < 0 ? d + 1 : b - d, a + 1, a - 1] : [a + d, d, b + 1, b - 1],
          sol: more ? ['"Fazla" burada topla demektir.', `$${b} + ${d} = ${a}$`] : ['"Eksik" burada çıkar demektir.', `$${a} - ${d} = ${b}$`],
        });
      }
      const fazla = r.bool();
      return numQ({
        text: fazla ? `${p1[1]} ${a}, ${p2[1]} ${b} ${it[1]} var. ${p1[1]} ${p2[2]} kaç ${it[1]} fazla?` : `${p1[1]} ${a}, ${p2[1]} ${b} ${it[1]} var. ${p2[1]} ${p1[2]} kaç ${it[1]} eksik?`,
        ans: d,
        wrong: [a + b, d + 1, d - 1, b],
        sol: ['Farkı bulmak için büyükten küçüğü çıkar.', `$${a} - ${b} = ${d}$`],
      });
    },
    // two steps
    (r, lv) => {
      if (lv === 3) {
        const p = r.pick([['Ali', 'Ali\'nin'], ['Ece', 'Ece\'nin'], ['Can', 'Can\'ın'], ['Elif', 'Elif\'in']]);
        const x = r.int(40, 150);
        const y = r.int(30, 120);
        const a = x + y + r.int(20, 200);
        return numQ({
          text: `${p[1]} ${a} TL'si var. ${x} TL'lik kitap ile ${y} TL'lik defter aldı. Kaç TL'si kaldı?`,
          ans: a - x - y,
          unit: 'TL',
          wrong: [a - x, a - y, a + x + y, x + y],
          sol: [`Harcanan para: $${x} + ${y} = ${x + y}$`, `Kalan para: $${a} - ${x + y} = ${a - x - y}$`],
        });
      }
      const [c, i] = r.pick([
        ['Otobüste', 'yolcu'],
        ['Rafta', 'kitap'],
        ['Sepette', 'elma'],
        ['Kutuda', 'bilye'],
      ]);
      const add = r.bool();
      const b = lv === 1 ? r.int(2, 6) : r.int(10, 30);
      const a = add ? (lv === 1 ? r.int(3, 9) : r.int(20, 60)) : b + (lv === 1 ? r.int(2, 5) : r.int(10, 30));
      const mid = add ? a + b : a - b;
      const d = add ? r.int(1, mid - 1) : r.int(1, 9);
      return numQ({
        text: add ? `${c} ${a} ${i} vardı. ${b} ${i} daha kondu, sonra ${d} ${i} alındı. ${c} kaç ${i} kaldı?` : `${c} ${a} ${i} vardı. ${b} ${i} alındı, sonra ${d} ${i} daha kondu. ${c} kaç ${i} oldu?`,
        ans: add ? mid - d : mid + d,
        wrong: add ? [a + b + d, a - d, a + b, a + d] : [a + b + d, a - b, a + b - d, a + d],
        sol: add ? [`Önce: $${a} + ${b} = ${mid}$`, `Sonra: $${mid} - ${d} = ${mid - d}$`] : [`Önce: $${a} - ${b} = ${mid}$`, `Sonra: $${mid} + ${d} = ${mid + d}$`],
      });
    },
  ],
};

export default [toplama, eldeli, cikarma, onlukBozma, iliski, problem] satisfies Lesson[];
