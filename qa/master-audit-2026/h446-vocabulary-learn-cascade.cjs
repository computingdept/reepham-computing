"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",file="data/database/vocabulary.csv",raw=fs.readFileSync(file,"utf8"),out="qa-output/h446-vocabulary-learn-cascade",marker=" QAONLYVOCABCASCADE";
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs"),rows=parseCurriculumCsv(raw,[]),row=rows.find(r=>r.course==="H446"&&r.lesson_id==="116"&&r.term_order==="2");
 assert.equal(row.term,"Loader");
 const old=row.definition,keys=Object.keys(rows[0]),quote=s=>'"'+String(s).replaceAll('"','""')+'"',csv=rs=>[keys.map(quote).join(","),...rs.map(r=>keys.map(k=>quote(r[k])).join(","))].join("\n")+"\n";
 const changed=csv(rows.map(r=>r===row?{...r,definition:r.definition+marker,retrieval_prompt:r.retrieval_prompt+marker}:r));
 const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1600,height:900}});let v=0;
 async function snap(){
 const state={};
 for(const id of ["116","117"]){
 await page.goto(origin+"/lessons/h446/lesson-"+id+"/index.html?qa="+(++v)+"#overview",{waitUntil:"networkidle"});
 await page.waitForFunction(()=>!!window.H446CentralObjectiveReport);
 state[id]=await page.evaluate(()=>({chips:[...document.querySelectorAll("#overview .vocab-tip")].map(n=>({term:n.textContent,definition:n.dataset.definition,aria:n.getAttribute("aria-label")})),intro:[...document.querySelectorAll("#overview .objective-vocab-stage")].map(n=>n.textContent),recall:[...document.querySelectorAll("#vocabulary .vocab-stage")].map(n=>n.textContent),visuals:[...document.querySelectorAll("#overview svg,#new-learning svg,#i-do svg,#we-do svg,#i-do pre,#we-do pre")].map(n=>n.outerHTML)}));
 }
 await page.goto(origin+"/lessons/h446/lesson-116/learn.html?qa="+(++v),{waitUntil:"networkidle"});
 await page.locator("#catchup-stage-title").waitFor({state:"visible"});
 await page.getByRole("button",{name:/^Go to I Do:/}).click();
 state.learn=await page.locator("#catchup-stage").innerText();state.report=await page.evaluate(()=>window.H446CentralLearnReport);
 return state;
 }
 try{
 const a=await snap();assert.ok(a["116"].chips.some(x=>x.term==="Loader"&&x.definition===old));assert.ok(a.learn.includes(old));assert.ok(a.report?.active);
 await page.route(/\/data\/database\/vocabulary\.csv(?:\?.*)?$/,r=>r.fulfill({status:200,contentType:"text/csv",body:changed}));
 const b=await snap();
 await page.unrouteAll();const c=await snap();
 const result={record:"H446:116:2",term:row.term,overview:b["116"].chips.some(x=>x.term===row.term&&x.definition===old+marker&&x.aria.includes(marker)),intro:b["116"].intro.some(x=>x.includes(marker)),recall:b["116"].recall.some(x=>x.includes(marker)),learn:b.learn.includes(old+marker)&&b.report?.active===true,unrelated:JSON.stringify(a["117"])===JSON.stringify(b["117"]),visuals:JSON.stringify(a["116"].visuals)===JSON.stringify(b["116"].visuals),restored:JSON.stringify(a)===JSON.stringify(c),sourceUnchanged:fs.readFileSync(file,"utf8")===raw};
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify({result,baseline:a,changed:b,restored:c},null,2));console.log("H446_VOCAB_LEARN_CASCADE "+JSON.stringify(result));assert.ok(Object.entries(result).filter(([k])=>!["record","term"].includes(k)).every(([,v])=>v===true));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
