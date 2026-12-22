const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
(async()=>{const browser=await chromium.launch({headless:true});fs.mkdirSync("qa-output/lesson-116-variants",{recursive:true});let count=0;try{
for(const [width,height] of [[1600,900],[1300,750],[924,728],[390,844]]){
 const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on("pageerror",e=>errors.push(e.message));const base="http://127.0.0.1:8765/lessons/h446/lesson-116/index.html";
 const snap=()=>page.evaluate(()=>({other:[...document.querySelectorAll("main>section:not(#you-do)")].map(n=>n.textContent),cards:[...document.querySelectorAll("#you-do .youdo-question")].map(n=>({prompt:n.querySelector(".youdo-question-prompt").innerHTML,solution:n.querySelector(".youdo-solution").innerHTML}))}));
 await page.goto(base+"#you-do",{waitUntil:"networkidle"});await page.evaluate(()=>Promise.all([window.H446OriginalYouDoReady,window.H446PlainBankReady]));const before=await snap();assert.equal(await page.locator(".assessment-variant-card").count(),0);
 await page.goto(base+"?assessment-variants=1#you-do",{waitUntil:"networkidle"});const ready=await page.evaluate(()=>window.H446AssessmentVariantsReady);assert.equal(ready?.id,"H446-116-YD-03",JSON.stringify(ready));const after=await snap();assert.deepEqual(after.other,before.other);assert.equal(ready.questions,3);assert.deepEqual(after.cards.map(c=>c.prompt),before.cards.map(c=>c.prompt));
 const card=page.locator('[data-assessment-question="H446-116-YD-03"]'),stepper=card.locator(".lesson-stepper"),prompt=card.locator(".youdo-question-prompt"),answer=card.locator(".youdo-solution");
 for(let q=1;q<=2;q++){
  const c=page.locator('[data-assessment-question="H446-116-YD-0'+q+'"]'),sol=c.locator(".youdo-solution"),step=c.locator(".lesson-stepper");
  for(let i=0;i<12&&!(await sol.isVisible());i++)await page.keyboard.press("PageDown");
  assert.ok(await sol.isVisible(),"Missing question "+q+" review");
  assert.equal(await step.getAttribute("data-variant-stage"),"0");
  await page.keyboard.press("PageDown");await page.waitForTimeout(120);
  assert.equal(await step.getAttribute("data-variant-stage"),"1");
  assert.ok(await step.locator(".rhs-feedback-answer").isVisible());
  assert.equal(await step.locator(".assessment-annotation-label").count(),6);
  await page.keyboard.press("PageDown");assert.equal(await step.getAttribute("data-variant-stage"),"2");
  assert.ok(await step.locator(".assessment-variant-scheme").isVisible());
  await page.keyboard.press("PageDown");
 }
 for(let i=0;i<12&&!(await answer.isVisible());i++)await page.keyboard.press("PageDown");
 assert.ok(await answer.isVisible(),"Target review not reached");assert.equal(await stepper.getAttribute("data-variant-stage"),"0");assert.equal(await stepper.locator(".rhs-feedback-model").count(),0);
 const geometry=await prompt.boundingBox(),promptText=await prompt.textContent();
 for(let stage=1;stage<=5;stage++){
  await page.keyboard.press("PageDown");await page.waitForFunction(s=>document.querySelector('[data-assessment-question="H446-116-YD-03"] .lesson-stepper')?.dataset.variantStage===String(s),stage);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(120);
  assert.deepEqual(await prompt.boundingBox(),geometry);assert.equal(await prompt.textContent(),promptText);
  const counts=await stepper.evaluate(n=>{const b=n.querySelector(".rhs-feedback-answer"),labels=[...n.querySelectorAll(".assessment-annotation-label")];return {ticks:labels.filter(x=>x.textContent==="✓").length,crosses:labels.filter(x=>x.textContent==="×").length,unresolved:Number(b.dataset.annotationUnresolved)}});
  assert.deepEqual([counts.ticks,counts.crosses,counts.unresolved],[[8,0,0],[8,0,0],[1,2,0],[4,0,0],[4,0,0]][stage-1],JSON.stringify({width,stage,counts}));
  assert.equal(await stepper.locator(".assessment-variant-scheme").isVisible(),stage===5);
  await page.screenshot({path:"qa-output/lesson-116-variants/"+width+"-"+stage+".png",fullPage:true});count++;
 }
 assert.equal(await stepper.locator(".assessment-variant-scheme p").textContent(),"MARK SCHEME / WORKED ANSWER Compile per module [2]; link/reference external dependency [2]; runtime loader requires compatible library [2]; mitigation packaging/version control [2].");
 await page.keyboard.press("PageUp");assert.equal(await stepper.getAttribute("data-variant-stage"),"4");if(width>700){await page.locator("#advance").click();}else{assert.equal(await page.locator("#advance").isVisible(),false);await page.keyboard.press("ArrowRight");}assert.equal(await stepper.getAttribute("data-variant-stage"),"5");await page.keyboard.press("PageDown");assert.ok(await page.locator("#vocabulary").evaluate(n=>n.classList.contains("active")));for(const q of [1,2,3]){await page.goto(base+"?assessment-variants=1&assessment-start="+q+"#you-do",{waitUntil:"networkidle"});const direct=await page.evaluate(()=>window.H446AssessmentVariantsReady);assert.equal(direct?.questions,3,JSON.stringify(direct));const c=page.locator('[data-assessment-question="H446-116-YD-0'+q+'"]');assert.equal(await c.locator(".lesson-stepper").getAttribute("data-variant-stage"),"1");assert.ok(await c.locator(".rhs-feedback-answer").isVisible());assert.equal(await c.locator(".assessment-annotation-label").count(),q===3?8:6);await page.screenshot({path:"qa-output/lesson-116-variants/direct-"+width+"-"+q+".png",fullPage:true});}assert.deepEqual(errors,[]);await page.close();
}
}finally{await browser.close();}assert.equal(count,20);console.log("Actual lesson 116: "+count+" reveal stages passed");
})().catch(e=>{console.error(e);process.exitCode=1});
