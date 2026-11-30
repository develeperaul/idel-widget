const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  try {
    const context = await browser.newContext();
    const categories = Array.from({ length: 12 }, (_, index) => ({
      id: `loc-${index + 1}`,
      name: `Категория локации ${index + 1}`,
    }));
    await context.route('https://idel.yes-project.ru/api/**', async route => {
      const url = new URL(route.request().url());
      let body = { items: [] };
      if (url.pathname.endsWith('/presentation/chapters')) body = { items: [
        { id: 132, chapter: 'AR', name: 'Архитектура', cameraCoordinates: 'AR' },
        { chapter: 'LOC', name: 'Локация', cameraCoordinates: 'LOC' },
      ] };
      if (url.pathname.endsWith('/presentation/objects')) body = url.searchParams.get('chapter') === 'LOC'
        ? { items: [], meta: { categories } }
        : { items: [{ id: 1766, target: 'terrace', name: 'Террасы', description: ['Описание из API'], cameraCoordinates: 'IDL_AR_TER' }], meta: { categories: [] } };
      await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
    });
    const base = pathToFileURL(path.join(__dirname, 'index.html')).href;
    const owner = await context.newPage();
    const messages = [];
    owner.on('console', msg => messages.push(msg.text()));
    await owner.goto(base + '?mode=unreal&panel=fourFullscreen&data=standalone');
    await owner.waitForFunction(() => typeof window.IdelPublishPointLabels === 'function');
    assert.equal((await owner.evaluate(() => window.IdelPublishPointLabels())).published, 1);
    assert.ok(messages.some(value => value === 'IDEL_POINT_LABEL:{"pointId":"IDL_AR_TER","label":"Террасы"}'));
    const nav = await context.newPage();
    const chapterMessages = [];
    nav.on('console', message => {
      const text = message.text();
      if (text.startsWith('IDEL:{') && text.includes('"method":"ui.selectChapter"')) {
        chapterMessages.push(JSON.parse(text.slice(5)).params);
      }
    });
    await nav.addInitScript(() => { window.collectedCommands = []; window.addEventListener('idel-command', event => window.collectedCommands.push(event.detail)); });
    await nav.goto(base + '?mode=unreal&panel=fourNavigation&data=standalone');
    await nav.waitForFunction(() => typeof window.IdelSelectScenePoint === 'function');
    assert.equal(await nav.evaluate(() => window.IdelSelectScenePoint({ pointId: 'IDL_AR_TER' })), true);
    assert.equal(await nav.locator('.project-target', { hasText: 'Террасы' }).getAttribute('aria-pressed'), 'true');
    const description = await nav.evaluate(() => window.collectedCommands.filter(item => item.method === 'ui.presentation.description').at(-1));
    assert.ok(description, 'navigation must emit description');
    const environment = await context.newPage();
    await environment.goto(base + '?mode=unreal&panel=fourLeft&data=standalone');
    await environment.waitForFunction(() => !!window.IdelWidget);
    await environment.evaluate(message => window.IdelWidget.handleMessage(message), description);
    await environment.locator('.project-description').waitFor({ state: 'visible' });
    assert.equal(await environment.locator('.project-description h2').textContent(), 'Террасы');
    assert.match(await environment.locator('.project-description').innerText(), /Описание из API/);
    await nav.locator('[data-chapter-target="terrace"]').click();
    assert.equal(await nav.evaluate(() => window.collectedCommands.filter(item => item.method === 'scene.requestPresentationCamera').at(-1).params.cameraCoordinates), 'IDL_AR_TER');
    await nav.locator('[data-chapter="AR"]').click();
    const returnToStart = await nav.evaluate(() => ({
      camera: window.collectedCommands.filter(item => item.method === 'scene.requestPresentationCamera').at(-1).params,
      description: window.collectedCommands.filter(item => item.method === 'ui.presentation.description').at(-1),
    }));
    assert.deepEqual(returnToStart.camera, { chapter: 'AR', scope: 'chapter', id: 132, target: null, cameraCoordinates: 'AR', sceneObjectKey: null });
    assert.equal(await nav.locator('[data-chapter-target="terrace"]').getAttribute('aria-pressed'), 'false');
    assert.equal(returnToStart.description.params.target, null);
    await environment.evaluate(message => window.IdelWidget.handleMessage(message), returnToStart.description);
    await environment.locator('.project-description').waitFor({ state: 'hidden' });

    await nav.setViewportSize({ width: 910, height: 180 });
    await nav.locator('[data-chapter="LOC"]').click();
    const categoryRow = nav.locator('.location-categories');
    const tabs = categoryRow.locator('.location-category');
    await tabs.first().waitFor();
    assert.deepEqual(await categoryRow.evaluate(row => {
      const { display, minWidth, maxWidth, overflowX, overflowY, columnGap, padding, touchAction } = getComputedStyle(row);
      return { display, minWidth, maxWidth, overflowX, overflowY, columnGap, padding, touchAction };
    }), {
      display: 'flex', minWidth: '0px', maxWidth: '100%', overflowX: 'auto', overflowY: 'hidden',
      columnGap: '8px', padding: '8px', touchAction: 'pan-x',
    });
    assert.ok(await categoryRow.evaluate(row => row.scrollWidth > row.clientWidth), 'fixture must overflow');
    await categoryRow.hover();
    await nav.mouse.wheel(0, 500);
    await nav.waitForFunction(() => document.querySelector('.location-categories').scrollLeft > 0);

    await categoryRow.evaluate(row => { row.scrollLeft = 0; });
    const start = await tabs.nth(2).boundingBox();
    const x = start.x + start.width / 2;
    const y = start.y + start.height / 2;
    await nav.mouse.move(x, y);
    await nav.mouse.down();
    await nav.mouse.move(x - 130, y, { steps: 6 });
    await nav.mouse.up();
    assert.ok(await categoryRow.evaluate(row => row.scrollLeft > 0), 'mouse drag scrolls categories');
    assert.equal(await categoryRow.locator('[aria-pressed="true"]').count(), 0, 'drag does not toggle categories');
    await tabs.last().focus();
    await nav.keyboard.press('Enter');
    assert.equal(await tabs.last().getAttribute('aria-pressed'), 'true');
    await tabs.last().click();
    assert.equal(await tabs.last().getAttribute('aria-pressed'), 'false');
    await tabs.last().click();
    await nav.evaluate(() => { window.collectedCommands.length = 0; });
    const activeChapter = nav.locator('[data-chapter="LOC"]');
    await activeChapter.click();
    await activeChapter.click();
    assert.deepEqual(chapterMessages, [{ chapter: 'AR' }, { chapter: 'LOC' }, { chapter: 'LOC' }, { chapter: 'LOC' }]);
    assert.deepEqual(await nav.evaluate(() => window.collectedCommands
      .filter(({ method }) => method === 'scene.requestPresentationCamera')
      .map(({ params }) => [params.scope, params.cameraCoordinates])), [['chapter', 'LOC'], ['chapter', 'LOC']]);
    assert.equal(await tabs.last().getAttribute('aria-pressed'), 'true', 'reselecting LOC keeps its category');
    console.log('PASS scene content: labels, scene selection, description relay and location category scrolling');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
