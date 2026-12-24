import {readFile} from "node:fs/promises";
import {spawnSync} from "node:child_process";
import assert from "node:assert/strict";
import {test} from "node:test";
import {getSupplementaryPractice,practiceEvidenceText} from "../exercise/coding-lab/supplementary-practice.mjs";
import {loadCodingLab,toJ277LegacyBank} from "../data/database/coding_lab/loader.mjs";
const root=new URL("../data/database/coding_lab/",import.meta.url);
const readJSON=async path=>JSON.parse(await readFile(new URL(path,root),"utf8"));
const data=await readJSON("lesson-objective-links-pilot.json");
const db=await loadCodingLab(readJSON),bank=toJ277LegacyBank(db);
test("each supplementary exercise is reachable only through its registered base challenge",()=>{
 assert.equal(bank.length,515);
 assert.equal(data.rows.length,15);
 assert.equal(data.supplementary_practice.length,4);
 for(const p of data.supplementary_practice){
  const id=p.base_challenge_id.slice(5);
  assert.ok(bank.some(c=>c.id===id));
  assert.deepEqual(getSupplementaryPractice(data,id).map(p=>p.id),[p.id]);
  const u=new URL(p.workspace_url,"https://example.invalid");
  assert.equal(u.searchParams.get("id"),id);
  assert.equal(u.searchParams.get("practice"),p.id);
 }
 assert.deepEqual(getSupplementaryPractice(data,"30"),[]);
 const bad=structuredClone(data);bad.rows=bad.rows.filter(r=>!(r.lesson_id==="071"&&r.objective_order===3));
 assert.throws(()=>getSupplementaryPractice(bad,"348"),/objective link/);
});
test("objective identities are present in the lesson database",async()=>{
 const source=await readFile(new URL("../data/database/objectives.csv",import.meta.url),"utf8");
 for(const r of data.rows)assert.ok(source.split("\n").some(l=>l.startsWith('"J277","'+r.lesson_id+'","'+r.objective_order+'",')));
});
test("practice evidence excludes answers and remains separate from original challenge",()=>{
 for(const p of data.supplementary_practice){
  const text=practiceEvidenceText(p,"python");
  assert.ok(text.includes(p.id));
  assert.ok(text.includes("Python"));
  assert.ok(!p.model_python||!text.includes(p.model_python));
  assert.ok(!p.model_explanation||!text.includes(p.model_explanation));
 }
});
test("all nine supplementary Python test cases execute",()=>{
 let count=0;
 for(const p of data.supplementary_practice.filter(p=>p.model_python)){
  for(const t of p.tests){
   const script="import sys, builtins\ninputs=iter(sys.argv[1:])\nbuiltins.input=lambda prompt='':next(inputs)\n"+p.model_python;
   const result=spawnSync("python3",["-c",script,...t.input.map(String)],{encoding:"utf8",timeout:5000});
   assert.equal(result.status,0,p.id+" "+result.stderr);
   assert.deepEqual(result.stdout.trimEnd().split("\n"),t.output,p.id+" "+t.input.join(","));
   count++;
  }
 }
 assert.equal(count,9);
});
