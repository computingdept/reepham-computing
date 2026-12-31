import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {mkdirSync,writeFileSync} from "node:fs";
const origin="http://127.0.0.1:8765",api="https://rhsccs-my-work-api.jeromedthompson.workers.dev",out="qa-output/shared-icon-navigation",key="rhs-my-work-learner-session-v1";
mkdirSync(out,{recursive:true});const results=[],failures=[];
const widths=[360,390,768,1024,1440,1920];
for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try{
 for(const width of engine===webkit?[390,1440]:widths)for(const course of ["j277","h446"]){
 const height=width<=390?844:width===768?1024:900;
 const cohort=course==="j277"?"Y11":"Y13",spec=course==="j277"?"1.1.2":"2.1.4",lab=course==="j277"?"/exercise/coding-lab/":"/exercise/h446/coding-lab/",skills=course==="j277"?"/exercise/paper1/":"/exercise/h446/tools.html";
 let allowed=true;
 const context=await browser.newContext({viewport:{width,height},isMobile:width<=390,hasTouch:width<=768});
 await context.route(api+"/**",async route=>{
  const req=route.request(),headers={"access-control-allow-origin":"*","access-control-allow-methods":"GET,POST,OPTIONS","access-control-allow-headers":"authorization,content-type"};
  if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
  const path=new URL(req.url()).pathname;
  if(path==="/v1/logout")return route.fulfill({headers,json:{ok:true}});
  if(path==="/v1/login"){const teacher=req.postDataJSON()?.username==="teacher";return route.fulfill({headers,json:teacher?{session:"T."+"A".repeat(43),role:"teacher"}:{session:"Q".repeat(43)}})}
  if(path==="/v1/teacher/cohort-progress")return route.fulfill({headers,json:{cohort:req.postDataJSON()?.cohort,reports:[],pilotOnly:true}});
  if(path==="/v1/teacher/session")return route.fulfill(req.headers().authorization==="Bearer T."+"A".repeat(43)?{headers,json:{role:"teacher"}}:{status:401,headers,json:{error:"Denied"}});
  if(path==="/v1/learner/overview")return route.fulfill({headers,json:{cohort}});
  if(path==="/v1/learner/revision-progress"&&req.method()==="GET")return route.fulfill(allowed?{headers,json:{course:course.toUpperCase(),progress:[]}}:{status:403,headers,json:{error:"Pilot not available"}});
  return route.fulfill({status:403,headers,json:{error:"No live writes in browser fixture"}});
 });
 const page=await context.newPage();
 const base=engine.name()+"-"+course+"-"+width;
 async function check(name,fn){try{await fn();results.push(base+"-"+name);console.log("PASS",base,name)}catch(e){failures.push({case:base+"-"+name,error:String(e)});console.error("FAIL",base,name,e.message);await page.screenshot({path:out+"/"+base+"-"+name+"-FAIL.png"}).catch(()=>{});}}
 async function headerCheck(selector){
  const top=page.locator(selector);await top.waitFor({state:"visible"});
  await top.locator(".course-nav .tabs .computing-icon-tab").first().waitFor();
  const icons=await top.locator(".course-nav .tab:visible").evaluateAll(nodes=>nodes.every(n=>n.querySelector("svg")&&n.getAttribute("aria-label")&&n.title===n.getAttribute("aria-label")&&(getComputedStyle(n.querySelector(".computing-account-label")).display!=="none")===(matchMedia("(hover:none),(pointer:coarse)").matches)));assert.ok(icons,"Every visible tab must have an icon, accessible name, hover title and pointer-appropriate text");
  assert.equal(await top.locator(".computing-shared-account").count(),1);
  assert.ok(await top.locator(".year-switch .year-btn,.computing-years a").evaluateAll(nodes=>nodes.length===2&&nodes.every(n=>/^Y(10|11|12|13)$/.test(n.textContent)&&n.title===n.getAttribute("aria-label"))),"Compact year labels required");
  const info=await top.evaluate(el=>{
   const rect=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
   const visible=n=>!!n.getClientRects().length&&getComputedStyle(n).visibility!=="hidden";
   const nodes=[...el.querySelectorAll(".course-nav .tab,.rhsc-session-control,.computing-session-actions > :is(button,a),.year-btn,.computing-years a")].filter(visible);
   return {header:rect(el),viewport:innerWidth,controls:nodes.map(n=>({label:n.getAttribute("aria-label")||n.textContent.trim(),...rect(n)}))};
  });
  assert.ok(info.header.h<= (width<=1100?98:54),JSON.stringify(info));
  const order=await top.evaluate(el=>{const bounds=selector=>{const r=el.querySelector(selector)?.getBoundingClientRect();return r?{left:r.left,right:r.right,top:r.top,bottom:r.bottom}:null};return {home:bounds(".computing-home,.rhsc-site-nav-home"),years:bounds(".year-switch,.computing-years"),title:bounds(".synergy-corner-title,.computing-course-title"),nav:bounds(".course-nav"),account:bounds(".computing-shared-account")}});
  assert.ok(order.home&&order.years&&order.title&&order.nav&&order.account,JSON.stringify(order));
  assert.ok(order.home.right<=order.years.left+1&&order.years.right<=order.title.left+1,JSON.stringify(order));
  if(order.nav.top<order.years.bottom){assert.ok(order.title.right<=order.nav.left+1&&order.nav.right<=order.account.left+1,JSON.stringify(order));}else{assert.ok(order.title.right<=order.account.left+1,JSON.stringify(order));}
  for(const r of info.controls){assert.ok(r.x>=-1&&r.right<=info.viewport+1,JSON.stringify(info));assert.ok(r.w>=30&&r.h>=30,JSON.stringify(info));}
  for(let i=0;i<info.controls.length;i++)for(let j=i+1;j<info.controls.length;j++){const a=info.controls[i],b=info.controls[j];assert.ok(Math.min(a.right,b.right)-Math.max(a.x,b.x)<=1||Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)<=1,JSON.stringify(info));}
 }
 await check("hub",async()=>{
  await page.clock.setFixedTime(new Date('2026-12-30T18:45:00Z'));
  await page.goto(origin+"/"+course+"-hub.html?year="+cohort.slice(1)+"#revisionhub");
  const frame=page.frameLocator("#computingRevisionFrame");await frame.locator("#app").waitFor({state:"visible"});
  if(width<=850)await frame.locator('#mobileRevisionTabs [data-view="exam"]').click();else await frame.locator('#exam').click();
  await frame.locator('#response').waitFor({state:'visible'});
  await frame.locator('#response').fill('Draft before signing in');
  assert.equal(await frame.locator('#practiceHeading').textContent(),'Practice');
  assert.equal(await page.locator("#myProgressTab").isVisible(),false);await page.getByRole("button",{name:"Log in",exact:true}).click();const dialog=page.getByRole("dialog");await dialog.getByLabel("Username").fill("fixture");await dialog.getByLabel("4-digit PIN").fill("1234");await dialog.getByRole("button",{name:"Log in",exact:true}).click();await dialog.waitFor({state:"hidden"});
  await page.locator("#myProgressTab").waitFor({state:"visible"});
  assert.equal(await frame.locator('#practiceHeading').textContent(),'Practice');
  assert.equal(await frame.locator('#response').inputValue(),'Draft before signing in');
  assert.equal(await frame.locator('.independent-photo').count(),0,'No photo attachment in independent Revision');
  assert.equal(await frame.locator('#reveal').textContent(),"I've attempted — reveal model answer");
  await frame.locator('#reveal').click();
  assert.ok(await frame.locator('#answer').isVisible(),'Normal self-marking model answer remains available');
  if(width===390&&course==='j277'){
   const result=await page.evaluate(async()=>{
    const {compressHandwrittenPhoto}=await import('/tools/revision/independent-exam-preview.mjs?v=20261230-photo1');
    let videoRejected=false;try{await compressHandwrittenPhoto(new File(['video'],'test.mp4',{type:'video/mp4'}))}catch(e){videoRejected=e.message==='Choose a photograph, not a video or document.'}
    if(!videoRejected)throw Error('Video was not rejected by the reusable photo compressor');

    const c=document.createElement('canvas');c.width=4096;c.height=2160;const ctx=c.getContext('2d'),data=ctx.createImageData(c.width,c.height);
    let seed=12345;for(let i=0;i<data.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data.data[i]=seed>>>24;data.data[i+1]=(seed>>>16)&255;data.data[i+2]=(seed>>>8)&255;data.data[i+3]=255}ctx.putImageData(data,0,0);
    const source=await new Promise(resolve=>c.toBlob(resolve,'image/png'));c.width=c.height=1;
    const compressed=await compressHandwrittenPhoto(new File([source],'4k.png',{type:'image/png'}));
    const url=URL.createObjectURL(compressed);try{const image=new Image();image.src=url;await image.decode();return {original:source.size,compressed:compressed.size,width:image.naturalWidth,height:image.naturalHeight,type:compressed.type}}finally{URL.revokeObjectURL(url)}
   });
   assert.ok(result.original>5*1024*1024,'Original exceeds former 5 MB restriction');
   assert.ok(result.compressed<=500000&&Math.max(result.width,result.height)<=2000&&result.type==='image/jpeg',JSON.stringify(result));
  }



  await page.waitForFunction(()=>sessionStorage.getItem("rhs-computing-progress-pilot-v1")==="1");
  assert.equal(await frame.locator("#revisionAccountBar").isVisible(),false);assert.equal(await frame.locator("#questionCoverage").isVisible(),false);
  await headerCheck("header.topbar");assert.equal(await page.locator(".course-nav .tab:visible").count(),5);
  await page.screenshot({path:out+"/"+base+"-hub.png"});
 });
 await check("standalone",async()=>{
  await page.goto(origin+"/tools/revision/"+course+"-practice-preview.html?unit="+spec+"");
  await page.locator("#app").waitFor({state:"visible"});assert.equal(await page.locator("#questionCoverage").isVisible(),false);assert.ok(await page.locator(".toolbar #revisionAccountBar").isVisible());assert.ok(await page.getByRole("link",{name:"Learning Hub",exact:true}).isVisible());
  if(width<=850){await page.locator('#mobileRevisionTabs [data-view="exam"]').click();await page.locator("#response").waitFor({state:"visible"});await page.locator('#mobileRevisionTabs [data-view="guide"]').click();await page.locator("#guidePane").waitFor({state:"visible"});await page.locator('#mobileRevisionTabs [data-view="recall"]').click();}
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Unexpected horizontal page scroll");
  await page.screenshot({path:out+"/"+base+"-standalone.png"});
 });
 await check("skills",async()=>{await page.goto(origin+skills);await page.locator("header.topbar .computing-shared-account").waitFor({state:"visible"});await page.locator("header.topbar .course-nav .tab[aria-label='Progress']").waitFor({state:"visible"});await headerCheck("header.topbar")});
 await check("codelab",async()=>{await page.goto(origin+lab);await page.locator(".computing-lab-bar .computing-shared-account").waitFor({state:"visible"});await page.locator(".computing-lab-bar .course-nav .tab[aria-label='Progress']").waitFor({state:"visible"});await headerCheck(".computing-lab-bar");assert.equal(await page.locator(".computing-lab-bar a[href*='my-work.html']").count(),0);await page.locator(".computing-lab-bar .course-nav .tab[aria-label='Progress']").click();await page.waitForURL(/#myprogress$/);await page.locator("#myProgressTab").waitFor({state:"visible"});assert.equal(new URL(page.url()).searchParams.get("progressPilot"),"1");assert.equal(new URL(page.url()).searchParams.get("year"),cohort.slice(1))});
 await check("denied",async()=>{allowed=false;await Promise.all([page.waitForResponse(r=>r.url().endsWith("/v1/learner/revision-progress")&&r.status()===403),page.goto(origin+lab)]);await page.locator(".computing-lab-bar .computing-shared-account").waitFor({state:"visible"});assert.equal(await page.locator(".computing-lab-bar .course-nav .tab[aria-label='Progress']").isVisible(),false);assert.equal(await page.locator(".computing-lab-bar a[href*='my-work.html']").count(),0);await Promise.all([page.waitForResponse(r=>r.url().endsWith("/v1/learner/revision-progress")&&r.status()===403),page.goto(origin+"/"+course+"-hub.html")]);assert.equal(await page.locator("#myProgressTab").isVisible(),false);});
 await check("teacher",async()=>{
  await page.evaluate(sessionKey=>{sessionStorage.removeItem(sessionKey);sessionStorage.removeItem("rhs-computing-progress-pilot-v1")},key);
  await page.goto(origin+"/"+course+"-hub.html");
  assert.equal(await page.locator("header.topbar .course-nav .tab[aria-label=Progress]:visible").count(),0);
  await page.getByRole("button",{name:"Log in",exact:true}).click();
  const dialog=page.getByRole("dialog");await dialog.getByLabel("Username").fill("teacher");await dialog.getByLabel("Password",{exact:true}).fill("Fixture!123");assert.equal(await dialog.getByLabel("Authenticator code",{exact:true}).count(),0);await dialog.getByRole("button",{name:"Log in",exact:true}).click();await dialog.waitFor({state:"hidden"});
  await page.locator("#teacherProgressTab").waitFor({state:"visible"});assert.equal(await page.locator("header.topbar .course-nav .tab[aria-label=Progress]:visible").count(),1);
  assert.equal(await page.locator("#myProgressTab").isVisible(),false);
  assert.equal(await page.evaluate(()=>sessionStorage.getItem("rhs-my-work-learner-session-v1")),null);
  await headerCheck("header.topbar");
  await page.locator("#teacherProgressTab").click();await page.locator("#teacherprogress.active").waitFor({state:"visible"});
  await page.getByText("No approved pilot accounts in this year group.",{exact:true}).waitFor();
  const nextYear=course==="j277"?"11":"13";
  await page.getByRole("button",{name:"Progress Year "+nextYear,exact:true}).click();
  await page.getByRole("heading",{name:"Year "+nextYear+" · Progress"}).waitFor();
  assert.equal(await page.locator("#teacherprogress.active").isVisible(),true);
  assert.equal(new URL(page.url()).hash,"#teacherprogress");
  await page.getByRole("button",{name:"Individuals",exact:true}).click();
  const crossYear=course==="j277"?"12":"10";
  await page.getByRole("button",{name:"Progress Year "+crossYear,exact:true}).click();
  await page.getByRole("heading",{name:"Year "+crossYear+" · Progress"}).waitFor();
  assert.equal(await page.getByRole("button",{name:"Individuals",exact:true}).getAttribute("aria-pressed"),"true");
  await page.getByRole("button",{name:"Trends",exact:true}).click();
  await page.getByRole("button",{name:"Progress Year "+nextYear,exact:true}).click();
  await page.getByRole("heading",{name:"Year "+nextYear+" · Progress"}).waitFor();
  await page.locator('.course-nav .tab[data-tab="lessons"]').click();await page.locator("#lessons.active").waitFor({state:"visible"});
  await page.goto(origin+lab);await page.locator(".computing-lab-bar .course-nav a[aria-label=Progress][href*='#teacherprogress']").waitFor({state:"visible"});assert.equal(await page.locator(".computing-lab-bar .course-nav .tab[aria-label=Progress]").count(),1);await headerCheck(".computing-lab-bar");
  await page.getByRole("button",{name:"Log out",exact:true}).click();await page.waitForURL(/synergy-computing-entrance\.html/);
  assert.equal(await page.evaluate(()=>sessionStorage.getItem("rhs-computing-teacher-session-v1")),null);
 });
 await check("learning-hub-account",async()=>{
  allowed=true;
  await page.goto(origin+"/learning-hub.html");
  const nav=page.locator(".home-work-links");
  await nav.getByRole("button",{name:"Log in",exact:true}).waitFor();
  assert.equal(await nav.locator('a[href*="my-work.html"]').count(),0);
  assert.equal(await nav.locator("a:visible").count(),0);
  assert.equal(await page.locator(".gateway-grid .gateway-card").count(),4);
  await nav.getByRole("button",{name:"Log in",exact:true}).click();
  const dialog=page.getByRole("dialog");
  await dialog.getByLabel("Username").fill("fixture");
  await dialog.getByLabel("4-digit PIN").fill("1234");
  await dialog.getByRole("button",{name:"Log in",exact:true}).click();
  await dialog.waitFor({state:"hidden"});
  const progress=nav.getByRole("link",{name:"My Progress",exact:true});
  await progress.waitFor();
  await page.reload();
  await progress.waitFor();
  const target=new URL(await progress.getAttribute("href"),origin);
  assert.equal(target.pathname,"/"+course+"-hub.html");
  assert.equal(target.searchParams.get("year"),cohort.slice(1));
  assert.equal(target.hash,"#myprogress");
  assert.equal(await nav.locator('a[href*="my-work.html"]').count(),0);
  await nav.getByRole("button",{name:"Log out",exact:true}).click();
  await page.waitForURL(/synergy-computing-entrance\.html/);
  await page.goto(origin+"/learning-hub.html");
  await nav.getByRole("button",{name:"Log in",exact:true}).waitFor();
  assert.equal(await nav.locator("a:visible").count(),0);
 });
 await check("public-entrance",async()=>{
  for(const entrance of ["/","/synergy-computing-entrance.html"]){
   await page.goto(origin+entrance);
   await page.locator("#openLogin").click();
   await page.locator("#username").fill("fixture");
   assert.equal(await page.locator("#pin").getAttribute("maxlength"),"4");
   assert.equal(await page.locator("#otpField").count(),0);
   await page.locator("#username").fill("teacher");
   assert.equal(await page.locator('label[for="pin"]').textContent(),"Password");
   assert.equal(await page.locator("#pin").getAttribute("maxlength"),"256");
   assert.equal(await page.locator("#otpField").count(),0);
   await page.locator("#username").fill("fixture");
   assert.equal(await page.locator("#otpField").count(),0);
   await page.locator("#username").fill("teacher");
   await page.locator("#pin").fill("Fixture!123");
   
   const loginRequest=page.waitForRequest(r=>r.url().endsWith("/v1/login")&&r.method()==="POST");
   await page.locator("#submit").click();
   const sent=await loginRequest;assert.equal(sent.postDataJSON().otp,undefined);
   await page.waitForURL(/learning-hub\.html/);
   assert.equal(await page.evaluate(()=>sessionStorage.getItem("rhs-computing-teacher-session-v1")),"T."+"A".repeat(43));
   await page.locator(".home-work-links a[href*='#teacherprogress']").waitFor({state:"visible"});
   assert.equal(await page.locator(".home-work-links .my-work-link").count(),0);
   assert.equal(await page.locator(".gateway-staff").isVisible(),false);
   assert.equal(await page.locator(".home-work-links [aria-label='Signed in as teacher']").isVisible(),true);
   await page.evaluate(()=>sessionStorage.removeItem("rhs-computing-teacher-session-v1"));
  }
 });
 await context.close();
 }
 }finally{await browser.close()}
}
writeFileSync(out+"/report.json",JSON.stringify({results,failures},null,2));assert.equal(failures.length,0,JSON.stringify(failures));console.log("SHARED_ICON_NAVIGATION_PASS",results.length);
