// Ortaokul · Tam sayılar ve rasyonel sayılar
import type { Lesson, NumLine } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, lcm, simp, tex } from '../../core/num';
import type { Frac } from '../../core/num';

/** a number in parentheses when it is negative: 5, (-3) */
const sg = (n: number) => (n < 0 ? `(${tex(n)})` : tex(n));
/** the minus sign for labels in drawings */
const mn = (n: number) => (n < 0 ? '−' : '') + Math.abs(n);
const sfr = (n: number, d: number) => (n < 0 ? `\\left(${fr(n, d)}\\right)` : fr(n, d));
const rawFr = (x: number, d: number) => `${x < 0 ? '-' : ''}\\frac{${Math.abs(x)}}{${d}}`;
/** a decimal for drawing labels: −2,5 */
const dl = (n: number) => mn(n).replace('.', ',');
/** a thermometer laid on its side, from −10 to 10 degrees: the column reaches t (blue below zero, red above) */
const thermo = (t: number): NumLine => ({
  t: 'numline',
  min: -10,
  max: 10,
  labelEvery: 2,
  ranges: [{ from: -10, to: t, tone: t < 0 ? 'info' : 'err' }],
  marks: [{ x: t, label: `${dl(t)} °C`, tone: t < 0 ? 'info' : 'err' }],
});

// ---------------------------------------------------------------- Negatif sayılar
const negatif: Lesson = {
  id: 'ort-negatif',
  goal: 'Negatif sayıları günlük hayatta tanır, sayı doğrusunda yerleştirir, karşılaştırır ve zıt işaretlisini bulursun.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Kış gecesi termometre sıfırın altına iner: $-5$ derece. Bankada hesabın eksiye düşebilir: $-40$ TL borç. Ölü Deniz kıyısı, deniz seviyesinin yaklaşık 430 metre altındadır.\n\nSıfırın altını göstermek için yeni sayılar gerekir. Termometreyi oynat.`,
      viz: {
        t: 'dyn',
        param: { label: 'Sıcaklık', min: -10, max: 10, value: -5, unit: '°C' },
        view: (v) => thermo(v),
        caption: (v) => (v < 0 ? `Sıfırın ${-v} derece altı: $${tex(v)}$ °C` : v === 0 ? `Tam sıfır: $0$ °C` : `Sıfırın ${v} derece üstü: $${v}$ °C`),
        play: true,
      },
    },
    {
      k: 'explain',
      text: `Sıfırın solundaki sayılara **negatif sayı** denir. Başına eksi işareti konur: $-1$, $-2$, $-3$. Sıfırın sağındakiler **pozitif sayı**dır: $1$, $2$, $3$.\n\n$0$ ne pozitif ne negatiftir. Sayı doğrusunda $-3$ üç adım sola gidilen yerdir.`,
      viz: { t: 'numline', min: -5, max: 5, marks: [{ x: -3, label: '−3', tone: 'info' }] },
      rule: `Sıfırın solundaki sayılar negatif, sağındakiler pozitiftir. Sıfır ikisi de değildir.`,
    },
    {
      k: 'explain',
      text: `Doğal sayılar, onların eksi işaretlileri ve sıfır birlikte **tam sayılar** kümesini oluşturur. Kümenin simgesi $\\mathbb{Z}$'dir ("zet" diye okunur).\n\n$$\\dots, -3, -2, -1, 0, 1, 2, 3, \\dots$$\n\n$2{,}5$ ve $\\frac{1}{2}$ tam sayı değildir: iki çentiğin arasına düşerler.`,
      viz: {
        t: 'numline',
        min: -4,
        max: 4,
        marks: [...[-3, -2, -1, 0, 1, 2, 3].map((x) => ({ x, tone: 'info' as const })), { x: 0.5, label: '1/2', tone: 'err' }, { x: 2.5, label: '2,5', tone: 'err' }],
      },
      rule: `Tam sayılar: $\\mathbb{Z} = \\{\\dots, -2, -1, 0, 1, 2, \\dots\\}$.`,
    },
    {
      k: 'quiz',
      text: `Hangisi tam sayı **değildir**?`,
      options: ['$-4$', '$2{,}5$', '$0$', '$7$'],
      answer: 1,
      why: `$-4$, $0$ ve $7$ tam sayıdır. $2{,}5$ iki tam sayının arasında kalır: $2$ ile $3$.`,
    },
    {
      k: 'explain',
      text: `Sayı doğrusunda sağa gittikçe sayılar büyür. Sağdaki sayı her zaman büyüktür.\n\n$-1$, $-4$'ün sağındadır. O hâlde $-1 > -4$. Negatif sayıda **sıfıra yakın olan büyüktür**.`,
      viz: { t: 'numline', min: -5, max: 2, marks: [{ x: -4, label: '−4' }, { x: -1, label: '−1', tone: 'info' }] },
      rule: `Sayı doğrusunda sağdaki sayı büyüktür: $-1 > -4$. Negatiflerde sıfıra yakın olan büyüktür.`,
    },
    {
      k: 'quiz',
      text: `Hangisi en büyüktür?`,
      options: ['$-7$', '$-10$', '$-2$', '$-5$'],
      answer: 2,
      why: `Dördü de negatif. Sıfıra en yakın olan $-2$ en büyüktür. $-10$ en küçüktür: sıfırdan en uzaktır.`,
    },
    {
      k: 'explain',
      text: `Sıfırdan aynı uzaklıkta, ters yöndeki iki sayıya **zıt işaretli** (ters) sayılar denir. $3$ ile $-3$ böyledir.\n\n$a$ sayısının zıt işaretlisi $-a$'dır. $-(-3) = 3$. Sürgüyü oynat.`,
      viz: {
        t: 'dyn',
        param: { label: 'Sayı', min: -6, max: 6, value: -3 },
        view: (v) => ({
          t: 'numline',
          min: -6,
          max: 6,
          marks: [{ x: v, label: mn(v), tone: 'info' }, { x: -v, label: mn(-v), tone: 'warn' }],
        }),
        caption: (v) => `$${tex(v)}$ sayısının zıt işaretlisi $${tex(-v)}$`,
        play: true,
      },
      rule: `$a$ sayısının zıt işaretlisi $-a$'dır. $-(-a) = a$.`,
    },
    {
      k: 'example',
      text: `$-3,\\ 5,\\ -8,\\ 0,\\ 2$ sayılarını küçükten büyüğe sırala.`,
      lines: [`Negatifler sıfırdan küçüktür: $-3$ ve $-8$.`, `Negatifler arasında sıfırdan uzak olan küçüktür: $-8 < -3$.`, `Sonra sıfır, sonra pozitifler: $0 < 2 < 5$.`, `Sıra: $-8,\\ -3,\\ 0,\\ 2,\\ 5$`],
      viz: { t: 'numline', min: -9, max: 6, marks: [{ x: -8, label: '−8', tone: 'info' }, { x: -3, label: '−3', tone: 'info' }, { x: 0, label: '0' }, { x: 2, label: '2', tone: 'ok' }, { x: 5, label: '5', tone: 'ok' }] },
    },
    {
      k: 'input',
      text: `$-3$ ile $4$ arasında (bu ikisi hariç) kaç tam sayı vardır?`,
      answer: 6,
      viz: { t: 'numline', min: -4, max: 5, marks: [{ x: -3, label: '−3', tone: 'ok' }, { x: 4, label: '4', tone: 'ok' }] },
      hints: [`Sayı doğrusunda $-3$'ten $4$'e doğru yürü. Önce $-2$, sonra $-1$...`, `Sayılar: $-2, -1, 0, 1, 2, 3$. Say.`],
      solution: `$-2,\\ -1,\\ 0,\\ 1,\\ 2,\\ 3$ sayıları vardır. Toplam $6$ tam sayı.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 200 – MS 100 arası',
      who: 'Çin',
      text: `"Dokuz Bölümde Matematik Sanatı" adlı Çin kitabında kazanç kırmızı, borç siyah çubuklarla gösterilir. Bu, negatif sayıların bilinen ilk kullanımıdır.\n\n1685'te Wallis negatif sayıyı "geriye doğru yürümek" olarak anlattı ve sayıları bir doğru üzerinde gösterdi.`,
      viz: { t: 'dots', groups: [5, 3], tones: ['err', 'dim'], labels: ['kazanç', 'borç'] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Termometre, asansör düğmeleri ($-1$. kat otopark), borç ve alacak, deniz seviyesinin altı, futbolda averaj: hepsi negatif sayı kullanır.\n\nBilgisayarda bir oyunun puanı da eksiye düşebilir.`,
      viz: {
        t: 'table',
        head: ['Durum', 'Sayı'],
        rows: [['Kış gecesi', '$-5$ °C'], ['Otopark katı', '$-1$. kat'], ['Borç', '$-40$ TL'], ['Ölü Deniz kıyısı', '$-430$ m']],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Sıfırın solu negatif, sağı pozitiftir.\n- Tam sayılar: $\\mathbb{Z}$.\n- Sağdaki sayı büyüktür.\n- $a$ ile $-a$ zıt işaretlidir.\n\nKarıştırma: $-9$ sayısı $-2$'den **küçüktür**, çünkü sıfırdan daha uzaktır.`,
      viz: { t: 'numline', min: -10, max: 2, marks: [{ x: -9, label: '−9', tone: 'info' }, { x: -2, label: '−2', tone: 'acc' }], jumps: [{ from: 0, to: -9, tone: 'info', label: '9 birim' }] },
    },
  ],
  gens: [
    // the greatest or the smallest
    (r, lv) => {
      const items: { t: string; v: number }[] = [];
      const used = new Set<number>();
      while (items.length < 5) {
        let v: number;
        let t: string;
        if (lv === 3) {
          const n = r.int(-9, 9);
          const neg = r.bool();
          v = neg ? -n : n;
          t = neg ? `-(${tex(n)})` : tex(n);
        } else {
          v = lv === 1 ? r.int(-9, 9) : r.int(-30, -1);
          t = tex(v);
        }
        if (used.has(v)) continue;
        used.add(v);
        items.push({ t, v });
      }
      const big = lv === 1 ? true : r.bool();
      const target = big ? Math.max(...items.map((i) => i.v)) : Math.min(...items.map((i) => i.v));
      const right = items.find((i) => i.v === target)!;
      return mcq({
        text: big ? 'Hangisi **en büyük** sayıdır?' : 'Hangisi **en küçük** sayıdır?',
        right: `$${right.t}$`,
        wrong: items.filter((i) => i !== right).map((i) => `$${i.t}$`),
        sol: [lv === 3 ? `Değerleri bul: ${items.map((i) => `$${i.t} = ${tex(i.v)}$`).join(' ; ')}` : 'Sayı doğrusunda sağdaki büyük, soldaki küçüktür.', `${big ? 'En büyüğü' : 'En küçüğü'} $${tex(target)}$.`],
      });
    },
    // how many integers between two numbers
    (r, lv) => {
      let a: number;
      let b: number;
      if (lv === 1) {
        a = -r.int(1, 6);
        b = r.int(1, 6);
      } else if (lv === 2) {
        a = -r.int(5, 15);
        b = a + r.int(3, 9);
      } else {
        a = -r.int(10, 40);
        b = r.int(5, 40);
      }
      const ans = b - a - 1;
      return numQ({
        text: `$${tex(a)}$ ile $${tex(b)}$ arasında (bu ikisi hariç) kaç tam sayı vardır?`,
        ans,
        wrong: [b - a, b - a + 1, Math.abs(Math.abs(a) - Math.abs(b))],
        sol: [`En küçük tam sayı $${tex(a + 1)}$, en büyüğü $${tex(b - 1)}$.`, `Sayısı: $${tex(b - 1)} - ${sg(a + 1)} + 1 = ${ans}$`],
      });
    },
    // read a point on the number line
    (r, lv) => {
      const lim = lv === 1 ? 5 : lv === 2 ? 10 : 20;
      const step = lv === 3 ? 2 : 1;
      let v = r.nz(-lim / step + 1, lim / step - 1) * step;
      if (lv === 3 && v === 0) v = 2;
      const viz = { t: 'numline' as const, min: -lim, max: lim, step, labelEvery: lv === 1 ? 1 : 2, marks: [{ x: v, label: '?', tone: 'warn' as const }] };
      if (lv < 3)
        return numQ({
          text: 'İşaretli nokta hangi sayıyı gösteriyor?',
          viz,
          ans: v,
          wrong: [-v, v + 1, v - 1],
          positive: false,
          sol: [`Nokta sıfırın ${v < 0 ? 'solunda' : 'sağında'}, $${Math.abs(v)}$ birim uzakta.`, `Sayı $${tex(v)}$`],
        });
      return numQ({
        text: 'İşaretli noktanın gösterdiği sayının zıt işaretlisi kaçtır?',
        viz,
        ans: -v,
        wrong: [v, -v + 2, -v - 2],
        positive: false,
        sol: [`Nokta $${tex(v)}$ sayısını gösteriyor.`, `Zıt işaretlisi: $-(${tex(v)}) = ${tex(-v)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Tam sayılarda toplama ve çıkarma
const tamToplama: Lesson = {
  id: 'ort-tam-toplama',
  goal: 'Tam sayılarla toplama ve çıkarma yapabilir, $a - (-b) = a + b$ kuralının nedenini açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Sıcaklık $-3$ derece. Gün içinde $5$ derece artıyor. Kaç derece olur?\n\nHesabında $40$ TL var, $70$ TL harcıyorsun. Kaç lira kalır?\n\nBunları sayı doğrusunda yürüyerek bulabiliriz. Termometreyi oynat.`,
      viz: {
        t: 'dyn',
        param: { label: 'Artış', min: 0, max: 5, step: 0.5, value: 0, unit: '°C' },
        view: (v) => thermo(-3 + v),
        caption: (v) => `$-3$ dereceden $${tex(v)}$ derece artış: $${tex(-3 + v)}$ °C`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: `Toplamak sağa yürümektir, çıkarmak sola. Negatif sayı eklemek de sola yürümektir.\n\n$2 + (-4)$: $2$'den başla, $4$ adım sola git. Varış noktası $-2$. Sürgüyle $2 + b$ işlemini dene.`,
      viz: {
        t: 'dyn',
        param: { label: 'b', min: -6, max: 6, value: -4 },
        view: (v) => ({ t: 'numline', min: -6, max: 8, jumps: [{ from: 2, to: 2 + v, label: v < 0 ? `−${-v}` : `+${v}` }] }),
        caption: (v) => `$2 + ${sg(v)} = ${tex(2 + v)}$`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: `Bir **artı pul** ve bir **eksi pul** bir araya gelince birbirini yok eder: toplamları $0$ olur. Buna sıfır çifti diyelim.\n\n$-5 + 3$: 5 eksi pul, 3 artı pul var. 3 sıfır çifti yok olur. 2 eksi pul kalır: $-2$.`,
      viz: {
        t: 'dyn',
        param: { label: 'Sıfır çifti', min: 0, max: 3, value: 0 },
        view: (v) => {
          const g = ([[5 - v, 'err', `${5 - v} eksi`], [3 - v, 'ok', `${3 - v} artı`], [2 * v, 'dim', `${v} sıfır çifti`]] as const).filter((x) => x[0] > 0);
          return { t: 'dots', groups: g.map((x) => x[0]), strike: 2 * v, tones: g.map((x) => x[1]), labels: g.map((x) => x[2]) };
        },
        caption: (v) => (v < 3 ? `${v} sıfır çifti yok oldu. Kırmızı eksi, yeşil artı pul.` : `3 sıfır çifti yok oldu, 2 eksi pul kaldı: $-5 + 3 = -2$`),
      },
      rule: `Aynı işaretliler toplanır, işaret korunur. Farklı işaretlilerde büyük olandan küçük çıkarılır; işaret büyük olanınki olur.`,
    },
    {
      k: 'quiz',
      text: `$-7 + 4$ işleminin sonucu kaçtır?`,
      viz: { t: 'dots', groups: [7, 4], tones: ['err', 'ok'], labels: ['7 eksi pul', '4 artı pul'] },
      options: ['$11$', '$-11$', '$3$', '$-3$'],
      answer: 3,
      why: `Farklı işaretliler: $7 - 4 = 3$. Büyük olan $-7$ olduğundan işaret eksi: $-3$. $-11$ ve $11$ sayıları toplamaktan çıkar.`,
    },
    {
      k: 'example',
      text: `$-6 + 9$ ve $-6 + (-3)$ işlemlerini yap.`,
      lines: [`$-6 + 9$: işaretler farklı. $9 - 6 = 3$.`, `Büyük olan $9$ pozitif: sonuç $3$.`, `$-6 + (-3)$: işaretler aynı. $6 + 3 = 9$.`, `İşaret eksi: sonuç $-9$.`],
      viz: { t: 'numline', min: -10, max: 4, jumps: [{ from: -6, to: 3, label: '+9', tone: 'ok' }, { from: -6, to: -9, label: '−3', tone: 'err' }], marks: [{ x: -6 }] },
    },
    {
      k: 'input',
      text: `$-12 + 5$ işleminin sonucu kaçtır?`,
      answer: -7,
      viz: { t: 'dots', groups: [12, 5], perRow: 6, tones: ['err', 'ok'] },
      hints: [`İşaretler farklı. Büyük olan hangisi?`, `$12 - 5 = 7$. Büyük olan $-12$ eksi.`],
      solution: `$12 - 5 = 7$. $-12$ daha büyük uzaklıkta, işaret eksi: $-7$`,
    },
    {
      k: 'explain',
      text: `Çıkarmak, zıt işaretlisini eklemektir:\n\n$$5 - 3 = 5 + (-3) = 2$$\n\n$$3 - 5 = 3 + (-5) = -2$$\n\nKüçük sayıdan büyük sayıyı çıkarınca sonuç negatif olur.`,
      viz: { t: 'numline', min: -3, max: 6, jumps: [{ from: 5, to: 2, label: '+(−3)', tone: 'acc' }, { from: 3, to: -2, label: '+(−5)', tone: 'info' }], marks: [{ x: 2, tone: 'acc' }, { x: -2, tone: 'info' }] },
      rule: `Çıkarma, zıt işaretliyi toplamaktır: $a - b = a + (-b)$.`,
    },
    {
      k: 'explain',
      text: `$4 - (-3)$ nedir? Elinde 4 TL var ve 3 TL borcun var. Borcu **silinirse** ($-(-3)$) 3 TL kazanmış olursun: $4 + 3 = 7$.\n\nEksiyi çıkarmak, artıyı eklemektir.`,
      viz: { t: 'numline', min: 0, max: 8, jumps: [{ from: 4, to: 7, label: '+3' }] },
      rule: `$a - (-b) = a + b$. Eksiyi çıkarmak, artıyı eklemektir.`,
    },
    {
      k: 'quiz',
      text: `$4 - (-3)$ işleminin sonucu kaçtır?`,
      options: ['$-1$', '$1$', '$7$', '$-7$'],
      answer: 2,
      why: `$4 - (-3) = 4 + 3 = 7$. $1$ sonucu, işareti görmeden $4 - 3$ yapmaktan çıkar.`,
    },
    {
      k: 'input',
      text: `$-5 - (-9)$ işleminin sonucu kaçtır?`,
      answer: 4,
      hints: [`Önce çıkarmayı toplamaya çevir: $-5 + \\dots$`, `$-5 - (-9) = -5 + 9$`],
      solution: `$-5 - (-9) = -5 + 9 = 4$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1685',
      who: 'John Wallis',
      text: `Wallis, 1685'teki cebir kitabında sayıları bir doğru üzerinde gösterdi. Negatif sayıyı "geriye doğru yürümek" olarak anlattı.\n\nBu derste yaptığın şey tam olarak budur: toplamak ileri, çıkarmak geri yürümektir.`,
      viz: { t: 'numline', min: -5, max: 5, jumps: [{ from: 0, to: 3, label: 'ileri +3', tone: 'ok' }, { from: 0, to: -3, label: 'geri −3', tone: 'err' }] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Banka hesabında para girişi ve çıkışı, deprem ve dalga ölçümlerinde yükseklik farkı, oyunlarda puan ve ceza: hepsi tam sayıda toplama ve çıkarmadır.\n\nKarlı ve zararlı günlerin toplamı, ay sonu bilançosunu verir. Tahtada bir haftanın kârı ve zararı var: $40 - 25 + 15 - 30 + 20 = 20$ TL.`,
      viz: {
        t: 'plot',
        x: [0, 6],
        y: [-40, 50],
        tick: 10,
        hideNums: ['x'],
        xLabel: '',
        yLabel: 'TL',
        areas: [40, -25, 15, -30, 20].map((v, i) => ({ f: () => v, from: i + 0.65, to: i + 1.35, tone: v > 0 ? ('ok' as const) : ('err' as const) })),
        texts: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum'].map((s, i) => ({ at: [i + 1, [40, -25, 15, -30, 20][i] > 0 ? -8 : 8] as [number, number], s, tone: 'dim' as const })),
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Aynı işaret: topla, işareti koru.\n- Farklı işaret: büyükten küçüğü çıkar, büyüğün işaretini yaz.\n- $a - b = a + (-b)$\n- $a - (-b) = a + b$\n\nKarıştırma: $-3 - 5 = -8$ ama $-3 - (-5) = 2$.`,
      viz: { t: 'numline', min: -9, max: 3, jumps: [{ from: -3, to: -8, label: '−5', tone: 'err' }, { from: -3, to: 2, label: '−(−5)', tone: 'ok' }], marks: [{ x: -3 }] },
    },
  ],
  gens: [
    // addition with signs
    (r, lv) => {
      const m = lv === 1 ? 9 : lv === 2 ? 20 : 30;
      const a = r.nz(-m, m);
      const b = r.nz(-m, m);
      const c = lv === 3 ? r.nz(-m, m) : 0;
      const ans = a + b + c;
      const absSum = Math.abs(a) + Math.abs(b) + Math.abs(c);
      return numQ({
        text: lv === 3 ? `$${tex(a)} + ${sg(b)} + ${sg(c)}$ işleminin sonucu kaçtır?` : `$${tex(a)} + ${sg(b)}$ işleminin sonucu kaçtır?`,
        ans,
        positive: false,
        wrong: lv === 3 ? [-ans, a + b - c, a - b + c, absSum] : [-ans, absSum, a - b],
        sol: lv === 3 ? [`Soldan sağa işlem yap: $${tex(a)} + ${sg(b)} = ${tex(a + b)}$`, `$${tex(a + b)} + ${sg(c)} = ${tex(ans)}$`] : [a * b > 0 ? 'İşaretler aynı: topla, işareti koru.' : 'İşaretler farklı: büyükten küçüğü çıkar, büyüğün işaretini yaz.', `Sonuç: $${tex(ans)}$`],
      });
    },
    // subtraction with signs
    (r, lv) => {
      const m = lv === 1 ? 9 : lv === 2 ? 20 : 30;
      const a = r.nz(-m, m);
      const b = r.nz(-m, m);
      const c = lv === 3 ? r.nz(-m, m) : 0;
      const ans = a - b - c;
      return numQ({
        text: lv === 3 ? `$${tex(a)} - ${sg(b)} - ${sg(c)}$ işleminin sonucu kaçtır?` : `$${tex(a)} - ${sg(b)}$ işleminin sonucu kaçtır?`,
        ans,
        positive: false,
        wrong: lv === 3 ? [a + b + c, a - b + c, -ans] : [a + b, b - a, -ans],
        sol: lv === 3 ? [`Çıkarmayı toplamaya çevir: $${tex(a)} + ${sg(-b)} + ${sg(-c)}$`, `Sonuç: $${tex(ans)}$`] : [`Çıkarmayı toplamaya çevir: $${tex(a)} + ${sg(-b)}$`, `Sonuç: $${tex(ans)}$`],
      });
    },
    // temperature problems
    (r, lv) => {
      const phrase = (d: number) => (d > 0 ? `${d} derece yükseldi` : `${-d} derece düştü`);
      if (lv === 2) {
        const a = r.int(1, 15);
        const b = r.int(1, 20);
        return numQ({
          text: `Bir kentte gece sıcaklığı $-${a}$ derece, gündüz sıcaklığı $${b}$ derece oldu. Gündüz ile gece arasındaki fark kaç derecedir?`,
          ans: a + b,
          wrong: [Math.abs(b - a), b, a],
          unit: 'derece',
          sol: [`Fark: $${b} - (-${a})$`, `$${b} + ${a} = ${a + b}$ derece`],
        });
      }
      const s = r.int(-10, 10);
      const d1 = r.nz(-12, 12);
      const d2 = lv === 3 ? r.nz(-12, 12) : 0;
      const ans = s + d1 + d2;
      return numQ({
        text: lv === 1 ? `Sabah sıcaklık $${tex(s)}$ derece. Öğlene kadar sıcaklık ${phrase(d1)}. Öğle sıcaklığı kaç derecedir?` : `Sabah sıcaklık $${tex(s)}$ derece. Önce ${phrase(d1)}, sonra ${phrase(d2)}. Son sıcaklık kaç derecedir?`,
        ans,
        positive: false,
        unit: 'derece',
        wrong: lv === 1 ? [s - d1, -ans, Math.abs(s) + Math.abs(d1)] : [s - d1 - d2, s + d1 - d2, -ans],
        sol: lv === 1 ? [`$${tex(s)} + ${sg(d1)} = ${tex(ans)}$`] : [`$${tex(s)} + ${sg(d1)} = ${tex(s + d1)}$`, `$${tex(s + d1)} + ${sg(d2)} = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Tam sayılarda çarpma ve bölme
const tamCarpma: Lesson = {
  id: 'ort-tam-carpma',
  goal: 'Tam sayılarda çarpma ve bölmenin işaret kuralını nedeniyle bilir, üslü ifadelerde işareti doğru yönetirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Her gün 2 TL harcıyorsun. Harcama, para değişimi olarak $-2$ yazılır. 3 gün sonra para değişimi kaç olur?\n\nPeki "eksi çarpı eksi" neden artı olur? Önce basit durumdan başlayalım.`,
      viz: { t: 'dots', groups: [2, 2, 2], tones: ['err', 'err', 'err'], labels: ['1. gün', '2. gün', '3. gün'] },
    },
    {
      k: 'explain',
      text: `Çarpma, tekrarlı toplamadır. Günde $-2$ TL, 3 gün:\n\n$$3 \\cdot (-2) = (-2) + (-2) + (-2) = -6$$\n\nPozitif sayı ile negatif sayının çarpımı negatiftir.`,
      viz: { t: 'numline', min: -8, max: 1, jumps: [{ from: 0, to: -2, label: '−2', tone: 'err' }, { from: -2, to: -4, label: '−2', tone: 'err' }, { from: -4, to: -6, label: '−2', tone: 'err' }], marks: [{ x: -6, tone: 'err' }] },
      rule: `Pozitif ile negatifin çarpımı negatiftir: $3 \\cdot (-2) = -6$.`,
    },
    {
      k: 'explain',
      text: `Çarpanı azalt, örüntüye bak. Her satırda sonuç $2$ artıyor:\n\n- $3 \\cdot (-2) = -6$\n- $2 \\cdot (-2) = -4$\n- $1 \\cdot (-2) = -2$\n- $0 \\cdot (-2) = 0$\n- $(-1) \\cdot (-2) = \\;?$\n\nÖrüntü sürerse sonuç $2$ olmalıdır.`,
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 6, value: 0 },
        view: (v) => ({
          t: 'numline',
          min: -7,
          max: 7,
          marks: [{ x: -2 * (3 - v), label: mn(-2 * (3 - v)), tone: v > 3 ? 'ok' : v === 3 ? 'dim' : 'err' }],
          jumps: v === 0 ? [] : [{ from: -2 * (4 - v), to: -2 * (3 - v), label: '+2', tone: 'dim' }],
        }),
        caption: (v) => `$${sg(3 - v)} \\cdot (-2) = ${tex(-2 * (3 - v))}$. Çarpan 1 azalınca sonuç 2 artar.`,
        play: true,
      },
      rule: `Negatif ile negatifin çarpımı pozitiftir: $(-1) \\cdot (-2) = 2$.`,
    },
    {
      k: 'quiz',
      text: `$(-4) \\cdot (-3)$ işleminin sonucu kaçtır?`,
      options: ['$-12$', '$12$', '$-7$', '$7$'],
      answer: 1,
      why: `İşaretler aynı (ikisi de eksi): sonuç pozitif. $4 \\cdot 3 = 12$. $-12$ işaret kuralını unutmaktan, $-7$ toplamaktan çıkar.`,
    },
    {
      k: 'explain',
      text: `İşaret kuralı: **aynı işaret** artı, **farklı işaret** eksi verir.\n\n$$(+)(+) = + \\qquad (-)(-) = +$$\n\n$$(+)(-) = - \\qquad (-)(+) = -$$\n\nÇok çarpanda negatif çarpanları say: çift sayıda ise sonuç pozitif, tek sayıda ise negatiftir. Oynat: her yeni $(-1)$ çarpanı işareti çevirir.`,
      viz: {
        t: 'dyn',
        param: { label: '$(-1)$ çarpanı', min: 0, max: 8, value: 0 },
        view: (v) => {
          const p = v % 2 === 0 ? 1 : -1;
          return { t: 'numline', min: -2, max: 2, marks: [{ x: p, label: p > 0 ? '+1' : '−1', tone: p > 0 ? 'ok' : 'err' }], jumps: v === 0 ? [] : [{ from: -p, to: p, label: '· (−1)', tone: 'dim' }] };
        },
        caption: (v) => `${v} tane $(-1)$ çarpıldı: ${v % 2 === 0 ? 'çift, sonuç $+1$' : 'tek, sonuç $-1$'}`,
        play: true,
      },
      rule: `Aynı işaretli çarpım pozitif, farklı işaretli çarpım negatiftir. Negatif çarpan sayısı çiftse sonuç pozitiftir.`,
    },
    {
      k: 'example',
      text: `$(-2) \\cdot 3 \\cdot (-4)$ işlemini yap.`,
      lines: [`Negatif çarpanları say: $-2$ ve $-4$. İki tane: çift.`, `Sonuç pozitif.`, `Sayıları çarp: $2 \\cdot 3 \\cdot 4 = 24$`, `Sonuç: $24$`],
      viz: {
        t: 'table',
        head: ['Çarpan', 'Ara sonuç', 'Eksi sayısı'],
        rows: [['$-2$', { s: '$-2$', tone: 'err' }, '1'], ['$3$', { s: '$-6$', tone: 'err' }, '1'], ['$-4$', { s: '$24$', tone: 'ok' }, '2']],
      },
    },
    {
      k: 'explain',
      text: `Bölme, çarpmanın tersidir. $(-12) \\div 3 = -4$, çünkü $(-4) \\cdot 3 = -12$.\n\nBu yüzden bölmenin işaret kuralı çarpmayla aynıdır: aynı işaret artı, farklı işaret eksi. Sıfıra bölünmez.`,
      viz: { t: 'numline', min: -14, max: 2, labelEvery: 2, jumps: [{ from: 0, to: -4, label: '−4', tone: 'info' }, { from: -4, to: -8, label: '−4', tone: 'info' }, { from: -8, to: -12, label: '−4', tone: 'info' }], marks: [{ x: -12, tone: 'err' }] },
      rule: `Bölmede işaret kuralı çarpmayla aynıdır: $(-12) \\div (-3) = 4$.`,
    },
    {
      k: 'quiz',
      text: `$\\dfrac{-20}{-5}$ işleminin sonucu kaçtır?`,
      options: ['$-4$', '$4$', '$-25$', '$15$'],
      answer: 1,
      why: `İşaretler aynı: sonuç pozitif. $20 \\div 5 = 4$. Kontrol: $4 \\cdot (-5) = -20$.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Üssün nereye bağlı olduğuna dikkat et.\n\n$(-2)^2 = (-2)(-2) = 4$ (üs parantezin içindeki $-2$'ye bağlı).\n\n$-2^2 = -(2 \\cdot 2) = -4$ (üs yalnız $2$'ye bağlı).`,
      viz: { t: 'table', head: ['İfade', 'Değer'], rows: [['$(-2)^2$', '$4$'], ['$-2^2$', '$-4$'], ['$(-2)^3$', '$-8$']] },
      rule: `$(-a)^2 = a^2$ ama $-a^2 = -(a^2)$. Negatif tabanın tek kuvveti negatiftir.`,
    },
    {
      k: 'input',
      text: `$-3^2$ işleminin sonucu kaçtır?`,
      answer: -9,
      hints: [`Üs hangi sayıya bağlı? Parantez var mı?`, `Parantez yok: önce $3^2$ hesaplanır, sonra eksi gelir.`],
      solution: `$3^2 = 9$. Eksi işareti sonra gelir: $-3^2 = -9$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '628',
      who: 'Brahmagupta',
      text: `Hindistanlı Brahmagupta sıfırla ve negatif sayılarla işlem kurallarını yazdı. Pozitif sayıya "varlık", negatif sayıya "borç" dedi.\n\n"Borç ile borcun çarpımı varlıktır": eksi çarpı eksi artı eder.`,
      viz: {
        t: 'table',
        head: ['Çarpım', 'Sonuç'],
        rows: [['varlık · varlık', { s: 'varlık', tone: 'ok' }], ['borç · borç', { s: 'varlık', tone: 'ok' }], ['varlık · borç', { s: 'borç', tone: 'err' }], ['borç · varlık', { s: 'borç', tone: 'err' }]],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Bir borç aylık sabit taksitle ödenir: $12$ ay $\\cdot (-500)$ TL $= -6000$ TL. Hesap makinesi ve bilgisayar işaret kuralını milyarlarca kez uygular.\n\nKarşı yöndeki iki hareket (geri geri gitmek) ileriye götürür.`,
      viz: {
        t: 'numline',
        min: -6000,
        max: 0,
        step: 500,
        labelEvery: 4,
        jumps: Array.from({ length: 12 }, (_, i) => ({ from: -500 * i, to: -500 * (i + 1), tone: 'err' as const })),
        marks: [{ x: -6000, tone: 'err' }],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Aynı işaret: $+$. Farklı işaret: $-$. Bölmede de böyle.\n- Negatif çarpan sayısı çiftse sonuç pozitif.\n- $(-a)^2 = a^2$, ama $-a^2 = -(a^2)$.\n\nKarıştırma: $-2^2 = -4$, $(-2)^2 = 4$.`,
      viz: { t: 'numline', min: -5, max: 5, marks: [{ x: -4, label: '−2²', tone: 'err' }, { x: 4, label: '(−2)²', tone: 'ok' }] },
    },
  ],
  gens: [
    // multiply
    (r, lv) => {
      const m = lv === 1 ? 9 : 12;
      const a = r.nz(-m, m);
      const b = r.nz(-m, m);
      const c = lv === 3 ? r.nz(-6, 6) : 1;
      const ans = a * b * c;
      return numQ({
        text: lv === 3 ? `$${tex(a)} \\cdot ${sg(b)} \\cdot ${sg(c)}$ işleminin sonucu kaçtır?` : `$${tex(a)} \\cdot ${sg(b)}$ işleminin sonucu kaçtır?`,
        ans,
        positive: false,
        wrong: lv === 3 ? [-ans, a + b + c, Math.abs(ans)] : [-ans, a + b, a - b],
        sol: [`Negatif çarpan sayısı: ${[a, b, c].filter((x) => x < 0).length}. ${ans > 0 ? 'Çift sayıda: sonuç pozitif.' : 'Tek sayıda: sonuç negatif.'}`, `Sayıları çarp: $${Math.abs(a)} \\cdot ${Math.abs(b)}${lv === 3 ? ` \\cdot ${Math.abs(c)}` : ''} = ${Math.abs(ans)}$`, `Sonuç: $${tex(ans)}$`],
      });
    },
    // divide
    (r, lv) => {
      const q = r.int(2, lv === 1 ? 9 : lv === 2 ? 12 : 15) * (r.bool() ? 1 : -1);
      const b = r.int(2, lv === 1 ? 9 : 12) * (r.bool() ? 1 : -1);
      const a = q * b;
      return numQ({
        text: `$\\dfrac{${tex(a)}}{${tex(b)}}$ işleminin sonucu kaçtır?`,
        ans: q,
        positive: false,
        wrong: [-q, a + b, a - b],
        sol: [`İşaretler ${a * b > 0 ? 'aynı: sonuç pozitif.' : 'farklı: sonuç negatif.'}`, `$${Math.abs(a)} \\div ${Math.abs(b)} = ${Math.abs(q)}$`, `Sonuç: $${tex(q)}$`],
      });
    },
    // the sign of a power
    (r, lv) => {
      if (lv === 3) {
        const a = r.int(2, 6);
        let b = r.int(2, 6);
        if (b === a) b = a + 1;
        return numQ({
          text: `$-${a}^2 + (-${b})^2$ işleminin sonucu kaçtır?`,
          ans: b * b - a * a,
          positive: false,
          wrong: [-(a * a) - b * b, a * a + b * b, a * a - b * b],
          sol: [`$-${a}^2 = -${a * a}$ (üs yalnız $${a}$ sayısına bağlı)`, `$(-${b})^2 = ${b * b}$`, `$-${a * a} + ${b * b} = ${b * b - a * a}$`],
        });
      }
      const n = lv === 1 ? 2 : r.pick([2, 3]);
      const a = r.int(2, lv === 1 ? 9 : 6);
      const paren = r.bool();
      const val = paren ? (-a) ** n : -(a ** n);
      const other = paren ? -(a ** n) : (-a) ** n;
      return numQ({
        text: paren ? `$(-${a})^${n}$ işleminin sonucu kaçtır?` : `$-${a}^${n}$ işleminin sonucu kaçtır?`,
        ans: val,
        positive: false,
        wrong: [other, a * n, -a * n],
        sol: paren ? [`Üs, parantez içindeki $-${a}$ sayısına bağlı: $-${a}$ sayısı ${n} kez çarpılır.`, `$${Array(n).fill(`(-${a})`).join(' \\cdot ')} = ${tex(val)}$`] : [`Parantez yok: üs yalnız $${a}$ sayısına bağlı. $${a}^${n} = ${a ** n}$`, `Eksi işareti sonra gelir: $${tex(val)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Mutlak değer
const mutlak: Lesson = {
  id: 'ort-mutlak-deger',
  goal: 'Bir sayının mutlak değerini bulur, mutlak değerli ifadeleri hesaplar ve iki nokta arasındaki uzaklığı $|a - b|$ ile bulursun.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Evinden okula 800 metre yürüyorsun. Okul doğuda da olsa batıda da olsa yol **800 metre**dir.\n\nUzaklık yönü söylemez, yalnız "ne kadar" sorusunu yanıtlar. Negatif olamaz. Bunun matematiği **mutlak değer**dir.`,
      viz: {
        t: 'numline',
        min: -1200,
        max: 1200,
        step: 400,
        tickText: [{ x: 0, s: 'ev' }],
        marks: [{ x: -800, label: 'okul', tone: 'info' }, { x: 800, label: 'okul', tone: 'info' }],
        jumps: [{ from: 0, to: -800, label: '800 m', tone: 'acc' }, { from: 0, to: 800, label: '800 m', tone: 'acc' }],
      },
    },
    {
      k: 'explain',
      text: `Bir sayının **mutlak değeri**, o sayının sıfıra olan uzaklığıdır. $-4$ de, $4$ de sıfırdan 4 birim uzaktadır.\n\nSürgüyü oynat.`,
      viz: {
        t: 'dyn',
        param: { label: 'Sayı', min: -6, max: 6, value: -4 },
        view: (v) => ({
          t: 'numline',
          min: -8,
          max: 8,
          marks: [{ x: v, label: mn(v), tone: 'info' }],
          jumps: v === 0 ? [] : [{ from: 0, to: v, label: String(Math.abs(v)) }],
        }),
        caption: (v) => `$|${tex(v)}| = ${Math.abs(v)}$`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: `$a$ sayısının mutlak değeri $|a|$ diye yazılır ve "a'nın mutlak değeri" diye okunur.\n\nPozitif sayı ve sıfır aynen kalır. Negatif sayının işareti değişir:\n\n$$|a| = \\begin{cases} a & a \\ge 0 \\\\ -a & a < 0 \\end{cases}$$`,
      viz: { t: 'numline', min: -6, max: 6, marks: [{ x: -5, label: 'a = −5', tone: 'info' }, { x: 5, label: '|a| = 5', tone: 'ok' }], jumps: [{ from: -5, to: 5, label: 'işaret değişir', tone: 'dim' }] },
      rule: `$|a|$: $a \\ge 0$ ise $a$, $a < 0$ ise $-a$. Mutlak değer hiçbir zaman negatif olmaz.`,
    },
    {
      k: 'quiz',
      text: `$|-7|$ kaçtır?`,
      viz: { t: 'numline', min: -8, max: 8, marks: [{ x: -7, label: '−7', tone: 'warn' }, { x: 0, tone: 'dim' }] },
      options: ['$-7$', '$0$', '$7$', '$14$'],
      answer: 2,
      why: `$-7$ sayısı sıfırdan 7 birim uzaktadır: $|-7| = 7$. Mutlak değer negatif çıkmaz.`,
    },
    {
      k: 'example',
      text: `$|-3| + |4| - |-2|$ ve $|3 - 8|$ işlemlerini yap.`,
      lines: [`Her mutlak değeri ayrı bul: $|-3| = 3$, $|4| = 4$, $|-2| = 2$.`, `$3 + 4 - 2 = 5$`, `$|3 - 8|$: önce içi hesapla: $3 - 8 = -5$.`, `Sonra mutlak değer: $|-5| = 5$`],
      viz: { t: 'table', head: ['İfade', 'Uzaklık'], rows: [['$|-3|$', '$3$'], ['$|4|$', '$4$'], ['$|-2|$', '$2$'], ['$|3 - 8| = |-5|$', { s: '$5$', tone: 'ok' }]] },
    },
    {
      k: 'input',
      text: `$|4 - 10| + |-3|$ işleminin sonucu kaçtır?`,
      answer: 9,
      hints: [`Önce $|4 - 10|$: içi hesapla.`, `$4 - 10 = -6$, yani $|4 - 10| = 6$.`],
      solution: `$|4 - 10| = |-6| = 6$ ve $|-3| = 3$. Toplam $6 + 3 = 9$`,
    },
    {
      k: 'explain',
      text: `İki nokta arası uzaklık: sayı doğrusunda $-3$ ile $4$ arası kaç birimdir? Soldan sağa yürü: $-3$'ten $0$'a 3, $0$'dan $4$'e 4: toplam 7.\n\nKural: $|4 - (-3)| = |7| = 7$. Büyükten küçüğü çıkarmak zorunda değilsin: mutlak değer işareti düzeltir.`,
      viz: {
        t: 'dyn',
        param: { label: 'a', min: -6, max: 3, value: -3 },
        view: (v) => ({ t: 'numline', min: -7, max: 5, marks: [{ x: v, label: mn(v), tone: 'info' }, { x: 4, label: '4', tone: 'ok' }], jumps: [{ from: v, to: 4, label: String(4 - v), tone: 'acc' }] }),
        caption: (v) => `$a = ${tex(v)}$ ile $4$ arası: $|4 - ${sg(v)}| = ${4 - v}$ birim`,
        play: true,
      },
      rule: `$a$ ile $b$ noktaları arasındaki uzaklık $|a - b|$ ile bulunur.`,
    },
    {
      k: 'quiz',
      text: `Sayı doğrusunda $-5$ ile $2$ arasındaki uzaklık kaçtır?`,
      viz: { t: 'numline', min: -6, max: 3, marks: [{ x: -5, label: '−5', tone: 'info' }, { x: 2, label: '2', tone: 'ok' }] },
      options: ['$-7$', '$3$', '$7$', '$10$'],
      answer: 2,
      why: `$|2 - (-5)| = |7| = 7$. $3$ değeri $5$ ile $2$'yi çıkarmaktan, $-7$ ise uzaklığı negatif sanmaktan çıkar.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `$|-5| = -5$ yazmak yanlıştır: sonuç $5$'tir.\n\nİki mutlak değerin toplamı, toplamın mutlak değerine eşit olmak zorunda değildir: $|-3 + 5| = 2$ ama $|-3| + |5| = 8$.`,
      viz: { t: 'table', head: ['İfade', 'Değer'], rows: [['$|-3 + 5|$', '$2$'], ['$|-3| + |5|$', '$8$']] },
      rule: `$|-a| = |a|$. Ama $|a + b| = |a| + |b|$ her zaman doğru değildir.`,
    },
    {
      k: 'input',
      text: `Sayı doğrusunda $3$ sayısına uzaklığı $5$ olan iki sayıdan **küçük olanı** kaçtır?`,
      answer: -2,
      hints: [`$3$'ten 5 birim sağa ve 5 birim sola git.`, `Sola gidersen: $3 - 5$.`],
      solution: `Sağa: $3 + 5 = 8$. Sola: $3 - 5 = -2$. Küçük olan $-2$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1841',
      who: 'Karl Weierstrass',
      text: `Weierstrass, mutlak değeri iki dik çizgiyle gösterdi: $|x|$\n\nMutlak değer, bir sayının sıfıra uzaklığıdır. Uzaklık negatif olamaz: $|-3| = 3$`,
      viz: { t: 'numline', min: -5, max: 5, marks: [{ x: -3, tone: 'info' }], jumps: [{ from: 0, to: -3, label: '|−3| = 3', tone: 'acc' }] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Hata payı mutlak değerle yazılır: "ölçüm gerçek değerden en çok 2 mm sapar" demek $|x - a| \\le 2$ demektir.\n\nHarita ve navigasyon iki nokta arası uzaklığı hesaplar. Sıcaklık sapması, yön fark etmez.`,
      viz: {
        t: 'numline',
        min: 6,
        max: 14,
        step: 2,
        tickText: [{ x: 6, s: ' ' }, { x: 8, s: 'a − 2' }, { x: 10, s: 'a' }, { x: 12, s: 'a + 2' }, { x: 14, s: ' ' }],
        ranges: [{ from: 8, to: 12, tone: 'ok' }],
        marks: [{ x: 10, label: 'gerçek değer', tone: 'acc' }],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $|a|$, $a$'nın sıfıra uzaklığıdır; negatif olmaz.\n- $|a| = a$ ($a \\ge 0$), $|a| = -a$ ($a < 0$).\n- $a$ ile $b$ arasındaki uzaklık $|a - b|$.\n\nKarıştırma: $|-3 + 5|$ ile $|-3| + |5|$ aynı değildir.`,
      viz: { t: 'numline', min: -4, max: 4, marks: [{ x: -3, tone: 'info' }, { x: 2, label: '|−3 + 5| = 2', tone: 'acc' }], jumps: [{ from: -3, to: 2, label: '+5', tone: 'info' }] },
    },
  ],
  gens: [
    // evaluate an expression with absolute values
    (r, lv) => {
      const m = lv === 1 ? 9 : 15;
      const a = r.nz(-m, m);
      const b = r.nz(-m, m);
      const c = r.nz(-m, m);
      const abs = Math.abs;
      if (lv === 1) {
        const ans = abs(a) + abs(b);
        return numQ({
          text: `$|${tex(a)}| + |${tex(b)}|$ işleminin sonucu kaçtır?`,
          ans,
          positive: false,
          wrong: [a + b, -ans, abs(a + b)],
          sol: [`$|${tex(a)}| = ${abs(a)}$ ve $|${tex(b)}| = ${abs(b)}$`, `$${abs(a)} + ${abs(b)} = ${ans}$`],
        });
      }
      if (lv === 2) {
        const ans = abs(a) - abs(b);
        return numQ({
          text: `$|${tex(a)}| - |${tex(b)}|$ işleminin sonucu kaçtır?`,
          ans,
          positive: false,
          wrong: [a - b, -ans, abs(a - b)],
          sol: [`$|${tex(a)}| = ${abs(a)}$ ve $|${tex(b)}| = ${abs(b)}$`, `$${abs(a)} - ${abs(b)} = ${ans}$`],
        });
      }
      const ans = abs(a - b) - abs(c);
      return numQ({
        text: `$|${tex(a)} - ${sg(b)}| - |${tex(c)}|$ işleminin sonucu kaçtır?`,
        ans,
        positive: false,
        wrong: [a - b - c, abs(a) - abs(b) - abs(c), -ans],
        sol: [`Önce içi hesapla: $${tex(a)} - ${sg(b)} = ${tex(a - b)}$, $|${tex(a - b)}| = ${abs(a - b)}$`, `$|${tex(c)}| = ${abs(c)}$`, `$${abs(a - b)} - ${abs(c)} = ${ans}$`],
      });
    },
    // distance between two points
    (r, lv) => {
      if (lv === 3) {
        const a = r.nz(-12, 12);
        const d = r.int(3, 15);
        return numQ({
          text: `Sayı doğrusunda $${tex(a)}$ sayısına uzaklığı $${d}$ olan iki sayıdan **büyük olanı** kaçtır?`,
          ans: a + d,
          positive: false,
          wrong: [a - d, d - a, d],
          sol: [`Sağa: $${tex(a)} + ${d} = ${tex(a + d)}$`, `Sola: $${tex(a)} - ${d} = ${tex(a - d)}$`, `Büyük olan $${tex(a + d)}$.`],
        });
      }
      const a = lv === 1 ? -r.int(1, 8) : -r.int(2, 12);
      const b = lv === 1 ? r.int(1, 8) : a + r.int(2, 10) * (r.bool() ? 1 : -1);
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      return numQ({
        text: `Sayı doğrusunda $${tex(a)}$ ile $${tex(b)}$ noktaları arasındaki uzaklık kaçtır?`,
        viz: { t: 'numline', min: Math.min(lo, 0) - 1, max: Math.max(hi, 0) + 1, marks: [{ x: a, label: mn(a) }, { x: b, label: mn(b), tone: 'info' }] },
        ans: Math.abs(a - b),
        wrong: [Math.abs(Math.abs(a) - Math.abs(b)), Math.abs(a + b), Math.abs(a) + Math.abs(b)],
        sol: [`Uzaklık: $|${tex(a)} - ${sg(b)}|$`, `$|${tex(a - b)}| = ${Math.abs(a - b)}$`],
      });
    },
    // which absolute value is the greatest or the smallest
    (r, lv) => {
      const items: { t: string; v: number }[] = [];
      const seen = new Set<number>();
      let guard = 0;
      while (items.length < 5 && guard++ < 200) {
        let t: string;
        let v: number;
        if (lv < 3) {
          const x = lv === 1 ? r.int(-9, 9) : r.int(-30, 30);
          v = x;
          t = `|${tex(x)}|`;
        } else {
          const x = r.int(-10, 10);
          const y = r.int(-10, 10);
          v = x - y;
          t = `|${tex(x)} - ${sg(y)}|`;
        }
        if (seen.has(Math.abs(v))) continue;
        seen.add(Math.abs(v));
        items.push({ t, v: Math.abs(v) });
      }
      const big = lv === 1 ? true : r.bool();
      const target = big ? Math.max(...items.map((i) => i.v)) : Math.min(...items.map((i) => i.v));
      const right = items.find((i) => i.v === target)!;
      return mcq({
        text: big ? 'Hangisinin değeri **en büyüktür**?' : 'Hangisinin değeri **en küçüktür**?',
        right: `$${right.t}$`,
        wrong: items.filter((i) => i !== right).map((i) => `$${i.t}$`),
        sol: [`Değerler: ${items.map((i) => `$${i.t} = ${i.v}$`).join(' ; ')}`, `${big ? 'En büyüğü' : 'En küçüğü'} $${right.t} = ${target}$.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Rasyonel sayılar
const rasyonel: Lesson = {
  id: 'ort-rasyonel',
  goal: 'Rasyonel sayıyı tanır, negatif kesirleri sayı doğrusuna yerleştirir, ondalık ve devirli ondalık yazar, rasyonel sayıları karşılaştırırsın.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Sıcaklık $-2{,}5$ derece olabilir. Borcun yarım lira, yani $-\\frac{1}{2}$ lira olabilir.\n\nTam sayılar bu değerleri göstermez. Hem negatif hem kesirli sayıları kapsayan geniş bir kümeye ihtiyaç var.`,
      viz: { t: 'numline', min: -3, max: 1, step: 0.5, labelEvery: 2, marks: [{ x: -2.5, label: '−2,5 °C', tone: 'info' }, { x: -0.5, label: '−1/2 TL', tone: 'err' }] },
    },
    {
      k: 'explain',
      text: `$\\frac{a}{b}$ biçiminde yazılabilen sayılara **rasyonel sayı** denir. Burada $a$ ve $b$ tam sayıdır ve $b \\neq 0$ olmalıdır ($\\neq$: "eşit değil").\n\nTam sayı da rasyoneldir: $3 = \\frac{3}{1}$. Ondalık da: $0{,}5 = \\frac{1}{2}$. Küme simgesi $\\mathbb{Q}$ ("kü" diye okunur). Oynat: payda büyüdükçe çentikler sıklaşır.`,
      viz: {
        t: 'dyn',
        param: { label: 'Payda', min: 1, max: 8, value: 1 },
        view: (v) => ({ t: 'numline', min: -2, max: 2, step: 1 / v, labelEvery: v, marks: [{ x: -1 / v, label: `−1/${v}`.replace('−1/1', '−1'), tone: 'info' }, { x: 1 / v, label: `1/${v}`.replace('1/1', '1'), tone: 'info' }] }),
        caption: (v) => `Payda $${v}$: $-2$ ile $2$ arasında $${4 * v + 1}$ tane $\\frac{a}{${v}}$ sayısı var.`,
        play: true,
      },
      rule: `Rasyonel sayı $\\frac{a}{b}$ biçimindedir: $a, b$ tam sayı, $b \\neq 0$. Kümesi $\\mathbb{Q}$.`,
    },
    {
      k: 'quiz',
      text: `Hangisi rasyonel sayı **değildir**?`,
      options: ['$\\frac{3}{4}$', '$\\frac{5}{0}$', '$-2$', '$0{,}25$'],
      answer: 1,
      why: `Payda sıfır olamaz: $\\frac{5}{0}$ tanımsızdır. Diğerleri rasyoneldir: $-2 = \\frac{-2}{1}$, $0{,}25 = \\frac{1}{4}$.`,
    },
    {
      k: 'explain',
      text: `Negatif işaret kesirde üç yere yazılabilir, üçü de aynı sayıdır:\n\n$$-\\frac{3}{4} = \\frac{-3}{4} = \\frac{3}{-4}$$\n\nGenelde eksiyi kesrin önüne yazarız ve paydayı pozitif tutarız. Üç yazılış da sayı doğrusunda aynı noktadır.`,
      viz: { t: 'numline', min: -1, max: 1, step: 0.25, labelEvery: 4, marks: [{ x: -0.75, label: '−3/4 = (−3)/4 = 3/(−4)', tone: 'info' }, { x: 0.75, label: '3/4', tone: 'dim' }] },
      rule: `$-\\frac{a}{b} = \\frac{-a}{b} = \\frac{a}{-b}$. Paydayı pozitif yazmak âdettir.`,
    },
    {
      k: 'explain',
      text: `Rasyonel sayılar sayı doğrusunda tam sayıların arasındaki boşlukları doldurur. $\\frac{3}{2} = 1{,}5$, $1$ ile $2$ arasındadır; $-\\frac{3}{2}$ ise $-2$ ile $-1$ arasında.`,
      viz: { t: 'numline', min: -3, max: 3, marks: [{ x: -1.5, label: '−3/2', tone: 'info' }, { x: 1.5, label: '3/2', tone: 'info' }] },
    },
    {
      k: 'explain',
      text: `Kesri ondalığa çevirmek için payı paydaya böl. $\\frac{3}{4} = 0{,}75$ biter. Ama bölme bitmeyebilir: $\\frac{1}{3} = 0{,}333\\dots$\n\nTekrar eden rakamlara **devir** denir, üstüne çizgi çekilir: $0{,}\\overline{3}$. $\\frac{2}{11} = 0{,}\\overline{18}$. Oynat: kalan tekrar edince rakamlar da tekrar eder.`,
      viz: {
        t: 'dyn',
        param: { label: 'Basamak', min: 1, max: 6, value: 1 },
        view: (v) => ({
          t: 'table',
          head: ['Bölme', 'Rakam', 'Kalan'],
          rows: Array.from({ length: v }, (_, i) => (i % 2 === 0 ? ['$20 \\div 11$', '$1$', { s: '$9$', tone: 'info' as const }] : ['$90 \\div 11$', '$8$', { s: '$2$', tone: 'acc' as const }])),
        }),
        caption: (v) => `$\\frac{2}{11} = 0{,}${Array.from({ length: v }, (_, i) => (i % 2 ? 8 : 1)).join('')}\\dots$`,
        play: true,
      },
      rule: `Her rasyonel sayı ya biten ya da devirli bir ondalık sayıdır: $\\frac{1}{3} = 0{,}\\overline{3}$.`,
    },
    {
      k: 'example',
      text: `$\\frac{5}{6}$ kesrini ondalık olarak yaz.`,
      lines: [`$5 \\div 6$: $50 \\div 6 = 8$, kalan $2$.`, `$20 \\div 6 = 3$, kalan $2$.`, `Kalan yine $2$: aynı adım tekrar eder, $3$ sonsuza dek gelir.`, `$\\frac{5}{6} = 0{,}8333\\dots = 0{,}8\\overline{3}$`],
      viz: {
        t: 'table',
        head: ['Bölme', 'Rakam', 'Kalan'],
        rows: [['$50 \\div 6$', '$8$', { s: '$2$', tone: 'acc' }], ['$20 \\div 6$', '$3$', { s: '$2$', tone: 'acc' }], ['$20 \\div 6$', '$3$', { s: '$2$', tone: 'acc' }]],
      },
    },
    {
      k: 'explain',
      text: `Karşılaştırmak için paydaları eşitle. Negatiflerde dikkat: $-\\frac{2}{3}$ ve $-\\frac{3}{4}$.\n\nOrtak payda 12: $-\\frac{8}{12}$ ve $-\\frac{9}{12}$. Sıfıra yakın olan büyüktür: $-\\frac{8}{12} > -\\frac{9}{12}$.`,
      viz: { t: 'numline', min: -1, max: -0.5, step: 1 / 12, labelEvery: 6, tickText: [{ x: -1, s: '−1' }, { x: -0.5, s: '−1/2' }], marks: [{ x: -0.75, label: '−9/12', tone: 'info' }, { x: -2 / 3, label: '−8/12', tone: 'acc' }] },
      rule: `Rasyonel sayıları karşılaştırırken paydaları eşitle. Negatiflerde sıfıra yakın olan büyüktür.`,
    },
    {
      k: 'quiz',
      text: `Hangisi doğrudur?`,
      viz: { t: 'frac', items: [{ n: 3, d: 6, label: '1/2', tone: 'info' }, { n: 4, d: 6, label: '2/3', tone: 'acc' }] },
      options: ['$-\\frac{1}{2} < -\\frac{2}{3}$', '$-\\frac{1}{2} > -\\frac{2}{3}$', '$-\\frac{1}{2} = -\\frac{2}{3}$', '$\\frac{1}{2} < -\\frac{2}{3}$'],
      answer: 1,
      why: `Ortak payda 6: $-\\frac{3}{6}$ ve $-\\frac{4}{6}$. $-\\frac{3}{6}$ sıfıra daha yakın, yani büyük. Pozitif bir sayı negatiften küçük olamaz.`,
    },
    {
      k: 'input',
      text: `$-\\frac{9}{20}$ sayısını ondalık olarak yaz.`,
      answer: '-0,45',
      hints: [`Önce $\\frac{9}{20}$'yi ele al. Paydayı $100$ yap.`, `$20 \\cdot 5 = 100$. Payı da $5$ ile çarp: $\\frac{45}{100}$.`],
      solution: `$\\frac{9}{20} = \\frac{45}{100} = 0{,}45$. Eksi işareti kalır: $-0{,}45$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 450 dolayı',
      who: 'Pisagorcular',
      text: `Pisagorcular her uzunluğun iki tam sayının oranı olduğuna inanırdı. "Rasyonel" sözü "oran" anlamındaki Latince *ratio*'dan gelir.\n\nSonra kenarı 1 olan karenin köşegenine baktılar. Bu uzunluk hiçbir kesirle yazılamaz. Böylece **irrasyonel** sayılar bulundu.`,
      viz: { t: 'geo', pts: { A: [0, 0], B: [1, 0], C: [1, 1], D: [0, 1] }, polys: ['ABCD'], segs: [{ s: 'AB', label: '1' }, { s: 'BC', label: '1' }, { s: 'AC', label: '?', tone: 'warn' }], rights: ['ABC'] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Tarif ($\\frac{3}{4}$ bardak), yüzde ve oranlar, hisse senedi fiyatındaki değişim ($-\\frac{1}{2}$ lira), yapı ölçüleri: günlük hayatın neredeyse bütün sayıları rasyoneldir.\n\nHesap makinesi $\\frac{1}{3}$ yerine $0{,}3333$ gösterir. Bu yaklaşık değerdir.`,
      viz: { t: 'frac', shape: 'pie', items: [{ n: 3, d: 4, label: '3/4 bardak' }] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Rasyonel sayı $\\frac{a}{b}$, $b \\neq 0$.\n- Tam sayılar, kesirler, ondalıklar rasyoneldir.\n- Kesir, ondalığa bölerek çevrilir: biter veya devreder.\n- Negatiflerde sıfıra yakın olan büyüktür.\n\nKarıştırma: $-\\frac{1}{2}$ sayısı $-\\frac{2}{3}$'ten **büyüktür**.`,
      viz: { t: 'numline', min: -1, max: 0, step: 1 / 6, labelEvery: 6, marks: [{ x: -2 / 3, label: '−2/3', tone: 'acc' }, { x: -0.5, label: '−1/2', tone: 'info' }] },
    },
  ],
  gens: [
    // fraction to decimal (terminating)
    (r, lv) => {
      const d = r.pick(lv === 1 ? [2, 4, 5, 10] : lv === 2 ? [8, 20, 25, 40, 50] : [16, 20, 25, 40, 80]);
      let n = r.nz(-2 * d + 1, 2 * d - 1);
      if (n % d === 0) n = n > 0 ? n + 1 : n - 1;
      const ans = n / d;
      return numQ({
        text: `$${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}$ sayısının ondalık yazılışı hangisidir?`,
        ans,
        positive: false,
        wrong: [-ans, ans * 10, ans / 10],
        sol: [`Payı paydaya böl: $${Math.abs(n)} \\div ${d} = ${tex(Math.abs(ans))}$`, `İşaret $${n < 0 ? '-' : '+'}$: $${tex(ans)}$`],
      });
    },
    // the greatest or the smallest rational number
    (r, lv) => {
      const dens = lv === 1 ? [4] : lv === 2 ? [2, 3, 4, 5, 6] : [3, 4, 5, 6, 8];
      const items: { n: number; d: number }[] = [];
      const seen = new Set<number>();
      let guard = 0;
      while (items.length < 5 && guard++ < 300) {
        const d = r.pick(dens);
        let n = lv === 3 ? -r.int(1, 2 * d - 1) : r.nz(-2 * d + 1, 2 * d - 1);
        if (n % d === 0) n += n > 0 ? 1 : -1;
        const k = Math.round((n / d) * 1e6);
        if (seen.has(k)) continue;
        seen.add(k);
        items.push({ n, d });
      }
      const L = items.reduce((acc, i) => lcm(acc, i.d), 1);
      const big = lv === 1 ? true : r.bool();
      const vals = items.map((i) => i.n / i.d);
      const target = big ? Math.max(...vals) : Math.min(...vals);
      const right = items[vals.indexOf(target)];
      return mcq({
        text: big ? 'Hangisi **en büyük** sayıdır?' : 'Hangisi **en küçük** sayıdır?',
        right: `$${fr(right.n, right.d)}$`,
        wrong: items.filter((i) => i !== right).map((i) => `$${fr(i.n, i.d)}$`),
        sol: [`Ortak payda $${L}$: ${items.map((i) => `$${rawFr((i.n * L) / i.d, L)}$`).join(' ; ')}`, `${big ? 'En büyüğü' : 'En küçüğü'} $${rawFr((right.n * L) / right.d, L)}$, yani $${fr(right.n, right.d)}$.`],
      });
    },
    // between which two integers
    (r, lv) => {
      const d = r.int(2, lv === 3 ? 12 : 9);
      let n = lv === 1 ? r.int(1, 4 * d) : lv === 2 ? -r.int(1, 4 * d) : r.nz(-8 * d, 8 * d);
      if (n % d === 0) n += n > 0 ? 1 : -1;
      const k = Math.floor(n / d);
      const pair = (x: number) => `$${tex(x)}$ ile $${tex(x + 1)}$`;
      const wrongs = [k - 1, k + 1, -k - 1, k - 2, k + 2].filter((x) => x !== k);
      return mcq({
        text: `$${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}$ sayısı hangi iki ardışık tam sayı arasındadır?`,
        right: pair(k),
        wrong: [...new Set(wrongs)].slice(0, 4).map(pair),
        sol: [`$${d} \\cdot ${sg(k)} = ${tex(d * k)}$ ve $${d} \\cdot ${sg(k + 1)} = ${tex(d * (k + 1))}$`, `$${tex(d * k)} < ${tex(n)} < ${tex(d * (k + 1))}$ olduğundan sayı $${tex(k)}$ ile $${tex(k + 1)}$ arasındadır.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Rasyonel sayılarla işlemler
const add = (x: Frac, y: Frac) => simp(x.n * y.d + y.n * x.d, x.d * y.d);
const sub = (x: Frac, y: Frac) => simp(x.n * y.d - y.n * x.d, x.d * y.d);
const mul = (x: Frac, y: Frac) => simp(x.n * y.n, x.d * y.d);
const div = (x: Frac, y: Frac) => simp(x.n * y.d, x.d * y.n);

const rasyonelIslem: Lesson = {
  id: 'ort-rasyonel-islem',
  goal: 'Rasyonel sayılarla dört işlemi ve çok adımlı işlemleri işlem önceliğine uyarak yapabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir arkadaşına $\\frac{3}{4}$ lira borcun var. $\\frac{1}{2}$ lira ödedin. Borcun ne kadar kaldı?\n\nİşlem $-\\frac{3}{4} + \\frac{1}{2}$ olur. Kesir kurallarını ve tam sayıların işaret kurallarını birlikte kullanacaksın.`,
      viz: { t: 'frac', items: [{ n: 3, d: 4, label: 'borç 3/4', tone: 'err' }, { n: 1, d: 2, label: 'ödenen 1/2', tone: 'ok' }] },
    },
    {
      k: 'explain',
      text: `Toplarken ve çıkarırken önce **paydaları eşitle**, sonra payları tam sayılardaki gibi işle.\n\n$$-\\frac{3}{4} + \\frac{1}{2} = -\\frac{3}{4} + \\frac{2}{4} = \\frac{-3 + 2}{4} = -\\frac{1}{4}$$`,
      viz: {
        t: 'dyn',
        param: { label: 'Ödenen (çeyrek lira)', min: 0, max: 6, value: 2 },
        view: (v) => ({
          t: 'numline',
          min: -1,
          max: 1,
          step: 0.25,
          labelEvery: 4,
          marks: [{ x: -0.75, label: '−3/4', tone: 'err' }],
          jumps: v === 0 ? [] : [{ from: -0.75, to: -0.75 + v / 4, label: `+${v}/4`, tone: 'ok' }],
        }),
        caption: (v) => {
          const raw = v === 3 ? '0' : rawFr(v - 3, 4);
          const sim = fr(v - 3, 4);
          return `$-\\frac{3}{4} + \\frac{${v}}{4} = ${raw}${sim !== raw && v !== 3 ? ` = ${sim}` : ''}$: ${v < 3 ? 'borç sürüyor' : v === 3 ? 'borç bitti' : 'artık alacaklısın'}`;
        },
        play: true,
      },
      rule: `Toplama ve çıkarmada paydaları eşitle, payları tam sayı kurallarıyla işle: $-\\frac{3}{4} + \\frac{2}{4} = -\\frac{1}{4}$.`,
    },
    {
      k: 'quiz',
      text: `$-\\frac{1}{3} + \\frac{1}{2}$ işleminin sonucu kaçtır?`,
      viz: { t: 'numline', min: -1, max: 1, step: 1 / 6, labelEvery: 6, marks: [{ x: -1 / 3, label: '−1/3', tone: 'info' }] },
      options: ['$-\\frac{1}{6}$', '$\\frac{1}{5}$', '$\\frac{1}{6}$', '$-\\frac{5}{6}$'],
      answer: 2,
      why: `Ortak payda 6: $-\\frac{2}{6} + \\frac{3}{6} = \\frac{1}{6}$. $\\frac{1}{5}$, payları ve paydaları ayrı ayrı toplamaktan çıkar.`,
    },
    {
      k: 'example',
      text: `$\\frac{2}{3} - \\frac{5}{6}$ ve $\\frac{1}{4} - \\left(-\\frac{1}{2}\\right)$ işlemlerini yap.`,
      lines: [`Birinci: ortak payda 6. $\\frac{4}{6} - \\frac{5}{6}$`, `Paylar: $4 - 5 = -1$. Sonuç $-\\frac{1}{6}$.`, `İkinci: eksiyi çıkarmak artıyı eklemektir. $\\frac{1}{4} + \\frac{1}{2}$`, `Ortak payda 4: $\\frac{1}{4} + \\frac{2}{4} = \\frac{3}{4}$`],
      viz: { t: 'numline', min: -0.5, max: 1, step: 1 / 12, labelEvery: 6, jumps: [{ from: 2 / 3, to: -1 / 6, label: '−5/6', tone: 'err' }, { from: 0.25, to: 0.75, label: '+1/2', tone: 'ok' }], marks: [{ x: -1 / 6, tone: 'err' }, { x: 0.75, tone: 'ok' }] },
    },
    {
      k: 'input',
      text: `$-\\frac{1}{2} - \\left(-\\frac{3}{4}\\right)$ işleminin sonucunu kesir olarak yaz.`,
      answer: '1/4',
      lowest: true,
      hints: [`Çıkarmayı toplamaya çevir: $-\\frac{1}{2} + \\frac{3}{4}$.`, `Ortak payda 4: $-\\frac{2}{4} + \\frac{3}{4}$.`],
      solution: `$-\\frac{1}{2} + \\frac{3}{4} = -\\frac{2}{4} + \\frac{3}{4} = \\frac{1}{4}$`,
    },
    {
      k: 'explain',
      text: `**Çarpma:** payları ve paydaları ayrı çarp. İşaret kuralı tam sayılardaki gibidir.\n\n$$\\left(-\\frac{2}{3}\\right) \\cdot \\frac{9}{4} = -\\frac{18}{12} = -\\frac{3}{2}$$\n\n**Bölme:** ikinci kesri ters çevirip çarp. İşaret yerinde kalır: $-\\frac{3}{4}$ sayısının tersi $-\\frac{4}{3}$.`,
      viz: {
        t: 'table',
        head: ['', 'Pay', 'Payda'],
        rows: [['$-\\frac{2}{3}$', '$-2$', '$3$'], ['$\\frac{9}{4}$', '$9$', '$4$'], ['Çarpım', '$-18$', '$12$'], ['Sade', { s: '$-3$', tone: 'acc' }, { s: '$2$', tone: 'acc' }]],
      },
      rule: `Çarpmada pay pay ile, payda payda ile çarpılır. Bölmede ikinci kesir ters çevrilip çarpılır. İşaret kuralı tam sayılardaki gibidir.`,
    },
    {
      k: 'quiz',
      text: `$\\left(-\\frac{3}{5}\\right) \\div \\left(-\\frac{9}{10}\\right)$ işleminin sonucu kaçtır?`,
      options: ['$-\\frac{2}{3}$', '$\\frac{27}{50}$', '$-\\frac{27}{50}$', '$\\frac{2}{3}$'],
      answer: 3,
      why: `Ters çevirip çarp: $\\left(-\\frac{3}{5}\\right) \\cdot \\left(-\\frac{10}{9}\\right) = \\frac{30}{45} = \\frac{2}{3}$. İki eksi çarpımı pozitif yapar.`,
    },
    {
      k: 'explain',
      text: `Çok adımlı işlemde sıra tam sayılardaki gibidir:\n\n1. Parantezin içi\n2. Üs\n3. Çarpma ve bölme (soldan sağa)\n4. Toplama ve çıkarma (soldan sağa)\n\nÇarpma, toplamadan önce yapılır.`,
      viz: {
        t: 'table',
        head: ['Sıra', 'İşlem'],
        rows: [[{ s: '1', tone: 'err' }, 'Parantez $( \\; )$'], [{ s: '2', tone: 'warn' }, 'Üs $a^n$'], [{ s: '3', tone: 'info' }, 'Çarpma $\\cdot$, bölme $\\div$'], [{ s: '4', tone: 'ok' }, 'Toplama $+$, çıkarma $-$']],
      },
      rule: `İşlem sırası: parantez, üs, çarpma ve bölme, toplama ve çıkarma. Rasyonel sayılarda da değişmez.`,
    },
    {
      k: 'example',
      text: `$\\frac{3}{4} - \\frac{1}{2} \\cdot \\left(-\\frac{1}{3}\\right)$ işlemini yap.`,
      lines: [`Önce çarpma: $\\frac{1}{2} \\cdot \\left(-\\frac{1}{3}\\right) = -\\frac{1}{6}$`, `İşlem şimdi: $\\frac{3}{4} - \\left(-\\frac{1}{6}\\right) = \\frac{3}{4} + \\frac{1}{6}$`, `Ortak payda 12: $\\frac{9}{12} + \\frac{2}{12}$`, `Sonuç: $\\frac{11}{12}$`],
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 1, max: 4, value: 1 },
        view: (v) => ({
          t: 'table',
          head: ['Adım', 'İfade'],
          rows: [
            ['0', '$\\frac{3}{4} - \\frac{1}{2} \\cdot \\left(-\\frac{1}{3}\\right)$'],
            ['1', '$\\frac{3}{4} - \\left(-\\frac{1}{6}\\right)$'],
            ['2', '$\\frac{3}{4} + \\frac{1}{6}$'],
            ['3', '$\\frac{9}{12} + \\frac{2}{12}$'],
            ['4', '$\\frac{11}{12}$'],
          ]
            .slice(0, v + 1)
            .map((r, i) => (i === v ? [r[0], { s: r[1], tone: 'acc' as const }] : r)),
        }),
        caption: (v) => ['Önce çarpma yapılır.', 'Eksiyi çıkarmak artıyı eklemektir.', 'Paydalar eşitlenir.', 'Paylar toplanır.'][v - 1],
        play: true,
      },
    },
    {
      k: 'input',
      text: `$\\left(-\\frac{2}{3} + \\frac{1}{6}\\right) \\cdot 6$ işleminin sonucu kaçtır?`,
      answer: -3,
      hints: [`Önce parantezin içi: ortak payda $6$.`, `$-\\frac{4}{6} + \\frac{1}{6} = -\\frac{3}{6} = -\\frac{1}{2}$`],
      solution: `Parantez: $-\\frac{1}{2}$. Sonra $-\\frac{1}{2} \\cdot 6 = -3$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1202',
      who: 'Pisalı Leonardo (Fibonacci)',
      text: `Fibonacci, *Liber Abaci* adlı kitabıyla Hint-Arap rakamlarını Avrupa'ya tanıttı. Tüccarlar Roma rakamlarını bırakmaya başladı.\n\nTüccarın günlük işi, oranlarla ve kesirli fiyatlarla hesap yapmaktı. Bu dersteki işlemler o hesapların devamıdır.`,
      viz: { t: 'table', head: ['Roma', 'Hint-Arap'], rows: [['XII', '$12$'], ['XLVIII', '$48$'], ['MCCII', '$1202$']] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Mutfakta tarif büyütmek ($\\frac{3}{4}$ bardak $\\cdot$ 2), müzikte ritim hesabı ($\\frac{3}{4}$ ölçü), hisse fiyatında değişim, bina planında ölçü hesabı: hep rasyonel işlem.\n\nOndalık sayılar rasyoneldir, hesap makinesi bunları aynı kurallarla işler.`,
      viz: { t: 'frac', items: [{ n: 3, d: 4, label: '3/4 bardak' }, { n: 3, d: 4, label: '3/4 bardak' }, { n: 4, d: 4, label: 'toplam: 1 bardak', tone: 'ok' }, { n: 2, d: 4, label: '+ 2/4 bardak', tone: 'ok' }] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Topla ve çıkar: önce paydaları eşitle.\n- Çarp: pay pay ile, payda payda ile.\n- Böl: ikinci kesri ters çevir, çarp.\n- İşlem sırası değişmez.\n\nKarıştırma: $\\frac{1}{2} + \\frac{1}{3} = \\frac{5}{6}$, $\\frac{2}{5}$ değil.`,
      viz: { t: 'frac', items: [{ n: 3, d: 6, label: '1/2 = 3/6', tone: 'info' }, { n: 2, d: 6, label: '1/3 = 2/6', tone: 'vio' }, { n: 5, d: 6, label: '5/6', tone: 'acc' }] },
    },
  ],
  gens: [
    // add or subtract fractions
    (r, lv) => {
      let a: Frac, b: Frac, ans: Frac;
      let guard = 0;
      const pairs = lv === 1 ? [[2, 2], [3, 3], [4, 4], [5, 5], [6, 6]] : lv === 2 ? [[2, 4], [3, 6], [4, 8], [2, 6], [5, 10], [3, 9]] : [[3, 4], [2, 5], [3, 5], [4, 5], [2, 3], [3, 7]];
      const minus = r.bool();
      do {
        const [d1, d2] = r.pick(pairs);
        const sw = r.bool();
        a = { n: r.nz(-d1 * 2, d1 * 2), d: sw ? d2 : d1 };
        b = { n: r.nz(-d2 * 2, d2 * 2), d: sw ? d1 : d2 };
        ans = minus ? sub(a, b) : add(a, b);
      } while (ans.n === 0 && guard++ < 50);
      return fracQ({
        text: `$${fr(a.n, a.d)} ${minus ? '-' : '+'} ${sfr(b.n, b.d)}$ işleminin sonucu kaçtır?`,
        ans: [ans.n, ans.d],
        wrong: [[a.n + (minus ? -b.n : b.n), a.d + b.d], [a.n + (minus ? -b.n : b.n), Math.max(a.d, b.d)], [-ans.n, ans.d]],
        sol: [`Ortak payda: $${lcm(a.d, b.d)}$`, `$${rawFr((a.n * lcm(a.d, b.d)) / a.d, lcm(a.d, b.d))} ${minus ? '-' : '+'} ${(b.n < 0 ? `\\left(${rawFr((b.n * lcm(a.d, b.d)) / b.d, lcm(a.d, b.d))}\\right)` : rawFr((b.n * lcm(a.d, b.d)) / b.d, lcm(a.d, b.d)))}$`, `Sonuç: $${fr(ans.n, ans.d)}$`],
      });
    },
    // multiply or divide
    (r, lv) => {
      let a: Frac, b: Frac, c: Frac;
      do {
        a = { n: r.nz(-6, 6), d: r.int(2, 7) };
        b = { n: r.nz(-6, 6), d: r.int(2, 7) };
        c = { n: r.nz(-6, 6), d: r.int(2, 7) };
      } while (a.n % a.d === 0 && b.n % b.d === 0);
      const divide = lv > 1 && r.bool();
      let ans: Frac;
      let text: string;
      let wrong: [number, number][];
      if (lv === 3) {
        ans = mul(div(a, b), c);
        text = `$${fr(a.n, a.d)} \\div ${sfr(b.n, b.d)} \\cdot ${sfr(c.n, c.d)}$ işleminin sonucu kaçtır?`;
        wrong = [[ans.n, -ans.d], [a.n * c.n * b.n, a.d * c.d * b.d], [mul(a, mul(b, c)).n, mul(a, mul(b, c)).d], [div(a, mul(b, c)).n, div(a, mul(b, c)).d]];
        wrong = wrong.map(([n, d]) => [n, Math.abs(d)] as [number, number]);
      } else if (divide) {
        ans = div(a, b);
        text = `$${fr(a.n, a.d)} \\div ${sfr(b.n, b.d)}$ işleminin sonucu kaçtır?`;
        wrong = [[a.n * b.n, a.d * b.d], [-ans.n, ans.d], [a.n * b.d, a.d + b.n]];
      } else {
        ans = mul(a, b);
        text = `$${fr(a.n, a.d)} \\cdot ${sfr(b.n, b.d)}$ işleminin sonucu kaçtır?`;
        wrong = [[a.n * b.n, a.d + b.d], [-ans.n, ans.d], [a.n * b.d, a.d * b.n]];
      }
      return fracQ({
        text,
        ans: [ans.n, ans.d],
        wrong: wrong.filter(([, d]) => d !== 0),
        sol: lv === 3 ? [`Soldan sağa: önce bölme. İkinci kesri ters çevir ve çarp: $${fr(div(a, b).n, div(a, b).d)}$`, `Sonra çarp: $${fr(div(a, b).n, div(a, b).d)} \\cdot ${sfr(c.n, c.d)} = ${fr(ans.n, ans.d)}$`] : divide ? [`İkinci kesri ters çevir: $${fr(a.n, a.d)} \\cdot ${sfr(b.d, b.n)}$`, `Sonuç: $${fr(ans.n, ans.d)}$`] : [`Paylar: $${a.n} \\cdot ${sg(b.n)} = ${a.n * b.n}$, paydalar: $${a.d} \\cdot ${b.d} = ${a.d * b.d}$`, `Sadeleştir: $${fr(ans.n, ans.d)}$`],
      });
    },
    // several steps
    (r, lv) => {
      const mk = (): Frac => ({ n: r.nz(-5, 5), d: r.int(2, 6) });
      let x: Frac, y: Frac, z: Frac;
      do {
        x = mk();
        y = mk();
        z = mk();
      } while (Math.abs(x.n) === x.d || Math.abs(y.n) === y.d || Math.abs(z.n) === z.d);
      const F = (f: Frac) => sfr(f.n, f.d);
      let ans: Frac;
      let wrongF: Frac;
      let text: string;
      let step: string;
      if (lv === 1) {
        ans = add(x, mul(y, z));
        wrongF = mul(add(x, y), z);
        text = `${fr(x.n, x.d)} + ${F(y)} \\cdot ${F(z)}`;
        step = `Önce çarpma: $${F(y)} \\cdot ${F(z)} = ${fr(mul(y, z).n, mul(y, z).d)}$`;
      } else if (lv === 2) {
        ans = mul(add(x, y), z);
        wrongF = add(x, mul(y, z));
        text = `\\left(${fr(x.n, x.d)} + ${F(y)}\\right) \\cdot ${F(z)}`;
        step = `Önce parantez: $${fr(x.n, x.d)} + ${F(y)} = ${fr(add(x, y).n, add(x, y).d)}$`;
      } else {
        ans = sub(x, div(y, z));
        wrongF = div(sub(x, y), z);
        text = `${fr(x.n, x.d)} - ${F(y)} \\div ${F(z)}`;
        step = `Önce bölme: $${F(y)} \\div ${F(z)} = ${fr(div(y, z).n, div(y, z).d)}$`;
      }
      return fracQ({
        text: `$${text}$ işleminin sonucu kaçtır?`,
        ans: [ans.n, ans.d],
        wrong: [[wrongF.n, wrongF.d], [-ans.n, ans.d], [ans.n + 1, ans.d]],
        sol: [step, `Sonuç: $${fr(ans.n, ans.d)}$`],
      });
    },
  ],
};

export default [negatif, tamToplama, tamCarpma, mutlak, rasyonel, rasyonelIslem] satisfies Lesson[];
