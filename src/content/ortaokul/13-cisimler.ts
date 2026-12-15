// Ortaokul · Geometrik cisimler
import type { Lesson, Visual } from '../types';
import { mcq, numQ } from '../../core/q';
import { tex } from '../../core/num';

/** an answer written with π: the option is "$12\pi$" (wrong options: positive whole numbers, all different) */
const piQ = (o: { text: string; viz?: Visual; ans: number; wrong: number[]; sol: string[] }) => {
  const seen = new Set<number>([o.ans]);
  const w: number[] = [];
  for (const x of [...o.wrong, o.ans * 2, o.ans + 3, o.ans - 3, o.ans + 6, o.ans * 3]) {
    if (x > 0 && Number.isInteger(x) && !seen.has(x)) {
      seen.add(x);
      w.push(x);
    }
  }
  return mcq({ text: o.text, viz: o.viz, right: `$${o.ans}\\pi$`, wrong: w.slice(0, 4).map((x) => `$${x}\\pi$`), sol: o.sol });
};

// ---------------------------------------------------------------- Prizmalar: yüzey alanı ve hacim
const prizma: Lesson = {
  id: 'ort-prizma',
  goal: 'Dikdörtgenler prizmasının, küpün ve üçgen prizmanın yüzey alanını ve hacmini hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir ayakkabı kutusunu hediye kâğıdıyla kaplayacaksın. Kaç cm² kâğıt gerekir? Aynı kutuya kaç cm³ eşya sığar?\n\nİlki **yüzey alanını** (dış yüzün toplam alanı), ikincisi **hacmi** (cismin kapladığı yer) sorar.',
      viz: { t: 'solid', kind: 'prism', labels: { w: 'a', d: 'b', h: 'c' } },
    },
    {
      k: 'explain',
      text: '**Prizma**: iki eş ve paralel tabanı olan, yan yüzleri dikdörtgen olan cisimdir. Kutu şekli **dikdörtgenler prizması**dır: $6$ **yüz** (düz yüzey), $12$ **ayrıt** (kenar), $8$ **köşe**.\n\nTüm ayrıtları eşit prizma **küp**tür.',
      viz: { t: 'solid', kind: 'cube', labels: { w: 'a', d: 'a', h: 'a' } },
      rule: 'Dikdörtgenler prizmasının $6$ yüzü, $12$ ayrıtı, $8$ köşesi vardır.',
    },
    {
      k: 'explain',
      text: 'Kutuyu ayrıtlarından keserek düz kâğıda aç. Bu düz şekle **açınım** denir. Altı dikdörtgen çıkar; karşılıklı yüzler eştir. Yüzey alanı, açınımın alanıdır.',
      viz: {
        t: 'grid',
        w: 5,
        h: 6,
        rects: [
          { x: 1, y: 1, w: 3, h: 2, label: '3×2', tone: 'info' },
          { x: 1, y: 4, w: 3, h: 2, label: '3×2', tone: 'info' },
          { x: 1, y: 0, w: 3, h: 1, label: '3×1', tone: 'ok' },
          { x: 1, y: 3, w: 3, h: 1, label: '3×1', tone: 'ok' },
          { x: 0, y: 1, w: 1, h: 2, label: '1×2', tone: 'warn' },
          { x: 4, y: 1, w: 1, h: 2, label: '1×2', tone: 'warn' },
        ],
      },
      rule: 'Yüzey alanı, cismin açınımındaki bütün yüzlerin alanları toplamıdır.',
    },
    {
      k: 'quiz',
      text: 'Boyutları $3$ cm, $2$ cm ve $1$ cm olan kutunun açınımında alanı $3$ cm² olan kaç dikdörtgen vardır?',
      options: ['$1$', '$2$', '$3$', '$6$'],
      answer: 1,
      why: 'Alanı $3 \\cdot 1 = 3$ olan yüzler ön ve arka yüzlerdir: $2$ tane. Karşılıklı yüzler eş olduğu için dikdörtgenler hep çift gelir.',
    },
    {
      k: 'explain',
      text: 'Boyutlar $a$, $b$, $c$ ise üç çift eş yüz vardır: alanları $ab$, $ac$ ve $bc$. Her birini iki kez say.\n\n$$S = 2(ab + ac + bc)$$\n\nKüpte $a = b = c$ olduğundan altı eş kare vardır: $S = 6a^2$.',
      viz: { t: 'solid', kind: 'prism', labels: { w: 'a', d: 'b', h: 'c' } },
      rule: 'Dikdörtgenler prizmasının yüzey alanı $2(ab + ac + bc)$, küpün yüzey alanı $6a^2$ dir.',
    },
    {
      k: 'example',
      text: 'Boyutları $5$ cm, $3$ cm ve $2$ cm olan kutunun yüzey alanı kaç cm² dir?',
      viz: { t: 'solid', kind: 'prism', labels: { w: '5 cm', d: '3 cm', h: '2 cm' } },
      lines: ['Üç yüz alanını bul: $5 \\cdot 3 = 15$, $5 \\cdot 2 = 10$, $3 \\cdot 2 = 6$', 'Topla: $15 + 10 + 6 = 31$', 'Her yüz iki kez var: $2 \\cdot 31 = 62$', 'Yüzey alanı $62$ cm² dir.'],
    },
    {
      k: 'explain',
      text: 'Kutuyu $1$ cm ayrıtlı küplerle doldur. Tabana $3 \\cdot 2 = 6$ küp sığar; bu bir **kat**tır. Kutu $h$ kat yüksekliğindeyse toplam $6h$ küp sığar. Sürgüyü kaydır.\n\nBir küp $1$ cm³ yer kaplar.',
      viz: {
        t: 'dyn',
        param: { label: 'Yükseklik', min: 1, max: 6, step: 1, value: 3, unit: ' cm' },
        view: (v) => ({ t: 'solid', kind: 'prism', labels: { w: '3', d: '2', h: String(v) } }),
        caption: (v) => `Taban $3 \\cdot 2 = 6$ küp. $${v}$ kat: $6 \\cdot ${v} = ${6 * v}$ küp, yani $${6 * v}$ cm³.`,
      },
      rule: 'Dikdörtgenler prizmasının hacmi $V = a \\cdot b \\cdot c$ dir.',
    },
    {
      k: 'explain',
      text: 'Tabanı üçgen olan prizmada da katlar aynı üçgenlerden oluşur. Hacim yine **taban alanı $\\times$ yükseklik** tir. Dik üçgenin alanı: $\\frac{1}{2} \\cdot$ dik kenarların çarpımı.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [0, 3], D: [1.6, 1.2], E: [5.6, 1.2], F: [1.6, 4.2] },
        polys: ['ABC'],
        segs: ['BE', 'CF', 'EF', { s: 'AD', dash: true }, { s: 'DE', dash: true }, { s: 'DF', dash: true }, { s: 'AB', label: '4 cm' }, { s: 'AC', label: '3 cm' }],
        rights: ['BAC'],
        hide: ['D', 'E', 'F'],
        note: 'Şekil ölçekli değildir.',
      },
      rule: 'Her prizmada hacim $V = $ taban alanı $\\cdot$ yükseklik.',
    },
    {
      k: 'input',
      text: 'Tabanı dik kenarları $3$ cm ve $4$ cm olan dik üçgen, yüksekliği $6$ cm olan üçgen prizmanın hacmi kaç cm³ tür?',
      answer: 36,
      unit: 'cm³',
      hints: ['Önce taban alanını bul: dik üçgenin alanı dik kenarların çarpımının yarısıdır.', 'Taban alanı $\\frac{3 \\cdot 4}{2} = 6$ cm². Şimdi yükseklikle çarp.'],
      solution: 'Taban alanı: $\\frac{3 \\cdot 4}{2} = 6$ cm². Hacim: $6 \\cdot 6 = 36$ cm³.',
    },
    {
      k: 'quiz',
      text: 'Bir küpün ayrıtı $2$ katına çıkarsa hacmi kaç katına çıkar?',
      options: ['$2$ katına', '$4$ katına', '$8$ katına', '$6$ katına'],
      answer: 2,
      why: 'Ayrıt $a$ iken hacim $a^3$. Ayrıt $2a$ olunca hacim $(2a)^3 = 8a^3$. Üç boyutun her biri iki katına çıkar: $2 \\cdot 2 \\cdot 2 = 8$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1635',
      who: 'Bonaventura Cavalieri',
      text: 'İtalyan matematikçi Cavalieri, 1635\'te şu ilkeyi yazdı: yüksekliği aynı olan iki cismin her yükseklikteki kesiti aynı alanlıysa hacimleri eşittir.\n\nBir kitap destesini yana kaydırırsan şekil eğilir, hacmi değişmez. Taban alanı çarpı yükseklik kuralı buna dayanır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Ambalaj kartonunun maliyeti kutunun yüzey alanına, kargo kutusuna sığan eşya miktarı hacmine bağlıdır. Konteyner, sınıf, buzdolabı ve yüzme havuzu prizmadır.\n\nSu miktarı hacimle bulunur: $1$ dm³ $= 1$ litre ve $1000$ cm³ $= 1$ litre.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Yüzey alanı: açınımın alanı. Dikdörtgenler prizmasında $2(ab + ac + bc)$, küpte $6a^2$.\n- Hacim: taban alanı $\\cdot$ yükseklik.\n\nKarıştırma: **yüzey alanı** cm² ile, **hacim** cm³ ile ölçülür.',
    },
  ],
  gens: [
    // surface area
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 9);
        return numQ({
          text: `Ayrıtı $${a}$ cm olan küpün yüzey alanı kaç cm² dir?`,
          ans: 6 * a * a,
          wrong: [a * a * a, 4 * a * a, 3 * a * a],
          unit: 'cm²',
          sol: ['Küpün $6$ yüzü eş karedir.', `Bir yüz: $${a} \\cdot ${a} = ${a * a}$`, `$6 \\cdot ${a * a} = ${6 * a * a}$ cm²`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 9);
        const b = r.int(2, 8);
        const c = r.int(2, 7);
        return numQ({
          text: `Boyutları $${a}$ cm, $${b}$ cm ve $${c}$ cm olan dikdörtgenler prizmasının yüzey alanı kaç cm² dir?`,
          viz: { t: 'solid', kind: 'prism', labels: { w: `${a} cm`, d: `${b} cm`, h: `${c} cm` } },
          ans: 2 * (a * b + a * c + b * c),
          wrong: [a * b + a * c + b * c, a * b * c, 2 * a * b + 2 * a * c],
          unit: 'cm²',
          sol: [`Yüz alanları: $${a} \\cdot ${b} = ${a * b}$, $${a} \\cdot ${c} = ${a * c}$, $${b} \\cdot ${c} = ${b * c}$`, `Toplam: $${a * b + a * c + b * c}$`, `Her yüz iki kez: $2 \\cdot ${a * b + a * c + b * c} = ${2 * (a * b + a * c + b * c)}$ cm²`],
        });
      }
      const a = r.int(2, 9);
      return numQ({
        text: `Yüzey alanı $${6 * a * a}$ cm² olan küpün hacmi kaç cm³ tür?`,
        ans: a * a * a,
        wrong: [a * a, 6 * a * a * a, a * a * a * 2],
        unit: 'cm³',
        sol: [`$6a^2 = ${6 * a * a}$ olduğundan $a^2 = ${a * a}$`, `$a = ${a}$ cm`, `Hacim: $${a}^3 = ${a * a * a}$ cm³`],
      });
    },
    // volume
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 9);
        const b = r.int(2, 8);
        const c = r.int(2, 7);
        return numQ({
          text: `Boyutları $${a}$ cm, $${b}$ cm ve $${c}$ cm olan dikdörtgenler prizmasının hacmi kaç cm³ tür?`,
          ans: a * b * c,
          wrong: [a + b + c, 2 * (a * b + a * c + b * c), a * b * c + a],
          unit: 'cm³',
          sol: ['Hacim = taban alanı $\\cdot$ yükseklik', `Taban alanı: $${a} \\cdot ${b} = ${a * b}$`, `$${a * b} \\cdot ${c} = ${a * b * c}$ cm³`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 8);
        const b = r.int(2, 8);
        const c = r.int(2, 9);
        return numQ({
          text: `Hacmi $${a * b * c}$ cm³, taban kenarları $${a}$ cm ve $${b}$ cm olan dikdörtgenler prizmasının yüksekliği kaç cm dir?`,
          ans: c,
          wrong: [a * b, a * b * c - a * b, a + b],
          unit: 'cm',
          sol: [`Taban alanı: $${a} \\cdot ${b} = ${a * b}$ cm²`, `$${a * b} \\cdot h = ${a * b * c}$`, `$h = ${a * b * c} \\div ${a * b} = ${c}$ cm`],
        });
      }
      const p = r.int(2, 5) * 2;
      const q = r.int(3, 9);
      const h = r.int(3, 10);
      return numQ({
        text: `Tabanı dik kenarları $${p}$ cm ve $${q}$ cm olan dik üçgen, yüksekliği $${h}$ cm olan üçgen prizmanın hacmi kaç cm³ tür?`,
        ans: (p * q * h) / 2,
        wrong: [p * q * h, p * q / 2 + h, (p + q) * h / 2],
        unit: 'cm³',
        sol: [`Taban alanı: $\\frac{${p} \\cdot ${q}}{2} = ${(p * q) / 2}$ cm²`, `Hacim: $${(p * q) / 2} \\cdot ${h} = ${(p * q * h) / 2}$ cm³`],
      });
    },
    // litres and edges
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 8);
        const b = r.int(2, 8);
        const c = r.int(2, 6);
        return numQ({
          text: `Boyutları $${a}$ cm, $${b}$ cm ve $${c}$ cm olan kutunun tüm ayrıtlarının uzunlukları toplamı kaç cm dir?`,
          ans: 4 * (a + b + c),
          wrong: [a + b + c, 2 * (a + b + c), 12 * a],
          unit: 'cm',
          sol: [`Kutunun $12$ ayrıtı var: $4$ tanesi $${a}$, $4$ tanesi $${b}$, $4$ tanesi $${c}$ cm.`, `$4 \\cdot (${a} + ${b} + ${c}) = ${4 * (a + b + c)}$ cm`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 9);
        return numQ({
          text: `Bir küpün bütün ayrıtlarının uzunlukları toplamı $${12 * a}$ cm dir. Bu küpün yüzey alanı kaç cm² dir?`,
          ans: 6 * a * a,
          wrong: [a * a * a, 6 * a, 12 * a * a],
          unit: 'cm²',
          sol: [`Küpün $12$ eş ayrıtı var: $12a = ${12 * a}$`, `$a = ${a}$ cm`, `$6a^2 = 6 \\cdot ${a * a} = ${6 * a * a}$ cm²`],
        });
      }
      const a = r.int(4, 8);
      const b = r.int(3, 6);
      const c = r.int(4, 7);
      const h = r.int(2, c - 1);
      return numQ({
        text: `Taban kenarları $${a}$ dm ve $${b}$ dm, yüksekliği $${c}$ dm olan prizma biçimli akvaryumda su yüksekliği $${h}$ dm dir. Akvaryumu doldurmak için kaç litre su daha gerekir? ($1$ dm³ $= 1$ litre)`,
        ans: a * b * (c - h),
        wrong: [a * b * h, a * b * c, (c - h) * (a + b)],
        unit: 'litre',
        sol: ['Boş kısım da bir prizmadır: yüksekliği $c - h$.', `Boş yükseklik: $${c} - ${h} = ${c - h}$ dm`, `Hacim: $${a} \\cdot ${b} \\cdot ${c - h} = ${a * b * (c - h)}$ dm³ $= ${a * b * (c - h)}$ litre`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Silindir
const silindir: Lesson = {
  id: 'ort-silindir',
  goal: 'Silindirin açınımını çizebilir, yüzey alanını ve hacmini $\\pi$ cinsinden hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Konserve kutusunun etiketini keserek aç: düz bir dikdörtgen çıkar. Kutunun şekli **silindir**dir: üstte ve altta eş birer daire (**taban**), yanda kıvrık bir yüzey.\n\nTabanın yarıçapı $r$, iki taban arası uzaklık **yükseklik** $h$ dir.',
      viz: { t: 'solid', kind: 'cylinder', labels: { r: 'r', h: 'h' } },
    },
    {
      k: 'explain',
      text: 'Silindirin açınımı iki daire ve bir dikdörtgendir. Dikdörtgenin eni, dairenin çevresi kadardır: $2\\pi r$. Boyu yüksekliktir: $h$.\n\nEtiket kutuya tam sarılır; çevresi tabanın çevresine eşit olmak zorundadır.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [6.28, 0], C: [6.28, 3], D: [0, 3], O: [3.14, 4], P: [3.14, -1] },
        polys: ['ABCD'],
        circles: [{ c: 'O', r: 1 }, { c: 'P', r: 1 }],
        segs: [{ s: 'AB', label: '2πr' }, { s: 'AD', label: 'h' }],
        hide: ['A', 'B', 'C', 'D', 'O', 'P'],
        note: 'Şekil ölçekli değildir.',
      },
      rule: 'Silindirin yan yüzünün açınımı: eni $2\\pi r$, boyu $h$ olan dikdörtgen.',
    },
    {
      k: 'explain',
      text: 'Yüzey alanı, açınımın alanıdır: iki daire ve bir dikdörtgen. Daire alanı $\\pi r^2$, dikdörtgen alanı $2\\pi r \\cdot h$.',
      viz: { t: 'formula', tex: 'A = 2\\pi r^2 + 2\\pi r h', note: 'iki taban + yan yüz' },
      rule: 'Silindirin yüzey alanı $A = 2\\pi r^2 + 2\\pi r h$ dir.',
    },
    {
      k: 'example',
      text: 'Yarıçapı $3$ cm, yüksekliği $5$ cm olan silindirin yüzey alanı kaç cm² dir? ($\\pi$ cinsinden yaz.)',
      viz: { t: 'solid', kind: 'cylinder', labels: { r: '3 cm', h: '5 cm' } },
      lines: ['Bir taban: $\\pi r^2 = \\pi \\cdot 9 = 9\\pi$. İki taban: $18\\pi$', 'Yan yüz: $2\\pi r h = 2 \\cdot \\pi \\cdot 3 \\cdot 5 = 30\\pi$', 'Toplam: $18\\pi + 30\\pi = 48\\pi$ cm²'],
    },
    {
      k: 'quiz',
      text: 'Yarıçapı $2$ cm, yüksekliği $6$ cm olan silindirin yüzey alanı kaç cm² dir?',
      options: ['$32\\pi$', '$24\\pi$', '$28\\pi$', '$48\\pi$'],
      answer: 0,
      why: 'İki taban: $2 \\cdot 4\\pi = 8\\pi$. Yan yüz: $2\\pi \\cdot 2 \\cdot 6 = 24\\pi$. Toplam $32\\pi$. $24\\pi$ yalnız yan yüzdür; $28\\pi$ tek taban eklemekle bulunur.',
    },
    {
      k: 'explain',
      text: 'Silindiri $1$ cm kalınlığında dairesel katlardan oluşan bir yığın düşün. Her katın alanı taban alanı $\\pi r^2$ dir. $h$ kat varsa:\n\n$$V = \\pi r^2 h$$\n\nBu, prizmadaki "taban alanı $\\times$ yükseklik" kuralıdır. Sürgüyü kaydır.',
      viz: {
        t: 'dyn',
        param: { label: 'Yükseklik', min: 1, max: 8, step: 1, value: 4, unit: ' cm' },
        view: (v) => ({ t: 'solid', kind: 'cylinder', labels: { r: '3', h: String(v) } }),
        caption: (v) => `$r = 3$: taban alanı $9\\pi$. Yükseklik $${v}$: $V = 9\\pi \\cdot ${v} = ${9 * v}\\pi$ cm³.`,
      },
      rule: 'Silindirin hacmi $V = \\pi r^2 h$ dir.',
    },
    {
      k: 'input',
      text: 'Yarıçapı $2$ cm, yüksekliği $7$ cm olan silindirin hacmi kaç cm³ tür? ($\\pi = 3$ al.)',
      answer: 84,
      unit: 'cm³',
      hints: ['Önce taban alanını bul: $\\pi r^2$.', 'Taban alanı $3 \\cdot 2^2 = 12$ cm². Yükseklikle çarp.'],
      solution: 'Taban alanı: $3 \\cdot 4 = 12$ cm². Hacim: $12 \\cdot 7 = 84$ cm³.',
    },
    {
      k: 'quiz',
      text: 'Çapı $6$ cm, yüksekliği $5$ cm olan silindirin hacmi kaç cm³ tür?',
      options: ['$180\\pi$', '$45\\pi$', '$30\\pi$', '$90\\pi$'],
      answer: 1,
      why: 'Çap $6$ ise yarıçap $3$ tür. $V = \\pi \\cdot 3^2 \\cdot 5 = 45\\pi$. $180\\pi$, çapı yarıçap yerine koymakla bulunur ($\\pi \\cdot 36 \\cdot 5$).',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1650 dolayı',
      who: 'Ahmes, Mısır',
      text: 'Rhind Papirüsü\'nü Mısırlı yazıcı Ahmes kopyaladı. İçinde yuvarlak tahıl ambarlarının hacmini bulma kuralları vardır.\n\nKural: çapın dokuzda birini çıkar, kalanın karesini al, yükseklikle çarp. Bu, $\\pi$ için yaklaşık $3{,}16$ almak demektir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Varil, su borusu, pil, kalem ve konserve silindirdir. Bir borunun içine sığan su $\\pi r^2 h$ ile bulunur; uzunluk arttıkça hacim doğru orantılı artar.\n\nEtiket, kutu çevresine tam sarılır: kâğıdın eni $2\\pi r$ olmalıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Açınım: iki daire ve eni $2\\pi r$, boyu $h$ olan dikdörtgen.\n- Yüzey alanı: $2\\pi r^2 + 2\\pi r h$.\n- Hacim: $\\pi r^2 h$.\n\nKarıştırma: formüllerde **yarıçap** $r$ vardır, çap değil.',
    },
  ],
  gens: [
    // volume
    (r, lv) => {
      if (lv === 1) {
        const rr = r.int(2, 6);
        const h = r.int(2, 9);
        return piQ({
          text: `Yarıçapı $${rr}$ cm, yüksekliği $${h}$ cm olan silindirin hacmi kaç cm³ tür?`,
          viz: { t: 'solid', kind: 'cylinder', labels: { r: `${rr} cm`, h: `${h} cm` } },
          ans: rr * rr * h,
          wrong: [2 * rr * h, rr * h, 2 * rr * rr * h],
          sol: ['$V = \\pi r^2 h$', `$V = \\pi \\cdot ${rr}^2 \\cdot ${h} = ${rr * rr * h}\\pi$ cm³`],
        });
      }
      if (lv === 2) {
        const rr = r.int(2, 7);
        const h = r.int(2, 9);
        return piQ({
          text: `Çapı $${2 * rr}$ cm, yüksekliği $${h}$ cm olan silindirin hacmi kaç cm³ tür?`,
          ans: rr * rr * h,
          wrong: [4 * rr * rr * h, 2 * rr * h, rr * h],
          sol: [`Yarıçap: $${2 * rr} \\div 2 = ${rr}$ cm`, `$V = \\pi \\cdot ${rr}^2 \\cdot ${h} = ${rr * rr * h}\\pi$ cm³`],
        });
      }
      const rr = r.int(2, 6);
      const h = r.int(3, 12);
      return numQ({
        text: `Hacmi $${rr * rr * h}\\pi$ cm³, yarıçapı $${rr}$ cm olan silindirin yüksekliği kaç cm dir?`,
        ans: h,
        wrong: [rr * h, h * 2, rr * rr],
        unit: 'cm',
        sol: [`$\\pi r^2 h = ${rr * rr * h}\\pi$`, `$${rr * rr} \\cdot h = ${rr * rr * h}$`, `$h = ${h}$ cm`],
      });
    },
    // surface area
    (r, lv) => {
      const rr = r.int(2, 7);
      const h = r.int(2, 10);
      if (lv === 1) {
        return piQ({
          text: `Yarıçapı $${rr}$ cm, yüksekliği $${h}$ cm olan silindirin yan yüzünün alanı kaç cm² dir?`,
          ans: 2 * rr * h,
          wrong: [rr * h, 2 * rr * rr, 4 * rr * h],
          sol: ['Yan yüz: eni $2\\pi r$, boyu $h$ olan dikdörtgen.', `$2\\pi \\cdot ${rr} \\cdot ${h} = ${2 * rr * h}\\pi$ cm²`],
        });
      }
      if (lv === 2) {
        return piQ({
          text: `Yarıçapı $${rr}$ cm, yüksekliği $${h}$ cm olan silindirin yüzey alanı kaç cm² dir?`,
          viz: { t: 'solid', kind: 'cylinder', labels: { r: `${rr} cm`, h: `${h} cm` } },
          ans: 2 * rr * rr + 2 * rr * h,
          wrong: [2 * rr * h, rr * rr + 2 * rr * h, 2 * rr * rr * h],
          sol: [`İki taban: $2 \\cdot \\pi \\cdot ${rr}^2 = ${2 * rr * rr}\\pi$`, `Yan yüz: $2\\pi \\cdot ${rr} \\cdot ${h} = ${2 * rr * h}\\pi$`, `Toplam: $${2 * rr * rr + 2 * rr * h}\\pi$ cm²`],
        });
      }
      const k = r.pick([2, 3, 4]);
      return piQ({
        text: `Bir silindirin yüksekliği yarıçapının $${k}$ katıdır ve yarıçapı $${rr}$ cm dir. Yüzey alanı kaç cm² dir?`,
        ans: 2 * rr * rr * (1 + k),
        wrong: [2 * rr * rr * k, 2 * rr * rr + 2 * rr * k, rr * rr * (1 + k)],
        sol: [`Yükseklik: $${k} \\cdot ${rr} = ${k * rr}$ cm`, `İki taban: $2\\pi \\cdot ${rr * rr} = ${2 * rr * rr}\\pi$`, `Yan yüz: $2\\pi \\cdot ${rr} \\cdot ${k * rr} = ${2 * k * rr * rr}\\pi$`, `Toplam: $${2 * rr * rr * (1 + k)}\\pi$ cm²`],
      });
    },
    // with pi = 3
    (r, lv) => {
      if (lv === 1) {
        const C = r.int(3, 9) * 2;
        const h = r.int(3, 12);
        return numQ({
          text: `Taban çevresi $${C}$ cm, yüksekliği $${h}$ cm olan silindirin yan yüzünün alanı kaç cm² dir?`,
          ans: C * h,
          wrong: [C + h, 2 * C * h, C * h / 2],
          unit: 'cm²',
          sol: ['Yan yüzün açınımı: eni taban çevresi, boyu yükseklik olan dikdörtgen.', `$${C} \\cdot ${h} = ${C * h}$ cm²`],
        });
      }
      if (lv === 2) {
        const rr = r.int(2, 6);
        const h = r.int(3, 9);
        return numQ({
          text: `Yarıçapı $${rr}$ cm ve yüksekliği $${h}$ cm olan silindirin yan yüzünün alanı kaç cm² dir? ($\\pi = 3$ al.)`,
          ans: 6 * rr * h,
          wrong: [3 * rr * h, 3 * rr * rr * h, 6 * rr * rr],
          unit: 'cm²',
          sol: ['Yan yüz alanı: $2\\pi r h$', `$2 \\cdot 3 \\cdot ${rr} \\cdot ${h} = ${6 * rr * h}$ cm²`],
        });
      }
      const rr = r.pick([5, 10]);
      const h = rr === 5 ? r.pick([8, 16, 24, 40]) : r.pick([2, 4, 6, 10, 20]);
      const v = 3 * rr * rr * h;
      return numQ({
        text: `Yarıçapı $${rr}$ cm, yüksekliği $${h}$ cm olan silindir biçimli bir kap kaç litre su alır? ($\\pi = 3$ al; $1000$ cm³ $= 1$ litre)`,
        ans: v / 1000,
        wrong: [v, v / 100, v / 10000],
        unit: 'litre',
        sol: [`Hacim: $3 \\cdot ${rr}^2 \\cdot ${h} = ${v}$ cm³`, `$${v} \\div 1000 = ${tex(v / 1000)}$ litre`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Piramit, koni ve küre
const piramit: Lesson = {
  id: 'ort-piramit-koni-kure',
  goal: 'Piramit, koni ve kürenin hacmini ve kürenin yüzey alanını formülle hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir dondurma külahı ile aynı tabanlı, aynı yükseklikteki bir bardağa aynı miktar dondurma sığar mı? Bardağın hacmini biliyorsun: $\\pi r^2 h$.\n\nKülahın hacmi bunun kaçta kaçıdır? Bu derste göreceksin.',
      viz: { t: 'solid', kind: 'cone', labels: { r: 'r', h: 'h', s: 's' } },
    },
    {
      k: 'explain',
      text: '**Piramit**: tabanı bir çokgen, yan yüzleri üçgen olan ve tek bir **tepe** noktasında birleşen cisimdir. Tepenin tabana uzaklığı **yükseklik** $h$ dir.\n\nTabanı kare olan piramide kare piramit denir.',
      viz: { t: 'solid', kind: 'pyramid', labels: { w: 'a', d: 'a', h: 'h' } },
    },
    {
      k: 'explain',
      text: 'Bir küpü bir köşesinden üç eş piramide ayırabilirsin. Her birinin tabanı küpün bir yüzü ($a^2$), yüksekliği $a$ dır. Üçü küpü doldurur: $3V = a^3$, yani $V = \\frac{1}{3} a^2 \\cdot a$.',
      viz: { t: 'formula', tex: 'V_{piramit} = \\frac{1}{3} \\cdot T \\cdot h', note: 'T: taban alanı. Aynı tabanlı ve aynı yükseklikli prizmanın hacminin üçte biri' },
      rule: 'Piramidin hacmi, aynı tabanlı ve aynı yükseklikli prizmanın üçte biridir: $V = \\frac{1}{3} \\cdot T \\cdot h$.',
    },
    {
      k: 'quiz',
      text: 'Tabanı kenarı $6$ cm olan kare, yüksekliği $5$ cm olan piramidin hacmi kaç cm³ tür?',
      options: ['$180$', '$60$', '$30$', '$90$'],
      answer: 1,
      why: 'Taban alanı $36$ cm². $V = \\frac{1}{3} \\cdot 36 \\cdot 5 = 60$ cm³. $180$, üçte birini unutmakla bulunur (prizmanın hacmi).',
    },
    {
      k: 'explain',
      text: '**Koni**: tabanı daire, tek tepesi olan cisimdir. Yükseklik $h$, taban yarıçapı $r$, yan kenar uzunluğu $s$ (**ana doğru**). Dik üçgenden $s^2 = r^2 + h^2$.\n\nKoni de aynı tabanlı silindirin üçte biridir: $V = \\frac{1}{3}\\pi r^2 h$.',
      viz: { t: 'solid', kind: 'cone', labels: { r: 'r', h: 'h', s: 's' } },
      rule: 'Koninin hacmi $V = \\frac{1}{3}\\pi r^2 h$ dir; ana doğru $s^2 = r^2 + h^2$.',
    },
    {
      k: 'example',
      text: 'Yarıçapı $3$ cm, yüksekliği $4$ cm olan koninin ana doğrusu ve hacmi nedir?',
      viz: { t: 'solid', kind: 'cone', labels: { r: '3 cm', h: '4 cm', s: '?' } },
      lines: ['$r$, $h$ ve $s$ bir dik üçgenin kenarlarıdır.', '$s^2 = 3^2 + 4^2 = 25$, yani $s = 5$ cm', 'Hacim: $\\frac{1}{3} \\cdot \\pi \\cdot 3^2 \\cdot 4 = \\frac{1}{3} \\cdot 36\\pi = 12\\pi$ cm³'],
    },
    {
      k: 'input',
      text: 'Yarıçapı $6$ cm, yüksekliği $5$ cm olan koninin hacmi kaç cm³ tür? ($\\pi = 3$ al.)',
      answer: 180,
      unit: 'cm³',
      hints: ['Formül: $\\frac{1}{3}\\pi r^2 h$.', '$\\pi = 3$ ise $\\frac{1}{3} \\cdot 3 = 1$ olur. Geriye $r^2 h$ kalır.'],
      solution: '$V = \\frac{1}{3} \\cdot 3 \\cdot 6^2 \\cdot 5 = 36 \\cdot 5 = 180$ cm³.',
    },
    {
      k: 'explain',
      text: '**Küre**: bir merkezden eşit uzaklıktaki noktaların oluşturduğu yüzeydir; yarıçapı $r$. Arşimet, küre yüzeyinin aynı yarıçaplı **dört dairenin** alanına eşit olduğunu buldu.\n\n$$A = 4\\pi r^2$$',
      viz: { t: 'solid', kind: 'sphere', labels: { r: 'r' } },
      rule: 'Kürenin yüzey alanı $A = 4\\pi r^2$ dir.',
    },
    {
      k: 'explain',
      text: 'Küreyi saran silindirin (yarıçap $r$, yükseklik $2r$) hacmi $2\\pi r^3$. Arşimet: küre bunun $\\frac{2}{3}$\'üdür. Sürgüyü kaydır.\n\n$$V = \\frac{4}{3}\\pi r^3$$',
      viz: {
        t: 'dyn',
        param: { label: 'Yarıçap', min: 1, max: 6, step: 1, value: 3, unit: ' cm' },
        view: (v) => ({ t: 'solid', kind: 'sphere', labels: { r: String(v) } }),
        caption: (v) => `$r = ${v}$: $V = \\frac{4}{3}\\pi \\cdot ${v}^3$, $A = 4\\pi \\cdot ${v}^2 = ${4 * v * v}\\pi$ cm².`,
      },
      rule: 'Kürenin hacmi $V = \\frac{4}{3}\\pi r^3$ tür.',
    },
    {
      k: 'quiz',
      text: 'Yarıçapı $6$ cm olan kürenin hacmi kaç cm³ tür?',
      options: ['$144\\pi$', '$288\\pi$', '$864\\pi$', '$48\\pi$'],
      answer: 1,
      why: '$V = \\frac{4}{3}\\pi \\cdot 6^3 = \\frac{4}{3}\\pi \\cdot 216 = 288\\pi$. $144\\pi$ yüzey alanıdır ($4\\pi \\cdot 36$). $864\\pi$, $\\frac{1}{3}$ unutulunca çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 225 dolayı',
      who: 'Arşimet, Siraküza',
      text: 'Arşimet, "Küre ve Silindir Üzerine" kitabında kürenin hacmini ve yüzey alanını buldu. Küre, kendisini saran silindirin hacminin $\\frac{2}{3}$\'üdür.\n\nBunu en değerli buluşu saydığı, mezar taşına silindir içinde bir küre çizilmesini istediği anlatılır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Mısır piramitleri kare piramittir; hacimleri üçte bir kuralıyla bulunur. Külah, huni ve kum saati koniye benzer.\n\nFutbol topu ve Dünya\'ya yakın şekiller küredir; boya miktarı yüzey alanı, hava miktarı hacimle hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Piramit: $\\frac{1}{3} \\cdot T \\cdot h$. Koni: $\\frac{1}{3}\\pi r^2 h$.\n- Küre: $V = \\frac{4}{3}\\pi r^3$, $A = 4\\pi r^2$.\n\nKarıştırma: piramit ve koninin hacminde **üçte bir** vardır; prizma ve silindirde yoktur.',
    },
  ],
  gens: [
    // pyramid
    (r, lv) => {
      if (lv === 1) {
        const a = r.pick([3, 6, 9, 12]);
        const h = r.int(2, 9);
        return numQ({
          text: `Tabanı kenarı $${a}$ cm olan kare, yüksekliği $${h}$ cm olan piramidin hacmi kaç cm³ tür?`,
          viz: { t: 'solid', kind: 'pyramid', labels: { w: `${a} cm`, d: `${a} cm`, h: `${h} cm` } },
          ans: (a * a * h) / 3,
          wrong: [a * a * h, (a * h) / 3, (a * a * h) / 2],
          unit: 'cm³',
          sol: [`Taban alanı: $${a} \\cdot ${a} = ${a * a}$ cm²`, `$V = \\frac{1}{3} \\cdot ${a * a} \\cdot ${h} = ${(a * a * h) / 3}$ cm³`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 9);
        const b = r.pick([3, 6, 9]);
        const h = r.int(2, 8);
        return numQ({
          text: `Tabanı $${a}$ cm ve $${b}$ cm kenarlı dikdörtgen, yüksekliği $${h}$ cm olan piramidin hacmi kaç cm³ tür?`,
          ans: (a * b * h) / 3,
          wrong: [a * b * h, (a + b) * h / 3, (a * b * h) / 6],
          unit: 'cm³',
          sol: [`Taban alanı: $${a} \\cdot ${b} = ${a * b}$ cm²`, `$V = \\frac{1}{3} \\cdot ${a * b} \\cdot ${h} = ${(a * b * h) / 3}$ cm³`],
        });
      }
      const a = r.pick([3, 6, 9]);
      const h = r.int(2, 9);
      const V = (a * a * h) / 3;
      return numQ({
        text: `Tabanı kenarı $${a}$ cm olan kare, hacmi $${V}$ cm³ olan piramidin yüksekliği kaç cm dir?`,
        ans: h,
        wrong: [h * 3, a, V],
        unit: 'cm',
        sol: [`Taban alanı: $${a * a}$ cm²`, `$\\frac{1}{3} \\cdot ${a * a} \\cdot h = ${V}$`, `$h = ${V} \\cdot 3 \\div ${a * a} = ${h}$ cm`],
      });
    },
    // cone
    (r, lv) => {
      if (lv === 1) {
        const rr = r.pick([3, 6, 9]);
        const h = r.int(2, 8);
        return piQ({
          text: `Yarıçapı $${rr}$ cm, yüksekliği $${h}$ cm olan koninin hacmi kaç cm³ tür?`,
          viz: { t: 'solid', kind: 'cone', labels: { r: `${rr} cm`, h: `${h} cm` } },
          ans: (rr * rr * h) / 3,
          wrong: [rr * rr * h, (rr * h) / 3, (2 * rr * rr * h) / 3],
          sol: ['$V = \\frac{1}{3}\\pi r^2 h$', `$V = \\frac{1}{3} \\cdot \\pi \\cdot ${rr * rr} \\cdot ${h} = ${(rr * rr * h) / 3}\\pi$ cm³`],
        });
      }
      if (lv === 2) {
        const [rr, h, s] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [12, 5, 13], [6, 8, 10], [8, 6, 10]]);
        return piQ({
          text: `Yarıçapı $${rr}$ cm, ana doğrusu $${s}$ cm olan koninin hacmi kaç cm³ tür?`,
          viz: { t: 'solid', kind: 'cone', labels: { r: `${rr} cm`, h: '?', s: `${s} cm` } },
          ans: (rr * rr * h) / 3,
          wrong: [(rr * rr * s) / 3, rr * rr * h, (rr * h * s) / 3],
          sol: [`$h^2 = ${s}^2 - ${rr}^2 = ${s * s - rr * rr}$, $h = ${h}$ cm`, `$V = \\frac{1}{3}\\pi \\cdot ${rr * rr} \\cdot ${h} = ${(rr * rr * h) / 3}\\pi$ cm³`],
        });
      }
      const rr = r.int(2, 7);
      const h = r.pick([3, 6, 9]);
      return piQ({
        text: `Bir silindirin hacmi $${rr * rr * h}\\pi$ cm³ tür. Aynı taban ve aynı yükseklikli koninin hacmi kaç cm³ tür?`,
        ans: (rr * rr * h) / 3,
        wrong: [rr * rr * h * 3, (rr * rr * h) / 2, rr * rr * h],
        sol: ['Koninin hacmi, aynı tabanlı ve aynı yükseklikli silindirin üçte biridir.', `$${rr * rr * h}\\pi \\div 3 = ${(rr * rr * h) / 3}\\pi$ cm³`],
      });
    },
    // sphere
    (r, lv) => {
      if (lv === 1) {
        const rr = r.pick([3, 6, 9]);
        return piQ({
          text: `Yarıçapı $${rr}$ cm olan kürenin hacmi kaç cm³ tür?`,
          viz: { t: 'solid', kind: 'sphere', labels: { r: `${rr} cm` } },
          ans: (4 * rr * rr * rr) / 3,
          wrong: [4 * rr * rr, 4 * rr * rr * rr, (2 * rr * rr * rr) / 3],
          sol: ['$V = \\frac{4}{3}\\pi r^3$', `$V = \\frac{4}{3} \\cdot \\pi \\cdot ${rr * rr * rr} = ${(4 * rr * rr * rr) / 3}\\pi$ cm³`],
        });
      }
      if (lv === 2) {
        const rr = r.int(2, 9);
        return piQ({
          text: `Çapı $${2 * rr}$ cm olan kürenin yüzey alanı kaç cm² dir?`,
          ans: 4 * rr * rr,
          wrong: [16 * rr * rr, 2 * rr * rr, (4 * rr * rr * rr) / 3],
          sol: [`Yarıçap: $${rr}$ cm`, `$A = 4\\pi r^2 = 4\\pi \\cdot ${rr * rr} = ${4 * rr * rr}\\pi$ cm²`],
        });
      }
      const rr = r.pick([3, 6, 9]);
      return piQ({
        text: `Yüzey alanı $${4 * rr * rr}\\pi$ cm² olan kürenin hacmi kaç cm³ tür?`,
        ans: (4 * rr * rr * rr) / 3,
        wrong: [4 * rr * rr, rr * rr * rr, 4 * rr * rr * rr],
        sol: [`$4\\pi r^2 = ${4 * rr * rr}\\pi$ olduğundan $r^2 = ${rr * rr}$, $r = ${rr}$ cm`, `$V = \\frac{4}{3}\\pi \\cdot ${rr}^3 = \\frac{4}{3}\\pi \\cdot ${rr * rr * rr} = ${(4 * rr * rr * rr) / 3}\\pi$ cm³`],
      });
    },
  ],
};

export default [prizma, silindir, piramit] satisfies Lesson[];
