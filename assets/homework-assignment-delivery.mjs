import {selectedQuestions} from './teacher-homework-preview-model.mjs?v=3';
// Assignment delivery and entry to the separately gated written response pilot.
const API='https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1';
const STAFF='rhs-computing-teacher-session-v1',STUDENT='rhs-my-work-learner-session-v1';
const token=key=>sessionStorage.getItem(key)||'';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const localDate=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
async function request(path,bearer,{method='GET',body}={}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
 try{
  const res=await fetch(API+path,{method,cache:'no-store',headers:{authorization:'Bearer '+bearer,...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:controller.signal});
  if(!res.ok){if([400,409].includes(res.status)){const d=await res.json();throw Error(typeof d.error==='string'?d.error:'Homework request rejected.')}throw Error('Homework service unavailable.')}
  return await res.json();
 }finally{clearTimeout(timer)}
}
export async function mountAssignHomework(host,{result,year,coreTopic,taughtTopics,plannerForm,defaultTitle='',onAssigned=()=>{},onPendingChange=()=>{}}){
 const bearer=token(STAFF),status=el('p','Checking assignment availability…','sub');status.setAttribute('role','status');host.append(status);
 if(!/^T\.[A-Za-z0-9_-]{43}$/.test(bearer)){status.textContent='Teacher sign-in required.';return;}
 let pilotOnly=true,scheduledRelease=false;
 try{const ready=await request('/teacher/homework-assignments',bearer);if(ready.enabled!==true||typeof ready.pilotOnly!=='boolean')throw Error('Disabled');pilotOnly=ready.pilotOnly;scheduledRelease=ready.scheduledRelease===true;}
 catch{if(host.isConnected)status.textContent='Assignment delivery is not enabled. Nothing has been assigned.';return}
 if(!host.isConnected||token(STAFF)!==bearer)return;
 const canAssign=()=>selectedQuestions(result.core).length>0&&result.students.length>0&&result.students.every(s=>selectedQuestions(s.responsive).length>0);
 const form=el('form'),title=el('input'),due=el('input'),titleLabel=el('label','Homework name '),dueLabel=el('label','Deadline ');
 title.required=true;title.minLength=3;title.maxLength=90;title.type='text';title.value=defaultTitle;titleLabel.append(title);
 due.type='date';due.required=true;due.min=localDate();dueLabel.append(due);
 const release=el('input'),releaseLabel=el('label','Release date (optional) ');release.type='date';release.min=localDate();releaseLabel.append(release);release.onchange=()=>{due.min=release.value||localDate()};due.onchange=()=>{release.max=due.value||''};
 const button=el('button','Assign to '+result.students.length+' students');button.type='submit';
 const review=el('input');review.type='checkbox';review.required=true;const reviewLabel=el('label');reviewLabel.append(review,document.createTextNode(' I have reviewed the selected questions, recipients and estimated time.'));
 form.append(titleLabel,el('div'),...(scheduledRelease?[releaseLabel,el('div')]:[]),dueLabel,el('div'),reviewLabel,el('div'),button);host.append(form);
 let pending=false,assigned=false,requestId=crypto.randomUUID(),lastPayload=null;
 const sync=()=>{
  if(pending||assigned)return;
  review.checked=false;button.disabled=!canAssign();
  status.textContent=canAssign()?(pilotOnly?'Review the selected questions and deadline before assigning to the listed pilot students.':'Review the selected questions and deadline before assigning to the listed students.'):'Select at least one Core question and one Retrieval Practice question for every recipient before assigning.';
 };
 host.addEventListener('homework-plan-changed',sync);sync();
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(pending||assigned||!canAssign()||token(STAFF)!==bearer||!form.reportValidity())return;
  const input={cohort:'Y'+year,title:title.value.trim(),dueDate:due.value,...(scheduledRelease&&release.value?{releaseDate:release.value}:{}),coreTopic,taughtTopics,coreMinutes:result.coreMinutes,responsiveMinutes:result.responsiveMinutes,coreQuestionIds:selectedQuestions(result.core).map(x=>x.id),students:result.students.map(s=>({username:s.username,responsiveQuestionIds:selectedQuestions(s.responsive).map(x=>x.id)}))};
  const payload=JSON.stringify(input);
  if(lastPayload!==null&&lastPayload!==payload)requestId=crypto.randomUUID();
  lastPayload=payload;
  pending=true;onPendingChange(true);const controls=[...new Set([...form.querySelectorAll('input,button'),...plannerForm.querySelectorAll('input,select,button')])];const previouslyDisabled=controls.map(x=>x.disabled);controls.forEach(x=>x.disabled=true);
  status.textContent='Assigning homework…';
  try{
   const r=await request('/teacher/homework-assignments',bearer,{method:'POST',body:{requestId,...input}});
   if(r.id!==requestId||r.recipientCount!==input.students.length)throw Error('Unable to confirm the assignment. Retry the same plan.');
   if(!host.isConnected||token(STAFF)!==bearer)return;
   status.textContent='Assigned: '+input.title+' · Due '+input.dueDate.split('-').reverse().join('/')+' · '+r.recipientCount+(pilotOnly?' pilot student':' student')+(r.recipientCount===1?'':'s')+(input.releaseDate&&input.releaseDate>localDate()?'. Scheduled to unlock '+input.releaseDate.split('-').reverse().join('/')+'.':'. Available in My Progress.');
   form.replaceChildren();pending=false;assigned=true;onPendingChange(false);
   controls.forEach((x,i)=>{if(plannerForm.contains(x))x.disabled=previouslyDisabled[i]});onAssigned();
  }catch(error){
   if(!host.isConnected||token(STAFF)!==bearer)return;
   status.textContent=(error.message||'Unable to confirm assignment.')+' Retry the same plan if necessary.';
   pending=false;onPendingChange(false);controls.forEach((x,i)=>x.disabled=previouslyDisabled[i]);
  }
 });
}
const validItem=x=>x&&typeof x.questionId==='string'&&['auto','teacher_marked'].includes(x.kind)&&Number.isInteger(x.maxMark)&&x.maxMark>0;
export async function loadAssignedHomework(host,{course,bearer,isCurrent=()=>true}){
 if(!/^[A-Za-z0-9_-]{43}$/.test(bearer)||token(STUDENT)!==bearer)return;
 try{
  const data=await request('/learner/homework-assignments',bearer);
  if(!isCurrent()||!host.isConnected||token(STUDENT)!==bearer)return;
  if(data.course!==course||!Array.isArray(data.assignments)||data.assignments.some(a=>!a||!uuid.test(a.id)||typeof a.title!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(a.dueDate)||!Array.isArray(a.core)||!Array.isArray(a.responsive)||![...a.core,...a.responsive].every(validItem)))return;
  host.replaceChildren(host.tagName==='DETAILS'?el('summary','Homework ('+data.assignments.length+')','mp-homework-summary'):el('h3','Homework'));
  if(!data.assignments.length){host.append(el('p','No homework has been assigned yet.'));return}
  for(const a of data.assignments){
   const row=el('section',undefined,'mp-homework-row');
   const copy=el('div',undefined,'mp-homework-copy');
   const top=el('div',undefined,'mp-homework-top');
   const due=new Date(a.dueDate+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
   top.append(el('strong',a.title,'mp-homework-title'),el('span','Due '+due,'mp-due'));
   const total=a.core.length+a.responsive.length;
   copy.append(top,el('p',total+' question'+(total===1?'':'s')+' · '+a.core.length+' Core + '+a.responsive.length+' Retrieval Practice','mp-homework-meta'));row.append(copy);
   if(a.core.length||a.responsive.length){
    const open=el('button','Open','mp-homework-open');open.type='button';open.setAttribute('aria-label','Open homework: '+a.title);
    open.onclick=()=>{if(!isCurrent()||token(STUDENT)!==bearer)return;
     const year=document.querySelector('.year-btn[aria-pressed="true"]')?.dataset.year||new URLSearchParams(location.search).get('year')||(course==='J277'?'10':'12');
     const url=new URL('/homework.html',location.origin);url.searchParams.set('course',course);url.searchParams.set('year',year);url.searchParams.set('assignmentId',a.id);location.assign(url.href);
    };row.append(open);
   }
   host.append(row);
  }
 }catch{/* Disabled or unavailable homework never blocks existing My Progress. */}
}
