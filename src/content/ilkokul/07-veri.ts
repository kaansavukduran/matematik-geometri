// İlkokul · Veri
import type { Lesson, Visual } from '../types';
import { numQ } from '../../core/q';

/** the ten answers of the worked example, in the order they were heard */
const FRUITS = ['Elma', 'Muz', 'Elma', 'Armut', 'Muz', 'Elma', 'Elma', 'Muz', 'Armut', 'Elma'];

/** a tally mark text: groups of five are crossed out */
const tally = (n: number): string => {
  if (n === 0) return '';
  const groups = Math.floor(n / 5);
  const rest = n % 5;
  const parts: string[] = [];
  for (let i = 0; i < groups; i++) parts.push('\\cancel{||||}');
  if (rest) parts.push('|'.repeat(rest));
  return `$${parts.join('\\ ')}$`;
};

// ---------------------------------------------------------------- Çetele ve sıklık tablosu
const cetele: Lesson = {
  id: 'ilk-cetele',
  goal: 'Cevapları çetele ile sayabilir ve sıklık tablosu yapıp okuyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Sınıfta en çok sevilen meyve hangisi? 20 arkadaşına sorarsan 20 cevap duyarsın.\n\nCevapları akılda tutmak zordur. Not alıp saymak gerekir.',
      viz: {
        t: 'table',
        rows: [
          ['Elma', 'Muz', 'Kiraz', 'Elma', 'Armut'],
          ['Muz', 'Elma', 'Üzüm', 'Kiraz', 'Elma'],
          ['Armut', 'Muz', 'Elma', 'Muz', 'Kiraz'],
          ['Elma', 'Üzüm', 'Muz', 'Elma', 'Armut'],
        ],
      },
    },
    {
      k: 'explain',
      text: 'Soru sorarak topladığın bilgilere **veri** denir. Düzenlemezsen veriyi okumak zordur.\n\nÖrnek veri: elma, muz, elma, armut, muz, elma. En çok hangisi var? Hemen anlaşılmıyor.',
      viz: { t: 'table', rows: [['elma', 'muz', 'elma'], ['armut', 'muz', 'elma']] },
      rule: 'Veri, topladığımız bilgidir. Düzenlenmiş veri kolay okunur.',
    },
    {
      k: 'explain',
      text: 'Her cevap için bir çizgi çiz. Beşinci çizgiyi, dört çizginin üstünden çapraz at. Böylece 5\'erli **demetler** oluşur.\n\nBu yönteme **çetele** denir. Sürgüyü oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Cevap sayısı', min: 1, max: 15, value: 12 },
        view: (v) => ({ t: 'table', head: ['Sayı', 'Çetele'], rows: [[String(v), tally(v)]] }),
        caption: (v) => `${v} cevap: ${Math.floor(v / 5)} demet ve ${v % 5} çizgi`,
      },
      rule: 'Çetelede her cevap bir çizgidir. Beş çizgi bir demet olur.',
    },
    {
      k: 'quiz',
      text: 'Bir çetelede şu işaret var: $\\cancel{||||}\\ ||$\n\nKaç cevap sayılmış?',
      viz: { t: 'table', head: ['Demet', 'Tek çizgi'], rows: [['$\\cancel{||||}$', '$||$']] },
      options: ['$6$', '$7$', '$2$', '$5$'],
      answer: 1,
      why: 'Bir demet 5 eder. Yanında 2 çizgi var: $5 + 2 = 7$.',
    },
    {
      k: 'example',
      text: 'On kişiye en sevdikleri meyve soruldu: elma, muz, elma, armut, muz, elma, elma, muz, armut, elma. Çeteleyi yap.',
      viz: {
        t: 'dyn',
        param: { label: 'Okunan cevap', min: 1, max: 10, value: 1 },
        play: true,
        view: (v) => {
          const names = ['Elma', 'Muz', 'Armut'];
          const cs = names.map((f) => FRUITS.slice(0, v).filter((x) => x === f).length);
          return {
            t: 'table',
            rows: names.map((f, i) => (FRUITS[v - 1] === f ? [{ s: f, tone: 'acc' as const }, { s: tally(cs[i]), tone: 'acc' as const }] : [f, tally(cs[i])])),
          };
        },
        caption: (v) => (v === 10 ? '10. cevap: elma. Hepsi okundu: $5 + 3 + 2 = 10$.' : `${v}. cevap: ${FRUITS[v - 1].toLowerCase()}. Okunacak ${10 - v} cevap kaldı.`),
      },
      lines: ['Üç satır aç: elma, muz, armut.', 'Cevapları sırayla oku; her biri için ilgili satıra bir çizgi at.', 'Elma 5, muz 3, armut 2 kez geçti.', 'Kontrol: $5 + 3 + 2 = 10$ cevap. Doğru.'],
    },
    {
      k: 'explain',
      text: 'Bir cevabın kaç kez geldiğine **sıklık** denir.\n\nÇetelenin sayılarını tabloya yazarsan **sıklık tablosu** olur.',
      viz: {
        t: 'table',
        head: ['Meyve', 'Çetele', 'Sıklık'],
        rows: [['Elma', tally(5), '5'], ['Muz', tally(3), '3'], ['Armut', tally(2), '2']],
      },
      rule: 'Sıklık, bir cevabın kaç kez geldiğidir. Sıklık tablosu cevapları ve sıklıklarını gösterir.',
    },
    {
      k: 'input',
      text: 'Tablo, sınıftaki öğrencilere sorulan en sevilen rengi gösteriyor. Toplam kaç öğrenciye soruldu?',
      viz: { t: 'table', head: ['Renk', 'Sıklık'], rows: [['Kırmızı', '6'], ['Mavi', '9'], ['Yeşil', '4']] },
      answer: 19,
      hints: ['Her öğrenci bir kez cevap verdi. Sıklıkları topla.', '$6 + 9 + 4$ işlemini yap.'],
      solution: '$6 + 9 = 15$ ve $15 + 4 = 19$. Toplam $19$ öğrenciye soruldu.',
    },
    {
      k: 'quiz',
      text: 'Aynı tabloya göre en çok seçilen renk hangisidir?',
      viz: { t: 'table', head: ['Renk', 'Sıklık'], rows: [['Kırmızı', '6'], ['Mavi', '9'], ['Yeşil', '4']] },
      options: ['Yeşil', 'Kırmızı', 'Hepsi eşit', 'Mavi'],
      answer: 3,
      why: 'En büyük sıklık $9$\'dur ve mavi renge aittir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Her cevaba **yalnız bir** çizgi at. Bir cevabı atlarsan veya iki kez yazarsan sonuç yanlış çıkar.\n\nSon kontrol: sıklıkların toplamı, sorduğun kişi sayısına eşit olmalı. 10 kişiye sorduk; sürgüyü kaydır.',
      viz: {
        t: 'dyn',
        param: { label: 'Sayılan muz', min: 1, max: 6, value: 4 },
        view: (v) => ({
          t: 'table',
          head: ['Elma', 'Muz', 'Armut', 'Toplam'],
          rows: [['5', { s: String(v), tone: 'warn' }, '2', { s: String(7 + v), tone: 7 + v === 10 ? 'ok' : 'err' }]],
        }),
        caption: (v) => (v === 3 ? 'Toplam 10, sorulan 10: sayım doğru.' : v > 3 ? `Toplam ${7 + v}, sorulan 10: ${v - 3} muz fazla sayılmış.` : `Toplam ${7 + v}, sorulan 10: ${3 - v} muz atlanmış.`),
      },
    },
    {
      k: 'quiz',
      text: '20 kişiye sorulan spor tablosunda futbol 9, basketbol 6 kişi seçildi. Geri kalanlar voleybolu seçti. Voleybolun sıklığı kaçtır?',
      viz: { t: 'table', head: ['Spor', 'Sıklık'], rows: [['Futbol', '9'], ['Basketbol', '6'], ['Voleybol', { s: '?', tone: 'warn' }], ['**Toplam**', '20']] },
      options: ['$15$', '$5$', '$6$', '$35$'],
      answer: 1,
      why: 'Toplam 20 olmalı. $9 + 6 = 15$ kişi futbol ve basketbolu seçti. Kalan: $20 - 15 = 5$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'Yaklaşık 20 000 yıl önce',
      who: 'Ishango, Orta Afrika',
      text: 'Ishango kemiği bir hayvan kemiğidir. Üzerinde sıra sıra çentikler vardır. Her çentik bir sayma işaretidir.\n\nİnsanlar yazıdan binlerce yıl önce sayıyordu. Çetele, bu eski yöntemin devamıdır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Sınıf seçiminde oy sayarken, yoldan geçen arabaları sayarken, maçta sayıları işaretlerken çetele tutulur.\n\nSıklık tablosu da markette hangi ürünün çok satıldığını gösterir.',
      viz: { t: 'table', head: ['Geçen araç', 'Çetele', 'Sıklık'], rows: [['Otomobil', tally(12), '12'], ['Otobüs', tally(4), '4'], ['Kamyon', tally(6), '6']] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Veri, topladığımız bilgidir.\n- Çetelede 5 çizgi bir demettir.\n- Sıklık, bir cevabın kaç kez geldiğidir.\n\nKarıştırma: **çetele** çizgiyle sayar, **sıklık tablosu** sayıyı yazar.',
      viz: { t: 'table', head: ['Cevap', 'Çetele', 'Sıklık'], rows: [['Elma', tally(7), '7']] },
    },
  ],
  gens: [
    // read a tally
    (r, lv) => {
      const n = lv === 1 ? r.int(2, 9) : lv === 2 ? r.int(10, 19) : r.int(21, 34);
      const g = Math.floor(n / 5);
      return numQ({
        text: 'Çetelede kaç cevap sayılmış?',
        viz: { t: 'table', head: ['Çetele'], rows: [[tally(n)]] },
        ans: n,
        wrong: [n - g, n + 1, n - 1, n + 5],
        sol: [`${g} demet var: $${g} \\times 5 = ${g * 5}$`, `Demetin yanında $${n % 5}$ çizgi var.`, `Toplam: $${g * 5} + ${n % 5} = ${n}$`],
      });
    },
    // read a frequency table
    (r, lv) => {
      const names = r.pick([
        ['Kırmızı', 'Mavi', 'Yeşil', 'Sarı', 'Mor'],
        ['Futbol', 'Voleybol', 'Yüzme', 'Tenis', 'Koşu'],
        ['Elma', 'Muz', 'Armut', 'Kiraz', 'Üzüm'],
      ]);
      const k = lv === 1 ? 3 : lv === 2 ? 4 : 5;
      const vals = r.shuffle([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]).slice(0, k);
      const rows = vals.map((v, i) => [names[i], String(v)]);
      const viz: Visual = { t: 'table', head: ['Cevap', 'Sıklık'], rows };
      const total = vals.reduce((a, b) => a + b, 0);
      const mx = Math.max(...vals);
      const mn = Math.min(...vals);
      if (lv === 1) {
        return numQ({
          text: 'Tabloya göre toplam kaç kişiye soruldu?',
          viz,
          ans: total,
          wrong: [mx, total - mn, total + 1, total - 1],
          sol: ['Her kişi bir kez cevap verdi. Sıklıkları topla.', `$${vals.join(' + ')} = ${total}$`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: 'Tabloya göre en çok seçilen ile en az seçilen arasındaki fark kaçtır?',
          viz,
          ans: mx - mn,
          wrong: [mx + mn, mx, mn, mx - mn + 1],
          sol: [`En çok: $${mx}$. En az: $${mn}$.`, `Fark: $${mx} - ${mn} = ${mx - mn}$`],
        });
      }
      // level 3: one frequency is hidden, the total is given
      const hide = r.int(0, k - 1);
      const shown = rows.map((row, i) => (i === hide ? [row[0], '?'] : row));
      return numQ({
        text: `${total} kişiye sorulmuş. Tabloda "?" olan satırın sıklığı kaçtır?`,
        viz: { t: 'table', head: ['Cevap', 'Sıklık'], rows: shown },
        ans: vals[hide],
        wrong: [total, total - vals[hide], vals[hide] + 1, vals[hide] - 1],
        sol: [`Diğer sıklıkların toplamı: $${total - vals[hide]}$`, `Eksik sıklık: $${total} - ${total - vals[hide]} = ${vals[hide]}$`],
      });
    },
    // count an answer in a list
    (r, lv) => {
      const words = r.shuffle(['elma', 'muz', 'armut', 'kiraz']);
      const k = lv === 1 ? 2 : lv === 2 ? 3 : 4;
      const counts = r.shuffle([2, 3, 4, 5, 6, 7, 8]).slice(0, k);
      const list = r.shuffle(counts.flatMap((c, i) => Array<string>(c).fill(words[i])));
      const total = list.length;
      const mx = Math.max(...counts);
      const mn = Math.min(...counts);
      if (lv === 3) {
        return numQ({
          text: `Cevaplar: ${list.join(', ')}.\n\nEn çok geçen cevap, en az geçen cevaptan kaç kez fazla geçti?`,
          ans: mx - mn,
          wrong: [mx, mn, mx + mn, mx - mn + 1],
          sol: ['Her cevabın kaç kez geçtiğini çeteleyle say.', `En çok: $${mx}$ kez. En az: $${mn}$ kez.`, `Fark: $${mx} - ${mn} = ${mx - mn}$`],
        });
      }
      const ask = r.int(0, k - 1);
      return numQ({
        text: `Cevaplar: ${list.join(', ')}.\n\n**${words[ask]}** cevabı kaç kez geçti?`,
        ans: counts[ask],
        wrong: [total, counts[ask] + 1, counts[ask] - 1, total - counts[ask]],
        sol: [`Listeyi oku, her ${words[ask]} için bir çizgi at.`, `Çizgi sayısı: $${counts[ask]}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sütun grafiği
const sutun: Lesson = {
  id: 'ilk-sutun-grafik',
  goal: 'Sütun grafiğini okuyabilir, en çok ve en az değerleri ve farkı bulabilir, sıklık tablosundan grafik kurabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Dört sınıfın okuduğu kitap sayısı bir tabloda duruyor. Hangi sınıf en çok okudu?\n\nSayılara tek tek bakmak yorar. Bir bakışta görmek için **sütun grafiği** çizilir.',
      viz: { t: 'chart', kind: 'bar', title: 'Okunan kitap', data: [{ label: '4-A', value: 8 }, { label: '4-B', value: 5 }, { label: '4-C', value: 10 }, { label: '4-D', value: 6 }] },
    },
    {
      k: 'explain',
      text: 'Her sütun bir cevabı gösterir. Sütun ne kadar uzunsa sayı o kadar büyüktür.\n\nYatay çizgi cevapları, dikey çizgi sayıları gösterir. Bu çizgilere **eksen** denir. Sürgüyü oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Armut sayısı', min: 1, max: 12, value: 4 },
        play: true,
        view: (v) => ({ t: 'chart', kind: 'bar', title: 'Sevilen meyve', data: [{ label: 'Elma', value: 6 }, { label: 'Armut', value: v }, { label: 'Muz', value: 9 }] }),
        caption: (v) => (v > 9 ? 'En uzun sütun armut: en çok seçilen armut.' : v === 9 ? 'Armut ve muz sütunları eşit.' : 'En uzun sütun muz: en çok seçilen muz.'),
      },
      rule: 'Sütun uzunsa sayı büyüktür. Yatay eksen cevapları, dikey eksen sayıları gösterir.',
    },
    {
      k: 'quiz',
      text: 'Grafiğe göre en çok kitabı hangi sınıf okudu?',
      viz: { t: 'chart', kind: 'bar', title: 'Okunan kitap', data: [{ label: '4-A', value: 8 }, { label: '4-B', value: 5 }, { label: '4-C', value: 10 }, { label: '4-D', value: 6 }] },
      options: ['4-A', '4-B', '4-D', '4-C'],
      answer: 3,
      why: 'En uzun sütun 4-C\'nindir: $10$ kitap.',
    },
    {
      k: 'explain',
      text: 'Dikey eksendeki sayıların aralığına **ölçek** denir. Çizgiler 1\'er, 2\'şer ya da 5\'er artabilir.\n\nÖnce ölçeğe bak. Sonra sütunun tepesinin hangi çizgiye geldiğini oku.',
      viz: { t: 'chart', kind: 'bar', title: 'Ölçek 2\'şer artıyor', data: [{ label: 'Pzt', value: 4 }, { label: 'Sal', value: 8 }, { label: 'Çar', value: 6 }] },
      rule: 'Ölçek, eksendeki sayıların aralığıdır. Grafiği okurken önce ölçeğe bak.',
    },
    {
      k: 'input',
      text: 'En uzun sütun ile en kısa sütun arasındaki fark kaçtır?',
      viz: { t: 'chart', kind: 'bar', title: 'Sevilen oyun', data: [{ label: 'Saklambaç', value: 12 }, { label: 'Dama', value: 7 }, { label: 'İp', value: 9 }, { label: 'Misket', value: 4 }] },
      answer: 8,
      hints: ['En uzun sütun hangisi, en kısa hangisi?', 'En uzun: $12$. En kısa: $4$. İkisinin farkını bul.'],
      solution: 'En uzun sütun $12$, en kısa $4$. Fark: $12 - 4 = 8$.',
    },
    {
      k: 'explain',
      text: 'Sıklık tablosundan sütun grafiği çizmek için:\n\n1. Eksenleri çiz.\n2. En büyük sayıya göre ölçek seç.\n3. Her cevap için sıklığı kadar yüksek bir sütun çiz.\n4. Başlık ve adları yaz.',
      viz: { t: 'table', head: ['Spor', 'Sıklık'], rows: [['Futbol', '8'], ['Basketbol', '6'], ['Voleybol', '4'], ['Yüzme', '2']] },
      rule: 'Grafik çizerken sırayla: eksenler, ölçek, sütunlar, başlık.',
    },
    {
      k: 'example',
      text: 'Sıklık tablosu: futbol 8, basketbol 6, voleybol 4, yüzme 2. Sütun grafiğini kur.',
      viz: { t: 'chart', kind: 'bar', title: 'Sevilen spor', data: [{ label: 'Futbol', value: 8 }, { label: 'Basketbol', value: 6 }, { label: 'Voleybol', value: 4 }, { label: 'Yüzme', value: 2 }] },
      lines: ['En büyük sayı 8. Ölçeği 2\'şer artır.', 'Futbol: 8 birim yüksek sütun.', 'Basketbol: 6 birim. Voleybol: 4 birim.', 'Yüzme: 2 birim.', 'Başlık yaz: "Sevilen spor".'],
    },
    {
      k: 'quiz',
      text: 'Grafiğe göre en az sevilen spor hangisidir?',
      viz: { t: 'chart', kind: 'bar', title: 'Sevilen spor', data: [{ label: 'Futbol', value: 8 }, { label: 'Basketbol', value: 6 }, { label: 'Voleybol', value: 4 }] },
      options: ['Futbol', 'Basketbol', 'Voleybol', 'Hepsi aynı'],
      answer: 2,
      why: 'En kısa sütun voleybolundur: $4$. En az seçilen odur.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Grafikte sütunların hepsi aynı genişlikte olmalı. Ölçek $0$\'dan başlamalı ve aynı aralıkla artmalı.\n\nÖlçek bozulursa küçük fark büyük görünür ve grafik yanıltır. Sürgüyü kaydır.',
      viz: {
        t: 'dyn',
        param: { label: 'Eksenin başladığı sayı', min: 0, max: 46, step: 2, value: 0 },
        view: (v) => ({
          t: 'plot',
          // the x axis carries no numbers; the y axis shows only where it starts (v) and 50
          x: [-0.6, 4],
          y: [v, 52],
          tick: 100,
          xLabel: '',
          yLabel: 'kişi',
          hlines: [50],
          areas: [
            { f: () => 48, from: 0.6, to: 1.4, tone: 'acc' },
            { f: () => 50, from: 2.6, to: 3.4, tone: 'info' },
          ],
          texts: [
            { at: [-0.3, v], s: String(v), tone: 'warn' },
            { at: [-0.3, 50], s: '50', tone: 'dim' },
            { at: [1, (48 + v) / 2], s: 'A: 48' },
            { at: [3, (50 + v) / 2], s: 'B: 50' },
          ],
        }),
        caption: (v) => {
          const k = (50 - v) / (48 - v);
          if (k < 1.15) return `Eksen ${v} sayısından başlıyor: sütunlar eşite yakın.`;
          return `Eksen ${v} sayısından başlıyor: B, A'nın ${k.toFixed(1).replace('.', ',')} katı gibi.`;
        },
      },
    },
    {
      k: 'input',
      text: 'Kütüphaneye üç günde toplam kaç öğrenci geldi?',
      viz: { t: 'chart', kind: 'bar', title: 'Gelen öğrenci', data: [{ label: 'Pzt', value: 4 }, { label: 'Sal', value: 6 }, { label: 'Çar', value: 8 }] },
      answer: 18,
      hints: ['Her sütunun sayısını oku.', '$4 + 6 + 8$ işlemini yap.'],
      solution: '$4 + 6 = 10$ ve $10 + 8 = 18$. Toplam $18$ öğrenci geldi.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1786 ve 1801',
      who: 'William Playfair, Londra',
      text: 'Playfair, ticaret verilerini sayılarla değil çizimle gösterdi. 1786\'da çizgi ve sütun grafiğini, 1801\'de daire grafiğini yayımladı.\n\n"Göz, oranları sayılardan daha hızlı kavrar" diye yazdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Haberlerdeki, karnendeki ve telefonunun ekran süresi raporundaki grafikler sütun grafiğine benzer.\n\nSeçim sonuçları ve hava durumu da böyle gösterilir.',
      viz: { t: 'chart', kind: 'bar', title: 'Ekran süresi', unit: 'dk', data: [{ label: 'Pzt', value: 40 }, { label: 'Sal', value: 25 }, { label: 'Çar', value: 55 }, { label: 'Per', value: 30 }, { label: 'Cum', value: 60 }] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Sütun ne kadar uzunsa sayı o kadar büyüktür.\n- Önce ölçeğe bak.\n- Fark için büyükten küçüğü çıkar.\n\nKarıştırma: **yatay eksen** cevapları, **dikey eksen** sayıları gösterir.',
      viz: { t: 'chart', kind: 'bar', title: 'Fark: 9 − 3 = 6', data: [{ label: 'Elma', value: 9, tone: 'acc' }, { label: 'Muz', value: 5, tone: 'dim' }, { label: 'Armut', value: 3, tone: 'info' }] },
    },
  ],
  gens: [
    // read a bar chart
    (r, lv) => {
      const names = r.pick([
        ['Futbol', 'Voleybol', 'Yüzme', 'Tenis'],
        ['Elma', 'Muz', 'Armut', 'Kiraz'],
        ['Pzt', 'Sal', 'Çar', 'Per'],
      ]);
      const vals = r.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 4);
      const viz: Visual = { t: 'chart', kind: 'bar', data: vals.map((v, i) => ({ label: names[i], value: v })) };
      const mx = Math.max(...vals);
      const mn = Math.min(...vals);
      if (lv === 1) {
        const i = r.int(0, 3);
        return numQ({
          text: `${names[i]} sütunu kaç birim yüksektir?`,
          viz,
          ans: vals[i],
          wrong: [vals[i] + 1, vals[i] - 1, mx, mn],
          sol: [`${names[i]} sütununun tepesindeki sayıyı oku.`, `Değer: $${vals[i]}$`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: 'En uzun sütun ile en kısa sütun arasındaki fark kaçtır?',
          viz,
          ans: mx - mn,
          wrong: [mx + mn, mx, mn, mx - mn + 1],
          sol: [`En uzun sütun: $${mx}$. En kısa sütun: $${mn}$.`, `Fark: $${mx} - ${mn} = ${mx - mn}$`],
        });
      }
      const [i, j, k] = r.shuffle([0, 1, 2, 3]);
      const sum = vals[i] + vals[j];
      const d = sum - vals[k];
      // keep the question meaningful: a positive difference
      const [big, small, bigTxt] = d >= 0 ? [sum, vals[k], `${names[i]} ile ${names[j]} sütunlarının toplamı, ${names[k]} sütunundan kaç fazladır?`] : [vals[k], sum, `${names[k]} sütunu, ${names[i]} ile ${names[j]} sütunlarının toplamından kaç fazladır?`];
      return numQ({
        text: bigTxt,
        viz,
        ans: big - small,
        wrong: [sum + vals[k], big - small + 1, big - small - 1, sum],
        sol: [`${names[i]}: $${vals[i]}$, ${names[j]}: $${vals[j]}$, ${names[k]}: $${vals[k]}$`, `İki sütunun toplamı: $${vals[i]} + ${vals[j]} = ${sum}$`, `Fark: $${big} - ${small} = ${big - small}$`],
      });
    },
    // add up the bars
    (r, lv) => {
      const k = lv === 1 ? 3 : lv === 2 ? 4 : 5;
      const names = r.pick([
        ['Pzt', 'Sal', 'Çar', 'Per', 'Cum'],
        ['Elma', 'Muz', 'Armut', 'Kiraz', 'Üzüm'],
        ['4-A', '4-B', '4-C', '4-D', '4-E'],
      ]);
      const vals = Array.from({ length: k }, () => r.int(lv === 3 ? 5 : 2, lv === 3 ? 15 : 9));
      const total = vals.reduce((a, b) => a + b, 0);
      return numQ({
        text: lv === 3 ? 'Bütün sütunların toplamı kaçtır?' : 'Grafikte toplam kaç kişi gösterilmiş?',
        viz: { t: 'chart', kind: 'bar', data: vals.map((v, i) => ({ label: names[i], value: v })) },
        ans: total,
        wrong: [Math.max(...vals), total - Math.min(...vals), total + 1, total - 1],
        sol: ['Her sütunun sayısını oku ve hepsini topla.', `$${vals.join(' + ')} = ${total}$`],
      });
    },
    // the scale
    (r, lv) => {
      const k = lv === 1 ? 2 : lv === 2 ? r.pick([5, 10]) : r.pick([2, 4, 10, 20]);
      const n = r.int(2, 7);
      const half = lv === 3;
      const ans = half ? k * n + k / 2 : k * n;
      return numQ({
        text: half
          ? `Bir sütun grafiğinde çizgiler ${k}'${k === 2 ? 'şer' : k === 4 ? 'er' : k === 10 ? 'ar' : 'şer'} artıyor: $0, ${k}, ${2 * k}, \\ldots$ Bir sütunun tepesi ${n}. çizgi ile ${n + 1}. çizginin tam ortasında. Sütun kaç birimdir?`
          : `Bir sütun grafiğinde eksendeki çizgiler $0, ${k}, ${2 * k}, ${3 * k}, \\ldots$ diye artıyor. Bir sütunun tepesi ${n}. çizgide. Sütun kaç birimdir?`,
        ans,
        wrong: [n, n + k, half ? k * n : k * (n + 1), half ? k * (n + 1) : k * n - k],
        sol: half ? [`${n}. çizgi: $${k} \\times ${n} = ${k * n}$`, `Ortadaki nokta, yarım aralık demek: $${k} \\div 2 = ${k / 2}$`, `Sütun: $${k * n} + ${k / 2} = ${ans}$`] : [`Her çizgi $${k}$ birim.`, `${n}. çizgi: $${k} \\times ${n} = ${ans}$`],
      });
    },
  ],
};

export default [cetele, sutun] satisfies Lesson[];
