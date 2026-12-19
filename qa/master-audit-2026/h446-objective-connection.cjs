"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),zlib=require("node:zlib"),{execFileSync}=require("node:child_process");
const {chromium}=require("playwright");
const register=JSON.parse(zlib.inflateSync(fs.readFileSync("data/database/h446-exact-placement-register.deflate")));
const provenance=JSON.parse(fs.readFileSync("data/database/h446-exact-placement-provenance.json"));
const ids=Object.keys(register);
assert.equal(ids.length,298);assert.equal(ids.reduce((n,id)=>n+register[id][0].length,0),879);
for(const id of ids)assert.equal(execFileSync("git",["hash-object","lessons/h446/lesson-"+id+"/index.html"],{encoding:"utf8"}).trim(),provenance.authoring_blob_sha[id]);
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const csv=fs.readFileSync("data/database/objectives.csv","utf8"),rows=parseCurriculumCsv(csv,["course","lesson_id","objective_order","objective_text"]);
 const browser=await chromium.launch({headless:true}),reports=[];
 const url=id=>"http://127.0.0.1:8765/lessons/h446/lesson-"+id+"/index.html";
 const snap=page=>page.evaluate(()=>Object.fromEntries(["overview","new-learning","i-do","we-do","vocabulary","you-do"].map(s=>[s,{text:document.getElementById(s)?.textContent,media:[...document.querySelectorAll("#"+s+" svg,#"+s+" pre,#"+s+" table")].map(n=>n.outerHTML)}])));
 async function getReport(page){await page.waitForFunction(()=>window.H446CentralObjectiveReport!==undefined);return page.evaluate(()=>window.H446CentralObjectiveReport);}
 try{
  // Exact previously verified owners on every route, using the browser's DOM parser.
  const check=await browser.newPage();
  await check.goto("http://127.0.0.1:8765/data/database/objectives.csv",{waitUntil:"domcontentloaded"});
  const baseline=await check.evaluate(async ({ids,register,rows})=>{
   const batches=[];
   for(let i=0;i<ids.length;i+=12)await Promise.all(ids.slice(i,i+12).map(async id=>{
    const response=await fetch("/lessons/h446/lesson-"+id+"/index.html");
    const doc=new DOMParser().parseFromString(await response.text(),"text/html");
    const nodes=[...doc.querySelectorAll("#overview .objectives li,#overview ul.objectives > li")];
    const norm=s=>String(s??"").replace(/\s+/g," ").trim();
    const mismatches=register[id][0].filter(o=>!nodes[o-1]||nodes[o-1].children.length||norm(nodes[o-1].textContent)!==norm(rows.find(r=>r.course==="H446"&&r.lesson_id===id&&r.objective_order===String(o))?.objective_text));
    batches.push({id,mismatches});
   }));
   return batches;
  },{ids,register,rows:rows.filter(r=>r.course==="H446")});
  assert.equal(baseline.length,298);assert.deepEqual(baseline.filter(r=>r.mismatches.length),[]);
  await check.close();
  for(const id of ["001","013","034","053","181","270"]){
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   await page.goto(url(id)+"#overview",{waitUntil:"networkidle"});const before=await snap(page);
   await page.goto(url(id)+"?h446-central-objectives=1#overview",{waitUntil:"networkidle"});
   const report=await getReport(page);
   assert.ok(!report.error,JSON.stringify(report));assert.ok(report.connected.length>0,id+" no connected objectives");assert.equal(report.changed,0);
   assert.deepEqual(await snap(page),before,id+" baseline presentation changed");
   reports.push(report);await page.close();
  }
  const page=await browser.newPage({viewport:{width:1600,height:900}});
  const id="013",order=register[id][0][0],r=rows.find(r=>r.course==="H446"&&r.lesson_id===id&&r.objective_order===String(order)),old=r.objective_text;
  r.objective_text="TEST ONLY: "+old;
  const keys=Object.keys(rows[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
  const body=[keys.map(q).join(","),...rows.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
  await page.route("**/data/database/objectives.csv",route=>route.fulfill({status:200,contentType:"text/csv",body}));
  await page.goto(url(id)+"?h446-central-objectives=1&mutation=1#overview",{waitUntil:"networkidle"});
  const mutation=await getReport(page);assert.ok(!mutation.error,JSON.stringify(mutation));assert.equal(mutation.changed,1);
  const target=page.locator("#overview .objectives li,#overview ul.objectives > li").nth(order-1);
  assert.equal(await target.textContent(),r.objective_text);
  await page.goto(url(id)+"#overview",{waitUntil:"networkidle"});
  assert.equal(await target.textContent(),old);
  await page.goto(url("036")+"?h446-central-objectives=1#overview",{waitUntil:"networkidle"});
  assert.equal((await getReport(page)).protected,true);
  await page.close();
  console.log("H446_OBJECTIVE_CONNECTION "+JSON.stringify({registeredRoutes:298,registeredObjectives:879,actualBrowserReports:reports,mutation,protectedPreserved:true,defaultUnchanged:true}));
 }finally{await browser.close();fs.mkdirSync("qa-output/h446-objective-connection",{recursive:true});fs.writeFileSync("qa-output/h446-objective-connection/report.json",JSON.stringify(reports,null,2)+"\n");}
})().catch(e=>{console.error(e);process.exitCode=1;});
