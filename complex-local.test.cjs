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
      await page.addInitScript(() => { window.IdelConfig = { realSession: false }; });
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
      await page.waitForFunction(expected => performance.getEntriesByType('resource').some(x => x.name.includes(`/api/presentation/gallery?residentialComplex=${expected}`)), id);
      assert.equal(calls.filter(url => url.pathname === '/api/presentation/gallery').length, 1, 'session prefetches selected gallery before opening');
      await page.locator('[data-action="ui.gallery"]').click();
      await page.locator('.gallery-panel').waitFor();
      await page.waitForTimeout(100);
      assert.equal(calls.filter(url => url.pathname === '/api/presentation/gallery').length, 1, 'opening reuses the prefetched gallery');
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
    const gallery = await browser.newPage();
    await gallery.addInitScript(() => { window.IdelConfig = { galleryApi: false }; });
    const galleryCalls = [];
    await gallery.route('**/api/**', async route => {
      const url = new URL(route.request().url());
      if (url.pathname === '/api/presentation/gallery') {
        const id = url.searchParams.get('residentialComplex'); galleryCalls.push(id);
        if (id === '1947') await new Promise(resolve => setTimeout(resolve, 600));
        return route.fulfill({ json: { items: [{ id: Number(id), title: `ЖК ${id}`, image: '/upload/a.jpg', detailImage: '/upload/b.jpg', sort: 1 }] }, headers: { 'Access-Control-Allow-Origin': '*' } });
      }
      return route.fulfill({ json: { items: [], meta: { total: 0, hasNext: false } }, headers: { 'Access-Control-Allow-Origin': '*' } });
    });
    await gallery.goto(`${base}?mode=unreal&panel=gallery&data=standalone`);
    await gallery.waitForFunction(() => !!window.IdelWidget);
    await gallery.evaluate(() => window.IdelWidget.setState({selectedComplexId:'1947'}));
    await gallery.locator('[role=status][aria-label="Загрузка галереи"]').waitFor();
    await gallery.evaluate(() => window.IdelWidget.setState({selectedComplexId:'1948'}));
    await gallery.waitForFunction(() => document.querySelector('.gallery-grid img')?.alt === 'ЖК 1948');
    await gallery.waitForTimeout(800);
    assert.equal(await gallery.locator('.gallery-grid img').getAttribute('alt'), 'ЖК 1948');
    assert.deepEqual(galleryCalls, ['1947', '1948']);
    await gallery.close();
    const omega = await browser.newPage();
    const omegaRequests = [];
    await omega.route('**/api/**', route => {
      const url = new URL(route.request().url());
      if (url.pathname === '/api/presentation/gallery') omegaRequests.push(url.searchParams.get('residentialComplex'));
      return route.fulfill({ json: { items: url.pathname === '/api/presentation/gallery' ? [{ id: 1, title: 'Омега', image: '/upload/a.jpg', detailImage: '/upload/b.jpg' }] : [], meta: { total: 0, hasNext: false } }, headers: { 'Access-Control-Allow-Origin': '*' } });
    });
    await omega.goto(`${base}?project=omega&mode=unreal&panel=gallery&data=standalone`);
    await omega.waitForFunction(() => !!window.IdelWidget);
    await omega.evaluate(() => window.IdelWidget.setState({selectedComplexId:'1947'}));
    await omega.waitForFunction(() => document.querySelector('.gallery-grid img')?.alt === 'Омега');
    assert.deepEqual(omegaRequests, ['1947'], 'Omega gallery must retain the selected complex ID');
    await omega.close();
    console.log('PASS local startup: preload, two complexes, single complex, scoped presentation');
  } finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); process.exitCode = 1; });
