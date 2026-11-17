// Read-only screenshots of the real catalog. No mocked catalog and no writes.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 const output=path.resolve(__dirname,'../../output/apartment-panels/live');fs.mkdirSync(output,{recursive:true});
 try{
  const context=await browser.newContext();
  const response=await context.request.get('https://idel.yes-project.ru/api/properties?type=apartment&status[]=available&limit=100&page=1');
  if(!response.ok())throw new Error('Catalog HTTP '+response.status());
  const data=await response.json();
  const selected=data.items.find(item=>item.apartment?.planImage)||data.items[0];
  if(!selected)throw new Error('No apartments in live catalog');
  const specs=[['apartmentFilters',297,546,'.apartment-filters'],['apartmentSections',910,122,'.apt-section-switcher'],['apartmentStatus',190,100,'.apt-status-legend'],['apartmentCard',227,764,'.apartment-card'],['apartmentList',1223,1000,'.apt-list'],['apartmentDetails',1920,1080,'.apartment-details'],['apartmentFloors',297,546,'.apt-floor-nav']];
  const report={source:'Live public API; read-only',selectedId:selected.id,panels:[]};
  for(const [panel,width,height,selector] of specs){
   const page=await context.newPage();await page.setViewportSize({width,height});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.IdelConfig={realSession:false}});
   const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href+`?mode=unreal&data=standalone&panel=${panel}&propertyId=${selected.id}`;
   await page.goto(url,{timeout:90000});await page.waitForFunction(()=>window.IdelWidget);
   await page.evaluate(()=>IdelWidget.setState({}));
   if(panel==='apartmentFloors')await page.evaluate(section=>IdelWidget.setState({apartments:{mode:'floors',filters:{section}}}),selected.section.id);
   await page.locator(selector).waitFor({state:'visible',timeout:30000});
   await page.evaluate(()=>document.fonts.ready);
   await page.waitForFunction(()=>[...document.images].every(img=>img.complete),{},{timeout:30000});
   await page.evaluate(()=>document.activeElement?.blur());
   await page.screenshot({path:path.join(output,panel+'.png'),omitBackground:true});
   report.panels.push({panel,width,height,url,errors,imageFailures:await page.evaluate(()=>[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src))});
   console.log('Captured '+panel);await page.close();
  }
  fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
