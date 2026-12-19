"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright");
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs"),{h446DoNowBanks}=await import("../../data/database/central-h446-donow-connection.mjs");
 const csv=fs.readFileSync("data/database/do_now.csv","utf8"),rows=parseCurriculumCsv(csv,["course","lesson_id","question_number","source_record_json"]);
 const banks=["q1-published/h446.json","q2-published/h446.json","h446-q34-sources.json"].map(p=>JSON.parse(fs.readFileSync("data/do-now/"+p,"utf8")));
 const all=rows.filter(r=>r.course==="H446");assert.equal(all.length,1200);
 for(const r of all){const n=+r.question_number,id=r.lesson_id;assert.deepEqual(JSON.parse(r.source_record_json),n<3?banks[n-1].lessons[id]:banks[2].lessons[id]["q"+n]);}
 const ids=[...new Set(all.map(r=>r.lesson_id))].filter(id=>!["036","037"].includes(id));assert.equal(ids.length,298);
 // Avoid reparsing the full shared CSV 298 times. The full-bank equivalence
 // above tests every record; this tests adapter identity on each lesson group.
 const keys=Object.keys(rows[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"',serialize=rs=>[keys.map(q).join(","),...rs.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
 for(const id of ids){const r=h446DoNowBanks(serialize(all.filter(r=>r.lesson_id===id)),id);assert.equal(r.connected.length,4);assert.deepEqual(r.banks.q1.lessons[id],banks[0].lessons[id]);assert.deepEqual(r.banks.q2.lessons[id],banks[1].lessons[id]);assert.deepEqual(r.banks.q34.lessons[id],{q3:banks[2].lessons[id].q3,q4:banks[2].lessons[id].q4});}
 assert.throws(()=>h446DoNowBanks(csv,"036"));
 const browser=await chromium.launch({headless:true}),results=[];
 try{
  const url=id=>"http://127.0.0.1:8765/lessons/h446/lesson-"+id+"/index.html";
  const snapshot=page=>page.evaluate(()=>{const n=document.querySelector("#do-now");return {text:n.textContent,media:[...n.querySelectorAll("svg,pre,table,img,iframe")].map(x=>x.outerHTML),stages:n.querySelectorAll(".donow-stage").length,correct:[...n.querySelectorAll(".h446-q2-correct")].map(n=>n.textContent)};});
  const ready=page=>page.waitForFunction(()=>document.querySelector("#do-now")?.dataset.h446Q2Published==="true"&&document.querySelector("#do-now")?.dataset.h446Q34Reviewed==="true");
  for(const id of ["001","013","034","053","181","270"]){
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   await page.goto(url(id)+"#do-now",{waitUntil:"networkidle"});await ready(page);const before=await snapshot(page);
   await page.goto(url(id)+"?h446-central-donow=1#do-now",{waitUntil:"networkidle"});await ready(page);
   const report=await page.evaluate(()=>window.H446CentralDoNowReport);
   assert.ok(report&&!report.error,JSON.stringify(report));assert.equal(report.connected.length,4);assert.deepEqual(await snapshot(page),before,id+" Do Now differs");results.push(report);await page.close();
  }
  const page=await browser.newPage(),id="001",r=all.find(r=>r.lesson_id===id&&r.question_number==="1"),original=JSON.parse(r.source_record_json),changed={...original,statement:"TEST ONLY: "+original.statement};
  r.source_record_json=JSON.stringify(changed);
  await page.route("**/data/database/do_now.csv",route=>route.fulfill({status:200,contentType:"text/csv",body:serialize(rows)}));
  await page.goto(url(id)+"?h446-central-donow=1#do-now",{waitUntil:"networkidle"});await ready(page);
  assert.equal(await page.locator("#do-now .donow-questions .donow-question").first().locator("p").first().textContent(),"True or false? "+changed.statement);
  await page.goto(url(id)+"#do-now",{waitUntil:"networkidle"});await ready(page);
  assert.equal(await page.locator("#do-now .donow-questions .donow-question").first().locator("p").first().textContent(),"True or false? "+original.statement);
  await page.close();
  console.log("H446_DONOW_CONNECTION "+JSON.stringify({bankParity:1200,adapterRoutes:298,actualSamples:results,mutation:true,defaultUnchanged:true}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
