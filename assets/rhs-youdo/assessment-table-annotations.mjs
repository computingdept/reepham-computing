/* Table evidence preview: retain the existing specialist table model and source rule.
 * Explicit row mapping, no automated grading, no mutation until all checks pass. */
import {parseBank,selectModel,modelMarkup} from "./student-answer-pilot.mjs";
import {fingerprint} from "./exam-feedback-preview.mjs";
import {mountBankResponse} from "./assessment-bank-host.mjs";
const need=(ok,msg)=>{if(!ok)throw Error(msg)},norm=s=>String(s??"").replace(/\s+/g," ").trim();
const get=async p=>{const r=await fetch(p,{cache:"no-store"});need(r.ok,"Missing "+p);return r.text()};
const rowValues=table=>[...table.querySelectorAll("tbody > tr")].map(r=>[...r.cells].map(c=>norm(c.textContent)));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function prepareTableResponse(record,config){
 need(config.id===record.rhs_question_id&&config.fingerprint===fingerprint(record),"Table source changed");
 const answer=selectModel(record,config.id,Number(record.marks),config.visual_status);
 const template=document.createElement("template");template.innerHTML=modelMarkup(answer,config.format);
 const model=template.content.firstElementChild,table=model.querySelector("table"),rows=[...table.querySelectorAll("tbody > tr")];
 need(same(rowValues(table),config.rows)&&rows.length===Number(record.marks)&&config.criteria.length===rows.length&&new Set(config.criteria).size===rows.length,"Table row mapping changed");
 // Each mark is for a complete row/pair, anchored visually to its returned value or sorted portion.
 rows.forEach((row,i)=>{
  const cell=row.cells[config.format==="recursion-trace"?1:0],anchor=document.createElement("span"),tick=document.createElement("span");
  anchor.className="rhs-mark-target";tick.className="rhs-award-tick";tick.textContent="✓";tick.title=config.criteria[i];
  const text=cell.textContent;cell.replaceChildren(anchor);anchor.append(tick,document.createTextNode(text));
 });
 model.querySelector(".rhs-teacher-tick")?.remove();
 const wrapper=document.createElement("div");wrapper.className="rhs-feedback-model";
 const body=document.createElement("div");body.className="rhs-feedback-answer assessment-table-body";
 body.append(model);wrapper.append(body);
 return {responses:[{title:"Model answer",html:wrapper.outerHTML}],scheme:config.source_rule};
}
export async function installTablePreview(root,lesson){
 const flags=new URLSearchParams(location.search);need(flags.get("assessment-variants")==="1"&&flags.get("student-answer")!=="1","Table preview not enabled");
 const [raw,settings]=await Promise.all([get("/data/exam-questions/h446-rhs-practice-drafts.csv"),get("/data/database/assessment-table-configs.json")]);
 const cfg=JSON.parse(settings);need(cfg.schema_version===1,"Table schema changed");
 const configs=cfg.records.filter(c=>c.lesson===lesson);need(configs.length===1,"Unknown table mapping");
 const c=configs[0],record=parseBank(raw).get(c.id),cards=[...root.querySelectorAll(".youdo-question")],card=cards[0];
 need(cards.length===1&&card.dataset.rhsBankId===c.id&&record,"Table card mismatch");
 const prompt=card.querySelector(".youdo-question-prompt"),solution=card.querySelector(".youdo-solution"),heading=solution.querySelector(":scope > strong"),answer=solution.querySelector(":scope > p.rhs-y13-answer"),rule=solution.querySelector(":scope > p.rhs-y13-marking"),table=solution.querySelector(":scope > table");
 const q=[...prompt.querySelectorAll(".rhs-y13-context,.rhs-y13-code,.rhs-y13-task")].map(n=>n.textContent).join("\n");
 need(norm(q)===norm(record.rhs_question_text)&&norm(heading?.textContent)==="MODEL ANSWER · "+record.marks+" MARKS"&&norm(answer?.textContent)===norm(c.source_answer)&&norm(rule?.textContent.replace(/^Marking:\s*/i,""))===norm(c.source_rule),"Original table question or mark scheme changed");
 need(c.original_rows?table&&same(rowValues(table),c.original_rows)&&solution.querySelectorAll("table").length===1:!table,"Original table cells changed");
 need(!solution.querySelector("pre,svg,img,figure,iframe"),"Unexpected specialist media");
 const stages=prepareTableResponse(record,c);
 const sheets=["exam-feedback-preview.css","assessment-annotation-layout.css"].map(name=>{const el=document.createElement("link");el.rel="stylesheet";el.href="/assets/rhs-youdo/"+name;return el});
 await Promise.all(sheets.map(el=>new Promise((resolve,reject)=>{el.onload=resolve;el.onerror=reject;document.head.append(el)}))).catch(e=>{sheets.forEach(el=>el.remove());throw e});
 const style=document.createElement("style");style.textContent="#you-do .assessment-table-body table td{padding-top:.85em!important;padding-bottom:.25em!important} #you-do .assessment-table-body table{font-size:clamp(20px,1.8vw,27px)!important;line-height:1.65!important} #you-do .assessment-table-body .rhs-mark-target{white-space:normal}";
 document.head.append(style);
 const mounted=mountBankResponse(card,solution,stages);
 return {id:c.id,stages:mounted.stages};
}
