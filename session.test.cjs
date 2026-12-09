const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({headless: true, channel: 'chrome'});
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => { window.IdelConfig = { realSession: false }; });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href, {timeout: 90000});
    await page.evaluate(() => document.fonts.ready);
    for (const [index, width] of [1920, 3840, 768, 375].entries()) {
      await page.setViewportSize({width, height: width === 3840 ? 2160 : width === 1920 ? 1080 : 900});
      await page.evaluate(() => IdelSession.reset());
      await page.screenshot({path: path.join(__dirname, `preview-start-${width}.png`)});
      await page.locator('#start').click();
      assert.equal(await page.locator('#keyboard .keyboard-key').first().evaluate(el => getComputedStyle(el).borderRadius), '8px');
      assert.equal(await page.locator('#keyboard').getByRole('button', { name: 'Удалить символ' }).locator('img').evaluate(el => getComputedStyle(el).width), '40px');
      await page.locator('#phone').blur();
      assert.ok(await page.locator('.phone-field').evaluate(field => {
        const box = field.getBoundingClientRect(), label = field.querySelector('.session-field-label').getBoundingClientRect();
        return Math.abs((box.top + box.bottom - label.top - label.bottom) / 2) < 1;
      }));
      assert.equal(await page.locator('#phone-clear').count(), 0);
      await page.locator('#phone').focus();
      assert.equal(await page.locator('#phone').inputValue(), '+7 (');
      assert.equal(await page.locator('#phone-clear').count(), 0);
      await page.screenshot({path: path.join(__dirname, `preview-login-${width}.png`)});
      await page.locator('#phone').fill(`+7 (999) 123-45-${67 + index}`);
      assert.equal(await page.locator('#phone-clear').count(), 1);
      if (index === 0) {
        await page.locator('#phone-clear').click();
        assert.equal(await page.locator('#phone').inputValue(), '+7 (999) 123-45-6');
        const button = await page.locator('#phone-clear').boundingBox();
        await page.mouse.move(button.x + button.width / 2, button.y + button.height / 2);
        await page.mouse.down(); await page.waitForTimeout(750); await page.mouse.up();
        assert.equal(await page.locator('#phone-clear').count(), 0);
        assert.equal(await page.locator('#phone').inputValue(), '+7 (');
        await page.locator('#phone').fill('+7 (999) 123-45-67');
      }
      assert.equal(await page.locator('#manager-toggle').count(), 0);
      await page.getByRole('button', {name:'Войти', exact:true}).click();
      await page.locator('#fio').waitFor({state:'visible'});
      await page.locator('#fio').blur();
      assert.ok(await page.locator('.fio-field').evaluate(field => {
        const box = field.getBoundingClientRect(), label = field.querySelector('.session-field-label').getBoundingClientRect();
        return Math.abs((box.top + box.bottom - label.top - label.bottom) / 2) < 1;
      }));
      assert.equal(await page.locator('#fio-clear').count(), 0);
      assert.equal(await page.locator('#phone').getAttribute('readonly'), '');
      await page.locator('#fio').fill('Иванов Иван Иванович');
      assert.equal(await page.locator('#fio-clear').count(), 1);
      if (index === 0) {
        await page.locator('#fio-clear').click();
        assert.equal(await page.locator('#fio').inputValue(), 'Иванов Иван Иванови');
        const button = await page.locator('#fio-clear').boundingBox();
        await page.mouse.move(button.x + button.width / 2, button.y + button.height / 2);
        await page.mouse.down(); await page.waitForTimeout(750); await page.mouse.up();
        assert.equal(await page.locator('#fio-clear').count(), 0);
        await page.locator('#fio').fill('Иванов Иван Иванович');
      }
      await page.locator('#manager-toggle').click();
      await page.screenshot({path: path.join(__dirname, `preview-managers-${width}.png`)});
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      const bounds = await page.locator('#manager-list').boundingBox();
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width);
      await page.locator('[data-manager="2"]').click();
      if (index === 0) {
        await page.getByRole('button', {name:'Войти', exact:true}).click();
        assert.equal(await page.locator('#session-consent').getAttribute('aria-invalid'), 'true');
        assert.equal(await page.locator('#presentation').isVisible(), false);
        assert.equal(await page.locator('.session-consent a').count(), 0);
      }
      await page.locator('#session-consent').check();
      await page.getByRole('button', {name:'Войти', exact:true}).click();
      assert.equal(await page.locator('#presentation').isVisible(), true);
      assert.equal(await page.evaluate(() => IdelSession.getState().manager.id), 'mock-manager-3');
    }
    await page.evaluate(() => IdelSession.reset());
    await page.locator('#start').click();
    await page.locator('#phone').fill('+7 (999) 123-45-67');
    await page.getByRole('button', {name:'Войти', exact:true}).click();
    await page.locator('#presentation').waitFor({state:'visible'});
    assert.equal(await page.evaluate(() => IdelSession.getState().mock), true);
    assert.equal(await page.locator('#fio').count(), 0);
    await page.evaluate(() => IdelSession.reset());
    await page.locator('#start').click();
    await page.getByRole('button', {name:'Войти', exact:true}).click();
    assert.equal(await page.locator('#phone').getAttribute('aria-invalid'), 'true');
    await page.locator('#keyboard').getByRole('button', {name:'9', exact:true}).click();
    assert.equal(await page.locator('#phone').inputValue(), '+7 (9');
    await page.getByRole('button', {name:'Русская клавиатура'}).click();
    await page.locator('#keyboard').getByRole('button', {name:'й', exact:true}).click();
    assert.equal(await page.locator('#phone').inputValue(), '+7 (9');
    await page.getByRole('button', {name:'Удалить символ'}).click();
    assert.equal(await page.locator('#phone').inputValue(), '+7 (');
    await page.getByRole('button', {name:'Верхний регистр'}).click();
    await page.locator('#keyboard').getByRole('button', {name:'Й', exact:true}).click();
    assert.equal(await page.locator('#phone').inputValue(), '+7 (');
    await page.locator('#phone').fill('89991234567');
    assert.equal(await page.locator('#phone').inputValue(), '+7 (999) 123-45-67');
    await page.locator('#phone').press('Backspace');
    assert.equal(await page.locator('#phone').inputValue(), '+7 (999) 123-45-6');
    await page.locator('#phone').evaluate(input => input.setSelectionRange(9, 9));
    await page.locator('#phone').press('Backspace');
    assert.equal(await page.locator('#phone').inputValue(), '+7 (991) 234-56');
    await page.locator('#guest').click();
    assert.equal(await page.evaluate(() => IdelSession.getState().mode), 'guest');
    assert.equal(await page.locator('#presentation').isVisible(), true);
    await page.evaluate(() => {
      window.testCommands = [];
      window.addEventListener('idel-command', event => { if (event.detail.method !== 'ui.activity') window.testCommands.push(event.detail); });
      IdelWidget.setState({minutes: 720, season: 'summer', weather: 'rain'});
    });
    assert.equal(await page.locator('#clock').textContent(), '12:00');
    for (const next of ['autumn', 'summer']) {
      await page.locator('.seasons [data-season="winter"]').click();
      assert.equal(await page.locator('.seasons [data-season="winter"]').getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('.seasons button:visible').count(), 3);
      assert.equal(await page.locator('.weather button:visible').count(), 3);
      assert.equal(await page.locator('[data-weather="snow"]').count(), 1);
      await page.locator(`.seasons [data-season="${next}"]`).click();
      assert.equal(await page.locator('[data-weather="rain"]').count(), 1);
    }
    await page.locator('[data-weather="clear"]').click();
    assert.equal(await page.evaluate(() => testCommands.some(command => ['scene.setSeason', 'scene.setWeather'].includes(command.method))), false);
    await page.evaluate(() => { window.yesCommands = []; window.ue = { yes: { command: json => window.yesCommands.push(JSON.parse(json)) } }; });
    const previousCount = await page.evaluate(() => testCommands.length);
    await page.locator('[data-weather="cloudy"]').click();
    await page.locator('[data-season="winter"]').click();
    await page.locator('[data-weather="snow"]').click();
    await page.locator('[data-season="summer"]').click();
    assert.deepEqual(await page.evaluate(() => yesCommands), [{ cmd: 'weather', value: 'cloudy' }, { cmd: 'season', value: 'winter' }, { cmd: 'weather', value: 'snow' }, { cmd: 'season', value: 'summer' }, { cmd: 'weather', value: 'clear' }]);
    assert.equal(await page.locator('[data-weather="clear"]').getAttribute('aria-pressed'), 'true');
    await page.locator('[data-weather="rain"]').click();
    await page.locator('[data-season="winter"]').click();
    assert.deepEqual(await page.evaluate(() => yesCommands.slice(-2)), [{ cmd: 'season', value: 'winter' }, { cmd: 'weather', value: 'clear' }]);
    assert.equal(await page.evaluate(() => testCommands.length), previousCount);
    await page.evaluate(() => { delete window.ue; });
    await page.locator('[data-weather="snow"]').click();
    await page.locator('[data-season="autumn"]').click();
    await page.locator('#time').fill('720');
    assert.deepEqual(await page.evaluate(count => testCommands.slice(count).map(({method,params}) => ({method,params})), previousCount), [{method:'scene.setTime', params:{minutes:720, hours:12}}]);
    await page.locator('#visibility').click();
    assert.equal(await page.evaluate(() => IdelWidget.getState().hidden), true);
    await page.locator('#visibility').click();
    await page.reload({timeout: 90000});
    assert.equal(await page.locator('#welcome').isVisible(), true);
    assert.deepEqual(errors, []);
    console.log('PASS: four viewports, two-step mock registration, returning client, consent, guest, phone mask and keyboard.');
  } finally { await browser.close(); }
})();
