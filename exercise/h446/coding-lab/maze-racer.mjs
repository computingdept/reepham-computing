import {compactMazeLayout} from "./maze-racer-layout.mjs";
import {loadRegisteredCodingLab} from "../../../data/database/coding_lab/loader.mjs";
const $=id=>document.getElementById(id), params=new URLSearchParams(location.search);
const back=new URL("./index.html",location.href);
$("codingLabBack").href=back.href;
$("language").addEventListener("change",()=>{const lang=$("language").value;if(lang==="maze-racer")return;const url=new URL(back);url.searchParams.set("lang",lang);location.assign(url.href);});
let serial=0;
async function openLesson(data,id){
 const run=++serial, record=data.byChallenge.get("h446-maze-racer-"+id), game=$("game");
 document.documentElement.dataset.mazeSource="loading";game.hidden=true;game.removeAttribute("srcdoc");$("status").textContent="Loading lesson "+id+"…";
 try{
  if(!record)throw Error("Unknown Maze Racer lesson");
  const response=await fetch("./maze-racer-templates/lesson-"+id+".html");
  if(!response.ok)throw Error("Cannot load lesson template");
  const template=await response.text(),marker="/*__MAZE_DATA__*/null";
  if(template.split(marker).length!==2)throw Error("Invalid lesson template");
  const json=JSON.stringify(record).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
  if(run!==serial)return;
  game.srcdoc=compactMazeLayout(template).replace(marker,()=>json);game.hidden=false;
  $("status").textContent="Database · H446 "+id+" · "+record.title;document.documentElement.dataset.mazeSource="registry";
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
