// Is a typed answer right?
import { isLowest, parseNum, same } from './num';

/** ok: right · wrong: another number · bad: not a number · reduce: the right value, but the fraction is not in lowest terms */
export type Verdict = 'ok' | 'wrong' | 'bad' | 'reduce';

export function judge(typed: string, answer: number | string, lowest = false): Verdict {
  const got = parseNum(typed);
  if (!got) return 'bad';
  const want = parseNum(answer);
  if (!want || !same(got, want)) return 'wrong';
  return lowest && !isLowest(typed) ? 'reduce' : 'ok';
}

/** how the answer is written for the learner: 2.5 → '2,5', -3 → '−3' */
export function showAnswer(answer: number | string): string {
  return String(answer).replace('.', ',').replace(/^-/, '−');
}
