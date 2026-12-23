const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{const browser=await chromium.launch({headless:true});let count=0;
try{for(const [lesson,marks] of [["105",[6,8,6]],["108",[6,6,8]]])for(const [width,height] of [[1600,900],[1300,750],[390,844]]){
 const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
 const base="http://127.0.0.1:8765/lessons/h446/lesson-"+lesson+"/index.html";
 // Runtime command scopes are ephemeral identifiers, not authored markup.
 const snap=()=>page.evaluate(()=>{const stable=n=>{const clone=n.cloneNode(true);clone.querySelectorAll("mark.h446-youdo-command[data-rhsc-command-scope]").forEach(m=>m.removeAttribute("data-rhsc-command-scope"));return clone.innerHTML};return ({other:[...document.querySelectorAll("main>section:not(#you-do)")].map(n=>stable(n)),prompts:[...document.querySelectorAll("#you-do .youdo-question-prompt")].map(n=>stable(n)),rules:[...document.querySelectorAll("#you-do .youdo-solution")].map(n=>n.textContent)})});
 await page.goto(base+"#you-do",{waitUntil:"networkidle"});await page.evaluate(()=>Promise.all([window.H446OriginalYouDoReady,window.H446PlainBankReady]));const before=await snap();
 assert.equal(await page.locator(".assessment-variant-card").count(),0);
 await page.goto(base+"?assessment-variants=1#you-do",{waitUntil:"networkidle"});
 const ready=await page.evaluate(()=>window.H446AssessmentVariantsReady);
 assert.equal(ready?.connected?.length,3,JSON.stringify(ready));const after=await snap();assert.deepEqual(after.other,before.other);assert.deepEqual(after.prompts,before.prompts);
 const cards=page.locator(".assessment-variant-card");assert.equal(await cards.count(),3);
 for(let i=0;i<3;i++){
  const card=cards.nth(i),step=card.locator(".lesson-stepper"),prompt=card.locator(".youdo-question-prompt");
  const active=()=>step.evaluate(n=>!n.closest("[hidden]")&&n.closest("#you-do").classList.contains("active"));
  for(let n=0;n<15&&!(await active());n++)await page.keyboard.press("PageDown");
  assert.ok(await active(),"Answer stage not reached "+lesson+" Q"+(i+1));
  assert.equal(await step.getAttribute("data-variant-stage"),"0");
  const geometry=await prompt.boundingBox(),text=await prompt.textContent();
  for(let n=1;n<=2;n++){
   await page.keyboard.press("PageDown");await page.waitForFunction(({i,n})=>document.querySelectorAll(".assessment-variant-card .lesson-stepper")[i]?.dataset.variantStage===String(n),{i,n});
   await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(150);
   assert.deepEqual(await prompt.boundingBox(),geometry);assert.equal(await prompt.textContent(),text);
   assert.equal(await step.locator(".assessment-annotation-label").count(),marks[i]);
   assert.equal(await step.locator(".assessment-variant-scheme").isVisible(),n===2);
   if(n===2){const norm=s=>String(s).replace(/[\s;,.]/g,"");assert.equal(norm(await step.locator(".assessment-variant-scheme p").textContent()),norm(before.rules[i]));}
   count++;
  }
 }
 assert.deepEqual(errors,[]);await page.close();
}}finally{await browser.close()}assert.equal(count,36);console.log("Year 12 original-model batch: "+count+" real lesson reveal checks passed");
})().catch(e=>{console.error(e);process.exitCode=1});
