/* Isolated point-preview route. Existing controller owns eligibility and mounting. */
import {createQuestionReadModel} from "./central-question-read-model.mjs";
import {renderDetached} from "./central-question-renderers.mjs";
const bankPath="data/exam-questions/h446-rhs-practice-drafts.csv",pointPath="data/exam-questions/exam-feedback-pilot.json";
async function snapshot(path,text){
 const bytes=new TextEncoder().encode(text),header=new TextEncoder().encode("blob "+bytes.length+"\0");
 const payload=new Uint8Array(header.length+bytes.length);payload.set(header);payload.set(bytes,header.length);
 const hash=await globalThis.crypto.subtle.digest("SHA-1",payload);
 return {path,sha:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join(""),text};
}
export function preparePointPreview(bank,points,expected){
 if(bank.path!==bankPath||points.path!==pointPath||!Array.isArray(expected)||!expected.length)throw Error("Unexpected point preview source or scope");
 const configs=JSON.parse(points.text),selected={};
 for(const [id,marks] of expected){
   if(typeof id!=="string"||!/^RHS-H446-\d+$/.test(id)||Object.hasOwn(selected,id)||!Number.isInteger(marks)||marks<1||configs[id]?.format!=="prose")throw Error("Invalid point preview mapping: "+id);
   selected[id]=configs[id];
 }
 const model=createQuestionReadModel({banks:[{...bank,course_id:"H446"}],points:{...points,records:selected},bands:{...points,records:{}},alternatives:{...points,records:{}}});
 const result=new Map();
 for(const [id,marks] of expected){
   const e=model.getQuestion(id);
   if(!e||e.question.course_id!=="H446"||e.question.origin_kind!=="rhs_practice"||e.version.max_marks!==marks||e.renderer_record.visual_status!=="not_required"||e.marking_scheme.scheme_type!=="point")throw Error("Point identity, marks or layout changed: "+id);
   result.set(id,{record:e.renderer_record,markup:renderDetached(model,id,{mode:"point",includeFeedback:false})});
 }
 return result;
}
export async function renderPointPreview(bankText,pointText,expected){
 const [bank,points]=await Promise.all([snapshot(bankPath,bankText),snapshot(pointPath,pointText)]);
 return preparePointPreview(bank,points,expected);
}
