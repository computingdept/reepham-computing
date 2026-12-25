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
 const ids=(await page.evaluate(()=>window.J277PrintReview.ids)).slice().sort((a,b)=>Number(a)-Number(b)),results=[];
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
     if(r.pages!==4)throw Error("Invalid page count");
     const bytes=new Uint8Array(await r.pdf.arrayBuffer());
     let binary="";for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
     return {id,status:"generated",pages:r.pages,bytes:btoa(binary),measured:r.measured,plan:r.attempts.find(x=>x.complete)?.plan,payload};
    }catch(e){return {id,status:"held",reason:String(e.message||e),payload};}
   },id);
   if(result.payload){await fs.writeFile(out+"/assembled/"+id+".json",result.payload+"\n");delete result.payload;}
   if(result.status==="generated"){
    const file=out+"/J277_"+id+".pdf";await fs.writeFile(file,Buffer.from(result.bytes,"base64"));delete result.bytes;
    // Verify the actual physical PDF before processing another lesson.
    execFileSync("python3",["-c","import fitz,sys; d=fitz.open(sys.argv[1]); assert len(d)==4, f\"Expected four physical pages, got {len(d)}\"",file],{stdio:"pipe"});
   }
  }catch(e){result={id,status:"held",reason:String(e.message||e)};}
  results.push(result);console.log("BOOKLET",JSON.stringify(result));
  // Save progress before the stop; keep the failing source for review.
  await fs.writeFile(out+"/generation.json",JSON.stringify(results,null,2)+"\n");
  if(result.status!=="generated"||result.pages!==4){
   const stop={id,reason:result.reason||"Page count differs from four",checked:results.length,remaining:ids.slice(results.length)};
   await fs.writeFile(out+"/first-failure.json",JSON.stringify(stop,null,2)+"\n");
   console.log("FIRST_FAILURE",JSON.stringify(stop));
   if(/No fitting page[234] layout/.test(result.reason||"")){
    try{
     const failedPage=result.reason.includes("No fitting page4 layout")?4:result.reason.includes("No fitting page3 layout")?3:2;
     const preview=await page.evaluate(async ({id,failedPage})=>{
      const {generateFailurePreview}=await import("/tools/independent_booklets/j277-print-pilot-renderer.mjs?v=20261224-lesson-assembly1");
      const data=await window.J277PrintReview.assemble(id);
      const r=await generateFailurePreview(window.jspdf.jsPDF,data,failedPage);
      const bytes=new Uint8Array(await r.pdf.arrayBuffer());
      let binary="";for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
      return {bytes:btoa(binary),measured:r.measured,plan:r.plan};
     },{id,failedPage});
     await fs.writeFile(out+"/DIAGNOSTIC_ONLY_"+id+".pdf",Buffer.from(preview.bytes,"base64"));delete preview.bytes;
     await fs.writeFile(out+"/diagnostic.json",JSON.stringify(preview,null,2)+"\n");
     console.log("DIAGNOSTIC_PREVIEW",JSON.stringify(preview));
    }catch(e){console.log("DIAGNOSTIC_FAILED",String(e.message||e));}
   }
   break;
  }
 }
 await fs.writeFile(out+"/generation.json",JSON.stringify(results,null,2)+"\n");
 if(results.length!==30||results.some(x=>x.status!=="generated"||x.pages!==4))throw Error("J277 requires four pages for every lesson; held lessons require content refinement");
}finally{if(browser)await browser.close();server.kill();}
