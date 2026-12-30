import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const origin='http://127.0.0.1:8765';
const fixture=origin+'/__homework_preview_test__';
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aW2kAAAAASUVORK5CYII=','base64');
let passes=0;
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
 for(const course of ['J277','H446'])for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:850}});
  const requests=[];
  page.on('request',r=>{if(r.method()!=='GET')requests.push(r.url())});
  await page.route(fixture,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><main id="host"></main>'}));
  await page.goto(fixture);
  await page.evaluate(async course=>{
   const {mountStudentPreview}=await import('/assets/teacher-homework-student-preview.mjs');
   mountStudentPreview(document.querySelector('#host'),{course,items:[1,2].map(id=>({id:String(id),kind:'self_marks',course,refs:['1.1.1'],marks:4,text:'Fixture question '+id}))});
  },course);
  const shell=page.locator('.hw-student-preview'),answer=shell.locator('textarea'),next=shell.getByRole('button',{name:'Save & continue'});
  const guide=shell.locator('.hw-guide'),exam=shell.locator('.hw-exam'),frame=shell.frameLocator('iframe');
  await answer.waitFor();
  assert.ok(await next.isDisabled());
  await answer.fill('An original answer');
  assert.equal(await next.isEnabled(),true);
  for(const type of ['paste','cut','drop'])assert.equal(await answer.evaluate((el,t)=>el.dispatchEvent(new Event(t,{bubbles:true,cancelable:true})),type),false);
  if(width<740){assert.equal(await guide.isVisible(),false);await shell.getByRole('button',{name:'Revision Guide',exact:true}).click();assert.equal(await exam.isVisible(),false)}
  else{assert.ok(await guide.isVisible());assert.ok(await exam.isVisible());assert.ok((await guide.boundingBox()).x<(await exam.boundingBox()).x)}
  await frame.locator('main').waitFor({state:'visible'});
  assert.ok(await frame.getByText('Essential Knowledge',{exact:true}).first().isVisible()||course==='H446');
  assert.equal(await frame.locator('h2,h3').filter({hasText:/^Exam practice$/i}).count(),0);
  if(width<740)await shell.getByRole('button',{name:'Return to question'}).click();
  assert.equal(await answer.inputValue(),'An original answer');
  await shell.getByText('Writing on paper? Add a photo',{exact:true}).click();
  await shell.locator('input[type=file]').setInputFiles({name:'test.png',mimeType:'image/png',buffer:png});
  await shell.locator('img[alt="Local handwritten answer preview"]').waitFor();
  if(width<740){await shell.getByRole('button',{name:'Revision Guide',exact:true}).click();await shell.getByRole('button',{name:'Return to question'}).click()}
  assert.equal(await answer.inputValue(),'An original answer');
  assert.ok(await shell.locator('img[alt="Local handwritten answer preview"]').isVisible());
  await shell.getByRole('button',{name:'Remove photo'}).click();assert.equal(await shell.locator('img[alt="Local handwritten answer preview"]').count(),0);
  await page.setViewportSize({width:width<740?1280:390,height:850});
  assert.equal(await answer.inputValue(),'An original answer');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal page scrolling');
  await next.click();assert.equal(await shell.locator('textarea').inputValue(),'');
  await shell.locator('textarea').fill('Second answer');await next.click();await shell.getByRole('heading',{name:'Preview complete'}).waitFor();
  assert.deepEqual(requests,[],'No submission or storage requests');
  console.log('PASS',engine.name(),course,width);passes++;await page.close();
 }
 }finally{await browser.close()}
}
console.log('HOMEWORK_STUDENT_PREVIEW_PASS',passes);
