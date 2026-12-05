const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const owner = await browser.newPage();
    const right = await browser.newPage({ viewport: { width: 227, height: 800 } });
    for (const page of [owner, right]) {
      await page.addInitScript(() => { window.commands = []; window.addEventListener('idel-command', e => commands.push(e.detail)); });
      await page.route('**/api/**', route => route.fulfill({ json: { items: [], meta: { hasNext: false } } }));
    }
    const base = pathToFileURL(path.join(__dirname, 'index.html')).href;
    await owner.goto(base + '?mode=unreal&data=standalone&panel=fourFullscreen');
    await right.goto(base + '?mode=unreal&data=standalone&panel=fourRight');
    await right.evaluate(() => IdelWidget.setState({ materials: { favorites: [], screenshots: [] } }));
    await owner.evaluate(() => { commands.length = 0; });
    const apartment = { id: 2, type: 'apartment', area: 42, price: 200, apartment: { rooms: 1 } };
    const packet = { method: 'ui.apartments.state', params: { panel: 'fourCenter', view: 'saved', apartments: {}, materials: { favorites: [apartment], screenshots: [] } } };
    await owner.evaluate(packet => IdelWidget.handleMessage(packet), packet);
    await owner.waitForFunction(() => commands.some(x => x.method === 'ui.apartments.state' && x.params.materials?.favorites?.some(item => item.id === 2)));
    const outgoing = await owner.evaluate(() => commands.findLast(x => x.method === 'ui.apartments.state'));
    await right.evaluate(outgoing => IdelWidget.setState({ materials: outgoing.params.materials }), outgoing);
    await right.locator('[data-notice=favorite]').waitFor();
    assert.equal(await right.locator('[data-notice=screenshot]').count(), 0, 'favorite appears without taking a screenshot');
    const count = await owner.evaluate(() => commands.filter(x => x.method === 'ui.apartments.state').length);
    await owner.evaluate(packet => IdelWidget.handleMessage(packet), packet);
    await owner.waitForTimeout(100);
    assert.equal(await owner.evaluate(() => commands.filter(x => x.method === 'ui.apartments.state').length), count, 'unchanged relay is silent');
    console.log('PASS: guest center → owner → right publishes changed materials immediately without echo');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
