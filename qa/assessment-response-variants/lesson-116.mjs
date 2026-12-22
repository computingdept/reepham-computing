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
 const rows=parseCurriculumCsv(csv,["record_id","question_text","answer_text","marks_label"]),entries=JSON.parse(reg).records.filter(x=>x.lesson_id==="116"),group=JSON.parse(v).groups.find(x=>x.question_id===id);
 const root=document.querySelector("#you-do"),cards=[...root.querySelectorAll(".youdo-question")];
 need(cards.length===3&&entries.length===3,"Unexpected lesson question count");
 // Validate all three source identities and prepare all models before any DOM change.
 const plans=cards.map((card,i)=>{
  const entry=entries.find(e=>e.record_id==="H446-116-YD-0"+(i+1)),matches=rows.filter(r=>r.record_id===entry?.record_id),row=matches[0];
  const prompt=card.querySelector(".youdo-question-prompt h2"),solution=card.querySelector(".youdo-solution");
  need(matches.length===1&&row.course==="H446"&&row.lesson_id==="116"&&row.question_stage===String(i+1)&&row.marks_label==="["+entry.record.marks+"]"&&row.question_text===entry.source_question&&row.answer_text===entry.source_rule&&entry.record.rhs_verified_marking_rule===row.answer_text&&entry.record.rhs_question_text===row.question_text,"Source changed: question "+(i+1));
  need(norm(prompt?.textContent)===entry.source_prompt&&compact(solution?.textContent)===compact(row.answer_text)&&!card.querySelector("pre,code,table,svg,img,figure,.rhs-feedback-model"),"Original lesson changed: question "+(i+1));
  const models=[feedbackMarkup(entry.record,entry.config,{includeFeedback:false})];
  if(i===2){need(group?.canonical_fingerprint===fingerprint(entry.record),"Variant source changed");models.push(...group.variants.map(x=>variantMarkup(group,x)));}
  return {card,solution,row,models};
 });
 const titles=["Student model answer","Alternative correct answer","Misconception example","Missing evidence example"];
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
 for(const {card,solution,row,models} of plans){
 const stepper=document.createElement("div");stepper.className="lesson-stepper assessment-layout";
 const title=document.createElement("h2");title.className="assessment-variant-title";
 const answer=document.createElement("div"),scheme=document.createElement("div");scheme.className="assessment-variant-scheme";
 const schemeTitle=document.createElement("h2");schemeTitle.className="assessment-variant-title";schemeTitle.textContent="Existing mark scheme";
 const p=document.createElement("p");p.textContent=row.answer_text;scheme.append(schemeTitle,p);stepper.append(title,answer,scheme);
 const last=models.length+1;let stage=0,rendered=null;
 function show(n){
  stage=n;stepper.dataset.variantStage=String(n);title.hidden=n===0;title.textContent=titles[Math.min(n,models.length)-1]||"";answer.hidden=n===0;scheme.hidden=n!==last;
  const k=n===0?null:Math.min(n,models.length)-1;
  if(k!==rendered){answer.replaceChildren();if(k!==null){answer.innerHTML=models[k];answer.querySelector(".rhs-feedback-total")?.remove();attachAssessmentAnnotations(answer,null);}rendered=k;}
  if(n===last)solution.scrollTop=scheme.getBoundingClientRect().top-solution.getBoundingClientRect().top+solution.scrollTop-8;else solution.scrollTop=0;
 }
 card.classList.add("assessment-variant-card");card.dataset.assessmentQuestion=row.record_id;solution.replaceChildren(stepper);
 stepper.lessonStepper={canStep:d=>stage+d>=0&&stage+d<=last,step(d){if(!this.canStep(d))return false;show(stage+d);return true}};
 show(0);
 const observer=new MutationObserver(()=>{if(card.hidden||solution.hidden||root.dataset.answerMode!=="true")show(0)});
 observer.observe(card,{attributes:true,attributeFilter:["hidden"]});observer.observe(solution,{attributes:true,attributeFilter:["hidden"]});observer.observe(root,{attributes:true,attributeFilter:["data-answer-mode"]});
 }
 // Explicit deep link opens an existing lesson review card directly, not a separate preview.
 const start=new URLSearchParams(location.search).get("assessment-start");
 if(/^[123]$/.test(start||"")&&root.classList.contains("active")){
  h446ShowSingleAnswer(root,Number(start)-1);
  plans[Number(start)-1].solution.querySelector(".lesson-stepper").lessonStepper.step(1);
  updateSignals("you-do");
 }
 if(typeof updateControl==="function")updateControl();
 return {id,questions:3,stages:6};
}
