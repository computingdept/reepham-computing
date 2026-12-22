"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const file="data/database/do_now.csv",raw=fs.readFileSync(file,"utf8"),out="qa-output/j277-revision-recall-acceptance",origin="http://127.0.0.1:8765",marker="QAONLYCASCADE";
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs"),{createRevisionPracticeIndex}=await import("../../tools/revision/j277-practice-read-model.mjs");
 const read=p=>fs.readFileSync(p,"utf8"),model=createRevisionPracticeIndex({retrievalCsv:raw,examCsv:read("data/exam-questions/j277-rhs-practice-drafts.csv"),coverageCsv:read("data/database/j277_specification_coverage.csv"),examSelection:JSON.parse(read("tools/revision/j277-exam-selection.json"))}),rows=parseCurriculumCsv(raw,[]);
 const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1600,height:900}}),results=[];let visit=0;
 const open=async unit=>{await page.goto(origin+"/tools/revision/j277-practice-preview.html?unit="+unit+"&qa="+(++visit),{waitUntil:"networkidle"});await page.waitForFunction(()=>!document.getElementById("app").hidden,null,{timeout:20000});};
 const snap=()=>page.evaluate(()=>({source:document.getElementById("source").textContent,question:document.getElementById("question").textContent,position:document.getElementById("position").textContent,answer:document.getElementById("answer").textContent,held:document.getElementById("held").textContent}));
 const quote=s=>'"'+String(s).replaceAll('"','""')+'"',keys=Object.keys(rows[0]),csv=rs=>[keys.map(quote).join(","),...rs.map(r=>keys.map(k=>quote(r[k])).join(","))].join("\n")+"\n";
 try{
 for(const unit of Object.keys(model.byUnit)){
 await open(unit);assert.equal(await page.locator("#unit option").count(),11);assert.equal(await page.locator("#unit").inputValue(),unit);
 await page.frameLocator("#guide").locator("main").waitFor();const guide=await page.frameLocator("#guide").locator("main").innerHTML();
 assert.ok(guide.includes("Essential Knowledge")&&!guide.includes("<h3>Exam Practice</h3>"));
 const first=await snap(),item=model.byUnit[unit].recall.find(x=>first.source.startsWith(x.id+" · "));
 assert.ok(item,"No eligible recall question "+unit);assert.equal(first.question,item.record.question);
 await page.locator("#reveal").click();const revealed=await snap();assert.ok(revealed.answer.includes(item.record.answer)||item.record.format==="worked_answer");
 if(await page.locator("#next").isEnabled()){await page.locator("#next").click();assert.notEqual((await snap()).source,first.source);await page.locator("#previous").click();assert.equal((await snap()).source,first.source);}
 await page.locator("#exam").click();const exam=await snap();const examItem=model.byUnit[unit].exam.find(x=>exam.source.startsWith(x.id+" · "));assert.ok(examItem,"No eligible exam question "+unit);assert.equal(exam.question,examItem.record.rhs_question_text);
 await page.locator("#reveal").click();assert.ok((await snap()).answer.trim());
 await page.locator("#recall").click();assert.equal((await snap()).source,first.source);
 const row=rows.find(r=>r.question_id===item.id&&r.course==="J277");assert.ok(row);const changed=rows.map(r=>r===row?{...r,question:r.question+" "+marker}:r);
 await page.route(/\/data\/database\/do_now\.csv(?:\?.*)?$/,r=>r.fulfill({status:200,contentType:"text/csv",body:csv(changed)}));
 try{await open(unit);const a=await snap();assert.equal(a.source,first.source);assert.equal(a.question,first.question+" "+marker);assert.equal(await page.frameLocator("#guide").locator("main").innerHTML(),guide);}finally{await page.unroute(/\/data\/database\/do_now\.csv(?:\?.*)?$/);}
 await open(unit);assert.equal((await snap()).question,first.question);
 results.push({unit,recallCandidates:model.byUnit[unit].recall.length,examCandidates:model.byUnit[unit].exam.length,recallId:item.id,examId:examItem.id,guidePreserved:true,cascade:true,restored:true});console.log("J277_REVISION_UNIT "+JSON.stringify(results.at(-1)));
 }
 }finally{await browser.close();fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify(results,null,2));}
 assert.equal(results.length,11);assert.equal(fs.readFileSync(file,"utf8"),raw);console.log("J277_REVISION_ACCEPTANCE "+JSON.stringify({units:11,cascadeTests:11,sourceUnchanged:true}));
})().catch(e=>{console.error(e);process.exitCode=1;});
