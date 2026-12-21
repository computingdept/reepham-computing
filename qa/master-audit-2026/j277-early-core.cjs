"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/j277-early-core",ids=Array.from({length:30},(_,i)=>String(i+1).padStart(3,"0")).filter(id=>id!=="018");
const names=["objectives","new_learning","catchup"];
const sources=Object.fromEntries(names.map(n=>[n,fs.readFileSync("data/database/"+n+".csv","utf8")]));
const norm=t=>t.replace(/\s+/g," ").trim();
const url=(id,flags)=>origin+"/lessons/j277/lesson-"+id+"/index.html"+flags+"#overview";
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true}),lessons={},holds=[],counts={objectives:0,new_learning:0};
 try{
  for(const id of ids){
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   await page.goto(url(id,"?j277-central-core=0"),{waitUntil:"networkidle",timeout:60000});
   await page.locator("#overview").waitFor({state:"attached"});
   const proof=await page.evaluate(async({id,sources})=>{
     const m=await import("/data/database/central-j277-early-core.mjs");
     return m.captureEarlyCore(document,id,sources);
   },{id,sources});
   lessons[id]=proof;
   for(const n of ["objectives","new_learning"])counts[n]+=(proof[n]||[]).length;
   // Prove every registered record changes exactly its intended DOM text slot
   // in a detached copy of the real rendered markup, preserving every element.
   const report=await page.evaluate(async({id,sources,proof})=>{
     const m=await import("/data/database/central-j277-early-core.mjs"),{parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
     const csv=(rows,head)=>[head,...rows.map(r=>head.map(k=>r[k]))].map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
     const cases=[];
     for(const table of ["objectives","new_learning"]){
      const key=table==="objectives"?"objective_order":"stage_order",field=table==="objectives"?"objective_text":"teaching_text";
      const header=Object.keys(parseCurriculumCsv(sources[table],[])[0]);
      for(const p of proof[table]||[]){
       const rows=parseCurriculumCsv(sources[table],[]),r=rows.find(r=>r.course==="J277"&&r.lesson_id===id&&r[key]===String(p.order));
       r[field]+=" [TEST ONLY]";
       const d=document.cloneNode(true),target=()=>table==="objectives"?d.querySelectorAll("#overview .objectives li")[p.order-1]:[...d.querySelectorAll("#new-learning .nl-stage")[p.order-1].children].find(x=>x.tagName==="P");
       const before=target().textContent,media=()=>[...d.querySelectorAll("svg,pre,img")].map(x=>x.outerHTML).join("|"),prior=media(),elements=d.querySelectorAll("*").length;
       const result=await m.applyEarlyCore(d,id,{...sources,[table]:csv(rows,header)},proof);
       if(!result[table].includes(p.order)||target().textContent!==before+" [TEST ONLY]"||media()!==prior||d.querySelectorAll("*").length!==elements)throw Error(id+" "+table+" "+p.order+" change not isolated");
       cases.push([table,p.order]);
      }
     }
     return cases;
   },{id,sources,proof});
   assert.equal(report.length,(proof.objectives||[]).length+(proof.new_learning||[]).length);
   if(!report.length)holds.push(id);
   await page.close();
  }
  const register={course:"J277",baseline:"43fb3f6d1ead9a998abe618cdebee1b7148ae82d",lessons};
  assert.deepEqual(JSON.parse(fs.readFileSync("data/database/j277-early-core-placement-register.json","utf8")),register,"Frozen placement register differs");
  fs.writeFileSync(out+"/placement-register.json",JSON.stringify(register,null,2)+"\n");
  console.log("J277_EARLY_CANDIDATE "+JSON.stringify({routes:ids.length,counts,holds,perLesson:Object.fromEntries(Object.entries(lessons).map(([id,p])=>[id,[(p.objectives||[]).length,(p.new_learning||[]).length]]))}));
  for(const id of ["001","004","019"]){
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   const capture=async(flags)=>{
    await page.goto(url(id,flags),{waitUntil:"networkidle",timeout:60000});
    await page.locator("#overview").waitFor({state:"attached"});
    if(!flags.includes("core=0"))await page.waitForFunction(()=>window.J277EarlyCoreReport!==undefined,{timeout:30000});
    return {o:(await page.locator("#overview .objectives li").allTextContents()).map(norm),c:(await page.locator("#new-learning .nl-stage > p").allTextContents()).map(norm),media:await page.locator("#new-learning svg,#i-do svg,#we-do svg,#i-do pre,#we-do pre").evaluateAll(ns=>ns.map(n=>n.outerHTML)),report:await page.evaluate(()=>window.J277EarlyCoreReport||null)};
   };
   const a=await capture("?j277-central-core=0"),b=await capture("");
   assert.deepEqual(b.o,a.o);assert.deepEqual(b.c,a.c);assert.deepEqual(b.media,a.media);assert.ok(!b.report.error);
   for(const table of ["objectives","new_learning"]){
    const p=lessons[id][table]?.[0];if(!p)continue;
    const key=table==="objectives"?"objective_order":"stage_order",field=table==="objectives"?"objective_text":"teaching_text",pattern="**/data/database/"+table+".csv";
    await page.route(pattern,async route=>{
     const response=await route.fetch(),body=await response.text();
     const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
     const changed=(({body,id,key,field,order})=>{
      const rows=parseCurriculumCsv(body,[]),head=Object.keys(rows[0]),row=rows.find(r=>r.course==="J277"&&r.lesson_id===id&&r[key]===String(order));row[field]+=" [TEST ONLY]";
      return [head,...rows.map(r=>head.map(k=>r[k]))].map(r=>r.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
     })({body,id,key,field,order:p.order});
     await route.fulfill({response,body:changed});
    });
    const changed=await capture("?test="+table),eo=b.o.slice(),ec=b.c.slice();
    (table==="objectives"?eo:ec)[p.order-1]+=" [TEST ONLY]";
    assert.deepEqual(changed.o,eo);assert.deepEqual(changed.c,ec);assert.deepEqual(changed.media,b.media);
    await page.screenshot({path:out+"/"+id+"-"+table+".png"});
    await page.unroute(pattern);
   }
   const restored=await capture("?restore=1");
   assert.deepEqual(restored.o,a.o);assert.deepEqual(restored.c,a.c);
   await page.route("**/data/database/objectives.csv",route=>route.fulfill({status:503,body:"unavailable"}));
   const fallback=await capture("?fallback=1");
   assert.deepEqual(fallback.o,a.o);assert.deepEqual(fallback.c,a.c);assert.ok(fallback.report.error);
   await page.unroute("**/data/database/objectives.csv");
   await page.close();
  }
  console.log("J277_EARLY_BROWSER "+JSON.stringify({samples:["001","004","019"],baselineParity:true,individualChanges:true,mediaPreserved:true,restored:true,fallback:true}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
