"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),crypto=require("node:crypto"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/j277-worked-code";
const phases=["i_do","we_do"],key=(p,r)=>[p,r.lesson_id,r.example_order,r.stage_order].join(":");
const hash=s=>crypto.createHash("sha256").update(s).digest("hex");
const clean=s=>String(s??"").replace(/\r\n/g,"\n").trim();
const cache=new Map();
function owner(r,p){
 const paths=JSON.parse(r.authoring_source_paths);
 const candidates=paths.filter(x=>/^lessons\/j277\/autumn[12]-\d+(?:-\d+)?\.json$/.test(x)&&fs.existsSync(x));
 if(candidates.length!==1)return {kind:paths.includes(r.source_path)?"static_html":"unresolved_source",paths};
 const path=candidates[0];if(!cache.has(path))cache.set(path,JSON.parse(fs.readFileSync(path,"utf8")));
 const l=cache.get(path)[r.lesson_id];if(!l)return {kind:"missing_lesson",paths};
 const e=Number(r.example_order)-1,s=Number(r.stage_order)-1;
 const model=p==="i_do"?(e===0?l.codeModelling?.ido:null):l.codeModelling?.wedo?.[e];
 if(!model||!Array.isArray(model.steps)||!model.steps[s])return {kind:"no_ordinal_code_model",path};
 const step=model.steps[s],field=p==="i_do"?[r.lesson_id,"codeModelling","ido","steps",s]:[r.lesson_id,"codeModelling","wedo",e,"steps",s];
 return {kind:"authored_code_model",path,field,count:model.steps.length,code:typeof step.code==="string"?step.code:null,displayCode:typeof step.displayCode==="string"?step.displayCode:null,title:step.title,explanation:step.explanation,scaffold:typeof model.scaffold==="string"?model.scaffold:null,dependentFields:[...Object.keys(model).filter(k=>!["steps","question","scaffold"].includes(k)),...Object.keys(step).filter(k=>!["title","explanation","code","displayCode"].includes(k)).map(k=>"step."+k)]};
}
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const held=[...JSON.parse(fs.readFileSync("/tmp/j277-code-wide/held-register.json","utf8")),...JSON.parse(fs.readFileSync("/tmp/j277-code-early/held-register.json","utf8"))].filter(x=>x[1]==="code or code-model relationship");
 const wanted=new Set(held.map(x=>x[0]));assert.equal(held.length,456);assert.equal(wanted.size,456);
 const active=new Set(["j277-worked-text-placement-register.json","j277-worked-text-wide-placement-register.json","j277-worked-text-early-placement-register.json"].flatMap(p=>Object.values(JSON.parse(fs.readFileSync("data/database/"+p,"utf8")).proof).flat().map(r=>key(r.phase,r))));
 assert.equal(active.size,1053);assert.ok([...wanted].every(k=>!active.has(k)));
 const rows=phases.flatMap(p=>parseCurriculumCsv(fs.readFileSync("data/database/"+p+".csv","utf8"),[]).filter(r=>r.course==="J277"&&wanted.has(key(p,r))).map(r=>({...r,phase:p,key:key(p,r),owner:owner(r,p)})));
 assert.equal(rows.length,456);assert.equal(new Set(rows.map(r=>r.key)).size,456);
 const ids=[...new Set(rows.map(r=>r.lesson_id))].sort(),results=[];let cursor=0;const browser=await chromium.launch({headless:true});
 try{
  const worker=async()=>{const page=await browser.newPage({viewport:{width:1600,height:900}});try{while(cursor<ids.length){
   const id=ids[cursor++];await page.goto(origin+"/lessons/j277/lesson-"+id+"/index.html?j277-central-worked-text=0#i-do",{waitUntil:"networkidle",timeout:90000});await page.locator("#i-do").waitFor({state:"attached",timeout:30000});
   const checked=await page.evaluate(rs=>{
    const clean=s=>String(s??"").replace(/\r\n/g,"\n").trim(),equal=(a,b)=>JSON.stringify(a.map(clean))===JSON.stringify(b.map(clean));
    const code=el=>Array.from(el?.querySelectorAll("[data-authored-trace-source],pre code,pre:not(:has(code))")||[]).filter(n=>n.hasAttribute("data-authored-trace-source")||!n.closest("[data-authored-trace-source]")).map(n=>{if(n.hasAttribute("data-authored-trace-source"))return clean(n.getAttribute("data-authored-trace-source"));const lines=[...n.querySelectorAll(".nl-erl-line")];return clean(lines.length?lines.map(l=>l.textContent).join("\n"):n.textContent);}).filter(Boolean);
    return rs.map(r=>{
     const prefix=r.phase==="i_do"?"ido":"wedo",root=document.getElementById(r.phase==="i_do"?"i-do":"we-do"),ex=root?.querySelectorAll("."+prefix+"-example")[Number(r.example_order)-1],stages=[...ex?.querySelectorAll("."+prefix+"-step,.model-stage")||[]].filter(el=>!el.parentElement.closest("."+prefix+"-step,.model-stage")),stage=stages[Number(r.stage_order)-1],ref=ex?.querySelector("."+prefix+"-reference");
     const refCode=code(ref),stageCode=code(stage),dbRef=JSON.parse(r.reference_code),dbStage=JSON.parse(r.stage_code);
     const o=r.owner,codeMatch=o.code!==null&&typeof o.code==="string"&&dbStage.length===1&&clean(dbStage[0])===clean(o.code)&&stageCode.length===1&&clean(stageCode[0])===clean(o.code);
     const countMatch=!!stage&&stages.length===o.count;
     const texts=stage?[...stage.querySelectorAll("h1,h2,h3,h4,p")].filter(n=>!n.closest("svg,button")).map(n=>n.textContent):[];
     const exactTitle=typeof o.title==="string"&&texts.includes(o.title),exactExplanation=typeof o.explanation==="string"&&texts.includes(o.explanation);
     const special=o.dependentFields?.length>0||o.displayCode!==null&&o.displayCode!==undefined;
     const captureParity=!!stage&&equal(refCode,dbRef)&&equal(stageCode,dbStage);
     const classification=!stage?"rendered_stage_missing":o.kind!=="authored_code_model"?o.kind:!countMatch?"stage_ordinal_mismatch":!captureParity?"rendered_capture_mismatch":!codeMatch?"code_value_or_display_mismatch":special?"specialist_dependencies_review":!exactTitle||!exactExplanation?"text_slot_review":"exact_simple_code_candidate";
     return {key:r.key,lesson:r.lesson_id,phase:r.phase,classification,owner:o.kind,path:o.path,field:o.field,countMatch,captureParity,codeMatch,exactTitle,exactExplanation,dependentFields:o.dependentFields||[],referenceCodeCount:dbRef.length,stageCodeCount:dbStage.length,dbStage,stageCode,sourceCode:o.code,sourceDisplayCode:o.displayCode};
    });
   },rows.filter(r=>r.lesson_id===id));
   results.push(...checked.map(r=>{const {dbStage,stageCode,sourceCode,sourceDisplayCode,...rest}=r;return {...rest,dbHash:hash(JSON.stringify(dbStage)),renderedHash:hash(JSON.stringify(stageCode)),sourceHash:typeof sourceCode==="string"?hash(sourceCode):null,displayHash:typeof sourceDisplayCode==="string"?hash(sourceDisplayCode):null};}));console.log("J277_CODE_ROUTE "+id+" "+JSON.stringify({records:checked.length,exact:checked.filter(r=>r.classification==="exact_simple_code_candidate").length,parity:checked.filter(r=>r.captureParity).length}));
  }}finally{await page.close();}};await Promise.all(Array.from({length:6},worker));
 }finally{await browser.close();}
 assert.equal(results.length,456);assert.equal(new Set(results.map(r=>r.key)).size,456);
 results.sort((a,b)=>a.key.localeCompare(b.key));const summary={records:results.length,routes:ids.length,byClassification:Object.fromEntries([...new Set(results.map(r=>r.classification))].map(c=>[c,results.filter(r=>r.classification===c).length])),captureParity:results.filter(r=>r.captureParity).length,exactCode:results.filter(r=>r.codeMatch).length};
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/code-source-register.json",JSON.stringify({baseline:"581005036c3f86831bd39aab0fdb6d5338ea3ff2",status:"read_only_source_audit_not_activation",summary,records:results},null,2)+"\n");console.log("J277_WORKED_CODE_AUDIT "+JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1;});
