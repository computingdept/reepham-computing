"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");
const origin=process.env.QA_ORIGIN||"http://127.0.0.1:8765";
const cases=[
 {course:"j277",lesson:"162",count:6,question:"must have exactly 4 characters",label:"OCR examiner feedback",keyword:"4321"},
 {course:"h446",lesson:"260",count:1,question:"why ROM is suitable",label:"RHS exam technique",keyword:"non-volatile"}
];
const views=[{width:1920,height:1080,label:"tv"},{width:1300,height:635,label:"compact"},{width:390,height:844,label:"phone"}];
const out="qa-output/exam-feedback";
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true});
 const results=[];
 try{
 for(const c of cases)for(const v of views){
  const page=await browser.newPage({viewport:{width:v.width,height:v.height}});
  const name=c.course+"-"+c.lesson+"-"+v.label;
  const errors=[],warnings=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="warning"&&/feedback pilot/i.test(m.text()))warnings.push(m.text());});
  try{
   const url=origin+"/lessons/"+c.course+"/lesson-"+c.lesson+"/";
   await page.goto(url+"#you-do",{waitUntil:"domcontentloaded"});
   await page.locator("#you-do").waitFor({state:"attached"});
   if(c.course==="j277")await page.locator("#you-do[data-rhs-bank-preview=true]").waitFor({state:"attached",timeout:30000});
   assert.equal(await page.locator("#you-do .rhs-feedback-model").count(),0,"Ordinary lesson must not receive pilot markup");
   await page.goto(url+"?exam-feedback=1#you-do",{waitUntil:"domcontentloaded"});
   const model=page.locator("#you-do .rhs-feedback-model");
   await model.waitFor({state:"attached",timeout:30000});
   assert.equal(await model.count(),1,"One approved pilot answer only");
   assert.equal(await model.locator(".rhs-award-tick").count(),c.count);
   assert.equal(await model.locator(".rhs-mark-target").count(),c.count);
   assert.equal(await model.isVisible(),false,"Model leaked at entry");
   let questionSeen=false,steps=0;
   while(steps<24&&!(await model.isVisible())){
    const phase=page.locator("#you-do");
    assert.ok(await phase.evaluate(e=>e.classList.contains("active")),"Left You Do before reaching pilot answer");
    const txt=await phase.innerText();
    if(txt.toLowerCase().includes(c.question.toLowerCase()))questionSeen=true;
    await page.locator("#advance").evaluate(el=>el.click());
    await page.waitForTimeout(120);
    steps++;
   }
   assert.ok(await model.isVisible(),"Pilot answer never revealed");
   assert.ok(questionSeen,"Pilot question must appear before the model answer");
   const summary=model.locator(".rhs-feedback-notes summary");
   assert.equal(await summary.innerText(),c.label);
   assert.equal(await model.locator(".rhs-feedback-notes[open]").count(),0,"Feedback should start collapsed");
   const metrics=await model.evaluate(el=>{
    const targets=[...el.querySelectorAll(".rhs-mark-target")].map(t=>{
     const tick=t.querySelector(".rhs-award-tick"),r=t.getBoundingClientRect(),b=tick.getBoundingClientRect();
     return {text:t.innerText.replace("✓",""),offset:Math.abs((b.left+b.right-r.left-r.right)/2),above:b.top<r.top,visible:b.width>0&&b.height>0};
    });
    const r=el.getBoundingClientRect();
    return {targets,model:{top:r.top,bottom:r.bottom,left:r.left,right:r.right},viewport:{width:innerWidth,height:innerHeight},font:parseFloat(getComputedStyle(el.querySelector(".rhs-feedback-answer")).fontSize)};
   });
   assert.ok(metrics.targets.every(t=>t.visible&&t.above&&t.offset<3),"Tick must be centered above each marking target");
   assert.ok(metrics.targets.some(t=>t.text.includes(c.keyword)),"Expected keyword not marked");
   assert.ok(metrics.font>=18,"Model answer too small");
   await page.screenshot({path:out+"/"+name+"-answer.png",fullPage:false});
   await summary.click();
   assert.ok(await model.locator(".rhs-feedback-notes[open] p").first().isVisible(),"Feedback cannot be opened");
   await page.screenshot({path:out+"/"+name+"-feedback.png",fullPage:false});
   assert.deepEqual(warnings,[],"Pilot fallback warnings");
   assert.deepEqual(errors,[],"Browser errors");
   // Viewport fit reported separately so screenshots and navigation outcomes are retained.
   const fits=metrics.model.left>=0&&metrics.model.right<=v.width+1&&metrics.model.top>=0&&metrics.model.bottom<=v.height+1;
   results.push({name,passed:true,steps,fit:fits,metrics});
  }catch(e){
   results.push({name,passed:false,error:String(e),errors,warnings});
   await page.screenshot({path:out+"/"+name+"-failure.png",fullPage:false}).catch(()=>{});
  }finally{await page.close();}
 }
 }finally{await browser.close();fs.writeFileSync(out+"/report.json",JSON.stringify(results,null,2));}
 console.log("EXAM_FEEDBACK_CLASSROOM "+JSON.stringify(results));
 if(results.some(r=>!r.passed||(!r.name.endsWith("-phone")&&!r.fit)))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
