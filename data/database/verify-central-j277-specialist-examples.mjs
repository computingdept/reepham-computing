import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {indexExampleTables,inspectExamplePlacements} from "./central-j277-bulk-examples.mjs";
import {applySpecialistExamples} from "./central-j277-specialist-examples.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8"),json=p=>JSON.parse(read(p));
const registry=json("data/database/j277-specialist-example-register.json");
const index=indexExampleTables(Object.fromEntries(["i_do","we_do"].map(n=>[n,read("data/database/"+n+".csv")])));
const inv=json("data/database/j277-rollout-classification-2026-12-19.json");
const line=read("lessons/j277/autumn2-rebuilt.js").split("\n").find(l=>l.includes("const weDoSkillPilots="));
const config=JSON.parse(line.slice(line.indexOf("=")+1,line.lastIndexOf(";")));
const actualCode={},actualSkills={};let mutations=0,skillMutations=0;
for(const lesson of inv.records){
 const id=lesson.lesson_id,path=lesson.authoring_paths[0];
 if(lesson.source_family!=="autumn2_lesson_json")continue;
 const owner=json(path)[id],record=inspectExamplePlacements(index,lesson,owner);
 const code=record.placements.filter(p=>p.status==="code_exact_review").map(p=>({table:p.table,example_order:p.example_order,stage_count:p.stage_orders.length}));
 if(code.length)actualCode[id]=code;
 const skillRows=(index.we_do.get(id)||[]).filter(r=>r.example_kind==="skills_builder");
 if(config[id]?.preserve&&skillRows.length===1&&skillRows[0].stage_text===config[id].answer)actualSkills[id]=skillRows[0].example_order;
 if(!Object.hasOwn(registry.code,id)&&!Object.hasOwn(registry.skills,id))continue;
 const result=applySpecialistExamples(index,registry,id,owner);
 assert.deepEqual(result.data,owner,id+" exact code model parity");
 assert.equal(result.skillAnswer,Object.hasOwn(registry.skills,id)?config[id].answer:null);
 for(const p of registry.code[id]||[]){
  const model=p.table==="i_do"?owner.codeModelling.ido:owner.codeModelling.wedo[Number(p.example_order)-1];
  for(let i=0;i<p.stage_count;i++){
   const altered={...index,[p.table]:new Map(index[p.table])};
   const rows=index[p.table].get(id).map(r=>r.example_order===p.example_order&&r.stage_order===String(i+1)?{...r,stage_text:r.stage_text.slice(0,-model.steps[i].explanation.length)+"TEST ONLY: "+model.steps[i].explanation}:r);
   altered[p.table].set(id,rows);
   const expected=structuredClone(owner),target=p.table==="i_do"?expected.codeModelling.ido:expected.codeModelling.wedo[Number(p.example_order)-1];
   target.steps[i].explanation="TEST ONLY: "+target.steps[i].explanation;
   assert.deepEqual(applySpecialistExamples(altered,registry,id,owner).data,expected,id+" code-preserving explanation mutation");
   mutations++;
  }
 }
 if(Object.hasOwn(registry.skills,id)){
  const altered={...index,we_do:new Map(index.we_do)};
  altered.we_do.set(id,index.we_do.get(id).map(r=>r.example_kind==="skills_builder"&&r.example_order===registry.skills[id]?{...r,stage_text:"TEST ONLY: "+r.stage_text}:r));
  const next=applySpecialistExamples(altered,registry,id,owner);
  assert.deepEqual(next.data,owner);
  assert.equal(next.skillAnswer,"TEST ONLY: "+config[id].answer);skillMutations++;
 }
}
assert.deepEqual(registry.code,actualCode);
assert.deepEqual(registry.skills,actualSkills);
assert.equal(mutations,217);assert.equal(skillMutations,86);
console.log("PASS: 217 code explanation and 86 skill answer mutations; unchanged executable code, scaffolds and other content.");
