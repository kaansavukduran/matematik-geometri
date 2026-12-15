// Spaced review (Leitner boxes): a finished lesson comes back after 1, 3, 7, 16 and 35 days.

export interface Card {
  /** 1 … 5 */
  box: number;
  /** the day of the next review: 'YYYY-MM-DD' (local time) */
  due: string;
}

export const INTERVALS = [1, 3, 7, 16, 35];

export function dayOf(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return dayOf(new Date(y, m - 1, d + n));
}

/** a lesson that is finished for the first time goes to box 1; a card that exists does not change */
export function enroll(card: Card | undefined, today: string): Card {
  return card ?? { box: 1, due: addDays(today, INTERVALS[0]) };
}

/** pass: one box up, the wait gets longer. fail: back to box 1. */
export function grade(card: Card, pass: boolean, today: string): Card {
  const box = pass ? Math.min(card.box + 1, INTERVALS.length) : 1;
  return { box, due: addDays(today, INTERVALS[box - 1]) };
}

/** lessons whose review day has come, the oldest first */
export function dueIds(review: Record<string, Card>, today: string): string[] {
  return Object.keys(review)
    .filter((id) => review[id].due <= today)
    .sort((a, b) => (review[a].due < review[b].due ? -1 : review[a].due > review[b].due ? 1 : 0));
}
