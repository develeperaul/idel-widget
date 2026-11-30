const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.route('**/api/**', route => route.fulfill({ json: { items: [], meta: { total: 0 } } }));
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href + '?mode=unreal&panel=fourFullscreen');
    await page.waitForFunction(() => !!window.IdelWidget?.setConnectivity);
    const stateBefore = await page.evaluate(() => window.IdelWidget.getState().screen);
    assert.equal(await page.evaluate(() => window.IdelWidget.setConnectivity({ available: false })), true);
    await page.getByRole('heading', { name: 'Нет подключения к серверу' }).waitFor();
    assert.equal(await page.evaluate(() => window.IdelWidget.getState().screen), stateBefore);
    assert.equal(await page.evaluate(() => window.IdelWidget.setConnectivity({ available: 'true' })), false);
    assert.equal(await page.locator('.offline-dialog').count(), 1);
    await page.evaluate(() => { window.dismissCount = 0; window.ue = { idelconnectivity: { dismiss: () => { window.dismissCount++; window.IdelWidget.setConnectivity({ available: true }); } } }; });
    await page.getByRole('button', { name: 'Продолжить' }).click();
    assert.equal(await page.evaluate(() => window.dismissCount), 1);
    await page.locator('.offline-dialog').waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(() => window.IdelWidget.getState().screen), stateBefore);
    await page.evaluate(() => { window.IdelWidget.setConnectivity({ available: false }); window.IdelWidget.setConnectivity({ available: true }); });
    assert.equal(await page.locator('.offline-dialog').count(), 0);
    await page.evaluate(() => { delete window.ue; window.events = []; window.addEventListener('idel-command', event => window.events.push(event.detail.method)); window.IdelWidget.setConnectivity({ available: false }); });
    await page.getByRole('button', { name: 'Закрыть' }).click();
    assert.deepEqual(await page.evaluate(() => window.events), ['ui.connectivity.dismiss']);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
