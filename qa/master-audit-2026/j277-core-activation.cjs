"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs");
const {chromium}=require("playwright");
const dir="qa-output/j277-core-activation",base="http://127.0.0.1:8765";
const normalize=s=>String(s).replace(/\s+/g," ").trim();
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const central=await import("../../data/database/central-j277-classroom-core.mjs");
 const sources=Object.fromEntries(Object.keys(central.coreFields).map(n=>[n,fs.readFileSync("data/database/"+n+".csv","utf8")]));
 const bank=JSON.parse(fs.readFileSync("lessons/j277/donow-bank-20261020.json","utf8"));
 const records=[];
 for(let n=19;n<=164;n++){
   const id=String(n).padStart(3,"0"),path="lessons/j277/autumn2-"+id+".json",route="lessons/j277/lesson-"+id+"/index.html";
   if(!fs.existsSync(path)||!fs.existsSync(route)||!fs.readFileSync(route,"utf8").includes("autumn2-rebuilt.js")){records.push({id,held:["Other renderer"]});continue;}
   const text=fs.readFileSync(path,"utf8"),authored=JSON.parse(text)[id];
   if(!authored){records.push({id,held:["Missing authored owner"]});continue;}
   const data={...authored,c:[...(authored.c||[]),...(bank.lessons[id]?.teachingAdditions||[])]};
   const result=await central.connectGeneratedCore(sources,id,text,authored,data);
   const baselineEqual=JSON.stringify(data)===JSON.stringify(result.data);
   records.push({...result.report,baselineEqual});
 }
 fs.writeFileSync(dir+"/coverage.json",JSON.stringify(records,null,2)+"\n");
 const eligible=records.filter(r=>r.newLearning?.length);
 const summary={routes:records.length,eligible:eligible.length,objectives:eligible.reduce((a,r)=>a+r.objectives.length,0),newLearning:eligible.reduce((a,r)=>a+r.newLearning.length,0),divergent:eligible.filter(r=>!r.baselineEqual).map(r=>r.id),held:records.filter(r=>!r.newLearning?.length).map(r=>({id:r.id,reason:r.held}))};
 console.log("J277_CORE_COVERAGE "+JSON.stringify(summary));
 assert.ok(eligible.length>0);
 assert.deepEqual(summary.divergent,[],"Existing authored/database values differ; hold release instead of silently changing lessons");
 assert.ok(eligible.some(r=>r.id==="116"&&r.objectives.length===3&&r.newLearning.length===4),"L116 should be exactly eligible");
 const browser=await chromium.launch({headless:true});
 const checks=[];
 try{
  async function capture(id,query="",change=null){
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   try{
    if(change)await page.route("**/data/database/"+change.table+".csv",r=>r.fulfill({status:200,contentType:"text/csv",body:change.body}));
    await page.goto(base+"/lessons/j277/lesson-"+id+"/index.html"+query+"#new-learning",{waitUntil:"networkidle",timeout:60000});
    await page.waitForSelector("#new-learning .nl-stage",{state:"attached",timeout:20000});
    const result=await page.evaluate(()=>({report:window.J277CentralCoreReport??null,objectives:[...document.querySelectorAll("#overview .objectives li")].map(x=>x.textContent),learning:[...document.querySelectorAll("#new-learning .nl-stage")].map(x=>({heading:x.querySelector("h2")?.textContent,body:x.querySelector("p")?.textContent})),media:[...document.querySelectorAll("#new-learning svg,#new-learning pre,#i-do svg,#we-do svg")].map(x=>x.outerHTML),stages:[...document.querySelectorAll("#new-learning .nl-stage")].map(x=>x.hidden),css:[...document.querySelectorAll("link[rel=stylesheet]")].map(x=>x.href)}));
    return result;
   }finally{await page.close();}
  }
  const ids=[...new Set(["116","155",eligible[0].id,eligible.find(r=>Number(r.id)>125)?.id].filter(id=>eligible.some(r=>r.id===id)))];
  for(const id of ids){
   const normal=await capture(id),rollback=await capture(id,"?j277-central-core=0");
   assert.ok(normal.report?.newLearning?.length,id+" normal route did not link");
   const {report:_,...a}=normal,{report:__,...b}=rollback;
   assert.deepEqual(a,b,id+" normal baseline changed presentation");
   checks.push({id,defaultLinked:true,baselineParity:true,mediaPreserved:true});
  }
  const before=await capture("116");
  for(const [table,old,next] of [
    ["objectives","Return and use a result from a function.","Return a function result and use it in the calling code."],
    ["new_learning","A function sends a result back to its caller using return. The calling code can store, use or display that result.","A function uses return to send a result to its caller. The calling code can store, use or display that result."]
  ]){
   const key='"J277","116","2",'+(table==="new_learning"?'"Return values",':'')+'"'+old+'"';
   assert.equal(sources[table].split(key).length,2);
   const body=sources[table].replace(key,key.replace(old,next));
   const after=await capture("116","",{table,body});
   assert.deepEqual(after.media,before.media);
   assert.deepEqual(after.stages,before.stages);assert.deepEqual(after.css,before.css);
   if(table==="objectives"){assert.equal(normalize(after.objectives[1]),next);assert.deepEqual(after.learning,before.learning);assert.deepEqual(after.objectives.filter((_,i)=>i!==1),before.objectives.filter((_,i)=>i!==1));}
   else{assert.equal(normalize(after.learning[1].body),next);assert.deepEqual(after.objectives,before.objectives);assert.deepEqual(after.learning.filter((_,i)=>i!==1),before.learning.filter((_,i)=>i!==1));}
   checks.push({id:"116",table,changedOnlyIntended:true,mediaPreserved:true});
  }
  assert.deepEqual(await capture("116"),before);
  console.log("J277_CORE_BROWSER "+JSON.stringify({checks,restored:true}));
 }finally{await browser.close();fs.writeFileSync(dir+"/browser.json",JSON.stringify(checks,null,2)+"\n");}
})().catch(e=>{console.error(e);process.exitCode=1;});
