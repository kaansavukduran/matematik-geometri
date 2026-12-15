// Type-checks single files with the project's compiler options (used while other files are still being written).
//   node scripts/tc.mjs src/content/tyt/01-mantik.ts
import { spawnSync } from 'node:child_process';

const files = process.argv.slice(2);
if (!files.length) {
  console.error('kullanım: node scripts/tc.mjs <dosya.ts> [...]');
  process.exit(2);
}
const args = ['tsc', '--ignoreConfig', '--noEmit', '--strict', '--noUnusedLocals', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--lib', 'es2022,dom,dom.iterable', '--skipLibCheck', '--types', 'vite/client,node', ...files];
const r = spawnSync('npx', args, { stdio: 'inherit' });
process.exit(r.status ?? 1);
