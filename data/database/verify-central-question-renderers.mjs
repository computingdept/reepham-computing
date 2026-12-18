/* node data/database/verify-central-question-renderers.mjs */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createQuestionReadModel,readApprovedOriginals} from "./central-question-read-model.mjs";
import {extractExistingPlacements,createPlacementIndex} from "./central-question-placements.mjs";
import {renderDetached,listAnswerChoices,prepareExistingPreview} from "./central-question-renderers.mjs";
import {parseBank,selectModel,modelMarkup} from "../../assets/rhs-youdo/student-answer-pilot.mjs";
import {feedbackMarkup} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
import {bandedResponseMarkup} from "../../assets/rhs-youdo/banded-response-preview.mjs";
import {alternativeMarkup} from "../../assets/rhs-youdo/alternative-programming-preview.mjs";
import {unannotatedModelMarkup} from "../../assets/rhs-youdo/unannotated-model-answer.mjs";
import {selectLessonProse,approvedOriginalQuestions} from "../../assets/rhs-youdo/h446-lesson-prose-preview.mjs";
export function validateRenderers(model,inputs){
 const raw=new Map(inputs.banks.flatMap(s=>[...parseBank(s.text)]));
 const counts={point:0,feedbackEnabled:0,banded:0,unannotated:0,alternative:0,original:0};
 for(const [id,r] of raw){
  const e=model.getQuestion(id),point=inputs.points.records[id],band=inputs.bands.records[id];
  if(point){
   for(const includeFeedback of [false,true])assert.equal(renderDetached(model,id,{mode:"point",includeFeedback}),feedbackMarkup(r,point,{includeFeedback}));
   counts.point++;counts.feedbackEnabled++;
  }else if(band){
   const html=renderDetached(model,id,{mode:"banded"});
   assert.equal(html,bandedResponseMarkup(r,band));assert.ok(!html.includes("rhs-award-tick"));counts.banded++;
  }else{
   const html=renderDetached(model,id,{mode:"unannotated"});
   assert.equal(html,unannotatedModelMarkup(r));assert.ok(!html.includes("rhs-award-tick"));counts.unannotated++;
  }
  const alts=inputs.alternatives.records[id]??[],choices=listAnswerChoices(model,id);
  assert.equal(choices.length,1+alts.length);
  for(const [i,a] of alts.entries()){
   assert.equal(choices[i+1].answer_id,a.solution_id);
   assert.equal(renderDetached(model,id,{mode:"alternative",answer_id:a.solution_id}),alternativeMarkup(r,a));counts.alternative++;
  }
  assert.equal(e.renderer_record.model_student_answer,r.model_student_answer);
 }
 for(const lesson of ["070","053"])for(const entry of approvedOriginalQuestions(lesson)){
  const original=selectLessonProse(inputs.inventory.text,entry);
  assert.equal(renderDetached(model,entry.id,{mode:"point",includeFeedback:true}),original.markup);counts.original++;
 }
 for(const [k,n] of Object.entries({point:361,feedbackEnabled:361,banded:34,unannotated:240,alternative:15,original:5}))assert.equal(counts[k],n);
 assert.throws(()=>renderDetached(model,"unknown",{mode:"point"}),/snapshot/);
 assert.throws(()=>renderDetached(model,"RHS-J277-130",{mode:"point"}),/Point/);
 assert.throws(()=>renderDetached(model,"RHS-J277-214",{mode:"alternative",answer_id:"missing"}),/identity/);
 assert.throws(()=>renderDetached(model,"RHS-J277-214",{mode:"point",answer_id:"RHS-J277-214-ALT1"}),/Primary/);
 return counts;
}
export function validatePlacements(model,index){
 let previews=0,candidates=0;
 for(const p of index.listPlacements()){
  const e=model.getQuestion(p.question_id),r=e.renderer_record;
  const flags=p.controller_eligibility?.query_flag?[p.controller_eligibility.query_flag]:[];
  const card={course_id:p.course_id,lesson_id:p.lesson_id,question_id:p.question_id,marks:p.marks,prompt:r.rhs_question_text,rule:p.legacy_rule??r.rhs_verified_marking_rule,existingControllerChecksPassed:true,specialist:false,year12Shared:true};
  const args={model,placements:index,placement_id:p.placement_id,flags,card};
  if(p.state==="candidate"){assert.throws(()=>prepareExistingPreview(args),/Existing preview/);candidates++;continue;}
  const a=e.answers[0].annotation;let expected;
  if(p.variant==="student_answer_preview"){
   const format=p.controller_eligibility.format,visual=format==="recursion-trace"?"requires_original_recursion_trace_grid":format==="table"?"requires_original_table_layout_and_projector_review":null;
   expected=modelMarkup(selectModel(r,p.question_id,p.marks,visual),format);
  }else if(p.variant==="banded_preview")expected=bandedResponseMarkup(r,a.config);
  else expected=feedbackMarkup(r,a.config,{includeFeedback:false});
  assert.equal(prepareExistingPreview(args),expected);previews++;
  assert.throws(()=>prepareExistingPreview({...args,flags:[]}),/flag/);
  assert.throws(()=>prepareExistingPreview({...args,card:{...card,prompt:"changed"}}),/evidence/);
  assert.throws(()=>prepareExistingPreview({...args,card:{...card,existingControllerChecksPassed:false}}),/evidence/);
  if(p.controller_eligibility.excludes_flag)assert.throws(()=>prepareExistingPreview({...args,flags:[...flags,p.controller_eligibility.excludes_flag]}),/precedence/);
 }
 assert.equal(previews,187);assert.equal(candidates,297);
 return {previews,candidatesBlocked:candidates};
}
function read(path){const b=readFileSync(new URL("../../"+path,import.meta.url));return {path,sha:createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),text:b.toString("utf8")};}
function linked(path){const s=read(path);return {...s,records:JSON.parse(s.text)};}
const base="data/exam-questions/",inventory=read("data/database/you_do.csv");
const inputs={banks:[{...read(base+"j277-rhs-practice-drafts.csv"),course_id:"J277"},{...read(base+"h446-rhs-practice-drafts.csv"),course_id:"H446"}],points:linked(base+"exam-feedback-pilot.json"),bands:linked(base+"banded-response-preview.json"),alternatives:linked(base+"alternative-programming-solutions.json"),inventory,originals:readApprovedOriginals(inventory)};
const model=createQuestionReadModel(inputs);
const sources={inventory,lessons:read("data/database/lessons.csv"),j277Map:read(base+"j277-youdo-lesson-map.json"),j277Controller:read("assets/j277/year11-bank-preview.js"),h446Controller:read("assets/h446-y13/h446-you-do.js")};
const index=createPlacementIndex({model,...sources,...extractExistingPlacements(sources)});
console.log(JSON.stringify({rendererParity:validateRenderers(model,inputs),placementParity:validatePlacements(model,index)},null,2));
