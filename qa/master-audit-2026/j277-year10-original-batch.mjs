/* Read-only first-batch selection. Original lesson records only; never use
 * unapproved Year 10 exam-bank candidates or infer missing marking credits. */
import fs from "node:fs";
import assert from "node:assert/strict";
import {parseInventory} from "../../data/database/central-question-placements.mjs";
const rows=parseInventory(fs.readFileSync("data/database/you_do.csv","utf8"));
const year10=rows.filter(r=>r.course==="J277"&&Number(r.lesson_id)>=1&&Number(r.lesson_id)<=95&&r.record_type==="exam_question");
const ids=new Set();
const candidates=[],retain=[];
for(const r of year10){
 assert.ok(r.record_id&&!ids.has(r.record_id),"Duplicate original record");
 ids.add(r.record_id);
 const specialist=[r.question_code,r.answer_code,r.question_visuals,r.answer_visuals].some(x=>x!=="[]");
 const m=r.marks_label.match(/^(\d+) MARKS?$/i);
 const segments=r.answer_text.split("MODEL ANSWER · MARKING POINTS");
 const parts=segments.length===2?segments[1].trim().split(/\[1\]/):[];
 const explicit=!!m&&parts.length===Number(m[1])+1&&!parts.at(-1)?.trim()&&parts.slice(0,-1).every(p=>p.trim()&&!/\[\d+\]/.test(p));
 if(!specialist&&explicit){
  candidates.push({record_id:r.record_id,lesson_id:r.lesson_id,source_path:r.source_path,question_stage:r.question_stage,answer_stage:r.answer_stage,marks:Number(m[1])});
 }else retain.push({record_id:r.record_id,reason:specialist?"retain_specialist":"retain_existing_other_text"});
}
assert.equal(candidates.length+retain.length,year10.length);
const summary={exam_occurrences:year10.length,first_batch_candidates:candidates.length,candidate_lessons:new Set(candidates.map(r=>r.lesson_id)).size,retain_other_text:retain.filter(r=>r.reason==="retain_existing_other_text").length,retain_specialist:retain.filter(r=>r.reason==="retain_specialist").length};
assert.deepEqual(summary,{exam_occurrences:357,first_batch_candidates:128,candidate_lessons:80,retain_other_text:38,retain_specialist:191});
console.log(JSON.stringify(summary,null,2));
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({summary,candidates,retain},null,2)+"\n",{flag:"wx"});
