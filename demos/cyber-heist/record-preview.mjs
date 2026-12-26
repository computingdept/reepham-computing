import {chromium} from "playwright";
import {readFileSync,mkdirSync,renameSync} from "node:fs";
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {eligiblePool} from "./source.mjs";
const parse=p=>parseCurriculumCsv(readFileSync(p,"utf8"),[]);
const pool=eligiblePool(parse("data/database/do_now.csv"),parse("data/database/lessons.csv"),"J277","047");
const byId=new Map(pool.map(q=>[q.id,q]));
mkdirSync("qa-output/cyber-heist/video",{recursive:true});
const browser=await chromium.launch({headless:true});
const ctx=await browser.newContext({viewport:{width:1280,height:900},recordVideo:{dir:"qa-output/cyber-heist/video",size:{width:1280,height:900}}});
const page=await ctx.newPage();const video=page.video();
try{
 await page.goto("http://127.0.0.1:8765/demos/cyber-heist/?course=J277&lesson=047");
 await page.waitForFunction(()=>!document.getElementById("start").disabled);
 await page.waitForTimeout(1500);
 await page.locator("#student-tab").click();await page.waitForTimeout(1000);
 const term=page.locator(".rain-token.term").first();const key=await term.getAttribute("data-pair");await term.click({force:true});await page.waitForTimeout(600);
 await page.locator(".rain-token.definition").evaluateAll((els,k)=>els.find(e=>e.dataset.pair===k).click(),key);await page.waitForTimeout(850);
 await page.locator("#teacher-tab").click();await page.waitForTimeout(1000);await page.locator("#start").click();await page.waitForTimeout(900);
 for(let i=0;i<5;i++){
 const q=byId.get((await page.locator("#mission").textContent()).split(" · ").at(-1));if(!q)break;
 if(q.type==="Choice"){const n=q.options.findIndex(v=>v.trim().toLowerCase()===q.record.answer.trim().toLowerCase());await page.locator('input[name="choice"][value="'+n+'"]').check();}
 else if(q.type==="Typed"){await page.locator("#typed").fill(q.rule.expected);}
 else if(q.type==="Ordering"){for(let j=0;j<q.rule.values.length;j++){const vals=await page.locator(".recall-order-value").allTextContents();let k=vals.findIndex((v,x)=>x>=j&&v===q.rule.values[j]);while(k>j){await page.locator(".recall-order li").nth(k).locator('button[data-direction="up"]').click();k--;}}}
 else {for(let j=0;j<q.rule.pairs.length;j++){await page.locator(".recall-match-token").filter({hasText:q.rule.pairs[j].value}).first().click();await page.locator(".recall-match-slot").nth(j).click();}}
 await page.locator("#check").click();await page.waitForTimeout(700);
 await page.locator("[data-vault]").first().click();await page.waitForTimeout(900);const hack=await page.locator("#hack-panel").isVisible();if(hack){await page.locator("#hack-options button").first().click();await page.waitForTimeout(1000);}
 await page.locator("#next").click();if(hack||i>=2)break;
 }
 await page.locator("#stop").click();await page.waitForTimeout(1500);
}finally{await ctx.close();await browser.close();}
renameSync(await video.path(),"qa-output/cyber-heist/cyber-heist-arcade.webm");
