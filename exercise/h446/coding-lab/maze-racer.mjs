import {compactMazeLayout} from "./maze-racer-layout.mjs";
import {loadRegisteredCodingLab} from "../../../data/database/coding_lab/loader.mjs";
const $=id=>document.getElementById(id), params=new URLSearchParams(location.search);
const back=new URL("./index.html",location.href);
const progressPilot=params.get("progressPilot")==="1";
let progressModule=null,attachMazeProgress=null,activeProgress=null;
if(progressPilot){
 back.searchParams.set("progressPilot","1");
 try{[progressModule,{attachMazeProgress}]=await Promise.all([import("/assets/codelab-progress-pilot.mjs"),import("./maze-racer-progress.mjs")]);}catch{progressModule=null;attachMazeProgress=null;}
}
// Only the current lesson iframe may request a prepared completion; native checks remain inside its existing copy handler.
if(progressModule)window.prepareMazeProgress=(frame,id,statusElement)=>{
 try{const game=$("game"),active=activeProgress;
  if(!active||active.id!==id||active.run!==serial||game.hidden||frame!==game.contentWindow||statusElement?.ownerDocument!==game.contentDocument)return null;
  return progressModule.prepareCodeLabCopy({challengeId:id,verified:true,statusElement,isCurrent:()=>activeProgress===active&&frame===game.contentWindow&&statusElement.ownerDocument===game.contentDocument});
 }catch{return null;}
};
$("codingLabBack").href=back.href;
$("language").addEventListener("change",()=>{const lang=$("language").value;if(lang==="maze-racer")return;const url=new URL(back);url.searchParams.set("lang",lang);location.assign(url.href);});
let serial=0;
async function openLesson(data,id){
 const run=++serial, record=data.byChallenge.get("h446-maze-racer-"+id), game=$("game");
 activeProgress=null;progressModule?.startCodeLabTiming(null);
 document.documentElement.dataset.mazeSource="loading";game.hidden=true;game.removeAttribute("srcdoc");$("status").textContent="Loading lesson "+id+"…";
 try{
  if(!record)throw Error("Unknown Maze Racer lesson");
  const response=await fetch("./maze-racer-templates/lesson-"+id+".html");
  if(!response.ok)throw Error("Cannot load lesson template");
  let template=await response.text(),progressUnavailable=false;const marker="/*__MAZE_DATA__*/null";
  if(template.split(marker).length!==2)throw Error("Invalid lesson template");
  const json=JSON.stringify(record).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
  if(run!==serial)return;
  if(progressPilot){
   try{if(!progressModule||!attachMazeProgress)throw Error("Progress module unavailable");template=attachMazeProgress(template,id);activeProgress={id:record.id,run};progressModule.startCodeLabTiming(record.id);}catch{activeProgress=null;progressUnavailable=true;}
  }
  game.srcdoc=compactMazeLayout(template).replace(marker,()=>json);game.hidden=false;
  $("status").textContent="Database · H446 "+id+" · "+record.title+(progressUnavailable?" · Progress pilot unavailable; practice remains available.":"");document.documentElement.dataset.mazeSource="registry";
  const url=new URL(location.href);url.searchParams.set("lesson",id);history.replaceState(null,"",url);
 }catch(e){if(run===serial){$("status").textContent="Unable to launch Maze Racer: "+e.message;document.documentElement.dataset.mazeSource="error";}}
}
try{
 const data=await loadRegisteredCodingLab("h446-maze-racer"),select=$("lesson");
 for(const row of data.bank.lessons){const opt=document.createElement("option");opt.value=row.lesson_id;opt.textContent=row.lesson_id+" – "+row.title;select.append(opt);}
 select.disabled=false;
 const requested=params.get("lesson")||"071";
 if(!data.byChallenge.has("h446-maze-racer-"+requested))throw Error("Unknown Maze Racer lesson");
 select.value=requested;select.addEventListener("change",()=>openLesson(data,select.value));await openLesson(data,requested);
}catch(e){$("status").textContent="Unable to launch Maze Racer: "+e.message;document.documentElement.dataset.mazeSource="error";}
