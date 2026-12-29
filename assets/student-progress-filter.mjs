// Student progress filter: read-only view of saved activity completions.
// Opt-in pilot only. Never treats unavailable progress as zero completion.
const API="https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1/learner/revision-progress";
const KEY="rhs-my-work-learner-session-v1";
const completedStatuses=new Set(["marked","self_checked","trace_checked","verified"]);
const token=()=>{try{return sessionStorage.getItem(KEY)||"";}catch{return "";}};
export function createProgressFilter({host,course,onFilterChange=()=>{},onDataChange=()=>{}}){
 if(!host)throw Error("Missing progress filter host");
 let mode="all",active=false,account="",ids=[],records=new Map(),generation=0;
 const labels={all:"All",todo:"To do",completed:"Completed"};
 const group=document.createElement("div");group.className="student-progress-options";group.setAttribute("role","group");group.setAttribute("aria-label","Filter activities by completion");
 const buttons={};
 for(const key of Object.keys(labels)){
  const button=document.createElement("button");button.type="button";button.dataset.progressFilter=key;button.textContent=labels[key];button.setAttribute("aria-pressed",String(key===mode));
  button.onclick=()=>{if(!active||key===mode)return;mode=key;paint();onFilterChange();};
  group.append(button);buttons[key]=button;
 }
 const summary=document.createElement("div");summary.className="student-progress-summary";
 const bar=document.createElement("progress");bar.max=1;bar.value=0;bar.setAttribute("aria-label","Activity completion");
 const caption=document.createElement("span");caption.setAttribute("role","status");caption.setAttribute("aria-live","polite");
 summary.append(bar,caption);host.replaceChildren(group,summary);host.hidden=true;
 function isComplete(id){return active&&(records.get(String(id))||0)>0;}
 function allows(id){return !active||mode==="all"||(mode==="completed"?isComplete(id):!isComplete(id));}
 function paint(){
  if(!active){host.hidden=true;return;}
  const total=ids.length,done=ids.filter(isComplete).length,remaining=total-done;
  const counts={all:total,todo:remaining,completed:done};
  for(const key of Object.keys(labels)){
   buttons[key].textContent=labels[key]+" ("+counts[key]+")";
   buttons[key].setAttribute("aria-pressed",String(key===mode));
  }
  bar.max=total||1;bar.value=done;
  const percent=total?Math.round(100*done/total):0;
  caption.textContent=total?done+" of "+total+" completed · "+percent+"%":"No activities in this selection";
  if(total&&!counts[mode])caption.textContent+=" · No matching activities";
  host.hidden=false;
 }
 function update(values){ids=[...new Set(values.map(String))];paint();}
 function clear(){const changed=active;active=false;mode="all";records.clear();account="";paint();if(changed)onDataChange();}
 async function refresh(){
  const run=++generation,bearer=token();
  if(new URLSearchParams(location.search).get("progressPilot")!=="1"||!/^[-_A-Za-z0-9]{43}$/.test(bearer)){clear();return false;}
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),5000);
  try{
   const res=await fetch(API,{cache:"no-store",headers:{authorization:"Bearer "+bearer},signal:controller.signal});
   if(!res.ok)throw Error("Progress unavailable");
   const data=await res.json();
   if(data.course!==course||!Array.isArray(data.progress)||data.progress.some(r=>typeof r.questionId!=="string"||!Number.isInteger(r.completions)||r.completions<0))throw Error("Invalid progress");
   if(run!==generation)return false;
   if(bearer!==token()){clear();return false;}
   records=new Map(data.progress.map(r=>[r.questionId,r.completions]));
   account=bearer;active=true;paint();onDataChange();return true;
  }catch{if(run===generation)clear();return false;}
  finally{clearTimeout(timeout);}
 }
 window.addEventListener("computing-progress-saved",event=>{
  if(!active)return;
  if(account!==token()){clear();return;}
  const {questionId,status}=event.detail||{};
  if(typeof questionId!=="string"||!completedStatuses.has(status))return;
  records.set(questionId,Math.max(1,records.get(questionId)||0));paint();onDataChange();
 });
 window.addEventListener("computing-session-changed",()=>void refresh());
 window.addEventListener("storage",event=>{if(event.key===KEY||event.key===null)void refresh();});
 window.addEventListener("pageshow",event=>{if(event.persisted)void refresh();});
 return {update,refresh,allows,isComplete,get active(){return active;},get mode(){return mode;}};
}
