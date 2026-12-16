// Ortaokul · Ondalık gösterim ve yüzde
import type { Lesson } from '../types';
import { mcq, numQ } from '../../core/q';
import { gcd, tex } from '../../core/num';

const zeros = (x: number) => x.toFixed(3).replace('.', '{,}');

// ---------------------------------------------------------------- Ondalık gösterim
const ondalik: Lesson = {
  id: 'ort-ondalik',
  goal: 'Ondalık sayıyı okuyup basamaklarını söyleyebilir, kesirle ondalık arasında geçiş yapabilir ve ondalık sayıları karşılaştırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir ekmek 2 TL 50 kuruş. Etikette **2,50** yazar.\n\n1 TL, 100 kuruştur. Virgülden sonraki sayı, bütünün küçük parçalarını gösterir. Bu parçaları nasıl okuyacağız?`,
      viz: {
        t: 'grid',
        w: 32,
        h: 10,
        rects: [
          { x: 0, y: 0, w: 10, h: 10, label: '1 TL' },
          { x: 11, y: 0, w: 10, h: 10, label: '1 TL' },
          { x: 22, y: 0, w: 5, h: 10, tone: 'info', label: '50 kr' },
        ],
        note: 'Her küçük kare 1 kuruş.',
      },
    },
    {
      k: 'explain',
      text: `Bir bütünü 10 eşit parçaya böl. Bir parçaya **onda bir** denir:\n\n$$\\frac{1}{10} = 0{,}1$$\n\nVirgülden sonraki ilk basamak onda birleri sayar. Sürgüyü oynat.`,
      viz: {
        t: 'dyn',
        param: { label: 'Boyalı parça', min: 1, max: 9, value: 3 },
        view: (v) => ({ t: 'frac', items: [{ n: v, d: 10, label: `${v}/10` }] }),
        caption: (v) => `$\\frac{${v}}{10} = ${tex(v / 10)}$`,
        play: true,
      },
      rule: `Onda bir: $\\frac{1}{10} = 0{,}1$. Virgülden sonraki ilk basamak onda birleri sayar.`,
    },
    {
      k: 'explain',
      text: `Bütünü 100 eşit parçaya böl. Bir parça **yüzde bir**dir: $\\frac{1}{100} = 0{,}01$.\n\n1000 parçada bir parça **binde bir**dir: $\\frac{1}{1000} = 0{,}001$.\n\nKarede 3 sıra ve 4 kare boyalı: $0{,}3 + 0{,}04 = 0{,}34$.`,
      viz: {
        t: 'dyn',
        param: { label: 'Boyalı kare', min: 2, max: 100, step: 2, value: 34 },
        view: (v) => {
          const rows = Math.floor(v / 10);
          const rest = v % 10;
          const rects: { x: number; y: number; w: number; h: number; tone?: 'info' }[] = [];
          if (rows > 0) rects.push({ x: 0, y: 0, w: 10, h: rows });
          if (rest > 0) rects.push({ x: 0, y: rows, w: rest, h: 1, tone: 'info' });
          return { t: 'grid', w: 10, h: 10, rects };
        },
        caption: (v) => `${Math.floor(v / 10)} sıra ve ${v % 10} kare: $${tex(v / 100)}$`,
        play: true,
      },
      rule: `Yüzde bir: $\\frac{1}{100} = 0{,}01$. Binde bir: $\\frac{1}{1000} = 0{,}001$.`,
    },
    {
      k: 'quiz',
      text: `Boyalı bölüm hangi sayıyı gösteriyor?`,
      viz: {
        t: 'grid',
        w: 10,
        h: 10,
        rects: [
          { x: 0, y: 0, w: 10, h: 2 },
          { x: 0, y: 2, w: 7, h: 1, tone: 'info' },
        ],
      },
      options: ['$2{,}7$', '$0{,}27$', '$0{,}072$', '$0{,}72$'],
      answer: 1,
      why: `2 tam sıra $= 0{,}2$ (2 onda bir). Ayrıca 7 küçük kare $= 0{,}07$. Toplam $0{,}27$.`,
    },
    {
      k: 'explain',
      text: `Virgül, bütünle küçük parçaları ayırır. Virgülün solu **bütün**, sağı **ondalık kısım**dır.\n\n$3{,}472$ sayısında 3 bütün, 4 onda bir, 7 yüzde bir, 2 binde bir vardır.`,
      viz: {
        t: 'table',
        head: ['Birler', 'Onda bir', 'Yüzde bir', 'Binde bir'],
        rows: [['$3$', '$4$', '$7$', '$2$']],
      },
      rule: `Virgülden sonra sırayla: onda bir, yüzde bir, binde bir basamağı.`,
    },
    {
      k: 'explain',
      text: `Paydası 10, 100 veya 1000 olan kesir kolayca ondalık olur. Paydadaki sıfır sayısı kadar basamak yaz.\n\n$\\frac{7}{10} = 0{,}7$\n\n$\\frac{23}{100} = 0{,}23$\n\n$\\frac{5}{100} = 0{,}05$ (iki basamak için başa $0$ gelir)\n\nTersi de doğrudur: $0{,}45 = \\frac{45}{100}$.`,
      viz: {
        t: 'table',
        head: ['Kesir', 'Paydada sıfır', 'Ondalık'],
        rows: [
          ['$\\frac{7}{10}$', '1', '$0{,}7$'],
          ['$\\frac{23}{100}$', '2', '$0{,}23$'],
          ['$\\frac{5}{100}$', '2', { s: '$0{,}05$', tone: 'warn' }],
          ['$\\frac{45}{100}$', '2', '$0{,}45$'],
        ],
      },
      rule: `Paydadaki sıfır sayısı, virgülden sonraki basamak sayısıdır: $\\frac{5}{100} = 0{,}05$.`,
    },
    {
      k: 'example',
      text: `$0{,}45$ sayısını sade kesir olarak yaz.`,
      viz: {
        t: 'grid',
        w: 10,
        h: 10,
        rects: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((g) => ({ x: (g % 2) * 5, y: Math.floor(g / 2), w: 5, h: 1, tone: (g + Math.floor(g / 2)) % 2 === 0 ? ('acc' as const) : ('info' as const) })),
        note: '45 kare = 5 karelik 9 grup',
      },
      lines: [`Virgülden sonra 2 basamak var: payda $100$.`, `$0{,}45 = \\frac{45}{100}$`, `Pay ve paydayı $5$'e böl: $\\frac{9}{20}$`, `$9$ ile $20$'nin ortak böleni yok: kesir sadedir.`],
    },
    {
      k: 'input',
      text: `$\\frac{7}{20}$ kesrini ondalık sayı olarak yaz.`,
      viz: { t: 'frac', items: [{ n: 7, d: 20, label: '7/20' }] },
      answer: '0,35',
      hints: [`Önce paydayı $100$ yap. $20$ ile hangi sayıyı çarparsan $100$ olur?`, `$20 \\cdot 5 = 100$. Payı da $5$ ile çarp.`],
      solution: `$\\frac{7}{20} = \\frac{7 \\cdot 5}{20 \\cdot 5} = \\frac{35}{100} = 0{,}35$`,
    },
    {
      k: 'explain',
      text: `$0{,}5$ ile $0{,}45$ sayısından hangisi büyük? Basamak sayısını eşitle: $0{,}5 = 0{,}50$. Sağa sıfır eklemek değeri değiştirmez.\n\n$50$ yüzde bir, $45$ yüzde birden büyüktür. Yani $0{,}5 > 0{,}45$. Uzun yazılan sayı büyük olmak zorunda değildir.`,
      viz: {
        t: 'numline',
        min: 0.4,
        max: 0.6,
        step: 0.01,
        labelEvery: 5,
        marks: [
          { x: 0.45, label: '0,45' },
          { x: 0.5, label: '0,5', tone: 'info' },
        ],
      },
      rule: `Ondalık sayıları karşılaştırırken basamak sayısını eşitle (sağa sıfır ekle), sonra soldan sağa bak.`,
    },
    {
      k: 'quiz',
      text: `Hangisi en büyüktür? Basamak tablosuna bak.`,
      viz: {
        t: 'table',
        head: ['Birler', 'Onda bir', 'Yüzde bir', 'Binde bir'],
        rows: [
          ['0', '7', '5', ''],
          ['0', '7', '9', ''],
          ['0', '8', '', ''],
          ['0', '0', '8', '5'],
        ],
      },
      options: ['$0{,}75$', '$0{,}79$', '$0{,}8$', '$0{,}085$'],
      answer: 2,
      why: `Üç basamağa tamamla: $0{,}750$, $0{,}790$, $0{,}800$, $0{,}085$. En büyüğü $0{,}800$, yani $0{,}8$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1585',
      who: 'Simon Stevin',
      text: `Hollandalı Stevin, "Onda" adlı küçük kitabında ondalık kesirleri tüccarlara ve ölçümcülere anlattı. Paranın ve ölçülerin onluk olmasını önerdi.\n\nOndalık kesirleri Semerkant'ta Kâşî daha önce (1427 dolayı) kullanmıştı. Avrupa'da yayılması Stevin iledir.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Ondalık sayı her yerde var: fiyat ($12{,}50$ TL), ağırlık ($2{,}5$ kg), boy ($1{,}75$ m), vücut ısısı ($36{,}6$ derece).\n\n100 metre koşusunun dünya rekoru $9{,}58$ saniyedir. Binde bir saniyeler bile sonucu belirler.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Virgülden sonra: onda bir, yüzde bir, binde bir.\n- Paydası 10, 100, 1000 olan kesir, paydadaki sıfır sayısı kadar basamakla yazılır.\n- Karşılaştırırken basamak sayısını eşitle.\n\nKarıştırma: $0{,}5$ ile $0{,}05$ farklıdır. İlki onda bir, ikincisi yüzde bir.`,
      viz: {
        t: 'grid',
        w: 21,
        h: 10,
        rects: [
          { x: 0, y: 0, w: 5, h: 10, label: '0,5' },
          { x: 11, y: 0, w: 10, h: 10, tone: 'dim' },
          { x: 11, y: 0, w: 5, h: 1, tone: 'info' },
        ],
        note: 'Solda 0,5 (50 kare), sağda 0,05 (5 kare)',
      },
    },
  ],
  gens: [
    // fraction with denominator 10, 100, 1000 to decimal
    (r, lv) => {
      const d = lv === 1 ? 10 : lv === 2 ? 100 : 1000;
      const n = lv === 1 ? r.int(1, 9) : lv === 2 ? r.int(1, 99) : r.int(1, 999);
      const z = Math.round(Math.log10(d));
      const ans = n / d;
      return numQ({
        text: `$\\frac{${n}}{${d}}$ kesrinin ondalık yazılışı hangisidir?`,
        ans,
        wrong: [n / (d * 10), n / (d / 10), (n * 10) / d],
        sol: [`Paydada ${z} sıfır var: virgülden sonra ${z} basamak yazılır.`, `Pay $${n}$. Basamak yetmezse başa sıfır konur.`, `$\\frac{${n}}{${d}} = ${tex(ans)}$`],
      });
    },
    // place value of a digit after the comma
    (r, lv) => {
      const nd = lv;
      const digs = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, nd + 1);
      const dec = digs.slice(1);
      const p = r.int(1, nd);
      const dig = dec[p - 1];
      const names = ['onda bir', 'yüzde bir', 'binde bir'];
      const ans = dig / 10 ** p;
      return numQ({
        text: `$${digs[0]}{,}${dec.join('')}$ sayısında $${dig}$ rakamının basamak değeri kaçtır?`,
        ans,
        wrong: [dig, dig / 10 ** (p + 1), dig * 10, p > 1 ? dig / 10 ** (p - 1) : dig / 100],
        sol: [`$${dig}$ rakamı virgülden sonra ${p}. basamakta: ${names[p - 1]} basamağı.`, `${dig} tane ${names[p - 1]}: $${tex(ans)}$`],
      });
    },
    // the greatest or the smallest decimal
    (r, lv) => {
      const a = r.int(1, 9);
      let b = r.int(1, 9);
      if (b === a) b = (b % 9) + 1;
      const pool = [`${a}`, `${a}${b}`, `${b}${a}`, `0${a}${b}`, `${b}`, `${a}0${b}`];
      const pick = r.shuffle(pool).slice(0, 5);
      const vals = pick.map((s) => Number('0.' + s));
      const big = lv === 1 ? true : r.bool();
      const target = big ? Math.max(...vals) : Math.min(...vals);
      const show = (x: number) => `$${tex(x)}$`;
      const rightIdx = vals.indexOf(target);
      const wrong = vals.filter((_, i) => i !== rightIdx).map(show);
      return mcq({
        text: big ? 'Hangisi **en büyük** sayıdır?' : 'Hangisi **en küçük** sayıdır?',
        right: show(target),
        wrong,
        sol: [`Üç basamağa tamamla: ${vals.map((x) => `$${zeros(x)}$`).join(' ; ')}`, `${big ? 'En büyüğü' : 'En küçüğü'} $${zeros(target)}$, yani $${tex(target)}$.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Ondalık sayılarla işlemler
const ondalikIslem: Lesson = {
  id: 'ort-ondalik-islem',
  goal: 'Ondalık sayılarla toplama, çıkarma, çarpma ve bölme yapabilir, 10, 100, 1000 ile çarpma ve bölmede virgülü kaydırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Markette 12,50 TL'lik süt ve 7,75 TL'lik peynir aldın. Kasada toplam kaç lira ödersin?\n\nOndalık sayılarla işlem, tam sayılarla işleme benzer. Tek dikkat edilecek şey virgüldür.`,
      viz: {
        t: 'numline',
        min: 0,
        max: 22,
        labelEvery: 5,
        jumps: [
          { from: 0, to: 12.5, label: 'süt 12,50' },
          { from: 12.5, to: 20.25, label: 'peynir 7,75', tone: 'info' },
        ],
        marks: [{ x: 20.25, label: '?', tone: 'warn' }],
      },
    },
    {
      k: 'explain',
      text: `Toplarken ve çıkarırken **virgülleri alt alta yaz**. Böylece onda birler onda birlerle, yüzde birler yüzde birlerle toplanır.\n\nEksik basamağa $0$ yaz.`,
      viz: {
        t: 'table',
        head: ['', 'Onlar', 'Birler', 'Onda bir', 'Yüzde bir'],
        rows: [
          ['', '1', '2,', '5', '0'],
          ['+', '', '7,', '7', '5'],
          ['=', { s: '2', tone: 'acc' }, { s: '0,', tone: 'acc' }, { s: '2', tone: 'acc' }, { s: '5', tone: 'acc' }],
        ],
      },
      rule: `Toplama ve çıkarmada virgülleri alt alta yaz; eksik basamağa sıfır koy.`,
    },
    {
      k: 'quiz',
      text: `$3{,}6 + 0{,}45$ işleminin sonucu kaçtır?`,
      viz: {
        t: 'table',
        head: ['', 'Birler', 'Onda bir', 'Yüzde bir'],
        rows: [
          ['', '3,', '6', { s: '0', tone: 'dim' }],
          ['+', '0,', '4', '5'],
          ['=', '?', '?', '?'],
        ],
      },
      options: ['$0{,}81$', '$4{,}5$', '$4{,}05$', '$8{,}1$'],
      answer: 2,
      why: `$3{,}60 + 0{,}45 = 4{,}05$. $0{,}81$ ve $8{,}1$, virgülleri hizalamadan çıkar. $4{,}5$ ise yüzde bir basamağını yok sayar.`,
    },
    {
      k: 'explain',
      text: `$0{,}3 \\cdot 0{,}2$ nedir? Birim kareyi 100 küçük kareye böl. Genişlik $0{,}3$, yükseklik $0{,}2$ olan dikdörtgen 6 küçük kareyi kaplar. Her kare yüzde birdir: sonuç $0{,}06$.\n\nVirgülsüz çarp: $3 \\cdot 2 = 6$. Çarpanlarda $1 + 1 = 2$ basamak var: sonuçta da 2.`,
      viz: {
        t: 'dyn',
        param: { label: 'Genişlik (onda bir)', min: 1, max: 10, value: 3 },
        view: (v) => ({ t: 'grid', w: 10, h: 10, rects: [{ x: 0, y: 0, w: v, h: 2 }] }),
        caption: (v) => `$${tex(v / 10)} \\cdot 0{,}2 = ${tex((v * 2) / 100)}$: ${v * 2} küçük kare.`,
        play: true,
      },
      rule: `Çarparken virgülü yok say, çarp. Çarpanlardaki toplam ondalık basamak kadar basamağı sağdan ayır.`,
    },
    {
      k: 'example',
      text: `$2{,}4 \\cdot 0{,}35$ işlemini yap.`,
      viz: {
        t: 'table',
        head: ['Sayı', 'Virgülsüz', 'Ondalık basamak'],
        rows: [
          ['$2{,}4$', '$24$', '1'],
          ['$0{,}35$', '$35$', '2'],
          [{ s: 'Çarpım', tone: 'acc' }, { s: '$840$', tone: 'acc' }, { s: '3', tone: 'acc' }],
        ],
      },
      lines: [`Virgülleri yok say: $24 \\cdot 35 = 840$`, `$2{,}4$ için 1 basamak, $0{,}35$ için 2 basamak: toplam 3.`, `Sağdan 3 basamak ayır: $0{,}840$`, `Sondaki sıfır atılır: $0{,}84$`],
    },
    {
      k: 'input',
      text: `$1{,}5 \\cdot 0{,}6$ işleminin sonucu kaçtır?`,
      viz: {
        t: 'grid',
        w: 20,
        h: 10,
        rects: [
          { x: 0, y: 0, w: 10, h: 6 },
          { x: 10, y: 0, w: 5, h: 6, tone: 'info' },
        ],
        note: 'Her 10×10 kare 1 birim; boyalı: 1,5 × 0,6',
      },
      answer: '0,9',
      hints: [`Virgülleri yok say: $15 \\cdot 6$ kaç eder?`, `$15 \\cdot 6 = 90$. Çarpanlarda toplam 2 ondalık basamak var.`],
      solution: `$15 \\cdot 6 = 90$. Sağdan 2 basamak ayır: $0{,}90 = 0{,}9$`,
    },
    {
      k: 'explain',
      text: `Bölmede böleni **tam sayı yap**. Bölen ile bölüneni aynı sayıyla çarparsan bölüm değişmez. Kesirde pay ve paydayı aynı sayıyla çarpmak gibi:\n\n$$\\frac{4{,}8}{0{,}6} = \\frac{48}{6} = 8$$`,
      viz: {
        t: 'dyn',
        param: { label: '0,6 adım sayısı', min: 1, max: 8, value: 3 },
        view: (v) => ({
          t: 'numline',
          min: 0,
          max: 5,
          step: 0.2,
          labelEvery: 5,
          jumps: Array.from({ length: v }, (_, i) => ({ from: Number((0.6 * i).toFixed(1)), to: Number((0.6 * (i + 1)).toFixed(1)) })),
          marks: [{ x: 4.8, label: '4,8', tone: 'info' }],
        }),
        caption: (v) => `$${v} \\cdot 0{,}6 = ${tex(Number((0.6 * v).toFixed(1)))}$${v === 8 ? ': 4,8 içinde tam 8 tane 0,6 var.' : ''}`,
        play: true,
      },
      rule: `Bölmede bölen ile bölüneni aynı sayıyla (10, 100, ...) çarp; bölen tam sayı olunca böl.`,
    },
    {
      k: 'example',
      text: `$7{,}5 \\div 0{,}25$ işlemini yap.`,
      viz: {
        t: 'table',
        head: ['', 'Bölünen', 'Bölen'],
        rows: [
          ['Önce', '$7{,}5$', '$0{,}25$'],
          ['$\\cdot 100$', '$750$', { s: '$25$', tone: 'ok' }],
        ],
      },
      lines: [`Bölen $0{,}25$: 2 basamak var. İkisini $100$ ile çarp.`, `$7{,}5 \\cdot 100 = 750$ ve $0{,}25 \\cdot 100 = 25$`, `$750 \\div 25 = 30$`, `Kontrol: $0{,}25 \\cdot 30 = 7{,}5$`],
    },
    {
      k: 'explain',
      text: `$10$, $100$, $1000$ ile çarparken virgül, sıfır sayısı kadar **sağa** kayar. Bölerken **sola** kayar. Basamak yetmezse sıfır eklenir.\n\nSürgüyü oynat.`,
      viz: {
        t: 'dyn',
        param: { label: 'Sıfır sayısı', min: 1, max: 3, value: 2 },
        view: (v) => {
          const cols = ['Bin', 'Yüz', 'On', 'Bir', '0,1', '0,01'];
          const row = (shift: number): string[] => {
            const out = ['', '', '', '', '', ''];
            const digits = ['3', '4', '7'];
            digits.forEach((d, i) => (out[3 - shift + i] = d));
            for (let i = 3 - shift + 3; i <= 3; i++) out[i] = '0';
            return out;
          };
          return {
            t: 'table',
            head: ['', ...cols],
            rows: [
              ['$3{,}47$', ...row(0)],
              [`$\\cdot ${10 ** v}$`, ...row(v).map((s, i) => (i === 3 ? { s, tone: 'acc' as const } : s))],
            ],
          };
        },
        caption: (v) => `$3{,}47 \\cdot ${10 ** v} = ${tex(Math.round(347 * 10 ** v) / 100)}$; $3{,}47 \\div ${10 ** v} = ${tex(347 / 10 ** (v + 2))}$. Virgül ${v} basamak kaydı.`,
      },
      rule: `$10^n$ ile çarpınca virgül $n$ basamak sağa, bölünce $n$ basamak sola kayar.`,
    },
    {
      k: 'quiz',
      text: `$0{,}052 \\cdot 100$ işleminin sonucu kaçtır?`,
      viz: {
        t: 'table',
        head: ['Birler', 'Onda bir', 'Yüzde bir', 'Binde bir'],
        rows: [['0', '0', '5', '2']],
      },
      options: ['$0{,}00052$', '$0{,}52$', '$5{,}2$', '$52$'],
      answer: 2,
      why: `$100$ iki sıfırlıdır: virgül 2 basamak sağa kayar. $0{,}052$ sayısından $5{,}2$ olur. $0{,}52$ virgülü 1 basamak, $52$ ise 3 basamak kaydırmaktır.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1424 – 1427',
      who: 'Gıyâseddin Cemşîd el-Kâşî',
      text: `Kâşî, Semerkant'ta Uluğ Bey'in rasathanesinde çalıştı. $\\pi$ sayısını 16 ondalık basamağa kadar doğru hesapladı.\n\n"Hesabın Anahtarı" adlı kitabında ondalık kesirlerle işlem yapmayı düzenli biçimde anlattı.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Market fişi, benzin istasyonu, döviz bürosu: hepsi ondalık işlem yapar. 3 kg elmanın fiyatı $3 \\cdot 12{,}50 = 37{,}50$ TL'dir.\n\nHesap makinesi de virgülü senin yerine hizalar. Sonucun mantıklı olup olmadığına sen bakarsın.`,
      viz: {
        t: 'numline',
        min: 0,
        max: 40,
        step: 2.5,
        labelEvery: 4,
        jumps: [
          { from: 0, to: 12.5, label: '1 kg' },
          { from: 12.5, to: 25, label: '2 kg' },
          { from: 25, to: 37.5, label: '3 kg' },
        ],
        marks: [{ x: 37.5, label: '37,50', tone: 'ok' }],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Toplama, çıkarma: virgülleri alt alta yaz.\n- Çarpma: virgülsüz çarp, basamakları say.\n- Bölme: böleni tam sayı yap.\n- $10$, $100$, $1000$: virgülü kaydır.\n\nKarıştırma: çarpmada virgülleri **hizalamazsın**, toplamada hizalarsın.`,
    },
  ],
  gens: [
    // add or subtract
    (r, lv) => {
      const da = lv === 1 ? 1 : 2;
      const db = lv === 3 ? r.pick([1, 2]) : 1;
      const range = (d: number) => (d === 1 ? [11, 99] : lv === 3 ? [101, 4999] : [101, 999]);
      const m = Math.max(da, db);
      let va = r.int(range(da)[0], range(da)[1]) * 10 ** (m - da);
      let vb = r.int(range(db)[0], range(db)[1]) * 10 ** (m - db);
      const sub = lv > 1 && r.bool();
      if (sub && va < vb) [va, vb] = [vb, va];
      const ans = (sub ? va - vb : va + vb) / 10 ** m;
      const slip = Math.abs(sub ? va / 10 ** (m - da) - vb / 10 ** (m - db) : va / 10 ** (m - da) + vb / 10 ** (m - db)) / 10 ** m;
      const pad = (v: number) => (v / 10 ** m).toFixed(m).replace('.', '{,}');
      return numQ({
        text: `$${tex(va / 10 ** m)} ${sub ? '-' : '+'} ${tex(vb / 10 ** m)}$ işleminin sonucu kaçtır?`,
        ans,
        wrong: [slip, ans * 10, ans / 10],
        sol: ['Virgülleri alt alta getir, eksik basamağa sıfır yaz.', `$${pad(va)} ${sub ? '-' : '+'} ${pad(vb)}$`, `Sonuç: $${tex(ans)}$`],
      });
    },
    // multiply
    (r, lv) => {
      let ia: number, da: number, ib: number, db: number;
      if (lv === 1) {
        [ia, da, ib, db] = [r.int(2, 9), 1, r.int(2, 9), 1];
      } else if (lv === 2) {
        [ia, da, ib, db] = [r.int(11, 99), 1, r.int(2, 9), 0];
      } else {
        const two = r.bool();
        [ia, da, ib, db] = [two ? r.int(101, 999) : r.int(11, 99), two ? 2 : 1, r.int(11, 99), 1];
      }
      const ans = (ia * ib) / 10 ** (da + db);
      return numQ({
        text: `$${tex(ia / 10 ** da)} \\cdot ${tex(ib / 10 ** db)}$ işleminin sonucu kaçtır?`,
        ans,
        wrong: [ans * 10, ans / 10, (ia * ib) / 10 ** Math.max(da, db)],
        sol: [`Virgülleri yok say: $${ia} \\cdot ${ib} = ${ia * ib}$`, `Ondalık basamak sayısı: $${da} + ${db} = ${da + db}$`, `Sağdan ${da + db} basamak ayır: $${tex(ans)}$`],
      });
    },
    // divide by a decimal
    (r, lv) => {
      let d: number, q: number, scale: number, divisor: number, dividend: number, x: number;
      if (lv === 1) {
        d = r.int(2, 9);
        q = r.int(2, 12);
        scale = 10;
        divisor = d / 10;
        dividend = (d * q) / 10;
        x = d * q;
      } else if (lv === 2) {
        d = r.pick([4, 5, 8, 12, 15, 25]);
        q = r.int(2, 20);
        scale = 100;
        divisor = d / 100;
        dividend = (d * q) / 100;
        x = d * q;
      } else {
        d = r.int(2, 9);
        const big = r.int(11, 99);
        q = big % 10 === 0 ? big + 1 : big;
        scale = 10;
        divisor = d / 10;
        dividend = (d * q) / 100;
        x = (d * q) / 10;
      }
      const ans = lv === 3 ? q / 10 : q;
      return numQ({
        text: `$\\frac{${tex(dividend)}}{${tex(divisor)}}$ işleminin sonucu kaçtır?`,
        ans,
        wrong: [ans * 10, ans / 10, ans * 100],
        sol: [`Böleni tam sayı yap: bölen ve bölüneni $${scale}$ ile çarp.`, `$${tex(dividend)} \\cdot ${scale} = ${tex(x)}$ ve $${tex(divisor)} \\cdot ${scale} = ${tex(divisor * scale)}$`, `$${tex(x)} \\div ${tex(divisor * scale)} = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Yüzde
const yuzde: Lesson = {
  id: 'ort-yuzde',
  goal: 'Yüzdenin 100 üzerinden bir oran olduğunu bilir, kesir, ondalık ve yüzde arasında geçiş yapar, bir sayının yüzdesini bulursun.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Telefonun pili "yüzde 80" diyor. Mağaza "yüzde 30 indirim" yazıyor. Sınavda "yüzde 90 doğru" yaptın.\n\nHer yerde aynı kelime var: **yüzde**. Bu, bir şeyi 100 üzerinden söylemektir.`,
      viz: {
        t: 'frac',
        items: [
          { n: 8, d: 10, label: '%80' },
          { n: 3, d: 10, label: '%30', tone: 'err' },
          { n: 9, d: 10, label: '%90', tone: 'ok' },
        ],
      },
    },
    {
      k: 'explain',
      text: `**Yüzde**, "100'de kaç" demektir. Bütün 100 eşit parçaya bölünür. Yüzde 35, bu parçaların 35'idir. Yazılışı: $\\%35$.\n\nSürgüyü oynat.`,
      viz: {
        t: 'dyn',
        param: { label: 'Yüzde', min: 5, max: 100, step: 5, value: 35 },
        view: (v) => {
          const rows = Math.floor(v / 10);
          const rest = v % 10;
          const rects: { x: number; y: number; w: number; h: number }[] = [];
          if (rows > 0) rects.push({ x: 0, y: 0, w: 10, h: rows });
          if (rest > 0) rects.push({ x: 0, y: rows, w: rest, h: 1 });
          return { t: 'grid', w: 10, h: 10, rects };
        },
        caption: (v) => `$\\%${v} = \\frac{${v}}{100} = ${tex(v / 100)}$`,
        play: true,
      },
      rule: `Yüzde $p$, 100'de $p$ demektir: $\\%p = \\frac{p}{100}$.`,
    },
    {
      k: 'explain',
      text: `Yüzde, kesir ve ondalık aynı sayının üç yazılışıdır.\n\nYüzdeden ondalığa: 100'e böl (virgül 2 basamak sola). Ondalıktan yüzdeye: 100 ile çarp (virgül 2 basamak sağa).`,
      viz: {
        t: 'table',
        head: ['Yüzde', 'Kesir', 'Ondalık'],
        rows: [
          ['$\\%50$', '$\\frac{1}{2}$', '$0{,}5$'],
          ['$\\%25$', '$\\frac{1}{4}$', '$0{,}25$'],
          ['$\\%10$', '$\\frac{1}{10}$', '$0{,}1$'],
          ['$\\%75$', '$\\frac{3}{4}$', '$0{,}75$'],
        ],
      },
      rule: `Ondalıktan yüzdeye 100 ile çarp, yüzdeden ondalığa 100'e böl: $0{,}07 = \\%7$.`,
    },
    {
      k: 'quiz',
      text: `$0{,}07$ sayısı yüzde kaçtır?`,
      options: ['$\\%70$', '$\\%0{,}7$', '$\\%7$', '$\\%0{,}07$'],
      answer: 2,
      why: `100 ile çarp: $0{,}07 \\cdot 100 = 7$. Yani $\\%7$. $\\%70$ virgülü bir basamak fazla kaydırmaktır.`,
    },
    {
      k: 'example',
      text: `$\\frac{3}{5}$ kesri yüzde kaçtır?`,
      viz: {
        t: 'grid',
        w: 10,
        h: 10,
        rects: [
          { x: 0, y: 0, w: 2, h: 10, label: '1/5' },
          { x: 2, y: 0, w: 2, h: 10, label: '1/5' },
          { x: 4, y: 0, w: 2, h: 10, label: '1/5' },
        ],
        note: 'Her beşte bir: 20 kare',
      },
      lines: [`Yüzde, paydası 100 olan kesirdir. Paydayı $100$ yap.`, `$5 \\cdot 20 = 100$: pay ve paydayı $20$ ile çarp.`, `$\\frac{3}{5} = \\frac{60}{100}$`, `Payda 100 olunca pay yüzdeyi verir: $\\%60$`],
    },
    {
      k: 'input',
      text: `$\\frac{9}{25}$ kesri yüzde kaçtır? Yalnız sayıyı yaz.`,
      viz: { t: 'frac', items: [{ n: 9, d: 25, label: '9/25' }] },
      answer: 36,
      unit: '%',
      hints: [`Paydayı $100$ yap. $25$ ile hangi sayıyı çarparsan $100$ olur?`, `$25 \\cdot 4 = 100$. Payı da $4$ ile çarp.`],
      solution: `$\\frac{9}{25} = \\frac{36}{100}$. Yani $\\%36$.`,
    },
    {
      k: 'explain',
      text: `Bir sayının yüzdesini bulmak için yüzdeyi ondalığa çevir ve çarp.\n\n$200$ sayısının $\\%30$'u: $\\%30 = 0{,}3$ olduğundan\n\n$$200 \\cdot 0{,}3 = 60$$\n\nKısa yol: $\\%10$ bir sayının onda biridir. $200$'ün $\\%10$'u $20$, $\\%30$'u $60$.`,
      viz: {
        t: 'dyn',
        param: { label: 'Yüzde', min: 10, max: 100, step: 10, value: 30, unit: '%' },
        view: (v) => ({ t: 'frac', items: [{ n: v / 10, d: 10, label: `%${v}` }] }),
        caption: (v) => `Her parça $\\%10 \\to 20$. $200$'ün $\\%${v}$'${({ 10: 'u', 20: 'si', 30: 'u', 40: 'ı', 50: 'si', 60: 'ı', 70: 'i', 80: 'i', 90: 'ı', 100: 'ü' } as Record<number, string>)[v] ?? 'i'}: $200 \\cdot ${tex(v / 100)} = ${2 * v}$`,
        play: true,
      },
      rule: `Bir sayının $\\%p$'si = sayı $\\cdot \\frac{p}{100}$.`,
    },
    {
      k: 'example',
      text: `$360$ sayısının $\\%15$'ini bul.`,
      viz: {
        t: 'table',
        head: ['Yüzde', 'Değer'],
        rows: [
          ['$\\%100$', '$360$'],
          ['$\\%10$', '$36$'],
          ['$\\%5$', '$18$'],
          [{ s: '$\\%15$', tone: 'acc' }, { s: '$54$', tone: 'acc' }],
        ],
      },
      lines: [`$\\%10 = 360 \\div 10 = 36$`, `$\\%5$, $\\%10$'un yarısıdır: $36 \\div 2 = 18$`, `$\\%15 = \\%10 + \\%5 = 36 + 18 = 54$`, `Kontrol: $360 \\cdot 0{,}15 = 54$`],
    },
    {
      k: 'input',
      text: `$250$ sayısının $\\%20$'si kaçtır?`,
      viz: { t: 'frac', items: [{ n: 1, d: 5, label: '%20' }] },
      answer: 50,
      hints: [`$\\%20$'yi ondalık yaz.`, `$\\%20 = 0{,}2$. Şimdi $250$ ile çarp.`],
      solution: `$\\%20 = 0{,}2$. $250 \\cdot 0{,}2 = 50$`,
    },
    {
      k: 'quiz',
      text: `Sınıfta 30 öğrenci var, 12'si gözlüklü. Gözlüklü öğrenciler sınıfın yüzde kaçıdır?`,
      viz: { t: 'dots', groups: [12, 18], perRow: 6, labels: ['gözlüklü 12', 'gözlüksüz 18'], tones: ['acc', 'dim'] },
      options: ['$\\%12$', '$\\%40$', '$\\%25$', '$\\%60$'],
      answer: 1,
      why: `$\\frac{12}{30} = \\frac{2}{5} = \\frac{40}{100}$. Yani $\\%40$. $\\%60$, gözlüksüz 18 öğrencinin oranıdır.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1. yüzyıl',
      who: 'İmparator Augustus dönemi',
      text: `Roma'da açık artırmayla satılan mallardan yüzde bir vergi alınırdı. Adı *centesima* idi: "yüzde bir".\n\n"Yüzde" sözü buradan gelir. % işareti ise yüzyıllar sonra İtalyan tüccarların kısaltmalarından doğdu.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Pil göstergesi, mağaza indirimi, sınav başarısı, nüfus artışı, seçim sonuçları: hepsi yüzde ile söylenir.\n\nYüzde, farklı büyüklükleri karşılaştırmayı kolaylaştırır. 20 sorudan 15 ile 40 sorudan 28 doğru: $\\%75$ ile $\\%70$.`,
      viz: {
        t: 'chart',
        kind: 'bar',
        data: [
          { label: '15/20', value: 75 },
          { label: '28/40', value: 70, tone: 'info' },
        ],
        unit: '%',
        yMax: 100,
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Yüzde $p$ demek 100'de $p$ demektir: $\\frac{p}{100}$.\n- Ondalıktan yüzdeye 100 ile çarp.\n- Sayının yüzdesi: sayı $\\cdot$ ondalık.\n\nKarıştırma: $\\%50 = \\frac{1}{2}$ ama $\\frac{1}{50} = \\%2$.`,
      viz: {
        t: 'grid',
        w: 21,
        h: 10,
        rects: [
          { x: 0, y: 0, w: 5, h: 10, label: '%50' },
          { x: 11, y: 0, w: 10, h: 10, tone: 'dim' },
          { x: 11, y: 0, w: 2, h: 1, tone: 'info' },
        ],
        note: 'Solda %50 = 1/2, sağda %2 = 1/50',
      },
    },
  ],
  gens: [
    // fraction to percent
    (r, lv) => {
      const n = lv === 1 ? r.pick([2, 4, 5, 10]) : lv === 2 ? r.pick([4, 5, 20, 25, 50]) : r.pick([4, 8, 20, 25, 40]);
      let k = lv === 3 ? r.int(1, 2 * n - 1) : r.int(1, n - 1);
      if (k === n) k = n + 1;
      const ans = (100 * k) / n;
      return numQ({
        text: `$\\frac{${k}}{${n}}$ kesri yüzde kaçtır?`,
        ans,
        fmt: (x) => `$\\%${tex(x)}$`,
        wrong: [k / n, k, ans / 10, 100 - ans],
        sol: [`Payı paydaya böl: $\\frac{${k}}{${n}} = ${tex(k / n)}$`, `100 ile çarp: $${tex(k / n)} \\cdot 100 = ${tex(ans)}$`, `Yanıt: yüzde $${tex(ans)}$`],
      });
    },
    // the percent of a number
    (r, lv) => {
      const p = r.pick(lv === 1 ? [10, 20, 25, 50] : lv === 2 ? [5, 15, 30, 40, 60, 75] : [12, 35, 45, 16, 28, 8]);
      const step = 100 / gcd(p, 100);
      const n = step * r.int(lv === 1 ? 2 : 3, lv === 1 ? 8 : 12);
      const [gen, noun] = r.pick([
        ['liranın', 'lira'],
        ['öğrencinin', 'öğrenci'],
        ['kitabın', 'kitap'],
      ]);
      const ans = (n * p) / 100;
      return numQ({
        text: `$${n}$ ${gen} yüzde ${p} kadarı kaç ${noun} eder?`,
        ans,
        wrong: [n * p, n - ans, (n * p) / 10, n + ans],
        sol: [`Yüzde $${p} = ${tex(p / 100)}$`, `$${n} \\cdot ${tex(p / 100)} = ${tex(ans)}$`],
      });
    },
    // what percent is the part of the whole
    (r, lv) => {
      const whole = r.pick(lv === 1 ? [10, 20, 25, 50] : lv === 2 ? [4, 5, 8, 40, 80] : [8, 16, 40, 80, 200]);
      const part = r.int(1, whole - 1);
      const name = r.pick(['Ece', 'Can', 'Elif', 'Ali', 'Deniz']);
      const ans = (100 * part) / whole;
      return numQ({
        text: `${name} ${whole} sorudan ${part} tanesini doğru yaptı. Doğru oranı yüzde kaçtır?`,
        ans,
        fmt: (x) => `$\\%${tex(x)}$`,
        wrong: [100 - ans, part, part / whole, ans / 10],
        sol: [`Oran: $\\frac{${part}}{${whole}} = ${tex(part / whole)}$`, `100 ile çarp: $${tex(part / whole)} \\cdot 100 = ${tex(ans)}$`, `Doğru oranı yüzde $${tex(ans)}$.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Yüzde hesapları
const yuzdeHesap: Lesson = {
  id: 'ort-yuzde-hesap',
  goal: 'Çarpan yöntemiyle artış, azalış, indirim ve KDV hesaplayabilir, yüzdesi verilen sayının tamamını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir ayakkabı 400 TL. Mağaza "yüzde 25 indirim" yapıyor. Kasada kaç lira ödersin?\n\nİndirim, zam ve vergi hep aynı soruyu sorar: eski fiyat bilinir, yüzde bilinir, yeni fiyat nedir?`,
      viz: {
        t: 'frac',
        items: [
          { n: 4, d: 4, label: '400 TL', tone: 'info' },
          { n: 1, d: 4, label: '%25 ind.', tone: 'err' },
        ],
      },
    },
    {
      k: 'explain',
      text: `**İndirim**, fiyattan düşen kısımdır. $400$ TL'de $\\%25$: $400 \\cdot 0{,}25 = 100$ TL düşer. Kalan: $300$ TL.\n\nKısa yol: fiyatın $\\%75$'i kalır. $400 \\cdot 0{,}75 = 300$. Bu $0{,}75$ sayısına **çarpan** denir.`,
      viz: {
        t: 'dyn',
        param: { label: 'Değişim (eksi: indirim)', min: -75, max: 75, step: 25, value: -25, unit: '%' },
        view: (v) => ({
          t: 'chart',
          kind: 'bar',
          data: [
            { label: 'Eski', value: 400, tone: 'info' },
            { label: 'Yeni', value: (400 * (100 + v)) / 100, tone: v < 0 ? 'err' : 'ok' },
          ],
          unit: 'TL',
          yMax: 700,
        }),
        caption: (v) =>
          v === 0
            ? 'Değişim yok: çarpan $1$.'
            : `$\\%${Math.abs(v)}$ ${v < 0 ? 'indirim' : 'zam'}: çarpan $${tex((100 + v) / 100)}$, $400 \\cdot ${tex((100 + v) / 100)} = ${(400 * (100 + v)) / 100}$ TL`,
        play: true,
      },
      rule: `$\\%p$ artışın çarpanı $1 + \\frac{p}{100}$, $\\%p$ azalışın çarpanı $1 - \\frac{p}{100}$'dür.`,
    },
    {
      k: 'quiz',
      text: `Bir ürüne yüzde 30 zam yapılıyor. Eski fiyat hangi sayıyla çarpılırsa yeni fiyat bulunur?`,
      options: ['$0{,}3$', '$0{,}7$', '$1{,}03$', '$1{,}3$'],
      answer: 3,
      why: `Zamda eski fiyat tamamen kalır ve $\\%30$ eklenir: $1 + 0{,}3 = 1{,}3$. $0{,}7$ indirimin çarpanıdır.`,
    },
    {
      k: 'example',
      text: `$600$ TL'lik bir monta yüzde 15 indirim yapılıyor. Yeni fiyat kaç TL?`,
      viz: {
        t: 'chart',
        kind: 'bar',
        data: [
          { label: 'Eski', value: 600, tone: 'info' },
          { label: 'İndirim', value: 90, tone: 'err' },
          { label: 'Yeni', value: 510, tone: 'acc' },
        ],
        unit: 'TL',
      },
      lines: [`İndirimde fiyatın yüzde $100 - 15 = 85$'i kalır.`, `Çarpan: $1 - 0{,}15 = 0{,}85$`, `Yeni fiyat: $600 \\cdot 0{,}85 = 510$ TL`, `Kontrol: indirim $600 \\cdot 0{,}15 = 90$. $600 - 90 = 510$`],
    },
    {
      k: 'input',
      text: `$240$ TL'lik bir ürüne yüzde 15 zam geliyor. Yeni fiyat kaç TL olur?`,
      viz: {
        t: 'frac',
        items: [
          { n: 20, d: 20, label: '240 TL', tone: 'info' },
          { n: 3, d: 20, label: 'zam %15', tone: 'warn' },
        ],
      },
      answer: 276,
      unit: 'TL',
      hints: [`Zam çarpanını bul: $1 + 0{,}15$.`, `Çarpan $1{,}15$. Şimdi $240$ ile çarp.`],
      solution: `$240 \\cdot 1{,}15 = 276$ TL`,
    },
    {
      k: 'example',
      text: `**KDV** (katma değer vergisi), fiyata eklenen vergidir. KDV hariç fiyatı $250$ TL olan ürüne yüzde 20 KDV ekleniyor. Kaç TL ödenir?`,
      viz: {
        t: 'chart',
        kind: 'bar',
        data: [
          { label: 'KDV hariç', value: 250, tone: 'info' },
          { label: 'KDV', value: 50, tone: 'warn' },
          { label: 'Ödenen', value: 300, tone: 'acc' },
        ],
        unit: 'TL',
      },
      lines: [`KDV, fiyata eklenen yüzde 20'dir: bir zam gibi.`, `Çarpan: $1 + 0{,}20 = 1{,}20$`, `Ödenecek: $250 \\cdot 1{,}20 = 300$ TL`, `Kontrol: KDV $250 \\cdot 0{,}2 = 50$. $250 + 50 = 300$`],
    },
    {
      k: 'explain',
      text: `Bazen yüzdenin sonucu bilinir, **tamamı** sorulur. Bir sayının $\\%20$'si $30$ ise sayı kaçtır?\n\n$\\%20 \\to 30$ ise $\\%10 \\to 15$ ve $\\%100 \\to 150$.\n\nAynı sonuç: sayı $\\cdot\\, 0{,}2 = 30$ olduğundan sayı $= 30 \\div 0{,}2 = 150$.`,
      viz: {
        t: 'dyn',
        param: { label: 'Yüzde', min: 10, max: 100, step: 10, value: 20, unit: '%' },
        view: (v) => ({ t: 'frac', items: [{ n: v / 10, d: 10, label: `%${v}` }] }),
        caption: (v) => `Her parça $\\%10 \\to 15$. $\\%${v} \\to ${(v / 10) * 15}$${v === 100 ? ': sayının tamamı.' : ''}`,
        play: true,
      },
      rule: `Bir sayının $\\%p$'si $a$ ise sayı $= a \\div \\frac{p}{100}$.`,
    },
    {
      k: 'input',
      text: `Bir sayının $\\%40$'ı $28$'dir. Sayı kaçtır?`,
      viz: { t: 'frac', items: [{ n: 4, d: 10, label: '%40 = 28' }] },
      answer: 70,
      hints: [`$\\%40 = 0{,}4$. Sayı $\\cdot\\, 0{,}4 = 28$.`, `Sayıyı bulmak için $28$'i $0{,}4$'e böl.`],
      solution: `$28 \\div 0{,}4 = 70$. Kontrol: $70 \\cdot 0{,}4 = 28$`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Art arda gelen yüzdeler **toplanmaz**. İkinci yüzde, yeni fiyat üzerinden hesaplanır.\n\n$100$ TL'ye yüzde 20 zam yapılırsa $120$ TL olur. Sonra yüzde 20 indirim, $120$'nin yüzde 20'sidir: $24$ TL düşer. Fiyat $96$ TL olur, $100$ değil.`,
      viz: {
        t: 'dyn',
        param: { label: 'Zam ve indirim', min: 0, max: 40, step: 5, value: 20, unit: '%' },
        view: (v) => ({
          t: 'chart',
          kind: 'bar',
          data: [
            { label: 'Başta', value: 100, tone: 'info' },
            { label: 'Zamlı', value: 100 + v, tone: 'ok' },
            { label: 'İndirimli', value: 100 - (v * v) / 100, tone: 'err' },
          ],
          unit: 'TL',
          yMax: 140,
        }),
        caption: (v) => `$\\%${v}$ zam, sonra $\\%${v}$ indirim: $100 \\to ${100 + v} \\to ${tex(100 - (v * v) / 100)}$ TL`,
        play: true,
      },
      rule: `Art arda yüzdeler toplanmaz, çarpanlar çarpılır: $1{,}20 \\cdot 0{,}80 = 0{,}96$.`,
    },
    {
      k: 'quiz',
      text: `$200$ TL'lik ürüne önce yüzde 50 zam, sonra yüzde 50 indirim yapılıyor. Son fiyat kaç TL'dir?`,
      options: ['$200$', '$100$', '$250$', '$150$'],
      answer: 3,
      why: `$200 \\cdot 1{,}5 = 300$. Sonra $300 \\cdot 0{,}5 = 150$. Zam ve indirim birbirini yok etmez: $200$ ve $100$ yanlıştır.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1. yüzyıl',
      who: 'İmparator Augustus dönemi',
      text: `Roma'da satılan mallardan yüzde bir vergi alınırdı: *centesima*. Yani fiyata bağlı, yüzdeyle hesaplanan vergi iki bin yıldan eskidir.\n\nBugünkü KDV de fiyatın bir yüzdesidir. Mantık aynıdır: fiyat $\\cdot$ çarpan.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Etikette "yüzde 30 indirim", faturada "KDV dahil", bankada "yüzde 40 faiz", haberde "enflasyon yüzde 50": hepsi çarpanla hesaplanır.\n\nİndirimli fiyatı kafadan bulmak için $\\%10$'u hesapla, sonra topla veya çıkar. Tahtada: $80$ TL'ye $\\%30$ indirim.`,
      viz: {
        t: 'table',
        head: ['Adım', 'TL'],
        rows: [
          ['$\\%10 = 80 \\div 10$', '$8$'],
          ['$\\%30 = 3 \\cdot 8$', '$24$'],
          [{ s: '$80 - 24$', tone: 'acc' }, { s: '$56$', tone: 'acc' }],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Zam çarpanı: $1 + \\frac{p}{100}$. İndirim çarpanı: $1 - \\frac{p}{100}$.\n- KDV eklenen yüzdedir.\n- Sayının tamamı: sonucu ondalığa böl.\n- Art arda yüzdeler çarpılır.\n\nKarıştırma: $\\%20$ zam ve $\\%20$ indirim, eski fiyatı vermez.`,
      viz: {
        t: 'table',
        head: ['Değişim', 'Çarpan'],
        rows: [
          ['$\\%20$ zam', '$1{,}20$'],
          ['$\\%20$ indirim', '$0{,}80$'],
          [{ s: 'İkisi art arda', tone: 'warn' }, { s: '$0{,}96$', tone: 'warn' }],
        ],
      },
    },
  ],
  gens: [
    // price after a discount, a rise or a tax
    (r, lv) => {
      const kind = lv === 3 ? r.pick(['indirim', 'zam', 'kdv']) : r.pick(['indirim', 'zam']);
      const p = kind === 'kdv' ? r.pick([10, 20]) : r.pick(lv === 1 ? [10, 20, 25, 50] : lv === 2 ? [5, 15, 30, 40, 60, 75] : [12, 35, 45, 16, 8, 28]);
      const step = 100 / gcd(p, 100);
      const price = step * (Math.ceil(40 / step) + r.int(0, 10));
      const up = kind !== 'indirim';
      const mult = (100 + (up ? p : -p)) / 100;
      const ans = price * mult;
      const item = r.pick(['ayakkabı', 'mont', 'çanta', 'kitap', 'telefon kılıfı']);
      const text =
        kind === 'indirim'
          ? `Fiyatı $${price}$ TL olan bir ${item} için yüzde ${p} indirim yapılıyor. Yeni fiyat kaç TL olur?`
          : kind === 'zam'
            ? `Fiyatı $${price}$ TL olan bir ${item}, yüzde ${p} zamla satılacak. Yeni fiyat kaç TL olur?`
            : `KDV hariç fiyatı $${price}$ TL olan bir ${item} için yüzde ${p} KDV ekleniyor. Kaç TL ödenir?`;
      return numQ({
        text,
        ans,
        wrong: [(price * p) / 100, price * (up ? (100 - p) / 100 : (100 + p) / 100), up ? price + p : price - p],
        unit: 'TL',
        sol: [`Çarpan: $1 ${up ? '+' : '-'} ${tex(p / 100)} = ${tex(mult)}$`, `$${price} \\cdot ${tex(mult)} = ${tex(ans)}$ TL`],
      });
    },
    // find the whole from a part
    (r, lv) => {
      if (lv < 3) {
        const p = r.pick(lv === 1 ? [10, 20, 25, 50] : [5, 15, 30, 40, 60, 75]);
        const step = 100 / gcd(p, 100);
        const whole = step * r.int(2, lv === 1 ? 8 : 12);
        const a = (whole * p) / 100;
        return numQ({
          text: `Bir sayının yüzde ${p} kadarı $${a}$ eder. Sayının tamamı kaçtır?`,
          ans: whole,
          wrong: [(a * p) / 100, a + p, a * p, a / p],
          sol: [`Yüzde $${p} = ${tex(p / 100)}$`, `Sayı $\\cdot ${tex(p / 100)} = ${a}$`, `Sayı $= ${a} \\div ${tex(p / 100)} = ${whole}$`],
        });
      }
      const p = r.pick([10, 20, 25, 30, 40, 60]);
      const step = 100 / gcd(p, 100);
      const whole = step * (Math.ceil(40 / step) + r.int(0, 10));
      const sale = (whole * (100 - p)) / 100;
      const item = r.pick(['ayakkabı', 'mont', 'çanta', 'kitap']);
      return numQ({
        text: `Yüzde ${p} indirimle $${sale}$ TL'ye satılan bir ${item}, indirimden önce kaç TL idi?`,
        ans: whole,
        unit: 'TL',
        wrong: [(sale * (100 + p)) / 100, sale + p, (sale * p) / 100, sale - p],
        sol: [`İndirimde fiyatın yüzde ${100 - p}'i kalır: çarpan $${tex((100 - p) / 100)}$`, `İlk fiyat $\\cdot ${tex((100 - p) / 100)} = ${sale}$`, `İlk fiyat $= ${sale} \\div ${tex((100 - p) / 100)} = ${whole}$ TL`],
      });
    },
    // two percents in a row
    (r, lv) => {
      const ps = [5, 10, 15, 20, 25, 30, 40, 50];
      const a = lv === 1 ? r.pick([10, 20, 25, 50]) : r.pick(ps);
      let b = lv === 1 ? a : r.pick(ps);
      if (lv > 1 && b === a) b = ps[(ps.indexOf(a) + 1) % ps.length];
      const first = r.bool();
      const order = first ? `önce yüzde ${a} zam, sonra yüzde ${b} indirim` : `önce yüzde ${b} indirim, sonra yüzde ${a} zam`;
      const m1 = (100 + a) / 100;
      const m2 = (100 - b) / 100;
      if (lv < 3) {
        const price = 400 * r.int(1, 5);
        const ans = (price * (100 + a) * (100 - b)) / 10000;
        return numQ({
          text: `Fiyatı $${price}$ TL olan bir ürüne ${order} yapılıyor. Son fiyat kaç TL olur?`,
          ans,
          unit: 'TL',
          wrong: [price, (price * (100 + a - b)) / 100, (price * (100 + a)) / 100, (price * (100 - b)) / 100],
          sol: [`Zam çarpanı $${tex(m1)}$, indirim çarpanı $${tex(m2)}$.`, `Çarpanlar çarpılır: $${price} \\cdot ${tex(m1)} \\cdot ${tex(m2)} = ${tex(ans)}$ TL`, 'Yüzdeler toplanmaz.'],
        });
      }
      const ans = ((100 + a) * (100 - b)) / 100;
      return numQ({
        text: `Bir ürüne ${order} yapılıyor. Son fiyat, ilk fiyatın yüzde kaçıdır?`,
        ans,
        fmt: (x) => `$\\%${tex(x)}$`,
        wrong: [100, 100 + a - b, 100 + a, 100 - b],
        sol: [`Zam çarpanı $${tex(m1)}$, indirim çarpanı $${tex(m2)}$.`, `$${tex(m1)} \\cdot ${tex(m2)} = ${tex(ans / 100)}$`, `Son fiyat ilk fiyatın yüzde $${tex(ans)}$'ıdır.`],
      });
    },
  ],
};

export default [ondalik, ondalikIslem, yuzde, yuzdeHesap] satisfies Lesson[];
