const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const configs=JSON.parse(fs.readFileSync("data/database/assessment-table-configs.json","utf8")).records;
(async()=>{const browser=await chromium.launch({headless:true});let count=0;
try{for(const c of configs)for(const [width,height] of [[1600,900],[1300,750],[390,844]]){
 const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
 const base="http://127.0.0.1:8765/lessons/h446/lesson-"+c.lesson+"/index.html";
 const snap=()=>page.evaluate(()=>({other:[...document.querySelectorAll("main>section:not(#you-do)")].map(n=>n.textContent),question:document.querySelector("#you-do .youdo-question-prompt").textContent}));
 await page.goto(base+"#you-do",{waitUntil:"networkidle"});const before=await snap();assert.equal(await page.locator(".assessment-variant-card").count(),0);
 await page.goto(base+"?assessment-variants=1#you-do",{waitUntil:"networkidle"});const ready=await page.evaluate(()=>window.H446TableAssessmentReady);assert.equal(ready?.id,c.id,JSON.stringify(ready));assert.deepEqual(await snap(),before);
 const card=page.locator(".assessment-variant-card"),step=card.locator(".lesson-stepper"),prompt=card.locator(".youdo-question-prompt");
 const active=()=>step.evaluate(n=>!n.closest("[hidden]")&&n.closest("#you-do").classList.contains("active"));
 for(let i=0;i<40&&!(await active());i++)await page.keyboard.press("PageDown");
 assert.ok(await active());assert.equal(await step.getAttribute("data-variant-stage"),"0");const geometry=await prompt.boundingBox();
 for(let n=1;n<=2;n++){
 await page.keyboard.press("PageDown");await page.waitForFunction(s=>document.querySelector(".assessment-variant-card .lesson-stepper")?.dataset.variantStage===String(s),n);
 await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(150);
 assert.deepEqual(await prompt.boundingBox(),geometry);
 assert.deepEqual(await step.locator("table tbody tr").evaluateAll(rs=>rs.map(r=>[...r.cells].map(c=>c.textContent.trim()))),c.rows);
 assert.equal(await step.locator(".assessment-annotation-label").count(),5);assert.equal(await step.locator(".assessment-table-body").getAttribute("data-annotation-unresolved"),"0");
 assert.equal(await step.locator(".assessment-variant-scheme").isVisible(),n===2);if(n===2)assert.equal(await step.locator(".assessment-variant-scheme p").textContent(),c.source_rule);count++;
 }
 assert.deepEqual(errors,[]);await page.close();
}}finally{await browser.close()}assert.equal(count,12);console.log("Table previews: "+count+" real lesson reveal checks passed");
})().catch(e=>{console.error(e);process.exitCode=1});
