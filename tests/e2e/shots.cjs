// Saves one picture of every step of a lesson on a phone screen, and one sheet with all of them.
// usage: node tests/e2e/shots.cjs <lessonId> [outDir] [baseUrl]
//   The sheet (<outDir>/<lessonId>.png) shows the steps in reading order, 5 in a row; the step number is in the lesson header.
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const id = process.argv[2];
const out = process.argv[3] || '/tmp/shots';
const base = process.argv[4] || 'http://127.0.0.1:5173/';
if (!id) {
  console.error('usage: node tests/e2e/shots.cjs <lessonId> [outDir] [baseUrl]');
  process.exit(2);
}

(async () => {
  const dir = path.join(out, id);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(base);
  await page.evaluate(() => localStorage.setItem('matematik-kadikoy:v1', JSON.stringify({ app: 'matematik-kadikoy', v: 1, onboarded: true, stage: 'ilkokul' })));
  await page.goto(`${base}#/ogren/${id}`);
  await page.reload();
  await page.waitForFunction(() => /Adım/.test(document.querySelector('.prog-n')?.textContent ?? ''), null, { timeout: 10000 });
  const primary = () => page.locator('.p-actions .btn.primary, .p-actions .kp-go').first();
  const files = [];
  for (let step = 1; step < 40; step++) {
    await page.waitForTimeout(120);
    if (await page.locator('.done-box').count()) break;
    const f = path.join(dir, `${String(step).padStart(2, '0')}.png`);
    await page.screenshot({ path: f });
    files.push(f);
    if (await page.locator('.p-body .quiz').count()) {
      for (let n = 0; n < 6 && (await primary().isDisabled()); n++) await page.locator('.p-body .opt:not(:disabled)').first().click();
    } else if (await page.locator('.p-body .num-row').count()) {
      for (let n = 0; n < 8 && (await page.locator('.p-body .num-row').count()); n++) await page.locator('.p-actions').getByText(/^(İpucu|Çözüm)$/).click();
    } else if (await page.locator('.p-body .tag-ornek').count()) {
      for (let n = 0; n < 12 && /göster|satır/.test(await primary().innerText()); n++) await primary().click();
    }
    await primary().click();
  }
  await browser.close();
  const sheet = path.join(out, `${id}.png`);
  const py = `
import sys
from PIL import Image
files = sys.argv[2:]
ims = [Image.open(f).convert('RGB').resize((270, 480)) for f in files]
cols = 5
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * 276 - 6, rows * 486 - 6), '#000')
for i, im in enumerate(ims):
    sheet.paste(im, ((i % cols) * 276, (i // cols) * 486))
sheet.save(sys.argv[1])
`;
  execFileSync('python3', ['-c', py, sheet, ...files]);
  console.log(`${files.length} adım: ${sheet}`);
})();
