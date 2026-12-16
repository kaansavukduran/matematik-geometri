// İleri · Topoloji ve yeni geometriler
import type { Geo, Lesson, Plot, Tone } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, tex } from '../../core/num';

// ---------------------------------------------------------------- Topoloji
// objects and their number of holes (genus)
const OBJECTS: [string, number][] = [
  ['bir futbol topu', 0],
  ['bir kase', 0],
  ['kulpsuz bir bardak', 0],
  ['bir tabak', 0],
  ['kulplu bir çay fincanı', 1],
  ['bir simit', 1],
  ['bir yüzük', 1],
  ['bir pipet', 1],
  ['tek kulplu bir kova', 1],
  ['iki kulplu bir tencere', 2],
  ['bir gözlük çerçevesi (camsız)', 2],
  ['bir makas (iki parmak halkası olan)', 2],
];

// loops (closed rings) of capital letters drawn in a plain font
const LOOPS: Record<string, number> = { A: 1, B: 2, D: 1, O: 1, P: 1, R: 1 };
const loopsOf = (w: string) => [...w].reduce((s, ch) => s + (LOOPS[ch] ?? 0), 0);
const WORDS = ['ODA', 'BABA', 'ARABA', 'DOKTOR', 'ROBOT', 'KAPAK', 'DAMLA', 'PARA', 'DERE', 'BAHAR', 'DOLAP', 'PERDE', 'TOPRAK', 'BALON', 'DEFTER', 'RADAR', 'BORAN', 'ODUN'];

type P2 = [number, number];
type V3 = [number, number, number];
const TAU = 2 * Math.PI;

// a closed loop that morphs from a square (f = 0) to a circle of about the same area (f = 1)
const squareToCircle =
  (f: number) =>
  (t: number): P2 => {
    const c = Math.cos(t);
    const s = Math.sin(t);
    const m = Math.max(Math.abs(c), Math.abs(s));
    return [((1 - f) * c) / m + f * 1.13 * c, ((1 - f) * s) / m + f * 1.13 * s];
  };

// a cup (body + handle) stretched step by step into a ring; the hole of the handle stays
function cupToRing(s: number): Geo {
  const f = s / 10;
  return {
    t: 'geo',
    pts: { O: [0.5 + f, 0], H: [3, 0] },
    ellipses: [
      { c: 'O', rx: 1.6 - 1.1 * f, ry: 1.8 - 1.3 * f, fill: 'acc', tone: 'acc' },
      { c: 'H', rx: 1 + f, ry: 1 + f, tone: 'acc' },
      { c: 'H', rx: 0.5 + 0.4 * f, ry: 0.5 + 0.4 * f, tone: 'warn', dash: true },
    ],
    hide: ['O', 'H'],
    texts: [{ at: [3, 0], s: 'delik', tone: 'warn' }],
  };
}

// a circle and a segment with k points taken out: the pieces are coloured in turn
const PIECE: Tone[] = ['acc', 'info', 'vio'];
function removePoints(k: number): Plot {
  const curves: NonNullable<Plot['curves']> = [];
  const pts: NonNullable<Plot['pts']> = [];
  const cx = -1.5;
  const r = 1.1;
  if (k === 0) curves.push({ p: (t) => [cx + r * Math.cos(t), r * Math.sin(t)], t: [0, TAU], tone: 'acc' });
  for (let i = 0; i < k; i++) {
    const a = Math.PI / 2 + (TAU * i) / k;
    const b = Math.PI / 2 + (TAU * (i + 1)) / k;
    const tone = i === k - 1 && i > 0 && PIECE[i % 3] === 'acc' ? 'ok' : PIECE[i % 3];
    curves.push({ p: (t) => [cx + r * Math.cos(t), r * Math.sin(t)], t: [a, b], tone });
    pts.push({ x: cx + r * Math.cos(a), y: r * Math.sin(a), open: true, tone: 'warn' });
  }
  const segs: NonNullable<Plot['segs']> = [];
  const x0 = 0.4;
  const x1 = 3.6;
  for (let i = 0; i <= k; i++) {
    const a = x0 + ((x1 - x0) * i) / (k + 1);
    const b = x0 + ((x1 - x0) * (i + 1)) / (k + 1);
    segs.push({ a: [a, 0], b: [b, 0], tone: PIECE[i % 3] });
    if (i > 0) pts.push({ x: a, y: 0, open: true, tone: 'warn' });
  }
  return {
    t: 'plot',
    x: [-2.7, 3.7],
    y: [-1.2, 1.2],
    equal: true,
    bare: true,
    curves,
    segs,
    pts,
  };
}

// a quadratic Bézier curve from a to b, pulled towards c
const bez =
  (a: P2, c: P2, b: P2) =>
  (t: number): P2 => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];

const topoloji: Lesson = {
  id: 'ileri-topoloji',
  goal: 'Topolojik denkliği açıklayabilir, delik sayısı ve "bir nokta silinince kalan parça sayısı" ile iki şeklin farklı olduğunu ispatlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Elinde yumuşak bir hamurdan yapılmış kulplu bir fincan var. Hamuru koparmadan ve yapıştırmadan yalnız esneterek bir simide çevirebilir misin?\n\nKulpun deliğine dikkat et. Tahtada oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Esnetme', min: 0, max: 10, value: 0 },
        view: cupToRing,
        caption: (s) => (s === 0 ? 'Fincan: gövde ve kulp. Kulpta bir delik var.' : s < 10 ? 'Gövde inceliyor, kulp genişliyor. Delik yerinde duruyor.' : 'Simit: gövde, halkanın bir yanı oldu. Delik yine tek.'),
        play: true,
      },
    },
    {
      k: 'explain',
      text: '**Topoloji**, şekilleri esnetince, bükünce, büzünce değişmeyen özellikleri inceler. Kesmek, delmek ve yapıştırmak yasaktır.\n\nBöyle bir dönüşümle birbirine çevrilen iki şekle **topolojik olarak denk** denir. Bu gözle kare ile çember aynıdır.',
      rule: 'İki şekil, kesmeden ve yapıştırmadan esneterek birbirine dönüştürülebiliyorsa topolojik olarak denktir.',
      viz: {
        t: 'dyn',
        param: { label: 'Esnetme', min: 0, max: 10, value: 0 },
        view: (s) => ({
          t: 'plot',
          x: [-1.6, 1.6],
          y: [-1.4, 1.4],
          equal: true,
          bare: true,
          curves: [{ p: squareToCircle(s / 10), t: [0, TAU], tone: 'acc' }],
        }),
        caption: (s) => (s === 0 ? 'Bir kare.' : s < 10 ? 'Köşeler yuvarlanıyor; hiçbir yer kesilmedi, yapıştırılmadı.' : 'Bir çember: kare ile topolojik olarak denk.'),
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Esnetme bir deliği kapatamaz, yeni delik de açamaz. Bu yüzden **delik sayısı** korunur.\n\nFincanın kulpunda bir delik var; simitte de bir delik var. Hamuru esnetince fincanın gövdesi incelir ve simidin bir yanı olur.',
      rule: 'Delik sayısı esnetmeyle değişmez: delik sayısı farklı iki şekil topolojik olarak denk olamaz.',
      viz: {
        t: 'table',
        head: ['Nesne', 'Delik'],
        rows: [
          ['top, kase, tabak', '$0$'],
          ['fincan, simit, yüzük', '$1$'],
          ['gözlük çerçevesi', '$2$'],
        ],
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi bir futbol topuyla topolojik olarak denktir?',
      options: ['Simit', 'Kulplu fincan', 'Kase', 'Yüzük', 'Gözlük çerçevesi'],
      answer: 2,
      why: 'Kase deliksizdir: kenarlarını kapatıp şişirince topa döner. Diğerlerinde en az bir delik var; esnetme deliği kapatamaz.',
    },
    {
      k: 'explain',
      text: 'Harfleri ince bir telden yapılmış gibi düşün. Bir harfi esnet: $O$ harfi $D$\'ye döner, $C$ harfi düz bir çubuğa ($I$) döner.\n\nAma $B$ iki halkalıdır. Esnetmeyle tek halkalı $O$\'ya dönmez.',
      viz: {
        t: 'table',
        head: ['Halka sayısı', 'Harfler'],
        rows: [
          ['$0$', 'C, I, L, S, U, Z'],
          ['$1$', 'D, O'],
          ['$2$', 'B'],
        ],
      },
    },
    {
      k: 'example',
      text: 'İspat: $O$ ile $I$ topolojik olarak denk değildir. Halka saymadan, başka bir değişmezle gösterelim.',
      lines: [
        '$I$ harfinin ortasından bir noktayı sil: geriye **iki** ayrı parça kalır.',
        '$O$ harfinden hangi noktayı silersen sil: geriye **tek** parça (bir yay) kalır.',
        'Diyelim ki $O$, $I$\'ya esnetilebiliyor. Esnetme noktaları noktalara götürür.',
        '$I$\'nın orta noktasına giden noktayı $O$\'dan sil. İki şekil yine denk kalmalı.',
        'Ama biri tek parça, öteki iki parça. Esnetme parçaları ne birleştirir ne ayırır.',
        'Çelişki. Demek ki $O$ ile $I$ denk değildir.',
      ],
    },
    {
      k: 'input',
      text: '$X$ harfinin iki çizgisinin kesiştiği orta noktayı silersen geriye kaç ayrı parça kalır?',
      answer: 4,
      viz: {
        t: 'plot',
        x: [-1.6, 1.6],
        y: [-1.3, 1.3],
        equal: true,
        bare: true,
        segs: [
          { a: [-1, -1], b: [1, 1], tone: 'acc' },
          { a: [-1, 1], b: [1, -1], tone: 'acc' },
        ],
        pts: [{ x: 0, y: 0, open: true, tone: 'warn' }],
      },
      hints: ['Orta noktadan kaç kol çıkıyor?', 'Silinen noktada birleşen her kol artık ayrı bir parçadır.'],
      solution: 'Orta noktadan 4 kol çıkar. Nokta silinince kollar birbirinden ayrılır: $4$ parça. Bu yüzden $X$, $T$ harfine ($3$ kol) denk değildir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Topoloji uzunluk, açı ve eğriliği görmez. Topolojide büyük daire ile küçük kare aynıdır.\n\nAma "aynı görünmek" yetmez. İki şeklin denk olmadığını söylemek için esnetmeyle değişmeyen bir özellik bul: delik sayısı, parça sayısı gibi.',
      viz: {
        t: 'dyn',
        param: { label: 'Silinen nokta', min: 0, max: 8, value: 0 },
        view: removePoints,
        caption: (k) => (k === 0 ? 'Hiç nokta silinmedi: ikisi de tek parça.' : `$${k}$ nokta silindi: çember $${k}$, doğru parçası $${k + 1}$ parça. Parça sayısı farklı: denk değiller.`),
        play: true,
      },
    },
    {
      k: 'quiz',
      text: 'Düz bir yazı tipinde hangi harf $O$ ile topolojik olarak denktir?',
      options: ['$B$', '$P$', '$C$', '$D$', '$X$'],
      answer: 3,
      why: '$D$ tek bir kapalı halkadır; esnetince $O$ olur. $B$\'de iki halka var. $P$\'de halkaya bir kuyruk bağlı: kuyruğun bağlandığı nokta silinince 2 parça kalır, $O$\'da hep 1.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1736 – 1847',
      who: 'Leonhard Euler ve Johann Listing',
      text: 'Euler, Königsberg köprüleri problemini çözerken uzunlukları attı, yalnız "neresi nereye bağlı" sorusuna baktı. Bu, topolojik düşüncenin ilk örneklerindendir.\n\n"Topoloji" adını Listing kullandı: Yunanca "yer bilgisi".',
      viz: {
        t: 'plot',
        x: [-2.6, 3],
        y: [-2.6, 2.6],
        equal: true,
        bare: true,
        curves: [
          { p: bez([-1, 2], [-1.9, 1], [-1, 0]), t: [0, 1], tone: 'acc' },
          { p: bez([-1, 2], [-0.1, 1], [-1, 0]), t: [0, 1], tone: 'acc' },
          { p: bez([-1, -2], [-1.9, -1], [-1, 0]), t: [0, 1], tone: 'acc' },
          { p: bez([-1, -2], [-0.1, -1], [-1, 0]), t: [0, 1], tone: 'acc' },
        ],
        segs: [
          { a: [-1, 2], b: [2, 0], tone: 'acc' },
          { a: [-1, -2], b: [2, 0], tone: 'acc' },
          { a: [-1, 0], b: [2, 0], tone: 'acc' },
        ],
        pts: [
          { x: -1, y: 2, tone: 'info' },
          { x: -1, y: -2, tone: 'info' },
          { x: -1, y: 0, tone: 'info' },
          { x: 2, y: 0, tone: 'info' },
        ],
        texts: [
          { at: [-1, 2.4], s: 'kuzey kıyı', tone: 'info' },
          { at: [-1, -2.4], s: 'güney kıyı', tone: 'info' },
          { at: [-2, 0], s: 'ada', tone: 'info' },
          { at: [2.5, 0.35], s: 'doğu', tone: 'info' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Metro haritası topolojiktir: uzaklıklar yanlış, ama hangi durağın hangisine bağlı olduğu doğrudur.\n- Biyologlar DNA ipliklerinin düğümlenmesini topolojiyle inceler.\n- Veri biliminde topolojik veri analizi, veri bulutundaki "delikleri" arar.',
      viz: {
        t: 'plot',
        x: [-5, 4.4],
        y: [-2.3, 1.5],
        equal: true,
        bare: true,
        curves: [
          { p: bez([-4.5, 1], [-4, 0], [-3, 0]), t: [0, 1], tone: 'acc' },
          { p: bez([-3, 0], [-2, -0.6], [-1.2, 0.6]), t: [0, 1], tone: 'acc' },
          { p: bez([-3.6, -1.4], [-3.8, -0.6], [-3, 0]), t: [0, 1], tone: 'info' },
          { p: bez([-3, 0], [-2.6, -1.2], [-1.5, -1.1]), t: [0, 1], tone: 'info' },
        ],
        segs: [
          { a: [0.6, 0], b: [3.8, 0], tone: 'acc' },
          { a: [0.9, -1.3], b: [2.2, 0], tone: 'info' },
          { a: [2.2, 0], b: [3.5, -1.3], tone: 'info' },
        ],
        pts: [
          { x: -4.5, y: 1, label: 'A' },
          { x: -3, y: 0, label: 'B' },
          { x: -1.2, y: 0.6, label: 'C' },
          { x: 0.6, y: 0, label: 'A' },
          { x: 2.2, y: 0, label: 'B' },
          { x: 3.8, y: 0, label: 'C' },
          { x: -3.6, y: -1.4, label: 'D' },
          { x: -1.5, y: -1.1, label: 'E' },
          { x: 0.9, y: -1.3, label: 'D' },
          { x: 3.5, y: -1.3, label: 'E' },
        ],
        texts: [
          { at: [-3, -2.1], s: 'gerçek yollar' },
          { at: [2.2, -2.1], s: 'metro haritası' },
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Topolojik denklik: kesmeden, yapıştırmadan esneterek dönüştürme.\n- Delik sayısı ve bir nokta silinince kalan parça sayısı değişmezdir.\n- Fincan ile simit denktir; $O$ ile $B$ değildir.\n\nKarıştırma: **benzer görünmek** ile **denk olmak** farklıdır; denkliği değişmezler belirler.',
    },
  ],
  gens: [
    // number of holes
    (r, lv) => {
      if (lv === 1) {
        const [name, g] = r.pick(OBJECTS);
        return numQ({
          text: `Topolojik olarak ${name} kaç deliklidir? (Kesmeden esnetince değişmeyen delik sayısını düşün.)`,
          ans: g,
          wrong: [g + 1, g + 2, g + 3, g === 0 ? 4 : g - 1],
          sol: [g === 0 ? 'İçinden geçilen bir delik yok: esneterek topa dönüşür.' : `İçinden ip geçirilebilen ${g} delik var.`, `Delik sayısı: $${g}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(2, 8);
        const kind = r.pick([
          { t: `${k} delikli bir düğme`, g: k },
          { t: `${k} kulplu bir kupa`, g: k },
          { t: `üzerinde ${k} delik açılmış bir tahta`, g: k },
        ]);
        return numQ({
          text: `Hamurdan yapılmış ${kind.t} esnetiliyor. Topolojik olarak kaç deliği vardır?`,
          ans: kind.g,
          wrong: [kind.g + 1, kind.g - 1, 2 * kind.g, kind.g + 2],
          sol: ['Esnetme delikleri ne kapatır ne açar.', `Delik sayısı: $${kind.g}$`],
        });
      }
      const [n1, g1] = r.pick(OBJECTS.filter((o) => o[1] > 0));
      const k = r.int(2, 6);
      const total = g1 + k;
      return numQ({
        text: `Hamurdan ${n1} yapılıyor. Sonra hamur koparılmadan gövdesine ${k} delik daha açılıyor (delmek topolojiyi değiştirir). Son nesne kaç deliklidir?`,
        ans: total,
        wrong: [k, g1, total + 1, g1 * k],
        sol: [`Başta: $${g1}$ delik.`, `Her yeni delik sayıyı 1 artırır: $${g1} + ${k} = ${total}$`],
      });
    },
    // loops in letters and words
    (r, lv) => {
      if (lv === 1) {
        const ch = r.pick(['A', 'B', 'D', 'O', 'P', 'R', 'C', 'L', 'S', 'T', 'X', 'Z']);
        const g = LOOPS[ch] ?? 0;
        return numQ({
          text: `Düz bir yazı tipinde $${ch}$ harfinde kaç kapalı halka vardır?`,
          ans: g,
          wrong: [g + 1, g + 2, g + 3, g === 0 ? 4 : g - 1],
          sol: [`Kalem kaldırmadan içinde dolaşılabilen kapalı yolları say.`, `$${ch}$: $${g}$ halka`],
        });
      }
      const w = r.pick(WORDS);
      const g = loopsOf(w);
      const letters = [...w].filter((ch) => LOOPS[ch]);
      const bCount = [...w].filter((ch) => ch === 'B').length;
      return numQ({
        text: lv === 2 ? `Büyük harfle yazılmış ${w} sözcüğündeki harflerin kapalı halka sayılarının toplamı kaçtır?` : `${w} sözcüğü büyük harflerle telden bükülüyor. Toplam kaç halka vardır? ($B$ harfini dikkatle say.)`,
        ans: g,
        wrong: [letters.length === g ? g + 1 : letters.length, g - bCount, g + 1, g + 2, w.length],
        sol: [`Halkalı harfler: ${letters.map((ch) => `$${ch}$ (${LOOPS[ch]})`).join(', ') || 'yok'}`, `Toplam: $${g}$`],
      });
    },
    // pieces left after removing points
    (r, lv) => {
      if (lv === 1) {
        const c = r.pick([
          { t: '$I$ harfinin bir ucundaki noktayı', a: 1, s: 'Uç silinince harf kısalır ama tek parça kalır.' },
          { t: '$I$ harfinin ortasındaki bir noktayı', a: 2, s: 'Ortadaki nokta silinince üst ve alt parça ayrılır.' },
          { t: '$O$ harfinin bir noktasını', a: 1, s: 'Halka açılır ve tek bir yay olur.' },
          { t: '$C$ harfinin ortasındaki bir noktayı', a: 2, s: 'Yay ortasından ikiye ayrılır.' },
          { t: '$L$ harfinin köşe noktasını', a: 2, s: 'Köşeden iki kol çıkar; ikisi ayrılır.' },
          { t: '$S$ harfinin bir ucundaki noktayı', a: 1, s: 'Uç silinince harf tek parça kalır.' },
        ]);
        return numQ({
          text: `${c.t} silersen geriye kaç ayrı parça kalır?`,
          ans: c.a,
          wrong: [c.a + 1, c.a + 2, c.a + 3, 0],
          sol: [c.s, `Parça sayısı: $${c.a}$`],
        });
      }
      if (lv === 2) {
        const c = r.pick([
          { ch: 'X', a: 4, where: 'iki çizginin kesiştiği noktayı' },
          { ch: 'T', a: 3, where: 'üç kolun birleştiği noktayı' },
          { ch: 'Y', a: 3, where: 'üç kolun birleştiği noktayı' },
          { ch: 'E', a: 3, where: 'orta kolun bağlandığı noktayı' },
          { ch: 'F', a: 3, where: 'orta kolun bağlandığı noktayı' },
        ]);
        return numQ({
          text: `$${c.ch}$ harfinin ${c.where} silersen geriye kaç ayrı parça kalır?`,
          ans: c.a,
          wrong: [c.a - 1, c.a + 1, 1, 2 * c.a].filter((x) => x !== c.a),
          sol: ['Silinen noktada birleşen her kol ayrı bir parça olur.', `Bu noktada $${c.a}$ kol birleşiyor: $${c.a}$ parça.`],
        });
      }
      const k = r.int(2, 9);
      const circle = r.bool();
      const ans = circle ? k : k + 1;
      return numQ({
        text: circle ? `Bir çemberden $${k}$ farklı nokta siliniyor. Geriye kaç ayrı parça kalır?` : `Bir doğru parçasının içinden (uçlardan değil) $${k}$ farklı nokta siliniyor. Geriye kaç ayrı parça kalır?`,
        ans,
        wrong: [circle ? k + 1 : k, circle ? k - 1 : k + 2, 2 * k, 1],
        sol: circle
          ? ['İlk silinen nokta çemberi tek bir yaya açar: $1$ parça.', `Sonraki her nokta bir yayı ikiye böler: $1 + (${k} - 1) = ${k}$`]
          : ['Başta tek parça var.', `Her silinen iç nokta bir parçayı ikiye böler: $1 + ${k} = ${k + 1}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Möbius şeridi
// a strip with k half twists around a circle of radius MR, seen from a little above
const MR = 1.6;
const MW = 0.5;
// angle of the cross-section; an even band starts upright (π/2), so the plain band stands like a bracelet
const tilt = (u: number, k: number) => (k * u) / 2 + (k % 2 ? 0 : Math.PI / 2);
const strip3 = (u: number, v: number, k: number, dx = 0): V3 => {
  const a = tilt(u, k);
  const r = MR + v * MW * Math.cos(a);
  return [dx + r * Math.cos(u), r * Math.sin(u), v * MW * Math.sin(a)];
};
const look = ([x, y, z]: V3): P2 => [x, 0.5 * y + z];
type Curve = NonNullable<Plot['curves']>[number];
// the edges of the strip: one closed curve for an odd k, two for an even k
function stripEdges(k: number, dx = 0, one: Tone = 'acc', two: Tone = 'info'): Curve[] {
  if (k % 2) return [{ p: (u) => look(strip3(u, 1, k, dx)), t: [0, 2 * TAU], tone: one }];
  return [
    { p: (u) => look(strip3(u, 1, k, dx)), t: [0, TAU], tone: one },
    { p: (u) => look(strip3(u, -1, k, dx)), t: [0, TAU], tone: two },
  ];
}
// short cross lines from edge to edge, so that the strip reads as a surface
const rulings = (k: number, dx = 0, n = 28): NonNullable<Plot['segs']> =>
  Array.from({ length: n }, (_, i) => {
    const u = (TAU * i) / n;
    return { a: look(strip3(u, -1, k, dx)), b: look(strip3(u, 1, k, dx)), tone: 'dim' as const };
  });
const stripPlot = (k: number, curves: Curve[], extra: Partial<Plot> = {}): Plot => ({
  t: 'plot',
  x: [-2.3, 2.3],
  y: [-1.3, 1.3],
  equal: true,
  bare: true,
  curves,
  ...extra,
  segs: [...rulings(k), ...(extra.segs ?? [])],
});

// an ant walking along the middle line of the Möbius strip; the arrow is the normal of the surface
function antWalk(s: number): Plot {
  const u = (s * Math.PI) / 10;
  const p = strip3(u, 0, 1);
  const a = tilt(u, 1);
  const n: V3 = [Math.cos(u) * Math.sin(a), Math.sin(u) * Math.sin(a), -Math.cos(a)];
  const q: V3 = [p[0] + 0.55 * n[0], p[1] + 0.55 * n[1], p[2] + 0.55 * n[2]];
  const curves: Curve[] = [...stripEdges(1, 0, 'dim')];
  if (s > 0) curves.push({ p: (t) => look(strip3(t, 0, 1)), t: [0, u], tone: 'acc' });
  const [ax, ay] = look(p);
  return stripPlot(1, curves, {
    y: [-1.5, 1.5],
    segs: [{ a: [ax, ay], b: look(q), tone: 'info', arrow: true }],
    pts: [{ x: ax, y: ay, tone: 'warn' }],
  });
}
const mobius: Lesson = {
  id: 'ileri-mobius',
  goal: 'Möbius şeridinin tek yüzlü ve tek kenarlı olduğunu ispatlayabilir, yarım dönüş sayısına göre şeridin ve kesilmiş şeridin yapısını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Uzun bir kâğıt şerit al. Uçlarını düz yapıştırırsan bir bilezik olur: bir iç yüzü, bir dış yüzü vardır.\n\nŞimdi bir ucu **yarım tur** çevir ve öyle yapıştır. Bir karınca bu yeni halkanın "öbür yüzüne" geçmek için kenardan atlamak zorunda mı?',
      viz: {
        t: 'plot',
        x: [-4.4, 4.4],
        y: [-1.8, 1.2],
        equal: true,
        bare: true,
        curves: [...stripEdges(0, -2.2), ...stripEdges(1, 2.2)],
        segs: [...rulings(0, -2.2, 20), ...rulings(1, 2.2, 20)],
        texts: [
          { at: [-2.2, -1.6], s: 'bilezik' },
          { at: [2.2, -1.6], s: 'yarım turla' },
        ],
      },
    },
    {
      k: 'explain',
      text: 'Yarım dönüşle yapıştırılmış şeride **Möbius şeridi** denir.\n\nŞeridi bir dikdörtgen olarak çiz. Sol ve sağ kenarlar yapıştırılacak. Oklar ters yönde: yapıştırırken oklar üst üste gelmeli. Bu yüzden şerit çevrilir.',
      rule: 'Möbius şeridi: bir dikdörtgenin iki karşı kenarını ters yönde (yarım dönüşle) yapıştırarak elde edilir.',
      viz: {
        t: 'geo',
        pts: { A: [0, 2], B: [8, 2], C: [8, 0], D: [0, 0] },
        polys: [{ p: 'ABCD', fill: 'info' }],
        segs: [
          { s: 'DA', arrow: true, tone: 'acc' },
          { s: 'BC', arrow: true, tone: 'acc' },
        ],
        note: 'A ile C, B ile D aynı noktaya yapıştırılır.',
      },
    },
    {
      k: 'explain',
      text: 'Şeridin ortasından kalemi kaldırmadan bir çizgi çek. Çizgi başladığı yere döndüğünde kâğıdın **iki tarafını da** boyamış olur.\n\nDemek ki Möbius şeridinin tek **yüz**ü vardır. Kenarı boyunca yürürsen tek bir **kenar**ı olduğunu da görürsün.',
      rule: 'Möbius şeridinin tek yüzü ve tek kenarı vardır.',
      viz: {
        t: 'dyn',
        param: { label: 'Yürüyüş', min: 0, max: 40, value: 0 },
        view: antWalk,
        caption: (s) =>
          s === 0
            ? 'Karınca orta çizgide. Ok, durduğu yüzü gösteriyor.'
            : s < 20
              ? 'Birinci tur: karınca kenara hiç dokunmadan yürüyor.'
              : s === 20
                ? 'Bir tur bitti: aynı noktanın öbür yüzündesin, ok ters dönmüş.'
                : s < 40
                  ? 'İkinci tur: şimdi kâğıdın öbür yüzünü boyuyor.'
                  : 'İki turda başladığı yere döndü: iki "yüz" aslında tek yüz.',
        play: true,
      },
    },
    {
      k: 'quiz',
      text: 'Bir kâğıt şeridin uçları hiç çevrilmeden düz yapıştırılıyor (bilezik). Bu halkanın kaç yüzü ve kaç kenarı vardır?',
      options: ['1 yüz, 1 kenar', '1 yüz, 2 kenar', '2 yüz, 2 kenar', '2 yüz, 1 kenar', '2 yüz, 4 kenar'],
      answer: 2,
      viz: {
        t: 'geo',
        pts: { A: [0, 2], B: [8, 2], C: [8, 0], D: [0, 0] },
        polys: [{ p: 'ABCD', fill: 'info' }],
        segs: [
          { s: 'DA', arrow: true, tone: 'acc' },
          { s: 'CB', arrow: true, tone: 'acc' },
        ],
        note: 'Oklar aynı yönde: şerit çevrilmeden yapıştırılır.',
      },
      why: 'Bileziğin iç ve dış yüzü ayrıdır: 2 yüz. Üst kenar ve alt kenar iki ayrı çemberdir: 2 kenar. "4 kenar", dikdörtgenin yapıştırılan kenarlarını da saymaktır.',
    },
    {
      k: 'example',
      text: 'İspat: Möbius şeridinin tek kenarı vardır. Üst kenar $AB$, alt kenar $DC$; yapıştırmada $A = C$, $B = D$.',
      lines: [
        'Üst kenarda $A$\'dan $B$\'ye yürü.',
        '$B = D$: yürüyüş $D$\'den alt kenara geçer.',
        'Alt kenarda $D$\'den $C$\'ye yürü.',
        '$C$ ile $A$ aynı nokta: başladığın yere döndün.',
        'Tek yürüyüş iki kenarı da kapsadı: tek kenar var.',
        'Bilezikte $A = B$, $D = C$: $AB$ kendine kapanır, iki kenar kalır.',
      ],
      viz: {
        t: 'geo',
        pts: { A: [0, 2], B: [8, 2], C: [8, 0], D: [0, 0] },
        polys: [{ p: 'ABCD', fill: 'info' }],
        segs: [
          { s: 'DA', arrow: true, tone: 'dim' },
          { s: 'BC', arrow: true, tone: 'dim' },
          { s: 'AB', arrow: true, tone: 'acc' },
          { s: 'DC', arrow: true, tone: 'acc' },
        ],
        ptTone: { B: 'warn', D: 'warn' },
      },
    },
    {
      k: 'explain',
      text: 'Şeridi yapıştırmadan önce birden çok yarım dönüş verebilirsin. Sürgüyle yarım dönüş sayısını değiştir.\n\nTek sayıda yarım dönüş, Möbius gibi davranır; çift sayıda yarım dönüş, bilezik gibi davranır.',
      viz: {
        t: 'dyn',
        param: { label: 'Yarım dönüş', min: 0, max: 6, value: 1 },
        view: (k) => stripPlot(k, stripEdges(k)),
        caption: (k) => (k % 2 ? `$${k}$ tek: tek yüz, tek kenar (tek renk).` : `$${k}$ çift: iki yüz, iki kenar (iki renk).`),
      },
    },
    {
      k: 'quiz',
      text: 'Bir Möbius şeridini makasla tam ortasından, boyunca kesiyorsun. Ne olur?',
      options: ['İki ayrı Möbius şeridi', 'İki ayrı bilezik', 'Tek parça, iki kat uzun, iki yüzlü bir halka', 'Şerit dağılır, halka kalmaz', 'Yarı genişlikte tek bir Möbius şeridi'],
      answer: 2,
      viz: stripPlot(1, [...stripEdges(1), { p: (u) => look(strip3(u, 0, 1)), t: [0, TAU], tone: 'warn', dash: true }]),
      why: 'Şeridin tek kenarı var. Kesik ikinci bir kenar açar ama şerit ikiye ayrılmaz. Sonuç iki kat uzun, 4 yarım dönüşlü tek halkadır; dönüş sayısı çift olduğu için iki yüzlüdür.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Gerçek kâğıdın kalınlığı vardır. "Tek yüz" derken kâğıdı kalınlığı olmayan matematiksel bir yüzey gibi düşünürüz.\n\nMöbius şeridi bir şekil değil, bir yapıştırma kuralıdır: hangi kâğıt, ne uzunlukta olursa olsun aynı sonucu verir.',
    },
    {
      k: 'input',
      text: 'Möbius şeridini ortadan değil, kenarına genişliğin $\\frac{1}{3}$\'ü kadar uzaktan, boyunca kesiyorsun. Makas iki tur atıp başladığı yere döner. Kaç ayrı parça elde edersin?',
      answer: 2,
      viz: {
        t: 'geo',
        pts: { A: [0, 2], B: [8, 2], C: [8, 0], D: [0, 0], E: [0, 4 / 3], F: [8, 4 / 3], G: [0, 2 / 3], H: [8, 2 / 3] },
        polys: [{ p: 'ABCD', fill: 'info' }],
        segs: [
          { s: 'DA', arrow: true, tone: 'acc' },
          { s: 'BC', arrow: true, tone: 'acc' },
          { s: 'EF', dash: true, tone: 'warn' },
          { s: 'GH', dash: true, tone: 'warn' },
        ],
        hide: ['E', 'F', 'G', 'H'],
        note: 'Kesik çizgiler kenarlara genişliğin 1/3\'ü uzaklıkta.',
      },
      hints: ['Şeridin ortadaki üçte birlik bandı kesikten etkilenir mi?', 'Ortadaki bant ince bir Möbius şeridi olarak kalır. Kenar tarafındaki bant ne olur?'],
      solution: '$2$ parça çıkar: ortadaki üçte birlik bant ince bir Möbius şeridi olarak kalır; kenardaki bant iki kat uzun, iki yüzlü bir halka olur. İki halka birbirine geçmiştir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1858',
      who: 'August Ferdinand Möbius ve Johann Listing',
      text: 'Alman matematikçiler Möbius ve Listing, aynı yıl birbirinden habersiz bu şeridi buldu. Şerit Möbius\'ün adıyla tanındı.\n\nSoru, yüzeylerin "yönünü" anlamaktı: bir yüzeyde saat yönü hep tanımlı mıdır?',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Geri dönüşüm işaretindeki üç ok, bir Möbius şeridi biçiminde döner.\n- Bazı konveyör bantları Möbius biçiminde yapılır: bandın iki yüzü eşit aşınır, ömrü uzar.\n- Eski daktilo ve yazıcı mürekkep şeritleri de iki yüzü kullanmak için bu biçimdeydi.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Möbius şeridi: yarım dönüşle yapıştırılmış şerit.\n- Tek yüz, tek kenar; ispatı köşelerin eşlenmesinden çıkar.\n- Ortadan kesince ikiye ayrılmaz: iki kat uzun, iki yüzlü tek halka olur.\n\nKarıştırma: **tek** sayıda yarım dönüş Möbius gibi, **çift** sayıda yarım dönüş bilezik gibidir.',
    },
  ],
  gens: [
    // faces / edges / pieces for k half twists
    (r, lv) => {
      const k = r.int(0, lv === 1 ? 5 : 15);
      const odd = k % 2 === 1;
      if (lv === 3) {
        const ans = odd ? 1 : 2;
        return numQ({
          text: `Bir şerit $${k}$ yarım dönüşle yapıştırılıyor. Sonra tam ortasından boyunca kesiliyor. Kaç ayrı parça elde edilir?`,
          ans,
          wrong: [odd ? 2 : 1, 3, 4, 2 * k + 2 === ans ? 5 : 2 * k + 2],
          sol: [odd ? `$${k}$ tek: şeridin tek kenarı var.` : `$${k}$ çift: şeridin iki kenarı var.`, odd ? 'Kesik şeridi ayırmaz: tek parça, iki kat uzun bir halka.' : 'Kesik iki kenar arasından geçer ve şeridi ikiye ayırır.', `Parça: $${ans}$`],
        });
      }
      const askFaces = r.bool();
      const ans = odd ? 1 : 2;
      return numQ({
        text: `Bir kâğıt şerit $${k}$ yarım dönüş çevrilip uçlarından yapıştırılıyor. Elde edilen halkanın kaç ${askFaces ? 'yüzü' : 'kenarı'} vardır?`,
        ans,
        wrong: [odd ? 2 : 1, 3, 4, 0],
        sol: [`Yarım dönüş sayısı ${odd ? 'tek' : 'çift'}.`, odd ? 'Tek sayıda yarım dönüş Möbius gibi davranır: tek yüz, tek kenar.' : 'Çift sayıda yarım dönüş bilezik gibi davranır: iki yüz, iki kenar.', `Yanıt: $${ans}$`],
      });
    },
    // lengths
    (r, lv) => {
      const L = r.int(3, 30) * 10;
      const w = r.int(2, 6) * 3;
      if (lv === 1) {
        return numQ({
          text: `Uzunluğu $${L}$ cm, genişliği $${w}$ cm olan bir şeritten Möbius şeridi yapılıyor. Şeridin tek kenarı boyunca bir tur yürüyen karınca kaç cm yol alır?`,
          ans: 2 * L,
          wrong: [L, 4 * L, 2 * L + 2 * w, L + w],
          unit: 'cm',
          sol: ['Tek kenar, dikdörtgenin üst ve alt kenarını art arda kapsar.', `Uzunluk: $${L} + ${L} = ${2 * L}$ cm`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: `Uzunluğu $${L}$ cm, genişliği $${w}$ cm olan bir Möbius şeridi ortasından boyunca kesiliyor. Elde edilen halkanın uzunluğu (bir tur) yaklaşık kaç cm\'dir?`,
          ans: 2 * L,
          wrong: [L, L / 2, 4 * L, w / 2],
          unit: 'cm',
          sol: ['Ortadan kesen makas başladığı yere dönmeden önce şeridin iki yanından geçer.', 'Tek parça çıkar ve iki kat uzundur.', `Uzunluk: $2 \\cdot ${L} = ${2 * L}$ cm`],
        });
      }
      return numQ({
        text: `Uzunluğu $${L}$ cm, genişliği $${w}$ cm olan bir Möbius şeridi bir kenarına $${w / 3}$ cm uzaktan boyunca kesiliyor. Çıkan iki halkanın uzunlukları toplamı yaklaşık kaç cm\'dir?`,
        ans: 3 * L,
        wrong: [2 * L, 4 * L, L, 3 * w],
        unit: 'cm',
        sol: [`Ortadaki bant ince bir Möbius şeridi kalır: $${L}$ cm.`, `Kenardaki bant iki kat uzun bir halka olur: $${2 * L}$ cm.`, `Toplam: $${L} + ${2 * L} = ${3 * L}$ cm`],
      });
    },
    // what happens after a middle cut
    (r, lv) => {
      const k = lv === 1 ? r.int(0, 3) : lv === 2 ? r.int(1, 7) : r.int(5, 15);
      const odd = k % 2 === 1;
      const right = odd ? `Tek parça; $${2 * k + 2}$ yarım dönüşlü bir halka` : `İki ayrı parça; her biri $${k}$ yarım dönüşlü`;
      const wrong = [
        odd ? `İki ayrı parça; her biri $${k}$ yarım dönüşlü` : `Tek parça; $${2 * k + 2}$ yarım dönüşlü bir halka`,
        `Tek parça; $${k}$ yarım dönüşlü bir halka`,
        `İki ayrı parça; her biri $${k + 1}$ yarım dönüşlü`,
        `Tek parça; $${2 * k}$ yarım dönüşlü bir halka`,
        `Üç ayrı parça; her biri $${k}$ yarım dönüşlü`,
      ].filter((w, i, all) => w !== right && all.indexOf(w) === i);
      return mcq({
        text: `Bir kâğıt şerit $${k}$ yarım dönüşle yapıştırılıyor ve tam ortasından boyunca kesiliyor. Sonuç nedir?`,
        right,
        wrong: wrong.slice(0, 4),
        sol: odd
          ? [`$${k}$ tek: şeridin tek kenarı var, kesik şeridi ayırmaz.`, 'Çıkan halka iki kat uzundur. Kenarı izleyerek sayınca yarım dönüş sayısı $2n + 2$ olur ($n$: ilk sayı).', `Sonuç: $2 \\cdot ${k} + 2 = ${2 * k + 2}$ yarım dönüş, tek parça.`]
          : [`$${k}$ çift: şeridin iki kenarı var.`, 'Kesik iki kenarın tam ortasından geçer ve şeridi ikiye ayırır.', `Her parça aynı sayıda, $${k}$ yarım dönüş taşır.`],
      });
    },
  ],
};


// ---------------------------------------------------------------- Öklid dışı geometriler
const deg = (x: number) => `$${tex(x)}^\\circ$`;
// a sphere of radius 3 seen from a little above (z up, y away from the viewer); hidden parts are dashed
const EL = (20 * Math.PI) / 180;
const SR = 3;
const onScreen = ([x, y, z]: V3): P2 => [x, z * Math.cos(EL) + y * Math.sin(EL)];
const visible = ([, y, z]: V3) => -y * Math.cos(EL) + z * Math.sin(EL) >= -1e-9;
// a point of the sphere from latitude and longitude in degrees
const geoPt = (lat: number, lon: number): V3 => {
  const a = (lat * Math.PI) / 180;
  const b = (lon * Math.PI) / 180;
  return [SR * Math.cos(a) * Math.cos(b), SR * Math.cos(a) * Math.sin(b), SR * Math.sin(a)];
};
// a curve on the sphere, cut into visible (solid) and hidden (dashed) pieces
function sphCurve(f: (t: number) => V3, t0: number, t1: number, tone: Tone): Curve[] {
  const n = 72;
  const out: Curve[] = [];
  let start = t0;
  let vis = visible(f(t0));
  for (let i = 1; i <= n; i++) {
    const t = t0 + ((t1 - t0) * i) / n;
    const v = visible(f(t));
    if (v !== vis || i === n) {
      const end = i === n && v === vis ? t1 : t - (t1 - t0) / (2 * n);
      out.push({ p: (s) => onScreen(f(s)), t: [start, end], tone, dash: !vis });
      if (v !== vis && i === n) out.push({ p: (s) => onScreen(f(s)), t: [end, t1], tone, dash: !v });
      start = end;
      vis = v;
    }
  }
  return out;
}
const outline: Curve = { p: (t) => [SR * Math.cos(t), SR * Math.sin(t)], t: [0, TAU], tone: 'dim' };
const equator = (tone: Tone) => sphCurve((t) => geoPt(0, t), -180, 180, tone);
const meridian = (lon: number, tone: Tone, from = -90, to = 90) => sphCurve((t) => geoPt(t, lon), from, to, tone);
const sphPlot = (curves: Curve[], extra: Partial<Plot> = {}): Plot => ({ t: 'plot', x: [-3.4, 3.4], y: [-3.3, 3.3], equal: true, bare: true, curves: [outline, ...curves], ...extra });
const sp = (lat: number, lon: number, label?: string, tone?: Tone) => {
  const [x, y] = onScreen(geoPt(lat, lon));
  return { x, y, label, tone };
};
// a triangle with one vertex at the North Pole and two on the equator, `t` degrees apart
function poleTriangle(t: number): Plot {
  const a = -90 - t / 2;
  const b = -90 + t / 2;
  const [ax, ay] = onScreen(geoPt(0, a));
  const [bx, by] = onScreen(geoPt(0, b));
  return sphPlot([...equator('dim'), ...meridian(a, 'acc', 0, 90), ...meridian(b, 'acc', 0, 90), ...sphCurve((s) => geoPt(0, s), a, b, 'acc')], {
    pts: [sp(90, 0, 'N'), sp(0, a), sp(0, b)],
    texts: [
      { at: [0, 2.15], s: `${t}°`, tone: 'warn' },
      { at: [ax * 0.72, ay + 0.55], s: '90°' },
      { at: [bx * 0.72, by + 0.55], s: '90°' },
    ],
  });
}

// Istanbul → New York: the great circle drawn on a flat latitude-longitude map
const IST = geoPt(41, 29);
const NYC = geoPt(40.7, -74);
function greatCircle(t: number): P2 {
  const dot = (IST[0] * NYC[0] + IST[1] * NYC[1] + IST[2] * NYC[2]) / (SR * SR);
  const w = Math.acos(dot);
  const k1 = Math.sin((1 - t) * w) / Math.sin(w);
  const k2 = Math.sin(t * w) / Math.sin(w);
  const [x, y, z] = [k1 * IST[0] + k2 * NYC[0], k1 * IST[1] + k2 * NYC[1], k1 * IST[2] + k2 * NYC[2]];
  return [(Math.atan2(y, x) * 180) / Math.PI, (Math.asin(z / SR) * 180) / Math.PI];
}

// Poincaré disk: the line L is an arc of the circle around (0, −1.25) with radius 0.75 (it meets the rim at right angles)
function poincare(th: number): Plot {
  const a = (th * Math.PI) / 180;
  const md = th % 180;
  const meets = md > 53.13 && md < 126.87;
  return {
    t: 'plot',
    x: [-1.2, 1.2],
    y: [-1.15, 1.15],
    equal: true,
    bare: true,
    curves: [
      { p: (t) => [Math.cos(t), Math.sin(t)], t: [0, TAU], tone: 'dim' },
      { p: (t) => [0.75 * Math.cos(t), -1.25 + 0.75 * Math.sin(t)], t: [Math.atan2(0.45, 0.6), Math.atan2(0.45, -0.6)], tone: 'info' },
    ],
    texts: [{ at: [0.32, -0.62], s: 'L', tone: 'info' }],
    segs: [{ a: [Math.cos(a), Math.sin(a)], b: [-Math.cos(a), -Math.sin(a)], tone: meets ? 'err' : 'ok' }],
    pts: [{ x: 0, y: 0, label: 'P', tone: 'acc' }],
  };
}
const oklidDisi: Lesson = {
  id: 'ileri-oklid-disi',
  goal: 'Paralellik aksiyomunu ve onu değiştiren küresel ve hiperbolik geometrileri açıklayabilir, küre üzerindeki bir üçgenin açı toplamını alanından hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'İstanbul\'dan New York\'a uçan bir uçağın rotası düz haritada kuzeye doğru kavis çizer. Pilot neden dümdüz gitmiyor?\n\nAslında dümdüz gidiyor. Yalnız Dünya düz değil; "en kısa yol" kürede başka görünür.',
      viz: {
        t: 'plot',
        x: [-85, 40],
        y: [30, 64],
        xLabel: 'boylam',
        yLabel: 'enlem',
        curves: [{ p: greatCircle, t: [0, 1], tone: 'acc' }],
        segs: [{ a: [29, 41], b: [-74, 40.7], tone: 'dim', dash: true }],
        pts: [
          { x: 29, y: 41, label: 'İstanbul', tone: 'info' },
          { x: -74, y: 40.7, label: 'New York', tone: 'info' },
        ],
        texts: [
          { at: [-40, 56.5], s: 'en kısa yol', tone: 'acc' },
          { at: [-40, 37.5], s: 'haritada düz çizgi', tone: 'dim' },
        ],
      },
    },
    {
      k: 'explain',
      text: 'Öklid geometrisini beş temel kabule (**aksiyom**) dayandırdı. Beşincisi, bugünkü biçimiyle **paralellik aksiyomu**dur:\n\nBir doğruya, üzerinde olmayan bir noktadan **tek bir** paralel doğru çizilir.\n\nİki bin yıl boyunca matematikçiler bunu öteki dördünden ispatlamaya çalıştı; başaramadılar.',
      rule: 'Paralellik aksiyomu: bir doğruya dışındaki bir noktadan tam bir paralel çizilir.',
      viz: {
        t: 'dyn',
        param: { label: 'Eğim açısı', min: -30, max: 30, step: 5, value: -30, unit: '°' },
        view: (a) => {
          const m = Math.tan((a * Math.PI) / 180);
          const x0 = m === 0 ? NaN : -2 / m;
          return {
            t: 'plot',
            x: [-5, 5],
            y: [-1.5, 4],
            equal: true,
            bare: true,
            fns: [
              { f: () => 0, tone: 'info' },
              { f: (x) => 2 + m * x, tone: a === 0 ? 'ok' : 'acc' },
            ],
            pts: [{ x: 0, y: 2, label: 'P' }, ...(Math.abs(x0) <= 5 ? [{ x: x0, y: 0, tone: 'err' as const }] : [])],
          };
        },
        caption: (a) => (a === 0 ? 'Eğim $0$: doğru alttakini hiç kesmez. Tek paralel budur.' : `$P$'den geçen doğru alttakini $x \\approx ${tex(Math.round((-20 / Math.tan((a * Math.PI) / 180))) / 10)}$ noktasında keser.`),
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Küre üzerinde iki nokta arasındaki en kısa yol, merkezi kürenin merkezi olan bir çemberin yayıdır. Bu çembere **büyük çember** denir; kürenin "doğruları" bunlardır.\n\nEkvator ve boylamlar büyük çemberdir. Her iki büyük çember iki noktada kesişir: kürede paralel doğru **yoktur**.',
      rule: 'Kürede doğruların yerini büyük çemberler alır; iki büyük çember her zaman kesişir, yani paralel yoktur.',
      viz: sphPlot([...equator('info'), ...meridian(60, 'acc'), ...meridian(-120, 'acc')], {
        pts: [sp(0, -120, undefined, 'warn'), { ...sp(0, 60, undefined, 'warn'), open: true }, sp(90, 0, 'N')],
      }),
    },
    {
      k: 'quiz',
      text: 'Küre üzerinde bir büyük çembere, onun üzerinde olmayan bir noktadan kaç "paralel" büyük çember çizilebilir?',
      options: ['$1$', '$2$', 'Sonsuz tane', '$0$', 'Noktaya bağlı'],
      answer: 3,
      viz: sphPlot(equator('info'), { pts: [sp(40, -70, 'P', 'warn')] }),
      why: 'Her iki büyük çember kesişir. Demek ki hiç paralel yoktur. "1" Öklid düzlemindeki yanıttır; "sonsuz" hiperbolik geometrinin yanıtıdır.',
    },
    {
      k: 'example',
      text: 'Kürede bir üçgen: köşeleri Kuzey Kutbu ile ekvator üzerinde, boylamları $90^\\circ$ farklı iki nokta. Açıları toplamı kaçtır?',
      lines: [
        'Kenarların ikisi boylam, biri ekvator parçasıdır. Üçü de büyük çember yayıdır.',
        'Boylamlar ekvatoru dik keser: ekvatordaki iki açı $90^\\circ$ ve $90^\\circ$.',
        'Kutuptaki açı, iki boylam arasındaki farktır: $90^\\circ$.',
        'Toplam: $90^\\circ + 90^\\circ + 90^\\circ = 270^\\circ$',
        'Öklid\'in "$180^\\circ$" teoremi paralellik aksiyomuna dayanır; kürede ikisi de bozulur.',
      ],
      viz: poleTriangle(90),
    },
    {
      k: 'explain',
      text: 'Kutuptaki açıyı sürgüyle değiştir. Üçgen büyüdükçe açı toplamı $180^\\circ$\'den daha çok uzaklaşır.\n\nFazlalık, üçgenin küre yüzeyinde kapladığı payla orantılıdır.',
      rule: 'Küresel üçgende: açılar toplamı $- 180^\\circ = 720^\\circ \\cdot \\frac{\\text{üçgen alanı}}{\\text{küre alanı}}$',
      viz: {
        t: 'dyn',
        param: { label: 'Kutuptaki açı', min: 15, max: 165, step: 15, value: 90, unit: '°' },
        view: poleTriangle,
        caption: (t) => `Toplam $${180 + t}^\\circ$, fazlalık $${t}^\\circ$; kürenin payı $${fr(t, 720)}$`,
        play: true,
      },
    },
    {
      k: 'input',
      text: 'Küre üzerindeki bir üçgenin açıları $80^\\circ$, $75^\\circ$ ve $70^\\circ$. Açıları toplamı $180^\\circ$\'den kaç derece fazladır?',
      answer: 45,
      unit: '°',
      hints: ['Önce açıları topla.'],
      solution: '$80 + 75 + 70 = 225$. Fazlalık: $225 - 180 = 45^\\circ$. Bu üçgen kürenin $\\frac{45}{720} = \\frac{1}{16}$\'sını kaplar.',
    },
    {
      k: 'explain',
      text: 'Paralellik aksiyomunu öteki yönde de değiştirebilirsin: bir noktadan **sonsuz çok** paralel geçsin. Bu çelişkisiz geometriye **hiperbolik geometri** denir.\n\nHiperbolik düzlemde üçgenin açıları toplamı $180^\\circ$\'den **küçüktür**.\n\nTahtada bir model var: diskin içi düzlemdir, sınıra dik yaylar ve çaplar doğrudur.',
      viz: {
        t: 'dyn',
        param: { label: 'Doğrunun açısı', min: 0, max: 180, step: 10, value: 0, unit: '°' },
        view: poincare,
        caption: (a) => (a > 53 && a < 127 ? `$${a}^\\circ$: $P$'den geçen bu doğru $L$'yi keser.` : `$${a}^\\circ$: $L$'yi kesmez, bir paralel daha.`),
        play: true,
      },
      rule: 'Üçgen açıları toplamı: Öklid düzleminde $= 180^\\circ$, kürede $> 180^\\circ$, hiperbolik düzlemde $< 180^\\circ$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Öklid geometrisi yanlış değildir; kendi aksiyomlarıyla doğrudur. Hangi geometrinin dünyamıza uyduğu bir ölçüm sorusudur.\n\nKüçük bir üçgen kürenin çok küçük bir payını kaplar; fazlalığı ölçülemeyecek kadar azdır. Bu yüzden futbol sahası düz görünür.',
    },
    {
      k: 'quiz',
      text: 'Bir yüzeyde çizilen üçgenin açıları toplamı $170^\\circ$ ölçülüyor. Bu yüzey hangi geometriye uyar?',
      options: ['Öklid geometrisi', 'Küresel geometri', 'Hiperbolik geometri', 'Hiçbir geometriye uymaz', 'Hepsine uyar'],
      answer: 2,
      why: 'Toplam $180^\\circ$\'den küçük: hiperbolik geometri. Kürede toplam $180^\\circ$\'den büyük olurdu, düzlemde tam $180^\\circ$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1829 – 1832',
      who: 'Nikolay Lobaçevski ve János Bolyai',
      text: 'Kazan\'da Lobaçevski, Macaristan\'da Bolyai, birbirinden habersiz paralellik aksiyomunu değiştirip çelişkisiz bir geometri kurdu. Gauss da benzer sonuçlara varmış ama yayımlamamıştı.\n\n1854\'te Riemann eğri uzayların genel geometrisini anlattı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Uçak ve gemi rotaları büyük çember yaylarıdır: yakıt tasarrufu sağlar.\n- Einstein\'ın genel göreliliğinde kütle, uzay-zamanı eğer; Riemann\'ın geometrisi kullanılır.\n- GPS uydularının saatleri bu etki yüzünden kayar; düzeltilmezse konum günde kilometrelerce şaşar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Paralellik aksiyomu değişince yeni, çelişkisiz geometriler doğar.\n- Kürede paralel yok, açı toplamı $> 180^\\circ$; fazlalık alanla orantılı.\n- Hiperbolik düzlemde sonsuz paralel, açı toplamı $< 180^\\circ$.\n\nKarıştırma: kürede **büyük çember** doğrudur; enlem çemberleri (ekvator dışında) doğru değildir.',
      viz: {
        t: 'table',
        head: ['Geometri', 'Paralel', 'Açı toplamı'],
        rows: [
          ['Öklid', '$1$', '$= 180^\\circ$'],
          ['Küre', '$0$', '$> 180^\\circ$'],
          ['Hiperbolik', 'sonsuz', '$< 180^\\circ$'],
        ],
      },
    },
  ],
  gens: [
    // angle sum of a spherical triangle
    (r, lv) => {
      if (lv === 1) {
        const t = r.int(1, 17) * 10;
        return numQ({
          text: `Kürede bir üçgenin bir köşesi Kuzey Kutbu, öteki iki köşesi ekvator üzerinde. Bu iki köşenin boylamları $${t}^\\circ$ farklı. Üçgenin açıları toplamı kaç derecedir?`,
          ans: 180 + t,
          wrong: [180, 90 + t, 270, 180 + 2 * t].filter((x) => x !== 180 + t),
          fmt: deg,
          sol: ['Boylamlar ekvatoru dik keser: iki açı $90^\\circ$.', `Kutuptaki açı boylam farkıdır: $${t}^\\circ$`, `Toplam: $90 + 90 + ${t} = ${180 + t}^\\circ$`],
        });
      }
      if (lv === 2) {
        const n = r.pick([8, 9, 10, 12, 15, 16, 18, 20, 24, 30, 36, 40, 45, 48, 60, 72, 80, 90]);
        const e = 720 / n;
        return numQ({
          text: `Kürede çizilen bir üçgen, küre yüzeyinin $${fr(1, n)}$\'ini kaplıyor. Üçgenin açıları toplamı kaç derecedir?`,
          ans: 180 + e,
          wrong: [180, 180 + 360 / n, 180 + 180 / n, 720 / n],
          fmt: deg,
          sol: ['Fazlalık $= 720^\\circ \\cdot$ (kürenin payı)', `Fazlalık: $720 \\cdot ${fr(1, n)} = ${e}^\\circ$`, `Toplam: $180 + ${e} = ${180 + e}^\\circ$`],
        });
      }
      const R = r.pick([3, 6]);
      const m = R === 3 ? r.int(1, 15) : r.int(2, 60);
      const e = (180 * m) / (R * R);
      const area = 4 * R * R;
      return numQ({
        text: `Yarıçapı $${R}$ cm olan bir kürede alanı $${m}\\pi$ cm² olan bir üçgen çiziliyor. Üçgenin açıları toplamı kaç derecedir? (Küre alanı $4\\pi r^2$.)`,
        ans: 180 + e,
        wrong: [180, 180 + e / 2, 180 + 2 * e, e],
        fmt: deg,
        sol: [`Küre alanı: $4\\pi \\cdot ${R}^2 = ${area}\\pi$`, `Pay: $\\frac{${m}\\pi}{${area}\\pi} = ${fr(m, area)}$`, `Fazlalık: $720 \\cdot ${fr(m, area)} = ${tex(e)}^\\circ$`, `Toplam: $${tex(180 + e)}^\\circ$`],
      });
    },
    // from the angles back to the area
    (r, lv) => {
      const step = lv === 3 ? 20 : 5;
      const e = r.int(1, lv === 1 ? 30 : 18) * step;
      const a = r.int(50, 110);
      const b = r.int(Math.max(20, 180 + e - a - 170), Math.min(150, 180 + e - a - 15));
      const c = 180 + e - a - b;
      if (lv === 1) {
        return numQ({
          text: `Kürede bir üçgenin açıları $${a}^\\circ$, $${b}^\\circ$ ve $${c}^\\circ$. Açıları toplamı $180^\\circ$\'den kaç derece fazladır?`,
          ans: e,
          wrong: [180 + e, a + b - c, 180 - e, e + 10],
          fmt: deg,
          sol: [`Topla: $${a} + ${b} + ${c} = ${180 + e}$`, `Fazlalık: $${180 + e} - 180 = ${e}^\\circ$`],
        });
      }
      if (lv === 2) {
        return fracQ({
          text: `Kürede bir üçgenin açıları $${a}^\\circ$, $${b}^\\circ$ ve $${c}^\\circ$. Üçgen küre yüzeyinin kaçta kaçını kaplar?`,
          ans: [e, 720],
          wrong: [
            [e, 360],
            [e, 180],
            [180 + e, 720],
            [e, 1440],
          ],
          sol: [`Toplam: $${180 + e}^\\circ$, fazlalık $${e}^\\circ$`, `Pay $= \\frac{\\text{fazlalık}}{720^\\circ} = \\frac{${e}}{720} = ${fr(e, 720)}$`],
        });
      }
      const R = r.pick([3, 6]);
      const m = (e * R * R) / 180;
      return numQ({
        text: `Yarıçapı $${R}$ cm olan bir kürede bir üçgenin açıları $${a}^\\circ$, $${b}^\\circ$ ve $${c}^\\circ$. Üçgenin alanı kaç $\\pi$ cm²\'dir?`,
        ans: m,
        wrong: [m * 2, m / 2, 4 * m, m + 1],
        fmt: (x) => `$${tex(x)}\\pi$`,
        unit: 'cm²',
        sol: [`Fazlalık: $${180 + e} - 180 = ${e}^\\circ$`, `Pay: $\\frac{${e}}{720} = ${fr(e, 720)}$`, `Küre alanı $${4 * R * R}\\pi$; üçgen alanı $${4 * R * R}\\pi \\cdot ${fr(e, 720)} = ${tex(m)}\\pi$ cm²`],
      });
    },
    // length of a great-circle arc on a planet of radius 3600 km
    (r, lv) => {
      let t: number;
      let text: string;
      let sol0: string;
      let wrongT: number;
      if (lv === 1) {
        const a = r.int(0, 10) * 5;
        t = r.int(2, 36 - a / 5) * 5;
        text = `Yarıçapı $3600$ km olan bir gezegende iki şehir ekvator üzerinde. Boylamları $${a}^\\circ$ doğu ve $${a + t}^\\circ$ doğu. Ekvator boyunca aralarındaki uzaklık kaç $\\pi$ km\'dir?`;
        sol0 = `Merkez açı: $${a + t} - ${a} = ${t}^\\circ$`;
        wrongT = a + t;
      } else if (lv === 2) {
        const a = r.int(1, 16) * 5;
        const b = r.int(1, 16) * 5;
        const opposite = r.bool();
        t = opposite ? a + b : Math.abs(a - b) || 5;
        const b2 = opposite ? b : a === b ? b + 5 : b;
        if (!opposite) t = Math.abs(a - b2);
        text = `Yarıçapı $3600$ km olan bir gezegende iki şehir aynı boylam üzerinde. Biri $${a}^\\circ$ kuzey, öteki $${b2}^\\circ$ ${opposite ? 'güney' : 'kuzey'} enleminde. Aralarındaki en kısa uzaklık kaç $\\pi$ km\'dir?`;
        sol0 = opposite ? `Ekvatorun iki yanındalar: merkez açı $${a} + ${b2} = ${t}^\\circ$` : `Aynı yarıküredeler: merkez açı $|${a} - ${b2}| = ${t}^\\circ$`;
        wrongT = opposite ? Math.abs(a - b2) || a + b2 + 5 : a + b2;
      } else {
        const a = r.int(6, 17) * 5;
        const b = r.int(6, 17) * 5;
        t = 180 - a - b;
        text = `Yarıçapı $3600$ km olan bir gezegende iki şehrin boylamları $180^\\circ$ farklı. Biri $${a}^\\circ$, öteki $${b}^\\circ$ kuzey enleminde. En kısa yol Kuzey Kutbu\'ndan geçer. Bu yol kaç $\\pi$ km\'dir?`;
        sol0 = `Kutba uzaklıklar: $90 - ${a} = ${90 - a}^\\circ$ ve $90 - ${b} = ${90 - b}^\\circ$; toplam merkez açı $${t}^\\circ$`;
        wrongT = Math.abs(a - b) || 180;
      }
      const ans = 20 * t;
      return numQ({
        text,
        ans,
        wrong: [20 * wrongT, 10 * t, 40 * t, 3600 * t / 360],
        fmt: (x) => `$${tex(x)}\\pi$`,
        unit: 'km',
        sol: [sol0, `Yay uzunluğu $= 2\\pi r \\cdot \\frac{\\text{açı}}{360}$`, `$2\\pi \\cdot 3600 \\cdot \\frac{${t}}{360} = ${ans}\\pi$ km`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Fraktallar
// the Koch snowflake as a list of segments
function kochSegs(level: number, start?: [number, number][]): { a: [number, number]; b: [number, number] }[] {
  const h = Math.sqrt(3) / 2;
  let pts: [number, number][] = start ?? [
    [0, 0],
    [0.5, h],
    [1, 0],
    [0, 0],
  ];
  for (let l = 0; l < level; l++) {
    const next: [number, number][] = [pts[0]];
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const dx = (x2 - x1) / 3;
      const dy = (y2 - y1) / 3;
      const p1: [number, number] = [x1 + dx, y1 + dy];
      const p3: [number, number] = [x1 + 2 * dx, y1 + 2 * dy];
      // the peak: (dx, dy) turned by +60° (to the left = outwards for a clockwise walk)
      const c = 0.5;
      const s = h;
      const p2: [number, number] = [p1[0] + dx * c - dy * s, p1[1] + dx * s + dy * c];
      next.push(p1, p2, p3, pts[i + 1]);
    }
    pts = next;
  }
  const segs: { a: [number, number]; b: [number, number] }[] = [];
  for (let i = 0; i + 1 < pts.length; i++) segs.push({ a: pts[i], b: pts[i + 1] });
  return segs;
}

// one side of the snowflake (the Koch curve) from (0, 0) to (1, 0)
const kochSide = (level: number) =>
  kochSegs(level, [
    [0, 0],
    [1, 0],
  ]);
// total area after n steps, in units of the first triangle's area
const kochArea = (n: number) => 1 + 0.6 * (1 - (4 / 9) ** n);
const H3 = Math.sqrt(3) / 2;
const QUARTER: Tone[] = ['acc', 'info', 'vio', 'ok'];
const KOCH6 = kochSide(6);

const fraktal: Lesson = {
  id: 'ileri-fraktal',
  goal: 'Koch kar tanesinin çevresinin sonsuz, alanının sonlu olduğunu gösterebilir ve kendine benzer bir şeklin boyutunu hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir ülkenin kıyı uzunluğunu ölç. 100 km\'lik cetvelle bir sonuç bulursun. 1 km\'lik cetvel koylara, burunlara girer; sonuç büyür. 1 metrelik cetvelle daha da büyür.\n\nKıyının "gerçek" uzunluğu var mı?\n\nTahtada kıyıya benzeyen bir eğri ve onu $\\frac{1}{3}$\'lük cetvelle ölçen yol var: cetvel kıvrımların üstünden atlar.',
      viz: {
        t: 'plot',
        x: [-0.05, 1.05],
        y: [-0.08, 0.36],
        equal: true,
        bare: true,
        segs: [...kochSide(4).map((s) => ({ ...s, tone: 'dim' as const })), ...kochSide(1).map((s) => ({ ...s, tone: 'acc' as const }))],
      },
    },
    {
      k: 'explain',
      text: 'Matematikte bu durumun bir modeli var: **Koch kar tanesi**. Eşkenar üçgenle başla. Her kenarı üçe böl; ortadaki parçayı, üstüne kurulan küçük eşkenar üçgenin iki kenarıyla değiştir. Bunu sonsuza kadar tekrarla.\n\nSürgüyle adımları izle.',
      rule: 'Koch adımı: her kenar, uzunluğu $\\frac{1}{3}$ olan $4$ parçayla değiştirilir.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 3, value: 1 },
        view: (n) => ({ t: 'plot', x: [-0.1, 1.1], y: [-0.35, 0.95], equal: true, bare: true, segs: kochSegs(n).map((s) => ({ ...s, tone: 'acc' as const })) }),
        caption: (n) => `${n}. adım: $${3 * 4 ** n}$ kenar, her biri $${fr(1, 3 ** n)}$ uzunlukta`,
      },
    },
    {
      k: 'explain',
      text: 'Her adımda bir kenar yerine $\\frac{1}{3}$ uzunlukta $4$ kenar gelir. Çevre her adımda $\\frac{4}{3}$ ile çarpılır.\n\n$n$ adımdan sonra çevre $P_0 \\cdot \\left(\\frac{4}{3}\\right)^n$ olur. $\\frac{4}{3} > 1$ olduğu için bu sayı sınırsız büyür: kar tanesinin çevresi **sonsuzdur**.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım $n$', min: 0, max: 10, value: 0 },
        view: (n) => ({
          t: 'plot',
          x: [-0.5, 10.5],
          y: [0, 19],
          xLabel: 'adım',
          pts: [
            ...Array.from({ length: n + 1 }, (_, i) => ({ x: i, y: (4 / 3) ** i, tone: 'acc' as const })),
            ...Array.from({ length: n + 1 }, (_, i) => ({ x: i, y: kochArea(i), tone: 'ok' as const })),
          ],
          texts: [
            { at: [2.5, 14], s: 'çevre (ilkinin katı)', tone: 'acc' },
            { at: [7.5, 3.2], s: 'alan (ilkinin katı)', tone: 'ok' },
          ],
        }),
        caption: (n) => n === 0 ? 'Başlangıç: çevre ve alan ilk üçgeninki kadar.' : `$n = ${n}$: çevre $\\left(\\frac{4}{3}\\right)^{${n}} \\approx ${tex(Math.round((4 / 3) ** n * 100) / 100)}$ katına çıktı; alan yalnız $${tex(Math.round(kochArea(n) * 100) / 100)}$ katı.`,
        play: true,
      },
      rule: 'Koch kar tanesinde $n$. adımdaki çevre: $P_n = P_0 \\cdot \\left(\\frac{4}{3}\\right)^n$; $n$ büyüdükçe sınırsız büyür.',
    },
    {
      k: 'quiz',
      text: 'Kenarı $9$ cm olan eşkenar üçgenden Koch kar tanesi yapılıyor. 2 adım sonra çevre kaç cm olur?',
      options: ['$36$', '$27$', '$48$', '$64$', '$35$'],
      answer: 2,
      why: '$P_0 = 27$. $P_2 = 27 \\cdot \\frac{4}{3} \\cdot \\frac{4}{3} = 27 \\cdot \\frac{16}{9} = 48$. $36$ yalnız bir adımdır; $35$ ise her adımda $\\frac{4}{3}$ ile çarpmak yerine $4$ eklemektir.',
    },
    {
      k: 'example',
      text: 'İspat: kar tanesinin alanı sonludur. İlk üçgenin alanı $A$ olsun. $\\frac{1}{3}$ ölçekli üçgenin alanı $\\frac{A}{9}$\'dur.',
      lines: [
        '1. adım: $3$ yeni üçgen, her biri $\\frac{A}{9}$; eklenen $\\frac{A}{3}$',
        'Her adımda kenar sayısı $4$ katına çıkar, yeni üçgenin alanı $9$\'da birine iner.',
        'Eklenen alan her adım $\\frac{4}{9}$ ile çarpılır: $\\frac{A}{3}, \\frac{4A}{27}, \\dots$',
        'Geometrik seri: $\\frac{A}{3} \\cdot \\frac{1}{1 - 4/9} = \\frac{A}{3} \\cdot \\frac{9}{5} = \\frac{3A}{5}$',
        'Toplam alan: $A + \\frac{3A}{5} = \\frac{8A}{5}$. Sonlu bir sayı.',
        'Sonsuz uzun bir çizgi, sonlu bir alanı çevreliyor.',
      ],
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [3, 0], C: [1.5, 3 * H3], D: [1, 0], E: [2, 0], F: [1.5, -H3], G: [2.5, H3], H: [2, 2 * H3], I: [3, 2 * H3], J: [1, 2 * H3], K: [0.5, H3], L: [0, 2 * H3] },
        polys: [
          { p: 'ABC', fill: 'acc' },
          { p: 'DFE', fill: 'warn' },
          { p: 'GIH', fill: 'warn' },
          { p: 'JLK', fill: 'warn' },
        ],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'],
        texts: [
          { at: [1.5, 0.85], s: 'A' },
          { at: [1.5, -1.25], s: 'her biri A/9', tone: 'warn' },
        ],
        note: '1. adım: 3 yeni üçgen eklenir.',
      },
    },
    {
      k: 'explain',
      text: 'Kar tanesinin her parçası, bütünün küçültülmüş kopyasıdır. Bu özelliğe **kendine benzerlik** denir.\n\nBoyutu ölçmek için: bir doğru parçası $\\frac{1}{2}$ ölçekli $2$ kopyadan, kare $4$ kopyadan, küp $8$ kopyadan oluşur. $N = \\left(\\frac{1}{r}\\right)^D$ ilişkisindeki $D$ boyuttur.',
      rule: 'Kendine benzer şeklin boyutu: $D = \\frac{\\log N}{\\log (1/r)}$ ($N$ kopya, her biri $r$ ölçekli).',
      viz: {
        t: 'table',
        head: ['Şekil', '$r$', '$N$', '$D$'],
        rows: [
          ['doğru parçası', '$\\frac{1}{2}$', '$2$', '$1$'],
          ['kare', '$\\frac{1}{2}$', '$4$', '$2$'],
          ['küp', '$\\frac{1}{2}$', '$8$', '$3$'],
          ['Koch eğrisi', '$\\frac{1}{3}$', '$4$', '$1,26$'],
        ],
      },
    },
    {
      k: 'input',
      text: 'Bir şekil kendisinin $4$ kopyasından oluşuyor; her kopya $\\frac{1}{16}$ ölçekli. Bu şeklin boyutu kaçtır?',
      answer: '0,5',
      viz: {
        t: 'plot',
        x: [-0.05, 1.05],
        y: [-0.35, 0.5],
        bare: true,
        segs: [
          { a: [0, 0.3], b: [1, 0.3], tone: 'dim' },
          ...[0, 5, 10, 15].map((k) => ({ a: [k / 16, 0] as [number, number], b: [(k + 1) / 16, 0] as [number, number], tone: 'acc' as const })),
        ],
        texts: [
          { at: [0.5, 0.42], s: 'bütünün genişliği' },
          { at: [0.5, -0.2], s: '4 kopya, her biri 1/16 boyunda' },
        ],
      },
      hints: ['$D = \\frac{\\log N}{\\log (1/r)}$ formülünde $N = 4$, $\\frac{1}{r} = 16$.', '$16 = 4^2$. Yani $\\log 16 = 2 \\log 4$.'],
      solution: '$D = \\frac{\\log 4}{\\log 16} = \\frac{\\log 4}{2 \\log 4} = \\frac{1}{2} = 0,5$. Boyutu bir noktadan büyük, bir çizgiden küçük bir "toz"dur.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Koch eğrisinin boyutu $1,26$: bir çizgiden "kalın", bir yüzeyden "ince". Kesirli boyut yanlış değil, yeni bir ölçüdür.\n\nGerçek kıyılar ve bulutlar yalnız belli ölçekler arasında fraktal gibi davranır; atom ölçeğine kadar sürmez.',
    },
    {
      k: 'quiz',
      text: 'Koch eğrisi kendisinin $\\frac{1}{3}$ ölçekli $4$ kopyasından oluşur. Boyutu yaklaşık kaçtır?',
      options: ['$\\frac{4}{3}$', '$0,79$', '$1,5$', '$2$', '$1,26$'],
      answer: 4,
      viz: {
        t: 'plot',
        x: [-0.05, 1.05],
        y: [-0.06, 0.34],
        equal: true,
        bare: true,
        segs: kochSide(3).map((s, i) => ({ ...s, tone: QUARTER[Math.floor(i / 16)] })),
      },
      why: '$D = \\frac{\\log 4}{\\log 3} \\approx \\frac{0,602}{0,477} \\approx 1,26$. $0,79$ oranı ters çevirmektir; $\\frac{4}{3}$ logaritma almadan bölmektir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1904 – 1975',
      who: 'Helge von Koch ve Benoît Mandelbrot',
      text: 'İsveçli Koch, 1904\'te hiçbir noktasında teğet çizilemeyen bu eğriyi tanımladı. Uzun süre "garip bir örnek" sayıldı. Tahtada eğrinin köşesine yaklaş: hiç düzleşmez.\n\nMandelbrot 1975\'te bu tür şekillere Latince "kırık" anlamındaki sözden **fraktal** adını verdi ve doğada her yerde olduklarını gösterdi.',
      viz: {
        t: 'dyn',
        param: { label: 'Yakınlaştır', min: 0, max: 16, value: 0 },
        view: (s) => {
          const z = 3 ** (-s / 8);
          return {
            t: 'plot',
            x: [-0.05 * z, 1.05 * z],
            y: [-0.08 * z, 0.36 * z],
            equal: true,
            bare: true,
            segs: KOCH6.filter((g) => Math.max(g.a[0], g.b[0]) <= 1.05 * z && Math.max(g.a[1], g.b[1]) <= 0.36 * z).map((g) => ({ ...g, tone: 'acc' as const })),
          };
        },
        caption: (s) => s === 0 ? 'Koch eğrisi. Sol uçtaki köşeye yaklaşalım.' : `$${tex(Math.round(3 ** (s / 8) * 10) / 10)}$ kat büyütme: ${s % 8 === 0 && s > 0 ? 'şekil başladığı resmin aynısı.' : 'köşe yine kırık, teğet çizilemez.'}`,
        play: true,
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Bazı cep telefonu antenleri fraktal biçimdedir: küçük alana uzun bir iletken sığar.\n- Film ve oyunlarda dağlar, bulutlar ve kıyılar fraktal kurallarla üretilir.\n- Akciğerdeki ve damarlardaki dallanma, küçük hacme büyük yüzey sığdırır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Koch kar tanesi: çevre $\\left(\\frac{4}{3}\\right)^n$ ile sonsuza gider, alan $\\frac{8}{5}A$\'ya yaklaşır.\n- Kendine benzer şeklin boyutu: $D = \\frac{\\log N}{\\log (1/r)}$\n- Koch eğrisi: $D \\approx 1,26$\n\nKarıştırma: **çevre** sonsuz olabilir ama **alan** yine sonlu kalabilir.',
    },
  ],
  gens: [
    // perimeter after n steps
    (r, lv) => {
      const n = lv;
      const s = 3 ** n * r.int(1, 6);
      const P0 = 3 * s;
      const ans = (P0 * 4 ** n) / 3 ** n;
      if (lv === 3 && r.bool()) {
        const k = r.int(2, 5);
        return numQ({
          text: `Bir eşkenar üçgene Koch adımı $${k}$ kez uygulanıyor. Kar tanesinin kaç kenarı olur?`,
          ans: 3 * 4 ** k,
          wrong: [4 ** k, 3 * 3 ** k, 3 + 4 * k, 3 * 4 ** (k - 1)],
          sol: ['Başta $3$ kenar var.', 'Her adımda her kenar $4$ kenara dönüşür.', `$3 \\cdot 4^{${k}} = ${3 * 4 ** k}$`],
        });
      }
      return numQ({
        text: `Kenarı $${s}$ cm olan bir eşkenar üçgenden Koch kar tanesi yapılıyor. $${n}$ adım sonra çevre kaç cm olur?`,
        ans,
        wrong: [P0 + n * s, (P0 * 4 * n) / 3, P0, (P0 * 4 ** (n + 1)) / 3 ** (n + 1)],
        unit: 'cm',
        sol: [`İlk çevre: $3 \\cdot ${s} = ${P0}$`, `Her adımda çevre $\\frac{4}{3}$ ile çarpılır.`, `$${P0} \\cdot \\left(\\frac{4}{3}\\right)^{${n}} = ${tex(ans)}$ cm`],
      });
    },
    // similarity dimension
    (r, lv) => {
      const m = r.pick([2, 3]);
      let a: number;
      let b: number;
      if (lv === 1) {
        a = r.int(1, 3);
        b = 1;
      } else {
        a = r.int(1, 4);
        b = r.int(2, 4);
        if (a === b) a = b + 1;
      }
      const N = m ** a;
      const k = m ** b;
      return fracQ({
        text: `Bir şekil kendisinin $${N}$ kopyasından oluşuyor; her kopya $${fr(1, k)}$ ölçekli. Bu şeklin boyutu kaçtır?`,
        ans: [a, b],
        wrong: [
          [b, a],
          [N, k],
          [k, N],
          [a + b, b],
        ],
        sol: [`$D = \\frac{\\log ${N}}{\\log ${k}}$`, `$${N} = ${m}^{${a}}$ ve $${k} = ${m}^{${b}}$`, `$D = \\frac{${a} \\log ${m}}{${b} \\log ${m}} = ${fr(a, b)}$`],
      });
    },
    // area of the Koch snowflake
    (r, lv) => {
      const A = 135 * r.int(1, 6);
      let ans: number;
      let text: string;
      let sol: string[];
      if (lv === 1) {
        ans = A / 3;
        text = `Alanı $${A}$ cm² olan eşkenar üçgene bir Koch adımı uygulanıyor. Bu adımda eklenen alan kaç cm²\'dir?`;
        sol = [`Yeni üçgenlerin kenarı $\\frac{1}{3}$, alanı $\\frac{${A}}{9} = ${A / 9}$`, `$3$ yeni üçgen: $3 \\cdot ${A / 9} = ${ans}$ cm²`];
      } else if (lv === 2) {
        ans = (A * 40) / 27;
        text = `Alanı $${A}$ cm² olan eşkenar üçgene iki Koch adımı uygulanıyor. Toplam alan kaç cm² olur?`;
        sol = [`1. adımda eklenen: $\\frac{${A}}{3} = ${A / 3}$`, `2. adımda eklenen: $${A / 3} \\cdot \\frac{4}{9} = ${(A * 4) / 27}$`, `Toplam: $${A} + ${A / 3} + ${(A * 4) / 27} = ${ans}$ cm²`];
      } else {
        ans = (A * 8) / 5;
        text = `Alanı $${A}$ cm² olan eşkenar üçgenden Koch kar tanesi yapılıyor. Adımlar sonsuza kadar sürerse alan hangi sayıya yaklaşır (cm²)?`;
        sol = [`Eklenen alanlar: $\\frac{${A}}{3}$ ile başlayan, oranı $\\frac{4}{9}$ olan geometrik seri.`, `Seri toplamı: $${A / 3} \\cdot \\frac{9}{5} = ${(A * 3) / 5}$`, `Toplam: $${A} + ${(A * 3) / 5} = ${ans}$ cm²`];
      }
      return numQ({
        text,
        ans,
        wrong: [A + A / 3 === ans ? A * 2 : A + A / 3, (A * 4) / 3, A * 2, (A * 9) / 5, A / 9],
        unit: 'cm²',
        sol,
      });
    },
  ],
};

export default [topoloji, mobius, oklidDisi, fraktal] satisfies Lesson[];
