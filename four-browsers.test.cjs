const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs');
const out=path.resolve(__dirname,'../output/four-browsers-2026-10-26');fs.mkdirSync(out,{recursive:true});
const item={id:1,type:'apartment',number:'101',area:48,price:12000000,status:'available',floor:3,section:{id:151,name:'Секция 1'},residentialComplex:{name:'Идель'},apartment:{rooms:1,planImage:null,totalFloors:21},features:[]};
const floorsFixture = Array.from({ length: 12 }, (_, index) => ({
 ...item, id: index + 1, number: String(101 + index), floor: 4 - Math.floor(index / 3),
}));
const longFloors = Array.from({ length: 21 }, (_, index) => ({
 ...item, id: 100 + index, floor: index + 1, section: { id: 152, name: 'Секция 2' },
}));
const visualOutput = path.resolve(__dirname, '../output/figma-validation');
fs.mkdirSync(visualOutput, { recursive: true });
const profiles={fourLeft:[426,900],fourNavigation:[910,180],fourFullscreen:[1920,1080],fourCenter:[1223,1000]};
(async()=>{const browser=await chromium.launch({headless:true,channel:'chrome'}),errors=[],pages={};try{
 for(const [panel,[width,height]] of Object.entries(profiles)){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:panel==='fourLeft'?2:1});pages[panel]=p;p.on('pageerror',e=>errors.push(panel+':'+e.message));
  await p.addInitScript(()=>{window.IdelConfig={realSession:false};window.commands=[];window.addEventListener('idel-command',e=>commands.push(e.detail));});
  await p.route('**/api/**',r=>{const u=new URL(r.request().url());let data={items:[]};
   if(u.pathname.endsWith('/filters'))data={options:{section:[{value:151,label:'Секция 1'},{value:152,label:'Секция 2'}],rooms:[{value:1,label:'1К'}],features:[]},bounds:{floor:{min:1,max:30},area:{min:48,max:345},price:{min:42000000,max:84000000}}};
   else if(u.pathname.includes('/properties/apartment/'))data={item};
   else if(u.pathname.endsWith('/properties'))data={items:u.searchParams.get('section') === '152' ? longFloors : floorsFixture,meta:{hasNext:false}};
   else if(u.pathname.endsWith('/presentation/chapters'))data={items:[{id:132,chapter:'CAM_LOC',cameraCoordinates:'000',name:'Локация'},{id:133,chapter:'CAM_PROJECT',cameraCoordinates:'111',name:'О проекте'}]};
   else if(u.pathname.endsWith('/sections')||u.searchParams.get('chapter')==='CAM_PROJECT')data={items:[{id:1,target:'section-1',name:'Секция 1',description:['Описание секции'],cameraCoordinates:'222'}]};
   return r.fulfill({json:data});
  });
  await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href+'?mode=unreal&data=standalone&panel='+panel);
  await p.waitForFunction(()=>IdelPanel?.getSize());await p.evaluate(()=>document.fonts.ready);
 }
 const left=pages.fourLeft,nav=pages.fourNavigation,full=pages.fourFullscreen,center=pages.fourCenter;
 await nav.evaluate(()=>IdelWidget.openNavigation());
 assert.ok(await nav.evaluate(()=>commands.some(c=>c.method==='scene.requestPresentationCamera'&&c.params.chapter==='CAM_LOC'&&c.params.cameraCoordinates==='000')));
 const categoryRows=await nav.locator('.location-category').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().top));
 assert.ok(categoryRows.every(top=>Math.abs(top-categoryRows[0])<1),'location categories must remain in one row');
 assert.equal(await left.locator('.top').count(),1);assert.equal(await left.locator('.bottom,.location-controls,.session-exit-button,.apartment-details,.saved-panel').count(),0);
 await left.waitForFunction(()=>IdelPanel.getSize().width===297);
 const weatherOnly=await left.evaluate(()=>IdelPanel.getSize());
 await left.evaluate(()=>IdelWidget.setState({view:'CAM_PROJECT',title:'Секция 1',description:['Описание секции'],target:'section-1',visible:true}));
 await left.locator('.description-with-view').waitFor();await left.waitForFunction(h=>IdelPanel.getSize().height>h,weatherOnly.height);
 assert.equal(await left.locator('.apartment-filters,.apt-floor-nav').count(),0);
 await left.evaluate(()=>IdelWidget.setState({view:'apartments',apartments:{mode:'facade',filters:{section:null,floorFrom:1,floorTo:30}}}));
 await left.locator('.apartment-filters').waitFor();assert.equal(await left.locator('.description-with-view,.apt-floor-nav').count(),0);
 const expectLeftResize = async (width, after) => {
  await left.waitForFunction(({ width, after }) => commands.slice(after).some(
   ({ method, params }) => method === 'ui.panel.resize' && params.panel === 'fourLeft' && params.width === width,
  ), { width, after });
  const size = await left.evaluate(() => IdelPanel.getSize());
  assert.equal(size.width, width);
  assert.equal(size.umgWidth, width);
  assert.equal(size.visible, true);
  assert.equal(size.modal, false);
  const top = await left.locator('.top').boundingBox();
  assert.equal(size.height, Math.ceil(top.y + top.height - .01));
  assert.equal(size.umgHeight, size.height);
  console.log('fourLeft resize', JSON.stringify(size));
  return size;
 };
 const commandCount = () => left.evaluate(() => commands.length);
 const filterSlider = left.getByRole('slider', { name: 'Этаж: нижняя граница' });
 const sliderBefore = await filterSlider.boundingBox();
 assert.equal(await filterSlider.evaluate(node => getComputedStyle(node).appearance), 'none');
 const beforeOpen = await commandCount();
 await left.locator('.apt-sections button').first().click();await left.locator('.apt-floor-nav').waitFor();
 await expectLeftResize(422, beforeOpen);
 const env=await left.locator('.environment').boundingBox(),filters=await left.locator('.apartment-filters').boundingBox(),floors=await left.locator('.apt-floor-nav').boundingBox();
 assert.equal(filters.width,297);assert.ok(Math.abs(floors.x-filters.x-filters.width-4)<1);assert.ok(Math.abs(floors.y-filters.y)<1);assert.ok(filters.y>=env.y+env.height);
 assert.deepEqual(await filterSlider.boundingBox(), sliderBefore);
 const selector = left.locator('.apt-floor-nav');
 const floorButtons = selector.locator('.vertical-selector-option');
 await floorButtons.nth(1).click();
 await selector.getByRole('button', { name: 'Этаж: ниже' }).click();
 assert.equal(await left.evaluate(() => IdelWidget.getState().apartments.floorView), 2);
 assert.ok(await left.evaluate(() => commands.some(c => c.method === 'scene.apartments.floor' && c.params.floor === 2 && c.params.items.length === 3)));
 const dimensions = await selector.evaluate(node => {
  const root = node.getBoundingClientRect();
  const relative = query => {
   const { x, y, width, height } = node.querySelector(query).getBoundingClientRect();
   return [x - root.x, y - root.y, width, height];
  };
  return {
   main: relative('.vertical-selector-main'), wing: relative('.vertical-selector-collapse'),
   up: relative('.vertical-selector-arrow'), first: relative('.vertical-selector-option'),
   down: relative('.vertical-selector-arrow:last-child'), badge: relative('.vertical-selector-option small'),
  };
 });
 for (const [name, expected] of Object.entries({
  main: [0, 0, 88, 546], wing: [88, 0, 33, 48], up: [20, 51.5, 48, 48], first: [20, 183.75, 48, 48],
  down: [20, 478, 48, 48], badge: [54, 181.75, 16, 16],
 })) {
  assert.ok(dimensions[name].every((value, index) => Math.abs(value - expected[index]) <= 1),
   `${name}: ${dimensions[name]} vs Figma ${expected}`);
 }
 await left.mouse.move(0, 0);
 await selector.screenshot({ path: path.join(visualOutput, 'verified-floor-selector.png'), omitBackground: true });
 const beforeClose = await commandCount();
 await selector.locator('.vertical-selector-collapse button').click();
 await selector.waitFor({ state: 'detached' });
 const compactLeft = await expectLeftResize(297, beforeClose);
 await left.setViewportSize({ width: compactLeft.pixelWidth, height: compactLeft.pixelHeight });
 assert.deepEqual(await left.evaluate(() => {
  const { mode, floorView, filters } = IdelWidget.getState().apartments;
  return { mode, floorView, section: filters.section, floorFrom: filters.floorFrom, floorTo: filters.floorTo };
 }), { mode: 'facade', floorView: null, section: 151, floorFrom: 1, floorTo: 30 });
 for (let cycle = 0; cycle < 2; cycle++) {
  const beforeReopen = await commandCount();
  await left.locator('[data-apartment-mode=floors]').click();
  const expanded = await expectLeftResize(422, beforeReopen);
  await left.setViewportSize({ width: expanded.pixelWidth, height: expanded.pixelHeight });
  await selector.waitFor();
  if (cycle === 0) {
   const beforeCollapse = await commandCount();
   await selector.locator('.vertical-selector-collapse button').click();
   const compact = await expectLeftResize(297, beforeCollapse);
   await left.setViewportSize({ width: compact.pixelWidth, height: compact.pixelHeight });
  }
 }
 await left.evaluate(()=>{window.yesCommands=[];window.ue={yes:{command:json=>window.yesCommands.push(JSON.parse(json))}}});
 await left.locator('[data-weather=rain]').click();assert.deepEqual(await left.evaluate(()=>yesCommands.at(-1)),{cmd:'weather',value:'rain'});
 const stable=await left.evaluate(()=>commands.filter(c=>c.method==='ui.panel.resize').length);await left.waitForTimeout(250);assert.equal(await left.evaluate(()=>commands.filter(c=>c.method==='ui.panel.resize').length),stable,'resize must settle');
 await left.screenshot({path:path.join(out,'left-floors.png'),omitBackground:true});
 for(const [width,height,scale] of [[426,900,1],[568,1200,4/3],[852,1800,2],[320,650,1],[390,750,1]]){
  await left.setViewportSize({width,height});await left.evaluate(v=>IdelPanel.setConstraints(v),{scale,maxWidth:width/scale,maxHeight:height/scale});
  await left.waitForFunction(s=>Math.abs(IdelLayout.getState().scale-s)<.001,scale);
  await left.waitForTimeout(60);
  const b=await left.locator('.top').boundingBox(),e=await left.locator('.environment').boundingBox(),f=await left.locator('.apartment-filters').boundingBox();
  assert.ok(b.width<=width+1&&b.height<=height+1,'left bounds '+JSON.stringify({b,width,height}));assert.ok(e.width<=f.width+1,'weather must fit the filter column');
  await left.locator('.seasons [data-season=winter]').click();
  assert.equal(await left.locator('.weather button:visible').count(), 3);
  assert.equal(await left.locator('[data-weather=snow]').count(), 1);
  const winter = await left.locator('.weather').boundingBox();
  const seasons = await left.locator('.seasons').boundingBox();
  assert.ok(Math.abs(winter.width - seasons.width) <= 1);
  if (width === 426) {
   const card = await left.locator('.environment').boundingBox();
   assert.ok(Math.abs(card.width - 293.5) <= 1 && Math.abs(card.height - 186) <= 1);
   assert.ok(Math.abs(winter.y - seasons.y - seasons.height - 6) <= 1);
   assert.ok(Math.abs(seasons.y - card.y - 80) <= 1);
   await left.mouse.move(0, 0);
   await left.locator('.environment').screenshot({ path: path.join(visualOutput, 'verified-winter.png'), omitBackground: true });
  }
  await left.locator('.seasons [data-season=autumn]').click();
  assert.equal(await left.locator('[data-weather=rain]').count(), 1);
 }
 await left.locator('.apt-sections button').nth(1).click();
 await floorButtons.nth(20).waitFor();
 await floorButtons.last().click();
 assert.equal(await left.evaluate(() => IdelWidget.getState().apartments.floorView), 1);
 await floorButtons.first().click();
 assert.equal(await left.evaluate(() => IdelWidget.getState().apartments.floorView), 21);
 const gaps = await selector.evaluate(node => {
  const [up, down] = node.querySelectorAll('.vertical-selector-arrow');
  const options = node.querySelector('.vertical-selector-options').getBoundingClientRect();
  return [options.top - up.getBoundingClientRect().bottom, down.getBoundingClientRect().top - options.bottom];
 });
 assert.ok(gaps.every(gap => gap >= 7.5), `long list must stay clear of both arrows: ${gaps}`);
 await left.mouse.move(0, 0);
 await selector.screenshot({ path: path.join(visualOutput, 'verified-long-floor-selector.png'), omitBackground: true });
 await left.screenshot({path:path.join(out,'left-narrow.png'),omitBackground:true});
 await left.evaluate(()=>IdelPanel.setViewport({width:1920,height:1080,dpiScale:1.5}));await left.waitForFunction(()=>Math.abs(IdelPanel.getSize().umgWidth-IdelPanel.getSize().width/1.5)<.01);assert.equal(await left.evaluate(()=>IdelPanel.setViewport({width:0,height:1080})),false);
 await left.setViewportSize({width:390,height:844});await left.evaluate(()=>IdelPanel.setViewport({width:390,height:844,dpiScale:1}));await left.waitForFunction(()=>IdelPanel.getSize().width<=358&&IdelPanel.getSize().height<=624);
 await left.evaluate(()=>IdelWidget.setState({view:'home',visible:false}));await left.waitForFunction(()=>IdelPanel.getSize().width<=297);assert.equal(await left.locator('.apt-floor-nav,.apartment-filters,.description-with-view').count(),0);
 await left.evaluate(()=>IdelWidget.applyApartmentState({panel:'fourNavigation',view:'apartments',apartments:{mode:'facade',filters:{section:151}}}));await left.locator('.apt-floor-nav').waitFor();
 await left.evaluate(()=>IdelWidget.applyApartmentState({panel:'fourNavigation',view:'apartments',apartments:{mode:'facade',filters:{section:null}}}));await left.locator('.apt-floor-nav').waitFor({state:'detached'});
 const interior = { method: 'ui.presentation.description', params: {
  view: 'COM', target: 'lobby-fixture', title: 'Холл', description: ['Описание холла'], visible: true, interior: true,
 }};
 await left.evaluate(packet => IdelWidget.handleMessage(packet), interior);
 const views = left.locator('.interior-view-selector');
 await views.getByRole('button', { name: 'Вид 3', exact: true }).click();
 assert.deepEqual(await left.evaluate(() => commands.findLast(command => command.method === 'scene.requestInteriorView')?.params),
  { target: 'lobby-fixture', viewIndex: 3 });
 assert.equal(await views.locator('small').count(), 0);
 await views.locator('.vertical-selector-collapse button').click();
 await views.waitFor({ state: 'detached' });
 assert.equal(await left.locator('.project-description').isVisible(), true);
 await left.evaluate(packet => IdelWidget.handleMessage(packet), interior);
 await views.waitFor();
 const fullUi = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
 fullUi.on('pageerror', error => errors.push('full:' + error.message));
 await fullUi.addInitScript(() => { window.IdelConfig = { realSession: false }; });
 await fullUi.route('**/api/**', route => {
  const url = new URL(route.request().url());
  if (url.pathname.endsWith('/filters')) return route.fulfill({ json: {
   options: { section: [{ value: 151, label: 'Секция 1' }] }, bounds: {},
  } });
  if (url.pathname.endsWith('/properties')) return route.fulfill({ json: {
   items: floorsFixture, meta: { hasNext: false },
  } });
  const items = url.pathname.endsWith('/chapters')
   ? [{ id: 10, chapter: 'COM', name: 'Холлы', cameraCoordinates: 'COM' }]
   : [{ id: 11, target: 'lobby-fixture', name: 'Холл', description: ['Описание холла'] }];
  return route.fulfill({ json: { items } });
 });
 await fullUi.goto(pathToFileURL(path.join(__dirname, 'index.html')).href + '?mode=unreal');
 await fullUi.locator('#start').click();
 await fullUi.locator('#guest').click();
 assert.equal(await fullUi.evaluate(() => IdelWidget.selectObject({ chapter: 'COM', target: 'lobby-fixture' })), true);
 const fullViews = fullUi.locator('.interior-view-selector');
 await fullViews.getByRole('button', { name: 'Вид 1', exact: true }).click();
 await fullViews.locator('.vertical-selector-collapse button').click();
 await fullViews.waitFor({ state: 'detached' });
 await fullUi.locator('[data-chapter-target=lobby-fixture]').click();
 await fullViews.waitFor();
 await fullUi.mouse.move(0, 0);
 await fullViews.screenshot({ path: path.join(visualOutput, 'verified-interior-selector.png'), omitBackground: true });
 await fullUi.evaluate(() => IdelWidget.setState({ view: 'apartments', apartments: { mode: 'floors', filters: { section: 151 } } }));
 await fullUi.locator('.apt-floor-nav .vertical-selector-option').first().waitFor();
 const fullFilters = await fullUi.locator('.apartment-filters').boundingBox();
 const fullFloor = await fullUi.locator('.apt-floor-nav').boundingBox();
 assert.ok(Math.abs(fullFloor.y - fullFilters.y) <= 1 && Math.abs(fullFloor.x - fullFilters.x - fullFilters.width - 4) <= 1);
 await fullUi.close();
 await nav.locator('[data-chapter=CAM_PROJECT]').click();await nav.locator('[data-chapter-target=section-1]').click();assert.ok(await nav.evaluate(()=>commands.some(c=>c.method==='scene.requestPresentationCamera'&&c.params.cameraCoordinates==='222')));
 await nav.evaluate(()=>IdelWidget.setState({view:'apartments',apartments:{mode:'floors',filters:{section:151}}}));await nav.locator('.apt-section-switcher').waitFor();assert.equal(await nav.locator('.top,.bottom,.apt-floor-nav,.apt-list').count(),0);
 assert.equal(await full.locator('#welcome').isVisible(),true);assert.equal((await full.evaluate(()=>IdelPanel.getSize())).modal,true);
 await full.locator('#start').click();await full.locator('#guest').click();await full.waitForFunction(()=>IdelPanel.getSize().visible===false);assert.equal(await full.locator('.top,.bottom,.saved-panel,.apt-list').count(),0);
 for(let i=0;i<10;i++){
  await center.evaluate(()=>IdelWidget.setState({view:'saved',hidden:false}));await center.locator('.saved-panel').waitFor();await center.waitForFunction(()=>IdelPanel.getSize().modal);
  await center.locator('.saved-close').click();await center.waitForFunction(()=>IdelPanel.getSize().visible===false);
 }
 await center.evaluate(()=>IdelWidget.handleMessage({method:'ui.apartments',params:{mode:'list'}}));await center.locator('.apt-list').waitFor();assert.equal(await center.locator('.top,.bottom,.location-controls,.apartment-details').count(),0);
 await center.screenshot({path:path.join(out,'center-list.png'),omitBackground:true});
 await center.locator('[data-action="ui.apartment.details"]').first().click();
 await center.waitForFunction(()=>commands.filter(c=>c.method==='ui.apartments.state').at(-1)?.params.apartments.detailsOpen===true);
 const packet=await center.evaluate(()=>commands.filter(c=>c.method==='ui.apartments.state').at(-1)?.params);assert.equal(packet.apartments.detailsOpen,true);
 assert.equal(await center.locator('.apt-list').isVisible(),true,'list stays rendered behind fullscreen details');
 assert.equal(await center.locator('#presentation').evaluate(el=>el.inert),false,'center remains usable after fullscreen closes');
 assert.equal((await center.evaluate(()=>IdelPanel.getSize())).visible,true,'center reports visible while details are open');
 await full.evaluate(packet=>IdelWidget.applyApartmentState(packet),packet);await full.locator('.apartment-details').waitFor();await full.waitForFunction(()=>IdelPanel.getSize().visible);assert.equal(await full.locator('.apt-list,.saved-panel').count(),0);
 await full.screenshot({path:path.join(out,'fullscreen-details.png'),omitBackground:true});
 await full.setViewportSize({width:390,height:844});
 await full.waitForFunction(() => {
  const rect = document.querySelector('.apartment-details')?.getBoundingClientRect();
  return IdelLayout.getState().scale === 1 && rect?.width <= 390 && rect?.height <= 844;
 });
 await full.screenshot({path:path.join(out,'fullscreen-portrait.png'),omitBackground:true});
 await full.locator('.apt-details-close').click();await full.waitForFunction(()=>IdelPanel.getSize().visible===false);
 const closed=await full.evaluate(()=>commands.filter(c=>c.method==='ui.apartments.state').at(-1)?.params);assert.equal(closed.apartments.detailsOpen,false);
 await center.evaluate(packet=>IdelWidget.applyApartmentState(packet),closed);await center.locator('.apt-list').waitFor();await center.locator('.apt-list-close').click();await center.waitForFunction(()=>IdelPanel.getSize().visible===false);
 await center.evaluate(item=>IdelWidget.setState({view:'saved',materials:{favorites:[item]}}),item);await center.locator('.saved-apartment-card [data-action="ui.apartment.details"]').click();assert.ok(await center.evaluate(()=>commands.some(c=>c.method==='ui.saved.openApartment'&&c.params.id===1)));
 await center.evaluate(packet=>IdelWidget.applyApartmentState(packet),closed);assert.equal(await center.locator('.saved-panel').isVisible(),true,'card return must preserve Saved');
 for(const [width,height] of [[320,700],[900,600]]){await center.setViewportSize({width,height});await center.evaluate(v=>IdelPanel.setConstraints(v),{maxWidth:width,maxHeight:height,scale:1});await center.evaluate(()=>IdelWidget.setState({view:'saved',hidden:false}));await center.locator('.saved-panel').waitFor();const b=await center.locator('.saved-panel').boundingBox();assert.ok(b.width<=width+1&&b.height<=height+1);}
 await left.evaluate(()=>{commands=[]});await left.evaluate(()=>IdelWidget.applyApartmentState({panel:'fourCenter',view:'apartments',apartments:{mode:'facade',filters:{section:null},selectedId:null,detailsOpen:false}}));await left.waitForTimeout(100);assert.equal(await left.evaluate(()=>commands.filter(c=>c.method==='ui.apartments.state').length),0,'remote state must not echo');
 // Exercise the real browser gateway with a hidden-after-login owner, not data=standalone.
 const owner=await browser.newPage(),consumer=await browser.newPage({viewport:{width:426,height:900}});let consumerHttp=0;
 await owner.addInitScript(()=>window.IdelConfig={realSession:false});await consumer.addInitScript(()=>window.IdelConfig={realSession:false});
 await owner.route('**/api/**',r=>{const u=new URL(r.request().url());const data=u.pathname.endsWith('/filters')?{options:{section:[{value:151,label:'Секция 1'}],rooms:[{value:1,label:'1К'}],features:[]},bounds:{}}:u.pathname.includes('/properties/apartment/')?{item}:u.pathname.endsWith('/properties')?{items:[item],meta:{hasNext:false}}:{items:[]};return r.fulfill({json:data});});
 await consumer.route('**/api/**',r=>{consumerHttp++;return r.abort();});
 const url=pathToFileURL(path.join(__dirname,'index.html')).href+'?mode=unreal&panel=';
 await owner.goto(url+'fourFullscreen');await owner.waitForFunction(()=>window.IdelData?.role==='owner');
 owner.on('console',m=>{if(!m.text().startsWith('IDEL:'))return;let c;try{c=JSON.parse(m.text().slice(5));}catch{return;}if(c.method==='data.response')consumer.evaluate(c=>window.IdelWidget?.handleMessage(c),c).catch(e=>errors.push(e.message));});
 consumer.on('console',m=>{if(!m.text().startsWith('IDEL:'))return;let c;try{c=JSON.parse(m.text().slice(5));}catch{return;}if(c.method==='data.request')owner.evaluate(c=>IdelWidget.handleMessage(c),c).catch(e=>errors.push(e.message));});
 await owner.locator('#start').click();await owner.locator('#guest').click();await owner.waitForFunction(()=>IdelPanel.getSize()?.visible===false);
 await consumer.goto(url+'fourLeft');await consumer.waitForFunction(()=>window.IdelData?.role==='consumer');
 await consumer.evaluate(()=>IdelWidget.setState({view:'apartments',apartments:{mode:'floors',filters:{section:151}}}));await consumer.locator('.apt-floor-options button').waitFor();assert.equal(consumerHttp,0);await consumer.close();await owner.close();
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'test-report.json'),JSON.stringify({status:'passed',profiles:Object.keys(pages),savedCycles:10,scales:[1,4/3,2],narrowWidths:[320,390],ownerCacheAfterLogin:'passed',consumerDirectHttp:consumerHttp,scope:'Chrome fixture API and JS relay; native Unreal/Android not tested'},null,2));console.log('PASS:4profiles, fixed weather/filter column, dynamic floor extension, compact constraints, scale loop stability, camera commands, guest,10Savedcycles,list/details relay/close,noecho,hidden owner cache gateway. Unreal/Android not tested.');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
