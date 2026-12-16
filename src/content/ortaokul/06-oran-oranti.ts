// Ortaokul · Oran ve orantı
import type { Lesson, Rng, Visual } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { gcd, simp, tex } from '../../core/num';

/** "= 3" for a whole number, "≈ 1,71" otherwise (LaTeX) */
function approx(x: number): string {
  const r = Math.round(x * 100) / 100;
  return Math.abs(x - r) < 1e-9 ? `= ${tex(r)}` : `\\approx ${tex(r)}`;
}

/** a/b = c/d with the two cross products: outer (dışlar) a·d, inner (içler) b·c */
function crossViz(a: string, b: string, c: string, d: string): Visual {
  return {
    t: 'plot',
    x: [-1.5, 4.5],
    y: [-1.7, 1.7],
    bare: true,
    segs: [
      { a: [-0.45, 0], b: [0.45, 0], tone: 'fg' },
      { a: [2.55, 0], b: [3.45, 0], tone: 'fg' },
      { a: [0.5, 0.5], b: [2.5, -0.5], tone: 'acc' },
      { a: [0.5, -0.5], b: [2.5, 0.5], tone: 'info' },
    ],
    texts: [
      { at: [0, 0.5], s: a, tone: 'acc' },
      { at: [0, -0.6], s: b, tone: 'info' },
      { at: [3, 0.5], s: c, tone: 'info' },
      { at: [3, -0.6], s: d, tone: 'acc' },
      { at: [1.5, 1.35], s: `içler: ${b} · ${c}`, tone: 'info' },
      { at: [1.5, -1.45], s: `dışlar: ${a} · ${d}`, tone: 'acc' },
    ],
  };
}

/** a coprime pair (p, q) with p != q, both in 1..max */
function coprimePair(r: Rng, max: number): [number, number] {
  for (;;) {
    const p = r.int(1, max);
    const q = r.int(1, max);
    if (p !== q && gcd(p, q) === 1) return [p, q];
  }
}

// ---------------------------------------------------------------- Oran
const oran: Lesson = {
  id: 'ort-oran',
  goal: 'İki niceliği oranla karşılaştırabilir, oranı sadeleştirebilir ve birim oranı bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Sınıfta 12 kız ve 8 erkek var. "Kızlar 4 fazla" diyebilirsin. Ama başka bir sınıfta 30 kız ve 26 erkek varsa bu fark seni yanıltır.\n\nDaha iyi soru: kızlar erkeklerin kaç katı? Bu soruyu **oran** yanıtlar.',
      viz: { t: 'dots', groups: [12, 8], perRow: 6, labels: ['12 kız', '8 erkek'], tones: ['acc', 'info'] },
    },
    {
      k: 'explain',
      text: 'İki niceliği bölerek karşılaştırırız. $a$ ile $b$ sayısının oranı $a : b$ diye yazılır ve "a ya b" diye okunur. Kesir olarak $\\dfrac{a}{b}$ demektir.\n\nSürgüyü oynat: kırmızı değişince oran değişir.',
      viz: {
        t: 'dyn',
        param: { label: 'Kırmızı bilye', min: 1, max: 8, value: 3 },
        view: (v) => ({ t: 'dots', groups: [v, 4], perRow: 4, labels: [`${v} kırmızı`, '4 mavi'], tones: ['err', 'info'] }),
        caption: (v) => `Kırmızı $:$ mavi $= ${v} : 4 = \\dfrac{${v}}{4}$`,
        play: true,
      },
      rule: '$a : b$ oranı $\\dfrac{a}{b}$ kesridir. Sıra önemlidir: $a : b$ ile $b : a$ farklıdır.',
    },
    {
      k: 'quiz',
      text: '5 kırmızı ve 3 mavi bilye var. Mavinin kırmızıya oranı kaçtır?',
      viz: { t: 'dots', groups: [5, 3], perRow: 5, labels: ['kırmızı', 'mavi'], tones: ['err', 'info'] },
      options: ['$\\dfrac{5}{3}$', '$\\dfrac{3}{5}$', '$\\dfrac{3}{8}$', '$\\dfrac{5}{8}$'],
      answer: 1,
      why: 'Önce söylenen sayı üste gelir: mavi $3$, kırmızı $5$. Oran $3 : 5$. $\\dfrac{5}{3}$ ise kırmızının maviye oranıdır.',
    },
    {
      k: 'explain',
      text: 'Oranda iki nicelik **aynı birimde** olmalı. Birimler birbirini götürür; oran birimsiz bir sayıdır.\n\n50 cm ile 2 m\'i karşılaştırmak için ikisini cm yap: 2 m $= 200$ cm. Oran: $\\dfrac{50}{200}$.',
      viz: { t: 'table', head: ['Önce', 'Sonra'], rows: [['50 cm $:$ 2 m', '50 cm $:$ 200 cm']] },
      rule: 'Oranda iki nicelik aynı birime çevrilir. Oranın birimi yoktur.',
    },
    {
      k: 'explain',
      text: '$12 : 8$ oranında iki sayıyı da $4$ ile bölersen $3 : 2$ olur. Oran değişmez: 12 kız 8 erkek ile 3 kız 2 erkek aynı dengeyi anlatır.\n\nEn sade oran için iki sayıyı **EBOB**\'a böl.',
      viz: {
        t: 'dyn',
        param: { label: 'Takım sayısı', min: 1, max: 4, value: 4 },
        view: (v) =>
          12 % v === 0 && 8 % v === 0
            ? { t: 'dots', groups: Array.from({ length: 2 * v }, (_, i) => (i % 2 ? 8 / v : 12 / v)), perRow: v === 4 ? 1 : 3, tones: Array.from({ length: 2 * v }, (_, i) => (i % 2 ? 'info' : 'acc')) }
            : { t: 'dots', groups: [12, 8], perRow: 6, labels: ['12 kız', '8 erkek'], tones: ['acc', 'info'] },
        caption: (v) =>
          12 % v === 0 && 8 % v === 0
            ? `${v} eş takım: her takımda ${12 / v} kız, ${8 / v} erkek. Oran $${12 / v} : ${8 / v}$.`
            : `${v} eş takım olmaz: $8$ erkek ${v} takıma eşit bölünmez.`,
      },
      rule: 'Oranı sadeleştirmek için iki sayıyı EBOB\'larına böl. Oran değişmez.',
    },
    {
      k: 'example',
      text: 'Bir kalem 15 cm, bir cetvel 0,3 m uzunluğunda. Kalemin cetvele oranı kaçtır?',
      viz: { t: 'ruler', max: 30, from: 0, to: 15, unit: 'cm' },
      lines: [
        'Aynı birime çevir: $0{,}3$ m $= 30$ cm.',
        'Oranı yaz: kalem $:$ cetvel $= 15 : 30$.',
        'EBOB$(15, 30) = 15$. İki sayıyı $15$\'e böl.',
        'Sade oran: $1 : 2$, yani $\\dfrac{1}{2}$.',
      ],
    },
    {
      k: 'input',
      text: '18 kız ve 24 erkek öğrenci var. Kızların erkeklere oranı en sade hâliyle kaçtır?',
      viz: { t: 'dots', groups: [18, 24], perRow: 6, labels: ['18 kız', '24 erkek'], tones: ['acc', 'info'] },
      answer: '3/4',
      lowest: true,
      hints: ['Oranı $\\dfrac{18}{24}$ olarak yaz.', 'İki sayıyı da $6$ ile böl.'],
      solution: '$\\dfrac{18}{24}$ kesrini $6$ ile sadeleştir: $\\dfrac{3}{4}$.',
    },
    {
      k: 'explain',
      text: 'Torbada 3 kırmızı ve 5 mavi bilye var.\n\n- **Parça : parça**: kırmızı $:$ mavi $= 3 : 5$\n- **Parça : bütün**: kırmızı $:$ bütün $= 3 : 8$\n\nBütün, parçaların toplamıdır: $3 + 5 = 8$.',
      viz: { t: 'frac', items: [{ n: 3, d: 8, label: 'kırmızı: 3/8', tone: 'err' }] },
      rule: 'Parça : bütün oranında bütün, parçaların toplamıdır.',
    },
    {
      k: 'quiz',
      text: 'Bir sınıfta kız $:$ erkek $= 2 : 3$. Sınıfın kaçta kaçı kızdır?',
      viz: { t: 'dots', groups: [2, 3], perRow: 3, labels: ['kız', 'erkek'], tones: ['acc', 'info'] },
      options: ['$\\dfrac{2}{3}$', '$\\dfrac{3}{5}$', '$\\dfrac{2}{5}$', '$\\dfrac{1}{5}$'],
      answer: 2,
      why: 'Bütün $2 + 3 = 5$ parçadır. Kız $2$ parça: $\\dfrac{2}{5}$. $\\dfrac{2}{3}$ parça : parça oranıdır.',
    },
    {
      k: 'explain',
      text: '**Birim oran**, "1 tanesi kaç?" sorusunun yanıtıdır. Toplamı sayıya böl.\n\n6 kalem 18 TL ise: $18 : 6 = 3$. Yani 1 kalem 3 TL.\n\nBirim oranı bulunca her miktarı bulursun: 10 kalem $= 10 \\cdot 3 = 30$ TL.',
      viz: {
        t: 'dyn',
        param: { label: 'Kalem sayısı', min: 1, max: 10, value: 6 },
        view: (v) => ({ t: 'dots', groups: Array.from({ length: v }, () => 3), perRow: 1, tones: Array.from({ length: v }, () => 'acc' as const) }),
        caption: (v) => `Her sütun 1 kalem: 3 tane 1 TL. ${v} kalem $= ${v} \\cdot 3 = ${3 * v}$ TL.`,
        play: true,
      },
      rule: 'Birim oran: toplamı sayıya böl. İstenen miktar için bu sayıyla çarp.',
    },
    {
      k: 'input',
      text: 'Bir koli 12 su şişesi içeriyor ve 30 TL. 1 şişe kaç TL?',
      viz: { t: 'table', head: ['Şişe', 'Fiyat'], rows: [['12', '30 TL'], ['1', { s: '?', tone: 'warn' }]] },
      answer: '2,5',
      unit: 'TL',
      hints: ['Toplam fiyatı şişe sayısına böl.'],
      solution: '$30 : 12 = 2{,}5$. 1 şişe $2{,}5$ TL.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, Elemanlar adlı kitabında iki büyüklüğün oranını tanımladı. Bu kuram Eudoksos\'a dayanır.\n\nBöylece uzunluk, alan gibi farklı şeyler oranlarla karşılaştırılabildi. Oran fikri, bugünkü kesir ve ölçek bilgisinin temelidir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [16, 0], C: [16, 9], D: [0, 9] },
        polys: [{ p: 'ABCD', fill: 'info' }],
        segs: [{ s: 'AB', label: '16' }, { s: 'BC', label: '9' }],
        hide: ['A', 'B', 'C', 'D'],
        texts: [{ at: [8, 4.5], s: 'ekran 16 : 9' }],
      },
      text: 'Ekran oranı $16 : 9$, boya karışımı, harita ölçeği, bir futbolcunun gol / maç oranı: hepsi orandır.\n\nMarketteki "100 gram başına fiyat" bir birim orandır. Hangi ürünün ucuz olduğunu bulmanı sağlar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Oran $a : b$, iki niceliği bölerek karşılaştırır.\n- Aynı birime çevir, sonra sadeleştir.\n- Birim oran: 1 tanesi kaç?\n\nKarıştırma: **parça : parça** ($3 : 5$) ile **parça : bütün** ($3 : 8$).',
    },
  ],
  gens: [
    // simplify a ratio (plain numbers, units, hours and minutes)
    (r, lv) => {
      if (lv === 1) {
        const [p, q] = coprimePair(r, 9);
        const g = r.int(2, 9);
        const a = g * p;
        const b = g * q;
        return fracQ({
          text: `Bir sınıfta ${a} kız ve ${b} erkek öğrenci var. Kızların erkeklere oranı en sade hâliyle kaçtır?`,
          ans: [p, q],
          wrong: [[q, p], [p, p + q], [a, a + b], [a + 1, b]],
          sol: [`Oranı yaz: $\\dfrac{${a}}{${b}}$`, `EBOB$(${a}, ${b}) = ${g}$. İki sayıyı $${g}$ ile böl.`, `Sonuç: $\\dfrac{${p}}{${q}}$`],
        });
      }
      if (lv === 2) {
        const m = r.int(1, 6);
        const c = 25 * r.int(1, 18);
        const big = m * 100;
        return fracQ({
          text: `Bir ipin uzunluğu ${m} m, başka bir ipin uzunluğu ${c} cm. Birincinin ikinciye oranı en sade hâliyle kaçtır?`,
          ans: [big, c],
          wrong: [[m, c], [c, big], [big, big + c], [m * 10, c]],
          sol: [`Aynı birime çevir: ${m} m $= ${big}$ cm.`, `Oranı yaz: $\\dfrac{${big}}{${c}}$`, `İki sayıyı EBOB$(${big}, ${c}) = ${gcd(big, c)}$ ile böl.`, `Sonuç: $\\dfrac{${simp(big, c).n}}{${simp(big, c).d}}$`],
        });
      }
      let h = r.int(1, 4);
      let mi = r.pick([40, 45, 50, 80, 90, 100, 150, 200]);
      while (simp(h * 60, mi).d === 1) {
        h = r.int(1, 4);
        mi = r.pick([40, 45, 50, 80, 90, 100, 150, 200]);
      }
      const s = simp(h * 60, mi);
      return fracQ({
        text: `Bir film ${h} saat, bir dizi bölümü ${mi} dakika sürüyor. Filmin süresinin bölüm süresine oranı en sade hâliyle kaçtır?`,
        ans: [h * 60, mi],
        wrong: [[h, mi], [mi, h * 60], [h * 60, h * 60 + mi], [h * 10, mi]],
        sol: [`Aynı birime çevir: ${h} saat $= ${h * 60}$ dakika.`, `Oranı yaz: $\\dfrac{${h * 60}}{${mi}}$`, `EBOB$(${h * 60}, ${mi}) = ${gcd(h * 60, mi)}$ ile sadeleştir.`, `Sonuç: $\\dfrac{${s.n}}{${s.d}}$`],
      });
    },
    // part : part ratio and the whole
    (r, lv) => {
      const [p, q] = coprimePair(r, lv === 1 ? 5 : 8);
      const k = r.int(2, lv === 1 ? 6 : 9);
      const what = r.pick(['bilye', 'top', 'kalem', 'kitap']);
      if (lv === 1) {
        const n = k * (p + q);
        return numQ({
          text: `Bir torbada toplam ${n} ${what} var. Kırmızı $:$ mavi $= ${p} : ${q}$ ise kaç tane kırmızı ${what} vardır?`,
          ans: k * p,
          wrong: [k * q, n - p, p + k, n / (p + q)],
          sol: [`Bütün: $${p} + ${q} = ${p + q}$ parça.`, `1 parça: $${n} : ${p + q} = ${k}$`, `Kırmızı $${p}$ parça: $${p} \\cdot ${k} = ${k * p}$`],
        });
      }
      if (lv === 2) {
        const kiz = k * p;
        return numQ({
          text: `Bir sınıfta kız $:$ erkek $= ${p} : ${q}$ ve ${kiz} kız var. Sınıfta toplam kaç öğrenci vardır?`,
          ans: k * (p + q),
          wrong: [k * q, kiz + q, kiz + p + q, k * p * q],
          sol: [`$${p}$ parça $= ${kiz}$ kız ise 1 parça $= ${kiz} : ${p} = ${k}$.`, `Bütün: $${p} + ${q} = ${p + q}$ parça.`, `Toplam: $${p + q} \\cdot ${k} = ${k * (p + q)}$`],
        });
      }
      const [a, b] = p < q ? [p, q] : [q, p];
      const d = k * (b - a);
      return numQ({
        text: `Bir sınıfta kız $:$ erkek $= ${a} : ${b}$ ve erkekler kızlardan ${d} fazla. Sınıfta toplam kaç öğrenci vardır?`,
        ans: k * (a + b),
        wrong: [d * (a + b), k * b, d + a + b, k * (b - a) * 2],
        sol: [`Fark: $${b} - ${a} = ${b - a}$ parça $= ${d}$ kişi.`, `1 parça: $${d} : ${b - a} = ${k}$`, `Bütün: $${a} + ${b} = ${a + b}$ parça.`, `Toplam: $${a + b} \\cdot ${k} = ${k * (a + b)}$`],
      });
    },
    // unit rate
    (r, lv) => {
      const u = r.int(2, 15);
      const n = r.int(3, 12);
      const T = n * u;
      const what = r.pick(['kalem', 'defter', 'simit', 'bilet']);
      if (lv === 1)
        return numQ({
          text: `${n} ${what} ${T} TL tutuyor. 1 ${what} kaç TL?`,
          ans: u,
          unit: 'TL',
          wrong: [T - n, T + n, T * n, u + 1],
          sol: ['1 tanenin fiyatı: toplam $:$ sayı', `$${T} : ${n} = ${u}$`],
        });
      const m = r.int(2, 15);
      if (lv === 2)
        return numQ({
          text: `${n} ${what} ${T} TL tutuyor. Aynı fiyattan ${m} ${what} kaç TL tutar?`,
          ans: m * u,
          unit: 'TL',
          wrong: [T + m, T * m, m + u, m * u - u],
          sol: [`1 ${what}: $${T} : ${n} = ${u}$ TL`, `${m} ${what}: $${m} \\cdot ${u} = ${m * u}$ TL`],
        });
      const P = m * u;
      return numQ({
        text: `${n} ${what} ${T} TL tutuyor. ${P} TL ile aynı fiyattan kaç ${what} alınır?`,
        ans: m,
        wrong: [P - u, P * u, n + 1, T - P > 0 ? T - P : P + n],
        sol: [`1 ${what}: $${T} : ${n} = ${u}$ TL`, `Alınan sayı: $${P} : ${u} = ${m}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Doğru orantı
const dogruOranti: Lesson = {
  id: 'ort-dogru-oranti',
  goal: 'Doğru orantıyı tanıyabilir, orantı sabitini bulabilir, içler dışlar çarpımıyla bilinmeyeni hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '1 kg elma 20 TL. 2 kg alırsan 40 TL, 3 kg alırsan 60 TL ödersin. Kilo artınca fiyat da aynı düzende artıyor.\n\nBöyle iki niceliğin ilişkisine **doğru orantı** denir.',
      viz: {
        t: 'dyn',
        param: { label: 'Elma', min: 1, max: 8, value: 3, unit: 'kg' },
        view: (v) => ({ t: 'chart', kind: 'bar', unit: 'TL', yMax: 160, data: Array.from({ length: v }, (_, i) => ({ label: `${i + 1} kg`, value: 20 * (i + 1), tone: i + 1 === v ? ('acc' as const) : ('info' as const) })) }),
        caption: (v) => `${v} kg elma: $${v} \\cdot 20 = ${20 * v}$ TL. Oran $\\dfrac{${20 * v}}{${v}} = 20$, hep aynı.`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Doğru orantıda biri 2 kat olunca öbürü de 2 kat olur. 3 kat olunca 3 kat olur. Yarıya inince öbürü de yarıya iner.\n\nİki niceliğin **oranı hep aynı** kalır.',
      viz: { t: 'table', head: ['kg', 'TL', 'TL $:$ kg'], rows: [['1', '20', { s: '20', tone: 'ok' }], ['2', '40', { s: '20', tone: 'ok' }], ['3', '60', { s: '20', tone: 'ok' }]] },
      rule: 'Doğru orantıda biri $k$ kat olunca öbürü de $k$ kat olur. Oranları sabittir.',
    },
    {
      k: 'quiz',
      text: 'Hangisi doğru orantılıdır?',
      options: ['Bir kişinin yaşı ile boyu', 'Alınan kalem sayısı ile ödenecek para (fiyat aynı)', 'Bir yolu alan aracın hızı ile süresi', 'Bir odadaki kişi sayısı ile odanın alanı'],
      answer: 1,
      why: 'Kalem sayısı 2 kat olunca para da 2 kat olur. Hız artınca süre azalır, bu doğru orantı değildir. Yaş ile boy birlikte artar ama oranları sabit değildir.',
    },
    {
      k: 'explain',
      text: 'Oran hep aynı $k$ sayısıysa $\\dfrac{y}{x} = k$ olur. Buradan $y = kx$ çıkar. $k$ sayısına **orantı sabiti** denir.\n\nSürgüyle $k$\'yi değiştir: doğru dikleşir.',
      viz: {
        t: 'dyn',
        param: { label: 'Orantı sabiti $k$', min: 0.5, max: 5, step: 0.5, value: 2 },
        view: (v) => ({ t: 'plot', x: [0, 5], y: [0, 25], fns: [{ f: (x) => v * x, label: `y = ${String(v).replace('.', ',')}x`, tone: 'acc' }], pts: [{ x: 1, y: v, label: `(1; ${String(v).replace('.', ',')})`, tone: 'acc' }], tick: 5 }),
        caption: (v) => `$y = ${tex(v)}x$: her $x$ için $y$, $x$'in $${tex(v)}$ katıdır.`,
        play: true,
      },
      rule: 'Doğru orantıda $y = kx$. $k$ orantı sabitidir: $k = \\dfrac{y}{x}$.',
    },
    {
      k: 'example',
      text: 'Tabloda $x$ ile $y$ doğru orantılıdır. Boşlukları bul.',
      viz: { t: 'table', head: ['$x$', '$y$'], rows: [['2', { s: '6', tone: 'ok' }], ['5', { s: '?', tone: 'warn' }], ['8', { s: '?', tone: 'warn' }]] },
      lines: ['Orantı sabiti: $k = \\dfrac{6}{2} = 3$', 'Bağıntı: $y = 3x$', '$x = 5$ için: $y = 3 \\cdot 5 = 15$', '$x = 8$ için: $y = 3 \\cdot 8 = 24$'],
    },
    {
      k: 'explain',
      text: 'İki oranın eşitliğine **orantı** denir: $\\dfrac{a}{b} = \\dfrac{c}{d}$. İki yanı $b \\cdot d$ ile çarparsan $a \\cdot d = b \\cdot c$ çıkar.\n\nÖrnek: $\\dfrac{3}{4} = \\dfrac{x}{12}$ için $4x = 36$, yani $x = 9$.',
      viz: crossViz('3', '4', 'x', '12'),
      rule: 'Orantıda içler çarpımı dışlar çarpımına eşittir: $\\dfrac{a}{b} = \\dfrac{c}{d} \\Rightarrow ad = bc$.',
    },
    {
      k: 'input',
      text: '4 defter 36 TL ise 7 defter kaç TL?',
      viz: { t: 'table', head: ['Defter', 'Fiyat (TL)'], rows: [['4', '36'], ['7', { s: '?', tone: 'warn' }]] },
      answer: 63,
      unit: 'TL',
      hints: ['Önce 1 defterin fiyatını (orantı sabitini) bul.', '$36 : 4$ işlemini yap.'],
      solution: '$k = 36 : 4 = 9$ TL. $7$ defter: $9 \\cdot 7 = 63$ TL.',
    },
    {
      k: 'explain',
      text: 'Doğru orantının grafiği **orijinden** ($(0, 0)$ noktasından) geçen bir doğrudur. Çünkü $x = 0$ ise $y = k \\cdot 0 = 0$.\n\nGrafikte $y = 2x$: noktalar tek bir doğru üzerindedir.',
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: 0, max: 5, step: 0.25, value: 3 },
        view: (v) => ({
          t: 'plot',
          x: [0, 5],
          y: [0, 10],
          fns: [{ f: (x) => 2 * x, label: 'y = 2x', tone: 'acc' }],
          pts: [{ x: 0, y: 0, label: 'O' }, { x: v, y: 2 * v, tone: 'warn' }],
          segs: [{ a: [v, 0], b: [v, 2 * v], dash: true, tone: 'dim' }, { a: [0, 2 * v], b: [v, 2 * v], dash: true, tone: 'dim' }],
          tick: 1,
        }),
        caption: (v) => (v === 0 ? '$x = 0$ iken $y = 2 \\cdot 0 = 0$: doğru orijinden geçer.' : `$x = ${tex(v)}$ iken $y = ${tex(2 * v)}$. Oran $\\dfrac{y}{x} = 2$, hep aynı.`),
        play: true,
      },
      rule: 'Doğru orantının grafiği orijinden geçen bir doğrudur.',
    },
    {
      k: 'quiz',
      text: 'Hangi tabloda $y$, $x$ ile doğru orantılıdır?',
      options: ['$x$: 1, 2, 3 ve $y$: 5, 7, 9', '$x$: 1, 2, 3 ve $y$: 12, 6, 4', '$x$: 1, 2, 3 ve $y$: 4, 8, 12', '$x$: 1, 2, 3 ve $y$: 3, 4, 5'],
      answer: 2,
      why: 'Oranlar: $\\dfrac{4}{1} = \\dfrac{8}{2} = \\dfrac{12}{3} = 4$. Diğer tablolarda oran değişiyor.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      viz: { t: 'table', head: ['kg', 'Çarp (doğru)', 'Topla (yanlış)'], rows: [['1', '20 TL', '20 TL'], ['3', { s: '60 TL', tone: 'ok' }, { s: '22 TL', tone: 'err' }]] },
      text: 'Doğru orantıda **çarpma** vardır, toplama yok.\n\n1 kg 20 TL ise 3 kg için "20 + 2 = 22" diye düşünme. Kilo 3 kat oldu; fiyat da 3 kat olur: $60$ TL.\n\nİki nicelik birlikte artıyor diye hep doğru orantı olmaz. Önce oranların aynı olup olmadığına bak.',
    },
    {
      k: 'input',
      text: '$\\dfrac{x}{6} = \\dfrac{20}{15}$ orantısında $x$ kaçtır?',
      viz: crossViz('x', '6', '20', '15'),
      answer: 8,
      hints: ['İçler çarpımı dışlar çarpımına eşit: $15x = 6 \\cdot 20$.', '$15x = 120$ olur. İki yanı $15$\'e böl.'],
      solution: '$15x = 6 \\cdot 20 = 120$. Buradan $x = 120 : 15 = 8$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 600 dolayı',
      who: 'Thales',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [0, 1.5], C: [1.5, 0], P: [3.5, 0], Q: [6.5, 0], T: [5, 3], H: [5, 0], G: [8, 0] },
        polys: [{ p: 'PQT', fill: 'warn' }],
        segs: [{ s: 'AB', tone: 'acc', label: 'boy' }, { s: 'AC', tone: 'acc', label: 'gölge' }, { s: 'BC', dash: true, tone: 'dim' }, { s: 'TG', dash: true, tone: 'dim' }, { s: 'TH', dash: true, label: 'h', tone: 'info' }, { s: 'HG', label: 'h', tone: 'info' }],
        hide: ['A', 'B', 'C', 'P', 'Q', 'T', 'H', 'G'],
        note: 'Güneş ışınları paralel: boy = gölge. Şekil ölçekli değildir.',
      },
      text: 'Anlatıldığına göre Thales, Mısır\'da bir piramidin yüksekliğini gölgesinden buldu. Bir değneğin gölgesi boyuna eşit olduğu anda piramidin gölgesini ölçtü.\n\nCismin boyu ile gölgesi doğru orantılıdır. Ulaşılamayan yükseklikler böyle ölçülür.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'table', head: ['Malzeme', '4 kişi', '8 kişi'], rows: [['Un', '200 g', { s: '400 g', tone: 'ok' }], ['Yumurta', '2', { s: '4', tone: 'ok' }], ['Süt', '1 bardak', { s: '2 bardak', tone: 'ok' }]] },
      text: 'Yemek tarifini 4 kişiden 8 kişiye büyütürken her malzemeyi 2 katına çıkarırsın. Benzin litresi sabit fiyatlıysa ödeme litreyle doğru orantılıdır.\n\nSabit hızla giden araçta yol da süreyle doğru orantılıdır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: {
        t: 'plot',
        x: [0, 5],
        y: [0, 10],
        fns: [{ f: (x) => 2 * x, label: 'y = 2x (oran sabit)', tone: 'acc' }, { f: (x) => x + 2, label: 'y = x + 2 (fark sabit)', tone: 'err', dash: true }],
        pts: [{ x: 0, y: 0, label: 'O' }, { x: 0, y: 2, tone: 'err' }],
        tick: 1,
      },
      text: '- Biri $k$ kat olunca öbürü de $k$ kat olur.\n- $y = kx$ ve $k = \\dfrac{y}{x}$ sabittir.\n- Orantıda içler çarpımı dışlar çarpımına eşittir.\n- Grafik orijinden geçen doğrudur.\n\nKarıştırma: $y = kx$ (oran sabit) ile $y = x + k$ (fark sabit).',
    },
  ],
  gens: [
    // a missing value in a table
    (r, lv) => {
      if (lv === 3) {
        const [p, q] = coprimePair(r, 7);
        const s = r.int(1, 4);
        const t = r.int(s + 1, 9);
        return numQ({
          text: 'Tabloda $x$ ile $y$ doğru orantılıdır. $?$ yerine ne gelir?',
          viz: { t: 'table', head: ['$x$', '$y$'], rows: [[tex(q * s), tex(p * s)], [tex(q * t), '?']] },
          ans: p * t,
          wrong: [p * s + q * (t - s), q * t, p * s * t, p * t + 1],
          sol: [`Orantı sabiti: $k = \\dfrac{${p * s}}{${q * s}} = \\dfrac{${p}}{${q}}$`, `$y = \\dfrac{${p}}{${q}} \\cdot ${q * t}$`, `$y = ${p * t}$`],
        });
      }
      const k = r.int(2, lv === 1 ? 6 : 12);
      const x1 = r.int(1, 5);
      const x2 = r.int(x1 + 1, lv === 1 ? 9 : 15);
      const askX = lv === 2 && r.bool();
      return numQ({
        text: 'Tabloda $x$ ile $y$ doğru orantılıdır. $?$ yerine ne gelir?',
        viz: { t: 'table', head: ['$x$', '$y$'], rows: [[tex(x1), tex(k * x1)], askX ? ['?', tex(k * x2)] : [tex(x2), '?']] },
        ans: askX ? x2 : k * x2,
        wrong: askX ? [k * x2 - k, x2 + x1, k, k * x1] : [k * x1 + (x2 - x1), x2 + k, k * x1 * x2, k * x2 - k],
        sol: [`Orantı sabiti: $k = \\dfrac{${k * x1}}{${x1}} = ${k}$`, askX ? `$x = ${k * x2} : ${k} = ${x2}$` : `$y = ${k} \\cdot ${x2} = ${k * x2}$`],
      });
    },
    // word problems
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(3, 9);
        const u = r.int(2, 12);
        const s = r.int(n + 1, 15);
        const name = r.pick(['Ali', 'Ece', 'Can', 'Elif']);
        const what = r.pick(['kalem', 'defter', 'simit', 'kitap']);
        return numQ({
          text: `${name}, ${n} ${what} için ${n * u} TL ödedi. Aynı fiyattan ${s} ${what} kaç TL tutar?`,
          ans: s * u,
          unit: 'TL',
          wrong: [n * u + (s - n), s * n, s + u, (s - 1) * u],
          sol: [`1 tane: $${n * u} : ${n} = ${u}$ TL`, `${s} tane: $${s} \\cdot ${u} = ${s * u}$ TL`],
        });
      }
      if (lv === 2) {
        const l = r.int(2, 8);
        const per = r.int(8, 15);
        const m = r.int(2, 9);
        return numQ({
          text: `Bir araç ${l} litre benzinle ${l * per} km gidiyor. Aynı araç ${l * m} litre ile kaç km gider?`,
          ans: l * m * per,
          unit: 'km',
          wrong: [l * per + l * m, m * per, l * per * l * m, l * m + per],
          sol: [`1 litre: $${l * per} : ${l} = ${per}$ km`, `${l * m} litre: $${l * m} \\cdot ${per} = ${l * m * per}$ km`],
        });
      }
      const d = r.pick([2, 3, 5, 6, 9, 10, 15, 18]);
      const L = r.int(2, 9);
      return numQ({
        text: `Bir musluk ${d} dakikada ${L * 4} litre su akıtıyor. Aynı musluk 1,5 saatte (90 dakikada) kaç litre su akıtır?`,
        ans: (90 / d) * L * 4,
        unit: 'litre',
        wrong: [(60 / d) * L * 4, L * 4 + 90 - d, (L * 4 * 90) / (d * 2), 90 * L * 4],
        sol: [`1,5 saat $= 90$ dakika.`, `Süre $\\dfrac{90}{${d}} = ${90 / d}$ kat arttı.`, `Su da $${90 / d}$ kat artar: $${90 / d} \\cdot ${L * 4} = ${(90 / d) * L * 4}$ litre.`],
      });
    },
    // cross multiplication
    (r, lv) => {
      if (lv === 3) {
        const a = r.int(2, 7);
        const b = r.int(a + 1, a + 6);
        const t = r.int(2, 6);
        const x = a * t;
        const d = t * (b - a);
        return numQ({
          text: `$\\dfrac{x}{${a}} = \\dfrac{x + ${d}}{${b}}$ orantısında $x$ kaçtır?`,
          ans: x,
          wrong: [d, x + d, a * d, x + a],
          sol: [`İçler dışlar: $${b}x = ${a}(x + ${d})$`, `$${b}x = ${a}x + ${a * d}$`, `$${b - a}x = ${a * d}$`, `$x = ${x}$`],
        });
      }
      const [p, q] = coprimePair(r, 6);
      const s1 = r.int(1, 5);
      const s2 = r.int(1, 8);
      const v = [p * s1, q * s1, p * s2, q * s2];
      const i = lv === 1 ? 3 : r.int(0, 3);
      const shown = v.map((e, j) => (j === i ? 'x' : tex(e)));
      const others = [v[(i + 1) % 4], v[(i + 2) % 4], v[(i + 3) % 4]];
      return numQ({
        text: `$\\dfrac{${shown[0]}}{${shown[1]}} = \\dfrac{${shown[2]}}{${shown[3]}}$ orantısında $x$ kaçtır?`,
        ans: v[i],
        wrong: [others[0], others[1], Math.abs(others[1] - others[0]), others[0] + others[1]],
        sol: [`İçler çarpımı dışlar çarpımına eşit: $${shown[0]} \\cdot ${shown[3]} = ${shown[1]} \\cdot ${shown[2]}$`, `Bilinmeyeni yalnız bırak: $x = ${v[i]}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Ters orantı
const tersOranti: Lesson = {
  id: 'ort-ters-oranti',
  goal: 'Ters orantıyı tanıyabilir, çarpımın sabit olduğunu kullanarak işçi-süre ve hız-süre problemlerini çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir boya işini 1 usta 12 günde bitiriyor. 2 usta 6 günde, 3 usta 4 günde, 4 usta 3 günde bitirir.\n\nUsta arttıkça gün azalıyor. Bu ilişkiye **ters orantı** denir.',
      viz: { t: 'chart', kind: 'bar', unit: 'gün', data: [{ label: '1 usta', value: 12 }, { label: '2 usta', value: 6 }, { label: '3 usta', value: 4 }, { label: '4 usta', value: 3 }] },
    },
    {
      k: 'explain',
      text: 'Ters orantıda biri 2 kat olunca öbürü yarıya iner. 3 kat olunca üçte birine iner.\n\nİki niceliğin **çarpımı hep aynı** kalır.',
      viz: {
        t: 'dyn',
        param: { label: 'Usta sayısı', min: 1, max: 12, value: 3 },
        view: (v) => ({
          t: 'plot',
          x: [0, 12],
          y: [0, 12],
          fns: [{ f: (x) => 12 / x, from: 1, dash: true, tone: 'dim' }],
          areas: [{ f: () => 12 / v, from: 0, to: v, tone: 'acc' }],
          pts: [{ x: v, y: 12 / v, tone: 'acc' }],
          tick: 2,
          xLabel: 'usta',
          yLabel: 'gün',
        }),
        caption: (v) => `Dikdörtgenin eni ${v} usta, boyu $12 : ${v} ${approx(12 / v)}$ gün. Alan hep $12$: usta $\\times$ gün $= 12$.`,
        play: true,
      },
      rule: 'Ters orantıda biri $k$ kat olunca öbürü $k$ kat azalır (böl). Çarpım sabittir.',
    },
    {
      k: 'quiz',
      text: 'Bir yol 60 km/sa hızla 4 saatte alınıyor. Hız 120 km/sa olursa süre kaç saat olur?',
      viz: { t: 'plot', x: [0, 130], y: [0, 5], areas: [{ f: () => 4, from: 0, to: 60, tone: 'acc' }], vlines: [120], texts: [{ at: [30, 2], s: '60 · 4' }, { at: [120, 4.5], s: '?', tone: 'warn' }], tick: 20, xLabel: 'hız', yLabel: 'saat' },
      options: ['$8$ saat', '$6$ saat', '$2$ saat', '$4$ saat'],
      answer: 2,
      why: 'Hız 2 kat oldu. Ters orantıda süre yarıya iner: $4 : 2 = 2$ saat. Çarpım sabit: $60 \\cdot 4 = 120 \\cdot 2 = 240$.',
    },
    {
      k: 'explain',
      text: 'Ters orantıda $x \\cdot y = k$ sabittir. Buradan $y = \\dfrac{k}{x}$ çıkar.\n\nSürgüyle $k$\'yi değiştir: $x$ büyürken $y$ hep küçülür.',
      viz: {
        t: 'dyn',
        param: { label: 'Çarpım $k$', min: 2, max: 12, value: 6 },
        view: (v) => ({ t: 'plot', x: [0, 12], y: [0, 12], fns: [{ f: (x) => v / x, label: `y = ${v}/x`, from: 1, tone: 'acc' }], pts: [{ x: 1, y: v, tone: 'acc' }, { x: 2, y: v / 2, tone: 'info' }], tick: 2 }),
        caption: (v) => `$x \\cdot y = ${v}$. $x = 2$ iken $y = ${tex(v / 2)}$.`,
        play: true,
      },
      rule: 'Ters orantıda $x \\cdot y = k$ sabittir; $y = \\dfrac{k}{x}$.',
    },
    {
      k: 'example',
      text: '6 işçi bir işi 10 günde bitiriyor. Aynı işi 15 işçi kaç günde bitirir?',
      viz: { t: 'table', head: ['İşçi', 'Gün', 'Çarpım'], rows: [['6', '10', { s: '60', tone: 'ok' }], ['15', { s: '?', tone: 'warn' }, { s: '60', tone: 'ok' }]] },
      lines: ['İşçi sayısı ile gün ters orantılı: çarpım sabit.', 'Sabit: $k = 6 \\cdot 10 = 60$', '$15 \\cdot y = 60$', '$y = 60 : 15 = 4$ gün.'],
    },
    {
      k: 'explain',
      text: 'Çarpım neden sabit? İş miktarı değişmez. Her işçi günde aynı işi yapar. Toplam iş $=$ işçi sayısı $\\times$ gün sayısı.\n\nİş aynı kaldığı için çarpım da aynı kalır. Yol $=$ hız $\\times$ süre için de böyledir.',
      viz: { t: 'grid', w: 12, h: 4, rects: [{ x: 0, y: 0, w: 3, h: 4, label: '3 × 4', tone: 'acc' }, { x: 5, y: 0, w: 6, h: 2, label: '6 × 2', tone: 'info' }], note: 'Her kare: 1 işçinin 1 günlük işi. İkisi de 12 kare.' },
    },
    {
      k: 'input',
      text: '12 işçi bir duvarı 8 günde örüyor. Aynı duvarı 16 işçi kaç günde örer?',
      viz: { t: 'table', head: ['İşçi', 'Gün'], rows: [['12', '8'], ['16', { s: '?', tone: 'warn' }]] },
      answer: 6,
      unit: 'gün',
      hints: ['Çarpımı bul: işçi $\\cdot$ gün.', '$12 \\cdot 8$ sabit. $16 \\cdot y$ da aynı sayıya eşit.'],
      solution: '$12 \\cdot 8 = 96$. $16 \\cdot y = 96$ ise $y = 6$ gün.',
    },
    {
      k: 'explain',
      text: 'Ters orantının grafiği doğru değil, **eğridir**. Noktalar $(2, 6)$, $(3, 4)$, $(4, 3)$, $(6, 2)$: hepsinde çarpım $12$.\n\n$x$ ya da $y$ hiçbir zaman $0$ olmaz. Eğri eksenlere yaklaşır ama değmez.',
      viz: {
        t: 'plot',
        x: [0, 12],
        y: [0, 12],
        fns: [{ f: (x) => 12 / x, label: 'y = 12/x', from: 1, tone: 'acc' }],
        pts: [{ x: 2, y: 6, label: '(2; 6)' }, { x: 3, y: 4, label: '(3; 4)' }, { x: 4, y: 3, label: '(4; 3)' }, { x: 6, y: 2, label: '(6; 2)' }],
        tick: 2,
      },
      rule: 'Ters orantının grafiği orijinden geçmeyen bir eğridir.',
    },
    {
      k: 'quiz',
      text: 'Hangisi **ters** orantıdır?',
      options: ['Alınan elma sayısı ile ödenen para', 'Bir kişinin yaşı ile boyu', 'Sabit hızla gidilen yol ile süre', 'Aynı yolu alan araçların hızı ile süresi'],
      answer: 3,
      why: 'Yol sabitse hız $\\times$ süre sabittir: hız artınca süre azalır. Elma ile para ve sabit hızda yol ile süre doğru orantıdır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Biri artarken öbürü azalıyorsa her zaman ters orantı olmaz.\n\nToplamı $10$ olan iki sayı: $x = 2$, $y = 8$ ise çarpım $16$; $x = 4$, $y = 6$ ise $24$.\n\nTest: çarpım sabit mi? Burada değil.',
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: 1, max: 9, value: 2 },
        view: (v) => ({ t: 'grid', w: 10, h: 9, rects: [{ x: 0, y: 0, w: v, h: 10 - v, tone: 'err', label: `${v} × ${10 - v}` }] }),
        caption: (v) => `$x = ${v}$, $y = ${10 - v}$: $x \\cdot y = ${v * (10 - v)}$ kare. Çarpım değişiyor; ters orantı değil.`,
        play: true,
      },
    },
    {
      k: 'input',
      text: 'Hızı 40 km/sa olan bir araç yolu 6 saatte alıyor. Hızı 60 km/sa olursa yolu kaç saatte alır?',
      viz: { t: 'table', head: ['Hız (km/sa)', 'Süre (saat)'], rows: [['40', '6'], ['60', { s: '?', tone: 'warn' }]] },
      answer: 4,
      unit: 'saat',
      hints: ['Yol sabit: hız $\\cdot$ süre sabit.', '$40 \\cdot 6$ kaç yapar?'],
      solution: '$40 \\cdot 6 = 240$ km. $60 \\cdot y = 240$ ise $y = 4$ saat.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 250 dolayı',
      who: 'Arşimedes',
      viz: {
        t: 'geo',
        pts: { L: [-2, 0], R: [3, 0], O: [0, 0], E: [-0.4, -0.7], F: [0.4, -0.7], A: [-2.4, 0], B: [-1.6, 0], C: [-1.6, 0.9], D: [-2.4, 0.9], K: [2.7, 0], M: [3.3, 0], N: [3.3, 0.6], P: [2.7, 0.6] },
        polys: [{ p: 'OFE', fill: 'dim' }, { p: 'ABCD', fill: 'acc' }, { p: 'KMNP', fill: 'info' }],
        segs: [{ s: 'LO', label: '2 m' }, { s: 'OR', label: '3 m' }],
        hide: ['L', 'R', 'O', 'E', 'F', 'A', 'B', 'C', 'D', 'K', 'M', 'N', 'P'],
        texts: [{ at: [-2, 1.4], s: '3 kg', tone: 'acc' }, { at: [3, 1.1], s: '2 kg', tone: 'info' }],
        note: '3 kg · 2 m = 2 kg · 3 m: denge.',
      },
      text: 'Arşimedes kaldıracı inceledi. Dayanak noktasının iki yanında ağırlık ile kol uzunluğunun çarpımı eşit olunca denge kurulur.\n\nYani ağırlık ile kol uzunluğu ters orantılıdır. Ağır yükü uzun bir kolla küçük bir kuvvetle kaldırabilirsin.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Tahterevallide ağır çocuk dayanağa yakın oturursa denge kurulur. Daha çok işçi işi daha kısa sürede bitirir. Aynı yolu hızlı giden daha az zaman harcar.\n\nBisikletin vitesi de böyle çalışır: pedal bir kere dönerken tekerlek kaç kere döner, buna göre kuvvet değişir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      viz: {
        t: 'plot',
        x: [0, 6],
        y: [0, 12],
        fns: [{ f: (x) => 2 * x, label: 'doğru: y = 2x', tone: 'info' }, { f: (x) => 12 / x, from: 1, label: 'ters: y = 12/x', tone: 'acc' }],
        tick: 2,
        legend: 'tr',
      },
      text: '- Ters orantıda biri artınca öbürü azalır; çarpım sabittir.\n- $x \\cdot y = k$, $y = \\dfrac{k}{x}$.\n- Grafik orijinden geçmeyen eğridir.\n\nKarıştırma: **doğru orantı** ($\\dfrac{y}{x}$ sabit) ile **ters orantı** ($x \\cdot y$ sabit).',
    },
  ],
  gens: [
    // workers and days
    (r, lv) => {
      const n = r.int(2, 9) * (lv === 1 ? 2 : 1);
      const d = r.int(3, 12);
      const k = n * d;
      const divs = [] as number[];
      for (let m = 1; m <= k; m++) if (k % m === 0 && m !== n && m <= 40) divs.push(m);
      if (lv === 1) {
        const m = r.pick(divs.filter((e) => e !== d));
        return numQ({
          text: `${n} işçi bir işi ${d} günde bitiriyor. Aynı işi ${m} işçi kaç günde bitirir?`,
          ans: k / m,
          unit: 'gün',
          wrong: [d + (m - n), d * m, k + m, d],
          sol: [`İşçi $\\times$ gün sabit: $${n} \\cdot ${d} = ${k}$`, `$${m} \\cdot y = ${k}$`, `$y = ${k / m}$ gün`],
        });
      }
      if (lv === 2) {
        const days = divs.filter((e) => e < d && k / e > n);
        const m = days.length ? r.pick(days) : d - 1;
        const need = k / m;
        if (!Number.isInteger(need)) throw new Error('not whole');
        return numQ({
          text: `${n} işçi bir işi ${d} günde bitiriyor. Aynı işi ${m} günde bitirmek için kaç işçi daha gerekir?`,
          ans: need - n,
          wrong: [need, n * m, d - m, k - n],
          sol: [`İşçi $\\times$ gün sabit: $${n} \\cdot ${d} = ${k}$`, `${m} günde bitirmek için: $x \\cdot ${m} = ${k}$, $x = ${need}$ işçi`, `Gereken ek işçi: $${need} - ${n} = ${need - n}$`],
        });
      }
      const fewer = divs.filter((e) => e < n);
      const m = fewer.length ? r.pick(fewer) : 1;
      return numQ({
        text: `${n} işçi bir işi ${d} günde bitirecek. İşçilerden ${n - m} tanesi gelmediği için işi ${m} işçi yapıyor. İş kaç gün gecikir?`,
        ans: k / m - d,
        wrong: [k / m, d + (m - n), n - m, k / m + d],
        sol: [`Toplam iş: $${n} \\cdot ${d} = ${k}$ işçi-gün`, `${m} işçiyle süre: $${k} : ${m} = ${k / m}$ gün`, `Gecikme: $${k / m} - ${d} = ${k / m - d}$ gün`],
      });
    },
    // speed and time
    (r, lv) => {
      const speeds = [30, 40, 45, 60, 72, 90, 120];
      const D = r.pick([360, 720]);
      const ok = speeds.filter((s) => D % s === 0);
      const v1 = r.pick(ok.slice(0, ok.length - 1));
      const v2 = r.pick(ok.filter((s) => s > v1));
      const t1 = D / v1;
      const t2 = D / v2;
      if (lv === 1)
        return numQ({
          text: `Bir araç ${v1} km/sa hızla bir yolu ${t1} saatte alıyor. Hızı ${v2} km/sa olursa aynı yolu kaç saatte alır?`,
          ans: t2,
          unit: 'saat',
          wrong: [t1 + 1, t1 - 1, t1 * 2, t2 + 1],
          sol: [`Yol sabit: $${v1} \\cdot ${t1} = ${D}$ km`, `$${v2} \\cdot y = ${D}$`, `$y = ${t2}$ saat`],
        });
      if (lv === 2)
        return numQ({
          text: `Bir araç ${v1} km/sa hızla bir yolu ${t1} saatte alıyor. Hızı ${v2} km/sa olursa yolculuk kaç dakika kısalır?`,
          ans: (t1 - t2) * 60,
          unit: 'dakika',
          wrong: [t1 - t2, t2 * 60, t1 * 60, (v2 - v1)],
          sol: [`Yol: $${v1} \\cdot ${t1} = ${D}$ km`, `Yeni süre: $${D} : ${v2} = ${t2}$ saat`, `Fark: $${t1} - ${t2} = ${t1 - t2}$ saat $= ${(t1 - t2) * 60}$ dakika`],
        });
      return numQ({
        text: `Bir yol ${v1} km/sa hızla ${t1} saatte alınıyor. Aynı yolu ${t2} saatte almak için hız kaç km/sa artırılmalıdır?`,
        ans: v2 - v1,
        unit: 'km/sa',
        wrong: [v2, v1 + v2, t1 - t2, D / t1 + t2],
        sol: [`Yol: $${v1} \\cdot ${t1} = ${D}$ km`, `Gereken hız: $${D} : ${t2} = ${v2}$ km/sa`, `Artış: $${v2} - ${v1} = ${v2 - v1}$ km/sa`],
      });
    },
    // table with a missing value (x * y = k)
    (r, lv) => {
      if (lv <= 2) {
        const k = r.pick([12, 24, 36, 48, 60]);
        const xs = [1, 2, 3, 4, 6, 12].filter((e) => k % e === 0 && e < 13);
        const a = r.pick(xs);
        const b = r.pick(xs.filter((e) => e !== a));
        if (lv === 1)
          return numQ({
            text: 'Tabloda $x$ ile $y$ ters orantılıdır. $?$ yerine ne gelir?',
            viz: { t: 'table', head: ['$x$', '$y$'], rows: [[tex(a), tex(k / a)], [tex(b), '?']] },
            ans: k / b,
            wrong: [(k / a) + (b - a), (k / a) * b / a, k, b],
            sol: [`Çarpım sabit: $${a} \\cdot ${k / a} = ${k}$`, `$${b} \\cdot y = ${k}$`, `$y = ${k / b}$`],
          });
        return numQ({
          text: `$x$ ile $y$ ters orantılıdır. $x = ${a}$ iken $y = ${k / a}$ ise $y = ${k / b}$ iken $x$ kaçtır?`,
          ans: b,
          wrong: [a, k, k / a, (k / b) + (a - k / a)],
          sol: [`Çarpım sabit: $${a} \\cdot ${k / a} = ${k}$`, `$x \\cdot ${k / b} = ${k}$`, `$x = ${b}$`],
        });
      }
      const p = r.int(2, 4);
      const q = r.int(p + 1, 6);
      const s = r.int(2, 5);
      const t = r.int(2, 6);
      const a1 = p * s;
      const a2 = q * s;
      const b1 = q * t;
      const b2 = p * t;
      return numQ({
        text: `$a$ ile $b$ ters orantılıdır. $a$ sayısı ${a1} iken $${tex(b1)}$ olan $b$ değeri, $a = ${a2}$ iken kaç azalır?`,
        ans: b1 - b2,
        wrong: [b2, b1, a2 - a1, b1 + (a2 - a1)],
        sol: [`Çarpım sabit: $${a1} \\cdot ${b1} = ${a1 * b1}$`, `$${a2} \\cdot b = ${a1 * b1}$, $b = ${b2}$`, `Azalma: $${b1} - ${b2} = ${b1 - b2}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Ölçek
const olcek: Lesson = {
  id: 'ort-olcek',
  goal: 'Ölçeği okuyabilir, haritadaki uzunluktan gerçek uzunluğu (ve tersini) hesaplayabilir, ölçeği bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [8, 0], C: [8, 4], D: [4, 7], E: [0, 4], F: [10, 0], G: [12, 0], H: [12, 1], I: [11, 1.75], J: [10, 1] },
        polys: [{ p: 'ABCDE', fill: 'info' }, { p: 'FGHIJ', fill: 'acc' }],
        segs: [{ s: 'AB', label: '8 birim' }, { s: 'FG', label: '2 birim' }],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'],
        texts: [{ at: [4, 3], s: 'gerçek' }, { at: [11, 3], s: 'harita', tone: 'acc' }],
        note: 'Her uzunluk 4\'te 1\'ine iner: ölçek 1 : 4.',
      },
      text: 'Türkiye bin kilometreden uzun, ama haritası bir kâğıda sığar. Harita bunu nasıl yapar?\n\nHer uzunluğu **aynı oranda** küçültür. Bu orana **ölçek** denir. Ölçeği bilirsen haritadan gerçek uzaklığı hesaplarsın.',
    },
    {
      k: 'explain',
      text: 'Ölçek, haritadaki uzunluğun gerçek uzunluğa oranıdır. $1 : 100\\,000$ ölçeği şunu söyler: haritada 1 cm, gerçekte $100\\,000$ cm\'dir.\n\nHaritadaki uzunluğu değiştir.',
      viz: {
        t: 'dyn',
        param: { label: 'Haritada (cm)', min: 1, max: 8, value: 3, unit: 'cm' },
        view: (v) => ({ t: 'ruler', max: 10, from: 0, to: v, unit: 'cm' }),
        caption: (v) => `Ölçek $1 : 100\\,000$. Gerçekte $${tex(v * 100000)}$ cm $= ${v}$ km.`,
        play: true,
      },
      rule: 'Ölçek $1 : n$ ise gerçek uzunluk, haritadaki uzunluğun $n$ katıdır.',
    },
    {
      k: 'quiz',
      text: 'Ölçek $1 : 500$. Haritada 3 cm olan uzaklık gerçekte kaç cm?',
      viz: { t: 'ruler', max: 10, from: 0, to: 3, unit: 'cm' },
      options: ['$503$', '$1\\,500$', '$150$', '$167$'],
      answer: 1,
      why: 'Gerçek uzunluk, haritadakinin $500$ katıdır: $3 \\cdot 500 = 1\\,500$ cm. $167$ değeri $500 : 3$ bölmesinden çıkar; yanlış yöndür.',
    },
    {
      k: 'explain',
      text: 'Gerçek uzunluk cm cinsinden çok büyük çıkar. Birim çevir:\n\n- cm $\\to$ m: $100$\'e böl\n- m $\\to$ km: $1000$\'e böl\n- cm $\\to$ km: $100\\,000$\'e böl',
      viz: { t: 'table', head: ['Birim', 'Eşiti'], rows: [['1 m', '100 cm'], ['1 km', '1 000 m'], ['1 km', '100 000 cm']] },
      rule: '$1$ m $= 100$ cm, $1$ km $= 1000$ m $= 100\\,000$ cm.',
    },
    {
      k: 'example',
      text: 'Ölçek $1 : 250\\,000$. Haritada 6 cm olan yol gerçekte kaç km?',
      viz: { t: 'numline', min: 0, max: 6, step: 2, tickText: [{ x: 0, s: '0' }, { x: 2, s: '5 km' }, { x: 4, s: '10 km' }, { x: 6, s: '15 km' }], jumps: [{ from: 0, to: 6, label: '6 cm' }], ranges: [{ from: 0, to: 6, tone: 'acc' }] },
      lines: ['Gerçek uzunluk, haritadakinin $250\\,000$ katı.', '$6 \\cdot 250\\,000 = 1\\,500\\,000$ cm', 'cm\'yi km\'ye çevirmek için $100\\,000$\'e böl.', '$1\\,500\\,000 : 100\\,000 = 15$', 'Gerçek uzaklık $15$ km.'],
    },
    {
      k: 'input',
      text: 'Ölçek $1 : 50\\,000$. Haritada 8 cm olan uzaklık gerçekte kaç km?',
      viz: { t: 'ruler', max: 10, from: 0, to: 8, unit: 'cm' },
      answer: 4,
      unit: 'km',
      hints: ['Önce gerçek uzunluğu cm bul: $8 \\cdot 50\\,000$.', 'Sonra $100\\,000$\'e böl.'],
      solution: '$8 \\cdot 50\\,000 = 400\\,000$ cm. $400\\,000 : 100\\,000 = 4$ km.',
    },
    {
      k: 'explain',
      text: 'Ölçeği de bulabilirsin. Haritada 5 cm, gerçekte 25 km olsun.\n\nÖnce ikisini cm yap: 25 km $= 2\\,500\\,000$ cm. Oran: $5 : 2\\,500\\,000$. İki sayıyı $5$\'e bölersen $1 : 500\\,000$ çıkar.',
      viz: { t: 'table', head: ['', 'Harita', 'Gerçek'], rows: [['Verilen', '5 cm', '25 km'], ['cm ile', '5', '2 500 000'], ['$5$\'e böl', { s: '1', tone: 'ok' }, { s: '500 000', tone: 'ok' }]] },
      rule: 'Ölçeği bulmak için iki uzunluğu cm yap, haritadaki sayıyı 1 yapacak şekilde böl.',
    },
    {
      k: 'quiz',
      text: 'Haritada 4 cm, gerçekte 2 km olan bir yolun ölçeği nedir?',
      viz: { t: 'ruler', max: 10, from: 0, to: 4, unit: 'cm' },
      options: ['$1 : 5\\,000$', '$1 : 500\\,000$', '$1 : 50\\,000$', '$1 : 200\\,000$'],
      answer: 2,
      why: '$2$ km $= 200\\,000$ cm. Oran $4 : 200\\,000$. İki sayıyı $4$\'e böl: $1 : 50\\,000$. $1 : 200\\,000$, 4\'e bölmeyi unutmaktan çıkar.',
    },
    {
      k: 'explain',
      text: 'Harita gerçeği **küçültür**: $1 : n$ ve $n > 1$. Bir böcek çizimi ise gerçeği **büyütür**: $10 : 1$ ölçeği, çizimde 10 cm olanın gerçekte 1 cm olduğunu söyler.\n\nÖlçekteki ilk sayı çizimi, ikinci sayı gerçeği gösterir.',
      viz: { t: 'table', head: ['Ölçek', 'Çizim', 'Gerçek', 'Anlamı'], rows: [['$1 : 1000$', '1 cm', '1 000 cm', { s: 'Küçültme', tone: 'info' }], ['$10 : 1$', '10 cm', '1 cm', { s: 'Büyütme', tone: 'acc' }]] },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      viz: {
        t: 'dyn',
        param: { label: 'Ölçekteki $n$ (bin)', min: 10, max: 100, step: 10, value: 10 },
        view: (v) => ({ t: 'ruler', max: 10, from: 0, to: 100 / v, unit: 'cm' }),
        caption: (v) => `Ölçek $1 : ${tex(v * 1000)}$. Gerçekte 1 km olan yol haritada $${tex(100000)} : ${tex(v * 1000)} ${approx(100 / v)}$ cm.`,
        play: true,
      },
      text: 'Ölçeğin ikinci sayısı büyüdükçe harita gerçeği daha çok küçültür. $1 : 1000$ haritası bir mahalleyi ayrıntılı gösterir. $1 : 1\\,000\\,000$ haritası bir ülkeyi gösterir ama ayrıntı azdır.\n\nHesapta önce hep cm ile çalış; en sonda km yap.',
    },
    {
      k: 'input',
      text: 'Haritada 2 cm olan bir uzaklık gerçekte 5 km. Ölçek $1 : ?$ olduğuna göre $?$ yerine hangi sayı gelir?',
      viz: { t: 'ruler', max: 10, from: 0, to: 2, unit: 'cm' },
      answer: 250000,
      hints: ['5 km kaç cm eder?', '$500\\,000$ cm gerçek uzunluk. Haritadaki 2 cm\'i 1 yapmak için ikisini 2\'ye böl.'],
      solution: '$5$ km $= 500\\,000$ cm. $2 : 500\\,000 = 1 : 250\\,000$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1795 – 1799',
      who: 'Fransa',
      text: 'Fransa\'da her şehrin ölçüsü farklıydı. Devrimden sonra ortak bir sistem kuruldu. Metre, kutuptan ekvatora uzaklığın on milyonda biri olarak tanımlandı.\n\nBirimler onar onar büyür: milimetre, santimetre, metre, kilometre. Türkiye bu sisteme 1931\'de yasayla geçti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'table', head: ['Ölçek', 'Gerçek', 'Model'], rows: [['$1 : 100$', '10 m bina', '10 cm'], ['$1 : 64$', '4 m araba', '6,25 cm'], [{ s: '$100 : 1$', tone: 'acc' }, '0,1 mm böcek', '1 cm']] },
      text: 'Telefonundaki harita uygulaması yakınlaştırdıkça ölçeği değiştirir. Mimarlar binanın maketini $1 : 100$ gibi bir ölçekle yapar. Oyuncak arabalar çoğu kez $1 : 64$ ölçeğindedir.\n\nMikroskop görüntüsü ise gerçeği büyütür.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Ölçek $=$ haritadaki uzunluk $:$ gerçek uzunluk.\n- $1 : n$ ölçeğinde gerçek uzunluk, haritadakinin $n$ katıdır.\n- $100\\,000$ cm $= 1$ km.\n\nKarıştırma: **küçültme** ($1 : n$) ile **büyütme** ($n : 1$).',
    },
  ],
  gens: [
    // map length -> real length
    (r, lv) => {
      if (lv === 1) {
        const k = r.pick([100, 200, 500, 1000]);
        const d = r.int(2, 12);
        return numQ({
          text: `Ölçek $1 : ${tex(k)}$. Haritada ${d} cm olan uzaklık gerçekte kaç metredir?`,
          ans: (d * k) / 100,
          unit: 'm',
          wrong: [d * k, (d * k) / 1000, d + k / 100, (d * k) / 10],
          sol: [`Gerçek uzunluk: $${d} \\cdot ${tex(k)} = ${tex(d * k)}$ cm`, `cm'yi m'ye çevir: $100$'e böl.`, `$${tex(d * k)} : 100 = ${tex((d * k) / 100)}$ m`],
        });
      }
      let k = r.pick([25000, 50000, 100000, 200000]);
      let d = r.int(2, 9);
      while (!Number.isInteger((d * k) / 100000)) {
        k = r.pick([25000, 50000, 100000, 200000]);
        d = r.int(2, 9);
      }
      if (lv === 2)
        return numQ({
          text: `Ölçek $1 : ${tex(k)}$. Haritada ${d} cm olan uzaklık gerçekte kaç km'dir?`,
          ans: (d * k) / 100000,
          unit: 'km',
          wrong: [(d * k) / 1000, d * k, (d * k) / 10000, k / 100000 + d],
          sol: [`Gerçek uzunluk: $${d} \\cdot ${tex(k)} = ${tex(d * k)}$ cm`, `cm'yi km'ye çevir: $100\\,000$'e böl.`, `$${tex(d * k)} : 100\\,000 = ${tex((d * k) / 100000)}$ km`],
        });
      let e = r.int(2, 9);
      while (!Number.isInteger(((d + e) * k) / 100000)) e = r.int(2, 9);
      const km = ((d + e) * k) / 100000;
      return numQ({
        text: `Ölçek $1 : ${tex(k)}$. Bir yol haritada iki parçadan oluşuyor: ${d} cm ve ${e} cm. Yolun gerçek uzunluğu kaç km'dir?`,
        ans: km,
        unit: 'km',
        wrong: [(d * k) / 100000 + e, ((d + e) * k) / 1000, (d + e) * k, (d * e * k) / 100000],
        sol: [`Haritadaki toplam: $${d} + ${e} = ${d + e}$ cm`, `Gerçek: $${d + e} \\cdot ${tex(k)} = ${tex((d + e) * k)}$ cm`, `$100\\,000$'e böl: $${tex(km)}$ km`],
      });
    },
    // real length -> map length
    (r, lv) => {
      if (lv === 1) {
        const k = r.pick([100, 200, 500, 1000]);
        const d = r.int(2, 12);
        const m = (d * k) / 100;
        return numQ({
          text: `Ölçek $1 : ${tex(k)}$. Gerçekte ${m} m olan bir uzunluk haritada kaç cm olur?`,
          ans: d,
          unit: 'cm',
          wrong: [m * k, m / k, d * 100, m * 100],
          sol: [`Gerçek uzunluk: ${m} m $= ${tex(m * 100)}$ cm`, `Haritada: $${tex(m * 100)} : ${tex(k)} = ${d}$ cm`],
        });
      }
      let k = r.pick([25000, 50000, 100000, 200000]);
      let d = r.int(2, 12);
      while (!Number.isInteger((d * k) / 100000)) {
        k = r.pick([25000, 50000, 100000, 200000]);
        d = r.int(2, 12);
      }
      const km = (d * k) / 100000;
      if (lv === 2)
        return numQ({
          text: `Ölçek $1 : ${tex(k)}$. Gerçekte ${km} km olan bir uzaklık haritada kaç cm olur?`,
          ans: d,
          unit: 'cm',
          wrong: [km * k, km * 1000 / k, km * 100000, d * 10],
          sol: [`Gerçek uzunluk: ${km} km $= ${tex(km * 100000)}$ cm`, `Haritada: $${tex(km * 100000)} : ${tex(k)} = ${d}$ cm`],
        });
      const k2 = r.pick([20000, 50000, 100000]);
      const dd = r.int(3, 12);
      const m = (dd * k2) / 100;
      const txt = m % 1000 === 0 ? `${m / 1000} km` : `${Math.floor(m / 1000)} km ${m % 1000} m`;
      return numQ({
        text: `Ölçek $1 : ${tex(k2)}$. Gerçekte ${txt} olan bir uzaklık haritada kaç cm olur?`,
        ans: dd,
        unit: 'cm',
        wrong: [m * 100, dd * 10, m / k2, m],
        sol: [`Gerçek uzunluk: ${txt} $= ${tex(m)}$ m $= ${tex(m * 100)}$ cm`, `Haritada: $${tex(m * 100)} : ${tex(k2)} = ${dd}$ cm`],
      });
    },
    // find the scale
    (r, lv) => {
      if (lv === 3) {
        const f = r.pick([5, 10, 20, 25, 40]);
        const mm = r.int(2, 9);
        const cm = (f * mm) / 10;
        if (!Number.isInteger(cm)) return olcekFallback(r);
        return mcq({
          text: `Bir böceğin çizimi ${cm} cm. Gerçek boyu ${mm} mm. Çizimin ölçeği nedir?`,
          right: `$${f} : 1$`,
          wrong: [`$1 : ${f}$`, `$${f * 10} : 1$`, `$${f / 5} : 1$`, `$1 : ${f * 10}$`],
          sol: [`Çizim: ${cm} cm $= ${cm * 10}$ mm`, `Oran: $${cm * 10} : ${mm}$`, `İki sayıyı $${mm}$ ile böl: $${f} : 1$ (büyütme)`],
        });
      }
      return olcekFallback(r, lv);
    },
  ],
};

function olcekFallback(r: Rng, lv: 1 | 2 | 3 = 1) {
  const fmt = (n: number) => `$1 : ${tex(n)}$`;
  if (lv === 1) {
    const d = r.int(2, 8);
    const k = r.pick([100, 200, 500, 1000]);
    const m = (d * k) / 100;
    return mcq({
      text: `Haritada ${d} cm olan uzaklık gerçekte ${m} m'dir. Haritanın ölçeği nedir?`,
      right: fmt(k),
      wrong: [fmt(k * 10), fmt(k / 10), fmt(m), fmt(k * 100)],
      sol: [`${m} m $= ${tex(m * 100)}$ cm`, `Oran: $${d} : ${tex(m * 100)}$`, `İki sayıyı $${d}$ ile böl: $1 : ${tex(k)}$`],
    });
  }
  let k = r.pick([25000, 50000, 100000, 200000]);
  let d = r.int(2, 8);
  while (!Number.isInteger((d * k) / 100000)) {
    k = r.pick([25000, 50000, 100000, 200000]);
    d = r.int(2, 8);
  }
  const km = (d * k) / 100000;
  return mcq({
    text: `Haritada ${d} cm olan uzaklık gerçekte ${km} km'dir. Haritanın ölçeği nedir?`,
    right: fmt(k),
    wrong: [fmt(k * 10), fmt(k / 10), fmt(km * 1000), fmt(km * d)],
    sol: [`${km} km $= ${tex(km * 100000)}$ cm`, `Oran: $${d} : ${tex(km * 100000)}$`, `İki sayıyı $${d}$ ile böl: $1 : ${tex(k)}$`],
  });
}

export default [oran, dogruOranti, tersOranti, olcek] satisfies Lesson[];
