import {chromium} from "playwright";
import fs from "node:fs/promises";
import {spawn} from "node:child_process";
import {request} from "node:http";
const base="tools/independent_booklets/print-v2",out="qa-output/print-v2";
await fs.mkdir(base+"/prepared",{recursive:true});await fs.mkdir(out,{recursive:true});
const server=spawn("python3",["-m","http.server","8765","--bind","127.0.0.1"],{stdio:"ignore"});let browser;
try{
 let ready=false;
 for(let i=0;i<40;i++){ready=await new Promise(resolve=>{const req=request("http://127.0.0.1:8765/"+base+"/build.html",{method:"HEAD",timeout:1000},r=>{r.resume();r.on("end",()=>resolve(r.statusCode===200));});req.on("error",()=>resolve(false));req.on("timeout",()=>req.destroy());req.end();});if(ready)break;await new Promise(r=>setTimeout(r,250));}if(!ready)throw Error("Server not ready");
 browser=await chromium.launch({headless:true});const page=await browser.newPage();await page.goto("http://127.0.0.1:8765/"+base+"/build.html");await page.waitForFunction(()=>window.PrintPreparation);
 const ids=await page.evaluate(()=>window.PrintPreparation.ids),records=[];
 for(const id of ids){try{const data=await page.evaluate(id=>window.PrintPreparation.prepare(id),id);await fs.writeFile(base+"/prepared/J277_"+id+".json",JSON.stringify(data)+"\n");records.push({id,status:"prepared",groups:data.sections.reduce((n,s)=>n+s.groups.length,0)});}catch(e){records.push({id,status:"held",reason:"Preparation: "+e.message});}}
 await page.goto("http://127.0.0.1:8765/"+base+"/print.html");await page.waitForFunction(()=>window.PrintRuntime);
 // Enforce the architectural boundary: after preparation, only the prepared
 // JSON and static rendering dependencies may be fetched.
 await page.route("**/*",route=>{const u=new URL(route.request().url());if(/\/data\/|\/lessons\/|\/assets\/|prepare\.mjs|build\.html/.test(u.pathname))return route.abort();return route.continue();});
 for(const row of records.filter(r=>r.status==="prepared")){try{const result=await page.evaluate(async id=>{const r=await window.PrintRuntime.build(id);const bytes=new Uint8Array(await r.pdf.arrayBuffer());let s="";for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return {pages:r.pages,measured:r.measured,pdf:btoa(s)};},row.id);await fs.writeFile(out+"/J277_"+row.id+".pdf",Buffer.from(result.pdf,"base64"));Object.assign(row,{status:"generated",pages:result.pages,measured:result.measured});}catch(e){row.status="held";row.reason="Rendering: "+e.message;}}
 for(const row of records)console.log("PRINT_V2_RESULT",JSON.stringify(row));
 await fs.writeFile(out+"/results.json",JSON.stringify(records,null,2)+"\n");await fs.cp(base+"/prepared",out+"/prepared",{recursive:true});
}finally{if(browser)await browser.close();server.kill();}
