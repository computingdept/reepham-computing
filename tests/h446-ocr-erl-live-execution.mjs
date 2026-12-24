import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {chromium} from "playwright";

// Real interpreter smoke tests, separate from the stubbed CodeLab regression.
// The model code is executed through the provider's public UI, not copied runtime code.
const overlay=JSON.parse(await readFile("data/database/coding_lab/h446-ocr-erl-pilot.json","utf8"));
const cases=[
  [5,["80","100"]],[13,["4","5"]],[16,["37"]],[19,["1,2,4,5"]],
  [25,["6|0,1,2,3"]],[44,["1,2,4,16,16"]],
  [101,["?,?,?,10,17,24,?","5"]],[113,["0,1,2,5,8:4"]]
];
const browser=await chromium.launch();
const failures=[];
try {
  for(const [number,expected] of cases){
    const id="h446-pilot-"+String(number).padStart(3,"0");
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    const start="H446_BEGIN_"+number, end="H446_END_"+number;
    const source='print("'+start+'")\n'+overlay.variants[id].code+'\nprint("'+end+'")';
    const url="https://www.examreferencelanguage.co.uk/?"+new URLSearchParams({code:JSON.stringify([{name:"code",content:source}]),"a-level":""});
    try{
      const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout:45000});
      assert.ok(response?.ok(), "Interpreter HTTP status "+response?.status());
      const candidates=page.locator('button,[role="button"],[title],[aria-label]').filter({visible:true});
      await page.waitForFunction(()=>Array.from(document.querySelectorAll('button,[role="button"],[title],[aria-label]')).some(el=>el.getClientRects().length&&[/^(run|run code|run program|execute|play_arrow|play)$/i].some(re=>[el.getAttribute('title'),el.getAttribute('aria-label'),el.innerText?.trim()].some(s=>s&&re.test(s)))),{},{timeout:35000});
      const run=candidates.filter({hasText:/^(run|run code|run program|execute|play_arrow|play)$/i});
      const named=page.locator('[title="Run" i],[title="Run code" i],[title="Run program" i],[aria-label="Run" i],[aria-label="Run code" i],[aria-label="Run program" i]').filter({visible:true});
      if(await named.count()) await named.first().click();
      else await run.first().click();
      await page.waitForFunction(({start,end})=>{
        const lines=document.body.innerText.split(/\r?\n/).map(s=>s.trim());
        return lines.includes(start)&&lines.indexOf(end)>lines.indexOf(start);
      },{start,end},{timeout:45000});
      const result=await page.evaluate(({start,end})=>{
        const lines=document.body.innerText.split(/\r?\n/).map(s=>s.trim());
        return lines.slice(lines.indexOf(start)+1,lines.indexOf(end)).filter(Boolean);
      },{start,end});
      assert.deepEqual(result,expected);
      console.log(id,"LIVE EXECUTION PASS",JSON.stringify(result));
    }catch(error){
      failures.push(id);
      console.log(id,"LIVE EXECUTION UNVERIFIED/FAILED",error.message.slice(0,500));
      console.log("UI diagnostics",JSON.stringify(await page.evaluate(()=>({
        title:document.title, controls:[...document.querySelectorAll('button,[role="button"],[title],[aria-label]')].filter(el=>el.getClientRects().length).slice(0,35).map(el=>({tag:el.tagName,title:el.getAttribute("title"),label:el.getAttribute("aria-label"),text:el.innerText?.trim().slice(0,60)})),tail:document.body.innerText.slice(-1600)
      })).catch(()=>({unavailable:true}))));
    }finally{await page.close();}
  }
}finally{await browser.close();}
assert.deepEqual(failures,[],"Unverified or failed live execution cases");
