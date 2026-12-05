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
    await page.waitForFunction(() => !!window.IdelWidget?.openComplexSelection);
    await page.evaluate(() => { window.messages = []; addEventListener('idel-command', e => window.messages.push(e.detail)); window.IdelWidget.openComplexSelection(); });
    const screen = page.locator('.complex-selection');
    await screen.getByRole('heading', { name: 'Выберите ЖК, чтобы начать презентацию' }).waitFor();
    assert.equal(await screen.locator('.complex-card').count(), 3);
    assert.equal(await screen.getByRole('button', { name: 'Закрыть выбор ЖК' }).count(), 0);
    assert.deepEqual(await screen.locator('.complex-card img').evaluateAll(images => images.map(img => img.complete && img.naturalWidth > 0)), [true,true,true,true,true,true]);
    await page.waitForFunction(() => window.IdelPanel.getSize()?.visible === true);
    const formula = screen.locator('.complex-card').filter({ hasText: 'ЖК «Формула»' });
    await formula.getByRole('button', { name: 'Выбрать ЖК' }).click();
    assert.equal(await formula.getByRole('button', { name: 'Выбран' }).getAttribute('aria-pressed'), 'true');
    const checkSize = await formula.locator('.complex-card-check img').evaluate(img => ({ width: img.getBoundingClientRect().width, height: img.getBoundingClientRect().height }));
    assert.deepEqual(checkSize, { width: 18, height: 18 });
    const event = await page.evaluate(() => window.messages.find(message => message.method === 'ui.complex.select'));
    assert.deepEqual(event.params, { id: 'demo-formula' });
    assert.equal(await page.evaluate(() => IdelWidget.getState().screen), 'complexes');
    await screen.getByRole('button', { name: 'Закрыть выбор ЖК' }).click();
    assert.equal(await page.evaluate(() => IdelWidget.getState().screen), 'welcome');
    assert.deepEqual(await page.evaluate(() => window.messages.find(message => message.method === 'ui.complex.close').params), {});
    await page.evaluate(() => IdelWidget.openComplexSelection());
    await page.setViewportSize({ width: 375, height: 900 });
    await page.waitForFunction(() => window.IdelLayout.getState().width === 375);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href + '?preview=complexes');
    await page.locator('.complex-selection').waitFor();
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
