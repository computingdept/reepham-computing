import {chromium} from "playwright";
import fs from "node:fs/promises";
import {spawn,execFileSync} from "node:child_process";
const start=Number(process.argv[2]),end=Number(process.argv[3]);
if(!Number.isInteger(start)||!Number.isInteger(end)||start<1||end>320||start>end)throw Error("Invalid H446 batch range");
const out="qa-output/h446-print-"+start+"-"+end;await fs.mkdir(out,{recursive:true});
const server=spawn("python3",["-m","http.server","8766","--bind","127.0.0.1"],{stdio:"ignore"});
let browser;
const verify=["import fitz,sys,json","d=fitz.open(sys.argv[1]); assert len(d) in (4,8)","for i,p in enumerate(d,1):"," assert abs(p.rect.width-595.28)<3 and abs(p.rect.height-841.89)<3, f'Page {i}: not A4'"," assert len(p.get_text().strip())>100, f'Page {i}: insufficient text'"," assert all(0<=b[0]<b[2]<=p.rect.width+1 and 0<=b[1]<b[3]<=p.rect.height+1 for b in p.get_text('blocks') if len(b)>6 and b[6]==0), f'Page {i}: text outside A4'"," p.get_pixmap(matrix=fitz.Matrix(.5,.5),alpha=False)","assert '9 Model Answers' in ' '.join(d[-1].get_text().split()), 'Final page: model answers missing'","assert all('Model Answers' not in p.get_text() for p in list(d)[:-1]), 'Answer page appears early'","print(json.dumps({'pages':len(d)}))"].join("\n");
try{
 let ready=false;
 for(let i=0;i<40;i++){try{ready=(await fetch("http://127.0.0.1:8766/tools/independent_booklets/h446-print-review.html")).ok;}catch{}if(ready)break;await new Promise(r=>setTimeout(r,250));}
 if(!ready)throw Error("H446 print server unavailable");
 browser=await chromium.launch({headless:true});const page=await browser.newPage();
 await page.goto("http://127.0.0.1:8766/tools/independent_booklets/h446-print-review.html");
 await page.waitForFunction(()=>window.H446PrintReview?.build);
 const results=[];
 for(let n=start;n<=end;n++){
  const id=String(n).padStart(3,"0");let result;
  try{
   result=await page.evaluate(async id=>{
    let data;
    try{data=await window.H446PrintReview.assemble(id);const r=await window.H446PrintReview.render(data);
     const bytes=new Uint8Array(await r.pdf.arrayBuffer());let binary="";for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
     return {id,status:"generated",pages:r.pages,bytes:btoa(binary),diagnostics:r.diagnostics,pageGroups:r.pageGroups,selectedQuestions:r.selectedQuestions,omissions:r.omissions};
    }catch(e){const reason=String(e.message||e);let affected="before pagination";
     if(reason.startsWith("Four/eight-page layout failed:")){try{const d=JSON.parse(reason.split("Four/eight-page layout failed: ")[1].split("; page capacity")[0]);affected=d.teachingFits?String(d.pageCount):d.answerPageHeight>728?"teaching pages and final answer page":"teaching pages (exact page not established)";}catch{affected="unconfirmed";}}
     return {id,status:"held",reason,affected,omissions:data?.omissions||[]};
    }
   },id);
   if(result.status==="generated"){
    const file=out+"/H446_"+id+".pdf";await fs.writeFile(file,Buffer.from(result.bytes,"base64"));delete result.bytes;
    const verified=execFileSync("python3",["-c",verify,file],{encoding:"utf8",stdio:["ignore","pipe","pipe"]});
    result.status="pdf_verified_review_pending";result.verification=JSON.parse(verified);
   }
  }catch(e){result={id,status:"held",reason:String(e.stderr||e.message||e),affected:"PDF verification or generation"};}
  results.push(result);console.log("H446_PRINT_RESULT",JSON.stringify(result));await fs.writeFile(out+"/report.json",JSON.stringify(results,null,2)+"\n");
 }
 const good=results.filter(r=>r.status==="pdf_verified_review_pending");console.log("H446_PRINT_SUMMARY",JSON.stringify({start,end,checked:results.length,verified:good.length,four:good.filter(x=>x.pages===4).length,eight:good.filter(x=>x.pages===8).length,held:results.length-good.length,ids:good.map(x=>x.id)}));
 if(results.length!==end-start+1)throw Error("Batch did not account for every requested lesson");
}finally{if(browser)await browser.close();server.kill();}
