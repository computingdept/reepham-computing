import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseBank} from "../../assets/rhs-youdo/student-answer-pilot.mjs";
import {prepareBulkJ277Assessment,openBulkJ277Assessment} from "./central-j277-bulk-assessment.mjs";
import {assessmentPaths,assessmentSnapshot} from "./central-assessment-delivery.mjs";
import {listAnswerChoices,renderDetached} from "./central-question-renderers.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const source=p=>assessmentSnapshot(p,read(p));
const [bank,map]=await Promise.all([source(assessmentPaths.bank),source(assessmentPaths.placement)]);
async function linked(path){
 const s=await source(path);
 return {...s,records:Object.fromEntries(Object.entries(JSON.parse(s.text)).filter(([id])=>id.startsWith("RHS-J277-")))};
}
const [points,bands,alternatives]=await Promise.all([linked(assessmentPaths.points),linked(assessmentPaths.bands),linked("data/exam-questions/alternative-programming-solutions.json")]);
const bare=await openBulkJ277Assessment(bank.text,map.text);
const full=prepareBulkJ277Assessment(bank,map,{points,bands,alternatives});
const original=parseBank(bank.text);
assert.deepEqual(bare.rendererRecords(),original);
assert.deepEqual(full.rendererRecords(),original);
const counts={point:0,banded:0,unclassified:0},allocated=new Set();let additional=0,earlier=0,alternativeCount=0;
for(const l of JSON.parse(map.text).lessons){
 for(const variant of ["earlier","additional"]){
  const slots=variant==="earlier"?l.exam_questions:l.additional_exam_practice??[];
  const selection=full.select(l.lesson_id,variant);
  assert.deepEqual(selection.map(s=>s.question_id),slots.map(s=>s.rhs_question_id));
  for(const [i,s] of selection.entries()){
   assert.equal(s.state,"candidate_only");
   assert.equal(s.marks,slots[i].marks);
   assert.deepEqual(s.question.renderer_record,original.get(s.question_id));
   if(variant==="earlier"){earlier++;continue;}
   additional++;allocated.add(s.question_id);
   counts[s.question.marking_scheme.scheme_type]++;
   alternativeCount+=listAnswerChoices(full.model,s.question_id).length-1;
  }
 }
}
assert.equal(additional,225);assert.equal(allocated.size,225);assert.equal(earlier,72);
assert.deepEqual(counts,{point:148,banded:4,unclassified:73});assert.equal(alternativeCount,12);
assert.equal((renderDetached(full.model,"RHS-J277-082",{mode:"point"}).match(/class="rhs-award-tick"/g)||[]).length,4);
const banded=renderDetached(full.model,"RHS-J277-130",{mode:"banded"});
assert.ok(banded.includes("rhs-band-teaching-legend")&&!banded.includes("rhs-award-tick"));
const target="RHS-J277-129",phrase="A business uses encryption and disk defragmentation utilities.";
assert.ok(bank.text.includes(phrase));
const changed=await openBulkJ277Assessment(bank.text.replace(phrase,"TEST ONLY: "+phrase),map.text);
for(const [id,r] of original){
 const expected=id===target?{...r,rhs_question_text:r.rhs_question_text.replace(phrase,"TEST ONLY: "+phrase)}:r;
 assert.deepEqual(changed.rendererRecords().get(id),expected,id+" isolated mutation");
}
assert.equal(changed.select("140").find(s=>s.question_id===target).question.version.prompt,"TEST ONLY: "+original.get(target).rhs_question_text);
const bad=JSON.parse(map.text);bad.lessons.find(l=>l.lesson_id==="155").additional_exam_practice[0].marks++;
assert.throws(()=>prepareBulkJ277Assessment(bank,{...map,text:JSON.stringify(bad)}),/Invalid candidate/);
console.log("J277_ASSESSMENT_SELECTION "+JSON.stringify({additional,earlier,counts,alternativeCount,allRecordsExact:true,sourceMutationIsolated:true,approvalChanged:false}));
