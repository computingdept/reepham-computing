"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs");
const {chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-core";
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:900}});
  await page.goto(origin+"/lessons/h446/lesson-001/index.html#overview",{waitUntil:"load"});
  const report=await page.evaluate(async()=>{
   const {indexH446Core,inspectH446Core,isProtectedH446,planH446Core,applyH446CorePlan,fields}=await import("/data/database/central-h446-core.mjs");
   const sources=Object.fromEntries(await Promise.all(Object.keys(fields).map(async n=>[n,await(await fetch("/data/database/"+n+".csv")).text()])));
   const index=indexH446Core(sources),records=[],plans=[],mutationCounts={objectives:0,vocabulary:0,new_learning:0};
   // Batch read all original HTML, not generated/flattened lesson text.
   for(let start=1;start<=320;start+=16){
    const batch=Array.from({length:Math.min(16,321-start)},(_,i)=>String(start+i).padStart(3,"0"));
    const batchResults=await Promise.all(batch.map(async id=>{
     if(isProtectedH446(index,id))return {record:inspectH446Core(null,index,id),plan:null};
     const r=await fetch("/lessons/h446/lesson-"+id+"/index.html");
     if(!r.ok)throw Error("Missing H446 route "+id);
     const original=await r.text(),parse=()=>new DOMParser().parseFromString(original,"text/html");
     const authored=parse(),record=inspectH446Core(authored,index,id),plan=planH446Core(authored,index,id);
     const baseline=authored.documentElement.outerHTML;
     applyH446CorePlan(authored,index,plan);
     if(authored.documentElement.outerHTML!==baseline)throw Error("Baseline changed "+id);
     // Mutate every safely mapped record, then verify the exact existing
     // targets changed and reverse the edits to prove all other HTML is intact.
     const orderKeys={objectives:"objective_order",vocabulary:"term_order",new_learning:"stage_order"};
     const changed={...index};
     for(const table of Object.keys(orderKeys)){
      changed[table]=new Map(index[table]);
      const mapped=new Set(plan.placements.filter(p=>p.table===table).map(p=>p.order));
      changed[table].set(id,(index[table].get(id)||[]).map(row=>{
       if(!mapped.has(row[orderKeys[table]]))return row;
       mutationCounts[table]++;
       const fields=table==="objectives"?["objective_text"]:table==="vocabulary"?["definition","retrieval_prompt"]:["teaching_text"];
       return {...row,...Object.fromEntries(fields.map(k=>[k,"TEST ONLY: "+row[k]]))};
      }));
     }
     const edits=applyH446CorePlan(authored,changed,plan);
     for(const e of edits){
      const actual=e.attribute?e.node.getAttribute(e.attribute):e.node.textContent;
      if(actual!==e.after)throw Error("Mutation mismatch "+id);
      if(e.attribute)e.node.setAttribute(e.attribute,e.before);else e.node.textContent=e.before;
     }
     if(authored.documentElement.outerHTML!==baseline)throw Error("Unrelated source markup changed "+id);
     return {record,plan};
    }));
    for(const x of batchResults){records.push(x.record);if(x.plan)plans.push(x.plan);}
   }
   return {records,plans,mutationCounts};
  });
  const {records:inventory,plans,mutationCounts}=report;
  assert.equal(inventory.length,320);
  const summary=Object.fromEntries(["objectives","vocabulary","knowledge"].map(k=>[k,{exact:inventory.flatMap(r=>r[k]).filter(r=>r.exact).length,review:inventory.flatMap(r=>r[k]).filter(r=>!r.exact).length}]));
  fs.writeFileSync(out+"/inventory.json",JSON.stringify({summary,records:inventory,mutationCounts},null,2)+"\n");
  fs.writeFileSync(out+"/placement-plans.json",JSON.stringify({course:"H446",scope:"audited_exact_core_preview",plans},null,2)+"\n");
  assert.equal(plans.length,298);
  assert.deepEqual(mutationCounts,{objectives:summary.objectives.exact,vocabulary:summary.vocabulary.exact,new_learning:summary.knowledge.exact});
  console.log("H446_CORE_INVENTORY "+JSON.stringify({summary,mutationCounts,protected:inventory.filter(r=>r.protected).map(r=>r.id)}));
  const p=inventory.find(r=>r.id==="001");
  assert.ok(p.objectives.every(r=>r.exact)&&p.vocabulary.every(r=>r.exact)&&p.knowledge.some(r=>r.order==="3"&&r.exact),"Pilot source parity");
  const snapshot=()=>page.evaluate(()=>({
   objectives:[...document.querySelectorAll("#overview .objectives li")].map(n=>n.textContent),
   definitions:[...document.querySelectorAll("#overview .objective-vocab-stage [data-objective-vocab-definition] p")].map(n=>n.textContent),
   chips:[...document.querySelectorAll("#overview .vocab-intro-list .vocab-tip")].map(n=>[n.textContent,n.dataset.definition]),
   recall:[...document.querySelectorAll("#vocabulary .vocab-question")].map(n=>n.textContent),
   knowledge:[...document.querySelectorAll("#new-learning .nl-stage > p")].map(n=>n.textContent),
   rich:[...document.querySelectorAll("#new-learning svg,#new-learning pre,#i-do pre,#we-do pre")].map(n=>[n.tagName,n.textContent,n.getAttribute("aria-label")])
  }));
  const url=origin+"/lessons/h446/lesson-001/index.html";
  const ready=async()=>{await page.locator("#overview .objective-vocab-stage").first().waitFor({state:"attached"});await page.waitForLoadState("load");await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));};
  await ready();const before=await snapshot();
  await page.goto(url+"?h446-central-core=1#overview",{waitUntil:"load"});
  await page.locator('html[data-h446-central-core="true"]').waitFor({state:"attached"});await ready();
  assert.deepEqual(await snapshot(),before);
  // One objective, one vocabulary definition (both definition consumers),
  // and one exact prose record: test actual browser with source untouched.
  const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
  for(const [table,order,number,columns] of [
   ["objectives","objective_order","1",["objective_text"]],
   ["vocabulary","term_order","1",["definition","retrieval_prompt"]],
   ["new_learning","stage_order","3",["teaching_text"]]
  ]){
   const rows=parseCurriculumCsv(fs.readFileSync("data/database/"+table+".csv","utf8"),["course","lesson_id",order,...columns]);
   const matching=rows.filter(r=>r.course==="H446"&&r.lesson_id==="001"&&r[order]===number);
   assert.equal(matching.length,1);
   columns.forEach(k=>matching[0][k]="TEST ONLY: "+matching[0][k]);
   const keys=Object.keys(rows[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
   const body=[keys.map(q).join(","),...rows.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
   await page.route("**/data/database/"+table+".csv",route=>route.fulfill({status:200,contentType:"text/csv; charset=utf-8",body}));
  }
  // Navigate to a different query URL, not the same document/fragment.
  await page.goto(url+"?h446-central-core=1&mutation=1#overview",{waitUntil:"load"});
  await page.locator('html[data-h446-central-core="true"]').waitFor({state:"attached"});await ready();
  const expected=structuredClone(before);
  expected.objectives[0]="TEST ONLY: "+expected.objectives[0];
  expected.definitions[0]="TEST ONLY: "+expected.definitions[0];expected.chips[0][1]="TEST ONLY: "+expected.chips[0][1];expected.recall[0]="TEST ONLY: "+expected.recall[0];
  expected.knowledge[1]="TEST ONLY: "+expected.knowledge[1];
  assert.deepEqual(await snapshot(),expected);
  await page.screenshot({path:out+"/001-core-preview.png"});
  for(const table of ["objectives","vocabulary","new_learning"])await page.unroute("**/data/database/"+table+".csv");
  await page.goto(url+"#overview",{waitUntil:"load"});await ready();
  assert.equal(await page.locator("html[data-h446-central-core]").count(),0);assert.deepEqual(await snapshot(),before);
  console.log("PASS: 001 exact core preview, three source changes, original markup/code/visuals and ordinary route preserved.");
  // Exercise the existing published-bank renderer with canonical CSV
  // inputs. Do not invent new markup or alter existing source labels.
  for(const id of ["001","010","181","270"]){
   const lessonUrl=origin+"/lessons/h446/lesson-"+id+"/index.html";
   const section=page.locator("#do-now");
   const readDoNow=()=>section.evaluate(n=>({
    cards:[...n.querySelectorAll(".donow-questions .donow-question")].map(x=>x.textContent),
    reviews:[...n.querySelectorAll(".donow-review-question,.donow-review-answer")].map(x=>x.textContent),
    media:[...n.querySelectorAll("svg,pre,table")].map(x=>[x.tagName,x.textContent,x.getAttribute("aria-label")])
   }));
   const settled=async()=>{
    await page.locator('#do-now[data-h446-q2-published="true"][data-h446-q34-reviewed="true"]').waitFor({state:"attached"});
    await page.locator("#do-now .donow-questions .donow-question").first().locator("p").first().waitFor({state:"attached"});
    await page.waitForLoadState("networkidle");
   };
   await page.goto(lessonUrl+"#do-now",{waitUntil:"load"});await settled();
   const before=await readDoNow();
   await page.goto(lessonUrl+"?h446-central-donow=1#do-now",{waitUntil:"load"});await settled();
   assert.deepEqual(await readDoNow(),before,id+" Do Now preview parity");
   if(id==="001"){
    const rows=parseCurriculumCsv(fs.readFileSync("data/database/do_now.csv","utf8"),["course","lesson_id","question_number","question"]);
    const q1=rows.find(r=>r.course==="H446"&&r.lesson_id===id&&r.question_number==="1");
    q1.question=q1.question.replace("True or false? ","True or false? TEST ONLY: ");
    const keys=Object.keys(rows[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
    const body=[keys.map(q).join(","),...rows.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
    let requests=0;
    await page.route("**/data/database/do_now.csv",route=>{requests++;return route.fulfill({status:200,contentType:"text/csv; charset=utf-8",body});});
    await page.goto(lessonUrl+"?h446-central-donow=1&mutation=1#do-now",{waitUntil:"load"});await settled();
    await page.locator("#do-now .donow-questions .donow-question").first().filter({hasText:"TEST ONLY:"}).waitFor({state:"attached"});
    assert.ok(requests);
    const after=await readDoNow(),expected=structuredClone(before);
    expected.cards[0]=expected.cards[0].replace("True or false? ","True or false? TEST ONLY: ");
    expected.reviews[0]=expected.reviews[0].replace("True or false? ","True or false? TEST ONLY: ");
    assert.deepEqual(after,expected);
    await page.unroute("**/data/database/do_now.csv");
   }
   await page.goto(lessonUrl+"#do-now",{waitUntil:"load"});await settled();
   assert.deepEqual(await readDoNow(),before,id+" ordinary route preserved");
  }
  console.log("PASS: four H446 browser Do Now routes retain published question/answer text, C# working, diagrams, expected-results tables and ordinary delivery; isolated Q1 change.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
