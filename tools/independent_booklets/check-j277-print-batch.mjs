import {chromium} from "playwright";
import fs from "node:fs/promises";
import {spawn,execFileSync} from "node:child_process";
import {request} from "node:http";
const out="qa-output/j277-print-batch";await fs.mkdir(out,{recursive:true});
const server=spawn("python3",["-m","http.server","8765","--bind","127.0.0.1"],{stdio:"ignore"});
let browser;
try{
 let ready=false;
 for(let i=0;i<40;i++){ready=await new Promise(resolve=>{const req=request("http://127.0.0.1:8765/tools/independent_booklets/j277-print-pilot.html",{method:"HEAD",timeout:1000},res=>{res.resume();res.on("end",()=>resolve(res.statusCode===200));});req.on("error",()=>resolve(false));req.on("timeout",()=>req.destroy());req.end();});if(ready)break;await new Promise(r=>setTimeout(r,250));}
 if(!ready)throw Error("Local print validation server did not start");
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage();await page.goto("http://127.0.0.1:8765/tools/independent_booklets/j277-print-pilot.html");
 await page.waitForFunction(()=>window.J277PrintReview?.build);
 const all=(await page.evaluate(()=>window.J277PrintReview.ids)).slice().sort((a,b)=>Number(a)-Number(b));
 const ids=process.argv.length>2?process.argv.slice(2):all,results=[];
 if(ids.some(id=>!all.includes(id))||new Set(ids).size!==ids.length)throw Error("Invalid targeted lesson IDs");
 const allowed=(id,pages)=>pages===4||pages===8&&["107","113","115","118","139","145"].includes(id);
 await fs.mkdir(out+"/assembled",{recursive:true});
 for(const id of ids){
  let result;
  try{
   result=await page.evaluate(async id=>{
    let payload;
    try{
     const data=await window.J277PrintReview.assemble(id);
     // Serialize before rendering to verify the actual lesson-record boundary.
     payload=JSON.stringify(data);
     const r=await window.J277PrintReview.render(JSON.parse(payload));
     if(r.pages!==4&&!(r.pages===8&&["107","113","115","118","139","145"].includes(id)))throw Error("Invalid page count");
     const bytes=new Uint8Array(await r.pdf.arrayBuffer());
     let binary="";for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
     return {id,status:"generated",pages:r.pages,bytes:btoa(binary),measured:r.measured,plan:r.attempts.find(x=>x.complete)?.plan,payload};
    }catch(e){return {id,status:"held",reason:String(e.message||e),payload};}
   },id);
   if(result.payload){await fs.writeFile(out+"/assembled/"+id+".json",result.payload+"\n");delete result.payload;}
   if(result.status==="generated"){
    const file=out+"/J277_"+id+".pdf";await fs.writeFile(file,Buffer.from(result.bytes,"base64"));delete result.bytes;
    // Verify the actual physical PDF before processing another lesson.
    execFileSync("python3",["-c","import fitz,sys; d=fitz.open(sys.argv[1]); assert len(d)==int(sys.argv[2]), f\"Unexpected physical page count {len(d)}\"",file,String(result.pages)],{stdio:"pipe"});
   }
  }catch(e){result={id,status:"held",reason:String(e.message||e)};}
  results.push(result);console.log("BOOKLET",JSON.stringify(result));
  // Record every result and continue: held lessons must not block the batch.
  await fs.writeFile(out+"/generation.json",JSON.stringify(results,null,2)+"\n");
  if(result.status!=="generated"||!allowed(id,result.pages)){
   console.log("HELD_LESSON",JSON.stringify({id,reason:result.reason||"Page count differs from four"}));
  }
 }
 await fs.writeFile(out+"/generation.json",JSON.stringify(results,null,2)+"\n");
 if(results.length!==ids.length||new Set(results.map(x=>x.id)).size!==ids.length||results.some(x=>x.status==="generated"&&!allowed(x.id,x.pages)))throw Error("J277 batch must account for every requested lesson and allowed page count");
 // Publication eligibility is checked against the actual PDFs and hub register in CI.
}finally{if(browser)await browser.close();server.kill();}
