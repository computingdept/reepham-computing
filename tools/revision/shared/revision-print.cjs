/* Review-only projection of the freshly generated central HTML. */
const {chromium}=require("playwright"),fs=require("node:fs"),path=require("node:path");
async function printRevision(config){
 const out=path.resolve(config.out),audit=JSON.parse(fs.readFileSync(path.join(out,"build-audit.json"),"utf8"));
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:960}}),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto("http://127.0.0.1:8765/"+config.html,{waitUntil:"networkidle"});
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));});
  const inventory=await page.evaluate(()=>{
   const a=[...document.querySelectorAll("details.answer")],s=[...document.querySelectorAll(".revision-sequence-step")];
   return {answers:a.length,point:a.filter(e=>e.querySelector(".rhs-award-tick")).length,visual:a.filter(e=>e.querySelector('img[alt$="marked answer figure"]')).length,band:a.filter(e=>e.querySelector(".rhs-banded-response")).length,sections:document.querySelectorAll("main > section[id]").length,steps:s.length,images:document.images.length,broken:[...document.images].filter(i=>!i.naturalWidth).length};
  });
  if(Object.entries(config.inventory).some(([key,value])=>inventory[key]!==value)||inventory.broken||errors.length||audit.marking_presentation?.length!==config.inventory.answers)throw Error("Source inventory mismatch "+JSON.stringify(inventory));
  await page.screenshot({path:path.join(out,"screen-sample.png")});
  await page.evaluate(()=>{document.querySelectorAll("details.answer").forEach(e=>e.open=true);document.querySelectorAll(".revision-sequence-step").forEach(e=>e.hidden=false);});
  const shiftAudit=await config.prepareAnimations(page);
  await page.addStyleTag({content:`@page{size:A4} @media print{
   html,body{background:white!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}
   main{width:auto!important;max-width:none!important;margin:0!important;padding:0!important}
   section[id^="S"]{break-before:auto;margin:10px 0} h1,h2,h3,summary{break-after:avoid}
   h2{margin:14px 0 6px;padding-bottom:5px} h3{margin:12px 0 5px}
   p{margin:4px 0} article{margin-bottom:6px} li{margin:2px 0}
   ul,ol{margin-block:5px} pre{margin:5px 0;padding:6px}
   table{margin-block:4px} td{padding:4px 7px}
   main>nav{display:grid!important;grid-template-columns:1fr 1fr;gap:2mm 5mm;margin-bottom:3mm}
   main>nav a{font-size:10pt;text-decoration:none}
   .revision-print-shift{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
   .revision-print-shift svg{width:100%;max-height:none!important;break-inside:avoid}
   .revision-print-visual-sequence{display:grid;grid-template-columns:1fr;gap:2mm}
   .revision-print-static-stage{break-inside:avoid}
   .revision-print-static-stage svg{max-height:65mm!important;display:block}
   .revision-print-stage-label{font-size:9pt;font-weight:600;color:#245868}
   .revision-visual:has(.revision-print-visual-sequence){break-inside:auto}
   details.answer .ref{display:none!important}
   details.answer{margin:3px 0;padding:4px 6px}
   details.answer .rhs-feedback-total{margin:4px 0}
   .revision-visual{margin:1.5mm auto!important;padding:4px}
   .revision-visual svg,.revision-visual img{object-fit:contain;margin-inline:auto}
   .revision-exam-figure{margin:5px 0}
   .revision-visual figcaption{font-size:9pt}
   .revision-exam-figure,.revision-visual,pre,tr{break-inside:avoid}
   details.answer[open]{break-inside:auto}
   .revision-sequence-step{display:list-item!important}
   .revision-sequence-controls,.revision-animation-controls,.audit,button,.ref{display:none!important}
   th{padding:5px 7px;border:1px solid #c9cdd0;text-align:left}
   td{overflow-wrap:anywhere} pre,.rhs-feedback-code-line{white-space:pre-wrap!important;overflow-wrap:anywhere}
   .revision-exam-figure img{max-width:100%!important;max-height:125mm!important;object-fit:contain}
  }`});
  await page.emulateMedia({media:"print"});
  const print=await page.evaluate(()=>{const s=[...document.querySelectorAll(".revision-sequence-step")];return {open:document.querySelectorAll("details.answer[open]").length,steps:s.length,visible:s.filter(e=>e.getClientRects().length>0).length,contents:[...document.querySelectorAll("main>nav a")].filter(e=>e.getClientRects().length>0).length,unresolvedAnimations:document.querySelectorAll(".revision-visual svg[data-nl-animation]").length};});
  if(print.open!==config.inventory.answers||print.steps!==print.visible||print.contents!==config.inventory.sections||print.unresolvedAnimations||errors.length)throw Error("Incomplete print projection");
  await page.pdf({path:path.join(out,config.filename),format:"A4",printBackground:true,preferCSSPageSize:true,displayHeaderFooter:true,headerTemplate:`<div style="font-size:8px;width:100%;padding:0 12mm;color:#555">${config.header}</div>`,footerTemplate:'<div style="font-size:8px;width:100%;text-align:center;color:#555">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',margin:{top:"15mm",bottom:"15mm",left:"13mm",right:"13mm"}});
  fs.writeFileSync(path.join(out,"browser-audit.json"),JSON.stringify({inventory,print,shiftAudit,errors},null,2));console.log(JSON.stringify({inventory,print,shiftAudit,errors}));
 }finally{await browser.close()}
}
module.exports={printRevision};
