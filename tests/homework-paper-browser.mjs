import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const origin='http://127.0.0.1:8765',api='https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1';
const id='12345678-abcd-4abc-8abc-123456789abc',learner='b'.repeat(43),staff='T.'+'a'.repeat(43),auto='fixture-recall',exam='fixture-exam';
const assignment={id,title:'Synthetic paper homework',dueDate:'2099-01-08',core:[{questionId:auto,kind:'auto',maxMark:1}],responsive:[{questionId:exam,kind:'teacher_marked',maxMark:3}]};
const pool=[{id:auto,kind:'auto',marks:1,text:'A fixture statement.',recall:{format:'choice',options:['True','False']}},{id:exam,kind:'self_marks',marks:3,text:'Explain the concept.',answer:'Example answer.',markScheme:'One mark per point.'}];
const marker='Handwritten answer — see homework photographs.';
const wait=async (condition,label)=>{for(let i=0;i<100;i++){if(await condition())return;await new Promise(r=>setTimeout(r,100))}throw Error('Timed out: '+label)};
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{for(const width of [390,1280]){
 const page=await browser.newPage({viewport:{width,height:844}});
 page.setDefaultTimeout(30000);
 let state={enabled:true,mode:null,answered:[],version:0,submittedAt:null,photoCount:0,expiresAt:null},responses=[],photos=[],submissions=0,expired=false,learnerReads=0,failRead=false;
 await page.addInitScript(({learner,staff})=>{sessionStorage.setItem('rhs-my-work-learner-session-v1',learner);sessionStorage.setItem('rhs-computing-teacher-session-v1',staff)},{learner,staff});
 // Stub only the question pool and network; use the real homework page, CSS and UI modules.
 await page.route('**/assets/homework-question-pool.mjs*',r=>r.fulfill({contentType:'text/javascript',body:'export async function loadHomeworkPool(){return '+JSON.stringify(pool)+'}'}));
 await page.route(api+'/**',async route=>{
  const req=route.request(),u=new URL(req.url()),headers={'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'authorization,content-type'};
  const reply=(json,status=200)=>route.fulfill({status,headers,json});
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
  const teacher=u.pathname.includes('/teacher/');
  assert.equal(req.headers().authorization,'Bearer '+(teacher?staff:learner));
  if(req.method()==='GET'){
   if(u.pathname.endsWith('/homework-paper'))return reply(state);
   if(u.pathname.endsWith('/homework-photos')){assert.equal(u.searchParams.get('assignmentId'),id);if(!teacher){learnerReads++;assert.equal([...u.searchParams.keys()].length,1);if(failRead){failRead=false;return reply({error:'Simulated read failure'},503)}}return reply({expired,photoCount:photos.length,photos:expired?[]:photos.map((jpeg,i)=>({position:i+1,jpeg}))})}
   return reply(teacher?{cohort:'Y10',quickRecallEnabled:true,students:[{username:'Fixture student',assignments:[{...assignment,responses}]}]}:{assignment,quickRecallEnabled:true,responses});
  }
  const body=req.postDataJSON();assert.equal(body.assignmentId,id);
  if(u.pathname.endsWith('/homework-paper')){
   if(body.action==='choose'){assert.equal(body.mode,'paper');state={...state,mode:'paper',version:1};return reply(state)}
   if(body.action==='tick'){assert.equal(body.version,state.version);assert.equal(body.questionId,exam);state={...state,answered:body.checked?[exam]:[],version:state.version+1};return reply(state)}
   assert.equal(body.action,'submit');assert.equal(body.version,state.version);assert.deepEqual(state.answered,[exam]);assert.equal(responses[0].mark,1);
   assert.equal(body.photos.length,2);assert.ok(body.photos.every(p=>p.length<=180000&&p.startsWith('/9j/')));
   submissions++;if(submissions===1)return reply({error:'Simulated upload failure'},503);
   photos=body.photos;state={...state,submittedAt:'2027-01-01T12:00:00Z',expiresAt:'2027-01-22T12:00:00Z',photoCount:2,version:state.version+1};
   responses.push({questionId:exam,answer:marker,status:'submitted',version:1});return reply({...state,responses});
  }
  if(teacher){assert.equal(body.questionId,exam);assert.equal(body.version,1);responses[1]={...responses[1],status:'marked',version:2,mark:body.mark,feedback:body.feedback};return reply({response:responses[1]})}
  assert.equal(body.questionId,auto);assert.equal(body.answer,'True');responses=[{questionId:auto,answer:'True',status:'marked',version:1,mark:1,feedback:'Correct.'}];return reply({response:responses[0]});
 });
 await page.goto(origin+'/homework.html?course=J277&year=10&assignmentId='+id);
 assert.equal(await page.getByRole('button',{name:'Write on paper'}).count(),0);
 await page.getByLabel('Your Quick Recall answer').selectOption('True');
 await page.getByText('Quick Recall complete',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Write on paper'}).click();
 await page.getByRole('button',{name:'Question 2 · 3 marks · View Revision Guide'}).waitFor();
 assert.equal(await page.locator('input[type=checkbox]').count(),0);assert.equal(state.answered.length,0);
 await page.reload();await page.getByRole('button',{name:'Question 2 · 3 marks · View Revision Guide'}).waitFor();
 const finish=page.locator('.hw-question-body'),input=finish.getByLabel('Add photographs of handwritten answers'),submit=finish.getByRole('button',{name:'Submit homework',exact:true});
 assert.equal(await page.getByText('Model answer and mark scheme',{exact:true}).count(),0);
 await input.waitFor();assert.ok(await submit.isDisabled());
 // Canvas-generated large PNG, with lines and a textured region to exercise compression.
 const large=await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=3200;c.height=2400;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
  let seed=123456;const data=ctx.createImageData(800,800);
  for(let i=0;i<data.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=180+(seed>>>24)%76;data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=255}
  ctx.putImageData(data,100,100);ctx.fillStyle='#222';ctx.font='48px sans-serif';for(let y=1050;y<2300;y+=100)ctx.fillText('Synthetic numbered answer for compression testing',100,y);
  return c.toDataURL('image/png').split(',')[1];
 });
 const buf=Buffer.from(large,'base64');assert.ok(buf.length>135000,'source image exceeds encoded upload budget');
 const valid={name:'large-page.png',mimeType:'image/png',buffer:buf};
 const invalid=[
  [{name:'video.mp4',mimeType:'video/mp4',buffer:Buffer.from('video')},'Choose a photograph under 30 MB'],
  [{name:'vector.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg/>')},'Choose a photograph under 30 MB'],
  [{name:'corrupt.jpg',mimeType:'image/jpeg',buffer:Buffer.from('not a jpeg')},'This image could not be opened'],
  [{name:'over-30mb.jpg',mimeType:'image/jpeg',buffer:Buffer.alloc(30*1024*1024+1)},'Choose a photograph under 30 MB']
 ];
 for(const [file,message] of invalid){await input.setInputFiles(file);await finish.getByRole('status').filter({hasText:message}).waitFor();assert.equal(await finish.locator('.hw-photo-card').count(),0);assert.ok(await submit.isDisabled())}
 await input.setInputFiles(Array.from({length:9},(_,i)=>({...valid,name:'page-'+i+'.png'})));
 await finish.getByText('Choose no more than 8 photographs altogether.').waitFor();
 await input.setInputFiles([valid,valid]);await finish.getByText('Check the previews before submitting.').waitFor();
 const cards=finish.locator('.hw-photo-card');assert.equal(await cards.count(),2);assert.ok(await submit.isEnabled());
 for(const img of await cards.locator('img').all()){
  await wait(()=>img.evaluate(el=>el.complete&&el.naturalWidth>0),'preview image decoded');
  assert.ok(await img.evaluate(el=>Math.max(el.naturalWidth,el.naturalHeight)<=1800&&el.src.split(',')[1].length<=180000));
 }
 await cards.first().getByRole('button',{name:'Enlarge photo 1'}).click();
 await page.locator('dialog[open]').getByRole('button',{name:'Close'}).click();
 await cards.first().getByRole('button',{name:'Remove',exact:true}).click();assert.equal(await cards.count(),1);
 await input.setInputFiles(valid);await wait(()=>cards.count().then(n=>n===2),'replacement attached');
 assert.equal(submissions,0,'no upload before explicit submission');assert.equal(state.answered.length,0,'no checklist before final confirmation');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal page scrolling');
 async function send(){await submit.click();await page.locator('dialog[open]').getByRole('button',{name:'Submit homework',exact:true}).click()}
 await send();await finish.getByText(/Simulated upload failure.*Your photographs remain here/).waitFor();
 assert.equal(await cards.count(),2);await send();await page.getByText(/Homework submitted · 2 photographs received/).waitFor();
 await page.getByRole('heading',{name:'Homework complete!'}).waitFor();
 await page.getByRole('link',{name:'Return to Homework'}).waitFor();
 await page.getByText('Example answer.',{exact:true}).waitFor();assert.ok(await page.getByAltText('Submitted photograph 1').isVisible());
 assert.equal(submissions,2);assert.equal(photos.length,2);
 failRead=true;await page.reload();await page.getByText(/Homework submitted · 2 photographs received/).waitFor();assert.equal(await page.locator('input[type=file]').count(),0);
 await page.getByRole('button',{name:'Retry photographs'}).click();const ownPhoto=page.getByAltText('Submitted photograph 1');await ownPhoto.waitFor();assert.equal((await ownPhoto.getAttribute('src')).split(',')[1],photos[0]);assert.equal(learnerReads,2);
 // Synthetic touch events exercise gesture boundaries in both browser engines.
 const swipe=async(locator,dx,dy=0)=>locator.evaluate((el,{dx,dy})=>{
  const start={clientX:180,clientY:150},end={clientX:180+dx,clientY:150+dy};
  for(const [type,touches,changedTouches] of [['touchstart',[start],[start]],['touchend',[],[end]]]){
   const e=new Event(type,{bubbles:true,cancelable:true});Object.defineProperties(e,{touches:{value:touches},changedTouches:{value:changedTouches}});el.dispatchEvent(e)
  }
 },{dx,dy});
 const tap=page.getByRole('button',{name:'Tap to enlarge photograph',exact:true});
 await swipe(tap,-90);await page.getByAltText('Submitted photograph 2').waitFor();assert.equal((await page.getByAltText('Submitted photograph 2').getAttribute('src')).split(',')[1],photos[1]);
 await swipe(tap,-90);assert.ok(await page.getByAltText('Submitted photograph 2').isVisible(),'photo boundary');
 await swipe(tap,0,90);assert.ok(await page.getByAltText('Submitted photograph 2').isVisible(),'vertical swipe does not navigate');
 await swipe(tap,90);await page.getByAltText('Submitted photograph 1').waitFor();
 await page.getByRole('button',{name:'Photo ›',exact:true}).click();await page.getByAltText('Submitted photograph 2').waitFor();
 await page.waitForTimeout(420);await tap.click();const zoom=page.getByRole('dialog',{name:'Enlarged photograph'});await zoom.waitFor();await zoom.getByRole('button',{name:'Zoom in',exact:true}).click();assert.ok(await zoom.locator('.is-zoomed').count());await zoom.getByRole('button',{name:'Close',exact:true}).click();
 await swipe(page.locator('.hw-review-stem'),90);await page.getByRole('heading',{name:'Question 1 · 1 mark',exact:true}).waitFor();
 await swipe(page.locator('.hw-review-stem'),-90);await page.getByRole('heading',{name:'Question 2 · 3 marks',exact:true}).waitFor();
 assert.equal(await page.locator('input[type=file]').count(),0);
 // Mount the actual marking module using the same simulated persisted evidence.
 const teacherUrl=origin+'/__paper_teacher_fixture__';
 await page.route(teacherUrl,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><main id="host"></main>'}));
 await page.goto(teacherUrl);
 await page.evaluate(async({staff,pool})=>{const m=await import('/assets/homework-written-responses.mjs');await m.mountHomeworkMarking(document.querySelector('#host'),{course:'J277',year:'10',bearer:staff,loadPool:async()=>pool})},{staff,pool});
 const captureCSV=async label=>{const download=page.waitForEvent('download');await page.getByRole('button',{name:label,exact:true}).click();const d=await download;assert.match(d.suggestedFilename(),/\.csv$/);const stream=await d.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);return Buffer.concat(chunks).toString('utf8')};
 const csvBefore=await captureCSV('Export CSV');assert.ok(csvBefore.includes('"Fixture student"'));assert.ok(csvBefore.includes('"Total %"'));assert.ok(!csvBefore.includes(photos[0]));assert.ok(!csvBefore.includes('One mark per point.'));assert.ok(!csvBefore.includes('Synthetic feedback'));assert.ok(csvBefore.includes(',"1 to mark","No"'));
 await page.getByRole('button',{name:'Assignment '+assignment.title,exact:true}).click();
 const results=page.locator('.hm-results');await results.waitFor();assert.ok(await results.getByRole('columnheader',{name:/Quick Recall/}).isVisible());assert.ok(await results.getByRole('columnheader',{name:/Total %/}).isVisible());await results.getByRole('button',{name:'Sort by Completion'}).click();assert.equal(await results.locator('tbody tr td').nth(4).innerText(),'—');
 await page.getByRole('button',{name:'Open Fixture student · 1 to mark',exact:true}).click();
 await page.getByText('One mark per point.',{exact:true}).waitFor();
 const shown=page.getByAltText('Submitted photograph 1');await shown.waitFor();
 await wait(()=>shown.evaluate(el=>el.complete&&el.naturalWidth>0),'teacher photo decoded');
 assert.equal((await shown.getAttribute('src')).split(',')[1],photos[0]);
 await page.getByRole('button',{name:'Award 2 marks',exact:true}).click();await page.getByLabel('Feedback').fill('Synthetic feedback');
 await page.getByRole('button',{name:'Save mark & Next question'}).click();await page.getByRole('button',{name:'Open Fixture student · Marked',exact:true}).waitFor();assert.equal(await page.locator('.hm-results tbody tr td').nth(4).innerText(),'75%');const csvAfter=await captureCSV('Export results CSV');assert.ok(csvAfter.includes(',75,"Marked","No"'));assert.ok(!csvAfter.includes('Synthetic feedback'));
 await page.getByRole('button',{name:'Open Fixture student · '+assignment.title+' · 3/4 · Marked',exact:true}).waitFor();
 expired=true;await page.reload();await page.evaluate(async({staff,pool})=>{const m=await import('/assets/homework-written-responses.mjs');await m.mountHomeworkMarking(document.querySelector('#host'),{course:'J277',year:'10',bearer:staff,loadPool:async()=>pool})},{staff,pool});await page.getByRole('button',{name:'Open Fixture student · '+assignment.title+' · 3/4 · Marked',exact:true}).click();
 await page.getByText('Photographs expired after 21 days. Marks and feedback are retained.').waitFor();
 assert.ok(await page.getByText('Marked 2/3',{exact:true}).isVisible());
 await page.goto(origin+'/homework.html?course=J277&year=10&assignmentId='+id);
 await page.getByRole('button',{name:'Question 2 · Marked 2/3'}).click();await page.getByText('Teacher mark: 2/3',{exact:true}).waitFor();await page.getByText('Synthetic feedback',{exact:true}).waitFor();await page.getByText('Photographs expired after 21 days. Marks and feedback are retained.',{exact:true}).waitFor();assert.equal(await page.locator('.hw-review-photo').count(),0);
 console.log('PASS paper homework UI',engine.name(),width,'compression, invalid uploads, preview, retry, reload, teacher marking and expiry');await page.close();
 }}finally{await browser.close()}
}
