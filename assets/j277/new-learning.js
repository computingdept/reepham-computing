/* J277 New Learning: synchronize scenes with the shared reveal controller.
   Opt-in SVG motion runs once per entry to its reveal, and resets on exit. */
(function(){
 const root=document.getElementById("new-learning");if(!root)return;
 const stages=[...root.querySelectorAll(".nl-stage")];
 const figures=[...root.querySelectorAll("[data-cpu-step]")];
 // Inform the teacher without adding playback controls or changing the SVG layout.
 figures.forEach((figure,i)=>{
  if(!figure.querySelector("[data-nl-animation]"))return;
  const label=stages[i]?.querySelector(".nl-stage-label");
  if(!label||label.querySelector(".nl-animation-cue"))return;
  const cue=document.createElement("span");
  cue.className="nl-animation-cue";
  cue.textContent="▶ Animated visual";
  label.append(" ",cue);
 });

 // Optional code-execution controls. The code remains fixed; only the active
 // source line and explicitly named SVG text fields change. No runtime evaluation.
 const executions=new Map();
 stages.forEach((stage,i)=>{
  const panel=stage.querySelector("[data-nl-execution]");
  if(!panel)return;
  let frames;
  try{frames=JSON.parse(panel.getAttribute("data-nl-execution"));}catch{return;}
  const lines=[...panel.querySelectorAll(".nl-erl-line")];
  if(!Array.isArray(frames)||!frames.length||!frames.every(f=>f&&Number.isInteger(f.line)&&lines.some(l=>Number(l.dataset.line)===f.line)&&typeof f.description==="string"))return;
  const fields=[...(figures[i]?.querySelectorAll("[data-nl-exec-value]")||[])];
  const controls=document.createElement("div");controls.className="nl-exec-controls";
  const status=document.createElement("div");status.className="nl-exec-status";
  const count=document.createElement("span");count.className="nl-exec-count";
  const description=document.createElement("div");description.setAttribute("aria-live","polite");
  status.append(count,description);
  const buttons=document.createElement("div");buttons.className="nl-exec-buttons";
  const button=(label)=>{const b=document.createElement("button");b.type="button";b.textContent=label;return b;};
  const reset=button("Reset"),back=button("Previous line"),next=button("Next line");
  buttons.append(reset,back,next);controls.append(status,buttons);panel.after(controls);
  let at=0;
  function show(n){
   at=Math.max(0,Math.min(n,frames.length-1));const f=frames[at];
   lines.forEach(l=>{const active=Number(l.dataset.line)===f.line;l.classList.toggle("nl-erl-active",active);if(active)l.setAttribute("aria-current","step");else l.removeAttribute("aria-current");});
   fields.forEach(el=>{const key=el.getAttribute("data-nl-exec-value");if(Object.prototype.hasOwnProperty.call(f.values||{},key))el.textContent=String(f.values[key]);});
   count.textContent="EXECUTION "+(at+1)+" OF "+frames.length+" · LINE "+f.line;
   description.textContent=f.description;back.disabled=at===0;next.disabled=at===frames.length-1;reset.disabled=at===0;
  }
  reset.addEventListener("click",e=>{e.stopPropagation();show(0);});
  back.addEventListener("click",e=>{e.stopPropagation();show(at-1);});
  next.addEventListener("click",e=>{e.stopPropagation();show(at+1);});
  executions.set(i,()=>show(0));show(0);
 });

 let previous=-1;
 function sync(){
  const active=Math.max(0,stages.findIndex(s=>!s.hidden));
  figures.forEach((f,i)=>{
   f.hidden=i!==active;
   if(active!==previous)f.querySelectorAll("[data-nl-animation]").forEach(svg=>svg.classList.toggle("nl-playing",i===active));
  });
  if(active!==previous)executions.get(active)?.();
  previous=active;
 }
 const obs=new MutationObserver(sync);
 stages.forEach(s=>obs.observe(s,{attributes:true,attributeFilter:["hidden"]}));
 sync();
})();
