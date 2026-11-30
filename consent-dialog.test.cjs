const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.addInitScript(() => { window.IdelConfig = { realSession: false }; });
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href);
    await page.locator('#start').click();
    await page.locator('#phone').fill('+7 (999) 123-45-67');
    await page.getByRole('button', { name: 'Войти', exact: true }).click();
    await page.locator('#fio').fill('Иванов Иван');
    const trigger = page.getByRole('button', { name: 'Согласием на обработку персональных данных' });
    const check = page.locator('#session-consent');
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Согласие на обработку персональных данных' });
    await dialog.waitFor();
    assert.equal(await dialog.locator('h2').count(), 4);
    assert.equal(await check.isChecked(), false);
    assert.equal(await page.locator('#fio').inputValue(), 'Иванов Иван');
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'detached' });
    assert.equal(await trigger.evaluate(el => document.activeElement === el), true);
    assert.equal(await check.isChecked(), false);
    await check.check();
    await trigger.click();
    await page.getByRole('button', { name: 'Закрыть согласие' }).click();
    assert.equal(await check.isChecked(), true);
    for (const width of [375, 768, 3840]) {
      await page.setViewportSize({ width, height: width === 3840 ? 2160 : 900 });
      await trigger.click();
      const rect = await dialog.boundingBox();
      assert.ok(rect.x >= 0 && rect.x + rect.width <= width && rect.y >= 0, JSON.stringify(rect));
      await page.getByRole('button', { name: 'Закрыть согласие' }).click();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
