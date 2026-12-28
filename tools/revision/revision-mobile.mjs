// Shared mobile presentation for J277 and H446 Revision; no assessment changes.
function figureZoom(doc,root){
 const el=(name)=>doc.createElement(name);
 const dialog=el("dialog");dialog.className="revision-zoom-dialog";dialog.setAttribute("aria-label","Enlarged diagram");
 const controls=el("div");controls.className="revision-zoom-controls";
 const content=el("div");content.className="revision-zoom-scroll";
 let scale=1;
 const resize=()=>{const item=content.firstElementChild;if(item)item.style.setProperty("width",scale*100+"%","important");};
 for(const [label,action] of [["Zoom in",()=>{scale=Math.min(3,scale+.5);resize();}],["Zoom out",()=>{scale=Math.max(1,scale-.5);resize();}],["Close",()=>dialog.close()]]){
  const b=el("button");b.type="button";b.textContent=label;b.addEventListener("click",action);controls.append(b);
 }
 dialog.append(controls,content);doc.body.append(dialog);
 const seen=new WeakSet();
 function add(){
  for(const figure of root.querySelectorAll("figure img,figure svg,.practice-figure,.donow-question-resources img,.donow-resource-panel img")){
   if(seen.has(figure)||figure.closest(".revision-zoom-dialog")||figure.parentElement?.closest("svg")||figure.closest("button,a"))continue;
   seen.add(figure);const b=el("button");b.type="button";b.className="revision-zoom-trigger";b.textContent="Enlarge diagram";
   b.onclick=()=>{const clone=figure.cloneNode(true);clone.removeAttribute("id");clone.removeAttribute("width");clone.removeAttribute("height");content.replaceChildren(clone);scale=1;resize();dialog.showModal();};
   figure.after(b);
  }
 }
 add();new MutationObserver(add).observe(root,{childList:true,subtree:true});
}
export function enhanceMobileGuide(doc){
 const style=doc.createElement("style");
 style.textContent=`@media(max-width:850px){body{margin:0}main{padding:12px!important;max-width:100%;overflow-wrap:anywhere}main h1,main h2{font-size:1.25rem}main h3{font-size:1.05rem}main table{display:block;max-width:100%;overflow-x:auto}main pre{white-space:pre;overflow-x:auto;max-width:100%}main img,main svg{max-width:100%;height:auto}main button,main summary{min-height:44px}main .revision-figure-pair,main .sequence-grid{grid-template-columns:minmax(0,1fr)!important}.revision-zoom-trigger{display:inline-block;margin:4px 0 8px;font:inherit}} .revision-zoom-trigger{font:inherit} @media(min-width:851px){.revision-zoom-trigger{display:none!important}} .revision-zoom-dialog{width:92vw;max-width:92vw;max-height:90dvh;padding:10px;background:white;color:#18221e;border:1px solid #aabbb2;border-radius:8px}.revision-zoom-dialog::backdrop{background:rgba(0,0,0,.65)}.revision-zoom-controls{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}.revision-zoom-controls button{min-height:44px}.revision-zoom-scroll{overflow:auto;max-height:70dvh}.revision-zoom-scroll>img,.revision-zoom-scroll>svg{display:block;width:100%;height:auto;max-width:none!important;max-height:none!important}`;
 doc.head.append(style);
 const script=doc.createElement("script");script.textContent="("+figureZoom.toString()+")(document,document.querySelector('main'));";doc.body.append(script);
}
export function mountMobileRevision({getMode,setMode}){
 const $=id=>document.getElementById(id),workspace=$("workspace"),guide=$("guidePane"),tabs=$("mobileRevisionTabs"),media=matchMedia("(max-width:850px)");
 let view=getMode(),desktopHidden=false;
 const mobile=()=>media.matches;
 function render(){
  workspace.dataset.mobileView=view;
  for(const b of tabs.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.view===view));
 }
 function adapt(){
  if(mobile()){desktopHidden=$("guideToggle").getAttribute("aria-pressed")==="true";guide.hidden=false;render();}
  else{guide.hidden=desktopHidden;view=getMode();render();}
 }
 tabs.addEventListener("click",event=>{
  const button=event.target.closest("button[data-view]");if(!button||!mobile())return;
  view=button.dataset.view;
  if(view!=="guide"&&getMode()!==view)setMode(view);
  render();window.scrollTo({top:0,behavior:"auto"});
 });
 media.addEventListener("change",adapt);adapt();
 const position=$("position"),progress=$("mobileRevisionProgress");
 const updateProgress=()=>{const m=position.textContent.match(/Question (\d+) of (\d+)/);progress.hidden=!m;if(m){progress.max=Number(m[2]);progress.value=Number(m[1]);}};
 new MutationObserver(updateProgress).observe(position,{childList:true,characterData:true,subtree:true});updateProgress();
 const answer=$("answer");let shown=false,schemeShown=false;
 new MutationObserver(()=>{
  const visible=!answer.hidden,scheme=answer.querySelector(".revision-mark-scheme"),markVisible=visible&&!!scheme&&!scheme.closest("[hidden]");
  if(mobile()&&view!=="guide"&&((visible&&!shown)||(markVisible&&!schemeShown))){
   const target=markVisible&&!schemeShown?scheme:answer;requestAnimationFrame(()=>target.scrollIntoView({block:"start",behavior:"auto"}));
  }
  shown=visible;schemeShown=markVisible;
 }).observe(answer,{attributes:true,attributeFilter:["hidden"],childList:true,subtree:true});
 for(const id of ["previous","next","progressReattempt"]){$(id)?.addEventListener("click",()=>{if(mobile())requestAnimationFrame(()=>window.scrollTo({top:0,behavior:"auto"}));});}
 figureZoom(document,$("practicePane"));
}
