"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright");
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs"),{h446DoNowBanks,synchronizeH446DoNowRecord,projectH446DoNowRecord}=await import("../../data/database/central-h446-donow-connection.mjs");
 const csv=fs.readFileSync("data/database/do_now.csv","utf8"),rows=parseCurriculumCsv(csv,["course","lesson_id","question_number","source_record_json"]);
 const banks=["q1-published/h446.json","q2-published/h446.json","h446-q34-sources.json"].map(p=>JSON.parse(fs.readFileSync("data/do-now/"+p,"utf8")));
 const all=rows.filter(r=>r.course==="H446");assert.equal(all.length,1200);
 for(const r of all){
  const n=+r.question_number,id=r.lesson_id,record=JSON.parse(r.source_record_json);
  assert.deepEqual(record,n<3?banks[n-1].lessons[id]:banks[2].lessons[id]["q"+n]);
  for(const [field,value] of Object.entries(projectH446DoNowRecord(r,record)))assert.equal(r[field],value,r.question_id+" "+field);
 }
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
   await page.goto(url(id)+"?h446-central-donow=0#do-now",{waitUntil:"networkidle"});await ready(page);const before=await snapshot(page);assert.equal(await page.evaluate(()=>window.H446CentralDoNowReport),undefined);
   await page.goto(url(id)+"#do-now",{waitUntil:"networkidle"});await ready(page);
   const report=await page.evaluate(()=>window.H446CentralDoNowReport);
   assert.ok(report&&!report.error,JSON.stringify(report));assert.equal(report.connected.length,4);assert.deepEqual(await snapshot(page),before,id+" Do Now differs");results.push(report);await page.close();
  }
  const page=await browser.newPage(),id="001",r=all.find(r=>r.lesson_id===id&&r.question_number==="1"),original=JSON.parse(r.source_record_json),changed={...original,statement:"TEST ONLY: "+original.statement};
  Object.assign(r,synchronizeH446DoNowRecord(r,changed));
  assert.equal(r.question,"True or false? "+changed.statement);
  const group=all.filter(r=>r.lesson_id===id);
  const broken=group.map(x=>x===r?{...x,question:"STALE SUMMARY"}:x);
  assert.throws(()=>h446DoNowBanks(serialize(broken),id),/Stale Do Now projection/);
  // Every editable delivery shape has a projection-preserving edit operation.
  for(const [lesson,number,edit,field,expected] of [
   ["001","2",x=>({...x,correctIndex:0}),"answer","Integer"],
   ["013","3",x=>({...x,replacement:{...x.replacement,answer:"TEST ONLY: return."}}),"answer","TEST ONLY: return."],
   ["001","4",x=>({...x,replacement:{...x.replacement,worked:{...x.replacement.worked,final:{...x.replacement.worked.final,note:"TEST ONLY: worked explanation"}}}}),"explanation","TEST ONLY: worked explanation"]
  ]){
   const row=all.find(x=>x.lesson_id===lesson&&x.question_number===number),updated=synchronizeH446DoNowRecord(row,edit(JSON.parse(row.source_record_json)));
   assert.equal(updated[field],expected);
   assert.equal(updated.question_id,row.question_id);
   const data=all.filter(x=>x.lesson_id===lesson).map(x=>x===row?updated:x);
   assert.equal(h446DoNowBanks(serialize(data),lesson).connected.length,4);
  }
  await page.route("**/data/database/do_now.csv",route=>route.fulfill({status:200,contentType:"text/csv",body:serialize(rows)}));
  await page.goto(url(id)+"#do-now",{waitUntil:"networkidle"});await ready(page);
  assert.equal(await page.locator("#do-now .donow-questions .donow-question").first().locator("p").first().textContent(),"True or false? "+changed.statement);
  await page.goto(url(id)+"?h446-central-donow=0#do-now",{waitUntil:"networkidle"});await ready(page);
  assert.equal(await page.locator("#do-now .donow-questions .donow-question").first().locator("p").first().textContent(),"True or false? "+original.statement);
  await page.close();
  const mobile=await browser.newPage({viewport:{width:390,height:844}}),folder=url("001").replace("index.html","");
  await mobile.goto(folder+"?h446-central-donow=0#do-now",{waitUntil:"networkidle"});await ready(mobile);
  const originalMobile=await snapshot(mobile);
  await mobile.goto(folder+"#do-now",{waitUntil:"networkidle"});await ready(mobile);
  assert.equal((await mobile.evaluate(()=>window.H446CentralDoNowReport)).connected.length,4);
  assert.ok((await mobile.evaluate(()=>window.H446CentralObjectiveReport)).core,"Core classroom connection unavailable");
  assert.deepEqual(await snapshot(mobile),originalMobile);
  await mobile.goto(folder+"?h446-central-donow=1#do-now",{waitUntil:"networkidle"});await ready(mobile);
  assert.deepEqual(await snapshot(mobile),originalMobile);
  await mobile.route("**/data/database/do_now.csv",r=>r.fulfill({status:503,body:"Unavailable"}));
  await mobile.goto(folder+"#do-now",{waitUntil:"networkidle"});await ready(mobile);
  assert.ok((await mobile.evaluate(()=>window.H446CentralDoNowReport)).error);
  assert.deepEqual(await snapshot(mobile),originalMobile);
  await mobile.unroute("**/data/database/do_now.csv");
  await mobile.route("**/data/database/do_now.csv",r=>r.fulfill({status:200,contentType:"text/csv",body:serialize(broken)}));
  // Force a fresh document and shared question promise after the previous failure scenario.
  await mobile.goto(folder+"?qa-projection-failure=1#do-now",{waitUntil:"networkidle"});await ready(mobile);
  assert.match((await mobile.evaluate(()=>window.H446CentralDoNowReport)).error,/Stale Do Now projection/);
  assert.deepEqual(await snapshot(mobile),originalMobile);
  await mobile.unroute("**/data/database/do_now.csv");
  await mobile.goto("http://127.0.0.1:8765/lessons/j277/lesson-001/index.html#do-now",{waitUntil:"networkidle"});
  assert.equal(await mobile.evaluate(()=>window.H446CentralDoNowReport),undefined);
  await mobile.close();
  console.log("H446_DONOW_CONNECTION "+JSON.stringify({bankParity:1200,adapterRoutes:298,actualSamples:results,mutation:true,projectionParity:1200,synchronizedEditShapes:4,rollback:true,mobileFolder:true,sourceFailurePreserved:true,projectionFailurePreserved:true,j277Isolated:true}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
