/* Actual existing exercise module ownership; no browser content rewrite. */
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
import {describeSkill,projectSkill} from "./central-j277-skill-projection.mjs";
import {skillRuntimeRegister,projectRegisteredSkill} from "./central-j277-skill-runtime.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const json=p=>JSON.parse(read(p));
const context=vm.createContext({});
for(const path of ["assets/j277-paper1-guided-demo.js","assets/j277-skills-guided-examples.js","exercise/paper2/thinking.js","exercise/paper2/algorithm-repair.js","exercise/paper2/validation-auth.js","exercise/paper2/sql.js","exercise/paper2/maintain.js","exercise/paper2/test-data.js","exercise/paper2/ides.js","assets/j277/we-do-skills.js"])vm.runInContext(read(path),context,{filename:path});
const config=(path,name)=>{const line=read(path).split("\n").find(l=>l.includes("const "+name+"="));return JSON.parse(line.slice(line.indexOf("=")+1,line.lastIndexOf(";")));};
const early=config("lessons/j277/autumn1-rebuilt.js","weDoSkills"),late=config("lessons/j277/autumn2-rebuilt.js","weDoSkillPilots"),configs={...early,...late};
for(const id of ["001","002"]){
 const match=read("lessons/j277/lesson-"+id+"/index.html").match(/J277WeDoSkills\.install\((\{[^\n]*\})\);/);
 assert.ok(match);configs[id]=JSON.parse(match[1]);
}
const existing=json("data/database/j277-specialist-example-register.json").skills;
const fields=["course","lesson_id","example_kind","example_order","stage_order","prompt","stage_text","status","reference_code","stage_code","reference_visuals","stage_visuals"];
const rows=parseCurriculumCsv(read("data/database/we_do.csv"),fields).filter(r=>r.course==="J277"&&r.example_kind==="skills_builder");
const ids=[...new Set(rows.map(r=>r.lesson_id))].sort(),records=[],counts={connectedExisting:0,exactNew:0,review:0,mutations:0};
const plain=v=>JSON.parse(JSON.stringify(v));
for(const id of ids){
 const stages=rows.filter(r=>r.lesson_id===id),c=configs[id];
 assert.ok(c,id+" unresolved config owner");
 if(Object.hasOwn(existing,id)){counts.connectedExisting+=stages.length;continue;}
 const runtime=c.preserve?null:context.J277WeDoSkills.prepare(c,context.RHSCPaper1GuidedDemo,context.J277SkillsGuidedExamples,context.J277Paper2Thinking,{"algorithm-repair":context.J277AlgorithmRepair,"validation-auth":context.J277ValidationAuth,sql:context.J277Paper2SQL,maintain:context.J277Maintain,"test-data":context.J277TestData,ides:context.J277Ides});
 const model=plain(runtime);
 const options={collapseIndentation:skillRuntimeRegister[id]?.collapseIndentation===true};
 let placement,projected;
 try{
  placement=describeSkill(c,model,stages,options);
  projected=projectSkill(c,model,stages,placement,options);
  assert.deepEqual(projected,{config:c,model});
 }catch(e){
  counts.review+=stages.length;records.push({id,config:c,stages:stages.length,status:"review_required",reason:e.message.slice(0,400)});continue;
 }
 assert.deepEqual(projectRegisteredSkill(id,c,model,stages),projected,id+" registered runtime parity");
 counts.exactNew+=stages.length;
 for(const p of [...placement.steps,placement.answer]){
  const altered=stages.map(r=>r.example_order===p.example_order&&r.stage_order===p.stage_order?{...r,stage_text:(p.prefix||"")+"TEST ONLY: "+p.expected+(p.suffix||"")}:r);
  const expected=structuredClone(projected);
  if(p===placement.answer){if(c.preserve)expected.config.answer="TEST ONLY: "+c.answer;else expected.model.answer="TEST ONLY: "+model.answer;}
  else expected.model.steps[Number(p.stage_order)-1].explanation="TEST ONLY: "+p.expected;
  assert.deepEqual(projectSkill(c,model,altered,placement,options),expected,id+" isolated skill mutation");
  assert.deepEqual(projectRegisteredSkill(id,c,model,altered),expected,id+" registered runtime mutation");
  counts.mutations++;
 }
 records.push({id,config:c,stages:stages.length,status:"exact",placement});
}
assert.equal(ids.length,134);assert.equal(rows.length,309);assert.equal(counts.connectedExisting,86);
assert.equal(counts.exactNew+counts.review,223);assert.equal(counts.mutations,counts.exactNew);
assert.equal(counts.exactNew,223);assert.equal(counts.review,0);
assert.deepEqual(Object.keys(skillRuntimeRegister).sort(),records.filter(r=>r.status==="exact").map(r=>r.id).sort());
mkdirSync("qa-output/central-native",{recursive:true});
writeFileSync("qa-output/central-native/j277-skill-runtime-report.json",JSON.stringify({counts,records,activation:false},null,2)+"\n");
console.log("J277_SKILL_RUNTIME_SUMMARY "+JSON.stringify({counts,activation:false}));
