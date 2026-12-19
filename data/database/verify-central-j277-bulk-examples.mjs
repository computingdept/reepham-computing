import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {indexExampleTables,inspectExamplePlacements,applyExamplePlacements,registeredExamples} from "./central-j277-bulk-examples.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8"),json=p=>JSON.parse(read(p));
const inventory=json("data/database/j277-rollout-classification-2026-12-19.json");
const index=indexExampleTables(Object.fromEntries(["i_do","we_do"].map(n=>[n,read("data/database/"+n+".csv")])));
const records=[],counts={i_do:{},we_do:{}},lessons={i_do:new Set(),we_do:new Set()};
let mutations=0;
for(const lesson of inventory.records){
 const path=lesson.authoring_paths.length===1?lesson.authoring_paths[0]:null;
 const owner=path?.endsWith(".json")?json(path)[lesson.lesson_id]:null;
 const record=inspectExamplePlacements(index,lesson,owner);
 records.push(record);
 for(const p of record.placements){
  counts[p.table][p.status]=(counts[p.table][p.status]||0)+p.stage_orders.length;
  if(p.status==="text_exact")lessons[p.table].add(record.lesson_id);
 }
 if(!lesson.protected&&owner){
  assert.deepEqual(applyExamplePlacements(index,owner,record),owner,record.lesson_id+" full authored parity");
  for(const p of record.placements.filter(p=>p.status==="text_exact")){
   for(const stage of p.stage_orders){
    const changed={...index,[p.table]:new Map(index[p.table])};
    const rows=index[p.table].get(record.lesson_id).map(r=>r.example_order===p.example_order&&r.stage_order===stage?{...r,stage_text:p.headings[Number(stage)-1]+"TEST ONLY: "+r.stage_text.slice(p.headings[Number(stage)-1].length)}:r);
    changed[p.table].set(record.lesson_id,rows);
    const expected=structuredClone(owner),i=Number(stage)-1;
    if(p.table==="i_do")expected.m.st[i]="TEST ONLY: "+expected.m.st[i];
    else{
     const ex=Number(p.example_order)-1;expected.wSteps[ex][i][1]="TEST ONLY: "+expected.wSteps[ex][i][1];
     if(stage===p.final_stage)expected.w[ex][1]="TEST ONLY: "+expected.w[ex][1];
    }
    assert.deepEqual(applyExamplePlacements(changed,owner,record),expected,record.lesson_id+" "+p.table+" stage "+stage);
    mutations++;
   }
  }
 }
}
assert.equal(records.length,164);
assert.equal(Object.values(counts.i_do).reduce((a,b)=>a+b,0),735);
assert.equal(Object.values(counts.we_do).reduce((a,b)=>a+b,0),1136);
assert.equal(mutations,(counts.i_do.text_exact||0)+(counts.we_do.text_exact||0));
const report={scope:"bulk_example_owner_reconciliation_only",counts,lessonsWithTextExact:Object.fromEntries(Object.entries(lessons).map(([k,v])=>[k,v.size])),mutations,records,activation:false};
mkdirSync("qa-output/central-native",{recursive:true});
writeFileSync("qa-output/central-native/j277-bulk-examples-report.json",JSON.stringify(report,null,2)+"\n");
console.log("J277_EXAMPLE_BULK_SUMMARY "+JSON.stringify({counts,lessonsWithTextExact:report.lessonsWithTextExact,mutations,activation:false}));

const registry=json("data/database/j277-example-preview-register.json");
const exact=records.filter(r=>r.placements.some(p=>p.status==="text_exact"));
assert.deepEqual(Object.keys(registry.placements).sort(),exact.map(r=>r.lesson_id).sort());
for(const r of exact){
 const owner=json("lessons/j277/autumn2-"+r.lesson_id+".json")[r.lesson_id];
 const registered=registeredExamples(registry,r.lesson_id,owner);
 assert.deepEqual(registered.placements,r.placements.filter(p=>p.status==="text_exact"));
 assert.deepEqual(applyExamplePlacements(index,owner,registered),owner);
}
console.log("PASS: all 891 registered stages match audited placements.");
