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
 // Review only: a deliberate horizontal one-finger gesture. Leave vertical
 // scrolling, pinch zoom, interactive controls and text selection alone.
 function reviewSwipe(el,move,ignore=()=>false){
  let start=null,swipedAt=0;
  el.addEventListener('touchstart',e=>{start=e.touches.length===1&&!ignore(e.target)?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
  el.addEventListener('touchmove',e=>{if(e.touches.length!==1)start=null},{passive:true});
  el.addEventListener('touchcancel',()=>{start=null},{passive:true});
  el.addEventListener('touchend',e=>{
   const from=start;start=null;if(!from||e.touches.length||!e.changedTouches.length)return;
   const t=e.changedTouches[0],dx=t.clientX-from.x,dy=t.clientY-from.y;
   if(Math.abs(dx)<55||Math.abs(dx)<1.6*Math.abs(dy))return;
   if(window.getSelection()?.toString())return;
   swipedAt=Date.now();if(e.cancelable)e.preventDefault();move(dx<0?1:-1)
  },{passive:false});
  el.addEventListener('click',e=>{if(e.detail!==0&&Date.now()-swipedAt<400){e.preventDefault();e.stopImmediatePropagation()}},true)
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
    const openPhoto=()=>{
     const d=n('dialog',undefined,'hw-photo-dialog hw-review-zoom'),big=n('img'),bar=n('div',undefined,'hw-zoom-controls'),viewport=n('div',undefined,'hw-zoom-viewport');big.src=img.src;big.alt=img.alt;
     let zoomed=false;const zoom=button('Zoom in',()=>{zoomed=!zoomed;viewport.classList.toggle('is-zoomed',zoomed);zoom.textContent=zoomed?'Zoom out':'Zoom in';zoom.setAttribute('aria-pressed',String(zoomed));if(!zoomed){viewport.scrollLeft=0;viewport.scrollTop=0}});zoom.setAttribute('aria-pressed','false');
     d.setAttribute('aria-label','Enlarged photograph');bar.append(button('Close',()=>d.close()),zoom);viewport.append(big);d.append(bar,viewport);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal()
    };
    const enlarge=button('Enlarge photograph',openPhoto),tap=button('',openPhoto);tap.className='hw-photo-tap';tap.setAttribute('aria-label','Tap to enlarge photograph');tap.append(img);
    const draw=()=>{img.src='data:image/jpeg;base64,'+submittedPhotos[photoIndex];img.alt='Submitted photograph '+(photoIndex+1);caption.textContent='Photo '+(photoIndex+1)+' of '+submittedPhotos.length;previous.disabled=photoIndex===0;nextPhoto.disabled=photoIndex===submittedPhotos.length-1};
    const controls=n('div',undefined,'hw-review-controls');controls.append(previous,caption,nextPhoto);own.append(tap,controls,enlarge,n('p','Swipe the photograph to change page. Tap to enlarge.','hw-recall-hint'));reviewSwipe(tap,step=>{const next=photoIndex+step;if(next>=0&&next<submittedPhotos.length){photoIndex=next;draw()}});draw()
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
  review.append(n('h2','Review your answers'),grid,detail);detail.classList.add('hw-question-swipe');reviewSwipe(detail,step=>select(reviewIndex+step),target=>Boolean(target.closest?.('button,input,textarea,select,a,summary,details,.hw-photo-tap,.hw-review-controls')));
  function select(i){if(i<0||i>=items.length)return;reviewIndex=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));detail.replaceChildren(comparison(items[i],i,{photo:paper?.mode==='paper'&&items[i].kind==='teacher_marked'}));const controls=n('div',undefined,'hw-review-controls'),previous=button('‹ Previous question',()=>select(i-1)),next=button('Next question ›',()=>select(i+1));previous.disabled=i===0;next.disabled=i===items.length-1;controls.append(previous,n('span','Question '+(i+1)+' of '+items.length),next);detail.append(controls)}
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
 host.replaceChildren(n('p','Loading homework marking…'));
 const cohort='Y'+year;
 let data,pool;
 try{data=await request(staffPath+'?cohort='+cohort,bearer);if(!active())return;if(data.cohort!==cohort||(data.typedExamOnly!==true&&data.quickRecallEnabled!==true)||!Array.isArray(data.students))throw Error('Unexpected homework report.');pool=await loadPool(course)}
 catch(e){if(active())host.replaceChildren(n('p',e.message));return}
 if(!active())return;
 const groups=new Map(),questions=a=>[...a.core,...a.responsive].filter(q=>q.kind==='teacher_marked'||(data.quickRecallEnabled&&q.kind==='auto')).sort((x,y)=>Number(x.kind!=='auto')-Number(y.kind!=='auto'));
 const saved=(a,q)=>a.responses.find(r=>r.questionId===q.questionId);
 const isPaper=a=>a.responses.some(r=>r.answer==='Handwritten answer — see homework photographs.');
 const counts=a=>{const all=questions(a),written=all.filter(q=>q.kind==='teacher_marked'),auto=all.filter(q=>q.kind==='auto'),pending=written.filter(q=>saved(a,q)?.status==='submitted').length,marked=written.filter(q=>saved(a,q)?.status==='marked').length,done=all.filter(q=>['marked','submitted'].includes(saved(a,q)?.status)).length;return {pending,marked,done,total:all.length,written:written.length,recall:auto.reduce((sum,q)=>sum+(saved(a,q)?.mark||0),0),recallDone:auto.filter(q=>saved(a,q)?.status==='marked').length,recallTotal:auto.length}};
 for(const student of data.students)for(const a of student.assignments){if(!groups.has(a.id))groups.set(a.id,{id:a.id,title:a.title,dueDate:a.dueDate,releaseDate:a.releaseDate,students:[]});groups.get(a.id).students.push({student,a})}
 const pending=g=>g.students.reduce((sum,x)=>sum+counts(x.a).pending,0),list=[...groups.values()].sort((a,b)=>a.dueDate.localeCompare(b.dueDate)||a.title.localeCompare(b.title)||a.id.localeCompare(b.id));
 const pupils=[...data.students].sort((a,b)=>a.username.localeCompare(b.username)),lookup=new Map();for(const g of list)for(const entry of g.students)lookup.set(entry.student.username+'|'+g.id,entry);
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 let group=null,selected=null,rowStudent=null,scope='book',index=-1,filter='all',resultSort='status',resultDirection=1,busy=false,dirty=false,photoData=null,photoKey='',photoIndex=0,photoLoading=null,notice='',scrollLeft=0,scrollTop=0,detailTarget=null;
 const style=n('style');style.textContent=`
 .hm-marking{--hm-green:#215846;--hm-line:#d7e2dc;--hm-muted:#52665b;color:#20332b;display:grid;gap:6px;min-width:0}.hm-marking .hm-book-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between}.hm-marking .hm-book-head h3{font-size:17px}.hm-marking .hm-book-title{display:flex;align-items:baseline;gap:6px 12px;flex-wrap:wrap}.hm-marking .hm-export{min-height:32px!important;padding:4px 9px!important;font-size:12px!important;white-space:nowrap}.hm-marking .hm-book-legend{gap:4px 10px;font-size:11px;line-height:1.3}
 .hm-marking *{box-sizing:border-box}.hm-marking h2,.hm-marking h3,.hm-marking h4,.hm-marking p{margin:0}.hm-marking h3{font-size:20px}.hm-marking h4{font-size:15px;color:var(--hm-green)}.hm-marking small,.hm-sub{font-size:12px;color:var(--hm-muted)}.hm-marking button{min-height:40px;cursor:pointer}.hm-marking button:disabled{opacity:.5;cursor:default}
 .hm-topline,.hm-toolbar,.hm-actions,.hm-photo-controls{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
 .hm-picker{display:grid;gap:5px;font-weight:650;min-width:0}.hm-picker select{font:inherit;padding:10px;border:1px solid var(--hm-line);border-radius:8px;width:100%;background:white;color:inherit}
 .hm-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.hm-metrics>div{border:1px solid var(--hm-line);border-radius:8px;padding:10px;background:#f6f9f7;display:grid;gap:3px}.hm-metrics strong{font-size:23px;color:var(--hm-green)}
 .hm-class{display:grid;gap:4px}.hm-class button{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:12px;text-align:left;width:100%;padding:9px 12px!important;border:1px solid var(--hm-line);background:white;color:#20332b;border-radius:7px}.hm-class button:hover{background:#f3f8f5}.hm-class button strong{overflow-wrap:anywhere}.hm-class button .hm-sub{white-space:nowrap}.hm-status{font-size:12px;font-weight:650;text-align:right}.hm-status[data-state=pending]{color:#946000}.hm-status[data-state=marked]{color:#247043}.hm-status[data-state=missing]{color:var(--hm-muted)}
 .hm-work{display:grid;gap:12px;border:1px solid var(--hm-line);border-radius:10px;padding:14px;min-width:0}.hm-work .hm-toolbar{border-bottom:1px solid var(--hm-line);padding-bottom:10px}.hm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(83px,1fr));gap:6px}.hm-grid button{display:grid;text-align:left;gap:3px;padding:8px!important;color:#20332b;background:white;border:1px solid var(--hm-line);border-radius:7px}.hm-grid button[aria-pressed=true]{background:#e5f2eb!important;color:var(--hm-green)!important;border:2px solid var(--hm-green)!important;padding:7px!important}.hm-grid small{font-size:11px}.hm-grid [data-state=pending] small{color:#946000}.hm-grid [data-state=incorrect] small{color:#a32222}.hm-grid [data-state=marked] small,.hm-grid [data-state=correct] small{color:#247043}
 .hm-stem{font-weight:600;white-space:pre-wrap;overflow-wrap:anywhere}.hm-compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.hm-pane{border:1px solid var(--hm-line);border-radius:9px;padding:12px;display:grid;align-content:start;gap:10px;min-width:0;overflow-wrap:anywhere}.hm-model{background:#eff6f1}.hm-answer{white-space:pre-wrap;overflow-wrap:anywhere}.hm-paper-img{display:block;width:100%;height:clamp(220px,42vh,480px);object-fit:contain;background:#f3f5f4}.hm-photo-dialog{width:min(950px,95vw);max-height:95vh;overflow:auto}.hm-photo-dialog img{width:100%;height:auto;display:block}
 .hm-mark-form{display:grid;gap:10px;border-top:1px solid var(--hm-line);padding-top:12px}.hm-marks{display:flex;flex-wrap:wrap;gap:7px}.hm-marks button{min-width:44px;min-height:44px;background:white;color:var(--hm-green);border:1px solid var(--hm-line);border-radius:8px;font-weight:700}.hm-marks button[aria-pressed=true],.hm-marking .hm-primary{background:var(--hm-green)!important;color:white!important;border-color:var(--hm-green)!important}.hm-feedback{display:grid;gap:5px;font-weight:650}.hm-feedback textarea{min-height:72px;width:100%;padding:9px;border:1px solid var(--hm-line);border-radius:8px;font:inherit;resize:vertical}.hm-notice{color:var(--hm-green);font-weight:650;font-size:13px}
 .hm-book-scroll{max-height:max(180px,calc(100dvh - var(--hm-book-top,120px) - 12px));overflow:auto;max-width:100%;border:1px solid var(--hm-line);border-radius:8px;position:relative;isolation:isolate}.hm-book-scroll table{width:max-content!important;min-width:100%;border-collapse:separate!important;border-spacing:0;table-layout:fixed}.hm-book-scroll th,.hm-book-scroll td{padding:3px!important;border-bottom:1px solid var(--hm-line)!important;border-right:1px solid var(--hm-line);vertical-align:middle;background:white;text-align:center!important}.hm-book-scroll thead th{position:sticky;top:0;z-index:3;background:#f2f6f3;width:130px;min-width:130px}.hm-book-scroll tr>th:first-child{position:sticky;left:0;z-index:2;min-width:150px;width:150px;background:#f8faf9;text-align:left!important}.hm-book-scroll thead tr>th:first-child{z-index:4}.hm-book-scroll button{width:100%;min-height:36px!important;padding:5px 7px!important;font-size:12px!important;border:1px solid transparent!important;border-radius:5px!important;background:transparent;color:#20332b;line-height:1.25;text-align:center}.hm-book-scroll th button{display:grid;gap:4px;white-space:normal;overflow-wrap:anywhere;text-align:inherit;font-weight:650}.hm-book-scroll th button small{font-size:11px}.hm-book-scroll .hm-book-cell{display:grid;gap:2px;font-weight:650}.hm-book-scroll .hm-book-cell small{font-size:10px;color:inherit}.hm-book-scroll .hm-book-cell[data-state=marked]{background:#e5f2eb!important;color:#215846!important}.hm-book-scroll .hm-book-cell[data-state=pending]{background:#fff1ce!important;color:#805100!important}.hm-book-scroll .hm-book-cell[data-state=overdue]{background:#fbe6e4!important;color:#932c27!important}.hm-book-scroll .hm-book-cell[data-state=notdue]{background:#edf0f2!important;color:#52665b!important}.hm-book-scroll button[aria-pressed=true]{outline:2px solid var(--hm-green);outline-offset:-2px;background:#e5f2eb!important;color:var(--hm-green)!important}.hm-book-scroll button:focus-visible{outline:2px solid var(--hm-green);outline-offset:-2px}.hm-book-legend{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--hm-muted)}.hm-book-legend span{display:inline-flex;gap:5px;align-items:center}.hm-book-legend i{display:inline-block;width:12px;height:12px;border:1px solid var(--hm-line);border-radius:3px}.hm-detail{display:grid;gap:12px;min-width:0;scroll-margin-top:12px;border-top:1px solid var(--hm-line);padding-top:12px}
 @media(min-width:701px){
 .hm-marking{gap:4px}.hm-book-scroll th,.hm-book-scroll td{padding:1px 2px!important}.hm-book-scroll tbody button{min-height:20px!important;padding:1px 4px!important;line-height:1.15;font-size:11px!important}.hm-book-scroll tbody th button{display:block;font-size:12px!important;white-space:nowrap}.hm-book-scroll .hm-book-cell{display:flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap}.hm-book-scroll .hm-book-cell small{font-size:10px;line-height:1}.hm-book-scroll thead th button{gap:2px;padding:3px 4px!important;min-height:42px!important;font-size:11px!important;line-height:1.2}.hm-book-scroll thead th button strong{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.hm-book-scroll thead th button small{font-size:10px}.hm-marking .hm-book-head{gap:4px 8px}.hm-marking .hm-book-title{gap:4px 8px}.hm-marking .hm-book-head h3{font-size:15px}.hm-marking .hm-book-legend{margin-left:auto}.hm-marking .hm-export{min-height:26px!important;padding:3px 8px!important}
 }
 @media(max-width:700px){.hm-book-scroll{max-height:65dvh}.hm-book-scroll tbody button{min-height:38px!important}}
 .hm-results-scroll{overflow:auto;max-width:100%;border:1px solid var(--hm-line);border-radius:8px}.hm-results{width:100%;min-width:670px;border-collapse:collapse;font-size:13px}.hm-results th{background:#f2f6f3;white-space:nowrap}.hm-results th,.hm-results td{border-bottom:1px solid var(--hm-line);padding:7px 10px!important;text-align:center!important;vertical-align:middle}.hm-results th:first-child,.hm-results td:first-child{text-align:left!important}.hm-results th:last-child,.hm-results td:last-child{text-align:left!important}.hm-results th button{border:0!important;background:transparent!important;color:var(--hm-green)!important;padding:2px!important;font-weight:700;font-size:12px;min-height:32px!important;white-space:nowrap}.hm-results td button{background:transparent!important;border:0!important;color:var(--hm-green)!important;padding:3px!important;font-weight:700;text-align:left;min-height:32px!important}.hm-results td small{display:block;margin-top:2px;font-size:11px}.hm-results tbody tr:hover{background:#f7faf8}.hm-results .hm-result-tag{display:inline-block;font-size:11px;font-weight:650;border-radius:4px;padding:4px 6px;white-space:normal}.hm-result-tag[data-state=marked]{color:#215846;background:#e5f2eb}.hm-result-tag[data-state=pending]{color:#805100;background:#fff1ce}.hm-result-tag[data-state=overdue]{color:#932c27;background:#fbe6e4}.hm-result-tag[data-state=notdue]{color:#52665b;background:#edf0f2}.hm-results .hm-result-pct{font-weight:700}.hm-results .hm-result-note{font-size:11px;color:var(--hm-muted)}
 @media(max-width:700px){.hm-compare{grid-template-columns:minmax(0,1fr)}.hm-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.hm-work{padding:10px}.hm-class button{grid-template-columns:minmax(0,1fr) auto;gap:4px}.hm-class button .hm-sub{grid-row:2}.hm-class button .hm-status{grid-column:2;grid-row:1/3}.hm-grid{grid-template-columns:repeat(auto-fill,minmax(70px,1fr))}}
 `;
 const root=n('section',undefined,'hm-marking');host.replaceChildren(style,root);
 const allow=()=>!busy&&(!dirty||window.confirm('Discard unsaved mark and feedback?'));
 const update=(fn,focus=false)=>{if(!allow())return;dirty=false;notice='';fn();draw();if(focus)detailTarget?.scrollIntoView({block:'start',behavior:'instant'})};
 const metric=(label,value)=>{const el=n('div');el.append(n('strong',String(value)),n('small',label));return el};
 function pick(entry,preferPending=true){selected=entry;const qs=questions(entry.a);index=preferPending?qs.findIndex(q=>q.kind==='teacher_marked'&&saved(entry.a,q)?.status==='submitted'):-1;if(index<0)index=qs.findIndex(q=>q.kind==='teacher_marked'&&saved(entry.a,q)?.status==='marked');if(index<0)index=qs.findIndex(q=>q.kind==='teacher_marked');if(index<0)index=0;if(photoKey!==entry.student.username+'|'+entry.a.id){photoKey='';photoData=null;photoIndex=0;photoLoading=null}}
 function cellStatus(entry){
  if(!entry)return {state:'unassigned',label:'—',detail:'Not assigned'};
  const {a}=entry,c=counts(a),qs=questions(a);
  if(a.releaseDate&&a.releaseDate>today)return {state:'notdue',label:'Scheduled',detail:'Unlocks '+a.releaseDate.split('-').reverse().join('/')};
  if(c.total>0&&qs.every(q=>saved(a,q)?.status==='marked')){const mark=qs.reduce((sum,q)=>sum+(saved(a,q)?.mark||0),0),max=qs.reduce((sum,q)=>sum+q.maxMark,0);return {state:'marked',label:mark+'/'+max,detail:'Marked'}}
  if(c.pending)return {state:'pending',label:c.pending+' to mark',detail:c.done+'/'+c.total+' submitted'+(a.dueDate<today&&c.done<c.total?' · overdue':'')};
  if(c.done===c.total&&c.total>0)return {state:'pending',label:'Submitted',detail:c.done+'/'+c.total};
  return {state:a.dueDate<today?'overdue':'notdue',label:c.done+'/'+c.total,detail:a.dueDate<today?'Overdue':c.done?'In progress':'Not yet due'};
 }
 function openColumn(g){group=g;rowStudent=null;selected=null;scope='column';filter='all';resultSort='status';resultDirection=1}
 function openRow(student){rowStudent=student;group=null;selected=null;scope='row';filter='all';resultSort='due';resultDirection=1}
 function openCell(entry,from='book'){group=groups.get(entry.a.id);rowStudent=from==='row'?entry.student:null;scope=from;pick(entry)}
 function drawBook(headBar){
  const legend=n('div',undefined,'hm-book-legend');for(const [color,label] of [['#e5f2eb','Marked'],['#fff1ce','To mark'],['#fbe6e4','Overdue'],['#edf0f2','Not yet due / in progress'],['#ffffff','Not assigned']]){const tag=n('span'),swatch=n('i');swatch.style.background=color;tag.append(swatch,n('span',label));legend.append(tag)}headBar.insertBefore(legend,headBar.querySelector('.hm-export'));
  const wrap=n('div',undefined,'hm-book-scroll');wrap.tabIndex=0;wrap.setAttribute('aria-label','Homework markbook, scroll to see all assignments');const table=n('table'),head=n('thead'),header=n('tr'),first=n('th','Student');first.scope='col';header.append(first);
  for(const g of list){const th=n('th'),b=button('',()=>update(()=>openColumn(g),true));th.scope='col';b.append(n('strong',g.title),n('small',g.releaseDate&&g.releaseDate>today?'Opens '+g.releaseDate.split('-').reverse().join('/'):'Due '+g.dueDate.split('-').reverse().join('/')));b.title=g.title;b.setAttribute('aria-label','Assignment '+g.title);b.setAttribute('aria-pressed',String(scope==='column'&&group?.id===g.id));th.append(b);header.append(th)}head.append(header);table.append(head);
  const body=n('tbody');for(const student of pupils){const tr=n('tr'),th=n('th'),name=button(student.username,()=>update(()=>openRow(student),true));th.scope='row';name.setAttribute('aria-label','Student '+student.username+' homework history');name.setAttribute('aria-pressed',String(scope==='row'&&rowStudent?.username===student.username));th.append(name);tr.append(th);
   for(const g of list){const td=n('td'),entry=lookup.get(student.username+'|'+g.id),status=cellStatus(entry);if(entry){const b=button('',()=>update(()=>openCell(entry),true));b.className='hm-book-cell';b.dataset.state=status.state;const short=status.label==='Scheduled'?'':status.state==='marked'?'✓':status.state==='pending'?(status.detail.includes('overdue')?'Late':''):status.state==='overdue'?'Late':status.detail==='In progress'?'In progress':'Due';b.append(n('strong',status.label),n('small',short));b.title=status.label+' · '+status.detail;b.setAttribute('aria-label','Open '+student.username+' · '+g.title+' · '+status.label+' · '+status.detail);b.setAttribute('aria-pressed',String(selected?.student.username===student.username&&selected?.a.id===g.id));td.append(b)}else{td.append(n('span','—','hm-sub'));td.title='Not assigned'}tr.append(td)}body.append(tr)
  }table.append(body);wrap.append(table);root.append(wrap);wrap.style.setProperty('--hm-book-top',Math.max(0,Math.round(wrap.getBoundingClientRect().top+window.scrollY))+'px');wrap.scrollLeft=scrollLeft;wrap.scrollTop=scrollTop;wrap.addEventListener('scroll',()=>{scrollLeft=wrap.scrollLeft;scrollTop=wrap.scrollTop});
 }
 function drawHistory(panel){
  const entries=list.map(g=>lookup.get(rowStudent.username+'|'+g.id)).filter(Boolean);
  panel.append(n('h3',rowStudent.username+' · Homework history'),n('p',entries.length+' assigned homework tasks','hm-sub'));
  drawResultSummary(panel,entries,true);drawResults(panel,entries,true)
 }
 function draw(){
  if(!active())return;
  root.replaceChildren();detailTarget=null;
  const head=n('div',undefined,'hm-book-head'),title=n('div',undefined,'hm-book-title');
  title.append(n('h3','Homework markbook'),n('span',pupils.length+' students · '+list.length+' assignments','hm-sub'));head.append(title);
  if(list.length)head.append(exportButton('Export CSV',()=>list.flatMap(g=>g.students).map(result),'Y'+year+'-homework-markbook'));
  root.append(head);
  if(!list.length){root.append(n('p','No homework assignments for this year.'));return}
  drawBook(head);
  if(scope==='book'&&!selected)return;
  const panel=n('section',undefined,'hm-detail');detailTarget=panel;root.append(panel);
  const close=button('Close detail ↑',()=>update(()=>{selected=null;group=null;rowStudent=null;scope='book'}));const bar=n('div',undefined,'hm-toolbar');bar.append(n('h4',selected?selected.student.username+' · '+selected.a.title:scope==='row'?'Student homework':'Assignment overview'),close);panel.append(bar);
  if(notice){const msg=n('p',notice,'hm-notice');msg.setAttribute('role','status');panel.append(msg)}
  if(selected){drawStudent(panel);return}
  if(scope==='row'){drawHistory(panel);return}
  if(!group)return;
  panel.append(n('h3',group.title),n('p','Due '+group.dueDate.split('-').reverse().join('/')+' · '+group.students.length+' assigned students','hm-sub'));
  drawResultSummary(panel,group.students,false);drawResults(panel,group.students,false)
 }
 function drawResultSummary(panel,entries,history){
  const stats=entries.map(result),complete=stats.filter(x=>x.totalPct!==null),metrics=n('div',undefined,'hm-metrics');
  const average=complete.length?Math.round(complete.reduce((sum,x)=>sum+x.totalPct,0)/complete.length)+'%':'—';
  metrics.append(metric('Fully submitted',stats.filter(x=>x.c.total>0&&x.c.done===x.c.total).length+'/'+stats.length),metric('Written answers to mark',stats.reduce((sum,x)=>sum+x.c.pending,0)),metric((history?'Homework average':'Class average')+' ('+complete.length+'/'+stats.length+' fully marked)',average),metric('Overdue',stats.filter(x=>x.overdue).length));panel.append(metrics)
 }
 function result(entry){
  const {a}=entry,c=counts(a),qs=questions(a),part=kind=>{
   const all=qs.filter(q=>q.kind===kind),marked=all.filter(q=>saved(a,q)?.status==='marked'&&Number.isFinite(saved(a,q)?.mark)),earned=marked.reduce((sum,q)=>sum+saved(a,q).mark,0),max=all.reduce((sum,q)=>sum+q.maxMark,0),markedMax=marked.reduce((sum,q)=>sum+q.maxMark,0);
   return {earned,max,markedMax,count:marked.length,total:all.length,pct:marked.length&&markedMax?100*earned/markedMax:null,full:all.length===marked.length}
  },recall=part('auto'),exam=part('teacher_marked'),max=recall.max+exam.max,full=c.total>0&&recall.full&&exam.full,totalPct=full&&max?100*(recall.earned+exam.earned)/max:null,overdue=a.dueDate<today&&c.done<c.total,status=cellStatus(entry);
  const rank=c.pending?0:overdue?1:full?4:c.done?2:3,label=status.label==='Scheduled'?'Scheduled':c.pending?c.pending+' to mark':full?'Marked':overdue?'Overdue':c.done===c.total&&c.total?'Submitted':c.done?'In progress':'Not started';
  return {entry,c,recall,exam,totalPct,overdue,status,rank,label,completion:c.total?c.done/c.total:null}
 }
 function exportButton(label,rows,filename){
  const b=button(label,()=>{
   if(!active())return;
   // Export only summary data already authorised for this teacher. Keep blanks
   // distinct from zero; quote all strings and neutralise spreadsheet formulas.
   const csvCell=value=>{
    if(value===null||value===undefined)return '';
    if(typeof value==='number')return String(value);
    let text=String(value);if(/^[\s]*[=+\-@]|^[\t\r\n]/.test(text))text="'"+text;
    return '"'+text.replace(/"/g,'""')+'"';
   };
   const header=['Year','Student','Homework','Release date','Due date','Questions submitted','Questions assigned','Completion %','Recall marks earned','Recall marks assessed','Recall marks available','Exam marks earned','Exam marks assessed','Exam marks available','Written answers awaiting marking','Total %','Status','Overdue'];
   const records=rows().map(x=>[year,x.entry.student.username,x.entry.a.title,x.entry.a.releaseDate||null,x.entry.a.dueDate,x.c.done,x.c.total,x.completion===null?null:Math.round(100*x.completion),x.recall.count?x.recall.earned:null,x.recall.count?x.recall.markedMax:null,x.recall.max,x.exam.count?x.exam.earned:null,x.exam.count?x.exam.markedMax:null,x.exam.max,x.c.pending,x.totalPct===null?null:Math.round(x.totalPct),x.label,x.overdue?'Yes':'No']);
   const csv='\uFEFF'+[header,...records].map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n';
   const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=n('a');a.href=url;a.download=filename.replace(/[^a-zA-Z0-9._-]+/g,'-')+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
  });b.classList.add('hm-export');b.setAttribute('aria-label',label);return b
 }
 function ordered(){return [...group.students].sort((x,y)=>Number(counts(y.a).pending>0)-Number(counts(x.a).pending>0)||x.student.username.localeCompare(y.student.username))}
 function drawResults(panel,entries,history){
  const bar=n('div',undefined,'hm-toolbar');bar.append(n('h4',history?'Homework results':'Assignment results'));const selector=n('select');selector.setAttribute('aria-label',history?'Filter assignments':'Filter students');for(const [value,label] of [['all',history?'All assignments':'All students'],['pending','Awaiting marking'],['marked','Fully marked'],['missing','Not fully submitted'],['overdue','Overdue']]){const o=n('option',label);o.value=value;selector.append(o)}selector.value=filter;selector.onchange=()=>{filter=selector.value;draw()};bar.append(selector);panel.append(bar);
  const wrap=n('div',undefined,'hm-results-scroll');wrap.tabIndex=0;wrap.setAttribute('aria-label',(history?'Homework history':'Assignment results')+', scroll to see all columns');const table=n('table',undefined,'hm-results'),head=n('thead'),tr=n('tr');
  const keys=[...(history?[['assignment','Homework'],['due','Due']]:[['student','Student']]),['completion','Completion'],['recall','Quick Recall'],['exam','Exam Practice'],['total','Total %'],['status','Status']];
  for(const [key,title] of keys){const th=n('th');th.scope='col';th.setAttribute('aria-sort',resultSort===key?(resultDirection===1?'ascending':'descending'):'none');const b=button(title+(resultSort===key?(resultDirection===1?' ↑':' ↓'):''),()=>{if(resultSort===key)resultDirection*=-1;else{resultSort=key;resultDirection=1}draw()});b.setAttribute('aria-label','Sort by '+title);th.append(b);tr.append(th)}head.append(tr);table.append(head);
  const body=n('tbody'),rows=entries.map(result).filter(x=>filter==='all'||filter==='pending'&&x.c.pending>0||filter==='marked'&&x.totalPct!==null||filter==='missing'&&x.c.done<x.c.total||filter==='overdue'&&x.overdue);
  const value=(x,key)=>({student:x.entry.student.username,assignment:x.entry.a.title,due:x.entry.a.dueDate,completion:x.completion,recall:x.recall.full?x.recall.pct:null,exam:x.exam.full?x.exam.pct:null,total:x.totalPct,status:x.rank})[key];
  rows.sort((x,y)=>{const u=value(x,resultSort),v=value(y,resultSort);if(u===null||v===null){if(u!==v)return u===null?1:-1}else{const d=typeof u==='string'?u.localeCompare(v):u-v;if(d)return d*resultDirection}return history?x.entry.a.dueDate.localeCompare(y.entry.a.dueDate)||x.entry.a.title.localeCompare(y.entry.a.title):x.entry.student.username.localeCompare(y.entry.student.username)});
  bar.append(exportButton('Export results CSV',()=>rows,'Y'+year+'-homework-'+(history?rowStudent.username:group.id))); 
  const scoreCell=(part,kind,pending)=>{const td=n('td');if(!part.total){td.textContent='—';return td}if(part.count){td.append(n('strong',part.earned+'/'+part.markedMax));if(!part.full)td.append(n('small',part.count+'/'+part.total+' '+(kind==='recall'?'answered':'marked')))}else td.append(n('span','—','hm-result-note'));if(pending)td.append(n('small',pending+' to mark'));return td};
  for(const x of rows){const {entry,c,recall,exam,totalPct,status,label}=x,row=n('tr'),name=n('td'),b=button(history?entry.a.title:entry.student.username,()=>update(()=>openCell(entry,history?'row':'column'),true));b.setAttribute('aria-label',history?'Open '+entry.a.title+' for '+entry.student.username:'Open '+entry.student.username+' · '+(c.pending?c.pending+' to mark':c.written>0&&c.marked===c.written?'Marked':c.done===c.total?'Submitted':'Not fully submitted'));name.append(b);row.append(name);if(history)row.append(n('td',entry.a.dueDate.split('-').reverse().join('/')));
   const completion=n('td');completion.append(n('strong',c.done+'/'+c.total),n('small',x.completion===null?'—':Math.round(100*x.completion)+'%'));row.append(completion,scoreCell(recall,'recall',0),scoreCell(exam,'exam',c.pending));
   const total=n('td');total.append(n('span',totalPct===null?'—':Math.round(totalPct)+'%', 'hm-result-pct'));row.append(total);
   const state=n('td'),tag=n('span',label,'hm-result-tag');tag.dataset.state=status.state;state.append(tag);if(x.overdue&&c.pending)state.append(n('small','Overdue'));row.append(state);body.append(row)
  }
  if(!rows.length){const row=n('tr'),td=n('td',history?'No assignments match this filter.':'No students match this filter.');td.colSpan=keys.length;row.append(td);body.append(row)}
  table.append(body);wrap.append(table);panel.append(wrap,n('p','Partial scores are shown against marked questions only. Total percentage and '+(history?'homework average':'class average')+' use fully marked homework only. Blank scores are not zero.','hm-sub'));
 }
 function drawStudent(panel){
  const {a,student}=selected,qs=questions(a),item=qs[index],c=counts(a),work=n('section',undefined,'hm-work');
  const top=n('div',undefined,'hm-toolbar'),back=button(scope==='row'?'‹ Student history':scope==='column'?'‹ Class list':'‹ Markbook',()=>update(()=>{selected=null;if(scope==='book'){group=null;rowStudent=null}})),name=n('div');name.append(n('h4',student.username),n('p',(isPaper(a)?'Paper':a.responses.some(r=>r.status==='submitted'||r.status==='marked')?'Typed / on-screen':'Not submitted')+' · Quick Recall: '+c.recall+'/'+c.recallTotal+' ('+c.recallDone+'/'+c.recallTotal+' answered)','hm-sub'));
  const students=scope==='row'?list.map(g=>lookup.get(student.username+'|'+g.id)).filter(Boolean):ordered(),position=students.indexOf(selected),move=entry=>openCell(entry,scope),prev=button(scope==='row'?'‹ Assignment':'‹ Student',()=>update(()=>move(students[position-1]),true)),next=button(scope==='row'?'Assignment ›':'Student ›',()=>update(()=>move(students[position+1]),true));prev.disabled=busy||position===0;next.disabled=busy||position===students.length-1;back.disabled=busy;const nav=n('div',undefined,'hm-actions');nav.append(prev,n('small',(position+1)+' / '+students.length),next);top.append(back,name,nav);work.append(top);
  const grid=n('div',undefined,'hm-grid');for(const [i,q] of qs.entries()){const r=saved(a,q),state=q.kind==='auto'&&r?.status==='marked'?(r.mark?'correct':'incorrect'):r?.status==='submitted'?'pending':r?.status==='marked'?'marked':'missing';const label=state==='correct'||state==='incorrect'?r.mark+'/1':state==='pending'?'To mark':state==='marked'?r.mark+'/'+q.maxMark:'Not sent';const b=button('',()=>update(()=>{index=i}));b.disabled=busy;b.dataset.state=state;b.setAttribute('aria-pressed',String(i===index));b.setAttribute('aria-label','Question '+(i+1)+' · '+label);b.append(n('strong','Q'+(i+1)),n('small',label));grid.append(b)}work.append(grid);panel.append(work);
  if(!item){work.append(n('p','No questions assigned.'));return}
  const q=source(pool,item),r=saved(a,item);work.append(n('h4','Question '+(index+1)+' · '+item.maxMark+' '+(item.maxMark===1?'mark':'marks')),n('p',q?.text||'Question unavailable in current bank.','hm-stem'));
  if(!r||r.status==='draft'){work.append(n('p','Not submitted. No original answer available.'));return}
  const compare=n('div',undefined,'hm-compare'),own=n('section',undefined,'hm-pane'),model=n('section',undefined,'hm-pane hm-model');own.append(n('h4',isPaper(a)&&item.kind==='teacher_marked'?'Student’s submitted photographs':'Original submitted answer'));
  if(isPaper(a)&&item.kind==='teacher_marked'){const holder=n('div');own.append(holder);drawPhotos(holder,a,student)}else own.append(n('p',r.answer,'hm-answer'),n('small','Original answer · locked'));
  if(item.kind==='auto'){model.append(n('h4','Quick Recall · automatically marked'),n('p',r.mark+'/1'),n('p',r.feedback||q?.answer||'','hm-answer'));compare.append(own,model);work.append(compare);return}
  model.append(n('h4','Model answer'),n('p',q?.answer||'Unavailable','hm-answer'),n('h4','Mark scheme'),n('p',q?.markScheme||'Unavailable','hm-answer'));compare.append(own,model);work.append(compare);
  if(!q?.markScheme){work.append(n('p','Mark scheme unavailable; marking disabled.'));return}
  const form=n('form',undefined,'hm-mark-form'),markChoices=n('div',undefined,'hm-marks'),feedback=n('textarea'),status=n('p',r.status==='marked'?'Marked '+r.mark+'/'+item.maxMark:'Awaiting marking','hm-sub');status.setAttribute('role','status');feedback.rows=2;feedback.maxLength=2000;feedback.value=r.feedback||'';feedback.setAttribute('aria-label','Feedback');let mark=r.mark??null;
  const save=n('button',r.status==='marked'?'Update mark':'Save mark & Next question','hm-primary');save.type='submit';save.disabled=mark===null||busy;const markButtons=[];
  for(let m=0;m<=item.maxMark;m++){const b=button(String(m),()=>{mark=m;dirty=true;markButtons.forEach((x,i)=>x.setAttribute('aria-pressed',String(i===m)));save.disabled=false});b.setAttribute('aria-label','Award '+m+' '+(m===1?'mark':'marks'));b.setAttribute('aria-pressed',String(mark===m));b.disabled=busy;markButtons.push(b);markChoices.append(b)}
  markChoices.setAttribute('role','group');markChoices.setAttribute('aria-label','Mark out of '+item.maxMark);feedback.oninput=()=>{dirty=true};const label=n('label',undefined,'hm-feedback');label.append(n('span','Feedback'),feedback);const actions=n('div',undefined,'hm-actions');actions.append(status,save);form.append(n('h4','Award mark out of '+item.maxMark),markChoices,label,actions);work.append(form);
  form.onsubmit=async e=>{
   e.preventDefault();if(busy||!active()||mark===null)return;
   const body={cohort,username:student.username,assignmentId:a.id,questionId:item.questionId,version:r.version,mark,feedback:feedback.value};
   const controls=[...root.querySelectorAll('button,select,textarea')].map(x=>[x,x.disabled]);busy=true;controls.forEach(([x])=>x.disabled=true);status.textContent='Saving mark…';
   try{const d=await request(staffPath,bearer,body);if(!active())return;if(d.response?.questionId!==item.questionId||d.response.status!=='marked'||d.response.mark!==body.mark||d.response.version!==body.version+1||d.response.answer!==r.answer||d.response.feedback!==body.feedback)throw Error('Unable to confirm mark. Retry the same mark.');
    a.responses[a.responses.findIndex(x=>x.questionId===item.questionId)]=d.response;busy=false;dirty=false;notice='Saved: '+student.username+' · Q'+(index+1)+' · '+body.mark+'/'+item.maxMark+'.';
    if(r.status!=='marked'){const nextIndex=qs.findIndex((x,i)=>i>index&&x.kind==='teacher_marked'&&saved(a,x)?.status==='submitted'),any=qs.findIndex(x=>x.kind==='teacher_marked'&&saved(a,x)?.status==='submitted');if(nextIndex>=0||any>=0)index=nextIndex>=0?nextIndex:any;else{notice+=' No more written answers awaiting marking for this student.';if(scope==='book')scope='column';selected=null}}
    draw();detailTarget?.scrollIntoView({block:'start',behavior:'instant'});
   }catch(e){if(active()){busy=false;controls.forEach(([x,disabled])=>x.disabled=disabled);status.textContent=e.message}}
  };
 }
 function drawPhotos(holder,a,student){
  const key=student.username+'|'+a.id;if(photoKey!==key){photoKey=key;photoData=null;photoIndex=0;photoLoading=null}
  holder.replaceChildren();
  if(!photoData){
   holder.append(n('p','Loading submitted photographs…','hm-sub'));
   if(!photoLoading){const params=new URLSearchParams({cohort,username:student.username,assignmentId:a.id});photoLoading=request('/teacher/homework-photos?'+params,bearer).then(result=>{if(active()&&photoKey===key){photoData=result;photoLoading=null}}).catch(e=>{if(active()&&photoKey===key){photoData={error:e.message};photoLoading=null}})}
   const task=photoLoading;if(task)void task.then(()=>{if(active()&&holder.isConnected&&photoKey===key)drawPhotos(holder,a,student)});return
  }
  if(photoData.error){holder.append(n('p',photoData.error),button('Retry photographs',()=>{photoData=null;drawPhotos(holder,a,student)}));return}
  if(photoData.expired){holder.append(n('p','Photographs expired after 21 days. Marks and feedback are retained.'));return}
  const photos=photoData.photos||[];if(!photos.length){holder.append(n('p','No photographs could be retrieved.'));return}
  photoIndex=Math.min(photoIndex,photos.length-1);const p=photos[photoIndex],img=n('img');img.src='data:image/jpeg;base64,'+p.jpeg;img.alt='Submitted photograph '+p.position;img.className='hm-paper-img';const controls=n('div',undefined,'hm-photo-controls'),prev=button('‹ Photo',()=>{photoIndex--;drawPhotos(holder,a,student)}),next=button('Photo ›',()=>{photoIndex++;drawPhotos(holder,a,student)});prev.disabled=photoIndex===0||busy;next.disabled=photoIndex===photos.length-1||busy;controls.append(prev,n('small','Photo '+(photoIndex+1)+' of '+photos.length),next);
  const enlarge=button('Enlarge photograph',()=>{const d=n('dialog',undefined,'hm-photo-dialog'),big=n('img');big.src=img.src;big.alt=img.alt;d.append(button('Close',()=>d.close()),big);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal()});
  holder.append(img,controls,enlarge,n('p','Find the numbered answer on the submitted pages.','hm-sub'));if(photos.length!==photoData.photoCount)holder.append(n('p','Some photographs could not be retrieved.'));
 }
 draw();
}
