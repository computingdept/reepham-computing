import {loadAssignedHomework} from './homework-assignment-delivery.mjs?v=6';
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
function progressIcon(name){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 const paths={book:'M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0 0 4h13M8 7h7M8 11h7',target:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4',code:'m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18'};
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');svg.classList.add('mp-icon');path.setAttribute('d',paths[name]);svg.append(path);return svg;
}
const groupStyles=el('style');
groupStyles.textContent=`
#myprogress #myProgressContent{display:grid;gap:18px;min-width:0}
#myprogress h3{font-size:18px;margin:0 0 10px}
#myprogress .mp-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
#myprogress .mp-achievement{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:15px 8px;border:1px solid #d3e1da;border-radius:12px;background:#f7faf8;min-width:0}
#myprogress .mp-achievement strong{font-size:clamp(24px,4vw,34px);line-height:1.1;font-variant-numeric:tabular-nums;color:#246b55}
#myprogress .mp-achievement span{font-size:13px;font-weight:650;line-height:1.25;overflow-wrap:anywhere}
#myprogress .mp-achievement small{font-size:11px;line-height:1.35}
#myprogress .mp-icon{width:23px;height:23px;flex:none;color:#246b55}
#myprogress .mp-homework{display:grid;gap:10px}
#myprogress .mp-homework h3{margin:0}
#myprogress .mp-homework-row{display:grid;gap:10px;border:1px solid #d3e1da;border-radius:12px;padding:16px;background:#fff;min-width:0}
#myprogress .mp-homework-top{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}
#myprogress .mp-homework-title{font-size:18px;color:#19382e;overflow-wrap:anywhere}
#myprogress .mp-due{font-size:12px;font-weight:650;color:#245c48;background:#edf5f0;border-radius:6px;padding:5px 8px}
#myprogress .mp-homework-meta{font-size:13px;color:#465c51;margin:0}
#myprogress .mp-homework-open{min-height:44px;border:1px solid #006347;border-radius:8px;background:#006347;color:white;font:inherit;font-weight:700;padding:10px 14px;cursor:pointer}
#myprogress .mp-homework-open:disabled{opacity:.6}
#myprogress .mp-groups{display:grid;gap:8px}
#myprogress .mp-group{border:1px solid #d3e1da;border-radius:10px;background:#fff;min-width:0}
#myprogress .mp-group-summary{padding:12px 14px;cursor:pointer;line-height:1.4}
#myprogress .mp-group-label{font-weight:700;margin-left:4px}
#myprogress .mp-group-numbers{display:flex;gap:6px 12px;align-items:center;flex-wrap:wrap;margin:6px 0 0 20px;font-size:12px;color:#405d50}
#myprogress .mp-group-numbers meter{width:100%;height:10px;accent-color:#397c65}
#myprogress .mp-group[open] .mp-group-summary{border-bottom:1px solid #dce5e0}
#myprogress .mp-group-summary:focus-visible,#myprogress .mp-action:focus-visible,#myprogress .mp-homework-open:focus-visible{outline:2px solid #176b65;outline-offset:2px}
#myprogress .mp-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#myprogress .mp-action{display:flex;align-items:center;justify-content:center;text-align:center;gap:8px;min-height:48px;padding:10px 8px;border:1px solid #d3e1da;border-radius:10px;color:#245c48;background:#f7faf8;font-weight:700;text-decoration:none}
#myprogress .mp-more{font-size:13px;color:#47564e;line-height:1.5}
#myprogress .mp-more summary{cursor:pointer;min-height:44px;padding:12px 0}
#myprogress .mp-more p{margin:0 0 8px}
@media(max-width:600px){
 #myprogress #myProgressContent{gap:16px}
 #myprogress .mp-cards{gap:6px}
 #myprogress .mp-achievement{padding:12px 4px}
 #myprogress .mp-achievement span{font-size:11px}
 #myprogress .mp-achievement small{font-size:10px}
 #myprogress .mp-homework-row{padding:12px}
 #myprogress .mp-action{font-size:13px}
 #myprogress .mp-table-wrap{overflow:visible}
 #myprogress .mp-table,#myprogress .mp-table tbody,#myprogress .mp-table tr,#myprogress .mp-table td{display:block;width:100%;box-sizing:border-box}
 #myprogress .mp-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 #myprogress .mp-table tr{padding:10px 12px;border-bottom:1px solid #dce5e0}
 #myprogress .mp-table td{padding:4px 0;border:0;overflow-wrap:anywhere}
 #myprogress .mp-table td[data-label]{display:flex;justify-content:space-between;gap:12px;font-size:12px}
 #myprogress .mp-table td[data-label]::before{content:attr(data-label);color:#47564e}
}
`;
document.getElementById('myprogress').append(groupStyles);
function render(data){
 const summary=summarise(data.progress,config.sections);
 const cards=el('div',undefined,'mp-cards');
 for(const [icon,name,value,detail] of [
  ['book','Revision activities',summary.revision,'Completed'],
  ['target','Revision score',summary.mark===null?'—':summary.mark+'%','Latest marks'],
  ['code','Coding challenges',summary.lab,'Completed']
 ]){
  const card=el('div',undefined,'mp-card mp-achievement');card.append(progressIcon(icon),el('strong',String(value)),el('span',name),el('small',detail));cards.append(card);
 }
 const groups=el('div',undefined,'mp-groups');
 for(const group of groupsFor(data.progress,config.sections,course)){
  const details=el('details',undefined,'mp-group');
  const disclosure=el('summary',undefined,'mp-group-summary');
  const label=el('span',course==='J277'?'Paper '+group.id+' · '+(group.id==='1'?'Computer systems':'Algorithms and programming'):group.id+' '+group.title,'mp-group-label');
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
  cell.append(a);for(const [label,value] of [['Revision completed',String(topic.revision)],['Latest marks',topic.mark===null?'—':topic.mark+'%'],['Coding completed',String(topic.lab)]]){const td=row.insertCell();td.dataset.label=label;td.textContent=value;}
 }
 const wrap=el('div',undefined,'mp-table-wrap');wrap.append(table);

  details.append(wrap);groups.append(details);
 }
 const actions=el('div',undefined,'mp-actions');
 const revision=el('a',undefined,'mp-action');revision.href=revisionPath+'?progressPilot=1';revision.append(progressIcon('book'),el('span','Practise Revision'));
 revision.addEventListener('click',event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();window.openTab('revisionhub');history.replaceState(null,'','#revisionhub');});
 const lab=el('a',undefined,'mp-action');lab.href=labPath+'?progressPilot=1';lab.append(progressIcon('code'),el('span','Practise coding'));actions.append(revision,lab);
 const achievements=el('section');achievements.append(el('h3','My achievements'),cards);
 const topics=el('section');topics.append(el('h3','My topics'),groups);
 const more=el('details',undefined,'mp-more');more.append(el('summary','More about my results'),el('p',summary.attempts+' recorded attempts (excludes review-only events).'),el('p',summary.possible?summary.earned+' / '+summary.possible+' marks across marked activities.':'No marked attempts yet.'),el('p','Scores use your latest auto-marked and self-marked Revision results. Completing an activity does not necessarily mean you have mastered the topic. Activities linked to more than one topic may appear in multiple groups, but are counted only once in your overall results.'));
 root.replaceChildren(achievements,topics,actions,more);
 status.textContent=data.progress.length?'Here is how you are getting on.':'Start with Revision or CodeLab to build your progress.';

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
  const homework=el('section',undefined,'mp-homework');root.prepend(homework);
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
