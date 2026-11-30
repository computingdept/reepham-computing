'use strict';
function backtracking(level,n){
 const l=["easy","medium","hard"].indexOf(level);
 const templates=[
  [["SAB##","##CD#","##E##","##FGX"],["SABC#","##D##","##EF#","##GHX"]],
  [["SABCD","##E##","##FGH","##I##","##JKX"],["SABCD#","##E###","##FG##","##H###","##IJKX"]],
  [["SABCD##","##E####","##FGHIJ","##K####","LMNOP##","##Q####","##RTUVX"],["SABCDEF","##G####","##HIJK#","##L####","MNOPQ##","##R####","##TUVWX"]]
 ];
 const raw=templates[l][n%2],width=raw[0].length,alphabet="ABCDEFGHIJKLMNOPQRTUVWYZ",shift=Math.floor(n/2)%alphabet.length;
 // Rotate anticlockwise so the first failed branch is upwards, matching Lesson 243.
 const grid=Array.from({length:width},(_,r)=>raw.map(row=>{
  const ch=row[width-1-r]||"#";
  return alphabet.includes(ch)?alphabet[(alphabet.indexOf(ch)+shift)%alphabet.length]:ch;
 }));
 const dirs=[[-1,0],[1,0],[0,1],[0,-1]],visited=new Set(),stack=[],events=[];
 let route=[];
 function solve(r,c){
  const cell=grid[r][c];stack.push(cell);events.push({type:"push",cell,path:stack.slice()});
  if(cell==="X"){route=stack.slice();return true;}
  visited.add(cell);
  for(const [dr,dc] of dirs){
   const nr=r+dr,nc=c+dc,v=grid[nr]?.[nc];
   if(v&&v!=="#"&&!visited.has(v)&&solve(nr,nc))return true;
  }
  stack.pop();events.push({type:"pop",cell,path:stack.slice()});return false;
 }
 const sr=grid.findIndex(row=>row.includes("S"));
 if(!solve(sr,grid[sr].indexOf("S")))throw Error("Maze has no solution");
 const fails=events.filter(e=>e.type==="pop"),first=fails[0],idx=events.findIndex(e=>e.type==="pop");
 const retry=events.slice(idx).find(e=>e.type==="push");
 if(!first||!retry)throw Error("Maze needs a failed branch");
 const fmt=a=>a.join(",");
 const labels=[],answers=[],options=[],steps=[];
 const add=(label,answer,opts)=>{labels.push(label);answers.push(String(answer));options.push(opts);};
 const ex=(a,b,c)=>steps.push([a,b,c]);
 const cells=grid.flat().filter(c=>c!=="#");
 add("First dead end (cell)",first.cell,cells.filter(c=>c!=="S"&&c!=="X"));
 add("Cell where the next alternative is tried",retry.path.at(-2),cells.filter(c=>c!=="X"));
 if(l>=1)add("Stack just after first failed call returns (bottom to top, comma-separated)",fmt(first.path));
 if(l===2){
  add("Cells returning false, in order (comma-separated)",fmt(fails.map(e=>e.cell)));
  add("Return value of solve(S)","true",["true","false"]);
 }
 add("Successful route only (S to X, comma-separated)",fmt(route));
 let run=[];
 for(const e of events){
  if(e.type==="push"){run.push(e.cell);continue;}
  if(run.length){ex("Explore",fmt(run),"Push calls for these cells in order; the current path is "+fmt([...e.path,e.cell])+".");run=[];}
  ex("Return false from "+e.cell,"Stack: "+fmt(e.path),"Pop the failed call; its caller resumes the direction loop.");
 }
 if(run.length)ex("Explore remaining route",fmt(run),"Try the remaining valid neighbours until the exit is reached.");
 ex("Solution found",fmt(route),"X returns true; each waiting call returns true in turn. The successful route excludes all failed branches.");
 const rules="S = start; X = exit; # = wall.\nMove only to open, unvisited adjacent cells.\nTry UP, DOWN, RIGHT, LEFT in that order.\nKeep failed cells marked visited.\nUse commas between cell labels, e.g. S,A,B.";
 const algorithm="\n\nfunction solve(cell)\n  if cell == X then\n    return true\n  endif\n  visited[cell] = true\n  for each neighbour in orderedNeighbours(cell)\n    if canVisit(neighbour) then\n      if solve(neighbour) then\n        return true\n      endif\n    endif\n  next neighbour\n  return false\nendfunction";
 return {prompt:l===0?"Find the exit by backtracking.":l===1?"Trace the maze and its recursive call stack.":"Trace the recursive backtracking algorithm.",code:grid.map(row=>row.join("  ")).join("\n")+"\n\n"+rules+(l===2?algorithm:""),labels,answers,options,steps,hint:"Follow the fixed direction order. At a dead end, return false, pop the call and resume the caller's remaining directions. Only the active path belongs on the stack.",model:steps.map(s=>s.join("\n")).join("\n\n")};
}
function make(focus,level,n){
 if(focus==="backtracking")return backtracking(level,n);
 const l=["easy","medium","hard"].indexOf(level),labels=[],answers=[],options=[],steps=[],add=(k,v,o)=>{labels.push(k);answers.push(String(v));options.push(o);},ex=(a,b,c)=>steps.push([a,b,c]);let prompt,code,headers,rows;
 if(focus==="abstraction"){
 const rate=2+n%4,cap=rate*4,hours=3+n%5;prompt="Apply and refine a simplified pricing model.";code=`Parking costs £${rate} per whole hour, capped at £${cap}. Negative hours are invalid.\nCustomer parks for ${hours} hours. Car colour and registration are not used for pricing.`;
 add("Uncapped fee (£)",rate*hours);add("Actual fee (£)",Math.min(rate*hours,cap));ex("Calculate",`${rate} × ${hours} = ${rate*hours}`,"Use relevant numerical inputs.");ex("Apply cap",String(Math.min(rate*hours,cap)),"MIN(uncapped fee, cap) implements the additional rule.");
 if(l>=1){add("Irrelevant detail for this price model","Car colour",["Car colour","Hours parked","Hourly rate"]);add("Precondition","Hours >= 0",["Hours >= 0","Hours < 0","Car must be blue"]);ex("Abstraction","Ignore irrelevant details","The model retains the inputs and rules necessary for the output.");}if(l===2){add("Fee at 5 hours",cap);ex("Test cap",String(cap),"A value above the threshold still produces the maximum fee.");}
 }else if(focus==="procedural"){
 const tasks=["Validate member","Check available places","Reserve place","Send confirmation"];prompt="Order the subtasks for a successful booking.";code="A booking may proceed only if the member is valid and a place is available. The system requires validation before checking places. Confirm only after reservation succeeds.";
 tasks.forEach((x,i)=>{let opts=tasks.slice((n+i)%4).concat(tasks.slice(0,(n+i)%4));add("Step "+(i+1),x,opts);ex("Step "+(i+1),x,"Each later operation depends on the required earlier checks.");});
 if(l>=1)add("If reservation fails","Do not send a success confirmation",["Do not send a success confirmation","Confirm anyway","Ignore the failure"]);if(l===2)add("Benefit of independent named modules","Test and reuse individual subtasks",["Test and reuse individual subtasks","Remove all dependencies","Guarantee zero bugs"]);
 }else if(focus==="concurrency"){
 const a=3+n%5,b=2+n%4,c=1+n%6,dependent=l>=1;prompt="Calculate ideal sequential and concurrent completion times.";code=`Task A takes ${a}s; task B takes ${b}s.${dependent?` Task C takes ${c}s and depends on BOTH A and B.`:""}\nA and B are independent. Two cores available, no overhead, and each task uses one core.`;
 add("Sequential completion (seconds)",a+b+(dependent?c:0));add("Ideal concurrent completion (seconds)",Math.max(a,b)+(dependent?c:0));ex("Sequential",String(a+b+(dependent?c:0)),"Add all durations.");ex("Concurrent",String(Math.max(a,b)+(dependent?c:0)),"A and B overlap; a dependent C waits for both.");
 if(l>=1)add("Earliest start of C (seconds)",Math.max(a,b));if(l===2){add("Time saved (seconds)",Math.min(a,b));ex("Critical path",String(Math.max(a,b)+c),"The slower independent task followed by C limits ideal completion.");}
 }else if(focus==="methods"){
 const cases=[["Split a large system into independently testable subtasks","Decomposition","Break a problem into manageable parts."],["Split a sorted search range into halves repeatedly","Divide and conquer","Reduce a problem into smaller instances."],["Use a quick estimate to guide search without guaranteeing the best answer","Heuristic","A rule of thumb can trade accuracy for speed."],["Cache an expensive result for a fixed period","Caching","Reuse a result; consider staleness."],["Undo an unsuccessful choice and try another branch","Backtracking","Explore alternatives when a choice fails."]];
 const selected=Array.from({length:l+1},(_,i)=>cases[(n+i)%5]);prompt="Identify the computational method.";code=selected.map((x,i)=>`${i+1}. ${x[0]}`).join("\n\n");selected.forEach((x,i)=>{add("Scenario "+(i+1),x[1],cases.map(v=>v[1]));ex("Scenario "+(i+1),x[1],x[2]);});
 if(l===2){add("Does a heuristic always guarantee the optimum?","No",["Yes","No"]);ex("Limitation","No general guarantee","The choice of heuristic and algorithm matters.");}
 }else if(focus==="data"){
 const v=[30+n%10,34+n%10,38+n%10,82+n%10],mean=v.reduce((a,b)=>a+b,0)/4,median=(v[1]+v[2])/2;prompt="Summarise data and identify the influence of an outlier.";code=`Scores: ${v.join(", ")}. Values are already sorted.`;
 add("Mean",mean);add("Median",median);ex("Mean",`${v.join(" + ")} divided by 4 = ${mean}`,"Use all values.");ex("Median",String(median),"Average the middle two sorted values.");if(l>=1){add("Measure less affected by this high outlier","Median",["Mean","Median"]);ex("Outlier","Median","The mean is pulled towards the extreme value.");}if(l===2){add("Suitable chart for showing relationship between two numeric variables","Scatter plot",["Scatter plot","Pie chart","Single bar"]);ex("Visualisation","Scatter plot","Plot paired numerical values to inspect association; correlation alone does not prove causation.");}
 }else throw Error("Focus");
 return {prompt,code,headers,rows,labels,answers,options,steps,hint:"Identify inputs, constraints, dependencies and the required output before selecting a method.",model:steps.map(s=>s.join("\n")).join("\n\n")};
}
function mount(){
 const $=id=>document.getElementById(id),el=(tag,cls,t)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=t;return e;};
 const topics={"abstraction":"Abstraction & preconditions","procedural":"Procedural thinking","concurrency":"Concurrent thinking","methods":"Computational methods","backtracking":"Backtracking","data":"Data mining & visualisation"};
 const params=new URLSearchParams(location.search);let focus=Object.hasOwn(topics,params.get("focus"))?params.get("focus"):"abstraction",level=["easy","medium","hard"].includes(params.get("level"))?params.get("level"):"easy",n=0,question,step=0,example;
 const select=$("focus");Object.entries(topics).forEach(([v,t])=>{let o=el("option","",t);o.value=v;select.append(o);});select.value=focus;
 const levels=[...document.querySelectorAll("[data-level]")],normal=v=>String(v).trim().replace(/\s+/g," ").replace(/\s*([,=;])\s*/g,"$1");
 function table(rows,headers){const t=el("table","trace-table"),head=el("tr");headers.forEach(s=>head.append(el("th","",s)));t.append(head);rows.forEach(r=>{const tr=el("tr");r.forEach(s=>tr.append(el("td","",s)));t.append(tr);});return t;}
 function render(){question=make(focus,level,n);$("question-number").textContent="Question "+(n+1);$("prompt").textContent=question.prompt;$("instruction").textContent="Work through the given example before checking."; $("visual").replaceChildren(el("div","data-label","GIVEN EXAMPLE"),el("pre","review-code",question.code));if(question.rows)$("visual").append(table(question.rows,question.headers));$("entry").replaceChildren();question.labels.forEach((t,i)=>{let w=el("label","review-field"),opts=question.options?.[i],input=el(opts?"select":"input");if(opts){let blank=el("option","","Choose…");blank.value="";input.append(blank);opts.forEach(s=>input.append(el("option","",s)));}else{input.type="text";input.autocomplete="off";input.spellcheck=false;}w.append(el("span","",t),input);$("entry").append(w);});$("feedback").textContent="";$("explainer").hidden=true;$("hint").textContent="Show hint";levels.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.level===level)));}
 function openDemo(){example=make(focus,level,n+1,true);step=0;$("activity").hidden=true;$("demo").hidden=false;$("demo-title").textContent=topics[focus]+" · Demo";$("demo-prompt").textContent="Worked example · "+example.prompt;$("demo-code").textContent=example.code;$("demo-table").replaceChildren();if(example.rows)$("demo-table").append(table(example.rows,example.headers));draw();}
 function draw(){if(example.rows)$("demo-table").replaceChildren(table(step>=example.steps.length&&example.resultRows?example.resultRows:example.rows,example.headers));$("demo-steps").replaceChildren();example.steps.forEach((s,i)=>{let item=el("li",i<step?"shown":"pending");item.append(el("span","num",String(i+1).padStart(2,"0")),el("strong","",i<step?s[0]:"Step "+(i+1)));if(i<step)item.append(el("code","",s[1]),el("p","",s[2]));$("demo-steps").append(item);});$("demo-step").disabled=step>=example.steps.length;$("demo-step").textContent=$("demo-step").disabled?"✓ Example complete":"⏭ Next step";}
 function back(){$("demo").hidden=true;$("activity").hidden=false;}
 function reset(){back();n=0;render();}
 select.onchange=()=>{focus=select.value;reset();};levels.forEach(b=>b.onclick=()=>{level=b.dataset.level;reset();});
 $("check").onclick=()=>{let inputs=[...$("entry").querySelectorAll("input,select")],correct=inputs.map((e,i)=>normal(e.value).toLowerCase()===normal(question.answers[i]).toLowerCase());inputs.forEach((e,i)=>{e.style.borderColor=correct[i]?"#23754c":"#ad5949";});$("feedback").className="feedback "+(correct.every(Boolean)?"good":"bad");$("feedback").textContent=correct.every(Boolean)?"Correct — well done.":`${correct.filter(Boolean).length} of ${correct.length} correct. Check the highlighted answers.`;};
 $("hint").onclick=()=>{$("explainer").hidden=false;$("explainer").textContent=question.hint;};
 $("model").onclick=()=>{$("explainer").hidden=false;$("explainer").textContent=question.model;};
 $("next").onclick=()=>{n++;render();};$("demo-launch").onclick=openDemo;$("demo-back").onclick=back;$("demo-step").onclick=()=>{step++;draw();};$("demo-reset").onclick=()=>{step=0;draw();};render();
}
if(typeof module==='object'&&module.exports){module.exports={make};}else{mount();}
