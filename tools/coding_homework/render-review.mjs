import {chromium} from "playwright";
import {readFile,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
const out=resolve(process.argv[2]??"review-output");
const books=JSON.parse(await readFile(resolve(out,"page-map.json"),"utf8"));
const browser=await chromium.launch({headless:true});
const results=[];
try{
 for(const b of books){
  const page=await browser.newPage({viewport:{width:794,height:1123},deviceScaleFactor:1});
  await page.emulateMedia({media:"print"});
  await page.goto(pathToFileURL(resolve(out,b.file)).href,{waitUntil:"load"});
  await page.evaluate(()=>document.fonts.ready);
  const findings=await page.evaluate(()=>{
   const tolerance=2;const findings=[];
   for(const p of document.querySelectorAll("section.page")){
    const rect=p.getBoundingClientRect(),body=p.querySelector(".body"),foot=p.querySelector(".foot"),head=p.querySelector(".head");
    const br=body.getBoundingClientRect(),fr=foot.getBoundingClientRect(),hr=head.getBoundingClientRect();
    const issues=[];
    const children=[...body.querySelectorAll("*")].filter(e=>!(e instanceof SVGElement));
    for(const el of children){
     const r=el.getBoundingClientRect();if(!r.width||!r.height)continue;
     if(r.bottom>br.bottom+tolerance)issues.push({kind:"body-bottom-overflow",element:el.tagName,px:Math.round(r.bottom-br.bottom)});
     if(r.right>br.right+tolerance||r.left<br.left-tolerance)issues.push({kind:"horizontal-overflow",element:el.tagName,px:Math.round(Math.max(r.right-br.right,br.left-r.left))});
     if(el.clientWidth&&el.scrollWidth>el.clientWidth+tolerance)issues.push({kind:"internal-horizontal-overflow",element:el.tagName,px:el.scrollWidth-el.clientWidth});
    }
    for(const svg of body.querySelectorAll("svg.flow")){
     const box=svg.viewBox.baseVal;
     const bounds=svg.getBoundingClientRect();
     if(bounds.bottom>br.bottom+tolerance||bounds.left<br.left-tolerance||bounds.right>br.right+tolerance)issues.push({kind:"flowchart-page-overflow"});
     for(const el of svg.querySelectorAll("text,polyline,rect,polygon")){
      const b=el.getBBox();
      if(b.x<box.x||b.y<box.y||b.x+b.width>box.x+box.width||b.y+b.height>box.y+box.height)issues.push({kind:"flowchart-internal-clipping",element:el.tagName,label:el.textContent});
     }
    }
    if(br.bottom>fr.top+tolerance)issues.push({kind:"body-footer-overlap",px:Math.round(br.bottom-fr.top)});
    if(fr.bottom>rect.bottom+tolerance||hr.top<rect.top-tolerance)issues.push({kind:"page-bounds"});
    if(Math.abs(rect.width-210*96/25.4)>tolerance||Math.abs(rect.height-297*96/25.4)>tolerance)issues.push({kind:"incorrect-A4-dimensions"});
    findings.push({page:Number(p.dataset.page),kind:p.dataset.kind,assignment:p.dataset.assignment??null,issues});
   }
   return findings;
  });
  const pdf=b.file.replace(/\.html$/,".pdf");
  await page.pdf({path:resolve(out,pdf),preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false,margin:{top:0,right:0,bottom:0,left:0}});
  results.push({year:b.year,pdf,expectedPages:b.pages,htmlPages:findings.length,findings});
  await page.close();
 }
}finally{await browser.close();}
await writeFile(resolve(out,"render-audit.json"),JSON.stringify(results,null,2)+"\n");
console.log(JSON.stringify(results.map(b=>({year:b.year,htmlPages:b.htmlPages,overflowPages:b.findings.filter(p=>p.issues.length).map(p=>({page:p.page,issues:p.issues.slice(0,5)}))})),null,2));
if(results.some(b=>b.htmlPages!==52||b.findings.some(p=>p.issues.length)))process.exitCode=1;
