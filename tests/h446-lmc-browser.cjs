const {chromium}=require("playwright"),assert=require("node:assert/strict"),bank=require("../data/database/coding_lab/lmc/h446-lmc-pilot.json");
(async()=>{const browser=await chromium.launch({headless:true});try{const page=await browser.newPage(),root="http://127.0.0.1:8765/exercise/h446/coding-lab/";let external=0;await page.route("https://www.101computing.net/**",r=>{external++;return r.fulfill({status:200,contentType:"text/html",body:"<h1>Stub simulator</h1>"});});await page.goto(root+"index.html?lang=lmc");await page.waitForURL(url=>url.pathname.endsWith("/lmc-select.html"));await page.waitForFunction(()=>!document.querySelector("#level").disabled);assert.equal(await page.locator("#language").inputValue(),"lmc");await page.selectOption("#language","sql");await page.waitForURL(url=>url.pathname.endsWith("/sql-select.html"));assert.equal(await page.locator("#language").inputValue(),"sql");await page.selectOption("#language","lmc");await page.waitForURL(url=>url.pathname.endsWith("/lmc-select.html"));await page.waitForFunction(()=>!document.querySelector("#level").disabled);await page.selectOption("#language","csharp");await page.waitForURL(url=>url.pathname.endsWith("/coding-lab/index.html"));assert.equal(await page.locator("#language").inputValue(),"csharp");await page.selectOption("#language","lmc");await page.waitForURL(url=>url.pathname.endsWith("/lmc-select.html"));await page.waitForFunction(()=>!document.querySelector("#level").disabled);for(const level of [1,2,3,4]){await page.selectOption("#level",String(level));const group=bank.tasks.filter(t=>t.level===level);assert.equal(await page.locator("#challenge option").count(),group.length);for(const t of group){await page.selectOption("#challenge",t.id);assert.equal(await page.locator("#title").textContent(),t.title);assert.equal(await page.locator("#prompt").textContent(),t.prompt);assert.ok((await page.locator("#startChallenge").getAttribute("href")).includes(t.id));assert.equal(await page.locator("#starterWrap").isVisible(),!!t.exam.givenCode);assert.equal(await page.locator("#examParts .step").count(),t.exam.parts.length);}}for(const id of ["001","020","030","036","040"]){const t=bank.tasks.find(x=>x.id.endsWith(id));await page.goto(root+"lmc-pilot.html?id="+t.id);await page.locator("#content").waitFor({state:"visible"});assert.equal(await page.locator("#prompt").textContent(),t.prompt);assert.equal(await page.locator("#simulator").getAttribute("src"),"https://www.101computing.net/LMC/");assert.deepEqual(await page.locator("#iDoCommands dt").allTextContents(),t.iDo.commands);assert.deepEqual(await page.locator("#iDoCommands dd").allTextContents(),t.iDo.commands.map(c=>bank.instructionReference[c]));assert.equal(await page.locator("#iDoConcept").textContent(),t.iDo.concept);assert.equal(await page.locator("#exampleCode").count(),0);assert.equal(await page.locator("#scaffold .step").count(),t.scaffold.length);assert.equal(await page.locator("#tests tbody tr").count(),t.tests.length);assert.equal(await page.locator("#solution").textContent(),t.answer);assert.equal(await page.locator("#examScheme .step").count(),t.exam.parts.length);assert.equal(await page.locator("#examScheme").isVisible(),false);assert.equal(await page.locator("#starterWrap").isVisible(),!!t.exam.givenCode);assert.equal(await page.locator(".lab-section[open]").count(),0);await page.locator(".lab-section>summary").nth(0).click();await page.locator(".lab-section>summary").nth(1).click();assert.equal(await page.locator(".lab-section[open]").count(),1);}// Exercise answer fields inside You Do, persistence, and evidence export.
const t=bank.tasks.find(x=>x.id==="h446-lmc-033");
await page.goto(root+"lmc-pilot.html?id="+t.id);
await page.locator("#content").waitFor({state:"visible"});
// Drag across the iframe and back; keyboard and session persistence.
await page.setViewportSize({width:1280,height:800});
const splitter=page.locator("#splitter"),original=await page.locator(".left").boundingBox(),handle=await splitter.boundingBox();
assert.ok(handle);assert.ok(Math.abs(original.width-379.5)<2);
await page.mouse.move(handle.x+handle.width/2,handle.y+handle.height/2);
await page.mouse.down();await page.mouse.move(768,400,{steps:8});assert.equal(await page.locator("body").evaluate(b=>b.classList.contains("resizing")),true);await page.mouse.up();
assert.equal(await splitter.getAttribute("aria-valuenow"),"60");assert.ok((await page.locator(".left").boundingBox()).width>original.width+300);
assert.equal(await page.locator("body").evaluate(b=>b.classList.contains("resizing")),false);
const moved=await splitter.boundingBox();await page.mouse.move(moved.x+moved.width/2,400);await page.mouse.down();await page.mouse.move(512,400,{steps:8});await page.mouse.up();assert.equal(await splitter.getAttribute("aria-valuenow"),"40");
await splitter.focus();await page.keyboard.press("ArrowRight");assert.equal(await splitter.getAttribute("aria-valuenow"),"42");
await page.reload();await page.locator("#content").waitFor({state:"visible"});assert.equal(await splitter.getAttribute("aria-valuenow"),"42");
await page.evaluate(()=>document.body.classList.add("evidence-capture"));assert.equal(await splitter.isVisible(),false);await page.evaluate(()=>document.body.classList.remove("evidence-capture"));assert.equal(await splitter.isVisible(),true);
await page.setViewportSize({width:700,height:800});assert.equal(await splitter.isVisible(),false);await page.setViewportSize({width:1280,height:800});assert.equal(await splitter.isVisible(),true);
assert.equal(await page.locator(".lab-section").nth(2).locator("#examParts").count(),1);
assert.equal(await page.locator("#response-0-0").isVisible(),false);
await page.locator(".lab-section>summary").nth(2).click();
await page.locator("#response-0-0").fill("7");await page.locator("#response-0-1").fill("5");await page.locator("#response-0-2").fill("9");
await page.locator("#response-1-0").fill("My explanation for the comparison.");
await page.locator("#response-2-0").fill("My corrected branch instructions.");
await page.locator("#checkResponses").click();
assert.equal(await page.locator("#response-0-0").getAttribute("data-mark"),"correct");
assert.equal(await page.locator("#response-0-2").getAttribute("data-mark"),"incorrect");
await page.locator(".self-point input").first().check();assert.equal(await page.locator(".self-point").first().getAttribute("data-mark"),"correct");assert.equal(await page.locator(".self-point").nth(1).getAttribute("data-mark"),"incorrect");assert.equal(await page.locator(".response-model").first().locator("p").textContent(),t.exam.parts[1].modelAnswer);
assert.ok((await page.locator("#responseStatus").textContent()).includes("Objective: 2 / 3"));
assert.ok((await page.locator("#responseStatus").textContent()).includes("Self-assessed: 1 / 4"));
await page.goto(root+"lmc-pilot.html?id=h446-lmc-034");
await page.locator("#content").waitFor({state:"visible"});
await page.goto(root+"lmc-pilot.html?id="+t.id);
await page.locator("#content").waitFor({state:"visible"});
await page.locator(".lab-section>summary").nth(2).click();
assert.equal(await page.locator("#response-1-0").inputValue(),"My explanation for the comparison.");
assert.equal(await page.locator("#response-0-2").inputValue(),"9");
assert.ok(await page.locator(".self-point input").first().isChecked());
await page.evaluate(()=>{Object.defineProperty(navigator,"clipboard",{configurable:true,value:{write:async items=>{window.__evidence={html:await (await items[0].getType("text/html")).text(),plain:await (await items[0].getType("text/plain")).text()};},writeText:async value=>{window.__evidence={plain:value};}}});});
await page.locator("#copyEvidenceText").click();
await page.waitForFunction(()=>document.querySelector("#copyStatus").textContent.startsWith("Evidence sheet copied"));
const copied=await page.evaluate(()=>window.__evidence);
const shared=await page.evaluate(async()=>{const task=await loadBank().then(b=>b.tasks.find(x=>x.id==="h446-lmc-033"));return {text:evidenceDocument(task).record,capture:evidenceDocument(task,true).record};});
assert.equal(shared.text.reference.challenge_id,t.id);
assert.ok(shared.text.artifacts.some(a=>a.kind==="written-response"&&a.text==="My explanation for the comparison."));
assert.deepEqual(shared.text.assessments.map(a=>[a.method,a.status,a.earned??null,a.maximum??null]),[["automatic-response","failed",2,3],["self-assessed","recorded",1,4],["student-reported","not-checked",null,null]]);
assert.equal(shared.text.artifacts.some(a=>a.kind==="editor-capture"),false);
assert.ok(shared.capture.artifacts.some(a=>a.kind==="editor-capture"&&a.source==="student-captured"&&!a.text));
assert.equal(shared.capture.assessments.find(a=>a.scope==="program").method,"student-reported");
assert.equal(shared.capture.assessments.find(a=>a.scope==="program").status,"recorded");
assert.equal(shared.capture.assessments.find(a=>a.scope==="program").earned,undefined);
assert.ok(copied.plain.includes("Simulator output is not automatically marked."));
for(const p of t.exam.parts)assert.ok(copied.plain.includes(p.prompt));
assert.ok(copied.plain.includes(t.exam.givenCode));
assert.ok(copied.plain.includes("My answer:"));
assert.ok(copied.plain.includes("Insert a screenshot"));
assert.ok(copied.plain.includes("Objective: 2 / 3"));assert.ok(copied.plain.includes("My explanation for the comparison."));assert.ok(copied.plain.includes("My corrected branch instructions."));
assert.ok(copied.html.includes("My answer:"));
assert.ok(!copied.plain.includes(t.answer));
for(const p of t.exam.parts.filter(p=>p.response.type!=="objective"))for(const point of p.markScheme)assert.ok(!copied.plain.includes(point));
await page.evaluate(()=>{navigator.clipboard.write=async()=>{throw Error("blocked rich");};});
await page.locator("#copyEvidenceText").click();
await page.waitForFunction(()=>document.querySelector("#copyStatus").textContent.startsWith("Text evidence copied"));
await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error("blocked text");};});
await page.locator("#copyEvidenceText").click();
await page.locator("#manualEvidence").waitFor({state:"visible"});
assert.ok((await page.locator("#manualEvidence").inputValue()).includes(t.title));
assert.ok(await page.locator("#notebook").isEnabled());
await page.evaluate(()=>{window.print=()=>{};});
await page.locator("#printPortfolio").click();
const portfolio=page.locator("#portfolioPrint"),printed=await portfolio.textContent();
assert.ok(printed.includes("My explanation for the comparison."));
assert.ok(printed.includes("Objective: 2 / 3"));
assert.ok(printed.includes("Self-assessed: 1 / 4"));
assert.ok(printed.includes("Simulator output is not automatically marked."));
assert.ok(printed.includes("Insert a screenshot"));
assert.ok(!printed.includes(t.answer));
assert.equal(await portfolio.locator(".portfolio-review-item").count(),t.portfolioReview.length);
const pdf=await page.pdf({format:"A4",preferCSSPageSize:true,displayHeaderFooter:false});
assert.equal(pdf.subarray(0,5).toString(),"%PDF-");assert.ok(pdf.length>1000);
await page.evaluate(()=>window.dispatchEvent(new Event("afterprint")));
assert.equal(await portfolio.textContent(),"");
await page.locator("#response-0-0").fill("Edited after check");
await page.locator("#printPortfolio").click();
assert.ok((await portfolio.textContent()).includes("Not yet checked"));
assert.ok(!(await portfolio.textContent()).includes("Objective: 2 / 3"));
await page.evaluate(()=>window.dispatchEvent(new Event("afterprint")));
// Synthetic simulator frames: no actual browser sharing or private student screenshot.
const png=await page.evaluate(async()=>{
 function frame(scale=1){
  const source=document.createElement("canvas");source.width=1050*scale;source.height=700*scale;const ctx=source.getContext("2d");ctx.scale(scale,scale);
  ctx.fillStyle="#a22b95";ctx.fillRect(0,0,1050,700);
  ctx.fillStyle="#fafafa";ctx.fillRect(6,125,298,500);
  ctx.fillStyle="#252525";ctx.fillRect(328,85,300,200); // CPU: must not be copied
  ctx.fillStyle="#e22a20";ctx.fillRect(650,80,350,540); // RAM: must not be copied
  for(const x of [328,483]){const g=ctx.createLinearGradient(x,0,x+143,0);g.addColorStop(0,"#17283a");g.addColorStop(1,"#227b50");ctx.fillStyle=g;ctx.fillRect(x,332,143,217);}
  ctx.fillStyle="#101010";ctx.font="18px monospace";ctx.fillText("INP",20,150);ctx.fillStyle="#11ef22";ctx.fillText("12",340,355);ctx.fillText("6",495,355);
  Object.defineProperties(source,{videoWidth:{value:source.width},videoHeight:{value:source.height}});
  const panels=findLmcPanels(ctx.getImageData(0,0,source.width,source.height));
  return {source,panels};
 }
 const positions=[];for(const scale of [0.8,1,1.5,2]){const {panels}=frame(scale);positions.push({scale,panels});}
 const {source}=frame(),task=await loadBank().then(b=>b.tasks.find(x=>x.id==="h446-lmc-033"));const blob=await makeEvidencePng(source,{},true,task);
 const bitmap=await createImageBitmap(blob),out=document.createElement("canvas");out.width=bitmap.width;out.height=bitmap.height;const ctx=out.getContext("2d");ctx.drawImage(bitmap,0,0);const pixels=ctx.getImageData(0,0,out.width,out.height).data;
 let ramPixels=0,magentaPixels=0;for(let i=0;i<pixels.length;i+=4){if(pixels[i]===226&&pixels[i+1]===42&&pixels[i+2]===32)ramPixels++;if(pixels[i]===162&&pixels[i+1]===43&&pixels[i+2]===149)magentaPixels++;}
 let rejected=false;try{const blank=document.createElement("canvas");blank.width=800;blank.height=600;findLmcPanels(blank.getContext("2d").getImageData(0,0,800,600));}catch{rejected=true;}
 return {type:blob.type,bytes:Array.from(new Uint8Array(await blob.slice(0,8).arrayBuffer())),size:blob.size,positions,ramPixels,magentaPixels,rejected};
});
assert.equal(png.type,"image/png");assert.deepEqual(png.bytes,[137,80,78,71,13,10,26,10]);assert.ok(png.size>1000);assert.equal(png.ramPixels,0);assert.ok(png.magentaPixels<2000);assert.ok(png.rejected);
for(const {scale,panels} of png.positions){for(const [key,x,y] of [["program",6,125],["input",328,332],["output",483,332]]){assert.ok(Math.abs(panels[key].x-x*scale)<5,key+" x");assert.ok(Math.abs(panels[key].y-y*scale)<5,key+" y");}}
// Refuse a different tab and stop its tracks before any screenshot is drawn.
await page.evaluate(()=>{window.__stopped=false;Object.defineProperty(navigator.mediaDevices,"getDisplayMedia",{configurable:true,value:async()=>{const track={getSettings:()=>({displaySurface:"browser"}),getCaptureHandle:()=>({handle:"wrong",origin:location.origin}),stop:()=>{window.__stopped=true}};return {getVideoTracks:()=>[track],getTracks:()=>[track]};}});});
await page.locator("#notebook").click();
await page.waitForFunction(()=>document.querySelector("#copyStatus").textContent.includes("Select this exact Coding Lab tab"));
assert.ok(await page.evaluate(()=>window.__stopped));
assert.equal(await page.locator("#capturePreview").isVisible(),false);
assert.ok(await page.locator("#notebook").isEnabled());
assert.equal(await page.locator("body").evaluate(b=>b.classList.contains("evidence-capture")),false);
assert.ok(external>=5);await page.goto(root+"lmc-pilot.html?id=invalid");await page.waitForFunction(()=>document.querySelector("#title").textContent==="Unable to load LMC challenge");assert.equal(await page.locator("#content").isVisible(),false);await page.route("**/data/database/coding_lab/lmc/h446-lmc-pilot.json",r=>r.fulfill({status:503}));await page.goto(root+"lmc-select.html");await page.waitForFunction(()=>document.querySelector("#title").textContent==="Unable to load LMC challenges");assert.equal(await page.locator("#startChallenge").getAttribute("href"),null);console.log("40 selector records and 5 representative workspaces passed; external iframe stubbed.");}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});