const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
(async()=>{const b=await chromium.launch({headless:true});const results=[];fs.mkdirSync("qa-output/annotation-layout",{recursive:true});try{
for(const [width,height] of [[1920,1080],[1300,750],[924,728],[390,844]]){
 const page=await b.newPage({viewport:{width,height}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:8765/qa/assessment-annotation-layout/index.html",{waitUntil:"networkidle"});await page.waitForFunction(()=>!!window.annotationPreview);await page.evaluate(()=>document.fonts.ready);
 for(const key of ["point","pee","ao"]){
 await page.locator('[data-example="'+key+'"]').click();await page.waitForFunction(k=>window.annotationPreview.key===k&&window.annotationPreview.stage===0,key);assert.equal(await page.locator("#model-screen").isVisible(),false);assert.equal(await page.locator("#scheme-screen").isVisible(),false);await page.keyboard.press("PageDown");await page.waitForFunction(()=>window.annotationPreview.stage===1);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(100);
 const check=await page.evaluate(()=>{
  const body=document.querySelector("#answer .rhs-feedback-answer,#answer .rhs-band-teaching-ink"),labels=[...body.querySelectorAll("button.assessment-annotation-label")],clone=body.cloneNode(true);clone.querySelectorAll("button").forEach(n=>n.remove());
  const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
  const wordGeometry=()=>{const w=document.createTreeWalker(body,NodeFilter.SHOW_TEXT),a=[];let n;while(n=w.nextNode()){if(n.parentElement.closest(".assessment-annotation-layer"))continue;const r=document.createRange();r.selectNodeContents(n);a.push(...[...r.getClientRects()].map(x=>[x.x,x.y,x.width,x.height]));}return JSON.stringify(a)};
  const before=wordGeometry(),layer=body.querySelector(".assessment-annotation-layer");layer.style.display="none";const after=wordGeometry();layer.style.display="";
  const rects=labels.map(n=>n.getBoundingClientRect()),collisions=rects.flatMap((a,i)=>rects.slice(i+1).filter(b=>overlap(a,b))).length;
  const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT),words=[];let n;while(n=walker.nextNode()){if(!n.parentElement.closest("button")&&n.textContent.trim()){const r=document.createRange();for(const m of n.textContent.matchAll(/\S+/g)){r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);words.push(...r.getClientRects());}}}
  const textCollisions=rects.reduce((sum,r)=>sum+words.filter(w=>overlap(r,w)).length,0);
  return {key:window.annotationPreview.key,count:labels.length,expected:window.annotationPreview.count,textGeometryUnchanged:before===after,answerPreserved:clone.textContent===window.annotationPreview.answer,unresolved:Number(body.dataset.annotationUnresolved),collisions,textCollisions,inside:rects.every(r=>r.left>=0&&r.right<=innerWidth+1),overflow:document.documentElement.scrollWidth>innerWidth+3};
 });
 assert.ok(check.count>0&&check.count===check.expected&&check.answerPreserved&&check.textGeometryUnchanged&&check.unresolved===0&&check.collisions===0&&check.textCollisions===0&&check.inside&&!check.overflow,JSON.stringify({width,check}));
 await page.locator("#answer .assessment-annotation-label").first().click();assert.notEqual(await page.locator("[data-evidence]").textContent(),"");const modelGeometry=()=>page.evaluate(()=>{const body=document.querySelector("#answer .rhs-feedback-answer,#answer .rhs-band-teaching-ink"),b=body.getBoundingClientRect();const layer=body.querySelector(".assessment-annotation-layer");return {width:b.width,height:b.height,text:body.textContent,labels:[...layer.children].map(x=>[x.style.left,x.style.top,x.style.fontSize])};});
 const modelBefore=await modelGeometry(),modelHandle=await page.locator("#answer .assessment-annotation-layer").elementHandle();
 await page.keyboard.press("ArrowRight");assert.equal(await page.locator("#scheme-screen").isVisible(),true);assert.equal(await page.locator("#model-screen").isVisible(),true);assert.ok((await page.locator("#schemeContent").textContent()).trim().length>0);assert.ok(await modelHandle.evaluate(n=>n.isConnected));await page.waitForTimeout(120);assert.deepEqual(await modelGeometry(),modelBefore);
 assert.ok(await page.locator("#schemeContent").evaluate(n=>parseFloat(getComputedStyle(n).fontSize)>=19));
 await page.screenshot({path:"qa-output/annotation-layout/"+key+"-"+width+"-expanded.png",fullPage:true});
 await page.keyboard.press("PageUp");assert.equal(await page.locator("#model-screen").isVisible(),true);assert.equal(await page.locator("#scheme-screen").isVisible(),false);assert.deepEqual(await modelGeometry(),modelBefore);await page.keyboard.press("p");assert.equal(await page.locator("#model-screen").isVisible(),false);await page.keyboard.press("n");assert.equal(await page.locator("#model-screen").isVisible(),true);
 await page.screenshot({path:"qa-output/annotation-layout/"+key+"-"+width+".png",fullPage:true});results.push({width,...check});
 }
 await page.locator('[data-example="point"]').click();await page.locator("#advance").click();await page.keyboard.press("n");await page.keyboard.press("PageDown");assert.equal(await page.evaluate(()=>window.annotationPreview.key),"pee");assert.equal(await page.evaluate(()=>window.annotationPreview.stage),0);await page.keyboard.press("ArrowLeft");assert.equal(await page.evaluate(()=>window.annotationPreview.key),"point");assert.equal(await page.evaluate(()=>window.annotationPreview.stage),2);assert.deepEqual(errors,[]);await page.close();
}
}finally{await b.close();fs.writeFileSync("qa-output/annotation-layout/report.json",JSON.stringify(results,null,2));}
console.log("ANNOTATION_LAYOUT_PILOT "+JSON.stringify(results));assert.equal(results.length,12);
})().catch(e=>{console.error(e);process.exitCode=1});