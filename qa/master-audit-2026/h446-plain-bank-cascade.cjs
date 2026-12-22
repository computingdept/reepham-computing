"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright"),raw=fs.readFileSync("data/exam-questions/h446-rhs-practice-drafts.csv","utf8"),register=JSON.parse(fs.readFileSync("data/database/h446-plain-bank-register.json","utf8")),out="qa-output/h446-plain-bank-cascade",marker="QAONLYCASCADE";
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const csv=rs=>{const keys=Object.keys(rs[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';return [keys.map(q).join(","),...rs.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";};
 const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1600,height:900}}),results=[];
 let visit=0;const go=async(lesson,off=false)=>{await page.goto("http://127.0.0.1:8765/lessons/h446/lesson-"+lesson+"/index.html?qa=plain"+(++visit)+(off?"&h446-bank-plain=0":"")+"#you-do",{waitUntil:"networkidle"});return off?null:await page.evaluate(async()=>await window.H446PlainBankReady);};
 const snap=()=>page.evaluate(()=>[...document.querySelectorAll("#you-do .youdo-question")].map(c=>({id:c.dataset.rhsBankId||"",prompt:c.querySelector(".youdo-question-prompt")?.innerHTML,answer:c.querySelector(".youdo-solution")?.innerHTML,visuals:[...c.querySelectorAll("svg,img,table,pre")].map(n=>n.outerHTML)})));
 try{
 for(const lesson of new Set(register.placements.map(p=>p.lesson))){
 const items=register.placements.filter(p=>p.lesson===lesson);
 await go(lesson,true);const original=await snap();const report=await go(lesson),baseline=await snap();
 assert.equal(report.connected.length,items.length,JSON.stringify(report));assert.equal(report.held.length,0);assert.ok(report.connected.every(x=>!x.changed));assert.deepEqual(baseline,original);
 const rows=parseCurriculumCsv(raw,[]);for(const p of items){const r=rows.find(r=>r.rhs_question_id===p.bankId);r.rhs_question_text=r.rhs_question_text.replace(/\s*\[\d+\]$/," "+marker+" ["+p.marks+"]");r.rhs_verified_answer_points+=" "+marker;r.rhs_verified_marking_rule+=" "+marker;}
 const pattern=/\/data\/exam-questions\/h446-rhs-practice-drafts\.csv(?:\?.*)?$/;let intercepted=0;const mutated=csv(rows);assert.ok(mutated.includes(marker));await page.route(pattern,r=>{intercepted++;return r.fulfill({status:200,contentType:"text/csv",headers:{"Cache-Control":"no-store"},body:mutated});});
 const changedReport=await go(lesson),changed=await snap();assert.equal(changedReport.connected.length,items.length,JSON.stringify(changedReport));console.log("H446_PLAIN_INTERCEPT "+JSON.stringify({lesson,intercepted,report:changedReport}));assert.ok(intercepted>0,"No database response intercepted");assert.ok(changedReport.connected.every(x=>x.changed),JSON.stringify(changedReport));
 for(const p of items){const a=baseline.find(c=>c.id===p.bankId),b=changed.find(c=>c.id===p.bankId);assert.ok(b.prompt.includes(marker)&&b.answer.split(marker).length===3);assert.deepEqual(b.visuals,a.visuals);assert.equal(b.prompt.replace(" "+marker,""),a.prompt);assert.equal(b.answer.replaceAll(" "+marker,""),a.answer);}
 const selected=new Set(items.map(p=>p.bankId));assert.deepEqual(changed.filter(c=>!selected.has(c.id)),baseline.filter(c=>!selected.has(c.id)));
 await page.unroute(pattern);await go(lesson);assert.deepEqual(await snap(),baseline);
 results.push({lesson,connected:items.length,baselineParity:true,questionAnswerRuleChanged:true,otherCardsPreserved:true,restored:true});console.log("H446_PLAIN_BANK "+JSON.stringify(results.at(-1)));
 }
 }finally{await browser.close();fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify(results,null,2));}
 assert.equal(results.reduce((n,r)=>n+r.connected,0),12);assert.equal(fs.readFileSync("data/exam-questions/h446-rhs-practice-drafts.csv","utf8"),raw);
})().catch(e=>{console.error(e);process.exitCode=1;});
