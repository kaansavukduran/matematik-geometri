// End-to-end acceptance flow against the production build.
// usage: npm run preview -- --host 127.0.0.1 --port 4173
//        node tests/e2e/flow.cjs [baseUrl]
const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { version } = require('../../package.json');

const base = process.argv[2] || process.env.BASE_URL || 'http://127.0.0.1:4173/';
const KEY = 'matematik-kadikoy:v1';
const LIVE_KEY = 'matematik-kadikoy:live-test:v1';

(async () => {
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : undefined);
  const passed = [];
  const a11y = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce', acceptDownloads: true });
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
    const savedTest = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), LIVE_KEY);
    const primary = () => page.locator('.p-actions .btn.primary, .p-actions .kp-go').first();
    const ok = (label) => { passed.push(label); console.log(`✓ ${label}`); };
    const axe = async (label) => {
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      for (const v of result.violations) a11y.push({ label, id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => n.target.join(' ')) });
    };

    await page.goto(base);
    await axe('Karşılama');
    await page.getByRole('button', { name: 'Başla', exact: true }).click();
    await page.getByRole('button', { name: 'Seviyemi ölç', exact: true }).click();
    await page.getByRole('button', { name: 'Bilmiyorum', exact: true }).waitFor();
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Bilmiyorum', exact: true }).click();
    await page.locator('.chip.ready').waitFor();
    await page.locator('.ob-nav .btn.primary').click();
    await page.waitForURL(/#\/ogren\/ilk-sayma/);
    await page.waitForFunction(() => /Adım/.test(document.querySelector('.prog-n')?.textContent ?? ''));
    await axe('Ders adımı');
    ok('Onboarding, seviye ölçümü ve ilk ders');

    for (let step = 1; step < 40; step++) {
      if (await page.locator('.done-box').count()) break;
      if (await page.locator('.p-body .quiz').count()) {
        for (let n = 0; n < 6 && await primary().isDisabled(); n++) await page.locator('.p-body .opt:not(:disabled)').first().click();
      } else if (await page.locator('.p-body .num-row').count()) {
        for (let n = 0; n < 8 && await page.locator('.p-body .num-row').count(); n++) await page.locator('.p-actions').getByText(/^(İpucu|Çözüm)$/).click();
      } else if (await page.locator('.p-body .tag-ornek').count()) {
        for (let n = 0; n < 12 && /göster|satır/.test(await primary().innerText()); n++) await primary().click();
      }
      await primary().click();
    }
    await page.getByText('Ders tamam', { exact: true }).waitFor();
    const completed = await state();
    assert.ok(completed.done['ilk-sayma'] && completed.review['ilk-sayma']);
    ok('Ders tamamlama ve tekrar kaydı');

    await page.goto(base + '#/pratik');
    await axe('Pratik seçimi');
    await page.goto(base + '#/pratik/ilk-sayma');
    await page.getByText('Soru 1/10', { exact: true }).waitFor();
    for (let k = 0; k < 10; k++) {
      if (await page.locator('.num-row').count()) {
        await page.locator('.num-in').fill('0');
        await page.getByRole('button', { name: 'Kontrol et', exact: true }).click();
      } else await page.locator('.p-body .opt').first().click();
      assert.equal(await primary().isDisabled(), false);
      await primary().click();
    }
    await page.getByText('Tur bitti', { exact: true }).waitFor();
    assert.equal((await state()).prac['ilk-sayma'].n, 10);
    ok('10 soruluk pratik turu');

    const dueState = await state();
    dueState.review['ilk-sayma'].due = new Date().toISOString().slice(0, 10);
    await page.evaluate(({ k, v }) => localStorage.setItem(k, JSON.stringify(v)), { k: KEY, v: dueState });
    await page.goto(base + '#/tekrar');
    await page.reload();
    await page.getByText('Soru 1/2', { exact: true }).waitFor();
    for (let k = 0; k < 2; k++) { await page.locator('.p-body .opt').first().click(); await primary().click(); }
    await page.getByText('Tekrar bitti', { exact: true }).waitFor();
    ok('Vadesi gelen tekrar oturumu');

    await page.goto(base + '#/test');
    await axe('Test seçimi');
    await page.locator('.ob-card').filter({ hasText: 'İlkokul testi' }).click();
    await page.getByRole('button', { name: 'Testi başlat', exact: true }).click();
    await page.getByText('Soru 1/10', { exact: true }).waitFor();
    await page.locator('.p-body .opt').first().click();
    await primary().click();
    await page.getByText('Soru 2/10', { exact: true }).waitFor();
    const beforeReload = await savedTest();
    assert.equal(beforeReload.picks.filter((x) => x !== null).length, 1);
    await page.reload();
    await page.getByText('Soru 2/10', { exact: true }).waitFor();
    const afterReload = await savedTest();
    assert.equal(afterReload.startedAt, beforeReload.startedAt);
    assert.equal(afterReload.seed, beforeReload.seed);
    assert.deepEqual(afterReload.picks, beforeReload.picks);
    assert.equal(await page.locator('.p-body .opt.picked').count(), 0);
    for (let k = 1; k < 10; k++) { await page.locator('.p-body .opt').first().click(); await primary().click(); }
    await page.getByRole('button', { name: 'Bitir ve sonucu gör', exact: true }).click();
    await page.locator('.score').getByText('net', { exact: false }).waitFor();
    assert.equal((await state()).tests.length, 1);
    assert.equal(await savedTest(), null);
    await page.getByRole('link', { name: 'Çözümleri incele', exact: true }).click();
    await page.locator('.sol:visible').first().waitFor();
    await page.goto(base + '#/test');
    await page.reload();
    await page.locator('.past').getByText('İlkokul testi', { exact: true }).waitFor();
    ok('Test, sayfa yenilemede kurtarma, sonuç ve çözümler');

    await page.getByRole('button', { name: 'Menü', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Ayarlar', exact: true }).click();
    await axe('Ayarlar');
    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Dosyaya indir', exact: true }).click();
    const dl = await dlPromise;
    const file = '/tmp/matematik-kadikoy-e2e.json';
    await dl.saveAs(file);
    const exported = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(exported.app, 'matematik-kadikoy');
    assert.ok(exported.done['ilk-sayma']);
    const input = page.locator('dialog input[type=file]');
    await input.setInputFiles({ name: 'gecersiz.json', mimeType: 'application/json', buffer: Buffer.from('{"bad":true}') });
    await page.getByText('Bu dosya bir Matematik Kadıköy kaydı değil.', { exact: true }).waitFor();
    await input.setInputFiles(file);
    await page.getByText('Kayıt yüklendi.', { exact: true }).waitFor();
    assert.ok((await state()).done['ilk-sayma']);
    fs.unlinkSync(file);
    ok('Ayarlar ve geçerli/geçersiz JSON aktarımı');

    await page.goto(base + '#/tarih');
    await page.locator('h1').first().waitFor();
    assert.ok((await page.locator('main').innerText()).length > 100);
    ok('Tarih bölümü');

    await page.goto(base + '#/dil/kartlar');
    await page.locator('.fc-card').waitFor();
    await axe('Matematiğin dili: kartlar');
    await page.locator('.fc-card').click();
    await page.locator('.fc-name').waitFor();
    await page.getByRole('button', { name: 'Biliyorum ✓', exact: true }).click();
    assert.equal(Object.keys((await state()).knownSym).length, 1);
    await page.getByRole('tab', { name: 'Sözlük', exact: true }).click();
    await page.locator('.dict-in').fill('boş küme');
    await page.locator('.dict-card').getByText('Boş küme', { exact: true }).waitFor();
    await axe('Matematiğin dili: sözlük');
    await page.getByRole('tab', { name: 'Cümle okuma', exact: true }).click();
    await page.locator('.st-tok').nth(2).click();
    await page.locator('.sd-read').waitFor();
    await axe('Matematiğin dili: cümle okuma');
    await page.getByRole('tab', { name: 'Formül kur', exact: true }).click();
    await page.locator('.fb-pool .fb-tile').first().click();
    await axe('Matematiğin dili: formül kur');
    await page.getByRole('tab', { name: '60 sn Av', exact: true }).click();
    await page.getByRole('button', { name: 'Başlat (60 sn)', exact: true }).click();
    await page.locator('.sp-opts .sp-opt').first().click();
    await axe('Matematiğin dili: 60 sn av');
    await page.getByRole('button', { name: 'Bitir', exact: true }).click();
    ok('Matematiğin dili: kartlar (SRS), sözlük, cümle okuma, formül kur ve 60 sn av');

    await page.goto(base + '#/lab/grafik');
    await page.locator('.lab-svg').waitFor();
    await axe('Keşfet: grafik');
    await page.getByRole('tab', { name: 'Geometri', exact: true }).click();
    await page.locator('.lab-svg').waitFor();
    await axe('Keşfet: geometri');
    await page.getByRole('tab', { name: 'Olasılık & π', exact: true }).click();
    await page.getByRole('button', { name: '+20 nokta', exact: true }).click();
    await axe('Keşfet: olasılık');
    await page.getByRole('tab', { name: 'Sayılar', exact: true }).click();
    await page.getByRole('button', { name: 'Adım ilerle', exact: true }).click();
    await axe('Keşfet: sayılar');
    ok('Keşfet laboratuvarı: grafik, geometri, olasılık ve sayılar');

    await page.goto(base + '#/ilerleme');
    await page.locator('.hm-grid').waitFor();
    await axe('İlerleme panosu');
    await page.goto(base + '#/defter');
    await page.locator('.nb-search').waitFor();
    await axe('Defterim');
    ok('İlerleme panosu (ısı haritası) ve Defterim');

    await page.locator('.search-btn').click();
    await page.locator('.search-dlg .search-in').fill('pisagor');
    await page.locator('.search-row').first().waitFor();
    await axe('Hızlı arama');
    await page.keyboard.press('Escape');
    ok('Hızlı arama (Ctrl+K)');

    const sw = await page.evaluate(() => fetch('./sw.js').then((r) => r.text()));
    assert.ok(sw.includes(`mk-${version}`));
    assert.ok(!sw.includes('__APP_VERSION__'));
    await page.goto(base + '#/ogren/ilk-sayma');
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await ctx.setOffline(true);
    await page.reload();
    await page.waitForFunction(() => /Adım|Bitti/.test(document.querySelector('.prog-n')?.textContent ?? ''));
    assert.ok((await page.locator('.p-head').innerText()).includes('Saymak ve rakamlar'));
    await ctx.setOffline(false);
    ok('Sürümlü service worker ve çevrimdışı ders');

    assert.deepEqual(errors, []);
    ok('Tarayıcı JavaScript hatası yok');
    if (a11y.length) {
      console.error('ERİŞİLEBİLİRLİK BULGULARI:', JSON.stringify(a11y, null, 2));
      process.exitCode = 1;
    } else ok('WCAG A/AA otomatik erişilebilirlik taraması');
    console.log(`\n${passed.length} kontrol grubu tamamlandı.`);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
