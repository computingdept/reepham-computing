"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright");
const cases=[
 {id:"053",flag:"exam-feedback=1",selector:".rhs-feedback-model",counts:[4,3,2,2],module:"central-original-preview.mjs"},
 {id:"070",flag:"exam-feedback=1",selector:".rhs-feedback-model",counts:[3],module:"central-original-preview.mjs"},
 {id:"184",flag:"exam-feedback=1",selector:".rhs-feedback-model",counts:[5,2],module:"central-point-preview.mjs"},
 {id:"270",flag:"exam-feedback=1",selector:".rhs-banded-response",counts:[7],module:"central-banded-preview.mjs"},
 {id:"181",flag:"student-answer=1",selector:".rhs-db-model-response",count:2,module:"central-specialist-preview.mjs"},
 {id:"182",flag:"student-answer=1",selector:".rhs-db-model-response",count:1,module:"central-specialist-preview.mjs"},
 {id:"185",flag:"student-answer=1",selector:".rhs-db-model-response",count:1,module:"central-specialist-preview.mjs"}
];
(async()=>{
 const browser=await chromium.launch({headless:true}),reports=[];
 try{
  for(const c of cases){
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   const responses=[],warnings=[];
   page.on("response",r=>{if(r.url().includes("/data/database/central-"))responses.push({url:r.url(),status:r.status()});});
   page.on("console",m=>{if(m.type()==="warning"&&/central|student model preview|student-answer pilot|banded feedback pilot|lesson prose preview/i.test(m.text()))warnings.push(m.text());});
   const url="http://127.0.0.1:8765/lessons/h446/lesson-"+c.id+"/index.html",selector="#you-do "+c.selector,count=c.count??c.counts.length;
   const snap=()=>page.locator(selector).evaluateAll(ns=>ns.map(n=>n.outerHTML));
   const ready=()=>page.waitForFunction(({selector,count})=>document.querySelectorAll(selector).length===count,{selector,count},{timeout:30000});
   await page.goto(url+"#you-do",{waitUntil:"networkidle"});
   assert.equal(await page.locator(selector).count(),0,c.id+" normal route activated teacher preview");
   await page.goto(url+"?"+c.flag+"&central-question=0#you-do",{waitUntil:"networkidle"});
   await ready();const original=await snap();
   responses.length=0;warnings.length=0;
   await page.goto(url+"?"+c.flag+"#you-do",{waitUntil:"networkidle"});await ready();
   assert.deepEqual(await snap(),original,c.id+" source connection changed preview markup");
   assert.ok(responses.some(r=>r.url.includes(c.module)&&r.status>=200&&r.status<400),c.id+" central source not loaded");
   assert.deepEqual(warnings,[],c.id+" preview warnings");
   if(c.counts){
    const actual=await page.locator(selector).evaluateAll((els,band)=>els.map(el=>el.querySelectorAll(band?".rhs-band-teaching-target":".rhs-award-tick").length),c.selector===".rhs-banded-response");
    assert.deepEqual(actual,c.counts);
    if(c.selector===".rhs-banded-response")assert.equal(await page.locator(selector+" .rhs-award-tick").count(),0);
   }
   for(const node of await page.locator(selector).all())assert.equal(await node.isVisible(),false,c.id+" answer exposed before reveal");
   reports.push({id:c.id,centralModule:c.module,count,identicalMarkup:true,normalRouteUnchanged:true});await page.close();
  }
  console.log("H446_YOUDO_CONNECTION "+JSON.stringify(reports));
 }finally{await browser.close();fs.mkdirSync("qa-output/h446-youdo-connection",{recursive:true});fs.writeFileSync("qa-output/h446-youdo-connection/report.json",JSON.stringify(reports,null,2)+"\n");}
})().catch(e=>{console.error(e);process.exitCode=1;});
