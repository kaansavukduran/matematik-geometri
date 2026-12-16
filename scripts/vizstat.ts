// Counts, per stage, the lesson steps that have a board visual. Run: npx tsx scripts/vizstat.ts [--list]
import { readdirSync } from 'node:fs';
import { PLAN } from '../src/content/plan';
import type { Lesson } from '../src/content/types';

const list = process.argv.includes('--list');
for (const s of PLAN) {
  let all = 0;
  let withViz = 0;
  const bare: [string, number, number][] = [];
  for (const f of readdirSync(new URL(`../src/content/${s.id}/`, import.meta.url))) {
    const lessons = ((await import(`../src/content/${s.id}/${f}`)) as { default: Lesson[] }).default;
    for (const l of lessons) {
      const n = l.steps.filter((st) => 'viz' in st && st.viz).length;
      all += l.steps.length;
      withViz += n;
      bare.push([l.id, n, l.steps.length]);
    }
  }
  console.log(`${s.id}: ${withViz}/${all} adım görselli (%${Math.round((100 * withViz) / all)})`);
  if (list) for (const [id, n, t] of bare.sort((a, b) => a[1] / a[2] - b[1] / b[2]).slice(0, 12)) console.log(`   ${id} ${n}/${t}`);
}
