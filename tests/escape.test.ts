// A LaTeX command in a JS string needs two backslashes ('\\cdot', '\\;'). With one, JS drops the backslash
// and the learner sees "cdot" or ";". This test reads the content sources and finds such strings.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const B = String.fromCharCode(92);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, (c) => B + c);
// one backslash (not two) before ; , ! : or before a command name; \n \t \r \u \x \b \f \v are JS escapes
const bad = new RegExp(`(?<!${esc(B)})${esc(B)}([;,!:]|[ac-eg-mo-qsw-zA-Z][a-zA-Z]+)`);

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : p.endsWith('.ts') ? [p] : [];
  });
}

describe('içerik kaynağı: LaTeX kaçışları', () => {
  it('tek ters bölülü LaTeX komutu yok', () => {
    const found: string[] = [];
    for (const p of files('src/content')) {
      readFileSync(p, 'utf8')
        .split('\n')
        .forEach((line, i) => {
          if (/^\s*(\/\/|\/\*|\*)/.test(line) || line.includes('String.raw')) return;
          const m = bad.exec(line);
          if (m) found.push(`${p}:${i + 1}: ${m[0]}`);
        });
    }
    expect(found).toEqual([]);
  });
});
