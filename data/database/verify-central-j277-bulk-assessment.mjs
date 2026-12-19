/* Audit all existing You Do capture records against explicit assessment
 * owners and approval states. Never substitute candidates for live questions. */
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8"),json=p=>JSON.parse(read(p));
const capture=parseCurriculumCsv(read("data/database/you_do.csv"),["course","record_id","lesson_id","record_type","mapping_status","question_text","answer_text","source_path"]).filter(r=>r.course==="J277");
const bank=parseCurriculumCsv(read("data/exam-questions/j277-rhs-practice-drafts.csv"),["rhs_question_id","marks","ocr_reference","rhs_question_text","rhs_verified_answer_points","rhs_verified_marking_rule","model_student_answer","visual_status"]);
const points=json("data/exam-questions/exam-feedback-pilot.json"),bands=json("data/exam-questions/banded-response-preview.json");
const master=json("lessons/j277/code-first-master-20261021.json").lessons;
const mapping=json("data/exam-questions/j277-youdo-lesson-map.json");
const byId=new Map(bank.map(r=>[r.rhs_question_id,r]));
assert.equal(byId.size,225);
assert.equal(capture.length,775);assert.equal(new Set(capture.map(r=>r.record_id)).size,775);
assert.equal(mapping.lessons.length,164);assert.equal(Object.keys(master).length,154);
const counts={},placements={earlier:{},additional:{}},records=[],additionalIds=[];
for(const l of mapping.lessons){
 const id=l.lesson_id,rows=capture.filter(r=>r.lesson_id===id);
 assert.ok(rows.length,id+" missing live capture");
 assert.equal(l.teacher_approved,false);assert.equal(l.published_bank_override_enabled,false);
 for(const row of rows)counts[row.record_type]=(counts[row.record_type]||0)+1;
 const candidates=[];
 for(const [kind,slots] of [["earlier",l.exam_questions],["additional",l.additional_exam_practice||[]]]){
  for(const [i,q] of slots.entries()){
   const r=byId.get(q.rhs_question_id);
   assert.ok(r,id+" unknown bank question");
   assert.equal(Number(r.marks),q.marks,id+" mark tariff");
   assert.equal(r.ocr_reference,q.ocr_reference,id+" OCR provenance");
   assert.equal(q.editorial_status,"candidate_pending_final_approval");
   assert.ok(!(points[q.rhs_question_id]&&bands[q.rhs_question_id]),"Conflicting marking adapters");
   const scheme=points[q.rhs_question_id]?"point":bands[q.rhs_question_id]?"banded":"bank_only";
   placements[kind][scheme]=(placements[kind][scheme]||0)+1;
   candidates.push({question_id:q.rhs_question_id,placement:kind,slot:i+1,marks:q.marks,scheme,visual:q.visual_decision??q.visual?.decision??null,approval:"candidate_only"});
   if(kind==="additional")additionalIds.push(q.rhs_question_id);
  }
 }
 const code=master[l.code_first_master_entry];
 if(code){
  assert.equal(code.lesson,id);
  assert.ok(["task","starter","model","expected"].every(k=>typeof code[k]==="string"&&code[k].trim()),id+" incomplete Code First owner");
 }
 records.push({lesson_id:id,liveCaptures:rows.map(r=>({record_id:r.record_id,record_type:r.record_type,mapping_status:r.mapping_status,source_path:r.source_path})),codeFirstOwner:code?{path:"lessons/j277/code-first-master-20261021.json",key:l.code_first_master_entry}:null,candidates});
}
assert.deepEqual(placements,{earlier:{bank_only:21,point:51},additional:{point:148,bank_only:73,banded:4}});
assert.equal(additionalIds.length,225);assert.equal(new Set(additionalIds).size,225);
assert.deepEqual(new Set(additionalIds),new Set(byId.keys()));
const report={scope:"existing_owner_reconciliation_only",counts,placements,records,activation:false};
mkdirSync("qa-output/central-native",{recursive:true});
writeFileSync("qa-output/central-native/j277-bulk-assessment-report.json",JSON.stringify(report,null,2)+"\n");
console.log("J277_ASSESSMENT_BULK_SUMMARY "+JSON.stringify({captures:capture.length,lessons:records.length,codeFirstOwners:Object.keys(master).length,bank:bank.length,counts,placements,activation:false}));
