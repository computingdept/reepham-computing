import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadSpecialistCodingLab} from "../data/database/coding_lab/loader.mjs";
const root=new URL("../data/database/coding_lab/",import.meta.url);
const read=async path=>JSON.parse(await readFile(new URL(path,root),"utf8"));
const manifest=await read("manifest.json");
for(const [id,path,count] of [
 ["h446-sql","sql/h446-sql-pilot.json",40],
 ["h446-lmc","lmc/h446-lmc-pilot.json",40],
 ["h446-web","web/h446-web-pilot.json",16]
]){
 test(id+" loads the exact signed-off native payload",async()=>{
  const loaded=await loadSpecialistCodingLab(id,read);
  assert.deepEqual(loaded,await read(path));assert.equal(loaded.tasks.length,count);
 });
}
test("legacy baseline totals remain separate",()=>assert.deepEqual(manifest.counts,{challenges:515,implementations:515,tests:2137}));
test("unknown bank, traversal and bad curriculum are rejected",async()=>{
 await assert.rejects(loadSpecialistCodingLab("missing",read),/unknown bank/);
 for(const [key,value,pattern] of [["path","../private.json",/invalid bank path/],["curriculum_id","missing",/unknown curriculum/]]){
  await assert.rejects(loadSpecialistCodingLab("h446-web",async p=>{const v=await read(p);if(p==="manifest.json")v.specialist_banks["h446-web"][key]=value;return v}),pattern);
 }
});
test("broken native relationships and counts fail closed",async()=>{
 for(const [id,path,mutate,pattern] of [
  ["h446-sql","sql/h446-sql-pilot.json",v=>v.tasks[0].dataset="missing",/unknown dataset/],
  ["h446-lmc","lmc/h446-lmc-pilot.json",v=>v.tasks[0].workedExampleId="missing",/unknown worked example/],
  ["h446-web","web/h446-web-pilot.json",v=>v.tasks[0].parts[0].checks.pop(),/count mismatch/],
  ["h446-web","web/h446-web-pilot.json",v=>v.tasks[0].parts[1].id=v.tasks[0].parts[0].id,/duplicate part ID/]
 ]){
  await assert.rejects(loadSpecialistCodingLab(id,async p=>{const v=await read(p);if(p===path)mutate(v);return v}),pattern);
 }
});
