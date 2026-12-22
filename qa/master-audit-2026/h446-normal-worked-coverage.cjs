"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-normal-worked-coverage";
const ids=Array.from({length:320},(_,i)=>i+1).filter(n=>![36,37].includes(n)&&!(n>=161&&n<=180)).map(n=>String(n).padStart(3,"0"));
(async()=>{
const browser=await chromium.launch({headless:true}),results=[];let cursor=0;
try{
const worker=async()=>{const page=await browser.newPage({viewport:{width:1600,height:900}});try{while(cursor<ids.length){
const id=ids[cursor++];
try{
await page.goto(origin+"/lessons/h446/lesson-"+id+"/index.html#i-do",{waitUntil:"domcontentloaded",timeout:90000});
await page.waitForFunction(()=>!!window.H446CentralObjectiveReport,null,{timeout:30000});
const report=await page.evaluate(()=>window.H446CentralObjectiveReport);
const evidence=id==="001"?await page.evaluate(async()=>{
 const text=await(await fetch(location.pathname)).text(),original=new DOMParser().parseFromString(text,"text/html");
 const selector="#i-do .ido-example .ido-reference",stage="#i-do .ido-example .ido-step";
 const capture=(d,s)=>[...d.querySelectorAll(s)].slice(0,3).map(n=>n.outerHTML);
 return {referenceOriginal:capture(original,selector),referenceLive:capture(document,selector),stagesOriginal:capture(original,stage),stagesLive:capture(document,stage)};
}):undefined;
results.push({id,error:report.error,protected:report.protected,core:report.core,evidence});
}catch(e){results.push({id,error:String(e.message)});}
}}finally{await page.close();}};
await Promise.all(Array.from({length:6},worker));
}finally{await browser.close();}
const summary={routes:results.length,errors:results.filter(r=>r.error).map(r=>({id:r.id,error:r.error})),protected:results.filter(r=>r.protected).map(r=>r.id),categories:{}};
for(const category of ["example_prose","structured_code"]){summary.categories[category]={};for(const table of ["i_do","we_do"]){const connected=results.flatMap(r=>(r.core?.[category]?.[table]?.connected||[]).map(v=>({id:r.id,...v}))),retained=results.flatMap(r=>(r.core?.[category]?.[table]?.retained||[]).map(v=>({id:r.id,...v})));const reasons={};for(const r of retained)reasons[r.reason]=(reasons[r.reason]||0)+1;summary.categories[category][table]={connected:connected.length,retained:retained.length,reasons};}}
fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify({summary,results},null,2));console.log("H446_NORMAL_WORKED_COVERAGE "+JSON.stringify(summary));console.log("H446_L001_REFERENCE_EVIDENCE "+JSON.stringify(results.find(r=>r.id==="001")?.evidence));assert.equal(results.length,298);assert.equal(summary.errors.length,0);assert.ok(summary.categories.structured_code.i_do.connected>=166);assert.ok(summary.categories.structured_code.we_do.connected>=126);assert.ok(summary.categories.structured_code.i_do.connected+summary.categories.structured_code.we_do.connected>=292);assert.ok(results.every(r=>["i_do","we_do"].every(t=>!r.core?.structured_code?.[t]?.changed)),"Baseline code must remain unchanged");
})().catch(e=>{console.error(e);process.exitCode=1;});