"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs");
const {chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/central-delivery";
fs.mkdirSync(out,{recursive:true});
const old='"J277","155","3","Apply relevant legislation and software licensing knowledge to scenarios."';
const replacement="TEST ONLY: Apply legislation and software licensing to a scenario.";
const next='"J277","155","3","'+replacement+'"';
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:900}});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/data/database/objectives.csv",async route=>{
    const response=await route.fetch(),body=await response.text();
    assert.ok(body.includes(old));await route.fulfill({response,body:body.replace(old,next)});
  });
  await page.goto(origin+"/lessons/j277/lesson-155/index.html?central-delivery=1#overview",{waitUntil:"domcontentloaded"});
  await page.locator("#overview .objectives li").filter({hasText:replacement}).waitFor({state:"attached",timeout:30000});
  assert.equal(await page.locator("#overview .objectives li").count(),3);
  await page.screenshot({path:out+"/lesson.png"});
  await page.goto(origin+"/lessons/j277/lesson-155/learn.html?curriculum=1&central-question=1&central-delivery=1",{waitUntil:"domcontentloaded"});
  await page.getByRole("button",{name:/^Go to I Do:/}).click();
  await page.locator(".catchup-block").filter({has:page.getByRole("heading",{name:"Learning objectives",exact:true})}).getByText(replacement,{exact:true}).waitFor({state:"attached",timeout:30000});
  assert.match(await page.locator(".catchup-threshold").innerText(),/80% mastery/);
  await page.screenshot({path:out+"/learn.png"});
  assert.deepEqual(errors,[]);
  console.log("PASS: one intercepted database record changes both real browser routes; source file untouched.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
