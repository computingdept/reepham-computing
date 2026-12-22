"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/final-exit-model";
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs"),rows=parseCurriculumCsv(fs.readFileSync("data/database/objectives.csv","utf8"),[]);
 const source=fs.readFileSync("data/database/you_do.csv","utf8"),you=parseCurriculumCsv(source,[]);
 const {approvedOriginalQuestions}=await import("../../assets/rhs-youdo/h446-lesson-prose-preview.mjs");
 const bank=parseCurriculumCsv(fs.readFileSync("data/exam-questions/h446-rhs-practice-drafts.csv","utf8"),[]);
 const normalize=s=>String(s??"").replace(/\s+/g," ").trim(),sentence=v=>{const s=v.trim().replace(/[;.]+$/,"");return s?s[0].toUpperCase()+s.slice(1)+(/[?!]$/.test(s)?"":"."):"";};
 const b=await chromium.launch({headless:true}),results=[],models=[];fs.mkdirSync(out,{recursive:true});
 try{
 for(const [course,ids] of [["j277",["001","004","116","155"]],["h446",["001","053","116","184"]]])for(const id of ids)for(const view of [{width:1920,height:1080},{width:1300,height:750},{width:924,height:728},{width:390,height:844}]){
 const p=await b.newPage({viewport:view}),errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.goto(origin+"/lessons/"+course+"/lesson-"+id+"/index.html?qa=exit#exit",{waitUntil:"networkidle"});
 await p.locator("#exit[data-exit-summary-database=true] .exit-summary-copy").first().waitFor({state:"visible",timeout:30000});
 const actual=await p.locator("#exit .exit-summary-objectives > li").evaluateAll(ns=>ns.map(n=>{const c=n.querySelector(":scope > .exit-summary-copy"),r=c.getBoundingClientRect(),walk=document.createTreeWalker(c,NodeFilter.SHOW_TEXT),rects=[];let node;while(node=walk.nextNode()){for(let i=0;i<node.length;i++){if(/\s/.test(node.data[i]))continue;const range=document.createRange();range.setStart(node,i);range.setEnd(node,i+1);for(const q of range.getClientRects())if(q.width&&q.height)rects.push({left:q.left,right:q.right,top:q.top,bottom:q.bottom});}}let overlaps=0,order=0;for(let i=1;i<rects.length;i++){const a=rects[i-1],b=rects[i];if(b.top<a.top-4)order++;if(Math.abs(a.top-b.top)<3&&b.left<a.right-2)overlaps++;}return {text:c.textContent,children:n.childNodes.length,overlaps,order,inside:rects.every(q=>q.left>=r.left-2&&q.right<=r.right+2),display:getComputedStyle(c).display,markCount:c.querySelectorAll("mark").length};}));
 const expected=rows.filter(r=>r.course===course.toUpperCase()&&r.lesson_id===id).sort((a,b)=>+a.objective_order-+b.objective_order).map(r=>sentence(r.objective_text));
 assert.deepEqual(actual.map(x=>x.text),expected);assert.ok(actual.every(x=>x.children===1&&x.overlaps===0&&x.order===0&&x.inside),JSON.stringify({course,id,view,actual}));assert.deepEqual(errors,[]);
 await p.screenshot({path:out+"/"+course+"-"+id+"-"+view.width+".png",animations:"disabled"});
 results.push({course,id,view,objectives:actual.length,marks:actual.reduce((n,x)=>n+x.markCount,0),noOverlap:true});await p.close();
 }
 for(const id of ["053","070","116","184"]){
 const p=await b.newPage({viewport:{width:1600,height:900}});
 await p.goto(origin+"/lessons/h446/lesson-"+id+"/index.html?qa=models#you-do",{waitUntil:"networkidle"});
 await p.waitForTimeout(1500);
 const state=await p.locator("#you-do .youdo-question").evaluateAll(ns=>ns.map(n=>({prompt:n.querySelector(".youdo-question-prompt")?.textContent,heading:n.querySelector(".youdo-solution > strong")?.textContent,model:!!n.querySelector(".rhs-feedback-model"),ticks:n.querySelectorAll(".rhs-award-tick").length,answer:n.querySelector(".youdo-solution")?.textContent,bank:n.dataset.rhsBankId||null})));
 if(["053","070"].includes(id))for(const entry of approvedOriginalQuestions(id)){const s=state[Number(entry.stage)-1];assert.ok(s.model&&s.ticks===entry.marks,JSON.stringify({id,entry,s}));}
 if(id==="184")assert.ok(state.some(s=>s.bank==="RHS-H446-042"&&s.model&&s.ticks===5));
 if(id==="116"){
 assert.equal(state.length,3);
 const records=you.filter(r=>r.course==="H446"&&r.lesson_id===id&&r.record_type==="exam_question");
 const evidence=records.map(r=>({id:r.record_id,question:r.question_text,answer:r.answer_text,examReference:r.exam_reference,matches:bank.filter(q=>normalize(q.rhs_question_text)===normalize(r.question_text)).map(q=>q.rhs_question_id)}));
 models.push({id,records:evidence,state});console.log("LESSON_116_MODEL_EVIDENCE "+JSON.stringify({records:evidence,state}));
 }else models.push({id,state});
 await p.close();
 }
 }finally{await b.close();fs.writeFileSync(out+"/report.json",JSON.stringify({results,models},null,2));}
 assert.equal(results.length,32);assert.ok(results.some(x=>x.marks>0));assert.equal(fs.readFileSync("data/database/you_do.csv","utf8"),source);console.log("FINAL_EXIT_MODEL_CHECK "+JSON.stringify({exitScreens:results.length,allReadable:true,reviewedModelsPreserved:true,lesson116Evidence:models.find(x=>x.id==="116")?.records?.length}));
})().catch(e=>{console.error(e);process.exitCode=1;});