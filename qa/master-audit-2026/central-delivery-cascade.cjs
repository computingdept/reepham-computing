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
  // Compare all 12 existing visual occurrences after one authored SVG edit.
  const labels=[
    ["new-learning","Operating-system services:"],
    ["new-learning","Utility software performs"],
    ["new-learning","Digital technology affects"],
    ["new-learning","Choose the relevant legislation:"],
    ["i-do","Off-site cloud backups support recovery."],
    ["i-do","Access depends on internet"],
    ["i-do","Student records require protected"],
    ["i-do","Use secure tested backup procedures."],
    ["we-do","Copyrighted media shared without permission"]
  ];
  async function captureVisuals(){
    // Wait for deferred zoom decoration before comparing the same SVG DOM.
    await page.waitForLoadState("load");
    await page.waitForFunction(()=>window.__rhscClassroomZoomInstalled===true);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const out=[];
    for(const [phase,label] of labels){
      const locator=page.locator("#"+phase+" svg[aria-label^="+JSON.stringify(label)+"]");
      await locator.first().waitFor({state:"attached"});
      const markup=await locator.evaluateAll(nodes=>nodes.map(n=>n.outerHTML));
      assert.equal(markup.length,phase==="we-do"?4:1);
      out.push(...markup);
    }
    return out;
  }
  const prior=await captureVisuals();
  let registerRequested=false;
  await page.route("**/data/database/visual-placement-pilot.json",async route=>{
    registerRequested=true;await route.continue();
  });
  await page.route("**/lessons/j277/autumn2-155.json*",async route=>{
    const response=await route.fetch(),data=JSON.parse(await response.text());
    const oldText="Recover after local data loss",nextText="TEST ONLY: Recover lost data";
    assert.ok(data["155"].idoVisual.artworkStages[0].includes(oldText));
    data["155"].idoVisual.artworkStages[0]=data["155"].idoVisual.artworkStages[0].replace(oldText,nextText);
    await route.fulfill({response,body:JSON.stringify(data)});
  });
  await page.goto(origin+"/lessons/j277/lesson-155/index.html?central-delivery=1&visual-test=1#i-do",{waitUntil:"domcontentloaded"});
  const after=await captureVisuals();
  assert.ok(registerRequested,"Visual relationship register was not used");
  assert.equal(after.length,12);
  const changedVisuals=after.flatMap((v,i)=>v===prior[i]?[]:[i]);
  if(JSON.stringify(changedVisuals)!=="[4]"){
    fs.writeFileSync(out+"/visual-differences.json",JSON.stringify(changedVisuals.map(i=>({index:i,before:prior[i],after:after[i]})),null,2));
  }
  assert.deepEqual(changedVisuals,[4]);
  assert.ok(after[4].includes("TEST ONLY: Recover lost data"));
  await page.screenshot({path:out+"/visual-stage.png"});
  console.log("PASS: only one linked SVG occurrence changes; other eleven retained.");
  await page.route("**/data/database/do_now.csv",async route=>{
    const response=await route.fetch(),body=await response.text(),start=body.indexOf('"J277-L155-Q4"'),end=body.indexOf('"J277-L156-Q1"',start);
    assert.ok(start>=0&&end>start);
    const row=body.slice(start,end),old="Identify the repeated value",next="TEST ONLY: Identify the repeated value";
    assert.ok(row.includes(old));
    await route.fulfill({response,body:body.slice(0,start)+row.replace(old,next)+body.slice(end)});
  });
  await page.goto(origin+"/lessons/j277/lesson-155/index.html?central-delivery=1&stepper-test=1#do-now",{waitUntil:"domcontentloaded"});
  const stepper=page.locator("#do-now .donow-review-answer .lesson-stepper");
  await stepper.first().waitFor({state:"attached"});
  assert.equal(await stepper.count(),1);
  assert.match(await stepper.textContent(),/TEST ONLY: Identify the repeated value/);
  assert.ok(await stepper.evaluate(node=>node.lessonStepper.step(1)));
  assert.ok((await stepper.textContent()).includes("childCost = childTickets * TICKET_PRICE"));
  assert.ok(await stepper.evaluate(node=>node.lessonStepper.step(-1)));
  assert.match(await stepper.textContent(),/TEST ONLY: Identify the repeated value/);
  console.log("PASS: central Q4 record drives the existing forward/back stepper.");
  await page.goto(origin+"/lessons/j277/lesson-155/learn.html?curriculum=1&central-question=1&central-delivery=1",{waitUntil:"domcontentloaded"});
  await page.getByRole("button",{name:/^Go to I Do:/}).click();
  await page.locator(".catchup-block").filter({has:page.getByRole("heading",{name:"Learning objectives",exact:true})}).getByText(replacement,{exact:true}).waitFor({state:"attached",timeout:30000});
  assert.match(await page.locator(".catchup-threshold").innerText(),/80% mastery/);
  await page.screenshot({path:out+"/learn.png"});
  const stageOld="Choose two controlsThe file server faces network traffic and has confidential resources.",stageNew="Choose two controlsTEST ONLY: The file server faces network traffic and has confidential resources.";
  await page.route("**/data/database/i_do.csv",async route=>{
    const response=await route.fetch(),body=await response.text();
    assert.equal(body.split(stageOld).length,2);
    await route.fulfill({response,body:body.replace(stageOld,stageNew)});
  });
  await page.goto(origin+"/lessons/j277/lesson-032/index.html?central-delivery=1#i-do",{waitUntil:"domcontentloaded"});
  await page.locator("#i-do").getByText("TEST ONLY: The file server faces network traffic and has confidential resources.",{exact:true}).waitFor({state:"attached",timeout:30000});
  await page.locator("#we-do").getByText("Cybersecurity Investigator",{exact:false}).first().waitFor({state:"attached",timeout:30000});
  await page.screenshot({path:out+"/l032-lesson.png"});
  await page.goto(origin+"/lessons/j277/lesson-032/learn.html?curriculum=1&central-question=1&central-delivery=1",{waitUntil:"domcontentloaded"});
  await page.getByRole("button",{name:/^Go to I Do:/}).click();
  await page.getByText("TEST ONLY: The file server faces network traffic and has confidential resources.",{exact:true}).waitFor({state:"attached",timeout:30000});
  assert.match(await page.locator(".catchup-threshold").innerText(),/80% mastery/);
  await page.screenshot({path:out+"/l032-learn.png"});
  console.log("PASS: L032 central modelled stage changes Lesson and Learn while specialist We Do remains.");
  // Real browser mutations for representatives of the registered bulk route.
  // The entire 139-entry register is checked by native exact parity tests.
  await page.unroute("**/data/database/objectives.csv");
  for(const id of ["003","031","100","164"]){
    const original=fs.readFileSync("data/database/objectives.csv","utf8");
    const prefix='"J277","'+id+'","1","',start=original.indexOf(prefix)+prefix.length;
    assert.ok(start>=prefix.length);
    const end=original.indexOf('"',start),text=original.slice(start,end);
    assert.ok(text&&!text.includes("\n"));
    const mutation="TEST ONLY: "+text;
    await page.route("**/data/database/objectives.csv",async route=>{
      const response=await route.fetch(),body=await response.text();
      await route.fulfill({response,body:body.replace(prefix+text,prefix+mutation)});
    });
    await page.goto(origin+"/lessons/j277/lesson-"+id+"/index.html?central-core=1#overview",{waitUntil:"domcontentloaded"});
    await page.locator("#overview .objectives li").filter({hasText:mutation}).waitFor({state:"attached",timeout:30000});
    await page.goto(origin+"/lessons/j277/lesson-"+id+"/index.html?core-default-check=1#overview",{waitUntil:"domcontentloaded"});
    await page.locator("#overview .objectives li").filter({hasText:text}).waitFor({state:"attached",timeout:30000});
    assert.equal(await page.locator("#overview .objectives li").filter({hasText:mutation}).count(),0);
    if(Number(id)>=31){
      await page.goto(origin+"/lessons/j277/lesson-"+id+"/learn.html?curriculum=1&central-question=1&central-core=1",{waitUntil:"domcontentloaded"});
      await page.getByRole("button",{name:/^Go to I Do:/}).click();
      await page.getByText(mutation,{exact:true}).waitFor({state:"attached",timeout:30000});
      assert.match(await page.locator(".catchup-threshold").innerText(),/80% mastery/);
    }
    await page.unroute("**/data/database/objectives.csv");
  }
  console.log("PASS: representative bulk classroom previews consume the central objective; ordinary routes remain unchanged.");
  // Mutate central fields without touching the legacy question banks.
  await page.unroute("**/data/database/do_now.csv");
  await page.route("**/data/database/do_now.csv",async route=>{
    const response=await route.fetch();let body=await response.text();
    const edit=(id,nextId,old,next)=>{
      const start=body.indexOf('"'+id+'"'),end=body.indexOf('"'+nextId+'"',start);
      assert.ok(start>=0&&end>start&&body.slice(start,end).includes(old));
      body=body.slice(0,start)+body.slice(start,end).replace(old,next)+body.slice(end);
    };
    edit("J277-L032-Q1","J277-L032-Q2","A brute-force password attack tries","TEST ONLY: A brute-force password attack tries");
    edit("J277-L032-Q2","J277-L032-Q3","Which transmission medium carries","TEST ONLY: Which transmission medium carries");
    edit("J277-L032-Q3","J277-L032-Q4","Identify the links in a mesh","TEST ONLY: Identify the links in a mesh");
    edit("J277-L032-Q4","J277-L033-Q1","Request the address","TEST ONLY: Request the address");
    edit("J277-L129-Q4","J277-L130-Q1","// Main program","// TEST ONLY main program");
    await route.fulfill({response,body});
  });
  await page.goto(origin+"/lessons/j277/lesson-032/index.html?central-do-now=1#do-now",{waitUntil:"domcontentloaded"});
  await page.locator("#do-now .donow-question").filter({hasText:"TEST ONLY: A brute-force password attack tries"}).waitFor({state:"attached",timeout:30000});
  await page.locator("#do-now .donow-question").filter({hasText:"TEST ONLY: Which transmission medium carries"}).waitFor({state:"attached",timeout:30000});
  const q3=page.locator("#do-now .donow-review-answer").nth(2).locator(".lesson-stepper");
  const q4=page.locator("#do-now .donow-review-answer").nth(3).locator(".lesson-stepper");
  await q3.getByText("TEST ONLY: Identify the links in a mesh",{exact:true}).waitFor({state:"attached",timeout:30000});
  await q4.getByText("TEST ONLY: Request the address",{exact:true}).waitFor({state:"attached",timeout:30000});
  assert.ok(await q3.evaluate(n=>n.lessonStepper.step(1)));
  assert.ok(await q4.evaluate(n=>n.lessonStepper.step(1)));
  await page.goto(origin+"/lessons/j277/lesson-129/index.html?central-do-now=1#do-now",{waitUntil:"domcontentloaded"});
  const erl=page.locator("#do-now .donow-review-answer").nth(3).locator('[data-stepper-type="j277-erl-stepper"]');
  await erl.waitFor({state:"attached",timeout:30000});
  assert.ok((await erl.textContent()).includes("TEST ONLY main program"));
  assert.ok(await erl.evaluate(n=>n.lessonStepper.step(1)));
  await page.goto(origin+"/lessons/j277/lesson-032/index.html?default-retrieval-check=1#do-now",{waitUntil:"domcontentloaded"});
  await page.locator("#do-now .donow-question").filter({hasText:"A brute-force password attack tries"}).waitFor({state:"attached",timeout:30000});
  assert.equal(await page.locator("#do-now").getByText("TEST ONLY:",{exact:false}).count(),0);
  await page.unroute("**/data/database/do_now.csv");
  console.log("PASS: bulk retrieval Q1/Q2/Q3/Q4 and ERL execution use central source; default routes retain existing content.");
  // Registered model and guided example changes, preserving appended skills.
  await page.unroute("**/data/database/i_do.csv");
  await page.route("**/data/database/i_do.csv",async route=>{
    const response=await route.fetch(),body=await response.text();
    const old="Read the problemWrite place values";
    assert.ok(body.includes(old));
    await route.fulfill({response,body:body.replace(old,"Read the problemTEST ONLY: Write place values")});
  });
  await page.route("**/data/database/we_do.csv",async route=>{
    const response=await route.fetch(),body=await response.text();
    const old="Read the questionMark columns with 1.";
    assert.ok(body.includes(old));
    await route.fulfill({response,body:body.replace(old,"Read the questionTEST ONLY: Mark columns with 1.")});
  });
  await page.goto(origin+"/lessons/j277/lesson-100/index.html?central-examples=1#i-do",{waitUntil:"domcontentloaded"});
  await page.locator("#i-do").getByText("TEST ONLY: Write place values",{exact:true}).waitFor({state:"attached",timeout:30000});
  await page.locator("#we-do").getByText("TEST ONLY: Mark columns with 1.",{exact:true}).waitFor({state:"attached",timeout:30000});
  await page.locator("#we-do").getByText("Conversion grid",{exact:true}).first().waitFor({state:"attached",timeout:30000});
  await page.goto(origin+"/lessons/j277/lesson-100/learn.html?curriculum=1&central-question=1&central-examples=1",{waitUntil:"domcontentloaded"});
  await page.getByRole("button",{name:/^Go to I Do:/}).click();
  await page.getByText("TEST ONLY: Write place values",{exact:true}).waitFor({state:"attached",timeout:30000});
  await page.getByRole("button",{name:/^Go to We Do:/}).click();
  await page.getByText("TEST ONLY: Mark columns with 1.",{exact:true}).waitFor({state:"attached",timeout:30000});
  assert.match(await page.locator(".catchup-threshold").innerText(),/80% mastery/);
  await page.goto(origin+"/lessons/j277/lesson-100/index.html?examples-default-check=1#i-do",{waitUntil:"domcontentloaded"});
  await page.locator("#i-do").getByText("Write place values",{exact:true}).waitFor({state:"attached",timeout:30000});
  assert.equal(await page.locator("#i-do").getByText("TEST ONLY:",{exact:false}).count(),0);
  await page.unroute("**/data/database/i_do.csv");
  await page.unroute("**/data/database/we_do.csv");
  console.log("PASS: registered model and guided stages mutate independently while appended skill and default route stay intact.");
  // Specialist preview mutates explanation and appended answer only.
  await page.route("**/data/database/i_do.csv",async route=>{
    const response=await route.fetch(),body=await response.text();
    const old="First obtain the club name, then display it. The input instruction must run before the output.";
    assert.ok(body.includes(old));await route.fulfill({response,body:body.replace(old,"TEST ONLY: "+old)});
  });
  await page.goto(origin+"/lessons/j277/lesson-019/index.html?central-specialist-examples=1#i-do",{waitUntil:"domcontentloaded"});
  try{
    const expected="TEST ONLY: First obtain the club name, then display it. The input instruction must run before the output.";
    await page.waitForFunction(()=>document.querySelector("#i-do")||document.body.textContent.includes("Lesson could not load:"),{},{timeout:30000});
    assert.ok(await page.locator("#i-do").count(),await page.locator("body").innerText());
    // L019 uses the existing construction stepper (verified in captured HTML).
    const stage=page.locator("#i-do .ido-step.j277-guided-build").first();
    const status=stage.locator(".nl-exec-status");
    await status.waitFor({state:"attached",timeout:10000});
    assert.equal(await status.evaluate(n=>Array.from(n.childNodes).filter(x=>x.nodeType===3).map(x=>x.textContent).join("").trim()),expected);
    assert.ok((await stage.locator(".nl-erl-code code").textContent()).includes("// Input comes before output"));
  }catch(error){
    fs.writeFileSync(out+"/specialist-019.html",await page.content());
    await page.screenshot({path:out+"/specialist-019-failure.png"});
    throw error;
  }
  await page.unroute("**/data/database/i_do.csv");
  await page.route("**/data/database/we_do.csv",async route=>{
    const response=await route.fetch(),body=await response.text();
    const old="32 + 8 + 4 + 1 = 45.",start=body.indexOf('"J277","100","4","1",'),end=body.indexOf('"J277","101"',start);
    assert.ok(start>=0&&end>start);
    const record=body.slice(start,end);
    assert.ok(record.includes('"'+old+'"'));
    await route.fulfill({response,body:body.slice(0,start)+record.replace('"'+old+'"','"TEST ONLY: '+old+'"')+body.slice(end)});
  });
  await page.goto(origin+"/lessons/j277/lesson-100/index.html?central-specialist-examples=1#we-do",{waitUntil:"domcontentloaded"});
  await page.locator("#we-do .skill-wedo-result").filter({hasText:"TEST ONLY: 32 + 8 + 4 + 1 = 45."}).waitFor({state:"attached",timeout:30000});
  // The final practice slide is deliberately hidden until its turn.
  // Assert the actual existing launch link, not its accessibility-tree visibility.
  const skillLink=page.locator("#we-do .skill-wedo-launch");
  await skillLink.waitFor({state:"attached",timeout:10000});
  assert.equal(await skillLink.count(),1);
  assert.equal(await skillLink.textContent(),"Practise Conversion grid →");
  assert.equal(await skillLink.getAttribute("href"),"/exercise/paper1/?skill=convert");
  assert.equal(await skillLink.getAttribute("target"),"_blank");
  await page.unroute("**/data/database/we_do.csv");
  console.log("PASS: specialist explanation and appended skill answer changes retain executable ERL and skill link.");
  // Existing teacher preview: the central bank selects all mapped question
  // records; original Code First, point ticks and banded PEE remain intact.
  await page.goto(origin+"/lessons/j277/lesson-155/index.html?central-assessment=1&central-question=1&exam-feedback=1#you-do",{waitUntil:"domcontentloaded"});
  const centralHost=page.locator('#you-do[data-rhs-bank-preview="true"][data-central-assessment-source="true"]');
  await centralHost.waitFor({state:"attached",timeout:30000});
  assert.equal(await centralHost.locator(".rhs-y-code-first").count(),1);
  assert.equal(await centralHost.locator(".rhs-y-code-check").count(),1);
  assert.equal(await centralHost.locator(".rhs-award-tick").count(),6);
  assert.equal(await centralHost.locator(".rhs-banded-response .rhs-award-tick").count(),0);
  assert.equal(await centralHost.locator(".rhs-band-teaching-legend").count(),1);
  await page.route("**/data/exam-questions/j277-rhs-practice-drafts.csv*",async route=>{
    const response=await route.fetch(),body=await response.text(),old="A business uses encryption and disk defragmentation utilities.";
    assert.ok(body.includes(old));await route.fulfill({response,body:body.replace(old,"TEST ONLY: "+old)});
  });
  await page.goto(origin+"/lessons/j277/lesson-140/index.html?central-assessment=1#you-do",{waitUntil:"domcontentloaded"});
  await centralHost.waitFor({state:"attached",timeout:30000});
  const changed=centralHost.locator(".rhs-bank-review-stage").filter({hasText:"TEST ONLY: A business uses encryption and disk defragmentation utilities."});
  await changed.waitFor({state:"attached",timeout:30000});
  const answerText=await changed.locator(".rhs-bank-answer-list").textContent();
  for(const term of ["encryption","key","understood","defragmentation","consecutive","access"])assert.ok(answerText.toLowerCase().includes(term),term+" missing from existing answer");
  await page.unroute("**/data/exam-questions/j277-rhs-practice-drafts.csv*");
  console.log("PASS: full bank selection uses central question identity while retaining original code, ticks and banded marking.");
  // The existing default summary is derived from the same objectives,
  // not from the old proposed exit_tickets.csv snapshot.
  await page.unroute("**/data/database/objectives.csv");
  const exitOld="Explain how firewalls and anti-malware software protect systems.",exitNew="TEST ONLY: "+exitOld;
  await page.route("**/data/database/objectives.csv",async route=>{
    const response=await route.fetch(),body=await response.text(),prefix='"J277","032","1","';
    assert.ok(body.includes(prefix+exitOld+'"'));
    await route.fulfill({response,body:body.replace(prefix+exitOld+'"',prefix+exitNew+'"')});
  });
  await page.goto(origin+"/lessons/j277/lesson-032/index.html?central-core=1#exit",{waitUntil:"domcontentloaded"});
  const summary=page.locator('#exit[data-exit-summary-database="true"]');
  await summary.waitFor({state:"attached",timeout:30000});
  assert.ok(await summary.locator(".exit-summary-objectives li").evaluateAll(nodes=>nodes.some(n=>n.textContent==="TEST ONLY: Explain how firewalls and anti-malware software protect systems.")));
  await page.goto(origin+"/lessons/j277/lesson-031/index.html#exit",{waitUntil:"domcontentloaded"});
  await summary.waitFor({state:"attached",timeout:30000});
  assert.equal(await summary.locator(".exit-summary-next p").textContent(),exitNew);
  await page.unroute("**/data/database/objectives.csv");
  await page.goto(origin+"/lessons/j277/lesson-164/index.html#exit",{waitUntil:"domcontentloaded"});
  await summary.waitFor({state:"attached",timeout:30000});
  assert.equal(await summary.locator(".exit-summary-next").count(),0);
  await page.goto(origin+"/lessons/j277/lesson-113/index.html#exit",{waitUntil:"load"});
  // L113 is an entirely separate guided revision deck, not a standard
  // lesson with #exit. Verify its existing navigation and last scene.
  const deck=page.locator("#presentation");
  await deck.waitFor({state:"attached",timeout:30000});
  const scenes=deck.locator(".scene"),count=await scenes.count();
  assert.ok(count>1);
  assert.equal(await deck.locator(".scene:not([hidden])").count(),1);
  const last=await scenes.last().getAttribute("id");
  for(let i=1;i<count;i++)await page.locator("#next").click();
  assert.equal(await deck.locator(".scene:not([hidden])").getAttribute("id"),last);
  assert.equal(await page.locator("#next").isDisabled(),true);
  assert.equal(await summary.count(),0);
  console.log("PASS: existing Exit Summary objective and next-lesson cascade, final lesson and protected fallback.");
  // A trace-table example has a distinct captured prose boundary.
  await page.route("**/data/database/i_do.csv",async route=>{
    const response=await route.fetch(),body=await response.text(),old="Initial valueLine 1 stores 4 in points.Trace table";
    assert.ok(body.includes(old));
    await route.fulfill({response,body:body.replace(old,"Initial valueTEST ONLY: Line 1 stores 4 in points.Trace table")});
  });
  await page.goto(origin+"/lessons/j277/lesson-059/index.html?central-expanded-code=1#i-do",{waitUntil:"domcontentloaded"});
  const traceStage=page.locator("#i-do .ido-step").filter({hasText:"TEST ONLY: Line 1 stores 4 in points."});
  await traceStage.first().waitFor({state:"attached",timeout:30000});
  assert.ok((await traceStage.first().textContent()).includes("Trace table"));
  assert.equal(await traceStage.first().locator("table").count(),1);
  await page.unroute("**/data/database/i_do.csv");
  console.log("PASS: expanded trace explanation uses central source without replacing its table.");
  // Same runtime adapter for static, early and shared renderer families.
  // Compare all existing skill text/markup after replacing only one target text.
  for(const [id,old,selector] of [
   ["001","The 8 and 2 columns contain 1, so 8 + 2 = 10.",".skill-wedo-result"],
   ["004","A has denary ASCII code 65.",".skill-wedo-step > p"],
   ["073","Choose the two columns to show, separated by a comma.",".skill-wedo-step > p"]
  ]){
   const url=origin+"/lessons/j277/lesson-"+id+"/index.html";
   await page.goto(url+"#we-do",{waitUntil:"domcontentloaded"});
   const skill=page.locator("#we-do .skill-wedo-example");
   await skill.first().waitFor({state:"attached",timeout:30000});
   const original=await skill.evaluateAll(nodes=>nodes.map(n=>n.textContent));
   assert.ok(original.some(t=>t.includes(old)),id+" original stage absent");
   const protectedMarkup=()=>page.locator("#we-do .skill-wedo-code, #we-do .skill-wedo-trace, #we-do .skill-wedo-next-prediction, #we-do .skill-wedo-launch, #we-do .skill-wedo-original").evaluateAll(nodes=>nodes.map(n=>[n.tagName,n.textContent,n.getAttribute("href"),n.getAttribute("target")]));
   const protectedBefore=await protectedMarkup();
   await page.route("**/data/database/we_do.csv",async route=>{
    const response=await route.fetch(),body=await response.text(),start=body.indexOf('"J277","'+id+'",');
    assert.ok(start>=0);const nextId=String(Number(id)+1).padStart(3,"0"),end=body.indexOf('"J277","'+nextId+'",',start);
    const block=body.slice(start,end<0?undefined:end),needle=old;
    assert.ok(block.includes(needle),id+" missing captured source");
    await route.fulfill({response,body:body.slice(0,start)+block.replace(needle,"TEST ONLY: "+needle)+(end<0?"":body.slice(end))});
   });
   await page.goto(url+"?central-skill-runtime=1#we-do",{waitUntil:"domcontentloaded"});
   await page.locator('#we-do[data-central-skill-runtime="true"]').waitFor({state:"attached",timeout:30000});
   const changed=page.locator("#we-do "+selector).filter({hasText:"TEST ONLY: "+old});
   await changed.first().waitFor({state:"attached"});
   assert.equal(await changed.count(),1);
   assert.deepEqual(await protectedMarkup(),protectedBefore,id+" protected markup changed");
   const expected=original.map(t=>t.replace(old,"TEST ONLY: "+old));
   assert.deepEqual(await skill.evaluateAll(nodes=>nodes.map(n=>n.textContent)),expected,id+" unexpected skill text change");
   await page.unroute("**/data/database/we_do.csv");
   await page.goto(url+"#we-do",{waitUntil:"domcontentloaded"});
   await skill.first().waitFor({state:"attached"});
   assert.deepEqual(await skill.evaluateAll(nodes=>nodes.map(n=>n.textContent)),original,id+" default changed");
  }
  // The remaining four references collapse leading code indentation only.
  // Exercise the real installer and ensure the original indented code remains.
  for(const [id,old] of [["017","The program calls the validation function."],["061","The procedure is called with limit = 4."],["076","Start with the call to a clearly named function."],["077","Begin with the call. The same function can be called with other test data."]]){
   const url=origin+"/lessons/j277/lesson-"+id+"/index.html",skill=page.locator("#we-do .skill-wedo-example");
   await page.goto(url+"#we-do",{waitUntil:"domcontentloaded"});
   await skill.first().waitFor({state:"attached",timeout:30000});
   const baseline=await skill.allTextContents(),code=()=>page.locator("#we-do .skill-wedo-code code").allTextContents(),before=await code();
   assert.ok(before.some(s=>/^ {2,}/.test(s)),id+" original indentation absent");
   await page.route("**/data/database/we_do.csv",async route=>{
    const response=await route.fetch(),body=await response.text(),start=body.indexOf('"J277","'+id+'",'),end=body.indexOf('"J277","'+String(Number(id)+1).padStart(3,"0")+'",',start);
    assert.ok(start>=0&&end>start);const block=body.slice(start,end);assert.ok(block.includes(old));
    await route.fulfill({response,body:body.slice(0,start)+block.replace(old,"TEST ONLY: "+old)+body.slice(end)});
   });
   await page.goto(url+"?central-skill-runtime=1#we-do",{waitUntil:"domcontentloaded"});
   await page.locator('#we-do[data-central-skill-runtime="true"]').waitFor({state:"attached",timeout:30000});
   assert.deepEqual(await code(),before,id+" indentation changed");
   assert.deepEqual(await skill.allTextContents(),baseline.map(s=>s.replace(old,"TEST ONLY: "+old)),id+" unexpected runtime change");
   await page.unroute("**/data/database/we_do.csv");
  }
  console.log("PASS: 001/004/073 and 017/061/076/077 skill runtime mutations preserve existing indented code and other stage text.");
  // The early shared renderer has a different model and guided structure.
  const earlyUrl=origin+"/lessons/j277/lesson-004/index.html";
  await page.goto(earlyUrl+"#i-do",{waitUntil:"domcontentloaded"});
  const earlyModel=page.locator("#i-do .ido-method .ido-step h2");
  await earlyModel.first().waitFor({state:"attached",timeout:30000});
  const beforeEarly=await earlyModel.allTextContents(),oldEarly=beforeEarly[0];
  const earlyVisual=await page.locator("#i-do .ido-reference svg").evaluateAll(nodes=>nodes.map(n=>n.textContent));
  await page.route("**/data/database/i_do.csv",async route=>{
   const response=await route.fetch(),body=await response.text(),start=body.indexOf('"J277","004",'),end=body.indexOf('"J277","005",',start);
   assert.ok(start>=0&&end>start);const block=body.slice(start,end);assert.ok(block.includes(oldEarly));
   await route.fulfill({response,body:body.slice(0,start)+block.replace(oldEarly,"TEST ONLY: "+oldEarly)+body.slice(end)});
  });
  await page.goto(earlyUrl+"?central-early-examples=1#i-do",{waitUntil:"domcontentloaded"});
  await earlyModel.first().waitFor({state:"attached",timeout:30000});
  assert.deepEqual(await earlyModel.allTextContents(),beforeEarly.map((s,i)=>i?s:"TEST ONLY: "+s));
  assert.deepEqual(await page.locator("#i-do .ido-reference svg").evaluateAll(nodes=>nodes.map(n=>n.textContent)),earlyVisual);
  await page.unroute("**/data/database/i_do.csv");
  const guidedUrl=origin+"/lessons/j277/lesson-010/index.html";
  await page.goto(guidedUrl+"#we-do",{waitUntil:"domcontentloaded"});
  const earlyAnswers=page.locator("#we-do .wedo-example:not(.skill-wedo-example) .wedo-step:nth-child(2) h2");
  await earlyAnswers.first().waitFor({state:"attached",timeout:30000});
  const originalAnswers=await earlyAnswers.allTextContents(),firstAnswer=originalAnswers[0];
  await page.locator("#we-do .skill-wedo-launch").waitFor({state:"attached",timeout:30000});
  const originalLinks=await page.locator("#we-do .skill-wedo-launch").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href")));
  await page.route("**/data/database/we_do.csv",async route=>{
   const response=await route.fetch(),body=await response.text(),start=body.indexOf('"J277","010",'),end=body.indexOf('"J277","011",',start);
   assert.ok(start>=0&&end>start);const block=body.slice(start,end);
   const needle='"'+firstAnswer.replaceAll('"','""')+'"';assert.ok(block.includes(needle));
   await route.fulfill({response,body:body.slice(0,start)+block.replace(needle,'"TEST ONLY: '+needle.slice(1))+body.slice(end)});
  });
  await page.goto(guidedUrl+"?central-early-examples=1#we-do",{waitUntil:"domcontentloaded"});
  await earlyAnswers.first().waitFor({state:"attached",timeout:30000});
  assert.deepEqual(await earlyAnswers.allTextContents(),originalAnswers.map((s,i)=>i?s:"TEST ONLY: "+s));
  await page.locator("#we-do .skill-wedo-launch").waitFor({state:"attached",timeout:30000});
  assert.deepEqual(await page.locator("#we-do .skill-wedo-launch").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),originalLinks);
  await page.unroute("**/data/database/we_do.csv");
  await page.goto(guidedUrl+"#we-do",{waitUntil:"domcontentloaded"});
  await earlyAnswers.first().waitFor({state:"attached",timeout:30000});
  assert.deepEqual(await earlyAnswers.allTextContents(),originalAnswers);
  console.log("PASS: early shared model and guided answer mutation, visual and skill link retention, default isolation.");
  // Guided classroom stage is distinct from the independent answer.
  const separateUrl=origin+"/lessons/j277/lesson-048/index.html";
  await page.goto(separateUrl+"#we-do",{waitUntil:"load"});
  const separateStage=page.locator("#we-do .wedo-example:not(.skill-wedo-example) .j277-cpu-guided-step p");
  await separateStage.first().waitFor({state:"attached",timeout:30000});
  const separateBefore=await separateStage.allTextContents();
  const separateVisual=()=>page.locator("#we-do svg").evaluateAll(nodes=>nodes.map(n=>n.textContent));
  const separateVisualBefore=await separateVisual();
  // Build the same one-record mutation from the exact checked-out CSV
  // before navigation. Avoid an extra route.fetch() round-trip to the test
  // HTTP server inside the intercepted request; assert the route was used.
  const {readFileSync:readGuidedCsv}=require("node:fs");
  const guidedCsv=readGuidedCsv(require("node:path").resolve(__dirname,"../../data/database/we_do.csv"),"utf8");
  const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
  const guidedRows=parseCurriculumCsv(guidedCsv,["course","lesson_id","example_order","stage_order","stage_text"]);
  const guidedRow=guidedRows.find(r=>r.course==="J277"&&r.lesson_id==="048"&&r.example_order==="1"&&r.stage_order==="4");
  assert.ok(guidedRow&&guidedRow.stage_text.startsWith("Check the marks"));guidedRow.stage_text=guidedRow.stage_text.replace("Check the marks","Check the marksTEST ONLY: ");
  const guidedKeys=Object.keys(guidedRows[0]),guidedQuote=s=>'"'+String(s).replaceAll('"','""')+'"';
  const guidedBody=[guidedKeys.map(guidedQuote).join(","),...guidedRows.map(r=>guidedKeys.map(k=>guidedQuote(r[k])).join(","))].join("\n")+"\n";
  let guidedRequests=0;const guidedErrors=[];
  const guidedConsole=msg=>{if(msg.type()==="error")guidedErrors.push(msg.text());};
  const guidedFailure=req=>guidedErrors.push(req.url()+": "+req.failure()?.errorText);
  page.on("console",guidedConsole);page.on("requestfailed",guidedFailure);
  await page.route("**/data/database/we_do.csv",async route=>{
   guidedRequests++;
   await route.fulfill({status:200,contentType:"text/csv; charset=utf-8",body:guidedBody});
  });
  try{
   await page.goto(separateUrl+"?central-separate-guided=1#we-do",{waitUntil:"load"});
   await page.locator('html[data-central-separate-guided="true"]').waitFor({state:"attached",timeout:30000});
   await separateStage.first().waitFor({state:"attached",timeout:30000});
   assert.ok(guidedRequests>0,"Guided preview did not request database CSV");
  }catch(error){console.error("048 guided diagnostics",JSON.stringify({guidedRequests,guidedErrors}));throw error;}
  finally{page.off("console",guidedConsole);page.off("requestfailed",guidedFailure);}
  assert.deepEqual(await separateStage.allTextContents(),separateBefore.map((s,i)=>i===3?"TEST ONLY: "+s:s));
  assert.deepEqual(await separateVisual(),separateVisualBefore);
  await page.unroute("**/data/database/we_do.csv");
  await page.goto(separateUrl+"#we-do",{waitUntil:"load"});
  await separateStage.first().waitFor({state:"attached",timeout:30000});
  assert.deepEqual(await separateStage.allTextContents(),separateBefore);
  console.log("PASS: separate guided classroom check mutation, unchanged visuals and default route.");
  // Real combined flags on the same registered owner, preserving all
  // existing guided explanations, visuals, bank teaching additions and the original ordinary route.
  // The shared phase controller removes redundant .nl-stage-count nodes
  // asynchronously. Compare actual stage heading, full text and teaching
  // visuals, not the transient duplicate display counter.
  const combinedConcepts=()=>page.locator("#new-learning .nl-stage").evaluateAll(nodes=>nodes.map(node=>{
   const copy=node.cloneNode(true);
   copy.querySelectorAll(".nl-stage-count").forEach(counter=>counter.remove());
   return copy.textContent;
  }));
  const combinedConceptsBefore=await combinedConcepts();
  assert.equal(combinedConceptsBefore.length,5);
  assert.match(combinedConceptsBefore.at(-1),/Structure diagrams/);
  await page.goto(separateUrl+"?central-core=1&central-examples=1&central-specialist-examples=1&central-separate-guided=1&central-expanded-code=1&central-final-code=1#we-do",{waitUntil:"load"});
  try{await page.locator('html[data-central-core="true"][data-central-separate-guided="true"] #main').waitFor({state:"attached",timeout:30000});}
  catch(error){console.error("048 combined diagnostics",JSON.stringify(await page.locator("body").innerText()));throw error;}
  assert.deepEqual(await combinedConcepts(),combinedConceptsBefore);
  await separateStage.first().waitFor({state:"attached",timeout:30000});
  assert.deepEqual(await separateStage.allTextContents(),separateBefore);
  assert.deepEqual(await separateVisual(),separateVisualBefore);
  await page.goto(separateUrl+"#we-do",{waitUntil:"load"});
  await separateStage.first().waitFor({state:"attached",timeout:30000});
  assert.equal(await page.locator('html[data-central-core],html[data-central-separate-guided]').count(),0);
  assert.deepEqual(await separateStage.allTextContents(),separateBefore);
  assert.deepEqual(await combinedConcepts(),combinedConceptsBefore);
  console.log("PASS: combined central core, model, specialist, guided and code flags preserve existing lesson 048 including independently authored supplementary teaching.");
  // Remaining construction and trailing-code renderers preserve code.
  for(const [id,table,phase,old,selector] of [
   ["056","i_do","i-do","The first true condition assigns the free price.",".nl-exec-status"],
   ["074","we_do","we-do","The possible integers are 2, 3, 4 and 5.",".wedo-step p"]
  ]){
   const url=origin+"/lessons/j277/lesson-"+id+"/index.html";
   await page.goto(url+"#"+phase,{waitUntil:"load"});
   const stage=page.locator("#"+phase+" "+selector).filter({hasText:old}).first();
   await stage.waitFor({state:"attached",timeout:30000});
   const code=()=>page.locator("#"+phase+" pre code,#"+phase+" .nl-erl-code code").allTextContents();
   const before=await code();assert.ok(before.length);
   await page.route("**/data/database/"+table+".csv",async route=>{
    const response=await route.fetch(),body=await response.text(),start=body.indexOf('"J277","'+id+'",'),end=body.indexOf('"J277","'+String(Number(id)+1).padStart(3,"0")+'",',start);
    assert.ok(start>=0&&end>start);const block=body.slice(start,end);assert.ok(block.includes(old));
    await route.fulfill({response,body:body.slice(0,start)+block.replace(old,"TEST ONLY: "+old)+body.slice(end)});
   });
   await page.goto(url+"?central-final-code=1#"+phase,{waitUntil:"load"});
   await page.locator("#"+phase+" "+selector).filter({hasText:"TEST ONLY: "+old}).first().waitFor({state:"attached",timeout:30000});
   assert.deepEqual(await code(),before);
   await page.unroute("**/data/database/"+table+".csv");
   await page.goto(url+"#"+phase,{waitUntil:"load"});
   await stage.waitFor({state:"attached",timeout:30000});
   assert.equal(await page.locator("#"+phase+" "+selector).filter({hasText:"TEST ONLY: "+old}).count(),0);
  }
  console.log("PASS: final construction and trailing-code explanation browser changes preserve ERL and ordinary routes.");
  // Static binary lessons: validate every captured stage and all individual
  // mutations against their actual DOM, then intercept the two real CSVs.
  let staticMutations=0;
  for(const id of ["001","002"]){
   const url=origin+"/lessons/j277/lesson-"+id+"/index.html";
   await page.goto(url+"#i-do",{waitUntil:"load"});
   const original=await page.evaluate(async id=>{
    const {describeStaticStages,readStaticOwner}=await import("/data/database/central-j277-static-examples.mjs");
    const authored=await readStaticOwner(document,id,fetch);
    const {indexExampleTables}=await import("/data/database/central-j277-bulk-examples.mjs");
    const sources=Object.fromEntries(await Promise.all(["i_do","we_do"].map(async n=>[n,await (await fetch("/data/database/"+n+".csv")).text()])));
    const index=indexExampleTables(sources),plan=describeStaticStages(document,id,index,authored);
    for(const p of plan){
     if(p.next!==p.original)throw Error("Static baseline differs "+p.key);
     const changed={...index,[p.table]:new Map(index[p.table])};
     changed[p.table].set(id,index[p.table].get(id).map(r=>r===p.row?{...r,stage_text:p.before+"TEST ONLY: "+p.original+p.after}:r));
     const projected=describeStaticStages(document,id,changed,authored);
     if(projected.filter((q,i)=>q.next!==plan[i].next).length!==1||projected.find(q=>q.key===p.key).next!=="TEST ONLY: "+p.original)throw Error("Static isolated mutation "+p.key);
    }
    return plan.map(p=>({key:p.key,table:p.table,example:p.row.example_order,stage:p.row.stage_order,old:p.row.stage_text,changed:p.before+"TEST ONLY: "+p.original+p.after,original:p.original}));
   },id);
   assert.equal(original.length,id==="001"?16:11);staticMutations+=original.length;
   const snapshot=()=>page.locator("#i-do svg,#we-do svg,#i-do pre,#we-do pre,#i-do .key-result,#we-do .key-result,#we-do .skill-wedo-launch").evaluateAll(nodes=>nodes.map(n=>[n.tagName,n.textContent,n.getAttribute("aria-label"),n.getAttribute("href")]));
   const before=await snapshot();
   for(const name of ["i_do","we_do"])await page.route("**/data/database/"+name+".csv",async route=>{
    const response=await route.fetch(),body=await response.text();
    const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
    const rows=parseCurriculumCsv(body,["course","lesson_id","example_order","stage_order","stage_text"]);
    for(const p of original.filter(p=>p.table===name)){
     const matches=rows.filter(r=>r.course==="J277"&&r.lesson_id===id&&r.example_order===p.example&&r.stage_order===p.stage);
     assert.equal(matches.length,1);assert.equal(matches[0].stage_text,p.old);matches[0].stage_text=p.changed;
    }
    const keys=Object.keys(rows[0]),quote=s=>'"'+String(s).replaceAll('"','""')+'"';
    await route.fulfill({response,body:[keys.map(quote).join(","),...rows.map(r=>keys.map(k=>quote(r[k])).join(","))].join("\n")+"\n"});
   });
   await page.goto(url+"?central-static-examples=1#i-do",{waitUntil:"load"});
   await page.locator('html[data-central-static-examples="true"]').waitFor({state:"attached",timeout:30000});
   const updated=await page.evaluate(async id=>{
    const {describeStaticStages,readStaticOwner}=await import("/data/database/central-j277-static-examples.mjs");
    const authored=await readStaticOwner(document,id,fetch);
    const {indexExampleTables}=await import("/data/database/central-j277-bulk-examples.mjs");
    const sources=Object.fromEntries(await Promise.all(["i_do","we_do"].map(async n=>[n,await (await fetch("/data/database/"+n+".csv")).text()])));
    return describeStaticStages(document,id,indexExampleTables(sources),authored).map(p=>({key:p.key,text:p.target.textContent}));
   },id);
   assert.deepEqual(updated,original.map(p=>({key:p.key,text:"TEST ONLY: "+p.original})));
   assert.deepEqual(await snapshot(),before,id+" existing calculations, diagrams or launch link changed");
   for(const name of ["i_do","we_do"])await page.unroute("**/data/database/"+name+".csv");
   await page.goto(url+"#i-do",{waitUntil:"load"});
   assert.equal(await page.locator('html[data-central-static-examples]').count(),0);
   assert.deepEqual(await snapshot(),before);
  }
  assert.equal(staticMutations,27);
  console.log("PASS: 27 static binary prose-slot mutations, exact source parity, existing code/calculations/visuals and default isolation.");
  assert.deepEqual(errors,[]);
  console.log("PASS: one intercepted database record changes both real browser routes; source file untouched.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
