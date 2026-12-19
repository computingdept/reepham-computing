/* Shared Autumn 1 examples only. Exact original source identity and renderer
 * boundaries are retained; diagrams, skills runtime and navigation stay owned
 * by the existing classroom renderer. Static 001/002 and protected 018 excluded. */
import {indexExampleTables} from "./central-j277-bulk-examples.mjs";
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const head="Explain your method",instruction="Work on your mini-whiteboard. Be ready to justify your answer.",hint="Use the same method as the I Do. Explain your first step before revealing.";
export const earlyExampleRegister=Object.freeze(Object.fromEntries(Array.from({length:14},(_,i)=>{
 const n=i+4,id=String(n).padStart(3,"0");
 return [id,{model:n<=8?4:5,guided:[10,13,14,15].includes(n)?3:0,path:"lessons/j277/autumn1-"+(n<=8?"004-008":n<=13?"009-013":"014-018")+".json"}];
})));
export function applyEarlyExamples(index,id,data){
 const entry=earlyExampleRegister[id];if(!entry)return {data,instructions:null,connected:false};
 const valid=(r,ex,st)=>r.example_order===String(ex)&&r.stage_order===String(st)&&r.status==="rendered_review_pending"&&r.reference_code==="[]"&&r.stage_code==="[]"&&JSON.stringify(JSON.parse(r.authoring_source_paths))===JSON.stringify([entry.path]);
 const next=structuredClone(data),instructions=entry.guided?[]:null;
 const model=(index.i_do.get(id)||[]).slice().sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
 require(data.m?.st?.length===entry.model&&model.length===entry.model&&model.every((r,i)=>valid(r,1,i+1)&&r.example_kind==="model"&&r.prompt===model[0].prompt&&r.stage_text.trim()),"Early model identity changed "+id);
 require(model[0].prompt.trim(),"Empty early model prompt");
 next.m={...next.m,q:model[0].prompt,st:model.map(r=>r.stage_text)};
 const guided=(index.we_do.get(id)||[]).filter(r=>r.example_kind!=="skills_builder");
 require(guided.length===entry.guided*2&&(!entry.guided||data.w?.length===entry.guided),"Early guided layout changed "+id);
 for(let i=0;i<entry.guided;i++){
  const rows=guided.filter(r=>r.example_order===String(i+1)).sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
  require(rows.length===2&&rows.every((r,j)=>valid(r,i+1,j+1)&&r.example_kind==="guided"&&r.prompt===rows[0].prompt),"Early guided identity changed "+id);
  const p=rows[0].prompt,prefix="Work it out together",suffix=i?hint:"";
  require(p.startsWith(prefix)&&p.endsWith(suffix)&&p.length>prefix.length+suffix.length,"Early guided question boundary changed");
  require(rows[0].stage_text.startsWith(head)&&rows[0].stage_text.slice(head.length).trim()&&rows[1].stage_text.trim(),"Early guided answer boundary changed");
  next.w[i]=[p.slice(prefix.length,suffix.length?-suffix.length:undefined),rows[1].stage_text];
  instructions.push(rows[0].stage_text.slice(head.length));
 }
 return {data:next,instructions,connected:true};
}
export async function loadEarlyExamples(id,data,fetchSource){
 if(!Object.hasOwn(earlyExampleRegister,id))return {data,instructions:null,connected:false};
 const sources=Object.fromEntries(await Promise.all(["i_do","we_do"].map(async name=>{
  const response=await fetchSource("/data/database/"+name+".csv",{cache:"no-store"});require(response.ok,"Early source unavailable "+name);
  return [name,await response.text()];
 })));
 return applyEarlyExamples(indexExampleTables(sources),id,data);
}
export const defaultEarlyInstruction=instruction;
