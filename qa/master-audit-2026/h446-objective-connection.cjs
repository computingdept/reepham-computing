"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),zlib=require("node:zlib"),{execFileSync}=require("node:child_process");
const {chromium}=require("playwright");
const register=JSON.parse(zlib.inflateSync(fs.readFileSync("data/database/h446-exact-placement-register.deflate")));
const provenance=JSON.parse(fs.readFileSync("data/database/h446-exact-placement-provenance.json"));
const ids=Object.keys(register);
assert.equal(ids.length,298);assert.deepEqual([0,1,2,3,4].map(i=>ids.reduce((n,id)=>n+register[id][i].length,0)),[879,1101,830,358,356]);
for(const id of ids)assert.equal(execFileSync("git",["hash-object","lessons/h446/lesson-"+id+"/index.html"],{encoding:"utf8"}).trim(),provenance.authoring_blob_sha[id]);
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const csv=fs.readFileSync("data/database/objectives.csv","utf8"),rows=parseCurriculumCsv(csv,["course","lesson_id","objective_order","objective_text"]);
 const browser=await chromium.launch({headless:true}),reports=[];
 const url=id=>"http://127.0.0.1:8765/lessons/h446/lesson-"+id+"/index.html";
 const snap=page=>page.evaluate(()=>Object.fromEntries(["overview","new-learning","i-do","we-do","vocabulary","you-do"].map(s=>[s,{text:document.getElementById(s)?.textContent,media:[...document.querySelectorAll("#"+s+" svg,#"+s+" pre,#"+s+" table")].map(n=>n.outerHTML)}])));
 async function getReport(page){await page.waitForFunction(()=>window.H446CentralObjectiveReport!==undefined);return page.evaluate(()=>window.H446CentralObjectiveReport);}
 try{
  // Exact previously verified owners on every route, using the browser's DOM parser.
  const check=await browser.newPage();
  await check.route("**/h446-audit-blank.html",route=>route.fulfill({status:200,contentType:"text/html",body:"<!doctype html><title>Isolated source audit</title>"}));
  await check.goto("http://127.0.0.1:8765/h446-audit-blank.html",{waitUntil:"domcontentloaded"});
  const baseline=await check.evaluate(async ({ids,register,rows})=>{
   const batches=[];
   for(let i=0;i<ids.length;i+=12)await Promise.all(ids.slice(i,i+12).map(async id=>{
    const response=await fetch("/lessons/h446/lesson-"+id+"/index.html");
    const doc=new DOMParser().parseFromString(await response.text(),"text/html");
    const nodes=[...doc.querySelectorAll("#overview .objectives li,#overview ul.objectives > li")];
    const norm=s=>String(s??"").replace(/\s+/g," ").trim();
    const mismatches=register[id][0].filter(o=>!nodes[o-1]||nodes[o-1].children.length||norm(nodes[o-1].textContent)!==norm(rows.find(r=>r.course==="H446"&&r.lesson_id===id&&r.objective_order===String(o))?.objective_text));
    batches.push({id,mismatches});
   }));
   return batches;
  },{ids,register,rows:rows.filter(r=>r.course==="H446")});
  assert.equal(baseline.length,298);assert.deepEqual(baseline.filter(r=>r.mismatches.length),[]);
  await check.close();
  for(const id of ["001","013","034","053","181","270"]){
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   await page.goto(url(id)+"?h446-central-core=0#overview",{waitUntil:"networkidle"});const before=await snap(page);
   await page.goto(url(id)+"?h446-central-objectives=1#overview",{waitUntil:"networkidle"});
   const report=await getReport(page);
   assert.ok(!report.error,JSON.stringify(report));assert.ok(report.connected.length>0,id+" no connected objectives");assert.equal(report.changed,0);
   assert.deepEqual(await snap(page),before,id+" baseline presentation changed");
   reports.push(report);await page.close();
  }
  const page=await browser.newPage({viewport:{width:1600,height:900}});
  const id="013",order=register[id][0][0],r=rows.find(r=>r.course==="H446"&&r.lesson_id===id&&r.objective_order===String(order)),old=r.objective_text;
  r.objective_text="TEST ONLY: "+old;
  const keys=Object.keys(rows[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
  const body=[keys.map(q).join(","),...rows.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
  await page.route("**/data/database/objectives.csv",route=>route.fulfill({status:200,contentType:"text/csv",body}));
  await page.goto(url(id)+"?h446-central-objectives=1&mutation=1#overview",{waitUntil:"networkidle"});
  const mutation=await getReport(page);assert.ok(!mutation.error,JSON.stringify(mutation));assert.equal(mutation.changed,1);
  const target=page.locator("#overview .objectives li,#overview ul.objectives > li").nth(order-1);
  assert.equal(await target.textContent(),r.objective_text);
  await page.goto(url(id)+"?h446-central-core=0#overview",{waitUntil:"networkidle"});
  assert.equal(await target.textContent(),old);
  // Guided 036 redirects to a specialist page with no normal lesson engine.
  const protectedRequests=[];
  page.on("request",r=>{if(r.url().includes("/central-h446-objective-connection.mjs"))protectedRequests.push(r.url());});
  await page.goto(url("036")+"?h446-central-objectives=1#overview",{waitUntil:"domcontentloaded"});
  await page.waitForURL("**/lesson-036/guided.html*");
  await page.waitForLoadState("networkidle");
  assert.equal(protectedRequests.length,0,"Protected guided route requested normal source connection");
  assert.equal(await page.evaluate(()=>window.H446CentralObjectiveReport),undefined);
  // Independently exercise the protected ID guard of the module itself.
  const protectedResult=await page.evaluate(async()=>{const m=await import("/data/database/central-h446-objective-connection.mjs");return m.connectH446Objectives(document,"036",fetch);});
  assert.equal(protectedResult.protected,true);
  assert.deepEqual(protectedResult.connected,[]);
  await page.close();
  // Same unchanged presentation with the additional source connection enabled.
  const coreReports=[];
  for(const id of ["001","013","034","053","181","270"]){
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   await page.goto(url(id)+"?h446-central-core=0#overview",{waitUntil:"networkidle"});const before=await snap(page);
   await page.goto(url(id)+"#overview",{waitUntil:"networkidle"});
   const report=await getReport(page);assert.ok(!report.error,JSON.stringify(report));assert.ok(report.core);
   for(const [i,table] of [[1,"vocabulary"],[2,"new_learning"],[3,"i_do"],[4,"we_do"]])assert.equal(report.core[table].connected.length+report.core[table].retained.length,register[id][i].length);
   assert.equal(report.changed,0);assert.deepEqual(await snap(page),before,id+" core presentation changed");
   coreReports.push(report);await page.close();
  }
  assert.ok(coreReports.some(r=>r.core.vocabulary.connected.length>0),"No runtime vocabulary connection");
  assert.ok(coreReports.some(r=>r.core.new_learning.connected.length>0),"No runtime knowledge connection");
  // Validate the folder URL on mobile, explicit preview, isolation and source failure.
  const releasePage=await browser.newPage({viewport:{width:390,height:844}});
  const folder=url("001").replace("index.html","");
  await releasePage.goto(folder+"?h446-central-core=0#overview",{waitUntil:"networkidle"});
  assert.equal(await releasePage.evaluate(()=>window.H446CentralObjectiveReport),undefined);
  const mobileBefore=await snap(releasePage);
  await releasePage.goto(folder+"#overview",{waitUntil:"networkidle"});
  const mobileReport=await getReport(releasePage);
  assert.ok(mobileReport.core&&!mobileReport.error,JSON.stringify(mobileReport));
  assert.deepEqual(await snap(releasePage),mobileBefore,"Mobile default changed baseline presentation");
  await releasePage.goto(folder+"?h446-central-core=1#overview",{waitUntil:"networkidle"});
  assert.deepEqual(await getReport(releasePage),mobileReport,"Explicit preview differs from default");
  await releasePage.route("**/data/database/h446-exact-placement-provenance.json",r=>r.fulfill({status:503,body:"Unavailable"}));
  await releasePage.goto(folder+"#overview",{waitUntil:"networkidle"});
  assert.ok((await getReport(releasePage)).error,"Unavailable database did not report fallback");
  assert.deepEqual(await snap(releasePage),mobileBefore,"Unavailable database changed authored presentation");
  await releasePage.unroute("**/data/database/h446-exact-placement-provenance.json");
  await releasePage.goto("http://127.0.0.1:8765/lessons/j277/lesson-001/index.html#overview",{waitUntil:"networkidle"});
  assert.equal(await releasePage.evaluate(()=>window.H446CentralObjectiveReport),undefined,"J277 activated H446 source");
  await releasePage.close();
  console.log("H446_CORE_DEFAULT_RELEASE "+JSON.stringify({desktopSamples:coreReports.length,mobileFolder:true,explicitPreviewParity:true,rollback:true,sourceFailurePreserved:true,j277Isolated:true}));
  // Intercept only CSV data: no repository edit; test normal classroom delivery and explicit rollback.
  const corePage=await browser.newPage({viewport:{width:1600,height:900}});
  const mutate=async(table,key,order,field)=>{
   const rs=parseCurriculumCsv(fs.readFileSync("data/database/"+table+".csv","utf8"),["course","lesson_id",key,field]);
   const row=rs.find(r=>r.course==="H446"&&r.lesson_id==="001"&&r[key]===String(order));
   assert.ok(row);
   const before=row[field];row[field]="TEST ONLY: "+before;
   const keys=Object.keys(rs[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
   const body=[keys.map(q).join(","),...rs.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
   await corePage.route("**/data/database/"+table+".csv",route=>route.fulfill({status:200,contentType:"text/csv",body}));
   return {before,after:row[field]};
  };
  assert.ok(register["001"][1].includes(1));assert.ok(register["001"][2].some(([o])=>o===3));
  const v=await mutate("vocabulary","term_order",1,"definition"),k=await mutate("new_learning","stage_order",3,"teaching_text");
  await corePage.goto(url("001")+"?mutation=1#overview",{waitUntil:"networkidle"});
  const cr=await getReport(corePage);assert.ok(!cr.error,JSON.stringify(cr));
  assert.ok(cr.core.vocabulary.connected.includes(1),JSON.stringify(cr.core.vocabulary));assert.ok(cr.core.new_learning.connected.includes(3),JSON.stringify(cr.core.new_learning));
  assert.equal(await corePage.locator("#overview .objective-vocab-stage [data-objective-vocab-definition] p").first().textContent(),v.after);
  assert.equal(await corePage.locator("#new-learning p").nth(register["001"][2].find(([o])=>o===3)[1]).textContent(),k.after);
  await corePage.goto(url("001")+"?h446-central-core=0#overview",{waitUntil:"networkidle"});
  assert.equal(await corePage.locator("#overview .objective-vocab-stage [data-objective-vocab-definition] p").first().textContent(),v.before);
  assert.equal(await corePage.locator("#new-learning p").nth(register["001"][2].find(([o])=>o===3)[1]).textContent(),k.before);
  await corePage.close();
  // Verify each stage connection independently, using an actually connected
  // sample so special layouts are never treated as editable plain prose.
  const stageMutations=[];
  for(const [table,ri,phase,exampleSelector,stageSelector] of [["i_do",3,"#i-do",".ido-example",".ido-step"],["we_do",4,"#we-do",".wedo-example",".wedo-step"]]){
   const sample=coreReports.find(r=>r.core[table].connected.length);
   assert.ok(sample,"No runtime "+table+" connection in sample");
   const id=sample.id,{example,stage}=sample.core[table].connected[0];
   const rp=register[id][ri].find(([e,s])=>e===example&&s===stage);
   assert.ok(rp);
   const rs=parseCurriculumCsv(fs.readFileSync("data/database/"+table+".csv","utf8"),["course","lesson_id","example_order","stage_order","stage_text"]);
   const r=rs.find(r=>r.course==="H446"&&r.lesson_id===id&&r.example_order===String(example)&&r.stage_order===String(stage));
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   await page.goto(url(id)+"?h446-central-core=0#overview",{waitUntil:"networkidle"});
   const target=page.locator(phase+" "+exampleSelector).nth(example-1).locator(stageSelector).nth(stage-1);
   const heading=(await target.locator(":scope > h2").textContent()).replace(/\s+/g," ").trim(),prefix=heading+(rp[2]?" ":""),bodyTarget=target.locator(":scope > p"),old=await bodyTarget.textContent();
   assert.ok(r.stage_text.startsWith(prefix));
   const before=await snap(page),changed="TEST ONLY: "+r.stage_text.slice(prefix.length);
   r.stage_text=prefix+changed;
   const keys=Object.keys(rs[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
   const body=[keys.map(q).join(","),...rs.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
   await page.route("**/data/database/"+table+".csv",route=>route.fulfill({status:200,contentType:"text/csv",body}));
   await page.goto(url(id)+"?h446-central-core=1&stage-mutation="+table+"#overview",{waitUntil:"networkidle"});
   const report=await getReport(page);assert.ok(!report.error,JSON.stringify(report));
   assert.equal(report.changed,1);assert.equal(report.core[table].changed,1);
   assert.equal(await bodyTarget.textContent(),changed);
   const after=await snap(page);
   for(const key of Object.keys(before)){
    assert.deepEqual(after[key].media,before[key].media,key+" visual/code media changed");
    if("#"+key!==phase)assert.equal(after[key].text,before[key].text,key+" unrelated phase changed");
   }
   await page.goto(url(id)+"?h446-central-core=0#overview",{waitUntil:"networkidle"});assert.equal(await bodyTarget.textContent(),old);
   stageMutations.push({table,id,example,stage,changed:1,mediaUnchanged:true,rollbackUnchanged:true});
   await page.close();
  }
  // Structured code: test every authored route in the same DOM parser and
  // explicitly verify that a baseline load never edits any code block.
  const codeAuditPage=await browser.newPage();
  await codeAuditPage.route("**/h446-audit-blank.html",route=>route.fulfill({status:200,contentType:"text/html",body:"<!doctype html><title>Structured code source audit</title>"}));
  await codeAuditPage.goto("http://127.0.0.1:8765/h446-audit-blank.html",{waitUntil:"domcontentloaded"});
  const codeAudit=await codeAuditPage.evaluate(async ids=>{
   const {connectH446Objectives}=await import("/data/database/central-h446-objective-connection.mjs");
   const cache=new Map();
   const get=async (p,options)=>{
    if(!p.startsWith("/data/database/"))return fetch(p,options);
    if(!cache.has(p))cache.set(p,fetch(p,options).then(async r=>({bytes:await r.arrayBuffer(),status:r.status,headers:[...r.headers]})));
    const r=await cache.get(p);return new Response(r.bytes.slice(0),{status:r.status,headers:r.headers});
   };
   const reports=[];
   for(let i=0;i<ids.length;i+=6)await Promise.all(ids.slice(i,i+6).map(async id=>{
    const html=await(await fetch("/lessons/h446/lesson-"+id+"/index.html")).text();
    const doc=new DOMParser().parseFromString(html,"text/html");
    const media=()=>[...doc.querySelectorAll("#i-do pre,#we-do pre,#i-do svg,#we-do svg,#i-do table,#we-do table")].map(n=>n.outerHTML);
    const before=media();
    try{
     const report=await connectH446Objectives(doc,id,get,{core:true});
     reports.push({id,objectives:report.connected,additionalObjectives:report.additionalObjectives,objectiveRetained:report.retained,legacyVocabulary:report.core.vocabulary_legacy,vocabulary_standard:report.core.vocabulary_standard,vocabulary_recall_only:report.core.vocabulary_recall_only,new_learning_standard:report.core.new_learning_standard,new_learning_composite:report.core.new_learning_composite,code:report.core.structured_code,exampleProse:report.core.example_prose,mediaUnchanged:JSON.stringify(before)===JSON.stringify(media())});
    }catch(e){
     // The original connector intentionally fails closed on objective layout
     // mismatch. Record these routes; never count them as connected.
     if(e.message!=="Objective layout changed")throw e;
     reports.push({id,blocked:e.message,mediaUnchanged:JSON.stringify(before)===JSON.stringify(media())});
    }
   }));
   return reports;
  },ids);
  assert.equal(codeAudit.length,298);
  const blockedRoutes=codeAudit.filter(r=>r.blocked).map(({id,blocked})=>({id,reason:blocked}));
  const testedRoutes=codeAudit.filter(r=>!r.blocked);
  const regressions=codeAudit.filter(r=>!r.mediaUnchanged||Object.values(r.code||{}).some(t=>t.changed));
  fs.mkdirSync("qa-output/h446-objective-connection",{recursive:true});
  fs.writeFileSync("qa-output/h446-objective-connection/structured-code.json",JSON.stringify({blockedRoutes,regressions,codeAudit},null,2)+"\n");
  console.log("H446_STRUCTURED_CODE_GUARDS "+JSON.stringify({attempted:codeAudit.length,tested:testedRoutes.length,blockedRoutes,regressions}));
  assert.deepEqual(regressions,[],"Baseline code or visual markup changed");
  assert.deepEqual(blockedRoutes,[],"All previously guarded assessment routes must now pass");
  for(const id of ["214","215","250","280"])assert.deepEqual(codeAudit.find(r=>r.id===id)?.objectives,[1,2,3],id+" assessment objective coverage");
  const totals={};
  for(const table of ["i_do","we_do"])totals[table]={connected:testedRoutes.reduce((n,r)=>n+r.code[table].connected.length,0),retained:testedRoutes.reduce((n,r)=>n+r.code[table].retained.length,0)};
  assert.ok(totals.i_do.connected>=164&&totals.we_do.connected>=122,"Previously verified code connections must not regress");
  const layoutTotals={},referenceTotals={},retainedReasons={};
  for(const r of testedRoutes)for(const [table,report] of Object.entries(r.code)){
   for(const s of report.connected){const k=table+":"+s.layout;layoutTotals[k]=(layoutTotals[k]||0)+1;const ref=table+":"+s.reference;referenceTotals[ref]=(referenceTotals[ref]||0)+1;}
   for(const s of report.retained){const k=table+":"+s.reason;retainedReasons[k]=(retainedReasons[k]||0)+1;}
  }
  console.log("H446_CODE_LAYOUT_COVERAGE "+JSON.stringify({totals,layoutTotals,referenceTotals,retainedReasons}));
  const legacyVocabulary={connected:testedRoutes.reduce((n,r)=>n+r.legacyVocabulary.connected.length,0),retained:testedRoutes.flatMap(r=>r.legacyVocabulary.retained.map(s=>({id:r.id,...s}))),changed:testedRoutes.reduce((n,r)=>n+r.legacyVocabulary.changed,0)};
  assert.equal(legacyVocabulary.changed,0,"Legacy vocabulary baseline wording changed");
  assert.ok(legacyVocabulary.connected>0,"No verified legacy vocabulary connection");
  const legacyId="214",legacyOrder=1;
  assert.ok(testedRoutes.find(r=>r.id===legacyId)?.legacyVocabulary.connected.includes(legacyOrder),"Expected legacy sample not connected");
  const legacyPage=await browser.newPage({viewport:{width:1600,height:900}});
  await legacyPage.goto(url(legacyId)+"?h446-central-core=0#vocabulary",{waitUntil:"networkidle"});
  const legacyBefore=await snap(legacyPage);
  await legacyPage.goto(url(legacyId)+"?h446-central-core=1#vocabulary",{waitUntil:"networkidle"});
  const legacyBaseline=await getReport(legacyPage);
  assert.ok(!legacyBaseline.error,JSON.stringify(legacyBaseline));
  assert.ok(legacyBaseline.core.vocabulary_legacy.connected.includes(legacyOrder));
  assert.equal(legacyBaseline.core.vocabulary_legacy.changed,0);
  assert.deepEqual(await snap(legacyPage),legacyBefore,"Legacy vocabulary baseline presentation changed");
  const legacyRows=parseCurriculumCsv(fs.readFileSync("data/database/vocabulary.csv","utf8"),["course","lesson_id","term_order","definition"]);
  const legacyRow=legacyRows.find(r=>r.course==="H446"&&r.lesson_id===legacyId&&r.term_order===String(legacyOrder)),legacyOriginal=legacyRow.definition;
  legacyRow.definition="TEST ONLY: "+legacyOriginal;
  const legacyKeys=Object.keys(legacyRows[0]),legacyQuote=s=>'"'+String(s).replaceAll('"','""')+'"';
  const legacyBody=[legacyKeys.map(legacyQuote).join(","),...legacyRows.map(r=>legacyKeys.map(k=>legacyQuote(r[k])).join(","))].join("\n")+"\n";
  await legacyPage.route("**/data/database/vocabulary.csv",route=>route.fulfill({status:200,contentType:"text/csv",body:legacyBody}));
  await legacyPage.goto(url(legacyId)+"?h446-central-core=1&legacy-mutation=1#vocabulary",{waitUntil:"networkidle"});
  const legacyMutation=await getReport(legacyPage);
  assert.ok(!legacyMutation.error,JSON.stringify(legacyMutation));
  assert.ok(legacyMutation.core.vocabulary_legacy.connected.includes(legacyOrder));
  const legacyRendered=await legacyPage.evaluate(term=>{
   const norm=s=>String(s??"").replace(/\s+/g," ").trim();
   const chip=[...document.querySelectorAll("#overview .vocab-tip")].find(n=>norm(n.textContent)===term);
   const card=[...document.querySelectorAll("#vocabulary .vocab-stage")].find(n=>norm(n.querySelector(".vocab-answer-value,:scope > h2")?.textContent)===term);
   const intro=[...document.querySelectorAll("#overview .objective-vocab-stage")].find(n=>norm(n.querySelector("h2")?.textContent)===term);
   return {chip:chip?.dataset.definition,recall:card?.querySelector(".vocab-question,:scope > p")?.textContent,intro:intro?.querySelector("[data-objective-vocab-definition] p")?.textContent??null};
  },legacyRow.term);
  assert.equal(legacyRendered.chip,legacyRow.definition);
  assert.equal(legacyRendered.recall,legacyRow.definition);
  if(legacyRendered.intro!==null)assert.equal(legacyRendered.intro,legacyRow.definition);
  await legacyPage.goto(url(legacyId)+"?h446-central-core=0#vocabulary",{waitUntil:"networkidle"});
  assert.deepEqual(await snap(legacyPage),legacyBefore,"Rollback route changed by preview mutation");
  await legacyPage.close();
  console.log("H446_LEGACY_VOCABULARY_CONNECTION "+JSON.stringify({routes:testedRoutes.length,...legacyVocabulary,liveMutation:{id:legacyId,order:legacyOrder,expected:legacyRow.definition,actual:legacyRendered},rollbackUnchanged:true}));
  const expanded={};
  for(const table of ["vocabulary_standard","new_learning_standard"]){
   const connected=testedRoutes.flatMap(r=>r[table].connected.map(order=>({id:r.id,order})));
   const retained=testedRoutes.flatMap(r=>r[table].retained.map(s=>({id:r.id,...s})));
   const changed=testedRoutes.filter(r=>r[table].changed).map(r=>({id:r.id,changed:r[table].changed}));
   expanded[table]={connected:connected.length,retained:retained.length,changed,retainedReasons:Object.fromEntries([...new Set(retained.map(r=>r.reason))].map(reason=>[reason,retained.filter(r=>r.reason===reason).length])),sample:connected[0]||null};
  }
  console.log("H446_EXPANDED_CORE_CONNECTION "+JSON.stringify(expanded));
  assert.deepEqual(Object.values(expanded).flatMap(r=>r.changed),[],"Expanded connections changed existing teaching content");
  for(const [kind,config] of Object.entries(expanded)){
   if(!config.sample)continue;
   const result=await codeAuditPage.evaluate(async({kind,id,order})=>{
    const {connectH446Objectives}=await import("/data/database/central-h446-objective-connection.mjs");
    const {parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
    const table=kind==="vocabulary_standard"?"vocabulary":"new_learning",key=table==="vocabulary"?"term_order":"stage_order",field=table==="vocabulary"?"definition":"teaching_text";
    const html=await(await fetch("/lessons/h446/lesson-"+id+"/index.html")).text(),doc=new DOMParser().parseFromString(html,"text/html");
    const rs=parseCurriculumCsv(await(await fetch("/data/database/"+table+".csv")).text(),["course","lesson_id",key,field]);
    const row=rs.find(r=>r.course==="H446"&&r.lesson_id===id&&r[key]===String(order));
    const after="TEST ONLY: "+row[field];row[field]=after;
    const headers=Object.keys(rs[0]),quote=s=>'"'+String(s).replaceAll('"','""')+'"';
    const body=[headers.map(quote).join(","),...rs.map(r=>headers.map(k=>quote(r[k])).join(","))].join("\n")+"\n";
    const beforeMedia=[...doc.querySelectorAll("svg,pre,table")].map(n=>n.outerHTML);
    const report=await connectH446Objectives(doc,id,(p,o)=>p==="/data/database/"+table+".csv"?Promise.resolve(new Response(body)):fetch(p,o),{core:true});
    const norm=s=>String(s??"").replace(/\s+/g," ").trim();
    let actual;
    if(table==="vocabulary"){
     const chip=[...doc.querySelectorAll("#overview .vocab-tip")].find(n=>norm(n.textContent)===norm(row.term));
     const intro=[...doc.querySelectorAll("#overview .objective-vocab-stage")].find(n=>norm(n.querySelector("h2")?.textContent)===norm(row.term));
     actual=[chip?.dataset.definition,intro?.querySelector("[data-objective-vocab-definition] p")?.textContent];
    }else{
     const h=[...doc.querySelectorAll("#new-learning h2")].find(n=>norm(n.textContent)===norm(row.stage_title));
     const p=(h?.closest(".nl-stage")||h?.closest("article"))?.querySelector("p");
     actual=[p?.textContent];
    }
    return {id,order,after,actual,connected:report.core[kind].connected.includes(order),mediaUnchanged:JSON.stringify(beforeMedia)===JSON.stringify([...doc.querySelectorAll("svg,pre,table")].map(n=>n.outerHTML))};
   },{kind,...config.sample});
   assert.ok(result.connected,JSON.stringify(result));
   assert.ok(result.actual.every(v=>v===result.after),JSON.stringify(result));
   assert.ok(result.mediaUnchanged,"Expanded source mutation changed media");
   console.log("H446_EXPANDED_CORE_MUTATION "+JSON.stringify({kind,...result}));
  }
  const compositeCoverage={connected:testedRoutes.flatMap(r=>r.new_learning_composite.connected.map(order=>({id:r.id,order}))),retained:testedRoutes.flatMap(r=>r.new_learning_composite.retained.map(s=>({id:r.id,...s}))),changed:testedRoutes.filter(r=>r.new_learning_composite.changed).map(r=>({id:r.id,changed:r.new_learning_composite.changed}))};
  console.log("H446_COMPOSITE_KNOWLEDGE "+JSON.stringify({connected:compositeCoverage.connected.length,retained:compositeCoverage.retained.length,changed:compositeCoverage.changed,sample:compositeCoverage.connected[0]||null,retainedReasons:Object.fromEntries([...new Set(compositeCoverage.retained.map(r=>r.reason))].map(reason=>[reason,compositeCoverage.retained.filter(r=>r.reason===reason).length]))}));
  assert.deepEqual(compositeCoverage.changed,[],"Composite knowledge baseline must not change");
  if(compositeCoverage.connected.length){
   const result=await codeAuditPage.evaluate(async({id,order})=>{
    const {connectH446Objectives}=await import("/data/database/central-h446-objective-connection.mjs");
    const {parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
    const html=await(await fetch("/lessons/h446/lesson-"+id+"/index.html")).text(),doc=new DOMParser().parseFromString(html,"text/html");
    const rows=parseCurriculumCsv(await(await fetch("/data/database/new_learning.csv")).text(),["course","lesson_id","stage_order","teaching_text"]);
    const row=rows.find(r=>r.course==="H446"&&r.lesson_id===id&&r.stage_order===String(order));
    row.teaching_text="TEST ONLY: "+row.teaching_text;
    const fields=Object.keys(rows[0]),quote=s=>'"'+String(s).replaceAll('"','""')+'"';
    const body=[fields.map(quote).join(","),...rows.map(r=>fields.map(k=>quote(r[k])).join(","))].join("\n")+"\n";
    const markup=()=>[...doc.querySelectorAll("svg,pre,table")].map(n=>n.outerHTML);
    const textNodes=()=>{const w=doc.createTreeWalker(doc.getElementById("new-learning"),4),out=[];for(let n=w.nextNode();n;n=w.nextNode())out.push(n.textContent);return out;};
    const beforeMedia=markup(),before=textNodes();
    const report=await connectH446Objectives(doc,id,(p,o)=>p==="/data/database/new_learning.csv"?Promise.resolve(new Response(body)):fetch(p,o),{core:true});
    const after=textNodes(),changes=after.map((v,i)=>({old:before[i],now:v})).filter(v=>v.old!==v.now);
    return {id,order,connected:report.core.new_learning_composite.connected.includes(order),changes,mediaUnchanged:JSON.stringify(beforeMedia)===JSON.stringify(markup()),nodeCountUnchanged:before.length===after.length};
   },compositeCoverage.connected[0]);
   assert.ok(result.connected,JSON.stringify(result));
   assert.equal(result.changes.length,1);
   assert.ok(result.changes[0].now.includes("TEST ONLY: "));
   assert.equal(result.changes[0].now.replace("TEST ONLY: ",""),result.changes[0].old);
   assert.ok(result.mediaUnchanged&&result.nodeCountUnchanged);
   console.log("H446_COMPOSITE_KNOWLEDGE_MUTATION "+JSON.stringify(result));
  }
  const recallOnly={connected:testedRoutes.flatMap(r=>r.vocabulary_recall_only.connected.map(x=>({id:r.id,...x}))),retained:testedRoutes.flatMap(r=>r.vocabulary_recall_only.retained.map(x=>({id:r.id,...x}))),changed:testedRoutes.filter(r=>r.vocabulary_recall_only.changed)};
  console.log("H446_RECALL_ONLY_CONNECTION "+JSON.stringify({connected:recallOnly.connected.length,retained:recallOnly.retained.length,changed:recallOnly.changed,overviewUnresolved:recallOnly.connected.length}));
  assert.deepEqual(recallOnly.changed,[],"Recall-only baseline changed");
  assert.ok(recallOnly.connected.some(r=>r.id==="106"&&r.order===5),"Memory management recall card not connected");
  const recallPage=await browser.newPage({viewport:{width:1600,height:900}});
  await recallPage.goto(url("106")+"?h446-central-core=0#vocabulary",{waitUntil:"networkidle"});
  const recallBefore=await snap(recallPage);
  const recallRows=parseCurriculumCsv(fs.readFileSync("data/database/vocabulary.csv","utf8"),["course","lesson_id","term_order","retrieval_prompt"]);
  const recallRow=recallRows.find(r=>r.course==="H446"&&r.lesson_id==="106"&&r.term_order==="5");
  assert.equal(recallRow.term,"Memory management");
  recallRow.retrieval_prompt="TEST ONLY: "+recallRow.retrieval_prompt;
  const recallFields=Object.keys(recallRows[0]),recallQuote=s=>'"'+String(s).replaceAll('"','""')+'"';
  const recallBody=[recallFields.map(recallQuote).join(","),...recallRows.map(r=>recallFields.map(k=>recallQuote(r[k])).join(","))].join("\n")+"\n";
  await recallPage.route("**/data/database/vocabulary.csv",route=>route.fulfill({status:200,contentType:"text/csv",body:recallBody}));
  await recallPage.goto(url("106")+"?h446-central-core=1#vocabulary",{waitUntil:"networkidle"});
  const recallMutation=await getReport(recallPage);
  assert.ok(recallMutation.core?.vocabulary_recall_only.connected.some(r=>r.order===5),JSON.stringify(recallMutation));
  const recallAfter=await snap(recallPage);
  assert.equal(await recallPage.locator("#vocabulary .vocab-stage").nth(4).locator(".vocab-question").textContent(),recallRow.retrieval_prompt);
  assert.deepEqual(recallAfter.overview,recallBefore.overview,"Recall-only mutation changed overview");
  for(const k of Object.keys(recallBefore))assert.deepEqual(recallAfter[k].media,recallBefore[k].media);
  await recallPage.close();
  console.log("H446_RECALL_ONLY_LIVE_MUTATION "+JSON.stringify({id:"106",order:5,overviewUnchanged:true,mediaUnchanged:true}));
  const additionalProse={};
  for(const table of ["i_do","we_do"]){
   const connected=testedRoutes.flatMap(r=>r.exampleProse[table].connected.map(s=>({id:r.id,...s})));
   const retained=testedRoutes.flatMap(r=>r.exampleProse[table].retained.map(s=>({id:r.id,...s})));
   const changed=testedRoutes.filter(r=>r.exampleProse[table].changed);
   additionalProse[table]={connected:connected.length,retained:retained.length,changed:changed.length,retainedReasons:Object.fromEntries([...new Set(retained.map(r=>r.reason))].map(reason=>[reason,retained.filter(r=>r.reason===reason).length]))};
   assert.equal(changed.length,0,"Additional example prose must preserve baseline");
   if(!connected.length)continue;
   const sample=connected.find(r=>r.id==="100")||connected[0];
   const result=await codeAuditPage.evaluate(async({table,id,example,stage})=>{
    const {connectH446Objectives}=await import("/data/database/central-h446-objective-connection.mjs");
    const {parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
    const html=await(await fetch("/lessons/h446/lesson-"+id+"/index.html")).text(),doc=new DOMParser().parseFromString(html,"text/html");
    const selector=table==="i_do"?["#i-do .ido-example",".ido-step"]:["#we-do .wedo-example",".wedo-step"];
    const target=doc.querySelectorAll(selector[0])[example-1].querySelectorAll(selector[1])[stage-1].querySelector(":scope > p"),old=target.textContent;
    const rows=parseCurriculumCsv(await(await fetch("/data/database/"+table+".csv")).text(),["course","lesson_id","example_order","stage_order","stage_text"]);
    const row=rows.find(r=>r.course==="H446"&&r.lesson_id===id&&r.example_order===String(example)&&r.stage_order===String(stage));
    const norm=s=>String(s).replace(/\s+/g," ").trim();
    row.stage_text=norm(row.stage_text).replace(norm(old),"TEST ONLY: "+norm(old));
    const fields=Object.keys(rows[0]),quote=s=>'"'+String(s).replaceAll('"','""')+'"';
    const body=[fields.map(quote).join(","),...rows.map(r=>fields.map(k=>quote(r[k])).join(","))].join("\n")+"\n";
    const media=()=>[...doc.querySelectorAll("svg,pre,table")].map(n=>n.outerHTML),before=media();
    const report=await connectH446Objectives(doc,id,(p,o)=>p==="/data/database/"+table+".csv"?Promise.resolve(new Response(body)):fetch(p,o),{core:true});
    return {id,example,stage,expected:"TEST ONLY: "+norm(old),actual:target.textContent,connected:report.core.example_prose[table].connected.some(s=>s.example===example&&s.stage===stage),mediaUnchanged:JSON.stringify(before)===JSON.stringify(media())};
   },{table,...sample});
   assert.ok(result.connected,JSON.stringify(result));
   assert.equal(result.actual,result.expected);
   assert.ok(result.mediaUnchanged);
   console.log("H446_ADDITIONAL_EXAMPLE_PROSE_MUTATION "+JSON.stringify({table,...result}));
  }
  console.log("H446_ADDITIONAL_EXAMPLE_PROSE "+JSON.stringify(additionalProse));
  const objectiveExtra={connected:testedRoutes.flatMap(r=>r.additionalObjectives.connected.map(order=>({id:r.id,order}))),retained:testedRoutes.flatMap(r=>r.additionalObjectives.retained.map(s=>({id:r.id,...s}))),changed:testedRoutes.filter(r=>r.additionalObjectives.changed).map(r=>r.id)};
  assert.deepEqual(objectiveExtra.changed,[],"Additional objectives must preserve baseline");
  const objectiveTotals={existing:testedRoutes.reduce((n,r)=>n+r.objectives.length,0),additional:objectiveExtra.connected.length,retained:objectiveExtra.retained,protected:2};
  console.log("H446_ADDITIONAL_OBJECTIVES "+JSON.stringify(objectiveTotals));
  if(objectiveExtra.connected.length){
   const result=await codeAuditPage.evaluate(async({id,order})=>{
    const {connectH446Objectives}=await import("/data/database/central-h446-objective-connection.mjs");
    const {parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
    const html=await(await fetch("/lessons/h446/lesson-"+id+"/index.html")).text(),doc=new DOMParser().parseFromString(html,"text/html");
    const nodes=[...doc.querySelectorAll("#overview .objectives li,#overview ul.objectives > li")];
    const target=nodes[order-1],before=target.textContent;
    const rows=parseCurriculumCsv(await(await fetch("/data/database/objectives.csv")).text(),["course","lesson_id","objective_order","objective_text"]);
    const row=rows.find(r=>r.course==="H446"&&r.lesson_id===id&&r.objective_order===String(order));
    row.objective_text="TEST ONLY: "+row.objective_text;
    const fields=Object.keys(rows[0]),quote=s=>'"'+String(s).replaceAll('"','""')+'"';
    const body=[fields.map(quote).join(","),...rows.map(r=>fields.map(k=>quote(r[k])).join(","))].join("\n")+"\n";
    const markup=()=>[...target.querySelectorAll("*")].map(n=>[n.tagName,[...n.attributes].map(a=>[a.name,a.value])]);
    const structure=markup();
    const report=await connectH446Objectives(doc,id,(p,o)=>p==="/data/database/objectives.csv"?Promise.resolve(new Response(body)):fetch(p,o),{core:true});
    return {id,order,before,actual:target.textContent,expected:row.objective_text,connected:report.additionalObjectives.connected.includes(order),structureUnchanged:JSON.stringify(structure)===JSON.stringify(markup())};
   },objectiveExtra.connected[0]);
   assert.ok(result.connected,JSON.stringify(result));
   assert.equal(result.actual.replace(/\s+/g," ").trim(),result.expected.replace(/\s+/g," ").trim());
   assert.ok(result.structureUnchanged);
   console.log("H446_ADDITIONAL_OBJECTIVES_MUTATION "+JSON.stringify(result));
  }
  const codeMutation=await codeAuditPage.evaluate(async()=>{
   const {connectH446Objectives}=await import("/data/database/central-h446-objective-connection.mjs");
   const {parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
   const id="001",html=await(await fetch("/lessons/h446/lesson-001/index.html")).text(),doc=new DOMParser().parseFromString(html,"text/html");
   const target=doc.querySelector("#i-do .ido-example .ido-step pre"),before=target.textContent;
   const rs=parseCurriculumCsv(await(await fetch("/data/database/i_do.csv")).text(),["course","lesson_id","example_order","stage_order","stage_code"]);
   const r=rs.find(x=>x.course==="H446"&&x.lesson_id===id&&x.example_order==="1"&&x.stage_order==="1");
   const after=before+"\nTEST ONLY";r.stage_code=JSON.stringify([after]);
   const keys=Object.keys(rs[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
   const body=[keys.map(q).join(","),...rs.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
   const report=await connectH446Objectives(doc,id,(p,o)=>p==="/data/database/i_do.csv"?Promise.resolve(new Response(body)):fetch(p,o),{core:true});
   return {before,after,actual:target.textContent,code:report.core.structured_code};
  });
  assert.equal(codeMutation.actual,codeMutation.after);
  assert.equal(codeMutation.code.i_do.changed,1);
  assert.equal(codeMutation.code.we_do.changed,0);
  console.log("H446_STRUCTURED_CODE_CONNECTION "+JSON.stringify({routes:codeAudit.length,testedRoutes:testedRoutes.length,blockedRoutes,totals,mutation:codeMutation,baselineMediaUnchanged:true}));
  fs.mkdirSync("qa-output/h446-objective-connection",{recursive:true});
  fs.writeFileSync("qa-output/h446-objective-connection/structured-code.json",JSON.stringify({totals,blockedRoutes,codeAudit,codeMutation},null,2)+"\n");
  const mixedMutation=await codeAuditPage.evaluate(async()=>{
   const {connectH446Objectives}=await import("/data/database/central-h446-objective-connection.mjs");
   const {parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
   const id="001",html=await(await fetch("/lessons/h446/lesson-001/index.html")).text(),doc=new DOMParser().parseFromString(html,"text/html");
   const stage=doc.querySelectorAll("#i-do .ido-example .ido-step")[2];
   const target=stage.querySelector("pre"),before=target.textContent;
   const result=stage.querySelector(".key-result"),resultBefore=result.outerHTML;
   const rs=parseCurriculumCsv(await(await fetch("/data/database/i_do.csv")).text(),["course","lesson_id","example_order","stage_order","stage_code"]);
   const row=rs.find(r=>r.course==="H446"&&r.lesson_id===id&&r.example_order==="1"&&r.stage_order==="3");
   const after=before+"\nTEST ONLY";row.stage_code=JSON.stringify([after]);
   const keys=Object.keys(rs[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
   const body=[keys.map(q).join(","),...rs.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
   const otherMedia=()=>[...doc.querySelectorAll("svg,pre,table")].filter(n=>n!==target).map(n=>n.outerHTML);
   const mediaBefore=JSON.stringify(otherMedia()),hiddenBefore=stage.hidden;
   const report=await connectH446Objectives(doc,id,(p,o)=>p==="/data/database/i_do.csv"?Promise.resolve(new Response(body)):fetch(p,o),{core:true});
   return {expected:after,actual:target.textContent,resultPreserved:result.outerHTML===resultBefore,hiddenPreserved:stage.hidden===hiddenBefore,otherMediaPreserved:JSON.stringify(otherMedia())===mediaBefore,code:report.core.structured_code};
  });
  assert.equal(mixedMutation.actual,mixedMutation.expected);
  assert.equal(mixedMutation.code.i_do.changed,1);
  assert.equal(mixedMutation.code.we_do.changed,0);
  assert.equal(mixedMutation.resultPreserved,true);
  assert.equal(mixedMutation.hiddenPreserved,true);
  assert.equal(mixedMutation.otherMediaPreserved,true);
  console.log("H446_MIXED_CODE_CONNECTION "+JSON.stringify(mixedMutation));
  const nestedCandidate=testedRoutes.flatMap(r=>Object.entries(r.code).flatMap(([table,report])=>report.connected.filter(s=>s.layout==="nested_passive").map(s=>({id:r.id,table,...s}))))[0];
  if(nestedCandidate){
   const nestedMutation=await codeAuditPage.evaluate(async candidate=>{
    const {connectH446Objectives}=await import("/data/database/central-h446-objective-connection.mjs");
    const {parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
    const {id,table,example,stage}=candidate;
    const html=await(await fetch("/lessons/h446/lesson-"+id+"/index.html")).text(),doc=new DOMParser().parseFromString(html,"text/html");
    const prefix=table==="i_do"?"ido":"wedo";
    const owner=doc.querySelectorAll("#"+table.replace("_","-")+" ."+prefix+"-example")[example-1].querySelectorAll("."+prefix+"-step")[stage-1];
    const pres=[...owner.querySelectorAll("pre")],pre=pres[0],target=pre.children.length?pre.firstElementChild:pre;
    const before=target.textContent,after=before+"\nTEST ONLY";
    const parent=pre.parentElement,hidden=owner.hidden;
    const rs=parseCurriculumCsv(await(await fetch("/data/database/"+table+".csv")).text(),["course","lesson_id","example_order","stage_order","stage_code"]);
    const row=rs.find(r=>r.course==="H446"&&r.lesson_id===id&&r.example_order===String(example)&&r.stage_order===String(stage));
    const codes=JSON.parse(row.stage_code);codes[0]=after;row.stage_code=JSON.stringify(codes);
    const keys=Object.keys(rs[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
    const body=[keys.map(q).join(","),...rs.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
    const markup=()=>{const clone=owner.cloneNode(true);const node=clone.querySelector("pre");const leaf=node.children.length?node.firstElementChild:node;leaf.textContent="REDACTED TEST TARGET";return clone.outerHTML;};
    const baseline=markup();
    const report=await connectH446Objectives(doc,id,(p,o)=>p==="/data/database/"+table+".csv"?Promise.resolve(new Response(body)):fetch(p,o),{core:true});
    return {candidate,expected:after,actual:target.textContent,otherMarkupPreserved:markup()===baseline,parentPreserved:pre.parentElement===parent,hiddenPreserved:owner.hidden===hidden,changed:report.core.structured_code[table].changed};
   },nestedCandidate);
   assert.equal(nestedMutation.actual,nestedMutation.expected);
   assert.equal(nestedMutation.changed,1);
   assert.equal(nestedMutation.otherMarkupPreserved,true);
   assert.equal(nestedMutation.parentPreserved,true);
   assert.equal(nestedMutation.hiddenPreserved,true);
   console.log("H446_NESTED_CODE_CONNECTION "+JSON.stringify(nestedMutation));
  }else console.log("H446_NESTED_CODE_CONNECTION "+JSON.stringify({status:"no_verified_candidate"}));
  const compositeCandidate=testedRoutes.flatMap(r=>Object.entries(r.code).flatMap(([table,report])=>report.connected.filter(s=>s.reference==="exact_composite").map(s=>({id:r.id,table,...s}))))[0];
  if(compositeCandidate){
   const compositeMutation=await codeAuditPage.evaluate(async candidate=>{
    const {connectH446Objectives}=await import("/data/database/central-h446-objective-connection.mjs");
    const {parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
    const {id,table,example,stage}=candidate;
    const html=await(await fetch("/lessons/h446/lesson-"+id+"/index.html")).text(),doc=new DOMParser().parseFromString(html,"text/html");
    const prefix=table==="i_do"?"ido":"wedo";
    const ex=doc.querySelectorAll("#"+table.replace("_","-")+" ."+prefix+"-example")[example-1];
    const owner=ex.querySelectorAll("."+prefix+"-step")[stage-1];
    const reference=ex.querySelector("."+prefix+"-reference"),beforeReference=reference.outerHTML;
    const pre=owner.querySelector("pre"),target=pre.children.length?pre.firstElementChild:pre;
    const after=target.textContent+"\nTEST ONLY";
    const rs=parseCurriculumCsv(await(await fetch("/data/database/"+table+".csv")).text(),["course","lesson_id","example_order","stage_order","stage_code"]);
    const row=rs.find(r=>r.course==="H446"&&r.lesson_id===id&&r.example_order===String(example)&&r.stage_order===String(stage));
    const codes=JSON.parse(row.stage_code);codes[0]=after;row.stage_code=JSON.stringify(codes);
    const keys=Object.keys(rs[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
    const body=[keys.map(q).join(","),...rs.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
    const report=await connectH446Objectives(doc,id,(p,o)=>p==="/data/database/"+table+".csv"?Promise.resolve(new Response(body)):fetch(p,o),{core:true});
    return {candidate,expected:after,actual:target.textContent,referencePreserved:reference.outerHTML===beforeReference,changed:report.core.structured_code[table].changed};
   },compositeCandidate);
   assert.equal(compositeMutation.actual,compositeMutation.expected);
   assert.equal(compositeMutation.changed,1);
   assert.equal(compositeMutation.referencePreserved,true);
   console.log("H446_COMPOSITE_REFERENCE_CONNECTION "+JSON.stringify(compositeMutation));
  }else console.log("H446_COMPOSITE_REFERENCE_CONNECTION "+JSON.stringify({status:"no_verified_candidate"}));
  const assessmentMutation=await codeAuditPage.evaluate(async()=>{
   const {connectH446Objectives}=await import("/data/database/central-h446-objective-connection.mjs");
   const {parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
   const id="214",html=await(await fetch("/lessons/h446/lesson-"+id+"/index.html")).text(),doc=new DOMParser().parseFromString(html,"text/html");
   const target=doc.querySelector("#overview .lesson-pane13:first-child > strong + ul > li"),before=target.textContent;
   const rs=parseCurriculumCsv(await(await fetch("/data/database/objectives.csv")).text(),["course","lesson_id","objective_order","objective_text"]);
   const row=rs.find(r=>r.course==="H446"&&r.lesson_id===id&&r.objective_order==="1");row.objective_text="TEST ONLY: "+before;
   const keys=Object.keys(rs[0]),q=s=>'"'+String(s).replaceAll('"','""')+'"';
   const body=[keys.map(q).join(","),...rs.map(r=>keys.map(k=>q(r[k])).join(","))].join("\n")+"\n";
   const media=()=>[...doc.querySelectorAll("svg,pre,table")].map(n=>n.outerHTML);
   const baseline=JSON.stringify(media());
   const report=await connectH446Objectives(doc,id,(p,o)=>p==="/data/database/objectives.csv"?Promise.resolve(new Response(body)):fetch(p,o));
   return {connected:report.connected,changed:report.changed,expected:row.objective_text,actual:target.textContent,mediaUnchanged:baseline===JSON.stringify(media())};
  });
  assert.deepEqual(assessmentMutation.connected,[1,2,3]);
  assert.equal(assessmentMutation.changed,1);
  assert.equal(assessmentMutation.actual,assessmentMutation.expected);
  assert.equal(assessmentMutation.mediaUnchanged,true);
  console.log("H446_ASSESSMENT_OBJECTIVE_CONNECTION "+JSON.stringify(assessmentMutation));
  // Existing Exit Summary is already database-driven. Test the actual
  // module's selection functions using a test-only export, not another engine.
  const exitModule=fs.readFileSync("assets/h446-lesson/exit-summary.js","utf8");
  await codeAuditPage.route("**/assets/h446-lesson/exit-summary.js?audit=1",route=>route.fulfill({status:200,contentType:"text/javascript",body:exitModule+"\nexport {buildDatabase,summaryData,eligibleLesson};"}));
  const exitAudit=await codeAuditPage.evaluate(async ids=>{
   const {buildDatabase,summaryData,eligibleLesson}=await import("/assets/h446-lesson/exit-summary.js?audit=1");
   const {parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
   const [lessons,objectives,vocabulary,exits]=await Promise.all(["lessons","objectives","vocabulary","exit_tickets"].map(async n=>(await fetch("/data/database/"+n+".csv")).text()));
   const db=buildDatabase(lessons,objectives,vocabulary);
   const exitRows=parseCurriculumCsv(exits,["course","lesson_id","status"]).filter(r=>r.course==="H446");
   const lessonRows=parseCurriculumCsv(lessons,["course","lesson_id","route_status","next_taught_lesson_id"]).filter(r=>r.course==="H446");
   const objectiveRows=parseCurriculumCsv(objectives,["course","lesson_id","objective_order","objective_text"]).filter(r=>r.course==="H446");
   const normalize=t=>{t=t.trim().replace(/[;.]+$/,"");return t?t[0].toUpperCase()+t.slice(1)+(/[?!]$/.test(t)?"":"."):"";};
   const results=[];
   for(let i=0;i<ids.length;i+=12)await Promise.all(ids.slice(i,i+12).map(async id=>{
    const html=await(await fetch("/lessons/h446/lesson-"+id+"/index.html")).text(),doc=new DOMParser().parseFromString(html,"text/html");
    const state=exitRows.find(r=>r.lesson_id===id).status,eligible=eligibleLesson("H446",id,doc),data=summaryData(db,"H446",id);
    const expected=objectiveRows.filter(r=>r.lesson_id===id).sort((a,b)=>Number(a.objective_order)-Number(b.objective_order)).map(r=>normalize(r.objective_text)).filter(Boolean);
    const lesson=lessonRows.find(r=>r.lesson_id===id),next=lessonRows.find(r=>r.lesson_id===lesson.next_taught_lesson_id);
    results.push({id,state,eligible,hasExit:!!doc.getElementById("exit"),recapMatches:!!data&&JSON.stringify(data.objectives)===JSON.stringify(expected),nextMatches:!data?.preview||data.preview.title===next?.hub_title.trim(),protectedByInventory:state.startsWith("protected")});
   }));
   return results;
  },ids);
  assert.equal(exitAudit.length,298);
  assert.deepEqual(exitAudit.filter(r=>r.eligible&&(!r.hasExit||!r.recapMatches||!r.nextMatches)),[]);
  assert.deepEqual(exitAudit.filter(r=>r.eligible&&r.protectedByInventory),[],"Protected ending must not be replaced");
  const exitTotals={eligible:exitAudit.filter(r=>r.eligible).length,protected:exitAudit.filter(r=>!r.eligible).length,eligibleProposedAlternatives:exitAudit.filter(r=>r.eligible&&r.state==="proposed").length,eligibleRetainedAlternatives:exitAudit.filter(r=>r.eligible&&r.state==="retained").length};
  const exitPage=await browser.newPage({viewport:{width:1600,height:900}});
  const exitRequests=[];exitPage.on("request",r=>{if(r.url().includes("/data/database/exit_tickets.csv"))exitRequests.push(r.url());});
  await exitPage.goto(url("001")+"#exit",{waitUntil:"networkidle"});
  await exitPage.waitForSelector("#exit[data-exit-summary-database=true] .exit-summary-objectives li",{state:"attached"});
  const beforeExit=await exitPage.locator("#exit .exit-summary-objectives li").allTextContents();
  const exitSource=parseCurriculumCsv(fs.readFileSync("data/database/objectives.csv","utf8"),["course","lesson_id","objective_order","objective_text"]);
  const exitRow=exitSource.find(r=>r.course==="H446"&&r.lesson_id==="001"&&r.objective_order==="1");
  exitRow.objective_text="TEST ONLY: "+exitRow.objective_text;
  const exitKeys=Object.keys(exitSource[0]),exitQuote=s=>'"'+String(s).replaceAll('"','""')+'"';
  const exitBody=[exitKeys.map(exitQuote).join(","),...exitSource.map(r=>exitKeys.map(k=>exitQuote(r[k])).join(","))].join("\n")+"\n";
  await exitPage.route("**/data/database/objectives.csv",route=>route.fulfill({status:200,contentType:"text/csv",body:exitBody}));
  await exitPage.goto(url("001")+"?exit-mutation=1#exit",{waitUntil:"networkidle"});
  await exitPage.waitForSelector("#exit[data-exit-summary-database=true] .exit-summary-objectives li",{state:"attached"});
  const afterExit=await exitPage.locator("#exit .exit-summary-objectives li").allTextContents();
  assert.equal(afterExit[0],"TEST ONLY: "+beforeExit[0][0].toLowerCase()+beforeExit[0].slice(1));
  assert.deepEqual(afterExit.slice(1),beforeExit.slice(1));
  await exitPage.unroute("**/data/database/objectives.csv");
  await exitPage.goto(url("214")+"#exit",{waitUntil:"networkidle"});
  assert.equal(await exitPage.locator("#exit[data-exit-summary-database=true]").count(),0);
  assert.deepEqual(exitRequests,[],"Alternative exit summaries must not become a competing source");
  await exitPage.close();
  fs.writeFileSync("qa-output/h446-objective-connection/exit-summary.json",JSON.stringify({exitTotals,exitAudit,beforeExit,afterExit},null,2)+"\n");
  console.log("H446_EXISTING_EXIT_SUMMARY_CONNECTION "+JSON.stringify({routes:exitAudit.length,exitTotals,protectedIds:exitAudit.filter(r=>!r.eligible).map(r=>r.id),mutation:true,protectedRuntimePreserved:true,alternativeTableNotConsumed:true}));
  await codeAuditPage.close();
  console.log("H446_EXAMPLE_CONNECTION "+JSON.stringify({registered:[358,356],stageMutations,runtimeReports:coreReports.map(r=>({id:r.id,i_do:r.core.i_do,we_do:r.core.we_do}))}));
  console.log("H446_CORE_CONNECTION "+JSON.stringify({registered:[879,1101,830,358,356],runtimeReports:coreReports,mutation:cr,rollbackUnchanged:true}));
  reports.push(...coreReports);
  console.log("H446_OBJECTIVE_CONNECTION "+JSON.stringify({registeredRoutes:298,registeredObjectives:879,actualBrowserReports:reports,mutation,protectedPreserved:true,rollbackUnchanged:true}));
 }finally{await browser.close();fs.mkdirSync("qa-output/h446-objective-connection",{recursive:true});fs.writeFileSync("qa-output/h446-objective-connection/report.json",JSON.stringify(reports,null,2)+"\n");}
})().catch(e=>{console.error(e);process.exitCode=1;});
