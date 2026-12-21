"use strict";
const fs=require("node:fs"),crypto=require("node:crypto"),{chromium}=require("playwright"),{PNG}=require("pngjs");
const out="qa-output/classroom-safety-comparison",origins=["http://127.0.0.1:8765","http://127.0.0.1:8766"];
const lessons=["001","003","004","018","019","036","051","056","059","073","100","107","115","155","164"].map(id=>({course:"j277",id})).concat([{course:"h446",id:"215"}]);
const phases=["do-now","overview","new-learning","i-do","we-do","you-do","vocabulary","exit"];
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const results=[];fs.mkdirSync(out,{recursive:true});
function pixels(a,b){const x=PNG.sync.read(a),y=PNG.sync.read(b);if(x.width!==y.width||x.height!==y.height)return {dimensionMismatch:true};let different=0;for(let i=0;i<x.data.length;i+=4)if(x.data[i]!==y.data[i]||x.data[i+1]!==y.data[i+1]||x.data[i+2]!==y.data[i+2]||x.data[i+3]!==y.data[i+3])different++;return {different,total:x.width*x.height,percent:100*different/(x.width*x.height)};}
async function snapshot(page){
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(x=>x.decode().catch(()=>{})));});
 const state=await page.evaluate(()=>{
 const active=[...document.querySelectorAll("section.page.active")].map(x=>x.id);
 const visible=e=>{const s=getComputedStyle(e),b=e.getBoundingClientRect();return !e.closest("[hidden]")&&s.display!=="none"&&s.visibility!=="hidden"&&b.width>0&&b.height>0;};
 return {active,phaseText:active.map(id=>document.getElementById(id)?.innerText),visibleSteps:[...document.querySelectorAll(".ido-step,.wedo-step,.nl-stage,.model-stage")].filter(visible).map(e=>({className:e.className,text:e.innerText})),viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth-innerWidth,nav:[...document.querySelectorAll(".phase-nav button,#advance,#previous")].map(e=>({text:e.textContent,hidden:!visible(e),disabled:!!e.disabled})),svg:[...document.querySelectorAll("section.page.active svg")].filter(visible).map(e=>({viewBox:e.getAttribute("viewBox"),text:e.textContent})),code:[...document.querySelectorAll("section.page.active pre,section.page.active table")].filter(visible).map(e=>e.innerText)};
 });
 const image=await page.screenshot({animations:"disabled",caret:"hide",timeout:30000});return {state,image};
}
async function compare(a,b,label,meta){
 const [x,y]=await Promise.all([snapshot(a),snapshot(b)]),diff=pixels(x.image,y.image),sameState=JSON.stringify(x.state)===JSON.stringify(y.state),sameImage=diff.different===0;
 const record={...meta,label,sameState,sameImage,pixels:diff,baselineHash:sha(x.image),currentHash:sha(y.image)};
 if(!sameState||!sameImage){
 const name=[meta.course,meta.id,meta.viewport,label].join("-").replace(/[^a-z0-9-]/gi,"_");
 fs.writeFileSync(out+"/"+name+"-before.png",x.image);fs.writeFileSync(out+"/"+name+"-after.png",y.image);
 record.before=x.state;record.after=y.state;
 }
 results.push(record);
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});let cursor=0;
 const tasks=lessons.flatMap(l=>[{...l,viewport:"classroom",size:{width:1600,height:900}},{...l,viewport:"mobile",size:{width:390,height:844}}]);
 try{
 const worker=async()=>{while(cursor<tasks.length){
  const t=tasks[cursor++],meta={course:t.course,id:t.id,viewport:t.viewport},contexts=await Promise.all(origins.map(()=>browser.newContext({viewport:t.size,deviceScaleFactor:1,reducedMotion:"reduce",locale:"en-GB",timezoneId:"Europe/London",isMobile:t.viewport==="mobile",hasTouch:t.viewport==="mobile"}))),pages=await Promise.all(contexts.map(c=>c.newPage())),errors=[[],[]],failed=[[],[]];
  try{
   for(let i=0;i<2;i++){pages[i].on("pageerror",e=>errors[i].push(e.message));pages[i].on("requestfailed",r=>failed[i].push({path:new URL(r.url()).pathname,error:r.failure()?.errorText}));}
   await Promise.all(pages.map((p,i)=>p.goto(origins[i]+"/lessons/"+t.course+"/lesson-"+t.id+"/index.html",{waitUntil:"networkidle",timeout:90000})));
   await Promise.all(pages.map(p=>p.waitForFunction(()=>!!document.querySelector("#advance")&&!!document.querySelector("section.page.active"),null,{timeout:30000})));
   await Promise.all(pages.map(p=>p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(x=>x.decode().catch(()=>{})));})));
   await compare(...pages,"entry",meta);
   for(const phase of phases){
    const selectors='.phase-nav [data-page="'+phase+'"]';
    const counts=await Promise.all(pages.map(p=>p.locator(selectors).count()));
    if(counts.some(n=>n!==1)){results.push({...meta,label:phase,skipped:true,reason:"phase control unavailable",counts});continue;}
    await Promise.all(pages.map(p=>p.locator(selectors).evaluate(el=>el.click())));
    await Promise.all(pages.map(p=>p.waitForFunction(id=>document.getElementById(id)?.classList.contains("active"),phase,{timeout:10000})));
    await compare(...pages,phase,meta);
    if(["new-learning","i-do","we-do"].includes(phase)){
     for(let i=1;i<=2;i++){
      await Promise.all(pages.map(p=>p.locator("#advance").evaluate(el=>el.click())));
      await compare(...pages,phase+"-next-"+i,meta);
     }
     await Promise.all(pages.map(p=>p.locator("#previous").evaluate(el=>el.click())));
     await compare(...pages,phase+"-previous",meta);
    }
   }
   results.push({...meta,label:"runtime-errors",errors,failed,sameErrors:JSON.stringify(errors[0])===JSON.stringify(errors[1])});
   console.log("CLASSROOM_SAFETY_ROUTE "+JSON.stringify({...meta,compared:results.filter(x=>x.id===t.id&&x.course===t.course&&x.viewport===t.viewport&&"sameImage"in x).length,differences:results.filter(x=>x.id===t.id&&x.course===t.course&&x.viewport===t.viewport&&"sameImage"in x&&(!x.sameImage||!x.sameState)).map(x=>({label:x.label,sameState:x.sameState,pixels:x.pixels})),errors}));
  }catch(e){results.push({...meta,label:"test_error",error:String(e.message),errors,failed});console.log("CLASSROOM_SAFETY_ERROR "+JSON.stringify({...meta,error:e.message}));}
  finally{await Promise.all(contexts.map(c=>c.close()));}
 }};
 await Promise.all(Array.from({length:3},worker));
 }finally{await browser.close();}
 const compared=results.filter(x=>"sameImage"in x),summary={baseline:"ae932cd92dfc415f7130dbe2bd8d2a7593e521ac",current:"a464bd82e14dadf0314435a4b92f603b71a52f36",tasks:tasks.length,compared:compared.length,identicalScreens:compared.filter(x=>x.sameImage).length,identicalStates:compared.filter(x=>x.sameState).length,differences:compared.filter(x=>!x.sameImage||!x.sameState).length,errors:results.filter(x=>x.label==="test_error"),runtimeDifferences:results.filter(x=>x.label==="runtime-errors"&&!x.sameErrors).map(({course,id,viewport,errors})=>({course,id,viewport,errors})),skipped:results.filter(x=>x.skipped).length};
 fs.writeFileSync(out+"/report.json",JSON.stringify({summary,results},null,2)+"\n");console.log("CLASSROOM_SAFETY_COMPARISON "+JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1;});
