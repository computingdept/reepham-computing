"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/j277-vocabulary";
const excluded=new Set(["018","035","050","094","113","120","143","156","157"]);
const ids=Array.from({length:164},(_,i)=>String(i+1).padStart(3,"0")).filter(id=>!excluded.has(id));
const sources={vocabulary:fs.readFileSync("data/database/vocabulary.csv","utf8"),catchup:fs.readFileSync("data/database/catchup.csv","utf8")};
const url=(id,flags)=>origin+"/lessons/j277/lesson-"+id+"/index.html"+flags+"#overview";
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true}),lessons={},holds=[];
 let position=0;
 const open=async(page,id,flags)=>{await page.goto(url(id,flags),{waitUntil:"networkidle",timeout:90000});await page.locator("#overview").waitFor({state:"attached",timeout:30000});};
 try{
  const worker=async()=>{
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   try{
    while(position<ids.length){
     const id=ids[position++];
     await open(page,id,"?j277-central-vocabulary=0");
     const result=await page.evaluate(async({id,sources})=>{
      const m=await import("/data/database/central-j277-vocabulary.mjs"),{parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
      const capture=await m.captureVocabulary(document,id,sources);
      const csv=(rows,head)=>[head,...rows.map(r=>head.map(k=>r[k]))].map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
      const snapshot=m.vocabularySnapshot(document);
      const originalRows=parseCurriculumCsv(sources.vocabulary,[]),head=Object.keys(originalRows[0]);
      for(const p of capture.proof){
       for(const field of ["term","definition"]){
        const rows=originalRows.map(r=>({...r})),r=rows.find(r=>r.course==="J277"&&r.lesson_id===id&&r.term_order===String(p.order));
        r[field]+=" [TEST ONLY]";
        const d=document.implementation.createHTMLDocument("");
        for(const key of ["overview","vocabulary"])d.body.append(document.getElementById(key).cloneNode(true));
        const structure=()=>[...d.querySelectorAll("*")].map(el=>[el.tagName,el.className?.baseVal??el.className,el.hidden]);
        const media=()=>[...d.querySelectorAll("svg,pre,img")].map(el=>el.outerHTML);
        const before=JSON.stringify(structure()),art=JSON.stringify(media());
        const report=await m.applyVocabulary(d,id,{...sources,vocabulary:csv(rows,head)},capture.proof);
        const expected=structuredClone(snapshot);
        for(const k of Object.keys(expected))expected[k][p.positions[k]][field==="term"?0:1]=r[field].replace(/\s+/g," ").trim();
        if(!report.connected.includes(p.order)||JSON.stringify(m.vocabularySnapshot(d))!==JSON.stringify(expected)||JSON.stringify(structure())!==before||JSON.stringify(media())!==art)throw Error(id+" "+p.order+" "+field+" not isolated");
       }
      }
      return capture;
     },{id,sources});
     lessons[id]=result.proof;holds.push(...result.held.map(r=>({id,...r})));
     console.log("J277_VOCAB_ROUTE "+id+" "+result.proof.length+" linked / "+result.held.length+" held");
    }
   }finally{await page.close();}
  };
  await Promise.all(Array.from({length:5},worker));
  const sorted=Object.fromEntries(ids.map(id=>[id,lessons[id]]));
  const register={course:"J277",baseline:"bbfde58a86d2b7d9367ba6d0e9a54cc63f8ea382",lessons:sorted};
  assert.deepEqual(JSON.parse(fs.readFileSync("data/database/j277-vocabulary-placement-register.json","utf8")),register,"Frozen placement register differs");
  fs.writeFileSync(out+"/placement-register.json",JSON.stringify(register,null,2)+"\n");
  fs.writeFileSync(out+"/held.json",JSON.stringify(holds,null,2)+"\n");
  console.log("J277_VOCAB_CANDIDATE "+JSON.stringify({routes:ids.length,linked:Object.values(lessons).reduce((s,x)=>s+x.length,0),held:holds.length,holds}));
  const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
  for(const id of ["001","004","019","116","155"]){
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   const capture=async(flags)=>{
    await open(page,id,flags);
    if(!flags.includes("vocabulary=0"))await page.waitForFunction(()=>window.J277CentralVocabularyReport!==undefined,{timeout:30000});
    return page.evaluate(async()=>{
     const m=await import("/data/database/central-j277-vocabulary.mjs");
     return {v:m.vocabularySnapshot(document),media:[...document.querySelectorAll("#new-learning svg,#i-do svg,#we-do svg,#i-do pre,#we-do pre")].map(el=>el.outerHTML),report:window.J277CentralVocabularyReport||null};
    });
   };
   const a=await capture("?j277-central-vocabulary=0"),b=await capture("");
   assert.deepEqual(a.v,b.v);assert.deepEqual(a.media,b.media);assert.ok(!b.report.error);
   const p=lessons[id][0];assert.ok(p,id+" sample not linked");
   const pattern="**/data/database/vocabulary.csv";
   await page.route(pattern,async route=>{
    const response=await route.fetch(),rows=parseCurriculumCsv(await response.text(),[]),head=Object.keys(rows[0]),r=rows.find(r=>r.course==="J277"&&r.lesson_id===id&&r.term_order===String(p.order));
    r.definition+=" [TEST ONLY]";
    await route.fulfill({response,body:[head,...rows.map(r=>head.map(k=>r[k]))].map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n")+"\n"});
   });
   const changed=await capture("?test=1"),expected=structuredClone(b.v);
   for(const k of Object.keys(expected))expected[k][p.positions[k]][1]+=" [TEST ONLY]";
   assert.deepEqual(changed.v,expected);assert.deepEqual(changed.media,b.media);
   await page.screenshot({path:out+"/"+id+"-overview.png"});
   await page.goto(url(id,"?test=1").replace("#overview","#vocabulary"));
   await page.screenshot({path:out+"/"+id+"-vocabulary.png"});
   await page.unroute(pattern);
   const restored=await capture("?restore=1");assert.deepEqual(restored.v,a.v);
   await page.route("**/data/database/vocabulary.csv",route=>route.fulfill({status:503,body:"unavailable"}));
   const fallback=await capture("?fallback=1");
   assert.deepEqual(fallback.v,a.v);assert.deepEqual(fallback.media,a.media);assert.ok(fallback.report.error);
   await page.unroute("**/data/database/vocabulary.csv");
   await page.close();
  }
  console.log("J277_VOCAB_BROWSER "+JSON.stringify({samples:["001","004","019","116","155"],threeSurfaces:true,mediaPreserved:true,restored:true,fallback:true}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
