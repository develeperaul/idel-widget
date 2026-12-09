const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const server = http.createServer((req, res) => {
    const name = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html';
    const file = path.resolve(__dirname, name);
    if (!file.startsWith(__dirname + path.sep)) return res.writeHead(403).end();
    res.setHeader('Content-Type', ({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).on('error', () => res.writeHead(404).end()).pipe(res);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    const context = await browser.newContext();
    await context.addInitScript(() => { window.IdelConfig = { complexSelectionEnabled: true, scopeRequestsByComplex: true }; });
    const calls = [];
    await context.route('**/api/**', async route => {
      const url = new URL(route.request().url());
      const p = url.pathname;
      calls.push(url);
      if (p === '/api/complexes') await new Promise(resolve => setTimeout(resolve, 800));
      const body = p === '/api/presentation/chapters' ? {items:[{chapter:'project',name:'ЖК '+url.searchParams.get('residentialComplex')}]} : p === '/api/complexes' ? {items:[{id:1947,name:'Альфа',logo:'/upload/alpha.svg',developerLogo:'/upload/developer.svg'},{id:1948,name:'Омега',logo:'/upload/omega.svg',developerLogo:'/upload/developer.svg'}]} : p === '/api/properties/filters' ? {options:{},bounds:{}} : {items:[],meta:{total:0,hasNext:false}};
      return route.fulfill({json:body,headers:{'Access-Control-Allow-Origin':'*'}});
    });
    const owner=await context.newPage(), env=await context.newPage();
    env.on('console', async msg => {
      if (!msg.text().startsWith('IDEL:')) return;
      let packet; try { packet=JSON.parse(msg.text().slice(5)); } catch { return; }
      if (packet.method==='data.request') await owner.evaluate(p=>window.IdelData?.handleRequest(p),packet.params).catch(()=>{});
    });
    owner.on('console', async msg => {
      if (!msg.text().startsWith('IDEL:')) return;
      let packet; try { packet=JSON.parse(msg.text().slice(5)); } catch { return; }
      if (packet.method==='data.response') await env.evaluate(p=>window.IdelData?.receive(p),packet.params).catch(()=>{});
    });
    const base=`http://127.0.0.1:${server.address().port}/`;
    await owner.goto(base+'?mode=unreal&panel=session');
    await owner.waitForFunction(()=>window.IdelWidget && window.IdelData);
    assert.equal(await owner.locator('.welcome-logo img').count(), 0, 'loading must not show Idel fallback');
    assert.equal(await owner.locator('img.welcome-logo').count(), 0, 'Idel SVG must not appear');
    await owner.waitForFunction(()=>document.querySelector('.welcome-logo img')?.src.endsWith('/upload/developer.svg'));
    assert.equal(await owner.locator('.welcome-logo-card').count(), 1);
    await env.goto(base+'?mode=unreal&panel=environment');
    await env.waitForFunction(()=>window.IdelWidget && window.IdelData);
    assert.equal(await env.locator('.project span').textContent(),'');
    const waiting = env.evaluate(() => window.IdelData.read('presentation/chapters'));
    await new Promise(resolve => setTimeout(resolve, 300));
    assert.ok(!calls.some(url => url.pathname === '/api/presentation/chapters'), 'chapters must wait for selection');
    await owner.locator('#start').click();
    await owner.locator('.complex-card').filter({hasText:'Омега'}).getByRole('button',{name:'Выбрать ЖК'}).click();
    await owner.waitForFunction(()=>window.IdelWidget.getState().selectedComplexId==='1948');
    assert.equal((await waiting).items[0].name, 'ЖК 1948');
    assert.ok(calls.some(url => url.pathname==='/api/presentation/chapters' && url.searchParams.get('residentialComplex')==='1948'));
    await env.evaluate(() => window.IdelData.read('presentation/gallery'));
    assert.ok(calls.some(url => url.pathname==='/api/presentation/gallery' && url.searchParams.get('residentialComplex')==='1948'));
    await env.evaluate(() => window.IdelData.read('properties?type=apartment&limit=1&residentialComplex=1947'));
    await env.evaluate(() => window.IdelData.read('properties/filters?type=apartment'));
    await env.evaluate(() => window.IdelData.read('sections'));
    for (const resource of ['/api/properties','/api/properties/filters','/api/sections']) assert.ok(calls.some(url => url.pathname===resource && url.searchParams.get('residentialComplex')==='1948'), `${resource} must use owner selection`);
    await env.waitForFunction(()=>document.querySelector('.project span')?.textContent==='Омега',{timeout:15000});
    assert.ok((await env.locator('.project .complex-logo').getAttribute('src')).endsWith('/upload/omega.svg'));
    assert.ok((await env.locator('.logo .developer-logo').getAttribute('src')).endsWith('/upload/developer.svg'));
    await owner.evaluate(()=>window.IdelWidget.setState({selectedComplexId:'1947'}));
    await env.waitForFunction(()=>document.querySelector('.project span')?.textContent==='Альфа',{timeout:15000});
    const second = await env.evaluate(() => window.IdelData.read('presentation/chapters'));
    assert.equal(second.items[0].name, 'ЖК 1947', 'old cached chapters must not leak');
    await env.evaluate(() => window.IdelData.read('properties?type=apartment&limit=1'));
    assert.ok(calls.some(url => url.pathname==='/api/properties' && url.searchParams.get('residentialComplex')==='1947'), 'catalog must change with the selected complex');
    await env.evaluate(() => window.IdelData.read('presentation/objects?chapter=project&residentialComplex=1948'));
    assert.ok(calls.some(url => url.pathname==='/api/presentation/objects' && url.searchParams.get('residentialComplex')==='1947'));
    assert.ok(!calls.some(url => url.pathname.startsWith('/api/presentation/') && !url.searchParams.has('residentialComplex')));
    assert.ok((await env.locator('.project .complex-logo').getAttribute('src')).endsWith('/upload/alpha.svg'));
    console.log('PASS Unreal bridge: selection, logos, scoped presentation requests and switching');
  } finally { await browser.close(); await new Promise(resolve=>server.close(resolve)); }
})().catch(error=>{console.error(error);process.exitCode=1});
