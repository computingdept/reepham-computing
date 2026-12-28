// Mobile presentation only. Never recreate editors or modify assessment state.
const media=matchMedia("(max-width:760px)");
export function mountMobileLab({task,right,native=false,editorLabel="Code & output"}){
 if(!task||!right||document.getElementById("mobileLabTabs"))return;
 task.dataset.mobileLabPane="task";right.dataset.mobileLabPane="right";
 const nav=document.createElement("nav");nav.id="mobileLabTabs";nav.setAttribute("aria-label","CodeLab view");
 const views=native?[["task","Task"],["code","Code"],["output","Output"]]:[["task","Task"],["code",editorLabel]];
 function setView(view,scroll=true){
  document.body.dataset.labView=view;
  for(const b of nav.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.view===view));
  if(scroll&&media.matches)window.scrollTo({top:0,behavior:"auto"});
 }
 for(const [id,title] of views){const b=document.createElement("button");b.type="button";b.dataset.view=id;b.textContent=title;b.onclick=()=>setView(id);nav.append(b);}
 document.body.prepend(nav);document.body.dataset.labNative=String(native);
 document.body.classList.add("lab-mobile-active");setView("task",false);
 if(native){
  const run=document.getElementById("run");
  run?.addEventListener("click",()=>{if(media.matches&&!run.disabled)requestAnimationFrame(()=>setView("output"));},true);
 }
}
function init(){
 const right=document.getElementById("editorPane");
 if(right){
  const start=()=>{if(document.body.classList.contains("workspace")&&!right.hidden)mountMobileLab({task:document.querySelector("body>main"),right});};
  start();new MutationObserver(start).observe(right,{attributes:true,attributeFilter:["hidden"]});return;
 }
 const lmc=document.getElementById("simulator");
 if(lmc){
  document.body.classList.add("lab-mobile-lmc");
  mountMobileLab({task:document.querySelector(".layout>.left"),right:document.querySelector(".layout>.right"),editorLabel:"Simulator"});
  return;
 }
 const task=document.querySelector(".layout>.panel.left"),nativeRight=document.querySelector(".layout>.panel.right");
 if(task&&nativeRight)mountMobileLab({task,right:nativeRight,native:true});
}
init();
