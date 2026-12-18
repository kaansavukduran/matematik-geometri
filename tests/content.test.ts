// Checks every lesson file against the content rules (src/content/check.ts) and against the map (plan.ts).
//   npx vitest run tests/content.test.ts                    → all files
//   ONLY=ilkokul/01 npx vitest run tests/content.test.ts    → the files whose path contains the text
//   SAMPLES=1 ONLY=... npx vitest run tests/content.test.ts → also prints 3 questions of each generator
import { describe, expect, it } from 'vitest';
import { checkLesson } from '../src/content/check';
import { PLAN } from '../src/content/plan';
import type { Lesson } from '../src/content/types';
import { plain } from '../src/core/md';
import { rng } from '../src/core/rng';

const files = import.meta.glob<{ default: Lesson[] }>('../src/content/{ilkokul,ortaokul,dil,tyt,ayt,geometri,ileri,universite}/*.ts');
const only = process.env.ONLY ?? '';
const samples = !!process.env.SAMPLES;
/** STRICT=1: a module of the map without a file is an error (used before a release) */
const strict = !!process.env.STRICT;

describe('ders dosyaları', () => {
  for (const stage of PLAN)
    for (const mod of stage.modules) {
      const path = `../src/content/${stage.id}/${mod.file}.ts`;
      const name = `${stage.id}/${mod.file}`;
      if (only && !name.includes(only)) continue;
      const load = files[path];
      if (!load) {
        (strict ? it : it.skip)(`${name}: dosya var`, () => expect(load, `${path} yok`).toBeTruthy());
        continue;
      }
      it(`${name}: kurallara uygun`, async () => {
        const lessons = (await load()).default;
        const planned = mod.lessons.map((l) => l.id);
        const got = lessons.map((l) => l.id);
        expect(got, 'dersler ve sıraları plan.ts ile aynı olmalı').toEqual(planned);
        const problems = lessons.flatMap((l) => checkLesson(l, stage.options - 1));
        if (samples)
          for (const l of lessons)
            l.gens.forEach((g, gi) => {
              for (let n = 0; n < 3; n++) {
                const q = g(rng(31 + n * 101 + gi), (n + 1) as 1 | 2 | 3);
                console.log(`[${l.id} üreteç ${gi + 1} sv${n + 1}] ${plain(q.text)}\n   doğru: ${plain(q.right)} | yanlış: ${q.wrong.map((x) => plain(x)).join(' ; ')}\n   çözüm: ${q.sol.map((x) => plain(x)).join(' → ')}`);
              }
            });
        expect(problems.map((p) => `${p.lesson} · ${p.where}: ${p.msg}`)).toEqual([]);
      }, 60_000);
    }
});

describe('plan', () => {
  it('ders kimlikleri tekil', () => {
    const ids = PLAN.flatMap((s) => s.modules.flatMap((m) => m.lessons.map((l) => l.id)));
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('plan dışı dosya yok', () => {
    const known = new Set(PLAN.flatMap((s) => s.modules.map((m) => `../src/content/${s.id}/${m.file}.ts`)));
    expect(Object.keys(files).filter((f) => !known.has(f))).toEqual([]);
  });
});
