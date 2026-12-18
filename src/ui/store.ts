// Everything the app remembers, in localStorage. No account, no server.
import { ORDER, PLAN, where } from '../content/plan';
import type { StageId } from '../content/types';
import type { Level } from '../core/exam';
import { addDays, dayOf, type Card } from '../core/review';

export interface Prog {
  /** the step on the screen */
  i: number;
  /** the furthest step that is open */
  max: number;
}
export interface Done {
  at: number;
  /** steps that needed a second try or the solution */
  hard: number;
}
export interface Prac {
  n: number;
  ok: number;
  lv: Level;
  run: number;
}
export interface TestRec {
  at: number;
  name: string;
  n: number;
  d: number;
  y: number;
  b: number;
  net: number;
  secs: number;
  /** topics with a wrong or an empty answer: title, right answers, questions */
  weak: { t: string; d: number; n: number }[];
}
export interface State {
  v: 1;
  onboarded: boolean;
  stage: StageId;
  /** the lesson that "Öğren" opens */
  cur: string | null;
  prog: Record<string, Prog>;
  done: Record<string, Done>;
  review: Record<string, Card>;
  prac: Record<string, Prac>;
  tests: TestRec[];
  /** history cards that were read, and the last one */
  seen: Record<string, 1>;
  hist: string | null;
  /** math language flashcards marked as known */
  knownSym: Record<string, 1>;
  /** spaced repetition cards for math language flashcards */
  symCards: Record<string, Card>;
  /** personal best scores for timed games */
  best: Record<string, number>;
  /** days with at least one finished step */
  days: string[];
  keypad: 'auto' | 'on' | 'off';
  theme: 'dark' | 'light';
  fontSize: 'normal' | 'large';
  sound: boolean;
}

const KEY = 'matematik-kadikoy:v1';

const fresh = (): State => ({
  v: 1,
  onboarded: false,
  stage: 'ilkokul',
  cur: null,
  prog: {},
  done: {},
  review: {},
  prac: {},
  tests: [],
  seen: {},
  hist: null,
  knownSym: {},
  symCards: {},
  best: {},
  days: [],
  keypad: 'auto',
  theme: 'dark',
  fontSize: 'normal',
  sound: false,
});

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const int = (x: unknown, lo: number, hi: number, d: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(hi, Math.max(lo, Math.round(x))) : d);
const isDay = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);

/** Builds a clean state from any value: unknown keys and wrong types are dropped. */
export function sanitize(raw: unknown): State {
  const s = fresh();
  if (!isObj(raw)) return s;
  s.onboarded = raw.onboarded === true;
  if (PLAN.some((p) => p.id === raw.stage)) s.stage = raw.stage as StageId;
  if (typeof raw.cur === 'string' && where(raw.cur)) s.cur = raw.cur;
  const known = new Set(ORDER);
  if (isObj(raw.prog)) for (const [id, p] of Object.entries(raw.prog)) if (known.has(id) && isObj(p)) s.prog[id] = { i: int(p.i, 0, 99, 0), max: int(p.max, 0, 99, 0) };
  if (isObj(raw.done)) for (const [id, d] of Object.entries(raw.done)) if (known.has(id) && isObj(d)) s.done[id] = { at: int(d.at, 0, 9e15, 0), hard: int(d.hard, 0, 99, 0) };
  if (isObj(raw.review)) for (const [id, c] of Object.entries(raw.review)) if (known.has(id) && isObj(c) && isDay(c.due)) s.review[id] = { box: int(c.box, 1, 5, 1), due: c.due };
  if (isObj(raw.prac)) for (const [id, p] of Object.entries(raw.prac)) if (known.has(id) && isObj(p)) s.prac[id] = { n: int(p.n, 0, 1e6, 0), ok: int(p.ok, 0, 1e6, 0), lv: int(p.lv, 1, 3, 1) as Level, run: int(p.run, -9, 9, 0) };
  if (Array.isArray(raw.tests))
    s.tests = raw.tests
      .filter(isObj)
      .slice(-30)
      .map((t) => ({
        at: int(t.at, 0, 9e15, 0),
        name: String(t.name ?? '').slice(0, 60),
        n: int(t.n, 0, 500, 0),
        d: int(t.d, 0, 500, 0),
        y: int(t.y, 0, 500, 0),
        b: int(t.b, 0, 500, 0),
        net: typeof t.net === 'number' && Number.isFinite(t.net) ? t.net : 0,
        secs: int(t.secs, 0, 1e6, 0),
        weak: Array.isArray(t.weak) ? t.weak.filter(isObj).slice(0, 8).map((w) => ({ t: String(w.t ?? '').slice(0, 80), d: int(w.d, 0, 500, 0), n: int(w.n, 0, 500, 0) })) : [],
      }));
  if (isObj(raw.seen)) for (const id of Object.keys(raw.seen)) if (/^[\w-]{1,60}$/.test(id)) s.seen[id] = 1;
  if (typeof raw.hist === 'string' && /^[\w-]{1,60}$/.test(raw.hist)) s.hist = raw.hist;
  if (isObj(raw.knownSym)) for (const id of Object.keys(raw.knownSym)) if (/^[\w-]{1,40}$/.test(id)) s.knownSym[id] = 1;
  if (isObj(raw.symCards)) for (const [id, c] of Object.entries(raw.symCards)) if (/^[\w-]{1,40}$/.test(id) && isObj(c) && isDay(c.due)) s.symCards[id] = { box: int(c.box, 1, 5, 1), due: c.due };
  if (isObj(raw.best)) for (const [k, v] of Object.entries(raw.best)) if (/^[\w-]{1,30}$/.test(k)) s.best[k] = int(v, 0, 99999, 0);
  if (Array.isArray(raw.days)) s.days = raw.days.filter(isDay).slice(-400);
  if (raw.keypad === 'on' || raw.keypad === 'off') s.keypad = raw.keypad;
  if (raw.theme === 'light') s.theme = 'light';
  if (raw.fontSize === 'large') s.fontSize = 'large';
  if (raw.sound === true) s.sound = true;
  return s;
}

function read(): State {
  try {
    const t = localStorage.getItem(KEY);
    return t ? sanitize(JSON.parse(t)) : fresh();
  } catch {
    return fresh();
  }
}

export let S: State = read();

/** false: the browser did not let us write (private mode, full storage) */
export function save(): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
    return true;
  } catch {
    return false;
  }
}

export function applyPrefs() {
  if (typeof document === 'undefined') return;
  const el = document.documentElement;
  el.classList.toggle('light', S.theme === 'light');
  el.classList.toggle('fs-large', S.fontSize === 'large');
}

export function resetAll() {
  S = fresh();
  applyPrefs();
  save();
}

export const exportText = (): string => JSON.stringify({ app: 'matematik-kadikoy', ...S }, null, 1);

export function importText(t: string): boolean {
  try {
    const raw: unknown = JSON.parse(t);
    if (!isObj(raw) || raw.app !== 'matematik-kadikoy') return false;
    S = sanitize(raw);
    S.onboarded = true;
    applyPrefs();
    return save();
  } catch {
    return false;
  }
}

export const today = (): string => dayOf(new Date());

/** notes that the learner worked today */
export function touchDay() {
  const t = today();
  if (S.days[S.days.length - 1] !== t) S.days.push(t);
}

/** days in a row with work, ending today or yesterday */
export function streak(): number {
  const set = new Set(S.days);
  let day = today();
  if (!set.has(day)) day = addDays(day, -1);
  let n = 0;
  while (set.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

export const isDone = (id: string): boolean => id in S.done;
