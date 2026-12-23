const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
(async()=>{const b=await chromium.launch({headless:true});let count=0;fs.mkdirSync("qa-output/assessment-bank",{recursive:true});
try{for(const [course,lesson,global,id,promptSelector] of [["j277","141","AssessmentPEEPreview","RHS-J277-084",".rhs-bank-review-question"],["h446","270","AssessmentAOPreview","RHS-H446-014",".youdo-question-prompt"]]){
 for(const [width,height] of [[1600,900],[1300,750],[390,844]]){
 const page=await b.newPage({viewport:{width,height}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
 const url="http://127.0.0.1:8765/lessons/"+course+"/lesson-"+lesson+"/index.html";
 await page.goto(url+"#you-do",{waitUntil:"networkidle"});assert.equal(await page.locator(".assessment-variant-card").count(),0);
 await page.goto(url+"?assessment-variants=1#you-do",{waitUntil:"networkidle"});await page.waitForFunction(g=>!!window[g],global,{timeout:20000});
 assert.equal((await page.evaluate(g=>window[g],global)).id,id);
 const selector=course==="j277"?'.assessment-variant-card[data-assessment-question-id="RHS-J277-084"]':".assessment-variant-card";
 const card=page.locator(selector),step=card.locator(".lesson-stepper"),prompt=card.locator(promptSelector);
 // Stage zero has no visible children by design. Detect the active host,
 // not the zero-height stepper; otherwise the test advances one reveal too far.
 const active=()=>step.evaluate(n=>!n.closest("[hidden]")&&n.closest("#you-do").classList.contains("active"));
 for(let i=0;i<40&&!(await active());i++)await page.keyboard.press("PageDown");
 assert.ok(await active(),"Preview not reached");assert.equal(await step.getAttribute("data-variant-stage"),"0");
 const geometry=await prompt.boundingBox(),question=await prompt.textContent();
 for(let n=1;n<=5;n++){
 await page.keyboard.press("PageDown");await page.waitForFunction(({selector,n})=>document.querySelector(selector+" .lesson-stepper")?.dataset.variantStage===String(n),{selector,n});
 await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(120);
 assert.deepEqual(await prompt.boundingBox(),geometry);assert.equal(await prompt.textContent(),question);
 const labels=step.locator(".assessment-annotation-label");assert.ok(await labels.count()>0);assert.equal((await labels.allTextContents()).includes("×"),n===3);
 assert.equal(await step.locator(".assessment-variant-scheme").isVisible(),n===5);
 await page.screenshot({path:"qa-output/assessment-bank/"+course+"-"+width+"-"+n+".png",fullPage:true});count++;
 }
 await page.keyboard.press("PageUp");assert.equal(await step.getAttribute("data-variant-stage"),"4");assert.deepEqual(errors,[]);await page.close();
 }
}}finally{await b.close()}assert.equal(count,30);console.log("Actual mapped PEE and AO lessons: "+count+" reveal stages passed");
})().catch(e=>{console.error(e);process.exitCode=1});
