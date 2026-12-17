/* Isolated compatibility bridge. No DOM, navigation, fetch, grading or default delivery.
 * Existing renderer functions remain the sole markup owners. A controller must retain
 * its complete card/layout, permission, stylesheet and atomic fallback checks.
 */
import {fingerprint,feedbackMarkup} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
import {bandedResponseMarkup} from "../../assets/rhs-youdo/banded-response-preview.mjs";
import {alternativeMarkup} from "../../assets/rhs-youdo/alternative-programming-preview.mjs";
import {unannotatedModelMarkup} from "../../assets/rhs-youdo/unannotated-model-answer.mjs";
import {selectModel,modelMarkup} from "../../assets/rhs-youdo/student-answer-pilot.mjs";
const require=(ok,message)=>{if(!ok)throw Error(message);};
const normalize=s=>typeof s==="string"?s.replace(/\s+/g," ").trim():null;
function resolve(model,id){
 const e=model.getQuestion(id);
 require(e&&e.question.question_id===id&&e.version.question_id===id&&e.version.version_id===e.question.current_version_id&&e.version.fingerprint===fingerprint(e.renderer_record)&&e.version.max_marks===Number(e.renderer_record.marks)&&e.answers[0]?.role==="primary"&&e.answers[0].content===e.renderer_record.model_student_answer,"Invalid question snapshot");
 return e;
}
/** Detached renderer checks only: output is NOT approval or a mount instruction. */
export function renderDetached(model,id,{mode,answer_id,includeFeedback=false,format,approvedVisual=null}={}){
 const e=resolve(model,id),r=e.renderer_record,primary=e.answers[0],a=answer_id===undefined?primary:e.answers.find(x=>x.answer_id===answer_id);
 require(a&&a.version_id===e.version.version_id,"Unknown answer identity");
 if(mode==="alternative"){
   require(a.role==="alternative"&&a.annotation?.kind==="point"&&a.source_record,"Alternative not available");
   return alternativeMarkup(r,a.source_record);
 }
 require(a.role==="primary","Primary renderer cannot render an alternative");
 if(mode==="point"){require(a.annotation?.kind==="point"&&e.marking_scheme.scheme_type==="point","Point annotation unavailable");return feedbackMarkup(r,a.annotation.config,{includeFeedback:includeFeedback===true&&e.question.origin_kind!=="original_teaching_question"});}
 if(mode==="banded"){require(a.annotation?.kind==="banded"&&e.marking_scheme.scheme_type==="banded","Banded annotation unavailable");return bandedResponseMarkup(r,a.annotation.config);}
 if(mode==="unannotated"){require(e.marking_scheme.scheme_type==="unclassified","Unannotated route requires an unclassified scheme");return unannotatedModelMarkup(r);}
 if(mode==="student_pilot"){require(["prose","code","table","recursion-trace"].includes(format),"Explicit existing format required");return modelMarkup(selectModel(r,id,e.version.max_marks,approvedVisual),format);}
 throw Error("Unsupported renderer mode");
}
export function listAnswerChoices(model,id){
 const e=resolve(model,id);
 return Object.freeze(e.answers.map(a=>Object.freeze({answer_id:a.answer_id,number:a.ordinal,role:a.role,label:a.role==="primary"?"Model answer":a.source_record.label,review_status:a.review_status})));
}
/** Prepare markup for an existing H446 preview only, using the indexed placement
 * and observed card evidence. No DOM is changed; failures return no new markup.
 * All original controller-specific checks remain mandatory before DOM replacement.
 * J277 candidate mappings are intentionally not activated here.
 */
export function prepareExistingPreview({model,placements,placement_id,flags=[],card}){
 const p=placements.getPlacement(placement_id);
 require(p&&p.state==="existing_opt_in_preview"&&p.release_state==="not_assessed_by_adapter","Existing preview placement required");
 const e=resolve(model,p.question_id),r=e.renderer_record;
 require(p.version_id===e.version.version_id&&p.question_fingerprint===e.version.fingerprint&&p.marks===e.version.max_marks,"Placement snapshot changed");
 const g=p.controller_eligibility;
 require(g?.query_flag&&flags.includes(g.query_flag)&&(!g.excludes_flag||!flags.includes(g.excludes_flag)),"Preview flag or precedence mismatch");
 require(card&&card.course_id===p.course_id&&card.lesson_id===p.lesson_id&&card.question_id===p.question_id&&card.marks===p.marks&&normalize(card.prompt)===normalize(r.rhs_question_text)&&card.existingControllerChecksPassed===true,"Existing card evidence mismatch");
 if(p.variant==="point_preview"||p.variant==="banded_preview"){
   require(normalize(card.rule)===normalize(p.legacy_rule??r.rhs_verified_marking_rule)&&r.visual_status==="not_required"&&card.specialist===false,"Existing marking or layout mismatch");
   if(p.variant==="banded_preview")require(e.answers[0].annotation.config.range_status==="stored_guidance"&&!!e.answers[0].annotation.config.teaching_annotations,"Banded preview review required");
   return renderDetached(model,p.question_id,{mode:p.variant==="point_preview"?"point":"banded"});
 }
 if(p.variant==="student_answer_preview"){
   const format=g.format,approvedVisual=format==="recursion-trace"?"requires_original_recursion_trace_grid":format==="table"?"requires_original_table_layout_and_projector_review":null;
   return renderDetached(model,p.question_id,{mode:"student_pilot",format,approvedVisual});
 }
 if(p.variant==="original_lesson_preview"){
   require(e.question.origin_kind==="original_teaching_question"&&card.specialist===false&&card.year12Shared===true&&normalize(card.rule)===normalize(r.rhs_verified_marking_rule),"Original lesson evidence mismatch");
   return renderDetached(model,p.question_id,{mode:"point"});
 }
 throw Error("Preview variant not connected");
}
