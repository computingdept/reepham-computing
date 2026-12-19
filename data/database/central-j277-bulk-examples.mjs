/* Bulk exact relationships for existing J277 modelled/guided examples.
 * Captured text is not automatically an authoritative authored example.
 * Preserve distinct code model, skill and diagram renderers. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const fields=["course","lesson_id","example_order","stage_order","prompt","stage_text","reference_code","stage_code","example_kind","status","authoring_source_paths"];
export function indexExampleTables(sources){
 const index={};
 for(const name of ["i_do","we_do"]){
  const rows=parseCurriculumCsv(sources[name],fields).filter(r=>r.course==="J277");
  index[name]=new Map();
  const ids=new Set();
  for(const r of rows){
   const key=[r.lesson_id,r.example_order,r.stage_order].join(":");
   require(!ids.has(key),"Duplicate example placement "+name+":"+key);ids.add(key);
   if(!index[name].has(r.lesson_id))index[name].set(r.lesson_id,[]);
   index[name].get(r.lesson_id).push(r);
  }
 }
 return index;
}
const ordered=rows=>rows.slice().sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
const textOnly=r=>!JSON.parse(r.reference_code).length&&!JSON.parse(r.stage_code).length;
const visualTextRenderer=data=>["cpu-performance","embedded-systems","diagram-spec"].includes(data?.vis);
function inspectExample(rows,name,lesson,data){
 const ex=rows[0].example_order,n=Number(ex)-1,path=lesson.authoring_paths[0];
 const base={table:name,example_order:ex,stage_orders:rows.map(r=>r.stage_order),kind:rows[0].example_kind};
 const hold=(status,reason)=>({...base,status,reason});
 if(lesson.protected||rows.some(r=>r.example_kind==="protected"))return hold("protected","Existing protected lesson or stage");
 if(rows.some(r=>r.example_kind==="skills_builder"))return hold("skills_owner_review","Existing skills runtime; do not replace with captured prose");
 if(!data||lesson.source_family!=="autumn2_lesson_json")return hold("separate_renderer","Separate authored classroom renderer");
 if(data.isAssessment||data.doNowModelPilot)return hold("specialist_owner_review","Assessment or Do Now model renderer");
 if(rows.some((r,i)=>r.stage_order!==String(i+1)||r.status!=="rendered_review_pending"||!eq(JSON.parse(r.authoring_source_paths),[path])))return hold("review_required","Source/stage identity differs");
 const code=name==="i_do"?data.codeModelling?.ido:data.codeModelling?.wedo?.[n];
 if(code){
  // A captured code block may omit numbering/formatting. Do not normalize
  // indentation or use suffix matches as permission to change runtime code.
  const valid=code.question===rows[0].prompt&&Array.isArray(code.steps)&&code.steps.length===rows.length&&rows.every((r,i)=>r.prompt===code.question&&eq(JSON.parse(r.stage_code),[code.steps[i].code])&&r.stage_text.endsWith(code.steps[i].explanation)&&code.steps[i].explanation?.trim());
  return hold(valid?"code_exact_review":"code_owner_review",valid?"Exact code/prompt and explanation suffix; separate code renderer adapter needed":"Code/stage presentation differs");
 }
 if(name==="i_do"&&data.codeModelling?.ido||name==="we_do"&&Array.isArray(data.codeModelling?.wedo))return hold("specialist_owner_review","Code modelling renderer takes precedence");
 if(!visualTextRenderer(data)||!rows.every(textOnly))return hold("review_required","Not the validated text-and-diagram renderer");
 let title,question,steps,final=null;
 if(name==="i_do"){
  if(ex!=="1"||!data.m||!Array.isArray(data.m.headings)||!Array.isArray(data.m.st)||data.m.headings.length!==data.m.st.length)return hold("review_required","Model heading/step structure differs");
  title=data.m.title;question=data.m.q;steps=data.m.st.map((t,i)=>[data.m.headings[i],t]);
 }else{
  const pair=data.w?.[n];
  if(!Array.isArray(pair)||pair.length!==2||!Array.isArray(data.wSteps?.[n]))return hold("review_required","Guided example structure differs");
  title=data.wTitles?.[n];question=pair[0];steps=data.wSteps[n];final=pair[1];
 }
 if(typeof title!=="string"||!title.trim()||typeof question!=="string"||!question.trim()||steps.length!==rows.length||steps.some(s=>!Array.isArray(s)||s.length!==2||s.some(x=>typeof x!=="string"||!x.trim())))return hold("review_required","Missing explicit heading or stage identity");
 if(!rows.every((r,i)=>r.prompt===title+question&&r.stage_text===steps[i][0]+steps[i][1]))return hold("review_required","Captured content differs from authored example");
 if(name==="we_do"&&final!==steps.at(-1)[1])return hold("review_required","Guided final answer not identical to last stage");
 return {...base,status:"text_exact",owner_path:path,title,headings:steps.map(s=>s[0]),prompt_stage:"1",final_stage:name==="we_do"?String(steps.length):null};
}
export function inspectExamplePlacements(index,lesson,data){
 const placements=[];
 for(const name of ["i_do","we_do"]){
  const rows=index[name].get(lesson.lesson_id)||[],groups=new Map();
  for(const r of rows){if(!groups.has(r.example_order))groups.set(r.example_order,[]);groups.get(r.example_order).push(r);}
  for(const group of groups.values())placements.push(inspectExample(ordered(group),name,lesson,data));
 }
 return {lesson_id:lesson.lesson_id,protected:lesson.protected,placements};
}
export function applyExamplePlacements(index,data,record){
 require(!record.protected,"Protected example route");
 const next=structuredClone(data);
 for(const p of record.placements){
  if(p.status!=="text_exact")continue;
  require(p.owner_path==="lessons/j277/autumn2-"+record.lesson_id+".json"&&visualTextRenderer(next)&&!next.isAssessment&&!next.doNowModelPilot,"Example renderer changed");
  const rows=ordered((index[p.table].get(record.lesson_id)||[]).filter(r=>r.example_order===p.example_order));
  require(eq(rows.map(r=>r.stage_order),p.stage_orders)&&rows.every(r=>textOnly(r)&&r.status==="rendered_review_pending"&&eq(JSON.parse(r.authoring_source_paths),[p.owner_path])),"Example source changed");
  const split=(value,prefix)=>{require(value.startsWith(prefix)&&value.slice(prefix.length).trim(),"Example heading changed");return value.slice(prefix.length);};
  const prompt=split(rows[0].prompt,p.title),steps=rows.map((r,i)=>[p.headings[i],split(r.stage_text,p.headings[i])]);
  require(rows.every(r=>r.prompt===rows[0].prompt),"Repeated prompt rows differ");
  if(p.table==="i_do"){
   require(!next.codeModelling?.ido&&next.m?.title===p.title&&eq(next.m.headings,p.headings)&&next.m.st.length===steps.length,"Modelled layout changed");
   next.m={...next.m,q:prompt,st:steps.map(s=>s[1])};
  }else{
   const i=Number(p.example_order)-1;
   require(p.table==="we_do"&&!Array.isArray(next.codeModelling?.wedo)&&next.wTitles?.[i]===p.title&&eq(next.wSteps?.[i]?.map(s=>s[0]),p.headings)&&next.w[i]?.length===2&&p.final_stage===String(steps.length),"Guided layout changed");
   next.w[i]=[prompt,steps.at(-1)[1]];next.wSteps[i]=steps;
  }
 }
 return next;
}

export function registeredExamples(registry,id,data){
 require(registry?.course==="J277"&&registry.scope==="text_example_preview","Unknown example register");
 if(!Object.hasOwn(registry.placements,id))return null;
 const placements=registry.placements[id].map(p=>{
  const model=p.table==="i_do",i=Number(p.example_order)-1;
  const title=model?data.m?.title:data.wTitles?.[i];
  const headings=model?data.m?.headings:data.wSteps?.[i]?.map(s=>s[0]);
  require(["i_do","we_do"].includes(p.table)&&typeof title==="string"&&Array.isArray(headings)&&headings.length===p.stage_count,"Registered example layout changed");
  return {table:p.table,example_order:p.example_order,stage_orders:Array.from({length:p.stage_count},(_,j)=>String(j+1)),kind:model?"model":"guided",status:"text_exact",owner_path:"lessons/j277/autumn2-"+id+".json",title,headings,prompt_stage:"1",final_stage:model?null:String(p.stage_count)};
 });
 return {lesson_id:id,protected:false,placements};
}
export async function loadRegisteredExamples(id,data,fetchSource){
 const response=await fetchSource("/data/database/j277-example-preview-register.json",{cache:"no-store"});
 require(response.ok,"Example register unavailable");
 const record=registeredExamples(await response.json(),id,data);
 if(!record)return {data,connected:false};
 const sources=Object.fromEntries(await Promise.all(["i_do","we_do"].map(async name=>{
  const r=await fetchSource("/data/database/"+name+".csv",{cache:"no-store"});
  require(r.ok,"Example source unavailable "+name);
  return [name,await r.text()];
 })));
 return {data:applyExamplePlacements(indexExampleTables(sources),data,record),connected:true};
}
