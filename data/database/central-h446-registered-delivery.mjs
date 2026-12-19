/* Registered source placements from the successful run 50510726984.
 * The compact index stores relationship keys, not a second content bank.
 * Existing authored markup is the guarded presentation owner. */
import {indexH446Core,isProtectedH446,applyH446CorePlan,fields} from "./central-h446-core.mjs";
import {indexH446Examples,applyH446ExamplePlan} from "./central-h446-examples.mjs";
import {planH446StageListings,applyH446StageListings} from "./central-h446-stage-listings.mjs";
import {planAdditionalVocabulary,applyAdditionalVocabulary} from "./central-h446-additional-vocabulary.mjs";
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
const nodes=(root,selector)=>[...root.querySelectorAll(selector)];
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const orderKeys={objectives:"objective_order",vocabulary:"term_order",new_learning:"stage_order"};
const path=id=>"/lessons/h446/lesson-"+id+"/index.html";
const root="/data/database/";
const registerPath=root+"h446-exact-placement-register.deflate";
const provenancePath=root+"h446-exact-placement-provenance.json";
async function blobSha(bytes){
 const h=new TextEncoder().encode("blob "+bytes.byteLength+"\0"),all=new Uint8Array(h.length+bytes.byteLength);
 all.set(h);all.set(new Uint8Array(bytes),h.length);
 return [...new Uint8Array(await crypto.subtle.digest("SHA-1",all))].map(v=>v.toString(16).padStart(2,"0")).join("");
}
export function registeredPlans(doc,core,examples,id,mapping){
 const [objectives,vocabulary,knowledge,ido,wedo]=mapping;
 const placements=[],examplePlacements=[];
 const row=(table,order)=>core[table].get(id)?.find(r=>r[orderKeys[table]]===String(order));
 const targets=(selector,index,field)=>[{selector,index,field}];
 for(const order of objectives){
  const selector="#overview .objectives li,#overview ul.objectives > li",index=order-1,n=nodes(doc,selector)[index];
  need(n&&row("objectives",order),"Objective register boundary "+id);
  placements.push({table:"objectives",order:String(order),expected:norm(n.textContent),targets:targets(selector,index,"objective_text")});
 }
 for(const order of vocabulary){
  const index=order-1,chip=nodes(doc,"#overview .vocab-intro-list .vocab-tip")[index],intro=nodes(doc,"#overview .objective-vocab-stage")[index],review=nodes(doc,"#vocabulary .vocab-stage")[index];
  const definition=intro?.querySelector("[data-objective-vocab-definition] p"),recall=review?.querySelector(".vocab-question");
  need(chip&&definition&&recall&&row("vocabulary",order),"Vocabulary register boundary "+id);
  placements.push({table:"vocabulary",order:String(order),term:norm(chip.textContent),expected:norm(definition.textContent),expectedRecall:norm(recall.textContent),targets:[
   {selector:"#overview .objective-vocab-stage [data-objective-vocab-definition] > p",index,field:"definition"},
   {selector:"#overview .vocab-intro-list .vocab-tip",index,field:"definition",attribute:"data-definition"},
   {selector:"#overview .vocab-intro-list .vocab-tip",index,field:"definition",attribute:"aria-label"},
   {selector:"#vocabulary .vocab-stage .vocab-question",index,field:"retrieval_prompt"}]});
 }
 for(const [order,index] of knowledge){
  const n=nodes(doc,"#new-learning p")[index],r=row("new_learning",order),parent=n?.closest(".nl-stage")||n?.closest("article");
  need(n&&r&&parent&&nodes(parent,"h2").some(h=>norm(h.textContent)===norm(r.stage_title)),"Knowledge register boundary "+id);
  placements.push({table:"new_learning",order:String(order),title:r.stage_title,expected:norm(n.textContent),targets:targets("#new-learning p",index,"teaching_text")});
 }
 for(const [table,rows,phase,ex,st,ref] of [["i_do",ido,"#i-do",".ido-example",".ido-step",".ido-reference"],["we_do",wedo,"#we-do",".wedo-example",".wedo-step",".wedo-reference"]]){
  for(const [example,stage,space] of rows){
   const e=nodes(doc,phase+" "+ex)[example-1],s=e&&nodes(e,st)[stage-1],reference=e?.querySelector(ref);
   const r=examples[table].get(id)?.find(r=>r.example_order===String(example)&&r.stage_order===String(stage));
   need(s&&reference&&r,"Example register boundary "+id);
   const parts=nodes(reference,":scope > h2,:scope > p,:scope > .focus-code").map(n=>norm(n.textContent));
   need([""," "].some(sep=>norm(parts.join(sep))===norm(r.prompt)),"Example reference changed "+id);
   const heading=s.querySelector(":scope > h2"),body=s.querySelector(":scope > p");
   need(heading&&body,"Example registered text missing "+id);
   examplePlacements.push({table,example_order:String(example),stage_order:String(stage),heading:norm(heading.textContent),separator:space?" ":"",expected:norm(body.textContent),prompt:r.prompt});
  }
 }
 return {core:{id,protected:false,placements},examples:{id,placements:examplePlacements}};
}
export async function loadH446RegisteredDelivery(doc,id,fetchSource=fetch){
 const get=async p=>{const r=await fetchSource(p,{cache:"no-store"});need(r.ok,"Missing registered source "+p);return r;};
 const provenance=await(await get(provenancePath)).json();
 if(!Object.hasOwn(provenance.authoring_blob_sha,id))return {id,protected:true,connected:{},retained:[]};
 const [registerResponse,originalResponse,listingRegister,vocabularyRegister,sourceEntries]=await Promise.all([
  get(registerPath),get(path(id)),get(root+"h446-stage-listing-register.json").then(r=>r.json()),get(root+"h446-vocabulary-consumer-register.json").then(r=>r.json()),Promise.all([...Object.keys(fields),"i_do","we_do"].map(async n=>[n,await(await get(root+n+".csv")).text()]))]);
 const bytes=await originalResponse.arrayBuffer();
 need(await blobSha(bytes)===provenance.authoring_blob_sha[id],"Registered authored owner changed "+id);
 const register=JSON.parse(await new Response(registerResponse.body.pipeThrough(new DecompressionStream("deflate"))).text());
 need(Object.hasOwn(register,id),"Missing registered placement "+id);
 const original=new DOMParser().parseFromString(new TextDecoder().decode(bytes),"text/html"),sources=Object.fromEntries(sourceEntries),core=indexH446Core(sources),examples=indexH446Examples(sources);
 need(!isProtectedH446(core,id),"Protected route "+id);
 const plans=registeredPlans(original,core,examples,id,register[id]);
 const listingPlan=planH446StageListings(original,examples,id,listingRegister.records[id]);
 const additionalVocabulary=planAdditionalVocabulary(original,core,id,vocabularyRegister.records[id],register[id][1]);
 // Preflight against the exact original DOM, with the current values. If
 // source identity changed, fail before touching the classroom.
 applyH446CorePlan(original,core,plans.core);
 applyH446ExamplePlan(original,examples,plans.examples);
 const connected={objectives:0,vocabulary:0,new_learning:0,i_do:0,we_do:0},retained=[];
 // Individual placement transactions: transformed runtime layouts remain
 // intact rather than flattening highlighted, generated or moved elements.
 for(const p of plans.core.placements){
  try{
   // The shared highlighter adds reversible marker spans to the otherwise
   // plain authored objective. Verify only generated markers, never strip
   // authored markup. If the text is unchanged, preserve the actual DOM.
   if(p.table==="objectives"){
    const t=p.targets[0],node=nodes(doc,t.selector)[t.index];
    if(node?.children.length){
     const generated=[...node.children].every(child=>child.matches('mark[data-rhsc-page-generated="true"].rhsc-shared-keyword')&&child.children.length===0);
     const r=core.objectives.get(id)?.find(row=>row.objective_order===p.order);
     need(generated&&r&&norm(node.textContent)===norm(p.expected)&&norm(r.objective_text),"Objective runtime formatting boundary "+id+":"+p.order);
     // Only on an actual database edit: replace the text, allowing the
     // existing highlighter's MutationObserver to apply its normal policy.
     if(norm(node.textContent)!==norm(r.objective_text))node.textContent=r.objective_text;
    }else applyH446CorePlan(doc,core,{id,protected:false,placements:[p]});
   }else applyH446CorePlan(doc,core,{id,protected:false,placements:[p]});
   connected[p.table]++;
  }catch(e){retained.push({table:p.table,order:p.order,reason:String(e.message)});}
 }
 for(const p of plans.examples.placements){
  try{applyH446ExamplePlan(doc,examples,{id,placements:[p]});connected[p.table]++;}
  catch(e){retained.push({table:p.table,example:p.example_order,stage:p.stage_order,reason:String(e.message)});}
 }
 const listings=applyH446StageListings(doc,listingPlan);
 const additional=applyAdditionalVocabulary(doc,additionalVocabulary);
 return {id,connected,retained,stageListings:{connected:listings.connected,retained:listings.retained},additionalVocabulary:{connected:additional.connected,retained:additional.retained}};
}
