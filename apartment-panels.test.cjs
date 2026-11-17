const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
const output=path.resolve(__dirname,'../output/apartment-panels');fs.mkdirSync(output,{recursive:true});
const sections=Array.from({length:8},(_,i)=>({value:151+i,label:`Секция ${i+1}`}));
const metadata={options:{section:sections,rooms:[0,1,2,3,4].map(value=>({value,label:String(value)})),features:[{value:9,label:'Терраса'},{value:10,label:'Гардеробная'}]},bounds:{floor:{min:2,max:21},area:{min:24,max:140},price:{min:5000000,max:25000000}}};
const item=id=>({id,type:'apartment',number:String(id),area:58.4,price:12000000+id*10000,status:'available',sceneObjectKey:`apt-${id}`,floor:4+id%4,section:{id:151,name:'Секция 1'},residentialComplex:{id:148,name:'Идель. Квартал на Сенной'},features:[],completion:{label:'IV кв. 2029'},apartment:{rooms:2,isStudio:false,totalFloors:21,mortgageFrom:62000,planImage:null}});
const specs=[['apartmentFilters',297,546,'.apartment-filters'],['apartmentSections',910,122,'.apt-section-switcher'],['apartmentStatus',190,100,'.apt-status-legend'],['apartmentCard',227,764,'.apartment-card'],['apartmentList',1223,1000,'.apt-list'],['apartmentDetails',1920,1080,'.apartment-details'],['apartmentFloors',297,546,'.apt-floor-sections']];
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const errors=[],pages={};
 for(const [panel,width,height,selector] of specs){
  const page=await browser.newPage({viewport:{width,height}});pages[panel]=page;
  page.on('pageerror',e=>errors.push(`${panel}: ${e.message}`));
  await page.addInitScript(()=>{window.IdelConfig={realSession:false};window.commands=[];window.addEventListener('idel-command',e=>commands.push(e.detail));});
  await page.route('**/api/**',async route=>{
   assert.equal(route.request().method(),'GET','No production writes in panel test');
   const u=new URL(route.request().url());
   if(u.pathname.endsWith('/filters'))return route.fulfill({json:metadata});
   if(u.pathname.includes('/properties/apartment/'))return route.fulfill({json:{item:item(Number(u.pathname.split('/').at(-1)))}});
   return route.fulfill({json:{items:Array.from({length:12},(_,i)=>item(i+1)),meta:{hasNext:false,totalPages:1}}});
  });
  await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href+`?mode=unreal&data=standalone&panel=${panel}&propertyId=1`);
  await page.waitForFunction(()=>window.IdelWidget);
  await page.evaluate(()=>IdelWidget.setState({}));
  await page.locator(selector).waitFor({state:'visible'});
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('#welcome').isVisible(),false,panel);
  assert.equal(await page.locator('.top,.bottom,.session-exit-button').count(),0,panel+' contains unrelated UI');
  const box=await page.locator(selector).boundingBox();
  assert.ok(box.x>=-1&&box.y>=-1&&box.x+box.width<=width+1&&box.y+box.height<=height+1,panel+JSON.stringify(box));
  assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgba(0, 0, 0, 0)',panel);
  assert.equal(await page.evaluate(()=>commands.some(c=>c.method==='ui.apartments.state')),false,'Silent initialization');
  await page.screenshot({path:path.join(output,panel+'-fixture.png')});
 }
 const filters=pages.apartmentFilters,list=pages.apartmentList,card=pages.apartmentCard,details=pages.apartmentDetails;
 await filters.locator('[data-rooms="2"]').click();
 const snap=await filters.evaluate(()=>commands.filter(c=>c.method==='ui.apartments.state').at(-1).params);
 assert.deepEqual(snap.apartments.filters.rooms,[2]);
 await list.evaluate(async snap=>{commands=[];await IdelWidget.setState({...snap,apartments:{...snap.apartments,mode:'list'}});},snap);
 assert.deepEqual(await list.evaluate(()=>IdelWidget.getState().apartments.filters.rooms),[2]);
 assert.equal(await list.evaluate(()=>commands.some(c=>c.method==='ui.apartments.state'||c.method==='scene.apartments.query')),false,'Relayed state must not echo');
 await list.locator('[data-apartment-id="2"] [data-action="ui.apartment.details"]').click();
 await list.waitForFunction(()=>IdelWidget.getState().apartments.selectedId===2&&IdelWidget.getState().apartments.detailsOpen);
 const selected=await list.evaluate(()=>IdelWidget.getState());
 await card.evaluate(s=>IdelWidget.setState(s),selected);
 await details.evaluate(s=>IdelWidget.setState(s),selected);
 await details.locator('.apartment-details h1').waitFor();
 assert.equal(await card.evaluate(()=>IdelWidget.getState().apartments.selectedId),2);
 await details.locator('.apt-details-close').click();
 assert.equal(await details.locator('.apartment-details').count(),0);
 assert.equal(await details.evaluate(()=>commands.some(c=>c.method==='ui.apartment.details.close')),true);
 await card.getByRole('button',{name:'Избранное квартиры',exact:true}).click();
 const favorite=await card.evaluate(()=>commands.filter(c=>c.method==='ui.apartments.state').at(-1).params);
 assert.equal(favorite.materials.favorites.some(item=>item.id===2),true);
 await list.evaluate(s=>IdelWidget.setState({...s, apartments:{...s.apartments,detailsOpen:false}}),favorite);
 assert.equal(await list.locator('[data-apartment-id="2"] .apt-list-favorite').getAttribute('aria-pressed'),'true');
 await filters.evaluate(()=>IdelWidget.setState({hidden:true}));assert.equal(await filters.locator('.apartment-filters').isVisible(),false);
 await filters.evaluate(()=>IdelWidget.setState({view:'apartments',hidden:false}));assert.equal(await filters.locator('.apartment-filters').isVisible(),true);
 await pages.apartmentFloors.evaluate(()=>IdelWidget.setState({apartments:{mode:'floors',filters:{section:151}}}));
 await pages.apartmentFloors.locator('.apt-floor-nav').waitFor();
 for(const scale of [2/3,4/3,2]){
  await filters.setViewportSize({width:Math.round(297*scale),height:Math.round(546*scale)});
  await filters.waitForFunction(()=>IdelLayout.getState().width===innerWidth&&IdelLayout.getState().height===innerHeight);
  const b=await filters.locator('.apartment-filters').boundingBox();assert.ok(b.x>=0&&b.width<=Math.round(297*scale)+1);
 }
 // The same isolated URL must work through BrowserSession, not only standalone.
 const consumer=await browser.newPage({viewport:{width:297,height:546}});
 await consumer.addInitScript(({metadata,items})=>{
  window.IdelConfig={realSession:false};window.bridgeReads=[];
  window.addEventListener('idel-command',e=>{
   if(e.detail.method!=='data.request')return;
   const {requestId,path}=e.detail.params;bridgeReads.push(path);
   const data=path.includes('/filters?')?metadata:{items,meta:{hasNext:false,totalPages:1}};
   queueMicrotask(()=>IdelData.receive({requestId,index:0,total:1,chunk:JSON.stringify({ok:true,data})}));
  });
 },{metadata,items:[item(1)]});
 await consumer.goto(pathToFileURL(path.join(__dirname,'index.html')).href+'?mode=unreal&panel=apartmentFilters');
 await consumer.locator('[data-rooms="2"]').waitFor();
 assert.equal(await consumer.evaluate(()=>IdelData.role),'consumer');
 assert.ok(await consumer.evaluate(()=>bridgeReads.length>=2));
 assert.deepEqual(errors,[]);console.log('PASS: seven legacy isolated panels, bounds/transparency, state/material relay without echo, list→card/details, close, floors, DPI sizes and data bridge. Screenshots use explicit fixture data.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
