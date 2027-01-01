import {loadAssignedHomework} from './homework-assignment-delivery.mjs?v=20270101-workspace1';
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
const status=document.getElementById('myProgressStatus'),heading=document.getElementById('myProgressHeading');
function clearProgress(){root.replaceChildren();heading.querySelector('.mp-homework')?.remove();}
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
#myprogress{padding-top:4px}
#myprogress .mp-heading{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto;align-items:center;gap:0 8px;margin:0 0 6px;min-height:36px}
#myprogress .mp-heading>h2{grid-area:1/1/2/2;align-self:center;margin:0;font-size:21px;line-height:1.15;padding:0;min-width:0}
#myprogress .mp-heading>.mp-homework{grid-area:1/2/2/3;display:block;align-self:center;justify-self:end;width:auto;max-width:100%;margin:0;padding:0}
#myprogress .mp-heading>.mp-homework[open]{grid-area:2/1/3/3;width:100%;margin-top:6px}
#myprogress .mp-heading:has(>.mp-homework[open])>h2{min-height:36px;display:flex;align-items:center;padding-right:0}
#myprogress .mp-heading>.mp-homework[open]>.mp-homework-summary{position:absolute;right:0;top:0;margin:0;min-height:36px}
#myprogress .mp-topic-details{margin:0;border-bottom:1px solid #e4ebe7;min-width:0}
#myprogress .mp-topic-details:last-child{border-bottom:0}
#myprogress .mp-topic-details>.mp-topic{border:0;cursor:pointer;list-style:none}
#myprogress .mp-topic-details>.mp-topic::-webkit-details-marker{display:none}
#myprogress .mp-topic-details[open]>.mp-topic{background:#f7faf8}
#myprogress .mp-topic-name{font-size:13px;font-weight:650;color:#164e3f;line-height:1.3;overflow-wrap:anywhere}
#myprogress .mp-subtopics{padding-left:12px;border-left:3px solid #d3e1da}
#myprogress .mp-subtopics .mp-topic{padding:8px 12px}
#myprogress .mp-topic-details>.mp-topic:focus-visible{outline:2px solid #176b65;outline-offset:-2px}

#myprogress #myProgressStatus{margin:0 0 8px;font-size:13px}
#myprogress #myProgressStatus:empty{display:none}
#myprogress #myProgressContent{display:grid;gap:10px;min-width:0}
#myprogress #myProgressContent>section{margin:0;padding:0;min-width:0}
#myprogress #myProgressContent h3{font-size:15px;line-height:1.3;margin:0 0 6px}
#myprogress .mp-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#myprogress .mp-card.mp-achievement{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:3px;padding:10px 5px;border:1px solid #d3e1da;border-radius:8px;background:#f7faf8;min-width:0}
#myprogress .mp-achievement strong{font-size:clamp(22px,3vw,28px);line-height:1.1;font-variant-numeric:tabular-nums;color:#246b55}
#myprogress .mp-achievement span{font-size:12px;font-weight:650;line-height:1.25;overflow-wrap:anywhere}
#myprogress .mp-icon{width:18px;height:18px;flex:none;color:#246b55}
#myprogress .mp-homework{display:grid;gap:5px}
#myprogress #myProgressContent .mp-homework h3{margin:0}
#myprogress .mp-homework>p{margin:0;font-size:13px}
#myprogress .mp-homework-row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px 12px;border:1px solid #d3e1da;border-radius:8px;padding:10px 12px;background:#fff;min-width:0;margin:0}
#myprogress .mp-homework-copy{display:grid;gap:3px;min-width:0}
#myprogress .mp-homework-top{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 12px}
#myprogress .mp-homework-title{font-size:14px;color:#19382e;overflow-wrap:anywhere}
#myprogress .mp-due{font-size:12px;font-weight:650;color:#245c48}
#myprogress .mp-homework-meta{font-size:12px;color:#465c51;margin:0}
#myprogress .mp-homework-open{min-height:44px;border:1px solid #006347;border-radius:7px;background:#006347;color:white;font:inherit;font-size:13px;font-weight:700;padding:8px 16px;cursor:pointer;white-space:nowrap}
#myprogress .mp-homework-open:disabled{opacity:.6}
#myprogress .mp-homework-response{grid-column:1/-1;min-width:0;margin:0}
#myprogress .mp-homework-response:empty{display:none}
#myprogress .mp-groups{display:grid;gap:5px}
#myprogress .mp-paper-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:start}
#myprogress .mp-paper{border:1px solid #d3e1da;border-radius:10px;background:#fff;min-width:0;overflow:hidden;margin:0;padding:0}
#myprogress .mp-paper-head{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;background:#edf5f0;border-bottom:1px solid #d3e1da}
#myprogress .mp-paper-title{display:grid;gap:2px;min-width:0}
#myprogress .mp-paper-title strong{font-size:17px;line-height:1.2}
#myprogress .mp-paper-title small{font-size:12px;color:#405d50}
#myprogress .mp-paper-score{font-size:22px;font-weight:750;color:#246b55;white-space:nowrap;font-variant-numeric:tabular-nums}
#myprogress .mp-paper-topics{display:grid}
#myprogress .mp-topic{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;align-items:center;padding:9px 12px;border-bottom:1px solid #e4ebe7;min-width:0}
#myprogress .mp-topic:last-child{border-bottom:0}
#myprogress .mp-topic a{font-size:13px;font-weight:650;color:#164e3f;line-height:1.3;overflow-wrap:anywhere;text-decoration:none}
#myprogress .mp-topic a:hover{text-decoration:underline}
#myprogress .mp-topic a:focus-visible{outline:2px solid #176b65;outline-offset:2px}
#myprogress .mp-topic-score{font-size:14px;font-weight:750;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;color:#19382e}
#myprogress .mp-topic-track{grid-column:1/-1;height:6px;background:#e6ebe8;border-radius:5px;overflow:hidden}
#myprogress .mp-topic-fill{display:block;height:100%;border-radius:5px;background:#39816c}
#myprogress .mp-topic-fill[data-band="middle"]{background:#b68b35}
#myprogress .mp-topic-fill[data-band="lower"]{background:#bd7046}
#myprogress .mp-topic-counts{grid-column:1/-1;font-size:11px;color:#47564e}
#myprogress .mp-paper-legend{font-size:11px;color:#47564e;margin:5px 0 0;line-height:1.35}
#myprogress #myProgressContent>.mp-homework{justify-self:end;width:max-content;max-width:100%;margin:0}
#myprogress #myProgressContent>.mp-homework[open]{width:100%}
#myprogress .mp-homework-summary{cursor:pointer;color:#245c48;font-size:13px;font-weight:700;padding:8px 10px;min-height:36px;box-sizing:border-box;border:1px solid #d3e1da;border-radius:7px;background:#f7faf8}
#myprogress .mp-homework[open]>.mp-homework-summary{width:max-content;margin-left:auto;margin-bottom:8px}
#myprogress .mp-homework-summary:focus-visible{outline:2px solid #176b65;outline-offset:2px}
@media(max-width:760px){#myprogress .mp-paper-grid{grid-template-columns:minmax(0,1fr);gap:9px}}

#myprogress .mp-group{border:1px solid #d3e1da;border-radius:8px;background:#fff;min-width:0}
#myprogress .mp-group-summary{display:grid;grid-template-columns:12px minmax(0,1fr) minmax(0,1fr);align-items:center;gap:6px 10px;padding:8px 10px;min-height:44px;box-sizing:border-box;cursor:pointer;line-height:1.25;list-style:none}
#myprogress .mp-group-summary::-webkit-details-marker{display:none}
#myprogress .mp-group-summary::before{content:'›';font-size:20px;line-height:1;color:#245c48}
#myprogress .mp-group[open] .mp-group-summary::before{transform:rotate(90deg)}
#myprogress .mp-group-label{font-size:13px;font-weight:700;overflow-wrap:anywhere}
#myprogress .mp-group-numbers{display:flex;gap:8px;align-items:center;min-width:0;font-size:12px;color:#405d50}
#myprogress .mp-group-numbers strong{font-size:12px;white-space:nowrap}
#myprogress .mp-group-numbers meter{flex:1;width:100%;min-width:40px;height:10px;accent-color:#397c65}
#myprogress .mp-group[open] .mp-group-summary{border-bottom:1px solid #dce5e0}
#myprogress .mp-group-summary:focus-visible,#myprogress .mp-action:focus-visible,#myprogress .mp-homework-open:focus-visible{outline:2px solid #176b65;outline-offset:2px}
#myprogress .mp-group-detail{font-size:12px;color:#405d50;padding:7px 12px;margin:0}
#myprogress .mp-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#myprogress .mp-action{display:flex;align-items:center;justify-content:center;text-align:center;gap:7px;min-height:44px;padding:6px;border:1px solid #d3e1da;border-radius:8px;color:#245c48;background:#f7faf8;font-size:13px;font-weight:700;text-decoration:none}
#myprogress .mp-more{font-size:12px;color:#47564e;line-height:1.4;margin:0}
#myprogress .mp-more summary{cursor:pointer;min-height:44px;box-sizing:border-box;padding:12px 0}
#myprogress .mp-more p{margin:0 0 8px}
@media(max-width:600px){
 #myprogress{padding-top:4px}
 #myprogress .mp-heading{min-height:44px;margin-bottom:6px}
 #myprogress .mp-heading>h2{font-size:20px}
 #myprogress .mp-homework-summary,#myprogress .mp-heading>.mp-homework[open]>.mp-homework-summary{min-height:44px;padding:12px 10px}
 #myprogress .mp-heading:has(>.mp-homework[open])>h2{min-height:44px}
 #myprogress #myProgressContent{gap:10px}
 #myprogress .mp-cards{gap:5px}
 #myprogress .mp-card.mp-achievement{padding:8px 4px}
 #myprogress .mp-achievement span{font-size:11px}
 #myprogress .mp-homework-row{padding:9px 8px;gap:6px 8px}
 #myprogress .mp-homework-open{padding:8px 10px}
 #myprogress .mp-group-summary{grid-template-columns:12px minmax(0,1fr);gap:4px 7px}
 #myprogress .mp-group-numbers{grid-column:2}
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
 for(const [name,value] of [
  ['Revision completed',summary.revision],
  ['Latest score',summary.mark===null?'—':summary.mark+'%'],
  ['CodeLab completed',summary.lab]
 ]){
  const card=el('div',undefined,'mp-card mp-achievement');card.append(el('strong',String(value)),el('span',name));cards.append(card);
 }
 const specGroups=groupsFor(data.progress,config.sections,course);
 const paperGroups=course==='J277'?specGroups:['1','2'].map(id=>{
  const subgroups=specGroups.filter(g=>g.id.startsWith(id+'.'));
  const sections=subgroups.flatMap(g=>g.sections);
  const rows=data.progress.filter(row=>row.specificationRefs.some(ref=>sections.some(sec=>ref===sec.id||ref.startsWith(sec.id+'.'))));
  return {id,...summarise(rows,sections),topics:subgroups};
 });
 const groups=el('div',undefined,'mp-groups mp-paper-grid');
 function topicRow(topic,{expandable=false}={}){
  const row=el(expandable?'summary':'div',undefined,'mp-topic');
  let label;
  if(expandable){label=el('span','› '+topic.id+' '+topic.title,'mp-topic-name');}
  else{
   label=el('a',topic.id+' '+topic.title);
   label.href=revisionPath+'?unit='+encodeURIComponent(topic.id)+'&progressPilot=1';
   label.addEventListener('click',event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();const frame=document.getElementById('computingRevisionFrame');frame.src=label.href;window.openTab('revisionhub');history.replaceState(null,'','#revisionhub');});
  }
  const mark=el('span',topic.mark===null?'—':topic.mark+'%','mp-topic-score');mark.setAttribute('aria-label',topic.mark===null?'No marked results':topic.mark+'% latest Revision marks');
  const track=el('div',undefined,'mp-topic-track');track.setAttribute('aria-hidden','true');
  if(topic.mark!==null){const fill=el('span',undefined,'mp-topic-fill');fill.style.width=topic.mark+'%';fill.dataset.band=topic.mark>=75?'upper':topic.mark>=60?'middle':'lower';track.append(fill);}
  row.append(label,mark,track,el('span',topic.revision+' Revision · '+topic.lab+' CodeLab completed','mp-topic-counts'));return row;
 }
 for(const group of paperGroups){
  const paper=el('article',undefined,'mp-paper'),head=el('div',undefined,'mp-paper-head'),title=el('div',undefined,'mp-paper-title');
  title.append(el('strong',(course==='J277'?'Paper ':'Component ')+group.id),el('small',group.id==='1'?'Computer systems':'Algorithms and programming'));
  const score=el('span',group.mark===null?'—':group.mark+'%','mp-paper-score');score.setAttribute('aria-label',group.mark===null?'No marked results':group.mark+'% latest Revision marks');
  head.append(title,score);paper.append(head);
  const list=el('div',undefined,'mp-paper-topics');
  for(const topic of group.topics){
   if(course==='J277'){list.append(topicRow(topic));continue;}
   const details=el('details',undefined,'mp-topic-details'),subtopics=el('div',undefined,'mp-subtopics');
   for(const subtopic of topic.topics)subtopics.append(topicRow(subtopic));
   details.append(topicRow(topic,{expandable:true}),subtopics);list.append(details);
  }
  paper.append(list);groups.append(paper);
 }
 const actions=el('div',undefined,'mp-actions');
 const revision=el('a',undefined,'mp-action');revision.href=revisionPath+'?progressPilot=1';revision.append(progressIcon('book'),el('span','Practise Revision'));
 revision.addEventListener('click',event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();window.openTab('revisionhub');history.replaceState(null,'','#revisionhub');});
 const lab=el('a',undefined,'mp-action');lab.href=labPath+'?progressPilot=1';lab.append(progressIcon('code'),el('span','Practise CodeLab'));actions.append(revision,lab);
 const achievements=el('section');achievements.setAttribute('aria-label','My achievements');achievements.append(cards);
 const topics=el('section');topics.append(el('h3','Topic progress'),groups);topics.append(el('p',course==='J277'?'Latest Revision marks · — means not marked yet. Select a topic to practise.':'Latest Revision marks · — means not marked yet. Expand a topic to practise a specification point.','mp-paper-legend'));
 const more=el('details',undefined,'mp-more');more.append(el('summary','More about my results'),el('p',summary.attempts+' recorded attempts (excludes review-only events).'),el('p',summary.possible?summary.earned+' / '+summary.possible+' marks across marked activities.':'No marked attempts yet.'),el('p','Scores use your latest auto-marked and self-marked Revision results. Completing an activity does not necessarily mean you have mastered the topic. Activities linked to more than one topic may appear in multiple groups, but are counted only once in your overall results.'));
 root.replaceChildren(achievements,topics,actions,more);
 if(!data.progress.length)more.append(el('p','Start with Revision or CodeLab to build your progress.'));
 status.textContent='';

}
function valid(data){
 return data?.course===course&&Array.isArray(data.progress)&&new Set(data.progress.map(r=>r?.questionId)).size===data.progress.length&&data.progress.every(r=>r&&typeof r.questionId==='string'&&['auto','self_marks','self_check','codelab'].includes(r.kind)&&Number.isInteger(r.attempts)&&r.attempts>=0&&Number.isInteger(r.completions)&&r.completions>=0&&Array.isArray(r.specificationRefs)&&r.specificationRefs.every(x=>typeof x==='string'));
}
async function refresh({open=false}={}){
 const run=++generation;controller?.abort();clearProgress();status.textContent='Checking saved results…';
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
  const homework=el('details',undefined,'mp-homework');homework.append(el('summary','Homework','mp-homework-summary'));heading.append(homework);
  void loadAssignedHomework(homework,{course,bearer,isCurrent:()=>run===generation});
  if(open){window.openTab('myprogress');history.replaceState(null,'','#myprogress');}
 }catch{if(run===generation){clearProgress();setVisible(false);status.textContent='';}}
 finally{clearTimeout(timer);}
}
tab.addEventListener('click',()=>void refresh());
window.addEventListener('computing-session-changed',()=>void refresh());
window.addEventListener('pageshow',event=>{if(event.persisted)void refresh();});
window.addEventListener('storage',event=>{if(event.key===KEY||event.key===null)void refresh();});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){++generation;controller?.abort();clearProgress();status.textContent='';}else void refresh();});
void refresh({open:location.hash==='#myprogress'});
