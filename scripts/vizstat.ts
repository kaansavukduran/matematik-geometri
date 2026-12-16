// Counts the lesson steps that have a board visual.
//   npx tsx scripts/vizstat.ts            one line per stage
//   npx tsx scripts/vizstat.ts ileri/04   every lesson of the files whose path contains the text
import { readdirSync } from 'node:fs';
import { PLAN } from '../src/content/plan';
import type { Lesson } from '../src/content/types';

const only = process.argv[2] ?? '';
for (const s of PLAN) {
  let all = 0;
  let withViz = 0;
  for (const f of readdirSync(new URL(`../src/content/${s.id}/`, import.meta.url)).sort()) {
    if (only && !`${s.id}/${f}`.includes(only)) continue;
    const lessons = ((await import(`../src/content/${s.id}/${f}`)) as { default: Lesson[] }).default;
    for (const l of lessons) {
      const viz = l.steps.filter((st) => 'viz' in st && st.viz);
      all += l.steps.length;
      withViz += viz.length;
      const dyn = viz.filter((st) => st.viz!.t === 'dyn');
      const play = dyn.filter((st) => st.viz!.t === 'dyn' && st.viz!.play).length;
      if (only) console.log(`  ${l.id}: ${viz.length}/${l.steps.length} görselli, ${dyn.length} sürgü, ${play} oynat`);
    }
  }
  if (all) console.log(`${s.id}: ${withViz}/${all} adım görselli (%${Math.round((100 * withViz) / all)})`);
}
