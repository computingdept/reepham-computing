// Isolated H446 teacher review pilot; canonical source bank remains read-only.
import {paperWorkbookBaseCSS as baseCSS} from "./renderer.mjs";
import {academicYear,periods,scheduleChallenges,weekLabel} from "./calendar.mjs";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const pilotIds=Object.freeze(["001","002","003","004","005","006"].map(n=>"h446-pilot-"+n));
const focus={
 "001":{task:"Write the loop and output for the running total.",plan:"Plan the variables, loop boundaries and accumulator updates.",lines:8},
 "002":{task:"Write the linear search, including the first-match condition and absent-value result. Assume the array ids and target are available.",plan:"Plan the array traversal, stopping condition and result.",lines:14},
 "003":{task:"Write the recursive Factorial function, including its base case and recursive case. Complete input validation and the caller online.",plan:"Show the sequence of calls and returns for Factorial(3). Explain why recursion terminates.",lines:8},
 "004":{task:"Write Enqueue, including the full-queue check, insertion, wraparound and count update. Assume jobs, front, rear and count exist. Implement Dequeue and the complete test sequence online.",plan:"Draw the queue slots and show front, rear and count after insertion and removal.",lines:12},
 "005":{task:"Write TakeDamage, assuming the private health field exists. Ignore negative damage and preserve non-negative health. Implement the constructor, getter and two-object test online.",plan:"Draw a class diagram and show how two Player objects retain independent state.",lines:10},
 "006":{task:"Write Spend, assuming the private balance field exists. Reject invalid requests without changing state. Complete the constructor, getter and test program online.",plan:"Draw a class diagram and plan the valid/invalid spending decisions.",lines:10}
};
const extraCSS=".page{padding:10mm 12mm 9mm;gap:2mm}.body{gap:2mm}.page[data-kind=design] .req{font-size:11pt;line-height:1.25}.page[data-kind=design] .body>p{font-size:11pt}.planning{flex:1;border:1px solid #777;min-height:80mm;padding:3mm}.notes{border-bottom:1px dotted #555;height:9mm}.code tr.handwrite td{height:7.5mm}.task-instruction{font-size:10pt}.tests td{height:11mm}.ref-note{font-size:11pt}.page[data-kind=back] .body{gap:3mm}";
export async function renderH446Homework(read,{selection=pilotIds,language="csharp",calendar={period:"spring1",perWeek:1},release=false}={}){
 if(release)throw Error("H446 pilot is teacher review only");
 if(!["csharp","ocr-erl"].includes(language))throw Error("Unsupported H446 pilot language");
 if(!Array.isArray(selection)||!selection.length||new Set(selection).size!==selection.length||selection.some(id=>!pilotIds.includes(id)))throw Error("Invalid H446 pilot selection");
 const [bank,erl]=await Promise.all([read("h446-pilot.json"),read("h446-ocr-erl-pilot.json")]);
 const models=selection.map(id=>{
  const c=bank.challenges.find(x=>x.id===id),v=bank.implementations.find(x=>x.challenge_id===id),e=erl.variants[id],f=focus[id.slice(-3)];
  if(!c||!v||!e||!f||!v.source_fields.tests?.length)throw Error("Missing canonical H446 mapping "+id);
  const m=v.source_fields,variant=language==="ocr-erl"?{...m,...e}:m;
  return {c,m,variant,f,id};
 });
 const schedule=calendar?scheduleChallenges(selection,calendar):null;
 const dates=new Map((schedule??[]).flatMap(w=>w.assignments.map(id=>[id,w])));
 const label=language==="csharp"?"C#":"OCR ERL",total=4+2*models.length,pages=[],assignments=[];
 const add=(kind,body,id)=>{const n=pages.length+1;pages.push('<section class="page" data-kind="'+kind+'" data-page="'+n+'"'+(id?' data-assignment="'+esc(id)+'"':'')+'><div class="head"><b>SYNERGY COMPUTING / OCR H446</b><b>'+label+' · REVIEW DRAFT</b></div><div class="body">'+body+'</div><div class="foot"><span>rhsccs.org / CodeLab</span><span>'+n+' / '+total+'</span></div></section>');};
 const title=(r,kind)=>'<div class="title"><div class="sub">'+(dates.has(r.id)?'Week '+dates.get(r.id).week+' · '+esc(weekLabel(dates.get(r.id)))+' · ':'')+esc(r.id)+' · '+kind+'</div><h2>'+esc(r.c.title)+'</h2></div>';
 const table=(heads,rows,cls="")=>'<table class="'+cls+'"><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(t=>'<td>'+esc(t)+'</td>').join("")+'</tr>').join("")+'</tbody></table>';
 add("cover",'<div class="front-title"><h1>A-level CodeLab</h1><h2>'+label+' · '+(calendar?esc(periods[calendar.period][0])+' '+academicYear:'Selected homework')+'</h2><p class="small"><b>TEACHER REVIEW DRAFT — NOT FOR DISTRIBUTION</b></p></div><div class="front-details"><span>Name:</span><span>Class:</span><span>Teacher:</span></div><div class="front-routine"><b>Paper first. Code second.</b><p>Plan, write the focused code task, predict test results, then implement and test the complete challenge in CodeLab. Record evidence in OneNote.</p></div><h2>Homework schedule</h2>'+table(["Teaching week","Challenge"],models.map((r,i)=>[dates.has(r.id)?weekLabel(dates.get(r.id)):"Challenge "+(i+1),r.c.title]),"reference-trace"));
 const cs=language==="csharp";
 const examples=cs?[["Selection","if (x > 0) { Console.WriteLine(x); }"],["Iteration","for (int i = 0; i < 3; i++)\n{\n    Console.WriteLine(i);\n}"],["Function","static int Double(int x)\n{\n    return x * 2;\n}"],["Class","class Example\n{\n    private int value;\n}"]]:[["Selection","if x > 0 then\n    print(x)\nendif"],["Iteration","for i = 0 to 2\n    print(i)\nnext i"],["Function","function Double(x)\n    return x * 2\nendfunction"],["Class","class Example\n    private value\nendclass"]];
 add("syntax",'<h2>'+label+' quick reference</h2><div class="reference-grid">'+examples.map(([name,code])=>'<div class="reference-item"><h3>'+esc(name)+'</h3><pre>'+esc(code)+'</pre></div>').join("")+'</div><p>These are syntax examples, not solutions to the challenges.</p>');
 add("testing-reference",'<h2>Testing and evidence</h2><p>Normal data is typical valid data. Boundary data is at or next to a limit. Invalid data should be rejected. For object and data structure tests, consider initial state, operation, return value and final state.</p>'+table(["Test","Type","Expected"],[["Accept age 18 (minimum 18)","Boundary","Accepted"],["Accept age 25","Normal","Accepted"],["Accept age 17","Invalid","Rejected"]],"reference-trace")+'<h3>Online follow-up</h3><p>Use the original challenge, complete the whole program, run tests and explain corrections in OneNote.</p>');
 for(const r of models){
  const d=pages.length+1;
  add("design",title(r,"Design")+'<h3>Scenario</h3><p>'+esc(r.c.story)+'</p><h3>Full challenge requirements</h3><ul class="req">'+r.variant.req.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul><h3>Plan your solution</h3><p>'+esc(r.f.plan)+'</p><div class="planning"></div>',r.id);
  const rows=Array.from({length:r.f.lines},(_,i)=>'<tr class="handwrite"><td>'+String(i+1).padStart(2,"0")+'</td><td></td></tr>').join("");
  add("code",title(r,"Code & Test")+'<p class="task-instruction"><b>Paper coding task:</b> '+esc(r.f.task)+'</p><table class="code" data-handwritten-lines="'+r.f.lines+'"><tbody>'+rows+'</tbody></table><h3>Predict the results</h3><p class="task-instruction">Use the full challenge requirements. Identify the test type and expected output or state change.</p>'+table(["Test data / operation","Test type","Expected result"],r.m.tests.slice(0,3).map(t=>[t.input,"",""]),"tests"),r.id);
  assignments.push({assignment:r.id,design:d,code:d+1});
 }
 add("back",'<h2>Review and improve</h2><p>Complete all requirements in the corresponding H446 CodeLab challenge. Check the expected results against actual results.</p><h3>What did you correct?</h3>'+Array.from({length:8},()=>'<div class="notes"></div>').join("")+'<p><a href="https://rhsccs.org/exercise/coding-lab/">Open CodeLab</a> · Select H446 and the matching challenge.</p>');
 if(pages.length!==total)throw Error("H446 page count mismatch");
 return {pages:total,assignments,review_only:true,html:'<!doctype html><html lang="en-GB"><meta charset="utf-8"><title>H446 '+label+' homework review</title><style>'+baseCSS+extraCSS+'</style><body>'+pages.join("\n")+'</body></html>'};
}
