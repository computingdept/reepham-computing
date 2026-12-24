import {chromium} from "playwright";
import fs from "node:fs/promises";
import {spawn} from "node:child_process";
const out="qa-output/j277-print-batch";await fs.mkdir(out,{recursive:true});
const server=spawn("python3",["-m","http.server","8765","--bind","127.0.0.1"],{stdio:"ignore"});
let browser;
try{
 for(let i=0;i<40;i++){try{if((await fetch("http://127.0.0.1:8765/")).ok)break}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage();await page.goto("http://127.0.0.1:8765/tools/independent_booklets/j277-print-pilot.html");
 await page.waitForFunction(()=>window.J277PrintReview?.build);
 const ids=await page.evaluate(()=>window.J277PrintReview.ids),results=[];
 for(const id of ids){
  let result;
  try{
   result=await page.evaluate(async id=>{
    try{
     const r=await window.J277PrintReview.build(id);
     if(![4,8].includes(r.pages))throw Error("Invalid page count");
     const bytes=new Uint8Array(await r.pdf.arrayBuffer());
     let binary="";for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
     return {id,status:"generated",pages:r.pages,bytes:btoa(binary),measured:r.measured};
    }catch(e){return {id,status:"held",reason:String(e.message||e)};}
   },id);
   if(result.status==="generated"){await fs.writeFile(out+"/J277_"+id+".pdf",Buffer.from(result.bytes,"base64"));delete result.bytes;}
  }catch(e){result={id,status:"held",reason:String(e.message||e)};}
  results.push(result);console.log("BOOKLET",JSON.stringify(result));
 }
 await fs.writeFile(out+"/generation.json",JSON.stringify(results,null,2)+"\n");
 if(results.length!==30||!["127","133","135","137","155"].every(id=>results.some(x=>x.id===id&&x.status==="generated")))throw Error("Existing pilot regression or missing batch results");
}finally{if(browser)await browser.close();server.kill();}
