/* Existing J277 alternative pilot only. Primary display and picker stay controller-owned. */
import {createQuestionReadModel} from "./central-question-read-model.mjs";
import {listAnswerChoices,renderDetached} from "./central-question-renderers.mjs";
const bankPath="data/exam-questions/j277-rhs-practice-drafts.csv",altPath="data/exam-questions/alternative-programming-solutions.json",id="RHS-J277-214";
async function snapshot(path,text){
 const bytes=new TextEncoder().encode(text),header=new TextEncoder().encode("blob "+bytes.length+"\0");
 const payload=new Uint8Array(header.length+bytes.length);payload.set(header);payload.set(bytes,header.length);
 const hash=await globalThis.crypto.subtle.digest("SHA-1",payload);
 return {path,sha:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join(""),text};
}
export function prepareAlternativePreview(bank,alternatives){
 if(bank.path!==bankPath||alternatives.path!==altPath)throw Error("Unexpected alternative source");
 const raw=JSON.parse(alternatives.text),rows=raw[id];
 if(!Array.isArray(rows)||!rows.length)throw Error("Alternative answer requires review");
 const empty={...alternatives,records:{}};
 const model=createQuestionReadModel({banks:[{...bank,course_id:"J277"}],points:empty,bands:empty,alternatives:{...alternatives,records:{[id]:rows}}});
 const e=model.getQuestion(id);
 if(!e||e.question.course_id!=="J277"||e.question.origin_kind!=="rhs_practice"||e.version.max_marks!==6||e.renderer_record.visual_status!=="not_required")throw Error("Alternative identity, tariff or layout changed");
 const choices=listAnswerChoices(model,id).map(c=>({number:c.number,label:c.label,answer_id:c.answer_id,markup:c.role==="primary"?null:renderDetached(model,id,{mode:"alternative",answer_id:c.answer_id})}));
 if(choices.length!==rows.length+1)throw Error("Alternative answer count changed");
 return {record:e.renderer_record,choices};
}
export async function renderAlternativePreview(bankText,altText){
 const [bank,alternatives]=await Promise.all([snapshot(bankPath,bankText),snapshot(altPath,altText)]);
 return prepareAlternativePreview(bank,alternatives);
}
