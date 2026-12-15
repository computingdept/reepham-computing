import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,readFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {generate} from "../tools/coding_homework/generate.mjs";
test("two 52-page drafts with 24 correctly facing pairs",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"coding-homework-"));
 try{const report=await generate(dir);assert.equal(report.length,2);
 for(const b of report){assert.equal(b.pages,52);assert.equal(b.assignments.length,24);const html=await readFile(join(dir,b.file),"utf8");
 assert.equal((html.match(/<section class="page"/g)||[]).length,52);
 assert.equal((html.match(/<svg class="flow"/g)||[]).length,b.year===10?7:0);
 for(const [i,a] of b.assignments.entries()){assert.equal(a.design,4+2*i);assert.equal(a.code,a.design+1);assert.ok(html.includes('data-kind="design" data-page="'+a.design+'" data-assignment="'+a.assignment+'"'));assert.ok(html.includes('data-kind="code" data-page="'+a.code+'" data-assignment="'+a.assignment+'"'));}
 assert.match(html,/TEACHER REVIEW DRAFT/);
 if(b.year===10){
  const cases=[["w1-t2","119"],["w1-t2","120"],["w1-t3","0, 0, 0, 0, 0"],["w2-t2","4"],["w2-t2","5"],["w2-t3","0, 0, 0, 0"]];
  for(const [suffix,input] of cases){
   const assignment=b.assignments.find(a=>a.assignment.endsWith(suffix));
   const page=html.split('data-kind="code" data-page="'+assignment.code+'" data-assignment="'+assignment.assignment+'"')[1].split("</section>")[0];
   assert.ok(page.includes("<td>"+input+"</td><td>Boundary</td>"),"Reviewed classification "+suffix+" "+input);
   if(suffix==="w2-t3")assert.ok(!page.includes("<td>0, 0, 0, 0</td><td>Not applicable</td>"));
  }
 }
 }}finally{await rm(dir,{recursive:true,force:true});}
});
