"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),crypto=require("node:crypto");
const {chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/h446-116-acceptance";
const db="data/database/objectives.csv",raw=fs.readFileSync(db),id="116";
const old="Loader maps executable and needed libraries into memory, then begins execution.";
const changed="The loader places the executable and required libraries in memory before starting execution.";
const key='"H446","116","3","'+old+'"',replacement='"H446","116","3","'+changed+'"';
assert.equal(raw.toString().split(key).length,2);
const mutated=raw.toString().replace(key,replacement);
const normalize=s=>s.replace(/\s+/g," ").trim();
const digest=p=>crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const catalogue=JSON.parse(fs.readFileSync("offline/booklets/catalogue.json","utf8")).lessons.h446[id];
const pdfs=[catalogue.print_bw,catalogue.learn_colour,catalogue.booklet_bw,catalogue.booklet_colour,"revision/h446/guides/units/H446_Unit_1-2_Software_and_Development.pdf"];
const beforeHashes=Object.fromEntries(pdfs.map(p=>[p,digest(p)]));
fs.mkdirSync(out,{recursive:true});
const report={lesson:id,record:"objectives.csv#H446:116:3",old,changed,scope:"single objective only; no source or PDF regeneration",baseline:{},mutation:{},restored:{}};
(async()=>{
const browser=await chromium.launch({headless:true});
async function capture(label,body){
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 const result={},requests=[];
 page.on("request",r=>{if(r.url().includes("/data/database/"))requests.push(new URL(r.url()).pathname);});
 if(body)await page.route("**/data/database/objectives.csv",r=>r.fulfill({status:200,contentType:"text/csv",body}));
 try{
 const base=origin+"/lessons/h446/lesson-116/";
 const load=async(url)=>{await page.goto(url,{waitUntil:"networkidle",timeout:60000});};
 await load(base+"index.html#overview");
 await page.waitForFunction(()=>window.H446CentralObjectiveReport!==undefined,{},{timeout:20000}).catch(()=>{});
 result.classroom={report:await page.evaluate(()=>window.H446CentralObjectiveReport||null),objectives:await page.locator("#overview .objectives li").allTextContents(),media:await page.locator("section svg, section pre, section table").evaluateAll(nodes=>nodes.map(n=>n.outerHTML))};
 await page.screenshot({path:out+"/"+label+"-overview.png"});
 await load(base+"index.html#exit");
 await page.waitForSelector("#exit[data-exit-summary-database=true] .exit-summary-objectives li",{state:"attached",timeout:15000}).catch(()=>{});
 result.exitSummary=await page.locator("#exit .exit-summary-objectives li").allTextContents();
 await load(base+"learn.html");
 await page.locator("#catchup-stage-title").waitFor({state:"visible",timeout:20000});
 result.learn={report:await page.evaluate(()=>window.H446CentralLearnReport||null),stages:[]};
 for(const phase of ["Do Now","I Do","We Do","You Do","Review & Improve"]){
 await page.getByRole("button",{name:new RegExp("^Go to "+phase+":")}).click();
 result.learn.stages.push(normalize(await page.locator("#catchup-stage").innerText()));
 }
 await page.screenshot({path:out+"/"+label+"-learn.png"});
 const start=requests.length;
 await load(origin+"/revision/h446/section-1-2/index.html#1.2");
 result.revision={databaseRequests:requests.slice(start),text:normalize(await page.locator("body").innerText())};
 result.requests=[...new Set(requests)];
 return result;
 }finally{await page.close();}
}
try{
 report.baseline=await capture("baseline",null);
 report.mutation=await capture("mutation",mutated);
 report.restored=await capture("restored",null);
 const b=report.baseline,m=report.mutation,r=report.restored;
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 report.findings={
 classroomObjective3:{connected:b.classroom.report!==null&&!b.classroom.report.error,activated:b.classroom.objectives.map(normalize)[2]===old,verified:m.classroom.objectives.map(normalize)[2]===changed&&same(b.classroom.objectives.slice(0,2),m.classroom.objectives.slice(0,2))&&same(b.classroom.objectives,r.classroom.objectives)},
 exitSummaryObjective3:{verified:m.exitSummary.map(normalize).includes(changed)&&b.exitSummary.map(normalize).includes(old)&&same(b.exitSummary,r.exitSummary)},
 learnObjectiveMetadata:{activated:!!b.learn.report?.active,verified:m.learn.report?.objectives?.[2]===changed&&r.learn.report?.objectives?.[2]===old},
 learnVisibleObjective:{baselineContains:b.learn.stages.some(t=>t.includes(old)),mutationContains:m.learn.stages.some(t=>t.includes(changed)),stageTextUnchanged:same(b.learn.stages,m.learn.stages)},
 revisionPractice:{requestsObjectiveCsv:m.revision.databaseRequests.includes("/data/database/objectives.csv"),changedTextVisible:m.revision.text.includes(changed),sameVisibleText:same(b.revision.text,m.revision.text)},
 staticPdfRoutes:{files:pdfs,unchanged:pdfs.every(p=>digest(p)===beforeHashes[p]),regenerated:false},
 mediaUnchanged:same(b.classroom.media,m.classroom.media),
 sourceUnchanged:fs.readFileSync(db).equals(raw)
 };
 // This is evidence collection, not blanket acceptance: retained routes remain held.
 assert.equal(report.findings.sourceUnchanged,true);
 assert.equal(report.findings.staticPdfRoutes.unchanged,true);
 console.log("L116_OBJECTIVE_ACCEPTANCE "+JSON.stringify(report.findings));
 // Drop raw SVG markup from report only after comparison.
 for(const item of [b,m,r]){delete item.classroom.media;delete item.revision.text;}
}finally{
 fs.writeFileSync(out+"/report.json",JSON.stringify(report,null,2)+"\n");
 await browser.close();
}
})().catch(e=>{console.error(e);process.exitCode=1;});
