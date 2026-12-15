"use strict";
/* Shared yellow marker regression — read-only browser check, no lesson changes.
   Covers all standard J277/H446 lesson pages on classroom TV and phone. */
const {chromium}=require("playwright");
const fs=require("node:fs"),path=require("node:path");
const SHARDS=Number(process.env.QA_MARKER_SHARDS||4);
const SHARD=Number(process.env.QA_MARKER_SHARD||0);
const ORIGIN=process.env.QA_ORIGIN||"http://127.0.0.1:8765";
const lessons=[],excludedLessons=[];
const dictionaryRequired=process.env.QA_DICTIONARY_REQUIRED==='true';
for(const course of ["j277","h446"]){
  const base=path.join("lessons",course);
  for(const dir of fs.readdirSync(base,{withFileTypes:true})){
    if(!dir.isDirectory()||!/^lesson-\d{3}$/.test(dir.name))continue;
    const id=dir.name.slice(-3);
    if((course==="j277"&&id==="113")||(course==="h446"&&["036","037"].includes(id))){
      excludedLessons.push({course,id,reason:course==="h446"?"Standalone guided A3 mind-map presentation":"Separate standalone interface"});continue;
    }
    if(!fs.existsSync(path.join(base,dir.name,"index.html")))continue;
    lessons.push({course,id});
  }
}
lessons.sort((a,b)=>(a.course+a.id).localeCompare(b.course+b.id));
const assigned=lessons.filter((_,i)=>i%SHARDS===SHARD);
const views=[{name:"TV",width:1920,height:1080},{name:"phone",width:390,height:844}];
const failures=[],watches=[],totals={screens:0,withPreview:0,previewMarked:0,
  sharedKeywordMarks:0,sharedCommandMarks:0,authoredMarks:0};
function fail(course,id,view,check,detail){const item={course,id,view,check,detail};failures.push(item);console.log("MARKER_FAIL "+JSON.stringify(item))}
(async()=>{
 const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 try{
  for(const view of views){
   const ctx=await browser.newContext({viewport:{width:view.width,height:view.height},isMobile:view.name==="phone",hasTouch:view.name==="phone"});
   const page=await ctx.newPage();
   for(const {course,id} of assigned){
    const errors=[];const onError=e=>errors.push(String(e));page.on("pageerror",onError);
    try{
     await page.goto(ORIGIN+"/lessons/"+course+"/lesson-"+id+"/index.html",
       {waitUntil:"domcontentloaded",timeout:25000});
     await page.waitForFunction(()=>document.documentElement.hasAttribute("data-rhsc-marker-ready")
       && !!document.querySelector('link[href*="keyword-highlighter.css"]'),null,{timeout:18000});
     await page.waitForFunction(()=>[...document.styleSheets].some(x=>x.href?.includes("keyword-highlighter.css")),null,{timeout:10000});
     if(dictionaryRequired)await page.waitForFunction(()=>document.documentElement.dataset.rhscCommandDictionary==="ready"&&document.documentElement.dataset.rhscSubjectDictionary==="ready",null,{timeout:12000});
     const a=await page.evaluate(()=>{
      const inspect=nodes=>[...nodes].map(el=>({
       text:el.textContent.trim().slice(0,60),
       image:getComputedStyle(el).backgroundImage,
       fill:getComputedStyle(el).backgroundColor,
       width:Math.round(el.getBoundingClientRect().width)
      }));
      const overview=document.querySelector("#overview");
      const manual=!!overview?.querySelector("mark.rhsc-keyword");
      const preview=inspect(overview?.querySelectorAll(".rhsc-preview-term")||[]);
      const keywords=inspect(document.querySelectorAll("mark.rhsc-shared-keyword:not(.rhsc-page-repeat)"));
      const commands=inspect(document.querySelectorAll("mark.rhsc-shared-command:not(.rhsc-page-repeat)"));
      const authored=inspect(document.querySelectorAll("mark.rhsc-keyword"));
      return {ready:document.documentElement.getAttribute("data-rhsc-marker-ready"),
       preview,keywords,commands,authored,manual,
       width:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth};
     });
     totals.screens++;totals.withPreview+=+(a.preview.length>0);
     totals.previewMarked+=+(a.preview.some(m=>m.image!=="none"));
     totals.sharedKeywordMarks+=a.keywords.length;
     totals.sharedCommandMarks+=a.commands.length;
     totals.authoredMarks+=a.authored.length;
     const all=[...a.keywords,...a.commands];
     if(a.ready!=="20261026")fail(course,id,view.name,"shared marker module initialized",a.ready);
     if(all.some(m=>!m.image||m.image==="none"))
       fail(course,id,view.name,"shared highlights use pen stroke",all.filter(m=>m.image==="none").slice(0,3));
     if(all.some(m=>m.fill!=="rgba(0, 0, 0, 0)"&&m.fill!=="transparent"))
       fail(course,id,view.name,"no solid yellow rectangle",all.filter(m=>m.fill!=="rgba(0, 0, 0, 0)"&&m.fill!=="transparent").slice(0,3));
     if(a.preview.length&&!a.manual&&!a.preview.every(m=>m.image!=="none"))
       fail(course,id,view.name,"overview vocabulary chips have marker",a.preview.filter(m=>m.image==="none").slice(0,3));
     if(a.width>a.viewport+5)
       watches.push({course,id,view:view.name,check:"document overflow (possibly unrelated)",excess:a.width-a.viewport});

     // The shared page marker is now visible-screen scoped. Check actual
     // computed colours and duplicate suppression, not just presence of marks.
     const checkScreen=async(label)=>{
       await page.waitForFunction(()=>document.documentElement.hasAttribute("data-rhsc-page-markers"),null,{timeout:10000});
       await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
       const result=await page.evaluate(()=>{
         const active=document.querySelector("section.page.active");
         const selectors="mark.rhsc-keyword,mark.rhsc-shared-keyword,mark.rhsc-shared-command,mark.j277-sm-command,mark.h446-youdo-command,mark.rhs-j277-command,mark.rhsc-policy-command";
         const command="mark.rhsc-shared-command,mark.j277-sm-command,mark.h446-youdo-command,mark.rhs-j277-command,mark.rhsc-policy-command";
         const seen=new Set(),duplicates=[],wrong=[],missingDefinitions=[],visibleCommands=[];
         const dictionaryReady=document.documentElement.dataset.rhscCommandDictionary==="ready";
         const marks=[...(active?.querySelectorAll(selectors)||[])].filter(m=>m.getClientRects().length&&!m.closest('[hidden],[aria-hidden="true"],svg,pre,code'));
         let blue=0,yellow=0;
         for(const m of marks){
           const style=getComputedStyle(m),image=style.backgroundImage;
           if(image==="none"||m.classList.contains("rhsc-page-repeat"))continue;
           const isCommand=m.matches(command),key=(isCommand?"C:"+(m.dataset.rhscCommandScope||"unscoped")+":":"K:")+m.textContent.trim().toLowerCase().replace(/\s+/g," ");
           if(seen.has(key))duplicates.push(key);seen.add(key);
           if(isCommand){blue++;visibleCommands.push(m.textContent.trim().toLowerCase());if(dictionaryReady&&!m.title)missingDefinitions.push(m.textContent);if(!/99CEF5/i.test(image))wrong.push({text:m.textContent,expected:"blue",image:image.slice(0,150)});}
           else{yellow++;if(!/FFF44F|FFF557|FFF14B/i.test(image))wrong.push({text:m.textContent,expected:"yellow",image:image.slice(0,150)});}
         }
         return {phase:active?.id,duplicates,wrong,blue,yellow,missingDefinitions,visibleCommands};
       });
       if(dictionaryRequired&&result.missingDefinitions.length)fail(course,id,view.name,label+" command definition missing",result.missingDefinitions.slice(0,5));
       if(dictionaryRequired&&result.visibleCommands.some(w=>["test","sort"].includes(w)))fail(course,id,view.name,label+" disabled command highlighted",result.visibleCommands);
       if(result.phase!==label)fail(course,id,view.name,label+" phase navigation",result.phase);
       if(result.duplicates.length)fail(course,id,view.name,label+" repeated visible brush",result.duplicates.slice(0,5));
       if(result.wrong.length)fail(course,id,view.name,label+" brush colour",result.wrong.slice(0,5));
       if(["do-now","exit"].includes(label)&&(result.blue||result.yellow))fail(course,id,view.name,label+" must be plain",result);
       if(label==="you-do"&&result.yellow)fail(course,id,view.name,"You Do vocabulary must be plain",result);
       if(["overview","new-learning","vocabulary"].includes(label)&&result.blue)fail(course,id,view.name,label+" must not show commands",result);
       return result;
     };
     await checkScreen("do-now");
     if((course==="j277"&&["001","002","040","056"].includes(id))||(course==="h446"&&["001","045","243"].includes(id))){
       for(const phase of ["overview","new-learning","i-do","we-do","you-do","vocabulary","exit"]){
         const navigated=await page.evaluate(id=>{const b=document.querySelector('button[data-page="'+id+'"]');if(!b)return false;b.click();return true},phase);
         if(navigated)await checkScreen(phase);
       }
     }

     if(dictionaryRequired&&course==="j277"&&id==="001"){
       await page.evaluate(()=>{
         const host=document.querySelector("#you-do"),nav=document.querySelector('button[data-page="you-do"]');
         nav.click();
         const fixture=document.createElement("article");fixture.id="qa-illustrated-question";
         fixture.innerHTML='<p class="rhs-flow-task">Show the binary value. Show your working.</p><p class="rhs-trace-task">Show the binary value. Calculate the binary value.</p><svg xmlns="http://www.w3.org/2000/svg" width="100" height="30"><text x="0" y="20">Show binary</text></svg><pre><code>Show binary</code></pre><p class="rhs-graphic-answer">Explain binary.</p>';
         host.appendChild(fixture);
       });
       await page.waitForFunction(()=>document.querySelector("#qa-illustrated-question .rhs-flow-task mark.rhsc-shared-command"),null,{timeout:8000});
       const fixture=await page.evaluate(()=>{
         const f=document.querySelector("#qa-illustrated-question");
         return {flow:[...f.querySelectorAll(".rhs-flow-task mark.rhsc-shared-command")].map(m=>m.textContent),trace:[...f.querySelectorAll(".rhs-trace-task mark.rhsc-shared-command")].map(m=>m.textContent),excluded:f.querySelectorAll("svg mark,pre mark,.rhs-graphic-answer mark,mark.rhsc-shared-keyword").length};
       });
       if(fixture.flow.filter(w=>w.toLowerCase()==="show").length!==1||!fixture.trace.some(w=>w.toLowerCase()==="calculate")||!fixture.trace.some(w=>w.toLowerCase()==="show")||fixture.excluded)fail(course,id,view.name,"illustrated question prompt fixture",fixture);
       await page.evaluate(()=>document.querySelector("#qa-illustrated-question")?.remove());
     }
     if(errors.length)fail(course,id,view.name,"no browser JavaScript errors",errors.slice(0,3));
    }catch(e){fail(course,id,view.name,"audit completed",String(e).slice(0,350));}
    finally{page.off("pageerror",onError);}
   }
   await ctx.close();
  }
 }finally{await browser.close();}
 const summary={lessons:assigned.length,excludedLessons,dictionaryRequired,views:views.map(x=>x.name),...totals,
  failures:failures.length,warnings:watches.length,failed:failures,review:watches};
 console.log("MARKER_AUDIT_SUMMARY "+JSON.stringify({...summary,failed:failures.slice(0,15),review:watches.slice(0,10)}));
 if(process.env.QA_REPORT){fs.mkdirSync("qa-output",{recursive:true});
  fs.writeFileSync(process.env.QA_REPORT,JSON.stringify(summary,null,2));}
 if(failures.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});