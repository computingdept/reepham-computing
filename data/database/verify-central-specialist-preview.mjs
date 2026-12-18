/* node data/database/verify-central-specialist-preview.mjs */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {parseBank,selectModel,modelMarkup} from "../../assets/rhs-youdo/student-answer-pilot.mjs";
import {prepareSpecialistPreview,openSpecialistPreview} from "./central-specialist-preview.mjs";
export function validateSpecialist(j,h,map){
 const banks={J277:parseBank(j.text),H446:parseBank(h.text)};
 const cases=[["H446","181","RHS-H446-324",2,"prose"],["H446","181","RHS-H446-224",3,"prose"],["H446","182","RHS-H446-325",5,"recursion-trace"],["H446","185","RHS-H446-044",5,"table"]];
 let excluded=0;
 for(const l of JSON.parse(map.text).lessons.filter(x=>["096","100","129"].includes(x.lesson_id))){
  for(const slot of l.additional_exam_practice){
   if(slot.visual_decision!=="no_visual_needed"){excluded++;continue;}
   const id=slot.rhs_question_id,format=slot.worked_answer?"working":["RHS-J277-220","RHS-J277-221"].includes(id)?"code":"prose";
   cases.push(["J277",l.lesson_id,id,slot.marks,format]);
  }
 }
 const counts={prose:0,code:0,working:0,table:0,"recursion-trace":0};
 for(const [course,lesson,id,marks,format] of cases){
  const r=banks[course].get(id),visual=format==="recursion-trace"?"requires_original_recursion_trace_grid":format==="table"?"requires_original_table_layout_and_projector_review":null;
  const answer=selectModel(r,id,marks,visual),legacy=format==="working"?answer:modelMarkup(answer,format);
  const result=prepareSpecialistPreview(course==="J277"?j:h,course,lesson)(id,marks,format);
  assert.deepEqual(result.record,r);assert.equal(result.output,legacy);counts[format]++;
 }
 assert.equal(cases.length,12);assert.equal(excluded,2);
 const trace=prepareSpecialistPreview(h,"H446","182"),working=prepareSpecialistPreview(j,"J277","100");
 assert.throws(()=>trace("RHS-H446-325",4,"recursion-trace"),/marks/);
 assert.throws(()=>trace("RHS-H446-325",5,"prose"),/mapping/);
 assert.throws(()=>working("RHS-J277-116",3,"prose"),/mapping/);
 assert.throws(()=>prepareSpecialistPreview(h,"H446","310"),/scope/);
 assert.throws(()=>prepareSpecialistPreview(j,"H446","182"),/scope/);
 return {cases:cases.length,excluded,counts,negativeChecks:5};
}
function read(path){const b=readFileSync(new URL("../../"+path,import.meta.url));return {path,sha:createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),text:b.toString("utf8")};}
const j=read("data/exam-questions/j277-rhs-practice-drafts.csv"),h=read("data/exam-questions/h446-rhs-practice-drafts.csv"),map=read("data/exam-questions/j277-youdo-lesson-map.json");
console.log(JSON.stringify(validateSpecialist(j,h,map),null,2));
const trace=await openSpecialistPreview(h.text,"H446","182");
assert.deepEqual(trace("RHS-H446-325",5,"recursion-trace"),prepareSpecialistPreview(h,"H446","182")("RHS-H446-325",5,"recursion-trace"));
