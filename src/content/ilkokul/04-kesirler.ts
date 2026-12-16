// İlkokul · Kesirler
import type { Lesson, Rng } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, gcd, tex } from '../../core/num';

/** a numerator from 1 to d-1 that has no common factor with d (so that the fraction is already in lowest terms) */
const coprimeN = (r: Rng, d: number): number => r.pick(Array.from({ length: d - 1 }, (_, i) => i + 1).filter((n) => gcd(n, d) === 1));

// ---------------------------------------------------------------- Bütün, yarım, çeyrek
const yarimCeyrek: Lesson = {
  id: 'ilk-yarim-ceyrek',
  goal: 'Bir bütünü eş parçalara bölüp yarımı ve çeyreği tanıyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'İki kardeş bir pideyi paylaşacak. İkisi de aynı miktarı almak ister.\n\nBunun için pideyi **eşit** büyüklükte iki parçaya bölmek gerekir.',
      viz: { t: 'frac', items: [{ n: 1, d: 2, label: 'Her kardeşe bir parça' }], shape: 'pie' },
    },
    {
      k: 'explain',
      text: 'Parçalanmamış şeye **bütün** denir: bir pide, bir elma, bir kâğıt.\n\nBütünü aynı büyüklükte parçalara böleriz. Bu parçalara **eş parça** denir.',
      viz: {
        t: 'dyn',
        param: { label: 'Eş parça sayısı', min: 1, max: 8, value: 4 },
        view: (v) => ({ t: 'frac', items: [{ n: 1, d: v, label: v === 1 ? 'bütün' : v === 2 ? 'yarım' : v === 4 ? 'çeyrek' : `${v} parça` }] }),
        caption: (v) => (v === 1 ? 'Bütün henüz bölünmedi: tek parça.' : `Bütün ${v} eş parçaya bölündü. Boyalı olan bir eş parça.`),
        play: true,
      },
      rule: 'Bütünü aynı büyüklükte parçalara bölersek eş parçalar elde ederiz.',
    },
    {
      k: 'explain',
      text: 'Bir bütün **2 eş parçaya** bölünürse her parçaya **yarım** denir.\n\nİki yarım birleşince bir bütün olur.',
      viz: { t: 'frac', items: [{ n: 1, d: 2, label: 'yarım' }, { n: 2, d: 2, label: '1 bütün' }] },
      rule: 'Bütün 2 eş parçaya bölünürse her parça bir yarımdır. 2 yarım = 1 bütün.',
    },
    {
      k: 'quiz',
      text: 'Hangi şekilde boyalı parça **yarım**dır?',
      viz: { t: 'frac', items: [{ n: 1, d: 2, label: 'A' }, { n: 1, d: 3, label: 'B' }, { n: 1, d: 4, label: 'C' }] },
      options: ['Bütün 2 eş parçaya bölünmüş, 1 parça boyalı', 'Bütün 3 eş parçaya bölünmüş, 1 parça boyalı', 'Bütün 4 eş parçaya bölünmüş, 1 parça boyalı', 'Bütün boyalı'],
      answer: 0,
      why: 'Yarım, bütünün 2 eş parçasından biridir. 3 veya 4 parça olsaydı her parça yarımdan küçük olurdu.',
    },
    {
      k: 'explain',
      text: 'Bir bütün **4 eş parçaya** bölünürse her parçaya **çeyrek** denir.\n\n2 çeyrek birleşince bir yarım olur. 4 çeyrek birleşince bir bütün olur.',
      viz: { t: 'frac', items: [{ n: 1, d: 4, label: 'çeyrek' }, { n: 2, d: 4, label: 'yarım' }, { n: 4, d: 4, label: 'bütün' }] },
      rule: 'Bütün 4 eş parçaya bölünürse her parça bir çeyrektir. 2 çeyrek = 1 yarım, 4 çeyrek = 1 bütün.',
    },
    {
      k: 'quiz',
      text: 'Bir tarta 4 eş dilime kesildi. Bir dilimi yenirse yenen kısım tartanın neyidir?',
      viz: { t: 'frac', items: [{ n: 1, d: 4, label: 'yenen' }], shape: 'pie' },
      options: ['Yarısı', 'Hepsi', 'Çeyreği', 'Hiçbiri'],
      answer: 2,
      why: 'Bütün 4 eş parçaya bölünmüş. Bir parça bir çeyrektir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Parçalar **eş değilse** yarım veya çeyrek demeyiz.\n\nAşağıdaki kâğıt iki parçaya bölünmüş ama parçalar aynı büyüklükte değil. Boyalı parça yarım değildir.',
      viz: {
        t: 'grid',
        w: 6,
        h: 2,
        rects: [
          { x: 0, y: 0, w: 2, h: 2, tone: 'warn', label: 'küçük' },
          { x: 2, y: 0, w: 4, h: 2, tone: 'dim', label: 'büyük' },
        ],
      },
    },
    {
      k: 'example',
      text: 'Bir sepette 12 elma var. Elmaların yarısı ve çeyreği kaç elmadır?',
      viz: { t: 'dots', groups: [6, 6], perRow: 6, labels: ['yarım: 6', 'yarım: 6'] },
      lines: ['Yarısını bulmak için 12 elmayı 2 eş gruba böl: $12 \\div 2 = 6$', 'Yarısı $6$ elmadır.', 'Çeyreğini bulmak için 4 eş gruba böl: $12 \\div 4 = 3$', 'Çeyreği $3$ elmadır.'],
    },
    {
      k: 'input',
      text: 'Bir bütün kaç çeyrekten oluşur?',
      viz: { t: 'frac', items: [{ n: 1, d: 4, label: 'çeyrek' }, { n: 4, d: 4, label: '1 bütün' }] },
      answer: 4,
      hints: ['Çeyrek, bütünün 4 eş parçasından biridir.'],
      solution: 'Bütün 4 eş parçaya bölünürse her parça bir çeyrektir. Bir bütün $4$ çeyrektir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1650 dolayı',
      who: 'Kâtip Ahmes, Mısır',
      text: 'Ahmes adlı kâtip, ekmek paylaştırma, tarla alanı ve ambar hacmi gibi 84 problem yazdı. Ekmeği eşit paylaştırmak için kesirler gerekiyordu.\n\nMısırlılar kesirleri çok eski çağlarda kullandı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Yarım ve çeyrek her yerde: yarım ekmek, çeyrek kilo peynir, saatte çeyrek geçe. Tarifte "yarım bardak süt" yazar.\n\nSaatte yelkovan kadranın çeyreğini dolaşınca "çeyrek geçe" olur.',
      viz: { t: 'clock', h: 9, m: 15 },
    },
    {
      k: 'quiz',
      text: 'Ali bir ekmeği 2 eş parçaya böldü ve parçalardan birini yedi. Ekmeğin ne kadarı kaldı?',
      options: ['Çeyreği', 'Hiçbiri', 'Bütünü', 'Yarısı'],
      answer: 3,
      why: 'Ekmek 2 eş parçaya bölündü. Biri yendi, biri kaldı. Kalan parça bir yarımdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: { t: 'frac', items: [{ n: 2, d: 2, label: '2 yarım', tone: 'info' }, { n: 4, d: 4, label: '4 çeyrek', tone: 'ok' }, { n: 1, d: 1, label: '1 bütün' }] },
      text: '- Eş parçalar aynı büyüklüktedir.\n- 2 eş parçadan biri: **yarım**.\n- 4 eş parçadan biri: **çeyrek**.\n- 2 yarım = 4 çeyrek = 1 bütün.\n\nKarıştırma: **yarım** büyüktür, **çeyrek** küçüktür.',
    },
  ],
  gens: [
    // name of the coloured part
    (r, lv) => {
      const dd = lv === 3 ? 4 : r.pick([2, 4]);
      const nn = lv === 3 ? r.pick([2, 4]) : 1;
      const key = nn === dd ? 'Bütün' : nn * 2 === dd ? 'Yarım' : 'Çeyrek';
      const pool = ['Yarım', 'Çeyrek', 'Bütün', 'İki bütün', 'Eş parça değil'].filter((x) => x !== key);
      return mcq({
        text: `${r.pick(['Pide', 'Pasta', 'Kâğıt', 'Çikolata'])} eş parçalara bölünmüş. Boyalı kısım bütünün neyidir?`,
        viz: { t: 'frac', items: [{ n: nn, d: dd, label: '?', tone: r.pick(['acc', 'info', 'ok'] as const) }], shape: r.bool() ? 'pie' : 'bar' },
        right: key,
        wrong: pool,
        sol: [`Bütün ${dd} eş parçaya bölünmüş. ${nn} parça boyalı.`, key === 'Bütün' ? 'Parçaların hepsi boyalı: bütün.' : key === 'Yarım' ? 'Bütünün yarısı boyalı: yarım.' : 'Bütünün 4 eş parçasından biri: çeyrek.'],
      });
    },
    // how many halves / quarters in some wholes
    (r, lv) => {
      const half = r.bool();
      const wholes = lv === 1 ? 1 : lv === 2 ? r.int(2, 3) : r.int(3, 5);
      const per = half ? 2 : 4;
      const name = half ? 'yarım' : 'çeyrek';
      return numQ({
        text: `${wholes === 1 ? 'Bir bütün' : `${wholes} bütün`} kaç ${name} eder?`,
        ans: wholes * per,
        wrong: [wholes + per, per, wholes * (per === 2 ? 4 : 2)],
        sol: [`1 bütün $${per}$ ${name} eder.`, wholes === 1 ? `Cevap: $${per}$` : `$${wholes} \\times ${per} = ${wholes * per}$`],
      });
    },
    // half or quarter of a group
    (r, lv) => {
      const half = lv === 1 ? true : r.bool();
      const per = half ? 2 : 4;
      const part = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(2, 9) : r.int(4, 12);
      const total = part * per;
      const who = r.pick(['Ece', 'Ali', 'Can', 'Elif']);
      const thing = r.pick(['bilye', 'kalem', 'elma', 'çikolata']);
      const left = lv === 3;
      return numQ({
        text: left ? `${who} ${total} ${thing} topladı. Bunların ${half ? 'yarısını' : 'çeyreğini'} arkadaşına verdi. Kaç ${thing} kaldı?` : `${who} ${total} ${thing} topladı. Bunların ${half ? 'yarısı' : 'çeyreği'} kaç tanedir?`,
        ans: left ? total - part : part,
        wrong: left ? [part, total, total + part] : [total - part, total + per, per],
        sol: [`${half ? 'Yarısı için 2' : 'Çeyreği için 4'} eş gruba böl: $${total} \\div ${per} = ${part}$`, left ? `Verdi: $${part}$. Kalan: $${total} - ${part} = ${total - part}$` : `Cevap: $${part}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Pay ve payda
const payPayda: Lesson = {
  id: 'ilk-pay-payda',
  goal: 'Boyalı kısmı kesir olarak yazabilir, pay ve paydayı söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir pizza 8 eş dilime kesildi. Sen 3 dilim yedin.\n\n"Pizzanın yarısı" demek doğru olmaz. Yenen kısmı tam söylemek için yeni bir yazıya ihtiyacımız var.',
      viz: { t: 'frac', items: [{ n: 3, d: 8 }], shape: 'pie' },
    },
    {
      k: 'explain',
      text: 'Bu yazıya **kesir** denir. Kesir iki sayıyla yazılır.\n\nAlttaki sayı **payda**: bütün kaç eş parçaya bölündü.\nÜstteki sayı **pay**: bunlardan kaç parça alındı.\n\nAradaki çizgiye **kesir çizgisi** denir.',
      viz: { t: 'frac', items: [{ n: 3, d: 8, label: '3/8' }] },
      rule: 'Kesirde payda, bütünün kaç eş parçaya bölündüğünü; pay, kaç parça alındığını gösterir.',
    },
    {
      k: 'quiz',
      text: 'Şekildeki boyalı kısım hangi kesirdir?',
      viz: { t: 'frac', items: [{ n: 2, d: 5, label: '?' }] },
      options: ['$\\frac{2}{5}$', '$\\frac{5}{2}$', '$\\frac{3}{5}$', '$\\frac{2}{3}$'],
      answer: 0,
      why: 'Bütün 5 eş parçaya bölünmüş: payda $5$. Boyalı parça 2 tane: pay $2$. Kesir $\\frac{2}{5}$ olur.',
    },
    {
      k: 'explain',
      text: 'Payı $1$ olan kesre **birim kesir** denir. Bir eş parçayı gösterir.\n\n$\\frac{1}{2}$ yarımdır, $\\frac{1}{4}$ çeyrektir. Payda büyüdükçe parça küçülür.',
      viz: { t: 'frac', items: [{ n: 1, d: 2 }, { n: 1, d: 3 }, { n: 1, d: 4 }, { n: 1, d: 6 }] },
      rule: 'Payı 1 olan kesre birim kesir denir. Payda büyüdükçe parça küçülür.',
    },
    {
      k: 'input',
      text: 'Boyalı kısmı kesir olarak yaz. Yanıtı $3/8$ gibi yaz.',
      viz: { t: 'frac', items: [{ n: 5, d: 6, label: '?' }] },
      answer: '5/6',
      lowest: true,
      hints: ['Önce parçaların hepsini say: bu payda olur.', 'Sonra boyalı parçaları say: bu pay olur.'],
      solution: 'Bütün $6$ eş parçaya bölünmüş: payda $6$. Boyalı parça $5$: pay $5$. Kesir $\\frac{5}{6}$.',
    },
    {
      k: 'explain',
      text: 'Kesirler sayı doğrusunda $0$ ile $1$ arasında durur. Bu aralığı payda kadar eş parçaya böleriz.\n\n$\\frac{3}{4}$ için aralık 4 eş parçaya bölünür. Başlangıçtan 3 parça ilerlenir.',
      viz: { t: 'numline', min: 0, max: 1, step: 0.25, labelEvery: 4, marks: [{ x: 0.25, label: '1/4', tone: 'info' }, { x: 0.5, label: '2/4', tone: 'info' }, { x: 0.75, label: '3/4' }] },
      rule: 'Kesir, sayı doğrusunda 0 ile 1 arasında yer alır. Aralık, payda kadar eş parçaya bölünür.',
    },
    {
      k: 'explain',
      text: 'Pay ile payda eşit olursa tüm parçalar alınmıştır. Bu bir **bütün**dür.\n\n$$\\frac{4}{4} = 1 \\qquad \\frac{8}{8} = 1$$',
      viz: { t: 'frac', items: [{ n: 4, d: 4, label: '4/4 = 1' }, { n: 8, d: 8, label: '8/8 = 1' }] },
      rule: 'Pay ile payda eşitse kesir 1 bütündür: $\\frac{4}{4} = 1$.',
    },
    {
      k: 'example',
      text: 'Bir çikolata 5 eş parçaya bölündü. Ece 2 parçasını yedi. Yediği ve kalan kısım hangi kesirdir?',
      viz: { t: 'frac', items: [{ n: 2, d: 5, label: 'yenen', tone: 'warn' }, { n: 3, d: 5, label: 'kalan', tone: 'ok' }] },
      lines: ['Payda: bütün $5$ eş parçaya bölündü.', 'Yenen parça $2$: yenen kısım $\\frac{2}{5}$.', 'Kalan parça $5 - 2 = 3$: kalan kısım $\\frac{3}{5}$.'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Payda her zaman **toplam** parça sayısıdır, boyalı parça sayısı değil. Parçalar da eş olmalıdır.\n\n3 parçadan 1\'i boyalıysa kesir $\\frac{1}{3}$ olur, $\\frac{1}{2}$ değil.',
      viz: { t: 'frac', items: [{ n: 1, d: 3, label: '1/3' }] },
    },
    {
      k: 'quiz',
      text: 'Hangisi bir **birim kesir**dir?',
      options: ['$\\frac{3}{4}$', '$\\frac{1}{7}$', '$\\frac{7}{7}$', '$\\frac{2}{5}$'],
      answer: 1,
      why: 'Birim kesrin payı $1$\'dir. $\\frac{1}{7}$ bütünün 7 eş parçasından biridir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1650 dolayı',
      who: 'Kâtip Ahmes, Mısır',
      text: 'Mısırlılar payı 1 olan kesirleri çok kullandı. $\\frac{3}{4}$ kesrini $\\frac{1}{2} + \\frac{1}{4}$ diye yazdılar.\n\nKesirler, ekmeği ve tarlayı eşit paylaştırma ihtiyacından doğdu.',
      viz: { t: 'frac', items: [{ n: 1, d: 2, label: '1/2', tone: 'info' }, { n: 1, d: 4, label: '1/4', tone: 'ok' }, { n: 3, d: 4, label: '3/4' }] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Kesirler günlük hayatta her yerde: pizzanın 8 dilimi, çikolatanın 6 karesi, telefon pilinin yarısı, tarifteki $\\frac{3}{4}$ bardak süt.\n\nOynat: pizza dilim dilim yenir, pay büyür.',
      viz: {
        t: 'dyn',
        param: { label: 'Yenen dilim (pay)', min: 0, max: 8, value: 3 },
        view: (v) => ({ t: 'frac', items: [{ n: v, d: 8, label: `${v}/8` }], shape: 'pie' }),
        caption: (v) => (v === 8 ? 'Payda 8, pay 8: $\\frac{8}{8} = 1$ bütün yendi.' : `Payda 8, pay ${v}: yenen kısım $\\frac{${v}}{8}$`),
        play: true,
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Payda: bütün kaç eş parçaya bölündü.\n- Pay: kaç parça alındı.\n- Payı 1 olan kesir: birim kesir.\n- Pay = payda ise kesir 1 bütündür.\n\nKarıştırma: **pay** üstte, **payda** alttadır.',
    },
  ],
  gens: [
    // read the coloured part
    (r, lv) => {
      const d = lv === 1 ? r.int(2, 6) : lv === 2 ? r.int(4, 10) : r.int(7, 12);
      const n = coprimeN(r, d);
      return fracQ({
        text: 'Boyalı kısım kesir olarak yazılırsa hangisi olur?',
        viz: { t: 'frac', items: [{ n, d, label: '?' }], shape: lv === 2 ? 'pie' : 'bar' },
        ans: [n, d],
        wrong: [[d, n], [d - n, d], [n, d + 1]],
        sol: [`Parçaların hepsi: $${d}$. Payda $${d}$.`, `Boyalı parça: $${n}$. Pay $${n}$.`, `Kesir $${fr(n, d)}$`],
      });
    },
    // the pizza: eaten and left
    (r, lv) => {
      const d = lv === 1 ? r.pick([4, 6, 8]) : r.int(5, 12);
      const who = r.pick(['Ali', 'Ece', 'Can', 'Elif']);
      const other = r.pick(['Deniz', 'Mert', 'Sibel', 'Ayşe']);
      if (lv === 1) {
        const n = coprimeN(r, d);
        return fracQ({
          text: `Bir pizza ${d} eş dilime kesildi. ${who} ${n} dilim yedi. ${who} pizzanın kaçta kaçını yedi?`,
          viz: { t: 'frac', items: [{ n, d, label: '?' }], shape: 'pie' },
          ans: [n, d],
          wrong: [[d, n], [d - n, d], [n, d - 1]],
          sol: [`Payda: $${d}$ eş dilim.`, `Pay: yenen dilim $${n}$.`, `Kesir $${fr(n, d)}$`],
        });
      }
      if (lv === 2) {
        const n = coprimeN(r, d);
        return fracQ({
          text: `Bir pizza ${d} eş dilime kesildi. ${who} ${n} dilim yedi. Pizzanın kaçta kaçı kaldı?`,
          viz: { t: 'frac', items: [{ n, d, tone: 'warn', label: 'yenen' }], shape: 'pie' },
          ans: [d - n, d],
          wrong: [[n, d], [d - n, n], [d, d - n]],
          sol: [`Kalan dilim: $${d} - ${n} = ${d - n}$`, `Payda yine $${d}$.`, `Kalan kısım $${fr(d - n, d)}$`],
        });
      }
      let a = 1;
      let b = 1;
      for (let i = 0; i < 50; i++) {
        a = r.int(1, Math.floor((d - 2) / 2));
        b = r.int(1, d - a - 1);
        if (gcd(d - a - b, d) === 1) break;
      }
      return fracQ({
        text: `Bir pizza ${d} eş dilime kesildi. ${who} ${a} dilim, ${other} ${b} dilim yedi. Pizzanın kaçta kaçı kaldı?`,
        ans: [d - a - b, d],
        wrong: [[a + b, d], [d - a, d], [d - b, d], [d - a - b, a + b]],
        sol: [`Yenen dilim: $${a} + ${b} = ${a + b}$`, `Kalan dilim: $${d} - ${a + b} = ${d - a - b}$`, `Kalan kısım $${fr(d - a - b, d)}$`],
      });
    },
    // the point on the number line
    (r, lv) => {
      const d = lv === 1 ? r.pick([2, 4]) : lv === 2 ? r.pick([3, 5, 6]) : r.pick([7, 8, 10]);
      const n = coprimeN(r, d);
      return fracQ({
        text: 'Sayı doğrusunda $0$ ile $1$ arası eş parçalara bölünmüş. İşaretli nokta hangi kesri gösteriyor?',
        viz: { t: 'numline', min: 0, max: 1, step: 1 / d, labelEvery: d, marks: [{ x: n / d, label: '?' }] },
        ans: [n, d],
        wrong: [[d, n], [n, d + 1], [n + 1, d], [d - n, d]],
        sol: [`Aralık $${d}$ eş parçaya bölünmüş. Payda $${d}$.`, `Nokta $0$'dan $${n}$ parça ilerde. Pay $${n}$.`, `Kesir $${fr(n, d)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Kesirleri karşılaştırma
const karsilastir: Lesson = {
  id: 'ilk-kesir-karsilastir',
  goal: 'İki kesirden hangisinin büyük olduğunu söyleyebilir, kesirleri sıralayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Ali pizzanın $\\frac{3}{8}$\'ini, Ece $\\frac{5}{8}$\'ini yedi. Kim daha çok yedi?\n\nKesirleri karşılaştırmayı öğrenince şekle bakmadan bunu bulursun.',
      viz: { t: 'frac', items: [{ n: 3, d: 8, label: 'Ali' }, { n: 5, d: 8, label: 'Ece', tone: 'info' }] },
    },
    {
      k: 'explain',
      text: 'Paydalar eşitse parçalar aynı büyüklüktedir. O zaman **payı büyük olan** kesir büyüktür: daha çok parça var.\n\n$$\\frac{2}{5} < \\frac{4}{5}$$\n\n$<$ işareti "küçüktür" diye okunur.',
      viz: {
        t: 'dyn',
        param: { label: 'Alttaki kesrin payı', min: 0, max: 5, value: 4 },
        view: (v) => ({ t: 'frac', items: [{ n: 2, d: 5, label: '2/5' }, { n: v, d: 5, tone: 'info', label: `${v}/5` }] }),
        caption: (v) => `$\\frac{2}{5} ${v > 2 ? '<' : v < 2 ? '>' : '='} \\frac{${v}}{5}$: ${v > 2 ? 'alttakinde daha çok parça var.' : v < 2 ? 'alttakinde daha az parça var.' : 'parça sayıları eşit.'}`,
      },
      rule: 'Paydalar eşitse payı büyük olan kesir büyüktür.',
    },
    {
      k: 'quiz',
      text: 'Hangisi daha büyüktür?',
      options: ['$\\frac{3}{7}$', '$\\frac{5}{7}$'],
      answer: 1,
      why: 'Paydalar eşit: parçalar aynı büyüklükte. $5$ parça, $3$ parçadan çoktur. $\\frac{5}{7}$ daha büyüktür.',
    },
    {
      k: 'explain',
      text: 'Paylar eşitse **paydası küçük olan** kesir büyüktür.\n\nBir bütün ne kadar çok parçaya bölünürse her parça o kadar küçülür. Yarım, çeyrekten büyüktür.\n\n$$\\frac{1}{2} > \\frac{1}{4} > \\frac{1}{8}$$',
      viz: {
        t: 'dyn',
        param: { label: 'Payda', min: 2, max: 10, value: 4 },
        view: (v) => ({ t: 'frac', items: [{ n: 1, d: 2, label: '1/2' }, { n: 1, d: v, tone: 'info', label: `1/${v}` }] }),
        caption: (v) => (v === 2 ? 'İki kesir aynı: $\\frac{1}{2} = \\frac{1}{2}$' : `Bütün ${v} parçaya bölündü, parça küçüldü: $\\frac{1}{${v}} < \\frac{1}{2}$`),
        play: true,
      },
      rule: 'Paylar eşitse paydası küçük olan kesir büyüktür: parçalar daha büyüktür.',
    },
    {
      k: 'quiz',
      text: 'Hangisi daha büyüktür?',
      viz: { t: 'frac', items: [{ n: 0, d: 3, label: '3 parça' }, { n: 0, d: 6, label: '6 parça' }] },
      options: ['$\\frac{1}{6}$', '$\\frac{1}{3}$'],
      answer: 1,
      why: 'Paylar eşit. Paydası küçük olan kesir büyüktür: bütün 3 parçaya bölününce her parça, 6 parçaya bölünmüş olandan büyük.',
    },
    {
      k: 'input',
      text: '$\\frac{1}{5}$ ile $\\frac{1}{9}$ kesirlerinden **büyük** olanın paydası kaçtır?',
      answer: 5,
      hints: ['Paylar eşit. Hangi bütün daha az parçaya bölünmüş?'],
      solution: 'Paylar eşit, paydası küçük olan büyüktür. $5 < 9$ olduğu için $\\frac{1}{5}$ büyüktür. Payda $5$.',
    },
    {
      k: 'explain',
      text: 'Paylar ve paydalar farklıysa **yarım** ile karşılaştır.\n\nPayın iki katı paydadan küçükse kesir yarımdan küçüktür. Büyükse yarımdan büyüktür.\n\n$\\frac{2}{5}$: $2 \\times 2 = 4 < 5$, yarımdan küçük.\n$\\frac{3}{5}$: $3 \\times 2 = 6 > 5$, yarımdan büyük.',
      viz: { t: 'frac', items: [{ n: 2, d: 5 }, { n: 1, d: 2, tone: 'info', label: '1/2' }, { n: 3, d: 5 }] },
      rule: 'Payın 2 katı paydadan küçükse kesir yarımdan küçüktür; büyükse yarımdan büyüktür.',
    },
    {
      k: 'example',
      text: 'Kesirleri küçükten büyüğe sırala: $\\frac{5}{9}$, $\\frac{1}{9}$, $\\frac{7}{9}$, $\\frac{3}{9}$',
      viz: { t: 'frac', items: [{ n: 1, d: 9 }, { n: 3, d: 9 }, { n: 5, d: 9 }, { n: 7, d: 9 }] },
      lines: ['Paydalar eşit ($9$). Paylara bak: $5, 1, 7, 3$.', 'Payları küçükten büyüğe sırala: $1, 3, 5, 7$.', '$$\\frac{1}{9} < \\frac{3}{9} < \\frac{5}{9} < \\frac{7}{9}$$'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Payı büyük olan kesir her zaman büyük değildir. Paydalar farklıysa dikkat et.\n\n$\\frac{3}{8}$ kesrinin payı $3$, $\\frac{1}{2}$ kesrinin payı $1$\'dir. Ama $\\frac{3}{8}$ yarımdan küçüktür: $3 \\times 2 = 6 < 8$.',
      viz: { t: 'frac', items: [{ n: 1, d: 2 }, { n: 3, d: 8, tone: 'warn' }] },
    },
    {
      k: 'quiz',
      text: 'Hangi kesir yarımdan **büyüktür**?',
      options: ['$\\frac{2}{5}$', '$\\frac{3}{8}$', '$\\frac{1}{4}$', '$\\frac{4}{6}$'],
      answer: 3,
      viz: { t: 'numline', min: 0, max: 1, step: 0.5, labelEvery: 2, marks: [{ x: 0.5, label: 'yarım', tone: 'info' }] },
      why: '$\\frac{4}{6}$: $4 \\times 2 = 8 > 6$, yarımdan büyük. Diğerlerinde payın 2 katı paydadan küçük: $4<5$, $6<8$, $2<4$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1202',
      who: 'Fibonacci, Pisa',
      viz: { t: 'formula', tex: '\\frac{\\text{pay}}{\\text{payda}}', note: 'Fibonacci\'nin yazışı: pay üstte, payda altta' },
      text: 'Pisalı Leonardo (Fibonacci), "Liber Abaci" adlı kitabında tüccarlara hesap yöntemlerini anlattı. Kesirleri pay üstte, payda altta ve aralarında çizgi olacak biçimde yazdı.\n\nTüccar mal miktarlarını karşılaştırmak zorundaydı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Kesirleri karşılaştırmak günlük işlerde gerekir: hangi bardak daha dolu, hangi yemek tarifinde daha çok un var, hangi fiyatta daha büyük indirim var.\n\nİki eş bardak: biri $\\frac{2}{4}$, öteki $\\frac{3}{4}$ dolu. Paydalar eşit, $\\frac{3}{4}$ daha dolu.',
      viz: { t: 'frac', items: [{ n: 2, d: 4, label: 'A: 2/4' }, { n: 3, d: 4, tone: 'info', label: 'B: 3/4' }] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: { t: 'frac', items: [{ n: 1, d: 3, label: '1/3' }, { n: 1, d: 6, tone: 'info', label: '1/6' }] },
      text: '- Paydalar eşit: payı büyük olan büyük.\n- Paylar eşit: paydası küçük olan büyük.\n- Farklıysa yarımla karşılaştır.\n\nKarıştırma: $\\frac{1}{3}$, $\\frac{1}{6}$\'dan **büyüktür**, çünkü parçalar daha büyüktür.',
    },
  ],
  gens: [
    // the largest / the smallest of four
    (r, lv) => {
      const sameDen = lv === 1 ? true : lv === 2 ? false : r.bool();
      const biggest = lv === 3 ? r.bool() : true;
      const picks = sameDen ? r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].slice(0, lv === 1 ? 6 : 10)).slice(0, 4) : r.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 4);
      const base = sameDen ? r.int(Math.max(...picks) + 1, Math.max(...picks) + 5) : 1;
      const items = picks.map((x) => (sameDen ? { n: x, d: base } : { n: 1, d: x }));
      const sorted = [...items].sort((a, b) => (sameDen ? a.n - b.n : b.d - a.d));
      const right = biggest ? sorted[3] : sorted[0];
      const rest = items.filter((x) => x !== right);
      const f = (x: { n: number; d: number }) => `$\\frac{${x.n}}{${x.d}}$`;
      return mcq({
        text: `Aşağıdaki kesirlerden hangisi en ${biggest ? 'büyüktür' : 'küçüktür'}?`,
        right: f(right),
        wrong: rest.map(f),
        sol: sameDen ? [`Paydalar eşit ($${base}$). Paylara bak.`, `En ${biggest ? 'büyük' : 'küçük'} pay $${right.n}$.`, `Cevap: ${f(right)}`] : ['Paylar eşit ($1$). Paydalara bak.', `Paydası ${biggest ? 'en küçük' : 'en büyük'} olan kesir en ${biggest ? 'büyüktür' : 'küçüktür'}: $${right.d}$.`, `Cevap: ${f(right)}`],
      });
    },
    // greater than a half
    (r, lv) => {
      const d = lv === 1 ? r.pick([8, 10, 12]) : lv === 2 ? r.int(7, 11) : r.int(9, 15);
      const bigger = r.bool();
      const small = Array.from({ length: d - 1 }, (_, i) => i + 1).filter((n) => 2 * n < d);
      const large = Array.from({ length: d - 1 }, (_, i) => i + 1).filter((n) => 2 * n > d);
      const right = r.pick(bigger ? large : small);
      const wrong = r.shuffle(bigger ? small : large).slice(0, 3);
      const f = (n: number) => `$\\frac{${n}}{${d}}$`;
      return mcq({
        text: `Hangi kesir yarımdan ${bigger ? 'büyüktür' : 'küçüktür'}?`,
        right: f(right),
        wrong: wrong.map(f),
        sol: [`Paydanın yarısı: $${d} \\div 2 = ${tex(d / 2)}$.`, `Payın 2 katı: $${right} \\times 2 = ${right * 2}$. Bu sayı $${d}$'den ${bigger ? 'büyük' : 'küçük'}.`, `Cevap: ${f(right)}`],
      });
    },
    // order three fractions
    (r, lv) => {
      const sameDen = lv !== 2;
      const asc = lv === 3 ? r.bool() : true;
      const vals = r.shuffle(sameDen ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
      const d = sameDen ? r.int(Math.max(...vals) + 1, Math.max(...vals) + 4) : 1;
      const frTex = (x: number) => (sameDen ? `\\frac{${x}}{${d}}` : `\\frac{1}{${x}}`);
      // ascending order of the fractions
      const order = [...vals].sort((a, b) => (sameDen ? a - b : b - a));
      if (!asc) order.reverse();
      const show = (list: number[]) => `$${list.map(frTex).join(', \\; ')}$`;
      const right = show(order);
      const wrong = new Set<string>();
      for (const p of [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) wrong.add(show(p.map((i) => order[i])));
      wrong.delete(right);
      return mcq({
        text: `Kesirleri ${asc ? 'küçükten büyüğe' : 'büyükten küçüğe'} sıralayan seçenek hangisidir?`,
        right,
        wrong: r.shuffle([...wrong]).slice(0, 4),
        sol: sameDen ? [`Paydalar eşit ($${d}$). Paylara göre sırala.`, `Sıra: ${right}`] : ['Paylar eşit ($1$). Paydası küçük olan büyüktür.', `${asc ? 'Küçükten büyüğe' : 'Büyükten küçüğe'} sıra: ${right}`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Bir çokluğun kesir kadarı
const kesirKadar: Lesson = {
  id: 'ilk-kesir-kadar',
  goal: 'Bir çokluğun $\\frac{1}{4}$\'ünü, $\\frac{3}{4}$\'ünü ve benzer kesir kadarını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Ece\'nin 12 bilyesi var. Bilyelerin $\\frac{1}{4}$\'ünü arkadaşına verecek.\n\nKesir yalnız pizza gibi bütünlerde değil, bilye gibi bir **çokluk**ta da kullanılır. Kaç bilye vereceğini nasıl buluruz?',
      viz: { t: 'dots', groups: [12], perRow: 6 },
    },
    {
      k: 'explain',
      text: 'Payda, çokluğun kaç eş gruba bölüneceğini söyler. 4 eş gruba böl. Pay, kaç grup alınacağını söyler.\n\n$\\frac{1}{4}$: 1 grup al.\n\n$$12 \\div 4 = 3$$',
      viz: { t: 'dots', groups: [3, 3, 3, 3], perRow: 3, labels: ['alınan', '', '', ''], tones: ['info', 'dim', 'dim', 'dim'] },
      rule: 'Çokluğun $\\frac{1}{4}$\'ü: çokluğu 4 eş gruba böl, 1 grup al.',
    },
    {
      k: 'quiz',
      text: '20 kalemin $\\frac{1}{4}$\'ü kaç kalemdir?',
      viz: { t: 'dots', groups: [20], perRow: 10 },
      options: ['$80$', '$16$', '$5$', '$4$'],
      answer: 2,
      why: '$20 \\div 4 = 5$. Payda 4: 4 eş gruba böl, 1 grup al. 80 çarpmaktan, 16 çıkarmaktan çıkar.',
    },
    {
      k: 'explain',
      text: 'Paydası başka olan birim kesirlerde de aynı yol: payda kaça eşitse o kadar eş gruba böl.\n\n$\\frac{1}{3}$\'ü için 3\'e böl. $\\frac{1}{2}$\'si için 2\'ye böl.\n\n12\'nin $\\frac{1}{3}$\'ü: $12 \\div 3 = 4$.',
      viz: { t: 'array', rows: 3, cols: 4, markRows: 1 },
      rule: 'Çokluğun $\\frac{1}{d}$\'si: çokluğu $d$ eş gruba böl, 1 grup al.',
    },
    {
      k: 'explain',
      text: 'Pay 1\'den büyükse önce $\\frac{1}{4}$\'ünü bul. Sonra pay kadar grubu al: payla çarp.\n\nSürgüyü oynat: 12\'nin $\\frac{1}{4}$\'ü 3. Pay arttıkça ne olur?',
      viz: {
        t: 'dyn',
        param: { label: 'Pay', min: 1, max: 4, value: 3 },
        view: (v) => ({ t: 'array', rows: 4, cols: 3, markRows: v }),
        caption: (v) => `12\'nin $\\frac{${v}}{4}$\'ü: $3 \\times ${v} = ${3 * v}$`,
      },
      rule: 'Çokluğun $\\frac{p}{d}$\'si: önce $d$\'ye böl, sonra $p$ ile çarp.',
    },
    {
      k: 'example',
      text: '20 sayfalık bir kitabın $\\frac{3}{5}$\'ünü okudun. Kaç sayfa okudun?',
      viz: { t: 'array', rows: 5, cols: 4, markRows: 3 },
      lines: ['Payda $5$: 20 sayfayı 5 eş gruba böl: $20 \\div 5 = 4$', 'Bir grup 4 sayfa. Pay $3$: 3 grup al.', '$4 \\times 3 = 12$', '12 sayfa okudun.'],
    },
    {
      k: 'input',
      text: '24 elmanın $\\frac{3}{4}$\'ü kaç elmadır?',
      viz: { t: 'dots', groups: [24], perRow: 8 },
      answer: 18,
      hints: ['Önce 24\'ü 4 eş gruba böl.', 'Bir grup 6 elma. Kaç grup alınacak?'],
      solution: '$24 \\div 4 = 6$. Bir grup 6 elma. Pay 3: $6 \\times 3 = 18$ elma.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\frac{3}{4}$\'ünü bulurken $24 \\div 4 = 6$\'da durma. Bu, $\\frac{1}{4}$\'üdür.\n\nPay 3 olduğu için 3 grup alınır. Bölmeden sonra **payla çarpmayı** unutma.',
      viz: { t: 'array', rows: 4, cols: 6, markRows: 3 },
    },
    {
      k: 'quiz',
      text: 'Bir sınıfta 30 öğrenci var. Öğrencilerin $\\frac{2}{5}$\'si kız. Kaç kız öğrenci var?',
      viz: { t: 'dots', groups: [30], perRow: 10 },
      options: ['$6$', '$75$', '$12$', '$15$'],
      answer: 2,
      why: '$30 \\div 5 = 6$: bir grup 6 öğrenci. Pay 2: $6 \\times 2 = 12$ kız. 6 yalnız bir gruptur.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1650 dolayı',
      who: 'Kâtip Ahmes, Mısır',
      text: 'Ahmes\'in papirüsünde ekmek paylaştırma, tarla ve ambar problemleri vardır. Birçok problemde bir çokluğun bir kesir kadarı aranır.\n\nKesirle hesap, paylaştırma ihtiyacından doğdu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Çokluğun kesir kadarı sık kullanılır: sınıfın $\\frac{1}{2}$\'si kız, paranın $\\frac{1}{4}$\'ü harcandı, tarifin $\\frac{3}{4}$\'ü hazır. Alışverişte indirim de böyle hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: { t: 'array', rows: 4, cols: 3, markRows: 3 },
      text: '- Önce paydaya böl: bir grup çıkar.\n- Sonra payla çarp: kaç grup alınacak.\n- $\\frac{p}{d}$ kadarı: çokluğu $d$\'ye böl, $p$ ile çarp.\n- Tahtada: 12\'nin $\\frac{3}{4}$\'ü $3 \\times 3 = 9$.\n\nKarıştırma: **paya** değil, önce **paydaya** böl.',
    },
  ],
  gens: [
    // one d-th of a quantity
    (r, lv) => {
      const d = lv === 1 ? r.pick([2, 3, 4]) : lv === 2 ? r.int(2, 8) : r.int(5, 10);
      const part = lv === 1 ? r.int(2, 6) : lv === 2 ? r.int(3, 9) : r.int(6, 15);
      const total = d * part;
      const thing = r.pick(['bilye', 'kalem', 'elma', 'şeker']);
      return numQ({
        text: `Bir kutuda ${total} ${thing} var. Bunların $\\frac{1}{${d}}$ kadarı kaç tanedir?`,
        viz: lv === 1 ? { t: 'array', rows: d, cols: part, markRows: 1, hideCount: true } : undefined,
        ans: part,
        wrong: [total - part, total * d, d, part + 1],
        sol: [`Payda $${d}$: ${total} ${thing} ${d} eş gruba bölünür.`, `$${total} \\div ${d} = ${part}$`, `Cevap: $${part}$`],
      });
    },
    // p/d of a quantity
    (r, lv) => {
      const d = lv === 1 ? r.pick([3, 4, 5]) : lv === 2 ? r.int(3, 8) : r.int(4, 10);
      const p = r.int(2, d - 1);
      const part = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(3, 9) : r.int(5, 12);
      const total = d * part;
      return numQ({
        text: `$${total}$ sayısının $\\frac{${p}}{${d}}$ kadarı kaçtır?`,
        viz: lv === 1 ? { t: 'array', rows: d, cols: part, markRows: p } : undefined,
        ans: part * p,
        wrong: [part, total - part * p, total * p, part + p],
        sol: [`$${total} \\div ${d} = ${part}$: bir grup $${part}$.`, `Pay $${p}$: $${part} \\times ${p} = ${part * p}$`, `Cevap: $${part * p}$`],
      });
    },
    // a word problem: how many are left / the other part
    (r, lv) => {
      const d = lv === 1 ? r.pick([2, 4]) : r.pick([3, 4, 5, 6]);
      const p = lv === 1 ? 1 : r.int(1, d - 1);
      const part = lv === 1 ? r.int(3, 8) : lv === 2 ? r.int(3, 9) : r.int(6, 15);
      const total = d * part;
      const who = r.pick(['Ali', 'Ece', 'Can', 'Elif']);
      const used = part * p;
      return numQ({
        text: `${who} ${total} TL biriktirdi. Paranın $\\frac{${p}}{${d}}$ kadarını harcadı. Kaç TL kaldı?`,
        ans: total - used,
        wrong: [used, total + used, part, total - part],
        sol: [`$${total} \\div ${d} = ${part}$`, `Harcanan: $${part} \\times ${p} = ${used}$ TL`, `Kalan: $${total} - ${used} = ${total - used}$ TL`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Toplama ve çıkarma
/** a pair of numerators that give a sum / difference already in lowest terms */
const lowestSum = (r: Rng, d: number, maxSum: number): [number, number] => {
  for (let i = 0; i < 100; i++) {
    const a = r.int(1, maxSum - 1);
    const b = r.int(1, maxSum - a);
    if (gcd(a + b, d) === 1) return [a, b];
  }
  return [1, 1];
};

const toplama: Lesson = {
  id: 'ilk-kesir-toplama',
  goal: 'Paydaları eşit kesirleri toplayabilir ve çıkarabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Pizza 8 eş dilime kesildi. Sabah 2 dilim, akşam 3 dilim yedin.\n\nBugün pizzanın kaçta kaçını yedin? İki kesri toplamamız gerekiyor.',
      viz: { t: 'frac', items: [{ n: 2, d: 8, label: 'sabah', tone: 'ok' }, { n: 3, d: 8, label: 'akşam', tone: 'info' }] },
    },
    {
      k: 'explain',
      text: 'Sürgüyle ilk kesrin payını değiştir. İkinci kesir hep $\\frac{3}{8}$.\n\nParçalar aynı büyüklükte. Bu yüzden parçaları birleştirip sayarız.',
      viz: {
        t: 'dyn',
        param: { label: 'İlk pay', min: 1, max: 5, value: 2 },
        view: (v) => ({ t: 'frac', items: [{ n: v, d: 8, tone: 'ok' }, { n: 3, d: 8, tone: 'info' }, { n: v + 3, d: 8, label: 'toplam' }] }),
        caption: (v) => `$\\frac{${v}}{8} + \\frac{3}{8} = \\frac{${v + 3}}{8}$`,
      },
    },
    {
      k: 'explain',
      text: '2 dilim ile 3 dilim toplam 5 dilimdir. Dilimin boyu değişmez, yani **payda aynı kalır**. Yalnız **paylar toplanır**.\n\n$$\\frac{2}{8} + \\frac{3}{8} = \\frac{2+3}{8} = \\frac{5}{8}$$',
      viz: { t: 'numline', min: 0, max: 1, step: 0.125, labelEvery: 8, jumps: [{ from: 0, to: 0.25, label: '+2/8', tone: 'ok' }, { from: 0.25, to: 0.625, label: '+3/8', tone: 'info' }], marks: [{ x: 0.625, label: '5/8' }] },
      rule: 'Paydaları eşit kesirler toplanırken paylar toplanır, payda aynı kalır.',
    },
    {
      k: 'quiz',
      text: '$\\frac{2}{7} + \\frac{4}{7}$ işleminin sonucu kaçtır?',
      viz: { t: 'frac', items: [{ n: 2, d: 7, tone: 'ok', label: '2/7' }, { n: 4, d: 7, tone: 'info', label: '4/7' }] },
      options: ['$\\frac{6}{14}$', '$\\frac{6}{7}$', '$\\frac{8}{7}$', '$\\frac{2}{7}$'],
      answer: 1,
      why: 'Paylar toplanır: $2 + 4 = 6$. Payda aynı kalır: $7$. Sonuç $\\frac{6}{7}$. Paydaları da toplayıp $\\frac{6}{14}$ yazmak yanlıştır.',
    },
    {
      k: 'explain',
      text: 'Çıkarmada da payda aynı kalır. Paylar çıkarılır.\n\n5 dilimden 2 dilim yenirse 3 dilim kalır.\n\n$$\\frac{5}{8} - \\frac{2}{8} = \\frac{5-2}{8} = \\frac{3}{8}$$',
      viz: { t: 'frac', items: [{ n: 5, d: 8, tone: 'ok' }, { n: 3, d: 8, tone: 'info', label: 'kalan' }] },
      rule: 'Paydaları eşit kesirler çıkarılırken paylar çıkarılır, payda aynı kalır.',
    },
    {
      k: 'example',
      text: '$\\frac{7}{9} - \\frac{4}{9}$ işlemini yap.',
      viz: { t: 'frac', items: [{ n: 7, d: 9 }, { n: 4, d: 9, tone: 'warn', label: 'çıkan' }] },
      lines: ['Paydalar eşit: $9$. Payda aynı kalır.', 'Payları çıkar: $7 - 4 = 3$', '$$\\frac{7}{9} - \\frac{4}{9} = \\frac{3}{9}$$'],
    },
    {
      k: 'input',
      text: '$\\frac{3}{7} + \\frac{2}{7}$ işleminin sonucunu yaz. Yanıtı $3/8$ gibi yaz.',
      viz: { t: 'frac', items: [{ n: 3, d: 7, tone: 'ok', label: '3/7' }, { n: 2, d: 7, tone: 'info', label: '2/7' }], shape: 'pie' },
      answer: '5/7',
      lowest: true,
      hints: ['Paydalar eşit. Hangi sayılar toplanır?', 'Payları topla: $3 + 2$. Payda aynı kalır.'],
      solution: 'Payları topla: $3 + 2 = 5$. Payda $7$ kalır. Sonuç $\\frac{5}{7}$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Paydaları toplama! Payda parçanın büyüklüğünü söyler, toplayınca büyüklük değişmez.\n\n$\\frac{1}{4} + \\frac{1}{4} = \\frac{2}{4}$, yani yarım. $\\frac{2}{8}$ yazarsan çeyrek olur, yanlış.',
      viz: { t: 'frac', items: [{ n: 2, d: 4, label: '2/4 ✓', tone: 'ok' }, { n: 2, d: 8, label: '2/8 ✗', tone: 'err' }] },
    },
    {
      k: 'explain',
      text: '$1$ bütünden bir kesri çıkarırken $1$\'i, o kesrin paydasıyla yaz: $1 = \\frac{8}{8}$.\n\n$$1 - \\frac{3}{8} = \\frac{8}{8} - \\frac{3}{8} = \\frac{5}{8}$$',
      viz: {
        t: 'dyn',
        param: { label: 'Çıkan pay', min: 0, max: 8, value: 3 },
        view: (v) => ({ t: 'frac', items: [{ n: 8, d: 8, label: '1 = 8/8' }, { n: v, d: 8, tone: 'warn', label: 'çıkan' }, { n: 8 - v, d: 8, tone: 'info', label: 'kalan' }] }),
        caption: (v) => `$1 - \\frac{${v}}{8} = \\frac{8}{8} - \\frac{${v}}{8} = \\frac{${8 - v}}{8}$`,
        play: true,
      },
      rule: '1 bütünden çıkarırken 1\'i paydaya göre yaz: $1 = \\frac{8}{8}$, sonra paylar çıkar.',
    },
    {
      k: 'quiz',
      text: 'Bir çikolatanın $\\frac{3}{10}$\'u yendi. Çikolatanın ne kadarı kaldı?',
      viz: { t: 'frac', items: [{ n: 3, d: 10, tone: 'warn', label: 'yenen' }] },
      options: ['$\\frac{3}{10}$', '$\\frac{7}{10}$', '$\\frac{7}{9}$', '$\\frac{4}{10}$'],
      answer: 1,
      why: '$1 = \\frac{10}{10}$. $\\frac{10}{10} - \\frac{3}{10} = \\frac{7}{10}$. Payda aynı kalır, paylar çıkarılır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1650 dolayı',
      who: 'Kâtip Ahmes, Mısır',
      viz: { t: 'frac', items: [{ n: 1, d: 2, tone: 'ok', label: '1/2' }, { n: 1, d: 4, tone: 'info', label: '1/4' }, { n: 3, d: 4, label: '3/4' }] },
      text: 'Mısırlılar kesirleri payı 1 olan kesirlerin toplamı olarak yazardı. Örneğin $\\frac{3}{4}$ yerine $\\frac{1}{2} + \\frac{1}{4}$ yazdılar.\n\nKesirleri toplamak, kesirle hesabın ilk adımlarından biriydi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Tarifte $\\frac{1}{4}$ bardak süt ile $\\frac{2}{4}$ bardak su birleşince $\\frac{3}{4}$ bardak olur. Terzi de kumaşları böyle toplar: parçaların uzunluğu aynı birimle gelir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Paydalar eşit: paylar toplanır veya çıkarılır.\n- Payda aynı kalır.\n- $1 = \\frac{d}{d}$: 1 bütünden çıkarırken kullan.\n\nKarıştırma: **paydalar** toplanmaz, **paylar** toplanır.',
    },
  ],
  gens: [
    // addition
    (r, lv) => {
      const d = lv === 1 ? r.int(4, 9) : lv === 2 ? r.int(7, 15) : r.int(11, 24);
      const [a, b] = lowestSum(r, d, d - 1);
      return fracQ({
        text: `$\\frac{${a}}{${d}} + \\frac{${b}}{${d}}$ işleminin sonucu kaçtır?`,
        viz: lv === 1 ? { t: 'frac', items: [{ n: a, d, tone: 'ok' }, { n: b, d, tone: 'info' }] } : undefined,
        ans: [a + b, d],
        wrong: [[a + b, 2 * d], [a * b, d], [a + b, d + d - 1], [a + b + 1, d]],
        sol: ['Paydalar eşit. Payları topla.', `$${a} + ${b} = ${a + b}$`, `Payda aynı kalır: $${fr(a + b, d)}$`],
      });
    },
    // subtraction
    (r, lv) => {
      const d = lv === 1 ? r.int(4, 9) : lv === 2 ? r.int(7, 15) : r.int(11, 24);
      let a = 3;
      let b = 1;
      for (let i = 0; i < 100; i++) {
        a = r.int(2, d - 1);
        b = r.int(1, a - 1);
        if (gcd(a - b, d) === 1) break;
      }
      return fracQ({
        text: `$\\frac{${a}}{${d}} - \\frac{${b}}{${d}}$ işleminin sonucu kaçtır?`,
        viz: lv === 1 ? { t: 'frac', items: [{ n: a, d }, { n: b, d, tone: 'warn', label: 'çıkan' }] } : undefined,
        ans: [a - b, d],
        wrong: [[a - b, d - b], [a + b, d], [a - b, 2 * d], [b, d]],
        sol: ['Paydalar eşit. Payları çıkar.', `$${a} - ${b} = ${a - b}$`, `Payda aynı kalır: $${fr(a - b, d)}$`],
      });
    },
    // from one whole / two eaters
    (r, lv) => {
      const d = lv === 1 ? r.int(4, 9) : lv === 2 ? r.int(6, 12) : r.int(9, 20);
      const who = r.pick(['Ali', 'Ece', 'Can', 'Elif']);
      const other = r.pick(['Deniz', 'Mert', 'Sibel', 'Ayşe']);
      if (lv < 3) {
        let n = 1;
        for (let i = 0; i < 100; i++) {
          n = r.int(1, d - 1);
          if (gcd(n, d) === 1) break;
        }
        return fracQ({
          text: `Bir tarta eş dilimlere bölündü. ${who} tartanın $\\frac{${n}}{${d}}$ kadarını yedi. Tartanın ne kadarı kaldı?`,
          viz: lv === 1 ? { t: 'frac', items: [{ n, d, tone: 'warn', label: 'yenen' }] } : undefined,
          ans: [d - n, d],
          wrong: [[n, d], [d - n, d - 1], [d + n, d], [1, d]],
          sol: [`$1 = \\frac{${d}}{${d}}$`, `$${d} - ${n} = ${d - n}$`, `Kalan: $${fr(d - n, d)}$`],
        });
      }
      const [a, b] = lowestSum(r, d, d - 2);
      return fracQ({
        text: `Bir tartanın $\\frac{${a}}{${d}}$ kadarını ${who}, $\\frac{${b}}{${d}}$ kadarını ${other} yedi. Tartanın ne kadarı kaldı?`,
        ans: [d - a - b, d],
        wrong: [[a + b, d], [d - a, d], [d - b, d], [d - a - b, a + b]],
        sol: [`İkisinin yediği: $\\frac{${a}}{${d}} + \\frac{${b}}{${d}} = \\frac{${a + b}}{${d}}$`, `$1 = \\frac{${d}}{${d}}$`, `Kalan: $\\frac{${d}}{${d}} - \\frac{${a + b}}{${d}} = ${fr(d - a - b, d)}$`],
      });
    },
  ],
};

export default [yarimCeyrek, payPayda, karsilastir, kesirKadar, toplama] satisfies Lesson[];
