import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {taughtChain} from "./source.mjs";
import {shuffle} from "./game.mjs";
export async function loadVocabulary(){
 const r=await fetch(new URL("../../data/database/vocabulary.csv",import.meta.url),{cache:"no-store"});
 if(!r.ok)throw Error("Vocabulary source unavailable");
 return parseCurriculumCsv(await r.text(),["course","lesson_id","term","definition"]);
}
export function eligibleVocabulary(rows,lessons,course,lesson){
 const chain=taughtChain(lessons,course,lesson), terms=new Map(), defs=new Set();
 for(const r of rows.filter(x=>x.course===course&&chain.has(x.lesson_id)).reverse()){
  const term=r.term.trim(),definition=r.definition.trim(),key=term.toLowerCase(),d=definition.toLowerCase();
  if(!term||!definition||terms.has(key)||defs.has(d))continue;
  terms.set(key,{id:key,term,definition});defs.add(d);
 }
 return [...terms.values()];
}
export function makeWaitingState(pairs,count,rng=Math.random){
 const players=Array.from({length:count},(_,i)=>({id:i,name:i===0?"You":"Agent "+String(i).padStart(2,"0"),credits:0,matched:new Set()}));
 const valid=new Set(pairs.map(p=>p.id));
 function match(id,term,definition){
  const p=players[id];if(!p||term!==definition||!valid.has(term)||p.matched.has(term))return false;
  p.matched.add(term);p.credits+=25;return true;
 }
 function tick(){for(const p of players.slice(1)){if(rng()>.35)continue;const remaining=pairs.filter(x=>!p.matched.has(x.id));if(remaining.length){const x=remaining[Math.floor(rng()*remaining.length)];match(p.id,x.id,x.id);}}}
 return {players,match,tick};
}
export function mountWaiting({pairs,count,lesson,course,duration,onStart,onCancel}){
 const room=document.createElement("section");room.id="waiting";room.className="panel";
 room.innerHTML='<div class="heist-room-title"><div><p class="eyebrow">PRE-GAME / SEAL THE DEAL</p><h2>Agents assembling</h2><p class="muted">Teacher simulation · no real connections</p></div><div class="join-code"><small>JOIN CODE</small><strong id="wait-code"></strong></div></div><div class="room-switch" role="group" aria-label="Preview screen"><button type="button" id="host-view" aria-pressed="true">Teacher screen</button><button type="button" id="student-view" aria-pressed="false">Student screen</button></div><div id="host-room"><div class="stats"><div><small>AGENTS</small><strong id="wait-count"></strong></div><div><small>YOUR LOBBY CREDITS</small><strong id="wait-host-score">0</strong></div><div><small>DURATION</small><strong id="wait-duration"></strong></div></div><h3>Live lobby leaderboard</h3><ol id="wait-board"></ol><button type="button" id="launch-heist">Launch heist</button><button type="button" id="cancel-wait" class="secondary">Cancel</button></div><div id="student-room" hidden><div class="rain-field" aria-hidden="true"></div><div class="rain-content"><p class="eyebrow">MATCH THE SIGNAL</p><h3>Intercept keywords. Match definitions.</h3><p>Earn 25 credits per unique match. Your credits carry into the heist.</p><strong id="wait-student-score">0 credits</strong><div id="match-grid"><div><h4>Incoming keywords</h4><div id="wait-terms"></div></div><div><h4>Decoded definitions</h4><div id="wait-defs"></div></div></div><p id="wait-feedback" role="status"></p></div></div>';
 const $=id=>room.querySelector("#"+id),state=makeWaitingState(pairs,count);
 $("wait-code").textContent=lesson;$("wait-count").textContent=count;$("wait-duration").textContent=duration+" min";
 const rain=room.querySelector(".rain-field");
 for(let i=0;i<12;i++){const column=document.createElement("span");column.style.setProperty("--x",String(i*9)+"%");column.style.setProperty("--speed",String(8+i%5)+"s");column.style.setProperty("--delay",String(-i*1.4)+"s");column.textContent=shuffle(pairs).slice(0,12).map(x=>x.term).join("\n")||"01\n10\n01";rain.append(column);}
 let selected=null,batch=[],stopped=false;
 const remaining=()=>pairs.filter(x=>!state.players[0].matched.has(x.id));
 function renderScore(){
  const n=state.players[0].credits;$("wait-host-score").textContent=n;$("wait-student-score").textContent=n+" credits";
  $("wait-board").replaceChildren(...[...state.players].sort((a,b)=>b.credits-a.credits||a.id-b.id).map(p=>{const li=document.createElement("li"),v=document.createElement("strong");li.textContent=p.name;v.textContent=p.credits;li.append(v);return li;}));
 }
 function draw(){
  selected=null;$("wait-terms").classList.remove("signal-paused");batch=shuffle(remaining()).slice(0,4);$("wait-terms").replaceChildren();$("wait-defs").replaceChildren();
  if(!batch.length){$("wait-feedback").textContent=pairs.length?"All available keywords decoded. Ready for the heist!":"No eligible vocabulary available for this lesson. You can still launch the heist.";return;}
  $("wait-feedback").textContent="Select a keyword, then its definition.";
  function button(p,definition){
   const b=document.createElement("button");b.type="button";b.className="signal";b.dataset.key=p.id;b.textContent=definition?p.definition:p.term;
   if(!definition)b.setAttribute("aria-pressed","false");
   b.onclick=()=>{
    if(!definition){selected=p.id;$("wait-terms").classList.add("signal-paused");for(const x of $("wait-terms").querySelectorAll("button"))x.setAttribute("aria-pressed",String(x.dataset.key===selected));for(const x of $("wait-defs").children)x.classList.toggle("signal-hint",x.dataset.key===selected);$("wait-feedback").textContent="Find the glowing matching definition.";return;}
    if(!selected){$("wait-feedback").textContent="Select a keyword first.";return;}
    if(!state.match(0,selected,p.id)){$("wait-feedback").textContent="Not a match. Try again.";return;}
    for(const x of [...$("wait-terms").children])if(x.dataset.key===p.id)x.remove();for(const x of [...$("wait-defs").children])if(x.dataset.key===p.id)x.remove();
    selected=null;$("wait-terms").classList.remove("signal-paused");for(const x of $("wait-defs").children)x.classList.remove("signal-hint");renderScore();
    if(!$("wait-terms").children.length)draw();else $("wait-feedback").textContent="Signal decoded! +25 credits. Select another keyword.";
   };return b;
  }
  for(const [i,p] of batch.entries()){const lane=document.createElement("div");lane.className="signal-lane";lane.dataset.key=p.id;lane.style.setProperty("--fall-delay",String(-i*1.4)+"s");lane.append(button(p,false));$("wait-terms").append(lane);}
  for(const p of shuffle(batch))$("wait-defs").append(button(p,true));
 }
 function view(student){$("host-room").hidden=student;$("student-room").hidden=!student;$("host-view").setAttribute("aria-pressed",String(!student));$("student-view").setAttribute("aria-pressed",String(student));}
 $("host-view").onclick=()=>view(false);$("student-view").onclick=()=>view(true);
 function close(){if(stopped)return false;stopped=true;clearInterval(timer);room.remove();return true;}
 $("launch-heist").onclick=()=>{if(close())onStart(state.players.map(p=>p.credits));};
 $("cancel-wait").onclick=()=>{if(close())onCancel();};
 draw();renderScore();const timer=setInterval(()=>{state.tick();renderScore();},2500);
 document.getElementById("game").before(room);return room;
}
