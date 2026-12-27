import {j277RevisionConfig} from '../tools/revision/j277-revision-config.mjs';
const course=document.getElementById('myprogress')?.dataset.course==='H446'?'H446':'J277';
const config=course==='H446'?(await import('../tools/revision/h446-practice-read-model.mjs')).h446RevisionConfig:j277RevisionConfig;
const revisionPath=course==='H446'?'/tools/revision/h446-practice-preview.html':'/tools/revision/j277-practice-preview.html';
const labPath=course==='H446'?'/exercise/h446/coding-lab/':'/exercise/coding-lab/';
// Read-only student pilot. Identity and course are determined by the existing Worker.
export function summarise(rows,sections) {
 const completed=r=>r.completions>0;
 const aggregate=items=>{
  const revision=items.filter(r=>r.kind!=="codelab"), lab=items.filter(r=>r.kind==="codelab"), marked=revision.filter(r=>Number.isInteger(r.latestMark)&&Number.isInteger(r.maxMark)&&r.maxMark>0&&r.latestMark>=0&&r.latestMark<=r.maxMark);
  const earned=marked.reduce((n,r)=>n+r.latestMark,0), possible=marked.reduce((n,r)=>n+r.maxMark,0);
  return {revision:revision.filter(completed).length,lab:lab.filter(completed).length,attempts:items.reduce((n,r)=>n+r.attempts,0),mark:possible?Math.round(100*earned/possible):null,earned,possible};
 };
 const topics=sections.map(s=>({...s,...aggregate(rows.filter(r=>r.specificationRefs.some(ref=>ref===s.id||ref.startsWith(s.id+"."))))}));
 return {...aggregate(rows),topics};
}
const API='https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1/learner/revision-progress';
const KEY='rhs-my-work-learner-session-v1';
const tab=document.getElementById('myProgressTab'), root=document.getElementById('myProgressContent');
const status=document.getElementById('myProgressStatus');
const token=()=>{try{return sessionStorage.getItem(KEY)||'';}catch{return '';}};
const pilot=()=>new URLSearchParams(location.search).get('progressPilot')==='1';
let generation=0,controller=null;
function setVisible(visible){
 tab.hidden=!visible;
 const tabs=tab.parentElement;
 if(visible)tabs.style.setProperty('grid-template-columns','repeat(4,minmax(0,1fr)) minmax(82px,1.35fr)','important');
 else tabs.style.removeProperty('grid-template-columns');
 if(!visible&&tab.getAttribute('aria-selected')==='true'){
  window.openTab('lessons');history.replaceState(null,'','#lessons');
 }
}
function el(tag,value,cls){const node=document.createElement(tag);if(value!==undefined)node.textContent=value;if(cls)node.className=cls;return node;}
function render(data){
 const summary=summarise(data.progress,config.sections);
 const cards=el('div',undefined,'mp-cards');
 for(const [name,value,detail] of [
  ['Revision completed',summary.revision,'Unique completed activities'],
  ['Latest revision marks',summary.mark===null?'—':summary.mark+'%',summary.possible?summary.earned+' / '+summary.possible+' marks across marked activities':'No marked attempts yet'],
  ['CodeLab completed',summary.lab,'Unique recorded completions'],
  ['Recorded attempts',summary.attempts,'Excludes review-only events']
 ]){
  const card=el('div',undefined,'mp-card');card.append(el('span',name),el('strong',String(value)),el('small',detail));cards.append(card);
 }
 const table=el('table',undefined,'mp-table'),head=table.createTHead().insertRow();
 for(const title of ['Specification topic','Revision completed','Latest marks','CodeLab completed']){const th=el('th',title);th.scope='col';head.append(th);}
 const body=table.createTBody();
 for(const topic of summary.topics){
  const row=body.insertRow(),cell=row.insertCell(),a=el('a',topic.id+' '+topic.title);
  a.href=revisionPath+'?unit='+encodeURIComponent(topic.id)+'&progressPilot=1';
  a.addEventListener('click',event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();const frame=document.getElementById('computingRevisionFrame');frame.src=a.href;window.openTab('revisionhub');history.replaceState(null,'','#revisionhub');});
  cell.append(a);row.insertCell().textContent=String(topic.revision);row.insertCell().textContent=topic.mark===null?'—':topic.mark+'%';row.insertCell().textContent=String(topic.lab);
 }
 const wrap=el('div',undefined,'mp-table-wrap');wrap.append(table);
 const lab=el('a','Continue in CodeLab');lab.href=labPath+'?progressPilot=1';
 root.replaceChildren(cards,el('h3','Progress by specification topic'),wrap,el('p','Marks include auto-marked and self-marked Revision. Completion is not mastery. Activities linked to multiple topics appear in each relevant row; the summary counts each activity once.'),el('p','Course completion percentages and study duration are not yet available in the learner service.'),lab);
 status.textContent=data.progress.length?'Updated from your saved results.':'No results recorded yet. Complete Revision or CodeLab activities to get started.';
}
function valid(data){
 return data?.course===course&&Array.isArray(data.progress)&&new Set(data.progress.map(r=>r?.questionId)).size===data.progress.length&&data.progress.every(r=>r&&typeof r.questionId==='string'&&['auto','self_marks','self_check','codelab'].includes(r.kind)&&Number.isInteger(r.attempts)&&r.attempts>=0&&Number.isInteger(r.completions)&&r.completions>=0&&Array.isArray(r.specificationRefs)&&r.specificationRefs.every(x=>typeof x==='string'));
}
async function refresh({open=false}={}){
 const run=++generation;controller?.abort();root.replaceChildren();status.textContent='Checking saved results…';
 const bearer=token();
 if(!pilot()||!/^[-_A-Za-z0-9]{43}$/.test(bearer)){setVisible(false);status.textContent='';return;}
 controller=new AbortController();const current=controller;const timer=setTimeout(()=>current.abort(),5000);
 try{
  const res=await fetch(API,{cache:'no-store',headers:{authorization:'Bearer '+bearer},signal:current.signal});
  if(!res.ok)throw Error('Progress unavailable');
  const data=await res.json();
  if(run!==generation)return;
  if(token()!==bearer||!valid(data))throw Error('Invalid or changed session');
  render(data);setVisible(true);
  if(open){window.openTab('myprogress');history.replaceState(null,'','#myprogress');}
 }catch{if(run===generation){root.replaceChildren();setVisible(false);status.textContent='';}}
 finally{clearTimeout(timer);}
}
tab.addEventListener('click',()=>void refresh());
window.addEventListener('pageshow',event=>{if(event.persisted)void refresh();});
window.addEventListener('storage',event=>{if(event.key===KEY||event.key===null)void refresh();});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){++generation;controller?.abort();root.replaceChildren();status.textContent='';}else void refresh();});
void refresh({open:location.hash==='#myprogress'});
