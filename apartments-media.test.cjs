const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64');
const image = name => `https://images.test/${name}.png`;
const apartment = id => ({ id, type: 'apartment', number: String(id), area: 48, price: 10000000, status: 'available', floor: 4, features: [], image: image('house'), gallery: [],
  apartment: { rooms: 1, totalFloors: 25, planImage: id === 2 ? null : image(id === 3 ? 'missing' : 'plan'), floorPlanImages: id === 1 ? [image('floor1'), image('floor2')] : [], planImageUnfurnished: null } });
(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => { window.IdelConfig = { realSession: false }; });
    await page.route('https://images.test/**', route => route.fulfill({ body: png, contentType: 'image/png' }));
    await page.route('**/api/**', route => {
      const url = new URL(route.request().url());
      if (url.pathname.includes('/properties/apartment/')) return route.fulfill({ json: { item: apartment(Number(url.pathname.split('/').at(-1))) } });
      if (url.pathname.endsWith('/filters')) return route.fulfill({ json: { options: {}, bounds: {} } });
      return route.fulfill({ json: { items: [apartment(1), apartment(2)], meta: { hasNext: false, totalPages: 1 } } });
    });
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href + '?view=apartments');
    await page.waitForFunction(() => window.IdelApartments);
    await page.evaluate(async () => { await IdelApartments.select({ id: 1 }); await IdelApartments.details(); });
    const viewer = page.getByRole('region', { name: 'Изображения квартиры' });
    await viewer.waitFor();
    assert.equal(await viewer.getByRole('button').count(), 4);
    assert.equal(await viewer.getByRole('button', { name: 'С мебелью', exact: true }).count(), 0);
    await viewer.locator('img').waitFor();
    await page.waitForFunction(() => document.querySelector('.apt-details-plan-image')?.naturalWidth > 0);
    await viewer.getByRole('button', { name: 'План этажа 2', exact: true }).click();
    assert.equal(await viewer.locator('img').getAttribute('src'), image('floor2'));
    await page.keyboard.press('ArrowRight');
    assert.equal(await viewer.locator('img').getAttribute('src'), image('house'));
    await page.screenshot({ path: '/private/tmp/idel-apartment-media-fixture.png' });
    await page.keyboard.press('Escape');
    await page.evaluate(async () => { await IdelApartments.select({ id: 2 }); await IdelApartments.details(); });
    await viewer.getByText('Планировка пока недоступна', { exact: true }).waitFor();
    assert.equal(await viewer.getByRole('button', { name: 'План этажа', exact: true }).count(), 0);
    await viewer.getByRole('button', { name: 'Дом', exact: true }).click();
    assert.equal(await viewer.locator('img').getAttribute('src'), image('house'));
    // Switching apartments resets the media and an image error stays inside the viewer.
    await page.keyboard.press('Escape');
    await page.route('https://images.test/missing.png', route => route.fulfill({ status: 404, body: '' }));
    await page.evaluate(async () => { await IdelApartments.select({ id: 3 }); await IdelApartments.details(); });
    await viewer.getByText('Не удалось загрузить изображение', { exact: true }).waitFor();
    await viewer.getByRole('button', { name: 'Дом', exact: true }).click();
    await page.waitForFunction(() => document.querySelector('.apt-details-plan-image')?.naturalWidth > 0);
    assert.deepEqual(errors, []);
    console.log('PASS apartment media: real plans, both floor plans, house, missing plan, selection reset, image failure');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
