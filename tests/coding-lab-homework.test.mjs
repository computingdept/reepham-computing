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

test("all seven original completion graphs resolve and match model code",async()=>{
 const db=await loadCodingLab(read),a=await read("homework/assignments.json"),f=await read("homework/flowcharts.json");
 assert.equal(f.exercises.length,7);
 assert.equal(f.exercises.reduce((n,e)=>n+e.blanks.length,0),11);
 for(const e of f.exercises){
  const assignment=a.find(r=>r.id===e.assignment_id);
  assert.equal(assignment.flowchart_id,e.id);assert.equal(assignment.source_design_page,e.source_page);
  assert.equal(assignment.implementation_id,e.implementation_id);
  const graph=f.templates[e.template_id],ids=new Set(graph.nodes.map(n=>n[0]));
  assert.equal(ids.size,graph.nodes.length);
  for(const edge of graph.edges){assert.ok(ids.has(edge[0])&&ids.has(edge[1]));}
  const keys=new Set(graph.nodes.flatMap(n=>[...n[2].matchAll(/\{\{(\w+)\}\}/g)].map(m=>m[1])));
  assert.deepEqual(keys,new Set([...Object.keys(e.fixed),...e.blanks.map(b=>b.key)]));
  const ans=Object.fromEntries(e.blanks.map(b=>[b.key,b.answer]));
  const code=db.implementations.get(e.implementation_id).source_fields.code;
  if(e.template_id==="sequence")assert.ok(code.includes("total = quantity * "+ans.price));
  if(e.template_id==="selection"){assert.ok(code.includes("if value >= "+ans.threshold+" then"));assert.ok(code.includes('print("'+ans.negative+'")'));assert.ok(code.includes('print("'+e.fixed.positive+'")'));}
  if(e.template_id==="iteration"){assert.ok(code.includes("for i = 1 to "+ans.limit));assert.ok(code.includes("total = total + "+ans.addend));assert.ok(graph.edges.some(edge=>edge[0]==="increment"&&edge[1]==="decision"));}
 }
});

test("code and test scaffold coverage and references",async()=>{
 const a=await read("homework/assignments.json"),s=await read("homework/code_test_scaffolds.json");
 assert.equal(s.length,48);assert.equal(new Set(s.map(r=>r.id)).size,48);
 for(const row of s){
  const assignment=a.find(r=>r.id===row.assignment_id);
  assert.equal(assignment.code_test_id,row.id);assert.equal(assignment.implementation_id,row.implementation_id);assert.equal(assignment.source_code_test_page,row.source_page);
  assert.equal(row.test_rows.length,3);
  assert.ok([8,9,10,16,24,32].includes(row.writing_lines));
  assert.ok(row.printed_code.every(r=>r.line>=1&&r.line<=row.writing_lines));
  if(row.code_mode==="complete_code")assert.ok(row.printed_code.some(r=>r.text.includes("............")));
  else assert.equal(row.printed_code.length,0);
 }
});

test("homework model references, printed code masks and prefilled outputs remain valid",async()=>{
 const db=await loadCodingLab(read),sc=await read("homework/code_test_scaffolds.json"),audit=await read("homework/reconciliation.json");
 const normalPrompt=s=>s.replace(/input\("[^"]*"\)/gi,'input("<prompt>")');
 const escapeRE=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
 assert.equal(audit.records.length,48);
 for(const a of audit.records){
  const s=sc.find(r=>r.id===a.scaffold_id),model=db.implementations.get(a.implementation_id).source_fields;
  assert.equal(a.assignment_id,s.assignment_id);assert.equal(a.implementation_id,s.implementation_id);
  assert.equal(a.code_lines.length,s.printed_code.length);
  for(const p of s.printed_code){
   const pattern="^"+normalPrompt(p.text).split("............").map(escapeRE).join(".*?")+"$";
   assert.match(normalPrompt(model.code.split("\n")[p.line-1]),new RegExp(pattern));
  }
  assert.equal(a.tests.length,3);
  for(const t of a.tests){
   const row=s.test_rows[t.slot-1];
   if(t.kind==="student_defined"){assert.equal(row.input,null);continue;}
   for(const ref of t.model_test_refs)assert.equal(model.tests[ref.index][0],ref.input);
   if(t.kind==="exact")assert.equal(row.input,t.model_test_refs[0].input);
   if(row.shown_expected!==null){const expected=model.tests[t.model_test_refs[0].index][1];assert.ok(row.shown_expected===expected||row.shown_expected===expected.replace(/\n/g,"/"));}
  }
 }
});
