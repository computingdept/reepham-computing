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
const script=raw.replace(importExpression,"await centralModule()").replace('await import("/data/database/central-h446-donow-connection.mjs")',"await donowModule()");
const window={},location={search:""},moduleLoads=[];
const fetch=async url=>{
 const p=new URL(url,"http://localhost/lessons/j277/lesson-155/learn.html").pathname.slice(1);
 const content=p.startsWith("data/database/")&&p.endsWith(".csv")?sources[p.split("/").pop().replace(/\.csv$/,"")]:read(p);
 return {ok:typeof content==="string",text:async()=>content,json:async()=>JSON.parse(content)};
};
const donow=await import("./central-h446-donow-connection.mjs");
new Function("window","fetch","location","URLSearchParams","centralModule","donowModule",script)(window,fetch,location,URLSearchParams,async()=>{moduleLoads.push(location.search);return central;},async()=>donow);
const builder=window.J277CatchupBuilder;
const clone=v=>JSON.parse(JSON.stringify(v));
const pad=n=>String(n).padStart(3,"0");
const cases=[
 ...Array.from({length:164},(_,i)=>["J277",pad(i+1)]),
 ...Array.from({length:160},(_,i)=>["H446",pad(i+1)]),
 ...Array.from({length:140},(_,i)=>["H446",pad(i+181)])
];
const protectedIds={J277:new Set(["018","035","050","094","113","120","143","156","157"]),H446:new Set(["036","037"])};
const j277MCQ=JSON.parse(read("data/catchup/j277-donow-mcq-20261030.json"));
const report=[];
for(const [course,id] of cases){
 const guarded=protectedIds[course].has(id);
 const authored=course==="H446"||Number(id)<=30?JSON.parse(read("data/catchup/"+course.toLowerCase()+"-"+id+".json")):null;
 if(authored&&course==="J277")authored.stages[0].questions=clone(j277MCQ.lessons[id]);
 const build=()=>authored?builder.previewAuthored(clone(authored)):builder.buildCurriculumPreview(id);
 location.search=course==="H446"?"?curriculum=1&central-question=0":"?curriculum=1";
 const legacy=await build(),before=moduleLoads.length;
 location.search=course==="H446"?"":"?curriculum=1&central-question=1";
 const current=await build();
 assert.equal(moduleLoads.length,before+(guarded?0:1),course+" "+id+" module eligibility changed");
 assert.deepEqual(current,legacy,course+" "+id+" central selection changes existing preview");
 if(guarded){
  assert.equal(Boolean(current.curriculum_preview),false);
  if(authored)assert.deepEqual(current,authored);
  report.push({course,id,protected:true,parity:true});
  continue;
 }
 assert.ok(current.curriculum_preview,course+" "+id+" missing provenance");
 assert.equal(current.pass_percent,80);
 assert.equal(current.stages.length,5);
 assert.equal(current.stages[0].questions.length,4);
 assert.deepEqual(current.stages[3].writing,legacy.stages[3].writing);
 if(course==="H446"){
  assert.deepEqual(current.stages.slice(1).map(s=>s.questions),authored.stages.slice(1).map(s=>s.questions));
  assert.deepEqual(current.stages.map(s=>s.blocks.length),authored.stages.map(s=>s.blocks.length));
 }
 assert.ok(current.stages[0].questions[0].source_question_id===course+"-L"+id+"-Q1");
 assert.ok(current.stages[0].questions[1].source_question_id===course+"-L"+id+"-Q2");
 assert.ok(current.curriculum_preview.objectives.length);
 report.push({course,id,parity:true,mastery:current.stages.slice(1).flatMap(s=>s.questions).length});
}
location.search="?curriculum=1&central-question=1";
const protectedConfig=JSON.parse(read("data/catchup/h446-036.json"));
const before=moduleLoads.length;
assert.deepEqual(await builder.previewAuthored(clone(protectedConfig)),protectedConfig);
assert.equal(moduleLoads.length,before);
assert.throws(()=>central.resolveCurriculumSources(sources,"036","H446"),/register|standard curriculum/);
assert.throws(()=>central.resolveCurriculumSources({...sources,do_now:""},"053","H446"),/CSV/);
assert.throws(()=>central.resolveCurriculumSources(sources,"999","H446"),/standard curriculum/);
assert.equal(report.length,464);
assert.equal(report.filter(r=>r.protected).length,11);
assert.equal(report.filter(r=>!r.protected&&r.course==="J277").length,155);
assert.equal(report.filter(r=>!r.protected&&r.course==="H446").length,298);
console.log(JSON.stringify({routes:report.length,eligible:453,protected:11,allConfigurationParity:true,negativeChecks:3,report},null,2));
