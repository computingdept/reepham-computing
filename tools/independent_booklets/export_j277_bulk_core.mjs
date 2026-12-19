/* Review-only source projection for the existing Gold Print renderer.
 * Same stable core register and selector as classroom delivery. */
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {indexCoreTables,coreFields,registeredCorePlacement,applyCorePlacement} from "../../data/database/central-j277-bulk-core.mjs";
import {resolveCurriculumSources,curriculumFields} from "../../data/database/shared-curriculum-read-model.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const json=p=>JSON.parse(read(p)),hash=s=>createHash("sha256").update(s).digest("hex");
const registerPath="data/database/j277-core-preview-register.json",registry=json(registerPath);
const sources=Object.fromEntries(Object.keys(curriculumFields).map(n=>[n,read("data/database/"+n+".csv")]));
const index=indexCoreTables(sources),records=[];
let generatedLearn=0;
for(const id of Object.keys(registry.placements)){
 const placement=registeredCorePlacement(registry,id),ownerPath="lessons/j277/autumn2-"+id+".json",owner=json(ownerPath)[id];
 const selected=applyCorePlacement(index,owner,placement);
 assert.deepEqual(selected,owner);
 const core={objectives:selected.o,new_learning:selected.c,vocabulary:selected.v};
 if(Number(id)>=31){
  const learn=resolveCurriculumSources(sources,id,"J277");
  assert.deepEqual([learn.objectives,learn.concepts,learn.vocab],[selected.o,selected.c,selected.v],id+" Learn selection differs");
  generatedLearn++;
 }
 records.push({id,core,placement,ownerPath,ownerHash:hash(read(ownerPath)),printStatus:Number(id)<21?"earlier_renderer_pending":"review_only"});
}
assert.equal(records.length,139);assert.equal(generatedLearn,126);
mkdirSync("build/j277-core-print-source",{recursive:true});
writeFileSync("build/j277-core-print-source/register.json",JSON.stringify({status:"review_only",sourceHashes:{[registerPath]:hash(read(registerPath)),...Object.fromEntries(Object.keys(coreFields).map(n=>["data/database/"+n+".csv",hash(sources[n])]))},records},null,2)+"\n");
console.log("CORE_SOURCE_SUMMARY "+JSON.stringify({classroom:records.length,generatedLearn,printEligible:records.filter(r=>r.printStatus==="review_only").length}));
