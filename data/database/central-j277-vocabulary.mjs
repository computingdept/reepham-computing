import {parseCurriculumCsv} from "./curriculum-csv.mjs";
import {replaceText} from "./central-j277-early-core.mjs";
// Vocabulary has three existing classroom consumers: overview chip,
// staged overview definition and retrieval card. Preserve all their DOM.
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,"0")).join("");
const pairHash=(term,definition)=>hash(JSON.stringify([norm(term),norm(definition)]));
const unique=(nodes,predicate)=>{const matched=nodes.filter(predicate);return matched.length===1?matched[0]:null;};
function readRows(sources,id){
 const regs=parseCurriculumCsv(sources.catchup,["course","lesson_id","stage_order","protected"]).filter(r=>r.course==="J277"&&r.lesson_id===id);
 if(regs.length!==5||regs.some(r=>r.protected!=="no"))return [];
 return parseCurriculumCsv(sources.vocabulary,["course","lesson_id","term_order","term","definition","source_path","retrieval_prompt"]).filter(r=>r.course==="J277"&&r.lesson_id===id);
}
function view(doc){
 const chips=[...doc.querySelectorAll("#overview .vocab-intro-list .vocab-tip")].map(chip=>({term:chip,definition:chip.dataset.definition,chip}));
 const overview=[...doc.querySelectorAll("#overview .objective-vocab-stage")].map(stage=>({term:stage.querySelector("h2"),definition:stage.querySelector("[data-objective-vocab-definition] > p:not(.objective-vocab-support)"),stage}));
 const termMode=doc.querySelector("#vocabulary")?.dataset.vocabFlow==="term-definition";
 const recall=[...doc.querySelectorAll("#vocabulary .vocab-stage")].map(stage=>({term:stage.querySelector(termMode?".vocab-term-heading":".vocab-answer-value"),definition:stage.querySelector(termMode?".vocab-definition-value":".vocab-question"),stage}));
 return {chips,overview,recall};
}
const value=p=>[norm(p?.term?.textContent),norm(typeof p?.definition==="string"?p.definition:p?.definition?.textContent)];
function matchViews(doc,term,definition){
 const v=view(doc),matches={};
 for(const [key,list] of Object.entries(v)){
  const p=unique(list,x=>{const [t,d]=value(x);return t===norm(term)&&d===norm(definition);});
  if(!p)return null;
  matches[key]=list.indexOf(p);
 }
 return matches;
}
function resolveSlots(doc,positions){
 const v=view(doc),selected={};
 for(const key of ["chips","overview","recall"]){const p=v[key][positions[key]];if(!p?.term||p.definition==null)return null;selected[key]=p;}
 return selected;
}
function stageText(node,next,operations){
 if(norm(node.textContent)===norm(next))return true;
 const clone=node.cloneNode(true);
 if(!replaceText(clone,next))return false;
 const walk=x=>{const w=x.ownerDocument.createTreeWalker(x,4),a=[];for(let t=w.nextNode();t;t=w.nextNode())a.push(t);return a;};
 const before=walk(node),after=walk(clone);
 if(before.length!==after.length)return false;
 operations.push(()=>before.forEach((leaf,i)=>{if(leaf.data!==after[i].data)leaf.data=after[i].data;}));
 return true;
}
function commitTerm(slots,term,definition){
 const operations=[];
 for(const p of Object.values(slots)){
  if(!stageText(p.term,term,operations))return false;
  if(typeof p.definition!=="string"&&!stageText(p.definition,definition,operations))return false;
  if(p.chip){
   const [oldTerm,oldDef]=value(p),aria=p.chip.getAttribute("aria-label");
   operations.push(()=>{p.chip.dataset.definition=definition;if(aria===oldTerm+": "+oldDef)p.chip.setAttribute("aria-label",term+": "+definition);});
  }
  if(p.stage){
   const [oldTerm,oldDef]=value(p);
   operations.push(()=>{if(p.stage.dataset.vocabTerm===oldTerm)p.stage.dataset.vocabTerm=term;if(p.stage.dataset.vocabDefinition===oldDef)p.stage.dataset.vocabDefinition=definition;});
  }
 }
 operations.forEach(fn=>fn());
 return true;
}
export async function captureVocabulary(doc,id,sources){
 const proof=[],held=[];
 for(const r of readRows(sources,id)){
  const order=Number(r.term_order),positions=matchViews(doc,r.term,r.definition);
  if(!Number.isInteger(order)||order<1||!r.term.trim()||!r.definition.trim()||!positions||!r.source_path.startsWith("lessons/j277/")||(r.retrieval_prompt&&norm(r.retrieval_prompt)!==norm(r.definition))){held.push({order,reason:"Exact three-surface match not established"});continue;}
  proof.push({order,source_path:r.source_path,originalHash:await pairHash(r.term,r.definition),positions});
 }
 return {proof,held};
}
export async function applyVocabulary(doc,id,sources,proof){
 const rows=readRows(sources,id),report={connected:[],held:[]};
 for(const p of proof||[]){
  const matching=rows.filter(r=>Number(r.term_order)===p.order&&r.source_path===p.source_path),slots=resolveSlots(doc,p.positions);
  if(matching.length!==1||!slots){report.held.push([p.order,"source or placement mismatch"]);continue;}
  const hashes=await Promise.all(Object.values(slots).map(x=>pairHash(...value(x))));
  if(hashes.some(h=>h!==p.originalHash)){report.held.push([p.order,"original placement changed"]);continue;}
  const r=matching[0];
  if(!r.term.trim()||!r.definition.trim()||!commitTerm(slots,r.term,r.definition)){report.held.push([p.order,"edit crosses existing markup"]);continue;}
  report.connected.push(p.order);
 }
 return report;
}
export function vocabularySnapshot(doc){
 return Object.fromEntries(Object.entries(view(doc)).map(([k,list])=>[k,list.map(value)]));
}
export async function connectVocabulary(doc,id,fetchSource=fetch){
 const urls=["vocabulary.csv","catchup.csv","j277-vocabulary-placement-register.json"];
 const responses=await Promise.all(urls.map(n=>fetchSource("/data/database/"+n,{cache:"no-store"})));
 if(responses.some(r=>!r.ok))throw Error("J277 vocabulary source unavailable");
 const [vocabulary,catchup,register]=await Promise.all([responses[0].text(),responses[1].text(),responses[2].json()]);
 return applyVocabulary(doc,id,{vocabulary,catchup},register.lessons[id]);
}
