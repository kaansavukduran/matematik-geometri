// İlkokul · Ölçme: uzunluk, zaman, para, tartma, çevre ve alan
import type { Geo, Lesson } from '../types';
import { mcq, numQ } from '../../core/q';

const pad2 = (x: number): string => String(x).padStart(2, '0');
/** a money amount with two decimals for LaTeX: 5,50 */
const moneyTex = (x: number): string => `$${x.toFixed(2).replace('.', '{,}')}$`;
/** a money amount in plain text: 5,50 TL (cents in) */
const money = (cents: number): string => `${Math.floor(cents / 100)},${pad2(cents % 100)} TL`;

// ---------------------------------------------------------------- Uzunluk ölçme
const uzunluk: Lesson = {
  id: 'ilk-uzunluk',
  goal: 'Cetvelle uzunluk ölçebilir, mm, cm, m ve km arasında birim çevirebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Sen masayı karışınla, arkadaşın adımıyla ölçsün. İkiniz farklı sayı bulursunuz.\n\nHerkesin aynı sonucu bulması için herkesin kullandığı bir ölçü gerekir: **standart birim**.',
      viz: {
        t: 'geo',
        pts: { A: [0, 2], B: [12, 2], K0: [0, 1], K1: [3, 1], K2: [6, 1], K3: [9, 1], K4: [12, 1], S0: [0, 0], S1: [4, 0], S2: [8, 0], S3: [12, 0] },
        hide: ['A', 'B', 'K0', 'K1', 'K2', 'K3', 'K4', 'S0', 'S1', 'S2', 'S3'],
        segs: [
          { s: 'AB', tone: 'acc' },
          { s: 'K0K1', tone: 'info', tick: 1 }, { s: 'K1K2', tone: 'info', tick: 1 }, { s: 'K2K3', tone: 'info', tick: 1 }, { s: 'K3K4', tone: 'info', tick: 1 },
          { s: 'S0S1', tone: 'vio', tick: 2 }, { s: 'S1S2', tone: 'vio', tick: 2 }, { s: 'S2S3', tone: 'vio', tick: 2 },
        ],
        texts: [{ at: [6, 2.6], s: 'masa', tone: 'acc' }, { at: [14.2, 1], s: '4 karış', tone: 'info' }, { at: [14.2, 0], s: '3 adım', tone: 'vio' }],
      },
    },
    {
      k: 'explain',
      text: 'En çok kullanılan küçük birim **santimetre**dir. Kısaca **cm** yazılır.\n\nCetvelde iki sayı arası 1 cm\'dir. Sürgüyü oynat ve ölçüyü oku.',
      viz: {
        t: 'dyn',
        param: { label: 'Boy', min: 1, max: 10, value: 6, unit: 'cm' },
        view: (v) => ({ t: 'ruler', max: 12, to: v, unit: 'cm' }),
        caption: (v) => `Nesne $0$\'dan $${v}$\'e kadar uzanıyor: $${v}$ cm`,
      },
      rule: 'Cetvelde iki sayı arası 1 santimetre (cm) uzunluğundadır.',
    },
    {
      k: 'explain',
      text: 'Nesne $0$ çizgisinden başlamıyorsa uçlardaki iki sayıyı oku. **Büyük sayıdan küçük sayıyı çıkar**.\n\nKalem $2$\'de başlıyor, $9$\'da bitiyor: $9 - 2 = 7$ cm.',
      viz: { t: 'ruler', max: 12, from: 2, to: 9, unit: 'cm' },
      rule: 'Nesne 0\'dan başlamıyorsa uzunluk, bitiş sayısı eksi başlangıç sayısıdır.',
    },
    {
      k: 'input',
      text: 'Kalemin uzunluğu kaç santimetredir?',
      viz: { t: 'ruler', max: 12, from: 3, to: 11, unit: 'cm' },
      answer: 8,
      unit: 'cm',
      hints: ['Kalem hangi sayıda başlıyor, hangi sayıda bitiyor?', 'Başlangıç $3$, bitiş $11$. İkisinin farkını bul.'],
      solution: 'Bitiş $11$, başlangıç $3$. $11 - 3 = 8$ cm.',
    },
    {
      k: 'explain',
      text: 'Çok küçük şeyler için **milimetre** (mm), uzun yollar için **metre** (m) ve **kilometre** (km) kullanılır.\n\nHepsi birbirine on, yüz veya bin katı ile bağlıdır.',
      viz: {
        t: 'table',
        head: ['Birim', 'Değeri'],
        rows: [
          ['milimetre (mm)', '10 mm = 1 cm'],
          ['metre (m)', '1 m = 100 cm'],
          ['kilometre (km)', '1 km = 1000 m'],
        ],
      },
      rule: '1 cm = 10 mm, 1 m = 100 cm, 1 km = 1000 m.',
    },
    {
      k: 'quiz',
      text: 'İstanbul ile Ankara arasındaki uzaklık hangi birimle ölçülür?',
      options: ['mm', 'km', 'cm', 'm'],
      answer: 1,
      why: 'İki şehir arası yüzlerce kilometredir. Çok uzun yolları kilometre (km) ile ölçeriz. mm ve cm çok küçüktür.',
    },
    {
      k: 'example',
      text: '3 m kaç cm\'dir?',
      viz: {
        t: 'dyn',
        param: { label: 'Metre', min: 1, max: 8, value: 3, unit: 'm' },
        play: true,
        view: (v) => ({ t: 'numline', min: 0, max: 800, step: 100, labelEvery: 2, jumps: Array.from({ length: v }, (_, i) => ({ from: 100 * i, to: 100 * i + 100 })), marks: [{ x: 100 * v, tone: 'acc' }] }),
        caption: (v) => `Her zıplama $1$ m $= 100$ cm. $${v}$ zıplama: $${v} \\times 100 = ${v * 100}$ cm.`,
      },
      lines: ['$1$ m $= 100$ cm.', '3 m, 3 tane 100 cm eder.', '$3 \\times 100 = 300$', 'Cevap: $300$ cm.', 'Tersini de yapabilirsin: $500$ cm $= 500 \\div 100 = 5$ m.'],
    },
    {
      k: 'input',
      text: '6 km kaç metredir?',
      viz: { t: 'table', head: ['km', 'm'], rows: [['$1$', '$1000$'], ['$6$', '$?$']] },
      answer: 6000,
      unit: 'm',
      hints: ['$1$ km kaç metredir?', 'Altı tane $1000$ m eder.'],
      solution: '$1$ km $= 1000$ m. $6 \\times 1000 = 6000$ m.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Büyük birimden küçük birime çevirirken **çarp**. Küçükten büyüğe çevirirken **böl**.\n\nBir metrede çok santimetre sığar. Bu yüzden $2$ m, $2$ cm değil, $200$ cm\'dir. Sayı büyür.',
      viz: {
        t: 'table',
        head: ['Çeviri', 'İşlem', 'Örnek'],
        rows: [
          ['m → cm', '$\\times 100$', '$2$ m $= 200$ cm'],
          ['cm → m', '$\\div 100$', '$200$ cm $= 2$ m'],
        ],
      },
    },
    {
      k: 'quiz',
      text: '$2$ m $30$ cm kaç santimetredir?',
      viz: {
        t: 'geo',
        pts: { A: [0, 3], B: [20, 3], C: [23, 3], D: [0, 0], E: [23, 0] },
        hide: ['A', 'B', 'C', 'D', 'E'],
        segs: [{ s: 'AB', label: '2 m', tone: 'ok' }, { s: 'BC', label: '30 cm', tone: 'info' }, { s: 'DE', label: '? cm', tone: 'warn', dash: true }],
      },
      options: ['$32$', '$230$', '$2300$', '$203$'],
      answer: 1,
      why: '$2$ m $= 200$ cm. $200 + 30 = 230$ cm. $32$ iki birimi toplamaktan, $203$ sıfırı yanlış yere yazmaktan çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1795 – 1799',
      who: 'Fransa',
      text: 'Fransa\'da her şehrin ölçüsü farklıydı. Devrimden sonra ortak bir sistem kuruldu. Metre, kutuptan ekvatora uzaklığın on milyonda biri olarak tanımlandı.\n\nTürkiye bu sisteme 1931\'de yasayla geçti.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], N: [0, 1], E: [1, 0], W: [-1, 0] },
        hide: ['O', 'N', 'E', 'W'],
        circles: [{ c: 'O', r: 1, tone: 'dim' }],
        segs: [{ s: 'WE', tone: 'dim', dash: true }],
        arcs: [{ c: 'O', from: 'E', to: 'N', tone: 'acc', label: '10 milyon m' }],
        texts: [{ at: [0, 1.18], s: 'Kuzey Kutbu' }, { at: [-0.5, -0.25], s: 'Ekvator', tone: 'dim' }],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Boy uzunluğun cm ile, odanın boyu m ile, yolculuk km ile ölçülür. Telefonun kalınlığını mm ile okursun. Cetvel, mezura ve tabeladaki "50 km" hep bu birimlerdir.',
      viz: {
        t: 'table',
        head: ['Ne ölçülür?', 'Birim'],
        rows: [
          ['telefonun kalınlığı', 'mm'],
          ['senin boyun', 'cm'],
          ['odanın boyu', 'm'],
          ['yolculuk', 'km'],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Cetvelde iki sayı arası 1 cm.\n- 0\'dan başlamıyorsa: bitiş eksi başlangıç.\n- 1 cm = 10 mm, 1 m = 100 cm, 1 km = 1000 m.\n\nKarıştırma: büyük birimden küçüğe **çarp**, küçükten büyüğe **böl**.',
    },
  ],
  gens: [
    // read the ruler
    (r, lv) => {
      const from = lv === 1 ? 0 : r.int(1, lv === 2 ? 4 : 6);
      const len = lv === 1 ? r.int(3, 10) : lv === 2 ? r.int(3, 8) : r.int(4, 9);
      const to = from + len;
      const max = lv === 3 ? 15 : 12;
      return numQ({
        text: 'Nesnenin uzunluğu kaç santimetredir?',
        viz: { t: 'ruler', max, from: from || undefined, to, unit: 'cm' },
        ans: len,
        wrong: [to, to + from, from, len + 1],
        unit: 'cm',
        sol: from === 0 ? [`Nesne $0$'dan başlıyor, $${to}$'da bitiyor.`, `Uzunluk $${to}$ cm.`] : [`Başlangıç $${from}$, bitiş $${to}$.`, `$${to} - ${from} = ${len}$`, `Uzunluk $${len}$ cm.`],
      });
    },
    // unit conversion
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(2, 9);
        return r.bool()
          ? numQ({ text: `$${n}$ m kaç santimetredir?`, ans: n * 100, wrong: [n * 10, n * 1000, n + 100], unit: 'cm', sol: ['$1$ m $= 100$ cm.', `$${n} \\times 100 = ${n * 100}$`] })
          : numQ({ text: `$${n}$ cm kaç milimetredir?`, ans: n * 10, wrong: [n * 100, n, n + 10], unit: 'mm', sol: ['$1$ cm $= 10$ mm.', `$${n} \\times 10 = ${n * 10}$`] });
      }
      if (lv === 2) {
        const n = r.int(2, 12);
        return r.bool()
          ? numQ({ text: `$${n}$ km kaç metredir?`, ans: n * 1000, wrong: [n * 100, n * 10, n + 1000], unit: 'm', sol: ['$1$ km $= 1000$ m.', `$${n} \\times 1000 = ${n * 1000}$`] })
          : numQ({ text: `$${n * 100}$ cm kaç metredir?`, ans: n, wrong: [n * 10, n * 1000, n * 100 - 100], unit: 'm', sol: ['Küçük birimden büyüğe çevirirken böl.', `$${n * 100} \\div 100 = ${n}$`] });
      }
      if (r.bool()) {
        const m = r.int(1, 9);
        const c = r.int(1, 9) * 10;
        return numQ({ text: `$${m}$ m $${c}$ cm kaç santimetredir?`, ans: m * 100 + c, wrong: [m + c, m * 10 + c, m * 100 + c / 10, (m + c) * 100], unit: 'cm', sol: [`$${m}$ m $= ${m * 100}$ cm`, `$${m * 100} + ${c} = ${m * 100 + c}$`] });
      }
      const km = r.int(1, 9);
      const m = r.pick([200, 300, 500, 700]);
      return numQ({ text: `$${km}$ km $${m}$ m kaç metredir?`, ans: km * 1000 + m, wrong: [km + m, km * 100 + m, km * 1000 + m / 10, (km + m) * 1000], unit: 'm', sol: [`$${km}$ km $= ${km * 1000}$ m`, `$${km * 1000} + ${m} = ${km * 1000 + m}$`] });
    },
    // length problems
    (r, lv) => {
      const who = r.pick(['Ali', 'Ece', 'Can', 'Elif']);
      if (lv === 1) {
        const a = r.int(5, 15);
        const b = r.int(3, 9);
        return numQ({ text: `${who} iki çubuğu uç uca ekledi. Çubuklar $${a}$ cm ve $${b}$ cm. Toplam uzunluk kaç santimetredir?`, ans: a + b, wrong: [a - b, a * b, a + b + 10], unit: 'cm', sol: [`$${a} + ${b} = ${a + b}$`, `Toplam $${a + b}$ cm.`] });
      }
      if (lv === 2) {
        const total = r.int(4, 9) * 10;
        const cut = r.int(1, 3) * 10 + 5;
        return numQ({ text: `Bir ip $${total}$ cm uzunluğunda. ${who} ipten $${cut}$ cm kesti. Kalan ip kaç santimetredir?`, ans: total - cut, wrong: [total + cut, cut, total - cut + 10], unit: 'cm', sol: [`$${total} - ${cut} = ${total - cut}$`, `Kalan ip $${total - cut}$ cm.`] });
      }
      const m = r.int(3, 6);
      const cut = r.int(2, 9) * 10 + 5;
      return numQ({ text: `Bir ip $${m}$ m uzunluğunda. ${who} ipten $${cut}$ cm kesti. Kalan ip kaç santimetredir?`, ans: m * 100 - cut, wrong: [m - cut, m * 100 + cut, cut, m * 10 - cut], unit: 'cm', sol: [`$${m}$ m $= ${m * 100}$ cm`, `$${m * 100} - ${cut} = ${m * 100 - cut}$`, `Kalan ip $${m * 100 - cut}$ cm.`] });
    },
  ],
};

// ---------------------------------------------------------------- Saat ve zaman
const zaman: Lesson = {
  id: 'ilk-zaman',
  goal: 'Saati okuyabilir, süre hesaplayabilir; gün, hafta, ay ve yıl arasında çevirme yapabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Otobüs 8:30\'da kalkıyor. Saati okuyamazsan otobüsü kaçırırsın.\n\nSaat, günü küçük parçalara böler. Okul, yemek ve uyku hep saate göre olur.',
      viz: { t: 'clock', h: 8, m: 30 },
    },
    {
      k: 'explain',
      text: 'Saatte iki ibre var. Kısa olana **akrep** denir, saati gösterir. Uzun olana **yelkovan** denir, dakikayı gösterir.\n\nYelkovan 12\'de ise saat tamdır. Burada saat 3:00.',
      viz: { t: 'clock', h: 3, m: 0 },
      rule: 'Kısa ibre (akrep) saati, uzun ibre (yelkovan) dakikayı gösterir.',
    },
    {
      k: 'explain',
      text: 'Yelkovan bir sayıdan sonrakine 5 dakikada gider. Sürgüyü oynat.\n\nYelkovan 3\'te iken 15 dakika (**çeyrek**), 6\'da iken 30 dakika (**yarım**) olur.',
      viz: {
        t: 'dyn',
        param: { label: 'Dakika', min: 0, max: 55, step: 5, value: 30 },
        play: true,
        view: (v) => ({ t: 'clock', h: 3, m: v }),
        caption: (v) => `Saat $3:${pad2(v)}$ ${v === 0 ? '(tam)' : v === 15 ? '(çeyrek geçiyor)' : v === 30 ? '(yarım)' : v === 45 ? '(çeyrek var)' : ''}`,
      },
      rule: 'Yelkovan bir sayıdan sonrakine 5 dakikada gider. 15 dakika çeyrek, 30 dakika yarımdır.',
    },
    {
      k: 'quiz',
      text: 'Saat kaçtır?',
      viz: { t: 'clock', h: 7, m: 15 },
      options: ['$3:35$', '$7:15$', '$7:03$', '$3:07$'],
      answer: 1,
      why: 'Kısa ibre 7\'nin biraz ilerisinde: saat 7. Uzun ibre 3\'te: 15 dakika. Saat $7:15$. $3:35$ ibreleri karıştırmaktan çıkar.',
    },
    {
      k: 'explain',
      text: '60 dakika 1 saat eder. Yarım saat 30 dakikadır, çeyrek saat 15 dakikadır.\n\nSaat, dakikaları 60\'a kadar sayar. 100\'e kadar saymaz.',
      viz: {
        t: 'table',
        head: ['Süre', 'Dakika'],
        rows: [
          ['1 saat', '60'],
          ['yarım saat', '30'],
          ['çeyrek saat', '15'],
        ],
      },
      rule: '1 saat = 60 dakika. Yarım saat = 30 dakika. Çeyrek saat = 15 dakika.',
    },
    {
      k: 'example',
      text: 'Maç 5:10\'da başladı, 6:40\'ta bitti. Kaç dakika sürdü?',
      viz: { t: 'clock', h: 5, m: 10 },
      lines: ['Önce saati tamamla: $5:10$\'dan $6:10$\'a $60$ dakika.', '$6:10$\'dan $6:40$\'a $30$ dakika.', 'Topla: $60 + 30 = 90$', 'Maç $90$ dakika sürdü (1 saat 30 dakika).'],
    },
    {
      k: 'input',
      text: 'Ali yola 3:25\'te çıktı, 4:05\'te vardı. Yolculuk kaç dakika sürdü?',
      viz: { t: 'clock', h: 3, m: 25 },
      answer: 40,
      unit: 'dk',
      hints: ['Önce $4:00$\'a kaç dakika var?', '$3:25$\'ten $4:00$\'a 35 dakika. Sonra $4:00$\'dan $4:05$\'e kaç dakika?'],
      solution: '$3:25$\'ten $4:00$\'a $35$ dakika. $4:00$\'dan $4:05$\'e $5$ dakika. $35 + 5 = 40$ dakika.',
    },
    {
      k: 'explain',
      text: 'Günler de gruplanır. Bir yıl 12 aydır. Aylar 28 ile 31 gün arasındadır.\n\nDört yılda bir şubat 29 gün olur. O yıl 366 gün sürer.',
      viz: {
        t: 'table',
        head: ['Süre', 'Karşılığı'],
        rows: [
          ['1 gün', '24 saat'],
          ['1 hafta', '7 gün'],
          ['1 yıl', '12 ay'],
          ['1 yıl', '365 gün'],
        ],
      },
      rule: '1 gün = 24 saat, 1 hafta = 7 gün, 1 yıl = 12 ay = 365 gün.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Dakikalar 60\'ta bitip saate geçer. $1:45$\'e 30 dakika eklersen $1:75$ olmaz.\n\n$45 + 30 = 75$ dakika. $75 = 60 + 15$ olduğu için 1 saat geçer: saat $2:15$ olur.',
      viz: {
        t: 'dyn',
        param: { label: 'Eklenen dakika', min: 0, max: 30, step: 3, value: 30 },
        play: true,
        view: (v) => ({ t: 'clock', h: 1 + Math.floor((45 + v) / 60), m: (45 + v) % 60 }),
        caption: (v) => `$1:45 + ${v}$ dk $= ${1 + Math.floor((45 + v) / 60)}:${pad2((45 + v) % 60)}$${45 + v > 60 ? ' (yelkovan 12\'yi geçti, saat bir arttı)' : 45 + v === 60 ? ' (yelkovan 12\'de, saat bir arttı)' : ''}`,
      },
    },
    {
      k: 'quiz',
      text: '3 hafta kaç gündür?',
      viz: { t: 'array', rows: 3, cols: 7, hideCount: true },
      options: ['$10$', '$21$', '$30$', '$24$'],
      answer: 1,
      why: '1 hafta 7 gündür. $3 \\times 7 = 21$ gün. 24 bir günün saat sayısıdır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 3000 dolayı',
      who: 'Sümerler ve Babilliler, Mezopotamya',
      text: 'Sümerler ve Babilliler 60\'ar 60\'ar sayardı. 60, 2, 3, 4, 5 ve 6\'ya kalansız bölünür. Paylaştırmak kolaydı.\n\nSaatin 60 dakika, dakikanın 60 saniye olması bu sistemden kalmıştır.',
      viz: {
        t: 'table',
        head: ['60 dakikayı böl', 'Her parça'],
        rows: [
          ['$60 \\div 2$', '$30$ dk'],
          ['$60 \\div 3$', '$20$ dk'],
          ['$60 \\div 4$', '$15$ dk'],
          ['$60 \\div 5$', '$12$ dk'],
          ['$60 \\div 6$', '$10$ dk'],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Okul zili, ders programı, maç süresi, tren tarifesi: hepsi saatle yazılır. Telefonda hem ibreli hem rakamlı saat görürsün. İkisi aynı zamanı gösterir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Akrep saati, yelkovan dakikayı gösterir.\n- 1 saat = 60 dk. Çeyrek = 15 dk, yarım = 30 dk.\n- 1 hafta = 7 gün, 1 yıl = 12 ay.\n\nKarıştırma: dakikalar 60\'a kadar sayılır, 100\'e kadar değil.',
    },
  ],
  gens: [
    // read the clock
    (r, lv) => {
      const h = r.int(1, 12);
      const m = lv === 1 ? r.pick([0, 30]) : lv === 2 ? r.pick([0, 15, 30, 45]) : r.int(1, 11) * 5;
      const fmt = (hh: number, mm: number) => `$${hh}:${pad2(mm)}$`;
      const right = fmt(h, m);
      const swapH = m === 0 ? 12 : m / 5;
      const cand = [fmt(swapH, h * 5 === 60 ? 0 : h * 5 % 60), fmt(h === 12 ? 1 : h + 1, m), fmt(h, (60 - m) % 60), fmt(h, m + 5 >= 60 ? 0 : m + 5), fmt(h === 1 ? 12 : h - 1, m)];
      const wrong = [...new Set(cand)].filter((x) => x !== right);
      return mcq({
        text: 'Saat kaçtır?',
        viz: { t: 'clock', h, m },
        right,
        wrong: wrong.slice(0, 4),
        sol: [`Kısa ibre saati gösterir: $${h}$.`, `Uzun ibre ${m / 5 || 12} sayısında: $${m}$ dakika.`, `Saat $${h}:${pad2(m)}$.`],
      });
    },
    // a duration in minutes
    (r, lv) => {
      const who = r.pick(['Ali', 'Ece', 'Can', 'Elif']);
      const h = r.int(1, 8);
      if (lv === 1) {
        const hours = r.int(2, 5);
        return numQ({ text: `${who} çalışmaya başladı. Başlama saati $${h}:00$, bitiş saati $${h + hours}:00$. Kaç saat çalıştı?`, ans: hours, wrong: [h + hours, hours * 60, hours + 1], unit: 'saat', sol: [`$${h + hours} - ${h} = ${hours}$`, `${hours} saat çalıştı.`] });
      }
      if (lv === 2) {
        const m1 = r.int(1, 5) * 5;
        const m2 = m1 + r.int(2, 8) * 5;
        return numQ({ text: `Film başladı: $${h}:${pad2(m1)}$. Film bitti: $${h}:${pad2(m2)}$. Film kaç dakika sürdü?`, ans: m2 - m1, wrong: [m2 + m1, m2, m2 - m1 + 5], unit: 'dk', sol: [`Saat aynı. Dakikaları çıkar: $${m2} - ${m1} = ${m2 - m1}$`, `Film $${m2 - m1}$ dakika sürdü.`] });
      }
      const m1 = r.int(3, 11) * 5;
      const m2 = r.int(1, m1 / 5 - 1) * 5;
      const hours = r.int(1, 2);
      const total = (60 - m1) + m2 + (hours - 1) * 60;
      const sol = [`$${h}:${pad2(m1)}$'ten $${h + 1}:00$'a: $${60 - m1}$ dakika.`];
      if (hours === 2) sol.push(`$${h + 1}:00$'dan $${h + 2}:00$'a: $60$ dakika.`);
      sol.push(`$${h + hours}:00$'dan $${h + hours}:${pad2(m2)}$'ye: $${m2}$ dakika.`, `Toplam: $${total}$ dakika.`);
      return numQ({ text: `Ders başladı: $${h}:${pad2(m1)}$. Ders bitti: $${h + hours}:${pad2(m2)}$. Ders kaç dakika sürdü?`, ans: total, wrong: [hours * 60 + m1 - m2, hours * 60 + m1 + m2, total + 10, hours * 60 - m1], unit: 'dk', sol });
    },
    // converting time units
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(2, 6);
        const opts = [
          { t: `${n} hafta kaç gündür?`, a: n * 7, w: [n + 7, n * 10, n * 24], u: 'gün', s: ['1 hafta 7 gündür.', `$${n} \\times 7 = ${n * 7}$`] },
          { t: `${n} saat kaç dakikadır?`, a: n * 60, w: [n * 100, n + 60, n * 30], u: 'dk', s: ['1 saat 60 dakikadır.', `$${n} \\times 60 = ${n * 60}$`] },
          { t: `${n} yıl kaç aydır?`, a: n * 12, w: [n * 10, n + 12, n * 7], u: 'ay', s: ['1 yıl 12 aydır.', `$${n} \\times 12 = ${n * 12}$`] },
        ];
        const o = r.pick(opts);
        return numQ({ text: o.t, ans: o.a, wrong: o.w, unit: o.u, sol: o.s });
      }
      if (lv === 2) {
        const n = r.int(2, 5);
        const o = r.pick([
          { t: `${n} gün kaç saattir?`, a: n * 24, w: [n * 12, n * 60, n + 24], u: 'saat', s: ['1 gün 24 saattir.', `$${n} \\times 24 = ${n * 24}$`] },
          { t: `${n} saat ve yarım saat kaç dakikadır?`, a: n * 60 + 30, w: [n * 60 + 15, n * 100 + 30, n + 30], u: 'dk', s: [`$${n}$ saat $= ${n * 60}$ dakika. Yarım saat $= 30$ dakika.`, `$${n * 60} + 30 = ${n * 60 + 30}$`] },
          { t: `${n} hafta ve ${n} gün kaç gündür?`, a: n * 7 + n, w: [n * 7, n * 10, n * 7 + 7], u: 'gün', s: [`$${n}$ hafta $= ${n * 7}$ gün.`, `$${n * 7} + ${n} = ${n * 8}$`] },
        ]);
        return numQ({ text: o.t, ans: o.a, wrong: o.w, unit: o.u, sol: o.s });
      }
      const h = r.int(1, 4);
      const m = r.pick([15, 30, 45]);
      return numQ({ text: `$${h}$ saat $${m}$ dakika kaç dakikadır?`, ans: h * 60 + m, wrong: [h + m, h * 100 + m, h * 60 + m / 5, (h + 1) * 60], unit: 'dk', sol: [`$${h}$ saat $= ${h * 60}$ dakika`, `$${h * 60} + ${m} = ${h * 60 + m}$`] });
    },
  ],
};

// ---------------------------------------------------------------- Para
const para: Lesson = {
  id: 'ilk-para',
  goal: 'TL ve kuruşla hesap yapabilir, toplam tutarı ve para üstünü bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Markette simit 3 TL, su 2 TL 50 kuruş. Kasada ne kadar ödeyeceksin? Para üstü ne kadar olacak?\n\nParayı bilmek, alışverişte doğru hesap yapmanı sağlar.',
      viz: { t: 'table', head: ['Ürün', 'Fiyat'], rows: [['simit', '3 TL'], ['su', '2 TL 50 kuruş'], ['**Toplam**', '?']] },
    },
    {
      k: 'explain',
      text: 'Türkiye\'nin parası **Türk lirasıdır**: kısaca **TL**. Liranın küçük parçasına **kuruş** denir.\n\n1 TL, 100 kuruştur. Yarım lira 50 kuruş, çeyrek lira 25 kuruştur.',
      viz: {
        t: 'table',
        head: ['Para', 'Kuruş'],
        rows: [
          ['1 TL', '100'],
          ['yarım TL', '50'],
          ['çeyrek TL', '25'],
        ],
      },
      rule: '1 TL = 100 kuruştur. 50 kuruş yarım TL, 25 kuruş çeyrek TL\'dir.',
    },
    {
      k: 'quiz',
      text: '3 TL kaç kuruştur?',
      options: ['$30$', '$300$', '$103$', '$3000$'],
      answer: 1,
      why: '1 TL 100 kuruştur. $3 \\times 100 = 300$ kuruş.',
    },
    {
      k: 'explain',
      text: '2 TL 50 kuruş şöyle yazılır: $2{,}50$ TL.\n\nVirgülün **soluna** liralar, **sağına** kuruşlar yazılır. Kuruş her zaman iki rakamla yazılır.\n\n$$2 \\text{ TL } 50 \\text{ kuruş} = 2{,}50 \\text{ TL}$$\n\nTahtada büyük kare 100 kuruş (1 TL), çubuk 10 kuruştur.',
      viz: {
        t: 'dyn',
        param: { label: 'Kuruş', min: 25, max: 450, step: 25, value: 250 },
        view: (v) => ({ t: 'blocks', n: v }),
        caption: (v) => `$${v}$ kuruş $= ${Math.floor(v / 100)}$ TL $${v % 100}$ kuruş $=$ ${moneyTex(v / 100)} TL`,
      },
      rule: 'Virgülün solunda lira, sağında kuruş yazılır: 2 TL 50 kuruş = 2,50 TL.',
    },
    {
      k: 'input',
      text: '$3{,}25$ TL kaç kuruştur?',
      viz: { t: 'table', head: ['Virgülün solu', 'Virgülün sağı'], rows: [['$3$ (lira)', '$25$ (kuruş)']] },
      answer: 325,
      unit: 'kuruş',
      hints: ['Önce liraya bak: 3 TL kaç kuruştur?', '3 TL 300 kuruş. Üstüne 25 kuruşu ekle.'],
      solution: '3 TL $= 300$ kuruş. $300 + 25 = 325$ kuruş.',
    },
    {
      k: 'example',
      text: 'Simit 3 TL, su 2,50 TL. Toplam kaç TL ödersin?',
      viz: { t: 'numline', min: 0, max: 6, step: 0.5, labelEvery: 2, jumps: [{ from: 0, to: 3, label: 'simit 3', tone: 'acc' }, { from: 3, to: 5.5, label: 'su 2,50', tone: 'info' }], marks: [{ x: 5.5, label: '5,50', tone: 'ok' }] },
      lines: ['Liraları topla: $3 + 2 = 5$ TL', 'Kuruşlar: yalnız suyun $50$ kuruşu var.', 'Toplam: $5$ TL ve $50$ kuruş.', '$5{,}50$ TL ödersin.'],
    },
    {
      k: 'explain',
      text: '**Para üstü**, verdiğin paradan ödediğin tutarı çıkarınca kalan paradır.\n\n20 TL verdin, tutar 13 TL. Tutardan 20\'ye kadar say: 13\'ten 20\'ye 7 gider.',
      viz: {
        t: 'dyn',
        param: { label: 'Sayılan TL', min: 0, max: 7, value: 7 },
        play: true,
        view: (v) => ({ t: 'numline', min: 13, max: 20, marks: [{ x: 13, tone: 'info' }, { x: 20, tone: 'ok' }], jumps: Array.from({ length: v }, (_, i) => ({ from: 13 + i, to: 14 + i, tone: 'acc' as const })) }),
        caption: (v) => (v === 7 ? `$13$'ten $20$'ye $7$ adım saydın. Para üstü $7$ TL.` : `$13$'ten $${v}$ adım saydın: $${13 + v}$ TL'ye geldin.`),
      },
      rule: 'Para üstü = verilen para - ödenecek tutar.',
    },
    {
      k: 'input',
      text: 'Ece 50 TL verdi. Tutar 35 TL. Para üstü kaç TL?',
      viz: { t: 'numline', min: 30, max: 50, labelEvery: 5, marks: [{ x: 35, tone: 'info' }, { x: 50, tone: 'ok' }], jumps: [{ from: 35, to: 50, label: '? TL', tone: 'warn' }] },
      answer: 15,
      unit: 'TL',
      hints: ['Verilen paradan tutarı çıkar.'],
      solution: 'Para üstü $= 50 - 35 = 15$ TL.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$2{,}5$ TL ile $2{,}05$ TL aynı değildir. Kuruşu iki rakamla yaz.\n\n$2{,}50$ TL: 2 TL ve 50 kuruş. $2{,}05$ TL: 2 TL ve yalnız 5 kuruş.',
      viz: { t: 'chart', kind: 'bar', unit: 'kuruş', data: [{ label: '2,50 TL', value: 250, tone: 'acc' }, { label: '2,05 TL', value: 205, tone: 'info' }] },
    },
    {
      k: 'quiz',
      text: '$4{,}05$ TL kaç kuruştur?',
      options: ['$450$', '$45$', '$405$', '$4005$'],
      answer: 2,
      why: '4 TL $= 400$ kuruş. Üstüne 5 kuruş: $405$. 450, kuruşu $50$ sanmaktan çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1585',
      who: 'Simon Stevin, Hollanda',
      text: 'Stevin, "Onda" adlı küçük kitabında ondalık kesirleri tüccarlara ve ölçümcülere anlattı. Paranın ve ölçülerin de onluk olmasını önerdi.\n\nVirgüllü yazım, bu fikrin devamıdır.',
      viz: { t: 'table', head: ['Büyük birim', 'Küçük birim'], rows: [['1 TL', '100 kuruş'], ['1 m', '100 cm'], ['1 kg', '1000 g']] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Para her gün kullanılır: market fişi, otobüs bileti, kantin, harçlık. Fişteki "5,50" yazısı 5 TL 50 kuruş demektir. Kasada para üstünü kontrol edebilirsin.',
      viz: { t: 'table', head: ['Fiş', 'TL'], rows: [['simit', '3,00'], ['su', '2,50'], ['**Toplam**', '**5,50**'], ['Verilen', '10,00'], ['Para üstü', '4,50']] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- 1 TL = 100 kuruş.\n- 2 TL 50 kuruş = $2{,}50$ TL.\n- Para üstü = verilen - tutar.\n\nKarıştırma: $2{,}50$ ile $2{,}05$ farklıdır.',
      viz: { t: 'table', head: ['Söylenişi', 'Yazılışı'], rows: [['2 TL 50 kuruş', '2,50 TL'], ['2 TL 5 kuruş', '2,05 TL'], ['250 kuruş', '2,50 TL']] },
    },
  ],
  gens: [
    // TL and kuruş
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(2, 9);
        return numQ({ text: `${n} TL kaç kuruştur?`, ans: n * 100, wrong: [n * 10, n * 1000, n + 100], unit: 'kuruş', sol: ['1 TL 100 kuruştur.', `$${n} \\times 100 = ${n * 100}$`] });
      }
      if (lv === 2) {
        const n = r.int(1, 9);
        const k = r.pick([5, 25, 50, 75]);
        const text = `${n},${pad2(k)} TL kaç kuruştur?`;
        return numQ({ text, ans: n * 100 + k, wrong: [n * 10 + k, n + k, n * 100 + k * 10, n * 100 + (k < 10 ? k * 10 : k / 5)], unit: 'kuruş', sol: [`${n} TL $= ${n * 100}$ kuruş`, `$${n * 100} + ${k} = ${n * 100 + k}$`] });
      }
      const n = r.int(1, 9);
      const k = r.pick([5, 15, 25, 45, 75, 85]);
      const cents = n * 100 + k;
      return numQ({ text: `${cents} kuruş kaç TL'dir?`, ans: cents / 100, wrong: [cents / 10, cents, n + k / 10, n * 10 + k / 10], unit: 'TL', fmt: moneyTex, sol: [`${cents} kuruş $= ${n}$ TL ve $${k}$ kuruş`, `Virgülün sağına kuruşu iki rakamla yaz: $${n}{,}${pad2(k)}$ TL`] });
    },
    // total price
    (r, lv) => {
      const names = r.shuffle(['simit', 'su', 'defter', 'silgi', 'kalem', 'ekmek', 'süt']);
      const price = (): number => (lv === 1 ? r.int(1, 9) * 100 : lv === 2 ? r.int(1, 9) * 100 + 50 * r.int(0, 1) : r.int(1, 9) * 100 + r.pick([25, 50, 75]));
      const count = lv === 3 ? 3 : 2;
      const prices = Array.from({ length: count }, price);
      const total = prices.reduce((a, b) => a + b, 0);
      const list = prices.map((p, i) => `${names[i]} ${money(p)}`).join(', ');
      const wrongPrices = [total - prices[0], total + 50, total + 100, total - 100];
      return numQ({ text: `Bir markette ${list}. Hepsinin toplam tutarı kaç TL'dir?`, ans: total / 100, wrong: wrongPrices.map((x) => x / 100), unit: 'TL', fmt: moneyTex, sol: [`Fiyatları kuruşa çevirip topla: ${prices.join(' + ')} = ${total} kuruş`, `${total} kuruş = ${money(total)}`] });
    },
    // change
    (r, lv) => {
      const given = r.pick([10, 20, 50, 100]) * 100;
      const maxPrice = given - 100;
      let price = 0;
      if (lv === 1) price = r.int(1, Math.floor(maxPrice / 100)) * 100;
      else if (lv === 2) price = r.int(1, Math.floor(maxPrice / 100) - 1) * 100 + 50;
      else price = r.int(1, Math.floor(maxPrice / 100) - 1) * 100 + r.pick([25, 75, 50]);
      const change = given - price;
      const what = lv === 3 ? 'Ali bir defter aldı' : 'Ece bir kitap aldı';
      return numQ({ text: `${what}: ${money(price)}. ${money(given)} verdi. Para üstü kaç TL'dir?`, ans: change / 100, wrong: [(given + price) / 100, (given - price + 100) / 100, price / 100, (given - price - 50) / 100], unit: 'TL', fmt: moneyTex, sol: [`Verilen: ${given} kuruş. Tutar: ${price} kuruş.`, `${given} - ${price} = ${change} kuruş`, `Para üstü ${money(change)}.`] });
    },
  ],
};

// ---------------------------------------------------------------- Tartma ve sıvı ölçme
const tartma: Lesson = {
  id: 'ilk-tartma-sivi',
  goal: 'Gram, kilogram, ton, mililitre ve litre arasında birim çevirebilir, ölçüyü tahmin edebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Markette bir kilo şeker alırsın, bir litre süt alırsın.\n\n"Bir kilo" ağırlığı, "bir litre" ise bir kaba sığan sıvı miktarını söyler. İkisini ölçmek için ayrı birimler gerekir.',
      viz: { t: 'balance', left: 'şeker', right: '1 kg', tilt: 0 },
    },
    {
      k: 'explain',
      text: 'Ağırlık için **gram** (g) ve **kilogram** (kg) kullanılır. 1 kg, 1000 g\'dır. Sürgüyü oynat.\n\nÇok ağır şeyler için **ton** kullanılır. 1 ton, 1000 kg\'dır. Bir ataş yaklaşık 1 g gelir.',
      viz: {
        t: 'dyn',
        param: { label: 'Sağ kefedeki gram', min: 0, max: 1500, step: 100, value: 1000, unit: 'g' },
        play: true,
        view: (v) => ({ t: 'balance', left: '1 kg', right: `${v} g`, tilt: v < 1000 ? -1 : v === 1000 ? 0 : 1 }),
        caption: (v) => (v < 1000 ? `$${v}$ g, 1 kg'dan hafif: sol kefe aşağıda.` : v === 1000 ? 'Terazi dengede: 1 kg $= 1000$ g.' : `$${v}$ g, 1 kg'dan ağır: sağ kefe aşağıda.`),
      },
      rule: '1 kg = 1000 g ve 1 ton = 1000 kg.',
    },
    {
      k: 'quiz',
      text: 'Bir otobüsün ağırlığı hangi birimle söylenir?',
      options: ['gram', 'ton', 'mililitre', 'santimetre'],
      answer: 1,
      why: 'Otobüs çok ağırdır: birkaç ton gelir. Gram çok küçük bir birimdir. Mililitre sıvı, santimetre uzunluk birimidir.',
    },
    {
      k: 'explain',
      text: 'Sıvılar **litre** (L) ve **mililitre** (mL) ile ölçülür. 1 L, 1000 mL\'dir.\n\nÇay kaşığı yaklaşık 5 mL alır. Süt kutusu 1 L alır. Sürgüyü oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Litre', min: 0.5, max: 5, step: 0.5, value: 2, unit: 'L' },
        play: true,
        view: (v) => ({ t: 'grid', w: 3, h: 5, rects: [{ x: 0, y: 0, w: 3, h: v, tone: 'info', label: `${v * 1000} mL` }], note: 'Bir sıra 1 L' }),
        caption: (v) => `$${String(v).replace('.', '{,}')}$ L $= ${String(v).replace('.', '{,}')} \\times 1000 = ${v * 1000}$ mL`,
      },
      rule: '1 L = 1000 mL.',
    },
    {
      k: 'input',
      text: '3 kg kaç gramdır?',
      viz: { t: 'balance', left: '3 kg', right: '? g', tilt: 0 },
      answer: 3000,
      unit: 'g',
      hints: ['1 kg kaç gramdır?', 'Üç tane 1000 g eder.'],
      solution: '1 kg $= 1000$ g. $3 \\times 1000 = 3000$ g.',
    },
    {
      k: 'example',
      text: '4500 g kaç kilogram ve kaç gramdır?',
      viz: { t: 'numline', min: 0, max: 5000, step: 500, labelEvery: 2, jumps: [{ from: 0, to: 4000, label: '4 kg', tone: 'acc' }, { from: 4000, to: 4500, label: '500 g', tone: 'info' }], marks: [{ x: 4500, tone: 'ok' }] },
      lines: ['1 kg $= 1000$ g. $4500$ içinde kaç tane $1000$ var?', '$4 \\times 1000 = 4000$. Kalan: $4500 - 4000 = 500$', '$4500$ g $= 4$ kg $500$ g.'],
    },
    {
      k: 'explain',
      text: 'Hesap yapmadan **tahmin** de edebilirsin. Bildiğin bir nesneyle kıyasla.\n\nBir elma yaklaşık 200 g gelir. Bir su bardağı yaklaşık 200 mL alır. Bir su şişesi genellikle 500 mL alır.',
      viz: { t: 'balance', left: '1 elma', right: '200 g', tilt: 0 },
    },
    {
      k: 'quiz',
      text: 'Bir su bardağına yaklaşık ne kadar su sığar?',
      options: ['$2$ mL', '$20$ L', '$200$ mL', '$2$ L'],
      answer: 2,
      why: 'Bardak, çay kaşığından (5 mL) çok büyük, süt kutusundan (1 L) küçüktür. Yaklaşık 200 mL alır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Toplarken ve çıkarırken birimleri **aynı yap**. $2$ kg ile $500$ g\'ı doğrudan toplama.\n\n$2$ kg $= 2000$ g. $2000 + 500 = 2500$ g.',
      viz: { t: 'numline', min: 0, max: 3000, step: 500, labelEvery: 1, jumps: [{ from: 0, to: 2000, label: '2 kg = 2000 g', tone: 'acc' }, { from: 2000, to: 2500, label: '500 g', tone: 'info' }], marks: [{ x: 2500, tone: 'ok' }] },
    },
    {
      k: 'input',
      text: 'Sepette 2 kg elma ve 500 g şeker var. Toplam kaç gram?',
      viz: { t: 'table', head: ['Elma', 'Şeker', 'Toplam'], rows: [['2 kg', '500 g', '? g']] },
      answer: 2500,
      unit: 'g',
      hints: ['Önce 2 kg\'ı grama çevir.'],
      solution: '$2$ kg $= 2000$ g. $2000 + 500 = 2500$ g.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1795 – 1799',
      who: 'Fransa',
      text: 'Fransa\'da metrik sistem kurulurken ağırlık ve sıvı için de ortak birimler seçildi. Gram ve litre de bu sisteme girdi.\n\nBirimler onar onar büyür. Bu yüzden çevirme kolaydır.',
      viz: { t: 'table', head: ['Ön ek', 'Örnek'], rows: [['kilo: 1000 katı', '1 kg = 1000 g'], ['mili: 1000\'de biri', '1000 mL = 1 L']] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Paketlerin üstünde "500 g", "1 kg", şişede "330 mL", "1,5 L" yazar. Kamyonlar ton ile, ilaç kaşığı mL ile ölçülür. Mutfakta tarif de gram ve litre ile yazılır.',
      viz: { t: 'table', head: ['Nerede?', 'Ne yazar?'], rows: [['un paketi', '500 g, 1 kg'], ['su şişesi', '330 mL, 1,5 L'], ['ilaç kaşığı', 'mL'], ['kamyon', 'ton']] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- 1 kg = 1000 g, 1 ton = 1000 kg.\n- 1 L = 1000 mL.\n- Toplarken birimleri aynı yap.\n\nKarıştırma: **gram** ağırlık, **mililitre** sıvı ölçüsüdür.',
      viz: { t: 'table', head: ['Ağırlık', 'Sıvı'], rows: [['1 kg = 1000 g', '1 L = 1000 mL'], ['1 ton = 1000 kg', '']] },
    },
  ],
  gens: [
    // converting between units
    (r, lv) => {
      const kg = r.bool();
      const big = kg ? 'kg' : 'L';
      const small = kg ? 'g' : 'mL';
      const bigName = kg ? 'kilogram' : 'litre';
      const smallName = kg ? 'gram' : 'mililitre';
      const bigIs = kg ? 'kilogramdır' : 'litredir';
      const smallIs = kg ? 'gramdır' : 'mililitredir';
      if (lv === 1) {
        const n = r.int(2, 9);
        return numQ({ text: `${n} ${bigName} kaç ${smallIs}?`, ans: n * 1000, wrong: [n * 100, n * 10, n + 1000], unit: small, sol: [`1 ${big} $= 1000$ ${small}.`, `$${n} \\times 1000 = ${n * 1000}$`] });
      }
      if (lv === 2) {
        const n = r.int(2, 9);
        return numQ({ text: `${n * 1000} ${smallName} kaç ${bigIs}?`, ans: n, wrong: [n * 10, n * 100, n * 1000 - 1000], unit: big, sol: [`1 ${big} $= 1000$ ${small}.`, `$${n * 1000} \\div 1000 = ${n}$`] });
      }
      const n = r.int(1, 6);
      const m = r.pick([100, 200, 250, 500, 750]);
      return numQ({ text: `${n} ${bigName} ${m} ${smallName} kaç ${smallName} eder?`, ans: n * 1000 + m, wrong: [n + m, n * 100 + m, n * 1000 + m / 10, n * 1000 + m * 10], unit: small, sol: [`${n} ${big} $= ${n * 1000}$ ${small}`, `$${n * 1000} + ${m} = ${n * 1000 + m}$`] });
    },
    // problems with weights and liquids
    (r, lv) => {
      const who = r.pick(['Ali', 'Ece', 'Can', 'Elif']);
      if (lv === 1) {
        const a = r.int(2, 9) * 100;
        const b = r.int(1, 8) * 100;
        return numQ({ text: `${who} sepete $${a}$ g elma ve $${b}$ g şeker koydu. Sepetteki toplam ağırlık kaç gramdır?`, ans: a + b, wrong: [a - b, a + b + 100, a + b - 100, a + b + 1000], unit: 'g', sol: [`$${a} + ${b} = ${a + b}$`, `Toplam $${a + b}$ g.`] });
      }
      if (lv === 2) {
        const l = r.int(2, 5);
        const drunk = r.pick([250, 500, 750]);
        return numQ({ text: `Bir şişede $${l}$ L su var. ${who} $${drunk}$ mL içti. Şişede kaç mL su kaldı?`, ans: l * 1000 - drunk, wrong: [l - drunk, l * 1000 + drunk, drunk, l * 100 - drunk], unit: 'mL', sol: [`$${l}$ L $= ${l * 1000}$ mL`, `$${l * 1000} - ${drunk} = ${l * 1000 - drunk}$`, `Kalan $${l * 1000 - drunk}$ mL.`] });
      }
      const kg = r.int(2, 4);
      const g = r.pick([250, 500, 750]);
      const n = r.int(2, 4);
      return numQ({ text: `${who} her biri $${kg}$ kg $${g}$ g gelen $${n}$ torba un aldı. Toplam kaç gram un aldı?`, ans: (kg * 1000 + g) * n, wrong: [kg * 1000 + g, (kg + g) * n, (kg * 100 + g) * n, kg * 1000 * n + g], unit: 'g', sol: [`Bir torba: $${kg}$ kg $${g}$ g $= ${kg * 1000 + g}$ g`, `$${kg * 1000 + g} \\times ${n} = ${(kg * 1000 + g) * n}$`, `Toplam $${(kg * 1000 + g) * n}$ g.`] });
    },
    // estimation
    (r, lv) => {
      const items: { t: string; right: string; wrong: string[] }[] = [
        { t: 'Bir ataşın ağırlığı yaklaşık kaçtır?', right: '$1$ g', wrong: ['$1$ kg', '$100$ g', '$1$ ton', '$10$ kg'] },
        { t: 'Bir elmanın ağırlığı yaklaşık kaçtır?', right: '$200$ g', wrong: ['$2$ g', '$20$ kg', '$2$ ton', '$2$ kg'] },
        { t: 'Bir otobüsün ağırlığı yaklaşık kaçtır?', right: '$10$ ton', wrong: ['$10$ g', '$10$ kg', '$100$ g', '$1$ kg'] },
        { t: 'Bir çay kaşığına yaklaşık ne kadar sıvı sığar?', right: '$5$ mL', wrong: ['$5$ L', '$500$ mL', '$50$ L', '$1$ L'] },
        { t: 'Bir süt kutusuna yaklaşık ne kadar süt sığar?', right: '$1$ L', wrong: ['$1$ mL', '$10$ mL', '$100$ L', '$10$ L'] },
        { t: 'Bir su bardağına yaklaşık ne kadar su sığar?', right: '$200$ mL', wrong: ['$2$ mL', '$20$ L', '$2000$ L', '$20$ mL'] },
        { t: 'Bir okul çantasının ağırlığı yaklaşık kaçtır?', right: '$3$ kg', wrong: ['$3$ g', '$3$ ton', '$300$ kg', '$30$ g'] },
        { t: 'Bir kova suyun miktarı yaklaşık kaçtır?', right: '$10$ L', wrong: ['$10$ mL', '$1000$ L', '$100$ mL', '$1$ mL'] },
      ];
      const pool = lv === 1 ? items.slice(0, 5) : items;
      const it = r.pick(pool);
      return mcq({ text: it.t, right: it.right, wrong: it.wrong, sol: [`Bildiğin bir nesneyle kıyasla: ${it.right.replace(/\$/g, '')} makul bir ölçüdür.`, 'Diğer şıklar ya çok küçük ya da çok büyüktür.'] });
    },
  ],
};

// ---------------------------------------------------------------- Çevre
/** a walk of v metres around a 6 m × 2 m garden, starting at the bottom-left corner */
const walkAround = (v: number): Geo => {
  const corners: [number, number][] = [[0, 0], [6, 0], [6, 2], [0, 2], [0, 0]];
  const names = ['A', 'B', 'C', 'D', 'A'];
  const segs: Geo['segs'] = [{ s: 'AB', label: '6 m', tone: 'dim' }, { s: 'BC', label: '2 m', tone: 'dim' }, { s: 'CD', label: '6 m', tone: 'dim' }, { s: 'DA', label: '2 m', tone: 'dim' }];
  let left = v;
  let P: [number, number] = [0, 0];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [corners[i], corners[i + 1]];
    const len = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
    if (left >= len) {
      segs.push({ s: names[i] + names[i + 1], tone: 'acc' });
      left -= len;
      P = b;
    } else {
      if (left > 0) {
        P = [a[0] + ((b[0] - a[0]) * left) / len, a[1] + ((b[1] - a[1]) * left) / len];
        segs.push({ s: names[i] + 'P', tone: 'acc' });
      } else P = a;
      break;
    }
  }
  return { t: 'geo', pts: { A: [0, 0], B: [6, 0], C: [6, 2], D: [0, 2], P }, hide: ['A', 'B', 'C', 'D'], ptTone: { P: 'acc' }, noName: ['P'], segs };
};

const cevre: Lesson = {
  id: 'ilk-cevre',
  goal: 'Üçgen, kare ve dikdörtgenin çevresini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bahçeni çitle çevireceksin. Kaç metre çit almalısın?\n\nBahçenin kenarlarını bir tur dolaşırsın. Yürüdüğün yol, almanız gereken çit uzunluğudur.',
      viz: {
        t: 'dyn',
        param: { label: 'Yürünen yol', min: 0, max: 16, value: 16, unit: 'm' },
        play: true,
        view: walkAround,
        caption: (v) => (v === 16 ? 'Bir tur bitti: $6 + 2 + 6 + 2 = 16$ m çit gerekir.' : `Köşeden başladın, $${v}$ m yürüdün.`),
      },
    },
    {
      k: 'explain',
      text: 'Bir şeklin kenarlarının uzunlukları toplamına **çevre** denir.\n\nKenarları teker teker topla: $3 + 4 + 5 = 12$ cm.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [0, 3] },
        polys: ['ABC'],
        segs: [{ s: 'AB', label: '4 cm' }, { s: 'AC', label: '3 cm' }, { s: 'BC', label: '5 cm' }],
        rights: ['BAC'],
      },
      rule: 'Çevre, şeklin bütün kenar uzunluklarının toplamıdır.',
    },
    {
      k: 'quiz',
      text: 'Kenarları $6$ cm, $7$ cm ve $9$ cm olan üçgenin çevresi kaç santimetredir?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [9, 0], C: [3.78, 4.66] }, hide: ['A', 'B', 'C'], polys: ['ABC'], segs: [{ s: 'AB', label: '9 cm' }, { s: 'AC', label: '6 cm' }, { s: 'BC', label: '7 cm' }] },
      options: ['$22$', '$13$', '$42$', '$16$'],
      answer: 0,
      why: 'Üç kenarı topla: $6 + 7 + 9 = 22$ cm. 42 çarpmaktan, 13 ve 16 iki kenarı toplamaktan çıkar.',
    },
    {
      k: 'explain',
      text: '**Kare**nin dört kenarı eşittir. Bir kenarına $a$ dersek çevre $a + a + a + a$ olur.\n\nBu, dört kez $a$ demektir: $4 \\times a$.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [3, 0], C: [3, 3], D: [0, 3] },
        polys: ['ABCD'],
        segs: [{ s: 'AB', tick: 1, label: 'a' }, { s: 'BC', tick: 1 }, { s: 'CD', tick: 1 }, { s: 'DA', tick: 1 }],
      },
      rule: 'Karenin çevresi: 4 × kenar.',
    },
    {
      k: 'input',
      text: 'Kenarı 6 cm olan karenin çevresi kaç santimetredir?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [3, 0], C: [3, 3], D: [0, 3] }, hide: ['A', 'B', 'C', 'D'], polys: ['ABCD'], segs: [{ s: 'AB', tick: 1, label: '6 cm' }, { s: 'BC', tick: 1 }, { s: 'CD', tick: 1 }, { s: 'DA', tick: 1 }] },
      answer: 24,
      unit: 'cm',
      hints: ['Karenin kaç kenarı var ve hepsi eşit mi?', '$4 \\times 6$ işlemini yap.'],
      solution: 'Dört kenar eşit: $4 \\times 6 = 24$ cm.',
    },
    {
      k: 'explain',
      text: '**Dikdörtgen**de karşılıklı kenarlar eşittir. Bir uzun kenar $a$, bir kısa kenar $b$ olsun.\n\nÇevre $a + b + a + b$ olur. Kısaca: $2 \\times (a + b)$. Sürgüyü oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Uzun kenar', min: 3, max: 9, value: 5, unit: 'cm' },
        view: (v) => ({
          t: 'geo',
          pts: { A: [0, 0], B: [v, 0], C: [v, 3], D: [0, 3] },
          polys: ['ABCD'],
          segs: [{ s: 'AB', label: `${v} cm`, tick: 1 }, { s: 'BC', label: '3 cm', tick: 2 }, { s: 'CD', tick: 1 }, { s: 'DA', tick: 2 }],
        }),
        caption: (v) => `$2 \\times (${v} + 3) = 2 \\times ${v + 3} = ${2 * (v + 3)}$ cm`,
      },
      rule: 'Dikdörtgenin çevresi: 2 × (uzun kenar + kısa kenar).',
    },
    {
      k: 'example',
      text: 'Kenarları 8 cm ve 5 cm olan dikdörtgenin çevresini bul.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [8, 0], C: [8, 5], D: [0, 5] },
        polys: ['ABCD'],
        segs: [{ s: 'AB', label: '8 cm' }, { s: 'BC', label: '5 cm' }],
      },
      lines: ['Kenarları topla: $8 + 5 = 13$', 'Karşılıklı kenarlar eşit, o yüzden 2 ile çarp.', '$2 \\times 13 = 26$', 'Çevre $26$ cm.'],
    },
    {
      k: 'input',
      text: 'Kenarları 7 cm ve 4 cm olan dikdörtgenin çevresi kaç santimetredir?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [7, 0], C: [7, 4], D: [0, 4] }, hide: ['A', 'B', 'C', 'D'], polys: ['ABCD'], segs: [{ s: 'AB', label: '7 cm', tick: 1 }, { s: 'BC', label: '4 cm', tick: 2 }, { s: 'CD', tick: 1 }, { s: 'DA', tick: 2 }] },
      answer: 22,
      unit: 'cm',
      hints: ['Önce iki kenarı topla.', '$7 + 4 = 11$. Sonra 2 ile çarp.'],
      solution: '$7 + 4 = 11$. $2 \\times 11 = 22$ cm.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Dikdörtgende yalnız $a + b$ yazıp durma. Bu, kenarların yarısıdır.\n\nBütün çevre için 4 kenar da sayılır: $2 \\times (a + b)$. Çevre bir uzunluktur, birimi cm veya m\'dir.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [5, 0], C: [5, 3], D: [0, 3] }, hide: ['A', 'B', 'C', 'D'], segs: [{ s: 'AB', label: 'a', tone: 'acc' }, { s: 'BC', label: 'b', tone: 'acc' }, { s: 'CD', label: 'a', tone: 'info', dash: true }, { s: 'DA', label: 'b', tone: 'info', dash: true }], texts: [{ at: [2.5, 1.5], s: 'a + b: yarım tur' }] },
    },
    {
      k: 'quiz',
      text: 'Bir bahçe 10 m uzunluğunda ve 6 m genişliğinde. Bahçeyi çitle çevirmek için kaç metre çit gerekir?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [10, 0], C: [10, 6], D: [0, 6] }, hide: ['A', 'B', 'C', 'D'], polys: ['ABCD'], segs: [{ s: 'AB', label: '10 m' }, { s: 'BC', label: '6 m' }] },
      options: ['$16$', '$60$', '$32$', '$26$'],
      answer: 2,
      why: '$2 \\times (10 + 6) = 2 \\times 16 = 32$ m. 16 yarım çevredir, 60 alanı bulmaya çalışmaktan çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 2000 – 1000 dolayı',
      who: 'Mısır',
      text: 'Mısırlı ölçücüler tarla sınırlarını ölçmek için düğümlü ip kullanırdı. İpi tarlanın kenarlarına gererlerdi.\n\nÇevre, kenar uzunluklarını ölçüp toplama fikrinin en eski örneklerindendir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Çevre bahçe çiti, fotoğraf çerçevesi, koşu pisti ve halıya takılacak saçak hesabında kullanılır. Hepsinde şeklin etrafını bir tur dolaşan uzunluk gerekir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Çevre, kenar uzunluklarının toplamıdır.\n- Kare: $4 \\times a$.\n- Dikdörtgen: $2 \\times (a + b)$.\n\nKarıştırma: **çevre** etrafı, **alan** içini ölçer.',
      viz: { t: 'table', head: ['Şekil', 'Çevre'], rows: [['üçgen', '$a + b + c$'], ['kare', '$4 \\times a$'], ['dikdörtgen', '$2 \\times (a + b)$']] },
    },
  ],
  gens: [
    // sum of the sides
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(3, 9);
        const b = r.int(3, 9);
        const c = r.int(3, 9);
        return numQ({ text: `Kenarları $${a}$ cm, $${b}$ cm ve $${c}$ cm olan üçgenin çevresi kaç santimetredir?`, ans: a + b + c, wrong: [a + b, b + c, Math.max(a, b, c) * 3, a + b + c + 2], unit: 'cm', sol: [`Üç kenarı topla: $${a} + ${b} + ${c} = ${a + b + c}$`, `Çevre $${a + b + c}$ cm.`] });
      }
      if (lv === 2) {
        const a = r.int(4, 12);
        const b = r.int(2, a - 1);
        return numQ({ text: `Kenarları $${a}$ cm ve $${b}$ cm olan dikdörtgenin çevresi kaç santimetredir?`, ans: 2 * (a + b), wrong: [a + b, a * b, 2 * a + b, 2 * a * b], unit: 'cm', sol: [`$${a} + ${b} = ${a + b}$`, `$2 \\times ${a + b} = ${2 * (a + b)}$`, `Çevre $${2 * (a + b)}$ cm.`] });
      }
      const a = r.int(3, 9);
      const b = r.int(3, 9);
      const c = r.int(3, 9);
      const d = r.int(3, 9);
      return numQ({ text: `Kenarları sırayla $${a}$ cm, $${b}$ cm, $${c}$ cm ve $${d}$ cm olan dörtgenin çevresi kaç santimetredir?`, ans: a + b + c + d, wrong: [a + b + c, 2 * (a + b), a * b + c * d, a + b + c + d + 4], unit: 'cm', sol: [`Dört kenarı topla: $${a} + ${b} + ${c} + ${d} = ${a + b + c + d}$`, `Çevre $${a + b + c + d}$ cm.`] });
    },
    // the square: the perimeter and the side
    (r, lv) => {
      const a = lv === 1 ? r.int(2, 9) : lv === 2 ? r.int(5, 15) : r.int(8, 25);
      if (lv === 1) {
        return numQ({ text: `Kenarı $${a}$ cm olan karenin çevresi kaç santimetredir?`, viz: { t: 'geo', pts: { A: [0, 0], B: [3, 0], C: [3, 3], D: [0, 3] }, polys: ['ABCD'], segs: [{ s: 'AB', tick: 1, label: `${a} cm` }, { s: 'BC', tick: 1 }, { s: 'CD', tick: 1 }, { s: 'DA', tick: 1 }] }, ans: 4 * a, wrong: [2 * a, a * a, a + 4, 3 * a], unit: 'cm', sol: ['Karenin 4 kenarı eşittir.', `$4 \\times ${a} = ${4 * a}$`, `Çevre $${4 * a}$ cm.`] });
      }
      return numQ({ text: `Çevresi $${4 * a}$ cm olan karenin bir kenarı kaç santimetredir?`, ans: a, wrong: [4 * a - 4, 2 * a, 4 * a * 4, a * a], unit: 'cm', sol: ['Çevre, kenarın 4 katıdır.', `$${4 * a} \\div 4 = ${a}$`, `Bir kenar $${a}$ cm.`] });
    },
    // rectangle problems
    (r, lv) => {
      const who = r.pick(['Ali', 'Ece', 'Can', 'Elif']);
      const a = lv === 1 ? r.int(4, 10) : r.int(8, 20);
      const b = lv === 1 ? r.int(2, a - 1) : r.int(3, a - 2);
      if (lv < 3) {
        return numQ({ text: `${who} dikdörtgen biçimindeki ${a} m uzunluğunda ve ${b} m genişliğindeki bahçesini çitle çevirecek. Kaç metre çit gerekir?`, ans: 2 * (a + b), wrong: [a + b, a * b, 2 * a + b, a + b + a], unit: 'm', sol: [`$${a} + ${b} = ${a + b}$`, `$2 \\times ${a + b} = ${2 * (a + b)}$`, `Gereken çit $${2 * (a + b)}$ m.`] });
      }
      return numQ({ text: `Çevresi $${2 * (a + b)}$ cm olan bir dikdörtgenin uzun kenarı $${a}$ cm'dir. Kısa kenarı kaç santimetredir?`, ans: b, wrong: [2 * (a + b) - a, a + b, 2 * (a + b) - 2 * a - 2, 2 * (a + b) / 2 + a], unit: 'cm', sol: [`Yarım çevre: $${2 * (a + b)} \\div 2 = ${a + b}$`, `Bu, uzun kenar ile kısa kenarın toplamıdır.`, `Kısa kenar: $${a + b} - ${a} = ${b}$ cm.`] });
    },
  ],
};

// ---------------------------------------------------------------- Alan
const alan: Lesson = {
  id: 'ilk-alan',
  goal: 'Bir yüzeyin kapladığı birim kareleri sayabilir, dikdörtgenin alanını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Odanın zeminine fayans döşeyeceksin. Her fayans bir kare. Kaç fayans gerekir?\n\nBunun için zeminin **kapladığı yeri** ölçmek gerekir. Bu, çevreden farklıdır.',
      viz: { t: 'grid', w: 5, h: 3, rects: [{ x: 0, y: 0, w: 5, h: 3, tone: 'info' }] },
    },
    {
      k: 'explain',
      text: 'Bir şeklin kapladığı yere **alan** denir. Alanı birim karelerle sayarız.\n\nBu dikdörtgen 6 birim kare kaplıyor: alanı 6 birim karedir.',
      viz: { t: 'grid', w: 4, h: 3, rects: [{ x: 0, y: 0, w: 3, h: 2, tone: 'ok', label: '6' }] },
      rule: 'Alan, bir şeklin kapladığı birim kare sayısıdır.',
    },
    {
      k: 'quiz',
      text: 'Boyalı dikdörtgen kaç birim kare kaplıyor?',
      viz: { t: 'grid', w: 6, h: 4, rects: [{ x: 0, y: 0, w: 4, h: 3, tone: 'ok' }] },
      options: ['$7$', '$14$', '$12$', '$10$'],
      answer: 2,
      why: '3 sıra var, her sırada 4 kare var: $3 \\times 4 = 12$. 7 kenarları toplamaktan, 14 çevreden çıkar.',
    },
    {
      k: 'explain',
      text: 'Kareleri tek tek saymak uzun sürer. Sıralara bak: her sırada aynı sayıda kare var.\n\n3 sıra, her sırada 4 kare: $3 \\times 4 = 12$. Yani **uzun kenar ile kısa kenarı çarp**.',
      viz: { t: 'array', rows: 3, cols: 4 },
      rule: 'Dikdörtgenin alanı: uzun kenar × kısa kenar.',
    },
    {
      k: 'input',
      text: 'Kenarları 7 ve 5 birim olan dikdörtgenin alanı kaç birim karedir?',
      viz: { t: 'grid', w: 7, h: 5, rects: [{ x: 0, y: 0, w: 7, h: 5, tone: 'info' }] },
      answer: 35,
      hints: ['Kaç sıra var, her sırada kaç kare var?', '$7 \\times 5$ işlemini yap.'],
      solution: '5 sıra, her sırada 7 kare. $7 \\times 5 = 35$ birim kare.',
    },
    {
      k: 'explain',
      text: 'Kenarı 1 cm olan karenin alanı **1 santimetrekare**dir. Kısaca **1 cm²** yazılır. Sürgüyü oynat.\n\nUzunluk cm ile, alan cm² ile yazılır.',
      viz: {
        t: 'dyn',
        param: { label: 'Genişlik', min: 1, max: 8, value: 5, unit: 'cm' },
        play: true,
        view: (v) => ({ t: 'grid', w: 8, h: 4, rects: [{ x: 0, y: 0, w: v, h: 3, tone: 'ok', label: `${3 * v} cm²` }] }),
        caption: (v) => `$${v} \\times 3 = ${3 * v}$ cm²`,
      },
      rule: 'Alan cm² (santimetrekare) ile ölçülür. 1 cm kenarlı karenin alanı 1 cm²\'dir.',
    },
    {
      k: 'example',
      text: 'Kenarları 9 cm ve 4 cm olan dikdörtgenin alanı kaç cm²\'dir?',
      viz: { t: 'grid', w: 9, h: 4, rects: [{ x: 0, y: 0, w: 9, h: 4, tone: 'ok', label: '9 × 4 = 36' }], note: 'Her kare 1 cm²' },
      lines: ['Uzun kenar $9$ cm, kısa kenar $4$ cm.', 'Çarp: $9 \\times 4 = 36$', 'Alan $36$ cm².'],
    },
    {
      k: 'input',
      text: 'Bir dikdörtgenin çevresi 14 cm, kısa kenarı 3 cm. Alanı kaç cm²\'dir?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [4, 0], C: [4, 3], D: [0, 3] }, hide: ['A', 'B', 'C', 'D'], polys: ['ABCD'], segs: [{ s: 'AB', label: '?' }, { s: 'BC', label: '3 cm' }] },
      answer: 12,
      unit: 'cm²',
      hints: ['Çevre $2 \\times (a + b)$ idi. Yarısı kaç?', '$14 \\div 2 = 7$. Uzun kenar $7 - 3$. Sonra çarp.'],
      solution: 'Yarım çevre $14 \\div 2 = 7$. Uzun kenar $7 - 3 = 4$ cm. Alan $4 \\times 3 = 12$ cm².',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Aynı çevreye sahip şekillerin alanı farklı olabilir. Çevresi 12 cm olan dikdörtgenlere bak. Sürgüyü oynat.\n\nÇevre ile alan **farklı** şeylerdir. Biri etrafı, öteki içi ölçer.',
      viz: {
        t: 'dyn',
        param: { label: 'Yatay kenar', min: 1, max: 5, value: 4, unit: 'cm' },
        view: (v) => ({ t: 'grid', w: 5, h: 5, rects: [{ x: 0, y: 0, w: v, h: 6 - v, tone: 'ok', label: `${v * (6 - v)} cm²` }] }),
        caption: (v) => `Kenarlar $${v}$ ve $${6 - v}$: çevre $2 \\times (${v} + ${6 - v}) = 12$ cm, alan $${v} \\times ${6 - v} = ${v * (6 - v)}$ cm².`,
      },
    },
    {
      k: 'quiz',
      text: 'Kenarı 6 cm olan bir karenin alanı kaç cm²\'dir?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [3, 0], C: [3, 3], D: [0, 3] }, hide: ['A', 'B', 'C', 'D'], polys: ['ABCD'], segs: [{ s: 'AB', tick: 1, label: '6 cm' }, { s: 'BC', tick: 1 }, { s: 'CD', tick: 1 }, { s: 'DA', tick: 1 }] },
      options: ['$12$', '$24$', '$36$', '$6$'],
      answer: 2,
      why: 'Karede iki kenar da 6 cm. Alan $6 \\times 6 = 36$ cm². 24 çevredir ($4 \\times 6$).',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'Çok eski çağlar',
      who: 'Mısır',
      text: 'Nil Nehri her yıl taşar, tarla sınırlarını silerdi. Tarlaları yeniden ölçmek gerekirdi. Alan hesabı bu ihtiyaçtan doğdu.\n\nGeometri sözcüğü Yunanca "yer ölçme" demektir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Alan; fayans, halı, boya ve çim ekimi hesabında kullanılır. Bir oda ne kadar büyükse o kadar çok fayans gerekir. Haritalarda ülkelerin büyüklüğü de alanla karşılaştırılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Alan, kaplanan birim kare sayısıdır.\n- Dikdörtgen: uzun kenar × kısa kenar.\n- Birimi cm².\n\nKarıştırma: **çevre** cm ile, **alan** cm² ile yazılır.',
      viz: { t: 'table', head: ['', 'Çevre', 'Alan'], rows: [['Ne ölçer?', 'etrafı', 'içi'], ['Dikdörtgen', '$2 \\times (a + b)$', '$a \\times b$'], ['Birim', 'cm', 'cm²']] },
    },
  ],
  gens: [
    // count the unit squares
    (r, lv) => {
      if (lv < 3) {
        const w = lv === 1 ? r.int(2, 6) : r.int(4, 9);
        const h = lv === 1 ? r.int(2, 4) : r.int(3, 6);
        return numQ({ text: 'Boyalı şekil kaç birim kare kaplıyor?', viz: { t: 'grid', w: w + 1, h: h + 1, rects: [{ x: 0, y: 0, w, h, tone: 'ok' }] }, ans: w * h, wrong: [w + h, 2 * (w + h), w * h + w, w * h - h], sol: [`${h} sıra var, her sırada ${w} kare var.`, `$${w} \\times ${h} = ${w * h}$`, `Alan $${w * h}$ birim kare.`] });
      }
      // an L-shape made of two rectangles
      const w1 = r.int(5, 8);
      const h1 = r.int(2, 4);
      const w2 = r.int(2, w1 - 2);
      const h2 = r.int(2, 4);
      return numQ({
        text: 'Şekil iki dikdörtgenden oluşuyor. Toplam alanı kaç birim karedir?',
        viz: { t: 'grid', w: w1, h: h1 + h2, rects: [{ x: 0, y: 0, w: w1, h: h1, tone: 'ok' }, { x: 0, y: h1, w: w2, h: h2, tone: 'info' }] },
        ans: w1 * h1 + w2 * h2,
        wrong: [w1 * (h1 + h2), w1 * h1, w2 * h2, (w1 + w2) * (h1 + h2)],
        sol: [`Alttaki dikdörtgen: $${w1} \\times ${h1} = ${w1 * h1}$`, `Üstteki dikdörtgen: $${w2} \\times ${h2} = ${w2 * h2}$`, `Topla: $${w1 * h1} + ${w2 * h2} = ${w1 * h1 + w2 * h2}$`],
      });
    },
    // the area of a rectangle, or a missing side
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(3, 9);
        const b = r.int(2, a - 1);
        return numQ({ text: `Kenarları $${a}$ cm ve $${b}$ cm olan dikdörtgenin alanı kaç cm²'dir?`, ans: a * b, wrong: [a + b, 2 * (a + b), a * b + a, a * b - b], unit: 'cm²', sol: [`$${a} \\times ${b} = ${a * b}$`, `Alan $${a * b}$ cm².`] });
      }
      if (lv === 2) {
        const a = r.int(6, 12);
        return numQ({ text: `Kenarı $${a}$ cm olan karenin alanı kaç cm²'dir?`, ans: a * a, wrong: [4 * a, 2 * a, a * a + a, a * (a - 1)], unit: 'cm²', sol: ['Karede iki kenar eşittir.', `$${a} \\times ${a} = ${a * a}$`, `Alan $${a * a}$ cm².`] });
      }
      const a = r.int(5, 12);
      const b = r.int(3, a - 1);
      return numQ({ text: `Alanı $${a * b}$ cm² olan bir dikdörtgenin bir kenarı $${a}$ cm'dir. Diğer kenarı kaç santimetredir?`, ans: b, wrong: [a * b - a, a + b, a * b, 2 * (a + b)], unit: 'cm', sol: ['Alan, iki kenarın çarpımıdır.', `$${a} \\times ? = ${a * b}$ olduğu için bölme yap: $${a * b} \\div ${a} = ${b}$`, `Diğer kenar $${b}$ cm.`] });
    },
    // perimeter and area together
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(3, 7);
        const b = r.int(2, a - 1);
        return numQ({ text: `Kenarları $${a}$ cm ve $${b}$ cm olan dikdörtgenin çevresi kaç cm'dir?`, ans: 2 * (a + b), wrong: [a * b, a + b, 2 * a + b, 2 * a * b], unit: 'cm', sol: [`$${a} + ${b} = ${a + b}$`, `$2 \\times ${a + b} = ${2 * (a + b)}$`] });
      }
      if (lv === 2) {
        const a = r.int(2, 8);
        return numQ({ text: `Çevresi $${4 * a}$ cm olan karenin alanı kaç cm²'dir?`, ans: a * a, wrong: [4 * a, a * 4 * a, 2 * a, a + a * a], unit: 'cm²', sol: [`Kare: çevre $= 4 \\times$ kenar. Kenar $= ${4 * a} \\div 4 = ${a}$ cm.`, `Alan $= ${a} \\times ${a} = ${a * a}$ cm².`] });
      }
      const a = r.int(5, 12);
      const b = r.int(2, a - 2);
      const c = 2 * (a + b);
      return numQ({ text: `Bir dikdörtgenin çevresi $${c}$ cm, kısa kenarı $${b}$ cm'dir. Alanı kaç cm²'dir?`, ans: a * b, wrong: [c * b, (c - b) * b, a * b + b, (c / 2) * b], unit: 'cm²', sol: [`Yarım çevre: $${c} \\div 2 = ${a + b}$`, `Uzun kenar: $${a + b} - ${b} = ${a}$ cm`, `Alan: $${a} \\times ${b} = ${a * b}$ cm²`] });
    },
  ],
};

export default [uzunluk, zaman, para, tartma, cevre, alan] satisfies Lesson[];
