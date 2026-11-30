const assert = require('node:assert/strict');
const { mkdirSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const url = pathToFileURL(join(__dirname, 'index.html')).href;
const output = join(__dirname, '../output/apartment-number-search');
const items = Array.from({ length: 8 }, (_, index) => ({
  id: index + 1, type: 'apartment', status: 'available', number: String(20 + index),
  area: 31.86, price: 6849174, floor: 2, section: { id: 1, name: 'Секция 1' },
  apartment: { isStudio: true, rooms: 0, mortgageFrom: 20135 },
}));

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  try {
    mkdirSync(output, { recursive: true });
    const errors = [];
    const searchMethod = 'ui.apartments.search.open';
    const closeMethod = 'ui.apartments.search.close';
    async function open(query, viewport = { width: 1920, height: 1080 }) {
      const page = await browser.newPage({ viewport });
      const searchLogs = [];
      let requests = 0;
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => {
        const line = message.text();
        if (line.startsWith('IDEL:') && (line.includes(searchMethod) || line.includes(closeMethod))) {
          searchLogs.push(JSON.parse(line.slice(5)));
        }
      });
      await page.addInitScript(() => {
        window.IdelConfig = { realSession: false };
        window.commands = [];
        window.addEventListener('idel-command', event => window.commands.push(event.detail));
      });
      await page.route('**/api/**', route => {
        const path = new URL(route.request().url()).pathname;
        if (path.endsWith('/properties')) {
          requests++;
          return route.fulfill({ json: { items, meta: { hasNext: false } } });
        }
        if (path.endsWith('/filters')) return route.fulfill({ json: { options: {}, bounds: {} } });
        if (path.includes('/properties/apartment/')) return route.fulfill({ json: { item: items.find(item => item.id === Number(path.split('/').pop())) } });
        return route.fulfill({ json: { items: [] } });
      });
      await page.goto(url + query);
      return { page, searchLogs, requests: () => requests };
    }

    const { page, requests, searchLogs } = await open('?view=apartments');
    await page.getByRole('button', { name: 'По номеру', exact: true }).click();
    const popup = page.getByRole('dialog', { name: 'Поиск по номеру квартиры' });
    await popup.getByText('Начните вводить').waitFor();
    const numberKeys = popup.locator('.apt-number-keypad .apt-number-key');
    assert.equal(await numberKeys.count(), 11);
    assert.equal(await numberKeys.first().evaluate(el => getComputedStyle(el).borderRadius), '8px');
    assert.deepEqual(await numberKeys.first().evaluate(el => ({ width: el.offsetWidth, height: el.offsetHeight, border: getComputedStyle(el).borderWidth })), { width: 70, height: 70, border: '1px' });
    assert.equal(await numberKeys.last().evaluate(el => getComputedStyle(el).borderWidth), '1px');
    assert.equal(searchLogs.length, 1);
    assert.deepEqual(searchLogs[0].params, {});
    assert.equal(await page.locator('.apartment-filters input[name=number]').count(), 0);
    await page.screenshot({ path: join(output, 'empty.png') });

    const initialRequests = requests();
    await popup.getByRole('button', { name: '2', exact: true }).click();
    await popup.locator('.apt-list-card').nth(7).waitFor();
    assert.equal(requests(), initialRequests + 1);
    const list = popup.locator('.apt-number-scroll');
    assert.ok(await list.evaluate(node => node.scrollHeight > node.clientHeight));
    await popup.locator('.apt-number-scroll-indicator span').waitFor();
    const [first, second] = await popup.locator('.apt-list-card').evaluateAll(cards => cards.slice(0, 2).map(card => ({ x: card.offsetLeft, y: card.offsetTop })));
    assert.ok(second.x > first.x && second.y === first.y);
    await page.screenshot({ path: join(output, 'multiple.png') });
    await list.hover();
    await page.mouse.wheel(0, 400);
    await page.waitForFunction(() => document.querySelector('.apt-number-scroll').scrollTop > 0);

    const field = popup.getByRole('textbox', { name: 'Номер квартиры' });
    await field.press('3');
    await page.waitForFunction(() => document.querySelectorAll('.apt-number-scroll .apt-list-card').length === 1);
    assert.equal(requests(), initialRequests + 2);
    await page.screenshot({ path: join(output, 'single.png') });
    await field.fill('987');
    await popup.getByText('Квартира не найдена').waitFor();
    await popup.getByRole('button', { name: 'Удалить символ' }).click();
    assert.equal(await field.inputValue(), '98');
    await page.screenshot({ path: join(output, 'no-results.png') });
    await field.fill('23');
    await popup.locator('[data-apartment-id="4"]').click();
    await page.locator('.apartment-details').waitFor();
    assert.equal(await popup.count(), 0);
    assert.deepEqual(searchLogs.map(command => command.method), [searchMethod]);

    const { page: left, searchLogs: leftLogs } = await open('?mode=unreal&data=standalone&panel=fourLeft', { width: 426, height: 900 });
    const { page: host, searchLogs: hostLogs } = await open('?mode=unreal&data=standalone&panel=fourFullscreen');
    await host.locator('#start').click();
    await host.locator('#guest').click();
    await host.waitForFunction(() => IdelPanel.getSize()?.visible === false);
    await left.evaluate(() => IdelWidget.setState({ view: 'apartments' }));
    await left.getByRole('button', { name: 'По номеру', exact: true }).click();
    const message = await left.evaluate(() => commands.findLast(event => event.method === 'ui.apartments.search.open'));
    assert.deepEqual(leftLogs, [message]);
    assert.deepEqual(message.params, {});
    assert.equal(await left.locator('.apt-number-dialog').count(), 0);
    await host.evaluate(packet => IdelWidget.handleMessage(packet), message);
    await host.waitForFunction(() => IdelPanel.getSize()?.modal === true);
    assert.equal(hostLogs.length, 0, 'Receiving the command must not emit another open command');
    await host.setViewportSize({ width: 390, height: 844 });
    await host.waitForFunction(() => {
      const bounds = document.querySelector('.apt-number-dialog[open]')?.getBoundingClientRect();
      return bounds?.width > 0 && bounds.width <= 390 && bounds.height <= 844;
    });
    const closeActions = [
      () => host.getByRole('button', { name: 'Закрыть поиск' }).click(),
      () => host.mouse.click(4, 4),
      () => host.keyboard.press('Escape'),
    ];
    for (const [index, close] of closeActions.entries()) {
      if (index > 0) await host.evaluate(packet => IdelWidget.handleMessage(packet), message);
      await host.getByRole('dialog', { name: 'Поиск по номеру квартиры' }).waitFor();
      await close();
      await host.waitForFunction(() => IdelPanel.getSize()?.visible === false);
      assert.equal(hostLogs.length, index + 1);
      assert.deepEqual({ method: hostLogs[index].method, params: hostLogs[index].params }, { method: closeMethod, params: {} });
    }
    assert.deepEqual(errors, []);
    console.log('PASS: number search states, live requests, scroll, details, and session browser relay.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
