import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const fields={objectives:["course","lesson_id","objective_order","objective_text","source_path"],new_learning:["course","lesson_id","stage_order","stage_title","teaching_text","source_path"],catchup:["course","lesson_id","stage_order","protected"]};
export const earlyCoreFields=fields;
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,"0")).join("");
const tables=s=>Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,parseCurriculumCsv(s[k],f).filter(r=>r.course==="J277")]));
function eligible(t,id){
 return Number(id)>=1&&Number(id)<=30&&id!=="018"&&t.catchup.filter(r=>r.lesson_id===id).length===5&&t.catchup.filter(r=>r.lesson_id===id).every(r=>r.protected==="no");
}
const spec={objectives:{order:"objective_order",text:"objective_text",selector:"#overview .objectives li"},new_learning:{order:"stage_order",text:"teaching_text",selector:"#new-learning .nl-stage"}};
function slot(doc,table,index){
 const nodes=[...doc.querySelectorAll(spec[table].selector)],el=nodes[index];
 if(!el)return null;
 if(table==="objectives")return {node:el,title:""};
 const headings=[...el.children].filter(n=>n.tagName==="H2"),ps=[...el.children].filter(n=>n.tagName==="P");
 if(headings.length!==1||ps.length!==1)return null;
 return {node:ps[0],title:norm(headings[0].textContent)};
}
function leaves(node){
 const w=node.ownerDocument.createTreeWalker(node,4);
 const a=[];for(let t=w.nextNode();t;t=w.nextNode())a.push(t);
 return a;
}
// Update a single affected text node. Never replace a marked span, SVG, code
// block or an interactive subtree. Changes crossing markup boundaries hold.
export function replaceText(node,next){
 const old=node.textContent;
 if(norm(old)===norm(next))return true;
 if(old.trim()!==norm(old)||norm(next)!==next)return false;
 let start=0,end=0;
 while(start<old.length&&start<next.length&&old[start]===next[start])start++;
 while(end<old.length-start&&end<next.length-start&&old[old.length-1-end]===next[next.length-1-end])end++;
 const stop=old.length-end,replacement=next.slice(start,next.length-end);
 let pos=0;
 const candidates=[];
 for(const leaf of leaves(node)){
  const after=pos+leaf.data.length;
  if(start>=pos&&stop<=after&&!(leaf.parentElement?.closest("svg,pre,code,button,a,input,textarea,select")))candidates.push({leaf,pos});
  pos=after;
 }
 const match=candidates.find(c=>stop>start||start>c.pos)||candidates[0];
 if(!match)return false;
 const {leaf,pos:offset}=match;
 leaf.data=leaf.data.slice(0,start-offset)+replacement+leaf.data.slice(stop-offset);
 return node.textContent===next;
}
export async function captureEarlyCore(doc,id,sources){
 const t=tables(sources),proof={};
 if(!eligible(t,id))return proof;
 for(const [table,config] of Object.entries(spec)){
  const out=[];
  for(const row of t[table].filter(r=>r.lesson_id===id)){
   const order=Number(row[config.order]),index=order-1,placement=slot(doc,table,index);
   if(!Number.isInteger(order)||order<1||!placement||!row[config.text]?.trim())continue;
   if(norm(placement.node.textContent)!==norm(row[config.text]))continue;
   if(table==="new_learning"&&placement.title!==norm(row.stage_title))continue;
   if(!row.source_path.startsWith("lessons/j277/"))continue;
   const original=norm(placement.node.textContent);
   // Test the exact placement with a harmless detached append before approval.
   const clone=placement.node.cloneNode(true);
   if(!replaceText(clone,original+" [TEST ONLY]"))continue;
   out.push({order,source_path:row.source_path,originalHash:await hash(original),title:placement.title});
  }
  if(out.length)proof[table]=out;
 }
 return proof;
}
export async function applyEarlyCore(doc,id,sources,proof){
 const t=tables(sources),report={objectives:[],new_learning:[],held:[]};
 if(!eligible(t,id)||!proof)return report;
 for(const [table,config] of Object.entries(spec)){
  for(const p of proof[table]||[]){
   const rows=t[table].filter(r=>r.lesson_id===id&&Number(r[config.order])===p.order&&r.source_path===p.source_path);
   const target=slot(doc,table,p.order-1);
   if(rows.length!==1||!target||target.title!==p.title||await hash(norm(target.node.textContent))!==p.originalHash||(table==="new_learning"&&norm(rows[0].stage_title)!==p.title)){
    report.held.push([table,p.order,"original placement or source mismatch"]);continue;
   }
   const next=rows[0][config.text];
   if(!next.trim()||!replaceText(target.node,next)){report.held.push([table,p.order,"edit crosses existing markup"]);continue;}
   report[table].push(p.order);
  }
 }
 return report;
}
export async function connectEarlyCore(doc,id,fetchSource=fetch){
 const names=Object.keys(fields),responses=await Promise.all([...names.map(n=>fetchSource("/data/database/"+n+".csv",{cache:"no-store"})),fetchSource("/data/database/j277-early-core-placement-register.json",{cache:"no-store"})]);
 if(responses.some(r=>!r.ok))throw Error("J277 early source unavailable");
 const sources=Object.fromEntries(await Promise.all(names.map(async(n,i)=>[n,await responses[i].text()])));
 const register=await responses[names.length].json();
 return applyEarlyCore(doc,id,sources,register.lessons[id]);
}
