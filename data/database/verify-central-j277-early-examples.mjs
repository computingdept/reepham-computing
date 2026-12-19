import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {indexExampleTables,inspectExamplePlacements} from "./central-j277-bulk-examples.mjs";
import {applyEarlyExamples,earlyExampleRegister,defaultEarlyInstruction} from "./central-j277-early-examples.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8"),json=p=>JSON.parse(read(p));
const inv=json("data/database/j277-rollout-classification-2026-12-19.json"),index=indexExampleTables(Object.fromEntries(["i_do","we_do"].map(n=>[n,read("data/database/"+n+".csv")])));
let count=0,staticCount=0,mutations=0;const records=[];
for(const lesson of inv.records){
 const id=lesson.lesson_id,entry=earlyExampleRegister[id],owner=entry?json(entry.path)[id]:null;
 if(!entry&& !["001","002"].includes(id))continue;
 const r=inspectExamplePlacements(index,lesson,owner);
 const stages=r.placements.filter(p=>p.status==="separate_renderer").reduce((a,p)=>a+p.stage_orders.length,0);
 if(!entry){staticCount+=stages;continue;}
 assert.equal(stages,entry.model+entry.guided*2,id);
 const baseline={data:owner,instructions:entry.guided?Array(entry.guided).fill(defaultEarlyInstruction):null,connected:true};
 assert.deepEqual(applyEarlyExamples(index,id,owner),baseline,id+" original parity");
 for(const name of ["i_do","we_do"]){
  for(const row of (index[name].get(id)||[]).filter(r=>r.example_kind!=="skills_builder")){
   const altered={...index,[name]:new Map(index[name])},expected=structuredClone(baseline);
   const body=name==="we_do"&&row.stage_order==="1"?"Explain your methodTEST ONLY: "+defaultEarlyInstruction:"TEST ONLY: "+row.stage_text;
   altered[name].set(id,index[name].get(id).map(r=>r===row?{...r,stage_text:body}:r));
   if(name==="i_do")expected.data.m.st[Number(row.stage_order)-1]=body;
   else if(row.stage_order==="1")expected.instructions[Number(row.example_order)-1]="TEST ONLY: "+defaultEarlyInstruction;
   else expected.data.w[Number(row.example_order)-1][1]=body;
   assert.deepEqual(applyEarlyExamples(altered,id,owner),expected,id+" isolated stage mutation");
   mutations++;
  }
 }
 count+=stages;records.push({id,stages});
}
assert.equal(count,89);assert.equal(staticCount,27);assert.equal(mutations,89);
mkdirSync("qa-output/central-native",{recursive:true});
writeFileSync("qa-output/central-native/j277-early-examples-report.json",JSON.stringify({count,staticCount,mutations,records,activation:false},null,2)+"\n");
console.log("J277_EARLY_EXAMPLE_SUMMARY "+JSON.stringify({count,staticCount,mutations,activation:false}));
