"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765";
(async()=>{
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 let count=0,expectedCount=0;
 try{
  for(const course of ["j277","h446"]){
   await page.goto(origin+"/tools/revision/"+course+"-practice-preview.html",{waitUntil:"networkidle"});
   await page.waitForFunction(()=>!document.getElementById("app").hidden,null,{timeout:30000});
   const units=await page.locator("#unit option").evaluateAll(options=>options.map(o=>o.value));
   const expected=await page.evaluate(async course=>{
    const m=course==='j277'?await import('/tools/revision/j277-specification-sections.mjs'):await import('/tools/revision/h446-practice-read-model.mjs');
    return (course==='j277'?m.specificationSections:m.h446RevisionConfig.sections).map(s=>s.id);
   },course);
   assert.ok(expected.length>= (course==='j277'?26:24),'Unexpected reduction in specification coverage');
   assert.deepEqual(units,expected,course+' specification coverage');
   expectedCount+=expected.length;
   for(const unit of units){
    await page.goto(origin+"/tools/revision/"+course+"-practice-preview.html?unit="+unit,{waitUntil:"networkidle"});
    await page.waitForFunction(()=>!document.getElementById("app").hidden,null,{timeout:30000});
    const main=page.frameLocator("#guide").locator("main");
    await main.waitFor();
    const closed=await main.evaluate(main=>[...main.querySelectorAll("details")].filter(d=>{
     const label=d.querySelector(":scope > summary")?.textContent.trim()||"";
     return !d.matches(".sequence,.revision-sequence-detail")&&!/^(Show remaining visual stages|Show full worked sequence)\b/i.test(label)&&!d.open;
    }).map(d=>d.querySelector(":scope > summary")?.textContent));
    assert.deepEqual(closed,[],course+" "+unit+" closed teaching content");
    await page.locator("#exam").click();
    const reveal=page.locator("#reveal"),answer=page.locator("#answer");
    await reveal.click();
    assert.equal(await answer.isVisible(),false,course+" "+unit+" blank attempt revealed");
    await page.getByText("I have worked out my answer on paper or in OneNote.",{exact:false}).locator("input").check();
    await reveal.click();
    assert.equal(await answer.isVisible(),true);
    assert.equal(await reveal.textContent(),"Reveal mark scheme");
    await reveal.click();
    assert.equal(await reveal.textContent(),"Mark scheme revealed");
    await page.locator("#recall").click();
    await page.locator("#exam").click();
    await page.getByRole("button",{name:"I'm stuck — reveal model answer"}).click();
    assert.equal(await answer.isVisible(),true);
    console.log("PASS "+course+" "+unit);count++;
   }
  }
  assert.equal(count,expectedCount);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
