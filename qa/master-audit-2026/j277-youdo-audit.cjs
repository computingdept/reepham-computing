"use strict";
// J277 You Do baseline: preserve existing published questions and marking.
const fs=require("node:fs"),{chromium}=require("playwright");
const origin=process.env.QA_ORIGIN||"http://127.0.0.1:8765",shard=+(process.env.QA_SHARD||0),shards=+(process.env.QA_SHARDS||1);
const sha=process.env.GITHUB_SHA||process.env.SOURCE_COMMIT;
if(!sha)throw Error("Source revision required");
function csv(s){let rows=[],r=[],f="",q=false;for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(q&&s[i+1]==='"'){f+='"';i++;}else q=!q;}else if(!q&&(c===","||c==="\n")){r.push(f);f="";if(c==="\n"){rows.push(r);r=[];}}else if(c!=="\r"||q)f+=c;}if(r.length||f)rows.push([...r,f]);const h=rows.shift();return rows.filter(r=>r.length===h.length).map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]])));}
const read=n=>csv(fs.readFileSync("data/database/"+n+".csv","utf8")).filter(r=>r.course==="J277");
const manifest=read("lessons"),objectives=read("objectives"),master=JSON.parse(fs.readFileSync("lessons/j277/code-first-master-20261021.json","utf8")).lessons;
const special=new Set(["018","035","036","050","078","079","094","095","113","120","121","143","144","156","157"]);
const results=[];
async function audit(browser,l){
 const r={id:l.lesson_id,title:l.hub_title,spec:l.hub_spec_ref,source:l.source_path,route:l.route_status,source_commit:sha,objectives:objectives.filter(o=>o.lesson_id===l.lesson_id).map(o=>o.objective_text),codeBank:master[l.lesson_id]||null,flags:[],rendered:null,answerResource:null};
 if(l.lesson_id==="113"){r.status="protected";return r;}
 const context=await browser.newContext({viewport:{width:1920,height:1080}});
 const page=await context.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 try{
  await page.goto(origin+"/"+l.source_path,{waitUntil:"domcontentloaded",timeout:25000});
  await page.waitForFunction(()=>!!document.querySelector("#you-do")&&!!document.querySelector("#advance"),null,{timeout:20000});
  await page.waitForFunction(()=>document.readyState==="complete",null,{timeout:15000});
  // Wait for asynchronous classroom adapters to finish before capture.
  await page.waitForTimeout(1400);
  const btn=page.locator('.phase-nav [data-page="you-do"]').first();
  if(await btn.count())await btn.evaluate(e=>e.click());
  await page.waitForTimeout(250);
  if(["018","078","156","157"].includes(l.lesson_id))await page.waitForFunction(()=>document.querySelector("#you-do")?.dataset.modelAnswersLoading!=="true",null,{timeout:15000});
  r.rendered=await page.evaluate(()=>{
   const host=document.getElementById("you-do"),deck=host.querySelector(".youdo-rolling")||host;
   const clean=s=>String(s||"").replace(/\s+/g," ").trim();
   const prose=el=>{if(!el)return "";const c=el.cloneNode(true);c.querySelectorAll("svg,img,canvas,script,style,button,.youdo-solution,.source-note,.phase-tag").forEach(n=>n.remove());return clean(c.textContent);};
   const code=el=>[...el?.querySelectorAll("pre")||[]].map(n=>n.textContent);
   const visual=el=>[...el?.querySelectorAll("svg,img,canvas,table")||[]].filter(n=>!n.parentElement.closest("svg")).map(n=>({type:n.tagName.toLowerCase(),label:n.getAttribute("aria-label")||n.getAttribute("alt")||"",src:n.getAttribute("src")||"",text:n.matches("svg")?[...n.querySelectorAll("text")].map(x=>clean(x.textContent)).join(" | "):n.matches("table")?clean(n.textContent):""}));
   const visible=n=>!!n&&!n.closest("[hidden]")&&getComputedStyle(n).visibility!=="hidden"&&getComputedStyle(n).display!=="none"&&n.getBoundingClientRect().width>0&&n.getBoundingClientRect().height>0;
   const isCode=n=>n.matches(".j277-code-first,.rhs-y-code-first");
   const isCheck=n=>n.matches(".rhs-y-code-check,.j277-u-code-check");
   const isReview=n=>n.matches(".rhs-bank-review-stage,.rhs-y-review,.rhs-y-answer,.rhs-y-mark-stage,.j277-sm-review,.j277-u-answer-page");
   const stages=[...deck.querySelectorAll(":scope > .youdo-question")];
   if(!stages.length)stages.push(...host.querySelectorAll(".youdo-question"));
   return {active:host.classList.contains("active"),data:{...host.dataset},specialAssessment:host.dataset.assessmentMode==="true",stages:stages.map((s,i)=>{
    const grouped=[...s.querySelectorAll(".rhs-bank-question-stage .rhs-bank-card,.rhs-bank-grid > .rhs-bank-card,.j277-sm-questions > .j277-sm-card,.j277-u-batch-grid > .j277-u-batch-card,.rhs-y-question-grid > article,.rhs-y-challenge-card")];
    const answer=s.querySelector(".youdo-solution");
    const kind=isCode(s)?"code_first":isCheck(s)?"code_check":isReview(s)?"review":s.matches(".rhs-bank-question-stage")?"question_group":grouped.length?"question_group":"other_stage";
    return {order:i+1,kind,classes:s.className,visible:visible(s),text:prose(s),code:code(s),visuals:visual(s),questions:grouped.map(n=>({text:prose(n),marks:clean(n.querySelector(".rhs-bank-card-head,.j277-sm-marks,.j277-u-batch-card-header")?.textContent),reference:clean(n.querySelector(".rhs-bank-source")?.textContent),visuals:visual(n)})),embeddedAnswer:answer?{text:prose(answer),code:code(answer),visuals:visual(answer),visible:visible(answer)}:null,scrollWidth:s.scrollWidth,clientWidth:s.clientWidth};
   }),fallback:stages.length?null:{text:prose(host),code:code(host),visuals:visual(host),links:[...host.querySelectorAll("a[href]")].map(n=>({href:n.getAttribute("href"),text:clean(n.textContent)}))},documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth};
  });
  const v=r.rendered;
  if(!v.active)r.flags.push({type:"phase_activation_review"});
  if(!v.stages.length&&!special.has(l.lesson_id))r.flags.push({type:"nonstandard_structure"});
  if(!special.has(l.lesson_id)&&!v.stages.some(s=>s.kind==="code_first"))r.flags.push({type:"code_first_missing_or_unrecognised"});
  if(v.stages.some(s=>s.visible&&(s.kind==="review"||s.kind==="code_check"||s.embeddedAnswer?.visible)))r.flags.push({type:"premature_answer_review"});
  if(v.stages.some(s=>s.embeddedAnswer?.text.includes("The worked answer could not be loaded on this screen.")))r.flags.push({type:"authored_answer_load_failed"});
  if(v.documentWidth>v.viewportWidth+5)r.flags.push({type:"horizontal_overflow"});
  if(errors.length)r.flags.push({type:"browser_error",detail:errors.slice(0,6)});
  // Source answer resource is independent evidence; do not assume its ordinal
  // matches a replaced bank question on the published classroom screen.
  const resource=l.source_path.replace(/index\.html$/,"answers.html");
  try{
   const ap=await context.newPage();
   const res=await ap.goto(origin+"/"+resource,{waitUntil:"domcontentloaded",timeout:16000});
   if(res?.ok()){await ap.waitForTimeout(500);r.answerResource=await ap.evaluate(()=>({path:location.pathname,stages:[...document.querySelectorAll(".answer-stage")].map(n=>({text:n.textContent.trim(),code:[...n.querySelectorAll("pre")].map(p=>p.textContent),visuals:[...n.querySelectorAll("svg,img")].map(v=>({label:v.getAttribute("aria-label")||v.getAttribute("alt")||"",src:v.getAttribute("src")||""}))}))}));}
   await ap.close();
  }catch(e){r.answerResource={path:resource,error:String(e.message).slice(0,180)};}
  r.status=r.flags.length?"review_candidate":special.has(l.lesson_id)?"special_format_review":"no_automated_flag";
 }catch(e){r.status="capture_failed";r.flags.push({type:"capture_failed",detail:String(e.message).slice(0,350)});}
 finally{await context.close();}
 return r;
}
(async()=>{const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});try{for(const [i,l] of manifest.entries())if(i%shards===shard){const r=await audit(browser,l);results.push(r);console.log(r.id,r.status,JSON.stringify(r.flags));}}finally{await browser.close();}fs.mkdirSync("qa-output",{recursive:true});fs.writeFileSync("qa-output/j277-youdo-"+shard+".json",JSON.stringify({sha,shard,shards,records:results}));})().catch(e=>{console.error(e);process.exitCode=1;});
