// İlkokul · Sayılar ve sayma
import type { Lesson } from '../types';
import { mcq, numQ } from '../../core/q';
import { tex } from '../../core/num';

// ---------------------------------------------------------------- Saymak ve rakamlar
const sayma: Lesson = {
  id: 'ilk-sayma',
  goal: 'Bir topluluktaki nesneleri sayabilir ve sayısını rakamla yazabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir çoban akşam olunca koyunlarına bakar. Hepsi geldi mi? Bunu bilmek için **saymak** gerekir.\n\nSaymak, "kaç tane?" sorusunu yanıtlar.',
      viz: { t: 'dots', groups: [5] },
    },
    {
      k: 'explain',
      text: 'Sayarken her nesneye bir kez dokun ve bir sayı söyle: bir, iki, üç.\n\nSöylediğin **son sayı**, toplam sayıdır.',
      viz: { t: 'dots', groups: [3], labels: ['bir, iki, üç'] },
      rule: 'Sayarken son söylediğin sayı, toplam sayıdır.',
    },
    {
      k: 'quiz',
      text: 'Tahtada kaç pul var?',
      viz: { t: 'dots', groups: [7], perRow: 4 },
      options: ['$6$', '$7$', '$8$', '$9$'],
      answer: 1,
      why: 'Üst sırada 4, alt sırada 3 pul var. Sayarken son söylenen sayı 7 olur.',
    },
    {
      k: 'explain',
      viz: { t: 'dyn', param: { label: 'Pul sayısı', min: 1, max: 9, value: 4, unit: '' }, play: true, view: (v) => ({ t: 'dots', groups: [v], perRow: 5, labels: [String(v)] }), caption: (v) => `${v} pul var. Rakamla yazılışı: **${v}**.` },
      text: 'Sayıları yazmak için on işaret kullanırız:\n\n$$0 \\quad 1 \\quad 2 \\quad 3 \\quad 4 \\quad 5 \\quad 6 \\quad 7 \\quad 8 \\quad 9$$\n\nBu işaretlere **rakam** denir. Rakamlar harflere benzer: harflerle kelime yazarız, rakamlarla sayı yazarız.',
      rule: 'On rakam vardır: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9.',
    },
    {
      k: 'explain',
      text: '**Sıfır** ($0$), "hiç yok" demektir.\n\nTabakta 3 elma var. Hepsini yersen tabakta $0$ elma kalır.',
      viz: { t: 'dots', groups: [3], strike: 3 },
    },
    {
      k: 'input',
      text: 'Pulları say. İki grupta toplam kaç pul var?',
      viz: { t: 'dots', groups: [6, 5], perRow: 3 },
      answer: 11,
      hints: ['Önce soldaki grubu say.', 'Soldaki grupta 6 pul var. Sağdaki gruptan devam et: 7, 8, ...'],
      solution: 'Soldaki grup: 6. Sağdan devam et: 7, 8, 9, 10, 11. Toplam $11$ pul var.',
    },
    {
      k: 'example',
      text: '9\'dan sonra hangi sayı gelir ve nasıl yazılır?',
      viz: { t: 'blocks', n: 10 },
      lines: ['Rakamlar $9$\'da biter.', 'Bir tane daha eklersen on tane olur.', 'On taneyi bir demet yaparız. Bu demete **onluk** denir.', 'On şöyle yazılır: $10$. Soldaki $1$: bir onluk. Sağdaki $0$: tek kalan yok.'],
    },
    {
      k: 'quiz',
      text: 'Hangisi bir **rakam** değildir?',
      options: ['$7$', '$0$', '$12$', '$9$'],
      answer: 2,
      why: '$12$ bir sayıdır ama rakam değildir. İki rakamla yazılır: $1$ ve $2$.',
    },
    {
      k: 'explain',
      viz: { t: 'dots', groups: [3, 3], perRow: 3, strike: 3, labels: ['sayılacak', 'sayıldı'] },
      tag: 'dikkat',
      text: 'Bir nesneyi iki kez sayma. Hiçbir nesneyi atlama.\n\nSaydığın nesneyi kenara ayır veya üstünü çiz. Böylece hata yapmazsın.',
    },
    {
      k: 'explain',
      viz: { t: 'dots', groups: [3, 6, 4], perRow: 6, labels: ['3 çentik', '6 çentik', '4 çentik'] },
      tag: 'tarih',
      when: 'Yaklaşık 20 000 yıl önce',
      who: 'Ishango, Afrika',
      text: 'İnsanlar yazıdan çok önce saydı. Afrika\'da bulunan Ishango kemiğinin üzerinde sıra sıra çentikler vardır. Her çentik bir sayma işaretidir.\n\nBugünkü rakamlarımız ise Hindistan\'da doğdu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Sayma her yerdedir: sınıf mevcudu, maç skoru, market fişi, telefon numarası.\n\nBilgisayarlar da sayar. Ama yalnız iki rakam kullanırlar: $0$ ve $1$.',
    },
    {
      k: 'input',
      viz: { t: 'numline', min: 14, max: 22, labelEvery: 2, marks: [{ x: 16 }, { x: 17 }, { x: 18 }, { x: 20 }, { x: 19, label: '?', tone: 'warn' }] },
      text: 'Sırayı tamamla:\n\n$$16, \\; 17, \\; 18, \\; \\square, \\; 20$$',
      answer: 19,
      hints: ['$18$\'den sonra hangi sayı gelir?'],
      solution: 'Sayılar birer birer artıyor. $18$\'den sonra $19$ gelir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Saymak "kaç tane?" sorusunu yanıtlar.\n- Son söylenen sayı toplamdır.\n- $0$, "hiç yok" demektir.\n\nKarıştırma: **rakam** bir işarettir, **sayı** bir miktardır.',
    },
  ],
  gens: [
    // count the counters
    (r, lv) => {
      const n = lv === 1 ? r.int(3, 10) : lv === 2 ? r.int(8, 15) : r.int(12, 20);
      const split = lv === 1 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)];
      return numQ({
        text: 'Tahtada toplam kaç pul var?',
        viz: { t: 'dots', groups: split, perRow: lv === 1 ? 5 : 4 },
        ans: n,
        wrong: [n - 1, n + 1, n + 2],
        sol: split.length === 1 ? [`Pulları birer birer say. Son söylediğin sayı $${n}$ olur.`] : [`Soldaki grup: $${split[0]}$ pul.`, `Sağdaki gruptan saymaya devam et. Son sayı $${n}$ olur.`],
      });
    },
    // the number that comes next / before
    (r, lv) => {
      const a = lv === 1 ? r.int(1, 8) : lv === 2 ? r.int(7, 28) : r.int(27, 97);
      const before = r.bool();
      return numQ({
        text: before ? `$${a}$ sayısından **bir önce** hangi sayı gelir?` : `$${a}$ sayısından **bir sonra** hangi sayı gelir?`,
        ans: before ? a - 1 : a + 1,
        wrong: [before ? a + 1 : a - 1, a, before ? a - 2 : a + 2],
        sol: [before ? `Bir önceki sayı, 1 eksik olan sayıdır: $${a} - 1 = ${a - 1}$` : `Bir sonraki sayı, 1 fazla olan sayıdır: $${a} + 1 = ${a + 1}$`],
      });
    },
    // the missing number of a row
    (r, lv) => {
      const a = lv === 1 ? r.int(1, 6) : lv === 2 ? r.int(8, 25) : r.int(36, 95);
      const hole = r.int(1, 3);
      const row = [0, 1, 2, 3, 4].map((i) => (i === hole ? '\\square' : String(a + i)));
      return numQ({
        text: `Kutuya hangi sayı gelir?\n\n$$${row.join(', \\; ')}$$`,
        ans: a + hole,
        wrong: [a + hole + 1, a + hole - 1, a + hole + 2],
        sol: ['Sayılar birer birer artıyor.', `Kutudan önceki sayı $${a + hole - 1}$. Bir fazlası: $${a + hole}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Onluk ve birlik
const basamak: Lesson = {
  id: 'ilk-basamak',
  goal: 'İki basamaklı bir sayıyı onluk ve birliklerine ayırabilir, bir rakamın basamak değerini söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '23 yumurtan var. Tek tek saymak uzun sürer.\n\nYumurtaları 10\'luk kolilere koy: 2 koli ve 3 tek yumurta. Sayı hemen görünür.',
      viz: { t: 'blocks', n: 23 },
    },
    {
      k: 'explain',
      text: 'Tek duran her nesne bir **birlik**tir.\n\n10 birlik bir araya gelince 1 **onluk** olur. Tahtadaki çubuk bir onluktur.',
      viz: { t: 'blocks', n: 10 },
      rule: '10 birlik = 1 onluk',
    },
    {
      k: 'explain',
      text: 'İki basamaklı sayıda soldaki rakam onlukları, sağdaki rakam birlikleri gösterir.\n\n$47$: 4 onluk ve 7 birlik.',
      viz: { t: 'blocks', n: 47 },
      rule: 'İki basamaklı sayıda soldaki rakam onluk, sağdaki rakam birlik sayısıdır.',
    },
    {
      k: 'input',
      text: 'Tahtadaki bloklar hangi sayıyı gösteriyor?',
      viz: { t: 'grid', w: 7, h: 10, rects: [0, 1, 2].map((x) => ({ x, y: 0, w: 1, h: 10, tone: 'ok' as const })), cells: [[4, 0], [6, 0], [4, 2], [6, 2], [4, 4], [6, 4]] },
      answer: 36,
      hints: ['Önce çubukları (onlukları) say.', '3 onluk var. Küçük küpler birliklerdir; onları da say.'],
      solution: '3 onluk ve 6 birlik var. Sayı: $36$',
    },
    {
      k: 'explain',
      viz: { t: 'dyn', param: { label: 'Onluk sayısı', min: 1, max: 9, value: 4 }, play: true, view: (v) => ({ t: 'blocks', n: v * 10 + 7 }), caption: (v) => `${v} onluk ve 7 birlik: $${v * 10} + 7 = ${v * 10 + 7}$` },
      text: 'Bir rakamın bulunduğu yere göre aldığı değere **basamak değeri** denir.\n\n$47$ sayısında $4$\'ün basamak değeri $40$, $7$\'nin basamak değeri $7$\'dir.\n\n$$47 = 40 + 7$$',
      rule: 'Basamak değeri, rakamın bulunduğu yere göre aldığı değerdir: $47 = 40 + 7$',
    },
    {
      k: 'quiz',
      viz: { t: 'blocks', n: 52 },
      text: '$52$ sayısında $5$\'in basamak değeri kaçtır?',
      options: ['$5$', '$50$', '$52$', '$2$'],
      answer: 1,
      why: '$5$ onlar basamağındadır. 5 onluk, $50$ eder.',
    },
    {
      k: 'example',
      text: '$68$ sayısını basamak değerlerine ayır.',
      viz: { t: 'blocks', n: 68 },
      lines: ['$6$ soldadır: onlar basamağı. Değeri $6 \\times 10 = 60$', '$8$ sağdadır: birler basamağı. Değeri $8$', '$68 = 60 + 8$'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$35$ ile $53$ aynı rakamlarla yazılır ama farklı sayılardır. Rakamın yeri, değerini değiştirir.',
      viz: {
        t: 'table',
        head: ['Sayı', 'Onluk', 'Birlik'],
        rows: [
          ['$35$', '3', '5'],
          ['$53$', '5', '3'],
        ],
      },
    },
    {
      k: 'input',
      text: '7 onluk ve 4 birlik hangi sayıdır?',
      answer: 74,
      hints: ['Onluk sayısını sola, birlik sayısını sağa yaz.'],
      solution: '7 onluk: $70$. 4 birlik: $4$. Toplam: $70 + 4 = 74$',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MS 600 dolayı',
      who: 'Hindistan',
      text: 'Basamak değeri fikri Hindistan\'da olgunlaştı. Önemli parça sıfırdı: boş basamağı gösteren bir işaret. Sıfır olmasaydı $4$ ile $40$ aynı görünürdü.\n\n820 dolayında Bağdat\'ta el-Hârizmî bu sistemi anlatan bir kitap yazdı.',
    },
    {
      k: 'explain',
      viz: { t: 'numline', min: 0, max: 50, step: 5, labelEvery: 2, marks: [{ x: 5, label: '5 TL', tone: 'info' }, { x: 50, label: '50 TL', tone: 'acc' }] },
      tag: 'kullanim',
      text: 'Para, saat, ölçü, telefon numarası: hepsi basamak değeriyle yazılır. $5$ TL ile $50$ TL arasındaki fark tek bir sıfırdır.\n\nBilgisayarlar da aynı fikri kullanır. Ama 10\'luk değil 2\'lik gruplar yaparlar.',
    },
    {
      k: 'quiz',
      text: 'Hangi sayıda $9$ onlar basamağındadır?',
      options: ['$19$', '$91$', '$9$', '$29$'],
      answer: 1,
      why: '$91$ sayısında $9$ soldadır: 9 onluk, 1 birlik. Diğerlerinde $9$ birler basamağındadır.',
    },
    {
      k: 'explain',
      viz: { t: 'blocks', n: 47 },
      tag: 'ozet',
      text: '- 10 birlik = 1 onluk.\n- Soldaki rakam onlukları, sağdaki rakam birlikleri sayar.\n- $47 = 40 + 7$\n\nKarıştırma: **rakam** $4$\'tür, **basamak değeri** $40$\'tır.',
    },
  ],
  gens: [
    // read the blocks
    (r, lv) => {
      const t = lv === 1 ? r.int(1, 4) : r.int(2, 9);
      const o = lv === 3 ? r.pick([0, r.int(1, 9)]) : r.int(1, 9);
      const n = 10 * t + o;
      return numQ({
        text: 'Bloklar hangi sayıyı gösteriyor?',
        viz: { t: 'blocks', n, hideCount: true },
        ans: n,
        wrong: [10 * o + t, t + o, n + 10],
        sol: [`${t} onluk var: $${10 * t}$`, o ? `${o} birlik var: $${o}$` : 'Hiç birlik yok: birler basamağına $0$ yazılır.', `Sayı: $${n}$`],
      });
    },
    // the place value of a digit
    (r, lv) => {
      const t = r.int(1, 9);
      let o = r.int(1, 9);
      if (o === t) o = (o % 9) + 1;
      const n = 10 * t + o;
      const askTens = lv === 1 ? true : r.bool();
      return numQ({
        text: `$${n}$ sayısında $${askTens ? t : o}$ rakamının basamak değeri kaçtır?`,
        ans: askTens ? 10 * t : o,
        wrong: askTens ? [t, n, 10 * o] : [10 * o, n, t],
        sol: askTens ? [`$${t}$ soldadır: onlar basamağı.`, `${t} onluk: $${t} \\times 10 = ${10 * t}$`] : [`$${o}$ sağdadır: birler basamağı.`, `Birler basamağındaki rakamın değeri kendisidir: $${o}$`],
      });
    },
    // build the number from tens and ones
    (r, lv) => {
      const t = r.int(1, 8);
      // level 3: more than 9 ones, so one new ten must be made
      const o = lv === 3 ? r.int(10, 18) : r.int(0, 9);
      const n = 10 * t + o;
      return numQ({
        text: `${t} onluk ve ${o} birlik hangi sayıdır?`,
        ans: n,
        wrong: [Number(`${t}${o}`), t + o, 10 * o + t],
        sol: o > 9 ? [`${o} birlik = 1 onluk ve ${o - 10} birlik`, `Onluklar: ${t} + 1 = ${t + 1}`, `Sayı: $${n}$`] : [`${t} onluk: $${10 * t}$`, `$${10 * t} + ${o} = ${n}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Yüzlükler ve binlikler
const yuzler: Lesson = {
  id: 'ilk-yuzler',
  goal: 'Üç ve dört basamaklı sayıları okuyabilir, yazabilir ve basamak değerlerine ayırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir yıl 365 gündür. Bu sayıda üç rakam var.\n\nOnluk ve birliği biliyorsun. Üçüncü rakam ne anlama gelir?',
      viz: { t: 'blocks', n: 365 },
    },
    {
      k: 'explain',
      text: '10 onluk bir araya gelince 1 **yüzlük** olur. Tahtadaki kare bir yüzlüktür: içinde 100 birlik vardır.',
      viz: { t: 'blocks', n: 100 },
      rule: '10 onluk = 1 yüzlük = 100 birlik',
    },
    {
      k: 'explain',
      text: 'Üç basamaklı sayıda sıra soldan sağa şöyledir: **yüzler**, **onlar**, **birler**.\n\n$$365 = 300 + 60 + 5$$',
      viz: { t: 'table', head: ['Yüzler', 'Onlar', 'Birler'], rows: [['3', '6', '5']] },
    },
    {
      k: 'quiz',
      viz: { t: 'table', head: ['Yüzler', 'Onlar', 'Birler'], rows: [['4', '8', '2']] },
      text: '$482$ sayısında $8$\'in basamak değeri kaçtır?',
      options: ['$8$', '$80$', '$800$', '$48$'],
      answer: 1,
      why: '$8$ ortadadır: onlar basamağı. 8 onluk, $80$ eder.',
    },
    {
      k: 'input',
      text: 'Bloklar hangi sayıyı gösteriyor?',
      viz: { t: 'grid', w: 23, h: 10, rects: [0, 11].map((x) => ({ x, y: 0, w: 10, h: 10, tone: 'info' as const })), cells: [[22, 0], [22, 2], [22, 4], [22, 6]] },
      answer: 204,
      hints: ['Kareler yüzlük, küçük küpler birliktir. Onluk çubuğu var mı?', 'Onluk yok. Onlar basamağına $0$ yazılır.'],
      solution: '2 yüzlük, 0 onluk, 4 birlik var. Sayı: $204$',
    },
    {
      k: 'explain',
      viz: { t: 'dyn', param: { label: 'Onluk sayısı', min: 0, max: 9, value: 0 }, play: true, view: (v) => ({ t: 'blocks', n: 204 + v * 10 }), caption: (v) => `2 yüzlük, ${v === 0 ? '**0 onluk**' : `${v} onluk`}, 4 birlik: $${204 + v * 10}$` },
      tag: 'dikkat',
      text: 'Bir basamak boşsa oraya $0$ yazılır.\n\n2 yüzlük ve 4 birlik: $204$. Sıfırı yazmazsan sayı $24$ olur. Bu başka bir sayıdır.',
    },
    {
      k: 'explain',
      text: '10 yüzlük bir araya gelince 1 **binlik** olur: $1000$.\n\nHer basamak, sağındaki basamağın 10 katıdır.',
      viz: { t: 'table', head: ['Binler', 'Yüzler', 'Onlar', 'Birler'], rows: [['$1000$', '$100$', '$10$', '$1$']] },
      rule: 'Her basamak, sağındaki basamağın 10 katıdır: 1, 10, 100, 1000.',
    },
    {
      k: 'example',
      viz: { t: 'table', head: ['Binler', 'Yüzler', 'Onlar', 'Birler'], rows: [['2', '7', '3', '5']] },
      text: '$2735$ sayısını basamak değerlerine ayır.',
      lines: ['Binler basamağı $2$: değeri $2000$', 'Yüzler basamağı $7$: değeri $700$', 'Onlar basamağı $3$: değeri $30$', 'Birler basamağı $5$: değeri $5$', '$2735 = 2000 + 700 + 30 + 5$'],
    },
    {
      k: 'quiz',
      text: '$3000 + 40 + 6$ hangi sayıdır?',
      options: ['$346$', '$3046$', '$3406$', '$30046$'],
      answer: 1,
      why: '3 binlik, 0 yüzlük, 4 onluk, 6 birlik var. Boş yüzler basamağına $0$ yazılır: $3046$',
    },
    {
      k: 'explain',
      viz: { t: 'table', head: ['1', '10', '100', '1000'], rows: [['çizgi', 'kemer', 'kıvrık ip', 'lotus']] },
      tag: 'tarih',
      when: 'MÖ 3000 dolayı',
      who: 'Eski Mısır',
      text: 'Eski Mısırlılar da onar onar gruplardı. Ama her grup için ayrı bir resim çizerlerdi: 1 için çizgi, 10 için kemer, 100 için kıvrık ip, 1000 için lotus çiçeği.\n\n$365$ yazmak için 14 işaret gerekirdi. Basamak değeri aynı sayıyı 3 rakamla yazar.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Yıllar, fiyatlar, kilometre tabelaları, nüfus sayıları büyük sayılarla yazılır.\n\nBüyük bir sayıyı okurken rakamları sağdan üçer üçer grupla: $12\\,500$ "on iki bin beş yüz" diye okunur.',
    },
    {
      k: 'input',
      text: '5 yüzlük, 0 onluk ve 9 birlik hangi sayıdır?',
      answer: 509,
      hints: ['Üç basamak var: yüzler, onlar, birler. Her birine bir rakam yaz.'],
      solution: 'Yüzler: $5$, onlar: $0$, birler: $9$. Sayı: $509$',
    },
    {
      k: 'explain',
      viz: { t: 'blocks', n: 204 },
      tag: 'ozet',
      text: '- 10 onluk = 1 yüzlük, 10 yüzlük = 1 binlik.\n- Her basamak sağındakinin 10 katıdır.\n- Boş basamağa $0$ yazılır.\n\nKarıştırma: $204$ ile $24$ farklı sayılardır.',
    },
  ],
  gens: [
    // place value in a three- or four-digit number
    (r, lv) => {
      const len = lv === 1 ? 3 : lv === 2 ? r.pick([3, 4]) : 4;
      const digits = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len);
      const n = Number(digits.join(''));
      const i = r.int(0, len - 1);
      const place = 10 ** (len - 1 - i);
      return numQ({
        text: `$${tex(n)}$ sayısında $${digits[i]}$ rakamının basamak değeri kaçtır?`,
        ans: digits[i] * place,
        wrong: [digits[i], digits[i] * place * 10, place === 1 ? digits[i] * 10 : (digits[i] * place) / 10],
        sol: [`$${digits[i]}$ rakamı ${['birler', 'onlar', 'yüzler', 'binler'][len - 1 - i]} basamağındadır.`, `Değeri: $${digits[i]} \\times ${tex(place)} = ${tex(digits[i] * place)}$`],
      });
    },
    // build the number; an empty place needs a zero
    (r, lv) => {
      const h = r.int(1, 9);
      const t = lv === 1 ? r.int(1, 9) : r.pick([0, r.int(1, 9)]);
      const o = lv === 3 ? r.pick([0, r.int(1, 9)]) : r.int(1, 9);
      const n = 100 * h + 10 * t + o;
      return numQ({
        text: `${h} yüzlük, ${t} onluk ve ${o} birlik hangi sayıdır?`,
        ans: n,
        wrong: [Number(`${h}${t || ''}${o || ''}`) || h, 100 * o + 10 * t + h, h + t + o, n + 100],
        sol: [`Yüzler basamağı: $${h}$`, `Onlar basamağı: $${t}$`, `Birler basamağı: $${o}$`, `Sayı: $${n}$`],
      });
    },
    // read the blocks up to 999
    (r, lv) => {
      const h = lv === 1 ? r.int(1, 2) : r.int(1, 4);
      const t = lv === 3 ? r.pick([0, r.int(1, 9)]) : r.int(1, 9);
      const o = r.int(0, 9);
      const n = 100 * h + 10 * t + o;
      return numQ({
        text: 'Bloklar hangi sayıyı gösteriyor?',
        viz: { t: 'blocks', n, hideCount: true },
        ans: n,
        wrong: [100 * h + 10 * o + t, h + t + o, n + 10, 100 * t + 10 * h + o],
        sol: [`${h} yüzlük, ${t} onluk, ${o} birlik var.`, `Sayı: $${n}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Karşılaştırma ve sıralama
const karsilastir: Lesson = {
  id: 'ilk-karsilastir',
  goal: 'İki sayıdan hangisinin büyük olduğunu bulabilir ve sayıları sıralayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Ali\'nin 38, Ece\'nin 41 bilyesi var. Kimin bilyesi daha çok?\n\nBilyeleri tek tek eşleştirmek uzun sürer. Sayıları karşılaştırmak yeter.',
      viz: { t: 'numline', min: 35, max: 45, marks: [{ x: 38, label: 'Ali', tone: 'info' }, { x: 41, label: 'Ece', tone: 'acc' }] },
    },
    {
      k: 'explain',
      viz: { t: 'numline', min: 95, max: 110, labelEvery: 5, marks: [{ x: 98, label: '98', tone: 'info' }, { x: 105, label: '105', tone: 'acc' }] },
      text: 'Önce basamak sayısına bak. Basamağı çok olan sayı daha büyüktür.\n\n$105$ üç basamaklı, $98$ iki basamaklıdır. Öyleyse $105$ daha büyüktür.',
      rule: 'Basamak sayısı çok olan doğal sayı daha büyüktür.',
    },
    {
      k: 'quiz',
      viz: { t: 'numline', min: 96, max: 102, marks: [{ x: 99, label: '99', tone: 'info' }, { x: 100, label: '100', tone: 'info' }] },
      text: 'Hangisi daha büyüktür?',
      options: ['$99$', '$100$'],
      answer: 1,
      why: '$100$ üç basamaklı, $99$ iki basamaklıdır. Basamağı çok olan sayı büyüktür.',
    },
    {
      k: 'explain',
      viz: { t: 'numline', min: 36, max: 43, marks: [{ x: 38, label: '38', tone: 'info' }, { x: 41, label: '41', tone: 'acc' }] },
      text: 'Basamak sayıları eşitse en soldaki basamaktan başla.\n\n$38$ ve $41$: onlar basamağında $3$ ve $4$ var. $4$ daha büyük. Öyleyse $41$ daha büyüktür.',
      rule: 'Basamak sayıları eşitse soldan başla: ilk farklı basamak, büyük sayıyı gösterir.',
    },
    {
      k: 'explain',
      viz: { t: 'table', head: ['İşaret', 'Okunuş', 'Örnek'], rows: [['$>$', 'büyüktür', '$41 > 38$'], ['$<$', 'küçüktür', '$38 < 41$'], ['$=$', 'eşittir', '$5 = 5$']] },
      text: 'Üç işaret kullanırız:\n- $>$ **büyüktür**\n- $<$ **küçüktür**\n- $=$ **eşittir**\n\nİşaretin açık ağzı her zaman büyük sayıya bakar: $41 > 38$ ve $38 < 41$',
      rule: 'İşaretin açık ağzı büyük sayıya bakar: $7 > 3$ ve $3 < 7$',
    },
    {
      k: 'quiz',
      viz: { t: 'numline', min: 50, max: 70, labelEvery: 5, marks: [{ x: 56, label: '56', tone: 'info' }, { x: 65, label: '65', tone: 'info' }] },
      text: 'Kutuya hangi işaret gelir?\n\n$$56 \\; \\square \\; 65$$',
      options: ['$<$', '$>$', '$=$'],
      answer: 0,
      why: 'Onlar basamağında $5$ ve $6$ var. $56$ daha küçüktür: $56 < 65$',
    },
    {
      k: 'example',
      viz: { t: 'numline', min: 464, max: 476, labelEvery: 4, marks: [{ x: 468, label: '468', tone: 'info' }, { x: 472, label: '472', tone: 'acc' }] },
      text: '$472$ ile $468$ sayılarını karşılaştır.',
      lines: ['İkisi de üç basamaklı. Soldan başla.', 'Yüzler: $4$ ve $4$. Eşit, sağa geç.', 'Onlar: $7$ ve $6$. $7$ daha büyük.', '$472 > 468$. Birler basamağına bakmaya gerek kalmadı.'],
    },
    {
      k: 'input',
      viz: { t: 'numline', min: 0, max: 400, step: 50, labelEvery: 2, marks: [{ x: 93, tone: 'info' }, { x: 309, tone: 'info' }, { x: 390, tone: 'info' }] },
      text: 'Şu sayıların en büyüğünü yaz:\n\n$$309, \\quad 390, \\quad 93$$',
      answer: 390,
      hints: ['$93$ iki basamaklıdır; diğerleri üç basamaklı.', '$309$ ve $390$: yüzler eşit. Onlar basamağına bak: $0$ ve $9$.'],
      solution: '$93$ iki basamaklı olduğu için en küçüktür. $309$ ve $390$ sayılarında onlar basamağı $0$ ve $9$\'dur. En büyük sayı $390$\'dır.',
    },
    {
      k: 'explain',
      viz: { t: 'dyn', param: { label: 'Sayı', min: 24, max: 38, value: 29 }, play: true, view: (v) => ({ t: 'numline', min: 24, max: 38, labelEvery: 2, marks: [{ x: v, label: String(v), tone: 'info' }, { x: 31, label: '31', tone: 'acc' }] }), caption: (v) => (v === 31 ? '$31 = 31$: ikisi eşit.' : `$${v} ${v < 31 ? '<' : '>'} 31$: sağda olan daha büyüktür.`) },
      tag: 'dikkat',
      text: 'Yalnız son rakama bakma.\n\n$29$\'un son rakamı $9$\'dur ama $31$ daha büyüktür; çünkü $31$\'de 3 onluk, $29$\'da 2 onluk vardır.',
    },
    {
      k: 'quiz',
      viz: { t: 'numline', min: 0, max: 110, step: 10, labelEvery: 2, marks: [{ x: 18, label: '18', tone: 'info' }, { x: 81, label: '81', tone: 'info' }, { x: 108, label: '108', tone: 'info' }] },
      text: 'Hangi sıralama **küçükten büyüğe** doğrudur?',
      options: ['$18 < 81 < 108$', '$108 < 81 < 18$', '$81 < 18 < 108$', '$18 < 108 < 81$'],
      answer: 0,
      why: '$108$ üç basamaklıdır: en büyük odur. $18$ ile $81$ arasında onlar basamağı küçük olan $18$\'dir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1631',
      who: 'Thomas Harriot',
      text: '$<$ ve $>$ işaretleri ilk kez 1631\'de, İngiliz matematikçi Thomas Harriot\'ın ölümünden sonra basılan kitabında görüldü.\n\nOndan önce insanlar "büyüktür" sözünü her seferinde yazıyla yazardı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Fiyat karşılaştırırken, puanları sıralarken, en kısa yolu seçerken sayıları karşılaştırırsın.\n\nBir arama motoru sonuçları sıralarken saniyede milyonlarca karşılaştırma yapar.',
    },
    {
      k: 'explain',
      viz: { t: 'numline', min: 0, max: 10, marks: [{ x: 3, label: '3', tone: 'info' }, { x: 7, label: '7', tone: 'acc' }] },
      tag: 'ozet',
      text: '- Önce basamak sayısına bak.\n- Eşitse soldan başla, ilk farklı basamağı bul.\n- Açık ağız büyük sayıya bakar.\n\nKarıştırma: $<$ küçüktür, $>$ büyüktür.',
    },
  ],
  gens: [
    // the largest / smallest of four numbers
    (r, lv) => {
      const make = (): number[] => {
        if (lv === 1) return r.shuffle([11, 14, 23, 27, 32, 38, 45, 49, 51, 56, 64, 68, 72, 79, 83, 86, 92, 97]).slice(0, 4);
        if (lv === 2) {
          const a = r.int(1, 8);
          const b = r.int(a + 1, 9);
          // the same digits in another order
          return [10 * a + b, 10 * b + a, 100 + 10 * a + b, 100 * b + a].slice(0, 4);
        }
        const h = r.int(2, 8);
        const t = r.int(1, 8);
        return [100 * h + 10 * t + 9, 100 * h + 10 * (t + 1), 100 * h + 10 * t + 1, 100 * (h - 1) + 99];
      };
      const list = make();
      const big = r.bool();
      const ans = big ? Math.max(...list) : Math.min(...list);
      const shown = r.shuffle(list);
      return numQ({
        text: `Şu sayıların **en ${big ? 'büyüğü' : 'küçüğü'}** hangisidir?\n\n$$${shown.map(tex).join(', \\quad ')}$$`,
        ans,
        wrong: list.filter((x) => x !== ans),
        sol: ['Önce basamak sayılarına bak.', 'Basamak sayısı eşit olanlarda soldan başla ve ilk farklı basamağı karşılaştır.', `En ${big ? 'büyük' : 'küçük'} sayı: $${tex(ans)}$`],
      });
    },
    // which statement is true
    (r, lv) => {
      const a = lv === 1 ? r.int(11, 49) : lv === 2 ? r.int(101, 499) : r.int(1001, 4999);
      const b = a + r.int(1, lv === 1 ? 9 : 30);
      const c = b + r.int(1, lv === 1 ? 9 : 30);
      return mcq({
        text: 'Hangisi doğrudur?',
        right: `$${tex(a)} < ${tex(b)}$`,
        wrong: [`$${tex(c)} < ${tex(a)}$`, `$${tex(b)} > ${tex(c)}$`, `$${tex(a)} = ${tex(b)}$`, `$${tex(a)} > ${tex(c)}$`],
        sol: [`Sayıları sırala: $${tex(a)} < ${tex(b)} < ${tex(c)}$`, 'İşaretin açık ağzı büyük sayıya bakmalı.', `Yalnız $${tex(a)} < ${tex(b)}$ doğrudur.`],
      });
    },
    // the middle number after sorting
    (r, lv) => {
      const base = lv === 1 ? r.int(10, 80) : lv === 2 ? r.int(100, 800) : r.int(1000, 8000);
      const gap = lv === 1 ? 9 : 60;
      const a = base;
      const b = a + r.int(1, gap);
      const c = b + r.int(1, gap);
      const shown = r.shuffle([a, b, c]);
      return numQ({
        text: `Şu sayılar küçükten büyüğe sıralanıyor. **Ortadaki** sayı hangisidir?\n\n$$${shown.map(tex).join(', \\quad ')}$$`,
        ans: b,
        wrong: [a, c, b + 1],
        sol: [`Sırala: $${tex(a)} < ${tex(b)} < ${tex(c)}$`, `Ortadaki sayı: $${tex(b)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sayı doğrusu ve ritmik sayma
const sayiDogrusu: Lesson = {
  id: 'ilk-sayi-dogrusu',
  goal: 'Bir sayının sayı doğrusundaki yerini bulabilir ve eşit adımlarla ileri-geri sayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir cetvele bak: sayılar eşit aralıklarla dizilmiştir. Hangi sayının büyük olduğunu tek bakışta görürsün.\n\nSayıları böyle bir çizgi üzerinde düşünmek, işlemleri kolaylaştırır.',
      viz: { t: 'numline', min: 0, max: 10 },
    },
    {
      k: 'explain',
      text: '**Sayı doğrusu**, sayıların eşit aralıklarla dizildiği bir çizgidir.\n\nSağa gittikçe sayılar büyür. Sola gittikçe sayılar küçülür.',
      viz: { t: 'numline', min: 0, max: 10, marks: [{ x: 3, label: '3' }, { x: 8, label: '8', tone: 'info' }] },
      rule: 'Sayı doğrusunda sağdaki sayı her zaman daha büyüktür.',
    },
    {
      k: 'quiz',
      text: 'İşaretli nokta hangi sayıyı gösteriyor?',
      viz: { t: 'numline', min: 0, max: 10, labelEvery: 5, marks: [{ x: 7, label: '?' }] },
      options: ['$6$', '$7$', '$8$', '$5$'],
      answer: 1,
      why: 'Nokta, $5$\'ten iki çizgi sağdadır: $5 \\to 6 \\to 7$',
    },
    {
      k: 'explain',
      text: '**Ritmik sayma**, eşit adımlarla atlayarak saymaktır.\n\nİkişer sayalım: $2, 4, 6, 8, 10$',
      viz: { t: 'numline', min: 0, max: 10, jumps: [0, 2, 4, 6, 8].map((x) => ({ from: x, to: x + 2 })) },
      rule: 'Ritmik saymada her adımda aynı sayı kadar ilerlersin.',
    },
    {
      k: 'input',
      text: 'Beşer ritmik say. Kutuya hangi sayı gelir?\n\n$$5, \\; 10, \\; 15, \\; \\square$$',
      viz: { t: 'numline', min: 0, max: 20, step: 5, jumps: [0, 5, 10].map((x) => ({ from: x, to: x + 5, label: '+5' })) },
      answer: 20,
      hints: ['Her adımda 5 ilerliyorsun.', '$15$\'ten 5 ileri git.'],
      solution: 'Her adım $+5$. $15 + 5 = 20$',
    },
    {
      k: 'example',
      text: '$3$\'ten başla ve dörder ileri say. İlk dört sayıyı bul.',
      viz: { t: 'numline', min: 0, max: 16, jumps: [3, 7, 11].map((x) => ({ from: x, to: x + 4, label: '+4' })), marks: [{ x: 3 }] },
      lines: ['Başlangıç: $3$', '4 ileri: $3 + 4 = 7$', '4 ileri: $7 + 4 = 11$', '4 ileri: $11 + 4 = 15$', 'Sayılar: $3, 7, 11, 15$'],
    },
    {
      k: 'explain',
      text: 'Şimdi sen dene. Sürgüyü oynat ve adımın büyüklüğünü değiştir. Aynı yolu daha az adımda nasıl gidersin?',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 1, max: 6, value: 2 },
        view: (v) => ({ t: 'numline', min: 0, max: 24, labelEvery: v === 1 ? 2 : v, jumps: Array.from({ length: Math.floor(24 / v) }, (_, i) => ({ from: i * v, to: (i + 1) * v })) }),
        caption: (v) => `${v}'${['er', 'şer', 'er', 'er', 'er', 'şar'][v - 1]} sayarak **${Math.floor(24 / v)}** adımda $${Math.floor(24 / v) * v}$ sayısına gelirsin.`,
      },
    },
    {
      k: 'quiz',
      viz: { t: 'numline', min: 0, max: 60, step: 10, labelEvery: 1, marks: [{ x: 40, label: '40', tone: 'info' }] },
      text: 'Onar ritmik sayıyorsun. $40$\'tan sonra hangi sayı gelir?',
      options: ['$41$', '$45$', '$50$', '$60$'],
      answer: 2,
      why: 'Onar sayarken her adım $+10$ olur: $40 + 10 = 50$',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Geriye de sayabilirsin. Geriye sayarken sola gidersin ve sayılar **küçülür**.\n\nİkişer geri: $10, 8, 6, 4$',
      viz: { t: 'numline', min: 0, max: 10, jumps: [10, 8, 6].map((x) => ({ from: x, to: x - 2, label: '−2', tone: 'info' as const })) },
    },
    {
      k: 'input',
      viz: { t: 'numline', min: 0, max: 15, labelEvery: 5, jumps: [{ from: 15, to: 12, label: '−3' }, { from: 12, to: 9, label: '−3' }, { from: 9, to: 6, label: '?', tone: 'warn' }] },
      text: 'Üçer geri say. Kutuya hangi sayı gelir?\n\n$$15, \\; 12, \\; 9, \\; \\square$$',
      answer: 6,
      hints: ['Her adımda 3 azalıyor.'],
      solution: 'Her adım $-3$. $9 - 3 = 6$',
    },
    {
      k: 'explain',
      viz: { t: 'numline', min: 0, max: 8, marks: [{ x: 0, label: '0', tone: 'info' }, { x: 5, label: '5', tone: 'acc' }], jumps: [{ from: 0, to: 5, label: 'ileri' }] },
      tag: 'tarih',
      when: '1685',
      who: 'John Wallis',
      text: 'Sayıları bir çizgi üzerinde düşünmek bize doğal gelir. Ama bu fikir yenidir.\n\nİngiliz matematikçi John Wallis, 1685\'te basılan cebir kitabında sayıları bir doğru üzerinde gösterdi. Toplamayı ileri, çıkarmayı geri yürümek olarak anlattı.',
    },
    {
      k: 'explain',
      viz: { t: 'dyn', param: { label: 'Zıplama', min: 1, max: 10, value: 4 }, play: true, view: (v) => ({ t: 'numline', min: 0, max: 30, labelEvery: 3, jumps: Array.from({ length: v }, (_, i) => ({ from: 3 * i, to: 3 * i + 3 })) }), caption: (v) => `Üçer sayarak ${v}. zıplamada **${3 * v}** sayısına gelirsin.` },
      tag: 'kullanim',
      text: 'Cetvel, termometre, hız göstergesi ve zaman çizelgesi birer sayı doğrusudur.\n\nRitmik sayma, çarpım tablosunun temelidir: üçer saymak, 3\'ün katlarını verir.',
    },
    {
      k: 'explain',
      viz: { t: 'numline', min: 0, max: 12, labelEvery: 2, jumps: [{ from: 0, to: 2 }, { from: 2, to: 4 }, { from: 4, to: 6 }] },
      tag: 'ozet',
      text: '- Sayı doğrusunda sağdaki sayı büyüktür.\n- Ritmik saymada adımlar eşittir.\n- İleri sayınca sayılar büyür, geri sayınca küçülür.\n\nKarıştırma: adım **sayısı** ile adım **büyüklüğü** farklı şeylerdir.',
    },
  ],
  gens: [
    // the missing number of a skip-counting row
    (r, lv) => {
      const step = lv === 1 ? r.pick([2, 5, 10]) : lv === 2 ? r.pick([3, 4, 5, 10]) : r.pick([6, 7, 8, 9, 25]);
      const back = lv > 1 && r.bool(0.4);
      const start = back ? step * r.int(6, 10) + (lv === 3 ? r.int(0, 3) : 0) : lv === 1 ? step : r.int(1, 9);
      const d = back ? -step : step;
      const hole = r.int(2, 4);
      const row = [0, 1, 2, 3, 4].map((i) => (i === hole ? '\\square' : String(start + i * d)));
      const ans = start + hole * d;
      return numQ({
        text: `Kutuya hangi sayı gelir?\n\n$$${row.join(', \\; ')}$$`,
        ans,
        wrong: [ans + 1, ans - d, ans + d, ans - 1],
        sol: [`Art arda gelen iki sayının farkına bak: her adım $${back ? '-' : '+'}${step}$`, `Kutudan önceki sayı $${start + (hole - 1) * d}$. Sonuç: $${start + (hole - 1) * d} ${back ? '-' : '+'} ${step} = ${ans}$`],
      });
    },
    // read a marked point
    (r, lv) => {
      const step = lv === 1 ? 1 : lv === 2 ? r.pick([2, 5]) : r.pick([5, 10, 20]);
      const every = lv === 1 ? 5 : 2;
      const k = r.int(1, 9);
      const x = k * step;
      return numQ({
        text: 'İşaretli nokta hangi sayıyı gösteriyor?',
        viz: { t: 'numline', min: 0, max: 10 * step, step, labelEvery: every, marks: [{ x, label: '?' }] },
        ans: x,
        wrong: [x + step, x - step, k, x + 2 * step].filter((w) => w >= 0),
        sol: [`Yazılı iki sayı arasındaki çizgileri say: her aralık $${step}$ birimdir.`, `Nokta, $0$\'dan sonraki ${k}. çizgidedir: $${k} \\times ${step} = ${x}$`],
      });
    },
    // start, step, number of steps
    (r, lv) => {
      const step = lv === 1 ? r.pick([2, 5, 10]) : r.int(3, 9);
      const start = lv === 1 ? 0 : r.int(1, 20);
      const n = r.int(3, lv === 3 ? 8 : 5);
      const ans = start + n * step;
      return numQ({
        text: `$${start}$ sayısından başlıyorsun ve ${step}'er ileri sayıyorsun. **${n} adım** sonra hangi sayıya gelirsin?`,
        ans,
        wrong: [ans - step, ans + step, start + n + step, n * step === ans ? ans + 1 : n * step],
        sol: [`Her adım $+${step}$. ${n} adımda $${n} \\times ${step} = ${n * step}$ ilerlersin.`, `$${start} + ${n * step} = ${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Yuvarlama ve tahmin
const yuvarlama: Lesson = {
  id: 'ilk-yuvarlama',
  goal: 'Bir sayıyı en yakın onluğa ve yüzlüğe yuvarlayabilir, bir işlemin sonucunu tahmin edebilirsin.',
  steps: [
    {
      k: 'explain',
      viz: { t: 'numline', min: 20, max: 60, step: 5, labelEvery: 2, marks: [{ x: 31, label: '31', tone: 'info' }, { x: 48, label: '48', tone: 'acc' }] },
      tag: 'neden',
      text: 'Markette 48 TL ve 31 TL\'lik iki ürün aldın. Kasaya gitmeden "yaklaşık 80 TL eder" dersin.\n\nBuna **tahmin** denir. Tahmin etmek için sayıları **yuvarlarız**.',
    },
    {
      k: 'explain',
      text: '**En yakın onluğa yuvarlamak**, sayıya en yakın onluğu bulmaktır.\n\n$48$, $40$ ile $50$ arasındadır ve $50$\'ye daha yakındır. Öyleyse $48$, $50$\'ye yuvarlanır.',
      viz: { t: 'numline', min: 40, max: 50, labelEvery: 10, marks: [{ x: 48, label: '48' }] },
    },
    {
      k: 'explain',
      viz: { t: 'dyn', param: { label: 'Birler basamağı', min: 0, max: 9, value: 3 }, play: true, view: (v) => ({ t: 'numline', min: 40, max: 50, marks: [{ x: 40 + v, label: String(40 + v), tone: 'acc' }], jumps: v === 0 ? [] : [{ from: 40 + v, to: v < 5 ? 40 : 50, tone: 'ok' }] }), caption: (v) => (v === 0 ? '$40$ zaten bir onluktur: yerinde kalır.' : `$${40 + v} \\to ${v < 5 ? 40 : 50}$: birler basamağı ${v}, **${v < 5 ? 'aşağı' : 'yukarı'}**.`) },
      text: 'Kural kısadır. Birler basamağına bak:\n- $0, 1, 2, 3, 4$ ise **aşağı** yuvarla.\n- $5, 6, 7, 8, 9$ ise **yukarı** yuvarla.',
      rule: 'Onluğa yuvarlarken birler basamağına bak: 0–4 aşağı, 5–9 yukarı.',
    },
    {
      k: 'quiz',
      text: '$63$ en yakın onluğa yuvarlanırsa kaç olur?',
      viz: { t: 'numline', min: 60, max: 70, labelEvery: 10, marks: [{ x: 63, label: '63' }] },
      options: ['$60$', '$70$', '$65$', '$600$'],
      answer: 0,
      why: 'Birler basamağı $3$: aşağı yuvarlanır. $63$, $60$\'a daha yakındır.',
    },
    {
      k: 'input',
      viz: { t: 'numline', min: 80, max: 90, marks: [{ x: 87, label: '87', tone: 'acc' }] },
      text: '$87$ sayısını en yakın onluğa yuvarla.',
      answer: 90,
      hints: ['$87$ hangi iki onluk arasındadır?', '$80$ ile $90$ arasında. Birler basamağı $7$.'],
      solution: 'Birler basamağı $7$: yukarı yuvarlanır. $87 \\to 90$',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$45$ tam ortadadır: $40$\'a da $50$\'ye de 5 uzaktadır.\n\nOrtadaki sayı **yukarı** yuvarlanır: $45 \\to 50$. Bu bir anlaşmadır; herkes aynı sonucu bulsun diye.',
      viz: { t: 'numline', min: 40, max: 50, labelEvery: 5, marks: [{ x: 45, label: '45' }] },
    },
    {
      k: 'explain',
      viz: { t: 'numline', min: 300, max: 400, step: 10, labelEvery: 5, marks: [{ x: 349, label: '349', tone: 'info' }, { x: 372, label: '372', tone: 'acc' }] },
      text: 'En yakın **yüzlüğe** yuvarlarken onlar basamağına bak.\n\n$372$: onlar basamağı $7$, yukarı: $400$\n\n$349$: onlar basamağı $4$, aşağı: $300$',
      rule: 'Yuvarlanacak basamağın sağındaki rakama bak: 5 ve üstü yukarı, 4 ve altı aşağı.',
    },
    {
      k: 'example',
      viz: { t: 'numline', min: 0, max: 100, step: 10, jumps: [{ from: 0, to: 50, label: '48 → 50', tone: 'acc' }, { from: 50, to: 80, label: '31 → 30', tone: 'info' }] },
      text: '$48 + 31$ toplamını tahmin et.',
      lines: ['$48$ sayısını yuvarla: $48 \\to 50$', '$31$ sayısını yuvarla: $31 \\to 30$', 'Yuvarlanmış sayıları topla: $50 + 30 = 80$', 'Gerçek sonuç $79$\'dur. Tahmin çok yakın.'],
    },
    {
      k: 'quiz',
      viz: { t: 'numline', min: 200, max: 300, step: 10, labelEvery: 5, marks: [{ x: 238, label: '238', tone: 'acc' }] },
      text: '$238$ en yakın yüzlüğe yuvarlanırsa kaç olur?',
      options: ['$200$', '$300$', '$240$', '$230$'],
      answer: 0,
      why: 'Onlar basamağı $3$: aşağı yuvarlanır. $238 \\to 200$',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 250 dolayı',
      who: 'Arşimet',
      text: 'Tahmin çok eski bir araçtır. Arşimet "Kum Sayacı" adlı eserinde evreni dolduracak kum tanelerinin sayısını tahmin etti.\n\nTam sayıyı bilemezdi. Yaklaşık bir sayı yeterliydi. Bunun için çok büyük sayıları adlandırmanın bir yolunu da buldu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Alışverişte bütçeni, yolculukta süreyi tahmin edersin. Haberlerde "yaklaşık 85 milyon kişi" denir.\n\nSınavda da işe yarar: sonucu tahmin edersen, çok uzak şıkları hemen elersin.',
    },
    {
      k: 'input',
      viz: { t: 'numline', min: 30, max: 60, step: 5, labelEvery: 2, marks: [{ x: 39, label: '39', tone: 'info' }, { x: 52, label: '52', tone: 'acc' }] },
      text: '$52 + 39$ toplamını tahmin et. Önce iki sayıyı da en yakın onluğa yuvarla, sonra topla.',
      answer: 90,
      hints: ['$52 \\to 50$. Peki $39$?', '$39 \\to 40$. Şimdi $50 + 40$ işlemini yap.'],
      solution: '$52 \\to 50$ ve $39 \\to 40$. Tahmin: $50 + 40 = 90$',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Sağdaki rakama bak: 0–4 aşağı, 5–9 yukarı.\n- Tahmin için önce yuvarla, sonra işlem yap.\n\nKarıştırma: yuvarlama sonucu **yaklaşık** değerdir, tam sonuç değildir.',
    },
  ],
  gens: [
    // round to the nearest ten / hundred / thousand
    (r, lv) => {
      const unit = lv === 1 ? 10 : lv === 2 ? 100 : r.pick([100, 1000]);
      const lo = unit * r.int(1, 8);
      let off = r.int(1, unit - 1);
      if (lv === 1 && r.bool(0.25)) off = 5;
      const n = lo + off;
      const ans = off >= unit / 2 ? lo + unit : lo;
      const name = unit === 10 ? 'onluğa' : unit === 100 ? 'yüzlüğe' : 'binliğe';
      const digit = Math.floor((n % unit) / (unit / 10));
      return numQ({
        text: `$${tex(n)}$ sayısı en yakın **${name}** yuvarlanırsa kaç olur?`,
        ans,
        wrong: [ans === lo ? lo + unit : lo, Math.round(n / (unit / 10)) * (unit / 10) === ans ? ans + unit : Math.round(n / (unit / 10)) * (unit / 10), lo - unit],
        sol: [`$${tex(n)}$, $${tex(lo)}$ ile $${tex(lo + unit)}$ arasındadır.`, `Sağdaki basamağın rakamı $${digit}$: ${digit >= 5 ? 'yukarı' : 'aşağı'} yuvarla.`, `Sonuç: $${tex(ans)}$`],
      });
    },
    // estimate a sum or a difference
    (r, lv) => {
      const unit = lv === 3 ? 100 : 10;
      const a = unit * r.int(2, 8) + r.int(1, unit - 1);
      const b = unit * r.int(1, 4) + r.int(1, unit - 1);
      const minus = lv > 1 && r.bool() && a > b + unit;
      const ra = Math.round(a / unit) * unit;
      const rb = Math.round(b / unit) * unit;
      const ans = minus ? ra - rb : ra + rb;
      const name = unit === 10 ? 'onluğa' : 'yüzlüğe';
      return numQ({
        text: `Sayıları en yakın ${name} yuvarlayarak tahmin et:\n\n$$${a} ${minus ? '-' : '+'} ${b} \\approx \\; ?$$`,
        ans,
        wrong: [ans + unit, ans - unit, minus ? a - b : a + b, ans + 2 * unit],
        sol: [`$${a} \\to ${ra}$`, `$${b} \\to ${rb}$`, `$${ra} ${minus ? '-' : '+'} ${rb} = ${ans}$`],
      });
    },
    // which number rounds to the target
    (r, lv) => {
      const unit = lv === 3 ? 100 : 10;
      const target = unit * r.int(2, 9);
      const half = unit / 2;
      const right = target + r.int(-half, half - 1);
      const wrong = [target + half + r.int(0, half - 1), target - half - r.int(1, half), target + unit + half + r.int(0, half - 1), target - unit - half - r.int(1, half)];
      return mcq({
        text: `Hangi sayı en yakın ${unit === 10 ? 'onluğa' : 'yüzlüğe'} yuvarlanınca $${target}$ olur?`,
        right: `$${right}$`,
        wrong: wrong.map((w) => `$${w}$`),
        num: right,
        sol: [`$${target}$\'e yuvarlanan sayılar $${target - half}$ ile $${target + half - 1}$ arasındadır.`, `Bu aralıktaki sayı: $${right}$`],
      });
    },
  ],
};

export default [sayma, basamak, yuzler, karsilastir, sayiDogrusu, yuvarlama] satisfies Lesson[];
