/* Opt-in classroom feedback pilot. Ordinary delivery is untouched. */
import {parseBank} from "./student-answer-pilot.mjs?v=20261216-student-pilot2";
import {feedbackMarkup,groupModel} from "./exam-feedback-preview.mjs?v=20261216-feedback1";

export async function installFeedback(){
  if(!/^\/lessons\/h446\/lesson-260\/(?:index\.html)?$/.test(location.pathname)||
     new URLSearchParams(location.search).get("exam-feedback")!=="1")return;
  const id="RHS-H446-090",marks=1;
  const cards=document.querySelectorAll('#you-do .youdo-question[data-rhs-bank-id="'+id+'"]');
  if(cards.length!==1)throw Error("Unverified classroom question mapping");
  const card=cards[0],prompt=card.querySelector(".youdo-question-prompt"),
    solution=card.querySelector(".youdo-solution"),
    heading=solution?.querySelector(":scope > strong"),
    answer=solution?.querySelector(":scope > p.rhs-y13-answer"),
    marking=solution?.querySelector(":scope > p.rhs-y13-marking"),
    task=prompt?.querySelector(".rhs-y13-task");
  if(!task||!heading||!answer||!marking||answer.children.length||
     solution.querySelector("pre,table,svg,img,figure,code")||
     !/\\b1 MARK\\b/i.test(heading.textContent)||
     !/\\[1\\]$/.test(task.textContent.trim()))throw Error("Unexpected question or solution layout");
  const get=async path=>{const r=await fetch(path,{cache:"no-store"});if(!r.ok)throw Error("Feedback data unavailable");return r;};
  const [bank,configs]=await Promise.all([
    get("/data/exam-questions/h446-rhs-practice-drafts.csv").then(r=>r.text()).then(parseBank),
    get("/data/exam-questions/exam-feedback-pilot.json").then(r=>r.json())
  ]);
  const record=bank.get(id),normalize=s=>String(s).replace(/\\s+/g," ").trim();
  if(!record||Number(record.marks)!==marks||record.visual_status!=="not_required"||
     normalize(record.rhs_question_text)!==normalize(task.textContent)||
     normalize(record.model_student_answer)!==normalize(answer.textContent)||
     normalize(record.rhs_verified_marking_rule)!==normalize(marking.textContent.replace(/^Marking:\\s*/i,"")))
    throw Error("Classroom prompt, model or rule differs from bank");
  const model=groupModel(record,configs[id]);
  if(model.format!=="prose"||model.groups.filter(g=>g.credited).length!==marks)throw Error("Unexpected mark groups");
  const template=document.createElement("template");
  template.innerHTML=feedbackMarkup(record,configs[id]);
  const rendered=template.content.firstElementChild;
  if(!rendered||rendered.querySelectorAll(".rhs-award-tick").length!==marks)throw Error("Incorrect tick count");
  rendered.querySelector(".rhs-feedback-total")?.remove();
  const sheet=document.createElement("link");
  sheet.rel="stylesheet";
  sheet.href="/assets/rhs-youdo/exam-feedback-preview.css?v=20261216-feedback1";
  // Wait for the scoped stylesheet before replacing any existing content.
  await new Promise((resolve,reject)=>{sheet.onload=resolve;sheet.onerror=()=>{sheet.remove();reject(Error("Feedback stylesheet unavailable"));};document.head.append(sheet);});
  answer.replaceWith(rendered);
  card.dataset.rhsExamFeedback="verified-preview";
}
