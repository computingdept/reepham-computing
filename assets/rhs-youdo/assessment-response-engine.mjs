/* Subject-independent assessment response rendering. Uses existing answer/annotation CSS; no grading. */
import {parseBank} from "./student-answer-pilot.mjs";
import {fingerprint,feedbackMarkup} from "./exam-feedback-preview.mjs";
import {bandedResponseMarkup} from "./banded-response-preview.mjs";
import {attachAssessmentAnnotations} from "./assessment-annotation-layout.mjs";
export const RESPONSE_DATA_URL="/data/database/assessment-response-variants.json";
const requireValid=(ok,msg)=>{if(!ok)throw Error(msg)};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nonempty=s=>typeof s==="string"&&!!s.trim();
export function responseIndex(data){
 requireValid(data?.schema_version===2&&data.policies&&Array.isArray(data.groups),"Invalid assessment data");
 const map=new Map();
 for(const g of data.groups){
  requireValid(nonempty(g.question_id)&&!map.has(g.question_id),"Duplicate or missing question ID");
  const policy=Object.hasOwn(data.policies,g.framework)?data.policies[g.framework]:null;
  requireValid(policy&&["point","labels"].includes(policy.kind)&&Array.isArray(policy.labels)&&Array.isArray(g.criteria)&&g.criteria.length&&g.criteria.every(nonempty)&&new Set(g.criteria).size===g.criteria.length,"Invalid response policy");
  if(policy.kind==="labels")requireValid(policy.labels.length===g.criteria.length&&new Set(policy.labels.map(l=>l.key)).size===policy.labels.length&&policy.labels.every(l=>g.criteria.includes(l.key)&&nonempty(l.short)&&nonempty(l.name)&&["point","example","explain"].includes(l.tone)),"Invalid label policy");
  requireValid(/^[0-9a-f]{8}$/.test(g.canonical_fingerprint)&&Array.isArray(g.variants),"Invalid response group");
  const ids=new Set();
  for(const v of g.variants){
   requireValid(nonempty(v.id)&&!ids.has(v.id)&&["alternative_correct","misconception","missing_evidence"].includes(v.kind)&&nonempty(v.answer)&&Array.isArray(v.evidence)&&Array.isArray(v.issues)&&nonempty(v.review_status),"Invalid response variant");
   ids.add(v.id);anchors(g,v);
   requireValid(v.kind!=="alternative_correct"||!v.issues.length,"Correct alternative contains issues");
   requireValid(v.kind!=="misconception"||v.issues.some(i=>i.type==="misconception"),"Misconception missing");
   requireValid(v.kind!=="missing_evidence"||v.issues.some(i=>i.type==="missing"),"Missing evidence not identified");
  }
  map.set(g.question_id,{group:g,policy});
 }
 return map;
}
function anchors(g,v){
 const entries=[...v.evidence.map(e=>({...e,credit:true})),...v.issues.map(e=>({...e,credit:false}))];
 for(const e of entries){
  requireValid(g.criteria.includes(e.criterion),"Unknown marking criterion");
  if(!e.credit){requireValid(["missing","misconception"].includes(e.type)&&nonempty(e.explanation),"Invalid teaching issue");if(e.type==="missing"){requireValid(e.anchor===null,"Missing evidence cannot have an anchor");continue}}
  requireValid(nonempty(e.anchor)&&!e.anchor.includes("\n")&&v.answer.indexOf(e.anchor)>=0&&v.answer.indexOf(e.anchor,v.answer.indexOf(e.anchor)+e.anchor.length)===-1,"Missing or ambiguous evidence anchor");
 }
 const spans=entries.filter(e=>e.anchor).map(e=>({...e,pos:v.answer.indexOf(e.anchor)})).sort((a,b)=>a.pos-b.pos);
 requireValid(spans.every((e,i)=>!i||e.pos>=spans[i-1].pos+spans[i-1].anchor.length),"Overlapping evidence");
 return spans;
}
export function resolveResponse(index,record){
 const item=index.get(record?.rhs_question_id);
 requireValid(item&&item.group.canonical_fingerprint===fingerprint(record),"Assessment source changed or missing; review required");
 return item;
}
// Canonical records stay in their existing source. Imports can add new source
// adapters without changing response policies or the renderer.
// Neutral question contract for future imports. Legacy source adapters stay intact.
export function normalizeQuestion(q){
 requireValid(nonempty(q?.id)&&nonempty(q.question)&&nonempty(q.model_answer)&&nonempty(q.marking_guidance)&&Number.isInteger(Number(q.marks))&&Number(q.marks)>0,"Invalid canonical question");
 return {rhs_question_id:q.id,marks:String(q.marks),rhs_question_text:q.question,model_student_answer:q.model_answer,rhs_verified_marking_rule:q.marking_guidance};
}
const dataPath=p=>typeof p==="string"&&p.startsWith("data/")&&!p.split("/").some(x=>x===".."||x===".")&&!/[?#\\]/.test(p);
export async function loadCanonicalResponse(index,id,read){
 const source=index.get(id)?.group.canonical_source;
 requireValid(source&&dataPath(source.path),"Canonical source not registered");
 let record,config,entry=null;
 if(source.kind==="original_lesson"){
  const rows=JSON.parse(await read("/"+source.path)).records.filter(e=>e.record_id===id);
  requireValid(rows.length===1,"Canonical lesson source not unique");entry=rows[0];({record,config}=entry);
 }else if(source.kind==="exam_bank"){
  record=parseBank(await read("/"+source.path)).get(id);
  requireValid(dataPath(source.config),"Invalid configuration path");config=JSON.parse(await read("/"+source.config))[id];
 }else if(source.kind==="question_record"){
  const rows=JSON.parse(await read("/"+source.path)).records.filter(q=>q.id===id);
  requireValid(rows.length===1,"Canonical question source not unique");entry=rows[0];record=normalizeQuestion(entry);config=entry.annotation_config;
 }else throw Error("Unsupported canonical source");
 requireValid(record?.rhs_question_id===id&&config,"Canonical question or annotation configuration missing");
 resolveResponse(index,record);
 return {record,config,entry};
}
export function variantMarkup(group,variant,policy){
 const spans=anchors(group,variant),labels=new Map(policy.labels.map(l=>[l.key,l]));
 let cursor=0,body="";
 for(const e of spans){
  body+=esc(variant.answer.slice(cursor,e.pos));
  if(e.credit&&policy.kind==="point")body+='<span class="rhs-mark-target"><span class="rhs-award-tick" title="'+esc(e.criterion.replaceAll("_"," "))+'">✓</span>'+esc(e.anchor)+'</span>';
  else{const l=e.credit?labels.get(e.criterion):{short:"×",name:"Misconception: "+e.explanation,tone:"explain"};requireValid(l,"Unknown label");body+='<span class="rhs-band-teaching-target rhs-band-tone-'+l.tone+'" data-label="'+esc(l.short)+'" title="'+esc(l.name)+'">'+esc(e.anchor)+'</span>'}
  cursor=e.pos+e.anchor.length;
 }
 body+=esc(variant.answer.slice(cursor));
 const notes=variant.issues.length?'<div class="rhs-feedback-notes"><p><strong>Review:</strong></p>'+variant.issues.map(e=>'<p>'+esc((e.type==="missing"?"Missing: ":"Misconception: ")+e.explanation)+'</p>').join("")+'</div>':"";
 return '<div class="rhs-feedback-model"><div class="'+(policy.kind==="point"?"rhs-feedback-answer":"rhs-unannotated-ink rhs-band-teaching-ink")+'">'+body+'</div>'+notes+'</div>';
}
const TITLES={alternative_correct:"Alternative correct answer",misconception:"Misconception example",missing_evidence:"Missing evidence example"};
// Presentation only: remove an exact duplicate model answer from an explicitly
// labelled composite source. Preserve the entire original source rule in stages.scheme.
// If the format or answer differs, do not infer where marking guidance begins.
export function displayMarkScheme(record){
 const rule=record.rhs_verified_marking_rule;
 const match=String(rule).match(/^MODEL ANSWER · (\d+) MARKS? (.*?) Marking: (.+)$/s);
 const norm=s=>String(s).replace(/\s+/g," ").trim();
 if(!match||match[1]!==String(record.marks)||!match[3].trim()||
    (String(rule).match(/ Marking: /g)||[]).length!==1||
    norm(match[2])!==norm(record.model_student_answer))return rule;
 return match[3].trim();
}
export function buildResponseStages(record,config,index,{canonicalMarkup}={}){
 const {group,policy}=resolveResponse(index,record);
 // Existing point/band adapters preserve canonical display. Other curricula can supply
 // an explicit canonical evidence list using their own policy, without course-ID logic.
 let canonical;
 if(canonicalMarkup)canonical=canonicalMarkup(record,config,policy);
 else if(Array.isArray(config?.canonical_evidence)){
  requireValid(config.fingerprint===fingerprint(record),"Canonical evidence requires review");
  canonical=variantMarkup(group,{answer:record.model_student_answer,evidence:config.canonical_evidence,issues:[]},policy);
 }else if(policy.kind==="point")canonical=feedbackMarkup(record,config,{includeFeedback:false});
 else canonical=bandedResponseMarkup(record,config);
 requireValid(nonempty(record.rhs_verified_marking_rule),"Existing mark scheme missing");
 const responses=[{title:"Model answer",html:canonical},...group.variants.map(v=>({title:TITLES[v.kind],html:variantMarkup(group,v,policy)}))];
 return {responses,scheme:record.rhs_verified_marking_rule,displayScheme:displayMarkScheme(record)};
}
export function mountResponseStepper({card,solution,record,config,index,canonicalMarkup,preparedStages}){
 const {responses,scheme:rule,displayScheme}=preparedStages||buildResponseStages(record,config,index,{canonicalMarkup});
 const stepper=document.createElement("div");stepper.className="lesson-stepper assessment-layout";
 const title=document.createElement("h2");title.className="assessment-variant-title";
 const answer=document.createElement("div"),scheme=document.createElement("div");scheme.className="assessment-variant-scheme";
 const schemeTitle=document.createElement("h2");schemeTitle.className="assessment-variant-title";schemeTitle.textContent="Existing mark scheme";
 const p=document.createElement("p");p.textContent=displayScheme??rule;scheme.append(schemeTitle,p);stepper.append(title,answer,scheme);
 const last=responses.length+1;let stage=0,rendered=null;
 function show(n){
  stage=n;stepper.dataset.variantStage=String(n);title.hidden=n===0;title.textContent=n===0?"":responses[Math.min(n,responses.length)-1].title;answer.hidden=n===0;scheme.hidden=n!==last;
  const k=n===0?null:Math.min(n,responses.length)-1;
  if(k!==rendered){answer.replaceChildren();if(k!==null){answer.innerHTML=responses[k].html;answer.querySelector(".rhs-feedback-total")?.remove();answer.querySelector(".rhs-band-assessment")?.remove();attachAssessmentAnnotations(answer,null);}rendered=k;}
  if(n===last)solution.scrollTop=scheme.getBoundingClientRect().top-solution.getBoundingClientRect().top+solution.scrollTop-8;else solution.scrollTop=0;
  if(n>0&&n!==last)requestAnimationFrame(()=>{if(!card.hidden&&!solution.hidden&&stage===n){const body=answer.querySelector(".rhs-feedback-answer,.rhs-band-teaching-ink");if(body)body.getBoundingClientRect();}});
 }
 card.classList.add("assessment-variant-card");solution.replaceChildren(stepper);
 stepper.lessonStepper={canStep:d=>stage+d>=0&&stage+d<=last,step(d){if(!this.canStep(d))return false;show(stage+d);return true}};
 show(0);
 return {stepper,reset:()=>show(0),stages:last+1};
}
