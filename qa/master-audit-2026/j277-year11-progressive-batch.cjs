const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const data=JSON.parse(fs.readFileSync("data/database/assessment-response-variants.json","utf8")),selected=data.bindings.filter(b=>b.lesson_path.includes("/j277/")&&b.source==="exam_bank");
(async()=>{const {loadCanonicalResponse,responseIndex,displayMarkScheme}=await import("../../assets/rhs-youdo/assessment-response-engine.mjs");const index=responseIndex(data),read=p=>fs.readFileSync(p.replace(/^\//,""),"utf8");
const browser=await chromium.launch({headless:true});let count=0;const failures=[],seen=new Set();
try{for(const path of [...new Set(selected.map(b=>b.lesson_path))]){
 const expected=selected.filter(b=>b.lesson_path===path),lesson=path.match(/lesson-(\d+)/)[1],page=await browser.newPage({viewport:{width:1600,height:900}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
 try{
 const url="http://127.0.0.1:8765"+path+"index.html",ready=()=>page.waitForFunction(()=>document.querySelector("#you-do")?.dataset.rhsBankPreview==="true");
 const snap=()=>page.evaluate(()=>({other:[...document.querySelectorAll("main>section:not(#you-do)")].map(n=>n.textContent),code:[...document.querySelectorAll("#you-do .rhs-y-code-first,#you-do .rhs-y-code-check")].map(n=>n.textContent),questions:[...document.querySelectorAll("#you-do .rhs-bank-review-question")].map(n=>n.textContent),specialist:[...document.querySelectorAll("#you-do .rhs-flow-review,#you-do .rhs-trace-review")].map(n=>n.innerHTML)}));
 await page.goto(url+"#you-do",{waitUntil:"networkidle"});await ready();assert.equal(await page.locator(".assessment-variant-card").count(),0);const before=await snap();
 await page.goto(url+"?assessment-variants=1#you-do",{waitUntil:"networkidle"});await ready();assert.deepEqual(await snap(),before);
 const cards=page.locator("#you-do .assessment-variant-card");assert.equal(await cards.count(),expected.length);
 assert.deepEqual((await cards.evaluateAll(ns=>ns.map(n=>n.dataset.assessmentQuestionId))).sort(),expected.map(b=>b.question_id).sort());
 for(const card of await cards.all()){
 const id=await card.getAttribute("data-assessment-question-id"),loaded=await loadCanonicalResponse(index,id,read),step=card.locator(".lesson-stepper"),prompt=card.locator(".rhs-bank-review-question");
 const active=()=>step.evaluate(n=>!n.closest("[hidden]")&&n.closest("#you-do").classList.contains("active"));
 for(let i=0;i<60&&!(await active());i++)await page.keyboard.press("PageDown");assert.ok(await active(),"Answer stage not reached "+id);
 assert.equal(await step.getAttribute("data-variant-stage"),"0");const geometry=await prompt.boundingBox(),qtext=await prompt.textContent(),last=2+index.get(id).group.variants.length;
 for(let n=1;n<=last;n++){await page.keyboard.press("PageDown");await page.waitForFunction(({id,n})=>document.querySelector('[data-assessment-question-id="'+id+'"] .lesson-stepper')?.dataset.variantStage===String(n),{id,n});
 await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(120);
 assert.deepEqual(await prompt.boundingBox(),geometry);assert.equal(await prompt.textContent(),qtext);
 assert.ok(await step.locator(".assessment-annotation-label").count()>0);
 if(loaded.config.format&&n===1)assert.equal(await step.locator(".assessment-annotation-label").count(),Number(loaded.record.marks));
 assert.equal(await step.locator(".assessment-variant-scheme").isVisible(),n===last);
 if(n===last)assert.equal(await step.locator(".assessment-variant-scheme p").textContent(),displayMarkScheme(loaded.record));count++;
 }seen.add(path+id);
 }
 assert.deepEqual(errors,[]);console.log("PASS "+lesson+" ("+expected.length+" connections)");
 }catch(e){failures.push({lesson,error:String(e)});console.error("FAIL "+lesson+" "+String(e));}finally{await page.close()}
}}finally{await browser.close()}console.log(JSON.stringify({failures,count,verified:seen.size,expected:selected.length}));assert.deepEqual(failures,[]);assert.equal(seen.size,selected.length);
})().catch(e=>{console.error(e);process.exitCode=1});
