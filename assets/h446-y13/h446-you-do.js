/* H446 You Do phase module. Opt-in; no global navigation or other phases. */
(function(){
  'use strict';
  // Optimize the complete ordered set, not just the next page.
  // Fewer screens first; then fewer isolated questions; then larger earlier
  // groups. A four-question set therefore prefers 4, then 2+2, then 3+1.
  // Only measured, fitting multi-question screens are eligible.
  function selectGroups(count, fits, narrow){
    if(narrow)return Array.from({length:count},(_,i)=>({start:i,end:i+1}));
    const best=Array(count+1);
    best[count]={groups:[],singles:0};
    for(let start=count-1;start>=0;start--){
      let choice=null;
      for(let size=Math.min(4,count-start);size>=1;size--){
        if(size>1&&!fits(start,size))continue;
        const rest=best[start+size];
        const candidate={groups:[{start,end:start+size},...rest.groups],singles:rest.singles+(size===1?1:0)};
        if(!choice||candidate.groups.length<choice.groups.length||
          (candidate.groups.length===choice.groups.length&&candidate.singles<choice.singles))choice=candidate;
        // A single fitting screen is already optimal for this suffix.
        if(choice.groups.length===1)break;
      }
      best[start]=choice;
    }
    return best[0].groups;
  }
  // Shared screen-fit test: use the actual scrollable boxes, not a second
  // arbitrary gap inside a card. Both courses use this same tolerance.
  function boxesFit(boxes){
    return Array.from(boxes).every(box=>box&&box.clientHeight>0&&box.clientWidth>0&&
      box.scrollHeight<=box.clientHeight+4&&box.scrollWidth<=box.clientWidth+4);
  }
  // Shared pure grouping policy; course-specific controllers keep their own DOM.
  function commandRanges(plain,explicit){
    const command='Analyse|Annotate|Assess|Calculate|Compare|Complete|Construct|Convert|Define|Describe|Design|Determine|Discuss|Draw|Evaluate|Explain|Give|Identify|Illustrate|Justify|Label|List|Name|Outline|Predict|Recommend|Show|Simplify|Sketch|State|Suggest|Trace|Write|Perform|Normalise|Select|Tick|Order|Solve|Add|Modify|Correct|Use';
    const pattern=new RegExp('(?:^|[.!?;]\\s+|\\([a-zivx0-9]+\\)\\s*|\\b(?:and|then)\\s+)('+command+')\\b','gi');
    const matches=[];
    if(explicit){
      for(const word of explicit.split('|').map(s=>s.trim()).filter(s=>/^[a-z]+(?: [a-z]+)*$/i.test(s))){
        const m=new RegExp('\\b'+word+'\\b','i').exec(plain);
        if(m)matches.push({start:m.index,length:m[0].length});
      }
    }else{
      for(const m of plain.matchAll(pattern)){
        const start=m.index+m[0].length-m[1].length;
        const prefix=m[0].slice(0,-m[1].length);
        if(/^(?:and|then)\s+/i.test(prefix)&&(!matches.length||/^(?:add|use|order|select|design)$/i.test(m[1])))continue;
        matches.push({start,length:m[1].length});
      }
    }
    return matches;
  }
  // Only split explicitly credited prose when the sum matches the question's
  // published total. Never infer marks from punctuation or level-based schemes.
  function creditedPoints(value,total){
    if(!Number.isInteger(total)||total<1)return null;
    let source=String(value??'').trim();
    if(/\r|\n/.test(source))return null;
    const prefix=source.match(/^\[(\d+)\]\s+/);
    if(prefix){
      if(Number(prefix[1])!==total)return null;
      source=source.slice(prefix[0].length);
    }
    const points=[];let previous=0;
    for(const match of source.matchAll(/\s+\[([1-9]\d*)\](?=\s|[;,.!?]|$)/g)){
      const chunk=source.slice(previous,match.index).trim();
      const label=points.length?chunk.replace(/^[;,.!?]\s*/, ''):chunk;
      if(!label||/\[\d+\]/.test(label))return null;
      points.push({text:label,marks:Number(match[1])});
      previous=match.index+match[0].length;
    }
    const tail=source.slice(previous).trim();
    if(tail&&!/^[.!?;]$/.test(tail))return null;
    if(points.length<2||points.reduce((sum,p)=>sum+p.marks,0)!==total)return null;
    // Compact ordered lists (e.g. traversal nodes, binary digits) are not prose.
    if(points.every(p=>/^[\w-]+$/.test(p.text)))return null;
    return points;
  }
  function creditedMarkup(value,total){
    const points=creditedPoints(value,total);
    if(!points)return null;
    const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    return '<ul class="rhs-credited-points">'+points.map(p=>
      '<li><span class="rhs-credited-text">'+esc(p.text)+'</span><span class="rhs-credited-mark">['+p.marks+']</span></li>').join('')+'</ul>';
  }
  window.RHSYouDoLayout=Object.freeze({selectGroups,commandRanges,boxesFit,creditedPoints,creditedMarkup});
  if(!/^\/lessons\/h446\/lesson-\d{3}(?:\/|\.html|$)/i.test(location.pathname))return;
  const root=document.querySelector('#you-do[data-h446-two-page-pilot="true"]');
  if(!root)return;
  const year12=root.dataset.h446Y12Shared==='true';
  const legacy=year12&&root.dataset.h446Y12Legacy==='true';
  // Authored command metadata is authoritative. No guessing from ordinary verbs.
  function markQuestion(heading){
    const explicit=heading.dataset.h446Commands;
    const plain=heading.textContent;
    const matches=commandRanges(plain,explicit);
    // Prevent the legacy shared highlighter from adding misleading commands.
    heading.setAttribute('data-rhsc-command-ready','true');
    const walk=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);
    const nodes=[];let node,offset=0;
    while((node=walk.nextNode())){
      const start=offset;offset+=node.nodeValue.length;
      if(!node.parentElement.closest('mark,pre,code,svg,math,script,style'))nodes.push({node,start,end:offset});
    }
    for(const item of nodes){
      const node=item.node;
      const ranges=matches.filter(m=>m.start>=item.start&&m.start+m.length<=item.end)
        .map(m=>({start:m.start-item.start,length:m.length}));
      ranges.sort((a,b)=>b.start-a.start);
      for(const range of ranges){
        const part=node.splitText(range.start);
        part.splitText(range.length);
        const mark=document.createElement('mark');
        mark.className='h446-youdo-command';
        mark.textContent=part.nodeValue;
        part.replaceWith(mark);
      }
    }
  }
  root.querySelectorAll('.youdo-question-prompt').forEach(prompt=>{
    const heading=prompt.querySelector('.rhs-y13-task,.y13-rhs-task')||(year12?prompt.querySelector(legacy?'h2,h3':'h2'):null);
    if(year12&&heading)heading.classList.add('rhs-y13-task');
    if(legacy){
      prompt.querySelectorAll('.question-text').forEach(block=>{
        const parts=block.matches('p')?[block]:[...block.querySelectorAll('p,li')];
        parts.forEach(part=>{if(!part.closest('pre,figure,table,svg')&&!part.querySelector('mark')){part.classList.add('h446-legacy-task');markQuestion(part);}});
      });
    }
    if(!heading)return;
    for(const child of [...prompt.children]){
      if(child.matches('.rhs-y13-context-title,.rhs-y13-context,.rhs-y13-code,.y13-rhs-brief,.y13-rhs-context,.y13-rhs-illustration-question')){
        prompt.insertBefore(child,heading);
      }
    }
    markQuestion(heading);
  });

  // Format explicitly credited, plain-text model answers only. The mark
  // total may live in the answer heading or the question heading/phase tag.
  // Keep authored rich markup, code, tables, compact lists and unverified
  // allocations intact. This is presentation only.
  root.querySelectorAll('.youdo-solution').forEach(solution=>{
    const question=solution.closest('.youdo-question');
    if(!question||question.closest('.j277-code-first,.j277-assessment-panel'))return;
    const header=solution.querySelector(':scope > strong:first-child');
    const prompt=question.querySelector('.youdo-question-prompt');
    const heading=prompt?.querySelector('.rhs-y13-task,.y13-rhs-task,h2,h3');
    const tag=prompt?.querySelector('.phase-tag');
    const answerTotal=header?.textContent.match(/\b(\d+)\s*marks?\b/i);
    const headingTotal=heading?.textContent.trim().match(/\[(\d+)(?:\s+marks?)?\]\s*[.!?]?$/i);
    const tagTotal=tag?.textContent.match(/\b(\d+)\s*marks?\b/i);
    const totals=[answerTotal,headingTotal,tagTotal].filter(Boolean).map(m=>Number(m[1]));
    if(!totals.length||totals.some(n=>n!==totals[0]))return;
    const paragraphs=solution.querySelectorAll(':scope > p');
    if(paragraphs.length!==1||paragraphs[0].children.length||
       paragraphs[0].matches('.arithmetic,.solution-code,.answer-working')||
       solution.querySelector('pre,code,table,svg,img,figure,ul,ol'))return;
    const markup=creditedMarkup(paragraphs[0].textContent,totals[0]);
    if(!markup)return;
    paragraphs[0].insertAdjacentHTML('beforebegin',markup);
    paragraphs[0].remove();
  });

  // Only shared exam decks are affected. Retain the previously approved
  // compact linked-list and ERD/readability pilots exactly as authored.
  if(root.dataset.h446CompactAnswer!=='true'&&root.dataset.h446ReadabilityPilot!=='true'){
    root.querySelectorAll('.youdo-question').forEach(q=>{
      const prompt=q.querySelector('.youdo-question-prompt');
      const answer=q.querySelector('.youdo-solution');
      if(!prompt||!answer)return;
      const visual='svg,img,table';
      const code='pre:not(.arithmetic)';
      const qVisual=!!prompt.querySelector(visual);
      const aVisual=!!answer.querySelector(visual);
      const qCode=!!prompt.querySelector(code);
      const aCode=!!answer.querySelector(code);
      q.classList.toggle('h446-specialist-visual-question',qVisual);
      q.classList.toggle('h446-specialist-visual-answer',aVisual);
      q.classList.toggle('h446-specialist-question',qVisual||qCode);
      q.classList.toggle('h446-specialist-answer',qVisual||aVisual||qCode||aCode);
    });
  }

  // Existing teacher opt-in previews now read the central question model by default.
  // central-question=0 is an isolated comparison path; normal routes are unchanged.
  // Deliberately restricted to the verified preview cards in lessons 181, 182 and 185.
  // Match the complete prompt, ID and marks before touching either answer.
  // Normal classroom delivery and specialist layouts are unchanged.
  if(/^\/lessons\/h446\/lesson-(181|182|185)\/(?:index\.html)?$/.test(location.pathname)&&
     new URLSearchParams(location.search).get("student-answer")==="1"){
    (async()=>{
      const renderer=await import("/assets/rhs-youdo/student-answer-pilot.mjs?v=20261216-student-pilot2");
      const response=await fetch("/data/exam-questions/h446-rhs-practice-drafts.csv",{cache:"no-store"});
      if(!response.ok)throw Error("Student answer bank unavailable");
      const bankText=await response.text(),bank=renderer.parseBank(bankText);
      let centralStudent=null;
      if(new URLSearchParams(location.search).get("central-question")!=="0"){
        const central=await import("/data/database/central-specialist-preview.mjs");
        const lesson=location.pathname.match(/lesson-(181|182|185)\//)[1];
        centralStudent=await central.openSpecialistPreview(bankText,"H446",lesson);
      }
      const cards=[...root.querySelectorAll('.youdo-question[data-rhs-bank-id]')];
      const tablePilot=/lesson-185\//.test(location.pathname);
      const tracePilot=/lesson-182\//.test(location.pathname);
      const expected=new Map(tracePilot?[["RHS-H446-325",5]]:tablePilot?[["RHS-H446-044",5]]:[["RHS-H446-324",2],["RHS-H446-224",3]]);
      if(cards.length!==expected.size||new Set(cards.map(c=>c.dataset.rhsBankId)).size!==expected.size)throw Error("Unexpected pilot cards");
      const normalize=s=>String(s).replace(/\s+/g," ").trim();
      const plans=cards.map(card=>{
        const id=card.dataset.rhsBankId,marks=expected.get(id),record=bank.get(id);
        if(!marks)throw Error("Unexpected student answer ID");
        const model=renderer.selectModel(record,id,marks,tracePilot?"requires_original_recursion_trace_grid":tablePilot?"requires_original_table_layout_and_projector_review":null);
        const prompt=card.querySelector(".youdo-question-prompt");
        const solution=card.querySelector(".youdo-solution");
        const heading=solution?.querySelector(":scope > strong");
        const answer=solution?.querySelector(":scope > p.rhs-y13-answer");
        const marking=solution?.querySelector(":scope > p.rhs-y13-marking");
        const trace=tracePilot?solution?.querySelector(":scope > table.h446-trace-answer"):null;
        const text=[...prompt.querySelectorAll(".rhs-y13-context,.rhs-y13-code,.rhs-y13-task")].map(n=>n.textContent).join("\n");
        if(normalize(text)!==normalize(record.rhs_question_text)||
           !heading||!answer||!marking||
           !new RegExp("\\b"+marks+" MARKS?\\b","i").test(heading.textContent)||
           (tracePilot?!trace||solution.querySelector("pre,svg,img,figure")||solution.querySelectorAll("table").length!==1:solution.querySelector("pre,table,svg,img,figure")))throw Error("Prompt or layout mismatch: "+id);
        const template=document.createElement("template");
        const format=tracePilot?"recursion-trace":tablePilot?"table":"prose";
        const legacyMarkup=renderer.modelMarkup(model,format);
        let chosenMarkup=legacyMarkup;
        if(centralStudent){
          const candidate=centralStudent(id,marks,format);
          if(JSON.stringify(candidate.record)!==JSON.stringify(record)||candidate.output!==legacyMarkup)throw Error("Central student answer differs from original: "+id);
          chosenMarkup=candidate.output;
        }
        template.innerHTML=chosenMarkup;
        const details=document.createElement("details");
        const summary=document.createElement("summary");
        summary.textContent="Teacher answer points";
        const original=document.createElement("p");
        original.textContent=answer.textContent;
        details.append(summary);
        if(trace)details.append(trace.cloneNode(true));
        details.append(original);
        return {heading,answer,marking,model:template.content.firstElementChild,details,marks,trace};
      });
      // All cards validated before making any replacements.
      plans.forEach(p=>{
        p.heading.textContent="STUDENT MODEL ANSWER · PREVIEW · "+p.marks+" MARKS";
        if(p.trace){p.trace.replaceWith(p.model);p.answer.remove();}else p.answer.replaceWith(p.model);
        p.marking.after(p.details);
      });
    })().catch(error=>console.warn("H446 student-answer pilot: original answers retained",error));
  }

  // Shared plain-answer integration: exact bank ID, prompt, marks and rule.
  // Specialist layouts, banded answers and unapproved mappings are excluded.
  async function previewPointMarkedAnswers(expected){
    const [bankReader,feedback,bankResponse,configResponse]=await Promise.all([
      import("/assets/rhs-youdo/student-answer-pilot.mjs?v=20261216-student-pilot2"),
      import("/assets/rhs-youdo/exam-feedback-preview.mjs?v=20261218-feedback-float1"),
      fetch("/data/exam-questions/h446-rhs-practice-drafts.csv",{cache:"no-store"}),
      fetch("/data/exam-questions/exam-feedback-pilot.json",{cache:"no-store"})
    ]);
    if(!bankResponse.ok||!configResponse.ok)throw Error("Student answer source unavailable");
    const [bankText,pointText]=await Promise.all([bankResponse.text(),configResponse.text()]);
    const bank=bankReader.parseBank(bankText),configs=JSON.parse(pointText);
    let centralModels=null;
    if(new URLSearchParams(location.search).get("central-question")!=="0"){
      const central=await import("/data/database/central-point-preview.mjs");
      centralModels=await central.renderPointPreview(bankText,pointText,expected);
    }
    const normalize=s=>String(s).replace(/\s+/g," ").trim();
    const plans=expected.map(([id,marks,legacyRule])=>{
      const record=bank.get(id);
      bankReader.selectModel(record,id,marks);
      const cards=[...root.querySelectorAll(".youdo-question[data-rhs-bank-id]")].filter(c=>c.dataset.rhsBankId===id);
      if(cards.length!==1||configs[id]?.format!=="prose")throw Error("Unapproved plain answer mapping: "+id);
      const card=cards[0],prompt=card.querySelector(".youdo-question-prompt"),solution=card.querySelector(".youdo-solution");
      const heading=solution?.querySelector(":scope > strong"),answer=solution?.querySelector(":scope > p.rhs-y13-answer"),marking=solution?.querySelector(":scope > p.rhs-y13-marking");
      const context=prompt?.querySelector(".rhs-y13-context"),task=prompt?.querySelector(".rhs-y13-task");
      if(!task||!heading||!answer||!marking||
         normalize([context?.textContent,task.textContent].filter(Boolean).join("\n"))!==normalize(record.rhs_question_text)||
         normalize(marking.textContent.replace(/^Marking:\s*/i,""))!==normalize(legacyRule??record.rhs_verified_marking_rule)||
         !new RegExp("\\b"+marks+" MARKS?\\b","i").test(heading.textContent)||
         card.querySelector("pre,table,svg,img,figure"))throw Error("Prompt or layout mismatch: "+id);
      const template=document.createElement("template");
      const legacyMarkup=feedback.feedbackMarkup(record,configs[id],{includeFeedback:false});
      let chosenMarkup=legacyMarkup;
      if(centralModels){
        const candidate=centralModels.get(id);
        if(!candidate||JSON.stringify(candidate.record)!==JSON.stringify(record)||candidate.markup!==legacyMarkup)
          throw Error("Central point preview differs from original: "+id);
        chosenMarkup=candidate.markup;
      }
      template.innerHTML=chosenMarkup;
      if(template.content.querySelectorAll(".rhs-award-tick").length!==marks)throw Error("Incorrect award anchors: "+id);
      template.content.querySelector(".rhs-feedback-total")?.remove();
      const model=template.content.firstElementChild;
      if(!model?.matches(".rhs-feedback-model"))throw Error("Student model unavailable: "+id);
      const details=document.createElement("details"),summary=document.createElement("summary");
      summary.textContent="Teacher answer points";
      details.append(summary,answer.cloneNode(true));
      return {heading,answer,marking,model,details,marks,updatedRule:legacyRule?record.rhs_verified_marking_rule:null};
    });
    // Validate every planned answer and load its styles before replacing any.
    const sheets=["unannotated-model-answer.css?v=20261216-model1","exam-feedback-preview.css?v=20261218-float1"].map(url=>{
      const sheet=document.createElement("link");
      sheet.rel="stylesheet";
      sheet.href="/assets/rhs-youdo/"+url;
      return sheet;
    });
    try{
      await Promise.all(sheets.map(sheet=>new Promise((resolve,reject)=>{
        sheet.onload=resolve;sheet.onerror=()=>reject(Error("Student answer stylesheet unavailable"));
        document.head.append(sheet);
      })));
    }catch(error){sheets.forEach(sheet=>sheet.remove());throw error;}
    plans.forEach(p=>{
      p.heading.textContent="STUDENT MODEL ANSWER · PREVIEW · "+p.marks+" MARK"+(p.marks===1?"":"S");
      p.answer.replaceWith(p.model);
      if(p.updatedRule){
        const label=document.createElement("strong");
        label.textContent="Marking:";
        p.marking.replaceChildren(label,document.createTextNode(" "+p.updatedRule));
      }
      p.marking.after(p.details);
    });
  }

  // Verified mapped prose answers only. Lesson 270 remains the approved reference.
  // Unlinked, specialist and mismatched cards are not included in this batch.
  const pointPreviewMappings={
    "267":[["RHS-H446-171",3]],
    "268":[["RHS-H446-007",3],["RHS-H446-287",2],["RHS-H446-288",3,"One for time slicing, one for repeated cycling/requeue, one for multitasking responsiveness."],["RHS-H446-289",2]],
    "269":[["RHS-H446-169",1],["RHS-H446-170",6]],
    "270":[["RHS-H446-089",3],["RHS-H446-008",2],["RHS-H446-095",1]],
    "271":[["RHS-H446-009",4],["RHS-H446-161",4,"Two marks per suitable software type + business-specific task; no spreadsheet (given); don't award a standalone brand name as software type."],["RHS-H446-162",3],["RHS-H446-160",1]],
    "273":[["RHS-H446-279",1],["RHS-H446-280",4],["RHS-H446-031",2],["RHS-H446-032",2]],
    "274":[["RHS-H446-097",2,"One mark for linking code/modules/libraries and one for the executable output or resolution of required references."],["RHS-H446-098",2]],
    "277":[["RHS-H446-198",2],["RHS-H446-039",2],["RHS-H446-040",2]],
    "281":[["RHS-H446-262",2],["RHS-H446-263",1],["RHS-H446-264",3],["RHS-H446-265",1]],
    "282":[["RHS-H446-112",6],["RHS-H446-165",3],["RHS-H446-111",2,"One mark for rules (plural) of communication, one for standardisation/interoperability/predictable data format."]],
    "283":[["RHS-H446-291",2],["RHS-H446-168",3]],
    "286":[["RHS-H446-267",5,"One mark per distinct accurate comparison/streaming consequence (max five). Do not award bare 'faster downloads': the context is streaming."],["RHS-H446-096",3,"Three valid developed points from no irreversible loss, complete reconstruction, preserved text integrity/accuracy, risks of unreadable or incorrect text under lossy. One idea repeated cannot earn several marks."]],
    "287":[["RHS-H446-096",3,"Three valid developed points from no irreversible loss, complete reconstruction, preserved text integrity/accuracy, risks of unreadable or incorrect text under lossy. One idea repeated cannot earn several marks."]],
    "290":[["RHS-H446-168",3],["RHS-H446-337",4]],
    "291":[["RHS-H446-350",4,"Two marks for meaningful HTML roles and two for CSS roles. Do not give 'formatting' as the only definition of HTML."]],
    "294":[["RHS-H446-355",4],["RHS-H446-356",1],["RHS-H446-357",2]],
    "295":[["RHS-H446-118",3],["RHS-H446-119",3,"One mark per distinct appropriate principle, maximum three. The RHS answer uses modern UK GDPR terms; reconcile with OCR's dated 2024 wording at final source review."],["RHS-H446-266",2]],
    "299":[["RHS-H446-051",3],["RHS-H446-052",2]],
    "300":[["RHS-H446-317",1,"One mark for modelling and assessing performance."]],
    "301":[["RHS-H446-137",2,"One mark for identifying linear growth/O(n), one for time increasing proportionally with input size."],["RHS-H446-139",1],["RHS-H446-140",1]],
    "304":[["RHS-H446-099",1],["RHS-H446-135",1]],
    "307":[["RHS-H446-244",2,"One mark for shared memory for code and data and one for shared bus/access or stored-program detail."],["RHS-H446-337",4]],
    "309":[["RHS-H446-324",2],["RHS-H446-293",4,"One point each: first comparison, advance, repeat/stop, return position or not found. Order must be logical."],["RHS-H446-135",1]],
    "311":[["RHS-H446-298",4,"Two feature-and-purpose pairs, with one mark for the writing feature and use, and one for the test/debug feature and use (four marks total)."]],
    "312":[["RHS-H446-106",1],["RHS-H446-108",2]],
    "313":[["RHS-H446-007",3]],
    "314":[["RHS-H446-350",4,"Two marks for meaningful HTML roles and two for CSS roles. Do not give 'formatting' as the only definition of HTML."]],
    "315":[["RHS-H446-111",2,"One mark for rules (plural) of communication, one for standardisation/interoperability/predictable data format."],["RHS-H446-267",5,"One mark per distinct accurate comparison/streaming consequence (max five). Do not award bare 'faster downloads': the context is streaming."]],
    "318":[["RHS-H446-001",3],["RHS-H446-012",4,"Award two marks per full, same-feature RISC-versus-CISC comparison; maximum four. Listing unrelated statements without a matched contrast does not earn full comparison credit."],["RHS-H446-099",1]],
    "319":[["RHS-H446-134",3],["RHS-H446-135",1],["RHS-H446-324",2],["RHS-H446-388",5,"One mark per distinct accurate pivot/partition/recursive/termination step, up to five. Handle ties consistently."]],
    "320":[["RHS-H446-001",3],["RHS-H446-293",4,"One point each: first comparison, advance, repeat/stop, return position or not found. Order must be logical."]],
    "256":[["RHS-H446-005",2,"One mark for each distinct benefit directly connected to rendering or displaying game graphics; up to two. Generic statements about the number of GPU cores are insufficient."],["RHS-H446-013",2],["RHS-H446-191",2]],
    "257":[["RHS-H446-002",4,"Input device 1; contextual input use 1; output device 1; contextual output use 1. The claimed use must fit the named device and game-development setting."],["RHS-H446-087",2,"One mark for a suitable sensor, one for a valid linked measurement. An unsuitable output device earns no follow-through use mark."]],
    "258":[["RHS-H446-081",3,"One mark for overlapping stages, one for higher instruction throughput, one for less idle hardware/waiting. Do not give credit for a claim that a single entire FDE cycle becomes faster."],["RHS-H446-336",2,"One mark per distinct accurate performance factor."],["RHS-H446-086",3]],
    "259":[["RHS-H446-003",2,"One mark for solid-state or magnetic storage, one for a suitable reason linked to that type. Do not credit optical storage for this reference-linked task."],["RHS-H446-088",4]],
    "260":[["RHS-H446-086",3],["RHS-H446-337",4]],
    "261":[["RHS-H446-084",3],["RHS-H446-189",4,"Two paired same-feature comparisons, up to two marks per pair. Unpaired lists cannot earn the full four."]],
    "263":[["RHS-H446-365",2,"One mark for checking accumulator result, one for the zero/positive branch action."]],
    "264":[["RHS-H446-091",4,"Up to two distinct OS functions, each worth a correct role (1) plus a specific example or development (1), four total. Do not credit scheduling or interrupt-handling."],["RHS-H446-006",1],["RHS-H446-007",3]],
    "265":[["RHS-H446-091",4,"Up to two distinct OS functions, each worth a correct role (1) plus a specific example or development (1), four total. Do not credit scheduling or interrupt-handling."],["RHS-H446-084",3]],
    "241":[["RHS-H446-321",3,"One mark for suit comparison, one for number comparison, one for corresponding true/false returns."]],
    "251":[["RHS-H446-253",3],["RHS-H446-251",2,"One mark per distinct valid role, maximum two."],["RHS-H446-364",2,"One mark for temporary CPU-local storage and one for its high-speed or specific processing use."]],
    "252":[["RHS-H446-001",3],["RHS-H446-080",1]],
    "253":[["RHS-H446-336",2,"One mark per distinct accurate performance factor."],["RHS-H446-249",3,"One mark for overlapping fetch/decode, another for execute being overlapped, and one for concurrent progress of different instructions. Multiple CPU cores are not required."],["RHS-H446-398",2,"One mark for overlapping instructions/reduced idle stages and one for throughput gain. Do not claim a single instruction has fewer stages."]],
    "254":[["RHS-H446-244",2,"One mark for shared memory for code and data and one for shared bus/access or stored-program detail."],["RHS-H446-245",1],["RHS-H446-010",4,"Two fully paired comparisons of different architectural features. Two marks per comparison when both systems are correctly contrasted; four total."]],
    "255":[["RHS-H446-012",4,"Award two marks per full, same-feature RISC-versus-CISC comparison; maximum four. Listing unrelated statements without a matched contrast does not earn full comparison credit."]],
    "224":[["RHS-H446-208",2,"One mark for locating the leaf, one for clearing its parent's link (and optional cleanup)."],["RHS-H446-209",4,"Four points: root comparison; equality action; correct left/right selection; repeat and terminate on found/null."]],
    "226":[["RHS-H446-211",2]],
    "227":[["RHS-H446-298",4,"Two feature-and-purpose pairs, with one mark for the writing feature and use, and one for the test/debug feature and use (four marks total)."]],
    "228":[["RHS-H446-375",3]],
    "229":[["RHS-H446-375",3],["RHS-H446-392",2,"One mark for parent-to-child inheritance and one for applying reuse to the gallery/workshop."],["RHS-H446-242",4]],
    "230":[["RHS-H446-239",2]],
    "231":[["RHS-H446-297",2]],
    "238":[["RHS-H446-309",3],["RHS-H446-310",2]],
    "239":[["RHS-H446-311",2,"One mark for keeping reusable data, one for specific faster access/reduced computation benefit."],["RHS-H446-299",2]],
    "240":[["RHS-H446-319",3],["RHS-H446-234",2]],
    "202":[["RHS-H446-106",1],["RHS-H446-107",1],["RHS-H446-108",2],["RHS-H446-360",2]],
    "204":[["RHS-H446-026",2,"One mark for the half-adder's two-bit/no-carry-in limitation; one for the full-adder's third carry-in bit."]],
    "205":[["RHS-H446-200",1]],
    "206":[["RHS-H446-151",3],["RHS-H446-206",2],["RHS-H446-373",2]],
    "207":[["RHS-H446-389",2,"One mark for smaller subproblems and one for solving/composing them into overall sorted result."]],
    "208":[["RHS-H446-234",2],["RHS-H446-405",2,"One mark for safe string initialisation/concatenation and one for empty-case detection."],["RHS-H446-406",3,"One mark per genuinely different and relevant role of iteration/selection, maximum three."]],
    "210":[["RHS-H446-298",4,"Two feature-and-purpose pairs, with one mark for the writing feature and use, and one for the test/debug feature and use (four marks total)."]],
    "211":[["RHS-H446-130",2],["RHS-H446-068",2]],
    "215":[["RHS-H446-043",2]],
    "217":[["RHS-H446-388",5,"One mark per distinct accurate pivot/partition/recursive/termination step, up to five. Handle ties consistently."],["RHS-H446-047",3],["RHS-H446-389",2,"One mark for smaller subproblems and one for solving/composing them into overall sorted result."]],
    "181":[["RHS-H446-324",2]],
    "184":[["RHS-H446-042",5,"Five marks for five distinct accurate stages from: flag/condition; adjacent comparison; no swap for ordered pair; swap disordered pair; exchange using temporary storage; update flag; finish full pass; repeat passes until ordered. The explanation of multiple passes must be clear."],["RHS-H446-043",2]],
    "186":[["RHS-H446-230",5],["RHS-H446-231",2]],
    "187":[["RHS-H446-134",3],["RHS-H446-293",4,"One point each: first comparison, advance, repeat/stop, return position or not found. Order must be logical."]],
    "189":[["RHS-H446-137",2,"One mark for identifying linear growth/O(n), one for time increasing proportionally with input size."]],
    "190":[["RHS-H446-062",2],["RHS-H446-063",2],["RHS-H446-064",2]],
    "191":[["RHS-H446-320",1],["RHS-H446-223",2]],
    "192":[["RHS-H446-065",2],["RHS-H446-295",2,"One mark for a clear value copy and one for a reference to original data and mutation effect."]],
    "193":[["RHS-H446-099",1],["RHS-H446-018",2,"Award one mark for division/scaling down and one for the factor of eight (or 2³)."],["RHS-H446-100",1,"One mark for either valid alternative."]],
    "195":[["RHS-H446-188",2]],
    "196":[["RHS-H446-179",1],["RHS-H446-141",2],["RHS-H446-304",1]],
    "197":[["RHS-H446-177",2],["RHS-H446-130",2],["RHS-H446-328",1],["RHS-H446-334",3,"One mark for two correct pointer roles, one for tail advancement on enqueue, one for head advancement on dequeue."]],
    "198":[["RHS-H446-070",3],["RHS-H446-180",3,"One mark for head, one for reading the next-pointer of the first node, one for following it to the second node/data (and handling end-of-list if mentioned)."]],
    "199":[["RHS-H446-142",2],["RHS-H446-143",1],["RHS-H446-068",2],["RHS-H446-209",4,"Four points: root comparison; equality action; correct left/right selection; repeat and terminate on found/null."]],
    "200":[["RHS-H446-312",1],["RHS-H446-313",1],["RHS-H446-126",4]]
  };
  const pointPreviewLesson=location.pathname.match(/^\/lessons\/h446\/lesson-(\d{3})\/(?:index\.html)?$/)?.[1];
  // Only existing, guarded model mappings are eligible. The separate specialist
  // student-answer flag and unrelated question-specific feedback remain opt-in.
  const explicitPointPreview=new URLSearchParams(location.search).get("exam-feedback")==="1";
  const pointFlags=new URLSearchParams(location.search);
  const defaultMappedAnswers=pointFlags.get("h446-central-youdo")!=="0"&&pointFlags.get("exam-feedback")!=="0"&&pointFlags.get("central-question")!=="0";
  const mappedAnswersEnabled=explicitPointPreview||defaultMappedAnswers;
  if(pointPreviewMappings[pointPreviewLesson]&&mappedAnswersEnabled&&!(pointPreviewLesson==="181"&&new URLSearchParams(location.search).get("student-answer")==="1")){
    previewPointMarkedAnswers(pointPreviewMappings[pointPreviewLesson])
      .catch(error=>console.warn("H446 student model preview: original answers retained",error));
  }

  // Exact frozen bank-card placements only; do not replace reviewed models or specialist layouts.
  if(defaultMappedAnswers&&pointFlags.get("h446-bank-plain")!=="0"&&pointPreviewLesson){
    window.H446PlainBankReady=import("/data/database/central-h446-plain-bank.mjs")
      .then(module=>module.connectPlainBank(root,pointPreviewLesson))
      .catch(error=>({error:String(error),connected:[]}));
  }

  // Original authored questions retain their own inventory identity and marking.
  if(defaultMappedAnswers&&pointFlags.get("h446-original-youdo")!=="0"&&pointPreviewLesson){
    window.H446OriginalYouDoReady=import("/data/database/central-h446-original-youdo.mjs")
      .then(module=>module.connectOriginalYouDo(root,pointPreviewLesson))
      .catch(error=>({error:String(error),connected:[]}));
  }

  // Teacher-only original model candidate preview. Wait for existing source ownership checks.
  if(year12&&pointPreviewLesson==="116"&&defaultMappedAnswers&&pointFlags.get("original-model-review")==="1"){
    window.H446OriginalModelReviewReady=Promise.all([window.H446OriginalYouDoReady,window.H446PlainBankReady])
      .then(()=>import("/data/database/central-original-model-candidates.mjs"))
      .then(module=>module.previewOriginalModelAnswers(root,pointPreviewLesson))
      .catch(error=>({error:String(error),connected:[]}));
  }

  // Shared original model preview: eligibility comes only from central bindings.
  // The legacy L116 entry point calls the same idempotent module.
  if(pointPreviewLesson&&pointFlags.get("assessment-variants")==="1"){
    window.H446AssessmentVariantsReady=import("/assets/rhs-youdo/assessment-lesson-adapter.mjs")
      .then(module=>module.install({ready:[window.H446OriginalYouDoReady,window.H446PlainBankReady]}))
      .catch(error=>({error:String(error)}));
  }

  // Table responses use the same teacher-only stepper; preserve the older specialist preview flag.
  if(["182","185"].includes(pointPreviewLesson)&&pointFlags.get("assessment-variants")==="1"&&pointFlags.get("student-answer")!=="1"){
    window.H446TableAssessmentReady=Promise.all([window.H446OriginalYouDoReady,window.H446PlainBankReady])
      .then(()=>import("/assets/rhs-youdo/assessment-table-annotations.mjs"))
      .then(module=>module.installTablePreview(root,pointPreviewLesson))
      .catch(error=>({error:String(error)}));
  }

  // Original Year 12 lesson record; no invented exam-bank mapping.
  if(year12&&["053","070"].includes(pointPreviewLesson)&&mappedAnswersEnabled){
    import("/assets/rhs-youdo/h446-lesson-prose-preview.mjs?v=20261218-float1")
      .then(module=>module.previewLessonProse(root,pointPreviewLesson))
      .catch(error=>console.warn("H446 lesson prose preview: original answer retained",error));
  }

  // Teacher opt-in: one source-matched nine-mark AO teaching example.
  if(/^\/lessons\/h446\/lesson-270\/(?:index\.html)?$/.test(location.pathname)&&
     mappedAnswersEnabled){
    (async()=>{
      const id="RHS-H446-014",marks=9;
      const [renderer,banded,bankResponse,configResponse]=await Promise.all([
        import("/assets/rhs-youdo/student-answer-pilot.mjs?v=20261216-student-pilot2"),
        import("/assets/rhs-youdo/banded-response-preview.mjs?v=20261216-band2"),
        fetch("/data/exam-questions/h446-rhs-practice-drafts.csv",{cache:"no-store"}),
        fetch("/data/exam-questions/banded-response-preview.json",{cache:"no-store"})
      ]);
      if(!bankResponse.ok||!configResponse.ok)throw Error("Banded response source unavailable");
      const [bankText,bandsText]=await Promise.all([bankResponse.text(),configResponse.text()]);
      const record=renderer.parseBank(bankText).get(id);
      const config=JSON.parse(bandsText)[id];
      renderer.selectModel(record,id,marks);
      if(config?.range_status!=="stored_guidance"||config?.teaching_annotations?.kind!=="AO")
        throw Error("Banded response configuration requires review");
      const cards=root.querySelectorAll('.youdo-question[data-rhs-bank-id="RHS-H446-014"]');
      if(cards.length!==1)throw Error("Unexpected banded response mapping");
      const card=cards[0],prompt=card.querySelector(".youdo-question-prompt"),solution=card.querySelector(".youdo-solution");
      const heading=solution?.querySelector(":scope > strong");
      const answer=solution?.querySelector(":scope > p.rhs-y13-answer");
      const marking=solution?.querySelector(":scope > p.rhs-y13-marking");
      const context=prompt?.querySelector(".rhs-y13-context");
      const task=prompt?.querySelector(".rhs-y13-task");
      const normalize=s=>String(s).replace(/\s+/g," ").trim();
      if(!context||!task||!heading||!answer||!marking||
         normalize(context.textContent+"\n"+task.textContent)!==normalize(record.rhs_question_text)||
         normalize(marking.textContent.replace(/^Marking:\s*/i,""))!==normalize(record.rhs_verified_marking_rule)||
         !/\b9 MARKS?\b/i.test(heading.textContent)||
         card.querySelector("pre,table,svg,img,figure"))throw Error("Banded response prompt or layout mismatch");
      const template=document.createElement("template");
      const legacyMarkup=banded.bandedResponseMarkup(record,config);
      let chosenMarkup=legacyMarkup;
      if(new URLSearchParams(location.search).get("central-question")!=="0"){
        const central=await import("/data/database/central-banded-preview.mjs");
        const candidate=await central.renderBandedPreview(bankText,bandsText);
        if(JSON.stringify(candidate.record)!==JSON.stringify(record)||candidate.markup!==legacyMarkup)
          throw Error("Central banded preview differs from original");
        chosenMarkup=candidate.markup;
      }
      template.innerHTML=chosenMarkup;
      const model=template.content.firstElementChild;
      if(!model?.matches(".rhs-banded-response")||
         !model.querySelector(".rhs-band-teaching-legend")||
         model.querySelector(".rhs-award-tick"))throw Error("Banded response presentation requires review");
      const sheets=["unannotated-model-answer.css?v=20261216-model1","banded-response-preview.css?v=20261218-float1"].map(url=>{
        const sheet=document.createElement("link");
        sheet.rel="stylesheet";
        sheet.href="/assets/rhs-youdo/"+url;
        return sheet;
      });
      try{
        await Promise.all(sheets.map(sheet=>new Promise((resolve,reject)=>{
          sheet.onload=resolve;sheet.onerror=()=>reject(Error("Banded stylesheet unavailable"));
          document.head.append(sheet);
        })));
      }catch(error){sheets.forEach(sheet=>sheet.remove());throw error;}
      if(new URLSearchParams(location.search).get("assessment-variants")==="1"){
        const shared=await import("/assets/rhs-youdo/assessment-bank-host.mjs");
        const stages=await shared.prepareBankResponse(record);
        if(stages){const mounted=shared.mountBankResponse(card,solution,stages);window.AssessmentAOPreview={id,stages:mounted.stages};return;}
      }
      const details=document.createElement("details");
      const summary=document.createElement("summary");
      summary.textContent="Teacher answer points";
      details.append(summary,answer.cloneNode(true));
      heading.textContent="STUDENT MODEL ANSWER · PREVIEW · 9 MARKS";
      answer.replaceWith(model);
      marking.replaceWith(details);
    })().catch(error=>console.warn("H446 banded feedback pilot: original answer retained",error));
  }

  // Choose stable, ordered groups. Never split a question or change its content.
  // Measure the actual cards at their real desktop size, before displaying them.
  // All temporary visibility and dataset values are restored synchronously.
  function fitsOnScreen(questions,start,size){
    if(!root.classList.contains('active')||root.clientWidth===0)return false;
    // A diagram or table on the question needs a whole screen in adaptive
    // decks. Explicitly authored grouping remains authoritative.
    if(size>1&&questions.slice(start,start+size).some(q=>q.classList.contains('h446-specialist-visual-question')))return false;
    const keys=['h446QuestionSheet','answerMode','h446GroupCount','h446GroupStart','windowStart'];
    const previous=keys.map(k=>root.dataset[k]);
    const state=questions.map(q=>({hidden:q.hidden,answer:q.querySelector('.youdo-solution'),answerHidden:q.querySelector('.youdo-solution')?.hidden}));
    try{
      root.dataset.h446QuestionSheet='true';
      root.dataset.answerMode='false';
      root.dataset.h446GroupCount=String(size);
      root.dataset.h446GroupStart=String(start);
      root.dataset.windowStart=String(start);
      questions.forEach((q,i)=>{q.hidden=i<start||i>=start+size;if(state[i].answer)state[i].answer.hidden=true;});
      const deck=root.querySelector('.youdo-questions');
      const visible=questions.slice(start,start+size);
      if(!deck||!deck.clientHeight||!deck.clientWidth)return false;
      // Measure the question contents rather than the outer grid's scroll
      // extent. Grid gutters and inherited card margins are not content.
      // Reject genuine card overflow and keep code/visual safeguards.
      return visible.every(q=>{
        const prompt=q.querySelector('.youdo-question-prompt');
        if(!prompt||!q.clientHeight||!q.clientWidth)return false;
        if(boxesFit([q]))return true;
        const card=q.getBoundingClientRect(),content=prompt.getBoundingClientRect();
        const style=getComputedStyle(q);
        const bottom=card.bottom-(parseFloat(style.paddingBottom)||0)-(parseFloat(style.borderBottomWidth)||0);
        const right=card.right-(parseFloat(style.paddingRight)||0)-(parseFloat(style.borderRightWidth)||0);
        return boxesFit([prompt])&&content.bottom<=bottom+4&&content.right<=right+4;
      });
    }finally{
      keys.forEach((k,i)=>{if(previous[i]===undefined)delete root.dataset[k];else root.dataset[k]=previous[i];});
      questions.forEach((q,i)=>{q.hidden=state[i].hidden;if(state[i].answer)state[i].answer.hidden=state[i].answerHidden;});
    }
  }
  function installGroups(){
    if(typeof h446QuestionSheetGroups!=='function'||typeof h446SequentialQuestions!=='function'||typeof isH446BankQuestionSheet!=='function'||!isH446BankQuestionSheet(root))return;
    const id=Number(location.pathname.match(/lesson-(\d{3})/)?.[1]);
    if(year12?(id<1||id>160):(id<181||id>320))return;
    const authored=root.dataset.h446SingleQuestion==='true'||!!root.dataset.h446PageGroups;
    // The approved original two-question ERD pilot remains exactly as authored.
    if(!authored&&(id===276||root.dataset.h446ReadabilityPilot==='true'))return;
    const defaultGroups=h446QuestionSheetGroups;
    const questions=h446SequentialQuestions(root);
    if(!questions.length)return;
    if(year12){
      // Match the existing controller's mark parser using the original task total.
      // Preserve the authored tag text, and never infer missing totals.
      questions.forEach(q=>{
        const p=q.querySelector('.youdo-question-prompt');
        const tag=p?.querySelector('.phase-tag');
        const heading=p?.querySelector('h2,h3');
        const total=(heading?.textContent||'').match(/\[(\d{1,2})\]\s*$/)?.[1]||(legacy?((tag?.textContent||'').match(/\[(\d{1,2})\]\s*$/)?.[1]||(p?.querySelector('.classroom-marks')?.textContent||'').match(/(?:marks?)\s*:\s*(\d{1,2})/i)?.[1]):null);
        if(tag&&total&&!/\b\d{1,2}\s*marks?\b/i.test(tag.textContent))tag.append(' · '+total+' MARKS');
        q.querySelectorAll('.youdo-solution>p').forEach(p=>p.classList.add('rhs-y13-answer'));
      });
    }
    let groups=null;
    if(authored){
      const sizes=root.dataset.h446SingleQuestion==='true'?questions.map(()=>1):root.dataset.h446PageGroups.split(',').map(Number);
      if(sizes.some(n=>![1,2,3,4].includes(n))||sizes.reduce((a,b)=>a+b,0)!==questions.length)return;
      let start=0;
      groups=sizes.map(n=>{const group={start,end:start+n};start+=n;return group;});
    }else{
      root.dataset.h446AutoGroups='true';
      // Existing context is not rewritten. Open only question-context disclosures.
      root.querySelectorAll('.youdo-question-prompt details.y13-rhs-context').forEach(d=>{d.open=true;});
    }
    h446QuestionSheetGroups=function(page){
      if(page!==root)return defaultGroups(page);
      if(groups)return groups;
      const narrow=window.matchMedia('(max-width:900px)').matches;
      if(!root.classList.contains('active')||root.clientWidth===0)return selectGroups(questions.length,()=>false,narrow);
      // Freeze the plan for this page visit, so forward/back navigation is stable.
      try{groups=selectGroups(questions.length,(start,size)=>fitsOnScreen(questions,start,size),narrow);}
      catch(error){groups=selectGroups(questions.length,()=>false,narrow);console.warn('H446 You Do layout fallback:',error);}
      return groups;
    };
    if(root.classList.contains('active')&&root.dataset.answerMode!=='true'){
      h446ShowQuestionSheet(root,0);
      updateControl();
    }
    // Like J277, settle the initial grouping after the phase is visible and
    // the classroom header has updated. Never regroup during self-marking.
    if(!authored){
      let settled=false,scheduled=false;
      const settle=()=>{
        scheduled=false;
        if(settled||!root.classList.contains('active')||!root.clientWidth||!root.clientHeight)return;
        if(root.dataset.answerMode==='true'||Number(root.dataset.h446GroupStart||0)!==0)return;
        settled=true;observer.disconnect();
        groups=null;
        h446ShowQuestionSheet(root,0);
        updateControl();
      };
      const queue=()=>{
        if(settled||scheduled)return;
        scheduled=true;requestAnimationFrame(settle);
      };
      const observer=new MutationObserver(queue);
      observer.observe(root,{attributes:true,attributeFilter:['class']});
      queue();
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installGroups,{once:true});
  else installGroups();
})();
