import {fingerprint,feedbackMarkup,groupModel} from "./exam-feedback-preview.mjs";
import {solutionText} from "../../data/exam-questions/answer-solutions-loader.mjs";
export function alternativeMarkup(record,solution){
 const answer=solutionText(solution);
 if(!record||!solution||solution.primary_fingerprint!==fingerprint(record)||typeof answer!=="string"||!answer.trim()||answer.trim()===record.model_student_answer.trim())throw Error("Alternative solution requires review");
 const alternative={...record,model_student_answer:answer};
 if(groupModel(alternative,solution.annotation).groups.filter(g=>g.credited).length!==Number(record.marks))throw Error("Alternative mark mismatch");
 return feedbackMarkup(alternative,solution.annotation,{includeFeedback:false});
}
