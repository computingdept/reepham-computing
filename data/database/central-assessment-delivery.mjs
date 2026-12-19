/* Review-only L155 assessment selection. Reuse authoritative existing owners.
 * Captured you_do.csv rows and obsolete lesson JSON are not new question owners.
 */
import {createQuestionReadModel} from "./central-question-read-model.mjs";
import {renderDetached} from "./central-question-renderers.mjs";
export const assessmentPaths={
 placement:"data/exam-questions/j277-youdo-lesson-map.json",
 bank:"data/exam-questions/j277-rhs-practice-drafts.csv",
 points:"data/exam-questions/exam-feedback-pilot.json",
 bands:"data/exam-questions/banded-response-preview.json",
 code:"lessons/j277/code-first-master-20261021.json"
};
export async function assessmentSnapshot(path,text){
 const bytes=new TextEncoder().encode(text),header=new TextEncoder().encode("blob "+bytes.length+"\0");
 const data=new Uint8Array(header.length+bytes.length);data.set(header);data.set(bytes,header.length);
 const digest=await crypto.subtle.digest("SHA-1",data);
 return {path,text,sha:[...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,"0")).join("")};
}
const required=(ok,message)=>{if(!ok)throw Error(message);};
export function resolvePilotAssessment(sources,id="155",course="J277"){
 required(course==="J277"&&id==="155","Assessment pilot not approved");
 for(const [key,path] of Object.entries(assessmentPaths))required(sources[key]?.path===path&&/^[0-9a-f]{40}$/.test(sources[key].sha)&&typeof sources[key].text==="string","Invalid assessment source "+key);
 const map=JSON.parse(sources.placement.text),matches=map.lessons.filter(l=>l.lesson_id===id);
 required(matches.length===1,"Unresolved assessment placement");
 const lesson=matches[0],slots=lesson.additional_exam_practice,expected=["RHS-J277-082","RHS-J277-083","RHS-J277-130"];
 required(lesson.teacher_approved===false&&lesson.published_bank_override_enabled===false&&lesson.year11_preview_delivery_mode==="retain_code_first_and_check_replace_archived_old_exam_questions_teacher_preview_only"&&lesson.code_first_master_entry===id,"Changed approval or Code First placement");
 required(slots.length===3&&slots.every((s,i)=>s.rhs_question_id===expected[i]&&s.visual_decision==="no_visual_needed"&&s.marks===[4,2,8][i]),"Changed assessment placement");
 const pointData=JSON.parse(sources.points.text),bandData=JSON.parse(sources.bands.text);
 required(expected.slice(0,2).every(k=>pointData[k]&&!bandData[k])&&bandData[expected[2]]&&!pointData[expected[2]],"Missing or conflicting scheme");
 const model=createQuestionReadModel({banks:[{...sources.bank,course_id:course}],points:{...sources.points,records:Object.fromEntries(expected.slice(0,2).map(k=>[k,pointData[k]]))},bands:{...sources.bands,records:{[expected[2]]:bandData[expected[2]]}},alternatives:{...sources.points,records:{}}});
 const questions=slots.map((slot,i)=>{
  const e=model.getQuestion(slot.rhs_question_id),kind=i===2?"banded":"point";
  required(e&&e.version.max_marks===slot.marks&&e.renderer_record.ocr_reference===slot.ocr_reference&&e.renderer_record.visual_status==="not_required"&&e.marking_scheme.scheme_type===kind,"Question provenance or tariff mismatch");
  const markup=renderDetached(model,slot.rhs_question_id,{mode:kind});
  return {id:e.question.question_id,placement:{course,lesson_id:id,slot:i+1,source:assessmentPaths.placement,state:slot.editorial_status},owner:e.question.owner_ref,version:e.version,answer:e.answers[0],marking:e.marking_scheme,answerPoints:e.renderer_record.rhs_verified_answer_points,provenance:e.source_references,markup};
 });
 const code=JSON.parse(sources.code.text).lessons[lesson.code_first_master_entry];
 required(code?.lesson===id&&code.language==="OCR ERL"&&["task","starter","model","expected"].every(k=>typeof code[k]==="string"&&code[k].trim()),"Invalid Code First record");
 return {course,lesson_id:id,status:"review_only",codeFirst:{owner:{path:sources.code.path,sha:sources.code.sha,record_id:id},record:code},questions,totalMarks:questions.reduce((sum,q)=>sum+q.version.max_marks,0),unconnected:["Learn and Print assessment placement adapters","visual classroom review","release approval"]};
}

// Fetch the same authoritative snapshots for the opt-in consumer and export.
export async function loadPilotAssessment(fetchSource){
 const entries=await Promise.all(Object.entries(assessmentPaths).map(async ([key,path])=>{
  const response=await fetchSource("/"+path,{cache:"no-store"});
  if(!response.ok)throw Error("Assessment source unavailable "+key);
  return [key,await assessmentSnapshot(path,await response.text())];
 }));
 return resolvePilotAssessment(Object.fromEntries(entries));
}
export function projectAssessment(pilot){
 const code=pilot.codeFirst.record;
 const questions=pilot.questions.map(q=>({id:q.id,prompt:q.version.prompt,marks:q.version.max_marks,model:q.answer.content,points:q.answerPoints,rule:q.marking.rule,scheme:q.marking.scheme_type,annotation:q.marking.annotation.config,reference:q.provenance[0].citation}));
 return {code:{task:code.task,starter:code.starter,model:code.model,expected:code.expected},questions,learnWrittenId:questions[0].id,status:"review_only"};
}
