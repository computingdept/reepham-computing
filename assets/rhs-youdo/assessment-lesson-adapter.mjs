// Generic opt-in lesson adapter for original lesson question records.
import {parseCurriculumCsv} from "/data/database/curriculum-csv.mjs";
import {RESPONSE_DATA_URL,responseIndex,resolveResponse,loadCanonicalResponse,mountResponseStepper,buildResponseStages} from "/assets/rhs-youdo/assessment-response-engine.mjs";
const need=(ok,msg)=>{if(!ok)throw Error(msg)},norm=s=>String(s??"").replace(/\s+/g," ").trim(),compact=s=>norm(s).replace(/[\s;,.]/g,"");
const get=async p=>{const r=await fetch(p,{cache:"no-store"});need(r.ok,"Unavailable: "+p);return r.text()};
let installation;
export function install(options={}){return installation??=installOnce(options)}
async function installOnce({ready=[]}={}){
 need(new URLSearchParams(location.search).get("assessment-variants")==="1","Preview not enabled");
 await Promise.all(ready);
 const [csv,v]=await Promise.all([get("/data/database/you_do.csv"),get(RESPONSE_DATA_URL)]);
 const data=JSON.parse(v),path=location.pathname.replace(/index\.html$/,""),bindings=data.bindings.filter(b=>b.lesson_path===path&&b.activation==="teacher_preview"&&b.source==="original_lesson");
 if(!bindings.length)return {connected:[]};
 const all=parseCurriculumCsv(csv,["record_id","question_text","answer_text","marks_label"]),index=responseIndex(data),root=document.querySelector("#you-do"),cards=[...root.querySelectorAll(".youdo-question")],plans=[],seen=new Set();
 // Validate every requested card before any mutation; binding order is not identity.
 for(const binding of bindings){
  const id=binding.question_id;
  need(Number.isInteger(binding.question_index)&&binding.question_index>=0&&!seen.has(binding.question_index),"Invalid or duplicate source binding");seen.add(binding.question_index);
  const rows=all.filter(r=>r.record_id===id),row=rows[0];
  const {entry,record,config}=await loadCanonicalResponse(index,id,get);
  const card=cards[binding.question_index],prompt=card?.querySelector(".youdo-question-prompt h2"),solution=card?.querySelector(".youdo-solution");
  need(rows.length===1&&"/"+row.source_path.replace(/index\.html$/,"")===path&&row.question_stage===String(binding.question_index+1)&&row.marks_label==="["+entry?.record?.marks+"]"&&row.question_text===entry?.source_question&&row.answer_text===entry.source_rule&&entry.record.rhs_verified_marking_rule===row.answer_text&&entry.record.rhs_question_text===row.question_text&&resolveResponse(index,entry.record),"Source changed");
  need(cards.length===binding.expected_question_count&&norm(prompt?.textContent)===entry.source_prompt&&compact(solution?.textContent)===compact(row.answer_text)&&!card.querySelector("pre,code,table,svg,img,figure,.rhs-feedback-model"),"Original lesson changed");
  // Precompute to validate evidence before any card changes.
  const stages=buildResponseStages(record,config,index);
  plans.push({id,card,solution,stages});
 }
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
 const connected=[];
 for(const {id,card,solution,stages} of plans){
  const mounted=mountResponseStepper({card,solution,preparedStages:stages});
  const observer=new MutationObserver(()=>{if(card.hidden||solution.hidden||root.dataset.answerMode!=="true")mounted.reset()});
  observer.observe(card,{attributes:true,attributeFilter:["hidden"]});observer.observe(solution,{attributes:true,attributeFilter:["hidden"]});observer.observe(root,{attributes:true,attributeFilter:["data-answer-mode"]});
  connected.push({id,stages:mounted.stages});
 }
 if(typeof updateControl==="function")updateControl();
 return {...(connected.length===1?connected[0]:{}),connected};
}
