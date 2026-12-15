const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const url = pathToFileURL(path.join(__dirname,'index.html')).href + '?mode=unreal&data=standalone&panel=fourCenter';
const item = {id:1248,type:'apartment',number:'104',status:'available',apartment:{rooms:2},section:{id:151,name:'Секция 1'}};
const materials = {status:'ready',guest:true,favorites:[item],screenshots:[{id:1,url:'https://test.invalid/upload/idel-guest/photo.png'}]};
(async()=>{
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    const page = await browser.newPage({viewport:{width:1223,height:1000}});
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on('pageerror', e=>errors.push(e.message));
    await page.addInitScript(()=>{window.IdelConfig={apiBaseUrl:'https://test.invalid/api'}; window.commands=[];window.addEventListener('idel-command',e=>commands.push(e.detail));});
    let delay = false;
    await page.route('https://test.invalid/**',async route=>{
      const name = new URL(route.request().url()).pathname;
      if (delay && name.endsWith('/filters')) await new Promise(resolve=>setTimeout(resolve,1300));
      const json = name.endsWith('/filters') ? {options:{section:[]},bounds:{}} : {items:[item],meta:{hasNext:false}};
      await route.fulfill({json,headers:{'Access-Control-Allow-Origin':'*'}}).catch(()=>{});
    });
    const start = async()=>{await page.goto(url);await page.waitForFunction(()=>window.IdelPanel?.getSize());};
    const list = ()=>page.evaluate(()=>Promise.resolve(IdelWidget.setState({view:'apartments',hidden:false,apartments:{mode:'list',detailsOpen:false}})).then(()=>IdelWidget.handleMessage({method:'ui.apartments.state',params:{panel:'fourLeft',view:'apartments',apartments:{mode:'list',detailsOpen:false}}})));
    const saved = ()=>page.evaluate(m=>{IdelApartments.setMaterials(m);return IdelWidget.setState({view:'saved',hidden:false});},materials);
    const check = async selector=>{
      await page.locator(selector).waitFor();
      await page.waitForFunction(()=>IdelPanel.getSize().visible);
      assert.equal(await page.locator('.apt-list,.saved-panel').count(),1);
    };
    await start();
    await page.evaluate(m=>IdelWidget.setState({materials:{...m,favorites:[],screenshots:[]}}),materials);
    await list();await check('.apt-list');
    await page.locator('.apt-list-favorite').first().click();
    assert.ok(await page.evaluate(()=>commands.some(c=>c.params.favoriteChange?.id===1248)));
    await page.evaluate(m=>IdelWidget.setState({materials:m}),materials);
    await saved();await check('.saved-panel');
    await start();await saved();await page.locator('.saved-close').click();
    await list();await check('.apt-list');
    console.log('Both normal orders passed');
    await page.evaluate(m=>IdelWidget.handleMessage({method:'ui.apartments.state',params:{panel:'fourFullscreen',view:'apartments',apartments:{mode:'facade'},materials:m}}),materials);
    assert.equal(await page.locator('.apt-list').count(),1,'owner refresh must preserve list');
    const sent = [];
    page.on('console', msg => {
      if (msg.text().startsWith('IDEL:{')) sent.push(JSON.parse(msg.text().slice(5)));
    });
    async function closePanel(selector, view) {
      sent.length = 0;
      await page.locator(selector).click();
      await page.waitForFunction(()=>!IdelPanel.getSize().visible);
      if (view === 'apartments') assert.ok(!sent.some(m=>m.method==='ui.apartments.state' && m.params.apartments?.mode==='list'));
      assert.deepEqual(sent.filter(m=>m.method==='ui.panel.close').map(m=>m.params), [{panel:'fourCenter',view}]);
    }
    await closePanel('.apt-list-close','apartments');
    await saved(); await check('.saved-panel');
    await closePanel('.saved-close','saved');
    await page.evaluate(()=>IdelWidget.setState({view:'gallery',hidden:false}));
    await closePanel('[aria-label="Закрыть галерею"]','gallery');
    await list(); await check('.apt-list');
    await closePanel('.apt-list-close','apartments');
    await page.goto(url.replace('fourCenter','fourLeft'));
    await page.waitForFunction(()=>window.IdelWidget);
    await page.evaluate(()=>IdelWidget.setState({view:'apartments',apartments:{mode:'list'}}));
    assert.equal(await page.evaluate(()=>IdelWidget.getState().apartments.mode),'list');
    assert.equal(await page.evaluate(()=>window.IdelApartments.returnToFacade()),true);
    assert.equal(await page.evaluate(()=>IdelWidget.getState().apartments.mode),'facade');
    await page.locator('[data-apartment-mode="list"]').click();
    await page.locator('[data-apartment-mode="list"]').click();
    const packets = await page.evaluate(()=>commands.filter(m=>m.method==='ui.center.list'));
    assert.equal(packets.length,2);
    await page.locator('[data-apartment-mode="facade"]').click();
    assert.ok(await page.evaluate(()=>commands.some(m=>m.method==='ui.center.leaveList')));
    await start();
    for (const packet of packets) {
      await page.evaluate(()=>IdelWidget.setState({view:'gallery',hidden:false}));
      await page.locator('.gallery-panel').waitFor();
      sent.length=0;
      await page.evaluate(p=>window.IdelWidget.handleMessage(p),packet);
      await check('.apt-list');
      assert.ok(sent.some(m=>m.method==='ui.center.ready.ApartmentList'));
      await closePanel('.apt-list-close','apartments');
    }
    console.log('fourLeft clicks → gallery to list → close passed');
    await start();delay=true;
    const pending = list();
    await page.locator('.apt-list').waitFor({timeout:800});
    await closePanel('.apt-list-close','apartments');
    const before = Date.now();
    await page.evaluate(m=>{IdelApartments.setMaterials(m); IdelWidget.setState({view:'saved',hidden:false});}, materials);
    await page.locator('.saved-panel').waitFor();
    const elapsed = Date.now()-before;
    console.log('Saved visible after',elapsed,'ms with 1300ms filter delay');
    await pending;await check('.saved-panel');
    assert.ok(elapsed < 800,'Saved blocked by list filters');
    await closePanel('.saved-close','saved');
    await list();await check('.apt-list');
    await start();
    const interrupted = list();
    await page.locator('.apt-list').waitFor({timeout:800});
    await saved();await interrupted;await check('.saved-panel');
    delay=false;
    await start();
    const modes = {saved:'Saved',gallery:'Gallery',apartments:'ApartmentList'};
    const selectors = {saved:'.saved-close',gallery:'[aria-label="Закрыть галерею"]',apartments:'.apt-list-close'};
    const open = {saved, apartments:list, gallery:()=>page.evaluate(()=>IdelWidget.setState({view:'gallery',hidden:false}))};
    for (const view of ['saved','gallery','apartments','saved','apartments','gallery','saved']) {
      sent.length=0;
      await open[view]();
      await page.locator(selectors[view]).waitFor();
      assert.equal(await page.locator('.apt-list,.saved-panel,.gallery-panel').count(),1);
      assert.deepEqual(sent.filter(m=>m.method.startsWith('ui.center.ready.')).map(m=>m.method),['ui.center.ready.'+modes[view]]);
      await closePanel(selectors[view],view);
      if (view==='gallery') await page.evaluate(()=>IdelWidget.setState({view:'home',hidden:false}));
    }
    sent.length=0;
    await page.evaluate(()=>Promise.all(['gallery','saved','gallery'].map(view=>IdelWidget.setState({view,hidden:false}))));
    await page.locator('.gallery-panel').waitFor();
    assert.deepEqual(sent.filter(m=>m.method.startsWith('ui.center.ready.')).map(m=>m.method),['ui.center.ready.Gallery']);
    console.log('Six transitions and rapid replacement passed');
    for (const guest of [false,true]) {
      await start();
      await page.evaluate(m=>IdelApartments.setMaterials(m),{...materials,guest});
      const direct = {...open,saved:()=>page.evaluate(()=>IdelWidget.setState({view:'saved',hidden:false}))};
      for (const view of ['saved','gallery','apartments','saved','apartments','gallery','saved']) {
        await direct[view]();
        await page.locator(selectors[view]).waitFor();
        assert.equal(await page.locator('.apt-list,.saved-panel,.gallery-panel').count(),1);
      }
      await closePanel('.saved-close','saved');
      for (const view of ['apartments','saved','gallery']) {
        await direct[view]();
        await closePanel(selectors[view],view);
      }
      console.log('Direct transitions and close passed, guest:',guest);
    }
    assert.deepEqual(errors,[]);
    console.log('Late owner packet and interrupted list load passed');
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
