"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",reg=JSON.parse(fs.readFileSync("data/database/j277-worked-code-preview-register.json","utf8"));
const phases=["i_do","we_do"],quote=v=>'"'+String(v??"").replaceAll('"','""')+'"';
const serialize=rs=>{const h=Object.keys(rs[0]);return [h,...rs.map(r=>h.map(k=>r[k]))].map(row=>row.map(quote).join(",")).join("\n")+"\n";};
const mutate=s=>{if(/^\s*Line\s*\|/im.test(s)){const lines=s.split("\n"),i=lines.findLastIndex(l=>l.includes("|")&&!/^\s*Line\s*\|/i.test(l));if(i<0)throw Error("No trace row");lines[i]+=" TEST_ONLY";return lines.join("\n");}const lines=s.split("\n"),i=lines.findIndex(l=>l.trim());if(i<0)throw Error("No code");lines[i]+=" // TEST_ONLY";return lines.join("\n");};
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const all=Object.fromEntries(phases.map(p=>[p,parseCurriculumCsv(fs.readFileSync("data/database/"+p+".csv","utf8"),[])]));
 const browser=await chromium.launch({headless:true}),ids=Object.keys(reg.proof);let cursor=0,passed=0;
 try{
 const worker=async()=>{const page=await browser.newPage({viewport:{width:1600,height:900}});try{while(cursor<ids.length){
  const id=ids[cursor++],path="/lessons/j277/lesson-"+id+"/index.html",proof=reg.proof[id],original=JSON.parse(fs.readFileSync(proof[0].path,"utf8"));
  const open=async(flag,nonce)=>{await page.goto(origin+path+(flag===0?"?j277-central-worked-code=0&":"?")+"test="+nonce+"#i-do",{waitUntil:"networkidle",timeout:90000});await page.locator("#i-do").waitFor({state:"attached",timeout:30000});
  // The lesson shell uses document.write; its initial navigation networkidle
  // is not sufficient to establish readiness of the regenerated document.
  await page.waitForFunction(()=>document.readyState==="complete"&&!!document.querySelector("#advance"),null,{timeout:30000});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>{const root=document.querySelector("#i-do");const practical=root?.querySelector(".j277-practical-model");return !practical||(!!practical.querySelector(".j277-erl-line-content")&&!!practical.querySelector(".ido-method[aria-expanded]")&&!!practical.querySelector(".ido-reference[data-rhs-fit-panel]"));},null,{timeout:30000});
  // Require stable full markup; do not remove any presentation attributes.
  let last="",stable=0;for(let i=0;i<40;i++){const s=JSON.stringify((await snap()).phases);if(s===last)stable++;else stable=0;last=s;if(stable>=2)return;await page.waitForTimeout(150);}throw Error("Classroom markup did not settle: "+id+" "+nonce);};
  const snap=async()=>page.evaluate(()=>{const canonical=root=>{const c=root.cloneNode(true);for(const el of c.querySelectorAll("*")){const a=[...el.attributes].map(x=>({name:x.name,value:x.value,ns:x.namespaceURI,local:x.localName})).sort((a,b)=>a.name.localeCompare(b.name));for(const x of a)el.removeAttributeNS(x.ns,x.local);for(const x of a)el.setAttributeNS(x.ns,x.name,x.value);}return c.innerHTML;};return {phases:["i-do","we-do"].map(k=>canonical(document.getElementById(k))),report:window.J277WorkedCodeReport||null};});
  await open(0,"base");const baseline=await snap();await open(1,"unchanged");const unchanged=await snap();assert.deepEqual(unchanged.phases,baseline.phases,id+" unchanged parity");assert.deepEqual(unchanged.report.held,[]);assert.equal(unchanged.report.connected.length,proof.length);
  for(const p of proof.filter((p,i)=>i===0||i===proof.length-1)){
   const model=p.phase==="i_do"?original[id].codeModelling.ido:original[id].codeModelling.wedo[Number(p.example_order)-1],step=model.steps[Number(p.stage_order)-1],next=mutate(step.code);
   // Independent comparison: change only exact authored JSON field in the old renderer.
   const expected=structuredClone(original),e=p.phase==="i_do"?expected[id].codeModelling.ido:expected[id].codeModelling.wedo[Number(p.example_order)-1];e.steps[Number(p.stage_order)-1].code=next;
   const jp="**/autumn2-"+id+".json?*";await page.route(jp,async route=>{const response=await route.fetch();await route.fulfill({response,json:expected});});
   await open(0,p.key+"-expected");const a=await snap();await page.unroute(jp);
   assert.notDeepEqual(a.phases,baseline.phases,p.key+" authored edit visible");assert.equal(a.phases[p.phase==="i_do"?1:0],baseline.phases[p.phase==="i_do"?1:0],p.key+" unaffected phase");
   const cp="**/data/database/"+p.phase+".csv";const rs=all[p.phase].map(r=>r.course==="J277"&&r.lesson_id===id&&r.example_order===p.example_order&&r.stage_order===p.stage_order?{...r,stage_code:JSON.stringify([next])}:r);
   await page.route(cp,async route=>{const response=await route.fetch();await route.fulfill({response,body:serialize(rs)});});
   await open(1,p.key+"-database");const b=await snap();await page.unroute(cp);
   assert.deepEqual(b.report.held,[]);assert.equal(b.report.connected.length,proof.length);assert.deepEqual(b.phases,a.phases,p.key+" database edit must render identically to authored edit");passed++;
   await open(1,p.key+"-restore");assert.deepEqual((await snap()).phases,baseline.phases,p.key+" restored");
  }
  if(id===ids[0]){const cp="**/data/database/i_do.csv";await page.route(cp,r=>r.abort());await open(1,"fail");const fail=await snap();assert.ok(fail.report.error);assert.deepEqual(fail.phases,baseline.phases);await page.unroute(cp);await open(0,"rollback");assert.deepEqual((await snap()).phases,baseline.phases);}
  console.log("J277_CODE_BATCH2_NORMAL_ROUTE "+id+" "+proof.length);
 }}finally{await page.close();}};await Promise.all(Array.from({length:4},worker));
 assert.equal(passed,Object.values(reg.proof).reduce((n,a)=>n+Math.min(a.length,2),0));console.log("J277_CODE_BATCH2_NORMAL "+JSON.stringify({routes:ids.length,mutations:passed,baselineParity:true,authoredRendererParity:true,restored:true,sourceFailure:true,rollback:true,held:reg.held.length}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
