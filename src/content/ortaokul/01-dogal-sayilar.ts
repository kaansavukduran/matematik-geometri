// Ortaokul · Doğal sayılar ve işlemler
import type { Lesson, Rng } from '../types';
import { mcq, numQ } from '../../core/q';
import { tex } from '../../core/num';

// ---------------------------------------------------------------- Number words (Turkish), used by the generators
const ONES = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const TENS = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];

/** 1..999 in words */
function words3(n: number): string {
  const h = Math.floor(n / 100);
  const t = Math.floor((n % 100) / 10);
  const o = n % 10;
  return [h ? (h > 1 ? ONES[h] + ' ' : '') + 'yüz' : '', TENS[t], ONES[o]].filter(Boolean).join(' ');
}

/** a number split into groups of three, as words: "üç milyon yüz yirmi" */
function say(parts: { milyar?: number; milyon?: number; bin?: number; birler?: number }): string {
  const out: string[] = [];
  if (parts.milyar) out.push(`${words3(parts.milyar)} milyar`);
  if (parts.milyon) out.push(`${words3(parts.milyon)} milyon`);
  if (parts.bin) out.push(parts.bin === 1 ? 'bin' : `${words3(parts.bin)} bin`);
  if (parts.birler) out.push(words3(parts.birler));
  return out.join(' ');
}

const pick3 = (r: Rng, zeroChance = 0): number => (r.bool(zeroChance) ? 0 : r.int(1, 999));

const buyukSayilar: Lesson = {
  id: 'ort-buyuk-sayilar',
  goal: 'Milyonlu ve milyarlı sayıları bölüklerine ayırarak okuyabilir, yazabilir, basamak değerini söyleyebilir ve yuvarlayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Dünyada yaklaşık 8 milyar insan yaşıyor. Türkiye\'nin nüfusu yaklaşık 85 milyon.\n\n$8\\,000\\,000\\,000$ yazarken bir sıfırı yanlış yazarsan sayı 10 kat değişir. Büyük sayıları okumanın ve yazmanın düzenli bir yolu var.',
    },
    {
      k: 'explain',
      text: 'Büyük sayıyı sağdan başlayarak üçer rakamlık gruplara ayır. Her gruba **bölük** denir. Bölükler sağdan sola: birler, binler, milyonlar, milyarlar.\n\nHer bölükte yüzler, onlar, birler basamağı vardır.',
      viz: { t: 'table', head: ['Milyarlar', 'Milyonlar', 'Binler', 'Birler'], rows: [['$2$', '$305$', '$408$', '$071$']] },
      rule: 'Sayı sağdan üçerli bölüklere ayrılır: birler, binler, milyonlar, milyarlar.',
    },
    {
      k: 'explain',
      text: 'Her bölük, sağındakinin $1000$ katıdır. Bin tane birlik bir **bin** eder. Bin tane bin bir **milyon** eder. Bin tane milyon bir **milyar** eder.\n\nSıfır sayısına dikkat et: milyon 6, milyar 9 sıfırlıdır.',
      viz: {
        t: 'table',
        head: ['Ad', 'Sayı', 'Sıfır'],
        rows: [
          ['Bin', '$1\\,000$', '3'],
          ['Milyon', '$1\\,000\\,000$', '6'],
          ['Milyar', '$1\\,000\\,000\\,000$', '9'],
        ],
      },
      rule: '$1$ milyon $= 1000$ bin ($6$ sıfır). $1$ milyar $= 1000$ milyon ($9$ sıfır).',
    },
    {
      k: 'quiz',
      text: '$1$ milyar kaç milyondur?',
      options: ['$10$', '$100$', '$1000$', '$10\\,000$'],
      answer: 2,
      why: 'Her bölük sağındakinin $1000$ katıdır. Milyarlar bölüğü, milyonlar bölüğünün $1000$ katıdır. Yani $1$ milyar $= 1000$ milyon.',
    },
    {
      k: 'explain',
      text: 'Sayıyı soldan sağa, bölük bölük oku. Her bölükteki üç basamaklı sayıyı söyle, sonra bölüğün adını ekle. Birler bölüğünün adı söylenmez.\n\n$6\\,207\\,130$: altı milyon iki yüz yedi bin yüz otuz.',
      viz: { t: 'table', head: ['Milyonlar', 'Binler', 'Birler'], rows: [['$6$', '$207$', '$130$']] },
      rule: 'Sayıyı soldan sağa bölük bölük oku: üç basamaklı sayıyı söyle, bölük adını ekle.',
    },
    {
      k: 'example',
      text: 'Yedi milyon iki bin üç yüz yirmi sayısını rakamla yaz.',
      lines: [
        'Bölükleri ayır: yedi milyon | iki bin | üç yüz yirmi',
        'Milyonlar bölüğü: $7$. Binler bölüğü: iki bin, yani $002$. Birler bölüğü: $320$.',
        'Binler bölüğü tek rakamla söylendi, ama bölük üç basamaklıdır. Boş basamaklara $0$ yaz.',
        'Bölükleri yan yana yaz: $7\\,002\\,320$',
      ],
    },
    {
      k: 'input',
      text: '$6\\,207\\,130$ sayısında $2$ rakamının basamak değeri kaçtır?',
      answer: 200000,
      hints: ['Sağdan say: birler, onlar, yüzler, binler, onbinler, yüzbinler.', '$2$ yüz binler basamağındadır.'],
      solution: '$2$ rakamı yüz binler basamağındadır. Basamak değeri: $2 \\cdot 100\\,000 = 200\\,000$.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Boş bölüğün adı okunmaz. $3\\,000\\,400$ sayısı "üç milyon dört yüz" diye okunur. "Üç milyon sıfır bin dört yüz" denmez.\n\nBin için "bir bin" de denmez: $1\\,200$ "bin iki yüz" diye okunur.',
    },
    {
      k: 'explain',
      text: 'Çok büyük sayılarda tam değer gerekmez. **Yuvarlama**, sayıyı belli bir basamağa en yakın sayıya getirmektir.\n\nYuvarlanacak basamağın sağındaki rakama bak: $5$ veya büyükse bir artır. $5$\'ten küçükse aynı bırak. Sağdaki basamakları $0$ yap.',
      viz: { t: 'numline', min: 2400000, max: 2500000, step: 10000, labelEvery: 5, marks: [{ x: 2468000, label: '2 468 000', tone: 'warn' }] },
      rule: 'Yuvarlarken sağdaki rakam $5$ veya büyükse yuvarlanan basamağı bir artır, küçükse aynı bırak. Sağdakileri $0$ yap.',
    },
    {
      k: 'quiz',
      text: '$7\\,351\\,000$ sayısını milyonlara yuvarla.',
      options: ['$7\\,400\\,000$', '$8\\,000\\,000$', '$7\\,350\\,000$', '$7\\,000\\,000$'],
      answer: 3,
      why: 'Milyonlar basamağı $7$. Sağındaki rakam $3$, yani $5$\'ten küçük. $7$ aynı kalır, geri kalanı $0$ olur: $7\\,000\\,000$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 250 dolayı',
      who: 'Arşimet, Siraküza',
      text: 'Arşimet, evreni dolduracak kum tanelerinin sayısını yazabileceğini göstermek istedi. O zamanın sayı adları buna yetmiyordu.\n\nBu yüzden çok büyük sayılar için yeni bir adlandırma sistemi kurdu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Güneş ile Dünya arasındaki uzaklık yaklaşık $150$ milyon km\'dir. Bir telefonun deposu onlarca milyar baytlıktır. Bir ülkenin bütçesi milyarlarca liradır.\n\nHaberlerde bu sayılar hep bölüklerle okunur.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Sayı sağdan üçerli bölüklere ayrılır.\n- Milyon $6$, milyar $9$ sıfırlıdır.\n- Yuvarlarken sağdaki rakama bak: $5$ ve üstü artırır.\n\nKarıştırma: **bin**, **milyon** ve **milyar** bölüklerinin adlarını ve sıfır sayılarını.',
    },
  ],
  gens: [
    // words → digits
    (r, lv) => {
      const parts: { milyar?: number; milyon?: number; bin?: number; birler?: number } =
        lv === 1 ? { milyon: r.int(1, 99), birler: r.int(1, 999) } : lv === 2 ? { milyon: r.int(1, 999), bin: pick3(r, 0.3), birler: pick3(r, 0.3) } : { milyar: r.int(1, 99), milyon: pick3(r, 0.4), bin: pick3(r, 0.4), birler: pick3(r, 0.4) };
      if (lv === 2 && !parts.bin && !parts.birler) parts.bin = r.int(1, 999);
      const b = parts.milyar ?? 0;
      const m = parts.milyon ?? 0;
      const t = parts.bin ?? 0;
      const o = parts.birler ?? 0;
      const val = b * 1e9 + m * 1e6 + t * 1e3 + o;
      const noPad = Number([b || '', m || '', t || '', o || ''].join('')) || val * 10;
      return numQ({
        text: `"${say(parts)}" sayısını rakamla yazarsan hangisi olur?`,
        ans: val,
        fmt: (x) => `$${tex(x)}$`,
        wrong: [noPad, val * 10, val % 10 === 0 ? val / 10 : val * 100, val + 1000],
        sol: [`Bölüklere ayır: ${[b && `${b} milyar`, m && `${m} milyon`, t && `${t} bin`, o && `${o}`].filter(Boolean).join(' | ')}`, 'Her bölük üç basamaklıdır. Boş basamaklara $0$ yaz (ilk bölük hariç).', `Sayı: $${tex(val)}$`],
      });
    },
    // place value of a digit
    (r, lv) => {
      const len = lv === 1 ? 7 : lv === 2 ? 9 : 10;
      const digs = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len);
      if (digs[0] === 0) [digs[0], digs[1]] = [digs[1], digs[0]];
      const n = Number(digs.join(''));
      const names = ['birler', 'onlar', 'yüzler', 'binler', 'on binler', 'yüz binler', 'milyonlar', 'on milyonlar', 'yüz milyonlar', 'milyarlar'];
      const idx = r.int(0, len - 1);
      let d = digs[idx];
      let guard = 0;
      while (d === 0 && guard++ < 20) d = digs[r.int(0, len - 1)];
      const at = digs.indexOf(d);
      const pos = len - 1 - at;
      if (lv < 3)
        return numQ({
          text: `$${tex(n)}$ sayısında $${d}$ rakamının basamak değeri kaçtır?`,
          ans: d * 10 ** pos,
          wrong: [d, d * 10 ** (pos + 1), d * 10 ** Math.max(pos - 1, 0), d * 10 ** (pos + 2)],
          sol: [`$${d}$ rakamı ${names[pos]} basamağındadır.`, `Basamak değeri: $${d} \\cdot ${tex(10 ** pos)} = ${tex(d * 10 ** pos)}$`],
        });
      // level 3: two digits
      let at2 = r.int(0, len - 1);
      while (at2 === at || digs[at2] === 0) at2 = r.int(0, len - 1);
      const d2 = digs[at2];
      const pos2 = len - 1 - at2;
      return numQ({
        text: `$${tex(n)}$ sayısında $${d}$ ve $${d2}$ rakamlarının basamak değerleri toplamı kaçtır?`,
        ans: d * 10 ** pos + d2 * 10 ** pos2,
        wrong: [d + d2, d * 10 ** pos, d2 * 10 ** pos2, d * 10 ** pos2 + d2 * 10 ** pos],
        sol: [`$${d}$ ${names[pos]} basamağında: $${tex(d * 10 ** pos)}$`, `$${d2}$ ${names[pos2]} basamağında: $${tex(d2 * 10 ** pos2)}$`, `Toplam: $${tex(d * 10 ** pos + d2 * 10 ** pos2)}$`],
      });
    },
    // rounding
    (r, lv) => {
      const places: [number, string][] = [
        [3, 'binlere'],
        [4, 'on binlere'],
        [5, 'yüz binlere'],
        [6, 'milyonlara'],
        [7, 'on milyonlara'],
        [8, 'yüz milyonlara'],
        [9, 'milyarlara'],
      ];
      const k = lv === 1 ? r.int(3, 4) : lv === 2 ? r.int(5, 6) : r.int(6, 8);
      const digits = lv === 1 ? r.int(5, 6) : lv === 2 ? r.int(7, 8) : r.int(9, 10);
      const base = 10 ** (digits - 1);
      const n = r.int(base, base * 10 - 1);
      const p = 10 ** k;
      const rest = n % p;
      // keep away from the exact middle so that the rule is clear
      const up = rest >= p / 2;
      const rounded = (Math.floor(n / p) + (up ? 1 : 0)) * p;
      const down = Math.floor(n / p) * p;
      const alt = Math.round(n / 10 ** (k - 1)) * 10 ** (k - 1);
      const alt2 = Math.round(n / 10 ** (k + 1)) * 10 ** (k + 1);
      const digitName = ['', '', '', 'binler', 'on binler', 'yüz binler', 'milyonlar', 'on milyonlar', 'yüz milyonlar', 'milyarlar'][k];
      const rightDigit = Math.floor(rest / 10 ** (k - 1));
      return numQ({
        text: `$${tex(n)}$ sayısını ${places[k - 3][1]} yuvarla.`,
        ans: rounded,
        wrong: [up ? down : down + p, alt, alt2, rounded + p],
        sol: [`Yuvarlanacak basamak: ${digitName}. Sağındaki rakam: $${rightDigit}$.`, up ? `$${rightDigit} \\ge 5$ olduğu için ${digitName} basamağını bir artır.` : `$${rightDigit} < 5$ olduğu için ${digitName} basamağı aynı kalır.`, `Sağdaki basamakları $0$ yap: $${tex(rounded)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Expression engine (generators of the order-of-operations lesson)
type Tok = number | string;
interface Step1 {
  toks: Tok[];
  a: number;
  op: string;
  b: number;
  res: number;
  inParen: boolean;
  at: number;
}

/** one operation of the expression: precedence rules (prec) or strictly left to right */
function reduceOnce(t: Tok[], prec: boolean): Step1 | null {
  let lo = 0;
  let hi = t.length;
  let inParen = false;
  const close = t.indexOf(')');
  if (close >= 0) {
    lo = t.lastIndexOf('(', close) + 1;
    hi = close;
    inParen = true;
  }
  let at = -1;
  const isOp = (x: Tok, ops: string) => typeof x === 'string' && ops.includes(x);
  if (prec) {
    for (let i = lo; i < hi && at < 0; i++) if (isOp(t[i], '*/')) at = i;
    for (let i = lo; i < hi && at < 0; i++) if (isOp(t[i], '+-')) at = i;
  } else {
    for (let i = lo; i < hi && at < 0; i++) if (isOp(t[i], '+-*/')) at = i;
  }
  if (at < 0) return null;
  const a = t[at - 1] as number;
  const b = t[at + 1] as number;
  const op = t[at] as string;
  const res = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b;
  let toks = [...t.slice(0, at - 1), res, ...t.slice(at + 2)];
  if (inParen) {
    const open = toks.lastIndexOf('(', lo - 1 + 0);
    // the parentheses around a finished number are dropped
    if (toks[open] === '(' && toks[open + 2] === ')') toks = [...toks.slice(0, open), toks[open + 1], ...toks.slice(open + 3)];
  }
  return { toks, a, op, b, res, inParen, at };
}

const OPNAME: Record<string, [string, string]> = { '+': ['Toplama', 'toplama'], '-': ['Çıkarma', 'çıkarma'], '*': ['Çarpma', 'çarpma'], '/': ['Bölme', 'bölme'] };
const opTex = (o: string) => (o === '*' ? '\\cdot' : o === '/' ? '\\div' : o);
const fmtToks = (t: Tok[]) => t.map((x) => (typeof x === 'number' ? String(x) : x === '*' || x === '/' ? opTex(x) : x)).join(' ');

/** evaluates; returns null when a step is not a non-negative whole number */
function solve(t: Tok[], prec: boolean): { value: number; lines: string[] } | null {
  const lines: string[] = [];
  let cur = t;
  for (let n = 0; n < 12; n++) {
    if (cur.length === 1) return { value: cur[0] as number, lines: [...lines, `Sonuç: $${cur[0]}$`] };
    const s = reduceOnce(cur, prec);
    if (!s) return null;
    if (!Number.isInteger(s.res) || s.res < 1 || !Number.isFinite(s.res) || s.res > 5000) return null;
    const name = OPNAME[s.op];
    const label = s.inParen ? `Parantez içinde ${name[1]}` : name[0];
    lines.push(`${label}: $${s.a} ${opTex(s.op)} ${s.b} = ${s.res}$` + (s.toks.length > 1 ? `. Kalan: $${fmtToks(s.toks)}$` : ''));
    cur = s.toks;
  }
  return null;
}

const PATTERNS: Record<1 | 2 | 3, string[]> = {
  1: ['a + b * c', 'a * b - c', 'a - b * c', 'a + b / c', 'a / b + c'],
  2: ['( a + b ) * c', 'a * ( b - c ) + d', 'a + b * c - d', 'a - b / c + d', '( a + b ) / c + d', 'a * b - c * d', 'a + b * c + d * e'],
  3: ['a + b * ( c - d ) - e / f', '( a + b ) / c * d', 'a / b * c + d', 'a - ( b + c * d ) / e', '( a + b * c ) / d - e', 'a * ( b + c ) - d / e', 'a - b * ( c - d ) / e'],
};

/** a random valid expression: its tokens, its value, its solution lines, and the value when the order is ignored */
function expr(r: Rng, lv: 1 | 2 | 3, needDiff: boolean) {
  for (let n = 0; n < 4000; n++) {
    const pat = r.pick(PATTERNS[lv]);
    const hi = lv === 1 ? 9 : lv === 2 ? 12 : 15;
    const vars: Record<string, number> = {};
    const toks: Tok[] = pat.split(' ').map((x) => {
      if (/^[a-f]$/.test(x)) return (vars[x] ??= r.int(2, hi));
      return x;
    });
    const good = solve(toks, true);
    if (!good) continue;
    const bad = solve(toks, false);
    if (needDiff && (!bad || bad.value === good.value)) continue;
    return { toks, value: good.value, lines: good.lines, ignored: bad ? bad.value : null };
  }
  const toks: Tok[] = [3, '+', 4, '*', 5];
  return { toks, value: 23, lines: solve(toks, true)!.lines, ignored: 35 };
}

const islemOnceligi: Lesson = {
  id: 'ort-islem-onceligi',
  goal: 'Parantezli ve parantezsiz işlemleri doğru sırayla yaparak tek bir sonuca ulaşabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Ali ve Ece $2 + 3 \\cdot 4$ işlemini yaptı. Ali soldan sağa gitti: $2 + 3 = 5$, $5 \\cdot 4 = 20$. Ece önce $3 \\cdot 4 = 12$ yaptı, sonra $2 + 12 = 14$.\n\nAynı işlem iki sonuç verdi. Kim haklı?',
      viz: { t: 'formula', tex: '2 + 3 \\cdot 4 = \\; ?', note: '20 mi, 14 mü?' },
    },
    {
      k: 'explain',
      text: 'Matematikte herkesin aynı sonucu bulması için ortak bir anlaşma var: **çarpma, toplamadan önce yapılır**.\n\nNedeni: çarpma tekrarlı toplamadır. $2 + 3 \\cdot 4$ demek, 2 ve üç tane 4 demektir: $2 + 12 = 14$.',
      viz: { t: 'dots', groups: [2, 4, 4, 4], perRow: 4, labels: ['2', '4', '4', '4'] },
      rule: 'Çarpma ve bölme, toplama ve çıkarmadan önce yapılır.',
    },
    {
      k: 'explain',
      text: 'Öncelik sırası şöyledir. Üslü ifadeleri bir sonraki derste öğreneceksin; yerini şimdiden bil.',
      viz: {
        t: 'table',
        head: ['Sıra', 'İşlem'],
        rows: [
          ['1', 'Parantezin içi'],
          ['2', 'Üs (sonraki derste)'],
          ['3', 'Çarpma ve bölme: soldan sağa'],
          ['4', 'Toplama ve çıkarma: soldan sağa'],
        ],
      },
      rule: 'Sıra: parantez, üs, çarpma ve bölme (soldan sağa), toplama ve çıkarma (soldan sağa).',
    },
    {
      k: 'quiz',
      text: '$5 + 2 \\cdot 3$ işleminin sonucu kaçtır?',
      options: ['$21$', '$11$', '$16$', '$30$'],
      answer: 1,
      why: 'Önce çarpma: $2 \\cdot 3 = 6$. Sonra toplama: $5 + 6 = 11$. $21$ yanıtı soldan sağa giderek bulunur ve yanlıştır.',
    },
    {
      k: 'explain',
      text: 'Toplamayı önce yapmak istiyorsan **parantez** kullan. Parantez "bunu önce yap" demektir.\n\n$(2 + 3) \\cdot 4$: önce parantezin içi, $5$. Sonra $5 \\cdot 4 = 20$.',
      viz: { t: 'formula', tex: '(2 + 3) \\cdot 4 = 5 \\cdot 4 = 20' },
      rule: 'Parantezin içi önce yapılır. Parantez, işlem sırasını değiştirir.',
    },
    {
      k: 'explain',
      text: 'Çarpma ile bölme aynı düzeydedir. Hangisi solda ise o önce yapılır.\n\n$24 \\div 4 \\cdot 2$: önce $24 \\div 4 = 6$, sonra $6 \\cdot 2 = 12$. Toplama ve çıkarma da böyledir: $10 - 4 + 3 = 9$.',
      rule: 'Aynı düzeydeki işlemler soldan sağa yapılır.',
    },
    {
      k: 'quiz',
      text: '$20 \\div 5 \\cdot 2$ işleminin sonucu kaçtır?',
      options: ['$2$', '$8$', '$10$', '$20$'],
      answer: 1,
      why: 'Bölme ve çarpma aynı düzeydedir, soldan sağa gidilir: $20 \\div 5 = 4$, sonra $4 \\cdot 2 = 8$. Önce çarpsaydın $2$ bulurdun, bu yanlıştır.',
    },
    {
      k: 'example',
      text: '$3 + 2 \\cdot (8 - 5) \\cdot 4 - 10 \\div 5$ işlemini yap.',
      lines: [
        'Önce parantez: $8 - 5 = 3$. İfade: $3 + 2 \\cdot 3 \\cdot 4 - 10 \\div 5$',
        'Çarpma ve bölme soldan sağa: $2 \\cdot 3 = 6$. İfade: $3 + 6 \\cdot 4 - 10 \\div 5$',
        '$6 \\cdot 4 = 24$. İfade: $3 + 24 - 10 \\div 5$',
        '$10 \\div 5 = 2$. İfade: $3 + 24 - 2$',
        'Toplama ve çıkarma soldan sağa: $3 + 24 = 27$',
        '$27 - 2 = 25$. Sonuç $25$.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: 'Toplama ve çıkarma da soldan sağa yapılır. $12 - 5 + 3 = 7 + 3 = 10$. Önce $5 + 3$ yaparsan $4$ bulursun: yanlış.\n\nBölmede de aynı: $12 \\div 3 \\cdot 2 = 4 \\cdot 2 = 8$. Sonuç $12 \\div 6 = 2$ olamaz.',
    },
    {
      k: 'input',
      text: '$4 + 6 \\cdot (7 - 3) \\div 2$ işleminin sonucu kaçtır?',
      answer: 16,
      hints: ['Önce parantezin içini yap.', 'Parantezden sonra $6 \\cdot 4 \\div 2$ soldan sağa yapılır.'],
      solution: 'Parantez: $7 - 3 = 4$. Sonra $6 \\cdot 4 = 24$, $24 \\div 2 = 12$. En son $4 + 12 = 16$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1557 ve 1631',
      who: 'Robert Recorde, William Oughtred',
      text: 'Bugünkü işaretler 16. ve 17. yüzyılda yerleşti. Recorde 1557\'de $=$ işaretini, Oughtred 1631\'de $\\times$ işaretini yayımladı.\n\nİşlem sırası tek bir kişinin buluşu değildir. Matematikçiler herkes aynı sonucu bulsun diye bu sırada anlaştı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Hesap makinesi ve elektronik tablo bu sırayı uygular. Tabloya $=2+3*4$ yazarsan $14$ görürsün.\n\nMarket hesabı da böyledir: $3 \\cdot 20 + 15 = 75$ TL. Üç ürün $20$ TL, kargo $15$ TL.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Önce parantez, sonra çarpma ve bölme, sonra toplama ve çıkarma.\n- Aynı düzeyde soldan sağa git.\n- Sıra anlaşması, herkesin aynı sonucu bulmasını sağlar.\n\nKarıştırma: $2 + 3 \\cdot 4$ ile $(2 + 3) \\cdot 4$ farklıdır.',
    },
  ],
  gens: [
    // evaluate
    (r, lv) => {
      const e = expr(r, lv, false);
      return numQ({
        text: `Aşağıdaki işlemin sonucu kaçtır?\n\n$$${fmtToks(e.toks)}$$`,
        ans: e.value,
        wrong: [e.ignored ?? e.value + 1, e.value + 2, e.value - 2, e.value * 2],
        sol: e.lines,
      });
    },
    // the first step
    (r, lv) => {
      const lvl = lv === 3 ? 3 : r.pick([2, 3] as const);
      for (let n = 0; n < 200; n++) {
        const e = expr(r, lv === 1 ? 2 : lvl, true);
        const first = reduceOnce(e.toks, true);
        if (!first) continue;
        const pair = (i: number) => `$${e.toks[i - 1]} ${opTex(e.toks[i] as string)} ${e.toks[i + 1]}$`;
        const right = pair(first.at);
        const cands: string[] = [];
        e.toks.forEach((x, i) => {
          if (typeof x === 'string' && '+-*/'.includes(x) && typeof e.toks[i - 1] === 'number' && typeof e.toks[i + 1] === 'number') cands.push(pair(i));
        });
        // another operation of the same kind that is also ready would make the answer ambiguous
        let depth = 0;
        const ready: string[] = [];
        e.toks.forEach((x, i) => {
          if (x === '(') depth++;
          else if (x === ')') depth--;
          else if (typeof x === 'string' && typeof e.toks[i - 1] === 'number' && typeof e.toks[i + 1] === 'number') ready.push(`${depth > 0 ? 1 : 0}${'*/'.includes(x) ? 1 : 0}`);
        });
        const mine = (() => {
          let d2 = 0;
          for (let i = 0; i < first.at; i++) d2 += e.toks[i] === '(' ? 1 : e.toks[i] === ')' ? -1 : 0;
          return `${d2 > 0 ? 1 : 0}${'*/'.includes(first.op) ? 1 : 0}`;
        })();
        if (ready.filter((k) => k === mine).length > 1) continue;
        const wrong = [...new Set(cands.filter((c) => c !== right))];
        for (const d of ['Hepsi aynı anda yapılır', 'İstediğin işlemi seçersin', 'Soldaki sayıyla başlarsın']) if (wrong.length < 4 && !wrong.includes(d)) wrong.push(d);
        if (wrong.length < 3) continue;
        return mcq({
          text: `Bu işlemde **ilk** yapılacak işlem hangisidir?\n\n$$${fmtToks(e.toks)}$$`,
          right,
          wrong: wrong.slice(0, 4),
          sol: [e.lines[0], 'İşlem sırası: parantez, çarpma ve bölme, toplama ve çıkarma.'],
        });
      }
      throw new Error('no expression');
    },
    // find the mistake: left to right
    (r, lv) => {
      const e = expr(r, lv, true);
      return numQ({
        text: `Ece, işlem önceliğini yok sayıp soldan sağa hesapladı ve $${e.ignored}$ buldu. Doğru sonuç kaçtır?\n\n$$${fmtToks(e.toks)}$$`,
        ans: e.value,
        wrong: [e.ignored ?? e.value + 1, e.value + 2, e.value - 2, e.value + 10],
        sol: e.lines,
      });
    },
  ],
};

// ---------------------------------------------------------------- Kare, küp ve üs
const usGiris: Lesson = {
  id: 'ort-us-giris',
  goal: 'Üslü ifadeyi (taban ve üs) okuyabilir, hesaplayabilir; kare, küp, 10\'un ve 2\'nin kuvvetlerini tanıyabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Kenarı $3$ cm olan karenin alanı $3 \\cdot 3 = 9$ cm². Kenarı $10$ cm olsa $10 \\cdot 10$ olur.\n\nAynı sayıyı kendisiyle çarpmak çok sık gerekir. Bunun kısa bir yazılışı var.',
      viz: { t: 'grid', w: 3, h: 3, rects: [{ x: 0, y: 0, w: 3, h: 3, tone: 'info', label: '9' }] },
    },
    {
      k: 'explain',
      text: 'Bir sayıyı kendisiyle çarpmak için $a \\cdot a$ yerine $a^2$ yazılır. "$a$ kare" diye okunur.\n\n$5^2 = 5 \\cdot 5 = 25$. Kenarı $a$ olan karenin alanı $a^2$\'dir.',
      viz: { t: 'grid', w: 4, h: 4, rects: [{ x: 0, y: 0, w: 4, h: 4, tone: 'ok', label: '4² = 16' }] },
      rule: '$a^2 = a \\cdot a$. Kenarı $a$ olan karenin alanı $a^2$\'dir.',
    },
    {
      k: 'explain',
      text: 'Üç tane aynı sayıyı çarpmak için $a^3$ yazılır. "$a$ küp" diye okunur. $a^3 = a \\cdot a \\cdot a$.\n\nKüpün **hacmi**, içine sığan birim küp sayısıdır. Kenarı $3$ olan küpte $3^3 = 27$ birim küp vardır.',
      viz: { t: 'solid', kind: 'cube', labels: { w: '3', d: '3', h: '3' } },
      rule: '$a^3 = a \\cdot a \\cdot a$. Kenarı $a$ olan küpün hacmi $a^3$\'tür.',
    },
    {
      k: 'quiz',
      text: '$4^3$ kaçtır?',
      options: ['$12$', '$16$', '$64$', '$81$'],
      answer: 2,
      why: '$4^3 = 4 \\cdot 4 \\cdot 4 = 16 \\cdot 4 = 64$. $12$ yanıtı $4 \\cdot 3$ işleminden, $81$ yanıtı $3^4$ işleminden gelir.',
    },
    {
      k: 'explain',
      text: 'Genel yazılış $a^n$ biçimindedir. $a$ sayısına **taban**, $n$ sayısına **üs** denir. Üs, tabanın kaç kez çarpılacağını söyler.\n\nÖrnek: $2^5$ içinde taban $2$, üs $5$.',
      viz: { t: 'formula', tex: '2^5 = 2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2 = 32' },
      rule: '$a^n$: taban $a$, kendisiyle $n$ kez çarpılır. $2^5 = 2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2 = 32$.',
    },
    {
      k: 'example',
      text: '$3^4$ kaçtır?',
      lines: ['Taban $3$, üs $4$. $3$\'ü $4$ kez çarpacağız.', '$3 \\cdot 3 = 9$', '$9 \\cdot 3 = 27$', '$27 \\cdot 3 = 81$', '$3^4 = 81$'],
    },
    {
      k: 'explain',
      text: '$10$\'un kuvvetleri çok kolaydır. Üs, $1$\'in yanına yazılacak sıfır sayısını verir.\n\nGeçen derste öğrendiğin milyon $10^6$, milyar $10^9$\'dur.',
      viz: {
        t: 'table',
        head: ['Kuvvet', 'Sayı'],
        rows: [
          ['$10^1$', '$10$'],
          ['$10^2$', '$100$'],
          ['$10^3$', '$1\\,000$'],
          ['$10^6$', '$1\\,000\\,000$'],
        ],
      },
      rule: '$10^n$ sayısı, $1$ ve yanında $n$ tane sıfırdır.',
    },
    {
      k: 'quiz',
      text: '$2^3$ ile $2 \\cdot 3$ için hangisi doğrudur?',
      options: ['İkisi de $6$\'dır', '$2^3 = 8$ ve $2 \\cdot 3 = 6$', 'İkisi de $8$\'dir', '$2^3 = 6$ ve $2 \\cdot 3 = 8$'],
      answer: 1,
      why: '$2^3 = 2 \\cdot 2 \\cdot 2 = 8$: üç tane $2$ çarpılır. $2 \\cdot 3 = 6$: $2$ ile $3$ çarpılır. Üs, çarpan değildir.',
    },
    {
      k: 'explain',
      text: '$2$\'nin kuvvetleri çok hızlı büyür. Üs bir artınca sayı iki katına çıkar. Sürgüyü oynat.',
      viz: {
        t: 'dyn',
        param: { label: 'Üs', min: 1, max: 10, value: 4 },
        view: (v) => ({ t: 'chart', kind: 'bar', data: Array.from({ length: v }, (_, i) => ({ label: `${i + 1}`, value: 2 ** (i + 1) })) }),
        caption: (v) => `$2^{${v}} = ${tex(2 ** v)}$`,
      },
      rule: '$2$\'nin kuvvetleri her adımda iki katına çıkar: $2, 4, 8, 16, 32, \\dots$',
    },
    {
      k: 'input',
      text: '$2^6$ kaçtır?',
      answer: 64,
      hints: ['$2$\'yi $6$ kez çarp.', '$2, 4, 8, 16, 32, \\dots$ sayılarını say.'],
      solution: '$2^1 = 2$, $2^2 = 4$, $2^3 = 8$, $2^4 = 16$, $2^5 = 32$. $2^6 = 64$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1637',
      who: 'René Descartes',
      text: 'Descartes, bir noktayı iki sayıyla gösterdi. Bilinmeyenlere $x$, $y$ demek ve kuvveti $x^2$ diye yazmak da ondan kalır.\n\nÜs, bugün hâlâ onun yazdığı gibi sayının sağ üstüne yazılır.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: 'Bilgisayarda $1$ kilobayt, $2^{10} = 1024$ bayttır. Bir kilometre $10^3$ metredir.\n\nOda alanı m² (metrekare), su deposu hacmi m³ (metreküp) olarak yazılır. İkisi de üstür.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $a^2 = a \\cdot a$, $a^3 = a \\cdot a \\cdot a$. $a^n$: taban $a$, üs $n$.\n- $10^n$: $1$ ve $n$ tane sıfır.\n- $2$\'nin kuvvetleri her adımda iki katına çıkar.\n\nKarıştırma: $2^3 = 8$, $2 \\cdot 3 = 6$.',
    },
  ],
  gens: [
    // evaluate a power
    (r, lv) => {
      if (lv === 1) {
        const sq = r.bool(0.7);
        const a = sq ? r.int(2, 12) : r.int(2, 5);
        const n = sq ? 2 : 3;
        return numQ({
          text: `$${a}^${n}$ kaçtır?`,
          ans: a ** n,
          wrong: [a * n, a + n, n ** a, a ** n + a],
          sol: [`$${a}^${n}$: $${a}$ sayısı $${n}$ kez çarpılır.`, `$${Array(n).fill(a).join(' \\cdot ')} = ${a ** n}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 6);
        const n = a <= 3 ? r.int(4, 6) : a <= 5 ? r.int(3, 4) : 3;
        return numQ({
          text: `$${a}^${n}$ kaçtır?`,
          ans: a ** n,
          wrong: [a * n, n ** a, a ** (n - 1), a ** (n + 1) === a ** n ? a : a ** (n + 1)],
          sol: [`$${a}$ sayısını $${n}$ kez çarp.`, Array.from({ length: n - 1 }, (_, i) => `$${a ** (i + 1)} \\cdot ${a} = ${a ** (i + 2)}$`).join(', '), `$${a}^${n} = ${tex(a ** n)}$`],
        });
      }
      const a = r.int(2, 5);
      const b = r.int(2, 4);
      const m = r.int(2, 4);
      const n = r.int(2, 4);
      const A = a ** m;
      const B = b ** n;
      const plus = r.bool() || A <= B;
      return numQ({
        text: `$${a}^${m} ${plus ? '+' : '-'} ${b}^${n}$ kaçtır?`,
        ans: plus ? A + B : A - B,
        wrong: plus ? [a * m + b * n, a ** n + b ** m, A * B, A + B + 2] : [a * m - b * n, a ** n - b ** m, A + B, A - B + 2],
        sol: [`$${a}^${m} = ${A}$`, `$${b}^${n} = ${B}$`, `$${A} ${plus ? '+' : '-'} ${B} = ${plus ? A + B : A - B}$`],
      });
    },
    // square and cube in geometry
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(2, 15);
        return numQ({
          text: `Kenarı $${a}$ cm olan karenin alanı kaç cm²'dir?`,
          viz: { t: 'grid', w: 4, h: 4, rects: [{ x: 0, y: 0, w: 4, h: 4, tone: 'info', label: `${a} cm` }] },
          ans: a * a,
          unit: 'cm²',
          wrong: [4 * a, 2 * a, a + a * 2, a * a + a],
          sol: ['Karenin alanı: $a^2$', `$${a}^2 = ${a} \\cdot ${a} = ${a * a}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 8);
        return numQ({
          text: `Kenarı $${a}$ cm olan küpün hacmi kaç cm³'tür?`,
          viz: { t: 'solid', kind: 'cube', labels: { w: `${a} cm` } },
          ans: a ** 3,
          unit: 'cm³',
          wrong: [3 * a, a * a, 6 * a * a, 12 * a],
          sol: ['Küpün hacmi: $a^3$', `$${a}^3 = ${a} \\cdot ${a} \\cdot ${a} = ${a ** 3}$`],
        });
      }
      if (r.bool()) {
        const a = r.int(6, 20);
        return numQ({
          text: `Bir karenin alanı $${a * a}$ cm². Kenarı kaç cm'dir? (Kenar, kendisiyle çarpılınca alanı veren sayıdır.)`,
          ans: a,
          unit: 'cm',
          wrong: [a + 1, a - 1, (a * a) / 4 === a ? a + 2 : Math.round((a * a) / 4), a * 2],
          sol: [`Kenar $a$ ise $a^2 = ${a * a}$.`, `$${a} \\cdot ${a} = ${a * a}$ olduğu için $a = ${a}$.`],
        });
      }
      const a = r.int(3, 9);
      return numQ({
        text: `Bir küpün hacmi $${a ** 3}$ cm³. Kenarı kaç cm'dir? (Kenar, üç kez çarpılınca hacmi veren sayıdır.)`,
        ans: a,
        unit: 'cm',
        wrong: [a + 1, a - 1, a ** 3 / 3 === a ? a + 2 : Math.round(a ** 3 / 3), a * 2],
        sol: [`Kenar $a$ ise $a^3 = ${a ** 3}$.`, `$${a} \\cdot ${a} \\cdot ${a} = ${a ** 3}$ olduğu için $a = ${a}$.`],
      });
    },
    // powers of 10 and of 2
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(2, 9);
        return numQ({
          text: `$10^${n}$ sayısı $1$ rakamının yanına kaç sıfır yazılarak elde edilir?`,
          ans: n,
          wrong: [n + 1, n - 1, 10 * n, n + 2],
          sol: ['$10^n$ sayısında $n$ tane sıfır vardır.', `$10^${n}$ için $${n}$ sıfır.`],
        });
      }
      if (lv === 2) {
        const n = r.int(3, 9);
        return numQ({
          text: `$10^${n}$ sayısı hangisidir?`,
          ans: 10 ** n,
          fmt: (x) => `$${tex(x)}$`,
          wrong: [10 * n, 10 ** (n - 1), 10 ** (n + 1), n * 10 ** (n - 1)],
          sol: [`$10^${n}$: $1$ ve yanında $${n}$ sıfır.`, `$${tex(10 ** n)}$`],
        });
      }
      const s = r.int(1, 5);
      const n = r.int(5, 10);
      const who = r.pick(['Bir bakteri', 'Bir hücre', 'Bir mantar sporu']);
      return numQ({
        text: `${who} her dakika ikiye bölünüyor. Başlangıçta ${s} tane var. ${n} dakika sonra kaç tane olur?`,
        ans: s * 2 ** n,
        wrong: [s * 2 * n, s + 2 * n, s * 2 ** (n - 1), s * 2 ** (n + 1)],
        sol: [`Her dakika sayı $2$ katına çıkar.`, `${n} dakika sonra: $${s} \\cdot 2^{${n}}$`, `$2^{${n}} = ${2 ** n}$ ve $${s} \\cdot ${2 ** n} = ${s * 2 ** n}$`],
      });
    },
  ],
};

export default [buyukSayilar, islemOnceligi, usGiris] satisfies Lesson[];
