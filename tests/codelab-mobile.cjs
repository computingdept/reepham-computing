const {chromium}=require("playwright"),assert=require("node:assert/strict");
const base="http://127.0.0.1:8765";
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const width of [360,390,1280]){
   const page=await browser.newPage({viewport:{width,height:820},isMobile:width<760,hasTouch:width<760});
   await page.route("**/*",r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
   for(const path of ["/exercise/coding-lab/?workspace=1&id=30","/exercise/coding-lab/sql-pilot.html","/exercise/h446/coding-lab/sql-pilot.html","/exercise/h446/coding-lab/web-pilot.html","/exercise/h446/coding-lab/lmc-pilot.html"]){
    await page.goto(base+path,{waitUntil:"domcontentloaded"});
    await page.locator("#mobileLabTabs").waitFor({state:"attached",timeout:45000});
    const tabs=page.locator("#mobileLabTabs");
    if(width>760){assert.equal(await tabs.isVisible(),false);continue;}
    const task=page.locator('[data-mobile-lab-pane="task"]'),right=page.locator('[data-mobile-lab-pane="right"]');
    assert.equal(await task.isVisible(),true);assert.equal(await right.isVisible(),false);
    if(path.includes("web-pilot")){
     await page.waitForFunction(()=>document.querySelector("#title").textContent.trim()!==""&&!document.querySelector("#phase1").disabled);
     await page.locator("#phase1").click();
     assert.equal(await page.locator("#phase1").getAttribute("aria-expanded"),"true");
    }
    await tabs.locator('[data-view="code"]').click();assert.equal(await task.isVisible(),false);assert.equal(await right.isVisible(),true);
    const input=page.locator("#query,#editor");
    if(await input.count()){
     await input.fill("SELECT test");
     await tabs.locator('[data-view="output"]').click();assert.equal(await input.isVisible(),false);
     await tabs.locator('[data-view="code"]').click();assert.equal(await input.inputValue(),"SELECT test");
    }
    await tabs.locator('[data-view="task"]').click();
    assert.equal(await task.isVisible(),true);assert.equal(await right.isVisible(),false);
    console.log("PASS "+path+" "+width);
   }
   // Representative Maze Racer lessons exercise the shared mobile renderer.
   for(const id of ["071","072","087"]){
    await page.goto(base+"/exercise/h446/coding-lab/maze-racer.html?lesson="+id,{waitUntil:"domcontentloaded"});
    await page.waitForFunction(id=>document.documentElement.dataset.mazeSource==="registry"&&document.querySelector("#status").textContent.includes(id),id);
    const maze=page.frameLocator("#game");
    const tabs=maze.locator("#mazeMobileTabs");await tabs.waitFor({state:"attached"});
    if(width>760){assert.equal(await tabs.isVisible(),false);continue;}
    if(id==="071")await maze.locator("#startIDo").click();
    const task=maze.locator(".layout>aside.panel"),right=maze.locator(".layout>section.panel");
    assert.equal(await task.isVisible(),true);assert.equal(await right.isVisible(),false);
    await tabs.locator('[data-view="code"]').click();
    assert.equal(await right.isVisible(),true);assert.equal(await task.isVisible(),false);
    const code=maze.locator("#code");const original=await code.inputValue();
    await tabs.locator('[data-view="task"]').click();await tabs.locator('[data-view="code"]').click();
    assert.equal(await code.inputValue(),original);
    assert.equal(await maze.locator("#run").isVisible(),true);
    await tabs.locator('[data-view="task"]').click();
    console.log("PASS Maze Racer "+id+" "+width);
   }
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
