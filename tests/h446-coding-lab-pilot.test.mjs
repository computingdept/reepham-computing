import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {validateCodingLab} from "../data/database/coding_lab/loader.mjs";
const root=new URL("../data/database/coding_lab/",import.meta.url);
const read=async name=>JSON.parse(await readFile(new URL(name,root),"utf8"));
test("isolated H446 bank uses existing registry and covers every level and paradigm",async()=>{
 const [bundle,languages,curricula,j277]=await Promise.all(["h446-pilot.json","languages.json","curricula.json","manifest.json"].map(read));
 const db=validateCodingLab(bundle.manifest,{challenges:bundle.challenges,implementations:bundle.implementations,languages,curricula});
 assert.equal(db.implementations.size,120);
 assert.equal(bundle.manifest.counts.tests,399);
 assert.equal(j277.counts.challenges,515);
 assert.equal(j277.counts.implementations,515);
 assert.ok(!j277.tables.implementations.some(p=>p.includes("h446-pilot")));
 for(const paradigm of ["procedural","oop"]){
  const rows=bundle.implementations.filter(v=>v.paradigm===paradigm);
  assert.equal(rows.length,60);
  assert.deepEqual([...new Set(rows.map(v=>v.source_fields.level))].sort(),[1,2,3,4]);
  for(const v of rows){
   const f=v.source_fields;
   assert.ok(v.id.startsWith("h446-pilot-"));
   assert.equal(v.language_id,"csharp");
   assert.deepEqual(v.curriculum_ids,["h446"]);
   for(const key of ["starter","code","reference"])assert.ok(typeof f[key]==="string"&&f[key].length>10,key);
   for(const key of ["req","tests","hints","topics"])assert.ok(f[key].length>0,key);
   assert.ok(f.tests.every(t=>t.type&&t.input&&t.expected));
   assert.ok(f.trace.rows.every(r=>r.length===f.trace.headers.length));
   assert.ok(paradigm==="oop"?f.classes.length:f.design.length);
  }
 }
});

test("each pilot requirement has guidance, each trace has a scenario, and each published test is executable",async()=>{
 const bundle=await read("h446-pilot.json");
 let count=0;
 for(const v of bundle.implementations){
  const f=v.source_fields;
  assert.deepEqual(f.scaffold.map(s=>s.requirement_index),f.req.map((_,i)=>i));
  assert.ok(f.scaffold.every(s=>typeof s.guidance==="string"&&s.guidance.trim()));
  assert.ok(f.trace.scenario.trim());
  assert.ok(["state","returns"].includes(f.trace.mode));
  assert.equal(f.trace.blank,"—");
  assert.ok(f.trace.rows.every(row=>row.every(cell=>typeof cell==="string")));
  for(const t of f.tests){
   assert.equal(typeof t.execution.stdin,"string");
   assert.ok(typeof t.execution.stdout==="string"&&t.execution.stdout.length);
   if(t.execution.main!==undefined)assert.ok(t.execution.main.trim());
   count++;
  }
 }
 assert.equal(count,bundle.manifest.counts.tests);
});

test("all H446 models and starter templates expose the public .NET Fiddle entry point",async()=>{
 const bundle=await read("h446-pilot.json");
 let checked=0;
 for(const v of bundle.implementations){
  for(const key of ["starter","code"]){
   const s=v.source_fields[key];
   assert.match(s,/\bpublic\s+class\s+Program\b/,v.id+" "+key+" public class");
   assert.match(s,/\bpublic\s+static\s+void\s+Main\s*\(\s*\)/,v.id+" "+key+" public Main");
   checked++;
  }
 }
 assert.equal(checked,240);
});
