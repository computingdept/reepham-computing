import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {test} from "node:test";
import {loadCodingLab} from "../data/database/coding_lab/loader.mjs";
import {loadPythonPilotRecord} from "../data/database/coding_lab/python-loader.mjs";
import {loadVariant,pilotIds} from "../exercise/coding-lab/python-pilot-integration.mjs";
const root=new URL("../data/database/coding_lab/",import.meta.url);
const cache=new Map();
const read=async path=>{
 if(!cache.has(path))cache.set(path,JSON.parse(await readFile(new URL(path,root),"utf8")));
 return cache.get(path);
};
test("Python optional table has one variant per original challenge",async()=>{
 const db=await loadCodingLab(read),table=db.manifest.optional_implementations.python;
 assert.equal(db.implementations.size,515);
 assert.equal(db.manifest.counts.tests,2137);
 assert.equal(db.languages.get("python").name,"Python");
 assert.equal(table.count,515);
 assert.equal(Object.keys(table.by_challenge).length,515);
 const ids=new Set();
 for(const path of table.files){
   for(const v of await read(path)){
     assert.ok(db.challenges.has(v.challenge_id));
     assert.equal(v.language_id,"python");
     assert.ok(!ids.has(v.challenge_id));
     ids.add(v.challenge_id);
     assert.equal(table.by_challenge[v.challenge_id],path);
     assert.deepEqual(await loadPythonPilotRecord(v.challenge_id,read),v);
   }
 }
 assert.equal(ids.size,515);
 assert.deepEqual(new Set(pilotIds.map(id=>"j277-"+id)),ids);
 await assert.rejects(loadPythonPilotRecord("missing",read),/unknown implementation/);
});
test("all 515 Python variants resolve through existing preview adapter",async()=>{
 const db=await loadCodingLab(read);
 const saved=globalThis.fetch;
 globalThis.fetch=async url=>({ok:true,json:async()=>read(new URL(url).pathname.split("/coding_lab/")[1])});
 try{
   for(const record of db.tables.implementations){
     const c={...record.source_fields,id:record.legacy_id};
     const v=await loadVariant(c);
     assert.equal(v.language_id,"python");
     assert.ok(v.pythonTraceAnswer.length>0,record.legacy_id);
   }
 }finally{globalThis.fetch=saved;}
});
