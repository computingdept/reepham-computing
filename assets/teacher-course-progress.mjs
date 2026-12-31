// Read-only teacher pilot, inside existing course navigation.
import * as model from './my-work-revision-report.mjs';
import {renderRevisionReport} from './my-work-teacher-progress-view.mjs';
import {groups,triage} from './teacher-progress-triage.mjs?v=20261230-1';
const panel=document.getElementById('teacherprogress'),root=document.getElementById('teacher-progress-content'),tab=document.getElementById('teacherProgressTab');
const KEY='rhs-computing-teacher-session-v1',API='https://rhsccs-my-work-api.jeromedthompson.workers.dev';
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const year=()=>document.querySelector('.year-btn[aria-pressed="true"]')?.dataset.year||new URLSearchParams(location.search).get('year')||(location.pathname.includes('h446')?'12':'10');
const token=()=>sessionStorage.getItem(KEY)||'';
const style=node('style');style.textContent='#teacherProgressTab[hidden]{display:none!important}#teacherprogress{padding:18px;max-width:1100px;margin-inline:auto}#teacherprogress .tp-tabs,#teacherprogress .score-line{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}#teacherprogress button,#teacherprogress .tp-link{border:1px solid #b7cbc1;background:white;color:#245e4c;border-radius:6px;padding:8px 12px;font:inherit;cursor:pointer;text-decoration:none}#teacherprogress button[aria-pressed=true]{background:#245e4c;color:white}#teacherprogress .score-line span{border:1px solid #dce5e0;background:white;border-radius:6px;padding:12px;min-width:130px}#teacherprogress .score-line strong{display:block;font-size:22px}#teacherprogress .results-scroll{overflow:auto}#teacherprogress table{border-collapse:collapse;width:100%;font-size:13px}#teacherprogress th,#teacherprogress td{padding:8px;text-align:left;border-bottom:1px solid #dce5e0}#teacherprogress .sub{color:#52665b;font-size:13px}#teacherprogress details{margin:12px 0}#teacherprogress summary{cursor:pointer}';style.textContent+='#teacherprogress .tp-years{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 16px}#teacherprogress .tp-rag{border:1px solid #dce5e0;border-left:4px solid var(--rag);border-radius:6px;padding:12px;margin:10px 0;background:#fff}#teacherprogress .tp-rag h3{margin:0 0 6px;color:var(--rag)}#teacherprogress .tp-rag-list{display:grid;gap:6px}#teacherprogress .tp-rag-list button{text-align:left;width:100%;display:grid;gap:4px;color:inherit}#teacherprogress .tp-rag-list small{font-size:13px;color:#52665b}#teacherprogress .tp-rag-red{--rag:#a32222}#teacherprogress .tp-rag-amber{--rag:#946000}#teacherprogress .tp-rag-green{--rag:#247043}#teacherprogress .tp-rag-grey{--rag:#636b68}#teacherprogress .tp-rag-list button:focus-visible{outline:2px solid #176b65;outline-offset:2px}';document.head.append(style);
let pilotOnly=true;
let seq=0,controller=null,reports=[],mode='Trends',loadedYear='',selected='',loading=false,errorMessage='';
try{const saved=sessionStorage.getItem('rhs-teacher-progress-view');if(['Trends','Individuals','Homework'].includes(saved))mode=saved}catch{}
function setMode(value){mode=value;try{sessionStorage.setItem('rhs-teacher-progress-view',value)}catch{}}
const isOpen=()=>panel.classList.contains('active')&&!tab.hidden&&!document.hidden;
function clear(){seq++;controller?.abort();controller=null;reports=[];loadedYear='';loading=false;selected='';errorMessage='';root.replaceChildren()}
const pct=v=>v===null?'—':v+'%';
function paint(){
 root.replaceChildren();const y=year(),cohort='Y'+y;
 root.append(node('h2','Year '+y+' · Progress'),node('p',pilotOnly?(mode==='Homework'?'Teacher · Homework pilot only. Not a complete class roster.':'Teacher · Read-only evidence from approved pilot accounts. Not a complete class roster.'):'Teacher · Approved cohort accounts','sub'));
 const years=node('div',undefined,'tp-years');years.setAttribute('role','group');years.setAttribute('aria-label','Select progress year group');
 for(const choice of ['10','11','12','13']){
  const b=node('button','Y'+choice);b.type='button';b.setAttribute('aria-label','Progress Year '+choice);b.setAttribute('aria-pressed',String(choice===y));
  b.onclick=()=>{if(choice===year())return;const sameCourse=(Number(choice)<=11)===(Number(year())<=11);if(sameCourse){document.querySelector('.year-btn[data-year="'+choice+'"]').click()}else{location.assign((Number(choice)<=11?'/j277-hub.html':'/h446-hub.html')+'?year='+choice+'#teacherprogress')}};years.append(b)
 }
 root.append(years);
 const controls=node('div',undefined,'tp-tabs');
 for(const label of ['Trends','Individuals','Homework']){const b=node('button',label);b.type='button';b.setAttribute('aria-pressed',String(mode===label));b.onclick=()=>{setMode(label);paint()};controls.append(b)}
 root.append(controls);
 if(loading||errorMessage){const p=node('p',errorMessage||'Loading approved pilot records…','sub');p.setAttribute('role','status');root.append(p);return}
 if(loadedYear!==y)return;
 if(mode==='Homework'){
  const sub=node('div',undefined,'tp-tabs'),preview=node('section');root.append(sub,preview);
  const plan=node('button','Set homework'),mark=node('button','Mark homework');plan.type=mark.type='button';sub.append(plan,mark);
  let view=0;const choose=async value=>{const run=++view,bearer=token();preview.replaceChildren();plan.setAttribute('aria-pressed',String(value==='plan'));mark.setAttribute('aria-pressed',String(value==='mark'));if(value==='mark'){try{const m=await import('./homework-written-responses.mjs?v=2');if(preview.isConnected&&run===view&&token()===bearer)await m.mountHomeworkMarking(preview,{course:Number(y)<=11?'J277':'H446',year:y,bearer,isCurrent:()=>run===view&&isOpen()&&year()===y});}catch{if(preview.isConnected&&run===view)preview.textContent='Marking unavailable.'}}else{try{const m=await import('./teacher-homework-preview.mjs?v=20261231-cohort1');if(preview.isConnected&&run===view)await m.mountHomeworkPreview(preview,{course:Number(y)<=11?'J277':'H446',year:y,reports});}catch{if(preview.isConnected&&run===view)preview.textContent='Homework preview unavailable.'}}};
  plan.onclick=()=>void choose('plan');mark.onclick=()=>void choose('mark');void choose('plan');
  return;
 }
 if(!reports.length){root.append(node('p','No approved pilot accounts in this year group.'));return}
 if(mode==='Individuals'){
  const label=node('label','Anonymous pilot account '),select=node('select');
  for(const r of reports){const option=node('option',r.username);option.value=r.username;select.append(option)}
  select.value=reports.some(r=>r.username===selected)?selected:reports[0].username;selected=select.value;label.append(select);root.append(label);
  select.onchange=()=>{selected=select.value;paint()};
  const report=reports.find(r=>r.username===selected),result=triage(report),group=groups.find(g=>g.id===result.id);
  const block=node('section',undefined,'tp-rag tp-rag-'+result.id);block.append(node('h3',group.label+' · provisional'),node('p',result.reason),node('p',result.next));
  const evidence=node('ul');for(const detail of result.evidence)evidence.append(node('li',detail));block.append(evidence);
  if(result.priority.length){const topics=node('ul');for(const p of result.priority)topics.append(node('li',p.spec+' · '+p.errors+' currently incorrect recall question(s)'));block.append(node('h4','Priority specification points'),topics)}
  root.append(block);
  const details=node('details');details.append(node('summary','Detailed marks, coverage and recorded timings'));renderRevisionReport(details,report,model);root.append(details);return;
 }
 const o=model.cohortOverview(reports,cohort),classified=reports.map(report=>({report,result:triage(report)}));
 root.append(node('h3','Students requiring attention'),node('p','Provisional evidence-based categories for teacher review. Not grades or a complete class assessment.','sub'));
 for(const g of groups){
  const members=classified.filter(x=>x.result.id===g.id);
  const block=node('section',undefined,'tp-rag tp-rag-'+g.id);block.dataset.status=g.id;
  block.append(node('h3',g.label+' ('+members.length+')'),node('p',g.detail,'sub'));
  if(!members.length)block.append(node('p','No pilot accounts in this category.','sub'));
  else{const list=node('div',undefined,'tp-rag-list');for(const {report,result} of members){const b=node('button');b.type='button';b.append(node('strong',report.username),node('small',result.reason));b.onclick=()=>{selected=report.username;setMode('Individuals');paint()};list.append(b)}block.append(list)}
  root.append(block);
 }
 const next=node('section');next.append(node('h3','Priority next steps'));
 const candidates=classified.filter(x=>['red','amber'].includes(x.result.id)).sort((a,b)=>groups.findIndex(g=>g.id===a.result.id)-groups.findIndex(g=>g.id===b.result.id));
 if(!candidates.length)next.append(node('p','No observed pattern currently prioritised for intervention; continue gathering evidence.','sub'));
 else{const list=node('ul');for(const {report,result} of candidates.slice(0,3))list.append(node('li',report.username+': '+result.next+(result.priority.length?' Focus: '+result.priority.map(p=>p.spec).join(', ')+'.':'')));next.append(list)}
 root.append(next);
 const details=node('details');details.append(node('summary','Recorded evidence and specification detail'));
 const cards=node('div',undefined,'score-line');
 for(const [label,value] of [[pilotOnly?'Pilot accounts':'Approved accounts',reports.length],['Accounts with attempts',o.active],['Mean latest Recall',pct(o.recallMean)],['Mean self-awarded exam mark',pct(o.examMean)],['CodeLab completions',o.codeCompleted]]){const card=node('span',label);card.append(node('strong',String(value)));cards.append(card)}
 details.append(cards);
 const gaps=o.specRows.filter(r=>r.recallAttempted>r.recallCorrect||r.examMaximum>r.examEarned);
 if(gaps.length){const ul=node('ul');for(const r of gaps)ul.append(node('li',r.spec+' · '+r.studentsWithMarks+' account(s) with marked evidence; recall '+(r.recallAttempted?r.recallCorrect+'/'+r.recallAttempted:'—')+'; exam '+(r.examMaximum?r.examEarned+'/'+r.examMaximum:'—')));details.append(ul)}
 details.append(node('p','Self-awarded marks and recorded CodeLab completions are not proof of independent mastery. Homework completion is not available to this pilot report.','sub'));
 root.append(details);
 const rules=node('details');rules.append(node('summary','How the provisional categories work'),node('p','Red: at least five marked recall questions and at least two distinct recall questions still incorrect on their last two marked attempts. Green: at least five marked recall questions, two self-marked exam questions, two automatically verified CodeLab challenges, at least 80% latest recall and 70% self-awarded exam marks, no unresolved recurring recall errors or decline on repeated marked items. Amber: at least five recall or three exam questions with observed errors or decline, not meeting red or green. Grey: all other evidence patterns, including missing or sparse evidence. These pilot thresholds are provisional, not grade boundaries or automatic intervention decisions.'));root.append(rules);
}
async function load(){
 if(!isOpen()){clear();return}
 const y=year(),bearer=token();if(!/^T\.[A-Za-z0-9_-]{43}$/.test(bearer)){clear();return}
 clear();const run=seq;controller=new AbortController();loading=true;paint();
 try{
  const r=await fetch(API+'/v1/teacher/cohort-progress',{method:'POST',cache:'no-store',headers:{'content-type':'application/json',authorization:'Bearer '+bearer},body:JSON.stringify({cohort:'Y'+y}),signal:controller.signal});
  if(!r.ok)throw Error(r.status===401?'Teacher access expired.':r.status===403?'Progress pilot not configured.':'Progress could not be loaded.');
  const data=await r.json();if(run!==seq||token()!==bearer||year()!==y||!isOpen())return;
  if(typeof data.pilotOnly!=='boolean'||data.cohort!=='Y'+y||!Array.isArray(data.reports)||data.reports.length>(data.pilotOnly?2:100)||data.reports.some(p=>p.cohort!==data.cohort))throw Error('Unexpected progress response.');
  for(const report of data.reports)model.summariseReport(report);
  pilotOnly=data.pilotOnly;reports=data.reports;loadedYear=y;loading=false;
  try{sessionStorage.setItem('rhs-teacher-progress-course',location.pathname+'?year='+y+'#teacherprogress')}catch{}
  paint();
 }catch(error){if(run!==seq||!isOpen())return;loading=false;errorMessage=error.message;loadedYear=y;paint()}
}
const observer=new MutationObserver(()=>{if(isOpen()){if(!loading&&loadedYear!==year())void load()}else clear()});
observer.observe(panel,{attributes:true,attributeFilter:['class']});observer.observe(tab,{attributes:true,attributeFilter:['hidden']});
for(const b of document.querySelectorAll('.year-btn'))b.addEventListener('click',()=>{if(isOpen()&&year()!==loadedYear)void load()});
window.addEventListener('computing-session-changed',()=>{clear();if(isOpen())void load()});
window.addEventListener('pagehide',clear);window.addEventListener('pageshow',()=>{if(isOpen())void load()});document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else if(isOpen())void load()});if(isOpen())void load();
