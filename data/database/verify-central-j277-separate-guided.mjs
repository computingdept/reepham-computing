import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {indexExampleTables,inspectExamplePlacements} from "./central-j277-bulk-examples.mjs";
import {applySeparateGuided,guidedRegister} from "./central-j277-separate-guided.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8"),json=p=>JSON.parse(read(p));
const index=indexExampleTables(Object.fromEntries(["i_do","we_do"].map(n=>[n,read("data/database/"+n+".csv")])));
const inventory=json("data/database/j277-rollout-classification-2026-12-19.json");
const seen={};let stages=0;
for(const lesson of inventory.records){
 const id=lesson.lesson_id,path=lesson.authoring_paths.length===1?lesson.authoring_paths[0]:null;
 const owner=path?.endsWith(".json")?json(path)[id]:null;
 const report=inspectExamplePlacements(index,lesson,owner);
 const pending=report.placements.filter(p=>p.status==="review_required"&&p.reason==="Guided final answer not identical to last stage");
 if(!pending.length)continue;
 seen[id]=pending.map(p=>Number(p.example_order));
 assert.deepEqual(guidedRegister[id],seen[id],id+" registry");
 const rows=index.we_do.get(id),baseline=applySeparateGuided(rows,id,owner);
 assert.deepEqual(baseline,{data:owner,connected:true},id+" original parity");
 for(const p of pending)for(const stage of p.stage_orders){
  const i=Number(p.example_order)-1,j=Number(stage)-1,[heading,body]=owner.wSteps[i][j];
  const changed=rows.map(r=>r.example_order===p.example_order&&r.stage_order===stage?{...r,stage_text:heading+"TEST ONLY: "+body}:r);
  const expected=structuredClone(owner);expected.wSteps[i][j][1]="TEST ONLY: "+body;
  assert.deepEqual(applySeparateGuided(changed,id,owner).data,expected,id+" isolated stage "+stage);
  stages++;
 }
}
assert.deepEqual(seen,guidedRegister);assert.equal(stages,112);
console.log("PASS: 112 separate guided stages; each isolated mutation preserves independent answers and all visual/other authored fields.");
