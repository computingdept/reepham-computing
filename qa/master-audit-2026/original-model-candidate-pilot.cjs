const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
(async()=>{const b=await chromium.launch({headless:true});fs.mkdirSync("qa-output/original-model",{recursive:true});try{
const origin="http://127.0.0.1:8765",path="/lessons/h446/lesson-116/index.html";
const page=await b.newPage({viewport:{width:1920,height:1080}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
await page.goto(origin+path+"?original-model-review=1#you-do",{waitUntil:"networkidle"});
const report=await page.evaluate(async()=>await window.H446OriginalModelReviewReady);
assert.equal(report?.connected?.length,3,JSON.stringify(report));
const state=await page.locator("#you-do .youdo-question").evaluateAll(ns=>ns.map(n=>({prompt:n.querySelector(".youdo-question-prompt").textContent,ticks:n.querySelectorAll(".rhs-award-tick").length,answer:n.querySelector(".rhs-feedback-answer")?.textContent,model:!!n.querySelector(".rhs-feedback-model"),original:n.querySelector("details")?.textContent})));
assert.deepEqual(state.map(x=>x.ticks),[6,6,8]);assert.ok(state.every(x=>x.original&&x.answer&&x.model));
for(let i=0;i<3;i++){const sol=page.locator("#you-do .youdo-solution").nth(i);await sol.evaluate(x=>{const c=x.closest(".youdo-question");c.hidden=false;x.hidden=false;});await sol.screenshot({path:"qa-output/original-model/answer-"+(i+1)+".png"}).catch(()=>{});}
await page.goto(origin+path+"#you-do",{waitUntil:"networkidle"});await page.evaluate(async()=>await window.H446OriginalYouDoReady);assert.equal(await page.locator("#you-do .rhs-feedback-model").count(),0);
await page.route("**/data/database/you_do.csv",async route=>{const res=await route.fetch();const body=(await res.text()).replace("Linker resolves external references/builds runnable image [3]","Linker changed [3]");await route.fulfill({response:res,body});});
await page.goto(origin+path+"?original-model-review=1#you-do",{waitUntil:"networkidle"});const held=await page.evaluate(async()=>await window.H446OriginalModelReviewReady);assert.equal(held.connected.length,0);assert.equal(await page.locator("#you-do .rhs-feedback-model").count(),0);assert.deepEqual(errors,[]);
console.log("ORIGINAL_MODEL_PILOT "+JSON.stringify({report,state,defaultUnchanged:true,staleSourceRejected:true}));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});