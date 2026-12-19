import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {indexExampleTables,inspectExamplePlacements} from "./central-j277-bulk-examples.mjs";
import {applyExpandedCode} from "./central-j277-expanded-code.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8"),json=p=>JSON.parse(read(p));
const registry=json("data/database/j277-expanded-code-register.json"),inventory=json("data/database/j277-rollout-classification-2026-12-19.json");
const index=indexExampleTables(Object.fromEntries(["i_do","we_do"].map(n=>[n,read("data/database/"+n+".csv")])));
let mutations=0;const counts={trace:0,sizing:0,suffix:0};
for(const [id,placements] of Object.entries(registry.placements)){
 const lesson=inventory.records.find(l=>l.lesson_id===id),owner=json("lessons/j277/autumn2-"+id+".json")[id],record=inspectExamplePlacements(index,lesson,owner);
 assert.deepEqual(applyExpandedCode(index,registry,id,owner),owner,id+" baseline exact parity");
 for(const p of placements){
  const prior=record.placements.find(x=>x.table===p.table&&x.example_order===p.example_order);
  assert.equal(prior.status,"code_owner_review");assert.equal(prior.stage_orders.length,p.stage_count);
  const model=p.table==="i_do"?owner.codeModelling.ido:owner.codeModelling.wedo[Number(p.example_order)-1],titles=model.steps.map(s=>s.title).join("");
  for(let i=0;i<p.stage_count;i++){
   const step=model.steps[i],changed={...index,[p.table]:new Map(index[p.table])};
   changed[p.table].set(id,index[p.table].get(id).map(r=>{
    if(r.example_order!==p.example_order||r.stage_order!==String(i+1))return r;
    const raw=r.stage_text,start=p.mode==="suffix"?raw.length-step.explanation.length:p.mode==="trace"?step.title.length:(step.title+titles).length;
    assert.equal(raw.slice(start,start+step.explanation.length),step.explanation);
    return {...r,stage_text:raw.slice(0,start)+"TEST ONLY: "+raw.slice(start)};
   }));
   const expected=structuredClone(owner),target=p.table==="i_do"?expected.codeModelling.ido:expected.codeModelling.wedo[Number(p.example_order)-1];
   target.steps[i].explanation="TEST ONLY: "+step.explanation;
   assert.deepEqual(applyExpandedCode(changed,registry,id,owner),expected,id+" isolated expansion "+p.table+" "+i);
   mutations++;counts[p.mode]++;
  }
 }
}
assert.equal(mutations,85);
assert.deepEqual(counts,{trace:21,sizing:46,suffix:18});
console.log("PASS: 85 additional explanation mutations; exact code, original scaffolds, trace tables, context and sizing preserved.");
