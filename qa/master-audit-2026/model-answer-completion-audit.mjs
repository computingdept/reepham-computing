import fs from "node:fs";
import assert from "node:assert/strict";
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {groupModel} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
import {selectBandedResponse} from "../../assets/rhs-youdo/banded-response-preview.mjs";
const read=p=>fs.readFileSync(p,"utf8"),rows=p=>parseCurriculumCsv(read(p),[]);
const inventory=rows("data/database/you_do.csv"),points=JSON.parse(read("data/exam-questions/exam-feedback-pilot.json")),bands=JSON.parse(read("data/exam-questions/banded-response-preview.json")),banks={},summary={},review=[];
for(const course of ["J277","H446"]){
 const bank=rows("data/exam-questions/"+course.toLowerCase()+"-rhs-practice-drafts.csv"),byId=new Map(bank.map(r=>[r.rhs_question_id,r]));banks[course]=bank;
 const result={bankRecords:bank.length,missingModel:0,pointMarked:0,banded:0,unannotated:0,staleAnnotation:0,specialist:0,bandedTeachingAnnotations:0};
 for(const r of bank){const id=r.rhs_question_id;let reason="";
 if(!r.model_student_answer?.trim()){result.missingModel++;reason="missing_model";}
 else if(points[id]){try{groupModel(r,points[id]);result.pointMarked++;}catch(e){result.staleAnnotation++;reason="point_review: "+e.message;}}
 else if(bands[id]){try{selectBandedResponse(r,bands[id]);result.banded++;if(bands[id].teaching_annotations)result.bandedTeachingAnnotations++;else reason="banded_teaching_annotation_review";}catch(e){result.staleAnnotation++;reason="band_review: "+e.message;}}
 else{result.unannotated++;reason="marking_annotation_review";}
 if(r.visual_status!=="not_required")result.specialist++;
 if(reason)review.push({course,id,reason,marks:r.marks,question:r.rhs_question_text,answer:r.model_student_answer,rule:r.rhs_verified_marking_rule,visualStatus:r.visual_status});
 }
 assert.equal(result.missingModel+result.pointMarked+result.banded+result.unannotated+result.staleAnnotation,bank.length);
 const original=inventory.filter(r=>r.course===course&&r.record_type==="exam_question");
 const counts={inventoryExamOccurrences:original.length,bankReference:0,unresolvedReference:0,originalSpecialist:0,originalPlainCandidates:0,originalNoAnswer:0};
 for(const r of original){
 const id=r.exam_reference?.match(/RHS-(?:J277|H446)-\d+/)?.[0];
 if(id&&byId.has(id)){counts.bankReference++;continue;}
 if(r.exam_reference){counts.unresolvedReference++;continue;}
 if(!r.answer_text.trim()){counts.originalNoAnswer++;review.push({course,id:r.record_id,reason:"original_missing_answer",lesson:r.lesson_id,question:r.question_text});continue;}
 const special=[r.question_code,r.question_visuals,r.answer_code,r.answer_visuals].some(x=>{try{return JSON.parse(x||"[]").length>0}catch{return true}});
 if(special)counts.originalSpecialist++;else counts.originalPlainCandidates++;
 review.push({course,id:r.record_id,reason:special?"original_specialist_review":"original_prose_review",lesson:r.lesson_id,question:r.question_text,answer:r.answer_text,marksLabel:r.marks_label,mapping:r.mapping_status});
 }
 summary[course]={...result,...counts};
}
fs.mkdirSync("qa-output/model-answer-audit",{recursive:true});
fs.writeFileSync("qa-output/model-answer-audit/report.json",JSON.stringify({summary,review},null,2));
console.log("MODEL_ANSWER_COMPLETION_AUDIT "+JSON.stringify(summary));
console.log("MODEL_ANSWER_SAMPLE "+JSON.stringify(review.filter(r=>r.lesson==="116"&&r.course==="H446")));
assert.equal(banks.J277.length,225);assert.equal(banks.H446.length,410);
