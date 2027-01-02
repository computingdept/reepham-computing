import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const origin='http://127.0.0.1:8765',fixture=origin+'/__assignment_delivery_test__',api='https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1';
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();try{
 for(const course of ['J277','H446']){
  const page=await browser.newPage({viewport:{width:390,height:844}});let enabled=false,saved=null,posts=0;
  const staff='T.'+'a'.repeat(43),student='b'.repeat(43),other='c'.repeat(43);
  await page.route(fixture,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><main id="teacher"></main><section id="student"></section><form id="planner"></form>'}));
  await page.route(api+'/**',async r=>{
   const request=r.request(),headers={'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'authorization,content-type'};
   if(request.method()==='OPTIONS')return r.fulfill({status:204,headers});
   const bearer=request.headers().authorization;
   if(!enabled)return r.fulfill({status:404,headers,json:{error:'Disabled'}});
   if(request.url().endsWith('/teacher/homework-assignments')&&bearer==='Bearer '+staff){
    if(request.method()==='GET')return r.fulfill({headers,json:{enabled:true,pilotOnly:true}});
    saved=request.postDataJSON();posts++;return r.fulfill({status:201,headers,json:{id:saved.requestId,recipientCount:saved.students.length}});
   }
   if(request.url().endsWith('/learner/homework-assignments')&&bearer==='Bearer '+student&&saved)return r.fulfill({headers,json:{course,assignments:[{id:saved.requestId,title:saved.title,dueDate:saved.dueDate,core:[{questionId:'core',kind:'teacher_marked',maxMark:4}],responsive:[{questionId:'responsive',kind:'auto',maxMark:1}]}]}});
   return r.fulfill({status:403,headers,json:{error:'Denied'}});
  });
  await page.goto(fixture);
  const mount=()=>page.evaluate(async({course,staff})=>{
   sessionStorage.setItem('rhs-computing-teacher-session-v1',staff);
   const {mountAssignHomework}=await import('/assets/homework-assignment-delivery.mjs');
   const host=document.querySelector('#teacher');host.replaceChildren();
   await mountAssignHomework(host,{year:course==='J277'?'11':'13',coreTopic:'1.1.2',taughtTopics:['1.1.3'],plannerForm:document.querySelector('#planner'),result:{coreMinutes:25,responsiveMinutes:15,core:{items:[{id:'core'}]},students:[{username:'Pilot student 1',responsive:{items:[{id:'responsive'}]}}]}});
  },{course,staff});
  await mount();assert.equal(await page.getByRole('button',{name:/^Assign to \d+ students$/}).count(),0);
  enabled=true;await mount();await page.getByLabel('Homework name').fill('Pilot homework');
  await page.getByLabel('Deadline').fill('2099-01-08');
  await page.getByLabel('I have reviewed the selected questions, recipients and estimated time.').check();
  await page.getByRole('button',{name:/^Assign to \d+ students$/}).click();await page.getByText('Assigned: Pilot homework · Due 08/01/2099 · 1 pilot student. Available in My Progress.').waitFor();
  assert.equal(posts,1);assert.deepEqual(saved.coreQuestionIds,['core']);assert.deepEqual(saved.students,[{username:'Pilot student 1',responsiveQuestionIds:['responsive']}]);
  const read=bearer=>page.evaluate(async({course,bearer})=>{
   sessionStorage.setItem('rhs-my-work-learner-session-v1',bearer);
   const {loadAssignedHomework}=await import('/assets/homework-assignment-delivery.mjs');
   const host=document.querySelector('#student');host.replaceChildren();await loadAssignedHomework(host,{course,bearer});
  },{course,bearer});
  await read(student);await page.locator('#student').getByText('Pilot homework',{exact:true}).waitFor();
  await read(other);assert.equal(await page.locator('#student').textContent(),'');
  console.log('PASS assignment delivery',engine.name(),course);await page.close();
 }
 }finally{await browser.close()}
}
