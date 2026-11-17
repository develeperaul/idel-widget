const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  try {
    for (const query of ['?mode=unreal&panel=fourNavigation&data=standalone', '?mode=unreal']) {
      const page = await browser.newPage({ viewport: { width: 1200, height: 700 } });
      await page.addInitScript(() => { window.IdelConfig = { realSession: false }; });
      await page.route('https://idel.yes-project.ru/api/**', async route => {
        const url = new URL(route.request().url());
        let body = { items: [] };
        if (url.pathname.endsWith('/presentation/chapters')) {
          body = { items: [{ chapter: 'AR', name: 'Архитектура', cameraCoordinates: 'AR' }] };
        } else if (url.pathname.endsWith('/presentation/objects')) {
          const otherItems = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, target: `object_${i}`, name: `Объект архитектуры ${i + 1}`, description: [], cameraCoordinates: null }));
          body = { items: [...otherItems, { id: 1766, target: 'terrace_1766', name: 'Крышные террасы', description: ['Описание'], cameraCoordinates: 'IDL_AR_TER' }], meta: { categories: [] } };
        }
        await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
      });
      await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href + query, { waitUntil: 'domcontentloaded', timeout: 60000 });
      if (query === '?mode=unreal') {
        await page.locator('#start').click();
        await page.locator('#guest').click();
        await page.locator('#presentation').waitFor({ state: 'visible' });
      }
      await page.waitForFunction(() => typeof window.IdelSelectScenePoint === 'function');
      const selected = await page.evaluate(() => window.IdelSelectScenePoint({ pointId: 'IDL_AR_TER' }));
      assert.equal(selected, true, query);
      assert.equal(await page.evaluate(() => window.IdelWidget.getState().view), 'AR', query);
      assert.equal(await page.locator('.project-target', { hasText: 'Крышные террасы' }).getAttribute('aria-pressed'), 'true', query);
      assert.ok(await page.locator('.project-targets').evaluate(row => row.scrollLeft > 0), `selected button must scroll into view: ${query}`);
      await page.close();
    }
    console.log('PASS scene point: standalone navigation and full page activate the matching INFO button');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
