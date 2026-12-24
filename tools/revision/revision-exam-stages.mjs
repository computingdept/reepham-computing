/* Revision adapter: reuse existing assessment records and rendering; no student grading. */
import {feedbackMarkup,fingerprint} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
import {bandedResponseMarkup} from "../../assets/rhs-youdo/banded-response-preview.mjs";
import {unannotatedModelMarkup} from "../../assets/rhs-youdo/unannotated-model-answer.mjs";
import {responseIndex,buildResponseStages,displayMarkScheme} from "../../assets/rhs-youdo/assessment-response-engine.mjs";
import {alternativeMarkup} from "../../assets/rhs-youdo/alternative-programming-preview.mjs";
import {loadAnswerSolutions,solutionText} from "../../data/exam-questions/answer-solutions-loader.mjs";
import {mountExamTip} from "./revision-exam-tips.mjs";
export function revisionExamIndex(data,rawAlternatives,bank){
 const index=responseIndex(data),held=new Set((data.holds||[]).map(h=>h.question_id));
 const bound=new Set(data.bindings.filter(b=>b.source==="exam_bank"&&b.activation==="teacher_preview").map(b=>b.question_id));
 const local=Object.fromEntries(Object.entries(rawAlternatives).filter(([id])=>bank.has(id)&&!held.has(id)));
 return {index,held,bound,alternatives:loadAnswerSolutions(bank,local)};
}
export function revisionExamStages(record,point,band,index){
 if(point&&band)throw Error("Conflicting assessment annotations");
 const id=record.rhs_question_id;
 const canonical=point?feedbackMarkup(record,point,{includeFeedback:false}):band?bandedResponseMarkup(record,band):unannotatedModelMarkup(record);
 const responses=[{title:"Model student answer",html:canonical}];
 const group=index.index.get(id)?.group;
 if(!index.held.has(id)&&index.bound.has(id)&&group?.canonical_source?.kind==="exam_bank"&&group.canonical_fingerprint===fingerprint(record)&&(point||band)){
  const stages=buildResponseStages(record,point||band,index.index);
  responses.push(...stages.responses.slice(1));
 }
 if(!index.held.has(id)){
  for(const alt of index.alternatives.byQuestion.get(id)||[]){
   const answer=solutionText(alt);
   if(group?.variants.some(v=>v.answer.trim()===answer.trim())&&responses.length>1)continue;
   responses.push({title:alt.label,html:alternativeMarkup(record,alt)});
  }
 }
 return {responses,scheme:displayMarkScheme(record)};
}
export function mountRevisionExam(panel,stages,record,addFigure){
 const heading=document.createElement("h3");heading.textContent="Model student answer";
 const model=document.createElement("div"),scheme=document.createElement("section");scheme.className="revision-mark-scheme";scheme.hidden=true;
 const title=document.createElement("h3");title.textContent="Mark scheme";scheme.append(title);
 const canonical=document.createElement("div");canonical.innerHTML=stages.responses[0].html;
 const assessment=canonical.querySelector(".rhs-band-assessment");
 if(assessment){assessment.querySelector(".rhs-band-caption")?.remove();scheme.append(assessment);}
 else{const p=document.createElement("p");p.textContent=stages.scheme;scheme.append(p);}
 function showResponse(i){
  const response=stages.responses[i];
  heading.textContent=response.title;model.innerHTML=response.html;
  model.querySelectorAll(".rhs-feedback-total,.rhs-band-assessment").forEach(n=>n.remove());
  if(i===0&&record.rhs_visual_answer_svg)addFigure(model,record.rhs_visual_answer_svg,"Worked answer figure for "+record.rhs_question_id);
 }
 panel.replaceChildren(heading);
 if(stages.responses.length>1){
  const label=document.createElement("label");label.textContent="View answer example ";
  const select=document.createElement("select");select.setAttribute("aria-label","Answer example");
  stages.responses.forEach((r,i)=>{const option=document.createElement("option");option.value=String(i);option.textContent=r.title;select.append(option);});
  select.addEventListener("change",()=>showResponse(Number(select.value)));label.append(select);panel.append(label);
 }
 panel.append(model);mountExamTip(panel,record);panel.append(scheme);showResponse(0);
 return {revealScheme(){scheme.hidden=false;}};
}
