import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {projectJ277Retrieval} from "./central-j277-retrieval.mjs";
import {validReplacement} from "../../assets/h446-lesson/h446-do-now-q34.js";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8"),json=p=>JSON.parse(read(p));
const source=read("data/database/do_now.csv"),model=projectJ277Retrieval(source);
const original={q1:json("data/do-now/q1-published/j277.json"),q2:json("data/do-now/q2-published/j277.json"),q34:json("data/do-now/j277-q34-sources.json")};
for(const key of Object.keys(original))assert.deepEqual(model.banks[key].lessons,original[key].lessons,key+" published contract");
const legacy=json("lessons/j277/donow-bank-20261020.json");
const rows=parseCurriculumCsv(source,["course","question_id","lesson_id","question_number","answer","explanation"]).filter(r=>r.course==="J277");
for(const p of model.records){
 const r=rows.find(r=>r.question_id===p.id);
 if(p.status==="central_projected"&&p.slot>=3){
  const rep=p.projected.replacement;
  assert.ok(validReplacement(p.projected),p.id+" rejected by existing renderer");
  assert.equal(r.answer,rep.answer??rep.worked?.final?.value??"",p.id+" scalar answer");
  assert.equal(r.explanation,rep.worked?.final?.note??rep.explanation??"",p.id+" answer explanation");
 }else if(p.status!=="central_projected"){
  const old=legacy.lessons[p.lesson_id].questions[p.slot-1];
  assert.equal(r.question,old.question,p.id+" fallback question");
  assert.equal(r.answer,old.answer,p.id+" fallback answer");
 }
}
const counts={};for(const r of model.records)counts[r.status]=(counts[r.status]||0)+1;
assert.deepEqual(counts,{central_projected:593,authored_fallback:46,protected_legacy:17});
const structured=model.banks.q34.lessons["129"].q4.replacement.worked;
assert.equal(structured.final.tests.rows.length,3);assert.equal(structured.execution.length,20);
console.log(JSON.stringify({questions:model.records.length,counts,worked:rows.filter(r=>r.format==="worked_answer").length,publishedBankParity:true,existingRendererAccepted:true,structuredTestsRetained:true},null,2));

const register=parseCurriculumCsv(read("data/database/catchup.csv"),["course","lesson_id","stage","protected","preview_question_refs"]).filter(r=>r.course==="J277"&&r.stage==="do_now");
assert.equal(register.length,164);
const coverage={registered:0,protected:0,worked_pending:0,fallback:0};
for(const reg of register){
 const records=model.records.filter(p=>p.lesson_id===reg.lesson_id);
 assert.equal(records.length,4);
 const refs=reg.preview_question_refs?reg.preview_question_refs.split(";"):[];
 for(const p of records){
  if(reg.protected!=="no"){coverage.protected++;continue;}
  if(refs.includes(p.id)){
   const row=rows.find(r=>r.question_id===p.id);
   assert.ok(p.slot===1||p.slot===2||p.slot===3&&p.format==="constructed_response"&&!row.question_code&&!row.question_resources_json&&!row.worked_answer_json,p.id+" Learn format");
   coverage.registered++;
  }else if(p.format==="worked_answer")coverage.worked_pending++;
  else {assert.equal(p.format,"authored_fallback",p.id);coverage.fallback++;}
 }
}
assert.deepEqual(coverage,{registered:389,protected:36,worked_pending:180,fallback:51});
console.log("J277_LEARN_RETRIEVAL_COVERAGE "+JSON.stringify(coverage));
