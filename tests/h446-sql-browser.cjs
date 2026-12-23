const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const bank=require("../data/database/coding_lab/sql/h446-sql-pilot.json");
const origin="http://127.0.0.1:8765",base=origin+"/exercise/h446/coding-lab/";
(async()=>{
 const browser=await chromium.launch({headless:true});
 const context=await browser.newContext({permissions:["clipboard-read","clipboard-write"]});
 try{
  // Serve the exact pinned sql.js package locally for repeatable CI, without external CDN access.
  const html=fs.readFileSync("exercise/h446/coding-lab/sql-pilot.html","utf8").replace("https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.13.0/",origin+"/node_modules/sql.js/dist/");
  await context.route(base+"sql-pilot.html?**",route=>route.fulfill({contentType:"text/html",body:html}));
  const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
  async function open(t){
   await page.goto(base+"sql-pilot.html?id="+t.id,{waitUntil:"domcontentloaded"});
   await page.locator("#run:enabled").waitFor({timeout:30000});
   assert.equal(await page.locator("#title").textContent(),t.title);
   assert.equal(await page.locator(".source-table").count(),bank.datasets[t.dataset].tables.length);
   assert.equal(await page.locator("#copy").isDisabled(),true);
   assert.equal(await page.locator("#printPortfolio").isDisabled(),true);
   assert.equal(await page.locator("#testPanel").count(),0);
   assert.equal(await page.locator("details[name=h446-sql-phase]").count(),3);
   assert.equal(await page.locator("details[name=h446-sql-phase][open]").count(),0);
  }
  async function run(query,pass){
   await page.locator("#query").fill(query);
   assert.equal(await page.locator("#copy").isDisabled(),true);
   await page.locator("#run").click();
   await page.waitForFunction(()=>/^[01]\/1/.test(document.querySelector("#status").textContent),null,{timeout:10000});
   assert.equal(await page.locator("#copy").isEnabled(),pass,await page.locator("#status").textContent());
   assert.equal(await page.locator("#printPortfolio").isEnabled(),pass);
  }
  const reviewQuestions=bank.tasks.flatMap(t=>t.portfolioReview||[]);
  assert.equal(reviewQuestions.length,80);
  assert.equal(new Set(reviewQuestions).size,80);
  for(const t of bank.tasks){
   assert.equal(t.portfolioReview.length,2);
   assert.ok(t.portfolioReview.every(q=>typeof q==="string"&&q.trim().length>15));
   await open(t);await run(t.answer+";",true);
   if(t.operation!=="SELECT")assert.match(await page.locator("#results").textContent(),/after SQL|table removed/);
   await page.locator("#query").fill(t.answer+" ");
   assert.equal(await page.locator("#copy").isDisabled(),true);
   console.log(t.id+" passed both datasets");
  }
  const find=id=>bank.tasks.find(t=>t.id==="h446-sql-"+id);
  // OCR's default JOIN and its explicit INNER JOIN equivalent must both score 1/1.
  for(const t of bank.tasks.filter(t=>/\bJOIN\b/i.test(t.answer))){
   assert.ok(!/\bINNER JOIN\b/i.test(JSON.stringify(t)));
   await open(t);await run(t.answer.replace(/\bJOIN\b/gi,"INNER JOIN"),true);
  }
  await open(find("003"));
  for(const id of ["plan","guided","independent"]){
   await page.locator("#"+id+" > summary").click();
   assert.equal(await page.locator("details[name=h446-sql-phase][open]").count(),1);
   assert.equal(await page.locator("#"+id).evaluate(e=>e.open),true);
  }
  assert.equal(await page.locator("#solution").evaluate(e=>getComputedStyle(e).userSelect),"none");
  for(const id of ["003","025","033","037","040"]){
   const t=find(id);await open(t);await run(t.answer,true);
   assert.equal(await page.locator("#copyAlternatives").evaluate(e=>e.open),false);
   await page.locator("#copy").click();
   await page.waitForFunction(()=>document.querySelector("#copyStatus").textContent.includes("Evidence image copied"));
   const png=await page.evaluate(async()=>{const items=await navigator.clipboard.read();const item=items.find(i=>i.types.includes("image/png"));const blob=await item.getType("image/png");const image=await createImageBitmap(blob);const size={width:image.width,height:image.height,bytes:blob.size};image.close();return size;});
   assert.equal(png.width,960); // 480 logical pixels at 2x rendering resolution.
   assert.ok(png.height>0&&png.bytes>0);
   await page.locator("#copyAlternatives > summary").click();
   await page.locator("#copyFormatted").click();
   await page.waitForFunction(()=>document.querySelector("#copyStatus").textContent.includes("copied"));
   const evidence=await page.evaluate(()=>navigator.clipboard.readText());
   assert.ok(evidence.includes(t.answer));assert.ok(evidence.includes("1/1"));
   for(const table of bank.datasets[t.dataset].tables)assert.ok(evidence.includes(table.table));
   await page.locator("#query").fill(t.answer+" ");
   assert.ok(await page.locator("#copy").isDisabled());assert.ok(await page.locator("#copyAlternatives").isHidden());
  }
  // Check the actual printable A4 evidence for a basic query, nested JOIN and DROP.
  for(const id of ["001","003","031","036","039","040"]){
   const task=find(id);await open(task);await run(task.answer,true);
   await page.evaluate(()=>{window.print=()=>{window.__printedTitle=document.title;};});
   await page.locator("#printPortfolio").click();
   assert.equal(await page.evaluate(()=>window.__printedTitle),"H446-SQL-L"+task.level+"-"+id);
   const portfolio=page.locator("#portfolioPrint");
   assert.match(await portfolio.textContent(),/Programming Portfolio/);
   assert.ok((await portfolio.textContent()).includes(task.answer));
   assert.match(await portfolio.textContent(),/1\/1/);
   assert.equal(await portfolio.locator(".portfolio-source table").count(),bank.datasets[task.dataset].tables.length);
   assert.equal(await portfolio.locator(".portfolio-review-item").count(),2);
   assert.equal(await portfolio.locator(".portfolio-answer span").count(),6);
    assert.equal(await portfolio.locator(".portfolio-verdict h2").textContent(),"Automatic verification — 1/1");
    assert.equal(await portfolio.locator(".portfolio-kicker").textContent(),"OCR H446 | Programming Portfolio");
   for(const question of task.portfolioReview)assert.ok((await portfolio.textContent()).includes(question));
   const pdf=await page.pdf({format:"A4",preferCSSPageSize:true,displayHeaderFooter:false});
   assert.equal(pdf.subarray(0,5).toString(),"%PDF-");
   assert.ok(pdf.length>1000);
   await page.locator("#query").fill(task.answer+" ");
   assert.ok(await page.locator("#printPortfolio").isDisabled());
  }
  await open(find("002"));await run("SELECT Students.Name, Enrolments.Grade FROM Students, Enrolments WHERE Students.StudentID = Enrolments.StudentID AND Enrolments.Grade = 'A'",true);
  await open(find("025"));await run("SELECT Title, Price FROM Products WHERE Price > 40",false);
  await run(find("025").answer,true);
  await open(find("033"));await run("INSERT INTO Products VALUES (9, 'Wrong', 'Tools', 45)",false);await run(find("033").answer,true);
  await open(find("037"));await run("DELETE FROM Flights",false);await run(find("037").answer,true);await run(find("037").answer,true);
  await open(find("040"));await run("DROP TABLE Products",false);await run(find("040").answer,true);
  await open(find("001"));await run("SELECT Name FROM Students WHERE Name = 'Alex'",false);await run("SELECT FROM",false);await run(find("001").answer,true);
  await page.locator("#copy").click();
  await page.waitForFunction(()=>/Evidence image copied|Image copy blocked/.test(document.querySelector("#copyStatus").textContent));
  assert.match(await page.locator("#copyStatus").textContent(),/Evidence image copied/);
  const types=await page.evaluate(async()=> (await navigator.clipboard.read()).flatMap(x=>x.types));
  assert.ok(types.includes("image/png"));
  for(const id of ["001","002","003","040"]){
   const t=find(id);await page.goto(base+"sql-select.html?level="+t.level+"&id="+t.id);
   await page.locator("#startChallenge[href]").waitFor();
   const d=bank.datasets[t.dataset];assert.equal(await page.locator(".database-card").count(),d.tables.length);
   assert.equal(await page.locator(".relationship-connector").count(),d.tables.reduce((n,t)=>n+t.fk.length,0));
  }
  await page.goto(base+"index.html",{waitUntil:"domcontentloaded"});
  await page.locator("#lab").waitFor();
  assert.equal(await page.locator("#language").inputValue(),"csharp");
  await page.locator("#language").selectOption("sql");
  await page.waitForURL("**/sql-select.html?**");
  await page.locator("#startChallenge[href]").waitFor();
  await page.locator("#language").selectOption("csharp");
  await page.waitForURL("**/index.html?**");
  await page.locator("#lab").waitFor();
  assert.equal(await page.locator("#language").inputValue(),"csharp");
  assert.deepEqual(errors,[]);
  console.log("40 model queries, negative tests, repeat attempts, PNG clipboard and selector checks passed.");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
