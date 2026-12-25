const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{const browser=await chromium.launch();try{
 const page=await browser.newPage(),base="http://127.0.0.1:8769/exercise/h446/coding-lab/";
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base+"index.html");
 await page.locator("#lab").waitFor({state:"visible"});
 assert.deepEqual(await page.locator("#language option").evaluateAll(es=>es.map(e=>e.value)),["csharp","ocr-erl","sql","lmc","web","maze-racer"]);
 await page.selectOption("#language","sql");await page.waitForURL("**/sql-select.html?*");await page.waitForFunction(()=>document.querySelector("#startChallenge").hasAttribute("href"));
 await page.selectOption("#language","lmc");await page.waitForURL("**/lmc-select.html?*");await page.waitForFunction(()=>!document.querySelector("#level").disabled);
 await page.selectOption("#language","web");await page.waitForURL("**/web-pilot.html?*");await page.waitForFunction(()=>document.querySelector("#title").textContent.startsWith("WEB01"));
 await page.locator("#codingLabBack").click();await page.waitForURL("**/index.html");
 await page.locator("#lab").waitFor({state:"visible"});
 await page.selectOption("#language","web");await page.waitForURL("**/web-pilot.html?*");await page.waitForFunction(()=>document.querySelector("#title").textContent.startsWith("WEB01"));
 await page.goto(base+"web-pilot.html?id=WEB09");await page.waitForFunction(()=>document.querySelector("#title").textContent.startsWith("WEB09"));
 await page.goto(base+"index.html");await page.locator("#lab").waitFor({state:"visible"});
 await page.selectOption("#language","maze-racer");await page.waitForURL("**/maze-racer.html?*");await page.waitForFunction(()=>document.documentElement.dataset.mazeSource==="registry");
 assert.equal(await page.locator("#lesson option").count(),17);
 await page.setViewportSize({width:1440,height:900});
 const maze=page.frameLocator("#game");await maze.locator("#snakeOpen").waitFor({state:"visible"});
 assert.equal(await maze.locator(".toolbar").count(),0);
 assert.ok(await maze.locator("#snakeOpen").isVisible());assert.ok(await maze.locator(".file #run").isHidden());assert.ok(await maze.locator("#m3").isHidden());
 await maze.locator("#snakeOpen").click();await maze.locator("#snakeDemo").waitFor({state:"visible"});await maze.locator("#snakeClose").click();
 await maze.locator(".file #run").waitFor({state:"visible"});assert.ok(await maze.locator(".file #reset").isVisible());
 assert.ok(await maze.locator("#micro").isHidden());assert.ok(await maze.locator("#p0").isDisabled());
 for(let step=1;step<=5;step++){await maze.locator("#next").click();assert.match(await maze.locator("#step").textContent(),new RegExp("Learn · "+(step+1)+" / 6"));if(step===2)assert.ok(await maze.locator("#code").isVisible());}
 await maze.locator("#next").click();await maze.locator("#mcq").waitFor({state:"visible"});assert.ok(await maze.locator(".file #run").isHidden());assert.ok(await maze.locator("#next").isDisabled());
 await maze.locator("#prev").click();assert.ok(await maze.locator(".file #run").isVisible());
 await maze.locator("#teacherToggle").click();await maze.locator("#p1").click();
 assert.ok(await maze.locator("#next").isVisible());assert.ok(await maze.locator("#runPreview").isVisible());
 for(const mode of ["m2","m3"]){await maze.locator("#"+mode).click();let old=await maze.locator("#game").getAttribute("srcdoc");await maze.locator(".file #run").click();let fresh=await maze.locator("#game").getAttribute("srcdoc");assert.notEqual(fresh,old);await maze.locator("#runPreview").click();assert.notEqual(await maze.locator("#game").getAttribute("srcdoc"),fresh);}
 await maze.locator("#teacherToggle").click();
 await page.selectOption("#lesson","087");await page.waitForFunction(()=>document.querySelector("#status").textContent.includes("H446 087")&&!document.querySelector("#game").hidden);
 await page.frameLocator("#game").locator("#m3").waitFor({state:"visible"});assert.equal(await page.frameLocator("#game").locator(".file #run").count(),1);
 await page.locator("#codingLabBack").click();await page.waitForURL("**/index.html");
 assert.deepEqual(errors,[]);
 console.log("Four-language selector, cross-language navigation and direct Web link passed");
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
