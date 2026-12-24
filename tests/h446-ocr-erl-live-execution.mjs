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
      // The provider uses icon controls as well as ordinary buttons; inspect
      // semantic attributes, IDs, input values and exact icon text.
      const runSelector='button,[role="button"],input[type="button"],input[type="submit"],a,[onclick],[title],[aria-label],[id*="run" i],[class*="run" i],.material-icons,.material-symbols-outlined,.material-symbols-rounded';
      const runHandle=await page.waitForFunction(selector=>{
        const nodes=[...document.querySelectorAll(selector)];
        const text=/^(run|run code|run program|execute|execute code|play_arrow|play_circle|play_circle_outline|play)$/i;
        const ident=/^(run|runbutton|runcode|runprogram|executebutton|execute|playbutton)$/i;
        return nodes.find(el=> {
          if(!el.getClientRects().length || getComputedStyle(el).visibility==="hidden" || el.disabled) return false;
          const labels=[el.getAttribute("title"),el.getAttribute("aria-label"),el.getAttribute("value"),el.textContent?.trim()];
          const id=el.id?.replace(/[-_]/g,"");
          return labels.some(s=>s&&text.test(s)) || (id&&ident.test(id));
        })||null;
      },runSelector,{timeout:20000});
      const run=runHandle.asElement();
      assert.ok(run,"Run control not found");
      console.log(id,"Run control",await run.evaluate(e=>e.outerHTML.slice(0,500)));
      await run.click({timeout:10000});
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
        title:document.title, controls:[...document.querySelectorAll('button,input,a,[role="button"],[title],[aria-label],[onclick],[id*="run" i],[class*="run" i],.material-icons,.material-symbols-outlined')].filter(el=>el.getClientRects().length).slice(0,70).map(el=>({tag:el.tagName,id:el.id,cls:String(el.className).slice(0,100),title:el.getAttribute("title"),label:el.getAttribute("aria-label"),value:el.getAttribute("value"),text:el.textContent?.trim().slice(0,60)})),head:document.body.innerText.slice(0,600),tail:document.body.innerText.slice(-2000)
      })).catch(()=>({unavailable:true}))));
    }finally{await page.close();}
  }
}finally{await browser.close();}
assert.deepEqual(failures,[],"Unverified or failed live execution cases");
