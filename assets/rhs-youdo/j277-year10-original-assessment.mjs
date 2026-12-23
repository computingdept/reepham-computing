/* Year 10 original lesson assessment adapter. Derive from the existing CSV;
 * never publish proposed exam-bank replacements or invent marking credits. */
import {parseInventory} from "../../data/database/central-question-placements.mjs";
import {fingerprint} from "./exam-feedback-preview.mjs";
import {responseIndex,buildResponseStages} from "./assessment-response-engine.mjs";
import {mountBankResponse} from "./assessment-bank-host.mjs";
const compact=s=>String(s??"").replace(/\s+/g,"");
const cleanQuestion=s=>String(s??"").split(/\n\s*\nSource:\s*/i)[0].replace(/\s*\[\d+(?:\s*marks?)?\]\s*$/i,"").trim();
export function originalYear10Candidates(csv){
 const records=[],holds=[];
 for(const r of parseInventory(csv)){
  if(r.course!=="J277"||+r.lesson_id<1||+r.lesson_id>95||r.record_type!=="exam_question"||
     r.mapping_status!=="live_prompt_match"||[r.question_code,r.answer_code,r.question_visuals,r.answer_visuals].some(x=>x!=="[]"))continue;
  const m=r.marks_label.match(/^(\d+) MARKS?$/i),segments=r.answer_text.split("MODEL ANSWER · MARKING POINTS");
  if(!m||segments.length!==2)continue;
  const marks=Number(m[1]),parts=segments[1].trim().split(/\[1\]/);
  if(parts.length!==marks+1||parts.pop().trim()||parts.some(p=>!p.trim()||/\[\d+\]/.test(p)))continue;
  const points=parts.map(p=>p.trim()),answer=points.join("\n");
  // Original trace-code question is specialist even though inventory code fields are empty.
  if(/^\d+ MARKS?\s*TRACE CODE\b/i.test(r.question_text)){holds.push(r.record_id);continue}
  if(points.some(p=>p.includes("\n")||answer.indexOf(p,answer.indexOf(p)+p.length)!==-1)){holds.push(r.record_id);continue}
  const record={rhs_question_id:r.record_id,marks:String(marks),rhs_question_text:r.question_text,model_student_answer:answer,rhs_verified_marking_rule:segments[1].trim()};
  const config={format:"prose",fingerprint:fingerprint(record),groups:points.map((p,i)=>["Existing marking point "+(i+1),p,p,0])};
  const group={question_id:r.record_id,canonical_fingerprint:config.fingerprint,framework:"point",criteria:points.map((_,i)=>"point_"+(i+1)),variants:[]};
  records.push({lesson:r.lesson_id,slot:Number(r.answer_stage)-4,record,config,group,points});
 }
 return {records,holds};
}
function compatible(item,q,card){
 if(!q||!card||q.visual||q.workedMarkup||card.querySelector("svg,img,table,pre,code,figure,.rhs-y-visual"))return false;
 const raw=String(q.question??"");
 const tariff=raw.match(/\[(\d+)(?:\s*marks?)?\]\s*(?:\n\s*\nSource:|$)/i);
 if(!tariff||Number(tariff[1])!==Number(item.record.marks))return false;
 const expected=compact(item.record.rhs_question_text.replace(/^\d+ MARKS?/i,""));
 if(compact(cleanQuestion(raw))!==expected)return false;
 // The inventory captures the rendered marking list, whose separators
 // are removed by the existing creditedPoints formatter. Compare every
 // credit and its wording, not the unrendered source punctuation.
 const credits=window.RHSYouDoLayout?.creditedPoints(q.answer,Number(item.record.marks));
 if(credits){
  if(credits.length!==item.points.length||credits.some((p,i)=>p.marks!==1||compact(p.text)!==compact(item.points[i])))return false;
  const displayed=[...card.querySelectorAll(".rhs-credited-points > li")];
  if(displayed.length!==credits.length||displayed.some((li,i)=>compact(li.querySelector(".rhs-credited-text")?.textContent)!==compact(item.points[i])||li.querySelector(".rhs-credited-mark")?.textContent.trim()!=="[1]"))return false;
 }else if(compact(q.answer)!==compact(item.record.rhs_verified_marking_rule))return false;
 const prompt=card.querySelector(".rhs-y-question"),solution=card.querySelector(".rhs-y-model");
 return !!prompt&&!!solution&&compact(cleanQuestion(prompt.querySelector("p")?.textContent))===expected;
}
async function styles(){
 const paths=["unannotated-model-answer.css","exam-feedback-preview.css","assessment-annotation-layout.css"];
 await Promise.all(paths.map(name=>new Promise((resolve,reject)=>{
  const href="/assets/rhs-youdo/"+name;
  if([...document.querySelectorAll("link[rel=stylesheet]")].some(s=>s.getAttribute("href")===href)){resolve();return}
  const sheet=document.createElement("link");sheet.rel="stylesheet";sheet.href=href;
  sheet.onload=resolve;sheet.onerror=()=>{sheet.remove();reject(Error("Assessment CSS unavailable: "+name))};document.head.append(sheet);
 })));
}
export async function installYear10OriginalResponses(host,lesson,questions,stages){
 if(!host||+lesson<1||+lesson>95||new URLSearchParams(location.search).get("assessment-variants")!=="1")return;
 const read=await fetch("/data/database/you_do.csv",{cache:"no-store"});
 if(!read.ok)throw Error("Original lesson database unavailable");
 const {records,holds}=originalYear10Candidates(await read.text());
 const index=responseIndex({schema_version:2,policies:{point:{kind:"point",labels:[]}},groups:records.map(r=>r.group)});
 const cards=stages.filter(s=>s.classList.contains("rhs-y-mark-stage"));
 const plans=[],unmatched=[];
 for(const item of records.filter(r=>r.lesson===lesson)){
  const card=cards[item.slot],q=questions[item.slot];
  if(!compatible(item,q,card)){unmatched.push(item.record.rhs_question_id);continue}
  plans.push({item,card,solution:card.querySelector(".rhs-y-model"),stages:buildResponseStages(item.record,item.config,index)});
 }
 if(plans.length)await styles();
 for(const p of plans){
  mountBankResponse(p.card,p.solution,p.stages,{j277:true});
  p.card.dataset.assessmentQuestionId=p.item.record.rhs_question_id;
 }
 host.dataset.rhsYear10Progressive=JSON.stringify({mounted:plans.map(p=>p.item.record.rhs_question_id),unmatched,holds:holds.filter(id=>id.startsWith("J277-"+lesson+"-"))});
}
