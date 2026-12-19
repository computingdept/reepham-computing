import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {indexExampleTables,inspectExamplePlacements} from "./central-j277-bulk-examples.mjs";
import {applyFinalCode,finalCodeRegister} from "./central-j277-final-code.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8"),json=p=>JSON.parse(read(p));
const index=indexExampleTables(Object.fromEntries(["i_do","we_do"].map(n=>[n,read("data/database/"+n+".csv")])));
const inventory=json("data/database/j277-rollout-classification-2026-12-19.json"),expanded=json("data/database/j277-expanded-code-register.json");
let mutations=0,execution=0;const seen={};
for(const lesson of inventory.records){
 const id=lesson.lesson_id,path=lesson.authoring_paths.length===1?lesson.authoring_paths[0]:null;
 const owner=path?.endsWith(".json")?json(path)[id]:null;
 const record=inspectExamplePlacements(index,lesson,owner);
 const pending=record.placements.filter(p=>p.status==="code_owner_review"&&!(expanded.placements[id]||[]).some(r=>r.table===p.table&&r.example_order===p.example_order));
 if(!pending.length)continue;
 const reg=finalCodeRegister[id];assert.deepEqual(reg.map(([table,example,count])=>[table,example,count]),pending.map(p=>[p.table,p.example_order,p.stage_orders.length]));
 seen[id]=reg;
 const base=applyFinalCode(index,id,owner);assert.deepEqual(base.data,owner,id+" exact original parity");
 for(const p of base.placements){
  const changed={...index,[p.table]:new Map(index[p.table])};
  changed[p.table].set(id,index[p.table].get(id).map(r=>{
   if(r.example_order!==p.ex||r.stage_order!==p.stage)return r;
   assert.equal(r.stage_text,p.before+p.original+p.after);
   return {...r,stage_text:p.before+"TEST ONLY: "+p.original+p.after};
  }));
  const expected=structuredClone(owner),model=p.table==="i_do"?expected.codeModelling.ido:expected.codeModelling.wedo[Number(p.ex)-1];
  if(p.execution){model.execution[0].description="TEST ONLY: "+p.original;execution++;}
  else model.steps[Number(p.stage)-1].explanation="TEST ONLY: "+p.original;
  assert.deepEqual(applyFinalCode(changed,id,owner).data,expected,id+" "+p.table+" "+p.stage);
  mutations++;
 }
}
assert.deepEqual(seen,finalCodeRegister);assert.equal(mutations,48);assert.equal(execution,3);
console.log("PASS: 48 remaining code owner stages, including three captured execution descriptions, isolated mutation and full owner parity.");
