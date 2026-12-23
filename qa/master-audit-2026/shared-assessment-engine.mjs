import assert from "node:assert/strict";
import fs from "node:fs";
import {responseIndex,resolveResponse,buildResponseStages,variantMarkup,loadCanonicalResponse,normalizeQuestion,displayMarkScheme} from "../../assets/rhs-youdo/assessment-response-engine.mjs";
import {fingerprint} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
const read=p=>fs.readFileSync(p,"utf8"),json=p=>JSON.parse(read(p));
const data=json("data/database/assessment-response-variants.json"),index=responseIndex(data);
assert.equal(index.size,509);assert.equal(data.groups.flatMap(g=>g.variants).length,12);
assert.ok(!fs.existsSync("qa/assessment-response-variants/variants.json"),"Duplicate pilot source");
for(const g of data.groups){
 const src=g.canonical_source;
 const loaded=await loadCanonicalResponse(index,g.question_id,p=>read(p.slice(1)));
 let record,config;
 if(src.kind==="original_lesson"){
  const entry=json(src.path).records.find(e=>e.record_id===g.question_id);({record,config}=entry);
  const row=parseCurriculumCsv(read("data/database/you_do.csv"),["record_id","question_text","answer_text"]).find(r=>r.record_id===g.question_id);
  assert.equal(row.question_text,record.rhs_question_text);assert.equal(row.answer_text,record.rhs_verified_marking_rule);
 }else{
  record=parseCurriculumCsv(read(src.path),["rhs_question_id","model_student_answer","rhs_verified_marking_rule"]).find(r=>r.rhs_question_id===g.question_id);
  config=json(src.config)[g.question_id];
 }
 assert.deepEqual(loaded.record,record);assert.deepEqual(loaded.config,config);assert.ok(record&&config);assert.equal(fingerprint(record),g.canonical_fingerprint);
 const stages=buildResponseStages(record,config,index);assert.equal(stages.responses.length,1+g.variants.length);assert.equal(stages.scheme,record.rhs_verified_marking_rule);assert.equal(stages.displayScheme,displayMarkScheme(record));
 assert.throws(()=>resolveResponse(index,{...record,rhs_question_text:record.rhs_question_text+" changed"}),/source changed/);
 assert.throws(()=>resolveResponse(index,{...record,rhs_verified_marking_rule:"changed"}),/source changed/);
}
const record={rhs_question_id:"HISTORY-DEMO-001",marks:"4",rhs_question_text:"Explain one cause of a historical change.",model_student_answer:"Trade increased. This raised revenue.",rhs_verified_marking_rule:"Identify a cause and explain its consequence."};
const fixture={schema_version:2,policies:{history:{kind:"labels",heading:"Historical explanation",labels:[{key:"cause",short:"C",name:"Cause",tone:"point"},{key:"impact",short:"I",name:"Impact",tone:"explain"}]}},groups:[{question_id:record.rhs_question_id,canonical_fingerprint:fingerprint(record),framework:"history",criteria:["cause","impact"],variants:[{id:"alt",kind:"alternative_correct",answer:"Exports grew, increasing income.",evidence:[{criterion:"cause",anchor:"Exports grew"},{criterion:"impact",anchor:"increasing income"}],issues:[],review_status:"fixture"}]}]};
fixture.groups[0].canonical_source={kind:"question_record",path:"data/database/history-demo.json"};
const custom=responseIndex(fixture),cfg={fingerprint:fingerprint(record),canonical_evidence:[{criterion:"cause",anchor:"Trade increased"},{criterion:"impact",anchor:"raised revenue"}]};
const neutral={id:record.rhs_question_id,marks:4,question:record.rhs_question_text,model_answer:record.model_student_answer,marking_guidance:record.rhs_verified_marking_rule,annotation_config:cfg};
assert.deepEqual(normalizeQuestion(neutral),record);
const imported=await loadCanonicalResponse(custom,neutral.id,async p=>{assert.equal(p,"/data/database/history-demo.json");return JSON.stringify({records:[neutral]})});
const stages=buildResponseStages(imported.record,imported.config,custom);assert.equal(stages.responses.length,2);assert.match(stages.responses[0].html,/data-label="C"/);assert.match(stages.responses[1].html,/data-label="I"/);assert.equal(stages.scheme,record.rhs_verified_marking_rule);
const invalid=structuredClone(fixture);invalid.groups[0].variants[0].evidence[0].anchor="not in answer";assert.throws(()=>responseIndex(invalid),/anchor/);
const duplicate=structuredClone(fixture);duplicate.groups.push(duplicate.groups[0]);assert.throws(()=>responseIndex(duplicate),/Duplicate/);
const bad=structuredClone(fixture);bad.groups[0].variants[0].evidence[0].criterion="other";assert.throws(()=>responseIndex(bad),/criterion/);
const more=structuredClone(fixture);more.groups[0].variants.push({...more.groups[0].variants[0],id:"alt-2"});assert.equal(buildResponseStages(record,cfg,responseIndex(more)).responses.length,3);
console.log("Central question links and 12 variants validated; point, PEE, AO and custom history policy; stale source, invalid anchor, duplicate ID and unknown criterion rejected.");

const reviewRows=json("data/database/original-model-answer-candidates.json").records;
const duplicated=reviewRows.filter(m=>displayMarkScheme(m.record)!==m.record.rhs_verified_marking_rule);
assert.equal(duplicated.length,66);
for(const m of duplicated){const suffix=m.source_rule.split(" Marking: ")[1];assert.equal(displayMarkScheme(m.record),suffix.trim());assert.equal(m.record.rhs_verified_marking_rule,m.source_rule);}
const example=reviewRows.find(m=>m.record_id==="H446-288-YD-03").record;
assert.equal(displayMarkScheme(example),"One mark for the recipient's public key, one for the recipient's private key, one for the private key remaining secret.");
assert.equal(displayMarkScheme({...example,model_student_answer:"Different answer"}),example.rhs_verified_marking_rule);
assert.equal(displayMarkScheme({...example,marks:"4"}),example.rhs_verified_marking_rule);
assert.equal(displayMarkScheme({...example,rhs_verified_marking_rule:example.rhs_verified_marking_rule+" Marking: extra"}),example.rhs_verified_marking_rule+" Marking: extra");
console.log("66 exact repeated answer prefixes suppressed without changing canonical source; ambiguous formats preserved.");
