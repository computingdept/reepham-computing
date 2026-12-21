"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const sha=s=>crypto.createHash("sha256").update(s).digest("hex");
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const audit=JSON.parse(fs.readFileSync("/tmp/j277-code-proof/code-source-register.json","utf8"));
 assert.equal(audit.records.length,456);
 const candidates=audit.records.filter(r=>r.classification==="exact_simple_code_candidate");assert.equal(candidates.length,62);
 const rows=Object.fromEntries(["i_do","we_do"].map(p=>[p,parseCurriculumCsv(fs.readFileSync("data/database/"+p+".csv","utf8"),[])]));
 const proof={},held=[];
 for(const p of candidates){
  const [phase,id,e,s]=p.key.split(":");const rs=rows[phase].filter(r=>r.course==="J277"&&r.lesson_id===id&&r.example_order===e&&r.stage_order===s);
  assert.equal(rs.length,1);const r=rs[0],raw=JSON.parse(fs.readFileSync(p.path,"utf8"))[id],model=phase==="i_do"?raw.codeModelling.ido:raw.codeModelling.wedo[Number(e)-1],step=model.steps[Number(s)-1];
  if(sha(step.code)!==p.sourceHash||sha(JSON.stringify(JSON.parse(r.stage_code)))!==p.dbHash)throw Error("Stale audited source "+p.key);
  if(JSON.stringify(JSON.parse(r.stage_code))!==JSON.stringify([step.code])){held.push([p.key,"exact raw code mismatch (not normalized)"]);continue;}
  if(Object.keys(model).some(k=>!["question","scaffold","steps"].includes(k))||Object.keys(step).some(k=>!["title","explanation","code"].includes(k))){held.push([p.key,"model dependencies"]);continue;}
  (proof[id]??=[]).push({key:p.key,lesson:id,phase,example_order:e,stage_order:s,path:p.path,source_path:r.source_path,count:model.steps.length,sourceHash:p.sourceHash,dbHash:p.dbHash});
 }
 const count=Object.values(proof).flat().length;assert.equal(count+held.length,62);assert.ok(count>0);
 fs.mkdirSync("qa-output/j277-worked-code-preview",{recursive:true});fs.writeFileSync("data/database/j277-worked-code-preview-register.json",JSON.stringify({status:"isolated_preview_only",proof,held},null,2)+"\n");console.log("J277_CODE_PREVIEW_REGISTER "+JSON.stringify({count,held,routes:Object.keys(proof).length}));
})().catch(e=>{console.error(e);process.exitCode=1;});
