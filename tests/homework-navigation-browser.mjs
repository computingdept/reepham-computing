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
  await page.goto(hub);const tab=page.locator('#myHomeworkTab'),practice=page.locator('.computing-practice-trigger'),account=page.locator('.computing-shared-account'),practiceMenu=page.locator('#computing-practice-menu'),accountMenu=page.locator('#computing-account-menu');
  await practice.waitFor();assert.equal(await tab.isVisible(),false);assert.equal(await account.getAttribute('aria-label'),'Log in');
  await practice.click();await practiceMenu.getByRole('button',{name:'Revision',exact:true}).waitFor();
  assert.equal(await practiceMenu.getByRole('link',{name:'CodeLab',exact:true}).count(),1);
  assert.equal(await practiceMenu.getByRole('link',{name:'Skills',exact:true}).count(),1);
  await page.keyboard.press('Escape');assert.equal(await practiceMenu.isVisible(),false);
  await page.evaluate(k=>sessionStorage.setItem(k,'b'.repeat(43)),key);
  await page.reload();await tab.waitFor();await tab.click();
  await page.locator('#myhomework.active').waitFor();await page.getByText('1 of 2 questions submitted',{exact:true}).waitFor();
  await tab.locator('.homework-nav-count').waitFor();
  assert.equal(await tab.locator('.homework-nav-count').textContent(),'1');
  assert.equal(await tab.locator('.homework-nav-count').getAttribute('data-overdue'),'false');
  await account.click();await accountMenu.getByRole('button',{name:'My Progress',exact:true}).click();
  await page.locator('#myprogress.active').waitFor();assert.equal(await accountMenu.isVisible(),false);
  await tab.click();await page.getByText('1 of 2 questions submitted',{exact:true}).waitFor();
  await practice.click();const bounds=await practiceMenu.boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width+1,'Dropdown inside viewport');
  await practiceMenu.getByRole('button',{name:'Revision',exact:true}).click();await page.locator('#revisionhub.active').waitFor();
  assert.equal(await practice.getAttribute('data-active'),'true');await tab.click();await page.getByText('1 of 2 questions submitted',{exact:true}).waitFor();
  await page.getByText('Previous homework (1)',{exact:true}).click();
  await page.getByRole('link',{name:'Review homework: Fixture previous homework'}).waitFor();
  assert.equal(await page.getByRole('link',{name:'Continue homework: Fixture active homework'}).getAttribute('href'),'/homework.html?course='+course+'&year='+year+'&assignmentId='+id);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow');
  await page.goto(hub+'#myhomework');await page.locator('#myhomework.active').waitFor();await page.getByText('1 of 2 questions submitted',{exact:true}).waitFor();
  await page.evaluate(k=>{sessionStorage.removeItem(k);sessionStorage.setItem('rhs-computing-teacher-session-v1','T.'+'a'.repeat(43))},key);await page.reload();
  await account.waitFor();await account.click();await accountMenu.getByRole('button',{name:'Teacher Progress',exact:true}).waitFor();assert.equal(await tab.isVisible(),false);
  assert.equal(await accountMenu.getByRole('button',{name:'My Progress',exact:true}).count(),0);
  await accountMenu.getByRole('button',{name:'Teacher Progress',exact:true}).click();await page.locator('#teacherprogress.active').waitFor();
  // Standalone CodeLab has the same grouped navigation and preserves the year.
  await page.goto(origin+(course==='J277'?'/exercise/coding-lab/':'/exercise/h446/coding-lab/')+'?year='+year);
  await page.locator('.computing-practice-trigger').waitFor();
  await page.locator('.computing-practice-trigger').click();
  await page.locator('#computing-practice-menu').getByRole('link',{name:'Revision',exact:true}).waitFor();
  await page.keyboard.press('Escape');
  const colours=await page.evaluate(async()=>{
    const {paintHomeworkBadge}=await import('/assets/homework-nav-count.mjs');
    const node=document.createElement('button'),a={id:'a',dueDate:'2000-01-01',core:[{}],responsive:[]};
    paintHomeworkBadge(node,[a],new Map([['a',{count:0}]]));const overdue=node.querySelector('.homework-nav-count').dataset.overdue;
    paintHomeworkBadge(node,[a],new Map([['a',{count:1}]]));return {overdue,cleared:!node.querySelector('.homework-nav-count')};
  });assert.deepEqual(colours,{overdue:'true',cleared:true});
  console.log('PASS Homework navigation',engine.name(),course,width);await context.close();
 }}finally{await browser.close()}
}
