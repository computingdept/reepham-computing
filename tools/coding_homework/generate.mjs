import {readFile,mkdir,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {loadCodingLab} from "../../data/database/coding_lab/loader.mjs";
const root=new URL("../../data/database/coding_lab/",import.meta.url);
const read=async p=>JSON.parse(await readFile(new URL(p,root),"utf8"));
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const CSS="@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;background:#ddd;font:12pt/1.3 Arial,sans-serif;color:#111}h1,h2,h3,p{margin:0 0 2mm}h1{font-size:32pt}h2{font-size:19pt}h3{font-size:13pt}.page{width:210mm;height:297mm;padding:12mm 13mm 11mm;background:white;margin:6mm auto;display:flex;flex-direction:column;gap:3mm;break-after:page}.page:last-child{break-after:auto}.head,.foot{display:flex;justify-content:space-between;font-size:9pt}.foot{border-top:1px solid #999;padding-top:2mm;margin-top:auto}.body{flex:1;min-height:0;display:flex;flex-direction:column;gap:3mm}.title{border-bottom:1px solid;padding-bottom:2mm}.sub,.small{font-size:10pt}.cols{display:grid;grid-template-columns:52mm 1fr;gap:4mm;min-height:0}.design{flex:1;border-top:1px solid;padding-top:3mm}.side{border-right:1px solid #999;padding-right:3mm;font-size:10pt}.plan{display:flex;flex-direction:column;min-height:0}.space{flex:1;border:1px solid #aaa;min-height:80mm}.lines{height:12mm;background:repeating-linear-gradient(transparent 0 5mm,#aaa 5mm 5.2mm);margin-bottom:3mm}.flow{width:100%;max-height:155mm}.tool{white-space:pre-wrap;font-size:10pt}.no-tool{display:block}.req{margin:0;padding-left:5mm}.schedule{display:grid;grid-template-columns:1fr 1fr;gap:3mm}.week{border:1px solid #999;padding:3mm}.week ul{padding-left:5mm;margin:1mm 0}table{width:100%;border-collapse:collapse;table-layout:fixed}td,th{border:1px solid #aaa;vertical-align:top;padding:1mm;overflow-wrap:anywhere}.code td{height:5mm;font:10pt/1.1 Consolas,monospace;white-space:pre-wrap;padding:0 1mm}.code.dense td{height:4.5mm}.code td:first-child{width:9mm;text-align:center;color:#555}.tests{font-size:10pt}.tests td{height:11mm;white-space:pre-wrap}.tests th{text-align:left;background:#eee}.tests th:first-child{width:42%}.tests th:nth-child(2){width:20%}.cover{margin-top:40mm}.entry{padding:7mm 0;border-bottom:1px solid}.page[data-kind=code] .body{gap:2mm}@media print{body{background:white}.page{margin:0;print-color-adjust:exact;-webkit-print-color-adjust:exact}}";
function graphSVG(ex,g){
 const P={sequence:{start:[210,25],input:[210,95],calculate:[210,165],output:[210,235],end:[210,305]},selection:{start:[270,25],input:[270,95],decision:[270,170],yes:[135,250],no:[405,250],end:[270,330]},iteration:{start:[200,25],initialise:[200,90],decision:[200,165],input:[200,245],accumulate:[200,315],increment:[200,385],output:[440,385],end:[440,465]}}[ex.template_id];
 const R={"decision:yes":[[160,170],[135,170],[135,228]],"decision:no":[[380,170],[405,170],[405,228]],"yes:end":[[135,272],[135,295],[270,295],[270,308]],"no:end":[[405,272],[405,295],[270,295],[270,308]],"increment:decision":[[200,407],[200,425],[25,425],[25,165],[90,165]],"decision:output":[[310,165],[440,165],[440,363]]};
 const fields={...ex.fixed,...Object.fromEntries(ex.blanks.map(b=>[b.key,"............"]))};
 const N=new Map(g.nodes.map(n=>[n[0],n])),half=id=>N.get(id)[1]==="decision"?35:22;
 const marker="arrow-"+ex.id;
 const edges=g.edges.map(([a,b,label])=>{const [x,y]=P[a],[u,v]=P[b];const pts=R[a+":"+b]??[[x,y+half(a)],[u,v-half(b)]];const p=pts[1];return '<polyline points="'+pts.map(p=>p.join(",")).join(" ")+'" fill="none" stroke="#222" marker-end="url(#'+marker+')"/>'+(label?'<text x="'+(p[0]+5)+'" y="'+(p[1]-5)+'" font-size="12">'+esc(label)+'</text>':"");}).join("");
 const nodes=g.nodes.map(([id,k,t])=>{const [x,y]=P[id],w=k==="terminator"?130:ex.template_id==="iteration"&&id==="output"?160:210;const shape=k==="decision"?'<polygon points="'+x+','+(y-35)+' '+(x+110)+','+y+' '+x+','+(y+35)+' '+(x-110)+','+y+'"/>':k==="input/output"?'<polygon points="'+(x-w/2+12)+','+(y-22)+' '+(x+w/2)+','+(y-22)+' '+(x+w/2-12)+','+(y+22)+' '+(x-w/2)+','+(y+22)+'"/>':'<rect x="'+(x-w/2)+'" y="'+(y-22)+'" width="'+w+'" height="44" rx="'+(k==="terminator"?22:0)+'"/>';return '<g fill="white" stroke="#222">'+shape+'</g><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="13">'+esc(t.replace(/\{\{(\w+)\}\}/g,(_,k)=>{if(!(k in fields))throw Error("missing field "+k);return fields[k]}))+'</text>';}).join("");
 const dims=ex.template_id==="sequence"?"420 335":ex.template_id==="selection"?"540 360":"560 495";
 return '<svg class="flow" viewBox="0 0 '+dims+'" role="img" aria-label="Complete the flowchart"><defs><marker id="'+marker+'" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z"/></marker></defs>'+edges+nodes+'</svg>';
}
export async function generate(output){
 const db=await loadCodingLab(read);
 const [books,assignments,scaffolds,flows,audits]=await Promise.all(["booklets","assignments","code_test_scaffolds","flowcharts","reconciliation"].map(x=>read("homework/"+x+".json")));
 await mkdir(output,{recursive:true});const report=[];
 for(const b of books){
  const rows=assignments.filter(a=>a.booklet_id===b.id).sort((a,b)=>a.week-b.week||a.position-b.position);
  if(rows.length!==24)throw Error("Expected 24 assignments");
  const pages=[],map=[],year=b.year_group;
  function add(kind,body,a){const n=pages.length+1;pages.push('<section class="page" data-kind="'+kind+'" data-page="'+n+'"'+(a?' data-assignment="'+esc(a.id)+'"':"")+'><div class="head"><b>REEPHAM COMPUTING / OCR J277</b><b>YEAR '+year+' · REVIEW DRAFT</b></div><div class="body">'+body+'</div><div class="foot"><span>rhsccs.org / Coding Lab</span><span>'+n+' / 52</span></div></section>');}
  const heading=(a,c,label)=>'<div class="title"><div class="sub">Homework '+a.week+' · Challenge '+String(Number(c.id.slice(5))).padStart(3,"0")+' · '+label+'</div><h2>'+esc(c.title)+'</h2></div>';
  add("cover",'<div class="cover"><h1>Coding Lab</h1><h2>Year '+year+' | Six-week homework</h2><p><strong>TEACHER REVIEW DRAFT — NOT FOR DISTRIBUTION</strong></p><div class="entry">Name</div><div class="entry">Class</div><div class="entry">Teacher</div></div>');
  add("schedule",'<h2>Homework schedule</h2><div class="schedule">'+b.weeks.map(w=>'<div class="week"><h3>Week '+w.week+'</h3><p>'+esc(w.title)+'</p><ul>'+rows.filter(a=>a.week===w.week).map(a=>'<li>'+esc(db.challenges.get(a.challenge_id).title)+'</li>').join("")+'</ul><p>Due: ______________</p></div>').join("")+'</div>');
  add("routine",'<h2>Your weekly routine</h2><h3>Design</h3><p>Plan the algorithm using a flowchart or structured notes.</p><h3>Code</h3><p>Write your solution in OCR ERL. Use the toolkit when provided.</p><h3>Test</h3><p>Predict outputs. Identify appropriate test data types.</p><h3>Go further</h3><p>Use the matching Coding Lab challenge online and record your work in OneNote.</p>');
  for(const a of rows){
   const c=db.challenges.get(a.challenge_id),v=db.implementations.get(a.implementation_id),s=scaffolds.find(x=>x.id===a.code_test_id),audit=audits.records.find(x=>x.assignment_id===a.id);
   if(!c||!v||v.challenge_id!==c.id||!s||!audit)throw Error("Broken assignment "+a.id);
   const model=v.source_fields;
   for(const t of audit.tests)for(const ref of t.model_test_refs??[])if(model.tests[ref.index]?.[0]!==ref.input)throw Error("Stale test "+a.id);
   const flow=a.flowchart_id?flows.exercises.find(x=>x.id===a.flowchart_id):null;
   if(a.flowchart_id&&!flow)throw Error("Missing graph");
   const d=pages.length+1;if(d%2)throw Error("Incorrect facing page");
   const toolkit='<h3>Flowchart toolkit</h3><p>Start/End — terminator</p><p>Input/output — parallelogram</p><p>Process — rectangle</p><p>Decision — diamond</p>';
   const prompts=["What data is needed?","What must be calculated or checked?","What must be displayed?"].map(t=>'<p><strong>'+t+'</strong></p><div class="lines"></div>').join("");
   add("design",heading(a,c,"Design")+'<h3>Scenario and requirements</h3><p>'+esc(c.story)+'</p><ul class="req">'+model.req.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul><div class="cols design"><aside class="side">'+(a.flowchart_toolkit?toolkit:"<h3>Planning checklist</h3>")+prompts+'</aside><div class="plan"><h3>'+(flow?"Complete your flowchart":"Plan your algorithm")+'</h3>'+(flow?graphSVG(flow,flows.templates[flow.template_id]):'<p>Draw a flowchart or write structured algorithm steps.</p><div class="space"></div>')+'</div></div>',a);
   const lineMap=new Map(s.printed_code.map(p=>[p.line,p.text]));
   const code='<table class="code '+(s.writing_lines>=24?"dense":"")+'"><tbody>'+Array.from({length:s.writing_lines},(_,i)=>'<tr><td>'+String(i+1).padStart(2,"0")+'</td><td>'+esc(lineMap.get(i+1))+'</td></tr>').join("")+'</tbody></table>';
   const tool=s.toolkit_text.length?'<aside class="side"><h3>Coding Toolkit</h3><div class="tool">'+esc(s.toolkit_text.join("\n"))+'</div></aside>':"";
   const tests='<h3>Testing</h3><p class="small">'+esc(s.testing_instruction)+'</p><table class="tests"><thead><tr><th>Test data</th><th>Test data type</th><th>Expected output</th></tr></thead><tbody>'+s.test_rows.map((t,i)=>{const review=audit.tests.find(x=>x.slot===i+1)?.classification_review;const shownType=t.shown_type==null?t.shown_type:review?.status==="reviewed"?review.homework_type:t.shown_type;return '<tr><td>'+esc(t.input)+'</td><td>'+esc(shownType)+'</td><td>'+esc(t.shown_expected)+'</td></tr>';}).join("")+'</tbody></table><p class="small">Normal = typical valid data. Boundary = at or next to a limit. Invalid = should be rejected. Use N/A when a type does not apply.</p>';
   add("code",heading(a,c,"Code & Test")+'<div class="cols '+(tool?"":"no-tool")+'">'+tool+'<div><h3>Write your code</h3><p class="small">'+(s.code_mode==="complete_code"?"Complete the missing code.":"Write your own OCR ERL solution. Indent code clearly.")+'</p>'+code+'</div></div>'+tests+(s.optional_extension?'<p class="small">Optional: try another Coding Lab challenge online and record your work in OneNote.</p>':""),a);
   map.push({assignment:a.id,design:d,code:d+1});
  }
  add("back",'<p>Reepham Computing · Coding Lab</p>');if(pages.length!==52)throw Error("Page count");
  const file="year-"+year+"-coding-homework-review.html";
  await writeFile(resolve(output,file),'<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Year '+year+' Coding Lab review</title><style>'+CSS+'</style></head><body>'+pages.join("\n")+'</body></html>');
  report.push({year,file,pages:52,assignments:map,review_only:true});
 }
 await writeFile(resolve(output,"page-map.json"),JSON.stringify(report,null,2)+"\n");return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){if(!process.argv[2])throw Error("Specify output directory");await generate(resolve(process.argv[2]));}
