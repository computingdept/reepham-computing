"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const file="data/database/you_do.csv",regFile="data/database/h446-original-youdo-register.json",raw=fs.readFileSync(file,"utf8"),out="qa-output/h446-original-youdo-batch",origin="http://127.0.0.1:8765",marker="QAONLYCASCADE";
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs"),rows=parseCurriculumCsv(raw,[]),audit=JSON.parse(fs.readFileSync("captured/h446-original-youdo-ownership/report.json","utf8"));
 assert.equal(audit.eligible.length,481);
 const byLesson=new Map();for(const p of audit.eligible){if(!byLesson.has(p.id))byLesson.set(p.id,[]);byLesson.get(p.id).push(p);}
 const lessons=[...byLesson],browser=await chromium.launch({headless:true}),placements=[],held=[],results=[];let cursor=0;
 const open=async(page,id,off,mode)=>{await page.goto(origin+"/lessons/h446/lesson-"+id+"/index.html?qa="+mode+(off?"&h446-original-youdo=0":"")+"#you-do",{waitUntil:"networkidle",timeout:90000});};
 // Command scope and title are assigned when a stage becomes active. Compare
 // the authored command mark, text, class and all other attributes exactly;
 // defer interaction/tooltip lifecycle parity to the classroom visual review.
 const snap=page=>page.evaluate(()=>{
 const html=n=>{if(!n)return undefined;const c=n.cloneNode(true);c.querySelectorAll("mark.h446-youdo-command").forEach(m=>{m.removeAttribute("data-rhsc-command-scope");m.removeAttribute("title");});return c.innerHTML;};
 return [...document.querySelectorAll("#you-do .youdo-question")].map(c=>({prompt:html(c.querySelector(".youdo-question-prompt")),answer:html(c.querySelector(".youdo-solution")),visuals:[...c.querySelectorAll("svg,img,table,pre")].map(n=>n.outerHTML)}));
 });
 try{
 // Freeze exact editable DOM fields using only previously audited original records.
 const worker=async()=>{const page=await browser.newPage({viewport:{width:1600,height:900}});try{while(cursor<lessons.length){
 const [id,candidates]=lessons[cursor++];await open(page,id,true,"freeze");
 const report=await page.evaluate(async candidates=>{
 const compact=s=>String(s??"").replace(/\s/g,"");
 const {inspectField}=await import("/data/database/central-h446-original-youdo.mjs"),cards=[...document.querySelectorAll("#you-do .youdo-question")],eligible=[],held=[];
 for(const p of candidates)try{
 const c=cards[p.stage-1],r=p.row;if(!c||c.dataset.rhsBankId||c.querySelector("pre,code,svg,img,table,figure,canvas,iframe,video,input,select,button,details,math"))throw Error("Runtime specialist layout");
 const promptNode=c.querySelector(".youdo-question-prompt"),solutionNode=c.querySelector(".youdo-solution");
 if(!promptNode||!solutionNode||compact(promptNode.textContent)!==compact(p.live.prompt)||compact(solutionNode.textContent)!==compact(p.live.answer))throw Error("Previously captured runtime identity differs");
 const prompt=inspectField(promptNode,r.question_text),solution=inspectField(solutionNode,r.answer_text);
 if(!prompt.leaves.length||!solution.leaves.length)throw Error("No safe unique editable text leaf");
 const identity=Object.fromEntries(Object.entries(r).filter(([k])=>!["question_text","answer_text"].includes(k)));
 eligible.push({lesson:p.id,stage:p.stage,recordId:p.recordId,cardCount:cards.length,identity,question:r.question_text,answer:r.answer_text,prompt,solution});
 }catch(e){held.push({lesson:p.id,stage:p.stage,id:p.recordId,reason:String(e.message)});}
 return {eligible,held};
 },candidates);placements.push(...report.eligible);held.push(...report.held);
 }}finally{await page.close();}};
 await Promise.all(Array.from({length:6},worker));
 placements.sort((a,b)=>a.lesson.localeCompare(b.lesson)||a.stage-b.stage);
 assert.equal(placements.length+held.length,481);assert.ok(placements.length>0);
 fs.writeFileSync(regFile,JSON.stringify({source_run:51066149292,placements},null,2)+"\n");
 console.log("H446_ORIGINAL_FROZEN "+JSON.stringify({candidates:481,placements:placements.length,held:held.length,lessons:new Set(placements.map(x=>x.lesson)).size,reasons:held.reduce((o,x)=>(o[x.reason]=(o[x.reason]||0)+1,o),{})}));
 const keys=Object.keys(rows[0]),quote=s=>'"'+String(s).replaceAll('"','""')+'"',csv=rs=>[keys.map(quote).join(","),...rs.map(r=>keys.map(k=>quote(r[k])).join(","))].join("\n")+"\n";
 const groups=[...new Set(placements.map(p=>p.lesson))];cursor=0;
 const pattern=/\/data\/database\/you_do\.csv(?:\?.*)?$/;
 const testWorker=async()=>{const page=await browser.newPage({viewport:{width:1600,height:900}});try{while(cursor<groups.length){
 const id=groups[cursor++],items=placements.filter(p=>p.lesson===id),selected=new Set(items.map(p=>p.stage-1));
 try{
 await open(page,id,true,"baseline");const before=await snap(page);
 await open(page,id,false,"connected");const a=await page.evaluate(async()=>await window.H446OriginalYouDoReady);assert.equal(a.connected.length,items.length,JSON.stringify(a));assert.equal(a.held.length,0);assert.ok(a.connected.every(x=>!x.changed));assert.deepEqual(await snap(page),before);
 const changedRows=rows.map(r=>({...r})),edit=(field,info)=>{const leaf=info.leaves[0],word=leaf.value.match(/[a-zA-Z]{4,}/),at=leaf.start+word.index+word[0].length;return field.slice(0,at)+" "+marker+field.slice(at);};
 for(const p of items){const r=changedRows.find(r=>r.record_id===p.recordId);r.question_text=edit(r.question_text,p.prompt);r.answer_text=edit(r.answer_text,p.solution);}
 const mutated=csv(changedRows);let hits=0;
 await page.route(pattern,r=>{hits++;return r.fulfill({status:200,contentType:"text/csv",headers:{"Cache-Control":"no-store"},body:mutated});});
 await open(page,id,false,"changed");const b=await page.evaluate(async()=>await window.H446OriginalYouDoReady),changed=await snap(page);
 assert.ok(hits>0);assert.equal(b.connected.length,items.length,JSON.stringify(b));assert.ok(b.connected.every(x=>x.changed),JSON.stringify(b));
 for(const i of selected){assert.ok(changed[i].prompt.includes(marker)&&changed[i].answer.includes(marker));assert.equal(changed[i].prompt.replace(" "+marker,""),before[i].prompt);assert.equal(changed[i].answer.replace(" "+marker,""),before[i].answer);assert.deepEqual(changed[i].visuals,before[i].visuals);}
 assert.deepEqual(changed.filter((_,i)=>!selected.has(i)),before.filter((_,i)=>!selected.has(i)));
 await page.unroute(pattern);await open(page,id,false,"restored");await page.evaluate(async()=>await window.H446OriginalYouDoReady);assert.deepEqual(await snap(page),before);
 results.push({lesson:id,connected:items.length,baselineParity:true,bothFieldsChanged:true,otherCardsPreserved:true,restored:true});
 }catch(error){for(const p of items)held.push({lesson:id,stage:p.stage,id:p.recordId,reason:"Full cascade validation held: "+String(error.message).slice(0,450)});console.log("H446_ORIGINAL_LESSON_HELD "+JSON.stringify({lesson:id,placements:items.length,error:String(error.message).slice(0,1000)}));}finally{await page.unroute(pattern).catch(()=>{});}
 }}finally{await page.close();}};
 await Promise.all(Array.from({length:6},testWorker));
 const passed=new Set(results.map(r=>r.lesson)),verified=placements.filter(p=>passed.has(p.lesson));
 assert.equal(results.reduce((n,r)=>n+r.connected,0),verified.length);assert.equal(verified.length+held.length,481);assert.ok(verified.length>0);assert.equal(fs.readFileSync(file,"utf8"),raw);
 fs.writeFileSync(regFile,JSON.stringify({source_run:51066149292,placements:verified},null,2)+"\n");
 placements.splice(0,placements.length,...verified);
 console.log("H446_ORIGINAL_BATCH_PROOF "+JSON.stringify({placements:placements.length,lessons:results.length,baselineParity:true,bothFieldsChanged:true,otherCardsPreserved:true,restored:true,sourceUnchanged:true}));
 }finally{await browser.close();fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify({placements:placements.length,held,results},null,2));}
})().catch(e=>{console.error(e);process.exitCode=1;});
