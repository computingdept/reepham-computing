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
export function inspectH446Core(doc,index,id){
 const protectedRoute=Number(id)>=161&&Number(id)<=180||(index.catchup.get(id)||[]).some(r=>r.protected!=="no");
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
  return {order:r.stage_order,exact:candidates.length===1};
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
