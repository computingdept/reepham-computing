/* Additional captured code-model explanation formats. Existing code, trace
 * tables, prompts, starter code and visual context remain authoritative.
 * Do not copy flattened DOM sizing duplicates into teaching text. */
import {indexExampleTables} from "./central-j277-bulk-examples.mjs";
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function applyExpandedCode(index,registry,id,data){
 require(registry?.course==="J277"&&registry.scope==="expanded_code_explanation_preview","Unknown expanded code register");
 const next=structuredClone(data);
 for(const p of registry.placements[id]||[]){
  const model=p.table==="i_do"?data.codeModelling?.ido:data.codeModelling?.wedo?.[Number(p.example_order)-1];
  const target=p.table==="i_do"?next.codeModelling?.ido:next.codeModelling?.wedo?.[Number(p.example_order)-1];
  const rows=(index[p.table].get(id)||[]).filter(r=>r.example_order===p.example_order&&r.example_kind!=="skills_builder").sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
  require(!data.isAssessment&&!data.doNowModelPilot&&!model?.initialPrompt&&model?.steps?.length===p.stage_count&&rows.length===p.stage_count,"Expanded model shape changed "+id);
  const path="lessons/j277/autumn2-"+id+".json",titles=model.steps.map(s=>s.title).join(""),copies=model.steps.map(s=>s.explanation).join("");
  for(const [i,r] of rows.entries()){
   const step=model.steps[i],raw=r.stage_text;
   require(r.stage_order===String(i+1)&&r.status==="rendered_review_pending"&&eq(JSON.parse(r.authoring_source_paths),[path])&&r.prompt.startsWith(model.question)&&r.prompt===rows[0].prompt&&eq(JSON.parse(r.stage_code),[step.code]),"Expanded code/source identity changed "+id);
   let explanation;
   if(p.mode==="suffix"){
    const pos=raw.lastIndexOf(step.title);
    require(pos>=0,"Missing expanded heading "+id);
    explanation=raw.slice(pos+step.title.length);
   }else if(p.mode==="trace"){
    const end=raw.lastIndexOf("Trace table");
    require(/^\s*Line\s*\|/im.test(step.code)&&raw.startsWith(step.title)&&end>step.title.length,"Trace presentation changed "+id);
    explanation=raw.slice(step.title.length,end);
   }else if(p.mode==="sizing"){
    const start=step.title+titles,end=raw.lastIndexOf(copies);
    require(raw.startsWith(start)&&end>start.length&&copies.trim(),"Sizing-copy presentation changed "+id);
    explanation=raw.slice(start.length,end);
   }else throw Error("Unknown explanation format");
   require(explanation.trim(),"Empty expanded explanation "+id);
   target.steps[i].explanation=explanation;
  }
 }
 return next;
}
export async function loadExpandedCode(id,data,fetchSource){
 const res=await fetchSource("/data/database/j277-expanded-code-register.json",{cache:"no-store"});
 require(res.ok,"Expanded code register unavailable");
 const registry=await res.json();
 if(!Object.hasOwn(registry.placements,id))return data;
 const sources=Object.fromEntries(await Promise.all(["i_do","we_do"].map(async name=>{
  const r=await fetchSource("/data/database/"+name+".csv",{cache:"no-store"});
  require(r.ok,"Example source unavailable "+name);return [name,await r.text()];
 })));
 return applyExpandedCode(indexExampleTables(sources),registry,id,data);
}
