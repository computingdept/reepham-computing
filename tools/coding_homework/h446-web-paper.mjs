// H446 web development paper review: canonical prompts and provided code only.
import {paperWorkbookBaseCSS as baseCSS} from "./renderer.mjs";
import {academicYear,periods,scheduleChallenges,weekLabel} from "./calendar.mjs";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const webValidatedIds=Object.freeze(Array.from({length:16},(_,i)=>"WEB"+String(i+1).padStart(2,"0")));
export const webCandidateIds=Object.freeze(Array.from({length:16},(_,i)=>"WEB"+String(i+1).padStart(2,"0")).filter(id=>!webValidatedIds.includes(id)));
export const webCandidateGroups=Object.freeze(Array.from({length:Math.ceil(webCandidateIds.length/6)},(_,i)=>Object.freeze(webCandidateIds.slice(i*6,i*6+6))));
const css=".page[data-kind=cover] .reference-trace td,.page[data-kind=cover] .reference-trace th{height:auto;padding:.7mm 1mm;font-size:10pt;line-height:1.2}.page{padding:10mm 12mm 9mm;gap:2mm}.body{gap:2mm}.page[data-kind=code] .body{gap:2mm}.web-listing{border:1px solid #888;padding:1.5mm;margin:0;font:9.5pt/1.15 Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere}.question{font-size:11pt;line-height:1.25;margin:0}.part{border-top:1px solid #aaa;padding-top:1.5mm}.part h3{font-size:11pt;margin:0 0 1mm}.notes{height:8mm;border-bottom:1px dotted #555}.code tr.handwrite td{height:7.5mm}.page[data-kind=code] .part{break-inside:avoid}.reference-item pre{font-size:10pt}.page[data-kind=design] .part p{margin:0 0 1mm}";
const label={html:"HTML",css:"CSS",javascript:"JavaScript"};
const table=(heads,rows,cls="")=>'<table class="'+cls+'"><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(t=>'<td>'+esc(t)+'</td>').join("")+'</tr>').join("")+'</tbody></table>';
// Compact, intentional response budgets by question, rather than deriving visible space from model answers.
const budgets={"WEB01":[6,3],"WEB02":[8],"WEB03":[3],"WEB04":[2,3],"WEB05":[7],"WEB06":[7],"WEB07":[5,4],"WEB08":[2,2,2],"WEB09":[9],"WEB10":[9],"WEB11":[8],"WEB12":[9],"WEB13":[4,4,6],"WEB14":[3,7,4],"WEB15":[7,3],"WEB16":[4,5,5]};
const writing=n=>'<table class="code" data-handwritten-lines="'+n+'"><tbody>'+Array.from({length:n},(_,i)=>'<tr class="handwrite"><td>'+String(i+1).padStart(2,"0")+'</td><td></td></tr>').join("")+'</tbody></table>';
export async function renderH446Web(read,{selection=webValidatedIds.slice(0,6),calendar={period:"spring1",perWeek:1},release=false,expansionCandidates=false}={}){
 if(release)throw Error("Web paper preview is teacher review only");
 if(!Array.isArray(selection)||!selection.length||selection.length>24||new Set(selection).size!==selection.length||selection.some(id=>!webValidatedIds.includes(id)&&!(expansionCandidates&&webCandidateIds.includes(id))))throw Error("Unvalidated web homework selection");
 const bank=await read("web/h446-web-pilot.json");
 if(bank.curriculum!=="H446"||bank.language!=="web")throw Error("Wrong web bank");
 const rows=selection.map(id=>{const t=bank.tasks.find(t=>t.id===id),b=budgets[id];if(!t||!b||b.length!==t.parts.length||t.parts.some(p=>!label[p.language]||!p.prompt)||b.reduce((a,n)=>a+n,0)>14)throw Error("Invalid web task "+id);return {id,t,b};});
 const schedule=calendar?scheduleChallenges(selection,calendar):null,dates=new Map((schedule??[]).flatMap(w=>w.assignments.map(id=>[id,w])));
 const total=4+rows.length*2,pages=[],assignments=[];
 const add=(kind,body,id)=>{const n=pages.length+1;pages.push('<section class="page" data-kind="'+kind+'" data-page="'+n+'"'+(id?' data-assignment="'+esc(id)+'"':'')+'><div class="head"><b>SYNERGY COMPUTING / OCR H446</b><b>WEB · REVIEW DRAFT</b></div><div class="body">'+body+'</div><div class="foot"><span>rhsccs.org / CodeLab</span><span>'+n+' / '+total+'</span></div></section>');};
 const heading=(r,kind)=>'<div class="title"><div class="sub">'+(dates.has(r.id)?'Week '+dates.get(r.id).week+' · '+esc(weekLabel(dates.get(r.id)))+' · ':'')+esc(r.id)+' · '+kind+'</div><h2>'+esc(r.t.title)+'</h2></div>';
 add("cover",'<div class="front-title"><h1>A-level CodeLab</h1><h2>Web development · '+(calendar?esc(periods[calendar.period][0])+' '+academicYear:'Selected homework')+'</h2><p class="small"><b>TEACHER REVIEW DRAFT — NOT FOR DISTRIBUTION</b></p></div><div class="front-details"><span>Name:</span><span>Class:</span><span>Teacher:</span></div><div class="front-routine"><b>Paper first. Browser second.</b><p>Read the scenario and supplied code. Write HTML, CSS or JavaScript as required, predict the behaviour and then test online in CodeLab.</p></div><h2>Homework schedule</h2>'+table(["Teaching week","Challenge"],rows.map((r,i)=>[dates.has(r.id)?weekLabel(dates.get(r.id)):"Challenge "+(i+1),r.t.title]),"reference-trace"));
 const refs=[["HTML structure","<html>\n<head><title>Example</title></head>\n<body>...</body>\n</html>"],["HTML attributes","<a href=\"page.html\">Example</a>"],["CSS","selector {\n    property: value;\n}"],["JavaScript selection","if (condition) {\n    // action\n} else {\n    // other action\n}"],["JavaScript function","function double(n) {\n    return n * 2;\n}"]];
 add("syntax",'<h2>Web development quick reference</h2><p>HTML describes content and structure, CSS controls presentation and JavaScript controls behaviour.</p><div class="reference-grid">'+refs.map(([name,code])=>'<div class="reference-item"><h3>'+esc(name)+'</h3><pre>'+esc(code)+'</pre></div>').join("")+'</div>');
 add("testing-reference",'<h2>Test your webpage</h2><p>Check HTML nesting, required attributes, CSS selectors and property values. For JavaScript, trace variables and test normal, boundary and invalid values where relevant.</p>'+table(["Test","Expected behaviour"],[["Valid form input","Correct success output"],["Input at a permitted limit","Accepted if the limit is inclusive"],["Invalid input","Correct rejection output"]],"reference-trace")+'<p>Use the supplied CodeLab task to check the actual behaviour and improve your code.</p>');
 for(const r of rows){
  const d=pages.length+1;
  const parts=r.t.parts.map((p,i)=>{
   const supplied=[p.starter?["Starter code",p.starter]:null,p.fixture?["Supplied HTML",p.fixture]:null,p.reference?["Reference",p.reference]:null].filter(Boolean).map(([name,code])=>'<p class="small"><b>'+name+'</b></p><pre class="web-listing">'+esc(code)+'</pre>').join("");
   const context=p.language==="javascript"&&/message/.test(p.prompt)||p.id==="WEB10-a"?'<p class="small">The message element is already supplied as a JavaScript variable.</p>':"";
   return '<div class="part" data-part="'+esc(p.id)+'"><h3>('+String.fromCharCode(97+i)+') '+label[p.language]+' · '+p.marks+' marks</h3><p class="question">'+esc(p.prompt)+'</p>'+context+supplied+'</div>';
  }).join("");
  add("design",heading(r,"Read & plan")+parts+'<h3>Planning notes</h3><div class="notes"></div><div class="notes"></div>',r.id);
  const responses=r.t.parts.map((p,i)=>{
   const instruction=p.id==="WEB15-a"?"Write the seven missing expressions in order, using the numbered answer lines.":p.id==="WEB16-b"?"Write your CSS rule; multiple declarations may share a line.":p.id==="WEB16-c"?"Write your function; compact formatting is permitted.":"Write your answer using the question on the facing page.";
   return '<div class="part" data-part="'+esc(p.id)+'"><h3>('+String.fromCharCode(97+i)+') '+label[p.language]+' · '+p.marks+' marks</h3><p class="small">'+esc(instruction)+'</p>'+writing(r.b[i])+'</div>';
  }).join("");
  add("code",heading(r,"Write & check")+responses+'<p class="small">Check against the requested behaviour online. Record corrections in OneNote.</p>',r.id);
  assignments.push({assignment:r.id,design:d,code:d+1});
 }
 add("back",'<h2>Review and improve</h2><p>Open the matching H446 web development task. Test your written code in the relevant CodeLab HTML, CSS or JavaScript tab.</p><h3>What did you correct?</h3>'+Array.from({length:8},()=>'<div class="notes"></div>').join("")+'<p><a href="https://rhsccs.org/exercise/coding-lab/">Open CodeLab</a> · H446 Web</p>');
 if(pages.length!==total)throw Error("Web page count mismatch");
 return {pages:total,assignments,review_only:true,html:'<!doctype html><html lang="en-GB"><meta charset="utf-8"><title>H446 web homework review</title><style>'+baseCSS+css+'</style><body>'+pages.join("\n")+'</body></html>'};
}
