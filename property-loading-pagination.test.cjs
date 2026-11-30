const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    let release, delay = false, fail = false;
    async function waitForRequest() {
      for (let i = 0; i < 200 && !release; i++) await new Promise(resolve => setTimeout(resolve, 10));
      assert.ok(release, 'expected delayed catalog request');
    }
    await page.route('**/api/**', async route => {
      const url = new URL(route.request().url());
      const type = url.searchParams.get('type') || 'apartment';
      if (url.pathname.endsWith('/properties/filters')) return route.fulfill({ json: { bounds: { area: { min: 1, max: 100 }, price: { min: 1, max: 10000000 }, floor: { min: 1, max: 10 } }, options: { section: [], rooms: [], features: [], size: [] } } });
      if (url.pathname.endsWith('/properties')) {
        if (delay) await new Promise(resolve => { release = resolve; });
        if (fail) return route.fulfill({ status: 503, json: { error: 'unavailable' } }).catch(() => {});
        const items = Array.from({length: 16}, (_, index) => ({ id: index + 1, type, number: String(index + 1), status: 'available', area: 12, price: 1000000, apartment: type === 'apartment' ? { rooms: 2 } : null }));
        return route.fulfill({ json: { items, meta: { hasNext: false, totalPages: 1 } } }).catch(() => {});
      }
      return route.fulfill({ json: { items: [] } });
    });
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href + '?view=apartments');
    await page.locator('.apartment-filters [data-apartment-mode=list]').click();
    const list = page.locator('.apt-list');
    await list.locator('.apt-list-card').first().waitFor();
    const geometry = await list.locator('.base-pagination').evaluate(nav => {
      const measure = (button, content) => {
        const outer = button.getBoundingClientRect(), inner = content.getBoundingClientRect();
        return { dx: Math.abs((outer.left + outer.right - inner.left - inner.right) / 2), dy: Math.abs((outer.top + outer.bottom - inner.top - inner.bottom) / 2), width: inner.width, height: inner.height };
      };
      return { icon: measure(nav.querySelector('button'), nav.querySelector('button img')), number: measure(nav.querySelector('.base-pagination-numbers button'), nav.querySelector('.base-pagination-number')) };
    });
    assert.ok(geometry.icon.dx < 1 && geometry.icon.dy < 1 && geometry.icon.width === 12 && geometry.icon.height === 12, JSON.stringify(geometry.icon));
    assert.ok(geometry.number.dx < 1 && geometry.number.dy < 1, JSON.stringify(geometry.number));
    await list.getByRole('button', { name: 'Следующая страница' }).click();
    assert.equal(await list.getByRole('button', { name: 'Страница 2' }).getAttribute('aria-current'), 'page');
    await list.getByRole('button', { name: 'Первая страница' }).click();
    for (const [type, label] of [['parking', 'Машино-места'], ['storage', 'Кладовые'], ['apartment', 'Квартиры']]) {
      delay = true; release = null;
      await list.locator('.apt-list-tabs').getByRole('button', { name: label, exact: true }).click();
      await list.getByRole('status', { name: 'Загрузка объектов' }).waitFor();
      assert.equal(await list.locator('.apt-list-content').getAttribute('aria-busy'), 'true');
      assert.equal(await list.locator('.apt-list-results').getAttribute('inert'), '');
      await waitForRequest();
      delay = false; release();
      await page.waitForFunction(type => IdelWidget.getState().apartments.propertyType === type && !document.querySelector('.apt-list-loading'), type);
      assert.equal(await list.locator(type === 'apartment' ? '.apt-list-card' : '.property-card').count(), type === 'apartment' ? 10 : 15);
      await list.getByRole('button', { name: 'Последняя страница' }).click();
      assert.equal(await list.getByRole('button', { name: 'Страница 2' }).getAttribute('aria-current'), 'page');
      await list.getByRole('button', { name: 'Первая страница' }).click();
    }
    // A same-type refresh keeps the previous cards behind the blocking overlay.
    delay = true; release = null;
    const area = page.locator('.apartment-filters').getByLabel('Площадь, м²: от');
    await area.fill('5'); await area.dispatchEvent('change');
    await list.getByRole('status', { name: 'Загрузка объектов' }).waitFor();
    assert.equal(await list.locator('.apt-list-card').count(), 10);
    if (process.env.IDEL_LOADING_PREVIEW) await list.screenshot({ path: process.env.IDEL_LOADING_PREVIEW });
    await waitForRequest();
    delay = false; release();
    await list.getByRole('status', { name: 'Загрузка объектов' }).waitFor({ state: 'detached' });
    if (process.env.IDEL_PAGINATION_PREVIEW) await list.screenshot({ path: process.env.IDEL_PAGINATION_PREVIEW });
    fail = true;
    await area.fill('6'); await area.dispatchEvent('change');
    await list.getByRole('alert').waitFor();
    assert.equal(await list.locator('.apt-list-loading').count(), 0);
    assert.equal(await list.getByText('По выбранным параметрам объектов нет.').count(), 0);
    console.log('PASS: loading overlay, retained results and pagination for all property types');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
