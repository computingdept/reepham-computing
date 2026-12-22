"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-worked-assessment-cascade";
const norm=s=>String(s??"").replace(/\s+/g," ").trim(),marker="QAONLYCASCADE";
(async()=>{
const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
const {fingerprint}=await import("../../assets/rhs-youdo/exam-feedback-preview.mjs");
const csv=rows=>{const keys=Object.keys(rows[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';return [keys.map(q).join(","),...rows.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";};
const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1600,height:900}}),results=[];
const open=async(id,phase,mode)=>{await page.goto(origin+"/lessons/h446/lesson-"+id+"/index.html?qa="+mode+"#"+phase,{waitUntil:"networkidle"});await page.waitForFunction(()=>!!window.H446CentralObjectiveReport,{},{timeout:30000});};
const snap=async selector=>page.locator(selector).evaluate(n=>({text:n.textContent,html:n.outerHTML}));
try{
for(const t of [{id:"100",table:"i_do",prefix:"ido",code:false},{id:"100",table:"we_do",prefix:"wedo",code:false},{id:"001",table:"i_do",prefix:"ido",code:true},{id:"009",table:"i_do",prefix:"ido",code:true,listing:true},{id:"014",table:"we_do",prefix:"wedo",code:true,listing:true},{id:"272",table:"i_do",prefix:"ido",code:true,listing:true,sql:true},{id:"072",table:"i_do",prefix:"ido",code:false},{id:"091",table:"i_do",prefix:"ido",code:false},...["006","023","027","030"].map(id=>({id,table:"i_do",prefix:"ido",code:true}))]){
const phase=t.table.replace("_","-"),owner="#"+phase+" ."+t.prefix+"-example ."+t.prefix+"-step",selector=owner+" "+(t.code?"pre":":scope > p");
const target=page.locator(owner).first().locator(t.code?"pre":":scope > p").first();
const path="data/database/"+t.table+".csv",original=fs.readFileSync(path,"utf8"),rows=parseCurriculumCsv(original,[]),row=rows.find(r=>r.course==="H446"&&r.lesson_id===t.id&&r.example_order==="1"&&r.stage_order==="1");
await open(t.id,phase,"baseline");
const baseline=await target.textContent(),baselineTarget=await target.evaluate(n=>n.outerHTML),baselineReport=await page.evaluate(()=>window.H446CentralObjectiveReport),section=await snap("#"+phase),media=await page.locator("#"+phase+" svg,#"+phase+" img,#"+phase+" table").evaluateAll(ns=>ns.map(n=>n.outerHTML));
let expected;
if(t.code){const codes=JSON.parse(row.stage_code);assert.equal(codes.length,1);expected=baseline+"\n"+(t.listing?(t.sql?"-- ":"// "):"")+marker;row.stage_code=JSON.stringify([expected]);}
else{assert.ok(norm(row.stage_text).includes(norm(baseline)));expected=marker+" "+norm(baseline);row.stage_text=norm(row.stage_text).replace(norm(baseline),expected);}
await page.route("**/"+path,r=>r.fulfill({status:200,contentType:"text/csv",body:csv(rows)}));
await open(t.id,phase,"changed");const actual=await target.textContent();const listingPreserved=!t.listing||await target.evaluate(n=>n.hasAttribute("data-classroom-code-zoom")&&n.querySelectorAll(".h446-code-line").length===n.textContent.split("\n").length&&!!n.querySelector(".h446-cs-comment"));if(t.code)console.log("H446_CODE_ROUTE_DIAGNOSTIC "+JSON.stringify({baseline,expected,actual,baselineTarget,changedTarget:await target.evaluate(n=>n.outerHTML),baselineCode:baselineReport?.core?.structured_code,changedCode:await page.evaluate(()=>window.H446CentralObjectiveReport?.core?.structured_code),error:await page.evaluate(()=>window.H446CentralObjectiveReport?.error)}));
const sameMedia=JSON.stringify(media)===JSON.stringify(await page.locator("#"+phase+" svg,#"+phase+" img,#"+phase+" table").evaluateAll(ns=>ns.map(n=>n.outerHTML)));
await page.unroute("**/"+path);
await open(t.id,phase,"restored");const restored=await snap("#"+phase);
const report={...t,changed:norm(actual)===norm(expected),listingPreserved,mediaUnchanged:sameMedia,restored:restored.text===section.text,sourceUnchanged:fs.readFileSync(path,"utf8")===original};results.push(report);console.log("H446_WORKED_NORMAL "+JSON.stringify(report));
}
const bankPath="data/exam-questions/h446-rhs-practice-drafts.csv",configPath="data/exam-questions/exam-feedback-pilot.json",bank=fs.readFileSync(bankPath,"utf8"),configs=fs.readFileSync(configPath,"utf8"),rows=parseCurriculumCsv(bank,[]),id="RHS-H446-042",row=rows.find(r=>r.rhs_question_id===id),config=JSON.parse(configs);
assert.ok(row&&config[id]);const card=page.locator('#you-do [data-rhs-bank-id="'+id+'"]'),model=card.locator(".rhs-feedback-model");
const go=async mode=>{await open("184","you-do",mode);};
await go("assessment-baseline");await model.waitFor({state:"attached",timeout:30000});const baseline=await card.evaluate(n=>({prompt:n.querySelector(".youdo-question-prompt").outerHTML,solution:n.querySelector(".youdo-solution").innerHTML,ticks:n.querySelectorAll(".rhs-award-tick").length}));
assert.equal(baseline.ticks,5);
// The existing reviewed marking configuration must reject an unreviewed
// wording edit. Do not weaken that guard or change actual assessment content.
row.rhs_verified_marking_rule+=" "+marker;
await page.route("**/"+bankPath,r=>r.fulfill({status:200,contentType:"text/csv",body:csv(rows)}));
await go("assessment-unreviewed");await page.waitForTimeout(1200);
const rejected=(await model.count())===0;
// Simulate the existing reviewed-data update contract in disposable responses.
// No new marking points or tariffs: only test marker in existing rule and
// matching review fingerprint. Real changes require teacher moderation.
config[id].fingerprint=fingerprint(row);
await page.route("**/"+configPath,r=>r.fulfill({status:200,contentType:"application/json",body:JSON.stringify(config)}));
await go("assessment-coordinated");await model.waitFor({state:"attached",timeout:30000});
const changed=await card.evaluate(n=>({prompt:n.querySelector(".youdo-question-prompt").outerHTML,solution:n.querySelector(".youdo-solution").innerHTML,ticks:n.querySelectorAll(".rhs-award-tick").length}));
await page.unroute("**/"+bankPath);await page.unroute("**/"+configPath);
await go("assessment-restored");await model.waitFor({state:"attached",timeout:30000});
const restored=await card.evaluate(n=>({prompt:n.querySelector(".youdo-question-prompt").outerHTML,solution:n.querySelector(".youdo-solution").innerHTML,ticks:n.querySelectorAll(".rhs-award-tick").length}));
const report={id:"184",question:id,unreviewedRejected:rejected,coordinatedRuleUpdate:changed.solution.includes(marker),promptUnchanged:changed.prompt===baseline.prompt,marksUnchanged:changed.ticks===5,restored:JSON.stringify(restored)===JSON.stringify(baseline),sourceUnchanged:fs.readFileSync(bankPath,"utf8")===bank&&fs.readFileSync(configPath,"utf8")===configs};
results.push(report);console.log("H446_YOUDO_NORMAL "+JSON.stringify(report));
}finally{fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify(results,null,2));await browser.close();}
assert.equal(results.length,13);assert.ok(results.slice(0,12).every(r=>r.changed&&r.listingPreserved&&r.mediaUnchanged&&r.restored&&r.sourceUnchanged));const r=results[12];assert.ok(r.unreviewedRejected&&r.coordinatedRuleUpdate&&r.promptUnchanged&&r.marksUnchanged&&r.restored&&r.sourceUnchanged);
})().catch(e=>{console.error(e);process.exitCode=1;});