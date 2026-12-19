"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs");
const {chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-examples";
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage();
  await page.goto(origin+"/lessons/h446/lesson-053/index.html",{waitUntil:"domcontentloaded"});
  const report=await page.evaluate(async()=>{
   const {indexH446Examples,planH446Examples,applyH446ExamplePlan}=await import("/data/database/central-h446-examples.mjs");
   const tables=["i_do","we_do"];
   const sources=Object.fromEntries(await Promise.all(tables.map(async n=>[n,await(await fetch("/data/database/"+n+".csv")).text()])));
   const index=indexH446Examples(sources),plans=[],summary={i_do:{},we_do:{}},mutationCounts={i_do:0,we_do:0};
   for(let start=1;start<=320;start+=16){
    const batch=Array.from({length:Math.min(16,321-start)},(_,i)=>String(start+i).padStart(3,"0"));
    const result=await Promise.all(batch.map(async id=>{
     const protectedRoute=["036","037"].includes(id)||(Number(id)>=161&&Number(id)<=180);
     if(protectedRoute)return planH446Examples(null,index,id);
     const response=await fetch("/lessons/h446/lesson-"+id+"/index.html");
     if(!response.ok)throw Error("Missing authored lesson "+id);
     const original=new DOMParser().parseFromString(await response.text(),"text/html");
     const plan=planH446Examples(original,index,id),baseline=original.documentElement.outerHTML;
     applyH446ExamplePlan(original,index,plan);
     if(original.documentElement.outerHTML!==baseline)throw Error("Baseline altered "+id);
     const changed={...index};
     for(const table of tables){
      changed[table]=new Map(index[table]);
      const mapped=new Map(plan.placements.filter(p=>p.table===table).map(p=>[p.example_order+":"+p.stage_order,p]));
      changed[table].set(id,(index[table].get(id)||[]).map(r=>{
       const p=mapped.get(r.example_order+":"+r.stage_order);
       if(!p)return r;
       mutationCounts[table]++;
       return {...r,stage_text:p.heading+p.separator+"TEST ONLY: "+r.stage_text.slice((p.heading+p.separator).length)};
      }));
     }
     const edits=applyH446ExamplePlan(original,changed,plan);
     for(const e of edits){
      if(!e.after.startsWith("TEST ONLY: ")||e.node.textContent!==e.after)throw Error("Mapped stage failed mutation "+id);
      e.node.textContent=e.before;
     }
     if(original.documentElement.outerHTML!==baseline)throw Error("Unrelated markup altered "+id);
     return plan;
    }));
    for(const plan of result){
     for(const r of plan.records)summary[r.table][r.status]=(summary[r.table][r.status]||0)+1;
     plans.push(plan);
    }
   }
   return {plans,summary,mutationCounts};
  });
  assert.equal(report.plans.length,320);
  assert.equal(Object.values(report.summary.i_do).reduce((a,b)=>a+b,0),1043);
  assert.equal(Object.values(report.summary.we_do).reduce((a,b)=>a+b,0),1066);
  assert.equal(report.mutationCounts.i_do,report.summary.i_do.exact_text||0);
  assert.equal(report.mutationCounts.we_do,report.summary.we_do.exact_text||0);
  assert.ok(report.mutationCounts.i_do>0&&report.mutationCounts.we_do>0);
  fs.writeFileSync(out+"/placement-plans.json",JSON.stringify(report,null,2)+"\n");
  console.log("H446_EXAMPLES_INVENTORY "+JSON.stringify({summary:report.summary,mutationCounts:report.mutationCounts}));
  console.log("PASS: all 2109 H446 example stages classified; exact prose mutations retain original code, diagrams and markup.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
