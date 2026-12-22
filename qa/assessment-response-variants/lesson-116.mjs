// Single-lesson teacher review. Uses existing classroom stepper and source records.
import {parseCurriculumCsv} from "/data/database/curriculum-csv.mjs";
import {fingerprint,feedbackMarkup} from "/assets/rhs-youdo/exam-feedback-preview.mjs";
import {attachAssessmentAnnotations} from "/assets/rhs-youdo/assessment-annotation-layout.mjs";
const id="H446-116-YD-03",need=(ok,msg)=>{if(!ok)throw Error(msg)},norm=s=>String(s??"").replace(/\s+/g," ").trim(),compact=s=>norm(s).replace(/[\s;,.]/g,"");
const get=async p=>{const r=await fetch(p,{cache:"no-store"});need(r.ok,"Unavailable: "+p);return r.text()};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function variantMarkup(g,x){
 const spans=[...x.evidence.map(e=>({...e,credit:true})),...x.issues.filter(e=>e.anchor).map(e=>({...e,credit:false}))].map(e=>({...e,pos:x.answer.indexOf(e.anchor)})).sort((a,b)=>a.pos-b.pos);
 let cursor=0,body="";
 for(const e of spans){
  need(g.criteria.includes(e.criterion)&&e.anchor&&e.pos>=cursor&&x.answer.indexOf(e.anchor,e.pos+e.anchor.length)===-1,"Invalid evidence anchor");
  body+=esc(x.answer.slice(cursor,e.pos));
  body+=e.credit?'<span class="rhs-mark-target"><span class="rhs-award-tick" title="'+esc(e.criterion.replaceAll("_"," "))+'">✓</span>'+esc(e.anchor)+'</span>':'<span class="rhs-band-teaching-target rhs-band-tone-explain" data-label="×" title="'+esc("Misconception: "+e.explanation)+'">'+esc(e.anchor)+'</span>';
  cursor=e.pos+e.anchor.length;
 }
 body+=esc(x.answer.slice(cursor));
 return '<div class="rhs-feedback-model"><div class="rhs-feedback-answer">'+body+'</div>'+(x.issues.length?'<div class="rhs-feedback-notes"><p><strong>Review:</strong></p>'+x.issues.map(e=>'<p>'+esc((e.type==="missing"?"Missing: ":"Misconception: ")+e.explanation)+'</p>').join("")+'</div>':"")+'</div>';
}
export async function install(){
 need(/^\/lessons\/h446\/lesson-116\/(?:index\.html)?$/.test(location.pathname)&&new URLSearchParams(location.search).get("assessment-variants")==="1","Preview not enabled");
 await Promise.all([window.H446OriginalYouDoReady,window.H446PlainBankReady]);
 const [csv,reg,v]=await Promise.all([get("/data/database/you_do.csv"),get("/data/database/original-model-answer-candidates.json"),get("/qa/assessment-response-variants/variants.json")]);
 const rows=parseCurriculumCsv(csv,["record_id","question_text","answer_text","marks_label"]).filter(r=>r.record_id===id),entry=JSON.parse(reg).records.find(x=>x.record_id===id),group=JSON.parse(v).groups.find(x=>x.question_id===id),row=rows[0];
 const root=document.querySelector("#you-do"),cards=[...root.querySelectorAll(".youdo-question")],card=cards[2],prompt=card?.querySelector(".youdo-question-prompt h2"),solution=card?.querySelector(".youdo-solution");
 need(rows.length===1&&row.course==="H446"&&row.lesson_id==="116"&&row.question_stage==="3"&&row.marks_label==="[8]"&&row.question_text===entry?.source_question&&row.answer_text===entry.source_rule&&entry.record.rhs_verified_marking_rule===row.answer_text&&entry.record.rhs_question_text===row.question_text&&group?.canonical_fingerprint===fingerprint(entry.record),"Source changed");
 need(cards.length===3&&norm(prompt?.textContent)===entry.source_prompt&&compact(solution?.textContent)===compact(row.answer_text)&&!card.querySelector("pre,code,table,svg,img,figure,.rhs-feedback-model"),"Original lesson changed");
 const models=[feedbackMarkup(entry.record,entry.config,{includeFeedback:false}),...group.variants.map(x=>variantMarkup(group,x))];
 const titles=["","Student model answer","Alternative correct answer","Misconception example","Missing evidence example","Existing mark scheme"];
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
 const stepper=document.createElement("div");stepper.className="lesson-stepper assessment-layout";
 const title=document.createElement("h2");title.className="assessment-variant-title";
 const answer=document.createElement("div"),scheme=document.createElement("div");scheme.className="assessment-variant-scheme";
 const schemeTitle=document.createElement("h2");schemeTitle.className="assessment-variant-title";schemeTitle.textContent="Existing mark scheme";
 const p=document.createElement("p");p.textContent=row.answer_text;scheme.append(schemeTitle,p);stepper.append(title,answer,scheme);
 let stage=0,rendered=null;
 function show(n){
  stage=n;stepper.dataset.variantStage=String(n);title.hidden=n===0;title.textContent=n===5?titles[4]:titles[n];answer.hidden=n===0;scheme.hidden=n!==5;
  const k=n===0?null:Math.min(n,4)-1;
  if(k!==rendered){answer.replaceChildren();if(k!==null){answer.innerHTML=models[k];answer.querySelector(".rhs-feedback-total")?.remove();attachAssessmentAnnotations(answer,null);}rendered=k;}
  if(n===5)solution.scrollTop=scheme.getBoundingClientRect().top-solution.getBoundingClientRect().top+solution.scrollTop-8;else solution.scrollTop=0;
  if(n>0&&n!==5)requestAnimationFrame(()=>{if(!card.hidden&&!solution.hidden&&stage===n){const body=answer.querySelector(".rhs-feedback-answer");if(body)body.getBoundingClientRect();}});
 }
 card.classList.add("assessment-variant-card");solution.replaceChildren(stepper);
 stepper.lessonStepper={canStep:d=>stage+d>=0&&stage+d<=5,step(d){if(!this.canStep(d))return false;show(stage+d);return true}};
 show(0);
 const observer=new MutationObserver(()=>{if(card.hidden||solution.hidden||root.dataset.answerMode!=="true")show(0)});
 observer.observe(card,{attributes:true,attributeFilter:["hidden"]});observer.observe(solution,{attributes:true,attributeFilter:["hidden"]});observer.observe(root,{attributes:true,attributeFilter:["data-answer-mode"]});
 if(typeof updateControl==="function")updateControl();
 return {id,stages:6};
}
