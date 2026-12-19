/* Captured guided stages whose classroom check differs from the independent
 * authored answer. Do not equate them or overwrite the independent answer. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const guidedRegister=Object.freeze({"048":[1,2,3],"049":[1,2,3],"071":[1,2,3],"081":[1,2,3],"083":[1,3],"084":[1,2],"085":[1,2],"086":[1,3],"087":[1,2,3],"095":[1,2,3],"106":[2],"137":[1]});
export function applySeparateGuided(rows,id,owner){
 const entries=guidedRegister[id];if(!entries)return {data:owner,connected:false};
 const next=structuredClone(owner),path="lessons/j277/autumn2-"+id+".json";
 require(["cpu-performance","embedded-systems","diagram-spec"].includes(owner.vis)&&!owner.isAssessment&&!owner.doNowModelPilot&&!Array.isArray(owner.codeModelling?.wedo),"Guided renderer changed "+id);
 for(const ex of entries){
  const i=ex-1,steps=owner.wSteps?.[i],pair=owner.w?.[i],title=owner.wTitles?.[i];
  const group=rows.filter(r=>r.course==="J277"&&r.lesson_id===id&&r.example_order===String(ex)).sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
  require(pair?.length===2&&steps?.length===4&&typeof title==="string"&&title.trim()&&pair[1]!==steps.at(-1)[1],"Independent answer boundary changed "+id+":"+ex);
  require(group.length===4&&group.every((r,j)=>r.stage_order===String(j+1)&&r.example_kind==="guided"&&r.status==="rendered_review_pending"&&eq(JSON.parse(r.authoring_source_paths),[path])&&eq(JSON.parse(r.reference_code),[])&&eq(JSON.parse(r.stage_code),[])&&r.prompt===group[0].prompt),"Guided source identity changed "+id+":"+ex);
  // Question identity is fixed in this adapter: retain separately authored
  // independent practice questions and answers, plus all visual stages.
  require(group[0].prompt===title+pair[0],"Guided prompt changed "+id+":"+ex);
  next.wSteps[i]=steps.map(([heading],j)=>{
   const raw=group[j].stage_text;
   require(typeof heading==="string"&&heading.trim()&&raw.startsWith(heading)&&raw.slice(heading.length).trim(),"Guided prose boundary changed "+id+":"+ex+":"+j);
   return [heading,raw.slice(heading.length)];
  });
 }
 return {data:next,connected:true};
}
export async function loadSeparateGuided(id,owner,fetchSource){
 if(!Object.hasOwn(guidedRegister,id))return {data:owner,connected:false};
 const r=await fetchSource("/data/database/we_do.csv",{cache:"no-store"});require(r.ok,"Guided source unavailable");
 return applySeparateGuided(parseCurriculumCsv(await r.text(),["course","lesson_id","example_order","stage_order","prompt","stage_text","reference_code","stage_code","example_kind","status","authoring_source_paths"]),id,owner);
}
