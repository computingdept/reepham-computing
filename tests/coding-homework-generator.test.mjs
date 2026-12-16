import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,readFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {generate} from "../tools/coding_homework/generate.mjs";
import {qrMatrix,qrSVG} from "../tools/coding_homework/qr.mjs";
import {createHash} from "node:crypto";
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

test("printed code has at most 14 full-width handwriting rows and seven model-linked partial solutions",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"coding-homework-writing-"));
 try{
  const policy=JSON.parse(await readFile(new URL("../data/database/coding_lab/homework/print_code_policy.json",import.meta.url),"utf8"));
  const assignments=JSON.parse(await readFile(new URL("../data/database/coding_lab/homework/assignments.json",import.meta.url),"utf8"));
  const manifest=JSON.parse(await readFile(new URL("../data/database/coding_lab/manifest.json",import.meta.url),"utf8"));
  const implementations=(await Promise.all(manifest.tables.implementations.map(p=>readFile(new URL("../data/database/coding_lab/"+p,import.meta.url),"utf8").then(JSON.parse)))).flat();
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let scaffolded=0,checked=0;
  for(const b of await generate(dir)){
   const html=await readFile(join(dir,b.file),"utf8");
   for(const a of b.assignments){
    const section=html.split('data-kind="code" data-page="'+a.code+'" data-assignment="'+a.assignment+'"')[1].split("</section>")[0];
    const rows=[...section.matchAll(/<tr class="(handwrite|provided)"><td>(\d+)<\/td><td>(.*?)<\/td><\/tr>/g)];
    const count=rows.filter(r=>r[1]==="handwrite").length;
    assert.ok(count>0&&count<=14,a.assignment);
    assert.ok(section.includes('data-handwritten-lines="'+count+'"'));
    assert.match(section,/class="code-page(?: code-long)?"/);
    const ref=assignments.find(x=>x.id===a.assignment);
    const plan=policy.scaffolds.find(x=>x.implementation_id===ref.implementation_id);
    if(plan){
     scaffolded++;
     const lines=implementations.find(x=>x.id===ref.implementation_id).source_fields.code.split("\n");
     assert.equal(rows.length,lines.length);
     for(const [i,r] of rows.entries()){
      const missing=plan.handwritten_lines.includes(i+1);
      assert.equal(r[1],missing?"handwrite":"provided");
      assert.equal(r[3],missing?"":esc(lines[i]));
     }
    }
    checked++;
   }
  }
  assert.equal(scaffolded,7);assert.equal(checked,48);
 }finally{await rm(dir,{recursive:true,force:true});}
});


test("all 48 homework trace decisions are explicit; full and prefix traces use only model scaffolding",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"coding-homework-trace-"));
 try{
  const root=new URL("../data/database/coding_lab/",import.meta.url);
  const read=async p=>JSON.parse(await readFile(new URL(p,root),"utf8"));
  const policy=await read("homework/print_trace_policy.json"),assignments=await read("homework/assignments.json"),manifest=await read("manifest.json");
  const implementations=(await Promise.all(manifest.tables.implementations.map(read))).flat();
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  assert.equal(policy.decisions.length,48);
  assert.equal(new Set(policy.decisions.map(x=>x.assignment_id)).size,48);
  let checked=0,shown=0;
  for(const b of await generate(dir)){
   const html=await readFile(join(dir,b.file),"utf8");
   for(const a of b.assignments){
    const page=html.split('data-kind="code" data-page="'+a.code+'" data-assignment="'+a.assignment+'"')[1].split("</section>")[0];
    const decision=policy.decisions.find(x=>x.assignment_id===a.assignment);
    assert.ok(decision);checked++;
    if(decision.mode==="omit"){assert.ok(decision.reason);assert.ok(!page.includes('class="trace-task"'));continue;}
    const impl=implementations.find(v=>v.id===assignments.find(x=>x.id===a.assignment).implementation_id);
    const t=impl.source_fields.trace;
    const block=page.split('class="trace-task"')[1].split("</div>")[0];
    assert.ok(block.includes(esc(t.input)+"."));
    const execution=decision.mode==="prefix"?t.execution.slice(0,decision.row_count):t.execution;
    if(decision.mode==="prefix"){assert.ok(block.includes("Trace part of your code"));assert.ok(block.includes(esc(decision.instruction)));}
    const expected='<table class="trace-table"><thead><tr>'+t.headers.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+execution.map(n=>'<tr><td>'+String(n).padStart(2,"0")+'</td>'+t.headers.slice(1).map(()=>'<td></td>').join("")+'</tr>').join("")+'</tbody></table>';
    assert.ok(block.includes(expected),a.assignment);shown++;
   }
  }
  assert.equal(checked,48);assert.equal(shown,policy.decisions.filter(x=>x.mode!=="omit").length);
 }finally{await rm(dir,{recursive:true,force:true});}
});


test("all design pages have separate dotted input, process and output response lines",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"coding-homework-ipo-"));
 try{for(const b of await generate(dir)){
  const html=await readFile(join(dir,b.file),"utf8");
  for(const a of b.assignments){
   const page=html.split('data-kind="design" data-page="'+a.design+'" data-assignment="'+a.assignment+'"')[1].split("</section>")[0];
   for(const [label,n] of [["Inputs",2],["Processes / checks",3],["Outputs",2]]){
    const expected='<div class="ipo-group"><p><strong>'+label+'</strong></p>'+'<div class="ipo-line"></div>'.repeat(n)+'</div>';
    assert.ok(page.includes(expected),a.assignment+" "+label);
   }
   assert.ok(!page.includes('class="lines"'));
  }
  assert.ok(html.includes(".ipo-line{height:7.5mm;border-bottom:1px dotted #222;background:none}"));
 }}finally{await rm(dir,{recursive:true,force:true});}
});


test("combined front cover includes all 24 completion boxes, six due dates and six weekly score scales",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"coding-homework-cover-"));
 try{for(const b of await generate(dir)){
  const html=await readFile(join(dir,b.file),"utf8");
  const cover=html.split('data-kind="cover" data-page="1"')[1].split("</section>")[0];
  assert.equal((cover.match(/class="front-week"/g)||[]).length,6);
  assert.equal((cover.match(/class="challenge-check"/g)||[]).length,24);
  assert.equal((cover.match(/class="week-due"/g)||[]).length,6);
  assert.equal((cover.match(/class="week-score"/g)||[]).length,6);
  assert.equal((cover.match(/class="score-option"/g)||[]).length,30);
  for(const label of ["Outstanding","Good","Satisfactory","Needs to Improve","Cause for Concern"])assert.ok(cover.includes(label));
  assert.ok(cover.includes("Weekly routine:"));
  assert.ok(html.includes('data-kind="syntax" data-page="2"'));
  assert.ok(html.includes('data-kind="testing-reference" data-page="3"'));
  assert.equal(b.assignments[0].design,4);assert.equal(b.assignments.at(-1).code,51);assert.equal(b.pages,52);
 }}finally{await rm(dir,{recursive:true,force:true});}
});


test("QR matrix matches an independently generated version 4-L reference",()=>{
 const url="https://rhsccs.org/exercise/coding-lab/?workspace=1&id=32";
 const matrix=qrMatrix(url);
 assert.equal(matrix.length,33);assert.ok(matrix.every(row=>row.length===33));
 const digest=createHash("sha256").update(matrix.flat().map(v=>v?"1":"0").join("")).digest("hex");
 assert.equal(digest,"71f99268cc55feda891403f48069a9d6f885b426bafcf96cbee1703b903575b9");
 assert.throws(()=>qrMatrix("a".repeat(79)));
});

test("every design page links to the exact legacy Coding Lab workspace",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"coding-homework-qr-"));
 try{
  const root=new URL("../data/database/coding_lab/",import.meta.url);
  const read=async p=>JSON.parse(await readFile(new URL(p,root),"utf8"));
  const manifest=await read("manifest.json"),assignments=await read("homework/assignments.json");
  const implementations=(await Promise.all(manifest.tables.implementations.map(read))).flat();
  let checked=0;
  for(const b of await generate(dir)){
   const html=await readFile(join(dir,b.file),"utf8");
   for(const a of b.assignments){
    const page=html.split('data-kind="design" data-page="'+a.design+'" data-assignment="'+a.assignment+'"')[1].split("</section>")[0];
    const assignment=assignments.find(x=>x.id===a.assignment);
    const v=implementations.find(x=>x.id===assignment.implementation_id);
    const url="https://rhsccs.org/exercise/coding-lab/?"+new URLSearchParams({workspace:"1",id:v.legacy_id}).toString();
    assert.ok(page.includes('href="'+url.replace(/&/g,"&amp;")+'"'),a.assignment);
    assert.ok(page.includes(qrSVG(url)),a.assignment);
    assert.ok(page.includes("Paper first. Code second."));
    assert.ok(!page.includes("structured algorithm steps"));
    assert.match(page,/Complete your flowchart|Draw your flowchart/);
    checked++;
   }
  }
  assert.equal(checked,48);
 }finally{await rm(dir,{recursive:true,force:true});}
});


test("page 52 contains the full ERL reference categories and SQL without changing pagination",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"coding-homework-cheat-"));
 try{for(const b of await generate(dir)){
  const html=await readFile(join(dir,b.file),"utf8");
  const page=html.split('data-kind="back" data-page="52"')[1].split("</section>")[0];
  for(const term of ["OCR J277","const limit","global total","input(","print(","str(","int(","float(","real(","bool(","MOD","DIV","elseif","endif","switch","endswitch","step -2","endwhile","until","substring(",".length",".left(",".right(",".upper",".lower","ASC(","CHR(","array scores","array grid[2,3]","endprocedure","endfunction","newFile(",".readLine(",".writeLine(",".endOfFile(",".close(","random(","SELECT Name, Score","FROM Players","WHERE Score","sections 2.2 and 3c"])assert.ok(page.includes(term),term);
  assert.equal(b.pages,52);assert.equal(b.assignments.at(-1).code,51);
 }}finally{await rm(dir,{recursive:true,force:true});}
});


test("back-cover flowchart symbols and complete selection and iteration diagrams use approved three-column layout",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"coding-homework-design-reference-"));
 try{for(const b of await generate(dir)){
  const html=await readFile(join(dir,b.file),"utf8");
  const page=html.split('data-kind="back" data-page="52"')[1].split("</section>")[0];
  assert.ok(html.includes("grid-template-columns:minmax(0,30fr) minmax(0,35fr) minmax(0,35fr)"));
  assert.ok(page.includes('class="flow-reference"'));
  assert.equal((page.match(/class="cheat-column"/g)||[]).length,2);
  for(const label of ["Flowchart symbols","Selection flowchart","Count-controlled iteration flowchart","Terminator","Input / Output","Process","Decision","Flow line","Yes","No","M35 190H7V101H22"])assert.ok(page.includes(label),label);
  assert.equal((page.match(/<svg /g)||[]).length,3);
 }}finally{await rm(dir,{recursive:true,force:true});}
});


test("explicit release edition removes only review markings and retains student content",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"coding-homework-release-"));
 try{
  const reviewDir=join(dir,"review"),releaseDir=join(dir,"release");
  const review=await generate(reviewDir),release=await generate(releaseDir,{release:true});
  for(const b of release){
   assert.equal(b.review_only,false);assert.equal(b.pages,52);
   assert.equal(b.file,"year-"+b.year+"-coding-homework.html");
   const previous=review.find(x=>x.year===b.year);
   assert.deepEqual(b.assignments,previous.assignments);
   const html=await readFile(join(releaseDir,b.file),"utf8");
   const draft=await readFile(join(reviewDir,previous.file),"utf8");
   assert.ok(!/REVIEW DRAFT|NOT FOR DISTRIBUTION/.test(html));
   assert.equal(html,draft.replace(/ · REVIEW DRAFT/g,"").replace('<p class="small"><strong>TEACHER REVIEW DRAFT — NOT FOR DISTRIBUTION</strong></p>',"").replace("Coding Lab review</title>","Coding Lab homework</title>"));
  }
 }finally{await rm(dir,{recursive:true,force:true});}
});
