import {fingerprint,feedbackMarkup,groupModel} from "./exam-feedback-preview.mjs";
export function alternativeMarkup(record,solution){
 if(!record||!solution||solution.primary_fingerprint!==fingerprint(record)||!solution.code?.trim()||solution.language!=="OCR ERL"||solution.code===record.model_student_answer)throw Error("Alternative solution requires review");
 const alternative={...record,model_student_answer:solution.code};
 if(groupModel(alternative,solution.annotation).groups.filter(g=>g.credited).length!==Number(record.marks))throw Error("Alternative mark mismatch");
 return feedbackMarkup(alternative,solution.annotation,{includeFeedback:false});
}
