// TYT · Mantık
import type { Cell, Lesson, Question, Rng, Visual } from '../types';
import { mcq, numQ } from '../../core/q';
import { isPrime, sgn, tex } from '../../core/num';

// ---------------------------------------------------------------- logic helpers
// Formulas use Unicode symbols (∧, ∨, ⇒ ...) so that options stay different in plain text.
type V = 'p' | 'q' | 'r';
type Op = '∧' | '∨' | '⇒' | '⇔' | '⊻';
type E = V | 0 | 1 | { n: E } | { o: Op; a: E; b: E };
type Env = Record<V, number>;

const N = (e: E): E => ({ n: e });
const B = (o: Op, a: E, b: E): E => ({ o, a, b });
const isBin = (e: E): e is { o: Op; a: E; b: E } => typeof e === 'object' && 'o' in e;
const isNeg = (e: E): e is { n: E } => typeof e === 'object' && 'n' in e;

/** an expression as LaTeX with Unicode symbols: (p ∧ q')' */
function show(e: E): string {
  if (isNeg(e)) return isBin(e.n) || isNeg(e.n) ? `(${show(e.n)})'` : `${show(e.n)}'`;
  if (isBin(e)) {
    const w = (x: E) => (isBin(x) ? `(${show(x)})` : show(x));
    return `${w(e.a)} ${e.o} ${w(e.b)}`;
  }
  return String(e);
}

function ev(e: E, env: Env): number {
  if (e === 0 || e === 1) return e;
  if (typeof e === 'string') return env[e];
  if (isNeg(e)) return 1 - ev(e.n, env);
  const a = ev(e.a, env);
  const b = ev(e.b, env);
  switch (e.o) {
    case '∧':
      return a & b;
    case '∨':
      return a | b;
    case '⇒':
      return (1 - a) | b;
    case '⇔':
      return a === b ? 1 : 0;
    default:
      return a ^ b;
  }
}

const ENVS: Env[] = [];
for (const p of [1, 0]) for (const q of [1, 0]) for (const r of [1, 0]) ENVS.push({ p, q, r });
const truth = (e: E): string => ENVS.map((env) => ev(e, env)).join('');
const equiv = (a: E, b: E): boolean => truth(a) === truth(b);
const dist = (a: E, b: E): number => [...truth(a)].filter((c, i) => c !== truth(b)[i]).length;

/** the variables replaced by their values */
function subst(e: E, env: Env): E {
  if (typeof e === 'string') return env[e] as 0 | 1;
  if (isNeg(e)) return N(subst(e.n, env));
  if (isBin(e)) return B(e.o, subst(e.a, env), subst(e.b, env));
  return e;
}
/** one layer of evaluation: every operation whose parts are already numbers */
function reduce(e: E): E {
  if (isNeg(e)) return typeof e.n === 'number' ? ((1 - e.n) as 0 | 1) : N(reduce(e.n));
  if (isBin(e)) return typeof e.a === 'number' && typeof e.b === 'number' ? (ev(e, { p: 0, q: 0, r: 0 }) as 0 | 1) : B(e.o, reduce(e.a), reduce(e.b));
  return e;
}
/** '(1 ∧ 0')' ≡ (1 ∧ 1)' ≡ 1' ≡ 0' */
function chain(e: E, env: Env): string {
  let x = subst(e, env);
  const parts = [show(x)];
  while (typeof x !== 'number') {
    x = reduce(x);
    parts.push(show(x));
  }
  return parts.join(' ≡ ');
}

const lit = (r: Rng, v: V, p = 0.4): E => (r.bool(p) ? N(v) : v);
/** a literal with the opposite sign: p → p', p' → p */
const flip = (e: E): E => (isNeg(e) ? e.n : N(e));

function randExpr(r: Rng, vs: V[], ops: Op[], depth: number, negP: number): E {
  if (depth <= 0) return lit(r, r.pick(vs));
  if (depth === 1 && vs.length > 1) {
    // two different letters: p ∧ q', not q ∧ q'
    const [x, y] = r.shuffle(vs);
    const e = B(r.pick(ops), lit(r, x), lit(r, y));
    return r.bool(negP) ? N(e) : e;
  }
  const a = randExpr(r, vs, ops, depth - 1, negP);
  const b = randExpr(r, vs, ops, r.int(0, depth - 1), negP);
  const e = r.bool() ? B(r.pick(ops), a, b) : B(r.pick(ops), b, a);
  return r.bool(negP) ? N(e) : e;
}

/** De Morgan: an expression equal to e' with the negation pushed inside */
function pushNeg(e: E): E {
  if (e === 0 || e === 1) return (1 - e) as 0 | 1;
  if (typeof e === 'string') return N(e);
  if (isNeg(e)) return e.n;
  if (e.o === '∧') return B('∨', pushNeg(e.a), pushNeg(e.b));
  if (e.o === '∨') return B('∧', pushNeg(e.a), pushNeg(e.b));
  if (e.o === '⇒') return B('∧', e.a, pushNeg(e.b));
  return N(e);
}

/** all expressions with the same shape: every letter with or without ', every operation from ops */
function variants(e: E, ops: Op[]): E[] {
  if (typeof e === 'string') return [e, N(e)];
  if (isNeg(e) && typeof e.n === 'string') return [e.n, e];
  if (isBin(e)) {
    const out: E[] = [];
    for (const o of ops) for (const a of variants(e.a, ops)) for (const b of variants(e.b, ops)) out.push(B(o, a, b));
    return out;
  }
  return [e];
}

/** wrong options: first the typical mistakes, then others; none is equal (or equivalent) to the right one */
function pickWrong(r: Rng, right: E, typical: E[], others: E[], n = 4, closeFirst = false): string[] {
  const out: string[] = [];
  const add = (e: E) => {
    const s = show(e);
    if (out.length >= n || s === show(right) || out.includes(s) || equiv(e, right)) return;
    out.push(s);
  };
  typical.forEach(add);
  let rest = r.shuffle(others);
  if (closeFirst) rest = rest.sort((a, b) => dist(a, right) - dist(b, right));
  rest.forEach(add);
  return out.map((s) => `$${s}$`);
}

/** small expressions in p and q, the simplest first */
const POOL = (ops: Op[], extra: Op[]): E[] => {
  const out: E[] = [0, 1, 'p', 'q', N('p'), N('q')];
  for (const o of ops) for (const a of ['p', N('p')] as E[]) for (const b of ['q', N('q')] as E[]) out.push(B(o, a, b));
  for (const o of extra) out.push(B(o, 'p', 'q'));
  return out;
};

/** "the simplest form of E": E is a random expression in p and q, the answer is the first equivalent one in the pool */
function simplest(r: Rng, ops: Op[], extra: Op[], must?: Op): Question {
  const pool = POOL(ops, extra);
  let e: E = B('∧', B('∨', 'p', 'q'), B('∨', 'p', N('q')));
  for (let i = 0; i < 400; i++) {
    const c = randExpr(r, ['p', 'q'], ops, 2, 0.3);
    const s = show(c);
    if (s.length < 12 || !s.includes('p') || !s.includes('q') || (must && !s.includes(must))) continue;
    const m = pool.find((x) => equiv(x, c));
    if (!m || show(m) === s) continue;
    e = c;
    break;
  }
  const right = pool.find((x) => equiv(x, e)) as E;
  return mcq({
    text: `$${show(e)}$ önermesinin en sade hâli hangisidir?`,
    right: `$${show(right)}$`,
    wrong: pickWrong(r, right, [], pool, 4, true),
    sol: ['Önermenin dört satırlık doğruluk tablosunu çıkar.', ...ENVS.filter((x) => x.r === 1).map((x) => `$p ≡ ${x.p}$, $q ≡ ${x.q}$: $${chain(e, x)}$`), `Bu sütun $${show(right)}$ ile aynıdır.`],
  });
}

const val = (t: number) => (t ? `$1$'dir` : `$0$'dır`);
const envText = (env: Env, vs: V[]) => vs.map((v) => `$${v} ≡ ${env[v]}$`).join(', ').replace(/, ([^,]*)$/, ' ve $1');

/** "which one has the value t?": one option with the value t, four with the other value */
function valueGen(ops: Op[]) {
  return (r: Rng, lv: 1 | 2 | 3): Question => {
    const vs: V[] = lv === 1 ? ['p', 'q'] : ['p', 'q', 'r'];
    const env: Env = { p: r.int(0, 1), q: r.int(0, 1), r: r.int(0, 1) };
    const cands: E[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < 400 && cands.length < 40; i++) {
      const depth = lv === 1 ? 1 : lv === 2 ? r.int(1, 2) : 2;
      const e = randExpr(r, vs, ops, depth, lv === 3 ? 0.4 : lv === 2 ? 0.15 : 0);
      const s = show(e);
      if (seen.has(s)) continue;
      if (!vs.every((v) => s.includes(v))) continue;
      seen.add(s);
      cands.push(e);
    }
    let t = r.int(0, 1);
    const count = (x: number) => cands.filter((e) => ev(e, env) === x).length;
    if (count(t) < 1 || count(1 - t) < 4) t = 1 - t;
    const hit = cands.filter((e) => ev(e, env) === t);
    const miss = cands.filter((e) => ev(e, env) !== t).slice(0, 4);
    const right = hit[0];
    return mcq({
      text: `${envText(env, vs)} olduğuna göre aşağıdakilerden hangisinin doğruluk değeri ${val(t)}?`,
      right: `$${show(right)}$`,
      wrong: miss.map((e) => `$${show(e)}$`),
      sol: [`Değerleri yerine yaz ve en içteki işlemden başla.`, `$${chain(right, env)}$`, ...miss.map((e) => `$${chain(e, env)}$`)],
    });
  };
}

/** an expression in vs that takes the value t only at env (every part is forced) */
function forced(r: Rng, vs: V[], t: number, env: Env, ops: Op[], negP: number): E {
  if (vs.length === 1) return env[vs[0]] === t ? vs[0] : N(vs[0]);
  if (r.bool(negP)) return N(forced(r, vs, 1 - t, env, ops, 0));
  const k = r.int(1, vs.length - 1);
  const left = vs.slice(0, k);
  const right = vs.slice(k);
  if (t === 1) return B('∧', forced(r, left, 1, env, ops, negP), forced(r, right, 1, env, ops, negP));
  const o = r.pick(ops);
  if (o === '⇒') return B('⇒', forced(r, left, 1, env, ops, negP), forced(r, right, 0, env, ops, negP));
  return B('∨', forced(r, left, 0, env, ops, negP), forced(r, right, 0, env, ops, negP));
}
/** the reasoning of a forced expression, line by line */
function forcedLines(e: E, t: number, out: string[]) {
  if (typeof e === 'string') return;
  if (isNeg(e)) {
    if (typeof e.n === 'string') out.push(`$${show(e)} ≡ ${t}$ ise $${e.n} ≡ ${1 - t}$`);
    else {
      out.push(`$${show(e)} ≡ ${t}$ ise $${show(e.n)} ≡ ${1 - t}$`);
      forcedLines(e.n, 1 - t, out);
    }
    return;
  }
  if (!isBin(e)) return;
  if (e.o === '∧') out.push(`"Ve" önermesi $1$ ise iki yanı da $1$'dir: $${show(e.a)} ≡ 1$, $${show(e.b)} ≡ 1$`);
  else if (e.o === '∨') out.push(`"Veya" önermesi $0$ ise iki yanı da $0$'dır: $${show(e.a)} ≡ 0$, $${show(e.b)} ≡ 0$`);
  else out.push(`"İse" önermesi yalnız $1 ⇒ 0$ iken $0$'dır: $${show(e.a)} ≡ 1$, $${show(e.b)} ≡ 0$`);
  const ta = e.o === '∧' ? 1 : e.o === '⇒' ? 1 : 0;
  const tb = e.o === '∧' ? 1 : 0;
  forcedLines(e.a, ta, out);
  forcedLines(e.b, tb, out);
}
const triple = (env: Env) => `$${env.p}, ${env.q}, ${env.r}$`;

/** "X ≡ t ise p, q, r sırasıyla?": the expression has exactly one solution */
function solveGen(opsFor: (lv: number) => Op[]) {
  return (r: Rng, lv: 1 | 2 | 3): Question => {
    const env: Env = { p: r.int(0, 1), q: r.int(0, 1), r: r.int(0, 1) };
    const ops = opsFor(lv);
    let t = r.int(0, 1);
    let e = forced(r, ['p', 'q', 'r'], t, env, ops, lv === 1 ? 0 : lv === 2 ? 0.3 : 0.5);
    // level 3: the outer operation is hidden behind a negation at least once
    if (lv === 3 && !isNeg(e)) {
      t = 1 - t;
      e = N(e);
    }
    const lines: string[] = [];
    forcedLines(e, t, lines);
    const others = ENVS.filter((x) => x.p !== env.p || x.q !== env.q || x.r !== env.r);
    const near = r.shuffle(others.filter((x) => Math.abs(x.p - env.p) + Math.abs(x.q - env.q) + Math.abs(x.r - env.r) === 1));
    const far = r.shuffle(others.filter((x) => !near.includes(x)));
    const wrong = [...near, ...far].slice(0, 4).map(triple);
    return mcq({
      text: `$${show(e)} ≡ ${t}$ olduğuna göre $p$, $q$, $r$ önermelerinin doğruluk değerleri sırasıyla hangisidir?`,
      right: triple(env),
      wrong,
      sol: [...lines.slice(0, 7), `Sonuç: $p ≡ ${env.p}$, $q ≡ ${env.q}$, $r ≡ ${env.r}$`],
    });
  };
}

// ---------------------------------------------------------------- visual helpers
/** the four cases of p and q, in truth-table order */
const PQ: [number, number][] = [
  [1, 1],
  [1, 0],
  [0, 1],
  [0, 0],
];
/** a truth value as a coloured cell: 1 green, 0 red */
const bit = (x: number): Cell => ({ s: `$${x}$`, tone: x ? 'ok' : 'err' });
const num = (x: number): Cell => `$${x}$`;
/** a truth table of p, q and some result columns; result cells are coloured, a row can be asked ("?") */
function tt(head: string[], f: (p: number, q: number) => number[], ask = -1): Visual {
  return {
    t: 'table',
    head,
    rows: PQ.map(([p, q], i) => [num(p), num(q), ...f(p, q).map((x) => (i === ask ? { s: '?', tone: 'warn' as const } : bit(x)))]),
  };
}
/** a slider that walks through the four rows: the current row is lit, its result coloured */
function rowWalk(op: string, f: (p: number, q: number) => number, why: (p: number, q: number, x: number) => string): Visual {
  return {
    t: 'dyn',
    param: { label: 'Satır', min: 1, max: 4, value: 1 },
    view: (v) => ({
      t: 'table',
      head: ['$p$', '$q$', `$${op}$`],
      rows: PQ.map(([p, q], i): Cell[] => (i === v - 1 ? [{ s: `$${p}$`, tone: 'warn' }, { s: `$${q}$`, tone: 'warn' }, bit(f(p, q))] : [num(p), num(q), i < v - 1 ? bit(f(p, q)) : ''])),
    }),
    caption: (v) => {
      const [p, q] = PQ[v - 1];
      const x = f(p, q);
      return `$p ≡ ${p}$, $q ≡ ${q}$: $${op} ≡ ${x}$. ${why(p, q, x)}`;
    },
    play: true,
  };
}

// ---------------------------------------------------------------- Önermeler ve doğruluk değeri
const onerme: Lesson = {
  id: 'tyt-onerme',
  goal: 'Bir ifadenin önerme olup olmadığını söyleyebilir, doğruluk değerini ve değilini bulabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Şu iki cümleye bak:\n\n- "Ankara, Türkiye'nin başkentidir."\n- "Kapıyı kapat."\n\nBirincisine "doğru" ya da "yanlış" diyebilirsin. İkincisine diyemezsin; o bir istektir. Matematikte akıl yürütme, birincisi gibi cümlelerle yapılır.`,
      viz: {
        t: 'tree',
        root: {
          label: 'Cümle',
          kids: [
            { label: 'Bildirme', edge: 'D / Y denir', tone: 'ok' },
            { label: 'İstek', edge: 'D / Y denmez', tone: 'err' },
          ],
        },
      },
    },
    {
      k: 'explain',
      text: `Doğru ya da yanlış olduğu kesin olarak söylenebilen ifadeye **önerme** denir. Önermeler küçük harflerle adlandırılır: $p$, $q$, $r$.\n\nSoru, emir, ünlem ve kişiden kişiye değişen yargılar önerme değildir.`,
      viz: {
        t: 'table',
        head: ['İfade', 'Önerme mi?'],
        rows: [
          ['"$12$ bir çift sayıdır."', { s: 'Evet (doğru)', tone: 'ok' }],
          ['"$3 > 5$"', { s: 'Evet (yanlış)', tone: 'ok' }],
          ['"Saat kaç?"', { s: 'Hayır: soru', tone: 'err' }],
          ['"Pizza en güzel yemektir."', { s: 'Hayır: kişiye göre değişir', tone: 'err' }],
        ],
      },
      rule: `Önerme: doğru ya da yanlış olduğu kesin olarak söylenebilen ifadedir.`,
    },
    {
      k: 'quiz',
      text: `Aşağıdakilerden hangisi bir önermedir?`,
      options: ['Bugün hava ne güzel!', 'Pencereyi açar mısın?', 'Kırmızı en güzel renktir.', '$15$ sayısı $4$ ile tam bölünür.', 'Lütfen sessiz ol.'],
      answer: 3,
      why: `$15$, $4$ ile tam bölünmez; ifade yanlıştır. Ama yanlış olduğu kesin olarak söylenebilir, bu yüzden bir önermedir. Diğerleri ünlem, soru, kişisel yargı ve istektir.`,
    },
    {
      k: 'explain',
      text: `Bir önerme doğruysa **doğruluk değeri** $1$, yanlışsa $0$'dır. Bazı kitaplar D ve Y yazar.\n\n$p$: "$7$ bir asal sayıdır." Doğru, yani $p ≡ 1$.\n\n$≡$ işareti "denktir" diye okunur. $q$: "$3 > 5$" yanlış, yani $q ≡ 0$.`,
      viz: {
        t: 'table',
        head: ['Önerme', 'Doğru mu?', 'Değer'],
        rows: [
          ['$p$: "$7$ asaldır."', 'Doğru', bit(1)],
          ['$q$: "$3 > 5$"', 'Yanlış', bit(0)],
        ],
      },
      rule: `Doğru önermenin doğruluk değeri $1$, yanlış önermeninki $0$'dır.`,
    },
    {
      k: 'explain',
      text: `Bir önermenin hükmünü tersine çeviren önermeye onun **değili** (olumsuzu) denir. $p$'nin değili $p'$ ile gösterilir, "p değil" diye okunur.\n\n$p$: "$7$ asaldır." ise $p'$: "$7$ asal değildir."\n\n$p$ doğruysa $p'$ yanlış, $p$ yanlışsa $p'$ doğrudur.`,
      viz: {
        t: 'table',
        head: ['$p$', `$p'$`],
        rows: [
          [bit(1), bit(0)],
          [bit(0), bit(1)],
        ],
      },
      rule: `$p ≡ 1$ ise $p' ≡ 0$; $p ≡ 0$ ise $p' ≡ 1$.`,
    },
    {
      k: 'quiz',
      text: `$p$: "$9$ bir tek sayıdır." önermesinin değili ve değilinin doğruluk değeri hangisidir?`,
      options: [`"$9$ bir tek sayı değildir." ve $1$`, `"$9$ bir tek sayı değildir." ve $0$`, `"$8$ bir tek sayıdır." ve $0$`, `"$9$ bir tek sayıdır." ve $0$`, `"$8$ bir tek sayı değildir." ve $1$`],
      answer: 1,
      why: `$9$ tektir, yani $p ≡ 1$. Değili "$9$ bir tek sayı değildir." olur ve yanlıştır: $p' ≡ 0$. Değil alırken sayıyı değiştirmezsin; yalnız hükmü tersine çevirirsin.`,
    },
    {
      k: 'explain',
      text: `Birden çok önerme varsa her biri $1$ ya da $0$ olabilir. Bütün durumları gösteren çizelgeye **doğruluk tablosu** denir.\n\nSürgüyle önerme sayısını değiştir. Her yeni önerme, satır sayısını ikiye katlar.`,
      viz: {
        t: 'dyn',
        param: { label: 'Önerme sayısı', min: 1, max: 3, value: 2 },
        view: (v) => {
          const names = ['$p$', '$q$', '$r$'].slice(0, v);
          const rows: Cell[][] = [];
          for (let i = 0; i < 2 ** v; i++) rows.push(names.map((_, j) => bit((i >> (v - 1 - j)) & 1 ? 0 : 1)));
          return { t: 'table', head: names, rows };
        },
        caption: (v) => `$${v}$ önerme: $2^{${v}} = ${2 ** v}$ satır.`,
      },
      rule: `$n$ önermeli bir doğruluk tablosunda $2^n$ satır vardır.`,
    },
    {
      k: 'example',
      text: `Her durumda aynı doğruluk değerini alan iki önermeye **denk önermeler** denir ve aralarına $≡$ yazılır. $(p')'$ ile $p$ denk midir?`,
      viz: {
        t: 'table',
        head: ['$p$', `$p'$`, `$(p')'$`],
        rows: [
          [bit(1), bit(0), bit(1)],
          [bit(0), bit(1), bit(0)],
        ],
      },
      lines: [`$p ≡ 1$ ise $p' ≡ 0$ ve değilinin değili $(p')' ≡ 1$`, `$p ≡ 0$ ise $p' ≡ 1$ ve $(p')' ≡ 0$`, `İki satırda da $(p')'$ ile $p$ aynı değeri aldı.`, `Öyleyse $(p')' ≡ p$: bir önermenin değilinin değili kendisidir.`],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Yanlış bir ifade de önermedir: "$2 + 2 = 5$" bir önermedir ve doğruluk değeri $0$'dır.\n\nBilinmeyen içeren ifadeye ise doğru ya da yanlış diyemezsin: "$x + 1 = 4$" önerme değildir. $x = 3$ ise doğru, $x = 5$ ise yanlıştır. Sürgüyü oynat.`,
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: 0, max: 7, value: 0 },
        view: (v) => ({
          t: 'table',
          head: ['İfade', `$x = ${v}$ için`, 'Değer'],
          rows: [
            ['$2 + 2 = 5$', '$4 = 5$', bit(0)],
            ['$x + 1 = 4$', `$${v + 1} = 4$`, bit(v + 1 === 4 ? 1 : 0)],
          ],
        }),
        caption: (v) => `$x = ${v}$ iken $x + 1 = 4$ ${v === 3 ? 'doğru' : 'yanlış'}. Değer $x$'e göre değişir; bu yüzden önerme değildir.`,
        play: true,
      },
    },
    {
      k: 'input',
      text: `$p$, $q$, $r$, $s$ önermeleri için bir doğruluk tablosu yapılıyor. Tablonun kaç satırında $p ≡ 1$ olur?`,
      viz: {
        t: 'tree',
        root: {
          label: 'p, q, r, s tablosu',
          kids: [
            { label: '? satır', edge: 'p ≡ 1', tone: 'warn' },
            { label: '? satır', edge: 'p ≡ 0', tone: 'dim' },
          ],
        },
      },
      answer: 8,
      hints: [`Önce toplam satır sayısını bul: $n$ önerme için $2^n$ satır.`, `$4$ önerme için $2^4 = 16$ satır var. $p$ bu satırların yarısında $1$, yarısında $0$ olur.`],
      solution: `Toplam $2^4 = 16$ satır var. $p$ satırların yarısında $1$'dir: $\\frac{16}{2} = 8$. Başka yol: $p ≡ 1$ sabit kalır, öteki $3$ önerme için $2^3 = 8$ durum vardır.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 350 dolayı',
      who: 'Aristoteles',
      text: `Atina'da Aristoteles doğru akıl yürütmenin kurallarını yazdı. Ona göre bir önerme ya doğrudur ya yanlıştır; üçüncü bir durum yoktur.\n\n1847 ve 1854'te George Boole doğru için $1$, yanlış için $0$ yazdı. Böylece mantık sayılarla hesaplanabildi.`,
      viz: {
        t: 'table',
        head: ['', 'Doğru', 'Yanlış'],
        rows: [
          ['Aristoteles (MÖ 350)', { s: 'D', tone: 'ok' }, { s: 'Y', tone: 'err' }],
          ['Boole (1854)', bit(1), bit(0)],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Bilgisayarın belleğindeki her **bit** $1$ ya da $0$'dır, tıpkı bir önermenin doğruluk değeri gibi.\n\nBir formdaki "Koşulları okudum" kutusu işaretliyse değeri $1$, değilse $0$'dır. Site, bu değer $1$ olmadan "Gönder" düğmesini açmaz.`,
      viz: {
        t: 'table',
        head: ['Kutu', 'Değer', '"Gönder"'],
        rows: [
          ['☑ işaretli', bit(1), { s: 'açık', tone: 'ok' }],
          ['☐ boş', bit(0), { s: 'kapalı', tone: 'err' }],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Önerme: doğru ya da yanlış olduğu kesin olan ifade.\n- Doğru: $1$, yanlış: $0$. $p'$, $p$'nin değilidir ve $(p')' ≡ p$.\n- $n$ önerme için doğruluk tablosunda $2^n$ satır vardır.\n\nKarıştırma: yanlış bir ifade de önermedir; bilinmeyen içeren ifade ise önerme değildir.`,
    },
  ],
  gens: [
    // is it a statement?
    (r, lv) => {
      const trueP = ['$7$ bir asal sayıdır.', 'Bir haftada $7$ gün vardır.', '$0$ bir doğal sayıdır.', '$\\sqrt{16} = 4$', 'Ankara, Türkiye\'nin başkentidir.', 'Bir karenin $4$ kenarı vardır.', '$12$ sayısı $3$ ile tam bölünür.', '$2^5 = 32$'];
      const falseP = ['$2 + 2 = 5$', '$9$ bir asal sayıdır.', 'Bir üçgenin $4$ kenarı vardır.', '$3 > 8$', 'İstanbul bir ülkedir.', '$15$ bir çift sayıdır.', '$10$ sayısı $4$ ile tam bölünür.', '$5^2 = 10$'];
      const nonP = ['Saat kaç?', 'Kapıyı kapat.', 'Ne güzel bir gün!', 'Matematik en zevkli derstir.', 'Bu film çok sıkıcı.', '$x + 3 = 7$', 'Yarın sinemaya gelir misin?', 'Lütfen sessiz ol.', 'Kırmızı en güzel renktir.', '$y - 1 > 4$'];
      if (lv === 3) {
        const right = r.pick(nonP.filter((s) => s.includes('$')));
        const wrong = r.shuffle([...r.shuffle(trueP).slice(0, 2), ...r.shuffle(falseP).slice(0, 2)]);
        return mcq({
          text: 'Aşağıdakilerden hangisi bir önerme **değildir**?',
          right,
          wrong,
          sol: ['Önerme, doğru ya da yanlış olduğu kesin olarak söylenebilen ifadedir.', 'Yanlış bir ifade de önermedir: doğruluk değeri $0$ olur.', `"${right}" ifadesinde bilinmeyen var. Değeri bilinmeden doğru ya da yanlış denemez.`, `Önerme olmayan: ${right}`],
        });
      }
      const right = r.pick(lv === 1 ? trueP : falseP);
      return mcq({
        text: 'Aşağıdakilerden hangisi bir önermedir?',
        right,
        wrong: r.shuffle(nonP).slice(0, 4),
        sol: ['Soru, emir, ünlem, kişisel yargı ve bilinmeyen içeren ifade önerme değildir.', lv === 1 ? `"${right}" doğru bir ifadedir; önermedir.` : `"${right}" yanlış bir ifadedir. Yanlış olduğu kesin olarak söylenebildiği için yine de önermedir.`],
      });
    },
    // truth values of three statements
    (r, lv) => {
      type S = { s: string; v: number };
      const make = (kind: number): S => {
        if (kind === 0) {
          const a = r.int(2, 9);
          const b = r.int(2, 9);
          const c = a * b + r.pick([-1, 0, 1]);
          return { s: `$${a} \\cdot ${b} > ${c}$`, v: a * b > c ? 1 : 0 };
        }
        if (kind === 1) {
          const n = r.int(11, 49);
          return { s: `$${n}$ bir çift sayıdır.`, v: n % 2 === 0 ? 1 : 0 };
        }
        if (kind === 2) {
          const n = r.pick([2, 9, 15, 17, 21, 23, 27, 29, 31, 33, 37, 39, 41, 49, 51, 53]);
          return { s: `$${n}$ bir asal sayıdır.`, v: isPrime(n) ? 1 : 0 };
        }
        const a = r.int(3, 9);
        const n = r.bool() ? a * r.int(3, 9) : a * r.int(3, 9) + r.int(1, a - 1);
        return { s: `$${n}$ sayısı $${a}$ ile tam bölünür.`, v: n % a === 0 ? 1 : 0 };
      };
      const kinds = lv === 1 ? [0, 1, 0] : [r.pick([2, 3]), r.pick([0, 2, 3]), 3];
      const st = r.shuffle(kinds).map(make);
      const names = ['p', 'q', 'r'];
      // level 3: the negations of the first and the last statement are asked
      const neg = lv === 3 ? [true, false, true] : [false, false, false];
      const asked = st.map((x, i) => (neg[i] ? 1 - x.v : x.v));
      const label = names.map((n, i) => (neg[i] ? `${n}'` : n));
      const all = [];
      for (const a of [1, 0]) for (const b of [1, 0]) for (const c of [1, 0]) all.push([a, b, c]);
      const key = (t: number[]) => `$${t.join(', ')}$`;
      const right = key(asked);
      const others = all.map(key).filter((k) => k !== right);
      const raw = key(st.map((x) => x.v));
      const near = r.shuffle(all.filter((t) => t.filter((x, i) => x !== asked[i]).length === 1).map(key));
      const wrong = [...new Set([...(lv === 3 && raw !== right ? [raw] : []), ...near, ...r.shuffle(others)])].filter((k) => k !== right).slice(0, 4);
      return mcq({
        text: `$p$: ${st[0].s}\n$q$: ${st[1].s}\n$r$: ${st[2].s}\n\n$${label.join(', ')}$ önermelerinin doğruluk değerleri sırasıyla hangisidir?`,
        right,
        wrong,
        sol: [...st.map((x, i) => `$${names[i]} ≡ ${x.v}$${neg[i] ? `, öyleyse $${names[i]}' ≡ ${1 - x.v}$` : ''}`), `Sırasıyla: ${right}`],
      });
    },
    // rows of a truth table
    (r, lv) => {
      const names = ['p', 'q', 'r', 's', 't', 'u'];
      if (lv === 1) {
        const n = r.int(2, 6);
        return numQ({
          text: `$${n}$ farklı önerme için yapılan doğruluk tablosunda kaç satır vardır?`,
          ans: 2 ** n,
          wrong: [2 * n, n * n, 2 ** (n - 1), 2 ** (n + 1)],
          sol: ['Her önerme $1$ ya da $0$ olabilir: her yeni önerme durum sayısını ikiye katlar.', `$2^{${n}} = ${2 ** n}$ satır`],
        });
      }
      if (lv === 2) {
        const n = r.int(3, 6);
        const k = r.int(1, 3);
        const fixed = names.slice(0, k).map((v) => `$${v} ≡ ${r.int(0, 1)}$`);
        const cond = fixed.length === 1 ? fixed[0] : `${fixed.slice(0, -1).join(', ')} ve ${fixed[k - 1]}`;
        return numQ({
          text: `$${names.slice(0, n).join(', ')}$ önermeleri için bir doğruluk tablosu yapılıyor. Tablonun kaç satırında ${cond} olur?`,
          ans: 2 ** (n - k),
          wrong: [2 ** n, 2 ** (n - 1) === 2 ** (n - k) ? 2 ** (n - k + 1) : 2 ** (n - 1), 2 ** n - 2 ** (n - k), n - k, 2 * (n - k)],
          sol: [`Toplam $2^{${n}} = ${2 ** n}$ satır var.`, `${k} önermenin değeri sabit. Kalan $${n - k}$ önerme serbest.`, `$2^{${n - k}} = ${2 ** (n - k)}$ satır`],
        });
      }
      const n = r.int(3, 6);
      const list = names.slice(0, n).join(', ');
      if (r.bool()) {
        return numQ({
          text: `$${list}$ önermeleri için yapılan doğruluk tablosunun kaç satırında bu önermelerden **en az biri** $0$ olur?`,
          ans: 2 ** n - 1,
          wrong: [2 ** n, 2 ** (n - 1), 2 ** n - n, n, 2 ** n - 2],
          sol: [`Toplam $2^{${n}} = ${2 ** n}$ satır var.`, '"En az biri $0$" olmayan tek satır, hepsinin $1$ olduğu satırdır.', `$${2 ** n} - 1 = ${2 ** n - 1}$`],
        });
      }
      return numQ({
        text: `$${list}$ önermeleri için yapılan doğruluk tablosunun kaç satırında bu önermelerden **yalnız biri** $1$ olur?`,
        ans: n,
        wrong: [2 ** n - 1, 2 ** (n - 1), n - 1, 2 * n, n + 1],
        sol: ['Yalnız biri $1$ ise öteki önermelerin hepsi $0$\'dır.', `$1$ olan önerme ${n} önermeden biri olabilir: her seçim tek bir satır verir.`, `Satır sayısı: $${n}$`],
      });
    },
  ],
};

// ---------------------------------------------------------------- Ve, veya, değil
const baglaclar: Lesson = {
  id: 'tyt-baglaclar',
  goal: 'Ve, veya, ya da bağlaçlarıyla kurulan önermelerin doğruluk değerini bulabilir, De Morgan kurallarıyla değil alabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Bir sinema iki kampanya yapıyor:\n\n- "Öğrenci **ve** 18 yaşından küçük olanlara indirim."\n- "Öğrenci **veya** 65 yaşından büyük olanlara indirim."\n\n20 yaşındaki bir üniversite öğrencisi hangisinden yararlanır? Yalnız ikincisinden. "Ve" ile "veya" farklı sonuç verir.`,
      viz: {
        t: 'table',
        head: ['20 yaşında öğrenci', 'Koşullar', 'İndirim'],
        rows: [
          ['Öğrenci **ve** 18 altı', 'evet, hayır', { s: 'yok', tone: 'err' }],
          ['Öğrenci **veya** 65 üstü', 'evet, hayır', { s: 'var', tone: 'ok' }],
        ],
      },
    },
    {
      k: 'explain',
      text: `İki önermeyi "ve" ile bağlayınca $p ∧ q$ önermesi kurulur. "p ve q" diye okunur; $∧$ işaretine **ve bağlacı** denir.\n\n$p ∧ q$ yalnız **iki önerme de doğruysa** doğrudur. Biri bile yanlışsa yanlıştır. Sürgüyü oynat.`,
      viz: rowWalk('p ∧ q', (p, q) => p & q, (_p, _q, x) => (x ? 'İkisi de doğru.' : 'En az biri yanlış.')),
      rule: `$p ∧ q ≡ 1$ yalnız $p ≡ 1$ ve $q ≡ 1$ iken olur.`,
    },
    {
      k: 'explain',
      text: `"Veya" ile kurulan önerme $p ∨ q$ biçiminde yazılır ve "p veya q" diye okunur. $∨$ işaretine **veya bağlacı** denir.\n\n$p ∨ q$, **en az biri doğruysa** doğrudur. Yalnız ikisi de yanlışsa yanlıştır.`,
      viz: {
        t: 'table',
        head: ['$p$', '$q$', '$p ∨ q$'],
        rows: PQ.map(([p, q]) => [num(p), num(q), bit(p | q)]),
      },
      rule: `$p ∨ q ≡ 0$ yalnız $p ≡ 0$ ve $q ≡ 0$ iken olur.`,
    },
    {
      k: 'quiz',
      text: `$p ≡ 1$ ve $q ≡ 0$ ise $p ∧ q$ ile $p ∨ q$ önermelerinin doğruluk değerleri sırasıyla hangisidir?`,
      options: ['$1$ ve $1$', '$1$ ve $0$', '$0$ ve $1$', '$0$ ve $0$'],
      answer: 2,
      why: `$p ∧ q$ için ikisinin de doğru olması gerekir; $q ≡ 0$ olduğu için $p ∧ q ≡ 0$. $p ∨ q$ için biri yeter; $p ≡ 1$ olduğu için $p ∨ q ≡ 1$.`,
    },
    {
      k: 'explain',
      text: `Ve ile veya, toplama ve çarpma gibi kurallara uyar. **Değişme**: sıra önemsiz. **Birleşme**: parantezin yeri önemsiz. **Dağılma**: biri ötekinin üzerine dağılır.\n\nBir önerme ile değili aynı anda doğru olamaz: $p ∧ p' ≡ 0$. İkisinden biri mutlaka doğrudur: $p ∨ p' ≡ 1$.`,
      viz: {
        t: 'table',
        head: ['Özellik', 'Örnek'],
        rows: [
          ['Değişme', '$p ∧ q ≡ q ∧ p$'],
          ['Birleşme', '$(p ∨ q) ∨ r ≡ p ∨ (q ∨ r)$'],
          ['Dağılma', '$p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r)$'],
          ['Dağılma', '$p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)$'],
          ['Etkisiz', '$p ∧ 1 ≡ p$, $p ∨ 0 ≡ p$'],
          ['Yutan', '$p ∧ 0 ≡ 0$, $p ∨ 1 ≡ 1$'],
        ],
      },
      rule: `Bir önerme ile değili: $p ∧ p' ≡ 0$ ve $p ∨ p' ≡ 1$.`,
    },
    {
      k: 'quiz',
      text: `$p ∧ (q ∨ q')$ önermesinin en sade hâli hangisidir?`,
      options: ['$p$', '$q$', '$1$', '$0$', '$p ∧ q$'],
      answer: 0,
      why: `$q ∨ q' ≡ 1$ olur. Sonra $p ∧ 1 ≡ p$. Yani önerme her durumda $p$ ile aynı değeri alır.`,
    },
    {
      k: 'explain',
      text: `"Hem çay hem kahve içtim." yanlışsa en az birini içmemişsindir. Bu yüzden:\n\n$$(p ∧ q)' ≡ p' ∨ q'$$\n\n$$(p ∨ q)' ≡ p' ∧ q'$$\n\nDeğil parantezin içine girer; $∧$ ile $∨$ yer değiştirir. Bunlara **De Morgan kuralları** denir.`,
      viz: {
        t: 'table',
        head: ['$p$', '$q$', `$(p ∧ q)'$`, `$p' ∨ q'$`],
        rows: PQ.map(([p, q]) => [num(p), num(q), bit(1 - (p & q)), bit((1 - p) | (1 - q))]),
      },
      rule: `De Morgan: $(p ∧ q)' ≡ p' ∨ q'$ ve $(p ∨ q)' ≡ p' ∧ q'$`,
    },
    {
      k: 'example',
      text: `$(p' ∨ q)'$ önermesini sadeleştir.`,
      viz: { t: 'venn', sets: ['p', 'q'], regions: { a: "p ∧ q'" }, shade: ['a'] },
      lines: ['De Morgan: değil parantezin içine girer, $∨$ ise $∧$ olur.', `$(p' ∨ q)' ≡ (p')' ∧ q'$`, `Değilin değili kendisidir: $(p')' ≡ p$`, `Sonuç: $(p' ∨ q)' ≡ p ∧ q'$`],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `"Tatlı olarak sütlaç ya da baklava alabilirsin." Burada ikisini birden alamazsın.\n\nBu anlamdaki "ya da" $p ⊻ q$ ile yazılır ve yalnız **biri doğruyken** doğrudur. $∨$ ile farkı tek satırdadır: ikisi de $1$ iken $p ∨ q ≡ 1$, ama $p ⊻ q ≡ 0$.`,
      viz: {
        t: 'table',
        head: ['$p$', '$q$', '$p ∨ q$', '$p ⊻ q$'],
        rows: PQ.map(([p, q]) => [num(p), num(q), bit(p | q), bit(p ^ q)]),
      },
      rule: `$p ⊻ q$ ("p ya da q") yalnız biri doğruyken doğrudur.`,
    },
    {
      k: 'input',
      text: `$p ≡ 0$, $q ≡ 1$ ve $r ≡ 1$ olsun. $(p ∨ q') ∧ r$ önermesinin doğruluk değeri kaçtır?`,
      viz: {
        t: 'table',
        head: ['$p$', '$q$', '$r$', `$q'$`, `$p ∨ q'$`, 'Sonuç'],
        rows: [[num(0), num(1), num(1), { s: '?', tone: 'warn' }, { s: '?', tone: 'warn' }, { s: '?', tone: 'warn' }]],
      },
      answer: 0,
      hints: [`Önce parantezin içini bul. $q ≡ 1$ ise $q' ≡ 0$.`, `$p ∨ q' ≡ 0 ∨ 0$. İki yanı da $0$ olan "veya" önermesi kaç eder?`],
      solution: `$q' ≡ 0$. Parantez: $p ∨ q' ≡ 0 ∨ 0 ≡ 0$. Sonra $0 ∧ r ≡ 0 ∧ 1 ≡ 0$. Doğruluk değeri $0$'dır.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: '1847 ve 1854',
      who: 'George Boole',
      text: `İngiliz matematikçi George Boole mantığı cebir gibi yazdı. Doğru için $1$, yanlış için $0$ kullandı. "Ve", "veya", "değil" birer işlem oldu.\n\nBu çalışma uzun süre işe yaramaz göründü. 1937'de Claude Shannon bu işlemlerin elektrik devreleriyle kurulabileceğini gösterdi.`,
      viz: {
        t: 'table',
        head: ['Bağlaç', 'Devrede', 'Lamba yanar'],
        rows: [
          ['Ve', 'Seri iki anahtar', 'İkisi de kapalıyken'],
          ['Veya', 'Paralel iki anahtar', 'En az biri kapalıyken'],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Arama motorunda "kedi VE köpek" yazarsan iki kelimeyi de içeren sayfalar gelir. "kedi VEYA köpek" yazarsan en az birini içerenler gelir; sonuç daha çoktur.\n\nBilgisayar çiplerinde ve, veya, değil işlemlerini yapan küçük devreler vardır. Bunlara **mantık kapısı** denir.`,
      viz: {
        t: 'dyn',
        param: { label: '1: VE, 2: VEYA', min: 1, max: 2, value: 1 },
        view: (v) => ({ t: 'venn', sets: ['kedi', 'köpek'], shade: v === 1 ? ['ab'] : ['a', 'ab', 'b'] }),
        caption: (v) => (v === 1 ? '"kedi VE köpek": yalnız ortak bölge gelir.' : '"kedi VEYA köpek": iki dairenin tamamı gelir.'),
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $p ∧ q$: ikisi de doğruysa doğru.\n- $p ∨ q$: en az biri doğruysa doğru.\n- De Morgan: $(p ∧ q)' ≡ p' ∨ q'$ ve $(p ∨ q)' ≡ p' ∧ q'$\n\nKarıştırma: ikisi de doğruyken $p ∨ q ≡ 1$, ama $p ⊻ q ≡ 0$.`,
    },
  ],
  gens: [
    // which compound statement has the value t?
    valueGen(['∧', '∨']),
    // De Morgan and simplest form
    (r, lv) => {
      const ops: Op[] = ['∧', '∨'];
      if (lv === 3) return simplest(r, ops, ['⊻']);
      const vs: V[] = lv === 1 ? ['p', 'q'] : ['p', 'q', 'r'];
      const inner: E = lv === 1 ? B(r.pick(ops), lit(r, 'p'), lit(r, 'q')) : B(r.pick(ops), lit(r, 'p'), B(r.pick(ops), lit(r, 'q'), lit(r, 'r')));
      const e = N(inner);
      const right = pushNeg(inner);
      const swap = (x: E): E => (isBin(x) ? B(x.o === '∧' ? '∨' : '∧', swap(x.a), swap(x.b)) : x);
      const negLeaves = (x: E): E => (isBin(x) ? B(x.o, negLeaves(x.a), negLeaves(x.b)) : flip(x));
      const typical = [negLeaves(inner), swap(inner), inner];
      return mcq({
        text: `$${show(e)}$ önermesinin denki hangisidir?`,
        right: `$${show(right)}$`,
        wrong: pickWrong(r, right, typical, variants(right, ops)),
        sol: ['De Morgan: değil parantezin içine girer; $∧$ ile $∨$ yer değiştirir.', 'Her önermenin değili alınır; değilin değili kendisidir.', `$${show(e)} ≡ ${show(right)}$`, ...(vs.length === 3 ? ['İç parantezde de aynı kural uygulanır.'] : [])],
      });
    },
    // the only assignment that makes the statement true / false
    solveGen(() => ['∨']),
  ],
};

// ---------------------------------------------------------------- İse ve ancak ve ancak
const ise: Lesson = {
  id: 'tyt-ise',
  goal: 'Koşullu ve iki yönlü koşullu önermelerin doğruluk değerini bulabilir, karşıt, ters ve karşıt tersini yazabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `Annen söz veriyor: "Sınavdan $90$ alırsan sana bisiklet alacağım."\n\nHangi durumda sözünü tutmamış olur? Yalnız bir durumda: $90$ aldın ama bisiklet gelmedi.\n\n$90$ alamazsan, bisiklet alsa da almasa da söz bozulmaz.`,
      viz: {
        t: 'table',
        head: ['$90$ aldın mı?', 'Bisiklet', 'Söz'],
        rows: [
          ['evet', 'geldi', { s: 'tutuldu', tone: 'ok' }],
          ['evet', 'gelmedi', { s: 'bozuldu', tone: 'err' }],
          ['hayır', 'geldi', { s: 'bozulmadı', tone: 'ok' }],
          ['hayır', 'gelmedi', { s: 'bozulmadı', tone: 'ok' }],
        ],
      },
    },
    {
      k: 'explain',
      text: `"$p$ ise $q$" önermesi $p ⇒ q$ biçiminde yazılır. Buna **koşullu önerme** denir. $p$ **hipotez**, $q$ **hüküm**dür.\n\n$p ⇒ q$ yalnız $p ≡ 1$ ve $q ≡ 0$ iken yanlıştır. Öteki üç durumda doğrudur. Sürgüyü oynat.`,
      viz: rowWalk('p ⇒ q', (p, q) => (1 - p) | q, (p, q) => (p && !q ? 'Hipotez doğru, hüküm yanlış: söz bozuldu.' : p ? 'Söz tutuldu.' : 'Hipotez yanlış: söz bozulmaz.')),
      rule: `$p ⇒ q$ yalnız $1 ⇒ 0$ durumunda yanlıştır.`,
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Hipotez yanlışsa koşullu önerme her zaman doğrudur:\n\n$$0 ⇒ 0 ≡ 1, \\qquad 0 ⇒ 1 ≡ 1$$\n\n"$2 + 2 = 5$ ise ben uçabilirim." doğru bir önermedir. Söz verilen durum hiç oluşmadığı için söz bozulmaz.`,
      viz: {
        t: 'table',
        head: ['$p$', '$q$', '$p ⇒ q$'],
        rows: [
          [num(0), num(1), bit(1)],
          [num(0), num(0), bit(1)],
        ],
      },
    },
    {
      k: 'quiz',
      text: `Aşağıdakilerden hangisinin doğruluk değeri $0$'dır?`,
      options: ['$0 ⇒ 1$', '$1 ⇒ 1$', '$0 ⇒ 0$', '$1 ⇒ 0$', `$1 ⇒ 0'$`],
      answer: 3,
      why: `Koşullu önerme yalnız hipotez $1$, hüküm $0$ iken yanlıştır: $1 ⇒ 0 ≡ 0$. Son şıkta $0' ≡ 1$ olduğu için $1 ⇒ 1 ≡ 1$ olur.`,
    },
    {
      k: 'explain',
      text: `$p ⇒ q$ önermesi "$p$ yanlıştır veya $q$ doğrudur" demektir. Tabloda iki sütun aynıdır:\n\n$$p ⇒ q ≡ p' ∨ q$$\n\nDe Morgan ile değili de bulunur: $(p ⇒ q)' ≡ p ∧ q'$. Yani "ise" önermesi, hipotez doğru ve hüküm yanlışken bozulur.`,
      viz: {
        t: 'table',
        head: ['$p$', '$q$', '$p ⇒ q$', `$p' ∨ q$`],
        rows: PQ.map(([p, q]) => [num(p), num(q), bit((1 - p) | q), bit((1 - p) | q)]),
      },
      rule: `$p ⇒ q ≡ p' ∨ q$ ve $(p ⇒ q)' ≡ p ∧ q'$`,
    },
    {
      k: 'explain',
      text: `$p ⇒ q$ önermesinden üç yeni önerme kurulur:\n\n- **Karşıtı**: $q ⇒ p$\n- **Tersi**: $p' ⇒ q'$\n- **Karşıt tersi**: $q' ⇒ p'$\n\nYalnız karşıt ters ilk önermeye denktir: $p ⇒ q ≡ q' ⇒ p'$. İkisi de $p' ∨ q$ demektir. Tabloda sütunları karşılaştır.`,
      viz: tt(['$p$', '$q$', '$p ⇒ q$', '$q ⇒ p$', `$p' ⇒ q'$`, `$q' ⇒ p'$`], (p, q) => [(1 - p) | q, (1 - q) | p, p | (1 - q), q | (1 - p)]),
      rule: `Karşıt ters denktir: $p ⇒ q ≡ q' ⇒ p'$. Karşıt ($q ⇒ p$) ve ters ($p' ⇒ q'$) denk değildir.`,
    },
    {
      k: 'quiz',
      text: `"Yağmur yağarsa yol ıslanır." önermesinin karşıt tersi hangisidir?`,
      options: ['Yol ıslanırsa yağmur yağmıştır.', 'Yağmur yağmazsa yol ıslanmaz.', 'Yol ıslanmazsa yağmur yağmamıştır.', 'Yağmur yağarsa yol ıslanmaz.', 'Yol ıslanmazsa yağmur yağmıştır.'],
      answer: 2,
      why: `$p$: yağmur yağar, $q$: yol ıslanır. Karşıt ters $q' ⇒ p'$: "Yol ıslanmazsa yağmur yağmamıştır." İlk şık karşıttır ($q ⇒ p$), ikinci şık terstir ($p' ⇒ q'$).`,
    },
    {
      k: 'explain',
      text: `"$p$ ise $q$" ve "$q$ ise $p$" birlikte söylenirse $p ⇔ q$ yazılır ve "p ancak ve ancak q" diye okunur. Buna **iki yönlü koşullu önerme** denir.\n\n$$p ⇔ q ≡ (p ⇒ q) ∧ (q ⇒ p)$$\n\n$p ⇔ q$, iki önermenin değeri **aynıyken** doğrudur.`,
      viz: {
        t: 'table',
        head: ['$p$', '$q$', '$p ⇔ q$'],
        rows: PQ.map(([p, q]) => [num(p), num(q), bit(p === q ? 1 : 0)]),
      },
      rule: `$p ⇔ q$, $p$ ile $q$ aynı değeri alınca doğrudur.`,
    },
    {
      k: 'example',
      text: `$(p ⇒ q) ∨ r ≡ 0$ ise $p$, $q$, $r$ önermelerinin doğruluk değerleri nedir?`,
      viz: {
        t: 'tree',
        root: {
          label: '(p ⇒ q) ∨ r ≡ 0',
          tone: 'err',
          kids: [
            {
              label: 'p ⇒ q ≡ 0',
              tone: 'err',
              kids: [
                { label: 'p ≡ 1', tone: 'ok' },
                { label: 'q ≡ 0', tone: 'err' },
              ],
            },
            { label: 'r ≡ 0', tone: 'err' },
          ],
        },
      },
      lines: [`"Veya" önermesi $0$ ise iki yanı da $0$'dır: $p ⇒ q ≡ 0$ ve $r ≡ 0$`, 'Koşullu önerme yalnız $1 ⇒ 0$ durumunda $0$ olur.', 'Öyleyse $p ≡ 1$ ve $q ≡ 0$', 'Sonuç: $p ≡ 1$, $q ≡ 0$, $r ≡ 0$'],
    },
    {
      k: 'quiz',
      text: `Her satırında $1$ olan önermeye **totoloji**, her satırında $0$ olana **çelişki** denir. Örneğin $p ∨ p'$ totolojidir, $p ∧ p'$ çelişkidir.\n\nAşağıdakilerden hangisi bir totolojidir?`,
      options: [`$p ⇒ p'$`, '$(p ∧ q) ⇒ p$', '$p ⇒ (p ∧ q)$', '$(p ⇒ q) ⇒ p$', '$(p ∨ q) ⇒ q$'],
      answer: 1,
      why: `$p ∧ q ≡ 1$ ise $p ≡ 1$'dir; bu yüzden $1 ⇒ 0$ durumu hiç oluşmaz. Ötekilerde $0$ veren bir satır var: örneğin $p ≡ 1$, $q ≡ 0$ için $p ⇒ (p ∧ q) ≡ 1 ⇒ 0 ≡ 0$.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 350 dolayı',
      who: 'Aristoteles',
      text: `Aristoteles "ise" ile kurulan akıl yürütmeyi inceledi: "Bütün insanlar ölümlüdür. Sokrates insandır. Öyleyse Sokrates ölümlüdür."\n\nÖncüller doğruysa sonuç da doğru olmak zorundadır. Bugün her ispat bu türden "ise" adımlarıyla ilerler.`,
      viz: { t: 'venn', sets: ['İnsan', 'Ölümlü'], regions: { a: 'boş', ab: 'Sokrates' }, shade: ['ab'] },
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Bilgisayar programları "ise" ile çalışır: "Şifre doğruysa hesabı aç." Programcı bunu **if** komutuyla yazar.\n\nOtomatik kapının "biri yaklaşırsa açıl" kuralı ve navigasyonun "yol kapalıysa başka rota bul" kararı birer koşullu önermedir.`,
      viz: {
        t: 'table',
        head: ['$p$ (koşul)', '$q$ (yapılan)'],
        rows: [
          ['Şifre doğru', 'Hesap açılır'],
          ['Biri yaklaşır', 'Kapı açılır'],
          ['Yol kapalı', 'Başka rota'],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- $p ⇒ q$ yalnız $1 ⇒ 0$ iken yanlıştır; $p ⇒ q ≡ p' ∨ q$\n- Karşıt ters denktir: $p ⇒ q ≡ q' ⇒ p'$\n- $p ⇔ q$: değerler aynıyken doğru. Totoloji hep $1$, çelişki hep $0$.\n\nKarıştırma: karşıt ($q ⇒ p$) ile karşıt ters ($q' ⇒ p'$).`,
    },
  ],
  gens: [
    // which statement has the value t?
    valueGen(['⇒', '⇔', '∧', '∨', '⇒']),
    // converse, inverse, contrapositive; equivalent forms
    (r, lv) => {
      const a = lit(r, 'p');
      const b = lit(r, 'q');
      const orig = B('⇒', a, b);
      const karsit = B('⇒', b, a);
      const ters = B('⇒', flip(a), flip(b));
      const kt = B('⇒', flip(b), flip(a));
      const shapes = [...variants(orig, ['⇒']), ...variants(karsit, ['⇒'])];
      if (lv === 1) {
        const forms: [string, E][] = [
          ['karşıtı', karsit],
          ['tersi', ters],
          ['karşıt tersi', kt],
        ];
        const [name, right] = r.pick(forms);
        return mcq({
          text: `$${show(orig)}$ önermesinin **${name}** hangisidir?`,
          right: `$${show(right)}$`,
          wrong: pickWrong(r, right, [orig, ...forms.map((f) => f[1])], shapes),
          sol: [`Hipotez $${show(a)}$, hüküm $${show(b)}$.`, `Karşıtı: yerleri değişir: $${show(karsit)}$`, `Tersi: ikisinin de değili alınır: $${show(ters)}$`, `Karşıt tersi: yer değişir ve değil alınır: $${show(kt)}$`, `İstenen: $${show(right)}$`],
        });
      }
      if (lv === 2) {
        const right = r.bool() ? B('∨', flip(a), b) : kt;
        const others = [...shapes, ...variants(B('∨', a, b), ['∧', '∨'])];
        return mcq({
          text: `$${show(orig)}$ önermesinin denki hangisidir?`,
          right: `$${show(right)}$`,
          wrong: pickWrong(r, right, [karsit, ters, B('∨', a, flip(b)), B('∧', flip(a), b)], others),
          sol: [`$p ⇒ q ≡ p' ∨ q$ kuralını kullan: $${show(orig)} ≡ ${show(B('∨', flip(a), b))}$`, `Karşıt ters de denktir: $${show(orig)} ≡ ${show(kt)}$`, `Karşıt ($${show(karsit)}$) ve ters ($${show(ters)}$) denk değildir.`, `Doğru şık: $${show(right)}$`],
        });
      }
      if (r.bool()) return simplest(r, ['∧', '∨', '⇒'], ['⇔', '⊻'], '⇒');
      // the negation of an implication
      const c = lit(r, 'r');
      const two = r.bool();
      const hyp: E = two ? B('∧', a, b) : a;
      const con: E = two ? c : B('∨', b, c);
      const imp = B('⇒', hyp, con);
      const right = pushNeg(imp);
      const neg = pushNeg;
      const typical = [B('⇒', hyp, neg(con)), B('∧', neg(hyp), neg(con)), B('∧', neg(hyp), con), B('∨', hyp, neg(con))];
      return mcq({
        text: `$${show(N(imp))}$ önermesinin denki hangisidir?`,
        right: `$${show(right)}$`,
        wrong: pickWrong(r, right, typical, [...variants(right, ['∧', '∨']), ...variants(imp, ['⇒', '∧'])]),
        sol: [`Kural: $(p ⇒ q)' ≡ p ∧ q'$. Hipotez aynen kalır, hükmün değili alınır.`, `Hipotez: $${show(hyp)}$. Hüküm: $${show(con)}$`, `Hükmün değili: $${show(neg(con))}$`, `Sonuç: $${show(right)}$`],
      });
    },
    // the only assignment of a false implication
    solveGen((lv) => (lv === 1 ? ['⇒'] : ['⇒', '∨', '⇒'])),
  ],
};

// ---------------------------------------------------------------- quantifier helpers
type Rel = '<' | '≤' | '>' | '≥' | '=' | '≠';
const REL_NOT: Record<Rel, Rel> = { '<': '≥', '≤': '>', '>': '≤', '≥': '<', '=': '≠', '≠': '=' };
/** the usual mistake: the sign is turned round but the equality is forgotten (or added) */
const REL_BAD: Record<Rel, Rel> = { '<': '>', '≤': '≥', '>': '<', '≥': '≤', '=': '<', '≠': '>' };
interface At {
  kind: 0 | 1 | 2 | 3;
  k: number;
  rel: Rel;
  c: number;
}
type Body = At | { o: '∧' | '∨' | '⇒'; a: At; b: At };
interface QS {
  q: '∀' | '∃';
  body: Body;
}
const isAt = (b: Body): b is At => 'rel' in b;
const lhs = (a: At): string => (a.kind === 0 ? 'x' : a.kind === 1 ? `x ${sgn(a.k)}` : a.kind === 2 ? `${a.k}x` : 'x^2');
const fx = (a: At, x: number): number => (a.kind === 0 ? x : a.kind === 1 ? x + a.k : a.kind === 2 ? a.k * x : x * x);
const cmpRel = (u: number, rel: Rel, v: number): boolean => (rel === '<' ? u < v : rel === '≤' ? u <= v : rel === '>' ? u > v : rel === '≥' ? u >= v : rel === '=' ? u === v : u !== v);
const atTex = (a: At): string => `${lhs(a)} ${a.rel} ${tex(a.c)}`;
const bodyTex = (b: Body): string => (isAt(b) ? atTex(b) : `${atTex(b.a)} ${b.o} ${atTex(b.b)}`);
const qsTex = (s: QS): string => `${s.q}x ∈ A, ${bodyTex(s.body)}`;
const atHolds = (a: At, x: number): boolean => cmpRel(fx(a, x), a.rel, a.c);
const holds = (b: Body, x: number): boolean => {
  if (isAt(b)) return atHolds(b, x);
  const u = atHolds(b.a, x);
  const v = atHolds(b.b, x);
  return b.o === '∧' ? u && v : b.o === '∨' ? u || v : !u || v;
};
const qsTrue = (s: QS, A: number[]): boolean => (s.q === '∀' ? A.every((x) => holds(s.body, x)) : A.some((x) => holds(s.body, x)));
const notAt = (a: At, bad = false): At => ({ ...a, rel: bad ? REL_BAD[a.rel] : REL_NOT[a.rel] });
const notBody = (b: Body, bad = false): Body => {
  if (isAt(b)) return notAt(b, bad);
  if (b.o === '∧') return { o: '∨', a: notAt(b.a, bad), b: notAt(b.b, bad) };
  if (b.o === '∨') return { o: '∧', a: notAt(b.a, bad), b: notAt(b.b, bad) };
  return { o: '∧', a: b.a, b: notAt(b.b, bad) };
};
const flipQ = (q: '∀' | '∃'): '∀' | '∃' => (q === '∀' ? '∃' : '∀');
const setTex = (A: number[]): string => `\\{${A.map(tex).join(', ')}\\}`;

/** an atom that is true for some elements of A and false for others (most of the time) */
function randAt(r: Rng, A: number[], kinds: (0 | 1 | 2 | 3)[], rels: Rel[]): At {
  const kind = r.pick(kinds);
  const k = kind === 1 ? r.nz(-4, 4) : kind === 2 ? r.int(2, 3) : 0;
  const a: At = { kind, k, rel: r.pick(rels), c: 0 };
  a.c = fx(a, r.pick(A)) + r.int(-1, 1);
  return a;
}
/** a statement about x: one atom or two atoms joined by o */
function randBody(r: Rng, A: number[], kinds: (0 | 1 | 2 | 3)[], rels: Rel[], o?: '∧' | '∨' | '⇒'): Body {
  if (!o) return randAt(r, A, kinds, rels);
  const a = randAt(r, A, kinds, rels);
  let b = randAt(r, A, kinds, rels);
  for (let i = 0; i < 10 && atTex(a) === atTex(b); i++) b = randAt(r, A, kinds, rels);
  return { o, a, b };
}

/** why a quantified statement is true or false, with an example or a counterexample */
function verdict(s: QS, A: number[]): string {
  if (s.q === '∀') {
    const bad = A.find((x) => !holds(s.body, x));
    return bad === undefined ? 'her eleman sağlar, doğru.' : `$x = ${tex(bad)}$ sağlamaz, yanlış.`;
  }
  const good = A.find((x) => holds(s.body, x));
  return good === undefined ? 'hiçbir eleman sağlamaz, yanlış.' : `$x = ${tex(good)}$ sağlar, doğru.`;
}

// ---------------------------------------------------------------- Her ve bazı: niceleyiciler
const niceleyici: Lesson = {
  id: 'tyt-niceleyici',
  goal: 'Açık önermeyi tanıyabilir, "her" ve "bazı" niceleyicili önermelerin doğruluğunu bulabilir ve değilini yazabilirsin.',
  steps: [
    {
      k: 'explain',
      tag: 'neden',
      text: `"Bütün kuğular beyazdır." Avrupalılar bunu yüzyıllarca doğru sandı. Sonra Avustralya'da siyah kuğular görüldü.\n\n"Bütün" ile başlayan bir yargıyı çürütmek için tek bir karşı örnek yeter. "Bazı" ile başlayan bir yargıyı doğrulamak için de tek bir örnek yeter.`,
      viz: { t: 'dots', groups: [14, 1], perRow: 7, tones: ['dim', 'err'], labels: ['beyaz', 'siyah'] },
    },
    {
      k: 'explain',
      text: `"$x + 3 = 5$" bir önerme değildir; çünkü $x$ bilinmiyor. $x$ yerine $2$ yazarsan doğru, $3$ yazarsan yanlış bir önerme olur.\n\nİçinde değişken bulunan ve değişkene değer verilince önerme olan ifadeye **açık önerme** denir. $p(x)$ ile gösterilir.`,
      viz: {
        t: 'table',
        head: ['$x$', '$x + 3 = 5$', 'Değer'],
        rows: [
          ['$1$', '$4 = 5$', bit(0)],
          ['$2$', '$5 = 5$', bit(1)],
          ['$3$', '$6 = 5$', bit(0)],
        ],
      },
      rule: `Açık önerme $p(x)$: değişkene değer verilince önerme olan ifadedir.`,
    },
    {
      k: 'quiz',
      text: `$p(x)$: $2x - 1 > 5$ açık önermesi aşağıdaki değerlerden hangisi için doğrudur?`,
      options: ['$x = 0$', '$x = 1$', '$x = 2$', '$x = 3$', '$x = 4$'],
      answer: 4,
      why: `$x = 4$ için $2 \\cdot 4 - 1 = 7 > 5$, doğru. $x = 3$ için $5 > 5$ olur; bu yanlıştır, çünkü $5$, $5$'ten büyük değildir.`,
    },
    {
      k: 'explain',
      text: `$x ∈ A$ yazımı "$x$, $A$ kümesinin elemanıdır" diye okunur. Açık önermenin önüne bir **niceleyici** koyunca önerme elde edilir:\n\n- $∀x ∈ A, p(x)$: $A$'nın **her** elemanı için $p(x)$ doğrudur. $∀$ "her" diye okunur.\n- $∃x ∈ A, p(x)$: **en az bir** eleman için doğrudur. $∃$ "bazı" diye okunur.`,
      viz: {
        t: 'table',
        head: ['Önerme', 'Doğrulamak için', 'Çürütmek için'],
        rows: [
          ['$∀x, p(x)$', 'her eleman sağlamalı', { s: 'tek karşı örnek', tone: 'err' }],
          ['$∃x, p(x)$', { s: 'tek örnek', tone: 'ok' }, 'hiçbiri sağlamamalı'],
        ],
      },
      rule: `$∀$: her (bütün). $∃$: bazı (en az bir). $∀$ önermesini tek karşı örnek çürütür; $∃$ önermesini tek örnek doğrular.`,
    },
    {
      k: 'explain',
      text: `$A = \\{1, 2, 3, 4, 5\\}$ olsun. Sürgüyle $k$ sayısını değiştir ve iki önermeye bak:\n\n$$∀x ∈ A, x < k \\qquad ∃x ∈ A, x < k$$\n\nYeşil noktalar $x < k$ koşulunu sağlayan elemanlardır.`,
      viz: {
        t: 'dyn',
        param: { label: 'k', min: 0, max: 7, value: 3 },
        view: (v) => ({
          t: 'numline',
          min: 0,
          max: 7,
          marks: [1, 2, 3, 4, 5].map((x) => ({ x, label: String(x), tone: x < v ? 'ok' : 'err' })),
          ranges: [{ to: v, openTo: true, tone: 'info' }],
        }),
        caption: (v) => `$k = ${v}$: $∀$ önermesi ${v > 5 ? 'doğru' : 'yanlış ($x = 5$ karşı örnek)'}, $∃$ önermesi ${v > 1 ? 'doğru ($x = 1$ örnek)' : 'yanlış'}.`,
        play: true,
      },
    },
    {
      k: 'quiz',
      text: `$A = \\{1, 2, 3, 4\\}$ olsun. Aşağıdakilerden hangisi doğrudur?`,
      options: ['$∀x ∈ A, x > 1$', '$∃x ∈ A, x > 4$', '$∀x ∈ A, 2x < 8$', '$∃x ∈ A, x + 1 = 5$', '$∀x ∈ A, x^2 > x$'],
      answer: 3,
      why: `$x = 4$ için $4 + 1 = 5$; tek örnek yeter. Ötekilerde: $x = 1$ için $1 > 1$ ve $1^2 > 1$ yanlış; $x = 4$ için $8 < 8$ yanlış; $4$'ten büyük eleman yok.`,
    },
    {
      k: 'explain',
      text: `"Sınıftaki herkes geldi." önermesinin değili "Hiç kimse gelmedi." değildir. Doğrusu: "En az bir kişi gelmedi."\n\n$$(∀x, p(x))' ≡ ∃x, p'(x)$$\n\n$$(∃x, p(x))' ≡ ∀x, p'(x)$$\n\nDeğil alınınca $∀$ ile $∃$ yer değiştirir ve açık önermenin değili alınır.`,
      viz: { t: 'dots', groups: [14, 1], perRow: 7, tones: ['ok', 'err'], labels: ['geldi', 'yok'] },
      rule: `$(∀x, p(x))' ≡ ∃x, p'(x)$ ve $(∃x, p(x))' ≡ ∀x, p'(x)$`,
    },
    {
      k: 'example',
      text: `$∃x ∈ A, x > 3 ∧ x < 7$ önermesinin değilini yaz.`,
      viz: {
        t: 'numline',
        min: 0,
        max: 10,
        marks: [
          { x: 3, label: '3' },
          { x: 7, label: '7' },
        ],
        ranges: [
          { to: 3, tone: 'ok' },
          { from: 3, to: 7, openFrom: true, openTo: true, tone: 'dim' },
          { from: 7, tone: 'ok' },
        ],
      },
      lines: ['Niceleyici değişir: $∃$ yerine $∀$ gelir.', `De Morgan: $(x > 3 ∧ x < 7)' ≡ (x > 3)' ∨ (x < 7)'$`, `$x > 3$ önermesinin değili $x ≤ 3$'tür; eşitlik de katılır.`, `$x < 7$ önermesinin değili $x ≥ 7$'dir.`, 'Sonuç: $∀x ∈ A, x ≤ 3 ∨ x ≥ 7$'],
    },
    {
      k: 'explain',
      tag: 'dikkat',
      text: `Sık yapılan iki hata:\n\n- $x > 3$ önermesinin değili $x < 3$ değildir; $x ≤ 3$'tür. $x = 3$ durumunu unutma.\n- "Her öğrenci geçti." önermesinin değili "Hiçbir öğrenci geçmedi." değildir; "Bazı öğrenciler geçmedi." önermesidir.`,
      viz: {
        t: 'dyn',
        param: { label: '$x$', min: 0, max: 6, value: 0 },
        view: (v) => ({ t: 'numline', min: 0, max: 6, ranges: [{ from: 3, openFrom: true, tone: 'info' }], marks: [{ x: v, label: 'x', tone: 'warn' }] }),
        caption: (v) => `$x = ${v}$: $x > 3$ ${v > 3 ? 'doğru' : 'yanlış'}, $x ≤ 3$ ${v <= 3 ? 'doğru' : 'yanlış'}, $x < 3$ ${v < 3 ? 'doğru' : 'yanlış'}.${v === 3 ? ' $x > 3$ ile $x < 3$ ikisi de yanlış.' : ''}`,
        play: true,
      },
      rule: `$<$ ile $≥$, $>$ ile $≤$, $=$ ile $≠$ birbirinin değilidir.`,
    },
    {
      k: 'input',
      text: `$A = \\{-2, -1, 0, 1, 2, 3\\}$ olsun. $p(x)$: $x^2 > x$ açık önermesini doğru yapan kaç eleman vardır?`,
      viz: {
        t: 'table',
        head: ['$x$', '$-2$', '$-1$', '$0$', '$1$', '$2$', '$3$'],
        rows: [
          ['$x^2$', '$4$', '$1$', '$0$', '$1$', '$4$', '$9$'],
          ['$x^2 > x$?', ...Array.from({ length: 6 }, (): Cell => ({ s: '?', tone: 'warn' }))],
        ],
      },
      answer: 4,
      hints: ['Her elemanı tek tek yerine koy.', '$x = 0$ için $0 > 0$ ve $x = 1$ için $1 > 1$ yanlıştır. Negatif bir sayının karesi pozitiftir.'],
      solution: `$x = -2$: $4 > -2$ ve $x = -1$: $1 > -1$ doğru. $x = 0$: $0 > 0$ ve $x = 1$: $1 > 1$ yanlış. $x = 2$: $4 > 2$ ve $x = 3$: $9 > 3$ doğru. Toplam $4$ eleman.`,
    },
    {
      k: 'explain',
      tag: 'tarih',
      when: 'MÖ 300 dolayı',
      who: 'Öklid',
      text: `Öklid, Elementler adlı eserine **tanım**larla (terimlerin ne demek olduğu) ve ispatsız kabul edilen **aksiyom**larla başladı. Örnek: "İki noktadan bir doğru geçer."\n\nHer yeni sonucu öncekilerden adım adım çıkardı. Bu adımlara **ispat**, ispatlanan önermeye **teorem** denir.`,
      viz: {
        t: 'tree',
        root: {
          label: 'Tanım ve aksiyom',
          tone: 'info',
          kids: [{ label: 'Teorem 1', edge: 'ispat', tone: 'ok', kids: [{ label: 'Teorem 2', edge: 'ispat', tone: 'ok' }] }],
        },
      },
      rule: `Aksiyom ispatsız kabul edilir; teorem ise ispatla gösterilir.`,
    },
    {
      k: 'explain',
      tag: 'kullanim',
      text: `Okul yazılımında "bütün derslerden geçen öğrencileri listele" bir $∀$ sorgusudur. "En az bir dersten kalanları listele" ise bir $∃$ sorgusudur.\n\nBir programı denerken "her girdi için doğru çalışır" iddiasını çürütmek için tek bir hatalı girdi bulmak yeter.`,
      viz: {
        t: 'table',
        head: ['Öğrenci', 'Mat', 'Fiz', 'Kim', 'Liste'],
        rows: [
          ['Ali', bit(1), bit(1), bit(1), { s: '∀: geçti', tone: 'ok' }],
          ['Ece', bit(1), bit(0), bit(1), { s: '∃: kaldı', tone: 'err' }],
          ['Can', bit(0), bit(1), bit(0), { s: '∃: kaldı', tone: 'err' }],
        ],
      },
    },
    {
      k: 'explain',
      tag: 'ozet',
      text: `- Açık önerme $p(x)$, değişkene değer verilince önerme olur.\n- $∀$: her, $∃$: en az bir.\n- $(∀x, p(x))' ≡ ∃x, p'(x)$; $x > 3$ önermesinin değili $x ≤ 3$'tür.\n\nKarıştırma: "herkes geldi" önermesinin değili "hiç kimse gelmedi" değil, "en az biri gelmedi"dir.`,
    },
  ],
  gens: [
    // which quantified statement is true (level 3: false)?
    (r, lv) => {
      const start = lv === 1 ? r.int(1, 5) : r.int(-3, 0);
      const A = Array.from({ length: lv === 1 ? 4 : 5 }, (_, i) => start + i);
      const kinds: (0 | 1 | 2 | 3)[] = lv === 1 ? [1, 2] : [0, 1, 2, 3];
      const rels: Rel[] = lv === 1 ? ['<', '≤', '>', '≥'] : ['<', '≤', '>', '≥', '=', '≠'];
      const cands: QS[] = [];
      const seen = new Set<string>();
      for (let i = 0; i < 300 && cands.length < 40; i++) {
        const s: QS = { q: r.pick(['∀', '∃'] as const), body: randBody(r, A, kinds, rels, lv === 3 ? r.pick(['∧', '∨'] as const) : undefined) };
        const t = qsTex(s);
        if (seen.has(t)) continue;
        seen.add(t);
        cands.push(s);
      }
      let want = lv !== 3;
      const yes = (w: boolean) => cands.filter((s) => qsTrue(s, A) === w);
      if (yes(want).length < 1 || yes(!want).length < 4) want = !want;
      const right = yes(want)[0];
      const wrong = yes(!want).slice(0, 4);
      return mcq({
        text: `$A = ${setTex(A)}$ olsun. Aşağıdakilerden hangisi ${want ? 'doğrudur' : '**yanlıştır**'}?`,
        right: `$${qsTex(right)}$`,
        wrong: wrong.map((s) => `$${qsTex(s)}$`),
        sol: ['$∀$ önermesini tek karşı örnek çürütür; $∃$ önermesini tek örnek doğrular.', ...[right, ...wrong].map((s) => `$${qsTex(s)}$: ${verdict(s, A)}`)],
      });
    },
    // the negation of a quantified statement
    (r, lv) => {
      const A = [-2, -1, 0, 1, 2, 3, 4, 5];
      const rels: Rel[] = ['<', '≤', '>', '≥'];
      const kinds: (0 | 1 | 2 | 3)[] = lv === 1 ? [0, 1, 2] : [0, 1, 3];
      const s: QS =
        lv === 1
          ? { q: r.pick(['∀', '∃'] as const), body: randBody(r, A, kinds, rels) }
          : lv === 2
            ? { q: r.pick(['∀', '∃'] as const), body: randBody(r, A, kinds, rels, r.pick(['∧', '∨'] as const)) }
            : { q: '∀', body: randBody(r, A, kinds, rels, '⇒') };
      const right: QS = { q: flipQ(s.q), body: notBody(s.body) };
      const b = s.body;
      const cands: QS[] = [
        { q: s.q, body: notBody(b) },
        { q: flipQ(s.q), body: b },
        { q: flipQ(s.q), body: notBody(b, true) },
        isAt(b) ? { q: s.q, body: notBody(b, true) } : b.o === '⇒' ? { q: '∃', body: { o: '⇒', a: b.a, b: notAt(b.b) } } : { q: flipQ(s.q), body: { o: b.o, a: notAt(b.a), b: notAt(b.b) } },
        isAt(b) ? s : b.o === '⇒' ? { q: '∃', body: { o: '∧', a: notAt(b.a), b: notAt(b.b) } } : { q: s.q, body: { o: b.o, a: notAt(b.a), b: notAt(b.b) } },
        s,
      ];
      const rt = qsTex(right);
      const wrong = [...new Set(cands.map(qsTex))].filter((t) => t !== rt).slice(0, 4).map((t) => `$${t}$`);
      const sol = [`Niceleyici değişir: $${s.q}$ yerine $${right.q}$ gelir.`];
      if (isAt(b)) sol.push(`$${atTex(b)}$ önermesinin değili $${atTex(notAt(b))}$ olur.`);
      else if (b.o === '⇒') sol.push(`Kural: $(p ⇒ q)' ≡ p ∧ q'$. Hipotez aynen kalır, hükmün değili alınır.`, `$${atTex(b.b)}$ önermesinin değili $${atTex(notAt(b.b))}$ olur.`);
      else sol.push(`De Morgan: $${b.o}$ yerine $${b.o === '∧' ? '∨' : '∧'}$ gelir ve iki önermenin de değili alınır.`, `$${atTex(b.a)}$ → $${atTex(notAt(b.a))}$, $${atTex(b.b)}$ → $${atTex(notAt(b.b))}$`);
      sol.push(`Sonuç: $${rt}$`);
      return mcq({
        text: `$A$ bir sayı kümesi olmak üzere, $${qsTex(s)}$ önermesinin değili hangisidir?`,
        right: `$${rt}$`,
        wrong,
        sol,
      });
    },
    // how many elements make an open statement true?
    (r, lv) => {
      const start = lv === 1 ? r.int(0, 4) : r.int(-4, -1);
      const A = Array.from({ length: lv === 1 ? r.int(6, 8) : r.int(7, 9) }, (_, i) => start + i);
      const kinds: (0 | 1 | 2 | 3)[] = lv === 1 ? [1, 2] : [0, 1, 2, 3];
      const rels: Rel[] = lv === 1 ? ['<', '≤', '>', '≥'] : ['<', '≤', '>', '≥', '≠'];
      const o = lv === 1 ? undefined : lv === 2 ? r.pick(['∧', '∨'] as const) : '⇒';
      let body = randBody(r, A, kinds, rels, o);
      for (let i = 0; i < 30; i++) {
        const n = A.filter((x) => holds(body, x)).length;
        if (n > 0 && n < A.length) break;
        body = randBody(r, A, kinds, rels, o);
      }
      const good = A.filter((x) => holds(body, x));
      const ans = good.length;
      const wrong = [A.length - ans];
      if (!isAt(body)) {
        wrong.push(A.filter((x) => atHolds(body.a, x)).length, A.filter((x) => atHolds(body.b, x)).length);
        if (body.o === '⇒') wrong.push(A.filter((x) => atHolds(body.a, x) && atHolds(body.b, x)).length, A.filter((x) => atHolds(body.a, x) && !atHolds(body.b, x)).length);
        else wrong.push(A.filter((x) => (body.o === '∧' ? atHolds(body.a, x) || atHolds(body.b, x) : atHolds(body.a, x) && atHolds(body.b, x))).length);
      }
      const list = (xs: number[]) => (xs.length ? `$${xs.map(tex).join(', ')}$` : 'yok');
      const sol: string[] = [];
      if (!isAt(body) && body.o === '⇒') {
        const bad = A.filter((x) => !holds(body, x));
        sol.push('"İse" önermesi yalnız hipotez doğru, hüküm yanlışken yanlıştır.', `Hipotezi doğru, hükmü yanlış olan elemanlar: ${list(bad)}`, `Kalan elemanlar önermeyi doğru yapar: $${A.length} - ${bad.length} = ${ans}$`);
      } else {
        if (!isAt(body)) sol.push(`$${atTex(body.a)}$ olanlar: ${list(A.filter((x) => atHolds(body.a, x)))}`, `$${atTex(body.b)}$ olanlar: ${list(A.filter((x) => atHolds(body.b, x)))}`, body.o === '∧' ? '"Ve": ikisini birden sağlayanlar alınır.' : '"Veya": en az birini sağlayanlar alınır.');
        sol.push(`Önermeyi doğru yapan elemanlar: ${list(good)}`, `Sayısı: $${ans}$`);
      }
      return numQ({
        text: `$A = ${setTex(A)}$ olsun. $p(x)$: $${bodyTex(body)}$ açık önermesini doğru yapan kaç eleman vardır?`,
        ans,
        wrong,
        sol,
      });
    },
  ],
};

export default [onerme, baglaclar, ise, niceleyici] satisfies Lesson[];
