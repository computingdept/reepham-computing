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
   await page.goto(url+"?h446-central-youdo=0#you-do",{waitUntil:"networkidle"});
   assert.equal(await page.locator(selector).count(),0,c.id+" rollback activated mapped answer");
   await page.goto(url+"?"+c.flag+"&central-question=0#you-do",{waitUntil:"networkidle"});
   await ready();const original=await snap();
   responses.length=0;warnings.length=0;
   // The specialist routes remain explicit; plain, original and banded
   // placements are tested on the normal route with no query flag.
   await page.goto(url+(c.flag==="student-answer=1"?"?"+c.flag:"")+"#you-do",{waitUntil:"networkidle"});await ready();
   assert.deepEqual(await snap(),original,c.id+" source connection changed preview markup");
   assert.ok(responses.some(r=>r.url.includes(c.module)&&r.status>=200&&r.status<400),c.id+" central source not loaded");
   assert.deepEqual(warnings,[],c.id+" preview warnings");
   if(c.counts){
    const actual=await page.locator(selector).evaluateAll((els,band)=>els.map(el=>el.querySelectorAll(band?".rhs-band-teaching-target":".rhs-award-tick").length),c.selector===".rhs-banded-response");
    assert.deepEqual(actual,c.counts);
    if(c.selector===".rhs-banded-response")assert.equal(await page.locator(selector+" .rhs-award-tick").count(),0);
   }
   for(const node of await page.locator(selector).all())assert.equal(await node.isVisible(),false,c.id+" answer exposed before reveal");
   reports.push({id:c.id,centralModule:c.module,count,identicalMarkup:true,rollbackUnchanged:true});await page.close();
  }
  // Use the existing literal registry, not a second hand-maintained allowlist.
  const controller=fs.readFileSync("assets/h446-y13/h446-you-do.js","utf8");
  const mappings=JSON.parse(controller.split("const pointPreviewMappings=")[1].split(";\n")[0]);
  const counts=Object.values(mappings).reduce((n,list)=>n+list.length,0);
  assert.equal(counts,177);
  const pointResults=[];
  for(const [id,expected] of Object.entries(mappings)){
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   const url="http://127.0.0.1:8765/lessons/h446/lesson-"+id+"/",warnings=[];
   page.on("console",m=>{if(m.type()==="warning"&&/student model preview|central point preview/i.test(m.text()))warnings.push(m.text());});
   try{
    const capture=()=>page.locator("#you-do .youdo-question[data-rhs-bank-id]").evaluateAll(cards=>cards.map(c=>({id:c.dataset.rhsBankId,prompt:c.querySelector(".youdo-question-prompt")?.outerHTML,answer:c.querySelector(".youdo-solution")?.innerHTML,models:c.querySelectorAll(".rhs-feedback-model").length,ticks:c.querySelectorAll(".rhs-award-tick").length,visible:[...c.querySelectorAll(".rhs-feedback-model")].some(n=>!!n.getClientRects().length)})));
    await page.goto(url+"?h446-central-youdo=0#you-do",{waitUntil:"networkidle"});
    const before=await capture();
    await page.goto(url+"#you-do",{waitUntil:"networkidle"});
    const after=await capture();
    const owners=new Map(expected.map(([q,m])=>[q,m]));
    assert.equal(after.length,before.length,id+" question count");
    for(let i=0;i<after.length;i++){
     const a=after[i],b=before[i];
     assert.equal(a.id,b.id,id+" owner changed");
     assert.equal(a.prompt,b.prompt,id+" prompt changed");
     if(owners.has(a.id)){
      assert.equal(a.models,1,id+" "+a.id+" mapped model count");
      assert.equal(a.ticks,owners.get(a.id),id+" "+a.id+" award count");
      assert.equal(a.visible,false,id+" "+a.id+" premature reveal");
     }else if(!(id==="270"&&a.id==="RHS-H446-014")){
      assert.equal(a.answer,b.answer,id+" "+a.id+" unapproved answer changed");
     }
    }
    assert.ok(expected.every(([q])=>after.some(a=>a.id===q)),id+" missing owner");
    assert.deepEqual(warnings,[],id+" mapped source warning");
    pointResults.push({id,passed:true,placements:expected.length});
   }catch(e){pointResults.push({id,passed:false,error:String(e),warnings});}
   finally{await page.close();}
  }
  reports.push({pointResults});
  console.log("H446_YOUDO_DEFAULT_SCOPE "+JSON.stringify({lessons:Object.keys(mappings).length,placements:counts,results:pointResults}));
  assert.deepEqual(pointResults.filter(r=>!r.passed),[],"Default point mapping failures");
  const mobile=await browser.newPage({viewport:{width:390,height:844}});
  const sample="http://127.0.0.1:8765/lessons/h446/lesson-260/";
  await mobile.goto(sample+"?h446-central-youdo=0#you-do",{waitUntil:"networkidle"});
  assert.equal(await mobile.locator("#you-do .rhs-feedback-model").count(),0);
  await mobile.goto(sample+"#you-do",{waitUntil:"networkidle"});
  assert.deepEqual(await mobile.locator("#you-do .rhs-feedback-model").evaluateAll(nodes=>nodes.map(n=>[n.closest("[data-rhs-bank-id]").dataset.rhsBankId,n.querySelectorAll(".rhs-award-tick").length,!!n.getClientRects().length])),[["RHS-H446-086",3,false],["RHS-H446-337",4,false]]);
  await mobile.route("**/data/database/central-point-preview.mjs",r=>r.fulfill({status:503,body:"Unavailable"}));
  await mobile.goto(sample+"?qa-source-failure=1#you-do",{waitUntil:"networkidle"});
  assert.equal(await mobile.locator("#you-do .rhs-feedback-model").count(),0,"Failed source must retain authored answers");
  await mobile.close();
  console.log("H446_YOUDO_DEFAULT_MOBILE "+JSON.stringify({lesson:"260",rollback:true,sourceFailurePreserved:true,unrelatedFeedbackStillOptIn:true}));
  console.log("H446_YOUDO_CONNECTION "+JSON.stringify(reports));
 }finally{await browser.close();fs.mkdirSync("qa-output/h446-youdo-connection",{recursive:true});fs.writeFileSync("qa-output/h446-youdo-connection/report.json",JSON.stringify(reports,null,2)+"\n");}
})().catch(e=>{console.error(e);process.exitCode=1;});
