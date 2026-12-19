/* Recover independent exact vocabulary consumers without reordering
 * authored terms, conflating synonyms, or overriding alternative wording.
 * Only baseline identity fingerprints are registered; the CSV owns content. */
import {codeFingerprint as fingerprint} from "./central-h446-stage-listings.mjs";
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
const fp=(a,b)=>fingerprint([norm(a),norm(b)]);
const all=(n,s)=>[...n.querySelectorAll(s)];
const leaf=n=>n&&!n.children.length;
function consumers(doc){
 const chip=all(doc,"#overview .vocab-intro-list .vocab-tip").filter(leaf).map(n=>({kind:"chip",node:n,term:n.textContent,value:n.dataset.definition}));
 const intro=all(doc,"#overview .objective-vocab-stage").map(s=>({kind:"intro",node:s.querySelector("[data-objective-vocab-definition] > p"),term:s.querySelector("h2")?.textContent})).filter(c=>leaf(c.node)).map(c=>({...c,value:c.node.textContent}));
 const recall=all(doc,"#vocabulary .vocab-stage").map(s=>({kind:"recall",node:s.querySelector(".vocab-question"),term:s.querySelector(".vocab-answer-value")?.textContent})).filter(c=>leaf(c.node)).map(c=>({...c,value:c.node.textContent}));
 return [...chip,...intro,...recall].filter(c=>norm(c.term)&&norm(c.value));
}
export function planAdditionalVocabulary(doc,index,id,registered,existingOrders){
 const rows=index.vocabulary.get(id)||[],old=new Set(existingOrders.map(String)),candidates=consumers(doc),plan=[],retained=[];
 const keys=new Map();
 for(const p of registered||[]){
  if(old.has(String(p.order)))continue;
  const r=rows.find(r=>r.term_order===p.order);
  if(!r||r.source_path!=="lessons/h446/lesson-"+id+"/index.html"){retained.push({order:p.order,reason:"source_identity"});continue;}
  for(const kind of ["chip","intro","recall"]){
   const baseline=kind==="recall"?p.recall:p.definition;
   if(!baseline){retained.push({order:p.order,kind,reason:"no_stored_retrieval_prompt"});continue;}
   const matches=candidates.filter(c=>c.kind===kind&&norm(c.term)===norm(r.term)&&fp(c.term,c.value)===baseline);
   const current=kind==="recall"?r.retrieval_prompt:r.definition;
   if(matches.length!==1||!norm(current)){retained.push({order:p.order,kind,reason:"no_unique_exact_consumer"});continue;}
   const c=matches[0];
   if(kind==="chip"&&norm(c.node.getAttribute("aria-label"))!==norm(c.term+": "+c.value)){retained.push({order:p.order,kind,reason:"label_boundary"});continue;}
   const entry={order:p.order,kind,term:c.term,before:c.value,after:current,baseline};
   if(!keys.has(c.node))keys.set(c.node,[]);
   keys.get(c.node).push(entry);
  }
 }
 for(const entries of keys.values()){
  if(entries.length===1)plan.push(entries[0]);
  else for(const e of entries)retained.push({order:e.order,kind:e.kind,reason:"multiple_row_owners"});
 }
 return {id,plan,retained};
}
export function applyAdditionalVocabulary(doc,prepared){
 const candidates=consumers(doc),edits=[],connected=[],retained=[...prepared.retained],seen=new Set();
 for(const p of prepared.plan){
  const matches=candidates.filter(c=>c.kind===p.kind&&norm(c.term)===norm(p.term)&&fp(c.term,c.value)===p.baseline);
  if(matches.length!==1||seen.has(matches[0]?.node)){retained.push({order:p.order,kind:p.kind,reason:"runtime_boundary"});continue;}
  const c=matches[0],n=c.node;
  if(p.kind==="chip"){
   if(norm(n.getAttribute("aria-label"))!==norm(c.term+": "+p.before)){retained.push({order:p.order,kind:p.kind,reason:"runtime_label"});continue;}
   edits.push({node:n,attribute:"data-definition",before:n.dataset.definition,after:p.after},{node:n,attribute:"aria-label",before:n.getAttribute("aria-label"),after:c.term+": "+p.after});
  }else edits.push({node:n,before:n.textContent,after:p.after});
  seen.add(n);connected.push({order:p.order,kind:p.kind});
 }
 for(const e of edits){
  if(norm(e.before)===norm(e.after))continue;
  if(e.attribute)e.node.setAttribute(e.attribute,e.after);else e.node.textContent=e.after;
 }
 return {connected,retained,edits};
}
