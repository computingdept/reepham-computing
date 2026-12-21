"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const origin="http://127.0.0.1:8765",out="qa-output/j277-final-cascade",mode=process.argv[2];
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
(async()=>{
const {parseCurriculumCsv}=await import("../../data/database/curriculum-csv.mjs");
const text=fs.readFileSync("data/database/new_learning.csv","utf8"),rows=parseCurriculumCsv(text,[]);
const get=(id,order)=>rows.find(r=>r.course==="J277"&&r.lesson_id===id&&r.stage_order===order).teaching_text;
const browser=await chromium.launch({headless:true});fs.mkdirSync(out,{recursive:true});
try{
const page=await browser.newPage({viewport:{width:1600,height:900}});const results={};
for(const id of ["155","154","010"]){
await page.goto(origin+"/lessons/j277/lesson-"+id+"/index.html?qa="+mode+"#new-learning",{waitUntil:"networkidle"});
await page.locator("#new-learning").waitFor({state:"attached"});
const text=norm(await page.locator("#new-learning").textContent());const expected=get(id,"1");
assert.ok(text.includes(norm(expected)),"Expected classroom stage 1 not displayed "+id+" "+mode);
const media=await page.locator("#new-learning svg,#new-learning img").evaluateAll(nodes=>nodes.map(n=>n.outerHTML));
results[id]={classroom:text,media,expected};
if(id==="155"){
await page.goto(origin+"/lessons/j277/lesson-"+id+"/learn.html?qa="+mode,{waitUntil:"networkidle"});
await page.locator("#catchup-stage-title").waitFor({state:"visible",timeout:30000});
assert.ok((await page.evaluate(()=>window.J277CentralLearnReport))?.active,"Normal Learn did not use central sources");
await page.getByRole("button",{name:/^Go to I Do:/}).click();
const learn=norm(await page.locator("#catchup-stage").innerText());
assert.ok(learn.includes(norm(expected)),"Expected Learn stage not displayed "+mode);
results[id].learn=learn;
}
}
fs.writeFileSync(out+"/"+mode+".json",JSON.stringify(results,null,2));
console.log("J277_CASCADE_BROWSER "+JSON.stringify({mode,lesson155:results["155"].expected,lesson010:results["010"].expected,normalLearn:true}));
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});