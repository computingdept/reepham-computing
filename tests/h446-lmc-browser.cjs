const {chromium}=require("playwright"),assert=require("node:assert/strict"),bank=require("../data/database/coding_lab/lmc/h446-lmc-pilot.json");
(async()=>{const browser=await chromium.launch({headless:true});try{const page=await browser.newPage(),root="http://127.0.0.1:8765/exercise/h446/coding-lab/";let external=0;await page.route("https://www.101computing.net/**",r=>{external++;return r.fulfill({status:200,contentType:"text/html",body:"<h1>Stub simulator</h1>"});});await page.goto(root+"lmc-select.html");await page.waitForFunction(()=>!document.querySelector("#level").disabled);for(const level of [1,2,3,4]){await page.selectOption("#level",String(level));const group=bank.tasks.filter(t=>t.level===level);assert.equal(await page.locator("#challenge option").count(),group.length);for(const t of group){await page.selectOption("#challenge",t.id);assert.equal(await page.locator("#title").textContent(),t.title);assert.equal(await page.locator("#prompt").textContent(),t.prompt);assert.ok((await page.locator("#startChallenge").getAttribute("href")).includes(t.id));assert.equal(await page.locator("#starterWrap").isVisible(),!!t.exam.givenCode);assert.equal(await page.locator("#examParts .step").count(),t.exam.parts.length);}}for(const id of ["001","020","030","036","040"]){const t=bank.tasks.find(x=>x.id.endsWith(id));await page.goto(root+"lmc-pilot.html?id="+t.id);await page.locator("#content").waitFor({state:"visible"});assert.equal(await page.locator("#prompt").textContent(),t.prompt);assert.equal(await page.locator("#simulator").getAttribute("src"),"https://www.101computing.net/LMC/");assert.equal(await page.locator("#exampleCode").textContent(),bank.workedExamples[t.workedExampleId].code);assert.equal(await page.locator("#scaffold .step").count(),t.scaffold.length);assert.equal(await page.locator("#tests tbody tr").count(),t.tests.length);assert.equal(await page.locator("#solution").textContent(),t.answer);assert.equal(await page.locator("#examScheme .step").count(),t.exam.parts.length);assert.equal(await page.locator("#examScheme").isVisible(),false);assert.equal(await page.locator("#starterWrap").isVisible(),!!t.exam.givenCode);assert.equal(await page.locator(".lab-section[open]").count(),0);await page.locator(".lab-section>summary").nth(0).click();await page.locator(".lab-section>summary").nth(1).click();assert.equal(await page.locator(".lab-section[open]").count(),1);}// Exercise rich clipboard, text fallback and manual fallback with a deterministic local stub.
const t=bank.tasks.find(x=>x.id==="h446-lmc-033");
await page.goto(root+"lmc-pilot.html?id="+t.id);
await page.locator("#content").waitFor({state:"visible"});
await page.evaluate(()=>{Object.defineProperty(navigator,"clipboard",{configurable:true,value:{write:async items=>{window.__evidence={html:await (await items[0].getType("text/html")).text(),plain:await (await items[0].getType("text/plain")).text()};},writeText:async value=>{window.__evidence={plain:value};}}});});
await page.locator("#copyEvidenceText").click();
await page.waitForFunction(()=>document.querySelector("#copyStatus").textContent.startsWith("Evidence sheet copied"));
const copied=await page.evaluate(()=>window.__evidence);
for(const p of t.exam.parts)assert.ok(copied.plain.includes(p.prompt));
assert.ok(copied.plain.includes(t.exam.givenCode));
assert.ok(copied.plain.includes("My answer:"));
assert.ok(copied.plain.includes("Insert a screenshot"));
assert.ok(copied.plain.includes("_____ / "+t.exam.totalMarks));
assert.ok(copied.html.includes("My answer:"));
assert.ok(!copied.plain.includes(t.answer));
for(const p of t.exam.parts)for(const point of p.markScheme)assert.ok(!copied.plain.includes(point));
await page.evaluate(()=>{navigator.clipboard.write=async()=>{throw Error("blocked rich");};});
await page.locator("#copyEvidenceText").click();
await page.waitForFunction(()=>document.querySelector("#copyStatus").textContent.startsWith("Text evidence copied"));
await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error("blocked text");};});
await page.locator("#copyEvidenceText").click();
await page.locator("#manualEvidence").waitFor({state:"visible"});
assert.ok((await page.locator("#manualEvidence").inputValue()).includes(t.title));
assert.ok(await page.locator("#notebook").isEnabled());
// Test the composite PNG renderer without requesting a real screen share.
const png=await page.evaluate(async()=>{const source=document.createElement("canvas");source.width=800;source.height=600;source.getContext("2d").fillRect(0,0,800,600);Object.defineProperties(source,{videoWidth:{value:800},videoHeight:{value:600}});const task=await loadBank().then(b=>b.tasks.find(x=>x.id==="h446-lmc-033"));const blob=await makeEvidencePng(source,{},true,task);return {type:blob.type,bytes:Array.from(new Uint8Array(await blob.slice(0,8).arrayBuffer())),size:blob.size};});assert.equal(png.type,"image/png");assert.deepEqual(png.bytes,[137,80,78,71,13,10,26,10]);assert.ok(png.size>1000);
// Refuse a different tab and stop its tracks before any screenshot is drawn.
await page.evaluate(()=>{window.__stopped=false;Object.defineProperty(navigator.mediaDevices,"getDisplayMedia",{configurable:true,value:async()=>{const track={getSettings:()=>({displaySurface:"browser"}),getCaptureHandle:()=>({handle:"wrong",origin:location.origin}),stop:()=>{window.__stopped=true}};return {getVideoTracks:()=>[track],getTracks:()=>[track]};}});});
await page.locator("#notebook").click();
await page.waitForFunction(()=>document.querySelector("#copyStatus").textContent.includes("Select this exact Coding Lab tab"));
assert.ok(await page.evaluate(()=>window.__stopped));
assert.equal(await page.locator("#capturePreview").isVisible(),false);
assert.ok(await page.locator("#notebook").isEnabled());
assert.equal(await page.locator("body").evaluate(b=>b.classList.contains("evidence-capture")),false);
assert.ok(external>=5);await page.goto(root+"lmc-pilot.html?id=invalid");await page.waitForFunction(()=>document.querySelector("#title").textContent==="Unable to load LMC challenge");assert.equal(await page.locator("#content").isVisible(),false);await page.route("**/data/database/coding_lab/lmc/h446-lmc-pilot.json",r=>r.fulfill({status:503}));await page.goto(root+"lmc-select.html");await page.waitForFunction(()=>document.querySelector("#title").textContent==="Unable to load LMC challenges");assert.equal(await page.locator("#startChallenge").getAttribute("href"),null);console.log("40 selector records and 5 representative workspaces passed; external iframe stubbed.");}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});