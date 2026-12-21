"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/j277-core-connections";
const norm=t=>t.replace(/\s+/g," ").trim();
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const results=[];
  for(const id of ["031","116","155"]){
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   const url=origin+"/lessons/j277/lesson-"+id+"/index.html";
   const capture=async(flags)=>{
    await page.goto(url+flags+"#overview",{waitUntil:"networkidle",timeout:60000});
    await page.locator("#overview .objectives li").first().waitFor({state:"attached"});
    return {o:(await page.locator("#overview .objectives li").allTextContents()).map(norm),c:(await page.locator("#new-learning .nl-stage > p").allTextContents()).map(norm),media:await page.locator("#new-learning svg,#i-do svg,#we-do svg,#i-do pre,#we-do pre").evaluateAll(ns=>ns.map(n=>n.outerHTML)),report:await page.locator("html").getAttribute("data-j277-central-core")};
   };
   const a=await capture("?baseline=1"),b=await capture("?j277-central-core=1");
   assert.deepEqual(b.o,a.o,id+" objective parity");assert.deepEqual(b.c,a.c,id+" knowledge parity");assert.deepEqual(b.media,a.media,id+" media parity");
   assert.ok(b.report,id+" no active proof");
   results.push({id,report:JSON.parse(b.report)});
   if(id==="116"){
    const o="Return and use a result from a function.",c="A function sends a result back to its caller using return. The calling code can store, use or display that result.";
    const nextO="Return a result from a function and use it.",nextC="A function returns a result to its caller, which can store, use or display it.";
    for(const [table,key,old,next] of [["objectives","2",o,nextO],["new_learning","2",c,nextC]]){
     const p="**/data/database/"+table+".csv";
     await page.route(p,async route=>{const response=await route.fetch(),body=await response.text(),prefix='"J277","116","'+key+'",'+(table==="new_learning"?'"Return values",':'')+'"';const needle=prefix+old+'"';assert.equal(body.split(needle).length,2);await route.fulfill({response,body:body.replace(needle,prefix+next+'"')});});
     const m=await capture("?j277-central-core=1&test="+table);
     const expectedO=b.o.slice(),expectedC=b.c.slice();if(table==="objectives")expectedO[1]=next;else expectedC[1]=next;
     assert.deepEqual(m.o,expectedO);assert.deepEqual(m.c,expectedC);assert.deepEqual(m.media,b.media,"media changed");
     await page.screenshot({path:out+"/116-"+table+".png"});
     await page.unroute(p);
    }
    const restored=await capture("?j277-central-core=1&restore=1");
    assert.deepEqual(restored.o,b.o);assert.deepEqual(restored.c,b.c);
    await page.route("**/data/database/objectives.csv",r=>r.fulfill({status:503,body:"unavailable"}));
    const fallback=await capture("?j277-central-core=1&fallback=1");
    assert.deepEqual(fallback.o,a.o);assert.deepEqual(fallback.c,a.c);
    await page.unroute("**/data/database/objectives.csv");
   }
   await page.close();
  }
  console.log("J277_CORE_BROWSER "+JSON.stringify({results,lesson116ObjectiveMutation:true,lesson116KnowledgeMutation:true,mediaPreserved:true,restored:true,fallback:true}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
