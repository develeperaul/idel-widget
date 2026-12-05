const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const scenario of ['multiple', 'single', 'empty', 'error']) {
      const page = await browser.newPage();
      await page.addInitScript(() => { window.IdelConfig = { complexSelectionEnabled: true }; window.messages = []; addEventListener('idel-command', e => window.messages.push(e.detail)); });
      let failed = scenario === 'error';
      await page.route('**/api/**', route => {
        const url = new URL(route.request().url());
        if (url.pathname === '/api/complexes') {
          if (failed) return route.fulfill({ status: 503, headers: { 'Access-Control-Allow-Origin': '*' }, json: { error: { message: 'unavailable' } } });
          const items = [{ id: 1947, name: 'Альфа', logo: null, previewImage: null }, { id: 1948, name: 'Формула', logo: null, images: [] }];
          return route.fulfill({ headers: { 'Access-Control-Allow-Origin': '*' }, json: { items: scenario === 'empty' ? [] : scenario === 'single' ? items.slice(0, 1) : items } });
        }
        return route.fulfill({ headers: { 'Access-Control-Allow-Origin': '*' }, json: { items: [], meta: { total: 0 } } });
      });
      await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href + '?mode=unreal');
      await page.waitForFunction(() => !!window.IdelWidget?.openComplexSelection);
      await page.evaluate(() => window.IdelWidget.openComplexSelection());
      if (scenario === 'empty') await page.getByText('Нет доступных жилых комплексов.').waitFor();
      else if (scenario === 'single') { await page.getByText('Альфа', { exact: true }).waitFor(); assert.equal(await page.locator('.complex-card').count(), 1); }
      else {
        if (failed) { await page.getByText('Не удалось загрузить жилые комплексы.').waitFor(); failed = false; await page.getByRole('button', { name: 'Повторить' }).click(); }
        await page.getByText('Формула', { exact: true }).waitFor();
        assert.equal(await page.locator('.complex-card').count(), 2);
        await page.locator('.complex-card').filter({ hasText: 'Формула' }).getByRole('button', { name: 'Выбрать ЖК' }).click();
        assert.deepEqual(await page.evaluate(() => window.messages.find(x => x.method === 'ui.complex.select').params), { id: '1948' });
        assert.equal(await page.evaluate(() => window.IdelWidget.getState().selectedComplexId), '1948');
      }
      await page.close();
    }
    console.log('PASS complex directory: real API response, empty list, retry and selected ID');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
