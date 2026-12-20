import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {inflateSync} from "node:zlib";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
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
const model=createQuestionReadModel({banks:[{...src(base+"j277-rhs-practice-drafts.csv"),course_id:"J277"},{...src(base+"h446-rhs-practice-drafts.csv"),course_id:"H446"}],points:linked(base+"exam-feedback-pilot.json"),bands:linked(base+"banded-response-preview.json"),alternatives:linked(base+"alternative-programming-solutions.json"),originals:readApprovedOriginals(inventory)});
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
const assessmentRelationships={bank:count(questionRows,"presentation_state"),preview_placements:count(placementRows,"variant"),occurrences:count(occurrenceRows,"state"),taught_occurrences:count(occurrenceRows.filter(r=>r.scope==="taught"),"state"),captured_exam_answers:occurrenceRows.filter(r=>r.record_type==="exam_question"&&r.has_captured_answer).length,captured_exam_without_answer:occurrenceRows.filter(r=>r.record_type==="exam_question"&&!r.has_captured_answer).length,issues:assessmentIssues,policy:"Existing links only; prompt and provenance candidates are review evidence, never automatic equivalence. Unclassified schemes retain stored marking rules with no invented ticks. No publication or source mutations."};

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
 defects,
 release_note:"Read-only inventory audit. Registered placements are not whole-course browser parity; original authored content remains. No automatic publication, no revision guide generation, no assertion of semantic equivalence."
};
mkdirSync("qa-output/h446-revision-readiness",{recursive:true});
writeFileSync("qa-output/h446-revision-readiness/summary.json",JSON.stringify(summary,null,2)+"\n");
writeFileSync("qa-output/h446-revision-readiness/worklist.json",JSON.stringify(worklist,null,2)+"\n");
writeFileSync("qa-output/h446-revision-readiness/core-relationships.json",JSON.stringify({records:core,exit_tickets:exitRows,issues:coreIssues},null,2)+"\n");
writeFileSync("qa-output/h446-revision-readiness/assessment-relationships.json",JSON.stringify({questions:questionRows,placements:placementRows,occurrences:occurrenceRows,summary:assessmentRelationships},null,2)+"\n");
writeFileSync("qa-output/h446-revision-readiness/visual-relationships.json",JSON.stringify({records:visualRows,repeated_fingerprints:[...fingerprintGroups.entries()].filter(([,ids])=>ids.length>1).map(([fingerprint,asset_ids])=>({fingerprint,asset_ids})),summary:visualRelationships},null,2)+"\n");
console.log("H446_DATABASE_COVERAGE "+JSON.stringify(summary));
assert.equal(defects.length,0);
assert.deepEqual(assessmentIssues,[]);
assert.deepEqual(visualIssues,[]);
