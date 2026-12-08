const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({headless:true, channel:'chrome'});
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => { window.IdelConfig = { realSession: false }; });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const base = pathToFileURL(path.join(__dirname, 'index.html')).href;
    for (const [panel, width, height, selector, action, method] of [
      ['environment',297,312,'.top','[data-season="winter"]',null],
      ['toolbar',294,106,'.bottom','[data-action="scene.home"]','scene.home'],
      ['compass',56,64,'.compass','.compass','scene.resetNorth'],
      ['exit',96,100,'.session-exit-button','.session-exit-button','ui.session.end'],
    ]) {
      await page.setViewportSize({width,height});
      await page.goto(base + '?data=standalone&mode=unreal&panel=' + panel,{timeout:90000});
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => { window.panelCommands = []; window.yesCommands = []; window.ue = { yes: { command: json => window.yesCommands.push(JSON.parse(json)) } }; window.addEventListener('idel-command', event => { window.lastCommand = event.detail; window.panelCommands.push(event.detail); }); });
      assert.equal(await page.locator('#welcome').isVisible(),false);
      assert.equal(await page.locator(selector).isVisible(),true);
      const box = await page.locator(selector).boundingBox();
      assert.ok(box.x >= 0 && box.y >= 0 && box.x+box.width <= width && box.y+box.height <= height, JSON.stringify(box));
      assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor),'rgba(0, 0, 0, 0)');
      await page.locator(action).click();
      if (method) assert.equal(await page.evaluate(method => panelCommands.some(c => c.method === method), method),true);
      else assert.deepEqual(await page.evaluate(() => yesCommands.at(-1)), {cmd:'season', value:'winter'});
      if (panel === 'toolbar') assert.equal(await page.evaluate(() => panelCommands.find(c => c.method === 'ui.presentation.state')?.params.view),'home');
      if (panel === 'environment') {
        await page.evaluate(() => { window.yesCommands.length = 0; });
        const slider = await page.locator('#time').boundingBox();
        await page.mouse.move(slider.x + slider.width * .3, slider.y + slider.height / 2);
        await page.mouse.down();
        await page.mouse.move(slider.x + slider.width * .7, slider.y + slider.height / 2, {steps: 8});
        const commands = await page.evaluate(() => window.panelCommands.filter(command => command.method === 'scene.setTime'));
        assert.ok(commands.length > 1, 'Time commands must arrive before mouse release');
        for (const command of commands) {
          assert.ok(command.params.minutes >= 0 && command.params.minutes < 1440);
          assert.equal(command.params.hours, command.params.minutes / 60);
        }
        assert.equal(commands.at(-1).params.minutes, Number(await page.locator('#time').inputValue()));
        assert.equal(await page.evaluate(() => yesCommands.some(command => command.cmd === 'time')), false);
        await page.mouse.up();
        assert.equal(await page.evaluate(() => window.panelCommands.filter(command => command.method === 'scene.setTime').length), commands.length, 'Release must not duplicate the last command');
      }
      await page.screenshot({path:path.join(__dirname,`preview-panel-${panel}.png`)});
    }
    await page.setViewportSize({width:1920,height:1080});
    await page.goto(base+'?data=standalone&mode=unreal&panel=session',{timeout:90000});
    await page.locator('#start').click();
    await page.locator('#guest').click();
    assert.equal(await page.locator('#presentation').isVisible(),false);
    assert.equal(await page.evaluate(() => IdelSession.getState().mode),'guest');
    await page.evaluate(() => IdelSession.reset());
    assert.equal(await page.locator('#welcome').isVisible(),true);
    assert.deepEqual(errors,[]);
    console.log('PASS: isolated panels, bounds, transparency, commands, session-only entry/reset.');
  } finally { await browser.close(); }
})();
