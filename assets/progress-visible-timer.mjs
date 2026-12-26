// Foreground duration only; no input, screen or keystroke monitoring.
export const MAX_ATTEMPT_SECONDS=28800;
export function createVisibleTimer(doc=document,now=()=>performance.now()){
 let elapsed=0,started=doc.hidden?null:now(),stopped=false,seconds=null;
 const settle=()=>{if(started!==null){elapsed+=Math.max(0,now()-started);started=null;}};
 const change=()=>{if(stopped)return;if(doc.hidden)settle();else if(started===null)started=now();};
 doc.addEventListener("visibilitychange",change);
 function stop(){
  if(!stopped){settle();stopped=true;doc.removeEventListener("visibilitychange",change);
   const value=Math.floor(elapsed/1000);seconds=Number.isFinite(value)&&value<=MAX_ATTEMPT_SECONDS?value:null;}
  return seconds;
 }
 return {stop,dispose:()=>{stop();}};
}
