import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const origin='http://127.0.0.1:8765',fixture=origin+'/__written_homework__',api='https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1';
const id='12345678-abcd-4abc-8abc-123456789abc',staff='T.'+'a'.repeat(43),learner='b'.repeat(43);
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{for(const course of ['J277','H446']){
  const year=course==='J277'?'10':'12',cohort='Y'+year,qid=course+'-exam-test',assignment={id,title:'Written test',dueDate:'2099-01-08',core:[{questionId:qid,kind:'teacher_marked',maxMark:3}],responsive:[]};
  let saved=null;const page=await browser.newPage({viewport:{width:390,height:844}});page.on('dialog',d=>d.accept());
  await page.route(fixture,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><main id="host"></main>'}));
  await page.route(api+'/**',async route=>{
   const req=route.request(),headers={'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'authorization,content-type'};
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
   const teacher=req.url().includes('/teacher/'),key=teacher?staff:learner;
   assert.equal(req.headers().authorization,'Bearer '+key);
   if(req.method()==='GET')return route.fulfill({headers,json:teacher?{cohort,typedExamOnly:true,students:[{username:'Pilot student 1',assignments:[{...assignment,responses:saved?[saved]:[]}]}]}:{assignment,typedExamOnly:true,responses:saved?[saved]:[]}});
   const b=req.postDataJSON();assert.equal(b.version,saved?.version||0);assert.equal(b.questionId,qid);
   if(teacher){assert.equal(saved.status,'submitted');saved={...saved,status:'marked',mark:b.mark,feedback:b.feedback,version:b.version+1}}
   else{assert.ok(!('mark'in b));saved={questionId:qid,answer:b.answer,status:b.action==='submit'?'submitted':'draft',mark:null,feedback:'',version:b.version+1}}
   return route.fulfill({headers,json:{response:saved}});
  });
  await page.goto(fixture);
  const mount=teacher=>page.evaluate(async({teacher,course,year,id,qid,staff,learner})=>{
   const host=document.querySelector('#host');const m=await import('/assets/homework-written-responses.mjs');
   sessionStorage.setItem('rhs-computing-teacher-session-v1',staff);sessionStorage.setItem('rhs-my-work-learner-session-v1',learner);
   const loadPool=async()=>[{id:qid,kind:'self_marks',marks:3,text:'Explain the concept.',answer:'Model explanation.',markScheme:'One mark per valid point.'}];
   if(teacher)await m.mountHomeworkMarking(host,{course,year,bearer:staff,loadPool});else await m.mountWrittenHomework(host,{course,bearer:learner,assignmentId:id,loadPool});
  },{teacher,course,year,id,qid,staff,learner});
  await mount(false);await page.getByLabel('Your answer').fill('My original draft');await page.getByRole('button',{name:'Save draft'}).click();await page.getByText('Saved draft.',{exact:true}).waitFor();assert.equal(saved.status,'draft');
  await page.reload();await mount(false);assert.equal(await page.getByLabel('Your answer').inputValue(),'My original draft');
  await page.getByLabel('Your answer').fill('Final independent answer');await page.getByRole('button',{name:'Submit original answer'}).click();await page.getByText('Submitted · awaiting teacher marking').waitFor();assert.equal(await page.getByLabel('Submitted original answer').getAttribute('readonly'),'');assert.equal(saved.status,'submitted');
  await mount(true);await page.locator('summary').filter({hasText:'Written test'}).click();await page.getByLabel('Mark out of 3').fill('2');await page.getByLabel('Feedback').fill('Explain why.');await page.getByRole('button',{name:'Save mark'}).click();await page.getByText('Marked 2/3',{exact:true}).waitFor();
  await mount(false);await page.getByText('Teacher mark: 2/3').waitFor();assert.equal(await page.getByLabel('Submitted original answer').inputValue(),'Final independent answer');assert.equal(saved.feedback,'Explain why.');
  console.log('PASS written homework save resume submit mark',engine.name(),course);await page.close();
 }}finally{await browser.close()}
}
