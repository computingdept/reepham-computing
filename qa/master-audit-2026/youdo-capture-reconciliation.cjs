"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const norm=s=>String(s??"").replace(/\s+/g," ").trim(),compact=s=>norm(s).replace(/[\s✓✔]/g,"");
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const configs=JSON.parse(fs.readFileSync("data/exam-questions/exam-feedback-pilot.json","utf8")),out="qa-output/youdo-capture-reconciliation";fs.mkdirSync(out,{recursive:true});
 for(const course of ["J277","H446"]){
 const data=JSON.parse(fs.readFileSync("captured/youdo-final-placement-audit-"+course+"/report.json","utf8")),bank=new Map(parseCurriculumCsv(fs.readFileSync("data/exam-questions/"+course.toLowerCase()+"-rhs-practice-drafts.csv","utf8"),[]).map(r=>[r.rhs_question_id,r])),all=[],unlinked=[];
 for(const l of data.results){
 if(l.error){assert.equal(course,"J277");assert.equal(l.id,"113");assert.ok(!/id=["']you-do["']/.test(fs.readFileSync("lessons/j277/lesson-113/index.html","utf8")));continue;}
 for(const p of l.placements){const r=bank.get(p.id),q=p.question||p.card,a=p.answer||p.card,head=q?.head||"",marks=Number(r.marks),text=a?.text||a?.answer||"",prompt=q?.prompt||"",expected=r.rhs_question_text.replace(/\s*\[\d+(?:\s*marks?)?\]\s*$/i,""),marking=r.rhs_verified_marking_rule;
 const actualMarks=course==="J277"?new RegExp("(?:^|[^0-9])"+marks+"\\s*MARKS?\\b","i").test(head):null;
 const promptMatch=compact(prompt).includes(compact(expected)),answerMatch=[r.model_student_answer,r.rhs_verified_answer_points].filter(Boolean).some(s=>compact(text).includes(compact(s)));
 const markedText=compact(text),modelMatch=compact(r.model_student_answer)&&markedText.includes(compact(r.model_student_answer)),tickCount=p.ticks||0;
 const item={lesson:l.id,id:p.id,marks,actualMarks,promptMatch,answerMatch,modelMatch:!!modelMatch,tickCount,hasConfig:!!configs[p.id],visual:r.visual_status,hasVisuals:!!(q?.visuals?.length||a?.visuals?.length),ruleMatch:compact(text+" "+(a?.marks||"")).includes(compact(marking)),prompt,expected,text,expectedAnswer:r.model_student_answer,answerPoints:r.rhs_verified_answer_points,head,marking};
 all.push(item);}
 if(course==="H446")for(const s of l.rendered.stages.filter(s=>!s.bankId&&!/review|answer-page|answer-stage/i.test(s.class)))unlinked.push({lesson:l.id,classes:s.class,prompt:s.prompt,answer:s.answer,head:s.head,visuals:s.visuals});
 }
 const summary={course,placements:all.length,unique:new Set(all.map(p=>p.id)).size,marksVerified:all.filter(p=>p.actualMarks).length,promptMatches:all.filter(p=>p.promptMatch).length,answersMatched:all.filter(p=>p.answerMatch).length,modelAnswersMatched:all.filter(p=>p.modelMatch).length,markingRuleMatched:all.filter(p=>p.ruleMatch).length,ticksExact:all.filter(p=>p.tickCount===p.marks).length,ticksNonzero:all.filter(p=>p.tickCount>0).length,unlinkedStages:unlinked.length,unlinkedWithPrompt:unlinked.filter(p=>norm(p.prompt)).length,unlinkedWithAnswer:unlinked.filter(p=>norm(p.answer)).length,unlinkedLessons:new Set(unlinked.map(p=>p.lesson)).size};
 console.log("YOUDO_RECONCILED "+JSON.stringify(summary));
 for(const p of all.filter(p=>!p.answerMatch||!p.promptMatch||(course==="J277"&&!p.actualMarks)).slice(0,90))console.log("YOUDO_RECONCILE_HOLD "+JSON.stringify({...p,prompt:p.prompt.slice(0,320),expected:p.expected.slice(0,320),text:p.text.slice(0,500),expectedAnswer:p.expectedAnswer.slice(0,300),answerPoints:p.answerPoints.slice(0,300),marking:p.marking.slice(0,160)}));
 fs.writeFileSync(out+"/"+course+".json",JSON.stringify({summary,all,unlinked},null,2));
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
