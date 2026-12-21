"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const origin=process.env.QA_ORIGIN||"http://127.0.0.1:8765";
const cases=[["h446","053"],["h446","070"],["h446","243"],["j277","001"],["j277","056"],["j277","155"]];
const views=[{width:1300,height:850,name:"desktop"},{width:390,height:844,name:"phone"}];
const out="qa-output/central-catchup";fs.mkdirSync(out,{recursive:true});
async function snapshot(page){
 await page.locator("#catchup-stage-title").waitFor({state:"visible",timeout:30000});
 const stages=[];
 for(const phase of ["Do Now","I Do","We Do","You Do","Review & Improve"]){
  await page.getByRole("button",{name:new RegExp("^Go to "+phase+":")}).click();
  await page.locator("#catchup-stage-title").waitFor({state:"visible"});
  stages.push(await page.locator("#catchup-stage").innerText());
 }
 return {title:await page.locator(".catchup-title-lockup h1").innerText(),mastery:await page.locator(".catchup-threshold").innerText(),stages};
}
(async()=>{
 const browser=await chromium.launch({headless:true}),results=[];
 try{
 for(const [course,id] of cases)for(const v of views){
  const page=await browser.newPage({viewport:{width:v.width,height:v.height}});
  const name=course+"-"+id+"-"+v.name,errors=[],responses=[];
  page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  page.on("response",r=>{if(r.url().includes("shared-curriculum-read-model.mjs"))responses.push(r.status());});
  try{
   const url=origin+"/lessons/"+course+"/lesson-"+id+"/learn.html";
   await page.goto(url+(course==="h446"?"?curriculum=0&central-question=1":"?central-question=1"),{waitUntil:"domcontentloaded"});
   await page.locator("#catchup-stage-title").waitFor({state:"visible",timeout:30000});
   assert.equal(responses.length,0,"Central flag alone loaded curriculum adapter");
   await page.goto(url+(course==="h446"?"?curriculum=1&central-question=0":"?curriculum=1"),{waitUntil:"domcontentloaded"});const legacy=await snapshot(page);
   assert.equal(responses.length,0,"Legacy preview loaded central module");
   errors.length=0;
   await page.goto(url+(course==="h446"?"":"?curriculum=1&central-question=1"),{waitUntil:"domcontentloaded"});const current=await snapshot(page);
   if(course==="h446")assert.ok((await page.evaluate(()=>window.H446CentralLearnReport))?.active,"Default Learn fell back unexpectedly");
   assert.deepEqual(current,legacy,"Learning phase content changed");
   assert.ok(responses.some(s=>s>=200&&s<400),"Actual shared module did not load");
   assert.match(current.mastery,/80% mastery/);
   assert.equal(await page.locator(".catchup-error").count(),0);
   assert.deepEqual(errors,[]);
   await page.getByRole("button",{name:/^Go to You Do:/}).click();
   await page.screenshot({path:out+"/"+name+".png",fullPage:false});
   results.push({name,passed:true,mastery:current.mastery,stages:current.stages.length});
  }catch(e){results.push({name,passed:false,error:String(e),errors,responses});await page.screenshot({path:out+"/"+name+"-failure.png"}).catch(()=>{});}
  finally{await page.close();}
 }
 // Ordinary H446 rollback, source failure and protected routes remain usable.
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const url=origin+"/lessons/h446/lesson-053/learn.html";
 await page.goto(url+"?curriculum=0",{waitUntil:"networkidle"});const authored=await snapshot(page);
 assert.equal(await page.evaluate(()=>window.H446CentralLearnReport),undefined);
 await page.route("**/data/database/objectives.csv",r=>r.fulfill({status:503,body:"Unavailable"}));
 await page.goto(url+"?qa-source-failure=1",{waitUntil:"networkidle"});assert.deepEqual(await snapshot(page),authored);
 assert.ok((await page.evaluate(()=>window.H446CentralLearnReport))?.error);
 await page.unroute("**/data/database/objectives.csv");
 await page.goto(url+"?curriculum=1",{waitUntil:"networkidle"});
 await snapshot(page);assert.equal(await page.evaluate(()=>window.H446CentralLearnReport),undefined);
 await page.close();
 console.log("H446_LEARN_DEFAULT_PROTECTION "+JSON.stringify({rollback:true,sourceFailurePreserved:true,explicitPreviewSeparated:true}));
 }finally{await browser.close();fs.writeFileSync(out+"/report.json",JSON.stringify(results,null,2));}
 console.log(JSON.stringify(results,null,2));if(results.some(r=>!r.passed))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
