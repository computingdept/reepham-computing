// Revision-only self-marking. No answer text leaves the browser.
import {createVisibleTimer} from "../../assets/progress-visible-timer.mjs";
const KEY="rhs-my-work-learner-session-v1";
const API="https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1/learner/revision-progress";
const pilot=new URLSearchParams(location.search).get("progressPilot")==="1";
const el=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n;};
export function createRevisionSelfMark({course,form,response,reveal,answer}){
 let view;
 const choices=el("div");choices.className="actions";choices.hidden=true;
 const paper=el("label"),tick=el("input");tick.type="checkbox";paper.append(tick,document.createTextNode(" I have worked out my answer on paper or in OneNote."));
 const help=el("button","I'm stuck — reveal model answer");help.type="button";choices.append(paper,help);reveal.parentElement.after(choices);
 const message=el("p");message.className="muted";message.setAttribute("role","status");form.after(message);
 const retry=el("button","Retry saving progress");retry.type="button";retry.hidden=true;message.after(retry);
 const token=()=>{try{return sessionStorage.getItem(KEY)||"";}catch{return "";}};
 const say=(v,t)=>{if(view===v)message.textContent=t;};
 async function post(v,status,mark){
  if(!v.bearer||v.bearer!==token()||!/^[-_A-Za-z0-9]{43}$/.test(v.bearer))throw Error("Sign in to My Work and reopen the pilot.");
  if(!v.attemptId)throw Error("Secure browser context required.");
  const res=await fetch(API,{method:"POST",cache:"no-store",headers:{"content-type":"application/json",authorization:"Bearer "+v.bearer},body:JSON.stringify({questionId:v.item.id,attemptId:v.attemptId,status,mark,attemptSeconds:v.attemptSeconds})});
  const data=await res.json().catch(()=>({}));if(!res.ok||data.saved!==true)throw Error(data.error||"Progress could not be saved.");
  if(v.bearer===token())window.dispatchEvent(new CustomEvent("computing-progress-saved",{detail:{questionId:v.item.id,status}}));
 }
 function queue(v,status,mark){if(!pilot)return;v.pending={status,mark};void flush(v);}
 async function flush(v){
  if(v.inFlight||!v.pending)return;
  v.inFlight=true;if(view===v)retry.hidden=true;say(v,"Saving progress…");
  try{
   if(v.status==="attempted"&&!v.attemptSaved){await post(v,"attempted",null);v.attemptSaved=true;}
   const next=v.pending;
   if(next.status!=="attempted"||!v.attemptSaved)await post(v,next.status,next.mark);
   if(v.pending===next)v.pending=null;
   say(v,next.status==="reviewed"?"Review recorded.":next.status==="attempted"?"Attempt recorded.":next.status==="marked"?"Marks recorded.":"Completion recorded.");
  }catch(err){say(v,"Not saved: "+err.message);if(view===v)retry.hidden=false;}
  finally{v.inFlight=false;if(v.pending&&view===v&&retry.hidden)void flush(v);}
 }
 function begin(v,status,mark=null){
  if(v.status!==null)return;
  v.attemptSeconds=v.timer?.stop()??null;v.status=status;v.bearer=token();v.attemptId=globalThis.crypto?.randomUUID?.()||null;
  if(pilot)queue(v,status,mark);else say(v,status==="reviewed"?"Reviewed only — no independent attempt.":status==="attempted"?"Independent attempt declared.":"Checked — progress tracking is not enabled.");
 }
 retry.onclick=()=>{if(view)void flush(view);};
 help.onclick=()=>{if(!view||view.status!==null)return;begin(view,"reviewed");choices.hidden=true;response.readOnly=true;form.requestSubmit(reveal);};
 function reset(item,mode){
  view?.timer?.dispose();
  view={item,mode,status:null,attemptSaved:false,pending:null,inFlight:false,finished:false,timer:pilot&&item?createVisibleTimer():null,attemptSeconds:null};
  tick.checked=false;response.readOnly=false;message.textContent="";retry.hidden=true;choices.hidden=mode!=="exam"||!item;paper.hidden=course!=="J277";
  if(pilot&&item)say(view,token()?"Progress pilot — activity duration is recorded for authorised staff.":"Progress pilot — sign in to My Work first.");
 }
 function beforeReveal(){
  const v=view;if(!v||v.mode!=="exam")return false;if(v.status!==null)return true;
  if(course==="J277"&&!response.value.trim()&&!tick.checked){say(v,"Enter your answer, confirm paper work, or choose I'm stuck.");response.focus();return false;}
  begin(v,"attempted");choices.hidden=true;response.readOnly=true;return true;
 }
 function automatic(item,correct){if(view?.item===item&&view.status===null)begin(view,"marked",correct?1:0);}
 function offerMark(item){
  const v=view;if(!v||v.item!==item||v.status!=="attempted"||v.finished||answer.querySelector("[data-self-mark]"))return;
  const isExam=item.kind==="exam",max=isExam?Number(item.record.marks):null;
  if(isExam&&(!Number.isInteger(max)||max<1))return;
  const section=el("section");section.dataset.selfMark="";section.append(el("h3","Self-mark your answer"),el("p",isExam?"Compare your answer with the mark scheme. How many marks did you achieve?":"Compare your answer with the worked answer. Confirm that you have checked it."));
  const controls=el("div");controls.className="actions";let select=null;
  if(isExam){const label=el("label","My marks ");select=el("select");select.setAttribute("aria-label","Marks awarded");select.add(new Option("Choose marks",""));for(let n=0;n<=max;n++)select.add(new Option(n+" / "+max,String(n)));label.append(select);controls.append(label);}
  const button=el("button",isExam?"Record my marks":"I've checked my answer");button.type="button";button.disabled=isExam;controls.append(button);section.append(controls);answer.append(section);
  if(select)select.onchange=()=>{button.disabled=select.value==="";};
  button.onclick=()=>{
   if(v.finished||select&&select.value==="")return;const mark=isExam?Number(select.value):null;
   if(isExam&&(!Number.isInteger(mark)||mark<0||mark>max))return;
   v.finished=true;button.disabled=true;if(select)select.disabled=true;
   section.append(el("p",isExam?"You awarded yourself "+mark+"/"+max+" marks.":"You checked your answer."));
   if(pilot)queue(v,isExam?"marked":"self_checked",mark);else say(v,"Self-assessment complete — marks are not saved when progress tracking is disabled.");
  };
 }
 return {reset,beforeReveal,automatic,offerMark};
}
