/* Specialist preview: connect exact code-model explanations and appended
 * skill answers. Executable ERL, scaffolds, traces and skill links remain
 * owned by the existing renderer; changes to code require separate review. */
import {indexExampleTables} from "./central-j277-bulk-examples.mjs";
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function applySpecialistExamples(index,registry,id,data){
 require(registry?.course==="J277"&&registry.scope==="specialist_example_preview","Unknown specialist register");
 const next=structuredClone(data);
 for(const p of registry.code[id]||[]){
  const code=p.table==="i_do"?next.codeModelling?.ido:next.codeModelling?.wedo?.[Number(p.example_order)-1];
  const rows=(index[p.table].get(id)||[]).filter(r=>r.example_order===p.example_order).sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
  require(!next.isAssessment&&!next.doNowModelPilot&&code?.steps?.length===p.stage_count&&rows.length===p.stage_count,"Code model layout changed "+id);
  const path="lessons/j277/autumn2-"+id+".json";
  require(rows.every((r,i)=>r.stage_order===String(i+1)&&r.status==="rendered_review_pending"&&eq(JSON.parse(r.authoring_source_paths),[path])&&r.prompt===rows[0].prompt&&eq(JSON.parse(r.stage_code),[code.steps[i].code])),"Code identity changed "+id);
  // The explicit authored heading is the boundary of the captured prose.
  // Refuse ambiguous or missing boundaries; do not infer or modify code.
  code.question=rows[0].prompt;
  for(const [i,step] of code.steps.entries()){
   const raw=rows[i].stage_text,heading=step.title,pos=raw.indexOf(heading);
   require(typeof heading==="string"&&heading.trim()&&pos>=0&&raw.slice(pos+heading.length).trim(),"Code explanation boundary changed "+id);
   step.explanation=raw.slice(pos+heading.length);
  }
 }
 let skillAnswer=null;
 if(Object.hasOwn(registry.skills,id)){
  const rows=(index.we_do.get(id)||[]).filter(r=>r.example_kind==="skills_builder"&&r.example_order===registry.skills[id]);
  require(rows.length===1&&rows[0].stage_order==="1"&&rows[0].stage_text.trim(),"Skill answer identity changed "+id);
  skillAnswer=rows[0].stage_text;
 }
 return {data:next,skillAnswer};
}
export async function loadSpecialistExamples(id,data,fetchSource){
 const r=await fetchSource("/data/database/j277-specialist-example-register.json",{cache:"no-store"});
 require(r.ok,"Specialist example register unavailable");
 const registry=await r.json();
 if(!Object.hasOwn(registry.code,id)&&!Object.hasOwn(registry.skills,id))return {data,skillAnswer:null};
 const sources=Object.fromEntries(await Promise.all(["i_do","we_do"].map(async name=>{
  const r=await fetchSource("/data/database/"+name+".csv",{cache:"no-store"});
  require(r.ok,"Example source unavailable "+name);
  return [name,await r.text()];
 })));
 return applySpecialistExamples(indexExampleTables(sources),registry,id,data);
}
