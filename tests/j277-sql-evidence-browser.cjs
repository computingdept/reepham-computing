const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const bank=require("../data/database/coding_lab/sql/pilot.json");
const origin="http://127.0.0.1:8765",base=origin+"/exercise/coding-lab/";
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext({permissions:["clipboard-read","clipboard-write"]});
  const html=fs.readFileSync("exercise/coding-lab/sql-pilot.html","utf8").replace("https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.13.0/",origin+"/node_modules/sql.js/dist/");
  await context.route(base+"sql-pilot.html?**",route=>route.fulfill({contentType:"text/html",body:html}));
  const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
  for(const task of bank.tasks){
   await page.goto(base+"sql-pilot.html?id="+task.id,{waitUntil:"domcontentloaded"});
   await page.locator("#run:enabled").waitFor({timeout:30000});
   assert.equal(await page.locator("#title").textContent(),task.title);
   assert.ok(await page.locator("#copy").isDisabled());
   const query=task.answer+";";
   await page.locator("#query").fill(query);
   await page.locator("#run").click();
   await page.waitForFunction(()=>/^1\/1/.test(document.querySelector("#status").textContent),null,{timeout:10000});
   assert.ok(await page.locator("#copy").isEnabled());
   assert.ok(await page.locator("#copyAlternatives").isVisible());
   await page.locator("#copyFormatted").click();
   await page.waitForFunction(()=>document.querySelector("#copyStatus").textContent.includes("copied"));
   const text=await page.evaluate(()=>navigator.clipboard.readText());
   assert.ok(text.includes(query),task.id+" actual query");
   assert.ok(text.includes("1/1"),task.id+" practice score");
   assert.ok(text.includes("Correct fields and records on both datasets."));
   assert.ok(text.includes(bank.datasets[task.dataset].table));
   await page.locator("#query").fill(task.answer+" ");
   assert.ok(await page.locator("#copy").isDisabled());
   assert.ok(await page.locator("#copyAlternatives").isHidden());
  }
  await page.locator("#query").fill("SELECT FROM");
  await page.locator("#run").click();
  await page.waitForFunction(()=>/^0\/1/.test(document.querySelector("#status").textContent));
  assert.ok(await page.locator("#copy").isDisabled());
  assert.deepEqual(errors,[]);
  console.log("GCSE: 30 executed queries, formatted exports and edit invalidation passed.");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
