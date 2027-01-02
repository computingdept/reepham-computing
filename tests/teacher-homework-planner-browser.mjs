import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const origin='http://127.0.0.1:8765',fixture=origin+'/__homework_planner_test__';
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();try{
 for(const course of ['J277','H446']){
  const page=await browser.newPage({viewport:{width:390,height:844}}),posts=[];let payload=null;
  const api='https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1/teacher/homework-assignments';
  await page.route(api,async route=>{const req=route.request(),headers={'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'authorization,content-type'};if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});if(req.method()==='POST'){payload=req.postDataJSON();return route.fulfill({status:201,headers,json:{id:payload.requestId,recipientCount:payload.students.length}})}return route.fulfill({headers,json:{enabled:true,pilotOnly:true,scheduledRelease:true}})});
  page.on('request',r=>{if(r.method()==='POST')posts.push(r.url())});
  await page.route(fixture,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><main id="host"></main>'}));
  await page.goto(fixture);
  const mount=()=>page.evaluate(async course=>{
   sessionStorage.setItem('rhs-computing-teacher-session-v1','T.'+'a'.repeat(43));
   const {mountHomeworkPreview}=await import('/assets/teacher-homework-preview.mjs');
   const topic='1.1.1',prior='1.1.2';
   const pool=[...Array.from({length:40},(_,i)=>({id:'core-'+i,course,kind:'auto',marks:1,refs:[topic],text:'Core prompt '+i,answer:'Core answer '+i,minutes:1,review:'declared_pending_review'})),...Array.from({length:20},(_,i)=>({id:'prior-'+i,course,kind:'auto',marks:1,refs:[prior],text:'Prior prompt '+i,answer:'Prior answer '+i,minutes:1}))];
   const marked={questionId:'prior-0',kind:'auto',status:'marked',mark:0,maxMark:1,specificationRefs:[prior]};
   await mountHomeworkPreview(document.querySelector('#host'),{course,year:course==='J277'?'10':'12',reports:[{username:'Pilot student 1',course,records:[marked,marked]}],loadPool:async()=>pool});
  },course);
  await mount();
  await page.getByLabel('Core · Recently taught topic').selectOption('1.1.1');
  assert.equal(await page.locator('.hw-taught').evaluate(x=>x.open),true);
  await page.locator('input[name=taught][value="1.1.2"]').check();
  if(course==='H446'){await page.getByLabel('Core minutes').fill('25');await page.getByLabel('Retrieval minutes').fill('15')}
  await page.getByRole('button',{name:'Generate homework plan',exact:true}).click();
  const core=page.locator('details[data-homework-part=core]');
  await page.getByRole('button',{name:'Preview questions',exact:true}).click();await core.waitFor();assert.equal(await core.evaluate(x=>x.open),true);
  assert.equal(await page.getByText('Existing ID:',{exact:false}).count(),0);
  assert.equal(await page.getByText('declared_pending_review',{exact:false}).count(),0);
  assert.ok(await core.isVisible());
  assert.equal(await page.getByText('Source review pending',{exact:false}).count(),0);
  const include=core.locator('input[data-homework-include="0"]');assert.equal(await include.isChecked(),true);
  await include.uncheck();assert.equal(await include.isChecked(),false);
  assert.ok(await page.getByRole('dialog',{name:'Core homework · Review questions'}).getByText('24 / 25 min',{exact:true}).isVisible());
  await include.check();assert.equal(await include.isChecked(),true);
  const first=core.locator('ol > li').first();
  const old=await first.locator('.hw-question').first().textContent();
  await first.getByText('Replace this question',{exact:true}).click();
  await first.locator('[data-replacement]').first().click();
  assert.notEqual(await core.locator('ol > li').first().locator('.hw-question').first().textContent(),old);
  const excluded=await core.locator('ol > li').first().locator('.hw-question').first().textContent();
  await core.locator('input[data-homework-include="0"]').uncheck();
  await page.getByRole('dialog',{name:'Core homework · Review questions'}).getByRole('button',{name:'Close',exact:true}).click();await page.getByRole('button',{name:'Preview retrieval questions',exact:true}).click();const responsiveDialog=page.getByRole('dialog',{name:'Retrieval Practice · Review questions'});await responsiveDialog.locator('.hw-student-list>details>summary').click();assert.equal(await responsiveDialog.getByText('1 question repeatedly missed in previous marked work.',{exact:true}).count(),0);const responsive=page.locator('details[data-homework-part=responsive]');await responsive.locator('summary').first().click();
  const excludedResponsive=await responsive.locator('ol > li').first().locator('.hw-question').first().textContent();
  await responsive.locator('input[data-homework-include="0"]').uncheck();
  await responsiveDialog.getByRole('button',{name:'Close',exact:true}).click();await page.getByLabel('Release date (optional)').fill('2099-01-05');await page.getByLabel('Deadline').fill('2099-01-08');
  await page.getByLabel('I have reviewed the selected questions, recipients and estimated time.').check();
  await page.getByRole('button',{name:'Assign to 1 students',exact:true}).click();
  await page.getByText(/Assigned: .* · Due 08\/01\/2099 · 1 pilot student\. Scheduled to unlock 05\/01\/2099\./).waitFor();
  const idFor=text=>text.toLowerCase().replace(' prompt ','-');
  assert.equal(payload.releaseDate,'2099-01-05');assert.equal(payload.coreQuestionIds.length,24);assert.equal(payload.students[0].responsiveQuestionIds.length,14);
  assert.ok(!payload.coreQuestionIds.includes(idFor(excluded)));assert.ok(!payload.students[0].responsiveQuestionIds.includes(idFor(excludedResponsive)));
  await page.reload();await mount();
  assert.equal(await page.locator('input[name=taught][value="1.1.2"]').isChecked(),true);
  assert.equal(await page.locator('input[name=taught][value="1.1.1"]').isChecked(),true);
  assert.deepEqual(posts,[api]);console.log('PASS simplified homework planner',engine.name(),course);await page.close();
 }
 }finally{await browser.close()}
}
