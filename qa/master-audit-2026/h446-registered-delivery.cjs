"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),zlib=require("node:zlib");
const {chromium}=require("playwright");
const out="qa-output/h446-registered";
fs.mkdirSync(out,{recursive:true});
const register=JSON.parse(zlib.inflateSync(fs.readFileSync("data/database/h446-exact-placement-register.deflate")));
const core=JSON.parse(fs.readFileSync("qa-output/h446-core/placement-plans.json")).plans;
const examples=JSON.parse(fs.readFileSync("qa-output/h446-examples/placement-plans.json")).plans;
const expected=Object.fromEntries(core.map(p=>[p.id,[[],[],[],[],[]]]));
for(const p of core)for(const r of p.placements){
 const i=["objectives","vocabulary","new_learning"].indexOf(r.table);
 expected[p.id][i].push(i===2?[Number(r.order),r.targets[0].index]:Number(r.order));
}
for(const p of examples)if(expected[p.id])for(const r of p.placements){
 expected[p.id][r.table==="i_do"?3:4].push([Number(r.example_order),Number(r.stage_order),Number(r.separator===" ")]);
}
assert.deepEqual(register,expected,"Registered placement keys differ from verified audit");
assert.equal(Object.keys(register).length,298);
assert.deepEqual([0,1,2,3,4].map(i=>Object.values(register).reduce((n,r)=>n+r[i].length,0)),[879,1101,830,358,356]);
fs.writeFileSync(out+"/readable-register.json",JSON.stringify(register,null,2)+"\n");
(async()=>{
 const browser=await chromium.launch({headless:true}),results=[];
 try{
  const ids=["001","013","034","053","181","270"];
  for(const id of ids){
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   const url="http://127.0.0.1:8765/lessons/h446/lesson-"+id+"/index.html";
   const snapshot=()=>page.evaluate(()=>Object.fromEntries(["overview","new-learning","i-do","we-do","vocabulary"].map(s=>[s,{text:document.getElementById(s)?.textContent,media:[...document.querySelectorAll("#"+s+" svg,#"+s+" pre,#"+s+" table")].map(n=>n.outerHTML)}])));
   await page.goto(url+"#overview",{waitUntil:"networkidle"});const before=await snapshot();
   await page.goto(url+"?h446-central-delivery=1#overview",{waitUntil:"networkidle"});
   await page.locator("html[data-h446-central-delivery]").waitFor({state:"attached"});
   const report=await page.evaluate(()=>window.H446RegisteredDeliveryReport);
   assert.ok(report,id+" registered preview failed");
   assert.ok(Object.values(report.connected).some(n=>n>0),id+" no connected placements");
   assert.deepEqual(await snapshot(),before,id+" baseline presentation changed");
   results.push(report);
   await page.close();
  }
  const page=await browser.newPage();
  const id="001",url="http://127.0.0.1:8765/lessons/h446/lesson-001/index.html";
  const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
  const rows=parseCurriculumCsv(fs.readFileSync("data/database/objectives.csv","utf8"),["course","lesson_id","objective_order","objective_text"]);
  const row=rows.find(r=>r.course==="H446"&&r.lesson_id===id&&r.objective_order==="1");
  const old=row.objective_text;row.objective_text="TEST ONLY: "+old;
  const keys=Object.keys(rows[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
  const body=[keys.map(q).join(","),...rows.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
  await page.route("**/data/database/objectives.csv",r=>r.fulfill({status:200,contentType:"text/csv",body}));
  await page.goto(url+"?h446-central-delivery=1&mutation=1#overview",{waitUntil:"networkidle"});
  await page.locator("html[data-h446-central-delivery]").waitFor({state:"attached"});
  assert.equal(await page.locator("#overview .objectives li").first().textContent(),row.objective_text);
  await page.goto(url+"#overview",{waitUntil:"networkidle"});
  assert.equal(await page.locator("#overview .objectives li").first().textContent(),old);
  await page.close();
  // Test the real generated-marker path on a known registered route.
  const markedPage=await browser.newPage({viewport:{width:1600,height:900}});
  const markedId="013",markedUrl="http://127.0.0.1:8765/lessons/h446/lesson-"+markedId+"/index.html";
  await markedPage.goto(markedUrl+"#overview",{waitUntil:"networkidle"});
  const markerOrder=await markedPage.evaluate(()=>{
   const list=[...document.querySelectorAll("#overview .objectives li,#overview ul.objectives > li")];
   return list.findIndex(n=>n.children.length&&[...n.children].every(c=>c.matches('mark[data-rhsc-page-generated="true"].rhsc-shared-keyword')&&!c.children.length))+1;
  });
  assert.ok(markerOrder&&register[markedId][0].includes(markerOrder),"Expected registered generated objective marker");
  const markedRows=parseCurriculumCsv(fs.readFileSync("data/database/objectives.csv","utf8"),["course","lesson_id","objective_order","objective_text"]);
  const markedRow=markedRows.find(r=>r.course==="H446"&&r.lesson_id===markedId&&r.objective_order===String(markerOrder));
  const unchanged=markedRow.objective_text;
  markedRow.objective_text="TEST ONLY: "+unchanged;
  const markedBody=[keys.map(q).join(","),...markedRows.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
  await markedPage.route("**/data/database/objectives.csv",r=>r.fulfill({status:200,contentType:"text/csv",body:markedBody}));
  await markedPage.goto(markedUrl+"?h446-central-delivery=1&mutation=marker#overview",{waitUntil:"networkidle"});
  await markedPage.locator("html[data-h446-central-delivery]").waitFor({state:"attached"});
  const markedTarget=markedPage.locator("#overview .objectives li,#overview ul.objectives > li").nth(markerOrder-1);
  assert.equal(await markedTarget.textContent(),markedRow.objective_text);
  await markedTarget.locator('mark[data-rhsc-page-generated="true"].rhsc-shared-keyword').first().waitFor({state:"attached"});
  await markedPage.goto(markedUrl+"#overview",{waitUntil:"networkidle"});
  assert.equal(await markedTarget.textContent(),unchanged);
  await markedPage.close();
  console.log("H446_REGISTERED_PREVIEW "+JSON.stringify(results.map(r=>({id:r.id,connected:r.connected,retained:r.retained.length}))));
  console.log("PASS: 3524 source placements registered, six real browser comparisons and isolated objective cascade; retained runtime boundaries reported.");
 }finally{await browser.close();fs.writeFileSync(out+"/runtime-report.json",JSON.stringify(results,null,2)+"\n");}
})().catch(e=>{console.error(e);process.exitCode=1;});
