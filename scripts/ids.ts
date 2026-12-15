// Prints the lesson ids that have a file, as JSON (the browser tests read this).
import { existsSync } from 'node:fs';
import { PLAN } from '../src/content/plan';

const ids = PLAN.flatMap((s) => s.modules.filter((m) => existsSync(new URL(`../src/content/${s.id}/${m.file}.ts`, import.meta.url))).flatMap((m) => m.lessons.map((l) => l.id)));
console.log(JSON.stringify(ids));
