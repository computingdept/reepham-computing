// Assigned homework. No local answer storage. Typed and paper submissions are confirmed by the server before they are locked.
import {mountPhotoPicker,renderSubmittedPhotos} from './homework-photo-picker.mjs?v=2';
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
 const photos=[],submittedPhotos=[],requestId=crypto.randomUUID();let photoState='idle',photoError='',photoRequest=null;let reading=false,finishOpen=false,transitionAccepted=false,reviewIndex=-1,saveCurrent=null;
 const written=items.filter(q=>q.kind==='teacher_marked'),recall=items.filter(q=>q.kind==='auto');
 const submitted=q=>['submitted','marked'].includes(responses.get(q.questionId)?.status);
 const paperAnswered=q=>paper?.answered?.includes(q.questionId);
 const paperCall=body=>request(paperPath,bearer,{assignmentId,...body});
 const readyPaper=()=>recall.every(submitted)&&written.length>0;
 let index=items.findIndex(q=>!['submitted','marked'].includes(responses.get(q.questionId)?.status));if(index<0)index=0;
 let busy=false,dirty=false,target=host;
 const countSubmitted=()=>items.filter(submitted).length;
 const recallComplete=()=>recall.every(submitted);
 const complete=()=>items.length>0&&items.every(submitted);
 const missing=items.filter(item=>!source(pool,item));
 const panel=()=>workspace.showPanel({assignment:a,count:countSubmitted(),total:items.length});
 const firstWritten=()=>items.findIndex(q=>q.kind==='teacher_marked');
 if(workspace&&missing.length){host.replaceChildren(n('h2','Homework needs your teacher’s attention'),n('p','One or more assigned questions are unavailable. Your saved answers are safe. Please tell your teacher. No answers have been changed.'),workspace.returnLink());return}
 if(workspace&&recallComplete()&&(paper?.mode||written.some(q=>responses.has(q.questionId))))transitionAccepted=true;
 const confirmLeave=()=>!dirty||(workspace?workspace.confirm({title:'Unsaved answer',message:'Your answer has not been saved. Leave this question and discard your changes?',accept:'Discard changes',cancel:'Keep working'}):window.confirm('Discard unsaved changes to this answer?'));
 workspace?.setLeaveGuard(async()=>{
  if(busy||reading)return false;
  if(photos.length&&!paper?.submittedAt)return workspace.confirm({title:'Leave homework?',message:'These photographs have not been submitted. You will need to attach them again.',accept:'Leave homework',cancel:'Keep working'});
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
   const card=n('section',undefined,'hw-method-card'),symbol=methodIcon(mode);card.append(symbol,n('h3',mode==='typed'?'Type on screen':'Write on paper'));
   const list=n('ul');instructions.forEach(t=>list.append(n('li',t)));card.append(list);
   const choose=button(paper?.mode?'Continue to Exam Practice':label,async()=>{if(busy)return;busy=true;buttons.forEach(b=>b.disabled=true);
    try{if(paper?.enabled&&!paper.mode)paper=await paperCall({action:'choose',mode});if(!active())return;transitionAccepted=true;busy=false;index=Math.max(firstWritten(),items.findIndex(q=>q.kind==='teacher_marked'&&!submitted(q)));paint()}
    catch(e){if(active()){busy=false;buttons.forEach(b=>b.disabled=false);status.textContent=e.message}}
   });choose.className='hw-primary';buttons.push(choose);card.append(choose);cards.append(card);
  }
  box.append(cards,n('p','Your original answers cannot be changed after submission. Your teacher will see the original work.'),status);
 }
 function methodIcon(mode){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 48 48');svg.setAttribute('class','hw-method-icon');svg.setAttribute('aria-hidden','true');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','2.4');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
  const path=document.createElementNS(ns,'path');path.setAttribute('d',mode==='typed'?'M5 12h38v25H5z M11 19h2m5 0h2m5 0h2m5 0h2m5 0h1M11 25h2m5 0h2m5 0h2m5 0h2m5 0h1M11 31h4m4 0h14m4 0h2':'M29 6H9v36h30V24M15 14h10m-10 7h7m-7 7h5m3 3 3-10L39 8l7 7-13 13-10 3zm13-20 7 7');svg.append(path);return svg
 }
 async function loadOwnPhotos(){
  if(photoRequest)return photoRequest;
  photoState='loading';
  photoRequest=(async()=>{
   try{
    const data=await request('/learner/homework-photos?assignmentId='+encodeURIComponent(assignmentId),bearer);
    if(!active())return;
    if(typeof data.expired!=='boolean'||data.photoCount!==paper.photoCount||!Array.isArray(data.photos))throw Error('Photographs could not be confirmed.');
    submittedPhotos.length=0;
    if(data.expired){photoState='expired';return}
    if(data.photos.length!==data.photoCount||data.photos.some((p,i)=>p.position!==i+1||typeof p.jpeg!=='string'||p.jpeg.length>180000||!p.jpeg.startsWith('/9j/')))throw Error('Some photographs could not be retrieved.');
    submittedPhotos.push(...data.photos.map(p=>p.jpeg));photoState='ready';
   }catch(e){if(active()){photoState='error';photoError=e.message}}
   finally{photoRequest=null}
  })();return photoRequest
 }
 function comparison(item,i,{photo=false}={}){
  const q=source(pool,item),saved=responses.get(item.questionId),root=n('section',undefined,'hw-comparison');
  root.append(n('h3','Question '+(i+1)+' · '+item.maxMark+' '+(item.maxMark===1?'mark':'marks')),n('p',q.text,'hw-review-stem'));
  const columns=n('div',undefined,'hw-comparison-grid'),own=n('section',undefined,'hw-compare-own'),model=n('section',undefined,'hw-compare-model');
  own.append(n('h4',photo?'Your handwritten work':'Your answer'));
  if(photo){
   if(paper.expiresAt&&Date.parse(paper.expiresAt)<=Date.now()){submittedPhotos.length=0;photoState='expired'}
   if(submittedPhotos.length&&photoState!=='expired'){
    let photoIndex=0;const img=n('img');img.className='hw-review-photo';const caption=n('p',undefined,'hw-recall-hint');
    const previous=button('‹ Photo',()=>{photoIndex--;draw()}),nextPhoto=button('Photo ›',()=>{photoIndex++;draw()});
    const enlarge=button('Enlarge photograph',()=>{const d=n('dialog',undefined,'hw-photo-dialog'),big=n('img');big.src=img.src;big.alt=img.alt;d.append(button('Close',()=>d.close()),big);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal()});
    const draw=()=>{img.src='data:image/jpeg;base64,'+submittedPhotos[photoIndex];img.alt='Submitted photograph '+(photoIndex+1);caption.textContent='Photo '+(photoIndex+1)+' of '+submittedPhotos.length;previous.disabled=photoIndex===0;nextPhoto.disabled=photoIndex===submittedPhotos.length-1};
    const controls=n('div',undefined,'hw-review-controls');controls.append(previous,caption,nextPhoto);own.append(img,controls,enlarge,n('p','Find your numbered answer on the submitted pages.','hw-recall-hint'));draw()
   }else if(photoState==='expired')own.append(n('p','Photographs expired after 21 days. Marks and feedback are retained.'));
   else{
    const status=n('p',photoState==='error'?'Unable to load photographs. '+photoError:'Loading your submitted photographs…','hw-recall-hint');status.setAttribute('role','status');own.append(status);
    const refresh=async()=>{status.textContent='Loading your submitted photographs…';await loadOwnPhotos();if(active()&&root.isConnected&&reviewIndex===i)root.replaceWith(comparison(item,i,{photo:true}))};
    if(photoState==='error')own.append(button('Retry photographs',refresh));else void refresh()
   }
  }else own.append(n('p',saved.answer,'hw-review-text'));
  if(item.kind==='auto'){own.append(n('p',saved.mark===1?'Correct · 1/1':'Incorrect · 0/1','hw-recall-hint'));model.append(n('h4','Correct answer'),n('p',q.answer||'See feedback below.','hw-review-text'))}
  else{own.append(n('p',saved.status==='marked'?'Teacher mark: '+saved.mark+'/'+item.maxMark:'Submitted · awaiting teacher marking','hw-recall-hint'));model.append(n('h4','Model answer'),n('p',q.answer||'Unavailable','hw-review-text'));const scheme=n('details');scheme.append(n('summary','Mark scheme'),n('p',q.markScheme||'Unavailable','hw-review-text'));model.append(scheme)}
  columns.append(own,model);root.append(columns);
  if(saved.feedback){const feedback=n('section',undefined,'hw-review-feedback');feedback.append(n('h4',item.kind==='auto'?'Feedback':'Teacher feedback'),n('p',saved.feedback,'hw-review-text'));root.append(feedback)}
  return root
 }
 function showComplete(){
  saveCurrent=null;dirty=false;const box=panel(),score=recall.reduce((sum,q)=>sum+(responses.get(q.questionId)?.mark||0),0);
  const summary=n('section',undefined,'hw-complete-summary'),head=n('div'),metrics=n('div',undefined,'hw-complete-metrics');
  head.append(n('h2','Homework complete!'),n('p',countSubmitted()+' / '+items.length+' submitted'),n('p',written.length?(written.every(q=>responses.get(q.questionId)?.status==='marked')?'Written answers marked.':'Written answers awaiting teacher marking.'):'All answers marked automatically.'));
  const metric=(label,value)=>{const card=n('div');card.append(n('span',label),n('strong',value));return card};metrics.append(metric('Completion','100%'));if(recall.length)metrics.append(metric('Quick Recall',score+' / '+recall.length));head.append(metrics);if(paper?.mode==='paper')head.append(n('p','Homework submitted · '+paper.photoCount+' photographs received.','hw-recall-hint'));summary.append(head,workspace.returnLink());box.append(summary);
  const review=n('section',undefined,'hw-review'),grid=n('div',undefined,'hw-review-grid'),detail=n('div',undefined,'hw-review-detail'),buttons=[];
  review.append(n('h2','Review your answers'),grid,detail);
  function select(i){reviewIndex=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));detail.replaceChildren(comparison(items[i],i,{photo:paper?.mode==='paper'&&items[i].kind==='teacher_marked'}));const controls=n('div',undefined,'hw-review-controls'),previous=button('‹ Previous question',()=>select(i-1)),next=button('Next question ›',()=>select(i+1));previous.disabled=i===0;next.disabled=i===items.length-1;controls.append(previous,n('span','Question '+(i+1)+' of '+items.length),next);detail.append(controls)}
  items.forEach((item,i)=>{const saved=responses.get(item.questionId),status=item.kind==='auto'?(saved.mark===1?'Correct':'Incorrect'):saved.status==='marked'?'Marked '+saved.mark+'/'+item.maxMark:'Awaiting marking';const tile=button('',()=>select(i));tile.className='hw-review-tile';tile.dataset.state=item.kind==='auto'?(saved.mark===1?'correct':'incorrect'):saved.status==='marked'?'marked':'pending';tile.append(n('strong','Q'+(i+1)),n('span',status));tile.setAttribute('aria-label','Question '+(i+1)+' · '+status);buttons.push(tile);grid.append(tile)});
  box.append(review);select(reviewIndex>=0?reviewIndex:paper?.mode==='paper'?firstWritten():items.findIndex(q=>q.kind==='auto'&&responses.get(q.questionId)?.mark===0)>=0?items.findIndex(q=>q.kind==='auto'&&responses.get(q.questionId)?.mark===0):0);
 }
 function showPaperQuestions(){
  const q=source(pool,written[0]),view=workspace.render({assignment:a,items,responses,index:firstWritten(),count:countSubmitted(),question:q,goTo:()=>false,paper,phase:'Exam Practice'});
  workspace.showPaper();target=view.questionHost;saveCurrent=null;dirty=false;
  target.append(n('p','Write your answers on paper. Clearly label every answer with its question number, then attach photographs below.','hw-recall-hint'));
  const guideButtons=[],message=n('p');message.setAttribute('role','status');
  const send=button('Submit homework',async()=>{
   if(busy||reading||!readyPaper()||!photos.length)return;
   if(!await workspace.confirm({title:'Ready to submit your homework?',message:'Check that question numbers are clearly labelled, all pages are included and every answer is readable. Once submitted, your photographs cannot be changed.',accept:'Submit homework',cancel:'Keep checking'}))return;
   if(!active()||busy||reading)return;busy=true;sync();picker.render();message.textContent='Submitting homework…';
   try{
    // The final confirmation replaces individual checkboxes. Use the existing
    // versioned checklist API internally so the live server's submission gate,
    // photo validation, transaction and original-answer locks remain unchanged.
    paper=await request(paperPath+'?assignmentId='+encodeURIComponent(assignmentId),bearer);
    if(!active())return;
    if(paper.mode!=='paper'||paper.submittedAt)throw Error('Homework state changed. Reload to check before retrying.');
    for(const item of written){if(!paperAnswered(item)){const next=await paperCall({action:'tick',questionId:item.questionId,checked:true,version:paper.version});if(!active())return;if(!next.answered?.includes(item.questionId))throw Error('Unable to confirm question checklist. Please retry.');paper=next}}
    const result=await paperCall({action:'submit',version:paper.version,requestId,photos:[...photos]});if(!active())return;
    if(!result.submittedAt||!Array.isArray(result.responses)||result.photoCount!==photos.length||!written.every(q=>result.responses.some(r=>r.questionId===q.questionId&&['submitted','marked'].includes(r.status))))throw Error('Submission not confirmed. Reload to check before retrying.');
    paper=result;for(const r of result.responses)responses.set(r.questionId,r);submittedPhotos.push(...photos);photoState='ready';photos.length=0;busy=false;dirty=false;reviewIndex=firstWritten();paint();
   }catch(e){if(active()){busy=false;sync();picker.render();message.textContent=e.message+' Your photographs remain here.'}}
  });send.className='hw-primary';
  const sync=()=>{send.disabled=busy||reading||!readyPaper()||!photos.length;for(const b of guideButtons)b.disabled=busy||reading;workspace.navigation.disabled=busy||reading};
  for(const item of written){
   const q=source(pool,item),i=items.indexOf(item),card=n('section',undefined,'hw-paper-question');
   const head=n('div',undefined,'hw-paper-heading'),guide=button('Question '+(i+1)+' · '+item.maxMark+' marks',()=>{guideButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===guide)));workspace.showGuide(q.refs?.[0]||'')});guide.className='hw-question-guide';guide.setAttribute('aria-label','Question '+(i+1)+' · '+item.maxMark+' marks · View Revision Guide');guide.setAttribute('aria-pressed',String(i===firstWritten()));guideButtons.push(guide);head.append(guide,n('span','↗ Guide','hw-guide-note'));card.append(head,n('p',q.text,'hw-question'));target.append(card)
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
  const locked=['submitted','marked'].includes(saved?.status);
  if(workspace&&locked){target.replaceChildren(comparison(item,index));workspace.setNext('Next ›',()=>void goTo(index+1),canGo(index+1));return}
  const answer=textArea(saved?.answer,3000);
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
