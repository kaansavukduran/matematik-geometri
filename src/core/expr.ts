// Safe recursive-descent math expression parser (no eval / new Function).
// Supports: + - * / ^, unary +/-, (), implicit mult (2x, 3sin(x)), x, pi/π, e,
// functions: sin, cos, tan, abs, sqrt, ln, log, exp, floor, ceil.

type Tok =
  | { t: 'num'; v: number }
  | { t: 'id'; v: string }
  | { t: 'op'; v: '+' | '-' | '*' | '/' | '^' }
  | { t: 'lp' }
  | { t: 'rp' };

const FUNCS: Record<string, (x: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  abs: Math.abs,
  sqrt: Math.sqrt,
  kok: Math.sqrt,
  ln: Math.log,
  log: (v) => Math.log10(v),
  exp: Math.exp,
  floor: Math.floor,
  ceil: Math.ceil,
};

const CONSTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
};

function tokenize(raw: string): Tok[] | string {
  const s = raw.replace(/,/g, '.').replace(/π/g, 'pi').replace(/×/g, '*').replace(/·/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      let dots = 0;
      while (j < s.length && /[0-9.]/.test(s[j])) {
        if (s[j] === '.') dots++;
        j++;
      }
      if (dots > 1) return 'Sayıda birden fazla ondalık nokta var.';
      const v = Number(s.slice(i, j));
      if (!Number.isFinite(v)) return 'Geçersiz sayı.';
      out.push({ t: 'num', v });
      i = j;
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let j = i;
      while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
      out.push({ t: 'id', v: s.slice(i, j).toLowerCase() });
      i = j;
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      out.push({ t: 'op', v: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      out.push({ t: 'lp' });
      i++;
      continue;
    }
    if (ch === ')') {
      out.push({ t: 'rp' });
      i++;
      continue;
    }
    return `Tanınmayan karakter: "${ch}"`;
  }
  // Insert implicit multiplication: e.g. 2x, 2(, )x, )(, x sin(x), pi x
  const res: Tok[] = [];
  for (let k = 0; k < out.length; k++) {
    const cur = out[k];
    const prev = res[res.length - 1];
    if (prev) {
      const prevVal = prev.t === 'num' || prev.t === 'rp' || (prev.t === 'id' && !(prev.v in FUNCS));
      const curStarts = cur.t === 'num' || cur.t === 'id' || cur.t === 'lp';
      if (prevVal && curStarts) res.push({ t: 'op', v: '*' });
    }
    res.push(cur);
  }
  return res;
}

type Node = (x: number) => number;

export type CompileResult = { ok: true; fn: (x: number) => number } | { ok: false; error: string };

export function compileExpr(src: string): CompileResult {
  const trimmed = src.trim();
  if (!trimmed) return { ok: false, error: 'Bir ifade yaz (ör. x^2 - 2).' };
  const toks = tokenize(trimmed);
  if (typeof toks === 'string') return { ok: false, error: toks };
  if (!toks.length) return { ok: false, error: 'Bir ifade yaz.' };

  let pos = 0;
  const peek = () => toks[pos];
  const take = () => toks[pos++];

  function parseAdd(): Node {
    let left = parseMul();
    while (peek()?.t === 'op' && (peek() as { v: string }).v === '+' || (peek()?.t === 'op' && (peek() as { v: string }).v === '-')) {
      const op = (take() as { t: 'op'; v: '+' | '-' }).v;
      const right = parseMul();
      const l = left;
      left = op === '+' ? (x) => l(x) + right(x) : (x) => l(x) - right(x);
    }
    return left;
  }

  function parseMul(): Node {
    let left = parseUnary();
    while (peek()?.t === 'op' && ((peek() as { v: string }).v === '*' || (peek() as { v: string }).v === '/')) {
      const op = (take() as { t: 'op'; v: '*' | '/' }).v;
      const right = parseUnary();
      const l = left;
      left = op === '*' ? (x) => l(x) * right(x) : (x) => l(x) / right(x);
    }
    return left;
  }

  function parseUnary(): Node {
    if (peek()?.t === 'op' && ((peek() as { v: string }).v === '+' || (peek() as { v: string }).v === '-')) {
      const op = (take() as { t: 'op'; v: '+' | '-' }).v;
      const inner = parseUnary();
      return op === '-' ? (x) => -inner(x) : inner;
    }
    return parsePow();
  }

  function parsePow(): Node {
    const base = parsePrimary();
    if (peek()?.t === 'op' && (peek() as { v: string }).v === '^') {
      take();
      const exp = parseUnary(); // right-associative, allows x^-2
      return (x) => Math.pow(base(x), exp(x));
    }
    return base;
  }

  function parsePrimary(): Node {
    const t = peek();
    if (!t) throw new Error('İfade eksik görünüyor.');
    if (t.t === 'num') {
      take();
      return () => t.v;
    }
    if (t.t === 'id') {
      take();
      if (t.v === 'x') return (x) => x;
      if (t.v in CONSTS) {
        const c = CONSTS[t.v];
        return () => c;
      }
      if (t.v in FUNCS) {
        const f = FUNCS[t.v];
        if (peek()?.t !== 'lp') {
          const arg = parseUnary();
          return (x) => f(arg(x));
        }
        take();
        const arg = parseAdd();
        if (peek()?.t !== 'rp') throw new Error(`"${t.v}(...)" parantezi kapanmadı.`);
        take();
        return (x) => f(arg(x));
      }
      throw new Error(`Bilinmeyen ad: "${t.v}"`);
    }
    if (t.t === 'lp') {
      take();
      const inner = parseAdd();
      if (peek()?.t !== 'rp') throw new Error('Kapanmamış parantez var.');
      take();
      return inner;
    }
    throw new Error('Beklenmeyen ifade yapısı.');
  }

  try {
    const fn = parseAdd();
    if (pos < toks.length) return { ok: false, error: 'İfadenin sonunda fazla karakter var.' };
    return { ok: true, fn };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Geçersiz ifade.' };
  }
}

/** Numeric central-difference derivative */
export function derivative(fn: (x: number) => number, x: number): number {
  const h = 1e-5;
  return (fn(x + h) - fn(x - h)) / (2 * h);
}

/** Numeric definite integral via Simpson's rule */
export function integrate(fn: (x: number) => number, a: number, b: number, n = 200): number {
  if (a === b) return 0;
  const steps = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / steps;
  let sum = fn(a) + fn(b);
  for (let i = 1; i < steps; i++) {
    const y = fn(a + i * h);
    if (!Number.isFinite(y)) return Number.NaN;
    sum += (i % 2 === 0 ? 2 : 4) * y;
  }
  return (sum * h) / 3;
}
