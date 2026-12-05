const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 227, height: 800 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href + '?mode=unreal&data=standalone&panel=fourRight');
    await page.waitForFunction(() => window.IdelWidget && window.IdelPanel?.getSize());
    const picture = pathToFileURL(path.join(__dirname, 'assets/background.png')).href;
    const old = { id: 1, type: 'apartment', area: 31, price: 100, apartment: { rooms: 1 } };
    const added = { id: 2, type: 'apartment', area: 40, price: 200, apartment: { rooms: 2 } };
    const previousShot = { id: 'old-shot', url: picture };
    const shot = { id: 'new-shot', url: picture };
    const set = materials => page.evaluate(materials => IdelWidget.setState({ materials }), materials);
    await set({ status: 'loading', favorites: [], screenshots: [] });
    await set({ status: 'ready', favorites: [old], screenshots: [previousShot] });
    assert.equal(await page.locator('[data-notice]').count(), 0, 'Initial materials must be silent');
    await set({ status: 'ready', favorites: [old, added], screenshots: [previousShot] });
    await set({ status: 'ready', favorites: [old, added], screenshots: [shot, previousShot] });
    await page.waitForFunction(() => document.querySelectorAll('[data-notice]').length === 2, null, {timeout: 3000});
    assert.deepEqual(await page.locator('[data-notice]').evaluateAll(nodes => nodes.map(n => n.dataset.notice)), ['favorite', 'screenshot']);
    await page.locator('[data-notice=favorite] button').click();
    assert.equal(await page.locator('[data-notice]').count(), 1);
    assert.equal(await page.evaluate(() => IdelApartments.getMaterials().favorites.length), 2, 'Dismiss keeps saved material');
    await page.waitForFunction(() => document.querySelectorAll('[data-notice]').length === 0, null, { timeout: 8000 });
    assert.equal(await page.evaluate(() => IdelApartments.getMaterials().screenshots.length), 2, 'Timeout keeps saved screenshots');
    await page.evaluate(() => IdelWidget.handleMessage({ method: 'session.ended', params: {} }));
    await set({ status: 'ready', favorites: [old], screenshots: [previousShot] });
    assert.equal(await page.locator('[data-notice]').count(), 0, 'First snapshot in the next session must be silent');
    await set({ status: 'ready', favorites: [old, added], screenshots: [previousShot] });
    await page.waitForFunction(() => document.querySelectorAll('[data-notice]').length === 1);
    assert.deepEqual(errors, []);
    console.log('PASS: right panel initial loading, new notices, manual and 6-second dismissal, saved materials and next session');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
