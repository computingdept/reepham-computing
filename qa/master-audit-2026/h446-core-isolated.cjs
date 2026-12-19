"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs");
const {chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-core";
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:900}});
  await page.goto(origin+"/lessons/h446/lesson-001/index.html#overview",{waitUntil:"load"});
  const report=await page.evaluate(async()=>{
   const {indexH446Core,inspectH446Core,fields}=await import("/data/database/central-h446-core.mjs");
   const sources=Object.fromEntries(await Promise.all(Object.keys(fields).map(async n=>[n,await(await fetch("/data/database/"+n+".csv")).text()])));
   const index=indexH446Core(sources),records=[];
   // Batch read all original HTML, not generated/flattened lesson text.
   for(let start=1;start<=320;start+=16){
    const batch=Array.from({length:Math.min(16,321-start)},(_,i)=>String(start+i).padStart(3,"0"));
    records.push(...await Promise.all(batch.map(async id=>{
     const r=await fetch("/lessons/h446/lesson-"+id+"/index.html");
     if(!r.ok)throw Error("Missing H446 route "+id);
     return inspectH446Core(new DOMParser().parseFromString(await r.text(),"text/html"),index,id);
    })));
   }
   return records;
  });
  assert.equal(report.length,320);
  const summary=Object.fromEntries(["objectives","vocabulary","knowledge"].map(k=>[k,{exact:report.flatMap(r=>r[k]).filter(r=>r.exact).length,review:report.flatMap(r=>r[k]).filter(r=>!r.exact).length}]));
  fs.writeFileSync(out+"/inventory.json",JSON.stringify({summary,records:report},null,2)+"\n");
  console.log("H446_CORE_INVENTORY "+JSON.stringify({summary,protected:report.filter(r=>r.protected).map(r=>r.id)}));
  const p=report.find(r=>r.id==="001");
  assert.ok(p.objectives.every(r=>r.exact)&&p.vocabulary.every(r=>r.exact)&&p.knowledge.some(r=>r.order==="3"&&r.exact),"Pilot source parity");
  const snapshot=()=>page.evaluate(()=>({
   objectives:[...document.querySelectorAll("#overview .objectives li")].map(n=>n.textContent),
   definitions:[...document.querySelectorAll("#overview .objective-vocab-stage [data-objective-vocab-definition] p")].map(n=>n.textContent),
   chips:[...document.querySelectorAll("#overview .vocab-intro-list .vocab-tip")].map(n=>[n.textContent,n.dataset.definition]),
   recall:[...document.querySelectorAll("#vocabulary .vocab-question")].map(n=>n.textContent),
   knowledge:[...document.querySelectorAll("#new-learning .nl-stage > p")].map(n=>n.textContent),
   rich:[...document.querySelectorAll("#new-learning svg,#new-learning pre,#i-do pre,#we-do pre")].map(n=>[n.tagName,n.textContent,n.getAttribute("aria-label")])
  }));
  const url=origin+"/lessons/h446/lesson-001/index.html";
  const ready=async()=>{await page.locator("#overview .objective-vocab-stage").first().waitFor({state:"attached"});await page.waitForLoadState("load");await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));};
  await ready();const before=await snapshot();
  await page.goto(url+"?h446-central-core=1#overview",{waitUntil:"load"});
  await page.locator('html[data-h446-central-core="true"]').waitFor({state:"attached"});await ready();
  assert.deepEqual(await snapshot(),before);
  // One objective, one vocabulary definition (both definition consumers),
  // and one exact prose record: test actual browser with source untouched.
  const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
  for(const [table,order,number,columns] of [
   ["objectives","objective_order","1",["objective_text"]],
   ["vocabulary","term_order","1",["definition","retrieval_prompt"]],
   ["new_learning","stage_order","3",["teaching_text"]]
  ]){
   const rows=parseCurriculumCsv(fs.readFileSync("data/database/"+table+".csv","utf8"),["course","lesson_id",order,...columns]);
   const matching=rows.filter(r=>r.course==="H446"&&r.lesson_id==="001"&&r[order]===number);
   assert.equal(matching.length,1);
   columns.forEach(k=>matching[0][k]="TEST ONLY: "+matching[0][k]);
   const keys=Object.keys(rows[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
   const body=[keys.map(q).join(","),...rows.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
   await page.route("**/data/database/"+table+".csv",route=>route.fulfill({status:200,contentType:"text/csv; charset=utf-8",body}));
  }
  await page.goto(url+"?h446-central-core=1#overview",{waitUntil:"load"});
  await page.locator('html[data-h446-central-core="true"]').waitFor({state:"attached"});await ready();
  const expected=structuredClone(before);
  expected.objectives[0]="TEST ONLY: "+expected.objectives[0];
  expected.definitions[0]="TEST ONLY: "+expected.definitions[0];expected.chips[0][1]="TEST ONLY: "+expected.chips[0][1];expected.recall[0]="TEST ONLY: "+expected.recall[0];
  expected.knowledge[1]="TEST ONLY: "+expected.knowledge[1];
  assert.deepEqual(await snapshot(),expected);
  await page.screenshot({path:out+"/001-core-preview.png"});
  for(const table of ["objectives","vocabulary","new_learning"])await page.unroute("**/data/database/"+table+".csv");
  await page.goto(url+"#overview",{waitUntil:"load"});await ready();
  assert.equal(await page.locator("html[data-h446-central-core]").count(),0);assert.deepEqual(await snapshot(),before);
  console.log("PASS: 001 exact core preview, three source changes, original markup/code/visuals and ordinary route preserved.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
