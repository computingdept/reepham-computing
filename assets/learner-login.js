/* Optional in-place learner sign-in. Keep the current document, editor and lesson state alive.
   Existing Worker authentication and pilot authorization remain authoritative. */
(function(){
"use strict";
if(window.ComputingLearnerLogin)return;
const KEY="rhs-my-work-learner-session-v1",API="https://rhsccs-my-work-api.jeromedthompson.workers.dev";
const valid=s=>/^[-_A-Za-z0-9]{43}$/.test(s||"");
const session=()=>{try{return sessionStorage.getItem(KEY)||""}catch{return ""}};
const element=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
let dialog,form,username,pin,status,submit,cancel,previousFocus,busy=false,cohort="";
async function request(path,body,token){
 const r=await fetch(API+path,{method:"POST",cache:"no-store",headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},body:JSON.stringify(body)});
 const d=await r.json().catch(()=>({}));
 if(!r.ok)throw Error(d.error||"Could not sign in. Please try again.");
 return d;
}
function notify(){window.dispatchEvent(new Event("computing-session-changed"));}
function makeDialog(){
 if(dialog)return;
 dialog=element("dialog");dialog.className="computing-login-dialog";dialog.setAttribute("aria-labelledby","computing-login-title");
 const title=element("h2","Log in to Synergy Computing");title.id="computing-login-title";
 const note=element("p","Stay on this page and keep your work. Signing in does not submit or save earlier answers.");
 form=element("form");form.autocomplete="off";
 const ul=element("label","Username");username=element("input");username.name="username";username.autocomplete="username";username.required=true;username.maxLength=40;username.autocapitalize="none";username.spellcheck=false;ul.append(username);
 const pl=element("label","4-digit PIN");pin=element("input");pin.name="pin";pin.type="password";pin.inputMode="numeric";pin.pattern="[0-9]{4}";pin.maxLength=4;pin.required=true;pin.autocomplete="off";pl.append(pin);
 status=element("p");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const actions=element("div");actions.className="computing-login-actions";
 submit=element("button","Log in");submit.type="submit";cancel=element("button","Cancel");cancel.type="button";
 actions.append(cancel,submit);form.append(ul,pl,status,actions);dialog.append(title,note,form);document.body.append(dialog);
 function setBusy(on){busy=on;submit.disabled=cancel.disabled=on;username.readOnly=pin.readOnly=on;submit.textContent=on?"Signing in…":"Log in";}
 cancel.onclick=()=>{if(!busy)dialog.close()};
 dialog.addEventListener("cancel",e=>{if(busy)e.preventDefault()});
 // Lesson-wide keyboard shortcuts must not run while credentials are being entered.
 for(const type of ["keydown","keyup","keypress"])dialog.addEventListener(type,e=>e.stopPropagation());
 dialog.addEventListener("close",()=>{pin.value="";username.value="";status.textContent="";if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true})});
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(busy)return;setBusy(true);status.textContent="";
  try{
   const result=await request("/v1/login",{username:username.value,password:pin.value});
   pin.value="";
   if(!valid(result.session))throw Error("No valid sign-in session returned.");
   const overview=await request("/v1/learner/overview",{},result.session);
   if(!["Y10","Y11","Y12","Y13"].includes(overview.cohort))throw Error("Your year group could not be identified.");
   sessionStorage.setItem(KEY,result.session);cohort=overview.cohort;
   setBusy(false);dialog.close();notify();
  }catch(error){pin.value="";status.textContent=error instanceof TypeError?"Connection problem. Please try again.":error.message;setBusy(false);pin.focus()}
 });
}
function open(){
 // Use the existing top-level same-origin dialog when inside a course hub.
 // No reload, external redirect, credential forwarding or cross-origin access.
 try{if(window.top!==window&&window.top.ComputingLearnerLogin){window.top.ComputingLearnerLogin.open();return}}catch{}
 if(valid(session()))return;
 makeDialog();previousFocus=document.activeElement;if(!dialog.open){dialog.showModal();username.focus()}
}
function courseForPath(){
 const p=location.pathname.toLowerCase();
 if(p.includes("h446")||p.startsWith("/exercise/phaser-lab/"))return "h446";
 if(p.includes("j277")||p.startsWith("/exercise/paper")||p.startsWith("/exercise/coding-lab/"))return "j277";
 return cohort==="Y12"||cohort==="Y13"?"h446":cohort?"j277":"";
}
function progressHref(){
 const c=courseForPath();if(!c)return "/my-work.html";
 const url=new URL("/"+c+"-hub.html",location.origin);
 if(cohort&&(c==="h446"?(cohort==="Y12"||cohort==="Y13"):(cohort==="Y10"||cohort==="Y11")))url.searchParams.set("year",cohort.slice(1));
 if(new URLSearchParams(location.search).get("progressPilot")==="1")url.searchParams.set("progressPilot","1");
 url.hash="myprogress";return url.pathname+url.search+url.hash;
}
function accountIcon(kind="account"){
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
 svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("width","18");svg.setAttribute("height","18");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.8");svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");svg.setAttribute("aria-hidden","true");
 const path=document.createElementNS(ns,"path");
 path.setAttribute("d",kind==="home"?"m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7":kind==="logout"?"M10 17l5-5-5-5m5 5H3m9-9h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7":"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z");svg.append(path);return svg;
}
function labelledIcon(node,label,kind){
 const span=element("span",label);span.className="computing-account-label";node.replaceChildren(accountIcon(kind),span);node.setAttribute("aria-label",label);node.title=label;
}
function mount(host,{back=false}={}){
 if(!host||host.querySelector(":scope > .computing-session-actions"))return;
 if(back){
  // Embedded Revision inherits the parent course navigation; no second bar.
  try{const parent=window.parent;if(parent!==window&&parent.location.origin===location.origin&&/^\/(j277|h446)-hub\.html$/i.test(parent.location.pathname)&&parent.document.getElementById("computingRevisionFrame")?.contentWindow===window){host.hidden=true;return}}catch{}
 }
 const nav=element("span");nav.className="computing-session-actions";nav.setAttribute("role","group");nav.setAttribute("aria-label","Learning account");
 if(back){const a=element("a","← Learning Hub"),c=courseForPath();const url=new URL(c?"/"+c+"-hub.html":"/learning-hub.html",location.origin);if(c)url.hash="revisionhub";try{const parent=new URL(document.referrer);if(parent.origin===location.origin&&parent.pathname===url.pathname&&parent.searchParams.has("year"))url.searchParams.set("year",parent.searchParams.get("year"))}catch{}if(new URLSearchParams(location.search).get("progressPilot")==="1")url.searchParams.set("progressPilot","1");a.href=url.pathname+url.search+url.hash;a.target="_top";labelledIcon(a,"Learning Hub","home");nav.append(a)}
 const login=element("button","Log in");login.type="button";labelledIcon(login,"Log in","account");login.onclick=open;const progress=element("a","My Progress");progress.target="_top";
 const state=element("span");state.className="computing-login-notice";state.setAttribute("role","status");
 nav.append(login,progress,state);host.append(nav);
 function render(){const active=valid(session());login.hidden=active;progress.hidden=!active;labelledIcon(progress,new URLSearchParams(location.search).get("progressPilot")==="1"?"My Progress":"My Work","account");progress.href=new URLSearchParams(location.search).get("progressPilot")==="1"?progressHref():"/my-work.html"}
 window.addEventListener("computing-session-changed",()=>{render();if(valid(session()))state.textContent="Signed in — your place is unchanged."});
 window.addEventListener("storage",e=>{if(e.key===KEY||e.key===null)render()});
 window.addEventListener("pageshow",render);render();
}
window.ComputingLearnerLogin={open,mount,accountIcon};
if(!document.querySelector("link[data-computing-login]")){const css=element("link");css.rel="stylesheet";css.href="/assets/learner-login.css?v=20261229-compact1";css.dataset.computingLogin="1";document.head.append(css)}
})();