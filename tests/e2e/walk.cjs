// Walks through every step of every lesson in a real browser.
// Layout overflow, rendering errors and overlapping option hit targets all fail the run.
// usage: node tests/e2e/walk.cjs [baseUrl] [width] [height] [filter]
//   baseUrl: default http://localhost:5173/   filter: a lesson-id prefix (default: all)
const { chromium } = require('playwright');
const { execSync } = require('node:child_process');

const base = process.argv[2] || 'http://localhost:5173/';
const W = Number(process.argv[3] || 360);
const H = Number(process.argv[4] || 640);
const filter = process.argv[5] || '';
const KEY = 'matematik-kadikoy:v1';

(async () => {
  const ids = JSON.parse(execSync('npx tsx scripts/ids.ts', { encoding: 'utf8' })).filter((id) => id.startsWith(filter));
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : undefined);
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: W < 900, isMobile: W < 900, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(`${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(base);
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ app: 'matematik-kadikoy', v: 1, onboarded: true, stage: 'ilkokul' })), KEY);

  const over = [];
  const kinds = { explain: 0, example: 0, quiz: 0, input: 0 };
  let steps = 0;
  const small = [];
  const measure = async (lesson, step, state) => {
    await page.waitForTimeout(25);
    const m = await page.evaluate(() => {
      const b = document.querySelector('.p-body');
      const stage = document.querySelector('.stage');
      const svg = document.querySelector('.board-body .viz-svg');
      const optionClash = [...document.querySelectorAll('.p-body .opt:not(:disabled)')].flatMap((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.bottom <= 0 || r.top >= innerHeight || r.width <= 0 || r.height <= 0) return [];
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return hit?.closest('.opt') === el ? [] : [i + 1];
      });
      return {
        over: b ? b.scrollHeight - b.clientHeight : 0,
        wide: document.documentElement.scrollWidth - innerWidth,
        stage: stage && getComputedStyle(stage).display !== 'none' ? Math.round(stage.getBoundingClientRect().height) : 0,
        svgH: svg ? Math.round(svg.getBoundingClientRect().height) : 0,
        err: !!document.querySelector('.viz-err, .tex-err'),
        optionClash,
        boardWide: (() => { const bb = document.querySelector('.board-body'); return bb && getComputedStyle(bb).display !== 'none' ? bb.scrollWidth - bb.clientWidth : 0; })(),
      };
    });
    if (m.stage > 0 && m.stage < 160) small.push(`${lesson}:${step}:${m.stage}`);
    if (m.over > 1 || m.wide > 0 || m.err || m.boardWide > 1 || m.optionClash.length) over.push({ lesson, step, state, ...m });
  };
  const primary = () => page.locator('.p-actions .btn.primary, .p-actions .kp-go').first();

  for (const id of ids) {
    process.stderr.write(id + ' ');
    let step = 0;
    try {
      await page.goto(`${base}#/ogren/${id}`);
      await page.reload();
      await page.waitForFunction(() => /Adım/.test(document.querySelector('.prog-n')?.textContent ?? ''), null, { timeout: 8000 });
      for (step = 1; step < 40; step++) {
        await page.waitForTimeout(15);
        if (await page.locator('.done-box').count()) {
          await measure(id, step, 'done');
          break;
        }
        steps++;
        await measure(id, step, 'first');
        if (await page.locator('.p-body .quiz').count()) {
          kinds.quiz++;
          for (let n = 0; n < 6 && (await primary().isDisabled()); n++) await page.locator('.p-body .opt:not(:disabled)').first().click();
          await measure(id, step, 'answered');
        } else if (await page.locator('.p-body .num-row').count()) {
          kinds.input++;
          for (let n = 0; n < 8 && (await page.locator('.p-body .num-row').count()); n++) {
            await page.locator('.p-actions').getByText(/^(İpucu|Çözüm)$/).click();
            await measure(id, step, `hint${n + 1}`);
          }
        } else if (await page.locator('.p-body .tag-ornek').count()) {
          kinds.example++;
          for (let n = 0; n < 12 && /göster|satır/.test(await primary().innerText()); n++) await primary().click();
          await measure(id, step, 'lines');
        } else kinds.explain++;
        await primary().click();
      }
    } catch (e) {
      const message = String(e?.message || e).split('\n')[0];
      over.push({ lesson: id, step, state: `HATA: ${message}`, over: 0, wide: 0, boardWide: 0, optionClash: [], err: true });
    }
  }
  await browser.close();
  const byLesson = {};
  for (const o of over) {
    const clash = o.optionClash?.length ? ` ŞIK[${o.optionClash.join(',')}]` : '';
    (byLesson[o.lesson] ??= []).push(`${o.step}:${o.state}${o.over > 1 ? `+${o.over}` : ''}${o.wide > 0 ? ' WIDE' : ''}${o.boardWide > 1 ? ` TAHTA+${o.boardWide}` : ''}${clash}${o.err ? ' ERR' : ''}`);
  }
  console.log(`${W}x${H}: ${ids.length} ders, ${steps} adım`, JSON.stringify(kinds));
  console.log(`sığmayan/bozuk durum: ${over.length}`);
  console.log(`küçük tahta (<160 px): ${small.length}${small.length ? ' · ' + small.slice(0, 12).join(' ') : ''}`);
  for (const [l, list] of Object.entries(byLesson)) console.log(' ', l, list.join(', '));
  if (errors.length) console.log('HATALAR:', [...new Set(errors)].slice(0, 10).join('\n'));
  process.exit(errors.length || over.length ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
