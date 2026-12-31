import {mountAssignHomework} from './homework-assignment-delivery.mjs?v=1';
import {mountStudentPreview} from './teacher-homework-student-preview.mjs?v=20261230-responsive2';
import {buildPool,planPreview} from './teacher-homework-preview-model.mjs?v=1';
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
function renderItems(target,part,title){
 target.append(n('h4',title+' · '+part.minutes+' estimated minutes ('+part.items.length+' questions)'));
 if(part.shortfall)target.append(n('p','Unfilled allocation: '+part.shortfall+' minutes. Choose more taught topics or review the allocation; no unrelated tasks added.','sub'));
 const list=n('ol');
 for(const item of part.items){const li=n('li'),d=n('details');d.append(n('summary',item.refs.join(', ')+' · '+(item.kind==='auto'?'Quick Recall':'Exam practice, '+item.marks+' marks')+' · '+item.minutes+' min'),n('p',item.text,'hw-question'),n('p','Existing ID: '+item.id+(item.review?' · Source review: '+item.review:'')+(item.reason?' · '+item.reason:''),'sub'));li.append(d);list.append(li)}
 if(part.items.length)target.append(list);else target.append(n('p','No suitable questions in the selected taught content.','sub'));
}
export async function mountHomeworkPreview(host,{course,year,reports}){
 host.replaceChildren(n('h3','Core + Responsive homework'),n('p','Review an existing-question homework plan before assigning it to approved pilot students.','sub'));
 const state=n('p','Loading the existing question bank…','sub');state.setAttribute('role','status');host.append(state);
 let pool;try{pool=await load(course)}catch(error){if(host.isConnected)state.textContent=error.message;return}
 if(!host.isConnected)return;
 state.textContent='Teacher review: this first preview covers online Revision questions with plain-text prompts; printed CodeLab, specialist figures and NEA are not included.';
 const topics=(course==='J277'?specificationSections:h446RevisionConfig.sections).filter(s=>pool.some(p=>p.refs.includes(s.id)));
 const form=n('form'),label=n('label','Recently taught Core topic '),select=n('select');select.required=true;
 const first=n('option','Choose a taught specification point');first.value='';select.append(first);
 for(const t of topics){const o=n('option',t.id+' · '+t.title);o.value=t.id;select.append(o)}
 label.append(select);form.append(label);
 const confirmed=n('details');confirmed.append(n('summary','Include other previously taught topics (optional)'));
 const checklist=n('div');for(const t of topics){const l=n('label'),c=n('input');c.type='checkbox';c.value=t.id;c.name='taught';l.append(c,document.createTextNode(' '+t.id+' · '+t.title));checklist.append(l,n('div'))}confirmed.append(n('p','Only select topics already taught. These can support spaced and personalised practice.','sub'),checklist);form.append(confirmed);
 let core,responsive;
 if(course==='H446'){
  form.append(n('p','Weekly expectation: 300 minutes. Enter the portion allocated to this online Revision preview; other independent learning and Year 12 NEA may use the remainder.'));
  for(const [name,store] of [['Core minutes','core'],['Responsive minutes','responsive']]){const l=n('label',name+' '),x=n('input');x.type='number';x.min='1';x.max='299';x.required=true;l.append(x);form.append(l,n('div'));if(store==='core')core=x;else responsive=x}
 }else form.append(n('p','Core: 25 minutes · Responsive: 15 minutes. Estimates are provisional, not measured study time.'));
 const submit=n('button','Preview homework');submit.type='submit';form.append(submit);
 const output=n('section');output.setAttribute('aria-live','polite');host.append(form,output);
 form.addEventListener('change',()=>output.replaceChildren());
 form.addEventListener('submit',e=>{
  e.preventDefault();output.replaceChildren();
  try{
   const coreMinutes=course==='J277'?25:Number(core.value),responsiveMinutes=course==='J277'?15:Number(responsive.value);
   const result=planPreview({pool,course,coreTopic:select.value,taughtTopics:[...form.querySelectorAll('input[name=taught]:checked')].map(x=>x.value),coreMinutes,responsiveMinutes,reports});
   output.append(n('h3','Draft · Year '+year),n('p','Estimated time only: 1 minute per recall and 1.5 minutes per exam mark (rounded up, minimum 2). Teacher review required.','sub'));
   renderItems(output,result.core,'Shared Core');
   const sample=result.core.items.filter(x=>x.kind==='self_marks');
   const studentView=n('section');const open=n('button','Try student exam screen');open.type='button';open.disabled=!sample.length;
   open.addEventListener('click',()=>{mountStudentPreview(studentView,{course,items:sample});studentView.scrollIntoView({block:'start'})});
   output.append(open,studentView);if(!sample.length)output.append(n('p','This draft has no exam question to preview.','sub'));
   output.append(n('h3','Individual Responsive recommendations'));
   if(!result.students.length)output.append(n('p','No approved pilot accounts in this year group. Core preview only.'));
   for(const student of result.students){const section=n('section',undefined,'tp-rag tp-rag-grey');renderItems(section,student.responsive,student.username);output.append(section)}
   const delivery=n('section');output.append(delivery);
   void mountAssignHomework(delivery,{result,year,coreTopic:select.value,taughtTopics:[...form.querySelectorAll('input[name=taught]:checked')].map(x=>x.value),plannerForm:form});
  }catch(error){output.append(n('p',error.message))}
 });
}
