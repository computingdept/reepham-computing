// Single-lesson teacher review. Uses existing classroom stepper and source records.
import {parseCurriculumCsv} from "/data/database/curriculum-csv.mjs";
import {fingerprint,feedbackMarkup} from "/assets/rhs-youdo/exam-feedback-preview.mjs";
import {RESPONSE_DATA_URL,responseIndex,resolveResponse,mountResponseStepper} from "/assets/rhs-youdo/assessment-response-engine.mjs";
const id="H446-116-YD-03",need=(ok,msg)=>{if(!ok)throw Error(msg)},norm=s=>String(s??"").replace(/\s+/g," ").trim(),compact=s=>norm(s).replace(/[\s;,.]/g,"");
const get=async p=>{const r=await fetch(p,{cache:"no-store"});need(r.ok,"Unavailable: "+p);return r.text()};
export async function install(){
 need(/^\/lessons\/h446\/lesson-116\/(?:index\.html)?$/.test(location.pathname)&&new URLSearchParams(location.search).get("assessment-variants")==="1","Preview not enabled");
 await Promise.all([window.H446OriginalYouDoReady,window.H446PlainBankReady]);
 const [csv,reg,v]=await Promise.all([get("/data/database/you_do.csv"),get("/data/database/original-model-answer-candidates.json"),get(RESPONSE_DATA_URL)]);
 const rows=parseCurriculumCsv(csv,["record_id","question_text","answer_text","marks_label"]).filter(r=>r.record_id===id),entry=JSON.parse(reg).records.find(x=>x.record_id===id),index=responseIndex(JSON.parse(v)),row=rows[0];
 const root=document.querySelector("#you-do"),cards=[...root.querySelectorAll(".youdo-question")],card=cards[2],prompt=card?.querySelector(".youdo-question-prompt h2"),solution=card?.querySelector(".youdo-solution");
 need(rows.length===1&&row.course==="H446"&&row.lesson_id==="116"&&row.question_stage==="3"&&row.marks_label==="[8]"&&row.question_text===entry?.source_question&&row.answer_text===entry.source_rule&&entry.record.rhs_verified_marking_rule===row.answer_text&&entry.record.rhs_question_text===row.question_text&&resolveResponse(index,entry.record),"Source changed");
 need(cards.length===3&&norm(prompt?.textContent)===entry.source_prompt&&compact(solution?.textContent)===compact(row.answer_text)&&!card.querySelector("pre,code,table,svg,img,figure,.rhs-feedback-model"),"Original lesson changed");
 const sheets=["unannotated-model-answer.css","exam-feedback-preview.css","banded-response-preview.css","assessment-annotation-layout.css"].map(name=>{const el=document.createElement("link");el.rel="stylesheet";el.href="/assets/rhs-youdo/"+name;return el});
 await Promise.all(sheets.map(el=>new Promise((resolve,reject)=>{el.onload=resolve;el.onerror=reject;document.head.append(el)}))).catch(e=>{sheets.forEach(el=>el.remove());throw e});
 const style=document.createElement("style");style.textContent=`
 @media(min-width:901px){#you-do[data-answer-mode="true"] .assessment-variant-card:not([hidden]){grid-template-columns:minmax(0,2fr) minmax(0,3fr)!important}}
 #you-do .assessment-variant-card .assessment-layout{display:block;min-width:0}
 #you-do .assessment-variant-card .assessment-variant-title{font:700 clamp(18px,1.4vw,24px)/1.3 Arial,sans-serif;color:#214b35;margin:0 0 .6rem}
 #you-do .assessment-variant-card .assessment-variant-scheme{border-top:1px solid #d7ddd8;padding-top:1rem;font-size:clamp(19px,1.5vw,24px);line-height:1.45}
 #you-do .assessment-variant-card .assessment-variant-scheme p{white-space:pre-wrap;overflow-wrap:anywhere}
 #you-do .assessment-variant-card .assessment-layout [hidden]{display:none!important}
 `;document.head.append(style);
 const mounted=mountResponseStepper({card,solution,record:entry.record,config:entry.config,index});
 const observer=new MutationObserver(()=>{if(card.hidden||solution.hidden||root.dataset.answerMode!=="true")mounted.reset()});
 observer.observe(card,{attributes:true,attributeFilter:["hidden"]});observer.observe(solution,{attributes:true,attributeFilter:["hidden"]});observer.observe(root,{attributes:true,attributeFilter:["data-answer-mode"]});
 if(typeof updateControl==="function")updateControl();
 return {id,stages:mounted.stages};
}
