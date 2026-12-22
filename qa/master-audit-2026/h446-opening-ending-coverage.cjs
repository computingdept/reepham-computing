"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-opening-ending-coverage";
const ids=Array.from({length:320},(_,i)=>i+1).filter(n=>![36,37].includes(n)&&!(n>=161&&n<=180)).map(n=>String(n).padStart(3,"0"));
(async()=>{
 const browser=await chromium.launch({headless:true}),results=[];let cursor=0;
 try{
 const worker=async()=>{const page=await browser.newPage({viewport:{width:1600,height:900}});try{while(cursor<ids.length){
 const id=ids[cursor++];
 try{
 await page.goto(origin+"/lessons/h446/lesson-"+id+"/index.html#do-now",{waitUntil:"networkidle",timeout:90000});
 await page.waitForFunction(()=>!!window.H446CentralDoNowReport,null,{timeout:30000});
 const evidence=await page.evaluate(()=>{
 const opening=window.H446CentralDoNowReport,exit=document.querySelector("#exit"),you=document.querySelector("#you-do");
 return {opening,exit:{connected:exit?.dataset.exitSummaryDatabase==="true",objectives:[...document.querySelectorAll("#exit .exit-summary-objectives li")].map(n=>n.textContent),next:document.querySelector("#exit .exit-summary-next h3")?.textContent||null,retained:exit?.textContent||null},assessment:you?.dataset.assessmentMode||null,title:document.title};
 });
 results.push({id,...evidence});
 }catch(e){results.push({id,error:String(e.message)});}
 }}finally{await page.close();}};
 await Promise.all(Array.from({length:6},worker));
 }finally{await browser.close();}
 const errors=results.filter(r=>r.error||r.opening?.error).map(r=>({id:r.id,error:r.error||r.opening.error}));
 const summary={routes:results.length,errors,doNow:{routes:results.filter(r=>r.opening?.connected?.length===4).length,connected:results.reduce((n,r)=>n+(r.opening?.connected?.length||0),0),holds:results.filter(r=>r.opening?.connected?.length!==4).map(r=>r.id)},exit:{connected:results.filter(r=>r.exit?.connected).length,holds:results.filter(r=>!r.exit?.connected).map(r=>({id:r.id,title:r.title,assessment:r.assessment})),emptyConnected:results.filter(r=>r.exit?.connected&&!r.exit.objectives.length).map(r=>r.id)}};
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify({summary,results},null,2));console.log("H446_OPENING_ENDING_COVERAGE "+JSON.stringify(summary));
 assert.equal(results.length,298);assert.equal(errors.length,0);assert.equal(summary.doNow.connected,1192);assert.equal(summary.exit.emptyConnected.length,0);
})().catch(e=>{console.error(e);process.exitCode=1;});
