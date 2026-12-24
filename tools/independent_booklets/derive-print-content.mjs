/* Derived, read-only Print content table. This module is shared by the
 * materialized review register and the runtime PDF source adapter.
 * It classifies source records, never rewrites curriculum or approves a mapping.
 */
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
export const printSources=Object.freeze({
 lessons:"data/database/lessons.csv",
 objectives:"data/database/objectives.csv",
 vocabulary:"data/database/vocabulary.csv",
 knowledge:"data/database/new_learning.csv",
 recall:"data/database/do_now.csv",
 i_do:"data/database/i_do.csv",
 we_do:"data/database/we_do.csv",
 you_do:"data/database/you_do.csv",
 artwork:"data/database/visual_assets.csv",
 placement:"data/exam-questions/j277-youdo-lesson-map.json",
 bank:"data/exam-questions/j277-rhs-practice-drafts.csv",
 points:"data/exam-questions/exam-feedback-pilot.json",
 bands:"data/exam-questions/banded-response-preview.json",
 visualMarks:"data/exam-questions/visual-marking-config.json",
 code:"lessons/j277/code-first-master-20261021.json"
});
export const policyVersion="j277-print-representation-v1";
export const fields=["course","lesson_id","source_table","source_record_id","phase","display_order","content_type","print_representation","essential","answer_space","selection_scope","source_reference","source_fingerprint","review_status","policy_version"];
const phases=["Lesson","Do Now","Objectives","New Learning","I Do","We Do","You Do","Vocabulary","Lesson Summary","Review & Improve"];
const require=(ok,msg)=>{if(!ok)throw Error(msg)};
const has=v=>typeof v==="string"&&v.trim()!=="";
const json=(v,fallback=[])=>has(v)?JSON.parse(v):fallback;
const canonical=v=>v===null||typeof v!=="object"?JSON.stringify(v):Array.isArray(v)?"["+v.map(canonical).join(",")+"]":"{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",")+"}";
// Stable change-detection fingerprint for the indexed source record. Not a
// cryptographic signature or a complete dependency/teacher-approval fingerprint.
export function recordFingerprint(value){
 let h=14695981039346656037n;
 for(const c of canonical(value)){h=BigInt.asUintN(64,(h^BigInt(c.codePointAt(0)))*1099511628211n);}
 return h.toString(16).padStart(16,"0");
}
const order=(arr,...keys)=>arr.slice().sort((a,b)=>{for(const key of keys){const d=Number(a[key])-Number(b[key]);if(d)return d;}return 0;});
const visualRules={
 static_svg:["diagram","original_svg"],
 staged_svg:["animation_stage","representative_svg_and_authored_steps"],
 animated_svg:["animation","print_static_sequence_review"],
 external_svg:["diagram","original_linked_svg"],
 interactive_stepper:["interactive_stepper","authored_steps_and_final_state"],
 trace_table:["table","native_trace_table"],
 terminal_simulation:["terminal","code_and_recorded_output"]
};
const retrievalRules={
 true_false:["true_false","question_and_choices",0],
 mcq:["multiple_choice","question_and_options",1],
 constructed_response:["question","question_and_writing_lines",3],
 authored_fallback:["question","question_and_writing_lines",3],
 worked_answer:["worked_question","typed_worked_blocks",3]
};
const visualPhase={"do-now":"Do Now","new-learning":"New Learning","i-do":"I Do","we-do":"We Do","you-do":"You Do"};
export const examAnswerLines=marks=>marks===8?15:Math.max(3,marks+2);
export function derivePrintContent(s,lessonId=null){
 const tables=Object.fromEntries(["lessons","objectives","vocabulary","knowledge","recall","i_do","we_do","you_do","artwork"].map(k=>[k,parseCurriculumCsv(s[k],["course","lesson_id"]).filter(r=>r.course==="J277")]));
 const lessons=tables.lessons,ids=new Set(lessons.map(l=>l.lesson_id));
 require(lessons.length===164&&ids.size===164,"Unexpected J277 lesson inventory");
 const placement=JSON.parse(s.placement).lessons,code=JSON.parse(s.code).lessons;
 const bank=new Map(parseCurriculumCsv(s.bank,["rhs_question_id"]).map(r=>[r.rhs_question_id,r]));
 const points=JSON.parse(s.points),bands=JSON.parse(s.bands),visualMarks=JSON.parse(s.visualMarks);
 const rows=[],seen=new Set();
 const select=(k,id)=>tables[k].filter(r=>r.lesson_id===id);
 const add=(id,table,key,phase,type,representation,record,{essential=true,answerSpace=0,scope="current_source",review="representation_review_pending",dependencies=null,reference=null}={})=>{
  const unique=id+"|"+table+"|"+key;
  require(ids.has(id)&&!seen.has(unique)&&phases.includes(phase),"Duplicate or invalid Print source: "+unique);
  seen.add(unique);
  rows.push({course:"J277",lesson_id:id,source_table:table,source_record_id:key,phase,display_order:0,content_type:type,print_representation:representation,essential:essential?"true":"false",answer_space:answerSpace,selection_scope:scope,source_reference:reference||printSources[table],source_fingerprint:recordFingerprint(dependencies?{record,dependencies}:record),review_status:review,policy_version:policyVersion,record});
 };
 for(const lesson of lessons){
  const id=lesson.lesson_id;if(lessonId!==null&&id!==lessonId)continue;
  add(id,"lessons",id,"Lesson","lesson_metadata","booklet_heading",lesson);
  for(const r of order(select("recall",id),"question_number")){
   const rule=retrievalRules[r.format]||["unsupported","hold_for_representation_review",0];
   const model=json(r.worked_answer_json,null);
   add(id,"recall",r.question_id,"Do Now",rule[0],rule[1],r,{answerSpace:rule[2],review:rule[0]==="unsupported"?"mapping_review_required":"representation_review_pending"});
   // Separate answer-side representation links to the same authoritative question.
   add(id,"recall",r.question_id+"-answer","Review & Improve",model?"worked_answer":"answer",model?"typed_worked_blocks":"canonical_answer_and_explanation",r,{scope:"answer",dependencies:model});
  }
  for(const r of order(select("objectives",id),"objective_order"))add(id,"objectives",id+"-objective-"+r.objective_order,"Objectives","objective","verbatim_text",r);
  for(const r of order(select("knowledge",id),"stage_order"))add(id,"knowledge",id+"-learning-"+r.stage_order,"New Learning","teaching_content","verbatim_text_and_linked_visuals",r);
  for(const [k,phase] of [["i_do","I Do"],["we_do","We Do"]]){
   for(const r of order(select(k,id),"example_order","stage_order")){
    const coding=json(r.stage_code).length>0||json(r.reference_code).length>0;
    const skill=r.example_kind==="skills_builder",protectedSource=r.example_kind==="protected";
    // The entire source record is retained even when its interactive control
    // needs a printable alternative; a Skills Lab is not deleted by classification.
    add(id,k,id+"-"+k+"-"+r.example_order+"-"+r.stage_order,phase,protectedSource?"protected":skill?"skills_builder":coding?"code_stage":"example_stage",protectedSource?"preserve_existing":skill?"skills_lab_print_review":coding?"code_and_explanation":"prompt_and_ordered_explanation",r,{review:protectedSource||skill?"mapping_review_required":"representation_review_pending",scope:skill?"interactive_extension":"current_source",answerSpace:k==="we_do"&&!skill&&r.stage_order==="1"?4:0});
   }
  }
  for(const r of select("artwork",id)){
   const rule=visualRules[r.asset_type]||["unsupported","hold_for_representation_review"];
   add(id,"artwork",r.asset_id,visualPhase[r.phase]||"Review & Improve",rule[0],rule[1],r,{review:rule[0]==="unsupported"?"mapping_review_required":"representation_review_pending"});
  }
  if(code[id]){
   const r=code[id];
   add(id,"code",id,"You Do",r.paired_tasks?.length?"paired_code_task":"code_task","code_first_task_starter_and_model",r,{answerSpace:4,review:"representation_review_pending"});
  }
  // Existing classroom captures and proposed bank questions are deliberately
  // different scopes. Never treat a candidate map as approved student delivery.
  for(const r of order(select("you_do",id),"question_stage")){
   add(id,"you_do",r.record_id,"You Do",r.record_type,"resolve_existing_classroom_record",r,{scope:"existing_classroom_snapshot",review:"mapping_review_required"});
  }
  const m=placement.filter(x=>x.lesson_id===id);
  require(m.length===1,"Non-unique question placement for "+id);
  add(id,"placement",id,"You Do","assessment_placement","resolve_approved_or_review_selection",m[0],{scope:"placement",review:m[0].teacher_approved===true?"representation_review_pending":"mapping_review_required"});
  const candidates=m[0].additional_exam_practice||m[0].exam_questions||[];
  for(const [i,slot] of candidates.entries()){
   const q=bank.get(slot.rhs_question_id);
   require(q,"Missing placed bank record "+slot.rhs_question_id);
   const cfg={point:points[q.rhs_question_id]||null,band:bands[q.rhs_question_id]||null,visual:visualMarks[q.rhs_question_id]||null};
   const key=String(i+1)+"-"+q.rhs_question_id,scope=m[0].teacher_approved===true&&m[0].published_bank_override_enabled===true?"approved_bank":"teacher_review_candidate";
   add(id,"bank",key,"You Do","exam_question","question_and_required_source_figure",q,{answerSpace:examAnswerLines(Number(q.marks)),scope,review:"representation_review_pending",dependencies:{slot,cfg}});
   add(id,"bank",key+"-answer","Review & Improve","exam_answer","model_mark_scheme_and_verified_annotations",q,{scope:scope+"_answer",review:"representation_review_pending",dependencies:{slot,cfg}});
  }
  for(const r of order(select("vocabulary",id),"term_order"))add(id,"vocabulary",id+"-vocabulary-"+r.term_order,"Vocabulary","definition","term_and_definition",r);
  const next=lessons.find(l=>l.lesson_id===lesson.next_taught_lesson_id)||null;
  const summary={lesson,objectives:select("objectives",id),next,nextObjectives:next?select("objectives",next.lesson_id):[],nextVocabulary:next?select("vocabulary",next.lesson_id):[]};
  add(id,"lessons",id+"-summary","Lesson Summary","lesson_summary","current_and_next_lesson",summary,{scope:"derived_summary",reference:"data/database/lessons.csv;data/database/objectives.csv;data/database/vocabulary.csv"});
 }
 if(lessonId!==null)require(rows.length>0,"Unknown print lesson "+lessonId);
 // Assign deterministic order within each lesson/phase, preserving source order.
 const counters=new Map();
 rows.sort((a,b)=>a.lesson_id.localeCompare(b.lesson_id)||phases.indexOf(a.phase)-phases.indexOf(b.phase));
 for(const row of rows){const key=row.lesson_id+"|"+row.phase;row.display_order=(counters.get(key)||0)+1;counters.set(key,row.display_order);}
 return rows;
}
const quote=v=>{const s=String(v??"");return /[",\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};
export function serializePrintContent(rows){
 return fields.join(",")+"\n"+rows.map(r=>fields.map(k=>quote(r[k])).join(",")).join("\n")+"\n";
}
export function selectPrintRecords(rows,table,{scope=null,phase=null}={}){
 return rows.filter(r=>r.source_table===table&&(!scope||r.selection_scope===scope)&&(!phase||r.phase===phase)).map(r=>r.record);
}
