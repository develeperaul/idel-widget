const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const server = http.createServer((request, response) => {
    const relative = new URL(request.url, 'http://localhost').pathname.replace(/^\//, '') || 'index.html';
    const filename = path.resolve(__dirname, relative);
    if (!filename.startsWith(__dirname + path.sep)) { response.writeHead(403).end(); return; }
    const types = { '.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.svg':'image/svg+xml' };
    response.setHeader('Content-Type', types[path.extname(filename)] || 'application/octet-stream');
    fs.createReadStream(filename).on('error', () => response.writeHead(404).end()).pipe(response);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`;
  try {
    for (const id of ['1947', '1948']) {
      const page = await browser.newPage();
      const calls = [];
      await page.route('**/api/**', route => {
        const url = new URL(route.request().url()); calls.push(url);
        let body = { items: [], meta: { total: 0, hasNext: false } };
        if (url.pathname === '/api/complexes') body = { items: [{ id: 1947, name: 'Идель', logo: '/upload/idel.png', developerLogo: '/upload/developer-1.png' }, { id: 1948, name: 'Второй ЖК', logo: '/upload/second.png', developerLogo: '/upload/developer-2.png' }] };
        if (url.pathname === '/api/properties/filters') body = { options: {}, bounds: {} };
        route.fulfill({ json: body, headers: { 'Access-Control-Allow-Origin': '*' } });
      });
      await page.goto(base);
      await page.waitForFunction(() => !!window.IdelWidget?.openComplexSelection);
      await page.waitForFunction(() => performance.getEntriesByType('resource').some(x => x.name.includes('/api/complexes')));
      assert.equal(await page.locator('.complex-selection').count(), 0, 'selection must wait for start');
      await page.locator('#start').click();
      const card = page.locator('.complex-card').filter({ hasText: id === '1947' ? 'Идель' : 'Второй ЖК' });
      await card.getByRole('button', { name: 'Выбрать ЖК' }).click();
      await page.waitForFunction(expected => window.IdelWidget.getState().selectedComplexId === expected, id);
      await page.locator('#guest').click();
      assert.equal(await page.locator('.project span').textContent(), id === '1947' ? 'Идель' : 'Второй ЖК');
      assert.ok((await page.locator('.project .complex-logo').getAttribute('src')).endsWith(id === '1947' ? '/upload/idel.png' : '/upload/second.png'));
      assert.ok((await page.locator('.logo .developer-logo').getAttribute('src')).endsWith(id === '1947' ? '/upload/developer-1.png' : '/upload/developer-2.png'));
      await page.waitForTimeout(500);
      assert.ok(calls.some(url => url.pathname === '/api/presentation/chapters' && url.searchParams.get('residentialComplex') === id), 'selected complex must scope presentation requests');
      assert.ok(!calls.some(url => url.searchParams.has('residentialComplex') && url.searchParams.get('residentialComplex') !== id), 'other complex must not be requested');
      assert.ok(calls.filter(url => url.pathname.startsWith('/api/properties')).every(url => url.searchParams.get('residentialComplex') === id), 'catalogue requests must use the selected complex');
      await page.close();
    }
    const page = await browser.newPage();
    await page.route('**/api/**', route => route.fulfill({ json: new URL(route.request().url()).pathname === '/api/complexes' ? {items:[{id:1947,name:'Идель'}]} : {items:[],meta:{total:0,hasNext:false}}, headers:{'Access-Control-Allow-Origin':'*'} }));
    await page.goto(base);
    await page.waitForFunction(() => !!window.IdelWidget);
    await page.locator('#start').click();
    await page.waitForFunction(() => window.IdelWidget.getState().selectedComplexId === '1947');
    assert.equal(await page.locator('.complex-selection').count(), 0, 'single complex skips selection');
    await page.close();
    const isolated = await browser.newPage();
    await isolated.route('**/api/**', route => route.fulfill({ json: new URL(route.request().url()).pathname === '/api/complexes' ? {items:[{id:1948,name:'Второй ЖК',logo:'/upload/second.png',developerLogo:'/upload/developer-2.png'}]} : {items:[],meta:{total:0,hasNext:false}}, headers:{'Access-Control-Allow-Origin':'*'} }));
    await isolated.goto(`${base}?mode=unreal&panel=environment&data=standalone`);
    await isolated.waitForFunction(() => !!window.IdelWidget);
    await isolated.evaluate(() => window.IdelWidget.setState({selectedComplexId:'1948'}));
    await isolated.waitForFunction(() => document.querySelector('.project span')?.textContent === 'Второй ЖК');
    assert.ok((await isolated.locator('.logo .developer-logo').getAttribute('src')).endsWith('/upload/developer-2.png'));
    await isolated.close();
    console.log('PASS local startup: preload, two complexes, single complex, scoped presentation');
  } finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); process.exitCode = 1; });
