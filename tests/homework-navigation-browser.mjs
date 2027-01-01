import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const origin='http://127.0.0.1:8765',api='https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1',key='rhs-my-work-learner-session-v1';
const id='12345678-abcd-4abc-8abc-123456789abc',past='22345678-abcd-4abc-8abc-123456789abc';
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{for(const course of ['J277','H446'])for(const width of [390,1280]){
  const year=course==='J277'?'10':'12',cohort='Y'+year,context=await browser.newContext({viewport:{width,height:850},hasTouch:width<500,isMobile:width<500});
  const assignment={id,title:'Fixture active homework',dueDate:'2099-01-02',core:[{questionId:'one',kind:'auto',maxMark:1}],responsive:[{questionId:'two',kind:'teacher_marked',maxMark:3}]};
  const previous={...assignment,id:past,title:'Fixture previous homework',dueDate:'2026-12-20'};
  await context.route(api+'/**',async route=>{
   const r=route.request(),u=new URL(r.url()),headers={'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'authorization,content-type'};
   const reply=(json,status=200)=>route.fulfill({headers,json,status});
   if(r.method()==='OPTIONS')return route.fulfill({headers,status:204});
   if(u.pathname.endsWith('/login'))return reply(r.postDataJSON()?.username==='teacher'?{role:'teacher',session:'T.'+'a'.repeat(43)}:{session:'b'.repeat(43)});
   if(u.pathname.endsWith('/teacher/session'))return reply({role:'teacher'});
   if(u.pathname.endsWith('/learner/overview'))return reply({cohort});
   if(u.pathname.endsWith('/learner/revision-progress'))return reply({course,progress:[]});
   if(u.pathname.endsWith('/learner/homework-assignments'))return reply({course,assignments:[assignment,previous]});
   if(u.pathname.endsWith('/learner/homework-responses')){const old=u.searchParams.get('assignmentId')===past;return reply({assignment:old?previous:assignment,quickRecallEnabled:true,responses:[{questionId:'one',status:'marked'},...(old?[{questionId:'two',status:'submitted'}]:[])]})}
   return reply({error:'Unmatched fixture request'},403);
  });
  const page=await context.newPage(),hub=origin+'/'+course.toLowerCase()+'-hub.html?year='+year;
  await page.goto(hub);const tab=page.locator('#myHomeworkTab');assert.equal(await tab.isVisible(),false);
  await page.evaluate(k=>sessionStorage.setItem(k,'b'.repeat(43)),key);
  await page.reload();await tab.waitFor();await tab.click();
  await page.locator('#myhomework.active').waitFor();await page.getByText('1 of 2 questions submitted',{exact:true}).waitFor();
  assert.equal(await tab.locator('.homework-nav-count').textContent(),'1');
  await page.getByText('Previous homework (1)',{exact:true}).click();
  await page.getByRole('link',{name:'Review homework: Fixture previous homework'}).waitFor();
  assert.equal(await page.getByRole('link',{name:'Continue homework: Fixture active homework'}).getAttribute('href'),'/homework.html?course='+course+'&year='+year+'&assignmentId='+id);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow');
  await page.goto(hub+'#myhomework');await page.locator('#myhomework.active').waitFor();await page.getByText('1 of 2 questions submitted',{exact:true}).waitFor();
  await page.evaluate(k=>{sessionStorage.removeItem(k);sessionStorage.setItem('rhs-computing-teacher-session-v1','T.'+'a'.repeat(43))},key);await page.reload();
  await page.locator('#teacherProgressTab').waitFor();assert.equal(await tab.isVisible(),false);
  console.log('PASS Homework navigation',engine.name(),course,width);await context.close();
 }}finally{await browser.close()}
}
