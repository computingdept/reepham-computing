/* H446 print adapter; existing shared renderer, no new teaching content. */
const {printRevision}=require("./shared/revision-print.cjs");
printRevision({
 out:"qa-output/h446-compact-revision",
 html:"docs/audits/h446-compact-print-build.html",
 filename:"H446_Revision_Guide_REVIEW.pdf",
 header:"OCR H446 · Computer Science · Teacher review",
 inventory:{answers:46,point:29,visual:0,band:14,sections:8,steps:0,images:23},
 async prepareAnimations(page){
  return page.evaluate(()=>{
   if(document.querySelectorAll(".revision-visual-series").length!==8)throw Error("Visual recap sequence missing");
   if(document.querySelectorAll(".rhs-award-tick").length!==55||document.querySelectorAll(".rhs-band-teaching-target[data-label]").length!==70)throw Error("Marking annotations missing");
   if(document.querySelectorAll(".rhs-unannotated-model").length!==3)throw Error("Unannotated answers missing");
   const images=[...document.querySelectorAll(".revision-visual img")];
   if(images.some(i=>!i.complete||!i.naturalWidth))throw Error("Unreadable source SVG");
   return {originalSvgImages:images.length,visualRecaps:8};
  });
 }
}).catch(e=>{console.error(e);process.exitCode=1});
