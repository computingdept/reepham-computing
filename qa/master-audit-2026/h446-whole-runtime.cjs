"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),zlib=require("node:zlib");
const {chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-runtime";
fs.mkdirSync(out,{recursive:true});
const register=JSON.parse(zlib.inflateSync(fs.readFileSync("data/database/h446-exact-placement-register.deflate")));
const ids=Object.keys(register).sort(),shard=Number(process.env.H446_SHARD||0),shards=Number(process.env.H446_SHARDS||1);
const selected=ids.filter((id,i)=>i%shards===shard),tables=["objectives","vocabulary","new_learning","i_do","we_do"];
assert.equal(ids.length,298);
async function snapshot(page){
 return page.evaluate(()=>Object.fromEntries(["overview","new-learning","i-do","we-do","vocabulary","you-do","exit"].map(id=>{
  const root=document.getElementById(id);
  if(!root)return [id,null];
  const copy=root.cloneNode(true);
  // Generated presentation counters can differ while a controller is
  // settling. Do not remove any authored text or actual teaching element.
  for(const n of copy.querySelectorAll(".nl-stage-count"))n.remove();
  for(const n of copy.querySelectorAll("[data-rhs-fit-media],[data-rhs-fit-panel],[data-rhs-fit-status]")){
   n.removeAttribute("data-rhs-fit-media");n.removeAttribute("data-rhs-fit-panel");n.removeAttribute("data-rhs-fit-status");
   n.style.removeProperty("--rhs-fit-media-height");n.style.removeProperty("--rhs-fit-panel-height");
   if(!n.getAttribute("style"))n.removeAttribute("style");
  }
  return [id,{text:copy.textContent,media:[...copy.querySelectorAll("svg,pre,table,iframe")].map(n=>n.outerHTML)}];
 })));
}
(async()=>{
 const browser=await chromium.launch({headless:true}),results=[];
 try{
  async function check(id){
   const page=await browser.newPage({viewport:{width:1600,height:900}}),errors=[];
   page.on("pageerror",e=>errors.push(e.message));
   const url=origin+"/lessons/h446/lesson-"+id+"/index.html";
   try{
    await page.goto(url+"#overview",{waitUntil:"networkidle",timeout:20000});
    const before=await snapshot(page);
    errors.length=0;
    await page.goto(url+"?h446-central-delivery=1#overview",{waitUntil:"networkidle",timeout:20000});
    await page.locator("html[data-h446-central-delivery]").waitFor({state:"attached",timeout:10000});
    const report=await page.evaluate(()=>window.H446RegisteredDeliveryReport||null);
    assert.ok(report&&!report.protected,"Registered preview failed");
    const after=await snapshot(page);
    const differences=Object.keys(before).filter(k=>JSON.stringify(before[k])!==JSON.stringify(after[k]));
    for(const [i,t] of tables.entries()){
     assert.equal(report.connected[t]+report.retained.filter(p=>p.table===t).length,register[id][i].length,t+" missing registered placement");
    }
    return {id,report,differences,errors,passed:differences.length===0&&errors.length===0};
   }catch(e){return {id,passed:false,error:String(e),errors};}
   finally{await page.close();}
  }
  for(let i=0;i<selected.length;i+=4){
   results.push(...await Promise.all(selected.slice(i,i+4).map(check)));
  }
  const connected=Object.fromEntries(tables.map(t=>[t,results.reduce((n,r)=>n+(r.report?.connected[t]||0),0)]));
  const retained=Object.fromEntries(tables.map(t=>[t,results.reduce((n,r)=>n+(r.report?.retained.filter(p=>p.table===t).length||0),0)]));
  const failures=results.filter(r=>!r.passed).map(r=>({id:r.id,error:r.error,differences:r.differences,errors:r.errors}));
  const summary={shard,shards,checked:results.length,passed:results.length-failures.length,connected,retained,failures};
  fs.writeFileSync(out+"/shard-"+shard+".json",JSON.stringify({summary,results},null,2)+"\n");
  console.log("H446_WHOLE_RUNTIME "+JSON.stringify(summary));
  assert.equal(results.length,selected.length);
  assert.equal(failures.length,0,"Review flagged classroom routes before release");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
