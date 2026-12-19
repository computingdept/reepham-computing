"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),zlib=require("node:zlib");
const {chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-additional-vocabulary";
fs.mkdirSync(out,{recursive:true});
const coreRegister=JSON.parse(zlib.inflateSync(fs.readFileSync("data/database/h446-exact-placement-register.deflate")));
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage();
  await page.goto(origin+"/lessons/h446/lesson-001/index.html",{waitUntil:"domcontentloaded"});
  const report=await page.evaluate(async coreRegister=>{
   const {indexH446Core,fields}=await import("/data/database/central-h446-core.mjs");
   const {planAdditionalVocabulary,applyAdditionalVocabulary}=await import("/data/database/central-h446-additional-vocabulary.mjs");
   const get=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.text()};
   const reg=JSON.parse(await get("/data/database/h446-vocabulary-consumer-register.json")).records;
   const sources=Object.fromEntries(await Promise.all(Object.keys(fields).map(async t=>[t,await get("/data/database/"+t+".csv")])));
   const index=indexH446Core(sources),records=[];
   const ids=Object.keys(coreRegister).sort();
   for(let i=0;i<ids.length;i+=16){
    records.push(...await Promise.all(ids.slice(i,i+16).map(async id=>{
     const source=await get("/lessons/h446/lesson-"+id+"/index.html");
     const doc=new DOMParser().parseFromString(source,"text/html"),before=doc.documentElement.outerHTML;
     const plan=planAdditionalVocabulary(doc,index,id,reg[id],coreRegister[id][1]),base=applyAdditionalVocabulary(doc,plan);
     if(doc.documentElement.outerHTML!==before)throw Error("Baseline vocabulary markup changed "+id);
     const changed={...index,vocabulary:new Map(index.vocabulary)};
     const orders=new Set(plan.plan.map(p=>p.order));
     changed.vocabulary.set(id,(index.vocabulary.get(id)||[]).map(r=>orders.has(r.term_order)?{...r,definition:"TEST ONLY: "+r.definition,retrieval_prompt:r.retrieval_prompt?"TEST ONLY: "+r.retrieval_prompt:""}:r));
     const mutation=applyAdditionalVocabulary(doc,planAdditionalVocabulary(doc,changed,id,reg[id],coreRegister[id][1]));
     if(mutation.connected.length!==base.connected.length)throw Error("Vocabulary mutation selection changed "+id);
     for(const e of mutation.edits){
      const current=e.attribute?e.node.getAttribute(e.attribute):e.node.textContent;
      if(!current.includes("TEST ONLY: "))throw Error("Vocabulary mutation missing "+id);
      if(e.attribute)e.node.setAttribute(e.attribute,e.before);else e.node.textContent=e.before;
     }
     if(doc.documentElement.outerHTML!==before)throw Error("Unrelated vocabulary markup changed "+id);
     return {id,connected:base.connected,retained:base.retained,candidateRows:(reg[id]||[]).filter(r=>!coreRegister[id][1].map(String).includes(r.order)).length};
    })));
   }
   const summary={candidateRows:records.reduce((n,r)=>n+r.candidateRows,0),connectedConsumers:records.reduce((n,r)=>n+r.connected.length,0),distinctRows:records.reduce((n,r)=>n+new Set(r.connected.map(c=>c.order)).size,0),fullRows:records.reduce((n,r)=>n+new Set(r.connected.map(c=>c.order).filter(o=>r.connected.filter(c=>c.order===o).length===3)).size,0),retainedConsumers:records.reduce((n,r)=>n+r.retained.length,0)};
   return {summary,records};
  },coreRegister);
  assert.equal(report.summary.candidateRows,298);
  assert.ok(report.summary.connectedConsumers>0);
  fs.writeFileSync(out+"/report.json",JSON.stringify(report,null,2)+"\n");
  const pilot=report.records.find(r=>r.id==="125"&&r.connected.some(p=>p.kind==="recall"))||report.records.find(r=>r.connected.some(p=>p.kind==="recall"));
  const p=pilot.connected.find(p=>p.kind==="recall"),id=pilot.id;
  const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
  const rows=parseCurriculumCsv(fs.readFileSync("data/database/vocabulary.csv","utf8"),["course","lesson_id","term_order","term","definition","retrieval_prompt"]);
  const row=rows.find(r=>r.course==="H446"&&r.lesson_id===id&&r.term_order===p.order),old=row.retrieval_prompt;
  const url=origin+"/lessons/h446/lesson-"+id+"/index.html";
  const read=()=>page.evaluate(term=>[...document.querySelectorAll("#vocabulary .vocab-stage")].find(s=>s.querySelector(".vocab-answer-value")?.textContent.trim()===term)?.querySelector(".vocab-question")?.textContent.trim(),row.term);
  await page.goto(url+"?h446-central-delivery=1#overview",{waitUntil:"networkidle"});
  await page.locator("html[data-h446-central-delivery]").waitFor({state:"attached"});
  assert.equal(await read(),old.trim());
  row.retrieval_prompt="TEST ONLY: "+old;
  const keys=Object.keys(rows[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
  const body=[keys.map(q).join(","),...rows.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
  await page.route("**/data/database/vocabulary.csv",r=>r.fulfill({status:200,contentType:"text/csv",body}));
  await page.goto(url+"?h446-central-delivery=1&mutation=recall#overview",{waitUntil:"networkidle"});
  await page.locator("html[data-h446-central-delivery]").waitFor({state:"attached"});
  assert.equal(await read(),"TEST ONLY: "+old.trim());
  await page.goto(url+"#overview",{waitUntil:"networkidle"});
  assert.equal(await read(),old.trim());
  console.log("H446_ADDITIONAL_VOCABULARY "+JSON.stringify(report.summary));
  console.log("PASS: independent exact vocabulary consumers classified and one real recall mutation verified; no term reorder or wording replacement on baseline.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
