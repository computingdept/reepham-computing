/* Read-only J277 rollout classification. Does not approve, activate or migrate lessons. */
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
function classify(data,exam){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const unique=a=>[...new Set(a)].sort();
 const tally=(a,key)=>{const m={};for(const r of a){let k=key(r);m[k]=(m[k]||0)+1}return Object.fromEntries(Object.entries(m).sort((a,b)=>a[0].localeCompare(b[0])))};
 const lessons=data.lessons.filter(r=>r.course==="J277").sort((a,b)=>a.lesson_id.localeCompare(b.lesson_id));
 assert(lessons.length===164&&new Set(lessons.map(l=>l.lesson_id)).size===164,"Unexpected lesson count");
 const records=lessons.map(l=>{
  const id=l.lesson_id,rows=n=>data[n].filter(r=>r.course==="J277"&&r.lesson_id===id);
  const c=rows("catchup"),q=rows("do_now"),i=rows("i_do"),w=rows("we_do"),v=rows("visual_assets"),coverage=rows("visual_assets_coverage");
  const em=exam.lessons.filter(r=>r.lesson_id===id);
  assert(c.length===5&&q.length===4&&i.length&&w.length&&coverage.length===8&&em.length===1,"Unreconciled inventory "+id);
  const x=em[0],q4=q.find(r=>r.question_number==="4"),worked=q4.worked_answer_json?JSON.parse(q4.worked_answer_json):null;
  const blockTypes=worked?unique(worked.steps.flatMap(s=>s.blocks.map(b=>b.type))):[];
  const q4Signature=worked?(worked.stepperType||worked.presentation||"default")+":"+blockTypes.join("+"):"authored_fallback";
  const protectedRoute=c.some(r=>r.protected!=="no"),learnMode=Number(id)<=30?"authored":"generated",visualTypes=tally(v,r=>r.asset_type);
  const owners=unique([...i,...w].flatMap(r=>JSON.parse(r.authoring_source_paths)));
  const sourceFamily=owners.every(p=>/\/lesson-\d{3}\/index\.html$/.test(p))?"authored_html":owners.every(p=>/\/autumn1-\d{3}-\d{3}\.json$/.test(p))?"autumn1_shared_json":owners.every(p=>/\/autumn2-\d{3}\.json$/.test(p))?"autumn2_lesson_json":"mixed_review";
  const slots=[...(x.exam_questions||[]),...(x.additional_exam_practice||[])];
  const decisions=tally(slots,s=>s.visual_decision||s.visual?.decision||"unrecorded");
  const group=protectedRoute?"protected":id==="155"?"validated_pilot":learnMode==="authored"?"authored_learn":!worked?"generated_fallback_q4":worked.stepperType==="j277-erl-stepper"?"generated_erl_execution":worked.presentation==="stepper"?"generated_worked_stepper":"generated_specialist_widget";
  return {lesson_id:id,year_group:l.year_group,group,learn_mode:learnMode,protected:protectedRoute,source_family:sourceFamily,authoring_paths:owners,i_do:{stages:i.length,examples:unique(i.map(r=>r.example_order)).length,code_rows:i.filter(r=>JSON.parse(r.reference_code).length||JSON.parse(r.stage_code).length).length},we_do:{stages:w.length,examples:unique(w.map(r=>r.example_order)).length,code_rows:w.filter(r=>JSON.parse(r.reference_code).length||JSON.parse(r.stage_code).length).length},q4:{question_id:q4.question_id,format:q4.format,source_status:q4.source_status,renderer_signature:q4Signature},visuals:{occurrences:v.length,types:visualTypes,coverage_statuses:unique(coverage.map(r=>r.status))},assessment:{mapping_status:x.mapping_status,teacher_approved:x.teacher_approved===true,override_enabled:x.published_bank_override_enabled===true,candidate_ids:slots.map(s=>s.rhs_question_id),visual_decisions:decisions},rollout_status:protectedRoute?"protected_keep_existing":id==="155"?"validated_opt_in_pilot":"candidate_requires_owner_and_renderer_parity"};
 });
 const groups=tally(records,r=>r.group);
 const representatives={};for(const r of records)if(!representatives[r.group])representatives[r.group]=r.lesson_id;
 return {schema_version:1,course:"J277",scope:"inventory_classification_only",lesson_count:records.length,groups,source_families:tally(records,r=>r.source_family),q4_signatures:tally(records,r=>r.q4.renderer_signature),first_candidates_by_group:representatives,records};
}
const names=["lessons","catchup","i_do","we_do","do_now","visual_assets","visual_assets_coverage"];
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const data=Object.fromEntries(names.map(n=>[n,parseCurriculumCsv(read("data/database/"+n+".csv"),["course","lesson_id"])]));
const report=classify(data,JSON.parse(read("data/exam-questions/j277-youdo-lesson-map.json")));
const expected=JSON.parse(read("data/database/j277-rollout-classification-2026-12-19.json"));
if(JSON.stringify(report)!==JSON.stringify(expected))throw Error("Rollout inventory changed; review classification before updating");
console.log(JSON.stringify({lesson_count:report.lesson_count,groups:report.groups,source_families:report.source_families,renderer_signatures:Object.keys(report.q4_signatures).length},null,2));
