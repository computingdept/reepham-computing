'use strict';
// The approved revision entry point is the Guide/Practice iframe. The old
// Booklet and paper-tile routes were retired from course navigation.
const assert=require('node:assert/strict');
async function checkCurrentRevision(page,origin,course,width,{guideOnly=false}={}){
 const year=course==='j277'?11:12;
 await page.goto(origin+'/'+course+'-hub.html?year='+year+'#revisionhub',{waitUntil:'domcontentloaded',timeout:25000});
 const panel=page.locator('#revisionhub.active');await panel.waitFor();
 const frame=page.frameLocator('#computingRevisionFrame');await frame.locator('#app').waitFor({state:'visible',timeout:30000});
 const unit=frame.locator('#unit'),options=await unit.locator('option').evaluateAll(xs=>xs.filter(x=>x.value&&!x.disabled).map(x=>x.value));
 assert.ok(options.length>1,'Specification selection must offer multiple units');
 const select=async value=>{await unit.evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))},value);await frame.locator('#unitTitle').waitFor({state:'attached'});assert.equal(await unit.inputValue(),value)};
 const guide=async()=>{
  if(width<=850)await frame.locator('#mobileRevisionTabs [data-view="guide"]').click();
  await frame.locator('#guidePane').waitFor({state:'visible'});
  const nested=frame.frameLocator('#guide');
  await nested.locator('body').waitFor({state:'attached',timeout:15000});
  await nested.locator('body').evaluate(el=>{if(el.textContent.trim().length<100)throw Error('Guide body has no substantive content')});
  assert.ok(await frame.locator('#guide').evaluate(el=>el.src.startsWith('blob:')),'Current generated guide must be loaded, no legacy fallback');
  assert.ok(await frame.locator('#app').evaluate(el=>el.ownerDocument.documentElement.scrollWidth<=el.ownerDocument.defaultView.innerWidth+2),'Guide workspace fits viewport');
 };
 await guide();await select(options[1]);await guide();
 if(!guideOnly){
  if(width<=850)await frame.locator('#mobileRevisionTabs [data-view="recall"]').click();else await frame.locator('#recall').click();
  await frame.locator('#question').waitFor({state:'visible'});assert.ok((await frame.locator('#question').innerText()).trim().length>0);
  if(width<=850)await frame.locator('#mobileRevisionTabs [data-view="exam"]').click();else await frame.locator('#exam').click();
  await frame.locator('#response').waitFor({state:'visible'});await frame.locator('#response').fill('Synthetic independent practice response');
  await frame.locator('#reveal').click();await frame.locator('#answer').waitFor({state:'visible'});assert.ok((await frame.locator('#answer').innerText()).trim().length>0);
  const before=await frame.locator('#position').innerText();await frame.locator('#next').click();assert.notEqual(await frame.locator('#position').innerText(),before,'Next advances to another question');
  assert.ok(await frame.locator('#app').evaluate(el=>el.ownerDocument.documentElement.scrollWidth<=el.ownerDocument.defaultView.innerWidth+2),'Exam workspace fits viewport');
 }
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Course hub fits viewport');
 await page.locator('.course-nav .tab[data-tab="lessons"]').click();await page.locator('#lessons.active').waitFor();
 await page.locator('.computing-practice-trigger').click();await page.locator('#computing-practice-menu').getByRole('button',{name:'Revision',exact:true}).click();await panel.waitFor();
 console.log('PASS current Revision workspace',course,width,guideOnly?'guide':'guide and practice',options.length,'units');
}
module.exports={checkCurrentRevision};
