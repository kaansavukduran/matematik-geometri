// Loads lesson files when they are needed: the app starts with the map (plan.ts) only.
import { PLAN, where } from './plan';
import type { Lesson, StageId } from './types';

const files = import.meta.glob<{ default: Lesson[] }>(['./ilkokul/*.ts', './ortaokul/*.ts', './dil/*.ts', './tyt/*.ts', './ayt/*.ts', './geometri/*.ts', './ileri/*.ts', './universite/*.ts']);

const key = (stage: StageId, file: string) => `./${stage}/${file}.ts`;
const cache = new Map<string, Promise<Lesson[]>>();

/** is the file of this module in the build? */
export const hasModule = (stage: StageId, file: string): boolean => key(stage, file) in files;

export function loadModule(stage: StageId, file: string): Promise<Lesson[]> {
  const k = key(stage, file);
  let p = cache.get(k);
  if (!p) {
    const load = files[k];
    p = load ? load().then((m) => m.default) : Promise.resolve([]);
    cache.set(k, p);
  }
  return p;
}

export async function loadLesson(id: string): Promise<Lesson | null> {
  const w = where(id);
  if (!w) return null;
  const lessons = await loadModule(w.stage.id, w.module.file);
  return lessons.find((l) => l.id === id) ?? null;
}

/** every lesson of the given modules (for a test or a mixed practice) */
export async function loadLessons(ids: string[]): Promise<Lesson[]> {
  const out = await Promise.all(ids.map((id) => loadLesson(id)));
  return out.filter((l): l is Lesson => !!l);
}

/** the lesson ids that have a file in this build, in learning order */
export function availableIds(): string[] {
  return PLAN.flatMap((s) => s.modules.filter((m) => hasModule(s.id, m.file)).flatMap((m) => m.lessons.map((l) => l.id)));
}

export const isAvailable = (id: string): boolean => {
  const w = where(id);
  return !!w && hasModule(w.stage.id, w.module.file);
};
