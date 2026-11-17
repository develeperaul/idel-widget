const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const errors=[];
 const item={id:1,type:'apartment',number:'309',area:48.3,price:14485263,status:'available',floor:13,section:{id:151,name:'Секция 5'},residentialComplex:{name:'Идель. Квартал на Сенной'},apartment:{rooms:1,planImage:null}};
 async function open(panel){
  const page=await browser.newPage({viewport:{width:panel==='apartmentLeft'?426:227,height:800}});
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{window.IdelConfig={realSession:false};window.commands=[];window.addEventListener('idel-command',e=>commands.push(e.detail));});
  await page.route('**/api/**',route=>{
   assert.equal(route.request().method(),'GET');
   const u=new URL(route.request().url());
   return route.fulfill({json:u.pathname.endsWith('/filters')?{options:{section:[{value:151,label:'Секция 5'}],rooms:[{value:1,label:'1К'}],features:[]},bounds:{}}:u.pathname.includes('/properties/apartment/')?{item}:{items:[item],meta:{hasNext:false}}});
  });
  await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href+`?mode=unreal&data=standalone&panel=${panel}&propertyId=1`);
  await page.waitForFunction(()=>window.IdelPanel&&IdelPanel.getSize());
  await page.evaluate(()=>IdelWidget.setState({}));await page.evaluate(()=>document.fonts.ready);
  return page;
 }
 const right=await open('apartmentRight');
 await right.waitForFunction(()=>IdelPanel.getSize().height>200);
 const base=await right.evaluate(()=>IdelPanel.getSize());
 assert.equal(base.width,227);assert.equal(await right.locator('.apt-exit,.session-exit-button').count(),0);
 await right.getByRole('button',{name:'Избранное квартиры',exact:true}).click();
 await right.waitForFunction(h=>IdelPanel.getSize().height>h,base.height);
 const favoriteHeight=await right.evaluate(()=>IdelPanel.getSize().height);
 const screenshot=pathToFileURL(path.join(__dirname,'assets/apartments/facade-background.png')).href;
 await right.evaluate(url=>{IdelApartments.beginCapture({captureId:'test'});IdelApartments.setScreenshot({captureId:'test',url});},screenshot);
 await right.waitForFunction(h=>IdelPanel.getSize().height>h,favoriteHeight);
 assert.deepEqual(await right.locator('[data-notice]').evaluateAll(ns=>ns.map(n=>n.dataset.notice)),['favorite','screenshot']);
 await right.locator('[data-notice=favorite] button').click();
 await right.waitForFunction(h=>IdelPanel.getSize().height<h,favoriteHeight+150);
 assert.equal(await right.evaluate(()=>IdelApartments.getMaterials().favorites.length),1,'Dismiss must retain saved favorite');
 await right.evaluate(()=>IdelPanel.setConstraints({maxHeight:300,scale:1}));
 await right.waitForFunction(()=>IdelPanel.getSize().height===300);
 assert.ok(await right.evaluate(()=>IdelPanel.getSize().contentHeight>300));
 await right.evaluate(()=>IdelPanel.setConstraints({maxHeight:800,scale:2}));
 await right.waitForFunction(()=>IdelPanel.getSize().scale===2);
 let size=await right.evaluate(()=>IdelPanel.getSize());
 assert.equal(size.pixelHeight,size.height*2);assert.equal(size.pixelWidth,454);
 await right.setViewportSize({width:size.pixelWidth,height:size.pixelHeight});
 await right.waitForTimeout(250);
 const count=await right.evaluate(()=>commands.filter(c=>c.method==='ui.panel.resize').length);
 await right.waitForTimeout(250);
 assert.equal(await right.evaluate(()=>commands.filter(c=>c.method==='ui.panel.resize').length),count,'No resize feedback loop');
 await right.evaluate(()=>IdelWidget.setState({hidden:true}));
 await right.waitForFunction(()=>IdelPanel.getSize().height===0&&!IdelPanel.getSize().visible);
 await right.evaluate(()=>IdelWidget.setState({view:'apartments',hidden:false}));
 await right.waitForFunction(()=>IdelPanel.getSize().visible);
 // Reverse chronology: a new Browser has no restored notification history.
 const reverse=await open('apartmentRight');
 await reverse.evaluate(url=>{IdelApartments.beginCapture({captureId:'first'});IdelApartments.setScreenshot({captureId:'first',url});},screenshot);
 await reverse.getByRole('button',{name:'Избранное квартиры',exact:true}).click();
 assert.deepEqual(await reverse.locator('[data-notice]').evaluateAll(ns=>ns.map(n=>n.dataset.notice)),['screenshot','favorite']);
 const left=await open('apartmentLeft');
 await left.locator('[data-apartment-mode=floors]').click();
 await left.locator('.apt-floor-sections').waitFor();
 await left.locator('.apt-floor-sections button').click();
 await left.locator('.apt-floor-nav').waitFor();
 const a=await left.locator('.apartment-filters').boundingBox(),b=await left.locator('.apt-floor-nav').boundingBox();
 assert.ok(Math.abs(a.y-b.y)<1,'Floor picker aligned to filter top');assert.ok(b.x>=a.x+a.width);
 await left.waitForFunction(()=>IdelPanel.getSize().width===426);
 const numberSearch=left.getByRole('button',{name:'По номеру',exact:true});
 await numberSearch.click();
 assert.equal(await left.evaluate(()=>commands.at(-1).method),'ui.apartments.search.open');
 assert.equal(await left.getByRole('textbox',{name:'Номер квартиры',exact:true}).count(),0);
 assert.equal(await left.getByRole('button',{name:'Найти',exact:true}).count(),0);
 await left.locator('[data-apartment-mode=facade]').click();
 await left.waitForFunction(()=>IdelPanel.getSize().width===297);
 assert.equal(await left.locator('.apt-floor-nav').count(),0);
 assert.deepEqual(errors,[]);
 console.log('PASS: combined left/right, both notification orders, dismiss retains materials, intrinsic resize/grow/shrink, max height, scale, no feedback loop, hidden, floor alignment.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
