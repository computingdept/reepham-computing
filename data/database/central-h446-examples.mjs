/* H446 modelled/guided authored placements.
 * Work only with explicit example and stage identities. Do not flatten
 * code, tables, interactive boards or diagrams into captured prose. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
const nodes=(root,sel)=>[...root.querySelectorAll(sel)];
const plain=n=>n&&n.children.length===0&&norm(n.textContent);
const fields=["course","lesson_id","example_order","stage_order","prompt","stage_text","reference_code","stage_code","example_kind","status","authoring_source_paths"];
const spec={i_do:{phase:"#i-do",example:".ido-example",stage:".ido-step",reference:".ido-reference",kind:"model"},we_do:{phase:"#we-do",example:".wedo-example",stage:".wedo-step",reference:".wedo-reference",kind:"guided"}};
export function indexH446Examples(sources){
 return Object.fromEntries(Object.keys(spec).map(table=>{
  const index=new Map(),seen=new Set();
  for(const r of parseCurriculumCsv(sources[table],fields).filter(r=>r.course==="H446")){
   const key=[r.lesson_id,r.example_order,r.stage_order].join(":");
   need(!seen.has(key),"Duplicate H446 stage "+table+":"+key);seen.add(key);
   if(!index.has(r.lesson_id))index.set(r.lesson_id,[]);
   index.get(r.lesson_id).push(r);
  }
  return [table,index];
 }));
}
function target(doc,table,placement){
 const s=spec[table],phase=doc.querySelector(s.phase);
 if(!phase)return null;
 const example=nodes(phase,s.example)[Number(placement.example_order)-1];
 if(!example)return null;
 const stage=nodes(example,s.stage)[Number(placement.stage_order)-1];
 return stage?{example,stage}:null;
}
const splitExact=(value,parts)=>{
 for(const separator of [""," "]){
  const text=parts.join(separator);
  if(norm(value)===norm(text))return separator;
 }
 return null;
};
export function planH446Examples(doc,index,id){
 const records=[],placements=[];
 for(const [table,s] of Object.entries(spec)){
  const rows=index[table].get(id)||[],groups=new Map();
  for(const row of rows){
   if(!groups.has(row.example_order))groups.set(row.example_order,[]);
   groups.get(row.example_order).push(row);
  }
  for(const [order,group] of groups){
   group.sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
   const path="lessons/h446/lesson-"+id+"/index.html";
   const first=doc&&target(doc,table,group[0]);
   const compatible=first&&nodes(first.example,s.stage).length===group.length&&group.every((r,i)=>r.stage_order===String(i+1)&&r.prompt===group[0].prompt);
   for(const r of group){
    const identity={table,example_order:r.example_order,stage_order:r.stage_order};
    const hold=reason=>records.push({...identity,status:reason});
    if(r.example_kind==="protected"||r.status==="protected"||!doc){hold("protected");continue;}
    if(r.example_kind!==s.kind||r.status!=="rendered_review_pending"||JSON.stringify(JSON.parse(r.authoring_source_paths))!==JSON.stringify([path])){hold("specialist_owner");continue;}
    if(!compatible){hold("stage_layout_review");continue;}
    const {example,stage}=target(doc,table,r),reference=example.querySelector(s.reference);
    // Verify prompt identity using the actual reference heading/paragraphs
    // and unchanged explicit reference code. No inference from another phase.
    if(!reference){hold("reference_layout_review");continue;}
    const promptNodes=nodes(reference,":scope > h2,:scope > p,:scope > .focus-code");
    if(!promptNodes.length||splitExact(r.prompt,promptNodes.map(n=>norm(n.textContent)))===null){hold("prompt_review");continue;}
    const headings=nodes(stage,":scope > h2"),paragraphs=nodes(stage,":scope > p");
    if(headings.length!==1||paragraphs.length!==1||!plain(headings[0])||!plain(paragraphs[0])||
       JSON.parse(r.stage_code).length){hold("rich_or_specialist_stage");continue;}
    const heading=norm(headings[0].textContent),body=norm(paragraphs[0].textContent);
    const separator=splitExact(r.stage_text,[heading,body]);
    if(separator===null){hold("captured_text_review");continue;}
    // Do not include diagrams in the replacement; compare original source
    // markup before/after in the full-course test.
    const p={...identity,heading,separator,expected:body,prompt:r.prompt};
    placements.push(p);records.push({...identity,status:"exact_text"});
   }
  }
 }
 return {id,records,placements};
}
export function applyH446ExamplePlan(doc,index,plan){
 const edits=[],seen=new Set();
 for(const p of plan.placements){
  const key=[p.table,p.example_order,p.stage_order].join(":");
  need(!seen.has(key),"Duplicate example placement "+key);seen.add(key);
  const r=(index[p.table].get(plan.id)||[]).find(r=>r.example_order===p.example_order&&r.stage_order===p.stage_order);
  need(r&&r.example_kind===spec[p.table].kind&&r.status==="rendered_review_pending"&&r.prompt===p.prompt&&JSON.parse(r.stage_code).length===0,"Example identity changed "+plan.id+" "+key);
  const t=target(doc,p.table,p),heading=t?.stage.querySelector(":scope > h2"),body=t?.stage.querySelector(":scope > p");
  need(plain(heading)&&norm(heading.textContent)===p.heading&&plain(body)&&norm(body.textContent)===p.expected,"Example target changed "+plan.id+" "+key);
  const prefix=p.heading+p.separator;
  need(r.stage_text.startsWith(prefix)&&r.stage_text.slice(prefix.length).trim(),"Example boundary changed "+plan.id+" "+key);
  edits.push({node:body,before:body.textContent,after:r.stage_text.slice(prefix.length)});
 }
 for(const e of edits)if(norm(e.before)!==norm(e.after))e.node.textContent=e.after;
 return edits;
}
