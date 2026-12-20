/* Run from a checkout: node data/database/verify-central-question-read-model.mjs
 * Pinned baseline counts are a regression gate, not a release approval.
 */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createQuestionReadModel,readApprovedOriginals} from "./central-question-read-model.mjs";
import {parseBank} from "../../assets/rhs-youdo/student-answer-pilot.mjs";
import {fingerprint,groupModel} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";

export function validate(inputs) {
  const model=createQuestionReadModel(inputs);
  const all=model.listQuestions(), bank=all.filter(e=>e.question.origin_kind==="rhs_practice");
  assert.equal(bank.length,635);assert.equal(all.length,640);
  assert.equal(model.listQuestions("J277").length,225);
  assert.equal(model.listQuestions("H446").length,415);
  assert.equal(new Set(all.map(e=>e.question.question_id)).size,640);
  assert.equal(new Set(all.flatMap(e=>e.answers.map(a=>a.answer_id))).size,655);
  for (const source of inputs.banks) for(const [id,row] of parseBank(source.text)) {
    const e=model.getQuestion(id);
    assert.deepEqual(e.renderer_record,row);
    assert.equal(e.question.course_id,source.course_id);
    assert.equal(row.paper.split("/")[0],source.course_id);
    assert.equal(e.question.owner_ref.sha,source.sha);
    assert.equal(e.version.fingerprint,fingerprint(row));
    assert.equal(e.version.prompt,row.rhs_question_text);
    assert.equal(e.marking_scheme.rule,row.rhs_verified_marking_rule);
    assert.equal(e.marking_scheme.max_marks,Number(row.marks));
    assert.equal(e.answers[0].content,row.model_student_answer);
    assert.equal(e.answers.filter(a=>a.role==="primary").length,1);
    assert.equal(model.getVersion(e.version.version_id),e);
    assert.equal(e.question.release_state,"not_assessed_by_adapter");
    assert.ok(Object.isFrozen(e.renderer_record)&&Object.isFrozen(e.answers)&&Object.isFrozen(e.answers[0]));
    if(e.answers[0].annotation)assert.ok(Object.isFrozen(e.answers[0].annotation.config));
  }
  const count=kind=>bank.filter(e=>e.marking_scheme.scheme_type===kind).length;
  assert.equal(count("point"),382);assert.equal(count("banded"),34);
  assert.equal(count("unclassified"),219);
  assert.equal(bank.filter(e=>e.feedback).length,446);

  // The twenty-one added H446 preview configurations are tied to unchanged answer
  // fingerprints and unique mark anchors. No bank wording or tariff changes.
  for(const id of ["011","102","186","187","194","273","347","351","359","019","023","079","101","103","104","272","349","150","164","290","400"].map(n=>"RHS-H446-"+n)){
    const e=model.getQuestion(id);
    assert.equal(e.marking_scheme.scheme_type,"point");
    assert.equal(e.renderer_record.visual_status,"not_required");
    const grouped=groupModel(e.renderer_record,e.answers[0].annotation.config);
    assert.equal(grouped.groups.filter(g=>g.credited).length,e.version.max_marks);
    assert.equal(grouped.answer,e.answers[0].content);
  }
  const alts=bank.flatMap(e=>e.answers.slice(1));
  assert.equal(alts.length,15);
  for (const a of alts) {
    const record=model.getVersion(a.version_id).renderer_record;
    assert.equal(a.source_record.primary_fingerprint,fingerprint(record));
    assert.equal(a.content,a.source_record.answer??a.source_record.code);
    assert.equal(groupModel({...record,model_student_answer:a.content},a.annotation.config).max,Number(record.marks));
  }
  const original=model.getQuestion("H446-070-YD-01");
  assert.equal(original.original_lesson_id,"070");
  assert.equal(original.question.origin_kind,"original_teaching_question");
  assert.equal(original.question.owner_ref.path,"lessons/h446/lesson-070/index.html");
  assert.equal(original.source_references.length,0);assert.equal(original.feedback,null);
  assert.equal(original.version.max_marks,3);assert.equal(original.version.fingerprint,"57fabbbe");
  assert.equal(original.answers[0].annotation.config.groups.length,3);
  assert.equal(model.getQuestion("unknown"),null);assert.equal(model.getVersion("unknown"),null);
  assert.throws(()=>{original.answers[0].content="changed";},TypeError);
  assert.throws(()=>createQuestionReadModel({...inputs,banks:[...inputs.banks,inputs.banks[0]]}),/duplicate/);
  const first=Object.keys(inputs.points.records)[0];
  assert.throws(()=>createQuestionReadModel({...inputs,points:{...inputs.points,records:{...inputs.points.records,UNKNOWN:inputs.points.records[first]}}}),/point link/);
  assert.throws(()=>createQuestionReadModel({...inputs,points:{...inputs.points,records:{...inputs.points.records,[first]:{...inputs.points.records[first],fingerprint:"stale"}}}}),/changed/);
  assert.throws(()=>createQuestionReadModel({...inputs,bands:{...inputs.bands,records:{...inputs.bands.records,[first]:{}}}}),/conflicting/);
  const alternative=Object.keys(inputs.alternatives.records)[0];
  assert.throws(()=>createQuestionReadModel({...inputs,alternatives:{...inputs.alternatives,records:{...inputs.alternatives.records,[alternative]:inputs.alternatives.records[alternative].map(a=>({...a,primary_fingerprint:"stale"}))}}}),/Rejected alternatives/);
  assert.throws(()=>createQuestionReadModel({...inputs,banks:inputs.banks.map((b,i)=>i?b:{...b,sha:""})}),/snapshot/);
  // Source mutations cannot change an already-constructed view.
  const copied=JSON.parse(JSON.stringify(inputs));
  const isolated=createQuestionReadModel(copied);
  const before=isolated.getQuestion(first).answers[0].annotation.config.fingerprint;
  copied.points.records[first].fingerprint="tampered";
  assert.equal(isolated.getQuestion(first).answers[0].annotation.config.fingerprint,before);
  return {bankQuestions:635,originalQuestions:5,primaryAnswers:640,alternatives:15,
    pointBankQuestions:382,bandedBankQuestions:34,unclassifiedBankQuestions:219,
    eligibleExistingFeedback:446,negativeChecks:7,sourceMutationIsolation:true};
}

function readSource(path) {
  const bytes=readFileSync(new URL("../../"+path,import.meta.url));
  const sha=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
  return {path,sha,text:bytes.toString("utf8")};
}
function linked(path) {const src=readSource(path);return {...src,records:JSON.parse(src.text)};}
const base="data/exam-questions/";
const banks=[{...readSource(base+"j277-rhs-practice-drafts.csv"),course_id:"J277"},
  {...readSource(base+"h446-rhs-practice-drafts.csv"),course_id:"H446"}];
const inputs={banks,points:linked(base+"exam-feedback-pilot.json"),bands:linked(base+"banded-response-preview.json"),
  alternatives:linked(base+"alternative-programming-solutions.json"),
  originals:readApprovedOriginals(readSource("data/database/you_do.csv"))};
console.log(JSON.stringify(validate(inputs),null,2));
