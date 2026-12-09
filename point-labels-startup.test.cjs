const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => { window.IdelConfig = { apiBaseUrl: 'https://idel.yes-project.ru/api', complexSelectionEnabled: false }; });
    const messages = [];
    page.on('console', msg => messages.push(msg.text()));
    let release;
    const waitForSection = new Promise(resolve => { release = resolve; });
    let sectionsRequested;
    const sectionEntered = new Promise(resolve => { sectionsRequested = resolve; });
    await page.route('https://idel.yes-project.ru/api/**', async route => {
      const url = new URL(route.request().url());
      let body = { items: [], meta: { hasNext: false } };
      if (url.pathname.endsWith('/sections')) { sectionsRequested(); await waitForSection; }
      if (url.pathname.endsWith('/properties/filters')) body = { options: {}, bounds: {} };
      if (url.pathname.endsWith('/presentation/chapters')) body = { items: [{ chapter: 'AR', name: 'Архитектура' }] };
      if (url.pathname.endsWith('/presentation/objects')) body = { items: [{ cameraCoordinates: 'IDL_AR_TER', name: 'Террасы' }] };
      await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
    });
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href + '?mode=unreal&panel=fourFullscreen');
    await sectionEntered;
    assert.equal(messages.some(message => message.startsWith('IDEL_POINT_LABEL:')), false, 'no labels while startup is still loading');
    release();
    await page.waitForFunction(() => window.IdelData?.getStatus().tasks.some(task => task.key === 'presentation/objects?chapter=AR' && task.state === 'ready'));
    if (!messages.some(message => message.startsWith('IDEL_POINT_LABELS_DONE:'))) await page.waitForEvent('console', { predicate: msg => msg.text().startsWith('IDEL_POINT_LABELS_DONE:'), timeout: 15000 });
    assert.ok(messages.includes('IDEL_POINT_LABEL:{"pointId":"IDL_AR_TER","label":"Террасы"}'), 'automatic startup publisher sends the API label');
    console.log('PASS point labels: automatic publication after startup data loads');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
