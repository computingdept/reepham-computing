// Assemble one complete lesson payload before selecting a delivery format.
// This is a derived school-only resource; no new curriculum content or
// approval is inferred. Unresolved source content stays visible in the record.
import {derivePrintContent,recordFingerprint,selectPrintRecords} from "./derive-print-content.mjs";
import {supportsWorkedModel,representWorkedBlock} from "./print-worked-representations.mjs";
const json=(x,fallback=[])=>x?JSON.parse(x):fallback;
const need=(x,msg)=>{if(!x)throw Error(msg)};
const text=(value)=>({type:"text",text:value});
const code=(value)=>({type:"code",text:value});
const fields=(row,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(row,k)).map(k=>[k,row[k]]));
export const lessonSchema="j277-print-lesson-v1";
export function assemblePrintLessons(s){
 const rows=derivePrintContent(s),groups=new Map();
 for(const row of rows){if(!groups.has(row.lesson_id))groups.set(row.lesson_id,[]);groups.get(row.lesson_id).push(row);}
 return [...groups.entries()].map(([id,records])=>assemble(id,records));
}
function assemble(id,rows){
 const get=(k,scope="current_source")=>selectPrintRecords(rows,k,{scope});
 const meta=get("lessons")[0],summary=get("lessons","derived_summary")[0],placement=get("placement","placement")[0];
 need(meta&&summary&&placement,"Missing lesson parent "+id);
 const issues=[];
 const hold=(kind,key,detail)=>issues.push({kind,source_record_id:key,detail});
 const visuals=get("artwork").map(r=>({
  id:r.asset_id,phase:r.phase,example_order:r.example_order,stage_order:r.stage_order,
  kind:r.asset_type,label:r.label,source_path:r.source_path,linked_asset:r.linked_asset,
  source_fingerprint:r.fingerprint,representation:"resolve_current_artwork"
 }));
 if(visuals.length)hold("visual","lesson-"+id,"Resolve and validate source SVGs and interactive visual states before rendering.");
 const recall=get("recall").map(r=>{
  const item={id:r.question_id,format:r.format,prompt:r.question,options:json(r.options_json),question_code:r.question_code||"",question_resources:json(r.question_resources_json,null),answer:{text:r.answer,explanation:r.explanation,correction:r.correction}};
  if(item.question_resources)hold("retrieval",item.id,"Resolve original question resources.");
  if(r.worked_answer_json){
   const m=JSON.parse(r.worked_answer_json);
   if(supportsWorkedModel(m))item.answer.worked={steps:m.steps.map(step=>({title:step.title,blocks:step.blocks.flatMap(representWorkedBlock)})),final:m.final,execution:m.execution||[]};
   else{item.answer.unresolved_worked=m;hold("retrieval",item.id,"No validated printable representation for all worked blocks.");}
  }
  return item;
 });
 need(recall.length===4,"Invalid retrieval relationship "+id);
 const examples=k=>{
  const input=get(k).concat(k==="we_do"?get(k,"interactive_extension"):[]);
  const ex=new Map();
  for(const r of input){
   if(!ex.has(r.example_order))ex.set(r.example_order,{order:Number(r.example_order),kind:r.example_kind,prompt:r.prompt,starter:json(r.reference_code),reference_visuals:json(r.reference_visuals),stages:[]});
   const e=ex.get(r.example_order);
   if(e.prompt!==r.prompt||e.kind!==r.example_kind){hold("example",k+"-"+r.example_order,"Different prompts or example kinds require source reconciliation.");}
   e.stages.push({order:Number(r.stage_order),prompt:r.prompt,blocks:[text(r.stage_text),...json(r.stage_code).map(code)],visuals:json(r.stage_visuals)});
  }
  for(const e of ex.values()){e.stages.sort((a,b)=>a.order-b.order);if(["skills_builder","protected"].includes(e.kind))hold("example",k+"-"+e.order,"Interactive or protected activity requires print-specific treatment.");}
  return [...ex.values()].sort((a,b)=>a.order-b.order);
 };
 const objectives=get("objectives").map(r=>r.objective_text);
 const knowledge=get("knowledge").map(r=>({order:Number(r.stage_order),title:r.stage_title,blocks:[text(r.teaching_text),...(r.worked_text_example?[text(r.worked_text_example)]:[])],visual_dependency:r.visual_dependency}));
 const vocabulary=get("vocabulary").map(r=>({term:r.term,definition:r.definition}));
 const codeFirst=get("code")[0]||null;
 const classroom=get("you_do","existing_classroom_snapshot").map(r=>fields(r,["record_id","record_type","granularity","question_stage","question_text","question_code","question_visuals","marks_label","exam_reference","answer_stage","answer_text","answer_code","answer_visuals","mapping_status","marking_status"]));
 const bankRows=rows.filter(r=>r.source_table==="bank"&&r.phase==="You Do");
 const bank=bankRows.map(r=>({id:r.record.rhs_question_id,scope:r.selection_scope,marks:Number(r.record.marks),minimum_response_lines:r.answer_space,prompt:r.record.rhs_question_text,question_figure:r.record.rhs_visual_question_svg||null,answer:{model:r.record.model_student_answer,mark_scheme:r.record.rhs_verified_marking_rule,figure:r.record.rhs_visual_answer_svg||null,verification:r.record.rhs_answer_verification_status}}));
 const selection=placement.teacher_approved===true&&placement.published_bank_override_enabled===true?"approved_bank":placement.year11_preview_delivery_mode==="retain_code_first_and_check_replace_archived_old_exam_questions_teacher_preview_only"?"teacher_review_candidate":"unresolved_current_classroom";
 if(selection!=="approved_bank")hold("assessment",id,"Current classroom vs bank selection remains "+selection+".");
 if(!codeFirst)hold("code_first",id,"No current Code First source; preserve assessment/protected lesson treatment.");
 const iDo=examples("i_do"),weDo=examples("we_do");
 for(const [name,items] of [["objectives",objectives],["knowledge",knowledge],["i_do",iDo],["we_do",weDo],["vocabulary",vocabulary]])if(!items.length)hold("phase",name,"No ordinary lesson content; confirm protected/assessment route.");
 const deps=rows.map(r=>({table:r.source_table,id:r.source_record_id,fingerprint:r.source_fingerprint,representation:r.print_representation,essential:r.essential,answer_space:r.answer_space}));
 const lesson={schema:lessonSchema,course:"J277",lesson_id:id,title:meta.hub_title,specification:meta.hub_spec_ref,year_group:meta.year_group,
  status:"assembled_pending_print_validation",source_fingerprint:recordFingerprint({schema:lessonSchema,deps}),sections:{
   do_now:recall,objectives,new_learning:knowledge,i_do:iDo,we_do:weDo,
   you_do:{selection,code_first:codeFirst,classroom_records:classroom,bank_candidates:bank},
   vocabulary,lesson_summary:{learned:objectives,next:summary.next?{lesson_id:summary.next.lesson_id,title:summary.next.hub_title,objectives:summary.nextObjectives.map(r=>r.objective_text),vocabulary:summary.nextVocabulary.map(r=>({term:r.term,definition:r.definition}))}:null}
  },visuals,dependencies:deps,issues};
 return lesson;
}
export function serializeLessons(lessons){return lessons.map(r=>JSON.stringify(r)).join("\n")+"\n";}
// Strict batch output is the renderer's complete, reconciled input. Convert
// the typed worked blocks before runtime, preserve the original model for
// response-space decisions, and require all existing source checks.
export function prepareLessonForPrint(data){
 need(data?.course==="J277"&&data.retrieval?.length===4&&data.exit?.fullyCentral&&data.assessment?.questions?.length&&data.annotations,"Incomplete validated print payload");
 if(data.batch)for(const m of Object.values(data.worked||{})){
  need(supportsWorkedModel(m),"Unsupported worked-answer source");
  for(const step of m.steps)step.printBlocks=step.blocks.flatMap(representWorkedBlock);
 }
 return data;
}
