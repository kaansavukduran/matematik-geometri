// Turns generated questions into items with a fixed option list, and scores a test.
import type { Gen, Lesson, Md, Question, Rng } from '../content/types';
import { plain } from './md';
import { parseNum } from './num';

export type Level = 1 | 2 | 3;

export interface Item {
  lesson: string;
  lv: Level;
  q: Question;
  options: Md[];
  /** index of the right option */
  right: number;
}

/** '12 cm' → { v: 12, unit: 'cm' }; null when the option is not a plain number */
function numeric(option: Md): { v: number; unit: string } | null {
  const m = /^([-−]?\d+(?:[.,]\d+)?(?:\/\d+)?)\s*(.*)$/.exec(plain(option));
  if (!m) return null;
  const f = parseNum(m[1]);
  return f ? { v: f.n / f.d, unit: m[2] } : null;
}

/** The right option and `count - 1` wrong ones. Number options are sorted (as in the real exams), other options are mixed. */
export function buildOptions(q: Question, count: number, r: Rng): { options: Md[]; right: number } {
  const seen = new Set([plain(q.right)]);
  const wrong: Md[] = [];
  for (const w of q.wrong) {
    const key = plain(w);
    if (seen.has(key)) continue;
    seen.add(key);
    wrong.push(w);
  }
  const all = [q.right, ...r.shuffle(wrong).slice(0, Math.max(1, count - 1))];
  const nums = all.map(numeric);
  const sortable = nums.every((n) => n !== null && n.unit === nums[0]!.unit);
  const order = sortable ? all.map((_o, i) => i).sort((a, b) => nums[a]!.v - nums[b]!.v) : r.shuffle(all.map((_o, i) => i));
  return { options: order.map((i) => all[i]), right: order.indexOf(0) };
}

/** one item from one generator; a generator that fails is tried again with new numbers */
export function makeItem(lesson: string, gen: Gen, r: Rng, lv: Level, count: number): Item | null {
  for (let i = 0; i < 6; i++) {
    try {
      const q = gen(r, lv);
      if (!q || !q.text || !q.right || !Array.isArray(q.wrong) || !q.wrong.length) continue;
      return { lesson, lv, q, ...buildOptions(q, count, r) };
    } catch {
      // try again
    }
  }
  return null;
}

/** how hard the questions of a test are: 1 in 4 easy, 2 in 4 medium, 1 in 4 hard */
export const mixLevel = (r: Rng): Level => r.pick<Level>([1, 2, 2, 3]);

/** `n` items, spread over the lessons as evenly as possible */
export function pickItems(lessons: Lesson[], n: number, r: Rng, count: (lessonId: string) => number, level: (r: Rng) => Level = mixLevel): Item[] {
  const pool = lessons.filter((l) => l.gens.length);
  if (!pool.length) return [];
  const out: Item[] = [];
  const texts = new Set<string>();
  let order: Lesson[] = [];
  for (let guard = 0; out.length < n && guard < n * 8; guard++) {
    if (!order.length) order = r.shuffle(pool);
    const l = order.pop()!;
    const item = makeItem(l.id, r.pick(l.gens), r, level(r), count(l.id));
    if (!item) continue;
    const key = plain(item.q.text) + '|' + plain(item.q.right);
    if (texts.has(key)) continue;
    texts.add(key);
    out.push(item);
  }
  return out;
}

/** net = doğru − yanlış ÷ 4 (YKS). `per` = 0: wrong answers take nothing away. */
export function net(right: number, wrong: number, per = 4): number {
  return per > 0 ? right - wrong / per : right;
}

/** the next practice level: three right in a row → harder, two wrong in a row → easier.
 *  `run` counts answers in a row: positive for right, negative for wrong. */
export function nextLevel(lv: Level, run: number, ok: boolean): { lv: Level; run: number } {
  const now = ok ? (run > 0 ? run + 1 : 1) : run < 0 ? run - 1 : -1;
  if (now >= 3 && lv < 3) return { lv: (lv + 1) as Level, run: 0 };
  if (now <= -2 && lv > 1) return { lv: (lv - 1) as Level, run: 0 };
  return { lv, run: now };
}
