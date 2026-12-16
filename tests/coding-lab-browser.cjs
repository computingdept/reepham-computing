const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const base="http://127.0.0.1:8765/exercise/coding-lab/";
(async()=>{
 const browser=await chromium.launch({headless:true});
 const context=await browser.newContext();
 try{
  await context.route("**/*",route=>new URL(route.request().url()).origin==="http://127.0.0.1:8765"?route.continue():route.abort());
  const page=await context.newPage();
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  async function open(query,source){
   await page.goto(base+query,{waitUntil:"domcontentloaded"});
   await page.waitForFunction(s=>document.documentElement.dataset.codingLabSource===s&&!document.body.inert&&!!document.querySelector("#title").textContent,source);
  }
  async function snapshot(){
   return page.evaluate(()=>{const ids=["number","title","story","solution","workspaceTestList","flowchartPreview"];const snapshot=Object.fromEntries(ids.map(id=>[id,document.getElementById(id).textContent]));const scaffold=document.querySelector(".journey-scaffold");if(!scaffold)throw Error("Missing reviewed scaffold");snapshot.requirements=scaffold.textContent;return snapshot;});
  }
  for(const id of ["01","30","32","34","515"]){
   await open("?workspace=1&id="+id,"database");
   assert.match(await page.locator("#number").textContent(),new RegExp("Challenge "+id+" ·"));
   assert.equal(await page.locator("#journeyYouDo").count(),1);
   assert.equal(await page.evaluate(()=>!!journeyAnswer),true);
   const db=await snapshot();
   assert.ok(db.solution.length>0&&db.workspaceTestList.length>0&&db.requirements.length>0);
   assert.equal(await page.locator(".journey-scaffold-step").count(),await page.evaluate(()=>current.req.length));
   if(["30","32","34"].includes(id))assert.ok(await page.locator("#flowchartPreview svg").count());
   await open("?workspace=1&id="+id+"&bank=embedded","embedded");
   assert.deepEqual(await snapshot(),db);
   assert.equal(await page.evaluate(()=>!!journeyAnswer),true);
  }
  await open("","database");
  await page.locator("#level").selectOption("4");
  await page.locator("#generate").click();
  assert.match(await page.locator("#number").textContent(),/Level 4/);
  assert.match(await page.locator("#startChallenge").getAttribute("href"),/workspace=1/);
  await page.route("**/data/database/coding_lab/manifest.json",route=>route.abort());
  await open("?workspace=1&id=30","fallback");
  assert.match(await page.locator("#number").textContent(),/Challenge 30/);
  assert.deepEqual(errors,[]);
  console.log("Database, embedded parity, selectors and network-failure fallback passed.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
