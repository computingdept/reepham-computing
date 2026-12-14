"use strict";
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const origin = process.env.QA_ORIGIN || "http://127.0.0.1:8765";
const samples = {
  j277: ["003","019","020","047","056","059","071","073","100","101","102","107","108","109","110","111","112","114","115","116","117","118","119","125","134","160","162"],
  h446: ["013","014","021","045","056","060","149","183","186","212","213","231","243","247","248","284"]
};
const sizes = [{ name: "TV", width:1920,height:1080 },{name:"compact TV",width:1300,height:750}];
const report = [];
async function snapshot(page) {
  return page.evaluate(() => {
    const root = document.querySelector("#new-learning");
    const visible = el => !!el && !el.closest("[hidden]") &&
      getComputedStyle(el).visibility !== "hidden" &&
      getComputedStyle(el).display !== "none" &&
      el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0;
    const stages = Array.from(root.querySelectorAll(".nl-stage"));
    const active = stages.map((el,i)=>visible(el)?i:-1).filter(i=>i>=0);
    const activeVisuals = Array.from(root.querySelectorAll("svg,img,canvas")).filter(visible);
    const errors = Array.from(root.querySelectorAll(".j277-visual-error")).filter(visible).map(e=>e.textContent.trim());
    return { phase: document.querySelector("section.page.active")?.id, count: stages.length,
      active, text: (stages[active[0]] || root).innerText.trim().length,
      visuals: activeVisuals.length, errors,
      documentWidth:document.documentElement.scrollWidth,viewportWidth:document.documentElement.clientWidth};
  });
}
async function test(browser,course,id,size) {
  const ctx=await browser.newContext({viewport:{width:size.width,height:size.height}});
  const page=await ctx.newPage();
  const pageErrors=[]; page.on("pageerror",e=>pageErrors.push(e.message));
  const issues=[]; const stages=[];
  const requireCheck=(ok,msg)=>{if(!ok)issues.push(msg);};
  try {
    await page.goto(origin+"/lessons/"+course+"/lesson-"+id+"/index.html",{waitUntil:"domcontentloaded",timeout:25000});
    await page.waitForFunction(()=>!!document.querySelector("#new-learning")&&!!document.querySelector("#advance")&&!!document.querySelector("section.page.active"),null,{timeout:25000});
    await page.locator('.phase-nav [data-page="new-learning"]').evaluate(el=>el.click());
    await page.waitForFunction(()=>document.querySelector("section.page.active")?.id==="new-learning",null,{timeout:6000});
    let first=await snapshot(page);
    const count=first.count;
    requireCheck(count>0,"No teaching stages");
    if(course==="h446"&&id==="013")requireCheck(count===3,"Lesson 013 must contain three conceptual stages");
    if(course==="j277"&&id==="110"){
      const expected=await page.evaluate(()=>Array.from(document.querySelectorAll("#new-learning svg text")).map(e=>e.textContent.trim()).includes("6"));
      requireCheck(expected,"Independent bubble-sort illustration not found");
    }
    for(let i=0;i<count;i++){
      const state=await snapshot(page);
      stages.push(state);
      requireCheck(state.phase==="new-learning","Left New Learning at stage "+(i+1));
      requireCheck(state.active.length===1&&state.active[0]===i,"Unexpected visible stages at "+(i+1)+": "+state.active.join(","));
      requireCheck(state.text>0,"No visible teaching text at "+(i+1));
      requireCheck(!state.errors.length,"Visible diagram error at "+(i+1)+": "+state.errors.join("; "));
      requireCheck(state.documentWidth<=state.viewportWidth+3,"Horizontal page overflow at "+(i+1));
      if(i<count-1){
        await page.locator("#advance").click();
        await page.waitForTimeout(70);
      }
    }
    requireCheck(pageErrors.length===0,"Uncaught browser errors: "+pageErrors.join("; "));
  } catch(e) { issues.push(e.message); }
  finally { await ctx.close(); }
  const row={course,id,viewport:size.name,stageCount:stages.length,stages,issues};
  report.push(row);
  console.log((issues.length?"FAIL ":"PASS ")+course+" "+id+" "+size.name+" "+JSON.stringify({stages:stages.length,issues}));
}
(async()=>{
  const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
  try{
    const course=process.env.QA_COURSE;
    for(const c of Object.keys(samples).filter(c=>!course||course===c))
      for(const size of sizes) for(const id of samples[c]) await test(browser,c,id,size);
  }finally{await browser.close();}
  const failed=report.filter(r=>r.issues.length);
  const summary={sampleCount:report.length,passed:report.length-failed.length,failed:failed.length,report};
  const output=process.env.QA_REPORT||"qa-output/new-learning.json";
  fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(summary,null,2));
  console.log("NEW_LEARNING_SUMMARY "+JSON.stringify({samples:summary.sampleCount,passed:summary.passed,failed:summary.failed}));
  if(failed.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
