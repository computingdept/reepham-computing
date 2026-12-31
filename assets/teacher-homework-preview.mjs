import {mountAssignHomework} from './homework-assignment-delivery.mjs?v=3';
import {mountStudentPreview} from './teacher-homework-student-preview.mjs?v=20261230-responsive2';
import {buildPool,planPreview,replacementOptions,replacePlanQuestion,selectedQuestions,setQuestionIncluded} from './teacher-homework-preview-model.mjs?v=3';
import {revisionProgressCatalogue} from '../cloudflare/my-work-worker/src/revision-progress-catalogue.mjs';
import {specificationSections} from '../tools/revision/j277-specification-sections.mjs';
import {h446RevisionConfig,createRevisionPracticeIndex as h446Index} from '../tools/revision/h446-practice-read-model.mjs';
import {createRevisionPracticeIndex as j277Index} from '../tools/revision/j277-practice-read-model.mjs';
const banks=new Map();
const get=async path=>{const r=await fetch('/'+path);if(!r.ok)throw Error('Question bank unavailable: '+path);return r.text()};
async function load(course){
 if(banks.has(course))return banks.get(course);
 const pending=(async()=>{
  const [retrievalCsv,additionalRetrievalCsv,examCsv]=await Promise.all([get('data/database/do_now.csv'),get('data/database/revision_retrieval.csv'),get('data/exam-questions/'+course.toLowerCase()+'-rhs-practice-drafts.csv')]);
  let index;if(course==='J277'){const [coverageCsv,selection]=await Promise.all([get('data/database/j277_specification_coverage.csv'),get('tools/revision/j277-exam-selection.json')]);index=j277Index({retrievalCsv,additionalRetrievalCsv,examCsv,coverageCsv,examSelection:JSON.parse(selection)})}else index=h446Index({retrievalCsv,additionalRetrievalCsv,examCsv});
  return buildPool(index,revisionProgressCatalogue,course);
 })();banks.set(course,pending);try{return await pending}catch(e){banks.delete(course);throw e}
}
const n=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};

const plural=(count,word)=>count+' '+word+(count===1?'':'s');
function showQuestion(target,item){
 target.append(n('p',item.text,'hw-question'));
 if(item.answer){const answer=n('details');answer.append(n('summary','Show answer'),n('p',item.answer));target.append(answer);}
}
function renderPart(target,result,studentIndex,onEdit,isAssigned){
 const student=studentIndex===null?null:result.students[studentIndex];
 const part=student?student.responsive:result.core;
 const budget=student?result.responsiveMinutes:result.coreMinutes;
 const selected=selectedQuestions(part),selectedIds=new Set(selected.map(x=>x.id));
 const wasOpen=target.querySelector('details[data-homework-part]')?.open||false;
 target.replaceChildren(n('h4',student?student.username:'Core homework · Same for everyone'),
  n('p',plural(selected.length,'question')+' selected · '+part.minutes+' of '+budget+' estimated minutes'));
 const recall=selected.filter(x=>x.kind==='auto').length;
 if(selected.length)target.append(n('p',plural(recall,'Quick Recall question')+' · '+plural(selected.length-recall,'Exam Practice question'),'sub'));
 if(student){
  if(student.repeated)target.append(n('p',plural(student.repeated,'question')+' repeatedly missed in previous marked work.'));
  const reasons=new Map();for(const x of selected)if(x.reason)reasons.set(x.reason,(reasons.get(x.reason)||0)+1);
  if(reasons.size){const explanation=n('ul');for(const [reason,count] of reasons)explanation.append(n('li',count+' · '+reason));target.append(explanation)}
  else if(!student.repeated)target.append(n('p','No question recommendations within the current selection.','sub'));
 }
 if(part.shortfall)target.append(n('p',part.shortfall+' minutes below the planned allocation. '+(part.excludedIds?.length?'Re-tick questions or keep the shorter plan.':student?'Choose more previously taught topics. Core questions are not repeated.':'Review the available Core questions.'),'sub'));
 if(!part.items.length)return;
 const review=n('details');review.dataset.homeworkPart=student?'responsive':'core';review.open=wasOpen;
 review.append(n('summary','Review questions ('+selected.length+' of '+part.items.length+' selected)'));
 const list=n('ol');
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
 host.replaceChildren(n('h3','Set homework · Year '+year),n('p','Weekly expectation: '+(course==='J277'?'40 minutes':'5 hours of independent learning')));
 const state=n('p','Loading questions…','sub');state.setAttribute('role','status');host.append(state);
 let pool;try{pool=await loadPool(course)}catch(error){if(host.isConnected)state.textContent=error.message;return}
 if(!host.isConnected)return;
 state.textContent='Pilot only · Online Revision questions. Printed CodeLab, specialist figures and NEA are separate.';
 const topics=(course==='J277'?specificationSections:h446RevisionConfig.sections).filter(s=>pool.some(p=>p.refs.includes(s.id)));
 const valid=new Set(topics.map(t=>t.id)),storageKey='rhs-teacher-homework-taught-v1:'+course+':Y'+year;
 const saved=new Set(storedTopics(storageKey,valid));
 const planningArea=n('section'),form=n('form'),label=n('label','Recently taught Core topic '),select=n('select');select.required=true;
 form.append(n('h4','1. Choose what the class has been taught'));
 const first=n('option','Choose a topic');first.value='';select.append(first);
 for(const t of topics){const o=n('option',t.id+' · '+t.title);o.value=t.id;select.append(o)}
 label.append(select);form.append(label);
 const confirmed=n('details'),topicSummary=n('summary');confirmed.append(topicSummary);
 const checklist=n('div');
 for(const t of topics){const l=n('label'),c=n('input');c.type='checkbox';c.value=t.id;c.name='taught';c.checked=saved.has(t.id);l.append(c,document.createTextNode(' '+t.id+' · '+t.title));checklist.append(l,n('div'))}
 const taught=()=>[...form.querySelectorAll('input[name=taught]:checked')].map(x=>x.value);
 const updateTopicSummary=()=>{topicSummary.textContent='Previously taught topics ('+taught().length+' confirmed)'};
 confirmed.append(n('p','Select only topics already taught. These choices are remembered for this year group on this browser when you preview homework.','sub'),checklist);form.append(confirmed);updateTopicSummary();
 let core,responsive;
 if(course==='H446'){
  form.append(n('p','Choose how much of the 300-minute weekly expectation to use for online Revision. Other independent learning and Year 12 NEA can use the remainder.','sub'));
  for(const [name,store] of [['Core minutes','core'],['Responsive minutes','responsive']]){const l=n('label',name+' '),x=n('input');x.type='number';x.min='1';x.max='299';x.required=true;l.append(x);form.append(l,n('div'));if(store==='core')core=x;else responsive=x}
 }else form.append(n('p','Core: 25 minutes · Responsive: 15 minutes'));
 const submit=n('button','Preview homework');submit.type='submit';form.append(submit);
 const review=n('section'),delivery=n('section');planningArea.append(form,review);host.append(planningArea,delivery);
 form.addEventListener('change',()=>{updateTopicSummary();review.replaceChildren();delivery.replaceChildren()});
 form.addEventListener('submit',e=>{
  e.preventDefault();review.replaceChildren();delivery.replaceChildren();
  try{
   const coreMinutes=course==='J277'?25:Number(core.value),responsiveMinutes=course==='J277'?15:Number(responsive.value);
   const coreTopic=select.value;
   const confirmedTopics=[...new Set([...taught(),coreTopic])];
   const result=planPreview({pool,course,coreTopic,taughtTopics:confirmedTopics,coreMinutes,responsiveMinutes,reports});
   for(const c of form.querySelectorAll('input[name=taught]'))c.checked=confirmedTopics.includes(c.value);
   updateTopicSummary();try{localStorage.setItem(storageKey,JSON.stringify(confirmedTopics))}catch{}
   const topic=topics.find(t=>t.id===coreTopic);
   review.append(n('h4','2. Review your homework plan'),n('p',topic.id+' · '+topic.title),n('p','Estimated times are approximate. Untick any unwanted questions; only selected questions will be assigned.','sub'));
   const coreView=n('section',undefined,'tp-rag tp-rag-grey');review.append(coreView);
   const studentViews=[];
   review.append(n('h4','Responsive homework · Personalised for each student'));
   if(!result.students.length)review.append(n('p','No approved pilot accounts in this year group. Core preview only.'));
   for(const student of result.students){const section=n('section',undefined,'tp-rag tp-rag-grey');studentViews.push(section);review.append(section)}
   const studentView=n('section'),open=n('button','Preview student exam screen');open.type='button';
   let assigned=false,pending=false;
   const isAssigned=()=>assigned||pending;
   const render=()=>{
    renderPart(coreView,result,null,onEdit,isAssigned);
    studentViews.forEach((view,i)=>renderPart(view,result,i,onEdit,isAssigned));
    open.disabled=!selectedQuestions(result.core).some(x=>x.kind==='self_marks');
   };
   function onEdit(){
    studentView.replaceChildren();render();
    assignHost.dispatchEvent(new Event('homework-plan-changed'));
   }
   open.addEventListener('click',()=>{const sample=selectedQuestions(result.core).filter(x=>x.kind==='self_marks');if(sample.length){mountStudentPreview(studentView,{course,items:sample});studentView.scrollIntoView({block:'start'})}});
   review.append(open,studentView);render();
   delivery.append(n('h4','3. Set the deadline and assign'));
   const assignHost=n('section');delivery.append(assignHost);
   void mountAssignHomework(assignHost,{result,year,coreTopic,taughtTopics:confirmedTopics,plannerForm:planningArea,defaultTitle:(topic.title+' · Year '+year).slice(0,90),onPendingChange:value=>{pending=value},onAssigned:()=>{assigned=true;render()}});
  }catch(error){review.append(n('p',error.message))}
 });
}
