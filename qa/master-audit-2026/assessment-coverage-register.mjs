/* Derived lesson coverage: no new question bank, no content or delivery writes. */
import fs from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {openAssessmentBank} from "../../assets/rhs-youdo/assessment-bank-adapter.mjs";
import {extractExistingPlacements} from "../../data/database/central-question-placements.mjs";
import {approvedOriginalQuestions} from "../../assets/rhs-youdo/h446-lesson-prose-preview.mjs";
const read=p=>fs.readFileSync(p.replace(/^\//,""),"utf8"),json=p=>JSON.parse(read(p));
const src=p=>{const text=read(p),b=Buffer.from(text);return {path:p,text,sha:createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")}};
const inventory=src("data/database/you_do.csv"),lessonSource=src("data/database/lessons.csv");
const lessons=parseCurriculumCsv(lessonSource.text,["course","lesson_id","year_group","hub_title","route_status"]);
const rows=parseCurriculumCsv(inventory.text,["record_id","course","lesson_id","record_type","answer_text"]);
const d=json("data/database/assessment-response-variants.json"),bank=await openAssessmentBank(d,read);
const mapping=src("data/exam-questions/j277-youdo-lesson-map.json"),jc=src("assets/j277/year11-bank-preview.js"),hc=src("assets/h446-y13/h446-you-do.js");
const {links}=extractExistingPlacements({j277Map:mapping,j277Controller:jc,h446Controller:hc,inventory});
const authored=new Set(json("data/database/original-model-answer-candidates.json").records.map(r=>r.record_id));
const originalModels=new Set(["053","070"].flatMap(id=>approvedOriginalQuestions(id).map(x=>x.id)));
const proseConnections=new Set(json("data/database/h446-original-youdo-register.json").placements.map(x=>x.recordId));
const plainBank=json("data/database/h446-plain-bank-register.json").placements;
const approvedMatch=jc.text.match(/var approved=new Set\((\[[^\n]+\])\)/);
assert.ok(approvedMatch,"J277 point allowlist changed");
const approved=new Set(JSON.parse(approvedMatch[1]));
const pee=new Set(["RHS-J277-084","RHS-J277-178","RHS-J277-130"]); // Existing explicit controller allowlist; hold 015 not lifted.
assert.ok(jc.text.includes('var peeIds=lessonId==="141"?["RHS-J277-084","RHS-J277-178"]:lessonId==="155"?["RHS-J277-130"]:[];'));
const key=(c,l)=>c+":"+l,byLesson=new Map(lessons.map(l=>[key(l.course,l.lesson_id),{course:l.course,year_group:l.year_group,lesson_id:l.lesson_id,title:l.hub_title,route_status:l.route_status,inventory:[],bank_placements:[],progressive_previews:[]}]));
assert.equal(byLesson.size,lessons.length);
const list=x=>{const a=JSON.parse(x||"[]");assert.ok(Array.isArray(a));return a.length>0};
const has=x=>!!x?.trim();
const allIds=new Set();
for(const r of rows){
 const l=byLesson.get(key(r.course,r.lesson_id));assert.ok(l&&!allIds.has(r.record_id),"Invalid inventory identity");allIds.add(r.record_id);
 const code=list(r.question_code)||list(r.answer_code),visual=list(r.question_visuals)||list(r.answer_visuals);
 const answer=has(r.answer_text)||list(r.answer_code)||list(r.answer_visuals);
 const exam=r.record_type==="exam_question";
 // Code/visual evidence is not a complete format classification: text-only working
 // and calculations remain candidates, not automatically eligible for prose conversion.
 l.inventory.push({id:r.record_id,type:r.record_type,answer_present:answer,recorded_format:code&&visual?"code_and_visual":code?"code":visual?"visual":"text_only",
   dedicated_model:authored.has(r.record_id)?"authored_candidate":originalModels.has(r.record_id)?"existing_original_model_route":"not_established",
   original_text_connection_registered:proseConnections.has(r.record_id),
   next_action:!exam?"outside_exam_scope":!answer?"missing_answer":authored.has(r.record_id)||originalModels.has(r.record_id)?"retain_existing_model_review":code||visual?"preserve_specialist_format":"classify_existing_text_before_conversion",
   marking_status:r.marking_status});
}
for(const p of links){
 const l=byLesson.get(key(p.course_id,p.lesson_id));assert.ok(l);
 if(p.variant==="original_lesson_preview")continue; // already represented by inventory ID.
 const b=bank.resolve(p.question_id);assert.equal(Number(b.record.marks),p.marks);
 let annotation=b.kind,route=p.variant;
 if(p.variant==="year11_additional"){
  const q=p.source_record,visual=q.visual_decision!=="no_visual_needed"||q.worked_answer||b.record.visual_status!=="not_required"||b.record.rhs_visual_question_svg||b.record.rhs_visual_answer_svg;
  route=approved.has(p.question_id)&&!visual&&annotation==="point"?"existing_point_route":pee.has(p.question_id)&&!visual&&annotation==="banded"?"existing_PEE_route":"mapped_answer_existing_delivery";
 }
 l.bank_placements.push({id:p.question_id,marks:p.marks,annotation,route,held:b.held,mapping_state:p.state});
}
for(const p of plainBank){const l=byLesson.get(key("H446",p.lesson));assert.ok(l);bank.resolve(p.bankId);l.bank_placements.push({id:p.bankId,route:"plain_text_connection_registered"});}
for(const b of d.bindings){const m=b.lesson_path.match(/^\/lessons\/([^/]+)\/lesson-([^/]+)\/$/);assert.ok(m);const l=byLesson.get(key(m[1].toUpperCase(),m[2]));assert.ok(l);l.progressive_previews.push({id:b.question_id,activation:b.activation,visual_signoff:b.question_id==="H446-116-YD-03"?"teacher_approved":"pending"});}
const report=[...byLesson.values()],summary={};
for(const l of report){
 const k=l.course+" Y"+l.year_group,s=summary[k]??={lessons:0,exam_records:0,answers_present:0,text_only:0,code_or_visual:0,dedicated_original_model_records:0,original_text_connections:0,bank_placement_routes:0,progressive_previews:0};
 const exam=l.inventory.filter(r=>r.type==="exam_question");
 s.lessons++;s.exam_records+=exam.length;s.answers_present+=exam.filter(r=>r.answer_present).length;s.text_only+=exam.filter(r=>r.recorded_format==="text_only").length;s.code_or_visual+=exam.filter(r=>r.recorded_format!=="text_only").length;s.dedicated_original_model_records+=exam.filter(r=>r.dedicated_model!=="not_established").length;s.original_text_connections+=exam.filter(r=>r.original_text_connection_registered).length;s.bank_placement_routes+=l.bank_placements.length;s.progressive_previews+=l.progressive_previews.length;
}
assert.equal(report.length,484);assert.equal(rows.length,1847);assert.equal(Object.values(summary).reduce((n,s)=>n+s.exam_records,0),1547);assert.equal(Object.values(summary).reduce((n,s)=>n+s.answers_present,0),1547);
assert.equal(bank.ids.length,635);assert.equal(report.flatMap(l=>l.progressive_previews).length,d.bindings.length);
const result={schema_version:1,scope:"derived coverage; not a second content store",limitations:["Inventory occurrences and bank placements overlap; never add them as unique questions.","Text-only includes calculations and marking points; does not imply an authored prose model is missing.","Registered routes are not browser verification or release approval.","Unestablished model status is not proof of absence; no inferred identity matches."],summary,lessons:report};
if(process.argv[2]){fs.writeFileSync(process.argv[2],JSON.stringify(result,null,2)+"\n",{flag:"wx"});}
console.log(JSON.stringify(summary,null,2));
