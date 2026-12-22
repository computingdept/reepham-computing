"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-review-recall-cascade",file="data/database/vocabulary.csv",raw=fs.readFileSync(file,"utf8"),marker="QAONLYCASCADE";
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const csv=rows=>{const keys=Object.keys(rows[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';return [keys.map(q).join(","),...rows.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";};
 const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1600,height:900}}),results=[];
 const open=async(id,mode)=>{await page.goto(origin+"/lessons/h446/lesson-"+id+"/index.html?qa="+mode+"#vocabulary",{waitUntil:"networkidle"});await page.waitForFunction(()=>!!window.H446CentralObjectiveReport);};
 const snap=()=>page.evaluate(()=>({cards:[...document.querySelectorAll("#vocabulary .vocab-stage")].map(n=>({prompt:n.querySelector(".vocab-question")?.textContent,answer:n.querySelector(".vocab-answer-value")?.textContent,answerHtml:n.querySelector(".vocab-answer")?.outerHTML,html:n.outerHTML})),overview:document.querySelector("#overview")?.innerHTML,recall:window.H446CentralObjectiveReport?.core?.vocabulary_recall_only,full:window.H446CentralObjectiveReport?.core?.vocabulary_standard}));
 try{
 for(const id of ["024","035"]){
 const rows=parseCurriculumCsv(raw,[]),review=rows.filter(r=>r.course==="H446"&&r.lesson_id===id);
 assert.equal(review.length,8);
 await open(id,"baseline");const a=await snap();
 assert.equal(a.cards.length,8);assert.equal(a.recall.connected.length,8);
 for(const r of review){const card=a.cards[Number(r.term_order)-1];assert.equal(card.prompt,r.retrieval_prompt);assert.equal(card.answer,r.term);r.retrieval_prompt+=" "+marker;}
 await page.route("**/"+file,r=>r.fulfill({status:200,contentType:"text/csv",body:csv(rows)}));
 await open(id,"changed");const b=await snap();
 const report={id,connected:b.recall.connected.length,changed:b.cards.filter((c,i)=>c.prompt===a.cards[i].prompt+" "+marker).length,answersPreserved:b.cards.every((c,i)=>c.answerHtml===a.cards[i].answerHtml),overviewPreserved:b.overview===a.overview};
 await page.unroute("**/"+file);await open(id,"restored");const c=await snap();
 report.restored=JSON.stringify(c.cards)===JSON.stringify(a.cards)&&c.overview===a.overview;report.sourceUnchanged=fs.readFileSync(file,"utf8")===raw;results.push(report);console.log("H446_REVIEW_RECALL "+JSON.stringify(report));
 assert.equal(report.connected,8);assert.equal(report.changed,8);assert.ok(report.answersPreserved&&report.overviewPreserved&&report.restored&&report.sourceUnchanged);
 }
 }finally{await browser.close();fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify(results,null,2));}
 assert.equal(results.length,2);
})().catch(e=>{console.error(e);process.exitCode=1;});
