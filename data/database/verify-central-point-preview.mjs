/* node data/database/verify-central-point-preview.mjs */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {parseBank} from "../../assets/rhs-youdo/student-answer-pilot.mjs";
import {feedbackMarkup} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
import {preparePointPreview,renderPointPreview} from "./central-point-preview.mjs";
export function readAllowlist(controller){
 const text=controller.split("const pointPreviewMappings=")[1]?.split(";\n")[0];
 if(!text)throw Error("Existing allowlist missing");
 return JSON.parse(text);
}
export function validatePointPreview(bank,points,controller){
 const mappings=readAllowlist(controller),raw=parseBank(bank.text),configs=JSON.parse(points.text);
 let placements=0;const unique=new Set();
 for(const expected of Object.values(mappings)){
  const result=preparePointPreview(bank,points,expected);
  assert.equal(result.size,expected.length);
  for(const [id,marks] of expected){
   const r=result.get(id);assert.deepEqual(r.record,raw.get(id));
   assert.equal(r.markup,feedbackMarkup(raw.get(id),configs[id],{includeFeedback:false}));
   assert.equal((r.markup.match(/class="rhs-award-tick"/g)||[]).length,marks);
   unique.add(id);placements++;
  }
 }
 const example=Object.values(mappings)[0],id=example[0][0],marks=example[0][1];
 assert.throws(()=>preparePointPreview(bank,points,[]),/scope/);
 assert.throws(()=>preparePointPreview(bank,points,[[id,marks],[id,marks]]),/mapping/);
 assert.throws(()=>preparePointPreview(bank,points,[[id,marks+1]]),/marks/);
 assert.throws(()=>preparePointPreview(bank,{...points,text:JSON.stringify({...configs,[id]:{...configs[id],fingerprint:"stale"}})},example),/changed|fingerprint|review/i);
 assert.throws(()=>preparePointPreview(bank,points,[["RHS-J277-001",1]]),/mapping/);
 return {lessons:Object.keys(mappings).length,placements,unique:unique.size,negativeChecks:5};
}
function read(path){const b=readFileSync(new URL("../../"+path,import.meta.url));return {path,sha:createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),text:b.toString("utf8")};}
const bank=read("data/exam-questions/h446-rhs-practice-drafts.csv"),points=read("data/exam-questions/exam-feedback-pilot.json"),controller=read("assets/h446-y13/h446-you-do.js");
console.log(JSON.stringify(validatePointPreview(bank,points,controller.text),null,2));
const expected=Object.values(readAllowlist(controller.text))[0];
assert.deepEqual(await renderPointPreview(bank.text,points.text,expected),preparePointPreview(bank,points,expected));
