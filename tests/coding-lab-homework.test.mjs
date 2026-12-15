import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {test} from "node:test";
import {loadCodingLab} from "../data/database/coding_lab/loader.mjs";
const root=new URL("../data/database/coding_lab/",import.meta.url);
const read=async p=>JSON.parse(await readFile(new URL(p,root),"utf8"));
test("homework source references resolve and preserve original sequence",async()=>{
 const db=await loadCodingLab(read),booklets=await read("homework/booklets.json"),a=await read("homework/assignments.json");
 assert.equal(booklets.length,2);assert.equal(a.length,48);assert.equal(new Set(a.map(r=>r.id)).size,48);
 for(const b of booklets){
  const rows=a.filter(r=>r.booklet_id===b.id);assert.equal(rows.length,24);
  rows.forEach((r,i)=>{
   assert.equal(r.week,Math.floor(i/4)+1);assert.equal(r.position,i%4+1);
   assert.equal(r.source_design_page,3+2*i);assert.equal(r.source_code_test_page,4+2*i);
   assert.ok(db.challenges.has(r.challenge_id));assert.equal(db.implementations.get(r.implementation_id).challenge_id,r.challenge_id);
  });
 }
 assert.equal(a.filter(r=>r.design_mode==="complete_flowchart").length,7);
 assert.equal(a.filter(r=>r.flowchart_toolkit).length,14);
});
