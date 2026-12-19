"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{execFileSync}=require("node:child_process"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",baseline="28e29cdc07925502a297973edd11b9146f75ef17",out="qa-output/j277-feedback-default";
const originals=Object.fromEntries(["assets/j277/year11-bank-preview.js","lessons/j277/autumn2-rebuilt.js"].map(p=>["/"+p,execFileSync("git",["show",baseline+":"+p],{encoding:"utf8",maxBuffer:8*1024*1024})]));
const cases=[
 {id:"096",points:[1,2,2,3],bands:[]},
 {id:"140",points:[1,1,3],bands:[]},
 {id:"141",points:[],bands:[6,7]},
 {id:"155",points:[4,2],bands:[5]},
 {id:"162",points:[4,4,2,1,3,6],bands:[]}
];
fs.mkdirSync(out,{recursive:true});
async function snap(page){
 return page.evaluate(()=>{
 const host=document.querySelector("#you-do");
 const point=[...host.querySelectorAll(".rhs-feedback-model")],band=[...host.querySelectorAll(".rhs-banded-response")];
 return {markup:[...host.querySelectorAll(".rhs-feedback-model,.rhs-banded-response")].map(n=>n.outerHTML),points:point.map(n=>n.querySelectorAll(".rhs-award-tick").length),bands:band.map(n=>n.querySelectorAll(".rhs-band-teaching-target").length),bandTicks:band.reduce((n,e)=>n+e.querySelectorAll(".rhs-award-tick").length,0),stageText:[...host.querySelectorAll(".rhs-y-stage")].map(n=>n.textContent),figures:[...host.querySelectorAll("svg,img")].map(n=>n.outerHTML),initiallyHidden:[...point,...band].every(n=>!n.getClientRects().length)};
 });
}
(async()=>{
 const browser=await chromium.launch({headless:true}),results=[];
 try{
 for(const c of cases){
 const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[],warnings=[];
 page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="warning"&&/feedback pilot|PEE preview|alternative pilot/i.test(m.text()))warnings.push(m.text());});
 const url=origin+"/lessons/j277/lesson-"+c.id+"/index.html";
 const open=async query=>{await page.goto(url+query+"#you-do",{waitUntil:"domcontentloaded"});await page.locator("#you-do[data-rhs-bank-preview=true]").waitFor({state:"attached",timeout:30000});};
 const interceptor=async route=>{const path=new URL(route.request().url()).pathname;await route.fulfill({status:200,contentType:"application/javascript",body:originals[path]});};
 try{
 await page.route(/\/(?:assets\/j277\/year11-bank-preview\.js|lessons\/j277\/autumn2-rebuilt\.js)(?:\?.*)?$/,interceptor);
 await open("?exam-feedback=1");const old=await snap(page);
 assert.deepEqual(old.points,c.points,"Original point counts "+c.id);
 assert.deepEqual(old.bands,c.bands,"Original PEE counts "+c.id);
 assert.equal(old.bandTicks,0);
 await page.unroute(/\/(?:assets\/j277\/year11-bank-preview\.js|lessons\/j277\/autumn2-rebuilt\.js)(?:\?.*)?$/,interceptor);
 await open("");const current=await snap(page);
 assert.deepEqual(current,old,"Default output must exactly equal original annotated preview "+c.id);
 await open("?exam-feedback=1");assert.deepEqual(await snap(page),old,"Explicit preview parity "+c.id);
 await open("?exam-feedback=0");const plain=await snap(page);
 assert.deepEqual(plain.points,[]);assert.deepEqual(plain.bands,[]);
 // Verify unchanged reveal behaviour on the ordinary URL.
 await open("");const nodes=page.locator("#you-do .rhs-feedback-model,#you-do .rhs-banded-response");
 const revealed=new Set();
 for(let step=0;step<32&&revealed.size<old.markup.length;step++){
 for(let i=0;i<old.markup.length;i++)if(await nodes.nth(i).isVisible()){
 if(!revealed.has(i)){
 const m=await nodes.nth(i).evaluate(n=>[...n.querySelectorAll(".rhs-award-tick")].map(t=>({position:getComputedStyle(t).position,above:t.getBoundingClientRect().top<t.parentElement.getClientRects()[0].top})));
 assert.ok(m.every(x=>x.position==="absolute"&&x.above),"Tick positioning changed");
 await page.screenshot({path:out+"/"+c.id+"-"+i+".png"});revealed.add(i);}
 }
 if(revealed.size<old.markup.length){await page.locator("#advance").evaluate(n=>n.click());await page.waitForTimeout(150);}
 }
 assert.equal(revealed.size,old.markup.length,"Not all answers revealed");
 assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);
 results.push({id:c.id,passed:true,points:old.points,bands:old.bands,originalPreviewParity:true,optOut:true});
 }catch(e){results.push({id:c.id,passed:false,error:String(e),errors,warnings});await page.screenshot({path:out+"/"+c.id+"-failure.png"}).catch(()=>{});}
 finally{await page.close();}
 }
 }finally{await browser.close();fs.writeFileSync(out+"/report.json",JSON.stringify(results,null,2)+"\n");}
 console.log(JSON.stringify(results));if(results.some(r=>!r.passed))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
