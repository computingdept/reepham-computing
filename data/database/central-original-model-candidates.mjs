/* Original authored model candidates linked to the authoritative question record.
 * Uses the existing handwriting and tick renderer; no invented bank identities.
 * Teacher opt-in only. An edit to the source prompt or marking scheme invalidates the candidate.
 */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
import {feedbackMarkup} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
const need=(ok,msg)=>{if(!ok)throw Error(msg);},norm=s=>String(s??"").replace(/\s+/g," ").trim(),compact=s=>norm(s).replace(/[\s;,.]/g,"");
export async function previewOriginalModelAnswers(root,lesson){
 const get=async path=>{const r=await fetch(path,{cache:"no-store"});need(r.ok,"Source unavailable "+path);return r.text()};
 const [csv,reg]=await Promise.all([get("/data/database/you_do.csv"),get("/data/database/original-model-answer-candidates.json")]);
 const rows=parseCurriculumCsv(csv,["record_id","question_text","answer_text","marks_label"]),entries=JSON.parse(reg).records.filter(x=>x.lesson_id===lesson);
 const cards=[...root.querySelectorAll(".youdo-question")];need(entries.length===3&&cards.length===3,"Unexpected candidate or card count");
 const plans=entries.map((entry,i)=>{
 const matches=rows.filter(r=>r.record_id===entry.record_id),r=matches[0],card=cards[i],solution=card.querySelector(".youdo-solution"),heading=solution?.querySelector(":scope > strong"),prompt=card.querySelector(".youdo-question-prompt h2");
 need(matches.length===1&&r.course==="H446"&&r.lesson_id===lesson&&r.record_type==="exam_question"&&r.question_stage===String(i+1)&&r.mapping_status==="paired_inline_source"&&!r.exam_reference,"Original identity mismatch");
 need(r.question_text===entry.source_question&&r.answer_text===entry.source_rule&&r.marks_label==="["+entry.record.marks+"]"&&entry.record.rhs_question_id===r.record_id&&entry.record.rhs_question_text===r.question_text&&entry.record.rhs_verified_marking_rule===r.answer_text,"Source or tariff changed");
 need(card&&!card.dataset.rhsBankId&&!card.querySelector("pre,code,table,svg,img,figure,.rhs-feedback-model")&&norm(prompt?.textContent)===entry.source_prompt&&heading&&compact(solution.textContent)===compact(r.answer_text),"Original rendered card changed");
 const template=document.createElement("template");template.innerHTML=feedbackMarkup(entry.record,entry.config,{includeFeedback:false});const model=template.content.firstElementChild;
 need(model?.querySelectorAll(".rhs-award-tick").length===Number(entry.record.marks),"Tick count mismatch");
 const total=model.querySelector(".rhs-feedback-total");total.textContent=entry.record.marks+"/"+entry.record.marks+" illustrative model marks · teacher review";
 const details=document.createElement("details"),summary=document.createElement("summary");summary.textContent="Original teacher marking points";details.append(summary,...[...solution.children].filter(x=>x!==heading).map(x=>x.cloneNode(true)));
 return {solution,heading,model,details};
 });
 const sheet=document.createElement("link");sheet.rel="stylesheet";sheet.href="/assets/rhs-youdo/exam-feedback-preview.css?v=20261218-float1";
 await new Promise((resolve,reject)=>{sheet.onload=resolve;sheet.onerror=()=>{sheet.remove();reject(Error("Model stylesheet unavailable"))};document.head.append(sheet)});
 for(const {solution,heading,model,details} of plans){heading.textContent="STUDENT MODEL ANSWER · TEACHER PREVIEW";solution.replaceChildren(heading,model,details)}
 return {lesson,connected:entries.map(x=>x.record_id),status:"candidate_teacher_review"};
}
