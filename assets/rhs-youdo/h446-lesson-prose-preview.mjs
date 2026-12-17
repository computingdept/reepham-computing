/* Year 12 original lesson prose pilot. Reuse the shared feedback renderer.
 * Local classroom marking only; no OCR question identity or examiner feedback inferred.
 */
import {feedbackMarkup} from "./exam-feedback-preview.mjs?v=20261216-feedback13";

function parseLessonRows(text) {
  const rows=[];let row=[],cell="",quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='"'){
      if(quoted&&text[i+1]==='"'){cell+='"';i++;}
      else quoted=!quoted;
    }else if(!quoted&&c===','){row.push(cell);cell="";}
    else if(!quoted&&(c==='\n'||c==='\r')){
      if(c==='\r'&&text[i+1]==='\n')i++;
      row.push(cell);if(row.some(Boolean))rows.push(row);row=[];cell="";
    }else cell+=c;
  }
  if(quoted)throw Error("Unclosed CSV quote");
  if(row.length||cell){row.push(cell);rows.push(row);}
  const headers=rows.shift();
  if(!headers||new Set(headers).size!==headers.length)throw Error("Invalid lesson CSV schema");
  return rows.map(values=>{
    if(values.length!==headers.length)throw Error("Invalid lesson CSV row");
    return Object.fromEntries(headers.map((h,i)=>[h,values[i]]));
  });
}

const normalize=s=>String(s??"").replace(/\s+/g," ").trim();
const approved={id:"H446-070-YD-01",lesson:"070",stage:"1",marks:3,fingerprint:"57fabbbe",labels:["Heuristic","Benefit","Limitation"]};

export function selectLessonProse(csv){
  const rows=parseLessonRows(csv).filter(row=>row.record_id===approved.id);
  if(rows.length!==1)throw Error("Missing or duplicate lesson record");
  const r=rows[0],marks=approved.marks;
  if(r.course!=="H446"||r.lesson_id!==approved.lesson||r.record_type!=="exam_question"||
     r.granularity!=="individual_question"||r.question_stage!==approved.stage||
     r.answer_stage!==approved.stage||r.marks_label!==marks+" MARKS"||
     r.source_path!=="lessons/h446/lesson-070/index.html"||r.answer_source!==r.source_path||
     r.mapping_status!=="paired_inline_source"||r.exam_reference||
     [r.question_code,r.question_visuals,r.answer_code,r.answer_visuals].some(x=>x!=="[]"))
    throw Error("Lesson record identity or layout changed");
  const prefix="WORKED ANSWER · "+marks+" MARKS ";
  if(!r.answer_text.startsWith(prefix))throw Error("Unexpected marking heading");
  const parts=r.answer_text.slice(prefix.length).split(/\s*\[1\]\s*/);
  if(parts.length!==marks+1||parts.pop()!==""||parts.some(p=>!p.trim()||/\[\d+\]/.test(p)))throw Error("Explicit individual marking credits required");
  const record={rhs_question_id:r.record_id,marks:String(marks),rhs_question_text:r.question_text,
    model_student_answer:parts.join("\n"),rhs_verified_marking_rule:r.answer_text};
  const config={format:"prose",fingerprint:approved.fingerprint,groups:parts.map((p,i)=>[approved.labels[i],p,p,0])};
  const markup=feedbackMarkup(record,config,{includeFeedback:false});
  if((markup.match(/class="rhs-award-tick"/g)||[]).length!==marks)throw Error("Incorrect number of ticks");
  return {record,parts,markup};
}

export async function previewLessonProse(root){
  if(root.dataset.h446Y12Shared!=="true"||root.dataset.h446Y12Legacy==="true")throw Error("Unsupported lesson format");
  const cards=[...root.querySelectorAll(".youdo-question")];
  if(cards.length!==3)throw Error("Unexpected lesson question count");
  const card=cards[0],prompt=card.querySelector(".youdo-question-prompt"),solution=card.querySelector(".youdo-solution");
  const heading=solution?.querySelector(":scope > strong"),list=solution?.querySelector(":scope > ul.rhs-credited-points");
  if(!prompt||!heading||!list||solution.children.length!==2||card.querySelector("pre,code,table,svg,img,figure"))throw Error("Unsupported card format");
  const response=await fetch("/data/database/you_do.csv",{cache:"no-store"});
  if(!response.ok)throw Error("Lesson database unavailable");
  const csv=await response.text();
  const {record,parts,markup}=selectLessonProse(csv);
  const actual=[...list.querySelectorAll(":scope > li")];
  if(normalize(prompt.textContent)!==normalize(record.rhs_question_text)&&
     normalize([...prompt.children].map(n=>n.textContent).join(" "))!==normalize(record.rhs_question_text))throw Error("Question changed");
  if(normalize(heading.textContent)!=="WORKED ANSWER · 3 MARKS"||actual.length!==parts.length||
     actual.some((li,i)=>normalize(li.querySelector(".rhs-credited-text")?.textContent)!==normalize(parts[i])||normalize(li.querySelector(".rhs-credited-mark")?.textContent)!=="[1]"))throw Error("Original marking points changed");
  // Isolated opt-in only. All original card checks above and stylesheet/fallback
  // checks below remain in force. The normal preview path remains unchanged.
  let chosenMarkup=markup;
  if(new URLSearchParams(location.search).get("central-question")==="1"){
    const central=await import("../../data/database/central-original-preview.mjs");
    const candidate=await central.renderOriginalPreview(csv);
    if(JSON.stringify(candidate.record)!==JSON.stringify(record)||candidate.markup!==markup)
      throw Error("Central preview differs from original");
    chosenMarkup=candidate.markup;
  }
  const template=document.createElement("template");template.innerHTML=chosenMarkup;
  template.content.querySelector(".rhs-feedback-total")?.remove();
  const model=template.content.firstElementChild;
  if(!model?.matches(".rhs-feedback-model"))throw Error("Model render missing");
  const details=document.createElement("details"),summary=document.createElement("summary");
  summary.textContent="Teacher answer points";details.append(summary,list.cloneNode(true));
  const sheets=["unannotated-model-answer.css?v=20261216-model1","exam-feedback-preview.css?v=20261216-feedback13"].map(url=>{
    const sheet=document.createElement("link");sheet.rel="stylesheet";sheet.href="/assets/rhs-youdo/"+url;return sheet;
  });
  try{await Promise.all(sheets.map(sheet=>new Promise((resolve,reject)=>{sheet.onload=resolve;sheet.onerror=()=>reject(Error("Styles unavailable"));document.head.append(sheet)})));}
  catch(error){sheets.forEach(sheet=>sheet.remove());throw error;}
  heading.textContent="STUDENT MODEL ANSWER · PREVIEW · 3 MARKS";
  list.replaceWith(model);model.after(details);
}
