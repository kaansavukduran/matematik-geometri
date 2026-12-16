// TYT · Problemler
import type { Lesson, Rng } from '../types';
import { mcq, numQ } from '../../core/q';
import { fr, lcm, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
const NAMES = ['Ali', 'Ece', 'Can', 'Elif', 'Mert', 'Zeynep', 'Deniz', 'Ayşe', 'Kerem', 'Selin'];
const range = (a: number, b: number): number[] => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const isInt = (x: number): boolean => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
/** keep only the whole positive values (typical wrong answers that make sense as options) */
const goodWrong = (xs: number[]): number[] => xs.filter((x) => isInt(x) && x > 0).map((x) => Math.round(x));
/** try `make` until it gives a value; the generators build clean numbers this way */
function find<T>(make: () => T | null, tries = 400): T {
  for (let i = 0; i < tries; i++) {
    const v = make();
    if (v !== null) return v;
  }
  throw new Error('find: no clean numbers');
}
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

/** the last spoken word of a whole number in Turkish: 40 → kırk, 300 → yüz */
function lastWord(x: number): string {
  const n = Math.abs(Math.round(x));
  const ones = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const tens = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  if (n === 0) return 'sıfır';
  if (n % 10) return ones[n % 10];
  if (n % 100) return tens[(n % 100) / 10];
  if (n % 1000) return 'yüz';
  if (n % 1e6) return 'bin';
  return 'milyon';
}
interface Harmony {
  two: string;
  four: string;
  endV: boolean;
  hard: boolean;
}
function harmony(word: string): Harmony {
  const w = word.toLocaleLowerCase('tr');
  const vowels = [...w].filter((c) => 'aıoueiöü'.includes(c));
  const v = vowels[vowels.length - 1] ?? 'e';
  const two = 'aıou'.includes(v) ? 'a' : 'e';
  const four = v === 'a' || v === 'ı' ? 'ı' : v === 'o' || v === 'u' ? 'u' : v === 'e' || v === 'i' ? 'i' : 'ü';
  const last = w[w.length - 1];
  return { two, four, endV: 'aıoueiöü'.includes(last), hard: 'çfhkpsşt'.includes(last) };
}
type Case = 'e' | 'den' | 'dir' | 'in' | 'i' | 'de';
/** a Turkish case ending after a word, with the apostrophe: sx('Can', 'in') = "'ın", sx('Elif', 'den') = "'ten" */
function sx(word: string, t: Case): string {
  const { two, four, endV, hard } = harmony(word);
  if (t === 'e') return `'${endV ? 'y' : ''}${two}`;
  if (t === 'den') return `'${hard ? 't' : 'd'}${two}n`;
  if (t === 'de') return `'${hard ? 't' : 'd'}${two}`;
  if (t === 'dir') return `'${hard ? 't' : 'd'}${four}r`;
  if (t === 'in') return `'${endV ? 'n' : ''}${four}n`;
  return `'${endV ? 'y' : ''}${four}`;
}
/** a case ending after a number: ek(10, 'e') = "'a" */
const ek = (x: number, t: Case): string => sx(lastWord(x), t);
/** a number in math with its case ending: "$12$'ye" */
const nk = (x: number, t: Case): string => `$${tex(x)}$${ek(x, t)}`;
/** a possessive ending after a fraction or a percent, read by its last number:
 *  pos(3, '') = "'ü" (dörtte üçü), pos(2, 'in') = "'sinin", pos(1, 'i') = "'ini" */
function pos(x: number, t: '' | 'in' | 'i' | 'e' | 'den'): string {
  const { two, four, endV } = harmony(lastWord(x));
  const p = (endV ? 's' : '') + four;
  if (t === '') return `'${p}`;
  if (t === 'in') return `'${p}n${four}n`;
  if (t === 'i') return `'${p}n${four}`;
  if (t === 'e') return `'${p}n${two}`;
  return `'${p}nd${two}n`;
}
/** "$\frac{2}{5}$'si" */
const fk = (n: number, d: number, t: '' | 'in' | 'i' | 'e' | 'den' = ''): string => `$\\frac{${n}}{${d}}$${pos(n, t)}`;
/** "yüzde 20'si" in math: "$\%20$'si" */
const pk = (x: number, t: '' | 'in' | 'i' | 'e' | 'den' = ''): string => `$\\%${tex(x)}$${pos(x, t)}`;
/** "$\%20$" */
const pc = (x: number): string => `$\\%${tex(x)}$`;
/** a coefficient in front of x: 1 → '', 3 → '3' */
const cx = (k: number): string => (k === 1 ? '' : tex(k));

// ---------------------------------------------------------------- Sayı ve kesir problemleri
type Op = { kind: '+' | '-' | '*' | '/'; k: number };
const fwd = (v: number, o: Op): number => (o.kind === '+' ? v + o.k : o.kind === '-' ? v - o.k : o.kind === '*' ? v * o.k : v / o.k);
const back = (v: number, o: Op): number => (o.kind === '+' ? v - o.k : o.kind === '-' ? v + o.k : o.kind === '*' ? v / o.k : v * o.k);
const opText = (o: Op): string =>
  o.kind === '+' ? `$${tex(o.k)}$ ekledi` : o.kind === '-' ? `$${tex(o.k)}$ çıkardı` : o.kind === '*' ? `sonucu $${tex(o.k)}$ ile çarptı` : `sonucu ${nk(o.k, 'e')} böldü`;
const backText = (o: Op): string => (o.kind === '+' ? `$${tex(o.k)}$ çıkar` : o.kind === '-' ? `$${tex(o.k)}$ ekle` : o.kind === '*' ? `${nk(o.k, 'e')} böl` : `$${tex(o.k)}$ ile çarp`);

const sayiProblem: Lesson = {
  id: 'tyt-sayi-problem',
  goal: 'Sözle anlatılan bir problemi denkleme çevirebilir, kesir problemlerini ve sondan başa giden problemleri çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `"Bir sayının $3$ fazlasının $2$ katı $26$'dır. Sayı kaçtır?"\n\nBu sorunun zor yanı işlem değil, **dil**dir. Cümleyi doğru sırayla matematiğe çevirirsen geriye kolay bir denklem kalır.`,
      viz: { t: 'balance', left: '2 · (x + 3)', right: '26' },
    },
    {
      k: 'explain',
      text: `Bilinmeyen sayıya $x$ de. Sonra cümleyi parça parça çevir.\n\nBir sözün sonuna gelen "-ın/-in" eki bir sonraki işlemin neye uygulandığını söyler: "$3$ fazlası**nın** $2$ katı", $3$ fazlası alınmış sayının $2$ katıdır.`,
      viz: {
        t: 'table',
        head: ['Söz', 'Matematik'],
        rows: [
          ['bir sayı', '$x$'],
          ['$3$ fazlası', '$x + 3$'],
          ['$3$ fazlasının $2$ katı', '$2(x + 3)$'],
          ['$2$ katının $3$ fazlası', '$2x + 3$'],
          ['yarısı', '$\\frac{x}{2}$'],
        ],
      },
      rule: `Sözdeki sıra işlem sırasıdır: "$3$ fazlasının $2$ katı" $= 2(x + 3)$, "$2$ katının $3$ fazlası" $= 2x + 3$.`,
    },
    {
      k: 'explain',
      text: `Sıra neden önemli? Aynı sayı ile iki cümleyi dene. Sürgüyü oynat: iki sonuç hiç eşit çıkmaz.\n\nÇünkü birinde $3$ de $2$ ile çarpılır, öbüründe çarpılmaz. Fark hep $3$'tür.`,
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: 1, max: 12, value: 5 },
        view: (x) => ({
          t: 'table',
          head: ['Cümle', 'Hesap', 'Sonuç'],
          rows: [
            ['$3$ fazlasının $2$ katı', `$2(${x} + 3)$`, `$${2 * (x + 3)}$`],
            ['$2$ katının $3$ fazlası', `$2 \\cdot ${x} + 3$`, `$${2 * x + 3}$`],
          ],
        }),
        caption: (x) => `$x = ${x}$ için sonuçlar $${2 * (x + 3)}$ ve $${2 * x + 3}$. Fark: $3$.`,
      },
    },
    {
      k: 'quiz',
      text: `Bir sayının $4$ eksiğinin $3$ katı, aynı sayının $2$ katından $5$ fazladır. Bu sayı kaçtır?`,
      options: ['$9$', '$22$', '$17$', '$7$', '$12$'],
      answer: 2,
      why: `$3(x - 4) = 2x + 5$, yani $3x - 12 = 2x + 5$ ve $x = 17$. $9$, parantezi unutup $3x - 4$ yazınca çıkar. $22$, $2(x + 5)$ yazınca çıkar.`,
    },
    {
      k: 'explain',
      text: `Kesir problemlerinde bütüne, **paydaların EKOK'u** kadar eşit parça de. Böylece her kesir tam sayıda parça olur.\n\nÖrnek: "Önce $\\frac{1}{3}$'i, sonra kalanın $\\frac{1}{4}$'i harcanıyor." Bütün $12$ parça: önce $4$ parça gider, $8$ kalır. Kalanın $\\frac{1}{4}$'i $2$ parçadır.`,
      viz: { t: 'grid', w: 12, h: 1, rects: [{ x: 0, y: 0, w: 4, h: 1, tone: 'err', label: '1/3' }, { x: 4, y: 0, w: 2, h: 1, tone: 'warn', label: '1/4' }, { x: 6, y: 0, w: 6, h: 1, tone: 'ok', label: 'kalan' }] },
      rule: `"Kalanın $\\frac{a}{b}$'si" bütünün değil, o anda kalan kısmın kesridir. Bütüne paydaların EKOK'u kadar parça de.`,
    },
    {
      k: 'example',
      text: `Bir öğrenci kitabının önce $\\frac{1}{3}$'ini, sonra kalanın $\\frac{1}{4}$'ini okuyor. Geriye $60$ sayfa kalıyor. Kitap kaç sayfadır?`,
      lines: [
        `Paydalar $3$ ve $4$. Kitaba $12$ eşit parça de.`,
        `Önce $\\frac{1}{3}$: $4$ parça okunur. Kalan $8$ parça.`,
        `Sonra kalanın $\\frac{1}{4}$'i: $8$'in $\\frac{1}{4}$'i $2$ parça. Kalan $6$ parça.`,
        `$6$ parça $60$ sayfa, yani $1$ parça $10$ sayfa.`,
        `Kitap $12 \\cdot 10 = 120$ sayfa.`,
        `Denetle: $120 \\to 80 \\to 60$. Doğru.`,
      ],
    },
    {
      k: 'explain',
      text: `Bazı problemler sonucu verir, başlangıcı sorar. O zaman **sondan başa** git: her işlemin tersini, ters sırayla yap.\n\nNeden ters sıra? Giyinirken önce çorap, sonra ayakkabı giyersin. Çıkarırken önce ayakkabıyı çıkarırsın.`,
      viz: {
        t: 'table',
        head: ['İleri', 'Geri'],
        rows: [
          ['$x$, $5$ ekle', '$10 = 15 - 5$'],
          ['$3$ ile çarp', '$15 = 45 \\div 3$'],
          ['$4$ çıkar: $41$', '$45 = 41 + 4$'],
        ],
      },
      rule: `Sondan başa giderken her işlemin tersini ters sırayla uygula: ekleme yerine çıkarma, çarpma yerine bölme.`,
    },
    {
      k: 'input',
      text: `Ece parasının yarısını harcadı. Sonra $20$ TL daha harcadı. Sonra kalan parasının $\\frac{1}{3}$'ini harcadı ve $40$ TL'si kaldı. Ece'nin başta kaç TL'si vardı?`,
      answer: 160,
      unit: 'TL',
      hints: [`Sondan başla. Son harcamadan sonra kalanın $\\frac{2}{3}$'si $40$ TL'dir.`, `Son harcamadan önce $60$ TL vardı. $20$ TL'yi geri ekle, sonra iki katını al.`],
      solution: `$40$, kalanın $\\frac{2}{3}$'si: önce $60$ TL vardı. $60 + 20 = 80$. $80$, paranın yarısı: başta $160$ TL. Denetim: $160 \\to 80 \\to 60 \\to 40$.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `En sık hata, "kalanın $\\frac{1}{2}$'si"ni bütünün $\\frac{1}{2}$'si gibi almaktır.\n\nBütün $10$ parça olsun. Önce $\\frac{2}{5}$'i, yani $4$ parça gider; $6$ kalır. Kalanın yarısı $3$ parçadır, $5$ değil.`,
      viz: { t: 'frac', items: [{ n: 6, d: 10, label: 'kalan: 6/10', tone: 'ok' }, { n: 3, d: 10, label: 'kalanın yarısı: 3/10', tone: 'warn' }] },
    },
    {
      k: 'quiz',
      text: `Bir depodaki suyun $\\frac{2}{5}$'i kullanılıyor. Sonra kalan suyun yarısı kullanılıyor. Depoda başlangıçtaki suyun kaçta kaçı kalır?`,
      options: ['$\\frac{1}{10}$', '$\\frac{3}{10}$', '$\\frac{7}{10}$', '$\\frac{1}{2}$', '$\\frac{1}{5}$'],
      answer: 1,
      why: `İlk kullanımdan sonra $\\frac{3}{5}$ kalır. Bunun yarısı da kalır: $\\frac{3}{5} \\cdot \\frac{1}{2} = \\frac{3}{10}$. $\\frac{1}{10}$, ikinci kesri bütünden düşünce çıkar; $\\frac{7}{10}$ kullanılan kısımdır.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1650 dolayı',
      who: 'Kâtip Ahmes',
      text: `Mısırlı kâtip Ahmes'in Rhind papirüsünde şu soru var: "Bir miktar ile onun yedide biri toplanınca $19$ ediyor. Miktar kaçtır?"\n\nAhmes önce $7$'yi dener: $7 + 1 = 8$. $19$ için sonucu $\\frac{19}{8}$ katına büyütür. Bu, denklem yazılmadan önceki çözüm yoluydu.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Bütçe yaparken "maaşın üçte biri kiraya, kalanın dörtte biri faturalara" diye hesaplarsın.\n\nBir tarif yarıya indirilirken, bir indirim kuponu sepete uygulanırken de aynı kesir dili kullanılır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Sözdeki sırayı koru: "$3$ fazlasının $2$ katı" $= 2(x + 3)$.\n- Kesir problemlerinde bütüne paydaların EKOK'u kadar parça de.\n- Sonuç verilmişse sondan başa git: ters işlem, ters sıra.\n\nKarıştırma: "kalanın $\\frac{1}{2}$'si" ile "bütünün $\\frac{1}{2}$'si" farklıdır.`,
    },
  ],
  gens: [
    // words → equation
    (r, lv) => {
      if (lv === 1) {
        const x = r.int(3, 30);
        const a = r.int(2, 12);
        const b = r.int(2, 6);
        const up = r.bool() || x <= a;
        const c = b * (up ? x + a : x - a);
        const sgnTxt = up ? '+' : '-';
        return numQ({
          text: `Bir sayının $${a}$ ${up ? 'fazlasının' : 'eksiğinin'} $${b}$ katı ${nk(c, 'dir')}. Bu sayı kaçtır?`,
          ans: x,
          wrong: goodWrong([up ? x - 2 * a : x + 2 * a, c / b, (c - (up ? a : -a)) / b, b * x]),
          sol: [`Sayıya $x$ de. Önce $${a}$ ${up ? 'ekle' : 'çıkar'}, sonra $${b}$ ile çarp: $${b}(x ${sgnTxt} ${a}) = ${c}$`, `İki tarafı ${nk(b, 'e')} böl: $x ${sgnTxt} ${a} = ${c / b}$`, `Yanıt: $x = ${x}$`],
        });
      }
      if (lv === 2) {
        const [x, a, b, c, d] = find(() => {
          const x = r.int(5, 30);
          const a = r.int(1, 9);
          const b = r.int(3, 6);
          const c = r.int(2, b - 1);
          const d = b * (x - a) - c * x;
          return d >= 1 && x > a ? [x, a, b, c, d] : null;
        });
        const k = b - c;
        return numQ({
          text: `Bir sayının $${a}$ eksiğinin $${b}$ katı, aynı sayının $${c}$ katından $${d}$ fazladır. Bu sayı kaçtır?`,
          ans: x,
          wrong: goodWrong([(a + d) / k, (a * b + c * d) / k, (a * b - d) / k, x + a]),
          sol: [`Denklem: $${b}(x - ${a}) = ${c}x + ${d}$`, `Parantezi aç: $${b}x - ${a * b} = ${c}x + ${d}$`, `$x$'leri sola, sayıları sağa topla: $${cx(k)}x = ${a * b + d}$`, ...(k === 1 ? [] : [`İki tarafı ${nk(k, 'e')} böl: $x = ${x}$`]), `Yanıt: $${x}$`],
        });
      }
      const [p, q] = r.pick([
        [2, 3],
        [3, 4],
        [4, 5],
        [2, 4],
        [3, 6],
        [4, 6],
        [2, 6],
        [6, 8],
      ]);
      const m = r.int(1, 9);
      const n = r.int(1, 9);
      const L = lcm(p, q);
      const x = ((m + n) * p * q) / (q - p);
      return numQ({
        text: `Bir sayının ${fk(1, p, 'in')} $${m}$ eksiği, aynı sayının ${fk(1, q, 'in')} $${n}$ fazlasına eşittir. Bu sayı kaçtır?`,
        ans: x,
        wrong: goodWrong([(Math.abs(n - m) * p * q) / (q - p), (m + n) * L, (m + n) * (q - p), x / 2, x + L]),
        sol: [
          `Denklem: $\\frac{x}{${p}} - ${m} = \\frac{x}{${q}} + ${n}$`,
          `Paydaları atmak için iki tarafı EKOK$(${p}, ${q}) = ${L}$ ile çarp: $${cx(L / p)}x - ${m * L} = ${cx(L / q)}x + ${n * L}$`,
          `$x$'leri sola, sayıları sağa topla: $${cx(L / p - L / q)}x = ${(m + n) * L}$`,
          `Yanıt: $x = ${x}$`,
        ],
      });
    },
    // the remaining part
    (r, lv) => {
      const book = r.bool();
      const name = r.pick(NAMES);
      const what = book ? 'kitabının' : 'parasının';
      const did = book ? 'okudu' : 'harcadı';
      const unit = book ? 'sayfa' : 'TL';
      const leftTxt = (R: number) => (book ? `Okunmamış $${tex(R)}$ sayfa kaldı.` : `Geriye $${tex(R)}$ TL'si kaldı.`);
      const ask = book ? 'Kitap kaç sayfadır?' : `${name}${sx(name, 'in')} başta kaç TL'si vardı?`;
      const pair = () =>
        r.pick([
          [1, 2],
          [1, 3],
          [2, 3],
          [1, 4],
          [3, 4],
          [1, 5],
          [2, 5],
          [3, 5],
          [1, 6],
          [5, 6],
        ]);
      if (lv === 1) {
        const [a, b] = pair();
        const u = r.int(2, 15) * (book ? 5 : 10);
        const T = b * u;
        const R = (b - a) * u;
        return numQ({
          text: `${name}, ${what} ${fk(a, b, 'i')} ${did}. ${leftTxt(R)} ${ask}`,
          ans: T,
          unit,
          wrong: goodWrong([(R * b) / a, R + (R * a) / b, R * b, a * u]),
          sol: [`${fk(a, b)} gitti; geriye ${fk(b - a, b)} kaldı.`, `${fk(b - a, b)} $= ${tex(R)}$ ise $\\frac{1}{${b}}$ $= ${tex(u)}$`, `Bütün: $${b} \\cdot ${tex(u)} = ${tex(T)}$ ${unit}`],
        });
      }
      if (lv === 2) {
        const [[a1, b1], [a2, b2]] = find(() => {
          const p1 = pair();
          const p2 = pair();
          return p1[1] !== p2[1] || p1[0] !== p2[0] ? [p1, p2] : null;
        });
        const u = r.int(1, 6) * (book ? 2 : 5);
        const T = b1 * b2 * u;
        const after1 = (T * (b1 - a1)) / b1;
        const R = (after1 * (b2 - a2)) / b2;
        const wholeWrong = R / (1 - a1 / b1 - a2 / b2);
        return numQ({
          text: `${name}, ${what} önce ${fk(a1, b1, 'i')}, sonra kalanın ${fk(a2, b2, 'i')} ${did}. ${leftTxt(R)} ${ask}`,
          ans: T,
          unit,
          wrong: goodWrong([wholeWrong, (R * b2) / (b2 - a2), T / 2, T + b1 * b2]),
          sol: [
            `Bütüne $${b1} \\cdot ${b2} = ${b1 * b2}$ parça de.`,
            `Önce ${fk(a1, b1)}: $${(b1 * b2 * a1) / b1}$ parça gider, $${(b1 * b2 * (b1 - a1)) / b1}$ parça kalır.`,
            `Sonra kalanın ${fk(a2, b2)}: $${((b2 * (b1 - a1)) * a2) / b2}$ parça gider, $${(b1 - a1) * (b2 - a2)}$ parça kalır.`,
            `$${(b1 - a1) * (b2 - a2)}$ parça $${tex(R)}$ ise $1$ parça $${tex(u)}$`,
            `Bütün: $${b1 * b2} \\cdot ${tex(u)} = ${tex(T)}$ ${unit}`,
          ],
        });
      }
      // halves, a fixed amount, then a part of the rest
      const [a1, b1] = r.pick([
        [1, 2],
        [2, 3],
        [3, 4],
      ]);
      const [a2, b2] = r.pick([
        [1, 3],
        [1, 4],
        [2, 5],
        [1, 5],
        [3, 5],
      ]);
      const t = r.int(1, 8) * 5;
      const K = r.int(1, 6) * 10;
      const R = (b2 - a2) * t;
      const before3 = b2 * t;
      const before2 = before3 + K;
      const T = before2 * b1;
      return numQ({
        text: `${name}, parasının önce ${fk(a1, b1, 'i')} harcadı. Sonra $${K}$ TL daha harcadı. En son kalan parasının ${fk(a2, b2, 'i')} harcadı ve $${tex(R)}$ TL'si kaldı. ${name}${sx(name, 'in')} başta kaç TL'si vardı?`,
        ans: T,
        unit: 'TL',
        wrong: goodWrong([before3 * b1, before2, ((R * b1) / (b1 - a1) + K) * b2 / (b2 - a2), T + K * b1, T - K]),
        sol: [
          `Sondan başla. $${tex(R)}$ TL, kalanın ${fk(b2 - a2, b2)}: son harcamadan önce $${tex(before3)}$ TL vardı.`,
          `$${K}$ TL'yi geri ekle: $${tex(before3)} + ${K} = ${tex(before2)}$`,
          `$${tex(before2)}$ TL, paranın ${fk(b1 - a1, b1)}: başta $${tex(before2)} \\cdot ${b1} = ${tex(T)}$ TL`,
        ],
      });
    },
    // backwards
    (r, lv) => {
      const name = r.pick(NAMES);
      const n = lv === 1 ? 2 : 3;
      const kinds = lv === 1 ? r.shuffle<Op['kind']>(['+', '*']) : r.shuffle<Op['kind']>(['+', '-', '*', '/']).slice(0, 3);
      const [x, ops, res] = find(() => {
        const x = r.int(2, 25);
        let v = x;
        const ops: Op[] = [];
        for (const kind of kinds.slice(0, n)) {
          const k = kind === '*' || kind === '/' ? r.int(2, 5) : r.int(2, 15);
          if (kind === '/' && v % k !== 0) return null;
          if (kind === '-' && v - k < 1) return null;
          ops.push({ kind, k });
          v = fwd(v, { kind, k });
        }
        const mul = ops.find((o) => o.kind === '*');
        const div = ops.find((o) => o.kind === '/');
        if (mul && div && mul.k === div.k) return null;
        return v > 0 && v < 500 ? ([x, ops, v] as [number, Op[], number]) : null;
      });
      // the typical mistake: the inverse operations in the forward order
      let wrongOrder = res;
      for (const o of ops) wrongOrder = back(wrongOrder, o);
      const steps = [...ops].reverse();
      let v = res;
      const sol: string[] = [`Sondan başla: $${tex(res)}$`];
      for (const o of steps) {
        const nv = back(v, o);
        sol.push(`${backText(o).replace(/^./, (c) => c.toLocaleUpperCase('tr'))}: $${tex(nv)}$`);
        v = nv;
      }
      sol.push(`Yanıt: $${tex(x)}$`);
      return numQ({
        text: `${name} aklından bir sayı tuttu. Bu sayıyla sırasıyla şunları yaptı: ${ops.map(opText).join(', ')}. Sonuç $${tex(res)}$ oldu. ${name}${sx(name, 'in')} tuttuğu sayı kaçtır?`,
        ans: x,
        wrong: goodWrong([wrongOrder, res - x, x + 1, x - 1, x + 2]),
        sol,
      });
    },
  ],
};

// ---------------------------------------------------------------- Yaş problemleri
const yasProblem: Lesson = {
  id: 'tyt-yas-problem',
  goal: 'Yaş problemlerini tabloyla modelleyip t yıl önce ve sonra için denklem kurabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Ece $12$, annesi $40$ yaşında. Annesinin yaşı ne zaman Ece'nin yaşının $3$ katı olur?\n\nTahminle bulmak zor. Yıllar geçince ikisi de yaşlanır. Bu değişimi düzenli yazmak için bir **tablo** gerekir.`,
      viz: { t: 'table', head: ['', 'Bugün', '$t$ yıl sonra'], rows: [['Ece', '$12$', '$12 + t$'], ['Anne', '$40$', '$40 + t$']] },
    },
    {
      k: 'explain',
      text: `Zaman herkes için aynı hızla geçer. $t$ yıl sonra **herkesin** yaşı $t$ artar. $t$ yıl önce herkesin yaşı $t$ azalır.\n\nEce'nin örneğinde: $40 + t = 3(12 + t)$. Buradan $40 + t = 36 + 3t$, yani $t = 2$. İki yıl sonra $42 = 3 \\cdot 14$ olur.`,
      viz: { t: 'table', head: ['', '$t$ yıl önce', 'Bugün', '$t$ yıl sonra'], rows: [['Ece', '$12 - t$', '$12$', '$12 + t$'], ['Anne', '$40 - t$', '$40$', '$40 + t$']] },
      rule: `$t$ yıl sonra her kişinin yaşı $t$ artar, $t$ yıl önce $t$ azalır.`,
    },
    {
      k: 'explain',
      text: `İki kişinin yaşına hep aynı sayı eklenir. Bu yüzden **yaş farkı hiç değişmez**.\n\nOran ise değişir. Sürgüyü oynat: fark hep $28$, ama annenin yaşı Ece'nin yaşının kaç katı, o küçülür.`,
      viz: {
        t: 'dyn',
        param: { label: '$t$ (yıl sonra)', min: 0, max: 30, value: 2 },
        view: (t) => ({ t: 'chart', kind: 'bar', data: [{ label: 'Ece', value: 12 + t }, { label: 'Anne', value: 40 + t }], unit: 'yaş' }),
        caption: (t) => `Ece $${12 + t}$, anne $${40 + t}$. Fark: $28$. Oran: $${tex(Math.round(((40 + t) / (12 + t)) * 100) / 100)}$`,
      },
      rule: `İki kişinin yaş farkı hiç değişmez; yaşlarının oranı ise değişir.`,
    },
    {
      k: 'quiz',
      text: `Ayşe $8$, ablası $15$ yaşındadır. Ayşe $20$ yaşına geldiğinde ablası kaç yaşında olur?`,
      options: ['$35$', '$27$', '$37{,}5$', '$28$', '$32$'],
      answer: 1,
      why: `Yaş farkı $15 - 8 = 7$ ve değişmez. $20 + 7 = 27$. $37{,}5$ orantı kurunca çıkar; yaşlar orantılı artmaz. $35$, $15$ ile $20$'yi toplar.`,
    },
    {
      k: 'explain',
      text: `Tablo yöntemi: kişileri satırlara, zamanları sütunlara yaz. Tek bir bilinmeyen seç; genelde küçüğün bugünkü yaşına $x$ de.\n\nBütün kutuları bu $x$ ile doldur. Sonra sorudaki cümleyi iki kutu arasında bir denkleme çevir.`,
      viz: { t: 'table', head: ['', 'Bugün', '$6$ yıl sonra'], rows: [['Kız', '$x$', '$x + 6$'], ['Anne', '$4x$', '$4x + 6$']] },
      rule: `Yaş probleminde kişileri satıra, zamanları sütuna yaz; bütün kutuları tek bilinmeyenle doldur.`,
    },
    {
      k: 'example',
      text: `Bir annenin yaşı kızının yaşının $4$ katıdır. $6$ yıl sonra annenin yaşı kızının yaşının $3$ katı olacaktır. Kızın bugünkü yaşı kaçtır?`,
      viz: { t: 'table', head: ['', 'Bugün', '$6$ yıl sonra'], rows: [['Kız', '$x$', '$x + 6$'], ['Anne', '$4x$', '$4x + 6$']] },
      lines: [
        `Kızın bugünkü yaşı $x$, annenin $4x$.`,
        `$6$ yıl sonra: kız $x + 6$, anne $4x + 6$.`,
        `Cümle: $4x + 6 = 3(x + 6)$`,
        `Parantezi aç: $4x + 6 = 3x + 18$`,
        `$x = 12$. Anne $48$ yaşında.`,
        `Denetle: $6$ yıl sonra $54 = 3 \\cdot 18$. Doğru.`,
      ],
    },
    {
      k: 'input',
      text: `Bir baba $38$, oğlu $10$ yaşındadır. Kaç yıl sonra babanın yaşı oğlunun yaşının $3$ katı olur?`,
      answer: 4,
      unit: 'yıl',
      hints: [`$t$ yıl sonra: baba $38 + t$, oğul $10 + t$.`, `Denklem: $38 + t = 3(10 + t)$.`],
      solution: `$38 + t = 30 + 3t$, yani $2t = 8$ ve $t = 4$. Denetim: $42 = 3 \\cdot 14$.`,
    },
    {
      k: 'explain',
      text: `Kısa yol: büyüğün yaşı küçüğün $k$ katı olduğunda büyük $k$ parça, küçük $1$ parçadır. Fark $k - 1$ parça eder.\n\nBaba ile oğulda fark $28$. $3$ katı olunca $2$ parça $= 28$, yani oğul $14$ yaşında olur: $4$ yıl sonra.`,
      viz: { t: 'grid', w: 12, h: 3, rects: [{ x: 0, y: 2, w: 12, h: 1, tone: 'info', label: 'Baba: 3 parça' }, { x: 0, y: 0, w: 4, h: 1, tone: 'ok', label: 'Oğul' }, { x: 4, y: 0, w: 8, h: 1, tone: 'warn', label: 'Fark: 2 parça' }] },
      rule: `Büyüğün yaşı küçüğün $k$ katı olduğu anda yaş farkı, küçüğün o andaki yaşının $(k - 1)$ katıdır.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Toplam yaşta tuzak var. $t$ yıl sonra **her** kişi $t$ yaş büyür. Üç kişinin yaşları toplamı $3t$ artar, $t$ değil.\n\nTuzağın kaynağı: toplamı tek bir kişi gibi düşünmek.`,
      rule: `$n$ kişinin yaşları toplamı $t$ yıl sonra $n \\cdot t$ artar, $t$ yıl önce $n \\cdot t$ azalır.`,
    },
    {
      k: 'quiz',
      text: `Bir anne ile iki çocuğunun bugünkü yaşları toplamı $52$'dir. $4$ yıl önce yaşları toplamı kaçtı?`,
      options: ['$48$', '$40$', '$44$', '$36$', '$56$'],
      answer: 1,
      why: `Üç kişinin her biri $4$ yaş küçüktü: toplam $3 \\cdot 4 = 12$ azalır. $52 - 12 = 40$. $48$, toplamı tek kişi gibi düşünür; $44$ yalnız iki kişiyi sayar.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MS 250 dolayı',
      who: 'Diophantos',
      text: `Diophantos'un ömrü bir bilmeceyle anlatılır: çocukluğu ömrünün $\\frac{1}{6}$'i, gençliği $\\frac{1}{12}$'i sürdü. $\\frac{1}{7}$'i sonra evlendi, $5$ yıl sonra oğlu doğdu. Oğlu babasının ömrünün yarısı kadar yaşadı; Diophantos ondan $4$ yıl sonra öldü. Denklem $84$ yıl verir.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Bugün $10$ yaşında olan çocuklar $8$ yıl sonra üniversite çağına gelir. Okul ve yurt planı bu hesapla yapılır.\n\nEmeklilik planında da "kaç yıl sonra kaç yaşında olacağım?" sorusu aynı tabloyla yanıtlanır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $t$ yıl sonra herkes $t$ yaş büyür; yaş farkı değişmez.\n- Tablo kur: kişiler satıra, zamanlar sütuna; tek bilinmeyen.\n- $k$ katı olduğunda fark, küçüğün yaşının $(k - 1)$ katıdır.\n\nKarıştırma: $n$ kişinin toplam yaşı $t$ yılda $n \\cdot t$ artar, $t$ değil.`,
    },
  ],
  gens: [
    // when is one age k times the other
    (r, lv) => {
      const [a, b] = r.shuffle(NAMES).slice(0, 2);
      if (lv === 1) {
        const [k, s, t] = find(() => {
          const k = r.int(2, 4);
          const s = r.int(6, 16);
          const t = r.int(2, 10);
          return s - t >= 1 ? [k, s, t] : null;
        });
        const young = s - t;
        const old = k * s - t;
        return numQ({
          text: `${a} $${young}$, ${b} $${old}$ yaşındadır. Kaç yıl sonra ${b}${sx(b, 'in')} yaşı ${a}${sx(a, 'in')} yaşının $${k}$ katı olur?`,
          ans: t,
          unit: 'yıl',
          wrong: goodWrong([s, old - young, k * s, t + k]),
          sol: [`$t$ yıl sonra: ${a} $${young} + t$, ${b} $${old} + t$`, `Denklem: $${old} + t = ${k}(${young} + t)$`, `Parantezi aç: $${old} + t = ${k * young} + ${k}t$`, `$${k - 1 === 1 ? '' : k - 1}t = ${old - k * young}$`, `Yanıt: $t = ${t}$ yıl`],
        });
      }
      if (lv === 2) {
        const [x, m, k, t] = find(() => {
          const x = r.int(3, 15);
          const k = r.int(2, 3);
          const m = r.int(k + 1, 6);
          const t = (x * (m - k)) / (k - 1);
          return isInt(t) && t >= 2 && t <= 24 && m * x <= 60 ? [x, m, k, t] : null;
        });
        return numQ({
          text: `Bir annenin yaşı kızının yaşının $${m}$ katıdır. $${t}$ yıl sonra annenin yaşı kızının yaşının $${k}$ katı olacaktır. Kızın bugünkü yaşı kaçtır?`,
          ans: x,
          wrong: goodWrong([m * x, x + t, t, (k * t) / (m - k), x * 2]),
          sol: [`Kız $x$, anne $${m}x$.`, `$${t}$ yıl sonra: kız $x + ${t}$, anne $${m}x + ${t}$`, `Denklem: $${m}x + ${t} = ${k}(x + ${t})$`, `$${m}x + ${t} = ${k}x + ${k * t}$`, `$${cx(m - k)}x = ${(k - 1) * t}$${m - k === 1 ? '' : `, yani $x = ${x}$`}`],
        });
      }
      // a father and two children: the children's total grows 2t
      const [S, k, n] = find(() => {
        const S = r.int(4, 20);
        const k = r.int(2, 4);
        const n = S * (k - 1);
        return n >= 3 && n <= 30 && k * S >= 26 && k * S <= 55 ? [S, k, n] : null;
      });
      return numQ({
        text: `Bir babanın yaşı iki çocuğunun yaşları toplamının $${k}$ katıdır. $${n}$ yıl sonra babanın yaşı iki çocuğunun yaşları toplamına eşit olacaktır. Babanın bugünkü yaşı kaçtır?`,
        ans: k * S,
        wrong: goodWrong([S, k * S + n, (k * n) / (k - 1) / 2, k * S - n, n * k]),
        sol: [`Çocukların yaşları toplamı $x$, babanın yaşı $${k}x$.`, `$${n}$ yıl sonra çocukların toplamı $x + 2 \\cdot ${n}$ olur: iki çocuk da büyür.`, `Denklem: $${k}x + ${n} = x + ${2 * n}$`, `$${cx(k - 1)}x = ${n}$${k - 1 === 1 ? '' : `, yani $x = ${S}$`}`, `Baba: $${k} \\cdot ${S} = ${k * S}$`],
      });
    },
    // the difference and the total
    (r, lv) => {
      const [a, b] = r.shuffle(NAMES).slice(0, 2);
      if (lv === 1) {
        const ya = r.int(3, 20);
        const d = r.int(2, 12);
        const yb = ya + d;
        const later = ya + r.int(3, 20);
        return numQ({
          text: `${a} $${ya}$, ${b} $${yb}$ yaşındadır. ${a} $${later}$ yaşına geldiğinde ${b} kaç yaşında olur?`,
          ans: later + d,
          wrong: goodWrong([yb + later, (yb * later) / ya, later - d, later + d + 1, later]),
          sol: [`Yaş farkı: $${yb} - ${ya} = ${d}$. Fark değişmez.`, `${b}: $${later} + ${d} = ${later + d}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(3, 6);
        const T = r.int(20, 40) * n;
        const t = r.int(2, 9);
        const before = r.bool();
        return numQ({
          text: `$${n}$ kardeşin bugünkü yaşları toplamı ${nk(T, 'dir')}. $${t}$ yıl ${before ? 'önce' : 'sonra'} yaşları toplamı kaç ${before ? 'idi' : 'olur'}?`,
          ans: before ? T - n * t : T + n * t,
          wrong: goodWrong(before ? [T - t, T - (n - 1) * t, T + n * t, T - n * t - n] : [T + t, T + (n - 1) * t, T - n * t, T + n * t + n]),
          sol: [`Her kardeş $${t}$ yaş ${before ? 'küçüktü' : 'büyür'}: toplam $${n} \\cdot ${t} = ${n * t}$ ${before ? 'azalır' : 'artar'}.`, `Yanıt: $${T} ${before ? '-' : '+'} ${n * t} = ${before ? T - n * t : T + n * t}$`],
        });
      }
      const [S, t, k, M] = find(() => {
        const S = r.int(10, 40);
        const t = r.int(2, 6);
        const k = r.int(2, 4);
        const M = k * (S - 2 * t) + t;
        return S - 2 * t >= 4 && M >= 26 && M <= 55 ? [S, t, k, M] : null;
      });
      const T = M + S;
      return numQ({
        text: `Bir anne ile iki çocuğunun bugünkü yaşları toplamı ${nk(T, 'dir')}. $${t}$ yıl önce annenin yaşı, çocuklarının yaşları toplamının $${k}$ katıydı. Annenin bugünkü yaşı kaçtır?`,
        ans: M,
        wrong: goodWrong([k * (S - t) + t, S, M - t, T - S + t, M + k]),
        sol: [`Anne $m$, çocukların toplamı $${T} - m$.`, `$${t}$ yıl önce: anne $m - ${t}$, çocukların toplamı $${T} - m - ${2 * t}$ (iki çocuk).`, `Denklem: $m - ${t} = ${k}(${T - 2 * t} - m)$`, `$m - ${t} = ${k * (T - 2 * t)} - ${k}m$`, `$${k + 1}m = ${k * (T - 2 * t) + t}$, yani $m = ${M}$`],
      });
    },
    // two people, sum and difference, "ben senin yaşındayken"
    (r, lv) => {
      const [a, b] = r.shuffle(NAMES).slice(0, 2);
      if (lv === 1) {
        const y = r.int(4, 20);
        const d = r.int(1, 12);
        return numQ({
          text: `İki kardeşin yaşları toplamı $${2 * y + d}$, yaşları farkı ${nk(d, 'dir')}. Büyük kardeş kaç yaşındadır?`,
          ans: y + d,
          wrong: goodWrong([y, 2 * y + d - d / 2, (2 * y + d) / 2, y + 2 * d, y + d + 1]),
          sol: [`Büyük $+$ küçük $= ${2 * y + d}$, büyük $-$ küçük $= ${d}$`, `İki denklemi topla: $2 \\cdot$ büyük $= ${2 * y + 2 * d}$`, `Büyük kardeş: $${y + d}$`],
        });
      }
      if (lv === 2) {
        const [y, k, t, big] = find(() => {
          const y = r.int(4, 15);
          const k = r.int(2, 3);
          const t = r.int(1, 10);
          const big = k * (y + t) - t;
          return big > y + 1 && big <= 45 ? [y, k, t, big] : null;
        });
        const S = y + big;
        return numQ({
          text: `${a} ile kendisinden büyük olan ${b}${sx(b, 'in')} yaşları toplamı ${nk(S, 'dir')}. $${t}$ yıl sonra ${b}${sx(b, 'in')} yaşı ${a}${sx(a, 'in')} yaşının $${k}$ katı olacaktır. ${a} bugün kaç yaşındadır?`,
          ans: y,
          wrong: goodWrong([y + t, big, (S - t) / (k + 1), S / (k + 1), y + 1]),
          sol: [`${a} $x$, ${b} $${S} - x$.`, `$${t}$ yıl sonra: ${a} $x + ${t}$, ${b} $${S + t} - x$`, `Denklem: $${S + t} - x = ${k}(x + ${t})$`, `$${S + t - k * t} = ${k + 1}x$`, `Yanıt: $x = ${y}$`],
        });
      }
      const d = r.int(3, 10);
      const young0 = r.int(3, 15);
      const Y = young0 + d;
      const O = Y + d;
      const fut = O + d;
      return numQ({
        text: `${b}, ${a}${sx(a, 'e')} şöyle diyor: "Ben senin yaşındayken sen $${young0}$ yaşındaydın. Sen benim yaşıma geldiğinde ben $${fut}$ yaşında olacağım." ${b} bugün kaç yaşındadır?`,
        ans: O,
        wrong: goodWrong([Y, (young0 + fut) / 2, fut - young0, d, O + d]),
        sol: [`Yaş farkına $d$ de. Fark hiç değişmez.`, `${b} ${a}${sx(a, 'in')} yaşındayken: $d$ yıl önce. O zaman ${a} $${young0}$, bugün $${young0} + d$`, `${a} ${b}${sx(b, 'in')} yaşına gelince: $d$ yıl sonra. ${b} o zaman $${fut}$, bugün $${fut} - d$`, `Fark: $(${fut} - d) - (${young0} + d) = d$, yani $3d = ${fut - young0}$ ve $d = ${d}$`, `${b}: $${fut} - ${d} = ${O}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- İşçi ve havuz problemleri
/** filling time a, emptying time b (b > a): the pool fills in ab/(b - a) */
const POOLS: [number, number][] = [];
for (const a of range(2, 15)) for (const b of range(a + 1, 40)) if ((a * b) % (b - a) === 0 && (a * b) / (b - a) <= 60) POOLS.push([a, b]);

const isciProblem: Lesson = {
  id: 'tyt-isci-problem',
  goal: 'Birim zamanda yapılan işi kullanarak birlikte çalışma, havuz ve farklı kapasiteli işçi problemlerini çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Ali bir duvarı $6$ saatte, Ece $3$ saatte boyuyor. Birlikte kaç saatte boyarlar?\n\n$9$ saat olamaz: iki kişi tek kişiden yavaş olmaz. $4{,}5$ da olamaz: Ece tek başına $3$ saatte bitiriyor. Süreleri değil, başka bir şeyi toplamalıyız.`,
    },
    {
      k: 'explain',
      text: `İşin tamamına $1$ de. Ali işi $6$ saatte bitiriyorsa $1$ saatte işin $\\frac{1}{6}$'ini yapar. Buna **birim zamanda yapılan iş** denir.\n\nEce $1$ saatte $\\frac{1}{3}$'ini yapar.`,
      viz: { t: 'frac', items: [{ n: 1, d: 6, label: 'Ali: 1 saatte 1/6' }, { n: 1, d: 3, label: 'Ece: 1 saatte 1/3', tone: 'info' }] },
      rule: `Bir işi $a$ saatte bitiren biri $1$ saatte işin $\\frac{1}{a}$'ini yapar.`,
    },
    {
      k: 'explain',
      text: `Birlikte çalışınca saatlik işler toplanır: $\\frac{1}{6} + \\frac{1}{3} = \\frac{1}{6} + \\frac{2}{6} = \\frac{3}{6} = \\frac{1}{2}$.\n\nİkisi $1$ saatte işin yarısını yapar. İşin tamamı $2$ saatte biter.`,
      viz: { t: 'frac', items: [{ n: 1, d: 6, label: 'Ali' }, { n: 2, d: 6, label: 'Ece', tone: 'info' }, { n: 3, d: 6, label: 'Birlikte: 1/2', tone: 'ok' }] },
      rule: `Birlikte çalışmada saatlik işler toplanır: $\\frac{1}{a} + \\frac{1}{b} = \\frac{1}{t}$; $t$ birlikte bitirme süresidir.`,
    },
    {
      k: 'quiz',
      text: `Bir işi Can $12$ günde, Deniz $4$ günde bitiriyor. İkisi birlikte bu işi kaç günde bitirir?`,
      options: ['$8$', '$16$', '$3$', '$6$', '$\\frac{1}{3}$'],
      answer: 2,
      why: `$\\frac{1}{12} + \\frac{1}{4} = \\frac{4}{12} = \\frac{1}{3}$: bir günde işin $\\frac{1}{3}$'i biter, iş $3$ günde biter. $8$ ortalama, $16$ toplamdır; $\\frac{1}{3}$ süre değil, günlük iştir.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Birlikte bitirme süresi, **en hızlı** kişinin süresinden bile kısadır. Ortalama almak bu yüzden hep yanlıştır.\n\nİki kişi için kısa yol: $t = \\frac{a \\cdot b}{a + b}$. Sürgüyle Ece'nin süresini değiştir.`,
      viz: {
        t: 'dyn',
        param: { label: 'Ece (saat)', min: 2, max: 12, value: 3 },
        view: (b) => ({ t: 'chart', kind: 'bar', data: [{ label: 'Ali', value: 6 }, { label: 'Ece', value: b }, { label: 'Birlikte', value: Math.round(((6 * b) / (6 + b)) * 100) / 100 }], unit: 'saat' }),
        caption: (b) => `Birlikte: $\\frac{6 \\cdot ${b}}{6 + ${b}} = ${fr(6 * b, 6 + b)}$ saat. Bu, $${Math.min(6, b)}$ saatten kısa.`,
      },
      rule: `İki kişi için birlikte süre: $t = \\frac{a \\cdot b}{a + b}$. Bu süre ikisinin süresinden de kısadır.`,
    },
    {
      k: 'explain',
      text: `**Havuz** problemleri de iş problemidir. Dolduran musluk işi yapar; boşaltan musluk işi geri alır.\n\nBu yüzden boşaltan musluğun saatlik işi **eksi** yazılır.`,
      viz: { t: 'table', head: ['Musluk', 'Tek başına', '$1$ saatte'], rows: [['Dolduran', '$a$ saatte doldurur', '$+\\frac{1}{a}$'], ['Boşaltan', '$b$ saatte boşaltır', '$-\\frac{1}{b}$']] },
      rule: `Havuzda dolduranın işi artı, boşaltanın işi eksi yazılır: $\\frac{1}{a} - \\frac{1}{b} = \\frac{1}{t}$.`,
    },
    {
      k: 'example',
      text: `Bir musluk boş havuzu $6$ saatte dolduruyor. Alttaki musluk dolu havuzu $9$ saatte boşaltıyor. İkisi birlikte açılırsa boş havuz kaç saatte dolar?`,
      lines: [
        `Dolduran $1$ saatte: $+\\frac{1}{6}$`,
        `Boşaltan $1$ saatte: $-\\frac{1}{9}$`,
        `Birlikte: $\\frac{1}{6} - \\frac{1}{9} = \\frac{3}{18} - \\frac{2}{18} = \\frac{1}{18}$`,
        `Her saat havuzun $\\frac{1}{18}$'i dolar.`,
        `Havuz $18$ saatte dolar.`,
      ],
    },
    {
      k: 'input',
      text: `Bir işi Mert tek başına $10$ günde bitiriyor. Mert ile Zeynep birlikte aynı işi $6$ günde bitiriyor. Zeynep bu işi tek başına kaç günde bitirir?`,
      answer: 15,
      unit: 'gün',
      hints: [`Zeynep'in süresine $z$ de: $\\frac{1}{10} + \\frac{1}{z} = \\frac{1}{6}$.`, `$\\frac{1}{z} = \\frac{1}{6} - \\frac{1}{10}$. Paydaları $30$'da eşitle.`],
      solution: `$\\frac{1}{z} = \\frac{5}{30} - \\frac{3}{30} = \\frac{2}{30} = \\frac{1}{15}$. Zeynep işi $15$ günde bitirir.`,
    },
    {
      k: 'explain',
      text: `İşçilerin hızı farklı olabilir. "Usta, çıraktan $2$ kat hızlı" ise usta $1$ saatte $2$ birim, çırak $1$ birim iş yapar.\n\nAynı hızdaki işçilerde toplam iş $=$ işçi sayısı $\\cdot$ gün. $6$ işçi $10$ günde $60$ birim iş yapar; $4$ işçi bunu $15$ günde yapar.`,
      viz: { t: 'array', rows: 6, cols: 10, markRows: 4 },
      rule: `Aynı hızdaki işçilerde toplam iş $=$ işçi sayısı $\\cdot$ süre. İşçi sayısı artınca süre ters orantılı azalır.`,
    },
    {
      k: 'quiz',
      text: `Ali bir işi $12$ saatte, Ece $6$ saatte bitiriyor. İkisi $2$ saat birlikte çalıştıktan sonra Ali ayrılıyor. Kalan işi Ece kaç saatte bitirir?`,
      options: ['$4$', '$6$', '$3$', '$2$', '$5$'],
      answer: 2,
      why: `$2$ saatte $2(\\frac{1}{12} + \\frac{1}{6}) = \\frac{1}{2}$ biter. Kalan $\\frac{1}{2}$'yi Ece saatte $\\frac{1}{6}$ hızla $3$ saatte bitirir. $4$, Ece'nin süresinden $2$ çıkarınca çıkar.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 200 – MS 100 arası',
      who: 'Dokuz Bölüm (Çin)',
      text: `Çin'in "Dokuz Bölümde Matematik Sanatı" kitabında birkaç kanalla dolan bir havuz sorusu yer alır. Her kanal havuzu farklı sürede doldurur; hepsi birlikte açılınca süre sorulur.\n\nÇözüm bugünkü gibidir: her kanalın bir günde doldurduğu kısım toplanır.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Bir şantiye şefi, işi zamanında bitirmek için kaç işçi gerektiğini işçi $\\cdot$ gün hesabıyla bulur.\n\nBaraj ve su deposu işletmeleri, giren ve çıkan suyu havuz problemindeki gibi artı ve eksi yazarak doluluğu izler.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $a$ saatte biten işin $1$ saatlik kısmı $\\frac{1}{a}$'dır.\n- Birlikte çalışmada saatlik işler toplanır; boşaltan musluk eksi yazılır.\n- Toplam iş $=$ işçi sayısı $\\cdot$ süre.\n\nKarıştırma: süreler toplanmaz, saatlik işler toplanır.`,
    },
  ],
  gens: [
    // working together
    (r, lv) => {
      const [a, b] = r.shuffle(NAMES).slice(0, 2);
      if (lv === 1) {
        const t = r.int(2, 12);
        const ds = range(1, t).filter((p) => (t * t) % p === 0);
        const p = r.pick(ds);
        const x = t + p;
        const y = t + (t * t) / p;
        const unit = r.pick(['saatte', 'günde']);
        return numQ({
          text: `Bir işi ${a} tek başına $${x}$ ${unit}, ${b} tek başına $${y}$ ${unit} bitiriyor. İkisi birlikte bu işi kaç ${unit} bitirir?`,
          ans: t,
          wrong: goodWrong([(x + y) / 2, x + y, y - x, Math.min(x, y), t + 1]),
          sol: [`$1$ ${unit}: $\\frac{1}{${x}} + \\frac{1}{${y}} = ${fr(x + y, x * y)}$`, `İşin tamamı $${t}$ ${unit} biter.`],
        });
      }
      if (lv === 2) {
        const tri = r.pick([
          [2, 3, 6],
          [2, 4, 4],
          [3, 3, 3],
          [3, 6, 2],
          [4, 4, 2],
          [6, 2, 3],
          [6, 3, 2],
          [4, 2, 4],
        ]);
        const t = r.int(1, 6);
        const [x, y, z] = tri.map((v) => v * t);
        const c = r.pick(NAMES.filter((n) => n !== a && n !== b));
        return numQ({
          text: `Bir işi ${a} $${x}$ günde, ${b} $${y}$ günde bitiriyor. ${a}, ${b} ve ${c} birlikte aynı işi $${t}$ günde bitiriyor. ${c} bu işi tek başına kaç günde bitirir?`,
          ans: z,
          wrong: goodWrong([x + y - t, (x * y) / (x + y), 3 * t, x + y + t, z + t]),
          sol: [`${c}${sx(c, 'in')} süresine $z$ de: $\\frac{1}{${x}} + \\frac{1}{${y}} + \\frac{1}{z} = \\frac{1}{${t}}$`, `$\\frac{1}{z} = \\frac{1}{${t}} - ${fr(x + y, x * y)} = \\frac{1}{${z}}$`, `Yanıt: $${z}$ gün`],
        });
      }
      const [x, y, s, rest] = find(() => {
        const x = r.int(4, 24);
        const y = r.int(3, 20);
        const s = r.int(1, 5);
        const done = s * (1 / x + 1 / y);
        const rest = (1 - done) * y;
        return x !== y && done < 1 && isInt(rest) && rest >= 2 ? [x, y, s, Math.round(rest)] : null;
      });
      return numQ({
        text: `Bir işi ${a} $${x}$ saatte, ${b} $${y}$ saatte bitiriyor. İkisi birlikte $${s}$ saat çalıştıktan sonra ${a} ayrılıyor. Kalan işi ${b} kaç saatte bitirir?`,
        ans: rest,
        wrong: goodWrong([y - s, rest + s, x - s, (x * y) / (x + y), rest + 1]),
        sol: [`Birlikte $1$ saatte: $\\frac{1}{${x}} + \\frac{1}{${y}} = ${fr(x + y, x * y)}$`, `$${s}$ saatte: $${fr(s * (x + y), x * y)}$ biter. Kalan: $${fr(x * y - s * (x + y), x * y)}$`, `${b} saatte $\\frac{1}{${y}}$ yapar: $${fr(x * y - s * (x + y), x * y)} \\cdot ${y} = ${rest}$ saat`],
      });
    },
    // pools
    (r, lv) => {
      if (lv === 1) {
        const [a, b] = r.pick(POOLS);
        const t = (a * b) / (b - a);
        return numQ({
          text: `Bir musluk boş havuzu $${a}$ saatte dolduruyor. Alttaki musluk dolu havuzu $${b}$ saatte boşaltıyor. İki musluk birlikte açılırsa boş havuz kaç saatte dolar?`,
          ans: t,
          wrong: goodWrong([b - a, a + b, (a * b) / (a + b), t + a, t - 1]),
          sol: [`Dolduran: $+\\frac{1}{${a}}$, boşaltan: $-\\frac{1}{${b}}$`, `Birlikte $1$ saatte: $\\frac{1}{${a}} - \\frac{1}{${b}} = ${fr(b - a, a * b)}$`, `Havuz $${t}$ saatte dolar.`],
        });
      }
      if (lv === 2) {
        const [a, b, c, t] = find(() => {
          const a = r.int(2, 12);
          const b = r.int(2, 15);
          const c = r.int(3, 30);
          const rate = 1 / a + 1 / b - 1 / c;
          if (rate <= 0) return null;
          const t = 1 / rate;
          return a !== b && c !== a && c !== b && isInt(t) && t >= 2 && t <= 40 ? [a, b, c, Math.round(t)] : null;
        });
        return numQ({
          text: `$A$ musluğu boş havuzu $${a}$ saatte, $B$ musluğu $${b}$ saatte dolduruyor. $C$ musluğu dolu havuzu $${c}$ saatte boşaltıyor. Üç musluk birlikte açılırsa boş havuz kaç saatte dolar?`,
          ans: t,
          wrong: goodWrong([(a * b) / (a + b), 1 / (1 / a + 1 / b + 1 / c), a + b - c, t + c, t + 1]),
          sol: [`$1$ saatte: $\\frac{1}{${a}} + \\frac{1}{${b}} - \\frac{1}{${c}}$`, `Bu toplam $\\frac{1}{${t}}$ eder.`, `Havuz $${t}$ saatte dolar.`],
        });
      }
      const [a, b, s, total] = find(() => {
        const [a, b] = r.pick(POOLS);
        const s = r.int(1, a - 1);
        const after = (1 - s / a) / (1 / a - 1 / b);
        return isInt(after) ? [a, b, s, s + Math.round(after)] : null;
      });
      return numQ({
        text: `Bir musluk boş havuzu $${a}$ saatte dolduruyor. Alttaki musluk dolu havuzu $${b}$ saatte boşaltıyor. Önce dolduran musluk açılıyor. $${s}$ saat sonra alttaki musluk da açılıyor. Havuz, ilk musluk açıldıktan kaç saat sonra dolar?`,
        ans: total,
        wrong: goodWrong([(a * b) / (b - a), total - s, s + (a * b) / (b - a), total + 1, total - 1]),
        sol: [`$${s}$ saatte havuzun $${fr(s, a)}$ dolar. Kalan: $${fr(a - s, a)}$`, `İki musluk birlikte $1$ saatte: $\\frac{1}{${a}} - \\frac{1}{${b}} = ${fr(b - a, a * b)}$`, `Kalan kısım $${fr(a - s, a)} \\div ${fr(b - a, a * b)} = ${total - s}$ saatte dolar.`, `Toplam: $${s} + ${total - s} = ${total}$ saat`],
      });
    },
    // workers with different capacities
    (r, lv) => {
      if (lv === 1) {
        const [n, d, m] = find(() => {
          const n = r.int(2, 12);
          const d = r.int(2, 20);
          const m = r.int(2, 15);
          return m !== n && (n * d) % m === 0 && (n * d) / m !== d ? [n, d, m] : null;
        });
        return numQ({
          text: `$${n}$ işçi bir işi $${d}$ günde bitiriyor. Aynı hızda çalışan $${m}$ işçi bu işi kaç günde bitirir?`,
          ans: (n * d) / m,
          wrong: goodWrong([(d * m) / n, d + n - m, n * d, d - n + m, (n * d) / m + 1]),
          sol: [`Toplam iş: $${n} \\cdot ${d} = ${n * d}$ işçi-gün`, `$${m}$ işçi: $${n * d} \\div ${m} = ${(n * d) / m}$ gün`],
        });
      }
      if (lv === 2) {
        const k = r.int(2, 4);
        const a = (k + 1) * r.int(1, 6);
        const t = (k * a) / (k + 1);
        return numQ({
          text: `Bir usta, bir çıraktan $${k}$ kat hızlı çalışıyor. Usta bir işi tek başına $${a}$ günde bitiriyor. Usta ile çırak birlikte bu işi kaç günde bitirir?`,
          ans: t,
          wrong: goodWrong([a / 2, (a + k * a) / 2, k * a, a / k, a - 1]),
          sol: [`Çırak $${k}$ kat yavaş: işi $${k * a}$ günde bitirir.`, `$1$ günde: $\\frac{1}{${a}} + \\frac{1}{${k * a}} = ${fr(k + 1, k * a)}$`, `Birlikte: $${fr(k * a, k + 1)} = ${tex(t)}$ gün`],
        });
      }
      const [n, D, d, m, rest] = find(() => {
        const n = r.int(3, 12);
        const D = r.int(8, 30);
        const d = r.int(2, D - 2);
        const m = r.int(1, 10);
        const rest = (n * (D - d)) / (n + m);
        return isInt(rest) && rest >= 1 ? [n, D, d, m, rest] : null;
      });
      return numQ({
        text: `$${n}$ işçi bir işi $${D}$ günde bitirecekti. $${d}$ gün çalıştıktan sonra aynı hızda $${m}$ işçi daha katılıyor. İş, başlangıçtan kaç gün sonra biter?`,
        ans: d + rest,
        wrong: goodWrong([(n * D) / (n + m), rest, D - m, d + rest + 1, D]),
        sol: [`Toplam iş: $${n} \\cdot ${D} = ${n * D}$ işçi-gün`, `$${d}$ günde yapılan: $${n} \\cdot ${d} = ${n * d}$. Kalan: $${n * (D - d)}$`, `Kalanı $${n + m}$ işçi $${n * (D - d)} \\div ${n + m} = ${rest}$ günde yapar.`, `Toplam: $${d} + ${rest} = ${d + rest}$ gün`],
      });
    },
  ],
};


// ---------------------------------------------------------------- Hareket problemleri
const hareketProblem: Lesson = {
  id: 'tyt-hareket-problem',
  goal: 'Yol = hız × zaman bağıntısıyla karşılıklı, aynı yönde, akıntılı hareket ve ortalama hız problemlerini çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Sabah $9$'da yola çıkan bir otobüs her saat $80$ km gidiyor. $240$ km ötedeki şehre saat kaçta varır?\n\nHer saat $80$ km eklenir: $1$ saatte $80$, $2$ saatte $160$, $3$ saatte $240$. Otobüs saat $12$'de varır.`,
      viz: { t: 'numline', min: 0, max: 240, step: 40, labelEvery: 2, jumps: [{ from: 0, to: 80, label: '1 sa' }, { from: 80, to: 160, label: '1 sa' }, { from: 160, to: 240, label: '1 sa' }] },
    },
    {
      k: 'explain',
      text: `**Hız**, birim zamanda alınan yoldur. "$80$ km/sa" (saatte $80$ kilometre) demek, her saatte $80$ km gitmek demektir.\n\n$t$ saatte $v \\cdot t$ km gidilir. Birimler uyumlu olmalı: hız km/sa ise süre saat olmalı.`,
      viz: { t: 'formula', tex: 'x = v \\cdot t', note: '$x$: yol, $v$: hız, $t$: zaman' },
      rule: `Yol $=$ hız $\\cdot$ zaman: $x = v \\cdot t$. Birimler uyumlu olmalı (km, saat, km/sa).`,
    },
    {
      k: 'explain',
      text: `Hareketi **yol-zaman grafiği** ile çizebilirsin: yatayda zaman, dikeyde alınan yol. Hız sabitse grafik bir doğrudur.\n\nSürgüyle hızı artır: doğru dikleşir. Doğru ne kadar dikse hız o kadar büyüktür.`,
      viz: {
        t: 'dyn',
        param: { label: 'Hız', min: 20, max: 100, step: 10, value: 60, unit: 'km/sa' },
        view: (v) => ({ t: 'plot', x: [0, 5], y: [0, 500], tick: 1, fns: [{ f: (t) => v * t, from: 0, to: 5, label: `x = ${v}t` }], pts: [{ x: 3, y: 3 * v, label: `(3, ${3 * v})` }], xLabel: 'saat', yLabel: 'km' }),
        caption: (v) => `$${v}$ km/sa ile $3$ saatte $${3 * v}$ km gidilir.`,
      },
      rule: `Yol-zaman grafiğinde doğru ne kadar dikse hız o kadar büyüktür.`,
    },
    {
      k: 'quiz',
      text: `Saatte $75$ km hızla giden bir araç $2$ saat $20$ dakikada kaç km yol alır?`,
      options: ['$165$', '$175$', '$150$', '$190$', '$225$'],
      answer: 1,
      why: `$20$ dakika $\\frac{1}{3}$ saattir: süre $\\frac{7}{3}$ saat. $75 \\cdot \\frac{7}{3} = 175$. $165$, süreyi $2{,}2$ saat sanınca çıkar; $150$, dakikaları atar.`,
    },
    {
      k: 'explain',
      text: `İki araç birlikte hareket edince **aradaki uzaklığın** her saat ne kadar değiştiğine bak.\n\nKarşılıklı gelirlerse ara her saat $v_1 + v_2$ kısalır. Aynı yönde giderlerse ara her saat $v_1 - v_2$ değişir.`,
      viz: { t: 'table', head: ['Hareket', 'Ara $1$ saatte', 'Süre'], rows: [['Karşılıklı', '$v_1 + v_2$ azalır', '$\\frac{x}{v_1 + v_2}$'], ['Aynı yönde', '$v_1 - v_2$ azalır', '$\\frac{x}{v_1 - v_2}$']] },
      rule: `Karşılaşma süresi $\\frac{x}{v_1 + v_2}$, yetişme süresi $\\frac{x}{v_1 - v_2}$; $x$ aradaki uzaklıktır.`,
    },
    {
      k: 'explain',
      text: `**Akıntı**, teknenin hızına eklenir ya da ondan çıkar: akıntı yönünde $v + a$, akıntıya karşı $v - a$.\n\nBir **tren** tünelden tamamen çıkana kadar tünel uzunluğu ile kendi boyu kadar yol alır: ön ucu tüneli geçer, arka ucu da çıkmalıdır.`,
      viz: { t: 'grid', w: 14, h: 2, rects: [{ x: 0, y: 0, w: 10, h: 1, tone: 'info', label: 'tünel' }, { x: 10, y: 1, w: 4, h: 1, tone: 'warn', label: 'tren' }], note: 'Yol = tünel + tren boyu' },
      rule: `Akıntı yönünde hız $v + a$, akıntıya karşı $v - a$. Tren tünelden çıkana dek tünel $+$ tren boyu kadar yol alır.`,
    },
    {
      k: 'example',
      text: `$A$ ile $B$ arası $420$ km. $A$'dan saatte $60$ km, $B$'den saatte $80$ km hızla iki araç aynı anda birbirine doğru yola çıkıyor. Kaç saat sonra karşılaşırlar? Karşılaşma $A$'dan kaç km uzakta olur?`,
      viz: { t: 'plot', x: [0, 5.5], y: [0, 450], tick: 1, fns: [{ f: (t) => 60 * t, from: 0, to: 5.25, label: 'A aracı' }, { f: (t) => 420 - 80 * t, from: 0, to: 5.25, tone: 'info', label: 'B aracı' }], pts: [{ x: 3, y: 180, label: '(3, 180)', tone: 'ok' }], xLabel: 'saat', yLabel: 'A’dan uzaklık' },
      lines: [
        `Karşılıklı hareket: ara her saat $60 + 80 = 140$ km kısalır.`,
        `Süre: $420 \\div 140 = 3$ saat.`,
        `$A$ aracı $3$ saatte $60 \\cdot 3 = 180$ km gider.`,
        `Denetle: $B$ aracı $80 \\cdot 3 = 240$ km gider. $180 + 240 = 420$. Doğru.`,
        `Grafikte iki doğrunun kesiştiği nokta karşılaşma anıdır: $(3, 180)$.`,
      ],
    },
    {
      k: 'input',
      text: `Bir kamyon saatte $60$ km hızla yola çıkıyor. $2$ saat sonra aynı yerden aynı yöne bir otomobil saatte $90$ km hızla çıkıyor. Otomobil kaç saatte kamyona yetişir?`,
      answer: 4,
      unit: 'saat',
      hints: [`Otomobil çıktığında kamyon ne kadar öndedir? $60 \\cdot 2$ km.`, `Aynı yönde ara her saat $90 - 60 = 30$ km kapanır.`],
      solution: `Ara: $120$ km. Her saat $30$ km kapanır: $120 \\div 30 = 4$ saat.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `**Ortalama hız** $=$ toplam yol $\\div$ toplam süre. Hızların ortalaması değildir.\n\n$120$ km'yi gidişte $60$ km/sa, dönüşte $40$ km/sa ile al: $2 + 3 = 5$ saat. Ortalama hız $240 \\div 5 = 48$, $50$ değil. Yavaş giderken daha uzun süre geçer.`,
      rule: `Ortalama hız $=$ toplam yol $\\div$ toplam süre. Hızların ortalaması alınmaz.`,
    },
    {
      k: 'quiz',
      text: `Bir bisikletli $A$'dan $B$'ye saatte $30$ km, $B$'den $A$'ya saatte $60$ km hızla gidiyor. Gidiş-dönüşteki ortalama hızı kaç km/sa olur?`,
      options: ['$45$', '$36$', '$40$', '$90$', '$50$'],
      answer: 2,
      why: `Yol $60$ km olsun: gidiş $2$ saat, dönüş $1$ saat. Ortalama $120 \\div 3 = 40$. $45$, hızların ortalamasıdır; yavaş kısımda daha çok zaman geçtiği için yanlıştır.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1350 dolayı',
      who: 'Nicole Oresme',
      text: `Oresme, değişen bir büyüklüğü çizerek gösterdi: yatayda zaman, dikeyde hız. Çizginin altındaki alanın gidilen yolu verdiğini fark etti.\n\nBugünkü yol-zaman ve hız-zaman grafikleri bu fikrin devamıdır.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Navigasyon uygulaması kalan yolu ortalama hıza bölerek "varış $14{:}30$" der.\n\nOtoyoldaki ortalama hız denetimi, iki kamera arasındaki yolu geçen süreye böler. Bu süre çok kısaysa ceza yazılır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $x = v \\cdot t$; birimleri uyumlu yap.\n- Karşılıklı: hızlar toplanır. Aynı yönde: hızlar çıkarılır.\n- Akıntı hıza eklenir ya da çıkar; tren tünel $+$ kendi boyu kadar yol alır.\n\nKarıştırma: ortalama hız, hızların ortalaması değildir.`,
    },
  ],
  gens: [
    // meeting and catching up
    (r, lv) => {
      if (lv === 1) {
        const v1 = r.int(4, 12) * 10;
        const v2 = Math.max(30, v1 + r.int(1, 5) * 10 * (r.bool() ? 1 : -1));
        const t = r.int(3, 7);
        const x = (v1 + v2) * t;
        return numQ({
          text: `Aralarında $${tex(x)}$ km bulunan iki şehirden saatte $${v1}$ km ve $${v2}$ km hızla iki araç aynı anda birbirine doğru yola çıkıyor. Kaç saat sonra karşılaşırlar?`,
          ans: t,
          unit: 'saat',
          wrong: goodWrong([v1 !== v2 ? x / Math.abs(v1 - v2) : NaN, x / v1, x / v2, 2 * t, t + 1]),
          sol: [`Karşılıklı hareket: ara her saat $${v1} + ${v2} = ${v1 + v2}$ km kısalır.`, `Süre: $${tex(x)} \\div ${v1 + v2} = ${t}$ saat`],
        });
      }
      if (lv === 2) {
        const [vs, vf, h, t] = find(() => {
          const vs = r.int(4, 9) * 10;
          const vf = vs + r.int(1, 5) * 10;
          const h = r.int(1, 4);
          const t = (vs * h) / (vf - vs);
          return isInt(t) && t <= 12 ? [vs, vf, h, t] : null;
        });
        return numQ({
          text: `Bir kamyon saatte $${vs}$ km hızla yola çıkıyor. $${h}$ saat sonra aynı yerden aynı yöne bir otomobil saatte $${vf}$ km hızla çıkıyor. Otomobil kaç saatte kamyona yetişir?`,
          ans: t,
          unit: 'saat',
          wrong: goodWrong([(vs * h) / (vf + vs), t + h, (vf * h) / (vf - vs), t - h, t + 1]),
          sol: [`Otomobil çıktığında kamyon $${vs} \\cdot ${h} = ${vs * h}$ km öndedir.`, `Aynı yönde ara her saat $${vf} - ${vs} = ${vf - vs}$ km kapanır.`, `Süre: $${vs * h} \\div ${vf - vs} = ${t}$ saat`],
        });
      }
      const v2 = r.int(4, 9) * 10;
      const v1 = v2 + r.int(1, 4) * 10;
      const t = r.int(2, 6);
      const d = (v1 - v2) * t;
      const x = (v1 + v2) * t;
      return numQ({
        text: `$A$ ve $B$ şehirlerinden saatte $${v1}$ km ve $${v2}$ km hızla iki araç aynı anda birbirine doğru yola çıkıyor. Karşılaştıklarında hızlı araç, yavaş araçtan $${d}$ km fazla yol almış oluyor. $A$ ile $B$ arası kaç km'dir?`,
        ans: x,
        unit: 'km',
        wrong: goodWrong([v1 * t, v2 * t, x + d, x - d, (v1 + v2) * (t + 1)]),
        sol: [`Her saat aradaki yol farkı $${v1} - ${v2} = ${v1 - v2}$ km artar.`, `$${d}$ km fark: $${d} \\div ${v1 - v2} = ${t}$ saatte oluşur. Karşılaşma $${t}$ saat sonra.`, `Toplam yol: $(${v1} + ${v2}) \\cdot ${t} = ${tex(x)}$ km`],
      });
    },
    // average speed
    (r, lv) => {
      if (lv === 1) {
        const [v1, v2] = r.shuffle(r.pick([[30, 60], [40, 60], [60, 90], [20, 30], [40, 120], [30, 70], [60, 120], [45, 90], [50, 75], [36, 45], [30, 45], [80, 120]]));
        const avg = (2 * v1 * v2) / (v1 + v2);
        return numQ({
          text: `Bir araç $A$'dan $B$'ye saatte $${v1}$ km, aynı yoldan $B$'den $A$'ya saatte $${v2}$ km hızla gidiyor. Gidiş-dönüşteki ortalama hızı kaç km/sa olur?`,
          ans: avg,
          unit: 'km/sa',
          wrong: goodWrong([(v1 + v2) / 2, v1 + v2, Math.abs(v1 - v2), avg + 2, avg - 2]),
          sol: [`Yola EKOK$(${v1}, ${v2}) = ${lcm(v1, v2)}$ km de.`, `Gidiş $${lcm(v1, v2) / v1}$ saat, dönüş $${lcm(v1, v2) / v2}$ saat.`, `Ortalama: $${2 * lcm(v1, v2)} \\div ${lcm(v1, v2) / v1 + lcm(v1, v2) / v2} = ${avg}$ km/sa`],
        });
      }
      if (lv === 2) {
        const [v1, t1, v2, t2, avg] = find(() => {
          const v1 = r.int(4, 12) * 10;
          const v2 = r.int(4, 12) * 10;
          const t1 = r.int(1, 5);
          const t2 = r.int(1, 5);
          const avg = (v1 * t1 + v2 * t2) / (t1 + t2);
          return v1 !== v2 && t1 !== t2 && isInt(avg) && avg !== (v1 + v2) / 2 ? [v1, t1, v2, t2, avg] : null;
        });
        return numQ({
          text: `Bir araç önce $${t1}$ saat boyunca saatte $${v1}$ km, sonra $${t2}$ saat boyunca saatte $${v2}$ km hızla gidiyor. Tüm yolculuktaki ortalama hızı kaç km/sa olur?`,
          ans: avg,
          unit: 'km/sa',
          wrong: goodWrong([(v1 + v2) / 2, (v1 * t2 + v2 * t1) / (t1 + t2), v1 * t1 + v2 * t2, avg + 5, avg - 5]),
          sol: [`Toplam yol: $${v1} \\cdot ${t1} + ${v2} \\cdot ${t2} = ${v1 * t1 + v2 * t2}$ km`, `Toplam süre: $${t1 + t2}$ saat`, `Ortalama: $${v1 * t1 + v2 * t2} \\div ${t1 + t2} = ${avg}$ km/sa`],
        });
      }
      const [p, q, v1, v2, avg] = find(() => {
        const [p, q] = r.pick([[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 2]]);
        const v1 = r.int(2, 12) * 10;
        const v2 = r.int(2, 12) * 10;
        const avg = 1 / (p / (q * v1) + (q - p) / (q * v2));
        return v1 !== v2 && isInt(avg) ? [p, q, v1, v2, Math.round(avg)] : null;
      });
      const naive = (p * v1 + (q - p) * v2) / q;
      return numQ({
        text: `Bir araç yolun ${fk(p, q, 'i')} saatte $${v1}$ km, kalanını saatte $${v2}$ km hızla gidiyor. Tüm yoldaki ortalama hızı kaç km/sa olur?`,
        ans: avg,
        unit: 'km/sa',
        wrong: goodWrong([(v1 + v2) / 2, naive, avg + 10, avg - 10, avg + 4]),
        sol: [`Yola $${q}u$ de: önce $${cx(p)}u$ km, sonra $${cx(q - p)}u$ km.`, `Süreler: $\\frac{${cx(p)}u}{${v1}} + \\frac{${cx(q - p)}u}{${v2}} = ${fr(p * v2 + (q - p) * v1, v1 * v2)}u$`, `Ortalama: $${q}u \\div ${fr(p * v2 + (q - p) * v1, v1 * v2)}u = ${avg}$ km/sa`],
      });
    },
    // trains and currents
    (r, lv) => {
      if (lv === 1) {
        const [L, T, v] = find(() => {
          const L = r.int(5, 20) * 20;
          const T = r.int(4, 30) * 50;
          const v = r.int(10, 40);
          return (L + T) % v === 0 && (L + T) / v <= 150 ? [L, T, v] : null;
        });
        return numQ({
          text: `Uzunluğu $${L}$ m olan bir tren saniyede $${v}$ m hızla gidiyor. $${tex(T)}$ m uzunluğundaki bir tünele giriyor. Trenin tünele girmeye başlamasından tamamen çıkmasına kadar kaç saniye geçer?`,
          ans: (L + T) / v,
          unit: 'sn',
          wrong: goodWrong([T / v, (T - L) / v, L / v, (L + T) / v + 1]),
          sol: [`Tren tamamen çıkana dek tünel $+$ kendi boyu kadar yol alır: $${tex(T)} + ${L} = ${tex(L + T)}$ m`, `Süre: $${tex(L + T)} \\div ${v} = ${(L + T) / v}$ saniye`],
        });
      }
      if (lv === 2) {
        const [v, a, t1, t2, d] = find(() => {
          const v = r.int(8, 30);
          const a = r.int(1, 6);
          const t1 = r.int(2, 6);
          const d = (v + a) * t1;
          const t2 = d / (v - a);
          return a < v && isInt(t2) && t2 !== t1 ? [v, a, t1, t2, d] : null;
        });
        return numQ({
          text: `Bir tekne $${d}$ km'lik yolu akıntı yönünde $${t1}$ saatte, akıntıya karşı $${t2}$ saatte alıyor. Akıntının hızı saatte kaç km'dir?`,
          ans: a,
          unit: 'km/sa',
          wrong: goodWrong([2 * a, v, v + a, v - a, a + 1]),
          sol: [`Akıntı yönünde hız: $${d} \\div ${t1} = ${v + a}$, yani $v + a = ${v + a}$`, `Akıntıya karşı: $${d} \\div ${t2} = ${v - a}$, yani $v - a = ${v - a}$`, `Taraf tarafa çıkar: $2a = ${2 * a}$`, `Akıntı hızı: $a = ${a}$ km/sa`],
        });
      }
      const [L1, L2, v1, v2] = find(() => {
        const L1 = r.int(5, 20) * 20;
        const L2 = r.int(5, 20) * 20;
        const v1 = r.int(10, 30);
        const v2 = r.int(10, 30);
        return v1 !== v2 && (L1 + L2) % (v1 + v2) === 0 && (L1 + L2) % Math.abs(v1 - v2) === 0 ? [L1, L2, v1, v2] : null;
      });
      const same = r.bool();
      const rel = same ? Math.abs(v1 - v2) : v1 + v2;
      const ans = (L1 + L2) / rel;
      return numQ({
        text: `Uzunlukları $${L1}$ m ve $${L2}$ m olan iki tren paralel raylarda saniyede $${v1}$ m ve $${v2}$ m hızla ${same ? 'aynı yönde gidiyor. Hızlı tren yavaş olanın arkasına yetiştiği andan onu tamamen geçtiği ana kadar' : 'birbirine doğru geliyor. Ön uçlarının karşılaştığı andan arka uçlarının ayrıldığı ana kadar'} kaç saniye geçer?`,
        ans,
        unit: 'sn',
        wrong: goodWrong([(L1 + L2) / (same ? v1 + v2 : Math.abs(v1 - v2)), Math.max(L1, L2) / rel, (L1 + L2) / Math.max(v1, v2), ans + 2]),
        sol: [`İki tren birbirine göre ${same ? `saniyede $${Math.max(v1, v2)} - ${Math.min(v1, v2)} = ${rel}$ m` : `saniyede $${v1} + ${v2} = ${rel}$ m`} yaklaşır.`, `Tamamen geçmek için alınacak yol iki boyun toplamı: $${L1} + ${L2} = ${L1 + L2}$ m`, `Süre: $${L1 + L2} \\div ${rel} = ${ans}$ saniye`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Yüzde problemleri
/** "yüzde 4 artış" / "yüzde 4 azalış" */
const change = (p: number): string => (p > 0 ? `${pc(p)} artış` : p < 0 ? `${pc(-p)} azalış` : 'değişmez');
const yuzdeProblem: Lesson = {
  id: 'tyt-yuzde-problem',
  goal: 'Yüzde artış ve azalışı çarpanla hesaplayabilir, art arda değişimleri ve değişim yüzdesini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir ürüne önce yüzde $20$ zam, sonra yüzde $20$ indirim yapılıyor. Fiyat eski hâline döner mi?\n\n$100$ TL ile dene: zamla $120$ TL olur. İndirim $120$'nin yüzde $20$'sidir: $24$ TL. Son fiyat $96$ TL. Fiyat dönmedi.`,
      viz: { t: 'chart', kind: 'bar', data: [{ label: 'Başta', value: 100 }, { label: 'Zamdan sonra', value: 120 }, { label: 'İndirimden sonra', value: 96 }], unit: 'TL' },
    },
    {
      k: 'explain',
      text: `**Yüzde** "yüzde kaç parça" demektir: $\\%20 = \\frac{20}{100}$. Bir sayının yüzde $x$'ini bulmak için sayıyı $\\frac{x}{100}$ ile çarparsın.\n\n$\\%20$ "yüzde yirmi" diye okunur. Türkçede işaret sayıdan önce gelir.`,
      viz: { t: 'grid', w: 10, h: 10, rects: [{ x: 0, y: 0, w: 10, h: 2, tone: 'acc', label: '%20' }] },
      rule: `$a$ sayısının yüzde $x$'i: $a \\cdot \\frac{x}{100}$.`,
    },
    {
      k: 'explain',
      text: `$\\%20$ artışta eski değer kalır, üstüne $\\%20$ eklenir: $\\%100 + \\%20 = \\%120$. Yani yeni değer eskinin $1{,}2$ katıdır.\n\n$\\%20$ azalışta eskinin $\\%80$'i kalır: $0{,}8$ katı. Bu sayılara **çarpan** denir.`,
      viz: { t: 'table', head: ['Değişim', 'Çarpan'], rows: [['$\\%20$ artış', '$1{,}20$'], ['$\\%5$ artış', '$1{,}05$'], ['$\\%20$ azalış', '$0{,}80$'], ['$\\%35$ azalış', '$0{,}65$']] },
      rule: `Yüzde $x$ artış: $\\cdot (1 + \\frac{x}{100})$. Yüzde $x$ azalış: $\\cdot (1 - \\frac{x}{100})$.`,
    },
    {
      k: 'quiz',
      text: `Fiyatı $250$ TL olan bir ayakkabıya yüzde $12$ zam yapılıyor. Yeni fiyat kaç TL olur?`,
      options: ['$262$', '$280$', '$220$', '$300$', '$30$'],
      answer: 1,
      why: `$250 \\cdot 1{,}12 = 280$. $262$, $12$'yi TL gibi ekler; $30$ yalnız zam miktarıdır; $220$ indirim yapar.`,
    },
    {
      k: 'explain',
      text: `Art arda değişimlerde çarpanlar **çarpılır**. Yüzdeler toplanmaz: ikinci değişim yeni değerin yüzdesidir.\n\nSürgüyle aynı yüzdede zam ve indirimi dene. Sonuç hep başlangıçtan küçük kalır.`,
      viz: {
        t: 'dyn',
        param: { label: 'Yüzde', min: 10, max: 50, step: 10, value: 20 },
        view: (x) => ({ t: 'chart', kind: 'bar', data: [{ label: 'Başta', value: 100 }, { label: 'Zam', value: 100 + x }, { label: 'İndirim', value: ((100 + x) * (100 - x)) / 100 }], unit: 'TL' }),
        caption: (x) => `$100 \\cdot ${tex(1 + x / 100)} \\cdot ${tex(1 - x / 100)} = ${tex(((100 + x) * (100 - x)) / 100)}$`,
      },
      rule: `Art arda yüzde değişimlerinde çarpanlar çarpılır; yüzdeler toplanmaz.`,
    },
    {
      k: 'explain',
      text: `Başlangıç değeri verilmemişse ona $100$ de. Sonuç doğrudan yüzde olarak okunur.\n\nÖrnek: $100$ olan değer $132$ olduysa artış $\\%32$'dir. $100$ seçmek hesabı kolaylaştırır; sonucu değiştirmez, çünkü yüzde orandır.`,
      rule: `Başlangıç bilinmiyorsa ona $100$ de; son değer ile $100$ arasındaki fark değişim yüzdesidir.`,
    },
    {
      k: 'example',
      text: `Bir işçinin maaşına önce yüzde $25$, sonra yeni maaşına yüzde $20$ zam yapılıyor. Maaş toplamda yüzde kaç artmıştır?`,
      lines: [
        `Maaşa $100$ de.`,
        `$\\%25$ zam: $100 \\cdot 1{,}25 = 125$`,
        `$\\%20$ zam: $125 \\cdot 1{,}2 = 150$`,
        `$100$'den $150$'ye: artış $\\%50$.`,
        `Toplamak yanlış olurdu: $25 + 20 = 45$. İkinci zam daha büyük bir maaşa yapılır.`,
      ],
    },
    {
      k: 'input',
      text: `Bir ilçenin nüfusu bir yılda yüzde $10$ azaldı. Ertesi yıl yüzde $20$ arttı ve $27\\,000$ oldu. İlçenin başlangıçtaki nüfusu kaçtır?`,
      answer: 25000,
      hints: [`İki çarpanı çarp: $0{,}9 \\cdot 1{,}2$.`, `Başlangıç $\\cdot \\; 1{,}08 = 27\\,000$.`],
      solution: `$0{,}9 \\cdot 1{,}2 = 1{,}08$. Başlangıç $= 27\\,000 \\div 1{,}08 = 25\\,000$.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Değişim yüzdesi her zaman **eski** değere göre hesaplanır.\n\n$80$'den $100$'e çıkış $\\frac{20}{80}$, yani $\\%25$ artıştır. $100$'den $80$'e iniş ise $\\frac{20}{100}$, yani $\\%20$ azalıştır. Fark aynı, yüzde farklı.`,
      rule: `Değişim yüzdesi $=$ fark $\\div$ eski değer $\\cdot \\; 100$. Fark hep eski değere bölünür.`,
    },
    {
      k: 'quiz',
      text: `Bir ürünün fiyatı $160$ TL'den $200$ TL'ye çıktı. Fiyata yüzde kaç zam yapılmıştır?`,
      options: ['$\\%20$', '$\\%40$', '$\\%25$', '$\\%80$', '$\\%125$'],
      answer: 2,
      why: `Fark $40$, eski değer $160$: $\\frac{40}{160} = \\frac{1}{4}$, yani $\\%25$. $\\%20$, farkı yeni değere böler; $\\%40$ yalnız farktır.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1. yüzyıl',
      who: 'İmparator Augustus dönemi',
      text: `Roma'da açık artırmayla satılan mallardan yüzde bir vergi alınırdı. Adı *centesima* idi: "yüzde bir".\n\n"Yüzde" fikri buradan gelir. $\\%$ işareti ise yüzyıllar sonra İtalyan tüccarların kısaltmalarından doğdu.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Maaş zammı, kira artışı ve enflasyon yüzdeyle açıklanır. Enflasyon her yıl bir önceki yılın fiyatına uygulanır; bu yüzden art arda çarpılır.\n\nTelefonundaki pil göstergesi ve indirim etiketleri de yüzdedir.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $\\%x$ artış: $1 + \\frac{x}{100}$ ile, $\\%x$ azalış: $1 - \\frac{x}{100}$ ile çarp.\n- Art arda değişimde çarpanları çarp. Başlangıç yoksa $100$ de.\n- Değişim yüzdesi eski değere göre hesaplanır.\n\nKarıştırma: $\\%20$ zam ve $\\%20$ indirim fiyatı geri getirmez.`,
    },
  ],
  gens: [
    // a percent of a number and one change
    (r, lv) => {
      if (lv === 1) {
        const x = r.pick([5, 10, 15, 20, 25, 30, 40, 50]);
        const a = r.int(2, 30) * 20;
        const up = r.bool();
        const ch = (a * x) / 100;
        const ans = up ? a + ch : a - ch;
        return numQ({
          text: `Fiyatı $${tex(a)}$ TL olan bir ürüne yüzde $${x}$ ${up ? 'zam' : 'indirim'} yapılıyor. Ürünün yeni fiyatı kaç TL olur?`,
          ans,
          unit: 'TL',
          wrong: goodWrong([up ? a + x : a - x, ch, up ? a - ch : a + ch, a * (1 + x / 10)]),
          sol: [`${up ? 'Zam' : 'İndirim'}: $${tex(a)} \\cdot \\frac{${x}}{100} = ${tex(ch)}$ TL`, `Yeni fiyat: $${tex(a)} ${up ? '+' : '-'} ${tex(ch)} = ${tex(ans)}$ TL`],
        });
      }
      if (lv === 2) {
        const [x, y] = r.shuffle([10, 20, 25, 40, 50, 60, 75, 80]).slice(0, 2);
        const a = r.int(1, 10) * 400;
        const ans = (a * x * y) / 10000;
        return numQ({
          text: `$${tex(a)}$ sayısının ${pk(x, 'in')} ${pk(y, '')} kaçtır?`,
          ans,
          wrong: goodWrong([(a * (x + y)) / 100, (a * x) / 100, (a * y) / 100, (a * Math.abs(x - y)) / 100]),
          sol: [`${pk(x, '')}: $${tex(a)} \\cdot \\frac{${x}}{100} = ${tex((a * x) / 100)}$`, `Bunun ${pk(y, '')}: $${tex((a * x) / 100)} \\cdot \\frac{${y}}{100} = ${tex(ans)}$`],
        });
      }
      const x = r.int(1, 6) * 10;
      const y = r.int(1, 6) * 10;
      const m = r.int(2, 30);
      const S = 100 * m;
      const R = (S * (100 + x) * (100 - y)) / 10000;
      const naive = (R * 100) / (100 + x - y);
      return numQ({
        text: `Bir mağaza bir ürünün fiyatına önce yüzde $${x}$ zam, sonra yeni fiyat üzerinden yüzde $${y}$ indirim yapıyor. Ürünün son fiyatı $${tex(R)}$ TL oluyor. Ürünün ilk fiyatı kaç TL'dir?`,
        ans: S,
        unit: 'TL',
        wrong: goodWrong([naive, R, (R * (100 - x)) / 100, S + 100, S - 100]),
        sol: [`Çarpanlar: $${tex(1 + x / 100)}$ ve $${tex(1 - y / 100)}$`, `Toplam çarpan: $${tex(1 + x / 100)} \\cdot ${tex(1 - y / 100)} = ${tex(((100 + x) * (100 - y)) / 10000)}$`, `İlk fiyat: $${tex(R)} \\div ${tex(((100 + x) * (100 - y)) / 10000)} = ${tex(S)}$ TL`],
      });
    },
    // the change in percent
    (r, lv) => {
      if (lv === 1) {
        const [old, p] = find(() => {
          const old = r.int(2, 40) * 20;
          const p = r.pick([-50, -40, -25, -20, -10, -5, 5, 10, 20, 25, 40, 50, 75]);
          return isInt((old * (100 + p)) / 100) ? [old, p] : null;
        });
        const nw = (old * (100 + p)) / 100;
        const diff = Math.abs(nw - old);
        return numQ({
          text: `Bir ürünün fiyatı $${tex(old)}$ TL'den $${tex(nw)}$ TL'ye ${p > 0 ? 'çıktı' : 'indi'}. Fiyat yüzde kaç ${p > 0 ? 'artmıştır' : 'azalmıştır'}?`,
          ans: Math.abs(p),
          wrong: goodWrong([(diff * 100) / nw, diff, (nw * 100) / old, Math.abs(p) + 5]),
          fmt: (v) => pc(v),
          sol: [`Fark: $${tex(diff)}$ TL. Eski değer: $${tex(old)}$`, `$\\frac{${tex(diff)}}{${tex(old)}} \\cdot 100 = ${Math.abs(p)}$`, `Yanıt: ${pc(Math.abs(p))}`],
        });
      }
      if (lv === 2) {
        const [x, y, net] = find(() => {
          const x = r.int(1, 8) * 10;
          const y = r.int(1, 8) * 10;
          const net = x - y - (x * y) / 100;
          return net !== 0 && x !== y ? [x, y, net] : null;
        });
        const right = change(net);
        return mcq({
          text: `Bir şehrin nüfusu bir yılda yüzde $${x}$ arttı, ertesi yıl yüzde $${y}$ azaldı. İki yılın sonunda nüfus nasıl değişmiştir?`,
          right,
          wrong: uniq(right, [change(x - y), change(-net), change(x + y), change(net + 10), change((x * y) / 100), change(net - 10)].filter((s) => s !== 'değişmez')),
          sol: [`Nüfusa $100$ de.`, `$\\%${x}$ artış: $${100 + x}$`, `$\\%${y}$ azalış: $${100 + x} \\cdot ${tex(1 - y / 100)} = ${tex(100 + net)}$`, `$100$'den ${nk(100 + net, 'e')}: ${right}`],
        });
      }
      const [x, back2, up] = r.pick([
        [25, 20, true],
        [100, 50, true],
        [150, 60, true],
        [300, 75, true],
        [400, 80, true],
        [20, 25, false],
        [50, 100, false],
        [60, 150, false],
        [75, 300, false],
        [80, 400, false],
      ] as [number, number, boolean][]);
      return numQ({
        text: `Bir ürünün fiyatına yüzde $${x}$ ${up ? 'zam' : 'indirim'} yapıldı. Ürünün fiyatının eski hâline dönmesi için yeni fiyata yüzde kaç ${up ? 'indirim' : 'zam'} yapılmalıdır?`,
        ans: back2,
        wrong: goodWrong([x, x / 2, 100 - back2, back2 + 5, 2 * x]),
        fmt: (v) => pc(v),
        sol: [`İlk fiyata $100$ de. Yeni fiyat: $${up ? 100 + x : 100 - x}$`, `Geri dönmek için ${up ? 'azalış' : 'artış'}: $${x}$`, `Bu, yeni fiyatın $\\frac{${x}}{${up ? 100 + x : 100 - x}} \\cdot 100 = ${back2}$ yüzdesidir.`, `Yanıt: ${pc(back2)}`],
      });
    },
    // salary and population stories
    (r, lv) => {
      const name = r.pick(NAMES);
      if (lv === 1) {
        const [x, y] = find(() => {
          const x = r.int(2, 8) * 5;
          const y = r.int(2, 8) * 5;
          return x + y < 80 ? [x, y] : null;
        });
        const M = r.int(2, 9) * 1000;
        const R = (M * (100 - x - y)) / 100;
        return numQ({
          text: `${name} maaşının yüzde $${x}$'${pos(x, '').slice(1)} kiraya, yüzde $${y}$'${pos(y, '').slice(1)} mutfağa harcıyor. Geriye $${tex(R)}$ TL kalıyor. ${name}${sx(name, 'in')} maaşı kaç TL'dir?`,
          ans: M,
          unit: 'TL',
          wrong: goodWrong([(R * (100 + x + y)) / 100, R + x + y, (R * 100) / (x + y), M + 1000]),
          sol: [`Harcanan: $\\%${x} + \\%${y} = \\%${x + y}$. Kalan: $\\%${100 - x - y}$`, `Maaş $\\cdot \\; ${tex((100 - x - y) / 100)} = ${tex(R)}$`, `Maaş: $${tex(R)} \\div ${tex((100 - x - y) / 100)} = ${tex(M)}$ TL`],
        });
      }
      if (lv === 2) {
        const x = r.int(1, 5) * 10;
        const y = r.int(1, 5) * 10;
        const M = r.int(2, 9) * 1000;
        const R = (M * (100 - x) * (100 - y)) / 10000;
        return numQ({
          text: `${name} maaşının yüzde $${x}$'${pos(x, '').slice(1)} kiraya veriyor. Kalan paranın yüzde $${y}$'${pos(y, '').slice(1)} biriktiriyor. Geriye $${tex(R)}$ TL kalıyor. ${name}${sx(name, 'in')} maaşı kaç TL'dir?`,
          ans: M,
          unit: 'TL',
          wrong: goodWrong([(R * 100) / (100 - x - y), R + (M * x) / 100, (R * (100 + x + y)) / 100, M - 1000, M + 500]),
          sol: [`Kira sonrası kalan çarpan: $${tex(1 - x / 100)}$`, `Birikimden sonra kalan çarpan: $${tex(1 - y / 100)}$`, `Maaş $\\cdot \\; ${tex(1 - x / 100)} \\cdot ${tex(1 - y / 100)} = ${tex(R)}$`, `Maaş: $${tex(R)} \\div ${tex(((100 - x) * (100 - y)) / 10000)} = ${tex(M)}$ TL`],
        });
      }
      const x = r.int(1, 10) * 5;
      const E = r.int(2, 15) * 100;
      const K = (E * (100 + x)) / 100;
      const N = E + K;
      return numQ({
        text: `Bir köyde kadınların sayısı erkeklerin sayısından yüzde $${x}$ fazladır. Köyün nüfusu $${tex(N)}$ olduğuna göre köyde kaç kadın vardır?`,
        ans: K,
        wrong: goodWrong([N / 2 + (N * x) / 200, N / 2, E, (N * (100 + x)) / 200, K + 10]),
        sol: [`Erkeklere $100$ birim de. Kadınlar $${100 + x}$ birim. Toplam $${200 + x}$ birim.`, `$${200 + x}$ birim $= ${tex(N)}$ ise $1$ birim $= ${tex(N / (200 + x))}$`, `Kadın: $${100 + x} \\cdot ${tex(N / (200 + x))} = ${tex(K)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Kâr ve zarar problemleri
/** "yüzde 20 kâr" / "yüzde 4 zarar" */
const kz = (p: number): string => (p > 0 ? `${pc(p)} kâr` : p < 0 ? `${pc(-p)} zarar` : 'ne kâr ne zarar');
const karZarar: Lesson = {
  id: 'tyt-kar-zarar',
  goal: 'Alış, satış, etiket fiyatı ve indirim arasındaki bağı kurup kâr ve zarar yüzdesini hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir esnaf $80$ TL'ye aldığı gömleği $100$ TL'ye satıyor. $20$ TL kazanıyor. Peki yüzde kaç kâr etti?\n\n$\\frac{20}{100}$ mü, $\\frac{20}{80}$ mi? Esnaf parasını alırken ortaya koydu. Kazancı, ortaya koyduğu paraya göre ölçülür: $\\frac{20}{80}$, yani $\\%25$.`,
    },
    {
      k: 'explain',
      text: `**Alış fiyatı** (maliyet) malın satıcıya maliyetidir. **Satış fiyatı** müşterinin ödediğidir.\n\nSatış alıştan büyükse fark **kâr**, küçükse fark **zarar**dır.`,
      viz: { t: 'numline', min: 0, max: 120, step: 10, labelEvery: 2, marks: [{ x: 80, label: 'alış 80' }, { x: 100, label: 'satış 100', tone: 'ok' }], ranges: [{ from: 80, to: 100, tone: 'ok' }] },
      rule: `Kâr $=$ satış $-$ alış. Satış alıştan küçükse alış $-$ satış zarardır.`,
    },
    {
      k: 'explain',
      text: `Kâr ve zarar yüzdesi **alış fiyatına** göre hesaplanır. Alışa $100$ dersen $\\%x$ kârla satış $100 + x$ olur.\n\nYani $\\%x$ kârla satış $=$ alış $\\cdot (1 + \\frac{x}{100})$. Zararda çarpan $1 - \\frac{x}{100}$ olur.`,
      viz: { t: 'table', head: ['Alış', 'Durum', 'Satış'], rows: [['$100$', '$\\%25$ kâr', '$125$'], ['$100$', '$\\%10$ zarar', '$90$'], ['$80$', '$\\%25$ kâr', '$80 \\cdot 1{,}25 = 100$']] },
      rule: `Kâr ve zarar yüzdesi alışa göredir: $\\%x$ kârla satış $=$ alış $\\cdot (1 + \\frac{x}{100})$.`,
    },
    {
      k: 'quiz',
      text: `Alış fiyatı $60$ TL olan bir ürün yüzde $35$ kârla satılıyor. Satış fiyatı kaç TL'dir?`,
      options: ['$95$', '$81$', '$21$', '$39$', '$75$'],
      answer: 1,
      why: `$60 \\cdot 1{,}35 = 81$. $95$, $35$'i TL gibi ekler; $21$ yalnız kârdır; $39$ zararla satış olur.`,
    },
    {
      k: 'explain',
      text: `Mağaza ürüne bir **etiket fiyatı** yazar. **İndirim** etiket fiyatı üzerinden yapılır. Kâr ya da zarar ise yine alışa göre ölçülür.\n\nEtiket $200$, alış $120$ TL olsun. Sürgüyle indirimi artır: bir noktadan sonra kâr zarara döner.`,
      viz: {
        t: 'dyn',
        param: { label: 'İndirim', min: 0, max: 60, step: 5, value: 25, unit: '%' },
        view: (y) => ({ t: 'numline', min: 0, max: 220, step: 20, labelEvery: 2, marks: [{ x: 120, label: 'alış' }, { x: 200 - 2 * y, label: 'satış', tone: 200 - 2 * y >= 120 ? 'ok' : 'err' }] }),
        caption: (y) => {
          const s = 200 - 2 * y;
          const p = Math.round(((s - 120) / 120) * 1000) / 10;
          return `Satış: $${s}$ TL. ${p > 0 ? `Kâr: $\\%${tex(p)}$` : p < 0 ? `Zarar: $\\%${tex(-p)}$` : 'Ne kâr ne zarar.'}`;
        },
      },
      rule: `İndirim etiket fiyatından, kâr ve zarar alış fiyatından hesaplanır.`,
    },
    {
      k: 'example',
      text: `Bir mağaza, aldığı ürünün alış fiyatının yüzde $60$ fazlasını etikete yazıyor. Etiket fiyatı üzerinden yüzde $25$ indirimle satıyor. Mağaza yüzde kaç kâr eder?`,
      viz: { t: 'table', head: ['Alış', 'Etiket', 'Satış'], rows: [['$100$', '$100 \\cdot 1{,}6 = 160$', '$160 \\cdot 0{,}75 = 120$']] },
      lines: [
        `Alışa $100$ de.`,
        `Etiket: $\\%60$ fazlası, $160$.`,
        `Satış: etiketin $\\%75$'i, $160 \\cdot 0{,}75 = 120$.`,
        `Kâr: $120 - 100 = 20$, alışa göre $\\%20$.`,
        `$60 - 25 = 35$ yanlış olur: indirim etikete, kâr alışa göredir.`,
      ],
    },
    {
      k: 'input',
      text: `Bir satıcı bir ürünü yüzde $20$ zararla $240$ TL'ye satıyor. Ürünün alış fiyatı kaç TL'dir?`,
      answer: 300,
      unit: 'TL',
      hints: [`$\\%20$ zararda satış, alışın $\\%80$'idir.`, `Alış $\\cdot \\; 0{,}8 = 240$.`],
      solution: `Alış $= 240 \\div 0{,}8 = 300$ TL. $240 \\cdot 1{,}2 = 288$ yanlış olur: zarar satışa değil, alışa göredir.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `İki ürün aynı fiyata satılıyor, birinde $\\%20$ kâr, öbüründe $\\%20$ zarar var. "Kâr ve zarar birbirini götürür" sanma.\n\nYüzdeler farklı alışlara göredir. Zarar edilen ürünün alışı daha büyüktür, bu yüzden zararı da büyüktür.`,
    },
    {
      k: 'quiz',
      text: `Bir satıcı iki saati $120$'şer TL'ye satıyor. Birinden yüzde $20$ kâr, öbüründen yüzde $20$ zarar ediyor. Satıcı toplamda ne yapmıştır?`,
      options: ['Ne kâr ne zarar', '$10$ TL zarar', '$10$ TL kâr', '$20$ TL zarar', '$4$ TL zarar'],
      answer: 1,
      why: `Alışlar: $120 \\div 1{,}2 = 100$ ve $120 \\div 0{,}8 = 150$. Toplam alış $250$, satış $240$: $10$ TL zarar. Yüzdeler farklı alışlara göre olduğu için birbirini götürmez.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1202',
      who: 'Pisalı Leonardo (Fibonacci)',
      text: `Fibonacci'nin *Liber Abaci* kitabı tüccarlar için yazıldı. Kitapta alım satım, kâr payı, ortaklık ve para değiştirme problemleri vardır.\n\nAkdeniz ticaretinde kâr hesabını hızlandırmak, yeni rakamların Avrupa'da yayılmasının en büyük nedeniydi.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Kasım indirimlerinde "etikette yüzde $40$ indirim" yazar; mağaza yine de alışa göre kâr eder.\n\nBir kafe, kahvenin maliyetini ve satış fiyatını bilerek kâr yüzdesini hesaplar ve fiyat listesini buna göre yapar.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Kâr $=$ satış $-$ alış; zarar $=$ alış $-$ satış.\n- Kâr ve zarar yüzdesi alışa, indirim etikete göre hesaplanır.\n- Alışa $100$ demek hesabı kolaylaştırır.\n\nKarıştırma: aynı fiyata $\\%20$ kâr ve $\\%20$ zarar birbirini götürmez.`,
    },
  ],
  gens: [
    // buying price, selling price
    (r, lv) => {
      if (lv === 1) {
        const A = r.int(2, 30) * 20;
        const x = r.pick([5, 10, 15, 20, 25, 30, 40, 50, 60]);
        const up = r.bool(0.65);
        const S = (A * (up ? 100 + x : 100 - x)) / 100;
        return numQ({
          text: `Alış fiyatı $${tex(A)}$ TL olan bir ürün yüzde $${x}$ ${up ? 'kârla' : 'zararla'} satılıyor. Satış fiyatı kaç TL'dir?`,
          ans: S,
          unit: 'TL',
          wrong: goodWrong([up ? A + x : A - x, (A * x) / 100, (A * (up ? 100 - x : 100 + x)) / 100, S + 10]),
          sol: [`Çarpan: $${tex(1 + (up ? x : -x) / 100)}$`, `Satış: $${tex(A)} \\cdot ${tex(1 + (up ? x : -x) / 100)} = ${tex(S)}$ TL`],
        });
      }
      if (lv === 2) {
        const x = r.pick([10, 20, 25, 40, 50, 60, 75]);
        const up = r.bool();
        const f = up ? 100 + x : 100 - x;
        const A = r.int(1, 12) * 100;
        const S = (A * f) / 100;
        return numQ({
          text: `Bir ürün yüzde $${x}$ ${up ? 'kârla' : 'zararla'} $${tex(S)}$ TL'ye satılıyor. Ürünün alış fiyatı kaç TL'dir?`,
          ans: A,
          unit: 'TL',
          wrong: goodWrong([(S * (up ? 100 - x : 100 + x)) / 100, up ? S - x : S + x, (S * 100) / (up ? 100 - x : 100 + x), A + 100]),
          sol: [`Satış $=$ alış $\\cdot \\; ${tex(f / 100)}$`, `Alış: $${tex(S)} \\div ${tex(f / 100)} = ${tex(A)}$ TL`],
        });
      }
      const A = r.int(2, 30) * 20;
      const [x, y] = [r.int(1, 8) * 5, r.int(1, 8) * 5];
      const D = (A * (x + y)) / 100;
      return numQ({
        text: `Bir satıcı bir ürünü yüzde $${y}$ zararla satıyor. Ürünü yüzde $${x}$ kârla satsaydı $${tex(D)}$ TL daha fazla alacaktı. Ürünün alış fiyatı kaç TL'dir?`,
        ans: A,
        unit: 'TL',
        wrong: goodWrong([x !== y ? (D * 100) / Math.abs(x - y) : NaN, (D * 100) / x, (D * 100) / y, A + 20, A / 2]),
        sol: [`Alışa $100$ de: zararla satış $${100 - y}$, kârla satış $${100 + x}$.`, `Fark: $${x + y}$ birim, yani alışın $\\%${x + y}$'${pos(x + y, '').slice(1)}.`, `Alış $\\cdot \\; ${tex((x + y) / 100)} = ${tex(D)}$`, `Alış: $${tex(A)}$ TL`],
      });
    },
    // label price and discount
    (r, lv) => {
      if (lv === 1) {
        const E = r.int(2, 40) * 20;
        const y = r.pick([5, 10, 15, 20, 25, 30, 40, 50]);
        const S = (E * (100 - y)) / 100;
        return numQ({
          text: `Etiket fiyatı $${tex(E)}$ TL olan bir ceket yüzde $${y}$ indirimle satılıyor. Ceketin satış fiyatı kaç TL'dir?`,
          ans: S,
          unit: 'TL',
          wrong: goodWrong([E - y, (E * y) / 100, (E * (100 + y)) / 100, S - 10]),
          sol: [`İndirim: $${tex(E)} \\cdot \\frac{${y}}{100} = ${tex((E * y) / 100)}$ TL`, `Satış: $${tex(E)} - ${tex((E * y) / 100)} = ${tex(S)}$ TL`],
        });
      }
      if (lv === 2) {
        const [a, b, n] = find(() => {
          const a = r.int(2, 10) * 10;
          const b = r.int(1, 6) * 10;
          const n = a - b - (a * b) / 100;
          return n !== 0 && a !== b ? [a, b, n] : null;
        });
        const right = kz(n);
        return mcq({
          text: `Bir mağaza, alış fiyatının yüzde $${a}$ fazlasını etiket fiyatı yapıyor. Ürünü etiket fiyatından yüzde $${b}$ indirimle satıyor. Mağaza bu satıştan ne eder?`,
          right,
          wrong: uniq(right, [kz(a - b), kz(-n), kz(a), kz(n + 10), kz(n - 10), kz(n + 5)].filter((s) => s !== 'ne kâr ne zarar')),
          sol: [`Alışa $100$ de. Etiket: $${100 + a}$`, `Satış: $${100 + a} \\cdot ${tex(1 - b / 100)} = ${tex(100 + n)}$`, `$100$'den ${nk(100 + n, 'e')}: ${right}`],
        });
      }
      const [a, b, p] = find(() => {
        const a = r.int(2, 10) * 10;
        const b = r.int(1, 6) * 10;
        const p = a - b - (a * b) / 100;
        return p > 0 && a !== b ? [a, b, p] : null;
      });
      const A = r.int(1, 10) * 100;
      const D = (A * p) / 100;
      return numQ({
        text: `Bir ürünün etiket fiyatı, alış fiyatının yüzde $${a}$ fazlasıdır. Ürün etiket fiyatından yüzde $${b}$ indirimle satılınca $${tex(D)}$ TL kâr ediliyor. Ürünün alış fiyatı kaç TL'dir?`,
        ans: A,
        unit: 'TL',
        wrong: goodWrong([(D * 100) / (a - b), (D * 100) / a, (A * (100 + a)) / 100, A + 100]),
        sol: [`Alışa $100$ de. Etiket $${100 + a}$, satış $${100 + a} \\cdot ${tex(1 - b / 100)} = ${tex(100 + p)}$`, `Kâr, alışın $\\%${tex(p)}$'${pos(p, '').slice(1)}.`, `Alış $\\cdot \\; ${tex(p / 100)} = ${tex(D)}$`, `Alış: $${tex(A)}$ TL`],
      });
    },
    // profit percent
    (r, lv) => {
      if (lv === 1) {
        const A = r.int(2, 30) * 20;
        const p = r.pick([-40, -25, -20, -10, 10, 15, 20, 25, 30, 40, 50, 60]);
        const S = (A * (100 + p)) / 100;
        const d = Math.abs(S - A);
        return numQ({
          text: `Alış fiyatı $${tex(A)}$ TL olan bir ürün $${tex(S)}$ TL'ye satılıyor. Satıcı yüzde kaç ${p > 0 ? 'kâr' : 'zarar'} etmiştir?`,
          ans: Math.abs(p),
          fmt: (v) => pc(v),
          wrong: goodWrong([(d * 100) / S, d, (S * 100) / A, Math.abs(p) + 5]),
          sol: [`${p > 0 ? 'Kâr' : 'Zarar'}: $${tex(d)}$ TL`, `Alışa göre: $\\frac{${tex(d)}}{${tex(A)}} \\cdot 100 = ${Math.abs(p)}$`, `Yanıt: ${pc(Math.abs(p))} ${p > 0 ? 'kâr' : 'zarar'}`],
        });
      }
      if (lv === 2) {
        const [fruit, Pl] = r.pick([['domates', 'Domateslerin'], ['elma', 'Elmaların'], ['portakal', 'Portakalların'], ['muz', 'Muzların']]);
        const [a, N, k, b, p] = find(() => {
          const a = r.int(2, 12) * 5;
          const N = r.int(4, 20) * 10;
          const k = r.int(1, 6) * 5;
          const b = a + r.int(1, 8) * 5;
          if (k >= N) return null;
          const p = ((b * (N - k) - a * N) / (a * N)) * 100;
          return isInt(p) && p > 0 ? [a, N, k, b, Math.round(p)] : null;
        });
        return numQ({
          text: `Bir manav kilosu $${a}$ TL'den $${N}$ kg ${fruit} alıyor. ${Pl} $${k}$ kg'ı bozuluyor. Kalanını kilosu $${b}$ TL'den satıyor. Manav yüzde kaç kâr etmiştir?`,
          ans: p,
          fmt: (v) => pc(v),
          wrong: goodWrong([((b - a) / a) * 100, ((b * N - a * N) / (a * N)) * 100, ((b * (N - k) - a * N) / (b * (N - k))) * 100, p + 5, p + 10]),
          sol: [`Maliyet: $${a} \\cdot ${N} = ${tex(a * N)}$ TL`, `Satılan: $${N - k}$ kg. Gelir: $${b} \\cdot ${N - k} = ${tex(b * (N - k))}$ TL`, `Kâr: $${tex(b * (N - k) - a * N)}$ TL`, `Yüzde: $\\frac{${tex(b * (N - k) - a * N)}}{${tex(a * N)}} \\cdot 100 = ${p}$`],
        });
      }
      const x = r.pick([10, 20, 25, 40, 50, 60]);
      let S0 = 1;
      while ((100 * S0) % (100 + x) !== 0 || (100 * S0) % (100 - x) !== 0) S0++;
      const S = S0 * r.int(1, Math.max(1, Math.floor(600 / S0)));
      const A1 = (100 * S) / (100 + x);
      const A2 = (100 * S) / (100 - x);
      const loss = A1 + A2 - 2 * S;
      return numQ({
        text: `Bir satıcı iki ürünün her birini $${tex(S)}$ TL'ye satıyor. Birinden yüzde $${x}$ kâr, öbüründen yüzde $${x}$ zarar ediyor. Satıcı toplamda kaç TL zarar etmiştir?`,
        ans: loss,
        unit: 'TL',
        wrong: goodWrong([(2 * S * x) / 100, A2 - S, S - A1, loss + 10, loss / 2]),
        sol: [`Kârlı ürünün alışı: $${tex(S)} \\div ${tex(1 + x / 100)} = ${tex(A1)}$`, `Zararlı ürünün alışı: $${tex(S)} \\div ${tex(1 - x / 100)} = ${tex(A2)}$`, `Toplam alış $${tex(A1 + A2)}$, toplam satış $${tex(2 * S)}$`, `Zarar: $${tex(loss)}$ TL`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Karışım problemleri
const karisim: Lesson = {
  id: 'tyt-karisim',
  goal: 'Madde miktarı = karışım × yüzde bağıntısıyla karıştırma, su ekleme ve buharlaştırma problemlerini tabloyla çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Ayran fazla tuzlu olunca su eklersin. Tuzun miktarı değişmez, ama tat hafifler.\n\nDeğişen şey tuzun **oranı**dır. Karışım problemleri bu farkı izler: madde ne kadar, karışım ne kadar?`,
      viz: { t: 'chart', kind: 'bar', data: [{ label: 'Tuz (önce)', value: 20 }, { label: 'Tuz (sonra)', value: 20 }, { label: 'Ayran (önce)', value: 200 }, { label: 'Ayran (sonra)', value: 400 }], unit: 'g' },
    },
    {
      k: 'explain',
      text: `Bir **karışım** iki şeyden oluşur: ölçtüğümüz **madde** (tuz, şeker, alkol) ve geri kalanı (çoğunlukla su).\n\n"Yüzde $20$ şekerli $300$ g şerbet" demek, şerbetin $\\%20$'sinin şeker olması demektir: $300 \\cdot 0{,}2 = 60$ g şeker.`,
      viz: { t: 'grid', w: 10, h: 5, rects: [{ x: 0, y: 0, w: 10, h: 1, tone: 'warn', label: 'şeker: 60 g' }, { x: 0, y: 1, w: 10, h: 4, tone: 'info', label: 'su: 240 g' }] },
      rule: `Madde miktarı $=$ karışım miktarı $\\cdot$ yüzde. Saf maddenin yüzdesi $100$, suyun yüzdesi $0$'dır.`,
    },
    {
      k: 'explain',
      text: `İki karışımı birleştirince karışım miktarları toplanır, madde miktarları da toplanır. **Yüzdeler toplanmaz.**\n\nYeni yüzde, toplam maddenin toplam karışıma oranıdır. Tablo bunu düzenli tutar.`,
      viz: { t: 'table', head: ['', 'Karışım', 'Yüzde', 'Madde'], rows: [['1.', '$300$', '$\\%20$', '$60$'], ['2.', '$200$', '$\\%40$', '$80$'], ['Toplam', '$500$', '$?$', '$140$']] },
      rule: `Karışımlar birleşince karışım miktarları ve madde miktarları toplanır; yeni yüzde $=$ toplam madde $\\div$ toplam karışım.`,
    },
    {
      k: 'quiz',
      text: `Yüzde $20$'lik $300$ g şekerli su ile yüzde $40$'lık $200$ g şekerli su karıştırılıyor. Yeni karışım yüzde kaç şekerlidir?`,
      options: ['$\\%30$', '$\\%28$', '$\\%60$', '$\\%14$', '$\\%25$'],
      answer: 1,
      why: `Şeker: $60 + 80 = 140$ g. Karışım: $500$ g. $\\frac{140}{500} = 0{,}28$, yani $\\%28$. $\\%30$ yüzdelerin ortalamasıdır; miktarlar eşit olmadığı için yanlıştır.`,
    },
    {
      k: 'explain',
      text: `Su eklersen ya da su buharlaştırırsan **madde miktarı değişmez**; yalnız karışım miktarı değişir.\n\n$\\%30$ tuzlu $200$ g suda $60$ g tuz var. Sürgüyle su ekle: tuz hep $60$ g, yüzde düşer.`,
      viz: {
        t: 'dyn',
        param: { label: 'Eklenen su', min: 0, max: 400, step: 100, value: 100, unit: 'g' },
        view: (w) => ({ t: 'chart', kind: 'bar', data: [{ label: 'Tuz', value: 60 }, { label: 'Karışım', value: 200 + w }], unit: 'g' }),
        caption: (w) => `$\\frac{60}{${200 + w}} = ${tex(60 / (200 + w))}$: karışım $\\%${tex((6000 / (200 + w)))}$ tuzlu.`,
      },
      rule: `Su eklenince ya da su buharlaşınca madde miktarı değişmez; yalnız karışım miktarı değişir.`,
    },
    {
      k: 'example',
      text: `Yüzde $20$ tuzlu $400$ g sudan kaç g su buharlaştırılırsa karışım yüzde $25$ tuzlu olur?`,
      lines: [
        `Tuz: $400 \\cdot 0{,}2 = 80$ g. Buharlaşmada tuz değişmez.`,
        `Yeni karışımda $80$ g tuz, karışımın $\\%25$'i olmalı.`,
        `Yeni karışım: $80 \\div 0{,}25 = 320$ g.`,
        `Buharlaşan su: $400 - 320 = 80$ g.`,
        `Denetle: $\\frac{80}{320} = \\frac{1}{4} = \\%25$. Doğru.`,
      ],
    },
    {
      k: 'input',
      text: `Yüzde $30$ alkollü $60$ litre karışıma kaç litre saf alkol eklenirse karışım yüzde $40$ alkollü olur?`,
      answer: 10,
      unit: 'litre',
      hints: [`Saf alkolün yüzdesi $100$'dür. Eklenen miktara $a$ de.`, `Alkol: $18 + a$, karışım: $60 + a$. Denklem: $18 + a = 0{,}4(60 + a)$.`],
      solution: `$18 + a = 24 + 0{,}4a$, yani $0{,}6a = 6$ ve $a = 10$ litre. Denetim: $\\frac{28}{70} = 0{,}4$.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Yüzdelerin ortalamasını alma. Ortalama, yalnız iki karışımın miktarı **eşitse** doğrudur.\n\nYeni yüzde her zaman iki yüzdenin arasındadır ve miktarı çok olan karışımın yüzdesine daha yakındır.`,
      viz: { t: 'numline', min: 10, max: 40, step: 5, marks: [{ x: 20, label: '%20 (300 g)' }, { x: 40, label: '%40 (200 g)' }, { x: 28, label: '%28', tone: 'ok' }, { x: 30, label: 'ort.', tone: 'err' }] },
      rule: `Karışımın yüzdesi iki yüzdenin arasındadır; miktarı çok olanın yüzdesine daha yakındır.`,
    },
    {
      k: 'quiz',
      text: `Yüzde $10$ tuzlu su ile yüzde $30$ tuzlu su karıştırılarak yüzde $25$ tuzlu $400$ g karışım elde ediliyor. Yüzde $30$'luk sudan kaç g kullanılmıştır?`,
      options: ['$100$', '$300$', '$200$', '$250$', '$150$'],
      answer: 1,
      why: `$\\%30$'luktan $x$ g: $0{,}3x + 0{,}1(400 - x) = 100$. Buradan $0{,}2x = 60$, $x = 300$. $100$, öbür karışımın miktarıdır. $\\%25$, $\\%30$'a yakın; çok olan $\\%30$'luktur.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 250 dolayı',
      who: 'Arşimet',
      text: `Anlatılana göre Kral Hieron, kuyumcunun altın taca gümüş katıp katmadığını Arşimet'e sordu. Arşimet tacın taşırdığı suyu, aynı ağırlıktaki saf altınınkiyle karşılaştırdı.\n\nHikâyeyi yaklaşık iki yüz yıl sonra Romalı Vitruvius yazdı; Arşimet'in kendi eserlerinde geçmez.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Hastanedeki serum yüzde $0{,}9$ tuzlu sudur. Eczacı ilacı sulandırırken madde miktarını sabit tutar.\n\n$22$ ayar altının $24$ parçasından $22$'si saf altındır. Araç radyatörüne antifriz ile su belli bir oranda konur.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Madde $=$ karışım $\\cdot$ yüzde. Saf madde $\\%100$, su $\\%0$.\n- Birleştirmede karışımları ve maddeleri ayrı ayrı topla.\n- Su ekleme ve buharlaşmada madde sabit kalır.\n\nKarıştırma: yeni yüzde, yüzdelerin ortalaması değildir.`,
    },
  ],
  gens: [
    // combining two mixtures
    (r, lv) => {
      const thing = r.pick(['tuzlu su', 'şekerli su', 'alkollü karışım']);
      if (lv === 1) {
        const [m1, p1, m2, p2, p] = find(() => {
          const m1 = r.int(2, 10) * 50;
          const m2 = r.int(2, 10) * 50;
          const p1 = r.int(1, 12) * 5;
          const p2 = r.int(1, 12) * 5;
          const p = (m1 * p1 + m2 * p2) / (m1 + m2);
          return m1 !== m2 && p1 !== p2 && isInt(p) && p !== (p1 + p2) / 2 ? [m1, p1, m2, p2, p] : null;
        });
        return numQ({
          text: `Yüzde $${p1}$ oranlı $${m1}$ g ${thing} ile yüzde $${p2}$ oranlı $${m2}$ g ${thing} karıştırılıyor. Yeni karışımın yüzdesi kaçtır?`,
          ans: p,
          fmt: (v) => pc(v),
          wrong: goodWrong([(p1 + p2) / 2, p1 + p2, (m1 * p2 + m2 * p1) / (m1 + m2), p + 5]),
          sol: [`Madde: $${m1} \\cdot ${tex(p1 / 100)} + ${m2} \\cdot ${tex(p2 / 100)} = ${tex((m1 * p1 + m2 * p2) / 100)}$ g`, `Karışım: $${m1 + m2}$ g`, `Yüzde: $\\frac{${tex((m1 * p1 + m2 * p2) / 100)}}{${m1 + m2}} \\cdot 100 = ${p}$`],
        });
      }
      if (lv === 2) {
        const [m1, p1, p2, p, m2] = find(() => {
          const m1 = r.int(2, 10) * 50;
          const p1 = r.int(1, 8) * 5;
          const p2 = p1 + r.int(2, 8) * 5;
          const p = p1 + r.int(1, (p2 - p1) / 5 - 1) * 5;
          const m2 = (m1 * (p - p1)) / (p2 - p);
          return isInt(m2) && m2 >= 20 && m2 !== m1 ? [m1, p1, p2, p, m2] : null;
        });
        return numQ({
          text: `Yüzde $${p1}$ oranlı $${m1}$ g ${thing} ile yüzde $${p2}$ oranlı ${thing} karıştırılarak yüzde $${p}$ oranlı bir karışım elde ediliyor. Yüzde $${p2}$ oranlı karışımdan kaç g kullanılmıştır?`,
          ans: m2,
          unit: 'g',
          wrong: goodWrong([(m1 * (p2 - p)) / (p - p1), m1, m1 + m2, m2 + 50]),
          sol: [`Yüzde $${p2}$ oranlıdan $x$ g olsun.`, `Madde: $${tex((m1 * p1) / 100)} + ${tex(p2 / 100)}x = ${tex(p / 100)}(${m1} + x)$`, `$${tex((p2 - p) / 100)}x = ${tex((m1 * (p - p1)) / 100)}$`, `Yanıt: $x = ${m2}$ g`],
        });
      }
      const [m, p1, a, b, p] = find(() => {
        const m = r.int(2, 10) * 50;
        const p1 = r.int(1, 8) * 5;
        const a = r.int(1, 8) * 10;
        const b = r.int(1, 8) * 10;
        const p = (((m * p1) / 100 + b) / (m + a + b)) * 100;
        return isInt(p) && p !== p1 ? [m, p1, a, b, Math.round(p)] : null;
      });
      return numQ({
        text: `Yüzde $${p1}$ tuzlu $${m}$ g tuzlu suya $${a}$ g su ve $${b}$ g tuz ekleniyor. Yeni karışım yüzde kaç tuzludur?`,
        ans: p,
        fmt: (v) => pc(v),
        wrong: goodWrong([(((m * p1) / 100 + b) / (m + b)) * 100, (((m * p1) / 100) / (m + a + b)) * 100, (((m * p1) / 100 + b) / m) * 100, p + 5]),
        sol: [`Tuz: $${m} \\cdot ${tex(p1 / 100)} + ${b} = ${tex((m * p1) / 100 + b)}$ g`, `Karışım: $${m} + ${a} + ${b} = ${m + a + b}$ g (eklenen tuz da karışıma girer)`, `Yüzde: $\\frac{${tex((m * p1) / 100 + b)}}{${m + a + b}} \\cdot 100 = ${p}$`],
      });
    },
    // adding water, evaporation
    (r, lv) => {
      if (lv === 1) {
        const [m, p, w, q] = find(() => {
          const m = r.int(2, 10) * 50;
          const p = r.int(2, 12) * 5;
          const w = r.int(1, 10) * 50;
          const q = (m * p) / (m + w);
          return isInt(q) ? [m, p, w, q] : null;
        });
        return numQ({
          text: `Yüzde $${p}$ şekerli $${m}$ g şerbete $${w}$ g su ekleniyor. Yeni şerbet yüzde kaç şekerlidir?`,
          ans: q,
          fmt: (v) => pc(v),
          wrong: goodWrong([(p * m) / w, p / 2, (m * p) / 100, q + 5, q - 5]),
          sol: [`Şeker: $${m} \\cdot ${tex(p / 100)} = ${tex((m * p) / 100)}$ g. Su eklenince değişmez.`, `Karışım: $${m + w}$ g`, `Yüzde: $\\frac{${tex((m * p) / 100)}}{${m + w}} \\cdot 100 = ${q}$`],
        });
      }
      if (lv === 2) {
        const [m, p1, p2, nm] = find(() => {
          const m = r.int(2, 12) * 50;
          const p1 = r.int(1, 8) * 5;
          const p2 = p1 + r.int(1, 6) * 5;
          const nm = (m * p1) / p2;
          return isInt(nm) && p2 < 100 ? [m, p1, p2, nm] : null;
        });
        return numQ({
          text: `Yüzde $${p1}$ tuzlu $${m}$ g sudan kaç g su buharlaştırılırsa yüzde $${p2}$ tuzlu su elde edilir?`,
          ans: m - nm,
          unit: 'g',
          wrong: goodWrong([nm, (m * (p2 - p1)) / 100, m - (m * p2) / p1, m - nm + 50]),
          sol: [`Tuz: $${m} \\cdot ${tex(p1 / 100)} = ${tex((m * p1) / 100)}$ g. Buharlaşmada değişmez.`, `Yeni karışım: $${tex((m * p1) / 100)} \\div ${tex(p2 / 100)} = ${nm}$ g`, `Buharlaşan su: $${m} - ${nm} = ${m - nm}$ g`],
        });
      }
      const [m, w, p1, p2] = find(() => {
        const p1 = r.int(2, 12) * 5;
        const p2 = r.int(1, p1 / 5 - 1) * 5;
        const w = r.int(1, 8) * 50;
        const m = (w * p2) / (p1 - p2);
        return isInt(m) && m >= 50 ? [m, w, p1, p2] : null;
      });
      return numQ({
        text: `Yüzde $${p1}$ tuzlu bir karışıma $${w}$ g su eklenince karışım yüzde $${p2}$ tuzlu oluyor. Karışımın ilk miktarı kaç gramdır?`,
        ans: m,
        unit: 'g',
        wrong: goodWrong([m + w, (w * p1) / (p1 - p2), (w * p2) / p1, m + 50]),
        sol: [`İlk miktar $x$ g. Tuz: $${tex(p1 / 100)}x$, su eklenince değişmez.`, `Denklem: $${tex(p1 / 100)}x = ${tex(p2 / 100)}(x + ${w})$`, `$${tex((p1 - p2) / 100)}x = ${tex((p2 * w) / 100)}$`, `Yanıt: $x = ${m}$ g`],
      });
    },
    // mixing to a target, pure substance, pouring out
    (r, lv) => {
      if (lv === 1) {
        const [M, p1, p2, p, x] = find(() => {
          const M = r.int(2, 12) * 50;
          const p1 = r.int(1, 6) * 5;
          const p2 = p1 + r.int(2, 8) * 5;
          const p = p1 + r.int(1, (p2 - p1) / 5 - 1) * 5;
          const x = (M * (p2 - p)) / (p2 - p1);
          return isInt(x) && x > 0 && x < M ? [M, p1, p2, p, x] : null;
        });
        return numQ({
          text: `Yüzde $${p1}$ ve yüzde $${p2}$ tuzlu iki tuzlu su karıştırılarak yüzde $${p}$ tuzlu $${M}$ g karışım elde ediliyor. Yüzde $${p1}$ tuzlu sudan kaç g kullanılmıştır?`,
          ans: x,
          unit: 'g',
          wrong: goodWrong([M - x, M / 2, (M * p1) / 100, x + 50]),
          sol: [`Yüzde $${p1}$ tuzludan $x$ g, öbüründen $${M} - x$ g.`, `Tuz: $${tex(p1 / 100)}x + ${tex(p2 / 100)}(${M} - x) = ${tex((M * p) / 100)}$`, `$${tex((p2 - p1) / 100)}x = ${tex((M * (p2 - p)) / 100)}$`, `Yanıt: $x = ${x}$ g`],
        });
      }
      if (lv === 2) {
        const [m, p1, p, a] = find(() => {
          const m = r.int(2, 12) * 10;
          const p1 = r.int(1, 10) * 5;
          const p = p1 + r.int(1, 6) * 5;
          const a = (m * (p - p1)) / (100 - p);
          return p < 100 && isInt(a) && a > 0 ? [m, p1, p, a] : null;
        });
        return numQ({
          text: `Yüzde $${p1}$ alkollü $${m}$ litre karışıma kaç litre saf alkol eklenirse karışım yüzde $${p}$ alkollü olur?`,
          ans: a,
          unit: 'litre',
          wrong: goodWrong([(m * (p - p1)) / 100, (m * (p - p1)) / p, a + 5, a * 2]),
          sol: [`Eklenen saf alkol $a$ litre; yüzdesi $100$.`, `Alkol: $${tex((m * p1) / 100)} + a = ${tex(p / 100)}(${m} + a)$`, `$${tex(1 - p / 100)}a = ${tex((m * (p - p1)) / 100)}$`, `Yanıt: $a = ${a}$ litre`],
        });
      }
      const [k, p] = r.pick([
        [2, 20],
        [2, 40],
        [2, 60],
        [2, 80],
        [3, 18],
        [3, 36],
        [3, 45],
        [3, 72],
        [3, 90],
        [4, 16],
        [4, 32],
        [4, 48],
        [4, 64],
      ]);
      const once = (p * (k - 1)) / k;
      const twice = (once * (k - 1)) / k;
      return numQ({
        text: `Bir kapta yüzde $${p}$ şekerli şerbet var. Şerbetin ${fk(1, k, 'i')} dökülüp yerine aynı miktarda su konuyor. Bu işlem bir kez daha yapılıyor. Kaptaki şerbet şimdi yüzde kaç şekerlidir?`,
        ans: twice,
        fmt: (v) => pc(v),
        wrong: goodWrong([(p * (k - 2)) / k, once, p / 2, twice + 2]),
        sol: [`Su eklenince miktar değişmez; yalnız şeker azalır. Her işlemde şekerin ${fk(k - 1, k)} kalır.`, `Birinci işlemden sonra: $${p} \\cdot ${fr(k - 1, k)} = ${tex(once)}$`, `İkinci işlemden sonra: $${tex(once)} \\cdot ${fr(k - 1, k)} = ${tex(twice)}$`, `Yanıt: ${pc(twice)}`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Grafik ve tablo problemleri
const DAYS = ['Pzt', 'Salı', 'Çrş', 'Prş', 'Cuma'];
/** n multiples of 5, each at least 10, that add up to 100 */
function parts100(r: Rng, n: number): number[] {
  return find(() => {
    const xs = range(1, n - 1).map(() => r.int(2, 8) * 5);
    const last = 100 - xs.reduce((a, b) => a + b, 0);
    return last >= 10 && new Set([...xs, last]).size === n ? [...xs, last] : null;
  });
}
const grafikProblem: Lesson = {
  id: 'tyt-grafik-problem',
  goal: 'Sütun, çizgi ve daire grafikleri ile tabloları okuyup birden çok bilgiyi birleştirerek problem çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Yeni nesil sorularda bilgi cümlede değil, bir grafikte ya da tabloda verilir. Sorunun yarısı doğru okumaktır.\n\nAşağıdaki grafik bir kırtasiyenin beş günlük defter satışını gösteriyor. Hangi gün en çok satış olmuş? Tek bakışta görürsün.`,
      viz: { t: 'chart', kind: 'bar', data: [{ label: 'Pzt', value: 30 }, { label: 'Salı', value: 45 }, { label: 'Çrş', value: 25 }, { label: 'Prş', value: 50 }, { label: 'Cuma', value: 40 }], unit: 'adet', title: 'Defter satışı' },
    },
    {
      k: 'explain',
      text: `**Sütun grafiği** sayıları sütun boyuyla gösterir. Okumadan önce üç şeye bak: başlık (ne ölçülüyor?), eksenler (hangi gün, hangi değer?) ve birim (adet mi, bin TL mi?).\n\nBirimi kaçırmak en pahalı hatadır: $40$ ile $40$ bin aynı değildir.`,
      viz: { t: 'chart', kind: 'bar', data: [{ label: 'Ocak', value: 12 }, { label: 'Şubat', value: 18 }, { label: 'Mart', value: 15 }], unit: 'bin TL', title: 'Aylık gelir' },
      rule: `Grafiği okumadan önce başlığa, eksenlere ve birime bak.`,
    },
    {
      k: 'explain',
      text: `**Çizgi grafiği** zamanla değişimi gösterir. İki nokta arasındaki fark, o aralıktaki değişimdir.\n\nÇizgi ne kadar dikse değişim o kadar büyüktür. Çizgi aşağı iniyorsa değer azalmıştır.`,
      viz: { t: 'chart', kind: 'line', data: [{ label: 'Ocak', value: 40 }, { label: 'Şubat', value: 55 }, { label: 'Mart', value: 50 }, { label: 'Nisan', value: 80 }, { label: 'Mayıs', value: 85 }], unit: 'kişi', title: 'Spor salonu üye sayısı' },
      rule: `Çizgi grafiğinde iki nokta arasındaki fark o aralıktaki değişimdir; en dik parça en büyük değişimdir.`,
    },
    {
      k: 'quiz',
      text: `Yukarıdaki spor salonu grafiğine göre üye sayısı hangi iki ay arasında en çok artmıştır?`,
      viz: { t: 'chart', kind: 'line', data: [{ label: 'Ocak', value: 40 }, { label: 'Şubat', value: 55 }, { label: 'Mart', value: 50 }, { label: 'Nisan', value: 80 }, { label: 'Mayıs', value: 85 }], unit: 'kişi' },
      options: ['Ocak – Şubat', 'Şubat – Mart', 'Mart – Nisan', 'Nisan – Mayıs', 'Ocak – Mart'],
      answer: 2,
      why: `Artışlar: Ocak–Şubat $15$, Şubat–Mart $-5$ (azalış), Mart–Nisan $30$, Nisan–Mayıs $5$. En büyük artış $30$ ile Mart–Nisan arasıdır.`,
    },
    {
      k: 'explain',
      text: `**Daire grafiği** bir bütünün nasıl paylaştığını gösterir. Bütün daire $360^\\circ$ ve $\\%100$'dür.\n\nBir dilimin açısı, payıyla orantılıdır: $\\%25$ dilim $90^\\circ$, $\\%10$ dilim $36^\\circ$ tutar.`,
      viz: { t: 'chart', kind: 'pie', data: [{ label: 'Yürüyerek 120°', value: 120 }, { label: 'Servis 90°', value: 90 }, { label: 'Otobüs 100°', value: 100 }, { label: 'Araba 50°', value: 50 }], title: 'Okula geliş' },
      rule: `Daire grafiğinde dilim açısı $= 360^\\circ \\cdot$ pay. Açısı $a$ olan dilimdeki sayı $=$ toplam $\\cdot \\frac{a}{360}$.`,
    },
    {
      k: 'example',
      text: `Yukarıdaki daire grafiği $720$ öğrencinin okula geliş yolunu gösteriyor. Otobüsle gelen kaç öğrenci vardır? Yürüyerek gelenler servisle gelenlerden kaç fazladır?`,
      lines: [
        `Otobüs dilimi $100^\\circ$. Pay: $\\frac{100}{360}$.`,
        `Otobüsle gelen: $720 \\cdot \\frac{100}{360} = 200$ öğrenci.`,
        `$1^\\circ$ kaç öğrenci? $720 \\div 360 = 2$.`,
        `Yürüyerek $120^\\circ$, servis $90^\\circ$: fark $30^\\circ$.`,
        `Fark: $30 \\cdot 2 = 60$ öğrenci.`,
      ],
    },
    {
      k: 'input',
      text: `Bir kırtasiyenin bir günlük satışı tabloda verilmiştir. Kırtasiyenin o günkü toplam geliri kaç TL'dir?`,
      viz: { t: 'table', head: ['Ürün', 'Birim fiyat', 'Satış adedi'], rows: [['Kalem', '$15$ TL', '$40$'], ['Defter', '$25$ TL', '$30$'], ['Silgi', '$5$ TL', '$60$']] },
      answer: 1650,
      unit: 'TL',
      hints: [`Her ürün için fiyat ile adedi çarp.`, `Kalem $600$, defter $750$ TL. Silgiyi de ekle.`],
      solution: `$15 \\cdot 40 + 25 \\cdot 30 + 5 \\cdot 60 = 600 + 750 + 300 = 1650$ TL.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Yüzde, ancak toplam bilinince sayıya döner. $A$ sınıfı $40$ kişi, $B$ sınıfı $75$ kişi olsun.\n\n$A$'nın $\\%50$'si $20$ kişi, $B$'nin $\\%40$'ı $30$ kişidir. Büyük yüzde, büyük sayı demek değildir. İki daire grafiğinin toplamlarına bak.`,
      rule: `Farklı toplamların yüzdeleri doğrudan karşılaştırılmaz; önce her yüzdeyi sayıya çevir.`,
    },
    {
      k: 'quiz',
      text: `Bir fabrikanın üç vardiyadaki üretimi grafikte verilmiştir. Her üründen $5$ TL kâr ediliyor. Gece vardiyasındaki ürünlerin yüzde $25$'i kusurlu çıkıyor ve satılmıyor. Fabrikanın toplam kârı kaç TL'dir?`,
      viz: { t: 'chart', kind: 'bar', data: [{ label: 'Sabah', value: 120 }, { label: 'Öğle', value: 90 }, { label: 'Gece', value: 60 }], unit: 'adet' },
      options: ['$1350$', '$1275$', '$1200$', '$1125$', '$255$'],
      answer: 1,
      why: `Gece: $60$'ın $\\%25$'i $15$ kusurlu, $45$ satılır. Satılan: $120 + 90 + 45 = 255$. Kâr: $255 \\cdot 5 = 1275$ TL. $1350$, kusurluları düşmez; $255$ adettir, TL değil.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1786 ve 1801',
      who: 'William Playfair',
      text: `Playfair, ticaret verilerini sayılarla değil çizimle gösterdi. 1786'da çizgi ve sütun grafiğini, 1801'de daire grafiğini yayımladı.\n\nAmacı, uzun tabloları okumaya vakti olmayanlara bilgiyi bir bakışta vermekti.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Elektrik faturanın arkasında son aylardaki tüketimini gösteren bir sütun grafiği vardır.\n\nTelefonundaki ekran süresi raporu günlük kullanımı sütunlarla, uygulamalara dağılımı dilimlerle gösterir. Hava durumu uygulaması sıcaklığı çizgi grafiğiyle verir.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Önce başlık, eksenler ve birim.\n- Sütun: karşılaştırma. Çizgi: zamanla değişim. Daire: bütünün payları ($360^\\circ = \\%100$).\n- Yeni nesil soruda bilgileri birleştir: grafikteki sayı $\\cdot$ tablodaki fiyat.\n\nKarıştırma: büyük yüzde, toplam küçükse küçük sayı olabilir.`,
    },
  ],
  gens: [
    // bar chart
    (r, lv) => {
      const item = r.pick(['ekmek', 'simit', 'gazete', 'dondurma']);
      if (lv === 1) {
        const vals = find(() => {
          const vs = DAYS.map(() => r.int(2, 18) * 5);
          return new Set(vs).size === 5 ? vs : null;
        });
        const mx = Math.max(...vals);
        const mn = Math.min(...vals);
        const sorted = [...vals].sort((a, b) => a - b);
        return numQ({
          text: `Grafik bir büfenin beş günlük ${item} satışını göstermektedir. En çok satış yapılan gün ile en az satış yapılan gün arasındaki fark kaç adettir?`,
          viz: { t: 'chart', kind: 'bar', data: DAYS.map((d, i) => ({ label: d, value: vals[i] })), unit: 'adet' },
          ans: mx - mn,
          wrong: goodWrong([mx, mn, mx + mn, mx - sorted[1], sorted[3] - mn]),
          sol: [`En çok: $${mx}$, en az: $${mn}$`, `Fark: $${mx} - ${mn} = ${mx - mn}$`],
        });
      }
      if (lv === 2) {
        const ps = parts100(r, 4);
        const T = r.pick([40, 60, 80, 120, 200, 240]);
        const vals = ps.map((p) => (p * T) / 100);
        const i = r.int(0, 3);
        const labels = DAYS.slice(0, 4);
        return numQ({
          text: `Grafik bir fırının dört günlük ${item} satışını göstermektedir. Dört günlük toplam satışın yüzde kaçı ${labels[i]} günü yapılmıştır?`,
          viz: { t: 'chart', kind: 'bar', data: labels.map((d, j) => ({ label: d, value: vals[j] })), unit: 'adet' },
          ans: ps[i],
          fmt: (v) => pc(v),
          wrong: goodWrong([vals[i], 25, ps[(i + 1) % 4], (vals[i] * 100) / Math.max(...vals), ps[i] + 5]),
          sol: [`Toplam: $${vals.join(' + ')} = ${T}$`, `${labels[i]}: $${vals[i]}$`, `Yüzde: $\\frac{${vals[i]}}{${T}} \\cdot 100 = ${ps[i]}$`],
        });
      }
      const [kg, price] = find(() => {
        const kg = range(1, 4).map(() => r.int(2, 12) * 5);
        const price = range(1, 4).map(() => r.int(4, 12) * 5);
        const g = kg.map((k, i) => k * price[i]);
        if (new Set(g).size !== 4 || new Set(kg).size !== 4) return null;
        const iMaxKg = kg.indexOf(Math.max(...kg));
        const iMaxG = g.indexOf(Math.max(...g));
        return iMaxKg !== iMaxG ? [kg, price] : null;
      });
      const labels = DAYS.slice(0, 4);
      const g = kg.map((k, i) => k * price[i]);
      const mx = Math.max(...g);
      const mn = Math.min(...g);
      const iK = kg.indexOf(Math.max(...kg));
      const jK = kg.indexOf(Math.min(...kg));
      return numQ({
        text: `Grafik bir manavın dört günde sattığı elma miktarını (kg) göstermektedir. Elmanın kilogram fiyatı günlere göre ${labels.map((d, i) => `${d} $${price[i]}$`).join(', ')} TL'dir. En çok gelir elde edilen gündeki gelir, en az gelir elde edilen gündekinden kaç TL fazladır?`,
        viz: { t: 'chart', kind: 'bar', data: labels.map((d, i) => ({ label: d, value: kg[i] })), unit: 'kg' },
        ans: mx - mn,
        unit: 'TL',
        wrong: goodWrong([g[iK] - g[jK], mx, (Math.max(...kg) - Math.min(...kg)) * price[iK], g[iK] - mn]),
        sol: [`Gelir $=$ kg $\\cdot$ fiyat.`, ...labels.map((d, i) => `${d}: $${kg[i]} \\cdot ${price[i]} = ${tex(g[i])}$`), `Fark: $${tex(mx)} - ${tex(mn)} = ${tex(mx - mn)}$ TL`],
      });
    },
    // pie chart
    (r, lv) => {
      const names =
        lv === 3
          ? r.pick([
              ['Roman', 'Şiir', 'Bilim', 'Tarih'],
              ['Öykü', 'Gezi', 'Sanat', 'Felsefe'],
            ])
          : r.pick([
              ['Futbol', 'Basketbol', 'Voleybol', 'Yüzme'],
              ['Kırmızı', 'Mavi', 'Yeşil', 'Sarı'],
              ['Roman', 'Şiir', 'Bilim', 'Tarih'],
            ]);
      const angles = find(() => {
        const xs = range(1, 3).map(() => r.int(2, 5) * 30);
        const last = 360 - xs.reduce((a, b) => a + b, 0);
        return last >= 30 && new Set([...xs, last]).size === 4 ? [...xs, last] : null;
      });
      const viz = { t: 'chart' as const, kind: 'pie' as const, data: names.map((n, i) => ({ label: `${n} ${angles[i]}°`, value: angles[i] })) };
      const i = r.int(0, 3);
      const N = 12 * r.int(5, 40);
      const cnt = (a: number) => (N * a) / 360;
      if (lv === 1) {
        return numQ({
          text: `Daire grafiği $${N}$ öğrencinin bir tercihini göstermektedir. ${names[i]} seçen kaç öğrenci vardır?`,
          viz,
          ans: cnt(angles[i]),
          wrong: goodWrong([angles[i], N / 4, (N * angles[i]) / 100, cnt(angles[(i + 1) % 4])]),
          sol: [`${names[i]} dilimi $${angles[i]}^\\circ$. Pay: $\\frac{${angles[i]}}{360}$`, `$${N} \\cdot \\frac{${angles[i]}}{360} = ${cnt(angles[i])}$`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: `Daire grafiği bir sınıftaki öğrencilerin bir tercihini göstermektedir. ${names[i]} seçen $${cnt(angles[i])}$ öğrenci olduğuna göre toplam kaç öğrenci vardır?`,
          viz,
          ans: N,
          wrong: goodWrong([(cnt(angles[i]) * 100) / angles[i], cnt(angles[i]) * 4, cnt(angles[i]) + 360, N + 12]),
          sol: [`$${angles[i]}^\\circ$ dilim $${cnt(angles[i])}$ öğrenci.`, `$30^\\circ$ dilim: $${cnt(angles[i])} \\cdot \\frac{30}{${angles[i]}} = ${N / 12}$ öğrenci`, `Bütün daire $12$ tane $30^\\circ$: $12 \\cdot ${N / 12} = ${N}$`],
        });
      }
      const [a, b] = find(() => {
        const a = r.int(0, 3);
        const b = r.int(0, 3);
        return a !== b && a !== i && b !== i && angles[a] > angles[b] ? [a, b] : null;
      });
      const D = cnt(angles[a]) - cnt(angles[b]);
      return numQ({
        text: `Daire grafiği bir kütüphanedeki kitapların türlere göre dağılımını göstermektedir. ${names[a]} kitapları ${names[b]} kitaplarından $${D}$ fazladır. Kütüphanede kaç ${names[i]} kitabı vardır?`,
        viz,
        ans: cnt(angles[i]),
        wrong: goodWrong([N, (D * angles[i]) / 100, D, cnt(angles[i]) + D]),
        sol: [`Açı farkı: $${angles[a]}^\\circ - ${angles[b]}^\\circ = ${angles[a] - angles[b]}^\\circ$ ve bu $${D}$ kitaptır.`, `$30^\\circ$ dilim: $${D} \\cdot \\frac{30}{${angles[a] - angles[b]}} = ${N / 12}$ kitap`, `${names[i]} dilimi $${angles[i]}^\\circ$, yani $${angles[i] / 30}$ tane $30^\\circ$: $${angles[i] / 30} \\cdot ${N / 12} = ${cnt(angles[i])}$`],
      });
    },
    // tables
    (r, lv) => {
      if (lv === 1) {
        const items = r.shuffle(['Kalem', 'Defter', 'Silgi', 'Cetvel', 'Boya']).slice(0, 3);
        const pr = items.map(() => r.int(1, 8) * 5);
        const qt = items.map(() => r.int(2, 12) * 5);
        const tot = pr.reduce((s, p, i) => s + p * qt[i], 0);
        return numQ({
          text: `Bir kırtasiyenin bir günlük satışı tabloda verilmiştir. Kırtasiyenin o günkü toplam geliri kaç TL'dir?`,
          viz: { t: 'table', head: ['Ürün', 'Fiyat (TL)', 'Adet'], rows: items.map((it, i) => [it, `$${pr[i]}$`, `$${qt[i]}$`]) },
          ans: tot,
          unit: 'TL',
          wrong: goodWrong([pr.reduce((a, b) => a + b, 0) * qt.reduce((a, b) => a + b, 0), tot - pr[2] * qt[2], tot + 50, tot - 50]),
          sol: [...items.map((it, i) => `${it}: $${pr[i]} \\cdot ${qt[i]} = ${pr[i] * qt[i]}$`), `Toplam: $${tex(tot)}$ TL`],
        });
      }
      if (lv === 2) {
        const L = r.pick([100, 150, 200]);
        const a = r.int(2, 4);
        const b = a + r.int(1, 3);
        const C = L + r.int(1, 15) * 10;
        const bill = L * a + (C - L) * b;
        return numQ({
          text: `Tablo bir ilçedeki elektrik tarifesini göstermektedir. Bir ev bir ayda $${C}$ kWh elektrik harcamıştır. Bu evin faturası kaç TL'dir?`,
          viz: { t: 'table', head: ['Tüketim', 'Birim fiyat'], rows: [[`İlk $${L}$ kWh`, `$${a}$ TL`], [`$${L}$ kWh'yi aşan kısım`, `$${b}$ TL`]] },
          ans: bill,
          unit: 'TL',
          wrong: goodWrong([C * b, C * a, L * a + C * b, bill + b * 10]),
          sol: [`İlk $${L}$ kWh: $${L} \\cdot ${a} = ${L * a}$ TL`, `Aşan kısım: $${C} - ${L} = ${C - L}$ kWh, $${C - L} \\cdot ${b} = ${(C - L) * b}$ TL`, `Fatura: $${L * a} + ${(C - L) * b} = ${tex(bill)}$ TL`],
        });
      }
      const goods = r.shuffle(['Süt (L)', 'Ekmek', 'Peynir (kg)', 'Yumurta (koli)', 'Elma (kg)']).slice(0, 3);
      const need = goods.map(() => r.int(1, 4));
      const [pa, pb] = find(() => {
        const pa = goods.map(() => r.int(4, 40) * 5);
        const pb = pa.map((p) => p + r.int(-4, 4) * 5);
        const ta = pa.reduce((s, p, i) => s + p * need[i], 0);
        const tb = pb.reduce((s, p, i) => s + p * need[i], 0);
        const sa = pa.reduce((x, y) => x + y, 0);
        const sb = pb.reduce((x, y) => x + y, 0);
        return pb.every((p) => p > 0) && ta !== tb && sa !== sb && Math.abs(ta - tb) !== Math.abs(sa - sb) ? [pa, pb] : null;
      });
      const ta = pa.reduce((s, p, i) => s + p * need[i], 0);
      const tb = pb.reduce((s, p, i) => s + p * need[i], 0);
      return numQ({
        text: `Tablo iki marketteki fiyatları göstermektedir. Ayşe ${goods.map((g, i) => `$${need[i]}$ birim ${g.replace(/ \(.*\)/, '').toLocaleLowerCase('tr')}`).join(', ')} alacaktır. Alışverişi ucuz olan marketten yaparsa kaç TL tasarruf eder?`,
        viz: { t: 'table', head: ['Ürün', 'A market (TL)', 'B market (TL)'], rows: goods.map((g, i) => [g, `$${pa[i]}$`, `$${pb[i]}$`]) },
        ans: Math.abs(ta - tb),
        unit: 'TL',
        wrong: goodWrong([Math.abs(pa.reduce((x, y) => x + y, 0) - pb.reduce((x, y) => x + y, 0)), Math.min(ta, tb), Math.abs(ta - tb) + 5, Math.abs(ta - tb) * 2]),
        sol: [`A market: $${pa.map((p, i) => `${p} \\cdot ${need[i]}`).join(' + ')} = ${tex(ta)}$ TL`, `B market: $${pb.map((p, i) => `${p} \\cdot ${need[i]}`).join(' + ')} = ${tex(tb)}$ TL`, `Fark: $${tex(Math.abs(ta - tb))}$ TL. Fiyatları değil, sepetin toplamını karşılaştır.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sayısal mantık problemleri
const COLORS = ['kırmızı', 'mavi', 'yeşil', 'sarı', 'beyaz', 'siyah'];
const mantikProblem: Lesson = {
  id: 'tyt-mantik-problem',
  goal: 'Örüntü, sıralama, eşleştirme ve en kötü durum düşüncesiyle sayısal mantık sorularını adım adım çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Çekmecede $5$ kırmızı ve $5$ mavi çorap var. Karanlıkta bakmadan en az kaç çorap alırsan aynı renkten bir çift **kesin** olur?\n\nBu soru formül istemez. Düzenli düşünmeyi ister. Sayısal mantık soruları böyledir: deneme, tablo ve akıl yürütme.`,
      viz: { t: 'dots', groups: [5, 5], labels: ['kırmızı', 'mavi'] },
    },
    {
      k: 'explain',
      text: `**Örüntü** sorusunda ardışık terimlerin farkına bak. Farklar sabitse her adımda aynı sayı eklenir.\n\nFarklar da değişiyorsa farkların farkına bak: $2, 5, 10, 17, 26$ dizisinde farklar $3, 5, 7, 9$. Sonraki fark $11$, sonraki terim $37$.`,
      viz: { t: 'table', head: ['Terim', '$2$', '$5$', '$10$', '$17$', '$26$', '$?$'], rows: [['Fark', '', '$3$', '$5$', '$7$', '$9$', '$11$']] },
      rule: `Örüntüde ardışık terimlerin farkına bak; farklar sabit değilse farkların farkına bak.`,
    },
    {
      k: 'explain',
      text: `**Eşleştirme** sorusunda bir tablo kur: satırlara kişiler, sütunlara seçenekler. Olan eşleşmeye **E** (evet), olmayana **H** (hayır) yaz.\n\nHer satırda ve her sütunda tek E olabilir. Bir satırda tek boş kutu kaldıysa oraya E yazılır.`,
      viz: { t: 'table', head: ['', 'Yüzme', 'Tenis', 'Satranç'], rows: [['Ali', 'H', 'H', 'E'], ['Ece', 'H', 'E', 'H'], ['Can', 'E', 'H', 'H']] },
      rule: `Eşleştirmede tablo kur; kesin bilgileri işaretle, her satırda ve sütunda tek E kalana kadar ele.`,
    },
    {
      k: 'quiz',
      text: `$3, 7, 15, 31, \\ldots$ dizisinin sonraki terimi kaçtır?`,
      options: ['$47$', '$63$', '$62$', '$48$', '$57$'],
      answer: 1,
      why: `Her terim bir öncekinin $2$ katının $1$ fazlası: $3 \\cdot 2 + 1 = 7$, $7 \\cdot 2 + 1 = 15$. Sonraki: $31 \\cdot 2 + 1 = 63$. Farklar da $4, 8, 16$ diye ikiye katlanır: $31 + 32 = 63$. $47$, farkı $16$ sanar.`,
    },
    {
      k: 'explain',
      text: `**Sıralama** sorusunda kişileri bir doğru üzerine diz. Her bilgiyi tek tek yerleştir.\n\n"Can, Ali'den uzun. Ece, Can'dan kısa ama Ali'den uzun." Önce Ali ile Can'ı yerleştir, sonra Ece'yi araya koy: Ali $<$ Ece $<$ Can.`,
      viz: { t: 'numline', min: 0, max: 4, marks: [{ x: 1, label: 'Ali' }, { x: 2, label: 'Ece', tone: 'acc' }, { x: 3, label: 'Can' }] },
      rule: `Sıralama sorularında kişileri bir doğru üzerine diz; her bilgiyi tek tek yerleştir.`,
    },
    {
      k: 'example',
      text: `Ali, Ece ve Can'dan her biri farklı bir spor yapıyor: yüzme, tenis, satranç. Ali yüzme ve tenis yapmıyor. Ece yüzmüyor. Kim hangi sporu yapıyor?`,
      viz: { t: 'table', head: ['', 'Yüzme', 'Tenis', 'Satranç'], rows: [['Ali', 'H', 'H', '?'], ['Ece', 'H', '', ''], ['Can', '', '', '']] },
      lines: [
        `Ali'nin satırında yalnız satranç boş: Ali satranç yapar.`,
        `Satranç sütunu doldu: Ece ve Can satranç yapmaz.`,
        `Ece'nin satırında yüzme H, satranç H: Ece tenis yapar.`,
        `Geriye Can ve yüzme kaldı: Can yüzer.`,
        `Denetle: her satırda ve her sütunda tek E var.`,
      ],
    },
    {
      k: 'input',
      text: `Bir sinema kuyruğunda Deniz baştan $7$., sondan $12$. sıradadır. Kuyrukta kaç kişi vardır?`,
      answer: 18,
      hints: [`Deniz'in önünde kaç kişi var? Arkasında kaç kişi var?`, `Önünde $6$, arkasında $11$ kişi var. Deniz'i de say.`],
      solution: `$6 + 1 + 11 = 18$. Kısa yol: $7 + 12 - 1 = 18$; Deniz iki kez sayıldığı için $1$ çıkarılır.`,
    },
    {
      k: 'explain',
      text: `**Güvercin yuvası ilkesi**: $4$ güvercin $3$ yuvaya girerse en az bir yuvada en az $2$ güvercin olur. Çünkü her yuvaya birer güvercin koysan bile biri açıkta kalır.\n\nÇoraplarda yuvalar renklerdir. $2$ renk var: $3$ çorap alırsan ikisi aynı renkte olur.`,
      viz: { t: 'dots', groups: [2, 1, 1], labels: ['1. yuva', '2. yuva', '3. yuva'] },
      rule: `$n$ kutuya $n + 1$ nesne konursa en az bir kutuda en az $2$ nesne olur (güvercin yuvası ilkesi).`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `"En az kaç tane alınırsa **kesin**" sorusunda şansın sana en kötü davrandığını düşün.\n\n$4$ kırmızı, $6$ mavi, $5$ yeşil top var. Kesin $2$ kırmızı için en kötü durumda önce bütün mavi ve yeşiller gelir: $6 + 5 + 2 = 13$ top.`,
    },
    {
      k: 'quiz',
      text: `Bir torbada $3$ kırmızı, $5$ mavi ve $7$ yeşil bilye var. Bakmadan en az kaç bilye alınırsa her renkten en az bir bilye kesin alınmış olur?`,
      options: ['$3$', '$13$', '$9$', '$15$', '$11$'],
      answer: 1,
      why: `En kötü durum: önce $7$ yeşil, sonra $5$ mavi gelir. Sonraki bilye kesin kırmızıdır: $7 + 5 + 1 = 13$. $9$, en az olan iki rengi alır; en kötü durum en çok olanlardan başlar.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1736',
      who: 'Leonhard Euler',
      text: `Königsberg'de yedi köprü vardı. Her köprüden yalnız bir kez geçen bir yürüyüş yapılabilir mi?\n\nEuler şehri noktalara ve çizgilere indirgedi ve bunun imkânsız olduğunu ispatladı. Deneme yapmadan, yalnız akıl yürütmeyle. Çizge kuramı böyle doğdu.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Sudoku ve kakuro bulmacaları eşleştirme ve eleme ile çözülür.\n\nOkul ders programı hazırlanırken hangi öğretmenin hangi saatte hangi sınıfa gireceği bir eşleştirme tablosuyla bulunur. Navigasyon uygulamaları yolları noktalar ve çizgiler olarak görür.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Örüntü: farklara, gerekirse farkların farkına bak.\n- Eşleştirme: tablo kur, ele. Sıralama: bir doğruya diz.\n- "En az kaç ... kesin": en kötü durumu düşün; güvercin yuvası ilkesi.\n\nKarıştırma: baştan $a$., sondan $b$. olan kişi için toplam $a + b - 1$'dir, $a + b$ değil.`,
    },
  ],
  gens: [
    // patterns
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(-10, 20);
        const d = r.nz(-9, 12);
        const n = r.int(8, 20);
        const terms = range(0, 3).map((i) => a + i * d);
        const ans = a + (n - 1) * d;
        return numQ({
          text: `$${terms.map(tex).join(', ')}, \\ldots$ diye devam eden dizinin $${n}$. terimi kaçtır?`,
          ans,
          positive: false,
          wrong: [a + n * d, n * d, a + (n - 2) * d, ans + 1],
          sol: [`Ardışık terimler arasındaki fark: $${tex(d)}$`, `$${n}$. terime gelmek için ilk terime $${n - 1}$ kez fark eklenir.`, `$${tex(a)} + ${n - 1} \\cdot ${d < 0 ? `(${tex(d)})` : tex(d)} = ${tex(ans)}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(1, 10);
        const d0 = r.int(1, 6);
        const s = r.int(1, 4);
        const terms = [a];
        for (let i = 1; i < 6; i++) terms.push(terms[i - 1] + d0 + (i - 1) * s);
        const shown = terms.slice(0, 5);
        const ans = terms[5];
        const lastDiff = terms[4] - terms[3];
        return numQ({
          text: `$${shown.join(', ')}, \\ldots$ dizisinin sonraki terimi kaçtır?`,
          ans,
          wrong: goodWrong([terms[4] + lastDiff, terms[4] + lastDiff + 2 * s, ans + 1, ans - 1]),
          sol: [`Farklar: $${range(1, 4).map((i) => shown[i] - shown[i - 1]).join(', ')}$`, `Farklar her adımda $${s}$ artıyor. Sonraki fark: $${lastDiff + s}$`, `Sonraki terim: $${terms[4]} + ${lastDiff + s} = ${ans}$`],
        });
      }
      const [shape, k, c] = r.pick([
        ['kare', 3, 1],
        ['üçgen', 2, 1],
        ['altıgen', 5, 1],
        ['beşgen', 4, 1],
      ] as [string, number, number][]);
      const n = r.int(10, 50);
      const ans = k * n + c;
      return numQ({
        text: `Kibrit çöpleriyle yan yana, birer kenarı ortak ${shape}ler yapılıyor. $1$ ${shape} için $${k + c}$, $2$ ${shape} için $${2 * k + c}$, $3$ ${shape} için $${3 * k + c}$ çöp gerekiyor. $${n}$ ${shape} için kaç çöp gerekir?`,
        ans,
        wrong: goodWrong([(k + c) * n, k * n, k * n + 2 * c, (k + c) * n - n]),
        sol: [`Her yeni ${shape} $${k}$ çöp ekler; ortak kenar yeniden kullanılır.`, `İlk ${shape} $${k + c}$ çöp. Sonraki $${n - 1}$ ${shape} için $${n - 1} \\cdot ${k}$ çöp.`, `Toplam: $${k + c} + ${n - 1} \\cdot ${k} = ${ans}$`],
      });
    },
    // places in a row, page numbers
    (r, lv) => {
      const [a, b] = r.shuffle(NAMES).slice(0, 2);
      if (lv === 1) {
        const f = r.int(3, 25);
        const l = r.int(3, 25);
        return numQ({
          text: `Bir kuyrukta ${a} baştan $${f}$., sondan $${l}$. sıradadır. Kuyrukta kaç kişi vardır?`,
          ans: f + l - 1,
          wrong: goodWrong([f + l, f + l - 2, Math.abs(f - l), f + l + 1]),
          sol: [`${a}${sx(a, 'in')} önünde $${f - 1}$, arkasında $${l - 1}$ kişi var.`, `Toplam: $${f - 1} + 1 + ${l - 1} = ${f + l - 1}$`],
        });
      }
      if (lv === 2) {
        const [n, pa, lb] = find(() => {
          const n = r.int(15, 40);
          const pa = r.int(2, n - 1);
          const lb = r.int(2, n - 1);
          const pb = n - lb + 1;
          return Math.abs(pb - pa) >= 3 ? [n, pa, lb] : null;
        });
        const pb = n - lb + 1;
        const between = Math.abs(pb - pa) - 1;
        return numQ({
          text: `$${n}$ kişilik bir sırada ${a} baştan $${pa}$., ${b} sondan $${lb}$. sıradadır. ${a} ile ${b} arasında kaç kişi vardır?`,
          ans: between,
          wrong: goodWrong([between + 1, between + 2, Math.abs(n - pa - lb), between - 1]),
          sol: [`${b} baştan kaçıncı? $${n} - ${lb} + 1 = ${pb}$.`, `${a} $${pa}$., ${b} $${pb}$. sırada.`, `Aradaki kişiler: $${Math.max(pa, pb)} - ${Math.min(pa, pb)} - 1 = ${between}$`],
        });
      }
      const P = r.int(100, 450);
      const D = 9 + 180 + 3 * (P - 99);
      return numQ({
        text: `Bir kitabın sayfaları $1$'den başlayarak numaralandırılmıştır. Sayfa numaralarını yazmak için toplam $${tex(D)}$ rakam kullanılmıştır. Kitap kaç sayfadır?`,
        ans: P,
        wrong: goodWrong([D / 3, (D - 9) / 2, P - 1, P + 1, Math.round((D - 189) / 3)]),
        sol: [`$1$–$9$: $9$ sayfa, $9$ rakam.`, `$10$–$99$: $90$ sayfa, $180$ rakam. Toplam $189$ rakam.`, `Kalan $${tex(D)} - 189 = ${D - 189}$ rakam, üç basamaklı sayfalar: $${D - 189} \\div 3 = ${(D - 189) / 3}$ sayfa.`, `Son sayfa: $99 + ${(D - 189) / 3} = ${P}$`],
      });
    },
    // the worst case
    (r, lv) => {
      const n = lv === 1 ? r.int(2, 5) : r.int(3, 4);
      const cols = r.shuffle(COLORS).slice(0, n);
      const cnt = cols.map(() => r.int(3, 12));
      const list = cols.map((c, i) => `$${cnt[i]}$ ${c}`).join(', ');
      const [obj, objs, objIn] = r.pick([['bilye', 'bilyeler', 'bilyenin'], ['top', 'toplar', 'topun'], ['eldiven', 'eldivenler', 'eldivenin']]);
      if (lv === 1) {
        return numQ({
          text: `Bir kutuda ${list} ${obj} var. Bakmadan en az kaç ${obj} alınırsa aynı renkten iki ${obj} kesin alınmış olur?`,
          ans: n + 1,
          wrong: goodWrong([2, n, n + 2, Math.max(...cnt) + 1, 2 * n]),
          sol: [`Renk sayısı: $${n}$. En kötü durumda ilk $${n}$ ${objIn} hepsi farklı renktedir.`, `Sonraki ${obj} mutlaka bir rengi tekrar eder.`, `Yanıt: $${n} + 1 = ${n + 1}$`],
        });
      }
      const i = r.int(0, n - 1);
      if (lv === 2) {
        const m = r.int(2, Math.min(3, cnt[i]));
        const others = cnt.reduce((s, c) => s + c, 0) - cnt[i];
        return numQ({
          text: `Bir kutuda ${list} ${obj} var. Bakmadan en az kaç ${obj} alınırsa $${m}$ ${cols[i]} ${obj} kesin alınmış olur?`,
          ans: others + m,
          wrong: goodWrong([m, n + m, others + m - 1, others + 1, cnt.reduce((s, c) => s + c, 0)]),
          sol: [`En kötü durum: önce ${cols[i]} olmayan bütün ${objs} gelir: $${others}$ tane.`, `Sonra $${m}$ ${cols[i]} ${obj} gerekir.`, `Yanıt: $${others} + ${m} = ${others + m}$`],
        });
      }
      const total = cnt.reduce((s, c) => s + c, 0);
      const mn = Math.min(...cnt);
      return numQ({
        text: `Bir kutuda ${list} ${obj} var. Bakmadan en az kaç ${obj} alınırsa her renkten en az bir ${obj} kesin alınmış olur?`,
        ans: total - mn + 1,
        wrong: goodWrong([n, total - mn, total - Math.max(...cnt) + 1, total, n + 1]),
        sol: [`En kötü durum: en az sayıdaki renk (${cols[cnt.indexOf(mn)]}, $${mn}$ tane) en sona kalır.`, `Önce öbür renklerin hepsi gelir: $${total} - ${mn} = ${total - mn}$`, `Sonraki ${obj} son rengi getirir: $${total - mn + 1}$`],
      });
    },
  ],
};

export default [sayiProblem, yasProblem, isciProblem, hareketProblem, yuzdeProblem, karZarar, karisim, grafikProblem, mantikProblem] satisfies Lesson[];
