const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64');
    await page.route('https://images.test/**', route => route.fulfill({ body: png, contentType: 'image/png' }));
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href + '?mode=unreal&panel=saved&data=standalone');
    await page.waitForFunction(() => window.IdelWidget && !document.documentElement.hasAttribute('data-saved-preparing'));
    await page.evaluate(() => IdelWidget.setState({ view: 'saved', materials: { favorites: [
      { id: 1, type: 'parking', number: '1.1', image: 'https://images.test/parking.png', price: 100 },
      { id: 2, type: 'storage', number: 'A1', image: null, price: 100 },
      { id: 3, type: 'apartment', number: '3', image: 'https://images.test/house.png', apartment: { planImage: null }, price: 100 },
    ], screenshots: [] } }));
    const parking = page.getByRole('region', { name: 'Машино-места', exact: true });
    await parking.locator('.saved-card-image img').evaluate(image => image.decode());
    assert.equal(await parking.locator('.saved-card-image img').getAttribute('src'), 'https://images.test/parking.png');
    assert.equal(await page.getByRole('region', { name: 'Кладовые', exact: true }).getByText('Планировка пока недоступна').count(), 1);
    assert.equal(await page.getByRole('region', { name: 'Квартиры', exact: true }).locator('.saved-card-image img').count(), 0, 'missing apartment plan must not show the house');
    console.log('PASS parking media: saved parking image, empty storage, no house substituted for apartment plan');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
