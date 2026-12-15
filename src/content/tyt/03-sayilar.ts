// TYT · Sayılar
import type { Lesson, Question, Rng } from '../types';
import { fracQ, mcq, numQ } from '../../core/q';
import { fr, gcd, lcm, primeFactors, simp, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
const NAMES = ['Ali', 'Ece', 'Can', 'Elif', 'Mert', 'Zeynep', 'Deniz', 'Ayşe'];
const range = (a: number, b: number): number[] => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const sum = (xs: number[]): number => xs.reduce((s, x) => s + x, 0);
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
/** a fraction question whose answer is between 0 and 1: every wrong option stays between 0 and 1 too */
function frac01Q(o: { text: string; ans: [number, number]; wrong: [number, number][]; sol: string[]; hint?: string }): Question {
  const a = simp(o.ans[0], o.ans[1]);
  const key = (n: number, d: number) => {
    const f = simp(n, d);
    return `${f.n}/${f.d}`;
  };
  const seen = new Set<string>([key(a.n, a.d)]);
  const ok: [number, number][] = [];
  const extra: [number, number][] = [
    [a.n, a.d + 1],
    [a.n + 1, a.d + 1],
    [a.n, a.d + 2],
    [Math.max(1, a.n - 1), a.d],
    [a.n + 1, a.d + 2],
    [a.n, 2 * a.d],
    [1, a.d],
    [a.n, a.d + 3],
  ];
  for (const [n, d] of [...o.wrong, ...extra]) {
    if (d <= 0 || n <= 0 || n >= d) continue;
    const k = key(n, d);
    if (seen.has(k)) continue;
    seen.add(k);
    ok.push([n, d]);
  }
  return fracQ({ text: o.text, ans: o.ans, wrong: ok.slice(0, 4), sol: o.sol, hint: o.hint });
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
/** a Turkish case ending after a number, with the apostrophe: ek(10, 'e') = "'a", ek(4, 'dir') = "'tür" */
function ek(x: number | string, t: 'e' | 'den' | 'dir' | 'in' | 'i'): string {
  const w = lastWord(Number(x));
  const vowels = [...w].filter((c) => 'aıoueiöü'.includes(c));
  const v = vowels[vowels.length - 1];
  const back = 'aıou'.includes(v);
  const four = v === 'a' || v === 'ı' ? 'ı' : v === 'o' || v === 'u' ? 'u' : v === 'e' || v === 'i' ? 'i' : 'ü';
  const endV = 'aıoueiöü'.includes(w[w.length - 1]);
  const hard = 'çfhkpsşt'.includes(w[w.length - 1]);
  const two = back ? 'a' : 'e';
  if (t === 'e') return `'${endV ? 'y' : ''}${two}`;
  if (t === 'den') return `'${hard ? 't' : 'd'}${two}n`;
  if (t === 'dir') return `'${hard ? 't' : 'd'}${four}r`;
  if (t === 'in') return `'${endV ? 'n' : ''}${four}n`;
  return `'${endV ? 'y' : ''}${four}`;
}

const NN = '\\mathbb{N}';
const NP = '\\mathbb{N}^+';
const ZZ = '\\mathbb{Z}';
const QQ = '\\mathbb{Q}';
const QI = "\\mathbb{Q}'";
const RR = '\\mathbb{R}';

// ---------------------------------------------------------------- Sayı kümeleri
/** P: sayma sayısı, N: 0, Z: negatif tam sayı, Q: tam olmayan rasyonel, I: irrasyonel */
type Kind = 'P' | 'N' | 'Z' | 'Q' | 'I';
interface Num {
  s: string;
  k: Kind;
  why: string;
}
const KIND_SET: Record<Kind, string> = { P: NP, N: NN, Z: ZZ, Q: QQ, I: QI };
const KIND_NAME: Record<Kind, string> = { P: 'sayma sayısı', N: 'doğal sayı (sıfır)', Z: 'negatif tam sayı', Q: 'tam olmayan rasyonel sayı', I: 'irrasyonel sayı' };
const SETS_OF: Record<Kind, string[]> = { P: [NP, NN, ZZ, QQ, RR], N: [NN, ZZ, QQ, RR], Z: [ZZ, QQ, RR], Q: [QQ, RR], I: [QI, RR] };
const isRational = (k: Kind) => k !== 'I';
const isInteger = (k: Kind) => k === 'P' || k === 'N' || k === 'Z';
const isNatural = (k: Kind) => k === 'P' || k === 'N';

function numItem(r: Rng, lv: 1 | 2 | 3): Num {
  const sq = r.int(2, 9);
  const non = r.pick([2, 3, 5, 6, 7, 10, 11, 13]);
  const makers: (() => Num)[][] = [
    [
      () => {
        const k = r.int(2, 40);
        return { s: `${k}`, k: 'P', why: 'pozitif tam sayıdır' };
      },
      () => ({ s: '0', k: 'N', why: 'sıfır doğal sayıdır, sayma sayısı değildir' }),
      () => {
        const k = r.int(1, 30);
        return { s: `-${k}`, k: 'Z', why: 'negatif tam sayıdır' };
      },
      () => {
        const b = r.int(2, 9);
        let a = r.int(1, 20);
        if (a % b === 0) a += 1;
        return { s: `\\frac{${a}}{${b}}`, k: 'Q', why: 'iki tam sayının oranıdır, tam sayı değildir' };
      },
      () => ({ s: `\\sqrt{${non}}`, k: 'I', why: `$${non}$ tam kare değildir` }),
      () => ({ s: '\\pi', k: 'I', why: '$\\pi$ irrasyoneldir' }),
    ],
    [
      () => {
        const b = r.int(2, 6);
        return { s: `-\\frac{${sq * b}}{${b}}`, k: 'Z', why: `$-${sq}$ eder` };
      },
      () => ({ s: `\\sqrt{${sq * sq}}`, k: 'P', why: `$${sq}$ eder` }),
      () => ({ s: `-\\sqrt{${sq * sq}}`, k: 'Z', why: `$-${sq}$ eder` }),
      () => {
        const d = r.pick([0.25, 0.5, 1.5, 2.75, 0.2, 3.4]);
        return { s: tex(d), k: 'Q', why: 'sonlu ondalık sayı bir kesirdir' };
      },
      () => ({ s: `${sq}\\sqrt{${non}}`, k: 'I', why: `$\\sqrt{${non}}$ irrasyoneldir` }),
      () => ({ s: `0{,}\\overline{${r.int(1, 8)}}`, k: 'Q', why: 'devirli ondalık sayı rasyoneldir' }),
    ],
    [
      () => {
        const [a, b, v] = r.pick([
          [2, 8, 4],
          [3, 12, 6],
          [2, 18, 6],
          [5, 20, 10],
          [3, 27, 9],
        ]);
        return { s: `\\sqrt{${a}} \\cdot \\sqrt{${b}}`, k: 'P', why: `$\\sqrt{${a * b}} = ${v}$` };
      },
      () => ({ s: `\\frac{\\sqrt{2}}{\\sqrt{8}}`, k: 'Q', why: '$\\sqrt{2/8} = \\sqrt{1/4} = 1/2$' }),
      () => ({ s: `(\\sqrt{${non}})^2 - ${non}`, k: 'N', why: `$${non} - ${non} = 0$` }),
      () => ({ s: `1 - \\sqrt{${sq * sq}}`, k: 'Z', why: `$1 - ${sq} = ${1 - sq}$` }),
      () => ({ s: `\\sqrt{${non}} + 1`, k: 'I', why: 'irrasyonele tam sayı eklenince irrasyonel kalır' }),
      () => {
        const [s, v] = r.pick([
          ['0{,}09', '0{,}3'],
          ['2{,}25', '1{,}5'],
          ['0{,}16', '0{,}4'],
        ]);
        return { s: `\\sqrt{${s}}`, k: 'Q', why: `$${v}$ eder` };
      },
      () => ({ s: '\\pi - 3', k: 'I', why: '$\\pi$ irrasyoneldir' }),
    ],
  ];
  const lists = makers.slice(0, lv).flat();
  return r.pick(lists)();
}

const sayiKumeleri: Lesson = {
  id: 'tyt-sayi-kumeleri',
  goal: 'Doğal, tam, rasyonel, irrasyonel ve gerçek sayıları ayırabilir, bir sayının hangi kümelere ait olduğunu söyleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Saymak için $1, 2, 3$ yeter. Borç yazmak için $-5$ gerekir. Bir pizzayı paylaşmak için $\\frac{1}{4}$ gerekir.\n\nKenarı 1 olan karenin köşegeni ise hiçbir kesirle yazılamaz. Her yeni ihtiyaç yeni bir sayı kümesi doğurdu.`,
      viz: { t: 'numline', min: -3, max: 3, marks: [{ x: -2, label: '−2' }, { x: 0.25, label: '1/4', tone: 'info' }, { x: 1.414, label: '√2', tone: 'warn' }, { x: 3, label: '3' }] },
    },
    {
      k: 'explain',
      text: `**Sayma sayıları**: $${NP} = \\{1, 2, 3, \\dots\\}$. Sıfır eklenince **doğal sayılar** olur: $${NN} = \\{0, 1, 2, \\dots\\}$.\n\n$${NN}$ içinde $3 - 5$ yapılamaz. Bu yüzden negatifler eklenir: **tam sayılar** $${ZZ} = \\{\\dots, -1, 0, 1, \\dots\\}$. Sıfır ne pozitif ne negatiftir.`,
      viz: { t: 'table', head: ['Küme', 'Neyi çözer?'], rows: [[`$${NP}$`, 'saymak'], [`$${NN}$`, '"hiç yok" demek: 0'], [`$${ZZ}$`, 'her çıkarmanın sonucu']] },
      rule: `$${NP} = \\{1, 2, \\dots\\}$, $${NN} = \\{0, 1, 2, \\dots\\}$, $${ZZ} = \\{\\dots, -1, 0, 1, \\dots\\}$`,
    },
    {
      k: 'quiz',
      text: `Hangisi bir doğal sayı **değildir**?`,
      options: ['$0$', '$7$', '$-3$', '$\\sqrt{25}$', '$\\frac{12}{4}$'],
      answer: 2,
      why: `Doğal sayılar $0$'dan başlar ve negatif değildir. $\\sqrt{25} = 5$ ve $\\frac{12}{4} = 3$ doğal sayıdır. $-3$ yalnız tam sayıdır.`,
    },
    {
      k: 'explain',
      text: `$${ZZ}$ içinde $3 \\div 4$ yapılamaz. **Rasyonel sayı**, $\\frac{a}{b}$ biçiminde yazılan sayıdır: $a, b ∈ ${ZZ}$ ve $b \\neq 0$. Kümesi $${QQ}$.\n\nNeden $b \\neq 0$? $\\frac{6}{0} = x$ olsaydı $x \\cdot 0 = 6$ olurdu. Hiçbir sayı bunu sağlamaz. Her tam sayı rasyoneldir: $5 = \\frac{5}{1}$.`,
      viz: { t: 'numline', min: -2, max: 2, step: 0.5, labelEvery: 2, marks: [{ x: -1.5, label: '−3/2', tone: 'info' }, { x: 0.5, label: '1/2', tone: 'info' }, { x: 1.25, label: '5/4', tone: 'info' }] },
      rule: `Rasyonel sayı: $\\frac{a}{b}$, $a, b ∈ ${ZZ}$, $b \\neq 0$. Biten ve devirli ondalıklar da rasyoneldir.`,
    },
    {
      k: 'explain',
      text: `Kenarı 1 olan karenin köşegeni $\\sqrt{2}$'dir. Hiçbir kesrin karesi tam $2$ etmez. Ondalık açılımı biter de, tekrar da etmez: $1{,}41421\\dots$\n\nBöyle sayılara **irrasyonel sayı** denir. Kümesi $${QI}$ ("kü üssü"). Örnek: $\\sqrt{3}$, $\\pi$.`,
      viz: { t: 'geo', pts: { A: [0, 0], B: [1, 0], C: [1, 1], D: [0, 1] }, polys: ['ABCD'], segs: [{ s: 'AB', label: '1' }, { s: 'BC', label: '1' }, { s: 'AC', label: '√2', tone: 'warn' }], rights: ['ABC'] },
      rule: `İrrasyonel sayılar ($${QI}$) kesir olarak yazılamaz; ondalık açılımları bitmez ve tekrar etmez.`,
    },
    {
      k: 'explain',
      text: `Rasyonel ve irrasyonel sayılar birlikte sayı doğrusunu boşluksuz doldurur. Bu kümeye **gerçek (reel) sayılar** denir: $${RR} = ${QQ} ∪ ${QI}$.\n\nKümeler iç içedir. Bir sayı ya rasyoneldir ya irrasyoneldir; ikisi birden olamaz.`,
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [12, 0], C: [12, 6], D: [0, 6], E: [0.5, 0.5], F: [8, 0.5], G: [8, 5.5], H: [0.5, 5.5], K: [1, 1], L: [6, 1], M: [6, 4.5], P: [1, 4.5], S: [1.5, 1.5], T: [4, 1.5], U: [4, 3.5], V: [1.5, 3.5] },
        polys: ['ABCD', { p: 'EFGH', fill: 'info' }, { p: 'KLMP', fill: 'ok' }, { p: 'STUV', fill: 'acc' }, { p: 'FBCG', fill: 'warn' }],
        texts: [{ at: [11.3, 5.5], s: 'ℝ' }, { at: [7.5, 5], s: 'ℚ' }, { at: [5.5, 4], s: 'ℤ' }, { at: [2.7, 2.5], s: 'ℕ' }, { at: [10, 3], s: 'ℚ′' }],
        hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'L', 'M', 'P', 'S', 'T', 'U', 'V'],
      },
      rule: `$${NP} \\subset ${NN} \\subset ${ZZ} \\subset ${QQ} \\subset ${RR}$ ve $${RR} = ${QQ} ∪ ${QI}$, $${QQ} ∩ ${QI} = \\emptyset$`,
    },
    {
      k: 'quiz',
      text: `$\\sqrt{9}$ sayısı hangi kümenin elemanı **değildir**?`,
      options: [`$${NN}$`, `$${ZZ}$`, `$${QQ}$`, `$${RR}$`, `$${QI}$`],
      answer: 4,
      why: `Kök görünce irrasyonel deme. $\\sqrt{9} = 3$ bir doğal sayıdır. Bu yüzden $${NN}$, $${ZZ}$, $${QQ}$ ve $${RR}$ içindedir; $${QI}$ içinde değildir.`,
    },
    {
      k: 'example',
      text: `Sayıları sınıflandır: $-2$, $\\frac{3}{4}$, $\\sqrt{16}$, $\\sqrt{5}$, $0{,}\\overline{3}$`,
      lines: [
        `$-2$: negatif tam sayı. $${ZZ}$, $${QQ}$, $${RR}$ içinde.`,
        `$\\frac{3}{4}$: tam değil ama kesir. $${QQ}$ ve $${RR}$ içinde.`,
        `$\\sqrt{16} = 4$: sayma sayısı. $${NP}$'dan $${RR}$'ye bütün zincirde.`,
        `$\\sqrt{5}$: $5$ tam kare değil. $${QI}$ ve $${RR}$ içinde.`,
        `$0{,}\\overline{3} = \\frac{1}{3}$: devirli ondalık. $${QQ}$ ve $${RR}$ içinde.`,
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Kök işareti sayıyı irrasyonel yapmaz: $\\sqrt{4} = 2$. Önce sadeleştir, sonra karar ver.\n\n$\\pi \\approx 3{,}14$ ve $\\frac{22}{7}$ yalnız yaklaşık değerlerdir. $\\pi$ hiçbir kesre eşit değildir.`,
    },
    {
      k: 'input',
      text: `Aşağıdaki sayılardan kaç tanesi rasyoneldir?\n\n$$-3, \\; \\sqrt{7}, \\; \\frac{2}{5}, \\; 0, \\; \\pi, \\; \\sqrt{25}, \\; 1{,}2$$`,
      answer: 5,
      hints: ['Her sayıyı önce sadeleştir: $\\sqrt{25}$ kaçtır?', 'Kesir olarak yazılabilen her sayı rasyoneldir. $\\sqrt{7}$ ve $\\pi$ yazılamaz.'],
      solution: `$-3$, $\\frac{2}{5}$, $0$, $\\sqrt{25} = 5$ ve $1{,}2 = \\frac{6}{5}$ rasyoneldir. $\\sqrt{7}$ ile $\\pi$ irrasyoneldir. Yanıt: $5$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 450 dolayı',
      who: 'Pisagorcular',
      text: `Pisagorcular her uzunluğun iki tam sayının oranı olduğuna inanırdı. Kenarı 1 olan karenin köşegenine baktılar: $\\sqrt{2}$.\n\nBu sayı hiçbir kesirle yazılamaz. Böylece irrasyonel sayılar bulundu.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Programlama dilleri sayıları kümelere ayırır: tam sayı türü ($${ZZ}$) ve ondalık türü ayrıdır. Sayaçlar tam sayı, fiyatlar ondalık tutulur.\n\nA4 kâğıdında uzun kenar, kısa kenarın $\\sqrt{2}$ katıdır. Ölçüm hep yaklaşık bir rasyonel değer verir.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $${NP} \\subset ${NN} \\subset ${ZZ} \\subset ${QQ} \\subset ${RR}$\n- Rasyonel: $\\frac{a}{b}$, $b \\neq 0$. İrrasyonel: kesirle yazılamaz.\n- $${RR} = ${QQ} ∪ ${QI}$\n\nKarıştırma: $\\sqrt{9}$ rasyoneldir; $\\sqrt{8}$ irrasyoneldir. Önce sadeleştir.`,
    },
  ],
  gens: [
    // the narrowest set of a number
    (r, lv) => {
      const x = numItem(r, lv);
      const right = KIND_SET[x.k];
      const all = [NP, NN, ZZ, QQ, QI];
      return mcq({
        text: `$${x.s}$ sayısının elemanı olduğu **en dar** sayı kümesi hangisidir?`,
        right: `$${right}$`,
        wrong: all.filter((s) => s !== right).map((s) => `$${s}$`),
        sol: [`$${x.s}$: ${x.why}.`, `Bu bir ${KIND_NAME[x.k]}.`, `Zincir: $${NP} \\subset ${NN} \\subset ${ZZ} \\subset ${QQ}$; irrasyoneller ayrı: $${QI}$.`, `En dar küme: $${right}$`],
      });
    },
    // how many of the numbers are ...
    (r, lv) => {
      const items: Num[] = [];
      for (let i = 0; i < 60 && items.length < 6; i++) {
        const x = numItem(r, lv);
        if (!items.some((y) => y.s === x.s)) items.push(x);
      }
      const ask = r.pick([
        { name: 'rasyonel', ek: 'rasyoneldir', f: isRational },
        { name: 'tam sayı', ek: 'tam sayıdır', f: isInteger },
        { name: 'irrasyonel', ek: 'irrasyoneldir', f: (k: Kind) => k === 'I' },
        { name: 'doğal sayı', ek: 'doğal sayıdır', f: isNatural },
      ]);
      const n = items.filter((x) => ask.f(x.k)).length;
      return numQ({
        text: `Aşağıdaki sayılardan kaç tanesi ${ask.ek}?\n\n$$${items.map((x) => x.s).join(', \\; ')}$$`,
        ans: n,
        wrong: [items.filter((x) => isRational(x.k)).length, items.filter((x) => isInteger(x.k)).length, items.filter((x) => isNatural(x.k)).length, n + 1, n - 1],
        sol: [...items.map((x) => `$${x.s}$: ${x.why}.`), `${ask.name[0].toUpperCase() + ask.name.slice(1)} olanlar: $${n}$ tane.`],
      });
    },
    // which statement is true / false
    (r, lv) => {
      const pool: { s: string; v: boolean; why: string }[] = [
        { s: `${NN} \\subset ${ZZ}`, v: true, why: 'her doğal sayı bir tam sayıdır' },
        { s: `${ZZ} \\subset ${QQ}`, v: true, why: 'her tam sayı paydası 1 olan bir kesirdir' },
        { s: `${QQ} ∩ ${QI} = \\emptyset`, v: true, why: 'bir sayı hem rasyonel hem irrasyonel olamaz' },
        { s: `${QQ} ∪ ${QI} = ${RR}`, v: true, why: 'gerçek sayılar bu iki kümeden oluşur' },
        { s: `${NP} \\subset ${NN}`, v: true, why: 'sayma sayıları doğal sayıların içindedir' },
        { s: `${ZZ} ∩ ${NN} = ${NN}`, v: true, why: '$\\mathbb{N}$, $\\mathbb{Z}$ içinde olduğu için kesişim $\\mathbb{N}$ olur' },
        { s: `${RR} - ${QQ} = ${QI}`, v: true, why: 'gerçek sayılardan rasyoneller çıkınca irrasyoneller kalır' },
        { s: `${ZZ} \\subset ${NN}`, v: false, why: '$-1$ tam sayıdır ama doğal sayı değildir' },
        { s: `${QI} \\subset ${QQ}`, v: false, why: 'iki küme ayrıktır' },
        { s: `${QQ} ∩ ${ZZ} = \\emptyset`, v: false, why: 'kesişim $\\mathbb{Z}$ olur' },
        { s: `${RR} \\subset ${QQ}`, v: false, why: '$\\sqrt{2}$ gerçek sayıdır ama rasyonel değildir' },
        { s: `${NP} = ${NN}`, v: false, why: '$0$ doğal sayıdır, sayma sayısı değildir' },
        { s: `${ZZ} - ${NN} = \\emptyset`, v: false, why: 'negatif tam sayılar kalır' },
        { s: `${NN} ∩ ${QI} = ${NN}`, v: false, why: 'doğal sayılar rasyoneldir; kesişim boştur' },
      ];
      if (lv > 1)
        for (let i = 0; i < 4; i++) {
          const x = numItem(r, lv);
          const set = r.pick([NN, ZZ, QQ, QI]);
          const v = SETS_OF[x.k].includes(set);
          pool.push({ s: `${x.s} ∈ ${set}`, v, why: `$${x.s}$ bir ${KIND_NAME[x.k]}` });
        }
      const wantTrue = r.bool();
      const hit = r.shuffle(pool.filter((x) => x.v === wantTrue));
      const miss = r.shuffle(pool.filter((x) => x.v !== wantTrue)).slice(0, 4);
      const right = hit[0];
      return mcq({
        text: `Aşağıdakilerden hangisi **${wantTrue ? 'doğrudur' : 'yanlıştır'}**?`,
        right: `$${right.s}$`,
        wrong: uniq(`$${right.s}$`, miss.map((x) => `$${x.s}$`)),
        sol: [right, ...miss].map((x) => `$${x.s}$ ${x.v ? 'doğru' : 'yanlış'}: ${x.why}.`),
      });
    },
  ],
};

// ---------------------------------------------------------------- Tek, çift ve ardışık sayılar
const EXPRS: { s: string; f: (a: number, b: number, c: number) => number; c: boolean }[] = [
  { s: 'a + b', f: (a, b) => a + b, c: false },
  { s: 'a \\cdot b', f: (a, b) => a * b, c: false },
  { s: 'a^2 + b', f: (a, b) => a * a + b, c: false },
  { s: '2a + b', f: (a, b) => 2 * a + b, c: false },
  { s: 'a + 3b', f: (a, b) => a + 3 * b, c: false },
  { s: 'a^2 + b^2', f: (a, b) => a * a + b * b, c: false },
  { s: '(a + 1) \\cdot b', f: (a, b) => (a + 1) * b, c: false },
  { s: 'a \\cdot b + 1', f: (a, b) => a * b + 1, c: false },
  { s: 'a^3 + 2b', f: (a, b) => a ** 3 + 2 * b, c: false },
  { s: '3a + 5b', f: (a, b) => 3 * a + 5 * b, c: false },
  { s: 'b^2 + 4', f: (_a, b) => b * b + 4, c: false },
  { s: 'a \\cdot b + c', f: (a, b, c) => a * b + c, c: true },
  { s: 'a + b + c', f: (a, b, c) => a + b + c, c: true },
  { s: 'a \\cdot c + b', f: (a, b, c) => a * c + b, c: true },
  { s: '(b + c) \\cdot a', f: (a, b, c) => (b + c) * a, c: true },
  { s: 'a^2 \\cdot b + c', f: (a, b, c) => a * a * b + c, c: true },
  { s: 'c^3 + a', f: (a, _b, c) => c ** 3 + a, c: true },
  { s: '2a + 3c', f: (a, _b, c) => 2 * a + 3 * c, c: true },
  { s: 'a \\cdot b \\cdot c', f: (a, b, c) => a * b * c, c: true },
];
const par = (x: number) => (x % 2 === 0 ? 'çift' : 'tek');

const tekCift: Lesson = {
  id: 'tyt-tek-cift',
  goal: 'Tek ve çift sayılarla işlemlerin sonucunu hesaplamadan bulabilir, ardışık sayıların terim sayısını ve toplamını hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir arkadaşın şöyle diyor: "$3 + 5 + 7 + 9 + 11 = 34$". Toplamayı yapmadan yanlış olduğunu gösterebilir misin?\n\nBeş tek sayının toplamı hiçbir zaman çift olamaz. Nedenini bu derste göreceksin.`,
      viz: { t: 'dots', groups: [3, 5, 7], perRow: 2, labels: ['3', '5', '7'] },
    },
    {
      k: 'explain',
      text: `Sayıları ikişer ikişer eşleştir. Hepsi eşleşiyorsa sayı **çift**tir: $2k$. Bir tane artıyorsa **tek**tir: $2k + 1$ ($k$ bir tam sayı).\n\n$0$ çifttir: $0 = 2 \\cdot 0$. Negatifler de tek ya da çifttir: $-3$ tektir.`,
      viz: { t: 'dots', groups: [6, 7], perRow: 2, labels: ['6: çift', '7: tek'] },
      rule: 'Çift sayı $2k$, tek sayı $2k + 1$ biçimindedir ($k ∈ \\mathbb{Z}$). $0$ çifttir.',
    },
    {
      k: 'explain',
      text: `İki tek sayıda artan birer pul birbiriyle eşleşir: $(2a + 1) + (2b + 1) = 2(a + b + 1)$. Yani $T + T = Ç$.\n\nÇarpımda tek bir çift çarpan yeter: sonuç çift olur. $T \\cdot T = T$, çünkü artan pul hep kalır. Kuvvet çarpımdır: $T^n = T$, $Ç^n = Ç$.`,
      viz: { t: 'table', head: ['İşlem', 'Sonuç'], rows: [['$T + T$', 'Ç'], ['$T + Ç$', 'T'], ['$Ç + Ç$', 'Ç'], ['$T \\cdot T$', 'T'], ['$Ç \\cdot$ (her sayı)', 'Ç']] },
      rule: '$T + T = Ç$, $T + Ç = T$, $Ç + Ç = Ç$. Çarpımda bir çarpan çiftse sonuç çifttir; $T \\cdot T = T$.',
    },
    {
      k: 'quiz',
      text: `$a$ tek, $b$ çift pozitif tam sayıdır. Hangisi **kesinlikle tektir**?`,
      options: ['$a \\cdot b$', '$a + b + 1$', '$a^2 + b$', '$b^3$', '$3a + 1$'],
      answer: 2,
      why: `$a^2$ tektir ($T \\cdot T = T$); tek artı çift tektir. $a \\cdot b$ ve $b^3$ çift çarpan içerir. $a + b + 1 = T + Ç + T = Ç$. $3a + 1 = T + T = Ç$.`,
    },
    {
      k: 'explain',
      text: `$1 + 2 + \\dots + n$ toplamını iki kez yaz: biri soldan, biri sağdan. Üst üste koyunca $n$ tane sütun çıkar ve her sütun $n + 1$ eder.\n\nİki kopya $n(n + 1)$ ise bir kopya bunun yarısıdır. Sürgüyle $n$'yi değiştir.`,
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 2, max: 8, value: 4 },
        view: (n) => ({
          t: 'grid',
          w: n,
          h: n + 1,
          cells: range(0, n - 1).flatMap((x) => range(0, x).map((y) => [x, y] as [number, number])),
          note: `Renkli: 1 + 2 + … + ${n}. Boş: aynı toplam ters sırada.`,
        }),
        caption: (n) => `$1 + 2 + \\dots + ${n} = \\frac{${n} \\cdot ${n + 1}}{2} = ${(n * (n + 1)) / 2}$`,
      },
      rule: '$1 + 2 + 3 + \\dots + n = \\frac{n(n + 1)}{2}$',
    },
    {
      k: 'explain',
      text: `Aralarındaki fark sabit olan sayılarda (ardışık, ardışık çift ...) önce kaç terim olduğunu bul. $10, 12, \\dots, 20$: $20 - 10 = 10$ birimlik yol, $2$'şer adımla $5$ adım. Sayı ise adımdan $1$ fazla: $6$ sayı.\n\nToplam da aynı eşleştirmeyle bulunur: ilk ile son terimin ortalaması kere terim sayısı.`,
      viz: { t: 'numline', min: 10, max: 20, marks: [10, 12, 14, 16, 18, 20].map((x) => ({ x, label: `${x}`, tone: 'info' as const })), jumps: [10, 12, 14, 16, 18].map((x) => ({ from: x, to: x + 2, label: '+2' })) },
      rule: 'İlk terim $a$, son terim $l$, artış $d$ ise terim sayısı $n = \\frac{l - a}{d} + 1$ ve toplam $\\frac{a + l}{2} \\cdot n$ olur.',
    },
    {
      k: 'quiz',
      text: `$7, 11, 15, \\dots, 87$ dizisinde kaç terim vardır?`,
      options: ['$20$', '$21$', '$22$', '$80$', '$19$'],
      answer: 1,
      why: `Artış $4$. $\\frac{87 - 7}{4} = 20$ adım var. Terim sayısı adımdan $1$ fazladır: $21$. $20$ diyen $+1$'i unutmuştur.`,
    },
    {
      k: 'example',
      text: `$12 + 14 + 16 + \\dots + 60$ toplamı kaçtır?`,
      lines: [
        'Ardışık çift sayılar: artış $2$.',
        'Terim sayısı: $\\frac{60 - 12}{2} + 1 = 24 + 1 = 25$',
        'İlk ve sonun ortalaması: $\\frac{12 + 60}{2} = 36$',
        'Toplam: $36 \\cdot 25 = 900$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `"$a + b$ çift" ise $a$ ve $b$ çift olmak zorunda değildir: ikisi de tek olabilir ($3 + 5 = 8$).\n\nTerim sayısında $+1$'i unutma. $3$'ten $9$'a kadar sayılar $9 - 3 = 6$ tane değil, $7$ tanedir.`,
    },
    {
      k: 'input',
      text: `Ardışık 5 tek sayının toplamı $115$'tir. Bu sayıların en büyüğü kaçtır?`,
      answer: 27,
      hints: ['Tek sayı adedinde ortadaki sayı ortalamadır.', 'Ortadaki sayı $115 \\div 5$. En büyük, ondan iki adım (ikişer) sonra gelir.'],
      solution: `Ortadaki sayı $115 \\div 5 = 23$. Sayılar: $19, 21, 23, 25, 27$. En büyüğü $27$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1780\'ler (anlatılan öykü)',
      who: 'Carl Friedrich Gauss',
      text: `Anlatılana göre Gauss çocukken $1$'den $100$'e kadar sayıları bir anda topladı. Baştan ve sondan eşleştirdi: $1 + 100$, $2 + 99$, ... Her çift $101$ eder ve $50$ çift vardır.\n\n$50 \\cdot 101 = 5050$. Formülün nedeni tam olarak budur.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Apartmanlarda kapı numaraları sokağın bir yanında tek, öbür yanında çifttir.\n\nVeri iletiminde "eşlik biti" kullanılır: gönderilen birlerin sayısı tek mi çift mi diye bir bit eklenir. Bir bit bozulursa eşlik değişir ve hata yakalanır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Çift: $2k$, tek: $2k + 1$. $T + T = Ç$, $T \\cdot T = T$.\n- $1 + 2 + \\dots + n = \\frac{n(n + 1)}{2}$\n- Terim sayısı: $\\frac{l - a}{d} + 1$ (son $l$, ilk $a$, artış $d$)\n\nKarıştırma: $a + b$ çift olunca $a$, $b$ ikisi de tek de olabilir.`,
    },
  ],
  gens: [
    // which expression is surely odd / even
    (r, lv) => {
      for (;;) {
        let pa: number;
        let pb: number;
        let pc = 0;
        let cond: string;
        if (lv === 1) {
          pa = r.int(0, 1);
          pb = 1 - pa;
          cond = `$a$ ${pa ? 'tek' : 'çift'}, $b$ ${pb ? 'tek' : 'çift'} pozitif tam sayılardır.`;
        } else if (lv === 2) {
          pa = r.int(0, 1);
          pb = r.int(0, 1);
          pc = r.int(0, 1);
          cond = `$a$ ${pa ? 'tek' : 'çift'}, $b$ ${pb ? 'tek' : 'çift'}, $c$ ${pc ? 'tek' : 'çift'} pozitif tam sayılardır.`;
        } else if (r.bool()) {
          pa = 1;
          pb = 1;
          pc = r.int(0, 1);
          cond = `$a, b, c$ pozitif tam sayılar; $a \\cdot b$ tek ve $b + c$ ${pc ? 'çift' : 'tek'}tir.`;
        } else {
          pa = 0;
          pb = 1;
          pc = 1;
          cond = `$a, b, c$ pozitif tam sayılar; $a + b$ tek ve $b \\cdot c$ tektir.`;
        }
        const va = pa ? 3 : 2;
        const vb = pb ? 3 : 2;
        const vc = pc ? 3 : 2;
        const want = r.int(0, 1);
        const usable = EXPRS.filter((e) => lv === 1 ? !e.c : true);
        const good = r.shuffle(usable.filter((e) => e.f(va, vb, vc) % 2 === want));
        const bad = r.shuffle(usable.filter((e) => e.f(va, vb, vc) % 2 !== want));
        if (!good.length || bad.length < 4) continue;
        const pre = lv === 3 ? [pa === 1 && pb === 1 ? `$a \\cdot b$ tek ise ikisi de tektir: $a$ ve $b$ tek.` : `$b \\cdot c$ tek ise $b$ ve $c$ tektir. $a + b$ tek, $b$ tek ise $a$ çifttir.`, pa === 1 && pb === 1 ? `$b + c$ ${pc ? 'çift' : 'tek'} ve $b$ tek ise $c$ ${pc ? 'tek' : 'çift'}tir.` : 'Yani $a$ çift, $b$ ve $c$ tek.'] : [];
        return mcq({
          text: `${cond} Aşağıdakilerden hangisi **kesinlikle ${want ? 'tek' : 'çift'}** bir sayıdır?`,
          right: `$${good[0].s}$`,
          wrong: bad.slice(0, 4).map((e) => `$${e.s}$`),
          sol: [...pre, ...[good[0], ...bad.slice(0, 4)].map((e) => `$${e.s}$: ${par(e.f(va, vb, vc))}`), `Kesinlikle ${want ? 'tek' : 'çift'} olan: $${good[0].s}$`].slice(0, 8),
          hint: 'Harflerin yerine aynı tek-çift özelliğinde küçük sayılar koy: tek için 3, çift için 2.',
        });
      }
    },
    // sums of consecutive numbers
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(10, 40);
        return numQ({
          text: `$1 + 2 + 3 + \\dots + ${n}$ toplamı kaçtır?`,
          ans: (n * (n + 1)) / 2,
          wrong: [(n * (n - 1)) / 2, n * (n + 1), ((n + 1) * (n + 2)) / 2, (n * n) / 2],
          sol: [`Formül: $\\frac{n(n + 1)}{2}$, burada $n = ${n}$`, `$\\frac{${n} \\cdot ${n + 1}}{2} = ${(n * (n + 1)) / 2}$`],
        });
      }
      if (lv === 2) {
        const n = r.int(8, 30);
        if (r.bool())
          return numQ({
            text: `$2 + 4 + 6 + \\dots + ${2 * n}$ toplamı kaçtır?`,
            ans: n * (n + 1),
            wrong: [(2 * n * (2 * n + 1)) / 2, n * n, n * (n - 1), (n * (n + 1)) / 2],
            sol: [`Terim sayısı: $\\frac{${2 * n} - 2}{2} + 1 = ${n}$`, `Ortalama: $\\frac{2 + ${2 * n}}{2} = ${n + 1}$`, `Toplam: $${n + 1} \\cdot ${n} = ${n * (n + 1)}$`],
          });
        return numQ({
          text: `$1 + 3 + 5 + \\dots + ${2 * n - 1}$ toplamı kaçtır?`,
          ans: n * n,
          wrong: [(n - 1) * (n - 1), n * (n + 1), (2 * n - 1) * n, ((2 * n - 1) * 2 * n) / 2],
          sol: [`Terim sayısı: $\\frac{${2 * n - 1} - 1}{2} + 1 = ${n}$`, `Ortalama: $\\frac{1 + ${2 * n - 1}}{2} = ${n}$`, `Toplam: $${n} \\cdot ${n} = ${n * n}$`],
        });
      }
      const d = r.pick([1, 3, 4, 5]);
      const a = r.int(5, 20);
      const t = r.int(10, 25);
      const l = a + (t - 1) * d;
      const S = ((a + l) * t) / 2;
      const steps = (l - a) / d;
      return numQ({
        text: d === 1 ? `$${a} + ${a + 1} + ${a + 2} + \\dots + ${l}$ toplamı kaçtır?` : `$${a} + ${a + d} + ${a + 2 * d} + \\dots + ${l}$ toplamı kaçtır?`,
        ans: S,
        wrong: [((a + l) * steps) / 2, ((a + l) * (t + 1)) / 2, (l * (l + 1)) / 2 - (a * (a + 1)) / 2, S + a, S - l, S + l].filter(Number.isInteger),
        sol: [`Artış $${d}$. Terim sayısı: $\\frac{${l} - ${a}}{${d}} + 1 = ${t}$`, `Toplam: $\\frac{${a} + ${l}}{2} \\cdot ${t} = ${tex(S)}$`],
        hint: 'Önce terim sayısını bul; $+1$\'i unutma.',
      });
    },
    // term counts and consecutive numbers
    (r, lv) => {
      if (lv === 1) {
        const d = r.int(2, 7);
        const a = r.int(1, 15);
        const t = r.int(12, 40);
        const l = a + (t - 1) * d;
        return numQ({
          text: `$${a}, ${a + d}, ${a + 2 * d}, \\dots, ${l}$ dizisinde kaç terim vardır?`,
          ans: t,
          wrong: [t - 1, t + 1, l - a, Math.round(l / d)],
          sol: [`Artış $${d}$.`, `$\\frac{${l} - ${a}}{${d}} = ${t - 1}$ adım var.`, `Terim sayısı adımdan $1$ fazla: $${t}$`],
        });
      }
      if (lv === 2) {
        const x = r.int(11, 60);
        const y = x + r.int(30, 90);
        const kind = r.pick(['çift', 'tek']);
        const p = kind === 'çift' ? 0 : 1;
        const list = range(x + 1, y - 1).filter((v) => v % 2 === p);
        const incl = range(x, y).filter((v) => v % 2 === p).length;
        return numQ({
          text: `$${x}$ ile $${y}$ arasında (uçlar hariç) kaç tane ${kind} sayı vardır?`,
          ans: list.length,
          wrong: [incl, list.length - 1, list.length + 1, y - x - 1],
          sol: [`"Arasında": $${x}$ ve $${y}$ sayılmaz.`, `İlk ${kind} sayı $${list[0]}$, son ${kind} sayı $${list[list.length - 1]}$.`, `Terim sayısı: $\\frac{${list[list.length - 1]} - ${list[0]}}{2} + 1 = ${list.length}$`],
        });
      }
      const k = r.pick([3, 5, 7]);
      const odd = r.bool();
      const mid = odd ? 2 * r.int(8, 40) + 1 : 2 * r.int(8, 40);
      const S = k * mid;
      const top = mid + (k - 1);
      return numQ({
        text: `Ardışık ${k} ${odd ? 'tek' : 'çift'} sayının toplamı $${S}$${ek(S, 'dir')}. Bu sayıların en büyüğü kaçtır?`,
        ans: top,
        wrong: [mid, top - 2, top + 2, mid + (k - 1) / 2],
        sol: [`Tek sayıda terimde ortadaki sayı ortalamadır: $${S} \\div ${k} = ${mid}$`, `Ortadan sonra ${(k - 1) / 2} terim var, ikişer artar.`, `En büyük: $${mid} + ${k - 1} = ${top}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sayı basamakları ve çözümleme
const OV = (s: string) => `\\overline{${s}}`;

const basamak: Lesson = {
  id: 'tyt-basamak',
  goal: 'Bir sayıyı basamak değerleriyle çözümleyebilir, rakamları bilinmeyen sayılarla denklem kurup basamak problemlerini çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir sayının rakamlarını yer değiştir ve büyükten küçüğü çıkar. $72 - 27 = 45$, $91 - 19 = 72$, $83 - 38 = 45$.\n\nSonuçların hepsi $9$'un katı. Rastlantı mı? Bu derste nedenini göreceksin.`,
      viz: { t: 'table', head: ['Sayı', 'Ters', 'Fark'], rows: [['$72$', '$27$', '$45 = 9 \\cdot 5$'], ['$91$', '$19$', '$72 = 9 \\cdot 8$'], ['$83$', '$38$', '$45 = 9 \\cdot 5$']] },
    },
    {
      k: 'explain',
      text: `Rakamlar $0, 1, \\dots, 9$'dur. Bir rakamın değeri bulunduğu yere, yani **basamak**a göre değişir. Sağdan sola birler, onlar, yüzler...\n\n$365$: 3 yüzlük, 6 onluk, 5 birlik. Sayıyı böyle yazmaya **çözümleme** denir.\n\n$$365 = 3 \\cdot 100 + 6 \\cdot 10 + 5$$`,
      viz: { t: 'blocks', n: 365 },
      rule: 'Çözümleme: $365 = 3 \\cdot 100 + 6 \\cdot 10 + 5 \\cdot 1$. Her rakam basamağının değeriyle çarpılır.',
    },
    {
      k: 'explain',
      text: `Rakamları bilinmeyen sayıyı harfle yazarız. Üstteki çizgi "bu bir sayıdır" demektir: $${OV('ab')}$ iki basamaklı sayıdır, $a \\cdot b$ değildir.\n\n$$${OV('ab')} = 10a + b, \\quad ${OV('abc')} = 100a + 10b + c$$\n\nBaştaki rakam sıfır olamaz: $a \\neq 0$.`,
      rule: `$${OV('ab')} = 10a + b$, $${OV('abc')} = 100a + 10b + c$; ilk rakam $a \\neq 0$`,
    },
    {
      k: 'quiz',
      text: `$${OV('ab')} + ${OV('ba')}$ toplamı aşağıdakilerden hangisine eşittir?`,
      options: ['$a + b$', '$11(a + b)$', '$10(a + b)$', '$9(a + b)$', '$2ab$'],
      answer: 1,
      why: `$(10a + b) + (10b + a) = 11a + 11b = 11(a + b)$. Bu yüzden böyle bir toplam hep $11$'in katıdır.`,
    },
    {
      k: 'explain',
      text: `Şimdi girişteki sorunun nedeni: $${OV('ab')} - ${OV('ba')} = (10a + b) - (10b + a) = 9a - 9b$.\n\nFark hep $9(a - b)$'dir. Sürgüyle sayıyı değiştir ve kontrol et.`,
      viz: {
        t: 'dyn',
        param: { label: 'Sayı', min: 10, max: 99, value: 72 },
        view: (v) => {
          const a = Math.floor(v / 10);
          const b = v % 10;
          return { t: 'formula', tex: `${v} - ${b}${a} = ${v - (10 * b + a)} = 9 \\cdot (${a} - ${b})` };
        },
        caption: (v) => `$a = ${Math.floor(v / 10)}$, $b = ${v % 10}$. Fark $9(a - b)$ kuralına uyar.`,
      },
      rule: `$${OV('ab')} - ${OV('ba')} = 9(a - b)$ ve $${OV('ab')} + ${OV('ba')} = 11(a + b)$`,
    },
    {
      k: 'explain',
      text: `Üç basamaklı sayıda ilk ve son rakamı değiştir: $${OV('abc')} - ${OV('cba')} = 100a + c - 100c - a = 99(a - c)$.\n\nOrtadaki $b$ yerinde kaldığı için sadeleşir. Örnek: $752 - 257 = 495 = 99 \\cdot 5$.`,
      rule: `$${OV('abc')} - ${OV('cba')} = 99(a - c)$; ortadaki rakam sonucu etkilemez.`,
    },
    {
      k: 'quiz',
      text: `$${OV('ab')} - ${OV('ba')} = 54$ ise $a - b$ kaçtır?`,
      options: ['$9$', '$5$', '$4$', '$6$', '$54$'],
      answer: 3,
      why: `$9(a - b) = 54$, yani $a - b = 6$. Örnek: $82 - 28 = 54$.`,
    },
    {
      k: 'example',
      text: `İki basamaklı $${OV('ab')}$ sayısı, rakamları toplamının $7$ katıdır. Bu koşulu sağlayan kaç sayı vardır?`,
      lines: [
        `Çözümle: $10a + b = 7(a + b)$`,
        'Aç: $10a + b = 7a + 7b$',
        'Düzenle: $3a = 6b$, yani $a = 2b$',
        '$a$ bir rakam ve $a \\neq 0$: $b = 1, 2, 3, 4$ olabilir.',
        'Sayılar: $21, 42, 63, 84$. Yanıt: $4$ sayı.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `$${OV('ab')}$ ile $a \\cdot b$ farklıdır: $${OV('34')} = 34$ ama $3 \\cdot 4 = 12$.\n\nRakam en çok $9$'dur ve ilk rakam $0$ olamaz. "Rakamları farklı" denirse aynı rakamı iki kez kullanma.`,
    },
    {
      k: 'input',
      text: `$${OV('ab')} - ${OV('ba')} = 36$ ve $a + b = 12$ ise $${OV('ab')}$ sayısı kaçtır?`,
      answer: 84,
      hints: ['Farkı $9(a - b)$ diye yaz.', '$a - b = 4$ ve $a + b = 12$. İki eşitliği topla.'],
      solution: `$9(a - b) = 36$, yani $a - b = 4$. $a + b = 12$ ile toplarsan $2a = 16$, $a = 8$, $b = 4$. Sayı $84$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '876',
      who: 'Gwalior, Hindistan',
      text: `Gwalior'daki bir tapınak yazıtında $270$ sayısı bugünküne çok benzer yazılıdır. Sıfır küçük bir halkadır.\n\nBoş basamağı gösteren bu işaret sayesinde $27$, $207$ ve $270$ birbirinden ayrılır. Basamak değeri sistemi sıfırla tamamlandı.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Muhasebeciler bir kayıtta iki rakamın yer değiştirdiğini farktan anlar: $63$ yerine $36$ yazılırsa fark $27$ olur, $9$'un katıdır.\n\nKredi kartı numaraları da rakam rakam işlenen bir denetimle doğrulanır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $${OV('ab')} = 10a + b$, $${OV('abc')} = 100a + 10b + c$\n- $${OV('ab')} - ${OV('ba')} = 9(a - b)$, $${OV('ab')} + ${OV('ba')} = 11(a + b)$\n- $${OV('abc')} - ${OV('cba')} = 99(a - c)$\n\nKarıştırma: $${OV('ab')}$ bir sayıdır, $a \\cdot b$ bir çarpımdır.`,
    },
  ],
  gens: [
    // sums and differences of reversed numbers
    (r, lv) => {
      if (lv === 1) {
        const s = r.int(5, 16);
        return numQ({
          text: `$${OV('ab')}$ ve $${OV('ba')}$ iki basamaklı sayılardır. $a + b = ${s}$ ise $${OV('ab')} + ${OV('ba')}$ kaçtır?`,
          ans: 11 * s,
          wrong: [10 * s, 9 * s, 2 * s, 11 * s + 10],
          sol: [`$(10a + b) + (10b + a) = 11(a + b)$`, `$11 \\cdot ${s} = ${11 * s}$`],
        });
      }
      if (lv === 2) {
        const d = r.int(2, 8);
        const minus = r.bool();
        return numQ({
          text: minus ? `$${OV('ab')} - ${OV('ba')} = ${9 * d}$ ise $a - b$ kaçtır?` : `$${OV('ab')}$ ve $${OV('ba')}$ iki basamaklı sayılardır. $a - b = ${d}$ ise $${OV('ab')} - ${OV('ba')}$ kaçtır?`,
          ans: minus ? d : 9 * d,
          wrong: minus ? [9 * d, d + 1, d - 1, 11 * d > 99 ? d + 2 : 11 * d] : [11 * d, 10 * d, 9 * d + 9, 9 * d - 9],
          sol: [`$(10a + b) - (10b + a) = 9a - 9b = 9(a - b)$`, minus ? `$9(a - b) = ${9 * d}$, yani $a - b = ${d}$` : `$9 \\cdot ${d} = ${9 * d}$`],
        });
      }
      let a: number;
      let b: number;
      do {
        a = r.int(2, 9);
        b = r.int(1, 8);
      } while (a <= b);
      const S = 11 * (a + b);
      const D = 9 * (a - b);
      return numQ({
        text: `$${OV('ab')}$ ve $${OV('ba')}$ iki basamaklı sayılardır. $${OV('ab')} + ${OV('ba')} = ${S}$ ve $${OV('ab')} - ${OV('ba')} = ${D}$ ise $${OV('ab')}$ kaçtır?`,
        ans: 10 * a + b,
        wrong: [10 * b + a, a + b, 10 * a + (a - b), 10 * (a + b) + (a - b)],
        sol: [`Toplam: $11(a + b) = ${S}$, yani $a + b = ${a + b}$`, `Fark: $9(a - b) = ${D}$, yani $a - b = ${a - b}$`, `Topla: $2a = ${2 * a}$, $a = ${a}$, $b = ${b}$`, `$${OV('ab')} = ${10 * a + b}$`],
      });
    },
    // count the numbers that satisfy a digit condition
    (r, lv) => {
      if (lv === 1) {
        const d = r.int(2, 7);
        const nums = range(10, 99).filter((n) => n % 10 !== 0 && n - (10 * (n % 10) + Math.floor(n / 10)) === 9 * d);
        return numQ({
          text: `$${OV('ab')}$ ve $${OV('ba')}$ iki basamaklı sayılardır. $${OV('ab')} - ${OV('ba')} = ${9 * d}$ koşulunu sağlayan kaç $${OV('ab')}$ sayısı vardır?`,
          ans: nums.length,
          wrong: [nums.length + 1, 10 - d, 9, d],
          sol: [`$9(a - b) = ${9 * d}$, yani $a = b + ${d}$`, `$${OV('ba')}$ iki basamaklı olduğu için $b \\neq 0$; $a ≤ 9$ için $b ≤ ${9 - d}$`, `$b = 1, \\dots, ${9 - d}$: $${nums.length}$ sayı (${nums.join(', ')})`],
        });
      }
      if (lv === 2) {
        const k = r.pick([4, 7, 8, 3]);
        const nums = range(10, 99).filter((n) => n === k * (Math.floor(n / 10) + (n % 10)));
        const all = range(10, 99).filter((n) => n % k === 0).length;
        return numQ({
          text: `İki basamaklı $${OV('ab')}$ sayısı rakamları toplamının $${k}$ katıdır. Bu koşulu sağlayan kaç sayı vardır?`,
          ans: nums.length,
          wrong: [nums.length + 1, nums.length - 1, all, nums.length + 2],
          sol: [`$10a + b = ${k}(a + b)$`, `$${10 - k}a = ${k - 1}b$`, `Rakam koşuluyla çözümler: ${nums.join(', ')}`, `Yanıt: $${nums.length}$`],
        });
      }
      const d = r.int(2, 7);
      const nums = range(100, 999).filter((n) => {
        const a = Math.floor(n / 100);
        const b = Math.floor(n / 10) % 10;
        const c = n % 10;
        return c !== 0 && a - c === d && a !== b && b !== c && a !== c;
      });
      const pairs = 9 - d;
      return numQ({
        text: `Rakamları farklı üç basamaklı $${OV('abc')}$ ve $${OV('cba')}$ sayıları için $${OV('abc')} - ${OV('cba')} = ${99 * d}$ olduğuna göre kaç farklı $${OV('abc')}$ sayısı yazılabilir?`,
        ans: nums.length,
        wrong: [pairs * 10, pairs * 9, pairs, pairs * 7],
        sol: [`$99(a - c) = ${99 * d}$, yani $a = c + ${d}$`, `$c \\neq 0$ (çünkü $${OV('cba')}$ üç basamaklı): $(a, c)$ için $${pairs}$ seçenek`, `$b$, $a$ ve $c$'den farklı bir rakam: $10 - 2 = 8$ seçenek`, `Toplam: $${pairs} \\cdot 8 = ${nums.length}$`],
      });
    },
    // how much does the number change
    (r, lv) => {
      const da = r.nz(-4, 4);
      const db = lv >= 2 ? r.nz(-5, 5) : 0;
      const dc = r.nz(-6, 6);
      const ans = 100 * da + 10 * db + dc;
      const ch = (n: number, name: string) => (n === 0 ? '' : `${name} rakamı ${Math.abs(n)} ${n > 0 ? 'artırılır' : 'azaltılır'}`);
      const parts = [ch(da, 'yüzler'), ch(db, 'onlar'), ch(dc, 'birler')].filter(Boolean);
      const swap = lv === 3 && r.bool();
      if (swap) {
        const a = r.int(3, 9);
        const c = r.int(1, a - 1);
        return numQ({
          text: `Üç basamaklı $${OV('abc')}$ sayısında $a - c = ${a - c}$ dir. Yüzler ve birler basamağındaki rakamlar yer değiştirirse sayı ne kadar azalır?`,
          ans: 99 * (a - c),
          wrong: [9 * (a - c), 100 * (a - c), 101 * (a - c), 90 * (a - c)],
          sol: [`$${OV('abc')} - ${OV('cba')} = 100a + c - 100c - a$`, `$= 99(a - c) = 99 \\cdot ${a - c} = ${99 * (a - c)}$`],
        });
      }
      const word = ans >= 0 ? 'artar' : 'azalır';
      return numQ({
        text: `Üç basamaklı bir sayıda ${parts.join(', ')}. Sayı ne kadar ${word}?`,
        ans: Math.abs(ans),
        wrong: [Math.abs(da + db + dc), Math.abs(100 * da - 10 * db - dc), Math.abs(10 * da + db + dc), Math.abs(100 * da + db + 10 * dc)],
        sol: [`Yüzler basamağında $1$ değişim $100$, onlarda $10$, birlerde $1$ değiştirir.`, `Değişim: $${100 * da} ${db ? (db > 0 ? '+ ' : '- ') + Math.abs(10 * db) : ''} ${dc > 0 ? '+' : '-'} ${Math.abs(dc)} = ${ans}$`, `Sayı $${Math.abs(ans)}$ ${word}.`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sayı tabanları
const DIG = '0123456789ABCDEF';
const toBase = (n: number, b: number): string => {
  if (n === 0) return '0';
  let s = '';
  for (let m = n; m > 0; m = Math.floor(m / b)) s = DIG[m % b] + s;
  return s;
};
const fromBase = (s: string, b: number): number => [...s].reduce((v, ch) => v * b + DIG.indexOf(ch), 0);
const bt = (s: string, b: number): string => `(${s})_{${b}}`;
/** the place values of a number in base b as a sum: 2 · 5^2 + 3 · 5 + 1 */
const expand = (s: string, b: number): string =>
  [...s]
    .map((ch, i) => {
      const p = s.length - 1 - i;
      const d = DIG.indexOf(ch);
      return p === 0 ? `${d}` : p === 1 ? `${d} \\cdot ${b}` : `${d} \\cdot ${b}^{${p}}`;
    })
    .join(' + ');
/** the rows of the repeated division of n by b */
const divRows = (n: number, b: number): string[][] => {
  const rows: string[][] = [];
  for (let m = n; m > 0; m = Math.floor(m / b)) rows.push([`$${m}$`, `$${Math.floor(m / b)}$`, `$${m % b}$`]);
  return rows;
};
/** digit by digit sum in base b without the carry (a typical mistake) */
const noCarry = (x: string, y: string, b: number): string => {
  const L = Math.max(x.length, y.length);
  const X = x.padStart(L, '0');
  const Y = y.padStart(L, '0');
  return [...X].map((c, i) => DIG[(DIG.indexOf(c) + DIG.indexOf(Y[i])) % b]).join('').replace(/^0+(?=.)/, '');
};

const taban: Lesson = {
  id: 'tyt-taban',
  goal: 'Bir sayıyı 2, 5, 8 ve 16 gibi tabanlarda yazabilir, tabanlar arasında çevirme yapabilir ve aynı tabanda toplayıp çıkarabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Neden onar onar sayıyoruz? Çünkü on parmağımız var. Bu bir seçimdir, zorunluluk değildir.\n\nBilgisayarın "parmağı" ikidir: akım var ya da yok. Bu yüzden bilgisayar her şeyi yalnız $0$ ve $1$ ile yazar.`,
      viz: { t: 'dots', groups: [5, 5], perRow: 5, labels: ['sol el', 'sağ el'] },
    },
    {
      k: 'explain',
      text: `$13$ pulu beşer beşer grupla: $2$ grup ve $3$ tek pul. Beşlik sistemde bu sayı $(23)_5$ diye yazılır.\n\nOnluk sistemde $10$ birlik bir onluk olur. **$b$ tabanında** ise $b$ birlik bir üst basamağa geçer. Bu yüzden rakamlar $0$'dan $b - 1$'e kadardır.`,
      viz: { t: 'dots', groups: [5, 5, 3], labels: ['1 beşlik', '1 beşlik', '3 birlik'] },
      rule: '$b$ tabanında rakamlar $0, 1, \\dots, b - 1$\'dir; $b$ birlik bir üst basamağa geçer.',
    },
    {
      k: 'explain',
      text: `Onluk sistemde basamak değerleri $1, 10, 100$'dür. $b$ tabanında $1, b, b^2, b^3, \\dots$ olur.\n\nBir sayıyı onluk sisteme çevirmek için **çözümle**: her rakamı basamak değeriyle çarp ve topla.\n\n$$(231)_5 = 2 \\cdot 25 + 3 \\cdot 5 + 1 = 66$$`,
      viz: { t: 'table', head: ['Basamak değeri', '$5^2 = 25$', '$5^1 = 5$', '$5^0 = 1$'], rows: [['Rakam', '$2$', '$3$', '$1$'], ['Değer', '$50$', '$15$', '$1$']] },
      rule: '$(xyz)_b = x \\cdot b^2 + y \\cdot b + z$: her rakam basamak değeriyle çarpılıp toplanır.',
    },
    {
      k: 'quiz',
      text: `$(1011)_2$ sayısı onluk sistemde kaçtır?`,
      options: ['$13$', '$1011$', '$11$', '$7$', '$10$'],
      answer: 2,
      why: `$1 \\cdot 8 + 0 \\cdot 4 + 1 \\cdot 2 + 1 = 11$. $13$ diyen rakamları ters sırayla okumuştur. $1011$ ise tabanı yok saymaktır.`,
    },
    {
      k: 'explain',
      text: `Onluktan $b$ tabanına geçmek için sayıyı art arda $b$'ye böl. İlk kalan birler basamağıdır, çünkü $n = b \\cdot q + k$ eşitliğinde $k$ artan birliklerdir.\n\nBölüm $0$ olunca dur. Kalanları **sondan başa** oku. Sürgüyle sayıyı değiştir.`,
      viz: {
        t: 'dyn',
        param: { label: 'Sayı', min: 1, max: 63, value: 23 },
        view: (n) => ({ t: 'table', head: ['Sayı', '$\\div 2$ bölüm', 'kalan'], rows: divRows(n, 2) }),
        caption: (n) => `Kalanları alttan üste oku: $${n} = ${bt(toBase(n, 2), 2)}$`,
      },
      rule: 'Onluktan $b$ tabanına: sayıyı art arda $b$\'ye böl, kalanları sondan başa yaz.',
    },
    {
      k: 'quiz',
      text: `$25$ sayısının 2 tabanındaki yazılışı hangisidir?`,
      options: ['$(10011)_2$', '$(11001)_2$', '$(11010)_2$', '$(1101)_2$', '$(11100)_2$'],
      answer: 1,
      why: `$25 = 16 + 8 + 1$: kalanlar sırayla $1, 0, 0, 1, 1$. Sondan başa: $(11001)_2$. $(10011)_2$ kalanları baştan okumaktır.`,
    },
    {
      k: 'explain',
      text: `Aynı tabanda toplarken onluk sistemdeki gibi sağdan başla. Bir basamağın toplamı $b$'ye ulaşırsa $b$ çıkar ve sola $1$ **elde** ver, çünkü $b$ birlik bir üst basamaktır.\n\n$(34)_5 + (23)_5$: $4 + 3 = 7 = 5 + 2$, yaz $2$, elde $1$. $3 + 2 + 1 = 6 = 5 + 1$. Sonuç $(112)_5$.`,
      viz: { t: 'table', head: ['', '$5^2$', '$5^1$', '$5^0$'], rows: [['', '', '$3$', '$4$'], ['$+$', '', '$2$', '$3$'], ['elde', '$1$', '$1$', ''], ['sonuç', '$1$', '$1$', '$2$']] },
      rule: '$b$ tabanında toplarken basamak toplamı $b$\'ye ulaşınca $b$ çıkar ve bir üst basamağa $1$ elde ver.',
    },
    {
      k: 'example',
      text: `$(321)_5 - (143)_5$ farkını 5 tabanında bul.`,
      lines: [
        'Birler: $1 - 3$ olmaz. Soldan $1$ beşlik al: $1 + 5 = 6$, $6 - 3 = 3$',
        'Beşlikler: $2$ idi, $1$ verdi, kaldı $1$. $1 - 4$ olmaz. Soldan al: $1 + 5 = 6$, $6 - 4 = 2$',
        'Yirmibeşlikler: $3$ idi, $1$ verdi, kaldı $2$. $2 - 1 = 1$',
        'Sonuç: $(123)_5$',
        'Denetim: $86 - 48 = 38$ ve $(123)_5 = 25 + 10 + 3 = 38$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Bir tabanda taban kadar büyük rakam olmaz: $(352)_4$ yazılamaz, çünkü $5 > 3$.\n\nOnaltılık tabanda rakam yetmez; $10$'dan $15$'e kadar harf kullanılır: $A = 10$, $B = 11$, ..., $F = 15$. Örnek: $(2F)_{16} = 2 \\cdot 16 + 15 = 47$.`,
    },
    {
      k: 'input',
      text: `$(123)_b = 38$ ise $b$ tabanı kaçtır?`,
      answer: 5,
      hints: ['Sol tarafı çözümle: $1 \\cdot b^2 + 2 \\cdot b + 3$.', '$b^2 + 2b = 35$. Küçük tabanları dene: $b = 4$, $b = 5$ ...'],
      solution: `$b^2 + 2b + 3 = 38$, yani $b^2 + 2b = 35$. $b = 5$ için $25 + 10 = 35$. Rakam $3$ olduğu için $b > 3$ de sağlanır. Yanıt: $5$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1703',
      who: 'Gottfried Wilhelm Leibniz',
      text: `Başka tabanlar eskidir: Babilliler MÖ 3000 dolayında $60$'ar $60$'ar saydı. Bir saatin $60$ dakika olması bu sistemden kalmıştır.\n\nLeibniz 1703'te ikilik sistemi ve onunla işlem yapmayı anlatan bir yazı yayımladı. Bu sistem iki yüz yıl sonra bilgisayarların dili oldu.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Bilgisayar belleği bitlerle ($0$ ya da $1$) çalışır. $8$ bit bir bayttır ve $0$ ile $255$ arası bir sayı tutar.\n\nWeb renklerinde onaltılık taban kullanılır: #FF8800 turuncudur. $(FF)_{16} = 255$ kırmızı, $(88)_{16} = 136$ yeşil, $(00)_{16} = 0$ mavi miktarıdır.`,
      viz: { t: 'table', head: ['Onluk', 'İkilik', 'Onaltılık'], rows: [['$10$', '$1010$', '$A$'], ['$15$', '$1111$', '$F$'], ['$255$', '$11111111$', '$FF$']] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $b$ tabanında rakamlar $0, \\dots, b - 1$; basamak değerleri $1, b, b^2, \\dots$\n- Tabandan onluğa: çözümle. Onluktan tabana: art arda böl, kalanları sondan oku.\n- Toplamada elde $b$'dir, $10$ değil.\n\nKarıştırma: $(1011)_2$ bin on bir değildir; onbirdir.`,
    },
  ],
  gens: [
    // from base b to base 10
    (r, lv) => {
      if (lv === 3 && r.bool()) {
        const b = r.int(4, 9);
        const ds = [r.int(1, 3), r.int(0, 3), r.int(1, 3)];
        const s = ds.join('');
        const v = fromBase(s, b);
        return numQ({
          text: `$(${s})_b = ${v}$ ise $b$ tabanı kaçtır?`,
          ans: b,
          wrong: [b - 1, b + 1, b + 2, 10],
          sol: [`Çözümle: $${ds[0]} \\cdot b^2 + ${ds[1]} \\cdot b + ${ds[2]} = ${v}$`, `Taban, en büyük rakamdan ($${Math.max(...ds)}$) büyük olmalı. Sırayla dene.`, `$b = ${b}$: $${expand(s, b)} = ${v}$`, `Yanıt: $b = ${b}$`],
        });
      }
      const b = lv === 1 ? r.pick([2, 5]) : lv === 2 ? r.pick([3, 4, 6, 7, 8, 9]) : 16;
      const n = lv === 1 ? (b === 2 ? r.int(9, 31) : r.int(26, 124)) : lv === 2 ? r.int(b * b + 1, b * b * b - 1) : r.int(26, 255);
      const s = toBase(n, b);
      const rev = [...s].reverse().join('');
      return numQ({
        text: `$${bt(s, b)}$ sayısı onluk sistemde kaçtır?`,
        ans: n,
        wrong: [fromBase(rev, b), b < 16 ? Number(s) : n + 16, sum([...s].map((c) => DIG.indexOf(c))), n * b, fromBase(s, b + 1)],
        sol: [`Basamak değerleri: ${range(0, s.length - 1).reverse().map((p) => `$${b}^{${p}}$`).join(', ')}`, `$${bt(s, b)} = ${expand(s, b)}$`, `$= ${n}$`],
      });
    },
    // from base 10 (or another base) to base b
    (r, lv) => {
      const b = lv === 1 ? 2 : r.pick([3, 4, 5, 6, 7, 8]);
      const n = lv === 1 ? r.int(10, 45) : r.int(30, 200);
      const p = lv === 3 ? r.pick([3, 4, 5, 6, 7, 8, 9].filter((x) => x !== b)) : 10;
      const src = lv === 3 ? `${bt(toBase(n, p), p)}` : `${n}`;
      const right = toBase(n, b);
      const fake = [
        [...right].reverse().join('').replace(/^0+(?=.)/, ''),
        toBase(n + 1, b),
        toBase(n - 1, b),
        toBase(n + b, b),
        toBase(n - b, b),
        toBase(n + 2, b),
        toBase(n + b * b, b),
      ];
      return mcq({
        text: `$${src}$ sayısının ${b} tabanındaki yazılışı hangisidir?`,
        right: `$${bt(right, b)}$`,
        wrong: uniq(`$${bt(right, b)}$`, fake.map((x) => `$${bt(x, b)}$`)),
        sol: [
          ...(lv === 3 ? [`Önce onluğa çevir: $${src} = ${expand(toBase(n, p), p)} = ${n}$`] : []),
          ...divRows(n, b)
            .slice(0, 5)
            .map((row) => `$${row[0].slice(1, -1)} = ${b} \\cdot ${row[1].slice(1, -1)} + ${row[2].slice(1, -1)}$`),
          `Kalanları sondan başa oku: $${bt(right, b)}$`,
        ].slice(0, 8),
      });
    },
    // add or subtract in the same base
    (r, lv) => {
      const b = lv === 1 ? r.pick([2, 3, 4, 5]) : r.pick([4, 5, 6, 7, 8, 9]);
      const lo = lv === 1 ? b + 1 : b * b;
      const hi = lv === 1 ? b * b * b - 1 : b * b * b - 1;
      let x = r.int(lo, hi);
      let y = r.int(lo, hi);
      if (lv === 3 && x < y) [x, y] = [y, x];
      if (lv === 3 && x === y) x += 1;
      const minus = lv === 3;
      const res = minus ? x - y : x + y;
      const sx = toBase(x, b);
      const sy = toBase(y, b);
      const right = toBase(res, b);
      const cands = [minus ? String(Math.abs(Number(sx) - Number(sy))) : String(Number(sx) + Number(sy)), minus ? toBase(res + b, b) : noCarry(sx, sy, b), toBase(res + 1, b), toBase(res - 1, b), toBase(res + b, b), toBase(res - b, b), toBase(res + 2, b)];
      return mcq({
        text: `$${bt(sx, b)} ${minus ? '-' : '+'} ${bt(sy, b)}$ işleminin sonucu ${b} tabanında hangisidir?`,
        right: `$${bt(right, b)}$`,
        wrong: uniq(`$${bt(right, b)}$`, cands.map((c) => `$${bt(c, b)}$`)),
        sol: [`Onluğa çevirerek denetle: $${bt(sx, b)} = ${x}$ ve $${bt(sy, b)} = ${y}$`, `$${x} ${minus ? '-' : '+'} ${y} = ${res}$`, minus ? `Basamakta çıkarma yetmezse soldan $1$ al; o basamağa $${b}$ eklenir.` : `Basamak toplamı $${b}$${ek(b, 'e')} ulaşınca $${b}$ çıkar, sola $1$ elde ver.`, `$${res}$ sayısı ${b} tabanında: $${bt(right, b)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Bölme ve kalan
const bolme: Lesson = {
  id: 'tyt-bolme',
  goal: 'Bölme eşitliğini $A = B \\cdot C + K$ biçiminde kurabilir, kalan koşulunu kullanabilir ve toplamın, çarpımın kalanını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$23$ cevizi beşerli torbalara koyuyorsun. $4$ torba doluyor, $3$ ceviz açıkta kalıyor.\n\nBölme her zaman tam çıkmaz. Artan kısım da bir bilgidir: hangi gün, hangi saat, hangi sıra sorularının yanıtı çoğu zaman kalandadır.`,
      viz: { t: 'dots', groups: [5, 5, 5, 5, 3], labels: ['5', '5', '5', '5', 'kalan 3'] },
    },
    {
      k: 'explain',
      text: `$A$ sayısı $B$'ye bölünüyor. $A$ **bölünen**, $B$ **bölen**, $C$ **bölüm**, $K$ **kalan**dır:\n\n$$A = B \\cdot C + K, \\quad 0 \\le K < B$$\n\nNeden $K < B$? Kalan $B$ ya da daha büyük olsaydı bir grup daha çıkardı. $K = 0$ ise $A$, $B$'ye **tam bölünür**.`,
      viz: { t: 'formula', tex: '23 = 5 \\cdot 4 + 3', note: 'bölünen = bölen · bölüm + kalan' },
      rule: '$A = B \\cdot C + K$ ve $0 \\le K < B$. Kalan, bölenden küçük ve negatif olmayan bir sayıdır.',
    },
    {
      k: 'explain',
      text: `Bölüneni birer birer artır ve kalana bak. Kalan $0, 1, 2, \\dots, B - 1$ diye döner, sonra yine $0$ olur.\n\nBu yüzden $B$ ile bölmede kalan en çok $B - 1$ olabilir. Sürgüyle dene.`,
      viz: {
        t: 'dyn',
        param: { label: 'Bölünen', min: 12, max: 36, value: 23 },
        view: (v) => ({ t: 'formula', tex: `${v} = 6 \\cdot ${Math.floor(v / 6)} + ${v % 6}` }),
        caption: (v) => `$6$ ile bölmede kalan $${v % 6}$. Kalan hiç $6$ olmaz.`,
      },
    },
    {
      k: 'quiz',
      text: `Bir sayı $9$'a bölündüğünde bölüm $12$, kalan ise alabileceği **en büyük** değerdir. Bu sayı kaçtır?`,
      options: ['$117$', '$108$', '$116$', '$120$', '$109$'],
      answer: 2,
      why: `Kalan en çok $9 - 1 = 8$ olur. $9 \\cdot 12 + 8 = 116$. $117$ diyen kalanı $9$ almıştır; o zaman bölüm $13$ olurdu.`,
    },
    {
      k: 'explain',
      text: `$A$'nın $7$'ye bölümünden kalan $3$, $B$'ninki $5$ olsun: $A = 7m + 3$, $B = 7n + 5$.\n\n$A + B = 7(m + n) + 8$. $7$'nin katları kalanı etkilemez; geriye $8$ kalır. $8 = 7 + 1$ olduğu için kalan $1$'dir.\n\nKalanları topla, sonucu yine böl.`,
      rule: 'Toplamın kalanı: kalanları topla, sonucu yine aynı sayıya böl. $7$\'de $3 + 5 = 8$, kalan $1$.',
    },
    {
      k: 'explain',
      text: `Çarpımda da aynısı olur: $(7m + 3)(7n + 5) = 7 \\cdot (\\dots) + 15$. Çarpımdaki diğer bütün terimlerde $7$ çarpanı vardır.\n\nYani $A \\cdot B$'nin kalanı, $3 \\cdot 5 = 15$'in kalanıdır: $15 = 7 \\cdot 2 + 1$, kalan $1$.`,
      viz: { t: 'table', head: ['', 'kalan (7)'], rows: [['$A$', '$3$'], ['$B$', '$5$'], ['$A + B$', '$8 \\to 1$'], ['$A \\cdot B$', '$15 \\to 1$']] },
      rule: 'Çarpımın kalanı: kalanları çarp, sonucu yine aynı sayıya böl.',
    },
    {
      k: 'quiz',
      text: `$A$'nın $6$ ile bölümünden kalan $4$, $B$'nin $6$ ile bölümünden kalan $5$'tir. $A \\cdot B$'nin $6$ ile bölümünden kalan kaçtır?`,
      options: ['$20$', '$3$', '$1$', '$2$', '$0$'],
      answer: 3,
      why: `Kalanları çarp: $4 \\cdot 5 = 20$. $20 = 6 \\cdot 3 + 2$, kalan $2$. $20$ kalan olamaz, çünkü $6$'dan büyüktür. $3$ ise bölümdür.`,
    },
    {
      k: 'example',
      text: `$A$ sayısının $12$ ile bölümünden kalan $7$'dir. $A$'nın $4$ ile bölümünden kalan kaçtır?`,
      lines: [
        'Eşitliği yaz: $A = 12k + 7$',
        '$12$, $4$\'ün katıdır: $12k = 4 \\cdot 3k$',
        '$7$\'yi de $4$ ile böl: $7 = 4 \\cdot 1 + 3$',
        '$A = 4(3k + 1) + 3$',
        'Kalan $3$. Kısaca: $7$\'nin $4$ ile bölümünden kalan.',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `$A = 8 \\cdot 5 + 9$ yazımında $9$ kalan değildir, çünkü $9 > 8$. Doğrusu $A = 8 \\cdot 6 + 1$.\n\nBölen ile bölüm yer değiştirebilir: $43 = 5 \\cdot 8 + 3$. Burada $3$ hem $5$'e hem $8$'e göre kalandır, çünkü ikisinden de küçüktür.`,
    },
    {
      k: 'input',
      text: `$A$ sayısı $5$'e bölündüğünde bölüm $B$, kalan $3$'tür. $B$ sayısı $4$'e bölündüğünde bölüm $6$, kalan $2$'dir. $A$ kaçtır?`,
      answer: 133,
      hints: ['Önce $B$\'yi bul: $B = 4 \\cdot 6 + 2$.', '$B = 26$. Şimdi $A = 5 \\cdot B + 3$.'],
      solution: `$B = 4 \\cdot 6 + 2 = 26$. $A = 5 \\cdot 26 + 3 = 133$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1801',
      who: 'Carl Friedrich Gauss',
      text: `Gauss 24 yaşında yazdığı kitapta kalanlarla hesap yapmanın düzenini kurdu. Aynı kalanı veren sayıları bir sınıf saydı ve bu sınıflarla toplama, çarpma yaptı.\n\nBugün buna **modüler aritmetik** denir.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Saat, kalan aritmetiğidir: saat $10$'dan $5$ saat sonrası $3$'tür, çünkü $15$'in $12$ ile bölümünden kalan $3$'tür.\n\nBugün salıysa $100$ gün sonra hangi gün? $100 = 7 \\cdot 14 + 2$: salıdan $2$ gün sonra, perşembe.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $A = B \\cdot C + K$, $0 \\le K < B$\n- Toplamın ve çarpımın kalanı: kalanlarla işlem yap, yine böl.\n- $A$'nın $12$'ye göre kalanı biliniyorsa $4$'e göre kalanı da bilinir.\n\nKarıştırma: bölüm ile kalan farklıdır; kalan hep bölenden küçüktür.`,
    },
  ],
  gens: [
    // build the dividend
    (r, lv) => {
      const B = r.int(4, 13);
      if (lv === 1) {
        const C = r.int(5, 25);
        const K = r.int(1, B - 1);
        return numQ({
          text: `Bir $A$ sayısı $${B}$${ek(B, 'e')} bölündüğünde bölüm $${C}$, kalan $${K}$${ek(K, 'dir')}. $A$ kaçtır?`,
          ans: B * C + K,
          wrong: [B * C, B * C - K, B * (C + K), B * C + K + B],
          sol: [`$A = B \\cdot C + K$`, `$A = ${B} \\cdot ${C} + ${K} = ${B * C + K}$`],
        });
      }
      if (lv === 2) {
        const C = r.int(5, 25);
        const big = r.bool();
        return numQ({
          text: `Bir sayı $${B}$ ile bölündüğünde bölüm $${C}$ ve kalan alabileceği en ${big ? 'büyük' : 'küçük pozitif'} değerdir. Bu sayı kaçtır?`,
          ans: big ? B * C + B - 1 : B * C + 1,
          wrong: big ? [B * C + B, B * C, B * C + B - 2, B * (C + 1) + 1] : [B * C, B * C + B - 1, B * C + 2, B * (C + 1)],
          sol: big ? [`Kalan bölenden küçüktür: en çok $${B} - 1 = ${B - 1}$`, `$${B} \\cdot ${C} + ${B - 1} = ${B * C + B - 1}$`] : [`En küçük pozitif kalan $1$'dir.`, `$${B} \\cdot ${C} + 1 = ${B * C + 1}$`],
        });
      }
      if (r.bool()) {
        return numQ({
          text: `Bir $A$ doğal sayısı $${B}$ ile bölündüğünde bölüm ile kalan birbirine eşittir. $A$'nın alabileceği en büyük değer kaçtır?`,
          ans: B * (B - 1) + (B - 1),
          wrong: [B * B, B * B - 2, B * B + B, B * (B - 1)],
          sol: [`Bölüm ve kalan $K$ olsun: $A = ${B}K + K = ${B + 1}K$`, `Kalan $${B}$${ek(B, 'den')} küçük: $K$ en çok $${B - 1}$`, `$A = ${B + 1} \\cdot ${B - 1} = ${B * B - 1}$`],
        });
      }
      const B2 = r.int(3, 7);
      const C2 = r.int(4, 12);
      const K2 = r.int(0, B2 - 1);
      const K = r.int(1, B - 1);
      const mid = B2 * C2 + K2;
      return numQ({
        text: `$A$ sayısı $${B}$ ile bölündüğünde bölüm $M$, kalan $${K}$${ek(K, 'dir')}. $M$ sayısı $${B2}$ ile bölündüğünde bölüm $${C2}$, kalan $${K2}$${ek(K2, 'dir')}. $A$ kaçtır?`,
        ans: B * mid + K,
        wrong: [B * mid, mid + K, B * C2 + K, B * B2 * C2 + K],
        sol: [`Önce $M$: $M = ${B2} \\cdot ${C2} + ${K2} = ${mid}$`, `Sonra $A$: $A = ${B} \\cdot ${mid} + ${K} = ${B * mid + K}$`],
      });
    },
    // remainder of a sum or a product
    (r, lv) => {
      const m = r.int(5, 13);
      const a = r.int(2, m - 1);
      let b = r.int(2, m - 1);
      if (b === a) b = a === m - 1 ? a - 1 : a + 1;
      const k = r.int(2, 5);
      const kind = lv === 1 ? 'sum' : lv === 2 ? 'prod' : r.pick(['sq', 'lin']);
      const raw = kind === 'sum' ? a + b : kind === 'prod' ? a * b : kind === 'sq' ? a * a + k * b : k * a + b * b;
      const ex = kind === 'sum' ? 'A + B' : kind === 'prod' ? 'A \\cdot B' : kind === 'sq' ? `A^2 + ${k}B` : `${k}A + B^2`;
      const rawEx = kind === 'sum' ? `${a} + ${b}` : kind === 'prod' ? `${a} \\cdot ${b}` : kind === 'sq' ? `${a}^2 + ${k} \\cdot ${b}` : `${k} \\cdot ${a} + ${b}^2`;
      const ans = raw % m;
      return numQ({
        text: `$A$ sayısının $${m}$ ile bölümünden kalan $${a}$, $B$ sayısının $${m}$ ile bölümünden kalan $${b}$${ek(b, 'dir')}. $${ex}$ sayısının $${m}$ ile bölümünden kalan kaçtır?`,
        ans,
        wrong: [(a + b) % m, (a * b) % m, Math.floor(raw / m), (raw + 1) % m, m - ans],
        sol: [`Sayıların yerine kalanları koy: $${rawEx} = ${raw}$`, `$${raw} = ${m} \\cdot ${Math.floor(raw / m)} + ${ans}$`, `Kalan: $${ans}$`],
      });
    },
    // remainder by a divisor of the divisor
    (r, lv) => {
      const m = r.int(3, 7);
      const t = r.int(2, 4);
      const M = m * t;
      let rr = r.int(m, M - 1);
      if (rr % m === 0) rr += 1;
      const base = rr % m;
      if (lv === 1)
        return numQ({
          text: `$A$ sayısının $${M}$ ile bölümünden kalan $${rr}$${ek(rr, 'dir')}. $A$'nın $${m}$ ile bölümünden kalan kaçtır?`,
          ans: base,
          wrong: [rr, m - base, t, base + 1],
          sol: [`$A = ${M}k + ${rr}$ ve $${M} = ${m} \\cdot ${t}$`, `$${M}k$ kalan vermez. $${rr} = ${m} \\cdot ${Math.floor(rr / m)} + ${base}$`, `Kalan: $${base}$`],
        });
      const c = r.int(2, 9);
      const mult = lv === 2 ? 1 : r.int(2, 5);
      const val = (mult * base + c) % m;
      const ex = mult === 1 ? `A + ${c}` : `${mult}A + ${c}`;
      return numQ({
        text: `$A$ sayısının $${M}$ ile bölümünden kalan $${rr}$${ek(rr, 'dir')}. $${ex}$ sayısının $${m}$ ile bölümünden kalan kaçtır?`,
        ans: val,
        wrong: [(mult * rr + c) % M, base, (base + c) % m, mult * base + c, val + 1],
        sol: [`$A$'nın $${m}$ ile kalanı: $${rr}$${ek(rr, 'in')} kalanı, yani $${base}$`, `$${ex}$ yerine $${mult === 1 ? '' : `${mult} \\cdot `}${base} + ${c} = ${mult * base + c}$`, `$${mult * base + c}$${ek(mult * base + c, 'in')} $${m}$ ile bölümünden kalan: $${val}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Bölünebilme kuralları
const RULE_TXT: Record<number, string> = {
  2: '$2$: son rakam çift olmalı',
  3: '$3$: rakamlar toplamı $3$\'ün katı olmalı',
  4: '$4$: son iki basamak $4$\'ün katı olmalı',
  5: '$5$: son rakam $0$ ya da $5$ olmalı',
  8: '$8$: son üç basamak $8$\'in katı olmalı',
  9: '$9$: rakamlar toplamı $9$\'un katı olmalı',
  10: '$10$: son rakam $0$ olmalı',
  11: '$11$: sağdan $+, -, +, \\dots$ işaretli toplam $11$\'in katı olmalı',
};
const SPLIT: Record<number, [number, number]> = { 6: [2, 3], 12: [3, 4], 15: [3, 5], 18: [2, 9], 24: [3, 8], 36: [4, 9], 45: [5, 9], 22: [2, 11], 33: [3, 11] };
const ruleFor = (d: number): string => (SPLIT[d] ? `$${d} = ${SPLIT[d][0]} \\cdot ${SPLIT[d][1]}$ (aralarında asal). ${RULE_TXT[SPLIT[d][0]]}; ${RULE_TXT[SPLIT[d][1]]}` : RULE_TXT[d]);
/** the alternating sum of the digits from the right (for 11) */
const alt11 = (n: number): number => [...String(n)].reverse().reduce((s, ch, i) => s + (i % 2 ? -1 : 1) * Number(ch), 0);
const digitSum = (n: number): number => sum([...String(n)].map(Number));

const bolunebilme: Lesson = {
  id: 'tyt-bolunebilme',
  goal: '2, 3, 4, 5, 8, 9, 10 ve 11 ile bölünebilme kurallarını nedenleriyle kullanabilir, bileşik bölenleri aralarında asal çarpanlara ayırarak denetleyebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$4\\,716$ lira $9$ kişiye eşit paylaşılabilir mi? Bölme yapmadan, yalnız rakamlara bakarak anlayabilirsin.\n\nBu kuralların her birinin bir nedeni var. Neden kısmını anlarsan hiçbirini ezberlemen gerekmez.`,
    },
    {
      k: 'explain',
      text: `$10 = 2 \\cdot 5$ olduğu için $10$'un her katı $2$'ye ve $5$'e bölünür. $3\\,476 = 347 \\cdot 10 + 6$: karar son rakamdadır.\n\n$100 = 4 \\cdot 25$: $4$ için son iki basamağa bak. $1000 = 8 \\cdot 125$: $8$ için son üç basamağa bak.`,
      viz: { t: 'table', head: ['Bölen', 'Bakılan yer', 'Neden'], rows: [['$2$, $5$, $10$', 'son rakam', '$10$ bölünür'], ['$4$', 'son iki basamak', '$100 = 4 \\cdot 25$'], ['$8$', 'son üç basamak', '$1000 = 8 \\cdot 125$']] },
      rule: '$2$ ve $5$: son rakam. $10$: son rakam $0$. $4$: son iki basamak. $8$: son üç basamak.',
    },
    {
      k: 'quiz',
      text: `Hangisi $4$ ile tam bölünür?`,
      options: ['$3\\,418$', '$5\\,126$', '$7\\,354$', '$2\\,316$', '$1\\,942$'],
      answer: 3,
      why: `Son iki basamağa bak: $18$, $26$, $54$ ve $42$, $4$'ün katı değildir. $16 = 4 \\cdot 4$, bu yüzden $2\\,316$ bölünür. Hepsi çift: $2$'ye bölünmek yetmez.`,
    },
    {
      k: 'explain',
      text: `$10 = 9 + 1$, $100 = 99 + 1$. Bu yüzden\n\n$$234 = 2 \\cdot 99 + 3 \\cdot 9 + (2 + 3 + 4)$$\n\n$99$ ve $9$, $9$'un ve $3$'ün katıdır. Geriye **rakamlar toplamı** kalır. Kalan bile aynıdır: $234$'ün $9$'a bölümünden kalan, $9$'unkiyle aynıdır, yani $0$.`,
      viz: { t: 'blocks', n: 234 },
      rule: '$3$ ve $9$: rakamlar toplamına bak. Sayının $9$\'a (ve $3$\'e) bölümünden kalan, rakamlar toplamınınkine eşittir.',
    },
    {
      k: 'explain',
      text: `$10 = 11 - 1$, $100 = 99 + 1$, $1000 = 1001 - 1$. $99$ ve $1001$, $11$'in katıdır. Basamaklar sırayla $-1$ ve $+1$ gibi davranır.\n\nKural: rakamları sağdan $+, -, +, -$ işaretleriyle topla. Sonuç $11$'in katıysa sayı $11$'e bölünür. $8\\,173$: $3 - 7 + 1 - 8 = -11$, bölünür.`,
      viz: { t: 'table', head: ['', '$8$', '$1$', '$7$', '$3$'], rows: [['işaret', '$-$', '$+$', '$-$', '$+$']] },
      rule: '$11$: rakamları sağdan $+, -, +, -$ işaretleriyle topla; sonuç $11$\'in katıysa sayı $11$\'e bölünür.',
    },
    {
      k: 'quiz',
      text: `$\\overline{5a72}$ dört basamaklı sayısı $9$ ile bölünebiliyor. $a$ kaçtır?`,
      options: ['$2$', '$4$', '$3$', '$6$', '$0$'],
      answer: 1,
      why: `Rakamlar toplamı $5 + a + 7 + 2 = 14 + a$, $9$'un katı olmalı. $a$ bir rakam olduğu için $14 + a = 18$, yani $a = 4$. $a = 1$ ya da $7$ yalnız $3$ ile bölünmeyi sağlar.`,
    },
    {
      k: 'explain',
      text: `$12$ ile bölünmeyi denetlemek için $12 = 3 \\cdot 4$ yaz ve iki kurala bak. $3$ ile $4$'ün ortak böleni yalnız $1$'dir: bunlara **aralarında asal** denir.\n\n$12 = 2 \\cdot 6$ kullanılmaz: $18$ hem $2$'ye hem $6$'ya bölünür, ama $12$'ye bölünmez. $2$ ile $6$ aralarında asal değildir.`,
      viz: { t: 'table', head: ['Bölen', 'Aralarında asal çarpanlar'], rows: [['$6$', '$2 \\cdot 3$'], ['$12$', '$3 \\cdot 4$'], ['$15$', '$3 \\cdot 5$'], ['$18$', '$2 \\cdot 9$'], ['$36$', '$4 \\cdot 9$']] },
      rule: 'Bileşik bölenle bölünme: böleni aralarında asal çarpanlara ayır ($12 = 3 \\cdot 4$, $36 = 4 \\cdot 9$) ve her birini denetle.',
    },
    {
      k: 'example',
      text: `Dört basamaklı $\\overline{4a7b}$ sayısı $36$ ile bölünebiliyor. $a$'nın alabileceği değerlerin toplamı kaçtır?`,
      lines: [
        '$36 = 4 \\cdot 9$: hem $4$\'e hem $9$\'a bölünmeli.',
        '$4$: $\\overline{7b}$, $4$\'ün katı. $72$ ve $76$: $b = 2$ ya da $b = 6$',
        '$9$: $4 + a + 7 + b = 11 + a + b$, $9$\'un katı.',
        '$b = 2$: $13 + a$ için $a = 5$',
        '$b = 6$: $17 + a$ için $a = 1$',
        'Değerlerin toplamı: $5 + 1 = 6$',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Rakamlar toplamı $3$'ün katı olan sayı $9$'a bölünmeyebilir: $12$. Ama $9$'a bölünen her sayı $3$'e bölünür.\n\n$11$ kuralında işaretler **sağdan** başlar. Sonuç $0$ ya da negatif olabilir: $0$ da $11$'in katıdır.`,
    },
    {
      k: 'input',
      text: `Beş basamaklı $\\overline{3a52b}$ sayısı $15$ ile bölünebiliyor ve $b \\neq 0$. $a$ en çok kaçtır?`,
      answer: 9,
      hints: ['$15 = 3 \\cdot 5$. $5$ ile bölünme $b$\'yi belirler.', '$b = 5$. Rakamlar toplamı $3 + a + 5 + 2 + 5 = 15 + a$, $3$\'ün katı olmalı.'],
      solution: `$b \\neq 0$ ve $5$ ile bölünme için $b = 5$. $15 + a$, $3$'ün katı: $a ∈ \\{0, 3, 6, 9\\}$. En büyük $a = 9$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1801',
      who: 'Carl Friedrich Gauss',
      text: `Bölünebilme kuralları yüzyıllardır biliniyordu. Gauss 1801'deki kitabında hepsini tek bir düşünceyle açıkladı: $10$'un kalanına bak.\n\n$10$, $9$'a bölününce $1$ kalır; $11$'e bölününce $-1$ gibi davranır. Bütün kurallar buradan çıkar.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Kitapların ISBN numarasında son rakam bir denetim rakamıdır. Bir rakam yanlış yazılırsa denetim tutmaz ve hata hemen yakalanır.\n\nUzun bir çarpmayı denetlemek için "dokuz denkliği" kullanılır: rakam toplamlarının kalanları da aynı sonucu vermelidir.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $2, 5, 10$: son rakam; $4$: son iki; $8$: son üç basamak\n- $3, 9$: rakamlar toplamı; $11$: sağdan $+, -$ işaretli toplam\n- Bileşik bölen: aralarında asal çarpanlara ayır\n\nKarıştırma: $12$ için $3 \\cdot 4$ kullan, $2 \\cdot 6$ değil.`,
    },
  ],
  gens: [
    // a missing digit
    (r, lv) => {
      for (;;) {
        const d = lv === 1 ? r.pick([3, 9, 4, 8]) : lv === 2 ? r.pick([11, 6, 12, 15, 18]) : r.pick([36, 45, 12, 15, 18, 24]);
        const len = lv === 1 ? 4 : 5;
        const digits = range(1, len).map((i) => (i === 1 ? r.int(1, 9) : r.int(0, 9)));
        const two = lv === 3;
        const posA = r.int(1, len - 2);
        const posB = len - 1;
        const sols: [number, number][] = [];
        for (let a = 0; a <= 9; a++)
          for (let b = 0; b <= (two ? 9 : 0); b++) {
            const ds = [...digits];
            ds[posA] = a;
            if (two) ds[posB] = b;
            if (Number(ds.join('')) % d === 0) sols.push([a, b]);
          }
        if (!sols.length || (!two && sols.length > 4) || (two && sols.length > 6)) continue;
        const shown = OV(digits.map((x, i) => (i === posA ? 'a' : two && i === posB ? 'b' : String(x))).join(''));
        const askSum = two ? r.pick(['max', 'count']) : sols.length > 1 ? 'sum' : 'one';
        const ans = askSum === 'max' ? Math.max(...sols.map(([a, b]) => a + b)) : askSum === 'count' ? sols.length : sum(sols.map(([a]) => a));
        const q = askSum === 'max' ? '$a + b$ en çok kaçtır?' : askSum === 'count' ? 'kaç farklı $(a, b)$ ikilisi vardır?' : askSum === 'sum' ? '$a$\'nın alabileceği değerlerin toplamı kaçtır?' : '$a$ kaçtır?';
        const list = sols.map(([a, b]) => (two ? `$(${a}, ${b})$` : `$${a}$`)).join(', ');
        return numQ({
          text: `${len} basamaklı $${shown}$ sayısı $${d}$ ile bölünebildiğine göre ${q}`,
          ans,
          wrong: [ans + 1, ans - 1, sols.length + 1, ans + 3, sols.length],
          sol: [`Kural: ${ruleFor(d)}.`, `Rakamları tek tek dene: koşulu sağlayanlar ${list}.`, askSum === 'max' ? `En büyük $a + b$: $${ans}$` : askSum === 'count' ? `$${ans}$ ikili var.` : askSum === 'sum' ? `Toplam: $${ans}$` : `$a = ${ans}$`],
        });
      }
    },
    // the remainder by a small number
    (r, lv) => {
      const d = lv === 1 ? r.pick([3, 9, 5]) : lv === 2 ? r.pick([4, 8, 11]) : r.pick([6, 12, 15]);
      let N = r.int(10000, 99999);
      if (N % d === 0) N += 1;
      const s = String(N);
      const ans = N % d;
      const ds = digitSum(N);
      let sol: string[];
      let wrong: number[];
      if (d === 3 || d === 9) {
        sol = [`Rakamlar toplamı: $${[...s].join(' + ')} = ${ds}$`, `$${ds}$${ek(ds, 'in')} $${d}$ ile bölümünden kalan $${ans}$`, `Sayının kalanı da aynıdır: $${ans}$`];
        wrong = [ds % 10, d - ans, (Number(s.slice(-1)) % d), ans + 1];
      } else if (d === 5) {
        sol = [`$10$'un katları $5$'e bölünür. Son rakama bak: $${s.slice(-1)}$`, `$${s.slice(-1)}$${ek(s.slice(-1), 'in')} $5$ ile bölümünden kalan: $${ans}$`];
        wrong = [Number(s.slice(-1)), ds % 5, 5 - ans, (ans + 2) % 5];
      } else if (d === 4 || d === 8) {
        const k = d === 4 ? 2 : 3;
        const tail = Number(s.slice(-k));
        sol = [`$${d === 4 ? 100 : 1000}$, $${d}$${ek(d, 'in')} katıdır. Son ${k} basamağa bak: $${tail}$`, `$${tail} = ${d} \\cdot ${Math.floor(tail / d)} + ${ans}$`, `Kalan: $${ans}$`];
        wrong = [Number(s.slice(-1)) % d, Number(s.slice(-(k === 2 ? 3 : 2))) % d, ds % d, d - ans];
      } else if (d === 11) {
        const a = alt11(N);
        sol = [`Sağdan $+, -$ işaretleriyle: $${[...s].reverse().map((c, i) => (i ? (i % 2 ? '- ' : '+ ') : '') + c).join(' ')} = ${a}$`, `$${a}$${ek(a, 'in')} $11$ ile bölümünden kalan: $${ans}$ (negatifse $11$ ekle)`];
        wrong = [Math.abs(a) % 11, ds % 11, (11 - ans) % 11, ans + 1];
      } else {
        const [p, q] = SPLIT[d];
        sol = [`$${d} = ${p} \\cdot ${q}$. Kalan $0$ ile $${d - 1}$ arasında.`, `$${p}$ ile kalan: $${N % p}$; $${q}$ ile kalan: $${N % q}$`, `İkisini birden sağlayan tek kalan: $${ans}$`];
        wrong = [N % p, N % q, (N % p) + (N % q), ds % d, ans + p];
      }
      return numQ({ text: `$${tex(N)}$ sayısının $${d}$ ile bölümünden kalan kaçtır?`, ans, wrong, sol });
    },
    // which number is divisible
    (r, lv) => {
      const d = lv === 1 ? r.pick([3, 4, 9, 11]) : lv === 2 ? r.pick([6, 8, 12, 15]) : r.pick([18, 24, 36, 45]);
      const right = d * r.int(Math.ceil(1000 / d), Math.floor(9999 / d));
      const split = SPLIT[d];
      const wrongs: number[] = [];
      for (let i = 0; i < 400 && wrongs.length < 4; i++) {
        const n = r.int(1000, 9999);
        if (n % d === 0 || wrongs.includes(n)) continue;
        if (split && !(n % split[0] === 0 || n % split[1] === 0)) continue;
        if (!split && i < 300 && Math.abs(n - right) > 300) continue;
        wrongs.push(n);
      }
      const opts = [right, ...wrongs];
      const why = (n: number) => (split ? `$${tex(n)}$: $${split[0]}$ ile ${n % split[0] ? 'bölünmez' : 'bölünür'}, $${split[1]}$ ile ${n % split[1] ? 'bölünmez' : 'bölünür'}` : `$${tex(n)}$: ${n % d ? 'bölünmez' : 'bölünür'}`);
      return mcq({
        text: `Aşağıdaki sayılardan hangisi $${d}$ ile tam bölünür?`,
        right: `$${tex(right)}$`,
        wrong: wrongs.map((n) => `$${tex(n)}$`),
        sol: [`Kural: ${ruleFor(d)}.`, ...r.shuffle(opts).map(why), `Yanıt: $${tex(right)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Asal çarpanlar ve bölen sayısı
/** prime factorisation as pairs: 72 → [[2, 3], [3, 2]] */
const factorPairs = (n: number): [number, number][] => {
  const out: [number, number][] = [];
  for (const p of primeFactors(n)) {
    const last = out[out.length - 1];
    if (last && last[0] === p) last[1]++;
    else out.push([p, 1]);
  }
  return out;
};
const factTex = (n: number): string => factorPairs(n).map(([p, e]) => (e === 1 ? `${p}` : `${p}^{${e}}`)).join(' \\cdot ');
const divCount = (n: number): number => factorPairs(n).reduce((s, [, e]) => s * (e + 1), 1);
const PR = [2, 3, 5, 7];
/** a number with k different primes from 2, 3, 5, 7 and exponents up to maxE */
function primeNum(r: Rng, k: number, maxE: number, limit: number): number {
  for (;;) {
    const ps = r.shuffle(PR).slice(0, k);
    const n = ps.reduce((s, p) => s * p ** r.int(1, maxE), 1);
    if (n <= limit) return n;
  }
}

const asalCarpan: Lesson = {
  id: 'tyt-asal-carpan',
  goal: 'Bir sayıyı asal çarpanlarına ayırabilir; pozitif bölen sayısını, tam kare olma koşulunu ve bölenlerin toplamını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$360$ sayısının kaç pozitif böleni vardır? Tek tek yazarsan bir tanesini kaçırman kolaydır.\n\nAsal sayılar, sayıların yapı taşlarıdır. Bir sayının hangi taşlardan yapıldığını bilirsen bölenlerini saymadan bulabilirsin.`,
    },
    {
      k: 'explain',
      text: `Kendisinden ve $1$'den başka böleni olmayan, $1$'den büyük sayıya **asal sayı** denir: $2, 3, 5, 7, 11, \\dots$\n\nHer sayı asalların çarpımı olarak yazılır ve bu yazılış tektir (sıra dışında). Buna **asal çarpanlara ayırma** denir.\n\n$$360 = 2^3 \\cdot 3^2 \\cdot 5$$`,
      viz: { t: 'tree', root: { label: '360', kids: [{ label: '2', tone: 'ok' }, { label: '180', kids: [{ label: '2', tone: 'ok' }, { label: '90', kids: [{ label: '2', tone: 'ok' }, { label: '45', kids: [{ label: '3', tone: 'ok' }, { label: '15', kids: [{ label: '3', tone: 'ok' }, { label: '5', tone: 'ok' }] }] }] }] }] } },
      rule: 'Her doğal sayı ($> 1$) asal çarpanlarına tek bir biçimde ayrılır: $360 = 2^3 \\cdot 3^2 \\cdot 5$.',
    },
    {
      k: 'explain',
      text: `$72 = 2^3 \\cdot 3^2$. Bir böleni kurmak için $2$'nin üssünü $0, 1, 2, 3$ arasından seçersin: $4$ seçenek. $3$'ün üssünü $0, 1, 2$ arasından: $3$ seçenek.\n\nHer seçim farklı bir bölen verir: $4 \\cdot 3 = 12$ bölen. Üslere $1$ ekleyip çarpmanın nedeni budur.`,
      viz: { t: 'table', head: ['', '$2^0$', '$2^1$', '$2^2$', '$2^3$'], rows: [['$3^0$', '1', '2', '4', '8'], ['$3^1$', '3', '6', '12', '24'], ['$3^2$', '9', '18', '36', '72']] },
      rule: '$n = a^x \\cdot b^y \\cdot c^z$ ise pozitif bölen sayısı $(x + 1)(y + 1)(z + 1)$ olur.',
    },
    {
      k: 'quiz',
      text: `$200 = 2^3 \\cdot 5^2$ sayısının kaç pozitif böleni vardır?`,
      options: ['$6$', '$5$', '$10$', '$12$', '$24$'],
      answer: 3,
      why: `$(3 + 1)(2 + 1) = 12$. $6$ diyen üsleri çarpmış, $5$ diyen toplamıştır. $24$ ise tam sayı bölen sayısıdır (negatifler de sayılınca).`,
    },
    {
      k: 'explain',
      text: `Bir sayının karekökü alınınca üsler yarıya iner: $\\sqrt{2^4 \\cdot 3^2} = 2^2 \\cdot 3$. Bu yüzden bir sayı **tam kare** ise bütün üsleri çifttir.\n\nBölenler ikişer eşleşir: $d$ ile $\\frac{n}{d}$. Tam karede $\\sqrt{n}$ kendisiyle eşleşir; bölen sayısı tek olur. Sürgüyle dene.`,
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 2, max: 50, value: 36 },
        view: (n) => ({ t: 'formula', tex: `${n} = ${factTex(n)}` }),
        caption: (n) => `Bölen sayısı $${divCount(n)}$: ${divCount(n) % 2 ? 'tek, sayı tam kare.' : 'çift, sayı tam kare değil.'}`,
      },
      rule: 'Tam kare sayıda asal çarpanların bütün üsleri çifttir ve pozitif bölen sayısı tektir.',
    },
    {
      k: 'explain',
      text: `Bölenlerin toplamı da aynı fikirle bulunur: $(1 + 2 + 4 + 8)(1 + 3 + 9)$ çarpımını açarsan her terim $2^i \\cdot 3^j$ olur. Bu terimler tam olarak $72$'nin bölenleridir.\n\n$$15 \\cdot 13 = 195$$`,
      rule: '$72 = 2^3 \\cdot 3^2$ için bölenler toplamı $(1 + 2 + 4 + 8)(1 + 3 + 9) = 195$',
    },
    {
      k: 'quiz',
      text: `$2^3 \\cdot 3 \\cdot 5^2$ sayısını tam kare yapmak için bu sayı en küçük hangi doğal sayıyla çarpılmalıdır?`,
      options: ['$30$', '$15$', '$6$', '$10$', '$3$'],
      answer: 2,
      why: `Üsler çift olmalı. $2^3$ için bir $2$, $3^1$ için bir $3$ gerekir; $5^2$ zaten çifttir. En küçük çarpan $2 \\cdot 3 = 6$. Sonuç $2^4 \\cdot 3^2 \\cdot 5^2 = 60^2$.`,
    },
    {
      k: 'example',
      text: `$180$ sayısının kaç pozitif böleni, kaç tam sayı böleni ve kaç asal olmayan pozitif böleni vardır?`,
      lines: [
        'Ayır: $180 = 2^2 \\cdot 3^2 \\cdot 5$',
        'Pozitif bölen: $(2 + 1)(2 + 1)(1 + 1) = 18$',
        'Tam sayı bölen: her pozitif bölenin bir de negatifi var, $2 \\cdot 18 = 36$',
        'Asal bölenler: $2, 3, 5$; yani $3$ tane',
        'Asal olmayan pozitif bölen: $18 - 3 = 15$ ($1$ de bunların içinde)',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `$1$ asal değildir: yalnız bir böleni vardır. Ama $1$ her sayının bölenidir ve "asal olmayan bölenler" arasında sayılır.\n\nFormülde üslere $1$ ekle ve **çarp**. Üsleri toplamak ya da $1$ eklemeden çarpmak en sık yapılan hatadır.`,
    },
    {
      k: 'input',
      text: `$2^n \\cdot 3^2$ sayısının $24$ pozitif böleni vardır. $n$ kaçtır?`,
      answer: 7,
      hints: ['Bölen sayısı: $(n + 1)(2 + 1)$.', '$(n + 1) \\cdot 3 = 24$ ise $n + 1 = 8$.'],
      solution: `$(n + 1)(2 + 1) = 24$, yani $n + 1 = 8$ ve $n = 7$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1977',
      who: 'Rivest, Shamir ve Adleman',
      text: `İki büyük asal sayıyı çarpmak kolaydır. Çarpımı yeniden asal çarpanlarına ayırmak ise çok zordur.\n\nRSA şifrelemesi bu farka dayanır. Öklid'in MÖ 300 dolayında incelediği asal sayılar birden çok değerli oldu.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Bir siteye güvenli bağlandığında arkada çok büyük asal sayılar çalışır. Kilidi açmak için yüzlerce basamaklı bir sayıyı çarpanlarına ayırmak gerekir.\n\n$12$ ve $60$ gibi çok bölenli sayılar paylaştırmada tercih edilir: bir düzinede yumurta $2, 3, 4, 6$ kişiye eşit bölünür.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Asal çarpanlara ayırma tektir: $n = a^x b^y c^z$\n- Pozitif bölen sayısı $(x + 1)(y + 1)(z + 1)$; tam sayı bölen bunun iki katı\n- Tam kare: bütün üsler çift\n\nKarıştırma: bölen sayısında üsler çarpılmaz; üslerin $1$ fazlası çarpılır.`,
    },
  ],
  gens: [
    // number of divisors
    (r, lv) => {
      const n = lv === 1 ? primeNum(r, 2, 4, 1500) : primeNum(r, 3, 3, 6000);
      const fp = factorPairs(n);
      const D = divCount(n);
      const es = fp.map(([, e]) => e);
      const base = [`Ayır: $${tex(n)} = ${factTex(n)}$`, `Pozitif bölen: $${es.map((e) => `(${e} + 1)`).join('')} = ${D}$`];
      if (lv === 1)
        return numQ({ text: `$${tex(n)}$ sayısının kaç pozitif böleni vardır?`, ans: D, wrong: [sum(es), es.reduce((s, e) => s * e, 1), 2 * D, sum(es) + 1, D + 1], sol: base });
      if (lv === 2) {
        const tam = r.bool();
        const ans = tam ? 2 * D : D - fp.length;
        return numQ({
          text: tam ? `$${tex(n)}$ sayısının kaç tam sayı böleni vardır?` : `$${tex(n)}$ sayısının asal olmayan kaç pozitif böleni vardır?`,
          ans,
          wrong: tam ? [D, D + 2, 2 * D - 2, 2 * sum(es)] : [D, D - fp.length - 1, D - 1, 2 * D - fp.length],
          sol: [...base, tam ? `Negatifler de sayılır: $2 \\cdot ${D} = ${2 * D}$` : `Asal bölenler: $${fp.map(([p]) => p).join(', ')}$. $${D} - ${fp.length} = ${ans}$`],
        });
      }
      const m = n % 2 === 0 ? n : n * 2;
      const fm = factorPairs(m);
      const Dm = divCount(m);
      const odd = fm.filter(([p]) => p !== 2).reduce((s, [, e]) => s * (e + 1), 1);
      const askOdd = r.bool();
      const ans = askOdd ? odd : Dm - odd;
      return numQ({
        text: `$${tex(m)}$ sayısının kaç pozitif ${askOdd ? 'tek' : 'çift'} böleni vardır?`,
        ans,
        wrong: [askOdd ? Dm - odd : odd, Dm, Math.floor(Dm / 2) === ans ? Dm + 1 : Math.floor(Dm / 2), ans + 1],
        sol: [`Ayır: $${tex(m)} = ${factTex(m)}$`, `Bütün pozitif bölenler: $${Dm}$`, `Tek bölende $2$ çarpanı olmaz; yalnız diğer üsler: $${odd}$`, askOdd ? `Tek bölen sayısı: $${odd}$` : `Çift bölen: $${Dm} - ${odd} = ${Dm - odd}$`],
      });
    },
    // the smallest multiplier for a perfect square / cube
    (r, lv) => {
      for (;;) {
        const k = lv === 1 ? 2 : 3;
        const ps = r.shuffle(PR).slice(0, k).sort((a, b) => a - b);
        const es = ps.map(() => r.int(1, 5));
        const cube = lv === 3;
        const q = cube ? 3 : 2;
        const need = es.map((e) => (q - (e % q)) % q);
        const x = ps.reduce((s, p, i) => s * p ** need[i], 1);
        if (x === 1 || x > 400) continue;
        const nTex = ps.map((p, i) => (es[i] === 1 ? `${p}` : `${p}^{${es[i]}}`)).join(' \\cdot ');
        const allP = ps.reduce((s, p) => s * p, 1);
        const half = ps.reduce((s, p, i) => s * (es[i] % 2 ? p : 1), 1);
        return numQ({
          text: `$${nTex}$ sayısı en küçük hangi doğal sayıyla çarpılırsa sonuç bir tam ${cube ? 'küp' : 'kare'} olur?`,
          ans: x,
          wrong: [allP, x * ps[0], cube ? half : x * ps[k - 1], allP * allP, x * 2 === allP ? x * 3 : x * 2],
          sol: [`Tam ${cube ? 'küpte bütün üsler 3\'ün' : 'karede bütün üsler 2\'nin'} katı olmalı.`, ...ps.map((p, i) => `$${p}^{${es[i]}}$: ${need[i] ? `$${need[i]}$ tane daha $${p}$ gerekir` : 'tamam'}`), `En küçük çarpan: $${x}$`],
        });
      }
    },
    // an unknown exponent from the number of divisors
    (r, lv) => {
      if (lv === 1) {
        const p = r.pick([3, 5, 7]);
        const n = r.int(2, 9);
        const D = 2 * (n + 1);
        return numQ({
          text: `$2^n \\cdot ${p}$ sayısının $${D}$ pozitif böleni vardır. $n$ kaçtır?`,
          ans: n,
          wrong: [n + 1, n - 1, D / 2, D - 1],
          sol: [`Bölen sayısı: $(n + 1)(1 + 1) = ${D}$`, `$n + 1 = ${n + 1}$, yani $n = ${n}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(1, 3);
        const b = r.int(1, 2);
        const n = r.int(1, 6);
        const D = (n + 1) * (a + 1) * (b + 1);
        return numQ({
          text: `$2^n \\cdot 3^{${a}} \\cdot 5^{${b}}$ sayısının $${D}$ pozitif böleni vardır. $n$ kaçtır?`,
          ans: n,
          wrong: [n + 1, n - 1, n + 2, D / (a * b) - 1, D - 1].filter(Number.isInteger),
          sol: [`Bölen sayısı: $(n + 1)(${a} + 1)(${b} + 1) = ${D}$`, `$(n + 1) \\cdot ${(a + 1) * (b + 1)} = ${D}$, yani $n + 1 = ${n + 1}$`, `$n = ${n}$`],
        });
      }
      const [k, kt, f] = r.pick([
        [12, '2^2 \\cdot 3', (n: number) => (2 * n + 1) * (n + 1)],
        [18, '2 \\cdot 3^2', (n: number) => (n + 1) * (2 * n + 1)],
        [20, '2^2 \\cdot 5', (n: number) => (2 * n + 1) * (n + 1)],
        [45, '3^2 \\cdot 5', (n: number) => (2 * n + 1) * (n + 1)],
        [24, '2^3 \\cdot 3', (n: number) => (3 * n + 1) * (n + 1)],
      ] as [number, string, (n: number) => number][]);
      const n = r.int(2, 6);
      const D = f(n);
      return numQ({
        text: `$${k}^n$ sayısının $${D}$ pozitif böleni vardır. $n$ kaçtır?`,
        ans: n,
        wrong: [n + 1, n - 1, n + 2, Math.round(Math.sqrt(D))],
        sol: [`$${k} = ${kt}$, yani $${k}^n$ sayısında üsler $n$ katına çıkar.`, `Bölen sayısını $n$ ile yaz ve $${D}$${ek(D, 'e')} eşitle.`, `$n = ${n}$ için bölen sayısı $${D}$ olur.`, `Yanıt: $n = ${n}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- EBOB ve EKOK problemleri
const ebobEkok: Lesson = {
  id: 'tyt-ebob-ekok',
  goal: 'EBOB ve EKOK\'u asal çarpanlarla bulabilir, EBOB · EKOK = a · b bağıntısını kullanabilir ve problemde hangisinin gerektiğine karar verebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$12$ m'ye $18$ m'lik bir bahçeyi eşit karelere bölmek istiyorsun. Karelerin kenarı en çok kaç metre olabilir?\n\nİki zil $12$ ve $18$ dakikada bir çalıyor. İkisi yeniden ne zaman birlikte çalar? İki soru aynı sayılarla ama farklı yanıtla çözülür.`,
      viz: { t: 'grid', w: 18, h: 12, rects: [{ x: 0, y: 0, w: 6, h: 6, tone: 'ok', label: '6' }, { x: 6, y: 0, w: 6, h: 6, tone: 'info' }, { x: 12, y: 0, w: 6, h: 6, tone: 'ok' }, { x: 0, y: 6, w: 6, h: 6, tone: 'info' }, { x: 6, y: 6, w: 6, h: 6, tone: 'ok' }, { x: 12, y: 6, w: 6, h: 6, tone: 'info' }] },
    },
    {
      k: 'explain',
      text: `İki sayıyı da bölen en büyük sayıya **EBOB** (en büyük ortak bölen), ikisinin de katı olan en küçük pozitif sayıya **EKOK** (en küçük ortak kat) denir.\n\nAsal çarpanları Venn şemasına yerleştir. EBOB ortak bölgenin çarpımıdır: $2 \\cdot 3 = 6$. EKOK bütün çarpanların çarpımıdır: $2 \\cdot 2 \\cdot 3 \\cdot 3 = 36$.`,
      viz: { t: 'venn', sets: ['12', '18'], regions: { a: '2', ab: '2, 3', b: '3' }, shade: ['ab'] },
      rule: 'EBOB: ortak asal çarpanların en küçük üslüleri çarpımı. EKOK: bütün asal çarpanların en büyük üslüleri çarpımı.',
    },
    {
      k: 'explain',
      text: `Venn şemasında $a \\cdot b$ çarpımı ortak bölgeyi iki kez, diğer bölgeleri birer kez sayar. EBOB ile EKOK'un çarpımı da tam olarak böyledir:\n\nEBOB $\\cdot$ EKOK $= a \\cdot b$\n\n$6 \\cdot 36 = 216 = 12 \\cdot 18$.`,
      rule: 'İki sayı için EBOB$(a, b) \\cdot$ EKOK$(a, b) = a \\cdot b$',
    },
    {
      k: 'quiz',
      text: `İki sayının EBOB'u $4$, EKOK'u $60$'tır. Sayılardan biri $12$ ise diğeri kaçtır?`,
      options: ['$5$', '$20$', '$48$', '$15$', '$240$'],
      answer: 1,
      why: `$4 \\cdot 60 = 12 \\cdot x$, yani $240 = 12x$ ve $x = 20$. Denetim: EBOB$(12, 20) = 4$, EKOK$(12, 20) = 60$.`,
    },
    {
      k: 'explain',
      text: `Problemde hangisini kullanacağını iş belirler. Bir şeyi **eşit parçalara bölüyorsan** parça boyu ortak bölendir: EBOB. **Yeniden buluşma**, birlikte olma, katları bekleme varsa EKOK.\n\nSürgüyle ikinci zilin aralığını değiştir: ilk ortak an EKOK'tur.`,
      viz: {
        t: 'dyn',
        param: { label: 'İkinci zil', min: 2, max: 10, value: 6, unit: 'dk' },
        view: (v) => ({ t: 'numline', min: 0, max: 40, step: 2, labelEvery: 5, marks: range(1, 10).map((i) => 4 * i).filter((x) => x <= 40).map((x) => ({ x, tone: x % v === 0 ? ('ok' as const) : ('info' as const), label: x % v === 0 ? `${x}` : '' })) }),
        caption: (v) => `Birinci zil $4$, ikinci zil $${v}$ dakikada bir: ilk ortak an EKOK$(4, ${v}) = ${lcm(4, v)}$. dakika.`,
      },
      rule: 'Eşit parçalara bölme, en büyük parça: EBOB. Yeniden buluşma, ortak kat, en az bekleme: EKOK.',
    },
    {
      k: 'explain',
      text: `$4$'e, $6$'ya ve $9$'a bölündüğünde hep $3$ kalanını veren sayı, $3$ eksiği bu sayıların ortak katı olan sayıdır: $N = 36k + 3$.\n\n$4$'e bölününce $3$, $6$'ya bölününce $5$ kalan veriyorsa her kalan bölenden $1$ eksiktir. $N + 1$ ortak kattır: $N = 12k - 1$.`,
      rule: 'Kalan hep $r$ ise $N$ = EKOK $\\cdot \\, k + r$. Kalan hep bölenden $d$ eksikse $N$ = EKOK $\\cdot \\, k - d$.',
    },
    {
      k: 'quiz',
      text: `$5$, $6$ ve $8$ ile bölündüğünde her seferinde $2$ kalanını veren en küçük üç basamaklı sayı kaçtır?`,
      options: ['$120$', '$122$', '$240$', '$242$', '$102$'],
      answer: 1,
      why: `EKOK$(5, 6, 8) = 120$. Sayı $120k + 2$ biçiminde. $k = 1$ için $122$, üç basamaklıdır. $102$ $8$'e bölünce $6$ kalır.`,
    },
    {
      k: 'example',
      text: `$120$ cm'ye $84$ cm'lik bir duvar, eş kare fayanslarla boşluksuz kaplanacak. En az kaç fayans gerekir?`,
      lines: [
        'En az fayans için kare en büyük olmalı: kenar, iki boyutu da bölen en büyük sayı.',
        '$120 = 2^3 \\cdot 3 \\cdot 5$ ve $84 = 2^2 \\cdot 3 \\cdot 7$',
        'EBOB $= 2^2 \\cdot 3 = 12$ cm',
        'Uzun kenara $120 \\div 12 = 10$, kısa kenara $84 \\div 12 = 7$ fayans',
        'Toplam: $10 \\cdot 7 = 70$ fayans',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `"En az fayans" sorusunda EKOK seçilmez. Fayans sayısı en az olsun diye fayans **en büyük** olur, bu da EBOB'dur.\n\nDikdörtgen tarlanın çevresine ağaç dikerken köşelere de ağaç gelir. Kapalı bir çizgide ağaç sayısı, aralık sayısına eşittir.`,
    },
    {
      k: 'input',
      text: `İki zil $12$ ve $18$ dakikada bir çalıyor. Saat $09.00$'da birlikte çaldılar. $09.00$ ile $12.00$ arasında (ikisi de dahil) kaç kez birlikte çalarlar?`,
      answer: 6,
      hints: ['Birlikte çalma aralığı EKOK$(12, 18)$.', 'EKOK $36$ dakika. $3$ saat $180$ dakikadır. $0, 36, 72, \\dots$ anlarını say.'],
      solution: `EKOK $= 36$ dakika. $180 \\div 36 = 5$ aralık. Başlangıç da sayılınca $0, 36, 72, 108, 144, 180$: $6$ kez.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: `Öklid, Elementler'de EBOB bulmanın kısa yolunu gösterdi: büyük sayıyı küçüğe böl, sonra böleni kalana böl. Kalan $0$ olunca son bölen EBOB'dur.\n\n$84$ ile $36$: $84 = 2 \\cdot 36 + 12$, $36 = 3 \\cdot 12$. EBOB $12$.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Ekran oranı EBOB ile bulunur: $1920 \\times 1080$ ekranda EBOB $120$'dir; $1920 \\div 120 = 16$, $1080 \\div 120 = 9$. Oran $16 : 9$.\n\nBisiklette dişliler EKOK ile çalışır: $48$ ve $18$ dişli çarkta aynı dişler EKOK $= 144$ diş sonra yeniden karşılaşır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- EBOB: ortak çarpanlar, en küçük üsler. EKOK: bütün çarpanlar, en büyük üsler.\n- EBOB $\\cdot$ EKOK $= a \\cdot b$\n- Bölme, parçalama: EBOB. Buluşma, ortak kat: EKOK.\n\nKarıştırma: "en az parça" EBOB ister, "en az zaman" EKOK ister.`,
    },
  ],
  gens: [
    // EBOB, EKOK and their product
    (r, lv) => {
      let x: number;
      let y: number;
      do {
        x = r.int(2, 9);
        y = r.int(2, 9);
      } while (x === y || gcd(x, y) !== 1);
      const g = r.int(2, lv === 1 ? 8 : 12);
      const a = g * x;
      const b = g * y;
      const l = g * x * y;
      if (lv === 1)
        return numQ({ text: `EBOB$(${a}, ${b})$ kaçtır?`, ans: g, wrong: [l, Math.min(a, b), g * Math.min(x, y), g * 2 > Math.min(a, b) ? 1 : g * 2], sol: [`$${a} = ${factTex(a)}$, $${b} = ${factTex(b)}$`, `Ortak çarpanların en küçük üslüleri: EBOB $= ${g}$`] });
      if (lv === 2)
        return numQ({ text: `EKOK$(${a}, ${b})$ kaçtır?`, ans: l, wrong: [a * b, g, l * 2, a * b / 2 === l ? l + g : a * b / 2], sol: [`$${a} = ${factTex(a)}$, $${b} = ${factTex(b)}$`, `Bütün çarpanların en büyük üslüleri: EKOK $= ${factTex(l)} = ${l}$`] });
      return numQ({
        text: `İki doğal sayının EBOB'u $${g}$, EKOK'u $${l}$${ek(l, 'dir')}. Sayılardan biri $${a}$ ise diğeri kaçtır?`,
        ans: b,
        wrong: [l / a, l / g, (g * l) / b === a ? a + g : (g * l) / b, b + g],
        sol: [`EBOB $\\cdot$ EKOK $= a \\cdot b$`, `$${g} \\cdot ${l} = ${a} \\cdot x$`, `$x = ${g * l} \\div ${a} = ${b}$`],
      });
    },
    // dividing into equal parts (EBOB)
    (r, lv) => {
      let x: number;
      let y: number;
      do {
        x = r.int(2, 9);
        y = r.int(2, 9);
      } while (x === y || gcd(x, y) !== 1);
      const g = r.pick([3, 4, 5, 6, 8, 10, 12, 15]);
      const w = g * Math.max(x, y);
      const h = g * Math.min(x, y);
      const name = r.pick(NAMES);
      if (lv === 1)
        return numQ({
          text: `${name}, $${w}$ m'ye $${h}$ m'lik dikdörtgen bir tarlayı eş karesel parsellere ayıracak. Bir parselin kenarı en çok kaç metre olabilir?`,
          ans: g,
          wrong: [lcm(w, h), w - h, g / 2, h / 2, 2 * g, g + 1].filter(Number.isInteger),
          unit: 'm',
          sol: [`Kenar, iki boyutu da tam bölmeli: ortak bölen.`, `En büyük kenar: EBOB$(${w}, ${h}) = ${g}$`],
        });
      if (lv === 2)
        return numQ({
          text: `$${w}$ cm'ye $${h}$ cm'lik bir pano, eş kare kartonlarla boşluksuz kaplanacak. En az kaç karton gerekir?`,
          ans: x * y,
          wrong: [x + y, 2 * (x + y), (w * h) / (g / 2) ** 2 === x * y ? x * y + 1 : x * y * 4, g],
          sol: [`En az karton için kare en büyük olmalı: kenar EBOB$(${w}, ${h}) = ${g}$`, `$${w} \\div ${g} = ${w / g}$ ve $${h} \\div ${g} = ${h / g}$`, `Karton sayısı: $${w / g} \\cdot ${h / g} = ${x * y}$`],
        });
      const P = 2 * (w + h);
      return numQ({
        text: `$${w}$ m'ye $${h}$ m'lik dikdörtgen bir bahçenin çevresine eşit aralıklarla ağaç dikilecek. Her köşeye bir ağaç gelecek. En az kaç ağaç gerekir?`,
        ans: P / g,
        wrong: [P / g + 4, P / g + 1, (w + h) / g, P / g - 4],
        sol: [`Köşelere ağaç gelmesi için aralık iki kenarı da bölmeli.`, `En az ağaç için aralık en büyük: EBOB$(${w}, ${h}) = ${g}$`, `Çevre $${P}$ m. Kapalı çizgide ağaç sayısı = aralık sayısı`, `$${P} \\div ${g} = ${P / g}$`],
      });
    },
    // meeting again and common remainders (EKOK)
    (r, lv) => {
      if (lv === 1) {
        let a: number;
        let b: number;
        do {
          a = r.pick([4, 6, 8, 9, 10, 12, 15, 16, 18, 20]);
          b = r.pick([4, 6, 8, 9, 10, 12, 15, 16, 18, 20]);
        } while (a >= b || b % a === 0);
        const thing = r.pick(['İki zil', 'İki otobüs hattı', 'İki deniz feneri']);
        return numQ({
          text: `${thing} $${a}$ ve $${b}$ dakikada bir çalışıyor. İkisi birlikte çalıştıktan en az kaç dakika sonra yeniden birlikte çalışır?`,
          ans: lcm(a, b),
          wrong: [a * b, gcd(a, b), a + b, b - a],
          unit: 'dk',
          sol: [`Birlikte olmak için geçen süre iki aralığın da katı olmalı.`, `$${a} = ${factTex(a)}$, $${b} = ${factTex(b)}$`, `EKOK $= ${lcm(a, b)}$ dakika`],
        });
      }
      const ds = r.pick([
        [4, 6, 9],
        [5, 6, 8],
        [3, 8, 10],
        [6, 8, 9],
        [4, 5, 6],
        [6, 10, 15],
        [3, 4, 7],
      ]);
      const L = ds.reduce((s, d) => lcm(s, d), 1);
      if (lv === 2) {
        const rem = r.int(1, Math.min(...ds) - 1);
        const k = Math.ceil((100 - rem) / L);
        const N = L * k + rem;
        return numQ({
          text: `$${ds.join('$, $')}$ ile bölündüğünde her seferinde $${rem}$ kalanını veren en küçük üç basamaklı sayı kaçtır?`,
          ans: N,
          wrong: [L + rem, N - rem, N + L, L * k - rem],
          sol: [`Sayının $${rem}$ eksiği hepsinin ortak katıdır: $N = ${L}k + ${rem}$`, `EKOK$(${ds.join(', ')}) = ${L}$`, `Üç basamaklı en küçük: $k = ${k}$ için $${N}$`],
        });
      }
      const d = r.int(1, Math.min(...ds) - 1);
      const N = L - d;
      return numQ({
        text: `Bir sayı $${ds[0]}$ ile bölününce $${ds[0] - d}$, $${ds[1]}$ ile bölününce $${ds[1] - d}$, $${ds[2]}$ ile bölününce $${ds[2] - d}$ kalanını veriyor. Bu koşulu sağlayan en küçük pozitif sayı kaçtır?`,
        ans: N,
        wrong: [L + d, L, 2 * L - d, L - d - 1],
        sol: [`Her kalan bölenden $${d}$ eksik. Sayıya $${d}$ eklenince hepsine tam bölünür.`, `$N + ${d}$ ortak kattır. EKOK$(${ds.join(', ')}) = ${L}$`, `En küçük: $N = ${L} - ${d} = ${N}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Faktöriyel
const factTable = (n: number): number => {
  let x = 1;
  for (let i = 2; i <= n; i++) x *= i;
  return x;
};
/** the power of the prime p in n! (Legendre) */
const vp = (n: number, p: number): number => {
  let s = 0;
  for (let q = p; q <= n; q *= p) s += Math.floor(n / q);
  return s;
};
const vpLine = (n: number, p: number): string => {
  const parts: string[] = [];
  for (let q = p; q <= n; q *= p) parts.push(`${Math.floor(n / q)}`);
  return parts.join(' + ');
};

const faktoriyel: Lesson = {
  id: 'tyt-faktoriyel',
  goal: 'Faktöriyelli ifadeleri sadeleştirebilir, $n!$ içindeki bir asal çarpanın kuvvetini ve sondaki sıfır sayısını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Üç kitabı rafa kaç farklı sırayla dizebilirsin? İlk yere $3$ kitap, ikinciye kalan $2$ kitap, sonuncuya $1$ kitap gelebilir: $3 \\cdot 2 \\cdot 1 = 6$.\n\nBöyle azalan çarpımlar matematikte çok sık çıkar. Kısa bir adı ve yazılışı vardır.`,
      viz: { t: 'table', head: ['1. yer', '2. yer', '3. yer'], rows: [['A', 'B', 'C'], ['A', 'C', 'B'], ['B', 'A', 'C'], ['B', 'C', 'A'], ['C', 'A', 'B'], ['C', 'B', 'A']] },
    },
    {
      k: 'explain',
      text: `$1$'den $n$'ye kadar doğal sayıların çarpımına **$n$ faktöriyel** denir ve $n!$ yazılır.\n\n$$5! = 5 \\cdot 4 \\cdot 3 \\cdot 2 \\cdot 1 = 120$$\n\nFaktöriyel çok hızlı büyür. Tabloya bak.`,
      viz: { t: 'table', head: ['$n$', '$1$', '$2$', '$3$', '$4$', '$5$', '$6$', '$7$'], rows: [['$n!$', '1', '2', '6', '24', '120', '720', '5040']] },
      rule: '$n! = 1 \\cdot 2 \\cdot 3 \\cdots n$ ($n$ pozitif tam sayı)',
    },
    {
      k: 'explain',
      text: `$n!$ içinde $(n - 1)!$ hazır durur: $n! = n \\cdot (n - 1)!$. Sadeleştirmede bunu kullan: $\\frac{10!}{8!} = \\frac{10 \\cdot 9 \\cdot 8!}{8!} = 90$.\n\nBu kuralda $n = 1$ koy: $1! = 1 \\cdot 0!$. Kuralın bozulmaması için $0! = 1$ kabul edilir.`,
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 9, value: 5 },
        view: (n) => ({ t: 'formula', tex: `${n}! = ${n} \\cdot ${n - 1}! = ${n} \\cdot ${factTable(n - 1)} = ${factTable(n)}` }),
        caption: (n) => `$\\frac{${n}!}{${n - 1}!} = ${n}$`,
      },
      rule: '$n! = n \\cdot (n - 1)!$ ve $0! = 1! = 1$',
    },
    {
      k: 'quiz',
      text: `$\\frac{12!}{10!}$ kaçtır?`,
      options: ['$2$', '$\\frac{6}{5}$', '$132$', '$2!$', '$120$'],
      answer: 2,
      why: `$12! = 12 \\cdot 11 \\cdot 10!$. Sadeleşince $12 \\cdot 11 = 132$ kalır. $\\frac{12}{10}$ ya da $2$ diyen faktöriyeli sıradan sayı gibi bölmüştür.`,
    },
    {
      k: 'explain',
      text: `$20!$ içinde kaç tane $2$ çarpanı var? $2$'nin her katı bir $2$ verir: $\\lfloor 20 / 2 \\rfloor = 10$. $4$'ün katları bir $2$ daha verir: $5$. $8$'in katları: $2$. $16$'nın katları: $1$.\n\n$$10 + 5 + 2 + 1 = 18$$\n\n$\\lfloor x \\rfloor$: $x$'in tam kısmı ("taban" diye okunur).`,
      viz: { t: 'table', head: ['Katları', 'Adet'], rows: [['$2$', '$10$'], ['$4$', '$5$'], ['$8$', '$2$'], ['$16$', '$1$']] },
      rule: '$n!$ içinde $p$ asalının kuvveti: $\\lfloor n/p \\rfloor + \\lfloor n/p^2 \\rfloor + \\lfloor n/p^3 \\rfloor + \\dots$',
    },
    {
      k: 'quiz',
      text: `$10!$ sayısının asal çarpanlarına ayrılmış biçiminde $2$'nin üssü kaçtır?`,
      options: ['$5$', '$7$', '$10$', '$8$', '$9$'],
      answer: 3,
      why: `$\\lfloor 10/2 \\rfloor + \\lfloor 10/4 \\rfloor + \\lfloor 10/8 \\rfloor = 5 + 2 + 1 = 8$. $5$ diyen yalnız $2$'nin katlarını saymış, $4$ ve $8$'in fazladan verdiği $2$'leri unutmuştur.`,
    },
    {
      k: 'explain',
      text: `Sondaki her sıfır bir $10 = 2 \\cdot 5$ çarpanıdır. $n!$ içinde $2$ çarpanı $5$'ten hep fazladır. Bu yüzden sondaki sıfır sayısı $5$'in kuvvetidir.\n\n$25!$: $\\lfloor 25/5 \\rfloor + \\lfloor 25/25 \\rfloor = 5 + 1 = 6$ sıfır.`,
      rule: '$n!$ sayısının sonundaki sıfır sayısı, $n!$ içindeki $5$\'in kuvvetidir: $\\lfloor n/5 \\rfloor + \\lfloor n/25 \\rfloor + \\dots$',
    },
    {
      k: 'example',
      text: `$100!$ sayısının sonunda kaç sıfır vardır?`,
      lines: [
        'Sıfır sayısı = $100!$ içindeki $5$\'in kuvveti.',
        '$5$\'in katları: $\\lfloor 100/5 \\rfloor = 20$',
        '$25$\'in katları ($25, 50, 75, 100$) birer $5$ daha verir: $\\lfloor 100/25 \\rfloor = 4$',
        '$125 > 100$: dur.',
        'Toplam: $20 + 4 = 24$ sıfır',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `$25$ iki tane $5$ verir, $125$ üç tane. Yalnız $\\lfloor n/5 \\rfloor$ yazıp durma.\n\nFaktöriyel toplamaya dağılmaz: $(2 + 3)! = 120$ ama $2! + 3! = 8$. Ayrıca $2 \\cdot 3! = 12$ ile $(2 \\cdot 3)! = 720$ farklıdır.`,
    },
    {
      k: 'input',
      text: `$n!$ sayısının sonunda tam $6$ sıfır vardır. $n$ en küçük kaçtır?`,
      answer: 25,
      hints: ['$24!$ ve $25!$ için $5$\'in kuvvetini hesapla.', '$24!$: $4$ sıfır. $25$ iki tane $5$ getirir.'],
      solution: `$24!$ içinde $5$'in kuvveti $4$'tür. $25!$: $5 + 1 = 6$. Arada $5$ sıfırlı faktöriyel yoktur. En küçük $n = 25$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1808',
      who: 'Christian Kramp',
      text: `Kramp, $1$'den $n$'ye kadar sayıların çarpımını kısaca $n!$ diye yazdı.\n\nÜnlem işareti iyi seçilmişti: faktöriyel şaşırtıcı hızla büyür. $20!$ on dokuz basamaklıdır.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `$52$ kartlık bir deste $52!$ farklı biçimde dizilebilir. Bu sayı $68$ basamaklıdır. İyi karıştırılmış bir destenin dizilişi büyük olasılıkla daha önce hiç görülmemiştir.\n\nŞifre ve sıralama sayılarında faktöriyel kullanılır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $n! = n \\cdot (n - 1)!$, $0! = 1$\n- $p$ asalının kuvveti: $\\lfloor n/p \\rfloor + \\lfloor n/p^2 \\rfloor + \\dots$\n- Sondaki sıfır = $5$'in kuvveti\n\nKarıştırma: $(a + b)!$ ile $a! + b!$ eşit değildir.`,
    },
  ],
  gens: [
    // simplify
    (r, lv) => {
      const n = r.int(5, 12);
      if (lv === 1) {
        const k = r.int(1, 2);
        const ans = k === 1 ? n : n * (n - 1);
        return numQ({
          text: `$\\frac{${n}!}{${n - k}!}$ kaçtır?`,
          ans,
          wrong: [k === 1 ? n - 1 : n + (n - 1), n * k === ans ? n + 1 : n * k, factTable(k), k === 1 ? n * (n - 1) : n],
          sol: [`$${n}! = ${k === 1 ? `${n}` : `${n} \\cdot ${n - 1}`} \\cdot ${n - k}!$`, `Sadeleşince: $${ans}$`],
        });
      }
      if (lv === 2) {
        const t = r.bool();
        const ans = t ? n + 1 : n * n;
        return numQ({
          text: t ? `$\\frac{${n}! + ${n - 1}!}{${n - 1}!}$ kaçtır?` : `$\\frac{${n + 1}! - ${n}!}{${n - 1}!}$ kaçtır?`,
          ans,
          wrong: t ? [n, 2 * n, n * (n - 1) + 1, n + 2] : [n * (n + 1), n, n * (n - 1), n + 1],
          sol: t ? [`$${n}! = ${n} \\cdot ${n - 1}!$`, `Pay: $${n - 1}! \\cdot (${n} + 1)$`, `Sadeleşince: $${n + 1}$`] : [`$${n + 1}! = ${n + 1} \\cdot ${n} \\cdot ${n - 1}!$ ve $${n}! = ${n} \\cdot ${n - 1}!$`, `Pay: $${n - 1}! \\cdot ${n} \\cdot (${n + 1} - 1)$`, `Sadeleşince: $${n} \\cdot ${n} = ${n * n}$`],
        });
      }
      const m = r.int(4, 11);
      const V = m * (m + 1);
      return numQ({
        text: `$\\frac{(n + 1)!}{(n - 1)!} = ${V}$ ise $n$ kaçtır?`,
        ans: m,
        wrong: [m + 1, m - 1, V / 2, m + 2],
        sol: [`$(n + 1)! = (n + 1) \\cdot n \\cdot (n - 1)!$`, `Sadeleşince: $(n + 1) \\cdot n = ${V}$`, `Ardışık iki sayının çarpımı: $${m + 1} \\cdot ${m} = ${V}$`, `$n = ${m}$`],
      });
    },
    // the power of a prime in n!
    (r, lv) => {
      if (lv < 3) {
        const p = lv === 1 ? 2 : r.pick([3, 5, 7]);
        const n = lv === 1 ? r.int(9, 20) : r.int(20, 60);
        const e = vp(n, p);
        return numQ({
          text: `$${n}!$ sayısı asal çarpanlarına ayrıldığında $${p}$${ek(p, 'in')} üssü kaçtır?`,
          ans: e,
          wrong: [Math.floor(n / p), Math.floor(n / p) + 1, e + 1, e - 1],
          sol: [`$${p}$${ek(p, 'in')} katlarını, sonra $${p}^2$, $${p}^3$ ... katlarını say.`, `$${vpLine(n, p)} = ${e}$`],
        });
      }
      const [k, kt, calc] = r.pick([
        [6, '2 \\cdot 3', (n: number) => Math.min(vp(n, 2), vp(n, 3))],
        [12, '2^2 \\cdot 3', (n: number) => Math.min(Math.floor(vp(n, 2) / 2), vp(n, 3))],
        [15, '3 \\cdot 5', (n: number) => Math.min(vp(n, 3), vp(n, 5))],
        [18, '2 \\cdot 3^2', (n: number) => Math.min(vp(n, 2), Math.floor(vp(n, 3) / 2))],
      ] as [number, string, (n: number) => number][]);
      const n = r.int(12, 40);
      const ans = calc(n);
      return numQ({
        text: `$${n}!$ sayısı $${k}^m$ ile tam bölünebiliyor. $m$ en çok kaçtır?`,
        ans,
        wrong: [vp(n, 2), vp(n, 3), Math.floor(n / k), ans + 1],
        sol: [`$${k} = ${kt}$`, `$${n}!$ içinde: $2$'nin kuvveti $${vp(n, 2)}$, $3$'ün kuvveti $${vp(n, 3)}$, $5$'in kuvveti $${vp(n, 5)}$`, `Her $${k}$ için gereken çarpanlara böl, en küçüğünü al.`, `$m = ${ans}$`],
      });
    },
    // trailing zeros
    (r, lv) => {
      if (lv < 3) {
        const n = lv === 1 ? r.int(10, 40) : r.int(50, 140);
        const z = vp(n, 5);
        return numQ({
          text: `$${n}!$ sayısının sonunda kaç tane sıfır vardır?`,
          ans: z,
          wrong: [Math.floor(n / 5), Math.floor(n / 10), vp(n, 2), z + 1, Math.floor(n / 5) + Math.floor(n / 10)],
          sol: [`Sıfır sayısı = $${n}!$ içindeki $5$'in kuvveti.`, `$${vpLine(n, 5)} = ${z}$`],
        });
      }
      let a: number;
      let b: number;
      do {
        a = r.int(10, 40);
        b = a + r.int(5, 30);
      } while (vp(a, 5) === vp(b, 5));
      const sumQ = r.bool();
      const ans = sumQ ? vp(a, 5) : vp(a, 5) + vp(b, 5);
      return numQ({
        text: sumQ ? `$${a}! + ${b}!$ toplamının sonunda kaç tane sıfır vardır?` : `$${a}! \\cdot ${b}!$ çarpımının sonunda kaç tane sıfır vardır?`,
        ans,
        wrong: sumQ ? [vp(a, 5) + vp(b, 5), vp(b, 5), vp(a, 5) + 1, Math.floor(a / 5)] : [vp(b, 5), vp(a, 5), vp(a + b, 5), ans + 1],
        sol: [`$${a}!$: $${vp(a, 5)}$ sıfır. $${b}!$: $${vp(b, 5)}$ sıfır.`, sumQ ? `Toplamda $${a}!$ ortak çarpan olarak çıkar: $${a}! \\cdot (1 + \\dots)$. Parantez $1$ ile biter.` : `Çarpımda $5$ kuvvetleri toplanır.`, sumQ ? `Sıfır sayısı küçük olanınki kadar: $${ans}$` : `$${vp(a, 5)} + ${vp(b, 5)} = ${ans}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Rasyonel sayılar ve sıralama
type F = [number, number];
const fs = (n: number, d: number): F => {
  const f = simp(n, d);
  return [f.n, f.d];
};
const fAdd = (a: F, b: F): F => fs(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const fSub = (a: F, b: F): F => fs(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const fMul = (a: F, b: F): F => fs(a[0] * b[0], a[1] * b[1]);
const fDiv = (a: F, b: F): F => fs(a[0] * b[1], a[1] * b[0]);
const fTex = (a: F): string => fr(a[0], a[1]);
const fVal = (a: F): number => a[0] / a[1];

const rasyonel: Lesson = {
  id: 'tyt-rasyonel',
  goal: 'Rasyonel sayılarla dört işlem yapabilir, merdiven kesirleri sadeleştirebilir ve kesirleri en kısa yoldan sıralayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Hangisi büyük: $\\frac{13}{17}$ mi, $\\frac{15}{19}$ mu? Ondalığa çevirmek uzun sürer.\n\nİkisinin de $1$'e tamamlanması için $\\frac{4}{17}$ ve $\\frac{4}{19}$ eksik. $\\frac{4}{19}$ daha küçük bir eksik: $\\frac{15}{19}$, $1$'e daha yakın, yani daha büyük. Bu derste böyle kısa yolları öğreneceksin.`,
      viz: { t: 'numline', min: 0.7, max: 1, step: 0.05, labelEvery: 2, marks: [{ x: 13 / 17, label: '13/17', tone: 'info' }, { x: 15 / 19, label: '15/19', tone: 'ok' }, { x: 1, label: '1' }] },
    },
    {
      k: 'explain',
      text: `Kesirleri toplamak için paydaları eşitle. Neden? $\\frac{1}{2}$ ile $\\frac{1}{3}$ farklı büyüklükte parçalardır. İkisini de altıda birlere çevirince sayılabilir olur:\n\n$$\\frac{1}{2} + \\frac{1}{3} = \\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}$$`,
      viz: { t: 'frac', items: [{ n: 3, d: 6, label: '1/2 = 3/6', tone: 'info' }, { n: 2, d: 6, label: '1/3 = 2/6', tone: 'ok' }, { n: 5, d: 6, label: '5/6', tone: 'acc' }] },
      rule: 'Toplama ve çıkarmada paydaları eşitle, payları topla: $\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + cb}{bd}$',
    },
    {
      k: 'explain',
      text: `Çarpmada pay ile pay, payda ile payda çarpılır: $\\frac{2}{3}$ kesrinin yarısı $\\frac{2}{3} \\cdot \\frac{1}{2} = \\frac{2}{6}$.\n\nBölmede "içinde kaç tane var?" diye sor. $\\frac{1}{4}$'te kaç tane $\\frac{1}{8}$ var? İki. Yani $\\frac{1}{4} \\div \\frac{1}{8} = \\frac{1}{4} \\cdot 8 = 2$. Bölmek, ters kesirle çarpmaktır.`,
      viz: { t: 'frac', items: [{ n: 1, d: 4, label: '1/4', tone: 'info' }, { n: 2, d: 8, label: '2 tane 1/8', tone: 'ok' }] },
      rule: '$\\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{ac}{bd}$ ve $\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}$',
    },
    {
      k: 'quiz',
      text: `$\\frac{3}{4} \\div \\frac{9}{8}$ işleminin sonucu kaçtır?`,
      options: ['$\\frac{27}{32}$', '$\\frac{3}{2}$', '$\\frac{2}{3}$', '$\\frac{1}{3}$', '$\\frac{12}{17}$'],
      answer: 2,
      why: `İkinci kesri ters çevir ve çarp: $\\frac{3}{4} \\cdot \\frac{8}{9} = \\frac{24}{36} = \\frac{2}{3}$. $\\frac{27}{32}$ ters çevirmeden çarpmaktır; $\\frac{3}{2}$ yanlış kesri ters çevirmektir.`,
    },
    {
      k: 'explain',
      text: `İç içe yazılmış kesre **merdiven kesir** denir. En alttan başla ve yukarı çık. Her basamakta tek bir işlem yap:\n\n$$1 + \\frac{1}{1 + \\frac{1}{2}} = 1 + \\frac{1}{\\frac{3}{2}} = 1 + \\frac{2}{3} = \\frac{5}{3}$$\n\n$\\frac{1}{\\frac{3}{2}} = \\frac{2}{3}$: $1$'i bir kesre bölmek, kesri ters çevirir.`,
      rule: 'Merdiven kesirde en alttaki işlemden başla; $\\frac{1}{a/b} = \\frac{b}{a}$.',
    },
    {
      k: 'explain',
      text: `Sıralamada üç yol var:\n\n- Paydalar eşitse payı büyük olan büyüktür.\n- Paylar eşitse paydası **küçük** olan büyüktür: parça daha iridir.\n- $\\frac{n}{n + 1}$ gibi kesirlerde $1$'e kalan uzaklığa bak; uzaklığı küçük olan büyüktür.\n\nSürgüyle $n$'yi artır: $\\frac{n}{n + 1}$ hep $1$'e yaklaşır.`,
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 1, max: 9, value: 3 },
        view: (n) => ({ t: 'frac', items: [{ n, d: n + 1, label: `${n}/${n + 1}`, tone: 'info' }] }),
        caption: (n) => `$1 - \\frac{${n}}{${n + 1}} = \\frac{1}{${n + 1}}$: eksik parça küçülüyor.`,
      },
      rule: 'Payları eşit pozitif kesirlerde paydası küçük olan büyüktür. $1$\'e uzaklığı küçük olan kesir büyüktür.',
    },
    {
      k: 'quiz',
      text: `$a = \\frac{7}{8}$, $b = \\frac{9}{10}$, $c = \\frac{11}{12}$ için doğru sıralama hangisidir?`,
      options: ['$c < b < a$', '$a < c < b$', '$b < a < c$', '$a < b < c$', '$a = b = c$'],
      answer: 3,
      why: `$1$'e uzaklıklar: $\\frac{1}{8} > \\frac{1}{10} > \\frac{1}{12}$. Uzaklığı en küçük olan $c$ en büyüktür: $a < b < c$.`,
    },
    {
      k: 'example',
      text: `$2 - \\frac{1}{1 - \\frac{1}{3}}$ işleminin sonucu kaçtır?`,
      lines: ['En alttan başla: $1 - \\frac{1}{3} = \\frac{2}{3}$', '$\\frac{1}{\\frac{2}{3}} = \\frac{3}{2}$ (ters çevir)', '$2 - \\frac{3}{2} = \\frac{4}{2} - \\frac{3}{2}$', 'Sonuç: $\\frac{1}{2}$'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `$\\frac{1}{2} + \\frac{1}{3} \\neq \\frac{2}{5}$. Paylar ve paydalar ayrı ayrı toplanmaz.\n\nNegatiflerde sıra tersine döner: $\\frac{7}{8} < \\frac{9}{10}$ ama $-\\frac{7}{8} > -\\frac{9}{10}$. Sıfıra yakın olan negatif sayı büyüktür.`,
    },
    {
      k: 'input',
      text: `$\\left(1 - \\frac{1}{2}\\right)\\left(1 - \\frac{1}{3}\\right)\\left(1 - \\frac{1}{4}\\right) \\cdots \\left(1 - \\frac{1}{10}\\right)$ çarpımı kaçtır?`,
      answer: '1/10',
      lowest: true,
      hints: ['Her parantezi tek kesir yap: $1 - \\frac{1}{2} = \\frac{1}{2}$, $1 - \\frac{1}{3} = \\frac{2}{3}$ ...', '$\\frac{1}{2} \\cdot \\frac{2}{3} \\cdot \\frac{3}{4} \\cdots \\frac{9}{10}$: her pay, bir önceki paydayla sadeleşir.'],
      solution: `$\\frac{1}{2} \\cdot \\frac{2}{3} \\cdot \\frac{3}{4} \\cdots \\frac{9}{10}$ çarpımında ortadaki sayıların hepsi sadeleşir. Geriye $\\frac{1}{10}$ kalır.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 1650 dolayı',
      who: 'Kâtip Ahmes',
      text: `Mısırlı kâtip Ahmes, 84 problem içeren Rhind papirüsünü yazdı: ekmek paylaştırma, tarla alanı, ambar hacmi.\n\nMısırlılar kesirleri payı $1$ olan kesirlerin toplamı olarak yazardı: $\\frac{3}{4} = \\frac{1}{2} + \\frac{1}{4}$.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Müzikte nota süreleri kesirdir: bir dörtlük nota, bir birlik notanın dörtte biridir: $\\frac{1}{4}$. Bir ölçüdeki sürelerin toplamı ölçü sayısına eşit olmalıdır.\n\nİki indirim karşılaştırırken de kesir sıralarsın: "3 al 2 öde" ile "yüzde 30 indirim" hangisi iyi? $\\frac{1}{3} > \\frac{3}{10}$.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Toplama: paydaları eşitle. Bölme: ters kesirle çarp.\n- Merdiven kesir: en alttan başla.\n- Sıralama: payda eşitle, pay eşitle ya da $1$'e uzaklığa bak.\n\nKarıştırma: paylar eşitken paydası küçük olan kesir büyüktür.`,
    },
  ],
  gens: [
    // operations with fractions
    (r, lv) => {
      if (lv === 1) {
        const b = r.int(2, 9);
        let d = r.int(2, 9);
        if (d === b) d += 1;
        let a = r.int(1, b + 2);
        let c = r.int(1, d + 2);
        if (a % b === 0) a += 1;
        if (c % d === 0) c += 1;
        const minus = r.bool() && a * d > c * b;
        const ans = minus ? fSub([a, b], [c, d]) : fAdd([a, b], [c, d]);
        return fracQ({
          text: `$\\frac{${a}}{${b}} ${minus ? '-' : '+'} \\frac{${c}}{${d}}$ işleminin sonucu kaçtır?`,
          ans,
          wrong: [[minus ? a - c : a + c, b + d], [minus ? a - c : a + c, b * d], [minus ? a * d - c * b : a * d + c * b, b + d]].filter(([n]) => n > 0) as [number, number][],
          sol: [`Paydaları eşitle: payda $${b * d}$`, `$\\frac{${a * d}}{${b * d}} ${minus ? '-' : '+'} \\frac{${c * b}}{${b * d}} = \\frac{${minus ? a * d - c * b : a * d + c * b}}{${b * d}}$`, `Sadeleştir: $${fTex(ans)}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(1, 9);
        const b = r.int(2, 9);
        const c = r.int(1, 9);
        const d = r.int(2, 9);
        const e = r.int(1, 3);
        const q = fDiv([a, b], [c, d]);
        const ans = fAdd(q, [e, 1]);
        return fracQ({
          text: `$\\frac{${a}}{${b}} \\div \\frac{${c}}{${d}} + ${e}$ işleminin sonucu kaçtır?`,
          ans,
          wrong: [fAdd(fMul([a, b], [c, d]), [e, 1]), fAdd(fMul([b, a], [c, d]), [e, 1]), fDiv([a, b], fAdd([c, d], [e, 1])), q],
          sol: [`Önce bölme: ters çevir ve çarp, $\\frac{${a}}{${b}} \\cdot \\frac{${d}}{${c}} = ${fTex(q)}$`, `Sonra topla: $${fTex(q)} + ${e} = ${fTex(ans)}$`],
        });
      }
      const n = r.int(5, 15);
      if (r.bool())
        return frac01Q({
          text: `$\\left(1 - \\frac{1}{2}\\right)\\left(1 - \\frac{1}{3}\\right) \\cdots \\left(1 - \\frac{1}{${n}}\\right)$ çarpımı kaçtır?`,
          ans: [1, n],
          wrong: [
            [1, n - 1],
            [n - 1, n],
            [1, n + 1],
            [2, n],
            [1, 2 * n],
          ],
          sol: [`Her parantez: $1 - \\frac{1}{k} = \\frac{k - 1}{k}$`, `$\\frac{1}{2} \\cdot \\frac{2}{3} \\cdot \\frac{3}{4} \\cdots \\frac{${n - 1}}{${n}}$`, `Her pay bir önceki paydayla sadeleşir: $\\frac{1}{${n}}$`],
        });
      const m = r.int(2, 5);
      return fracQ({
        text: `$\\left(1 + \\frac{1}{${m}}\\right)\\left(1 + \\frac{1}{${m + 1}}\\right) \\cdots \\left(1 + \\frac{1}{${n + m}}\\right)$ çarpımı kaçtır?`,
        ans: [n + m + 1, m],
        wrong: [
          [n + m, m],
          [n + m + 1, m + 1],
          [n + m + 1, 1],
          [n + 1, m],
        ],
        sol: [`Her parantez: $1 + \\frac{1}{k} = \\frac{k + 1}{k}$`, `$\\frac{${m + 1}}{${m}} \\cdot \\frac{${m + 2}}{${m + 1}} \\cdots \\frac{${n + m + 1}}{${n + m}}$`, `Ortadakiler sadeleşir; ilk payda ve son pay kalır: $${fr(n + m + 1, m)}$`],
      });
    },
    // continued fractions
    (r, lv) => {
      const a = r.int(1, 3);
      const b = r.int(1, 4);
      const c = r.int(2, 5);
      if (lv === 1) {
        const inner: F = fAdd([b, 1], [1, c]);
        const ans = fAdd([a, 1], fDiv([1, 1], inner));
        return fracQ({
          text: `$${a} + \\frac{1}{${b} + \\frac{1}{${c}}}$ işleminin sonucu kaçtır?`,
          ans,
          wrong: [fAdd([a, 1], inner), fAdd([a, 1], [1, b + c]), fDiv([a + 1, 1], inner), fAdd([a, 1], [c, b])],
          sol: [`En alttan: $${b} + \\frac{1}{${c}} = ${fTex(inner)}$`, `$\\frac{1}{${fTex(inner)}} = ${fTex(fDiv([1, 1], inner))}$`, `$${a} + ${fTex(fDiv([1, 1], inner))} = ${fTex(ans)}$`],
        });
      }
      if (lv === 2) {
        const inner: F = fSub([b + 1, 1], [1, c]);
        const ans = fSub([a + 1, 1], fDiv([1, 1], inner));
        return fracQ({
          text: `$${a + 1} - \\frac{1}{${b + 1} - \\frac{1}{${c}}}$ işleminin sonucu kaçtır?`,
          ans,
          wrong: [fSub([a + 1, 1], inner), fAdd([a + 1, 1], fDiv([1, 1], inner)), fSub([a + 1, 1], [c, b + 1]), fDiv([a, 1], inner)].filter((f) => f[0] > 0),
          sol: [`En alttan: $${b + 1} - \\frac{1}{${c}} = ${fTex(inner)}$`, `$\\frac{1}{${fTex(inner)}} = ${fTex(fDiv([1, 1], inner))}$`, `$${a + 1} - ${fTex(fDiv([1, 1], inner))} = ${fTex(ans)}$`],
        });
      }
      const d = r.int(2, 4);
      const l1: F = fAdd([1, 1], [1, d]);
      const l2: F = fAdd([1, 1], fDiv([1, 1], l1));
      const ans = fAdd([1, 1], fDiv([1, 1], l2));
      return fracQ({
        text: `$1 + \\cfrac{1}{1 + \\cfrac{1}{1 + \\cfrac{1}{${d}}}}$ işleminin sonucu kaçtır?`,
        ans,
        wrong: [l2, fAdd([1, 1], l2), fAdd([1, 1], fDiv([1, 1], l1)), [ans[1], ans[0]], fAdd([1, 1], [d, d + 1])],
        sol: [`En alttan: $1 + \\frac{1}{${d}} = ${fTex(l1)}$`, `Bir üst: $1 + \\frac{1}{${fTex(l1)}} = 1 + ${fTex(fDiv([1, 1], l1))} = ${fTex(l2)}$`, `En üst: $1 + \\frac{1}{${fTex(l2)}} = 1 + ${fTex(fDiv([1, 1], l2))} = ${fTex(ans)}$`],
      });
    },
    // ordering
    (r, lv) => {
      const names = ['a', 'b', 'c'];
      let vals: F[];
      let method: string;
      if (lv === 1) {
        if (r.bool()) {
          const d = r.int(7, 15);
          const ns = r.shuffle(range(1, d - 1)).slice(0, 3);
          vals = ns.map((n) => [n, d] as F);
          method = 'Paydalar eşit: payı büyük olan büyüktür.';
        } else {
          const n = r.int(2, 7);
          const ds = r.shuffle(range(n + 1, n + 12)).slice(0, 3);
          vals = ds.map((d) => [n, d] as F);
          method = 'Paylar eşit: paydası küçük olan büyüktür.';
        }
      } else {
        const k = r.int(1, 3);
        const ns = r.shuffle(range(3, 20).filter((n) => gcd(n, k) === 1)).slice(0, 3);
        const kind = lv === 2 ? 'pos' : r.pick(['neg', 'big']);
        vals = ns.map((n) => (kind === 'big' ? ([n + k, n] as F) : kind === 'neg' ? ([-n, n + k] as F) : ([n, n + k] as F)));
        method = kind === 'pos' ? `Her kesrin $1$'e uzaklığı $${k}$ bölü paydadır. Paydası büyük olanın uzaklığı küçük, kendisi büyüktür.` : kind === 'big' ? `Her kesir $1$'den, $${k}$ bölü payda kadar büyüktür. Paydası küçük olan daha büyüktür.` : 'Negatiflerde sıra tersine döner: sıfıra yakın olan büyüktür.';
      }
      const raw = (f: F) => `${f[0] < 0 ? '-' : ''}\\frac{${Math.abs(f[0])}}{${f[1]}}`;
      const order = [0, 1, 2].sort((i, j) => fVal(vals[i]) - fVal(vals[j]));
      const ordText = (o: number[]) => `$${o.map((i) => names[i]).join(' < ')}$`;
      const perms = [
        [0, 1, 2],
        [0, 2, 1],
        [1, 0, 2],
        [1, 2, 0],
        [2, 0, 1],
        [2, 1, 0],
      ];
      const right = ordText(order);
      return mcq({
        text: `$a = ${raw(vals[0])}$, $b = ${raw(vals[1])}$, $c = ${raw(vals[2])}$ için doğru sıralama hangisidir?`,
        right,
        wrong: uniq(right, r.shuffle(perms.map(ordText))),
        sol: [method, ...[0, 1, 2].map((i) => `$${names[i]} = ${raw(vals[i])} \\approx ${tex(Math.round(fVal(vals[i]) * 1000) / 1000)}$`), `Sıralama: ${right}`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Ondalık ve devirli ondalık sayılar
/** 0,A(B) style number: integer part, non-repeating digits, repeating digits */
const devTex = (I: number, A: string, B: string): string => `${I}{,}${A}\\overline{${B}}`;
const devFrac = (I: number, A: string, B: string): F => {
  const all = Number(`${I}${A}${B}`);
  const head = Number(`${I}${A}`);
  const den = Number('9'.repeat(B.length) + '0'.repeat(A.length));
  return fs(all - head, den);
};
const randDigits = (r: Rng, k: number): string => {
  for (;;) {
    const s = range(1, k)
      .map(() => r.int(0, 9))
      .join('');
    if (k === 2 && s[0] === s[1]) continue;
    if (/^9+$/.test(s) || /^0+$/.test(s)) continue;
    return s;
  }
};

const devirli: Lesson = {
  id: 'tyt-devirli',
  goal: 'Bir kesrin ondalık açılımının sonlu mu devirli mi olduğunu söyleyebilir, devirli ondalık sayıyı nedenini bilerek kesre çevirebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$1 \\div 4 = 0{,}25$ biter. $1 \\div 3 = 0{,}333\\dots$ hiç bitmez. Neden bazı bölmeler biter, bazıları sonsuza kadar sürer?\n\nBir de şu soru: $0{,}999\\dots$ sayısı $1$'den küçük müdür? Bu dersin sonunda yanıtı kanıtıyla bileceksin.`,
      viz: { t: 'numline', min: 0, max: 1, step: 0.1, labelEvery: 5, marks: [{ x: 0.25, label: '0,25', tone: 'ok' }, { x: 1 / 3, label: '0,333…', tone: 'warn' }] },
    },
    {
      k: 'explain',
      text: `$\\frac{3}{8}$: paydayı $10$'un bir kuvvetine genişletebilirsen ondalık biter. $8 = 2^3$, $2^3 \\cdot 5^3 = 1000$. Yani $\\frac{3}{8} = \\frac{375}{1000} = 0{,}375$.\n\n$10 = 2 \\cdot 5$ olduğu için bu ancak sade kesrin paydasında yalnız $2$ ve $5$ çarpanı varsa olur. Buna **sonlu ondalık açılım** denir.`,
      rule: 'Sade kesrin paydasında $2$ ve $5$\'ten başka asal çarpan yoksa ondalık açılım sonludur.',
    },
    {
      k: 'explain',
      text: `$1 \\div 7$ bölmesinde kalanlar hep $7$'den küçüktür: en fazla $6$ farklı kalan olur. Bir kalan tekrar edince basamaklar da baştan tekrar eder.\n\nTekrar eden basamaklara **devir** denir, üstüne çizgi çekilir: $\\frac{1}{7} = 0{,}\\overline{142857}$. Böyle sayılara **devirli ondalık** denir.`,
      viz: { t: 'table', head: ['Kalan', '$1$', '$3$', '$2$', '$6$', '$4$', '$5$', '$1$'], rows: [['Basamak', '1', '4', '2', '8', '5', '7', '…']] },
      rule: 'Paydada $2$ ve $5$ dışında asal çarpan varsa kalanlar tekrar eder; açılım devirlidir: $\\frac{1}{3} = 0{,}\\overline{3}$',
    },
    {
      k: 'quiz',
      text: `Aşağıdaki kesirlerden hangisinin ondalık açılımı **sonludur**?`,
      options: ['$\\frac{1}{6}$', '$\\frac{2}{15}$', '$\\frac{5}{12}$', '$\\frac{7}{30}$', '$\\frac{3}{40}$'],
      answer: 4,
      why: `$40 = 2^3 \\cdot 5$: yalnız $2$ ve $5$ var, $\\frac{3}{40} = 0{,}075$. Diğer paydalarda $3$ çarpanı vardır ve sadeleşmez.`,
    },
    {
      k: 'explain',
      text: `$x = 0{,}\\overline{4}$ olsun. $10$ ile çarp: $10x = 4{,}\\overline{4}$. Virgülden sonraki kısımlar aynıdır.\n\nÇıkarınca sonsuz kuyruk tamamen silinir:\n\n$$10x - x = 4 \\Rightarrow 9x = 4 \\Rightarrow x = \\frac{4}{9}$$`,
      rule: 'Devirli sayıyı kesre çevirmek için $10$\'un uygun kuvvetiyle çarp ve çıkar: $10x - x$ devreden kuyruğu siler.',
    },
    {
      k: 'explain',
      text: `$x = 0{,}1\\overline{6}$ için: $100x = 16{,}\\overline{6}$ ve $10x = 1{,}\\overline{6}$. Çıkar: $90x = 16 - 1 = 15$, $x = \\frac{15}{90} = \\frac{1}{6}$.\n\nGenel kural buradan çıkar: pay, sayının tamamı eksi devretmeyen kısım. Paydada her devreden basamak için $9$, devretmeyen her ondalık basamak için $0$.`,
      viz: { t: 'formula', tex: '0{,}1\\overline{6} = \\frac{16 - 1}{90}', note: 'devreden 1 basamak: 9; devretmeyen 1 basamak: 0' },
      rule: '$a{,}b\\overline{c} = \\frac{abc - ab}{90}$: payda devreden basamak kadar $9$, devretmeyen ondalık basamak kadar $0$.',
    },
    {
      k: 'quiz',
      text: `$0{,}\\overline{27}$ sayısının sade kesir biçimi hangisidir?`,
      options: ['$\\frac{27}{100}$', '$\\frac{3}{11}$', '$\\frac{27}{90}$', '$\\frac{3}{10}$', '$\\frac{1}{4}$'],
      answer: 1,
      why: `İki basamak devrediyor: $100x - x = 27$, $x = \\frac{27}{99} = \\frac{3}{11}$. $\\frac{27}{100}$ sonlu $0{,}27$ sayısıdır; devri unutmaktır.`,
    },
    {
      k: 'example',
      text: `$2{,}1\\overline{3}$ sayısını kesre çevir.`,
      lines: ['Sayının tamamı (virgülsüz): $213$', 'Devretmeyen kısım: $21$', 'Payda: $1$ devreden basamak için $9$, $1$ devretmeyen ondalık için $0$: $90$', '$\\frac{213 - 21}{90} = \\frac{192}{90}$', 'Sadeleştir: $\\frac{32}{15}$. Denetim: $32 \\div 15 = 2{,}1333\\dots$'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `$x = 0{,}\\overline{9}$ olsun. $10x - x = 9{,}\\overline{9} - 0{,}\\overline{9} = 9$, yani $x = 1$.\n\n$0{,}\\overline{9}$, $1$'den küçük değildir; $1$'in başka bir yazılışıdır. Aralarında bir fark olsaydı, o fark her pozitif sayıdan küçük olurdu. Böyle bir pozitif sayı yoktur.`,
      rule: '$0{,}\\overline{9} = 1$. Devri $9$ olan sayı, bir üst basamağa yuvarlanmış sayıya eşittir: $2{,}4\\overline{9} = 2{,}5$',
    },
    {
      k: 'input',
      text: `$0{,}2\\overline{3}$ sayısını sade kesir olarak yaz.`,
      answer: '7/30',
      lowest: true,
      hints: ['Pay: sayının tamamı eksi devretmeyen kısım, $23 - 2$.', 'Payda: bir $9$ ve bir $0$, yani $90$. Sonra sadeleştir.'],
      solution: `$\\frac{23 - 2}{90} = \\frac{21}{90} = \\frac{7}{30}$`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1424 – 1427',
      who: 'Gıyâseddin Cemşîd el-Kâşî',
      text: `Kâşî, Semerkant'ta Uluğ Bey'in rasathanesinde çalıştı. $\\pi$ sayısını $16$ ondalık basamağa kadar doğru hesapladı.\n\n"Hesabın Anahtarı" adlı kitabında ondalık kesirlerle işlem yapmayı düzenli biçimde anlattı.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Hesap makinesi $\\frac{1}{3}$ kesrini $0{,}3333333$ diye gösterir ve bir yerde keser. Bu yüzden $\\frac{1}{3} \\cdot 3$ bazen $0{,}9999999$ çıkar.\n\nBankalar ve muhasebe programları bu kayıptan kaçınmak için tutarları kuruş cinsinden tam sayı olarak saklar.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Sade kesrin paydası yalnız $2$ ve $5$ içeriyorsa açılım sonlu, değilse devirlidir.\n- Kesre çevirme: pay, tamamı eksi devretmeyen kısım; paydada devreden basamak kadar $9$, devretmeyen kadar $0$.\n- $0{,}\\overline{9} = 1$\n\nKarıştırma: $0{,}\\overline{27} = \\frac{27}{99}$, $0{,}27 = \\frac{27}{100}$.`,
    },
  ],
  gens: [
    // repeating decimal to a fraction
    (r, lv) => {
      const I = lv === 3 && r.bool() ? r.int(1, 4) : 0;
      const A = lv === 1 ? '' : randDigits(r, 1);
      let B = randDigits(r, lv === 1 ? r.int(1, 2) : lv === 2 ? 1 : r.int(1, 2));
      // 0,6(16) would be written 0,(61): the last repeating digit must differ from the last fixed digit
      for (let i = 0; i < 20 && A && B[B.length - 1] === A; i++) B = randDigits(r, B.length);
      const ans = devFrac(I, A, B);
      const all = Number(`${I}${A}${B}`);
      const head = Number(`${I}${A}`);
      const den = Number('9'.repeat(B.length) + '0'.repeat(A.length));
      const wrong: F[] = [
        [all, den],
        [all - head, Number('9'.repeat(B.length + A.length))],
        [all - head, 10 ** (A.length + B.length)],
        [Number(`${A}${B}`), den],
        [all - Number(B), den],
      ];
      const sol = [`Sayının tamamı: $${all}$, devretmeyen kısım: $${head}$`, `Payda: ${B.length} tane $9$${A.length ? `, ${A.length} tane $0$` : ''}: $${den}$`, `$\\frac{${all} - ${head}}{${den}} = \\frac{${all - head}}{${den}}$`, `Sadeleştir: $${fTex(ans)}$`];
      const text = `$${devTex(I, A, B)}$ sayısının sade kesir biçimi hangisidir?`;
      if (fVal(ans) < 1) return frac01Q({ text, ans, wrong, sol });
      return fracQ({ text, ans, wrong, sol });
    },
    // terminating or repeating
    (r, lv) => {
      const good = (d: number) => primeFactors(d).every((p) => p === 2 || p === 5);
      const tDen = [2, 4, 5, 8, 10, 16, 20, 25, 40, 50, 80];
      const bDen = [3, 6, 7, 9, 11, 12, 14, 15, 18, 21, 22, 24, 30, 35, 36, 45];
      let right: F;
      if (lv === 3) {
        const d = r.pick([2, 4, 5, 8, 10, 20]);
        const k = r.pick([3, 7, 9, 11]);
        let n = r.int(1, 9);
        while (gcd(n, d) !== 1) n += 1;
        right = [n * k, d * k];
      } else {
        const d = r.pick(tDen);
        let n = r.int(1, d + 5);
        while (gcd(n, d) !== 1) n += 1;
        right = [n, d];
      }
      const wrongs: F[] = [];
      for (let i = 0; i < 200 && wrongs.length < 4; i++) {
        const d = r.pick(bDen);
        const n = r.int(1, d + 5);
        const s = simp(n, d);
        if (good(s.d)) continue;
        if (wrongs.some((w) => w[0] * d === w[1] * n)) continue;
        wrongs.push([n, d]);
      }
      const raw = (f: F) => `$\\frac{${f[0]}}{${f[1]}}$`;
      const rs = simp(right[0], right[1]);
      return mcq({
        text: `Aşağıdaki kesirlerden hangisinin ondalık açılımı **sonludur**?`,
        right: raw(right),
        wrong: wrongs.map(raw),
        sol: ['Önce sadeleştir, sonra paydanın asal çarpanlarına bak.', `${raw(right)} $= ${fr(rs.n, rs.d)}$: payda $${rs.d} = ${factTex(rs.d)}$, yalnız $2$ ve $5$. Sonlu: $${tex(rs.n / rs.d)}$`, ...wrongs.map((w) => {
          const s = simp(w[0], w[1]);
          return `${raw(w)}: sade paydası $${s.d}$, içinde $${primeFactors(s.d).find((p) => p !== 2 && p !== 5)}$ var. Devirli.`;
        })],
      });
    },
    // operations and the n-th digit
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(1, 6);
        const b = r.int(1, 8 - a);
        return frac01Q({
          text: `$0{,}\\overline{${a}} + 0{,}\\overline{${b}}$ toplamı kaçtır?`,
          ans: [a + b, 9],
          wrong: [
            [a + b, 10],
            [a + b, 18],
            [a * b, 9],
            [a + b, 99],
          ],
          sol: [`$0{,}\\overline{${a}} = \\frac{${a}}{9}$ ve $0{,}\\overline{${b}} = \\frac{${b}}{9}$`, `Topla: $\\frac{${a + b}}{9}$${gcd(a + b, 9) > 1 ? ` $= ${fr(a + b, 9)}$` : ''}`],
        });
      }
      if (lv === 2) {
        const a = r.int(1, 8);
        const b = r.int(1, 8);
        return frac01Q({
          text: `$0{,}\\overline{${a}} \\cdot 0{,}\\overline{${b}}$ çarpımı kaçtır?`,
          ans: [a * b, 81],
          wrong: [
            [a * b, 9],
            [a * b, 100],
            [a * b, 99],
            [a + b, 81],
          ],
          sol: [`$0{,}\\overline{${a}} = \\frac{${a}}{9}$ ve $0{,}\\overline{${b}} = \\frac{${b}}{9}$`, `Çarp: $\\frac{${a * b}}{81}$${gcd(a * b, 81) > 1 ? ` $= ${fr(a * b, 81)}$` : ''}`],
        });
      }
      const [d, period] = r.pick([
        [7, 6],
        [13, 6],
      ] as [number, number][]);
      const p = r.int(1, d - 1);
      let digits = '';
      let rem = p;
      for (let i = 0; i < period; i++) {
        rem *= 10;
        digits += Math.floor(rem / d);
        rem %= d;
      }
      const k = r.int(20, 120);
      const pos = ((k - 1) % period) + 1;
      const ans = Number(digits[pos - 1]);
      const others = [...new Set(digits.split('').map(Number))].filter((x) => x !== ans);
      return numQ({
        text: `$\\frac{${p}}{${d}}$ sayısının ondalık açılımında virgülden sonraki ${k}. basamakta hangi rakam vardır?`,
        ans,
        wrong: [Number(digits[pos % period]), Number(digits[(pos + period - 2) % period]), ...others],
        sol: [`$\\frac{${p}}{${d}} = 0{,}\\overline{${digits}}$: devir ${period} basamaklı.`, `$${k} = ${period} \\cdot ${Math.floor((k - 1) / period)} + ${pos}$: devrin ${pos}. basamağı`, `Rakam: $${ans}$`],
      });
    },
  ],
};

export default [sayiKumeleri, tekCift, basamak, taban, bolme, bolunebilme, asalCarpan, ebobEkok, faktoriyel, rasyonel, devirli] satisfies Lesson[];
