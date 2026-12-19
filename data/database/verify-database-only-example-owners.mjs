/* Offline only: references to existing sources, never used for classroom rendering. */
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";

function reconcileOwners(iDo,weDo,visuals,master,youDo,tracked){
 const groups=new Map(),exceptions=[],defects=[],examples=[],visualOwners=[],codeFirst=[];
 const key=(...v)=>JSON.stringify(v),issue=(id,reason)=>defects.push({id,reason}),hold=(id,reason)=>exceptions.push({id,reason});
 const parse=(s,id,field)=>{try{const v=JSON.parse(s||"[]");if(!Array.isArray(v))throw Error();return v;}catch{issue(id,"Invalid array "+field);return [];}};
 const count={stages:0,protectedStages:0,activeStages:0,activeStagesWithOwner:0,referenceCodeGroups:0,stageCodeRows:0,referenceVisualGroups:0,stageVisualRows:0,codeFirstMasters:0,linkedVisuals:0,localLinkedVisuals:0,unresolvedLinkedVisuals:0,inlineOrRuntimeVisuals:0};
 for(const [t,rs] of [["i_do",iDo],["we_do",weDo]])for(const r of rs){
  const id=key(r.course,r.lesson_id,t,r.example_order);count.stages++;
  if(!groups.has(id))groups.set(id,{course:r.course,lesson_id:r.lesson_id,table:t,example_order:r.example_order,rows:[]});
  groups.get(id).rows.push(r);
 }
 for(const [id,g] of groups){
  const rs=g.rows.sort((a,b)=>Number(a.stage_order)-Number(b.stage_order)),protectedGroup=rs.every(r=>r.status==="protected");
  const owners=[...new Set(rs.flatMap(r=>parse(r.authoring_source_paths,id,"authoring_source_paths")))].sort();
  const missing=owners.filter(p=>!tracked.has(p));
  const fieldValues=field=>new Set(rs.map(r=>JSON.stringify(parse(r[field],id,field))));
  for(const field of ["reference_code","reference_visuals"])if(fieldValues(field).size!==1)hold(id,"repeated_"+field+"_differs");
  if(new Set(rs.map(r=>r.prompt)).size!==1)hold(id,"repeated_prompt_differs");
  const shared={prompt:rs.every(r=>r.prompt===rs[0].prompt)?{stage_order:rs[0].stage_order,field:"prompt"}:null,reference_code:fieldValues("reference_code").size===1&&parse(rs[0].reference_code,id,"reference_code").length?{stage_order:rs[0].stage_order,field:"reference_code"}:null,reference_visuals:fieldValues("reference_visuals").size===1&&parse(rs[0].reference_visuals,id,"reference_visuals").length?{stage_order:rs[0].stage_order,field:"reference_visuals"}:null};
  if(shared.reference_code)count.referenceCodeGroups++;if(shared.reference_visuals)count.referenceVisualGroups++;
  if(protectedGroup)count.protectedStages+=rs.length;
  else{
   count.activeStages+=rs.length;
   if(rs.some(r=>r.status==="protected"))issue(id,"Mixed protected and active group");
   if(!owners.length||missing.length)hold(id,"authoring_owner_missing_or_unresolved");
   if(owners.length>1)hold(id,"multiple_authoring_owners");
   if(owners.length&&!missing.length)count.activeStagesWithOwner+=rs.length;
   if(rs.some((r,i)=>Number(r.stage_order)!==i+1))hold(id,"nonstandard_stage_sequence");
  }
  const stages=rs.map(r=>{
   const code=parse(r.stage_code,id,"stage_code").length,visual=parse(r.stage_visuals,id,"stage_visuals").length;
   if(code)count.stageCodeRows++;if(visual)count.stageVisualRows++;
   return {stage_order:r.stage_order,code_count:code,visual_count:visual};
  });
  examples.push({course:g.course,lesson_id:g.lesson_id,table:g.table,example_order:g.example_order,authoring_paths:owners,authoring_paths_present:missing.length===0&&owners.length>0,shared_field_refs:shared,stages,status:protectedGroup?"protected":missing.length||!owners.length?"owner_review":"existing_owner_path_only"});
 }
 for(const [id,r] of Object.entries(master.lessons)){
  count.codeFirstMasters++;
  if(r.lesson!==id||!["OCR ERL","SQL"].includes(r.language)||!["task","starter","model","expected"].every(k=>typeof r[k]==="string"&&r[k].trim()))issue(id,"Invalid Code First master");
  const captures=youDo.filter(q=>q.course==="J277"&&q.lesson_id===id&&q.record_type==="code_first_stage");
  if(!captures.length)hold(id,"no_captured_code_first_stage");
  codeFirst.push({course:"J277",lesson_id:id,source:{path:"lessons/j277/code-first-master-20261021.json",pointer:["lessons",id]},capture_ids:captures.map(q=>q.record_id),status:"existing_master_and_capture_identity_not_content_equivalence"});
 }
 for(const v of visuals){
  if(!v.linked_asset){count.inlineOrRuntimeVisuals++;visualOwners.push({asset_id:v.asset_id,course:v.course,lesson_id:v.lesson_id,source_path:v.source_path,status:"capture_route_only_preserve_inline_or_runtime_owner"});continue;}
  count.linkedVisuals++;
  const path=v.linked_asset.split(/[?#]/)[0].replace(/^\//,""),local=!/^[a-z]+:\/\//i.test(path)&&tracked.has(path);
  if(local)count.localLinkedVisuals++;else{count.unresolvedLinkedVisuals++;hold(v.asset_id,"linked_asset_path_not_verified");}
  visualOwners.push({asset_id:v.asset_id,course:v.course,lesson_id:v.lesson_id,source_path:v.source_path,linked_asset:v.linked_asset,owner_path:local?path:null,status:local?"existing_linked_file_verified":"linked_asset_review"});
 }
 const summary={...count,exampleGroups:examples.length,defects:defects.length,exceptions:exceptions.reduce((a,r)=>(a[r.reason]=(a[r.reason]||0)+1,a),{})};
 return {summary,examples,codeFirst,visualOwners,exceptions,defects};
}

const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const table=t=>parseCurriculumCsv(read("data/database/"+t+".csv"),["course","lesson_id"]);
const tracked=new Set(execFileSync("git",["ls-files","-z"],{encoding:"utf8",maxBuffer:32*1024*1024}).split("\0").filter(Boolean));
const result=reconcileOwners(table("i_do"),table("we_do"),table("visual_assets"),JSON.parse(read("lessons/j277/code-first-master-20261021.json")),table("you_do"),tracked);
mkdirSync("qa-output/central-database-only",{recursive:true});
writeFileSync("qa-output/central-database-only/example-owner-report.json",JSON.stringify(result,null,2)+"\n");
console.log("DATABASE_ONLY_EXAMPLE_OWNERS "+JSON.stringify({summary:result.summary,defects:result.defects}));
assert.deepEqual(result.defects,[]);
