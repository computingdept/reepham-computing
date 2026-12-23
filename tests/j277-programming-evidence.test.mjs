import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createJ277EvidenceReferences,createJ277ProgrammingEvidence} from "../data/database/coding_lab/j277-programming-evidence.mjs";
const read=async path=>JSON.parse(await readFile(new URL("../data/database/coding_lab/"+path,import.meta.url),"utf8"));
test("Every registered GCSE ERL and Python variant preserves student evidence without program marks",async()=>{
 const manifest=await read("manifest.json"),implementations=(await Promise.all(manifest.tables.implementations.map(read))).flat();
 const references=createJ277EvidenceReferences({manifest,tables:{implementations}});
 assert.equal(references.size,515);
 let count=0;
 for(const v of implementations.filter(v=>v.language_id==="ocr-erl"&&v.curriculum_ids.includes("j277"))){
  const row=references.get(v.legacy_id);
  for(const language_id of ["ocr-erl","python"]){
   const c={id:v.legacy_id,tests:v.source_fields.tests,language_id};
   const state={tests:c.tests.map(()=>({actual:"My result",result:"Review"})),own:{data:"",expected:"",actual:"",result:""},trace:[["","7"]],journey:{checked:true}};
   const result=createJ277ProgrammingEvidence(c,row,state,{correct:1,maximum:2},{captured:true});
   assert.deepEqual(result.verified,state);
   assert.equal(result.record.reference.challenge_id,v.challenge_id);
   assert.equal(result.record.reference.language_id,language_id);
   assert.equal(result.record.reference.implementation_id,language_id==="ocr-erl"?v.id:undefined);
   assert.equal(result.record.assessments.find(a=>a.scope==="trace").earned,1);
   assert.ok(result.record.assessments.filter(a=>a.method==="student-reported").every(a=>a.earned===undefined));
   assert.ok(result.record.artifacts.some(a=>a.kind==="editor-capture"&&a.text===undefined));
   assert.throws(()=>createJ277ProgrammingEvidence(c,row,state,{correct:3,maximum:2}),/invalid native trace score/);
   assert.equal(createJ277ProgrammingEvidence(c,row,state,null).record.assessments.find(a=>a.scope==="trace").status,"not-checked");
   count++;
  }
 }
 assert.equal(count,1030);
});
