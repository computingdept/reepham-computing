import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdirSync,writeFileSync} from "node:fs";
const browser=await chromium.launch({headless:true});
const origin="http://127.0.0.1:8765", api="https://rhsccs-my-work-api.jeromedthompson.workers.dev", key="rhs-my-work-learner-session-v1";
const results=[],out="qa-output/shared-login";
const fixtures=[
 {path:"/tools/revision/j277-practice-preview.html?unit=1.1.2&progressPilot=1",course:"Y11",kind:"revision"},
 {path:"/tools/revision/h446-practice-preview.html?unit=2.1.4&progressPilot=1",course:"Y13",kind:"revision"},
 {path:"/j277-hub.html?year=11#revisionhub",course:"Y11",kind:"hub"},
 {path:"/h446-hub.html?year=13#revisionhub",course:"Y13",kind:"hub"},
 {path:"/lessons/j277/lesson-011/index.html",course:"Y11",kind:"lesson"},
 {path:"/lessons/h446/lesson-063/index.html",course:"Y12",kind:"lesson"},
 {path:"/exercise/paper1/",course:"Y11",kind:"skills"},
 {path:"/exercise/h446/tools.html",course:"Y12",kind:"skills"},
 {path:"/exercise/coding-lab/",course:"Y11",kind:"lab"},
 {path:"/exercise/h446/coding-lab/",course:"Y12",kind:"lab"},
 {path:"/exercise/coding-lab/sql-pilot.html",course:"Y11",kind:"sql"},
 {path:"/exercise/h446/coding-lab/sql-pilot.html",course:"Y12",kind:"sql"}
];
try{
 for(const f of fixtures){
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 const page=await context.newPage();
 console.log("Checking",f.path);page.on("pageerror",e=>console.log("PAGE ERROR",f.path,e.message));
 let attempts=0,overviews=0;
 await context.route(api+"/**",async route=>{
  const req=route.request(),headers={"access-control-allow-origin":"*","access-control-allow-methods":"GET,POST,OPTIONS","access-control-allow-headers":"authorization,content-type"};
  if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
  const path=new URL(req.url()).pathname;
  if(path==="/v1/login"){
   attempts++;const b=req.postDataJSON();assert.equal(b.username,"disposable-browser-fixture");assert.equal(b.password,"1234");
   return route.fulfill({status:attempts===1?401:200,headers,json:attempts===1?{error:"Incorrect sign-in"}:{session:"Q".repeat(43)}});
  }
  if(path==="/v1/learner/overview"){overviews++;assert.equal(req.headers().authorization,"Bearer "+"Q".repeat(43));return route.fulfill({headers,json:{cohort:f.course}})}
  if(path==="/v1/learner/revision-progress"&&req.method()==="GET")return route.fulfill({headers,json:{course:f.course==="Y11"?"J277":"H446",progress:[]}});
  return route.fulfill({status:403,headers,json:{error:"Mock fixture: no live data"}});
 });
 await page.goto(origin+f.path,{waitUntil:"domcontentloaded"});
 const login=page.getByRole("button",{name:"Log in",exact:true}).first();try{await login.waitFor({state:"visible",timeout:30000});}catch(e){console.log("LOGIN CONTROL DIAGNOSTIC",await page.evaluate(()=>({url:location.href,ready:document.readyState,shared:!!window.ComputingLearnerLogin,bar:document.getElementById("revisionAccountBar")?.outerHTML,notice:document.getElementById("notice")?.textContent,body:document.body.innerText.slice(0,1200)})));throw e;}
 let state=async()=>({url:page.url()});
 if(f.kind==="revision"){
  await page.locator("#app").waitFor({state:"visible"});await page.locator("#exam").click();await page.locator("#next").click();await page.locator("#response").fill("My unfinished answer");
  state=async()=>({url:page.url(),source:await page.locator("#source").textContent(),position:await page.locator("#position").textContent(),answer:await page.locator("#response").inputValue(),exam:await page.locator("#exam").getAttribute("aria-pressed")});
 }else if(f.kind==="lesson"){
  await page.locator('[data-page="new-learning"]').click();await page.locator("#new-learning.active").waitFor({state:"visible"});
  state=async()=>({url:page.url(),phase:await page.locator(".page.active").first().getAttribute("id")});
 }else if(f.kind==="hub"){
  await page.locator("#computingRevisionFrame").waitFor({state:"visible"});
  state=async()=>({url:page.url(),src:await page.locator("#computingRevisionFrame").getAttribute("src"),tab:await page.locator('[data-tab="revisionhub"]').getAttribute("aria-selected")});
 }else if(f.kind==="sql"){
  await page.locator("#query").waitFor({state:"visible"});await page.locator("#query").fill("SELECT * FROM practice;");
  state=async()=>({url:page.url(),code:await page.locator("#query").inputValue()});
 }
 const before=await state();await page.evaluate(()=>window.__loginFixtureMarker="same-document");
 await login.click();const dialog=page.getByRole("dialog",{name:"Log in to Synergy Computing"});await dialog.waitFor({state:"visible"});
 await dialog.getByRole("button",{name:"Cancel",exact:true}).click();await dialog.waitFor({state:"hidden"});assert.deepEqual(await state(),before);
 await login.click();
 for(let i=0;i<2;i++){
 await dialog.getByLabel("Username").fill("disposable-browser-fixture");await dialog.getByLabel("4-digit PIN").fill("1234");await dialog.getByRole("button",{name:"Log in",exact:true}).click();
 if(i===0){await dialog.getByText("Incorrect sign-in",{exact:true}).waitFor({state:"visible"});assert.equal(await page.evaluate(k=>sessionStorage.getItem(k),key),null);}
 }
 await dialog.waitFor({state:"hidden"});
 assert.equal(await page.evaluate(k=>sessionStorage.getItem(k),key),"Q".repeat(43));
 assert.equal(await page.evaluate(()=>window.__loginFixtureMarker),"same-document");
 assert.deepEqual(await state(),before,f.path);
 assert.ok(overviews>=1);assert.equal(attempts,2);
 if(f.kind==="revision")assert.equal(await page.getByRole("link",{name:"My Progress",exact:true}).isVisible(),true);
 results.push({path:f.path,passed:true});console.log("PASS",f.path);
 await context.close();
 }
 console.log("SHARED_LOGIN_PASS",JSON.stringify({pages:results.length,liveDataWritten:false}));
}finally{mkdirSync(out,{recursive:true});writeFileSync(out+"/report.json",JSON.stringify(results,null,2));await browser.close();}
