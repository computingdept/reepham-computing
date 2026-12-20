import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {inflateSync} from "node:zlib";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
import {createLessonRecordIndex,lessonRecordKeys} from "./shared-curriculum-read-model.mjs";
import {createQuestionReadModel,readApprovedOriginals} from "./central-question-read-model.mjs";
import {extractExistingPlacements,createPlacementIndex} from "./central-question-placements.mjs";
const db="data/database/",base="data/exam-questions/";
const read=p=>readFileSync(p,"utf8"), json=p=>JSON.parse(read(p));
const src=path=>{const b=readFileSync(path);return {path,text:b.toString("utf8"),sha:createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")};};
const linked=path=>({...src(path),records:json(path)});
const rows=t=>parseCurriculumCsv(read(db+t+".csv"),["course"]).filter(r=>r.course==="H446");
const count=(list,key)=>Object.fromEntries([...new Set(list.map(x=>x[key]||"(blank)"))].sort().map(k=>[k,list.filter(x=>(x[key]||"(blank)")===k).length]));
const lessons=rows("lessons"),taught=lessons.filter(l=>l.route_status!=="protected_nea"),ids=new Set(lessons.map(l=>l.lesson_id)),taughtIds=new Set(taught.map(l=>l.lesson_id));
assert.deepEqual(lessons.filter(l=>l.route_status==="protected_nea").map(l=>Number(l.lesson_id)),Array.from({length:20},(_,i)=>161+i));
assert.equal(lessons.length,320);assert.equal(taught.length,300);assert.equal(ids.size,320);
const tables=Object.fromEntries(["objectives","vocabulary","new_learning","do_now","i_do","we_do","you_do","exit_tickets","visual_assets","catchup"].map(t=>[t,rows(t)]));

// Verify complete shared curriculum access, separate from delivery readiness.
const completeSources=Object.fromEntries(Object.keys(lessonRecordKeys).map(t=>[t,read(db+t+".csv")]));
const lessonIndex=createLessonRecordIndex(completeSources,"H446");
const expectedTables={lessons, ...tables};
const accessCounts={};
for(const [table,expected] of Object.entries(expectedTables)){
 const actual=lessonIndex.listRecords(table);
 assert.equal(actual.length,expected.length,table+" coverage");
 assert.deepEqual(actual.map(e=>e.record),expected,table+" lossless source access");
 for(const [i,e] of actual.entries()){
  const r=expected[i];
  assert.equal(lessonIndex.getRecord(table,r.lesson_id,...lessonRecordKeys[table].map(k=>r[k])),e);
  assert.ok(lessonIndex.getLesson(r.lesson_id).records[table].includes(e));
  assert.ok(Object.isFrozen(e)&&Object.isFrozen(e.record));
 }
 accessCounts[table]=actual.length;
}
assert.equal(lessonIndex.listLessons().length,320);
assert.equal(lessonIndex.recordCount,12551);
assert.equal(lessonIndex.listLessons().filter(l=>l.meta.route_status!=="protected_nea").length,300);
assert.equal(lessonIndex.getLesson("999"),null);
assert.equal(lessonIndex.getRecord("you_do","001","UNKNOWN"),null);
assert.equal(lessonIndex.getLesson("036").delivery_state,"protected_or_specialist_route");
assert.equal(lessonIndex.getLesson("161").delivery_state,"protected_or_specialist_route");
const mutatedRows=parseCurriculumCsv(completeSources.objectives,["course","lesson_id","objective_order","objective_text"]);
const changedRow=mutatedRows.find(r=>r.course==="H446"&&r.lesson_id==="001"&&r.objective_order==="1");
const beforeText=changedRow.objective_text;
changedRow.objective_text="TEST ONLY: "+beforeText;
const quote=s=>'"'+String(s).replaceAll('"','""')+'"',headers=Object.keys(mutatedRows[0]);
const updatedCSV=[headers.map(quote).join(","),...mutatedRows.map(r=>headers.map(k=>quote(r[k])).join(","))].join("\n")+"\n";
const changedIndex=createLessonRecordIndex({...completeSources,objectives:updatedCSV},"H446");
assert.equal(changedIndex.getRecord("objectives","001","1").record.objective_text,changedRow.objective_text);
assert.equal(lessonIndex.getRecord("objectives","001","1").record.objective_text,beforeText);
let changedRecords=0;
for(const table of Object.keys(lessonRecordKeys)){
 const original=lessonIndex.listRecords(table),updated=changedIndex.listRecords(table);
 assert.equal(original.length,updated.length);
 for(let i=0;i<original.length;i++){
  assert.equal(original[i].key,updated[i].key);
  if(JSON.stringify(original[i].record)!==JSON.stringify(updated[i].record))changedRecords++;
 }
}
assert.equal(changedRecords,1);
assert.throws(()=>createLessonRecordIndex({...completeSources,objectives:updatedCSV+mutatedRows.filter(r=>r.course==="H446").slice(0,1).map(r=>headers.map(k=>quote(r[k])).join(",")).join("\n")+"\n"},"H446"),/Duplicate curriculum record/);
const completeAccess={lesson_inventory:320,taught_lessons:300,protected_nea:20,source_tables:11,records:lessonIndex.recordCount,by_table:accessCounts,identity_and_value_parity:true,isolated_mutation_changed_records:changedRecords,policy:"Complete read access to existing captured data; no new data owner, no semantic approval, no blanket renderer replacement."};
console.log("H446_COMPLETE_LESSON_ACCESS "+JSON.stringify(completeAccess));

const prov=json(db+"h446-exact-placement-provenance.json"),reg=JSON.parse(inflateSync(readFileSync(db+"h446-exact-placement-register.deflate")).toString("utf8"));
const phases=["objectives","vocabulary","new_learning","i_do","we_do"];
const registered=Object.fromEntries(phases.map((p,i)=>[p,Object.values(reg).reduce((n,v)=>n+v[i].length,0)]));
assert.deepEqual(Object.values(registered),[879,1101,830,358,356]);
assert.equal(Object.keys(reg).length,298);
assert.deepEqual([...taughtIds].filter(id=>!reg[id]),["036","037"]);
const defects=[];
for(const [t,rs] of Object.entries(tables))for(const r of rs)if(!ids.has(r.lesson_id))defects.push({table:t,id:r.lesson_id,issue:"orphan_lesson"});
for(const [id,sha] of Object.entries(prov.authoring_blob_sha))if(src("lessons/h446/lesson-"+id+"/index.html").sha!==sha)defects.push({lesson:id,issue:"authoring_identity_changed"});
const inventory=src(db+"you_do.csv");
const model=createQuestionReadModel({banks:[{...src(base+"j277-rhs-practice-drafts.csv"),course_id:"J277"},{...src(base+"h446-rhs-practice-drafts.csv"),course_id:"H446"}],points:linked(base+"exam-feedback-pilot.json"),bands:linked(base+"banded-response-preview.json"),alternatives:linked(base+"alternative-programming-solutions.json"),originals:readApprovedOriginals(inventory),capturedInventory:{...inventory,records:tables.you_do}});
const sources={inventory,lessons:src(db+"lessons.csv"),j277Map:src(base+"j277-youdo-lesson-map.json"),j277Controller:src("assets/j277/year11-bank-preview.js"),h446Controller:src("assets/h446-y13/h446-you-do.js")};
const idx=createPlacementIndex({model,...sources,...extractExistingPlacements(sources)});
const bank=model.listQuestions("H446").filter(e=>e.question.origin_kind==="rhs_practice");
assert.equal(bank.length,410);
const bankTypes=count(bank.map(e=>({type:e.marking_scheme.scheme_type})),"type");
const placement=idx.listPlacements("H446"),occurrences=idx.listInventory().filter(r=>r.course_id==="H446");
const worklist=taught.map(l=>{
 const id=l.lesson_id, per=Object.fromEntries(Object.entries(tables).map(([t,rs])=>[t,rs.filter(r=>r.lesson_id===id)]));
 const counts=Object.fromEntries(Object.entries(per).map(([t,rs])=>[t,rs.length]));
 const registered_here=Object.fromEntries(phases.map((p,i)=>[p,reg[id]?.[i]?.length||0]));
 const doNowRefs=per.catchup.flatMap(r=>(r.preview_question_refs||"").split(";").filter(Boolean));
 const existing=idx.listPlacements("H446",id);
 const issues=[];
 for(const p of phases)if(registered_here[p]<counts[p])issues.push(p+":unregistered_or_nonplain_records");
 if(!reg[id])issues.push("protected_or_nonstandard_route");
 if(counts.do_now!==4)issues.push("retrieval_count");
 if(counts.exit_tickets!==1)issues.push("exit_ticket_count");
 for(const p of ["objectives","vocabulary","new_learning"])if(!counts[p])issues.push(p+":no_captured_rows");
 const exam=occurrences.filter(r=>r.lesson_id===id&&r.record_type==="exam_question");
 return {lesson_id:id,title:l.hub_title,route_status:l.route_status,counts,registered_here,catchup_registered_retrieval:doNowRefs.length,assessment_existing_preview_refs:existing.length,assessment_distinct_preview_ids:[...new Set(existing.map(x=>x.question_id))],assessment_capture_status:count(exam,"status"),issues};
});
// Core relationships: use existing row keys and owners, not positional guesses.
// Unregistered structured content stays attached to its original lesson source.
const core=[], coreIssues=[];
const rowKey=(p,r)=>p==="objectives"?r.objective_order:p==="vocabulary"?r.term_order:p==="new_learning"?r.stage_order:r.example_order+":"+r.stage_order;
const regKey=(p,x)=>p==="objectives"||p==="vocabulary"?String(x):p==="new_learning"?String(x[0]):x[0]+":"+x[1];
for(const p of phases){
 const i=phases.indexOf(p);
 for(const l of taught){
  const id=l.lesson_id,rs=tables[p].filter(r=>r.lesson_id===id),slots=reg[id]?.[i]||[];
  const keys=new Set(slots.map(x=>regKey(p,x)));
  for(const key of keys)if(rs.filter(r=>rowKey(p,r)===key).length!==1)coreIssues.push({table:p,lesson:id,key,issue:"registered_key_not_unique"});
  for(const r of rs){
   const key=rowKey(p,r),owner=r.source_path||"",registered=keys.has(key);
   const pathOk=owner===l.source_path;
   const state=registered?"registered_preview":!reg[id]?"protected_guided":pathOk?"retained_authored":"retained_specialist_source";
   if(registered&&!pathOk)coreIssues.push({table:p,lesson:id,key,issue:"registered_owner_mismatch"});
   core.push({table:p,lesson_id:id,key,owner,state,source_status:r.status||"",...(p==="i_do"||p==="we_do"?{has_stage_code:(r.stage_code||"[]")!=="[]",has_stage_visuals:(r.stage_visuals||"[]")!=="[]"}:{})});
  }
 }
}
const exitRows=tables.exit_tickets.map(r=>{
 const l=taught.find(l=>l.lesson_id===r.lesson_id);
 const protectedStatus=r.status.startsWith("protected");
 const complete=!!(r.summary_1&&r.summary_2&&r.summary_3);
 const state=protectedStatus?"protected_existing":r.status==="retained"&&complete?"retained_summary":r.status==="proposed"&&complete?"proposed_summary_review":"incomplete_review";
 if(!l||r.source_path!==l.source_path)coreIssues.push({table:"exit_tickets",lesson:r.lesson_id,issue:"exit_owner_mismatch"});
 if(r.next_lesson_id&&!taughtIds.has(r.next_lesson_id))coreIssues.push({table:"exit_tickets",lesson:r.lesson_id,issue:"invalid_next_lesson"});
 return {lesson_id:r.lesson_id,owner:r.source_path,state,source_status:r.status,complete_summary:complete,next_lesson_id:r.next_lesson_id};
});
// Assessment reconciliation: preserve authoritative owners and exact existing preview identities.
const assessmentIssues=[], questionRows=[], occurrenceRows=[], placementRows=[];
const byId=new Map(bank.map(e=>[e.question.question_id,e]));
const capturedById=new Map(tables.you_do.map(r=>[r.record_id,r]));
const lessonsById=new Map(lessons.map(l=>[l.lesson_id,l]));
const placementByLesson=new Map(taught.map(l=>[l.lesson_id,placement.filter(p=>p.lesson_id===l.lesson_id)]));
const norm=s=>String(s||"").replace(/\r\n/g,"\n").trim();
const referenceKey=s=>norm(s).replace(/\s+/g," ").toLowerCase();
const promptKey=s=>norm(s).replace(/\s*\[\d+\]\s*$/,"").trim();
const tariff=s=>{const m=norm(s).match(/^(\d+)\s*MARKS?$/i);return m?Number(m[1]):null;};
for(const e of bank){
 const id=e.question.question_id, primary=e.answers.filter(a=>a.role==="primary");
 const type=e.marking_scheme.scheme_type;
 const state=type==="point"?"existing_point_configuration":type==="banded"?"existing_level_configuration":"stored_rule_only_no_tick_configuration";
 if(primary.length!==1||!norm(primary[0]?.content)||!norm(e.marking_scheme.rule)||e.marking_scheme.max_marks!==e.version.max_marks||e.marking_scheme.version_id!==e.version.version_id||e.answers.some(a=>a.version_id!==e.version.version_id))assessmentIssues.push({id,issue:"invalid_question_answer_scheme_relationship"});
 if(type==="unclassified"&&e.marking_scheme.annotation!==null)assessmentIssues.push({id,issue:"unexpected_annotation"});
 questionRows.push({question_id:id,version_id:e.version.version_id,owner:e.question.owner_ref,scheme_id:e.marking_scheme.scheme_id,scheme_type:type,presentation_state:state,marks:e.version.max_marks,primary_answer_id:primary[0]?.answer_id,alternative_answer_ids:e.answers.filter(a=>a.role==="alternative").map(a=>a.answer_id),source_status:e.marking_scheme.source_status,visual_status:e.renderer_record.visual_status,provenance:e.source_references,preview_placement_ids:placement.filter(p=>p.question_id===id).map(p=>p.placement_id)});
}
for(const p of placement){
 const e=model.getQuestion(p.question_id);
 if(!e||!taughtIds.has(p.lesson_id)||e.version.version_id!==p.version_id||e.version.max_marks!==p.marks)assessmentIssues.push({id:p.placement_id,issue:"invalid_preview_identity"});
 placementRows.push({placement_id:p.placement_id,lesson_id:p.lesson_id,question_id:p.question_id,version_id:p.version_id,marks:p.marks,variant:p.variant,state:p.state,source:p.source,original_record_id:p.original_record_id??null,release_state:p.release_state});
}
for(const o of occurrences){
 const r=capturedById.get(o.record_id), lesson=lessonsById.get(o.lesson_id);
 if(!r||!lesson){assessmentIssues.push({id:o.record_id,issue:"missing_capture_or_owner"});continue;}
 const marks=tariff(r.marks_label), prompt=promptKey(r.question_text), ref=referenceKey(r.exam_reference);
 const exam=o.record_type==="exam_question";
 const samePrompt=exam&&prompt?bank.filter(e=>promptKey(e.version.prompt)===prompt):[];
 const exact=samePrompt.filter(e=>marks!==null&&e.version.max_marks===marks);
 const provenance=exam&&ref?bank.filter(e=>referenceKey(e.renderer_record.ocr_reference)===ref):[];
 const original=o.status==="explicit_original_link"?model.getQuestion(o.record_id):null;
 const state=!exam?"outside_exam_scope":original?"explicit_original_link":exact.length===1?"unique_prompt_and_tariff_candidate":exact.length>1?"ambiguous_prompt_and_tariff_candidates":samePrompt.length?"prompt_match_tariff_unverified_or_different":provenance.length?"provenance_only_not_identity":"retained_authored_unresolved";
 if(o.status==="explicit_original_link"&&(!original||original.original_lesson_id!==o.lesson_id))assessmentIssues.push({id:o.record_id,issue:"original_identity_mismatch"});
 occurrenceRows.push({record_id:o.record_id,lesson_id:o.lesson_id,record_type:o.record_type,granularity:r.granularity,owner:r.source_path,answer_owner:r.answer_source,capture_source:o.source,scope:taughtIds.has(o.lesson_id)?"taught":"protected_nea",capture_status:o.status,state,marks_label:r.marks_label,parsed_marks:marks,mapping_status:r.mapping_status,marking_status:r.marking_status,has_captured_answer:!!norm(r.answer_text)||!["","[]"].includes(norm(r.answer_code))||!["","[]"].includes(norm(r.answer_visuals)),explicit_question_id:original?.question.question_id??null,prompt_candidate_ids:samePrompt.map(e=>e.question.question_id),exact_candidate_ids:exact.map(e=>e.question.question_id),provenance_candidate_ids:provenance.map(e=>e.question.question_id),existing_lesson_preview_ids:(placementByLesson.get(o.lesson_id)||[]).map(p=>p.question_id)});
}
assert.equal(questionRows.length,bank.length);
assert.equal(new Set(questionRows.map(r=>r.question_id)).size,bank.length);
assert.equal(occurrenceRows.length,occurrences.length);
assert.equal(new Set(occurrenceRows.map(r=>r.record_id)).size,occurrences.length);
// The existing model exposes captured records separately from authoritative
// bank questions. Validate lossless access, scope and no implied equivalence.
const capturedAccess=model.listCapturedOccurrences(),capturedAccessIssues=[];
for(const r of tables.you_do.filter(r=>r.record_type==="exam_question")){
 const c=model.getCapturedOccurrence(r.record_id);
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 if(!c||c.lesson_id!==r.lesson_id||c.owner.path!==r.source_path||c.owner.answer_path!==r.answer_source||
 c.prompt.text!==r.question_text||c.answer.text!==r.answer_text||c.marks_label!==r.marks_label||c.exam_reference!==r.exam_reference||
 !eq(c.prompt.code,JSON.parse(r.question_code))||!eq(c.prompt.visuals,JSON.parse(r.question_visuals))||
 !eq(c.answer.code,JSON.parse(r.answer_code))||!eq(c.answer.visuals,JSON.parse(r.answer_visuals))||
 c.marking_status!==r.marking_status||c.release_state!=="captured_not_semantically_verified"||
 (c.explicit_question_id!==null&&c.explicit_question_id!==r.record_id)||
 !Object.isFrozen(c)||!Object.isFrozen(c.answer))capturedAccessIssues.push(r.record_id);
}
const capturedAccessSummary={records:capturedAccess.length,explicit_existing_question_links:capturedAccess.filter(r=>r.explicit_question_id!==null).length,original_capture_only:capturedAccess.filter(r=>r.explicit_question_id===null).length,bank_questions:bank.length,lessons:new Set(capturedAccess.map(r=>r.lesson_id)).size,issues:capturedAccessIssues,policy:"Separate captured occurrence lookup; no bank insertion, rendering, mark allocation, publication, or semantic approval."};
assert.equal(capturedAccess.length,959);
assert.equal(capturedAccessSummary.explicit_existing_question_links,5);
assert.equal(capturedAccessSummary.original_capture_only,954);
assert.deepEqual(capturedAccessIssues,[]);
assert.equal(model.listCapturedOccurrences("001").length,tables.you_do.filter(r=>r.lesson_id==="001"&&r.record_type==="exam_question").length);
const assessmentRelationships={captured_access:capturedAccessSummary,bank:count(questionRows,"presentation_state"),preview_placements:count(placementRows,"variant"),occurrences:count(occurrenceRows,"state"),taught_occurrences:count(occurrenceRows.filter(r=>r.scope==="taught"),"state"),captured_exam_answers:occurrenceRows.filter(r=>r.record_type==="exam_question"&&r.has_captured_answer).length,captured_exam_without_answer:occurrenceRows.filter(r=>r.record_type==="exam_question"&&!r.has_captured_answer).length,issues:assessmentIssues,policy:"Existing links only; prompt and provenance candidates are review evidence, never automatic equivalence. Unclassified schemes retain stored marking rules with no invented ticks. No publication or source mutations."};

// Visual relationships preserve each occurrence independently of repeated fingerprints.
// Captured locators are historical evidence, not proof of current browser parity.
const visualIssues=[], visualRows=[], visualIds=new Set(), visualLocators=new Set();
const phaseTables={"new-learning":"new_learning","i-do":"i_do","we-do":"we_do","do-now":"do_now","you-do":"you_do"};
const visualTypes=new Set(["static_svg","staged_svg","animated_svg","interactive_stepper","embedded_interactive","image","trace_table"]);
const fingerprintGroups=new Map();
for(const v of tables.visual_assets){
 const id=v.asset_id, lesson=lessonsById.get(v.lesson_id), table=phaseTables[v.phase];
 const locKey=JSON.stringify([v.lesson_id,v.locator]);
 const validId=/^[a-f0-9]{24}$/.test(id), validFingerprint=/^[a-f0-9]{64}$/.test(v.fingerprint);
 if(!validId||visualIds.has(id))visualIssues.push({id,issue:"invalid_or_duplicate_asset_id"});
 if(!v.locator||visualLocators.has(locKey))visualIssues.push({id,issue:"missing_or_duplicate_capture_locator"});
 visualIds.add(id);visualLocators.add(locKey);
 if(!lesson||!taughtIds.has(v.lesson_id)||v.source_path!==lesson.source_path||!existsSync(v.source_path))visualIssues.push({id,issue:"invalid_lesson_owner"});
 if(!table||!visualTypes.has(v.asset_type)||!validFingerprint||!/^[a-f0-9]{40}$/.test(v.source_commit))visualIssues.push({id,issue:"invalid_capture_metadata"});
 const linkedAsset=v.source_kind==="linked_asset";
 if((linkedAsset&&(!v.linked_asset||v.fingerprint_type!=="linked_path"))||(!linkedAsset&&(v.source_kind!=="rendered_inline_or_runtime"||v.linked_asset||v.fingerprint_type!=="rendered_markup")))visualIssues.push({id,issue:"invalid_source_kind"});
 const localTarget=linkedAsset?v.linked_asset.split(/[?#]/)[0]:null;
 const linkedTargetExists=localTarget?(!/^(?:\/|[a-z]+:)/i.test(localTarget)&&!localTarget.split("/").includes("..")&&existsSync(localTarget)):null;
 if(linkedAsset&&!linkedTargetExists)visualIssues.push({id,issue:"missing_or_unverified_linked_target",target:localTarget});
 const related=(tables[table]||[]).filter(r=>r.lesson_id===v.lesson_id);
 const positiveStage=/^[1-9]\d*$/.test(v.stage_order);
 const positiveExample=/^[1-9]\d*$/.test(v.example_order);
 const stageCandidates=positiveStage&&["new_learning","i_do","we_do"].includes(table)?related.filter(r=>r.stage_order===v.stage_order&&(table==="new_learning"||r.example_order===v.example_order)):[];
 const state=stageCandidates.length===1?"captured_stage_key_candidate":stageCandidates.length>1?"ambiguous_stage_key_candidate":positiveStage?"retained_stage_locator_review":positiveExample?"retained_example_locator":"retained_phase_locator";
 const group=fingerprintGroups.get(v.fingerprint)||[];group.push(id);fingerprintGroups.set(v.fingerprint,group);
 const behaviour=v.asset_type==="embedded_interactive"?"retain_embedded_interaction":v.asset_type==="interactive_stepper"||v.animation_mechanism==="interactive_parent"?"retain_widget_context":v.asset_type==="animated_svg"?"retain_animation":v.asset_type==="staged_svg"||v.animation_mechanism==="authored_stage_reveal"?"retain_stage_sequence":"retain_original_visual";
 visualRows.push({asset_id:id,lesson_id:v.lesson_id,phase:v.phase,example_order:v.example_order,stage_order:v.stage_order,stage_locator:v.stage_locator,locator:v.locator,parent_widget:v.parent_widget,asset_type:v.asset_type,label:v.label,owner:v.source_path,source_commit:v.source_commit,source_kind:v.source_kind,linked_asset:v.linked_asset,linked_target_exists:linkedTargetExists,fingerprint:v.fingerprint,fingerprint_type:v.fingerprint_type,animation_mechanism:v.animation_mechanism,behaviour,relationship_state:state,stage_key_candidates:stageCandidates.map(r=>({lesson_id:r.lesson_id,table,example_order:r.example_order??null,stage_order:r.stage_order,owner:r.source_path})),capture_qa_status:v.qa_status,release_state:"not_assessed_by_audit"});
}
assert.equal(visualRows.length,tables.visual_assets.length);
const visualRelationships={records:visualRows.length,unique_ids:visualIds.size,unique_lesson_locators:visualLocators.size,phases:count(visualRows,"phase"),relationship_states:count(visualRows,"relationship_state"),preservation_behaviour:count(visualRows,"behaviour"),capture_qa_states:count(visualRows,"capture_qa_status"),linked_targets:visualRows.filter(r=>r.linked_target_exists===true).length,distinct_fingerprints:fingerprintGroups.size,repeated_fingerprint_groups:[...fingerprintGroups.values()].filter(g=>g.length>1).length,issues:visualIssues,policy:"Each original occurrence retains its lesson, phase, example/stage locator and behaviour. Stage keys are candidates only; repeated fingerprints are not automatic deduplication. Browser parity, animation playback and publication not certified."};

// Whole-course validation: reconcile all taught routes and cross-table references.
// This is a structural source snapshot, not approval of retained or proposed material.
const wholeIssues=[], wholeRows=[];
const retrievalById=new Map();
for(const r of tables.do_now){
 if(!r.question_id||retrievalById.has(r.question_id))wholeIssues.push({lesson:r.lesson_id,issue:"duplicate_retrieval_id",id:r.question_id});
 retrievalById.set(r.question_id,r);
 try{const payload=JSON.parse(r.source_record_json);if(!payload||typeof payload!=="object"||Array.isArray(payload))throw Error("invalid payload");}
 catch{wholeIssues.push({lesson:r.lesson_id,issue:"invalid_retrieval_payload",id:r.question_id});}
}
const sequenceByYear=new Map();
for(const l of taught){const a=sequenceByYear.get(l.year_group)||[];a.push(l);sequenceByYear.set(l.year_group,a);}
for(const [year,sequence] of sequenceByYear){
 sequence.sort((a,b)=>Number(a.year_sequence)-Number(b.year_sequence));
 for(const [i,l] of sequence.entries()){
  if(Number(l.year_sequence)!==i+1||l.previous_taught_lesson_id!==(sequence[i-1]?.lesson_id||"")||l.next_taught_lesson_id!==(sequence[i+1]?.lesson_id||""))wholeIssues.push({lesson:l.lesson_id,year,issue:"invalid_taught_sequence"});
 }
}
const expectedCatchup=["do_now","i_do","we_do","you_do","review"];
const splitRefs=s=>String(s||"").split(";").map(x=>x.trim()).filter(Boolean);
for(const l of taught){
 const id=l.lesson_id, w=worklist.find(r=>r.lesson_id===id);
 const retrieval=tables.do_now.filter(r=>r.lesson_id===id);
 const catchup=tables.catchup.filter(r=>r.lesson_id===id).sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
 const exit=exitRows.filter(r=>r.lesson_id===id);
 const check=(ok,issue,extra={})=>{if(!ok)wholeIssues.push({lesson:id,issue,...extra});};
 check(!!l.source_path&&existsSync(l.source_path),"missing_lesson_source");
 check(retrieval.map(r=>r.question_number).sort().join(",")==="1,2,3,4","retrieval_slots");
 check(catchup.map(r=>r.stage).join(",")===expectedCatchup.join(",")&&catchup.map(r=>r.stage_order).join(",")==="1,2,3,4,5","catchup_slots");
 check(exit.length===1,"exit_ticket_identity");
 for(const p of phases)check(w.counts[p]>0,"missing_core_phase",{phase:p});
 check(w.counts.you_do>0,"missing_independent_practice");
 for(const c of catchup){
  for(const ref of splitRefs(c.preview_question_refs))check(retrievalById.get(ref)?.lesson_id===id,"invalid_catchup_retrieval_reference",{ref});
  for(const [field,table,key] of [["preview_objective_orders","objectives","objective_order"],["preview_knowledge_orders","new_learning","stage_order"],["preview_vocabulary_pool_orders","vocabulary","term_order"]]){
   for(const ref of splitRefs(c[field]))check(tables[table].filter(r=>r.lesson_id===id&&r[key]===ref).length===1,"invalid_catchup_core_reference",{field,ref});
  }
 }
 const ownedCore=core.filter(r=>r.lesson_id===id);
 const captured=occurrenceRows.filter(r=>r.lesson_id===id&&r.record_type==="exam_question");
 const visuals=visualRows.filter(r=>r.lesson_id===id);
 wholeRows.push({lesson_id:id,year_group:l.year_group,route:l.route_status,source:l.source_path,counts:w.counts,core_states:count(ownedCore,"state"),retrieval_ids:retrieval.map(r=>r.question_id),catchup_stages:catchup.map(c=>({stage:c.stage,review_status:c.review_status,protected:c.protected})),exit_state:exit[0]?.state??null,assessment_states:count(captured,"state"),visual_states:count(visuals,"relationship_state"),review_holds:{retained_core:ownedCore.filter(r=>r.state!=="registered_preview").length,unresolved_exam_occurrences:captured.filter(r=>r.state==="retained_authored_unresolved").length,visual_capture_review_pending:visuals.filter(r=>r.capture_qa_status==="review_pending").length,proposed_exit:exit[0]?.state==="proposed_summary_review"}});
}
assert.equal(wholeRows.length,300);
assert.equal(new Set(wholeRows.map(r=>r.lesson_id)).size,300);
const snapshotPaths=[db+"lessons.csv",...Object.keys(tables).map(t=>db+t+".csv"),db+"h446-exact-placement-provenance.json",db+"h446-exact-placement-register.deflate",base+"h446-rhs-practice-drafts.csv",base+"exam-feedback-pilot.json",base+"banded-response-preview.json",base+"alternative-programming-solutions.json",sources.h446Controller.path,...taught.map(l=>l.source_path),...visualRows.filter(r=>r.linked_target_exists).map(r=>r.linked_asset.split(/[?#]/)[0])];
const snapshotSources=[...new Set(snapshotPaths)].sort().map(path=>({path,sha256:createHash("sha256").update(readFileSync(path)).digest("hex")}));
const wholeCourse={lessons:wholeRows.length,year_groups:count(wholeRows,"year_group"),route_types:count(wholeRows,"route"),retrieval_records:retrievalById.size,catchup_stages:tables.catchup.length,lessons_with_visuals:wholeRows.filter(r=>r.counts.visual_assets>0).length,source_snapshot_files:snapshotSources.length,issues:wholeIssues,review_holds:{retained_core:wholeRows.reduce((n,r)=>n+r.review_holds.retained_core,0),unresolved_exam_occurrences:wholeRows.reduce((n,r)=>n+r.review_holds.unresolved_exam_occurrences,0),visual_capture_review_pending:wholeRows.reduce((n,r)=>n+r.review_holds.visual_capture_review_pending,0),proposed_exit:wholeRows.filter(r=>r.review_holds.proposed_exit).length,unclassified_bank_marking:questionRows.filter(r=>r.scheme_type==="unclassified").length},policy:"Structural baseline only. Review holds are explicit and must not be silently treated as approved. Source snapshot is evidence for a subsequent freeze decision; not a release or a browser-wide parity certification."};

const summary={
 scope:{inventory_lessons:lessons.length,taught_lessons:taught.length,registered_ordinary_routes:Object.keys(reg).length,other_routes:lessons.length-taught.length},
 stored:Object.fromEntries(Object.entries(tables).map(([t,rs])=>[t,{records:rs.length,taught_records:rs.filter(r=>taughtIds.has(r.lesson_id)).length,lessons:new Set(rs.map(r=>r.lesson_id)).size}])),
 core_registered:registered,
 core_difference_note:"Counts compare captured rows and registered plain-text placements, not equivalent semantic units; do not treat all differences as missing content.",
 core_unregistered_count_difference:Object.fromEntries(phases.map(p=>[p,tables[p].length-registered[p]])),
 do_now:{records:tables.do_now.length,formats:count(tables.do_now,"format"),structured_payloads:tables.do_now.filter(r=>r.source_record_json).length,catchup_registered_refs:worklist.reduce((n,r)=>n+r.catchup_registered_retrieval,0)},
 assessments:{bank_questions:bank.length,primary_answers:bank.filter(e=>e.answers.some(a=>a.role==="primary"&&String(a.content||"").trim())).length,marking_types:bankTypes,existing_preview_placements:placement.length,distinct_preview_question_ids:new Set(placement.map(x=>x.question_id)).size,captured_occurrences:count(occurrences,"status"),placement_variants:count(placement,"variant")},
 visuals:{occurrences:tables.visual_assets.length,source_kind:count(tables.visual_assets,"source_kind"),asset_type:count(tables.visual_assets,"asset_type"),linked_paths:tables.visual_assets.filter(r=>r.linked_asset).length},
 exit_tickets:{records:tables.exit_tickets.length,status:count(tables.exit_tickets,"status"),complete_summary:tables.exit_tickets.filter(r=>r.summary_1&&r.summary_2&&r.summary_3).length},
 issue_counts:count(worklist.flatMap(r=>r.issues.map(issue=>({issue}))),"issue"),
 core_relationships:{rows:core.length,by_table:Object.fromEntries(phases.map(p=>[p,count(core.filter(r=>r.table===p),"state")])),exit_states:count(exitRows,"state"),issues:coreIssues},
 assessment_relationships:assessmentRelationships,
 visual_relationships:visualRelationships,
 whole_course:wholeCourse,
 defects,
 release_note:"Read-only inventory audit. Registered placements are not whole-course browser parity; original authored content remains. No automatic publication, no revision guide generation, no assertion of semantic equivalence."
};
mkdirSync("qa-output/h446-revision-readiness",{recursive:true});
writeFileSync("qa-output/h446-revision-readiness/summary.json",JSON.stringify(summary,null,2)+"\n");
writeFileSync("qa-output/h446-revision-readiness/worklist.json",JSON.stringify(worklist,null,2)+"\n");
writeFileSync("qa-output/h446-revision-readiness/core-relationships.json",JSON.stringify({records:core,exit_tickets:exitRows,issues:coreIssues},null,2)+"\n");
writeFileSync("qa-output/h446-revision-readiness/assessment-relationships.json",JSON.stringify({questions:questionRows,placements:placementRows,occurrences:occurrenceRows,summary:assessmentRelationships},null,2)+"\n");
writeFileSync("qa-output/h446-revision-readiness/visual-relationships.json",JSON.stringify({records:visualRows,repeated_fingerprints:[...fingerprintGroups.entries()].filter(([,ids])=>ids.length>1).map(([fingerprint,asset_ids])=>({fingerprint,asset_ids})),summary:visualRelationships},null,2)+"\n");
writeFileSync("qa-output/h446-revision-readiness/whole-course-validation.json",JSON.stringify({lessons:wholeRows,sources:snapshotSources,summary:wholeCourse},null,2)+"\n");
console.log("H446_CAPTURED_ASSESSMENT_ACCESS "+JSON.stringify(capturedAccessSummary));
console.log("H446_DATABASE_COVERAGE "+JSON.stringify(summary));
assert.equal(defects.length,0);
assert.deepEqual(assessmentIssues,[]);
assert.deepEqual(visualIssues,[]);
assert.deepEqual(coreIssues,[]);
assert.deepEqual(wholeIssues,[]);
