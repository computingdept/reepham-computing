import {mountAssignHomework} from './homework-assignment-delivery.mjs?v=20270102-schedule1';
import {mountStudentPreview} from './teacher-homework-student-preview.mjs?v=20261230-responsive2';
import {planPreview,replacementOptions,replacePlanQuestion,selectedQuestions,setQuestionIncluded} from './teacher-homework-preview-model.mjs?v=6';
import {loadHomeworkPool as load} from './homework-question-pool.mjs?v=2';
import {specificationSections} from '../tools/revision/j277-specification-sections.mjs';
import {h446RevisionConfig} from '../tools/revision/h446-practice-read-model.mjs';
const n=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};

const plural=(count,word)=>count+' '+word+(count===1?'':'s');
function showQuestion(target,item){
 target.append(n('p',item.text,'hw-question'));
 if(item.answer){const answer=n('details');answer.append(n('summary','Show answer'),n('p',item.answer));target.append(answer);}
}
function renderPart(target,result,studentIndex,onEdit,isAssigned,showQuestions=true){
 const student=studentIndex===null?null:result.students[studentIndex];
 const part=student?student.responsive:result.core;
 const budget=student?result.responsiveMinutes:result.coreMinutes;
 const selected=selectedQuestions(part),selectedIds=new Set(selected.map(x=>x.id));
 const wasOpen=target.querySelector('details[data-homework-part]')?.open||false;
 const time=n('div',undefined,'hw-plan-time');time.append(n('strong',part.minutes+' / '+budget+' min'),n('span',plural(selected.length,'question')+' selected','sub'));
 const track=n('div',undefined,'hw-plan-track'),fill=n('span');track.setAttribute('aria-hidden','true');fill.style.width=(budget?Math.min(100,100*part.minutes/budget):0)+'%';track.append(fill);
 target.replaceChildren(time,track);
 const recall=selected.filter(x=>x.kind==='auto').length;
 if(selected.length)target.append(n('p',plural(recall,'Quick Recall question')+' · '+plural(selected.length-recall,'Exam Practice question'),'sub'));
 if(student&&!result.sharedRetrieval){
  if(student.repeated)target.append(n('p',plural(student.repeated,'question')+' repeatedly missed in previous marked work.'));
  const reasons=new Map();for(const x of selected)if(x.reason)reasons.set(x.reason,(reasons.get(x.reason)||0)+1);
  if(reasons.size){const explanation=n('ul');for(const [reason,count] of reasons)explanation.append(n('li',count+' · '+reason));target.append(explanation)}
  else if(!student.repeated)target.append(n('p','No question recommendations within the current selection.','sub'));
 }
 if(part.shortfall)target.append(n('p',part.shortfall+' min below target. '+(part.excludedIds?.length?'Re-tick questions or keep the shorter plan.':student?'More previously taught topics may help.':'Review the available questions.'),'hw-plan-shortfall'));
 if(!showQuestions||!part.items.length)return;
 const review=n('details',undefined,'hw-plan-questions');review.dataset.homeworkPart=student?'responsive':'core';review.open=wasOpen;
 review.append(n('summary','Review questions ('+selected.length+' of '+part.items.length+' selected)'));
 const list=n('ol',undefined,'hw-plan-question-list');
 for(const [i,item] of part.items.entries()){
  const li=n('li'),label=n('label'),check=n('input');check.type='checkbox';check.checked=selectedIds.has(item.id);check.disabled=isAssigned();check.dataset.homeworkInclude=String(i);
  check.setAttribute('aria-label','Include question '+(i+1));
  label.append(check,document.createTextNode(' Include question '+(i+1)+' · '),n('strong',(item.kind==='auto'?'Quick Recall':'Exam Practice · '+plural(item.marks,'mark'))+' · '+item.minutes+' min'));li.append(label);
  check.addEventListener('change',()=>{if(isAssigned()){check.checked=selectedIds.has(item.id);return}if(setQuestionIncluded(result,studentIndex,i,check.checked)){onEdit();target.querySelector('input[data-homework-include="'+i+'"]')?.focus()}});
  if(!check.checked)li.append(n('p','Excluded from this homework.','sub'));
  if(student&&item.reason)li.append(n('p',item.reason,'sub'));
  showQuestion(li,item);
  const options=isAssigned()?[]:replacementOptions(result,studentIndex,i);
  if(options.length){
   const alternatives=n('details');alternatives.dataset.replacementOptions='true';alternatives.append(n('summary','Replace this question'));
   const candidates=n('div');let shown=0;
   const showMore=()=>{
    for(const candidate of options.slice(shown,shown+6)){
     const choice=n('section');showQuestion(choice,candidate);
     const button=n('button','Use this alternative');button.type='button';button.dataset.replacement='true';
     button.onclick=()=>{if(!isAssigned()&&replacePlanQuestion(result,studentIndex,i,candidate.id))onEdit()};choice.append(button);candidates.append(choice);
    }
    shown=Math.min(shown+6,options.length);more.hidden=shown>=options.length;
   };
   const more=n('button','Show more alternatives');more.type='button';more.onclick=showMore;
   alternatives.append(candidates,more);alternatives.addEventListener('toggle',()=>{if(alternatives.open&&!shown)showMore()});li.append(alternatives);
  }
  list.append(li);
 }
 review.append(list);target.append(review);
}
function storedTopics(key,valid){
 try{const data=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(data)?data.filter(x=>valid.has(x)):[]}catch{return []}
}
export async function mountHomeworkPreview(host,{course,year,reports,loadPool=load}){
 host.classList.add('hw-planner');
 const style=n('style');style.textContent=`
#teacherprogress .hw-planner{display:grid;gap:10px;min-width:0;margin:0}
#teacherprogress .hw-planner :is(h3,h4,p){margin:0}
#teacherprogress .hw-planner .hw-planner-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
#teacherprogress .hw-planner .hw-planner-head h3{font-size:17px}
#teacherprogress .hw-planner .hw-planning-area{display:grid;gap:10px;min-width:0}
#teacherprogress .hw-planner .hw-step{display:grid;gap:8px;border:1px solid #d3e1da;border-radius:10px;padding:12px;background:#fff;min-width:0;margin:0}
#teacherprogress .hw-planner .hw-step:empty{display:none}
#teacherprogress .hw-planner .hw-step h4{font-size:15px;line-height:1.3}
#teacherprogress .hw-planner .hw-field{display:grid;gap:4px;font-size:13px;font-weight:650;min-width:0}
#teacherprogress .hw-planner :is(select,input[type=text],input[type=number],input[type=date]){box-sizing:border-box;min-height:40px;max-width:100%;min-width:0;border:1px solid #c8d7ce;border-radius:8px;background:#fff;color:#20332b;padding:7px 10px;font:inherit;font-size:14px}
#teacherprogress .hw-planner .hw-field select{width:100%}
#teacherprogress .hw-planner .hw-taught{margin:0;border:1px solid #dce5e0;border-radius:8px;padding:8px 10px}
#teacherprogress .hw-planner summary{font-size:13px;font-weight:650;color:#245e4c;cursor:pointer;padding:5px 0}
#teacherprogress .hw-planner .hw-checklist{display:grid;gap:4px;max-height:240px;overflow:auto;padding-top:6px;font-size:13px}
#teacherprogress .hw-planner .hw-checklist label{display:flex;align-items:flex-start;gap:6px;padding:4px 0}
#teacherprogress .hw-planner .hw-taught-group{display:grid;gap:3px;min-width:0}
#teacherprogress .hw-planner .hw-taught-group>strong{font-size:12px;background:#e8f2ed;padding:6px 8px;border-radius:5px}
#teacherprogress .hw-planner .hw-responsive-help{display:grid;gap:6px;border:1px solid #ded1b4;background:#fffaf0;padding:9px;border-radius:7px}
#teacherprogress .hw-planner .hw-responsive-help strong{color:#795918;font-size:13px}
#teacherprogress .hw-planner .hw-responsive-help button{justify-self:start;font-size:13px;min-height:40px}
#teacherprogress .hw-planner .hw-ready-note{color:#215846;font-size:12px;font-weight:650}
#teacherprogress .hw-planner .hw-budget{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13px;color:#40554b}
#teacherprogress .hw-planner .hw-budget .hw-field{max-width:150px;flex:1}
#teacherprogress .hw-planner .hw-primary{justify-self:start;background:#215846;color:#fff;border-color:#215846;font-weight:700;min-height:40px}
#teacherprogress .hw-planner .hw-plan-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:start}
#teacherprogress .hw-planner .hw-plan-card{display:grid;gap:8px;border:1px solid #d3e1da;border-radius:9px;padding:11px;min-width:0;margin:0;background:#f8faf9}
#teacherprogress .hw-planner .hw-plan-card h4{font-size:16px}
#teacherprogress .hw-planner .hw-plan-time{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap}
#teacherprogress .hw-planner .hw-plan-time strong{font-size:21px;color:#215846;font-variant-numeric:tabular-nums}
#teacherprogress .hw-planner .hw-plan-track{height:6px;background:#e0e8e3;border-radius:8px;overflow:hidden}
#teacherprogress .hw-planner .hw-plan-track span{display:block;height:100%;background:#39816c;border-radius:8px}
#teacherprogress .hw-planner .hw-plan-shortfall{font-size:12px;color:#865e16;line-height:1.4}
#teacherprogress .hw-planner .hw-part-content{display:grid;gap:6px;min-width:0}
#teacherprogress .hw-planner .hw-part-content ul{margin:0;padding-left:18px;font-size:12px}
#teacherprogress .hw-planner .hw-part-content details{margin:0}
#teacherprogress .hw-planner .hw-student-list{display:grid;gap:4px}
#teacherprogress .hw-planner .hw-student-list>details{margin:0;border:1px solid #dce5e0;border-radius:7px;background:white;padding:6px 9px}
#teacherprogress .hw-planner .hw-plan-question-list{padding-left:20px;margin:6px 0}
#teacherprogress .hw-planner .hw-plan-question-list>li{padding:8px 0;border-top:1px solid #dce5e0}
#teacherprogress .hw-planner .hw-plan-question-list p{margin:5px 0;font-size:13px;overflow-wrap:anywhere}
#teacherprogress .hw-planner .hw-plan-questions{border-top:1px solid #dce5e0;padding-top:5px}
#teacherprogress .hw-planner .hw-step .sub{font-size:12px;font-weight:400;line-height:1.4}
#teacherprogress .hw-planner .hw-assignment-host form{display:grid;grid-template-columns:minmax(0,2fr) minmax(140px,1fr);gap:8px;align-items:end;margin-top:6px}
#teacherprogress .hw-planner .hw-assignment-host form>div:empty{display:none}
#teacherprogress .hw-planner .hw-assignment-host form>label{display:grid;gap:4px;font-size:13px;font-weight:650;min-width:0}
#teacherprogress .hw-planner .hw-assignment-host form>label:has(input[type=checkbox]){grid-column:1/-1;display:flex;gap:7px;align-items:flex-start;font-weight:400}
#teacherprogress .hw-planner .hw-assignment-host form>button{grid-column:1/-1;justify-self:start;min-height:44px;background:#215846;color:white;font-weight:700}
#teacherprogress .hw-planner button:disabled{opacity:.55;cursor:not-allowed}
#teacherprogress .hw-planner :is(button,input,select,summary):focus-visible{outline:2px solid #176b65;outline-offset:2px}
#teacherprogress .hw-planner .hw-preview-button{justify-self:start;font-size:13px;min-height:38px;background:#fff;color:#215846}
#teacherprogress .hw-planner .hw-preview-dialog{position:fixed;inset:0;margin:auto;width:min(900px,calc(100vw - 32px));max-width:none;max-height:min(85dvh,850px);border:1px solid #d3e1da;border-radius:14px;background:#fff;color:#20332b;padding:0;overflow:hidden;box-shadow:0 16px 60px #162b2333}
#teacherprogress .hw-planner .hw-preview-dialog[open]{display:flex;flex-direction:column}
#teacherprogress .hw-planner .hw-preview-dialog::backdrop{background:rgba(20,38,30,.38)}
#teacherprogress .hw-planner .hw-dialog-head{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #dce5e0;background:#f6f9f7;flex:none}
#teacherprogress .hw-planner .hw-dialog-head h3{font-size:16px;margin:0}
#teacherprogress .hw-planner .hw-dialog-head button{min-height:40px;flex:none}
#teacherprogress .hw-planner .hw-dialog-body{padding:12px 16px;overflow:auto;min-height:0;overscroll-behavior:contain}
@media(max-width:600px){#teacherprogress .hw-planner .hw-preview-dialog{width:calc(100vw - 16px);max-height:92dvh}#teacherprogress .hw-planner .hw-preview-button{min-height:44px}}
@media(max-width:700px){#teacherprogress .hw-planner .hw-plan-grid,#teacherprogress .hw-planner .hw-assignment-host form{grid-template-columns:minmax(0,1fr)}#teacherprogress .hw-planner .hw-step{padding:9px}#teacherprogress .hw-planner .hw-primary{min-height:44px}}
 `;
 const header=n('div',undefined,'hw-planner-head');header.append(n('h3','Set homework'),n('span',reports.length+' students · '+(course==='J277'?'25 min weekly online · coding booklet additional':'5 hours weekly'),'sub'));host.replaceChildren(style,header);
 const state=n('p','Loading questions…','sub');state.setAttribute('role','status');host.append(state);
 let pool;try{pool=await loadPool(course)}catch(error){if(host.isConnected)state.textContent=error.message;return}
 if(!host.isConnected)return;
 state.textContent='';state.hidden=true;
 const topics=(course==='J277'?specificationSections:h446RevisionConfig.sections).filter(s=>pool.some(p=>p.refs.includes(s.id)));
 const valid=new Set(topics.map(t=>t.id)),storageKey='rhs-teacher-homework-taught-v1:'+course+':Y'+year;
 const saved=new Set(storedTopics(storageKey,valid));
 const planningArea=n('section',undefined,'hw-planning-area'),form=n('form',undefined,'hw-step'),label=n('label','Core · Recently taught topic','hw-field'),select=n('select');select.required=true;
 form.append(n('h4','1. Choose taught content'),n('p','Choose one Core topic and previously taught topics for shared Retrieval Practice.','sub'));
 const first=n('option','Choose a topic');first.value='';select.append(first);
 for(const t of topics){const o=n('option',t.id+' · '+t.title);o.value=t.id;select.append(o)}
 label.append(select);form.append(label);
 const confirmed=n('details',undefined,'hw-taught'),topicSummary=n('summary');confirmed.append(topicSummary);
 const checklist=n('div',undefined,'hw-checklist');
 for(const paper of ['1','2']){
  const list=n('section',undefined,'hw-taught-group');list.append(n('strong',(course==='J277'?'Paper ':'Component ')+paper+' · '+(paper==='1'?'Computer systems':'Algorithms and programming')));
  for(const t of topics.filter(t=>t.id.startsWith(paper+'.'))){const l=n('label'),c=n('input');c.type='checkbox';c.value=t.id;c.name='taught';c.checked=saved.has(t.id);l.append(c,document.createTextNode(' '+t.id+' · '+t.title));list.append(l)}
  checklist.append(list);
 }
 const taught=()=>[...form.querySelectorAll('input[name=taught]:checked')].map(x=>x.value);
 const updateTopicSummary=()=>{topicSummary.textContent='Retrieval Practice · Previously taught topics ('+taught().length+' selected)'};
 confirmed.append(n('p','Tick topics the class has already studied. We choose the same retrieval questions for everyone without repeating Core questions. Your choices are remembered for this year group when you generate a plan.','sub'),checklist);form.append(confirmed);updateTopicSummary();if(!saved.size)confirmed.open=true;
 const budgetRow=n('div',undefined,'hw-budget');let core,responsive;
 if(course==='H446'){
  form.append(n('p','Choose online Revision time within the 300-minute weekly expectation. Other independent work and Year 12 NEA use the remainder.','sub'));
  for(const [name,store] of [['Core minutes','core'],['Retrieval minutes','responsive']]){const l=n('label',name,'hw-field'),x=n('input');x.type='number';x.min='1';x.max='299';x.required=true;l.append(x);budgetRow.append(l);if(store==='core')core=x;else responsive=x}
 }else budgetRow.append(n('span','Question selection weights unchanged: Core 25 · Retrieval 15'));
 form.append(budgetRow);
 const submit=n('button','Generate homework plan','hw-primary');submit.type='submit';const formHint=n('p','','sub');formHint.setAttribute('role','status');form.append(submit,formHint);
 const review=n('section',undefined,'hw-step'),delivery=n('section',undefined,'hw-step');planningArea.append(form,delivery,review);host.append(planningArea);
 form.addEventListener('change',()=>{updateTopicSummary();const hadPlan=review.childElementCount>0;review.replaceChildren();delivery.replaceChildren();if(hadPlan)formHint.textContent='Choices updated. Generate the homework plan again.'});
 form.addEventListener('submit',e=>{
  e.preventDefault();formHint.textContent='';review.replaceChildren();delivery.replaceChildren();confirmed.open=false;
  try{
   const coreMinutes=course==='J277'?25:Number(core.value),responsiveMinutes=course==='J277'?15:Number(responsive.value);
   const coreTopic=select.value;
   const confirmedTopics=[...new Set([...taught(),coreTopic])];
   const result=planPreview({pool,course,coreTopic,taughtTopics:confirmedTopics,coreMinutes,responsiveMinutes,reports,sharedRetrieval:true});
   for(const c of form.querySelectorAll('input[name=taught]'))c.checked=confirmedTopics.includes(c.value);
   updateTopicSummary();try{localStorage.setItem(storageKey,JSON.stringify(confirmedTopics))}catch{}
   const topic=topics.find(t=>t.id===coreTopic);
   review.append(n('h4','Homework plan'),n('p',topic.id+' · '+topic.title+' · Review questions in a separate window.','sub'));
   const grid=n('div',undefined,'hw-plan-grid'),coreCard=n('section',undefined,'hw-plan-card'),responsiveCard=n('section',undefined,'hw-plan-card');
   function previewDialog(title,buttonLabel){
    const dialog=n('dialog',undefined,'hw-preview-dialog'),head=n('div',undefined,'hw-dialog-head'),body=n('div',undefined,'hw-dialog-body'),close=n('button','Close');
    dialog.setAttribute('aria-label',title);close.type='button';close.onclick=()=>dialog.close();head.append(n('h3',title),close);dialog.append(head,body);
    const trigger=n('button',buttonLabel,'hw-preview-button');trigger.type='button';
    trigger.onclick=()=>{if(!dialog.open)dialog.showModal()};
    dialog.addEventListener('close',()=>{if(trigger.isConnected)trigger.focus({preventScroll:true})});
    return {dialog,body,trigger};
   }
   const corePreview=previewDialog('Core homework · Review questions','Preview questions');
   const coreView=n('div',undefined,'hw-part-content'),coreQuestions=n('div',undefined,'hw-part-content');corePreview.body.append(coreQuestions);
   coreCard.append(n('h4','Core'),n('p','Same questions for everyone','sub'),coreView,corePreview.trigger);
   corePreview.trigger.addEventListener('click',()=>{const details=coreQuestions.querySelector('details[data-homework-part]');if(details)details.open=true});
   const responsiveSummary=n('div',undefined,'hw-part-content'),responsivePreview=previewDialog('Retrieval Practice · Review questions','Preview by student');
   const list=n('div',undefined,'hw-student-list');responsivePreview.body.append(list);
   responsiveCard.append(n('h4','Retrieval Practice'),n('p','Same questions for everyone · edit once for the class','sub'),responsiveSummary,responsivePreview.trigger);
   const studentViews=[],studentLabels=[];
   if(result.students.length){const item=n('details'),label=n('summary'),section=n('div',undefined,'hw-part-content');studentViews.push(section);studentLabels.push(label);item.append(label,section);list.append(item)}
   grid.append(coreCard,responsiveCard);review.append(grid);
   const examPreview=previewDialog('Student exam screen · Preview only','Preview student exam screen');
   const studentView=examPreview.body,open=examPreview.trigger;
   let assigned=false,pending=false;
   const isAssigned=()=>assigned||pending;
   const render=()=>{
    renderPart(coreView,result,null,onEdit,isAssigned,false);
    renderPart(coreQuestions,result,null,onEdit,isAssigned);
    studentViews.forEach((view,i)=>{renderPart(view,result,i,onEdit,isAssigned);const st=result.students[i];studentLabels[i].textContent='All '+result.students.length+' students · '+plural(selectedQuestions(st.responsive).length,'question')});
    const ready=result.students.filter(st=>selectedQuestions(st.responsive).length>0).length;
    const short=result.students.filter(st=>st.responsive.shortfall>0).length;
    const minutes=result.students.map(st=>st.responsive.minutes);
    responsiveSummary.replaceChildren(n('strong',ready+' / '+result.students.length+' students with questions'));
    if(minutes.length)responsiveSummary.append(n('p','Estimated '+Math.min(...minutes)+(Math.min(...minutes)===Math.max(...minutes)?'':'–'+Math.max(...minutes))+' min per student','sub'));
    if(short&&ready>0)responsiveSummary.append(n('p',short+' student'+(short===1?'':'s')+' below target time','hw-plan-shortfall'));
    if(ready<result.students.length){
     const help=n('div',undefined,'hw-responsive-help');
     help.append(n('strong','More taught topics needed'),n('p','Retrieval questions are chosen automatically from the taught topics. Add more topics, then generate the plan again.','sub'));
     const choose=n('button','Choose previously taught topics');choose.type='button';choose.disabled=isAssigned();choose.onclick=()=>{if(isAssigned())return;confirmed.open=true;confirmed.scrollIntoView({block:'center',behavior:'smooth'});topicSummary.focus({preventScroll:true})};help.append(choose);responsiveSummary.append(help);
    }else if(result.students.length){
     responsiveSummary.append(n('p','Questions ready for every student.','hw-ready-note'));
    }
    responsivePreview.trigger.textContent='Preview retrieval questions';
    corePreview.trigger.disabled=!result.core.items.length;
    open.disabled=!selectedQuestions(result.core).some(x=>x.kind==='self_marks');
   };
   function onEdit(){
    studentView.replaceChildren();render();
    assignHost.dispatchEvent(new Event('homework-plan-changed'));
   }
   open.addEventListener('click',()=>{const sample=selectedQuestions(result.core).filter(x=>x.kind==='self_marks');if(sample.length)mountStudentPreview(studentView,{course,items:sample})});
   review.append(open,corePreview.dialog,responsivePreview.dialog,examPreview.dialog);render();
   delivery.append(n('h4','2. Name, release date and deadline'));
   const assignHost=n('section',undefined,'hw-assignment-host');delivery.append(assignHost);
   void mountAssignHomework(assignHost,{result,year,coreTopic,taughtTopics:confirmedTopics,plannerForm:planningArea,defaultTitle:(topic.title+' · Year '+year).slice(0,90),onPendingChange:value=>{pending=value},onAssigned:()=>{assigned=true;render()}});
  }catch(error){review.append(n('p',error.message))}
 });
}
