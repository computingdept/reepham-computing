/* Isolated existing banded preview only. No DOM or delivery changes. */
import {createQuestionReadModel} from "./central-question-read-model.mjs";
import {renderDetached} from "./central-question-renderers.mjs";
const bankPath="data/exam-questions/h446-rhs-practice-drafts.csv";
const bandsPath="data/exam-questions/banded-response-preview.json";
const id="RHS-H446-014";
async function snapshot(path,text){
 const bytes=new TextEncoder().encode(text),header=new TextEncoder().encode("blob "+bytes.length+"\0");
 const payload=new Uint8Array(header.length+bytes.length);payload.set(header);payload.set(bytes,header.length);
 const hash=await globalThis.crypto.subtle.digest("SHA-1",payload);
 return {path,sha:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join(""),text};
}
export function prepareBandedPreview(bank,bands){
 if(bank.path!==bankPath||bands.path!==bandsPath)throw Error("Unexpected banded source");
 const config=JSON.parse(bands.text)[id];
 if(config?.range_status!=="stored_guidance"||config?.teaching_annotations?.kind!=="AO")throw Error("Banded configuration requires review");
 const model=createQuestionReadModel({banks:[{...bank,course_id:"H446"}],points:{...bands,records:{}},bands:{...bands,records:{[id]:config}},alternatives:{...bands,records:{}}});
 const e=model.getQuestion(id);
 if(!e||e.question.course_id!=="H446"||e.question.origin_kind!=="rhs_practice"||e.version.max_marks!==9||e.renderer_record.visual_status!=="not_required")throw Error("Banded identity or layout changed");
 return {record:e.renderer_record,markup:renderDetached(model,id,{mode:"banded"})};
}
export async function renderBandedPreview(bankText,bandsText){
 const [bank,bands]=await Promise.all([snapshot(bankPath,bankText),snapshot(bandsPath,bandsText)]);
 return prepareBandedPreview(bank,bands);
}
