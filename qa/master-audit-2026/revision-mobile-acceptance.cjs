"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765";
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 for(const viewport of [{width:360,height:780},{width:390,height:844},{width:768,height:1024},{width:1280,height:800}]){
  const page=await browser.newPage({viewport,isMobile:viewport.width<850,hasTouch:viewport.width<850});
  for(const course of ["j277","h446"]){
   await page.goto(origin+"/tools/revision/"+course+"-practice-preview.html",{waitUntil:"networkidle"});
   await page.waitForFunction(()=>!document.getElementById("app").hidden,null,{timeout:30000});
   const tabs=page.locator("#mobileRevisionTabs"),guide=page.locator("#guidePane"),practice=page.locator("#practicePane");
   if(viewport.width>850){assert.equal(await tabs.isVisible(),false);assert.equal(await guide.isVisible(),true);assert.equal(await practice.isVisible(),true);continue;}
   const tab=name=>tabs.getByRole("button",{name,exact:true});
   assert.equal(await tab("Recall").getAttribute("aria-pressed"),"true");
   assert.equal(await guide.isVisible(),false);assert.equal(await practice.isVisible(),true);
   const source=await page.locator("#source").textContent();
   await tab("Guide").click();assert.equal(await guide.isVisible(),true);assert.equal(await practice.isVisible(),false);
   await page.frameLocator("#guide").locator("main").waitFor();
   await tab("Recall").click();assert.equal(await page.locator("#source").textContent(),source);
   await tab("Exam").click();await page.locator("#response").fill("My independent answer");
   await tab("Guide").click();await tab("Exam").click();assert.equal(await page.locator("#response").inputValue(),"My independent answer");
   await page.locator("#reveal").click();assert.equal(await page.locator("#answer").isVisible(),true);
   await tab("Guide").click();await tab("Exam").click();assert.equal(await page.locator("#answer").isVisible(),true);
   await page.locator("#reveal").click();assert.equal(await page.locator("#reveal").textContent(),"Mark scheme revealed");
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"horizontal overflow "+course+" "+viewport.width);
   console.log("PASS "+course+" "+viewport.width);
  }
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
