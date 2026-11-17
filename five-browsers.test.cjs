const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs');
const out=path.resolve(__dirname,'../output/five-browsers-2026-10-25');fs.mkdirSync(out,{recursive:true});
const item={id:1,type:'apartment',number:'101',area:48,price:12000000,status:'available',floor:3,section:{id:151,name:'Секция 1'},residentialComplex:{name:'Идель'},apartment:{rooms:1,planImage:null,totalFloors:21},features:[]};
(async()=>{const browser=await chromium.launch({headless:true,channel:'chrome'}),errors=[],pages={};
try{
async function open(panel){const p=await browser.newPage({viewport:{width:1920,height:1080}});pages[panel]=p;p.on('pageerror',e=>errors.push(panel+': '+e.message));
await p.addInitScript(()=>{window.IdelConfig={realSession:false};window.commands=[];window.addEventListener('idel-command',e=>commands.push(e.detail));});
await p.route('**/api/**',r=>{assert.equal(r.request().method(),'GET');const u=new URL(r.request().url());let data={items:[]};
if(u.pathname.endsWith('/filters'))data={options:{section:[{value:151,label:'Секция 1'}],rooms:[{value:1,label:'1К'}],features:[]},bounds:{}};
else if(u.pathname.includes('/properties/apartment/'))data={item};
else if(u.pathname.endsWith('/properties'))data={items:[item],meta:{hasNext:false}};
else if(u.pathname.endsWith('/presentation/chapters'))data={items:[{id:133,chapter:'CAM_PROJECT',cameraCoordinates:'111',name:'О проекте'}]};
else if(u.pathname.endsWith('/sections')||u.searchParams.get('chapter')==='CAM_PROJECT')data={items:[{id:1,target:'section-1',name:'Секция 1',description:['Описание секции'],cameraCoordinates:'222'}]};
return r.fulfill({json:data});});
await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href+'?mode=unreal&data=standalone&panel='+panel);await p.waitForFunction(()=>window.IdelWidget?.getInputRegions);await p.evaluate(()=>document.fonts.ready);return p;}
for(const name of ['hudLeft','hudToolbar','hudNavigation','hudRight','hudOverlay'])await open(name);
const left=pages.hudLeft,toolbar=pages.hudToolbar,nav=pages.hudNavigation,right=pages.hudRight,overlay=pages.hudOverlay;
for(const [p,yes,no]of [[left,'.top','.bottom,.location-controls,.session-exit-button'],[toolbar,'.bottom','.top,.location-controls,.session-exit-button'],[nav,'.location-controls','.top,.bottom,.session-exit-button'],[right,'.session-exit-button','.top,.bottom,.location-controls']]){assert.equal(await p.locator(yes).count(),1);assert.equal(await p.locator(no).count(),0);}
await left.evaluate(()=>IdelWidget.setState({view:'CAM_PROJECT',title:'Секция 1',description:['Описание секции'],target:'section-1',visible:true}));
assert.equal(await left.locator('.project-description').isVisible(),true);const env=await left.locator('.environment').boundingBox(),desc=await left.locator('.description-with-view').boundingBox();assert.ok(desc.y>=env.y+env.height&&desc.y-env.y-env.height<10);
for(const [p,s,x,y]of [[left,'.top',40,40],[toolbar,'.bottom',40,934],[right,'.session-exit-button',1784,940]]){const b=await p.locator(s).boundingBox();assert.ok(Math.abs(b.x-x)<1&&Math.abs(b.y-y)<1,s+JSON.stringify(b));}
await left.locator('[data-weather=rain]').click();assert.ok(await left.evaluate(()=>commands.some(c=>c.method==='scene.setWeather'&&c.params.weather==='rain')));
await nav.locator('[data-chapter=CAM_PROJECT]').click();await nav.locator('[data-chapter-target=section-1]').click();assert.ok(await nav.evaluate(()=>commands.some(c=>c.method==='scene.requestPresentationCamera'&&c.params.cameraCoordinates==='222')));
assert.ok(!(await left.evaluate(()=>IdelWidget.getInputRegions())).rects.some(r=>.5>=r.x&&.5<r.x+r.width&&.5>=r.y&&.5<r.y+r.height));
await right.locator('.session-exit-button').click();assert.ok(await right.evaluate(()=>commands.some(c=>c.method==='ui.overlay.open'&&c.params.view==='exit')));
assert.equal(await overlay.locator('#welcome').isVisible(),true);assert.equal((await overlay.evaluate(()=>IdelWidget.getInputRegions())).modal,true);
await overlay.locator('#start').click();await overlay.locator('#guest').click();assert.equal(await overlay.locator('#welcome').isVisible(),false);assert.equal(await overlay.locator('.top,.bottom,.session-exit-button').count(),0);assert.deepEqual((await overlay.evaluate(()=>IdelWidget.getInputRegions())).rects,[]);
await left.evaluate(()=>IdelWidget.setState({view:'apartments',apartments:{mode:'floors',filters:{section:151}}}));await left.locator('.apt-floor-nav').waitFor();const filters=await left.locator('.apartment-filters').boundingBox(),floors=await left.locator('.apt-floor-nav').boundingBox();assert.ok(floors.x>=filters.x+filters.width&&Math.abs(filters.y-floors.y)<1);
await right.evaluate(()=>IdelWidget.applyApartmentState({panel:'hudLeft',view:'apartments',apartments:{mode:'facade',selectedId:1,detailsOpen:false}}));await right.locator('[data-action="ui.apartment.details"]').waitFor();assert.equal(await right.locator('.apartment-filters,.apt-list,.apartment-details').count(),0);const card=await right.locator('.group-right-content').boundingBox();assert.ok(Math.abs(card.x-1653)<1&&Math.abs(card.y-128)<1);
await nav.evaluate(()=>IdelWidget.setState({view:'apartments'}));await nav.locator('.apt-section-switcher').waitFor();assert.equal(await nav.locator('.apartment-filters,.apt-list,.apartment-card').count(),0);
await overlay.evaluate(()=>IdelWidget.setState({view:'apartments',apartments:{mode:'list',selectedId:1,detailsOpen:true}}));await overlay.locator('.apartment-details').waitFor();assert.equal((await overlay.evaluate(()=>IdelWidget.getInputRegions())).modal,true);await overlay.locator('.apt-details-close').click();await overlay.locator('.apartment-details').waitFor({state:'detached'});assert.equal(await overlay.locator('.apt-list').isVisible(),true);await overlay.locator('.apt-list-close').click();await overlay.locator('.apt-list').waitFor({state:'detached'});
for(let i=0;i<10;i++){await overlay.evaluate(()=>IdelWidget.setState({view:'saved'}));await overlay.locator('.saved-panel').waitFor();await overlay.locator('.saved-close').click();await overlay.locator('.saved-panel').waitFor({state:'detached'});assert.deepEqual((await overlay.evaluate(()=>IdelWidget.getInputRegions())).rects,[]);}
await overlay.evaluate(()=>IdelWidget.setState({overlay:'exit'}));await overlay.locator('.session-exit-dialog').waitFor();assert.equal((await overlay.evaluate(()=>IdelWidget.getInputRegions())).modal,true);await overlay.locator('.session-exit-close').click();
await right.evaluate(()=>{commands=[];});await right.evaluate(()=>IdelWidget.applyApartmentState({panel:'hudLeft',view:'apartments',apartments:{mode:'facade',selectedId:1,detailsOpen:false}}));await right.waitForTimeout(80);assert.equal(await right.evaluate(()=>commands.filter(c=>c.method==='ui.apartments.state').length),0);
const sizes=[{width:1920,height:1080},{width:2560,height:1440},{width:3840,height:2160}];for(const size of sizes){await toolbar.setViewportSize(size);await toolbar.waitForFunction(w=>IdelLayout.getState().width===w,size.width);const scale=size.width/1920,b=await toolbar.locator('.bottom').boundingBox();assert.ok(Math.abs(b.x-40*scale)<1&&Math.abs(b.y-934*scale)<1);}
for(const [name,p]of Object.entries(pages)){await p.setViewportSize({width:1920,height:1080});await p.screenshot({path:path.join(out,name+'.png')});}
assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'test-report.json'),JSON.stringify({status:'passed',profiles:Object.keys(pages),sizes,savedCycles:10,scope:'Chrome with mock API; native Unreal input routing not tested',errors},null,2));console.log('PASS: five profiles, composition, positions/scales, guest, overlays, regions, silent state, 10 Saved cycles. Unreal not tested.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
