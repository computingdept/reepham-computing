"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{chromium}=require("playwright");
function locate(root){for(const e of fs.readdirSync(root,{withFileTypes:true})){const p=path.join(root,e.name);if(e.isDirectory()){const hit=locate(p);if(hit)return hit;}else if(e.name==="report.json")return p;}return null;}
(async()=>{
 const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
 const audit=JSON.parse(fs.readFileSync(locate(process.argv[2]),"utf8")),groups=new Map(),all=[];
 for(const table of ["i_do","we_do"]){
 const rows=parseCurriculumCsv(fs.readFileSync("data/database/"+table+".csv","utf8"),[]).filter(r=>r.course==="H446"),byKey=new Map(rows.map(r=>[[r.lesson_id,r.example_order,r.stage_order].join(":"),r]));
 for(const c of audit.detail[table+"_text"].unresolved){
 const row=byKey.get(c.key);if(!row||row.stage_code!=="[]")continue;
 const [id,example,stage]=c.key.split(":");
 const reason=c.reasons.join(" | "),item={table,id,example:Number(example),stage:Number(stage),reason,prompt:row.prompt,stageText:row.stage_text,sourceKind:row.example_kind,status:row.status};
 all.push(item);
 if(!/Example prompt capture differs|Example prose boundary not unique|Example reference boundary not verified/.test(reason))continue;
 const key=table+":"+reason;if(!groups.has(key))groups.set(key,[]);const group=groups.get(key);if(group.length<4&&!group.some(x=>x.id===id))group.push(item);
 }}
 const browser=await chromium.launch({headless:true}),evidence=[];
 try{const page=await browser.newPage({viewport:{width:1600,height:900}});
 for(const c of [...groups.values()].flat()){
 await page.goto("http://127.0.0.1:8765/lessons/h446/lesson-"+c.id+"/index.html#"+c.table.replace("_","-"),{waitUntil:"networkidle",timeout:90000});
 await page.waitForFunction(()=>!!window.H446CentralObjectiveReport);
 const record=await page.evaluate(async c=>{
 const raw=await(await fetch(location.pathname)).text(),d=new DOMParser().parseFromString(raw,"text/html"),p=c.table==="i_do"?"ido":"wedo",selector="#"+c.table.replace("_","-")+" ."+p+"-example";
 const norm=s=>String(s??"").replace(/\s+/g," ").trim();
 const capture=doc=>{const owner=doc.querySelectorAll(selector)[c.example-1],ref=owner?.querySelector("."+p+"-reference")||owner?.querySelector(".h13-grid > .h13-pane:first-child,.lesson-grid13 > .lesson-pane13:first-child"),stage=owner?.querySelectorAll("."+p+"-step")[c.stage-1];const serial=n=>{if(!n)return [];const x=n.cloneNode(true);x.querySelectorAll(".phase-tag,.ido-example-count,.wedo-example-count,.ido-step-label,.wedo-step-label,svg,img").forEach(y=>y.remove());return [...new Set([norm(x.textContent),norm([...x.children].map(y=>norm(y.textContent)).join(" "))])];};return {reference:ref?.outerHTML.slice(0,9000),stage:stage?.outerHTML.slice(0,9000),refText:serial(ref),stageText:serial(stage),paragraphs:stage?[...stage.querySelectorAll(":scope > p")].map(n=>({text:n.textContent,children:n.children.length})):[]};};
 return {candidate:c,original:capture(d),live:capture(document)};
 },c);evidence.push(record);
 }
 }finally{await browser.close();}
 const counts={};for(const c of all){const k=c.table+":"+c.reason;counts[k]=(counts[k]||0)+1;}
 const out="qa-output/h446-prose-runtime-reconciliation";fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+"/report.json",JSON.stringify({counts,all,evidence},null,2));console.log("H446_PROSE_RUNTIME_SUMMARY "+JSON.stringify({counts,candidates:all.length,samples:evidence.length}));
 for(const e of evidence)console.log("H446_PROSE_RUNTIME_SAMPLE "+JSON.stringify(e).slice(0,10500));
 assert.ok(evidence.length>0);
})().catch(e=>{console.error(e);process.exitCode=1;});
