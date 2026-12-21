import {parseCurriculumCsv} from "./curriculum-csv.mjs";
import {replaceText} from "./central-j277-early-core.mjs";
// Text-only field relationships. Composite capture remains unchanged except
// the one proven editable substring. No code, diagrams or stepper rewriting.
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,"0")).join("");
const excluded=new Set(["018","035","050","094","113","120","143","156","157"]);
export const phases=["i_do","we_do"];
export function readWorkedRows(csv,id){
 if(excluded.has(id))return [];
 return parseCurriculumCsv(csv,["course","lesson_id","example_order","stage_order","source_path","authoring_source_paths","stage_text","stage_code","reference_code","status"]).filter(r=>r.course==="J277"&&r.lesson_id===id);
}
function stages(doc,phase,exampleOrder){
 const prefix=phase==="i_do"?"ido":"wedo",root=doc.getElementById(phase==="i_do"?"i-do":"we-do"),example=root?.querySelectorAll("."+prefix+"-example")[exampleOrder-1];
 return [...example?.querySelectorAll("."+prefix+"-step,.model-stage")||[]].filter(el=>!el.parentElement.closest("."+prefix+"-step,.model-stage"));
}
function leaves(stage){
 return [...stage?.querySelectorAll("h1,h2,h3,h4,p,li,td,th,pre")||[]].filter(n=>!n.closest("svg,button")&&!n.querySelector("h1,h2,h3,h4,p,li,td,th,pre")&&n.textContent.trim());
}
const allowed=n=>n&&["H1","H2","H3","H4","P","LI"].includes(n.tagName)&&!n.closest("pre,code,svg,button,a,input,textarea,select")&&!n.querySelector("pre,code,svg,button,a,input,textarea,select");
function findSlot(doc,phase,row){
 return stages(doc,phase,Number(row.example_order))[Number(row.stage_order)-1];
}
export async function captureWorkedText(doc,phase,row,candidate){
 const stage=findSlot(doc,phase,row),nodes=leaves(stage),v=candidate.value;
 if(!stage||typeof v!=="string"||!v.trim()||norm(v)!==v||row.status!=="rendered_review_pending"||JSON.parse(row.reference_code).length||JSON.parse(row.stage_code).length)return null;
 const matches=nodes.filter(n=>allowed(n)&&n.textContent===v);
 if(matches.length!==1||row.stage_text.indexOf(v)<0||row.stage_text.indexOf(v)!==row.stage_text.lastIndexOf(v))return null;
 const node=matches[0],pos=row.stage_text.indexOf(v),prefix=row.stage_text.slice(0,pos),suffix=row.stage_text.slice(pos+v.length);
 const clone=node.cloneNode(true);
 if(!replaceText(clone,v+" [TEST ONLY]"))return null;
 return {phase,lesson_id:row.lesson_id,example_order:row.example_order,stage_order:row.stage_order,source_path:row.source_path,authoring_path:candidate.path,field:candidate.field,nodeIndex:nodes.indexOf(node),tag:node.tagName,stageCount:stages(doc,phase,Number(row.example_order)).length,originalHash:await sha(v),prefix,suffix};
}
export async function applyWorkedText(doc,id,sources,proof){
 const report={connected:[],held:[]};
 if(excluded.has(id))return report;
 const tables=Object.fromEntries(phases.map(p=>[p,readWorkedRows(sources[p],id)]));
 for(const p of proof||[]){
  const key=[p.phase,p.lesson_id,p.example_order,p.stage_order].join(":");
  const rows=tables[p.phase]?.filter(r=>r.lesson_id===p.lesson_id&&r.example_order===p.example_order&&r.stage_order===p.stage_order&&r.source_path===p.source_path)||[];
  const r=rows[0],stage=r&&findSlot(doc,p.phase,r),node=leaves(stage)[p.nodeIndex];
  if(rows.length!==1||p.lesson_id!==id||!allowed(node)||node.tagName!==p.tag||stages(doc,p.phase,Number(r.example_order)).length!==p.stageCount||await sha(node.textContent)!==p.originalHash||!JSON.parse(r.authoring_source_paths).includes(p.authoring_path)||JSON.parse(r.reference_code).length||JSON.parse(r.stage_code).length){report.held.push([key,"source or placement mismatch"]);continue;}
  const text=r.stage_text;
  if(!text.startsWith(p.prefix)||!text.endsWith(p.suffix)||text.length<=p.prefix.length+p.suffix.length){report.held.push([key,"composite capture boundaries changed"]);continue;}
  const next=text.slice(p.prefix.length,text.length-p.suffix.length);
  const clone=node.cloneNode(true);
  if(!replaceText(clone,next)){report.held.push([key,"edit crosses existing markup"]);continue;}
  const walker=x=>{const w=x.ownerDocument.createTreeWalker(x,4),a=[];for(let t=w.nextNode();t;t=w.nextNode())a.push(t);return a;};
  const before=walker(node),after=walker(clone);
  if(before.length!==after.length){report.held.push([key,"markup structure changed"]);continue;}
  before.forEach((leaf,i)=>{if(leaf.data!==after[i].data)leaf.data=after[i].data;});report.connected.push(key);
 }
 return report;
}
