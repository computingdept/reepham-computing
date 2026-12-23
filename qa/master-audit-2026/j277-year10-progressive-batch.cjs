const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
(async()=>{
 const {originalYear10Candidates}=await import("../../assets/rhs-youdo/j277-year10-original-assessment.mjs");
 const {records,holds}=originalYear10Candidates(fs.readFileSync("data/database/you_do.csv","utf8"));
 assert.equal(records.length,123);assert.equal(holds.length,5);assert.ok(holds.includes('J277-020-YD-04'));
 const browser=await chromium.launch({headless:true}),failures=[],verified=new Set();
 const lessons=[...new Set(records.map(r=>r.lesson))].sort();
 const shard=Number(process.argv[2]??0),shards=Number(process.argv[3]??1);
 const selected=lessons.filter((_,i)=>i%shards===shard);
 try{for(const lesson of selected){
  const page=await browser.newPage({viewport:{width:1600,height:900}}),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  try{
   const url="http://127.0.0.1:8765/lessons/j277/lesson-"+lesson+"/index.html";
   const expected=records.filter(r=>r.lesson===lesson);
   const snap=()=>page.evaluate(()=>({phases:[...document.querySelectorAll("main>section:not(#you-do)")].map(n=>n.textContent),code:[...document.querySelectorAll("#you-do .rhs-y-code-first,#you-do .rhs-y-code-check")].map(n=>n.innerHTML),questions:[...document.querySelectorAll("#you-do .rhs-y-mark-stage .rhs-y-question")].map(n=>n.innerHTML),specialists:[...document.querySelectorAll("#you-do .rhs-y-mark-stage")].map(n=>n.innerHTML)}));
   await page.goto(url+"#you-do",{waitUntil:"networkidle"});
   await page.waitForSelector("#you-do",{state:"attached"});assert.equal(await page.locator(".assessment-variant-card").count(),0);
   const before=await snap();
   await page.goto(url+"?assessment-variants=1#you-do",{waitUntil:"networkidle"});
   await page.waitForFunction(()=>document.querySelector("#you-do")?.dataset.rhsYear10Progressive||document.querySelector("#you-do")?.dataset.rhsYear10ProgressiveError,null,{timeout:15000});
   const error=await page.locator("#you-do").getAttribute("data-rhs-year10-progressive-error");assert.equal(error,null);
   const state=JSON.parse(await page.locator("#you-do").getAttribute("data-rhs-year10-progressive"));
   assert.deepEqual(state.unmatched,[],"Source identity mismatch");
   assert.deepEqual(state.mounted.sort(),expected.map(r=>r.record.rhs_question_id).sort());
   const after=await snap();
   assert.deepEqual(after.phases,before.phases);assert.deepEqual(after.code,before.code);assert.deepEqual(after.questions,before.questions);
   assert.equal(after.specialists.length,before.specialists.length);
   for(let i=0;i<after.specialists.length;i++)if(!expected.some(r=>r.slot===i))assert.equal(after.specialists[i],before.specialists[i],"Untouched original answer changed");
   for(const item of expected.sort((a,b)=>a.slot-b.slot)){
    const id=item.record.rhs_question_id,card=page.locator('[data-assessment-question-id="'+id+'"]'),step=card.locator(".lesson-stepper"),prompt=card.locator(".rhs-y-question");
    const active=()=>step.evaluate(n=>!n.closest("[hidden]")&&n.closest("#you-do").classList.contains("active"));
    for(let i=0;i<60&&!(await active());i++)await page.keyboard.press("PageDown");
    assert.ok(await active(),"Card not reached "+id);assert.equal(await step.getAttribute("data-variant-stage"),"0");
    await page.evaluate(()=>document.fonts.ready);const geo=await prompt.boundingBox(),question=await prompt.textContent();
    for(let n=1;n<=2;n++){
     await page.keyboard.press("PageDown");
     await page.waitForFunction(({id,n})=>document.querySelector('[data-assessment-question-id="'+id+'"] .lesson-stepper')?.dataset.variantStage===String(n),{id,n},{timeout:5000});
     await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(120);
     assert.deepEqual(await prompt.boundingBox(),geo);assert.equal(await prompt.textContent(),question);
     assert.equal(await step.locator(".assessment-annotation-label").count(),Number(item.record.marks));
     assert.equal(await step.locator(".assessment-variant-scheme").isVisible(),n===2);
     if(n===2)assert.equal(await step.locator(".assessment-variant-scheme p").textContent(),item.record.rhs_verified_marking_rule);
    }
    verified.add(id);
   }
   assert.deepEqual(errors,[]);console.log("PASS "+lesson+" ("+expected.length+" connections)");
  }catch(e){failures.push({lesson,error:String(e)});console.error("FAIL "+lesson+" "+String(e));}
  finally{await page.close()}
 }}finally{await browser.close()}
 const expected=records.filter(r=>selected.includes(r.lesson)).length;
 console.log(JSON.stringify({shard,verified:verified.size,expected,failures}));assert.deepEqual(failures,[]);assert.equal(verified.size,expected);
})().catch(e=>{console.error(e);process.exitCode=1});
