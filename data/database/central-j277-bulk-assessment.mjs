/* Shared authoritative bank selection for existing J277 teacher previews.
 * Never promote a candidate, replace a live original, or infer a placement.
 * The existing controller still owns eligibility, visuals, marking and layout. */
import {createQuestionReadModel} from "./central-question-read-model.mjs";
import {assessmentSnapshot,assessmentPaths} from "./central-assessment-delivery.mjs";
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
export function prepareBulkJ277Assessment(bank,map,linked={}){
 require(bank.path===assessmentPaths.bank&&map.path===assessmentPaths.placement,"Unexpected J277 assessment owner");
 const empty={...bank,records:{}};
 const model=createQuestionReadModel({banks:[{...bank,course_id:"J277"}],points:linked.points??empty,bands:linked.bands??empty,alternatives:linked.alternatives??empty});
 const records=model.listQuestions("J277");
 require(records.length===225,"Bank inventory changed");
 const lessonMap=new Map(),allocated=new Set();
 const lessons=JSON.parse(map.text).lessons;
 require(Array.isArray(lessons)&&lessons.length===164,"Lesson map changed");
 for(const lesson of lessons){
  const id=lesson.lesson_id;
  require(/^\d{3}$/.test(id)&&!lessonMap.has(id)&&lesson.teacher_approved===false&&lesson.published_bank_override_enabled===false,"Approval or lesson identity changed "+id);
  const slots={};
  for(const [variant,items] of [["earlier",lesson.exam_questions],["additional",lesson.additional_exam_practice??[]]]){
   require(Array.isArray(items),"Unknown placement list "+id);
   const seen=new Set();
   slots[variant]=items.map((s,i)=>{
    const e=model.getQuestion(s.rhs_question_id);
    require(e&&!seen.has(s.rhs_question_id)&&s.editorial_status==="candidate_pending_final_approval"&&e.version.max_marks===s.marks&&e.renderer_record.ocr_reference===s.ocr_reference,"Invalid candidate "+id+":"+s.rhs_question_id);
    seen.add(s.rhs_question_id);
    if(variant==="additional"){
     require(!allocated.has(s.rhs_question_id)&&["no_visual_needed","requires_source_figure_review"].includes(s.visual_decision)&&((e.renderer_record.visual_status==="not_required")===(s.visual_decision==="no_visual_needed")),"Additional placement/visual mismatch "+id);
     allocated.add(s.rhs_question_id);
    }
    return Object.freeze({lesson_id:id,slot:i+1,variant,question_id:s.rhs_question_id,marks:s.marks,state:"candidate_only",question:e});
   });
  }
  lessonMap.set(id,slots);
 }
 require(allocated.size===225,"Year 11 allocation changed");
 return Object.freeze({model,select(id,variant="additional"){
  require(["additional","earlier"].includes(variant)&&lessonMap.has(id),"Unknown lesson or variant");
  return lessonMap.get(id)[variant].slice();
 },rendererRecords:()=>new Map(records.map(e=>[e.question.question_id,e.renderer_record]))});
}
export async function openBulkJ277Assessment(bankText,mapText){
 const [bank,map]=await Promise.all([assessmentSnapshot(assessmentPaths.bank,bankText),assessmentSnapshot(assessmentPaths.placement,mapText)]);
 return prepareBulkJ277Assessment(bank,map);
}
