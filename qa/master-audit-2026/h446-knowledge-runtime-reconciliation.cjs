"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{chromium}=require("playwright");
function locate(root){for(const e of fs.readdirSync(root,{withFileTypes:true})){const p=path.join(root,e.name);if(e.isDirectory()){const hit=locate(p);if(hit)return hit;}else if(e.name==="report.json")return p;}return null;}
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const audit=JSON.parse(fs.readFileSync(locate(process.argv[2]),"utf8")),rows=parseCurriculumCsv(fs.readFileSync("data/database/new_learning.csv","utf8"),[]).filter(r=>r.course==="H446"),byKey=new Map(rows.map(r=>[r.lesson_id+":"+r.stage_order,r]));
 assert.equal(audit.detail.new_learning.unresolved.length,355);
 const candidates=audit.detail.new_learning.unresolved.filter(r=>r.reasons.some(reason=>/runtime text identity|Knowledge layout or source changed|Knowledge heading identity changed|Knowledge stage heading not unique|Frozen composite capture differs|Composite starts with non-editable/.test(reason)));
 const browser=await chromium.launch({headless:true}),evidence=[];
 try{
 const page=await browser.newPage({viewport:{width:1600,height:900}}),groups=new Map();
 for(const c of candidates){const [id]=c.key.split(":");if(!groups.has(id))groups.set(id,[]);groups.get(id).push(c);}
 for(const [id,group] of groups){
 await page.goto("http://127.0.0.1:8765/lessons/h446/lesson-"+id+"/index.html#new-learning",{waitUntil:"networkidle",timeout:90000});
 await page.waitForFunction(()=>!!window.H446CentralObjectiveReport);
 const batch=group.map(c=>({...c,row:byKey.get(c.key)}));
 const found=await page.evaluate(async batch=>{
 const d=new DOMParser().parseFromString(await(await fetch(location.pathname)).text(),"text/html"),norm=s=>String(s??"").replace(/\s+/g," ").trim();
 const capture=(doc,title)=>[...doc.querySelectorAll("#new-learning h2")].filter(h=>norm(h.textContent)===norm(title)).map(h=>{const n=h.closest(".nl-stage")||h.closest("article")||h.closest(".lesson-pane13,.h13-pane,.model-card,.nl-reference,.nl-explanation");return {heading:h.outerHTML,stage:n?.outerHTML.slice(0,12000)||null};});
 return batch.map(c=>({key:c.key,reasons:c.reasons,title:c.row?.stage_title,text:c.row?.teaching_text,original:capture(d,c.row?.stage_title),live:capture(document,c.row?.stage_title)}));
 },batch);
 evidence.push(...found);
 }
 }finally{await browser.close();}
 const counts={};for(const e of evidence){const k=e.reasons.join(" | ");counts[k]=(counts[k]||0)+1;}
 const out="qa-output/h446-knowledge-runtime-reconciliation";fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify({counts,evidence},null,2));
 console.log("H446_KNOWLEDGE_RUNTIME_SUMMARY "+JSON.stringify({candidates:candidates.length,evidence:evidence.length,counts}));
 const groups=new Map();for(const e of evidence){const k=e.reasons.join(" | ");if(!groups.has(k))groups.set(k,[]);if(groups.get(k).length<2)groups.get(k).push(e);}
 for(const e of [...groups.values()].flat())console.log("H446_KNOWLEDGE_RUNTIME_SAMPLE "+JSON.stringify(e).slice(0,9500));
 assert.equal(evidence.length,candidates.length);
})().catch(e=>{console.error(e);process.exitCode=1;});
