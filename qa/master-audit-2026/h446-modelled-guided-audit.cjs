"use strict";
// Read-only H446 whole-course modelled/guided baseline. No changes to lessons.
const fs=require("node:fs"),{chromium}=require("playwright");
const origin=process.env.QA_ORIGIN||"http://127.0.0.1:8765",shard=Number(process.env.QA_SHARD||0),shards=Number(process.env.QA_SHARDS||1),sha=process.env.GITHUB_SHA||process.env.SOURCE_COMMIT;
if(!sha)throw Error("Source commit required");
function parse(s){const rows=[];let r=[],f="",q=false;for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(q&&s[i+1]==='"'){f+='"';i++;}else q=!q;}else if(!q&&(c===","||c==="\n")){r.push(f);f="";if(c==="\n"){rows.push(r);r=[];}}else if(c!=="\r"||q)f+=c;}if(r.length||f)rows.push([...r,f]);const h=rows.shift();return rows.filter(r=>r.length===h.length).map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]])));}
const read=n=>parse(fs.readFileSync("data/database/"+n+".csv","utf8")).filter(r=>r.course==="H446");
const manifest=read("lessons"),objectives=read("objectives");
const output=[];
async function inspect(browser,l){
 const r={id:l.lesson_id,year:l.year_group,title:l.hub_title,spec:l.hub_spec_ref,route:l.route_status,source:l.source_path,sha,objectives:objectives.filter(x=>x.lesson_id===l.lesson_id).map(x=>x.objective_text),issues:[],phases:{}};
 if(l.route_status!=="mapped"||!l.source_path){r.status="protected";return r;}
 const ctx=await browser.newContext({viewport:{width:1920,height:1080}}),page=await ctx.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 try{
  await page.goto(origin+"/"+l.source_path,{waitUntil:"domcontentloaded",timeout:25000});
  await page.waitForFunction(()=>!!document.querySelector("#i-do")&&!!document.querySelector("#we-do"),null,{timeout:15000});
  await page.waitForFunction(()=>document.readyState==="complete",null,{timeout:15000});
  const captured=await page.evaluate(()=>{
   const clean=s=>String(s||"").replace(/\s+/g," ").trim();
   const text=el=>{if(!el)return "";const c=el.cloneNode(true);c.querySelectorAll("svg,script,style,button,.phase-tag,.ido-step-label,.wedo-step-label,.h446-code-line-number,.j277-model-measure").forEach(n=>n.remove());return clean(c.textContent);};
   const promptProse=el=>{if(!el)return "";const c=el.cloneNode(true);c.querySelectorAll("pre,[hidden],svg,iframe,details,.phase-tag,.ido-example-count,.wedo-example-count").forEach(n=>n.remove());return text(c);};
   const code=el=>[...el?.querySelectorAll("pre")||[]].map(n=>{const lines=[...n.querySelectorAll(".h446-code-line,.nl-erl-line")];return lines.length?lines.map(x=>x.textContent).join("\n"):n.textContent;}).filter(x=>x.trim());
   const visuals=el=>[...el?.querySelectorAll("svg,img,canvas,table,iframe,.lesson-stepper,[data-stepper-type]")||[]].filter(n=>!n.parentElement.closest("svg")).map(n=>({type:n.tagName.toLowerCase(),label:n.getAttribute("aria-label")||n.getAttribute("alt")||n.getAttribute("title")||"",text:n.matches("svg")?[...n.querySelectorAll("text")].map(x=>clean(x.textContent)).join(" | "):n.matches("table")?clean(n.textContent):"",src:n.getAttribute("src")||"",animation:!!n.querySelector("animate,animateTransform,animateMotion,set")}));
   const p=(id,exSel,stepSel,refSel,methodSel)=>{
    const root=document.getElementById(id);
    if(!root)return null;
    const all=[...root.querySelectorAll(exSel)],examples=all.filter(e=>!e.classList.contains("skill-wedo-example"));
    return {classes:root.className,cumulative:root.dataset.idoReveal==="cumulative",supplementary:all.length-examples.length,examples:(examples.length?examples:all.length?[]:[root]).map(e=>{
     const ref=e.querySelector(refSel)||e.querySelector(".h13-grid > :first-child,.algorithm-grid > :first-child,.route-grid > :first-child,.h-grid > :first-child,.draft-grid > :first-child,.n13-grid > :first-child,.p23-grid > :first-child,.lesson-grid13 > :first-child,.syn22-grid > :first-child");
     const method=e.querySelector(methodSel)||ref?.nextElementSibling;
     const steps=[...e.querySelectorAll(stepSel)];
     return {classes:e.className,languageContext:e.dataset.codeLanguage||"",referenceClass:ref?.className||"",methodClass:method?.className||"",prompt:text(ref),promptProse:promptProse(ref),heading:text(ref?.querySelector("h2,h3")),referenceCode:code(ref),referenceVisuals:visuals(ref),persistentCode:code(method).filter(c=>!steps.some(s=>code(s).includes(c))),persistentVisuals:visuals(method).filter(v=>!steps.some(s=>visuals(s).some(x=>JSON.stringify(x)===JSON.stringify(v)))),steps:steps.map(s=>({text:text(s),code:code(s),visuals:visuals(s)})),interactiveBoard:!!method?.querySelector("iframe"),fallback:!ref||!method||(!steps.length&&!method?.querySelector("iframe"))};
    })};
   };
   const dn=document.querySelector("#do-now"),review=dn?.querySelector(".donow-review-question .review-question");
   return {doNow:{style:dn?.dataset.workedAnswerStyle||"",questionFont:review?getComputedStyle(review).fontSize:"",hasWorkedVisual:!!dn?.querySelector(".worked-pilot,.donow-worked-trace,.pilot-visual"),hasCode:!!dn?.querySelector("pre")},iDo:p("i-do",".ido-example",".ido-step,.model-stage",".ido-reference,.prompt-panel",".ido-method,.method-panel"),weDo:p("we-do",".wedo-example",".wedo-step,.wedo-answer",".wedo-reference,.wedo-question",".wedo-practice,.wedo-response"),newLearningText:text(document.querySelector("#new-learning"))};
  });
  r.phases=captured;
  for(const [key,id,exSel,refSel] of [["iDo","i-do",".ido-example",".ido-reference,.prompt-panel"],["weDo","we-do",".wedo-example",".wedo-reference,.wedo-question"]]){
   const p=captured[key];if(!p){r.issues.push({type:"missing_phase",phase:id});continue;}
   const examples=p.examples;
   if(!examples.length)r.issues.push({type:"no_authored_example",phase:id});
   for(const [n,e] of examples.entries()){
    if(e.fallback)r.issues.push({type:"specialist_or_legacy_structure",phase:id,example:n+1});
    const listing=[...e.referenceCode,...e.persistentCode,...e.steps.flatMap(s=>s.code)];
    if(e.languageContext!=="ocr-pseudocode"&&listing.some(c=>/^\s*(?:def\s+\w+\s*\(|elif\s+.+:|(?:endfunction|endprocedure|endif)\s*$)/m.test(c)))r.issues.push({type:"check_language_context",phase:id,example:n+1});
    if(e.promptProse.length>450)r.issues.push({type:"dense_prompt",phase:id,example:n+1,length:e.promptProse.length});
   }
   const btn=page.locator('.phase-nav [data-page="'+id+'"]').first();
   if(await btn.count())await btn.evaluate(el=>el.click());
   const entry=await page.evaluate(({id,exSel,refSel})=>{
    const root=document.getElementById(id),vis=e=>!!e&&!e.closest("[hidden]")&&getComputedStyle(e).visibility!=="hidden"&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0;
    const ex=[...root.querySelectorAll(exSel)].find(vis)||root;
    const ref=ex.querySelector(refSel)||ex.querySelector(".h13-grid > :first-child,.algorithm-grid > :first-child,.route-grid > :first-child,.h-grid > :first-child,.lesson-grid13 > :first-child,.syn22-grid > :first-child");
    const prompt=ref?.querySelector("p,h2");
    return {active:root.classList.contains("active"),visibleExamples:[...root.querySelectorAll(exSel)].filter(vis).length,promptFont:prompt?getComputedStyle(prompt).fontSize:"",promptText:prompt?.textContent.trim()||"",visibleReferencePre:[...ref?.querySelectorAll("pre")||[]].filter(vis).map(n=>n.textContent.trim()),visibleReferenceVisuals:[...ref?.querySelectorAll("svg,img,table")||[]].filter(vis).length,documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,referenceOverflow:!!ref&&ref.scrollHeight>ref.clientHeight+4};
   },{id,exSel,refSel});
   p.entry=entry;
   if(entry.active&&entry.visibleExamples>1)r.issues.push({type:"multiple_visible_examples",phase:id});
   if(entry.active&&entry.documentWidth>entry.viewportWidth+3)r.issues.push({type:"horizontal_overflow",phase:id});
   if(entry.active&&entry.referenceOverflow)r.issues.push({type:"reference_vertical_fit_review",phase:id});
   if(entry.active&&parseFloat(entry.promptFont)<22)r.issues.push({type:"question_typography_review",phase:id,font:entry.promptFont});
  }
  const normal=s=>String(s||"").replace(/\s+/g," ").toLowerCase().trim();
  for(const [i,w] of (captured.weDo?.examples||[]).entries()){
   const q=normal(w.prompt);
   if(q.length>=45&&(captured.iDo?.examples||[]).some(e=>normal(e.prompt)===q))r.issues.push({type:"identical_model_guided_prompt",phase:"we-do",example:i+1});
  }
  if(errors.length)r.issues.push({type:"browser_error",detail:errors.slice(0,8)});
  r.status=r.issues.length?"review_candidate":"no_automated_flag";
 }catch(e){r.status="capture_failed";r.issues.push({type:"capture_failed",detail:String(e.message).slice(0,350)});}
 finally{await ctx.close();}
 return r;
}
(async()=>{const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});try{for(const [i,l] of manifest.entries())if(i%shards===shard){const r=await inspect(browser,l);output.push(r);console.log(r.id,r.status,JSON.stringify(r.issues));}}finally{await browser.close();}fs.mkdirSync("qa-output",{recursive:true});fs.writeFileSync("qa-output/h446-modelled-guided-"+shard+".json",JSON.stringify({sha,shard,shards,records:output}));})().catch(e=>{console.error(e);process.exitCode=1;});
