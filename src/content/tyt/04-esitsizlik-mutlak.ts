// TYT · Eşitsizlik ve mutlak değer
import type { Lesson } from '../types';
import { mcq, numQ } from '../../core/q';
import { fr, tex, tr } from '../../core/num';

// ---------------------------------------------------------------- helpers
const range = (a: number, b: number): number[] => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const sum = (xs: number[]): number => xs.reduce((s, x) => s + x, 0);
/** the whole numbers in [-200, 200] that make f true */
const intsWhere = (f: (x: number) => boolean): number[] => range(-200, 200).filter(f);
/** the first n options that are different from each other and from the right one */
function uniq(right: string, cands: string[], n = 4): string[] {
  const seen = new Set<string>([right]);
  const out: string[] = [];
  for (const c of cands) {
    if (out.length >= n) break;
    if (seen.has(c)) continue;
    seen.add(c);
    out.push(c);
  }
  return out;
}
/** an interval in LaTeX: null is an endless end. iv('-2', '5', true, false) = (-2, 5] */
function iv(a: string | number | null, b: string | number | null, openA: boolean, openB: boolean): string {
  const s = (x: string | number) => (typeof x === 'number' ? tex(x) : x);
  const L = a === null ? '(-\\infty' : `${openA ? '(' : '['}${s(a)}`;
  const R = b === null ? '\\infty)' : `${s(b)}${openB ? ')' : ']'}`;
  return `${L}, ${R}`;
}
/** a linear expression in LaTeX: lin([[2, 'x'], [-1, 'y']], 3) = '2x - y + 3' */
function lin(terms: [number, string][], c = 0): string {
  let out = '';
  for (const [k, v] of terms) {
    if (k === 0) continue;
    const body = (Math.abs(k) === 1 ? '' : tex(Math.abs(k))) + v;
    out += out ? ` ${k < 0 ? '-' : '+'} ${body}` : `${k < 0 ? '-' : ''}${body}`;
  }
  if (c !== 0) out += out ? ` ${c < 0 ? '-' : '+'} ${tex(Math.abs(c))}` : tex(c);
  return out || '0';
}
/** a number in brackets when it is negative: (-3) */
const par = (x: number) => (x < 0 ? `(${tex(x)})` : tex(x));
/** "remove q from every part": İki taraftan 3 çıkar / İki tarafa 3 ekle */
const drop = (q: number, parts: 'İki taraf' | 'Üç parça') => (q > 0 ? `${parts}${parts === 'İki taraf' ? 'tan' : 'dan'} $${tex(q)}$ çıkar` : `${parts}${parts === 'İki taraf' ? 'a' : 'ya'} $${tex(-q)}$ ekle`);
/** the last spoken word of a whole number in Turkish: 40 → kırk, 300 → yüz */
function lastWord(x: number): string {
  const n = Math.abs(Math.round(x));
  const ones = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const tens = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  if (n === 0) return 'sıfır';
  if (n % 10) return ones[n % 10];
  if (n % 100) return tens[(n % 100) / 10];
  if (n % 1000) return 'yüz';
  return 'bin';
}
/** a Turkish case ending after a number, with the apostrophe: ek(10, 'e') = "'a", ek(6, 'den') = "'dan" */
function ek(x: number, t: 'e' | 'den'): string {
  const w = lastWord(x);
  const vowels = [...w].filter((c) => 'aıoueiöü'.includes(c));
  const back = 'aıou'.includes(vowels[vowels.length - 1]);
  const endV = 'aıoueiöü'.includes(w[w.length - 1]);
  const hard = 'çfhkpsşt'.includes(w[w.length - 1]);
  const two = back ? 'a' : 'e';
  if (t === 'e') return `'${endV ? 'y' : ''}${two}`;
  return `'${hard ? 't' : 'd'}${two}n`;
}

// ---------------------------------------------------------------- Aralıklar
const aralik: Lesson = {
  id: 'tyt-aralik',
  goal: 'Aralıkları yazıp sayı doğrusunda gösterebilir, birinci dereceden ve birleşik eşitsizlikleri çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Otoyolda hız en az $40$, en çok $120$ km/sa olmalı. $40$ ile $120$ arasında sonsuz sayıda hız var: $50$, $87{,}5$, $119{,}9$...\n\nBunları tek tek yazamazsın. Bir sayı kümesini yalnız iki **uç** ile anlatmanın yolu gerekir.`,
      viz: { t: 'numline', min: 0, max: 140, step: 10, labelEvery: 2, ranges: [{ from: 40, to: 120 }], marks: [{ x: 40, label: '40' }, { x: 120, label: '120' }] },
    },
    {
      k: 'explain',
      text: `$<$ "küçüktür", $\\le$ "küçük veya eşittir" diye okunur. $x > 2$: $2$'den büyük her gerçek sayı. Bu bir **eşitsizlik**tir.\n\nSayı doğrusunda uç dahil değilse **boş daire**, dahilse **dolu daire** çizilir. $2$ kümede yok, $2{,}001$ var.`,
      viz: { t: 'numline', min: -2, max: 7, ranges: [{ from: 2, openFrom: true }] },
      rule: `$<$, $>$: uç dahil değil (boş daire). $\\le$, $\\ge$: uç dahil (dolu daire).`,
    },
    {
      k: 'explain',
      text: `Kısa yazım: **aralık**. Köşeli parantez $[\\;]$ ucu içine alır, normal parantez $(\\;)$ almaz.`,
      viz: {
        t: 'table',
        head: ['Eşitsizlik', 'Aralık', 'Adı'],
        rows: [
          ['$a \\le x \\le b$', '$[a, b]$', 'kapalı'],
          ['$a < x < b$', '$(a, b)$', 'açık'],
          ['$a \\le x < b$', '$[a, b)$', 'yarı açık'],
          ['$a < x \\le b$', '$(a, b]$', 'yarı açık'],
        ],
      },
      rule: `$[a, b]$: $a \\le x \\le b$. $(a, b)$: $a < x < b$. Köşeli parantez ucu içine alır.`,
    },
    {
      k: 'quiz',
      text: `$-2 < x \\le 5$ eşitsizliğinin aralık gösterimi hangisidir?`,
      options: ['$[-2, 5)$', '$(-2, 5]$', '$[-2, 5]$', '$(-2, 5)$', '$(2, 5]$'],
      answer: 1,
      why: `$-2$ dahil değil: normal parantez. $5$ dahil ($\\le$): köşeli parantez. Yanıt $(-2, 5]$. $[-2, 5)$ uçları ters çevirir.`,
    },
    {
      k: 'explain',
      text: `$x \\ge a$ gibi bir eşitsizliğin sağ ucu yoktur. Bunu $\\infty$ ("sonsuz") ile yazarız: $[a, \\infty)$.\n\n$\\infty$ bir sayı değildir; ona ulaşılmaz. Bu yüzden yanında **hep normal parantez** olur.`,
      viz: {
        t: 'dyn',
        param: { label: '$a$', min: -4, max: 4, value: 1 },
        view: (a) => ({ t: 'numline', min: -6, max: 6, ranges: [{ from: a }], marks: [{ x: a, label: `${a}`, tone: 'acc' }] }),
        caption: (a) => `$x \\ge ${a}$ demek $${iv(a, null, false, true)}$ demektir.`,
        play: true,
      },
      rule: `$x \\ge a \\Rightarrow [a, \\infty)$, $x < a \\Rightarrow (-\\infty, a)$. $\\infty$ yanında hep normal parantez.`,
    },
    {
      k: 'explain',
      text: `Eşitsizlik denklem gibi çözülür. İki tarafa aynı sayıyı eklersen ya da iki tarafı aynı **pozitif** sayıya bölersen yön değişmez.\n\nNeden? Sayı doğrusunda iki sayıyı birlikte kaydırır ya da birlikte küçültürsün; hangisinin solda olduğu değişmez.`,
      viz: {
        t: 'dyn',
        param: { label: 'eklenen $c$', min: -3, max: 3, value: 2 },
        view: (c) => ({
          t: 'numline',
          min: -4,
          max: 9,
          marks: [{ x: 0, label: 'a', tone: 'dim' }, { x: 5, label: 'b', tone: 'dim' }, { x: c, label: c ? 'a + c' : 'a', tone: 'info' }, { x: 5 + c, label: c ? 'b + c' : 'b', tone: 'warn' }],
          jumps: c ? [{ from: 0, to: c, tone: 'info' }, { from: 5, to: 5 + c, tone: 'warn' }] : [],
        }),
        caption: (c) => `$a = 0$, $b = 5$, $c = ${tex(c)}$: $${tex(c)} < ${tex(5 + c)}$. İki sayı birlikte kayar; $a$ hep solda.`,
        play: true,
      },
      rule: `Eşitsizliğin iki tarafına aynı sayı eklenir veya iki taraf aynı pozitif sayıya bölünürse yön değişmez.`,
    },
    {
      k: 'example',
      text: `$-3 < 2x + 1 \\le 9$ eşitsizliğini sağlayan kaç tam sayı vardır? Sürgüyle adımları izle.`,
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 1, max: 3, value: 1 },
        view: (s) => {
          const [a, b] = s === 1 ? [-3, 9] : s === 2 ? [-4, 8] : [-2, 4];
          const ints = s === 3 ? range(-1, 4).map((x) => ({ x, label: tr(x), tone: 'ok' as const })) : [];
          return { t: 'numline', min: -5, max: 10, ranges: [{ from: a, to: b, openFrom: true, tone: s === 3 ? 'acc' : 'info' }], marks: ints };
        },
        caption: (s) => (s === 1 ? '$2x + 1$ değerleri: $(-3, 9]$.' : s === 2 ? '$1$ çıkarınca $2x$ değerleri: $(-4, 8]$.' : '$2$\'ye bölünce $x$ değerleri: $(-2, 4]$. Yeşiller tam sayılar.'),
      },
      lines: [
        `Bu bir **birleşik eşitsizlik**: üç parçası var. İşlemi üç parçaya birden yap.`,
        `Üç parçadan $1$ çıkar: $-4 < 2x \\le 8$`,
        `Üç parçayı $2$'ye böl: $-2 < x \\le 4$`,
        `Aralık: $(-2, 4]$. $-2$ dahil değil, $4$ dahil.`,
        `Tam sayılar: $-1, 0, 1, 2, 3, 4$`,
        `Yanıt: $6$ tam sayı.`,
      ],
    },
    {
      k: 'input',
      text: `$1 \\le 3x - 2 < 13$ eşitsizliğini sağlayan kaç tam sayı vardır? Tahtada $3x - 2$'nin aralığı var.`,
      viz: { t: 'numline', min: -1, max: 15, labelEvery: 2, ranges: [{ from: 1, to: 13, openTo: true, tone: 'info' }] },
      answer: 4,
      hints: ['Üç parçaya da $2$ ekle.', 'Sonra üç parçayı $3$\'e böl: $1 \\le x < 5$. Hangi uç dahil?'],
      solution: `$3 \\le 3x < 15$, sonra $1 \\le x < 5$. Tam sayılar $1, 2, 3, 4$. Yanıt: $4$`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Tam sayı sayarken uçlara bak. $[2, 7]$ içinde $7 - 2 + 1 = 6$ tam sayı var. $(2, 7)$ içinde ise $7 - 2 - 1 = 4$.\n\nEn sık hata uçların farkını almaktır: $7 - 2 = 5$. Bu sayı yalnız yarı açık aralıkta doğrudur.`,
      viz: { t: 'numline', min: 0, max: 9, ranges: [{ from: 2, to: 7, openFrom: true, openTo: true }], marks: [3, 4, 5, 6].map((x) => ({ x, label: `${x}`, tone: 'ok' as const })) },
      rule: `Uçları tam sayı olan aralıkta: $[a, b]$ içinde $b - a + 1$, $(a, b)$ içinde $b - a - 1$ tam sayı vardır.`,
    },
    {
      k: 'quiz',
      text: `$[-4, 3)$ aralığında kaç tam sayı vardır?`,
      options: ['$6$', '$8$', '$7$', '$5$', '$-1$'],
      answer: 2,
      why: `$-4$ dahil, $3$ dahil değil: $-4, -3, -2, -1, 0, 1, 2$. Yanıt $7$. $8$, $3$'ü de sayar; $6$, iki ucu da atar; $-1$, uçları toplar.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1631',
      who: 'Thomas Harriot',
      text: `$<$ ve $>$ işaretleri ilk kez Harriot'un kitabında basıldı. Kitap, ölümünden sonra 1631'de yayımlandı.\n\nOndan önce "büyüktür" sözü yazıyla yazılırdı. İşaret, karşılaştırmayı bir bakışta okunur yaptı.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'numline', min: 0, max: 300, step: 25, labelEvery: 2, ranges: [{ from: 100, to: 250 }], marks: [{ x: 100, label: '100 TL' }, { x: 250, label: '250 TL' }] },
      text: `Alışveriş sitesinde fiyat süzgeci bir aralıktır: $[100, 250]$ TL.\n\nİlaç kutusunda "$15$–$25$ °C arasında saklayın" yazar. Ehliyet için yaş $x \\ge 18$ olmalıdır: $[18, \\infty)$.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $[a, b]$ uçları içerir, $(a, b)$ içermez. $\\infty$ yanında hep $($ veya $)$.\n- Eşitsizlikte aynı sayıyı eklemek, pozitif sayıya bölmek yönü değiştirmez.\n- Birleşik eşitsizlikte işlemi üç parçaya birden yap.\n\nKarıştırma: $(2, 7)$ içinde $5$ değil, $4$ tam sayı vardır.`,
    },
  ],
  gens: [
    // inequality → interval
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(-9, 4);
        const b = a + r.int(2, 9);
        const oa = r.bool();
        const ob = r.bool();
        const ineq = `${tex(a)} ${oa ? '<' : '\\le'} x ${ob ? '<' : '\\le'} ${tex(b)}`;
        const right = `$${iv(a, b, oa, ob)}$`;
        const cands = [
          [!oa, ob],
          [oa, !ob],
          [!oa, !ob],
        ].map(([x, y]) => `$${iv(a, b, x, y)}$`);
        return mcq({
          text: `$${ineq}$ eşitsizliğinin aralık gösterimi hangisidir?`,
          right,
          wrong: uniq(right, [...cands, `$${iv(a, null, oa, true)}$`, `$${iv(-b, -a, oa, ob)}$`]),
          sol: [`$${tex(a)}$ ${oa ? 'dahil değil: normal parantez' : 'dahil: köşeli parantez'}.`, `$${tex(b)}$ ${ob ? 'dahil değil: normal parantez' : 'dahil: köşeli parantez'}.`, `Yanıt: ${right}`],
        });
      }
      let t: number;
      let op: string;
      let text: string;
      let sol: string[];
      let wrongBound: string;
      if (lv === 2) {
        t = r.int(-9, 9);
        op = r.pick(['<', '\\le', '>', '\\ge']);
        text = `$x ${op} ${tex(t)}$ eşitsizliğinin aralık gösterimi hangisidir?`;
        sol = [];
        wrongBound = tex(-t);
      } else {
        const p = r.int(2, 6);
        t = r.int(-6, 8);
        const q = r.nz(-9, 9);
        const s = p * t + q;
        op = r.pick(['<', '\\le', '>', '\\ge']);
        text = `$${lin([[p, 'x']], q)} ${op} ${tex(s)}$ eşitsizliğinin çözüm kümesi hangisidir?`;
        sol = [`${drop(q, 'İki taraf')}: $${p}x ${op} ${tex(s - q)}$`, `İki tarafı pozitif $${p}$ sayısına böl; yön değişmez: $x ${op} ${tex(t)}$`];
        wrongBound = fr(s + q, p);
      }
      const lower = op === '>' || op === '\\ge';
      const open = op === '<' || op === '>';
      const make = (bound: string | number, low: boolean, o: boolean) => `$${low ? iv(bound, null, o, true) : iv(null, bound, true, o)}$`;
      const right = make(t, lower, open);
      return mcq({
        text,
        right,
        wrong: uniq(right, [make(t, !lower, open), make(t, lower, !open), make(t, !lower, !open), make(wrongBound, lower, open), `$${lower ? `[${tex(t)}, \\infty]` : `[-\\infty, ${tex(t)}]`}$`]),
        sol: [...sol, `$${tex(t)}$ ${open ? 'dahil değil' : 'dahil'}; öbür uç ${lower ? '$+\\infty$' : '$-\\infty$'}. $\\infty$ yanında normal parantez.`, `Yanıt: ${right}`],
      });
    },
    // how many whole numbers
    (r, lv) => {
      let text: string;
      let xs: number[];
      let sol: string[];
      let naive: number;
      if (lv === 1) {
        const a = r.int(-9, 5);
        const b = a + r.int(3, 10);
        const oa = r.bool();
        const ob = r.bool();
        xs = intsWhere((x) => (oa ? x > a : x >= a) && (ob ? x < b : x <= b));
        text = `$${iv(a, b, oa, ob)}$ aralığında kaç tam sayı vardır?`;
        sol = [`$${tex(a)}$ ${oa ? 'dahil değil' : 'dahil'}, $${tex(b)}$ ${ob ? 'dahil değil' : 'dahil'}.`];
        naive = b - a;
      } else if (lv === 2) {
        const k = r.nz(-8, 8);
        const a = r.int(-10, 5);
        const b = a + r.int(4, 12);
        xs = intsWhere((x) => a < x + k && x + k <= b);
        text = `$${tex(a)} < ${lin([[1, 'x']], k)} \\le ${tex(b)}$ eşitsizliğini sağlayan kaç tam sayı vardır?`;
        sol = [`${drop(k, 'Üç parça')}: $${tex(a - k)} < x \\le ${tex(b - k)}$`];
        naive = b - a + 1;
      } else {
        const p = r.int(2, 5);
        const q = r.nz(-9, 9);
        const a = r.int(-15, 5);
        const b = a + r.int(8, 25);
        const oa = r.bool();
        const ob = !oa || r.bool();
        xs = intsWhere((x) => (oa ? p * x + q > a : p * x + q >= a) && (ob ? p * x + q < b : p * x + q <= b));
        text = `$${tex(a)} ${oa ? '<' : '\\le'} ${lin([[p, 'x']], q)} ${ob ? '<' : '\\le'} ${tex(b)}$ eşitsizliğini sağlayan kaç tam sayı vardır?`;
        sol = [
          `${drop(q, 'Üç parça')}: $${tex(a - q)} ${oa ? '<' : '\\le'} ${p}x ${ob ? '<' : '\\le'} ${tex(b - q)}$`,
          `Üç parçayı $${p}$${ek(p, 'e')} böl: $${fr(a - q, p)} ${oa ? '<' : '\\le'} x ${ob ? '<' : '\\le'} ${fr(b - q, p)}$`,
        ];
        naive = b - a;
      }
      const n = xs.length;
      return numQ({
        text,
        ans: n,
        wrong: [naive, n + 1, n - 1, n + 2],
        sol: [...sol, `Tam sayılar: $${tex(xs[0])}$ ile $${tex(xs[n - 1])}$ arası, ikisi de dahil.`, `Sayısı: $${tex(xs[n - 1])} - ${par(xs[0])} + 1 = ${n}$`],
      });
    },
    // the largest / smallest whole solution
    (r, lv) => {
      if (lv === 1) {
        const a = r.nz(-9, 9);
        const b = r.int(-9, 15);
        const t = b - a;
        return numQ({
          text: `$${lin([[1, 'x']], a)} < ${tex(b)}$ eşitsizliğini sağlayan en büyük $x$ tam sayısı kaçtır?`,
          ans: t - 1,
          wrong: [t, b + a - 1, t + 1, t - 2],
          sol: [`${drop(a, 'İki taraf')}: $x < ${tex(t)}$`, `$${tex(t)}$ dahil değil. Ondan küçük en büyük tam sayı: $${tex(t - 1)}$`],
        });
      }
      if (lv === 2) {
        const p = r.int(2, 6);
        const q = r.int(1, 12);
        const s = r.int(-10, 20);
        const strict = r.bool();
        const bound = (s + q) / p;
        const ans = strict ? Math.floor(bound) + 1 : Math.ceil(bound);
        return numQ({
          text: `$${p}x - ${q} ${strict ? '>' : '\\ge'} ${tex(s)}$ eşitsizliğini sağlayan en küçük $x$ tam sayısı kaçtır?`,
          ans,
          wrong: [Math.floor(bound), Math.ceil((s - q) / p), ans + 1, ans - 1],
          sol: [`İki tarafa $${q}$ ekle: $${p}x ${strict ? '>' : '\\ge'} ${tex(s + q)}$`, `İki tarafı $${p}$${ek(p, 'e')} böl: $x ${strict ? '>' : '\\ge'} ${fr(s + q, p)}$`, `Bu koşulu sağlayan en küçük tam sayı: $${tex(ans)}$`],
        });
      }
      const [m, n] = r.pick([
        [2, 3],
        [2, 4],
        [3, 4],
        [2, 5],
        [3, 6],
        [4, 6],
        [2, 6],
      ]);
      const a = r.int(1, 6);
      const b = r.int(1, 6);
      const L = ((a + b) * m * n) / (n - m);
      const ans = Number.isInteger(L) ? L - 1 : Math.floor(L);
      return numQ({
        text: `$\\frac{x}{${m}} - ${a} < \\frac{x}{${n}} + ${b}$ eşitsizliğini sağlayan en büyük $x$ tam sayısı kaçtır?`,
        ans,
        wrong: [Math.ceil(L), Math.floor(((b - a) * m * n) / (n - m)), ans - 1, Math.floor(((a + b) * m * n) / (n + m))],
        sol: [
          `Paydaları atmak için iki tarafı pozitif $${m * n}$ ile çarp: $${n}x - ${a * m * n} < ${m}x + ${b * m * n}$`,
          `$x$'leri sola, sayıları sağa topla: $${n - m === 1 ? '' : n - m}x < ${(a + b) * m * n}$${n - m === 1 ? '' : `, yani $x < ${fr((a + b) * m * n, n - m)}$`}`,
          `${Number.isInteger(L) ? `$${tex(L)}$ dahil değil.` : `$${fr((a + b) * m * n, n - m)}$ tam sayı değil.`} En büyük tam sayı: $${tex(ans)}$`,
        ],
      });
    },
  ],
};

// ---------------------------------------------------------------- Eşitsizliklerin özellikleri
const ozellik: Lesson = {
  id: 'tyt-esitsizlik-ozellik',
  goal: 'Eşitsizliklerle güvenle işlem yapabilir, iki değişkenli ifadelerin alabileceği değerleri bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir kutu $2$ ile $3$ kg, öbürü $4$ ile $6$ kg arasında. İkisi birlikte kaç kg? Aralarındaki fark kaç kg?\n\nBu soruları eşitsizliklerle hesap yaparak çözersin. Ama her işlem eşitsizliği korumaz. Hangisinin güvenli olduğunu bilmen gerekir.`,
      viz: {
        t: 'plot',
        short: true,
        x: [0, 8],
        y: [0, 3],
        tick: 1,
        hideNums: ['y'],
        xLabel: 'kg',
        yLabel: '',
        segs: [{ a: [2, 2], b: [3, 2], tone: 'info' }, { a: [4, 1], b: [6, 1], tone: 'vio' }],
        pts: [{ x: 2, y: 2, tone: 'info' }, { x: 3, y: 2, tone: 'info' }, { x: 4, y: 1, tone: 'vio' }, { x: 6, y: 1, tone: 'vio' }],
        texts: [{ at: [0.9, 2], s: '1. kutu', tone: 'info' }, { at: [0.9, 1], s: '2. kutu', tone: 'vio' }],
      },
    },
    {
      k: 'explain',
      text: `İki tarafı pozitif bir sayıyla çarpmak sırayı korur. **Negatif** bir sayıyla çarpmak sırayı ters çevirir.\n\nNeden? $-1$ ile çarpmak sayı doğrusunu $0$'a göre aynalar. Sağdaki sola geçer: $1 < 3$ ama $-1 > -3$. Sürgüyü negatife çek.`,
      viz: {
        t: 'dyn',
        param: { label: 'çarpan $k$', min: -4, max: 4, value: 2 },
        view: (k) => ({ t: 'numline', min: -12, max: 12, labelEvery: 3, marks: [{ x: k, label: `${k}·1`, tone: 'info' }, { x: 3 * k, label: `${k}·3`, tone: 'warn' }] }),
        caption: (k) => (k > 0 ? `$1 < 3$ ise $${k} \\cdot 1 < ${k} \\cdot 3$: sıra aynı.` : k < 0 ? `$1 < 3$ ama $${k} \\cdot 1 > ${k} \\cdot 3$: sıra ters döndü.` : `$k = 0$ iken iki sonuç da $0$ olur.`),
        play: true,
      },
      rule: `Eşitsizliğin iki tarafı negatif bir sayıyla çarpılır veya bölünürse yön değişir: $<$ yerine $>$ gelir.`,
    },
    {
      k: 'quiz',
      text: `$-2x + 3 > 7$ eşitsizliğinin çözüm kümesi hangisidir?`,
      viz: { t: 'balance', left: '−2x + 3', right: '7', tilt: -1 },
      options: ['$x > -2$', '$x < -2$', '$x < 2$', '$x > 2$', '$x < -5$'],
      answer: 1,
      why: `İki taraftan $3$ çıkar: $-2x > 4$. Negatif $-2$'ye bölünce yön döner: $x < -2$. $x > -2$ yön değiştirmeyi unutur.`,
    },
    {
      k: 'explain',
      text: `$a < b$ ve $c < d$ ise **taraf tarafa toplanır**: $a + c < b + d$. İki küçüğün toplamı, iki büyüğün toplamından küçüktür.\n\nTaraf tarafa **çıkarma yapılmaz**: $1 < 5$ ve $0 < 4$ ama $1 - 0 < 5 - 4$ yanlıştır. Önce $-y$'nin aralığını bul, sonra topla.`,
      viz: {
        t: 'table',
        head: ['', 'Sol', 'Sağ', 'Doğru mu?'],
        rows: [
          ['$a < b$', '$1$', '$5$', ''],
          ['$c < d$', '$0$', '$4$', ''],
          ['Topla', '$1$', '$9$', { s: '$1 < 9$ evet', tone: 'ok' }],
          ['Çıkar', '$1$', '$1$', { s: '$1 < 1$ hayır', tone: 'err' }],
        ],
      },
      rule: `Eşitsizlikler taraf tarafa toplanır, çıkarılmaz. $x - y$ için önce $-y$'nin aralığını bulup toplarsın.`,
    },
    {
      k: 'example',
      text: `$2 < x < 5$ ve $-3 < y < 1$ ise $x - y$ hangi aralıktadır?`,
      viz: {
        t: 'plot',
        short: true,
        x: [-4, 9],
        y: [0, 4],
        tick: 1,
        hideNums: ['y'],
        yLabel: '',
        segs: [
          { a: [2, 3], b: [5, 3], tone: 'acc' },
          { a: [-1, 2], b: [3, 2], tone: 'info' },
          { a: [1, 1], b: [8, 1], tone: 'ok' },
        ],
        pts: [
          { x: 2, y: 3, open: true, tone: 'acc' }, { x: 5, y: 3, open: true, tone: 'acc' },
          { x: -1, y: 2, open: true, tone: 'info' }, { x: 3, y: 2, open: true, tone: 'info' },
          { x: 1, y: 1, open: true, tone: 'ok' }, { x: 8, y: 1, open: true, tone: 'ok' },
        ],
        texts: [{ at: [-3, 3], s: 'x', tone: 'acc' }, { at: [-3, 2], s: '−y', tone: 'info' }, { at: [-3, 1], s: 'x − y', tone: 'ok' }],
      },
      lines: [
        `$-y$'nin aralığı: $-1$ ile çarp, yön döner: $-1 < -y < 3$`,
        `Şimdi taraf tarafa topla: $2 + (-1) < x - y < 5 + 3$`,
        `Sonuç: $1 < x - y < 8$`,
        `Kontrol: $x = 4,9$ ve $y = -2,9$ için $x - y = 7,8$. Aralıkta.`,
        `Yanlış yol: $2 - (-3) = 5$ ve $5 - 1 = 4$ verir: $5 < x - y < 4$. Anlamsız.`,
      ],
    },
    {
      k: 'explain',
      text: `$a$ ve $b$ **aynı işaretli** ise $a < b$ iken $\\frac{1}{a} > \\frac{1}{b}$ olur. Örnek: $2 < 4$ ama $\\frac{1}{2} > \\frac{1}{4}$.\n\nNeden? İki tarafı pozitif $a \\cdot b$ sayısına böl: $\\frac{1}{b} < \\frac{1}{a}$. İşaretler farklıysa $a \\cdot b$ negatif olur; bu kural çalışmaz.`,
      viz: {
        t: 'dyn',
        param: { label: '$a$', min: 0.5, max: 4, step: 0.25, value: 2 },
        view: (a) => ({ t: 'numline', min: 0, max: 4, step: 0.25, labelEvery: 4, marks: a === 1 ? [{ x: 1, label: 'a = 1/a', tone: 'acc' }] : [{ x: 1, tone: 'dim' }, { x: a, label: 'a', tone: 'acc' }, { x: 1 / a, label: '1/a', tone: 'info' }] }),
        caption: (a) => `$a = ${tex(a)}$ iken $\\frac{1}{a} = ${fr(4, Math.round(4 * a))}$. $a$ büyüdükçe $\\frac{1}{a}$ küçülür.`,
        play: true,
      },
      rule: `$a$, $b$ aynı işaretli ve $a < b$ ise $\\frac{1}{a} > \\frac{1}{b}$.`,
    },
    {
      k: 'explain',
      text: `$-3 < x < 2$ ise $x^2$ nedir? Uçların karesini almak yetmez: $x = 0$ da aralıkta ve $0^2 = 0$.\n\nAralık $0$'ı içeriyorsa $x^2$ en küçük $0$ olur. En büyük değer, $0$'a en uzak uçtan gelir: $(-3)^2 = 9$. Sonuç: $0 \\le x^2 < 9$.`,
      viz: { t: 'plot', x: [-3.5, 2.5], y: [-1, 10], fns: [{ f: (x) => x * x, from: -3, to: 2, label: 'y = x²' }], pts: [{ x: -3, y: 9, open: true }, { x: 2, y: 4, open: true }, { x: 0, y: 0, label: '0', tone: 'ok' }], hlines: [9] },
      rule: `Aralık $0$'ı içeriyorsa $x^2$'nin en küçük değeri $0$'dır; en büyük değer $0$'a en uzak uçtan gelir.`,
    },
    {
      k: 'quiz',
      text: `$-4 < x < 3$ ise $x^2$ hangi aralıktadır?`,
      options: ['$9 < x^2 < 16$', '$0 < x^2 < 9$', '$-16 < x^2 < 9$', '$0 \\le x^2 < 16$', '$0 \\le x^2 < 9$'],
      answer: 3,
      why: `$x = 0$ aralıkta, bu yüzden $x^2$ en küçük $0$ olur ve $0$ dahildir. $0$'a en uzak uç $-4$: $(-4)^2 = 16$, dahil değil. Yanıt $0 \\le x^2 < 16$.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Çarpımda uçları eşleyip çarpma: $2 < x < 3$ ve $-4 < y < -1$ ise $x \\cdot y$ için $-8 < xy < -3$ yanlıştır.\n\nDört köşeyi çarp: $-8$, $-2$, $-12$, $-3$. En küçüğü ve en büyüğü al: $-12 < xy < -2$.`,
      viz: { t: 'table', head: ['', '$y \\to -4$', '$y \\to -1$'], rows: [['$x \\to 2$', '$-8$', '$-2$'], ['$x \\to 3$', '$-12$', '$-3$']] },
    },
    {
      k: 'input',
      text: `$x$ ve $y$ tam sayılardır. $-2 < x < 3$ ve $1 < y < 4$ olduğuna göre $2x - y$ ifadesinin alabileceği en büyük değer kaçtır?`,
      viz: {
        t: 'plot',
        short: true,
        x: [-4, 6],
        y: [0, 3],
        tick: 1,
        hideNums: ['y'],
        yLabel: '',
        segs: [{ a: [-2, 2], b: [3, 2], tone: 'acc' }, { a: [1, 1], b: [4, 1], tone: 'info' }],
        pts: [{ x: -2, y: 2, open: true, tone: 'acc' }, { x: 3, y: 2, open: true, tone: 'acc' }, { x: 1, y: 1, open: true, tone: 'info' }, { x: 4, y: 1, open: true, tone: 'info' }],
        texts: [{ at: [-3.3, 2], s: 'x', tone: 'acc' }, { at: [-3.3, 1], s: 'y', tone: 'info' }],
      },
      answer: 2,
      hints: ['$2x - y$ büyük olsun diye $x$ en büyük, $y$ en küçük olmalı.', 'Uçlar dahil değil. Aralıktaki en büyük tam sayı $x$ ve en küçük tam sayı $y$ hangisi?'],
      solution: `$x$ en çok $2$, $y$ en az $2$ olabilir. $2 \\cdot 2 - 2 = 2$. Uçları kullanmak ($2 \\cdot 3 - 1 = 5$) yanlıştır: uçlar dahil değil. Yanıt: $2$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 250 dolayı',
      who: 'Arşimet',
      text: `Arşimet $\\pi$ sayısını tam bulamadı ama onu iki kesir arasına sıkıştırdı:\n\n$$\\tfrac{223}{71} < \\pi < \\tfrac{22}{7}$$\n\nÇemberin içine ve dışına 96 kenarlı çokgen çizdi. Bilinmeyen bir sayıyı eşitsizlikle sınırlamak bugün de hesabın temel yoludur.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Mühendis bir parçayı "$50 \\pm 0{,}2$ mm" diye ölçer. İki parça uç uca gelirse toplam uzunluğun aralığı taraf tarafa toplamayla bulunur.\n\nHava durumu "en düşük $4$, en yüksek $12$ derece" der. Gün içindeki sıcaklık farkı en çok $8$ derecedir.`,
      viz: { t: 'numline', min: 0, max: 14, ranges: [{ from: 4, to: 12, tone: 'info' }], marks: [{ x: 4, label: '4 °C' }, { x: 12, label: '12 °C' }], jumps: [{ from: 4, to: 12, label: 'en çok 8' }] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Negatif sayıyla çarp veya böl: yön döner.\n- Taraf tarafa toplanır, çıkarılmaz; çarpımda dört köşeye bak.\n- Aynı işaretli sayılarda ters çevirince yön döner. Aralık $0$'ı içeriyorsa $x^2 \\ge 0$.\n\nKarıştırma: tam sayı istenirse uçlar değil, içerideki tam sayılar kullanılır.`,
    },
  ],
  gens: [
    // the interval of an expression
    (r, lv) => {
      const a = r.int(-5, 3);
      const b = a + r.int(2, 6);
      const c = r.int(-6, 2);
      const d = c + r.int(2, 6);
      const given = `$${tex(a)} < x < ${tex(b)}$ ve $${tex(c)} < y < ${tex(d)}$`;
      if (lv < 3) {
        const p = lv === 1 ? 1 : r.pick([2, 3, -2]);
        const q = lv === 1 ? r.pick([1, -1]) : r.pick([-2, -3, 2, 3, -1]);
        const lo = Math.min(p * a, p * b) + Math.min(q * c, q * d);
        const hi = Math.max(p * a, p * b) + Math.max(q * c, q * d);
        const E = lin([
          [p, 'x'],
          [q, 'y'],
        ]);
        const f = (l: number, h: number) => `$${tex(l)} < ${E} < ${tex(h)}$`;
        const n1 = p * a + q * c;
        const n2 = p * b + q * d;
        const right = f(lo, hi);
        return mcq({
          text: `${given} olduğuna göre $${E}$ hangi aralıktadır?`,
          right,
          wrong: uniq(right, [f(Math.min(n1, n2), Math.max(n1, n2)), f(a + q * c, b + q * d), f(lo, hi + 1), f(lo - 1, hi), f(lo + 1, hi - 1), f(lo - 1, hi + 1)]),
          sol: [`$${lin([[p, 'x']])}$: $${tex(Math.min(p * a, p * b))} < ${lin([[p, 'x']])} < ${tex(Math.max(p * a, p * b))}$${p < 0 ? ' (negatifle çarpınca yön döndü)' : ''}`, `$${lin([[q, 'y']])}$: $${tex(Math.min(q * c, q * d))} < ${lin([[q, 'y']])} < ${tex(Math.max(q * c, q * d))}$${q < 0 ? ' (yön döndü)' : ''}`, `Taraf tarafa topla: ${right}`],
        });
      }
      const corners = [a * c, a * d, b * c, b * d];
      const lo = Math.min(...corners);
      const hi = Math.max(...corners);
      const f = (l: number, h: number) => (l < h ? `$${tex(l)} < xy < ${tex(h)}$` : '');
      const right = f(lo, hi);
      return mcq({
        text: `${given} olduğuna göre $x \\cdot y$ hangi aralıktadır?`,
        right,
        wrong: uniq(right, [f(Math.min(a * c, b * d), Math.max(a * c, b * d)), f(Math.min(a * d, b * c), Math.max(a * d, b * c)), f(0, hi), f(lo, 0), f(lo - 1, hi), f(lo, hi + 1), f(lo + 1, hi - 1)].filter(Boolean)),
        sol: [`İşaret karışık olabilir; dört köşeyi çarp.`, `$${par(a)} \\cdot ${par(c)} = ${tex(a * c)}$, $${par(a)} \\cdot ${par(d)} = ${tex(a * d)}$`, `$${par(b)} \\cdot ${par(c)} = ${tex(b * c)}$, $${par(b)} \\cdot ${par(d)} = ${tex(b * d)}$`, `En küçük $${tex(lo)}$, en büyük $${tex(hi)}$. Uçlar dahil değil.`, `Yanıt: ${right}`],
      });
    },
    // whole number values: the largest / smallest value
    (r, lv) => {
      const a = r.int(-6, 2);
      const b = a + r.int(3, 7);
      const c = r.int(-6, 2);
      const d = c + r.int(3, 7);
      const xs = range(a + 1, b - 1);
      const ys = range(c + 1, d - 1);
      const wantMax = r.bool();
      let E: string;
      let f: (x: number, y: number) => number;
      if (lv === 1) {
        E = 'x + y';
        f = (x, y) => x + y;
      } else if (lv === 2) {
        const p = r.pick([2, 3, -2, -1]);
        const q = r.pick([-1, -2, -3, 2]);
        E = lin([
          [p, 'x'],
          [q, 'y'],
        ]);
        f = (x, y) => p * x + q * y;
      } else {
        const q = r.pick([-1, -2, 1, 2, 3]);
        E = `x^2 ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}y`;
        f = (x, y) => x * x + q * y;
      }
      const vals = xs.flatMap((x) => ys.map((y) => ({ x, y, v: f(x, y) })));
      const best = vals.reduce((m, o) => (wantMax ? (o.v > m.v ? o : m) : o.v < m.v ? o : m));
      const other = vals.reduce((m, o) => (wantMax ? (o.v < m.v ? o : m) : o.v > m.v ? o : m));
      const ends = [a, b].flatMap((x) => [c, d].map((y) => f(x, y)));
      const naive = wantMax ? Math.max(...ends) : Math.min(...ends);
      return numQ({
        text: `$x$ ve $y$ tam sayılardır. $${tex(a)} < x < ${tex(b)}$ ve $${tex(c)} < y < ${tex(d)}$ olduğuna göre $${E}$ ifadesinin alabileceği en ${wantMax ? 'büyük' : 'küçük'} değer kaçtır?`,
        ans: best.v,
        wrong: [naive, other.v, best.v + 1, best.v - 1],
        positive: false,
        sol: [
          `Uçlar dahil değil. $x$: $${tex(xs[0])}$ ile $${tex(xs[xs.length - 1])}$ arası; $y$: $${tex(ys[0])}$ ile $${tex(ys[ys.length - 1])}$ arası tam sayılar.`,
          ...(lv === 3 ? [`$x^2$ için $x = 0$ da olabilir; en büyük kare $0$'a en uzak tam sayıdan gelir.`] : []),
          `İfadeyi en ${wantMax ? 'büyük' : 'küçük'} yapan seçim: $x = ${tex(best.x)}$, $y = ${tex(best.y)}$`,
          `Değer: $${tex(best.v)}$`,
        ],
      });
    },
    // negative factor, squares, reciprocals
    (r, lv) => {
      if (lv === 1) {
        const p = r.int(2, 6);
        const t = r.nz(-7, 7);
        const q = r.int(-9, 9);
        const s = -p * t + q;
        const right = `$x > ${tex(t)}$`;
        return mcq({
          text: `$${lin([[-p, 'x']], q)} < ${tex(s)}$ eşitsizliğinin çözüm kümesi hangisidir?`,
          right,
          wrong: uniq(right, [`$x < ${tex(t)}$`, `$x > ${tex(-t)}$`, `$x < ${tex(-t)}$`, `$x > ${fr(s + q, -p)}$`, `$x \\ge ${tex(t)}$`]),
          sol: [`${drop(q, 'İki taraf')}: $${-p}x < ${tex(s - q)}$`, `Negatif $${-p}$ sayısına böl; yön döner: $x > ${tex(t)}$`],
        });
      }
      if (lv === 2 || r.bool()) {
        let a = -r.int(1, 6);
        let b = r.int(1, 6);
        if (a * a === b * b) b += 1;
        const M = Math.max(a * a, b * b);
        const m = Math.min(a * a, b * b);
        if (lv === 2) {
          const right = `$0 \\le x^2 < ${M}$`;
          return mcq({
            text: `$${tex(a)} < x < ${tex(b)}$ olduğuna göre $x^2$ hangi aralıktadır?`,
            right,
            wrong: uniq(right, [`$${m} < x^2 < ${M}$`, `$0 < x^2 < ${M}$`, `$0 \\le x^2 < ${m}$`, `$${-a * a} < x^2 < ${b * b}$`, `$${m} \\le x^2 < ${M}$`]),
            sol: [`$x = 0$ aralıkta: $x^2$ en küçük $0$ olur, $0$ dahil.`, `$0$'a en uzak uç: $${tex(a * a > b * b ? a : b)}$. Karesi $${M}$, dahil değil.`, `Yanıt: ${right}`],
          });
        }
        const k = r.int(1, 12);
        const E = `${k} - x^2`;
        const right = `$${tex(k - M)} < ${E} \\le ${k}$`;
        return mcq({
          text: `$${tex(a)} < x < ${tex(b)}$ olduğuna göre $${E}$ hangi aralıktadır?`,
          right,
          wrong: uniq(right, [`$${tex(k - M)} < ${E} < ${k}$`, `$${tex(Math.min(k - a * a, k - b * b))} < ${E} < ${tex(Math.max(k - a * a, k - b * b))}$`, `$${k} \\le ${E} < ${tex(k + M)}$`, `$${tex(k - m)} < ${E} \\le ${k}$`, `$${tex(k - M)} \\le ${E} \\le ${k}$`]),
          sol: [`Önce $x^2$: $x = 0$ aralıkta, $0 \\le x^2 < ${M}$`, `$-1$ ile çarp, yön döner: $${-M} < -x^2 \\le 0$`, `$${k}$ ekle: ${right}`],
        });
      }
      // reciprocal of a same-sign interval
      const neg = r.bool();
      let a = r.int(2, 6);
      let b = a + r.int(1, 5);
      if (neg) [a, b] = [-b, -a];
      const right = `$${fr(1, b)} < \\frac{1}{x} < ${fr(1, a)}$`;
      return mcq({
        text: `$${tex(a)} < x < ${tex(b)}$ olduğuna göre $\\frac{1}{x}$ hangi aralıktadır?`,
        right,
        wrong: uniq(right, [`$${fr(1, a)} < \\frac{1}{x} < ${fr(1, b)}$`, `$${fr(-1, a)} < \\frac{1}{x} < ${fr(-1, b)}$`, `$${fr(-1, b)} < \\frac{1}{x} < ${fr(-1, a)}$`, `$${tex(b)} < \\frac{1}{x} < ${tex(a)}$`]),
        sol: [`$${tex(a)}$ ile $${tex(b)}$ aynı işaretli: ters çevirince yön döner.`, `$\\frac{1}{${tex(a)}} > \\frac{1}{x} > \\frac{1}{${tex(b)}}$`, `Küçükten büyüğe: ${right}`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Mutlak değer
/** a term inside |...|: coefficients of a, b (or x) and a constant, with its sign under the condition */
interface AbsTerm {
  c: [number, number];
  k: number;
  sign: 1 | -1;
}

const mutlakDeger: Lesson = {
  id: 'tyt-mutlak-deger',
  goal: 'Mutlak değerin uzaklık olduğunu bilir, işaret inceleyerek mutlak değerli ifadeleri sadeleştirebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Gece $-5$, gündüz $5$ derece. İkisi de $0$'dan $5$ derece uzak.\n\n$200$ TL borç ile $200$ TL alacağın büyüklüğü aynı, yönü farklı. Bazen yalnız büyüklük önemlidir. Yönü atıp büyüklüğü veren bir araç gerekir.`,
      viz: { t: 'numline', min: -6, max: 6, marks: [{ x: -5, label: '−5', tone: 'info' }, { x: 0, label: '0' }, { x: 5, label: '5', tone: 'info' }], jumps: [{ from: 0, to: -5, label: '5 birim' }, { from: 0, to: 5, label: '5 birim' }] },
    },
    {
      k: 'explain',
      text: `Bir sayının $0$'a uzaklığına **mutlak değer** denir. $|x|$ diye yazılır, "x'in mutlak değeri" diye okunur.\n\n$x$ negatifse $-x$ pozitiftir. Bu yüzden tanım iki parçalıdır:\n\n$$|x| = \\begin{cases} x & x \\ge 0 \\\\ -x & x < 0 \\end{cases}$$\n\nÖrnek: $|-3| = -(-3) = 3$.`,
      viz: { t: 'plot', short: true, x: [-4, 4], y: [-1, 4], fns: [{ f: (x) => -x, to: 0, tone: 'info' }, { f: (x) => x, from: 0, tone: 'acc' }], pts: [{ x: -3, y: 3, label: '(−3, 3)', tone: 'info' }], texts: [{ at: [-2.5, 0.8], s: 'y = −x', tone: 'info' }, { at: [2.5, 0.8], s: 'y = x', tone: 'acc' }] },
      rule: `$|x| = x$ ($x \\ge 0$ ise), $|x| = -x$ ($x < 0$ ise). Mutlak değer, $0$'a uzaklıktır.`,
    },
    {
      k: 'quiz',
      text: `$|-7| - |3 - 5|$ işleminin sonucu kaçtır?`,
      options: ['$9$', '$-1$', '$5$', '$-5$', '$-9$'],
      answer: 2,
      why: `$|-7| = 7$ ve $|3 - 5| = |-2| = 2$. Sonuç $7 - 2 = 5$. $9$ bulan, $3 - 5$'i $-2$ bırakır. $-1$ bulan, $|3|$ ile $|5|$'i ayrı alır.`,
    },
    {
      k: 'explain',
      text: `Uzaklık negatif olamaz: $|x| \\ge 0$. Yalnız $x = 0$ iken $|x| = 0$ olur.\n\nÇarpmada işaret ve büyüklük ayrı hesaplanır. Bu yüzden $|a \\cdot b| = |a| \\cdot |b|$ ve $|-x| = |x|$ olur.`,
      viz: { t: 'table', head: ['İfade', 'Önce çarp', 'Önce mutlak değer'], rows: [['$|(-2) \\cdot 3|$', '$|-6| = 6$', '$2 \\cdot 3 = 6$'], ['$|(-4) \\cdot (-5)|$', '$|20| = 20$', '$4 \\cdot 5 = 20$']] },
      rule: `$|x| \\ge 0$; $|a \\cdot b| = |a| \\cdot |b|$; $\\left|\\frac{a}{b}\\right| = \\frac{|a|}{|b|}$; $|-x| = |x|$`,
    },
    {
      k: 'explain',
      text: `$|a - b|$, sayı doğrusunda $a$ ile $b$ arasındaki **uzaklık**tır. Sıra önemsiz: $|a - b| = |b - a|$.\n\n$|x - 2|$, $x$'in $2$'ye uzaklığıdır. $|x + 3| = |x - (-3)|$ ise $x$'in $-3$'e uzaklığıdır.`,
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: -6, max: 6, value: -3 },
        view: (x) => ({ t: 'numline', min: -7, max: 7, ranges: [{ from: Math.min(x, 2), to: Math.max(x, 2), tone: 'info' }], marks: [{ x: 2, label: '2', tone: 'ok' }, { x, label: 'x', tone: 'acc' }] }),
        caption: (x) => `$|${x} - 2| = ${Math.abs(x - 2)}$: $${x}$ ile $2$ arası $${Math.abs(x - 2)}$ birim.`,
        play: true,
      },
      rule: `$|a - b|$, $a$ ile $b$ arasındaki uzaklıktır. $|x - 2|$, $x$'in $2$'ye uzaklığıdır.`,
    },
    {
      k: 'explain',
      text: `$\\sqrt{x^2}$ her zaman $x$ değildir: $\\sqrt{(-3)^2} = \\sqrt{9} = 3$. Sonuç $-3$ olmaz.\n\nKarekök hiçbir zaman negatif çıkmaz. Kare de işareti siler. Bu yüzden $\\sqrt{x^2} = |x|$ olur.`,
      viz: { t: 'table', head: ['$x$', '$x^2$', '$\\sqrt{x^2}$'], rows: [['$-3$', '$9$', '$3$'], ['$0$', '$0$', '$0$'], ['$2$', '$4$', '$2$']] },
      rule: `$\\sqrt{x^2} = |x|$. Karekök negatif çıkmaz.`,
    },
    {
      k: 'quiz',
      text: `$x < 0$ olduğuna göre $\\sqrt{x^2} + |x| + x$ ifadesinin eşiti hangisidir?`,
      options: ['$x$', '$3x$', '$0$', '$-x$', '$-3x$'],
      answer: 3,
      why: `$x < 0$ iken $\\sqrt{x^2} = |x| = -x$. Toplam: $-x - x + x = -x$. $3x$ bulan, $\\sqrt{x^2} = x$ ve $|x| = x$ sanır.`,
    },
    {
      k: 'example',
      text: `$a < 0 < b$ olduğuna göre $|a| + |b - a| - |b|$ ifadesini sadeleştir.`,
      viz: { t: 'numline', min: -5, max: 5, labelEvery: 10, marks: [{ x: -3, label: 'a', tone: 'info' }, { x: 0, label: '0' }, { x: 2, label: 'b', tone: 'acc' }], jumps: [{ from: -3, to: 2, label: '|b − a|', tone: 'ok' }] },
      lines: [
        `Yöntem: her mutlak değerin içinin işaretini bul.`,
        `$a < 0$: içi negatif, önüne eksi koy. $|a| = -a$`,
        `$b - a$: pozitiften negatif çıkıyor, sonuç pozitif. $|b - a| = b - a$`,
        `$b > 0$: $|b| = b$`,
        `Yerine yaz: $-a + (b - a) - b$`,
        `Sonuç: $-2a$`,
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: -1.5, max: 9.5, value: 0.5 },
        view: (x) => ({ t: 'numline', min: -3, max: 10, ranges: [{ from: Math.min(x, 5), to: Math.max(x, 5), tone: x < 5 ? 'warn' : 'ok' }], marks: [{ x: 5, label: '5', tone: 'ok' }, { x, label: 'x', tone: 'acc' }] }),
        caption: (x) => (x < 5 ? `$x - 5 = ${tex(x - 5)}$ negatif. $|x - 5| = 5 - x = ${tex(5 - x)}$.` : `$x - 5 = ${tex(x - 5)}$ pozitif. $|x - 5| = x - 5 = ${tex(x - 5)}$.`),
        play: true,
      },
      text: `En sık hata: $x < 5$ iken $|x - 5|$ yerine yine $x - 5$ yazmak. İçi negatif; önüne eksi koy: $5 - x$.\n\nBir de: $|a + b|$ her zaman $|a| + |b|$ değildir. $|3 + (-5)| = 2$, ama $|3| + |-5| = 8$.`,
      rule: `Mutlak değeri açarken içinin işaretine bak: pozitif veya sıfırsa aynen, negatifse önüne eksi koyarak çıkar.`,
    },
    {
      k: 'input',
      text: `$2 < x < 5$ olduğuna göre $|x - 2| + |x - 5|$ ifadesinin değeri kaçtır?`,
      viz: { t: 'numline', min: 0, max: 7, ranges: [{ from: 2, to: 5, openFrom: true, openTo: true, tone: 'acc' }], marks: [{ x: 2, label: '2', tone: 'ok' }, { x: 5, label: '5', tone: 'ok' }] },
      answer: 3,
      hints: ['$x - 2$ pozitif mi, negatif mi? $x - 5$ için de bak.', '$|x - 2| = x - 2$ ve $|x - 5| = 5 - x$. Topla.'],
      solution: `$x - 2 + 5 - x = 3$. Uzaklıkla da görülür: $x$, $2$ ile $5$ arasında; iki uzaklığın toplamı $5 - 2 = 3$. Yanıt: $3$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1841',
      who: 'Karl Weierstrass',
      text: `Weierstrass, mutlak değeri iki dik çizgiyle gösterdi: $|x|$. Bugün kullandığımız yazım budur.\n\nKalkülüsü kesin kurallara bağlarken "iki sayı birbirine ne kadar yakın?" sorusunu sık sordu. Bu sorunun kısa yazımı $|a - b|$ oldu.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'numline', min: -6, max: 9, marks: [{ x: -4, label: '−4 °C', tone: 'info' }, { x: 7, label: '7 °C', tone: 'warn' }], jumps: [{ from: -4, to: 7, label: '11 derece' }] },
      text: `Gece $-4$, gündüz $7$ derece ise sıcaklık farkı $|7 - (-4)| = 11$ derecedir.\n\nHarita uygulaması iki durak arasındaki uzaklığı hiç negatif vermez. Tartı $2$ g yanılıyorsa ölçülen ile gerçek ağırlık arasındaki farkın mutlak değeri en çok $2$ g'dır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $|x|$: $0$'a uzaklık. $|x| \\ge 0$, $|ab| = |a||b|$, $\\sqrt{x^2} = |x|$.\n- $|a - b|$: $a$ ile $b$ arası uzaklık.\n- Açarken içinin işaretine bak; negatifse önüne eksi koy.\n\nKarıştırma: $\\sqrt{x^2}$ ile $x$. $x < 0$ iken $\\sqrt{x^2} = -x$.`,
    },
  ],
  gens: [
    // compute with absolute values
    (r, lv) => {
      if (lv === 1) {
        const a = -r.int(2, 12);
        const b = r.nz(-9, 9);
        const c = -r.int(1, 9);
        const ans = Math.abs(a) - Math.abs(b) + Math.abs(c);
        return numQ({
          text: `$|${tex(a)}| - |${tex(b)}| + |${tex(c)}|$ işleminin sonucu kaçtır?`,
          ans,
          wrong: [a - b + c, Math.abs(a) + Math.abs(b) + Math.abs(c), -ans, Math.abs(a) - b + Math.abs(c)],
          positive: false,
          sol: [`$|${tex(a)}| = ${-a}$, $|${tex(b)}| = ${Math.abs(b)}$, $|${tex(c)}| = ${-c}$`, `$${-a} - ${Math.abs(b)} + ${-c} = ${tex(ans)}$`],
        });
      }
      if (lv === 2) {
        const b = r.int(-5, 5);
        const c = b + r.pick([1, -1]) * r.int(3, 9);
        const a = r.int(-4, 6);
        const inner = Math.abs(b - c);
        const ans = Math.abs(a - inner);
        return numQ({
          text: `$\\big|${tex(a)} - |${tex(b)} ${c < 0 ? '+' : '-'} ${Math.abs(c)}|\\big|$ işleminin sonucu kaçtır?`,
          ans,
          wrong: [Math.abs(a - (b - c)), a - inner, a + inner, Math.abs(a + inner)],
          positive: false,
          sol: [`İçten dışa çalış. $|${tex(b)} ${c < 0 ? '+' : '-'} ${Math.abs(c)}| = |${tex(b - c)}| = ${inner}$`, `$|${tex(a)} - ${inner}| = |${tex(a - inner)}| = ${ans}$`],
        });
      }
      const m = r.int(2, 8);
      const n = r.int(m * m + 1, (m + 1) * (m + 1) - 1);
      const a = m - r.int(0, 2);
      const b = m + 1 + r.int(0, 3);
      const ans = b - a;
      return numQ({
        text: `$|${a} - \\sqrt{${n}}| + |\\sqrt{${n}} - ${b}|$ ifadesinin değeri kaçtır?`,
        ans,
        wrong: [a + b, ans + 2, ans - 2, 2 * m, a - b],
        sol: [`$${m * m} < ${n} < ${(m + 1) * (m + 1)}$ olduğu için $${m} < \\sqrt{${n}} < ${m + 1}$`, `$${a} - \\sqrt{${n}}$ negatif: $|${a} - \\sqrt{${n}}| = \\sqrt{${n}} - ${a}$`, `$\\sqrt{${n}} - ${b}$ negatif: $|\\sqrt{${n}} - ${b}| = ${b} - \\sqrt{${n}}$`, `Topla: $\\sqrt{${n}} - ${a} + ${b} - \\sqrt{${n}} = ${ans}$`],
      });
    },
    // open the absolute values by their signs
    (r, lv) => {
      let cond: string;
      let names: [string, string];
      let pool: AbsTerm[];
      let count: number;
      if (lv < 3) {
        names = ['a', 'b'];
        const between = lv === 1 || r.bool();
        cond = between ? 'a < 0 < b' : 'a < b < 0';
        pool = between
          ? [
              { c: [1, 0], k: 0, sign: -1 },
              { c: [0, 1], k: 0, sign: 1 },
              { c: [1, -1], k: 0, sign: -1 },
              { c: [-1, 1], k: 0, sign: 1 },
              { c: [2, -1], k: 0, sign: -1 },
              { c: [-1, 2], k: 0, sign: 1 },
            ]
          : [
              { c: [1, 0], k: 0, sign: -1 },
              { c: [0, 1], k: 0, sign: -1 },
              { c: [1, -1], k: 0, sign: -1 },
              { c: [-1, 1], k: 0, sign: 1 },
              { c: [1, 1], k: 0, sign: -1 },
            ];
        count = lv === 1 ? 2 : 3;
      } else {
        names = ['x', ''];
        const m = r.int(-4, 4);
        const n = m + r.int(2, 5);
        cond = `${tex(m)} < x < ${tex(n)}`;
        pool = [];
        for (let i = 0; i < 40 && pool.length < 4; i++) {
          const k = r.pick([1, 1, 2]);
          const left = r.bool();
          // left: k·x − p > 0 on the whole interval; right: < 0
          const p = left ? k * m - r.int(0, 3) : k * n + r.int(0, 3);
          if (p === 0 || pool.some((t) => t.c[0] === k && t.k === -p)) continue;
          pool.push({ c: [k, 0], k: -p, sign: left ? 1 : -1 });
        }
        count = 3;
      }
      const terms = r.shuffle(pool).slice(0, count);
      const outer = terms.map((_, i) => (i === 0 ? 1 : r.pick([1, -1])));
      const fmtTerm = (t: AbsTerm) => (names[1] ? lin([[t.c[0], names[0]], [t.c[1], names[1]]], t.k) : lin([[t.c[0], names[0]]], t.k));
      const fmtRes = (ca: number, cb: number, k: number) => (names[1] ? lin([[ca, names[0]], [cb, names[1]]], k) : lin([[ca, names[0]]], k));
      const total = (flip: (i: number) => number) => {
        let ca = 0;
        let cb = 0;
        let k = 0;
        terms.forEach((t, i) => {
          const s = outer[i] * flip(i);
          ca += s * t.c[0];
          cb += s * t.c[1];
          k += s * t.k;
        });
        return `$${fmtRes(ca, cb, k)}$`;
      };
      const expr = terms.map((t, i) => `${i === 0 ? '' : outer[i] > 0 ? ' + ' : ' - '}|${fmtTerm(t)}|`).join('');
      const right = total((i) => terms[i].sign);
      const filler = names[1] ? ['$0$', '$2a$', '$-2b$', '$2b$', '$a + b$', '$-a - b$'] : ['$0$', '$x$', '$-x$', '$2x$'];
      const cands = [total(() => 1), total((i) => -terms[i].sign), ...terms.map((_, j) => total((i) => (i === j ? -terms[i].sign : terms[i].sign))), total(() => -1), ...filler];
      return mcq({
        text: `$${cond}$ olduğuna göre $${expr}$ ifadesinin eşiti hangisidir?`,
        right,
        wrong: uniq(right, cands),
        sol: [
          ...terms.map((t) => `$${fmtTerm(t)}$ ${t.sign > 0 ? 'pozitif: aynen çıkar' : 'negatif: önüne eksi koyarak çıkar'}.`),
          `Sonuç: ${right}`,
        ],
      });
    },
    // values from |x| = m, |y| = n and sign facts
    (r, lv) => {
      if (lv === 1) {
        const a = -r.int(1, 9);
        const b = r.int(1, 9);
        const [p, q] = r.bool() ? [a, b] : [b, a];
        return numQ({
          text: `Sayı doğrusunda $A$ noktası $${tex(p)}$, $B$ noktası $${tex(q)}$ sayısını gösteriyor. $A$ ile $B$ arasındaki uzaklık kaç birimdir?`,
          ans: Math.abs(p - q),
          wrong: [Math.abs(p + q), Math.abs(Math.abs(p) - Math.abs(q)), p - q < 0 ? p - q : -(p - q)],
          positive: false,
          sol: [`Uzaklık $|${tex(p)} - ${par(q)}|$ ile bulunur.`, `$|${tex(p - q)}| = ${Math.abs(p - q)}$`],
        });
      }
      let m = r.int(2, 9);
      let n = r.int(2, 9);
      if (m === n) n += 1;
      let x: number;
      let y: number;
      let cond: string;
      let why: string;
      if (lv === 2) {
        const xNeg = r.bool();
        x = xNeg ? -m : m;
        y = xNeg ? n : -n;
        cond = `$x \\cdot y < 0$ ve $x ${xNeg ? '<' : '>'} y$`;
        why = `$x \\cdot y < 0$: işaretler farklı. $x ${xNeg ? '<' : '>'} y$ olduğu için $x$ ${xNeg ? 'negatif' : 'pozitif'}.`;
      } else {
        if (r.bool()) [m, n] = [n, m];
        const sumNeg = r.bool();
        // the number with the larger absolute value takes the sign of the sum
        const xBig = m > n;
        const xSign = xBig === sumNeg ? -1 : 1;
        x = xSign * m;
        y = -xSign * n;
        cond = `$x \\cdot y < 0$ ve $x + y ${sumNeg ? '<' : '>'} 0$`;
        why = `İşaretler farklı. Toplamın işaretini mutlak değeri büyük olan belirler: $${xBig ? 'x' : 'y'}$ ${sumNeg ? 'negatif' : 'pozitif'}.`;
      }
      const p = r.pick([1, 2, 3]);
      const q = r.pick([-1, -2, 1, 2]);
      const E = lin([
        [p, 'x'],
        [q, 'y'],
      ]);
      const val = (a: number, b: number) => p * a + q * b;
      const ans = val(x, y);
      return numQ({
        text: `$|x| = ${m}$, $|y| = ${n}$ ve ${cond} olduğuna göre $${E}$ kaçtır?`,
        ans,
        wrong: [val(-x, -y), val(m, n), val(x, -y), val(-x, y), val(-m, -n)],
        positive: false,
        sol: [`$|x| = ${m}$ ise $x = ${m}$ veya $x = -${m}$; $|y| = ${n}$ ise $y = \\pm ${n}$.`, why, `$x = ${tex(x)}$, $y = ${tex(y)}$`, `$${E} = ${p === 1 ? '' : p + ' \\cdot '}${par(x)} ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q) + ' \\cdot '}${par(y)} = ${tex(ans)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Mutlak değerli denklem ve eşitsizlikler
const mutlakDenklem: Lesson = {
  id: 'tyt-mutlak-denklem',
  goal: 'Mutlak değerli denklem ve eşitsizlikleri uzaklık fikriyle çözebilir, iki mutlak değerli ifadenin en küçük değerini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir tartı $50$ g gösteriyor ve en çok $2$ g yanılıyor. Gerçek ağırlık $48$ ile $52$ g arasında bir yerde.\n\n"$50$'ye uzaklığı en çok $2$" cümlesi kısaca $|x - 50| \\le 2$ diye yazılır. Böyle koşulları çözmeyi öğreneceksin.`,
      viz: { t: 'numline', min: 46, max: 54, ranges: [{ from: 48, to: 52 }], marks: [{ x: 50, label: '50', tone: 'acc' }] },
    },
    {
      k: 'explain',
      text: `$|x - 3| = 5$: $3$'e uzaklığı $5$ olan sayılar. İki yanda birer tane var: $3 + 5 = 8$ ve $3 - 5 = -2$.\n\nCebirle: içi ya $5$ ya $-5$'tir. Sağ taraf negatifse çözüm yoktur; uzaklık negatif olamaz.`,
      viz: { t: 'numline', min: -4, max: 10, marks: [{ x: -2, label: '−2', tone: 'warn' }, { x: 3, label: '3', tone: 'ok' }, { x: 8, label: '8', tone: 'warn' }], jumps: [{ from: 3, to: 8, label: '5' }, { from: 3, to: -2, label: '5' }] },
      rule: `$|x - a| = b$ ve $b > 0$ ise $x - a = b$ veya $x - a = -b$. $b < 0$ ise çözüm yoktur.`,
    },
    {
      k: 'quiz',
      text: `$|2x - 3| = 7$ denkleminin çözüm kümesi hangisidir?`,
      viz: { t: 'balance', left: '|2x − 3|', right: '7', tilt: 0 },
      options: ['$\\{2, 5\\}$', '$\\{5\\}$', '$\\{-2, 5\\}$', '$\\{-5, 2\\}$', '$\\{-5, 5\\}$'],
      answer: 2,
      why: `$2x - 3 = 7$ ise $x = 5$. $2x - 3 = -7$ ise $2x = -4$, $x = -2$. Yalnız $\\{5\\}$ diyen, içinin $-7$ olabileceğini unutur.`,
    },
    {
      k: 'explain',
      text: `$|x - a| < b$: $a$'ya uzaklığı $b$'den az. Sayılar $a$'nın çevresinde, **içeride** toplanır: $a - b < x < a + b$.\n\n$|x - a| > b$ ise sayılar **dışarıda**dır: $x < a - b$ veya $x > a + b$. Sürgüyle $b$'yi değiştir.`,
      viz: {
        t: 'dyn',
        param: { label: '$b$', min: 1, max: 5, value: 3 },
        view: (b) => ({ t: 'numline', min: -5, max: 9, ranges: [{ from: 2 - b, to: 2 + b, openFrom: true, openTo: true }], marks: [{ x: 2, label: '2', tone: 'ok' }] }),
        caption: (b) => `$|x - 2| < ${b} \\iff ${2 - b} < x < ${2 + b}$`,
      },
      rule: `$|x - a| < b \\iff a - b < x < a + b$. $|x - a| > b$ ise $x < a - b$ veya $x > a + b$.`,
    },
    {
      k: 'input',
      text: `$|x - 4| < 3$ eşitsizliğini sağlayan tam sayıların toplamı kaçtır? Grafiğin $y = 3$ doğrusunun altında kaldığı yerlere bak.`,
      viz: { t: 'plot', short: true, x: [-1, 9], y: [-1, 6], tick: 4, yTick: 3, fns: [{ f: (x) => Math.abs(x - 4) }, { f: () => 3, tone: 'warn', dash: true }], texts: [{ at: [7.4, 1.2], s: 'y = |x − 4|', tone: 'acc' }, { at: [4, 3.6], s: 'y = 3', tone: 'warn' }] },
      answer: 20,
      hints: ['$4$\'e uzaklığı $3$\'ten az olan sayılar: $4 - 3 < x < 4 + 3$.', '$1 < x < 7$. Uçlar dahil değil. Aradaki tam sayıları topla.'],
      solution: `$1 < x < 7$. Tam sayılar: $2, 3, 4, 5, 6$. Toplam: $20$`,
    },
    {
      k: 'explain',
      text: `$|x - 1| + |x + 2| = 7$ gibi iki mutlak değer varsa içleri sıfır yapan noktaları bul: $1$ ve $-2$. Bunlara **kritik nokta** denir.\n\nKritik noktalar sayı doğrusunu üç bölgeye ayırır. Her bölgede içlerin işareti sabittir. Mutlak değerleri açıp bölge bölge çöz.`,
      viz: { t: 'numline', min: -5, max: 4, ranges: [{ to: -2, openTo: true, tone: 'info' }, { from: -2, to: 1, openTo: true, tone: 'ok' }, { from: 1, tone: 'vio' }], marks: [{ x: -2, label: '−2', tone: 'warn' }, { x: 1, label: '1', tone: 'warn' }] },
      rule: `Birden çok mutlak değerde içleri sıfır yapan kritik noktalar bölgeleri ayırır. Her bölgede işaretler sabittir.`,
    },
    {
      k: 'example',
      text: `$|x - 1| + |x + 2| = 7$ denklemini çöz.`,
      viz: { t: 'plot', short: true, x: [-6, 5], y: [-1, 10], fns: [{ f: (x) => Math.abs(x - 1) + Math.abs(x + 2) }, { f: () => 7, tone: 'warn', dash: true }], pts: [{ x: -4, y: 7, label: '−4', tone: 'ok' }, { x: 3, y: 7, label: '3', tone: 'ok' }], vlines: [-2, 1], texts: [{ at: [-1.4, 9.2], s: 'y = |x − 1| + |x + 2|', tone: 'acc' }, { at: [4.2, 6.2], s: 'y = 7', tone: 'warn' }] },
      lines: [
        `$x < -2$: iki iç de negatif. $-(x - 1) - (x + 2) = 7$`,
        `$-2x - 1 = 7$, $x = -4$. Bölgede mi? $-4 < -2$: evet.`,
        `$-2 \\le x < 1$: $(1 - x) + (x + 2) = 3$. $3 \\ne 7$: bu bölgede kök yok.`,
        `$x \\ge 1$: $(x - 1) + (x + 2) = 7$`,
        `$2x + 1 = 7$, $x = 3$. Bölgede mi? $3 \\ge 1$: evet.`,
        `Çözüm kümesi: $\\{-4, 3\\}$`,
      ],
    },
    {
      k: 'explain',
      text: `$|x - 1| + |x + 2|$, $x$'in $1$'e ve $-2$'ye uzaklıklarının toplamıdır. $x$ bu iki noktanın arasındaysa toplam hep $3$ olur.\n\nDışarı çıkınca toplam büyür. Bu yüzden en küçük değer iki nokta arasındaki uzaklıktır: $|1 - (-2)| = 3$.`,
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: -5, max: 4, step: 0.5, value: -4 },
        view: (x) => ({
          t: 'plot',
          x: [-5, 4],
          y: [-1, 10],
          fns: [{ f: (t) => Math.abs(t - 1) + Math.abs(t + 2) }],
          texts: [{ at: [-0.5, 9.2], s: 'y = |x − 1| + |x + 2|', tone: 'acc' }],
          pts: [{ x: -2, y: 0, tone: 'ok' }, { x: 1, y: 0, tone: 'ok' }, { x, y: Math.abs(x - 1) + Math.abs(x + 2), tone: 'acc' }],
          segs: [{ a: [x, 0], b: [x, Math.abs(x - 1) + Math.abs(x + 2)], dash: true, tone: 'dim' }],
          hlines: [3],
        }),
        caption: (x) => `$x = ${tex(x)}$: uzaklıklar $${tex(Math.abs(x - 1))} + ${tex(Math.abs(x + 2))} = ${tex(Math.abs(x - 1) + Math.abs(x + 2))}$.${x >= -2 && x <= 1 ? ' Arada: toplam $3$.' : ''}`,
        play: true,
      },
      rule: `$|x - a| + |x - b|$ ifadesinin en küçük değeri $|a - b|$'dir; $x$, $a$ ile $b$ arasındayken bulunur.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      viz: {
        t: 'dyn',
        param: { label: '$c$', min: -3, max: 4, step: 0.5, value: -2 },
        view: (c) => ({
          t: 'plot',
          short: true,
          x: [-5, 5],
          y: [-4, 5],
          fns: [{ f: (x) => Math.abs(x) }, { f: () => c, tone: c < 0 ? 'err' : 'warn', dash: true }],
          texts: [{ at: [-3.2, 4.6], s: 'y = |x|', tone: 'acc' }],
          pts: c > 0 ? [{ x: -c, y: c, tone: 'ok' }, { x: c, y: c, tone: 'ok' }] : c === 0 ? [{ x: 0, y: 0, tone: 'ok' }] : [],
        }),
        caption: (c) => (c < 0 ? `$|x| = ${tex(c)}$: doğru grafiğin altında, kesişme yok. Çözüm yok.` : c === 0 ? '$|x| = 0$: tek çözüm, $x = 0$.' : `$|x| = ${tex(c)}$: iki kesişme, $x = \\pm ${tex(c)}$.`),
        play: true,
      },
      text: `Bölge bölge çözünce bulduğun kökün o bölgede olup olmadığına bak. Bölge dışındaki kök **sahte**dir; atılır.\n\nSağ taraf negatifse dur: $|x| = -2$ ve $|x| < -2$ çözümsüzdür. $|x| > -2$ ise her gerçek sayı için doğrudur.`,
    },
    {
      k: 'quiz',
      text: `$|x - 3| + |x + 5|$ ifadesinin alabileceği en küçük değer kaçtır?`,
      options: ['$2$', '$8$', '$0$', '$-2$', '$3$'],
      answer: 1,
      why: `En küçük değer $3$ ile $-5$ arasındaki uzaklıktır: $|3 - (-5)| = 8$. $2$ bulan, $3$ ile $-5$'i toplar. $0$ bulan, iki mutlak değerin aynı anda sıfır olacağını sanır.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1841',
      who: 'Karl Weierstrass',
      text: `Weierstrass'ın $|x|$ yazımıyla uzaklık koşulları tek satıra indi. "$x$, $a$'ya $\\delta$'dan daha yakın" cümlesi $|x - a| < \\delta$ oldu ($\\delta$: "delta" okunur).\n\nLimit ve süreklilik bugün böyle eşitsizliklerle tanımlanır.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      viz: { t: 'numline', min: 19.9, max: 20.1, step: 0.05, ranges: [{ from: 19.95, to: 20.05, tone: 'ok' }], marks: [{ x: 20, label: '20 mm', tone: 'acc' }] },
      text: `Fabrikada mil çapı $20 \\pm 0{,}05$ mm olmalı: $|d - 20| \\le 0{,}05$. Dışarıdaki parça atılır.\n\nİki köyün arasındaki yola bir durak konacak. Durak iki köyün arasında nereye konursa konsun, köylere uzaklıkların toplamı en küçük olur.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $|x - a| = b$: iki çözüm, $a \\pm b$. $b < 0$ ise çözüm yok.\n- $|x - a| < b$: içeride. $|x - a| > b$: dışarıda.\n- İki mutlak değer: kritik noktalar, bölge bölge çöz. $|x - a| + |x - b| \\ge |a - b|$.\n\nKarıştırma: bölge dışında çıkan kök sahtedir.`,
    },
  ],
  gens: [
    // |px − q| = s and its roots
    (r, lv) => {
      if (lv < 3) {
        const p = lv === 1 ? 1 : r.int(2, 4);
        let x1 = r.int(-8, 6);
        const x2 = x1 + r.int(1, 9);
        if ((p * (x1 + x2)) % 2) x1 -= 1;
        const q = (p * (x1 + x2)) / 2;
        const s = (p * (x2 - x1)) / 2;
        const askSum = r.bool();
        const ans = askSum ? x1 + x2 : x1 * x2;
        const inside = lin([[p, 'x']], -q);
        return numQ({
          text: `$|${inside}| = ${tex(s)}$ denkleminin köklerinin ${askSum ? 'toplamı' : 'çarpımı'} kaçtır?`,
          ans,
          wrong: askSum ? [x2, (q + s) / p + (s - q) / p, -(x1 + x2), x1 + x2 + 1] : [x1 + x2, -ans, x2 * x2, x1 * x1, ans + 1],
          positive: false,
          sol: [`$${inside} = ${tex(s)}$ veya $${inside} = ${tex(-s)}$`, `Birinci: ${p === 1 ? '' : `$${p}x = ${tex(q + s)}$, `}$x = ${tex(x2)}$`, `İkinci: ${p === 1 ? '' : `$${p}x = ${tex(q - s)}$, `}$x = ${tex(x1)}$`, `${askSum ? 'Toplam' : 'Çarpım'}: $${tex(ans)}$`],
        });
      }
      // |x − a| = kx + b: one root is false
      let a = 0;
      let k = 2;
      let b = 0;
      let good = 0;
      let bad = 0;
      for (let i = 0; i < 300; i++) {
        a = r.int(-6, 6);
        k = r.int(2, 3);
        b = r.int(-9, 9);
        const c1 = (a + b) / (1 - k);
        const c2 = (a - b) / (1 + k);
        if (!Number.isInteger(c1) || !Number.isInteger(c2) || c1 === c2) continue;
        const ok = (c: number) => Math.abs(c - a) === k * c + b;
        if (ok(c1) === ok(c2)) continue;
        [good, bad] = ok(c1) ? [c1, c2] : [c2, c1];
        break;
      }
      if (good === bad) {
        a = 3;
        k = 2;
        b = 0;
        good = 1;
        bad = -3;
      }
      const inside = lin([[1, 'x']], -a);
      const rhs = lin([[k, 'x']], b);
      return numQ({
        text: `$|${inside}| = ${rhs}$ denklemini sağlayan $x$ değeri kaçtır?`,
        ans: good,
        wrong: [bad, good + bad, -good, good + 1],
        positive: false,
        sol: [
          `Sağ taraf bir uzaklığa eşit; negatif olamaz. Bulduğun kökü kontrol et.`,
          `$${inside} = ${rhs}$ ise $x = ${tex((a + b) / (1 - k))}$`,
          `$${inside} = -(${rhs})$ ise $x = ${tex((a - b) / (1 + k))}$`,
          `$x = ${tex(bad)}$ için sağ taraf $${tex(k * bad + b)}$${k * bad + b < 0 ? ', negatif' : ''}: denklemi sağlamaz.`,
          `Çözüm: $x = ${tex(good)}$`,
        ],
      });
    },
    // whole numbers in |…| < b, |…| > b
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(-6, 6);
        const b = r.int(2, 8);
        const strict = r.bool();
        const n = strict ? 2 * b - 1 : 2 * b + 1;
        return numQ({
          text: `$|${lin([[1, 'x']], -a)}| ${strict ? '<' : '\\le'} ${b}$ eşitsizliğini sağlayan kaç tam sayı vardır?`,
          ans: n,
          wrong: [2 * b, strict ? 2 * b + 1 : 2 * b - 1, b, b + 1],
          sol: [`$${tex(a)}$${ek(a, 'e')} uzaklığı ${strict ? `$${b}$${ek(b, 'den')} az` : `en çok $${b}$`}: $${tex(a - b)} ${strict ? '<' : '\\le'} x ${strict ? '<' : '\\le'} ${tex(a + b)}$`, `Tam sayı sayısı: $${n}$`],
        });
      }
      if (lv === 2) {
        const p = r.int(2, 4);
        const q = r.nz(-9, 9);
        const s = r.int(4, 13);
        const xs = intsWhere((x) => Math.abs(p * x - q) < s);
        const total = sum(xs);
        return numQ({
          text: `$|${lin([[p, 'x']], -q)}| < ${s}$ eşitsizliğini sağlayan tam sayıların toplamı kaçtır?`,
          ans: total,
          wrong: [total + xs[0] - 1, total + xs[xs.length - 1] + 1, -total, sum(intsWhere((x) => Math.abs(p * x - q) <= s))],
          positive: false,
          sol: [`$${-s} < ${lin([[p, 'x']], -q)} < ${s}$`, `${drop(-q, 'Üç parça')}: $${tex(q - s)} < ${p}x < ${tex(q + s)}$`, `$${p}$${ek(p, 'e')} böl: $${fr(q - s, p)} < x < ${fr(q + s, p)}$`, `Tam sayılar: $${xs.map(tex).join(', ')}$`, `Toplam: $${tex(total)}$`],
        });
      }
      const a = r.int(-5, 5);
      const m = r.int(1, 4);
      const n = m + r.int(2, 5);
      const sm = r.bool();
      const sn = r.bool();
      const xs = intsWhere((x) => (sm ? Math.abs(x - a) > m : Math.abs(x - a) >= m) && (sn ? Math.abs(x - a) < n : Math.abs(x - a) <= n));
      const N = xs.length;
      return numQ({
        text: `$${m} ${sm ? '<' : '\\le'} |${lin([[1, 'x']], -a)}| ${sn ? '<' : '\\le'} ${n}$ eşitsizliğini sağlayan kaç tam sayı vardır?`,
        ans: N,
        wrong: [N / 2, n - m, N + 1, N - 2, N + 2],
        sol: [
          `$${tex(a)}$${ek(a, 'e')} uzaklığı ${sm ? `$${m}$${ek(m, 'den')} büyük` : `en az $${m}$`}, ${sn ? `$${n}$${ek(n, 'den')} küçük` : `en çok $${n}$`} sayılar. Sağda ve solda birer parça var.`,
          `Sağ parça: $${tex(a + m)} ${sm ? '<' : '\\le'} x ${sn ? '<' : '\\le'} ${tex(a + n)}$`,
          `Sol parça: $${tex(a - n)} ${sn ? '<' : '\\le'} x ${sm ? '<' : '\\le'} ${tex(a - m)}$`,
          `Her parçada $${N / 2}$ tam sayı. Toplam: $${N}$`,
        ],
      });
    },
    // two absolute values: smallest value, roots
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(-9, 9);
        let b = r.int(-9, 9);
        if (a === b) b += 3;
        const ans = Math.abs(a - b);
        return numQ({
          text: `$f(x) = |${lin([[1, 'x']], -a)}| + |${lin([[1, 'x']], -b)}|$ ifadesinin alabileceği en küçük değer kaçtır?`,
          ans,
          wrong: [Math.abs(a + b), Math.abs(a) + Math.abs(b) === ans ? ans + 2 : Math.abs(a) + Math.abs(b), 0, Math.ceil(ans / 2)],
          sol: [`İfade, $x$'in $${tex(a)}$ ve $${tex(b)}$ noktalarına uzaklıklarının toplamıdır.`, `$x$ bu iki noktanın arasındayken toplam en küçüktür.`, `En küçük değer: $|${tex(a)} - ${par(b)}| = ${ans}$`],
        });
      }
      if (lv === 2) {
        const ps = r.shuffle(range(-8, 8)).slice(0, 3);
        const sorted = [...ps].sort((x, y) => x - y);
        const ans = sorted[2] - sorted[0];
        const at = (x: number) => ps.reduce((s, p) => s + Math.abs(x - p), 0);
        return numQ({
          text: `$f(x) = ${ps.map((p) => `|${lin([[1, 'x']], -p)}|`).join(' + ')}$ ifadesinin alabileceği en küçük değer kaçtır?`,
          ans,
          wrong: [at(Math.round((sorted[0] + sorted[1] + sorted[2]) / 3)) === ans ? ans + 1 : at(Math.round((sorted[0] + sorted[1] + sorted[2]) / 3)), sorted[1] - sorted[0], sorted[2] - sorted[1], 0, at(sorted[0])],
          sol: [`$f(x)$, $x$'in $${sorted.map(tex).join(', ')}$ noktalarına uzaklıklarının toplamıdır.`, `Uç noktalara uzaklıkların toplamı, $x$ aradayken hep $${ans}$ eder.`, `Ortadaki noktaya uzaklık $x = ${tex(sorted[1])}$ iken $0$ olur.`, `En küçük değer: $f(${tex(sorted[1])}) = ${ans}$`],
        });
      }
      const a = r.int(-6, 4);
      const b = a + r.int(2, 7);
      let k = b - a + r.int(1, 8);
      if ((a + b + k) % 2) k += 1;
      const x1 = (a + b - k) / 2;
      const x2 = (a + b + k) / 2;
      const ans = x1 * x2;
      return numQ({
        text: `$|${lin([[1, 'x']], -a)}| + |${lin([[1, 'x']], -b)}| = ${k}$ denkleminin köklerinin çarpımı kaçtır?`,
        ans,
        wrong: [a * b, -ans, x2 * x2, x1 * (x1 + 1), (a + b) * k],
        positive: false,
        sol: [
          `Kritik noktalar $${tex(a)}$ ve $${tex(b)}$. Aralarında toplam hep $${b - a}$; $${k}$ olamaz.`,
          `$x < ${tex(a)}$: $-2x ${sgn0(a + b)} = ${k}$, $x = ${tex(x1)}$`,
          `$x > ${tex(b)}$: $2x ${sgn0(-(a + b))} = ${k}$, $x = ${tex(x2)}$`,
          `Çarpım: $${par(x1)} \\cdot ${par(x2)} = ${tex(ans)}$`,
        ],
      });
    },
  ],
};

/** '+ 3', '- 3' or '' for 0 */
const sgn0 = (x: number) => (x === 0 ? '' : `${x < 0 ? '-' : '+'} ${Math.abs(x)}`);

export default [aralik, ozellik, mutlakDeger, mutlakDenklem] satisfies Lesson[];
