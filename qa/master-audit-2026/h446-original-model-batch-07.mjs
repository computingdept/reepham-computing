import assert from "node:assert/strict";
import fs from "node:fs";
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {responseIndex,loadCanonicalResponse,buildResponseStages} from "../../assets/rhs-youdo/assessment-response-engine.mjs";
const read=p=>fs.readFileSync(p.replace(/^\//,""),"utf8"),json=p=>JSON.parse(read(p));
const data=json("data/database/assessment-response-variants.json"),models=json("data/database/original-model-answer-candidates.json").records;
const rows=parseCurriculumCsv(read("data/database/you_do.csv"),["record_id","question_text","answer_text","marks_label"]);
const placements=json("data/database/h446-original-youdo-register.json").placements;
const index=responseIndex(data),pending=models.filter(r=>r.delivery_status==="teacher_preview_bound");
assert.equal(pending.length,52);let marks=0;
for(const candidate of pending){
 const id=candidate.record_id,source=rows.find(r=>r.record_id===id),placement=placements.find(p=>p.recordId===id),n=Number(candidate.record.marks);
 assert.ok(source&&placement,id);assert.equal(source.question_text,candidate.source_question);assert.equal(source.answer_text,candidate.source_rule);
 assert.equal(source.marks_label,n+" MARKS");assert.equal(placement.identity.marks_label,source.marks_label);
 const bound=data.bindings.filter(b=>b.question_id===id);assert.equal(bound.length,1);assert.equal(bound[0].layout,"credited_points");assert.equal(bound[0].activation,"teacher_preview");assert.equal(bound[0].expected_question_count,placement.cardCount);assert.equal(bound[0].question_index,placement.stage-1);
 assert.equal((source.answer_text.match(/\[1\]/g)||[]).length,n);
 const canonical=await loadCanonicalResponse(index,id,read),stages=buildResponseStages(canonical.record,canonical.config,index);
 assert.deepEqual(canonical.record,candidate.record);assert.equal(stages.scheme,source.answer_text);assert.equal(canonical.config.groups.length,n);
 marks+=n;
}
assert.equal(marks,154);console.log("52 earlier Year 12 model responses and 154 explicit point anchors validated; teacher-preview bindings verified.");
