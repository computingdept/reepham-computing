/* Final code-owner exception groups. Only the displayed explanation or
 * captured first execution description is projected. Original code, runtime
 * trace values, all subsequent execution frames and scaffolding stay intact. */
import {indexExampleTables} from "./central-j277-bulk-examples.mjs";
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const norm=s=>s.replace(/\s+/g," ").trim();
const stripSpacer=s=>s.replace(/\u00a0/g,"");
export const finalCodeRegister={"056":[["i_do","1",5,"construction"],["we_do","1",4,"construction"],["we_do","2",4,"construction"]],"074":[["we_do","1",3,"trailing"]],"080":[["we_do","1",4,"trailing"]],"116":[["i_do","1",6,"sizing-code"]],"119":[["we_do","1",4,"trailing"]],"129":[["we_do","1",4,"sizing-code"]],"130":[["i_do","1",8,"sizing-code"]],"131":[["we_do","1",3,"trailing"]],"162":[["we_do","1",3,"trailing"]]};
export function applyFinalCode(index,id,owner){
 const next=structuredClone(owner),placements=[];
 for(const [table,ex,count,mode] of finalCodeRegister[id]||[]){
  const select=d=>table==="i_do"?d.codeModelling?.ido:d.codeModelling?.wedo?.[Number(ex)-1];
  const model=select(owner),target=select(next),construction=mode==="construction";
  const rows=(index[table].get(id)||[]).filter(r=>r.example_order===ex&&r.example_kind!=="skills_builder").sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
  require(!owner.isAssessment&&model?.steps?.length===count-(construction?1:0)&&rows.length===count,"Final code model shape "+id);
  const titles=model.steps.map(s=>s.title).join(""),copies=model.steps.map(s=>s.explanation).join("");
  let prompt=model.question;
  if(construction){
   const l=model.examLayout;require(l&&model.execution?.length,"Construction owner missing");
   prompt=l.intro+l.headers.join("")+l.rows.flat().join("")+model.question.slice(model.question.indexOf("Assume ")).replace(/\bComplete the algorithm\b/,"Write an algorithm");
  }
  for(const [j,row] of rows.entries()){
   const execution=construction&&j===model.steps.length;
   const step=execution?model.steps.at(-1):model.steps[j],raw=row.stage_text,code=JSON.parse(row.stage_code);
   const key=id+":"+table+":"+ex+":"+row.stage_order;
   require(row.stage_order===String(j+1)&&row.status==="rendered_review_pending"&&eq(JSON.parse(row.authoring_source_paths),["lessons/j277/autumn2-"+id+".json"])&&row.prompt===rows[0].prompt&&row.prompt.startsWith(prompt),"Final code source "+key);
   require(code.length===1&&stripSpacer(code[0])===stripSpacer(step.code),"Final code contents "+key);
   let before,after="",original;
   if(execution){
    const frame=model.execution[0],marker="EXECUTION 1 OF "+model.execution.length+" · LINE "+frame.line;
    const k=raw.indexOf(marker);require(k>=0&&raw.startsWith("OCR ERL")&&raw.slice(0,k).includes("Trace table · Test 1 of"),"Execution boundary "+key);
    before=raw.slice(0,k+marker.length);original=frame.description;
   }else if(construction){
    const marker="CONSTRUCT "+(j+1)+" OF "+model.steps.length+" · "+step.title,k=raw.indexOf(marker);
    require(k>=0&&raw.startsWith("OCR ERL"),"Construction boundary "+key);
    before=raw.slice(0,k+marker.length);original=step.explanation;
   }else{
    before=step.title+(mode==="sizing-code"?titles:"");
    after=(mode==="sizing-code"?copies:"")+norm(code[0]);original=step.explanation;
   }
   require(raw.startsWith(before)&&raw.endsWith(after)&&raw.length>before.length+after.length,"Final explanation boundary "+key);
   const value=raw.slice(before.length,after.length?-after.length:undefined);require(value.trim(),"Empty final explanation "+key);
   if(execution)target.execution[0].description=value;else target.steps[j].explanation=value;
   placements.push({table,ex,stage:row.stage_order,before,after,original,execution});
  }
 }
 return {data:next,placements};
}
export async function loadFinalCode(id,owner,fetchSource){
 if(!Object.hasOwn(finalCodeRegister,id))return owner;
 const sources=Object.fromEntries(await Promise.all(["i_do","we_do"].map(async name=>{
  const response=await fetchSource("/data/database/"+name+".csv",{cache:"no-store"});require(response.ok,"Final code source unavailable "+name);return [name,await response.text()];
 })));
 return applyFinalCode(indexExampleTables(sources),id,owner).data;
}
