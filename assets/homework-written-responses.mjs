// Assigned homework. No photos or local
// answer storage. A response is confirmed by the server before it is locked.
import {loadHomeworkPool} from './homework-question-pool.mjs?v=2';
const API='https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1';
const n=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const button=(label,fn)=>{const b=n('button',label);b.type='button';b.onclick=fn;return b};
const learnerKey='rhs-my-work-learner-session-v1',staffKey='rhs-computing-teacher-session-v1';
const current=(host,key,bearer,isCurrent)=>host.isConnected&&sessionStorage.getItem(key)===bearer&&isCurrent();
const path='/learner/homework-responses',staffPath='/teacher/homework-responses';
async function request(path,bearer,body){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),10000);
 try{
  const r=await fetch(API+path,{method:body?'POST':'GET',cache:'no-store',headers:{authorization:'Bearer '+bearer,...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:ctrl.signal});
  if(!r.ok){const d=await r.json().catch(()=>({}));throw Error(r.status===404?'Homework responses are not available in this pilot yet.':r.status===401?'Sign in again.':d.error||'Homework service unavailable.');}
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
 const a=data.assignment,items=[...a.core.map(q=>({...q,part:'Core'})),...a.responsive.map(q=>({...q,part:'Responsive'}))].filter(q=>q.kind==='teacher_marked'||(data.quickRecallEnabled===true&&q.kind==='auto'));
 const responses=new Map(data.responses.map(r=>[r.questionId,r]));
 let index=items.findIndex(q=>!['submitted','marked'].includes(responses.get(q.questionId)?.status));if(index<0)index=0;
 let busy=false,dirty=false,target=host;
 const confirmLeave=()=>!dirty||(workspace?workspace.confirm({title:'Unsaved answer',message:'Your answer has not been saved. Leave this question and discard your changes?',accept:'Discard changes',cancel:'Keep working'}):window.confirm('Discard unsaved changes to this answer?'));
 workspace?.setLeaveGuard(async()=>!busy&&await confirmLeave(),()=>busy||dirty);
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
 function paint(){
  if(!active())return;
  const count=items.filter(q=>['submitted','marked'].includes(responses.get(q.questionId)?.status)).length;
  const item=items[index],q=item?source(pool,item):null,saved=item?responses.get(item.questionId):null;
  const goTo=async next=>{const from=index;if(busy||!Number.isInteger(next)||next<0||next>=items.length||next===index||!await confirmLeave())return false;if(busy||index!==from||!active())return false;index=next;dirty=false;paint();return true};
  let select;
  if(workspace){
   const view=workspace.render({assignment:a,items,responses,index,count,question:q,goTo});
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
  target.append(n(workspace?'p':'h4',item.part+' · '+(item.kind==='auto'?'Quick Recall · 1 mark':'Exam Practice · '+item.maxMark+' marks'),'hw-question-meta'),n('p',q.text,'hw-question'));
  if(item.kind==='auto'){paintRecall(item,q,saved,select);return}
  const locked=['submitted','marked'].includes(saved?.status),answer=textArea(saved?.answer,3000);
  answer.readOnly=locked;target.append(inputLabel(locked?'Submitted original answer':'Your answer',answer));
  if(locked){
   target.append(n('p',saved.status==='marked'?'Teacher mark: '+saved.mark+'/'+item.maxMark:'Submitted · awaiting teacher marking'));
   if(saved.feedback)target.append(n('p',saved.feedback));
   answerResources(target,q);
   if(!workspace&&index+1<items.length)target.append(button('Next question',()=>{index++;dirty=false;paint()}));
   return;
  }
  // Original independent answer policy: no paste, cut or drop in this field.
  for(const event of ['paste','cut','drop'])answer.addEventListener(event,e=>e.preventDefault());
  const msg=n('p',saved?'Saved draft.':'Not saved yet.');msg.setAttribute('role','status');
  const save=button('Save draft',()=>send('save')),submit=button('Submit original answer',async()=>{if(busy||!answer.value.trim())return;const ok=workspace?await workspace.confirm({title:'Submit your answer?',message:'Your original answer will be locked and sent to your teacher. You can review it afterwards.',accept:'Submit answer',cancel:'Keep editing'}):window.confirm('Submit and lock this original answer?');if(ok)void send('submit')});
  const next=button('Next question',()=>{void goTo(index+1)});
  if(index+1>=items.length)next.hidden=true;
  const sync=()=>{save.disabled=busy;submit.disabled=busy||!answer.value.trim();select.disabled=busy;next.disabled=busy;answer.readOnly=busy};
  answer.oninput=()=>{dirty=true;msg.textContent='Unsaved changes';sync()};if(workspace){const controls=n('div',undefined,'hw-answer-actions');save.className='hw-secondary';submit.className='hw-primary';controls.append(save,submit);target.append(controls,msg)}else target.append(save,submit,next,msg);sync();
  async function send(action){
   if(!active()||busy||(action==='submit'&&!answer.value.trim()))return;
   busy=true;sync();msg.textContent='Saving…';
   const body={assignmentId,questionId:item.questionId,answer:answer.value,action,version:saved?.version||0};
   try{
    const d=await request(path,bearer,body);if(!active())return;
    if(d.response?.questionId!==item.questionId||d.response.answer!==body.answer||d.response.status!==(action==='submit'?'submitted':'draft')||d.response.version!==body.version+1)throw Error('Unable to confirm save. Retry this same answer.');
    responses.set(item.questionId,d.response);busy=false;dirty=false;paint();
   }catch(e){if(active()){busy=false;msg.textContent=e.message+' Your answer remains on this screen.';sync()}}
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
