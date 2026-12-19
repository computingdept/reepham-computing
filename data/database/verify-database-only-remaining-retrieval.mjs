/* Verify remaining retrieval references against existing source and exported Learn config. */
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8"),json=p=>JSON.parse(read(p));
const register=json("data/database/database-only-remaining-retrieval-register.json");
const retrieval=parseCurriculumCsv(read("data/database/do_now.csv"),["question_id","course","lesson_id","question_number","format","source_status","source_record_json","legacy_record_json"]);
const catchup=parseCurriculumCsv(read("data/database/catchup.csv"),["course","lesson_id","stage","protected","preview_question_refs"]);
const map=new Map(retrieval.map(r=>[r.question_id,r]));
const selections=new Map(catchup.filter(r=>r.stage==="do_now").map(r=>[r.course+":"+r.lesson_id,r]));
const outstanding=retrieval.filter(r=>{const s=selections.get(r.course+":"+r.lesson_id);return s?.protected==="no"&&!s.preview_question_refs.split(";").includes(r.question_id);});
assert.deepEqual(register.records.map(r=>r.question_id),outstanding.map(r=>r.question_id));
assert.equal(new Set(register.records.map(r=>r.question_id)).size,597);
const clean=s=>typeof s==="string"?s.replace(/\s+/g," ").trim():null;
const cfgs=new Map(),report=[];
for(const item of register.records){
 const r=map.get(item.question_id),id=item.course.toLowerCase()+"-"+item.lesson_id;
 assert.ok(r&&r.course===item.course&&r.lesson_id===item.lesson_id&&Number(r.question_number)===item.slot&&r.format===item.format&&r.source_status===item.source_status);
 assert.ok(r[item.snapshot_field]&&JSON.parse(r[item.snapshot_field]));
 assert.equal(item.status,"record_identity_verified_delivery_not_approved");
 assert.equal(item.source_ref.key,r.question_id);
 if(!cfgs.has(id))cfgs.set(id,json("build/database-only-print-source/"+id+".json"));
 const cfg=cfgs.get(id),q=cfg.stages[0].questions[item.slot-1],a=cfg.stages[0].answers[item.slot-1];
 assert.ok(q&&a&&q.id===a.id);
 const promptExact=clean(q.prompt)!==null&&clean(q.prompt)===clean(r.question);
 const answerExact=clean(a.answer)!==null&&clean(a.answer)===clean(r.answer);
 const legacyId=q.source_question_id===r.question_id;
 const safeQ3=item.slot===3&&r.format==="constructed_response"&&r.source_status==="reviewed_replacement_conditional"&&!r.question_resources_json&&!r.question_code&&!r.worked_answer_json&&r.answer.trim();
 assert.ok(!safeQ3,"Existing renderer-compatible missing Q3: "+r.question_id);
 report.push({...item,legacyId,promptExact,answerExact,existingInteraction:q.kind,workedStructure:Boolean(r.worked_answer_json),relationship:promptExact&&answerExact?"exact_prompt_answer_candidate_preserve_existing_interaction":legacyId?"legacy_identity_only_not_content_parity":"retained_slot_content_not_matched"});
}
const summary={total:report.length,exactPromptAndAnswer:report.filter(r=>r.promptExact&&r.answerExact).length,legacyId:report.filter(r=>r.legacyId).length,existingRendererCompatibleUnselectedQ3:0,activationChanged:false,groups:register.counts};
writeFileSync("qa-output/central-database-only/remaining-retrieval-report.json",JSON.stringify({summary,records:report},null,2)+"\n");
console.log("DATABASE_ONLY_REMAINING_RETRIEVAL "+JSON.stringify(summary));
