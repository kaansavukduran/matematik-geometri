// Ortaokul · Veri ve olasılık
import type { Lesson, Rng } from '../types';
import { fracQ, numQ } from '../../core/q';
import { tex } from '../../core/num';

const list = (xs: number[]) => xs.join(', ');
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};

/** n whole numbers whose mean is exactly mu (pairs mu ± d, plus mu itself when n is odd) */
function withMean(r: Rng, n: number, mu: number, maxd: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < Math.floor(n / 2); i++) {
    const d = r.int(1, Math.max(1, Math.min(maxd, mu - 1)));
    out.push(mu + d, mu - d);
  }
  if (n % 2) out.push(mu);
  return r.shuffle(out);
}

// ---------------------------------------------------------------- Ortalama, ortanca, tepe değer
const ortalama: Lesson = {
  id: 'ort-ortalama',
  goal: 'Bir veri grubunun aritmetik ortalamasını, ortancasını, tepe değerini ve açıklığını bulabilir; hangisinin ne zaman uygun olduğunu söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Üç arkadaşın cebinde 3, 5 ve 4 lira var. Parayı ortaya koyup eşit paylaşırlarsa herkese kaç lira düşer?\n\nBir veri grubunu tek sayıyla özetlemenin bir yolu budur: eşit paylaştırmak.',
      viz: { t: 'dots', groups: [3, 5, 4], perRow: 5, labels: ['3', '5', '4'] },
    },
    {
      k: 'explain',
      text: 'Hepsini topla: $3 + 5 + 4 = 12$. Üç kişiye eşit böl: $12 \\div 3 = 4$. Herkese 4 lira düşer.\n\nBu sayıya **aritmetik ortalama** denir. Kısaca ortalama.',
      viz: { t: 'dots', groups: [4, 4, 4], perRow: 4, labels: ['4', '4', '4'] },
      rule: 'Ortalama $= \\dfrac{\\text{değerlerin toplamı}}{\\text{değer sayısı}}$.',
    },
    {
      k: 'example',
      text: 'Bir öğrencinin beş sınav notu $6, 9, 7, 10, 8$. Ortalaması kaçtır? Oynat: fazla olan not eksik olana akar.',
      viz: {
        t: 'dyn',
        param: { label: 'Dengeleme', min: 0, max: 10, value: 0 },
        view: (v) => ({ t: 'chart', kind: 'bar', yMax: 10, data: [6, 9, 7, 10, 8].map((x, i) => ({ label: `${i + 1}. not`, value: Math.round((x + ((8 - x) * v) / 10) * 10) / 10, tone: (v === 10 ? 'ok' : 'acc') as 'ok' | 'acc' })) }),
        caption: (v) => (v === 0 ? 'Notlar: $6, 9, 7, 10, 8$. Toplam $40$.' : v === 10 ? 'Bütün sütunlar eşit: her biri $8$. Toplam yine $40$.' : 'Yüksek sütunlar alçalır, alçaklar yükselir. Toplam hep $40$.'),
        play: true,
      },
      lines: ['Notları topla: $6 + 9 + 7 + 10 + 8 = 40$', 'Not sayısı: $5$', 'Ortalama: $40 \\div 5 = 8$', 'Kontrol: 8, notların arasında. Ortalama en küçük ile en büyük değer arasında kalır.'],
    },
    {
      k: 'input',
      text: '$7, 9, 12, 4$ sayılarının ortalaması kaçtır?',
      viz: { t: 'chart', kind: 'bar', short: true, data: [7, 9, 12, 4].map((x) => ({ label: `${x}`, value: x })) },
      answer: 8,
      hints: ['Önce dört sayıyı topla.', 'Toplam $32$. Kaç sayı var?'],
      solution: '$7 + 9 + 12 + 4 = 32$. Dört sayı var: $32 \\div 4 = 8$.',
    },
    {
      k: 'explain',
      text: '**Ortanca**, sıralanmış verinin tam ortasındaki değerdir. Önce küçükten büyüğe sırala.\n\n$9, 3, 11, 5, 7$ sıralanınca $3, 5, 7, 9, 11$ olur. Ortanca $7$. Veri sayısı çiftse ortadaki iki değerin ortalaması alınır.',
      viz: { t: 'numline', min: 0, max: 12, step: 1, labelEvery: 1, marks: [{ x: 3 }, { x: 5 }, { x: 7, label: 'ortanca', tone: 'warn' }, { x: 9 }, { x: 11 }] },
      rule: 'Ortanca: sıralanmış verinin ortasındaki değer. Sayı çiftse ortadaki ikisinin ortalaması.',
    },
    {
      k: 'quiz',
      text: '$9, 3, 11, 5, 7, 2, 8$ verisinin ortancası kaçtır?',
      options: ['$5$', '$7$', '$2$', '$8$'],
      answer: 1,
      why: 'Sırala: $2, 3, 5, 7, 8, 9, 11$. Yedi değer var, ortadaki dördüncüdür: $7$. Sıralamadan ortadakini almak ($5$) yanlıştır.',
    },
    {
      k: 'explain',
      viz: { t: 'chart', kind: 'bar', short: true, title: '2, 5, 5, 7: her değer kaç kez?', yMax: 3, data: [2, 3, 4, 5, 6, 7].map((x) => ({ label: `${x}`, value: x === 5 ? 2 : x === 2 || x === 7 ? 1 : 0, tone: (x === 5 ? 'warn' : 'acc') as 'warn' | 'acc' })) },
      text: '**Tepe değer**, en çok tekrar eden değerdir: $2, 5, 5, 7$ için tepe değer $5$.\n\n**Açıklık**, en büyük değerle en küçük değerin farkıdır: $7 - 2 = 5$. Verinin ne kadar yayıldığını gösterir.',
      rule: 'Tepe değer: en çok tekrar eden değer. Açıklık: en büyük $-$ en küçük.',
    },
    {
      k: 'quiz',
      text: '$2, 5, 5, 7, 5, 9, 2$ verisinin tepe değeri kaçtır?',
      options: ['$2$', '$7$', '$5$', '$9$'],
      answer: 2,
      why: '$5$ üç kez, $2$ iki kez, diğerleri birer kez geçiyor. En çok tekrar eden $5$\'tir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Ortalama uç değerden etkilenir. Beş çalışanın maaşı (bin TL): $10, 10, 10, 10, 60$. Ortalama $20$, ortanca $10$.\n\nÇalışanların çoğu 10 kazanıyor. Bu durumda ortanca durumu daha doğru anlatır.',
      viz: {
        t: 'dyn',
        param: { label: 'Beşinci maaş (bin TL)', min: 10, max: 60, step: 5, value: 60 },
        view: (v) => ({ t: 'chart', kind: 'bar', short: true, yMax: 60, data: [10, 10, 10, 10, v].map((x, i) => ({ label: `${i + 1}.`, value: x, tone: (i === 4 ? 'err' : 'acc') as 'err' | 'acc' })) }),
        caption: (v) => `Ortalama $${(40 + v) / 5}$, ortanca $10$. Uç değer büyüdükçe yalnız ortalama kayar.`,
        play: true,
      },
      rule: 'Uç değerler ortalamayı çeker, ortancayı çekmez.',
    },
    {
      k: 'quiz',
      text: 'Bir sokaktaki evlerin biri çok pahalı, öbürleri benzer fiyatlı. Tipik ev fiyatını hangisi daha iyi anlatır?',
      viz: { t: 'chart', kind: 'bar', short: true, hideValues: true, title: 'Ev fiyatları', data: [3, 4, 3, 4, 15].map((x, i) => ({ label: `${i + 1}. ev`, value: x, tone: (i === 4 ? 'err' : 'acc') as 'err' | 'acc' })) },
      options: ['Ortanca', 'Açıklık', 'Ortalama', 'Fiyatların toplamı'],
      answer: 0,
      why: 'Pahalı ev ortalamayı yukarı çeker; ortanca ise ortadaki evin fiyatıdır. Açıklık yayılımı gösterir, tipik değeri değil.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '850 dolayı',
      who: 'el-Kindî',
      text: 'Kindî, şifreli bir metni çözmek için harfleri saymayı önerdi. Metinde en çok geçen işaret, dilde en çok kullanılan harftir.\n\nBu, veriyi sayarak sonuç çıkarmanın bilinen ilk yazılı örneğidir. Bugün buna tepe değer diyoruz.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'chart', kind: 'bar', short: true, title: 'Bir günde satılan ayakkabı numaraları (örnek)', data: [[37, 3], [38, 6], [39, 9], [40, 5], [41, 2]].map(([x, c]) => ({ label: `${x}`, value: c, tone: (x === 39 ? 'warn' : 'acc') as 'warn' | 'acc' })) },
      text: 'Karne ortalaması, günlük ortalama sıcaklık ve oyundaki ortalama puan aritmetik ortalamadır. Gelir istatistiklerinde ortanca kullanılır.\n\nAyakkabı mağazası hangi numarayı çok stoklayacağını tepe değere bakarak seçer.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: { t: 'table', head: ['$2, 4, 4, 10$', 'Nasıl?', 'Sonuç'], rows: [['Ortalama', '$20 \\div 4$', '$5$'], ['Ortanca', '$(4 + 4) \\div 2$', '$4$'], ['Tepe değer', 'iki kez $4$', '$4$'], ['Açıklık', '$10 - 2$', '$8$']] },
      text: '- Ortalama: toplam bölü sayı.\n- Ortanca: sıralanınca ortadaki.\n- Tepe değer: en çok tekrar eden. Açıklık: en büyük eksi en küçük.\n\nKarıştırma: ortancayı bulmadan önce veriyi sırala.',
    },
  ],
  gens: [
    // arithmetic mean
    (r, lv) => {
      const n = lv === 1 ? 4 : lv === 2 ? 5 : 8;
      const mu = lv === 1 ? r.int(5, 12) : lv === 2 ? r.int(8, 25) : r.int(12, 40);
      const data = withMean(r, n, mu, lv === 1 ? 4 : lv === 2 ? 7 : 10);
      const sum = mu * n;
      return numQ({
        text: `Aşağıdaki ${n} sayının aritmetik ortalaması kaçtır?\n\n$$${list(data)}$$`,
        ans: mu,
        wrong: [sum, Math.round(sum / (n + 1)), median(data) === mu ? mu + 2 : median(data), Math.max(...data)],
        sol: [`Sayıları topla: $${data.join(' + ')} = ${sum}$`, `Sayı adedi: $${n}$`, `Ortalama: $${sum} \\div ${n} = ${mu}$`],
      });
    },
    // median, mode, range
    (r, lv) => {
      if (lv === 1) {
        let v = r.int(1, 10);
        const s: number[] = [];
        for (let i = 0; i < 5; i++) {
          s.push(v);
          v += r.int(1, 5);
        }
        const data = r.shuffle(s);
        const mean = Math.round(s.reduce((a, b) => a + b, 0) / 5);
        return numQ({
          text: `Aşağıdaki verinin ortancası kaçtır?\n\n$$${list(data)}$$`,
          ans: s[2],
          wrong: [data[2], mean, s[1], s[3], s[4]],
          sol: [`Küçükten büyüğe sırala: $${list(s)}$`, 'Beş değer var. Ortadaki üçüncü değerdir.', `Ortanca: $${s[2]}$`],
        });
      }
      if (lv === 2) {
        const s: number[] = [];
        let v = r.int(1, 12);
        for (let i = 0; i < 6; i++) {
          if (i === 3) v = s[2] + 2 * r.int(0, 3);
          else v += i === 0 ? 0 : r.int(0, 4);
          s.push(v);
        }
        const data = r.shuffle(s);
        const ans = (s[2] + s[3]) / 2;
        return numQ({
          text: `Aşağıdaki altı değerin ortancası kaçtır?\n\n$$${list(data)}$$`,
          ans,
          wrong: [s[2], s[3], s[2] + s[3], Math.round(s.reduce((a, b) => a + b, 0) / 6)],
          sol: [`Sırala: $${list(s)}$`, `Ortadaki iki değer: $${s[2]}$ ve $${s[3]}$`, `Ortalamaları: $(${s[2]} + ${s[3]}) \\div 2 = ${tex(ans)}$`],
        });
      }
      const m = r.int(2, 18);
      const others = r.shuffle([...Array(20).keys()].map((i) => i + 1).filter((x) => x !== m)).slice(0, 4);
      const data = r.shuffle([m, m, m, ...others]);
      const range = Math.max(...data) - Math.min(...data);
      return numQ({
        text: `Aşağıdaki verinin tepe değeri ile açıklığının toplamı kaçtır?\n\n$$${list(data)}$$`,
        ans: m + range,
        wrong: [m, range, median(data) + range, m + Math.max(...data)],
        sol: [`Tepe değer: $${m}$ (üç kez geçiyor)`, `Açıklık: $${Math.max(...data)} - ${Math.min(...data)} = ${range}$`, `Toplam: $${m} + ${range} = ${m + range}$`],
      });
    },
    // find a missing value from the mean
    (r, lv) => {
      if (lv === 1) {
        const mu = r.int(5, 14);
        const data = withMean(r, 4, mu, 4);
        const hidden = data[3];
        const shown = data.slice(0, 3);
        return numQ({
          text: `Dört sayının ortalaması $${mu}$. Üçü $${list(shown)}$ ise dördüncüsü kaçtır?`,
          ans: hidden,
          wrong: [mu, shown.reduce((a, b) => a + b, 0), 4 * mu, mu - 1],
          sol: [`Dört sayının toplamı: $4 \\cdot ${mu} = ${4 * mu}$`, `Bilinen üç sayının toplamı: $${shown.join(' + ')} = ${shown.reduce((a, b) => a + b, 0)}$`, `Dördüncü: $${4 * mu} - ${shown.reduce((a, b) => a + b, 0)} = ${hidden}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(4, 7);
        const mu = r.int(50, 65);
        const d = r.int(1, 4);
        const now = mu + (n + 1) * d;
        return numQ({
          text: `${n} öğrencinin sınav ortalaması $${mu}$. Sınıfa yeni bir öğrenci katılınca ortalama $${mu + d}$ oluyor. Yeni öğrencinin notu kaçtır?`,
          ans: now,
          wrong: [mu + d, d * (n + 1), mu + n * d, now - d],
          sol: [`Eski toplam: $${n} \\cdot ${mu} = ${n * mu}$`, `Yeni toplam: $${n + 1} \\cdot ${mu + d} = ${(n + 1) * (mu + d)}$`, `Yeni öğrencinin notu: $${(n + 1) * (mu + d)} - ${n * mu} = ${now}$`],
        });
      }
      const mu = r.int(60, 75);
      const na = r.int(5, 9);
      const nb = na + r.int(1, 4);
      const t = 1;
      const a = mu + nb * t;
      const b = mu - na * t;
      return numQ({
        text: `A sınıfında ${na} öğrencinin ortalaması $${a}$, B sınıfında ${nb} öğrencinin ortalaması $${b}$. İki sınıf birlikte kaç ortalama yapar?`,
        ans: mu,
        wrong: [(a + b) / 2, a, b, a + b - mu],
        sol: [`A'nın toplamı: $${na} \\cdot ${a} = ${na * a}$`, `B'nin toplamı: $${nb} \\cdot ${b} = ${nb * b}$`, `Öğrenci sayısı: $${na} + ${nb} = ${na + nb}$`, `Ortalama: $${na * a + nb * b} \\div ${na + nb} = ${mu}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Çizgi ve daire grafiği
const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

const grafikler: Lesson = {
  id: 'ort-grafikler',
  goal: 'Çizgi grafiğinden değişimi okuyabilir, daire grafiğinde dilimin açısını ve yüzdesini hesaplayabilir, yanıltıcı grafikleri fark edebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir haftanın sıcaklıkları sayı sayı yazılırsa ne olduğunu görmek zordur. Bir çizgi çizilirse bir bakışta anlarsın: ısınıyor mu, soğuyor mu?\n\nGrafik, veriyi gözle okumanın yoludur.',
      viz: { t: 'chart', kind: 'line', data: [{ label: 'Pzt', value: 12 }, { label: 'Sal', value: 14 }, { label: 'Çar', value: 13 }, { label: 'Per', value: 17 }, { label: 'Cum', value: 19 }], unit: '°C', title: 'Günlük sıcaklık' },
    },
    {
      k: 'explain',
      viz: {
        t: 'dyn',
        param: { label: 'Salı sıcaklığı', min: 4, max: 20, value: 14, unit: '°C' },
        view: (v) => ({ t: 'chart', kind: 'line', short: true, yMax: 20, unit: '°C', data: [{ label: 'Pzt', value: 12 }, { label: 'Sal', value: v, tone: 'warn' }] }),
        caption: (v) => (v > 12 ? `Artış $${v - 12}$°C: çizgi yükselir.` : v < 12 ? `Azalış $${12 - v}$°C: çizgi alçalır.` : 'Değişim yok: çizgi yatay.') + (Math.abs(v - 12) >= 6 ? ' Fark büyük, çizgi dik.' : ''),
        play: true,
      },
      text: '**Çizgi grafiği**, zaman içindeki değişimi gösterir. Yatay eksen zamandır, dikey eksen ölçülen değerdir. Noktalar çizgiyle birleşir.\n\nÇizgi yukarı gidiyorsa değer artıyor, aşağı gidiyorsa azalıyor. Çizgi ne kadar dikse değişim o kadar hızlıdır.',
      rule: 'Çizgi grafiği zaman içindeki değişimi gösterir: yükselen çizgi artış, alçalan çizgi azalıştır.',
    },
    {
      k: 'quiz',
      text: 'Grafikte sıcaklık hangi iki gün arasında en çok arttı?',
      viz: { t: 'chart', kind: 'line', data: [{ label: 'Pzt', value: 12 }, { label: 'Sal', value: 14 }, { label: 'Çar', value: 13 }, { label: 'Per', value: 17 }, { label: 'Cum', value: 19 }], unit: '°C' },
      options: ['Pazartesi - Salı', 'Salı - Çarşamba', 'Çarşamba - Perşembe', 'Perşembe - Cuma'],
      answer: 2,
      why: 'Farklar: $+2$, $-1$, $+4$, $+2$. En büyük artış $13$\'ten $17$\'ye, çarşamba ile perşembe arasında.',
    },
    {
      k: 'explain',
      text: '**Daire grafiği**, bir bütünün parçalarını gösterir. Bütün tam bir turdur: $360^\\circ$. Her dilimin açısı, bütünden aldığı pay kadardır.\n\n100 öğrenciden 40\'ı futbolu seviyorsa dilim $\\frac{40}{100} \\cdot 360^\\circ = 144^\\circ$ olur.',
      viz: {
        t: 'dyn',
        param: { label: 'Futbolu seven (kişi)', min: 5, max: 95, step: 5, value: 40 },
        view: (v) => ({ t: 'chart', kind: 'pie', unit: 'kişi', data: [{ label: 'Futbol', value: v, tone: 'acc' }, { label: 'Diğer', value: 100 - v, tone: 'dim' }] }),
        caption: (v) => `$\\frac{${v}}{100} \\cdot 360^\\circ = ${tex((v * 36) / 10)}^\\circ$`,
        play: true,
      },
      rule: 'Dilimin açısı $= \\dfrac{\\text{parça}}{\\text{bütün}} \\cdot 360^\\circ$.',
    },
    {
      k: 'example',
      text: '120 öğrencinin 30\'u yüzmeyi seviyor. Daire grafiğinde yüzme diliminin açısı kaç derecedir?',
      viz: { t: 'frac', shape: 'pie', items: [{ n: 1, d: 4, label: 'yüzme: 1/4' }] },
      lines: ['Pay: $\\frac{30}{120} = \\frac{1}{4}$', 'Açı: $\\frac{1}{4} \\cdot 360^\\circ = 90^\\circ$', 'Yüzdesi de bellidir: $\\frac{1}{4}$, yüzde 25 eder.', 'Kontrol: tüm dilimlerin açıları toplamı $360^\\circ$ olmalıdır.'],
    },
    {
      k: 'input',
      text: 'Daire grafiğinde bir dilimin açısı $72^\\circ$. Grafik 150 kişiyi gösteriyor. Bu dilimde kaç kişi vardır?',
      viz: { t: 'chart', kind: 'pie', unit: '°', data: [{ label: 'Dilim', value: 72, tone: 'warn' }, { label: 'Kalan', value: 288, tone: 'dim' }] },
      answer: 30,
      unit: 'kişi',
      hints: ['Dilim, tam turun kaçta kaçı? $\\frac{72}{360}$ sadeleşir.', '$\\frac{72}{360} = \\frac{1}{5}$. 150 kişinin beşte biri kaç?'],
      solution: '$\\frac{72}{360} = \\frac{1}{5}$. $150 \\div 5 = 30$ kişi.',
    },
    {
      k: 'explain',
      text: 'Grafik yanıltabilir. Sütun grafiğinde eksen $0$\'dan başlamazsa küçük fark büyük görünür.\n\nİki sütun $98$ ve $100$ olsun. Eksen $96$\'dan başlarsa yükseklikler $2$ ve $4$ olur: ikinci sütun iki kat görünür. Oysa fark yalnız yüzde 2.',
      viz: {
        t: 'dyn',
        param: { label: 'Eksenin başladığı değer', min: 0, max: 96, step: 4, value: 0 },
        view: (v) => ({ t: 'plot', short: true, x: [0, 4], y: [v, 100.5], hideNums: ['x'], xLabel: ' ', yLabel: ' ', areas: [{ f: () => 98, g: () => v, from: 0.6, to: 1.4, tone: 'info' }, { f: () => 100, g: () => v, from: 2.6, to: 3.4, tone: 'acc' }], texts: [{ at: [1, (v + 98) / 2], s: 'A = 98' }, { at: [3, (v + 100) / 2], s: 'B = 100' }] }),
        caption: (v) => `Görünen boylar $${98 - v}$ ve $${100 - v}$: B, A'nın $${tex(Math.round(((100 - v) / (98 - v)) * 100) / 100)}$ katı görünür.`,
        play: true,
      },
      rule: 'Eksen sıfırdan başlamıyorsa sütunların boy oranı gerçek oranı göstermez.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      viz: { t: 'table', head: ['Ne göstermek istiyorsun?', 'Grafik'], rows: [['Zaman içinde değişim', { s: 'Çizgi', tone: 'acc' }], ['Bütünün parçaları', { s: 'Daire', tone: 'info' }], ['Grupları karşılaştırma', { s: 'Sütun', tone: 'ok' }]] },
      text: 'Daire grafiği yalnız bir bütünün parçaları için kullanılır; parçaların toplamı bütündür.\n\nZaman içindeki değişimi daire grafiğiyle gösteremezsin. Onun için çizgi grafiği seç. Grafiği okurken önce eksenlere ve başlangıç değerine bak.',
    },
    {
      k: 'quiz',
      text: 'Bir grafikte eksen $90$\'dan başlıyor. A sütunu $92$, B sütunu $96$. Çizimde B sütunu A\'nın kaç katı boyda görünür?',
      options: ['$1{,}04$ kat', '$4$ kat', '$3$ kat', '$2$ kat'],
      answer: 2,
      why: 'Görünen boylar: A için $92 - 90 = 2$, B için $96 - 90 = 6$. $6 \\div 2 = 3$ kat görünür. Gerçek oran yalnız $\\frac{96}{92} \\approx 1{,}04$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1786 ve 1801',
      who: 'William Playfair',
      text: 'Playfair, ticaret verilerini sayılarla değil çizimle gösterdi. 1786\'da çizgi ve sütun grafiğini, 1801\'de daire grafiğini yayımladı.\n\n"Göz, oranları sayılardan daha hızlı kavrar" diye yazdı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'chart', kind: 'bar', short: true, unit: 'saat', title: 'Ekran süresi raporu (örnek)', data: [['Pzt', 3], ['Sal', 2], ['Çar', 4], ['Per', 3], ['Cum', 5], ['Cmt', 6], ['Paz', 4]].map(([l, x]) => ({ label: l as string, value: x as number })) },
      text: 'Telefonundaki ekran süresi raporu bir sütun ve çizgi grafiğidir. Bütçe uygulamaları harcamayı daire grafiğiyle gösterir.\n\nSeçim sonuçları ve hava raporları da grafikle verilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: { t: 'table', head: ['Grafik', 'Ne gösterir?', 'Dikkat'], rows: [['Çizgi', 'değişim', 'eğim = hız'], ['Daire', 'bütünün payı', 'toplam $360^\\circ$'], ['Sütun', 'karşılaştırma', 'eksen $0$\'dan']] },
      text: '- Çizgi grafiği: zaman içinde değişim.\n- Daire grafiği: bütünün parçaları. Açı $= \\frac{\\text{parça}}{\\text{bütün}} \\cdot 360^\\circ$.\n- Eksen sıfırdan başlamazsa grafik yanıltır.\n\nKarıştırma: değişimi çizgiyle, payı daireyle göster.',
    },
  ],
  gens: [
    // angle of a slice
    (r, lv) => {
      if (lv === 3) {
        const p = r.int(1, 19) * 5;
        const total = 360;
        const ans = (p * total) / 100;
        return numQ({
          text: `Bir daire grafiğinde bir dilim bütünün yüzde ${p} kadarını gösteriyor. Bu dilimin merkez açısı kaç derecedir?`,
          ans,
          unit: '°',
          wrong: [p, 360 - ans, 100 - p, ans / 2],
          sol: [`Dilimin payı: $\\frac{${p}}{100}$`, `Açı: $\\frac{${p}}{100} \\cdot 360^\\circ = ${tex(ans)}^\\circ$`],
        });
      }
      const T = lv === 1 ? r.pick([20, 40, 60]) : r.pick([90, 120, 180]);
      const k = r.int(1, T / (lv === 1 ? 5 : 6));
      const ans = (360 * k) / T;
      const labels = ['Futbol', 'Basketbol', 'Voleybol'];
      const rest = T - k;
      const k2 = Math.floor(rest / 2);
      return numQ({
        text: `Bir sınıftaki ${T} öğrenciden ${k} tanesi futbolu seviyor. Daire grafiğinde futbol diliminin açısı kaç derecedir?`,
        viz: lv === 1 ? { t: 'chart', kind: 'pie', data: [{ label: labels[0], value: k }, { label: labels[1], value: k2 }, { label: labels[2], value: rest - k2 }], unit: 'kişi' } : undefined,
        ans,
        unit: '°',
        wrong: [360 - ans, k, ans + 10, ans - 10],
        sol: [`Pay: $\\frac{${k}}{${T}}$`, `Açı: $\\frac{${k}}{${T}} \\cdot 360^\\circ = ${tex(ans)}^\\circ$`],
      });
    },
    // from the angle to the count
    (r, lv) => {
      if (lv === 1) {
        const T = r.pick([40, 60, 90, 120]);
        const k = r.int(2, 9);
        const a = (360 * k) / T;
        return numQ({
          text: `Bir daire grafiği ${T} kişiyi gösteriyor. Bir dilimin açısı $${a}^\\circ$ ise bu dilimde kaç kişi vardır?`,
          ans: k,
          wrong: [a, T - k, a / 2, T / 2],
          sol: [`Dilimin payı: $\\frac{${a}}{360}$`, `Kişi sayısı: $\\frac{${a}}{360} \\cdot ${T} = ${k}$`],
        });
      }
      if (lv === 2) {
        const p = r.int(1, 19) * 5;
        const a = (p * 360) / 100;
        return numQ({
          text: `Bir daire grafiğinde bir dilimin açısı $${a}^\\circ$. Bu dilim bütünün yüzde kaçıdır?`,
          ans: p,
          wrong: [p + 10, 360 - a, a / 2, 100 - p],
          fmt: (x) => `$\\%${tex(x)}$`,
          sol: [`Pay: $\\frac{${a}}{360}$`, `Yüzde: $\\frac{${a}}{360} \\cdot 100 = ${p}$`],
        });
      }
      const T = r.pick([60, 90, 120, 180]);
      const unit = 360 / T;
      const k1 = r.int(2, 6);
      const k2 = r.int(7, 12);
      return numQ({
        text: `Bir daire grafiğinde $${unit * k1}^\\circ$ açılı dilim ${k1} kişiyi gösteriyor. $${unit * k2}^\\circ$ açılı dilim kaç kişiyi gösterir?`,
        ans: k2,
        wrong: [k1 * 2, unit * k2, k2 + k1, k2 - 1],
        sol: [`$${unit * k1}^\\circ$ için ${k1} kişi: $1^\\circ$ için $\\frac{${k1}}{${unit * k1}}$ kişi.`, `Tüm grafik: $360 \\cdot \\frac{${k1}}{${unit * k1}} = ${T}$ kişi.`, `$${unit * k2}^\\circ$: $\\frac{${unit * k2}}{360} \\cdot ${T} = ${k2}$ kişi.`],
      });
    },
    // read a line chart
    (r, lv) => {
      const n = lv === 1 ? 4 : lv === 2 ? 5 : 5;
      const base = r.int(10, 30);
      const vals: number[] = [base];
      for (let i = 1; i < n; i++) vals.push(Math.max(2, vals[i - 1] + r.int(-5, 6)));
      if (lv === 3) vals[n - 1] = vals[0] + 4 * r.nz(-6, 8);
      if (lv === 3 && vals[n - 1] < 2) vals[n - 1] = vals[0] + 8;
      const data = vals.map((v, i) => ({ label: DAYS[i], value: v }));
      const viz = { t: 'chart' as const, kind: 'line' as const, data, unit: 'adet' };
      if (lv === 1) {
        const i = r.int(0, n - 2);
        const d = vals[i + 1] - vals[i];
        return numQ({
          text: `Grafikte ${DAYS[i]} ile ${DAYS[i + 1]} arasında değer kaç değişmiştir? (Artış pozitif, azalış negatif yazılır.)`,
          viz,
          ans: d,
          positive: false,
          wrong: [-d, vals[i], vals[i + 1], Math.abs(d) + 1],
          sol: [`${DAYS[i]}: $${vals[i]}$, ${DAYS[i + 1]}: $${vals[i + 1]}$`, `Değişim: $${vals[i + 1]} - ${vals[i]} = ${tex(d)}$`],
        });
      }
      if (lv === 2) {
        let best = -Infinity;
        for (let i = 0; i < n - 1; i++) best = Math.max(best, vals[i + 1] - vals[i]);
        const diffs = vals.slice(1).map((v, i) => v - vals[i]);
        if (best <= 0) {
          vals[n - 1] = vals[n - 2] + 3;
          data[n - 1].value = vals[n - 1];
          best = Math.max(...vals.slice(1).map((v, i) => v - vals[i]));
        }
        const all = vals.slice(1).map((v, i) => v - vals[i]);
        return numQ({
          text: 'Grafikte ardışık iki gün arasındaki en büyük artış kaç adettir?',
          viz: { ...viz, data },
          ans: best,
          wrong: [Math.max(...vals) - Math.min(...vals), vals[n - 1] - vals[0], Math.max(...all.map(Math.abs)) === best ? best + 1 : Math.max(...all.map(Math.abs)), best - 1],
          sol: [`Ardışık farklar: $${all.map((x) => tex(x)).join(',\\; ')}$`, `En büyüğü: $${best}$`],
          hint: diffs.length ? undefined : undefined,
        });
      }
      const total = vals[n - 1] - vals[0];
      return numQ({
        text: `Grafikte ${n} günlük ortalama günlük değişim kaç adettir? (Son ile ilk değerin farkını gün aralığına böl.)`,
        viz,
        ans: total / (n - 1),
        positive: false,
        wrong: [total, vals[n - 1], total / (n - 1) + 1, total / (n - 1) - 1],
        sol: [`İlk değer $${vals[0]}$, son değer $${vals[n - 1]}$. Fark: $${tex(total)}$`, `${n} gün arasında ${n - 1} aralık var.`, `Günlük değişim: $${tex(total)} \\div ${n - 1} = ${tex(total / (n - 1))}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Olasılık
const olasilik: Lesson = {
  id: 'ort-olasilik',
  goal: 'Eş olasılıklı çıktılarda bir olayın olasılığını kesirle yazabilir, olasılığın 0 ile 1 arasında olduğunu ve tümleyen olayın olasılığını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir zar atacaksın. Hangi sayının geleceğini bilemezsin. Ama bazı sonuçların daha olası olduğunu söyleyebilirsin: çift gelmek "7 gelmekten" çok daha olasıdır.\n\n"Ne kadar olası?" sorusuna sayıyla yanıt vermek istiyoruz.',
      viz: { t: 'dots', groups: [6], perRow: 3, labels: ['6 yüz'] },
    },
    {
      k: 'explain',
      text: 'Sonucu önceden bilinmeyen işe **deney** denir: zar atmak. Deneyin her olası sonucu bir **çıktı**dır: $1, 2, 3, 4, 5, 6$.\n\nİstediğimiz çıktılardan oluşan gruba **olay** denir. "Çift gelmesi" olayı: $2, 4, 6$.',
      viz: { t: 'table', head: ['Terim', 'Zar örneği'], rows: [['Deney', 'Zar atmak'], ['Çıktılar', '$1, 2, 3, 4, 5, 6$'], ['Olay: çift gelmesi', '$2, 4, 6$']] },
    },
    {
      k: 'explain',
      text: 'Zarın altı yüzünün gelme şansı eşittir. Bu çıktılar **eş olasılıklıdır**. Bütünü 6 eşit parçaya böl, istenen 3 parçayı say:\n\n$$P(\\text{çift}) = \\frac{3}{6} = \\frac{1}{2}$$',
      viz: { t: 'frac', items: [{ n: 3, d: 6, label: 'çift: 3/6' }], shape: 'pie' },
      rule: 'Eş olasılıklı çıktılarda $P(\\text{olay}) = \\dfrac{\\text{istenen çıktı sayısı}}{\\text{tüm çıktı sayısı}}$.',
    },
    {
      k: 'quiz',
      text: 'Bir torbada 3 kırmızı ve 5 mavi bilye var. Torbadan rastgele çekilen bilyenin kırmızı olma olasılığı kaçtır?',
      viz: { t: 'dots', groups: [3, 5], perRow: 5, labels: ['kırmızı', 'mavi'], tones: ['err', 'info'] },
      options: ['$\\frac{3}{5}$', '$\\frac{5}{8}$', '$\\frac{3}{8}$', '$\\frac{8}{3}$'],
      answer: 2,
      why: 'Tüm çıktılar $3 + 5 = 8$ bilye. İstenen 3 kırmızı. Olasılık $\\frac{3}{8}$. $\\frac{3}{5}$ yalnız maviye bölmektir; paydaya bütün alınmaz.',
    },
    {
      k: 'example',
      text: '1\'den 20\'ye kadar numaralı kartlardan biri çekiliyor. Kartın 4\'ün katı olma olasılığı kaçtır?',
      viz: {
        t: 'dyn',
        param: { label: 'Katı aranan sayı', min: 2, max: 10, value: 4 },
        view: (v) => ({ t: 'table', rows: [0, 10].map((o) => Array.from({ length: 10 }, (_, i) => (o + i + 1) % v === 0 ? { s: `${o + i + 1}`, tone: 'acc' as const } : `${o + i + 1}`)) }),
        caption: (v) => `${v}'${['', '', 'nin', 'ün', 'ün', 'in', 'nın', 'nin', 'in', 'un', 'un'][v]} katları: $${Array.from({ length: Math.floor(20 / v) }, (_, i) => (i + 1) * v).join(', ')}$. Olasılık $\\frac{${Math.floor(20 / v)}}{20}$.`,
        play: true,
      },
      lines: ['Tüm çıktılar: $20$ kart.', 'İstenen: $4, 8, 12, 16, 20$. Bunlar $5$ kart.', 'Olasılık: $\\frac{5}{20}$', 'Sadeleştir: $\\frac{1}{4}$'],
    },
    {
      k: 'explain',
      text: 'Olasılık hiçbir zaman $0$\'dan küçük, $1$\'den büyük olmaz: istenen çıktı sayısı, tüm çıktı sayısını aşamaz.\n\n**İmkânsız** olay: hiç çıktı yok, olasılık $0$. **Kesin** olay: bütün çıktılar istenen, olasılık $1$.',
      viz: { t: 'numline', min: 0, max: 1, step: 0.25, labelEvery: 2, marks: [{ x: 0, label: 'imkânsız', tone: 'err' }, { x: 0.5, label: '1/2' }, { x: 1, label: 'kesin', tone: 'ok' }] },
      rule: '$0 \\le P \\le 1$. İmkânsız olayın olasılığı $0$, kesin olayın olasılığı $1$\'dir.',
    },
    {
      k: 'input',
      text: 'Bir zar atılıyor. Üst yüze gelen sayının $7$\'den küçük olma olasılığı kaçtır?',
      viz: { t: 'numline', min: 0, max: 8, step: 1, labelEvery: 1, marks: [{ x: 1 }, { x: 2 }, { x: 3 }, { x: 4 }, { x: 5 }, { x: 6 }, { x: 7, label: '7', tone: 'warn' }] },
      answer: 1,
      hints: ['Zarın hangi yüzleri 7\'den küçüktür?', 'Altı yüzün hepsi 7\'den küçük. İstenen çıktı sayısı kaç?'],
      solution: 'Tüm çıktılar 6 ve hepsi istenen: $\\frac{6}{6} = 1$. Bu kesin bir olaydır.',
    },
    {
      k: 'explain',
      viz: {
        t: 'dyn',
        param: { label: 'İstenen çıktı sayısı', min: 0, max: 6, value: 1 },
        view: (v) => ({ t: 'frac', items: [{ n: v, d: 6, label: `olur: ${v}/6` }, { n: 6 - v, d: 6, label: `olmaz: ${6 - v}/6`, tone: 'info' }] }),
        caption: (v) => `$\\frac{${v}}{6} + \\frac{${6 - v}}{6} = 1$`,
      },
      text: 'Bir olay ya olur ya olmaz. Olmama durumuna **tümleyen** olay denir. İkisinin olasılığı toplamı bütünü, yani $1$\'i verir.\n\nÖrnek: zarda 6 gelme olasılığı $\\frac{1}{6}$, gelmeme olasılığı $1 - \\frac{1}{6} = \\frac{5}{6}$.',
      rule: 'Tümleyen olay: $P(\\text{olmaması}) = 1 - P(\\text{olması})$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      viz: {
        t: 'dyn',
        param: { label: 'Atış sayısı', min: 1, max: 12, value: 6 },
        view: (v) => ({ t: 'chart', kind: 'bar', short: true, yMax: 100, unit: '%', data: [{ label: 'en az bir 6', value: Math.round(100 * (1 - (5 / 6) ** v)), tone: 'ok' }, { label: 'hiç 6 yok', value: 100 - Math.round(100 * (1 - (5 / 6) ** v)), tone: 'info' }] }),
        caption: (v) => `${v} atışta en az bir 6 gelme olasılığı yaklaşık yüzde ${Math.round(100 * (1 - (5 / 6) ** v))}. Hiçbir zaman yüzde 100 olmaz.`,
        play: true,
      },
      text: 'Formül yalnız çıktılar eş olasılıklıysa çalışır. "Yarın yağmur yağar ya da yağmaz" iki çıktıdır ama olasılık $\\frac{1}{2}$ değildir.\n\nBir de şu yanılgı: 6 atışta mutlaka bir kez 6 gelmez. Her atış öncekinden bağımsızdır.',
    },
    {
      k: 'quiz',
      text: 'Bir yarışı kazanma olasılığı $\\frac{2}{7}$. Yarışı kazanmama olasılığı kaçtır?',
      options: ['$\\frac{5}{7}$', '$\\frac{2}{7}$', '$\\frac{7}{5}$', '$\\frac{3}{7}$'],
      answer: 0,
      why: 'Kazanmama, kazanmanın tümleyenidir: $1 - \\frac{2}{7} = \\frac{5}{7}$. $\\frac{7}{5}$ olamaz: olasılık $1$\'den büyük olmaz.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1654',
      who: 'Blaise Pascal ve Pierre de Fermat',
      text: 'Bir zar oyunu yarıda kesilirse ortadaki para nasıl paylaşılmalı? Pascal ve Fermat bu soruyu mektuplaşarak çözdü.\n\nÇözüm için olası bütün sonuçları saydılar. Olasılık kuramı böyle doğdu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'grid', w: 10, h: 10, rects: [{ x: 0, y: 0, w: 10, h: 3, tone: 'info', label: '30 kare: yağış' }], note: '100 benzer günün 30\'unda yağmur yağar.' },
      text: 'Hava durumundaki "yağış ihtimali yüzde 30" bir olasılıktır. Sigorta şirketleri primi, kazanın olasılığına göre belirler.\n\nOyunlardaki nadir eşya düşme oranı ve ilaç denemeleri de olasılıkla hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: { t: 'numline', min: 0, max: 1, step: 1 / 6, labelEvery: 6, marks: [{ x: 0, label: 'imkânsız', tone: 'err' }, { x: 1 / 3, label: 'P', tone: 'acc' }, { x: 1, label: 'kesin', tone: 'ok' }], jumps: [{ from: 1 / 3, to: 1, label: '1 − P', tone: 'info' }] },
      text: '- $P = \\frac{\\text{istenen çıktı}}{\\text{tüm çıktı}}$ (eş olasılıklı).\n- $0 \\le P \\le 1$. İmkânsız: $0$, kesin: $1$.\n- Tümleyen: $1 - P$.\n\nKarıştırma: payda tüm çıktıdır, yalnız "istenmeyenler" değil.',
    },
  ],
  gens: [
    // balls in a bag
    (r, lv) => {
      const colors = r.shuffle(['kırmızı', 'mavi', 'yeşil', 'sarı']);
      if (lv === 1) {
        const a = r.int(1, 8);
        const b = r.int(1, 8);
        return fracQ({
          text: `Bir torbada ${a} ${colors[0]} ve ${b} ${colors[1]} bilye var. Rastgele çekilen bilyenin ${colors[0]} olma olasılığı kaçtır?`,
          ans: [a, a + b],
          wrong: [[a, b], [b, a + b], [a, a + b + 1]],
          sol: [`Tüm çıktılar: $${a} + ${b} = ${a + b}$ bilye.`, `İstenen: $${a}$ bilye.`, `Olasılık: $\\frac{${a}}{${a + b}}$, sade hâli yanıttır.`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 7);
        const b = r.int(2, 7);
        const c = r.int(2, 7);
        return fracQ({
          text: `Bir torbada ${a} ${colors[0]}, ${b} ${colors[1]} ve ${c} ${colors[2]} bilye var. Çekilen bilyenin ${colors[2]} **olmama** olasılığı kaçtır?`,
          ans: [a + b, a + b + c],
          wrong: [[c, a + b + c], [a + b, c], [a, a + b + c], [b, a + b + c]],
          sol: [`Tüm çıktılar: $${a} + ${b} + ${c} = ${a + b + c}$.`, `${colors[2][0].toUpperCase() + colors[2].slice(1)} olmayan: $${a} + ${b} = ${a + b}$.`, `Olasılık: $\\frac{${a + b}}{${a + b + c}}$, sade hâli yanıttır.`],
        });
      }
      const a = r.int(2, 6);
      const b = r.int(3, 8);
      const add = r.int(2, 5);
      return fracQ({
        text: `Bir torbada ${a} ${colors[0]} ve ${b} ${colors[1]} bilye var. Torbaya ${add} ${colors[0]} bilye daha konuyor. Çekilen bilyenin ${colors[0]} olma olasılığı kaçtır?`,
        ans: [a + add, a + b + add],
        wrong: [[a, a + b], [a + add, a + b], [add, a + b + add], [a + add, b]],
        sol: [`Yeni ${colors[0]} sayısı: $${a} + ${add} = ${a + add}$.`, `Yeni toplam: $${a + b} + ${add} = ${a + b + add}$.`, `Olasılık: $\\frac{${a + add}}{${a + b + add}}$, sade hâli yanıttır.`],
      });
    },
    // dice and cards
    (r, lv) => {
      if (lv === 1) {
        const kinds: [string, (x: number) => boolean][] = [
          ['çift', (x) => x % 2 === 0],
          ['tek', (x) => x % 2 === 1],
          ['$3$\'ten büyük', (x) => x > 3],
          ['asal', (x) => [2, 3, 5].includes(x)],
          ['$3$\'ün katı', (x) => x % 3 === 0],
        ];
        const [name, f] = r.pick(kinds);
        const cnt = [1, 2, 3, 4, 5, 6].filter(f).length;
        return fracQ({
          text: `Bir zar atılıyor. Üst yüze gelen sayının ${name} olma olasılığı kaçtır?`,
          ans: [cnt, 6],
          wrong: [[cnt, 5], [6 - cnt, 6], [1, 6], [cnt + 1, 6]],
          sol: ['Tüm çıktılar: $1, 2, 3, 4, 5, 6$. Yani 6 çıktı.', `İstenen çıktı sayısı: $${cnt}$.`, `Olasılık: $\\frac{${cnt}}{6}$, sade hâli yanıttır.`],
        });
      }
      if (lv === 2) {
        const N = r.pick([20, 30, 40, 50]);
        const k = r.pick([3, 4, 5, 6, 7]);
        const cnt = Math.floor(N / k);
        return fracQ({
          text: `1 ile ${N} arasında (ikisi dahil) numaralı kartlardan biri çekiliyor. Kartın $${k}$ sayısının katı olma olasılığı kaçtır?`,
          ans: [cnt, N],
          wrong: [[cnt, N + 1], [N - cnt, N], [cnt + 1, N], [k, N]],
          sol: [`Tüm çıktılar: $${N}$ kart.`, `$${k}$ sayısının katları: $${k}, ${2 * k}, \\dots, ${cnt * k}$. Bunlar $${cnt}$ tane.`, `Olasılık: $\\frac{${cnt}}{${N}}$, sade hâli yanıttır.`],
        });
      }
      const t = r.int(4, 10);
      const geq = r.bool();
      let cnt = 0;
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (geq ? a + b >= t : a + b === t) cnt++;
      return fracQ({
        text: `İki zar birlikte atılıyor. Üst yüzlerdeki sayıların toplamının ${geq ? `${t}'den büyük ya da ${t}'ye eşit` : `${t}`} olma olasılığı kaçtır?`,
        ans: [cnt, 36],
        wrong: [[cnt, 12], [cnt, 6], [cnt + 1, 36], [36 - cnt, 36]],
        sol: ['Her zar için 6 çıktı var: tüm çıktılar $6 \\cdot 6 = 36$.', `Toplamı ${geq ? `en az ${t}` : `${t}`} yapan çiftleri say: $${cnt}$ çift.`, `Olasılık: $\\frac{${cnt}}{36}$, sade hâli yanıttır.`],
      });
    },
    // complement and certainty
    (r, lv) => {
      if (lv === 1) {
        const q = r.int(4, 12);
        const p = r.int(1, q - 1);
        return fracQ({
          text: `Bir olayın olma olasılığı $\\frac{${p}}{${q}}$. Bu olayın olmama olasılığı kaçtır?`,
          ans: [q - p, q],
          wrong: [[p, q], [q, q - p], [q - p, p], [1, q]],
          sol: ['Olmama olasılığı, olma olasılığının tümleyenidir.', `$1 - \\frac{${p}}{${q}} = \\frac{${q} - ${p}}{${q}} = \\frac{${q - p}}{${q}}$`],
        });
      }
      if (lv === 2) {
        const p = r.int(1, 19) * 5;
        return numQ({
          text: `Hava durumuna göre yarın yağmur yağma olasılığı yüzde ${p}. Yağmur yağmama olasılığı yüzde kaçtır?`,
          ans: 100 - p,
          wrong: [p, 100 - p + 10, 100 + p, p / 2],
          fmt: (x) => `$\\%${tex(x)}$`,
          sol: ['Yağmur yağması ve yağmaması birlikte tüm durumları kapsar: toplam yüzde 100.', `$100 - ${p} = ${100 - p}$`],
        });
      }
      const q = r.pick([5, 8, 10]);
      const T = q * r.int(3, 8);
      const p = r.int(1, q - 1);
      const mine = T - (T * p) / q;
      return numQ({
        text: `Bir torbada ${T} bilye var. Çekilen bilyenin kırmızı **olmama** olasılığı $\\frac{${p}}{${q}}$. Torbada kaç kırmızı bilye vardır?`,
        ans: mine,
        wrong: [(T * p) / q, T - mine + 1, p, T / q],
        sol: [`Kırmızı olma olasılığı: $1 - \\frac{${p}}{${q}} = \\frac{${q - p}}{${q}}$`, `Kırmızı bilye sayısı: $${T} \\cdot \\frac{${q - p}}{${q}} = ${mine}$`],
      });
    },
  ],
};

export default [ortalama, grafikler, olasilik] satisfies Lesson[];
