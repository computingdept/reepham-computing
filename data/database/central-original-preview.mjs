/* Original lesson compatibility route: read only the authoritative lesson capture.
 * No bank, mapping, or additional lesson is imported as data. No DOM changes.
 */
import {createQuestionReadModel,readOriginalLesson070} from "./central-question-read-model.mjs";
import {renderDetached} from "./central-question-renderers.mjs";
const path="data/database/you_do.csv";
export async function inventorySource(text){
 const bytes=new TextEncoder().encode(text),header=new TextEncoder().encode("blob "+bytes.length+"\0");
 const payload=new Uint8Array(header.length+bytes.length);payload.set(header);payload.set(bytes,header.length);
 const hash=await globalThis.crypto.subtle.digest("SHA-1",payload);
 return {path,sha:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join(""),text};
}
export function prepareOriginalPreview(source){
 if(source.path!==path)throw Error("Unexpected original source");
 const original=readOriginalLesson070(source),empty={path:source.path,sha:source.sha,records:{}};
 const model=createQuestionReadModel({banks:[],originals:[original],points:empty,bands:empty,alternatives:empty});
 const id=original.record.rhs_question_id,entry=model.getQuestion(id);
 if(entry.question.origin_kind!=="original_teaching_question"||entry.original_lesson_id!=="070"||
    entry.question.owner_ref.path!=="lessons/h446/lesson-070/index.html"||entry.version.max_marks!==3||entry.source_references.length)
   throw Error("Original lesson model mismatch");
 return {record:entry.renderer_record,markup:renderDetached(model,id,{mode:"point",includeFeedback:false}),source_sha:source.sha};
}
export async function renderOriginalPreview(text){return prepareOriginalPreview(await inventorySource(text));}
