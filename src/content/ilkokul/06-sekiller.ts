// İlkokul · Şekiller ve örüntüler
import type { Geo, Lesson, Visual } from '../types';
import { mcq, numQ } from '../../core/q';

/** a number read aloud with its Turkish suffix, as math: $7$'de, $6$'da, $5$'te */
const sfx = (n: number): string => {
  const d = n === 10 ? 10 : n % 10;
  return d === 0 || d === 6 || d === 9 || d === 10 ? 'da' : d >= 3 && d <= 5 ? 'te' : 'de';
};
const loc = (n: number): string => `$${n}$'${sfx(n)}`;
/** ablative: $7$'den, $6$'dan, $5$'ten */
const abl = (n: number): string => `$${n}$'${{ da: 'dan', de: 'den', te: 'ten' }[sfx(n) as 'da' | 'de' | 'te']}`;

/** a rope from A to B that sags by `sag` in the middle (drawn as 8 short segments) */
function ropeViz(sag: number): Geo {
  const pts: Record<string, [number, number]> = { Y: [0, -2.2], Z: [0, 0.6] };
  const ids = ['A', 'R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'B'];
  ids.forEach((id, i) => {
    const x = -4 + i;
    pts[id] = [x, -sag * (1 - (x / 4) ** 2)];
  });
  return {
    t: 'geo',
    pts,
    segs: ids.slice(1).map((id, i) => ({ s: ids[i] + id, tone: 'acc' as const })),
    hide: ['Y', 'Z', 'R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7'],
    ptTone: { A: 'info', B: 'info' },
  };
}

/** a regular polygon with n corners, its bottom side horizontal; corners are coloured dots */
function regPoly(n: number, rad = 3): Geo {
  const pts: Record<string, [number, number]> = {};
  const ids: string[] = [];
  const start = -Math.PI / 2 - Math.PI / n;
  for (let i = 0; i < n; i++) {
    const id = `K${i}`;
    ids.push(id);
    const t = start + (2 * Math.PI * i) / n;
    pts[id] = [rad * Math.cos(t), rad * Math.sin(t)];
  }
  // fixed frame so the drawing keeps its size while n changes
  pts.Y = [0, -rad - 0.2];
  pts.Z = [0, rad + 0.2];
  return {
    t: 'geo',
    pts,
    polys: [{ p: ids.join(''), fill: 'info' }],
    ptTone: Object.fromEntries(ids.map((id) => [id, 'acc' as const])),
    noName: ids,
    hide: ['Y', 'Z'],
  };
}

// ---------------------------------------------------------------- Nokta, doğru, doğru parçası, ışın
const noktaDogru: Lesson = {
  id: 'ilk-nokta-dogru',
  goal: 'Nokta, doğru parçası, doğru ve ışını ayırt edebilir; paralel, kesişen ve dik doğruları tanıyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir ipi iki ucundan çekersen ip düzleşir. Düz bir yol, cetvelin kenarı, gerili bir tel: hepsi düz çizgidir.\n\nŞekilleri anlamak için önce bu düz çizgilerin adlarını öğrenelim.',
      viz: {
        t: 'dyn',
        param: { label: 'Çekme', min: 0, max: 10, value: 0 },
        view: (v) => ropeViz((2 * (10 - v)) / 10),
        caption: (v) => (v === 10 ? 'İp gerildi: düz bir çizgi oldu.' : v === 0 ? 'İp gevşek, aşağı sarkıyor.' : 'İpi çektikçe sarkma azalıyor.'),
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Kalemin ucunu kâğıda dokundur. Küçük bir iz kalır. Bu iz bir **nokta**dır.\n\nNoktaya büyük bir harfle ad veririz: $A$, $B$, $C$.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [3, 1.2], C: [5, -0.6] }, ptTone: { A: 'acc', B: 'acc', C: 'acc' } },
      rule: 'Nokta, bir yeri gösterir. Büyük harfle adlandırılır: $A$.',
    },
    {
      k: 'explain',
      text: 'İki noktayı cetvelle birleştirirsen bir **doğru parçası** olur. İki ucu vardır. Uzunluğunu ölçebiliriz.\n\nBu parça $[AB]$ diye yazılır. Sürgüyü oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Uzunluk', min: 1, max: 10, value: 4, unit: 'cm' },
        view: (v) => ({ t: 'ruler', max: 10, from: 0, to: v, unit: 'cm' }),
        caption: (v) => `Doğru parçasının uzunluğu $${v}$ cm.`,
      },
      rule: 'Doğru parçası iki ucu belli olan düz çizgidir. Uzunluğu ölçülür. $[AB]$ diye yazılır.',
    },
    {
      k: 'quiz',
      text: 'Hangisinin uzunluğunu cetvelle ölçebiliriz?',
      viz: {
        t: 'geo',
        pts: { A: [0, 2.4], B: [4, 2.4], C: [0, 1.2], D: [4, 1.2], E: [0, 0], F: [4, 0] },
        segs: ['AB'],
        lines: ['CD', { l: 'EF', ray: true }],
      },
      options: ['Doğru parçasının', 'Doğrunun', 'Işının', 'Hiçbirinin'],
      answer: 0,
      why: 'Yalnız doğru parçasının iki ucu vardır. Doğru ve ışın bir yönde sonsuza gider. Onları sonuna kadar ölçemeyiz.',
    },
    {
      k: 'explain',
      text: 'Bir doğru parçasını iki yönde de sonsuza kadar uzat. Buna **doğru** denir. Ucu yoktur. Okla gösteririz.\n\nDoğru $(AB)$ diye yazılır.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [3, 0] }, lines: ['AB'] },
      rule: 'Doğru iki yönde sonsuza gider. $(AB)$ diye yazılır.',
    },
    {
      k: 'explain',
      text: 'Bir noktadan başlayıp tek yönde sonsuza giden çizgiye **ışın** denir. Bir ucu vardır, diğer ucu yoktur.\n\n$A$ başlangıç noktasıdır. Işın $[AB$ diye yazılır.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [3, 0] }, lines: [{ l: 'AB', ray: true }] },
      rule: 'Işın bir noktadan başlar ve tek yönde sonsuza gider. $[AB$ diye yazılır.',
    },
    {
      k: 'example',
      text: '$[AB$ ışını ile $[BA$ ışını aynı mıdır?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [3, 0] }, lines: [{ l: 'AB', ray: true, tone: 'info' }] },
      lines: ['$[AB$ ışını $A$\'dan başlar. $B$\'den geçer ve sonsuza gider.', '$[BA$ ışını $B$\'den başlar. $A$\'dan geçer ve ters yöne gider.', 'Başlangıç noktaları ve yönleri farklıdır.', 'Bu iki ışın aynı değildir.'],
    },
    {
      k: 'explain',
      text: 'İki doğru birbirine göre üç durumda olabilir:\n\n- **Paralel**: hiç kesişmez. Tren rayları gibi.\n- **Kesişen**: bir noktada buluşur.\n- **Dik**: kesişirken dik açı yapar.',
      viz: {
        t: 'dyn',
        param: { label: 'Durum', min: 1, max: 3, value: 1 },
        view: (v): Geo =>
          v === 1
            ? { t: 'geo', pts: { A: [0, 0], B: [4, 0], C: [0, 2], D: [4, 2] }, lines: ['AB', { l: 'CD', tone: 'info' }] }
            : v === 2
              ? { t: 'geo', pts: { A: [0, 0.5], B: [4, 0.5], C: [0.5, 2], D: [3.5, -0.5] }, lines: ['AB', { l: 'CD', tone: 'info' }] }
              : { t: 'geo', pts: { A: [0.01, -0.15], B: [3.99, 2.15], C: [1.25, 2.3], D: [2.75, -0.3], E: [2, 1] }, lines: ['AB', { l: 'CD', tone: 'info' }], rights: ['BEC'], hide: ['E'] },
        caption: (v) => (v === 1 ? 'Paralel: aralarındaki uzaklık hep aynı, hiç kesişmez.' : v === 2 ? 'Kesişen: bir noktada buluşur.' : 'Dik: kesişir ve dik açı yapar.'),
      },
      rule: 'Paralel doğrular kesişmez. Dik doğrular kesişirken dik açı yapar.',
    },
    {
      k: 'quiz',
      text: 'Çizimdeki iki doğru nasıl bir durumdadır?',
      viz: { t: 'geo', pts: { A: [0, 1.5], B: [4, 1.5], C: [2, 0], D: [2, 3], E: [2, 1.5] }, lines: ['AB', 'CD'], rights: ['BED'], hide: ['E'] },
      options: ['Paralel', 'Dik', 'Kesişmeyen', 'Aynı doğru'],
      answer: 1,
      why: 'İki doğru bir noktada kesişir ve köşede dik açı işareti vardır. Bu doğrular birbirine diktir. Dik doğrular da kesişen doğrulardır.',
    },
    {
      k: 'input',
      text: 'Cetvelde bir doğru parçası $2$ ile $9$ arasındadır. Uzunluğu kaç cm\'dir?',
      viz: { t: 'ruler', max: 12, from: 2, to: 9, unit: 'cm' },
      answer: 7,
      unit: 'cm',
      hints: ['Parça $0$\'dan değil, $2$\'den başlıyor.', 'Bitiş sayısından başlangıç sayısını çıkar.'],
      solution: 'Parça $2$\'den $9$\'a kadar gidiyor. $9 - 2 = 7$. Uzunluk $7$ cm.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: 'Öklid, İskenderiye\'de yaşadı. Nokta, doğru ve doğru parçası gibi kavramlarla başlayan bir geometri kitabı yazdı: **Elementler**.\n\nOkuldaki geometri bugün hâlâ onun düzenini izler. Tahtada kitabın ilk kuralı: iki noktadan bir doğru geçer.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [4, 1.5] }, lines: [{ l: 'AB', tone: 'acc' }], ptTone: { A: 'info', B: 'info' } },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Tren rayları paralel doğrulara benzer. Cetvelin kenarı doğru parçasıdır. Fenerin ışığı ışın gibi bir yönde gider.\n\nHaritada iki şehri birleştiren çizgi de bir doğru parçasıdır.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [8, 0], C: [0, 2], D: [8, 2], E: [1, -0.4], F: [1, 2.4], G: [3, -0.4], H: [3, 2.4], I: [5, -0.4], J: [5, 2.4], K: [7, -0.4], L: [7, 2.4] },
        segs: [{ s: 'AB', tone: 'info' }, { s: 'CD', tone: 'info' }, { s: 'EF', tone: 'dim' }, { s: 'GH', tone: 'dim' }, { s: 'IJ', tone: 'dim' }, { s: 'KL', tone: 'dim' }],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'],
        note: 'Tren rayları: iki paralel çizgi.',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Nokta bir yeri gösterir.\n- Doğru parçasının iki ucu, ışının bir ucu vardır. Doğrunun ucu yoktur.\n- Paralel doğrular kesişmez. Dik doğrular dik açıyla kesişir.\n\nKarıştırma: **doğru parçası** ölçülür, **doğru** ölçülmez.',
      viz: {
        t: 'table',
        head: ['Şekil', 'Yazılış', 'Uç', 'Ölçülür'],
        rows: [
          ['Doğru parçası', '$[AB]$', '$2$', { s: 'Evet', tone: 'ok' }],
          ['Işın', '$[AB$', '$1$', 'Hayır'],
          ['Doğru', '$(AB)$', '$0$', 'Hayır'],
        ],
      },
    },
  ],
  gens: [
    // read the length from a ruler
    (r, lv) => {
      const from = lv === 1 ? 0 : r.int(1, lv === 2 ? 4 : 7);
      const len = r.int(2, lv === 3 ? 9 : 8);
      const to = from + len;
      return numQ({
        text: 'Cetvelde bir doğru parçası görüyorsun. Uzunluğu kaç cm\'dir?',
        viz: { t: 'ruler', max: to + r.int(1, 3), from, to, unit: 'cm' },
        ans: len,
        unit: 'cm',
        wrong: [to, to + from, len + 1, len - 1],
        sol: from === 0 ? [`Parça $0$'dan başlıyor ve ${loc(to)} bitiyor.`, `Uzunluk $${len}$ cm.`] : [`Parça ${abl(from)} başlıyor ve ${loc(to)} bitiyor.`, `Bitişten başlangıcı çıkar: $${to} - ${from} = ${len}$`, `Uzunluk $${len}$ cm.`],
      });
    },
    // name the figure
    (r, lv) => {
      const kinds = ['Doğru parçası', 'Doğru', 'Işın'];
      const k = r.int(0, 2);
      const A: [number, number] = [0, 0];
      const B: [number, number] = [r.int(3, 5), 0];
      const viz: Visual =
        k === 0 ? { t: 'geo', pts: { A, B }, segs: ['AB'] } : k === 1 ? { t: 'geo', pts: { A, B }, lines: ['AB'] } : { t: 'geo', pts: { A, B }, lines: [{ l: 'AB', ray: true }] };
      if (lv === 1)
        return mcq({
          text: 'Çizimdeki şekle ne ad verilir?',
          viz,
          right: kinds[k],
          wrong: [...kinds.filter((_, i) => i !== k), 'Nokta', 'Açı'],
          sol: [k === 0 ? 'İki ucu da noktayla bitiyor: doğru parçası.' : k === 1 ? 'İki ucunda ok var, ikisi de sonsuza gidiyor: doğru.' : 'Bir ucu nokta, diğer ucu ok: ışın.'],
        });
      const note = ['$[AB]$', '$(AB)$', '$[AB$'];
      if (lv === 2)
        return mcq({
          text: `${note[k]} gösterimi hangi şekli anlatır?`,
          right: kinds[k],
          wrong: [...kinds.filter((_, i) => i !== k), 'Nokta', 'Açı'],
          sol: [k === 0 ? 'Köşeli parantez iki yanda kapalı: iki ucu da var. Doğru parçası.' : k === 1 ? 'Yuvarlak parantez: ucu yok. Doğru.' : 'Bir yanı köşeli parantezle başlıyor, diğer yanı açık: ışın.'],
        });
      const facts = [
        ['Uzunluğu ölçülebilir.', 'Hiçbir ucu yoktur.', 'Bir ucu vardır.'],
        ['İki ucu vardır.', 'İki yönde de sonsuza gider.', 'Tek yönde sonsuza gider.'],
      ];
      const q = r.int(0, 1);
      const names = ['Doğru parçası', 'Doğru', 'Işın'];
      return mcq({
        text: `"${facts[q][k]}" cümlesi hangi şekil için doğrudur?`,
        right: names[k],
        wrong: [...names.filter((_, i) => i !== k), 'Nokta', 'Açı'],
        sol: [`${facts[q][k]} Bu, ${names[k].toLowerCase()} için doğrudur.`],
      });
    },
    // two lines: parallel, intersecting or perpendicular
    (r, lv) => {
      if (lv === 3) {
        const w = r.int(4, 6);
        const h = r.int(2, 3);
        const side = r.int(0, 3);
        const pairs: [string, string, string, string][] = [
          ['AB', 'CD', 'BC', 'AD'],
          ['BC', 'AD', 'AB', 'CD'],
          ['CD', 'AB', 'BC', 'AD'],
          ['AD', 'BC', 'AB', 'CD'],
        ];
        const [given, par, perp1, perp2] = pairs[side];
        return mcq({
          text: `$ABCD$ bir dikdörtgendir. $[${given}]$ kenarına paralel olan kenar hangisidir?`,
          viz: { t: 'geo', pts: { A: [0, 0], B: [w, 0], C: [w, h], D: [0, h] }, polys: ['ABCD'] },
          right: `$[${par}]$`,
          wrong: [`$[${perp1}]$`, `$[${perp2}]$`, '$[AC]$', '$[BD]$'].filter((x) => x !== `$[${given}]$`),
          sol: [`Dikdörtgende karşılıklı kenarlar paraleldir.`, `$[${given}]$ kenarının karşısındaki kenar $[${par}]$.`, `Diğer iki kenar $[${given}]$ ile dik kesişir.`],
        });
      }
      const kind = lv === 1 ? r.int(0, 2) : r.pick([0, 1, 2, 2]);
      const d = r.int(2, 3);
      let viz: Visual;
      if (kind === 0) viz = { t: 'geo', pts: { A: [0, 0], B: [4, 0], C: [0, d], D: [4, d] }, lines: ['AB', 'CD'] };
      else if (kind === 1) viz = { t: 'geo', pts: { A: [0, 0], B: [4, 3], C: [0, 3], D: [4, 0] }, lines: ['AB', 'CD'] };
      else viz = { t: 'geo', pts: { A: [0, 1.5], B: [4, 1.5], C: [2, 0], D: [2, 3], E: [2, 1.5] }, lines: ['AB', 'CD'], rights: ['BED'], hide: ['E'] };
      const names = ['Paralel', 'Kesişen', 'Dik'];
      return mcq({
        text: 'Çizimdeki iki doğru birbirine göre nasıl durur?',
        viz,
        right: names[kind],
        wrong: [...names.filter((_, i) => i !== kind && !(kind === 2 && i === 1)), 'Aynı doğru', 'Işın', 'Doğru parçası'],
        sol: [kind === 0 ? 'İki doğru yan yana gidiyor ve hiç kesişmiyor: paralel.' : kind === 1 ? 'İki doğru bir noktada kesişiyor ve dik açı işareti yok: kesişen.' : 'İki doğru kesişiyor ve dik açı işareti var: dik.'],
      });
    },
  ],
};

// ---------------------------------------------------------------- Açı
/** an angle of `deg` degrees at B: arm BA lies to the right */
function angleViz(deg: number, label?: string): Geo {
  const t = (deg * Math.PI) / 180;
  const pts: Record<string, [number, number]> = { B: [0, 0], A: [4, 0], C: [4 * Math.cos(t), 4 * Math.sin(t)] };
  return {
    t: 'geo',
    pts,
    lines: [
      { l: 'BA', ray: true },
      { l: 'BC', ray: true },
    ],
    angles: deg === 90 ? [] : [{ a: 'ABC', label }],
    rights: deg === 90 ? ['ABC'] : [],
    texts: deg === 90 && label ? [{ at: [1.1, 1.1], s: label }] : [],
  };
}

/** one arm fixed (BA), the other arm (BC) turned by `deg` degrees; the turn is drawn as an arc */
function turnViz(deg: number): Geo {
  const t = (Math.min(deg, 359.5) * Math.PI) / 180;
  return {
    t: 'geo',
    pts: { B: [0, 0], A: [4, 0], C: [4 * Math.cos(t), 4 * Math.sin(t)], R: [1.4, 0] },
    segs: [
      { s: 'BA', tone: 'fg' },
      { s: 'BC', tone: 'acc' },
    ],
    arcs: [{ c: 'B', from: 'R', to: 'C', tone: 'warn', label: `${deg}°` }],
    hide: ['R'],
    noName: ['A', 'B', 'C'],
  };
}

const aci: Lesson = {
  id: 'ilk-aci',
  goal: 'Açının ne olduğunu söyleyebilir, açıları dar, dik, geniş ve doğru açı diye sınıflayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir kapıyı azıcık aralarsın, sonra biraz daha açarsın, sonra sonuna kadar açarsın. Her seferinde kapı ile duvar arasında farklı bir boşluk kalır.\n\nBu boşluğu ölçmenin bir yolu var. Tahtada kapıyı yukarıdan görüyorsun.',
      viz: {
        t: 'geo',
        pts: { B: [0, 0], A: [4, 0], P: [3.76, 1.37], Q: [2, 3.46], S: [-1.37, 3.76], W: [-1, 0] },
        segs: [
          { s: 'WA', tone: 'fg' },
          { s: 'BP', tone: 'dim' },
          { s: 'BQ', tone: 'info' },
          { s: 'BS', tone: 'acc' },
        ],
        texts: [{ at: [1.2, -0.6], s: 'duvar', tone: 'dim' }],
        hide: ['W', 'A', 'P', 'Q', 'S'],
        noName: ['B'],
      },
    },
    {
      k: 'explain',
      text: 'Aynı noktadan başlayan iki ışın bir **açı** oluşturur. Ortak başlangıç noktasına **köşe** denir. Işınlara **kol** denir.\n\nŞekilde köşe $B$, kollar $[BA$ ve $[BC$.',
      viz: angleViz(50),
      rule: 'Açı, aynı noktadan başlayan iki ışının oluşturduğu şekildir. Ortak noktaya köşe denir.',
    },
    {
      k: 'explain',
      text: 'Açıyı şöyle düşün: bir kolu sabit tut, diğer kolu köşe etrafında döndür. Döndürdükçe açı büyür.\n\nAçının büyüklüğü, dönme miktarıdır. Birimi **derece**dir: $1^\\circ$. Bir tam tur $360^\\circ$ eder.',
      viz: turnViz(360),
      rule: 'Açı, dönme miktarıdır. Birimi derecedir. Bir tam tur $360^\\circ$ eder.',
    },
    {
      k: 'quiz',
      text: 'Bir kolu tam yarım tur döndürürsen kaç derece döndürmüş olursun?',
      viz: {
        t: 'geo',
        pts: { B: [0, 0], A: [3, 0], C: [-3, 0], R: [1.2, 0] },
        circles: [{ c: 'B', r: 3, tone: 'dim', dash: true }],
        segs: [{ s: 'BA' }, { s: 'BC', tone: 'acc' }],
        arcs: [{ c: 'B', from: 'R', to: 'C', tone: 'warn', label: '?' }],
        texts: [{ at: [0, -2.2], s: 'tam tur: 360°', tone: 'ok' }],
        hide: ['R'],
        noName: ['A', 'B', 'C'],
      },
      options: ['$90^\\circ$', '$180^\\circ$', '$270^\\circ$', '$360^\\circ$'],
      answer: 1,
      why: 'Tam tur $360^\\circ$. Yarısı $360 \\div 2 = 180$ derece eder.',
    },
    {
      k: 'explain',
      text: 'Çeyrek tur $90^\\circ$ eder. Bu açıya **dik açı** denir. Duvarın zeminle yaptığı köşe böyledir.\n\nDik açıyı küçük bir kare ile gösteririz.',
      viz: angleViz(90, '90°'),
      rule: 'Dik açı $90^\\circ$ olan açıdır. Çeyrek turdur.',
    },
    {
      k: 'explain',
      text: 'Dik açıdan küçük açı **dar açı**dır. Dik açıdan büyük, yarım turdan küçük açı **geniş açı**dır.\n\nSürgüyü oynat ve açının adını gör.',
      viz: {
        t: 'dyn',
        param: { label: 'Açı', min: 10, max: 170, step: 20, value: 50, unit: '°' },
        view: (v) => angleViz(v, `${v}°`),
        caption: (v) => (v < 90 ? `$${v}^\\circ$: dar açı` : v === 90 ? `$${v}^\\circ$: dik açı` : `$${v}^\\circ$: geniş açı`),
        play: true,
      },
      rule: 'Dar açı $90^\\circ$\'den küçüktür. Geniş açı $90^\\circ$\'den büyük, $180^\\circ$\'den küçüktür.',
    },
    {
      k: 'explain',
      text: 'İki kol aynı doğru üzerinde, zıt yönlere bakarsa açı tam yarım tur olur. Bu açıya **doğru açı** denir.\n\n$$180^\\circ$$',
      viz: {
        t: 'geo',
        pts: { A: [-4, 0], B: [0, 0], C: [4, 0] },
        lines: [{ l: 'BA', ray: true }, { l: 'BC', ray: true }],
        angles: [{ a: 'ABC', label: '180°' }],
      },
      rule: 'Doğru açı $180^\\circ$ olan açıdır. Kolları zıt yönlere bakar.',
    },
    {
      k: 'quiz',
      text: 'Bu açı hangisidir?',
      viz: angleViz(120, '120°'),
      options: ['Dar açı', 'Dik açı', 'Geniş açı', 'Doğru açı'],
      answer: 2,
      why: '$120^\\circ$, $90^\\circ$\'den büyük ve $180^\\circ$\'den küçüktür. Bu yüzden geniş açıdır. Kolların uzunluğu açıyı değiştirmez.',
    },
    {
      k: 'example',
      text: 'Saat tam $3.00$\'te. Akrep ile yelkovan arasındaki açı kaç derecedir?',
      viz: { t: 'clock', h: 3, m: 0 },
      lines: ['Kadranda $12$ eşit aralık var. Tam tur $360^\\circ$.', 'Bir aralık: $360 \\div 12 = 30^\\circ$', 'Yelkovan $12$\'de, akrep $3$\'te. Arada $3$ aralık var.', '$3 \\times 30 = 90$. Açı $90^\\circ$, yani dik açı.'],
    },
    {
      k: 'input',
      text: 'Saat tam $6.00$\'da. Akrep ile yelkovan arasındaki açı kaç derecedir?',
      viz: { t: 'clock', h: 6, m: 0 },
      answer: 180,
      unit: '°',
      hints: ['Yelkovan $12$\'de, akrep $6$\'da. Arada kaç aralık var?', 'Her aralık $30^\\circ$.'],
      solution: 'Arada $6$ aralık var. $6 \\times 30 = 180$. Açı $180^\\circ$: doğru açı.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 3000 dolayı',
      who: 'Sümerler ve Babilliler, Mezopotamya',
      text: 'Mezopotamya\'da insanlar $60$\'ar $60$\'ar sayardı. Bir tam turu $360$ parçaya böldüler. Her parça bir derece oldu.\n\nSaatin $60$ dakikası da aynı sayı sisteminden kalmıştır.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [3, 0], B: [1.5, 2.6], C: [-1.5, 2.6], D: [-3, 0], E: [-1.5, -2.6], F: [1.5, -2.6] },
        circles: [{ c: 'O', r: 3 }],
        segs: ['OA', 'OB', 'OC', 'OD', 'OE', 'OF'],
        arcs: [{ c: 'O', from: 'A', to: 'B', tone: 'acc', label: '60°', sector: true }],
        hide: ['A', 'B', 'C', 'D', 'E', 'F'],
        noName: ['O'],
        note: '6 parça × 60° = 360°',
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Kapının açıklığı, makasın ağzı, kitabın köşesi, pizza dilimi: hepsi birer açıdır.\n\nPergel, cetvel ve iletki ile açı çizilir. İletki, açıyı derece cinsinden ölçer.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [3, 0], B: [2.12, 2.12], C: [0, 3], D: [-2.12, 2.12], E: [-3, 0], F: [-2.12, -2.12], G: [0, -3], H: [2.12, -2.12] },
        circles: [{ c: 'O', r: 3 }],
        segs: ['OA', 'OB', 'OC', 'OD', 'OE', 'OF', 'OG', 'OH'],
        angles: [{ a: 'AOB', label: '45°', tone: 'acc' }],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
        noName: ['O'],
        note: 'Pizza 8 eş dilim: 360° ÷ 8 = 45°',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Açı, dönme miktarıdır. Birimi derecedir.\n- Dar: $90^\\circ$\'den küçük. Dik: $90^\\circ$. Geniş: $90^\\circ$ ile $180^\\circ$ arası. Doğru açı: $180^\\circ$.\n\nKarıştırma: **dar açı** küçüktür, **geniş açı** büyüktür.',
      viz: {
        t: 'table',
        head: ['Açı', 'Ölçü'],
        rows: [
          ['Dar', '$90^\\circ$\'den küçük'],
          ['Dik', '$90^\\circ$'],
          ['Geniş', '$90^\\circ$ ile $180^\\circ$ arası'],
          ['Doğru', '$180^\\circ$'],
        ],
      },
    },
  ],
  gens: [
    // name the angle from its measure
    (r, lv) => {
      const names = ['Dar açı', 'Dik açı', 'Geniş açı', 'Doğru açı'];
      let deg: number;
      if (lv === 1) deg = r.pick([30, 45, 60, 90, 120, 135, 150, 180]);
      else if (lv === 2) deg = r.int(10, 170);
      else deg = r.pick([89, 91, 90, 179, 180, 1, 100, 85, 95, 121]);
      const k = deg < 90 ? 0 : deg === 90 ? 1 : deg < 180 ? 2 : 3;
      return mcq({
        text: lv === 1 ? 'Çizimdeki açı hangisidir?' : `Ölçüsü $${deg}^\\circ$ olan açı hangisidir?`,
        viz: lv === 1 ? angleViz(deg, `${deg}°`) : undefined,
        right: names[k],
        wrong: [...names.filter((_, i) => i !== k), 'Tam açı'],
        sol: [`$${deg}^\\circ$ ile $90^\\circ$'yi karşılaştır.`, k === 0 ? `$${deg} < 90$ olduğu için dar açı.` : k === 1 ? 'Ölçüsü tam $90^\\circ$: dik açı.' : k === 2 ? `$90 < ${deg} < 180$ olduğu için geniş açı.` : 'Ölçüsü tam $180^\\circ$: doğru açı.'],
      });
    },
    // clock hands at an exact hour
    (r, lv) => {
      const ang = (h: number) => Math.min(h, 12 - h) * 30;
      if (lv === 3) {
        const h1 = r.int(1, 5);
        let h2 = r.int(7, 11);
        if (r.bool()) h2 = r.int(1, 5);
        if (h2 === h1) h2 = 9;
        const a = ang(h1) + ang(h2);
        return numQ({
          text: `Saat $${h1}.00$'${sfx(h1)} akrep ile yelkovan arasındaki açı ile saat $${h2}.00$'${sfx(h2)}ki açıyı topla. Toplam kaç derece?`,
          ans: a,
          unit: '°',
          wrong: [h1 * 30 + h2 * 30, ang(h1), ang(h2), Math.abs(ang(h1) - ang(h2)) || a + 30],
          sol: [`Bir aralık $30^\\circ$.`, `$${h1}.00$: $${Math.min(h1, 12 - h1)}$ aralık, $${ang(h1)}^\\circ$`, `$${h2}.00$: $${Math.min(h2, 12 - h2)}$ aralık, $${ang(h2)}^\\circ$`, `Toplam: $${ang(h1)} + ${ang(h2)} = ${a}$`],
        });
      }
      const h = lv === 1 ? r.pick([3, 6, 9]) : r.pick([1, 2, 4, 5, 7, 8, 10, 11]);
      const a = ang(h);
      return numQ({
        text: `Saat tam $${h}.00$'${sfx(h)}. Akrep ile yelkovan arasındaki açı (küçük olan) kaç derecedir?`,
        viz: { t: 'clock', h, m: 0 },
        ans: a,
        unit: '°',
        wrong: [h * 30 === a ? a + 30 : h * 30, a + 30, a - 30, h * 15],
        sol: ['Kadranda $12$ aralık var. Bir aralık $360 \\div 12 = 30^\\circ$.', `Yelkovan $12$'de, akrep ${loc(h)}. Kısa yoldan $${Math.min(h, 12 - h)}$ aralık var.`, `$${Math.min(h, 12 - h)} \\times 30 = ${a}$`],
      });
    },
    // turns to degrees
    (r, lv) => {
      if (lv === 1) {
        const [name, d] = r.pick([['çeyrek', 90], ['yarım', 180], ['tam', 360]] as const);
        return numQ({
          text: `Bir kol ${name} tur döndü. Kaç derece döndü?`,
          ans: d,
          unit: '°',
          wrong: [d / 2, d * 2, 90 + d === 180 ? 270 : 90 + d],
          sol: ['Tam tur $360^\\circ$, yarım tur $180^\\circ$, çeyrek tur $90^\\circ$.', `${name[0].toUpperCase() + name.slice(1)} tur: $${d}^\\circ$`],
        });
      }
      if (lv === 2) {
        const n = r.int(2, 3);
        return numQ({
          text: `Bir kol $${n}$ çeyrek tur döndü. Kaç derece döndü?`,
          ans: n * 90,
          unit: '°',
          wrong: [n * 45, n * 60, (n + 1) * 90, 90 + n],
          sol: ['Bir çeyrek tur $90^\\circ$.', `$${n} \\times 90 = ${n * 90}$`],
        });
      }
      const n = r.int(5, 8);
      return numQ({
        text: `Bir kol $${n}$ çeyrek tur döndü. Kaç derece döndü? (Tam tur $360^\\circ$ eder.)`,
        ans: n * 90,
        unit: '°',
        wrong: [n * 45, 360 + n * 10, (n - 4) * 90, (n + 1) * 90],
        sol: ['Bir çeyrek tur $90^\\circ$.', `$${n} \\times 90 = ${n * 90}$`, `Bu, $360^\\circ$'lik bir tam turdan sonra $${n * 90 - 360}^\\circ$ daha demektir.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Üçgen, kare, dikdörtgen, çember
const polyName: Record<number, string> = { 3: 'üçgen', 4: 'kare', 5: 'beşgen', 6: 'altıgen', 7: 'yedigen', 8: 'sekizgen', 9: 'dokuzgen', 10: 'ongen' };

/** a circle of radius 3 with a radius (up) and a diameter (across); the diameter's length is written below it */
const circRD = (rLab: string, dLab: string): Geo => ({
  t: 'geo',
  pts: { O: [0, 0], A: [3, 0], B: [-3, 0], C: [0, 3] },
  circles: [{ c: 'O', through: 'A' }],
  segs: [{ s: 'OC', label: rLab }, { s: 'BA', tone: /[?]/.test(dLab) ? 'warn' : 'info' }],
  texts: [{ at: [-1.5, -0.6], s: dLab, tone: /[?]/.test(dLab) ? 'warn' : 'ok' }],
  noName: ['O', 'A', 'B', 'C'],
});

const sekiller: Lesson = {
  id: 'ilk-sekiller',
  goal: 'Üçgen, kare, dikdörtgen, çember ve daireyi tanıyabilir; çemberin merkez, yarıçap ve çapını söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Pencere, tabak, mendil, çatı. Etrafında her gün şekiller görürsün.\n\nŞekillere ad vermek, onları anlatmayı kolaylaştırır. "Köşeli, dört kenarlı bir şey" demek yerine "kare" dersin.',
      viz: {
        t: 'dyn',
        param: { label: 'Kenar sayısı', min: 3, max: 10, value: 3 },
        view: (v) => regPoly(v),
        caption: (v) => `$${v}$ kenarlı düzgün şeklin adı: **${polyName[v]}**.`,
        play: true,
      },
    },
    {
      k: 'explain',
      text: 'Şeklin düz çizgilerine **kenar** denir. İki kenarın birleştiği noktaya **köşe** denir.\n\n**Üçgen**in 3 kenarı ve 3 köşesi vardır.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [5, 0], C: [2, 3.5] },
        polys: ['ABC'],
        segs: [{ s: 'AB', tone: 'info' }, { s: 'BC', tone: 'info' }, { s: 'CA', tone: 'info' }],
        ptTone: { A: 'acc', B: 'acc', C: 'acc' },
      },
      rule: 'Üçgenin 3 kenarı ve 3 köşesi vardır.',
    },
    {
      k: 'explain',
      text: '**Kare**nin 4 kenarı ve 4 köşesi vardır. Dört kenarı da eşit uzunluktadır. Dört köşesi dik açıdır.\n\nEşit kenarları aynı sayıda çizgiyle işaretleriz.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [3, 0], C: [3, 3], D: [0, 3] }, polys: ['ABCD'], segs: [{ s: 'AB', tick: 1 }, { s: 'BC', tick: 1 }, { s: 'CD', tick: 1 }, { s: 'DA', tick: 1 }], rights: ['DAB', 'ABC', 'BCD', 'CDA'], ptTone: { A: 'acc', B: 'acc', C: 'acc', D: 'acc' } },
      rule: 'Karenin 4 kenarı eşittir ve 4 köşesi dik açıdır.',
    },
    {
      k: 'quiz',
      text: 'Hangi şeklin köşe sayısı kenar sayısına eşittir?',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [3, 0], C: [1.5, 2.6], D: [4.5, 0], E: [7, 0], F: [7, 2.5], G: [4.5, 2.5] },
        polys: ['ABC', 'DEFG'],
        noName: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
      },
      options: ['Yalnız üçgen', 'Yalnız kare', 'Üçgen ve kare', 'Hiçbiri'],
      answer: 2,
      why: 'Üçgenin 3 kenarı ve 3 köşesi, karenin 4 kenarı ve 4 köşesi vardır. İkisinde de kenar ve köşe sayıları eşittir.',
    },
    {
      k: 'explain',
      text: '**Dikdörtgen**in de 4 kenarı ve 4 dik açılı köşesi vardır. Ama karşılıklı kenarları eşittir. Yan yana duran kenarları farklı olabilir.\n\nKapı ve defter kâğıdı dikdörtgendir.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [5, 0], C: [5, 3], D: [0, 3] }, polys: ['ABCD'], segs: [{ s: 'AB', tick: 1 }, { s: 'CD', tick: 1 }, { s: 'BC', tick: 2 }, { s: 'DA', tick: 2 }], rights: ['DAB', 'ABC', 'BCD', 'CDA'], ptTone: { A: 'acc', B: 'acc', C: 'acc', D: 'acc' } },
      rule: 'Dikdörtgenin karşılıklı kenarları eşittir. 4 köşesi dik açıdır.',
    },
    {
      k: 'explain',
      text: 'Bir **çember**, merkez denen bir noktadan aynı uzaklıktaki noktalardan oluşur. Çember bir çizgidir. İçi boştur ve köşesi yoktur.\n\nÇemberin çizgisi ile içini birlikte alırsan **daire** olur.',
      viz: {
        t: 'dyn',
        param: { label: 'Nokta', min: 15, max: 360, step: 15, value: 90, unit: '°' },
        view: (v): Geo => {
          const t = (v * Math.PI) / 180;
          return {
            t: 'geo',
            pts: { O: [0, 0], A: [3, 0], P: [3 * Math.cos(t), 3 * Math.sin(t)], Y: [-3, -3], Z: [3, 3] },
            circles: v === 360 ? [{ c: 'O', through: 'A', fill: 'info' }] : [],
            arcs: v === 360 ? [] : [{ c: 'O', from: 'A', to: 'P', tone: 'acc' }],
            segs: [{ s: 'OP', tone: 'ok' }],
            hide: ['Y', 'Z', 'A'],
            ptTone: { P: 'acc' },
            noName: ['P'],
          };
        },
        caption: (v) => (v === 360 ? 'Çember kapandı. Çizgi ve içi birlikte: **daire**.' : '$P$ yürüyor. Merkeze uzaklığı hep aynı.'),
        play: true,
      },
      rule: 'Çember bir çizgidir. Çember ve içi birlikte daireyi oluşturur.',
    },
    {
      k: 'explain',
      text: 'Merkezden çemberin üzerindeki bir noktaya olan uzaklığa **yarıçap** denir. Çemberi iki noktada kesen ve merkezden geçen doğru parçasına **çap** denir.\n\nÇap, iki yarıçap uzunluğundadır.',
      viz: {
        t: 'dyn',
        param: { label: 'Yarıçap', min: 2, max: 4, value: 4, unit: 'cm' },
        view: (v): Geo => ({
          t: 'geo',
          pts: { O: [0, 0], A: [v, 0], B: [-v, 0], C: [0, v], Y: [-4.1, -4.9], Z: [4.1, 4.1] },
          circles: [{ c: 'O', through: 'A' }],
          segs: [{ s: 'OC', label: `${v} cm`, tone: 'ok' }, { s: 'BA', tone: 'info' }],
          texts: [{ at: [0, -v - 0.6], s: `çap ${2 * v} cm`, tone: 'info' }],
          hide: ['Y', 'Z'],
          noName: ['O', 'A', 'B', 'C'],
        }),
        caption: (v) => `Yarıçap $${v}$ cm, çap $2 \\times ${v} = ${2 * v}$ cm.`,
      },
      rule: 'Çap, yarıçapın iki katıdır: çap $= 2 \\times$ yarıçap.',
    },
    {
      k: 'quiz',
      text: 'Bir çemberin yarıçapı $5$ cm\'dir. Çapı kaç cm\'dir?',
      viz: circRD('5 cm', '?'),
      options: ['$5$ cm', '$10$ cm', '$15$ cm', '$25$ cm'],
      answer: 1,
      why: 'Çap, yarıçapın iki katıdır: $2 \\times 5 = 10$. $5$ cm yanıtı yarıçapın kendisidir.',
    },
    {
      k: 'example',
      text: 'Çapı $12$ cm olan bir çemberin yarıçapı kaç cm\'dir?',
      viz: circRD('?', '12 cm'),
      lines: ['Çap, yarıçapın $2$ katıdır.', 'Yarıçapı bulmak için çapı $2$\'ye böl.', '$12 \\div 2 = 6$', 'Yarıçap $6$ cm.'],
    },
    {
      k: 'input',
      text: 'Çapı $18$ cm olan çemberin yarıçapı kaç cm\'dir?',
      viz: circRD('?', '18 cm'),
      answer: 9,
      unit: 'cm',
      hints: ['Çap yarıçapın kaç katıdır?', 'Çapı $2$\'ye böl.'],
      solution: 'Yarıçap, çapın yarısıdır: $18 \\div 2 = 9$. Yarıçap $9$ cm.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1937',
      who: 'Mustafa Kemal Atatürk',
      text: 'Atatürk, 1937\'de basılan "Geometri" kitabını yazdı. Arapça terimlerin yerine Türkçe karşılıklar önerdi.\n\n"Müselles" **üçgen**, "zaviye" **açı**, "dılı" **kenar** oldu.',
      viz: { t: 'table', head: ['Eski terim', 'Türkçe'], rows: [['Müselles', 'üçgen'], ['Zaviye', 'açı'], ['Dılı', 'kenar']] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Tekerlek bir çemberdir. Pizza bir dairedir. Kapı ve defter dikdörtgendir. Çatının ucu üçgendir.\n\nUsta bir kapı çerçevesi yaparken dik açıları kontrol eder.',
      viz: {
        t: 'geo',
        pts: { P: [0, 0], Q: [4, 0], R: [4, 3], S: [0, 3], T: [2, 5], D: [0.6, 0], E: [1.8, 0], F: [1.8, 2], G: [0.6, 2], W: [3, 1.9] },
        polys: ['PQRS', { p: 'SRT', fill: 'acc' }, { p: 'DEFG', fill: 'info' }],
        circles: [{ c: 'W', r: 0.6, fill: 'ok' }],
        hide: ['P', 'Q', 'R', 'S', 'T', 'D', 'E', 'F', 'G', 'W'],
        note: 'Çatı üçgen, kapı dikdörtgen, pencere daire.',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Üçgen: 3 kenar, 3 köşe. Kare ve dikdörtgen: 4 kenar, 4 köşe, 4 dik açı.\n- Çap $= 2 \\times$ yarıçap.\n\nKarıştırma: **çember** yalnız çizgidir, **daire** çizgi ve içidir.',
      viz: {
        t: 'table',
        head: ['Şekil', 'Kenar', 'Köşe'],
        rows: [
          ['Üçgen', '$3$', '$3$'],
          ['Kare', '$4$', '$4$'],
          ['Dikdörtgen', '$4$', '$4$'],
          ['Çember', '$0$', '$0$'],
        ],
      },
    },

  ],
  gens: [
    // count edges and corners
    (r, lv) => {
      const shapes: [string, number][] = [['üçgen', 3], ['kare', 4], ['dikdörtgen', 4]];
      if (lv === 1) {
        const [name, n] = r.pick(shapes);
        const poss = name === 'kare' ? 'karenin' : `${name}in`;
        const edge = r.bool();
        return numQ({
          text: `Bir ${poss} kaç ${edge ? 'kenarı' : 'köşesi'} vardır?`,
          ans: n,
          wrong: [n - 1, n + 1, n + 2],
          sol: [`${name[0].toUpperCase() + name.slice(1)}: $${n}$ kenar, $${n}$ köşe.`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 5);
        const b = r.int(2, 5);
        const edge = r.bool();
        return numQ({
          text: `${a} üçgen ve ${b} kare var. Hepsinin ${edge ? 'kenarları' : 'köşeleri'} toplam kaçtır?`,
          ans: 3 * a + 4 * b,
          wrong: [a + b, 3 * b + 4 * a, 7 * (a + b) - 1, 3 * a + 3 * b],
          sol: [`Üçgenler: $${a} \\times 3 = ${3 * a}$`, `Kareler: $${b} \\times 4 = ${4 * b}$`, `Toplam: $${3 * a} + ${4 * b} = ${3 * a + 4 * b}$`],
        });
      }
      const a = r.int(2, 6);
      const b = r.int(2, 6);
      const c = r.int(2, 6);
      return numQ({
        text: `${a} üçgen, ${b} kare ve ${c} dikdörtgenin köşeleri toplam kaçtır?`,
        ans: 3 * a + 4 * b + 4 * c,
        wrong: [a + b + c, 3 * (a + b + c), 4 * (a + b + c), 3 * a + 4 * b + 3 * c],
        sol: [`Üçgenler: $${a} \\times 3 = ${3 * a}$`, `Kareler: $${b} \\times 4 = ${4 * b}$`, `Dikdörtgenler: $${c} \\times 4 = ${4 * c}$`, `Toplam: $${3 * a} + ${4 * b} + ${4 * c} = ${3 * a + 4 * b + 4 * c}$`],
      });
    },
    // radius and diameter
    (r, lv) => {
      if (lv === 1) {
        const rad = r.int(2, 9);
        const toDiam = r.bool();
        return numQ({
          text: toDiam ? `Bir çemberin yarıçapı $${rad}$ cm. Çapı kaç cm'dir?` : `Bir çemberin çapı $${2 * rad}$ cm. Yarıçapı kaç cm'dir?`,
          viz: { t: 'geo', pts: { O: [0, 0], A: [3, 0], B: [-3, 0] }, circles: [{ c: 'O', through: 'A' }], segs: [{ s: 'AB', label: toDiam ? '?' : `${2 * rad} cm` }] },
          ans: toDiam ? 2 * rad : rad,
          unit: 'cm',
          wrong: toDiam ? [rad, rad + 2, 3 * rad, rad * rad] : [2 * rad, rad + 2, rad - 1, 4 * rad],
          sol: toDiam ? ['Çap, yarıçapın iki katıdır.', `$2 \\times ${rad} = ${2 * rad}$`] : ['Yarıçap, çapın yarısıdır.', `$${2 * rad} \\div 2 = ${rad}$`],
        });
      }
      if (lv === 2) {
        const rad = r.int(5, 24);
        return numQ({
          text: `Bir çemberin çapı $${2 * rad}$ cm. Yarıçapı kaç cm'dir?`,
          ans: rad,
          unit: 'cm',
          wrong: [2 * rad, 4 * rad, rad + 2, rad - 1],
          sol: ['Yarıçap, çapın yarısıdır.', `$${2 * rad} \\div 2 = ${rad}$`],
        });
      }
      const rad = r.int(3, 15);
      const extra = r.int(2, 6);
      return numQ({
        text: `Bir çemberin çapı $${2 * rad}$ cm. Yarıçapı bu çemberden $${extra}$ cm uzun olan başka bir çemberin çapı kaç cm'dir?`,
        ans: 2 * (rad + extra),
        unit: 'cm',
        wrong: [rad + extra, 2 * rad + extra, 2 * rad, 4 * rad + extra],
        sol: [`İlk çemberin yarıçapı: $${2 * rad} \\div 2 = ${rad}$`, `Yeni yarıçap: $${rad} + ${extra} = ${rad + extra}$`, `Yeni çap: $2 \\times ${rad + extra} = ${2 * (rad + extra)}$`],
      });
    },
    // which shape?
    (r, lv) => {
      const all = ['Üçgen', 'Kare', 'Dikdörtgen', 'Çember', 'Daire'];
      const desc: Record<string, string[]> = {
        Üçgen: ['3 kenarı ve 3 köşesi var.', 'Üç köşesi olan şekil.'],
        Kare: ['4 kenarı da eşit uzunlukta ve 4 köşesi dik açı.', 'Dört kenarı eşit olan ve köşeleri dik açı olan şekil.'],
        Dikdörtgen: ['4 köşesi dik açı. Yan yana duran kenarlarının uzunluğu farklı.', 'Karşılıklı kenarları eşit ve yan kenarları farklı uzunlukta olan, dik köşeli şekil.'],
        Çember: ['Köşesi yok. Yalnız bir çizgi. İçi boş.', 'Merkezden aynı uzaklıktaki noktaların çizgisi. İçi boş.'],
        Daire: ['Köşesi yok. Çizgisi ve içi birlikte alınır.', 'Çemberin çizgisi ve içi birlikte alınır. İçi dolu.'],
      };
      const pool = lv === 1 ? ['Üçgen', 'Kare', 'Çember'] : lv === 2 ? ['Üçgen', 'Kare', 'Dikdörtgen', 'Çember'] : ['Dikdörtgen', 'Çember', 'Daire', 'Kare'];
      const name = r.pick(pool);
      const text = r.pick(desc[name]);
      return mcq({
        text: `"${text}" Bu şeklin adı nedir?`,
        right: name,
        wrong: all.filter((x) => x !== name && !(name === 'Kare' && x === 'Dikdörtgen')),
        sol: [`Anlatılan şekil: ${name.toLowerCase()}.`, text],
      });
    },
  ],
};

// ---------------------------------------------------------------- Simetri
/** coloured cells on a grid of width w: left half [x, y] cells and, optionally, their mirror image */
const cellRects = (cells: [number, number][], tone: 'info' | 'ok') => cells.map(([x, y]) => ({ x, y, w: 1, h: 1, tone }));
/** the symmetry line of a squared paper: a rectangle of width 0 is drawn as a vertical line */
const axisRect = (x: number, h: number) => ({ x: x - 0.04, y: 0, w: 0.08, h, tone: 'warn' as const });

/** a flag on a pole; `dir` 1 points right, -1 points left; the pole stands at x */
const flag = (x: number, dir: 1 | -1, n: string): Record<string, [number, number]> => ({
  [`${n}1`]: [x, 0],
  [`${n}2`]: [x, 3],
  [`${n}3`]: [x + 1.5 * dir, 2.4],
  [`${n}4`]: [x, 1.8],
});

const simetri: Lesson = {
  id: 'ilk-simetri',
  goal: 'Simetri doğrusunu bulabilir, şekillerin simetri doğrularını sayabilir ve kareli kâğıtta ayna simetriğini çizebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir kelebeğin sol kanadı ile sağ kanadı birbirinin aynısıdır. Yaprakların da çoğu böyledir.\n\nBir kâğıdı ortadan katlarsan iki yarı üst üste oturursa şekil simetriktir.',
      viz: {
        t: 'geo',
        pts: {
          M: [0, 0.3], L: [0, -0.2], T: [0, 3.3], Q: [0, -2.9],
          U1: [1.5, 2.8], U2: [3.2, 2.4], U3: [2.6, 0.6], D1: [2.4, -0.4], D2: [2.2, -2.2], D3: [0.8, -2.4],
          V1: [-1.5, 2.8], V2: [-3.2, 2.4], V3: [-2.6, 0.6], E1: [-2.4, -0.4], E2: [-2.2, -2.2], E3: [-0.8, -2.4],
        },
        polys: [{ p: 'MU1U2U3', fill: 'info' }, { p: 'LD1D2D3', fill: 'info' }, { p: 'MV1V2V3', fill: 'info' }, { p: 'LE1E2E3', fill: 'info' }],
        segs: [{ s: 'TQ', dash: true, tone: 'warn' }],
        hide: ['M', 'L', 'T', 'Q', 'U1', 'U2', 'U3', 'D1', 'D2', 'D3', 'V1', 'V2', 'V3', 'E1', 'E2', 'E3'],
      },
    },
    {
      k: 'explain',
      text: 'Bir şekli bir çizgi boyunca katla. İki yarı tam üst üste oturuyorsa bu çizgiye **simetri doğrusu** denir.\n\nŞekilde kesikli çizgi simetri doğrusudur.',
      viz: {
        t: 'dyn',
        param: { label: 'Katlama', min: 0, max: 180, step: 10, value: 0, unit: '°' },
        view: (v): Geo => ({
          t: 'geo',
          pts: { A: [0, 0], M: [2, 0], C: [2, 3], P: [2 + 2 * Math.cos((v * Math.PI) / 180), 0], Z: [4, 0] },
          polys: [{ p: 'AMC', fill: 'info' }, { p: 'MPC', fill: 'ok' }],
          segs: [{ s: 'CM', dash: true, tone: 'warn' }],
          hide: ['M', 'Z'],
          noName: ['A', 'C', 'P'],
        }),
        caption: (v) => (v === 180 ? 'Sağ yarı, sol yarının tam üstüne oturdu.' : v === 0 ? 'Sağ yarıyı kesikli çizgiden katlayacağız.' : 'Sağ yarı kesikli çizgi boyunca katlanıyor.'),
        play: true,
      },
      rule: 'Simetri doğrusu, şekli katlayınca iki yarının tam üst üste oturduğu çizgidir.',
    },
    {
      k: 'quiz',
      text: 'Kare olmayan bir dikdörtgeni köşegeni (karşılıklı iki köşeyi birleştiren çizgi) boyunca katlarsan iki yarı üst üste oturur mu?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [7, 0], C: [7, 2.4], D: [0, 2.4] }, polys: ['ABCD'], segs: [{ s: 'AC', dash: true, tone: 'warn' }], noName: ['A', 'B', 'C', 'D'] },
      options: ['Evet, oturur', 'Hayır, oturmaz', 'Yalnız kâğıt ince ise', 'Yalnız kenarlar $5$ cm ise'],
      answer: 1,
      why: 'Köşegenden katlayınca köşeler üst üste gelmez. Dikdörtgenin simetri doğruları, karşılıklı kenarların orta noktalarını birleştirir.',
    },
    {
      k: 'explain',
      text: 'Bir şeklin birden çok simetri doğrusu olabilir. Karenin 4 tane vardır: ikisi kenar ortalarından, ikisi köşegenlerden geçer.',
      viz: { t: 'geo', pts: { A: [0, 0], B: [4, 0], C: [4, 4], D: [0, 4], E: [2, 0], F: [4, 2], G: [2, 4], H: [0, 2] }, polys: ['ABCD'], segs: [{ s: 'EG', dash: true, tone: 'warn' }, { s: 'FH', dash: true, tone: 'warn' }, { s: 'AC', dash: true, tone: 'info' }, { s: 'BD', dash: true, tone: 'info' }], hide: ['E', 'F', 'G', 'H'] },
    },
    {
      k: 'explain',
      text: 'Bazı şekillerin simetri doğrusu sayısı:',
      viz: {
        t: 'table',
        head: ['Şekil', 'Simetri doğrusu'],
        rows: [
          ['Kare', '4'],
          ['Dikdörtgen (kare değil)', '2'],
          ['İki kenarı eşit üçgen', '1'],
          ['Çember', 'çok fazla'],
        ],
      },
      rule: 'Kare 4, dikdörtgen 2 simetri doğrusuna sahiptir. Çemberin her çapı bir simetri doğrusudur.',
    },
    {
      k: 'quiz',
      text: 'Kare olmayan bir dikdörtgenin kaç simetri doğrusu vardır?',
      viz: { t: 'geo', pts: { A: [0, 0], B: [6, 0], C: [6, 2.5], D: [0, 2.5] }, polys: [{ p: 'ABCD', fill: 'info' }], noName: ['A', 'B', 'C', 'D'] },
      options: ['$1$', '$2$', '$3$', '$4$'],
      answer: 1,
      why: 'Karşılıklı kenarların orta noktalarını birleştiren 2 çizgi vardır. $4$ yanıtı karenin simetri doğrusu sayısıdır.',
    },
    {
      k: 'explain',
      text: 'Kareli kâğıtta simetri doğrusunun bir yanındaki kareye karşı, öbür yanda **ayna simetriği** vardır. Doğruya aynı uzaklıktadır.\n\nKare doğrunun 2 kare solundaysa, simetriği 2 kare sağındadır.',
      viz: {
        t: 'dyn',
        param: { label: 'Uzaklık', min: 1, max: 4, value: 2 },
        view: (v) => ({ t: 'grid', w: 8, h: 1, rects: [{ x: 4 - v, y: 0, w: 1, h: 1, tone: 'info' }, { x: 3 + v, y: 0, w: 1, h: 1, tone: 'ok' }, axisRect(4, 1)], note: 'Sarı çizgi: simetri doğrusu.' }),
        caption: (v) => `Mavi kare doğrunun $${v}$ kare solunda. Simetriği $${v}$ kare sağında.`,
      },
      rule: 'Ayna simetriğinde her nokta, simetri doğrusunun öbür yanında aynı uzaklıktadır.',
    },
    {
      k: 'example',
      text: 'Simetri doğrusu 8 karelik şeridin ortasında. Doğrunun solundaki boyalı kare soldan 2. sütunda. Simetriği soldan kaçıncı sütundadır?',
      viz: { t: 'grid', w: 8, h: 2, rects: [{ x: 1, y: 0, w: 1, h: 1, tone: 'info' }, { x: 6, y: 0, w: 1, h: 1, tone: 'ok' }, axisRect(4, 2)], note: 'Sarı çizgi: simetri doğrusu.' },
      lines: ['Şerit 8 karedir. Doğru, 4. ve 5. sütunun arasında.', 'Boyalı kare soldan 2. sütun. Doğruya kadar 2 kare daha var.', 'Simetrisi doğrunun sağında, aynı uzaklıkta.', 'Sağ uçtan 2. sütun: soldan $9 - 2 = 7$. Yanıt: $7$.'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Ayna simetriğinde şeklin yönü ters döner. Solda sağa bakan şekil, karşıda sola bakar.\n\nŞekli sadece öteleyip kaydırmak simetri değildir.',
      viz: {
        t: 'dyn',
        param: { label: 'Hareket', min: 1, max: 2, value: 1 },
        view: (v): Geo => ({
          t: 'geo',
          pts: { ...flag(-3, 1, 'F'), ...(v === 1 ? flag(3, -1, 'G') : flag(3, 1, 'G')), T: [0, 3.4], Q: [0, -0.4], Y: [4.6, 0] },
          segs: [{ s: 'F1F2' }, { s: 'G1G2' }, { s: 'TQ', dash: true, tone: 'warn' }],
          polys: [{ p: 'F2F3F4', fill: 'info' }, { p: 'G2G3G4', fill: v === 1 ? 'ok' : 'err' }],
          hide: ['F1', 'F2', 'F3', 'F4', 'G1', 'G2', 'G3', 'G4', 'T', 'Q', 'Y'],
        }),
        caption: (v) => (v === 1 ? 'Ayna simetriği: bayrak artık sola bakıyor.' : 'Yalnız kaydırdık: bayrak hâlâ sağa bakıyor. Bu simetri değil.'),
      },
    },
    {
      k: 'input',
      text: 'Solda 5 boyalı kare var. Şekli simetri doğrusuna göre tamamlarsan toplam kaç kare boyalı olur?',
      viz: { t: 'grid', w: 8, h: 3, rects: [...cellRects([[3, 2], [3, 1], [3, 0], [2, 1], [1, 1]], 'info'), axisRect(4, 3)], note: 'Sarı çizgi: simetri doğrusu.' },
      answer: 10,
      hints: ['Her boyalı kareye karşılık, öbür tarafta bir boyalı kare gelir.', 'Sol tarafta $5$, sağ tarafta da $5$ kare olur.'],
      solution: 'Sağ yanda da $5$ boyalı kare olur. Toplam: $5 + 5 = 10$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1872',
      who: 'Felix Klein, Erlangen',
      text: 'Klein geometriyi yeniden tanımladı. Bir şekli taşıyınca, döndürünce veya yansıtınca değişmeyen özellikleri inceledi.\n\nYansıtmak, ayna simetriğini almaktır. Uzunluk ve açı değişmez.',
      viz: {
        t: 'geo',
        pts: { A: [-4, 0], B: [-1, 0], C: [-3, 2.5], "A'": [4, 0], "B'": [1, 0], "C'": [3, 2.5], T: [0, 3], Q: [0, -0.5] },
        polys: [{ p: 'ABC', fill: 'info' }, { p: "A'B'C'", fill: 'ok' }],
        segs: [{ s: 'AB', tick: 1 }, { s: "A'B'", tick: 1 }, { s: 'BC', tick: 2 }, { s: "B'C'", tick: 2 }, { s: 'CA', tick: 3 }, { s: "C'A'", tick: 3 }, { s: 'TQ', dash: true, tone: 'warn' }],
        hide: ['T', 'Q'],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '**A**, **H**, **M** harfleri ortadan katlanınca üst üste oturur. Kelebek, yaprak ve araba ön yüzü de simetriktir.\n\nAmbulansın önündeki yazı ters yazılır. Dikiz aynasında doğru okunur.',
      viz: {
        t: 'geo',
        pts: {
          P1: [-5, 0], P2: [-4, 3], P3: [-3, 0], P4: [-4.6, 1.2], P5: [-3.4, 1.2],
          H1: [-1, 0], H2: [-1, 3], H3: [1, 0], H4: [1, 3], H5: [-1, 1.5], H6: [1, 1.5],
          M1: [3, 0], M2: [3, 3], M3: [4, 1.2], M4: [5, 3], M5: [5, 0],
          X1: [-4, -0.4], X2: [-4, 3.4], Y1: [0, -0.4], Y2: [0, 3.4], Z1: [4, -0.4], Z2: [4, 3.4],
        },
        segs: [
          { s: 'P1P2', tone: 'info' }, { s: 'P2P3', tone: 'info' }, { s: 'P4P5', tone: 'info' },
          { s: 'H1H2', tone: 'info' }, { s: 'H3H4', tone: 'info' }, { s: 'H5H6', tone: 'info' },
          { s: 'M1M2', tone: 'info' }, { s: 'M2M3', tone: 'info' }, { s: 'M3M4', tone: 'info' }, { s: 'M4M5', tone: 'info' },
          { s: 'X1X2', dash: true, tone: 'warn' }, { s: 'Y1Y2', dash: true, tone: 'warn' }, { s: 'Z1Z2', dash: true, tone: 'warn' },
        ],
        hide: ['P1', 'P2', 'P3', 'P4', 'P5', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'M1', 'M2', 'M3', 'M4', 'M5', 'X1', 'X2', 'Y1', 'Y2', 'Z1', 'Z2'],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Simetri doğrusu, şekli iki aynı yarıya böler.\n- Kare 4, dikdörtgen 2 simetri doğrusuna sahiptir.\n- Ayna simetriği, doğruya aynı uzaklıktadır.\n\nKarıştırma: dikdörtgenin **köşegeni** simetri doğrusu değildir.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [5, 0], C: [5, 3], D: [0, 3], E: [2.5, 0], F: [5, 1.5], G: [2.5, 3], H: [0, 1.5] },
        polys: ['ABCD'],
        segs: [{ s: 'EG', dash: true, tone: 'warn' }, { s: 'FH', dash: true, tone: 'warn' }, { s: 'AC', dash: true, tone: 'err' }],
        hide: ['E', 'F', 'G', 'H'],
        noName: ['A', 'B', 'C', 'D'],
        note: 'Sarı: simetri doğrusu. Kırmızı köşegen değil.',
      },

    },
  ],
  gens: [
    // how many lines of symmetry
    (r, lv) => {
      if (lv === 1) {
        const [name, n] = r.pick([['Karenin', 4], ['Kare olmayan bir dikdörtgenin', 2], ['İki kenarı eşit bir üçgenin', 1]] as const);
        return numQ({
          text: `${name} kaç simetri doğrusu vardır?`,
          ans: n,
          wrong: [n + 1, n - 1, n + 2, 0],
          sol: [`${name} simetri doğrusu sayısı: $${n}$.`],
        });
      }
      const L: [string, number][] = [['A', 1], ['H', 2], ['X', 2], ['T', 1], ['M', 1], ['E', 1], ['N', 0], ['Z', 0], ['F', 0], ['P', 0], ['L', 0]];
      if (lv === 2) {
        const [ch, n] = r.pick(L);
        return numQ({
          text: `Düz yazı tipiyle yazılmış **${ch}** harfinin kaç simetri doğrusu vardır?`,
          ans: n,
          wrong: [n + 1, n + 2, n === 0 ? 3 : n - 1, 4],
          sol: [`**${ch}** harfini katlamayı dene.`, n === 0 ? 'Hiçbir çizgiden katlayınca iki yarı üst üste oturmaz.' : `**${ch}** için $${n}$ simetri doğrusu vardır.`],
        });
      }
      const picks = r.shuffle(L).slice(0, 3);
      const total = picks.reduce((s, p) => s + p[1], 0);
      return numQ({
        text: `**${picks.map((p) => p[0]).join('**, **')}** harflerinin (düz yazı tipi) simetri doğrusu sayıları toplamı kaçtır?`,
        ans: total,
        wrong: [total + 1, total + 2, picks.length, Math.max(total - 1, 0)],
        sol: picks.map((p) => `**${p[0]}**: $${p[1]}$`).concat([`Toplam: $${total}$`]),
      });
    },
    // the column of the mirror image
    (r, lv) => {
      const w = lv === 1 ? 8 : lv === 2 ? r.pick([10, 12]) : r.pick([14, 16, 20]);
      const c = r.int(1, w / 2);
      const m = w + 1 - c;
      return numQ({
        text: `Kareli kâğıt ${w} kare genişliğinde. Simetri doğrusu tam ortadadır. Boyalı kare soldan ${c}. sütunda. Simetriği soldan kaçıncı sütundadır?`,
        viz: lv < 3 ? { t: 'grid', w, h: 1, rects: [{ x: c - 1, y: 0, w: 1, h: 1, tone: 'info' }], note: 'Simetri doğrusu ortadadır.' } : undefined,
        ans: m,
        wrong: [w - c, c + w / 2, w / 2 + c - 1, c],
        sol: [`Simetri doğrusu ortada. Soldan $${c}$. sütunun simetrisi, sağ uçtan $${c}$. sütundur.`, `Sağdan $${c}$. sütun, soldan $${w} + 1 - ${c} = ${m}$. sütundur.`],
      });
    },
    // the mirror distance
    (r, lv) => {
      const d = r.int(2, lv === 1 ? 6 : 12);
      if (lv === 1)
        return numQ({
          text: `Bir kare, simetri doğrusunun $${d}$ kare solunda. Ayna simetriği doğrunun kaç kare sağındadır?`,
          ans: d,
          wrong: [2 * d, d + 1, d - 1, d / 2],
          sol: ['Ayna simetriği, doğruya aynı uzaklıktadır.', `Yanıt: $${d}$ kare.`],
        });
      if (lv === 2)
        return numQ({
          text: `Bir nokta, simetri doğrusunun $${d}$ cm solunda. Ayna simetriği doğrunun öbür yanında aynı uzaklıkta. İkisi arasındaki uzaklık kaç cm'dir?`,
          ans: 2 * d,
          unit: 'cm',
          wrong: [d, d + d + 1, 3 * d, d * d],
          sol: [`Nokta doğrunun $${d}$ cm solunda, simetriği $${d}$ cm sağında.`, `Aralarındaki uzaklık: $${d} + ${d} = ${2 * d}$ cm.`],
        });
      const between = 2 * d;
      return numQ({
        text: `Bir nokta ile ayna simetriği arası $${between}$ cm. Nokta simetri doğrusundan kaç cm uzaktadır?`,
        ans: d,
        unit: 'cm',
        wrong: [between, 2 * between, d + 1, d - 1],
        sol: ['Nokta ve simetriği doğruya aynı uzaklıktadır.', `İkisi toplam $${between}$ cm: $${between} \\div 2 = ${d}$ cm.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Örüntüler
const oruntu: Lesson = {
  id: 'ilk-oruntu',
  goal: 'Tekrarlayan ve artan örüntülerin kuralını bulabilir, sıradaki ve istenen terimi yazabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Haftanın günleri hep aynı sırayla döner: pazartesi, salı, çarşamba... Yer döşemesindeki karolar bir kırmızı, bir mavi diye sıralanır.\n\nBu düzenin bir kuralı var. Kuralı bulursan sonrasını bilirsin.',
      viz: {
        t: 'table',
        rows: [[1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ s: `$${i}$`, tone: i % 2 ? ('err' as const) : ('info' as const) }))],
      },
    },
    {
      k: 'explain',
      text: 'Aynı grubun tekrar edildiği düzene **tekrarlayan örüntü** denir. Tekrar eden gruba **birim** diyelim.\n\nŞekilde birim: ● ■ ■. Sonra yine ● ■ ■ gelir.',
      viz: { t: 'table', rows: [['●', '■', '■', '●', '■', '■', '●', '?']] },
      rule: 'Tekrarlayan örüntüde bir birim tekrar eder. Birimi bulursan sırayı bilirsin.',
    },
    {
      k: 'quiz',
      text: 'Örüntü ● ■ ■ ● ■ ■ ... şeklinde sürüyor. 10. şekil hangisidir?',
      viz: { t: 'table', head: ['1.', '2.', '3.', '4.', '5.', '6.', '…', '10.'], rows: [['●', '■', '■', '●', '■', '■', '…', { s: '?', tone: 'warn' }]] },
      options: ['●', '■', '▲', 'Bilinemez'],
      answer: 0,
      why: 'Birim 3 şekildir. 3., 6., 9. şekil birimin sonudur (■). 10. şekil yeni birimin başıdır: ●.',
    },
    {
      k: 'explain',
      text: 'Sayılarla da örüntü olur. $2, 5, 8, 11, \\dots$ sayılarında her sayı, öncekinden $3$ fazladır.\n\nKural: her seferinde $3$ ekle.',
      viz: { t: 'numline', min: 0, max: 14, step: 1, labelEvery: 1, jumps: [{ from: 2, to: 5, label: '+3' }, { from: 5, to: 8, label: '+3' }, { from: 8, to: 11, label: '+3' }] },
      rule: 'Sayı örüntüsünün kuralı, her terimden sonrakine geçiş yoludur: örneğin her seferinde $3$ ekle.',
    },
    {
      k: 'explain',
      text: 'Kural çarpma da olabilir. $1, 2, 4, 8, 16, \\dots$ sayılarında her sayı öncekinin $2$ katıdır.\n\nÇarpan örüntüler çok hızlı büyür.',
      viz: {
        t: 'dyn',
        param: { label: 'Sıra', min: 1, max: 8, value: 5 },
        view: (v) => ({ t: 'chart', kind: 'bar', data: Array.from({ length: v }, (_, i) => ({ label: `${i + 1}.`, value: 2 ** i, tone: i === v - 1 ? ('acc' as const) : ('info' as const) })), yMax: 128 }),
        caption: (v) => (v === 1 ? '1. sayı: $1$.' : `${v}. sayı: $${2 ** (v - 2)} \\times 2 = ${2 ** (v - 1)}$.`),
        play: true,
      },
      rule: 'Kural çarpma olabilir: $1, 2, 4, 8, \\dots$ örüntüsünde her sayı öncekinin $2$ katıdır.',
    },
    {
      k: 'explain',
      text: 'Şekiller de büyüyerek örüntü yapar. Her adımda pullar artar: $1$, $3$, $5$.\n\nKural: her adımda $2$ pul ekle. Sonraki adımda $7$ pul olur.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 1, max: 5, value: 3 },
        view: (v) => ({ t: 'dots', groups: Array.from({ length: v }, (_, i) => 2 * i + 1), perRow: 5, labels: Array.from({ length: v }, (_, i) => `${i + 1}.`) }),
        caption: (v) => (v === 1 ? '1. adımda $1$ pul.' : `${v}. adımda $${2 * v - 3} + 2 = ${2 * v - 1}$ pul.`),
        play: true,
      },
      rule: 'Genişleyen şekil örüntüsünde her adımda eklenen miktar sabittir.',
    },
    {
      k: 'quiz',
      text: '$2, 6, 18, 54, \\dots$ örüntüsünün kuralı nedir?',
      viz: {
        t: 'numline',
        min: 0,
        max: 60,
        step: 2,
        labelEvery: 5,
        marks: [{ x: 2 }, { x: 6 }, { x: 18 }, { x: 54 }],
        jumps: [{ from: 2, to: 6, label: '?' }, { from: 6, to: 18, label: '?' }, { from: 18, to: 54, label: '?' }],
      },
      options: ['Her seferinde $4$ ekle', 'Her seferinde $3$ ile çarp', 'Her seferinde $2$ ile çarp', 'Her seferinde $3$ ekle'],
      answer: 1,
      why: '$2 \\times 3 = 6$, $6 \\times 3 = 18$, $18 \\times 3 = 54$. Her sayı öncekinin $3$ katıdır. Toplama kuralı tüm sayılara uymaz.',
    },
    {
      k: 'example',
      text: '$4, 7, 10, 13, \\dots$ örüntüsünde sonraki sayı kaçtır?',
      viz: {
        t: 'table',
        head: ['Sıra', '1', '2', '3', '4', '5'],
        rows: [
          ['Sayı', '$4$', '$7$', '$10$', '$13$', { s: '$16$', tone: 'ok' }],
          ['Fark', '', '$+3$', '$+3$', '$+3$', '$+3$'],
        ],
      },
      lines: ['Sayılar artıyor. Farklara bak.', '$7 - 4 = 3$, $10 - 7 = 3$, $13 - 10 = 3$', 'Her seferinde $3$ ekleniyor.', 'Sonraki sayı: $13 + 3 = 16$'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$2, 4, 8$ için hemen kural söyleme. $2 \\to 4$ geçişi hem "+2" hem "$\\times 2$" olabilir.\n\n$4 \\to 8$ geçişine de bak. Orada $+4$ var. Yani kural "$\\times 2$". Kuralı tüm geçişlerde dene.',
      viz: {
        t: 'table',
        head: ['Kural', '1.', '2.', '3.'],
        rows: [
          ['$+2$', '$2$', '$4$', { s: '$6$', tone: 'err' }],
          ['$\\times 2$', '$2$', '$4$', { s: '$8$', tone: 'ok' }],
        ],
      },
    },
    {
      k: 'input',
      text: 'Sırayı tamamla:\n\n$$5, \\; 9, \\; 13, \\; 17, \\; \\square$$',
      viz: { t: 'numline', min: 0, max: 24, step: 1, labelEvery: 4, marks: [{ x: 5 }, { x: 9 }, { x: 13 }, { x: 17 }], jumps: [{ from: 5, to: 9 }, { from: 9, to: 13 }, { from: 13, to: 17 }] },
      answer: 21,
      hints: ['Komşu sayılar arasındaki farka bak.', 'Her seferinde $4$ ekleniyor.'],
      solution: '$9 - 5 = 4$, $13 - 9 = 4$. Her seferinde $4$ ekleniyor. $17 + 4 = 21$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1202',
      who: 'Pisalı Leonardo (Fibonacci)',
      text: 'Fibonacci, tavşanların çoğalmasını anlatan bir problem sordu. Cevap ünlü bir örüntü oldu:\n\n$$1, 1, 2, 3, 5, 8, 13, \\dots$$\n\nHer sayı, kendinden önceki iki sayının toplamıdır.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [1, 0], C: [1, 1], D: [0, 1], E: [2, 0], F: [2, 1], G: [2, 3], H: [0, 3], I: [-3, 3], J: [-3, 0], K: [-3, -5], L: [2, -5], M: [10, -5], N: [10, 3] },
        polys: [{ p: 'ABCD', fill: 'acc' }, { p: 'BEFC', fill: 'acc' }, { p: 'DFGH', fill: 'info' }, { p: 'JAHI', fill: 'ok' }, { p: 'KLEJ', fill: 'vio' }, { p: 'LMNG', fill: 'dim' }],
        texts: [{ at: [0.5, 0.5], s: '1' }, { at: [1.5, 0.5], s: '1' }, { at: [1, 2], s: '2' }, { at: [-1.5, 1.5], s: '3' }, { at: [-0.5, -2.5], s: '5' }, { at: [6, -1], s: '8' }],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'],
        note: 'Kenarları 1, 1, 2, 3, 5, 8 olan kareler',
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Takvim, otobüs saatleri ve müzik ritmi tekrarlayan örüntülerdir. Duvar kâğıdı ve halı desenleri de öyledir.\n\nTaksi ücreti her kilometrede aynı miktarda artar. Bu da bir sayı örüntüsüdür.',
      viz: {
        t: 'table',
        head: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
        rows: [0, 7, 14].map((w) => [1, 2, 3, 4, 5, 6, 7].map((d) => (d === 1 ? { s: `$${w + d}$`, tone: 'info' as const } : `$${w + d}$`))),
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Tekrarlayan örüntüde bir birim tekrar eder.\n- Sayı örüntüsünde kural toplama veya çarpma olur.\n- Kuralı bulmak için komşu terimlere bak ve her geçişi dene.\n\nKarıştırma: **+3** ile **$\\times 3$** farklı örüntülerdir.',
      viz: {
        t: 'table',
        head: ['Kural', 'Örnek'],
        rows: [
          ['Birim tekrar', '● ■ ■ ● ■ ■'],
          ['$+3$', '$1, 4, 7, 10$'],
          ['$\\times 3$', '$1, 3, 9, 27$'],
        ],
      },

    },
  ],
  gens: [
    // add or subtract the same number
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(1, 10);
        const d = r.int(2, 5);
        return numQ({
          text: `Sırayı tamamla:\n\n$$${[0, 1, 2, 3].map((i) => a + i * d).join(', \\; ')}, \\; \\square$$`,
          ans: a + 4 * d,
          wrong: [a + 3 * d + 1, a + 5 * d, a + 4 * d + 1, a + 4 * d - 1],
          sol: [`Fark: $${a + d} - ${a} = ${d}$. Her seferinde $${d}$ ekleniyor.`, `$${a + 3 * d} + ${d} = ${a + 4 * d}$`],
        });
      }
      if (lv === 2) {
        const down = r.bool();
        const d = r.int(3, 9);
        const a = down ? r.int(40, 60) : r.int(5, 30);
        const sign = down ? -1 : 1;
        const terms = [0, 1, 2, 3, 4].map((i) => a + sign * i * d);
        const hole = r.int(1, 3);
        const row = terms.map((t, i) => (i === hole ? '\\square' : String(t)));
        return numQ({
          text: `Kutuya hangi sayı gelir?\n\n$$${row.join(', \\; ')}$$`,
          ans: terms[hole],
          wrong: [terms[hole] + d, terms[hole] - d, terms[hole] + 1, terms[hole] - 1],
          sol: [`Komşu sayıların farkı $${d}$. ${down ? 'Sayılar azalıyor.' : 'Sayılar artıyor.'}`, `Kutudan önceki sayı $${terms[hole - 1]}$. ${down ? 'Çıkar' : 'Ekle'}: $${terms[hole - 1]} ${down ? '-' : '+'} ${d} = ${terms[hole]}$`],
        });
      }
      const a = r.int(2, 9);
      const d = r.int(3, 8);
      const n = r.int(6, 9);
      return numQ({
        text: `Bir örüntünün ilk sayısı $${a}$. Her adımda $${d}$ artıyor. Örüntünün $${n}$. sayısı kaçtır?`,
        ans: a + (n - 1) * d,
        wrong: [a + n * d, a * n * d, a + (n - 2) * d, a * d + n],
        sol: [`$1.$ sayı $${a}$. $${n}$. sayıya gelmek için $${n - 1}$ adım atılır.`, `$${n - 1} \\times ${d} = ${(n - 1) * d}$`, `$${a} + ${(n - 1) * d} = ${a + (n - 1) * d}$`],
      });
    },
    // multiply by the same number
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(1, 3);
        return numQ({
          text: `Her sayı öncekinin $2$ katıdır. Sırayı tamamla:\n\n$$${[0, 1, 2].map((i) => a * 2 ** i).join(', \\; ')}, \\; \\square$$`,
          ans: a * 8,
          wrong: [a * 4 + 2, a * 6, a * 8 + 2, a * 4 + 4],
          sol: [`Her sayıyı $2$ ile çarp.`, `$${a * 4} \\times 2 = ${a * 8}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(2, 4);
        const a = r.int(1, 4);
        const terms = [0, 1, 2, 3, 4].map((i) => a * k ** i);
        const hole = r.int(1, 3);
        const row = terms.map((t, i) => (i === hole ? '\\square' : String(t)));
        return numQ({
          text: `Örüntünün kuralı çarpmadır. Kutuya hangi sayı gelir?\n\n$$${row.join(', \\; ')}$$`,
          ans: terms[hole],
          wrong: [terms[hole - 1] + k, terms[hole] + k, terms[hole] * 2, terms[hole] - 1],
          sol: [`Kural: her sayıyı $${k}$ ile çarp.`, `Kutudan önceki sayı $${terms[hole - 1]}$. $${terms[hole - 1]} \\times ${k} = ${terms[hole]}$`],
        });
      }
      const k = r.int(2, 3);
      const a = r.int(2, 4);
      const n = k === 2 ? r.int(5, 7) : 5;
      return numQ({
        text: `Örüntünün ilk üç sayısı $${a}, ${a * k}, ${a * k * k}$. Kural: her sayıyı $${k}$ ile çarp. $${n}$. sayı kaçtır?`,
        ans: a * k ** (n - 1),
        wrong: [a + (n - 1) * k, a * k * (n - 1), a * k ** n, a * k ** (n - 2)],
        sol: Array.from({ length: n - 3 }, (_, i) => `$${a * k ** (2 + i)} \\times ${k} = ${a * k ** (3 + i)}$`).concat([`$${n}$. sayı: $${a * k ** (n - 1)}$`]),
      });
    },
    // which shape comes at the n-th place
    (r, lv) => {
      const shapes = ['●', '■', '▲', '◆'];
      const u = lv === 1 ? 2 : lv === 2 ? 3 : 4;
      const unit = r.shuffle(shapes).slice(0, u);
      const n = lv === 1 ? r.int(7, 13) : lv === 2 ? r.int(10, 20) : r.int(25, 50);
      const ans = unit[(n - 1) % u];
      const shown = [...unit, ...unit];
      return mcq({
        text: `Şekiller aynı birimle tekrar ediyor. ${n}. şekil hangisidir?`,
        viz: { t: 'table', rows: [[...shown, '...']] },
        right: ans,
        wrong: shapes.filter((x) => x !== ans),
        sol: [`Birim $${u}$ şekildir.`, `$${n} \\div ${u}$ işleminde kalan $${n % u}$.`, n % u === 0 ? `Kalan $0$ ise birimin son şekli gelir: ${ans}` : `Kalan $${n % u}$ ise birimin ${n % u}. şekli gelir: ${ans}`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Cisimler
/** a cube drawn in oblique view: front face ABCD, back face EFGH; E is the hidden back corner.
 *  mode 1: one face coloured, 2: the edges coloured, 3: the corners as coloured dots */
function cubeGeo(mode: 0 | 1 | 2 | 3): Geo {
  const tone = mode === 2 ? ('info' as const) : ('fg' as const);
  const all = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  return {
    t: 'geo',
    pts: { A: [0, 0], B: [3, 0], C: [3, 3], D: [0, 3], E: [1.3, 1], F: [4.3, 1], G: [4.3, 4], H: [1.3, 4] },
    polys: mode === 1 ? [{ p: 'ABCD', fill: 'acc' }] : [],
    segs: [
      ...['AB', 'BC', 'CD', 'DA', 'BF', 'FG', 'GC', 'DH', 'HG'].map((s) => ({ s, tone })),
      ...['AE', 'EF', 'EH'].map((s) => ({ s, tone: mode === 2 ? ('info' as const) : ('dim' as const), dash: true })),
    ],
    ptTone: mode === 3 ? Object.fromEntries(all.map((n) => [n, 'acc' as const])) : undefined,
    hide: mode === 3 ? [] : all,
    noName: all,
  };
}

const cisimler: Lesson = {
  id: 'ilk-cisimler',
  goal: 'Küp, dikdörtgenler prizması, silindir, koni ve küreyi tanıyabilir; yüz, ayrıt ve köşe sayılarını söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Zar, kibrit kutusu, konserve, dondurma külahı, top. Hepsi üç boyutludur. Elinle tutabilirsin.\n\nKâğıda çizilen şekiller düzdür. Bunlar ise **cisim**dir.',
      viz: {
        t: 'geo',
        pts: { P: [-5, 0], Q: [-2, 0], R: [-2, 3], S: [-5, 3], A: [0, 0], B: [3, 0], C: [3, 3], D: [0, 3], E: [1.3, 1], F: [4.3, 1], G: [4.3, 4], H: [1.3, 4] },
        polys: [{ p: 'PQRS', fill: 'info' }, { p: 'ABCD', fill: 'info' }, { p: 'DCGH', fill: 'info' }, { p: 'BFGC', fill: 'info' }],
        segs: [{ s: 'AE', dash: true, tone: 'dim' }, { s: 'EF', dash: true, tone: 'dim' }, { s: 'EH', dash: true, tone: 'dim' }],
        texts: [{ at: [-3.5, -0.8], s: 'kare: düz' }, { at: [2, -0.8], s: 'küp: cisim' }],
        hide: ['P', 'Q', 'R', 'S', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      },
    },
    {
      k: 'explain',
      text: '**Küp**, zar gibi bir cisimdir. 6 düz **yüzü** vardır, hepsi karedir. İki yüzün buluştuğu çizgiye **ayrıt** denir: 12 ayrıtı var. Ayrıtların buluştuğu uca **köşe** denir: 8 köşesi var.',
      viz: {
        t: 'dyn',
        param: { label: 'Göster', min: 1, max: 3, value: 1 },
        view: (v) => cubeGeo(v as 1 | 2 | 3),
        caption: (v) => (v === 1 ? '**Yüz**: boyalı kare bir yüz. Küpün $6$ yüzü var.' : v === 2 ? '**Ayrıt**: mavi çizgiler. Üstte $4$, altta $4$, yanlarda $4$: $12$ ayrıt.' : '**Köşe**: turuncu noktalar. $8$ köşe.'),
      },
      rule: 'Küpün 6 yüzü, 12 ayrıtı ve 8 köşesi vardır.',
    },
    {
      k: 'explain',
      text: '**Dikdörtgenler prizması**, kibrit kutusu gibidir. Yüzleri dikdörtgendir. Karşılıklı yüzleri eşittir.\n\nKüp gibi onun da 6 yüzü, 12 ayrıtı ve 8 köşesi vardır.',
      viz: { t: 'solid', kind: 'prism' },
      rule: 'Dikdörtgenler prizmasının 6 yüzü, 12 ayrıtı ve 8 köşesi vardır.',
    },
    {
      k: 'quiz',
      text: 'Bir küpün kaç ayrıtı vardır?',
      viz: { t: 'solid', kind: 'cube' },
      options: ['$6$', '$8$', '$10$', '$12$'],
      answer: 3,
      why: 'Küpün 12 ayrıtı vardır: üstte 4, altta 4, yanlarda 4. $6$ yüz sayısı, $8$ köşe sayısıdır.',
    },
    {
      k: 'explain',
      text: '**Silindir**, konserve kutusu gibidir. Alt ve üst yüzü iki dairedir. Yan yüzü eğridir.\n\nSilindiri yatırırsan yuvarlanır.',
      viz: { t: 'solid', kind: 'cylinder' },
      rule: 'Silindirin 2 düz yüzü (daire) ve 1 eğri yüzü vardır.',
    },
    {
      k: 'explain',
      text: '**Koni**, dondurma külahı gibidir. Tabanı bir dairedir. Üstü sivri uçta birleşir. 1 düz yüzü ve 1 eğri yüzü vardır.',
      viz: { t: 'solid', kind: 'cone' },
      rule: 'Koninin 1 düz yüzü (daire) ve 1 eğri yüzü vardır.',
    },
    {
      k: 'explain',
      text: '**Küre**, top gibidir. Hiç düz yüzü, ayrıtı ve köşesi yoktur. Her yönüne yuvarlanır.',
      viz: { t: 'solid', kind: 'sphere' },
      rule: 'Kürenin düz yüzü, ayrıtı ve köşesi yoktur.',
    },
    {
      k: 'quiz',
      text: 'Hangi cisim her yönüne yuvarlanabilir?',
      viz: {
        t: 'geo',
        pts: {
          a: [0, 0], b: [2, 0], c: [2, 2], d: [0, 2], e: [0.8, 2.6], f: [2.8, 2.6], g: [2.8, 0.6],
          K: [4.4, 0], L: [4.4, 2], k1: [3.4, 0], k2: [3.4, 2], k3: [5.4, 0], k4: [5.4, 2],
          N: [7.6, 0], T: [7.6, 2.4], n1: [6.6, 0], n2: [8.6, 0],
          O: [10.6, 1.1],
        },
        polys: [{ p: 'abcd', fill: 'info' }, { p: 'dcfe', fill: 'info' }, { p: 'bgfc', fill: 'info' }],
        ellipses: [{ c: 'L', rx: 1, ry: 0.3, fill: 'info' }, { c: 'K', rx: 1, ry: 0.3 }, { c: 'N', rx: 1, ry: 0.3, fill: 'info' }, { c: 'O', rx: 1.1, ry: 0.3, dash: true, tone: 'dim' }],
        circles: [{ c: 'O', r: 1.1, fill: 'info' }],
        segs: ['k1k2', 'k3k4', 'Tn1', 'Tn2'],
        texts: [{ at: [1.2, -0.8], s: 'Küp' }, { at: [4.4, -0.8], s: 'Silindir' }, { at: [7.6, -0.8], s: 'Koni' }, { at: [10.6, -0.8], s: 'Küre' }],
        hide: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'K', 'L', 'k1', 'k2', 'k3', 'k4', 'N', 'T', 'n1', 'n2', 'O'],
      },
      options: ['Küp', 'Silindir', 'Koni', 'Küre'],
      answer: 3,
      why: 'Küre her yönüyle aynıdır, her yöne yuvarlanır. Silindir yalnız yan yatınca, koni ise dairesel bir yolda yuvarlanır. Küp yuvarlanmaz.',
    },
    {
      k: 'example',
      text: 'Küpün açınımı kaç kareden oluşur?',
      viz: { t: 'grid', w: 4, h: 3, cells: [[1, 2], [0, 1], [1, 1], [2, 1], [3, 1], [1, 0]] },
      lines: ['Küpü ayrıtlarından keserek düz kâğıda serersen **açınımı** olur.', 'Açınım, cismin yüzlerinin düz hâlidir.', 'Üstte 1, ortada 4, altta 1 kare var.', '$1 + 4 + 1 = 6$. Küpün 6 yüzü olduğu için 6 kare.'],
    },
    {
      k: 'input',
      text: 'Bir küpün yüz sayısı ile köşe sayısını topla. Toplam kaç?',
      viz: { t: 'solid', kind: 'cube' },
      answer: 14,
      hints: ['Küpün kaç yüzü var?', '$6$ yüz ve $8$ köşe var.'],
      solution: 'Küpün $6$ yüzü ve $8$ köşesi vardır. $6 + 8 = 14$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 2600 dolayı',
      who: 'Eski Mısırlılar, Giza',
      text: 'Mısır\'da Giza\'daki Büyük Piramit, yaklaşık 4500 yıl önce yapıldı. Tabanı karedir. Dört yan yüzü üçgendir.\n\nYapıcılar kenarları ve eğimleri ölçmek için geometri kullandı.',
      viz: { t: 'solid', kind: 'pyramid' },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Zar küptür. Süt kutusu ve kibrit kutusu prizmadır. Konserve silindirdir. Dondurma külahı konidir. Futbol topu küredir.\n\nPaket yaparken açınım düşünülür: kutu önce düz kartondan kesilir.',
      viz: {
        t: 'grid',
        w: 6,
        h: 5,
        rects: [
          { x: 0, y: 0, w: 2, h: 1, tone: 'info' },
          { x: 0, y: 1, w: 2, h: 3, tone: 'acc' },
          { x: 2, y: 1, w: 1, h: 3, tone: 'ok' },
          { x: 3, y: 1, w: 2, h: 3, tone: 'acc' },
          { x: 5, y: 1, w: 1, h: 3, tone: 'ok' },
          { x: 0, y: 4, w: 2, h: 1, tone: 'info' },
        ],
        note: 'Kutunun açınımı: eş renkli yüzler karşılıklıdır.',
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Küp ve prizma: 6 yüz, 12 ayrıt, 8 köşe.\n- Silindir: 2 düz, 1 eğri yüz. Koni: 1 düz, 1 eğri yüz. Küre: düz yüz yok.\n\nKarıştırma: **kare** düz bir şekildir, **küp** bir cisimdir.',
      viz: {
        t: 'table',
        head: ['Cisim', 'Düz yüz', 'Eğri yüz'],
        rows: [
          ['Küp', '$6$', '$0$'],
          ['Prizma', '$6$', '$0$'],
          ['Silindir', '$2$', '$1$'],
          ['Koni', '$1$', '$1$'],
          ['Küre', '$0$', '$1$'],
        ],
      },

    },
  ],
  gens: [
    // count faces, edges and vertices
    (r, lv) => {
      const props: [string, number, string][] = [['yüzü', 6, 'yüz'], ['ayrıtı', 12, 'ayrıt'], ['köşesi', 8, 'köşe']];
      const solid = (k: 'cube' | 'prism'): Visual => ({ t: 'solid', kind: k });
      if (lv === 1) {
        const k = r.pick(['cube', 'prism'] as const);
        const [pn, pv] = r.pick(props);
        return numQ({
          text: `Bu cismin kaç ${pn} vardır?`,
          viz: solid(k),
          ans: pv,
          wrong: [6, 8, 12, 4, 10].filter((x) => x !== pv),
          sol: ['Küpün ve prizmanın 6 yüzü, 12 ayrıtı ve 8 köşesi vardır.', `Yanıt: $${pv}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(2, 5);
        const [pn, pv] = r.pick(props);
        return numQ({
          text: `${n} küpün toplam kaç ${pn} vardır?`,
          ans: n * pv,
          wrong: [pv, n + pv, n * pv + n, (n + 1) * pv],
          sol: [`Bir küpün $${pv}$ ${pn} var.`, `$${n} \\times ${pv} = ${n * pv}$`],
        });
      }
      const a = r.int(2, 4);
      const b = r.int(2, 4);
      const [pn, pv, noun] = r.pick(props);
      return numQ({
        text: `${a} küp ve ${b} dikdörtgenler prizmasının toplam kaç ${pn} vardır?`,
        ans: (a + b) * pv,
        wrong: [pv, a * b * pv, (a + b) * (pv + 2), a * pv + b],
        sol: [`Küp ve prizmanın ${noun} sayısı aynıdır: $${pv}$`, `Cisimler: $${a} + ${b} = ${a + b}$`, `$${a + b} \\times ${pv} = ${(a + b) * pv}$`],
      });
    },
    // name the solid
    (r, lv) => {
      const names: Record<string, string> = { cube: 'Küp', prism: 'Dikdörtgenler prizması', cylinder: 'Silindir', cone: 'Koni', sphere: 'Küre' };
      const kinds = Object.keys(names) as ('cube' | 'prism' | 'cylinder' | 'cone' | 'sphere')[];
      const k = r.pick(kinds);
      const others = kinds.filter((x) => x !== k).map((x) => names[x]);
      if (lv === 1)
        return mcq({
          text: 'Çizimdeki cismin adı nedir?',
          viz: { t: 'solid', kind: k },
          right: names[k],
          wrong: others,
          sol: [`Bu cisim: ${names[k].toLowerCase()}.`],
        });
      const simple: Record<string, string[]> = {
        cube: ['Zar gibidir. 6 yüzünün hepsi karedir.'],
        prism: ['Kibrit kutusu gibidir. Yüzleri dikdörtgendir ve hepsi kare değildir.'],
        cylinder: ['Konserve kutusu gibidir. Alt ve üst yüzü dairedir.'],
        cone: ['Dondurma külahı gibidir. Bir ucu sivri, tabanı dairedir.'],
        sphere: ['Top gibidir. Hiç düz yüzü yoktur.'],
      };
      const hard: Record<string, string[]> = {
        cube: ['6 düz yüzü, 12 ayrıtı ve 8 köşesi var. Tüm yüzleri eş karedir.'],
        prism: ['6 düz yüzü, 12 ayrıtı ve 8 köşesi var. Karşılıklı yüzleri eş, tüm yüzleri eş değildir.'],
        cylinder: ['Tam 2 düz yüzü ve 1 eğri yüzü vardır.'],
        cone: ['Tam 1 düz yüzü ve 1 eğri yüzü vardır.'],
        sphere: ['Düz yüzü yoktur. Ayrıtı ve köşesi de yoktur.'],
      };
      const text = r.pick(lv === 2 ? simple[k] : hard[k]);
      return mcq({
        text: `"${text}" Bu hangi cisimdir?`,
        right: names[k],
        wrong: others,
        sol: [`Anlatılan cisim: ${names[k].toLowerCase()}.`, text],
      });
    },
    // nets
    (r, lv) => {
      if (lv === 1) {
        const [name, n, what, sol] = r.pick([
          ['Küpün', 6, 'kareden', '6 kare'],
          ['Dikdörtgenler prizmasının', 6, 'dikdörtgenden', '6 dikdörtgen'],
          ['Silindirin', 3, 'parçadan (daire ve dikdörtgen parçalar)', '2 daire ve 1 dikdörtgen: 3 parça'],
        ] as const);
        return numQ({
          text: `${name} açınımı kaç ${what} oluşur?`,
          ans: n,
          wrong: [n + 1, n - 1, n + 2, 12],
          sol: [`${name} açınımı ${sol} içerir.`, `Yanıt: $${n}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(2, 6);
        return numQ({
          text: `${n} küpün açınımını çiziyorsun. Toplam kaç kare çizersin?`,
          ans: 6 * n,
          wrong: [n + 6, 12 * n, 8 * n, 6 * n - 6],
          sol: ['Bir küpün açınımında $6$ kare var.', `$${n} \\times 6 = ${6 * n}$`],
        });
      }
      const s = r.int(4, 25);
      return numQ({
        text: `Bir küpün her yüzü $${s}$ cm² alanlı bir kare. Açınımın toplam alanı kaç cm²'dir?`,
        ans: 6 * s,
        unit: 'cm²',
        wrong: [4 * s, 8 * s, 12 * s, s + 6],
        sol: ['Açınımda $6$ kare var.', `$6 \\times ${s} = ${6 * s}$`, `Toplam alan: $${6 * s}$ cm²`],
      });
    },
  ],
};

export default [noktaDogru, aci, sekiller, simetri, oruntu, cisimler] satisfies Lesson[];
