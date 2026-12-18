/* node data/database/verify-central-j277-preview.mjs */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {parseBank} from "../../assets/rhs-youdo/student-answer-pilot.mjs";
import {feedbackMarkup} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
import {bandedResponseMarkup} from "../../assets/rhs-youdo/banded-response-preview.mjs";
import {prepareJ277Preview,openJ277Preview} from "./central-j277-preview.mjs";
export function validateJ277(bank,points,bands,map,controller){
 const approved=new Set(JSON.parse(controller.match(/var approved=new Set\((\[[^\n]+\])\);/)[1]));
 const allowed=new Set(JSON.parse(controller.match(/var allowlist=(\[[^\n]+\]);/)[1]));
 const raw=parseBank(bank.text),pc=JSON.parse(points.text),bc=JSON.parse(bands.text);
 const point=prepareJ277Preview(bank,points,"point"),band=prepareJ277Preview(bank,bands,"banded");
 let placements=0,banded=0,lessons=new Set(),unique=new Set(),code=0;
 for(const l of JSON.parse(map.text).lessons){
  if(!allowed.has(l.lesson_id))continue;
  for(const slot of l.additional_exam_practice??[]){
   const id=slot.rhs_question_id,r=raw.get(id);
   if(slot.visual_decision!=="no_visual_needed"||slot.worked_answer||/^\/assets\/j277\/exam-figures\/[\w-]+\.svg$/.test(r.rhs_visual_question_svg||"")||/^\/assets\/j277\/exam-figures\/[\w-]+\.svg$/.test(r.rhs_visual_answer_svg||""))continue;
   if(approved.has(id)){
    const m=point(id,slot.marks);assert.deepEqual(m.record,r);assert.equal(m.markup,feedbackMarkup(r,pc[id],{includeFeedback:id==="RHS-J277-214"}));
    assert.equal((m.markup.match(/class="rhs-award-tick"/g)||[]).length,slot.marks);
    placements++;lessons.add(l.lesson_id);unique.add(id);if(pc[id].format==="code")code++;
   }
   if((l.lesson_id==="155"&&id==="RHS-J277-130")||(l.lesson_id==="141"&&["RHS-J277-084","RHS-J277-178"].includes(id))){
    const m=band(id,slot.marks);assert.equal(m.markup,bandedResponseMarkup(r,bc[id]));
    assert.ok(m.markup.includes("rhs-band-teaching-legend")&&!m.markup.includes("rhs-award-tick"));banded++;
   }
  }
 }
 assert.equal(banded,3);assert.equal(unique.size,placements);
 const id=[...unique][0],marks=Number(raw.get(id).marks);
 assert.throws(()=>point(id,marks+1),/marks/);
 assert.throws(()=>point("RHS-H446-001",1),/mapping/);
 assert.throws(()=>band(id,marks),/configuration|mapping/);
 assert.throws(()=>band("RHS-J277-015",8),/configuration/);
 const stale=prepareJ277Preview(bank,{...points,text:JSON.stringify({...pc,[id]:{...pc[id],fingerprint:"stale"}})},"point");
 assert.throws(()=>stale(id,marks),/changed/);
 const other=[...unique][1];assert.equal(stale(other,Number(raw.get(other).marks)).markup,point(other,Number(raw.get(other).marks)).markup);
 return {approvedIds:approved.size,eligiblePointPlacements:placements,unique:unique.size,lessons:lessons.size,code,banded,negativeChecks:5,perCardIsolation:true};
}
function read(path){const b=readFileSync(new URL("../../"+path,import.meta.url));return {path,sha:createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),text:b.toString("utf8")};}
const bank=read("data/exam-questions/j277-rhs-practice-drafts.csv"),points=read("data/exam-questions/exam-feedback-pilot.json"),bands=read("data/exam-questions/banded-response-preview.json"),map=read("data/exam-questions/j277-youdo-lesson-map.json"),controller=read("assets/j277/year11-bank-preview.js");
console.log(JSON.stringify(validateJ277(bank,points,bands,map,controller.text),null,2));
const run=await openJ277Preview(bank.text,bands.text,"banded");
assert.deepEqual(run("RHS-J277-130",8),prepareJ277Preview(bank,bands,"banded")("RHS-J277-130",8));
