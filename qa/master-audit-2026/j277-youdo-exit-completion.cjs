"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/j277-youdo-exit";
const bankPath="/data/exam-questions/j277-rhs-practice-drafts.csv",mapPath="/data/exam-questions/j277-youdo-lesson-map.json",codePath="/lessons/j277/code-first-master-20261021.json";
const map=JSON.parse(fs.readFileSync("."+mapPath,"utf8")),code=JSON.parse(fs.readFileSync("."+codePath,"utf8"));
const protectedIds=new Set(["018","035","050","094","113","120","143","156","157"]);
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
(async()=>{
const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
const bank=new Map(parseCurriculumCsv(fs.readFileSync("."+bankPath,"utf8"),[]).map(r=>[r.rhs_question_id,r]));
const objectives=parseCurriculumCsv(fs.readFileSync("data/database/objectives.csv","utf8"),[]).filter(r=>r.course==="J277");
const ids=Array.from({length:164},(_,i)=>String(i+1).padStart(3,"0")).filter(id=>!protectedIds.has(id));
const controller=fs.readFileSync("assets/j277/year11-bank-preview.js","utf8"),allow=JSON.parse(controller.match(/var allowlist=(\[[^\n]+?\]);/)[1]);
const results=[],errors=[];let cursor=0;const browser=await chromium.launch({headless:true});
try{
const worker=async()=>{const page=await browser.newPage({viewport:{width:1600,height:900}});const requested=new Set();page.on("response",r=>{if(r.ok())requested.add(new URL(r.url()).pathname);});
try{while(cursor<ids.length){const id=ids[cursor++];requested.clear();try{
await page.goto(origin+"/lessons/j277/lesson-"+id+"/index.html?test=completion#you-do",{waitUntil:"networkidle",timeout:90000});
await page.waitForFunction(()=>document.readyState==="complete"&&!!document.querySelector("#you-do")&&!!document.querySelector("#exit"),null,{timeout:30000});
if(allow.includes(id))await page.waitForFunction(()=>document.querySelector("#you-do")?.dataset.rhsBankPreview==="true",null,{timeout:12000}).catch(()=>{});
await page.waitForFunction(()=>document.querySelector("#exit")?.dataset.exitSummaryDatabase==="true",null,{timeout:12000}).catch(()=>{});
await page.waitForTimeout(300);
const entry=code.lessons[id],slots=map.lessons.find(l=>l.lesson_id===id)?.additional_exam_practice||[];
const state=await page.evaluate(()=>{const yd=document.getElementById("you-do"),exit=document.getElementById("exit");return {bank:yd.dataset.rhsBankPreview==="true",text:yd.textContent,code:[...yd.querySelectorAll("pre,code")].map(x=>x.textContent),exitDB:exit.dataset.exitSummaryDatabase==="true",exitObjectives:[...exit.querySelectorAll(".exit-summary-objectives li")].map(x=>x.textContent),stages:yd.querySelectorAll(".rhs-y-stage,.youdo-question").length};});
const expected=objectives.filter(r=>r.lesson_id===id).sort((a,b)=>Number(a.objective_order)-Number(b.objective_order)).map(r=>{const t=r.objective_text.trim().replace(/[;.]+$/,"");return t?t[0].toUpperCase()+t.slice(1)+(/[?!]$/.test(t)?"":"."):"";});
const questionMatches=slots.map(s=>{const q=bank.get(s.rhs_question_id);return {id:s.rhs_question_id,metadata:!!q&&Number(q.marks)===s.marks&&q.ocr_reference===s.ocr_reference,rendered:!!q&&norm(state.text).includes(norm(q.rhs_question_text).replace(/\s*\[\d+(?:\s*marks?)?\]\s*$/i,""))};});
const result={id,codeExpected:!!entry,codeRequested:requested.has(codePath),starterPresent:!!entry&&state.code.some(s=>norm(s)===norm(entry.starter)),bankExpected:allow.includes(id),bankActive:state.bank,bankRequested:requested.has(bankPath)&&requested.has(mapPath),questionMatches,exitDB:state.exitDB,exitMatch:JSON.stringify(state.exitObjectives.map(norm))===JSON.stringify(expected.map(norm)),exitSourceRequested:requested.has("/data/database/objectives.csv")&&requested.has("/data/database/vocabulary.csv"),stages:state.stages};results.push(result);
console.log("J277_EXISTING_ROUTE "+JSON.stringify({...result,questionMatches:questionMatches.map(q=>[q.id,q.metadata,q.rendered])}));
}catch(e){errors.push({id,error:String(e.message)});results.push({id,error:String(e.message)});}}}finally{await page.close();}};await Promise.all(Array.from({length:8},worker));
const page=await browser.newPage({viewport:{width:1600,height:900}});try{
const id="155",marker="QA ONLY central objective",original=objectives.find(r=>r.lesson_id===id&&r.objective_order==="3").objective_text;
await page.route("**/data/database/objectives.csv",async route=>{const r=await route.fetch(),body=await r.text();assert.ok(body.includes(original));await route.fulfill({response:r,body:body.replace(original,marker)});});
await page.goto(origin+"/lessons/j277/lesson-155/index.html?test=exit-mutation#exit",{waitUntil:"networkidle"});
await page.locator("#exit .exit-summary-objectives li").filter({hasText:marker}).waitFor({state:"attached",timeout:30000});console.log("J277_EXIT_MUTATION_PASS");
await page.unroute("**/data/database/objectives.csv");await page.goto(origin+"/lessons/j277/lesson-155/index.html?test=exit-restore#exit",{waitUntil:"networkidle"});await page.locator("#exit .exit-summary-objectives li").filter({hasText:original}).waitFor({state:"attached",timeout:30000});console.log("J277_EXIT_RESTORE_PASS");
}catch(e){errors.push({test:"exit-mutation",error:String(e.message)});}finally{await page.close();}
}finally{await browser.close();}
const summary={routes:results.length,codeMasterEntries:results.filter(r=>r.codeExpected).length,codeSourceAndStarter:results.filter(r=>r.codeRequested&&r.starterPresent).length,bankExpected:results.filter(r=>r.bankExpected).length,bankActive:results.filter(r=>r.bankActive&&r.bankRequested).length,mappedSlots:results.filter(r=>r.bankExpected).flatMap(r=>r.questionMatches||[]).length,renderedMappedSlots:results.filter(r=>r.bankActive&&r.bankRequested).flatMap(r=>r.questionMatches||[]).filter(q=>q.metadata&&q.rendered).length,exitConnected:results.filter(r=>r.exitDB&&r.exitMatch&&r.exitSourceRequested).length,errors};
assert.equal(results.length,155);fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/register.json",JSON.stringify({baseline:"a57895ad2185ad06845c7a4ada6fd74af49dbe11",summary,results},null,2)+"\n");console.log("J277_YOUDO_EXIT_SUMMARY "+JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1;});