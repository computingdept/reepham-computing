import {readFile,mkdir,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {qrSVG} from "./qr.mjs";
import {loadCodingLab} from "../../data/database/coding_lab/loader.mjs";
const root=new URL("../../data/database/coding_lab/",import.meta.url);
const read=async p=>JSON.parse(await readFile(new URL(p,root),"utf8"));
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const CSS="@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;background:#ddd;font:12pt/1.3 Arial,sans-serif;color:#111}h1,h2,h3,p{margin:0 0 2mm}h1{font-size:32pt}h2{font-size:19pt}h3{font-size:13pt}.page{width:210mm;height:297mm;padding:12mm 13mm 11mm;background:white;margin:6mm auto;display:flex;flex-direction:column;gap:3mm;break-after:page}.page:last-child{break-after:auto}.head,.foot{display:flex;justify-content:space-between;font-size:9pt}.foot{border-top:1px solid #999;padding-top:2mm;margin-top:auto}.body{flex:1;min-height:0;display:flex;flex-direction:column;gap:3mm}.title{border-bottom:1px solid;padding-bottom:2mm}.sub,.small{font-size:10pt}.cols{display:grid;grid-template-columns:52mm 1fr;gap:4mm;min-height:0}.design{flex:1;border-top:1px solid;padding-top:3mm}.side{border-right:1px solid #999;padding-right:3mm;font-size:10pt}.plan{display:flex;flex-direction:column;min-height:0}.space{flex:1;border:1px solid #aaa;min-height:80mm}.ipo-group{margin:0 0 3mm}.ipo-group p{margin:0}.ipo-line{height:7.5mm;border-bottom:1px dotted #222;background:none}.flow{width:100%;max-height:155mm}.tool{white-space:pre-wrap;font-size:10pt}.no-tool{display:block}.req{margin:0;padding-left:5mm}.schedule{display:grid;grid-template-columns:1fr 1fr;gap:3mm}.week{border:1px solid #999;padding:3mm}.week ul{padding-left:5mm;margin:1mm 0}table{width:100%;border-collapse:collapse;table-layout:fixed}td,th{border:1px solid #aaa;vertical-align:top;padding:1mm;overflow-wrap:anywhere}.code td{height:5mm;font:10pt/1.1 Consolas,monospace;white-space:pre-wrap;padding:0 1mm}.code.dense td{height:4.5mm}.code td:first-child{width:9mm;text-align:center;color:#555}.tests{font-size:10pt}.tests td{height:11mm;white-space:pre-wrap}.tests th{text-align:left;background:#eee}.tests th:first-child{width:42%}.tests th:nth-child(2){width:20%}.cover{margin-top:40mm}.entry{padding:7mm 0;border-bottom:1px solid}.page[data-kind=code] .body{gap:2mm}@media print{body{background:white}.page{margin:0;print-color-adjust:exact;-webkit-print-color-adjust:exact}}";
const PRINT_CODE_CSS=".code-page{display:flex;flex-direction:column;gap:1.5mm}.code-page .tool-top{border:1px solid #999;padding:1.5mm 2mm}.tool-grid{display:grid;grid-template-columns:1fr 1fr;gap:1mm 4mm}.tool-example{min-width:0;font:9pt/1.2 Arial,sans-serif}.tool-example pre{margin:0;white-space:pre-wrap;font:9pt/1.15 Consolas,monospace}.tool-example p{margin:0}.code tr.handwrite td{height:7.5mm;vertical-align:middle}.code tr.provided td{height:3.6mm;font-size:9.5pt;line-height:1.02;vertical-align:middle;background:#f4f4f4}.code td:first-child{width:9mm}.code-page h3{margin:0}.trace-task h3{margin:0 0 1mm}.trace-task .small{margin-bottom:1mm}.trace-table{font-size:10pt}.trace-table th{text-align:left;background:#eee}.trace-table th:first-child{width:12mm}.trace-table td{height:7mm}.trace-table td:first-child{text-align:center;color:#555}.page:has(.trace-task) .body{gap:0.8mm}.page:has(.trace-task) .body>h3,.page:has(.trace-task) .body>p{margin-bottom:0.8mm}.page:has(.trace-task) .trace-task p{margin-bottom:0.7mm}.page:has(.trace-task) .code-page{gap:1mm}.code-long{gap:1mm}.page:has(.code-long) .tests td{height:10mm}.page:has(.code-long) .body{gap:1mm}.page[data-kind=code] .body{gap:1.5mm}";
const COMPACT_WORKBOOK_CSS=".page[data-kind=code]{padding-top:10mm;padding-bottom:9mm;gap:1mm}.page[data-kind=code] .body{gap:0.8mm}.page[data-kind=code] .title{display:flex;align-items:baseline;justify-content:space-between;gap:3mm;padding-bottom:1mm}.page[data-kind=code] .title h2{font-size:14pt;line-height:1.15;margin:0;order:-1}.page[data-kind=code] .title .sub{font-size:9pt;text-align:right;flex-shrink:0}.page[data-kind=code] .code-page{gap:0.8mm}.page[data-kind=code] .tool-top{padding:0.8mm 1.5mm}.page[data-kind=code] .tool-top h3{font-size:11pt}.page[data-kind=code] .task-instruction{font-size:10pt;line-height:1.25;margin:0}.page[data-kind=code] .task-instruction strong{font-size:11pt}.page[data-kind=code] .trace-task h3{font-size:11pt;line-height:1.15;margin:0}.page[data-kind=code] .trace-task .small{margin:0 0 0.7mm}.page[data-kind=code] .trace-instruction{margin:0 0 0.7mm}.page[data-kind=code] .foot{padding-top:1mm}.page[data-kind=code] .extension-reference{font-size:9pt;line-height:1.15;margin:0}";
const FRONT_MATTER_CSS=".page[data-kind=cover] .body{gap:2mm}.front-title h1{font-size:25pt;line-height:1.1;margin:0}.front-title h2{font-size:14pt;margin:0}.front-details{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:4mm;font-size:10pt}.front-details span{display:block;border-bottom:1px dotted #222;height:9mm}.front-routine{font-size:10pt;border-top:1px solid #888;border-bottom:1px solid #888;padding:2mm 0}.front-routine p{margin:0}.front-schedule-title{font-size:13pt;margin:0}.front-schedule{display:grid;grid-template-columns:1fr 1fr;gap:2.5mm}.front-week{border:1px solid #777;padding:2.5mm;display:flex;flex-direction:column;gap:1mm;font-size:10pt;min-width:0}.front-week h3{font-size:12pt;margin:0}.week-topic{font-size:9.5pt;margin:0}.challenge-checklist{display:flex;flex-direction:column;gap:1.4mm;margin:0;padding:0;list-style:none;flex:1}.challenge-checklist li{display:flex;align-items:flex-start;gap:1.5mm;line-height:1.2}.challenge-check{display:block;width:4mm;height:4mm;flex:0 0 4mm;border:1px solid #222;background:white}.week-due{margin:1mm 0 0}.week-score{display:flex;align-items:center;justify-content:space-between;gap:1mm;border-top:1px solid #aaa;padding-top:1.5mm;white-space:nowrap;font-size:9.5pt}.score-option{width:6mm;height:6mm;display:inline-flex;align-items:center;justify-content:center;border:1px solid #222;font-size:10pt}.score-key{border-top:1px solid #888;padding-top:1.5mm;font-size:9.5pt;line-height:1.35}.reference-grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm}.reference-item{border:1px solid #aaa;padding:3mm;break-inside:avoid}.reference-item h3{margin:0 0 1mm;font-size:12pt}.reference-item pre,.reference-code{margin:0;white-space:pre-wrap;font:11pt/1.35 Consolas,monospace}.reference-item p{font-size:10pt;margin:1mm 0 0}.reference-trace{font-size:11pt}.reference-trace th{text-align:left;background:#eee}.reference-trace td{height:8mm}.reference-note{font-size:10pt}.reference-example{border:1px solid #aaa;padding:3mm}";
const CHALLENGE_SUPPORT_CSS=".challenge-support{margin-top:4mm;padding-top:2mm;border-top:1px solid #999;text-align:center;font-size:9pt;line-height:1.25;break-inside:avoid}.challenge-support h3{font-size:11pt;margin:0 0 1mm}.challenge-support p{margin:0 0 1mm}.challenge-qr{display:block;width:30mm;height:30mm;margin:1mm auto}.challenge-support a{display:block;color:#111;font-size:8.5pt;overflow-wrap:anywhere;text-decoration:none}.challenge-support strong{font-weight:700}";
function challengeSupport(v,c){
 if(typeof v.legacy_id!=="string"||!v.legacy_id)throw Error("Missing Coding Lab link ID "+v.id);
 const url="https://rhsccs.org/exercise/coding-lab/?"+new URLSearchParams({workspace:"1",id:v.legacy_id}).toString();
 const number=String(Number(c.id.slice(5))).padStart(3,"0");
 return '<div class="challenge-support"><h3>Paper first. Code second.</h3><p>Practising on paper prepares you for the exam. Have a go first, then test, debug and improve your code online.</p>'+qrSVG(url)+'<p><strong>Coding Lab · Challenge '+esc(number)+'</strong></p><a href="'+esc(url)+'">rhsccs.org/exercise/coding-lab/<wbr>?'+esc(url.split("?")[1])+'</a></div>';
}
const CHEAT_SHEET_CSS=".page[data-kind=back] .body{gap:1.8mm}.cheat-title{font-size:19pt;margin:0}.cheat-intro{font-size:9.5pt;margin:0}.cheat-grid{display:grid;grid-template-columns:1fr 1fr;gap:4mm}.cheat-column{display:flex;flex-direction:column;gap:1.5mm;min-width:0}.cheat-block{border-top:1px solid #777;padding-top:1mm}.cheat-block h3{font-size:10.5pt;margin:0 0 .6mm}.cheat-block pre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:9pt/1.18 Consolas,monospace}.cheat-block p{margin:.6mm 0 0;font:9pt/1.2 Arial,sans-serif}.cheat-source{font-size:8.5pt;margin:0}";
const cheatColumns=[
 [
 ["Variables, data types and comments", 'count = 7             // integer\nprice = 2.5           // real\nready = true          // Boolean\nletter = "B"          // character\nname = "Sam"          // string\nconst limit = 10      // constant\nglobal total = 0      // global',"Local variables belong to a subprogram."],
 ["Input, output and casting",'name = input("Name")\nage = int(input("Age"))\nprint(name + str(age))\nfloat("2.5")          // 2.5\nreal("2.5")           // 2.5\nbool("True")          // true',"input reads text; casting changes its type."],
 ["Operators",'7 + 3 = 10     7 - 3 = 4\n7 * 3 = 21     8 / 2 = 4\n2 ^ 3 = 8      7 DIV 3 = 2\n7 MOD 3 = 1\n==  !=  <  <=  >  >=\n(age >= 12 AND age <= 16)\nready OR finished\nNOT ready',"Examples on the first four lines show results, not assignment statements. Use = to assign, == to compare."],
 ["Selection",'if score >= 80 then\n    print("Gold")\nelseif score >= 50 then\n    print("Silver")\nelse\n    print("Bronze")\nendif',"Choose a branch using conditions."],
 ["Switch / case",'switch choice:\n    case 1:\n        print("Start")\n    default:\n        print("Exit")\nendswitch',"Choose using a specific value."],
 ["Count-controlled iteration",'for i = 1 to 5\n    print(i)\nnext i\nfor i = 10 to 2 step -2\n    print(i)\nnext i',"Both endpoints are included; step sets the change."],
 ["Condition-controlled iteration",'n = 0\nwhile n < 3\n    n = n + 1\nendwhile\ndo\n    age = int(input("Age"))\nuntil age >= 0',"while checks first; do/until checks last."]
 ],
 [
 ["String handling",'word = "Coding"\nword.length           // 6\nword.substring(1,3)   // "odi"\nword.left(2)          // "Co"\nword.right(2)         // "ng"\nword.upper            // "CODING"\nword.lower            // "coding"\nword + " Lab"         // join\nASC("B")              // 66\nCHR(66)               // "B"',"Indices begin at 0; substring uses start and length."],
 ["1D and 2D arrays / records",'array scores[3]\nscores[0] = 8\narray marks = [4, 7, 9]\narray grid[2,3]\ngrid[1,2] = 6\nprint(grid[1,2])',"Fixed size, one data type, zero-based. A 2D array can represent rows (records) and columns (fields)."],
 ["Procedures and functions",'procedure show(score)\n    print(score)\nendprocedure\nshow(8)\nfunction triple(n)\n    return n * 3\nendfunction\nanswer = triple(4)\nfunction same(values)\n    return values\nendfunction\ncopy = same(marks)',"Parameters pass data in; functions return data. Arrays can be passed and returned."],
 ["File handling",'newFile("notes.txt")\nf = open("notes.txt")\nf.writeLine("Hello")\nf.close()\nf = open("notes.txt")\nwhile NOT f.endOfFile()\n    print(f.readLine())\nendwhile\nf.close()',"writeLine appends; readLine reads the next line. Close files when finished."],
 ["Random numbers",'dice = random(1,6)\nr = random(0.0,1.0)',"Integer bounds give integers; real bounds give reals. Bounds included."],
 ["SQL (not ERL)",'SELECT Name, Score\nFROM Players\nWHERE Score >= 50',"Select fields from records that match a condition."],
 ["Exam reminders", '',"Indent nested code. Give variables meaningful names. Initialise totals and counters. Check array bounds. See pages 2–3 for worked examples."]
 ]
];
function cheatSheet(){
 return '<h2 class="cheat-title">OCR J277 · Coding cheat sheet</h2><p class="cheat-intro">Keep this beside you during homework and revision. Each example is a separate pattern, not one complete program.</p><div class="cheat-grid">'+cheatColumns.map(col=>'<div class="cheat-column">'+col.map(([title,code,note])=>'<div class="cheat-block"><h3>'+esc(title)+'</h3>'+(code?'<pre>'+esc(code)+'</pre>':'')+'<p>'+esc(note)+'</p></div>').join("")+'</div>').join("")+'</div><p class="cheat-source">Based on Cambridge OCR J277 specification v3.1, sections 2.2 and 3c. Original worked examples. <a href="https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf">ocr.org.uk/j277</a></p>';
}
const toolkitGroups={"28":[2,2,2,2],"31":[2,6],"34":[2,5,2],"29":[2,2,2,2],"32":[2,6],"35":[2,5,2],"30":[2,2],"55":[3,3],"36":[2,5],"46":[2,2],"37":[2,2],"40":[4,2],"81":[2,2],"190":[3,3],"225":[2,2]};
function topToolkit(s,id){
 if(!s.toolkit_text.length)return "";
 const sizes=toolkitGroups[String(Number(id.slice(5)))];
 if(!sizes||sizes.reduce((a,b)=>a+b,0)!==s.toolkit_text.length)throw Error("Unmapped toolkit "+id);
 let i=0;
 const groups=sizes.map(n=>{const lines=s.toolkit_text.slice(i,i+=n);return '<div class="tool-example"><pre>'+esc(lines.slice(0,-1).join("\n"))+'</pre><p>'+esc(lines.at(-1))+'</p></div>';});
 return '<aside class="tool-top"><h3>Coding Toolkit</h3><div class="tool-grid">'+groups.join("")+'</div></aside>';
}
function printCode(s,model,policy){
 const lines=model.code.split("\n");
 const plan=policy.scaffolds.find(x=>x.implementation_id===s.implementation_id);
 const max=policy.maximum_handwritten_lines;
 let rows,mode=s.code_mode;
 if(plan){
  if(lines.length!==plan.model_line_count||new Set(plan.handwritten_lines).size!==plan.handwritten_lines.length||plan.handwritten_lines.some(n=>!Number.isInteger(n)||n<1||n>lines.length)||plan.handwritten_lines.length>max)throw Error("Stale print mask "+s.implementation_id);
  const missing=new Set(plan.handwritten_lines);
  rows=lines.map((text,i)=>({text:missing.has(i+1)?"":text,write:missing.has(i+1)}));
  mode="complete_lines";
 }else{
  if(lines.filter(l=>l.trim()).length>max)throw Error("Missing print mask "+s.implementation_id);
  const map=new Map(s.printed_code.map(p=>[p.line,p.text]));
  const count=Math.min(max,Math.max(s.writing_lines,lines.length));
  rows=Array.from({length:count},(_,i)=>{const text=map.get(i+1)??"";return {text,write:!text||text.includes("............")};});
 }
 const handwritten=rows.filter(r=>r.write).length;
 if(handwritten>max)throw Error("Handwriting budget exceeded");
 const table='<table class="code" data-handwritten-lines="'+handwritten+'"><tbody>'+rows.map((r,i)=>'<tr class="'+(r.write?"handwrite":"provided")+'"><td>'+String(i+1).padStart(2,"0")+'</td><td>'+esc(r.text)+'</td></tr>').join("")+'</tbody></table>';
 return {table,mode,long:!!plan&&lines.length>=28};
}
function printTrace(a,model,policy){
 const decision=policy.decisions.find(x=>x.assignment_id===a.id);
 if(!decision)throw Error("Missing trace decision "+a.id);
 if(decision.mode==="omit")return "";
 const t=model.trace;
 if(!t||typeof t.input!=="string"||!t.input.trim()||!Array.isArray(t.headers)||t.headers[0]!=="Line"||t.headers.length<2||!Array.isArray(t.execution)||!t.execution.length||t.execution.some(n=>!Number.isInteger(n)||n<1||n>model.code.split("\n").length))throw Error("Invalid trace "+a.id);
 const partial=decision.mode==="prefix";
 if(partial&&(!Number.isInteger(decision.row_count)||decision.row_count<1||decision.row_count>=t.execution.length||!decision.instruction))throw Error("Invalid trace excerpt "+a.id);
 if(!partial&&decision.mode!=="full")throw Error("Unknown trace mode "+a.id);
 const execution=partial?t.execution.slice(0,decision.row_count):t.execution;
 const context=t.promptBefore?String(t.promptBefore).trim()+" "+t.input+".":"Input: "+t.input+".";
 return '<div class="trace-task"><p class="task-instruction trace-instruction"><strong>'+(partial?"Trace part of your code":"Trace your code")+'.</strong> (Model line numbers.) '+esc(context)+(partial?" "+esc(decision.instruction):" Complete the trace table.")+'</p><table class="trace-table"><thead><tr>'+t.headers.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+execution.map(n=>'<tr><td>'+String(n).padStart(2,"0")+'</td>'+t.headers.slice(1).map(()=>'<td></td>').join("")+'</tr>').join("")+'</tbody></table></div>';
}
function graphSVG(ex,g){
 const P={sequence:{start:[210,25],input:[210,95],calculate:[210,165],output:[210,235],end:[210,305]},selection:{start:[270,25],input:[270,95],decision:[270,170],yes:[135,250],no:[405,250],end:[270,330]},iteration:{start:[200,25],initialise:[200,90],decision:[200,165],input:[200,245],accumulate:[200,315],increment:[200,385],output:[440,385],end:[440,465]}}[ex.template_id];
 const R={"decision:yes":[[160,170],[135,170],[135,228]],"decision:no":[[380,170],[405,170],[405,228]],"yes:end":[[135,272],[135,295],[270,295],[270,308]],"no:end":[[405,272],[405,295],[270,295],[270,308]],"increment:decision":[[200,407],[200,425],[25,425],[25,165],[90,165]],"decision:output":[[310,165],[440,165],[440,363]]};
 const fields={...ex.fixed,...Object.fromEntries(ex.blanks.map(b=>[b.key,"............"]))};
 const N=new Map(g.nodes.map(n=>[n[0],n])),half=id=>N.get(id)[1]==="decision"?35:22;
 const marker="arrow-"+ex.id;
 const edges=g.edges.map(([a,b,label])=>{const [x,y]=P[a],[u,v]=P[b];const pts=R[a+":"+b]??[[x,y+half(a)],[u,v-half(b)]];const p=pts[1];return '<polyline points="'+pts.map(p=>p.join(",")).join(" ")+'" fill="none" stroke="#222" marker-end="url(#'+marker+')"/>'+(label?'<text x="'+(p[0]+5)+'" y="'+(p[1]-5)+'" font-size="12">'+esc(label)+'</text>':"");}).join("");
 const nodes=g.nodes.map(([id,k,t])=>{const [x,y]=P[id],w=k==="terminator"?130:ex.template_id==="iteration"&&id==="output"?160:210;const shape=k==="decision"?'<polygon points="'+x+','+(y-35)+' '+(x+110)+','+y+' '+x+','+(y+35)+' '+(x-110)+','+y+'"/>':k==="input/output"?'<polygon points="'+(x-w/2+12)+','+(y-22)+' '+(x+w/2)+','+(y-22)+' '+(x+w/2-12)+','+(y+22)+' '+(x-w/2)+','+(y+22)+'"/>':'<rect x="'+(x-w/2)+'" y="'+(y-22)+'" width="'+w+'" height="44" rx="'+(k==="terminator"?22:0)+'"/>';const hasBlank=ex.blanks.some(b=>t.includes("{{"+b.key+"}}")),blankOutput=hasBlank&&k==="input/output"&&(id==="yes"||id==="no"||id==="output");return '<g fill="white" stroke="#222">'+shape+'</g><text x="'+x+'" y="'+(y+(hasBlank?(k==="decision"?9:13):4))+'" text-anchor="middle" font-size="13"'+(blankOutput?' textLength="170" lengthAdjust="spacing"':"")+'>'+esc(t.replace(/\{\{(\w+)\}\}/g,(_,k)=>{if(!(k in fields))throw Error("missing field "+k);return fields[k]}))+'</text>';}).join("");
 const dims=ex.template_id==="sequence"?"420 335":ex.template_id==="selection"?"540 360":"560 495";
 return '<svg class="flow" viewBox="0 0 '+dims+'" role="img" aria-label="Complete the flowchart"><defs><marker id="'+marker+'" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z"/></marker></defs>'+edges+nodes+'</svg>';
}
export async function generate(output){
 const db=await loadCodingLab(read);
 const [books,assignments,scaffolds,flows,audits,policy,tracePolicy]=await Promise.all(["booklets","assignments","code_test_scaffolds","flowcharts","reconciliation","print_code_policy","print_trace_policy"].map(x=>read("homework/"+x+".json")));
 await mkdir(output,{recursive:true});const report=[];
 for(const b of books){
  const rows=assignments.filter(a=>a.booklet_id===b.id).sort((a,b)=>a.week-b.week||a.position-b.position);
  if(rows.length!==24)throw Error("Expected 24 assignments");
  const pages=[],map=[],year=b.year_group;
  function add(kind,body,a,optionalExtension=false){const n=pages.length+1;pages.push('<section class="page" data-kind="'+kind+'" data-page="'+n+'"'+(a?' data-assignment="'+esc(a.id)+'"':"")+'><div class="head"><b>REEPHAM COMPUTING / OCR J277</b><b>YEAR '+year+' · REVIEW DRAFT</b></div><div class="body">'+body+'</div><div class="foot"><span>rhsccs.org / Coding Lab</span>'+(optionalExtension?'<span>Optional extension: see page 3</span>':"")+'<span>'+n+' / 52</span></div></section>');}
  const heading=(a,c,label)=>'<div class="title"><div class="sub">Homework '+a.week+' · Challenge '+String(Number(c.id.slice(5))).padStart(3,"0")+' · '+label+'</div><h2>'+esc(c.title)+'</h2></div>';
  const scoreLabels=["Outstanding","Good","Satisfactory","Needs to Improve","Cause for Concern"];
  const weekCards=b.weeks.map(w=>'<div class="front-week"><h3>Week '+w.week+'</h3><p class="week-topic">'+esc(w.title)+'</p><ul class="challenge-checklist">'+rows.filter(a=>a.week===w.week).map(a=>'<li><span class="challenge-check" aria-label="Completion tick box"></span><span>'+esc(db.challenges.get(a.challenge_id).title)+'</span></li>').join("")+'</ul><p class="week-due"><strong>Due:</strong> ______________</p><div class="week-score"><strong>Homework score:</strong>'+scoreLabels.map((label,i)=>'<span class="score-option" aria-label="'+esc(label)+'">'+(i+1)+'</span>').join("")+'</div></div>').join("");
  add("cover",'<div class="front-title"><h1>Coding Lab</h1><h2>Year '+year+' | Six-week homework</h2><p class="small"><strong>TEACHER REVIEW DRAFT — NOT FOR DISTRIBUTION</strong></p></div><div class="front-details"><span>Name:</span><span>Class:</span><span>Teacher:</span></div><div class="front-routine"><p><strong>Weekly routine:</strong> Design → Code → Test → Trace → OneNote</p><p>Draw a flowchart, write in OCR ERL, predict test outputs and complete the trace where provided. Use the matching Coding Lab challenge online and record your work in OneNote.</p></div><h2 class="front-schedule-title">Homework schedule</h2><div class="front-schedule">'+weekCards+'</div><div class="score-key"><strong>Homework score key:</strong> '+scoreLabels.map((label,i)=>(i+1)+' – '+esc(label)).join(' · ')+'</div>');
  const syntaxExamples=[
   ["Input and output",'name = input("Name")\nprint(name)',"Read a value and display it."],
   ["Variables and arithmetic",'length = 4\nwidth = 3\narea = length * width',"Use = to assign a value."],
   ["Selection",'if temperature > 20 then\n    print("Warm")\nelse\n    print("Cool")\nendif',"Use == for equality, != for not equal."],
   ["Count-controlled loop",'for i = 1 to 3\n    print(i)\nnext i',"Use for when the number of repetitions is known."],
   ["Condition-controlled loop",'ready = false\nwhile ready == false\n    ready = input("Ready?") == "Y"\nendwhile',"The condition is checked before each repetition."],
   ["Repeat until valid",'do\n    age = int(input("Age"))\nuntil age >= 0',"The loop body runs at least once."],
   ["Arrays",'array values[3]\nvalues[0] = 9\nprint(values[0])',"The first element has index 0."],
   ["Functions",'function double(number)\n    return number * 2\nendfunction\nresult = double(3)',"A function returns a value."],
   ["Procedures",'procedure greet(name)\n    print(name)\nendprocedure\ngreet("Sam")',"A procedure carries out a task."],
   ["Useful operators",'a MOD 2\na DIV 2\nx >= 0 AND x <= 10',"MOD gives the remainder; DIV gives the integer quotient."]
  ];
  add("syntax",'<h2>OCR ERL quick reference</h2><p>Use these patterns to help write your own code. Indent statements inside selections, loops and subprograms.</p><div class="reference-grid">'+syntaxExamples.map(([title,code,note])=>'<div class="reference-item"><h3>'+esc(title)+'</h3><pre>'+esc(code)+'</pre><p>'+esc(note)+'</p></div>').join("")+'</div>');
  add("testing-reference",'<h2>Testing and trace tables</h2><h3>Choose test data</h3><p>Normal = typical valid data. Boundary = at or next to a limit. Invalid = should be rejected. Use N/A when a type does not apply.</p><p class="small">Example: a program accepts whole numbers from 1 to 10 inclusive.</p><table class="reference-trace"><thead><tr><th>Test data</th><th>Test data type</th><th>Expected result</th></tr></thead><tbody><tr><td>5</td><td>Normal</td><td>Accepted</td></tr><tr><td>1</td><td>Boundary</td><td>Accepted</td></tr><tr><td>10</td><td>Boundary</td><td>Accepted</td></tr><tr><td>15</td><td>Invalid</td><td>Rejected</td></tr></tbody></table><h3>Trace a program</h3><p>Follow the executed line numbers. Record a variable when its value changes and record output when it is displayed. Leave other cells blank.</p><div class="reference-example"><pre class="reference-code">01  total = 2\n02  for i = 1 to 2\n03      total = total + i\n04  next i\n05  print(total)</pre></div><table class="reference-trace"><thead><tr><th>Line</th><th>total</th><th>i</th><th>Output</th></tr></thead><tbody><tr><td>01</td><td>2</td><td></td><td></td></tr><tr><td>02</td><td></td><td>1</td><td></td></tr><tr><td>03</td><td>3</td><td></td><td></td></tr><tr><td>02</td><td></td><td>2</td><td></td></tr><tr><td>03</td><td>5</td><td></td><td></td></tr><tr><td>05</td><td></td><td></td><td>5</td></tr></tbody></table><h3>Go further</h3><p>Optional: try another Coding Lab challenge online and record your work in OneNote. Complete longer trace tables online when the printed challenge does not include the whole trace.</p>');
  for(const a of rows){
   const c=db.challenges.get(a.challenge_id),v=db.implementations.get(a.implementation_id),s=scaffolds.find(x=>x.id===a.code_test_id),audit=audits.records.find(x=>x.assignment_id===a.id);
   if(!c||!v||v.challenge_id!==c.id||!s||!audit)throw Error("Broken assignment "+a.id);
   const model=v.source_fields;
   for(const t of audit.tests)for(const ref of t.model_test_refs??[])if(model.tests[ref.index]?.[0]!==ref.input)throw Error("Stale test "+a.id);
   const flow=a.flowchart_id?flows.exercises.find(x=>x.id===a.flowchart_id):null;
   if(a.flowchart_id&&!flow)throw Error("Missing graph");
   const d=pages.length+1;if(d%2)throw Error("Incorrect facing page");
   const toolkit='<h3>Flowchart toolkit</h3><p>Start/End — terminator</p><p>Input/output — parallelogram</p><p>Process — rectangle</p><p>Decision — diamond</p>';
   const prompts=[["Inputs",2],["Processes / checks",3],["Outputs",2]].map(([label,count])=>'<div class="ipo-group"><p><strong>'+label+'</strong></p>'+Array.from({length:count},()=>'<div class="ipo-line"></div>').join("")+'</div>').join("");
   add("design",heading(a,c,"Design")+'<h3>Scenario and requirements</h3><p>'+esc(c.story)+'</p><ul class="req">'+model.req.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul><div class="cols design"><aside class="side">'+(a.flowchart_toolkit?toolkit:"<h3>Planning checklist</h3>")+prompts+challengeSupport(v,c)+'</aside><div class="plan"><h3>'+(flow?"Complete your flowchart":"Draw your flowchart")+'</h3>'+(flow?graphSVG(flow,flows.templates[flow.template_id]):'<p>Draw a flowchart to solve the problem.</p><div class="space"></div>')+'</div></div>',a);
   const print=printCode(s,model,policy);
   const tool=topToolkit(s,c.id);
   const tests='<p class="task-instruction"><strong>Testing.</strong> '+esc(s.testing_instruction)+'</p><table class="tests"><thead><tr><th>Test data</th><th>Test data type</th><th>Expected output</th></tr></thead><tbody>'+s.test_rows.map((t,i)=>{const review=audit.tests.find(x=>x.slot===i+1)?.classification_review;const shownType=t.shown_type==null?t.shown_type:review?.status==="reviewed"?review.homework_type:t.shown_type;return '<tr><td>'+esc(t.input)+'</td><td>'+esc(shownType)+'</td><td>'+esc(t.shown_expected)+'</td></tr>';}).join("")+'</tbody></table>';
   add("code",heading(a,c,"Code & Test")+'<div class="code-page'+(print.long?' code-long':'')+'">'+tool+'<p class="task-instruction"><strong>Write your code.</strong> '+(print.mode==="complete_lines"?"Complete the missing lines of OCR ERL. Use the printed code to help you. Indent clearly.":print.mode==="complete_code"?"Complete the missing code.":"Write your own OCR ERL solution. Indent code clearly.")+'</p>'+print.table+'</div>'+tests+printTrace(a,model,tracePolicy),a,s.optional_extension);
   map.push({assignment:a.id,design:d,code:d+1});
  }
  add("back",cheatSheet());if(pages.length!==52)throw Error("Page count");
  const file="year-"+year+"-coding-homework-review.html";
  await writeFile(resolve(output,file),'<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Year '+year+' Coding Lab review</title><style>'+CSS+PRINT_CODE_CSS+COMPACT_WORKBOOK_CSS+FRONT_MATTER_CSS+CHALLENGE_SUPPORT_CSS+CHEAT_SHEET_CSS+'</style></head><body>'+pages.join("\n")+'</body></html>');
  report.push({year,file,pages:52,assignments:map,review_only:true});
 }
 await writeFile(resolve(output,"page-map.json"),JSON.stringify(report,null,2)+"\n");return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){if(!process.argv[2])throw Error("Specify output directory");await generate(resolve(process.argv[2]));}
