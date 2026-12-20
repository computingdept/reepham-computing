/* J277-specific print review configuration. */
const {printRevision}=require("./shared/revision-print.cjs");
async function prepareAnimations(page){
  // Project the original animation states into separate static print frames.
  return page.evaluate(()=>{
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
}
printRevision({
 out:process.env.J277_REVIEW_OUT||"qa-output/j277-compact-revision",
 html:process.env.J277_REVIEW_HTML||"docs/audits/j277-compact-print-build.html",
 filename:"J277_Complete_Revision_Guide_REVIEW.pdf",
 header:"OCR J277 · Computer Science · Teacher review",
 inventory:{answers:53,point:49,visual:3,band:1,sections:11,steps:16},
 prepareAnimations
}).catch(e=>{console.error(e);process.exitCode=1});
