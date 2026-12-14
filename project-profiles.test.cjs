const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const { loadEnv } = await import('vite');
  const env = loadEnv('production', __dirname, 'VITE_');
  const omega = env.VITE_WIDGET_PROFILE === 'omega';
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const url = pathToFileURL(path.join(__dirname, 'index.html')).href;
    for (const project of ['', '&project=omega', '&project=idel']) {
      const page = await browser.newPage();
      const requests = [];
      await page.route('**/api/**', route => {
        requests.push(route.request().url());
        return route.fulfill({ json: { items: [] } });
      });
      await page.goto(url + '?mode=unreal&panel=session&data=standalone' + project);
      await page.waitForFunction(() => window.IdelWidget != null);
      assert.equal(await page.title(), omega ? 'Альфа Омега' : 'Идель');
      assert.equal(await page.evaluate(() => window.IdelConfig.facadeYesConnector === false), omega);
      assert.ok(requests.length && requests.every(u => u.startsWith(env.VITE_API_BASE_URL.replace(/\/$/, '') + '/')), JSON.stringify(requests));
      await page.close();
    }
    console.log('PASS ENV profile and API', env.VITE_WIDGET_PROFILE);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
