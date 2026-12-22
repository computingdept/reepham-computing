"use strict";
const fs=require("node:fs"),{chromium}=require("playwright"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const origin="http://127.0.0.1:8765",out="qa-output/final-visual",phases=["do-now","overview","new-learning","i-do","we-do","you-do","vocabulary","exit"];
const targets={j277:["001","004","059","096","116","155"],h446:["001","024","053","072","091","116","184","222","250","272","279","320"]},views=[{id:"tv",width:1920,height:1080},{id:"compact",width:1300,height:750},{id:"phone",width:390,height:844}];
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
(async()=>{
 fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({headless:true}),results=[],jobs=Object.entries(targets).flatMap(([course,ids])=>ids.flatMap(id=>views.map(view=>({course,id,view}))));let cursor=0;
 const worker=async()=>{while(cursor<jobs.length){
 const {course,id,view}=jobs[cursor++],ctx=await browser.newContext({viewport:{width:view.width,height:view.height},isMobile:view.id==="phone",hasTouch:view.id==="phone"}),page=await ctx.newPage(),errors=[],checks=[];
 page.on("pageerror",e=>errors.push(e.message));
 const prefix=course+"-"+id+"-"+view.id;
 const open=async(off)=>{const flags=course==="j277"?"j277-central-core=0":"h446-central-core=0&h446-central-donow=0&h446-bank-plain=0&h446-original-youdo=0";
 await page.goto(origin+"/lessons/"+course+"/lesson-"+id+"/index.html?visual="+(off?"off&"+flags:"on")+"#do-now",{waitUntil:"networkidle",timeout:90000});
 await page.waitForFunction(()=>document.querySelector("section.page.active")&&document.querySelector("#advance"),null,{timeout:30000});
 await page.evaluate(()=>document.fonts.ready);
 };
 const select=async phase=>{await page.locator('.phase-nav [data-page="'+phase+'"]').evaluate(n=>n.click());await page.waitForFunction(p=>document.querySelector("section.page.active")?.id===p,phase,{timeout:8000});await page.waitForTimeout(150);};
 const snap=()=>page.evaluate(()=>{
 const p=document.querySelector("section.page.active"),visible=n=>!!n.getClientRects().length&&!n.closest("[hidden]")&&getComputedStyle(n).visibility!=="hidden";
 const media=[...p.querySelectorAll("svg,img,pre,table")].filter(visible).map(n=>({tag:n.tagName,text:n.textContent,aria:n.getAttribute("aria-label"),src:n.getAttribute("src"),width:Math.round(n.getBoundingClientRect().width),height:Math.round(n.getBoundingClientRect().height)}));
 const buttons=["advance","previous"].map(id=>{const n=document.getElementById(id),r=n?.getBoundingClientRect();return {id,visible:!!n&&visible(n),width:Math.round(r?.width||0),height:Math.round(r?.height||0)};});
 return {phase:p.id,text:p.innerText,media,buttons,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
 });
 try{
 const before={};await open(true);
 for(const phase of phases){if(!await page.locator('.phase-nav [data-page="'+phase+'"]').count())continue;await select(phase);const shot=await page.screenshot({animations:"disabled"});before[phase]={state:await snap(),hash:hash(shot)};fs.writeFileSync(out+"/"+prefix+"-"+phase+"-off.png",shot);}
 await open(false);
 for(const phase of Object.keys(before)){await select(phase);const shot=await page.screenshot({animations:"disabled"}),state=await snap(),sameState=JSON.stringify(state)===JSON.stringify(before[phase].state),samePixels=hash(shot)===before[phase].hash;fs.writeFileSync(out+"/"+prefix+"-"+phase+"-on.png",shot);
 checks.push({phase,sameState,samePixels,overflow:state.overflow,active:state.phase===phase,nav:state.buttons,changes:sameState?[]:Object.keys(state).filter(k=>JSON.stringify(state[k])!==JSON.stringify(before[phase].state[k]))});}
 // Keyboard clicker path: compare next and previous against the original controls.
 await select("do-now");const initial=await snap();await page.keyboard.press("ArrowRight");await page.waitForTimeout(150);const after=await snap();await page.keyboard.press("ArrowLeft");await page.waitForTimeout(150);const back=await snap();
 const nav={advanced:after.phase!==initial.phase||after.text!==initial.text,returned:back.phase===initial.phase&&back.text===initial.text};
 results.push({course,id,view:view.id,checks,nav,errors});
 }catch(e){results.push({course,id,view:view.id,checks,error:String(e.message),errors});}finally{await ctx.close();}
 }};try{await Promise.all(Array.from({length:5},worker));}finally{await browser.close();}
 const states=results.flatMap(r=>r.checks),summary={routes:results.length,phaseChecks:states.length,identicalStates:states.filter(x=>x.sameState).length,identicalScreenshots:states.filter(x=>x.samePixels).length,routeErrors:results.filter(r=>r.error||r.errors.length).map(r=>({course:r.course,id:r.id,view:r.view,error:r.error,errors:r.errors})),navigationReview:results.filter(r=>!r.nav?.advanced||!r.nav?.returned).map(r=>({course:r.course,id:r.id,view:r.view,nav:r.nav})),presentationReview:results.flatMap(r=>r.checks.filter(x=>!x.sameState||!x.samePixels).map(x=>({course:r.course,id:r.id,view:r.view,phase:x.phase,changes:x.changes,samePixels:x.samePixels})))};
 fs.writeFileSync(out+"/report.json",JSON.stringify({summary,results},null,2));console.log("COMPUTING_FINAL_VISUAL "+JSON.stringify({...summary,presentationReview:summary.presentationReview.slice(0,40)}));assert.equal(results.length,jobs.length);assert.equal(summary.routeErrors.length,0);assert.ok(states.every(x=>x.active));
})().catch(e=>{console.error(e);process.exitCode=1;});
