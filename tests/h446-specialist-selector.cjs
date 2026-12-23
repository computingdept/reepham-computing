const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{const browser=await chromium.launch();try{
 const page=await browser.newPage(),base="http://127.0.0.1:8769/exercise/h446/coding-lab/";
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base+"index.html");
 await page.locator("#lab").waitFor({state:"visible"});
 assert.deepEqual(await page.locator("#language option").evaluateAll(es=>es.map(e=>e.value)),["csharp","sql","lmc","web"]);
 await page.selectOption("#language","sql");await page.waitForURL("**/sql-select.html?*");await page.waitForFunction(()=>document.querySelector("#startChallenge").hasAttribute("href"));
 await page.selectOption("#language","lmc");await page.waitForURL("**/lmc-select.html?*");await page.waitForFunction(()=>!document.querySelector("#level").disabled);
 await page.selectOption("#language","web");await page.waitForURL("**/web-pilot.html?*");await page.waitForFunction(()=>document.querySelector("#title").textContent.startsWith("WEB01"));
 await page.locator("#codingLabBack").click();await page.waitForURL("**/index.html");
 await page.locator("#lab").waitFor({state:"visible"});
 await page.selectOption("#language","web");await page.waitForURL("**/web-pilot.html?*");await page.waitForFunction(()=>document.querySelector("#title").textContent.startsWith("WEB01"));
 await page.goto(base+"web-pilot.html?id=WEB09");await page.waitForFunction(()=>document.querySelector("#title").textContent.startsWith("WEB09"));
 assert.deepEqual(errors,[]);
 console.log("Four-language selector, cross-language navigation and direct Web link passed");
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
