/* node data/database/verify-central-catchup-preview.mjs
 * Tests source selection and complete configurations. Browser module loading is a separate gate.
 */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import * as central from "./shared-curriculum-read-model.mjs";
const read=path=>readFileSync(new URL("../../"+path,import.meta.url),"utf8");
const sources=Object.fromEntries(Object.keys(central.curriculumFields).map(name=>[name,read("data/database/"+name+".csv")]));
const builderPath="assets/j277-catchup-builder.js";
const raw=read(builderPath);
const importExpression='await import("/data/database/shared-curriculum-read-model.mjs")';
assert.ok(raw.includes(importExpression));
const script=raw.replace(importExpression,"await centralModule()");
const window={},location={search:""},moduleLoads=[];
const fetch=async url=>{
 const p=new URL(url,"http://localhost/lessons/j277/lesson-155/learn.html").pathname.slice(1);
 const content=p.startsWith("data/database/")?sources[p.split("/").pop().replace(/\.csv$/,"")]:read(p);
 return {ok:typeof content==="string",text:async()=>content,json:async()=>JSON.parse(content)};
};
new Function("window","fetch","location","URLSearchParams","centralModule",script)(window,fetch,location,URLSearchParams,async()=>{moduleLoads.push(location.search);return central;});
const builder=window.J277CatchupBuilder;
const clone=v=>JSON.parse(JSON.stringify(v));
const cases=[["H446","053"],["H446","070"],["J277","155"]];
const report=[];
for(const [course,id] of cases){
 const authored=course==="H446"?JSON.parse(read("data/catchup/h446-"+id+".json")):null;
 const build=()=>authored?builder.previewAuthored(clone(authored)):builder.buildCurriculumPreview(id);
 location.search="?curriculum=1";
 const legacy=await build(),before=moduleLoads.length;
 location.search="?curriculum=1&central-question=1";
 const current=await build();
 assert.equal(moduleLoads.length,before+1,"Shared module not called");
 assert.deepEqual(current,legacy,"Central selection changes existing preview");
 assert.equal(current.pass_percent,80);
 assert.equal(current.stages.length,5);
 assert.equal(current.stages[0].questions.length,4);
 assert.deepEqual(current.stages[3].writing,legacy.stages[3].writing);
 if(authored){
  assert.deepEqual(current.stages.slice(1).map(s=>s.questions),authored.stages.slice(1).map(s=>s.questions));
  assert.deepEqual(current.stages.map(s=>s.blocks.length),authored.stages.map(s=>s.blocks.length));
 }
 const ref=central.sharedCurriculumReferences(sources,id,course).references;
 assert.ok(ref.retrieval.question_ids.length>=2);
 assert.ok(ref.objectives.orders.length);
 report.push({course,id,parity:true,mastery:current.stages.slice(1).flatMap(s=>s.questions).length,retrieval:ref.retrieval.question_ids.length,objectives:ref.objectives.orders.length,knowledge:ref.knowledge.orders.length+ref.knowledge.authored.length,vocabulary:ref.vocabulary.orders.length+ref.vocabulary.authored.length});
}
location.search="?curriculum=1&central-question=1";
const protectedConfig=JSON.parse(read("data/catchup/h446-036.json"));
const before=moduleLoads.length;
assert.deepEqual(await builder.previewAuthored(clone(protectedConfig)),protectedConfig);
assert.equal(moduleLoads.length,before);
assert.throws(()=>central.resolveCurriculumSources(sources,"036","H446"),/register|standard curriculum/);
assert.throws(()=>central.resolveCurriculumSources({...sources,do_now:""},"053","H446"),/CSV/);
assert.throws(()=>central.resolveCurriculumSources(sources,"999","H446"),/standard curriculum/);
console.log(JSON.stringify({report,protectedRoutePreserved:true,negativeChecks:3},null,2));
