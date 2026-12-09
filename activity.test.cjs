const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  try {
    const page = await browser.newPage();
    const url = pathToFileURL(path.join(__dirname, 'index.html')).href;
    await page.goto(url + '?mode=unreal&panel=environment&data=standalone');
    await page.evaluate(() => { window.activity = []; window.addEventListener('idel-command', e => { if (e.detail.method === 'ui.activity') window.activity.push(e.detail); }); });
    await page.mouse.move(30, 30);
    assert.equal(await page.evaluate(() => activity.length), 0, 'hover must not reset inactivity');
    await page.mouse.down();
    assert.equal(await page.evaluate(() => activity.length), 1, 'press must report activity');
    await page.waitForTimeout(1150);
    assert.ok(await page.evaluate(() => activity.length) >= 2, 'holding a pointer must report repeatedly');
    await page.mouse.up();
    await page.waitForTimeout(1100);
    const afterRelease = await page.evaluate(() => activity.length);
    await page.waitForTimeout(1100);
    assert.equal(await page.evaluate(() => activity.length), afterRelease, 'release must stop held activity');
    await page.keyboard.press('A');
    assert.equal(await page.evaluate(() => activity.length), afterRelease + 1, 'key press must report activity');
    await page.waitForTimeout(550);
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => activity.length), afterRelease + 2, 'wheel must report activity');
    await page.waitForTimeout(550);
    await page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' })));
    assert.equal(await page.evaluate(() => activity.length), afterRelease + 2, 'synthetic input must not count');
    console.log('PASS: activity input, hold, release, hover, keyboard, wheel and synthetic events');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
