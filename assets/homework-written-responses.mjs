// Assigned written answers only. No photos, automatic recall marks or local
// answer storage. A response is confirmed by the server before it is locked.
import {loadHomeworkPool} from './homework-question-pool.mjs?v=1';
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
  if(!r.ok){const d=await r.json().catch(()=>({}));throw Error(r.status===404?'Written homework is not available in this pilot yet.':r.status===401?'Sign in again.':d.error||'Homework service unavailable.');}
  return await r.json();
 }finally{clearTimeout(timer)}
}
function source(pool,item){return pool.find(q=>q.id===item.questionId&&q.kind==='self_marks'&&q.marks===item.maxMark)}
function answerResources(host,q){
 if(!q)return;
 const d=n('details');d.append(n('summary','Model answer and mark scheme'),n('h4','Model answer'),n('p',q.answer||'Unavailable'),n('h4','Mark scheme'),n('p',q.markScheme||'Unavailable'));host.append(d);
}
function inputLabel(label,control){const l=n('label',label+' ');l.append(control);return l}
function textArea(value,max){const t=n('textarea');t.rows=6;t.maxLength=max;t.value=value||'';t.style.width='100%';t.style.boxSizing='border-box';t.style.font='inherit';return t}
export async function mountWrittenHomework(host,{course,bearer,assignmentId,isCurrent=()=>true,loadPool=loadHomeworkPool}){
 const active=()=>current(host,learnerKey,bearer,isCurrent);
 if(!active())return;
 host.replaceChildren(n('p','Loading written homework…'));
 let data,pool;
 try{data=await request(path+'?assignmentId='+encodeURIComponent(assignmentId),bearer);if(!active())return;if(data.typedExamOnly!==true||data.assignment?.id!==assignmentId||!Array.isArray(data.responses))throw Error('Unexpected homework response.');pool=await loadPool(course)}
 catch(e){if(active())host.replaceChildren(n('p',e.message));return}
 if(!active())return;
 const a=data.assignment,items=[...a.core.map(q=>({...q,part:'Core'})),...a.responsive.map(q=>({...q,part:'Responsive'}))].filter(q=>q.kind==='teacher_marked');
 const responses=new Map(data.responses.map(r=>[r.questionId,r]));
 let index=items.findIndex(q=>!['submitted','marked'].includes(responses.get(q.questionId)?.status));if(index<0)index=0;
 let busy=false,dirty=false;
 const confirmLeave=()=>!dirty||window.confirm('Discard unsaved changes to this answer?');
 function paint(){
  if(!active())return;
  host.replaceChildren(n('h3',a.title),n('p','Written Exam Practice · due '+a.dueDate.split('-').reverse().join('/')));
  const count=items.filter(q=>['submitted','marked'].includes(responses.get(q.questionId)?.status)).length;
  host.append(n('p',count+' of '+items.length+' written answers submitted. Quick Recall is not yet enabled.'));
  if(!items.length){host.append(n('p','No written questions in this assignment.'));return}
  const select=n('select');items.forEach((q,i)=>{const o=n('option',(i+1)+'. '+q.part+' · '+q.maxMark+' marks · '+(responses.get(q.questionId)?.status||'not started'));o.value=String(i);select.append(o)});select.value=String(index);
  select.onchange=()=>{if(busy||!confirmLeave()){select.value=String(index);return}index=Number(select.value);dirty=false;paint()};
  host.append(inputLabel('Question',select));
  const item=items[index],q=source(pool,item),saved=responses.get(item.questionId);
  if(!q){host.append(n('p','This question is unavailable in the current written homework bank. No response can be entered.'));return}
  host.append(n('h4',item.part+' · '+item.maxMark+' marks'),n('p',q.text,'hw-question'));
  const locked=['submitted','marked'].includes(saved?.status),answer=textArea(saved?.answer,3000);
  answer.readOnly=locked;host.append(inputLabel(locked?'Submitted original answer':'Your answer',answer));
  if(locked){
   host.append(n('p',saved.status==='marked'?'Teacher mark: '+saved.mark+'/'+item.maxMark:'Submitted · awaiting teacher marking'));
   if(saved.feedback)host.append(n('p',saved.feedback));
   answerResources(host,q);
   if(index+1<items.length)host.append(button('Next question',()=>{index++;dirty=false;paint()}));
   return;
  }
  // Original independent answer policy: no paste, cut or drop in this field.
  for(const event of ['paste','cut','drop'])answer.addEventListener(event,e=>e.preventDefault());
  const msg=n('p',saved?'Saved draft.':'Not saved yet.');msg.setAttribute('role','status');
  const save=button('Save draft',()=>send('save')),submit=button('Submit original answer',()=>{if(answer.value.trim()&&window.confirm('Submit and lock this original answer?'))void send('submit')});
  const next=button('Next question',()=>{if(confirmLeave()){index++;dirty=false;paint()}});
  if(index+1>=items.length)next.hidden=true;
  const sync=()=>{save.disabled=busy;submit.disabled=busy||!answer.value.trim();select.disabled=busy;next.disabled=busy;answer.readOnly=busy};
  answer.oninput=()=>{dirty=true;msg.textContent='Unsaved changes';sync()};host.append(save,submit,next,msg);sync();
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
 try{data=await request(staffPath+'?cohort='+cohort,bearer);if(!active())return;if(data.cohort!==cohort||data.typedExamOnly!==true||!Array.isArray(data.students))throw Error('Unexpected homework report.');pool=await loadPool(course)}
 catch(e){if(active())host.replaceChildren(n('p',e.message));return}
 if(!active())return;
 host.replaceChildren(n('h3','Mark homework · Year '+year));
 const totals=n('p');host.append(totals);
 function summary(){
  const all=data.students.flatMap(s=>s.assignments.flatMap(a=>[...a.core,...a.responsive].filter(q=>q.kind==='teacher_marked').map(q=>a.responses.find(r=>r.questionId===q.questionId))));
  totals.textContent=all.filter(r=>r?.status==='submitted').length+' awaiting marking · '+all.filter(r=>r?.status==='marked').length+' marked · '+all.filter(r=>!r||r.status==='draft').length+' not submitted. Written answers only.';
 }
 summary();
 for(const student of data.students){
  const block=n('section',undefined,'tp-rag tp-rag-grey');block.append(n('h4',student.username));host.append(block);
  if(!student.assignments.length)block.append(n('p','No assigned homework.'));
  for(const a of student.assignments){
   const group=n('details');group.append(n('summary',a.title+' · due '+a.dueDate.split('-').reverse().join('/')));block.append(group);
   for(const item of [...a.core,...a.responsive].filter(q=>q.kind==='teacher_marked')){
    const q=source(pool,item),row=n('section');group.append(row);
    let saved=a.responses.find(r=>r.questionId===item.questionId),busy=false;
    function draw(){
     row.replaceChildren(n('h4',item.maxMark+' marks'),n('p',q?.text||'Question unavailable in current bank.'));
     if(!saved||saved.status==='draft'){row.append(n('p','Not submitted'));return}
     row.append(n('h4','Original submitted answer'),n('p',saved.answer));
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
