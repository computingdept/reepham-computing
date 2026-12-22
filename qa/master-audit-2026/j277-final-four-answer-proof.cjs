"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const bankPath="data/exam-questions/j277-rhs-practice-drafts.csv",raw=fs.readFileSync(bankPath,"utf8"),out="qa-output/j277-final-four-answer-proof",marker="QAONLYCASCADE";
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const rows=parseCurriculumCsv(raw,[]),map=JSON.parse(fs.readFileSync("data/exam-questions/j277-youdo-lesson-map.json","utf8"));
 const cases={"140":["RHS-J277-129"],"150":["RHS-J277-055","RHS-J277-169","RHS-J277-225"]};
 const csv=rs=>{const keys=Object.keys(rs[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';return [keys.map(q).join(","),...rs.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";};
 const parts=s=>String(s).split(/;\s*|\r?\n+/).map(x=>x.trim()).filter(Boolean);
 const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1600,height:900}}),results=[];let visit=0;
 const go=async lesson=>{await page.goto("http://127.0.0.1:8765/lessons/j277/lesson-"+lesson+"/index.html?qa="+(++visit)+"#you-do",{waitUntil:"networkidle"});await page.waitForFunction(()=>document.querySelector("#you-do")?.dataset.rhsBankPreview==="true");};
 const snap=()=>page.evaluate(()=>[...document.querySelectorAll("#you-do .rhs-bank-review-stage")].map(n=>({text:n.textContent,points:[...n.querySelectorAll(".rhs-bank-answer-list > .rhs-bank-answer-point")].map(x=>x.textContent),model:n.querySelector(".rhs-feedback-model")?.textContent||null,markup:n.innerHTML,ticks:n.querySelectorAll(".rhs-award-tick").length,rule:n.querySelector(".rhs-bank-scoring > p")?.textContent||""})));
 try{
 for(const [lesson,ids] of Object.entries(cases)){
 const assignments=map.lessons.find(l=>l.lesson_id===lesson).additional_exam_practice;
 await go(lesson);const a=await snap();
 for(const id of ids){const i=assignments.findIndex(s=>s.rhs_question_id===id),r=rows.find(r=>r.rhs_question_id===id),card=a[i];const report={lesson,id,points:card.points,model:card.model,expected:parts(r.rhs_verified_answer_points),exactParts:JSON.stringify(card.points)===JSON.stringify(parts(r.rhs_verified_answer_points)),ruleMatches:card.rule===r.rhs_verified_marking_rule};console.log("J277_FOUR_BASELINE "+JSON.stringify(report));assert.ok(report.exactParts&&report.ruleMatches,JSON.stringify(report));}
 const copy=rows.map(r=>({...r}));for(const id of ids)copy.find(r=>r.rhs_question_id===id).rhs_verified_answer_points+=" "+marker;
 const pattern=/\/data\/exam-questions\/j277-rhs-practice-drafts\.csv(?:\?.*)?$/;let intercepted=0;
 await page.route(pattern,r=>{intercepted++;return r.fulfill({status:200,contentType:"text/csv",body:csv(copy)});});await go(lesson);const b=await snap();assert.ok(intercepted>0);
 for(const id of ids){const i=assignments.findIndex(s=>s.rhs_question_id===id),r=copy.find(r=>r.rhs_question_id===id);assert.deepEqual(b[i].points,parts(r.rhs_verified_answer_points));assert.equal(b[i].markup.replace(" "+marker,""),a[i].markup);}
 const selected=new Set(ids.map(id=>assignments.findIndex(s=>s.rhs_question_id===id)));assert.deepEqual(b.filter((_,i)=>!selected.has(i)),a.filter((_,i)=>!selected.has(i)));
 await page.unroute(pattern);await go(lesson);assert.deepEqual(await snap(),a);
 results.push({lesson,verified:ids.length,changed:ids.length,restored:true,otherCardsPreserved:true});console.log("J277_FOUR_CASCADE "+JSON.stringify(results.at(-1)));
 }
 }finally{await browser.close();fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify(results,null,2));}
 assert.equal(results.reduce((n,r)=>n+r.verified,0),4);assert.equal(fs.readFileSync(bankPath,"utf8"),raw);
})().catch(e=>{console.error(e);process.exitCode=1;});
