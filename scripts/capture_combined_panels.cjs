// Real catalog, guest-local favorites only. Capture preview uses an existing asset;
// this script does not request a new Unreal screenshot or write to the server.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 const output=path.resolve(__dirname,'../../output/combined-panels');fs.mkdirSync(output,{recursive:true});
 const report={source:'Live read-only catalog; screenshot preview is assets/apartments/facade-background.png, not a new Unreal capture',checks:[]};
 try{
 const context=await browser.newContext();
 await context.route('**/api/**',route=>route.request().method()==='GET'?route.continue():route.abort());
 const response=await context.request.get('https://idel.yes-project.ru/api/properties?type=apartment&status[]=available&limit=100&page=1');
 if(!response.ok())throw Error('Catalog HTTP '+response.status());
 const data=await response.json(),item=data.items.find(i=>i.apartment?.planImage);if(!item)throw Error('No plan image');
 report.propertyId=item.id;
 async function open(panel){
  const page=await context.newPage();await page.setViewportSize({width:panel==='apartmentLeft'?426:227,height:800});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page._errors=errors;
  await page.addInitScript(()=>{window.IdelConfig={realSession:false};});
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href+`?mode=unreal&data=standalone&panel=${panel}&propertyId=${item.id}`,{timeout:90000});
  await page.waitForFunction(()=>window.IdelPanel&&IdelPanel.getSize());await page.evaluate(()=>IdelWidget.setState({}));
  await page.evaluate(()=>document.fonts.ready);return page;
 }
 async function shot(page,name){
  await page.waitForFunction(()=>[...document.images].every(i=>i.complete));
  // Simulate the host applying the reported size; actual Blueprint is not wired.
  await page.waitForTimeout(150);
  const size=await page.evaluate(()=>IdelPanel.getSize());
  await page.setViewportSize({width:Math.max(1,size.pixelWidth),height:Math.max(1,size.pixelHeight)});
  await page.waitForTimeout(150);await page.evaluate(()=>document.activeElement?.blur());
  await page.screenshot({path:path.join(output,name+'.png'),omitBackground:true});
  report.checks.push({name,size,errors:page._errors,brokenImages:await page.evaluate(()=>[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src))});
  console.log(name,JSON.stringify(size));
 }
 const left=await open('apartmentLeft');await shot(left,'left-filters');
 await left.locator('[data-apartment-mode=floors]').click();await left.evaluate(()=>IdelWidget.setState({}));await shot(left,'left-section-prompt');
 await left.evaluate(section=>IdelWidget.setState({apartments:{mode:'floors',filters:{section}}}),item.section.id);
 await shot(left,'left-filters-floors');
 const right=await open('apartmentRight');await shot(right,'right-card');
 await right.getByRole('button',{name:'Избранное квартиры',exact:true}).click();await shot(right,'right-favorite');
 const image=pathToFileURL(path.resolve(__dirname,'../assets/apartments/facade-background.png')).href;
 await right.evaluate(url=>{IdelApartments.beginCapture({captureId:'preview'});IdelApartments.setScreenshot({captureId:'preview',url});},image);
 await shot(right,'right-favorite-screenshot');
 await right.locator('[data-notice=favorite] button').click();await shot(right,'right-after-close');
 const reverse=await open('apartmentRight');
 await reverse.evaluate(url=>{IdelApartments.beginCapture({captureId:'preview-reverse'});IdelApartments.setScreenshot({captureId:'preview-reverse',url});},image);
 await reverse.getByRole('button',{name:'Избранное квартиры',exact:true}).click();await shot(reverse,'right-screenshot-favorite');
 fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
