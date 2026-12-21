"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",register=JSON.parse(fs.readFileSync("data/database/j277-worked-text-wide-placement-register.json","utf8"));
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const browser=await chromium.launch({headless:true});let tests=0;const ids=Object.keys(register.proof);assert.equal(ids.length,97);assert.equal(Object.values(register.proof).flat().length,953);let cursor=0;
 // Compare DOM semantics exactly; attribute insertion order is not a DOM/style change.
 const quote=v=>'"'+String(v??"").replaceAll('"','""')+'"';
 try{
  const worker=async()=>{while(cursor<ids.length){const id=ids[cursor++];
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   const open=async(flags)=>{await page.goto(origin+"/lessons/j277/lesson-"+id+"/index.html"+flags+"#i-do",{waitUntil:"networkidle",timeout:90000});if(!flags.includes("j277-central-worked-text=0"))await page.waitForFunction(()=>!!window.J277WorkedTextReport,{timeout:30000});};
   const snapshot=async()=>page.evaluate(()=>{
    const canonical=root=>{const clone=root.cloneNode(true);for(const el of clone.querySelectorAll("*")){const attrs=[...el.attributes].map(a=>({name:a.name,value:a.value,ns:a.namespaceURI,local:a.localName})).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);for(const a of attrs)el.removeAttributeNS(a.ns,a.local);for(const a of attrs)el.setAttributeNS(a.ns,a.name,a.value);}return clone.innerHTML;};
    return {phases:["i-do","we-do"].map(k=>canonical(document.getElementById(k))),report:window.J277WorkedTextReport||null};
   });
   await open("?j277-central-worked-text=0");const a=await snapshot();
   await open("");const b=await snapshot();
   assert.deepEqual(b.phases,a.phases,id+" baseline parity");assert.equal(b.report.connected.length,register.proof[id].length);assert.deepEqual(b.report.held,[]);
   for(const phase of (["021","036","048","073","101","140","155","164"].includes(id)?["i_do","we_do"]:[])){
    const p=register.proof[id].find(x=>x.phase===phase);if(!p)continue;
    const pattern="**/data/database/"+phase+".csv";
    const expected=await page.evaluate(p=>{
     const d=document.implementation.createHTMLDocument("");for(const k of ["i-do","we-do"])d.body.append(document.getElementById(k).cloneNode(true));
     const prefix=p.phase==="i_do"?"ido":"wedo",root=d.getElementById(p.phase==="i_do"?"i-do":"we-do"),ex=root.querySelectorAll("."+prefix+"-example")[Number(p.example_order)-1],stage=[...ex.querySelectorAll("."+prefix+"-step,.model-stage")].filter(el=>!el.parentElement.closest("."+prefix+"-step,.model-stage"))[Number(p.stage_order)-1],node=[...stage.querySelectorAll("h1,h2,h3,h4,p,li,td,th,pre")].filter(n=>!n.closest("svg,button")&&!n.querySelector("h1,h2,h3,h4,p,li,td,th,pre")&&n.textContent.trim())[p.nodeIndex],w=d.createTreeWalker(node,4);let last=null;for(let t=w.nextNode();t;t=w.nextNode())last=t;last.data+=" [TEST ONLY]";const canonical=root=>{const clone=root.cloneNode(true);for(const el of clone.querySelectorAll("*")){const attrs=[...el.attributes].map(a=>({name:a.name,value:a.value,ns:a.namespaceURI,local:a.localName})).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);for(const a of attrs)el.removeAttributeNS(a.ns,a.local);for(const a of attrs)el.setAttributeNS(a.ns,a.name,a.value);}return clone.innerHTML;};return ["i-do","we-do"].map(k=>canonical(d.getElementById(k)));
    },p);
    await page.route(pattern,async route=>{const response=await route.fetch(),rows=parseCurriculumCsv(await response.text(),[]),head=Object.keys(rows[0]),r=rows.find(r=>r.course==="J277"&&r.lesson_id===id&&r.example_order===p.example_order&&r.stage_order===p.stage_order);r.stage_text=r.stage_text.slice(0,r.stage_text.length-p.suffix.length)+" [TEST ONLY]"+p.suffix;await route.fulfill({response,body:[head,...rows.map(r=>head.map(k=>r[k]))].map(row=>row.map(quote).join(",")).join("\n")+"\n"});});
    await open("?test="+phase);const c=await snapshot();assert.deepEqual(c.report.held,[],id+" held records after mutation");assert.deepEqual(c.phases,expected,id+" exact DOM mutation "+phase);assert.deepEqual(c.report.held,[]);tests++;
    await page.unroute(pattern);
    await open("?restore="+phase);assert.deepEqual((await snapshot()).phases,a.phases);
   }
   if(id==="021"){
    const pattern="**/data/database/i_do.csv";await page.route(pattern,route=>route.abort());
    await open("?sourceFailure=1");const failed=await snapshot();assert.deepEqual(failed.phases,a.phases,"source failure retains original");assert.ok(failed.report.error,"source failure reported");await page.unroute(pattern);
    await open("?j277-central-worked-text=0&rollback=1");const rollback=await snapshot();assert.deepEqual(rollback.phases,a.phases,"rollback retains original");assert.equal(rollback.report,null);
   }
   await page.close();
  }};await Promise.all(Array.from({length:4},worker));
  assert.ok(tests>=8);console.log("J277_WORKED_TEXT_WIDE_NORMAL "+JSON.stringify({routes:Object.keys(register.proof),mutationSamples:["021","036","048","073","101","140","155","164"],mutations:tests,baselineParity:true,unchangedMarkup:true,restored:true,sourceFailure:true,rollback:true}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
