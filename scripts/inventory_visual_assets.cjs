"use strict";
// Read-only rendered asset inventory. No lesson files are rewritten.
const fs=require("node:fs"),crypto=require("node:crypto"),{chromium}=require("playwright");
const config=JSON.parse(fs.readFileSync("data/database/visual_assets_scope.json","utf8"));
const origin=process.env.QA_ORIGIN||"http://127.0.0.1:8765";
const shard=Number(process.env.QA_SHARD||0),shards=Number(process.env.QA_SHARDS||1);
const sha=process.env.GITHUB_SHA||process.env.SOURCE_COMMIT;
if(!sha)throw Error("A source commit is required");
const csv=s=>{const rows=[];let r=[],f="",q=false;for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(q&&s[i+1]==='"'){f+='"';i++}else q=!q;}else if(!q&&(c===","||c==="\n")){r.push(f);f="";if(c==="\n"){rows.push(r);r=[];}}else if(c!=="\r"||q)f+=c;}if(r.length||f)rows.push([...r,f]);if(q)throw Error("Invalid CSV");const h=rows.shift();return rows.filter(r=>r.length===h.length).map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]])));};
const manifest=csv(fs.readFileSync("data/database/lessons.csv","utf8")).filter(r=>config.scope[r.course]);
const digest=s=>crypto.createHash("sha256").update(s).digest("hex");
const results=[];
async function inventory(browser,lesson){
 const base={course:lesson.course,lesson_id:lesson.lesson_id,source_path:lesson.source_path,source_commit:sha};
 const phases=config.scope[lesson.course];
 const result={...base,phases:[]};
 const skipped=reason=>{result.phases=phases.map(phase=>({phase,status:"protected_or_nonstandard",reason,assets:[]}));};
 const protectedReason=config.protected_lessons?.[lesson.course]?.[lesson.lesson_id];
 if(protectedReason){skipped(protectedReason);return result;}
 if(lesson.route_status!=="mapped"||!lesson.source_path){skipped(lesson.route_status||"no source path");return result;}
 const context=await browser.newContext({viewport:{width:1920,height:1080}});
 const page=await context.newPage();
 try{
  await page.goto(origin+"/"+lesson.source_path,{waitUntil:"domcontentloaded",timeout:20000});
  await page.waitForFunction(()=>!!document.querySelector("#do-now,#overview,#new-learning,#i-do,#we-do,#vocabulary"),null,{timeout:12000});
  await page.waitForFunction(()=>document.readyState==="complete",null,{timeout:12000});
  for(const phase of phases){
   try{
    const ready=await page.evaluate(id=>{const root=document.getElementById(id);if(!root)return false;const button=document.querySelector('.phase-nav [data-page="'+id+'"]');if(button)button.click();return true;},phase);
    if(!ready){result.phases.push({phase,status:"phase_missing",reason:"No standard phase root",assets:[]});continue;}
    // Inspect authored hidden stages as well as the phase-entry DOM; no
    // playback claims are made for content constructed only on interaction.
    const found=await page.evaluate(id=>{
     const root=document.getElementById(id);
     const path=el=>{const parts=[];for(let n=el;n&&n!==root;n=n.parentElement){const i=Array.from(n.parentElement.children).indexOf(n)+1;parts.unshift(":nth-child("+i+")");}return "#"+id+(parts.length?" > "+parts.join(" > "):"");};
     const clean=s=>String(s||"").replace(/\s+/g," ").trim();
     const exampleSelector=".ido-example,.wedo-example,.donow-question,.donow-review";
     const stageSelector=".ido-step,.wedo-step,.nl-stage,.donow-stage,.objective-vocab-stage,.vocab-stage,[data-ido-step-visual],[data-y11-guided-visual]";
     const ordinal=(el,selector,within)=>{const owner=el.closest(selector);return owner&&within.contains(owner)?Array.from(within.querySelectorAll(selector)).indexOf(owner)+1:0;};
     const widgetSelector=".lesson-stepper,[data-stepper-type],.j277-guided-trace-host,[data-worked],.erl-stepper-trace,.erl-stepper-terminal,.j277-authored-trace-table";
     const elements=Array.from(root.querySelectorAll("svg,img,video,canvas,table,iframe,"+widgetSelector));
     const assets=[];
     for(const el of elements){
      if(el.closest(".skill-wedo-example,.we-do-skill-panel"))continue;
      if(el.closest("svg")&&el.tagName.toLowerCase()!=="svg")continue;
      if(el.matches("svg")&&el.parentElement.closest("svg"))continue;
      const tag=el.tagName.toLowerCase(),example=el.closest(exampleSelector),stage=el.closest(stageSelector);
      const exampleOrder=ordinal(el,exampleSelector,root),stageOrder=ordinal(el,stageSelector,example||root);
      let kind="",evidence="",mechanism="none",linked="";
      if(tag==="svg"){
       const smil=!!el.querySelector("animate,animateTransform,animateMotion,set");
       const cssAnimation=[el,...el.querySelectorAll("*")].some(n=>getComputedStyle(n).animationName.split(",").some(v=>v.trim()!=="none"));
       const host=el.closest(widgetSelector);
       kind=smil||cssAnimation?"animated_svg":stage?"staged_svg":"static_svg";
       mechanism=smil?"smil":cssAnimation?"css_animation":host?"interactive_parent":stage?"authored_stage_reveal":"not_observed";
       evidence=smil?"SMIL element":cssAnimation?"computed CSS animation":host?"SVG inside stepper; runtime changes not proven":stage?"stage-associated SVG; motion not proven":"SVG element";
      }else if(tag==="iframe"){
       linked=el.getAttribute("src")||"";
       if(linked){try{const u=new URL(linked,document.baseURI);linked=u.origin===location.origin?u.pathname.replace(/^\//,"")+u.search:u.href;}catch{}}
       kind="embedded_interactive";mechanism="embedded_runtime_unverified";evidence="Classroom iframe host; internal states not captured";
      }else if(tag==="img"||tag==="video"){
       linked=el.getAttribute("src")||el.currentSrc||"";
       if(linked){try{const u=new URL(linked,document.baseURI);linked=u.origin===location.origin?u.pathname.replace(/^\//,""):u.href;}catch{}}
       kind=tag==="video"?"video":/\.svg(?:[?#]|$)/i.test(linked)?"external_svg":/\.gif(?:[?#]|$)/i.test(linked)?"gif_image":"image";
       evidence=tag+" element";mechanism=tag==="video"?"media_playback":kind==="gif_image"?"animation_unverified":"not_observed";
      }else if(tag==="canvas"){kind="canvas";mechanism="runtime_unverified";evidence="canvas element";}
      else if(tag==="table"){
       const first=clean(el.querySelector("th")?.textContent);
       const trace=el.matches(".j277-authored-trace-table")||!!el.closest(".erl-stepper-trace")||/^line$/i.test(first);
       if(!trace)continue;
       kind="trace_table";evidence="trace table DOM";mechanism=stage?"authored_stage_reveal":"not_observed";
      }else if(el.matches(".erl-stepper-terminal")){kind="terminal_simulation";mechanism="runtime_widget";evidence="terminal widget class";}
      else if(el.matches(".erl-stepper-trace")){if(el.querySelector("table"))continue;kind="trace_table";mechanism="runtime_widget";evidence="trace widget class";}
      else if(el.matches(widgetSelector)){
       // Do not count nested stepper wrapper and inner panel as the same host.
       if(el.parentElement.closest(".lesson-stepper,[data-stepper-type],.j277-guided-trace-host,[data-worked]"))continue;
       kind="interactive_stepper";mechanism="runtime_widget";evidence=el.getAttribute("data-stepper-type")||"recognised stepper host";
      }
      if(!kind)continue;
      const label=clean(el.getAttribute("aria-label")||el.getAttribute("alt")||el.getAttribute("title")||el.querySelector("title,caption")?.textContent||"");
      // Fingerprint actual rendered markup or linked path; no original SVG
      // or image binary is copied into the database.
      const fingerprintInput=linked||el.outerHTML;
      assets.push({kind,mechanism,evidence,label,locator:path(el),example_order:exampleOrder,stage_order:stageOrder,linked_asset:linked,fingerprintInput,fingerprint_type:linked?"linked_path":"rendered_markup",stage_locator:stage?path(stage):"",parent_widget:el.parentElement.closest(widgetSelector)?path(el.parentElement.closest(widgetSelector)):""});
     }
     return assets;
    },phase);
    const assets=found.map(({fingerprintInput,...a})=>({...base,phase,phase_name:config.phase_names[phase],asset_type:a.kind,animation_mechanism:a.mechanism,classification_evidence:a.evidence,label:a.label,locator:a.locator,example_order:a.example_order,stage_order:a.stage_order,stage_locator:a.stage_locator,parent_widget:a.parent_widget,linked_asset:a.linked_asset,source_kind:a.linked_asset?"linked_asset":"rendered_inline_or_runtime",asset_id:digest([base.course,base.lesson_id,phase,a.locator,a.kind].join("|")).slice(0,24),fingerprint:digest(fingerprintInput),fingerprint_type:a.fingerprint_type,qa_status:"review_pending"}));
    result.phases.push({phase,status:"captured_dom",reason:"Authored DOM and phase-entry state; interaction-only states not enumerated",assets});
   }catch(e){result.phases.push({phase,status:"capture_failed",reason:String(e.message).slice(0,350),assets:[]});}
  }
 }catch(e){result.phases=phases.map(phase=>({phase,status:"capture_failed",reason:String(e.message).slice(0,350),assets:[]}));}
 finally{await context.close();}
 return result;
}
(async()=>{const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});try{for(const [i,l] of manifest.entries())if(i%shards===shard){const r=await inventory(browser,l);results.push(r);console.log(l.course,l.lesson_id,r.phases.map(p=>p.phase+":"+p.status+":"+p.assets.length).join(" "));}}finally{await browser.close();}fs.mkdirSync("qa-output",{recursive:true});fs.writeFileSync("qa-output/visual-assets-"+shard+".json",JSON.stringify({sha,shard,shards,results}));})().catch(e=>{console.error(e);process.exitCode=1;});
