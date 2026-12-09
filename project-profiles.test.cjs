const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    const url = pathToFileURL(path.join(__dirname, 'index.html')).href;
    await page.goto(url + '?mode=unreal&panel=session&data=standalone');
    assert.equal(await page.title(), 'Идель');
    assert.notEqual(await page.evaluate(() => window.IdelConfig.facadeYesConnector), false);
    assert.notEqual(await page.evaluate(() => window.IdelConfig.apiBaseUrl), 'https://aa.yes-project.ru/api');
    await page.goto(url + '?project=omega&mode=unreal&panel=session&data=standalone');
    assert.equal(await page.title(), 'Альфа Омега');
    assert.deepEqual(await page.evaluate(() => ({ api: window.IdelConfig.apiBaseUrl, complex: window.IdelConfig.complexSelectionEnabled, scope: window.IdelConfig.scopeRequestsByComplex, facade: window.IdelConfig.facadeYesConnector })), { api: 'https://aa.yes-project.ru/api', complex: true, scope: false, facade: false });
    console.log('PASS project profiles: Idel and Omega runtime configuration');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
