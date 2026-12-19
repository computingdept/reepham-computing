/* Existing structured stage listings. The registry is only an identity
 * fingerprint of the captured baseline, never a second store of listings.
 * Do not change stage prose, diagrams, terminal output or reference code. */
import {tokenise,h446WedoCodeSize} from "../../assets/h446-lesson/we-do.js";
const spec={i_do:{phase:"#i-do",example:".ido-example",stage:".ido-step",kind:"model"},we_do:{phase:"#we-do",example:".wedo-example",stage:".wedo-step",kind:"guided"}};
const all=(n,sel)=>[...n.querySelectorAll(sel)];
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
export function codeFingerprint(values){
 const s=JSON.stringify(values.map(v=>v.trim()));let a=2166136261,b=0x9e3779b9;
 for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b^s.charCodeAt(i),2246822519)}
 return [s.length,a>>>0,b>>>0].join(":");
}
function findStage(doc,p){
 const s=spec[p.table],phase=doc.querySelector(s.phase);
 const example=phase&&all(phase,s.example)[Number(p.example)-1];
 const stage=example&&all(example,s.stage)[Number(p.stage)-1];
 return {example,stage};
}
function generatedListing(pre,code){
 // Only the existing automatic legacy renderers own these line spans.
 // Explicit persistent code-model line states and authored markup remain protected.
 const lang=pre.dataset.h446WedoListing||pre.dataset.h446IdoLegacyListing;
 if(!lang||pre.matches(".h446-model-source")||pre.closest(".h446-code-model"))return null;
 if(!code.children.length||![...code.children].every(row=>row.matches("span.h446-code-line[data-line]")&&row.classList.length===1&&[...row.children].every(t=>t.tagName==="SPAN"&&!t.children.length&&(!t.className||/^h446-cs-(keyword|string|comment)$/.test(t.className)))))return null;
 if([...code.childNodes].some(n=>n.nodeType!==1&&(n.nodeType!==3||n.textContent!=="\n")))return null;
 return lang;
}
function listingNodes(stage,allowGenerated=false){
 if(!stage)return null;
 const pre=all(stage,"pre");
 const nodes=pre.map(n=>{
  if(!n.children.length)return n;
  const c=n.children[0];
  return n.children.length===1&&c.tagName==="CODE"&&n.textContent===c.textContent&&(!c.children.length||allowGenerated&&generatedListing(n,c))?c:null;
 });
 return nodes.every(Boolean)?nodes:null;
}
function prepareListingEdit(node,after){
 const pre=node.parentElement,lang=node.tagName==="CODE"&&pre.tagName==="PRE"?generatedListing(pre,node):null;
 if(!lang)return {node,before:node.textContent,after};
 const addressed=pre.dataset.addressedCode==="true",owner=node.ownerDocument;
 const rows=after.split("\n").map((_,i)=>{const row=owner.createElement("span");row.className="h446-code-line";row.dataset.line=addressed?"":String(i+1);return row;});
 let i=0;
 for(const token of addressed?[{value:after,kind:""}]:tokenise(after,lang))token.value.split("\n").forEach((part,j)=>{if(j)i++;if(!part)return;const span=owner.createElement("span");if(token.kind)span.className="h446-cs-"+token.kind;span.textContent=part;rows[i].append(span);});
 need(rows.map(row=>row.textContent).join("\n")===after,"Listing tokenisation changed source");
 return {node,before:node.textContent,after,rendered:rows.flatMap((row,i)=>i?[owner.createTextNode("\n"),row]:[row]),pre};
}
export function planH446StageListings(doc,examples,id,registered){
 const placements=[],retained=[];
 for(const p of registered||[]){
  const hold=reason=>retained.push({...p,reason});
  const s=spec[p.table],rows=examples[p.table].get(id)||[],group=rows.filter(r=>r.example_order===p.example);
  const row=group.find(r=>r.stage_order===p.stage);
  if(!doc||!row||row.example_kind!==s.kind||row.status!=="rendered_review_pending"||JSON.stringify(JSON.parse(row.authoring_source_paths))!==JSON.stringify(["lessons/h446/lesson-"+id+"/index.html"])){hold("protected_or_specialist_owner");continue;}
  const {example,stage}=findStage(doc,p);
  if(!stage||all(example,s.stage).length!==group.length){hold("stage_layout");continue;}
  if(p.visualDependency||stage.querySelector("svg,img,figure,table,iframe")){hold("linked_visual_or_table");continue;}
  const nodes=listingNodes(stage);
  if(!nodes||nodes.length!==p.count){hold("rich_or_missing_listing");continue;}
  const before=nodes.map(n=>n.textContent);
  if(codeFingerprint(before)!==p.fingerprint){hold("captured_listing_mismatch");continue;}
  const values=JSON.parse(row.stage_code);
  if(values.length!==p.count||!values.every(v=>typeof v==="string"&&v.trim())){hold("central_listing_shape_changed");continue;}
  placements.push({...p,before,values});
 }
 return {id,placements,retained};
}
export function applyH446StageListings(doc,plan){
 const connected=[],retained=[...plan.retained],edits=[];
 for(const p of plan.placements){
  const {stage}=findStage(doc,p),nodes=listingNodes(stage,true);
  if(!nodes||nodes.length!==p.count||codeFingerprint(nodes.map(n=>n.textContent))!==p.fingerprint){retained.push({...p,before:undefined,values:undefined,reason:"runtime_listing_boundary"});continue;}
  for(let i=0;i<nodes.length;i++){
   const node=nodes[i],before=node.textContent,value=p.values[i];
   const after=before.trim()===value.trim()?before:before.match(/^\s*/)[0]+value.trim()+before.match(/\s*$/)[0];
   edits.push(before===after?{node,before,after}:prepareListingEdit(node,after));
  }
  connected.push({table:p.table,example:p.example,stage:p.stage,listings:p.count});
 }
 for(const e of edits)if(e.before!==e.after){
  if(e.rendered){e.node.replaceChildren(...e.rendered);if(e.pre.dataset.h446WedoListing)e.pre.dataset.h446WedoCodeSize=h446WedoCodeSize([e.after]);}
  else e.node.textContent=e.after;
 }
 return {connected,retained,edits};
}
