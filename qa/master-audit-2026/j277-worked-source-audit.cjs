"use strict";
/* READ ONLY: map existing rendered capture identities to authored JSON fields
 and current DOM slots. Candidates are not approved delivery relationships.
 Never use flattened stage text as HTML or overwrite code/visuals. */
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/j277-worked-source-audit";
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
const excluded=new Set(["018","035","050","094","113","120","143","156","157"]);
const files=["i_do","we_do"];
function authoredFields(row,id,phase){
 const paths=JSON.parse(row.authoring_source_paths),fields=[];
 for(const path of paths){
  if(!path.endsWith(".json")||!path.startsWith("lessons/j277/")||!fs.existsSync(path))continue;
  const all=JSON.parse(fs.readFileSync(path,"utf8")),lesson=all[id];if(!lesson)continue;
  const walk=(x,p)=>{
   if(typeof x==="string"){if(x.trim())fields.push({path,field:p,value:x});}
   else if(Array.isArray(x))x.forEach((v,i)=>walk(v,[...p,i]));
   else if(x&&typeof x==="object")Object.entries(x).forEach(([k,v])=>walk(v,[...p,k]));
  };
  for(const key of phase==="i_do"?["m","codeModelling"]:["w","wTitles","wSteps","codeModelling"]){
   if(key==="codeModelling"){const k=phase==="i_do"?"ido":"wedo";walk(lesson[key]?.[k],[id,key,k]);}
   else walk(lesson[key],[id,key]);
  }
 }
 return fields;
}
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const rows=Object.fromEntries(files.map(phase=>[phase,parseCurriculumCsv(fs.readFileSync("data/database/"+phase+".csv","utf8"),["course","lesson_id","example_order","stage_order","prompt","stage_text","reference_code","stage_code","reference_visuals","stage_visuals","source_path","authoring_source_paths"]).filter(r=>r.course==="J277"&&!excluded.has(r.lesson_id))]));
 assert.equal(rows.i_do.length,701);assert.equal(rows.we_do.length,1077);
 const ids=[...new Set(files.flatMap(k=>rows[k].map(r=>r.lesson_id)))].sort();
 assert.equal(ids.length,155);
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true}),results={};let cursor=0;
 try{
  const worker=async()=>{
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   try{
    while(cursor<ids.length){
     const id=ids[cursor++];
     await page.goto(origin+"/lessons/j277/lesson-"+id+"/index.html#i-do",{waitUntil:"networkidle",timeout:90000});
     await page.locator("#i-do").waitFor({state:"attached",timeout:30000});
     const lessonRows=Object.fromEntries(files.map(k=>[k,rows[k].filter(r=>r.lesson_id===id).map(r=>({...r,fields:authoredFields(r,id,k)}))]));
     const result=await page.evaluate(({id,lessonRows})=>{
      const norm=s=>String(s??"").replace(/\s+/g," ").trim();
      const unique=xs=>[...new Set(xs)];
      function read(phase){
       const root=document.getElementById(phase==="i_do"?"i-do":"we-do");
       const prefix=phase==="i_do"?"ido":"wedo";
       const examples=[...root.querySelectorAll("."+prefix+"-example")];
       const inspect=examples.map(example=>{
        const ref=example.querySelector("."+prefix+"-reference");
        const stages=[...example.querySelectorAll("."+prefix+"-step,.model-stage")].filter(el=>!el.parentElement.closest("."+prefix+"-step,.model-stage"));
        return {ref,stages};
       });
       const result=[];
       const texts=el=>el?[...el.querySelectorAll("h1,h2,h3,h4,p,li,td,th,pre")].filter(n=>!n.closest("svg,button")&&!n.querySelector("h1,h2,h3,h4,p,li,td,th,pre")).map(n=>({tag:n.tagName,text:n.textContent.trim()})).filter(n=>n.text):[];
       const codes=el=>el?[...el.querySelectorAll("pre")].map(n=>n.textContent.trim()):[];
       for(const r of lessonRows[phase]){
        const e=inspect[Number(r.example_order)-1],stage=e?.stages[Number(r.stage_order)-1],ref=e?.ref;
        const refTexts=texts(ref),stageTexts=texts(stage);
        const prompt=norm(r.prompt),body=norm(r.stage_text);
        const sourceMatches=(list,capture)=>r.fields.filter(f=>list.some(n=>norm(n.text)===norm(f.value))&&capture.includes(norm(f.value))).map(f=>({path:f.path,field:f.field}));
        const referenceCode=JSON.parse(r.reference_code),stageCode=JSON.parse(r.stage_code);
        const codeMatches=(expected,actual)=>expected.every(code=>actual.some(x=>norm(x)===norm(code)));
        const captureFields=[...r.fields].filter(f=>norm(f.value).length>0&&(prompt.includes(norm(f.value))||body.includes(norm(f.value))));
        result.push({key:[r.lesson_id,r.example_order,r.stage_order].join(":"),source:r.source_path,authoringPaths:JSON.parse(r.authoring_source_paths),placement:!!(ref&&stage),promptCandidates:sourceMatches(refTexts,prompt),stageCandidates:sourceMatches(stageTexts,body),codeParity:!!stage&&codeMatches(referenceCode,codes(ref))&&codeMatches(stageCode,codes(stage)),hasCode:!!(referenceCode.length||stageCode.length),hasVisuals:!!(JSON.parse(r.reference_visuals).length||JSON.parse(r.stage_visuals).length),staticSource:r.authoring_source_paths.includes(".html"),captureContainsSource:captureFields.length,stageTags:unique(stageTexts.map(t=>t.tag)),referenceTags:unique(refTexts.map(t=>t.tag)),actualStageCount:e?.stages.length||0});
       }
       return result;
      }
      return {i_do:read("i_do"),we_do:read("we_do")};
     },{id,lessonRows});
     results[id]=result;
     console.log("J277_WORKED_ROUTE "+id+" "+JSON.stringify(Object.fromEntries(files.map(k=>[k,{rows:result[k].length,placements:result[k].filter(r=>r.placement).length,sourceCandidates:result[k].filter(r=>r.stageCandidates.length).length}]))));
    }
   }finally{await page.close();}
  };
  await Promise.all(Array.from({length:5},worker));
 }finally{await browser.close();}
 const sorted=Object.fromEntries(ids.map(id=>[id,results[id]]));
 const summary=Object.fromEntries(files.map(k=>{const all=ids.flatMap(id=>sorted[id][k]);return [k,{rows:all.length,positionMatched:all.filter(x=>x.placement).length,sourceStageCandidates:all.filter(x=>x.stageCandidates.length).length,uniqueSourceStageCandidate:all.filter(x=>x.stageCandidates.length===1).length,sourcePromptCandidates:all.filter(x=>x.promptCandidates.length).length,codeRows:all.filter(x=>x.hasCode).length,codeParity:all.filter(x=>x.hasCode&&x.codeParity).length,visualRows:all.filter(x=>x.hasVisuals).length,staticSource:all.filter(x=>x.staticSource).length}];}));
 fs.writeFileSync(out+"/source-placement-audit.json",JSON.stringify({baseline:"642c10e3851b3a0c3b98622f2eeddbb1129a7e76",status:"read_only_candidates_not_approved",summary,lessons:sorted},null,2)+"\n");
 console.log("J277_WORKED_AUDIT "+JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1;});
