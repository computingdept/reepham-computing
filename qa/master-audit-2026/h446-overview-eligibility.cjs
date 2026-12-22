"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright"),crypto=require("node:crypto");
const norm=s=>String(s??"").replace(/\s+/g," ").trim(),fold=s=>norm(s).normalize("NFKC").toLowerCase(),out="qa-output/h446-overview-eligibility";
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs"),rows=parseCurriculumCsv(fs.readFileSync("data/database/vocabulary.csv","utf8"),[]).filter(r=>r.course==="H446"),old=JSON.parse(fs.readFileSync("captured/h446-ordinary-core-coverage/report.json","utf8")),keys=old.detail.vocabulary_full.unresolved.map(x=>x.key),prov=JSON.parse(fs.readFileSync("data/database/h446-exact-placement-provenance.json","utf8"));
 assert.equal(keys.length,152);
 const browser=await chromium.launch({headless:true}),page=await browser.newPage(),results=[],extra=[];
 try{
 for(const id of new Set(keys.map(k=>k.split(":")[0]))){
 const path="lessons/h446/lesson-"+id+"/index.html",bytes=fs.readFileSync(path),sha=crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");assert.equal(sha,prov.authoring_blob_sha[id]);
 const nodes=await page.evaluate(html=>{const d=new DOMParser().parseFromString(html,"text/html");return {chips:[...d.querySelectorAll("#overview .vocab-intro-list .vocab-tip")].map(n=>({term:n.textContent,definition:n.getAttribute("data-definition"),aria:n.getAttribute("aria-label")})),intro:[...d.querySelectorAll("#overview .objective-vocab-stage")].map(n=>({term:n.querySelector("h2")?.textContent,definition:n.querySelector("[data-objective-vocab-definition] p")?.textContent})),recall:[...d.querySelectorAll("#vocabulary .vocab-stage")].map(n=>({term:n.querySelector(".vocab-answer-value")?.textContent,prompt:n.querySelector(".vocab-question")?.textContent,definition:n.querySelector(".vocab-answer p")?.textContent}))};},bytes.toString("utf8"));
 for(const row of rows.filter(r=>r.lesson_id===id&&keys.includes(id+":"+r.term_order))){
 const matches=nodes.chips.filter(n=>norm(n.term)===norm(row.term)),intros=nodes.intro.filter(n=>norm(n.term)===norm(row.term)),caseMatches=nodes.chips.filter(n=>fold(n.term)===fold(row.term)),sameDefinition=nodes.chips.filter(n=>norm(n.definition)===norm(row.definition)||norm(n.definition)===norm(row.retrieval_prompt));
 const reason=matches.length===1&&intros.length===1?norm(matches[0].definition)===norm(row.retrieval_prompt)&&norm(intros[0].definition)===norm(row.retrieval_prompt)?"exact retrieval prompt overview": "exact term other definition":caseMatches.length===1?"case or Unicode variant":matches.length>1?"duplicate chip":sameDefinition.length===1?"same definition different term":"no exact overview counterpart";
 results.push({id,order:row.term_order,term:row.term,definition:row.definition,prompt:row.retrieval_prompt,reason,match:matches,intros,caseMatches,sameDefinition,overviewTerms:nodes.chips.map(n=>n.term)});
 }
 for(const chip of nodes.chips)if(!rows.some(r=>r.lesson_id===id&&norm(r.term)===norm(chip.term)))extra.push({id,...chip});
 }
 }finally{await browser.close();}
 assert.equal(results.length,152);const reasons={};for(const r of results)reasons[r.reason]=(reasons[r.reason]||0)+1;
 console.log("H446_OVERVIEW_ELIGIBILITY "+JSON.stringify({records:results.length,affectedLessons:new Set(results.map(x=>x.id)).size,reasons,overviewOnlyEntries:extra.length}));
 for(const r of results.filter(x=>x.reason!=="no exact overview counterpart").slice(0,45))console.log("H446_OVERVIEW_MATCH "+JSON.stringify(r));
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify({results,extra,reasons},null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
