"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-ordinary-core-coverage";
const ids=Array.from({length:320},(_,i)=>i+1).filter(n=>![36,37].includes(n)&&!(n>=161&&n<=180)).map(n=>String(n).padStart(3,"0"));
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const browser=await chromium.launch({headless:true}),results=[];let cursor=0;
 try{
 const worker=async()=>{const page=await browser.newPage({viewport:{width:1600,height:900}});try{while(cursor<ids.length){
 const id=ids[cursor++];
 try{
 await page.goto(origin+"/lessons/h446/lesson-"+id+"/index.html#i-do",{waitUntil:"domcontentloaded",timeout:90000});
 await page.waitForFunction(()=>!!window.H446CentralObjectiveReport,null,{timeout:30000});
 const report=await page.evaluate(()=>window.H446CentralObjectiveReport);
 results.push({id,report});
 }catch(e){results.push({id,error:String(e.message)});}
 }}finally{await page.close();}};
 await Promise.all(Array.from({length:6},worker));
 }finally{await browser.close();}
 const errors=results.filter(r=>r.error||r.report?.error||r.report?.protected).map(r=>({id:r.id,error:r.error||r.report?.error||"protected"}));
 const rowKey=(table,r)=>[r.lesson_id,...(table==="i_do"||table==="we_do"?[r.example_order,r.stage_order]:[r.term_order||r.stage_order||r.objective_order])].join(":");
 const configs=[
 ["objectives","objectives",r=>[r.report,r.report.additionalObjectives],x=>x.order??x],
 ["vocabulary_full","vocabulary",r=>[r.report.core.vocabulary,r.report.core.vocabulary_legacy,r.report.core.vocabulary_standard],x=>x.order??x],
 ["vocabulary_recall_only","vocabulary",r=>[r.report.core.vocabulary_recall_only],x=>x.order??x],
 ["new_learning","new_learning",r=>[r.report.core.new_learning,r.report.core.new_learning_standard,r.report.core.new_learning_composite],x=>x.order??x],
 ["i_do_text","i_do",r=>[r.report.core.i_do,r.report.core.example_prose.i_do],x=>x.example+":"+x.stage],
 ["we_do_text","we_do",r=>[r.report.core.we_do,r.report.core.example_prose.we_do],x=>x.example+":"+x.stage],
 ["i_do_code","i_do",r=>[r.report.core.structured_code.i_do],x=>x.example+":"+x.stage],
 ["we_do_code","we_do",r=>[r.report.core.structured_code.we_do],x=>x.example+":"+x.stage]];
 const summary={routes:results.length,errors,phases:{}},detail={};
 for(const [name,table,select,key] of configs){
 const rows=parseCurriculumCsv(fs.readFileSync("data/database/"+table+".csv","utf8"),[]).filter(r=>r.course==="H446"&&ids.includes(r.lesson_id));
 const relevant=rows.filter(r=>!name.endsWith("_code")||JSON.parse(r.stage_code||"[]").length>0);
 const expected=new Set(relevant.map(r=>rowKey(table,r))),active=new Set(),holds=new Map(),changed=[];
 for(const r of results){if(!r.report||r.report.error||r.report.protected)continue;for(const report of select(r)){
 if(!report)continue;
 for(const x of report.connected||[])active.add(r.id+":"+key(x));
 for(const x of report.retained||[]){const k=r.id+":"+key(x);if(!holds.has(k))holds.set(k,[]);holds.get(k).push(x.reason||"retained");}
 if(report.changed)changed.push({id:r.id,changed:report.changed});
 }}
 const unresolved=[...expected].filter(k=>!active.has(k)),unmatched=[...active].filter(k=>!expected.has(k));
 const reasons={};for(const k of unresolved){const reason=[...new Set(holds.get(k)||["No reported placement"])].join(" | ");reasons[reason]=(reasons[reason]||0)+1;}
 summary.phases[name]={sourceRows:relevant.length,uniqueSourceKeys:expected.size,connected:active.size,unmatched,unresolved:unresolved.length,changed,reasons};
 detail[name]={connected:[...active],unresolved:unresolved.map(k=>({key:k,reasons:holds.get(k)||["No reported placement"]}))};
 }
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify({summary,detail,results},null,2));
 console.log("H446_ORDINARY_CORE_COVERAGE "+JSON.stringify(summary));
 assert.equal(results.length,298);assert.equal(errors.length,0);assert.equal(summary.phases.vocabulary_full.connected+summary.phases.vocabulary_recall_only.connected,1399);assert.equal(summary.phases.vocabulary_full.connected,1247);
 assert.ok(summary.phases.i_do_code.connected>=166);assert.ok(summary.phases.we_do_code.connected>=126);assert.ok(summary.phases.i_do_text.connected>=655);assert.ok(summary.phases.we_do_text.connected>=747);assert.ok(summary.phases.new_learning.connected>=1032);assert.ok(summary.phases.i_do_text.connected>=673);assert.ok(summary.phases.we_do_text.connected>=774);assert.ok(summary.phases.new_learning.connected>=1033);
 for(const name of Object.keys(summary.phases))assert.equal(summary.phases[name].changed.length,0,name+" baseline mutations");
})().catch(e=>{console.error(e);process.exitCode=1;});
