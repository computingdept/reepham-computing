"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const origin=process.env.QA_ORIGIN||"http://127.0.0.1:8765";
const point=".rhs-feedback-model",band=".rhs-banded-response";
const cases=[
 {course:"h446",lesson:"053",selector:point,counts:[4,3,2,2],module:"central-original-preview.mjs"},
 {course:"h446",lesson:"070",selector:point,counts:[3],module:"central-original-preview.mjs"},
 {course:"h446",lesson:"270",selector:band,counts:[7],module:"central-banded-preview.mjs"},
 {course:"j277",lesson:"141",selector:band,counts:[6,7],module:"central-j277-preview.mjs"},
 {course:"j277",lesson:"155",selector:band,counts:[5],module:"central-j277-preview.mjs"}
];
const views=[{width:1920,height:1080,name:"tv"},{width:1300,height:635,name:"compact"},{width:390,height:844,name:"phone"}];
const dir="qa-output/central-question";fs.mkdirSync(dir,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function ready(page,c){
 await page.locator("#you-do").waitFor({state:"attached"});
 if(c.course==="j277")await page.locator("#you-do[data-rhs-bank-preview=true]").waitFor({state:"attached",timeout:30000});
}
async function markup(page,c){return page.locator("#you-do "+c.selector).evaluateAll(nodes=>nodes.map(n=>n.outerHTML));}
(async()=>{
 const browser=await chromium.launch({headless:true}),results=[];
 try{
 for(const c of cases)for(const v of views){
  const page=await browser.newPage({viewport:{width:v.width,height:v.height}});
  const name=c.course+"-"+c.lesson+"-"+v.name,errors=[],warnings=[],requests=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="warning"&&/central|feedback pilot|prose preview/i.test(m.text()))warnings.push(m.text());});
  page.on("response",r=>{if(r.url().includes("/data/database/central-"))requests.push({url:r.url(),status:r.status()});});
  try{
   const url=origin+"/lessons/"+c.course+"/lesson-"+c.lesson+"/";
   await page.goto(url+"?central-question=1#you-do",{waitUntil:"domcontentloaded"});await ready(page,c);
   assert.equal(await page.locator("#you-do "+c.selector).count(),0,"Central flag alone must not activate annotations");
   await page.goto(url+"?exam-feedback=1#you-do",{waitUntil:"domcontentloaded"});await ready(page,c);
   await page.waitForFunction(({selector,count})=>document.querySelectorAll("#you-do "+selector).length===count,{selector:c.selector,count:c.counts.length},{timeout:30000});
   const legacy=await markup(page,c);
   requests.length=0;warnings.length=0;errors.length=0;
   await page.goto(url+"?exam-feedback=1&central-question=1#you-do",{waitUntil:"domcontentloaded"});await ready(page,c);
   await page.waitForFunction(({selector,count})=>document.querySelectorAll("#you-do "+selector).length===count,{selector:c.selector,count:c.counts.length},{timeout:30000});
   const nodes=page.locator("#you-do "+c.selector);
   assert.deepEqual(await markup(page,c),legacy,"Canonical output must equal legacy");
   assert.ok(requests.some(r=>r.url.includes(c.module)&&r.status>=200&&r.status<400),"Central module response missing");
   assert.deepEqual(warnings,[],"Central/preview fallback warning");
   const totals=await nodes.evaluateAll((els,isBand)=>els.map(el=>el.querySelectorAll(isBand?".rhs-band-teaching-target":".rhs-award-tick").length),c.selector===band);
   assert.deepEqual(totals,c.counts);
   if(c.selector===band)assert.equal(await nodes.locator(".rhs-award-tick").count(),0,"Banded answer must have no point ticks");
   for(let i=0;i<c.counts.length;i++)assert.equal(await nodes.nth(i).isVisible(),false,"Answer leaked before reveal");
   const revealed=new Set(),metrics=[];
   for(let step=0;step<32&&revealed.size<c.counts.length;step++){
    assert.ok(await page.locator("#you-do").evaluate(e=>e.classList.contains("active")),"Exited You Do before all answers");
    for(let i=0;i<c.counts.length;i++){
     const node=nodes.nth(i);
     if(revealed.has(i)||!(await node.isVisible()))continue;
     const measure=await node.evaluate((el,isBand)=>{
      const selectors=isBand?".rhs-band-teaching-target":".rhs-mark-target";
      const targets=[...el.querySelectorAll(selectors)].map(t=>{
       const first=t.getClientRects()[0],tick=t.querySelector(".rhs-award-tick"),ts=getComputedStyle(t);
       if(isBand){const label=getComputedStyle(t,"::before");return {label:t.dataset.label,position:label.position,above:parseFloat(label.top)<0,inline:ts.display==="inline",left:parseFloat(label.left),text:t.textContent};}
       const b=tick.getBoundingClientRect();return {position:getComputedStyle(tick).position,above:b.top<first.top,inline:ts.display==="inline",left:b.left-first.left,text:t.textContent};
      });
      const r=el.getBoundingClientRect(),ink=el.querySelector(isBand?".rhs-band-teaching-ink":".rhs-feedback-answer");
      return {targets,horizontalOverflow:ink.scrollWidth>ink.clientWidth+3,font:getComputedStyle(ink).fontFamily,model:{top:r.top,bottom:r.bottom,left:r.left,right:r.right},fit:r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1};
     },c.selector===band);
     assert.ok(measure.targets.every(t=>t.position==="absolute"&&t.above&&t.inline&&Math.abs(t.left)<4),"Floating anchor changed or overlaps target line");
     assert.equal(measure.horizontalOverflow,false,"Answer text overflows horizontally");
     metrics.push({index:i,...measure});revealed.add(i);
     await page.screenshot({path:dir+"/"+name+"-answer-"+i+".png"});
    }
    if(revealed.size<c.counts.length){await page.locator("#advance").evaluate(el=>el.click());await sleep(150);}
   }
   assert.equal(revealed.size,c.counts.length,"Not all answers revealed");
   assert.deepEqual(warnings,[]);assert.deepEqual(errors,[]);
   results.push({name,passed:true,metrics,centralModule:c.module});
  }catch(e){results.push({name,passed:false,error:String(e),errors,warnings,requests});await page.screenshot({path:dir+"/"+name+"-failure.png"}).catch(()=>{});}
  finally{await page.close();}
 }
 }finally{await browser.close();fs.writeFileSync(dir+"/report.json",JSON.stringify(results,null,2));}
 console.log(JSON.stringify(results.map(r=>({name:r.name,passed:r.passed,error:r.error,fit:r.metrics?.map(m=>m.fit)})),null,2));
 if(results.some(r=>!r.passed))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
