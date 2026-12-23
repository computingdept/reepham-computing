const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const data=JSON.parse(fs.readFileSync("data/database/assessment-response-variants.json","utf8"));
const models=JSON.parse(fs.readFileSync("data/database/original-model-answer-candidates.json","utf8")).records;
(async()=>{const {displayMarkScheme}=await import("../../assets/rhs-youdo/assessment-response-engine.mjs");const browser=await chromium.launch({headless:true});let count=0;const failures=[];
try{for(const lesson of [...new Set(data.bindings.filter(b=>b.layout==="registered_prose").map(b=>b.lesson_path.split("-").at(-1).replace("/","")))])for(const [width,height] of [[1600,900]]){
 const bindings=data.bindings.filter(b=>b.lesson_path==="/lessons/h446/lesson-"+lesson+"/").sort((a,b)=>a.question_index-b.question_index);
 const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
 try {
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
   count++;
  }
 }
 assert.deepEqual(errors,[]);console.log("PASS "+lesson);
 }catch(e){failures.push({lesson,error:String(e)});console.error("FAIL "+lesson+" "+String(e));}finally{await page.close();}
}}finally{await browser.close()}console.log(JSON.stringify({failures,count}));assert.deepEqual(failures,[]);assert.equal(count,2*data.bindings.filter(b=>new Set(data.bindings.filter(x=>x.layout==="registered_prose").map(x=>x.lesson_path)).has(b.lesson_path)).length);console.log("Registered model connections: "+count+" real lesson reveal checks passed");
})().catch(e=>{console.error(e);process.exitCode=1});
