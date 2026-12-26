import assert from "node:assert/strict";
import {chromium} from "playwright";
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 for(const [course,id] of [["J277","047"],["H446","060"]]){
  await page.goto("http://127.0.0.1:8765/demos/cyber-heist/?course="+course+"&lesson="+id);
  await page.waitForFunction(()=>!document.getElementById("start").disabled,{},{timeout:30000});
  assert.equal(await page.locator("#course").inputValue(),course);assert.equal(await page.locator("#lesson").inputValue(),id);
  assert.ok(await page.locator("#course").isDisabled());assert.ok(await page.locator("#lesson").isDisabled());
  assert.ok(await page.locator("#mascot").evaluate(img=>img.complete&&img.naturalWidth>0));
  assert.equal(await page.locator("#join-code").textContent(),id);await page.locator("#count").fill("100");await page.locator("#start").click();
  await page.waitForFunction(()=>document.querySelectorAll("#board li").length===100);
  assert.ok(await page.locator("#game").isVisible());
  await page.locator("#stop").click();
  assert.equal(await page.locator("#final-score").textContent(),"Not assessed");
  assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
  assert.deepEqual(errors,[]);
 }
 console.log("Browser: both courses, mascot, locked launch, 100 simulated players, results and no persistence passed");
}finally{await browser.close();}
