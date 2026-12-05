const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const url = pathToFileURL(path.join(__dirname, 'index.html')).href;
    for (const [panel, selector] of [['fourLeft', '.environment'], ['fourRight', '.material-notice']]) {
      const page = await browser.newPage({ viewport: { width: 400, height: 800 } });
      await page.goto(`${url}?mode=unreal&data=standalone&panel=${panel}`);
      await page.waitForFunction(() => window.IdelPanel && window.IdelWidget);
      await page.evaluate(() => IdelPanel.setViewport({ width: 1493, height: 840, dpiScale: 1 }));
      if (panel === 'fourRight') {
        await page.evaluate(() => {
          IdelWidget.setState({ materials: { favorites: [], screenshots: [] } });
          IdelWidget.setState({ materials: { favorites: [{ id: 2, type: 'apartment', area: 40, price: 200, apartment: { rooms: 2 } }], screenshots: [] } });
        });
      }
      await page.locator(selector).first().waitFor();
      const measure = () => page.locator(selector).first().evaluate(el => {
        const text = el.querySelector('p,button') || el;
        const r = el.getBoundingClientRect();
        return { width: r.width, height: r.height, font: getComputedStyle(text).fontSize, scale: IdelLayout.getState().scale };
      });
      const before = await measure();
      const rootBefore = await page.locator('#presentation').evaluate(el => {
        const rect = el.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      });
      await page.setViewportSize({ width: 400, height: 300 });
      const after = await measure();
      assert.deepEqual(after, before, `${panel} content changed when browser height changed`);
      const rootAfter = await page.locator('#presentation').evaluate(el => {
        const rect = el.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      });
      assert.deepEqual(rootAfter, rootBefore, `${panel} root stretched with browser height`);
      await page.close();
    }
    console.log('PASS: left and right DOM size and scale remain stable as browser height changes');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
