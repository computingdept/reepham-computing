"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),crypto=require("node:crypto"),{chromium}=require("playwright");
const norm=s=>String(s??"").replace(/\s+/g," ").trim(),compact=s=>norm(s).replace(/[\s✓✔]/g,""),out="qa-output/h446-bank-plain-owner";
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const read=p=>parseCurriculumCsv(fs.readFileSync(p,"utf8"),[]),bank=new Map(read("data/exam-questions/h446-rhs-practice-drafts.csv").map(r=>[r.rhs_question_id,r])),jbank=new Map(read("data/exam-questions/j277-rhs-practice-drafts.csv").map(r=>[r.rhs_question_id,r])),jm=JSON.parse(fs.readFileSync("data/exam-questions/j277-youdo-lesson-map.json","utf8"));
 const source=fs.readFileSync("assets/h446-y13/h446-you-do.js","utf8"),mapped=JSON.parse(source.match(/const pointPreviewMappings=(\{[\s\S]*?\n  \});/)[1]),prov=JSON.parse(fs.readFileSync("data/database/h446-exact-placement-provenance.json","utf8")),captured=course=>JSON.parse(fs.readFileSync("captured/youdo-final-placement-audit-"+course+"/report.json","utf8"));
 const j=[],holds=[],eligible=[],reasonCounts={};
 for(const l of captured("J277").results)for(const p of l.placements||[]){
 const r=jbank.get(p.id),slot=jm.lessons.find(x=>x.lesson_id===l.id).additional_exam_practice[p.slot-1],q=p.question,a=p.answer,mark=Number(r.marks),head=norm(q?.head),prefix="Q"+p.slot,tail=head.startsWith(prefix)?head.slice(prefix.length).trim():"";
 const marks=tail===mark+" MARK"+(mark===1?"":"S");
 const exactAnswer=[r.model_student_answer,r.rhs_verified_answer_points].filter(Boolean).some(s=>compact(a?.text).includes(compact(s)));
 const worked=slot.worked_answer,verifiedWorked=!!worked&&worked.expected===r.rhs_verified_answer_points&&worked.lines.every(line=>compact(a?.text).includes(compact(line)));
 j.push({lesson:l.id,id:p.id,marks,exactAnswer,verifiedWorked,rule:compact(a?.text).includes(compact(r.rhs_verified_marking_rule)),head,visual:r.visual_status});
 }
 const browser=await chromium.launch({headless:true}),page=await browser.newPage();
 try{
 for(const l of captured("H446").results){
 if(!l.placements?.length)continue;
 const path="lessons/h446/lesson-"+l.id+"/index.html",bytes=fs.readFileSync(path),sha=crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
 const liveIds=l.placements.map(x=>x.id),cards=await page.evaluate(html=>{const d=new DOMParser().parseFromString(html,"text/html"),root=d.querySelector('#you-do[data-h446-two-page-pilot="true"]');if(!root)return [];return [...root.querySelectorAll(".youdo-question[data-rhs-bank-id]")].map(c=>{const p=c.querySelector(".youdo-question-prompt"),s=c.querySelector(".youdo-solution"),task=p?.querySelector(".rhs-y13-task"),ctx=p?.querySelector(".rhs-y13-context"),a=s?.querySelector(":scope > p.rhs-y13-answer"),m=s?.querySelector(":scope > p.rhs-y13-marking"),ref=p?.querySelector(".rhs-y13-source");return {id:c.dataset.rhsBankId,task:task?.textContent||"",context:ctx?.textContent||"",answer:a?.textContent||"",marking:m?.textContent||"",reference:ref?.textContent||"",heading:s?.querySelector(":scope > strong")?.textContent||"",simple:!!task&&!!a&&!!m&&!c.querySelector("pre,table,svg,img,figure,canvas,iframe,input,button,details")&&task.children.length===0&&(!ctx||ctx.children.length===0)&&a.children.length===0&&m.children.length===1&&m.firstElementChild.tagName==="STRONG"&&m.childNodes.length===2&&m.lastChild.nodeType===3};});},bytes.toString("utf8"));
 for(const c of cards){
 const r=bank.get(c.id),why=[];
 if(sha!==prov.authoring_blob_sha[l.id])why.push("Authored source not frozen");
 if(cards.filter(x=>x.id===c.id).length!==1||liveIds.filter(x=>x===c.id).length!==1||!r)why.push("Card identity not unique");
 if((mapped[l.id]||[]).some(x=>x[0]===c.id)||l.id==="270"&&c.id==="RHS-H446-014")why.push("Existing reviewed marking owner");
 if(!c.simple||r?.visual_status!=="not_required")why.push("Specialist or rich layout");
 if(!r||Number(r.marks)>6)why.push("Banded or unsupported tariff");
 if(!r||norm([c.context,c.task].filter(Boolean).join(" "))!==norm(r.rhs_question_text))why.push("Prompt differs");
 if(!r||norm(c.answer)!==norm(r.rhs_verified_answer_points))why.push("Answer differs");
 if(!r||norm(c.marking.replace(/^Marking:\s*/i,""))!==norm(r.rhs_verified_marking_rule))why.push("Marking rule differs");
 if(!r||!norm(c.reference).startsWith(norm(r.ocr_reference))||!c.heading.endsWith(" "+r.marks+" MARK"+(Number(r.marks)===1?"":"S")))why.push("Source reference or tariff differs");
 const item={lesson:l.id,bankId:c.id,source:path,sha,...c};
 if(why.length){holds.push({...item,reasons:why});for(const y of why)reasonCounts[y]=(reasonCounts[y]||0)+1;}else eligible.push(item);
 }
 }
 }finally{await browser.close();}
 const summary={J277:{placements:j.length,marksVerified:j.filter(x=>x.marks).length,answerEvidence:j.filter(x=>x.exactAnswer||x.verifiedWorked).length,workedVerified:j.filter(x=>!x.exactAnswer&&x.verifiedWorked).length,rules:j.filter(x=>x.rule).length},H446:{eligiblePlain:eligible.length,held:holds.length,reasons:reasonCounts}};
 console.log("YOUDO_PLAIN_OWNER "+JSON.stringify(summary));
 for(const x of j.filter(x=>!x.marks||!x.exactAnswer&&!x.verifiedWorked))console.log("J277_REMAINING "+JSON.stringify(x));
 for(const x of eligible.slice(0,8))console.log("H446_PLAIN_CANDIDATE "+JSON.stringify(x));
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify({summary,j,eligible,holds},null,2));
 assert.equal(j.length,225);assert.equal(summary.J277.rules,225);
})().catch(e=>{console.error(e);process.exitCode=1;});
