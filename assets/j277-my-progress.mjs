import {loadAssignedHomework} from './homework-assignment-delivery.mjs?v=4';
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
export function groupsFor(rows,sections,course){
 const titles=course==="H446"?{"1.1":"Components of a computer","1.2":"Software and software development","1.3":"Exchanging data","1.4":"Data types, data structures and algorithms","1.5":"Legal, moral, cultural and ethical issues","2.1":"Elements of computational thinking","2.2":"Problem solving and programming","2.3":"Algorithms"}:{"1":"Computer systems (Paper 1)","2":"Computational thinking, algorithms and programming (Paper 2)"};
 const prefix=id=>id.split(".").slice(0,course==="H446"?2:1).join(".");
 const groups=new Map();
 for(const topic of sections){const id=prefix(topic.id);if(!groups.has(id))groups.set(id,{id,title:titles[id]||id,sections:[]});groups.get(id).sections.push(topic);}
 return [...groups.values()].map(g=>{
  const matching=rows.filter(row=>row.specificationRefs.some(ref=>g.sections.some(s=>ref===s.id||ref.startsWith(s.id+"."))));
  return {...g,...summarise(matching,g.sections)};
 });
}

const API='https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1/learner/revision-progress';
const KEY='rhs-my-work-learner-session-v1';
const tab=document.getElementById('myProgressTab'), root=document.getElementById('myProgressContent');
const status=document.getElementById('myProgressStatus');
const token=()=>{try{return sessionStorage.getItem(KEY)||'';}catch{return '';}};
let generation=0,controller=null;
function setVisible(visible){
 tab.hidden=!visible;
 // The responsive shared navigation sizes only visible tabs.
 tab.parentElement.style.removeProperty('grid-template-columns');
 if(!visible&&tab.getAttribute('aria-selected')==='true'){
  window.openTab('lessons');history.replaceState(null,'','#lessons');
 }
}
function el(tag,value,cls){const node=document.createElement(tag);if(value!==undefined)node.textContent=value;if(cls)node.className=cls;return node;}
const groupStyles=el('style');
groupStyles.textContent=`
#myprogress .mp-groups{display:grid;gap:6px}
#myprogress .mp-group{border:1px solid #dce5e0;border-radius:6px;background:#fff}
#myprogress .mp-group-summary{padding:10px 12px;cursor:pointer;line-height:1.5}
#myprogress .mp-group-label{font-weight:650;margin-left:4px}
#myprogress .mp-group-numbers{display:flex;gap:5px 12px;align-items:center;flex-wrap:wrap;margin-left:20px;font-size:12px;color:#405d50}
#myprogress .mp-group-numbers meter{width:92px;height:10px;accent-color:#397c65}
#myprogress .mp-group[open] .mp-group-summary{border-bottom:1px solid #dce5e0}
#myprogress .mp-group-summary:focus-visible{outline:2px solid #176b65;outline-offset:-2px}
`;
document.getElementById('myprogress').append(groupStyles);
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
 const groups=el('div',undefined,'mp-groups');
 for(const group of groupsFor(data.progress,config.sections,course)){
  const details=el('details',undefined,'mp-group');
  const disclosure=el('summary',undefined,'mp-group-summary');
  const label=el('span',group.id+' '+group.title,'mp-group-label');
  const numbers=el('span',undefined,'mp-group-numbers');
  numbers.append(el('span',group.revision+' Revision · '+group.lab+' CodeLab'));
  numbers.append(el('strong',group.mark===null?'No marked results':group.mark+'% latest marks'));
  if(group.mark!==null){
   const meter=el('meter');meter.min=0;meter.max=100;meter.value=group.mark;
   meter.setAttribute('aria-label',group.title+' latest Revision mark percentage');
   numbers.append(meter);
  }
  disclosure.append(label,numbers);
  details.append(disclosure);
 const table=el('table',undefined,'mp-table'),head=table.createTHead().insertRow();
 for(const title of ['Specification topic','Revision completed','Latest marks','CodeLab completed']){const th=el('th',title);th.scope='col';head.append(th);}
 const body=table.createTBody();
 for(const topic of group.topics){
  const row=body.insertRow(),cell=row.insertCell(),a=el('a',topic.id+' '+topic.title);
  a.href=revisionPath+'?unit='+encodeURIComponent(topic.id)+'&progressPilot=1';
  a.addEventListener('click',event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();const frame=document.getElementById('computingRevisionFrame');frame.src=a.href;window.openTab('revisionhub');history.replaceState(null,'','#revisionhub');});
  cell.append(a);row.insertCell().textContent=String(topic.revision);row.insertCell().textContent=topic.mark===null?'—':topic.mark+'%';row.insertCell().textContent=String(topic.lab);
 }
 const wrap=el('div',undefined,'mp-table-wrap');wrap.append(table);

  details.append(wrap);groups.append(details);
 }
 const lab=el('a','Continue in CodeLab');lab.href=labPath+'?progressPilot=1';
 root.replaceChildren(cards,el('h3','Progress by specification'),groups,el('p','Marks include auto-marked and self-marked Revision. Completion is not mastery. Select a group to see individual topics. Activities linked to multiple topics may appear in more than one group or row; each group and the overall summary count an activity only once.'),el('p','Course completion percentages and study duration are not yet available in the learner service.'),lab);
 status.textContent=data.progress.length?'Updated from your saved results.':'No results recorded yet. Complete Revision or CodeLab activities to get started.';
}
function valid(data){
 return data?.course===course&&Array.isArray(data.progress)&&new Set(data.progress.map(r=>r?.questionId)).size===data.progress.length&&data.progress.every(r=>r&&typeof r.questionId==='string'&&['auto','self_marks','self_check','codelab'].includes(r.kind)&&Number.isInteger(r.attempts)&&r.attempts>=0&&Number.isInteger(r.completions)&&r.completions>=0&&Array.isArray(r.specificationRefs)&&r.specificationRefs.every(x=>typeof x==='string'));
}
async function refresh({open=false}={}){
 const run=++generation;controller?.abort();root.replaceChildren();status.textContent='Checking saved results…';
 const bearer=token();
 if(!/^[-_A-Za-z0-9]{43}$/.test(bearer)){setVisible(false);status.textContent='';return;}
 controller=new AbortController();const current=controller;const timer=setTimeout(()=>current.abort(),5000);
 try{
  const res=await fetch(API,{cache:'no-store',headers:{authorization:'Bearer '+bearer},signal:current.signal});
  if(!res.ok)throw Error('Progress unavailable');
  const data=await res.json();
  if(run!==generation)return;
  if(token()!==bearer||!valid(data))throw Error('Invalid or changed session');
  render(data);setVisible(true);
  const homework=el('section');root.prepend(homework);
  void loadAssignedHomework(homework,{course,bearer,isCurrent:()=>run===generation});
  if(open){window.openTab('myprogress');history.replaceState(null,'','#myprogress');}
 }catch{if(run===generation){root.replaceChildren();setVisible(false);status.textContent='';}}
 finally{clearTimeout(timer);}
}
tab.addEventListener('click',()=>void refresh());
window.addEventListener('computing-session-changed',()=>void refresh());
window.addEventListener('pageshow',event=>{if(event.persisted)void refresh();});
window.addEventListener('storage',event=>{if(event.key===KEY||event.key===null)void refresh();});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){++generation;controller?.abort();root.replaceChildren();status.textContent='';}else void refresh();});
void refresh({open:location.hash==='#myprogress'});
