// Helpers for question makers. A generator gives the right answer and some typical wrong answers;
// these helpers add near values until there are enough options, and they keep every option different.
import type { Md, Question, Visual } from '../content/types';
import { fr, frText, simp, tex } from './num';

interface Common {
  text: Md;
  viz?: Visual;
  sol: Md[];
  hint?: Md;
  unit?: string;
}

/** A question whose answer is a number. `wrong`: results of typical mistakes (the helper adds more when needed).
 *  `fmt` changes how a number is shown in an option (default: `$3{,}5$`); the unit is added after it. */
export function numQ(o: Common & { ans: number; wrong?: number[]; fmt?: (x: number) => string; positive?: boolean }): Question {
  const fmt = o.fmt ?? ((x: number) => `$${tex(x)}$`);
  const unit = o.unit ? ` ${o.unit}` : '';
  const key = (x: number) => Math.round(x * 1e6) / 1e6;
  const seen = new Set<number>([key(o.ans)]);
  const wrong: number[] = [];
  const add = (x: number) => {
    if (!Number.isFinite(x)) return;
    const k = key(x);
    if (seen.has(k)) return;
    if ((o.positive ?? o.ans >= 0) && k < 0) return;
    seen.add(k);
    wrong.push(k);
  };
  (o.wrong ?? []).forEach(add);
  // near values: the same kind of number as the answer (a whole number stays whole, 2,5 moves by 0,5)
  const whole = Number.isInteger(key(o.ans));
  const stepSize = whole ? (Math.abs(o.ans) >= 100 ? 10 : 1) : decimalStep(o.ans);
  const deltas = [1, -1, 2, -2, 3, -3, 5, -5, 4, -4, 10, -10];
  for (const d of deltas) {
    if (wrong.length >= 4) break;
    add(o.ans + d * stepSize);
  }
  return {
    text: o.text,
    viz: o.viz,
    right: fmt(o.ans) + unit,
    wrong: wrong.slice(0, 4).map((x) => fmt(x) + unit),
    num: key(o.ans),
    unit: o.unit,
    sol: o.sol,
    hint: o.hint,
  };
}

function decimalStep(x: number): number {
  const s = String(Math.round(Math.abs(x) * 1e6) / 1e6);
  const dec = s.includes('.') ? s.split('.')[1].length : 0;
  return 10 ** -Math.min(dec, 3);
}

/** A question whose answer is a fraction. Give the answer and the wrong answers as [pay, payda]. */
export function fracQ(o: Common & { ans: [number, number]; wrong?: [number, number][] }): Question {
  const a = simp(o.ans[0], o.ans[1]);
  const seen = new Set<string>([`${a.n}/${a.d}`]);
  const wrong: string[] = [];
  const add = (n: number, d: number) => {
    if (d === 0) return;
    const f = simp(n, d);
    const k = `${f.n}/${f.d}`;
    if (seen.has(k)) return;
    if (a.n >= 0 && f.n < 0) return;
    seen.add(k);
    wrong.push(`$${fr(f.n, f.d)}$`);
  };
  (o.wrong ?? []).forEach(([n, d]) => add(n, d));
  const near: [number, number][] = [
    [a.d, a.n || 1],
    [a.n + 1, a.d],
    [a.n - 1, a.d],
    [a.n, a.d + 1],
    [a.n + 1, a.d + 1],
    [a.n, a.d - 1 || a.d + 2],
    [a.n + 2, a.d],
    [a.n * 2, a.d + 1],
    [a.n + 3, a.d + 2],
  ];
  for (const [n, d] of near) {
    if (wrong.length >= 4) break;
    add(n, d);
  }
  return {
    text: o.text,
    viz: o.viz,
    right: `$${fr(a.n, a.d)}$`,
    wrong: wrong.slice(0, 4),
    num: frText(a.n, a.d),
    unit: o.unit,
    sol: o.sol,
    hint: o.hint,
  };
}

/** A question with text options. The right answer and 4 (at least 3) different wrong answers. */
export function mcq(o: Common & { right: Md; wrong: Md[]; num?: number | string }): Question {
  return { text: o.text, viz: o.viz, right: o.right, wrong: o.wrong, num: o.num, unit: o.unit, sol: o.sol, hint: o.hint };
}
