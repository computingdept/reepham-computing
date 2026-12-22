"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),crypto=require("node:crypto"),{chromium}=require("playwright");
const norm=s=>String(s??"").replace(/\s+/g," ").trim(),compact=s=>norm(s).replace(/\s/g,""),out="qa-output/h446-original-youdo-ownership";
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const inventory=parseCurriculumCsv(fs.readFileSync("data/database/you_do.csv","utf8"),[]).filter(r=>r.course==="H446"),previous=JSON.parse(fs.readFileSync("captured/youdo-final-placement-audit-H446/report.json","utf8")),prov=JSON.parse(fs.readFileSync("data/database/h446-exact-placement-provenance.json","utf8"));
 assert.equal(previous.results.length,298);
 const browser=await chromium.launch({headless:true}),page=await browser.newPage(),eligible=[],held=[],outside=[],unmapped=[],reasonCounts={};let liveCount=0;
 try{
 for(const lesson of previous.results){
 const id=lesson.id,originalRows=inventory.filter(r=>r.lesson_id===id),live=lesson.rendered?.stages||[];
 const path="lessons/h446/lesson-"+id+"/index.html",bytes=fs.readFileSync(path),sha=crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
 const cards=await page.evaluate(html=>{
 const d=new DOMParser().parseFromString(html,"text/html"),root=d.querySelector("#you-do");
 if(!root)return [];
 const text=n=>{if(!n)return "";const c=n.cloneNode(true);c.querySelectorAll("br").forEach(b=>b.replaceWith(" "));return c.textContent;};
 const variants=n=>n?[text(n),[...n.children].map(text).join(" "),[...n.children].map(x=>[...x.childNodes].map(c=>c.nodeType===1?text(c):c.textContent).join(" ")).join(" ")]:[];
 return [...root.querySelectorAll(".youdo-question")].map((c,i)=>{
 const p=c.querySelector(".youdo-question-prompt"),a=c.querySelector(".youdo-solution"),qnodes=p?[...p.querySelectorAll("h2,h3,p,li,.rhs-y13-context,.rhs-y13-task")].filter(n=>!n.closest(".source-note,.rhs-y13-source")&&!n.matches(".source-note,.rhs-y13-source")):[],anodes=a?[...a.querySelectorAll("p,.rhs-credited-text,.rhs-response-text,li")].filter(n=>!n.querySelector("p,.rhs-credited-text,.rhs-response-text,li")):[];
 const simple=!c.querySelector("pre,code,svg,img,table,figure,canvas,iframe,video,input,select,button,details,math")&&!!p&&!!a;
 return {stage:i+1,bankId:c.dataset.rhsBankId||"",promptVariants:variants(p),answerVariants:variants(a),promptLeaves:qnodes.map(n=>({tag:n.tagName,cls:n.className,text:n.textContent,html:n.innerHTML})),answerLeaves:anodes.map(n=>({tag:n.tagName,cls:n.className,text:n.textContent,html:n.innerHTML})),header:p?.querySelector(".phase-tag")?.textContent||"",markLabel:p?.querySelector(".classroom-marks")?.textContent||"",sourceReference:p?.querySelector(".source-note,.rhs-y13-source")?.textContent||"",simple,shared:root.dataset.h446TwoPagePilot==="true",answerHeading:a?.querySelector(":scope > strong")?.textContent||"",hasMarking:a?.querySelectorAll(".rhs-credited-mark,.rhs-teacher-tick").length||0};
 });
 },bytes.toString("utf8"));
 for(const [index,c] of live.entries()){
 if(c.bankId)continue;liveCount++;
 const stage=index+1,card=cards[index],base={id,stage,path,sha};
 const candidateRows=originalRows.filter(r=>r.record_type==="exam_question"&&r.granularity==="individual_question"&&r.question_stage===String(stage)&&r.answer_stage===String(stage)&&r.source_path===path&&r.answer_source===path);
 const exactPrompt=r=>card?.promptVariants.some(t=>compact(t)===compact(r.question_text))||compact(c.prompt)===compact(r.question_text);
 const exactAnswer=r=>card?.answerVariants.some(t=>compact(t)===compact(r.answer_text))||compact(c.answer)===compact(r.answer_text);
 const candidates=candidateRows.filter(r=>exactPrompt(r)&&exactAnswer(r));
 const why=[];
 if(!card||cards.length!==live.length||card.bankId)why.push("Authored/runtime slot mismatch");
 if(!candidateRows.length){const nonExam=originalRows.filter(r=>r.question_stage===String(stage)&&r.record_type!=="exam_question");if(nonExam.length){outside.push({...base,types:nonExam.map(r=>r.record_type)});continue;}why.push("No exact individual inventory placement");}
 if(candidates.length!==1)why.push(candidateRows.some(exactPrompt)?"Answer differs or ambiguous":"Prompt differs or ambiguous");
 const r=candidates[0];
 if(sha!==prov.authoring_blob_sha[id])why.push("Authored source hash differs");
 if(!card?.shared||!card?.simple||r&&[r.question_code,r.question_visuals,r.answer_code,r.answer_visuals].some(v=>v!=="[]"))why.push("Specialist or non-shared layout");
 if(!card?.promptLeaves.length||!card?.answerLeaves.length)why.push("No identifiable prose fields");
 if(!norm(c.prompt)||!norm(c.answer))why.push("Missing rendered prompt/answer");
 if((id==="053"&&stage<=4)||(id==="070"&&stage===1))why.push("Existing reviewed original marking owner");
 if(r&&r.mapping_status!=="paired_inline_source")why.push("Different source pairing");
 const item={...base,recordId:r?.record_id||null,candidateIds:candidateRows.map(r=>r.record_id),card,live:{prompt:c.prompt,answer:c.answer,ticks:c.ticks},row:r||null};
 if(why.length){held.push({...item,reasons:why});for(const y of why)reasonCounts[y]=(reasonCounts[y]||0)+1;}else eligible.push(item);
 }
 for(const r of originalRows.filter(r=>r.record_type==="exam_question"))if(!live.some((c,i)=>String(i+1)===r.question_stage))unmapped.push({id,record:r.record_id,stage:r.question_stage});
 }
 }finally{await browser.close();}
 const summary={liveNonBankStages:liveCount,exactOriginalCandidates:eligible.length,held:held.length,nonExamStages:outside.length,inventoryExam:inventory.filter(r=>r.record_type==="exam_question").length,unmappedInventory:unmapped.length,reasons:reasonCounts,lessons:new Set(eligible.map(r=>r.id)).size};
 console.log("H446_ORIGINAL_OWNERSHIP "+JSON.stringify(summary));
 for(const x of eligible.slice(0,8))console.log("H446_ORIGINAL_CANDIDATE "+JSON.stringify({lesson:x.id,stage:x.stage,recordId:x.recordId,question:x.row.question_text,answer:x.row.answer_text,header:x.card.header,marks:x.row.marks_label,marking:x.row.marking_status,ticks:x.live.ticks}));
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify({summary,eligible,held,outside,unmapped},null,2));
 assert.equal(liveCount,755);assert.equal(eligible.length+held.length+outside.length,liveCount);assert.equal(new Set(eligible.map(x=>x.recordId)).size,eligible.length);
})().catch(e=>{console.error(e);process.exitCode=1;});
