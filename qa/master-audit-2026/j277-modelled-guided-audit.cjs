"use strict";
// Read-only audit of the real rendered lesson phases, not legacy fallback fields.
const fs=require("node:fs");
const {chromium}=require("playwright");
const crypto=require("node:crypto");
const origin=process.env.QA_ORIGIN||"http://127.0.0.1:8765";
const shard=Number(process.env.QA_SHARD||0), shards=Number(process.env.QA_SHARDS||1);
const csvParse=s=>{
  const rows=[];let row=[],field="",quoted=false;
  for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(quoted&&s[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}else if(!quoted&&(c===","||c==="\n")){row.push(field);field="";if(c==="\n"){rows.push(row);row=[];}}else if(c!=="\r"||quoted)field+=c;}
  if(row.length||field)rows.push([...row,field]);if(quoted)throw Error("Unclosed CSV field");
  const header=rows.shift();return rows.filter(r=>r.length===header.length).map(r=>Object.fromEntries(header.map((k,i)=>[k,r[i]])));
};
const read=n=>csvParse(fs.readFileSync("data/database/"+n+".csv","utf8")).filter(r=>r.course==="J277");
const requested=new Set((process.env.QA_LESSONS||"").split(",").map(s=>s.trim()).filter(Boolean));
const manifest=read("lessons").filter(r=>!requested.size||requested.has(r.lesson_id)), objectives=read("objectives"), vocabulary=read("vocabulary"), teaching=read("new_learning");
const group=(rows,id)=>rows.filter(r=>r.lesson_id===id);
const clean=s=>String(s||"").replace(/\s+/g," ").trim();
const norm=s=>clean(s).toLowerCase().replace(/\[\d+(?: marks?)?\]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const same=(a,b)=>norm(a).length>=25&&norm(a)===norm(b);
const listPattern=/\[\s*-?\d+(?:\s*,\s*-?\d+)+\s*\]/g;
const arrays=s=>[...String(s||"").matchAll(listPattern)].map(m=>m[0].replace(/\s/g,""));
const exactLong=(a,b)=>{const x=norm(a),y=norm(b);return x.length>=55&&y.length>=55&&(x===y||x.includes(y)||y.includes(x));};
const codeNorm=s=>String(s||"").replace(/\s+/g," ").trim();
const dialect=s=>/\b(?:Console\.WriteLine|Console\.ReadLine|def\s+\w+\s*\(|elif\s+|System\.out\.println|public\s+static\s+void)\b/.test(s);
const records=[];
async function audit(browser,lesson){
 const id=lesson.lesson_id,os=group(objectives,id),vs=group(vocabulary,id),ns=group(teaching,id);
 const record={id,title:lesson.hub_title,spec:lesson.hub_spec_ref,route:lesson.route_status,objectives:os,vocabulary:vs,newLearningIndex:ns,issues:[],evidence:[]};
 const flag=(kind,detail)=>record.issues.push({kind,detail});
 if(ns.some(r=>r.status==="protected_guided")||lesson.route_status==="protected_guided"||lesson.route_status==="guided"){
   record.classification="protected";records.push(record);return;
 }
 const ctx=await browser.newContext({viewport:{width:1920,height:1080}});
 const page=await ctx.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 try{
  await page.goto(origin+"/lessons/j277/lesson-"+id+"/index.html",{waitUntil:"domcontentloaded",timeout:25000});
  await page.waitForFunction(()=>!!document.querySelector("#i-do")&&!!document.querySelector("#we-do")&&!!document.querySelector("#advance"),null,{timeout:15000});
  // document.write rebuilds the page; the phase DOM can exist before the skill script runs.
  await page.waitForFunction(()=>document.readyState==="complete",null,{timeout:15000});
  const rendered=await page.evaluate(()=>{
   const text=(el)=>{if(!el)return "";const c=el.cloneNode(true);c.querySelectorAll("script,style,svg,.phase-tag,.ido-step-label,.wedo-step-label,.nl-stage-label,.nl-stage-count,.ido-example-count,.wedo-example-count,button").forEach(n=>n.remove());return c.textContent.replace(/\s+/g," ").trim();};
   const code=el=>Array.from(el?.querySelectorAll("[data-authored-trace-source],pre code,pre:not(:has(code))")||[]).filter(n=>n.hasAttribute("data-authored-trace-source")||!n.closest("[data-authored-trace-source]")).map(n=>{
     if(n.hasAttribute("data-authored-trace-source"))return n.getAttribute("data-authored-trace-source").trim();
     // The practical ERL grid uses one block per source line, not literal
     // newline text nodes. Capture each line separately to retain indentation.
     const lines=n.closest("#i-do,#we-do")?Array.from(n.querySelectorAll(".nl-erl-line")):[];
     return lines.length?lines.map(line=>line.textContent).join("\n").trimEnd():n.textContent.trim();
   }).filter(Boolean);
   const svg=el=>Array.from(el?.querySelectorAll("svg")||[]).map(n=>({label:n.getAttribute("aria-label")||"",text:Array.from(n.querySelectorAll("text")).map(x=>x.textContent.trim()).join(" | ")}));
   const phase=(id,example,ref,step)=>{const root=document.getElementById(id);const ex=Array.from(root.querySelectorAll(example));return {classes:root.className,skill:root.dataset.skillPilot||"",examples:(ex.length?ex:[root]).map(e=>{const q=e.querySelector(ref);const stages=Array.from(e.querySelectorAll(step));return {question:text(q||e),heading:q?.querySelector("h2,h3")?.textContent.trim()||"",referenceCode:code(q),referenceSvg:svg(q),steps:stages.map(s=>({text:text(s),code:code(s),svg:svg(s)})),skills:!!e.querySelector("iframe")||e.classList.contains("skill-wedo-example")};})};};
   const nl=document.getElementById("new-learning");
   return {iDo:phase("i-do",".ido-example",".ido-reference",".ido-step"),weDo:phase("we-do",".wedo-example",".wedo-reference",".wedo-step"),newLearning:{text:text(nl),stages:Array.from(nl?.querySelectorAll(".nl-stage")||[]).map(text),code:code(nl),svg:svg(nl)}};
  });
  record.rendered=rendered;
  const models=rendered.iDo.examples,guided=rendered.weDo.examples;
  if(models.length!==1)flag("model_count","I Do contains "+models.length+" authored examples; inspect legitimate exceptions.");
  if(!guided.length)flag("missing_guided","No We Do example extracted.");
  for(const [phase,examples] of [["I Do",models],["We Do",guided]])for(const [i,e] of examples.entries()){
    if(!e.question)flag("missing_prompt",phase+" example "+(i+1));
    if(!e.steps.length&&!e.skills)flag("missing_steps",phase+" example "+(i+1)+"; inspect alternative presentation.");
    for(const c of e.referenceCode.concat(e.steps.flatMap(s=>s.code)))if(dialect(c))flag("language_review",phase+" example "+(i+1)+": "+c.slice(0,170));
  }
  for(const m of models)for(const [i,w] of guided.entries()){
    if(same(m.question,w.question)||same(m.heading,w.heading))flag("identical_prompt","I Do / We Do "+(i+1)+": "+w.heading);
    const ma=arrays(m.question),wa=arrays(w.question);const shared=ma.filter(a=>wa.includes(a)).filter(a=>!((id==="067"&&a==="[2,3]")||(id==="068"&&a==="[2,2]")));if(shared.length)flag("shared_question_data","I Do / We Do "+(i+1)+": "+shared.join("; "));
    const mc=m.steps.at(-1)?.code.at(-1),wc=w.steps.at(-1)?.code.at(-1);
    if(mc&&wc&&mc.length>=35&&codeNorm(mc)===codeNorm(wc))flag("identical_final_code","I Do / We Do "+(i+1)+" have the same final code; assess whether intentional.");
  }
  for(const [phase,exs] of [["I Do",models],["We Do",guided]])for(const [i,e] of exs.entries()){
    if(rendered.newLearning.stages.some(s=>exactLong(e.question,s)||exactLong(e.heading,s)))flag("new_learning_prompt_overlap",phase+" "+(i+1)+": "+e.heading);
    const final=e.steps.at(-1)?.code.at(-1);if(final&&final.length>=35&&rendered.newLearning.code.some(c=>codeNorm(c)===codeNorm(final)))flag("new_learning_code_overlap",phase+" "+(i+1)+" repeats a New Learning code example; check instructional intent.");
    const a=arrays(e.question);if(a.some(x=>arrays(rendered.newLearning.text).includes(x)))flag("new_learning_shared_data",phase+" "+(i+1)+": "+a.filter(x=>arrays(rendered.newLearning.text).includes(x)).join("; "));
  }
  // Regression assertions for confirmed, narrowly scoped December corrections.
  const content=e=>[e.question,e.heading,...e.referenceCode,...e.referenceSvg.map(v=>v.text),...e.steps.flatMap(t=>[t.text,...t.code,...t.svg.map(v=>v.text)])].join("\n");
  const expect=(ok,detail)=>{if(!ok)flag("correction_regression",detail);};
  if(id==="001"){
    const q=guided.find(e=>e.question.includes("169"));
    expect(q&&content(q).includes("10101001"),"Guided 169 conversion missing or incorrect");
    expect(!guided.some(e=>e.question.includes("Convert 154 to")),"Old duplicate 154 guided question still present");
  }
  if(id==="115"){
    expect(models.length===1&&models[0].question.includes("pupils[1,2]"),"Revised indexed model prompt missing");
    expect(models.some(e=>e.steps.some(t=>t.text.includes("pupils[1,2] is '43'"))),"Revised model answer missing");
    expect(models.some(e=>e.referenceSvg.some(v=>v.text.includes('pupils[1,2] = "43"'))),"Revised final table artwork missing");
    expect(guided.some(e=>e.question.includes("pupils[2,1]")),"Existing guided example lost");
  }
  if(id==="056"||id==="060"){
    const q=guided.find(e=>e.question.includes(id==="056"?"nested IF":"nested loop"));
    const c=q?.steps.at(-1)?.code.at(-1)||"";
    expect(!!q,"New nested construct guided prompt missing");
    expect(id==="056"?/if age >= 12 then\s+if member then/.test(c)&&/endif\s+else\s+print\("Too young"\)\s+endif/.test(c):/for team = 1 to 2\s+for game = 1 to 3/.test(c)&&/next game\s+next team\s+print\(count\)/.test(c),"Nested construct final code missing or structurally inconsistent");
  }
  if(id==="059"){
    expect(models.some(e=>e.steps.some(t=>t.code.some(c=>c.includes("Line | points | Output")))),"Practical selection trace missing");
    expect(guided.some(e=>e.steps.some(t=>t.code.some(c=>c.includes("Line | i | total | Output")))),"Practical guided loop trace missing");
  }
  if(id==="063"||id==="065"){
    const q=guided.find(e=>e.question.includes(id==="063"?"Robotics":"6, 2, 8, 5"));
    const c=q?.steps.at(-1)?.code.at(-1)||"";
    expect(!!q&&c.includes(id==="063"?"print(club.length)":"loans[1] = 4"),"Practical guided model missing or overridden");
  }
  const newGuided={"054":["isOpen AND NOT isFull","print(\"Book\")"],"064":["code.length != 6","print(\"Accepted\")"],"070":["procedure badge(name)","badge(\"Noor\")"],"072":["file.writeLine(\"Blue 8\")","file.close()"],"075":["username == savedUser AND password == savedPassword","print(\"Rejected\")"]};
  if(newGuided[id]){
    expect(guided.some(e=>{const c=e.steps.at(-1)?.code.at(-1)||"";return newGuided[id].every(t=>c.includes(t));}),"New practical guided model missing or overridden");
  }
  if(id==="066"){
    expect(models.some(e=>e.question.includes("6, 3, 8, 5, 2")&&content(e).includes("final total")||e.question.includes("6, 3, 8, 5, 2")&&content(e).includes("total is 24")),"Distinct array traversal model or total missing");
    const q=guided.find(e=>e.question.includes("Four daily temperatures"));
    const c=q?.steps.at(-1)?.code.at(-1)||"";
    expect(c.includes("temperatures[1] = 19")&&c.includes("total = total + temperatures[i]")&&c.includes("print(total / 4)")&&content(q).includes("Expected output: 16"),"Guided array update/average missing or overridden");
  }
  const restoredGuided={"019":[["sport = input(\"Favourite sport?\")","print(sport)"],["book = input(\"Book title?\")","print(book)"],["team = input(\"Team?\")","colour = input(\"House colour?\")","print(team)","print(colour)"]],"051":[["total = unitPrice * books","print(total)"],["cost = price * quantity","print(cost)"]],"052":[["sessions = sessions + 1","print(sessions)"],["rehearsals = rehearsals + 2","print(rehearsals)"]],"055":[["if age < 16 then","fee = 4","fee = 9","print(fee)"],["if age < 18 then","cost = 5","cost = 11","print(cost)"]]};
  if(restoredGuided[id]){
    for(const tokens of restoredGuided[id]) expect(guided.some(e=>{const c=e.steps.at(-1)?.code.at(-1)||"";return tokens.every(t=>c.includes(t));}),"Restored authored guided example missing: "+tokens[0]);
  }
  const revisedYear11Guided={"128":["values[3] = 6","if values[i] > 5 then","print(count)"],"131":["for i = 1 to 5","print(i)"],"150":["for i = 1 to 5","mark = int(input","if mark >= 50 then","print(passCount)"],"160":["array marks = [40, 65, 50, 32, 80]","for i = 0 to 4","if marks[i] >= 50 then","print(passCount)"],"162":["if attempts >= 3 then","print(\"Locked\")"]};
  if(revisedYear11Guided[id]) expect(guided.some(e=>{const c=e.steps.at(-1)?.code.at(-1)||"";return revisedYear11Guided[id].every(t=>c.includes(t));}),"Year 11 practical guided code missing");
  const additionalGuided={"117":["file.writeLine(\"Ada,72\")","file.writeLine(\"Mia,81\")","file.close()"],"119":["roll = random(1,6)","wins = wins + 1","print(wins)"],"122":["username == savedUser AND password == savedPassword","print(\"Rejected\")"],"067":["grid[0,1] = 6","grid[1,2] = grid[0,1] + 2","print(grid[1,2])"],"069":["function fare(distance)","return 3 + distance * 2","print(cost)"],"074":["random(2,5)","if number == 5 then"],"080":["total = total + 2","print(total)"]};
  if(additionalGuided[id]) expect(guided.some(e=>{const c=e.steps.at(-1)?.code.at(-1)||"";return additionalGuided[id].every(t=>c.includes(t));}),"Additional practical guided example missing");
  const retainedWritingTasks={"020":["merits = merits + 4","seats = seats - 2","total = price * quantity"],"053":["cost = hours * 7 + 5","bill = days * 3 + 4"],"057":["total = total + 3","total = total + 2"],"058":["while house < 1 OR house > 4","while level < 1 OR level > 3"],"068":["members[1,1] = \"Blue\"","pupils[1,1] = \"Gold\""]};
  if(retainedWritingTasks[id]) for(const token of retainedWritingTasks[id]) expect(guided.some(e=>e.steps.some(s=>s.code.some(c=>c.includes(token)))),"Authored guided writing task missing: "+token);
  // Prevent non-string authored answer objects appearing as text in classroom reveals.
  for(const [phase,exs] of [["I Do",models],["We Do",guided]])for(const e of exs) expect(!e.steps.some(s=>s.text.includes("[object Object]")),"Unrendered answer object in "+phase);
  if(id==="106") expect(guided.some(e=>e.question.includes("105, then 60")&&e.steps.some(s=>s.text.includes("60 is within"))),"Independent guided flowchart trace missing");
  if(id==="107") expect(guided.some(e=>e.question.includes("print(total)")&&e.question.includes("total=total+2")),"Guided trace print instruction missing");
  // Actual entry-state checks: a code/answer leak must be assessed in context, not inferred from hidden DOM.
  for(const phase of ["i-do","we-do"]){
   await page.locator('.phase-nav [data-page="'+phase+'"]').evaluate(el=>el.click());
   await page.waitForFunction(p=>document.querySelector("section.page.active")?.id===p,phase,{timeout:6000});
   const state=await page.evaluate(p=>{const root=document.getElementById(p);const visible=e=>!!e&&!e.closest("[hidden]")&&getComputedStyle(e).display!=="none"&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0;
    return {phase:p,visibleExamples:Array.from(root.querySelectorAll(p==="i-do"?".ido-example":".wedo-example")).filter(visible).length,visibleSteps:Array.from(root.querySelectorAll(p==="i-do"?".ido-step":".wedo-step")).filter(visible).map(e=>e.textContent.trim().slice(0,250)),width:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth,visualErrors:Array.from(root.querySelectorAll(".j277-visual-error")).filter(visible).map(e=>e.textContent.trim())};},phase);
   record.evidence.push(state);if(state.visibleExamples>1)flag("multiple_visible_examples",phase);
   if(state.width>state.viewport+3)flag("horizontal_overflow",phase);
   if(state.visualErrors.length)flag("diagram_error",phase+": "+state.visualErrors.join("; "));
  }
  if(errors.length)flag("browser_error",errors.join("; "));
  record.classification=record.issues.length?"review_candidate":"no_automated_flag";
 }catch(e){flag("extraction_error",e.message);record.classification="source_review_required";}
 finally{await ctx.close();}
 records.push(record);
 console.log("MODEL_GUIDED "+id+" "+record.classification+" "+JSON.stringify(record.issues));
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 try{for(const [i,l] of manifest.entries())if(i%shards===shard)await audit(browser,l);}
 finally{await browser.close();}
 const counts={};for(const r of records)counts[r.classification]=(counts[r.classification]||0)+1;
 fs.mkdirSync("qa-output",{recursive:true});
 fs.writeFileSync("qa-output/j277-modelled-guided-"+(requested.size?"targeted-":"")+shard+".json",JSON.stringify({shard,shards,counts,records},null,2));
 console.log("MODEL_GUIDED_SUMMARY "+JSON.stringify({shard,count:records.length,counts}));
})().catch(e=>{console.error(e);process.exitCode=1;});
