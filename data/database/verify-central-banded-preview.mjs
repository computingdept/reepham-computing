/* node data/database/verify-central-banded-preview.mjs */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {parseBank} from "../../assets/rhs-youdo/student-answer-pilot.mjs";
import {bandedResponseMarkup} from "../../assets/rhs-youdo/banded-response-preview.mjs";
import {prepareBandedPreview,renderBandedPreview} from "./central-banded-preview.mjs";
export function validateBanded(bank,bands){
 const id="RHS-H446-014",record=parseBank(bank.text).get(id),configs=JSON.parse(bands.text),config=configs[id];
 const candidate=prepareBandedPreview(bank,bands),legacy=bandedResponseMarkup(record,config);
 assert.deepEqual(candidate.record,record);assert.equal(candidate.markup,legacy);
 assert.ok(legacy.includes("rhs-band-teaching-legend")&&legacy.includes("7–9 marks")&&!legacy.includes("rhs-award-tick"));
 assert.throws(()=>prepareBandedPreview({...bank,path:"wrong.csv"},bands),/source/);
 assert.throws(()=>prepareBandedPreview(bank,{...bands,text:JSON.stringify({...configs,[id]:{...config,fingerprint:"stale"}})}),/review/);
 assert.throws(()=>prepareBandedPreview(bank,{...bands,text:JSON.stringify({...configs,[id]:{...config,range_status:"indicative_pending_source_check"}})}),/review/);
 return {identicalMarkup:true,assessmentLabels:true,bandedTicks:0,negativeChecks:3};
}
function read(path){const b=readFileSync(new URL("../../"+path,import.meta.url));return {path,sha:createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),text:b.toString("utf8")};}
const bank=read("data/exam-questions/h446-rhs-practice-drafts.csv"),bands=read("data/exam-questions/banded-response-preview.json");
console.log(JSON.stringify(validateBanded(bank,bands),null,2));
assert.deepEqual(await renderBandedPreview(bank.text,bands.text),prepareBandedPreview(bank,bands));
