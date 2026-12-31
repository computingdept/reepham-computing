import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const origin='http://127.0.0.1:8765',fixture=origin+'/__homework_planner_test__';
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();try{
 for(const course of ['J277','H446']){
  const page=await browser.newPage({viewport:{width:390,height:844}}),posts=[];
  page.on('request',r=>{if(r.method()==='POST')posts.push(r.url())});
  await page.route(fixture,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><main id="host"></main>'}));
  await page.goto(fixture);
  const mount=()=>page.evaluate(async course=>{
   const {mountHomeworkPreview}=await import('/assets/teacher-homework-preview.mjs');
   const topic='1.1.1',prior='1.1.2';
   const pool=[...Array.from({length:40},(_,i)=>({id:'core-'+i,course,kind:'auto',marks:1,refs:[topic],text:'Core prompt '+i,answer:'Core answer '+i,minutes:1,review:'declared_pending_review'})),...Array.from({length:20},(_,i)=>({id:'prior-'+i,course,kind:'auto',marks:1,refs:[prior],text:'Prior prompt '+i,answer:'Prior answer '+i,minutes:1}))];
   const marked={questionId:'prior-0',kind:'auto',status:'marked',mark:0,maxMark:1,specificationRefs:[prior]};
   await mountHomeworkPreview(document.querySelector('#host'),{course,year:course==='J277'?'10':'12',reports:[{username:'Pilot student 1',course,records:[marked,marked]}],loadPool:async()=>pool});
  },course);
  await mount();
  await page.getByLabel('Recently taught Core topic').selectOption('1.1.1');
  await page.getByText('Previously taught topics (0 confirmed)',{exact:true}).click();
  await page.locator('input[name=taught][value="1.1.2"]').check();
  if(course==='H446'){await page.getByLabel('Core minutes').fill('25');await page.getByLabel('Responsive minutes').fill('15')}
  await page.getByRole('button',{name:'Preview homework',exact:true}).click();
  const core=page.locator('details[data-homework-part=core]');
  await core.waitFor();assert.equal(await core.evaluate(x=>x.open),false);
  assert.equal(await page.getByText('Existing ID:',{exact:false}).count(),0);
  assert.equal(await page.getByText('declared_pending_review',{exact:false}).count(),0);
  assert.ok(await page.getByText('1 question repeatedly missed in previous marked work.',{exact:true}).isVisible());
  await core.locator('summary').first().click();
  const first=core.locator('ol > li').first();
  const old=await first.locator('.hw-question').first().textContent();
  await first.getByText('Replace this question',{exact:true}).click();
  await first.locator('[data-replacement]').first().click();
  assert.notEqual(await core.locator('ol > li').first().locator('.hw-question').first().textContent(),old);
  await page.reload();await mount();
  assert.equal(await page.locator('input[name=taught][value="1.1.2"]').isChecked(),true);
  assert.equal(await page.locator('input[name=taught][value="1.1.1"]').isChecked(),true);
  assert.deepEqual(posts,[]);console.log('PASS simplified homework planner',engine.name(),course);await page.close();
 }
 }finally{await browser.close()}
}
