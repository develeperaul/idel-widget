const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 150, height: 158 } });
    await page.addInitScript(() => {
      window.trace = [];
      window.addEventListener('idel-command', e => {
        if (e.detail.method !== 'ui.panel.resize') return;
        const el = document.querySelector('.environment');
        const rect = el?.getBoundingClientRect();
        window.trace.push({ time: performance.now(), message: e.detail.params, weather: rect && { width: rect.width, height: rect.height, font: getComputedStyle(el.querySelector('button') || el).fontSize }, layout: window.IdelLayout?.getState() });
      });
    });
    await page.route('**/api/**', route => route.fulfill({ json: { items: [], meta: { hasNext: false } } }));
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href + '?mode=unreal&data=standalone&panel=fourLeft');
    await page.waitForFunction(() => window.IdelPanel && window.IdelWidget);
    const scale = 542 / 1080;
    const dpiScale = 297 * scale / 297.29729729729735;
    await page.evaluate(({ dpiScale }) => IdelPanel.setViewport({ width: 963.5555555555555, height: 542, dpiScale }), { dpiScale });
    await page.locator('.environment').waitFor();
    await page.waitForTimeout(300);
    const measure = () => page.evaluate(() => {
      const el = document.querySelector('.environment'), rect = el.getBoundingClientRect();
      return { rect: { width: rect.width, height: rect.height }, font: getComputedStyle(el.querySelector('button') || el).fontSize, layout: IdelLayout.getState(), panel: IdelPanel.getSize() };
    });
    const before = await measure();
    await page.evaluate(() => {
      trace.length = 0;
      window.measureFrames = [];
      const start = performance.now();
      function record() {
        const filter = document.querySelector('.apartment-filters');
        const rect = filter?.getBoundingClientRect();
        measureFrames.push({ ms: Math.round(performance.now() - start), panelHeight: IdelPanel.getSize()?.height, filterHeight: rect?.height ?? null, filterText: filter?.innerText ?? null, scale: IdelLayout.getState().scale });
        if (performance.now() - start < 600) requestAnimationFrame(record);
      }
      requestAnimationFrame(record);
      IdelWidget.setState({ view: 'apartments', apartments: { mode: 'facade', filters: { section: null, floorFrom: 1, floorTo: 30 } } });
    });
    await page.locator('.apartment-filters').waitFor();
    await page.waitForTimeout(300);
    const opened = await measure();
    const openMessages = await page.evaluate(() => trace);
    const size = opened.panel;
    await page.setViewportSize({ width: Math.max(1, size.pixelWidth), height: Math.max(1, size.pixelHeight) });
    await page.waitForTimeout(300);
    const afterHostResize = await measure();
    await page.evaluate(() => { trace.length = 0; IdelWidget.setState({ view: 'home' }); });
    await page.locator('.apartment-filters').waitFor({ state: 'hidden' });
    await page.waitForTimeout(300);
    const closed = await measure();
    const closeMessages = await page.evaluate(() => trace);
    await page.setViewportSize({ width: Math.max(1, closed.panel.pixelWidth), height: Math.max(1, closed.panel.pixelHeight) });
    await page.waitForTimeout(300);
    const afterHostShrink = await measure();
    assert.equal(openMessages.length, 1, 'opening the filter must emit one settled resize in this scenario');
    assert.equal(closeMessages.length, 1, 'closing the filter must emit one settled resize in this scenario');
    for (const [name, value] of Object.entries({ opened, afterHostResize, closed, afterHostShrink })) {
      assert.equal(value.font, before.font, `${name}: computed font changed`);
      assert.ok(Math.abs(value.layout.scale - before.layout.scale) < 1e-8, `${name}: scale changed`);
      assert.ok(Math.abs(value.rect.height - before.rect.height) < 1, `${name}: weather height changed`);
    }
    const measureFrames = await page.evaluate(() => window.measureFrames);
    console.log(JSON.stringify({ scale, dpiScale, before, opened, afterHostResize, closed, afterHostShrink, openMessages, closeMessages, measureFrames }, null, 2));
    console.log('PASS: weather dimensions and CSS scale stable across open, host resize, close, and host shrink');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
