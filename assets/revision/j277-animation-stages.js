/* Shared revision projection of existing lesson SVGs. No educational data copied. */
(function(){
"use strict";
function project(){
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
}
const report=project();
const selectors=".revision-print-shift,.revision-print-visual-sequence";
for(const container of document.querySelectorAll(selectors)){
 const frames=[...container.children];
 const controls=document.createElement("div");controls.className="revision-animation-controls";
 const prev=document.createElement("button"),next=document.createElement("button"),status=document.createElement("span");
 prev.type=next.type="button";prev.textContent="Previous";next.textContent="Next";status.setAttribute("aria-live","polite");
 controls.append(prev,status,next);container.after(controls);
 let index=0;
 function show(){frames.forEach((frame,i)=>{frame.toggleAttribute("hidden",i!==index);frame.setAttribute("data-revision-animation-stage",String(i+1));});prev.disabled=index===0;next.disabled=index===frames.length-1;status.textContent="Stage "+(index+1)+" of "+frames.length;}
 prev.addEventListener("click",()=>{if(index>0)index--;show()});next.addEventListener("click",()=>{if(index<frames.length-1)index++;show()});show();
}
window.J277RevisionAnimations={report,showAll(){document.querySelectorAll("[data-revision-animation-stage]").forEach(el=>el.removeAttribute("hidden"));}};
})();
