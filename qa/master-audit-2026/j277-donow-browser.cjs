"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765";
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs"),{synchronizeJ277DoNowRecord}=await import("../../data/database/central-j277-donow-connection.mjs");
 const browser=await chromium.launch({headless:true});
 try{
  for(const id of ["001","004","019","116","155"]){
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   const url=origin+"/lessons/j277/lesson-"+id+"/index.html";
   const capture=async(flags)=>{
    await page.goto(url+flags+"#do-now",{waitUntil:"networkidle",timeout:90000});
    await page.waitForFunction(()=>document.querySelector("#do-now")?.dataset.j277Q34Reviewed==="true"&&document.querySelector("#do-now")?.dataset.j277Q2Published==="true",{timeout:30000});
    return page.evaluate(()=>({questions:[...document.querySelectorAll("#do-now .donow-questions .donow-question")].map(x=>x.textContent.replace(/\s+/g," ").trim()),answers:[...document.querySelectorAll("#do-now .donow-review-answer")].map(x=>x.textContent.replace(/\s+/g," ").trim()),media:[...document.querySelectorAll("#do-now svg,#do-now pre,#new-learning svg,#i-do svg,#we-do svg")].map(x=>x.outerHTML),report:window.J277CentralDoNowReport||null}));
   };
   const a=await capture("?j277-central-donow=0"),b=await capture("");
   assert.deepEqual(a.questions,b.questions,id+" question parity");assert.deepEqual(a.answers,b.answers,id+" answer parity");assert.deepEqual(a.media,b.media,id+" media parity");assert.ok(b.report?.connected.length);
   const tests=id==="116"?[1,2,3,4]:[1];
   for(const q of tests){
    const pattern="**/data/database/do_now.csv";
    await page.route(pattern,async route=>{
     const response=await route.fetch(),rows=parseCurriculumCsv(await response.text(),[]),head=Object.keys(rows[0]),r=rows.find(r=>r.question_id==="J277-L"+id+"-Q"+q),record=JSON.parse(r.source_record_json);
     if(q===1)record.statement+=" [TEST ONLY]";else if(q===2)record.question+=" [TEST ONLY]";else record.replacement.question+=" [TEST ONLY]";
     const replacement=synchronizeJ277DoNowRecord(r,record),quote=v=>'"'+String(v??"").replaceAll('"','""')+'"';
     await route.fulfill({response,body:[head,...rows.map(x=>(x===r?replacement:x)).map(x=>head.map(k=>x[k]))].map(row=>row.map(quote).join(",")).join("\n")+"\n"});
    });
    const changed=await capture("?test="+q);
    assert.match(changed.questions[q-1],/\[TEST ONLY\]/);
    for(let j=0;j<4;j++)if(j!==q-1)assert.equal(changed.questions[j],b.questions[j]);
    assert.deepEqual(changed.answers,b.answers);assert.deepEqual(changed.media,b.media);
    await page.unroute(pattern);
   }
   const restored=await capture("?restore=1");assert.deepEqual(restored.questions,a.questions);assert.deepEqual(restored.answers,a.answers);
   await page.route("**/data/database/do_now.csv",route=>route.fulfill({status:503,body:"unavailable"}));
   const fallback=await capture("?fallback=1");
   assert.deepEqual(fallback.questions,a.questions);assert.deepEqual(fallback.answers,a.answers);assert.deepEqual(fallback.media,a.media);assert.ok(fallback.report?.error);
   await page.unroute("**/data/database/do_now.csv");
   await page.close();
  }
  console.log("J277_DONOW_BROWSER "+JSON.stringify({samples:["001","004","019","116","155"],allFourL116:true,mediaPreserved:true,restored:true,fallback:true}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
