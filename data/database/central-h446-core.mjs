/* Exact H446 authored HTML placements. Keep markup, code and diagrams.
 * Read-only inventory for every taught route; 001 is the only runtime pilot.
 * No ordinary route is activated by this module. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const require=(ok,msg)=>{if(!ok)throw Error(msg)};
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
export const fields={
 objectives:["course","lesson_id","objective_order","objective_text","source_path"],
 vocabulary:["course","lesson_id","term_order","term","definition","retrieval_prompt","source_path"],
 new_learning:["course","lesson_id","stage_order","stage_title","teaching_text","source_path"],
 catchup:["course","lesson_id","protected"]
};
export function indexH446Core(sources){
 return Object.fromEntries(Object.entries(fields).map(([name,required])=>{
  const index=new Map();
  for(const r of parseCurriculumCsv(sources[name],required).filter(r=>r.course==="H446")){
   if(!index.has(r.lesson_id))index.set(r.lesson_id,[]);
   index.get(r.lesson_id).push(r);
  }
  return [name,index];
 }));
}
function rows(index,id,table,order){
 const result=(index[table].get(id)||[]).slice().sort((a,b)=>Number(a[order])-Number(b[order]));
 require(result.every((r,i)=>r[order]===String(i+1)&&r.source_path==="lessons/h446/lesson-"+id+"/index.html"),"Unexpected source identity "+id+" "+table);
 return result;
}
const nodes=(doc,selector)=>[...doc.querySelectorAll(selector)];
const leaf=node=>node&&node.children.length===0&&norm(node.textContent);
const textMatch=(node,value)=>leaf(node)&&norm(node.textContent)===norm(value);
export function isProtectedH446(index,id){
 return Number(id)>=161&&Number(id)<=180||(index.catchup.get(id)||[]).some(r=>r.protected!=="no");
}
export function inspectH446Core(doc,index,id){
 const protectedRoute=isProtectedH446(index,id);
 if(protectedRoute)return {id,protected:true,objectives:[],vocabulary:[],knowledge:[]};
 const os=rows(index,id,"objectives","objective_order"),vs=rows(index,id,"vocabulary","term_order"),ks=rows(index,id,"new_learning","stage_order");
 const objectiveNodes=nodes(doc,"#overview .objectives li,#overview ul.objectives > li");
 const chips=nodes(doc,"#overview .vocab-intro-list .vocab-tip");
 const intro=nodes(doc,"#overview .objective-vocab-stage"),review=nodes(doc,"#vocabulary .vocab-stage");
 const objectives=os.map((r,i)=>({order:r.objective_order,exact:objectiveNodes.length===os.length&&!!textMatch(objectiveNodes[i],r.objective_text)}));
 const vocabulary=vs.map((r,i)=>{
  const chip=chips[i],stage=intro[i],test=review[i];
  const def=stage?.querySelector("[data-objective-vocab-definition] p");
  const q=test?.querySelector(".vocab-question"),a=test?.querySelector(".vocab-answer-value");
  const exact=chips.length===vs.length&&intro.length===vs.length&&review.length===vs.length&&
   !!textMatch(chip,r.term)&&norm(chip?.dataset.definition)===norm(r.definition)&&
   norm(stage?.querySelector("h2")?.textContent)===norm(r.term)&&!!textMatch(def,r.definition)&&
   !!textMatch(q,r.retrieval_prompt)&&!!textMatch(a,r.term);
  return {order:r.term_order,exact:!!exact};
 });
 const knowledge=ks.map(r=>{
  // Only a unique, existing, plain-prose paragraph matching the ENTIRE
  // extracted record may be replaced. Rich or aggregate records stay authored.
  const candidates=nodes(doc,"#new-learning p").filter(p=>{
   if(!textMatch(p,r.teaching_text))return false;
   const parent=p.closest(".nl-stage")||p.closest("article");
   return parent&&nodes(parent,"h2").some(h=>norm(h.textContent)===norm(r.stage_title));
  });
  return {order:r.stage_order,exact:candidates.length===1,...(candidates.length===1?{paragraph_index:nodes(doc,"#new-learning p").indexOf(candidates[0])}:{})};
 });
 return {id,protected:false,objectives,vocabulary,knowledge};
}
export async function loadH446CorePilot(doc,id,fetchSource){
 require(id==="001","H446 core pilot restricted to lesson 001");
 const sources=Object.fromEntries(await Promise.all(Object.keys(fields).map(async name=>{
  const r=await fetchSource("/data/database/"+name+".csv",{cache:"no-store"});
  require(r.ok,"H446 core source unavailable "+name);
  return [name,await r.text()];
 })));
 const index=indexH446Core(sources);
 require(!(index.catchup.get(id)||[]).some(r=>r.protected!=="no"),"Protected H446 route");
 const os=rows(index,id,"objectives","objective_order"),vs=rows(index,id,"vocabulary","term_order"),ks=rows(index,id,"new_learning","stage_order");
 const objectiveNodes=nodes(doc,"#overview .objectives li");
 const chips=nodes(doc,"#overview .vocab-intro-list .vocab-tip"),intro=nodes(doc,"#overview .objective-vocab-stage"),review=nodes(doc,"#vocabulary .vocab-stage");
 require(os.length===3&&objectiveNodes.length===3&&objectiveNodes.every(leaf),"001 objective layout changed");
 require(vs.length===6&&chips.length===6&&intro.length===6&&review.length===6,"001 vocabulary layout changed");
 const edits=[];
 const assign=(node,value)=>{require(leaf(node)&&norm(value),"Unsafe H446 text target");edits.push(()=>{if(norm(node.textContent)!==norm(value))node.textContent=value;});};
 os.forEach((r,i)=>assign(objectiveNodes[i],r.objective_text));
 vs.forEach((r,i)=>{
  const chip=chips[i],stage=intro[i],test=review[i],def=stage.querySelector("[data-objective-vocab-definition] p"),q=test.querySelector(".vocab-question"),a=test.querySelector(".vocab-answer-value");
  // Term identity and all three existing positions must remain unchanged.
  require(norm(chip.textContent)===norm(r.term)&&norm(stage.querySelector("h2")?.textContent)===norm(r.term)&&norm(a?.textContent)===norm(r.term),"001 vocabulary identity changed");
  assign(def,r.definition);assign(q,r.retrieval_prompt);
  edits.push(()=>{if(norm(chip.dataset.definition)!==norm(r.definition)){chip.dataset.definition=r.definition;chip.setAttribute("aria-label",r.term+": "+r.definition);}});
 });
 // Explicit original stage 3 -> second authored stage, with a single
 // unformatted paragraph. Other modelled/inline-rich stages are preserved.
 const k=ks.find(r=>r.stage_order==="3"),stage=nodes(doc,"#new-learning .nl-stage")[1];
 require(k&&k.stage_title==="How binary represents values"&&norm(stage?.querySelector("h2")?.textContent)===k.stage_title,"001 knowledge identity changed");
 assign(stage.querySelector(":scope > p"),k.teaching_text);
 // All validation before any edits: a failed preview retains the owner.
 edits.forEach(edit=>edit());
 return {objectives:os.length,vocabulary:vs.length,knowledge:1};
}

/* Generate one exact source relationship plan per original HTML owner.
 * Text in the plan is a baseline identity guard, not a delivery content bank.
 * Only the central rows supply replacement values. Never use a match against
 * changed source text to guess the destination. */
export function planH446Core(doc,index,id){
 const audit=inspectH446Core(doc,index,id);
 if(audit.protected)return {id,protected:true,placements:[]};
 const placements=[];
 const os=rows(index,id,"objectives","objective_order"),vs=rows(index,id,"vocabulary","term_order"),ks=rows(index,id,"new_learning","stage_order");
 for(const p of audit.objectives.filter(x=>x.exact)){
  const r=os[Number(p.order)-1];
  placements.push({table:"objectives",order:p.order,expected:r.objective_text,targets:[{selector:"#overview .objectives li,#overview ul.objectives > li",index:Number(p.order)-1,field:"objective_text"}]});
 }
 for(const p of audit.vocabulary.filter(x=>x.exact)){
  const r=vs[Number(p.order)-1],i=Number(p.order)-1;
  placements.push({table:"vocabulary",order:p.order,term:r.term,expected:r.definition,expectedRecall:r.retrieval_prompt,targets:[
   {selector:"#overview .objective-vocab-stage [data-objective-vocab-definition] > p",index:i,field:"definition"},
   {selector:"#overview .vocab-intro-list .vocab-tip",index:i,field:"definition",attribute:"data-definition"},
   {selector:"#overview .vocab-intro-list .vocab-tip",index:i,field:"definition",attribute:"aria-label"},
   {selector:"#vocabulary .vocab-stage .vocab-question",index:i,field:"retrieval_prompt"}]});
 }
 for(const p of audit.knowledge.filter(x=>x.exact)){
  const r=ks[Number(p.order)-1];
  placements.push({table:"new_learning",order:p.order,title:r.stage_title,expected:r.teaching_text,targets:[{selector:"#new-learning p",index:p.paragraph_index,field:"teaching_text"}]});
 }
 return {id,protected:false,placements};
}
export function applyH446CorePlan(doc,index,plan){
 require(!plan.protected&&!isProtectedH446(index,plan.id),"Protected H446 route");
 const rowOrders={objectives:"objective_order",vocabulary:"term_order",new_learning:"stage_order"};
 const selected=Object.fromEntries(Object.entries(rowOrders).map(([table,key])=>[table,rows(index,plan.id,table,key)]));
 const edits=[],keys=new Set();
 for(const p of plan.placements){
  require(Object.hasOwn(rowOrders,p.table)&&!keys.has(p.table+":"+p.order),"Duplicate H446 placement");keys.add(p.table+":"+p.order);
  const r=selected[p.table].find(row=>row[rowOrders[p.table]]===p.order);
  require(r&&(!p.term||r.term===p.term)&&(!p.title||r.stage_title===p.title),"H446 source identity changed "+plan.id);
  for(const t of p.targets){
   const node=nodes(doc,t.selector)[t.index];
   require(node,"Missing H446 placement target "+plan.id);
   const value=r[t.field];
   const expected=t.field==="retrieval_prompt"?p.expectedRecall:p.expected;
   if(t.attribute){
    require(leaf(node)&&norm(node.textContent)===norm(p.term),"Vocabulary chip identity changed");
    const label=t.attribute==="aria-label";
    const before=label?p.term+": "+expected:expected,after=label?p.term+": "+value:value;
    require(norm(node.getAttribute(t.attribute))===norm(before)&&norm(value),"Vocabulary attribute identity changed");
    edits.push({node,attribute:t.attribute,before:node.getAttribute(t.attribute),after});
   }else{
    require(leaf(node)&&norm(node.textContent)===norm(expected)&&norm(value),"H446 text boundary changed "+plan.id+" "+p.table+":"+p.order);
    edits.push({node,before:node.textContent,after:value});
   }
  }
 }
 for(const e of edits){
  if(norm(e.before)===norm(e.after))continue;
  if(e.attribute)e.node.setAttribute(e.attribute,e.after);else e.node.textContent=e.after;
 }
 return edits;
}
