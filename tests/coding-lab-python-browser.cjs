const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const base="http://127.0.0.1:8765/exercise/coding-lab/";
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  let accept=true;page.on("dialog",d=>accept?d.accept():d.dismiss());
  // Stub the external editor transport, not the Coding Lab. Live WebEduPy
  // execution and real OneNote paste remain explicit manual acceptance checks.
  await page.route("https://www.examreferencelanguage.co.uk/**",r=>r.fulfill({body:"OCR ERL editor stub",contentType:"text/html"}));
  await page.route("https://webedupy.ethz.ch/**",r=>r.fulfill({contentType:"text/html",body:'<script>window.messages=[];addEventListener("message",e=>{messages.push(e.data);if(e.data.type==="files")parent.postMessage({type:"ready",data:"files"},"*")});parent.postMessage({type:"pythonReady"},"*")</script>'}));
  await page.route("**/*",r=>["http://127.0.0.1:8765","https://webedupy.ethz.ch","https://www.examreferencelanguage.co.uk"].includes(new URL(r.request().url()).origin)?r.fallback():r.abort());
  async function open(id,lang="python",extra=""){
   await page.goto(base+"?workspace=1&id="+id+"&python-pilot=1&lang="+lang+extra);
   await ready(id,lang);
  }
  async function ready(id,lang){
   await page.waitForFunction(([id,lang])=>!document.body.inert&&document.documentElement.dataset.codingLabSource==="database"&&current?.id===id&&(current.language_id||"ocr-erl")===lang&&!!journeyAnswer,[id,lang]);
   assert.equal(await page.getByLabel("Coding language",{exact:true}).inputValue(),lang);
  }
  async function section(id){const el=page.locator("#"+id);if(!await el.evaluate(e=>e.open))await el.locator(":scope > summary").click();}
  async function starter(){
   await section("labWrite");
   const b=page.getByRole("button",{name:/Load Python starter/});
   await b.waitFor();await page.waitForFunction(()=>[...document.querySelectorAll("button")].some(b=>b.textContent.startsWith("Load Python starter")&&!b.disabled));
   accept=false;await b.click();
   const frame=page.frames().find(f=>f.url().startsWith("https://webedupy.ethz.ch/"));
   assert.equal(await frame.evaluate(()=>messages.length),0);
   accept=true;await b.click();
   await page.waitForFunction(()=>document.body.textContent.includes("acknowledged the starter workspace"));
   const msgs=await frame.evaluate(()=>messages);
   const expected=await page.evaluate(()=>[{name:"main.py",data:current.starter},...(current.pythonFiles||[])]);
   assert.deepEqual(msgs.find(m=>m.type==="files").data,expected);
   if(await page.evaluate(()=>current.pythonFileWorkspace)) {
    assert.match(await page.locator("#erlFrame").getAttribute("src"),/file_system_size=20/);
    await frame.waitForFunction(()=>messages.some(m=>m.type==="set_run_file"&&m.data.filename==="main.py"));
   }
  }
  await page.goto(base+"?workspace=1&id=34");
  await page.waitForFunction(()=>!document.body.inert&&!!journeyAnswer);
  assert.equal(await page.getByLabel("Coding language",{exact:true}).inputValue(),"ocr-erl");
  assert.match(await page.locator("#erlFrame").getAttribute("src"),/examreferencelanguage\.co\.uk/);
  const original=await page.evaluate(()=>({title:current.title,story:current.story,req:current.req,code:current.code,trace:journeyAnswer}));
  await ready("34","ocr-erl");
  await section("journeyYouDo");await section("labTerminal");
  await page.locator(".j277-simple-tests textarea").first().fill("ERL evidence");
  accept=false;await page.getByLabel("Coding language",{exact:true}).selectOption("python");
  assert.equal(await page.getByLabel("Coding language",{exact:true}).inputValue(),"ocr-erl");
  accept=true;await page.getByLabel("Coding language",{exact:true}).selectOption("python");
  await ready("34","python");
  assert.deepEqual(await page.evaluate(()=>({title:current.title,story:current.story,req:current.req})),{title:original.title,story:original.story,req:original.req});
  assert.notEqual(await page.evaluate(()=>current.code),original.code);
  await section("journeyYouDo");await section("labTerminal");
  assert.equal(await page.locator(".j277-simple-tests textarea").first().inputValue(),"");
  await page.locator(".j277-simple-tests textarea").first().fill("Python evidence");
  await starter();
  await page.getByLabel("Coding language",{exact:true}).selectOption("ocr-erl");
  await ready("34","ocr-erl");
  await section("journeyYouDo");await section("labTerminal");
  assert.equal(await page.locator(".j277-simple-tests textarea").first().inputValue(),"ERL evidence");
  assert.deepEqual(await page.evaluate(()=>({code:current.code,trace:journeyAnswer})),{code:original.code,trace:original.trace});
  await page.getByLabel("Coding language",{exact:true}).selectOption("python");
  await ready("34","python");
  await section("journeyYouDo");await section("labTerminal");
  assert.equal(await page.locator(".j277-simple-tests textarea").first().inputValue(),"Python evidence");
  assert.equal(new URL(page.url()).searchParams.get("python-pilot"),null);
  assert.equal(new URL(await page.locator("#nextChallenge").getAttribute("href"),page.url()).searchParams.get("lang"),"python");
  console.log("PASS ordinary link default OCR ERL, toggle, cancel, next challenge language and separate evidence");
  for(const id of ["01","30","34","43","52","142","288","325","362","375","471","489","515"]){
   await open(id);
   await page.evaluate(()=>sessionStorage.clear());
   await page.reload();await ready(id,"python");
   if(["01","489","515"].includes(id)){assert.equal(await page.locator("#planSolution > summary").isVisible(),true);assert.ok(await page.locator("#flowchartPreview li").count()>0);}
   if(id==="43")assert.ok(await page.locator("#flowchartPreview svg").count()>0);
   await section("planSolution");await section("labWrite");
   await page.waitForFunction(()=>labEvidence(current).journey.plan&&labEvidence(current).journey.step===current.req.length);
   assert.equal(await page.locator(".journey-scaffold-step").count(),await page.evaluate(()=>current.req.length));
   if(["52","362","375"].includes(id))await starter();
   await section("journeyYouDo");await section("labTerminal");
   assert.equal(await page.getByText("Python syntax support",{exact:true}).count(),1);
   assert.equal(await page.getByText("Python model solution — compare after attempting",{exact:true}).count(),1);
   for(const field of await page.locator(".j277-simple-tests textarea").all())await field.fill("Recorded actual output");
   await section("labTrace");
   const count=await page.evaluate(()=>journeyAnswer.flat().length);
   assert.equal(await page.locator(".trace-entry").count(),count);
   assert.match(await page.locator("#labTrace .journey-code-image img").getAttribute("alt"),/Python/);
   assert.equal(await page.locator("#copyNotebookEntry").isDisabled(),true);
   await page.locator("#journeyCheck").click();
   assert.ok(await page.locator('.trace-entry[data-mark="incorrect"]').count()>0);
   await page.evaluate(()=>{const state=labEvidence(current);for(const cell of document.querySelectorAll(".trace-entry")){const i=+cell.dataset.row,j=+cell.dataset.col,v=journeyAnswer[i][j];cell.value=state.trace[i][j]=v==="–"?"":v;}});
   await page.locator("#journeyCheck").click();
   assert.equal(await page.locator('.trace-entry[data-mark="correct"]').count(),count);
   await page.waitForFunction(()=>!document.querySelector("#copyNotebookEntry").disabled);
   const doc=await page.evaluate(()=>currentNotebookDocument());
   assert.ok(doc.plain.includes("Trace score: "+count+" / "+count));
   assert.ok(doc.plain.includes("Python"));
   assert.ok(doc.plain.includes("Recorded actual output"));
   assert.equal(doc.record.reference.challenge_id,"j277-"+id);
   assert.equal(doc.record.reference.language_id,"python");
   assert.equal(doc.record.reference.implementation_id,undefined);
   assert.equal(doc.record.assessments.find(a=>a.scope==="trace").earned,count);
   assert.equal(doc.record.assessments.find(a=>a.scope==="test-results").earned,undefined);
   const original=await page.evaluate(()=>notebookDocument(current,selectedFocus(),new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}),notebookFlowchartImages.get(current.id)||"",labEvidence(current),""));
   assert.equal(doc.plain,original.plain);assert.equal(doc.html,original.html);
   // Exercise the real composition function with a synthetic editor image.
   const png=await page.evaluate(async()=>{const cv=document.createElement("canvas");cv.width=640;cv.height=240;cv.getContext("2d").fillText("Simulated Python editor",20,40);const blob=await new Promise(r=>cv.toBlob(r));const output=await j277CompositeEvidence(current,blob),image=await createImageBitmap(output);const size=[image.width,image.height];image.close();return size;});
   assert.equal(png[0],800);assert.ok(png[1]>240);
   console.log("PASS Python challenge "+id+": "+count+" trace cells, evidence and composite");
  }
  // Emergency opt-out and protected legacy/embedded modes remain available.
  for(const extra of ["&python-pilot=0&lang=python","&bank=embedded&lang=python","&journey=legacy&lang=python"]){
   await page.goto(base+"?workspace=1&id=34"+extra);
   await page.waitForFunction(()=>!document.body.inert&&current?.id==="34");
   assert.equal(await page.getByLabel("Coding language",{exact:true}).count(),0);
   assert.equal(await page.evaluate(()=>current.code),original.code);
   assert.match(await page.locator("#erlFrame").getAttribute("src"),/examreferencelanguage\.co\.uk/);
  }
  console.log("PASS explicit opt-out, embedded and legacy protection");
  // Simulate unavailable optional Python data; the ordinary ERL bank survives.
  await page.route("**/implementations/python/**",r=>r.abort());
  await page.goto(base+"?workspace=1&id=34&python-pilot=1&lang=python");
  await page.waitForFunction(()=>!document.body.inert&&!!journeyAnswer);
  assert.match(await page.locator("body").textContent(),/Python preview unavailable/);
  assert.equal(await page.evaluate(()=>current.code),original.code);
  assert.deepEqual(errors,[]);
  console.log("PASS isolated Python failure fallback and ordinary student route");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
