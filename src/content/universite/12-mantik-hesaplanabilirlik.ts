// Üniversite · Mantık ve hesaplanabilirlik
import type { Cell, Lesson, TableViz } from '../types';
import { mcq, numQ } from '../../core/q';
import { comb, tex } from '../../core/num';

// ---------------------------------------------------------------- helpers
/** wrong options that differ from the right one and from each other, filled from `pad` up to 4 */
function four(right: string, cands: string[], pad: string[] = []): string[] {
  const seen = new Set<string>([right]);
  const out: string[] = [];
  for (const c of [...cands, ...pad]) {
    if (out.length >= 4) break;
    if (seen.has(c)) continue;
    seen.add(c);
    out.push(c);
  }
  return out;
}

type B3 = (p: boolean, q: boolean, r: boolean) => boolean;
const imp = (a: boolean, b: boolean) => !a || b;
const ROWS: [boolean, boolean, boolean][] = [];
for (const p of [true, false]) for (const q of [true, false]) for (const r of [true, false]) ROWS.push([p, q, r]);
const taut = (f: B3) => ROWS.every(([p, q, r]) => f(p, q, r));
const b01 = (x: boolean) => (x ? 1 : 0);

/** a formula with its truth function */
interface F {
  s: string;
  f: B3;
}

// ---------------------------------------------------------------- Önermeler hesabı
const OPS: { s: string; f: (a: boolean, b: boolean) => boolean }[] = [
  { s: '\\wedge', f: (a, b) => a && b },
  { s: '\\vee', f: (a, b) => a || b },
  { s: '\\rightarrow', f: imp },
  { s: '\\leftrightarrow', f: (a, b) => a === b },
];

const TAUT_POOL: F[][] = [
  [
    { s: 'p \\vee \\neg p', f: (p) => p || !p },
    { s: 'p \\rightarrow p', f: (p) => imp(p, p) },
    { s: '\\neg (p \\wedge \\neg p)', f: (p) => !(p && !p) },
    { s: '(p \\wedge q) \\rightarrow p', f: (p, q) => imp(p && q, p) },
    { s: 'p \\rightarrow (p \\vee q)', f: (p, q) => imp(p, p || q) },
    { s: 'p \\vee q', f: (p, q) => p || q },
    { s: 'p \\rightarrow q', f: (p, q) => imp(p, q) },
    { s: 'p \\wedge \\neg p', f: (p) => p && !p },
    { s: '(p \\vee q) \\rightarrow p', f: (p, q) => imp(p || q, p) },
    { s: 'p \\rightarrow (p \\wedge q)', f: (p, q) => imp(p, p && q) },
    { s: '\\neg p \\rightarrow p', f: (p) => imp(!p, p) },
  ],
  [
    { s: '(p \\rightarrow q) \\leftrightarrow (\\neg q \\rightarrow \\neg p)', f: (p, q) => imp(p, q) === imp(!q, !p) },
    { s: '\\neg (p \\wedge q) \\leftrightarrow (\\neg p \\vee \\neg q)', f: (p, q) => !(p && q) === (!p || !q) },
    { s: '(p \\rightarrow q) \\leftrightarrow (\\neg p \\vee q)', f: (p, q) => imp(p, q) === (!p || q) },
    { s: '((p \\rightarrow q) \\wedge p) \\rightarrow q', f: (p, q) => imp(imp(p, q) && p, q) },
    { s: '((p \\rightarrow q) \\wedge \\neg q) \\rightarrow \\neg p', f: (p, q) => imp(imp(p, q) && !q, !p) },
    { s: '(p \\rightarrow q) \\leftrightarrow (q \\rightarrow p)', f: (p, q) => imp(p, q) === imp(q, p) },
    { s: '\\neg (p \\wedge q) \\leftrightarrow (\\neg p \\wedge \\neg q)', f: (p, q) => !(p && q) === (!p && !q) },
    { s: '((p \\rightarrow q) \\wedge q) \\rightarrow p', f: (p, q) => imp(imp(p, q) && q, p) },
    { s: '((p \\rightarrow q) \\wedge \\neg p) \\rightarrow \\neg q', f: (p, q) => imp(imp(p, q) && !p, !q) },
    { s: '(p \\rightarrow q) \\leftrightarrow (\\neg p \\rightarrow \\neg q)', f: (p, q) => imp(p, q) === imp(!p, !q) },
  ],
  [
    { s: '((p \\rightarrow q) \\wedge (q \\rightarrow r)) \\rightarrow (p \\rightarrow r)', f: (p, q, r) => imp(imp(p, q) && imp(q, r), imp(p, r)) },
    { s: '(p \\rightarrow (q \\rightarrow r)) \\leftrightarrow ((p \\wedge q) \\rightarrow r)', f: (p, q, r) => imp(p, imp(q, r)) === imp(p && q, r) },
    { s: '((p \\rightarrow q) \\rightarrow p) \\rightarrow p', f: (p, q) => imp(imp(imp(p, q), p), p) },
    { s: '(p \\rightarrow (q \\wedge r)) \\leftrightarrow ((p \\rightarrow q) \\wedge (p \\rightarrow r))', f: (p, q, r) => imp(p, q && r) === (imp(p, q) && imp(p, r)) },
    { s: '(p \\rightarrow (q \\rightarrow r)) \\leftrightarrow ((p \\rightarrow q) \\rightarrow r)', f: (p, q, r) => imp(p, imp(q, r)) === imp(imp(p, q), r) },
    { s: '((p \\vee q) \\rightarrow r) \\leftrightarrow ((p \\rightarrow r) \\vee (q \\rightarrow r))', f: (p, q, r) => imp(p || q, r) === (imp(p, r) || imp(q, r)) },
    { s: '((p \\rightarrow q) \\rightarrow r) \\rightarrow (p \\rightarrow r)', f: (p, q, r) => imp(imp(imp(p, q), r), imp(p, r)) },
    { s: '((p \\rightarrow r) \\wedge (q \\rightarrow r)) \\rightarrow (p \\wedge q)', f: (p, q, r) => imp(imp(p, r) && imp(q, r), p && q) },
    { s: '(p \\vee q) \\rightarrow (p \\wedge q)', f: (p, q) => imp(p || q, p && q) },
  ],
];

interface Inf {
  prem: string[];
  concl: string;
  ok: (p: boolean, q: boolean, r: boolean) => boolean;
}
/** an inference is valid when no row makes all premises true and the conclusion false; `ok` says that for one row */
const INF: Inf[][] = [
  [
    { prem: ['p \\rightarrow q', 'p'], concl: 'q', ok: (p, q) => imp(imp(p, q) && p, q) },
    { prem: ['p \\rightarrow q', '\\neg q'], concl: '\\neg p', ok: (p, q) => imp(imp(p, q) && !q, !p) },
    { prem: ['p \\vee q', '\\neg p'], concl: 'q', ok: (p, q) => imp((p || q) && !p, q) },
    { prem: ['p \\wedge q'], concl: 'q', ok: (p, q) => imp(p && q, q) },
    { prem: ['p \\rightarrow q', 'q'], concl: 'p', ok: (p, q) => imp(imp(p, q) && q, p) },
    { prem: ['p \\rightarrow q', '\\neg p'], concl: '\\neg q', ok: (p, q) => imp(imp(p, q) && !p, !q) },
    { prem: ['p \\vee q', 'p'], concl: '\\neg q', ok: (p, q) => imp((p || q) && p, !q) },
    { prem: ['p \\vee q'], concl: 'p', ok: (p, q) => imp(p || q, p) },
    { prem: ['p \\rightarrow q'], concl: 'q \\rightarrow p', ok: (p, q) => imp(imp(p, q), imp(q, p)) },
  ],
  [
    { prem: ['p \\rightarrow q', 'q \\rightarrow r'], concl: 'p \\rightarrow r', ok: (p, q, r) => imp(imp(p, q) && imp(q, r), imp(p, r)) },
    { prem: ['p \\vee q', 'p \\rightarrow r', 'q \\rightarrow r'], concl: 'r', ok: (p, q, r) => imp((p || q) && imp(p, r) && imp(q, r), r) },
    { prem: ['p \\rightarrow (q \\wedge r)'], concl: 'p \\rightarrow r', ok: (p, q, r) => imp(imp(p, q && r), imp(p, r)) },
    { prem: ['\\neg (p \\wedge q)', 'p'], concl: '\\neg q', ok: (p, q) => imp(!(p && q) && p, !q) },
    { prem: ['p \\rightarrow r', 'q \\rightarrow r'], concl: 'p \\vee q', ok: (p, q, r) => imp(imp(p, r) && imp(q, r), p || q) },
    { prem: ['p \\rightarrow q', 'r \\rightarrow q'], concl: 'p \\rightarrow r', ok: (p, q, r) => imp(imp(p, q) && imp(r, q), imp(p, r)) },
    { prem: ['(p \\wedge q) \\rightarrow r'], concl: 'p \\rightarrow r', ok: (p, q, r) => imp(imp(p && q, r), imp(p, r)) },
    { prem: ['p \\vee q', 'p \\rightarrow r'], concl: 'r', ok: (p, q, r) => imp((p || q) && imp(p, r), r) },
    { prem: ['\\neg (p \\wedge q)'], concl: '\\neg p \\wedge \\neg q', ok: (p, q) => imp(!(p && q), !p && !q) },
  ],
];
const valid = (i: Inf) => ROWS.every(([p, q, r]) => i.ok(p, q, r));
const infTex = (i: Inf) => `$${i.prem.join(',\\; ')} \\;\\models\\; ${i.concl}$`;

/** the lines of the proof p → q, q → r ⊢ p → r */
const PROOF1: [string, string, string][] = [
  ['1', '$p \\rightarrow q$', 'öncül'],
  ['2', '$q \\rightarrow r$', 'öncül'],
  ['3', '$p$', 'varsay'],
  ['4', '$q$', '1, 3'],
  ['5', '$r$', '2, 4'],
  ['6', '$p \\rightarrow r$', '3–5'],
];
const PROOF1_CAP = [
  'İlk öncül yazılır.',
  'İkinci öncül yazılır.',
  '$p$ varsayılır: kutu açılır. Kutunun içi yalnız bu varsayım altında geçerlidir.',
  '$\\rightarrow$-eleme: $p$ ve $p \\rightarrow q$ elde, $q$ yazılır.',
  '$\\rightarrow$-eleme: $q$ ve $q \\rightarrow r$ elde, $r$ yazılır. Varsayımdan $r$\'ye ulaştık.',
  '$\\rightarrow$-giriş: kutu kapanır; $p \\rightarrow r$ artık hiçbir varsayıma dayanmaz.',
];

const onermeler: Lesson = {
  id: 'uni-onermeler-hesabi',
  goal: 'Önermeler mantığında sözdizimi ile anlamı ayırır, bir çıkarımın geçerliliğini doğruluk tablosuyla denetler ve doğal çıkarım kurallarıyla kısa ispatlar yazabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '"Yağmur yağarsa yer ıslanır. Yer ıslak. Öyleyse yağmur yağdı." Bu çıkarım doğru mu? Yer başka nedenle de ıslanmış olabilir.\n\nBir çıkarımın geçerli olup olmadığını konuya bakmadan, yalnız **biçimine** bakarak denetlemek istiyoruz.',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], I: [-1.3, -0.2], X: [2.3, -0.3] },
        ellipses: [{ c: 'O', rx: 4, ry: 2.2, tone: 'info' }, { c: 'I', rx: 1.8, ry: 1.2, fill: 'acc', tone: 'acc' }],
        texts: [{ at: [-1.3, -0.2], s: 'yağmur', tone: 'acc' }, { at: [0, 1.65], s: 'yer ıslak', tone: 'info' }, { at: [2.3, -0.85], s: 'hortum', tone: 'warn' }],
        hide: ['O', 'I'],
        noName: ['X'],
        ptTone: { X: 'warn' },
      },
    },
    {
      k: 'explain',
      text: '**Sözdizimi**: $p, q, r, \\dots$ önerme değişkenleridir. Bağlaçlar: $\\neg$ (değil), $\\wedge$ (ve), $\\vee$ (veya), $\\rightarrow$ (ise), $\\leftrightarrow$ (ancak ve ancak).\n\n**Formül** yinelemeli tanımlanır: her değişken bir formüldür; $A$ ve $B$ formülse $\\neg A$, $(A \\wedge B)$, $(A \\vee B)$, $(A \\rightarrow B)$ da formüldür. Tahtada $(p \\vee q) \\wedge \\neg r$ formülünün ağacı.',
      viz: {
        t: 'tree',
        root: { label: '∧', tone: 'fg', kids: [{ label: '∨', tone: 'fg', kids: [{ label: 'p' }, { label: 'q' }] }, { label: '¬', tone: 'fg', kids: [{ label: 'r' }] }] },
      },
      rule: 'Formül: değişkenlerden bağlaçlarla kurulan dizgi. Sözdizimi biçimi, anlam (semantik) doğruluğu inceler.',
    },
    {
      k: 'explain',
      text: '**Anlam**: bir **değerlendirme** $v$ her değişkene $1$ (doğru) ya da $0$ (yanlış) verir. Formülün değeri bağlaçların tablolarıyla hesaplanır.\n\n$p \\rightarrow q$ yalnız $p = 1$, $q = 0$ iken yanlıştır.',
      viz: {
        t: 'table',
        head: ['$p$', '$q$', '$p \\wedge q$', '$p \\vee q$', '$p \\rightarrow q$'],
        rows: [
          ['$1$', '$1$', '$1$', '$1$', '$1$'],
          ['$1$', '$0$', '$0$', '$1$', { s: '$0$', tone: 'err' }],
          ['$0$', '$1$', '$0$', '$1$', '$1$'],
          ['$0$', '$0$', '$0$', '$0$', '$1$'],
        ],
      },
      rule: '$p \\rightarrow q$ yalnız $v(p) = 1$ ve $v(q) = 0$ iken yanlıştır.',
    },
    {
      k: 'quiz',
      text: '$v(p) = 1$, $v(q) = 0$, $v(r) = 1$ olsun. Hangi formülün değeri $0$\'dır?',
      viz: { t: 'table', head: ['$p$', '$q$', '$r$'], rows: [[{ s: '$1$', tone: 'ok' }, { s: '$0$', tone: 'ok' }, { s: '$1$', tone: 'ok' }]] },
      options: ['$p \\vee q$', '$q \\rightarrow r$', '$(p \\vee q) \\rightarrow (q \\wedge r)$', '$\\neg q \\wedge r$', '$q \\rightarrow \\neg p$'],
      answer: 2,
      why: '$p \\vee q = 1$, $q \\wedge r = 0$; $1 \\rightarrow 0 = 0$. Öteki formüllerde ya öncül $0$ (yanlış öncül her şeyi gerektirir) ya da iki yan $1$.',
    },
    {
      k: 'explain',
      text: '$A$ her değerlendirmede $1$ ise **totoloji**dir. $\\Gamma \\models B$ ("$B$, $\\Gamma$\'nın mantıksal sonucudur"): $\\Gamma$\'daki her formülü $1$ yapan her $v$, $B$\'yi de $1$ yapar.\n\n$n$ değişken $2^n$ satır demektir. Sürgüyle satır sayısını izle.',
      rule: '$\\Gamma \\models B$: $\\Gamma$\'nın bütün formüllerini doğru yapan her değerlendirme $B$\'yi de doğru yapar.',
      viz: {
        t: 'dyn',
        param: { label: 'Değişken', min: 1, max: 30, value: 3 },
        view: (n) => ({ t: 'formula', tex: `2^{${n}} = ${(2 ** n).toLocaleString('en-US').replace(/,/g, '\\,')}`, note: 'doğruluk tablosunun satır sayısı' }),
        caption: (n) => (n < 20 ? `$${n}$ değişken: tabloyu bir bilgisayar anında doldurur.` : `$${n}$ değişken: satırlar milyonları geçer. Daha akıllı bir yöntem var mı? Bu soru P ve NP sorusudur.`),
      },
    },
    {
      k: 'input',
      text: '$p, q, r$ için $8$ değerlendirme var. $(p \\vee q) \\wedge \\neg r$ formülünü kaç tanesi doğru yapar?',
      viz: {
        t: 'table',
        rows: [
          ...[0, 1, 2].map((k): Cell[] => [{ s: `$${'pqr'[k]}$`, tone: 'fg' }, ...ROWS.map((row) => `$${b01(row[k])}$`)]),
          [{ s: 'formül', tone: 'fg' }, ...ROWS.map((): Cell => ({ s: '?', tone: 'warn' }))],
        ],
      },
      answer: 3,
      hints: ['$\\neg r = 1$ için $r = 0$ olmalı.', '$(p, q)$ çiftlerinden kaçı $p \\vee q = 1$ verir?'],
      solution: '$r = 0$ zorunlu. $p \\vee q$, dört $(p, q)$ çiftinden üçünde $1$\'dir. Yanıt: $3$.',
    },
    {
      k: 'explain',
      text: '**Doğal çıkarım** satır satır ispat yazar; $\\Gamma \\vdash B$ ("$\\Gamma$\'dan $B$ türetilir") diye okunur. Tahtada birkaç kural var. $\\rightarrow$-girişte $A$\'yı varsayıp $B$\'ye ulaşınca varsayımı kapatırsın.\n\n**Teorem**: $\\Gamma \\vdash B \\iff \\Gamma \\models B$.',
      viz: {
        t: 'table',
        head: ['Kural', 'Elindeki', 'Yazdığın'],
        rows: [
          ['$\\rightarrow$-eleme', '$A$ ve $A \\rightarrow B$', { s: '$B$', tone: 'ok' }],
          ['$\\rightarrow$-giriş', '$A$ varsay … $B$', { s: '$A \\rightarrow B$', tone: 'ok' }],
          ['$\\wedge$-giriş', '$A$ ve $B$', { s: '$A \\wedge B$', tone: 'ok' }],
          ['$\\wedge$-eleme', '$A \\wedge B$', { s: '$A$', tone: 'ok' }],
        ],
      },
      rule: 'Sağlamlık ve tamlık: $\\Gamma \\vdash B$ ancak ve ancak $\\Gamma \\models B$. İspat (sözdizimi) ile doğruluk (anlam) çakışır.',
    },
    {
      k: 'example',
      text: '$p \\rightarrow q,\\; q \\rightarrow r \\;\\vdash\\; p \\rightarrow r$ ispatı. Oynat: ispat satır satır kurulur; mavi hücreler varsayım kutusudur.',
      viz: {
        t: 'dyn',
        param: { label: 'Satır', min: 1, max: 6, value: 1 },
        play: true,
        view: (k) => ({
          t: 'table',
          head: PROOF1.map(([n]) => n),
          rows: [
            PROOF1.map(([, f], i): Cell => (i >= k ? '' : i === k - 1 ? { s: f, tone: 'acc' } : i >= 2 && i <= 4 ? { s: f, tone: k === 6 ? 'dim' : 'info' } : f)),
            PROOF1.map(([, , g], i) => (i < k ? g : '')),
          ],
        }),
        caption: (k) => PROOF1_CAP[k - 1],
      },
      lines: [
        '1. $p \\rightarrow q$ (öncül)',
        '2. $q \\rightarrow r$ (öncül)',
        '3. $p$ (varsayım; kutu açılır)',
        '4. $q$ (1 ve 3, $\\rightarrow$-eleme)',
        '5. $r$ (2 ve 4, $\\rightarrow$-eleme)',
        '6. $p \\rightarrow r$ (3–5, $\\rightarrow$-giriş; varsayım kapanır)',
      ],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      viz: {
        t: 'table',
        head: ['$p$', '$q$', '$p \\rightarrow q$'],
        rows: [
          ['$1$', '$1$', '$1$'],
          ['$1$', '$0$', '$0$'],
          [{ s: '$0$', tone: 'err' }, { s: '$1$', tone: 'err' }, { s: '$1$', tone: 'err' }],
          ['$0$', '$0$', '$1$'],
        ],
      },
      text: '$q$ ve $p \\rightarrow q$\'dan $p$ çıkmaz: kırmızı satırda ($v(p) = 0$, $v(q) = 1$) iki öncül doğru, $p$ yanlış. Girişteki yağmur çıkarımı bu hatadır.\n\nAyrıca $\\rightarrow$ bir bağlaçtır, $\\models$ ise formüller hakkında bir iddiadır. Biri formülün içinde, öteki dışında durur.',
    },
    {
      k: 'quiz',
      text: 'Hangi çıkarım geçerlidir?',
      options: ['$p \\rightarrow q,\\; q \\models p$', '$p \\rightarrow q,\\; \\neg p \\models \\neg q$', '$p \\vee q \\models p$', '$p \\rightarrow q \\models q \\rightarrow p$', '$p \\rightarrow q,\\; \\neg q \\models \\neg p$'],
      answer: 4,
      why: '$\\neg q$ ve $p \\rightarrow q$ doğruysa $p = 1$ olamaz: $1 \\rightarrow 0 = 0$ olurdu. Öteki dördünde karşı örnek satır var; örneğin $p = 0$, $q = 1$.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1847 – 1935',
      who: 'George Boole, Gottlob Frege, Gerhard Gentzen',
      text: 'Boole 1847 ve 1854\'te mantığı cebir gibi yazdı. Frege 1879\'da ilk tam biçimsel mantık dilini kurdu.\n\nGentzen 1934–1935\'te doğal çıkarımı tanıttı: insanların gerçekten akıl yürüttüğü biçime yakın bir ispat sistemi.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Çip tasarımı: her devre bir önermeler formülüdür. **SAT çözücüleri** milyonlarca değişkenli formüllerle tasarım hatası arar.\n- Ders programı ve uçuş planlaması gibi kısıt problemleri formüle çevrilip SAT çözücüyle çözülür.\n- Programlardaki `if` koşullarının sadeleştirilmesi bu cebirle yapılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Sözdizimi: formüller. Anlam: değerlendirmeler, $\\models$.\n- Doğal çıkarım: $\\vdash$; kurallar bağlaçları ekler ya da kaldırır.\n- Sağlamlık ve tamlık: $\\vdash$ ile $\\models$ aynıdır.\n\nKarıştırma: $p \\rightarrow q$ ile $q \\rightarrow p$ denk değildir; denk olan karşıt tersi $\\neg q \\rightarrow \\neg p$\'dir.',
    },
  ],
  gens: [
    // count the valuations that make a formula true
    (r, lv) => {
      const vars = ['p', 'q', 'r'];
      const nv = lv === 1 ? 2 : 3;
      const lit = (): { s: string; f: (v: boolean[]) => boolean } => {
        const i = r.int(0, nv - 1);
        const neg = r.bool(0.35);
        return { s: `${neg ? '\\neg ' : ''}${vars[i]}`, f: (v) => (neg ? !v[i] : v[i]) };
      };
      const op = () => r.pick(lv === 1 ? OPS.slice(0, 3) : OPS);
      let s = '';
      let f: (v: boolean[]) => boolean = () => true;
      if (lv === 1) {
        let a = lit();
        let b = lit();
        for (let g = 0; g < 20 && a.s.replace('\\neg ', '') === b.s.replace('\\neg ', ''); g++) b = lit();
        if (a.s.replace('\\neg ', '') === b.s.replace('\\neg ', '')) [a, b] = [{ s: 'p', f: (v) => v[0] }, { s: 'q', f: (v) => v[1] }];
        const o = op();
        s = `${a.s} ${o.s} ${b.s}`;
        f = (v) => o.f(a.f(v), b.f(v));
      } else {
        const base = (x: { s: string }) => x.s.replace('\\neg ', '');
        /** two literals on different variables */
        const pair = () => {
          const x = lit();
          let y = lit();
          for (let g = 0; g < 30 && base(x) === base(y); g++) y = lit();
          return [x, y];
        };
        const [a, b] = pair();
        const c = lit();
        const o1 = op();
        const o2 = op();
        if (lv === 2) {
          s = `(${a.s} ${o1.s} ${b.s}) ${o2.s} ${c.s}`;
          f = (v) => o2.f(o1.f(a.f(v), b.f(v)), c.f(v));
        } else {
          let d = lit();
          for (let g = 0; g < 30 && base(c) === base(d); g++) d = lit();
          const o3 = op();
          s = `(${a.s} ${o1.s} ${b.s}) ${o2.s} (${c.s} ${o3.s} ${d.s})`;
          f = (v) => o2.f(o1.f(a.f(v), b.f(v)), o3.f(c.f(v), d.f(v)));
        }
      }
      const rows: boolean[][] = [];
      for (let m = 0; m < 2 ** nv; m++) rows.push(Array.from({ length: nv }, (_, i) => !!((m >> (nv - 1 - i)) & 1)).map((x) => !x));
      const yes = rows.filter((v) => f(v));
      const tot = 2 ** nv;
      return numQ({
        text: `$${vars.slice(0, nv).join(', ')}$ değişkenlerinin $${tot}$ değerlendirmesinden kaç tanesi $${s}$ formülünü doğru yapar?`,
        ans: yes.length,
        wrong: [tot - yes.length, yes.length + 1, yes.length - 1, tot / 2],
        sol: [`Bütün $${tot}$ satırı tek tek değerlendir.`, yes.length ? `Doğru yapan satırlar $(${vars.slice(0, nv).join(', ')})$: ${yes.map((v) => `$(${v.map(b01).join(', ')})$`).join(', ')}` : 'Hiçbir satır formülü doğru yapmıyor.', `Yanıt: $${yes.length}$`],
      });
    },
    // pick the tautology
    (r, lv) => {
      const pool = TAUT_POOL[lv - 1];
      const yes = pool.filter((x) => taut(x.f));
      const no = pool.filter((x) => !taut(x.f));
      const right = r.pick(yes);
      const wrong = r.shuffle(no).slice(0, 4);
      const bad = (x: F) => ROWS.find(([p, q, rr]) => !x.f(p, q, rr))!;
      const w0 = bad(wrong[0]);
      return mcq({
        text: 'Hangisi bir **totoloji**dir (her değerlendirmede doğrudur)?',
        right: `$${right.s}$`,
        wrong: wrong.map((x) => `$${x.s}$`),
        sol: [`$${right.s}$ için bütün satırlar $1$ verir.`, `Karşı örnek: $${wrong[0].s}$, $(p, q, r) = (${w0.map(b01).join(', ')})$ satırında $0$ olur.`, 'Öteki şıkların her birinde de $0$ veren bir satır vardır.'],
      });
    },
    // pick the valid (or the invalid) inference
    (r, lv) => {
      const pool = INF[lv === 1 ? 0 : 1];
      const good = pool.filter(valid);
      const bad = pool.filter((i) => !valid(i));
      const askValid = lv !== 3;
      const right = askValid ? r.pick(good) : r.pick(bad);
      const wrong = askValid ? r.shuffle(bad).slice(0, 4) : r.shuffle(good).slice(0, 4);
      const ce = bad.includes(right) ? right : wrong[0];
      const row = ROWS.find(([p, q, rr]) => !ce.ok(p, q, rr))!;
      return mcq({
        text: askValid ? 'Hangi çıkarım **geçerlidir**?' : 'Hangi çıkarım **geçerli değildir**?',
        right: infTex(right),
        wrong: wrong.map(infTex),
        sol: ['Geçerlilik: öncülleri doğru, sonucu yanlış yapan satır **olmamalı**.', `${infTex(ce)} için karşı örnek: $(p, q, r) = (${row.map(b01).join(', ')})$.`, askValid ? `${infTex(right)}: öncüller doğruyken sonuç hiçbir satırda yanlış olmaz.` : 'Öteki dört çıkarımda karşı örnek satır yoktur.'],
      });
    },
  ],
};

// ---------------------------------------------------------------- Birinci dereceden mantık
interface Sent {
  s: string;
  mean: string;
  /** truth in N (with 0), Z, Q */
  t: [boolean, boolean, boolean];
}
const SENTS: Sent[] = [
  { s: '\\forall x\\, \\exists y\\, (x < y)', mean: 'her sayıdan büyük bir sayı vardır', t: [true, true, true] },
  { s: '\\exists y\\, \\forall x\\, (x < y)', mean: 'bütün sayılardan (kendisinden de) büyük bir sayı vardır', t: [false, false, false] },
  { s: '\\forall x\\, \\exists y\\, (y < x)', mean: 'her sayıdan küçük bir sayı vardır', t: [false, true, true] },
  { s: '\\exists x\\, \\forall y\\, (x \\le y)', mean: 'en küçük bir eleman vardır', t: [true, false, false] },
  { s: '\\forall x\\, \\forall y\\, (x < y \\rightarrow \\exists z\\, (x < z \\wedge z < y))', mean: 'iki sayı arasında hep üçüncü bir sayı vardır (yoğunluk)', t: [false, false, true] },
  { s: '\\forall x\\, \\exists y\\, (x + y = 0)', mean: 'her sayının toplamaya göre tersi vardır', t: [false, true, true] },
  { s: '\\forall x\\, (x \\ne 0 \\rightarrow \\exists y\\, (x \\cdot y = 1))', mean: 'sıfırdan farklı her sayının çarpmaya göre tersi vardır', t: [false, false, true] },
  { s: '\\forall x\\, \\exists y\\, (y \\cdot y = x)', mean: 'her sayı bir karedir', t: [false, false, false] },
  { s: '\\exists x\\, \\forall y\\, (x \\cdot y = x)', mean: 'her şeyle çarpımı kendisi olan bir sayı ($0$) vardır', t: [true, true, true] },
  { s: '\\forall x\\, \\exists y\\, (x = y + y)', mean: 'her sayı bir sayının iki katıdır', t: [false, false, true] },
  { s: '\\forall x\\, \\forall y\\, (x \\cdot y = 0 \\rightarrow x = 0 \\vee y = 0)', mean: 'sıfır böleni yoktur', t: [true, true, true] },
  { s: '\\exists x\\, \\forall y\\, (y < x)', mean: 'en büyük bir eleman vardır', t: [false, false, false] },
  { s: '\\exists x\\, (x \\cdot x = 2)', mean: 'karesi $2$ olan bir sayı vardır', t: [false, false, false] },
  { s: '\\forall x\\, (x \\cdot x \\ge x)', mean: 'her sayının karesi kendisinden küçük değildir', t: [true, true, false] },
  { s: '\\exists x\\, (x + x = 1)', mean: 'iki katı $1$ olan bir sayı vardır', t: [false, false, true] },
];
const UNIV = ['\\mathbb{N}', '\\mathbb{Z}', '\\mathbb{Q}'];

const birinciDerece: Lesson = {
  id: 'uni-birinci-derece',
  goal: 'Birinci dereceden mantığın dilini, yapı (model) kavramını ve niceleyicilerin değilini kullanabilir; bir cümlenin verilen yapıda doğru olup olmadığına karar verebilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '"Her insan ölümlüdür. Sokrates bir insandır. Öyleyse Sokrates ölümlüdür."\n\nÖnermeler mantığında bu üç cümle birbirinden bağımsız $p, q, r$ olur; çıkarım geçersiz görünür. Cümlelerin **içine** bakan bir dil gerekir: nesneler, özellikler, "her", "bazı".',
      viz: {
        t: 'geo',
        pts: { O: [0, 0], I: [-1.2, -0.2], S: [-1.2, -0.6] },
        ellipses: [{ c: 'O', rx: 4, ry: 2.2, tone: 'info' }, { c: 'I', rx: 2, ry: 1.3, fill: 'acc', tone: 'acc' }],
        texts: [{ at: [-1.2, 0.5], s: 'insanlar', tone: 'acc' }, { at: [0, 1.65], s: 'ölümlüler', tone: 'info' }, { at: [-1.2, -1.0], s: 'Sokrates', tone: 'warn' }],
        hide: ['O', 'I'],
        noName: ['S'],
        ptTone: { S: 'warn' },
      },
    },
    {
      k: 'explain',
      text: '**Birinci dereceden dil**: değişkenler ($x, y, \\dots$), sabitler ($0$), fonksiyon simgeleri ($+$), **yüklemler** ($P(x)$, $x < y$), bağlaçlar ve niceleyiciler: $\\forall$ ("her"), $\\exists$ ("vardır").\n\n"Birinci derece": niceleyiciler yalnız nesneler üzerinde gezer, kümeler üzerinde gezmez. Tahtada $\\forall x\\, \\exists y\\, (x < y)$ cümlesinin ağacı.',
      viz: {
        t: 'tree',
        root: { label: '∀x', tone: 'info', kids: [{ label: '∃y', tone: 'info', kids: [{ label: '<', tone: 'fg', kids: [{ label: 'x' }, { label: 'y' }] }] }] },
      },
      rule: 'Birinci dereceden dil: değişken, sabit, fonksiyon, yüklem, bağlaç ve nesneler üzerinde $\\forall$, $\\exists$.',
    },
    {
      k: 'explain',
      text: 'Bir **yapı** (model) $\\mathcal{M}$: boş olmayan bir **evren** $D$ ve her simgenin $D$ üzerindeki anlamı. $\\mathcal{M} \\models \\varphi$: $\\varphi$ cümlesi $\\mathcal{M}$\'de doğrudur.\n\n$(\\mathbb{N}, <)$ yapısında $\\forall x\\, \\exists y\\, (x < y)$ doğru, $\\exists y\\, \\forall x\\, (x < y)$ yanlıştır. Niceleyicilerin sırası anlamı değiştirir.',
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: 0, max: 9, value: 2 },
        play: true,
        view: (x) => ({ t: 'numline', min: 0, max: 11, marks: [{ x, label: 'x', tone: 'acc' }, { x: x + 1, label: 'y', tone: 'ok' }], jumps: [{ from: x, to: x + 1, label: '+1', tone: 'ok' }] }),
        caption: (x) => `$x = ${x}$ için $y = ${x + 1}$ seçilir: $y$, $x$\'e göre değişir. Herkese yeten tek bir $y$ yoktur; $y < y$ olmaz.`,
      },
      rule: '$\\forall x\\, \\exists y$ ile $\\exists y\\, \\forall x$ farklıdır: ikincide $y$, $x$\'ten önce ve herkes için bir kez seçilir.',
    },
    {
      k: 'quiz',
      text: '$(\\mathbb{Z}, <)$ yapısında hangisi doğrudur?',
      viz: { t: 'numline', min: -5, max: 5, marks: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((x) => ({ x, tone: 'info' as const })) },
      options: ['$\\exists x\\, \\forall y\\, (x \\le y)$', '$\\forall x\\, \\exists y\\, (y < x)$', '$\\exists y\\, \\forall x\\, (x < y)$', '$\\forall x\\, \\forall y\\, (x < y)$', '$\\exists x\\, \\forall y\\, (y < x)$'],
      answer: 1,
      why: 'Her $x$ tam sayısı için $y = x - 1$ seçilir. $\\mathbb{Z}$\'de en küçük ya da en büyük eleman yoktur; "her $x, y$ için $x < y$" ise $x = y$ iken bozulur.',
    },
    {
      k: 'explain',
      text: 'Aynı cümle farklı yapılarda farklı değer alır. $\\mathbb{Z}_n$ evreninde (mod $n$ kalanlar) şu cümleye bak:\n\n$$\\forall x\\, (x \\ne 0 \\rightarrow \\exists y\\, (x \\cdot y = 1))$$\n\nSürgü $n$\'yi değiştirir; tabloda her $x$\'in tersi var mı, bak.',
      viz: {
        t: 'dyn',
        param: { label: 'n', min: 2, max: 12, value: 6 },
        view: (n) => {
          const xs = Array.from({ length: n - 1 }, (_, i) => i + 1);
          const inv = (x: number) => xs.find((y) => (x * y) % n === 1);
          return {
            t: 'table',
            rows: [
              [{ s: '$x$', tone: 'fg' }, ...xs.map((x) => `$${x}$`)],
              [{ s: '$y$', tone: 'fg' }, ...xs.map((x): Cell => (inv(x) ? { s: `$${inv(x)}$`, tone: 'ok' } : { s: '–', tone: 'err' }))],
            ],
          };
        },
        caption: (n) => {
          const miss: number[] = [];
          for (let x = 1; x < n; x++) {
            let ok = false;
            for (let y = 1; y < n; y++) if ((x * y) % n === 1) ok = true;
            if (!ok) miss.push(x);
          }
          return miss.length ? `$n = ${n}$: cümle **yanlış**. Tersi olmayan $x$: $${miss.join(', ')}$.` : `$n = ${n}$: cümle **doğru**; sıfır dışında her elemanın tersi var.`;
        },
      },
    },
    {
      k: 'example',
      text: 'Değil alma: niceleyiciler yer değiştirir. $f$\'nin $a$\'da sürekli **olmadığını** yaz. Tahtada $a = 0$\'da sıçrayan bir $f$ ve $\\varepsilon = 0,5$ şeridi var.',
      viz: {
        t: 'dyn',
        param: { label: '$k$ ($\\delta = 1/k$)', min: 1, max: 10, value: 1 },
        play: true,
        view: (k) => ({
          t: 'plot',
          x: [-1.2, 1.2],
          y: [-0.6, 1.8],
          fns: [
            { f: () => 0, to: 0, tone: 'acc' },
            { f: () => 1, from: 0, tone: 'acc' },
          ],
          area: { f: () => 1.5, g: () => 0.5, from: -1.2, to: 1.2, tone: 'ok' },
          vlines: [-1 / k, 1 / k],
          pts: [
            { x: 0, y: 1, label: 'f(a)', tone: 'acc' },
            { x: 0, y: 0, open: true, tone: 'acc' },
            { x: -1 / (2 * k), y: 0, label: 'x', tone: 'err' },
          ],
        }),
        caption: (k) => `$\\delta = \\tfrac{1}{${k}}$: $x = -\\tfrac{1}{${2 * k}}$ için $|x - a| < \\delta$ ama $|f(x) - f(a)| = 1 \\ge \\varepsilon$. Her $\\delta$ için böyle bir $x$ var.`,
      },
      lines: [
        'Süreklilik: $\\forall \\varepsilon > 0\\; \\exists \\delta > 0\\; \\forall x\\; (|x - a| < \\delta \\rightarrow |f(x) - f(a)| < \\varepsilon)$.',
        'Kural: $\\neg \\forall x\\, \\varphi \\equiv \\exists x\\, \\neg \\varphi$ ve $\\neg \\exists x\\, \\varphi \\equiv \\forall x\\, \\neg \\varphi$.',
        'Her niceleyiciyi çevir: $\\exists \\varepsilon > 0\\; \\forall \\delta > 0\\; \\exists x$.',
        'İçteki koşulun değili: $\\neg (A \\rightarrow B) \\equiv A \\wedge \\neg B$.',
        'Sonuç: $\\exists \\varepsilon > 0\\; \\forall \\delta > 0\\; \\exists x\\; (|x - a| < \\delta \\wedge |f(x) - f(a)| \\ge \\varepsilon)$.',
      ],
    },
    {
      k: 'input',
      text: 'Evren $D = \\{1, 2, 3, 4, 5, 6\\}$, $x \\mid y$: "$x$, $y$\'yi böler". Kaç $x$ için $\\exists y\\, (y \\ne x \\wedge x \\mid y)$ doğrudur?',
      answer: 3,
      hints: ['$x$\'in $D$ içinde kendisinden farklı bir katı olmalı.', '$2x \\le 6$ mı?'],
      solution: '$x = 1, 2, 3$ için $2x \\in D$ bir kattır. $4, 5, 6$\'nın $D$ içinde başka katı yok. Yanıt: $3$.',
    },
    {
      k: 'explain',
      text: 'Bir niceleyiciye bağlı olmayan değişkene **serbest** denir; serbest değişkeni olmayan formül **cümle**dir (tahtada $x$ bağlı, $y$ serbest). $\\Gamma \\models \\varphi$: $\\Gamma$\'nın her modeli $\\varphi$\'nin de modelidir.\n\n**Gödel tamlık teoremi** (1929): $\\Gamma \\models \\varphi \\iff \\Gamma \\vdash \\varphi$. Her geçerli sonuç sonlu bir ispatla türetilebilir.',
      rule: 'Gödel tamlık teoremi: birinci dereceden mantıkta $\\Gamma \\models \\varphi$ ancak ve ancak $\\Gamma \\vdash \\varphi$.',
      viz: {
        t: 'tree',
        root: { label: '∀x', tone: 'ok', kids: [{ label: 'P', tone: 'fg', kids: [{ label: 'x', tone: 'ok' }, { label: 'y', tone: 'warn' }] }] },
      },
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '"Bazı öğrenciler geçti": $\\exists x\\, (\\ddot{O}(x) \\wedge G(x))$. $\\exists x\\, (\\ddot{O}(x) \\rightarrow G(x))$ yazma: öğrenci olmayan tek bir $x$ bile bu formülü doğru yapar (tahtada $b$).\n\nTersine "her öğrenci geçti" $\\forall x\\, (\\ddot{O}(x) \\rightarrow G(x))$ olur; $\\wedge$ ile "herkes öğrenci" demiş olursun.',
      viz: {
        t: 'table',
        head: ['$x$', '$\\ddot{O}(x)$', '$G(x)$', '$\\ddot{O} \\wedge G$', '$\\ddot{O} \\rightarrow G$'],
        rows: [
          ['$a$', '$1$', '$0$', '$0$', '$0$'],
          ['$b$', '$0$', '$0$', '$0$', { s: '$1$', tone: 'err' }],
        ],
      },
    },
    {
      k: 'quiz',
      text: '"Her öğrencinin en az bir danışmanı vardır." $\\ddot{O}(x)$: $x$ öğrenci, $D(y, x)$: $y$, $x$\'in danışmanı. Doğru çeviri hangisidir?',
      options: ['$\\exists y\\, \\forall x\\, (\\ddot{O}(x) \\rightarrow D(y, x))$', '$\\forall x\\, \\exists y\\, (\\ddot{O}(x) \\wedge D(y, x))$', '$\\forall x\\, (\\ddot{O}(x) \\rightarrow \\exists y\\, D(y, x))$', '$\\forall x\\, (\\ddot{O}(x) \\wedge \\exists y\\, D(y, x))$', '$\\exists x\\, (\\ddot{O}(x) \\rightarrow \\exists y\\, D(y, x))$'],
      answer: 2,
      why: 'Önce öğrenciyi seç, sonra ona bir danışman bul. $\\exists y\\, \\forall x$ "herkesin danışmanı aynı kişi" der. $\\wedge$ kullanan şıklar "herkes öğrencidir" iddiasını ekler.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1879 ve 1929',
      who: 'Gottlob Frege, Kurt Gödel',
      text: 'Frege 1879\'daki *Begriffsschrift* adlı kitabında niceleyicileri ilk kez kesin biçimde tanımladı.\n\nGödel 1929\'daki doktora tezinde birinci dereceden mantığın tamlığını ispatladı. İki yıl sonra aritmetiğin **eksikliğini** ispatlayacaktı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Veritabanları: SQL sorguları birinci dereceden formüllerdir. "Her siparişi teslim edilmiş müşteriler" bir $\\forall$ sorgusudur.\n- Yazılım doğrulama: bir programın koşulları birinci dereceden formüllerle yazılıp çözücülere denetletilir.\n- Analizdeki $\\varepsilon$–$\\delta$ tanımları bu dille yazılır.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Dil: yüklemler, fonksiyonlar, $\\forall$, $\\exists$. Anlam: yapı (evren + yorum).\n- Değil: $\\neg \\forall \\equiv \\exists \\neg$, $\\neg \\exists \\equiv \\forall \\neg$.\n- Gödel tamlığı: $\\models$ ile $\\vdash$ aynı.\n\nKarıştırma: $\\forall x\\, \\exists y$ ile $\\exists y\\, \\forall x$; ve "her ... ise" ($\\rightarrow$) ile "bazı ... ve" ($\\wedge$).',
    },
  ],
  gens: [
    // count the elements of a finite model that satisfy a formula
    (r, lv) => {
      const n = r.int(lv === 1 ? 6 : 8, lv === 1 ? 10 : 16);
      const D = Array.from({ length: n }, (_, i) => i + 1);
      const div = (a: number, b: number) => b % a === 0;
      const k = r.int(3, n - 2);
      const forms: { s: string; f: (x: number) => boolean; neg?: boolean; vac?: boolean }[][] = [
        [
          { s: '\\exists y\\, (y \\ne x \\wedge x \\mid y)', f: (x) => D.some((y) => y !== x && div(x, y)) },
          { s: `\\exists y\\, (x + y = ${k + 1})`, f: (x) => D.some((y) => x + y === k + 1) },
          { s: `\\forall y\\, (y \\mid x \\rightarrow y \\le ${k})`, f: (x) => D.every((y) => !div(y, x) || y <= k) },
        ],
        [
          { s: '\\exists y\\, (y \\ne 1 \\wedge y \\ne x \\wedge y \\mid x)', f: (x) => D.some((y) => y !== 1 && y !== x && div(y, x)) },
          { s: `\\forall y\\, (x \\mid y \\rightarrow y \\le ${k})`, f: (x) => D.every((y) => !div(x, y) || y <= k) },
          { s: '\\exists y\\, (y \\cdot y = x)', f: (x) => D.some((y) => y * y === x) },
        ],
        [
          { s: '\\forall y\\, ((y \\mid x \\wedge y \\ne 1) \\rightarrow y = x)', f: (x) => D.every((y) => !(div(y, x) && y !== 1) || y === x), vac: true },
          { s: '\\forall y\\, (x \\mid y \\rightarrow y = x)', f: (x) => D.every((y) => !div(x, y) || y === x), vac: false },
          { s: '\\exists y\\, \\exists z\\, (y \\ne z \\wedge y \\mid x \\wedge z \\mid x \\wedge y \\cdot z = x \\wedge y \\ne 1 \\wedge z \\ne 1)', f: (x) => D.some((y) => D.some((z) => y !== z && y * z === x && y !== 1 && z !== 1)) },
        ],
      ];
      const fm = r.pick(forms[lv - 1]);
      const yes = D.filter(fm.f);
      const ans = yes.length;
      return numQ({
        text: `Evren $D = \\{1, 2, \\dots, ${n}\\}$; $x \\mid y$: "$x$, $y$\'yi böler". $D$\'deki kaç $x$ için $${fm.s}$ doğrudur?`,
        ans,
        wrong: [n - ans, ans - 1, ans + 1, fm.vac ? ans - 1 : ans + 2],
        sol: [`Her $x \\in D$ için formülü denetle.`, yes.length ? `Doğru yapanlar: $${yes.join(', ')}$` : 'Hiçbir $x$ formülü doğru yapmıyor.', ...(fm.vac ? ['$x = 1$ için öncül hiç sağlanmaz; koşul boş yere doğrudur.'] : []), `Yanıt: $${ans}$`],
      });
    },
    // the negation of a quantified sentence
    (r, lv) => {
      const flip = (q: string) => (q === '\\forall' ? '\\exists' : '\\forall');
      const nq = lv;
      const vs = ['x', 'y', 'z'].slice(0, nq);
      const qs = vs.map(() => r.pick(['\\forall', '\\exists']));
      const P = r.pick(['P', 'R', 'S']);
      const args = vs.join(', ');
      const kind = lv === 1 ? r.pick(['atom', 'imp']) : r.pick(['atom', 'imp', 'and']);
      const A = `A(${vs[0]})`;
      const Bm = `${P}(${args})`;
      const M = kind === 'atom' ? Bm : kind === 'imp' ? `${A} \\rightarrow ${Bm}` : `${A} \\wedge ${Bm}`;
      const negM = kind === 'atom' ? `\\neg ${Bm}` : kind === 'imp' ? `${A} \\wedge \\neg ${Bm}` : `\\neg ${A} \\vee \\neg ${Bm}`;
      const wrongNegM = kind === 'atom' ? Bm : kind === 'imp' ? `\\neg ${A} \\rightarrow \\neg ${Bm}` : `\\neg ${A} \\wedge \\neg ${Bm}`;
      const pre = (q: string[]) => q.map((x, i) => `${x} ${vs[i]}\\,`).join(' ');
      const fq = qs.map(flip);
      const right = `$${pre(fq)} (${negM})$`;
      const firstOnly = [flip(qs[0]), ...qs.slice(1)];
      const cands = [`$${pre(qs)} (${negM})$`, `$${pre(fq)} (${M})$`, `$${pre(fq)} (${wrongNegM})$`, `$${pre(firstOnly)} (${negM})$`, `$${pre(qs)} (${wrongNegM})$`, `$${pre(fq)} (\\neg ${A} \\rightarrow ${Bm})$`];
      return mcq({
        text: `$${pre(qs)} (${M})$ cümlesinin değiline denk olan hangisidir?`,
        right,
        wrong: four(right, cands),
        sol: ['Her niceleyiciyi çevir: $\\neg \\forall \\equiv \\exists \\neg$, $\\neg \\exists \\equiv \\forall \\neg$.', `Niceleyiciler: $${pre(fq)}$`, kind === 'imp' ? '$\\neg (A \\rightarrow B) \\equiv A \\wedge \\neg B$' : kind === 'and' ? '$\\neg (A \\wedge B) \\equiv \\neg A \\vee \\neg B$' : 'İçteki yüklemin önüne $\\neg$ gelir.', `Sonuç: ${right}`],
      });
    },
    // which sentence is true in N, Z or Q
    (r, lv) => {
      const u = lv - 1;
      const yes = SENTS.filter((s) => s.t[u]);
      const no = SENTS.filter((s) => !s.t[u]);
      const right = r.pick(yes);
      const wrong = r.shuffle(no).slice(0, 4);
      return mcq({
        text: `Olağan $<$, $+$, $\\cdot$ ile $(${UNIV[u]}, <, +, \\cdot)$ yapısında hangi cümle doğrudur?${u === 0 ? ' ($\\mathbb{N} = \\{0, 1, 2, \\dots\\}$)' : ''}`,
        right: `$${right.s}$`,
        wrong: wrong.map((s) => `$${s.s}$`),
        sol: [`Doğru şık "${right.mean}" der; bu $${UNIV[u]}$ içinde sağlanır.`, `Örneğin $${wrong[0].s}$ cümlesi "${wrong[0].mean}" der; $${UNIV[u]}$ içinde bir karşı örnek vardır.`],
      });
    },
  ],
};


// ---------------------------------------------------------------- Turing makinesi
type Move = -1 | 1;
/** a transition table: key `${state},${symbol}` → [write, next state, move]; '_' is the blank */
type Table = Record<string, [string, string, Move]>;

/** runs a machine; the tape grows when the head leaves it */
function runTM(table: Table, input: string, head: number, max = 500) {
  const tape = ['_', ...input.split(''), '_'];
  let h = head + 1;
  let state = 'q0';
  let steps = 0;
  const trace: { tape: string[]; head: number; state: string }[] = [{ tape: [...tape], head: h, state }];
  while (state !== 'qH' && steps < max) {
    const key = `${state},${tape[h]}`;
    const t = table[key];
    if (!t) break;
    tape[h] = t[0];
    state = t[1];
    h += t[2];
    steps++;
    if (h < 0) {
      tape.unshift('_');
      h = 0;
    }
    if (h >= tape.length) tape.push('_');
    trace.push({ tape: [...tape], head: h, state });
  }
  const out = tape.join('').replace(/^_+|_+$/g, '');
  return { out, steps, state, trace };
}

const INC: Table = { 'q0,1': ['0', 'q0', -1], 'q0,0': ['1', 'qH', 1], 'q0,_': ['1', 'qH', 1] };
const ADD: Table = { 'q0,1': ['1', 'q0', 1], 'q0,0': ['1', 'q1', 1], 'q1,1': ['1', 'q1', 1], 'q1,_': ['_', 'q2', -1], 'q2,1': ['_', 'qH', 1] };
const NOT: Table = { 'q0,0': ['1', 'q0', 1], 'q0,1': ['0', 'q0', 1], 'q0,_': ['_', 'qH', -1] };

const cell = (c: string) => (c === '_' ? '␣' : `$${c}$`);
const incTrace = runTM(INC, '10111', 4).trace;
/** a tape with blanks at both ends; the head (0-based in `input`) is coloured and the state is written under it */
const tapeViz = (input: string, head: number, state = 'q_0'): TableViz => {
  const cs = ['_', ...input.split(''), '_'];
  return {
    t: 'table',
    rows: [cs.map((c, i): Cell => (i === head + 1 ? { s: cell(c), tone: 'acc' } : cell(c))), cs.map((_, i) => (i === head + 1 ? `$\\uparrow ${state}$` : ''))],
  };
};
const bin = (x: number) => x.toString(2);

const turing: Lesson = {
  id: 'uni-turing-makinesi',
  goal: 'Turing makinesinin parçalarını tanımlar, verilen bir geçiş tablosunu adım adım çalıştırır ve Church–Turing tezinin ne söylediğini açıklayabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: '"Algoritma" sözünü sezgiyle kullanırız: sonlu, kesin adımlarla ilerleyen bir yöntem. Bir problem için algoritma **bulmak** için bu sezgi yeter.\n\nAma bir problemin **hiçbir** algoritmayla çözülemeyeceğini ispatlamak için algoritmanın kesin bir tanımı gerekir.',
    },
    {
      k: 'explain',
      text: 'Bir **Turing makinesi**:\n\n- iki yöne sonsuz, hücrelere bölünmüş bir şerit ve bir hücreyi okuyup yazan bir kafa,\n- sonlu bir **durum** kümesi $Q$: başlangıç $q_0$, durma $q_H$,\n- bir **geçiş fonksiyonu** $\\delta(q, a) = (b, q\', d)$: $q$ durumunda $a$ okununca $b$ yaz, $q\'$ durumuna geç, $d$ yönünde bir hücre kay.',
      viz: tapeViz('1011', 3),
      rule: 'Turing makinesi: şerit, kafa, sonlu durum kümesi ve $\\delta(q, a) = (b, q\', d)$ geçiş fonksiyonu.',
    },
    {
      k: 'explain',
      text: 'Örnek: ikili bir sayıya $1$ ekleyen makine. Kafa en sağdaki basamaktan başlar; ␣ boş hücredir.\n\n$1$ okudukça $0$ yazıp sola gider (elde taşır). İlk $0$\'ı ya da boş hücreyi $1$ yapar ve durur.',
      viz: {
        t: 'table',
        head: ['Durum', 'Okunan', 'Yaz', 'Kay', 'Yeni durum'],
        rows: [
          ['$q_0$', '$1$', '$0$', '$\\leftarrow$', '$q_0$'],
          ['$q_0$', '$0$', '$1$', '$\\rightarrow$', '$q_H$'],
          ['$q_0$', '␣', '$1$', '$\\rightarrow$', '$q_H$'],
        ],
      },
      rule: 'Makine $q_H$ durumuna girince durur; o anda şeritte yazan, çıktıdır.',
    },
    {
      k: 'example',
      text: 'Makineyi $10111$ ($23$) üzerinde çalıştır. Sürgü adımı değiştirir; alt satır kafanın yerini ve durumu gösterir.',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: incTrace.length - 1, value: 0 },
        view: (t) => {
          const c = incTrace[t];
          const st = c.state === 'qH' ? 'q_H' : 'q_0';
          return { t: 'table', rows: [c.tape.map((x, i): Cell => (i === c.head ? { s: cell(x), tone: c.state === 'qH' ? 'ok' : 'acc' } : cell(x))), c.tape.map((_, i) => (i === c.head ? `$\\uparrow ${st}$` : ''))] };
        },
        play: true,
        caption: (t) => (t === incTrace.length - 1 ? 'Makine durdu: şeritte $11000 = 24$ yazıyor.' : t === 0 ? 'Başlangıç: kafa en sağdaki $1$\'de, durum $q_0$.' : `${t}. adım: $1$ yerine $0$ yazıldı, kafa sola kaydı. Durum yine $q_0$.`),
      },
      lines: [
        'Başlangıç: kafa en sağdaki $1$\'de, durum $q_0$.',
        '1.–3. adım: üç $1$ sırayla $0$ olur, kafa her seferinde sola kayar.',
        '4. adım: kafa $0$ okur, $1$ yazar ve $q_H$ durumuna geçer.',
        'Şerit: $11000$. Bu $24 = 23 + 1$\'dir.',
        'Adım sayısı: sondaki $1$\'lerin sayısı artı bir.',
      ],
    },
    {
      k: 'quiz',
      text: 'Aynı makine $111$ üzerinde çalışınca şeritte ne yazar?',
      viz: tapeViz('111', 2),
      options: ['$000$', '$1110$', '$110$', '$1000$', '$0001$'],
      answer: 3,
      why: 'Üç $1$ sırayla $0$ olur; kafa soldaki boş hücreye varır ve oraya $1$ yazar: $1000 = 8 = 7 + 1$. $000$, boş hücre kuralını unutmaktır.',
    },
    {
      k: 'input',
      text: 'Şeritte $101$ yazıyor. Makineyi art arda üç kez çalıştırıyorsun (her seferinde kafa en sağdan başlar). Sonuç onluk tabanda kaçtır?',
      viz: tapeViz('101', 2),
      answer: 8,
      hints: ['Her çalışma sayıya $1$ ekler.', '$101 = 5$.'],
      solution: '$101 \\to 110 \\to 111 \\to 1000$. Onluk: $5 + 3 = 8$.',
    },
    {
      k: 'explain',
      text: '**Church–Turing tezi**: algoritmayla hesaplanabilen her fonksiyon bir Turing makinesiyle hesaplanabilir.\n\nBu bir teorem değildir; "algoritma" kesin tanımlı değildir. Ama bilinen her hesap modeli aynı fonksiyonları hesaplar. Ayrıca **evrensel** bir makine vardır: başka bir makinenin tablosunu okuyup onu taklit eder.',
      viz: {
        t: 'table',
        head: ['Model', 'Kim', 'Sınıf'],
        rows: [
          ['Turing makinesi', 'Turing, 1936', { s: 'aynı', tone: 'ok' }],
          ['λ-hesabı', 'Church, 1936', { s: 'aynı', tone: 'ok' }],
          ['özyineleme', 'Gödel, Kleene', { s: 'aynı', tone: 'ok' }],
          ['Python, C', 'bugün', { s: 'aynı', tone: 'ok' }],
        ],
      },
      rule: 'Church–Turing tezi: sezgisel olarak hesaplanabilir = Turing makinesiyle hesaplanabilir. Tez, ispatlanmış bir teorem değildir.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      viz: {
        t: 'dyn',
        param: { label: 'Adım', min: 0, max: 12, value: 0 },
        play: true,
        view: (t) => {
          const idx = [t - 2, t - 1, t, t + 1, t + 2, t + 3];
          return { t: 'table', head: idx.map((i) => `${i}`), rows: [idx.map((i): Cell => (i === t ? { s: '␣', tone: 'acc' } : '␣')), idx.map((i) => (i === t ? '$\\uparrow q_0$' : ''))] };
        },
        caption: (t) => `${t === 0 ? 'Başlangıçta' : `${t}. adımdan sonra`} kafa ${t}. hücrede, durum yine $q_0$. Kural hep "sağa kay" der; $q_H$ hiç gelmez.`,
      },
      text: 'Makine durmayabilir: $q_0$ durumunda her simgede sağa kayan bir makine sonsuza dek çalışır. Bu yüzden bir makine **kısmi** bir fonksiyon hesaplar: bazı girdilerde çıktı yoktur.\n\nŞerit sonsuzdur, ama her an yalnız sonlu sayıda hücre doludur.',
    },
    {
      k: 'quiz',
      text: 'Hangisi doğrudur?',
      options: ['Church–Turing tezi ispatlanmış bir teoremdir', 'Her Turing makinesi her girdide durur', 'Şeridin uzunluğu baştan sabittir', 'Bir Turing makinesinin durum kümesi sonludur', 'Evrensel makine, öteki makinelerin hesaplayamadığı fonksiyonları hesaplar'],
      answer: 3,
      why: 'Tanım gereği $Q$ sonludur; makinenin "belleği" şerittir. Tez ispatlanamaz, makine durmayabilir, şerit sınırsızdır. Evrensel makine yalnız taklit eder; yeni bir fonksiyon hesaplamaz.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1936',
      who: 'Alan Turing',
      text: 'Turing, bir şeridi okuyan ve basit kurallarla yazan hayalî bir makine tanımladı. Amacı Hilbert\'in "karar problemi"ni yanıtlamaktı.\n\nAynı yıl Alonzo Church λ-hesabıyla başka bir tanım verdi. İki tanımın aynı fonksiyonları kapsadığı kısa sürede gösterildi. Henüz elektronik bilgisayar yoktu.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Python, C, Java gibi diller Turing makinesiyle aynı güçtedir: **Turing-tam**dır.\n- Evrensel makine, programı bellekte veri gibi tutan bugünkü bilgisayarın fikridir.\n- Karmaşıklık kuramı (P ve NP) bir algoritmanın hızını Turing makinesinin adım sayısıyla ölçer.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- Makine: şerit, kafa, sonlu durumlar, $\\delta(q, a) = (b, q\', d)$.\n- Çalıştırma: her adımda tablodaki tek satır uygulanır.\n- Church–Turing tezi: algoritma = Turing makinesi.\n\nKarıştırma: durum kümesi sonludur, şerit sınırsızdır. Makinenin durması garanti değildir.',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [5, 0], P: [0.7, 0], Q: [4.3, 0], L: [0, 1.1], F: [0.236, 0.659], G: [-0.236, 0.659] },
        circles: [{ c: 'A', r: 0.7, tone: 'acc' }, { c: 'B', r: 0.7, tone: 'ok' }],
        segs: [{ s: 'PQ', arrow: true, tone: 'fg' }],
        arcs: [{ c: 'L', from: 'F', to: 'G', tone: 'fg' }],
        texts: [
          { at: [0, 0], s: 'q₀', tone: 'acc' },
          { at: [5, 0], s: 'qH', tone: 'ok' },
          { at: [0, 1.95], s: '1 → 0, ←', tone: 'info' },
          { at: [2.5, 0.4], s: '0 → 1, →', tone: 'info' },
          { at: [2.5, -0.45], s: '␣ → 1, →', tone: 'info' },
        ],
        hide: ['A', 'B', 'P', 'Q', 'L', 'F', 'G'],
        note: '+1 makinesinin durum şeması',
      },
    },
  ],
  gens: [
    // steps of the +1 machine
    (r, lv) => {
      if (lv === 3) {
        const m = r.int(4, 12);
        let tot = 0;
        let tape = '0';
        const each: number[] = [];
        for (let i = 0; i < m; i++) {
          const res = runTM(INC, tape, tape.length - 1);
          tot += res.steps;
          each.push(res.steps);
          tape = res.out;
        }
        return numQ({
          text: `Şeritte $0$ yazıyor. $+1$ makinesini art arda $${m}$ kez çalıştırıyorsun; her seferinde kafa en sağdaki basamaktan başlar. Toplam kaç adım atılır?`,
          ans: tot,
          wrong: [m, 2 * m, tot + 1, tot - 1, m * tape.length],
          sol: ['Bir çalışmanın adım sayısı: sondaki $1$\'lerin sayısı artı bir.', `Sırayla: $${each.join(' + ')}$`, `Toplam: $${tot}$ (son şerit: $${tape}$)`],
        });
      }
      const x = lv === 1 ? r.int(5, 31) : r.int(40, 255);
      const s = bin(x);
      const res = runTM(INC, s, s.length - 1);
      const trail = s.length - s.replace(/1+$/, '').length;
      return numQ({
        text: `$+1$ makinesi (tablo: $1 \\to 0, \\leftarrow$; $0$ ya da ␣ $\\to 1$, dur) $${s}$ üzerinde çalışıyor. Kafa en sağdaki basamaktan başlıyor. Makine kaç adımda durur?`,
        ans: res.steps,
        wrong: [trail, s.length, res.steps + 1, s.length + 1, trail + 2],
        sol: [`Sondaki $1$\'ler: $${trail}$ tane; her biri bir adımda $0$ olur.`, `Sonra bir adımda ${trail === s.length ? 'soldaki boş hücreye' : '$0$\'a'} $1$ yazılır.`, `Toplam: $${res.steps}$ adım; sonuç $${res.out}$.`],
      });
    },
    // run a given table
    (r, lv) => {
      if (lv === 3) {
        const L = r.int(4, 6);
        const x = r.int(1, 2 ** L - 1);
        const s = x.toString(2).padStart(L, '0');
        const c = runTM(NOT, s, 0).out;
        const ans = (2 ** L - x) % 2 ** L;
        return numQ({
          text: `$${L}$ hücrelik şeritte $${s}$ yazıyor. Önce **tümleyen** makinesi her $0$\'ı $1$, her $1$\'i $0$ yapıyor. Sonra $+1$ makinesi çalışıyor; şeridin solundan taşan basamak atılıyor. Sonuç onluk tabanda kaçtır?`,
          ans,
          wrong: [2 ** L - 1 - x, x, x + 1, 2 ** L - x + 1, 2 ** L + 1 - x - 2],
          sol: [`Tümleyen: $${c}$ (onluk $${2 ** L - 1 - x}$)`, `$+1$: $${2 ** L - x}$`, `Sonuç $2^{${L}} - ${x} = ${ans}$. Bu, bilgisayarlarda $-${x}$ sayısının ikiye tümleyen yazılışıdır.`],
        });
      }
      const a = r.int(1, 6);
      const b = r.int(1, 6);
      const res = runTM(ADD, '1'.repeat(a) + '0' + '1'.repeat(b), 0);
      const ones = res.out.split('').filter((c) => c === '1').length;
      const viz = {
        t: 'table' as const,
        head: ['Durum', 'Okunan', 'Yaz', 'Kay', 'Yeni'],
        rows: [
          ['$q_0$', '$1$', '$1$', '$\\rightarrow$', '$q_0$'],
          ['$q_0$', '$0$', '$1$', '$\\rightarrow$', '$q_1$'],
          ['$q_1$', '$1$', '$1$', '$\\rightarrow$', '$q_1$'],
          ['$q_1$', '␣', '␣', '$\\leftarrow$', '$q_2$'],
          ['$q_2$', '$1$', '␣', '$\\rightarrow$', '$q_H$'],
        ],
      };
      return numQ({
        text: `Tablodaki makine şeritte $${'1'.repeat(a)}0${'1'.repeat(b)}$ ile başlıyor; kafa en soldaki $1$\'de. ${lv === 1 ? 'Makine durunca şeritte kaç tane $1$ kalır?' : 'Makine kaç adımda durur?'}`,
        viz,
        ans: lv === 1 ? ones : res.steps,
        wrong: lv === 1 ? [a + b + 1, a * b, a + b - 1, b] : [a + b, a + b + 1, a + b + 2, a + b + 4],
        sol: [`$q_0$: $${a}$ tane $1$ geçilir (${a} adım), $0$ bir $1$ olur (1 adım).`, `$q_1$: $${b}$ tane $1$ geçilir, boş hücrede sola dönülür (${b + 1} adım).`, `$q_2$: son $1$ silinir (1 adım). Şeritte $${a + b}$ tane $1$ kalır: $${a} + ${b}$.`, lv === 1 ? `Yanıt: $${ones}$` : `Toplam: $${a} + 1 + ${b + 1} + 1 = ${res.steps}$ adım`],
      });
    },
    // concepts
    (r, lv) => {
      const pool: { q: string; right: string; wrong: string[]; sol: string }[][] = [
        [
          {
            q: 'Turing makinesinde hangisi **sonlu** olmak zorundadır?',
            right: 'Durumlar kümesi',
            wrong: ['Şeridin uzunluğu', 'Makinenin attığı adım sayısı', 'Girdinin uzunluğuna göre bellek', 'Hesaplanabilen fonksiyonların sayısı'],
            sol: 'Durum kümesi ve alfabe sonludur. Şerit sınırsızdır; adım sayısı sonsuz olabilir (makine durmayabilir).',
          },
          {
            q: '$\\delta(q_0, 1) = (0, q_0, \\leftarrow)$ satırı ne söyler?',
            right: '$q_0$ durumunda $1$ okunursa $0$ yaz, $q_0$\'da kal, sola kay',
            wrong: ['$q_0$ durumunda $0$ okunursa $1$ yaz, sola kay', '$q_0$ durumunda $1$ okunursa dur', '$1$ okunursa sağa kay ve $q_0$\'a geç', '$q_0$ durumunda şeridin tamamını $0$ yap'],
            sol: '$\\delta(q, a) = (b, q\', d)$: $a$ okunan, $b$ yazılan, $q\'$ yeni durum, $d$ yön.',
          },
        ],
        [
          {
            q: 'Church–Turing tezi için hangisi doğrudur?',
            right: 'Sezgisel "hesaplanabilir" kavramını Turing makinesiyle özdeşleştiren bir savdır',
            wrong: ['Gödel\'in ispatladığı bir teoremdir', 'Her fonksiyonun hesaplanabilir olduğunu söyler', 'Turing makinesinin bilgisayardan yavaş olduğunu söyler', 'Yalnız sonlu şeritli makineler için geçerlidir'],
            sol: '"Algoritma" kesin tanımlı olmadığı için tez ispatlanamaz; bilinen bütün modellerin denk çıkması onu destekler.',
          },
          {
            q: '**Evrensel** Turing makinesi ne yapar?',
            right: 'Girdi olarak bir makinenin tablosunu ve girdisini alıp onu taklit eder',
            wrong: ['Her girdide durur', 'Her makinenin durup durmayacağını söyler', 'Sonsuz sayıda durumu vardır', 'Öteki makinelerden daha çok fonksiyon hesaplar'],
            sol: 'Evrensel makine sonlu bir tablodur; programı veri olarak okur. Hesaplayabildiği fonksiyonlar, makinelerin hesaplayabildikleriyle aynıdır.',
          },
        ],
        [
          {
            q: 'Turing makinelerinin kümesi için hangisi doğrudur?',
            right: 'Sayılabilir sonsuzdur; çünkü her makine sonlu bir tabloyla yazılır',
            wrong: ['Sonludur', 'Gerçel sayılar kadar çoktur', 'Her $f : \\mathbb{N} \\to \\{0, 1\\}$ fonksiyonu için bir makine vardır', 'Sayılamaz; çünkü şerit sonsuzdur'],
            sol: 'Tablolar sonlu dizgilerdir; dizgiler sayılabilir. $\\mathbb{N} \\to \\{0, 1\\}$ fonksiyonları ise Cantor\'a göre sayılamaz: çoğu fonksiyon hesaplanamaz.',
          },
          {
            q: 'Bir makine bazı girdilerde durmuyorsa hangisi doğrudur?',
            right: 'Kısmi bir fonksiyon hesaplar: o girdilerde çıktısı yoktur',
            wrong: ['Makine hatalıdır, Turing makinesi sayılmaz', 'Çıktısı $0$ kabul edilir', 'Durum kümesi sonsuzdur', 'Şerit sonludur'],
            sol: 'Durmama tanıma aykırı değildir. Hesaplanan fonksiyon yalnız makinenin durduğu girdilerde tanımlıdır.',
          },
        ],
      ];
      const it = r.pick(pool[lv - 1]);
      return mcq({ text: it.q, right: it.right, wrong: r.shuffle(it.wrong), sol: [it.sol] });
    },
  ],
};

// ---------------------------------------------------------------- Durma problemi
const HALT5 = [
  [1, 0, 1, 1, 0],
  [0, 0, 1, 0, 1],
  [1, 1, 1, 0, 0],
  [0, 1, 0, 0, 1],
  [1, 1, 0, 1, 1],
];
const hs = (x: number) => (x ? 'D' : '∞');
const HALT4 = [
  ['D', '∞', 'D', 'D'],
  ['∞', '∞', 'D', '∞'],
  ['D', 'D', 'D', '∞'],
  ['∞', 'D', '∞', '∞'],
];
/** the 4 × 4 halting table; the diagonal is coloured; `dRow` is the row of the machine D */
const halt4 = (dRow: string[]): TableViz => ({
  t: 'table',
  head: ['', '$\\langle M_1 \\rangle$', '$\\langle M_2 \\rangle$', '$\\langle M_3 \\rangle$', '$\\langle M_4 \\rangle$'],
  rows: [...HALT4.map((row, i): Cell[] => [`$M_${i + 1}$`, ...row.map((x, j): Cell => (i === j ? { s: x, tone: 'warn' } : x))]), ['$D$', ...dRow.map((x): Cell => ({ s: x, tone: 'acc' }))]],
});

const durma: Lesson = {
  id: 'uni-durma-problemi',
  goal: 'Durma probleminin karar verilemez olduğunu köşegen yöntemiyle ispatlayabilir, karar verilebilir ile yarı karar verilebilir problemleri ayırabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Bir programın donup kalacağını önceden söyleyen bir araç çok değerli olurdu. Herhangi bir programı ve girdisini alıp "durur" ya da "durmaz" diyen bir program yazılabilir mi?\n\nTuring 1936\'da yanıtın **hayır** olduğunu ispatladı.',
      viz: {
        t: 'tree',
        root: { label: 'program + girdi', tone: 'fg', kids: [{ label: 'denetleyici?', tone: 'warn', kids: [{ label: 'durur', tone: 'ok' }, { label: 'durmaz', tone: 'err' }] }] },
      },
    },
    {
      k: 'explain',
      text: '$\\langle M \\rangle$: $M$ makinesinin tablosunun dizgi olarak yazılışı. $H(M, w) = 1$, eğer $M$ girdi $w$ üzerinde durursa; yoksa $0$.\n\nBir problem için her girdide duran ve doğru evet/hayır yanıtı veren bir makine varsa, problem **karar verilebilir**dir. $H$ karar verilebilir mi?',
      viz: {
        t: 'table',
        head: ['$M$', '$w$', '$H(M, w)$'],
        rows: [
          ['$+1$ makinesi', '$101$', { s: '$1$', tone: 'ok' }],
          ['hep sağa kayan makine', '␣', { s: '$0$', tone: 'err' }],
        ],
      },
      rule: 'Karar verilebilir problem: her girdide duran ve doğru evet/hayır yanıtını veren bir Turing makinesi olan problem.',
    },
    {
      k: 'explain',
      text: 'Makineler sayılabilir: $M_1, M_2, \\dots$ Tablo: $M_i$, $\\langle M_j \\rangle$ girdisinde durur mu? (D: durur, ∞: durmaz.)\n\nKöşegenin **tersini** yapan bir $D$ makinesi düşün: $M_i$, $\\langle M_i \\rangle$ üzerinde durursa $D$ döngüye girer; durmazsa $D$ durur.',
      viz: halt4(HALT4.map((row, i) => (row[i] === 'D' ? '∞' : 'D'))),
    },
    {
      k: 'quiz',
      text: 'Tabloya göre $D$ makinesi $\\langle M_2 \\rangle$ girdisinde ne yapar?',
      viz: {
        t: 'table',
        head: ['', '$\\langle M_1 \\rangle$', '$\\langle M_2 \\rangle$', '$\\langle M_3 \\rangle$', '$\\langle M_4 \\rangle$'],
        rows: [
          ['köşegen', ...HALT4.map((row, i): Cell => ({ s: row[i], tone: 'warn' }))],
          ['$D$', '?', '?', '?', '?'],
        ],
      },
      options: ['Sonsuza dek çalışır', '$M_2$ ile aynı şeyi yapar', 'Durur', 'Hata verir', '$M_3$ gibi davranır'],
      answer: 2,
      why: 'Köşegen hücresi: $M_2$, $\\langle M_2 \\rangle$ üzerinde durmaz (∞). $D$ tersini yapar: durur. Böylece $D$, $M_2$\'den en az bu hücrede ayrılır.',
    },
    {
      k: 'example',
      text: '**Teorem**: $H$\'yi hesaplayan, her girdide duran bir Turing makinesi yoktur.',
      lines: [
        'Tersini varsay: $H$\'yi hesaplayan ve hep duran bir makine var.',
        '$D$\'yi kur: girdi $\\langle M \\rangle$ için $H(M, \\langle M \\rangle)$ hesapla.',
        'Sonuç $1$ ise sonsuz döngüye gir; $0$ ise dur.',
        '$D$\'yi kendi tablosu $\\langle D \\rangle$ üzerinde çalıştır.',
        '$D$ durursa $H(D, \\langle D \\rangle) = 1$; tanım gereği $D$ döngüye girer. Çelişki.',
        '$D$ durmazsa $H = 0$; tanım gereği $D$ durur. Yine çelişki.',
        'Öyleyse varsayım yanlıştır: durma problemi karar verilemez.',
      ],
    },
    {
      k: 'explain',
      text: 'Köşegen neden işe yarar? $D$ her $M_k$ ile $k$. sütunda ayrılır, bu yüzden listede hiçbir satıra eşit olamaz. Bu, Cantor\'un köşegen yönteminin aynısıdır.\n\nSürgüyle bir satır seç.',
      viz: {
        t: 'dyn',
        param: { label: '$k$', min: 1, max: 5, value: 2 },
        play: true,
        view: (k) => ({
          t: 'table',
          head: ['', ...HALT5.map((_, j) => `$\\langle M_${j + 1} \\rangle$`)],
          rows: [
            ['köşegen', ...HALT5.map((row, j): Cell => ({ s: hs(row[j]), tone: 'warn' }))],
            [{ s: `$M_${k}$`, tone: 'info' }, ...HALT5[k - 1].map((x, j): Cell => (j === k - 1 ? { s: hs(x), tone: 'warn' } : hs(x)))],
            ['$D$', ...HALT5.map((_, j): Cell => (j === k - 1 ? { s: hs(1 - HALT5[j][j]), tone: 'err' } : { s: hs(1 - HALT5[j][j]), tone: 'acc' }))],
          ],
        }),
        caption: (k) => `Köşegende $M_${k}$ ${HALT5[k - 1][k - 1] ? 'durur' : 'durmaz'}, $D$ ${HALT5[k - 1][k - 1] ? 'durmaz' : 'durur'}: $D \\ne M_${k}$.`,
      },
    },
    {
      k: 'input',
      text: 'Tablonun köşegeninde ilk beş hücre sırayla D, ∞, ∞, D, ∞ olsun. $D$ makinesi $\\langle M_1 \\rangle, \\dots, \\langle M_5 \\rangle$ girdilerinin kaçında durur?',
      viz: {
        t: 'table',
        head: ['', '$1$', '$2$', '$3$', '$4$', '$5$'],
        rows: [
          ['köşegen', ...['D', '∞', '∞', 'D', '∞'].map((x): Cell => ({ s: x, tone: 'warn' }))],
          ['$D$', '?', '?', '?', '?', '?'],
        ],
      },
      answer: 3,
      hints: ['$D$ köşegenin tersini yapar.'],
      solution: 'Köşegende ∞ olan her yerde $D$ durur: $2$., $3$. ve $5$. girdiler. Yanıt: $3$.',
    },
    {
      k: 'explain',
      text: '**İndirgeme**: $H$\'yi bir $P$ problemine çeviren bir algoritma varsa, $P$ de karar verilemez. Yoksa $P$\'nin çözümü $H$\'yi çözerdi.\n\n**Rice teoremi**: bir programın hesapladığı fonksiyonla ilgili, her programa uymayan ve bazı programlara uyan her özellik karar verilemez.',
      viz: {
        t: 'tree',
        root: { label: 'H sorusu: (M, w)', tone: 'fg', kids: [{ label: 'P sorusu', edge: 'çevir', tone: 'info', kids: [{ label: 'H yanıtı', edge: 'P çözücüsü', tone: 'err' }] }] },
      },
      rule: 'Rice teoremi: programın davranışıyla ilgili önemsiz olmayan her özellik karar verilemez.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: '"Karar verilemez", "yanıtı bilinmiyor" demek değildir. Tek tek her program ya durur ya durmaz. Olmayan şey, **bütün** programlar için çalışan tek bir yöntemdir.\n\n$H$ **yarı karar verilebilir**dir: makineyi çalıştırır, durursa "evet" dersin. "Hayır" demek için ne kadar bekleyeceğini bilemezsin.',
      rule: 'Durma problemi yarı karar verilebilirdir (evet yanıtları doğrulanır) ama karar verilebilir değildir.',
      viz: {
        t: 'dyn',
        param: { label: 'Beklenen adım', min: 0, max: 20, value: 0 },
        play: true,
        view: (t) => ({
          t: 'table',
          head: ['', 'Attığı adım', 'Durum'],
          rows: [
            ['$M_1$', `$${Math.min(t, 13)}$`, t >= 13 ? { s: 'durdu: evet', tone: 'ok' } : { s: 'çalışıyor', tone: 'acc' }],
            ['$M_2$', `$${t}$`, { s: 'çalışıyor', tone: 'acc' }],
          ],
        }),
        caption: (t) => (t < 13 ? `$${t}$ adım: iki makine de çalışıyor. Hangisinin duracağını henüz bilemezsin.` : `$M_1$ $13$. adımda durdu: "evet" dersin. $M_2$ $${t}$ adımdır çalışıyor; "hayır" demek için ne kadar bekleyeceğini bilemezsin.`),
      },
    },
    {
      k: 'quiz',
      text: 'Hangisi doğrudur?',
      options: ['Belirli bir programın durup durmadığı sorusunun yanıtı yoktur', 'Hiçbir programın durup durmadığı ispatlanamaz', 'Daha hızlı bilgisayarlar durma problemini çözer', 'Bütün programlar için doğru yanıt veren bir durma denetleyicisi yoktur', 'Durma problemi yalnız sonsuz döngülü programlar için tanımlıdır'],
      answer: 3,
      why: 'Teorem genel bir yöntemin olmadığını söyler. Tek bir programın yanıtı vardır ve çoğu zaman ispatlanabilir. Hız işe yaramaz: sorun, beklenecek sürenin bilinmemesidir.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1936',
      who: 'Alan Turing, Alonzo Church',
      text: 'Hilbert, her matematik önermesinin doğruluğuna mekanik olarak karar veren bir yöntem istiyordu. Church ve Turing 1936\'da birbirinden bağımsız olarak böyle bir yöntemin olamayacağını gösterdi.\n\nTuring\'in ispatı bugün anlattığımız durma problemi ve köşegen yöntemidir.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- Kusursuz bir virüs tarayıcısı olamaz: "bu program zararlı bir şey yapar mı?" Rice teoremine göre karar verilemez.\n- Derleyiciler ve kod analiz araçları bu yüzden yaklaşık çalışır: güvenli tarafta kalıp bazen gereksiz uyarı verir.\n- Hilbert\'in 10. problemi: tam sayı çözümlü denklemler için genel yöntem yoktur (1970).',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- $H$ karar verilemez: köşegeni ters çeviren $D$, $\\langle D \\rangle$ üzerinde çelişki verir.\n- İndirgeme ve Rice teoremiyle başka problemler de karar verilemez olur.\n- $H$ yarı karar verilebilirdir.\n\nKarıştırma: "genel bir algoritma yok" ile "bu programın yanıtı bilinemez" farklı iddialardır.',
      viz: {
        t: 'tree',
        root: {
          label: 'D, ⟨D⟩ girdisinde',
          tone: 'fg',
          kids: [
            { label: 'durur', tone: 'info', kids: [{ label: 'H = 1', tone: 'fg', kids: [{ label: 'döngü ✗', tone: 'err' }] }] },
            { label: 'durmaz', tone: 'info', kids: [{ label: 'H = 0', tone: 'fg', kids: [{ label: 'durur ✗', tone: 'err' }] }] },
          ],
        },
      },
    },
  ],
  gens: [
    // the diagonal machine on a random table
    (r, lv) => {
      const k = lv === 1 ? 4 : lv === 2 ? 5 : 6;
      const T = Array.from({ length: k }, () => Array.from({ length: k }, () => r.int(0, 1)));
      const Drow = T.map((row, i) => 1 - row[i]);
      const viz = {
        t: 'table' as const,
        head: ['', ...T.map((_, j) => `$\\langle M_${j + 1} \\rangle$`)],
        rows: T.map((row, i) => [`$M_${i + 1}$`, ...row.map(hs)]),
      };
      if (lv === 3) {
        const j = r.int(1, k);
        const same = Drow.filter((x, i) => x === T[j - 1][i]).length;
        return numQ({
          text: `Tabloda $M_i$\'nin $\\langle M_j \\rangle$ girdisinde durup durmadığı yazıyor (D: durur, ∞: durmaz). $D$ makinesi köşegenin tersini yapıyor. $D$ ile $M_${j}$, $${k}$ girdinin kaçında aynı davranır?`,
          viz,
          ans: same,
          wrong: [k - same, same + 1, k, same - 1],
          sol: [`$D$\'nin satırı (köşegenin tersi): ${Drow.map(hs).join(' ')}`, `$M_${j}$ satırı: ${T[j - 1].map(hs).join(' ')}`, `Aynı olan sütunlar: $${same}$. ($${j}$. sütunda kesinlikle farklıdırlar.)`],
        });
      }
      const halts = Drow.filter((x) => x === 1).length;
      return numQ({
        text: `Tabloda $M_i$\'nin $\\langle M_j \\rangle$ girdisinde durup durmadığı yazıyor (D: durur, ∞: durmaz). $D$ makinesi köşegenin tersini yapıyor. $D$, $\\langle M_1 \\rangle, \\dots, \\langle M_${k} \\rangle$ girdilerinin kaçında durur?`,
        viz,
        ans: halts,
        wrong: [k - halts, halts + 1, halts - 1, k],
        sol: [`Köşegen: ${T.map((row, i) => hs(row[i])).join(' ')}`, `$D$ tersini yapar: ${Drow.map(hs).join(' ')}`, `$D$\'nin durduğu girdiler: $${halts}$`],
      });
    },
    // decidable, undecidable, semi-decidable
    (r, lv) => {
      const dec = ['Bir sayı asal mıdır?', '$M$ makinesi boş şeritte en çok $100$ adımda durur mu?', 'Bir önermeler formülü totoloji midir?', 'İki tam sayının en büyük ortak böleni $1$ midir?', 'Verilen bir ispat, verilen bir önermenin doğru ispatı mıdır?'];
      const und = ['$M$ makinesi boş şeritte durur mu?', '$M$ ve $N$ makineleri aynı fonksiyonu mu hesaplar?', '$M$ makinesi en az bir girdide durur mu?', 'Tam sayı katsayılı bir polinom denkleminin tam sayı çözümü var mı?', '$M$ makinesi hiçbir girdide durmaz mı?', '$M$ makinesi her girdide durur mu?'];
      if (lv === 1) {
        const right = r.pick(dec);
        return mcq({ text: 'Hangi problem **karar verilebilir**dir?', right, wrong: r.shuffle(und).slice(0, 4), sol: [`"${right}" sorusu için her zaman duran bir algoritma vardır.`, 'Öteki şıklar durma problemine indirgenir; Rice teoremi ya da Hilbert\'in 10. problemi (1970) gereği karar verilemez.'] });
      }
      if (lv === 2) {
        const right = r.pick(und);
        return mcq({ text: 'Hangi problem **karar verilemez**?', right, wrong: r.shuffle(dec).slice(0, 4), sol: [`"${right}" sorusu durma problemine indirgenir; genel bir algoritma yoktur.`, 'Öteki şıklarda sonlu bir arama ya da sınırlı bir hesap her zaman sonuca varır.'] });
      }
      const right = r.pick(['$M$ makinesi boş şeritte durur mu?', '$M$ makinesi en az bir girdide durur mu?']);
      return mcq({
        text: 'Hangi problem **yarı karar verilebilir** ama karar verilebilir **değildir**?',
        right,
        wrong: r.shuffle(['$M$ makinesi hiçbir girdide durmaz mı?', '$M$ ve $N$ makineleri aynı fonksiyonu mu hesaplar?', 'Bir sayı asal mıdır?', '$M$ makinesi boş şeritte en çok $100$ adımda durur mu?', '$M$ makinesi her girdide durur mu?']).slice(0, 4),
        sol: ['Yarı karar verilebilir: "evet" yanıtı sonlu bir hesapla doğrulanır.', `${right} Makineyi (girdileri sırayla, adımları paylaştırarak) çalıştır; durursa "evet".`, '"Hiçbir girdide durmaz" sorusunda doğrulanabilen yanıt "hayır"dır; eşdeğerlik ve "her girdide durur" ikisi de değildir; asallık ve sınırlı adım tam karar verilebilir.'],
      });
    },
    // how many machines of a given size
    (r, lv) => {
      const [q, g] = lv === 3 ? r.pick([[1, 2], [1, 3], [2, 2], [1, 4], [2, 3], [3, 2]]) : [r.int(2, 6), r.int(2, 4)];
      const entries = q * g;
      const choices = (q + 1) * g * 2;
      if (lv === 1)
        return numQ({
          text: `Bir makinenin $${q}$ çalışan durumu (durma durumu hariç) ve $${g}$ simgelik alfabesi var. Geçiş tablosunda kaç satır vardır?`,
          ans: entries,
          wrong: [q + g, (q + 1) * g, q * (g + 1), 2 * entries],
          sol: ['Her (durum, okunan simge) çifti için bir satır.', `$${q} \\cdot ${g} = ${entries}$`],
        });
      if (lv === 2)
        return numQ({
          text: `Bir makinenin $${q}$ çalışan durumu, ayrıca bir durma durumu ve $${g}$ simgelik alfabesi var. Tablonun **bir** satırı (yazılacak simge, yeni durum, yön) kaç farklı biçimde doldurulabilir?`,
          ans: choices,
          wrong: [q * g * 2, (q + 1) * g, choices + 2, (q + 1) * 2],
          sol: [`Yazılacak simge: $${g}$, yeni durum: $${q + 1}$ (durma dahil), yön: $2$.`, `$${g} \\cdot ${q + 1} \\cdot 2 = ${choices}$`],
        });
      const tot = choices ** entries;
      return numQ({
        text: `$${q}$ çalışan durumu, bir durma durumu ve $${g}$ simgelik alfabesi olan kaç farklı geçiş tablosu vardır?`,
        ans: tot,
        wrong: [choices * entries, entries ** choices, choices ** (entries - 1), (q * g * 2) ** entries],
        sol: [`Satır sayısı: $${q} \\cdot ${g} = ${entries}$`, `Her satır için seçenek: $${g} \\cdot ${q + 1} \\cdot 2 = ${choices}$`, `Toplam: $${choices}^{${entries}} = ${tex(tot)}$`, 'Her boyutta sonlu sayıda makine var: makineler sayılabilir.'],
      });
    },
  ],
};

// ---------------------------------------------------------------- Bilgisayarla ispat
interface CH {
  prop: string;
  term: string;
  wrong: string[];
}
const CHPOOL: CH[][] = [
  [
    { prop: 'A \\rightarrow A', term: '\\lambda x.\\, x', wrong: ['\\lambda x.\\, \\lambda y.\\, x', '\\lambda p.\\, p.1', '\\lambda x.\\, \\mathrm{inl}\\, x', '\\lambda f.\\, \\lambda x.\\, f\\, x'] },
    { prop: 'A \\rightarrow (B \\rightarrow A)', term: '\\lambda x.\\, \\lambda y.\\, x', wrong: ['\\lambda x.\\, \\lambda y.\\, y', '\\lambda x.\\, x', '\\lambda p.\\, p.1', '\\lambda x.\\, \\langle x, x \\rangle'] },
    { prop: 'A \\wedge B \\rightarrow A', term: '\\lambda p.\\, p.1', wrong: ['\\lambda p.\\, p.2', '\\lambda x.\\, \\lambda y.\\, x', '\\lambda p.\\, \\langle p.2, p.1 \\rangle', '\\lambda x.\\, \\mathrm{inl}\\, x'] },
  ],
  [
    { prop: 'A \\wedge B \\rightarrow B \\wedge A', term: '\\lambda p.\\, \\langle p.2, p.1 \\rangle', wrong: ['\\lambda p.\\, \\langle p.1, p.2 \\rangle', '\\lambda p.\\, p.2', '\\lambda p.\\, p', '\\lambda x.\\, \\lambda y.\\, \\langle y, x \\rangle'] },
    { prop: 'A \\rightarrow A \\vee B', term: '\\lambda x.\\, \\mathrm{inl}\\, x', wrong: ['\\lambda x.\\, \\mathrm{inr}\\, x', '\\lambda x.\\, \\langle x, x \\rangle', '\\lambda x.\\, x', '\\lambda p.\\, p.1'] },
    { prop: '(A \\rightarrow B) \\rightarrow A \\rightarrow B', term: '\\lambda f.\\, \\lambda x.\\, f\\, x', wrong: ['\\lambda f.\\, \\lambda x.\\, x', '\\lambda f.\\, \\lambda x.\\, f', '\\lambda x.\\, \\lambda f.\\, f\\, x', '\\lambda p.\\, p.1'] },
  ],
  [
    { prop: '(A \\rightarrow B) \\rightarrow (B \\rightarrow C) \\rightarrow (A \\rightarrow C)', term: '\\lambda f.\\, \\lambda g.\\, \\lambda x.\\, g\\,(f\\, x)', wrong: ['\\lambda f.\\, \\lambda g.\\, \\lambda x.\\, f\\,(g\\, x)', '\\lambda f.\\, \\lambda g.\\, g', '\\lambda f.\\, \\lambda g.\\, \\lambda x.\\, f\\, x', '\\lambda f.\\, \\lambda x.\\, f\\, x'] },
    { prop: 'A \\rightarrow (A \\rightarrow B) \\rightarrow B', term: '\\lambda x.\\, \\lambda f.\\, f\\, x', wrong: ['\\lambda x.\\, \\lambda f.\\, x', '\\lambda f.\\, \\lambda x.\\, f\\, x', '\\lambda x.\\, \\lambda f.\\, f', '\\lambda x.\\, \\lambda f.\\, \\langle x, f \\rangle'] },
  ],
];

/** a short proof and the checker's verdict for each line */
const PROOF2: [string, string][] = [
  ['1', '$p \\wedge q$'],
  ['2', '$q$'],
  ['3', '$p$'],
  ['4', '$q \\wedge p$'],
];
const PROOF2_CAP = [
  'Denetim başlamadı. Denetçi ispatı aramaz; yazılmış satırlara bakar.',
  '1. satır öncüller listesinde var. Geçti.',
  '2. satır ($\\wedge$-eleme): 1. satırın sağ parçası $q$. Geçti.',
  '3. satır ($\\wedge$-eleme): 1. satırın sol parçası $p$. Geçti.',
  '4. satır ($\\wedge$-giriş): $q$ ve $p$ yukarıda var. Bütün satırlar geçti: ispat geçerli.',
];
/** the vertices of K6 on a hexagon */
const K6: Record<string, [number, number]> = { A: [2, 0], B: [1, 1.73], C: [-1, 1.73], D: [-2, 0], E: [-1, -1.73], F: [1, -1.73] };
const K6E = ['AB', 'AC', 'AD', 'AE', 'AF', 'BC', 'BD', 'BE', 'BF', 'CD', 'CE', 'CF', 'DE', 'DF', 'EF'];
const K6RED = new Set(['AB', 'AD', 'BE', 'CD', 'CF', 'DF', 'AE']);

const ispatAsistani: Lesson = {
  id: 'uni-ispat-asistani',
  goal: 'İspat denetlemenin mekanik, ispat bulmanın zor olduğunu açıklar; Curry–Howard eşlemesiyle basit ispatları program olarak okur ve bilgisayarla yapılan büyük ispatları tanırsın.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: 'Dört renk teoreminin 1976\'daki ispatı yaklaşık $1900$ durumu bilgisayarla denetledi; hiçbir insan hepsini elle kontrol edemedi.\n\nBir ispata nasıl güveniriz? Bir bilgisayar ispatın **her adımını** denetleyebilir mi?',
      viz: {
        t: 'geo',
        pts: { A: [0, 0], B: [4, 0], C: [2, 3.46], D: [2, 1.15] },
        segs: ['AB', 'BC', 'CA', 'AD', 'BD', 'CD'],
        ptTone: { A: 'acc', B: 'info', C: 'ok', D: 'warn' },
        noName: ['A', 'B', 'C', 'D'],
        note: 'Her ülke bir nokta, komşular bir çizgi: bu haritaya 4 renk gerekir.',
      },
    },
    {
      k: 'explain',
      text: 'Biçimsel bir ispat sonlu bir formül dizisidir: her satır bir aksiyom, bir öncül ya da önceki satırlardan bir kuralla elde edilmiş olmalıdır.\n\nBu koşulu denetlemek **mekaniktir** ve her zaman biter. Oysa verilen bir önermenin ispatını **bulmak** genelde karar verilemez. Oynat: denetçi satır satır ilerler.',
      viz: {
        t: 'dyn',
        param: { label: 'Denetlenen satır', min: 0, max: 4, value: 0 },
        play: true,
        view: (k) => ({
          t: 'table',
          head: ['Satır', ...PROOF2.map(([n]) => n)],
          rows: [
            ['Formül', ...PROOF2.map(([, f], i): Cell => (i === k - 1 ? { s: f, tone: 'acc' } : f))],
            ['Denetim', ...PROOF2.map((_, i): Cell => (i < k ? { s: '✓', tone: 'ok' } : ''))],
          ],
        }),
        caption: (k) => PROOF2_CAP[k],
      },
      rule: 'İspat denetleme karar verilebilirdir. Birinci dereceden mantıkta ispat arama yalnız yarı karar verilebilirdir.',
    },
    {
      k: 'explain',
      text: '**İspat asistanı** (Lean, Coq, Isabelle) kullanıcının yazdığı adımları küçük bir **çekirdeğe** denetletir. Temel fikir **Curry–Howard eşlemesi**dir: önermeler tiplerdir, ispatlar programlardır.',
      viz: {
        t: 'table',
        head: ['Mantık', 'Program'],
        rows: [
          ['$A \\rightarrow B$ ispatı', 'fonksiyon $\\lambda x.\\, t$ ($x$ girdi, $t$ çıktı)'],
          ['$A \\wedge B$ ispatı', 'çift $\\langle a, b \\rangle$; parçaları $p.1$, $p.2$'],
          ['$A \\vee B$ ispatı', '$\\mathrm{inl}\\, a$ ya da $\\mathrm{inr}\\, b$'],
          ['ispatı denetlemek', 'tip denetimi'],
        ],
      },
      rule: 'Curry–Howard: önerme = tip, ispat = o tipte program. $A \\rightarrow B$ ispatı, $A$ ispatını $B$ ispatına çeviren fonksiyondur.',
    },
    {
      k: 'quiz',
      text: 'Curry–Howard eşlemesinde $A \\wedge B$ önermesinin bir ispatı nedir?',
      options: ['$A$\'dan $B$\'ye bir fonksiyon', 'Bir $A$ ispatı ile bir $B$ ispatından oluşan çift', '$A$ ya da $B$\'nin bir ispatı', '$B$\'den $A$\'ya bir fonksiyon', 'Yalnız bir $A$ ispatı'],
      answer: 1,
      why: '"Ve" için iki ispat da gerekir: $\\langle a, b \\rangle$. Fonksiyon $\\rightarrow$\'ye, "biri" ise $\\vee$\'ye karşılık gelir.',
    },
    {
      k: 'example',
      text: '$p \\wedge q \\rightarrow q \\wedge p$ ispatını program olarak yaz.',
      viz: {
        t: 'tree',
        root: { label: '⟨h.2, h.1⟩ : q ∧ p', tone: 'ok', kids: [{ label: 'h.2 : q', tone: 'fg', kids: [{ label: 'h : p ∧ q' }] }, { label: 'h.1 : p', tone: 'fg', kids: [{ label: 'h : p ∧ q' }] }] },
      },
      lines: [
        'Hedef bir fonksiyon tipidir: girdi $p \\wedge q$ ispatı, çıktı $q \\wedge p$ ispatı.',
        'Girdiye $h$ de: $h : p \\wedge q$ ($\\rightarrow$-giriş).',
        '$h.2 : q$ ve $h.1 : p$ ($\\wedge$-eleme).',
        '$\\langle h.2, h.1 \\rangle : q \\wedge p$ ($\\wedge$-giriş).',
        'İspat: $\\lambda h.\\, \\langle h.2, h.1 \\rangle$. Lean\'de: fun h => ⟨h.2, h.1⟩.',
        'Çekirdek yalnız bu terimin tipinin hedefle aynı olduğunu denetler.',
      ],
    },
    {
      k: 'explain',
      text: 'Denetlemek ucuz, aramak pahalıdır. Her adımda $10$ kural seçeneği olsun. Sürgü ispatın uzunluğunu ($L$) değiştirir; dikey eksen basamak sayısıdır (logaritma).',
      viz: {
        t: 'dyn',
        param: { label: '$L$', min: 5, max: 40, value: 10 },
        play: true,
        view: (L) => ({
          t: 'plot',
          x: [1, 40],
          y: [0, 40],
          fns: [
            { f: (x: number) => x, label: 'arama: 10ᴸ aday', tone: 'err', to: L },
            { f: (x: number) => Math.log10(x), label: 'denetim: L adım', tone: 'ok', to: L },
          ],
          vlines: [L],
          xLabel: 'L',
        }),
        caption: (L) => `$L = ${L}$: denetim yaklaşık $${L}$ adım; körlemesine arama $10^{${L}}$ aday.`,
      },
    },
    {
      k: 'explain',
      text: 'Dört renk ispatı uzun süre tartışıldı: bilgisayar programının kendisi doğru muydu? Gonthier 2005\'te ispatın tamamını Coq\'ta yazdı; artık yalnız küçük çekirdeğe güvenmek yetiyor.\n\nKepler sanısı (en sıkı küre dizilişi) da 2014\'te Flyspeck projesiyle biçimsel olarak doğrulandı.',
      viz: {
        t: 'table',
        head: ['', '1976', '2005'],
        rows: [
          ['Kim', 'Appel, Haken', 'Gonthier, Werner'],
          ['Güvenilen', { s: 'özel bir program', tone: 'warn' }, { s: 'Coq çekirdeği', tone: 'ok' }],
        ],
      },
    },
    {
      k: 'input',
      text: '$R(3, 3) \\le 6$ iddiasını bir bilgisayar, $K_6$\'nın bütün kırmızı-mavi kenar boyamalarını tek tek deneyerek doğruluyor. Kaç boyama denetler? Tahtada boyamalardan biri.',
      viz: {
        t: 'geo',
        pts: K6,
        segs: K6E.map((e) => ({ s: e, tone: K6RED.has(e) ? ('err' as const) : ('info' as const) })),
        noName: ['A', 'B', 'C', 'D', 'E', 'F'],
      },
      answer: 32768,
      hints: ['$K_6$\'nın kenar sayısı $\\binom{6}{2}$.', 'Her kenar için $2$ seçenek.'],
      solution: '$\\binom{6}{2} = 15$ kenar, $2^{15} = 32\\,768$ boyama. Simetrileri kullanan bir program bu sayıyı çok azaltır.',
    },
    {
      k: 'explain',
      tag: 'dikkat',
      viz: {
        t: 'table',
        head: ['', 'Formül'],
        rows: [
          ['İstenen: "bazı öğrenciler geçti"', { s: '$\\exists x\\, (\\ddot{O}(x) \\wedge G(x))$', tone: 'ok' }],
          ['Yanlış yazılan', { s: '$\\exists x\\, (\\ddot{O}(x) \\rightarrow G(x))$', tone: 'err' }],
        ],
      },
      text: 'Asistan, **yazdığın** önermeyi ispatlar. Önermeyi yanlış biçimselleştirirsen (örneğin bir koşulu unutursan) ispat geçer ama istediğin şeyi göstermez.\n\nAyrıca asistanlar Gödel\'i aşamaz: aritmetiğin bazı doğru önermeleri hiçbir tutarlı sistemde ispatlanamaz.',
    },
    {
      k: 'quiz',
      text: 'Dört renk teoreminin Coq\'ta biçimselleştirilmesi Appel–Haken ispatına ne kattı?',
      options: ['Teoremi ilk kez doğru hâle getirdi', 'Bilgisayar kullanımını tamamen ortadan kaldırdı', 'Güveni, özel bir program yerine küçük bir denetim çekirdeğine taşıdı', 'Dört yerine üç rengin yettiğini gösterdi', 'İspatı elle denetlenebilecek kadar kısalttı'],
      answer: 2,
      why: 'Teorem zaten doğruydu; kuşku, durumları denetleyen özel programın doğruluğuydu. Coq ispatında her adımı aynı küçük çekirdek denetler. Bilgisayar hâlâ gereklidir; üç renk yetmez.',
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1976 ve 2005',
      who: 'Kenneth Appel ve Wolfgang Haken; Georges Gonthier',
      text: 'Dört renk sorusu 1852\'den beri açıktı. Appel ve Haken 1976\'da yaklaşık $1900$ durumu bilgisayara denetleterek ispatı tamamladı: bilgisayarla yapılan ilk büyük ispat.\n\nGonthier ve Werner 2005\'te ispatın tamamını Coq ispat asistanında doğruladı.',
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: '- CompCert: Coq\'ta doğruluğu ispatlanmış bir C derleyicisi; uçak yazılımlarında kullanılır.\n- seL4: Isabelle ile doğrulanmış bir işletim sistemi çekirdeği.\n- Çip üreticileri, 1994\'teki Pentium bölme hatasından sonra devreleri biçimsel yöntemlerle denetler.\n- Lean\'in mathlib kütüphanesi çok sayıda teorem içerir.',
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: '- İspat denetleme mekaniktir; ispat arama zordur.\n- Curry–Howard: önerme = tip, ispat = program.\n- Dört renk (Coq, 2005) ve Kepler (2014) biçimsel olarak doğrulandı.\n\nKarıştırma: "bilgisayar yardımıyla ispat" (özel bir programa güvenir) ile "biçimsel doğrulama" (küçük bir çekirdeğe güvenir) farklıdır.',
    },
  ],
  gens: [
    // how many cases an exhaustive check has to visit
    (r, lv) => {
      if (lv === 1) {
        const n = r.int(4, 14);
        return numQ({
          text: `Bir program, $${n}$ değişkenli bir önermeler formülünün totoloji olup olmadığını doğruluk tablosuyla denetliyor. Kaç satır denetler?`,
          ans: 2 ** n,
          wrong: [2 * n, n * n, 2 ** (n - 1), 2 ** n - 1, n ** 2 + 1],
          sol: ['Her değişken $0$ ya da $1$ olur.', `$2^{${n}} = ${tex(2 ** n)}$ satır`],
        });
      }
      const n = lv === 2 ? r.int(3, 6) : r.int(4, 6);
      const k = lv === 2 ? r.pick([2, 3]) : 2;
      const nn = n === 6 && k === 3 ? 5 : n;
      const e = comb(nn, 2);
      if (lv === 2)
        return numQ({
          text: `Bir program $K_{${nn}}$ tam çizgesinin kenarlarını $${k}$ renkle boyamanın bütün yollarını tek tek deniyor. Kaç boyama denetler?`,
          ans: k ** e,
          wrong: [k ** nn, e ** k, k * e, nn ** k, 2 ** nn],
          sol: [`Kenar sayısı: $\\binom{${nn}}{2} = ${e}$`, `$${k}^{${e}} = ${tex(k ** e)}$ boyama`],
        });
      const t = comb(n, 3);
      return numQ({
        text: `Bir program $K_{${n}}$ çizgesinin her kırmızı-mavi kenar boyamasında $\\binom{${n}}{3}$ üçgenin hepsine bakıp tek renkli olanı arıyor. Toplam kaç üçgen denetimi yapar?`,
        ans: 2 ** e * t,
        wrong: [2 ** e, 2 ** e + t, 2 ** n * t, 2 ** e * e, t * e],
        sol: [`Boyama sayısı: $2^{${e}} = ${tex(2 ** e)}$`, `Her boyamada $\\binom{${n}}{3} = ${t}$ üçgen`, `$${tex(2 ** e)} \\cdot ${t} = ${tex(2 ** e * t)}$`],
      });
    },
    // Curry–Howard: which program proves the proposition
    (r, lv) => {
      const it = r.pick(CHPOOL[lv - 1]);
      return mcq({
        text: `Curry–Howard eşlemesine göre hangi program $${it.prop}$ önermesinin bir ispatıdır?`,
        right: `$${it.term}$`,
        wrong: r.shuffle(it.wrong).map((w) => `$${w}$`),
        sol: ['Programın tipi önermeyle aynı olmalı.', `$${it.term}$: girdileri sırayla al, istenen tipte çıktıyı kur.`, 'Öteki programların tipi farklıdır (ya da tip denetiminden geçmez).'],
      });
    },
    // facts about computer proofs
    (r, lv) => {
      const pool: { q: string; right: string; wrong: string[]; sol: string }[][] = [
        [
          {
            q: 'İspat asistanında hangi iş mekaniktir ve her zaman sonlanır?',
            right: 'Verilen bir ispatın her adımını denetlemek',
            wrong: ['Her doğru önerme için bir ispat bulmak', 'Bir önermenin ispatlanabilir olup olmadığına karar vermek', 'Aritmetiğin bütün doğrularını türetmek', 'Bir programın durup durmadığına karar vermek'],
            sol: 'Her satırın bir kuralla elde edildiğini denetlemek sonlu bir iştir. İspat bulmak ve durmaya karar vermek genelde mümkün değildir.',
          },
          {
            q: 'Curry–Howard eşlemesinde $A \\rightarrow B$ önermesinin ispatı nedir?',
            right: '$A$\'nın her ispatını $B$\'nin bir ispatına çeviren fonksiyon',
            wrong: ['$A$ ve $B$ ispatlarından oluşan çift', '$B$\'nin her ispatını $A$\'nın ispatına çeviren fonksiyon', '$A$\'nın ispatlanamadığının gösterilmesi', '$A$ ya da $B$\'nin bir ispatı'],
            sol: '"İse", girdisi $A$ ispatı ve çıktısı $B$ ispatı olan bir fonksiyondur. Çift $\\wedge$\'ye, "ya da" $\\vee$\'ye karşılık gelir.',
          },
        ],
        [
          {
            q: 'Dört renk teoremini ilk kez tamamen biçimsel olarak (Coq\'ta) kim doğruladı?',
            right: 'Georges Gonthier ve Benjamin Werner (2005)',
            wrong: ['Kenneth Appel ve Wolfgang Haken (1976)', 'Kurt Gödel (1931)', 'Alan Turing (1936)', 'Thomas Hales (2014)'],
            sol: 'Appel ve Haken 1976\'da bilgisayar yardımıyla ispatladı; biçimsel doğrulama 2005\'te Coq\'ta yapıldı. Hales\'in projesi Kepler sanısı içindi.',
          },
          {
            q: 'Bir ispat asistanının güvenilirliği esas olarak neye dayanır?',
            right: 'Küçük ve elle incelenebilen bir denetim çekirdeğine',
            wrong: ['Kullanıcının dikkatine', 'İspat arayan yapay zekâya', 'Bilgisayarın hızına', 'Kütüphanedeki her dosyanın elle okunmasına'],
            sol: 'Her ispat sonunda aynı küçük çekirdekten geçer. Çekirdek doğruysa, kullanıcı ya da otomasyon hata yapsa bile yanlış bir ispat kabul edilmez.',
          },
        ],
        [
          {
            q: 'İspat asistanları hangisini **yapamaz**?',
            right: 'Aritmetiğin her doğru önermesini ispatlamak',
            wrong: ['Uzun bir ispatı adım adım denetlemek', 'Bir derleyicinin doğruluğunu ispatlamak', 'Dört renk teoremini doğrulamak', 'Hatalı bir ispat adımını reddetmek'],
            sol: 'Gödel\'in eksiklik teoremi her tutarlı sistem için geçerlidir; ispat asistanı da bir biçimsel sistemdir. Öteki işlerin hepsi yapılmıştır.',
          },
          {
            q: 'Bir önerme ispat asistanında ispatlandı, ama sonuç yanlış çıktı. En olası neden nedir?',
            right: 'Önerme asistana yanlış biçimselleştirilmiştir',
            wrong: ['Çekirdek her ispatı kabul eder', 'Bilgisayar yuvarlama hatası yapmıştır', 'Asistan yalnız kısa ispatları denetler', 'Curry–Howard eşlemesi her zaman geçerli değildir'],
            sol: 'Asistan yazılan önermeyi ispatlar. Bir koşul unutulmuşsa ispat geçerlidir ama amaçlanan önermeyi göstermez. Asistanlar tam sayı ve sembolle çalışır, yuvarlama yapmaz.',
          },
        ],
      ];
      const it = r.pick(pool[lv - 1]);
      return mcq({ text: it.q, right: it.right, wrong: r.shuffle(it.wrong), sol: [it.sol] });
    },
  ],
};

export default [onermeler, birinciDerece, turing, durma, ispatAsistani] satisfies Lesson[];
