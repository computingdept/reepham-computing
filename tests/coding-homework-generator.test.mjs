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

test("all seven rendered homework graphs preserve original blanks, symbols, labels and directed edges",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"coding-homework-flow-"));
 try{
  const flow=JSON.parse(await readFile(new URL("../data/database/coding_lab/homework/flowcharts.json",import.meta.url),"utf8"));
  const book=(await generate(dir)).find(b=>b.year===10);
  const html=await readFile(join(dir,book.file),"utf8");
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let blanks=0;
  for(const e of flow.exercises){
   const assignment=book.assignments.find(a=>a.assignment===e.assignment_id);
   assert.ok(assignment);
   const page=html.split('data-kind="design" data-page="'+assignment.design+'" data-assignment="'+assignment.assignment+'"')[1].split("</section>")[0];
   const svg=page.match(/<svg class="flow"[\s\S]*?<\/svg>/)?.[0];
   assert.ok(svg,e.id);
   const graph=flow.templates[e.template_id];
   const fields={...e.fixed,...Object.fromEntries(e.blanks.map(b=>[b.key,"............"]))};
   assert.equal((svg.match(/\.{12}/g)||[]).length,e.blanks.length,e.id+" masked blanks");
   blanks+=e.blanks.length;
   assert.equal((svg.match(/<polyline /g)||[]).length,graph.edges.length,e.id+" edges");
   assert.equal((svg.match(/marker-end=/g)||[]).length,graph.edges.length,e.id+" arrows");
   assert.equal((svg.match(/<rect /g)||[]).length,graph.nodes.filter(n=>["terminator","process"].includes(n[1])).length,e.id+" rectangular/terminator shapes");
   assert.equal((svg.match(/<polygon /g)||[]).length,graph.nodes.filter(n=>["decision","input/output"].includes(n[1])).length,e.id+" polygon shapes");
   for(const [id,type,label] of graph.nodes){
    const masked=label.replace(/\{\{(\w+)\}\}/g,(_,key)=>fields[key]);
    assert.ok(svg.includes(">"+esc(masked)+"</text>"),e.id+" "+id);
   }
   for(const [, ,label] of graph.edges)if(label)assert.ok(svg.includes(">"+esc(label)+"</text>"),e.id+" branch label");
  }
  assert.equal(blanks,11);
 }finally{await rm(dir,{recursive:true,force:true});}
});
