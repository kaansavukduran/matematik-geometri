// Writes PLAN.md: every stage and unit, and whether its file exists.
import { existsSync, writeFileSync } from 'node:fs';
import { PLAN } from '../src/content/plan';

const lines: string[] = ['# Plan ve durum', '', 'Bu dosya `npx tsx scripts/status.ts` ile üretilir. ✓ hazır · ○ yazılacak', ''];
let ready = 0;
let total = 0;
for (const s of PLAN) {
  const n = s.modules.reduce((a, m) => a + m.lessons.length, 0);
  const r = s.modules.filter((m) => existsSync(new URL(`../src/content/${s.id}/${m.file}.ts`, import.meta.url))).reduce((a, m) => a + m.lessons.length, 0);
  ready += r;
  total += n;
  lines.push(`## ${s.title} (${r}/${n} ders)`, '');
  for (const m of s.modules) {
    const ok = existsSync(new URL(`../src/content/${s.id}/${m.file}.ts`, import.meta.url));
    lines.push(`- ${ok ? '✓' : '○'} **${m.title}**: ${m.lessons.map((l) => l.title).join(' · ')}`);
  }
  lines.push('');
}
lines.splice(3, 0, `**Toplam: ${ready}/${total} ders hazır.**`, '');
writeFileSync(new URL('../PLAN.md', import.meta.url), lines.join('\n'));
console.log(`${ready}/${total}`);
