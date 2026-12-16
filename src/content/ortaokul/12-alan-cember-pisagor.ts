// Ortaokul · Alan, çember, Pisagor, benzerlik, dönüşümler
import type { Geo, Lesson } from '../types';
import { mcq, numQ } from '../../core/q';
import { fr, tex, tr } from '../../core/num';

/** a point as LaTeX: (-3, 4) */
const pt = (a: number, b: number) => `(${tex(a)}, ${tex(b)})`;
/** Pythagorean triples [leg, leg, hypotenuse] */
const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
];

/** triangle with base b, height h, apex above x = k; labels are plain text */
function triViz(b: number, h: number, k: number, lb: string, lh: string, ls?: string): Geo {
  if (k === 0)
    return { t: 'geo', pts: { A: [0, 0], B: [b, 0], C: [0, h] }, polys: ['ABC'], segs: [{ s: 'AB', label: lb }, { s: 'AC', label: lh }], rights: ['CAB'] };
  return {
    t: 'geo',
    pts: { A: [0, 0], B: [b, 0], C: [k, h], D: [k, 0] },
    polys: ['ABC'],
    segs: [{ s: 'AB', label: lb }, { s: 'CD', dash: true, label: lh }, ...(ls ? [{ s: 'AC', label: ls }] : [])],
    rights: ['CDB'],
    hide: ['D'],
  };
}

/** parallelogram with base b, height h, top edge shifted by k */
function paraViz(b: number, h: number, k: number, lb: string, lh: string, ls?: string): Geo {
  return {
    t: 'geo',
    pts: { A: [0, 0], B: [b, 0], C: [b + k, h], D: [k, h], E: [k, 0] },
    polys: ['ABCD'],
    segs: [{ s: 'AB', label: lb }, { s: 'DE', dash: true, label: lh }, ...(ls ? [{ s: 'AD', label: ls }] : [])],
    rights: ['DEB'],
    hide: ['E'],
  };
}

// ---------------------------------------------------------------- Üçgen ve dörtgenlerin alanı
const alan: Lesson = {
  id: 'ort-alan',
  goal: 'Paralelkenarın, üçgenin, yamuğun ve eşkenar dörtgenin alanını dikdörtgen alanından çıkarabilir ve hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir tarlaya çim ekeceksin. Tarla dikdörtgen değil, yan yatmış bir şekil. Kaç kilo tohum gerekir?\n\nDikdörtgenin alanını biliyorsun: **taban × yükseklik**. Diğer şekillerin alanını da buna çevireceğiz.',
      viz: { t: 'grid', w: 6, h: 3, rects: [{ x: 0, y: 0, w: 6, h: 3, label: '6 × 3 = 18' }] },
    },
    {
      k: 'explain',
      text: '**Paralelkenarın** karşılıklı kenarları paraleldir. **Yükseklik**, üst kenardan tabana inen dik doğrunun uzunluğudur.\n\nSol köşedeki üçgeni kes, sağ tarafa taşı. Şekil dikdörtgen olur. Alan değişmez.',
      viz: {
        t: 'dyn',
        param: { label: 'Üçgeni taşı', min: 0, max: 5, step: 0.5, value: 0, unit: ' cm' },
        view: (s) => ({
          t: 'geo',
          pts: { A: [0, 0], B: [5, 0], C: [7, 3], D: [2, 3], E: [2, 0], A1: [s, 0], E1: [2 + s, 0], D1: [2 + s, 3] },
          polys: [{ p: 'AED', dash: true, tone: 'dim' }, { p: 'EBCD', fill: 'acc' }, { p: 'A1E1D1', fill: 'info' }],
          segs: [{ s: 'DE', dash: true, label: '3 cm' }],
          texts: [{ at: [2.5 + 0.4 * s, -0.7], s: '5 cm', tone: 'ok' }],
          rights: ['DEB'],
          hide: ['A', 'B', 'C', 'D', 'E', 'A1', 'E1', 'D1'],
        }),
        caption: (s) =>
          s === 0
            ? 'Mavi üçgeni kes. Oynat: üçgen sağa, boşluğa gidecek.'
            : s < 5
              ? `Mavi üçgen ${tr(s)} cm sağa taşındı. Hiçbir parça eklenmedi, atılmadı.`
              : 'Üçgen yerine oturdu: $5 \\times 3$ dikdörtgen. Alan $15$ cm², paralelkenarınki kadar.',
        play: true,
      },
      rule: 'Paralelkenarın alanı = taban × yükseklik.',
    },
    {
      k: 'quiz',
      text: 'Paralelkenarın tabanı 8 cm, yüksekliği 5 cm, yan kenarı 6 cm. Alanı kaç cm²?',
      viz: { ...paraViz(8, 5, Math.sqrt(11), '8 cm', ''), texts: [{ at: [0.1, 2.9], s: '6 cm', tone: 'ok' }, { at: [Math.sqrt(11) + 0.9, 2.3], s: '5 cm', tone: 'ok' }] },
      options: ['$48$', '$26$', '$40$', '$13$'],
      answer: 2,
      why: 'Alan = taban × yükseklik = $8 \\cdot 5 = 40$. Yan kenar yükseklik değildir: $8 \\cdot 6 = 48$ yanlıştır.',
    },
    {
      k: 'explain',
      text: 'Bir paralelkenarı köşegeniyle ikiye böl. İki üçgen aynıdır: her biri paralelkenarın yarısıdır.\n\nÜçgenin tabanı ve yüksekliği, paralelkenarınkiyle aynıdır. Alanı yarıya bölünür.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [6, 0], C: [8, 3], D: [2, 3] }, polys: [{ p: 'ABC', fill: 'acc' }, 'ABCD'], segs: [{ s: 'AB', label: 'taban' }, { s: 'AC', dash: true }], note: 'Paralelkenar iki eş üçgene ayrıldı.' },
      rule: 'Üçgenin alanı = taban × yükseklik ÷ 2.',
    },
    {
      k: 'example',
      text: 'Tabanı 10 cm, yüksekliği 6 cm olan üçgenin alanı kaç cm²?',
      viz: triViz(10, 6, 4, '10 cm', '6 cm'),
      lines: ['Önce tabanı yüksekliğle çarp: $10 \\cdot 6 = 60$', 'Bu, aynı tabanlı paralelkenarın alanıdır.', 'Üçgen onun yarısıdır: $60 \\div 2 = 30$', 'Alan: $30$ cm²'],
    },
    {
      k: 'input',
      text: 'Tabanı 14 cm, bu tabana ait yüksekliği 9 cm olan üçgenin alanı kaç cm²?',
      viz: triViz(14, 9, 5, '14 cm', '9 cm'),
      answer: 63,
      unit: 'cm²',
      hints: ['Önce taban × yükseklik hesapla.', '$14 \\cdot 9 = 126$. Sonra ne yapacaksın?'],
      solution: '$14 \\cdot 9 = 126$. Üçgen bunun yarısıdır: $126 \\div 2 = 63$ cm².',
    },
    {
      k: 'explain',
      text: '**Yamuk**, yalnız bir çift kenarı paralel olan dörtgendir. Paralel kenarlar **tabanlardır**: $a$ ve $c$.\n\nAynı yamuktan iki tane al, birini ters çevirip yapıştır. Taban $a + c$, yükseklik $h$ olan paralelkenar olur. Yamuk onun yarısıdır.',
      viz: {
        t: 'dyn',
        param: { label: 'İkinci yamuğu yapıştır', min: 0, max: 6, step: 0.5, value: 0 },
        view: (t) => {
          const d = 6 - t;
          return {
            t: 'geo',
            pts: { A: [0, 0], B: [8, 0], C: [6, 4], D: [2, 4], E: [2, 0], P: [8 + d, 0], Q: [12 + d, 0], R: [14 + d, 4], S: [6 + d, 4], Z: [20, 4] },
            polys: [{ p: 'ABCD', fill: 'acc' }, { p: 'PQRS', fill: 'info' }],
            segs: [{ s: 'AB', label: 'a' }, { s: 'DC', label: 'c' }, { s: 'DE', dash: true, label: 'h' }, { s: 'PQ', label: 'c' }, { s: 'SR', label: 'a' }],
            rights: ['DEB'],
            hide: ['A', 'B', 'C', 'D', 'E', 'P', 'Q', 'R', 'S', 'Z'],
          };
        },
        caption: (t) => (t < 6 ? 'Mavi yamuk, turuncunun ters çevrilmiş eşidir. Oynat: yanına kayıyor.' : 'Yapıştı: taban $a + c$, yükseklik $h$ olan paralelkenar. Yamuk bunun yarısı.'),
        play: true,
      },
      rule: 'Yamuğun alanı = (a + c) × h ÷ 2.',
    },
    {
      k: 'explain',
      text: '**Eşkenar dörtgenin** dört kenarı eşittir. Köşegenleri birbirini dik keser.\n\nKöşegenlerin uzunlukları $e$ ve $f$ olsun. Dışına $e \\times f$ boyutlu bir dikdörtgen çizersen, eşkenar dörtgen onun tam yarısı olur.',
      viz: { t: 'geo', pts: { A: [0, 3], B: [4, 0], C: [8, 3], D: [4, 6], P: [0, 0], Q: [8, 0], R: [8, 6], S: [0, 6] }, polys: ['ABCD', { p: 'PQRS', dash: true }], segs: [{ s: 'AC', dash: true }, { s: 'BD', dash: true }], texts: [{ at: [6, 3.45], s: 'e = 8', tone: 'warn' }, { at: [4.8, 4.6], s: 'f = 6', tone: 'warn' }], hide: ['P', 'Q', 'R', 'S'] },
      rule: 'Eşkenar dörtgenin alanı = köşegenler çarpımı ÷ 2.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Yükseklik her zaman tabana **diktir**. Eğik yan kenar yükseklik değildir; yan kenar her zaman yükseklikten uzundur.\n\nAlan bulurken yan kenarı çarpma. Çizimde kesik çizgiyle gösterilen dik uzunluğu kullan.',
      viz: {
        t: 'dyn',
        param: { label: 'Üst kenarın kayması', min: 2, max: 5, step: 0.5, value: 3, unit: ' cm' },
        view: (k) => {
          const side = Math.sqrt(k * k + 16);
          const ls = Number.isInteger(side) ? `${side} cm` : `≈ ${tr(Math.round(side * 100) / 100)} cm`;
          return {
            ...paraViz(6, 4, k, '6 cm', ''),
            pts: { A: [0, 0], B: [6, 0], C: [6 + k, 4], D: [k, 4], E: [k, 0], Z: [11, 4] },
            texts: [{ at: [k / 2 - 1.7, 2.3], s: ls, tone: 'ok' }, { at: [k + 0.9, 2], s: '4 cm', tone: 'ok' }],
            hide: ['E', 'Z'],
          };
        },
        caption: (k) => `Yan kenar ${k === 3 ? '$5$' : '$\\approx ' + tex(Math.round(Math.sqrt(k * k + 16) * 100) / 100) + '$'} cm oldu, yükseklik hep $4$ cm. Alan hep $6 \\cdot 4 = 24$ cm².`,
        play: true,
      },
    },
    {
      k: 'quiz',
      text: 'Tabanları 9 cm ve 5 cm, yüksekliği 4 cm olan yamuğun alanı kaç cm²?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [9, 0], C: [7, 4], D: [2, 4], E: [2, 0] }, polys: ['ABCD'], segs: [{ s: 'AB', label: '9 cm' }, { s: 'DC', label: '5 cm' }, { s: 'DE', dash: true, label: '4 cm' }], rights: ['DEB'], hide: ['E'] },
      options: ['$180$', '$56$', '$28$', '$36$'],
      answer: 2,
      why: '$(9 + 5) \\cdot 4 \\div 2 = 14 \\cdot 4 \\div 2 = 28$. $56$ yarıya bölmeyi unutmaktır. $36$ yalnız büyük tabanı kullanmaktır: $9 \\cdot 4$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 2000 dolayı',
      who: 'Mısırlı ve Babilli ölçücüler',
      text: 'Nil her yıl taşar ve tarla sınırlarını siler. Anlatılana göre Mısırlılar her yıl tarlaları yeniden ölçtü. Babil tabletlerinde de tarla alanı problemleri vardır.\n\n**Geometri** sözü Yunanca "yer ölçme" demektir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Çatı örtüsü, boya, halı, fayans, çim: hepsi alanla ölçülür. Bir duvarı boyamak için kaç litre boya gerektiği duvarın alanından çıkar.\n\nÜçgen biçimli yelkenlerin kumaşı da üçgenin alanıyla hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Paralelkenar: taban × yükseklik\n- Üçgen: taban × yükseklik ÷ 2\n- Yamuk: $(a + c) \\cdot h \\div 2$\n- Eşkenar dörtgen: köşegenler çarpımı ÷ 2\n\nKarıştırma: **yükseklik** diktir, **yan kenar** eğiktir.',
      viz: {
        t: 'table',
        head: ['Şekil', 'Neye çevrilir?', 'Alan'],
        rows: [
          ['Paralelkenar', 'dikdörtgen', '$t \\cdot h$'],
          ['Üçgen', 'yarım paralelkenar', '$t \\cdot h \\div 2$'],
          ['Yamuk', 'yarım paralelkenar', '$(a + c) \\cdot h \\div 2$'],
          ['Eşkenar dörtgen', 'yarım dikdörtgen', '$e \\cdot f \\div 2$'],
        ],
      },
    },
  ],
  gens: [
    // triangle area
    (r, lv) => {
      if (lv === 1) {
        const b = 2 * r.int(2, 6);
        const h = r.int(3, 9);
        return numQ({
          text: `Dik üçgenin dik kenarları $${b}$ cm ve $${h}$ cm. Alanı kaç cm²?`,
          viz: triViz(b, h, 0, `${b} cm`, `${h} cm`),
          ans: (b * h) / 2,
          unit: 'cm²',
          wrong: [b * h, b + h, (b * h) / 2 + b],
          sol: ['Dik kenarlardan biri taban, diğeri yüksekliktir.', `$${b} \\cdot ${h} = ${b * h}$`, `Yarısı: $${b * h} \\div 2 = ${(b * h) / 2}$ cm²`],
        });
      }
      if (lv === 2) {
        const [k, h, s] = r.pick(TRIPLES.slice(0, 3));
        const b = k + r.int(2, 8);
        return numQ({
          text: `Üçgenin tabanı $${b}$ cm, yan kenarı $${s}$ cm ve tabana ait yüksekliği $${h}$ cm. Alanı kaç cm²?`,
          viz: triViz(b, h, k, `${b} cm`, `${h} cm`, `${s} cm`),
          ans: (b * h) / 2,
          unit: 'cm²',
          wrong: [(b * s) / 2, b * h, (s * h) / 2],
          sol: ['Yükseklik tabana dik olan uzunluktur.', `Yan kenar ($${s}$ cm) yükseklik değildir; kullanma.`, `$${b} \\cdot ${h} \\div 2 = ${(b * h) / 2}$ cm²`],
        });
      }
      const b = r.pick([6, 8, 9, 10, 12]);
      const h = 2 * r.int(2, 8);
      const A = (b * h) / 2;
      return numQ({
        text: `Alanı $${A}$ cm² olan üçgenin bir kenarı $${b}$ cm. Bu kenara ait yükseklik kaç cm?`,
        viz: triViz(b, h, Math.floor(b / 3), `${b} cm`, '?'),
        ans: h,
        unit: 'cm',
        wrong: [A / b, 2 * A - b, A - b, (2 * A) / b + b],
        sol: [`Üçgenin alanı: taban × yükseklik ÷ 2 $= ${A}$`, `Taban × yükseklik $= 2 \\cdot ${A} = ${2 * A}$`, `Yükseklik $= ${2 * A} \\div ${b} = ${h}$ cm`],
      });
    },
    // parallelogram area
    (r, lv) => {
      if (lv === 1) {
        const [k, h, s] = r.pick(TRIPLES.slice(0, 3));
        const b = k + r.int(2, 7);
        return numQ({
          text: `Paralelkenarın tabanı $${b}$ cm, yan kenarı $${s}$ cm, yüksekliği $${h}$ cm. Alanı kaç cm²?`,
          viz: paraViz(b, h, k, `${b} cm`, `${h} cm`, `${s} cm`),
          ans: b * h,
          unit: 'cm²',
          wrong: [b * s, (b * h) / 2, 2 * (b + s), b + h],
          sol: ['Alan = taban × yükseklik.', `Yan kenar ($${s}$ cm) yükseklik değildir.`, `$${b} \\cdot ${h} = ${b * h}$ cm²`],
        });
      }
      if (lv === 2) {
        const b = r.int(4, 12);
        const h = r.int(3, 9);
        const A = b * h;
        return numQ({
          text: `Alanı $${A}$ cm² olan paralelkenarın tabanı $${b}$ cm. Yüksekliği kaç cm?`,
          viz: paraViz(b, h, 2, `${b} cm`, '?'),
          ans: h,
          unit: 'cm',
          wrong: [A - b, A * b, A / 2 / b, b + h],
          sol: [`Alan = taban × yükseklik $= ${A}$`, `Yükseklik $= ${A} \\div ${b} = ${h}$ cm`],
        });
      }
      const h1 = r.pick([6, 8, 9, 10, 12]);
      const b1 = r.pick([12, 15, 18, 20, 24]);
      const b2 = r.pick([3, 4, 5, 6, 8, 9, 10].filter((d) => (b1 * h1) % d === 0 && d !== b1 && d !== h1));
      const h2 = (b1 * h1) / b2;
      return numQ({
        text: `Bir paralelkenarın bir kenarı $${b1}$ cm ve bu kenara ait yükseklik $${h1}$ cm. Komşu kenarı $${b2}$ cm ise ona ait yükseklik kaç cm?`,
        ans: h2,
        unit: 'cm',
        wrong: [b1 + h1 - b2, (b2 * h1) / b1, b1 * h1, h2 + 2],
        sol: [`Alan = $${b1} \\cdot ${h1} = ${b1 * h1}$ cm²`, 'Aynı alanı öbür kenardan da yaz: $b_2 \\cdot h_2 = $ alan', `$h_2 = ${b1 * h1} \\div ${b2} = ${h2}$ cm`],
      });
    },
    // trapezoid and rhombus
    (r, lv) => {
      if (lv === 1) {
        const c = r.int(3, 8);
        const a = c + r.int(2, 7);
        const h = 2 * r.int(2, 5);
        return numQ({
          text: `Yamuğun paralel kenarları $${a}$ cm ve $${c}$ cm, yüksekliği $${h}$ cm. Alanı kaç cm²?`,
          viz: { t: 'geo', pts: { A: [0, 0], B: [a, 0], C: [(a + c) / 2, h], D: [(a - c) / 2, h], E: [(a - c) / 2, 0] }, polys: ['ABCD'], segs: [{ s: 'AB', label: `${a} cm` }, { s: 'DC', label: `${c} cm` }, { s: 'DE', dash: true, label: `${h} cm` }], rights: ['DEB'], hide: ['E'] },
          ans: ((a + c) * h) / 2,
          unit: 'cm²',
          wrong: [(a + c) * h, a * h, (a * c * h) / 2],
          sol: [`Alan = $(a + c) \\cdot h \\div 2$`, `$(${a} + ${c}) \\cdot ${h} \\div 2 = ${a + c} \\cdot ${h} \\div 2$`, `$= ${((a + c) * h) / 2}$ cm²`],
        });
      }
      if (lv === 2) {
        const e = 2 * r.int(3, 9);
        const f = r.int(3, 12);
        return numQ({
          text: `Eşkenar dörtgenin köşegenleri $${e}$ cm ve $${f}$ cm. Alanı kaç cm²?`,
          viz: { t: 'geo', pts: { A: [0, f / 2], B: [e / 2, 0], C: [e, f / 2], D: [e / 2, f] }, polys: ['ABCD'], segs: [{ s: 'AC', dash: true, label: `${e} cm` }, { s: 'BD', dash: true, label: `${f} cm` }], hide: ['A', 'B', 'C', 'D'], note: 'Şekil ölçekli değildir.' },
          ans: (e * f) / 2,
          unit: 'cm²',
          wrong: [e * f, e + f, 2 * (e + f), (e * f) / 4],
          sol: ['Alan = köşegenler çarpımı ÷ 2.', `$${e} \\cdot ${f} = ${e * f}$`, `$${e * f} \\div 2 = ${(e * f) / 2}$ cm²`],
        });
      }
      const c = r.int(4, 10);
      const a = c + r.int(2, 8);
      const h = 2 * r.int(2, 6);
      const A = ((a + c) * h) / 2;
      return numQ({
        text: `Alanı $${A}$ cm² ve yüksekliği $${h}$ cm olan yamuğun bir tabanı $${c}$ cm. Öbür tabanı kaç cm?`,
        ans: a,
        unit: 'cm',
        wrong: [A / h, (2 * A) / h + c, A / h - c, A - h - c],
        sol: [`$(a + ${c}) \\cdot ${h} \\div 2 = ${A}$`, `$(a + ${c}) = ${2 * A} \\div ${h} = ${a + c}$`, `$a = ${a + c} - ${c} = ${a}$ cm`],
      });
    },
  ],
};

/** circle of radius 3 with a central angle theta (degrees) and an arc */
function sectorViz(theta: number, lr: string, la: string, fill?: boolean): Geo {
  const a = (theta * Math.PI) / 180;
  const B: [number, number] = [Math.round(3 * Math.cos(a) * 1000) / 1000, Math.round(3 * Math.sin(a) * 1000) / 1000];
  return {
    t: 'geo',
    pts: { O: [0, 0], A: [3, 0], B },
    circles: [{ c: 'O', r: 3, dash: true }],
    segs: [{ s: 'OA', label: lr }, 'OB'],
    arcs: [{ c: 'O', from: 'A', to: 'B', tone: fill ? 'acc' : 'warn', sector: fill }],
    angles: [{ a: 'AOB', label: la }],
  };
}

// ---------------------------------------------------------------- Çember ve π
const cember: Lesson = {
  id: 'ort-cember',
  goal: 'Çemberin elemanlarını adlandırabilir, çevresini ve yay uzunluğunu π ile hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bisiklet tekerleği bir tam dönünce yerde ne kadar yol alır? Cevap, tekerleğin **çevresidir**.\n\nDüz kenarlı şekillerde çevre, kenarları toplamaktır. Çemberde kenar yok. Çevreyi başka bir yolla bulacağız.',
      viz: {
        t: 'dyn',
        param: { label: 'Tekerleğin dönüşü', min: 0, max: 360, step: 15, value: 0, unit: '°' },
        view: (v) => {
          const a = (v * Math.PI) / 180;
          const r3 = (x: number) => Math.round(x * 1000) / 1000;
          return {
            t: 'geo',
            pts: { O: [r3(a), 1], P: [r3(a - Math.sin(a)), r3(1 - Math.cos(a))], S: [0, 0], G: [r3(a), 0], L: [-1.2, 0], R: [7.5, 0] },
            circles: [{ c: 'O', r: 1, fill: 'acc' }],
            segs: [{ s: 'LR', tone: 'dim' }, ...(v > 0 ? [{ s: 'SG', tone: 'warn' as const, label: 'yol' }] : []), { s: 'OP', tone: 'acc' }],
            ptTone: { P: 'acc' },
            hide: ['O', 'S', 'G', 'L', 'R'],
            noName: ['P'],
          };
        },
        caption: (v) =>
          v === 0
            ? 'Çapı $2$ birim olan tekerleğin alt noktası işaretli. Oynat: tekerlek yuvarlanıyor.'
            : v < 360
              ? `Tekerlek $${v}^\\circ$ döndü, yerde $${tex(Math.round(((v * Math.PI) / 180) * 100) / 100)}$ birim yol aldı.`
              : 'Bir tam tur: işaretli nokta yine yerde. Yol $\\approx 6{,}28$ birim, yani çevre kadar.',
        play: true,
      },
    },
    {
      k: 'explain',
      text: '**Çember**, bir noktaya (merkeze) uzaklığı hep aynı olan noktaların kümesidir. Bu sabit uzaklığa **yarıçap** denir: $r$.\n\nPergelin iğnesini merkeze koy, kalemi bir tam döndür: çember çizilir.',
      viz: { t: 'geo', pts: { O: [0, 0], A: [3, 0] }, circles: [{ c: 'O', r: 3 }], segs: [{ s: 'OA', label: 'r' }] },
      rule: 'Çemberin her noktası merkeze aynı uzaklıktadır: yarıçap r.',
    },
    {
      k: 'explain',
      text: '**Kiriş**, çember üzerindeki iki noktayı birleştirir. Merkezden geçen kirişe **çap** denir. **Yay**, çemberin iki nokta arasındaki parçasıdır.\n\nÇap, iki yarıçaptır: $d = 2r$. Çap en uzun kiriştir.',
      viz: { t: 'geo', pts: { O: [0, 0], A: [-3, 0], B: [3, 0], C: [-1.8, 2.4], D: [2.4, 1.8] }, circles: [{ c: 'O', r: 3 }], segs: [{ s: 'AB', label: 'çap' }, { s: 'CD', label: 'kiriş' }], noName: ['O'], arcs: [{ c: 'O', from: 'D', to: 'C', tone: 'warn', label: 'yay' }] },
      rule: 'Çap = 2 × yarıçap. Çap, en uzun kiriştir.',
    },
    {
      k: 'quiz',
      text: 'Çapı 14 cm olan çemberin yarıçapı kaç cm?',
      viz: { t: 'geo', pts: { O: [0, 0], A: [-3, 0], B: [3, 0], C: [1.5, 2.598] }, circles: [{ c: 'O', r: 3 }], segs: [{ s: 'AB', label: '14 cm' }, { s: 'OC', label: '?' }], noName: ['O', 'A', 'B', 'C'] },
      options: ['$28$', '$14$', '$7$', '$12$'],
      answer: 2,
      why: 'Çap iki yarıçaptır. Yarıçap, çapın yarısıdır: $14 \\div 2 = 7$. $28$ çapı ikiye katlamaktır.',
    },
    {
      k: 'explain',
      text: 'Bir tencere kapağının çevresine ip sar, ipi cetvelle ölç. Sonra çapını ölç. **Çevreyi çapa böl.**\n\nHangi çemberi seçersen seç, sonuç hep aynıdır: yaklaşık $3,14$. Bu sayıya **pi** denir ve $\\pi$ yazılır.',
      viz: {
        t: 'dyn',
        param: { label: 'Çap', min: 2, max: 6, step: 0.5, value: 4, unit: ' cm' },
        view: (d) => {
          const y = -1.2;
          return {
            t: 'geo',
            pts: { O: [d / 2, d / 2], F: [0, d / 2], G: [d, d / 2], D0: [0, y], D1: [d, y], D2: [2 * d, y], D3: [3 * d, y], E: [Math.round(Math.PI * d * 1000) / 1000, y], Z: [19, 6] },
            circles: [{ c: 'O', r: d / 2 }],
            segs: [{ s: 'FG', tone: 'acc' }, { s: 'D0D1', tone: 'acc', label: 'd' }, { s: 'D1D2', tone: 'info', label: 'd' }, { s: 'D2D3', tone: 'acc', label: 'd' }, { s: 'D3E', tone: 'warn' }],
            hide: ['O', 'F', 'G', 'D0', 'D1', 'D2', 'D3', 'E', 'Z'],
          };
        },
        caption: (d) => `Altta çember açılıp düzleştirildi. Çap $${tex(d)}$ cm, çevre $\\approx ${tex(Math.round(3.14 * d * 100) / 100)}$ cm: 3 çap ve biraz. Çevre ÷ çap $\\approx 3{,}14$.`,
        play: true,
      },
      rule: 'Çevre ÷ çap = π ≈ 3,14 (her çemberde aynı sayı).',
    },
    {
      k: 'explain',
      text: 'Çevre ÷ çap $= \\pi$ ise çevre $= \\pi \\cdot$ çap olur. Çap $2r$ olduğundan:\n\n$$\\text{Çevre} = \\pi d = 2\\pi r$$\n\nSınavda $\\pi$ için genelde $3$ veya $3,14$ verilir. Verilmezse sonucu $\\pi$ ile bırak: $12\\pi$.',
      viz: {
        t: 'geo',
        pts: { O: [1, 1], F: [0, 1], G: [2, 1], K: [0, -0.5], L: [6.283, -0.5] },
        circles: [{ c: 'O', r: 1 }],
        segs: [{ s: 'FG', tone: 'info', label: 'd = 2r' }, { s: 'KL', tone: 'acc', label: 'çevre = πd = 2πr' }],
        hide: ['O', 'F', 'G', 'K', 'L'],
        note: 'Çember açılınca boyu, çapın π katıdır.',
      },
      rule: 'Çemberin çevresi Ç = πd = 2πr.',
    },
    {
      k: 'example',
      text: 'Yarıçapı 10 cm olan çemberin çevresi kaç cm? ($\\pi = 3,14$)',
      viz: { t: 'geo', pts: { O: [0, 0], A: [3, 0] }, circles: [{ c: 'O', r: 3 }], segs: [{ s: 'OA', label: '10 cm' }] },
      lines: ['Çevre formülü: $2\\pi r$', 'Değerleri yerine koy: $2 \\cdot 3,14 \\cdot 10$', 'Önce $2 \\cdot 10 = 20$ hesapla.', '$3,14 \\cdot 20 = 62,8$', 'Çevre: $62,8$ cm'],
    },
    {
      k: 'input',
      text: 'Yarıçapı 5 cm olan çemberin çevresi kaç cm? ($\\pi = 3$ al.)',
      viz: { t: 'geo', pts: { O: [0, 0], A: [3, 0] }, circles: [{ c: 'O', r: 3 }], segs: [{ s: 'OA', label: '5 cm' }] },
      answer: 30,
      unit: 'cm',
      hints: ['Formül: $2\\pi r$.', '$2 \\cdot 3 \\cdot 5$ işlemini yap.'],
      solution: '$2 \\cdot 3 \\cdot 5 = 30$ cm.',
    },
    {
      k: 'explain',
      text: 'Merkezden çıkan iki yarıçap bir açı yapar: **merkez açı**. Bu açının gördüğü yay, çemberin $\\frac{\\theta}{360}$ kadarıdır.\n\nYay uzunluğu, çevrenin o kadarıdır: $\\frac{\\theta}{360} \\cdot 2\\pi r$.',
      viz: {
        t: 'dyn',
        param: { label: 'Merkez açı', min: 30, max: 330, step: 30, value: 90, unit: '°' },
        view: (v) => sectorViz(v, 'r', `${v}°`),
        caption: (v) => `Yay, çemberin $${fr(v, 360)}$ kadarıdır.`,
        play: true,
      },
      rule: 'Yay uzunluğu = θ/360 × 2πr (θ: merkez açı, derece).',
    },
    {
      k: 'quiz',
      text: 'Yarıçapı 6 cm olan çemberde merkez açısı $90^\\circ$ olan yayın uzunluğu kaç cm? ($\\pi = 3$)',
      viz: sectorViz(90, '6 cm', '90°'),
      options: ['$36$', '$9$', '$18$', '$4,5$'],
      answer: 1,
      why: 'Çevre $2 \\cdot 3 \\cdot 6 = 36$. $90^\\circ$, tam dönüşün $\\frac{1}{4}$ kadarıdır: $36 \\div 4 = 9$. $36$ tüm çevredir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 250 dolayı',
      who: 'Arşimet',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], P1: [3, 0], P2: [1.5, 2.598], P3: [-1.5, 2.598], P4: [-3, 0], P5: [-1.5, -2.598], P6: [1.5, -2.598], Q1: [3, 1.732], Q2: [0, 3.464], Q3: [-3, 1.732], Q4: [-3, -1.732], Q5: [0, -3.464], Q6: [3, -1.732] },
        circles: [{ c: 'O', r: 3, tone: 'warn' }],
        polys: [{ p: 'P1P2P3P4P5P6', fill: 'acc' }, { p: 'Q1Q2Q3Q4Q5Q6', tone: 'info', dash: true }],
        hide: ['O', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6'],
        note: 'İç altıgenin çevresi 3 çap, dıştakinin ≈ 3,46 çap. π arada.',
      },
      text: 'Arşimet çemberin içine ve dışına 96 kenarlı çokgenler çizdi. Çevrelerini hesaplayıp $\\frac{223}{71} < \\pi < \\frac{22}{7}$ buldu.\n\n$\\pi$ harfini ilk kullanan William Jones\'tur (1706). Harf, Yunanca "çevre" sözünün baş harfidir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Tekerlek, boru, saat kadranı, uydu yörüngesi: yuvarlak her şeyin hesabında $\\pi$ vardır.\n\nHız göstergesi, tekerleğin kaç tur attığını sayar. Yol $=$ tur sayısı $\\times$ çevre.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Çap $= 2r$.\n- Çevre $= \\pi d = 2\\pi r$.\n- Yay uzunluğu $= \\frac{\\theta}{360} \\cdot 2\\pi r$.\n\nKarıştırma: **çevre** uzunluktur (cm), **alan** yüzeydir (cm²). Alan formülünü sonraki derste göreceksin.',
    },
  ],
  gens: [
    // circumference
    (r, lv) => {
      if (lv === 1) {
        const rr = r.int(2, 10);
        return numQ({
          text: `Yarıçapı $${rr}$ cm olan çemberin çevresi kaç cm? ($\\pi = 3$)`,
          viz: { t: 'geo', pts: { O: [0, 0], A: [3, 0] }, circles: [{ c: 'O', r: 3 }], segs: [{ s: 'OA', label: `${rr} cm` }] },
          ans: 6 * rr,
          unit: 'cm',
          wrong: [3 * rr, 3 * rr * rr, 3 * 4 * rr, 2 * rr + 3],
          sol: ['Çevre $= 2\\pi r$', `$2 \\cdot 3 \\cdot ${rr} = ${6 * rr}$ cm`],
        });
      }
      if (lv === 2) {
        const d = r.pick([5, 10, 20, 25, 50]);
        const c = Math.round(3.14 * d * 100) / 100;
        return numQ({
          text: `Çapı $${d}$ cm olan çemberin çevresi kaç cm? ($\\pi = 3,14$)`,
          ans: c,
          unit: 'cm',
          wrong: [Math.round(3.14 * d * 50) / 100, Math.round(6.28 * d * 100) / 100, Math.round(3.14 * d * d * 100) / 100, d * 2],
          sol: ['Çap verilmiş: çevre $= \\pi d$', `$3,14 \\cdot ${d} = ${tex(c)}$ cm`],
        });
      }
      const rr = r.pick([5, 10, 15, 20, 25, 50]);
      const c = Math.round(6.28 * rr * 100) / 100;
      return numQ({
        text: `Çevresi $${tex(c)}$ cm olan çemberin yarıçapı kaç cm? ($\\pi = 3,14$)`,
        ans: rr,
        unit: 'cm',
        wrong: [2 * rr, rr / 2, rr + 10, 4 * rr],
        sol: [`$2\\pi r = ${tex(c)}$, yani $6,28 \\cdot r = ${tex(c)}$`, `$r = ${tex(c)} \\div 6,28 = ${rr}$ cm`, `Kontrol: çap $${2 * rr}$ cm değil, yarıçap $${rr}$ cm sorulmuş.`],
      });
    },
    // wheel: distance and turns
    (r, lv) => {
      const nm = r.pick(['bisiklet', 'araba', 'el arabası', 'oyuncak araba']);
      if (lv === 1) {
        const d = r.pick([10, 20, 30, 40, 50]);
        const n = r.int(2, 5);
        return numQ({
          text: `Çapı $${d}$ cm olan bir ${nm} tekerleği $${n}$ tam tur atıyor. Kaç cm yol alır? ($\\pi = 3$)`,
          ans: 3 * d * n,
          unit: 'cm',
          wrong: [3 * d, d * n, 6 * d * n, 3 * d + n],
          sol: [`Bir tur: çevre $= \\pi d = 3 \\cdot ${d} = ${3 * d}$ cm`, `$${n}$ tur: $${3 * d} \\cdot ${n} = ${3 * d * n}$ cm`],
        });
      }
      if (lv === 2) {
        const rr = r.pick([10, 20, 25, 30, 50]);
        const n = r.pick([10, 20, 50, 100]);
        const c = Math.round(6.28 * rr * 100) / 100;
        const ans = Math.round(c * n * 100) / 100;
        return numQ({
          text: `Yarıçapı $${rr}$ cm olan tekerlek $${n}$ tur atıyor. Kaç cm yol alır? ($\\pi = 3,14$)`,
          ans,
          unit: 'cm',
          wrong: [Math.round(c * n * 50) / 100, Math.round(c * n * 2 * 100) / 100, Math.round(c * 100) / 100, Math.round(3.14 * rr * rr * n * 100) / 100],
          sol: [`Çevre $= 2\\pi r = 2 \\cdot 3,14 \\cdot ${rr} = ${tex(c)}$ cm`, `$${n}$ tur: $${tex(c)} \\cdot ${n} = ${tex(ans)}$ cm`],
        });
      }
      const d = r.pick([20, 30, 40, 50, 60]);
      const n = r.int(4, 20);
      const yol = 3 * d * n;
      return numQ({
        text: `Çapı $${d}$ cm olan tekerlek ${yol} cm yol almak için kaç tam tur atmalıdır? ($\\pi = 3$)`,
        ans: n,
        wrong: [yol / d, yol / (6 * d), n * 2, n + 3],
        sol: [`Bir turun yolu: $\\pi d = 3 \\cdot ${d} = ${3 * d}$ cm`, `Tur sayısı: $${yol} \\div ${3 * d} = ${n}$`],
      });
    },
    // arc length
    (r, lv) => {
      if (lv === 1) {
        const rr = r.pick([2, 4, 6, 8, 10]);
        const th = r.pick([60, 90]);
        const L = (th / 360) * 6 * rr;
        return numQ({
          text: `Yarıçapı $${rr}$ cm olan çemberde merkez açısı $${th}^\\circ$ olan yayın uzunluğu kaç cm? ($\\pi = 3$)`,
          viz: sectorViz(th, `${rr} cm`, `${th}°`),
          ans: L,
          unit: 'cm',
          wrong: [6 * rr, 2 * L, L / 2, 3 * rr * rr],
          sol: [`Tüm çevre: $2 \\cdot 3 \\cdot ${rr} = ${6 * rr}$ cm`, `$${th}^\\circ$, tam dönüşün $\\frac{${th}}{360}$ kadarıdır.`, `$${6 * rr} \\cdot \\frac{${th}}{360} = ${tex(L)}$ cm`],
        });
      }
      if (lv === 2) {
        const rr = 12 * r.int(1, 4);
        const th = r.pick([30, 45, 60, 120, 150, 270]);
        const L = (th * rr) / 60;
        return numQ({
          text: `Yarıçapı $${rr}$ cm olan çemberde $${th}^\\circ$ lik merkez açının gördüğü yayın uzunluğu kaç cm? ($\\pi = 3$)`,
          viz: sectorViz(th, `${rr} cm`, `${th}°`),
          ans: L,
          unit: 'cm',
          wrong: [L / 2, 2 * L, 6 * rr, (th * rr) / 360],
          sol: [`Çevre $= 2 \\cdot 3 \\cdot ${rr} = ${6 * rr}$ cm`, `Yay $= ${6 * rr} \\cdot \\frac{${th}}{360}$`, `$= ${tex(L)}$ cm`],
        });
      }
      const rr = 12 * r.int(1, 4);
      const th = r.pick([30, 45, 60, 90, 120, 150, 270]);
      const L = (th * rr) / 60;
      return numQ({
        text: `Yarıçapı $${rr}$ cm olan çemberde bir yayın uzunluğu $${L}$ cm. Yayın merkez açısı kaç derecedir? ($\\pi = 3$)`,
        ans: th,
        unit: '°',
        wrong: [th / 2, th * 2, 360 - th, (L * 360) / rr],
        sol: [`Çevre $= 2 \\cdot 3 \\cdot ${rr} = ${6 * rr}$ cm`, `Yay çevrenin $\\frac{\\theta}{360}$ kadarı: $\\frac{\\theta}{360} = \\frac{${L}}{${6 * rr}}$`, `$\\theta = 360 \\cdot ${L} \\div ${6 * rr} = ${th}^\\circ$`],
      });
    },
  ],
};

/** a circle cut into n slices (n even), laid side by side: up and down triangles */
function slicesViz(n: number): Geo {
  const r = 3;
  const b = (2 * Math.PI * r) / n;
  const pts: Record<string, [number, number]> = {};
  const polys: { p: string; fill: 'acc' | 'info' }[] = [];
  for (let i = 0; i < n; i++) {
    const x = (i * b) / 2;
    const up = i % 2 === 0;
    pts[`A${i}`] = [x, up ? 0 : r];
    pts[`B${i}`] = [x + b, up ? 0 : r];
    pts[`C${i}`] = [x + b / 2, up ? r : 0];
    polys.push({ p: `A${i}B${i}C${i}`, fill: up ? 'acc' : 'info' });
  }
  return { t: 'geo', pts, polys, hide: Object.keys(pts) };
}

/** two circles with the same centre: R is the outer radius, r the inner one */
function ringViz(R: number, r: number, lR: string, lr: string): Geo {
  return {
    t: 'geo',
    pts: { O: [0, 0], A: [(4 * r) / R, 0], B: [0, 4] },
    circles: [{ c: 'O', r: 4 }, { c: 'O', r: (4 * r) / R, dash: true }],
    segs: [{ s: 'OA', label: lr }, { s: 'OB', label: lR }],
    hide: ['A', 'B'],
  };
}

// ---------------------------------------------------------------- Dairenin alanı
const daireAlan: Lesson = {
  id: 'ort-daire-alan',
  goal: 'Dairenin, daire diliminin ve halkanın alanını πr² formülünden hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Yuvarlak bir masaya örtü alacaksın. Kumaşı alanıyla ölçülür. Ama daireyi kare karelere bölemezsin: kenarlar eğri.\n\n**Daire**, çemberin içindeki yüzeydir. Alanını dikdörtgene çevirerek bulacağız.',
      viz: { t: 'geo', pts: { O: [0, 0], A: [3, 0] }, circles: [{ c: 'O', r: 3, fill: 'acc' }], segs: [{ s: 'OA', label: 'r' }] },
    },
    {
      k: 'explain',
      text: 'Daireyi pizza gibi eş dilimlere böl. Dilimleri bir yukarı, bir aşağı bakacak biçimde yan yana diz.\n\nDilim sayısını artır. Dilimler inceldikçe dizi bir dikdörtgene benzer.',
      viz: {
        t: 'dyn',
        param: { label: 'Dilim sayısı', min: 4, max: 40, step: 4, value: 8 },
        view: (n) => slicesViz(n),
        caption: (n) => `Daire $${n}$ eş dilime bölündü. Dilim sayısı arttıkça dizilen şekil dikdörtgene yaklaşır.`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Dikdörtgenin boyu, çevrenin **yarısıdır**: $\\frac{2\\pi r}{2} = \\pi r$. Eni, yarıçaptır: $r$.\n\nDikdörtgenin alanı: $\\pi r \\cdot r = \\pi r^2$. Alan değişmedi, yalnız dizildi.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [6.28, 0], C: [6.28, 2], D: [0, 2] }, polys: [{ p: 'ABCD', fill: 'acc' }], segs: [{ s: 'AB', label: 'πr' }, { s: 'AD', label: 'r' }], note: 'Şekil ölçeklidir: πr, r nin yaklaşık 3,14 katıdır.' },
      rule: 'Dairenin alanı = πr².',
    },
    {
      k: 'quiz',
      text: 'Yarıçapı 4 cm olan dairenin alanı kaç cm²? ($\\pi = 3$)',
      viz: { t: 'geo', pts: { O: [0, 0], A: [3, 0] }, circles: [{ c: 'O', r: 3, fill: 'acc' }], segs: [{ s: 'OA', label: '4 cm' }] },
      options: ['$24$', '$48$', '$144$', '$96$'],
      answer: 1,
      why: '$\\pi r^2 = 3 \\cdot 4^2 = 3 \\cdot 16 = 48$. $24$ çevredir ($2\\pi r$). $144$, $(\\pi r)^2$ hesabıdır: önce üssü al, sonra $\\pi$ ile çarp.',
    },
    {
      k: 'example',
      text: 'Çapı 20 cm olan dairenin alanı kaç cm²? ($\\pi = 3,14$)',
      viz: { t: 'geo', pts: { A: [-3, 0], B: [3, 0], O: [0, 0] }, circles: [{ c: 'O', r: 3 }], segs: [{ s: 'AB', label: '20 cm' }] },
      lines: ['Formül yarıçapla çalışır. Çap verildi.', 'Yarıçap: $20 \\div 2 = 10$ cm', 'Alan: $\\pi r^2 = 3,14 \\cdot 10^2$', '$10^2 = 100$', '$3,14 \\cdot 100 = 314$ cm²'],
    },
    {
      k: 'input',
      text: 'Yarıçapı 6 cm olan dairenin alanı kaç cm²? ($\\pi = 3$ al.)',
      viz: { t: 'geo', pts: { O: [0, 0], A: [3, 0] }, circles: [{ c: 'O', r: 3, fill: 'acc' }], segs: [{ s: 'OA', label: '6 cm' }] },
      answer: 108,
      unit: 'cm²',
      hints: ['Formül: $\\pi r^2$.', '$6^2 = 36$. Sonra $\\pi$ ile çarp.'],
      solution: '$3 \\cdot 6^2 = 3 \\cdot 36 = 108$ cm².',
    },
    {
      k: 'explain',
      text: '**Daire dilimi**, iki yarıçap ile bir yayın sınırladığı parçadır. Merkez açısı $\\theta$ ise dilim, dairenin $\\frac{\\theta}{360}$ kadarıdır.\n\nAlanı da dairenin alanının o kadarıdır.',
      viz: {
        t: 'dyn',
        param: { label: 'Merkez açı', min: 30, max: 330, step: 30, value: 60, unit: '°' },
        view: (v) => sectorViz(v, 'r', `${v}°`, true),
        caption: (v) => `Dilim, dairenin $${fr(v, 360)}$ kadarı. Alanı: $${fr(v, 360)} \\cdot \\pi r^2$.`,
        play: true,
      },
      rule: 'Daire diliminin alanı = θ/360 × πr².',
    },
    {
      k: 'example',
      text: 'Yarıçapı 6 cm, merkez açısı $60^\\circ$ olan daire diliminin alanı kaç cm²? ($\\pi = 3$)',
      viz: sectorViz(60, '6 cm', '60°', true),
      lines: ['Tüm dairenin alanı: $3 \\cdot 6^2 = 108$ cm²', '$60^\\circ$, tam dönüşün $\\frac{60}{360} = \\frac{1}{6}$ kadarı', 'Dilim: $108 \\div 6 = 18$ cm²'],
    },
    {
      k: 'explain',
      text: '**Halka**, aynı merkezli iki çemberin arasında kalan yüzeydir. Büyük daireden küçük daireyi çıkar.\n\nBüyük yarıçap $R$, küçük yarıçap $r$ olsun. Alan: $\\pi R^2 - \\pi r^2 = \\pi(R^2 - r^2)$.',
      viz: {
        t: 'dyn',
        param: { label: 'İç yarıçap $r$', min: 1, max: 3.5, step: 0.5, value: 2 },
        view: (r) => ({ ...ringViz(4, r, 'R', 'r'), circles: [{ c: 'O', r: 4, fill: 'acc' }, { c: 'O', r, dash: true, fill: 'info' }] }),
        caption: (r) => `$R = 4$, $r = ${tex(r)}$: alan $\\pi(16 - ${tex(r * r)}) = ${tex(16 - r * r)}\\pi$. Mavi iç daire çıkarılır; o büyüdükçe halka incelir.`,
      },
      rule: 'Halkanın alanı = πR² − πr² = π(R² − r²).',
    },
    {
      k: 'quiz',
      text: 'Dış yarıçapı 5 cm, iç yarıçapı 3 cm olan halkanın alanı kaç cm²? ($\\pi = 3$)',
      viz: ringViz(5, 3, '5 cm', '3 cm'),
      options: ['$12$', '$48$', '$75$', '$24$'],
      answer: 1,
      why: '$3(5^2 - 3^2) = 3(25 - 9) = 3 \\cdot 16 = 48$. $12$, yarıçap farkını karelemektir: $3 \\cdot (5-3)^2$. Önce kareleri al, sonra çıkar.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 250 dolayı',
      who: 'Arşimet',
      viz: {
        t: 'geo',
        pts: { O: [0, 2], K: [2, 2], A: [3, 0], B: [15.566, 0], C: [3, 2] },
        circles: [{ c: 'O', r: 2, fill: 'acc' }],
        polys: [{ p: 'ABC', fill: 'acc' }],
        segs: [{ s: 'OK', label: 'r' }, { s: 'AB', label: '2πr' }, { s: 'AC', label: 'r' }],
        rights: ['BAC'],
        hide: ['O', 'K', 'A', 'B', 'C'],
        note: 'İkisinin alanı eşit: 2πr · r ÷ 2 = πr².',
      },
      text: 'Arşimet, dairenin alanını bir üçgenle karşılaştırdı: taban çevre, yükseklik yarıçap olan dik üçgen. Alanları eşittir: $\\frac{2\\pi r \\cdot r}{2} = \\pi r^2$.\n\nDaireyi dilimleyip yeniden dizme fikri, integralin atasıdır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Pizza boyu seçerken alan yarıçapın **karesiyle** büyür: yarıçapı iki katı olan pizza dört kat alan verir.\n\nCD, boru kesiti, saat camı ve çim sulama başlığının suladığı alan da daire alanıyla hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Daire: $\\pi r^2$\n- Dilim: $\\frac{\\theta}{360} \\cdot \\pi r^2$\n- Halka: $\\pi(R^2 - r^2)$\n\nKarıştırma: **çevre** $2\\pi r$ (uzunluk), **alan** $\\pi r^2$ (yüzey). Çap verilince önce yarıçapı bul.',
    },
  ],
  gens: [
    // area of a circle
    (r, lv) => {
      if (lv === 1) {
        const rr = r.int(2, 10);
        return numQ({
          text: `Yarıçapı $${rr}$ cm olan dairenin alanı kaç cm²? ($\\pi = 3$)`,
          viz: { t: 'geo', pts: { O: [0, 0], A: [3, 0] }, circles: [{ c: 'O', r: 3 }], segs: [{ s: 'OA', label: `${rr} cm` }] },
          ans: 3 * rr * rr,
          unit: 'cm²',
          wrong: [6 * rr, 9 * rr * rr, 3 * rr, 6 * rr * rr],
          sol: ['Alan $= \\pi r^2$', `$3 \\cdot ${rr}^2 = 3 \\cdot ${rr * rr} = ${3 * rr * rr}$ cm²`],
        });
      }
      if (lv === 2) {
        const d = r.pick([10, 20, 30, 40, 60]);
        const rr = d / 2;
        const A = Math.round(3.14 * rr * rr * 100) / 100;
        return numQ({
          text: `Çapı $${d}$ cm olan dairenin alanı kaç cm²? ($\\pi = 3,14$)`,
          ans: A,
          unit: 'cm²',
          wrong: [Math.round(3.14 * d * d * 100) / 100, Math.round(3.14 * d * 100) / 100, Math.round(3.14 * rr * 100) / 100, Math.round(A * 2 * 100) / 100],
          sol: [`Yarıçap: $${d} \\div 2 = ${rr}$ cm`, `Alan $= 3,14 \\cdot ${rr}^2 = 3,14 \\cdot ${rr * rr}$`, `$= ${tex(A)}$ cm²`],
        });
      }
      const rr = r.int(2, 12);
      return numQ({
        text: `Çevresi $${6 * rr}$ cm olan dairenin alanı kaç cm²? ($\\pi = 3$)`,
        ans: 3 * rr * rr,
        unit: 'cm²',
        wrong: [12 * rr * rr, 3 * rr, 6 * rr * rr, 3 * 6 * rr * 6 * rr],
        sol: [`Çevre $= 2\\pi r = 6r = ${6 * rr}$, yani $r = ${rr}$ cm`, `Alan $= 3 \\cdot ${rr}^2 = ${3 * rr * rr}$ cm²`],
      });
    },
    // sector
    (r, lv) => {
      if (lv === 1) {
        const rr = r.pick([2, 4, 6, 8, 10]);
        const th = r.pick([90, 180]);
        const A = (th / 360) * 3 * rr * rr;
        return numQ({
          text: `Yarıçapı $${rr}$ cm, merkez açısı $${th}^\\circ$ olan daire diliminin alanı kaç cm²? ($\\pi = 3$)`,
          viz: sectorViz(th, `${rr} cm`, `${th}°`),
          ans: A,
          unit: 'cm²',
          wrong: [3 * rr * rr, 2 * A, (th / 360) * 6 * rr, A / 2],
          sol: [`Daire: $3 \\cdot ${rr}^2 = ${3 * rr * rr}$ cm²`, `Dilim: $\\frac{${th}}{360}$ kadarı`, `$${3 * rr * rr} \\cdot \\frac{${th}}{360} = ${tex(A)}$ cm²`],
        });
      }
      if (lv === 2) {
        const th = r.pick([30, 45, 60, 120, 270]);
        const rs = [2, 3, 4, 5, 6, 8, 10, 12].filter((x) => (x * x * th) % 120 === 0);
        const rr = r.pick(rs);
        const A = (th * rr * rr) / 120;
        return numQ({
          text: `Yarıçapı $${rr}$ cm olan bir dairede $${th}^\\circ$ lik merkez açıya ait daire diliminin alanı kaç cm²? ($\\pi = 3$)`,
          viz: sectorViz(th, `${rr} cm`, `${th}°`),
          ans: A,
          unit: 'cm²',
          wrong: [(th * 6 * rr) / 360, 2 * A, A / 2, 3 * rr * rr],
          sol: [`Daire: $3 \\cdot ${rr}^2 = ${3 * rr * rr}$ cm²`, `Dilim: $\\frac{${th}}{360}$ kadarı`, `$${3 * rr * rr} \\cdot \\frac{${th}}{360} = ${tex(A)}$ cm²`],
        });
      }
      const cand: [number, number][] = [];
      for (const th of [30, 45, 60, 90, 120, 180, 270]) for (const rr of [2, 4, 6, 8, 10, 12]) if ((th * rr * rr) % 120 === 0) cand.push([th, rr]);
      const [th, rr] = r.pick(cand);
      const A = (th * rr * rr) / 120;
      return numQ({
        text: `Yarıçapı $${rr}$ cm olan bir daire diliminin alanı $${tex(A)}$ cm². Dilimin merkez açısı kaç derecedir? ($\\pi = 3$)`,
        ans: th,
        unit: '°',
        wrong: [th / 2, 2 * th, 360 - th, (A * 360) / (rr * rr)],
        sol: [`Dairenin alanı: $3 \\cdot ${rr}^2 = ${3 * rr * rr}$ cm²`, `Dilim oranı: $\\frac{${tex(A)}}{${3 * rr * rr}}$ ve $\\frac{\\theta}{360}$ eşittir.`, `$\\theta = 360 \\cdot ${tex(A)} \\div ${3 * rr * rr} = ${th}^\\circ$`],
      });
    },
    // ring
    (r, lv) => {
      if (lv === 1) {
        const sm = r.int(2, 6);
        const big = sm + r.int(1, 4);
        const A = 3 * (big * big - sm * sm);
        return numQ({
          text: `Dış yarıçapı $${big}$ cm, iç yarıçapı $${sm}$ cm olan halkanın alanı kaç cm²? ($\\pi = 3$)`,
          viz: ringViz(big, sm, `${big} cm`, `${sm} cm`),
          ans: A,
          unit: 'cm²',
          wrong: [3 * (big - sm) * (big - sm), 3 * big * big, 3 * (big + sm), 3 * (big * big + sm * sm)],
          sol: [`Büyük daire: $3 \\cdot ${big}^2 = ${3 * big * big}$ cm²`, `Küçük daire: $3 \\cdot ${sm}^2 = ${3 * sm * sm}$ cm²`, `Fark: $${3 * big * big} - ${3 * sm * sm} = ${A}$ cm²`],
        });
      }
      if (lv === 2) {
        const w = r.int(1, 3);
        const big = r.int(w + 2, 9);
        const sm = big - w;
        const A = 3 * (big * big - sm * sm);
        return numQ({
          text: `Dış yarıçapı $${big}$ cm olan bir halkanın kalınlığı $${w}$ cm. Halkanın alanı kaç cm²? ($\\pi = 3$)`,
          viz: ringViz(big, sm, `${big} cm`, '?'),
          ans: A,
          unit: 'cm²',
          wrong: [3 * w * w, 3 * big * big, 3 * (big * big - w * w), 3 * (big + w) * (big + w) - 3 * big * big],
          sol: [`İç yarıçap: $${big} - ${w} = ${sm}$ cm`, `Alan $= 3(${big}^2 - ${sm}^2) = 3(${big * big} - ${sm * sm})$`, `$= 3 \\cdot ${big * big - sm * sm} = ${A}$ cm²`],
        });
      }
      const sm = r.int(2, 7);
      const big = sm + r.int(1, 4);
      const A = 3 * (big * big - sm * sm);
      return numQ({
        text: `Dış yarıçapı $${big}$ cm olan bir halkanın alanı $${A}$ cm². Halkanın iç yarıçapı kaç cm? ($\\pi = 3$)`,
        viz: ringViz(big, sm, `${big} cm`, '?'),
        ans: sm,
        unit: 'cm',
        wrong: [big - sm, A / 3 - big, big * big - sm * sm, sm + 1],
        sol: [`$3(${big}^2 - r^2) = ${A}$`, `$${big * big} - r^2 = ${A / 3}$, yani $r^2 = ${sm * sm}$`, `$r = ${sm}$ cm`],
      });
    },
  ],
};

/** right triangle with legs a (bottom) and b (left), right angle at A */
function rightViz(a: number, b: number, la: string, lb: string, lc: string): Geo {
  return { t: 'geo', pts: { A: [0, 0], B: [a, 0], C: [0, b] }, polys: ['ABC'], segs: [{ s: 'AB', label: la }, { s: 'AC', label: lb }, { s: 'BC', label: lc }], rights: ['BAC'] };
}

/** the distance between two points with a right triangle under it */
function distViz(x1: number, y1: number, x2: number, y2: number, la: string, lb: string, lc: string): Geo {
  return {
    t: 'geo',
    pts: { A: [x1, y1], B: [x2, y2], C: [x2, y1] },
    polys: ['ABC'],
    segs: [{ s: 'AC', label: la }, { s: 'CB', label: lb }, { s: 'AB', label: lc }],
    rights: ['ACB'],
    axes: true,
  };
}

// ---------------------------------------------------------------- Pisagor teoremi
const pisagor: Lesson = {
  id: 'ort-pisagor',
  goal: 'Dik üçgenin bilinmeyen kenarını Pisagor teoremiyle bulabilir, iki nokta arasındaki uzaklığı hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir merdiveni duvara dayıyorsun. Duvarın dibine 3 m uzaklıkta, üst ucu yerden 4 m yüksekte. Merdiven kaç metre?\n\nUzunluğu ölçmeden hesaplayabilirsin. Duvar ile zemin dik açı yapar: ortada bir **dik üçgen** var.',
      viz: rightViz(3, 4, '3 m', '4 m', '?'),
    },
    {
      k: 'explain',
      text: 'Dik üçgende dik açının karşısındaki kenara **hipotenüs** denir. Hipotenüs hep en uzun kenardır.\n\nDik açıyı oluşturan iki kenara **dik kenar** denir. Hipotenüse $c$, dik kenarlara $a$ ve $b$ diyelim.',
      viz: {
        t: 'dyn',
        param: { label: 'Dik kenar $b$', min: 1, max: 6, step: 0.5, value: 3 },
        view: (b) => {
          const c = Math.sqrt(16 + b * b);
          const cr = Math.round(c * 100) / 100;
          const lc = cr === c ? `c = ${tr(c)}` : `c ≈ ${tr(cr)}`;
          return rightViz(4, b, 'a = 4', `b = ${tr(b)}`, lc);
        },
        caption: (b) => `$b = ${tex(b)}$ iken $c ${Math.round(Math.sqrt(16 + b * b) * 100) / 100 === Math.sqrt(16 + b * b) ? '=' : '\\approx'} ${tex(Math.round(Math.sqrt(16 + b * b) * 100) / 100)}$. Hipotenüs $c$, hem $a$'dan hem $b$'den uzun.`,
        play: true,
      },
      rule: 'Dik açının karşısındaki en uzun kenar hipotenüstür; diğer ikisi dik kenardır.',
    },
    {
      k: 'explain',
      text: 'Üçgenin her kenarına bir kare çiz. Kare alanları: $3^2 = 9$, $4^2 = 16$, $5^2 = 25$.\n\n$9 + 16 = 25$. İki küçük karenin alanı toplamı, büyük kareye eşit. Bu her dik üçgende doğrudur: $5, 12, 13$ için $25 + 144 = 169$.',
      viz: {
        t: 'dyn',
        param: { label: 'Dik kenar $a$', min: 1, max: 8, step: 1, value: 4 },
        view: (a) => ({
          t: 'geo',
          pts: { A: [0, 0], B: [a, 0], C: [0, 3], D: [-3, 3], E: [-3, 0], F: [a, -a], G: [0, -a], H: [3, 3 + a], I: [a + 3, a] },
          polys: ['ABC', { p: 'ACDE', fill: 'ok' }, { p: 'ABFG', fill: 'info' }, { p: 'BCHI', fill: 'acc' }],
          texts: [{ at: [-1.5, 1.5], s: '9' }, { at: [a / 2, -a / 2], s: `${a * a}` }, { at: [(a + 3) / 2, (a + 3) / 2], s: `${a * a + 9}` }],
          hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
        }),
        caption: (a) => `$b = 3$, $a = ${a}$: $${a * a} + 9 = ${a * a + 9}$. İki küçük karenin toplamı büyük kareye eşit.`,
        play: true,
      },
      rule: 'Dik üçgende a² + b² = c² (c: hipotenüs).',
    },
    {
      k: 'quiz',
      text: 'Dik kenarları 5 cm ve 12 cm olan dik üçgenin hipotenüsü kaç cm?',
      viz: rightViz(5, 12, '5 cm', '12 cm', '?'),
      options: ['$17$', '$169$', '$7$', '$13$'],
      answer: 3,
      why: '$5^2 + 12^2 = 25 + 144 = 169$. Hipotenüs, karesi $169$ olan sayıdır: $13$. $169$ karedir, uzunluk değil. $17$ yalnız toplamaktır.',
    },
    {
      k: 'example',
      text: 'Hipotenüsü 13 cm, bir dik kenarı 5 cm olan dik üçgenin diğer dik kenarı kaç cm?',
      viz: rightViz(5, 12, '5 cm', 'b', '13 cm'),
      lines: ['$a^2 + b^2 = c^2$ yazılır: $5^2 + b^2 = 13^2$', 'Kareleri hesapla: $25 + b^2 = 169$', '$25$\'i karşıya at: $b^2 = 169 - 25 = 144$', 'Karesi $144$ olan sayı $12$\'dir.', '$b = 12$ cm'],
    },
    {
      k: 'input',
      text: 'Dik kenarları 9 cm ve 12 cm olan dik üçgenin hipotenüsü kaç cm?',
      viz: rightViz(9, 12, '9 cm', '12 cm', '?'),
      answer: 15,
      unit: 'cm',
      hints: ['$9^2 + 12^2$ hesapla.', '$81 + 144 = 225$. Karesi $225$ olan sayı kaç?'],
      solution: '$9^2 + 12^2 = 81 + 144 = 225$. $15^2 = 225$ olduğundan hipotenüs $15$ cm.',
    },
    {
      k: 'explain',
      text: 'Bazı dik üçgenlerin üç kenarı da tam sayıdır. Bunlara **Pisagor üçlüsü** denir.\n\nKenarların hepsini aynı sayıyla çarparsan karelerin hepsi o sayının karesiyle çarpılır. Eşitlik bozulmaz: $6, 8, 10$ da üçlüdür.',
      viz: { t: 'table', head: ['Dik kenarlar', 'Hipotenüs', 'Kontrol'], rows: [['$3, 4$', '$5$', '$9 + 16 = 25$'], ['$6, 8$', '$10$', '$36 + 64 = 100$'], ['$5, 12$', '$13$', '$25 + 144 = 169$'], ['$8, 15$', '$17$', '$64 + 225 = 289$']] },
      rule: 'Pisagor üçlüleri: 3-4-5, 5-12-13, 8-15-17. Katları da üçlüdür: 6-8-10.',
    },
    {
      k: 'explain',
      text: 'Koordinat sisteminde iki nokta arasındaki uzaklık da dik üçgenden çıkar. Yatay fark ve dikey fark dik kenarlardır.\n\n$A(1, 1)$ ve $B(5, 4)$: yatay fark $5 - 1 = 4$, dikey fark $4 - 1 = 3$. Uzaklık $= 5$.',
      viz: distViz(1, 1, 5, 4, '4', '3', '?'),
      rule: 'Uzaklık d = √((x₂ − x₁)² + (y₂ − y₁)²).',
    },
    {
      k: 'quiz',
      text: '$A(2, 1)$ ile $B(10, 7)$ noktaları arası uzaklık kaç birimdir?',
      viz: distViz(2, 1, 10, 7, '8', '6', '?'),
      options: ['$14$', '$10$', '$100$', '$2$'],
      answer: 1,
      why: 'Yatay fark $8$, dikey fark $6$. $8^2 + 6^2 = 100$, uzaklık $10$. $14$ farkları toplamaktır. $100$ karekökü almayı unutmaktır.',
    },
    {
      k: 'input',
      text: '$A(-3, -2)$ ile $B(2, 10)$ noktaları arası uzaklık kaç birimdir?',
      viz: distViz(-3, -2, 2, 10, '', '', '?'),
      answer: 13,
      hints: ['Yatay farkı bul: $2 - (-3)$.', 'Yatay fark $5$, dikey fark $12$. Hipotenüsü bul.'],
      solution: 'Yatay fark: $2 - (-3) = 5$. Dikey fark: $10 - (-2) = 12$. $25 + 144 = 169$, uzaklık $13$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 530 dolayı',
      who: 'Pisagor',
      viz: {
        t: 'geo',
        pts: { K: [0, 0], L: [7, 0], M: [7, 7], N: [0, 7], P: [3, 0], Q: [7, 3], R: [4, 7], S: [0, 4] },
        polys: ['KLMN', { p: 'PQRS', fill: 'acc' }, { p: 'PLQ', fill: 'info' }, { p: 'QMR', fill: 'info' }, { p: 'RNS', fill: 'info' }, { p: 'SKP', fill: 'info' }],
        segs: [{ s: 'KP', label: 'a' }, { s: 'PL', label: 'b' }],
        texts: [{ at: [3.5, 3.5], s: 'c²' }],
        hide: ['K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S'],
        note: 'Dört eş dik üçgen ve ortada c² karesi: eski bir ispatın resmi.',
      },
      text: 'Teorem Pisagor\'un adını taşır. Ama bağıntı çok eskiydi: Babil\'de Plimpton 322 tableti (MÖ 1800 dolayı) dik üçgen üçlüleri sıralar. Hindistan\'da da biliniyordu.\n\nİlk genel ispat Pisagor\'un okuluna bağlanır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Ustalar bir ipi 3-4-5 oranında üçe bölerek zemine dik köşe çizer. Televizyonun ekran boyu, dikdörtgenin köşegenidir ve Pisagor ile bulunur.\n\nHarita ve oyunlarda iki nokta arası uzaklık aynı bağıntıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Dik üçgende $a^2 + b^2 = c^2$.\n- Uzaklık: yatay ve dikey farkın hipotenüsü.\n- Üçlüler: $3,4,5$ · $5,12,13$ · $8,15,17$.\n\nKarıştırma: **hipotenüs** için toplarsın, **dik kenar** için çıkarırsın. Sonunda karekök almayı unutma.',
    },
  ],
  gens: [
    // sides of a right triangle
    (r, lv) => {
      if (lv === 1) {
        const [a, b, c] = r.pick(TRIPLES.slice(0, 2));
        return numQ({
          text: `Dik kenarları $${a}$ cm ve $${b}$ cm olan dik üçgenin hipotenüsü kaç cm?`,
          viz: rightViz(a, b, `${a} cm`, `${b} cm`, '?'),
          ans: c,
          unit: 'cm',
          wrong: [a + b, c * c, b - a, a * b],
          sol: [`$a^2 + b^2 = c^2$: $${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$`, `Karesi $${c * c}$ olan sayı: $c = ${c}$ cm`],
        });
      }
      if (lv === 2) {
        const [a0, b0, c0] = r.pick(TRIPLES.slice(0, 3));
        const k = r.int(2, 4);
        const [a, b, c] = [a0 * k, b0 * k, c0 * k];
        return numQ({
          text: `Dik kenarları $${a}$ cm ve $${b}$ cm olan dik üçgenin hipotenüsü kaç cm?`,
          viz: rightViz(a, b, `${a} cm`, `${b} cm`, '?'),
          ans: c,
          unit: 'cm',
          wrong: [a + b, c * c, b - a, c + k],
          sol: [`$${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$`, `Karesi $${c * c}$ olan sayı $${c}$. Kısa yol: $${a0}, ${b0}, ${c0}$ üçlüsünün $${k}$ katı.`],
        });
      }
      const [a0, b0, c0] = r.pick(TRIPLES);
      const k = c0 > 20 ? 1 : r.int(1, 2);
      const [a, b, c] = [a0 * k, b0 * k, c0 * k];
      const swap = r.bool();
      const known = swap ? b : a;
      const ask = swap ? a : b;
      return numQ({
        text: `Hipotenüsü $${c}$ cm, bir dik kenarı $${known}$ cm olan dik üçgenin diğer dik kenarı kaç cm?`,
        viz: rightViz(known, ask, `${known} cm`, '?', `${c} cm`),
        ans: ask,
        unit: 'cm',
        wrong: [c - known, c + known, c * c - known * known, Math.round(Math.sqrt(c * c + known * known))],
        sol: [`$${known}^2 + x^2 = ${c}^2$`, `$x^2 = ${c * c} - ${known * known} = ${ask * ask}$`, `$x = ${ask}$ cm`],
      });
    },
    // distance between two points
    (r, lv) => {
      const [a0, b0, c0] = r.pick(TRIPLES.slice(0, 3));
      const k = r.int(1, 2);
      const [dx, dy, c] = [a0 * k, b0 * k, c0 * k];
      const [w, h] = r.bool() ? [dx, dy] : [dy, dx];
      const x1 = lv === 1 ? r.int(0, 3) : r.int(-6, 2);
      const y1 = lv === 1 ? r.int(0, 3) : r.int(-6, 2);
      const sx = lv === 3 && r.bool() ? -1 : 1;
      const sy = lv === 3 && r.bool() ? -1 : 1;
      const x2 = x1 + sx * w;
      const y2 = y1 + sy * h;
      return numQ({
        text: `$A${pt(x1, y1)}$ ve $B${pt(x2, y2)}$ noktaları arasındaki uzaklık kaç birimdir?`,
        viz: distViz(x1, y1, x2, y2, `${w}`, `${h}`, '?'),
        ans: c,
        wrong: [w + h, c * c, Math.abs(w - h), Math.max(w, h)],
        sol: [`Yatay fark: $|${x2} - (${x1})| = ${w}$`, `Dikey fark: $|${y2} - (${y1})| = ${h}$`, `$${w}^2 + ${h}^2 = ${w * w + h * h}$, uzaklık $${c}$ birim`],
      });
    },
    // word problems
    (r, lv) => {
      const [a0, b0, c0] = r.pick(TRIPLES.slice(0, 3));
      const k = r.int(1, 3);
      const [a, b, c] = [a0 * k, b0 * k, c0 * k];
      if (lv === 1) {
        const nm = r.pick(['Ali', 'Ece', 'Can', 'Elif']);
        return numQ({
          text: `${nm} bir merdiveni duvara dayadı. Merdivenin alt ucu duvardan $${a}$ m uzakta, üst ucu yerden $${b}$ m yüksekte. Merdiven kaç m?`,
          viz: rightViz(a, b, `${a} m`, `${b} m`, '?'),
          ans: c,
          unit: 'm',
          wrong: [a + b, c * c, b - a, c + 1],
          sol: ['Duvar ile zemin dik açı yapar. Merdiven hipotenüstür.', `$${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$`, `Merdiven $${c}$ m.`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: `$${c}$ m uzunluğundaki bir merdiven duvarın dibinden $${a}$ m uzağa konuyor. Üst ucu yerden kaç m yüksekte?`,
          viz: rightViz(a, b, `${a} m`, '?', `${c} m`),
          ans: b,
          unit: 'm',
          wrong: [c - a, c + a, c * c - a * a, a + b],
          sol: [`Merdiven hipotenüstür: $${a}^2 + h^2 = ${c}^2$`, `$h^2 = ${c * c} - ${a * a} = ${b * b}$`, `$h = ${b}$ m`],
        });
      }
      return numQ({
        text: `Bir dik üçgenin dik kenarları üzerine kareler çiziliyor. Karelerin alanları $${a * a}$ cm² ve $${b * b}$ cm². Hipotenüs kaç cm?`,
        ans: c,
        unit: 'cm',
        wrong: [a * a + b * b, a + b, b * b - a * a, c * c - 1],
        sol: [`Karenin alanı, kenarın karesidir: $a^2 = ${a * a}$, $b^2 = ${b * b}$.`, `$c^2 = ${a * a} + ${b * b} = ${c * c}$`, `$c = ${c}$ cm`],
      });
    },
  ],
};

/** a tree (height H) and a person (height h) whose shadow tips meet: similar right triangles */
function shadowViz(H: number, h: number, d: number, g: number, lH: string, lh: string, ld: string, lg: string): Geo {
  return {
    t: 'geo',
    pts: { A: [0, 0], B: [d + g, 0], C: [0, H], P: [d, 0], Q: [d, h] },
    polys: ['ABC'],
    segs: [{ s: 'AC', label: lH }, { s: 'PQ', label: lh }, { s: 'AP', label: ld || undefined }, { s: 'PB', label: lg }],
    rights: ['CAB', 'QPB'],
    hide: ['P', 'Q'],
  };
}

// ---------------------------------------------------------------- Eşlik ve benzerlik
const benzerlik: Lesson = {
  id: 'ort-eslik-benzerlik',
  goal: 'Eş ve benzer şekilleri ayırt edebilir, benzerlik oranı ile kenar ve alan hesaplayabilir, gölgeden yükseklik bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Fotokopi makinesinde bir resmi "%100" kopyalarsan kopya birebir aynı olur. "%50" seçersen resim küçülür ama bozulmaz.\n\nİki durumda da şekil aynı. İlkinde boyut da aynı, ikincisinde değil. Bu fark eşlik ile benzerliği ayırır.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [4, 0], C: [0, 3], D: [6, 0], E: [8, 0], F: [6, 1.5] }, polys: ['ABC', { p: 'DEF', fill: 'acc' }], hide: ['A', 'B', 'C', 'D', 'E', 'F'] },
    },
    {
      k: 'explain',
      text: 'Üst üste koyunca tam oturan iki şekil **eştir**. Eş şekillerde karşılık gelen kenarlar ve açılar eşittir.\n\nÇizimde aynı sayıda çentik, eş kenarları gösterir.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [4, 0], C: [0, 3], D: [6, 0], E: [10, 0], F: [6, 3] }, segs: [{ s: 'AB', tick: 1 }, { s: 'AC', tick: 2 }, { s: 'BC', tick: 3 }, { s: 'DE', tick: 1 }, { s: 'DF', tick: 2 }, { s: 'EF', tick: 3 }], rights: ['BAC', 'EDF'] },
      rule: 'Eş şekillerde karşılık gelen kenarlar ve açılar eşittir.',
    },
    {
      k: 'explain',
      text: 'Şekli büyüttüğünde ya da küçülttüğünde **benzer** şekil elde edersin. Açılar aynı kalır. Her kenar aynı sayıyla çarpılır.\n\nBu sayı **benzerlik oranıdır**: $k$. Eş şekiller, $k = 1$ olan benzer şekillerdir.',
      viz: {
        t: 'dyn',
        param: { label: 'Benzerlik oranı $k$', min: 0.5, max: 2.5, step: 0.25, value: 2 },
        view: (k) => ({
          t: 'geo',
          pts: { A: [0, 0], B: [4 * k, 0], C: [0, 3 * k], D: [4, 0], E: [0, 3] },
          polys: [{ p: 'ABC', fill: 'acc' }, { p: 'ADE', dash: true, tone: 'warn' }],
          segs: [{ s: 'AB', label: tr(4 * k) }, { s: 'AC', label: tr(3 * k) }, { s: 'BC', label: tr(5 * k) }],
          rights: ['BAC'],
          hide: ['D', 'E'],
        }),
        caption: (k) => `Kesik çizgili üçgen $3, 4, 5$ idi. $k = ${tex(k)}$: her kenar $${tex(k)}$ ile çarpıldı (${k < 1 ? 'küçüldü' : k === 1 ? 'eş kaldı' : 'büyüdü'}). Açılar değişmedi.`,
        play: true,
      },
      rule: 'Benzer şekillerde açılar eşit, karşılık gelen kenarların oranı sabittir: k.',
    },
    {
      k: 'quiz',
      text: 'Kenarları $3, 4, 5$ olan üçgen ile kenarları $9, 12, 15$ olan üçgen benzerdir. Benzerlik oranı (büyük ÷ küçük) kaçtır?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [4, 0], C: [0, 3], D: [6, 0], E: [18, 0], F: [6, 9] }, polys: ['ABC', { p: 'DEF', fill: 'acc' }], segs: [{ s: 'AB', label: '4' }, { s: 'AC', label: '3' }, { s: 'BC', label: '5' }, { s: 'DE', label: '12' }, { s: 'DF', label: '9' }, { s: 'EF', label: '15' }], rights: ['BAC', 'EDF'], hide: ['A', 'B', 'C', 'D', 'E', 'F'] },
      options: ['$6$', '$3$', '$4$', '$2$'],
      answer: 1,
      why: 'Karşılık gelen kenarları böl: $9 \\div 3 = 3$, $12 \\div 4 = 3$, $15 \\div 5 = 3$. $6$, kenarlar arasındaki farktır; benzerlikte fark değil oran sabittir.',
    },
    {
      k: 'explain',
      text: 'Kenarı 1 olan karenin alanı 1, kenarı 2 olan karenin alanı 4, kenarı 3 olan karenin alanı 9.\n\nKenar $k$ kat olunca, **iki yönde** birden $k$ kat büyür. Alan $k \\cdot k = k^2$ kat olur.',
      viz: { t: 'grid', w: 8, h: 3, rects: [{ x: 0, y: 0, w: 1, h: 1, label: '1' }, { x: 2, y: 0, w: 2, h: 2, label: '4', tone: 'info' }, { x: 5, y: 0, w: 3, h: 3, label: '9', tone: 'acc' }] },
      rule: 'Benzerlik oranı k ise alanlar oranı k² dir.',
    },
    {
      k: 'example',
      text: 'İki benzer üçgenin benzerlik oranı $3$. Küçüğün alanı $5$ cm² ise büyüğünün alanı kaç cm²?',
      viz: {
        t: 'dyn',
        param: { label: 'Benzerlik oranı $k$', min: 1, max: 4, step: 1, value: 3 },
        view: (k) => {
          const pts: Record<string, [number, number]> = { A: [0, 0], B: [2 * k, 0], C: [0, 1.5 * k], K: [2, 0], L: [0, 1.5], Z: [8, 6] };
          const segs: string[] = [];
          for (let m = 1; m < k; m++) {
            pts[`X${m}`] = [2 * m, 0];
            pts[`Y${m}`] = [0, 1.5 * m];
            pts[`U${m}`] = [2 * (k - m), 1.5 * m];
            pts[`V${m}`] = [2 * m, 1.5 * (k - m)];
            segs.push(`Y${m}U${m}`, `X${m}V${m}`, `X${m}Y${m}`);
          }
          return { t: 'geo', pts, polys: ['ABC', { p: 'AKL', fill: 'acc' }], segs, texts: [{ at: [0.6, 0.45], s: '5' }], hide: Object.keys(pts) };
        },
        caption: (k) => `$k = ${k}$: büyük üçgene $${k} \\cdot ${k} = ${k * k}$ küçük üçgen sığar. Alan $${k * k}$ katı: $5 \\cdot ${k * k} = ${5 * k * k}$ cm².`,
      },
      lines: ['Kenarlar $3$ kat büyüyor. Alan $k^2$ kat büyür.', '$k^2 = 3^2 = 9$', 'Büyük alan: $5 \\cdot 9 = 45$ cm²', 'Dikkat: $5 \\cdot 3 = 15$ yanlıştır; alan kenar gibi büyümez.'],
    },
    {
      k: 'input',
      text: 'İki benzer dikdörtgenin benzerlik oranı $5$. Küçüğünün alanı $12$ cm² ise büyüğünün alanı kaç cm²?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [2, 0], C: [2, 1.5], D: [0, 1.5], E: [3, 0], F: [13, 0], G: [13, 7.5], H: [3, 7.5] }, polys: [{ p: 'ABCD', fill: 'acc' }, { p: 'EFGH', fill: 'info' }], texts: [{ at: [1, 2.3], s: '12 cm²' }, { at: [8, 3.75], s: '?', tone: 'warn' }], hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] },
      answer: 300,
      unit: 'cm²',
      hints: ['Alan oranı $k^2$.', '$5^2 = 25$. Küçük alanı $25$ ile çarp.'],
      solution: '$k^2 = 5^2 = 25$. Büyük alan: $12 \\cdot 25 = 300$ cm².',
    },
    {
      k: 'explain',
      text: 'Güneş ışınları paralel gelir. Aynı anda her cismin boyu ile gölgesi, dik üçgen oluşturur. Bu üçgenlerin iki açısı eşit olduğundan **benzerdir**.\n\nÖyleyse aynı anda: boy ÷ gölge, her cisimde aynıdır.',
      viz: {
        t: 'dyn',
        param: { label: 'Güneşin yüksekliği', min: 25, max: 65, step: 5, value: 35, unit: '°' },
        view: (v) => {
          const t = Math.tan((v * Math.PI) / 180);
          const g1 = Math.round((6 / t) * 100) / 100;
          const g2 = Math.round((1.5 / t) * 100) / 100;
          return {
            t: 'geo',
            pts: { A: [0, 0], T: [0, 6], S: [g1, 0], K: [14, 0], P: [14, 1.5], M: [14 + g2, 0], Z: [17.5, 0] },
            segs: [{ s: 'AT', label: '6 m', tone: 'acc' }, { s: 'AS', label: `${tr(g1)} m`, tone: 'warn' }, { s: 'TS', dash: true, tone: 'dim' }, { s: 'KP', tone: 'info' }, { s: 'KM', tone: 'warn' }, { s: 'PM', dash: true, tone: 'dim' }],
            texts: [{ at: [14, 2.4], s: '1,5 m', tone: 'info' }],
            rights: ['TAS', 'PKM'],
            hide: ['A', 'T', 'S', 'K', 'P', 'M', 'Z'],
          };
        },
        caption: (v) => {
          const t = Math.tan((v * Math.PI) / 180);
          return `Güneş $${v}^\\circ$: ağacın gölgesi $\\approx ${tex(Math.round((6 / t) * 100) / 100)}$ m, kişininki $\\approx ${tex(Math.round((1.5 / t) * 100) / 100)}$ m. Boy ÷ gölge ikisinde de $\\approx ${tex(Math.round(t * 100) / 100)}$.`;
        },
        play: true,
      },
      rule: 'Aynı anda her cismin boy ÷ gölge oranı aynıdır (benzer üçgenler).',
    },
    {
      k: 'example',
      text: '1,5 m boyundaki bir kişinin gölgesi 2 m. Aynı anda bir ağacın gölgesi 12 m ise ağaç kaç m?',
      viz: shadowViz(9, 1.5, 10, 2, '?', '1,5 m', '', '2 m'),
      lines: ['Oranlar eşit: $\\frac{1{,}5}{2} = \\frac{h}{12}$', 'Kişinin oranı: $1,5 \\div 2 = 0,75$', 'Ağaç: $h = 0,75 \\cdot 12 = 9$', 'Ağaç $9$ m yüksekliğindedir.'],
    },
    {
      k: 'quiz',
      text: '4 m boyundaki direğin gölgesi 6 m. Aynı anda bir binanın gölgesi 30 m ise bina kaç m yüksekliktedir?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [30, 0], C: [0, 20], P: [34, 0], Q: [40, 0], R: [34, 4] }, segs: [{ s: 'AC', label: '?', tone: 'acc' }, { s: 'AB', label: '30 m' }, { s: 'CB', dash: true, tone: 'dim' }, { s: 'PR', label: '4 m', tone: 'info' }, { s: 'PQ', label: '6 m' }, { s: 'RQ', dash: true, tone: 'dim' }], rights: ['CAB', 'RPQ'], hide: ['A', 'B', 'C', 'P', 'Q', 'R'] },
      options: ['$45$', '$26$', '$24$', '$20$'],
      answer: 3,
      why: '$\\frac{4}{6} = \\frac{h}{30}$ olduğundan $h = 30 \\cdot \\frac{4}{6} = 20$. $45$, oranı ters kurmaktır: $30 \\cdot \\frac{6}{4}$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 600 dolayı',
      who: 'Thales',
      viz: {
        t: 'geo',
        pts: { L: [-5, 0], R: [5, 0], T: [0, 6], H: [0, 0], S: [14, 0], K: [17, 0], P: [17, 1.5], M: [20.5, 0] },
        polys: [{ p: 'LRT', fill: 'acc' }],
        segs: [{ s: 'TH', dash: true, label: 'h' }, { s: 'TS', dash: true, tone: 'dim' }, { s: 'RS', tone: 'warn' }, { s: 'KP', tone: 'info', label: 'çubuk' }, { s: 'KM', tone: 'warn' }, { s: 'PM', dash: true, tone: 'dim' }],
        hide: ['L', 'R', 'T', 'H', 'S', 'K', 'P', 'M'],
        note: 'Piramit ile çubuğun boy ÷ gölge oranı aynı.',
      },
      text: 'Anlatılana göre Thales, bir piramidin yüksekliğini gölgesinden buldu: kendi boyunun gölgesine oranı, piramidinkiyle aynıydı.\n\nGeometride bir bilginin "neden" doğru olduğunu gösteren ilk kişi sayılır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Haritalar ve maketler gerçeğin benzeridir: ölçek, benzerlik oranıdır. Mimar, binanın küçük modelini yapar.\n\nHaritacılar ulaşamadıkları dağ yüksekliğini benzer üçgenlerle bulur. Fotoğrafı büyütmek de benzerliktir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Eş: aynı şekil, aynı boyut ($k = 1$).\n- Benzer: açılar eşit, kenarlar $k$ oranında.\n- Alan oranı $k^2$.\n- Gölge: boy ÷ gölge aynıdır.\n\nKarıştırma: **kenar** $k$ ile, **alan** $k^2$ ile büyür.',
    },
  ],
  gens: [
    // corresponding sides
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 6);
        const k = r.int(2, 4);
        const b = r.int(a + 1, 9);
        return numQ({
          text: `ABC ve DEF üçgenleri benzerdir. $AB = ${a}$ cm, $DE = ${a * k}$ cm ve $BC = ${b}$ cm ise $EF$ kaç cm?`,
          ans: b * k,
          unit: 'cm',
          wrong: [b + a * k - a, b * k * k, a * k + b, b + k],
          sol: [`Benzerlik oranı: $${a * k} \\div ${a} = ${k}$`, `$BC$ nin karşılığı $EF$ dir: $${b} \\cdot ${k} = ${b * k}$ cm`],
        });
      }
      if (lv === 2) {
        const [p, q] = r.pick([[5, 3], [3, 2], [4, 3], [5, 2], [7, 4]]);
        const t = r.int(1, 3);
        const u = r.int(2, 4);
        const [x, y] = [q * t, q * u];
        const [x2, y2] = [p * t, p * u];
        return numQ({
          text: `Kenarları $${x}$ cm ve $${y}$ cm olan dikdörtgene benzer bir dikdörtgenin kısa kenarı $${x2}$ cm. Uzun kenarı kaç cm?`,
          ans: y2,
          unit: 'cm',
          wrong: [y + x2 - x, p * q * u, y2 + t, y * p],
          sol: [`Benzerlik oranı: $${x2} \\div ${x} = \\frac{${p}}{${q}}$`, `Uzun kenar: $${y} \\cdot \\frac{${p}}{${q}} = ${y2}$ cm`],
        });
      }
      const [a, b, c] = r.pick([[4, 6, 8], [3, 5, 7], [5, 6, 9], [6, 8, 10]]);
      const k = r.int(2, 4);
      return numQ({
        text: `Kenarları $${a}$, $${b}$, $${c}$ cm olan üçgene benzer bir üçgenin en kısa kenarı $${a * k}$ cm. Bu üçgenin çevresi kaç cm?`,
        ans: (a + b + c) * k,
        unit: 'cm',
        wrong: [a + b + c + a * k - a, (a + b + c) * k * k, a * k * 3, (b + c) * k],
        sol: [`Benzerlik oranı: $${a * k} \\div ${a} = ${k}$`, `Küçük üçgenin çevresi: $${a} + ${b} + ${c} = ${a + b + c}$`, `Çevre de $${k}$ kat büyür: $${a + b + c} \\cdot ${k} = ${(a + b + c) * k}$ cm`],
      });
    },
    // area ratio
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(2, 5);
        const A = r.int(2, 9);
        return numQ({
          text: `İki benzer çokgenin benzerlik oranı $${k}$ ve küçüğün alanı $${A}$ cm². Büyüğünün alanı kaç cm²?`,
          ans: A * k * k,
          unit: 'cm²',
          wrong: [A * k, A + k * k, A * k * 2, A * k * k * k],
          sol: [`Alan oranı $k^2 = ${k}^2 = ${k * k}$`, `$${A} \\cdot ${k * k} = ${A * k * k}$ cm²`],
        });
      }
      if (lv === 2) {
        const [p, q] = r.pick([[5, 3], [3, 2], [4, 3], [5, 2], [7, 4]]);
        const m = r.int(1, 3);
        const t = r.int(1, 3);
        const [a1, a2, s1] = [m * q * q, m * p * p, q * t];
        return numQ({
          text: `İki benzer üçgenin alanları $${a1}$ cm² ve $${a2}$ cm². Küçük üçgenin bir kenarı $${s1}$ cm ise büyük üçgende buna karşılık gelen kenar kaç cm?`,
          ans: p * t,
          unit: 'cm',
          wrong: [(s1 * a2) / a1, s1 + a2 - a1, p * q * t, s1 * p],
          sol: [`Alan oranı: $\\frac{${a2}}{${a1}} = \\frac{${p * p}}{${q * q}}$`, `Bu $k^2$ dir. Kenar oranı $k = \\frac{${p}}{${q}}$`, `$${s1} \\cdot \\frac{${p}}{${q}} = ${p * t}$ cm`],
        });
      }
      const [p, q] = r.pick([[5, 3], [3, 2], [4, 3], [5, 2], [7, 4]]);
      const t = r.int(2, 5);
      const m = r.int(1, 4);
      const [P1, P2, A1] = [q * t, p * t, m * q * q];
      return numQ({
        text: `İki benzer çokgenin çevreleri $${P1}$ cm ve $${P2}$ cm. Küçüğünün alanı $${A1}$ cm² ise büyüğünün alanı kaç cm²?`,
        ans: m * p * p,
        unit: 'cm²',
        wrong: [(A1 * P2) / P1, A1 + P2 - P1, A1 * (p * p - q * q), (A1 * P1) / P2],
        sol: [`Çevreler oranı kenarlar oranıdır: $k = \\frac{${P2}}{${P1}} = \\frac{${p}}{${q}}$`, `Alan oranı: $k^2 = \\frac{${p * p}}{${q * q}}$`, `$${A1} \\cdot \\frac{${p * p}}{${q * q}} = ${m * p * p}$ cm²`],
      });
    },
    // shadows
    (r, lv) => {
      const [p, q] = r.pick([[3, 2], [4, 3], [5, 4], [5, 2], [7, 4]]);
      if (lv === 1) {
        const t = r.int(1, 2);
        const s = r.int(3, 10);
        const [h, g, H, G] = [p * t, q * t, p * s, q * s];
        return numQ({
          text: `${h} m boyundaki bir direğin gölgesi $${g}$ m. Aynı anda gölgesi $${G}$ m olan ağacın boyu kaç m?`,
          viz: shadowViz(H, h, G - g, g, '?', `${h} m`, '', `${g} m`),
          ans: H,
          unit: 'm',
          wrong: [G + h - g, h * G, G * q, H + q],
          sol: [`Oran: boy ÷ gölge $= ${h} \\div ${g}$ (aynı anda sabit)`, `$\\frac{H}{${G}} = \\frac{${h}}{${g}}$`, `$H = ${G} \\cdot \\frac{${h}}{${g}} = ${H}$ m`],
        });
      }
      if (lv === 2) {
        const s = r.int(3, 9);
        const t = r.int(1, 2);
        const [h, g, H, G] = [p * t, q * t, p * s, q * s];
        return numQ({
          text: `Aynı anda $${h}$ m boyundaki direğin gölgesi $${g}$ m ölçülüyor. Boyu $${H}$ m olan bir kulenin gölgesi kaç m'dir?`,
          ans: G,
          unit: 'm',
          wrong: [H + g - h, (H * h) / g, H * p, G + q],
          sol: [`Boy ÷ gölge her cisimde aynı: $\\frac{${H}}{G} = \\frac{${h}}{${g}}$`, `$G = ${H} \\cdot \\frac{${g}}{${h}} = ${G}$ m`],
        });
      }
      const t = r.int(1, 2);
      const u = r.int(3, 6);
      const [h, g, H] = [p * t, q * t, p * u];
      const d = q * (u - t);
      return numQ({
        text: `${h} m boyundaki bir kişi, ağaçtan $${d}$ m uzakta duruyor. Kişinin gölgesi $${g}$ m ve gölgenin ucu ağacın gölge ucuyla çakışıyor. Ağaç kaç m?`,
        viz: shadowViz(H, h, d, g, '?', `${h} m`, `${d} m`, `${g} m`),
        ans: H,
        unit: 'm',
        wrong: [h + d, (h * d) / g, H - t, h * (d + g)],
        sol: [`Ağacın gölgesi: $${d} + ${g} = ${d + g}$ m`, `Boy ÷ gölge aynı: $\\frac{H}{${d + g}} = \\frac{${h}}{${g}}$`, `$H = ${d + g} \\cdot \\frac{${h}}{${g}} = ${H}$ m`],
      });
    },
  ],
};

type XY = [number, number];
const TRI: XY[] = [[2, 1], [4, 1], [2, 3]];

/** a multiple choice question whose options are points; fills up with neighbours if needed */
function pairQ(o: { text: string; viz?: Geo; right: XY; wrong: XY[]; sol: string[] }) {
  const key = (p: XY) => `${p[0]},${p[1]}`;
  const seen = new Set<string>([key(o.right)]);
  const wrong: XY[] = [];
  const add = (p: XY) => {
    if (seen.has(key(p))) return;
    seen.add(key(p));
    wrong.push(p);
  };
  o.wrong.forEach(add);
  [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1]].forEach(([dx, dy]) => add([o.right[0] + dx, o.right[1] + dy]));
  return mcq({ text: o.text, viz: o.viz, right: `$${pt(...o.right)}$`, wrong: wrong.slice(0, 4).map((p) => `$${pt(...p)}$`), sol: o.sol });
}

/** a point with its image: the axes show where they are */
const dotViz = (x: number, y: number): Geo => ({ t: 'geo', pts: { P: [x, y] }, axes: true });

/** the triangle TRI and its image under f (coordinates in the plane) */
function moveViz(f: (p: XY) => XY, extra?: Geo['segs']): Geo {
  const names = ['A', 'B', 'C'];
  const pts: Record<string, XY> = { O: [0, 0] };
  TRI.forEach((p, i) => {
    pts[names[i]] = p;
    pts[`${names[i]}'`] = f(p);
  });
  return { t: 'geo', pts, polys: ['ABC', { p: "A'B'C'", fill: 'acc' }], segs: extra, axes: true, hide: ['O'] };
}

/** rotation of a point by 0, 90, 180 or 270 degrees counter-clockwise about the origin */
function turn([x, y]: XY, deg: number): XY {
  const q = ((deg % 360) + 360) % 360;
  return q === 0 ? [x, y] : q === 90 ? [-y, x] : q === 180 ? [-x, -y] : [y, -x];
}

// ---------------------------------------------------------------- Öteleme, yansıma, dönme
const donusum: Lesson = {
  id: 'ort-donusum',
  goal: 'Bir noktanın ve şeklin ötelenmiş, yansıtılmış ve orijin etrafında döndürülmüş görüntüsünü koordinatlarla bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bilgisayar oyunundaki bir karakteri sağa kaydırırsın, aynada çevirirsin, döndürürsün. Karakterin boyu ve şekli değişmez; yalnız yeri ya da duruşu değişir.\n\nBu üç harekete **dönüşüm** diyoruz. Uzunlukları ve açıları korurlar.',
      viz: {
        t: 'geo',
        pts: { A: [1, 1], B: [3, 1], C: [1, 4], D: [6, 1], E: [8, 1], F: [6, 4], G: [-1, 1], H: [-3, 1], I: [-1, 4], J: [-1, -1], K: [-3, -1], L: [-1, -4] },
        polys: ['ABC', { p: 'DEF', fill: 'acc' }, { p: 'GHI', fill: 'info' }, { p: 'JKL', fill: 'vio' }],
        texts: [{ at: [7, 5], s: 'öteleme', tone: 'acc' }, { at: [-2.5, 5], s: 'yansıma', tone: 'info' }, { at: [-4.5, -3], s: 'dönme', tone: 'vio' }],
        axes: true,
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'],
      },
    },
    {
      k: 'explain',
      text: '**Öteleme**, her noktayı aynı yöne ve aynı miktarda kaydırmaktır. Şekil dönmez.\n\n$(3, 1)$ ötelemesi: her nokta $3$ birim sağa, $1$ birim yukarı gider. $(x, y)$ noktası $(x + 3, y + 1)$ olur.',
      viz: {
        t: 'dyn',
        param: { label: 'Kayma', min: 0, max: 1, step: 0.1, value: 1 },
        view: (t) => {
          const m = moveViz(([x, y]) => [x + 3 * t, y + t], t > 0 ? [{ s: "AA'", dash: true, arrow: true }] : undefined);
          return { ...m, pts: { ...m.pts, Z: [7, 4] }, hide: ['O', 'Z'] };
        },
        caption: (t) => (t < 1 ? `Her nokta $${tex(3 * t)}$ birim sağa, $${tex(t)}$ birim yukarı kaydı. Oynat.` : 'Her nokta $3$ sağa, $1$ yukarı gitti: $(x, y) \\to (x + 3, y + 1)$.'),
        play: true,
      },
      rule: '(a, b) ötelemesi: (x, y) → (x + a, y + b).',
    },
    {
      k: 'quiz',
      text: '$P(2, -1)$ noktası $(-3, 4)$ ötelemesiyle hangi noktaya gider?',
      viz: dotViz(2, -1),
      options: ['$(5, -5)$', '$(-1, -5)$', '$(-1, 3)$', '$(1, 3)$'],
      answer: 2,
      why: '$x$: $2 + (-3) = -1$. $y$: $-1 + 4 = 3$. Görüntü $(-1, 3)$. $(5, -5)$ çıkarmaktan, $(-1, -5)$ ikinci işareti yanlış almaktan gelir.',
    },
    {
      k: 'explain',
      text: '**Yansıma**, şeklin aynadaki görüntüsüdür. Ayna bir doğrudur: eksen. Nokta ile görüntüsü eksene aynı uzaklıktadır ve eksenin karşı tarafındadır.\n\n$y$ eksenine yansıtınca $x$ koordinatının işareti değişir.',
      viz: {
        t: 'dyn',
        param: { label: 'Çevirme', min: 0, max: 10, step: 1, value: 10 },
        view: (v) => {
          const c = 1 - v / 5;
          const m = moveViz(([x, y]) => [Math.round(c * x * 1000) / 1000, y]);
          return { ...m, pts: { ...m.pts, Z: [-5, 4] }, hide: ['O', 'Z'] };
        },
        caption: (v) => (v === 0 ? 'Görüntü şeklin üstünde. Oynat: $y$ ekseni çevresinde sayfa gibi çevrilecek.' : v < 10 ? 'Şekil $y$ ekseni çevresinde çevriliyor.' : 'Yansıdı: $(x, y) \\to (-x, y)$. Eksene uzaklıklar aynı.'),
        play: true,
      },
      rule: 'y eksenine yansıma: (x, y) → (−x, y).',
    },
    {
      k: 'explain',
      text: '$x$ eksenine göre yansımada ayna yataydır. Noktalar aşağıya ya da yukarıya geçer: $y$ koordinatının işareti değişir, $x$ aynı kalır.\n\nİpucu: aynaya **dik** olan koordinat işaret değiştirir.',
      viz: moveViz(([x, y]) => [x, -y]),
      rule: 'x eksenine yansıma: (x, y) → (x, −y).',
    },
    {
      k: 'input',
      text: '$P(5, -2)$ noktasının $y$ eksenine göre yansımasının $x$ koordinatı kaçtır?',
      viz: { t: 'geo', pts: { P: [5, -2], Z: [-6, 3] }, hide: ['Z'], axes: true },
      answer: -5,
      hints: ['$y$ eksenine yansımada hangi koordinatın işareti değişir?', '$(x, y) \\to (-x, y)$. Burada $x = 5$.'],
      solution: '$(5, -2) \\to (-5, -2)$. Yeni $x$ koordinatı $-5$.',
    },
    {
      k: 'explain',
      text: '**Dönme**, şekli bir merkez etrafında çevirir. Merkezimiz orijin $O(0, 0)$ olsun.\n\n$180^\\circ$ yarım turdur. Nokta, orijinden geçen doğruda, orijine aynı uzaklıkta karşı tarafa gider: iki işaret de değişir.',
      viz: moveViz(([x, y]) => [-x, -y]),
      rule: 'Orijin etrafında 180° dönme: (x, y) → (−x, −y).',
    },
    {
      k: 'explain',
      text: 'Saatin tersi yönünde $90^\\circ$ dönünce $(1, 0)$ noktası $(0, 1)$\'e, $(0, 1)$ noktası $(-1, 0)$\'a gider. Bu yüzden $(x, y)$ noktası $(-y, x)$ olur.',
      viz: {
        t: 'dyn',
        param: { label: 'Dönme açısı', min: 0, max: 360, step: 15, value: 90, unit: '°' },
        view: (v) => {
          const a = (v * Math.PI) / 180;
          const rot = (p: XY): XY => (v % 90 === 0 ? turn(p, v) : [Math.round((p[0] * Math.cos(a) - p[1] * Math.sin(a)) * 1000) / 1000, Math.round((p[0] * Math.sin(a) + p[1] * Math.cos(a)) * 1000) / 1000]);
          return { ...moveViz(rot), pts: { O: [0, 0], A: TRI[0], B: TRI[1], C: TRI[2], "A'": rot(TRI[0]), "B'": rot(TRI[1]), "C'": rot(TRI[2]), Z1: [-5, -5], Z2: [5, 5] }, hide: ['O', 'Z1', 'Z2'] };
        },
        caption: (v) =>
          v === 0 || v === 360
            ? 'Şekil yerinde (tam tur).'
            : v === 90
              ? '$90^\\circ$: $(x, y) \\to (-y, x)$'
              : v === 180
                ? '$180^\\circ$: $(x, y) \\to (-x, -y)$'
                : v === 270
                  ? '$270^\\circ$ (saat yönünde $90^\\circ$): $(x, y) \\to (y, -x)$'
                  : `Şekil $${v}^\\circ$ döndü. Orijine uzaklıklar değişmedi.`,
        play: true,
      },
      rule: 'Saatin tersi 90°: (x, y) → (−y, x). 270° (saat yönünde 90°): (x, y) → (y, −x).',
    },
    {
      k: 'example',
      text: '$B(-2, 5)$ noktasını orijin etrafında saatin tersi yönünde $90^\\circ$ döndürünce hangi nokta olur?',
      viz: { t: 'geo', pts: { O: [0, 0], B: [-2, 5], "B'": [-5, -2] }, segs: [{ s: 'OB', tone: 'acc' }, { s: "OB'", tone: 'acc', dash: true }], arcs: [{ c: 'O', from: 'B', to: "B'", tone: 'warn', label: '90°' }], axes: true },
      lines: ['Kural: $(x, y) \\to (-y, x)$', 'Burada $x = -2$ ve $y = 5$.', 'Yeni $x$: $-y = -5$', 'Yeni $y$: $x = -2$', 'Görüntü: $B\'(-5, -2)$'],
    },
    {
      k: 'quiz',
      text: '$P(4, 3)$ noktası orijin etrafında $180^\\circ$ döndürülüyor. Görüntüsü hangisidir?',
      viz: dotViz(4, 3),
      options: ['$(4, -3)$', '$(-3, 4)$', '$(-4, -3)$', '$(-4, 3)$'],
      answer: 2,
      why: '$180^\\circ$ dönmede iki işaret de değişir: $(-4, -3)$. $(4, -3)$ yalnız $x$ eksenine yansımadır, $(-4, 3)$ yalnız $y$ eksenine yansımadır.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1872',
      who: 'Felix Klein',
      text: 'Klein geometriyi yeniden tanımladı: bir geometri, belli dönüşümler altında **değişmeyen** özellikleri inceler.\n\nÖteleme, dönme ve yansıma uzunluğu ve açıyı korur. Öklid geometrisi bu dönüşümlerin geometrisidir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Oyunlarda ve animasyonda her hareket bir dönüşümdür: ötele, döndür, yansıt. Bir karakterin sola bakan hâli, sağa bakan hâlinin yansımasıdır.\n\nFayans ve kumaş desenleri, tek bir şeklin ötelenip döndürülmesiyle çizilir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Öteleme: $(x + a, y + b)$\n- $y$ eksenine yansıma: $(-x, y)$; $x$ eksenine: $(x, -y)$\n- Dönme $180^\\circ$: $(-x, -y)$; $90^\\circ$: $(-y, x)$\n\nKarıştırma: **yansıma** şekli ters çevirir, **dönme** ters çevirmez.',
    },
  ],
  gens: [
    // translation
    (r, lv) => {
      const [x, y] = [r.int(-5, 5), r.int(-5, 5)];
      const [a, b] = [r.nz(-5, 5), r.nz(-5, 5)];
      if (lv === 1) {
        return pairQ({
          text: `$P${pt(x, y)}$ noktası $${pt(a, b)}$ ötelemesiyle hangi noktaya gider?`,
          viz: dotViz(x, y),
          right: [x + a, y + b],
          wrong: [[x - a, y - b], [x + a, y - b], [x - a, y + b], [x + b, y + a]],
          sol: ['Öteleme: $(x, y) \\to (x + a, y + b)$', `$x$: $${x} + (${a}) = ${x + a}$`, `$y$: $${y} + (${b}) = ${y + b}$`],
        });
      }
      if (lv === 2) {
        return pairQ({
          text: `$P${pt(x, y)}$ noktası bir ötelemeyle $P'${pt(x + a, y + b)}$ noktasına gidiyor. Ötelemenin $(a, b)$ değeri nedir?`,
          right: [a, b],
          wrong: [[-a, -b], [b, a], [a, -b], [-a, b]],
          sol: ['$a$ = yeni $x$ − eski $x$, $b$ = yeni $y$ − eski $y$', `$a = ${x + a} - (${x}) = ${a}$`, `$b = ${y + b} - (${y}) = ${b}$`],
        });
      }
      const [u, v] = [r.int(-5, 5), r.int(-5, 5)];
      return pairQ({
        text: `$A${pt(x, y)}$ noktası bir ötelemeyle $A'${pt(x + a, y + b)}$ noktasına gidiyor. Aynı ötelemeyle $B${pt(u, v)}$ hangi noktaya gider?`,
        right: [u + a, v + b],
        wrong: [[u - a, v - b], [u + b, v + a], [u + a, v - b], [u - a, v + b]],
        sol: [`Önce ötelemeyi bul: $a = ${a}$, $b = ${b}$`, `$B$ için: $${u} + (${a}) = ${u + a}$`, `$${v} + (${b}) = ${v + b}$`],
      });
    },
    // reflection
    (r, lv) => {
      const x = r.nz(-6, 6);
      const y = r.nz(-6, 6);
      if (lv === 1) {
        const onX = r.bool();
        return pairQ({
          text: `$P${pt(x, y)}$ noktasının ${onX ? '$x$' : '$y$'} eksenine göre yansıması hangi noktadır?`,
          viz: dotViz(x, y),
          right: onX ? [x, -y] : [-x, y],
          wrong: [onX ? [-x, y] : [x, -y], [-x, -y], [y, x], [-y, x]],
          sol: [onX ? '$x$ eksenine yansımada $y$ nin işareti değişir.' : '$y$ eksenine yansımada $x$ in işareti değişir.', `$${pt(x, y)} \\to ${onX ? pt(x, -y) : pt(-x, y)}$`],
        });
      }
      if (lv === 2) {
        const [a, b] = [r.nz(-4, 4), r.nz(-4, 4)];
        const onX = r.bool();
        const m: XY = onX ? [x, -y] : [-x, y];
        return pairQ({
          text: `$P${pt(x, y)}$ noktası önce ${onX ? '$x$' : '$y$'} eksenine göre yansıtılıyor, sonra $${pt(a, b)}$ ötelemesi uygulanıyor. Son nokta hangisidir?`,
          right: [m[0] + a, m[1] + b],
          wrong: [[(onX ? -x : x) + a, (onX ? y : -y) + b], [-x + a, -y + b], [x + a, y + b], [m[0], m[1]]],
          sol: [`Yansıma: $${pt(x, y)} \\to ${pt(m[0], m[1])}$`, `Öteleme: $(${m[0]} + (${a}), ${m[1]} + (${b}))$`, `Sonuç: $${pt(m[0] + a, m[1] + b)}$`],
        });
      }
      const xFirst = r.bool();
      return pairQ({
        text: `$P${pt(x, y)}$ noktası önce ${xFirst ? '$x$' : '$y$'} eksenine, sonra ${xFirst ? '$y$' : '$x$'} eksenine göre yansıtılıyor. Son nokta hangisidir?`,
        right: [-x, -y],
        wrong: [[x, -y], [-x, y], [x, y], [y, x]],
        sol: [`İlk yansıma: $${xFirst ? pt(x, -y) : pt(-x, y)}$`, `İkinci yansıma: $${pt(-x, -y)}$`, 'İki yansıma, orijin etrafında $180^\\circ$ dönmeyle aynıdır.'],
      });
    },
    // rotation
    (r, lv) => {
      const x = r.nz(-6, 6);
      let y = r.nz(-6, 6);
      if (Math.abs(y) === Math.abs(x)) y = y > 0 ? y + 1 : y - 1;
      const all: XY[] = [[x, y], [-x, y], [x, -y], [-x, -y], [y, x], [-y, x], [y, -x], [-y, -x]];
      const make = (right: XY, text: string, sol: string[], viz?: Geo) => pairQ({ text, viz, right, wrong: r.shuffle(all.filter((p) => p[0] !== right[0] || p[1] !== right[1])), sol });
      if (lv === 1) {
        return make([-x, -y], `$P${pt(x, y)}$ noktasının orijin etrafında $180^\\circ$ dönmesiyle oluşan görüntüsü hangisidir?`, ['$180^\\circ$ dönmede $(x, y) \\to (-x, -y)$', `$${pt(x, y)} \\to ${pt(-x, -y)}$`], dotViz(x, y));
      }
      if (lv === 2) {
        return make([-y, x], `$P${pt(x, y)}$ noktası orijin etrafında saatin tersi yönünde $90^\\circ$ döndürülüyor. Görüntüsü hangisidir?`, ['Kural: $(x, y) \\to (-y, x)$', `$${pt(x, y)} \\to ${pt(-y, x)}$`], dotViz(x, y));
      }
      return make([y, -x], `$P${pt(x, y)}$ noktası orijin etrafında önce $180^\\circ$, sonra saatin tersi yönünde $90^\\circ$ döndürülüyor. Son nokta hangisidir?`, [`$180^\\circ$: $${pt(x, y)} \\to ${pt(-x, -y)}$`, `$90^\\circ$ (saatin tersi): $(x, y) \\to (-y, x)$, yani $${pt(-x, -y)} \\to ${pt(y, -x)}$`, 'Toplam $270^\\circ$: $(x, y) \\to (y, -x)$.']);
    },
  ],
};

export default [alan, cember, daireAlan, pisagor, benzerlik, donusum] satisfies Lesson[];
