/* Reuse the approved assessment stepper for already mapped exam-bank cards. */
import {RESPONSE_DATA_URL,responseIndex,mountResponseStepper,loadCanonicalResponse,buildResponseStages} from "./assessment-response-engine.mjs";
const get=async p=>{const r=await fetch(p,{cache:"no-store"});if(!r.ok)throw Error("Source unavailable "+p);return r.text()};
const normalize=s=>String(s??"").replace(/\s+/g," ").trim();
export async function prepareBankResponse(record){
 if(new URLSearchParams(location.search).get("assessment-variants")!=="1")return null;
 const data=JSON.parse(await get(RESPONSE_DATA_URL)),path=location.pathname.replace(/index\.html$/,"");
 if((data.holds||[]).some(h=>h.question_id===record.rhs_question_id))return null;
 if(!data.bindings.some(b=>b.lesson_path===path&&b.question_id===record.rhs_question_id&&b.source==="exam_bank"&&b.activation==="teacher_preview"))return null;
 const index=responseIndex(data),canonical=await loadCanonicalResponse(index,record.rhs_question_id,get);
 if(JSON.stringify(canonical.record)!==JSON.stringify(record))throw Error("Bank source mismatch");
 const stages=buildResponseStages(record,canonical.config,index);
 if(!document.querySelector('link[data-shared-assessment-annotations]')){
  const sheet=document.createElement("link");sheet.rel="stylesheet";sheet.href="/assets/rhs-youdo/assessment-annotation-layout.css";sheet.dataset.sharedAssessmentAnnotations="1";
  await new Promise((resolve,reject)=>{sheet.onload=resolve;sheet.onerror=()=>{sheet.remove();reject(Error("Annotation CSS unavailable"))};document.head.append(sheet)});
 }
 return stages;
}
export function mountBankResponse(card,solution,stages,{j277=false}={}){
 if(!stages||!solution||!card)throw Error("Missing bank host");
 const mounted=mountResponseStepper({card,solution,preparedStages:stages});
 const style=document.createElement("style");style.textContent=`
 @media(min-width:901px){#you-do[data-answer-mode="true"] .assessment-variant-card:not([hidden]),#you-do .assessment-variant-card .rhs-j277-answer-layout{grid-template-columns:minmax(0,2fr) minmax(0,3fr)!important}}
 #you-do .assessment-variant-card .assessment-layout{display:block;min-width:0}
 #you-do .assessment-variant-card .assessment-variant-title{font:700 clamp(18px,1.4vw,24px)/1.3 Arial,sans-serif;color:#214b35;margin:0 0 .6rem}
 #you-do .assessment-variant-card .assessment-variant-scheme{border-top:1px solid #d7ddd8;padding-top:1rem;font-size:clamp(19px,1.5vw,24px);line-height:1.45}
 #you-do .assessment-variant-card .assessment-variant-scheme p{white-space:pre-wrap;overflow-wrap:anywhere}
 #you-do .assessment-variant-card .assessment-layout [hidden]{display:none!important}
 `;document.head.append(style);
 const root=card.closest("#you-do");
 const observer=new MutationObserver(()=>{if(card.hidden||solution.hidden||(!j277&&root?.dataset.answerMode!=="true"))mounted.reset()});
 observer.observe(card,{attributes:true,attributeFilter:["hidden"]});observer.observe(solution,{attributes:true,attributeFilter:["hidden"]});
 if(root&&!j277)observer.observe(root,{attributes:true,attributeFilter:["data-answer-mode"]});
 return mounted;
}
