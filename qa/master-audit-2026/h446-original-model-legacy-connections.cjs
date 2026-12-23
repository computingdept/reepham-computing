const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const data=JSON.parse(fs.readFileSync("data/database/assessment-response-variants.json","utf8"));
const models=JSON.parse(fs.readFileSync("data/database/original-model-answer-candidates.json","utf8")).records;
(async()=>{const {displayMarkScheme}=await import("../../assets/rhs-youdo/assessment-response-engine.mjs");const browser=await chromium.launch({headless:true});let count=0;const checkedCode=new Set();
const lessons=[...new Set([...data.bindings.filter(b=>b.layout==="credited_code").map(b=>b.lesson_path.split("-").at(-1).replace("/","")), "038","040","041","042","043","044","045","046","048","049","050","051","052","054","055","056","057","059","060","061","062","064","065","066","068","069","071"])];const expected=lessons.reduce((sum,lesson)=>sum+2*(["038","055","069"].includes(lesson)?3:1)*data.bindings.filter(b=>b.lesson_path==="/lessons/h446/lesson-"+lesson+"/").length,0);
try{for(const lesson of lessons)for(const [width,height] of (["038","055","069"].includes(lesson)?[[1600,900],[1300,750],[390,844]]:[[1600,900]])){
 const bindings=data.bindings.filter(b=>b.lesson_path==="/lessons/h446/lesson-"+lesson+"/").sort((a,b)=>a.question_index-b.question_index);
 const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
 const base="http://127.0.0.1:8765/lessons/h446/lesson-"+lesson+"/index.html";
 // Runtime command scopes are ephemeral identifiers, not authored markup.
 const snap=()=>page.evaluate(()=>{const stable=n=>{const clone=n.cloneNode(true);clone.querySelectorAll("mark.h446-youdo-command[data-rhsc-command-scope]").forEach(m=>m.removeAttribute("data-rhsc-command-scope"));return clone.innerHTML};return ({other:[...document.querySelectorAll("main>section:not(#you-do)")].map(n=>stable(n)),prompts:[...document.querySelectorAll("#you-do .youdo-question-prompt")].map(n=>stable(n)),rules:[...document.querySelectorAll("#you-do .youdo-solution")].map(n=>n.textContent),solutions:[...document.querySelectorAll("#you-do .youdo-solution")].map(n=>n.innerHTML)})});
 await page.goto(base+"#you-do",{waitUntil:"networkidle"});await page.evaluate(()=>Promise.all([window.H446OriginalYouDoReady,window.H446PlainBankReady]));const before=await snap();
 assert.equal(await page.locator(".assessment-variant-card").count(),0);
 await page.goto(base+"?assessment-variants=1#you-do",{waitUntil:"networkidle"});
 const ready=await page.evaluate(()=>window.H446AssessmentVariantsReady);
 assert.equal(ready?.connected?.length,bindings.length,JSON.stringify(ready));const after=await snap();assert.deepEqual(after.other,before.other);assert.deepEqual(after.prompts,before.prompts);
 for(let i=0;i<before.solutions.length;i++)if(!bindings.some(b=>b.question_index===i))assert.equal(after.solutions[i],before.solutions[i]);
 const cards=page.locator(".assessment-variant-card");assert.equal(await cards.count(),bindings.length);
 for(let i=0;i<bindings.length;i++){
  const b=bindings[i],m=models.find(r=>r.record_id===b.question_id),card=cards.nth(i),step=card.locator(".lesson-stepper"),prompt=card.locator(".youdo-question-prompt");
  const active=()=>step.evaluate(n=>!n.closest("[hidden]")&&n.closest("#you-do").classList.contains("active"));
  for(let n=0;n<40&&!(await active());n++)await page.keyboard.press("PageDown");
  assert.ok(await active(),"Answer stage not reached "+b.question_id);
  assert.equal(await step.getAttribute("data-variant-stage"),"0");
  const geometry=await prompt.boundingBox(),text=await prompt.textContent();
  for(let n=1;n<=2;n++){
   await page.keyboard.press("PageDown");await page.waitForFunction(({i,n})=>document.querySelectorAll(".assessment-variant-card .lesson-stepper")[i]?.dataset.variantStage===String(n),{i,n});
   await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(150);
   assert.deepEqual(await prompt.boundingBox(),geometry);assert.equal(await prompt.textContent(),text);
   assert.equal(await step.locator(".assessment-annotation-label").count(),Number(m.record.marks));
   assert.equal(await step.locator(".assessment-variant-scheme").isVisible(),n===2);
   if(n===2){const norm=s=>String(s).replace(/[\s;,.]/g,"");assert.equal(norm(await step.locator(".assessment-variant-scheme p").textContent()),norm(displayMarkScheme(m.record)));}
   if(b.layout==="credited_code"){checkedCode.add(b.question_id);const lines=step.locator(".rhs-feedback-code-line");assert.ok(await lines.count()>0);assert.ok(await lines.first().evaluate(n=>parseFloat(getComputedStyle(n).fontSize)>=20));assert.deepEqual(await lines.evaluateAll(ns=>ns.map(n=>n.textContent)),m.source_answer_code[0].split("\n"));assert.equal(await step.locator(".rhs-feedback-answer").getAttribute("data-annotation-unresolved"),"0");}
   count++;
  }
 }
 assert.deepEqual(errors,[]);await page.close();
}}finally{await browser.close()}assert.deepEqual([...checkedCode].sort(),data.bindings.filter(b=>b.layout==="credited_code").map(b=>b.question_id).sort());assert.equal(count,expected);console.log("Year 12 legacy connections: "+count+" real lesson reveal checks passed");
})().catch(e=>{console.error(e);process.exitCode=1});
