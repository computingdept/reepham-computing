// Existing authenticated homework reads; no persistent pupil data or new API.
const API='https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1';
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export function paintHomeworkBadge(tab,assignments,details){
 tab.querySelector('.homework-nav-count')?.remove();
 const known=assignments.every(a=>Number.isInteger(details.get(a.id)?.count));
 const outstanding=known?assignments.filter(a=>details.get(a.id).count<a.core.length+a.responsive.length):[];
 const overdue=outstanding.some(a=>a.dueDate<today());
 const title=known?'Homework · '+outstanding.length+' to do'+(overdue?' · overdue':''):'Homework';
 tab.title=title;tab.setAttribute('aria-label',title);
 if(outstanding.length){const badge=document.createElement('span');badge.className='homework-nav-count';badge.textContent=String(outstanding.length);badge.dataset.overdue=String(overdue);badge.setAttribute('aria-hidden','true');tab.append(badge)}
}
export async function refreshHomeworkBadge(tab,{course,bearer,isCurrent}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000),details=new Map();
 async function get(path){const r=await fetch(API+path,{cache:'no-store',headers:{authorization:'Bearer '+bearer},signal:controller.signal});if(!r.ok)throw Error('Homework unavailable');return r.json()}
 try{
  const d=await get('/learner/homework-assignments');
  if(!isCurrent()||d.course!==course||!Array.isArray(d.assignments))return;
  const assignments=d.assignments.filter(a=>a&&typeof a.id==='string'&&typeof a.dueDate==='string'&&Array.isArray(a.core)&&Array.isArray(a.responsive));
  const queue=[...assignments];
  async function worker(){while(queue.length&&isCurrent()&&!controller.signal.aborted){const a=queue.shift();try{const result=await get('/learner/homework-responses?assignmentId='+encodeURIComponent(a.id));if(result.assignment?.id!==a.id||!Array.isArray(result.responses))continue;const ids=new Set([...a.core,...a.responsive].map(q=>q.questionId));details.set(a.id,{count:new Set(result.responses.filter(r=>ids.has(r.questionId)&&['submitted','marked'].includes(r.status)).map(r=>r.questionId)).size})}catch{}}}
  await Promise.all(Array.from({length:Math.min(4,queue.length)},worker));if(isCurrent())paintHomeworkBadge(tab,assignments,details);
 }catch{}finally{clearTimeout(timer)}
}
