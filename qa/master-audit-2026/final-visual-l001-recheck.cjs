"use strict";
const fs=require("node:fs"),{chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const b=await chromium.launch({headless:true}),results=[];
 try{for(const view of [{width:1920,height:1080},{width:1300,height:750}]){
 const p=await b.newPage({viewport:view});
 const shots=[];
 for(const mode of ["off","on","off","on"]){
 await p.goto("http://127.0.0.1:8765/lessons/j277/lesson-001/index.html?qa="+shots.length+(mode==="off"?"&j277-central-core=0":"")+"#do-now",{waitUntil:"networkidle"});
 await p.waitForFunction(()=>document.querySelector("section.page.active")?.id==="do-now");
 await p.locator('.phase-nav [data-page="you-do"]').evaluate(n=>n.click());
 await p.waitForFunction(()=>document.querySelector("section.page.active")?.id==="you-do");
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1200);
 const state=await p.evaluate(()=>{const n=document.querySelector("#you-do"),visible=x=>!!x.getClientRects().length&&!x.closest("[hidden]");return {text:n.innerText,media:[...n.querySelectorAll("svg,img,pre,table")].filter(visible).map(x=>({tag:x.tagName,text:x.textContent,aria:x.getAttribute("aria-label"),src:x.getAttribute("src")})),active:n.classList.contains("active"),mode:n.dataset.answerMode};});
 shots.push({mode,state});await p.screenshot({path:"qa-output/j277-001-"+view.width+"-"+shots.length+".png",animations:"disabled"});
 }
 const equal=shots.every(x=>JSON.stringify(x.state)===JSON.stringify(shots[0].state));
 results.push({view,equal,shots});console.log("L001_RECHECK "+JSON.stringify({view,equal,texts:shots.map(x=>({mode:x.mode,text:x.state.text.slice(0,600),media:x.state.media.length}))}));await p.close();
 }}finally{await b.close();}
 fs.writeFileSync("qa-output/l001-recheck.json",JSON.stringify(results,null,2));assert.ok(results.every(x=>x.equal),"J277 L001 repeat comparison differs");
})().catch(e=>{console.error(e);process.exitCode=1;});
