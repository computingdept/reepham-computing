"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{chromium}=require("playwright");
function locate(root,name){const matches=[];for(const e of fs.readdirSync(root,{withFileTypes:true})){const p=path.join(root,e.name);if(e.isDirectory())matches.push(...locate(p,name));else if(e.name===name)matches.push(p);}return matches;}
const [oldRoot,liveRoot]=process.argv.slice(2),oldFiles=locate(oldRoot,"structured-code.json"),liveFiles=locate(liveRoot,"report.json");assert.equal(oldFiles.length,1);assert.equal(liveFiles.length,1);
const old=JSON.parse(fs.readFileSync(oldFiles[0],"utf8")).codeAudit,live=JSON.parse(fs.readFileSync(liveFiles[0],"utf8")).results;
assert.equal(old.length,298);assert.equal(live.length,298);
const key=(id,t,r)=>[id,t,r.example,r.stage].join(":");
const map=new Map();for(const r of old)for(const t of ["i_do","we_do"])for(const s of r.code[t].connected)map.set(key(r.id,t,s),s);
assert.equal(map.size,300);
const active=[],recoverable=[],other=[];
for(const r of live)for(const t of ["i_do","we_do"]){
 for(const s of r.core.structured_code[t].connected)active.push({id:r.id,t,...s,previous:map.has(key(r.id,t,s))});
 for(const s of r.core.structured_code[t].retained){
  const previous=map.get(key(r.id,t,s));
  (previous?recoverable:other).push({id:r.id,t,...s,previous:previous||null});
 }
}
assert.equal(active.length,276);assert.equal(recoverable.length+other.length,129);
const counts=arr=>arr.reduce((a,r)=>(a[r.t+":"+r.reason]=(a[r.t+":"+r.reason]||0)+1,a),{});
const summary={active:active.length,activePreviouslyVerified:active.filter(r=>r.previous).length,previouslyVerifiedHeld:recoverable.length,otherHeld:other.length,recoverableReasons:counts(recoverable),otherReasons:counts(other)};
console.log("H446_HELD_RECONCILIATION "+JSON.stringify(summary));console.log("H446_HELD_IDENTITIES "+JSON.stringify(recoverable));
(async()=>{
const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1600,height:900}}),evidence=[];
try{
const groups=new Map();for(const r of recoverable){const k=r.t+":"+r.reason+":"+r.previous.layout+":"+r.previous.reference;if(!groups.has(k))groups.set(k,[]);const group=groups.get(k);if(group.length<2&&!group.some(x=>x.id===r.id))group.push(r);}
for(const r of recoverable){
 const phase=r.t.replace("_","-");
 await page.goto("http://127.0.0.1:8765/lessons/h446/lesson-"+r.id+"/index.html#"+phase,{waitUntil:"networkidle"});
 await page.waitForFunction(()=>!!window.H446CentralObjectiveReport);
 const e=await page.evaluate(async r=>{
  const raw=await(await fetch(location.pathname)).text(),d=new DOMParser().parseFromString(raw,"text/html"),p=r.t==="i_do"?"ido":"wedo",root="#"+r.t.replace("_","-")+" ."+p+"-example";
  const capture=doc=>{const owner=doc.querySelectorAll(root)[r.example-1],ref=owner?.querySelector("."+p+"-reference"),stage=owner?.querySelectorAll("."+p+"-step")[r.stage-1];return {reference:ref?.outerHTML.slice(0,12000),stage:stage?.outerHTML.slice(0,12000)};};
  return {original:capture(d),live:capture(document),actual:window.H446CentralObjectiveReport?.core?.structured_code?.[r.t]};
 },r);
 evidence.push({candidate:r,...e});
}
}finally{await browser.close();}
const out="qa-output/h446-final-held-code-reconciliation";fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify({summary,active,recoverable,other,evidence},null,2));for(const e of evidence)console.log("H446_HELD_SAMPLE "+JSON.stringify({candidate:e.candidate,original:e.original,live:e.live}).slice(0,10000));
})().catch(e=>{console.error(e);process.exitCode=1;});
