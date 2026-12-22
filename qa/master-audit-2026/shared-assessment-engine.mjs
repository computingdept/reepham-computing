import assert from "node:assert/strict";
import fs from "node:fs";
import {responseIndex,resolveResponse,buildResponseStages,variantMarkup} from "../../assets/rhs-youdo/assessment-response-engine.mjs";
import {fingerprint} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
const read=p=>fs.readFileSync(p,"utf8"),json=p=>JSON.parse(read(p));
const data=json("data/database/assessment-response-variants.json"),index=responseIndex(data);
assert.equal(index.size,3);assert.equal(data.groups.flatMap(g=>g.variants).length,9);
assert.ok(!fs.existsSync("qa/assessment-response-variants/variants.json"),"Duplicate pilot source");
for(const g of data.groups){
 const src=g.canonical_source;
 let record,config;
 if(src.kind==="original_lesson"){
  const entry=json(src.path).records.find(e=>e.record_id===g.question_id);({record,config}=entry);
  const row=parseCurriculumCsv(read("data/database/you_do.csv"),["record_id","question_text","answer_text"]).find(r=>r.record_id===g.question_id);
  assert.equal(row.question_text,record.rhs_question_text);assert.equal(row.answer_text,record.rhs_verified_marking_rule);
 }else{
  record=parseCurriculumCsv(read(src.path),["rhs_question_id","model_student_answer","rhs_verified_marking_rule"]).find(r=>r.rhs_question_id===g.question_id);
  config=json(src.config)[g.question_id];
 }
 assert.ok(record&&config);assert.equal(fingerprint(record),g.canonical_fingerprint);
 const stages=buildResponseStages(record,config,index);assert.equal(stages.responses.length,4);assert.equal(stages.scheme,record.rhs_verified_marking_rule);
 assert.throws(()=>resolveResponse(index,{...record,rhs_question_text:record.rhs_question_text+" changed"}),/source changed/);
 assert.throws(()=>resolveResponse(index,{...record,rhs_verified_marking_rule:"changed"}),/source changed/);
}
const record={rhs_question_id:"HISTORY-DEMO-001",marks:"4",rhs_question_text:"Explain one cause of a historical change.",model_student_answer:"Trade increased. This raised revenue.",rhs_verified_marking_rule:"Identify a cause and explain its consequence."};
const fixture={schema_version:2,policies:{history:{kind:"labels",heading:"Historical explanation",labels:[{key:"cause",short:"C",name:"Cause",tone:"point"},{key:"impact",short:"I",name:"Impact",tone:"explain"}]}},groups:[{question_id:record.rhs_question_id,canonical_fingerprint:fingerprint(record),framework:"history",criteria:["cause","impact"],variants:[{id:"alt",kind:"alternative_correct",answer:"Exports grew, increasing income.",evidence:[{criterion:"cause",anchor:"Exports grew"},{criterion:"impact",anchor:"increasing income"}],issues:[],review_status:"fixture"}]}]};
const custom=responseIndex(fixture),cfg={fingerprint:fingerprint(record),canonical_evidence:[{criterion:"cause",anchor:"Trade increased"},{criterion:"impact",anchor:"raised revenue"}]};
const stages=buildResponseStages(record,cfg,custom);assert.equal(stages.responses.length,2);assert.match(stages.responses[0].html,/data-label="C"/);assert.match(stages.responses[1].html,/data-label="I"/);assert.equal(stages.scheme,record.rhs_verified_marking_rule);
const invalid=structuredClone(fixture);invalid.groups[0].variants[0].evidence[0].anchor="not in answer";assert.throws(()=>responseIndex(invalid),/anchor/);
const duplicate=structuredClone(fixture);duplicate.groups.push(duplicate.groups[0]);assert.throws(()=>responseIndex(duplicate),/Duplicate/);
const bad=structuredClone(fixture);bad.groups[0].variants[0].evidence[0].criterion="other";assert.throws(()=>responseIndex(bad),/criterion/);
console.log("Central question links and 9 existing variants validated; point, PEE, AO and custom history policy; stale source, invalid anchor, duplicate ID and unknown criterion rejected.");
