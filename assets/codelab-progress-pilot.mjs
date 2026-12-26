// Only successful copy of completed CodeLab evidence calls the returned function.
// No student code, screenshot, answer, name or clipboard content is sent.
import {createVisibleTimer} from "./progress-visible-timer.mjs";
const pilot=new URLSearchParams(location.search).get("progressPilot")==="1";
let active=null;
export function startCodeLabTiming(challengeId){
 if(!pilot||active?.id===challengeId)return;
 active?.timer.dispose();active=challengeId?{id:challengeId,timer:createVisibleTimer()}:null;
}
const KEY="rhs-my-work-learner-session-v1";
const token=()=>{try{return sessionStorage.getItem(KEY)||"";}catch{return "";}};
export function prepareCodeLabCopy({challengeId,traceChecked=false,verified=false,statusElement,isCurrent=()=>true}){
 if(!pilot)return ()=>{};
 const bearer=token(),attemptId=globalThis.crypto?.randomUUID?.();
 const timer=active?.id===challengeId?active.timer:null;
 const status=verified?"verified":traceChecked?"trace_checked":"self_checked";
 const say=t=>{if(isCurrent()&&statusElement)statusElement.textContent+=" "+t;};
 let started=false;
 return async ()=>{
  if(started)return;started=true;
  const attemptSeconds=timer?.stop()??null;
  if(!bearer||bearer!==token()||!attemptId){say("Progress not saved — sign in to My Work and copy again.");return;}
  try{
   const res=await fetch("https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1/learner/revision-progress",{method:"POST",cache:"no-store",headers:{"content-type":"application/json",authorization:"Bearer "+bearer},body:JSON.stringify({questionId:challengeId,attemptId,mark:null,status,attemptSeconds})});
   const data=await res.json().catch(()=>({}));
   if(!res.ok||data.saved!==true)throw Error(data.error||"Unable to save completion.");
   say("Completion recorded.");
  }catch{say("Progress not saved — copy again to retry.");}
 };
}
