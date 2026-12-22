"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-final-safe-sweep",norm=s=>String(s??"").replace(/\s+/g," ").trim(),marker="QAONLYCASCADE";
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const csv=rows=>{const keys=Object.keys(rows[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';return [keys.map(q).join(","),...rows.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";};
 const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1600,height:900}}),results=[];
 const go=async(id,phase,mode)=>{await page.goto(origin+"/lessons/h446/lesson-"+id+"/index.html?qa="+mode+"#"+phase,{waitUntil:"networkidle"});await page.waitForFunction(()=>!!window.H446CentralObjectiveReport);};
 try{
 for(const t of [{id:"028",table:"i_do",order:"1",phase:"i-do",selector:"#i-do .ido-step p",rich:true},{id:"002",table:"new_learning",order:"4",phase:"new-learning",selector:"#new-learning .nl-stage",title:"Add using binary carries"},{id:"027",table:"new_learning",order:"1",phase:"new-learning",selector:"#new-learning .nl-reference-note"}]){
 const file="data/database/"+t.table+".csv",raw=fs.readFileSync(file,"utf8"),rows=parseCurriculumCsv(raw,[]),row=rows.find(r=>r.course==="H446"&&r.lesson_id===t.id&&r.stage_order===t.order&&(t.table!=="i_do"||r.example_order==="1")),field=t.table==="i_do"?"stage_text":"teaching_text";
 assert.ok(row);
 await go(t.id,t.phase,"baseline");
 const target=t.title?page.locator(t.selector).filter({has:page.locator("h2",{hasText:t.title})}).locator(":scope > p"):page.locator(t.selector).first();
 const snap=()=>target.evaluate(n=>({text:n.textContent,inline:[...n.children].map(x=>x.outerHTML),html:n.outerHTML}));
 const media=()=>page.locator("#"+t.phase+" svg,#"+t.phase+" img,#"+t.phase+" pre,#"+t.phase+" table").evaluateAll(ns=>ns.map(n=>n.outerHTML));
 const before=await snap(),oldMedia=await media();assert.ok(norm(row[field]).includes(norm(before.text)));
 row[field]=norm(row[field]).replace(norm(before.text),marker+" "+norm(before.text));
 await page.route("**/"+file,r=>r.fulfill({status:200,contentType:"text/csv",body:csv(rows)}));
 await go(t.id,t.phase,"changed");const after=await snap(),afterMedia=await media();
 await page.unroute("**/"+file);await go(t.id,t.phase,"restored");const restored=await snap();
 const report={id:t.id,changed:norm(after.text)===marker+" "+norm(before.text),inlinePreserved:JSON.stringify(before.inline)===JSON.stringify(after.inline),mediaPreserved:JSON.stringify(oldMedia)===JSON.stringify(afterMedia),restored:restored.html===before.html,sourceUnchanged:fs.readFileSync(file,"utf8")===raw};results.push(report);console.log("H446_FINAL_SWEEP_MUTATION "+JSON.stringify(report));}
 }finally{await browser.close();fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify(results,null,2));}
 assert.equal(results.length,3);assert.ok(results.every(r=>r.changed&&r.inlinePreserved&&r.mediaPreserved&&r.restored&&r.sourceUnchanged));
})().catch(e=>{console.error(e);process.exitCode=1;});
