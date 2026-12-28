// Shared Maze Racer presentation only; lesson data and engine scripts stay intact.
const css=`
body > header{padding:5px 10px;gap:10px;min-height:42px;flex:none}
body > header > div:first-child{min-width:0}
body > header > div:first-child > small,body > header h1{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
body > header .sub{font-size:12px;line-height:1.3}
body > header .tabs{gap:5px;flex-shrink:0}
body > header .tabs button{min-height:32px;padding:5px 10px}
#previewLabel:empty{display:none}#previewLabel{line-height:1.2;margin-top:2px}
.lefthead{padding:8px 10px 2px}.steps button{min-height:36px;padding:3px 7px;margin-bottom:4px;gap:8px}.journey-phase-tile{min-height:27px;flex-basis:68px;padding:3px 5px}
.micro{margin-top:3px;gap:4px}.micro button{min-height:28px;padding:3px 8px}
.scroll{padding:12px 14px 16px}.rightscroll{padding:7px 10px;gap:7px}
.file{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:4px 9px}.file .run-game{min-height:34px;padding:5px 12px;font:750 13px/1.4 system-ui,sans-serif}.file #reset{min-height:30px;padding:3px 9px;font:650 12px/1.4 system-ui,sans-serif}
.focus-bar{padding:3px 8px}#focusCode,#code{height:clamp(140px,23dvh,205px);min-height:120px}
.previewtop{padding:5px 8px;gap:6px}.preview:not(:fullscreen) iframe{height:clamp(240px,38dvh,390px)}
.controls{padding:4px;gap:4px}.controls button{padding:4px 8px;min-height:30px}
.nav{padding:5px 8px}.nav button{padding:5px 10px;min-height:32px}.foot{padding:2px 10px;font-size:11px;line-height:1.25}
@media(max-width:660px){body > header{align-items:flex-start;gap:5px}body > header .tabs{flex-wrap:wrap}.scroll,.rightscroll{padding:8px}.preview:not(:fullscreen) iframe{height:260px}#focusCode,#code{height:180px}}
#mazeMobileTabs{display:none}
@media screen and (max-width:660px){
 body{min-width:0;max-width:100%}
 #mazeMobileTabs{display:flex;gap:6px;padding:6px 8px;position:sticky;top:0;background:#fff;z-index:25;border-bottom:1px solid var(--line)}
 #mazeMobileTabs button{flex:1;min-height:44px;font:650 15px system-ui,sans-serif}
 #mazeMobileTabs button[aria-pressed="true"]{background:var(--green);color:#fff}
 #mazeMobileTabs button:disabled{opacity:.5}
 body[data-maze-mobile-view="task"] .layout>section.panel{display:none}
 body[data-maze-mobile-view="code"] .layout>aside.panel{display:none}
 body[data-journey-view="demo"] #mazeMobileTabs,body[data-journey-view="quiz"] #mazeMobileTabs{display:none}
 .layout>.panel{max-width:100%;min-width:0;overflow:visible}
 .layout{min-width:0}
 .file :is(#run,#reset),.previewtop button,.nav button,.steps button,.micro button,header .tabs button,.snake-top button{min-height:44px;font-size:15px}
 #code,#focusCode{height:clamp(180px,36dvh,360px);font-size:16px}
 .controls button[data-key],.car-controls button[data-car-key]{min-width:48px;min-height:48px;font-size:21px;touch-action:none}
 .controls,.car-controls,.previewtop,.nav,.file{flex-wrap:wrap}
 .preview:not(:fullscreen) iframe{height:clamp(240px,44dvh,440px)}
 .scroll pre{max-width:100%;overflow-x:auto}
 .scroll table{display:block;max-width:100%;overflow-x:auto}
 .scroll svg{max-width:100%;height:auto}
 .focus-bar{flex-wrap:wrap}
 .focus-bar button{min-height:44px}
}

`;
function mobileMazeNavigation(){
 const task=document.querySelector(".layout>aside.panel"),right=document.querySelector(".layout>section.panel"),lesson=document.getElementById("lesson");
 if(!task||!right||!lesson)return;
 const nav=document.createElement("nav");nav.id="mazeMobileTabs";nav.setAttribute("aria-label","Maze Racer mobile view");
 const mobile=matchMedia("(max-width:660px)");
 const restricted=()=>["demo","quiz"].includes(document.body.dataset.journeyView)||!!lesson.querySelector(".mastery-check");
 let view="task";
 function setView(next,scroll=false){
  view=restricted()?"task":next;document.body.dataset.mazeMobileView=view;
  for(const b of nav.querySelectorAll("button")){b.setAttribute("aria-pressed",String(b.dataset.view===view));b.disabled=b.dataset.view==="code"&&restricted();}
  if(scroll&&mobile.matches)window.scrollTo({top:0,behavior:"auto"});
 }
 for(const [id,label] of [["task","Task & feedback"],["code","Code & game"]]){
  const b=document.createElement("button");b.type="button";b.dataset.view=id;b.textContent=label;b.onclick=()=>setView(id,true);nav.append(b);
 }
 document.querySelector("body>header").after(nav);
 setView("task");new MutationObserver(()=>setView(view)).observe(lesson,{childList:true,subtree:true});
 new MutationObserver(()=>setView(view)).observe(document.body,{attributes:true,attributeFilter:["data-journey-view","data-phase"]});
}
export function compactMazeLayout(template){
 const toolbar=/<div class="toolbar"><b>JavaScript IDE<\/b><span class="grow"><\/span>(<button id="reset">[\s\S]*?<\/button><button id="run"[^>]*>[\s\S]*?<\/button>)<\/div>/;
 const file='<div class="file">game.js · editable</div>', match=template.match(toolbar);
 if(!match||template.split(file).length!==2)throw Error('Invalid Maze Racer editor layout');
 return template.replace(toolbar,'').replace(file,()=>'<div class="file"><span>game.js · editable</span><span class="grow"></span>'+match[1]+'</div>').replace('</head>','<style id="maze-compact-layout">'+css+'</style></head>').replace('Mastery prototype · progress saved in this browser · not connected to the school database · offline previews are labelled as simulations, not the actual engines.','Progress saved in this browser · Offline previews are labelled as simulations.').replace(/<\/body>\s*<\/html>\s*$/,()=>'<script id="maze-mobile-navigation">('+mobileMazeNavigation.toString()+')();<\/script></body></html>');
}
