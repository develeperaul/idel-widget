const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');

const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 1.5, `${label}: ${actual} != ${expected}`);
const base = pathToFileURL(path.join(__dirname, 'index.html')).href;
const output = path.join(__dirname, '..', 'output', 'uniform-layout');

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  try {
    const context = await browser.newContext();
    await context.addInitScript(() => { window.IdelConfig = { realSession: false }; });
    await context.route('**/api/**', route => route.fulfill({ json: { items: [] } }));
    const errors = [];
    context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
    const full = await context.newPage();
    await full.setViewportSize({ width: 1920, height: 1080 });
    await full.goto(base + '?data=standalone&view=location');
    await full.evaluate(() => document.fonts.ready);
    const compact = await context.newPage();
    for (const [width, height] of [[1280,720], [1920,1080], [2560,1440], [3840,2160], [3440,1440], [1920,1200]]) {
      await full.setViewportSize({ width, height });
      const scale = Math.min(width / 1920, height / 1080);
      await full.waitForFunction(s => Math.abs(IdelLayout.getState().scale - s) < .0001, scale);
      const top = await full.locator('.top').boundingBox();
      const bottom = await full.locator('.bottom').boundingBox();
      const nav = await full.locator('.location-controls').boundingBox();
      near(top.x, 40 * scale, 'environment left');
      near(top.y, 40 * scale, 'environment top');
      near(top.width, 297 * scale, 'environment width');
      near(bottom.width, 294 * scale, 'toolbar width');
      near(height - bottom.y - bottom.height, 40 * scale, 'toolbar bottom');
      near(nav.x + nav.width / 2, width / 2, 'navigation centered');
      near(nav.width, 910 * scale, 'navigation width');
      near(height - nav.y - nav.height, 40 * scale, 'navigation bottom');
      assert.ok(bottom.x + bottom.width < nav.x, 'toolbar and navigation must not overlap');
      assert.equal(await full.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      // Compare actual contents, including every chapter button, with the full
      // presentation. A fitting outer browser alone does not prove parity.
      for (const [panel, w, h, selector] of [
        ['environment',297,312,'.top'], ['toolbar',294,106,'.bottom'],
        ['navigation',910,180,'.location-controls'],
      ]) {
        await compact.setViewportSize({ width: Math.round(w * scale), height: Math.round(h * scale) });
        await compact.goto(base + '?data=standalone&mode=unreal&panel=' + panel);
        await compact.evaluate(() => document.fonts.ready);
        const selectors = panel === 'navigation' ? ['.location-chapters', '.location-category', '.location-chapter-icon']
          : panel === 'environment' ? ['.project', '.environment', '[data-season=summer]', '[data-weather=rain]']
          : ['.toolbar', '.selection', '[data-action="ui.apartments"]'];
        for (const item of selectors) {
          const a = await full.locator(item).first().boundingBox();
          const b = await compact.locator(item).first().boundingBox();
          near(b.width, a.width, `${width} ${panel} ${item} width`);
          near(b.height, a.height, `${width} ${panel} ${item} height`);
        }
        const bounds = await compact.locator(selector).boundingBox();
        const viewport = compact.viewportSize();
        assert.ok(bounds.x >= -1 && bounds.y >= -1 && bounds.x + bounds.width <= viewport.width + 1 && bounds.y + bounds.height <= viewport.height + 1, `${panel} bounds`);
        if (panel === 'environment') {
          const last = await compact.locator('[data-weather=rain]').boundingBox();
          assert.ok(last.y + last.height <= viewport.height, 'last weather button is not clipped');
          await compact.locator('[data-weather=rain]').click();
          assert.equal(await compact.evaluate(() => IdelWidget.getState().weather), 'rain');
        }
      }
      await full.screenshot({ path: path.join(output, `location-${width}x${height}.png`) });
    }
    // Resizing an existing compact browser preserves state and updates its fit.
    await compact.setViewportSize({ width: 297, height: 312 });
    await compact.goto(base + '?data=standalone&mode=unreal&panel=environment');
    await compact.locator('[data-season=winter]').click();
    await compact.setViewportSize({ width: 594, height: 624 });
    await compact.waitForFunction(() => IdelLayout.getState().scale === 2);
    assert.equal(await compact.evaluate(() => IdelWidget.getState().season), 'winter');
    near((await compact.locator('[data-season=winter]').boundingBox()).height, 82, 'resized button');
    // Monitor pixel density must not multiply the scale a second time.
    const dense = await browser.newContext({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 2 });
    await dense.route('**/api/**', route => route.fulfill({ json: { items: [] } }));
    const densePage = await dense.newPage();
    await densePage.goto(base + '?data=standalone&view=location');
    near((await densePage.locator('.top').boundingBox()).width, 396, 'HiDPI width');
    await dense.close();
    await full.setViewportSize({ width: 3840, height: 2160 });
    await full.goto(base + '?data=standalone&view=gallery');
    const gallery = await full.locator('.gallery-panel').boundingBox();
    near(gallery.x, 1006, 'gallery position');
    near(gallery.height, 2000, 'gallery height');
    await full.screenshot({ path: path.join(output, 'gallery-3840x2160.png') });
    // The screenshot flies between physical button positions inside the
    // transformed canvas; using screen coordinates as logical offsets doubles
    // the destination on 4K.
    await full.evaluate(() => IdelWidget.setState({ view: 'home' }));
    const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=';
    await full.evaluate(() => {
      window.lastLayoutCapture = null;
      window.addEventListener('idel-command', e => { if (e.detail.method === 'scene.screenshot') window.lastLayoutCapture = e.detail.params.captureId; });
    });
    await full.locator('[data-action="scene.screenshot"]').click();
    await full.evaluate(url => IdelApartments.setScreenshot({ captureId: window.lastLayoutCapture, url }), png);
    await full.locator('.screenshot-flight').waitFor({ state: 'visible' });
    const flight = await full.evaluate(() => {
      const frame = document.querySelector('.screenshot-flight');
      const animation = frame.getAnimations()[0];
      animation.pause();
      const last = animation.effect.getKeyframes().at(-1);
      const matrix = new DOMMatrix(last.transform);
      const s = IdelLayout.getState().scale;
      const heart = document.querySelector('[data-action="ui.favorites"]').getBoundingClientRect();
      return { x: (parseFloat(frame.style.left) + parseFloat(frame.style.width) / 2 + matrix.m41) * s,
        y: (parseFloat(frame.style.top) + parseFloat(frame.style.height) / 2 + matrix.m42) * s,
        heartX: heart.x + heart.width / 2, heartY: heart.y + heart.height / 2 };
    });
    near(flight.x, flight.heartX, 'screenshot flight destination X');
    near(flight.y, flight.heartY, 'screenshot flight destination Y');
    await compact.route('**/api/**', route => route.fulfill({ json: { items: Array.from({ length: 20 }, (_, i) => ({ id: i + 1, target: `section-${i}`, name: `Длинное название секции ${i}`, description: [] })) } }));
    await compact.setViewportSize({ width: 1820, height: 360 });
    await compact.goto(base + '?data=standalone&mode=unreal&panel=navigation');
    await compact.locator('[data-chapter=project]').click();
    await compact.locator('.project-target').nth(19).waitFor();
    const row = compact.locator('.project-targets');
    const rowBox = await row.boundingBox();
    await compact.mouse.move(rowBox.x + rowBox.width - 100, rowBox.y + rowBox.height / 2);
    await compact.mouse.down();
    await compact.mouse.move(rowBox.x + rowBox.width - 300, rowBox.y + rowBox.height / 2, { steps: 8 });
    await compact.mouse.up();
    near(await row.evaluate(e => e.scrollLeft), 100, '4K drag uses logical scroll distance');
    assert.equal(await compact.locator('.project-target[aria-pressed=true]').count(), 0, 'drag does not select a point');
    await full.route('**/api/**', route => route.fulfill({ json: { items: [{ id: 1, target: 'long-description', name: 'Длинное описание', description: Array.from({ length: 40 }, (_, i) => `Абзац ${i}: подробное описание объекта для проверки прокрутки и доступности всего текста.`) }] } }));
    await full.setViewportSize({ width: 1280, height: 720 });
    await full.goto(base + '?data=standalone&view=project');
    await full.locator('[data-project-target=long-description]').click();
    const description = full.locator('.top .project-description');
    const descBox = await description.boundingBox();
    const toolbarBox = await full.locator('.bottom').boundingBox();
    assert.ok(descBox.y + descBox.height < toolbarBox.y, 'long description stays above toolbar');
    assert.ok(await description.evaluate(e => e.scrollHeight > e.clientHeight), 'long description has a scrollable area');
    await description.evaluate(e => { e.scrollTop = e.scrollHeight; });
    const lastParagraph = await full.locator('.project-description p').last().boundingBox();
    assert.ok(lastParagraph.y >= descBox.y && lastParagraph.y + lastParagraph.height <= descBox.y + descBox.height, 'last paragraph remains accessible');
    assert.deepEqual(errors, []);
    console.log('PASS uniform layout: six resolutions, full/compact parity, no clipping, resize/state, HiDPI, gallery, screenshot flight, scaled drag');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
