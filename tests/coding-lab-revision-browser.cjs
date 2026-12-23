const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const base = "http://127.0.0.1:8765/exercise/coding-lab/revision-preview.html";
const db = path.resolve(__dirname, "../data/database/coding_lab");
const read = p => JSON.parse(fs.readFileSync(path.join(db,p),"utf8"));
const manifest = read("manifest.json");
const erl = manifest.tables.implementations.flatMap(read).find(r=>r.challenge_id==="j277-171").source_fields;
const py = read(manifest.optional_implementations.python.by_challenge["j277-171"]).find(r=>r.challenge_id==="j277-171");
const scenario = "A photography company needs a program to calculate how much storage space its digital images require.";
(async()=>{
 const browser=await chromium.launch();
 try {
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  let accept=true;page.on("dialog",d=>accept?d.accept():d.dismiss());
  // Stub external editors and clipboard only: the real database and UI are loaded.
  await page.addInitScript(()=>{Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async t=>{window.copiedText=t;}}});});
  await page.route("https://www.examreferencelanguage.co.uk/**",r=>r.fulfill({body:"OCR ERL editor stub",contentType:"text/html"}));
  await page.route("https://webedupy.ethz.ch/**",r=>r.fulfill({contentType:"text/html",body:'<script>window.messages=[];addEventListener("message",e=>{messages.push(e.data);if(e.data.type==="files")parent.postMessage({type:"ready",data:"files"},"*")});parent.postMessage({type:"pythonReady"},"*")</script>'}));
  async function open(lang="ocr-erl"){
   await page.goto(base+(lang==="python"?"?lang=python":""));
   await ready(lang);
  }
  async function ready(lang){
   await page.waitForFunction(l=>document.documentElement.dataset.codingLabSource==="database"&&document.querySelector("#language").value===l,lang);
   assert.equal(await page.locator("#revisionChallenge").isVisible(),true);
   assert.equal(await page.getByRole("heading",{name:"Revision Mode",exact:true}).isVisible(),true);
   assert.equal(await page.locator("#story").textContent(),scenario);
   assert.equal(await page.locator("#requirements li").count(),5);
   assert.equal(await page.locator("#scaffold details").count(),3);
   assert.equal(await page.locator("#solution").textContent(),lang==="python"?py.code:erl.code);
   assert.equal(await page.locator("#referenceHeading").textContent(),lang==="python"?"Python reference":"OCR ERL reference");
   assert.equal(await page.locator("#workspaceTests,#labTrace,#planSolution").count(),0);
   assert.equal(await page.locator("#copyNotebookEntry").isEnabled(),true);
  }
  await open();
  const requirements=await page.locator("#requirements li").allTextContents();
  assert.match(requirements[0],/positive integers/);
  assert.match(requirements[4],/bits, bytes and blocks, in that order/);
  assert.match(await page.locator("#erlFrame").getAttribute("src"),/examreferencelanguage\.co\.uk/);
  accept=false;await page.locator("#language").selectOption("python");
  assert.equal(await page.locator("#language").inputValue(),"ocr-erl");
  accept=true;
  await Promise.all([page.waitForURL("**/revision-preview.html?lang=python"),page.locator("#language").selectOption("python")]);
  await ready("python");
  assert.deepEqual(await page.locator("#requirements li").allTextContents(),requirements);
  assert.match(await page.locator("#erlFrame").getAttribute("src"),/webedupy\.ethz\.ch/);
  await page.getByText("Scaffolded guidance",{exact:true}).click();
  const starter=page.getByRole("button",{name:/Load Python starter/});
  await page.waitForFunction(()=>[...document.querySelectorAll("button")].some(b=>b.textContent.startsWith("Load Python starter")&&!b.disabled));
  await starter.click();
  await page.waitForFunction(()=>document.body.textContent.includes("acknowledged the starter workspace"));
  const frame=page.frames().find(f=>f.url().startsWith("https://webedupy.ethz.ch/"));
  assert.deepEqual((await frame.evaluate(()=>messages)).find(m=>m.type==="files").data,[{name:"main.py",data:py.starter}]);
  await page.getByText("Text alternative to screen capture",{exact:true}).click();
  await page.locator("#studentCode").fill("student's own program and output");
  await page.locator("#copyText").click();
  await page.waitForFunction(()=>window.copiedText);
  const copied=await page.evaluate(()=>window.copiedText);
  assert.ok(copied.includes(scenario));
  for(const r of requirements)assert.ok(copied.includes(r));
  assert.ok(copied.includes("student's own program and output"));
  assert.ok(!copied.includes(py.code));
  await Promise.all([page.waitForURL(base),page.locator("#language").selectOption("ocr-erl")]);
  await ready("ocr-erl");
  const {revisionEntries,revisionGroups}=await import("../data/database/coding_lab/j277-revision.mjs");
  const originals=manifest.tables.implementations.flatMap(read);
  assert.equal(revisionEntries.length,23);
  for(const e of revisionEntries){
   const original=originals.find(r=>r.challenge_id===e.challengeId).source_fields;
   for(const lang of ["ocr-erl","python"]){
    await page.goto(base+"?id="+e.challengeId+(lang==="python"?"&lang=python":""));
    await page.waitForFunction(l=>document.documentElement.dataset.codingLabSource==="database"&&document.querySelector("#language").value===l,lang);
    assert.equal(await page.locator("#revisionSpec").inputValue(),e.group);
    assert.equal(await page.locator("#revisionChoice").inputValue(),e.challengeId);
    assert.equal(await page.locator("#revisionSpec option").count(),revisionGroups.length);
    assert.equal(await page.locator("#revisionChallenge").isVisible(),true);
    assert.equal(await page.locator("#workspaceTests,#labTrace,#planSolution").count(),0);
    if(e.challengeId!=="j277-171")assert.deepEqual(await page.locator("#requirements li").allTextContents(),original.req);
    const solution=lang==="python"?read(manifest.optional_implementations.python.by_challenge[e.challengeId]).find(r=>r.challenge_id===e.challengeId).code:original.code;
    assert.equal(await page.locator("#solution").textContent(),solution);
    assert.ok((await page.locator("#reference").textContent()).trim().length);
    await page.getByText("Text alternative to screen capture",{exact:true}).click();
    await page.locator("#studentCode").fill("My independent student program");
    await page.locator("#copyText").click();
    const copied=await page.evaluate(()=>window.copiedText);
    assert.ok(copied.includes("J277 · Revision · "+e.specPoint));
    assert.ok(copied.includes("My independent student program"));
    assert.ok(!copied.includes(solution));
   }
  }
  await page.goto(base+"?id=unknown");
  await page.waitForFunction(()=>document.documentElement.dataset.codingLabSource==="error");
  assert.equal(await page.locator("#revisionChallenge").isVisible(),false);
  await open();
  await page.route("**/data/database/coding_lab/manifest.json",r=>r.fulfill({status:503,body:"Database unavailable"}));
  await page.reload();
  await page.waitForFunction(()=>document.documentElement.dataset.codingLabSource==="error");
  assert.equal(await page.locator("#revisionChallenge").isVisible(),false);
  assert.match(await page.locator("#loadStatus").textContent(),/No fallback challenge was loaded/);
  assert.deepEqual(errors,[]);
  console.log("Revision prototype: database, shared wording, both languages, starter transfer, text export and fail-closed checks passed.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
