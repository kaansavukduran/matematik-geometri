// İlkokul · Çarpma ve bölme
import type { Lesson } from '../types';
import { numQ } from '../../core/q';
import { tex } from '../../core/num';

// containers: [name, "in the ...", "to the ..."]; items are plain nouns that need no suffix
const KAP = [
  ['kutu', 'kutuda', 'kutuya'],
  ['torba', 'torbada', 'torbaya'],
  ['tabak', 'tabakta', 'tabağa'],
  ['sepet', 'sepette', 'sepete'],
  ['paket', 'pakette', 'pakete'],
];
const NESNE = ['kalem', 'elma', 'bilye', 'kurabiye', 'balon', 'çikolata'];
const ADLAR = ['Ali', 'Ece', 'Can', 'Elif', 'Mert', 'Zeynep'];

// ---------------------------------------------------------------- Çarpma: tekrarlı toplama
const carpma: Lesson = {
  id: 'ilk-carpma',
  goal: 'Eşit grupları tekrarlı toplama ve çarpma işlemiyle yazabilir, çarpan ile çarpımı söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir kutuda 4 yumurta var. 3 kutun var. Kaç yumurtan var?\n\n$4 + 4 + 4$ diye toplayabilirsin. Peki 20 kutu olsaydı? Aynı sayıyı 20 kez yazmak uzun sürer.',
      viz: { t: 'dots', groups: [4, 4, 4], perRow: 4 },
    },
    {
      k: 'explain',
      text: 'Her grupta aynı sayıda nesne varsa gruplara **eşit grup** denir.\n\nŞekilde 4 eşit grup var. Her grupta 3 pul var.',
      viz: { t: 'dots', groups: [3, 3, 3, 3], perRow: 3 },
    },
    {
      k: 'explain',
      text: 'Eşit grupların toplamını bulmak için aynı sayıyı tekrar tekrar toplarız. Buna **tekrarlı toplama** denir.\n\n$$3 + 3 + 3 + 3 = 12$$',
      viz: {
        t: 'numline',
        min: 0,
        max: 12,
        labelEvery: 3,
        jumps: [
          { from: 0, to: 3, label: '+3' },
          { from: 3, to: 6, label: '+3' },
          { from: 6, to: 9, label: '+3' },
          { from: 9, to: 12, label: '+3' },
        ],
      },
      rule: 'Eşit grupların toplamı, aynı sayının tekrarlı toplamıdır: $3 + 3 + 3 + 3 = 12$',
    },
    {
      k: 'quiz',
      viz: { t: 'dots', groups: [6, 6, 6], perRow: 6, labels: ['6', '6', '6'] },
      text: '$6 + 6 + 6$ toplamında kaç eşit grup var?',
      options: ['$6$', '$3$', '$18$', '$2$'],
      answer: 1,
      why: '$6$ sayısı 3 kez yazılmış. 3 grup var, her grupta 6 var. Toplam $18$ eder; ama soru grup sayısını soruyor.',
    },
    {
      k: 'explain',
      text: 'Tekrarlı toplamı kısa yazmak için **çarpma** kullanırız. İşareti $\\times$.\n\n4 grup, her grupta 3 pul: $4 \\times 3 = 12$\n\nOkunuşu: "dört kere üç eşittir on iki".',
      viz: { t: 'dyn', param: { label: 'Grup sayısı', min: 1, max: 8, value: 4 }, play: true, view: (v) => ({ t: 'array', rows: v, cols: 3 }), caption: (v) => `$${v} \\times 3 = ${v * 3}$` },
      rule: 'Grup sayısı $\\times$ her gruptaki sayı = toplam. $4 \\times 3 = 12$',
    },
    {
      k: 'explain',
      text: 'Çarpılan sayılara **çarpan** denir. Sonuca **çarpım** denir.\n\n$$4 \\times 3 = 12$$\n\n$4$ ve $3$ çarpandır. $12$ çarpımdır.',
      viz: { t: 'table', head: ['Çarpan', 'Çarpan', 'Çarpım'], rows: [['$4$', '$3$', '$12$']] },
    },
    {
      k: 'example',
      text: '5 kutuda 6\'şar kalem var. Toplam kaç kalem var?',
      viz: { t: 'array', rows: 5, cols: 6 },
      lines: ['5 eşit grup var. Her grupta 6 kalem var.', 'Tekrarlı toplama: $6 + 6 + 6 + 6 + 6 = 30$', 'Çarpma ile: $5 \\times 6 = 30$', '5 kutuda 30 kalem var.'],
    },
    {
      k: 'input',
      text: 'Her sırada 5 sandalye var. 4 sıra var. Toplam kaç sandalye var?',
      viz: { t: 'array', rows: 4, cols: 5 },
      answer: 20,
      hints: ['Kaç eşit grup var? Her grupta kaç sandalye var?', '4 grup, her grupta 5. İşlem: $4 \\times 5$ veya $5 + 5 + 5 + 5$.'],
      solution: '$5 + 5 + 5 + 5 = 20$. Çarpma ile: $4 \\times 5 = 20$. Toplam $20$ sandalye var.',
    },
    {
      k: 'explain',
      viz: { t: 'array', rows: 3, cols: 4 },
      tag: 'dikkat',
      text: 'Çarpma ile toplamayı karıştırma.\n\n$3 + 4 = 7$ ama $3 \\times 4 = 12$.\n\nÇarpma, 3 eşit grubun her birinde 4 nesne olduğunu söyler. Toplama ise iki sayıyı birleştirir.',
    },
    {
      k: 'quiz',
      viz: { t: 'dots', groups: [8, 8, 8], perRow: 4, labels: ['8', '8', '8'] },
      text: '$8 + 8 + 8$ toplamı hangi çarpmaya eşittir?',
      options: ['$8 \\times 8$', '$3 \\times 3$', '$3 \\times 8$', '$11 \\times 8$'],
      answer: 2,
      why: '8 sayısı 3 kez toplanmış: 3 grup, her grupta 8. Bu $3 \\times 8 = 24$ eder.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1631',
      who: 'William Oughtred',
      text: 'Çarpma için $\\times$ işaretini ilk kez İngiliz matematikçi William Oughtred 1631\'de basılan kitabında kullandı.\n\nOndan önce çarpmayı sözle veya farklı işaretlerle yazarlardı. Oughtred sürgülü hesap cetvelini de yaptı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'array', rows: 6, cols: 10 },
      text: 'Yumurta kolisi, çikolata kutusu, sıra sıra dizilmiş sandalyeler, bir paketteki 6\'lı su şişeleri: hepsi eşit gruptur.\n\nMarkette 6 paket alıp her pakette 10 tane varsa kasada $6 \\times 10$ hesaplanır.',
    },
    {
      k: 'explain',
      viz: { t: 'array', rows: 4, cols: 3, markRows: 1 },
      tag: 'ozet',
      text: '- Eşit grupların toplamı tekrarlı toplamadır.\n- Kısa yazılışı çarpmadır: $4 \\times 3 = 12$.\n- Çarpılan sayılar çarpan, sonuç çarpımdır.\n\nKarıştırma: $3 + 4 = 7$, $3 \\times 4 = 12$.',
    },
  ],
  gens: [
    // count the counters in an array
    (r, lv) => {
      const a = lv === 1 ? r.int(2, 4) : lv === 2 ? r.int(3, 6) : r.int(5, 9);
      const b = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(4, 8) : r.int(6, 10);
      return numQ({
        text: 'Şekilde kaç pul var?',
        viz: { t: 'array', rows: a, cols: b },
        ans: a * b,
        wrong: [a + b, a * b - a, a * b + b, (a + 1) * b],
        sol: [`${a} satır var. Her satırda ${b} pul var.`, `$${a} \\times ${b} = ${a * b}$`, `Toplam $${a * b}$ pul var.`],
      });
    },
    // repeated addition to a product
    (r, lv) => {
      const a = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(6, 9) : r.int(7, 12);
      const n = lv === 1 ? r.int(3, 5) : lv === 2 ? r.int(4, 7) : r.int(6, 9);
      const sum = Array(n).fill(a).join(' + ');
      return numQ({
        text: `$${sum}$ toplamının sonucu kaçtır?`,
        ans: a * n,
        wrong: [a + n, a * (n - 1), a * (n + 1), n * n],
        sol: [`$${a}$ sayısı ${n} kez toplanmış.`, `$${n} \\times ${a} = ${tex(a * n)}$`],
      });
    },
    // a story with equal groups
    (r, lv) => {
      const kap = r.pick(KAP);
      const nesne = r.pick(NESNE);
      const n = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(4, 8) : r.int(5, 9);
      const m = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(5, 9) : r.int(6, 12);
      const extra = r.int(2, 9);
      const withExtra = lv === 3;
      const total = n * m + (withExtra ? extra : 0);
      return numQ({
        text: withExtra
          ? `${r.pick(ADLAR)} ${n} ${kap[0]} hazırladı. Her ${kap[1]} ${m} ${nesne} var. Ayrıca elinde ${extra} ${nesne} daha var. Toplam kaç ${nesne} var?`
          : `${n} ${kap[0]} var. Her ${kap[1]} ${m} ${nesne} var. Toplam kaç ${nesne} var?`,
        ans: total,
        wrong: withExtra ? [n * m, n * (m + extra), n + m + extra, n * m - extra] : [n + m, n * m - n, n * m + m, n * (m + 1)],
        sol: withExtra ? [`Önce eşit grupları bul: $${n} \\times ${m} = ${n * m}$`, `Ayrıca olanı ekle: $${n * m} + ${extra} = ${total}$`] : [`${n} eşit grup var. Her grupta ${m} ${nesne} var.`, `$${n} \\times ${m} = ${total}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Çarpım tablosu
const carpimTablosu: Lesson = {
  id: 'ilk-carpim-tablosu',
  goal: 'Çarpım tablosunu ezber yerine ilişkileri kullanarak kurabilir ve kare sayıları tanıyabilirsin.',
  steps: [
    {
      k: 'explain',
      viz: { t: 'array', rows: 7, cols: 6 },
      tag: 'neden',
      text: 'Bir dükkânda 7 kutu var. Her kutuda 6 kalem var. Her seferinde $6 + 6 + 6 + \\dots$ diye toplamak yavaş.\n\n**Çarpım tablosu**, bu sonuçların hazır listesidir. Tabloyu ezberlemek yerine **kurmayı** öğreneceksin.',
    },
    {
      k: 'explain',
      text: '**2\'ler:** sayıyı ikiye katla.\n\n$2 \\times 6$: 2 grup, her grupta 6. Yani $6 + 6 = 12$.\n\nSonuçlar ikişer ikişer artar: 2, 4, 6, 8, 10, 12, 14, 16, 18, 20.',
      viz: { t: 'array', rows: 2, cols: 6 },
      rule: '$2 \\times n$ sayısı ikiye katlamaktır: $2 \\times 6 = 6 + 6 = 12$',
    },
    {
      k: 'explain',
      text: '**10\'lar** ve **5\'ler** ritmik saymadır. 10\'lar: 10, 20, 30, ... 5\'ler: 5, 10, 15, 20, ...\n\n5\'lerin son rakamı hep 5 veya 0\'dır. Sürgüyü oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Kaç kez 5', min: 1, max: 10, value: 4 }, play: true,
        view: (v) => ({ t: 'numline', min: 0, max: 50, step: 5, labelEvery: 2, jumps: Array.from({ length: v }, (_, i) => ({ from: 5 * i, to: 5 * (i + 1), label: '+5' })) }),
        caption: (v) => `$${v} \\times 5 = ${5 * v}$`,
      },
      rule: '5\'lerin çarpımları 5 veya 0 ile biter. 10\'lar 10, 20, 30, ... diye gider.',
    },
    {
      k: 'quiz',
      viz: { t: 'array', rows: 5, cols: 7, markRows: 1 },
      text: '$5 \\times 7$ kaçtır?',
      options: ['$30$', '$40$', '$35$', '$57$'],
      answer: 2,
      why: '5\'er sayarsan: 5, 10, 15, 20, 25, 30, 35. Yedinci sayı $35$\'tir.',
    },
    {
      k: 'explain',
      text: '**9\'lar:** 10 katından bir eksilt.\n\n$9 \\times 6$ için $10 \\times 6 = 60$ bul. Sonra 6 çıkar: $60 - 6 = 54$.\n\nÇünkü 9 grup, 10 grubun bir eksiğidir.',
      viz: {
        t: 'grid',
        w: 6,
        h: 10,
        rects: [
          { x: 0, y: 0, w: 6, h: 9, tone: 'ok', label: '9 × 6' },
          { x: 0, y: 9, w: 6, h: 1, tone: 'err', label: '−6' },
        ],
        note: '60 − 6 = 54',
      },
      rule: '$9 \\times n = 10 \\times n - n$. Örnek: $9 \\times 6 = 60 - 6 = 54$',
    },
    {
      k: 'explain',
      text: 'Bir sayıyı kendisiyle çarpınca **kare sayı** çıkar. Pullar kare biçiminde dizilir.\n\n$4 \\times 4 = 16$\n\nKare sayılar: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100.',
      viz: { t: 'array', rows: 4, cols: 4 },
      rule: 'Kare sayı: bir sayının kendisiyle çarpımıdır. $4 \\times 4 = 16$, $5 \\times 5 = 25$',
    },
    {
      k: 'example',
      viz: { t: 'array', rows: 8, cols: 7, markRows: 4 },
      text: '$8 \\times 7$ kaçtır? Bilmiyorsan 2\'lerden kur.',
      lines: ['4\'ler, 2\'lerin iki katıdır. 8\'ler, 4\'lerin iki katıdır.', '$2 \\times 7 = 14$', '$4 \\times 7 = 14 + 14 = 28$', '$8 \\times 7 = 28 + 28 = 56$'],
    },
    {
      k: 'input',
      viz: { t: 'array', rows: 9, cols: 8, markRows: 1 },
      text: '$9 \\times 8$ kaçtır?',
      answer: 72,
      hints: ['9\'u 10 yapıp çarp: $10 \\times 8$ kaçtır?', '$10 \\times 8 = 80$. Şimdi 9 grup istiyoruz; bir grubu eksilt.'],
      solution: '$10 \\times 8 = 80$. Bir grup eksilt: $80 - 8 = 72$. Sonuç $72$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Unuttuğun sonucu tahmin etme. Bildiğin komşu sonuçtan çıkar.\n\n$6 \\times 7$ aklına gelmedi mi? $6 \\times 6 = 36$ bil. Bir grup daha ekle: $36 + 6 = 42$.',
      viz: {
        t: 'grid',
        w: 6,
        h: 7,
        rects: [
          { x: 0, y: 1, w: 6, h: 6, tone: 'ok', label: '6 × 6 = 36' },
          { x: 0, y: 0, w: 6, h: 1, tone: 'info', label: '+6' },
        ],
        note: '36 + 6 = 42',
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi bir **kare sayıdır**?',
      options: ['$12$', '$18$', '$49$', '$54$'],
      answer: 2,
      why: '$7 \\times 7 = 49$. Diğerleri bir sayının kendisiyle çarpımı değildir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 2000 dolayı',
      who: 'Babil',
      text: 'Babilliler kil tabletlere çarpım tabloları yazdı. Bu tabletler bugün müzelerde duruyor.\n\nÖğrenciler tabloyu ezberler, tüccarlar ve yazıcılar hesapta kullanırdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: {
        t: 'dyn',
        param: { label: 'Uzun kol', min: 1, max: 11, value: 4 },
        play: true,
        view: (v) => ({ t: 'clock', h: 3, m: 5 * v }),
        caption: (v) => `Uzun kol ${v} sayısında: $${v} \\times 5 = ${5 * v}$ dakika`,
      },
      text: 'Alışverişte "4 tane, tanesi 5 TL" dersin. Takvimde haftalar 7\'şer günlüktür. Saat 5\'er dakikalık adımlarla okunur. Tahtadaki saati oynat.\n\nÇarpım tablosu bu hesapları hemen yapmanı sağlar.',
    },
    {
      k: 'explain',
      viz: {
        t: 'grid',
        w: 6,
        h: 8,
        rects: [
          { x: 0, y: 1, w: 6, h: 7, tone: 'ok', label: '6 × 7 = 42' },
          { x: 0, y: 0, w: 6, h: 1, tone: 'info', label: '+6' },
        ],
        note: '6 × 8 = 42 + 6 = 48',
      },
      tag: 'ozet',
      text: '- 2\'ler: ikiye katla. 5\'ler ve 10\'lar: ritmik say.\n- 9\'lar: 10 katından bir eksilt.\n- Unuttuğunu komşu işlemden kur.\n\nKarıştırma: $6 \\times 7 = 42$, $6 \\times 8 = 48$.',
    },
  ],
  gens: [
    // a product from the table
    (r, lv) => {
      const a = lv === 1 ? r.pick([2, 5, 10]) : lv === 2 ? r.pick([3, 4, 6, 9]) : r.int(6, 9);
      const b = lv === 3 ? r.int(6, 9) : r.int(2, 9);
      return numQ({
        text: `$${a} \\times ${b}$ kaçtır?`,
        ans: a * b,
        wrong: [a * b + a, a * b - a, a + b, a * b + b],
        sol: lv === 1 ? [`${a} adımla say: ${Array.from({ length: b }, (_, i) => a * (i + 1)).join(', ')}`, `$${a} \\times ${b} = ${a * b}$`] : [`Komşu işlemden kur: $${a} \\times ${b - 1} = ${a * (b - 1)}$`, `Bir grup ekle: $${a * (b - 1)} + ${a} = ${a * b}$`],
      });
    },
    // the missing factor
    (r, lv) => {
      const a = lv === 1 ? r.pick([2, 5]) : lv === 2 ? r.int(3, 9) : r.int(6, 9);
      const b = lv === 3 ? r.int(6, 9) : r.int(2, 9);
      const showLeft = r.bool();
      return numQ({
        text: showLeft ? `Kutuya hangi sayı gelir?\n\n$$\\square \\times ${a} = ${a * b}$$` : `Kutuya hangi sayı gelir?\n\n$$${a} \\times \\square = ${a * b}$$`,
        ans: b,
        wrong: [a, b + 1, b - 1, a * b - a],
        sol: [`${a} adımla say: ${Array.from({ length: b }, (_, i) => a * (i + 1)).join(', ')}`, `$${a * b}$ sayısı ${b}. sırada. Kutu: $${b}$`],
      });
    },
    // square numbers
    (r, lv) => {
      const n = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(5, 9) : r.int(6, 10);
      if (lv < 3)
        return numQ({
          text: `Pullar kare biçiminde dizilmiş. Kaç pul var?`,
          viz: { t: 'array', rows: n, cols: n },
          ans: n * n,
          wrong: [n + n, n * (n + 1), n * (n - 1), n * n + n],
          sol: [`${n} satır, her satırda ${n} pul.`, `$${n} \\times ${n} = ${n * n}$`],
        });
      const m = r.int(2, 5);
      return numQ({
        text: `Kenarında ${n} pul olan bir kare ile kenarında ${m} pul olan bir kare yapıldı. Toplam kaç pul kullanıldı?`,
        ans: n * n + m * m,
        wrong: [n * n, (n + m) * (n + m), n * m, n * n + m],
        sol: [`Birinci kare: $${n} \\times ${n} = ${n * n}$`, `İkinci kare: $${m} \\times ${m} = ${m * m}$`, `Toplam: $${n * n} + ${m * m} = ${n * n + m * m}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Çarpmanın özellikleri
const carpmaOzellik: Lesson = {
  id: 'ilk-carpma-ozellik',
  goal: 'Çarpmanın değişme, birleşme ve dağılma özelliklerini ve 0, 1, 10, 100 ile çarpmayı kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir kolide 3 sıra var, her sırada 7 şişe. Koliyi yan çevirirsen 7 sıra olur ve her sırada 3 şişe görünür.\n\nŞişe sayısı değişti mi? Çarpmanın kurallarını bilirsen hesabı kolaylaştırırsın.',
      viz: { t: 'array', rows: 3, cols: 7 },
    },
    {
      k: 'explain',
      text: 'Diziyi yan çevirirsen satır ile sütun yer değiştirir. Pul sayısı aynı kalır.\n\n$$3 \\times 7 = 7 \\times 3 = 21$$\n\nBuna **değişme özelliği** denir.',
      viz: { t: 'array', rows: 7, cols: 3 },
      rule: 'Değişme: çarpanların yeri değişirse çarpım değişmez. $3 \\times 7 = 7 \\times 3$',
    },
    {
      k: 'explain',
      viz: { t: 'table', head: ['Önce 2×5', 'Önce 5×7'], rows: [['$(2 \\times 5) \\times 7$', '$2 \\times (5 \\times 7)$'], ['$10 \\times 7 = 70$', '$2 \\times 35 = 70$']] },
      text: 'Üç sayıyı çarparken hangi ikisini önce çarptığın önemli değil. Buna **birleşme özelliği** denir.\n\n$(2 \\times 5) \\times 7 = 10 \\times 7 = 70$\n\n$2 \\times (5 \\times 7) = 2 \\times 35 = 70$\n\nParantez, önce yapılacak işlemi gösterir.',
      rule: 'Birleşme: üç sayıyı çarparken hangi ikisini önce çarptığın önemli değildir. $(2 \\times 5) \\times 7 = 2 \\times (5 \\times 7)$',
    },
    {
      k: 'quiz',
      viz: { t: 'array', rows: 4, cols: 9 },
      text: 'Kutuya hangi sayı gelir?\n\n$$4 \\times 9 = 9 \\times \\square$$',
      options: ['$9$', '$36$', '$13$', '$4$'],
      answer: 3,
      why: 'Değişme özelliği: çarpanların yeri değişse de çarpım aynıdır. $4 \\times 9 = 9 \\times 4$.',
    },
    {
      k: 'explain',
      text: 'Bir çarpmayı iki parçaya bölebilirsin. Sürgüyü oynat: 7 satırı iki parçaya ayır.\n\n$7 \\times 6$ işlemini $5 \\times 6$ ve $2 \\times 6$ olarak topla. Buna **dağılma özelliği** denir.',
      viz: {
        t: 'dyn',
        param: { label: 'Üst parçadaki satır', min: 1, max: 6, value: 5 }, play: true,
        view: (v) => ({
          t: 'grid',
          w: 6,
          h: 7,
          rects: [
            { x: 0, y: 7 - v, w: 6, h: v, tone: 'ok', label: String(6 * v) },
            { x: 0, y: 0, w: 6, h: 7 - v, tone: 'info', label: String(6 * (7 - v)) },
          ],
        }),
        caption: (v) => `$7 \\times 6 = ${v} \\times 6 + ${7 - v} \\times 6 = ${6 * v} + ${6 * (7 - v)} = 42$`,
      },
      rule: 'Dağılma: $7 \\times 6 = 5 \\times 6 + 2 \\times 6$. Bir çarpanı parçalara ayırıp çarpımları toplayabilirsin.',
    },
    {
      k: 'explain',
      viz: { t: 'dots', groups: [7], perRow: 7, labels: ['1 grup, 7 nesne'] },
      text: '**1 ile çarpma:** 1 grup, her grupta 7 nesne. Sayı değişmez: $1 \\times 7 = 7$.\n\n**0 ile çarpma:** 5 grup, her grupta hiç nesne yok. Toplam yine yok: $5 \\times 0 = 0$.',
      rule: 'Bir sayıyı 1 ile çarparsan sayı aynı kalır. Bir sayıyı 0 ile çarparsan sonuç 0 olur.',
    },
    {
      k: 'explain',
      text: '**10 ile çarpma:** $4 \\times 10$, 4 onluk demektir. Sonuç $40$. Sayının sağına bir sıfır gelir.\n\n**100 ile çarpma:** $7 \\times 100 = 700$. Sağa iki sıfır gelir.',
      viz: { t: 'blocks', n: 40 },
      rule: '10 ile çarparken sayının sağına bir sıfır, 100 ile çarparken iki sıfır yazılır.',
    },
    {
      k: 'quiz',
      text: 'Hangi işlemin sonucu $0$ **değildir**?',
      options: ['$0 \\times 37$', '$1 \\times 0$', '$37 \\times 1$', '$0 \\times 1$'],
      answer: 2,
      why: '$37 \\times 1 = 37$. Diğerlerinde çarpanlardan biri $0$ olduğu için çarpım $0$ olur.',
    },
    {
      k: 'example',
      text: '$6 \\times 14$ işlemini dağılma özelliğiyle yap.',
      viz: {
        t: 'grid',
        w: 14,
        h: 6,
        rects: [
          { x: 0, y: 0, w: 10, h: 6, tone: 'ok', label: '60' },
          { x: 10, y: 0, w: 4, h: 6, tone: 'info', label: '24' },
        ],
      },
      lines: ['14 sayısını $10 + 4$ olarak ayır.', '$6 \\times 10 = 60$', '$6 \\times 4 = 24$', 'İki parçayı topla: $60 + 24 = 84$'],
    },
    {
      k: 'input',
      viz: { t: 'grid', w: 15, h: 8, rects: [{ x: 0, y: 0, w: 10, h: 8, tone: 'ok', label: '8 × 10' }, { x: 10, y: 0, w: 5, h: 8, tone: 'info', label: '8 × 5' }] },
      text: '$8 \\times 15$ kaçtır? $15 = 10 + 5$ diye ayır.',
      answer: 120,
      hints: ['$8 \\times 10$ kaçtır?', '$8 \\times 10 = 80$. Şimdi $8 \\times 5$ kaçtır? Sonra ikisini topla.'],
      solution: '$8 \\times 10 = 80$ ve $8 \\times 5 = 40$. Toplam: $80 + 40 = 120$.',
    },
    {
      k: 'quiz',
      viz: { t: 'grid', w: 6, h: 3, rects: [{ x: 0, y: 0, w: 4, h: 3, tone: 'ok', label: '3 × 4' }, { x: 4, y: 0, w: 2, h: 3, tone: 'info', label: '3 × 2' }] },
      text: '$3 \\times (4 + 2)$ kaçtır?',
      options: ['$14$', '$12$', '$9$', '$18$'],
      answer: 3,
      why: 'Önce paranteze bak: $4 + 2 = 6$. Sonra $3 \\times 6 = 18$. Yalnız $4$\'ü çarparsan $3 \\times 4 + 2 = 14$ çıkar; bu yanlıştır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1650 dolayı',
      who: 'Eski Mısır',
      viz: { t: 'table', head: ['Kat', 'Sonuç', 'Seç'], rows: [['1', '5', '✓'], ['2', '10', ''], ['4', '20', '✓'], ['8', '40', '✓']] },
      text: 'Eski Mısırlılar çarpmayı ikiye katlayarak yapardı. Ahmes papirüsünde bu yöntem görülür.\n\n$13 \\times 5$ için 5\'i katlarlar: 5, 10, 20, 40. Sonra $8 + 4 + 1 = 13$ olan katları toplarlar: $40 + 20 + 5 = 65$. Bu, dağılma özelliğidir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: {
        t: 'grid',
        w: 20,
        h: 6,
        rects: [
          { x: 0, y: 0, w: 19, h: 6, tone: 'ok', label: '6 × 19' },
          { x: 19, y: 0, w: 1, h: 6, tone: 'err' },
        ],
        note: 'Kırmızı sütun 6: 6 × 20 − 6 = 114',
      },
      text: 'Çarpmanın özellikleri kafadan hesabı kolaylaştırır. Alışverişte "6 tane 19 TL" hesabı için $6 \\times 20 - 6$ de yapılır.\n\nHesap makineleri ve bilgisayarlar çarpmayı da bu özelliklerle parçalar.',
    },
    {
      k: 'explain',
      viz: { t: 'array', rows: 3, cols: 7, markRows: 1 },
      tag: 'ozet',
      text: '- Değişme: $3 \\times 7 = 7 \\times 3$\n- Dağılma: $7 \\times 6 = 5 \\times 6 + 2 \\times 6$\n- 1 ile çarpınca aynı kalır, 0 ile çarpınca 0 olur.\n- 10 ile çarpınca bir, 100 ile çarpınca iki sıfır eklenir.\n\nKarıştırma: $3 \\times (4 + 2)$ ile $3 \\times 4 + 2$ farklıdır.',
    },
  ],
  gens: [
    // distributive split: fill the missing factor
    (r, lv) => {
      const a = lv === 1 ? r.int(2, 6) : r.int(3, 9);
      const b = lv === 1 ? r.int(6, 9) : lv === 2 ? r.int(11, 15) : r.int(13, 19);
      const b1 = lv === 1 ? r.int(2, 5) : 10;
      const b2 = b - b1;
      return numQ({
        text: `Kutuya hangi sayı gelir?\n\n$$${a} \\times ${b} = ${a} \\times ${b1} + ${a} \\times \\square$$`,
        ans: b2,
        wrong: [b, b1, a, b2 + 1],
        sol: [`$${b}$ sayısını $${b1} + ${b2}$ olarak ayırdık.`, `Dağılma özelliği: $${a} \\times ${b} = ${a} \\times ${b1} + ${a} \\times ${b2}$`, `Kutu: $${b2}$`],
      });
    },
    // times 10 and 100
    (r, lv) => {
      const k = lv === 1 ? 10 : lv === 2 ? r.pick([10, 100]) : 100;
      const n = lv === 1 ? r.int(2, 9) : lv === 2 ? (k === 10 ? r.int(11, 99) : r.int(2, 9)) : r.int(12, 99);
      return numQ({
        text: `$${n} \\times ${k}$ kaçtır?`,
        ans: n * k,
        wrong: [n * k * 10, n * k / 10, n + k, n * (k - 1)],
        sol: [k === 10 ? `10 ile çarparken sayının sağına bir sıfır yazılır.` : `100 ile çarparken sayının sağına iki sıfır yazılır.`, `$${n} \\times ${k} = ${tex(n * k)}$`],
      });
    },
    // three factors: pair the easy ones first
    (r, lv) => {
      const n = r.int(2, 9);
      const [a, b, c] = lv === 1 ? [r.int(2, 4), r.int(2, 4), r.int(2, 4)] : lv === 2 ? r.shuffle([2, 5, n]) : r.shuffle([4, 25, n]);
      const pair = lv === 1 ? a * b : lv === 2 ? 10 : 100;
      const total = a * b * c;
      return numQ({
        text: `$${a} \\times ${b} \\times ${c}$ kaçtır?`,
        ans: total,
        wrong: [a + b + c, a * b + c, a + b * c, total + pair],
        sol:
          lv === 1
            ? [`Birleşme özelliği: önce ilk ikisini çarp.`, `$${a} \\times ${b} = ${a * b}$`, `$${a * b} \\times ${c} = ${total}$`]
            : [`Kolay çiftleri bul: ${lv === 2 ? '$2 \\times 5 = 10$' : '$4 \\times 25 = 100$'}`, `Kalan çarpan: $${n}$`, `$${pair} \\times ${n} = ${total}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Çok basamaklı çarpma
const cokBasamakCarpma: Lesson = {
  id: 'ilk-cok-basamak-carpma',
  goal: 'İki ve üç basamaklı bir sayıyı bir basamaklı bir sayıyla, iki basamaklı bir sayıyı iki basamaklı bir sayıyla çarpabilirsin.',
  steps: [
    {
      k: 'explain',
      viz: { t: 'grid', w: 23, h: 4, rects: [{ x: 0, y: 0, w: 23, h: 4, tone: 'warn', label: '23 × 4 = ?' }] },
      tag: 'neden',
      text: 'Bir otobüste 23 koltuk var. 4 otobüs var. Kaç koltuk var?\n\n$23 + 23 + 23 + 23$ yazmak uzun. Çarpım tablosu da 23\'e kadar gitmez. Büyük sayıyı parçalara ayırmak gerekir.',
    },
    {
      k: 'explain',
      text: '23 sayısını $20 + 3$ olarak ayır. Her parçayı 4 ile çarp, sonra topla.\n\n$$23 \\times 4 = 20 \\times 4 + 3 \\times 4 = 80 + 12 = 92$$',
      viz: {
        t: 'grid',
        w: 23,
        h: 4,
        rects: [
          { x: 0, y: 0, w: 20, h: 4, tone: 'ok', label: '80' },
          { x: 20, y: 0, w: 3, h: 4, tone: 'info', label: '12' },
        ],
      },
      rule: 'Çok basamaklı sayıyı onluk ve birliğe ayır, ayrı ayrı çarp, topla: $23 \\times 4 = 80 + 12$',
    },
    {
      k: 'explain',
      viz: { t: 'table', head: ['Onlar', 'Birler'], rows: [['1 (elde)', ''], ['2', '3'], ['×', '4'], ['9', '2']] },
      text: 'Aynı işlemi alt alta yazarak yaparız. **Birlerden** başla. Tahtaya bak.\n\n$3 \\times 4 = 12$: birler basamağına $2$ yaz, $1$ onluğu **elde** olarak tut.\n\nSonra onlara geç: $2 \\times 4 = 8$ ve elde $1$: $9$. Sonuç $92$.',
      rule: 'Alt alta çarparken birlerden başla. Birlerin çarpımı 10 veya fazlaysa onluğu elde olarak onlara ekle.',
    },
    {
      k: 'quiz',
      viz: { t: 'grid', w: 14, h: 5, rects: [{ x: 0, y: 0, w: 10, h: 5, tone: 'ok', label: '10 × 5' }, { x: 10, y: 0, w: 4, h: 5, tone: 'info', label: '4 × 5' }] },
      text: '$14 \\times 5$ kaçtır?',
      options: ['$50$', '$70$', '$20$', '$74$'],
      answer: 1,
      why: 'Birler: $4 \\times 5 = 20$. $0$ yaz, $2$ elde. Onlar: $1 \\times 5 = 5$, elde ile $7$. Sonuç $70$.',
    },
    {
      k: 'example',
      viz: { t: 'grid', w: 36, h: 4, rects: [{ x: 0, y: 0, w: 30, h: 4, tone: 'ok', label: '30 × 4' }, { x: 30, y: 0, w: 6, h: 4, tone: 'info', label: '6 × 4' }] },
      text: '$36 \\times 4$ işlemini alt alta yap.',
      lines: ['Birler: $6 \\times 4 = 24$. $4$ yaz, $2$ elde.', 'Onlar: $3 \\times 4 = 12$', 'Eldeyi ekle: $12 + 2 = 14$. Onlar ve yüzler basamağına $14$ yaz.', 'Sonuç: $144$'],
    },
    {
      k: 'input',
      viz: { t: 'grid', w: 47, h: 3, rects: [{ x: 0, y: 0, w: 40, h: 3, tone: 'ok', label: '40 × 3' }, { x: 40, y: 0, w: 7, h: 3, tone: 'info', label: '7 × 3' }] },
      text: '$47 \\times 3$ kaçtır?',
      answer: 141,
      hints: ['Birlerden başla: $7 \\times 3$ kaçtır?', '$7 \\times 3 = 21$. $1$ yaz, $2$ elde. Sonra $4 \\times 3$ ve eldeyi ekle.'],
      solution: 'Birler: $7 \\times 3 = 21$, $1$ yaz, $2$ elde. Onlar: $4 \\times 3 = 12$, $12 + 2 = 14$. Sonuç: $141$.',
    },
    {
      k: 'explain',
      text: 'İki basamaklı sayıyı iki basamaklı sayıyla çarparken **alan** düşün. $13 \\times 12$, 13 ve 12 kenarlı bir dikdörtgendir.\n\nDikdörtgeni 4 parçaya böl: $10 \\times 10$, $3 \\times 10$, $10 \\times 2$, $3 \\times 2$.',
      viz: {
        t: 'grid',
        w: 13,
        h: 12,
        rects: [
          { x: 0, y: 0, w: 10, h: 10, tone: 'ok', label: '100' },
          { x: 10, y: 0, w: 3, h: 10, tone: 'info', label: '30' },
          { x: 0, y: 10, w: 10, h: 2, tone: 'warn', label: '20' },
          { x: 10, y: 10, w: 3, h: 2, tone: 'vio', label: '6' },
        ],
      },
    },
    {
      k: 'example',
      viz: {
        t: 'grid',
        w: 13,
        h: 12,
        rects: [
          { x: 0, y: 0, w: 13, h: 10, tone: 'ok', label: '13 × 10 = 130' },
          { x: 0, y: 10, w: 13, h: 2, tone: 'info', label: '13 × 2 = 26' },
        ],
      },
      text: '$13 \\times 12$ işlemini alt alta yap.',
      lines: ['12 sayısı $10 + 2$. Önce 2 ile çarp: $13 \\times 2 = 26$', 'Sonra 10 ile çarp: $13 \\times 10 = 130$', 'Bu satırı bir basamak sola kaydır. Sağına $0$ gelir.', 'İki satırı topla: $26 + 130 = 156$', 'Alan modeliyle aynı: $100 + 30 + 20 + 6 = 156$'],
    },
    {
      k: 'explain',
      viz: { t: 'table', head: ['İşlem', 'Sonuç'], rows: [['$13 \\times 2$', '$26$'], ['$13 \\times 10$ (doğru)', '$130$'], ['$13 \\times 10$ (sıfır unutuldu)', '$13$, toplam $39$ yanlış']] },
      tag: 'dikkat',
      text: 'Onlar basamağıyla çarparken sağa $0$ yazmayı unutma.\n\n$13 \\times 10 = 130$. Sağa $0$ yazmazsan $13$ çıkar ve toplam yanlış olur: $26 + 13 = 39$.',
    },
    {
      k: 'quiz',
      viz: {
        t: 'grid',
        w: 21,
        h: 12,
        rects: [
          { x: 0, y: 0, w: 20, h: 10, tone: 'ok', label: '20 × 10' },
          { x: 20, y: 0, w: 1, h: 10, tone: 'info' },
          { x: 0, y: 10, w: 20, h: 2, tone: 'warn', label: '20 × 2' },
          { x: 20, y: 10, w: 1, h: 2, tone: 'vio' },
        ],
        note: '21 = 20 + 1 ve 12 = 10 + 2',
      },
      text: '$21 \\times 12$ kaçtır?',
      options: ['$42$', '$210$', '$232$', '$252$'],
      answer: 3,
      why: '$21 \\times 2 = 42$ ve $21 \\times 10 = 210$. Toplam: $42 + 210 = 252$. Yalnız $42$ veya yalnız $210$ eksik hesaptır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1202',
      who: 'Pisalı Leonardo (Fibonacci)',
      text: 'Fibonacci, Hint-Arap rakamlarını *Liber Abaci* adlı kitabıyla 1202\'de Avrupa\'ya tanıttı. Tüccarlar Roma rakamlarını bırakmaya başladı.\n\nBasamak değeri sayesinde çarpma, alt alta yazılarak yapılabildi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: {
        t: 'grid',
        w: 24,
        h: 12,
        rects: [
          { x: 0, y: 0, w: 20, h: 10, tone: 'ok', label: '20 × 10' },
          { x: 20, y: 0, w: 4, h: 10, tone: 'info', label: '4 × 10' },
          { x: 0, y: 10, w: 20, h: 2, tone: 'warn', label: '20 × 2' },
          { x: 20, y: 10, w: 4, h: 2, tone: 'vio', label: '4 × 2' },
        ],
        note: '24 öğrenci × 12 kalem',
      },
      text: '24 öğrencinin her birine 12 kalem verilirse $24 \\times 12$ hesaplanır. Yılda 52 hafta, her hafta 7 gün vardır: $52 \\times 7$.\n\nMarkette fiş çıkarırken bilgisayar da aynı çarpmayı yapar.',
    },
    {
      k: 'explain',
      viz: { t: 'dyn', param: { label: 'Birler basamağı', min: 1, max: 9, value: 3 }, play: true, view: (v) => ({ t: 'grid', w: 20 + v, h: 4, rects: [{ x: 0, y: 0, w: 20, h: 4, tone: 'ok', label: '80' }, { x: 20, y: 0, w: v, h: 4, tone: 'info', label: String(4 * v) }] }), caption: (v) => `$${20 + v} \\times 4 = 80 + ${4 * v} = ${80 + 4 * v}$` },
      tag: 'ozet',
      text: '- Sayıyı onluk ve birliğe ayır, çarp, topla.\n- Alt alta çarparken birlerden başla, eldeyi onlara ekle.\n- İkinci çarpanın onlar basamağıyla çarparken sağa $0$ yaz.\n\nKarıştırma: $13 \\times 10 = 130$, $13 \\times 1 = 13$.',
    },
  ],
  gens: [
    // two- or three-digit times one digit
    (r, lv) => {
      const b = lv === 1 ? r.int(2, 4) : r.int(3, 9);
      let a = lv === 1 ? r.int(11, 23) : lv === 2 ? r.int(15, 99) : r.int(104, 499);
      if (lv < 3 && a % 10 === 0) a += 1;
      const ans = a * b;
      const ones = a % 10;
      const rest = Math.floor(a / 10);
      return numQ({
        text: `$${a} \\times ${b}$ kaçtır?`,
        ans,
        wrong: [rest * b * 10 + ((ones * b) % 10), ans - 10, ans + 10, ones * b],
        sol: [`$${a} = ${rest * 10} + ${ones}$`, `$${rest * 10} \\times ${b} = ${rest * 10 * b}$ ve $${ones} \\times ${b} = ${ones * b}$`, `$${rest * 10 * b} + ${ones * b} = ${tex(ans)}$`],
      });
    },
    // two digits times two digits
    (r, lv) => {
      const a = lv === 1 ? r.int(11, 15) : lv === 2 ? r.int(12, 29) : r.int(23, 49);
      let b = lv === 1 ? r.int(11, 14) : lv === 2 ? r.int(11, 19) : r.int(21, 39);
      if (b % 10 === 0) b += 1;
      const u = b % 10;
      const t = Math.floor(b / 10);
      const p1 = a * u;
      const p2 = a * t * 10;
      return numQ({
        text: `$${a} \\times ${b}$ kaçtır?`,
        ans: a * b,
        wrong: [p1, p2, p1 + a * t, Math.floor(a / 10) * t * 100 + (a % 10) * u],
        sol: [`$${b} = ${t * 10} + ${u}$`, `$${a} \\times ${u} = ${p1}$`, `$${a} \\times ${t * 10} = ${tex(p2)}$`, `$${p1} + ${tex(p2)} = ${tex(a * b)}$`],
      });
    },
    // a story: price and amount
    (r, lv) => {
      const kap = r.pick(KAP);
      const nesne = r.pick(NESNE);
      let n = lv === 1 ? r.int(12, 25) : lv === 2 ? r.int(24, 68) : r.int(25, 48);
      if (n % 10 === 0) n += 1;
      let m = lv === 1 ? r.int(3, 5) : lv === 2 ? r.int(4, 9) : r.int(12, 24);
      if (m >= 10 && m % 10 === 0) m += 1;
      const ans = n * m;
      return numQ({
        text: `${n} ${kap[0]} var. Her ${kap[1]} ${m} ${nesne} var. Toplam kaç ${nesne} var?`,
        ans,
        wrong: [n + m, n * (m % 10) + n * Math.floor(m / 10), ans - n, ans + 10],
        sol: m < 10 ? [`$${n} \\times ${m}$ işlemini yap.`, `$${n} = ${Math.floor(n / 10) * 10} + ${n % 10}$`, `$${Math.floor(n / 10) * 10 * m} + ${(n % 10) * m} = ${tex(ans)}$`] : [`$${n} \\times ${m}$ işlemini yap.`, `$${n} \\times ${m % 10} = ${n * (m % 10)}$`, `$${n} \\times ${Math.floor(m / 10) * 10} = ${n * Math.floor(m / 10) * 10}$`, `$${n * (m % 10)} + ${n * Math.floor(m / 10) * 10} = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Bölme: eşit paylaştırma
const bolme: Lesson = {
  id: 'ilk-bolme',
  goal: 'Eşit paylaştırma ve gruplama problemlerini bölme işlemiyle yazabilir, bölmeyi çarpmanın tersi olarak kullanabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '12 elman var. 3 arkadaşına vereceksin. Kimse üzülmesin diye herkese aynı sayıda vermek istiyorsun.\n\nHer arkadaşına kaç elma düşer?',
      viz: { t: 'dots', groups: [12], perRow: 6 },
    },
    {
      k: 'explain',
      text: 'Elmaları sırayla birer birer dağıt. Herkes aynı sayıda elma alınca dur. Buna **eşit paylaştırma** denir.\n\n12 elma 3 kişiye paylaşılınca her kişiye 4 elma düşer. Oynat düğmesine bas ve izle.',
      viz: {
        t: 'dyn',
        param: { label: 'Dağıtılan elma', min: 0, max: 12, value: 12 }, play: true,
        // the apples are dealt one by one: the 1st to Ali, the 2nd to Ece, the 3rd to Can, the 4th to Ali again
        view: (v) => ({ t: 'dots', groups: [Math.floor((v + 2) / 3), Math.floor((v + 1) / 3), Math.floor(v / 3)], perRow: 2, labels: ['Ali', 'Ece', 'Can'] }),
        caption: (v) => (v === 12 ? '$12 \\div 3 = 4$: her kişiye 4 elma düşer.' : `${v} elma dağıtıldı, ${12 - v} elma kaldı.`),
      },
    },
    {
      k: 'explain',
      text: 'Bölmenin ikinci yolu **gruplamadır**. Her gruba kaç nesne konacağını baştan söylersin.\n\n12 elmayı 3\'er elmalık torbalara koy. Kaç torba olur? 4 torba.',
      viz: { t: 'dots', groups: [3, 3, 3, 3], perRow: 3, labels: ['1. torba', '2. torba', '3. torba', '4. torba'] },
    },
    {
      k: 'quiz',
      viz: { t: 'dots', groups: [20], perRow: 10, labels: ['20 kalem'] },
      text: '20 kalemi 4 kutuya eşit paylaştırıyorsun. Her kutuya kaç kalem düşer?',
      options: ['$16$', '$24$', '$5$', '$80$'],
      answer: 2,
      why: 'Her kutuya aynı sayıda koyunca 5 kalem düşer: $5 + 5 + 5 + 5 = 20$.',
    },
    {
      k: 'explain',
      text: 'Bölme işareti $\\div$. $12 \\div 3 = 4$ okunuşu: "on iki bölü üç eşittir dört".\n\nBölünen sayı **bölünen**, bölen sayı **bölen**, sonuç **bölüm** olur.',
      viz: { t: 'table', head: ['Bölünen', 'Bölen', 'Bölüm'], rows: [['$12$', '$3$', '$4$']] },
      rule: 'Bölünen $\\div$ bölen = bölüm. $12 \\div 3 = 4$',
    },
    {
      k: 'explain',
      text: 'Bölme, çarpmanın **tersidir**. Çarpma grupları toplar, bölme geri açar.\n\n$3 \\times 4 = 12$ ise $12 \\div 3 = 4$ ve $12 \\div 4 = 3$.\n\nBölmeyi çarpım tablosundan bulursun.',
      viz: { t: 'array', rows: 3, cols: 4 },
      rule: '$3 \\times 4 = 12$ ise $12 \\div 3 = 4$ ve $12 \\div 4 = 3$. Bölme çarpmanın tersidir.',
    },
    {
      k: 'example',
      text: '$56 \\div 7$ kaçtır?',
      viz: { t: 'array', rows: 7, cols: 8 },
      lines: ['Soruyu çarpmaya çevir: $7 \\times \\square = 56$', '7\'lerin tablosuna bak: 7, 14, 21, 28, 35, 42, 49, 56', '56, sekizinci sayıdır: $7 \\times 8 = 56$', 'Öyleyse $56 \\div 7 = 8$'],
    },
    {
      k: 'input',
      viz: { t: 'dots', groups: [45], perRow: 10, labels: ['45 pul'] },
      text: '$45 \\div 9$ kaçtır?',
      answer: 5,
      hints: ['$9 \\times \\square = 45$ olan sayıyı ara.', '9\'ların tablosuna bak: 9, 18, 27, 36, 45. Kaçıncı sayı?'],
      solution: '$9 \\times 5 = 45$ olduğu için $45 \\div 9 = 5$.',
    },
    {
      k: 'explain',
      viz: { t: 'table', head: ['İşlem', 'Anlamı', 'Her kişiye'], rows: [['$12 \\div 3$', '12 elma, 3 kişi', '4 elma'], ['$3 \\div 12$', '3 elma, 12 kişi', '1 elma bile düşmez']] },
      tag: 'dikkat',
      text: 'Bölmede sıra önemlidir. $12 \\div 3 = 4$ ama $3 \\div 12$ aynı değildir.\n\nBölünen paylaşılan miktardır, her zaman önce yazılır. Çarpmada çarpanların yeri değişir; bölmede değişmez.',
    },
    {
      k: 'quiz',
      text: '$7 \\times 6 = 42$ biliyorsun. $42 \\div 6$ kaçtır?',
      options: ['$36$', '$48$', '$6$', '$7$'],
      answer: 3,
      why: 'Bölme çarpmanın tersidir. $7 \\times 6 = 42$ ise $42 \\div 6 = 7$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1659',
      who: 'Johann Rahn',
      text: 'Bölme için $\\div$ işareti ilk kez Zürihli Johann Rahn\'ın 1659\'da basılan cebir kitabında kullanıldı.\n\nBugün bölmeyi çoğu zaman kesir çizgisiyle yazarız. Hesap makinesi tuşlarında $\\div$ hâlâ durur.',
    },
    {
      k: 'explain',
      viz: { t: 'frac', shape: 'pie', items: [{ n: 1, d: 4, label: '4 kişiye: her biri 1 dilim' }] },
      tag: 'kullanim',
      text: 'Pizzayı arkadaşlara paylaştırırken, sınıfı gruplara ayırırken, harçlığı haftanın günlerine bölerken bölme yaparsın.\n\nBir yolun kaç adımda biteceğini de bölmeyle bulursun.',
    },
    {
      k: 'explain',
      viz: { t: 'array', rows: 3, cols: 4, markRows: 1 },
      tag: 'ozet',
      text: '- Bölme eşit paylaştırmadır ya da gruplamadır.\n- Bölünen $\\div$ bölen = bölüm.\n- Bölme çarpmanın tersidir: $3 \\times 4 = 12$ ise $12 \\div 4 = 3$.\n\nKarıştırma: bölünen ile bölen yer değiştirmez.',
    },
  ],
  gens: [
    // equal sharing: how many for each
    (r, lv) => {
      const b = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(3, 9) : r.int(6, 9);
      const q = lv === 1 ? r.int(2, 6) : lv === 2 ? r.int(3, 9) : r.int(6, 12);
      const a = b * q;
      const nesne = r.pick(NESNE);
      const kap = r.pick(KAP);
      return numQ({
        text: `${a} ${nesne} ${b} ${kap[2]} eşit paylaştırılıyor. Her ${kap[1]} kaç ${nesne} olur?`,
        viz: lv === 1 ? { t: 'dots', groups: Array(b).fill(q), perRow: 3 } : undefined,
        ans: q,
        wrong: [a, a - b, q + 1, b],
        sol: [`Eşit paylaştırma: $${a} \\div ${b}$`, `$${b} \\times ${q} = ${a}$ olduğu için $${a} \\div ${b} = ${q}$`],
      });
    },
    // a division from the table
    (r, lv) => {
      const b = lv === 1 ? r.pick([2, 5, 10]) : lv === 2 ? r.int(3, 9) : r.int(6, 9);
      const q = lv === 3 ? r.int(6, 12) : r.int(2, 9);
      const a = b * q;
      return numQ({
        text: `$${a} \\div ${b}$ kaçtır?`,
        ans: q,
        wrong: [a - b, q + 1, q - 1, b],
        sol: [`Çarpmaya çevir: $${b} \\times \\square = ${a}$`, `$${b} \\times ${q} = ${a}$`, `$${a} \\div ${b} = ${q}$`],
      });
    },
    // find the missing term
    (r, lv) => {
      const b = lv === 1 ? r.int(2, 5) : r.int(3, 9);
      const q = lv === 3 ? r.int(6, 12) : r.int(2, 9);
      const a = b * q;
      let kind = lv === 1 ? r.int(0, 1) : r.int(0, 2);
      if (kind === 2 && q === b) kind = 0;
      if (kind === 0)
        return numQ({
          text: `Kutuya hangi sayı gelir?\n\n$$\\square \\div ${b} = ${q}$$`,
          ans: a,
          wrong: [q + b, b, q, a + b],
          sol: [`Bölme çarpmanın tersidir: $${q} \\times ${b} = ${a}$`, `Kutu: $${a}$`],
        });
      if (kind === 1)
        return numQ({
          text: `Kutuya hangi sayı gelir?\n\n$$${a} \\div \\square = ${q}$$`,
          ans: b,
          wrong: [q, a - q, a, b + 1],
          sol: [`$${q} \\times \\square = ${a}$ olan sayıyı ara.`, `$${q} \\times ${b} = ${a}$`, `Kutu: $${b}$`],
        });
      return numQ({
        text: `$${a} \\div ${b} = ${q}$ olduğunu biliyorsun. $${a} \\div ${q}$ kaçtır?`,
        ans: b,
        wrong: [q, a - q, a, q + b],
        sol: [`$${b} \\times ${q} = ${a}$`, `Çarpanlardan birine bölersen diğeri çıkar: $${a} \\div ${q} = ${b}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Kalanlı bölme
const kalan: Lesson = {
  id: 'ilk-kalan',
  goal: 'Kalanlı bölme yapabilir, kalanı yorumlayabilir ve sonucu çarpmayla kontrol edebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '14 kalemin var. Kutulara 4\'er kalem koyuyorsun. 3 kutu doluyor. Geriye 2 kalem kalıyor.\n\nHer sayı tam bölünmez. Artan miktarı da söylemek gerekir.',
      viz: { t: 'dots', groups: [4, 4, 4, 2], perRow: 4, labels: ['4', '4', '4', '2'] },
    },
    {
      k: 'explain',
      viz: { t: 'dots', groups: [4, 4, 4, 2], perRow: 4, labels: ['4', '4', '4', 'kalan 2'] },
      text: 'Eşit gruplar yapınca artan nesnelere **kalan** denir.\n\n$14 \\div 4$ işleminde bölüm $3$, kalan $2$.\n\nYazılışı: $14 \\div 4 = 3$ (kalan $2$).',
      rule: 'Eşit gruplar yapınca artan nesne sayısı kalandır. $14 \\div 4 = 3$, kalan $2$',
    },
    {
      k: 'explain',
      text: 'Kalanı bulmak için 4\'erli say: 4, 8, 12, 16. 14\'ü **geçmeyen** en büyük sayı 12\'dir. 12, 3 grup eder.\n\nKalan: $14 - 12 = 2$.',
      viz: { t: 'numline', min: 0, max: 16, labelEvery: 4, marks: [{ x: 14, label: '14', tone: 'warn' }], jumps: [{ from: 0, to: 4, label: '+4' }, { from: 4, to: 8, label: '+4' }, { from: 8, to: 12, label: '+4' }] },
    },
    {
      k: 'quiz',
      viz: { t: 'dots', groups: [17], perRow: 9, labels: ['17 pul'] },
      text: '$17 \\div 5$ işleminin bölümü ve kalanı nedir?',
      options: ['bölüm $3$, kalan $2$', 'bölüm $2$, kalan $3$', 'bölüm $3$, kalan $1$', 'bölüm $4$, kalan $2$'],
      answer: 0,
      why: '5\'erli say: 5, 10, 15. 17\'yi geçmeyen en büyük 15, yani 3 grup. Kalan: $17 - 15 = 2$.',
    },
    {
      k: 'explain',
      text: 'Kalan her zaman bölenden **küçüktür**. Kalan bölenden büyük olursa bir grup daha yapabilirsin.\n\nSürgüyle elma sayısını değiştir; kalan hep 4\'ten küçük kalır.',
      viz: {
        t: 'dyn',
        param: { label: 'Elma sayısı', min: 12, max: 19, value: 14 }, play: true,
        view: (v) => ({ t: 'dots', groups: [...Array(Math.floor(v / 4)).fill(4), ...(v % 4 ? [v % 4] : [])], perRow: 4, labels: [...Array(Math.floor(v / 4)).fill('4'), ...(v % 4 ? [String(v % 4)] : [])] }),
        caption: (v) => `$${v} \\div 4$: bölüm $${Math.floor(v / 4)}$, kalan $${v % 4}$`,
      },
      rule: 'Kalan her zaman bölenden küçüktür.',
    },
    {
      k: 'explain',
      text: 'Sonucu çarpmayla kontrol edersin. Bölen ile bölümü çarp, kalanı ekle. Bölünen çıkmalıdır.\n\n$14 = 4 \\times 3 + 2$. Doğru çıktı.',
      viz: { t: 'dots', groups: [12, 2], perRow: 4, labels: ['4 × 3 = 12', 'kalan 2'] },
      rule: 'Bölünen = bölen $\\times$ bölüm + kalan. Örnek: $14 = 4 \\times 3 + 2$',
    },
    {
      k: 'example',
      viz: { t: 'numline', min: 0, max: 48, step: 6, labelEvery: 1, marks: [{ x: 47, tone: 'warn' }], jumps: [{ from: 0, to: 42, label: '6 × 7', tone: 'ok' }, { from: 42, to: 47, label: '47', tone: 'vio' }] },
      text: '$47 \\div 6$ işleminin bölümünü ve kalanını bul.',
      lines: ['6\'lıları say: 6, 12, 18, 24, 30, 36, 42, 48', '47\'yi geçmeyen en büyük sayı 42. Yedinci sayı: $6 \\times 7 = 42$', 'Bölüm $7$. Kalan: $47 - 42 = 5$', 'Kontrol: $6 \\times 7 + 5 = 47$. Kalan $5$, $6$\'dan küçük.'],
    },
    {
      k: 'input',
      viz: { t: 'numline', min: 0, max: 42, step: 7, labelEvery: 1, marks: [{ x: 38, label: '38', tone: 'warn' }] },
      text: '$38 \\div 7$ işleminin **kalanı** kaçtır?',
      answer: 3,
      hints: ['7\'lerle say: 7, 14, 21, 28, 35, 42. 38\'i geçmeyen en büyük hangisi?', '35. Şimdi $38 - 35$ kaçtır?'],
      solution: '$7 \\times 5 = 35$ ve $35 \\le 38$. Kalan: $38 - 35 = 3$. Kontrol: $7 \\times 5 + 3 = 38$.',
    },
    {
      k: 'explain',
      viz: { t: 'dots', groups: [6, 6, 6, 5], perRow: 3, labels: ['1. minibüs', '2. minibüs', '3. minibüs', 'kalan 5'] },
      tag: 'dikkat',
      text: 'Problemde kalanı yorumla.\n\n23 kişi, minibüs 6 kişilik. $23 \\div 6 = 3$, kalan $5$. 3 minibüs 18 kişi taşır; 5 kişi yolda kalır. Bu yüzden **4 minibüs** gerekir.\n\nKalan varsa bir grup daha lazım olur.',
    },
    {
      k: 'quiz',
      viz: { t: 'numline', min: 0, max: 32, step: 4, labelEvery: 1, marks: [{ x: 30, label: '30', tone: 'warn' }] },
      text: '30 öğrenci 4 kişilik masalara oturacak. En az kaç masa gerekir?',
      options: ['$7$', '$2$', '$8$', '$9$'],
      answer: 2,
      why: '$30 \\div 4 = 7$, kalan $2$. 7 masa 28 kişiyi oturtur. Kalan 2 kişi için bir masa daha gerekir: $8$ masa.',
    },
    {
      k: 'explain',
      viz: {
        t: 'dyn',
        param: { label: 'Geçen saat', min: 0, max: 8, value: 5 },
        play: true,
        // 10 o'clock and v hours later: after 12 the count starts again
        view: (v) => ({ t: 'clock', h: 10 + v > 12 ? v - 2 : 10 + v, m: 0 }),
        caption: (v) => (10 + v > 12 ? `$10 + ${v} = ${10 + v}$ ve $${10 + v} - 12 = ${v - 2}$: saat ${v - 2}` : `$10 + ${v} = ${10 + v}$: saat ${10 + v}`),
      },
      tag: 'tarih',
      when: '1801',
      who: 'Carl Friedrich Gauss',
      text: 'Gauss, 24 yaşında yazdığı kitapta kalanlarla hesap yapmanın düzenini kurdu.\n\nSaat de bir kalan hesabıdır: saat 10\'dan 5 saat sonra saat $15 \\div 12$ işleminin kalanı olan 3\'tür.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Haftanın hangi günü olacağını kalanla bulursun: 7 günden artan günlere bak. Kimlik ve barkod numaralarının kontrolü de kalanla yapılır.\n\nKutu, masa, otobüs hesaplarında kalan sorusu hep çıkar.',
    },
    {
      k: 'explain',
      viz: { t: 'dots', groups: [4, 4, 4, 2], perRow: 4, labels: ['4', '4', '4', 'kalan 2'] },
      tag: 'ozet',
      text: '- Eşit gruplardan artan nesneler kalandır.\n- Kalan bölenden küçüktür.\n- Bölünen = bölen $\\times$ bölüm + kalan.\n\nKarıştırma: problemde kalan varsa "kaç kutu gerekir?" cevabı bölümden bir fazladır.',
    },
  ],
  gens: [
    // find the remainder
    (r, lv) => {
      const b = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(4, 9) : r.int(6, 9);
      const q = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(3, 9) : r.int(7, 12);
      const rem = r.int(1, b - 1);
      const a = b * q + rem;
      return numQ({
        text: `$${a} \\div ${b}$ işleminde kalan kaçtır?`,
        ans: rem,
        wrong: [q, b - rem, rem + 1, b],
        sol: [`Bölenin katlarını say: $${b} \\times ${q} = ${b * q}$. Bu sayı ${a} sayısını geçmiyor.`, `Bir sonraki kat ${b * (q + 1)}. Bu sayı ${a} sayısından büyük.`, `Kalan: $${a} - ${b * q} = ${rem}$`],
      });
    },
    // dividend from divisor, quotient and remainder
    (r, lv) => {
      const b = lv === 1 ? r.int(3, 6) : lv === 2 ? r.int(5, 9) : r.int(7, 12);
      const q = lv === 1 ? r.int(2, 6) : lv === 2 ? r.int(5, 9) : r.int(12, 20);
      const rem = r.int(1, b - 1);
      const a = b * q + rem;
      return numQ({
        text: `Bir bölme işleminde bölen $${b}$, bölüm $${q}$, kalan $${rem}$. Bölünen kaçtır?`,
        ans: a,
        wrong: [b * q, b + q + rem, b * (q + rem), b * q - rem],
        sol: ['Bölünen = bölen $\\times$ bölüm + kalan', `$${b} \\times ${q} = ${b * q}$`, `$${b * q} + ${rem} = ${a}$`],
      });
    },
    // a story: full boxes, boxes needed, leftover
    (r, lv) => {
      const kap = r.pick(KAP);
      const nesne = r.pick(NESNE);
      const b = lv === 1 ? r.int(3, 5) : r.int(4, 9);
      const q = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(4, 9) : r.int(7, 15);
      const rem = r.int(1, b - 1);
      const n = b * q + rem;
      const kind = lv === 1 ? r.pick([0, 2]) : r.int(0, 2);
      const head = `${n} ${nesne} var. Her ${kap[2]} en çok ${b} ${nesne} sığar.`;
      if (kind === 0)
        return numQ({
          text: `${head} Kaç ${kap[0]} tamamen dolar?`,
          ans: q,
          wrong: [q + 1, rem, b, n - b],
          sol: [`$${n} \\div ${b} = ${q}$, kalan $${rem}$`, `${q} ${kap[0]} tamamen dolar.`],
        });
      if (kind === 1)
        return numQ({
          text: `${head} Hepsini koymak için en az kaç ${kap[0]} gerekir?`,
          ans: q + 1,
          wrong: [q, rem, q + 2, b],
          sol: [`$${n} \\div ${b} = ${q}$, kalan $${rem}$`, `${q} ${kap[0]} dolar. Kalan ${rem} ${nesne} için bir ${kap[0]} daha gerekir.`, `Toplam: $${q + 1}$`],
        });
      return numQ({
        text: `${head} ${kap[0][0].toUpperCase() + kap[0].slice(1)} doldurulunca kaç ${nesne} artar?`,
        ans: rem,
        wrong: [q, b - rem, rem + 1, b],
        sol: [`$${n} \\div ${b} = ${q}$, kalan $${rem}$`, `Dışarıda kalan: $${rem}$`],
      });
    },
  ],
};

// long division as solution lines: divide, multiply, subtract, bring down
function longDiv(a: number, b: number): { lines: string[]; q: number; rem: number } {
  const digits = String(a).split('').map(Number);
  const lines: string[] = [];
  let cur = 0;
  let q = 0;
  let started = false;
  digits.forEach((d, i) => {
    const bring = cur * 10 + d;
    if (!started && bring < b && i < digits.length - 1) {
      cur = bring;
      return;
    }
    const first = !started;
    started = true;
    const qd = Math.floor(bring / b);
    const rest = bring - qd * b;
    lines.push(`${first ? 'İlk basamaklardan başla' : 'Bir basamak indir'}: $${bring} \\div ${b} = ${qd}$, $${qd} \\times ${b} = ${qd * b}$, kalan $${rest}$`);
    q = q * 10 + qd;
    cur = rest;
  });
  return { lines, q, rem: cur };
}

// ---------------------------------------------------------------- Bölme işlemi adım adım
const uzunBolme: Lesson = {
  id: 'ilk-uzun-bolme',
  goal: 'Büyük sayıları böl, çarp, çıkar, indir adımlarıyla bölebilir ve sonucu sağlamayla kontrol edebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '84 kalemin var. 4 kutuya eşit paylaştıracaksın. Çarpım tablosunda "84 bölü 4" yok.\n\nBüyük sayıyı parçalayıp sırayla paylaştırmak gerekir. Bunun düzenli bir yolu var.',
      viz: { t: 'blocks', n: 84 },
    },
    {
      k: 'explain',
      text: 'Önce **onlukları** paylaş: 8 onluk $\\div$ 4 = 2 onluk. Her kutuya 2 onluk, yani 20 kalem düşer.\n\nSonra **birlikleri** paylaş: $4 \\div 4 = 1$. Her kutuya toplam 21 kalem düşer.',
      viz: { t: 'blocks', n: 21 },
      rule: 'Bölmeye soldan başla: önce onlukları, sonra birlikleri paylaş.',
    },
    {
      k: 'explain',
      text: 'Bu işi dört adımda yazarız. Her turda aynı sırayı uygula:\n- **Böl**\n- **Çarp**\n- **Çıkar**\n- **İndir** (sonraki basamağı)\n\nÖrnek: $84 \\div 4$.',
      viz: {
        t: 'table',
        head: ['Adım', '$84 \\div 4$'],
        rows: [
          ['Böl', '$8 \\div 4 = 2$'],
          ['Çarp', '$2 \\times 4 = 8$'],
          ['Çıkar', '$8 - 8 = 0$'],
          ['İndir', '$4$ iner. $4 \\div 4 = 1$'],
          ['Bölüm', '$21$'],
        ],
      },
      rule: 'Bölme adımları: böl, çarp, çıkar, indir. Basamaklar bitene kadar tekrarla.',
    },
    {
      k: 'quiz',
      viz: { t: 'blocks', n: 93 },
      text: '$93 \\div 3$ kaçtır?',
      options: ['$13$', '$31$', '$33$', '$301$'],
      answer: 1,
      why: '$9 \\div 3 = 3$, çarp: $9$, çıkar: $0$. $3$ iner: $3 \\div 3 = 1$. Bölüm $31$. Sağlama: $31 \\times 3 = 93$.',
    },
    {
      k: 'explain',
      text: 'Çıkarınca bir şey artabilir. $72 \\div 6$: $7 \\div 6 = 1$, çarp: $6$, çıkar: $7 - 6 = 1$. **1 onluk artar.**\n\n$2$ inince artan onlukla yan yana gelir: $12$. $12 \\div 6 = 2$. Bölüm $12$.',
      viz: { t: 'blocks', n: 72 },
      rule: 'Çıkarınca artan sayının yanına inen rakam yazılır. Yeni sayıyı bölmeye devam et.',
    },
    {
      k: 'example',
      viz: { t: 'blocks', n: 75 },
      text: '$75 \\div 5$ işlemini yap.',
      lines: ['Böl: $7 \\div 5 = 1$. Bölüme $1$ yaz.', 'Çarp: $1 \\times 5 = 5$. Çıkar: $7 - 5 = 2$.', 'İndir: $5$ iner. Yeni sayı $25$.', 'Böl: $25 \\div 5 = 5$. Bölüme $5$ yaz.', 'Çarp: $5 \\times 5 = 25$. Çıkar: $25 - 25 = 0$. Kalan yok.', 'Bölüm: $15$'],
    },
    {
      k: 'input',
      viz: { t: 'blocks', n: 91 },
      text: '$91 \\div 7$ kaçtır?',
      answer: 13,
      hints: ['Önce $9 \\div 7$ kaçtır? Çarp ve çıkar.', '$9 \\div 7 = 1$, kalan $2$. $1$ iner: $21$. Şimdi $21 \\div 7$ kaçtır?'],
      solution: '$9 \\div 7 = 1$, çarp: $7$, çıkar: $2$. $1$ iner: $21$. $21 \\div 7 = 3$. Bölüm: $13$.',
    },
    {
      k: 'example',
      viz: { t: 'blocks', n: 612 },
      text: '$612 \\div 3$ işlemini yap. Bölümde $0$ çıkacak.',
      lines: ['Böl: $6 \\div 3 = 2$. Çarp: $6$. Çıkar: $0$.', '$1$ iner. $1$, $3$\'ten küçük: bölüme $0$ yaz.', 'Çarp: $0 \\times 3 = 0$. Çıkar: $1 - 0 = 1$. Bir artar.', '$2$ iner. Yeni sayı $12$. $12 \\div 3 = 4$.', 'Çarp: $12$. Çıkar: $0$. Kalan yok.', 'Bölüm: $204$. Ortadaki $0$\'ı yazmayı unutma.'],
    },
    {
      k: 'explain',
      viz: { t: 'table', head: ['Bölüm × bölen', 'Bölünen'], rows: [['$204 \\times 3$', '$612$ (doğru)'], ['$24 \\times 3$', '$72$ (eşit değil)']] },
      tag: 'dikkat',
      text: '**Sağlama** yap: bölümü bölenle çarp. Bölünen çıkmalı.\n\n$204 \\times 3 = 612$. Doğru.\n\nBölümdeki $0$\'ı unutup $24$ yazsan, $24 \\times 3 = 72$ çıkar. Bölünene eşit değil; hata yakalanır.',
      rule: 'Sağlama: bölüm $\\times$ bölen = bölünen. Kalan varsa kalanı da ekle.',
    },
    {
      k: 'input',
      viz: { t: 'blocks', n: 735 },
      text: '$735 \\div 5$ kaçtır?',
      answer: 147,
      hints: ['$7 \\div 5 = 1$, kalan $2$. $3$ iner: $23$.', '$23 \\div 5 = 4$, kalan $3$. $5$ iner: $35$. Şimdi $35 \\div 5$ kaçtır?'],
      solution: '$7 \\div 5 = 1$, kalan $2$. $23 \\div 5 = 4$, kalan $3$. $35 \\div 5 = 7$. Bölüm: $147$. Sağlama: $147 \\times 5 = 735$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid, İskenderiye',
      text: 'Öklid, *Elemanlar* adlı kitabında iki sayının ortak bölenini bulmak için art arda bölme yöntemi anlattı. Bu yönteme bugün Öklid algoritması denir.\n\nBölme, bin yıllardır aynı mantıkla yapılıyor: tekrar eden adımlar.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'chart', kind: 'bar', title: '168 sayfa, 7 gün', unit: 'sayfa', data: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((label) => ({ label, value: 24 })) },
      text: '168 sayfalık kitabı 7 günde bitirmek için günde $168 \\div 7 = 24$ sayfa okursun. 5 kişi 175 TL\'yi paylaşırsa herkes $35$ TL öder.\n\nBilgisayarlar da bu adımları saniyede milyonlarca kez tekrarlar.',
    },
    {
      k: 'explain',
      viz: { t: 'dyn', param: { label: 'Kutu sayısı', min: 1, max: 4, value: 4 }, play: true, view: (v) => ({ t: 'blocks', n: 84 / v }), caption: (v) => `84 kalem ${v} kutuya paylaşılınca her kutuya $${84 / v}$ kalem düşer.` },
      tag: 'ozet',
      text: '- Böl, çarp, çıkar, indir. Bitene kadar tekrarla.\n- Bölenden küçük basamakta bölüme $0$ yaz.\n- Sağlama: bölüm $\\times$ bölen = bölünen.\n\nKarıştırma: $204$ ile $24$ farklı sayılardır.',
    },
  ],
  gens: [
    // an exact division, 2 to 4 digits
    (r, lv) => {
      const b = lv === 1 ? r.int(2, 5) : r.int(3, 9);
      const q = lv === 1 ? r.int(11, Math.floor(99 / b)) : lv === 2 ? r.int(12, Math.floor(999 / b)) : r.int(100, Math.floor(9999 / b));
      const a = b * q;
      const d = longDiv(a, b);
      const rev = Number(String(q).split('').reverse().join(''));
      return numQ({
        text: `$${tex(a)} \\div ${b}$ kaçtır?`,
        ans: q,
        wrong: [rev, q + 10, q - 10, q + 1],
        sol: [...d.lines, `Bölüm: $${tex(q)}$. Sağlama: $${tex(q)} \\times ${b} = ${tex(a)}$`],
      });
    },
    // a zero inside the quotient
    (r, lv) => {
      const x = r.int(1, lv === 2 ? 4 : 9);
      const y = r.int(1, 9);
      const q = lv === 1 ? 10 * r.int(2, 9) : lv === 2 ? 100 * x + y : r.pick([100 * x + y, 100 * x + 10 * y]);
      const b = lv === 1 ? r.int(2, 4) : lv === 2 ? r.int(2, 5) : r.int(2, 9);
      const a = b * q;
      const d = longDiv(a, b);
      const noZero = Number(String(q).replace(/0/g, ''));
      return numQ({
        text: `$${tex(a)} \\div ${b}$ kaçtır?`,
        ans: q,
        wrong: [noZero, q + 10, q - 1, q * 10],
        sol: [...d.lines, `Bölenden küçük basamaklarda bölüme $0$ yazılır. Bölüm: $${tex(q)}$`, `Sağlama: $${tex(q)} \\times ${b} = ${tex(a)}$`],
      });
    },
    // division with a remainder: the quotient or the remainder
    (r, lv) => {
      const b = lv === 1 ? r.int(3, 9) : r.int(4, 9);
      let a = lv === 1 ? r.int(20, 99) : lv === 2 ? r.int(100, 999) : r.int(1000, 9999);
      if (a % b === 0) a += 1;
      const d = longDiv(a, b);
      const askRem = r.bool();
      return numQ({
        text: askRem ? `$${tex(a)} \\div ${b}$ işleminde kalan kaçtır?` : `$${tex(a)} \\div ${b}$ işleminde bölüm kaçtır?`,
        ans: askRem ? d.rem : d.q,
        wrong: askRem ? [d.q % 10, b - d.rem, d.rem + 1, b] : [d.q + 1, d.rem, d.q - 1, d.q + 10],
        sol: [...d.lines, `Bölüm: $${tex(d.q)}$, kalan: $${d.rem}$`, `Sağlama: $${tex(d.q)} \\times ${b} + ${d.rem} = ${tex(a)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Dört işlem problemleri
const dortIslem: Lesson = {
  id: 'ilk-dort-islem-problem',
  goal: 'Bir problemde hangi işlemin gerektiğini seçebilir, iki ve üç adımlı problemleri çözüp sonucu tahminle kontrol edebilirsin.',
  steps: [
    {
      k: 'explain',
      viz: { t: 'array', rows: 4, cols: 6 },
      tag: 'neden',
      text: 'Bir problem sana sayıları verir ama işlemi söylemez.\n\n"Ece 4 paket aldı. Her pakette 6 kalem var. Kaç kalem aldı?" Toplama mı, çarpma mı? Doğru işlemi seçmek, işlemi yapmaktan önemlidir.',
    },
    {
      k: 'explain',
      text: 'Soruda ne olduğuna bak. Dört durum vardır:',
      viz: {
        t: 'table',
        head: ['İşlem', 'Soruda ne olur?'],
        rows: [
          ['Toplama', 'Birleştirirsin. Hepsi kaç?'],
          ['Çıkarma', 'Ayırırsın. Kaldı, fark, kaç fazla?'],
          ['Çarpma', 'Eşit gruplar. Toplam kaç?'],
          ['Bölme', 'Eşit paylaştırırsın veya gruplarsın.'],
        ],
      },
      rule: 'Birleştirme toplama, ayırma çıkarma, eşit gruplar çarpma, eşit paylaştırma bölmedir.',
    },
    {
      k: 'quiz',
      viz: { t: 'dots', groups: [8, 8, 8, 8, 8], perRow: 2, labels: ['paket', 'paket', 'paket', 'paket', 'paket'] },
      text: 'Her pakette 8 bisküvi var. 5 paket var. Toplam kaç bisküvi var? Hangi işlem yapılır?',
      options: ['Toplama', 'Çarpma', 'Çıkarma', 'Bölme'],
      answer: 1,
      why: 'Eşit gruplar var: 5 paket, her pakette 8. Çarpma gerekir: $8 \\times 5 = 40$. Çarpanların yeri değişse de sonuç aynıdır.',
    },
    {
      k: 'explain',
      viz: { t: 'dots', groups: [6, 6, 6], perRow: 3, labels: ['paket', 'paket', 'paket'] },
      text: 'Bazı problemler **iki adımlıdır**. Önce sorunun içinde saklı bir ara soru çözülür.\n\n"Ece 3 pakete 6\'şar kalem koydu. 4 kalem kırıldı. Kaç sağlam kalem kaldı?" Saklı soru: toplam kaç kalem koydu?',
      rule: 'İki adımlı problemde önce saklı soruyu çöz. Ara sonuç cevap değildir; asıl soruyu yanıtla.',
    },
    {
      k: 'example',
      viz: { t: 'dots', groups: [18], perRow: 6, strike: 4, labels: ['18 kalem, 4 kırık'] },
      text: 'Ece 3 pakete 6\'şar kalem koydu. 4 kalem kırıldı. Kaç sağlam kalem kaldı?',
      lines: ['Saklı soru: toplam kaç kalem? Eşit gruplar: $3 \\times 6 = 18$', 'Asıl soru: kırıklar çıkınca kaç kalem kalır?', 'Ayırma var, çıkarma yap: $18 - 4 = 14$', 'Cevap: $14$ sağlam kalem. $18$ ara sonuçtur, cevap değildir.'],
    },
    {
      k: 'input',
      viz: { t: 'array', rows: 5, cols: 9 },
      text: '45 bilye 5 torbaya eşit paylaştırıldı. Sonra her torbaya 3 bilye daha eklendi. Her torbada kaç bilye var?',
      answer: 12,
      hints: ['Saklı soru: ekleme yapmadan önce her torbada kaç bilye vardı?', '$45 \\div 5 = 9$. Şimdi her torbaya 3 bilye eklendi.'],
      solution: 'Eşit paylaştırma: $45 \\div 5 = 9$. Her torbaya 3 bilye eklenir: $9 + 3 = 12$. Her torbada $12$ bilye var.',
    },
    {
      k: 'example',
      viz: { t: 'table', head: ['Ürün', 'Adet', 'Fiyat'], rows: [['kitap', '3', '12 TL'], ['defter', '4', '7 TL'], ['verilen', '', '100 TL']] },
      text: 'Kitap 12 TL, defter 7 TL. 3 kitap ve 4 defter aldın. 100 TL verdin. Para üstü kaç TL?',
      lines: ['Kitaplar: $3 \\times 12 = 36$ TL', 'Defterler: $4 \\times 7 = 28$ TL', 'Toplam ödeme: $36 + 28 = 64$ TL', 'Para üstü: $100 - 64 = 36$ TL', 'Cevap: $36$ TL. Her ara sonucu sırayla yaz.'],
    },
    {
      k: 'explain',
      viz: { t: 'numline', min: 0, max: 70, step: 10, labelEvery: 1, jumps: [{ from: 0, to: 30, label: 'kitap ≈ 30', tone: 'ok' }, { from: 30, to: 58, label: 'defter 28', tone: 'info' }] },
      text: 'Cevabı bulunca **tahminle kontrol et**. Sayıları yuvarlayıp kafadan hesapla.\n\nKitaplar yaklaşık $3 \\times 10 = 30$, defterler $4 \\times 7 = 28$. Toplam yaklaşık $60$. Bulduğun $64$ buna yakın.',
      rule: 'Sonucu yuvarlayarak tahmin et. Bulduğun cevap tahmine yakın olmalıdır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      viz: { t: 'dots', groups: [6, 6, 6], perRow: 3, strike: 4, labels: ['paket', 'paket', 'paket'] },
      text: 'Sorunun **son cümlesini** iki kez oku. Ne isteniyor? Kalan mı, toplam mı, fark mı?\n\n$3 \\times 6 = 18$ bulup durursan sağlam kalem sayısını bulamazsın. Cevap, sorulan şeydir.',
    },
    {
      k: 'quiz',
      viz: { t: 'numline', min: 0, max: 100, step: 10, labelEvery: 2, jumps: [{ from: 0, to: 20, label: '1 bilet ≈ 20' }] },
      text: 'Bir bilet 19 TL. 4 bilet yaklaşık kaç TL eder?',
      options: ['$40$', '$60$', '$80$', '$100$'],
      answer: 2,
      why: '19 sayısı 20\'ye yakın. $4 \\times 20 = 80$. Gerçek sonuç $76$; tahmine yakındır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1800 dolayı',
      who: 'Babil',
      text: 'Babilliler kil tabletlere tarla, tahıl ve borç problemleri yazdı. Tabletlerde problem ve çözümü yan yana durur.\n\nProblem çözmek, matematiğin en eski kullanım alanlarından biridir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Market alışverişi, harçlık hesabı, yemek tarifini büyütmek, yol süresi hesaplamak: hepsi problemdir.\n\nUsta da, mühendis de önce "ne isteniyor?" diye sorar.',
    },
    {
      k: 'explain',
      viz: { t: 'dyn', param: { label: 'Paket sayısı', min: 1, max: 8, value: 4 }, play: true, view: (v) => ({ t: 'array', rows: v, cols: 6 }), caption: (v) => `${v} paket, her pakette 6 kalem: $${v} \\times 6 = ${v * 6}$ kalem` },
      tag: 'ozet',
      text: '- Soruda ne olduğuna bak: birleştirme, ayırma, eşit grup, eşit paylaştırma.\n- Önce saklı soruyu çöz, ara sonuçları yaz.\n- Cevabı tahminle kontrol et.\n\nKarıştırma: ara sonuç ile cevap farklı şeylerdir.',
    },
  ],
  gens: [
    // choose the operation and solve a one-step story
    (r, lv) => {
      const ad = r.pick(ADLAR);
      const nesne = r.pick(NESNE);
      const kap = r.pick(KAP);
      const kind = r.int(0, 3);
      if (kind === 0 || kind === 1) {
        const a = lv === 1 ? r.int(8, 20) : lv === 2 ? r.int(30, 90) : r.int(150, 600);
        const b = lv === 1 ? r.int(3, 7) : lv === 2 ? r.int(12, 28) : r.int(40, 140);
        const ans = kind === 0 ? a + b : a - b;
        return numQ({
          text: kind === 0 ? `${ad} ${a} ${nesne} topladı. Sonra ${b} ${nesne} daha topladı. Toplam kaç ${nesne} oldu?` : `${ad} ${a} ${nesne} topladı. ${b} tanesini arkadaşına verdi. Kaç ${nesne} kaldı?`,
          ans,
          wrong: kind === 0 ? [a - b, a * b, a + b + 10] : [a + b, a * b, a - b + 10],
          sol: kind === 0 ? ['İki miktar birleşiyor: toplama.', `$${a} + ${b} = ${a + b}$`] : ['Bir miktar ayrılıyor: çıkarma.', `$${a} - ${b} = ${a - b}$`],
        });
      }
      if (kind === 2) {
        const n = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(4, 9) : r.int(12, 25);
        const m = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(5, 9) : r.int(3, 9);
        return numQ({
          text: `${n} ${kap[0]} var. Her ${kap[1]} ${m} ${nesne} var. Toplam kaç ${nesne} var?`,
          ans: n * m,
          wrong: [n + m, n * m + n, n * m - m, m],
          sol: ['Eşit gruplar var: çarpma.', `$${n} \\times ${m} = ${n * m}$`],
        });
      }
      const b = lv === 1 ? r.int(2, 5) : r.int(3, 9);
      const q = lv === 1 ? r.int(2, 6) : lv === 2 ? r.int(4, 12) : r.int(12, 60);
      const a = b * q;
      return numQ({
        text: `${a} ${nesne} ${b} ${kap[2]} eşit paylaştırıldı. Her ${kap[1]} kaç ${nesne} var?`,
        ans: q,
        wrong: [a - b, q + 1, b, a + b],
        sol: ['Eşit paylaştırma: bölme.', `$${a} \\div ${b} = ${q}$`],
      });
    },
    // a two- or three-step story
    (r, lv) => {
      const [ad, ad2] = r.shuffle(ADLAR);
      const nesne = r.pick(NESNE);
      const kap = r.pick(KAP);
      const kind = lv === 1 ? r.int(0, 1) : lv === 2 ? r.int(0, 2) : r.int(0, 3);
      const big = lv === 3;
      if (kind === 0) {
        const n = big ? r.int(12, 25) : r.int(3, 9);
        const m = big ? r.int(4, 9) : r.int(3, 9);
        const k = r.int(2, 9);
        return numQ({
          text: `${ad} ${n} ${kap[0]} hazırladı. Her ${kap[1]} ${m} ${nesne} var. Sonra ${k} ${nesne} verdi. Kaç ${nesne} kaldı?`,
          ans: n * m - k,
          wrong: [n * m, n * m + k, n + m - k, n * (m - k > 0 ? m - k : 1)],
          sol: [`Saklı soru: toplam kaç ${nesne}? $${n} \\times ${m} = ${n * m}$`, `Verilenleri çıkar: $${n * m} - ${k} = ${n * m - k}$`],
        });
      }
      if (kind === 1) {
        const b = r.int(3, 9);
        const q = big ? r.int(12, 40) : r.int(3, 12);
        const k = r.int(2, 9);
        return numQ({
          text: `${b * q} ${nesne} ${b} ${kap[2]} eşit paylaştırıldı. Sonra her ${kap[2]} ${k} ${nesne} daha eklendi. Her ${kap[1]} kaç ${nesne} oldu?`,
          ans: q + k,
          wrong: [q, b * q + k, q + k + b, b * q - k],
          sol: [`Saklı soru: eklemeden önce her ${kap[1]} kaç ${nesne}? $${b * q} \\div ${b} = ${q}$`, `Eklemeyi yap: $${q} + ${k} = ${q + k}$`],
        });
      }
      if (kind === 2) {
        const c = r.int(3, 9);
        const q = big ? r.int(12, 30) : r.int(4, 12);
        const total = c * q;
        const a = r.int(1, total - 1);
        const b = total - a;
        return numQ({
          text: `${ad} ${a} ${nesne} topladı. ${ad2} ${b} ${nesne} topladı. Hepsi ${c} ${kap[2]} eşit paylaştırıldı. Her ${kap[1]} kaç ${nesne} oldu?`,
          ans: q,
          wrong: [total, q + c, a + c, b / c === Math.floor(b / c) ? b / c : q - 1],
          sol: [`Saklı soru: hepsi kaç ${nesne}? $${a} + ${b} = ${total}$`, `Eşit paylaştır: $${total} \\div ${c} = ${q}$`],
        });
      }
      const n1 = r.int(2, 9);
      const n2 = r.int(2, 9);
      const p1 = big ? r.int(24, 48) : r.int(5, 18);
      const p2 = big ? r.int(12, 29) : r.int(3, 9);
      return numQ({
        text: `${ad} ${n1} defter ve ${n2} kalem aldı. Defter ${p1} TL, kalem ${p2} TL. Toplam kaç TL ödedi?`,
        unit: 'TL',
        ans: n1 * p1 + n2 * p2,
        wrong: [n1 * p1, n2 * p2, (n1 + n2) * (p1 + p2), n1 * p1 + p2],
        sol: [`Defterler: $${n1} \\times ${p1} = ${n1 * p1}$ TL`, `Kalemler: $${n2} \\times ${p2} = ${n2 * p2}$ TL`, `Toplam: $${n1 * p1} + ${n2 * p2} = ${n1 * p1 + n2 * p2}$ TL`],
      });
    },
    // shopping: change
    (r, lv) => {
      const ad = r.pick(ADLAR);
      const nesne = r.pick(NESNE);
      const n1 = lv === 1 ? r.int(2, 4) : r.int(3, 8);
      const p1 = lv === 1 ? r.int(2, 9) : lv === 2 ? r.int(6, 15) : r.int(12, 29);
      const two = lv === 3;
      const n2 = r.int(2, 6);
      const p2 = r.int(3, 9);
      const total = n1 * p1 + (two ? n2 * p2 : 0);
      const step = lv === 1 ? 10 : lv === 2 ? 50 : 100;
      const pay = Math.ceil((total + 1) / step) * step;
      return numQ({
        text: two ? `${ad} ${n1} kitap ve ${n2} defter aldı. Her kitap ${p1} TL, her defter ${p2} TL. Kasaya ${pay} TL verdi. Para üstü kaç TL?` : `${ad} ${n1} ${nesne} aldı. Her ${nesne} ${p1} TL. Kasaya ${pay} TL verdi. Para üstü kaç TL?`,
        unit: 'TL',
        ans: pay - total,
        wrong: [total, pay + total, pay - p1, pay - n1],
        sol: two ? [`Kitaplar: $${n1} \\times ${p1} = ${n1 * p1}$ TL`, `Defterler: $${n2} \\times ${p2} = ${n2 * p2}$ TL`, `Toplam: $${total}$ TL`, `Para üstü: $${pay} - ${total} = ${pay - total}$ TL`] : [`Ödenecek: $${n1} \\times ${p1} = ${total}$ TL`, `Para üstü: $${pay} - ${total} = ${pay - total}$ TL`],
      });
    },
  ],
};

export default [carpma, carpimTablosu, carpmaOzellik, cokBasamakCarpma, bolme, kalan, uzunBolme, dortIslem] satisfies Lesson[];
