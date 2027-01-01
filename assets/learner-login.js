/* Optional in-place learner sign-in. Keep the current document, editor and lesson state alive.
   Existing Worker authentication and pilot authorization remain authoritative. */
(function(){
"use strict";
if(window.ComputingLearnerLogin)return;
const STAFF="rhs-computing-teacher-session-v1",KEY="rhs-my-work-learner-session-v1",PILOT="rhs-computing-progress-pilot-v1",API="https://rhsccs-my-work-api.jeromedthompson.workers.dev";
const valid=s=>/^[-_A-Za-z0-9]{43}$/.test(s||"");
const session=()=>{try{return sessionStorage.getItem(KEY)||""}catch{return ""}};
const staff=()=>{try{return sessionStorage.getItem(STAFF)||""}catch{return ""}};
const staffValid=s=>/^T\.[-_A-Za-z0-9]{43}$/.test(s||"");
const signedIn=()=>valid(session())||staffValid(staff());
async function verifiedStaff(){const bearer=staff();if(!staffValid(bearer))return false;try{const d=await request("/v1/teacher/session",{},bearer);return d.role==="teacher"&&staff()===bearer}catch(e){if([401,403].includes(e.status)&&staff()===bearer)sessionStorage.removeItem(STAFF);return false}};
const pilotEnabled=()=>{try{return new URLSearchParams(location.search).get("progressPilot")==="1"||(valid(session())&&sessionStorage.getItem(PILOT)==="1")}catch{return false}};
 // A verified pilot session keeps its opt-in when moving between learner pages.
 if(pilotEnabled()&&!new URLSearchParams(location.search).has("progressPilot")&&/^\/(?:j277-hub\.html|h446-hub\.html|tools\/revision\/|exercise\/)/.test(location.pathname)){
  const url=new URL(location.href);url.searchParams.set("progressPilot","1");history.replaceState(history.state,"",url.href);
 }
 const element=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
let dialog,form,username,pin,status,submit,cancel,previousFocus,busy=false,cohort="";
async function request(path,body,token){
 const r=await fetch(API+path,{method:"POST",cache:"no-store",headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},body:JSON.stringify(body)});
 const d=await r.json().catch(()=>({}));
 if(!r.ok){const error=Error(d.error||"Could not sign in. Please try again.");error.status=r.status;throw error;}
 return d;
}
function notify(){window.dispatchEvent(new Event("computing-session-changed"));}
function makeDialog(){
 if(dialog)return;
 dialog=element("dialog");dialog.className="computing-login-dialog";dialog.setAttribute("aria-labelledby","computing-login-title");
 const title=element("h2","Log in to Synergy Computing");title.id="computing-login-title";
 const note=element("p","Stay on this page and keep your work. Signing in does not submit or save earlier answers.");
 form=element("form");form.method="post";form.autocomplete="on";
 const ul=element("label","Username");username=element("input");username.name="username";username.autocomplete="username";username.required=true;username.maxLength=40;username.autocapitalize="none";username.spellcheck=false;ul.append(username);
 const pl=element("label","4-digit PIN");pin=element("input");pin.name="pin";pin.type="password";pin.inputMode="numeric";pin.pattern="[0-9]{4}";pin.maxLength=4;pin.required=true;pin.autocomplete="current-password";pl.append(pin);
 function credentialMode(){const teacher=username.value.trim().toLowerCase()==="teacher";pl.firstChild.nodeValue=teacher?"Password":"4-digit PIN";pin.inputMode=teacher?"text":"numeric";pin.maxLength=teacher?256:4;if(teacher)pin.removeAttribute("pattern");else pin.pattern="[0-9]{4}";}
 username.addEventListener("input",credentialMode);
 username.addEventListener("change",credentialMode);
 pin.addEventListener("focus",credentialMode);
 status=element("p");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const actions=element("div");actions.className="computing-login-actions";
 submit=element("button","Log in");submit.type="submit";cancel=element("button","Cancel");cancel.type="button";
 actions.append(cancel,submit);form.append(ul,pl,status,actions);dialog.append(title,note,form);document.body.append(dialog);
 function setBusy(on){busy=on;submit.disabled=cancel.disabled=on;username.readOnly=pin.readOnly=on;submit.textContent=on?"Signing in…":"Log in";}
 cancel.onclick=()=>{if(!busy)dialog.close()};
 dialog.addEventListener("cancel",e=>{if(busy)e.preventDefault()});
 // Lesson-wide keyboard shortcuts must not run while credentials are being entered.
 for(const type of ["keydown","keyup","keypress"])dialog.addEventListener(type,e=>e.stopPropagation());
 dialog.addEventListener("close",()=>{pin.value="";username.value="";credentialMode();status.textContent="";if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true})});
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(busy)return;setBusy(true);status.textContent="";
  try{
   const result=await request("/v1/login",{username:username.value,password:pin.value});
   pin.value="";
   if(result.role==="teacher"&&staffValid(result.session)){
    const verified=await request("/v1/teacher/session",{},result.session);if(verified.role!=="teacher")throw Error("Teacher access could not be verified.");
    sessionStorage.removeItem(KEY);sessionStorage.removeItem(PILOT);sessionStorage.setItem(STAFF,result.session);cohort="";setBusy(false);dialog.close();notify();return;
   }
   if(!valid(result.session))throw Error("No valid sign-in session returned.");
   const overview=await request("/v1/learner/overview",{},result.session);
   if(!["Y10","Y11","Y12","Y13"].includes(overview.cohort))throw Error("Your year group could not be identified.");
   sessionStorage.removeItem(STAFF);sessionStorage.removeItem(PILOT);sessionStorage.setItem(KEY,result.session);cohort=overview.cohort;
   setBusy(false);dialog.close();notify();
  }catch(error){pin.value="";status.textContent=error instanceof TypeError?"Connection problem. Please try again.":error.message;setBusy(false);pin.focus()}
 });
}
function open(){
 // Use the existing top-level same-origin dialog when inside a course hub.
 // No reload, external redirect, credential forwarding or cross-origin access.
 try{if(window.top!==window&&window.top.ComputingLearnerLogin){window.top.ComputingLearnerLogin.open();return}}catch{}
 if(signedIn())return;
 makeDialog();previousFocus=document.activeElement;if(!dialog.open){dialog.showModal();username.focus()}
}
function courseForPath(){
 const p=location.pathname.toLowerCase();
 if(document.querySelector(".synergy-course-controls .course-nav a[href*='h446-hub']"))return "h446";
 if(p.includes("h446")||p.startsWith("/exercise/phaser-lab/"))return "h446";
 if(p.includes("j277")||p.startsWith("/exercise/paper")||p.startsWith("/exercise/coding-lab/"))return "j277";
 return cohort==="Y12"||cohort==="Y13"?"h446":cohort?"j277":"";
}
function teacherProgressHref(){
 const c=courseForPath(),y=new URLSearchParams(location.search).get("year")||document.body?.dataset.year;
 if(c)return "/"+c+"-hub.html?year="+(c==="h446"?(y==="13"?"13":"12"):(y==="11"?"11":"10"))+"#teacherprogress";
 try{const last=sessionStorage.getItem("rhs-teacher-progress-course");if(/^\/(j277-hub\.html\?year=1[01]|h446-hub\.html\?year=1[23])#teacherprogress$/.test(last||""))return last}catch{}
 return "/j277-hub.html?year=10#teacherprogress";
}
function progressHref(){
 const c=courseForPath();if(!c)return "/learning-hub.html";
 const url=new URL("/"+c+"-hub.html",location.origin);
 const year=new URLSearchParams(location.search).get("year");if(year&&(c==="h446"?["12","13"].includes(year):["10","11"].includes(year)))url.searchParams.set("year",year);
 else if(cohort&&(c==="h446"?(cohort==="Y12"||cohort==="Y13"):(cohort==="Y10"||cohort==="Y11")))url.searchParams.set("year",cohort.slice(1));
 if(pilotEnabled())url.searchParams.set("progressPilot","1");
 url.hash="myprogress";return url.pathname+url.search+url.hash;
}
function accountIcon(kind="account"){
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
 svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("width","18");svg.setAttribute("height","18");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.8");svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");svg.setAttribute("aria-hidden","true");
 const path=document.createElementNS(ns,"path");
 const courseIcons={lessons:"M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0 0 4h13M8 7h7M8 11h7",revision:"M4 11a8 8 0 1 1 2 6M4 4v7h7M12 8v5l3 2",codelab:"m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18",skills:"M9 3H4v6a3 3 0 1 1 0 6v5h5a3 3 0 1 1 6 0h5v-5a3 3 0 1 1 0-6V3h-5a3 3 0 1 1-6 0",practice:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4",homework:"M8 4H5v17h14V4h-3M8 2h8v5H8zM8 12l2 2 4-4M8 17h8",progress:"M3 3v18h18M8 16v-5m5 5V7m5 9V4",teacher:"M3 3h18v18H3zM3 9h18M10 9v12"};
 path.setAttribute("d",courseIcons[kind]|| (kind==="home"?"m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7":kind==="logout"?"M10 17l5-5-5-5m5 5H3m9-9h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7":"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"));svg.append(path);return svg;
}
function labelledIcon(node,label,kind){
 const span=element("span",label);span.className="computing-account-label";node.replaceChildren(accountIcon(kind),span);node.setAttribute("aria-label",label);node.title=label;
}
async function canViewProgress(){
 const bearer=session(),c=courseForPath();
 if(!valid(bearer)||!c)return false;
 try{
  const r=await fetch(API+"/v1/learner/revision-progress",{cache:"no-store",headers:{authorization:"Bearer "+bearer}});
  if(!r.ok)return false;
  const data=await r.json();
  if(session()!==bearer||data.course!==c.toUpperCase()||!Array.isArray(data.progress))return false;
  sessionStorage.setItem(PILOT,"1");return true;
 }catch{return false}
}
function contextLink(a){
 if(!a.hasAttribute("href"))return;
 try{const url=new URL(a.href,location.origin);if(url.origin!==location.origin||!/^\/(?:j277-hub\.html|h446-hub\.html|exercise\/|tools\/revision\/|lessons\/)/.test(url.pathname))return;
  if(pilotEnabled())url.searchParams.set("progressPilot","1");
  const c=courseForPath(),year=new URLSearchParams(location.search).get("year")||document.body?.dataset.year||cohort.slice(1);
  if(!url.searchParams.has("year")&&((c==="j277"&&["10","11"].includes(year))||(c==="h446"&&["12","13"].includes(year))))url.searchParams.set("year",year);
  a.href=url.pathname+url.search+url.hash;
 }catch{}
}
async function logout(button){
 const bearer=staffValid(staff())?staff():session();if(!staffValid(bearer)&&!valid(bearer)){open();return}
 button.disabled=true;
 try{const r=await fetch(API+"/v1/logout",{method:"POST",cache:"no-store",headers:{"content-type":"application/json",authorization:"Bearer "+bearer},body:"{}"});
  if(!r.ok&&r.status!==401)throw Error("Logout failed");
  if(staff()===bearer)sessionStorage.removeItem(STAFF);if(session()===bearer){sessionStorage.removeItem(KEY);sessionStorage.removeItem(PILOT)}
  notify();location.replace("/synergy-computing-entrance.html");
 }catch{button.disabled=false;alert("Could not log out. Please check your connection and try again.")}
}
function watch(render){
 window.addEventListener("computing-session-changed",render);
 window.addEventListener("storage",e=>{if(e.key===KEY||e.key===STAFF||e.key===null)render()});
 window.addEventListener("pageshow",render);
}
function mountCourse(host){
 if(!host||host.dataset.sharedCourseNavigation==="1")return;
 const tabs=host.querySelector(".course-nav .tabs");if(!tabs)return;
 host.dataset.sharedCourseNavigation="1";
 const years=[...host.querySelectorAll(".year-switch .year-btn,.computing-years a")];
 for(const year of years){
  const number=year.dataset.year||new URL(year.getAttribute("href")||location.href,location.href).searchParams.get("year")||year.textContent.match(/\d+/)?.[0];
  if(!["10","11","12","13"].includes(number))continue;
  year.textContent="Y"+number;year.setAttribute("aria-label","Year "+number);year.title="Year "+number;
 }
 function showYear(){
  const selected=new URLSearchParams(location.search).get("year")||document.body?.dataset.year||cohort.slice(1);
  for(const year of years){if(year.tagName!=="A")continue;const n=new URL(year.href,location.href).searchParams.get("year");if(n===selected)year.setAttribute("aria-current","true");else year.removeAttribute("aria-current")}
 }
 showYear();
 const header=host.closest(".topbar,.computing-lab-bar");
 const home=header?.querySelector(".rhsc-site-nav-home,.computing-home");
 if(home){labelledIcon(home,"Home","home");home.classList.add("computing-course-home")}
 const kinds={"Lessons":"lessons","Revision":"revision","CodeLab":"codelab","Skills":"skills","Homework":"homework","My Progress":"progress"};
 for(const tab of tabs.querySelectorAll(".tab")){
  const name=tab.textContent.trim();if(kinds[name]){labelledIcon(tab,kinds[name]==="progress"?"Progress":name,kinds[name]);tab.classList.add("computing-icon-tab")}
 }
 let progress=tabs.querySelector("#myProgressTab"),nativeProgress=!!progress;
 if(!progress){progress=element("a");progress.className="tab computing-icon-tab";progress.hidden=true;labelledIcon(progress,"Progress","progress");tabs.append(progress)}
 let homework=tabs.querySelector("#myHomeworkTab"),nativeHomework=!!homework;
 if(!homework){homework=element("a");homework.className="tab computing-icon-tab";homework.hidden=true;labelledIcon(homework,"Homework","homework");progress.before(homework)}
 function hideHomework(){homework.hidden=true;homework.querySelector(".homework-nav-count")?.remove();if(!nativeHomework)homework.removeAttribute("href");else if(homework.getAttribute("aria-selected")==="true"){window.openTab("lessons");history.replaceState(null,"","#lessons")}}
 const nativeTeacher=tabs.querySelector("#teacherProgressTab");
 const dashboard=nativeTeacher||(nativeProgress?element("a"):progress);
 if(nativeProgress){dashboard.classList.add("computing-icon-tab");dashboard.hidden=true;labelledIcon(dashboard,"Progress","progress");if(!nativeTeacher)progress.after(dashboard)}
 if(nativeTeacher)nativeTeacher.addEventListener("click",()=>{try{sessionStorage.setItem("rhs-teacher-progress-course",teacherProgressHref())}catch{}});
 function hideTeacherPanel(){if(nativeTeacher&&nativeTeacher.getAttribute("aria-selected")==="true"){window.openTab("lessons");history.replaceState(null,"","#lessons")}}
 // Group the original navigation nodes without changing their destinations or listeners.
 const routes=[...tabs.querySelectorAll(".tab")].filter(t=>["Revision","CodeLab","Skills"].includes(t.getAttribute("aria-label")));
 const practice=element("button");practice.type="button";practice.className="tab computing-icon-tab computing-practice-trigger";
 labelledIcon(practice,"Practice","practice");
 const practiceMenu=element("div");practiceMenu.className="computing-course-menu";practiceMenu.id="computing-practice-menu";practiceMenu.hidden=true;
 routes[0]?.before(practice);tabs.append(practiceMenu);
 for(const route of routes){route.classList.add("computing-menu-route");practiceMenu.append(route)}
 const accountMenu=element("div");accountMenu.className="computing-course-menu";accountMenu.id="computing-account-menu";accountMenu.hidden=true;
 tabs.append(accountMenu);
 for(const route of new Set([progress,dashboard])){route.classList.add("computing-menu-route");accountMenu.append(route)}
 const signout=element("button");signout.type="button";signout.className="tab computing-icon-tab computing-menu-route";labelledIcon(signout,"Log out","logout");accountMenu.append(signout);signout.onclick=()=>logout(signout);
 const button=element("button");button.type="button";button.className="rhsc-session-control computing-shared-account";host.append(button);
 let opened=null;
 function closeMenus(restore=false){
  if(!opened)return;const {trigger,menu}=opened;menu.hidden=true;trigger.setAttribute("aria-expanded","false");opened=null;if(restore)trigger.focus();
 }
 function place(trigger,menu){
  const r=trigger.getBoundingClientRect(),w=Math.min(224,innerWidth-16);
  menu.style.width=w+"px";menu.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+"px";menu.style.top=(r.bottom+6)+"px";
 }
 function toggleMenu(trigger,menu,event){
  if(opened?.menu===menu){closeMenus(true);return}
  closeMenus();place(trigger,menu);menu.hidden=false;trigger.setAttribute("aria-expanded","true");opened={trigger,menu};
  if(event?.detail===0)menu.querySelector(".computing-menu-route:not([hidden])")?.focus();
 }
 for(const [trigger,menu] of [[practice,practiceMenu],[button,accountMenu]]){
  trigger.setAttribute("aria-controls",menu.id);trigger.setAttribute("aria-expanded","false");
  menu.setAttribute("aria-label",trigger===practice?"Practice resources":"Account options");
  menu.addEventListener("click",e=>{if(e.target.closest(".computing-menu-route"))closeMenus()});
 }
 practice.onclick=e=>toggleMenu(practice,practiceMenu,e);
 button.onclick=e=>{if(!signedIn()){closeMenus();open()}else toggleMenu(button,accountMenu,e)};
 document.addEventListener("pointerdown",e=>{if(opened&&!opened.menu.contains(e.target)&&!opened.trigger.contains(e.target))closeMenus()});
 document.addEventListener("keydown",e=>{if(opened&&e.key==="Escape"){e.preventDefault();closeMenus(true)}});
 window.addEventListener("resize",()=>{if(opened)place(opened.trigger,opened.menu)});
 window.addEventListener("scroll",()=>{if(opened)place(opened.trigger,opened.menu)},{passive:true});
 function activeMenus(){
  const selected=t=>t.getAttribute("aria-selected")==="true"||t.getAttribute("aria-current")==="page";
  practice.dataset.active=String(routes.some(selected));button.dataset.active=String([progress,dashboard].some(selected));
 }
 const navObserver=new MutationObserver(activeMenus);navObserver.observe(tabs,{subtree:true,attributes:true,attributeFilter:["aria-selected","aria-current","hidden"]});activeMenus();

 let serial=0;
 async function render(){
  const run=++serial,active=signedIn();closeMenus();labelledIcon(button,active?"Account":"Log in","account");button.dataset.signedIn=String(active);
  dashboard.hidden=true;if(!nativeProgress){progress.hidden=true;progress.removeAttribute("href")}
  for(const a of host.querySelectorAll("a[href]"))contextLink(a);
  if(!active){hideHomework();hideTeacherPanel();return}
  if(staffValid(staff())){hideHomework();if(await verifiedStaff()&&run===serial){
   if(!nativeTeacher)dashboard.href=teacherProgressHref();
   labelledIcon(dashboard,"Teacher Progress","progress");
   if(nativeProgress)progress.hidden=true;dashboard.hidden=false;showYear();
   if(nativeTeacher){try{sessionStorage.setItem("rhs-teacher-progress-course",teacherProgressHref())}catch{}if(location.hash==="#teacherprogress"&&nativeTeacher.getAttribute("aria-selected")!=="true")nativeTeacher.click()}
  }else if(run===serial){hideTeacherPanel();if(!staffValid(staff())){labelledIcon(button,"Log in","account");button.dataset.signedIn="false"}}return;}
  hideTeacherPanel();
  const bearer=session();
  try{const overview=await request("/v1/learner/overview",{},bearer);if(session()===bearer)cohort=overview.cohort||""}catch(e){if([401,403].includes(e.status)&&session()===bearer){sessionStorage.removeItem(KEY);sessionStorage.removeItem(PILOT);notify();return}}
  if(run!==serial||session()!==bearer)return;
  showYear();
  if(await canViewProgress()&&run===serial&&session()===bearer){
   labelledIcon(progress,"My Progress","progress");if(!nativeProgress){progress.href=progressHref();progress.hidden=false;}
   if(!nativeHomework)homework.href=progressHref().replace("#myprogress","#myhomework");
   homework.hidden=false;
   if(nativeHomework){window.dispatchEvent(new Event("computing-homework-ready"));if(location.hash==="#myhomework"&&homework.getAttribute("aria-selected")!=="true")homework.click()}
   else void import("/assets/homework-nav-count.mjs?v=1").then(m=>m.refreshHomeworkBadge(homework,{course:courseForPath().toUpperCase(),bearer,isCurrent:()=>run===serial&&session()===bearer&&!homework.hidden})).catch(()=>{});
   for(const a of host.querySelectorAll("a[href]"))contextLink(a);
  }else if(run===serial){hideHomework()}
 }
 // Capture latest year and pilot context before links navigate.
 host.addEventListener("click",e=>{const a=e.target.closest("a[href]");if(a)contextLink(a)});
 watch(render);void render();
}
function mount(host,{back=false}={}){
 if(host?.matches(".synergy-course-controls,.computing-course-controls")){mountCourse(host);return}
 if(!host||host.querySelector(":scope > .computing-session-actions"))return;
 if(back){
  // Embedded Revision inherits the parent course navigation; no second bar.
  try{const parent=window.parent;if(parent!==window&&parent.location.origin===location.origin&&/^\/(j277|h446)-hub\.html$/i.test(parent.location.pathname)&&parent.document.getElementById("computingRevisionFrame")?.contentWindow===window){host.hidden=true;return}}catch{}
 }
 const nav=element("span");nav.className="computing-session-actions";nav.setAttribute("role","group");nav.setAttribute("aria-label","Learning account");
 if(back){const a=element("a","← Learning Hub"),c=courseForPath();const url=new URL(c?"/"+c+"-hub.html":"/learning-hub.html",location.origin);if(c)url.hash="revisionhub";try{const parent=new URL(document.referrer);if(parent.origin===location.origin&&parent.pathname===url.pathname&&parent.searchParams.has("year"))url.searchParams.set("year",parent.searchParams.get("year"))}catch{}if(new URLSearchParams(location.search).get("progressPilot")==="1")url.searchParams.set("progressPilot","1");a.href=url.pathname+url.search+url.hash;a.target="_top";labelledIcon(a,"Learning Hub","home");nav.append(a)}
 const login=element("button","Log in");login.type="button";labelledIcon(login,"Log in","account");login.onclick=()=>signedIn()?logout(login):open();const progress=element("a","My Progress");progress.target="_top";progress.hidden=true;
 const state=element("span");state.className="computing-login-notice";state.setAttribute("role","status");
 const canShowStaffProgress=!host.matches(".signal-wrap,.navwrap,.mobile-lesson-copy");
 const isLearningHub=host.matches(".home-work-links")&&document.body.classList.contains("learning-hub");
 const identity=element("span","Teacher");identity.hidden=true;identity.setAttribute("aria-label","Signed in as teacher");
 if(isLearningHub)host.querySelector(".my-work-link")?.remove();
 function hubRole(teacher){
  if(!isLearningHub)return;
  identity.hidden=!teacher;
  const preview=document.querySelector(".gateway-staff");if(preview)preview.hidden=teacher;
 }
 if(isLearningHub){nav.setAttribute("aria-label","Account");host.setAttribute("aria-label","Account");nav.append(identity,progress,login,state)}
 else nav.append(login,progress,state);
 host.append(nav);
 let serial=0;async function render(){const run=++serial,active=signedIn();labelledIcon(login,active?"Log out":"Log in",active?"logout":"account");progress.hidden=true;progress.removeAttribute("href");hubRole(false);if(staffValid(staff())){if(await verifiedStaff()&&run===serial&&canShowStaffProgress){hubRole(true);labelledIcon(progress,"Progress","progress");progress.href=teacherProgressHref();progress.hidden=false;}else if(run===serial&&!staffValid(staff()))labelledIcon(login,"Log in","account");return;}if(!active)return;
  if(isLearningHub){
   const bearer=session();cohort="";
   try{const data=await request("/v1/learner/overview",{},bearer);if(run!==serial||session()!==bearer)return;if(!["Y10","Y11","Y12","Y13"].includes(data.cohort))return;cohort=data.cohort;}
   catch(e){if(run===serial&&session()===bearer&&[401,403].includes(e.status)){sessionStorage.removeItem(KEY);sessionStorage.removeItem(PILOT);labelledIcon(login,"Log in","account");}return;}
  }
  if(await canViewProgress()&&run===serial&&valid(session())){labelledIcon(progress,isLearningHub?"My Progress":"Progress","progress");progress.href=progressHref();progress.hidden=false;}
 }
 window.addEventListener("computing-session-changed",()=>{render();if(valid(session()))state.textContent="Signed in — your place is unchanged."});
 window.addEventListener("storage",e=>{if(e.key===KEY||e.key===STAFF||e.key===null)render()});
 window.addEventListener("pageshow",render);if(isLearningHub)window.addEventListener("hashchange",render);render();
}
window.ComputingLearnerLogin={open,mount,mountCourse,accountIcon,pilotEnabled};
if(!document.querySelector("link[data-computing-login]")){const css=element("link");css.rel="stylesheet";css.href="/assets/learner-login.css?v=20261229-teacher1";css.dataset.computingLogin="1";document.head.append(css)}
})();