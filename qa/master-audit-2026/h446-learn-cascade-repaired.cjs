"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-cascade-116",marker=" QAONLYH446CASCADE";
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const path="data/database/new_learning.csv",original=fs.readFileSync(path,"utf8"),rows=parseCurriculumCsv(original,[]),row=rows.find(r=>r.course==="H446"&&r.lesson_id==="116"&&r.stage_order==="4");
 assert.ok(row&&row.teaching_text);const old=row.teaching_text,newText=old+marker;
 const fields=Object.keys(rows[0]),cell=s=>'"'+String(s).replaceAll('"','""')+'"';
 const mutated=fields.map(cell).join(",")+"\n"+rows.map(r=>fields.map(k=>cell(r===row&&k==="teaching_text"?newText:r[k])).join(",")).join("\n")+"\n";
 const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1600,height:900}});fs.mkdirSync(out,{recursive:true});
 const norm=s=>String(s).replace(/\s+/g," ").trim();
 async function snapshot(mode){
  const result={};
  for(const id of ["116","117"]){
   await page.goto(origin+"/lessons/h446/lesson-"+id+"/index.html?qa="+mode+"#new-learning",{waitUntil:"networkidle"});
   await page.locator("#new-learning").waitFor({state:"attached"});
   result[id]={text:norm(await page.locator("#new-learning").textContent()),media:await page.locator("#new-learning svg,#new-learning img").evaluateAll(nodes=>nodes.map(n=>n.outerHTML))};
  }
  await page.goto(origin+"/lessons/h446/lesson-116/learn.html?qa="+mode,{waitUntil:"networkidle"});
  await page.locator("#catchup-stage-title").waitFor({state:"visible",timeout:30000});
  await page.getByRole("button",{name:/^Go to I Do:/}).click();
  result.learn={text:norm(await page.locator("#catchup-stage").innerText()),report:await page.evaluate(()=>window.H446CentralLearnReport||null)};
  return result;
 }
 try{
 const baseline=await snapshot("baseline");
 assert.ok(baseline["116"].text.includes(norm(old)));assert.ok(baseline.learn.text.includes(norm(old)));assert.ok(baseline.learn.report?.active);
 await page.route("**/data/database/new_learning.csv",r=>r.fulfill({status:200,contentType:"text/csv",body:mutated}));
 const changed=await snapshot("changed");
 await page.unroute("**/data/database/new_learning.csv");
 const restored=await snapshot("restored");
 const result={record:"H446:116:4",original:old,mutation:newText,classroom:changed["116"].text.includes(norm(newText)),learn:changed.learn.text.includes(norm(newText)),learnReport:changed.learn.report,unrelatedClassroom:JSON.stringify(baseline["117"])===JSON.stringify(changed["117"]),mediaUnchanged:JSON.stringify(baseline["116"].media)===JSON.stringify(changed["116"].media),restoration:JSON.stringify(baseline)===JSON.stringify(restored),sourceUnchanged:fs.readFileSync(path,"utf8")===original};
 fs.writeFileSync(out+"/report.json",JSON.stringify({result,baseline,changed,restored},null,2));
 console.log("H446_116_CASCADE_DIAGNOSTIC "+JSON.stringify(result));assert.ok(result.classroom&&result.learn&&result.learnReport?.active&&result.unrelatedClassroom&&result.mediaUnchanged&&result.restoration&&result.sourceUnchanged);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});