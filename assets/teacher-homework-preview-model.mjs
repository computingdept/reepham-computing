import {homeworkRecallRule} from '../tools/revision/homework-recall-rule.mjs';
// Read-only, deterministic homework candidate selection. Original questions remain in the banks.
// Minutes are provisional planning estimates, not observed completion time or requirements.
export function estimateMinutes(kind,marks){
 return kind==='auto'?1:Math.max(2,Math.ceil(1.5*marks));
}
const validRefs=refs=>Array.isArray(refs)&&refs.length>0&&refs.every(s=>typeof s==='string'&&/^[12]\.\d\.\d$/.test(s));
export function buildPool(index,registry,course){
 const seen=new Set(),pool=[];
 for(const unit of Object.values(index.byUnit))for(const item of [...unit.recall,...unit.exam]){
  if(seen.has(item.id))continue;seen.add(item.id);
  const meta=Object.hasOwn(registry,item.id)?registry[item.id]:null,r=item.record;
  if(!meta||meta[0]!==course||!['auto','self_marks'].includes(meta[1])||!validRefs(meta[3]))continue;
  if(item.flags.some(f=>['incomplete_question_or_answer','protected_legacy','revision_hold','declared_candidate_disagreement','unknown_specification_reference'].includes(f)))continue;
  const hasData=s=>!!s&&s.trim()!==''&&s.trim()!=='[]'&&s.trim()!=='{}'&&s.trim()!=='null';
  if(meta[1]==='auto'&&(item.kind!=='recall'||r.question_code||hasData(r.question_resources_json)||hasData(r.worked_answer_json)||!['true_false','mcq','constructed_response','authored_fallback'].includes(r.format)))continue;
  if(meta[1]==='self_marks'&&(item.kind!=='exam'||r.visual_status!=='not_required'||r.rhs_visual_question_svg||r.rhs_visual_answer_svg||Number(r.marks)!==meta[2]))continue;
  const rule=meta[1]==='auto'?homeworkRecallRule(r):null;
  if(meta[1]==='auto'&&!rule)continue;
  const text=meta[1]==='auto'?r.question:r.rhs_question_text;
  if(!text?.trim()||!Number.isInteger(meta[2])||meta[2]<1)continue;
  pool.push({id:item.id,course,kind:meta[1],marks:meta[2],refs:[...new Set(meta[3])],text,answer:meta[1]==='auto'?(r.answer||''):(r.model_student_answer||''),recall:rule?{format:rule.format,options:rule.options}:null,markScheme:meta[1]==='self_marks'?(r.rhs_verified_marking_rule||''):'',minutes:estimateMinutes(meta[1],meta[2]),review:item.review||r.validation_status||''});
 }
 return pool.sort((a,b)=>a.id.localeCompare(b.id));
}
function fill(candidates,minutes){
 const items=[];let used=0;const seen=new Set();
 for(const c of candidates){if(seen.has(c.id)||used+c.minutes>minutes)continue;seen.add(c.id);items.push(c);used+=c.minutes;if(used===minutes)break}
 return {items,minutes:used,shortfall:minutes-used};
}
function history(report){
 const histories=new Map(),topics=new Map();
 for(const r of report.records||[]){
  if(!['auto','self_marks'].includes(r.kind)||r.status!=='marked'||!Number.isInteger(r.mark)||!Number.isInteger(r.maxMark)||r.maxMark<=0||r.mark<0||r.mark>r.maxMark)continue;
  if(!histories.has(r.questionId))histories.set(r.questionId,[]);
  histories.get(r.questionId).push(r);
 }
 for(const rows of histories.values()){
  const latest=rows.at(-1),weak=latest.mark<latest.maxMark,repeat=rows.length>=2&&rows.slice(-2).every(r=>r.mark<r.maxMark);
  for(const spec of new Set(latest.specificationRefs||[])){const p=topics.get(spec)||{weak:0,recurring:0,secure:0};p.weak+=Number(weak);p.recurring+=Number(repeat);p.secure+=Number(!weak);topics.set(spec,p)}
 }
 return {histories,topics};
}
export function planPreview({pool,course,coreTopic,taughtTopics=[],coreMinutes,responsiveMinutes,reports,sharedRetrieval=false}){
 if(!['J277','H446'].includes(course)||!validRefs([coreTopic])||!Number.isInteger(coreMinutes)||!Number.isInteger(responsiveMinutes)||coreMinutes<1||responsiveMinutes<1||(course==='J277'?(coreMinutes!==25||responsiveMinutes!==15):coreMinutes+responsiveMinutes>300))throw Error('Choose valid taught content and time allocations.');
 const taught=new Set([coreTopic,...taughtTopics.filter(s=>validRefs([s]))]);
 const eligible=pool.filter(c=>c.course===course&&validRefs(c.refs)&&c.refs.every(s=>taught.has(s)));
 // Shared Core: a mixture of retrieval and examination practice, not a different core per student.
 const corePool=eligible.filter(c=>c.refs.includes(coreTopic));
 const exams=corePool.filter(c=>c.kind==='self_marks').sort((a,b)=>a.minutes-b.minutes||a.id.localeCompare(b.id));
 const recall=corePool.filter(c=>c.kind==='auto');
 const core=fill([...exams.slice(0,1),...recall.slice(0,Math.floor(coreMinutes/3)),...exams.slice(1),...recall.slice(Math.floor(coreMinutes/3))],coreMinutes);
 core.candidates=corePool;
 const shared=new Set(core.items.map(x=>x.id));
 let classRetrieval=null;
 const students=reports.filter(r=>r.course===course).map(report=>{
  if(sharedRetrieval){
   if(!classRetrieval){const candidates=eligible.filter(c=>!shared.has(c.id)).sort((a,b)=>Number(a.refs.includes(coreTopic))-Number(b.refs.includes(coreTopic))||a.id.localeCompare(b.id));classRetrieval=fill(candidates,responsiveMinutes);classRetrieval.candidates=candidates;}
   return {username:report.username,responsive:classRetrieval,repeated:0};
  }
  const {histories,topics}=history(report);
  const score=c=>{
   const rows=histories.get(c.id)||[],last=rows.at(-1);
   const weak=last&&last.mark<last.maxMark,recurring=rows.length>=2&&rows.slice(-2).every(r=>r.mark<r.maxMark);
   const t=c.refs.map(s=>topics.get(s)||{weak:0,recurring:0,secure:0});
   const topicWeak=Math.max(0,...t.map(x=>x.weak)),topicRepeat=Math.max(0,...t.map(x=>x.recurring));
   const secure=Math.max(0,...t.map(x=>x.secure));
   const value=(recurring?100:weak?75:0)+Math.min(40,topicRepeat*12+topicWeak*8)+(rows.length?0:12)+(topicWeak?c.kind==='auto'?5:0:secure&&c.kind==='self_marks'?8:0);
   const reason=recurring?'Retry a repeatedly missed question':weak?'Revisit a question with a recorded error':topicWeak?'Practise a specification point with recorded errors':!rows.length&&secure?'New practice on previously successful content':!rows.length?'Gather evidence on teacher-confirmed taught content':'Spaced revisit of an existing marked question';
   return {...c,value,reason};
  };
  const candidates=eligible.map(score).sort((a,b)=>b.value-a.value||a.id.localeCompare(b.id));
  const responsive=fill(candidates.filter(c=>!shared.has(c.id)),responsiveMinutes);
  responsive.candidates=candidates;
  const repeated=[...histories.values()].filter(rows=>rows.length>=2&&rows.slice(-2).every(r=>r.mark<r.maxMark)).length;
  return {username:report.username,responsive,repeated};
 });
 return {course,core,students,coreMinutes,responsiveMinutes,sharedRetrieval};
}

// A replacement preserves the kind and estimated duration, and cannot overlap Core
// with any recipient's Responsive plan or repeat within the selected part.
export function replacementOptions(result,studentIndex,itemIndex){
 const part=studentIndex===null?result.core:result.students[studentIndex]?.responsive;
 const item=part?.items[itemIndex];if(!item||(part.excludedIds||[]).includes(item.id))return [];
 const used=new Set(part.items.map(x=>x.id));
 if(studentIndex===null){for(const student of result.students)for(const x of student.responsive.items)used.add(x.id);}
 else for(const x of result.core.items)used.add(x.id);
 return (part.candidates||[]).filter(x=>!used.has(x.id)&&x.kind===item.kind&&x.minutes===item.minutes);
}
export function replacePlanQuestion(result,studentIndex,itemIndex,id){
 const candidate=replacementOptions(result,studentIndex,itemIndex).find(x=>x.id===id);
 if(!candidate)return false;
 const part=studentIndex===null?result.core:result.students[studentIndex].responsive;
 part.items[itemIndex]=candidate;
 return true;
}

// Keep excluded questions in the draft so teachers can restore them without
// regenerating the plan. The actual assignment uses selectedQuestions only.
export function selectedQuestions(part){
 return part.items.filter(q=>!(part.excludedIds||[]).includes(q.id));
}
export function setQuestionIncluded(result,studentIndex,itemIndex,included){
 const part=studentIndex===null?result.core:result.students[studentIndex]?.responsive;
 const item=part?.items[itemIndex];if(!item)return false;
 const ids=new Set(part.excludedIds||[]);
 if(included)ids.delete(item.id);else ids.add(item.id);
 part.excludedIds=[...ids];
 part.minutes=selectedQuestions(part).reduce((total,q)=>total+q.minutes,0);
 const budget=studentIndex===null?result.coreMinutes:result.responsiveMinutes;
 part.shortfall=budget-part.minutes;
 return true;
}
