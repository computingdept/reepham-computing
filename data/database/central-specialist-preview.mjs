/* Existing student-answer pilots only. Do not replace specialist assets or invent mappings. */
import {createQuestionReadModel} from "./central-question-read-model.mjs";
import {renderDetached} from "./central-question-renderers.mjs";
import {selectModel} from "../../assets/rhs-youdo/student-answer-pilot.mjs";
const bankPaths={J277:"data/exam-questions/j277-rhs-practice-drafts.csv",H446:"data/exam-questions/h446-rhs-practice-drafts.csv"};
const scope={
 H446:{"181":{"RHS-H446-324":"prose","RHS-H446-224":"prose"},"182":{"RHS-H446-325":"recursion-trace"},"185":{"RHS-H446-044":"table"}},
 J277:{"096":{"RHS-J277-026":"prose","RHS-J277-027":"prose","RHS-J277-141":"prose","RHS-J277-142":"prose"},"100":{"RHS-J277-002":"working","RHS-J277-005":"prose"},"129":{"RHS-J277-220":"code","RHS-J277-221":"code"}}
};
async function snapshot(path,text){
 const bytes=new TextEncoder().encode(text),header=new TextEncoder().encode("blob "+bytes.length+"\0");
 const payload=new Uint8Array(header.length+bytes.length);payload.set(header);payload.set(bytes,header.length);
 const hash=await globalThis.crypto.subtle.digest("SHA-1",payload);
 return {path,sha:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join(""),text};
}
export function prepareSpecialistPreview(bank,course,lesson){
 if(!Object.hasOwn(bankPaths,course)||bank.path!==bankPaths[course]||!Object.hasOwn(scope[course],lesson))throw Error("Unexpected student preview scope");
 const empty={...bank,records:{}};
 const model=createQuestionReadModel({banks:[{...bank,course_id:course}],points:empty,bands:empty,alternatives:empty});
 return (id,marks,format)=>{
  if(!Object.hasOwn(scope[course][lesson],id)||scope[course][lesson][id]!==format)throw Error("Unsupported specialist mapping");
  const e=model.getQuestion(id);
  if(!e||e.question.course_id!==course||e.question.origin_kind!=="rhs_practice"||e.version.max_marks!==marks)throw Error("Student preview identity or marks changed");
  const approvedVisual=format==="recursion-trace"?"requires_original_recursion_trace_grid":format==="table"?"requires_original_table_layout_and_projector_review":null;
  const record=e.renderer_record;
  const output=format==="working"?selectModel(record,id,marks):renderDetached(model,id,{mode:"student_pilot",format,approvedVisual});
  return {record,output};
 };
}
export async function openSpecialistPreview(text,course,lesson){
 if(!Object.hasOwn(bankPaths,course))throw Error("Unknown course");
 return prepareSpecialistPreview(await snapshot(bankPaths[course],text),course,lesson);
}
