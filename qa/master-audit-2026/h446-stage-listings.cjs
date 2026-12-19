"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs");
const {chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-stage-listings";
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage();
  await page.goto(origin+"/lessons/h446/lesson-001/index.html",{waitUntil:"domcontentloaded"});
  const report=await page.evaluate(async()=>{
   const {indexH446Examples}=await import("/data/database/central-h446-examples.mjs");
   const {planH446StageListings,applyH446StageListings,codeFingerprint}=await import("/data/database/central-h446-stage-listings.mjs");
   const get=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.text()};
   const reg=JSON.parse(await get("/data/database/h446-stage-listing-register.json")).records;
   const tables=["i_do","we_do"],sources=Object.fromEntries(await Promise.all(tables.map(async t=>[t,await get("/data/database/"+t+".csv")])));
   const index=indexH446Examples(sources),summary={i_do:{},we_do:{}},records=[];
   const ids=Object.keys(reg).sort();
   for(let i=0;i<ids.length;i+=16){
    const results=await Promise.all(ids.slice(i,i+16).map(async id=>{
     const source=await get("/lessons/h446/lesson-"+id+"/index.html");
     const doc=new DOMParser().parseFromString(source,"text/html"),before=doc.documentElement.outerHTML;
     for(const p of reg[id]){
      const row=index[p.table].get(id).find(r=>r.example_order===p.example&&r.stage_order===p.stage);
      if(codeFingerprint(JSON.parse(row.stage_code))!==p.fingerprint)throw Error("Listing register changed "+id);
     }
     const plan=planH446StageListings(doc,index,id,reg[id]),base=applyH446StageListings(doc,plan);
     if(doc.documentElement.outerHTML!==before)throw Error("Baseline listing markup changed "+id);
     const changed={...index};
     for(const t of tables){
      changed[t]=new Map(index[t]);
      const selected=new Set(plan.placements.filter(p=>p.table===t).map(p=>p.example+":"+p.stage));
      changed[t].set(id,(index[t].get(id)||[]).map(r=>selected.has(r.example_order+":"+r.stage_order)?{...r,stage_code:JSON.stringify(JSON.parse(r.stage_code).map(v=>"TEST ONLY: "+v))}:r));
     }
     const mutated=applyH446StageListings(doc,planH446StageListings(doc,changed,id,reg[id]));
     if(mutated.connected.length!==base.connected.length)throw Error("Listing mutation selection changed "+id);
     for(const e of mutated.edits){
      if(!e.node.textContent.trim().startsWith("TEST ONLY: "))throw Error("Listing did not change "+id);
      e.node.textContent=e.before;
     }
     if(doc.documentElement.outerHTML!==before)throw Error("Unrelated markup changed "+id);
     return {id,connected:base.connected,retained:base.retained};
    }));
    records.push(...results);
   }
   for(const r of records){
    for(const p of r.connected)summary[p.table].connected=(summary[p.table].connected||0)+1;
    for(const p of r.retained)summary[p.table][p.reason]=(summary[p.table][p.reason]||0)+1;
   }
   return {summary,records};
  });
  assert.equal(Object.values(report.summary.i_do).reduce((a,b)=>a+b,0),258);
  assert.equal(Object.values(report.summary.we_do).reduce((a,b)=>a+b,0),147);
  assert.ok(report.summary.i_do.connected>0&&report.summary.we_do.connected>0);
  fs.writeFileSync(out+"/report.json",JSON.stringify(report,null,2)+"\n");
  // An actual rendered listing must receive an isolated source-field mutation.
  const pilot=report.records.find(r=>r.id==="009"&&r.connected.some(p=>p.table==="we_do"))||report.records.find(r=>r.connected.length);
  const p=pilot.connected.find(p=>p.table==="we_do")||pilot.connected[0],id=pilot.id;
  const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
  const rows=parseCurriculumCsv(fs.readFileSync("data/database/"+p.table+".csv","utf8"),["course","lesson_id","example_order","stage_order","stage_code"]);
  const row=rows.find(r=>r.course==="H446"&&r.lesson_id===id&&r.example_order===p.example&&r.stage_order===p.stage);
  const values=JSON.parse(row.stage_code);
  const url=origin+"/lessons/h446/lesson-"+id+"/index.html";
  const phase=p.table==="i_do"?"i-do":"we-do",prefix=p.table==="i_do"?"ido":"wedo";
  const selector="#"+phase+" ."+prefix+"-example";
  const target=page.locator(selector).nth(Number(p.example)-1).locator("."+prefix+"-step").nth(Number(p.stage)-1).locator("pre").first();
  await page.goto(url+"?h446-central-delivery=1#overview",{waitUntil:"networkidle"});
  await page.locator("html[data-h446-central-delivery]").waitFor({state:"attached"});
  assert.equal((await target.textContent()).trim(),values[0].trim());
  row.stage_code=JSON.stringify(values.map(v=>"TEST ONLY: "+v));
  const keys=Object.keys(rows[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
  const body=[keys.map(q).join(","),...rows.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
  await page.route("**/data/database/"+p.table+".csv",route=>route.fulfill({status:200,contentType:"text/csv",body}));
  await page.goto(url+"?h446-central-delivery=1&mutation=listing#overview",{waitUntil:"networkidle"});
  await page.locator("html[data-h446-central-delivery]").waitFor({state:"attached"});
  assert.equal((await target.textContent()).trim(),"TEST ONLY: "+values[0].trim());
  if(await target.getAttribute("data-h446-wedo-listing"))assert.ok(await target.locator("code > .h446-code-line").count(),"Generated code lines retained");
  const runtime=await page.evaluate(()=>window.H446RegisteredDeliveryReport.stageListings);
  assert.ok(runtime.connected.some(r=>r.table===p.table&&r.example===p.example&&r.stage===p.stage),"Listing runtime connection missing");
  await page.goto(url+"#overview",{waitUntil:"networkidle"});
  assert.equal((await target.textContent()).trim(),values[0].trim());
  console.log("H446_LISTING_INVENTORY "+JSON.stringify(report.summary));
  console.log("PASS: 405 existing stage-listing records classified; exact source mutations preserve unrelated markup, one real classroom mutation verified.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
