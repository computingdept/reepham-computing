import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {indexCoreTables,inspectCorePlacement,applyCorePlacement,coreFields,registeredCorePlacement} from "./central-j277-bulk-core.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8"),json=p=>JSON.parse(read(p));
const inventory=json("data/database/j277-rollout-classification-2026-12-19.json");
const sources=Object.fromEntries(Object.keys(coreFields).map(n=>[n,read("data/database/"+n+".csv")]));
const index=indexCoreTables(sources),records=[],owners=new Map();
for(const lesson of inventory.records){
 const path=lesson.authoring_paths.length===1?lesson.authoring_paths[0]:null;
 const owner=path?.endsWith(".json")?json(path)[lesson.lesson_id]:null;
 const route=read("lessons/j277/lesson-"+lesson.lesson_id+"/index.html");
 const placement=inspectCorePlacement(index,lesson,owner,route);
 records.push(placement);owners.set(lesson.lesson_id,owner);
 if(!lesson.protected&&owner)assert.deepEqual(applyCorePlacement(index,owner,placement),owner);
}
assert.equal(records.length,164);
assert.equal(records.filter(r=>r.protected).length,9);
const summary={};
for(const name of Object.keys(coreFields)){
 const list=records.map(r=>r.components[name]);
 summary[name]={exact:list.filter(r=>r.status==="exact_match").length,protected:list.filter(r=>r.status==="protected").length,review:list.filter(r=>r.status==="review_required").length,autumn2Eligible:records.filter(r=>r.renderer_family==="autumn2"&&r.components[name].status==="exact_match").length};
 assert.equal(summary[name].exact+summary[name].protected+summary[name].review,164);
}
const allCore=records.filter(r=>Object.values(r.components).every(c=>c.status==="exact_match"));
const eligible=allCore.filter(r=>r.renderer_family==="autumn2");
// Exercise real central mutations on every compatible lesson/field, not only
// one sample. No source writes: copy only the selected in-memory rows.
let mutations=0;
for(const p of records.filter(r=>!r.protected)){
 const owner=owners.get(p.lesson_id);
 for(const [name,c] of Object.entries(p.components)){
  if(c.status!=="exact_match")continue;
  const changed={...index,[name]:new Map(index[name])},rows=index[name].get(p.lesson_id).map(r=>({...r}));
  const spec=coreFields[name],field=spec.fields.at(-1);
  rows[0][field]="TEST ONLY: "+rows[0][field];changed[name].set(p.lesson_id,rows);
  const next=applyCorePlacement(changed,owner,p);
  const expected=structuredClone(owner);
  if(spec.fields.length===1)expected[spec.target][0]="TEST ONLY: "+expected[spec.target][0];
  else expected[spec.target][0][1]="TEST ONLY: "+expected[spec.target][0][1];
  assert.deepEqual(next,expected);
  mutations++;
 }
}
assert.equal(mutations,Object.values(summary).reduce((n,r)=>n+r.exact,0));
const report={scope:"read_only_bulk_core_reconciliation",lessons:164,summary,allCoreExact:allCore.map(r=>r.lesson_id),allCoreAutumn2Eligible:eligible.map(r=>r.lesson_id),mutationTests:mutations,records,activation:false};
mkdirSync("qa-output/central-native",{recursive:true});
writeFileSync("qa-output/central-native/j277-core-bulk-report.json",JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({lessons:164,summary,allCoreExact:allCore.length,allCoreAutumn2Eligible:eligible.length,mutationTests:mutations,activation:false},null,2));

const registry=json("data/database/j277-core-preview-register.json");
assert.deepEqual(Object.keys(registry.placements).sort(),eligible.map(r=>r.lesson_id).sort());
for(const r of eligible)assert.deepEqual(registeredCorePlacement(registry,r.lesson_id).components,r.components);
for(const r of records.filter(r=>!eligible.some(e=>e.lesson_id===r.lesson_id)))assert.equal(registeredCorePlacement(registry,r.lesson_id),null);
console.log("PASS: all 139 registered classroom placements exactly match audited source relationships.");
// The runtime applies the core against its original JSON owner, then appends
// the bank's independent teaching additions. Ensure none are silently lost.
const bank=json("lessons/j277/donow-bank-20261020.json").lessons;
const supplementary=[];
for(const r of eligible){
 const id=r.lesson_id,owner=owners.get(id),extra=bank[id].teachingAdditions||[];
 const projected=applyCorePlacement(index,owner,registeredCorePlacement(registry,id));
 const runtime={...projected,c:[...projected.c,...extra]};
 assert.deepEqual(runtime.c,[...owner.c,...extra],id+" supplementary teaching parity");
 if(extra.length){
  supplementary.push(id);
  const changed={...index,new_learning:new Map(index.new_learning)};
  const rows=index.new_learning.get(id).map(x=>({...x}));
  rows[0].teaching_text="TEST ONLY: "+rows[0].teaching_text;
  changed.new_learning.set(id,rows);
  const updated=applyCorePlacement(changed,owner,registeredCorePlacement(registry,id));
  assert.deepEqual([...updated.c,...extra],[[owner.c[0][0],"TEST ONLY: "+owner.c[0][1]],...owner.c.slice(1),...extra],id+" one core mutation retains supplementary teaching");
 }
}
assert.deepEqual(supplementary.sort(),["026","029","034","048","052","053","054","070","071"]);
console.log("PASS: all 139 core selections retain independent bank teaching additions; nine affected lessons individually mutation-tested.");
