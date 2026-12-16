// TYT · Kümeler
import type { Lesson, Question, Rng, TreeNode } from '../types';
import { mcq, numQ } from '../../core/q';
import { poly, sgn, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** an element of a set: a number or a set of numbers ([] is ∅) */
type Item = number | number[];
const itemTex = (x: Item): string => (typeof x === 'number' ? tex(x) : x.length ? `\\{${x.map(tex).join(', ')}\\}` : '∅');
const inSet = (x: Item, A: Item[]): boolean => A.some((y) => itemTex(y) === itemTex(x));
/** a list of items as a set in LaTeX */
const setTex = (A: Item[]): string => (A.length ? `\\{${A.map(itemTex).join(', ')}\\}` : '∅');
const range = (a: number, b: number): number[] => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const sorted = (xs: number[]): number[] => [...xs].sort((p, q) => p - q);
/** k different numbers from the list, in order */
const sample = (r: Rng, list: number[], k: number): number[] => sorted(r.shuffle(list).slice(0, k));

interface St {
  s: string;
  v: boolean;
  why: string;
}
/** one statement with the wanted truth value and four with the other one */
function pickStatements(r: Rng, pool: St[], wantTrue: boolean, text: string, head: string[]): Question {
  const hit = r.shuffle(pool.filter((x) => x.v === wantTrue));
  const miss = r.shuffle(pool.filter((x) => x.v !== wantTrue)).slice(0, 4);
  const right = hit[0];
  return mcq({
    text,
    right: `$${right.s}$`,
    wrong: miss.map((x) => `$${x.s}$`),
    sol: [...head, ...[right, ...miss].map((x) => `$${x.s}$: ${x.why}`)].slice(0, 8),
  });
}

// set expressions for Venn questions
type SE = 'A' | 'B' | 'C' | { c: SE } | { o: '∪' | '∩' | '-'; a: SE; b: SE };
const isAtomSE = (e: SE): e is 'A' | 'B' | 'C' => typeof e === 'string';
function seTex(e: SE): string {
  if (isAtomSE(e)) return e;
  if ('c' in e) return isAtomSE(e.c) ? `${e.c}'` : `(${seTex(e.c)})'`;
  const w = (x: SE) => (isAtomSE(x) || 'c' in x ? seTex(x) : `(${seTex(x)})`);
  return `${w(e.a)} ${e.o} ${w(e.b)}`;
}
/** is the region (keys like 'ab', 'out') inside the set? */
function seIn(e: SE, key: string): boolean {
  if (isAtomSE(e)) return key !== 'out' && key.includes(e.toLowerCase());
  if ('c' in e) return !seIn(e.c, key);
  const a = seIn(e.a, key);
  const b = seIn(e.b, key);
  return e.o === '∪' ? a || b : e.o === '∩' ? a && b : a && !b;
}
const KEYS2 = ['a', 'ab', 'b', 'out'];
const KEYS3 = ['a', 'b', 'c', 'ab', 'ac', 'bc', 'abc', 'out'];
const regionName = (k: string, three: boolean): string => {
  if (k === 'out') return 'dışarısı';
  if (k === 'abc') return 'üçünün ortağı';
  const up = k.toUpperCase().split('');
  if (up.length === 1) return `yalnız ${up[0]}`;
  return three ? `yalnız ${up[0]} ve ${up[1]}` : `${up[0]} ile ${up[1]} ortağı`;
};

// ---------------------------------------------------------------- Küme, eleman, gösterim
const kume: Lesson = {
  id: 'tyt-kume',
  goal: 'Bir kümeyi liste, ortak özellik ve Venn şemasıyla gösterebilir, eleman sayısını bulabilir, eşit ve denk kümeleri ayırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Sınıf listesi, alışveriş listesi, bir takımın oyuncuları: hepsi birer topluluktur.\n\n"Sınıfın uzun boylu öğrencileri" ise belirsizdir: kime uzun denir? Matematik, kimin içinde olduğu kesin olarak belli olan topluluklarla çalışır.`,
      viz: {
        t: 'table',
        head: ['Topluluk', 'Kim içinde?'],
        rows: [
          ['Haftanın günleri', { s: 'Kesin belli', tone: 'ok' }],
          ['Sınıf listesi', { s: 'Kesin belli', tone: 'ok' }],
          ['Uzun boylu öğrenciler', { s: 'Belirsiz', tone: 'err' }],
        ],
      },
    },
    {
      k: 'explain',
      text: `Elemanları kesin olarak belli olan topluluğa **küme** denir. Kümeler büyük harfle adlandırılır. Elemanlar süslü parantez içine, aralarına virgül konarak yazılır:\n\n$$A = \\{2, 4, 6\\}$$\n\nBu yazıma **liste yöntemi** denir. $2 ∈ A$ "$2$, $A$'nın elemanıdır" diye okunur. $5 ∉ A$: "$5$, $A$'nın elemanı değildir".`,
      viz: {
        t: 'numline',
        min: 0,
        max: 8,
        marks: [
          { x: 2, label: '2 ∈ A', tone: 'acc' },
          { x: 4, tone: 'acc' },
          { x: 6, tone: 'acc' },
          { x: 5, label: '5 ∉ A', tone: 'dim' },
        ],
      },
      rule: `$a ∈ A$: $a$, $A$'nın elemanıdır. $a ∉ A$: $a$, $A$'nın elemanı değildir.`,
    },
    {
      k: 'explain',
      text: `Bir kümenin eleman sayısı $s(A)$ ile gösterilir. $A = \\{2, 4, 6\\}$ ise $s(A) = 3$.\n\nListede elemanların sırası önemsizdir ve aynı eleman iki kez yazılmaz.\n\nEleman sayıları eşit kümelere **denk kümeler** denir: $s(A) = s(B)$ ise $A ≡ B$ yazılır.`,
      viz: {
        t: 'table',
        head: ['Küme', 'Eleman sayısı'],
        rows: [
          ['$\\{a, b, c\\}$', '$3$'],
          ['$\\{1, 2, 3\\}$', '$3$'],
          ['$\\{7\\}$', '$1$'],
        ],
      },
      rule: `$s(A)$: $A$'nın eleman sayısı. $s(A) = s(B)$ ise $A$ ile $B$ denktir: $A ≡ B$`,
    },
    {
      k: 'quiz',
      text: `$K = \\{3, 5, 7, 9\\}$ kümesi için hangisi **yanlıştır**?`,
      options: ['$5 ∈ K$', '$4 ∉ K$', '$s(K) = 4$', '$9 ∉ K$', '$3 ∈ K$'],
      answer: 3,
      why: `$9$, $K$'nın elemanıdır; doğrusu $9 ∈ K$. $K$'nın $4$ elemanı var ve $4$ bu elemanlardan biri değildir.`,
    },
    {
      k: 'explain',
      text: `Kümeyi elemanlarının ortak özelliğiyle de yazabilirsin. Bu yazıma **ortak özellik yöntemi** denir. $ℕ = \\{0, 1, 2, ...\\}$ doğal sayılar, $ℤ = \\{..., -1, 0, 1, ...\\}$ tam sayılar kümesidir.\n\n$$A = \\{x \\mid x ∈ ℕ, x < 4\\}$$\n\nDikey çizgi "öyle ki" diye okunur. Sürgüyle sınırı değiştir.`,
      viz: {
        t: 'dyn',
        param: { label: 'Sınır', min: 1, max: 8, value: 4 },
        view: (v) => ({ t: 'numline', min: 0, max: 9, marks: range(0, v - 1).map((x) => ({ x, tone: 'acc' as const })), ranges: [{ from: 0, to: v, openTo: true, tone: 'acc' }] }),
        caption: (v) => `$\\{${range(0, v - 1).join(', ')}\\}$: $0$ da bir doğal sayıdır. Bu yüzden eleman sayısı $${v}$ olur.`,
        play: true,
      },
      rule: `Ortak özellik yöntemi kümeyi bir koşulla yazar: $\\{x \\mid x ∈ ℕ, x < 4\\} = \\{0, 1, 2, 3\\}$`,
    },
    {
      k: 'explain',
      text: `Kümeyi kapalı bir eğriyle de gösterebilirsin. Elemanlar eğrinin içine yazılır. Buna **Venn şeması** denir.\n\nÜzerinde konuşulan bütün elemanları içeren kümeye **evrensel küme** denir ve $E$ ile gösterilir. Şemada dikdörtgen olarak çizilir.`,
      viz: {
        t: 'geo',
        pts: { P: [0, 0], Q: [8, 0], R: [8, 5], S: [0, 5], O: [3.2, 2.5] },
        polys: ['PQRS'],
        circles: [{ c: 'O', r: 1.9, fill: 'info' }],
        texts: [
          { at: [2.6, 3.1], s: '1' },
          { at: [3.8, 3.1], s: '3' },
          { at: [3.2, 1.8], s: '5' },
          { at: [6.4, 3.6], s: '2' },
          { at: [6.6, 1.4], s: '4' },
          { at: [1, 4.4], s: 'A' },
          { at: [7.5, 4.5], s: 'E' },
        ],
        hide: ['P', 'Q', 'R', 'S', 'O'],
        note: 'E = {1, 2, 3, 4, 5} ve A = {1, 3, 5}',
      },
    },
    {
      k: 'quiz',
      text: `$A = \\{x \\mid x ∈ ℕ, 3 ≤ x < 8\\}$ kümesinin eleman sayısı kaçtır?`,
      viz: { t: 'numline', min: 0, max: 10, ranges: [{ from: 3, to: 8, openTo: true, tone: 'warn' }] },
      options: ['$4$', '$5$', '$6$', '$8$', '$3$'],
      answer: 1,
      why: `$3$ dahil, $8$ hariç: $A = \\{3, 4, 5, 6, 7\\}$, yani $s(A) = 5$. İki uç da dahil olsaydı $6$ eleman olurdu.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Hiç elemanı olmayan kümeye **boş küme** denir. $∅$ ya da $\\{\\ \\}$ ile gösterilir ve $s(∅) = 0$ olur.\n\nTuzak: $\\{∅\\}$ boş değildir; tek elemanı $∅$'dir. $\\{0\\}$ da boş değildir; tek elemanı $0$'dır.`,
      viz: {
        t: 'geo',
        pts: { K1: [0, 0], K2: [3.6, 0], K3: [7.2, 0] },
        ellipses: [
          { c: 'K1', rx: 1.4, ry: 1.3, tone: 'dim' },
          { c: 'K2', rx: 1.4, ry: 1.3, fill: 'info' },
          { c: 'K3', rx: 1.4, ry: 1.3, fill: 'info' },
        ],
        texts: [
          { at: [3.6, 0], s: '∅', tone: 'acc' },
          { at: [7.2, 0], s: '0', tone: 'acc' },
          { at: [0, -1.9], s: '∅: s = 0' },
          { at: [3.6, -1.9], s: '{∅}: s = 1' },
          { at: [7.2, -1.9], s: '{0}: s = 1' },
        ],
        hide: ['K1', 'K2', 'K3'],
      },
      rule: `Boş küme: $∅ = \\{\\ \\}$ ve $s(∅) = 0$. Ama $s(\\{∅\\}) = 1$ ve $s(\\{0\\}) = 1$.`,
    },
    {
      k: 'quiz',
      text: `Aşağıdakilerden hangisi boş kümedir?`,
      options: ['$\\{0\\}$', '$\\{∅\\}$', '$\\{x \\mid x ∈ ℕ, x < 0\\}$', '$\\{x \\mid x ∈ ℕ, x^2 = 4\\}$', '$\\{x \\mid x ∈ ℕ, x < 1\\}$'],
      answer: 2,
      why: `Negatif doğal sayı yoktur; bu küme boştur. $\\{0\\}$ ve $\\{∅\\}$ birer elemanlıdır. $x^2 = 4$ koşulunu $x = 2$, $x < 1$ koşulunu $x = 0$ sağlar.`,
    },
    {
      k: 'example',
      text: `Elemanları tamamen aynı olan iki kümeye **eşit kümeler** denir: $A = B$.\n\n$\\{2, a + 1, 7\\} = \\{b - 3, 4, 2\\}$ ise $a + b$ kaçtır?`,
      viz: {
        t: 'geo',
        pts: { L: [0, 0.55], R: [0, -0.55], T1: [-2.6, 0.3], T2: [0, 0.3], T3: [2.6, 0.3], B1: [-2.6, -0.3], B2: [0, -0.3], B3: [2.6, -0.3] },
        ellipses: [
          { c: 'L', rx: 4, ry: 0.4, fill: 'info' },
          { c: 'R', rx: 4, ry: 0.4, fill: 'ok' },
        ],
        segs: [
          { s: 'T1B1', dash: true, tone: 'dim' },
          { s: 'T2B2', tone: 'warn' },
          { s: 'T3B3', tone: 'warn' },
        ],
        texts: [
          { at: [-2.6, 0.55], s: '2' },
          { at: [0, 0.55], s: 'a + 1', tone: 'warn' },
          { at: [2.6, 0.55], s: '7' },
          { at: [-2.6, -0.55], s: '2' },
          { at: [0, -0.55], s: '4' },
          { at: [2.6, -0.55], s: 'b − 3', tone: 'warn' },
        ],
        hide: ['L', 'R', 'T1', 'T2', 'T3', 'B1', 'B2', 'B3'],
      },
      lines: ['Eşit kümelerde her eleman öteki kümede de bulunur.', 'Sağdaki $4$ solda olmalı. Bu ancak $a + 1 = 4$ ile olur: $a = 3$', 'Soldaki $7$ sağda olmalı. Bu ancak $b - 3 = 7$ ile olur: $b = 10$', 'Denetle: iki küme de $\\{2, 4, 7\\}$ oldu.', '$a + b = 3 + 10 = 13$'],
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1874',
      who: 'Georg Cantor',
      viz: {
        t: 'geo',
        pts: { L: [0, 0], R: [5, 0], L1: [0.4, 1.2], L2: [0.4, 0], L3: [0.4, -1.2], R1: [4.6, 1.2], R2: [4.6, 0], R3: [4.6, -1.2] },
        ellipses: [
          { c: 'L', rx: 1.4, ry: 2, fill: 'info' },
          { c: 'R', rx: 1.4, ry: 2, fill: 'ok' },
        ],
        segs: [
          { s: 'L1R1', arrow: true, tone: 'acc' },
          { s: 'L2R2', arrow: true, tone: 'acc' },
          { s: 'L3R3', arrow: true, tone: 'acc' },
        ],
        texts: [
          { at: [-0.3, 1.2], s: 'a' },
          { at: [-0.3, 0], s: 'b' },
          { at: [-0.3, -1.2], s: 'c' },
          { at: [5.3, 1.2], s: '1' },
          { at: [5.3, 0], s: '2' },
          { at: [5.3, -1.2], s: '3' },
        ],
        hide: ['L', 'R', 'L1', 'L2', 'L3', 'R1', 'R2', 'R3'],
        note: 'Birer birer eşleme: {a, b, c} ≡ {1, 2, 3}',
      },
      text: `Halle'de Georg Cantor küme kuramını kurdu. İki kümeyi elemanlarını birer birer eşleyerek karşılaştırdı; denk küme fikri buradan gelir.\n\n1888 – 1889 yıllarında Giuseppe Peano, "elemanıdır" anlamında $∈$ işaretini kullandı.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Müzik uygulamasındaki bir çalma listesi kümeye benzer: bir şarkı listede ya vardır ya yoktur. Uygulama aynı şarkıyı ikinci kez eklemeni engeller.\n\nKayıt formu "Bu e-posta zaten kayıtlı" der. Sorulan, e-postanın kayıtlılar kümesinin elemanı olup olmadığıdır.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Küme: elemanları kesin belli olan topluluk. $a ∈ A$: $a$, $A$'nın elemanı.\n- Liste, ortak özellik ve Venn şeması ile gösterilir. $s(A)$: eleman sayısı.\n- $∅$: boş küme, $s(∅) = 0$.\n\nKarıştırma: eşit kümelerin elemanları aynıdır; denk kümelerin yalnız eleman sayıları aynıdır.`,
      viz: {
        t: 'table',
        head: ['Kümeler', 'Eşit mi?', 'Denk mi?'],
        rows: [
          ['$\\{1, 2, 3\\}$ ve $\\{3, 1, 2\\}$', { s: 'Evet', tone: 'ok' }, { s: 'Evet', tone: 'ok' }],
          ['$\\{1, 2, 3\\}$ ve $\\{a, b, c\\}$', { s: 'Hayır', tone: 'err' }, { s: 'Evet', tone: 'ok' }],
        ],
      },
    },
  ],
  gens: [
    // number of elements of a set written with a rule
    (r, lv) => {
      if (lv === 3) {
        const a = r.int(2, 5);
        let b = r.int(1, 6);
        if (b === a) b += 1;
        const xs = range(-a, b);
        const sq = sorted([...new Set(xs.map((x) => x * x))]);
        return numQ({
          text: `$A = \\{x^2 \\mid x ∈ ℤ, ${-a} ≤ x ≤ ${b}\\}$ kümesinin eleman sayısı kaçtır?`,
          ans: sq.length,
          wrong: [xs.length, xs.length - 1, a + b, sq.length - 1],
          sol: [`$x$ değerleri: $${xs.map(tex).join(', ')}$`, 'Karelerini al. Aynı sayı iki kez yazılmaz: $(-2)^2 = 2^2$ gibi.', `$A = ${setTex(sq)}$`, `$s(A) = ${sq.length}$`],
        });
      }
      const a = lv === 1 ? r.int(0, 6) : -r.int(2, 6);
      const b = lv === 1 ? a + r.int(3, 8) : r.int(1, 6);
      const lo = r.bool();
      const hi = r.bool();
      const xs = range(lo ? a : a + 1, hi ? b : b - 1);
      const set = lv === 1 ? 'ℕ' : 'ℤ';
      return numQ({
        text: `$A = \\{x \\mid x ∈ ${set}, ${tex(a)} ${lo ? '≤' : '<'} x ${hi ? '≤' : '<'} ${tex(b)}\\}$ kümesinin eleman sayısı kaçtır?`,
        ans: xs.length,
        wrong: [b - a + 1, b - a, b - a - 1, b + a],
        sol: [`${lo ? `$${tex(a)}$ dahil` : `$${tex(a)}$ hariç`}, ${hi ? `$${tex(b)}$ dahil` : `$${tex(b)}$ hariç`}.`, `$A = ${setTex(xs)}$`, `$s(A) = ${xs.length}$`],
      });
    },
    // ∈ and ∉ with numbers and sets as elements
    (r, lv) => {
      const nums = sample(r, range(1, 15), 4);
      const out = r.shuffle(range(1, 15).filter((x) => !nums.includes(x)));
      const pool: St[] = [];
      const add = (s: string, v: boolean, why: string) => pool.push({ s, v, why });
      let A: Item[];
      if (lv === 1) {
        A = nums;
        const [e1, e2] = r.shuffle(nums);
        const [o1, o2] = out;
        add(`${e1} ∈ A`, true, 'listede var, doğru.');
        add(`${e2} ∉ A`, false, `$${e2}$ listede var, yanlış.`);
        add(`${o1} ∉ A`, true, 'listede yok, doğru.');
        add(`${o2} ∈ A`, false, `$${o2}$ listede yok, yanlış.`);
        add(`${out[2]} ∈ A`, false, `$${out[2]}$ listede yok, yanlış.`);
        add(`s(A) = 4`, true, 'dört eleman var, doğru.');
        add(`s(A) = 5`, false, 'dört eleman var, yanlış.');
      } else if (lv === 2) {
        const m = out[0];
        A = r.shuffle([nums[0], nums[1], nums[2], [m]]);
        add(`\\{${m}\\} ∈ A`, true, `$\\{${m}\\}$ listede bir eleman olarak var, doğru.`);
        add(`${m} ∈ A`, false, `$${m}$ tek başına listede yok; yalnız $\\{${m}\\}$ var. Yanlış.`);
        add(`${m} ∉ A`, true, `$${m}$ tek başına listede yok, doğru.`);
        add(`s(A) = 4`, true, `$\\{${m}\\}$ tek bir elemandır; dört eleman var, doğru.`);
        add(`s(A) = 5`, false, 'dört eleman var, yanlış.');
        add(`\\{${nums[0]}\\} ∈ A`, false, `$\\{${nums[0]}\\}$ listede yok; $${nums[0]}$ var. Yanlış.`);
        add(`${nums[3]} ∈ A`, false, `$${nums[3]}$ listede yok, yanlış.`);
        add(`${nums[1]} ∉ A`, false, `$${nums[1]}$ listede var, yanlış.`);
      } else {
        const [n1, n2] = nums;
        const m = out[0];
        A = r.shuffle([n1, n2, sorted([n1, m]), []]);
        const inner = setTex([sorted([n1, m])]).slice(2, -2);
        add(`∅ ∈ A`, true, '$∅$ listede bir eleman olarak var, doğru.');
        add(`${inner} ∈ A`, true, `$${inner}$ listede bir eleman, doğru.`);
        add(`${n1} ∈ A`, true, 'listede var, doğru.');
        add(`${m} ∉ A`, true, `$${m}$ tek başına listede yok, doğru.`);
        add(`s(A) = 4`, true, 'dört eleman var, doğru.');
        add(`${m} ∈ A`, false, `$${m}$ yalnız $${inner}$ içinde; $A$'nın elemanı değil. Yanlış.`);
        add(`s(A) = 5`, false, 'dört eleman var; iç kümedekiler ayrıca sayılmaz. Yanlış.');
        add(`\\{${n2}\\} ∈ A`, false, `$\\{${n2}\\}$ listede yok, yanlış.`);
      }
      const ask = lv === 3 ? false : true;
      return pickStatements(r, pool, ask, `$A = ${setTex(A)}$ kümesi için aşağıdakilerden hangisi ${ask ? 'doğrudur' : '**yanlıştır**'}?`, [`$A$'nın ${A.length} elemanı var: $${A.map(itemTex).join('$; $')}$`]);
    },
    // equal sets: find the unknowns
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(1, 12);
        let m = r.int(1, 12);
        if (m === n) m += 3;
        return numQ({
          text: `$\\{a, ${m}\\} = \\{${n}, b\\}$ ise $a - b$ kaçtır?`,
          ans: n - m,
          positive: false,
          wrong: [m - n, n + m, 0, n],
          sol: [`Soldaki $${m}$ sağda olmalı; sağda bunu sağlayan tek eleman $b$: $b = ${m}$`, `Sağdaki $${n}$ solda olmalı: $a = ${n}$`, `$a - b = ${n} - ${m} = ${n - m}$`],
        });
      }
      if (lv === 2) {
        const [c, d, e] = r.shuffle(range(2, 15)).slice(0, 3);
        const k1 = r.int(1, 4);
        const k2 = r.int(1, 5);
        const a = e - k1;
        const b = d + k2;
        return numQ({
          text: `$\\{${c}, a + ${k1}, ${d}\\} = \\{b - ${k2}, ${e}, ${c}\\}$ ise $a + b$ kaçtır?`,
          ans: a + b,
          wrong: [e + k1 + d - k2, d + e, a + d, e + b, e + k1 + b],
          sol: [`Sağdaki $${e}$ solda olmalı: $a + ${k1} = ${e}$, yani $a = ${a}$`, `Soldaki $${d}$ sağda olmalı: $b - ${k2} = ${d}$, yani $b = ${b}$`, `Denetle: iki küme de $${setTex(sorted([c, d, e]))}$`, `$a + b = ${a} + ${b} = ${a + b}$`],
        });
      }
      // 2a must be the even number: a parity trap
      const ev = 2 * r.int(2, 9);
      const k = r.int(2, 6);
      const o = 2 * r.int(1, 8) + 1;
      let od = 2 * r.int(2, 10) + 1;
      if (od === o) od += 2;
      const a = ev / 2;
      const b = od - k;
      const right = r.shuffle([String(ev), String(o), String(od)]);
      return numQ({
        text: `$a$ ve $b$ tam sayılardır. $\\{2a, b + ${k}, ${o}\\} = \\{${right.join(', ')}\\}$ ise $a + b$ kaçtır?`,
        ans: a + b,
        positive: false,
        wrong: [ev + b, a + od + k, a + od, ev - k + a, a + o - k],
        sol: [`$${o}$ iki kümede de var. Kalan elemanlar: $\\{2a, b + ${k}\\} = \\{${ev}, ${od}\\}$`, `$2a$ çift sayıdır; $${od}$ tek olduğu için $2a = ${ev}$, yani $a = ${a}$`, `Öyleyse $b + ${k} = ${od}$, yani $b = ${b}$`, `$a + b = ${a} + ${b} = ${a + b}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Alt küme ve alt küme sayısı
/** the "al / alma" decision tree of the first n letters of a, b, c */
function subsetTree(n: number, depth = 0, chosen = ''): TreeNode {
  const label = depth === 0 ? 'başla' : chosen || '∅';
  if (depth === n) return { label, tone: n === 0 ? 'ok' : undefined };
  const e = 'abc'[depth];
  const edge = (t: string) => (n <= 2 ? `${e}: ${t}` : undefined);
  return {
    label,
    kids: [
      { ...subsetTree(n, depth + 1, chosen + e), edge: edge('al') },
      { ...subsetTree(n, depth + 1, chosen), edge: edge('alma') },
    ],
  };
}

const altKume: Lesson = {
  id: 'tyt-alt-kume',
  goal: 'Alt küme ilişkisini yazabilir, alt küme ve öz alt küme sayısını, belirli elemanları içeren alt kümelerin sayısını bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Pizzana malzeme seçiyorsun: mantar, mısır, zeytin. Hiç malzeme koymamak da bir seçenek.\n\nKaç farklı pizza yapabilirsin? Her seçim, malzeme kümesinin bir parçasıdır. Bu parçaları tek tek yazmadan saymanın yolu var.`,
      viz: {
        t: 'table',
        head: ['Mantar', 'Mısır', 'Zeytin', 'Pizza'],
        rows: [
          [{ s: 'al', tone: 'ok' }, 'alma', { s: 'al', tone: 'ok' }, 'mantarlı, zeytinli'],
          ['alma', { s: 'al', tone: 'ok' }, 'alma', 'mısırlı'],
          ['alma', 'alma', 'alma', 'sade'],
          ['...', '...', '...', '?'],
        ],
      },
    },
    {
      k: 'explain',
      text: `$A$'nın her elemanı $B$'nin de elemanıysa $A$, $B$'nin **alt kümesi**dir: $A ⊂ B$. "A alt küme B" diye okunur.\n\n$\\{1, 3\\} ⊂ \\{1, 2, 3\\}$ doğrudur. $\\{1, 4\\} ⊄ \\{1, 2, 3\\}$; çünkü $4$ yoktur. $⊄$ "alt kümesi değildir" diye okunur.`,
      viz: {
        t: 'geo',
        pts: { O: [0, 0], K: [-0.9, 0] },
        circles: [
          { c: 'O', r: 3 },
          { c: 'K', r: 1.5, fill: 'info' },
        ],
        texts: [
          { at: [-1.4, 0.3], s: '1' },
          { at: [-0.5, -0.5], s: '3' },
          { at: [1.6, 0.4], s: '2' },
          { at: [-0.9, 1.9], s: 'A' },
          { at: [2.2, 2.6], s: 'B' },
        ],
        hide: ['O', 'K'],
        note: 'A = {1, 3} ve B = {1, 2, 3}: A ⊂ B',
      },
      rule: `$A ⊂ B$: $A$'nın her elemanı $B$'de de vardır.`,
    },
    {
      k: 'explain',
      text: `$\\{a, b\\}$ kümesinin bütün alt kümelerini bulalım. Her eleman için iki karar var: **al** ya da **alma**.\n\nAğaçta $4$ yol var: $\\{a, b\\}$, $\\{a\\}$, $\\{b\\}$, $∅$. Hepsini almak kümenin kendisini, hiçbirini almamak $∅$'yi verir.`,
      viz: {
        t: 'tree',
        root: {
          label: 'başla',
          kids: [
            { label: 'a var', edge: 'a: al', kids: [{ label: '{a, b}', edge: 'b: al', tone: 'ok' }, { label: '{a}', edge: 'b: alma', tone: 'ok' }] },
            { label: 'a yok', edge: 'a: alma', kids: [{ label: '{b}', edge: 'b: al', tone: 'ok' }, { label: '∅', edge: 'b: alma', tone: 'ok' }] },
          ],
        },
      },
      rule: `Her küme kendisinin alt kümesidir: $A ⊂ A$. Boş küme her kümenin alt kümesidir: $∅ ⊂ A$`,
    },
    {
      k: 'quiz',
      text: `$B = \\{a, b, c, d\\}$ kümesinin alt kümesi **olmayan** hangisidir?`,
      options: ['$\\{a\\}$', '$\\{b, d\\}$', '$\\{a, b, c, d\\}$', '$\\{c, e\\}$', '$∅$'],
      answer: 3,
      why: `$e ∉ B$ olduğu için $\\{c, e\\} ⊄ B$. $∅$ her kümenin alt kümesidir; $B$ de kendisinin alt kümesidir.`,
    },
    {
      k: 'explain',
      text: `Her yeni eleman, karar sayısını ikiye katlar. $n$ elemanlı kümede $n$ kez "al ya da alma" kararı verilir:\n\n$$2 \\cdot 2 \\cdot ... \\cdot 2 = 2^n$$\n\nSürgüyle eleman sayısını değiştir.`,
      viz: {
        t: 'dyn',
        param: { label: 'Eleman sayısı', min: 0, max: 3, value: 3 },
        view: (v) => ({ t: 'tree', root: subsetTree(v) }),
        caption: (v) => (v === 0 ? '$∅$ kümesinin tek alt kümesi kendisidir: $2^0 = 1$.' : v === 3 ? 'Pizza sorusunun yanıtı: $2^3 = 8$ farklı pizza.' : `$${v}$ eleman: $${2 ** v}$ alt küme.`),
        play: true,
      },
      rule: `$s(A) = n$ ise $A$'nın alt küme sayısı $2^n$'dir.`,
    },
    {
      k: 'quiz',
      text: `$A = \\{1, 2, 3, 4, 5\\}$ kümesinin kaç alt kümesi vardır?`,
      options: ['$10$', '$25$', '$31$', '$32$', '$5$'],
      answer: 3,
      why: `$s(A) = 5$. Her eleman için $2$ karar var: $2^5 = 32$. $25 = 5^2$ ve $10 = 2 \\cdot 5$ sık yapılan hesap hatalarıdır.`,
    },
    {
      k: 'explain',
      text: `Kümenin kendisi dışındaki alt kümelerine **öz alt küme** denir. $\\{a, b\\}$ kümesinin öz alt kümeleri: $∅$, $\\{a\\}$, $\\{b\\}$.\n\nAlt kümelerden yalnız kümenin kendisi çıkar:\n\n$$2^n - 1$$`,
      viz: {
        t: 'tree',
        root: {
          label: 'başla',
          kids: [
            { label: 'a var', edge: 'a: al', kids: [{ label: '{a, b}', edge: 'b: al', tone: 'err' }, { label: '{a}', edge: 'b: alma', tone: 'ok' }] },
            { label: 'a yok', edge: 'a: alma', kids: [{ label: '{b}', edge: 'b: al', tone: 'ok' }, { label: '∅', edge: 'b: alma', tone: 'ok' }] },
          ],
        },
      },
      rule: `$s(A) = n$ ise öz alt küme sayısı $2^n - 1$'dir.`,
    },
    {
      k: 'example',
      text: `$A = \\{1, 2, 3, 4, 5\\}$ kümesinin alt kümelerinden kaçında $1$ bulunur ama $2$ bulunmaz?`,
      viz: {
        t: 'table',
        head: ['Eleman', '$1$', '$2$', '$3$', '$4$', '$5$'],
        rows: [
          ['Karar', { s: 'al', tone: 'ok' }, { s: 'alma', tone: 'err' }, 'al / alma', 'al / alma', 'al / alma'],
          ['Yol', '$1$', '$1$', '$2$', '$2$', '$2$'],
        ],
      },
      lines: ['$1$ için karar belli: alınacak. Tek yol.', '$2$ için karar belli: alınmayacak. Tek yol.', 'Kalan $3$, $4$, $5$ için ikişer seçenek var.', '$2^3 = 8$ alt küme', 'Kural: $n$ elemandan $k$ tanesinin durumu belliyse $2^{n - k}$ alt küme vardır.'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `$∈$ bir elemanı kümeye, $⊂$ bir kümeyi kümeye bağlar.\n\n- $1 ∈ \\{1, 2\\}$ doğrudur. $1 ⊂ \\{1, 2\\}$ yazılmaz; $1$ bir küme değildir.\n- $\\{1\\} ⊂ \\{1, 2\\}$ doğrudur. $\\{1\\} ∈ \\{1, 2\\}$ yanlıştır; $\\{1\\}$ listede eleman olarak yok.`,
      viz: {
        t: 'geo',
        pts: { O: [0, 0], K: [-1, 0] },
        circles: [
          { c: 'O', r: 2.6 },
          { c: 'K', r: 0.9, fill: 'info', dash: true },
        ],
        texts: [
          { at: [-1, 0], s: '1', tone: 'acc' },
          { at: [1.2, 0], s: '2', tone: 'acc' },
          { at: [-1, -1.4], s: '{1} ⊂ A', tone: 'info' },
          { at: [1.2, 1.4], s: '2 ∈ A', tone: 'acc' },
          { at: [2.2, 2.4], s: 'A' },
        ],
        hide: ['O', 'K'],
        note: 'A = {1, 2}: eleman ∈ ile, küme ⊂ ile bağlanır.',
      },
    },
    {
      k: 'input',
      text: `$A = \\{a, b, c, d, e, f\\}$ kümesinin alt kümelerinden kaçında $a$ ve $e$ elemanlarından **en az biri** bulunur?`,
      viz: {
        t: 'geo',
        pts: { O: [0, 0] },
        ellipses: [{ c: 'O', rx: 3.4, ry: 1.6, fill: 'info' }],
        texts: [
          { at: [-1.8, 0.5], s: 'a', tone: 'warn' },
          { at: [0, 0.5], s: 'b' },
          { at: [1.8, 0.5], s: 'c' },
          { at: [-1.8, -0.5], s: 'd' },
          { at: [0, -0.5], s: 'e', tone: 'warn' },
          { at: [1.8, -0.5], s: 'f' },
          { at: [-3.4, 1.7], s: 'A' },
        ],
        hide: ['O'],
      },
      answer: 48,
      hints: ['Hepsinden, istemediğin durumu çıkar: ne $a$ ne $e$ bulunan alt kümeleri say.', '$a$ ve $e$ alınmazsa kalan $4$ eleman için $2^4 = 16$ alt küme var. Toplam alt küme sayısı $2^6$.'],
      solution: `Toplam: $2^6 = 64$. Ne $a$ ne $e$ bulunanlar: $2^4 = 16$. En az birini içerenler: $64 - 16 = 48$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1874 ve 1891',
      who: 'Georg Cantor',
      viz: {
        t: 'plot',
        short: true,
        x: [0, 5],
        y: [0, 32],
        fns: [
          { f: (x) => x, label: 'eleman: n', tone: 'info' },
          { f: (x) => 2 ** x, label: 'alt küme: 2ⁿ', tone: 'acc' },
        ],
        pts: [1, 2, 3, 4, 5].flatMap((n) => [{ x: n, y: n, tone: 'info' as const }, { x: n, y: 2 ** n, tone: 'acc' as const }]),
        xLabel: 'n',
      },
      text: `1874'te Georg Cantor küme kuramını kurdu. 1891'de şunu gösterdi: bir kümenin bütün alt kümelerinden oluşan küme, her zaman o kümeden daha büyüktür.\n\nSonlu kümede bu $2^n > n$ demektir. Cantor'un asıl şaşırtıcı sonucu, bunun sonsuz kümelerde de geçerli olmasıdır.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Bir hamburgercide $5$ ek malzeme varsa her biri eklenir ya da eklenmez: $2^5 = 32$ farklı sipariş çıkar.\n\nTelefonundaki bir uygulamanın kamera, konum ve mikrofon izinleri de böyledir. Her izin açık ya da kapalıdır: $2^3 = 8$ farklı ayar vardır.`,
      viz: {
        t: 'table',
        head: ['İzin', 'Seçenek', 'Sayı'],
        rows: [
          ['Kamera', 'açık / kapalı', '$2$'],
          ['Konum', 'açık / kapalı', '$2$'],
          ['Mikrofon', 'açık / kapalı', '$2$'],
          ['Ayar', '', { s: '$2 \\cdot 2 \\cdot 2 = 8$', tone: 'acc' }],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $A ⊂ B$: $A$'nın her elemanı $B$'de var. $∅ ⊂ A$ ve $A ⊂ A$.\n- Alt küme sayısı $2^n$, öz alt küme sayısı $2^n - 1$.\n- $k$ elemanın durumu belliyse $2^{n - k}$ alt küme.\n\nKarıştırma: $∈$ eleman için, $⊂$ küme için kullanılır.`,
    },
  ],
  gens: [
    // number of subsets and proper subsets
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(2, 7);
        const own = r.bool();
        const ans = own ? 2 ** n - 1 : 2 ** n;
        return numQ({
          text: `$${n}$ elemanlı bir kümenin kaç ${own ? '**öz alt** kümesi' : 'alt kümesi'} vardır?`,
          ans,
          wrong: [own ? 2 ** n : 2 ** n - 1, 2 * n, n * n, 2 ** (n - 1)],
          sol: [`Her eleman için "al ya da alma": $2^{${n}} = ${2 ** n}$ alt küme`, ...(own ? [`Kümenin kendisi çıkar: $${2 ** n} - 1 = ${ans}$ öz alt küme`] : [])],
        });
      }
      if (lv === 2) {
        const n = r.int(3, 7);
        if (r.bool()) {
          return numQ({
            text: `Öz alt küme sayısı $${2 ** n - 1}$ olan bir kümenin eleman sayısı kaçtır?`,
            ans: n,
            wrong: [n + 1, n - 1, 2 ** n, 2 ** (n - 1)],
            sol: [`$2^n - 1 = ${2 ** n - 1}$`, `$2^n = ${2 ** n}$`, `$n = ${n}$`],
          });
        }
        return numQ({
          text: `Alt küme sayısı $${2 ** n}$ olan bir kümenin kaç öz alt kümesi vardır?`,
          ans: 2 ** n - 1,
          wrong: [2 ** n, n, 2 ** n - 2, 2 ** (n - 1) - 1],
          sol: [`Öz alt küme sayısı, alt küme sayısından $1$ eksiktir.`, `$${2 ** n} - 1 = ${2 ** n - 1}$`],
        });
      }
      // adding k elements increases the number of subsets by d
      const n = r.int(2, 5);
      const k = r.int(1, 3);
      const d = 2 ** n * (2 ** k - 1);
      return numQ({
        text: `Bir kümeye $${k}$ eleman eklenince alt küme sayısı $${d}$ artıyor. Kümenin ilk eleman sayısı kaçtır?`,
        ans: n,
        wrong: [n + k, n - 1, n + 1, k],
        sol: [`İlk eleman sayısı $n$ olsun: $2^{n + ${k}} - 2^n = ${d}$`, `$2^n$ ortak çarpan: $2^n(2^{${k}} - 1) = ${d}$`, `$2^n \\cdot ${2 ** k - 1} = ${d}$, yani $2^n = ${2 ** n}$`, `$n = ${n}$`],
      });
    },
    // subsets that contain or avoid given elements
    (r, lv) => {
      const n = r.int(lv === 1 ? 4 : 5, lv === 1 ? 6 : 8);
      const A = range(1, n);
      const At = setTex(A);
      if (lv === 1) {
        const x = r.pick(A);
        const has = r.bool();
        return numQ({
          text: `$A = ${At}$ kümesinin alt kümelerinden kaçında $${x}$ ${has ? 'bulunur' : 'bulunmaz'}?`,
          ans: 2 ** (n - 1),
          wrong: [2 ** n, 2 ** n - 1, 2 ** (n - 1) - 1, n - 1],
          sol: [`$${x}$ için karar belli: ${has ? 'alınacak' : 'alınmayacak'}.`, `Kalan $${n - 1}$ eleman serbest: $2^{${n - 1}} = ${2 ** (n - 1)}$`],
        });
      }
      if (lv === 2) {
        const [x, y, z] = sample(r, A, 3);
        if (r.bool()) {
          return numQ({
            text: `$A = ${At}$ kümesinin alt kümelerinden kaçında $${x}$ ve $${y}$ bulunur, $${z}$ bulunmaz?`,
            ans: 2 ** (n - 3),
            wrong: [2 ** (n - 2), 2 ** (n - 1), 2 ** n - 3, 2 ** (n - 3) - 1],
            sol: [`$${x}$, $${y}$ ve $${z}$ için kararlar belli.`, `Kalan $${n - 3}$ eleman serbest: $2^{${n - 3}} = ${2 ** (n - 3)}$`],
          });
        }
        return numQ({
          text: `$A = ${At}$ kümesinin **öz alt** kümelerinden kaçında $${x}$ bulunur?`,
          ans: 2 ** (n - 1) - 1,
          wrong: [2 ** (n - 1), 2 ** n - 1, 2 ** (n - 1) - 2, 2 ** (n - 2)],
          sol: [`$${x}$ bulunan alt kümeler: $2^{${n - 1}} = ${2 ** (n - 1)}$`, `Bunlardan biri $A$'nın kendisidir; o öz alt küme değildir.`, `$${2 ** (n - 1)} - 1 = ${2 ** (n - 1) - 1}$`],
        });
      }
      const even = r.bool();
      const m = A.filter((x) => (x % 2 === 0) !== even).length;
      return numQ({
        text: `$A = ${At}$ kümesinin alt kümelerinden kaçında **en az bir ${even ? 'çift' : 'tek'} sayı** bulunur?`,
        ans: 2 ** n - 2 ** m,
        wrong: [2 ** (n - m), 2 ** n - 2 ** (n - m), 2 ** n - 1, 2 ** n - 2 ** m - 1],
        sol: [`Toplam alt küme: $2^{${n}} = ${2 ** n}$`, `Hiç ${even ? 'çift' : 'tek'} sayı bulunmayanlar yalnız ${even ? 'tek' : 'çift'} sayılardan oluşur: $${m}$ eleman, $2^{${m}} = ${2 ** m}$ alt küme.`, `$${2 ** n} - ${2 ** m} = ${2 ** n - 2 ** m}$`],
      });
    },
    // ∈ or ⊂?
    (r, lv) => {
      const nums = sample(r, range(1, 9), 4);
      const out = r.shuffle(range(1, 9).filter((x) => !nums.includes(x)));
      const pool: St[] = [];
      const S = (xs: Item[]) => setTex(xs);
      const elem = (x: Item, A: Item[]) => pool.push({ s: `${itemTex(x)} ∈ A`, v: inSet(x, A), why: inSet(x, A) ? 'listede eleman olarak var, doğru.' : 'listede eleman olarak yok, yanlış.' });
      const sub = (xs: Item[], A: Item[]) => {
        const miss = xs.find((x) => !inSet(x, A));
        pool.push({ s: `${S(xs)} ⊂ A`, v: miss === undefined, why: miss === undefined ? (xs.length ? 'her elemanı $A$\'da var, doğru.' : 'boş küme her kümenin alt kümesidir, doğru.') : `$${itemTex(miss)} ∉ A$, yanlış.` });
      };
      let A: Item[];
      if (lv === 1) {
        A = nums;
        const [e1, e2] = r.shuffle(nums);
        sub([e1], A);
        sub(sorted([e1, e2]), A);
        elem(e2, A);
        sub([], A);
        sub(sorted([e1, out[0]]), A);
        sub([out[1]], A);
        elem(out[2], A);
        sub(sorted([out[0], out[3]]), A);
      } else if (lv === 2) {
        const m = out[0];
        A = r.shuffle([nums[0], nums[1], [m]]);
        elem([m], A);
        sub([[m]], A);
        sub(sorted([nums[0], nums[1]]), A);
        sub([m], A);
        elem(m, A);
        sub(sorted([nums[0], m]), A);
        elem([nums[0]], A);
      } else {
        const [n1, n2] = nums;
        A = r.shuffle([n1, sorted([n1, n2]), []]);
        elem([], A);
        sub([], A);
        sub([[]], A);
        elem(sorted([n1, n2]), A);
        sub([n1], A);
        sub([sorted([n1, n2])], A);
        sub(sorted([n1, n2]), A);
        elem(n2, A);
        elem([n1], A);
      }
      const ask = lv !== 3;
      return pickStatements(r, pool, ask, `$A = ${setTex(A)}$ kümesi için aşağıdakilerden hangisi ${ask ? 'doğrudur' : '**yanlıştır**'}?`, ['$x ∈ A$: $x$ listede eleman olarak yazılı mı? $B ⊂ A$: $B$\'nin her elemanı $A$\'nın elemanı mı?']);
    },
  ],
};

// ---------------------------------------------------------------- Birleşim, kesişim, fark, tümleyen
const kumeIslem: Lesson = {
  id: 'tyt-kume-islem',
  goal: 'İki kümenin birleşimini, kesişimini, farkını ve tümleyenini bulabilir, birleşimin eleman sayısını hesaplayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir sınıfta $12$ öğrenci satranç, $9$ öğrenci müzik kulübünde. $4$ öğrenci iki kulüpte de var.\n\nEn az bir kulübe giden kaç öğrenci var? $12 + 9 = 21$ dersen yanılırsın: iki kulübe de gidenleri iki kez saymış olursun.`,
      viz: { t: 'venn', sets: ['S', 'M'], regions: { a: '8', ab: '4', b: '5' }, shade: ['ab'] },
    },
    {
      k: 'explain',
      text: `$A$ ile $B$'nin bütün elemanlarını toplayan kümeye **birleşim** denir: $A ∪ B$, "A birleşim B" diye okunur.\n\n$A = \\{1, 2, 3\\}$ ve $B = \\{3, 4\\}$ ise $A ∪ B = \\{1, 2, 3, 4\\}$. Ortak eleman $3$ bir kez yazılır.`,
      viz: { t: 'venn', sets: ['A', 'B'], regions: { a: '1, 2', ab: '3', b: '4' }, shade: ['a', 'ab', 'b'] },
      rule: `$A ∪ B$: $A$'da veya $B$'de olan elemanların kümesi.`,
    },
    {
      k: 'explain',
      text: `İki kümede de bulunan elemanların kümesine **kesişim** denir: $A ∩ B$, "A kesişim B" diye okunur. Örnekte $A ∩ B = \\{3\\}$.\n\nKesişimi boş olan kümelere **ayrık kümeler** denir: $A ∩ B = ∅$.`,
      viz: { t: 'venn', sets: ['A', 'B'], regions: { a: '1, 2', ab: '3', b: '4' }, shade: ['ab'] },
      rule: `$A ∩ B$: hem $A$'da hem $B$'de olan elemanlar. $A ∩ B = ∅$ ise kümeler ayrıktır.`,
    },
    {
      k: 'quiz',
      text: `$A = \\{2, 4, 6, 8\\}$ ve $B = \\{1, 2, 3, 4\\}$ ise $s(A ∪ B)$ kaçtır?`,
      options: ['$8$', '$6$', '$2$', '$4$', '$5$'],
      answer: 1,
      why: `$A ∪ B = \\{1, 2, 3, 4, 6, 8\\}$, yani $6$ eleman. $8$ yanıtı ortak elemanları ($2$ ve $4$) iki kez sayınca çıkar. $2$ ise kesişimin eleman sayısıdır.`,
    },
    {
      k: 'explain',
      text: `$A$'da olup $B$'de olmayan elemanların kümesine **fark** denir: $A - B$ (bazı kitaplarda $A \\setminus B$). Örnekte $A - B = \\{1, 2\\}$.\n\nEvrensel kümede olup $A$'da olmayan elemanlar $A$'nın **tümleyeni**dir: $A'$. Yani $A' = E - A$.`,
      viz: { t: 'venn', sets: ['A', 'B'], regions: { a: '1, 2', ab: '3', b: '4' }, shade: ['a'] },
      rule: `$A - B$: $A$'da olup $B$'de olmayanlar. $A' = E - A$ ve $A - B = A ∩ B'$`,
    },
    {
      k: 'quiz',
      text: `$E = \\{1, 2, 3, 4, 5, 6\\}$, $A = \\{1, 2, 3\\}$ ve $B = \\{2, 4\\}$ olsun. $A' - B$ kümesi hangisidir?`,
      options: ['$\\{5, 6\\}$', '$\\{4, 5, 6\\}$', '$\\{1, 3\\}$', '$\\{4\\}$', '$\\{2, 5, 6\\}$'],
      answer: 0,
      why: `$A' = \\{4, 5, 6\\}$. Bundan $B$'nin elemanı olan $4$ çıkar: $A' - B = \\{5, 6\\}$. $\\{1, 3\\}$ ise $A - B$ kümesidir.`,
    },
    {
      k: 'explain',
      text: `$s(A) + s(B)$ toplamında kesişimdeki elemanlar **iki kez** sayılır. Bir kez çıkarırsan birleşimi bulursun:\n\n$$s(A ∪ B) = s(A) + s(B) - s(A ∩ B)$$\n\nKulüp örneği: $12 + 9 - 4 = 17$ öğrenci en az bir kulübe gider.`,
      viz: {
        t: 'dyn',
        param: { label: '$s(S ∩ M)$', min: 0, max: 9, value: 4 },
        view: (v) => ({ t: 'venn', sets: ['S', 'M'], regions: { a: String(12 - v), ab: String(v), b: String(9 - v) }, shade: v ? ['ab'] : [] }),
        caption: (v) => `$s(S ∪ M) = 12 + 9 - ${v} = ${21 - v}$${v === 0 ? ': kümeler ayrık, çıkarılacak bir şey yok.' : v === 9 ? ': $M$ tümüyle $S$ içinde.' : ''}`,
        play: true,
      },
      rule: `$s(A ∪ B) = s(A) + s(B) - s(A ∩ B)$`,
    },
    {
      k: 'example',
      text: `$s(A) = 15$, $s(B) = 11$ ve $s(A ∪ B) = 20$ ise $s(A - B)$ kaçtır?`,
      viz: { t: 'venn', sets: ['A', 'B'], regions: { a: '15 − x', ab: 'x', b: '11 − x' }, shade: ['a'] },
      lines: ['Formülü yaz: $s(A ∪ B) = s(A) + s(B) - s(A ∩ B)$', '$20 = 15 + 11 - s(A ∩ B)$', '$s(A ∩ B) = 26 - 20 = 6$', '$A - B$, $A$\'nın kesişim dışında kalan kısmıdır: $s(A - B) = s(A) - s(A ∩ B)$', '$s(A - B) = 15 - 6 = 9$'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Tümleyen parantezin içine girince $∪$ ile $∩$ yer değiştirir. Bunlar kümelerde **De Morgan kuralları**dır:\n\n$$(A ∪ B)' = A' ∩ B'$$\n\n$$(A ∩ B)' = A' ∪ B'$$\n\nSık hata: $(A ∪ B)'$ yerine $A' ∪ B'$ yazmak. Şemada boyalı bölge, iki kümede de olmayanlardır.`,
      viz: { t: 'venn', sets: ['A', 'B'], shade: ['out'] },
      rule: `De Morgan: $(A ∪ B)' = A' ∩ B'$ ve $(A ∩ B)' = A' ∪ B'$`,
    },
    {
      k: 'quiz',
      text: `Şemadaki boyalı bölge hangi kümeyi gösterir?`,
      viz: { t: 'venn', sets: ['A', 'B'], shade: ['a', 'b'] },
      options: ['$A ∪ B$', '$A ∩ B$', '$(A ∪ B) - (A ∩ B)$', '$A - B$', `$(A ∩ B)'$`],
      answer: 2,
      why: `Boyalı bölgede yalnız bir kümede olanlar var. Birleşimden kesişim çıkarılır: $(A ∪ B) - (A ∩ B)$. $(A ∩ B)'$ seçeneği iki kümenin dışını da içerirdi.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1880',
      who: 'John Venn',
      viz: { t: 'venn', sets: ['A', 'B', 'C'], regions: { a: '1', b: '2', c: '3', ab: '4', ac: '5', bc: '6', abc: '7', out: '8' } },
      text: `Cambridge'de John Venn kümeleri iç içe geçen dairelerle çizdi. Ortak bölge kesişimi, toplam bölge birleşimi gösterir.\n\nBenzer çizimleri daha önce Euler de kullanmıştı. Venn bütün olası bölgeleri göstererek yöntemi düzenli hâle getirdi.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Alışveriş sitesinde "Marka: X" ve "Renk: siyah" süzgeçlerini birlikte seçersen iki kümenin kesişimini görürsün.\n\nMüzik uygulaması iki çalma listesini birleştirirken ortak şarkıyı bir kez koyar: bu birleşimdir. "Dinlemediklerim" listesi ise bir tümleyendir.`,
      viz: { t: 'venn', sets: ['X', 'S'], regions: { ab: 'sonuç' }, shade: ['ab'] },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $A ∪ B$: en az birinde olanlar. $A ∩ B$: ikisinde de olanlar.\n- $A - B$: $A$'da olup $B$'de olmayanlar. $A' = E - A$\n- $s(A ∪ B) = s(A) + s(B) - s(A ∩ B)$ ve $(A ∪ B)' = A' ∩ B'$\n\nKarıştırma: $(A ∪ B)'$ ile $A' ∪ B'$ farklı kümelerdir.`,
    },
  ],
  gens: [
    // operations on two listed sets
    (r, lv) => {
      const U = range(1, lv === 3 ? 9 : 12);
      let A = sample(r, U, r.int(4, 5));
      let B = sample(r, U, r.int(4, 5));
      for (let i = 0; i < 20 && !A.some((x) => B.includes(x)); i++) B = sample(r, U, r.int(4, 5));
      if (!A.some((x) => B.includes(x))) A = sorted([...new Set([...A.slice(1), B[0]])]);
      const inA = (x: number) => A.includes(x);
      const inB = (x: number) => B.includes(x);
      type Op = { t: string; f: (x: number) => boolean };
      const ops: Op[] = [
        { t: 'A ∪ B', f: (x) => inA(x) || inB(x) },
        { t: 'A ∩ B', f: (x) => inA(x) && inB(x) },
        { t: 'A - B', f: (x) => inA(x) && !inB(x) },
        { t: 'B - A', f: (x) => inB(x) && !inA(x) },
        { t: `(A ∪ B)'`, f: (x) => !inA(x) && !inB(x) },
        { t: `A' ∩ B`, f: (x) => !inA(x) && inB(x) },
        { t: `A' ∪ B'`, f: (x) => !inA(x) || !inB(x) },
        { t: `(A - B)'`, f: (x) => !(inA(x) && !inB(x)) },
      ];
      const choices = lv === 1 ? ops.slice(0, 2) : lv === 2 ? ops.slice(2, 4) : ops.slice(4);
      const op = r.pick(choices);
      const res = U.filter(op.f);
      const others = ops.filter((o) => o !== op).map((o) => U.filter(o.f).length);
      const head = lv === 3 ? `$E = ${setTex(U)}$, ` : '';
      const pre: string[] = [];
      if (lv === 3) {
        if (op.t.includes(`A'`)) pre.push(`$A' = E - A = ${setTex(U.filter((x) => !inA(x)))}$`);
        if (op.t.includes(`B'`)) pre.push(`$B' = ${setTex(U.filter((x) => !inB(x)))}$`);
        if (op.t.startsWith('(A ∪')) pre.push(`$A ∪ B = ${setTex(U.filter(ops[0].f))}$`);
        if (op.t.startsWith('(A -')) pre.push(`$A - B = ${setTex(U.filter(ops[2].f))}$`);
      }
      return numQ({
        text: `${head}$A = ${setTex(A)}$ ve $B = ${setTex(B)}$ olsun. $s(${op.t})$ kaçtır?`,
        ans: res.length,
        wrong: [...others, A.length + B.length],
        sol: [...pre, `$${op.t} = ${setTex(res)}$`, `$s(${op.t}) = ${res.length}$`],
      });
    },
    // s(A ∪ B) = s(A) + s(B) - s(A ∩ B)
    (r, lv) => {
      if (lv === 1) {
        const k = r.int(2, 8);
        const a = k + r.int(2, 12);
        const b = k + r.int(2, 12);
        if (r.bool()) {
          return numQ({
            text: `$s(A) = ${a}$, $s(B) = ${b}$ ve $s(A ∩ B) = ${k}$ ise $s(A ∪ B)$ kaçtır?`,
            ans: a + b - k,
            wrong: [a + b, a + b - 2 * k, a + b + k, a - k],
            sol: ['$s(A ∪ B) = s(A) + s(B) - s(A ∩ B)$', `$= ${a} + ${b} - ${k} = ${a + b - k}$`],
          });
        }
        return numQ({
          text: `$s(A) = ${a}$, $s(B) = ${b}$ ve $s(A ∪ B) = ${a + b - k}$ ise $s(A ∩ B)$ kaçtır?`,
          ans: k,
          wrong: [a + b - k, 2 * k, a - k, k + 1],
          sol: ['$s(A ∪ B) = s(A) + s(B) - s(A ∩ B)$', `$${a + b - k} = ${a + b} - s(A ∩ B)$`, `$s(A ∩ B) = ${a + b} - ${a + b - k} = ${k}$`],
        });
      }
      if (lv === 2) {
        const k = r.int(2, 9);
        const x = r.int(2, 12);
        const y = r.int(2, 12);
        const a = x + k;
        const b = y + k;
        return numQ({
          text: `$s(A) = ${a}$, $s(B) = ${b}$ ve $s(A ∪ B) = ${x + y + k}$ ise $s(A - B)$ kaçtır?`,
          ans: x,
          wrong: [k, y, a, a + b - (x + y + k) + x],
          sol: [`$${x + y + k} = ${a} + ${b} - s(A ∩ B)$`, `$s(A ∩ B) = ${a + b} - ${x + y + k} = ${k}$`, `$s(A - B) = s(A) - s(A ∩ B) = ${a} - ${k} = ${x}$`],
        });
      }
      // s(A) = m·s(B): the unknown is s(B)
      const m = r.pick([2, 3]);
      const k = r.int(2, 6);
      const sb = k + r.int(2, 8);
      const sa = m * sb;
      const u = sa + sb - k;
      return numQ({
        text: `$s(A) = ${m} \\cdot s(B)$, $s(A ∩ B) = ${k}$ ve $s(A ∪ B) = ${u}$ ise $s(B - A)$ kaçtır?`,
        ans: sb - k,
        wrong: [sb, sa - k, u - sa, sb + k],
        sol: [`$s(B) = x$ olsun. $s(A) = ${m}x$`, `$${u} = ${m}x + x - ${k}$`, `$${m + 1}x = ${u + k}$, yani $x = ${sb}$`, `$s(B - A) = s(B) - s(A ∩ B) = ${sb} - ${k} = ${sb - k}$`],
      });
    },
    // which set is shaded?
    (r, lv) => {
      const three = lv === 3;
      const sets: ('A' | 'B' | 'C')[] = three ? ['A', 'B', 'C'] : ['A', 'B'];
      const keys = three ? KEYS3 : KEYS2;
      const U = (x: SE, y: SE): SE => ({ o: '∪', a: x, b: y });
      const I = (x: SE, y: SE): SE => ({ o: '∩', a: x, b: y });
      const D = (x: SE, y: SE): SE => ({ o: '-', a: x, b: y });
      const C = (x: SE): SE => ({ c: x });
      const easy2 = [D('A', 'B'), D('B', 'A'), I('A', 'B'), U('A', 'B'), D(U('A', 'B'), I('A', 'B'))];
      const comp2 = [C('A'), C('B'), C(U('A', 'B')), C(I('A', 'B')), C(D('A', 'B')), U(C('A'), 'B'), U('A', C('B')), I(C('A'), 'B'), U(C(U('A', 'B')), I('A', 'B'))];
      const pool3 = [
        I(I('A', 'B'), 'C'),
        D(I('A', 'B'), 'C'),
        D(I('A', 'C'), 'B'),
        D(I('B', 'C'), 'A'),
        D('A', U('B', 'C')),
        D('B', U('A', 'C')),
        D('C', U('A', 'B')),
        C(U(U('A', 'B'), 'C')),
        I(U('A', 'B'), 'C'),
        U(I('A', 'B'), 'C'),
        I('A', U('B', 'C')),
        D(U('A', 'B'), 'C'),
        D('C', 'A'),
        I('A', 'B'),
        D('A', 'B'),
        D(U('B', 'C'), 'A'),
        I(D('A', 'B'), 'C'),
        I(C('A'), I('B', 'C')),
      ];
      const pool = three ? pool3 : [...easy2, ...comp2];
      const regs = (e: SE) => keys.filter((k) => seIn(e, k)).join(',');
      const groups = new Map<string, SE>();
      for (const e of pool) if (!groups.has(regs(e))) groups.set(regs(e), e);
      const all = [...groups.entries()];
      const rightPool = three ? pool3 : lv === 1 ? easy2 : comp2;
      const re = r.pick(rightPool);
      const rk = regs(re);
      const rset = rk.split(',');
      const diff = (k: string) => {
        const s = k.split(',');
        return s.filter((x) => !rset.includes(x)).length + rset.filter((x) => !s.includes(x)).length;
      };
      const wrong = r
        .shuffle(all.filter(([k]) => k !== rk))
        .sort((p, q) => diff(p[0]) - diff(q[0]))
        .slice(0, 4);
      const desc = (k: string) => k.split(',').map((x) => regionName(x, three)).join(', ');
      return mcq({
        text: 'Şemadaki boyalı bölge hangi kümeyi gösterir?',
        viz: { t: 'venn', sets, shade: rset },
        right: `$${seTex(re)}$`,
        wrong: wrong.map(([, e]) => `$${seTex(e)}$`),
        sol: [`Boyalı bölgeler: ${desc(rk)}`, ...wrong.map(([k, e]) => `$${seTex(e)}$ ise ${desc(k)}`), `Doğru şık: $${seTex(re)}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Küme problemleri
const cap = (w: string): string => w.charAt(0).toLocaleUpperCase('tr') + w.slice(1);
const PAIRS: [string, string, string, string][] = [
  ['çay', 'kahve', 'Ç', 'K'],
  ['yüzme', 'tenis', 'Y', 'T'],
  ['futbol', 'basketbol', 'F', 'B'],
  ['İngilizce', 'Almanca', 'İ', 'A'],
  ['roman', 'şiir', 'R', 'Ş'],
  ['satranç', 'müzik', 'S', 'M'],
];

const FILL = [
  { ab: '3', shade: ['ab'], say: 'Önce kesişim: $33 - 30 = 3$ kişi ikisini de seviyor.' },
  { a: '15', shade: ['a'], say: 'Yalnız çay: $18 - 3 = 15$' },
  { b: '12', shade: ['b'], say: 'Yalnız kahve: $15 - 3 = 12$' },
  { out: '0', shade: ['out'], say: 'Dışarısı: $30 - (15 + 3 + 12) = 0$' },
];

const kumeProblem: Lesson = {
  id: 'tyt-kume-problem',
  goal: 'İki ve üç kümeli Venn problemlerinde "en az biri", "yalnız biri", "hiçbiri" gibi soruları şemaya sayı yazarak çözebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `$30$ kişilik bir sınıfta $18$ öğrenci çay, $15$ öğrenci kahve seviyor. $18 + 15 = 33$ eder; sınıf mevcudundan fazla!\n\nDemek ki bazı öğrenciler iki içeceği de seviyor. Bu tür soruları Venn şemasına sayı yazarak çözersin.`,
      viz: {
        t: 'numline',
        min: 0,
        max: 36,
        step: 3,
        jumps: [
          { from: 0, to: 18, label: '18 çay', tone: 'info' },
          { from: 18, to: 33, label: '15 kahve', tone: 'ok' },
        ],
        marks: [{ x: 30, tone: 'err' }],
        tickText: [{ x: 30, s: '30 kişi' }],
        ranges: [{ from: 30, to: 33, tone: 'err' }],
      },
    },
    {
      k: 'explain',
      text: `Venn şemasının her bölgesine **o bölgedeki kişi sayısını** yaz. İçten dışa doldur: önce kesişim, sonra "yalnız" bölgeler, en son dışarısı.\n\nÖrnekte herkes en az birini seviyorsa ikisini sevenler $33 - 30 = 3$ kişidir. Yalnız çay $18 - 3 = 15$, yalnız kahve $15 - 3 = 12$.`,
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 1, max: 4, value: 4 },
        view: (v) => {
          const regions: Record<string, string> = {};
          for (const f of FILL.slice(0, v)) for (const [k, x] of Object.entries(f)) if (k !== 'shade' && k !== 'say') regions[k] = x as string;
          return { t: 'venn', sets: ['Ç', 'K'], regions, shade: FILL[v - 1].shade };
        },
        caption: (v) => FILL[v - 1].say,
        play: true,
      },
      rule: `Venn problemlerinde önce kesişimi yaz, sonra içten dışa doğru ilerle.`,
    },
    {
      k: 'explain',
      text: `Sorudaki sözlerin şemadaki karşılığını bil. En çok karışan ikisi: "en az biri" ortak bölgeyi içerir, "yalnız biri" içermez.`,
      viz: {
        t: 'table',
        head: ['Söz', 'Küme'],
        rows: [
          ['İkisini birden', '$A ∩ B$'],
          ['Yalnız $A$', '$A - B$'],
          ['En az birini', '$A ∪ B$'],
          ['Yalnız birini', '$(A - B) ∪ (B - A)$'],
          ['Hiçbirini', `$(A ∪ B)'$`],
          ['En çok birini', `$(A ∩ B)'$`],
        ],
      },
      rule: `"En az biri": $A ∪ B$. "Yalnız biri": kesişim dışındaki iki bölge. "Hiçbiri": $(A ∪ B)'$`,
    },
    {
      k: 'quiz',
      text: `Şemadaki sayılar kişi sayılarıdır. Kümelerden **yalnız birinde** olan kaç kişi vardır?`,
      viz: { t: 'venn', sets: ['A', 'B'], regions: { a: '7', ab: '4', b: '9', out: '5' } },
      options: ['$16$', '$20$', '$11$', '$13$', '$25$'],
      answer: 0,
      why: `Yalnız birinde olanlar kesişim dışındaki iki bölgedir: $7 + 9 = 16$. $20$ ise en az birinde olanların sayısıdır; ortak bölgedeki $4$ kişi de ona dahildir.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `"Çay sevenler $18$ kişi" ile "yalnız çay sevenler $18$ kişi" farklı bilgilerdir.\n\n"Çay sevenler" kahveyi de sevenleri içerir. Bu $18$'i tek bölgeye yazma; çay dairesinin tamamına dağıt: yalnız çay $+$ ikisi birden $= 18$.`,
      viz: { t: 'venn', sets: ['Ç', 'K'], regions: { a: '15', ab: '3', b: '12' }, shade: ['a', 'ab'] },
    },
    {
      k: 'example',
      text: `$40$ kişilik bir grupta $22$ kişi yüzme, $17$ kişi tenis biliyor. $8$ kişi ikisini de bilmiyor. İkisini birden bilen kaç kişidir?`,
      viz: { t: 'venn', sets: ['Y', 'T'], regions: { ab: 'x', out: '8' }, shade: ['ab'] },
      lines: ['En az birini bilenler: $40 - 8 = 32$ kişi. Bu sayı $s(Y ∪ T)$\'dir.', 'Formül: $s(Y ∪ T) = s(Y) + s(T) - s(Y ∩ T)$', '$32 = 22 + 17 - x$', '$x = 39 - 32 = 7$ kişi', 'Denetle: yalnız yüzme $15$, yalnız tenis $10$, ikisi $7$, hiçbiri $8$. Toplam $40$.'],
    },
    {
      k: 'input',
      text: `Bir sınıfta $35$ öğrenci var. $20$'si matematik, $18$'i fizik kursuna gidiyor. $9$ öğrenci iki kursa da gidiyor. Hiçbir kursa gitmeyen kaç öğrenci vardır?`,
      viz: { t: 'venn', sets: ['M', 'F'], regions: { ab: '9', out: '?' }, shade: ['out'] },
      answer: 6,
      hints: ['Önce en az bir kursa gidenleri bul: $s(M ∪ F) = s(M) + s(F) - s(M ∩ F)$', 'En az bir kursa gidenler: $20 + 18 - 9 = 29$. Gerisi hiçbir kursa gitmez.'],
      solution: `$s(M ∪ F) = 20 + 18 - 9 = 29$. Hiçbirine gitmeyen: $35 - 29 = 6$ öğrenci.`,
    },
    {
      k: 'explain',
      text: `Üç kümeli şemada $8$ bölge vardır: ortada üçünün ortağı, çevresinde ikili ortaklar, dışta "yalnız" bölgeler ve en dışta hiçbiri.\n\n$$s(A ∪ B ∪ C) = s(A) + s(B) + s(C) - s(A ∩ B) - s(A ∩ C) - s(B ∩ C) + s(A ∩ B ∩ C)$$\n\nOrtadaki bölge üç kez eklenip üç kez çıkarılır; bu yüzden bir kez geri eklenir.`,
      viz: { t: 'venn', sets: ['A', 'B', 'C'], regions: { a: '5', b: '4', c: '6', ab: '2', ac: '3', bc: '1', abc: '2', out: '7' } },
      rule: `$s(A ∪ B ∪ C) = s(A) + s(B) + s(C) - s(A ∩ B) - s(A ∩ C) - s(B ∩ C) + s(A ∩ B ∩ C)$`,
    },
    {
      k: 'example',
      text: `Önceki şemayı kullan. $s(A)$ kaçtır? Yalnız bir kümede ve en az iki kümede kaç kişi var?`,
      viz: { t: 'venn', sets: ['A', 'B', 'C'], regions: { a: '5', b: '4', c: '6', ab: '2', ac: '3', bc: '1', abc: '2', out: '7' } },
      lines: ['$s(A)$: $A$ dairesindeki bütün bölgeler: $5 + 2 + 3 + 2 = 12$', 'Yalnız bir kümede olanlar dış bölgelerdir: $5 + 4 + 6 = 15$', 'En az iki kümede olanlar: ikili ortaklar ve orta: $2 + 3 + 1 + 2 = 8$', 'Hiçbirinde olmayan: $7$. Toplam: $15 + 8 + 7 = 30$'],
    },
    {
      k: 'quiz',
      text: `$50$ kişinin her biri İngilizce, Almanca ve Fransızcadan en az birini biliyor. $30$ kişi İngilizce, $20$ kişi Almanca, $15$ kişi Fransızca biliyor. İngilizce ve Almancayı $8$, İngilizce ve Fransızcayı $6$, Almanca ve Fransızcayı $5$ kişi biliyor. Üç dili de bilen kaç kişidir?`,
      options: ['$2$', '$4$', '$6$', '$8$', '$19$'],
      answer: 1,
      why: `Formül: $50 = 30 + 20 + 15 - 8 - 6 - 5 + x$. Sağ taraf $46 + x$ olur. Buradan $x = 4$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1880',
      who: 'John Venn',
      viz: { t: 'venn', sets: ['A', 'B'], regions: { a: 'yalnız A', ab: 'ikisi de', b: 'yalnız B', out: 'hiçbiri' }, shade: ['ab'] },
      text: `John Venn, mantık derslerinde önermeleri ve kümeleri kesişen dairelerle çizdi. Her bölgeye bir durum düştü: "ikisi de", "yalnız biri", "hiçbiri".\n\nBugün sayma problemlerinin çoğu bu şemayla kurulur.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Anket şirketleri "Hangi sosyal medya uygulamalarını kullanıyorsun?" sorusunun sonuçlarını Venn şemasıyla gösterir. Birden çok uygulama seçenler ortak bölgelere düşer.\n\nBir hastane "hem ateşi hem öksürüğü olan hasta" sayısını bulurken de aynı hesabı yapar.`,
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Şemayı içten dışa doldur: önce kesişim.\n- $s(A ∪ B) = s(A) + s(B) - s(A ∩ B)$; hiçbiri $=$ toplam $- s(A ∪ B)$\n- Üç kümede ortadaki bölge bir kez geri eklenir.\n\nKarıştırma: "$A$'yı seçenler" ortak bölgeyi içerir, "yalnız $A$'yı seçenler" içermez.`,
    },
  ],
  gens: [
    // two sets in words
    (r, lv) => {
      const [p, q, P, Q] = r.pick(PAIRS);
      const y = r.int(2, 9);
      if (lv === 3) {
        // s(A) = 2·s(B)
        const sb = y + r.int(3, 8);
        const sa = 2 * sb;
        const w = r.int(1, 8);
        const n = sa + sb - y + w;
        return numQ({
          text: `$${n}$ kişilik bir grupta ${p} bilenlerin sayısı ${q} bilenlerin $2$ katıdır. $${y}$ kişi ikisini de biliyor, $${w}$ kişi hiçbirini bilmiyor. Yalnız ${p} bilen kaç kişidir?`,
          ans: sa - y,
          wrong: [sa, sb - y, sb, n - w - y],
          sol: [`${cap(q)} bilenler $x$ olsun; ${p} bilenler $2x$.`, `En az birini bilenler: $${n} - ${w} = ${n - w}$`, `$${n - w} = 2x + x - ${y}$, yani $3x = ${n - w + y}$ ve $x = ${sb}$`, `${cap(p)} bilenler: $${sa}$. Yalnız ${p}: $${sa} - ${y} = ${sa - y}$`],
          viz: { t: 'venn', sets: [P, Q], regions: { ab: String(y), out: String(w) } },
        });
      }
      const a = y + r.int(3, 12);
      const b = y + r.int(3, 12);
      if (lv === 1) {
        const n = a + b - y;
        return numQ({
          text: `$${n}$ kişinin her biri ${p} ve ${q} etkinliklerinden en az birine katılıyor. ${cap(p)} etkinliğine $${a}$, ${q} etkinliğine $${b}$ kişi katılıyor. İkisine birden katılan kaç kişidir?`,
          ans: y,
          wrong: [a + b, n - a, n - b, a + b - y],
          sol: [`Herkes en az birine katıldığı için $s(${P} ∪ ${Q}) = ${n}$`, `$${n} = ${a} + ${b} - x$`, `$x = ${a + b} - ${n} = ${y}$`],
        });
      }
      const w = r.int(2, 9);
      const n = a + b - y + w;
      return numQ({
        text: `$${n}$ kişilik bir grupta $${a}$ kişi ${p}, $${b}$ kişi ${q} seviyor. $${w}$ kişi ikisini de sevmiyor. Bunlardan **yalnız birini** seven kaç kişidir?`,
        ans: a + b - 2 * y,
        wrong: [a + b - y, a + b, y, n - w - y + y, a - y],
        sol: [`En az birini sevenler: $${n} - ${w} = ${n - w}$`, `İkisini sevenler: $${a} + ${b} - ${n - w} = ${y}$`, `Yalnız biri: $${n - w} - ${y} = ${a + b - 2 * y}$`],
      });
    },
    // three sets: read the diagram
    (r, lv) => {
      const v: Record<string, number> = {};
      for (const k of KEYS3) v[k] = r.int(k === 'abc' ? 1 : 2, k.length === 1 || k === 'out' ? 9 : 5);
      const reg: Record<string, string> = {};
      for (const k of KEYS3) reg[k] = String(v[k]);
      const sum = (ks: string[]) => ks.reduce((t, k) => t + v[k], 0);
      if (lv === 1) {
        const S = r.pick(['A', 'B', 'C']);
        const ks = KEYS3.filter((k) => k !== 'out' && k.includes(S.toLowerCase()));
        return numQ({
          text: `Şemadaki sayılar kişi sayılarıdır. $s(${S})$ kaçtır?`,
          viz: { t: 'venn', sets: ['A', 'B', 'C'], regions: reg },
          ans: sum(ks),
          wrong: [v[S.toLowerCase()], sum(ks) - v.abc, sum(ks) + v.out, sum(ks.slice(0, 3))],
          sol: [`$${S}$ dairesinin içindeki dört bölgeyi topla.`, `$${ks.map((k) => v[k]).join(' + ')} = ${sum(ks)}$`],
        });
      }
      if (lv === 2) {
        if (r.bool()) {
          const ks = ['ab', 'ac', 'bc', 'abc'];
          return numQ({
            text: `Şemadaki sayılar kişi sayılarıdır. **En az iki** kümede olan kaç kişi vardır?`,
            viz: { t: 'venn', sets: ['A', 'B', 'C'], regions: reg },
            ans: sum(ks),
            wrong: [sum(['ab', 'ac', 'bc']), sum(['a', 'b', 'c']), v.abc, sum(ks) + v.abc],
            sol: ['En az iki kümede: ikili ortak bölgeler ve orta.', `$${ks.map((k) => v[k]).join(' + ')} = ${sum(ks)}$`],
          });
        }
        return numQ({
          text: `Şemadaki sayılar kişi sayılarıdır. $s(A ∩ B)$ kaçtır?`,
          viz: { t: 'venn', sets: ['A', 'B', 'C'], regions: reg },
          ans: v.ab + v.abc,
          wrong: [v.ab, v.abc, v.ab + v.abc + v.ac + v.bc, v.a + v.b + v.ab],
          sol: ['$A ∩ B$: hem $A$ hem $B$ dairesinde kalan bölgeler. Orta da buna dahildir.', `$${v.ab} + ${v.abc} = ${v.ab + v.abc}$`],
        });
      }
      // one region is unknown; s(A) is given
      const hid = r.pick(['a', 'ab', 'ac', 'abc']);
      const reg3 = { ...reg, [hid]: 'x' };
      const sA = sum(['a', 'ab', 'ac', 'abc']);
      const ans = sum(['a', 'b', 'c']);
      return numQ({
        text: `Şemadaki sayılar kişi sayılarıdır ve $s(A) = ${sA}$. Kümelerden **yalnız birinde** olan kaç kişi vardır?`,
        viz: { t: 'venn', sets: ['A', 'B', 'C'], regions: reg3 },
        ans,
        wrong: [ans - v[hid] + (hid === 'a' ? 0 : v[hid]), sum(['b', 'c']), sum(KEYS3.filter((k) => k !== 'out')), ans + v.out],
        sol: [`$A$ dairesi: $${['a', 'ab', 'ac', 'abc'].map((k) => (k === hid ? 'x' : v[k])).join(' + ')} = ${sA}$`, `$x = ${v[hid]}$`, `Yalnız bir kümede: $${v.a} + ${v.b} + ${v.c} = ${ans}$`],
      });
    },
    // three sets with the formula
    (r, lv) => {
      const v: Record<string, number> = {};
      for (const k of KEYS3) v[k] = r.int(k === 'abc' ? 1 : 2, k.length === 1 ? 12 : k === 'out' ? 0 : 6);
      const sA = v.a + v.ab + v.ac + v.abc;
      const sB = v.b + v.ab + v.bc + v.abc;
      const sC = v.c + v.ac + v.bc + v.abc;
      const AB = v.ab + v.abc;
      const AC = v.ac + v.abc;
      const BC = v.bc + v.abc;
      const n = sA + sB + sC - AB - AC - BC + v.abc;
      const given = `$s(A) = ${sA}$, $s(B) = ${sB}$, $s(C) = ${sC}$, $s(A ∩ B) = ${AB}$, $s(A ∩ C) = ${AC}$, $s(B ∩ C) = ${BC}$`;
      if (lv === 1) {
        return numQ({
          text: `${given} ve $s(A ∩ B ∩ C) = ${v.abc}$ ise $s(A ∪ B ∪ C)$ kaçtır?`,
          ans: n,
          wrong: [n - v.abc, sA + sB + sC, n - 2 * v.abc, sA + sB + sC - AB - AC - BC - v.abc],
          sol: ['$s(A ∪ B ∪ C) = s(A) + s(B) + s(C) - s(A ∩ B) - s(A ∩ C) - s(B ∩ C) + s(A ∩ B ∩ C)$', `$= ${sA + sB + sC} - ${AB + AC + BC} + ${v.abc} = ${n}$`],
        });
      }
      if (lv === 2) {
        return numQ({
          text: `${given} ve $s(A ∪ B ∪ C) = ${n}$ ise $s(A ∩ B ∩ C)$ kaçtır?`,
          ans: v.abc,
          wrong: [n - (sA + sB + sC - AB - AC - BC) + 1, AB + AC + BC - v.abc, sA + sB + sC - n, v.abc + 2],
          sol: [`$${n} = ${sA} + ${sB} + ${sC} - ${AB} - ${AC} - ${BC} + x$`, `$${n} = ${sA + sB + sC - AB - AC - BC} + x$`, `$x = ${v.abc}$`],
        });
      }
      // exactly two: S = e1 + 2·e2 + 3·e3 and n = e1 + e2 + e3
      const e2 = v.ab + v.ac + v.bc;
      const e3 = v.abc;
      const S = sA + sB + sC;
      return numQ({
        text: `$${n}$ kişinin her biri A, B, C kurslarından en az birine gidiyor. A kursuna $${sA}$, B kursuna $${sB}$, C kursuna $${sC}$ kişi gidiyor. Üç kursa da $${e3}$ kişi gidiyor. **Yalnız iki** kursa giden kaç kişidir?`,
        ans: e2,
        wrong: [S - n, S - n - e3, e2 + e3, n - e2 - e3],
        sol: ['Bir kursa giden $1$ kez, iki kursa giden $2$ kez, üç kursa giden $3$ kez sayılır.', `$${sA} + ${sB} + ${sC} = ${S}$ ve kişi sayısı $${n}$`, `Fazladan sayılan: $${S} - ${n} = ${S - n}$. Bunu yalnız iki kursa gidenler $1$, üçüne gidenler $2$ kez yapar.`, `$x + 2 \\cdot ${e3} = ${S - n}$, yani $x = ${e2}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Sıralı ikili ve kartezyen çarpım
const pairTex = (a: number, b: number) => `(${tex(a)}, ${tex(b)})`;

const kartezyen: Lesson = {
  id: 'tyt-kartezyen',
  goal: 'Sıralı ikililerin eşitliğini kullanabilir, iki kümenin kartezyen çarpımını yazıp eleman sayısını bulabilir ve grafiğini çizebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Sinema biletinde "F sırası, 7 numara" yazar. "7 sırası, F numara" diye bir koltuk yoktur.\n\nİki bilgi birlikte bir yeri gösterir ve **sıraları önemlidir**. Koordinat düzlemindeki $(2, 5)$ ile $(5, 2)$ de farklı noktalardır.`,
      viz: { t: 'grid', w: 10, h: 6, cells: [[6, 5, 'acc']], note: 'F sırası, 7 numara: tek bir koltuk' },
    },
    {
      k: 'explain',
      text: `Sırası önemli olan iki elemana **sıralı ikili** denir: $(a, b)$. $a$ birinci bileşen, $b$ ikinci bileşendir.\n\nİki sıralı ikili, bileşenleri sırasıyla eşitse eşittir: $(a, b) = (c, d)$ ise $a = c$ ve $b = d$.\n\n$a ≠ b$ ise $(a, b) ≠ (b, a)$ olur.`,
      viz: {
        t: 'geo',
        pts: { P: [2, 5], Q: [5, 2] },
        axes: true,
        texts: [
          { at: [2.4, 5.5], s: '(2, 5)' },
          { at: [5.4, 2.5], s: '(5, 2)' },
        ],
        ptTone: { P: 'acc', Q: 'info' },
        noName: ['P', 'Q'],
      },
      rule: `$(a, b) = (c, d)$ ise $a = c$ ve $b = d$. Sıralı ikilide sıra önemlidir.`,
    },
    {
      k: 'quiz',
      text: `$(a + 1, 4) = (5, b - 2)$ ise $a + b$ kaçtır?`,
      viz: {
        t: 'table',
        head: ['', '1. bileşen', '2. bileşen'],
        rows: [
          ['Sol ikili', { s: '$a + 1$', tone: 'warn' }, '$4$'],
          ['Sağ ikili', '$5$', { s: '$b - 2$', tone: 'warn' }],
        ],
      },
      options: ['$8$', '$10$', '$12$', '$6$', '$4$'],
      answer: 1,
      why: `Birinci bileşenler eşit: $a + 1 = 5$, $a = 4$. İkinci bileşenler eşit: $4 = b - 2$, $b = 6$. $a + b = 10$.`,
    },
    {
      k: 'explain',
      text: `$A$'dan bir eleman ve $B$'den bir eleman alınarak kurulan bütün sıralı ikililerin kümesine **kartezyen çarpım** denir: $A × B$, "A çarpı B" diye okunur.\n\n$A = \\{1, 2\\}$ ve $B = \\{x, y, z\\}$ ise tabloda $A × B$'nin $6$ elemanı görülür.`,
      viz: {
        t: 'table',
        head: ['$×$', '$x$', '$y$', '$z$'],
        rows: [
          ['$1$', '$(1, x)$', '$(1, y)$', '$(1, z)$'],
          ['$2$', '$(2, x)$', '$(2, y)$', '$(2, z)$'],
        ],
      },
      rule: `$A × B = \\{(a, b) \\mid a ∈ A, b ∈ B\\}$`,
    },
    {
      k: 'explain',
      text: `Tabloda her satır $A$'nın bir elemanı, her sütun $B$'nin bir elemanıdır. Hücre sayısı satır sayısı ile sütun sayısının çarpımıdır:\n\n$$s(A × B) = s(A) \\cdot s(B)$$\n\nSürgüyle $s(A)$'yı değiştir; $s(B) = 3$ sabit.`,
      viz: {
        t: 'dyn',
        param: { label: 's(A)', min: 1, max: 6, value: 2 },
        view: (v) => ({ t: 'array', rows: v, cols: 3 }),
        caption: (v) => `$s(A × B) = ${v} \\cdot 3 = ${3 * v}$`,
        play: true,
      },
      rule: `$s(A × B) = s(A) \\cdot s(B)$`,
    },
    {
      k: 'quiz',
      text: `$s(A) = 4$ ve $s(B) = 5$ ise $s(A × B) + s(B × A)$ kaçtır?`,
      options: ['$20$', '$40$', '$9$', '$18$', '$25$'],
      answer: 1,
      why: `$s(A × B) = 4 \\cdot 5 = 20$ ve $s(B × A) = 5 \\cdot 4 = 20$. Toplam $40$. $9$ yanıtı çarpmak yerine toplayınca çıkar.`,
    },
    {
      k: 'explain',
      text: `$A × B$'nin her elemanı koordinat düzleminde bir noktadır: birinci bileşen yatay eksende, ikinci bileşen dikey eksende okunur.\n\n$A = \\{1, 2, 3\\}$ ve $B = \\{1, 2\\}$ için $A × B$ grafiği $6$ noktadan oluşur.`,
      viz: {
        t: 'geo',
        pts: { P1: [1, 1], P2: [2, 1], P3: [3, 1], P4: [1, 2], P5: [2, 2], P6: [3, 2] },
        axes: true,
        ptTone: { P1: 'acc', P2: 'acc', P3: 'acc', P4: 'acc', P5: 'acc', P6: 'acc' },
        noName: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'],
        note: 'A × B grafiği: 3 · 2 = 6 nokta',
      },
    },
    {
      k: 'example',
      text: `$A = \\{1, 2, 3\\}$ ve $B = \\{2, 3, 4\\}$ olsun. $A × B$'nin kaç elemanında birinci bileşen ikinci bileşenden küçüktür?`,
      viz: {
        t: 'geo',
        pts: { O: [0, 0], T: [4.5, 4.5], P1: [1, 2], P2: [1, 3], P3: [1, 4], P4: [2, 3], P5: [2, 4], P6: [3, 4], Q1: [2, 2], Q2: [3, 2], Q3: [3, 3] },
        axes: true,
        segs: [{ s: 'OT', dash: true, tone: 'dim' }],
        ptTone: { P1: 'acc', P2: 'acc', P3: 'acc', P4: 'acc', P5: 'acc', P6: 'acc' },
        texts: [{ at: [4.7, 3.9], s: 'y = x', tone: 'dim' }],
        hide: ['O', 'T'],
        noName: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'Q1', 'Q2', 'Q3'],
      },
      lines: ['$s(A × B) = 3 \\cdot 3 = 9$ ikili var.', 'Birinci bileşen $1$: $(1, 2)$, $(1, 3)$, $(1, 4)$; üçü de uygun.', 'Birinci bileşen $2$: $(2, 3)$ ve $(2, 4)$ uygun.', 'Birinci bileşen $3$: yalnız $(3, 4)$ uygun.', 'Toplam: $3 + 2 + 1 = 6$ ikili'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `$A × B$ ile $B × A$ genelde farklı kümelerdir: $(1, x) ∈ A × B$ ama $(1, x) ∉ B × A$. Eleman sayıları ise aynıdır.\n\nKümelerden biri boşsa çarpım da boştur: $A × ∅ = ∅$. İkilinin bir bileşeni için seçilecek eleman yoktur.`,
      viz: {
        t: 'geo',
        pts: { P1: [1, 3], P2: [1, 4], P3: [1, 5], P4: [2, 3], P5: [2, 4], P6: [2, 5], Q1: [3, 1], Q2: [4, 1], Q3: [5, 1], Q4: [3, 2], Q5: [4, 2], Q6: [5, 2] },
        axes: true,
        ptTone: { P1: 'info', P2: 'info', P3: 'info', P4: 'info', P5: 'info', P6: 'info', Q1: 'vio', Q2: 'vio', Q3: 'vio', Q4: 'vio', Q5: 'vio', Q6: 'vio' },
        texts: [
          { at: [1.5, 5.8], s: 'A × B', tone: 'info' },
          { at: [4, 2.8], s: 'B × A', tone: 'vio' },
        ],
        noName: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6'],
        note: 'A = {1, 2}, B = {3, 4, 5}: ikisinde de 6 nokta',
      },
      rule: `$A × B$ ile $B × A$ farklı olabilir ama $s(A × B) = s(B × A)$. Ayrıca $A × ∅ = ∅$`,
    },
    {
      k: 'input',
      text: `$s(A × B) = 12$ ve $s(A × A) = 9$ ise $s(B × B)$ kaçtır?`,
      answer: 16,
      hints: ['$s(A × A) = s(A) \\cdot s(A) = 9$. Buradan $s(A)$ bulunur.', '$s(A) = 3$. Şimdi $3 \\cdot s(B) = 12$ eşitliğinden $s(B)$ bulunur.'],
      solution: `$s(A) \\cdot s(A) = 9$ ise $s(A) = 3$. $3 \\cdot s(B) = 12$ ise $s(B) = 4$. $s(B × B) = 4 \\cdot 4 = 16$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1637',
      who: 'René Descartes',
      viz: {
        t: 'geo',
        pts: { P: [3, 2], X: [3, 0], Y: [0, 2] },
        axes: true,
        segs: [
          { s: 'PX', dash: true, tone: 'dim' },
          { s: 'PY', dash: true, tone: 'dim' },
        ],
        ptTone: { P: 'acc' },
        texts: [{ at: [3.7, 2.4], s: '(3, 2)', tone: 'acc' }],
        hide: ['X', 'Y'],
        noName: ['P'],
      },
      text: `Hollanda'da yaşayan René Descartes, bir noktanın yerini iki sayıyla gösterdi. Bu iki sayı bir sıralı ikilidir. Aynı fikri Fermat da bulmuştu.\n\n"Kartezyen" adı Descartes'tan gelir: Latince adı Cartesius'tur.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Satranç tahtasındaki her kare bir sıralı ikilidir: harf sütunu, rakam satırı gösterir. Sütunlar $8$, satırlar $8$ tane: $8 \\cdot 8 = 64$ kare.\n\nBir giyim mağazasında $4$ renk ve $5$ beden varsa $4 \\cdot 5 = 20$ farklı ürün kodu gerekir.`,
      viz: { t: 'grid', w: 8, h: 8, cells: [[4, 3, 'acc']], note: 'e4 karesi: (e, 4) sıralı ikilisi' },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $(a, b) = (c, d)$ ise $a = c$ ve $b = d$. Sıra önemlidir.\n- $A × B$: $(a, b)$ ikililerinin kümesi; $s(A × B) = s(A) \\cdot s(B)$\n- Grafikte her ikili bir noktadır.\n\nKarıştırma: $A × B$ ile $B × A$ farklı kümelerdir; eleman sayıları aynıdır.`,
    },
  ],
  gens: [
    // number of elements of products
    (r, lv) => {
      if (lv === 1) {
        const m = r.int(2, 8);
        const n = r.int(2, 8);
        if (r.bool()) {
          return numQ({
            text: `$s(A) = ${m}$ ve $s(B) = ${n}$ ise $s(A × B)$ kaçtır?`,
            ans: m * n,
            wrong: [m + n, m * m, n * n, 2 * m * n],
            sol: [`$s(A × B) = s(A) \\cdot s(B) = ${m} \\cdot ${n} = ${m * n}$`],
          });
        }
        return numQ({
          text: `$s(A) = ${m}$ ve $s(B) = ${n}$ ise $s(A × A) + s(B × B)$ kaçtır?`,
          ans: m * m + n * n,
          wrong: [2 * m * n, (m + n) * (m + n), 2 * (m + n), m * n],
          sol: [`$s(A × A) = ${m} \\cdot ${m} = ${m * m}$`, `$s(B × B) = ${n} \\cdot ${n} = ${n * n}$`, `Toplam: $${m * m + n * n}$`],
        });
      }
      if (lv === 2) {
        const m = r.int(2, 7);
        const n = r.int(2, 9);
        return numQ({
          text: `$s(A × B) = ${m * n}$ ve $s(A × A) = ${m * m}$ ise $s(B × B)$ kaçtır?`,
          ans: n * n,
          wrong: [n, m * n, m * n - m * m, 2 * n],
          sol: [`$s(A) \\cdot s(A) = ${m * m}$ ise $s(A) = ${m}$`, `$${m} \\cdot s(B) = ${m * n}$ ise $s(B) = ${n}$`, `$s(B × B) = ${n} \\cdot ${n} = ${n * n}$`],
        });
      }
      const k = r.int(1, 4);
      const a = k + r.int(1, 5);
      const b = k + r.int(1, 5);
      if (r.bool()) {
        return numQ({
          text: `$s(A) = ${a}$, $s(B) = ${b}$ ve $s(A ∩ B) = ${k}$ ise $s((A ∪ B) × (A ∩ B))$ kaçtır?`,
          ans: (a + b - k) * k,
          wrong: [(a + b) * k, a * b, (a + b - k) * (a + b - k), a + b],
          sol: [`$s(A ∪ B) = ${a} + ${b} - ${k} = ${a + b - k}$`, `$s((A ∪ B) × (A ∩ B)) = ${a + b - k} \\cdot ${k} = ${(a + b - k) * k}$`],
        });
      }
      return numQ({
        text: `$s(A) = ${a}$, $s(B) = ${b}$ ve $s(A ∩ B) = ${k}$ ise $s((A - B) × (B - A))$ kaçtır?`,
        ans: (a - k) * (b - k),
        wrong: [a * b, a * b - k, (a - k) * b, (a + b - k) * k],
        sol: [`$s(A - B) = ${a} - ${k} = ${a - k}$ ve $s(B - A) = ${b} - ${k} = ${b - k}$`, `$s((A - B) × (B - A)) = ${a - k} \\cdot ${b - k} = ${(a - k) * (b - k)}$`],
      });
    },
    // equal ordered pairs
    (r, lv) => {
      if (lv === 1) {
        const a = r.int(1, 9);
        const b = r.int(1, 9);
        const p = r.int(1, 6);
        const s = r.int(1, 6);
        const q = b - s;
        return numQ({
          text: `$(a + ${p}, ${tex(q)}) = (${a + p}, b - ${s})$ ise $a \\cdot b$ kaçtır?`,
          ans: a * b,
          wrong: [a + b, a * (q + s + s), (a + 2 * p) * b, (a + p) * b],
          sol: [`Birinci bileşenler: $a + ${p} = ${a + p}$, yani $a = ${a}$`, `İkinci bileşenler: $${tex(q)} = b - ${s}$, yani $b = ${b}$`, `$a \\cdot b = ${a * b}$`],
        });
      }
      if (lv === 2) {
        const a = r.int(2, 8);
        const k = r.int(2, 3);
        const p = r.int(1, 5);
        const rr = a * (k - 1) - p;
        const b = r.int(2, 8);
        const m = r.int(2, 3);
        const q = r.int(1, 5);
        const s = b * (m - 1) - q;
        return numQ({
          text: `$(${poly([k, -p], 'a')}, b + ${q}) = (a ${sgn(rr)}, ${poly([m, -s], 'b')})$ ise $a + b$ kaçtır?`,
          ans: a + b,
          positive: false,
          wrong: [a - b, a + b + 2, b, a],
          sol: [`Birinci bileşenler: $${poly([k, -p], 'a')} = a ${sgn(rr)}$, ${k - 1 === 1 ? `yani $a = ${a}$` : `yani $${k - 1}a = ${rr + p}$ ve $a = ${a}$`}`, `İkinci bileşenler: $b + ${q} = ${poly([m, -s], 'b')}$, ${m - 1 === 1 ? `yani $b = ${b}$` : `yani $${m - 1}b = ${q + s}$ ve $b = ${b}$`}`, `$a + b = ${a + b}$`],
        });
      }
      // a chain: the second pair gives b, then the first gives a
      const b = r.int(2, 8);
      const k = r.int(2, 4);
      const q = r.int(1, 5);
      const c = k * b + q;
      const p = r.int(1, 5);
      const rr = r.int(1, 5);
      const a = b + rr + p;
      return numQ({
        text: `$(a - ${p}, ${k}b + ${q}) = (b + ${rr}, ${c})$ ise $a \\cdot b$ kaçtır?`,
        ans: a * b,
        wrong: [a + b, (b + rr - p) * b, a * (b + 1), (a - p) * b],
        sol: [`İkinci bileşenler: $${k}b + ${q} = ${c}$, yani $b = ${b}$`, `Birinci bileşenler: $a - ${p} = b + ${rr} = ${b + rr}$, yani $a = ${a}$`, `$a \\cdot b = ${a} \\cdot ${b} = ${a * b}$`],
      });
    },
    // which pair is (not) in the product?
    (r, lv) => {
      const pool = range(1, 9);
      let A: number[];
      let B: number[];
      if (lv === 1) {
        const sh = r.shuffle(pool);
        A = sorted(sh.slice(0, 3));
        B = sorted(sh.slice(3, 6));
      } else {
        const sh = r.shuffle(pool);
        const common = sh.slice(0, 2);
        A = sorted([...common, sh[2]]);
        B = sorted([...common, sh[3], sh[4]]);
      }
      const inAB = (x: number, y: number) => A.includes(x) && B.includes(y);
      const inBA = (x: number, y: number) => B.includes(x) && A.includes(y);
      const all: [number, number][] = [];
      for (const x of pool) for (const y of pool) all.push([x, y]);
      const show = ([x, y]: [number, number]) => `$${pairTex(x, y)}$`;
      const head = `$A = ${setTex(A)}$ ve $B = ${setTex(B)}$ olsun.`;
      if (lv === 3) {
        const yes = r.shuffle(all.filter(([x, y]) => inAB(x, y) && inBA(x, y)));
        const typical = r.shuffle(all.filter(([x, y]) => inAB(x, y) !== inBA(x, y)));
        const right = yes[0];
        return mcq({
          text: `${head} Aşağıdakilerden hangisi $(A × B) ∩ (B × A)$ kümesinin elemanıdır?`,
          right: show(right),
          wrong: typical.slice(0, 4).map(show),
          sol: ['İkili iki çarpımda da olmalı: iki bileşeni de hem $A$\'da hem $B$\'de bulunmalı.', `$A ∩ B = ${setTex(A.filter((x) => B.includes(x)))}$`, `Bileşenleri bu kümeden olan tek şık: ${show(right)}`],
        });
      }
      if (lv === 1) {
        const right = r.pick(all.filter(([x, y]) => inAB(x, y)));
        const rev = all.filter(([x, y]) => inBA(x, y) && !inAB(x, y));
        const other = all.filter(([x, y]) => !inAB(x, y) && !inBA(x, y) && (A.includes(x) || B.includes(y)));
        const wrong = [...r.shuffle(rev).slice(0, 2), ...r.shuffle(other).slice(0, 2)];
        return mcq({
          text: `${head} Aşağıdakilerden hangisi $A × B$ kümesinin elemanıdır?`,
          right: show(right),
          wrong: wrong.map(show),
          sol: ['$A × B$ elemanında birinci bileşen $A$\'dan, ikinci bileşen $B$\'den gelir.', `${show(right)}: $${right[0]} ∈ A$ ve $${right[1]} ∈ B$`, 'Ters çevrilmiş ikililer $B × A$\'nın elemanıdır, $A × B$\'nin değil.'],
        });
      }
      // level 2: four pairs are in A × B, one is not
      const not = r.pick(all.filter(([x, y]) => inBA(x, y) && !inAB(x, y)));
      const yes = r.shuffle(all.filter(([x, y]) => inAB(x, y))).slice(0, 4);
      return mcq({
        text: `${head} Aşağıdakilerden hangisi $A × B$ kümesinin elemanı **değildir**?`,
        right: show(not),
        wrong: yes.map(show),
        sol: ['$A × B$ elemanında birinci bileşen $A$\'dan, ikinci bileşen $B$\'den gelir.', `${show(not)}: ${A.includes(not[0]) ? `$${not[1]} ∉ B$` : `$${not[0]} ∉ A$`}`, 'Bu ikili $B × A$\'nın elemanıdır.'],
      });
    },
  ],
};

export default [kume, altKume, kumeIslem, kumeProblem, kartezyen] satisfies Lesson[];
