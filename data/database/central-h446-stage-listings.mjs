/* Existing structured stage listings. The registry is only an identity
 * fingerprint of the captured baseline, never a second store of listings.
 * Do not change stage prose, diagrams, terminal output or reference code. */
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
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
function listingNodes(stage){
 if(!stage)return null;
 const pre=all(stage,"pre");
 const nodes=pre.map(n=>{
  if(!n.children.length)return n;
  const c=n.children[0];
  return n.children.length===1&&c.tagName==="CODE"&&!c.children.length&&n.textContent===c.textContent?c:null;
 });
 return nodes.every(Boolean)?nodes:null;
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
  const {stage}=findStage(doc,p),nodes=listingNodes(stage);
  if(!nodes||nodes.length!==p.count||codeFingerprint(nodes.map(n=>n.textContent))!==p.fingerprint){retained.push({...p,before:undefined,values:undefined,reason:"runtime_listing_boundary"});continue;}
  for(let i=0;i<nodes.length;i++){
   const node=nodes[i],before=node.textContent,value=p.values[i];
   const after=before.trim()===value.trim()?before:before.match(/^\s*/)[0]+value.trim()+before.match(/\s*$/)[0];
   edits.push({node,before,after});
  }
  connected.push({table:p.table,example:p.example,stage:p.stage,listings:p.count});
 }
 for(const e of edits)if(e.before!==e.after)e.node.textContent=e.after;
 return {connected,retained,edits};
}
