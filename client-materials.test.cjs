const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

const url = pathToFileURL(path.join(__dirname, 'index.html')).href;
const token = 'a'.repeat(64);
const api = 'https://api.example.test';
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, authorization',
};

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  try {
    const owner = await browser.newPage();
    const saved = await browser.newPage();
    const requests = [], writes = [], screenshotDeletes = [], packets = { owner: [], saved: [] };
    const apartment = { id: 101, type: 'apartment', number: '101', apartment: { rooms: 2 } };
    let stored = true, screenshotStored = true, accountMode = 'manager';
    for (const page of [owner, saved]) {
      page.on('console', message => {
        const text = message.text();
        if (text.startsWith('IDEL:{')) packets[page === owner ? 'owner' : 'saved'].push(JSON.parse(text.slice(5)));
      });
      await page.addInitScript(base => {
        window.IdelConfig = { apiBaseUrl: base + '/api', realSession: true };
        window.commands = [];
        window.addEventListener('idel-command', event => commands.push(event.detail));
      }, api);
      await page.route(api + '/api/**', route => {
        const request = route.request();
        const pathname = new URL(request.url()).pathname;
        if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
        if (pathname === '/api/session') {
          accountMode = JSON.parse(request.postData()).mode;
          return route.fulfill({ status: 201, headers, json: { item: {
            token, expiresAt: '2030-01-01T00:00:00Z', mode: accountMode,
            ...(accountMode === 'manager' ?
              { client: { id: 42, name: 'Иван Иванов' }, manager: { id: 1, name: 'Менеджер' } } : {}),
          } } });
        }
        if (pathname === '/api/client/materials') {
          requests.push({ fromOwner: page === owner, authorization: request.headers().authorization });
          if (requests.length === 1) return route.fulfill({ status: 503, headers, json: { error: { code: 'materials_unavailable' } } });
          return route.fulfill({ headers, json: {
            favorites: stored ? [apartment] : [],
            screenshots: screenshotStored ? [{ id: 17, url: api + '/upload/shot.png', createdAt: null }] : [],
          } });
        }
        if (pathname === '/api/client/screenshots/17') {
          screenshotDeletes.push([page === owner, request.method(), request.headers().authorization, request.postData()]);
          if (screenshotDeletes.length === 1) return route.fulfill({ status: 503, headers, json: { error: { code: 'delete_unconfirmed' } } });
          if (screenshotDeletes.length === 2) return route.fulfill({ status: 200, headers, json: null });
          screenshotStored = false;
          return route.fulfill({ status: 204, headers });
        }
        if (pathname === '/api/properties/apartment/101') return route.fulfill({ headers, json: { item: apartment } });
        if (pathname === '/api/client/favorites/apartment/101') {
          writes.push([page === owner, request.method(), request.headers().authorization, request.postData()]);
          stored = request.method() === 'PUT';
          return route.fulfill({ status: 204, headers });
        }
        assert.ok(accountMode === 'guest' || !pathname.startsWith('/api/favorites'), 'client must not use session favorites');
        return route.fulfill({ headers, json: { items: [] } });
      });
    }
    await owner.goto(url + '?mode=unreal&data=standalone&panel=fourFullscreen');
    await saved.goto(url + '?mode=unreal&data=standalone&panel=fourCenter');
    await saved.evaluate(() => IdelWidget.setState({ view: 'saved', hidden: false }));
    await owner.locator('#start').click();
    await owner.locator('#phone').fill('+7 (999) 123-45-67');
    await owner.getByRole('button', { name: 'Войти', exact: true }).click();

    async function relayMaterials(status) {
      await owner.waitForFunction(status => commands.some(command => command.method === 'ui.apartments.state' && command.params.materials?.status === status), status);
      const packet = await owner.evaluate(status => commands.findLast(command => command.method === 'ui.apartments.state' && command.params.materials?.status === status), status);
      assert.ok(!JSON.stringify(packet).includes(token));
      await saved.evaluate(packet => IdelWidget.setState({ materials: packet.params.materials }), packet);
    }

    await relayMaterials('error');
    await saved.getByRole('alert').getByText('Не удалось загрузить сохранённое.').waitFor();
    await saved.getByRole('button', { name: 'Повторить' }).click();
    const retry = await saved.evaluate(() => commands.find(command => command.params?.materialsRetry));
    assert.ok(retry);
    await owner.evaluate(retry => IdelWidget.handleMessage(retry), retry);
    await relayMaterials('ready');

    await saved.locator('.saved-card').getByText(/101/).waitFor();
    await saved.locator('.saved-shot-preview img').waitFor();
    const materials = await saved.evaluate(() => IdelApartments.getMaterials());
    assert.deepEqual(materials.screenshots[0], {
      id: 'server-17', serverId: 17, url: api + '/upload/shot.png', propertyId: null, createdAt: null,
    });
    await saved.evaluate(() => IdelWidget.setState({ materials: { favorites: [], screenshots: [] } }));
    assert.equal(await saved.locator('.saved-card').count(), 1, 'legacy empty packets cannot erase hydrated materials');
    await saved.getByRole('button', { name: /Удалить снимок/ }).click();
    const removal = await saved.evaluate(() => commands.find(command => command.method === 'ui.saved.removeScreenshot'));
    assert.equal(removal.params.serverId, 17);
    assert.equal(await saved.locator('.saved-shot').count(), 1, 'server screenshot remains pending confirmation');
    async function relayScreenshotState(predicate) {
      const packet = await owner.waitForFunction(predicate => {
        const snapshots = commands.filter(command => command.method === 'ui.apartments.state' && command.params.materials);
        const packet = snapshots.at(-1);
        const materials = packet?.params.materials;
        if (!materials || materials.screenshotDeleteBusyId) return false;
        return predicate === 'error' ? materials.screenshotDeleteError && packet :
          !materials.screenshots.some(shot => shot.serverId === 17) && packet;
      }, predicate);
      await saved.evaluate(packet => IdelWidget.setState({ materials: packet.params.materials }), await packet.jsonValue());
    }
    for (let attempt = 0; attempt < 2; attempt++) {
      assert.equal(await owner.evaluate(removal => IdelWidget.handleMessage(removal), removal), false);
      await relayScreenshotState('error');
      await saved.getByRole('alert').getByText('Не удалось удалить снимок. Попробуйте ещё раз.').waitFor();
      assert.equal(await saved.locator('.saved-shot').count(), 1, 'failure must keep the card');
    }
    assert.equal(await owner.evaluate(removal => IdelWidget.handleMessage(removal), removal), true);
    await relayScreenshotState('removed');
    assert.equal(await saved.locator('.saved-shot').count(), 0, '204 removes the card');
    assert.deepEqual(screenshotDeletes, Array(3).fill([true, 'DELETE', 'Bearer ' + token, null]));
    await owner.evaluate(materials => IdelWidget.setState({ materials }), materials);
    assert.equal(await owner.evaluate(() => IdelApartments.getMaterials().screenshots.some(shot => shot.serverId === 17)), false,
      'late browser snapshot cannot restore the deleted server id');
    assert.deepEqual(requests, [
      { fromOwner: true, authorization: 'Bearer ' + token },
      { fromOwner: true, authorization: 'Bearer ' + token },
    ]);

    async function relayFavoriteCount(count) {
      const packet = await owner.waitForFunction(count => commands.findLast(({ method, params }) => {
        const materials = params.materials;
        return method === 'ui.apartments.state' && materials?.status === 'ready' &&
          !materials.favoriteBusy && materials.favorites.length === count;
      }), count);
      const message = await packet.jsonValue();
      assert.ok(!JSON.stringify(message).includes(token));
      await saved.evaluate(message => IdelWidget.setState({ materials: message.params.materials }), message);
    }
    await saved.getByRole('button', { name: /Удалить из избранного/ }).click();
    const removeFavorite = await saved.evaluate(() => commands.find(command => command.params.favoriteChange));
    assert.deepEqual(removeFavorite.params.favoriteChange, { type: 'apartment', id: 101, present: false });
    assert.equal(await saved.locator('.saved-card').count(), 1, 'remove waits for server confirmation');
    await owner.evaluate(cmd => IdelWidget.handleMessage(cmd), removeFavorite);
    await relayFavoriteCount(0);
    assert.equal(await saved.locator('.saved-card').count(), 0);
    await owner.evaluate(cmd => IdelWidget.handleMessage(cmd), {
      ...removeFavorite, params: { ...removeFavorite.params, favoriteChange: { type: 'apartment', id: 101, present: true } },
    });
    await relayFavoriteCount(1);
    assert.equal(await saved.locator('.saved-card').count(), 1);
    assert.deepEqual(writes, [[true, 'DELETE', 'Bearer ' + token, null], [true, 'PUT', 'Bearer ' + token, null]]);
    const started = packets.owner.find(packet => packet.method === 'session.started');
    assert.equal(started.params.sessionToken, token);
    assert.equal(started.params.screenshotUploadUrl, api + '/api/client/screenshots');
    assert.deepEqual(packets.owner.filter(packet => JSON.stringify(packet).includes(token)).map(packet => packet.method), ['session.started']);
    assert.ok(!JSON.stringify(packets.saved).includes(token));
    assert.equal(await owner.evaluate(token => JSON.stringify([commands, IdelSession.getState()]).includes(token), token), false);
    const upload = { id: 23, captureId: 'capture-new', url: 'https://idel.yes-project.ru/upload/shot-new.png' };
    await owner.evaluate(() => IdelApartments.beginCapture({ captureId: 'capture-new' }));
    assert.equal(await owner.evaluate(upload => IdelApartments.applyScreenshotUpload(upload), upload), true);
    assert.equal(await owner.evaluate(upload => IdelApartments.applyScreenshotUpload(upload), upload), true);
    await owner.waitForFunction(() => commands.some(command => command.params.materials?.screenshots.some(shot => shot.serverId === 23)));
    const screenshotPacket = await owner.evaluate(() => commands.findLast(command => command.params.materials?.screenshots.some(shot => shot.serverId === 23)));
    await saved.evaluate(packet => IdelWidget.setState({ materials: packet.params.materials }), screenshotPacket);
    const screenshot = await saved.evaluate(() => IdelApartments.getMaterials().screenshots.filter(shot => shot.serverId === 23));
    assert.equal(screenshot.length, 1);
    assert.equal(screenshot[0].url, upload.url);
    const ended = { method: 'session.ended', params: {} };
    await owner.evaluate(() => IdelSession.reset({ save: false }));
    assert.equal(await owner.evaluate(upload => IdelApartments.applyScreenshotUpload(upload), upload), false);
    await saved.evaluate(ended => IdelWidget.handleMessage(ended), ended);
    assert.deepEqual(await saved.evaluate(() => IdelApartments.getMaterials()), { favorites: [], screenshots: [] });
    await owner.evaluate(() => { commands.length = 0; });
    await saved.evaluate(() => IdelWidget.setState({ view: 'saved', hidden: false }));
    await owner.locator('#start').click();
    await owner.locator('#phone').fill('+7 (999) 123-45-67');
    await owner.getByRole('button', { name: 'Войти', exact: true }).click();
    await relayMaterials('ready');
    assert.equal(await saved.locator('.saved-card').count(), 1, 'favorite reappears from server on next login');
    assert.equal(writes.length, 2, 'relogin only reads stored favorites');
    assert.equal(await saved.locator('.saved-shot').count(), 0, 'deleted screenshot does not return after login');
    await owner.evaluate(() => IdelSession.reset({ save: false }));
    await owner.locator('#start').click();
    await owner.locator('#guest').click();
    await owner.waitForFunction(() => commands.some(packet => packet.method === 'session.started' && packet.params.mode === 'guest'));
    const guest = packets.owner.find(packet => packet.method === 'session.started' && packet.params.mode === 'guest');
    assert.equal(guest.params.sessionToken, '');
    assert.equal(guest.params.screenshotUploadUrl, '');
    console.log('PASS client materials: authenticated read, retry, owner relay, deletion ID and session reset');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
