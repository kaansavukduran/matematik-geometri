// AYT · Trigonometri: temeller
import type { Geo, Lesson } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, gcd, simp, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** wrong options: different from the right one and from each other */
const others = (right: string, cands: (string | null)[], n = 4): string[] => {
  const out: string[] = [];
  for (const c of cands) if (c !== null && c !== right && !out.includes(c)) out.push(c);
  return out.slice(0, n);
};
const $ = (s: string): string => `$${s}$`;
/** k·π/d in LaTeX: piTex(3, 4) = '\frac{3\pi}{4}' */
function piTex(n: number, d = 1): string {
  if (n === 0) return '0';
  const f = simp(n, d);
  const a = Math.abs(f.n);
  const top = a === 1 ? '\\pi' : `${a}\\pi`;
  return (f.n < 0 ? '-' : '') + (f.d === 1 ? top : `\\frac{${top}}{${f.d}}`);
}
/** k·π/d as plain text for drawings: 'π/4', '3π/2' */
function piPlain(n: number, d = 1): string {
  if (n === 0) return '0';
  const f = simp(n, d);
  const a = Math.abs(f.n);
  const top = a === 1 ? 'π' : `${a}π`;
  return (f.n < 0 ? '−' : '') + (f.d === 1 ? top : `${top}/${f.d}`);
}
const rad = (d: number): number => (d * Math.PI) / 180;
const norm = (d: number): number => ((d % 360) + 360) % 360;
/** the acute reference angle (0–90) of an angle in degrees */
const refA = (d: number): number => {
  const a = norm(d);
  return a <= 90 ? a : a <= 180 ? 180 - a : a <= 270 ? a - 180 : 360 - a;
};
const clean = (x: number): number => (Math.abs(x) < 1e-9 ? 0 : x);
type Fn = 'sin' | 'cos' | 'tan' | 'cot';
/** the value of a trigonometric function in degrees; NaN where it is not defined */
function val(f: Fn, d: number): number {
  const s = clean(Math.sin(rad(d)));
  const c = clean(Math.cos(rad(d)));
  if (f === 'sin') return s;
  if (f === 'cos') return c;
  if (f === 'tan') return c === 0 ? NaN : s / c;
  return s === 0 ? NaN : c / s;
}
const SIN_BASE: Record<number, string> = { 0: '0', 30: '\\frac{1}{2}', 45: '\\frac{\\sqrt{2}}{2}', 60: '\\frac{\\sqrt{3}}{2}', 90: '1' };
const TAN_BASE: Record<number, string> = { 0: '0', 30: '\\frac{\\sqrt{3}}{3}', 45: '1', 60: '\\sqrt{3}' };
/** exact value in LaTeX for multiples of 30° and 45°; null where the function is not defined */
function exact(f: Fn, d: number): string | null {
  const v = val(f, d);
  if (!Number.isFinite(v)) return null;
  if (v === 0) return '0';
  const r = refA(d);
  const base = f === 'sin' ? SIN_BASE[r] : f === 'cos' ? SIN_BASE[90 - r] : f === 'tan' ? TAN_BASE[r] : TAN_BASE[90 - r];
  return v < 0 ? `-${base}` : base;
}
/** every special value: options when typical mistakes give too few */
const SPECIAL = ['\\frac{1}{2}', '-\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '-\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '-\\frac{\\sqrt{3}}{2}', '1', '-1', '\\sqrt{3}', '-\\sqrt{3}', '\\frac{\\sqrt{3}}{3}', '-\\frac{\\sqrt{3}}{3}', '0'];
const deg = (d: number | string): string => `${typeof d === 'number' ? tex(d) : d}^\\circ`;
const fnTex = (f: Fn): string => `\\${f}`;
const ROMAN = ['I', 'II', 'III', 'IV'];
/** signs of (sin, cos) in the regions I–IV */
const REGION_SIGNS: [number, number][] = [
  [1, 1],
  [1, -1],
  [-1, -1],
  [-1, 1],
];
const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [9, 40, 41],
];
type F2 = [number, number];
const add = (a: F2, b: F2): F2 => {
  const f = simp(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
  return [f.n, f.d];
};
const mul = (a: F2, b: F2): F2 => {
  const f = simp(a[0] * b[0], a[1] * b[1]);
  return [f.n, f.d];
};
const dvd = (a: F2, b: F2): F2 => {
  const f = simp(a[0] * b[1], a[1] * b[0]);
  return [f.n, f.d];
};
/** a·x + c° in LaTeX: lin(2, 10) = '2x + 10^\circ' */
const lin = (m: number, c: number): string => `${m === 1 ? '' : m}x${c > 0 ? ` + ${deg(c)}` : c < 0 ? ` - ${deg(-c)}` : ''}`;

/** a directed angle on the unit circle: the arc goes counter-clockwise for a positive angle, clockwise for a negative one */
function directed(v: number): Geo {
  const a = rad(v);
  const P: [number, number] = [Math.cos(a), Math.sin(a)];
  const full = norm(v) === 0;
  const label = `${v < 0 ? '−' : ''}${Math.abs(v)}°`;
  return {
    t: 'geo',
    pts: { O: [0, 0], A: [1, 0], P },
    circles: [{ c: 'O', r: 1, tone: 'dim', dash: true }],
    segs: [{ s: 'OA', tone: 'dim' }, { s: 'OP', tone: 'warn', arrow: true }],
    arcs: full ? [] : [v > 0 ? { c: 'O', from: 'A', to: 'P', tone: 'ok', label } : { c: 'O', from: 'P', to: 'A', tone: 'err', label }],
    hide: ['A'],
    axes: true,
  };
}

// ---------------------------------------------------------------- Derece ve radyan
const aciOlcu: Lesson = {
  id: 'ayt-aci-olcu',
  goal: 'Yönlü açıyı tanıyabilir, dereceyi radyana ve radyanı dereceye çevirebilir, bir açının esas ölçüsünü bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir vidayı sıkarken de gevşetirken de döndürürsün. Dönme miktarı aynı olabilir; fark **yön**dedir.\n\nTrigonometride açı bir dönmedir. Bu yüzden iki şey söyleriz: kol ne kadar döndü ve hangi yöne döndü?',
      viz: { t: 'ucircle', deg: 60, show: [] },
    },
    {
      k: 'explain',
      text: 'Açının **başlangıç kolu** $x$ ekseninin pozitif yarısıdır. **Bitiş kolu** dönerek yerini bulur.\n\nSaatin tersi yönündeki dönme **pozitif**, saat yönündeki dönme **negatif** açı verir. Böyle açıya **yönlü açı** denir. Sürgüyü negatif değerlere de götür.',
      viz: {
        t: 'dyn',
        param: { label: 'Açı', min: -330, max: 330, step: 30, value: 120, unit: '°' },
        view: (v) => directed(v),
        caption: (v) => (v === 0 ? 'Dönme yok: açı $0^\\circ$.' : v > 0 ? `$${deg(v)}$: saatin tersi yönünde dönme, pozitif açı.` : `$${deg(v)}$: saat yönünde dönme, negatif açı.`),
      },
      rule: 'Yönlü açıda saatin tersi yönü pozitif, saat yönü negatif yöndür.',
    },
    {
      k: 'quiz',
      text: 'Bir açının başlangıç kolu saat yönünde yarım tur dönüyor. Oluşan yönlü açının ölçüsü kaçtır?',
      options: ['$180^\\circ$', '$-90^\\circ$', '$-180^\\circ$', '$360^\\circ$', '$-360^\\circ$'],
      answer: 2,
      why: 'Yarım tur $180^\\circ$ eder. Saat yönündeki dönme negatiftir: $-180^\\circ$. $180^\\circ$ diyen yönü unutmuştur; $-360^\\circ$ tam turdur.',
    },
    {
      k: 'explain',
      text: 'Açıyı bir uzunlukla da ölçebiliriz. Yarıçapı $r$ olan çemberde, uzunluğu $r$ olan yayı gören merkez açıya **1 radyan** denir.\n\nGenel olarak açının radyan ölçüsü, gördüğü yayın uzunluğunun yarıçapa oranıdır. 1 radyan yaklaşık $57^\\circ$ eder.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [3, 0], B: [3 * Math.cos(1), 3 * Math.sin(1)] },
        segs: [{ s: 'OA', label: 'r' }, { s: 'OB', label: 'r' }],
        arcs: [{ c: 'O', from: 'A', to: 'B', label: 'r', tone: 'acc' }],
        angles: [{ a: 'AOB', label: '1 rad' }],
      },
      rule: 'Merkez açının radyan ölçüsü: $\\theta = \\frac{L}{r}$ ($L$ yay uzunluğu, $r$ yarıçap). Yay yarıçapa eşitse açı 1 radyandır.',
    },
    {
      k: 'explain',
      text: 'Tam tur kaç radyandır? Tam turun yayı çemberin kendisidir; uzunluğu $2\\pi r$.\n\n$$\\frac{2\\pi r}{r} = 2\\pi$$\n\nDemek ki $360^\\circ = 2\\pi$ radyan, yani $180^\\circ = \\pi$ radyan. Buradan $1^\\circ = \\frac{\\pi}{180}$ radyan çıkar. Radyanda birim çoğu zaman yazılmaz.',
      viz: {
        t: 'table',
        head: ['Derece', '$30^\\circ$', '$45^\\circ$', '$60^\\circ$', '$90^\\circ$', '$180^\\circ$', '$360^\\circ$'],
        rows: [['Radyan', '$\\frac{\\pi}{6}$', '$\\frac{\\pi}{4}$', '$\\frac{\\pi}{3}$', '$\\frac{\\pi}{2}$', '$\\pi$', '$2\\pi$']],
      },
      rule: 'Dereceyi radyana çevirmek için $\\frac{\\pi}{180}$ ile, radyanı dereceye çevirmek için $\\frac{180}{\\pi}$ ile çarp.',
    },
    {
      k: 'quiz',
      text: '$240^\\circ$ kaç radyandır?',
      options: ['$\\frac{4\\pi}{3}$', '$\\frac{3\\pi}{4}$', '$\\frac{2\\pi}{3}$', '$\\frac{3\\pi}{2}$', '$\\frac{5\\pi}{3}$'],
      answer: 0,
      why: '$240 \\cdot \\frac{\\pi}{180} = \\frac{4\\pi}{3}$. $\\frac{3\\pi}{4}$ diyen kesri ters çevirmiştir. $\\frac{2\\pi}{3}$, $120^\\circ$ eder; $\\frac{5\\pi}{3}$ ise $300^\\circ$.',
    },
    {
      k: 'example',
      text: 'İki dönüşüm yap: $\\frac{5\\pi}{6}$ radyan kaç derecedir? $225^\\circ$ kaç radyandır?',
      lines: [
        '$\\pi$ yerine $180^\\circ$ yaz: $\\frac{5 \\cdot 180^\\circ}{6}$',
        '$180 \\div 6 = 30$, sonra $5 \\cdot 30^\\circ = 150^\\circ$',
        '$225^\\circ$ için $\\frac{\\pi}{180}$ ile çarp: $\\frac{225\\pi}{180}$',
        'Pay ve paydayı $45$ ile sadeleştir: $\\frac{5\\pi}{4}$',
        'Sonuç: $\\frac{5\\pi}{6} = 150^\\circ$ ve $225^\\circ = \\frac{5\\pi}{4}$',
      ],
    },
    {
      k: 'explain',
      text: 'Bitiş kolu bir tam tur daha dönerse aynı yere gelir. $30^\\circ$, $390^\\circ$ ve $-330^\\circ$ aynı kolu verir.\n\nAçıya tam turlar ekleyip çıkararak onu $0^\\circ$ ile $360^\\circ$ arasına getiririz ($0^\\circ$ dahil, $360^\\circ$ hariç). Bu ölçüye **esas ölçü** denir.',
      viz: {
        t: 'dyn',
        param: { label: 'Tur', min: -2, max: 2, step: 1, value: 1 },
        view: (k) => ({ t: 'ucircle', deg: 30 + 360 * k, show: [] }),
        caption: (k) => `$${deg(30 + 360 * k)}$ açısının bitiş kolu $30^\\circ$ ile aynı yerde.`,
      },
      rule: 'Esas ölçü için açıya $360^\\circ$ (radyanda $2\\pi$) katları ekle veya çıkar; sonucu $[0^\\circ, 360^\\circ)$ aralığına getir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$-1110^\\circ$ açısının esas ölçüsü $30^\\circ$ değildir. Negatif açıya tam tur ekle: $-1110^\\circ + 4 \\cdot 360^\\circ = 330^\\circ$.\n\nRadyanda tam tur $2\\pi$ eder, $\\pi$ değil: $\\frac{17\\pi}{3} = 4\\pi + \\frac{5\\pi}{3}$, esas ölçü $\\frac{5\\pi}{3}$ olur.',
    },
    {
      k: 'input',
      text: '$-500^\\circ$ açısının esas ölçüsü kaç derecedir?',
      answer: 220,
      unit: '°',
      hints: ['Negatif açıya $360^\\circ$ ekle.', 'Bir tur yetmez: $-500 + 360 = -140$. Sonuç hâlâ negatif.'],
      solution: '$-500^\\circ + 2 \\cdot 360^\\circ = -500^\\circ + 720^\\circ = 220^\\circ$. Sonuç $0^\\circ$ ile $360^\\circ$ arasında: esas ölçü $220^\\circ$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 3000 dolayı',
      who: 'Mezopotamya',
      text: 'Tam turu 360 parçaya bölmek Mezopotamya\'dan kalır. Sümerler ve Babilliler 60\'ar 60\'ar saydı. 360 sayısı 2, 3, 4, 5, 6, 8, 9 ve 10\'a kalansız bölünür; paylaştırmak kolaydır.\n\nRadyan çok daha yenidir. Açıyı yay ile yarıçapın oranı olarak ölçmek, analiz geliştikçe yerleşti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Yarıçapı $r$ olan tekerlek $\\theta$ radyan dönünce araç $r \\cdot \\theta$ kadar yol alır. Arabanın hız göstergesi tekerleğin dönmesinden hızı böyle hesaplar.\n\nMühendisler motorların ve rüzgâr türbinlerinin dönme hızını saniyede kaç radyan döndükleriyle yazar.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Yönlü açı: saatin tersi yönü pozitif, saat yönü negatif.\n- $180^\\circ = \\pi$ radyan. Radyan ölçüsü = yay uzunluğu ÷ yarıçap.\n- Esas ölçü: tam turlar atılınca kalan, $[0^\\circ, 360^\\circ)$ aralığındaki ölçü.\n\nKarıştırma: Dereceden radyana $\\frac{\\pi}{180}$ ile, radyandan dereceye $\\frac{180}{\\pi}$ ile çarpılır.',
    },
  ],
  gens: [
    // degree → radian
    (r, lv) => {
      if (lv === 3) {
        const [a, b, c] = r.pick([
          [1, 2, 3],
          [2, 3, 4],
          [1, 4, 5],
          [2, 3, 5],
          [3, 4, 5],
          [4, 5, 6],
          [5, 6, 7],
          [1, 2, 6],
          [2, 3, 7],
        ]);
        const s = a + b + c;
        const big = r.bool();
        const k = big ? c : a;
        const right = $(piTex(k, s));
        return mcq({
          text: `Bir üçgenin iç açılarının ölçüleri $${a} : ${b} : ${c}$ oranındadır. Bu üçgenin en ${big ? 'büyük' : 'küçük'} açısı kaç radyandır?`,
          right,
          wrong: others(right, [piTex(big ? a : c, s), piTex(b, s), piTex(2 * k, s), piTex(k, 2 * s), piTex(s, k), piTex(k + 1, s)].map($)),
          sol: ['Üçgenin iç açılarının toplamı $180^\\circ$, yani $\\pi$ radyandır.', `Toplam $${a} + ${b} + ${c} = ${s}$ parça; bir parça $${piTex(1, s)}$ radyan.`, `En ${big ? 'büyük' : 'küçük'} açı $${k}$ parça: $${k} \\cdot ${piTex(1, s)} = ${piTex(k, s)}$`],
        });
      }
      const d = lv === 1 ? r.pick([30, 45, 60, 90, 120, 150, 270]) : r.pick([135, 210, 225, 240, 300, 315, 330, 390, -120, -225]);
      const right = $(piTex(d, 180));
      return mcq({
        text: `$${deg(d)}$ kaç radyandır?`,
        right,
        wrong: others(right, [piTex(180, d), piTex(d, 360), piTex(2 * d, 180), piTex(180 - d, 180), piTex(d + 30, 180), piTex(d - 30, 180), piTex(d + 90, 180)].map($)),
        sol: ['$180^\\circ = \\pi$ olduğundan $\\frac{\\pi}{180}$ ile çarp.', `$${tex(d)} \\cdot \\frac{\\pi}{180} = \\frac{${tex(d)}\\pi}{180}$`, `Sadeleştir: $${piTex(d, 180)}$`],
      });
    },
    // radian → degree, arc length
    (r, lv) => {
      if (lv === 3) {
        for (;;) {
          const rr = r.int(2, 12);
          const d = r.pick([30, 40, 45, 60, 72, 90, 120, 135, 150, 210, 240, 270]);
          if ((rr * d) % 180 !== 0) continue;
          const L = (rr * d) / 180;
          return numQ({
            text: `Yarıçapı $${rr}$ cm olan bir çemberde merkez açısı $${deg(d)}$ olan yayın uzunluğu $k\\pi$ cm'dir. Buna göre $k$ kaçtır?`,
            ans: L,
            wrong: [(rr * d) / 360, 2 * L, rr * d, d / rr, L / 2 + rr].filter((x) => Number.isInteger(x)),
            sol: [`Açıyı radyana çevir: $${tex(d)} \\cdot \\frac{\\pi}{180} = ${piTex(d, 180)}$`, `Yay uzunluğu = yarıçap · açı (radyan): $${rr} \\cdot ${piTex(d, 180)} = ${piTex(rr * d, 180)}$`, `$k = ${L}$`],
          });
        }
      }
      const [n, q] = lv === 1 ? r.pick([[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [3, 2]] as F2[]) : r.pick([[5, 4], [7, 6], [5, 3], [7, 4], [11, 6], [4, 3], [5, 12], [7, 12], [9, 10], [7, 3]] as F2[]);
      const d = (180 * n) / q;
      return numQ({
        text: `$${piTex(n, q)}$ radyan kaç derecedir?`,
        ans: d,
        fmt: (x) => $(deg(x)),
        wrong: [2 * d, d / 2, 180 - d, d + 180, (180 * q) / n].filter((x) => Number.isInteger(x) && x > 0),
        sol: ['$\\pi$ yerine $180^\\circ$ yaz.', `$${n === 1 ? '' : `${n} \\cdot `}180^\\circ \\div ${q} = ${deg(d)}$`],
      });
    },
    // principal measure
    (r, lv) => {
      if (lv === 3) {
        const q = r.pick([2, 3, 4, 6]);
        let p = 0;
        do p = r.int(4 * q + 1, 9 * q) * (r.bool(0.35) ? -1 : 1);
        while (gcd(p, q) !== 1 || (((p % (2 * q)) + 2 * q) % (2 * q)) === 0);
        const ans = ((p % (2 * q)) + 2 * q) % (2 * q);
        const m = (p - ans) / (2 * q);
        const right = $(piTex(ans, q));
        const pool: string[] = [];
        for (let k = 1; k < 4 * q; k++) if (k !== 2 * q) pool.push(piTex(k, q));
        return mcq({
          text: `$${piTex(p, q)}$ radyanlık açının esas ölçüsü kaç radyandır?`,
          right,
          wrong: others(right, [piTex(ans + 2 * q, q), piTex(Math.abs(p) % (2 * q), q), piTex(((p % q) + q) % q || q, q), piTex(2 * q - ans, q), piTex((ans + q) % (2 * q) || q, q), ...pool].map($)),
          sol: [`Bir tam tur $2\\pi = \\frac{${2 * q}\\pi}{${q}}$ radyandır.`, `$${piTex(p, q)} ${m > 0 ? '-' : '+'} ${piTex(2 * Math.abs(m))} = ${piTex(ans, q)}$`, `Sonuç $0$ ile $2\\pi$ arasında: esas ölçü $${piTex(ans, q)}$`],
        });
      }
      const base = r.int(1, 71) * 5;
      const k = r.int(1, 3);
      if (lv === 1) {
        const d = base + 360 * k;
        return numQ({
          text: `$${deg(d)}$ açısının esas ölçüsü kaç derecedir?`,
          ans: base,
          fmt: (x) => $(deg(x)),
          wrong: [360 - base, base + 360, (base + 180) % 360, Math.abs(180 - base)],
          sol: [`$${deg(d)} - ${k} \\cdot 360^\\circ = ${deg(d)} - ${deg(360 * k)} = ${deg(base)}$`, `Sonuç $0^\\circ$ ile $360^\\circ$ arasında: esas ölçü $${deg(base)}$`],
        });
      }
      const D = base + 360 * k;
      const ans = 360 - base;
      return numQ({
        text: `$${deg(-D)}$ açısının esas ölçüsü kaç derecedir?`,
        ans,
        fmt: (x) => $(deg(x)),
        wrong: [base, Math.abs(180 - base), 180 + base, (ans + 180) % 360],
        sol: ['Negatif açıya tam turlar ekle.', `$${deg(-D)} + ${k + 1} \\cdot 360^\\circ = ${deg(-D)} + ${deg(360 * (k + 1))} = ${deg(ans)}$`, `Esas ölçü $${deg(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Dik üçgende sinüs, kosinüs, tanjant
/** the ratio that a function gives from the opposite side, the adjacent side and the hypotenuse */
const ratio = (f: Fn, opp: number, adj: number, hyp: number): F2 => (f === 'sin' ? [opp, hyp] : f === 'cos' ? [adj, hyp] : f === 'tan' ? [opp, adj] : [adj, opp]);
const FN_NAME: Record<Fn, string> = { sin: 'karşı ÷ hipotenüs', cos: 'komşu ÷ hipotenüs', tan: 'karşı ÷ komşu', cot: 'komşu ÷ karşı' };
/** products of special values whose value is a fraction */
const ATOMS: { t: string; v: F2 }[] = [
  { t: '\\sin 30^\\circ', v: [1, 2] },
  { t: '\\cos 60^\\circ', v: [1, 2] },
  { t: '\\tan 45^\\circ', v: [1, 1] },
  { t: '\\cot 45^\\circ', v: [1, 1] },
  { t: '\\sin 60^\\circ \\cdot \\cos 30^\\circ', v: [3, 4] },
  { t: '\\sin 45^\\circ \\cdot \\cos 45^\\circ', v: [1, 2] },
  { t: '\\tan 60^\\circ \\cdot \\tan 30^\\circ', v: [1, 1] },
  { t: '\\tan 60^\\circ \\cdot \\cos 30^\\circ', v: [3, 2] },
  { t: '\\sin 60^\\circ \\cdot \\tan 30^\\circ', v: [1, 2] },
  { t: '\\cot 30^\\circ \\cdot \\sin 60^\\circ', v: [3, 2] },
  { t: '\\cos 30^\\circ \\cdot \\cot 60^\\circ', v: [1, 2] },
  { t: '\\sin 30^\\circ \\cdot \\cos 60^\\circ', v: [1, 4] },
];
const coefTex = (c: number, first: boolean): string => (first ? (c === 1 ? '' : c === -1 ? '-' : `${c}`) : c === 1 ? ' + ' : c === -1 ? ' - ' : c < 0 ? ` - ${-c}` : ` + ${c}`);

const dikUcgen: Lesson = {
  id: 'ayt-dik-ucgen-trig',
  goal: 'Dik üçgende bir dar açının sinüs, kosinüs, tanjant ve kotanjantını bulabilir; 30°, 45°, 60° değerlerini özel üçgenlerden çıkarabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Güneş aynı açıyla parlarken boyu $2$ m olan direğin gölgesi $3$ m ise boyu $4$ m olan direğin gölgesi $6$ m olur.\n\nAçıları aynı dik üçgenler benzerdir; kenarların oranı değişmez. Demek ki bu oranlar yalnız **açıya** bağlıdır. Trigonometri bu oranlara ad verir.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], E: [3, 0], F: [3, 2], B: [6, 0], C: [6, 4] },
        polys: ['ABC'],
        segs: [{ s: 'EF', label: '2 m', tone: 'info' }, { s: 'BC', label: '4 m' }, { s: 'AE', label: '3 m' }, { s: 'EB', label: '3 m' }],
        angles: [{ a: 'BAC', label: 'α' }],
        rights: ['AEF', 'ABC'],
        hide: ['E', 'F'],
      },
    },
    {
      k: 'explain',
      text: 'Bir $\\alpha$ dar açısına göre: karşısındaki dik kenar **karşı**, ona değen dik kenar **komşu**, en uzun kenar **hipotenüs**tür.\n\n**Sinüs** ($\\sin\\alpha$): karşı ÷ hipotenüs. **Kosinüs** ($\\cos\\alpha$): komşu ÷ hipotenüs. **Tanjant** ($\\tan\\alpha$): karşı ÷ komşu. **Kotanjant** ($\\cot\\alpha$): komşu ÷ karşı.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [4, 3] },
        polys: ['ABC'],
        segs: [{ s: 'BC', label: 'karşı', tone: 'acc' }, { s: 'AB', label: 'komşu', tone: 'info' }, { s: 'AC', label: 'hipotenüs', tone: 'ok' }],
        angles: [{ a: 'BAC', label: 'α' }],
        rights: ['ABC'],
      },
      rule: 'Dik üçgende: $\\sin\\alpha$ = karşı ÷ hipotenüs, $\\cos\\alpha$ = komşu ÷ hipotenüs, $\\tan\\alpha$ = karşı ÷ komşu, $\\cot\\alpha$ = komşu ÷ karşı.',
    },
    {
      k: 'quiz',
      text: 'Şekildeki dik üçgende $\\tan\\alpha$ kaçtır?',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [12, 0], C: [12, 5] },
        polys: ['ABC'],
        segs: [{ s: 'AB', label: '12' }, { s: 'BC', label: '5' }, { s: 'AC', label: '13' }],
        angles: [{ a: 'BAC', label: 'α' }],
        rights: ['ABC'],
      },
      options: ['$\\frac{5}{13}$', '$\\frac{12}{13}$', '$\\frac{5}{12}$', '$\\frac{12}{5}$', '$\\frac{13}{5}$'],
      answer: 2,
      why: 'Tanjant karşı ÷ komşu: $\\frac{5}{12}$. $\\frac{5}{13}$ sinüstür, $\\frac{12}{13}$ kosinüstür, $\\frac{12}{5}$ ise kotanjanttır.',
    },
    {
      k: 'explain',
      text: 'Kenarı $1$ olan karenin köşegeni kareyi iki eş dik üçgene böler. Dar açıların ikisi de $45^\\circ$ olur. Pisagor\'dan köşegen $\\sqrt{1^2 + 1^2} = \\sqrt{2}$.\n\n$$\\sin 45^\\circ = \\cos 45^\\circ = \\frac{1}{\\sqrt{2}} = \\frac{\\sqrt{2}}{2}$$\n\nKarşı ile komşu eşit olduğu için $\\tan 45^\\circ = 1$.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [1, 0], C: [1, 1], D: [0, 1] },
        polys: [{ p: 'ABCD', dash: true }, { p: 'ABC', fill: 'acc' }],
        segs: [{ s: 'AB', label: '1' }, { s: 'BC', label: '1' }, { s: 'AC', label: '√2' }],
        angles: [{ a: 'BAC', label: '45°' }],
        rights: ['ABC'],
      },
      rule: '$\\sin 45^\\circ = \\cos 45^\\circ = \\frac{\\sqrt{2}}{2}$ ve $\\tan 45^\\circ = \\cot 45^\\circ = 1$.',
    },
    {
      k: 'explain',
      text: 'Kenarı $2$ olan eşkenar üçgende bir yükseklik çiz. Taban $1$ ve $1$ diye ikiye ayrılır. Pisagor\'dan yükseklik $\\sqrt{2^2 - 1^2} = \\sqrt{3}$.\n\nOluşan dik üçgenin açıları $30^\\circ$, $60^\\circ$ ve $90^\\circ$. Örnek: $\\sin 30^\\circ = \\frac{1}{2}$, $\\tan 60^\\circ = \\frac{\\sqrt{3}}{1} = \\sqrt{3}$.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [2, 0], C: [1, Math.sqrt(3)], H: [1, 0] },
        polys: [{ p: 'ABC', dash: true }, { p: 'AHC', fill: 'acc' }],
        segs: [{ s: 'AH', label: '1' }, { s: 'CH', label: '√3' }, { s: 'AC', label: '2' }],
        angles: [{ a: 'HAC', label: '60°' }, { a: 'ACH', label: '30°' }],
        rights: ['AHC'],
      },
      rule: '$\\sin 30^\\circ = \\cos 60^\\circ = \\frac{1}{2}$, $\\sin 60^\\circ = \\cos 30^\\circ = \\frac{\\sqrt{3}}{2}$, $\\tan 30^\\circ = \\frac{\\sqrt{3}}{3}$, $\\tan 60^\\circ = \\sqrt{3}$.',
    },
    {
      k: 'quiz',
      text: '$\\tan 60^\\circ \\cdot \\cos 30^\\circ - \\sin 30^\\circ$ işleminin sonucu kaçtır?',
      options: ['$\\frac{3}{2}$', '$0$', '$2$', '$1$', '$\\frac{\\sqrt{3} - 1}{2}$'],
      answer: 3,
      why: '$\\sqrt{3} \\cdot \\frac{\\sqrt{3}}{2} = \\frac{3}{2}$, sonra $\\frac{3}{2} - \\frac{1}{2} = 1$. $0$ diyen $\\tan 60^\\circ$ yerine $\\tan 30^\\circ$ almıştır; son şıkkı bulan $\\cos 30^\\circ$ yerine $\\frac{1}{2}$ yazmıştır.',
    },
    {
      k: 'explain',
      text: 'Dik üçgenin iki dar açısının toplamı $90^\\circ$ eder. Toplamı $90^\\circ$ olan açılara **tümler** açılar denir.\n\n$\\alpha$ açısının karşı kenarı, $90^\\circ - \\alpha$ açısının komşu kenarıdır. Bu yüzden $\\sin\\alpha = \\cos(90^\\circ - \\alpha)$ ve $\\tan\\alpha = \\cot(90^\\circ - \\alpha)$ olur.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [4, 3] },
        polys: ['ABC'],
        segs: [{ s: 'BC', label: 'a', tone: 'acc' }, { s: 'AB', label: 'b', tone: 'info' }, { s: 'AC', label: 'c' }],
        angles: [{ a: 'BAC', label: 'α' }, { a: 'ACB', label: '90° − α' }],
        rights: ['ABC'],
      },
      rule: 'Tümler açılarda: $\\sin\\alpha = \\cos(90^\\circ - \\alpha)$ ve $\\tan\\alpha = \\cot(90^\\circ - \\alpha)$.',
    },
    {
      k: 'example',
      text: '$ABC$ dik üçgeninde $B$ açısı $90^\\circ$, $\\sin A = \\frac{5}{13}$ ve $|AC| = 26$ birimdir. $|BC|$ ve $\\tan C$ değerlerini bul.',
      lines: [
        '$\\sin A$ = karşı ÷ hipotenüs: $\\frac{|BC|}{26} = \\frac{5}{13}$',
        '$|BC| = 26 \\cdot \\frac{5}{13} = 10$',
        'Pisagor: $|AB| = \\sqrt{26^2 - 10^2} = \\sqrt{576} = 24$',
        '$C$ açısının karşısı $AB$, komşusu $BC$: $\\tan C = \\frac{24}{10} = \\frac{12}{5}$',
        'Denetim: $A$ ile $C$ tümler; $\\tan C = \\cot A = \\frac{24}{10}$.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Oranı her zaman sorulan açıya göre kur. Aynı kenar bir açının karşısı, öbür dar açının komşusudur.\n\n$\\sin\\alpha$ bir sayıdır; $\\sin$ ile $\\alpha$ çarpılmaz. Bu yüzden $\\sin 60^\\circ \\ne 2\\sin 30^\\circ$: soldaki $\\frac{\\sqrt{3}}{2}$, sağdaki $1$.',
    },
    {
      k: 'input',
      text: '$\\frac{\\sin 20^\\circ}{\\cos 70^\\circ} + \\tan 35^\\circ \\cdot \\tan 55^\\circ$ işleminin sonucu kaçtır?',
      answer: 2,
      hints: ['$20^\\circ$ ile $70^\\circ$ tümler açılardır.', '$\\tan 55^\\circ = \\cot 35^\\circ$. Tanjant ile kotanjant ters oranlardır.'],
      solution: '$\\cos 70^\\circ = \\sin 20^\\circ$, ilk kesir $1$ eder. $\\tan 55^\\circ = \\cot 35^\\circ$; karşı ÷ komşu ile komşu ÷ karşı çarpılınca $1$ olur. Toplam $1 + 1 = 2$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 140 dolayı',
      who: 'Hipparkhos',
      text: 'İznikli gök bilimci Hipparkhos yıldızların yerini hesaplamak istedi. Bunun için bir çemberde açılara karşılık gelen kiriş uzunluklarının tablosunu hazırladı.\n\nBu, bilinen ilk trigonometri tablosudur. "Trigonometri" sözcüğü Yunanca "üçgen ölçme" demektir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bir binanın gölgesi $30$ m ve güneş ışını yerle $60^\\circ$ açı yapıyorsa bina boyu $30 \\cdot \\tan 60^\\circ \\approx 52$ m olur. Haritacılar yükseklikleri böyle ölçer.\n\nYol tabelasındaki yüzde 8 eğim, yolun yatayla yaptığı açının tanjantının $0{,}08$ olduğunu söyler.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\sin$ = karşı ÷ hipotenüs, $\\cos$ = komşu ÷ hipotenüs, $\\tan$ = karşı ÷ komşu, $\\cot$ = komşu ÷ karşı.\n- $30^\\circ$, $60^\\circ$ değerleri eşkenar üçgenden, $45^\\circ$ değerleri kareden gelir.\n- Tümler açılarda $\\sin\\alpha = \\cos(90^\\circ - \\alpha)$.\n\nKarıştırma: Karşı ve komşu kenar, hangi açıya bakıldığına göre yer değiştirir.',
    },
  ],
  gens: [
    // ratios from the sides
    (r, lv) => {
      let [p, q, c] = r.pick(TRIPLES);
      if (r.bool()) [p, q] = [q, p];
      if (lv === 3) {
        const prod = r.bool();
        const ans: F2 = prod ? [p * q, c * c] : [p + q, c];
        return fracQ({
          text: `$x$ bir dar açı ve $\\tan x = ${fr(p, q)}$ olduğuna göre $${prod ? '\\sin x \\cdot \\cos x' : '\\sin x + \\cos x'}$ kaçtır?`,
          ans,
          wrong: prod
            ? [
                [p * q, c],
                [p, q],
                [p * q, q * q],
                [p + q, c],
              ]
            : [
                [p + q, q],
                [p + q, p],
                [1, 1],
                [p * q, c * c],
              ],
          sol: [`$\\tan x = \\frac{${p}}{${q}}$: karşı kenarı $${p}$, komşu kenarı $${q}$ olan bir dik üçgen çiz.`, `Hipotenüs: $\\sqrt{${p}^2 + ${q}^2} = ${c}$`, `$\\sin x = \\frac{${p}}{${c}}$ ve $\\cos x = \\frac{${q}}{${c}}$`, prod ? `$\\frac{${p}}{${c}} \\cdot \\frac{${q}}{${c}} = ${fr(p * q, c * c)}$` : `$\\frac{${p}}{${c}} + \\frac{${q}}{${c}} = ${fr(p + q, c)}$`],
        });
      }
      const k = lv === 1 ? 1 : r.int(1, 3);
      const a = p * k;
      const b = q * k;
      const h = c * k;
      const f = r.pick(['sin', 'cos', 'tan', 'cot'] as Fn[]);
      const atA = r.bool();
      const V = atA ? 'A' : 'B';
      const opp = atA ? a : b;
      const adj = atA ? b : a;
      const miss = lv === 2 ? r.pick(['a', 'b', 'c']) : '';
      const ans = ratio(f, opp, adj, h);
      const wrong = (['sin', 'cos', 'tan', 'cot'] as Fn[]).filter((g) => g !== f).map((g) => ratio(g, opp, adj, h));
      wrong.push(f === 'sin' || f === 'cos' ? [ans[1], ans[0]] : [h, opp]);
      const sol: string[] = [];
      if (miss) sol.push(`Pisagor: ${miss === 'c' ? `$|AB| = \\sqrt{${a}^2 + ${b}^2} = ${h}$` : miss === 'a' ? `$|BC| = \\sqrt{${h}^2 - ${b}^2} = ${a}$` : `$|AC| = \\sqrt{${h}^2 - ${a}^2} = ${b}$`}`);
      sol.push(`$${V}$ açısına göre karşı kenar $${opp}$, komşu kenar $${adj}$, hipotenüs $${h}$.`);
      const red = gcd(ans[0], ans[1]) > 1 ? ` = ${fr(ans[0], ans[1])}` : '';
      sol.push(`$${fnTex(f)} ${V}$ = ${FN_NAME[f]} $= \\frac{${ans[0]}}{${ans[1]}}${red}$`);
      return fracQ({
        text: `Şekildeki $ABC$ dik üçgeninde $C$ açısı $90^\\circ$ olduğuna göre $${fnTex(f)} ${V}$ kaçtır?`,
        viz: {
          t: 'geo',
          pts: { C: [0, 0], A: [q / c, 0], B: [0, p / c] },
          polys: ['ABC'],
          segs: [
            { s: 'BC', label: miss === 'a' ? '?' : String(a) },
            { s: 'CA', label: miss === 'b' ? '?' : String(b) },
            { s: 'AB', label: miss === 'c' ? '?' : String(h) },
          ],
          rights: ['ACB'],
        },
        ans,
        wrong,
        sol,
      });
    },
    // special values in an expression
    (r, lv) => {
      const n = lv === 1 ? 2 : 3;
      const picked = r.shuffle(ATOMS).slice(0, n);
      const cs = picked.map((_, i) => (lv === 1 ? r.int(1, 3) : i === 0 ? r.int(1, 4) : r.nz(-4, 4)));
      if (lv === 3) {
        // (c1·A1 + c2·A2) / A3
        const top = add(mul([cs[0], 1], picked[0].v), mul([cs[1], 1], picked[1].v));
        if (top[0] === 0) cs[1] = cs[1] + 1 || 1;
        const num = add(mul([cs[0], 1], picked[0].v), mul([cs[1], 1], picked[1].v));
        const den = picked[2].v;
        const ans = dvd(num, den);
        const flip = add(mul([cs[0], 1], picked[0].v), mul([-cs[1], 1], picked[1].v));
        return fracQ({
          text: `$\\frac{${coefTex(cs[0], true)}${picked[0].t}${coefTex(cs[1], false)}${picked[1].t}}{${picked[2].t}}$ işleminin sonucu kaçtır?`,
          ans,
          wrong: [num, dvd(flip, den), mul(num, den), dvd(den, num[0] === 0 ? [1, 1] : num)],
          sol: [...picked.map((a) => `$${a.t} = ${fr(a.v[0], a.v[1])}$`), `Pay: $${fr(num[0], num[1])}$, payda: $${fr(den[0], den[1])}$`, `Sonuç: $${fr(ans[0], ans[1])}$`],
        });
      }
      let ans: F2 = [0, 1];
      let absSum: F2 = [0, 1];
      picked.forEach((a, i) => {
        ans = add(ans, mul([cs[i], 1], a.v));
        absSum = add(absSum, mul([Math.abs(cs[i]), 1], a.v));
      });
      const noCoef = picked.reduce<F2>((s, a, i) => add(s, mul([Math.sign(cs[i]), 1], a.v)), [0, 1]);
      return fracQ({
        text: `$${picked.map((a, i) => coefTex(cs[i], i === 0) + a.t).join('')}$ işleminin sonucu kaçtır?`,
        ans,
        wrong: [absSum, noCoef, add(ans, [1, 2]), add(ans, [-1, 2]), add(ans, [1, 1]), add(ans, [3, 2]), add(ans, [1, 4])],
        sol: [...picked.map((a) => `$${a.t} = ${fr(a.v[0], a.v[1])}$`), `Katsayılarla topla: $${fr(ans[0], ans[1])}$`],
      });
    },
    // complementary angles
    (r, lv) => {
      if (lv === 3) {
        for (;;) {
          const x = r.int(5, 25);
          const m = r.int(1, 3);
          const n = r.int(1, 3);
          const c1 = r.int(-2, 6) * 5;
          const c2 = 90 - (m + n) * x - c1;
          const A1 = m * x + c1;
          const A2 = n * x + c2;
          if (A1 <= 0 || A1 >= 90 || A2 <= 0 || A2 >= 90 || Math.abs(c2) > 60) continue;
          const kind = r.bool();
          const L = kind ? `\\sin(${lin(m, c1)}) = \\cos(${lin(n, c2)})` : `\\tan(${lin(m, c1)}) = \\cot(${lin(n, c2)})`;
          const w1 = m !== n ? (c2 - c1) / (m - n) : NaN;
          const w2 = (180 - c1 - c2) / (m + n);
          const w3 = 90 / (m + n);
          return numQ({
            text: `$${L}$ eşitliğinde iki açı da dar açıdır. Buna göre $x$ kaç derecedir?`,
            ans: x,
            fmt: (v) => $(deg(v)),
            wrong: [w1, w2, w3, x + 5].filter((v) => Number.isInteger(v) && v > 0),
            sol: [`${kind ? 'Sinüsü ile kosinüsü' : 'Tanjantı ile kotanjantı'} eşit olan iki dar açı tümlerdir: toplamları $90^\\circ$.`, `$(${lin(m, c1)}) + (${lin(n, c2)}) = 90^\\circ$`, `$${lin(m + n, c1 + c2)} = 90^\\circ$`, `$x = ${deg(x)}$`],
          });
        }
      }
      const TERMS: { t: (a: number) => string; v: number; s: (a: number) => string }[] = [
        { t: (a) => `\\frac{\\sin ${deg(a)}}{\\cos ${deg(90 - a)}}`, v: 1, s: (a) => `$\\cos ${deg(90 - a)} = \\sin ${deg(a)}$, kesir $1$` },
        { t: (a) => `\\tan ${deg(a)} \\cdot \\tan ${deg(90 - a)}`, v: 1, s: (a) => `$\\tan ${deg(90 - a)} = \\cot ${deg(a)}$, çarpım $1$` },
        { t: (a) => `\\frac{\\cot ${deg(a)}}{\\tan ${deg(90 - a)}}`, v: 1, s: (a) => `$\\tan ${deg(90 - a)} = \\cot ${deg(a)}$, kesir $1$` },
        { t: (a) => `\\frac{\\cos ${deg(a)}}{\\sin ${deg(90 - a)}}`, v: 1, s: (a) => `$\\sin ${deg(90 - a)} = \\cos ${deg(a)}$, kesir $1$` },
        { t: (a) => `(\\sin ${deg(a)} - \\cos ${deg(90 - a)})`, v: 0, s: (a) => `$\\cos ${deg(90 - a)} = \\sin ${deg(a)}$, fark $0$` },
      ];
      const n = lv === 1 ? 2 : 3;
      const terms = r.shuffle(TERMS).slice(0, n);
      const angles = r.shuffle([5, 10, 15, 20, 25, 35, 40, 50, 55, 65, 70, 80]).slice(0, n);
      const cs = terms.map(() => (lv === 1 ? r.int(1, 3) : r.nz(-4, 5)));
      const ans = terms.reduce((s, t, i) => s + cs[i] * t.v, 0);
      const ones = cs.reduce((s, c) => s + c, 0);
      const abs = terms.reduce((s, t, i) => s + Math.abs(cs[i]) * t.v, 0);
      return numQ({
        text: `$${terms.map((t, i) => coefTex(cs[i], i === 0) + t.t(angles[i])).join('')}$ işleminin sonucu kaçtır?`,
        ans,
        positive: false,
        wrong: [abs, ones, -ans, ans + 2, 0],
        sol: [...terms.map((t, i) => t.s(angles[i])), `Sonuç: $${terms.map((t, i) => coefTex(cs[i], i === 0) + (cs[i] === 1 || cs[i] === -1 ? '' : ' \\cdot ') + t.v).join('')} = ${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Birim çember
/** expressions whose sign depends on the signs of sin x (s) and cos x (c) */
const SIGN_EXPR: { t: string; f: (s: number, c: number) => number; lv: number; same?: string }[] = [
  { t: '\\sin x', f: (s) => s, lv: 1 },
  { t: '\\cos x', f: (_s, c) => c, lv: 1 },
  { t: '\\tan x', f: (s, c) => s * c, lv: 1 },
  { t: '\\cot x', f: (s, c) => s * c, lv: 1 },
  { t: '\\sin x \\cdot \\cos x', f: (s, c) => s * c, lv: 2, same: '$\\tan x$ ile aynı işaretli' },
  { t: '\\frac{\\sin x}{\\tan x}', f: (_s, c) => c, lv: 2, same: '$\\cos x$ ile aynı işaretli' },
  { t: '\\cos x \\cdot \\tan x', f: (s) => s, lv: 2, same: '$\\sin x$ ile aynı işaretli' },
  { t: '\\frac{\\cot x}{\\cos x}', f: (s) => s, lv: 3, same: '$\\frac{1}{\\sin x}$, yani $\\sin x$ ile aynı işaretli' },
  { t: '\\sin x \\cdot \\cot x', f: (_s, c) => c, lv: 3, same: '$\\cos x$ ile aynı işaretli' },
  { t: '\\frac{\\tan x}{\\sin x}', f: (_s, c) => c, lv: 3, same: '$\\frac{1}{\\cos x}$, yani $\\cos x$ ile aynı işaretli' },
];
const regionList = (ix: number[]): string => (ix.length === 1 ? `${ROMAN[ix[0]]}. bölge` : `${ix.map((i) => ROMAN[i]).join(' veya ')}. bölge`);

const birimCember: Lesson = {
  id: 'ayt-birim-cember',
  goal: 'Birim çemberde bir açının sinüs ve kosinüsünü nokta olarak okuyabilir, bölgelere göre işaretleri ve eksen açılarının değerlerini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Dik üçgende bir dar açı $90^\\circ$\'den büyük olamaz. Oysa dönme dolabın kolu $130^\\circ$, $250^\\circ$ döner.\n\n$\\sin 130^\\circ$ neye eşittir? Bunun için sinüs ve kosinüsü üçgensiz, bir çemberle tanımlarız.',
      viz: { t: 'ucircle', deg: 130, show: [] },
    },
    {
      k: 'explain',
      text: 'Merkezi orijin, yarıçapı $1$ olan çembere **birim çember** denir. $\\theta$ (teta) açısının bitiş kolu çemberi $P$ noktasında keser.\n\nAçı dar ise hipotenüsü $1$ olan bir dik üçgen oluşur: komşu kenar $\\cos\\theta$, karşı kenar $\\sin\\theta$. Yani $P = (\\cos\\theta, \\sin\\theta)$. Bu tanım her açı için çalışır.',
      viz: { t: 'ucircle', deg: 35, show: ['sin', 'cos'] },
      rule: 'Birim çemberde $\\theta$ açısının bitiş kolu çemberi $P(\\cos\\theta, \\sin\\theta)$ noktasında keser.',
    },
    {
      k: 'explain',
      text: 'Sürgüyle açıyı değiştir. Kosinüs $P$ noktasının yatay konumu, sinüs dikey konumudur.\n\n$P$ hep çemberin üstünde kaldığı için iki değer de $-1$ ile $1$ arasında kalır.',
      viz: {
        t: 'dyn',
        param: { label: 'θ', min: 0, max: 360, step: 15, value: 120, unit: '°' },
        view: (v) => ({ t: 'ucircle', deg: v, show: ['sin', 'cos'] }),
        caption: (v) => `$\\cos ${deg(v)} \\approx ${tex(Math.round(val('cos', v) * 100) / 100)}$, $\\sin ${deg(v)} \\approx ${tex(Math.round(val('sin', v) * 100) / 100)}$`,
      },
      rule: 'Her $\\theta$ için $-1 \\le \\sin\\theta \\le 1$ ve $-1 \\le \\cos\\theta \\le 1$.',
    },
    {
      k: 'quiz',
      text: 'Aşağıdakilerden hangisi bir açının kosinüsü **olamaz**?',
      options: ['$-1$', '$\\frac{\\sqrt{3}}{2}$', '$0{,}9$', '$\\frac{\\sqrt{5}}{2}$', '$-\\frac{1}{3}$'],
      answer: 3,
      why: '$\\sqrt{5} > 2$ olduğu için $\\frac{\\sqrt{5}}{2} > 1$. Kosinüs, birim çemberdeki bir noktanın $x$ koordinatıdır; $1$\'i geçemez. $-1$ olabilir: $180^\\circ$ açısında $P = (-1, 0)$.',
    },
    {
      k: 'explain',
      text: 'Birim çemberde **tanjant**, $OP$ doğrusunun eğimidir:\n\n$$\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}$$\n\nDar açıda bu yine karşı ÷ komşu olur. Çizimde $x = 1$ doğrusu üstündeki parça. **Kotanjant** bunun tersidir: $\\cot\\theta = \\frac{\\cos\\theta}{\\sin\\theta}$. $\\cos\\theta = 0$ ise tanjant **tanımsız**dır.',
      viz: { t: 'ucircle', deg: 40, show: ['sin', 'cos', 'tan'] },
      rule: '$\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}$ ($\\cos\\theta \\ne 0$) ve $\\cot\\theta = \\frac{\\cos\\theta}{\\sin\\theta}$ ($\\sin\\theta \\ne 0$).',
    },
    {
      k: 'explain',
      text: 'Eksenler düzlemi dört **bölge**ye ayırır. Bölgeler saatin tersi yönünde I, II, III, IV diye sayılır.\n\n$P$ noktasının $x$ koordinatı kosinüsün, $y$ koordinatı sinüsün işaretini verir. Tanjant ve kotanjantın işareti ikisinin bölümünden gelir.',
      viz: {
        t: 'table',
        head: ['Bölge', 'Açı', '$\\cos$', '$\\sin$', '$\\tan$, $\\cot$'],
        rows: [
          ['I', '$0^\\circ$ – $90^\\circ$', '$+$', '$+$', '$+$'],
          ['II', '$90^\\circ$ – $180^\\circ$', '$-$', '$+$', '$-$'],
          ['III', '$180^\\circ$ – $270^\\circ$', '$-$', '$-$', '$+$'],
          ['IV', '$270^\\circ$ – $360^\\circ$', '$+$', '$-$', '$-$'],
        ],
      },
      rule: 'I. bölgede hepsi pozitif; II. bölgede yalnız $\\sin$, III. bölgede yalnız $\\tan$ ve $\\cot$, IV. bölgede yalnız $\\cos$ pozitiftir.',
    },
    {
      k: 'quiz',
      text: '$\\sin x > 0$ ve $\\tan x < 0$ olduğuna göre $x$ açısının bitiş kolu hangi bölgededir?',
      options: ['I. bölge', 'II. bölge', 'III. bölge', 'IV. bölge'],
      answer: 1,
      why: 'Sinüs pozitif: I veya II. bölge. Tanjant negatif: II veya IV. bölge. İkisini birden sağlayan yalnız II. bölgedir.',
    },
    {
      k: 'explain',
      text: 'Bitiş kolu bir eksenin üstüne düşerse $P$ de eksen üstündedir:\n\n$0^\\circ$: $(1, 0)$, $90^\\circ$: $(0, 1)$, $180^\\circ$: $(-1, 0)$, $270^\\circ$: $(0, -1)$.\n\nBuradan oku: $\\sin 90^\\circ = 1$, $\\cos 180^\\circ = -1$. $\\tan 90^\\circ$ tanımsızdır, çünkü $\\cos 90^\\circ = 0$.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], A: [1, 0], B: [0, 1], C: [-1, 0], D: [0, -1] },
        circles: [{ c: 'O', r: 1 }],
        texts: [
          { at: [1.45, 0.2], s: '0°', tone: 'warn' },
          { at: [0.35, 1.2], s: '90°', tone: 'warn' },
          { at: [-1.5, 0.2], s: '180°', tone: 'warn' },
          { at: [0.4, -1.2], s: '270°', tone: 'warn' },
        ],
        hide: ['O', 'A', 'B', 'C', 'D'],
        axes: true,
      },
      rule: '$\\sin 0^\\circ = 0$, $\\sin 90^\\circ = 1$, $\\sin 180^\\circ = 0$, $\\sin 270^\\circ = -1$. Kosinüste sıra $1, 0, -1, 0$ olur.',
    },
    {
      k: 'example',
      text: '$P\\left(-\\frac{3}{5}, \\frac{4}{5}\\right)$ noktası birim çember üzerindedir ve $\\theta$ açısının bitiş kolundadır. $\\theta$ hangi bölgededir? Dört oranı bul.',
      lines: [
        'Orijine uzaklık: $\\sqrt{\\frac{9}{25} + \\frac{16}{25}} = 1$. Nokta çemberin üstünde.',
        '$x < 0$ ve $y > 0$: II. bölge.',
        '$\\cos\\theta = -\\frac{3}{5}$ ve $\\sin\\theta = \\frac{4}{5}$',
        '$\\tan\\theta = \\frac{4/5}{-3/5} = -\\frac{4}{3}$',
        '$\\cot\\theta = \\frac{-3/5}{4/5} = -\\frac{3}{4}$',
      ],
    },
    {
      k: 'input',
      text: '$3\\sin 90^\\circ - 2\\cos 180^\\circ + \\cos 270^\\circ$ işleminin sonucu kaçtır?',
      answer: 5,
      hints: ['$90^\\circ$, $180^\\circ$ ve $270^\\circ$ için $P$ noktasını yaz.', '$\\cos 180^\\circ = -1$ ve $\\cos 270^\\circ = 0$.'],
      solution: '$\\sin 90^\\circ = 1$, $\\cos 180^\\circ = -1$, $\\cos 270^\\circ = 0$. İşlem: $3 \\cdot 1 - 2 \\cdot (-1) + 0 = 3 + 2 = 5$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '499',
      who: 'Aryabhata',
      text: 'Hintli matematikçi Aryabhata, çemberde kiriş yerine **yarım kiriş** kullandı ve tablosunu yazdı. Birim çemberde $\\sin\\theta$ dediğimiz dikey parça bu yarım kiriştir.\n\nSanskritçe adı *jya* idi. Arapçaya *ceyb*, Latinceye "kıvrım" anlamındaki *sinus* olarak geçti.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Yarıçapı $r$ olan dönme dolapta kabinin yüksekliği, merkezin yüksekliğine $r\\sin\\theta$ eklenerek bulunur.\n\nBilgisayar oyunlarında bir merkez etrafında dönen nesne $(r\\cos\\theta, r\\sin\\theta)$ noktasına çizilir. Saatin yelkovan ucunun yeri de böyle hesaplanır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Birim çemberde $P = (\\cos\\theta, \\sin\\theta)$ ve $\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}$.\n- İşaretler: I. bölgede hepsi $+$; II. bölgede $\\sin$, III. bölgede $\\tan$ ve $\\cot$, IV. bölgede $\\cos$ pozitif.\n- $\\tan 90^\\circ$ ve $\\cot 0^\\circ$ tanımsızdır.\n\nKarıştırma: Kosinüs $x$ koordinatıdır, sinüs $y$ koordinatı.',
    },
  ],
  gens: [
    // region from two signs
    (r, lv) => {
      for (;;) {
        const R = r.int(0, 3);
        const [s, c] = REGION_SIGNS[R];
        const pool = SIGN_EXPR.filter((e) => e.lv <= lv);
        const e1 = lv === 1 ? r.pick(pool) : r.pick(SIGN_EXPR.filter((e) => e.lv === lv));
        const e2 = r.pick(pool.filter((e) => e !== e1));
        const ok1 = [0, 1, 2, 3].filter((i) => e1.f(...REGION_SIGNS[i]) === e1.f(s, c));
        const ok2 = [0, 1, 2, 3].filter((i) => e2.f(...REGION_SIGNS[i]) === e2.f(s, c));
        const both = ok1.filter((i) => ok2.includes(i));
        if (both.length !== 1) continue;
        const sym = (e: typeof e1) => (e.f(s, c) > 0 ? '>' : '<');
        const right = `${ROMAN[R]}. bölge`;
        const line = (e: typeof e1, ok: number[]) => `$${e.t} ${sym(e)} 0$${e.same ? ` (${e.same})` : ''}: ${regionList(ok)}`;
        return mcq({
          text: `$${e1.t} ${sym(e1)} 0$ ve $${e2.t} ${sym(e2)} 0$ olduğuna göre $x$ açısının bitiş kolu hangi bölgededir?`,
          right,
          wrong: [...[0, 1, 2, 3].filter((i) => i !== R).map((i) => `${ROMAN[i]}. bölge`), 'Böyle bir açı yoktur.'],
          sol: [line(e1, ok1), line(e2, ok2), `İkisini birden sağlayan: ${right}`],
        });
      }
    },
    // values at 0°, 90°, 180°, 270°, 360°
    (r, lv) => {
      if (lv === 3) {
        const x = r.pick([90, 180]);
        const fs: Fn[] = r.shuffle(['sin', 'cos', 'sin'] as Fn[]);
        const ms = r.shuffle([1, 2, 3]);
        const cs = [r.int(2, 5), r.nz(-4, 4), r.nz(-4, 4)];
        const term = (i: number) => `${coefTex(cs[i], i === 0)}${fnTex(fs[i])} ${ms[i] === 1 ? '' : ms[i]}x`;
        const v = (f: Fn, d: number) => Math.round(val(f, d));
        const ans = cs.reduce((s, c, i) => s + c * v(fs[i], ms[i] * x), 0);
        const noMult = cs.reduce((s, c, i) => s + c * v(fs[i], x), 0);
        const swap = cs.reduce((s, c, i) => s + c * v(fs[i] === 'sin' ? 'cos' : 'sin', ms[i] * x), 0);
        const outside = cs.reduce((s, c, i) => s + c * ms[i] * v(fs[i], x), 0);
        return numQ({
          text: `$f(x) = ${[0, 1, 2].map(term).join('')}$ olduğuna göre $f(${deg(x)})$ kaçtır?`,
          ans,
          positive: false,
          wrong: [noMult, swap, outside, -ans],
          sol: [...[0, 1, 2].map((i) => `$${fnTex(fs[i])} ${deg(ms[i] * x)} = ${v(fs[i], ms[i] * x)}$`), `$f(${deg(x)}) = ${cs.map((c, i) => `${i ? (c < 0 ? ' - ' : ' + ') : c < 0 ? '-' : ''}${Math.abs(c)} \\cdot ${v(fs[i], ms[i] * x) < 0 ? `(${v(fs[i], ms[i] * x)})` : v(fs[i], ms[i] * x)}`).join('')} = ${ans}$`],
        });
      }
      const n = lv === 1 ? 2 : 3;
      const ATOM: [Fn, number][] = [
        ['sin', 90],
        ['sin', 270],
        ['cos', 0],
        ['cos', 180],
        ['cos', 360],
        ['sin', 180],
        ['cos', 90],
        ['cos', 270],
      ];
      if (lv === 2) ATOM.push(['tan', 180], ['tan', 0], ['cot', 90], ['cot', 270]);
      const picked = r.shuffle(ATOM).slice(0, n);
      if (picked.every(([f, d]) => Math.round(val(f, d)) === 0)) picked[0] = ['cos', 180];
      const cs = picked.map((_, i) => (lv === 1 ? r.int(1, 5) * (i > 0 && r.bool() ? -1 : 1) : r.nz(-5, 5)));
      const v = ([f, d]: [Fn, number]) => Math.round(val(f, d));
      const sw = ([f, d]: [Fn, number]): number => Math.round(val(f === 'sin' ? 'cos' : f === 'cos' ? 'sin' : f === 'tan' ? 'cot' : 'tan', d) || 0);
      const ans = picked.reduce((s, a, i) => s + cs[i] * v(a), 0);
      return numQ({
        text: `$${picked.map(([f, d], i) => `${coefTex(cs[i], i === 0)}${fnTex(f)} ${deg(d)}`).join('')}$ işleminin sonucu kaçtır?`,
        ans,
        positive: false,
        wrong: [picked.reduce((s, a, i) => s + cs[i] * sw(a), 0), picked.reduce((s, a, i) => s + cs[i] * Math.abs(v(a)), 0), -ans, ans + 1],
        sol: [`Eksen açılarında $P$ noktası: $0^\\circ$: $(1, 0)$, $90^\\circ$: $(0, 1)$, $180^\\circ$: $(-1, 0)$, $270^\\circ$: $(0, -1)$.`, ...picked.map(([f, d]) => `$${fnTex(f)} ${deg(d)} = ${v([f, d])}$`), `Sonuç: $${ans}$`],
      });
    },
    // the other ratios from one ratio and the region
    (r, lv) => {
      let [p, q, c] = r.pick(TRIPLES);
      if (r.bool()) [p, q] = [q, p];
      const R = r.int(0, 3);
      const [ss, cc] = REGION_SIGNS[R];
      const sinV: F2 = [ss * p, c];
      const cosV: F2 = [cc * q, c];
      if (lv === 1) {
        const askTan = r.bool();
        const ans: F2 = askTan ? [ss * p, cc * q] : [cc * q, ss * p];
        return fracQ({
          text: `$P\\left(${fr(cosV[0], c)}, ${fr(sinV[0], c)}\\right)$ noktası birim çember üzerindedir ve $\\theta$ açısının bitiş kolundadır. $${askTan ? '\\tan' : '\\cot'}\\theta$ kaçtır?`,
          ans,
          wrong: [
            [ans[1], ans[0]],
            [-ans[0], ans[1]],
            [askTan ? ss * p : cc * q, c],
            [-ans[1], ans[0]],
          ],
          sol: [`$\\cos\\theta = ${fr(cosV[0], c)}$ ($x$ koordinatı), $\\sin\\theta = ${fr(sinV[0], c)}$ ($y$ koordinatı)`, askTan ? `$\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta} = ${fr(ans[0], ans[1])}$` : `$\\cot\\theta = \\frac{\\cos\\theta}{\\sin\\theta} = ${fr(ans[0], ans[1])}$`],
        });
      }
      if (lv === 2) {
        const askSin = r.bool();
        const ans: F2 = askSin ? sinV : [ss * p, cc * q];
        return fracQ({
          text: `$x$ açısının bitiş kolu ${ROMAN[R]}. bölgededir ve $\\cos x = ${fr(cosV[0], c)}$ olduğuna göre $${askSin ? '\\sin x' : '\\tan x'}$ kaçtır?`,
          ans,
          wrong: askSin
            ? [
                [-sinV[0], c],
                [q, c],
                [ss * p, q],
                [-q, c],
              ]
            : [
                [-ss * p, cc * q],
                [cc * q, ss * p],
                [ss * p, c],
                [-cc * q, ss * p],
              ],
          sol: [`Karşı ve komşu kenarı $${p}$ ve $${q}$, hipotenüsü $${c}$ olan dik üçgen: $|\\sin x| = \\frac{${p}}{${c}}$`, `${ROMAN[R]}. bölgede sinüs ${ss > 0 ? 'pozitif' : 'negatif'}: $\\sin x = ${fr(sinV[0], c)}$`, askSin ? `Sonuç: $${fr(ans[0], ans[1])}$` : `$\\tan x = \\frac{\\sin x}{\\cos x} = ${fr(ans[0], ans[1])}$`],
        });
      }
      const plus = r.bool();
      const ans: F2 = plus ? [ss * p + cc * q, c] : [ss * p - cc * q, c];
      return fracQ({
        text: `$x$ açısının bitiş kolu ${ROMAN[R]}. bölgededir ve $\\tan x = ${fr(ss * cc * p, q)}$ olduğuna göre $${plus ? '\\sin x + \\cos x' : '\\sin x - \\cos x'}$ kaçtır?`,
        ans,
        wrong: [
          [plus ? p + q : p - q, c],
          [-ans[0], c],
          [plus ? ss * p - cc * q : ss * p + cc * q, c],
          [ans[0], q],
        ],
        sol: [`$|\\tan x| = \\frac{${p}}{${q}}$: hipotenüs $\\sqrt{${p}^2 + ${q}^2} = ${c}$`, `${ROMAN[R]}. bölgede $\\sin x = ${fr(sinV[0], c)}$ ve $\\cos x = ${fr(cosV[0], c)}$`, `$${plus ? '\\sin x + \\cos x' : '\\sin x - \\cos x'} = ${fr(ans[0], ans[1])}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Temel trigonometrik özdeşlikler
const SIMPLIFY: { lv: number; e: string; right: string; wrong: string[]; sol: string[] }[] = [
  { lv: 1, e: '\\frac{1 - \\cos^2 x}{\\sin x}', right: '\\sin x', wrong: ['\\cos x', '1', '\\sin^2 x', '\\tan x'], sol: ['$1 - \\cos^2 x = \\sin^2 x$', '$\\frac{\\sin^2 x}{\\sin x} = \\sin x$'] },
  { lv: 1, e: '\\frac{1 - \\sin^2 x}{\\cos x}', right: '\\cos x', wrong: ['\\sin x', '1', '\\cos^2 x', '\\cot x'], sol: ['$1 - \\sin^2 x = \\cos^2 x$', '$\\frac{\\cos^2 x}{\\cos x} = \\cos x$'] },
  { lv: 1, e: '\\tan x \\cdot \\cos x', right: '\\sin x', wrong: ['\\cos x', '1', '\\sin^2 x', '\\cot x'], sol: ['$\\tan x = \\frac{\\sin x}{\\cos x}$', '$\\frac{\\sin x}{\\cos x} \\cdot \\cos x = \\sin x$'] },
  { lv: 1, e: '\\cot x \\cdot \\sin x', right: '\\cos x', wrong: ['\\sin x', '1', '\\cos^2 x', '\\tan x'], sol: ['$\\cot x = \\frac{\\cos x}{\\sin x}$', '$\\frac{\\cos x}{\\sin x} \\cdot \\sin x = \\cos x$'] },
  { lv: 1, e: '\\sin^2 x + \\cos^2 x + \\tan x \\cdot \\cot x', right: '2', wrong: ['1', '0', '3', '\\tan^2 x'], sol: ['$\\sin^2 x + \\cos^2 x = 1$', '$\\tan x \\cdot \\cot x = 1$', 'Toplam: $1 + 1 = 2$'] },
  { lv: 1, e: '(1 + \\tan^2 x) \\cdot \\cos^2 x', right: '1', wrong: ['\\sin^2 x', '\\sec^2 x', '\\cos^2 x', '\\tan^2 x'], sol: ['$1 + \\tan^2 x = \\sec^2 x = \\frac{1}{\\cos^2 x}$', '$\\frac{1}{\\cos^2 x} \\cdot \\cos^2 x = 1$'] },
  { lv: 2, e: '(1 - \\sin^2 x)(1 + \\tan^2 x)', right: '1', wrong: ['\\cos^2 x', '\\sec^2 x', '\\sin^2 x', '2'], sol: ['$1 - \\sin^2 x = \\cos^2 x$', '$1 + \\tan^2 x = \\frac{1}{\\cos^2 x}$', 'Çarpım: $\\cos^2 x \\cdot \\frac{1}{\\cos^2 x} = 1$'] },
  { lv: 2, e: '(\\sec x - 1)(\\sec x + 1)', right: '\\tan^2 x', wrong: ['\\sec^2 x', '1', '\\cot^2 x', '\\sin^2 x'], sol: ['İki kare farkı: $(\\sec x - 1)(\\sec x + 1) = \\sec^2 x - 1$', '$1 + \\tan^2 x = \\sec^2 x$ olduğundan $\\sec^2 x - 1 = \\tan^2 x$'] },
  { lv: 2, e: '(\\csc^2 x - 1) \\cdot \\tan^2 x', right: '1', wrong: ['\\cot^2 x', '\\csc^2 x', '\\tan^2 x', '0'], sol: ['$\\csc^2 x - 1 = \\cot^2 x$', '$\\cot^2 x \\cdot \\tan^2 x = 1$'] },
  { lv: 2, e: '\\frac{\\sin x}{\\csc x} + \\frac{\\cos x}{\\sec x}', right: '1', wrong: ['2', '\\sin x + \\cos x', '0', '\\tan x'], sol: ['$\\frac{\\sin x}{\\csc x} = \\sin x \\cdot \\sin x = \\sin^2 x$', '$\\frac{\\cos x}{\\sec x} = \\cos^2 x$', 'Toplam: $\\sin^2 x + \\cos^2 x = 1$'] },
  { lv: 2, e: '\\tan x + \\cot x', right: '\\sec x \\cdot \\csc x', wrong: ['1', '\\sin x \\cdot \\cos x', '2', '\\sec^2 x'], sol: ['$\\frac{\\sin x}{\\cos x} + \\frac{\\cos x}{\\sin x} = \\frac{\\sin^2 x + \\cos^2 x}{\\sin x \\cos x}$', 'Pay $1$: $\\frac{1}{\\sin x \\cos x} = \\sec x \\cdot \\csc x$'] },
  { lv: 2, e: '\\frac{\\tan x}{\\sec x}', right: '\\sin x', wrong: ['\\cos x', '\\tan^2 x', '1', '\\cot x'], sol: ['$\\frac{\\tan x}{\\sec x} = \\frac{\\sin x}{\\cos x} \\cdot \\cos x$', 'Sonuç: $\\sin x$'] },
  { lv: 3, e: '\\frac{\\sin^4 x - \\cos^4 x}{\\sin x - \\cos x}', right: '\\sin x + \\cos x', wrong: ['\\sin x - \\cos x', '1', '\\sin^2 x - \\cos^2 x', '\\sin x \\cdot \\cos x'], sol: ['Pay iki kare farkı: $(\\sin^2 x - \\cos^2 x)(\\sin^2 x + \\cos^2 x) = \\sin^2 x - \\cos^2 x$', 'Yine iki kare farkı: $(\\sin x - \\cos x)(\\sin x + \\cos x)$', 'Paydadaki çarpan gider: $\\sin x + \\cos x$'] },
  { lv: 3, e: '\\frac{(1 - \\cos x)(1 + \\cos x)}{\\sin x \\cdot \\cos x}', right: '\\tan x', wrong: ['\\cot x', '\\sin x', '1', '\\sec x'], sol: ['Pay: $1 - \\cos^2 x = \\sin^2 x$', '$\\frac{\\sin^2 x}{\\sin x \\cos x} = \\frac{\\sin x}{\\cos x} = \\tan x$'] },
  { lv: 3, e: '\\frac{\\sin^3 x + \\cos^3 x}{\\sin x + \\cos x} + \\sin x \\cdot \\cos x', right: '1', wrong: ['0', '2', '1 - 2\\sin x \\cos x', '\\sin x + \\cos x'], sol: ['Küplerin toplamı: $\\sin^3 x + \\cos^3 x = (\\sin x + \\cos x)(\\sin^2 x - \\sin x \\cos x + \\cos^2 x)$', 'Kesir: $1 - \\sin x \\cos x$', 'Toplam: $1 - \\sin x \\cos x + \\sin x \\cos x = 1$'] },
  { lv: 3, e: '\\frac{\\sec x - \\cos x}{\\csc x - \\sin x}', right: '\\tan^3 x', wrong: ['\\tan x', '\\cot^3 x', '\\tan^2 x', '1'], sol: ['$\\sec x - \\cos x = \\frac{1 - \\cos^2 x}{\\cos x} = \\frac{\\sin^2 x}{\\cos x}$', '$\\csc x - \\sin x = \\frac{\\cos^2 x}{\\sin x}$', 'Bölüm: $\\frac{\\sin^2 x}{\\cos x} \\cdot \\frac{\\sin x}{\\cos^2 x} = \\tan^3 x$'] },
  { lv: 3, e: '\\frac{1 + \\tan x}{1 + \\cot x}', right: '\\tan x', wrong: ['1', '\\cot x', '\\tan^2 x', '\\sec x'], sol: ['$1 + \\tan x = \\frac{\\cos x + \\sin x}{\\cos x}$', '$1 + \\cot x = \\frac{\\sin x + \\cos x}{\\sin x}$', 'Bölüm: $\\frac{\\sin x}{\\cos x} = \\tan x$'] },
];

const ozdeslik: Lesson = {
  id: 'ayt-trig-ozdeslik',
  goal: 'sin²x + cos²x = 1 özdeşliğini ve ondan çıkan bağıntıları kullanarak bir orandan diğerlerini bulabilir, trigonometrik ifadeleri sadeleştirebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$\\sin x = \\frac{3}{5}$ biliniyorsa $\\cos x$ istediği değeri alabilir mi? Alamaz. Birim çemberde $P$ noktası çemberin üstünde olmak zorundadır; bu da sinüs ile kosinüsü birbirine bağlar.\n\nBu derste bu bağı ve ondan çıkan eşitlikleri göreceksin.',
      viz: { t: 'ucircle', deg: 37, show: ['sin', 'cos'] },
    },
    {
      k: 'explain',
      text: '$P(\\cos\\theta, \\sin\\theta)$ noktasının orijine uzaklığı $1$. Dik kenarları $|\\cos\\theta|$ ve $|\\sin\\theta|$ olan üçgende Pisagor:\n\n$$\\sin^2\\theta + \\cos^2\\theta = 1$$\n\n$\\sin^2\\theta$, $(\\sin\\theta)^2$ demektir. Her açı için doğru olan böyle eşitliklere **özdeşlik** denir.',
      viz: {
        t: 'dyn',
        param: { label: 'θ', min: 0, max: 360, step: 15, value: 135, unit: '°' },
        view: (v) => ({ t: 'ucircle', deg: v, show: ['sin', 'cos'] }),
        caption: (v) => {
          const s2 = Math.round(val('sin', v) ** 2 * 100) / 100;
          return `$\\sin^2 ${deg(v)} + \\cos^2 ${deg(v)} \\approx ${tex(s2)} + ${tex(Math.round((1 - s2) * 100) / 100)} = 1$`;
        },
      },
      rule: 'Her $x$ için $\\sin^2 x + \\cos^2 x = 1$.',
    },
    {
      k: 'quiz',
      text: '$x$ dar açı ve $\\sin x = \\frac{5}{13}$ olduğuna göre $\\cos x$ kaçtır?',
      options: ['$\\frac{8}{13}$', '$\\frac{12}{13}$', '$\\frac{12}{5}$', '$\\frac{144}{169}$', '$\\frac{5}{12}$'],
      answer: 1,
      why: '$\\cos^2 x = 1 - \\frac{25}{169} = \\frac{144}{169}$. Dar açıda kosinüs pozitif: $\\frac{12}{13}$. $\\frac{8}{13}$ diyen kare almadan çıkarmıştır; $\\frac{144}{169}$ diyen karekökü unutmuştur.',
    },
    {
      k: 'explain',
      text: 'Birim çemberden biliyorsun: $\\tan x = \\frac{\\sin x}{\\cos x}$ ve $\\cot x = \\frac{\\cos x}{\\sin x}$. İkisi birbirinin tersidir:\n\n$$\\tan x \\cdot \\cot x = 1$$\n\nBir ifadede tanjant ya da kotanjant görürsen onu sinüs ve kosinüse çevirmek çoğu zaman yolu açar.',
      rule: '$\\tan x \\cdot \\cot x = 1$. Sadeleştirirken $\\tan x$ ve $\\cot x$ ifadelerini sinüs ve kosinüs cinsinden yaz.',
    },
    {
      k: 'explain',
      text: 'Kosinüsün tersine **sekant**, sinüsün tersine **kosekant** denir: $\\sec x = \\frac{1}{\\cos x}$, $\\csc x = \\frac{1}{\\sin x}$.\n\n$\\sin^2 x + \\cos^2 x = 1$ eşitliğini $\\cos^2 x$ ile böl: $\\tan^2 x + 1 = \\sec^2 x$. $\\sin^2 x$ ile böl: $1 + \\cot^2 x = \\csc^2 x$.',
      viz: { t: 'formula', tex: '1 + \\tan^2 x = \\sec^2 x = \\frac{1}{\\cos^2 x}', note: 'Pisagor özdeşliğinin $\\cos^2 x$ ile bölünmüş hâli' },
      rule: '$\\sec x = \\frac{1}{\\cos x}$, $\\csc x = \\frac{1}{\\sin x}$; $1 + \\tan^2 x = \\sec^2 x$ ve $1 + \\cot^2 x = \\csc^2 x$.',
    },
    {
      k: 'quiz',
      text: '$\\tan x = 2$ olduğuna göre $\\cos^2 x$ kaçtır?',
      options: ['$5$', '$\\frac{1}{5}$', '$\\frac{1}{3}$', '$\\frac{4}{5}$', '$\\frac{1}{4}$'],
      answer: 1,
      why: '$\\sec^2 x = 1 + 2^2 = 5$. Kosinüsün karesi bunun tersidir: $\\frac{1}{5}$. $5$ diyen ters almayı unutmuştur; $\\frac{4}{5}$ ise $\\sin^2 x$ değeridir.',
    },
    {
      k: 'example',
      text: 'Sadeleştir: $\\frac{1 - \\sin^2 x}{\\cos x} \\cdot \\tan x$',
      lines: ['Pisagor\'dan $1 - \\sin^2 x = \\cos^2 x$', '$\\frac{\\cos^2 x}{\\cos x} = \\cos x$', 'İfade: $\\cos x \\cdot \\tan x$', '$\\tan x = \\frac{\\sin x}{\\cos x}$ yaz: $\\cos x \\cdot \\frac{\\sin x}{\\cos x}$', 'Sonuç: $\\sin x$'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '$\\sin^2 x$ ile $\\sin x^2$ farklıdır: ilki sinüsün karesi, ikincisi $x^2$ açısının sinüsüdür.\n\n$\\sin x + \\cos x = 1$ özdeşlik değildir; $1$ olan karelerin toplamıdır. $1 + \\tan x = \\sec x$ da yanlıştır; özdeşlikte kareler vardır.',
    },
    {
      k: 'example',
      text: '$\\sin x + \\cos x = \\frac{7}{5}$ olduğuna göre $\\sin x \\cdot \\cos x$ kaçtır?',
      lines: [
        'İki tarafın karesini al: $\\sin^2 x + 2\\sin x \\cos x + \\cos^2 x = \\frac{49}{25}$',
        '$\\sin^2 x + \\cos^2 x = 1$ yaz: $1 + 2\\sin x \\cos x = \\frac{49}{25}$',
        '$1$ çıkar: $2\\sin x \\cos x = \\frac{24}{25}$',
        '$2$ ile böl: $\\sin x \\cos x = \\frac{12}{25}$',
      ],
    },
    {
      k: 'input',
      text: '$\\tan x + \\cot x = 3$ olduğuna göre $\\tan^2 x + \\cot^2 x$ kaçtır?',
      answer: 7,
      hints: ['İki tarafın karesini al.', '$\\tan x \\cdot \\cot x = 1$ olduğunu kullan.'],
      solution: '$(\\tan x + \\cot x)^2 = \\tan^2 x + 2\\tan x \\cot x + \\cot^2 x = 9$. $\\tan x \\cot x = 1$ olduğundan $\\tan^2 x + \\cot^2 x = 9 - 2 = 7$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '980 dolayı',
      who: "Ebü'l-Vefâ el-Bûzcânî",
      text: 'Bağdat\'ta çalışan Ebü\'l-Vefâ tanjantı bir fonksiyon olarak kullandı ve tablosunu hazırladı. Bugünkü altı oranı (sinüs, kosinüs, tanjant, kotanjant, sekant, kosekant) birlikte ele aldı.\n\nÖzdeşlikler bir tablodan öbürünü hesaplamaya yarar: $\\cot x = \\frac{1}{\\tan x}$ gibi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Yaya bağlı salınan bir cismin yay enerjisi $\\cos^2$ ile, hareket enerjisi $\\sin^2$ ile değişir. Toplam enerji sabit kalır, çünkü $\\sin^2 + \\cos^2 = 1$.\n\nMühendisler uzun formülleri özdeşliklerle kısaltır; daha az işlem, daha az yuvarlama hatası demektir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\sin^2 x + \\cos^2 x = 1$ ve $\\tan x \\cdot \\cot x = 1$.\n- $\\sec x = \\frac{1}{\\cos x}$, $\\csc x = \\frac{1}{\\sin x}$; $1 + \\tan^2 x = \\sec^2 x$.\n- Sadeleştirirken her şeyi sinüs ve kosinüse çevir.\n\nKarıştırma: $\\sin^2 x + \\cos^2 x = 1$ doğrudur, $\\sin x + \\cos x = 1$ özdeşlik değildir.',
    },
  ],
  gens: [
    // one ratio → another
    (r, lv) => {
      let [p, q, c] = r.pick(TRIPLES);
      if (r.bool()) [p, q] = [q, p];
      if (lv === 1) {
        const ask = r.pick(['cos', 'tan', 'cot'] as Fn[]);
        const ans: F2 = ask === 'cos' ? [q, c] : ask === 'tan' ? [p, q] : [q, p];
        return fracQ({
          text: `$x$ dar açı ve $\\sin x = ${fr(p, c)}$ olduğuna göre $${fnTex(ask)} x$ kaçtır?`,
          ans,
          wrong: [
            [c - p, c],
            [q * q, c * c],
            ask === 'cos' ? [p, q] : [q, c],
            [ans[1], ans[0]],
          ],
          sol: [`$\\cos^2 x = 1 - \\sin^2 x = 1 - \\frac{${p * p}}{${c * c}} = \\frac{${q * q}}{${c * c}}$`, `Dar açıda kosinüs pozitif: $\\cos x = ${fr(q, c)}$`, ask === 'cos' ? `Sonuç: $${fr(q, c)}$` : `$${fnTex(ask)} x = ${ask === 'tan' ? '\\frac{\\sin x}{\\cos x}' : '\\frac{\\cos x}{\\sin x}'} = ${fr(ans[0], ans[1])}$`],
        });
      }
      if (lv === 2) {
        const ask = r.pick(['sec', 'csc', 'cos'] as const);
        const ans: F2 = ask === 'sec' ? [c * c, q * q] : ask === 'csc' ? [c * c, p * p] : [q * q, c * c];
        const name = ask === 'sec' ? '\\sec^2 x' : ask === 'csc' ? '\\csc^2 x' : '\\cos^2 x';
        return fracQ({
          text: `$\\tan x = ${fr(p, q)}$ olduğuna göre $${name}$ kaçtır?`,
          ans,
          wrong: [
            [p * p, q * q],
            [ans[1], ans[0]],
            [p + q, q],
            [c, ask === 'csc' ? p : q],
          ],
          sol:
            ask === 'csc'
              ? [`$\\cot x = \\frac{1}{\\tan x} = ${fr(q, p)}$`, `$\\csc^2 x = 1 + \\cot^2 x = 1 + \\frac{${q * q}}{${p * p}} = ${fr(c * c, p * p)}$`]
              : [`$\\sec^2 x = 1 + \\tan^2 x = 1 + \\frac{${p * p}}{${q * q}} = ${fr(c * c, q * q)}$`, ask === 'sec' ? `Sonuç: $${fr(c * c, q * q)}$` : `$\\cos^2 x = \\frac{1}{\\sec^2 x} = ${fr(q * q, c * c)}$`],
        });
      }
      return fracQ({
        text: `$x$ dar açı ve $\\sec x = ${fr(c, q)}$ olduğuna göre $\\csc^2 x + \\cot^2 x$ kaçtır?`,
        ans: [c * c + q * q, p * p],
        wrong: [
          [1, 1],
          [c * c, p * p],
          [c * c + q * q, q * q],
          [c + q, p],
        ],
        sol: [`$\\cos x = \\frac{1}{\\sec x} = ${fr(q, c)}$; dik üçgende komşu $${q}$, hipotenüs $${c}$`, `Karşı kenar: $\\sqrt{${c}^2 - ${q}^2} = ${p}$`, `$\\csc^2 x = \\frac{${c * c}}{${p * p}}$ ve $\\cot^2 x = \\frac{${q * q}}{${p * p}}$`, `Toplam: $${fr(c * c + q * q, p * p)}$`],
      });
    },
    // simplify
    (r, lv) => {
      const t = r.pick(SIMPLIFY.filter((s) => s.lv === lv));
      return mcq({
        text: `$${t.e}$ ifadesinin en sade biçimi hangisidir?`,
        right: $(t.right),
        wrong: t.wrong.map($),
        sol: [...t.sol, `Sonuç: $${t.right}$`],
      });
    },
    // squares of tan x ± cot x
    (r, lv) => {
      if (lv === 3) {
        const a = r.int(3, 7);
        return numQ({
          text: `$\\tan x + \\cot x = ${a}$ olduğuna göre $\\tan^3 x + \\cot^3 x$ kaçtır?`,
          ans: a ** 3 - 3 * a,
          wrong: [a ** 3, a ** 3 - a, a ** 3 + 3 * a, a ** 3 - 3],
          sol: [`$(\\tan x + \\cot x)^3 = \\tan^3 x + \\cot^3 x + 3\\tan x \\cot x(\\tan x + \\cot x)$`, `$\\tan x \\cot x = 1$: $${a ** 3} = \\tan^3 x + \\cot^3 x + 3 \\cdot ${a}$`, `$\\tan^3 x + \\cot^3 x = ${a ** 3} - ${3 * a} = ${a ** 3 - 3 * a}$`],
        });
      }
      const minus = lv === 2;
      const a = minus ? r.int(1, 7) : r.int(3, 9);
      const ans = minus ? a * a + 2 : a * a - 2;
      return numQ({
        text: `$\\tan x ${minus ? '-' : '+'} \\cot x = ${a}$ olduğuna göre $\\tan^2 x + \\cot^2 x$ kaçtır?`,
        ans,
        wrong: [a * a, minus ? a * a - 2 : a * a + 2, a * a - 1, 2 * a],
        sol: [`İki tarafın karesini al: $\\tan^2 x ${minus ? '-' : '+'} 2\\tan x \\cot x + \\cot^2 x = ${a * a}$`, `$\\tan x \\cot x = 1$: $\\tan^2 x + \\cot^2 x ${minus ? '-' : '+'} 2 = ${a * a}$`, `$\\tan^2 x + \\cot^2 x = ${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Bölgeler ve indirgeme
const neg = (t: string): string => (t === '0' ? '0' : t.startsWith('-') ? t.slice(1) : `-${t}`);
const COF: Record<Fn, Fn> = { sin: 'cos', cos: 'sin', tan: 'cot', cot: 'tan' };
/** how an angle in degrees is written with an acute angle: '150^\circ = 180^\circ - 30^\circ' */
function reduceLine(d: number): string {
  const a = norm(d);
  if (a < 90) return `$${deg(a)}$ I. bölgededir.`;
  if (a < 180) return `$${deg(a)} = 180^\\circ - ${deg(180 - a)}$, II. bölge`;
  if (a < 270) return `$${deg(a)} = 180^\\circ + ${deg(a - 180)}$, III. bölge`;
  return `$${deg(a)} = 360^\\circ - ${deg(360 - a)}$, IV. bölge`;
}
/** exponents of sin and cos in a function: tan = sin¹ · cos⁻¹ */
const EXP: Record<Fn, [number, number]> = { sin: [1, 0], cos: [0, 1], tan: [1, -1], cot: [-1, 1] };
const NICE: Record<string, string> = {
  '0,0': '1',
  '1,0': '\\sin x',
  '0,1': '\\cos x',
  '1,-1': '\\tan x',
  '-1,1': '\\cot x',
  '2,0': '\\sin^2 x',
  '0,2': '\\cos^2 x',
  '2,-2': '\\tan^2 x',
  '-2,2': '\\cot^2 x',
  '1,1': '\\sin x \\cdot \\cos x',
  '-1,0': '\\csc x',
  '0,-1': '\\sec x',
};
const ARG = (k: number, e: number): string => {
  const s = e > 0 ? '+' : '-';
  if (k === 0) return '-x';
  if (k === 1) return `\\frac{\\pi}{2} ${s} x`;
  if (k === 2) return `\\pi ${s} x`;
  if (k === 3) return `\\frac{3\\pi}{2} ${s} x`;
  return '2\\pi - x';
};
interface Term {
  f: Fn;
  k: number;
  e: number;
}
/** a reduced term: its sign and its new function */
const reduce = (t: Term): { s: number; g: Fn } => ({ s: Math.sign(val(t.f, t.k * 90 + t.e * 20)), g: t.k % 2 ? COF[t.f] : t.f });
const signedName = (s: number, key: string): string | null => {
  const n = NICE[key];
  if (n === undefined) return null;
  return s < 0 ? `-${n}` : n;
};

const indirgeme: Lesson = {
  id: 'ayt-indirgeme',
  goal: 'Negatif, geniş ve büyük açıların trigonometrik değerlerini dar açıya indirgeyerek bulabilir, değerleri sıralayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '$150^\\circ$ için ayrı bir tablo yok. Ama birim çemberde $150^\\circ$ noktası, $30^\\circ$ noktasının $y$ eksenine göre aynasıdır: $(-\\cos 30^\\circ, \\sin 30^\\circ)$.\n\nDemek ki her açının değeri bir dar açının değerinden bulunur. Bu işe **indirgeme** denir.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], P: [Math.cos(rad(30)), 0.5], Q: [-Math.cos(rad(30)), 0.5] },
        circles: [{ c: 'O', r: 1, tone: 'dim' }],
        segs: [{ s: 'OP', tone: 'info' }, { s: 'OQ', tone: 'warn' }, { s: 'PQ', dash: true, tone: 'dim' }],
        texts: [
          { at: [1.2, 0.62], s: '30°', tone: 'info' },
          { at: [-1.25, 0.62], s: '150°', tone: 'warn' },
        ],
        hide: ['O'],
        axes: true,
      },
    },
    {
      k: 'explain',
      text: '$-\\theta$ açısının bitiş kolu, $\\theta$ kolunun $x$ eksenine göre aynasıdır. $x$ koordinatı aynı kalır, $y$ koordinatı işaret değiştirir.\n\nBu yüzden $\\cos(-\\theta) = \\cos\\theta$, $\\sin(-\\theta) = -\\sin\\theta$ ve $\\tan(-\\theta) = -\\tan\\theta$.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], P: [Math.cos(rad(40)), Math.sin(rad(40))], N: [Math.cos(rad(40)), -Math.sin(rad(40))] },
        circles: [{ c: 'O', r: 1, tone: 'dim' }],
        segs: [{ s: 'OP', tone: 'info' }, { s: 'ON', tone: 'warn' }, { s: 'PN', dash: true, tone: 'dim' }],
        texts: [
          { at: [0.45, 0.15], s: 'θ', tone: 'info' },
          { at: [0.45, -0.17], s: '−θ', tone: 'warn' },
        ],
        hide: ['O'],
        axes: true,
      },
      rule: '$\\cos(-\\theta) = \\cos\\theta$, $\\sin(-\\theta) = -\\sin\\theta$, $\\tan(-\\theta) = -\\tan\\theta$.',
    },
    {
      k: 'explain',
      text: '$180^\\circ - \\theta$ noktası $y$ eksenine göre aynadır: sinüs aynı, kosinüs ters işaretli. $180^\\circ + \\theta$ noktası orijine göre aynadır: ikisi de ters işaretli, tanjant aynı.\n\nSürgüyle $\\theta$ değerini değiştir; üç nokta birlikte döner.',
      viz: {
        t: 'dyn',
        param: { label: 'θ', min: 10, max: 80, step: 5, value: 30, unit: '°' },
        view: (v) => {
          const c = Math.cos(rad(v));
          const s = Math.sin(rad(v));
          return {
            t: 'geo',
            pts: { O: [0, 0], P: [c, s], Q: [-c, s], R: [-c, -s] },
            circles: [{ c: 'O', r: 1, tone: 'dim' }],
            segs: [{ s: 'OP', tone: 'info' }, { s: 'OQ', tone: 'ok' }, { s: 'OR', tone: 'warn' }],
            texts: [
              { at: [c * 1.3, s * 1.3], s: 'θ', tone: 'info' },
              { at: [-c * 1.45, s * 1.3], s: '180° − θ', tone: 'ok' },
              { at: [-c * 1.45, -s * 1.3], s: '180° + θ', tone: 'warn' },
            ],
            hide: ['O', 'P', 'Q', 'R'],
            axes: true,
          };
        },
        caption: (v) => `$\\sin ${deg(180 - v)} = \\sin ${deg(v)}$ ve $\\cos ${deg(180 + v)} = -\\cos ${deg(v)}$`,
      },
      rule: '$\\sin(180^\\circ - \\theta) = \\sin\\theta$, $\\cos(180^\\circ - \\theta) = -\\cos\\theta$. $180^\\circ + \\theta$ açısında sinüs ve kosinüs işaret değiştirir.',
    },
    {
      k: 'quiz',
      text: '$\\cos 135^\\circ$ kaçtır?',
      options: ['$\\frac{\\sqrt{2}}{2}$', '$-\\frac{\\sqrt{2}}{2}$', '$-\\frac{1}{2}$', '$\\frac{\\sqrt{3}}{2}$', '$-1$'],
      answer: 1,
      why: '$135^\\circ = 180^\\circ - 45^\\circ$. II. bölgede kosinüs negatif: $\\cos 135^\\circ = -\\cos 45^\\circ = -\\frac{\\sqrt{2}}{2}$. İşareti unutan $\\frac{\\sqrt{2}}{2}$ bulur.',
    },
    {
      k: 'explain',
      text: '$90^\\circ - \\theta$ ile $\\theta$ tümlerdir: $\\sin(90^\\circ - \\theta) = \\cos\\theta$. $90^\\circ$ veya $270^\\circ$ kullanılınca fonksiyonun adı değişir: $\\sin \\leftrightarrow \\cos$, $\\tan \\leftrightarrow \\cot$.\n\nİşaret için $\\theta$ dar açıymış gibi düşün; açının bölgesinde **ilk** fonksiyonun işaretini koy.',
      viz: {
        t: 'table',
        head: ['İfade', 'Bölge', 'Sonuç'],
        rows: [
          ['$\\sin(90^\\circ + \\theta)$', 'II', '$\\cos\\theta$'],
          ['$\\cos(90^\\circ + \\theta)$', 'II', '$-\\sin\\theta$'],
          ['$\\tan(270^\\circ - \\theta)$', 'III', '$\\cot\\theta$'],
          ['$\\cos(270^\\circ + \\theta)$', 'IV', '$\\sin\\theta$'],
        ],
      },
      rule: '$90^\\circ$ ve $270^\\circ$ ile indirgemede ad değişir ($\\sin \\leftrightarrow \\cos$, $\\tan \\leftrightarrow \\cot$); $180^\\circ$, $360^\\circ$ ile değişmez. İşaret bölgeden gelir.',
    },
    {
      k: 'quiz',
      text: '$\\sin(270^\\circ - x)$ ifadesi aşağıdakilerden hangisine eşittir?',
      options: ['$\\cos x$', '$-\\cos x$', '$\\sin x$', '$-\\sin x$', '$\\tan x$'],
      answer: 1,
      why: '$270^\\circ$ ile ad değişir: $\\sin$ yerine $\\cos$ gelir. $x$ dar ise $270^\\circ - x$ III. bölgededir; orada sinüs negatif: $-\\cos x$. $-\\sin x$ diyen adı değiştirmeyi unutmuştur.',
    },
    {
      k: 'example',
      text: '$\\sin 1200^\\circ + \\cos(-240^\\circ)$ işleminin sonucunu bul.',
      lines: [
        '$1200^\\circ - 3 \\cdot 360^\\circ = 120^\\circ$: $\\sin 1200^\\circ = \\sin 120^\\circ$',
        '$120^\\circ = 180^\\circ - 60^\\circ$; II. bölgede sinüs pozitif: $\\frac{\\sqrt{3}}{2}$',
        'Kosinüs çift fonksiyondur: $\\cos(-240^\\circ) = \\cos 240^\\circ$',
        '$240^\\circ = 180^\\circ + 60^\\circ$; III. bölgede kosinüs negatif: $-\\frac{1}{2}$',
        'Toplam: $\\frac{\\sqrt{3}}{2} - \\frac{1}{2} = \\frac{\\sqrt{3} - 1}{2}$',
      ],
    },
    {
      k: 'explain',
      text: '$0^\\circ$ ile $90^\\circ$ arasında açı büyüdükçe sinüs ve tanjant artar, kosinüs ve kotanjant azalır.\n\nDeğerleri sıralamak için önce hepsini dar açıya indir ve işaretlerine bak. Gerekirse aynı fonksiyona çevir: $\\cos 20^\\circ = \\sin 70^\\circ$ gibi.',
      viz: {
        t: 'plot',
        x: [0, 90],
        y: [0, 1.2],
        tick: 15,
        fns: [
          { f: (x) => Math.sin(rad(x)), label: 'y = sin x', tone: 'acc' },
          { f: (x) => Math.cos(rad(x)), label: 'y = cos x', tone: 'info' },
        ],
        xLabel: 'x (°)',
      },
      rule: '$0^\\circ < x < 90^\\circ$ aralığında $\\sin$ ve $\\tan$ artan, $\\cos$ ve $\\cot$ azalandır.',
    },
    {
      k: 'quiz',
      text: '$a = \\sin 130^\\circ$, $b = \\cos 140^\\circ$ ve $c = \\tan 200^\\circ$ için doğru sıralama hangisidir?',
      options: ['$a < b < c$', '$b < c < a$', '$c < b < a$', '$b < a < c$', '$c < a < b$'],
      answer: 1,
      why: '$a = \\sin 50^\\circ > \\sin 45^\\circ \\approx 0{,}71$. $c = \\tan 20^\\circ < \\tan 30^\\circ \\approx 0{,}58$. $b = -\\cos 40^\\circ$ negatiftir. Sıra: $b < c < a$.',
    },
    {
      k: 'input',
      text: '$\\tan(-765^\\circ)$ kaçtır?',
      answer: -1,
      hints: ['Tanjant tek fonksiyondur: $\\tan(-x) = -\\tan x$.', '$765^\\circ$ açısından tam turları at.'],
      solution: '$\\tan(-765^\\circ) = -\\tan 765^\\circ$. $765^\\circ - 2 \\cdot 360^\\circ = 45^\\circ$. Sonuç: $-\\tan 45^\\circ = -1$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1748',
      who: 'Leonhard Euler',
      text: 'Euler, 1748\'de yayımlanan *Introductio* (Sonsuzlar Analizine Giriş) kitabında sinüs ve kosinüsü üçgenden çıkarıp birim çemberde tanımladı.\n\nBöylece $\\sin$ ve $\\cos$, $90^\\circ$\'den büyük ve negatif açılar için de tanımlı oldu. İndirgeme kuralları bu tanımın doğrudan sonucudur.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Hesap makinesi büyük bir açının sinüsünü hesaplarken önce açıyı küçük bir aralığa indirir. Senin yaptığın esas ölçü ve indirgeme adımlarının aynısıdır.\n\nDenizcilikte rota $0^\\circ$ ile $360^\\circ$ arasında söylenir: $370^\\circ$ yerine $10^\\circ$ denir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $-\\theta$: kosinüs aynı kalır; sinüs ve tanjant işaret değiştirir.\n- $180^\\circ$, $360^\\circ$ ile ad değişmez; $90^\\circ$, $270^\\circ$ ile ad değişir. İşaret bölgeden gelir.\n- Büyük açıyı önce esas ölçüye indir.\n\nKarıştırma: $\\sin(180^\\circ - x) = \\sin x$, ama $\\cos(180^\\circ - x) = -\\cos x$.',
    },
  ],
  gens: [
    // exact value of a wide, negative or large angle
    (r, lv) => {
      const WIDE = [120, 135, 150, 210, 225, 240, 300, 315, 330];
      let f: Fn = r.pick(['sin', 'cos'] as Fn[]);
      let d = r.pick(WIDE);
      let shown = $(deg(d));
      const sol: string[] = [];
      if (lv === 2) {
        f = r.pick(['sin', 'cos', 'tan', 'cot'] as Fn[]);
        if (r.bool()) {
          d = -r.pick(WIDE.concat([30, 45, 60]));
          shown = $(deg(d));
          sol.push(`$${deg(d)} + 360^\\circ = ${deg(norm(d))}$`);
        }
      } else if (lv === 3) {
        f = r.pick(['sin', 'cos', 'tan'] as Fn[]);
        if (r.bool()) {
          const k = r.int(1, 4);
          d = d + 360 * k;
          shown = $(deg(d));
          sol.push(`$${deg(d)} - ${k} \\cdot 360^\\circ = ${deg(norm(d))}$`);
        } else {
          const q = r.pick([3, 4, 6]);
          let p = 0;
          do p = r.int(-12, 12) * (r.bool() ? 1 : -1);
          while (gcd(p, q) !== 1 || Math.abs(p) <= q || (2 * q) % Math.abs(p) === 0);
          d = (180 * p) / q;
          shown = $(piTex(p, q));
          sol.push(`$${piTex(p, q)} = ${deg(d)}$; esas ölçü $${deg(norm(d))}$`);
        }
      }
      if (d < 0) shown = `$\\left(${shown.slice(1, -1)}\\right)$`;
      const right = exact(f, d) as string;
      const a = norm(d);
      sol.push(reduceLine(a));
      const s = Math.sign(val(f, d));
      sol.push(`Bu bölgede $${fnTex(f)}$ ${s > 0 ? 'pozitif' : 'negatif'}: $${fnTex(f)} ${shown.slice(1, -1)} = ${right}$`);
      const cof = exact(COF[f], d) as string;
      return mcq({
        text: `$${fnTex(f)} ${shown.slice(1, -1)}$ kaçtır?`,
        right: $(right),
        wrong: others($(right), [neg(right), cof, neg(cof), ...r.shuffle(SPECIAL)].map($)),
        sol,
      });
    },
    // reduce an expression with π/2, π, 3π/2, 2π
    (r, lv) => {
      const terms = (n: number): Term[] => {
        const out: Term[] = [];
        while (out.length < n) {
          const k = r.int(0, 4);
          const e = k === 0 || k === 4 ? -1 : r.bool() ? 1 : -1;
          out.push({ f: r.pick(['sin', 'cos', 'tan', 'cot'] as Fn[]), k, e });
        }
        return out;
      };
      for (;;) {
        const n = lv === 1 ? 1 : lv === 2 ? 2 : 3;
        const ts = terms(n);
        const quot = lv === 2 && r.bool();
        // exponent of each term: +1 in the numerator, -1 in the denominator
        const pw = ts.map((_, i) => (lv === 3 && i === 2) || (quot && i === 1) ? -1 : 1);
        let sign = 1;
        let es = 0;
        let ec = 0;
        let ns = 0;
        let nc = 0;
        ts.forEach((t, i) => {
          const red = reduce(t);
          sign *= red.s;
          es += pw[i] * EXP[red.g][0];
          ec += pw[i] * EXP[red.g][1];
          ns += pw[i] * EXP[t.f][0];
          nc += pw[i] * EXP[t.f][1];
        });
        const right = signedName(sign, `${es},${ec}`);
        if (!right) continue;
        const tt = (t: Term) => `${fnTex(t.f)}\\left(${ARG(t.k, t.e)}\\right)`;
        const expr = lv === 1 ? tt(ts[0]) : lv === 2 ? (quot ? `\\frac{${tt(ts[0])}}{${tt(ts[1])}}` : `${tt(ts[0])} \\cdot ${tt(ts[1])}`) : `\\frac{${tt(ts[0])} \\cdot ${tt(ts[1])}}{${tt(ts[2])}}`;
        const noSwap = signedName(sign, `${ns},${nc}`);
        const pool = Object.values(NICE).flatMap((x) => [x, `-${x}`]);
        return mcq({
          text: `$${expr}$ ifadesinin en sade biçimi hangisidir?`,
          right: $(right),
          wrong: others($(right), [neg(right), noSwap, noSwap ? neg(noSwap) : null, ...r.shuffle(pool)].map((x) => (x === null ? null : $(x)))),
          sol: [
            ...ts.map((t) => {
              const red = reduce(t);
              return `$${tt(t)} = ${red.s < 0 ? '-' : ''}${fnTex(red.g)} x$`;
            }),
            `Sonuç: $${right}$`,
          ],
        });
      }
    },
    // order three values
    (r, lv) => {
      for (;;) {
        const fs: Fn[] = lv === 1 ? ['sin', 'sin', 'sin'] : lv === 2 ? r.shuffle(['sin', 'cos', r.pick(['sin', 'cos'] as Fn[])]) : r.shuffle(['sin', 'cos', 'tan']);
        const ds = fs.map(() => r.int(1, 35) * 10).map((d) => (lv === 3 && r.bool(0.4) ? d + 360 : d));
        const vs = fs.map((f, i) => val(f, ds[i]));
        if (vs.some((v) => !Number.isFinite(v) || Math.abs(v) < 0.08 || Math.abs(v) > 4)) continue;
        const sorted = [...vs].sort((a, b) => a - b);
        if (sorted[1] - sorted[0] < 0.1 || sorted[2] - sorted[1] < 0.1) continue;
        if (ds.some((d) => norm(d) % 90 === 0)) continue;
        const names = ['a', 'b', 'c'];
        const order = [0, 1, 2].sort((i, j) => vs[i] - vs[j]);
        const right = $(order.map((i) => names[i]).join(' < '));
        const perms = [
          [0, 1, 2],
          [0, 2, 1],
          [1, 0, 2],
          [1, 2, 0],
          [2, 0, 1],
          [2, 1, 0],
        ].map((p) => $(p.map((i) => names[i]).join(' < ')));
        return mcq({
          text: `$a = ${fnTex(fs[0])} ${deg(ds[0])}$, $b = ${fnTex(fs[1])} ${deg(ds[1])}$ ve $c = ${fnTex(fs[2])} ${deg(ds[2])}$ için doğru sıralama hangisidir?`,
          right,
          wrong: others(right, r.shuffle(perms)),
          sol: [
            ...[0, 1, 2].map((i) => `$${names[i]} = ${vs[i] < 0 ? '-' : ''}${fnTex(fs[i])} ${deg(refA(ds[i]))} \\approx ${tex(Math.round(vs[i] * 100) / 100)}$`),
            'Önce işaretlere bak. Dar açıda açı büyüdükçe $\\sin$ ve $\\tan$ artar, $\\cos$ azalır; negatiflerde mutlak değeri büyük olan daha küçüktür.',
            `Sıralama: ${right}`,
          ],
        });
      }
    },
  ],
};

// ---------------------------------------------------------------- Trigonometrik grafikler ve periyot
/** b·x in LaTeX for b = p/q: 3x, -2x, \frac{x}{2}, \frac{3x}{2} */
const bx = (p: number, q: number): string => {
  const f = simp(p, q);
  const a = Math.abs(f.n);
  const s = f.n < 0 ? '-' : '';
  if (f.d === 1) return `${s}${a === 1 ? '' : a}x`;
  return `${s}\\frac{${a === 1 ? '' : a}x}{${f.d}}`;
};
/** a·f(...) + d with a sign-aware coefficient */
const wave = (a: number, f: string, arg: string, d: number): string => `${a === 1 ? '' : a === -1 ? '-' : a}\\${f}${arg}${d > 0 ? ` + ${d}` : d < 0 ? ` - ${-d}` : ''}`;

const grafik: Lesson = {
  id: 'ayt-trig-grafik',
  goal: 'sin, cos ve tan grafiklerini tanıyabilir; a · sin(bx + c) + d biçimindeki bir fonksiyonun periyodunu, en büyük ve en küçük değerini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Birim çemberde $P$ noktası dönerken yüksekliği, yani $\\sin x$, artar, azalır, sonra yine artar. Bir tur bitince her şey baştan başlar.\n\nBu yüksekliği açıya göre çizersek bir **dalga** elde ederiz. Ses ve gelgit de böyle dalgalardır.',
      viz: {
        t: 'plot',
        x: [0, 6.6],
        y: [-1.6, 1.6],
        fns: [{ f: Math.sin, label: 'y = sin x', tone: 'acc' }],
        pts: [
          { x: Math.PI / 2, y: 1, label: '(π/2, 1)' },
          { x: (3 * Math.PI) / 2, y: -1, label: '(3π/2, −1)' },
          { x: 2 * Math.PI, y: 0, label: '2π', tone: 'info' },
        ],
      },
    },
    {
      k: 'explain',
      text: '$y = \\sin x$ grafiği $0$ noktasında $0$, $\\frac{\\pi}{2}$ noktasında $1$, $\\pi$ noktasında $0$, $\\frac{3\\pi}{2}$ noktasında $-1$ olur. $2\\pi$ sonrasında aynı biçim tekrar eder.\n\nHer $x$ için $f(x + T) = f(x)$ olan en küçük pozitif $T$ sayısına **esas periyot** denir. $\\sin x$ için $T = 2\\pi$.',
      viz: {
        t: 'plot',
        x: [-1, 13],
        y: [-1.6, 1.8],
        fns: [{ f: Math.sin, tone: 'acc' }],
        segs: [{ a: [Math.PI / 2, 1.35], b: [(5 * Math.PI) / 2, 1.35], label: 'T = 2π', tone: 'ok' }],
        vlines: [Math.PI / 2, (5 * Math.PI) / 2],
      },
      rule: 'Esas periyot: her $x$ için $f(x + T) = f(x)$ olan en küçük pozitif $T$. $\\sin x$ ve $\\cos x$ için $T = 2\\pi$.',
    },
    {
      k: 'explain',
      text: '$y = \\cos x$ grafiği aynı dalgadır, yalnız $\\frac{\\pi}{2}$ kadar sola kaymıştır: $\\cos x = \\sin\\left(x + \\frac{\\pi}{2}\\right)$. $x = 0$ için en büyük değeri $1$ alır.\n\nİki fonksiyonun da en büyük değeri $1$, en küçük değeri $-1$; görüntü kümesi $[-1, 1]$.',
      viz: {
        t: 'plot',
        x: [-1, 7],
        y: [-1.6, 1.6],
        fns: [
          { f: Math.sin, label: 'y = sin x', tone: 'acc', dash: true },
          { f: Math.cos, label: 'y = cos x', tone: 'info' },
        ],
      },
    },
    {
      k: 'quiz',
      text: '$y = \\cos x$ fonksiyonu $[0, 2\\pi]$ aralığında en küçük değerini hangi $x$ için alır?',
      options: ['$0$', '$\\frac{\\pi}{2}$', '$\\pi$', '$\\frac{3\\pi}{2}$', '$2\\pi$'],
      answer: 2,
      why: 'Birim çemberde $x$ koordinatı en küçük ($-1$) değerini $180^\\circ$, yani $\\pi$ açısında alır. $\\frac{3\\pi}{2}$ sinüsün en küçük olduğu yerdir.',
    },
    {
      k: 'explain',
      text: '$y = \\tan x$ grafiği dalga değildir. $\\cos x = 0$ olan $x = \\frac{\\pi}{2} + k\\pi$ noktalarında ($k$ tam sayı) tanımsızdır; grafik bu dikey doğrulara yaklaşır ama değmez.\n\n$\\pi$ kadar ilerleyince aynı biçim tekrar eder: $\\tan x$ ve $\\cot x$ için esas periyot $\\pi$.',
      viz: {
        t: 'plot',
        x: [-4.8, 4.8],
        y: [-4, 4],
        fns: [{ f: Math.tan, label: 'y = tan x', tone: 'vio' }],
        vlines: [-Math.PI * 1.5, -Math.PI / 2, Math.PI / 2, Math.PI * 1.5],
      },
      rule: '$\\tan x$ ve $\\cot x$ için esas periyot $\\pi$. $\\tan x$, $x = \\frac{\\pi}{2} + k\\pi$ noktalarında tanımsızdır.',
    },
    {
      k: 'explain',
      text: '$y = \\sin(bx)$ grafiğinde $b$ dalgayı sıkıştırır. $bx$ ifadesi $0$ değerinden $2\\pi$ değerine gidince bir tur biter. Bunun için $x$ değerinin $\\frac{2\\pi}{|b|}$ kadar ilerlemesi yeter.\n\nSürgüyle $b$ değerini değiştir ve bir dalganın boyunu izle.',
      viz: {
        t: 'dyn',
        param: { label: 'b', min: 0.5, max: 4, step: 0.5, value: 2 },
        view: (b) => ({
          t: 'plot',
          x: [0, 12.6],
          y: [-1.6, 1.8],
          fns: [{ f: (x) => Math.sin(b * x), tone: 'acc' }],
          segs: [{ a: [0, 1.35], b: [(2 * Math.PI) / b, 1.35], label: 'T', tone: 'ok' }],
        }),
        caption: (b) => `$y = \\sin(${tex(b)}x)$: $T = \\frac{2\\pi}{${tex(b)}} = ${piTex(4, 2 * b)}$`,
      },
      rule: '$a\\sin(bx + c) + d$ ve $a\\cos(bx + c) + d$ için $T = \\frac{2\\pi}{|b|}$; $\\tan$ ve $\\cot$ için $T = \\frac{\\pi}{|b|}$.',
    },
    {
      k: 'quiz',
      text: '$f(x) = 3\\sin(4x) - 1$ fonksiyonunun esas periyodu kaçtır?',
      options: ['$\\frac{\\pi}{4}$', '$\\frac{\\pi}{2}$', '$8\\pi$', '$2\\pi$', '$\\frac{2\\pi}{3}$'],
      answer: 1,
      why: '$T = \\frac{2\\pi}{4} = \\frac{\\pi}{2}$. $3$ ve $-1$ periyodu değiştirmez. $\\frac{\\pi}{4}$, tanjant formülüyle bulunur; $8\\pi$ ise $2\\pi$ ile $4$ çarpılınca çıkar.',
    },
    {
      k: 'explain',
      text: '$y = a\\sin(bx + c) + d$ grafiğinde $a$ dalgayı dikey uzatır, $d$ yukarı kaydırır. Sinüs $-1$ ile $1$ arasında olduğu için:\n\n$$d - |a| \\le y \\le d + |a|$$\n\n$|a|$ sayısına **genlik** denir. $c$ dalgayı yalnız yana kaydırır; periyodu ve değer aralığını değiştirmez.',
      viz: {
        t: 'plot',
        x: [0, 6.6],
        y: [-2, 4],
        fns: [
          { f: (x) => 2 * Math.sin(x) + 1, label: 'y = 2 sin x + 1', tone: 'acc' },
          { f: Math.sin, label: 'y = sin x', tone: 'dim', dash: true },
        ],
        hlines: [3, -1],
      },
      rule: '$y = a\\sin(bx + c) + d$ için en büyük değer $d + |a|$, en küçük değer $d - |a|$ olur. Kosinüs için de aynıdır.',
    },
    {
      k: 'example',
      text: '$f(x) = 2\\cos(3x - \\pi) + 1$ fonksiyonunun periyodunu, en büyük ve en küçük değerini bul.',
      lines: ['$b = 3$: $T = \\frac{2\\pi}{3}$', 'Kosinüsün değerleri: $-1 \\le \\cos(3x - \\pi) \\le 1$', '$2$ ile çarp: $-2 \\le 2\\cos(3x - \\pi) \\le 2$', '$1$ ekle: $-1 \\le f(x) \\le 3$', 'En büyük değer $3$, en küçük değer $-1$; görüntü kümesi $[-1, 3]$.'],
    },
    {
      k: 'input',
      text: '$f(x) = 5 - 3\\sin(2x)$ fonksiyonunun en büyük değeri kaçtır?',
      answer: 8,
      hints: ['$\\sin(2x)$ en küçük $-1$ olur.', '$-3$ ile çarpınca eşitsizlik yön değiştirir.'],
      solution: '$-1 \\le \\sin 2x \\le 1$ ise $-3 \\le -3\\sin 2x \\le 3$. $5$ ekle: $2 \\le f(x) \\le 8$. En büyük değer $8$; $\\sin 2x = -1$ olduğunda.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1822',
      who: 'Joseph Fourier',
      text: 'Fourier ısının yayılmasını incelerken şunu gösterdi: tekrar eden her dalga, sinüs ve kosinüs dalgalarının toplamı olarak yazılabilir.\n\nFarklı periyot ve genlikteki sinüsler toplanınca kare, testere dişi gibi köşeli dalgalar bile elde edilir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Türkiye\'de prizdeki gerilim saniyede $50$ kez tekrar eden bir sinüs dalgasıdır: periyodu $\\frac{1}{50}$ saniye. Ses de dalgadır: tiz sesin periyodu kısa, kalın sesin uzundur.\n\nGelgitte deniz seviyesi yaklaşık $12{,}5$ saatlik periyotla alçalır ve yükselir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $\\sin x$ ve $\\cos x$: periyot $2\\pi$, değerler $[-1, 1]$. $\\tan x$ ve $\\cot x$: periyot $\\pi$.\n- $y = a\\sin(bx + c) + d$: $T = \\frac{2\\pi}{|b|}$, değerler $[d - |a|, d + |a|]$.\n- $a$ ve $d$ periyodu, $b$ ve $c$ değer aralığını değiştirmez.\n\nKarıştırma: $\\sin$ ve $\\cos$ için $\\frac{2\\pi}{|b|}$, $\\tan$ ve $\\cot$ için $\\frac{\\pi}{|b|}$.',
    },
  ],
  gens: [
    // period
    (r, lv) => {
      if (lv === 3) {
        if (r.bool()) {
          let m = 0;
          let n = 0;
          do {
            m = r.int(1, 6);
            n = r.int(1, 6);
          } while (m === n);
          const g = gcd(m, n);
          const right = $(piTex(2, g));
          return mcq({
            text: `$f(x) = \\sin(${m === 1 ? '' : m}x) + \\cos(${n === 1 ? '' : n}x)$ fonksiyonunun esas periyodu kaçtır?`,
            right,
            wrong: others(right, [piTex(2, Math.max(m, n)), piTex(2, m * n), piTex(2, m + n), piTex(1, g), piTex(2, Math.min(m, n)), piTex(4, g), piTex(3, g), piTex(1, m * n)].map($)),
            sol: [`$\\sin(${m}x)$ periyodu $${piTex(2, m)}$, $\\cos(${n}x)$ periyodu $${piTex(2, n)}$.`, 'Toplamın periyodu, iki periyodun ikisinin de tam katı olan en küçük sayıdır (EKOK).', `$${piTex(2, m)}$ ile $${piTex(2, n)}$ sayılarının EKOK değeri: $${piTex(2, g)}$`],
          });
        }
        const b = r.int(2, 6);
        const f = r.pick(['sin', 'cos']);
        const right = $(piTex(1, b));
        return mcq({
          text: `$f(x) = \\${f}^2(${b}x)$ fonksiyonunun esas periyodu kaçtır?`,
          right,
          wrong: others(right, [piTex(2, b), piTex(1, 2 * b), piTex(4, b), piTex(2 * b), piTex(b)].map($)),
          sol: [`$\\${f}(${b}x)$ periyodu $${piTex(2, b)}$.`, `Kare alınınca negatif yarı dalgalar pozitife döner: grafik yarı sürede tekrar eder.`, `$T = \\frac{1}{2} \\cdot ${piTex(2, b)} = ${piTex(1, b)}$`],
        });
      }
      const f = lv === 1 ? r.pick(['sin', 'cos']) : r.pick(['sin', 'cos', 'tan', 'cot']);
      const [p, q] = lv === 1 ? [r.int(2, 6), 1] : r.pick([[1, 2], [1, 3], [3, 2], [2, 3], [-2, 1], [-3, 1], [4, 1], [5, 1], [-1, 2]] as F2[]);
      const a = r.nz(-4, 5);
      const d = r.int(-3, 3);
      const c = r.pick(['', ' + \\frac{\\pi}{3}', ' - \\frac{\\pi}{4}', ' + \\pi']);
      const two = f === 'sin' || f === 'cos';
      const right = $(piTex(two ? 2 * q : q, Math.abs(p)));
      return mcq({
        text: `$f(x) = ${wave(a, f, `\\left(${bx(p, q)}${c}\\right)`, d)}$ fonksiyonunun esas periyodu kaçtır?`,
        right,
        wrong: others(right, [piTex(two ? q : 2 * q, Math.abs(p)), piTex(2 * Math.abs(p), q), piTex(2 * q, Math.abs(p) * Math.abs(a)), piTex(Math.abs(p) * q), piTex(two ? 4 * q : 3 * q, Math.abs(p)), piTex(2 * q, 3 * Math.abs(p))].map($)),
        sol: [`$b = ${fr(p, q)}$; ${two ? '$\\sin$ ve $\\cos$ için $T = \\frac{2\\pi}{|b|}$' : '$\\tan$ ve $\\cot$ için $T = \\frac{\\pi}{|b|}$'}`, `$T = ${two ? '2\\pi' : '\\pi'} \\div ${fr(Math.abs(p), q)} = ${right.slice(1, -1)}$`, '$a$, $c$ ve $d$ periyodu değiştirmez.'],
      });
    },
    // largest and smallest values
    (r, lv) => {
      const f = r.pick(['sin', 'cos']);
      const b = r.int(1, 4);
      const arg = `\\left(${bx(b, 1)}${r.pick(['', ' + \\frac{\\pi}{6}', ' - \\pi'])}\\right)`;
      if (lv === 3) {
        const a = r.nz(-6, 6);
        const d = r.int(-4, 6);
        const lo = Math.min(d, d + a);
        const hi = Math.max(d, d + a);
        return numQ({
          text: `$f(x) = ${wave(a, `${f}^2`, ` x`, d)}$ fonksiyonunun en büyük ve en küçük değerlerinin toplamı kaçtır?`,
          ans: lo + hi,
          positive: false,
          wrong: [2 * d, 2 * d + 2 * a, a, d + a, 2 * d - a],
          sol: [`$0 \\le \\${f}^2 x \\le 1$ (kare negatif olamaz).`, `$${a}$ ile çarp ve $${d}$ ekle: değerler $${d}$ ile $${d + a}$ arasında.`, `En büyük $${hi}$, en küçük $${lo}$; toplam $${lo + hi}$`],
        });
      }
      const a = r.nz(-6, 6);
      const d = r.int(-5, 8);
      if (lv === 2) {
        const A = Math.abs(a);
        return numQ({
          text: `$f(x) = ${wave(a, f, arg, d)}$ fonksiyonunun görüntü kümesinde kaç tam sayı vardır?`,
          ans: 2 * A + 1,
          wrong: [2 * A, 2 * A - 1, A + 1, 2 * A + 2, 2 * A * b + 1],
          sol: [`Değerler $${d} - ${A}$ ile $${d} + ${A}$ arasında: $[${d - A}, ${d + A}]$`, `Uçlar dahil tam sayılar: $${d + A} - (${d - A}) + 1 = ${2 * A + 1}$`],
        });
      }
      const max = r.bool();
      const ans = max ? d + Math.abs(a) : d - Math.abs(a);
      return numQ({
        text: `$f(x) = ${wave(a, f, arg, d)}$ fonksiyonunun en ${max ? 'büyük' : 'küçük'} değeri kaçtır?`,
        ans,
        positive: false,
        wrong: [max ? d - Math.abs(a) : d + Math.abs(a), max ? d + a : d - a, Math.abs(a), d + (max ? 1 : -1) * Math.abs(a) * b, d],
        sol: [`$-1 \\le \\${f}${arg} \\le 1$`, `$${a}$ ile çarp${a < 0 ? ' (negatif: yön değişir)' : ''}: $-${Math.abs(a)} \\le ${a === 1 ? '' : a === -1 ? '-' : a}\\${f}${arg} \\le ${Math.abs(a)}$`, d === 0 ? `Sabit terim yok: $${-Math.abs(a)} \\le f(x) \\le ${Math.abs(a)}$` : `$${d}$ ekle: $${d - Math.abs(a)} \\le f(x) \\le ${d + Math.abs(a)}$`, `En ${max ? 'büyük' : 'küçük'} değer $${ans}$`],
      });
    },
    // read the function from its graph
    (r, lv) => {
      const f = r.pick(['sin', 'cos']);
      const A = lv === 3 ? r.nz(-3, 3) : r.int(1, 3);
      const [p, q] = lv === 1 ? [1, 1] : r.pick([[2, 1], [1, 2], [3, 1]] as F2[]);
      const D = lv === 3 ? r.nz(-2, 2) : 0;
      const B = p / q;
      const T = (2 * Math.PI) / B;
      const g = (x: number) => A * (f === 'sin' ? Math.sin(B * x) : Math.cos(B * x)) + D;
      // first maximum and minimum of y
      const peak = f === 'sin' ? (A > 0 ? [1, 3] : [3, 1]) : A > 0 ? [0, 2] : [2, 0];
      const xMax: F2 = [peak[0] * q, 2 * p];
      const xMin: F2 = [peak[1] * q, 2 * p];
      const yMax = Math.abs(A) + D;
      const yMin = D - Math.abs(A);
      const opt = (a: number, ff: string, pp: number, qq: number, d: number) => $(wave(a, ff, ` ${bx(pp, qq)}`, d));
      const right = opt(A, f, p, q, D);
      const other = f === 'sin' ? 'cos' : 'sin';
      return mcq({
        text: 'Grafiği şekilde verilen fonksiyon aşağıdakilerden hangisidir?',
        viz: {
          t: 'plot',
          x: [0, 2 * T],
          y: [yMin - 1, yMax + 1],
          fns: [{ f: g, tone: 'acc' }],
          pts: [
            { x: (Math.PI * xMax[0]) / xMax[1], y: yMax, label: `(${piPlain(xMax[0], xMax[1])}, ${yMax < 0 ? '−' : ''}${Math.abs(yMax)})` },
            { x: (Math.PI * xMin[0]) / xMin[1], y: yMin, label: `(${piPlain(xMin[0], xMin[1])}, ${yMin < 0 ? '−' : ''}${Math.abs(yMin)})`, tone: 'info' },
          ],
        },
        right,
        wrong: others(right, [opt(A, other, p, q, D), opt(-A, f, p, q, D), opt(A, f, q, p, D), opt(A, f, p, q, -D), opt(A === 1 ? 2 : 1, f, p, q, D), opt(A, f, 2 * p, q, D), opt(-A, other, p, q, D)]),
        sol: [`En büyük değer $${yMax}$, en küçük değer $${yMin}$: genlik $${Math.abs(A)}$, orta çizgi $y = ${D}$.`, `En büyükten en küçüğe yarım periyot geçer: $T = ${piTex(2 * q, p)}$, yani $b = ${fr(p, q)}$.`, `$x = 0$ için $y = ${tex(Math.round(g(0) * 100) / 100)}$; ${f === 'sin' ? 'grafik orta çizgiden başlıyor: sinüs' : 'grafik tepeden ya da dipten başlıyor: kosinüs'}.`, `Fonksiyon: ${right}`],
      });
    },
  ],
};

export default [aciOlcu, dikUcgen, birimCember, ozdeslik, indirgeme, grafik] satisfies Lesson[];
