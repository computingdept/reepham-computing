'use strict';
const {chromium}=require('playwright');
const origin=process.env.QA_ORIGIN||'http://127.0.0.1:8765';
const sections=['1-1','1-2','1-3','1-4','1-5','1-6','2-1','2-2','2-3','2-4','2-5'];
const views=[['classroom TV',1920,1080],['phone',390,844]];
// Approved 27 October 2026 interface: Synergy palette by default;
// the classic option is explicitly selected with theme=classic.
let checks=0;
const failures=[];
function assert(ok,label,detail){checks++;if(!ok){const fail={label,detail};failures.push(fail);console.error('J277_MCQ_FAIL '+JSON.stringify(fail));}}
// Check the current shared navigation on direct legacy practice routes.
async function checkPracticeTools(page,view,course,id){
 const header=page.locator('header.practice-nav');
 await header.locator('.rhsc-site-nav-back').waitFor({state:'visible',timeout:9000});
 await header.locator('.rhsc-practice-topics').waitFor({state:'visible',timeout:9000});
 assert(await header.locator('.rhsc-site-nav-home').isVisible(),view+' '+course+' '+id+' Home control');
 assert(await header.locator('.rhsc-site-nav-back').isVisible(),view+' '+course+' '+id+' Hub back control');
 assert(await header.locator('.rhsc-practice-topics').isVisible(),view+' '+course+' '+id+' Topics control');
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  for(const [view,width,height] of views){
   const context=await browser.newContext({viewport:{width,height},isMobile:view==='phone',hasTouch:view==='phone'});
   const page=await context.newPage();
   // Current approved Guide/Practice workspace replaces the retired paper tiles.
   for(const course of ['j277','h446']){
    try{await require('./current-revision-workspace.cjs').checkCurrentRevision(page,origin,course,width);assert(true,view+' '+course+' current Revision workspace')}
    catch(e){assert(false,view+' '+course+' current Revision workspace',String(e).slice(0,700))}
   }
   // The older standalone skill routes still have direct links and their
   // question-bank, mastery and feedback regressions remain below.
   for(const id of sections){
    const errors=[],onerror=e=>errors.push(String(e));page.on('pageerror',onerror);
    const url=origin+'/revision/j277/section-'+id+'/index.html';
    try{
     const resp=await page.goto(url,{waitUntil:'networkidle',timeout:25000});
     assert(resp?.status()===200,view+' '+id+' HTTP 200',resp?.status());
     if(id==='1-1')await checkPracticeTools(page,view,'J277',id);
     const expectedCount={'1-1':5,'1-2':15,'1-3':7,'1-4':3,'1-5':3,'1-6':3,'2-1':11,'2-2':15,'2-3':4,'2-4':2,'2-5':2}[id];
     assert((await page.locator('#topic-grid .topic').count())===expectedCount,view+' '+id+' small skills');
     const bank=await page.evaluate(()=>({skills:SKILLS.map(s=>({id:s.id,title:s.title,count:s.questions.length,valid:s.questions.every(q=>q.options.length===4&&q.options.includes(q.answer)&&new Set(q.options).size===4)})),section:J277_SECTION.code,links:SKILLS.map(s=>({id:s.id,mapped:!!window.J277_RESOURCE_INDEX.skills[s.id],lessons:window.J277_RESOURCE_INDEX.skills[s.id]?.lessons||[],guide:window.J277_RESOURCE_INDEX.pageLabel(s.id)}))}));
     assert(bank.section===id.replace('-','.'),view+' '+id+' correct section',bank.section);
     assert(bank.skills.every(s=>s.count===10&&s.valid),view+' '+id+' original question bank',bank.skills);
     assert(bank.links.every(r=>r.mapped&&r.lessons.length&&r.guide.includes('page ')),view+' '+id+' central lesson and guide mapping',bank.links);
     // New shared directory: OCR sub-specification groups and mastered-score progress.
     await page.waitForFunction(()=>!!document.querySelector('.rhsc-progress-summary:not([hidden])'));
     const common=await page.evaluate(()=>({enhanced:document.documentElement.classList.contains('rhsc-revision-ui'),progress:document.querySelector('.rhsc-progress-summary')?.innerText,groups:document.querySelectorAll('#topic-grid > .topic.rhsc-spec-first').length,continuous:document.getElementById('topic-grid')?.classList.contains('rhsc-continuous'),assets:[...document.styleSheets].some(s=>s.href?.includes('/revision/shared/revision-ui.css')),next:document.querySelector('#next')?.parentElement?.className}));
     assert(common.enhanced&&common.assets&&common.next==='feedback-next',view+' '+id+' shared UI loaded',common);
     assert(common.progress?.includes('skills mastered'),view+' '+id+' progress summary',common);
     if(expectedCount>3)assert(common.groups>=2&&common.continuous,view+' '+id+' continuous grid with specification boundaries',common);
     if(id==='2-1'){
      await page.goto(url+'#2.1/21-flowchart-reading',{waitUntil:'networkidle'});
      await page.waitForFunction(()=>!document.getElementById('quiz').hidden&&document.querySelector('#figure .rhsc-flowchart-figure img')?.naturalWidth>0);
      const diagram=await page.evaluate(()=>{
        const img=document.querySelector('#figure .rhsc-flowchart-figure img'),fig=document.querySelector('#figure figcaption');
        const width=img?.getBoundingClientRect().width||0;
        return {src:img?.getAttribute('src'),alt:img?.alt,loaded:img?.naturalWidth>0,caption:fig?.textContent,width,availableWidth:document.documentElement.clientWidth,guide:window.J277_RESOURCE_INDEX.guideLink('21-flowchart-reading')};
      });
      assert(diagram.loaded&&diagram.src?.endsWith('.svg')&&diagram.alt&&diagram.guide?.endsWith('#page=16')&&diagram.width<=diagram.availableWidth,
        view+' J277 complete flowchart loaded, accessible and guide-linked',diagram);
      await page.goto(url,{waitUntil:'networkidle'});
     }
     const first=bank.skills[0].id;
     await page.locator('#topic-grid .topic button').first().click();
     await page.waitForFunction(()=>!document.getElementById('quiz').hidden);
     assert(await page.locator('#counter').innerText()==='Question 1 of 5',view+' '+id+' five-question attempt');
     const firstPrompts=[];
     for(let i=0;i<5;i++){
      const before=await page.evaluate(()=>({prompt:document.getElementById('prompt').textContent,answer:SKILLS.flatMap(s=>s.questions).find(q=>q.prompt===document.getElementById('prompt').textContent)?.answer,disabled:document.getElementById('check').disabled}));
      firstPrompts.push(before.prompt);
      assert(before.disabled,view+' '+id+' '+i+' no empty answers');
      await page.locator('input[name=answer]').evaluateAll((inputs,a)=>inputs.find(e=>e.value===a)?.closest('label')?.click(),before.answer);
      await page.locator('#check').click();
      assert(!(await page.locator('#feedback').isHidden()),view+' '+id+' '+i+' explanation revealed');
      if(i===0){
       const feedbackOrder=await page.evaluate(()=>{
        const f=document.getElementById('feedback').getBoundingClientRect();
        const n=document.getElementById('next').getBoundingClientRect();
        return {feedbackBottom:f.bottom,nextTop:n.top,below:n.top>=f.bottom-2};
       });
       if(view==='phone')assert(feedbackOrder.below,view+' '+id+' explanation before Next',feedbackOrder);
      }
      await page.locator('#next').click();
     }
     assert(await page.locator('#score').innerText()==='100%',view+' '+id+' perfect results');
     const persisted=await page.evaluate(()=>JSON.stringify(localStorage));
     assert(persisted.includes(first),view+' '+id+' saves local progress');
     await page.locator('#retry').click();
     const nextPrompt=await page.locator('#prompt').innerText();
     assert(!firstPrompts.includes(nextPrompt),view+' '+id+' retry changes question set',nextPrompt);
     const over=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
     assert(over<=5,view+' '+id+' fits viewport',over);
     await page.goto(url,{waitUntil:'networkidle'});
     const state=await page.locator('#topic-grid .topic .status').first().innerText();
     assert(state.includes('Mastered')&&state.includes('Best 100%'),view+' '+id+' best-score mastery after reload',state);
     // Verify low-score feedback: centralized lesson, model example and guide-page references.
     await page.locator('#topic-grid .topic button').first().click();
     await page.waitForFunction(()=>!document.getElementById('quiz').hidden&&document.getElementById('prompt').textContent.length>5);
     for(let i=0;i<5;i++){
      const target=await page.evaluate(()=>{
       const prompt=document.getElementById('prompt').textContent;
       const q=SKILLS.flatMap(s=>s.questions).find(q=>q.prompt===prompt);
       return q.options.find(v=>v!==q.answer);
      });
      await page.locator('input[name=answer]').evaluateAll((inputs,v)=>inputs.find(e=>e.value===v)?.closest('label')?.click(),target);
      await page.locator('#check').click();
      await page.locator('#next').click();
     }
     assert(await page.locator('#score').innerText()==='0%',view+' '+id+' below-mastery score');
     assert((await page.locator('#support a[href*="/lessons/j277/"]').count())>=2,view+' '+id+' targeted classroom and I Do links');
     const guideNote=await page.locator('#support').innerText();
     const pageMapped=await page.evaluate(()=>window.J277_RESOURCE_INDEX.pageLabel(SKILLS[0].id));
     assert(guideNote.includes(pageMapped),view+' '+id+' centrally mapped guide page',guideNote);
     const guideLinks=await page.locator('#support a[href*="/guides/"]').evaluateAll(anchors=>anchors.map(a=>a.getAttribute('href')));
     const exactGuide=await page.evaluate(()=>window.J277_RESOURCE_INDEX.guideLink(SKILLS[0].id));
     assert(guideLinks.length===1&&guideLinks[0]===exactGuide,
       view+' '+id+' published PDF link matches centralized page and edition',{guideLinks,exactGuide});
     const guideResponse=await page.request.head(new URL(exactGuide,origin).href);
     assert([200,206].includes(guideResponse.status())&&(guideResponse.headers()['content-type']||'').includes('pdf'),
       view+' '+id+' linked PDF responds as a PDF',{status:guideResponse.status(),type:guideResponse.headers()['content-type']});
     assert(!errors.length,view+' '+id+' no JavaScript errors',errors);
     console.log('J277_MCQ_SURVEY '+JSON.stringify({view,id,bankQuestions:bank.skills.reduce((n,x)=>n+x.count,0),screens:'directory quiz feedback results retry reload',mastery:state,overflow:over}));
    }catch(e){assert(false,view+' '+id+' browser exception',String(e).slice(0,400))}
    finally{page.off('pageerror',onerror);}
   }
   const h446Sections=['1-1','1-2','1-3','1-4','1-5','2-1','2-2-1','2-2-2','2-3'];
   for(const id of h446Sections){
    const errors=[],onerror=e=>errors.push(String(e));
    page.on('pageerror',onerror);
    const url=origin+'/revision/h446/section-'+id+'/index.html';
    try{
      const resp=await page.goto(url,{waitUntil:'networkidle',timeout:25000});
      assert(resp?.status()===200,view+' H446 '+id+' HTTP 200',resp?.status());
      if(id==='1-1'||id==='1-4')await checkPracticeTools(page,view,'H446',id);
      await page.waitForFunction(()=>document.querySelector('.rhsc-progress-summary:not([hidden])'));
      const before=await page.evaluate(()=>({
        topics:document.querySelectorAll('#topic-grid .topic').length,
        shared:document.documentElement.classList.contains('rhsc-revision-ui'),
        assets:[...document.styleSheets].some(s=>s.href?.includes('/revision/shared/revision-ui.css')),
        nextSlot:document.getElementById('next')?.parentElement?.className,
        progress:document.querySelector('.rhsc-progress-summary')?.innerText
      }));
      assert(before.topics>0&&before.shared&&before.assets&&before.nextSlot==='feedback-next',view+' H446 '+id+' shared design intact',before);
      await page.locator('#topic-grid .topic button').first().click();
      await page.waitForFunction(()=>!document.getElementById('quiz').hidden);
      assert((await page.locator('#counter').innerText()).includes('Question 1'),view+' H446 '+id+' quiz entry');
      const radios=page.locator('input[name=answer]');
      if(await radios.count()){
        await radios.first().check();
        await page.locator('#check').click();
        assert(!(await page.locator('#feedback').isHidden()),view+' H446 '+id+' feedback works');
        if(view==='phone'){
         const seq=await page.evaluate(()=>{const f=document.getElementById('feedback').getBoundingClientRect(),n=document.getElementById('next').getBoundingClientRect();return {feedbackBottom:f.bottom,nextTop:n.top,ok:n.top>=f.bottom-2};});
         assert(seq.ok,view+' H446 '+id+' feedback before Next',seq);
        }
        await page.locator('#next').click();
        assert((await page.locator('#counter').innerText()).includes('Question 2'),view+' H446 '+id+' advances');
      }
      // Representative failed attempts for both A Level papers, independent of
      // the broader question-bank regression. Check the feedback actually points
      // to the original class lesson, worked example and stable mapped PDF page.
      if(id==='1-1'||id==='2-1'){
        await page.goto(url,{waitUntil:'networkidle'});
        await page.waitForFunction(()=>!!document.querySelector('.rhsc-progress-summary:not([hidden])'));
        await page.locator('#topic-grid .topic button').first().click();
        await page.waitForFunction(()=>!document.getElementById('quiz').hidden);
        for(let questionNumber=0;questionNumber<5;questionNumber++){
          const wrong=await page.evaluate(()=>{
            const prompt=document.getElementById('prompt').textContent;
            const question=SKILLS.flatMap(s=>s.questions).find(q=>q.prompt===prompt);
            if(!question)throw Error('Unmapped question: '+prompt);
            return question.options.find(v=>v!==question.answer);
          });
          await page.locator('input[name=answer]').evaluateAll((inputs,wrong)=>{
            const input=inputs.find(x=>x.value===wrong);
            if(!input)throw Error('Incorrect answer option missing');
            input.closest('label').click();
          },wrong);
          await page.locator('#check').click();
          await page.locator('#next').click();
        }
        assert((await page.locator('#score').innerText())==='0%',
          view+' H446 '+id+' unsuccessful attempt scored accurately');
        const support=await page.locator('#support a').evaluateAll(nodes=>nodes.map(n=>({label:n.textContent.trim(),href:n.getAttribute('href')})));
        assert(support.some(x=>x.href?.includes('/lessons/h446/')&&x.href?.includes('#new-learning'))&&
               support.some(x=>x.href?.includes('/lessons/h446/')&&x.href?.includes('#i-do')),
          view+' H446 '+id+' below-80% original lesson and worked example',support);
        const expected=await page.evaluate(()=>{
          const skill=SKILLS[0];
          return location.pathname.includes('/section-2-')?RHSC_GUIDE_LINKS.paper2(skill.page,skill.id):RHSC_GUIDE_LINKS.paper1(skill.page,skill.id);
        });
        const guide=support.find(x=>x.href?.includes('/guides/')&&x.href?.includes('.pdf'));
        assert(!!guide&&new URL(guide.href,origin).href===new URL(expected,origin).href,
          view+' H446 '+id+' exact stable PDF destination',{guide:guide?.href,expected});
        const pdfReply=guide?await page.request.head(new URL(guide.href,origin).href):null;
        assert(pdfReply?.status()===200&&(pdfReply.headers()['content-type']||'').includes('pdf'),
          view+' H446 '+id+' mapped PDF opens',{status:pdfReply?.status()});
        const stored=await page.evaluate(()=>JSON.stringify(localStorage));
        assert(stored.includes('11-components')||stored.includes('21-'),
          view+' H446 '+id+' saved its 0% attempt');
      }
      assert(!errors.length,view+' H446 '+id+' no JavaScript errors',errors);
      console.log('SHARED_H446_SURVEY '+JSON.stringify({view,id,topics:before.topics}));
    }catch(e){assert(false,view+' H446 '+id+' browser exception',String(e).slice(0,400))}
    finally{page.off('pageerror',onerror);}
   }
   await context.close();
  }
 }finally{await browser.close();}
 console.log('J277_MCQ_SUMMARY '+JSON.stringify({sections:sections.length,views:views.length,checks,failures:failures.length,details:failures}));
 if(failures.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
