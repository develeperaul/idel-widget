const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    await page.route('https://idel.yes-project.ru/api/**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ favorites: [], screenshots: [] }) }));
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href + '?mode=unreal&panel=fourFullscreen&data=standalone');
    await page.waitForFunction(() => window.IdelApartments?.beginCapture);
    assert.equal(await page.evaluate(() => IdelApartments.beginCapture({ captureId: 'guest-1' })), false, 'guest cannot begin a capture');
    assert.equal(await page.evaluate(() => IdelApartments.getMaterials().screenshots.length), 0);
    await page.evaluate(() => IdelApartments.setSessionToken('a'.repeat(64), { profile: true }));
    assert.equal(await page.evaluate(() => IdelApartments.beginCapture({ captureId: 'client-1' })), true, 'authenticated client can begin a capture');
    await page.evaluate(() => IdelApartments.resetMaterials());
    assert.equal(await page.evaluate(() => IdelApartments.beginCapture({ captureId: 'after-end' })), false, 'ended session cannot begin a capture');
    console.log('PASS: capture requires authenticated client session');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
