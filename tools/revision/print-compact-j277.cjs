/* Review-only projection of the freshly generated central HTML. */
const {chromium}=require("playwright"),fs=require("node:fs"),path=require("node:path");
(async()=>{
 const out=path.resolve("qa-output/j277-compact-revision"),audit=JSON.parse(fs.readFileSync(path.join(out,"build-audit.json"),"utf8"));
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:960}}),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto("http://127.0.0.1:8765/docs/audits/j277-compact-print-build.html",{waitUntil:"networkidle"});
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
    const animations=[...document.querySelectorAll('.revision-visual svg[data-nl-animation]')];
    const expected={"shift-left":[6,12],"shift-right":[6,3],"shift-round-down":[7,3,1,2,4]};
    if(animations.length!==6)throw Error("Unexpected animation inventory: "+animations.map(s=>s.getAttribute("data-nl-animation")).join(", "));
    const counts={};
    for(const svg of animations){
      const kind=svg.getAttribute("data-nl-animation"),states=expected[kind];
      if(counts[kind])throw Error("Repeated animation "+kind);
      // These are also original lesson animations: isolate their complete source states.
      if(kind==="overflow"){
        if(svg.querySelectorAll("[data-nl-result]").length!==1)throw Error("Overflow result source changed");
        svg.removeAttribute("data-nl-animation");
        svg.querySelector("[data-nl-result]").removeAttribute("data-nl-result");
        counts[kind]=[{complete:true}];
        continue;
      }
      if(kind==="colour-depth"||kind==="sound-rate"){
        const selector="[data-nl-sequence-step],[data-nl-sequence-final]";
        const groups=[...svg.children].filter(g=>g.matches(selector));
        const required=kind==="colour-depth"?3:2;
        if(groups.length!==required||!groups[required-1].hasAttribute("data-nl-sequence-final"))throw Error("Sequence state source changed "+kind);
        const container=document.createElement("div");container.className="revision-print-visual-sequence";
        counts[kind]=[];
        groups.forEach((group,i)=>{
          const frame=svg.cloneNode(true);frame.removeAttribute("data-nl-animation");frame.removeAttribute("style");
          [...frame.children].filter(g=>g.matches(selector)).forEach((g,j)=>{
            if(j!==i)g.remove();
            else{g.removeAttribute("data-nl-sequence-step");g.removeAttribute("data-nl-sequence-final");g.removeAttribute("style");}
          });
          if(frame.querySelectorAll(selector).length)throw Error("Unresolved animation state");
          const label=document.createElement("div");label.className="revision-print-stage-label";label.textContent="Stage "+(i+1)+" of "+required;
          const wrapper=document.createElement("div");wrapper.className="revision-print-static-stage";wrapper.append(label,frame);container.append(wrapper);
          counts[kind].push({stage:i+1,sourceText:group.textContent.trim()});
        });
        svg.replaceWith(container);continue;
      }
      if(!states)throw Error("Unknown animation "+kind);
      const groups=[...svg.children].filter(g=>g.matches("[data-shift-before],[data-shift-after],[data-shift-sequence-step],[data-shift-sequence-final]"));
      const cells=[...svg.children].filter(g=>g.matches("rect.nl-bit-cell"));
      const places=[...svg.children].filter(g=>g.matches("text.nl-bit-place"));
      if(groups.length!==states.length||cells.length!==8||places.length!==8)throw Error("Animation state source changed "+kind);
      const xset=new Set(places.map(e=>e.getAttribute("x")));
      const container=document.createElement("div");container.className="revision-print-shift";
      const ns="http://www.w3.org/2000/svg";
      function make(tag,attrs,text){const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(text!==undefined)el.textContent=text;return el;}
      counts[kind]=[];
      groups.forEach((group,i)=>{
        const digits=[...group.querySelectorAll("text.nl-bit-digit")].filter(d=>xset.has(d.getAttribute("x"))).sort((a,b)=>Number(a.getAttribute("x"))-Number(b.getAttribute("x")));
        const denary=group.querySelector(".nl-shift-denary")?.textContent.trim(),value=Number(denary?.match(/\d+$/)?.[0]),bits=digits.map(d=>d.textContent.trim()).join("");
        if(digits.length!==8||!/^[01]{8}$/.test(bits)||value!==states[i]||parseInt(bits,2)!==value)throw Error("Shift state mismatch "+kind);
        const frame=make("svg",{viewBox:"0 0 540 175",role:"img","aria-label":"Stage "+(i+1)+": "+bits+", "+denary});
        frame.append(make("text",{x:270,y:16,"text-anchor":"middle","font-size":13,"font-weight":700,fill:"#245868"},(i+1)+". "+(i===0?"Starting value":kind==="shift-left"?"After left shift":kind==="shift-right"?"After right shift":i<=2?"After right shift "+i:"After left shift "+(i-2))));
        places.forEach(place=>{const el=place.cloneNode(true);el.removeAttribute("class");el.setAttribute("y","37");el.setAttribute("text-anchor","middle");el.setAttribute("font-size","15");el.setAttribute("fill","#35454b");frame.append(el)});
        cells.forEach((cell,j)=>{const el=cell.cloneNode(true);el.removeAttribute("class");el.setAttribute("y","47");el.setAttribute("fill",digits[j].textContent.trim()==="1"?"#dff0e6":"#edf3f6");el.setAttribute("stroke","#88a8a3");frame.append(el)});
        digits.forEach(d=>{const el=d.cloneNode(true);el.removeAttribute("class");el.setAttribute("y","84");el.setAttribute("text-anchor","middle");el.setAttribute("font-size","24");el.setAttribute("font-weight","700");el.setAttribute("fill",d.textContent.trim()==="1"?"#195b42":"#33434b");frame.append(el)});
        frame.append(make("text",{x:270,y:135,"text-anchor":"middle","font-size":19,"font-weight":700,fill:"#243b40"},denary));
        container.append(frame);counts[kind].push({value,bits});
      });
      svg.replaceWith(container);
    }
    if(document.querySelectorAll(".revision-visual svg[data-nl-animation]").length||Object.keys(counts).length!==6)throw Error("Unresolved animation inventory");
    return counts;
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
   .revision-sequence-controls,.audit,button,.ref{display:none!important}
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
