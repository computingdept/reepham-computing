import {chromium} from "playwright";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const data=JSON.parse(await readFile("data/database/coding_lab/lesson-objective-links-pilot.json","utf8"));
const base="http://127.0.0.1:8768";
const browser=await chromium.launch();
try{
 const context=await browser.newContext({viewport:{width:1440,height:900},permissions:["clipboard-read","clipboard-write"]});
 // Stub every external editor. This is an internal browser test, not live ERL execution.
 await context.route(/https?:\/\/(?!127\.0\.0\.1:8768)/,r=>r.fulfill({body:"External resource stub",contentType:"text/html"}));
 const page=await context.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 for(const practice of data.supplementary_practice){
  for(const lang of ["ocr-erl","python"]){
   await page.goto(base+practice.workspace_url+"&lang="+lang);
   const panel=page.locator('[data-supplementary-practice="'+practice.id+'"]');
   await panel.waitFor({state:"visible",timeout:15000});
   assert.equal(await page.locator("html").getAttribute("data-coding-lab-source"),"database");
   assert.equal(await page.locator("[data-supplementary-practice]").count(),1);
   assert.equal(await panel.getAttribute("open"),"");
   assert.equal(await page.locator("#number").textContent().then(s=>s.startsWith("Challenge "+practice.base_challenge_id.slice(5)+" ·")),true);
   assert.equal(await panel.locator(":scope > ol > li").count(),practice.requirements.length);
   const model=panel.locator("details").filter({hasText:"Model answer — compare after attempting"});
   assert.ok(await model.locator("summary").isVisible());
   assert.equal(await model.evaluate(n=>n.open),false);
   await model.locator("summary").click();
   if(practice.model_erl){
    assert.equal(await model.locator("pre").textContent(),lang==="python"?practice.model_python:practice.model_erl);
   }else assert.ok((await model.textContent()).includes(practice.model_explanation));
   await panel.getByRole("button",{name:"Copy practice to OneNote"}).click();
   await panel.getByRole("status").filter({hasText:"Practice copied"}).waitFor();
   const text=await page.evaluate(()=>navigator.clipboard.readText());
   assert.ok(text.includes(practice.id));
   assert.ok(text.includes("Language: "+(lang==="python"?"Python":"OCR ERL")));
   assert.ok(!practice.model_erl||!text.includes(practice.model_erl));
   assert.ok(!practice.model_python||!text.includes(practice.model_python));
   assert.ok(!practice.model_explanation||!text.includes(practice.model_explanation));
   console.log(practice.id,lang,"workspace and separate evidence passed");
  }
 }
 await page.goto(base+"/exercise/coding-lab/?workspace=1&id=30");
 await page.waitForFunction(()=>!document.body.inert);
 assert.equal(await page.locator("[data-supplementary-practice]").count(),0);
 assert.equal(await page.locator("html").getAttribute("data-coding-lab-source"),"database");
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
