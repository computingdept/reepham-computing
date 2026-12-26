import assert from "node:assert/strict";
import {chromium} from "playwright";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {readFileSync} from "node:fs";
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {eligiblePool} from "./source.mjs";
const rows=parseCurriculumCsv(readFileSync("data/database/do_now.csv","utf8"),[]),lessons=parseCurriculumCsv(readFileSync("data/database/lessons.csv","utf8"),[]);
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 const errors=[],requests=[];page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
 await page.addInitScript(()=>{let seed=71;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);});
 const url=pathToFileURL(resolve("qa-output/cyber-heist/cyber-heist-preview.html")).href;
 for(const [course,id] of [["J277","047"],["H446","060"]]){
  const pool=eligiblePool(rows,lessons,course,id),byId=new Map(pool.map(q=>[q.id,q]));
  await page.goto(url+"?course="+course+"&lesson="+id);
  await page.waitForFunction(()=>!document.getElementById("start").disabled,null,{timeout:15000});
  assert.ok(await page.locator("#mascot").evaluate(img=>img.complete&&img.naturalWidth>0));
  await page.locator("#count").fill("12");await page.locator("#student-tab").click();await page.locator("#motion").click();const term=page.locator(".rain-token.term").first();const key=await term.getAttribute("data-pair");assert.ok(key);await term.click();assert.ok(await term.evaluate(el=>el.classList.contains("selected")));await page.locator(".rain-token.definition").evaluateAll((els,k)=>{const b=els.find(e=>e.dataset.pair===k);if(!b)throw Error("Match missing");b.click();},key);assert.equal(await page.locator("#lobby-points").textContent(),"10");await page.locator("#teacher-tab").click();assert.ok((await page.locator("#lobby-board .you").textContent()).endsWith("10"));await page.locator("#start").click();assert.equal(await page.locator("#credits").textContent(),"10");
  const seen=new Set();let n=0;
  while(seen.size<4&&n<pool.length){
   const q=byId.get((await page.locator("#mission").textContent()).split(" · ").at(-1));assert.ok(q);assert.equal(await page.locator("#prompt").textContent(),q.record.question);
   if(q.type==="Choice"){const i=q.options.findIndex(v=>v.trim().toLowerCase()===q.record.answer.trim().toLowerCase());await page.locator('input[name="choice"][value="'+i+'"]').check();}
   else if(q.type==="Typed"){await page.locator("#typed").fill(q.rule.expected);}
   else if(q.type==="Ordering"){for(let i=0;i<q.rule.values.length;i++){const values=await page.locator(".recall-order-value").allTextContents();let j=values.findIndex((v,k)=>k>=i&&v===q.rule.values[i]);assert.ok(j>=i);while(j>i){await page.locator(".recall-order li").nth(j).locator('button[data-direction="up"]').click();j--;}}}
   else {for(let i=0;i<q.rule.pairs.length;i++){await page.locator(".recall-match-token").filter({hasText:q.rule.pairs[i].value}).first().click();await page.locator(".recall-match-slot").nth(i).click();}}
   await page.locator("#check").click();assert.ok((await page.locator("#feedback").textContent()).startsWith("Correct"));seen.add(q.type);n++;
   await page.locator("[data-vault]").first().click();if(await page.locator("#hack-panel").isVisible())await page.locator("#hack-options button").first().click();await page.locator("#next").click();
  }
  assert.equal(seen.size,4,course+" types");await page.locator("#stop").click();assert.equal(await page.locator("#final-score").textContent(),"100%");await page.locator("#restart").click();assert.equal(await page.locator("#final-score").textContent(),"");
  console.log(course,"all four question types answered through offline UI; correct answers:",n);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
}finally{await browser.close();}
