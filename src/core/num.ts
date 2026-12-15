// Exact numbers: a typed answer ('3/4', '0,75', '-2') is compared as a fraction, not as a float.

export interface Frac {
  n: number;
  d: number;
}

export function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) [a, b] = [b, a % b];
  return a;
}

export const lcm = (a: number, b: number): number => (a === 0 || b === 0 ? 0 : Math.abs(a * b) / gcd(a, b));

/** lowest terms, the sign in the numerator */
export function simp(n: number, d: number): Frac {
  if (d === 0) throw new Error('payda 0 olamaz');
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return { n: (s * n) / g || 0, d: (s * d) / g };
}

/** '12', '-3', '2,5', '2.5', '3/4', '-1/2', also a number. Returns null when the text is not a number. */
export function parseNum(v: string | number): Frac | null {
  if (typeof v === 'number') return Number.isFinite(v) ? fromDecimal(String(v)) : null;
  const s = v.replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/[:÷]/g, '/');
  if (!s) return null;
  const parts = s.split('/');
  if (parts.length > 2) return null;
  const a = fromDecimal(parts[0]);
  if (!a) return null;
  if (parts.length === 1) return a;
  const b = fromDecimal(parts[1]);
  if (!b || b.n === 0) return null;
  return simp(a.n * b.d, a.d * b.n);
}

function fromDecimal(s: string): Frac | null {
  const m = /^([+-]?)(\d*)(?:[.,](\d+))?$/.exec(s);
  if (!m || (!m[2] && !m[3])) return null;
  const digits = m[3] ?? '';
  if (digits.length > 9 || m[2].length > 12) return null;
  const d = 10 ** digits.length;
  const n = Number((m[2] || '0') + digits) * (m[1] === '-' ? -1 : 1);
  return simp(n, d);
}

export const same = (a: Frac, b: Frac): boolean => a.n === b.n && a.d === b.d;

/** is the typed text written in lowest terms? ('6/8' is not, '3/4' and '0,75' are) */
export function isLowest(text: string): boolean {
  const s = text.replace(/\s+/g, '').replace(/[−–]/g, '-');
  const parts = s.split('/');
  if (parts.length !== 2) return true;
  const a = Number(parts[0]);
  const b = Number(parts[1]);
  if (!Number.isInteger(a) || !Number.isInteger(b) || b === 0) return true;
  return gcd(a, b) === 1 && b > 0;
}

/** a number as Turkish text: decimal comma, at most 6 decimals, no trailing zeros */
export function tr(x: number): string {
  if (!Number.isFinite(x)) return String(x);
  const r = Math.round(x * 1e6) / 1e6;
  const [i, f] = Math.abs(r).toString().split('.');
  const grouped = i.length > 4 ? i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : i;
  return (r < 0 ? '−' : '') + grouped + (f ? ',' + f : '');
}

/** a number for LaTeX: 3{,}5 and 12\,345 */
export function tex(x: number): string {
  if (!Number.isFinite(x)) return String(x);
  const r = Math.round(x * 1e6) / 1e6;
  const [i, f] = Math.abs(r).toString().split('.');
  const grouped = i.length > 4 ? i.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : i;
  return (r < 0 ? '-' : '') + grouped + (f ? '{,}' + f : '');
}

/** a fraction for LaTeX in lowest terms: \frac{3}{4}, -\frac{1}{2}, or a whole number */
export function fr(n: number, d = 1): string {
  const f = simp(n, d);
  if (f.d === 1) return String(f.n);
  return `${f.n < 0 ? '-' : ''}\\frac{${Math.abs(f.n)}}{${f.d}}`;
}

/** a fraction as it is typed: '3/4', '-1/2', '5' */
export function frText(n: number, d = 1): string {
  const f = simp(n, d);
  return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`;
}

export function isPrime(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

/** prime factors with repetition: 60 → [2, 2, 3, 5] */
export function primeFactors(n: number): number[] {
  const out: number[] = [];
  let m = Math.abs(Math.round(n));
  for (let p = 2; p * p <= m; p++)
    while (m % p === 0) {
      out.push(p);
      m /= p;
    }
  if (m > 1) out.push(m);
  return out;
}

/** all positive divisors, in order */
export function divisors(n: number): number[] {
  const out: number[] = [];
  const m = Math.abs(Math.round(n));
  for (let i = 1; i * i <= m; i++)
    if (m % i === 0) {
      out.push(i);
      if (i * i !== m) out.push(m / i);
    }
  return out.sort((a, b) => a - b);
}

export function fact(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

/** permütasyon: P(n, r) */
export function perm(n: number, r: number): number {
  let x = 1;
  for (let i = 0; i < r; i++) x *= n - i;
  return x;
}

/** kombinasyon: C(n, r) */
export function comb(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  r = Math.min(r, n - r);
  let x = 1;
  for (let i = 1; i <= r; i++) x = (x * (n - r + i)) / i;
  return Math.round(x);
}

/** a term with its sign for a sum in LaTeX: sgn(3) = '+ 3', sgn(-3) = '- 3', sgn(0) = '' */
export function sgn(x: number, body = ''): string {
  if (x === 0) return '';
  const a = Math.abs(x);
  const coef = body && a === 1 ? '' : tex(a);
  return `${x < 0 ? '-' : '+'} ${coef}${body}`;
}

/** a polynomial in LaTeX from its coefficients, highest power first: poly([1, -3, 2]) = 'x^2 - 3x + 2' */
export function poly(coefs: number[], v = 'x'): string {
  const deg = coefs.length - 1;
  let out = '';
  coefs.forEach((c, i) => {
    if (c === 0) return;
    const p = deg - i;
    const body = p === 0 ? '' : p === 1 ? v : `${v}^{${p}}`;
    const a = Math.abs(c);
    const coef = body && a === 1 ? '' : tex(a);
    if (!out) out = `${c < 0 ? '-' : ''}${coef}${body}`;
    else out += ` ${c < 0 ? '-' : '+'} ${coef}${body}`;
  });
  return out || '0';
}

/** √n in simplest form for LaTeX: sqrtTex(12) = '2\sqrt{3}', sqrtTex(9) = '3' */
export function sqrtTex(n: number): string {
  let out = 1;
  let inside = n;
  for (let i = 2; i * i <= inside; i++)
    while (inside % (i * i) === 0) {
      out *= i;
      inside /= i * i;
    }
  if (inside === 1) return String(out);
  return `${out === 1 ? '' : out}\\sqrt{${inside}}`;
}
