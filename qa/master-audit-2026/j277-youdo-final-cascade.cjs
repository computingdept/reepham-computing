"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const bankPath="data/exam-questions/j277-rhs-practice-drafts.csv",configPath="data/exam-questions/exam-feedback-pilot.json",raw=fs.readFileSync(bankPath,"utf8"),rawConfig=fs.readFileSync(configPath,"utf8"),marker="QAONLYCASCADE",id="RHS-J277-026";
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs"),{fingerprint}=await import("../../assets/rhs-youdo/exam-feedback-preview.mjs");
 const rows=parseCurriculumCsv(raw,[]),row=rows.find(r=>r.rhs_question_id===id),configs=JSON.parse(rawConfig);
 const csv=rs=>{const keys=Object.keys(rs[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';return [keys.map(q).join(","),...rs.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";};
 const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1600,height:900}}),out="qa-output/j277-youdo-final-cascade";
 const go=async mode=>{await page.goto("http://127.0.0.1:8765/lessons/j277/lesson-096/index.html?qa="+mode+"#you-do",{waitUntil:"networkidle"});await page.waitForFunction(()=>document.querySelector("#you-do")?.dataset.rhsBankPreview==="true");};
 const snap=()=>page.evaluate(()=>{const host=document.querySelector("#you-do"),reviews=[...host.querySelectorAll(".rhs-bank-review-stage")],questionCards=[...host.querySelectorAll(".rhs-bank-question-stage .rhs-bank-card")];const capture=n=>({text:n.textContent,markup:n.innerHTML,ticks:n.querySelectorAll(".rhs-award-tick").length,model:n.querySelector(".rhs-feedback-model")?.textContent||null,answerPoints:n.querySelector(".rhs-bank-scoring")?.textContent||null});return {questions:questionCards.map(n=>n.textContent),reviews:reviews.map(capture),visuals:[...host.querySelectorAll("svg,img,table")].map(n=>n.outerHTML)};});
 try{
 await go("baseline");const a=await snap();assert.equal(a.reviews.length,4);assert.equal(a.reviews[0].ticks,1);assert.ok(a.reviews[0].model);
 row.rhs_question_text=row.rhs_question_text.replace(/\s*\[1\]\s*$/, " "+marker+" [1]");
 row.model_student_answer+=" "+marker;row.rhs_verified_marking_rule+=" "+marker;
 const bankPattern="**/"+bankPath+"*",configPattern="**/"+configPath+"*";
 await page.route(bankPattern,r=>r.fulfill({status:200,contentType:"text/csv",body:csv(rows)}));
 await go("unreviewed");const u=await snap();assert.equal(u.reviews[0].ticks,0);assert.equal(u.reviews[0].model,null);
 configs[id].fingerprint=fingerprint(row);
 await page.route(configPattern,r=>r.fulfill({status:200,contentType:"application/json",body:JSON.stringify(configs)}));
 await go("reviewed");const b=await snap();
 const report={questionChanged:b.questions[0].includes(marker)&&b.reviews[0].text.includes(marker),answerChanged:b.reviews[0].model?.includes(marker)||false,ruleChanged:b.reviews[0].answerPoints?.includes(marker)||false,ticksPreserved:b.reviews[0].ticks===1,unreviewedRejected:u.reviews[0].model===null,otherAnswersPreserved:JSON.stringify(a.reviews.slice(1).map(x=>x.text))===JSON.stringify(b.reviews.slice(1).map(x=>x.text)),visualsPreserved:JSON.stringify(a.visuals)===JSON.stringify(b.visuals)};
 await page.unroute(bankPattern);await page.unroute(configPattern);await go("restored");const c=await snap();report.restored=JSON.stringify(a.questions)===JSON.stringify(c.questions)&&JSON.stringify(a.reviews.map(x=>x.text))===JSON.stringify(c.reviews.map(x=>x.text));report.sourceUnchanged=raw===fs.readFileSync(bankPath,"utf8")&&rawConfig===fs.readFileSync(configPath,"utf8");
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify(report,null,2));console.log("J277_YOUDO_FINAL_CASCADE "+JSON.stringify(report));assert.ok(Object.values(report).every(Boolean));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
