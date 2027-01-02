// Read-only teacher pilot, inside existing course navigation.
import * as model from './my-work-revision-report.mjs';
import {renderRevisionReport} from './my-work-teacher-progress-view.mjs';
import {groups,triage} from './teacher-progress-triage.mjs?v=20261230-1';
import {j277RevisionConfig} from '../tools/revision/j277-revision-config.mjs';
import {specificationSections} from '../tools/revision/j277-specification-sections.mjs';
import {h446RevisionConfig} from '../tools/revision/h446-practice-read-model.mjs';
const panel=document.getElementById('teacherprogress'),root=document.getElementById('teacher-progress-content'),tab=document.getElementById('teacherProgressTab');
const KEY='rhs-computing-teacher-session-v1',API='https://rhsccs-my-work-api.jeromedthompson.workers.dev';
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const year=()=>document.querySelector('.year-btn[aria-pressed="true"]')?.dataset.year||new URLSearchParams(location.search).get('year')||(location.pathname.includes('h446')?'12':'10');
const token=()=>sessionStorage.getItem(KEY)||'';
const style=node('style');style.textContent='#teacherProgressTab[hidden]{display:none!important}#teacherprogress{padding:18px;max-width:1100px;margin-inline:auto}#teacherprogress .tp-tabs,#teacherprogress .score-line{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}#teacherprogress button,#teacherprogress .tp-link{border:1px solid #b7cbc1;background:white;color:#245e4c;border-radius:6px;padding:8px 12px;font:inherit;cursor:pointer;text-decoration:none}#teacherprogress button[aria-pressed=true]{background:#245e4c;color:white}#teacherprogress .score-line span{border:1px solid #dce5e0;background:white;border-radius:6px;padding:12px;min-width:130px}#teacherprogress .score-line strong{display:block;font-size:22px}#teacherprogress .results-scroll{overflow:auto}#teacherprogress table{border-collapse:collapse;width:100%;font-size:13px}#teacherprogress th,#teacherprogress td{padding:8px;text-align:left;border-bottom:1px solid #dce5e0}#teacherprogress .sub{color:#52665b;font-size:13px}#teacherprogress details{margin:12px 0}#teacherprogress summary{cursor:pointer}';style.textContent+='#teacherprogress .tp-years{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 16px}#teacherprogress .tp-rag{border:1px solid #dce5e0;border-left:4px solid var(--rag);border-radius:6px;padding:12px;margin:10px 0;background:#fff}#teacherprogress .tp-rag h3{margin:0 0 6px;color:var(--rag)}#teacherprogress .tp-rag-list{display:grid;gap:6px}#teacherprogress .tp-rag-list button{text-align:left;width:100%;display:grid;gap:4px;color:inherit}#teacherprogress .tp-rag-list small{font-size:13px;color:#52665b}#teacherprogress .tp-rag-red{--rag:#a32222}#teacherprogress .tp-rag-amber{--rag:#946000}#teacherprogress .tp-rag-green{--rag:#247043}#teacherprogress .tp-rag-grey{--rag:#636b68}#teacherprogress .tp-rag-list button:focus-visible{outline:2px solid #176b65;outline-offset:2px}';style.textContent+=`
#teacherprogress{padding-top:6px}
#teacherprogress #teacher-progress-content>.tp-header{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:0 0 8px}
#teacherprogress .tp-header h2{margin:0;font-size:21px;line-height:1.2}
#teacherprogress .tp-homework-mode>.tp-toolbar{margin:0 0 4px;gap:4px 8px;justify-content:flex-start}#teacherprogress .tp-homework-mode>.tp-toolbar>.tp-tabs:last-child{margin-left:auto}#teacherprogress .tp-homework-mode>.tp-toolbar>.tp-homework-tabs{padding:0;background:transparent;gap:4px}#teacherprogress .tp-homework-mode>.tp-toolbar>.tp-homework-tabs button{border:1px solid #b7cbc1;background:white;color:#245e4c}#teacherprogress .tp-homework-mode>.tp-toolbar>.tp-homework-tabs button[aria-pressed=true]{background:#215846;color:white;border-color:#215846}#teacherprogress .tp-homework-mode>.tp-toolbar button{padding:3px 8px;min-height:30px;font-size:12px}@media(max-width:700px){#teacherprogress .tp-homework-mode>.tp-toolbar button{min-height:36px}#teacherprogress .tp-homework-mode>.tp-toolbar>.tp-tabs:last-child{margin-left:0}}
#teacherprogress .tp-header .sub{margin:0;font-weight:500}
#teacherprogress .tp-toolbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px}
#teacherprogress .tp-toolbar :is(.tp-years,.tp-tabs){display:flex;gap:3px;flex-wrap:wrap;margin:0;padding:3px;background:#e9efec;border-radius:9px}
#teacherprogress .tp-toolbar button{border:1px solid transparent;border-radius:7px;background:transparent;color:#40554b;padding:7px 12px;font-size:13px;font-weight:650;min-height:36px}
#teacherprogress .tp-toolbar button[aria-pressed=true]{background:white;color:#164e3f;border-color:#d2dfd7;box-shadow:0 1px 3px #20332b12}
#teacherprogress .tp-summary-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 12px}
#teacherprogress .tp-stat{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:10px 5px;border:1px solid #dce5e0;border-radius:9px;min-width:0;text-align:center;background:#fff;color:#20332b}
#teacherprogress .tp-stat strong{font-size:25px;line-height:1;color:var(--rag);font-variant-numeric:tabular-nums}
#teacherprogress .tp-stat span{font-size:12px;font-weight:650;line-height:1.25;overflow-wrap:anywhere}
#teacherprogress .tp-stat[aria-pressed=true]{background:#f3f7f4;color:#20332b;border-color:var(--rag);box-shadow:inset 0 -3px var(--rag)}
#teacherprogress .tp-overview-title{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:0 0 6px}
#teacherprogress .tp-overview-title h3{font-size:15px;margin:0}
#teacherprogress .tp-paper-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:start}
#teacherprogress .tp-paper{border:1px solid #d3e1da;border-radius:9px;min-width:0;overflow:hidden;background:white;margin:0;padding:0}
#teacherprogress .tp-paper-head{padding:9px 12px;background:#e8f2ed;border-bottom:1px solid #d3e1da}
#teacherprogress .tp-paper-head strong{display:block;font-size:15px}
#teacherprogress .tp-paper-head small{font-size:12px;color:#405d50}
#teacherprogress button.tp-spec-row{display:grid;grid-template-columns:minmax(0,1fr) auto 12px;align-items:center;gap:4px 8px;border:0;border-bottom:1px solid #e4ebe7;border-radius:0;width:100%;min-width:0;background:white;text-align:left;padding:10px 12px;font-size:13px;color:#19382e}
#teacherprogress button.tp-spec-row:last-child{border-bottom:0}
#teacherprogress button.tp-spec-row:hover{background:#f3f7f4}
#teacherprogress .tp-spec-row strong{overflow-wrap:anywhere;line-height:1.3}
#teacherprogress .tp-spec-row small{font-size:11px;color:#52665b;text-align:right;white-space:nowrap}
#teacherprogress .tp-spec-row .tp-chevron{font-size:18px;color:#52665b}
#teacherprogress .tp-evidence-bar{grid-column:1/-1;height:4px;background:#e6ebe8;border-radius:5px;overflow:hidden}
#teacherprogress .tp-evidence-bar span{display:block;background:#39816c;height:100%;border-radius:5px}
#teacherprogress .tp-zoom{border:1px solid #d3e1da;border-radius:9px;padding:12px;margin:0}
#teacherprogress .tp-zoom h3{font-size:17px;margin:4px 0 8px}
#teacherprogress .tp-zoom .tp-tabs{margin:8px 0}
#teacherprogress .tp-zoom .tp-tabs button,#teacherprogress .tp-zoom .tp-link{font-size:13px}
#teacherprogress .tp-zoom .sub{margin:5px 0 8px}
#teacherprogress .tp-priority{margin:12px 0 0;padding:0}
#teacherprogress .tp-priority .tp-rag-list{gap:4px}
#teacherprogress .tp-priority .tp-rag-list button{display:flex;align-items:center;gap:10px;padding:8px 10px;border-color:#d3e1da;font-size:13px}
#teacherprogress .tp-priority .tp-rag-list button small{flex:1}
#teacherprogress .tp-priority p{margin:4px 0;font-size:12px}
#teacherprogress .tp-compact-details{font-size:12px;margin:8px 0}
#teacherprogress .tp-student-profile{min-width:0;padding:10px;border:1px solid #d3e1da;border-radius:9px;margin:3px 0 9px;background:#f8faf9}
#teacherprogress .tp-student-profile .tp-paper{margin:0;min-width:0}
#teacherprogress .tp-student-profile .tp-paper-grid{gap:8px;margin:6px 0 8px}
#teacherprogress .tp-student-profile .tp-paper-head{padding:7px 10px}
#teacherprogress .tp-student-profile .tp-paper-head small{display:block;line-height:1.3}
#teacherprogress .tp-student-profile .tp-paper-grid table{table-layout:fixed}
#teacherprogress .tp-student-profile .tp-paper-grid :is(th,td):first-child{width:57%;overflow-wrap:anywhere}
#teacherprogress .tp-student-profile .tp-paper-grid :is(th,td):not(:first-child){width:14.333%;white-space:normal;overflow-wrap:anywhere}
#teacherprogress .tp-student-profile .tp-paper-grid .tp-subspec>td{width:auto}
#teacherprogress .tp-student-profile .tp-paper-grid .tp-subspec table :is(th,td):first-child{width:46%}
#teacherprogress .tp-student-profile .tp-paper-grid .tp-subspec table :is(th,td):not(:first-child){width:18%}
#teacherprogress .tp-student-profile .tp-paper-grid .tp-topic-toggle{max-width:100%;white-space:normal;overflow-wrap:anywhere;line-height:1.3}
#teacherprogress .tp-student-profile>p.sub{margin:6px 0 0;font-size:11px;font-weight:400;line-height:1.4}
@media(max-width:900px){#teacherprogress .tp-student-profile .tp-paper-grid{grid-template-columns:minmax(0,1fr)}}
#teacherprogress .tp-student-profile th{background:#f2f6f4;font-size:11px;padding:6px 5px;white-space:nowrap}
#teacherprogress .tp-student-profile td{font-size:12px;padding:3px 5px}
#teacherprogress .tp-student-profile :is(th,td):not(:first-child){text-align:right}
#teacherprogress .tp-student-profile button.tp-topic-toggle,#teacherprogress .tp-student-profile button.tp-activity-link{display:inline-block;width:auto;border:0;padding:6px 2px;border-radius:4px;background:transparent;color:#164e3f;min-height:32px;font-size:12px;text-align:left;font-weight:650}
#teacherprogress .tp-student-profile button.tp-activity-link{text-align:right;min-width:32px;text-decoration:underline}
#teacherprogress .tp-student-profile button:is(.tp-topic-toggle,.tp-activity-link):hover{background:#e8f2ed}
#teacherprogress .tp-student-profile .tp-score-green{color:#247043;font-weight:700}
#teacherprogress .tp-student-profile .tp-score-amber{color:#946000;font-weight:700}
#teacherprogress .tp-student-profile .tp-score-red{color:#a32222;font-weight:700}
#teacherprogress .tp-student-profile .tp-subspec[hidden],#teacherprogress .tp-activity-detail[hidden]{display:none!important}
#teacherprogress .tp-student-profile .tp-subspec>td{padding:6px 8px;background:#f1f6f3}
#teacherprogress .tp-student-profile .tp-subspec table{background:white}
#teacherprogress .tp-student-profile .tp-activity-detail{border:1px solid #d3e1da;border-radius:8px;padding:10px;background:#fff}
#teacherprogress .tp-activity-detail h4{margin:0;font-size:14px}
#teacherprogress .tp-class-spec>summary{font-weight:650;font-size:14px;padding:8px 0}
@media(max-width:600px){#teacherprogress .tp-student-profile button:is(.tp-topic-toggle,.tp-activity-link){min-height:44px}#teacherprogress .tp-student-profile{padding:6px}}

@media(max-width:760px){#teacherprogress .tp-paper-grid{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){#teacherprogress{padding:6px 10px}#teacherprogress .tp-summary-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}#teacherprogress .tp-toolbar button{min-height:44px;padding:7px 9px}#teacherprogress .tp-priority .tp-rag-list button{flex-wrap:wrap}#teacherprogress button.tp-spec-row{min-height:44px}}
`;document.head.append(style);
let pilotOnly=true;
let seq=0,controller=null,reports=[],mode='Trends',loadedYear='',selected='',loading=false,errorMessage='',statusFilter='red',specFocus='',expandedStudent='',classSpecsOpen=false;
try{const saved=sessionStorage.getItem('rhs-teacher-progress-view');if(['Trends','Individuals','Homework'].includes(saved))mode=saved}catch{}
function setMode(value){mode=value;try{sessionStorage.setItem('rhs-teacher-progress-view',value)}catch{}}
const isOpen=()=>panel.classList.contains('active')&&!tab.hidden&&!document.hidden;
function clear(){seq++;controller?.abort();controller=null;reports=[];loadedYear='';loading=false;selected='';statusFilter='red';specFocus='';expandedStudent='';classSpecsOpen=false;errorMessage='';root.replaceChildren()}
const pct=v=>v===null?'—':v+'%';
const hTitles={'1.1':'Components of a computer','1.2':'Software and software development','1.3':'Exchanging data','1.4':'Data types, data structures and algorithms','1.5':'Legal, moral, cultural and ethical issues','2.1':'Elements of computational thinking','2.2':'Problem solving and programming','2.3':'Algorithms'};
function curriculum(course){
 return {points:course==='J277'?specificationSections:h446RevisionConfig.sections,topics:course==='J277'?j277RevisionConfig.sections:Object.entries(hTitles).map(([id,title])=>({id,title}))};
}
function studentProfile(report,result){
 const host=node('section',undefined,'tp-student-profile'),head=node('div',undefined,'tp-overview-title');
 head.append(node('h3',report.username+' · Specification coverage'),node('span',groups.find(g=>g.id===result.id).label,'sub'));host.append(head);
 const course=report.course,{topics,points}=curriculum(course),latest=new Map();
 for(const r of report.records){if(r.status==='marked'&&['auto','self_marks'].includes(r.kind)&&Number.isInteger(r.mark)&&Number.isInteger(r.maxMark)&&r.maxMark>0&&r.mark>=0&&r.mark<=r.maxMark)latest.set(r.questionId,r);}
 const matches=(r,spec)=>(r.specificationRefs||[]).some(ref=>ref===spec||ref.startsWith(spec+'.'));
 function summary(spec){
  const progress=report.progress.filter(r=>matches(r,spec)),marks=[...latest.values()].filter(r=>matches(r,spec));
  const recall=marks.filter(r=>r.kind==='auto'),exam=marks.filter(r=>r.kind==='self_marks');
  const earned=marks.reduce((n,r)=>n+r.mark,0),max=marks.reduce((n,r)=>n+r.maxMark,0);
  return {revision:new Set(progress.filter(r=>r.kind!=='codelab'&&r.completions>0).map(r=>r.questionId)).size,lab:new Set(progress.filter(r=>r.kind==='codelab'&&r.completions>0).map(r=>r.questionId)).size,score:max?Math.round(100*earned/max):null,recallN:recall.length,recallCorrect:recall.filter(r=>r.mark===r.maxMark).length,examEarned:exam.reduce((n,r)=>n+r.mark,0),examMax:exam.reduce((n,r)=>n+r.maxMark,0)};
 }
 function table(headers){const t=node('table'),head=t.createTHead().insertRow();for(const title of headers){const th=node('th',title);th.scope='col';head.append(th)}return t}
 const activity=node('section',undefined,'tp-activity-detail');activity.hidden=true;
 function showActivity(spec,kind,label){
  activity.replaceChildren();activity.hidden=false;
  const title=node('h4',spec.id+' '+spec.title+' · '+label);title.tabIndex=-1;const close=node('button','Close');close.type='button';close.onclick=()=>{activity.hidden=true;activity.replaceChildren()};
  const h=node('div',undefined,'tp-overview-title');h.append(title,close);activity.append(h);
  const rows=report.records.filter(r=>r.kind===kind&&matches(r,spec));
  if(!rows.length)activity.append(node('p','No recorded activity for this specification point.','sub'));
  else{
   const t=table(['Activity ID','Result','Marks','Recorded (UTC)']),body=t.createTBody();
   const states={marked:'Marked',attempted:'Attempted',reviewed:'Reviewed only',self_checked:'Self-checked',trace_checked:'Trace checked',verified:'Automatic checks passed'};
   for(const r of [...rows].reverse()){const tr=body.insertRow();for(const value of [r.questionId,states[r.status]||r.status,Number.isInteger(r.mark)?r.mark+'/'+r.maxMark:'—',r.recordedAt||'—'])tr.insertCell().textContent=String(value)}
   const wrap=node('div',undefined,'results-scroll');wrap.append(t);activity.append(wrap);
  }
  title.focus({preventScroll:true});activity.scrollIntoView({block:'nearest'});
 }
 const paperGrid=node('div',undefined,'tp-paper-grid');
 function activityCell(tr,spec,kind,label,value){const td=tr.insertCell(),b=node('button',String(value),'tp-activity-link');b.type='button';b.setAttribute('aria-label',spec.id+' '+label+': '+value+' — view records');b.onclick=()=>showActivity(spec,kind,label);td.append(b)}
 for(const id of ['1','2']){
  const paper=node('article',undefined,'tp-paper'),heading=node('div',undefined,'tp-paper-head');heading.append(node('strong',(course==='J277'?'Paper ':'Component ')+id),node('small',id==='1'?'Computer systems':'Algorithms and programming'));paper.append(heading);
  const t=table(['Topic','Revision','Score','CodeLab']),body=t.createTBody();
  for(const topic of topics.filter(t=>t.id.startsWith(id+'.'))){
   const v=summary(topic.id),tr=body.insertRow(),toggle=node('button','› '+topic.id+' '+topic.title,'tp-topic-toggle');toggle.type='button';toggle.setAttribute('aria-expanded','false');tr.insertCell().append(toggle);
   tr.insertCell().textContent=String(v.revision);const score=tr.insertCell();score.textContent=pct(v.score);if(v.score!==null)score.className='tp-score-'+(v.score>=75?'green':v.score>=60?'amber':'red');tr.insertCell().textContent=String(v.lab);
   const expanded=body.insertRow();expanded.hidden=true;expanded.className='tp-subspec';const td=expanded.insertCell();td.colSpan=4;
   toggle.onclick=()=>{
    expanded.hidden=!expanded.hidden;toggle.setAttribute('aria-expanded',String(!expanded.hidden));toggle.textContent=(expanded.hidden?'› ':'⌄ ')+topic.id+' '+topic.title;
    if(expanded.hidden||td.firstChild)return;
    const sub=table(['Specification point','Quick Recall','Exam Practice','CodeLab']),subbody=sub.createTBody();
    for(const point of points.filter(p=>p.id.startsWith(topic.id+'.'))){const v=summary(point.id),row=subbody.insertRow();row.insertCell().textContent=point.id+' '+point.title;activityCell(row,point,'auto','Quick Recall',v.recallN?v.recallCorrect+'/'+v.recallN:'—');activityCell(row,point,'self_marks','Exam Practice',v.examMax?v.examEarned+'/'+v.examMax:'—');activityCell(row,point,'codelab','CodeLab',v.lab);}
    td.append(sub);
   };
  }
  const wrap=node('div',undefined,'results-scroll');wrap.append(t);paper.append(wrap);paperGrid.append(paper);
 }
 host.append(paperGrid,node('p','Revision = completed activities; score = latest recorded marks; Recall = correct / marked; Exam = self-awarded marks / maximum. — means no marked evidence. Multi-mapped activities can appear in more than one topic.','sub'),activity);
 return host;
}

function paint(){
 root.replaceChildren();root.classList.toggle('tp-homework-mode',mode==='Homework');const y=year(),cohort='Y'+y;
 const header=node('div',undefined,'tp-header');header.append(node('h2','Year '+y+' · Teacher Progress'),node('p',loadedYear===y?reports.length+' students'+(pilotOnly?' · Pilot accounts only':''):'','sub'));if(mode!=='Homework')root.append(header);
 const toolbar=node('div',undefined,'tp-toolbar');root.append(toolbar);
 const years=node('div',undefined,'tp-years');years.setAttribute('role','group');years.setAttribute('aria-label','Select progress year group');
 for(const choice of ['10','11','12','13']){
  const b=node('button','Y'+choice);b.type='button';b.setAttribute('aria-label','Progress Year '+choice);b.setAttribute('aria-pressed',String(choice===y));
  b.onclick=()=>{if(choice===year())return;const sameCourse=(Number(choice)<=11)===(Number(year())<=11);if(sameCourse){document.querySelector('.year-btn[data-year="'+choice+'"]').click()}else{location.assign((Number(choice)<=11?'/j277-hub.html':'/h446-hub.html')+'?year='+choice+'#teacherprogress')}};years.append(b)
 }
 toolbar.append(years);
 const controls=node('div',undefined,'tp-tabs');
 for(const label of ['Trends','Individuals','Homework']){const b=node('button',({Trends:'Next Steps',Individuals:'Students',Homework:'Homework'})[label]);b.type='button';b.setAttribute('aria-pressed',String(mode===label));b.onclick=()=>{setMode(label);paint()};controls.append(b)}
 toolbar.append(controls);
 if(loading||errorMessage){const p=node('p',errorMessage||'Loading student progress…','sub');p.setAttribute('role','status');root.append(p);return}
 if(loadedYear!==y)return;
 if(mode==='Homework'){
  const sub=node('div',undefined,'tp-tabs tp-homework-tabs'),preview=node('section');toolbar.insertBefore(sub,controls);root.append(preview);
  const plan=node('button','Set homework'),mark=node('button','Mark homework');plan.type=mark.type='button';sub.append(mark,plan);
  let view=0;const choose=async value=>{const run=++view,bearer=token();preview.replaceChildren();plan.setAttribute('aria-pressed',String(value==='plan'));mark.setAttribute('aria-pressed',String(value==='mark'));if(value==='mark'){try{const m=await import('./homework-written-responses.mjs?v=20270102-compactbook1');if(preview.isConnected&&run===view&&token()===bearer)await m.mountHomeworkMarking(preview,{course:Number(y)<=11?'J277':'H446',year:y,bearer,isCurrent:()=>run===view&&isOpen()&&year()===y});}catch{if(preview.isConnected&&run===view)preview.textContent='Marking unavailable.'}}else{try{const m=await import('./teacher-homework-preview.mjs?v=20270102-time-label');if(preview.isConnected&&run===view)await m.mountHomeworkPreview(preview,{course:Number(y)<=11?'J277':'H446',year:y,reports});}catch{if(preview.isConnected&&run===view)preview.textContent='Homework preview unavailable.'}}};
  plan.onclick=()=>void choose('plan');mark.onclick=()=>void choose('mark');void choose('mark');
  return;
 }
 if(!reports.length){root.append(node('p','No approved accounts in this year group.'));return}
 if(mode==='Individuals'){
  const label=node('label','Student '),select=node('select');
  for(const r of reports){const option=node('option',r.username);option.value=r.username;select.append(option)}
  select.value=reports.some(r=>r.username===selected)?selected:reports[0].username;selected=select.value;label.append(select);root.append(label);
  select.onchange=()=>{selected=select.value;paint()};
  const report=reports.find(r=>r.username===selected),result=triage(report),group=groups.find(g=>g.id===result.id);
  const block=node('section',undefined,'tp-rag tp-rag-'+result.id);block.append(node('h3',group.label+' · provisional'),node('p',result.reason),node('p',result.next));
  const evidence=node('ul');for(const detail of result.evidence)evidence.append(node('li',detail));block.append(evidence);
  if(result.priority.length){const topics=node('ul');for(const p of result.priority)topics.append(node('li',p.spec+' · '+p.errors+' currently incorrect recall question(s)'));block.append(node('h4','Priority specification points'),topics)}
  root.append(studentProfile(report,result),block);
  const details=node('details');details.append(node('summary','Detailed marks, coverage and recorded timings'));renderRevisionReport(details,report,model);root.append(details);return;
 }
 const o=model.cohortOverview(reports,cohort),classified=reports.map(report=>({report,result:triage(report)}));
 const statusCards=node('div',undefined,'tp-summary-grid');
 const statusLabels={red:'Intervene',amber:'Monitor',green:'Good progress',grey:'Insufficient evidence'};
 for(const g of groups){
  const members=classified.filter(x=>x.result.id===g.id);
  const b=node('button',undefined,'tp-stat tp-rag-'+g.id);b.type='button';b.setAttribute('aria-pressed',String(statusFilter===g.id));b.title=g.detail;
  b.append(node('strong',String(members.length)),node('span',statusLabels[g.id]));
  b.onclick=()=>{statusFilter=g.id;expandedStudent='';paint()};statusCards.append(b);
 }
 root.append(statusCards);
 const priority=node('section',undefined,'tp-priority'),priorityHead=node('div',undefined,'tp-overview-title');
 const members=classified.filter(x=>x.result.id===statusFilter);
 priorityHead.append(node('h3',statusLabels[statusFilter]+' ('+members.length+')'));priority.append(priorityHead);
 if(!members.length)priority.append(node('p','No students in this category.','sub'));
 else{
  const list=node('div',undefined,'tp-rag-list');
  for(const {report,result} of members){
   const b=node('button');b.type='button';const open=expandedStudent===report.username;
   b.setAttribute('aria-expanded',String(open));b.append(node('strong',report.username),node('small',result.reason),node('span',open?'⌄':'›'));
   b.onclick=()=>{expandedStudent=open?'':report.username;paint();const target=[...root.querySelectorAll('.tp-rag-list button')].find(b=>b.querySelector('strong')?.textContent===report.username);target?.focus({preventScroll:true})};
   list.append(b);if(open)list.append(studentProfile(report,result));
  }
  priority.append(list);
 }
 root.append(priority);
 const course=Number(y)<=11?'J277':'H446';
 const {points,topics}=curriculum(course);
 const allSpecs=[...topics,...points];
 // Presentation-only grouping of actual latest marked records. No new attainment thresholds.
 // Deduplicate by question within each student and specification scope.
 function evidence(spec){
  const match=ref=>ref===spec||ref.startsWith(spec+'.');
  return reports.map(report=>{
   const latest=new Map();
   for(const r of report.records){
    if(r.status!=='marked'||!['auto','self_marks'].includes(r.kind)||!Number.isInteger(r.mark)||!Number.isInteger(r.maxMark)||r.maxMark<=0||r.mark<0||r.mark>r.maxMark||!(r.specificationRefs||[]).some(match))continue;
    latest.set(r.questionId,r);
   }
   const rows=[...latest.values()],recall=rows.filter(r=>r.kind==='auto'),exam=rows.filter(r=>r.kind==='self_marks');
   return {report,recallN:recall.length,recallCorrect:recall.filter(r=>r.mark===r.maxMark).length,examMark:exam.reduce((n,r)=>n+r.mark,0),examMax:exam.reduce((n,r)=>n+r.maxMark,0),marked:rows.length,errors:recall.filter(r=>r.mark<r.maxMark)};
  }).filter(r=>r.marked>0);
 }
 const specArea=node('section'),specHead=node('div',undefined,'tp-overview-title');specArea.className='tp-priority';
 specHead.append(node('h3','Specification overview'),node('span','Students with marked evidence','sub'));specArea.append(specHead);
 function specRow(item){
  const n=evidence(item.id).length,b=node('button',undefined,'tp-spec-row');b.type='button';
  b.append(node('strong',item.id+' '+item.title),node('small',n+'/'+reports.length+' students'),node('span','›','tp-chevron'));
  const track=node('div',undefined,'tp-evidence-bar'),fill=node('span');track.setAttribute('aria-hidden','true');fill.style.width=(reports.length?100*n/reports.length:0)+'%';track.append(fill);b.append(track);
  b.onclick=()=>{classSpecsOpen=true;specFocus=item.id;paint();root.querySelector('.tp-zoom h3')?.focus()};return b;
 }
 if(!specFocus||!allSpecs.some(t=>t.id===specFocus)){
  const paperGrid=node('div',undefined,'tp-paper-grid');
  for(const id of ['1','2']){
   const card=node('article',undefined,'tp-paper'),head=node('div',undefined,'tp-paper-head');
   head.append(node('strong',(course==='J277'?'Paper ':'Component ')+id),node('small',id==='1'?'Computer systems':'Algorithms and programming'));card.append(head);
   for(const item of topics.filter(t=>t.id.startsWith(id+'.')))card.append(specRow(item));paperGrid.append(card);
  }
  specArea.append(paperGrid);
 }else{
  const item=allSpecs.find(t=>t.id===specFocus),children=points.filter(p=>p.id.startsWith(item.id+'.'));
  const zoom=node('section',undefined,'tp-zoom'),back=node('button','‹ '+(children.length?'All topics':'Back to topic'));back.type='button';back.onclick=()=>{classSpecsOpen=true;specFocus=children.length?'':item.id.split('.').slice(0,2).join('.');paint()};
  const title=node('h3',item.id+' '+item.title);title.tabIndex=-1;zoom.append(back,title);
  const rows=evidence(item.id);
  zoom.append(node('p',rows.length+'/'+reports.length+' students with marked evidence. Missing evidence is not a zero score.','sub'));
  if(children.length){for(const child of children)zoom.append(specRow(child));}
  else{
   const actions=node('div',undefined,'tp-tabs'),rev=node('a','Open Revision','tp-link');rev.href='/tools/revision/'+course.toLowerCase()+'-practice-preview.html?unit='+encodeURIComponent(item.id);rev.target='_blank';rev.rel='noopener';
   const homework=node('button','Plan homework');homework.type='button';homework.onclick=()=>{setMode('Homework');paint()};actions.append(rev,homework);zoom.append(actions);
   if(!rows.length)zoom.append(node('p','No marked work for this point yet.','sub'));
   else{
    const table=node('table'),head=table.createTHead().insertRow();for(const label of ['Student','Recall correct','Exam self-marked','Review']){const th=node('th',label);th.scope='col';head.append(th)}
    const body=table.createTBody();
    for(const row of rows){
     const tr=body.insertRow();tr.insertCell().textContent=row.report.username;tr.insertCell().textContent=row.recallN?row.recallCorrect+'/'+row.recallN:'—';tr.insertCell().textContent=row.examMax?row.examMark+'/'+row.examMax:'—';const review=node('button','Review');review.type='button';review.onclick=()=>{selected=row.report.username;setMode('Individuals');paint()};tr.insertCell().append(review);
    }
    const wrap=node('div',undefined,'results-scroll');wrap.append(table);zoom.append(wrap);
    const missed=new Map();for(const r of rows)for(const q of r.errors)missed.set(q.questionId,(missed.get(q.questionId)||0)+1);
    if(missed.size){const errors=node('details');errors.append(node('summary','Incorrect latest Recall items ('+missed.size+')'));const ul=node('ul');for(const [id,count] of [...missed].sort((a,b)=>b[1]-a[1]))ul.append(node('li',id+' · '+count+' student'+(count===1?'':'s')));errors.append(ul);zoom.append(errors);}
   }
  }
  specArea.append(zoom);
 }
 const classSpec=node('details',undefined,'tp-class-spec');classSpec.open=classSpecsOpen||!!specFocus;classSpec.append(node('summary','Class specification overview'),specArea);classSpec.addEventListener('toggle',()=>{if(classSpec.isConnected)classSpecsOpen=classSpec.open});root.append(classSpec);
 const next=node('details',undefined,'tp-compact-details');next.append(node('summary','Priority next steps'));
 const candidates=classified.filter(x=>['red','amber'].includes(x.result.id)).sort((a,b)=>groups.findIndex(g=>g.id===a.result.id)-groups.findIndex(g=>g.id===b.result.id));
 if(!candidates.length)next.append(node('p','No observed pattern currently prioritised for intervention; continue gathering evidence.','sub'));
 else{const list=node('ul');for(const {report,result} of candidates.slice(0,3))list.append(node('li',report.username+': '+result.next+(result.priority.length?' Focus: '+result.priority.map(p=>p.spec).join(', ')+'.':'')));next.append(list)}root.append(next);
 const details=node('details',undefined,'tp-compact-details');details.append(node('summary','Recorded evidence and specification detail'));
 const cards=node('div',undefined,'score-line');
 for(const [label,value] of [[pilotOnly?'Pilot accounts':'Approved accounts',reports.length],['Accounts with attempts',o.active],['Mean latest Recall',pct(o.recallMean)],['Mean self-awarded exam mark',pct(o.examMean)],['CodeLab completions',o.codeCompleted]]){const card=node('span',label);card.append(node('strong',String(value)));cards.append(card)}
 details.append(cards);
 const gaps=o.specRows.filter(r=>r.recallAttempted>r.recallCorrect||r.examMaximum>r.examEarned);
 if(gaps.length){const ul=node('ul');for(const r of gaps)ul.append(node('li',r.spec+' · '+r.studentsWithMarks+' account(s) with marked evidence; recall '+(r.recallAttempted?r.recallCorrect+'/'+r.recallAttempted:'—')+'; exam '+(r.examMaximum?r.examEarned+'/'+r.examMaximum:'—')));details.append(ul)}
 details.append(node('p','Self-awarded marks and recorded CodeLab completions are not proof of independent mastery. Homework completion is not available to this pilot report.','sub'));
 root.append(details);
 const rules=node('details',undefined,'tp-compact-details');rules.append(node('summary','How the provisional categories work'),node('p','Red: at least five marked recall questions and at least two distinct recall questions still incorrect on their last two marked attempts. Green: at least five marked recall questions, two self-marked exam questions, two automatically verified CodeLab challenges, at least 80% latest recall and 70% self-awarded exam marks, no unresolved recurring recall errors or decline on repeated marked items. Amber: at least five recall or three exam questions with observed errors or decline, not meeting red or green. Grey: all other evidence patterns, including missing or sparse evidence. These pilot thresholds are provisional, not grade boundaries or automatic intervention decisions.'));root.append(rules);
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
