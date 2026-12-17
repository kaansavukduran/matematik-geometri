// Stamps the service-worker cache with the package version after Vite copies public/.
import { readFileSync, writeFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string };
const file = new URL('../dist/sw.js', import.meta.url);
const source = readFileSync(file, 'utf8');
if (!source.includes('__APP_VERSION__')) throw new Error('dist/sw.js içinde sürüm yer tutucusu bulunamadı.');
writeFileSync(file, source.replaceAll('__APP_VERSION__', version));
console.log(`Service worker cache: mk-${version}`);
