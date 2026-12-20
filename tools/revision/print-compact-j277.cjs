/* Review-only projection of the freshly generated central HTML. */
const {chromium}=require("playwright"),fs=require("node:fs"),path=require("node:path");
(async()=>{
 const out=path.resolve(process.env.J277_REVIEW_OUT||"qa-output/j277-compact-revision"),audit=JSON.parse(fs.readFileSync(path.join(out,"build-audit.json"),"utf8"));
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:960}}),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto("http://127.0.0.1:8765/"+(process.env.J277_REVIEW_HTML||"docs/audits/j277-compact-print-build.html"),{waitUntil:"networkidle"});
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));});
  const inventory=await page.evaluate(()=>{
   const a=[...document.querySelectorAll("details.answer")],s=[...document.querySelectorAll(".revision-sequence-step")];
   return {answers:a.length,point:a.filter(e=>e.querySelector(".rhs-award-tick")).length,visual:a.filter(e=>e.querySelector('img[alt$="marked answer figure"]')).length,band:a.filter(e=>e.querySelector(".rhs-banded-response")).length,sections:document.querySelectorAll("main > section[id]").length,steps:s.length,images:document.images.length,broken:[...document.images].filter(i=>!i.naturalWidth).length};
  });
  if(inventory.answers!==53||inventory.point!==49||inventory.visual!==3||inventory.band!==1||inventory.sections!==11||!inventory.steps||inventory.broken||errors.length||audit.marking_presentation?.length!==53)throw Error("Source inventory mismatch "+JSON.stringify(inventory));
  await page.screenshot({path:path.join(out,"screen-sample.png")});
  await page.evaluate(()=>{document.querySelectorAll("details.answer").forEach(e=>e.open=true);document.querySelectorAll(".revision-sequence-step").forEach(e=>e.hidden=false);});
  // Project the original animation states into separate static print frames.
  const shiftAudit=await page.evaluate(()=>{
    const shared=window.J277RevisionAnimations;
    if(!shared||Object.keys(shared.report).length!==6)throw Error("Shared revision animation projection missing");
    const stages=[...document.querySelectorAll(".revision-print-shift,.revision-print-visual-sequence")];
    if(stages.length!==5)throw Error("Online sequence inventory changed");
    for(const container of stages){
      const controls=container.nextElementSibling,frames=[...container.children];
      const prev=controls?.querySelector("button:first-child"),next=controls?.querySelector("button:last-child");
      if(!prev||!next||frames.filter(f=>!f.hasAttribute("hidden")).length!==1||!prev.disabled)throw Error("Online initial stage invalid");
      for(let i=1;i<frames.length;i++){next.click();if(frames.filter(f=>!f.hasAttribute("hidden")).length!==1||frames[i].hasAttribute("hidden"))throw Error("Online next stage invalid");}
      if(!next.disabled)throw Error("Online last stage invalid");
      for(let i=frames.length-2;i>=0;i--){prev.click();if(frames[i].hasAttribute("hidden")||frames.filter(f=>!f.hasAttribute("hidden")).length!==1)throw Error("Online previous stage invalid");}
    }
    shared.showAll();
    if(document.querySelectorAll("[data-revision-animation-stage]").length!==14||document.querySelectorAll("[data-revision-animation-stage][hidden]").length)throw Error("Print stages missing");
    return shared.report;
  });
  await page.addStyleTag({content:`@page{size:A4} @media print{
   html,body{background:white!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}
   main{width:auto!important;max-width:none!important;margin:0!important;padding:0!important}
   section[id^="S"]{break-before:auto;margin:18px 0} h1,h2,h3,summary{break-after:avoid}
   main>nav{display:grid!important;grid-template-columns:1fr 1fr;gap:3mm 5mm;margin-bottom:5mm}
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
   .revision-visual{margin:2mm auto!important;padding:5px}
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
  if(print.open!==53||print.steps!==print.visible||print.contents!==11||print.unresolvedAnimations||errors.length)throw Error("Incomplete print projection");
  await page.pdf({path:path.join(out,"J277_Complete_Revision_Guide_REVIEW.pdf"),format:"A4",printBackground:true,preferCSSPageSize:true,displayHeaderFooter:true,headerTemplate:'<div style="font-size:8px;width:100%;padding:0 12mm;color:#555">OCR J277 · Computer Science · Teacher review</div>',footerTemplate:'<div style="font-size:8px;width:100%;text-align:center;color:#555">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',margin:{top:"15mm",bottom:"15mm",left:"13mm",right:"13mm"}});
  fs.writeFileSync(path.join(out,"browser-audit.json"),JSON.stringify({inventory,print,shiftAudit,errors},null,2));console.log(JSON.stringify({inventory,print,shiftAudit,errors}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
