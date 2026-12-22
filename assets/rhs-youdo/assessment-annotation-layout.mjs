/* Floating marking annotations: text remains in normal inline flow.
 * Locate anchors after wrapping, then position controls in the inter-line space.
 * No stored screen coordinates, no extra space around individual evidence words.
 */
const observers=new WeakMap();
const intersects=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
function words(body){
 const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT),rects=[];let n;
 while(n=walker.nextNode()){
  if(n.parentElement.closest(".assessment-annotation-layer"))continue;
  const r=document.createRange();
  for(const m of n.textContent.matchAll(/\S+/g)){r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);rects.push(...r.getClientRects());}
 }
 return rects;
}
export function attachAssessmentAnnotations(root,inspector){
 observers.get(root)?.disconnect();
 const body=root.querySelector(".rhs-feedback-answer,.rhs-band-teaching-ink");
 if(!body)throw Error("Missing answer body");
 const targets=[...body.querySelectorAll(".rhs-mark-target,.rhs-band-teaching-target")],items=[];
 for(const target of targets){
  const tick=target.querySelector(":scope > .rhs-award-tick"),label=tick?"✓":target.dataset.label,description=tick?tick.title:target.title;
  if(!label||!description)throw Error("Annotation missing label");
  tick?.remove();
  const text=target.textContent;
  if(!text.trim())throw Error("Annotation missing evidence");
  target.classList.add("assessment-evidence");
  target.classList.add(tick?"assessment-point-credit":"assessment-framework-credit");
  const control=document.createElement("button");control.type="button";control.className="assessment-annotation-label";control.textContent=label;
  control.title=description;control.setAttribute("aria-label",description+(tick?", one mark":""));control.setAttribute("aria-pressed","false");
  const color=getComputedStyle(target).getPropertyValue("--rhs-band-label").trim();if(color)control.style.setProperty("--rhs-band-label",color);
  if(inspector)control.addEventListener("click",()=>{
   root.querySelectorAll(".assessment-annotation-label").forEach(n=>n.setAttribute("aria-pressed",String(n===control)));
   inspector.querySelector("[data-criterion]").textContent=description+(tick?" · 1 mark":" · assessment framework");
   inspector.querySelector("[data-evidence]").textContent=text;
  });
  if(!inspector){control.tabIndex=-1;control.removeAttribute("aria-pressed");control.style.cursor="default";control.style.pointerEvents="none";}
  items.push({target,control});
 }
 const layer=document.createElement("span");layer.className="assessment-annotation-layer";
 for(const {control} of items)layer.append(control);
 body.append(layer);
 function layout(){
  if(!body.isConnected)return;
  const bounds=body.getBoundingClientRect(),textBoxes=words(body),placed=[];let unresolved=0;
  for(const {target,control} of items){
   const anchor=target.getClientRects()[0];
   if(!anchor){unresolved++;continue;}
   let chosen=null;
   for(const em of [.56,.50,.44]){
    control.style.fontSize=em+"em";
    const w=control.offsetWidth,h=control.offsetHeight;
    for(const dy of [2,1,3,4,5,6,7,8]){
     for(const dx of [0,4,-4,8,-8,12,-12,18,-18,24,-24,32,-32,40,-40]){
      const left=Math.max(bounds.left,Math.min(bounds.right-w,anchor.left+dx)),top=anchor.top-h-dy;
      const r={left,top,right:left+w,bottom:top+h};
      if(top<bounds.top||[...textBoxes,...placed].some(b=>intersects(r,b)))continue;
      chosen=r;break;
     }
     if(chosen)break;
    }
    if(chosen)break;
   }
   if(!chosen){unresolved++;control.style.visibility="hidden";continue;}
   control.style.visibility="visible";control.style.left=(chosen.left-bounds.left)+"px";control.style.top=(chosen.top-bounds.top)+"px";placed.push(chosen);
  }
  body.dataset.annotationUnresolved=String(unresolved);
 }
 layout();
 const observer=new ResizeObserver(layout);observer.observe(body);observers.set(root,observer);
 document.fonts.ready.then(layout);
 return targets.length;
}
