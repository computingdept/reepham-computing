// Read-only assigned homework dashboard. Uses existing authenticated endpoints.
const API='https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1',KEY='rhs-my-work-learner-session-v1';
const host=document.getElementById('studentHomeworkContent'),tab=document.getElementById('myHomeworkTab');
const course=document.getElementById('myprogress')?.dataset.course==='H446'?'H446':'J277';
const token=()=>sessionStorage.getItem(KEY)||'';
const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let generation=0,controller=null,pending=false,loadedBearer='',assignments=[],shown=0,details=new Map();
const current=(run,bearer)=>run===generation&&token()===bearer&&!tab.hidden;
function clear(){generation++;controller?.abort();pending=false;loadedBearer='';assignments=[];shown=0;details.clear();host.replaceChildren();tab.querySelector('.homework-nav-count')?.remove();}
async function get(path,bearer,signal){
 const response=await fetch(API+path,{cache:'no-store',headers:{authorization:'Bearer '+bearer},signal});
 if(!response.ok)throw Error('Homework service unavailable.');
 return response.json();
}
function render(){
 host.replaceChildren(el('h2','My Homework'));
 const remaining=el('div',undefined,'sh-list'),complete=el('div',undefined,'sh-list'),done=el('details',undefined,'sh-history');
 let pendingCount=0,unknown=0;
 const entries=assignments.slice(0,shown).sort((a,b)=>a.dueDate.localeCompare(b.dueDate));
 for(const a of entries){
  const total=a.core.length+a.responsive.length,d=details.get(a.id),count=d?.count;
  const finished=Number.isInteger(count)&&total>0&&count===total;
  if(!Number.isInteger(count))unknown++;else if(!finished)pendingCount++;
  const card=el('article',undefined,'sh-card'),meta=el('div',undefined,'sh-meta'),status=el('span',finished?'Submitted':!Number.isInteger(count)?'Assigned':count>0?'In progress':'Not started','sh-status');
  status.dataset.state=finished?'done':count>0?'started':'new';
  const due=el('span','Due '+new Date(a.dueDate+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}));
  if(!finished&&a.dueDate<today()){due.textContent+=' · overdue';due.className='sh-overdue'}
  meta.append(status,due);card.append(meta,el('h3',a.title));
  if(Number.isInteger(count)){const progress=el('progress');progress.max=Math.max(1,total);progress.value=count;progress.setAttribute('aria-label',count+' of '+total+' questions submitted');card.append(progress,el('p',count+' of '+total+' questions submitted','sh-muted'))}
  else card.append(el('p',total+' questions · '+(d?'Progress unavailable':'Checking progress…'),'sh-muted'));
  const link=el('a',finished?'Review homework':count>0?'Continue homework':'Open homework','sh-open');
  const year=document.querySelector('.year-btn[aria-pressed="true"]')?.dataset.year||new URLSearchParams(location.search).get('year')||(course==='J277'?'10':'12');
  const url=new URL('/homework.html',location.origin);url.searchParams.set('course',course);url.searchParams.set('year',year);url.searchParams.set('assignmentId',a.id);link.href=url.pathname+url.search;link.setAttribute('aria-label',link.textContent+': '+a.title);card.append(link);(finished?complete:remaining).append(card);
 }
 if(!assignments.length)host.append(el('p','No homework has been assigned yet.','sh-empty'));
 else{
  host.append(el('h3','To do','sh-section-title'),remaining);
  if(!remaining.children.length)remaining.append(el('p','You are up to date with the homework shown.','sh-empty'));
  if(complete.children.length){done.append(el('summary','Previous homework ('+complete.children.length+')'),complete);host.append(done)}
  if(shown<assignments.length){const more=el('button','Show more homework','sh-more');more.type='button';more.disabled=pending;more.onclick=()=>void extend();host.append(more)}
 }
 tab.querySelector('.homework-nav-count')?.remove();
 if(!unknown&&shown===assignments.length&&pendingCount){const badge=el('span',String(pendingCount),'homework-nav-count');badge.setAttribute('aria-hidden','true');tab.append(badge)}
 tab.title=!unknown&&shown===assignments.length?'Homework · '+pendingCount+' to do':'Homework';tab.setAttribute('aria-label',tab.title);
}
async function fetchDetails(run,bearer,from,to,signal){
 const queue=assignments.slice(from,to);
 async function worker(){while(queue.length&&current(run,bearer)){
  const a=queue.shift();try{const data=await get('/learner/homework-responses?assignmentId='+encodeURIComponent(a.id),bearer,signal);
   if(data.assignment?.id!==a.id||!Array.isArray(data.responses))throw Error('Invalid data');
   const ids=new Set([...a.core,...a.responsive].map(q=>q.questionId));
   const count=new Set(data.responses.filter(r=>ids.has(r.questionId)&&['submitted','marked'].includes(r.status)).map(r=>r.questionId)).size;
   if(current(run,bearer))details.set(a.id,{count});
  }catch{if(current(run,bearer))details.set(a.id,{unavailable:true})}
 }}
 await Promise.all(Array.from({length:Math.min(4,queue.length)},worker));
}
async function extend(){
 if(pending||!loadedBearer||tab.hidden)return;const run=generation,bearer=loadedBearer,from=shown;pending=true;shown=Math.min(assignments.length,shown+8);render();
 await fetchDetails(run,bearer,from,shown,controller.signal);
 if(current(run,bearer)){pending=false;render()}
}
async function refresh({force=false}={}){
 const bearer=token();if(tab.hidden||!/^[-_A-Za-z0-9]{43}$/.test(bearer))return;
 if(pending&&loadedBearer===bearer)return;
 if(!force&&loadedBearer===bearer)return;
 clear();const run=generation;loadedBearer=bearer;pending=true;controller=new AbortController();const signal=controller.signal;
 host.replaceChildren(el('h2','My Homework'),el('p','Loading homework…','sh-muted'));
 const timer=setTimeout(()=>controller.abort(),15000);
 try{
  const data=await get('/learner/homework-assignments',bearer,signal);
  if(!current(run,bearer))return;
  if(data.course!==course||!Array.isArray(data.assignments))throw Error('Unexpected homework response.');
  assignments=data.assignments.filter(a=>a&&uuid.test(a.id)&&typeof a.title==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(a.dueDate)&&Array.isArray(a.core)&&Array.isArray(a.responsive)&&[...a.core,...a.responsive].every(q=>q&&typeof q.questionId==='string'));
  shown=Math.min(8,assignments.length);render();await fetchDetails(run,bearer,0,shown,signal);
  if(current(run,bearer)){pending=false;render()}
 }catch{if(current(run,bearer)){pending=false;loadedBearer='';host.replaceChildren(el('h2','My Homework'),el('p','Homework could not be loaded. Please try again.'));const retry=el('button','Retry','sh-more');retry.onclick=()=>void refresh({force:true});host.append(retry)}}
 finally{clearTimeout(timer)}
}
if(host&&tab){
 tab.addEventListener('click',()=>void refresh({force:true}));
 window.addEventListener('computing-homework-ready',()=>void refresh());
 window.addEventListener('computing-session-changed',clear);
 window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null)clear()});
 window.addEventListener('pageshow',e=>{if(e.persisted)void refresh({force:true})});
 if(!tab.hidden)void refresh();
}
