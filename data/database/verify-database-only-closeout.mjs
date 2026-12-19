/* Derive final dependency worklist from validated offline reports. Never activate a renderer. */
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const root="qa-output/central-database-only/",json=p=>JSON.parse(read(root+p));
const relational=json("relationship-report.json"),assessment=json("assessment-owner-report.json"),examples=json("example-owner-report.json"),learn=json("learn-print-source-report.json");
const lessons=parseCurriculumCsv(read("data/database/lessons.csv"),["course","lesson_id","route_status"]);
const rows=parseCurriculumCsv(read("data/database/catchup.csv"),["course","lesson_id","stage_order","stage","protected","review_status","preview_question_refs","preview_objective_orders","preview_knowledge_orders","preview_vocabulary_pool_orders","preview_worked_example_legacy_ref","authored_exact_knowledge_map","authored_exact_vocabulary_map"]);
const qrefs=assessment.retrievalRefs,owners=examples.examples;
const courseId=r=>r.course+":"+r.lesson_id;
const grouped=(a,fn)=>{const m=new Map();for(const r of a){const k=fn(r);if(!m.has(k))m.set(k,[]);m.get(k).push(r);}return m;};
const byLesson=grouped(rows,courseId),byRetrieval=grouped(qrefs,courseId),byOwners=grouped(owners,courseId),byOccurrence=grouped(assessment.occurrences,r=>r.course_id+":"+r.lesson_id),byPlacement=grouped(assessment.placements,courseId);
const visualByLesson=grouped(examples.visualOwners,courseId);
const learnById=new Map(learn.records.map(r=>[r.id,r]));
const split=s=>(s||"").split(";").filter(Boolean);
const recordList=lessons.map(l=>{
 const k=courseId(l),id=l.course.toLowerCase()+"-"+l.lesson_id,stages=byLesson.get(k)||[],learning=stages.find(r=>r.stage==="i_do"),lr=learnById.get(id),selected=lr?.review_export?.retrieval_refs||[],retrieval=byRetrieval.get(k)||[],occurrences=byOccurrence.get(k)||[],visuals=visualByLesson.get(k)||[],models=byOwners.get(k)||[];
 assert.equal(Boolean(stages.length),Boolean(lr),"Learn route identity mismatch "+k);
 const protectedRoute=lr?.protected===true,eligible=Boolean(lr?.review_export);
 return {course:l.course,lesson_id:l.lesson_id,route_status:l.route_status,
 classroom:{status:l.route_status==="protected_nea"?"protected_nea":l.course==="J277"&&l.lesson_id==="155"?"scoped_opt_in_pilot_only":"default_whole_lesson_database_consumption_not_verified",worked_example_groups:models.length,protected_example_groups:models.filter(r=>r.status==="protected").length,linked_visual_ids:visuals.filter(r=>r.owner_path).map(r=>r.asset_id),retained_inline_runtime_visual_ids:visuals.filter(r=>!r.owner_path&&!r.linked_asset).map(r=>r.asset_id),assessment_placement_ids:(byPlacement.get(k)||[]).map(r=>r.placement_id),unresolved_capture_ids:occurrences.filter(r=>r.status==="unresolved_inventory_occurrence").map(r=>r.record_id)},
 learn:{status:!lr?"out_of_scope":protectedRoute?"protected_existing":"verified_preview_selection_only",central_retrieval_ids:selected,other_retrieval_ids:retrieval.filter(r=>!selected.includes(r.id)).map(r=>r.id),objective_orders:eligible?split(learning.preview_objective_orders):[],knowledge_orders:eligible?split(learning.preview_knowledge_orders):[],vocabulary_pool_orders:eligible?split(learning.preview_vocabulary_pool_orders):[],authored_knowledge_refs:eligible?split(learning.authored_exact_knowledge_map):[],authored_vocabulary_refs:eligible?split(learning.authored_exact_vocabulary_map):[],legacy_worked_example:learning?.preview_worked_example_legacy_ref||null,existing_source_paths:lr?.learn_sources.map(r=>r.path)||[],stage_review_statuses:stages.map(r=>[r.stage,r.review_status]),unverified:"Complete live parity and remaining independent practice/mastery selectors"},
 print:{status:!lr?"out_of_scope":protectedRoute?"protected_existing":eligible?"review_source_export_verified":"retain_existing",catalogue_paths:Object.values(lr?.print_catalogue?.editions||{}).map(p=>p.path),published_pdf_parity:"not_verified"}
 };
});
assert.equal(recordList.length,484);
assert.equal(recordList.filter(r=>r.learn.status==="verified_preview_selection_only").length,453);
assert.equal(recordList.filter(r=>r.learn.status==="protected_existing").length,11);
assert.equal(recordList.filter(r=>r.learn.status==="out_of_scope").length,20);
const counts={classroomRoutes:484,learnRoutes:464,learnPreviewRoutes:453,protectedLearnRoutes:11,explicitCentralLearnRetrieval:1215,eligibleLearnRetrievalSlots:453*4,remainingEligibleLearnRetrievalSlots:453*4-1215,retainedLegacyIds:231,unresolvedExamCaptureOccurrences:assessment.summary.inventory.unresolved_inventory_occurrence,bankMarkingReview:assessment.summary.schemes.unclassified,unverifiedInlineRuntimeOwners:examples.summary.inlineOrRuntimeVisuals,missingPrintCatalogueEntries:learn.counts.catalogueWithoutEntry,liveReleaseApproved:false};
assert.equal(learn.counts.registeredRetrievalRefs,counts.explicitCentralLearnRetrieval);
assert.equal(recordList.flatMap(r=>r.learn.central_retrieval_ids).length,counts.explicitCentralLearnRetrieval);
const report={scope:"read-only closeout worklist, not a release gate passed for live delivery",baselineValidationRun:50527028616,counts,lessons:recordList,moderation:relational.exceptions,exampleExceptions:examples.exceptions,printExceptions:learn.exceptions,unplacedBankIds:assessment.unplacedInExtractedScope,revision:"excluded"};
writeFileSync(root+"integration-worklist.json",JSON.stringify(report,null,2)+"\n");
console.log("DATABASE_ONLY_CLOSEOUT "+JSON.stringify(counts));
