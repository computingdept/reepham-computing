"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{execFileSync}=require("node:child_process");
const {chromium}=require("playwright");
const out="build/h446-central-print-source",legacy="build/h446-legacy-print-source";
const read=(dir,id)=>JSON.parse(fs.readFileSync(dir+"/"+id+".json","utf8"));
const run=(dir,flag)=>execFileSync("node",["tools/independent_booklets/export_catchup_source.cjs","--out",dir,...(flag?[flag]:[])],{stdio:"inherit"});
const content=({sources,...rest})=>rest;
(async()=>{
 run(legacy);run(out,"--h446-central");
 const manifest=read(out,"manifest");
 assert.deepEqual(manifest.counts,{checked:300,exported:298,protected:2});
 const exported=manifest.records.filter(r=>r.status==="exported_review_only");
 for(const r of exported)assert.deepEqual(content(read(out,r.id)),content(read(legacy,r.id)),r.id+" Print source content differs");
 assert.equal(exported.length,298);
 const path="data/database/objectives.csv",before=fs.readFileSync(path),{parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const rows=parseCurriculumCsv(before.toString("utf8"),["course","lesson_id","objective_order","objective_text"]);
 const r=rows.find(r=>r.course==="H446"&&r.lesson_id==="053"&&r.objective_order==="1");
 assert.ok(r);const old=r.objective_text,changed="TEST ONLY: "+old;
 const q=s=>'"'+String(s).replaceAll('"','""')+'"';
 const keys=Object.keys(rows[0]),csv=()=>[keys.map(q).join(","),...rows.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
 const browser=await chromium.launch({headless:true});
 try{
  // Intercept just the same database record for both browser consumers.
  r.objective_text=changed;
  const page=await browser.newPage({viewport:{width:1600,height:900}});
  await page.route("**/data/database/objectives.csv",route=>route.fulfill({status:200,contentType:"text/csv",body:csv()}));
  const base="http://127.0.0.1:8765/lessons/h446/lesson-053/";
  await page.goto(base+"index.html#overview",{waitUntil:"networkidle"});
  await page.waitForFunction(()=>window.H446CentralObjectiveReport!==undefined);
  assert.ok(await page.locator("#overview .objectives").first().textContent().then(t=>t.includes(changed)));
  // Learn does not necessarily visibly present objectives; test its actual
  // preview configuration using the same loaded browser builder.
  await page.goto(base+"learn.html?curriculum=1",{waitUntil:"networkidle"});
  await page.waitForFunction(()=>window.J277CatchupBuilder?.previewAuthored&&document.querySelector("#catchup-stage-title"));
  const result=await page.evaluate(async()=>window.J277CatchupBuilder.previewAuthored(await(await fetch("/data/catchup/h446-053.json")).json()));
  assert.equal(result.curriculum_preview.objectives[0],changed);
  await page.close();
  // Mutate only disposable CI checkout, always restore exact original bytes.
  assert.equal(process.env.GITHUB_ACTIONS,"true");
  assert.ok(["refs/heads/central-h446-source-connection-2026-12-19","refs/heads/h446-controlled-activation-2026-12-21"].includes(process.env.GITHUB_REF),"Print mutation is restricted to isolated CI branches");
  try{
   fs.writeFileSync(path,csv());run("build/h446-central-print-mutated","--h446-central");
   for(const item of exported){
    const a=content(read(out,item.id)),b=content(read("build/h446-central-print-mutated",item.id));
    if(item.id==="h446-053"){
     assert.equal(b.objectives[0],changed);assert.equal(b.provenance.objectives[0],changed);
     a.objectives[0]=changed;a.provenance.objectives[0]=changed;
    }
    assert.deepEqual(b,a,item.id+" unexpected source change");
   }
  }finally{fs.writeFileSync(path,before);}
  assert.deepEqual(fs.readFileSync(path),before);
 }finally{await browser.close();}
 console.log("H446_LEARN_PRINT_SOURCE "+JSON.stringify({checked:300,exported:298,protected:2,sourceParity:true,objectiveMutation:{lesson:"053",lessonBrowser:true,learnBrowserConfiguration:true,printSource:true,other297Unchanged:true,sourceRestored:true},publishedPdfChanged:false}));
})().catch(e=>{console.error(e);process.exitCode=1;});
