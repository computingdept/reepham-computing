// Read-only teacher pilot, inside existing course navigation.
import * as model from './my-work-revision-report.mjs';
import {renderRevisionReport} from './my-work-teacher-progress-view.mjs';
const panel=document.getElementById('teacherprogress'),root=document.getElementById('teacher-progress-content'),tab=document.getElementById('teacherProgressTab');
const KEY='rhs-computing-teacher-session-v1',API='https://rhsccs-my-work-api.jeromedthompson.workers.dev';
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const year=()=>document.querySelector('.year-btn[aria-pressed="true"]')?.dataset.year||new URLSearchParams(location.search).get('year')||(location.pathname.includes('h446')?'12':'10');
const token=()=>sessionStorage.getItem(KEY)||'';
const style=node('style');style.textContent='#teacherProgressTab[hidden]{display:none!important}#teacherprogress{padding:18px;max-width:1100px;margin-inline:auto}#teacherprogress .tp-tabs,#teacherprogress .score-line{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}#teacherprogress button,#teacherprogress .tp-link{border:1px solid #b7cbc1;background:white;color:#245e4c;border-radius:6px;padding:8px 12px;font:inherit;cursor:pointer;text-decoration:none}#teacherprogress button[aria-pressed=true]{background:#245e4c;color:white}#teacherprogress .score-line span{border:1px solid #dce5e0;background:white;border-radius:6px;padding:12px;min-width:130px}#teacherprogress .score-line strong{display:block;font-size:22px}#teacherprogress .results-scroll{overflow:auto}#teacherprogress table{border-collapse:collapse;width:100%;font-size:13px}#teacherprogress th,#teacherprogress td{padding:8px;text-align:left;border-bottom:1px solid #dce5e0}#teacherprogress .sub{color:#52665b;font-size:13px}#teacherprogress details{margin:12px 0}#teacherprogress summary{cursor:pointer}';document.head.append(style);
let seq=0,controller=null,reports=[],mode='Trends',loadedYear='',selected='',loading=false,errorMessage='';
const isOpen=()=>panel.classList.contains('active')&&!tab.hidden&&!document.hidden;
function clear(){seq++;controller?.abort();controller=null;reports=[];loadedYear='';loading=false;selected='';errorMessage='';root.replaceChildren()}
const pct=v=>v===null?'—':v+'%';
function paint(){
 root.replaceChildren();const y=year(),cohort='Y'+y;
 root.append(node('h2','Year '+y+' · Progress'),node('p','Teacher · Read-only evidence from the two approved pilot accounts. Not a complete class roster.','sub'));
 const controls=node('div',undefined,'tp-tabs');
 for(const label of ['Trends','Individuals','Homework']){const b=node('button',label);b.type='button';b.setAttribute('aria-pressed',String(mode===label));b.onclick=()=>{mode=label;paint()};controls.append(b)}
 const other=node('a',Number(y)<=11?'A Level Progress':'GCSE Progress','tp-link');other.href=Number(y)<=11?'/h446-hub.html?year=12#teacherprogress':'/j277-hub.html?year=10#teacherprogress';controls.append(other);root.append(controls);
 if(loading||errorMessage){const p=node('p',errorMessage||'Loading approved pilot records…','sub');p.setAttribute('role','status');root.append(p);return}
 if(loadedYear!==y)return;
 if(mode==='Homework'){
  root.append(node('h3','Core + Responsive homework'),node('p','Recommendations and automatic assignment are not enabled in this pilot. Existing staff tools remain available.'));
  for(const [label,href] of [['Assignment manager','/my-work-teacher-assign-pilot.html'],['Synoptic homework','/synoptic-homework-builder.html']]){const a=node('a',label,'tp-link');a.href=href;root.append(a,document.createTextNode(' '))}
  return;
 }
 if(!reports.length){root.append(node('p','No approved pilot accounts in this year group.'));return}
 if(mode==='Individuals'){
  const label=node('label','Anonymous pilot account '),select=node('select');
  for(const r of reports){const option=node('option',r.username);option.value=r.username;select.append(option)}
  select.value=reports.some(r=>r.username===selected)?selected:reports[0].username;selected=select.value;label.append(select);root.append(label);
  select.onchange=()=>{selected=select.value;paint()};
  renderRevisionReport(root,reports.find(r=>r.username===selected),model);return;
 }
 const o=model.cohortOverview(reports,cohort);root.append(node('h3','Recorded evidence'));
 const cards=node('div',undefined,'score-line');
 for(const [label,value] of [['Pilot accounts',reports.length],['Accounts with attempts',o.active],['Mean latest Recall',pct(o.recallMean)],['Mean self-awarded exam mark',pct(o.examMean)],['CodeLab completions',o.codeCompleted]]){const card=node('span',label);card.append(node('strong',String(value)));cards.append(card)}
 root.append(cards,node('h3','Possible next steps'));
 const gaps=o.specRows.filter(r=>r.recallAttempted>r.recallCorrect||r.examMaximum>r.examEarned);
 root.append(node('p',gaps.length?'Review these specification points where recorded marks show errors. Check the actual answers before deciding to reteach.':'No recorded incorrect marks to highlight. This does not establish mastery.','sub'));
 if(gaps.length){const ul=node('ul');for(const r of gaps)ul.append(node('li',r.spec+' · '+r.studentsWithMarks+' account(s) with marked evidence; recall '+(r.recallAttempted?r.recallCorrect+'/'+r.recallAttempted:'—')+'; exam '+(r.examMaximum?r.examEarned+'/'+r.examMaximum:'—')));root.append(ul)}
 root.append(node('p','Insufficient pilot evidence for class-wide conclusions. Select Individuals for detailed results, timing and coverage.','sub'));
}
async function load(){
 if(!isOpen()){clear();return}
 const y=year(),bearer=token();if(!/^T\.[A-Za-z0-9_-]{43}$/.test(bearer)){clear();return}
 clear();const run=seq;controller=new AbortController();loading=true;paint();
 try{
  const r=await fetch(API+'/v1/teacher/cohort-progress',{method:'POST',cache:'no-store',headers:{'content-type':'application/json',authorization:'Bearer '+bearer},body:JSON.stringify({cohort:'Y'+y}),signal:controller.signal});
  if(!r.ok)throw Error(r.status===401?'Teacher access expired.':r.status===403?'Progress pilot not configured.':'Progress could not be loaded.');
  const data=await r.json();if(run!==seq||token()!==bearer||year()!==y||!isOpen())return;
  if(data.pilotOnly!==true||data.cohort!=='Y'+y||!Array.isArray(data.reports)||data.reports.length>2||data.reports.some(p=>p.cohort!==data.cohort))throw Error('Unexpected progress response.');
  for(const report of data.reports)model.summariseReport(report);
  reports=data.reports;loadedYear=y;loading=false;
  try{sessionStorage.setItem('rhs-teacher-progress-course',location.pathname+'?year='+y+'#teacherprogress')}catch{}
  paint();
 }catch(error){if(run!==seq||!isOpen())return;loading=false;errorMessage=error.message;loadedYear=y;paint()}
}
const observer=new MutationObserver(()=>{if(isOpen()){if(!loading&&loadedYear!==year())void load()}else clear()});
observer.observe(panel,{attributes:true,attributeFilter:['class']});observer.observe(tab,{attributes:true,attributeFilter:['hidden']});
for(const b of document.querySelectorAll('.year-btn'))b.addEventListener('click',()=>{if(isOpen()&&year()!==loadedYear)void load()});
window.addEventListener('computing-session-changed',()=>{clear();if(isOpen())void load()});
window.addEventListener('pagehide',clear);window.addEventListener('pageshow',()=>{if(isOpen())void load()});document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else if(isOpen())void load()});if(isOpen())void load();
