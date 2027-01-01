// Assigned homework. No local answer storage. Typed and paper submissions are confirmed by the server before they are locked.
import {mountPhotoPicker,renderSubmittedPhotos} from './homework-photo-picker.mjs?v=1';
import {loadHomeworkPool} from './homework-question-pool.mjs?v=2';
const API='https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1';
const n=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const button=(label,fn)=>{const b=n('button',label);b.type='button';b.onclick=fn;return b};
const learnerKey='rhs-my-work-learner-session-v1',staffKey='rhs-computing-teacher-session-v1';
const current=(host,key,bearer,isCurrent)=>host.isConnected&&sessionStorage.getItem(key)===bearer&&isCurrent();
const path='/learner/homework-responses',staffPath='/teacher/homework-responses',paperPath='/learner/homework-paper';
async function request(path,bearer,body){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),path===paperPath&&body?.action==='submit'?45000:10000);
 try{
  const r=await fetch(API+path,{method:body?'POST':'GET',cache:'no-store',headers:{authorization:'Bearer '+bearer,...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:ctrl.signal});
  if(!r.ok){const d=await r.json().catch(()=>({}));const error=Error(r.status===404?'Homework feature is not available in this pilot yet.':r.status===401?'Sign in again.':d.error||'Homework service unavailable.');error.status=r.status;throw error;}
  return await r.json();
 }finally{clearTimeout(timer)}
}
function source(pool,item){return pool.find(q=>q.id===item.questionId&&q.kind===(item.kind==='auto'?'auto':'self_marks')&&q.marks===item.maxMark)}
function answerResources(host,q){
 if(!q)return;
 const d=n('details');d.append(n('summary','Model answer and mark scheme'),n('h4','Model answer'),n('p',q.answer||'Unavailable'),n('h4','Mark scheme'),n('p',q.markScheme||'Unavailable'));host.append(d);
}
function inputLabel(label,control){const l=n('label',label+' ');l.append(control);return l}
function textArea(value,max){const t=n('textarea');t.rows=6;t.maxLength=max;t.value=value||'';t.style.width='100%';t.style.boxSizing='border-box';t.style.font='inherit';return t}
export async function mountWrittenHomework(host,{course,bearer,assignmentId,isCurrent=()=>true,loadPool=loadHomeworkPool,workspace=null}){
 const active=()=>current(host,learnerKey,bearer,isCurrent);
 if(!active())return;
 host.replaceChildren(n('p','Loading homework…'));
 let data,pool;
 try{data=await request(path+'?assignmentId='+encodeURIComponent(assignmentId),bearer);if(!active())return;if((data.typedExamOnly!==true&&data.quickRecallEnabled!==true)||data.assignment?.id!==assignmentId||!Array.isArray(data.responses))throw Error('Unexpected homework response.');pool=await loadPool(course)}
 catch(e){if(active())host.replaceChildren(n('p',e.message));return}
 if(!active())return;
 const a=data.assignment,items=[...a.core.map(q=>({...q,part:'Core'})),...a.responsive.map(q=>({...q,part:'Responsive'}))].filter(q=>q.kind==='teacher_marked'||(data.quickRecallEnabled===true&&q.kind==='auto'));if(workspace)items.sort((x,y)=>Number(x.kind!=='auto')-Number(y.kind!=='auto'));
 const responses=new Map(data.responses.map(r=>[r.questionId,r]));
 let paper=null;
 if(workspace&&items.some(q=>q.kind==='teacher_marked')){
  try{paper=await request(paperPath+'?assignmentId='+encodeURIComponent(assignmentId),bearer)}
  catch(e){if(e.status!==404){if(active())host.replaceChildren(n('p',e.message));return}}
  if(!active())return;
 }
 const photos=[],submittedPhotos=[],requestId=crypto.randomUUID();let reading=false,finishOpen=false,transitionAccepted=false,reviewIndex=-1,saveCurrent=null;
 const written=items.filter(q=>q.kind==='teacher_marked'),recall=items.filter(q=>q.kind==='auto');
 const submitted=q=>['submitted','marked'].includes(responses.get(q.questionId)?.status);
 const paperAnswered=q=>paper?.answered?.includes(q.questionId);
 const paperCall=body=>request(paperPath,bearer,{assignmentId,...body});
 const readyPaper=()=>recall.every(submitted)&&written.every(paperAnswered);
 let index=items.findIndex(q=>!['submitted','marked'].includes(responses.get(q.questionId)?.status));if(index<0)index=0;
 let busy=false,dirty=false,target=host;
 const countSubmitted=()=>items.filter(submitted).length;
 const recallComplete=()=>recall.every(submitted);
 const complete=()=>items.length>0&&items.every(submitted);
 const missing=items.filter(item=>!source(pool,item));
 const panel=()=>workspace.showPanel({assignment:a,count:countSubmitted(),total:items.length});
 const firstWritten=()=>items.findIndex(q=>q.kind==='teacher_marked');
 if(workspace&&missing.length){host.replaceChildren(n('h2','Homework needs your teacher’s attention'),n('p','One or more assigned questions are unavailable. Your saved answers are safe. Please tell your teacher. No answers have been changed.'),workspace.returnLink());return}
 if(workspace&&recallComplete()&&written.some(q=>responses.has(q.questionId)||paperAnswered(q)))transitionAccepted=true;
 const confirmLeave=()=>!dirty||(workspace?workspace.confirm({title:'Unsaved answer',message:'Your answer has not been saved. Leave this question and discard your changes?',accept:'Discard changes',cancel:'Keep working'}):window.confirm('Discard unsaved changes to this answer?'));
 workspace?.setLeaveGuard(async()=>{
  if(busy||reading)return false;
  if(photos.length&&!paper?.submittedAt)return workspace.confirm({title:'Leave homework?',message:'Your question ticks are saved, but these photographs have not been submitted. You will need to attach them again.',accept:'Leave homework',cancel:'Keep working'});
  if(workspace&&dirty&&saveCurrent)return await saveCurrent();
  return await confirmLeave();
 },()=>busy||dirty||reading||Boolean(photos.length&&!paper?.submittedAt));
 function paintRecall(item,q,saved,select){
  if(saved?.status==='marked'){
   target.append(n('p','Your answer: '+saved.answer),n('p','Quick Recall mark: '+saved.mark+'/1'),n('p',saved.feedback||''));
   if(!workspace&&index+1<items.length)target.append(button('Next question',()=>{index++;dirty=false;paint()}));
   return;
  }
  if(!q.recall){target.append(n('p','This question has no reviewed automatic marking rule.'));return}
  const choice=q.recall.format==='choice',answer=choice?n('select'):n('input');
  if(choice){const empty=n('option','Choose your answer');empty.value='';answer.append(empty);for(const v of q.recall.options){const o=n('option',v);o.value=v;answer.append(o)}}
  else{answer.type='text';answer.maxLength=3000;for(const event of ['paste','cut','drop'])answer.addEventListener(event,e=>e.preventDefault())}
  const status=n('p');status.setAttribute('role','status');
  const submit=button('Check answer',async()=>{
   if(!active()||busy||!answer.value.trim())return;
   const body={assignmentId,questionId:item.questionId,answer:answer.value,action:'submit',version:saved?.version||0};
   busy=true;answer.disabled=select.disabled=submit.disabled=true;status.textContent='Checking…';
   try{const d=await request(path,bearer,body);if(!active())return;const r=d.response;
    if(r?.questionId!==item.questionId||r.answer!==body.answer||r.status!=='marked'||![0,1].includes(r.mark)||r.version!==body.version+1)throw Error('Unable to confirm answer. Retry the same answer.');
    responses.set(item.questionId,r);busy=false;dirty=false;paint();
   }catch(e){if(active()){busy=false;answer.disabled=select.disabled=false;submit.disabled=!answer.value.trim();submit.hidden=false;status.textContent=e.message+' Your answer is still here. Please retry.'}}
  });
  submit.disabled=true;
  const changed=()=>{dirty=Boolean(answer.value.trim());submit.disabled=!answer.value.trim()};
  answer.oninput=changed;
  answer.onchange=()=>{changed();if(workspace&&choice&&answer.value.trim()&&!busy)submit.click()};
  if(workspace){
   submit.className='hw-primary';
   if(choice){submit.hidden=true;target.append(n('p','Choose an answer to check it automatically.','hw-recall-hint'))}
   else answer.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(!submit.disabled)submit.click()}});
  }
  target.append(inputLabel('Your Quick Recall answer',answer),submit,status);
 }
 function chooseMethod(){
  if(workspace){showTransition();return}
  host.replaceChildren(n('h3',a.title),n('p','How will you complete your written answers?'),n('p','Quick Recall is always answered on screen. Choose one method for all written questions.'));
  const status=n('p');status.setAttribute('role','status');
  const buttons=[];
  for(const [mode,label,description] of [['typed','Type my answers','Complete all written answers on screen.'],['paper','Write on paper','Label your answers and upload photographs together at the end.']]){
   const card=n('section',undefined,'hw-method-card'),choose=button(label,async()=>{if(busy)return;busy=true;buttons.forEach(b=>b.disabled=true);
    try{paper=await paperCall({action:'choose',mode});if(!active())return;busy=false;paint()}catch(e){if(active()){busy=false;buttons.forEach(b=>b.disabled=false);status.textContent=e.message}}
   });choose.className='hw-primary';buttons.push(choose);card.append(n('p',description),choose);host.append(card);
  }host.append(status);
 }
 function showTransition(){
  const box=panel(),score=recall.reduce((sum,q)=>sum+(responses.get(q.questionId)?.mark||0),0);
  if(recall.length){box.append(n('h2','Quick Recall complete'),n('p',score+' / '+recall.length+' marks · '+recall.length+' / '+recall.length+' submitted','hw-score'));const review=n('details');review.append(n('summary','Review your Quick Recall answers'));for(const item of recall){const r=responses.get(item.questionId),q=source(pool,item);review.append(n('h4',q.text),n('p','Your answer: '+r.answer+' · '+r.mark+'/1'),n('p',r.feedback||''))}box.append(review)}
  box.append(n('h2','Exam Practice'),n('p','Choose how to complete your written answers. You will use the same method for all exam questions.'));
  const status=n('p');status.setAttribute('role','status');const cards=n('div',undefined,'hw-method-grid'),buttons=[];
  const choices=[['typed','⌨','Type my answers',['Type each answer in your own words. Cut and paste is disabled unless an accessibility exception applies.','Click Next to submit and lock your answer, then review the model answer and mark scheme.']],['paper','✎','Write on paper',['Clearly write the question number and your answer on paper.','Photograph your completed work, check the previews and upload all images together at the end.','Model answers and mark schemes appear only after successful submission.']]];
  for(const [mode,icon,label,instructions] of choices){
   if(paper?.mode&&paper.mode!==mode||!paper?.enabled&&mode==='paper')continue;
   const card=n('section',undefined,'hw-method-card'),symbol=n('span',icon,'hw-method-icon');symbol.setAttribute('aria-hidden','true');card.append(symbol,n('h3',mode==='typed'?'Type on screen':'Write on paper'));
   const list=n('ul');instructions.forEach(t=>list.append(n('li',t)));card.append(list);
   const choose=button(paper?.mode?'Continue to Exam Practice':label,async()=>{if(busy)return;busy=true;buttons.forEach(b=>b.disabled=true);
    try{if(paper?.enabled&&!paper.mode)paper=await paperCall({action:'choose',mode});if(!active())return;transitionAccepted=true;busy=false;index=Math.max(firstWritten(),items.findIndex(q=>q.kind==='teacher_marked'&&!submitted(q)));paint()}
    catch(e){if(active()){busy=false;buttons.forEach(b=>b.disabled=false);status.textContent=e.message}}
   });choose.className='hw-primary';buttons.push(choose);card.append(choose);cards.append(card);
  }
  box.append(cards,n('p','Your original answers cannot be changed after submission. Your teacher will see the original work.'),status);
 }
 function showComplete(){
  saveCurrent=null;dirty=false;const box=panel(),score=recall.reduce((sum,q)=>sum+(responses.get(q.questionId)?.mark||0),0);
  box.append(n('h2','Homework complete!'),n('p',countSubmitted()+' / '+items.length+' submitted','hw-score'));
  if(recall.length)box.append(n('p','Quick Recall: '+score+' / '+recall.length+' marks'));
  if(written.length)box.append(n('p',written.every(q=>responses.get(q.questionId)?.status==='marked')?'Your teacher has marked your written answers.':'Your written answers have been submitted for teacher marking.'));
  box.append(workspace.returnLink());
  if(paper?.mode==='paper'){
   box.append(n('p','Homework submitted · '+paper.photoCount+' photographs received.'));
   if(submittedPhotos.length){const pictureBox=n('section');pictureBox.append(n('h3','Your submitted photographs'));const grid=n('div');renderSubmittedPhotos(grid,{photoCount:submittedPhotos.length,photos:submittedPhotos.map((jpeg,i)=>({position:i+1,jpeg}))});pictureBox.append(grid);box.append(pictureBox)}
   else box.append(n('p','Your submitted photographs are retained for teacher marking for up to 21 days. Photograph retrieval on the student review screen is not available after reloading.'));
  }
  const review=n('section',undefined,'hw-review');review.append(n('h2','Review your homework'));
  items.forEach((item,i)=>{const q=source(pool,item),saved=responses.get(item.questionId),entry=n('details',undefined,'hw-review-item');entry.append(n('summary','Question '+(i+1)+' · '+(item.kind==='auto'?'Quick Recall':item.maxMark+' marks')),n('p',q.text));
   if(item.kind==='auto')entry.append(n('p','Your answer: '+saved.answer),n('p','Quick Recall mark: '+saved.mark+'/1'),n('p',saved.feedback||''));
   else{if(paper?.mode!=='paper')entry.append(n('h4','Your submitted answer'),n('p',saved.answer));entry.append(n('p',saved.status==='marked'?'Teacher mark: '+saved.mark+'/'+item.maxMark:'Awaiting teacher marking'));if(saved.feedback)entry.append(n('p',saved.feedback));answerResources(entry,q)}
   if(i===reviewIndex){entry.open=true;const resources=entry.querySelector('details');if(resources)resources.open=true}
   review.append(entry)
  });box.append(review);
 }
 function showPaperQuestions(){
  const q=source(pool,written[0]),view=workspace.render({assignment:a,items,responses,index:firstWritten(),count:countSubmitted(),question:q,goTo:()=>false,paper,phase:'Exam Practice'});
  workspace.showPaper();target=view.questionHost;saveCurrent=null;dirty=false;
  target.append(n('p','Write every numbered answer on paper. Tick each question when answered, then attach clear photographs below.','hw-recall-hint'));
  const ticks=[],guideButtons=[],message=n('p');message.setAttribute('role','status');
  const send=button('Submit homework',async()=>{
   if(busy||reading||!readyPaper()||!photos.length)return;
   if(!await workspace.confirm({title:'Submit paper homework?',message:'Check that all numbered answers are readable. Your photographs will be locked and sent to your teacher.',accept:'Submit homework',cancel:'Keep checking'}))return;
   if(!active()||busy||reading)return;busy=true;sync();picker.render();message.textContent='Uploading photographs…';
   try{const result=await paperCall({action:'submit',version:paper.version,requestId,photos:[...photos]});if(!active())return;
    if(!result.submittedAt||!Array.isArray(result.responses)||result.photoCount!==photos.length||!written.every(q=>result.responses.some(r=>r.questionId===q.questionId&&['submitted','marked'].includes(r.status))))throw Error('Submission not confirmed. Reload to check before retrying.');
    paper=result;for(const r of result.responses)responses.set(r.questionId,r);submittedPhotos.push(...photos);photos.length=0;busy=false;dirty=false;paint();
   }catch(e){if(active()){busy=false;sync();picker.render();message.textContent=e.message+' Your photographs remain here.'}}
  });send.className='hw-primary';
  const sync=()=>{send.disabled=busy||reading||!readyPaper()||!photos.length;for(const tick of ticks)tick.disabled=busy||reading;for(const b of guideButtons)b.disabled=busy||reading;workspace.navigation.disabled=busy||reading};
  for(const item of written){
   const q=source(pool,item),i=items.indexOf(item),card=n('section',undefined,'hw-paper-question');
   card.append(n('h3','Question '+(i+1)+' · '+item.maxMark+' marks'),n('p',q.text,'hw-question'));
   const guide=button('Revision Guide',()=>workspace.showGuide(q.refs?.[0]||''));guideButtons.push(guide);card.append(guide);
   const tick=n('input');tick.type='checkbox';tick.checked=paperAnswered(item);ticks.push(tick);
   const label=inputLabel('I have answered Question '+(i+1)+' on paper',tick);label.className='hw-paper-tick';card.append(label);
   tick.onchange=async()=>{if(busy)return;const checked=tick.checked;busy=true;sync();picker.render();message.textContent='Saving…';
    try{paper=await paperCall({action:'tick',questionId:item.questionId,checked,version:paper.version});if(active()){busy=false;message.textContent='Answer checklist saved.';sync();picker.render()}}
    catch(e){if(active()){busy=false;tick.checked=paperAnswered(item);message.textContent=e.message;sync();picker.render()}}
   };target.append(card);
  }
  target.append(n('h3','Upload your handwritten answers'));const pickerHost=n('div');target.append(pickerHost,send,message);
  const picker=mountPhotoPicker(pickerHost,{photos,onChange:sync,onBusy:value=>{reading=value;sync()},locked:()=>busy});
  sync();
 }
 function paint(){
  if(!active())return;
  if(workspace){
   saveCurrent=null;
   if(complete()){showComplete();return}
   if(recallComplete()&&written.length&&!transitionAccepted){showTransition();return}
   if(recallComplete()&&paper?.mode==='paper'){showPaperQuestions();return}
   if(!recallComplete()&&items[index]?.kind!=='auto')index=items.findIndex(q=>q.kind==='auto'&&!submitted(q));
  }else if(paper?.enabled&&!paper.mode){chooseMethod();return}
  finishOpen=false;
  const count=items.filter(q=>['submitted','marked'].includes(responses.get(q.questionId)?.status)).length;
  const item=items[index],q=item?source(pool,item):null,saved=item?responses.get(item.questionId):null;
  const canGo=next=>next>=0&&next<items.length&&(!workspace||((!recallComplete()?items[next].kind==='auto':transitionAccepted&&items[next].kind==='teacher_marked')&&(submitted(items[next])||next===items.findIndex(q=>!submitted(q)))));
  const goTo=async next=>{const from=index;if(busy||reading||!Number.isInteger(next)||!canGo(next)||(next===index&&!finishOpen))return false;if(dirty&&saveCurrent){if(!await saveCurrent())return false}else if(!await confirmLeave())return false;if(busy||reading||index!==from||!active())return false;index=next;dirty=false;paint();return true};
  let select;
  if(workspace){
   const view=workspace.render({assignment:a,items,responses,index,count,question:q,goTo,paper,canGo,phase:item?.kind==='auto'?'Quick Recall':'Exam Practice',finish:null});
   target=view.questionHost;select=view.navigation;
  }else{
   target=host;host.replaceChildren(n('h3',a.title),n('p','Assigned homework · due '+a.dueDate.split('-').reverse().join('/')));
   target.append(n('p',count+' of '+items.length+' answers submitted.'+(data.quickRecallEnabled?'':' Quick Recall is not yet enabled.')));
   select=n('select');items.forEach((q,i)=>{const o=n('option',(i+1)+'. '+q.part+' · '+q.maxMark+' marks · '+(responses.get(q.questionId)?.status||'not started'));o.value=String(i);select.append(o)});select.value=String(index);
   select.onchange=async()=>{if(!await goTo(Number(select.value)))select.value=String(index)};
   if(items.length)target.append(inputLabel('Question',select));
  }
  if(!items.length){target.append(n('p','No available questions in this assignment.'));return}
  if(!q){target.append(n('p','This question is unavailable in the current written homework bank. No response can be entered.'));return}
  target.append(n(workspace?'p':'h4',(workspace?'':item.part+' · ')+(item.kind==='auto'?'Quick Recall · 1 mark':'Exam Practice · '+item.maxMark+' marks'),'hw-question-meta'),n('p',q.text,'hw-question'));
  if(item.kind==='auto'){paintRecall(item,q,saved,select);if(workspace&&!submitted(item))workspace.setNext('Next ›',()=>{},false);return}
  const locked=['submitted','marked'].includes(saved?.status),answer=textArea(saved?.answer,3000);
  answer.readOnly=locked;target.append(inputLabel(locked?'Submitted original answer':'Your answer',answer));
  if(locked){
   target.append(n('p',saved.status==='marked'?'Teacher mark: '+saved.mark+'/'+item.maxMark:'Submitted · awaiting teacher marking'));
   if(saved.feedback)target.append(n('p',saved.feedback));
   answerResources(target,q);if(workspace){const details=target.querySelector('details');if(details)details.open=true;workspace.setNext('Next ›',()=>void goTo(index+1),canGo(index+1))}
   if(!workspace&&index+1<items.length)target.append(button('Next question',()=>{index++;dirty=false;paint()}));
   return;
  }
  // Original independent answer policy: no paste, cut or drop in this field.
  for(const event of ['paste','cut','drop'])answer.addEventListener(event,e=>e.preventDefault());
  const msg=n('p',saved?'Saved draft.':'Not saved yet.');msg.setAttribute('role','status');
  const save=button('Save draft',()=>send('save')),submit=button('Submit original answer',async()=>{if(busy||!answer.value.trim())return;if(window.confirm('Submit and lock this original answer?'))void send('submit')});
  const next=button('Next question',()=>{void goTo(index+1)});
  if(index+1>=items.length)next.hidden=true;
  const sync=()=>{save.disabled=busy;submit.disabled=busy||!answer.value.trim();select.disabled=busy;next.disabled=busy;answer.readOnly=busy;if(workspace)workspace.setNext(index===items.length-1?'Finish homework ›':'Next ›',()=>void send('submit'),!busy&&Boolean(answer.value.trim()))};
  answer.oninput=()=>{dirty=true;msg.textContent='Unsaved changes';sync()};if(workspace){const controls=n('div',undefined,'hw-answer-actions');save.className='hw-secondary';submit.className='hw-primary';controls.append(save);target.append(n('p','Click Next to submit and lock your answer. You can then review the model answer.','hw-recall-hint'),controls,msg);saveCurrent=()=>send('save',false)}else target.append(save,submit,next,msg);sync();
  async function send(action,repaint=true){
   if(!active()||busy||(action==='submit'&&!answer.value.trim()))return false;
   busy=true;sync();msg.textContent='Saving…';
   const body={assignmentId,questionId:item.questionId,answer:answer.value,action,version:saved?.version||0};
   try{
    const d=await request(path,bearer,body);if(!active())return;
    if(d.response?.questionId!==item.questionId||d.response.answer!==body.answer||d.response.status!==(action==='submit'?'submitted':'draft')||d.response.version!==body.version+1)throw Error('Unable to confirm save. Retry this same answer.');
    responses.set(item.questionId,d.response);busy=false;dirty=false;if(action==='submit')reviewIndex=index;if(repaint)paint();else{msg.textContent='Saved draft.';sync()}return true;
   }catch(e){if(active()){busy=false;msg.textContent=e.message+' Your answer remains on this screen.';sync()}return false}
  }
 }
 paint();
}
export async function mountHomeworkMarking(host,{course,year,bearer,isCurrent=()=>true,loadPool=loadHomeworkPool}){
 const active=()=>current(host,staffKey,bearer,isCurrent);
 if(!active())return;
 host.replaceChildren(n('p','Loading submitted written answers…'));
 const cohort='Y'+year;
 let data,pool;
 try{data=await request(staffPath+'?cohort='+cohort,bearer);if(!active())return;if(data.cohort!==cohort||(data.typedExamOnly!==true&&data.quickRecallEnabled!==true)||!Array.isArray(data.students))throw Error('Unexpected homework report.');pool=await loadPool(course)}
 catch(e){if(active())host.replaceChildren(n('p',e.message));return}
 if(!active())return;
 host.replaceChildren(n('h3','Mark homework · Year '+year));
 const totals=n('p');host.append(totals);
 function summary(){
  const all=data.students.flatMap(s=>s.assignments.flatMap(a=>[...a.core,...a.responsive].filter(q=>q.kind==='teacher_marked'||(data.quickRecallEnabled&&q.kind==='auto')).map(q=>a.responses.find(r=>r.questionId===q.questionId))));
  totals.textContent=all.filter(r=>r?.status==='submitted').length+' awaiting marking · '+all.filter(r=>r?.status==='marked').length+' marked · '+all.filter(r=>!r||r.status==='draft').length+' not submitted.'+(data.quickRecallEnabled?'':' Written answers only.');
 }
 summary();
 for(const student of data.students){
  const block=n('section',undefined,'tp-rag tp-rag-grey');block.append(n('h4',student.username));host.append(block);
  if(!student.assignments.length)block.append(n('p','No assigned homework.'));
  for(const a of student.assignments){
   const group=n('details');group.append(n('summary',a.title+' · due '+a.dueDate.split('-').reverse().join('/')));block.append(group);
   if(a.responses.some(r=>r.answer==='Handwritten answer — see homework photographs.')){
    const photoHost=n('div'),load=button('View submitted photographs',async()=>{load.disabled=true;photoHost.textContent='Loading photographs…';try{
     const params=new URLSearchParams({cohort,username:student.username,assignmentId:a.id});
     const result=await request('/teacher/homework-photos?'+params,bearer);if(active())renderSubmittedPhotos(photoHost,result);
    }catch(e){if(active())photoHost.textContent=e.message}finally{if(active())load.disabled=false}});
    group.append(load,photoHost);
   }
   for(const item of [...a.core,...a.responsive].filter(q=>q.kind==='teacher_marked'||(data.quickRecallEnabled&&q.kind==='auto'))){
    const q=source(pool,item),row=n('section');group.append(row);
    let saved=a.responses.find(r=>r.questionId===item.questionId),busy=false;
    function draw(){
     row.replaceChildren(n('h4',item.maxMark+' marks'),n('p',q?.text||'Question unavailable in current bank.'));
     if(!saved||saved.status==='draft'){row.append(n('p','Not submitted'));return}
     row.append(n('h4','Original submitted answer'),n('p',saved.answer));
     if(item.kind==='auto'){row.append(n('p','Automatically marked: '+saved.mark+'/1'),n('p',saved.feedback||''));return}
     answerResources(row,q);
     if(!q?.markScheme){row.append(n('p','Mark scheme unavailable; marking disabled.'));return}
     const form=n('form'),mark=n('input');mark.type='number';mark.min='0';mark.max=String(item.maxMark);mark.step='1';mark.required=true;mark.value=saved.mark??'';
     const feedback=textArea(saved.feedback,2000),submit=n('button',saved.status==='marked'?'Update mark':'Save mark');submit.type='submit';
     const status=n('p',saved.status==='marked'?'Marked '+saved.mark+'/'+item.maxMark:'Awaiting marking');status.setAttribute('role','status');
     form.append(inputLabel('Mark out of '+item.maxMark,mark),n('div'),inputLabel('Feedback',feedback),submit,status);row.append(form);
     form.onsubmit=async e=>{
      e.preventDefault();if(busy||!active()||!form.reportValidity())return;
      const body={cohort,username:student.username,assignmentId:a.id,questionId:item.questionId,version:saved.version,mark:Number(mark.value),feedback:feedback.value};
      busy=true;submit.disabled=mark.disabled=feedback.disabled=true;status.textContent='Saving mark…';
      try{const d=await request(staffPath,bearer,body);if(!active())return;if(d.response?.questionId!==item.questionId||d.response.status!=='marked'||d.response.mark!==body.mark||d.response.version!==body.version+1||d.response.answer!==saved.answer)throw Error('Unable to confirm mark. Retry the same mark.');
       a.responses[a.responses.findIndex(r=>r.questionId===item.questionId)]=d.response;saved=d.response;busy=false;summary();draw();
      }catch(e){if(active()){busy=false;submit.disabled=mark.disabled=feedback.disabled=false;status.textContent=e.message}}
     };
    }
    draw();
   }
  }
 }
}
