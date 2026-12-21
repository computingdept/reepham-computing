import assert from "node:assert/strict";
import fs from "node:fs";
import {coreFields,parseCoreSources,captureCore,projectCore,applyCoreProjection} from "../../data/database/central-j277-core-connection.mjs";
const sources=Object.fromEntries(Object.keys(coreFields).map(n=>[n,fs.readFileSync("data/database/"+n+".csv","utf8")]));
const tables=parseCoreSources(sources),lessons={},holds=[],counts={objectives:0,new_learning:0};
for(let i=31;i<=164;i++){
 const id=String(i).padStart(3,"0"),data=JSON.parse(fs.readFileSync("lessons/j277/autumn2-"+id+".json","utf8"))[id];
 const proof=await captureCore(data,tables,id);
 if(!proof){holds.push(id);continue;}
 lessons[id]=proof;
 const baseline=await projectCore(data,tables,id,proof);
 assert.deepEqual(applyCoreProjection(data,baseline),data,id+" baseline differs");
 for(const [table,spec] of Object.entries(proof)){
  counts[table]+=spec.orders.length;
  for(const order of spec.orders){
   const t=structuredClone(tables),row=t[table].find(r=>r.lesson_id===id&&Number(r[table==="objectives"?"objective_order":"stage_order"])===order);
   const field=table==="objectives"?"objective_text":"teaching_text";
   row[field]+=" [TEST ONLY]";
   const changed=await projectCore(data,t,id,proof),after=applyCoreProjection(data,changed),expected=structuredClone(data);
   if(table==="objectives")expected.o[order-1]+=" [TEST ONLY]";else expected.c[order-1][1]+=" [TEST ONLY]";
   assert.deepEqual(after,expected,id+" isolated change "+table+" "+order);
  }
 }
}
assert.ok(lessons["116"]?.objectives?.orders.includes(2));
assert.ok(lessons["116"]?.new_learning?.orders.includes(2));
const proof={course:"J277",status:"candidate_review_only",baseline:"f679f96945745fd86b686ccf3cd82ad9a243ce50",lessons};
assert.deepEqual(JSON.parse(fs.readFileSync("data/database/j277-core-placement-register.json","utf8")),proof,"Frozen original placements differ");
fs.mkdirSync("qa-output/j277-core-connections",{recursive:true});
fs.writeFileSync("qa-output/j277-core-connections/placement-register.json",JSON.stringify(proof,null,2)+"\n");
console.log("J277_CORE_CANDIDATE "+JSON.stringify({generatedRoutes:134,registeredRoutes:Object.keys(lessons).length,counts,held:holds,lesson116:lessons["116"]}));
