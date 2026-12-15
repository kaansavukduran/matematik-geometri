import type { Rng } from '../content/types';

/** a small seeded generator (mulberry32): the same seed gives the same questions */
export function rng(seed: number): Rng {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo: number, hi: number) => {
    if (hi < lo) [lo, hi] = [hi, lo];
    return lo + Math.floor(next() * (hi - lo + 1));
  };
  return {
    int,
    nz(lo, hi) {
      for (let i = 0; i < 50; i++) {
        const v = int(lo, hi);
        if (v !== 0) return v;
      }
      return hi !== 0 ? hi : lo || 1;
    },
    pick<T>(list: readonly T[]): T {
      return list[int(0, list.length - 1)];
    },
    shuffle<T>(list: readonly T[]): T[] {
      const out = [...list];
      for (let i = out.length - 1; i > 0; i--) {
        const j = int(0, i);
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    bool(p = 0.5) {
      return next() < p;
    },
  };
}

/** a seed from a text (a lesson id, a date) */
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
}
