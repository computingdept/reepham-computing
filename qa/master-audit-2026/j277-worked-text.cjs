"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/j277-worked-text";
const excluded=new Set(["018","035","050","094","113","120","143","156","157"]);
const phases=["i_do","we_do"],norm=s=>String(s??"").replace(/\s+/g," ").trim();
const cache=new Map();
function fields(row,id,phase){
 const out=[];
 for(const path of JSON.parse(row.authoring_source_paths)){
  if(!path.endsWith(".json")||!path.startsWith("lessons/j277/")||!fs.existsSync(path))continue;
  if(!cache.has(path))cache.set(path,JSON.parse(fs.readFileSync(path,"utf8")));
  const lesson=cache.get(path)[id];if(!lesson)continue;
  const walk=(x,p)=>{if(typeof x==="string"){if(x.trim())out.push({path,field:p,value:x});}else if(Array.isArray(x))x.forEach((v,i)=>walk(v,[...p,i]));else if(x&&typeof x==="object")Object.entries(x).forEach(([k,v])=>walk(v,[...p,k]));};
  for(const key of phase==="i_do"?["m","codeModelling"]:["w","wTitles","wSteps","codeModelling"]){
   if(key==="codeModelling"){const k=phase==="i_do"?"ido":"wedo";walk(lesson[key]?.[k],[id,key,k]);}
   else walk(lesson[key],[id,key]);
  }
 }
 return out;
}
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const sources=Object.fromEntries(phases.map(p=>[p,fs.readFileSync("data/database/"+p+".csv","utf8")]));
 const rows=Object.fromEntries(phases.map(p=>[p,parseCurriculumCsv(sources[p],[]).filter(r=>r.course==="J277"&&!excluded.has(r.lesson_id))]));
 const ids=[...new Set(phases.flatMap(p=>rows[p].map(r=>r.lesson_id)))].sort();
 const browser=await chromium.launch({headless:true}),results={};let cursor=0;
 try{
  const worker=async()=>{
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   try{
    while(cursor<ids.length){
     const id=ids[cursor++];await page.goto(origin+"/lessons/j277/lesson-"+id+"/index.html?j277-central-worked-text=0#i-do",{waitUntil:"networkidle",timeout:90000});await page.locator("#i-do").waitFor({state:"attached",timeout:30000});
     const lessonRows=Object.fromEntries(phases.map(p=>[p,rows[p].filter(r=>r.lesson_id===id).map(r=>({...r,fields:fields(r,id,p)}))]));
     const result=await page.evaluate(async({id,lessonRows,sources})=>{
      const m=await import("/data/database/central-j277-worked-text.mjs"),{parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
      const norm=s=>String(s??"").replace(/\s+/g," ").trim();
      const candidates=[],held=[],proof=[];let mutations=0;
      const make=()=>{const d=document.implementation.createHTMLDocument("");for(const key of ["i-do","we-do"])d.body.append(document.getElementById(key).cloneNode(true));return d;};
      const rows=Object.fromEntries(m.phases.map(p=>[p,parseCurriculumCsv(sources[p],[])])),quote=v=>'"'+String(v??"").replaceAll('"','""')+'"',serialize=rs=>{const head=Object.keys(rs[0]);return [head,...rs.map(r=>head.map(k=>r[k]))].map(row=>row.map(quote).join(",")).join("\n")+"\n";};
      for(const phase of m.phases){
       const prefix=phase==="i_do"?"ido":"wedo",root=document.getElementById(phase==="i_do"?"i-do":"we-do");
       for(const r of lessonRows[phase]){
        if(JSON.parse(r.reference_code).length||JSON.parse(r.stage_code).length)continue;
        const ex=root.querySelectorAll("."+prefix+"-example")[Number(r.example_order)-1];
        const stage=[...ex?.querySelectorAll("."+prefix+"-step,.model-stage")||[]].filter(el=>!el.parentElement.closest("."+prefix+"-step,.model-stage"))[Number(r.stage_order)-1];
        const nodes=[...stage?.querySelectorAll("h1,h2,h3,h4,p,li,td,th,pre")||[]].filter(n=>!n.closest("svg,button")&&!n.querySelector("h1,h2,h3,h4,p,li,td,th,pre")&&n.textContent.trim());
        const matches=r.fields.filter(f=>nodes.some(n=>norm(n.textContent)===norm(f.value))&&norm(r.stage_text).includes(norm(f.value)));
        if(matches.length!==1)continue;
        const key=[phase,id,r.example_order,r.stage_order].join(":");candidates.push(key);
        const c=matches[0],path=c.field,exn=Number(r.example_order)-1,stn=Number(r.stage_order)-1;
        // Ordinal ownership, not text similarity. Generic model stage or
        // guided-stage explanation / final answer only.
        const owner=phase==="i_do"?path[1]==="m"&&path[2]==="st"&&path[3]===stn:path[1]==="wSteps"&&path[2]===exn&&path[3]===stn&&path[4]===1||path[1]==="w"&&path[2]===exn&&stn===1&&(path[3]===1||path[3]===2);
        if(!owner){held.push([key,"ordinal ownership not proven"]);continue;}
        const p=await m.captureWorkedText(document,phase,r,c);
        if(!p){held.push([key,"exact editable slice not proven"]);continue;}
        proof.push(p);
       }
      }
      const d=make(),before=d.body.innerHTML,baseline=await m.applyWorkedText(d,id,sources,proof);
      if(before!==d.body.innerHTML||baseline.held.length||baseline.connected.length!==proof.length)throw Error("Baseline drift "+id);
      for(const p of proof){
       const rs=rows[p.phase],r=rs.find(r=>r.course==="J277"&&r.lesson_id===id&&r.example_order===p.example_order&&r.stage_order===p.stage_order),next={...r,stage_text:r.stage_text.slice(0,r.stage_text.length-p.suffix.length)+" [TEST ONLY]"+p.suffix},changed={...sources,[p.phase]:serialize(rs.map(x=>x===r?next:x))};
       const test=make(),expected=make(),prefix=p.phase==="i_do"?"ido":"wedo",root=expected.getElementById(p.phase==="i_do"?"i-do":"we-do"),ex=root.querySelectorAll("."+prefix+"-example")[Number(p.example_order)-1],stage=[...ex.querySelectorAll("."+prefix+"-step,.model-stage")].filter(el=>!el.parentElement.closest("."+prefix+"-step,.model-stage"))[Number(p.stage_order)-1],node=[...stage.querySelectorAll("h1,h2,h3,h4,p,li,td,th,pre")].filter(n=>!n.closest("svg,button")&&!n.querySelector("h1,h2,h3,h4,p,li,td,th,pre")&&n.textContent.trim())[p.nodeIndex];
       // Independently test only the selected leaf changes, all other
       // DOM attributes, diagrams, code and hidden stages stay identical.
       const walker=expected.createTreeWalker(node,4);let last=null;for(let t=walker.nextNode();t;t=walker.nextNode())last=t;
       if(!last)throw Error("Missing text leaf");last.data+=" [TEST ONLY]";
       const report=await m.applyWorkedText(test,id,changed,proof);
       if(report.held.length||report.connected.length!==proof.length||test.body.innerHTML!==expected.body.innerHTML)throw Error("Isolated mutation failed "+JSON.stringify(p));
       const restored=make();await m.applyWorkedText(restored,id,sources,proof);if(restored.body.innerHTML!==before)throw Error("Restoration failed "+id);
       mutations++;
      }
      return {candidates,held,proof,mutations};
     },{id,lessonRows,sources});
     results[id]=result;
     if(result.candidates.length)console.log("J277_WORKED_TEXT_ROUTE "+id+" "+JSON.stringify({candidates:result.candidates.length,linked:result.proof.length,held:result.held,mutations:result.mutations}));
    }
   }finally{await page.close();}
  };await Promise.all(Array.from({length:4},worker));
 }finally{await browser.close();}
 const sorted=Object.fromEntries(ids.map(id=>[id,results[id]])),all=Object.values(sorted),proof=Object.fromEntries(ids.filter(id=>sorted[id].proof.length).map(id=>[id,sorted[id].proof])),summary={candidates:all.flatMap(x=>x.candidates).length,linked:all.flatMap(x=>x.proof).length,held:all.flatMap(x=>x.held),mutations:all.reduce((s,x)=>s+x.mutations,0),byPhase:Object.fromEntries(phases.map(p=>[p,all.flatMap(x=>x.proof).filter(x=>x.phase===p).length]))};
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/worked-text-placement-register.json",JSON.stringify({baseline:"3a5b4cacd78745095c1027f1239e7a8a2bd0ac02",status:"detached_validation_only",proof,summary},null,2)+"\n");console.log("J277_WORKED_TEXT "+JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1;});
