"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765";
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const {eligibleJ277DoNow}=await import("../../data/database/central-j277-donow-connection.mjs");
 const csv=fs.readFileSync("data/database/do_now.csv","utf8"),rows=parseCurriculumCsv(csv,[]),head=Object.keys(rows[0]);
 const fallbacks=rows.filter(r=>r.course==="J277"&&eligibleJ277DoNow(r.lesson_id)&&r.format==="authored_fallback");
 assert.equal(fallbacks.length,51);
 const ids=[...new Set(fallbacks.map(r=>r.lesson_id))],quote=v=>'"'+String(v??"").replaceAll('"','""')+'"',serialize=rs=>[head,...rs.map(r=>head.map(k=>r[k]))].map(row=>row.map(quote).join(",")).join("\n")+"\n";
 const browser=await chromium.launch({headless:true});
 const linked=[],held=[];let index=0,mutations=0;
 const open=async(page,id,flags)=>{await page.goto(origin+"/lessons/j277/lesson-"+id+"/index.html"+flags+"#do-now",{waitUntil:"networkidle",timeout:90000});await page.waitForFunction(()=>document.querySelector("#do-now")?.dataset.j277Q34Reviewed==="true"&&document.querySelector("#do-now")?.dataset.j277Q2Published==="true",{timeout:30000});};
 const snapshot=async page=>page.evaluate(()=>({cards:[...document.querySelectorAll("#do-now .donow-question")].map(e=>e.textContent.replace(/\s+/g," ").trim()),reviews:[...document.querySelectorAll("#do-now .donow-review-question")].map(e=>e.textContent.replace(/\s+/g," ").trim()),answers:[...document.querySelectorAll("#do-now .donow-review-answer")].map(e=>e.textContent.replace(/\s+/g," ").trim()),media:[...document.querySelectorAll("#do-now svg,#do-now pre,#new-learning svg,#i-do svg,#we-do svg")].map(e=>e.outerHTML),report:window.J277AuthoredDoNowReport||null}));
 try{
  const worker=async()=>{
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   try{
    while(index<ids.length){
     const id=ids[index++];
     await open(page,id,"?j277-authored-donow=0");
     const result=await page.evaluate(async({id,csv})=>{
      const m=await import("/data/database/central-j277-donow-authored.mjs"),{parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
      const rows=parseCurriculumCsv(csv,[]),head=Object.keys(rows[0]),quote=v=>'"'+String(v??"").replaceAll('"','""')+'"',serialize=rs=>[head,...rs.map(r=>head.map(k=>r[k]))].map(row=>row.map(quote).join(",")).join("\n")+"\n";
      const make=()=>{const d=document.implementation.createHTMLDocument("");d.body.append(document.getElementById("do-now").cloneNode(true));return d;};
      const baseline=make(),original=baseline.body.innerHTML,report=m.applyAuthoredDoNow(baseline,id,csv);
      if(baseline.body.innerHTML!==original)throw Error("Baseline markup changed "+id);
      let tested=0;
      for(const qid of report.connected){
       const r=rows.find(x=>x.question_id===qid),n=Number(r.question_number);
       for(const field of ["question","answer"]){
        const d=make(),expected=m.authoredSnapshot(d),replacement={...r,[field]:r[field]+" [TEST ONLY]"};
        if(field==="answer")replacement.explanation=replacement.answer;
        const shape=()=>[...d.querySelectorAll("*")].map(el=>[el.tagName,el.className?.baseVal??el.className,el.hidden]);
        const media=()=>[...d.querySelectorAll("svg,pre,img")].map(el=>el.outerHTML),before=JSON.stringify(shape()),art=JSON.stringify(media());
        const changed=m.applyAuthoredDoNow(d,id,serialize(rows.map(x=>x===r?replacement:x)));
        if(field==="question"){expected[n-3][0]+=" [TEST ONLY]";expected[n-3][1]+=" [TEST ONLY]";}else expected[n-3][2]+=" [TEST ONLY]";
        if(!changed.connected.includes(qid)||JSON.stringify(m.authoredSnapshot(d))!==JSON.stringify(expected)||JSON.stringify(shape())!==before||JSON.stringify(media())!==art)throw Error(qid+" "+field+" failed isolated change");
        tested++;
       }
      }
      return {...report,tested};
     },{id,csv});
     linked.push(...result.connected);held.push(...result.held);mutations+=result.tested;
     console.log("J277_AUTHORED_ROUTE "+id+" "+JSON.stringify(result));
    }
   }finally{await page.close();}
  };
  await Promise.all(Array.from({length:5},worker));
  assert.equal(linked.length,51);assert.equal(held.length,0);assert.equal(mutations,102);
  console.log("J277_AUTHORED_SOURCE "+JSON.stringify({routes:ids.length,linked:linked.length,held,mutations}));
  for(const id of ["001","012","019","036","155"]){
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   await open(page,id,"?j277-authored-donow=0");const a=await snapshot(page);
   await open(page,id,"");const b=await snapshot(page);
   for(const k of ["cards","reviews","answers","media"])assert.deepEqual(b[k],a[k],id+" parity "+k);
   assert.ok(b.report?.connected?.length,id+" normal route must be connected");
   for(const qid of b.report.connected){
    const n=Number(qid.slice(-1)),r=rows.find(x=>x.question_id===qid);
    for(const field of ["question","answer"]){
     const pattern="**/data/database/do_now.csv";
     await page.route(pattern,async route=>{const response=await route.fetch(),actual=parseCurriculumCsv(await response.text(),[]),old=actual.find(x=>x.question_id===qid),next={...old,[field]:old[field]+" [TEST ONLY]"};if(field==="answer")next.explanation=next.answer;await route.fulfill({response,body:serialize(actual.map(x=>x===old?next:x))});});
     await open(page,id,"?test="+field+n);const changed=await snapshot(page);
     assert.ok(changed.report.connected.includes(qid));
     for(const k of ["cards","reviews","answers"]){
      const expected=b[k].slice();if(field==="question"&&k!=="answers"||field==="answer"&&k==="answers")expected[n-1]+=" [TEST ONLY]";
      assert.deepEqual(changed[k],expected,qid+" "+field+" "+k);
     }
     assert.deepEqual(changed.media,b.media);
     await page.unroute(pattern);
    }
   }
   await open(page,id,"?restore=1");const restored=await snapshot(page);
   for(const k of ["cards","reviews","answers","media"])assert.deepEqual(restored[k],a[k]);
   await page.route("**/data/database/do_now.csv",route=>route.fulfill({status:503,body:"unavailable"}));
   await open(page,id,"?fallback=1");const fallback=await snapshot(page);
   for(const k of ["cards","reviews","answers","media"])assert.deepEqual(fallback[k],a[k]);
   assert.ok(fallback.report?.error);
   await page.unroute("**/data/database/do_now.csv");
   await page.close();
  }
  console.log("J277_AUTHORED_BROWSER "+JSON.stringify({samples:["001","012","019","036","155"],mediaPreserved:true,restored:true,fallback:true,linked:linked.length,held:held.length}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
