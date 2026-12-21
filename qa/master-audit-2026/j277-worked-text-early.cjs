"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/j277-worked-text-early";
const excluded=new Set(["018","035","050","094","113","120","143","156","157"]);
const phases=["i_do","we_do"],norm=s=>String(s??"").replace(/\s+/g," ").trim();
const cache=new Map();
const existing=JSON.parse(fs.readFileSync("data/database/j277-worked-text-placement-register.json","utf8")).proof;
function owner(row,id){
 const paths=JSON.parse(row.authoring_source_paths).filter(p=>/^lessons\/j277\/autumn[12]-\d+(?:-\d+)?\.json$/.test(p)&&fs.existsSync(p));
 if(paths.length!==1)return null;
 const path=paths[0];if(!cache.has(path))cache.set(path,JSON.parse(fs.readFileSync(path,"utf8")));
 const lesson=cache.get(path)[id];
 if(!lesson||lesson.isAssessment)return null;
 // Only the ordinary authored generic renderer; interactive replacement
 // ownership must be proved independently, never guessed from matching text.
 return {path,model:lesson.m,w:lesson.w,wSteps:lesson.wSteps,code:!!lesson.codeModelling};
}
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const sources=Object.fromEntries(phases.map(p=>[p,fs.readFileSync("data/database/"+p+".csv","utf8")]));
 const rows=Object.fromEntries(phases.map(p=>[p,parseCurriculumCsv(sources[p],[]).filter(r=>r.course==="J277"&&Number(r.lesson_id)<18&&!excluded.has(r.lesson_id))]));
 const ids=[...new Set(phases.flatMap(p=>rows[p].map(r=>r.lesson_id)))].sort();
 const browser=await chromium.launch({headless:true}),results={};let cursor=0;
 try{
  const worker=async()=>{
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   try{
    while(cursor<ids.length){
     const id=ids[cursor++];await page.goto(origin+"/lessons/j277/lesson-"+id+"/index.html?j277-central-worked-text=0#i-do",{waitUntil:"networkidle",timeout:90000});await page.locator("#i-do").waitFor({state:"attached",timeout:30000});
     const lessonRows=Object.fromEntries(phases.map(p=>[p,rows[p].filter(r=>r.lesson_id===id).map(r=>({...r,owner:owner(r,id)}))]));
     const quote=v=>'"'+String(v??"").replaceAll('"','""')+'"';
     const localSources=Object.fromEntries(phases.map(p=>{const rs=rows[p].filter(r=>r.lesson_id===id);const head=Object.keys(rows[p][0]);return [p,[head,...rs.map(r=>head.map(k=>r[k]))].map(a=>a.map(quote).join(",")).join("\n")+"\n"];}));
     const result=await page.evaluate(async({id,lessonRows,sources,oldProof,staticHtml})=>{
      const m=await import("/data/database/central-j277-worked-text.mjs"),{parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
      const norm=s=>String(s??"").replace(/\s+/g," ").trim();
      const candidates=[],held=[],proof=[];let mutations=0;
      const make=()=>{const d=document.implementation.createHTMLDocument("");for(const key of ["i-do","we-do"])d.body.append(document.getElementById(key).cloneNode(true));return d;};
      const rows=Object.fromEntries(m.phases.map(p=>[p,parseCurriculumCsv(sources[p],[])])),quote=v=>'"'+String(v??"").replaceAll('"','""')+'"',serialize=rs=>{const head=Object.keys(rs[0]);return [head,...rs.map(r=>head.map(k=>r[k]))].map(row=>row.map(quote).join(",")).join("\n")+"\n";};
      const keyOf=(phase,r)=>[phase,id,r.example_order,r.stage_order].join(":");
      const oldKeys=new Set(oldProof.map(p=>keyOf(p.phase,p)));
      const skipped=[];const authored=staticHtml?new DOMParser().parseFromString(staticHtml,"text/html"):null;
      for(const phase of m.phases){
       const prefix=phase==="i_do"?"ido":"wedo",root=document.getElementById(phase==="i_do"?"i-do":"we-do");
       for(const r of lessonRows[phase]){
        const key=keyOf(phase,r),hold=reason=>held.push([key,reason]);
        if(oldKeys.has(key)){skipped.push([key,"already active"]);continue;}
        if(JSON.parse(r.reference_code).length||JSON.parse(r.stage_code).length||r.owner?.code||root?.classList.contains("j277-code-model-phase")){hold("code or code-model relationship");continue;}
        if(r.example_kind==="skills_builder"){hold("Skills Builder replacement ownership");continue;}
        if(!r.owner&&!authored){hold("single authored generic source not proven");continue;}
        const exn=Number(r.example_order)-1,stn=Number(r.stage_order)-1,ex=root?.querySelectorAll("."+prefix+"-example")[exn];
        const stages=[...ex?.querySelectorAll("."+prefix+"-step,.model-stage")||[]].filter(el=>!el.parentElement.closest("."+prefix+"-step,.model-stage"));
        const stage=stages[stn];
        if(!stage||(!authored&&ex.querySelector("pre,code"))||!stage.classList.contains(prefix+"-step")){hold("non-generic stage or embedded code");continue;}
        let {path,model,w,wSteps}=r.owner||{};
        let field,value,target;
        const headings=[...stage.children].filter(n=>n.tagName==="H2"),ps=[...stage.children].filter(n=>n.tagName==="P");
        if(authored){
         path="lessons/j277/lesson-"+id+"/index.html";
         if(r.source_path!==path||JSON.stringify(JSON.parse(r.authoring_source_paths))!==JSON.stringify([path])){hold("static source identity mismatch");continue;}
         const sourceEx=authored.getElementById(phase==="i_do"?"i-do":"we-do")?.querySelectorAll("."+prefix+"-example")[exn];
         const sourceStages=[...sourceEx?.querySelectorAll("."+prefix+"-step,.model-stage")||[]].filter(el=>!el.parentElement.closest("."+prefix+"-step,.model-stage"));
         const sourceStage=sourceStages[stn];if(!sourceStage||sourceStages.length!==stages.length){hold("static source stage order mismatch");continue;}
         const sourcePs=[...sourceStage.children].filter(n=>n.tagName==="P"),sourceHs=[...sourceStage.children].filter(n=>n.tagName==="H2");
         const tag=sourcePs.length===1?"p":sourcePs.length===0&&sourceHs.length===1?"h2":null;
         const sourceNode=tag==="p"?sourcePs[0]:tag==="h2"?sourceHs[0]:null;
         if(!sourceNode||sourceNode.querySelector("pre,code,svg,button,a,input,textarea,select")){hold("static text slot not unique/safe");continue;}
         target=tag==="p"&&ps.length===1?ps[0]:tag==="h2"&&headings.length===1?headings[0]:null;
         value=sourceNode.textContent;field=[phase,exn,stn,tag,0];
        }else if(phase==="i_do"&&exn===0&&Array.isArray(model?.st)&&stages.length===model.st.length&&headings.length===1&&ps.length<=1){
         field=[id,"m","st",stn];value=model.st[stn];target=ps[0]||headings[0];
        }else if(phase==="we_do"&&stage.classList.contains("j277-cpu-guided-step")&&Array.isArray(wSteps?.[exn])&&stages.length===wSteps[exn].length&&ps.length===1){
         field=[id,"wSteps",exn,stn,1];value=wSteps[exn][stn]?.[1];target=ps[0];
        }else if(phase==="we_do"&&stages.length===2&&stn===1&&Array.isArray(w?.[exn])&&[2,3].includes(w[exn].length)&&headings.length===1&&ps.length<=1&&stage.querySelector(".wedo-step-label")?.textContent==="CHECK · MODEL ANSWER"){
         const n=w[exn].length-1;field=[id,"w",exn,n];value=w[exn][n];target=ps[0]||headings[0];
        }else{hold(phase==="we_do"&&stn===0&&stages.length===2&&stage.querySelector(".wedo-step-label")?.textContent==="YOUR TURN · THINK AND WRITE"?"shared renderer instruction, not lesson-specific content":"generic editable stage ownership not proven");continue;}
        if(typeof value!=="string"||!value.trim()||target?.textContent!==value){hold("exact authored text/DOM mismatch");continue;}
        // Exact ordinal, exact authored field and a unique safe editable DOM leaf.
        candidates.push(key);
        const p=await m.captureWorkedText(document,phase,r,{path,field,value});
        if(!p){hold("exact editable slice not proven");continue;}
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
      return {candidates,held,proof,mutations,skipped};
     },{id,lessonRows,sources:localSources,oldProof:existing[id]||[],staticHtml:["001","002"].includes(id)?fs.readFileSync("lessons/j277/lesson-"+id+"/index.html","utf8"):null});
     results[id]=result;
     console.log("J277_WORKED_TEXT_EARLY_ROUTE "+id+" "+JSON.stringify({candidates:result.candidates.length,linked:result.proof.length,held:result.held.length,alreadyActive:result.skipped.length,mutations:result.mutations}));
    }
   }finally{await page.close();}
  };await Promise.all(Array.from({length:6},worker));
 }finally{await browser.close();}
 const sorted=Object.fromEntries(ids.map(id=>[id,results[id]])),all=Object.values(sorted),proof=Object.fromEntries(ids.filter(id=>sorted[id].proof.length).map(id=>[id,sorted[id].proof])),held=all.flatMap(x=>x.held),summary={eligible:all.reduce((n,x)=>n+x.proof.length+x.held.length+x.skipped.length,0),candidates:all.flatMap(x=>x.candidates).length,newPassed:all.flatMap(x=>x.proof).length,alreadyActive:all.flatMap(x=>x.skipped).length,held:held.length,heldByReason:Object.fromEntries([...new Set(held.map(x=>x[1]))].map(reason=>[reason,held.filter(x=>x[1]===reason).length])),mutations:all.reduce((n,x)=>n+x.mutations,0),byPhase:Object.fromEntries(phases.map(p=>[p,all.flatMap(x=>x.proof).filter(x=>x.phase===p).length])),routes:Object.keys(proof).length};
 assert.equal(summary.eligible,183);assert.equal(summary.eligible-summary.alreadyActive,106);assert.equal(summary.alreadyActive,77);assert.equal(summary.newPassed,summary.mutations);
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/worked-text-early-placement-register.json",JSON.stringify({baseline:"3bccaf86996f8166f295e06b15fa54164c1c280b",status:"detached_validation_only",proof,summary},null,2)+"\n");fs.writeFileSync(out+"/held-register.json",JSON.stringify(held,null,2)+"\n");console.log("J277_WORKED_TEXT_EARLY "+JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1;});
