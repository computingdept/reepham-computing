"use strict";
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
const out="qa-output/mobile-timing";fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({headless:true});const results=[];try{
for(const [label,port] of [["before",8765],["after",8766]])for(const mode of ["normal","normal-repeat","unified-last","rollout-last"]){
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 try{
 await p.route("**/code-first-master-20261021.json*",async r=>{const url=new URL(r.request().url());const isUnified=!url.search,isRollout=url.search.includes("central1");if((mode==="unified-last"&&isUnified)||(mode==="rollout-last"&&isRollout))await new Promise(resolve=>setTimeout(resolve,1800));await r.continue();});
 await p.goto("http://127.0.0.1:"+port+"/lessons/j277/lesson-001/index.html",{waitUntil:"networkidle",timeout:90000});
 await p.waitForFunction(()=>document.getElementById("you-do")?.dataset.j277Unified==="true",{},{timeout:20000});
 await p.locator('.phase-nav [data-page="you-do"]').evaluate(e=>e.click());
 await p.waitForFunction(()=>document.getElementById("you-do").classList.contains("active"));
 await p.waitForTimeout(3500);
 const state=await p.evaluate(()=>{const host=document.getElementById("you-do"),card=host.querySelector(".j277-code-first"),deck=host.querySelector(".youdo-rolling");return {variant:card.classList.contains("j277-code-first-shared")?"shared-rollout":card.querySelector(".j277-u-body")?"unified":"other",prompt:card.querySelector("h2")?.textContent,code:card.querySelector("pre")?.textContent,cardCount:deck.children.length,examCount:host.dataset.j277ExamCount,unified:host.dataset.j277Unified,answerCount:deck.querySelectorAll(".j277-u-answer-page").length,progress:host.querySelector(".youdo-window-progress")?.textContent};});
 await p.screenshot({path:out+"/"+label+"-"+mode+".png",animations:"disabled"});
 const record={label,mode,state,errors};results.push(record);console.log("CODE_FIRST_TIMING "+JSON.stringify(record));
 }finally{await ctx.close();}
 }
 fs.writeFileSync(out+"/report.json",JSON.stringify(results,null,2)+"\n");
 const controls=["unified-last","rollout-last"].map(mode=>({mode,before:results.find(r=>r.label==="before"&&r.mode===mode).state,after:results.find(r=>r.label==="after"&&r.mode===mode).state}));
 console.log("CODE_FIRST_TIMING_SUMMARY "+JSON.stringify({controls,controlledParity:controls.every(c=>JSON.stringify(c.before)===JSON.stringify(c.after)),variantsBefore:[...new Set(results.filter(r=>r.label==="before").map(r=>r.state.variant))],variantsAfter:[...new Set(results.filter(r=>r.label==="after").map(r=>r.state.variant))],errors:results.flatMap(r=>r.errors)}));
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});