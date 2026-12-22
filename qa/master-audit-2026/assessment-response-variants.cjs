const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
(async()=>{const browser=await chromium.launch({headless:true});let count=0;fs.mkdirSync("qa-output/response-variants",{recursive:true});try{
for(const [width,height] of [[1920,1080],[1300,750],[924,728],[390,844]]){
 const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:8765/qa/assessment-response-variants/index.html",{waitUntil:"networkidle"});await page.waitForFunction(()=>!!window.annotationPreview);
 for(const key of ["point","pee","ao"]){
  await page.locator('[data-example="'+key+'"]').click();const question=await page.locator("#question").textContent(),geometry=await page.locator("#question").boundingBox();assert.equal(await page.locator("#model-screen").isVisible(),false);
  for(const stage of [1,2,3,4,5]){
   await page.keyboard.press("PageDown");await page.waitForFunction(s=>window.annotationPreview.stage===s,stage);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(120);
   assert.equal(await page.locator("#question").textContent(),question);assert.deepEqual(await page.locator("#question").boundingBox(),geometry);
   assert.equal(await page.locator("#scheme-screen").isVisible(),stage===5);
   const check=await page.evaluate(()=>{
    const body=document.querySelector("#answer .rhs-feedback-answer,#answer .rhs-band-teaching-ink"),clone=body.cloneNode(true);clone.querySelectorAll("button").forEach(n=>n.remove());const labels=[...body.querySelectorAll(".assessment-annotation-label")],rects=labels.map(n=>n.getBoundingClientRect()),intersects=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1,words=[];const w=document.createTreeWalker(body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentElement.closest(".assessment-annotation-layer"))continue;for(const m of n.textContent.matchAll(/\S+/g)){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);words.push(...r.getClientRects());}}
    return {preserved:clone.textContent===window.annotationPreview.answer,labels:labels.length,expected:window.annotationPreview.count,unresolved:Number(body.dataset.annotationUnresolved),collisions:rects.some((r,i)=>rects.slice(i+1).some(s=>intersects(r,s))||words.some(s=>intersects(r,s))),overflow:document.documentElement.scrollWidth>innerWidth+3,misconceptions:labels.filter(n=>n.textContent==="×").length};
   });
   assert.ok(check.preserved&&check.labels>0&&check.labels===check.expected&&check.unresolved===0&&!check.collisions&&!check.overflow,JSON.stringify({width,key,stage,check}));assert.equal(check.misconceptions>0,stage===3);
   if(stage===5)assert.equal(await page.locator("#schemeContent").textContent(),await page.evaluate(()=>window.annotationPreview.scheme));
   if(stage>=2&&stage<=4)await page.screenshot({path:"qa-output/response-variants/"+key+"-"+width+"-"+stage+".png",fullPage:true});count++;
  }
  await page.keyboard.press("PageUp");assert.equal(await page.evaluate(()=>window.annotationPreview.stage),4);assert.equal(await page.locator("#scheme-screen").isVisible(),false);
 }
 assert.deepEqual(errors,[]);await page.close();
}
}finally{await browser.close();}assert.equal(count,60);console.log("Validated "+count+" reveal stages");
})().catch(e=>{console.error(e);process.exitCode=1});
