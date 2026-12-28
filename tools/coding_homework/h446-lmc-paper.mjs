// H446 LMC teacher-review paper adaptation. Only student-facing source fields are rendered.
import {paperWorkbookBaseCSS as baseCSS} from "./renderer.mjs";
import {academicYear,periods,scheduleChallenges,weekLabel} from "./calendar.mjs";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const lmcValidatedIds=Object.freeze(Array.from({length:40},(_,i)=>"h446-lmc-"+String(i+1).padStart(3,"0")));
export const lmcCandidateIds=Object.freeze(Array.from({length:40},(_,i)=>"h446-lmc-"+String(i+1).padStart(3,"0")).filter(id=>!lmcValidatedIds.includes(id)));
export const lmcCandidateGroups=Object.freeze(Array.from({length:Math.ceil(lmcCandidateIds.length/6)},(_,i)=>Object.freeze(lmcCandidateIds.slice(i*6,i*6+6))));
const css=".page[data-kind=cover] .reference-trace td,.page[data-kind=cover] .reference-trace th{height:auto;padding:.7mm 1mm;font-size:10pt;line-height:1.2}.page{padding:10mm 12mm 9mm;gap:2mm}.body{gap:2mm}.page[data-kind=code] .body{gap:2mm}.lmc-listing{border:1px solid #888;padding:2mm;margin:0;font:11pt/1.22 Consolas,monospace;white-space:pre-wrap}.notes{height:9mm;border-bottom:1px dotted #555}.plan-area{flex:1;border:1px solid #999;min-height:55mm}.question{white-space:pre-wrap;font-size:11pt;line-height:1.25;margin:0}.question-block{border-top:1px solid #aaa;padding-top:2mm}.question-block h3{font-size:12pt;margin:0 0 1mm}.code tr.handwrite td{height:7.5mm}.ref-table{font-size:10pt}.ref-table th{background:#eee;text-align:left}.ref-table th:first-child{width:25mm}.page[data-kind=code] .question-block{break-inside:avoid}";
const table=(heads,rows,cls="")=>'<table class="'+cls+'"><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(t=>'<td>'+esc(t)+'</td>').join("")+'</tr>').join("")+'</tbody></table>';
const writing=n=>'<table class="code" data-handwritten-lines="'+n+'"><tbody>'+Array.from({length:n},(_,i)=>'<tr class="handwrite"><td>'+String(i+1).padStart(2,"0")+'</td><td></td></tr>').join("")+'</tbody></table>';
export async function renderH446LMC(read,{selection=lmcValidatedIds.slice(0,6),calendar={period:"spring1",perWeek:1},release=false,expansionCandidates=false}={}){
 if(release)throw Error("LMC paper preview is teacher review only");
 if(!Array.isArray(selection)||!selection.length||selection.length>24||new Set(selection).size!==selection.length||selection.some(id=>!lmcValidatedIds.includes(id)&&!(expansionCandidates&&lmcCandidateIds.includes(id))))throw Error("Unvalidated LMC homework selection");
 const bank=await read("lmc/h446-lmc-pilot.json");
 if(bank.curriculum!=="h446"||bank.language!=="lmc")throw Error("Wrong LMC bank");
 const rows=selection.map(id=>{
  const t=bank.tasks.find(t=>t.id===id);
  if(!t||!t.exam?.parts?.length||!t.prompt)throw Error("Missing LMC mapping "+id);
  const purpose=t.exam.parts.some(p=>p.kind==="purpose");
  let listing=t.exam.givenCode??"",adapted=false;
  // Only the 18-line independent writing task needs an authored paper scaffold.
  if(id==="h446-lmc-017"){
   const source=t.answer.split("\n");
   if(source.length!==18||source[0]!=="INP"||source[11]!=="ORDERED LDA A")throw Error("Stale LMC scaffold "+id);
   const gaps=new Set([2,4,5,6,7,9,12,14]);
   let gap=0;listing=source.map((line,i)=>gaps.has(i+1)?"________ ("+(++gap)+")":line).join("\n");adapted=true;
  }
  const title=purpose?"Interpret the program":t.title;
  return {id,t,listing,adapted,title};
 });
 const schedule=calendar?scheduleChallenges(selection,calendar):null,dates=new Map((schedule??[]).flatMap(w=>w.assignments.map(id=>[id,w])));
 const total=4+rows.length*2,pages=[],assignments=[];
 const add=(kind,body,id)=>{const n=pages.length+1;pages.push('<section class="page" data-kind="'+kind+'" data-page="'+n+'"'+(id?' data-assignment="'+esc(id)+'"':'')+'><div class="head"><b>SYNERGY COMPUTING / OCR H446</b><b>LMC · REVIEW DRAFT</b></div><div class="body">'+body+'</div><div class="foot"><span>rhsccs.org / CodeLab</span><span>'+n+' / '+total+'</span></div></section>');};
 const heading=(r,kind)=>'<div class="title"><div class="sub">'+(dates.has(r.id)?'Week '+dates.get(r.id).week+' · '+esc(weekLabel(dates.get(r.id)))+' · ':'')+esc(r.id)+' · '+kind+'</div><h2>'+esc(r.title)+'</h2></div>';
 add("cover",'<div class="front-title"><h1>A-level CodeLab</h1><h2>LMC · '+(calendar?esc(periods[calendar.period][0])+' '+academicYear:'Selected homework')+'</h2><p class="small"><b>TEACHER REVIEW DRAFT — NOT FOR DISTRIBUTION</b></p></div><div class="front-details"><span>Name:</span><span>Class:</span><span>Teacher:</span></div><div class="front-routine"><b>Paper first. Simulator second.</b><p>Read the task and program, trace, complete, write or correct the instructions as required. Verify your work using the LMC simulator in CodeLab.</p></div><h2>Homework schedule</h2>'+table(["Teaching week","Challenge"],rows.map((r,i)=>[dates.has(r.id)?weekLabel(dates.get(r.id)):"Challenge "+(i+1),r.title]),"reference-trace"));
 add("syntax",'<h2>LMC instruction reference</h2>'+table(["Mnemonic","Purpose"],bank.instructionSet.map(k=>[k,bank.instructionReference[k]]),"ref-table")+'<p class="small">Labels identify memory locations. Follow the instruction set and task bounds.</p>');
 add("testing-reference",'<h2>Tracing an LMC program</h2><p>Record the accumulator, program counter, changes to memory and output after each executed instruction. Start a separate run for each supplied input set.</p>'+table(["Instruction","ACC","Memory change","Output"],[["INP (input 4)","4","",""],["ADD TWO","6","",""],["OUT","6","","6"],["HLT","6","",""]],"reference-trace")+'<p>TWO DAT 2 stores the constant 2. In the simulator, assemble and run your program, then compare the actual result with your paper prediction.</p><h3>Evidence</h3><p>Capture a screenshot of the simulator and record your explanation in OneNote. Simulator results are checked manually.</p>');
 for(const r of rows){
  const d=pages.length+1;
  add("design",heading(r,"Read & plan")+'<h3>Task</h3><p class="question">'+esc(r.t.prompt)+'</p>'+(r.listing?'<h3>Given program'+(r.adapted?' — paper scaffold':'')+'</h3><pre class="lmc-listing">'+esc(r.listing)+'</pre>':'<h3>Plan your program</h3><p>Identify inputs, data mailboxes, branches, output and termination.</p><div class="plan-area"></div>'),r.id);
  const blocks=r.t.exam.parts.map((p,i)=>{
   const kind=r.adapted&&p.kind==="write"?"complete":p.kind;
   const prompt=r.adapted&&p.kind==="write"?"Complete the eight numbered gaps in the given program. Then write the complete program independently in the simulator.":p.prompt;
   const n=kind==="write"?Math.min(14,Math.max(8,r.t.answer.split("\n").length)):kind==="complete"?(r.adapted?8:p.marks):0;
   const response=n?writing(n):Array.from({length:Math.max(2,Math.min(4,p.marks+1))},()=>'<div class="notes"></div>').join("");
   return '<div class="question-block" data-part="'+i+'"><h3>('+String.fromCharCode(97+i)+') '+(r.adapted?'Paper practice':p.marks+' mark'+(p.marks===1?'':'s'))+'</h3><p class="question">'+esc(prompt)+'</p>'+response+'</div>';
  }).join("");
  add("code",heading(r,"Answer & check")+blocks,r.id);
  assignments.push({assignment:r.id,design:d,code:d+1});
 }
 add("back",'<h2>Review and improve</h2><p>Open the matching H446 LMC task using its challenge ID. Assemble and run the program in the external simulator. Compare results and capture screenshot evidence.</p><h3>What did you correct?</h3>'+Array.from({length:8},()=>'<div class="notes"></div>').join("")+'<p><a href="https://rhsccs.org/exercise/coding-lab/">Open CodeLab</a> · H446 LMC</p>');
 if(pages.length!==total)throw Error("LMC page count mismatch");
 return {pages:total,assignments,review_only:true,html:'<!doctype html><html lang="en-GB"><meta charset="utf-8"><title>H446 LMC homework review</title><style>'+baseCSS+css+'</style><body>'+pages.join("\n")+'</body></html>'};
}
