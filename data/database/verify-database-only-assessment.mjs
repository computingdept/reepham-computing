/* Offline assessment identity report, reusing existing validated source models.
 * No answer moderation, no renderer edits, no new content owner or activation. */
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
import {createQuestionReadModel,readApprovedOriginals} from "./central-question-read-model.mjs";
import {extractExistingPlacements,createPlacementIndex} from "./central-question-placements.mjs";
const read=path=>{const b=readFileSync(new URL("../../"+path,import.meta.url));return {path,sha:createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),text:b.toString("utf8")};};
const linked=path=>{const s=read(path);return {...s,records:JSON.parse(s.text)};};
const base="data/exam-questions/",inventory=read("data/database/you_do.csv"),lessons=read("data/database/lessons.csv");
const model=createQuestionReadModel({banks:[{...read(base+"j277-rhs-practice-drafts.csv"),course_id:"J277"},{...read(base+"h446-rhs-practice-drafts.csv"),course_id:"H446"}],points:linked(base+"exam-feedback-pilot.json"),bands:linked(base+"banded-response-preview.json"),alternatives:linked(base+"alternative-programming-solutions.json"),originals:readApprovedOriginals(inventory)});
const existing=extractExistingPlacements({inventory,j277Map:read(base+"j277-youdo-lesson-map.json"),j277Controller:read("assets/j277/year11-bank-preview.js"),h446Controller:read("assets/h446-y13/h446-you-do.js")});
const idx=createPlacementIndex({model,lessons,inventory,...existing});
const questions=model.listQuestions().map(e=>({question_id:e.question.question_id,course:e.question.course_id,origin_kind:e.question.origin_kind,owner:e.question.owner_ref,version_id:e.version.version_id,fingerprint:e.version.fingerprint,max_marks:e.version.max_marks,scheme_id:e.marking_scheme.scheme_id,scheme_type:e.marking_scheme.scheme_type,answers:e.answers.map(a=>({answer_id:a.answer_id,role:a.role,source:a.source,annotation:a.annotation?{kind:a.annotation.kind,source:a.annotation.source}:null})),ocr_provenance:e.source_references,spec_references:e.spec_references,release_state:e.question.release_state}));
const placements=idx.listPlacements().map(p=>({placement_id:p.placement_id,course:p.course_id,lesson_id:p.lesson_id,question_id:p.question_id,version_id:p.version_id,variant:p.variant,state:p.state,source:p.source,selector:p.selector,controller_eligibility:p.controller_eligibility??null,release_state:p.release_state}));
const occurrences=idx.listInventory();
const bankIds=new Set(questions.filter(q=>q.origin_kind==="rhs_practice").map(q=>q.question_id)),placedIds=new Set(placements.map(p=>p.question_id));
const unplaced=[...bankIds].filter(id=>!placedIds.has(id));
const retrieval=parseCurriculumCsv(read("data/database/do_now.csv").text,["course","lesson_id","question_id","question_number","format","source_refs_json","source_path","source_record_json","mapping_review_status","candidate_spec_points_json"]);
const retrievalRefs=retrieval.map(r=>{
 const sourceField=r.source_record_json?"source_record_json":"legacy_record_json";
 if(sourceField==="legacy_record_json")assert.ok(r.source_status==="protected_legacy_snapshot"&&r.format==="authored_fallback"&&r.legacy_record_json,"Unexpected missing current snapshot "+r.question_id);
 const sourceRecord=JSON.parse(r[sourceField]);
 assert.ok(sourceRecord&&typeof sourceRecord==="object"&&!Array.isArray(sourceRecord),"Invalid source snapshot "+r.question_id);
 const refs=JSON.parse(r.source_refs_json||"[]"),spec=JSON.parse(r.candidate_spec_points_json||"[]");
 assert.ok(Array.isArray(refs)&&Array.isArray(spec),"Invalid source/spec refs "+r.question_id);
 return {id:r.question_id,course:r.course,lesson_id:r.lesson_id,format:r.format,source_path:r.source_path,source_record_field:sourceField,source_refs:refs,candidate_spec_points:spec,mapping_review_status:r.mapping_review_status,scope:"stored_source_relationship_not_semantic_approval"};
});
const by=(a,field)=>a.reduce((n,r)=>(n[r[field]]=(n[r[field]]||0)+1,n),{});
assert.equal(questions.length,640);assert.equal(bankIds.size,635);assert.equal(new Set(questions.flatMap(q=>q.answers.map(a=>a.answer_id))).size,655);
assert.equal(retrievalRefs.length,1856);assert.equal(new Set(retrievalRefs.map(r=>r.id)).size,1856);
assert.equal(occurrences.length,1847);assert.equal(placements.length,484);
assert.equal(questions.filter(q=>q.origin_kind==="rhs_practice"&&q.scheme_type==="unclassified").length,240);
const summary={protectedLegacySnapshots:retrievalRefs.filter(r=>r.source_record_field==="legacy_record_json").length,retrievalRecords:retrievalRefs.length,retrievalFormats:by(retrievalRefs,"format"),bankQuestions:bankIds.size,originalQuestions:questions.length-bankIds.size,primaryAnswers:questions.length,alternatives:questions.flatMap(q=>q.answers).filter(a=>a.role==="alternative").length,schemes:by(questions.filter(q=>q.origin_kind==="rhs_practice"),"scheme_type"),placements:by(placements,"variant"),inventory:by(occurrences,"status"),unplacedInExtractedScope:unplaced.length,releaseChanged:false};
mkdirSync("qa-output/central-database-only",{recursive:true});
writeFileSync("qa-output/central-database-only/assessment-owner-report.json",JSON.stringify({summary,questions,placements,occurrences,retrievalRefs,unplacedInExtractedScope:unplaced},null,2)+"\n");
console.log("DATABASE_ONLY_ASSESSMENT "+JSON.stringify(summary));
