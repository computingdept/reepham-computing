import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {typedRecallRule} from "../../tools/revision/typed-recall-marking.mjs";
import {orderRecallRule,mountRecallOrder} from "../../tools/revision/order-recall-marking.mjs";
import {matchRecallRule,mountRecallMatch} from "../../tools/revision/match-recall-marking.mjs";
import {revisionProgressCatalogue} from "../../cloudflare/my-work-worker/src/revision-progress-catalogue.mjs";
export {mountRecallOrder,mountRecallMatch};
const hasData=s=>{try{if(!s)return false;const v=JSON.parse(s);return v!==null&&(!Array.isArray(v)||v.length>0);}catch{return true;}};
function list(s){try{const a=JSON.parse(s||"[]");return Array.isArray(a)&&a.every(x=>typeof x==="string")?a:null;}catch{return null;}}
function optionsFor(r){if(r.format==="true_false")return /^(true|false)$/i.test(r.answer)?["True","False"]:null;if(r.format!=="mcq")return null;try{const a=JSON.parse(r.options_json);return Array.isArray(a)&&a.length>=2&&a.every(x=>typeof x==="string")&&a.some(x=>x===r.answer)?a:null;}catch{return null;}}
export function classify(r){const options=optionsFor(r);if(options){const correctIndex=options.findIndex(v=>v.trim().toLowerCase()===r.answer.trim().toLowerCase());return {type:"Choice",options,check:i=>i===correctIndex};}
 const typed=typedRecallRule(r);if(typed)return {type:"Typed",rule:typed};
 const order=orderRecallRule(r);if(order)return {type:"Ordering",rule:order};
 const match=matchRecallRule(r);if(match)return {type:"Matching",rule:match};return null;}
export function taughtChain(lessons,course,id){
 const records=lessons.filter(r=>r.course===course&&["mapped","guided"].includes(r.route_status));
 const byId=new Map(records.map(r=>[r.lesson_id,r]));const start=byId.get(id);
 if(start?.route_status!=="mapped")throw Error("Lesson is not a standard mapped launch");
 const taught=new Set();let next=id;
 while(next){if(taught.has(next)||!byId.has(next))throw Error("Incomplete teaching sequence at "+next);const r=byId.get(next);taught.add(next);
  next=r.previous_taught_lesson_id;
  if(!next&&Number(r.year_sequence)===1){const prior=records.filter(p=>Number(p.year_group)===Number(r.year_group)-1&&!p.next_taught_lesson_id);
   if(prior.length===1)next=prior[0].lesson_id;else if(prior.length>1)throw Error("Ambiguous preceding year");}
 }
 return taught;
}
export function eligiblePool(rows,lessons,course,id){if(!["J277","H446"].includes(course)||!/^\d{3}$/.test(id))throw Error("Invalid launch context");const taught=taughtChain(lessons,course,id);
 return rows.flatMap(r=>{if(r.course!==course||revisionProgressCatalogue[r.question_id]?.[0]!==course||revisionProgressCatalogue[r.question_id]?.[1]!=="auto"||!r.question.trim()||!r.answer.trim()||/protected_legacy/i.test(r.source_status)||r.question_code||hasData(r.question_resources_json))return [];
 const refs=list(r.source_refs_json),declared=list(r.spec_points_json),candidate=list(r.candidate_spec_points_json);if(!refs?.length||!declared||!candidate||declared.length&&candidate.length&&JSON.stringify([...declared].sort())!==JSON.stringify([...candidate].sort()))return [];
 if(!refs.every(ref=>/^L\d{3}$/.test(ref)&&taught.has(ref.slice(1))))return [];
 const marking=classify(r);return marking?[{id:r.question_id,record:r,...marking}]:[];});}
export function eligibleVocabulary(vocabulary,lessons,course,id){
 const taught=taughtChain(lessons,course,id),norm=s=>s.trim().toLowerCase().replace(/\s+/g," ");
 const unique=new Map(),defs=new Map(),ambiguous=new Set();
 for(const r of vocabulary){if(r.course!==course||!taught.has(r.lesson_id)||!r.term?.trim()||!r.definition?.trim()||!["applied_preview_pending","extracted"].includes(r.status))continue;const t=norm(r.term),d=norm(r.definition);if(unique.has(t)&&norm(unique.get(t).definition)!==d)ambiguous.add(t);else if(!unique.has(t))unique.set(t,{id:t,term:r.term,definition:r.definition});if(!defs.has(d))defs.set(d,new Set());defs.get(d).add(t);}
 return [...unique.values()].filter(r=>!ambiguous.has(r.id)&&defs.get(norm(r.definition)).size===1);
}
export function courseRain(vocabulary,course){return [...new Set(vocabulary.filter(r=>r.course===course&&r.term?.trim()).map(r=>r.term))];}
export async function loadSources(){const read=async path=>{const r=await fetch(new URL(path,import.meta.url),{cache:"no-store"});if(!r.ok)throw Error("Source unavailable: "+path);return r.text();};const [raw,sequence,vocab]=await Promise.all([read("../../data/database/do_now.csv"),read("../../data/database/lessons.csv"),read("../../data/database/vocabulary.csv")]);return {rows:parseCurriculumCsv(raw,["course","question_id","source_refs_json","question","answer"]),lessons:parseCurriculumCsv(sequence,["course","lesson_id","route_status","previous_taught_lesson_id"]),vocabulary:parseCurriculumCsv(vocab,["course","lesson_id","term","definition","status"])};}
export async function loadMascot(img){const r=await fetch(new URL("../../synergy-computing-entrance.html",import.meta.url));if(!r.ok)throw Error("Mascot unavailable");const doc=new DOMParser().parseFromString(await r.text(),"text/html");const selector=matchMedia("(prefers-reduced-motion: reduce)").matches?"picture source":"picture img";const node=doc.querySelector(selector)||doc.querySelector("img");const url=node?.getAttribute("srcset")||node?.getAttribute("src");if(!url?.startsWith("data:image/webp;base64,"))throw Error("Approved mascot unavailable");img.src=url;}
