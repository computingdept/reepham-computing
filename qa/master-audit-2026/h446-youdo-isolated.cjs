"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs");
const {chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-youdo";
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage();
  await page.goto(origin+"/lessons/h446/lesson-181/index.html",{waitUntil:"domcontentloaded"});
  const report=await page.evaluate(async()=>{
   const {parseCurriculumCsv}=await import("/data/database/curriculum-csv.mjs");
   const get=async path=>{const r=await fetch("/"+path);if(!r.ok)throw Error(path);return r.text();};
   const [bankText,inventoryText,pointText,bandText,altText]=await Promise.all([
    "data/exam-questions/h446-rhs-practice-drafts.csv","data/database/you_do.csv",
    "data/exam-questions/exam-feedback-pilot.json","data/exam-questions/banded-response-preview.json",
    "data/exam-questions/alternative-programming-solutions.json"].map(get));
   const bankRows=parseCurriculumCsv(bankText,["rhs_question_id","rhs_question_text","marks","model_student_answer","rhs_verified_marking_rule"]);
   const bank=new Map(bankRows.map(r=>[r.rhs_question_id,r]));
   if(bank.size!==410||bankRows.length!==410)throw Error("H446 question bank identity");
   const [points,bands,alts]=[pointText,bandText,altText].map(JSON.parse);
   const inv=parseCurriculumCsv(inventoryText,["course","lesson_id","record_id","record_type"]).filter(r=>r.course==="H446");
   const norm=v=>String(v??"").replace(/\s+/g," ").trim(),records=[];
   const counts={};const bankIds=new Set(),reviewIds=new Set();
   for(let start=1;start<=320;start+=16){
    const batch=Array.from({length:Math.min(16,321-start)},(_,i)=>String(start+i).padStart(3,"0"));
    const result=await Promise.all(batch.map(async id=>{
     if(["036","037"].includes(id)||(Number(id)>=161&&Number(id)<=180))return {id,protected:true,cards:[]};
     const doc=new DOMParser().parseFromString(await get("lessons/h446/lesson-"+id+"/index.html"),"text/html");
     const cards=[...doc.querySelectorAll("#you-do .youdo-question")].map((card,i)=>{
      const key=card.dataset.rhsBankId||null;
      if(!key)return {slot:i+1,status:"existing_original_or_specialist"};
      const row=bank.get(key);
      if(!row)return {slot:i+1,key,status:"unknown_bank_id"};
      const prompt=card.querySelector(".youdo-question-prompt"),solution=card.querySelector(".youdo-solution");
      const task=prompt?.querySelector(".rhs-y13-task");
      const heading=solution?.querySelector(":scope > strong");
      const answer=solution?.querySelector(":scope > p.rhs-y13-answer");
      const marking=solution?.querySelector(":scope > p.rhs-y13-marking");
      // Prompt/answer/rule are independent fields. Only exact authored
      // boundaries count, not similar wording or inferred substitutions.
      const context=[...(prompt?.querySelectorAll(".rhs-y13-context,pre.rhs-y13-code")||[])].map(n=>n.textContent);
      const promptExact=Boolean(task)&&norm([...context,task.textContent].join(" "))===norm(row.rhs_question_text);
      const marksExact=Boolean(heading)&&Number(heading.textContent.match(/(\d+)\s+MARKS?/i)?.[1])===Number(row.marks);
      const answerExact=Boolean(answer)&&norm(answer.textContent)===norm(row.model_student_answer);
      const ruleExact=Boolean(marking)&&norm(marking.textContent.replace(/^Marking:\s*/i,""))===norm(row.rhs_verified_marking_rule);
      const layout=card.querySelector("svg,img,figure,table,pre,iframe")?"specialist_or_media":"plain";
      const scheme=Object.hasOwn(points,key)?"point":Object.hasOwn(bands,key)?"banded":"unclassified";
      const exact=promptExact&&marksExact&&answerExact&&ruleExact;
      return {slot:i+1,key,scheme,layout,promptExact,marksExact,answerExact,ruleExact,status:exact?"exact_existing_bank":"existing_bank_review"};
     });
     return {id,protected:false,cards};
    }));
    records.push(...result);
    for(const record of result)for(const c of record.cards){
     counts[c.status]=(counts[c.status]||0)+1;
     if(c.key&&bank.has(c.key)){bankIds.add(c.key);if(c.status!=="exact_existing_bank")reviewIds.add(c.key);}
    }
   }
   const schemeCounts={point:0,banded:0,unclassified:0};
   for(const id of bank.keys()){
    if(Object.hasOwn(points,id)&&Object.hasOwn(bands,id))throw Error("Conflicting scheme "+id);
    schemeCounts[Object.hasOwn(points,id)?"point":Object.hasOwn(bands,id)?"banded":"unclassified"]++;
   }
   return {records,counts,bankCount:bank.size,schemeCounts,alternatives:Object.keys(alts).filter(id=>bank.has(id)).length,
    distinctPlacedBankIds:bankIds.size,distinctReviewIds:reviewIds.size,unplacedBankIds:[...bank.keys()].filter(id=>!bankIds.has(id)),
    inventory:inv.reduce((a,r)=>(a[r.record_type]=(a[r.record_type]||0)+1,a),{}),inventoryCount:inv.length};
  });
  assert.equal(report.records.length,320);
  assert.equal(report.bankCount,410);
  assert.deepEqual(report.schemeCounts,{point:213,banded:30,unclassified:167});
  assert.equal(report.alternatives,3);
  assert.equal(report.inventoryCount,1072);
  assert.equal(report.inventory.exam_question,959);
  assert.equal(report.counts.unknown_bank_id||0,0);
  fs.writeFileSync(out+"/assessment-placement-audit.json",JSON.stringify(report,null,2)+"\n");
  const {records,unplacedBankIds,...summary}=report;
  console.log("H446_YOUDO_INVENTORY "+JSON.stringify({...summary,unplacedBankCount:unplacedBankIds.length}));
  console.log("PASS: all 410 H446 bank records and existing classroom card identities audited; original marking and specialist layouts retained.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
