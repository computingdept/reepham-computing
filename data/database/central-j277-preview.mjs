/* Isolated existing J277 previews. The controller retains eligibility and DOM ownership. */
import {createQuestionReadModel} from "./central-question-read-model.mjs";
import {renderDetached} from "./central-question-renderers.mjs";
const bankPath="data/exam-questions/j277-rhs-practice-drafts.csv";
const paths={point:"data/exam-questions/exam-feedback-pilot.json",banded:"data/exam-questions/banded-response-preview.json"};
async function snapshot(path,text){
 const bytes=new TextEncoder().encode(text),header=new TextEncoder().encode("blob "+bytes.length+"\0");
 const payload=new Uint8Array(header.length+bytes.length);payload.set(header);payload.set(bytes,header.length);
 const hash=await globalThis.crypto.subtle.digest("SHA-1",payload);
 return {path,sha:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join(""),text};
}
export function prepareJ277Preview(bank,configs,mode){
 if(bank.path!==bankPath||!Object.hasOwn(paths,mode)||configs.path!==paths[mode])throw Error("Unexpected J277 preview source");
 const raw=JSON.parse(configs.text);
 // Each card is validated independently, matching the existing J277 fallback semantics.
 return (id,marks)=>{
  const config=raw[id];
  if(typeof id!=="string"||!/^RHS-J277-\d+$/.test(id)||!Number.isInteger(marks)||marks<1||!config)throw Error("Invalid J277 preview mapping");
  if(mode==="point"&&!["prose","code"].includes(config.format))throw Error("Point configuration requires review");
  if(mode==="banded"&&(!["RHS-J277-084","RHS-J277-130","RHS-J277-178"].includes(id)||marks!==8||config.range_status!=="stored_guidance"||config.teaching_annotations?.kind!=="PEE"))throw Error("Banded configuration requires review");
  const model=createQuestionReadModel({banks:[{...bank,course_id:"J277"}],points:{...configs,records:mode==="point"?{[id]:config}:{}},bands:{...configs,records:mode==="banded"?{[id]:config}:{}},alternatives:{...configs,records:{}}});
  const e=model.getQuestion(id);
  if(!e||e.question.course_id!=="J277"||e.question.origin_kind!=="rhs_practice"||e.version.max_marks!==marks||e.renderer_record.visual_status!=="not_required"||e.marking_scheme.scheme_type!==mode)throw Error("J277 identity, marks or layout changed");
  return {record:e.renderer_record,markup:renderDetached(model,id,{mode,includeFeedback:mode==="point"&&id==="RHS-J277-214"})};
 };
}
export async function openJ277Preview(bankText,configText,mode){
 if(!Object.hasOwn(paths,mode))throw Error("Unknown mode");
 const [bank,configs]=await Promise.all([snapshot(bankPath,bankText),snapshot(paths[mode],configText)]);
 return prepareJ277Preview(bank,configs,mode);
}
