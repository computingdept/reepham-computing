/* node data/database/verify-central-question-subjects.mjs */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createQuestionReadModel} from "./central-question-read-model.mjs";
import {renderDetached,listAnswerChoices} from "./central-question-renderers.mjs";
import {fingerprint} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
import {teachingAnnotationMarkup,bandedResponseMarkup} from "../../assets/rhs-youdo/banded-response-preview.mjs";
export function fixtureInputs(source){
 const data=JSON.parse(source.text);assert.equal(data.status,"synthetic_demo_only");
 const points={},bands={},banks=[],headers=["rhs_question_id","marks","rhs_question_text","model_student_answer","rhs_verified_answer_points","rhs_verified_marking_rule","draft_status","visual_status"];
 const csv=row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",");
 for(const q of data.questions){
  const values=[q.id,String(q.marks),q.prompt,q.answer,q.rule,q.rule,"synthetic_demo_only","not_required"];
  const r=Object.fromEntries(headers.map((h,i)=>[h,values[i]]));
  banks.push({path:source.path,sha:source.sha,course_id:q.course_id,origin_kind:"synthetic_demo",text:csv(headers)+"\n"+csv(values)+"\n"});
  const fp=fingerprint(r);
  if(q.points)points[q.id]={format:"prose",fingerprint:fp,groups:q.points.map(([label,anchor,target])=>[label,anchor,target,anchor.indexOf(target)])};
  if(q.teaching){const t=q.teaching;bands[q.id]={fingerprint:fp,scheme:String(q.marks),range_status:"indicative_pending_source_check",teaching_annotations:{kind:t.kind,labels:t.anchors,note:"Synthetic teaching scaffold, not examiner marks."},presentation_policy:{kind:t.kind,heading:t.heading,labels:t.labels,guidance_caption:"Illustrative teacher-created guidance — not an official mark scheme."}};}
 }
 const link=records=>({path:source.path,sha:source.sha,records});
 return {banks,points:link(points),bands:link(bands),alternatives:link({}),originals:[]};
}
export function validateSubjects(source){
 const inputs=fixtureInputs(source),model=createQuestionReadModel(inputs);
 assert.equal(model.listQuestions().length,3);
 for(const q of JSON.parse(source.text).questions){
  const e=model.getQuestion(q.id);
  assert.equal(e.question.origin_kind,"synthetic_demo");assert.equal(e.question.source_status,"synthetic_demo_only");assert.equal(e.question.course_id,q.course_id);assert.equal(e.version.max_marks,q.marks);assert.equal(e.version.prompt,q.prompt);assert.equal(e.answers[0].content,q.answer);assert.equal(e.source_references.length,0);assert.equal(e.feedback,null);assert.equal(listAnswerChoices(model,q.id).length,1);assert.equal(model.listQuestions(q.course_id).length,1);assert.equal(e.question.release_state,"not_assessed_by_adapter");
 }
 const sci=renderDetached(model,"DEMO-SCI-001",{mode:"point",includeFeedback:true});
 assert.equal((sci.match(/class="rhs-award-tick"/g)||[]).length,3);assert.ok(!sci.includes("OCR examiner"));
 const his=renderDetached(model,"DEMO-HIS-001",{mode:"banded"}),geo=renderDetached(model,"DEMO-GEO-001",{mode:"banded"});
 for(const html of [his,geo])assert.ok(html.includes("rhs-band-teaching-legend")&&html.includes("Illustrative teacher-created guidance")&&html.includes("Indicative ranges only")&&!html.includes("rhs-award-tick")&&!html.includes("OCR mark scheme"));
 assert.ok(his.includes("Historical knowledge and understanding")&&his.includes("Analysis of causes and consequences")&&!his.includes("AO3"));assert.ok(geo.includes("Evidence / example")&&geo.includes('data-label="P"'));
 const id="DEMO-HIS-001",band=inputs.bands.records[id],rec=model.getRendererRecord(id);
 assert.throws(()=>createQuestionReadModel({...inputs,bands:{...inputs.bands,records:{...inputs.bands.records,[id]:{...band,presentation_policy:undefined}}}}),/policy/);
 assert.throws(()=>teachingAnnotationMarkup(rec,{...band,presentation_policy:{...band.presentation_policy,labels:[{...band.presentation_policy.labels[0],tone:"unsafe"}]}}),/policy/);
 assert.throws(()=>bandedResponseMarkup(rec,{...band,teaching_annotations:{...band.teaching_annotations,labels:[["AO1","missing anchor"]]}}),/annotation/);
 assert.throws(()=>renderDetached(model,id,{mode:"point"}),/Point/);
 assert.throws(()=>createQuestionReadModel({...inputs,banks:[...inputs.banks,inputs.banks[0]]}),/duplicate/);
 return {subjects:3,pointTicks:3,bandedWithTeachingLabels:2,bandedTicks:0,negativeChecks:5,syntheticOnly:true};
}
const path="data/database/fixtures/central-question-subject-demo.json",bytes=readFileSync(new URL("../../"+path,import.meta.url));
const sha=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
console.log(JSON.stringify(validateSubjects({path,sha,text:bytes.toString("utf8")}),null,2));
