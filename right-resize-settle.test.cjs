const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 227, height: 800 } });
    await page.addInitScript(() => { window.resizes = []; window.addEventListener('idel-command', e => { if (e.detail.method === 'ui.panel.resize') resizes.push(e.detail.params); }); });
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href + '?mode=unreal&data=standalone&panel=fourRight');
    await page.waitForFunction(() => window.IdelPanel && window.IdelWidget);
    await page.evaluate(() => IdelWidget.setState({ materials: { favorites: [], screenshots: [] } }));
    await page.waitForTimeout(300);
    await page.evaluate(() => { resizes.length = 0; });
    const item = id => ({ id, type: 'apartment', area: 40, price: 200, apartment: { rooms: 2 } });
    await page.evaluate(item => IdelWidget.setState({ materials: { favorites: [item], screenshots: [] } }), item(1));
    await page.waitForTimeout(40);
    await page.evaluate(items => IdelWidget.setState({ materials: { favorites: items, screenshots: [] } }), [item(1), item(2)]);
    await page.waitForTimeout(300);
    const actual = await page.evaluate(() => ({ resizes, measured: IdelPanel.getSize() }));
    assert.equal(actual.resizes.length, 1, 'nearby right-panel changes must be combined');
    assert.deepEqual(actual.resizes[0], actual.measured, 'published size must be latest measured size');
    assert.equal(await page.locator('[data-notice=favorite]').count(), 2);
    await page.locator('[data-notice=favorite] button').first().click();
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => resizes.length), 2, 'separate dismissal must publish its own size');
    await page.locator('[data-notice=favorite] button').click();
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => resizes.at(-1).visible), false, 'last dismissal must publish hidden state');
    console.log('PASS: right panel publishes settled size for consecutive additions and subsequent dismissals');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
