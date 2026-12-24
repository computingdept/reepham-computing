/* Source-reference projection for the approved specification-led revision layout. */
import {readFileSync,writeFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
function originalReader(read,evaluate){
 const source=read("lessons/j277/autumn2-rebuilt.js"),anchor="window.J277Autumn2={render:load,renderErlPanel:newLearningErlPanel};";
 if(source.split(anchor).length!==2)throw Error("Original renderer anchor changed");
 const window={};
 evaluate(read("lessons/j277/year11-diagrams.js"),window);
 evaluate(source.replace(anchor,"window.J277Autumn2={renderDiagram:diagram};"),window);
 return spec=>{
  const registeredNot=spec&&typeof spec==="object"&&spec.title==="NOT GATE · INVERT"&&spec.layout==="logic-not"&&JSON.stringify(spec.boxes)===JSON.stringify(["A","NOT A"])&&spec.foot==="One input only";
  if(!registeredNot&&(typeof spec!=="string"||!/^nl-(character-codes|unicode|bitmap-grid|colour-depth|image-size|sound-sampling|sound-rate|sound-depth|sound-size|sound-compression|shift-left|shift-right|shift-round-down|binary-overflow)$/.test(spec)))throw Error("Unregistered original renderer component");
  const svgs=window.J277Autumn2.renderDiagram(spec)?.match(/<svg\b[\s\S]*?<\/svg>/g);
  if(svgs?.length!==1)throw Error("Expected one source SVG");
  return svgs[0];
 };
}
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {feedbackMarkup} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
import {bandedResponseMarkup} from "../../assets/rhs-youdo/banded-response-preview.mjs";
import {unannotatedModelMarkup} from "../../assets/rhs-youdo/unannotated-model-answer.mjs";
function revisionAnswer(r,points,bands,renderers){
 const id=r.rhs_question_id;
 if(points[id]&&bands[id])throw Error("Conflicting marking config "+id);
 if(points[id]){
  const html=renderers.feedbackMarkup(r,points[id],{includeFeedback:false});
  if([...html.matchAll(/class="rhs-award-tick"/g)].length!==Number(r.marks))throw Error("Tick count mismatch "+id);
  return html;
 }
 if(bands[id])return renderers.bandedResponseMarkup(r,bands[id]);
 return renderers.unannotatedModelMarkup(r);
}
function revisionAnswerCss(read){
 return ["exam-feedback-preview.css","banded-response-preview.css","unannotated-model-answer.css"].map(p=>read("assets/rhs-youdo/"+p)).join("\n").replace(/url\('\.\.\/h446-lesson\/fonts\/Kalam-Regular\.ttf'\)/g,"url('../../../assets/h446-lesson/fonts/Kalam-Regular.ttf')")+"\n"+".rhs-feedback-model,.rhs-banded-response,.rhs-unannotated-model{padding:8px 0}.rhs-feedback-answer,.rhs-unannotated-ink{font-size:20px;color:#111}.rhs-feedback-code,.rhs-unannotated-code{font-size:16px}.rhs-mark-target{background:linear-gradient(transparent 42%,#fff0a6 42%,#fff0a6 86%,transparent 86%)}@media print{.rhs-feedback-answer,.rhs-unannotated-ink{font-size:11pt}.rhs-feedback-code,.rhs-unannotated-code{font-size:9pt}.rhs-award-tick,.rhs-mark-target,.rhs-band-teaching-target{print-color-adjust:exact;-webkit-print-color-adjust:exact}}";
}
function render(read,parse,m,renderOriginal){
 const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const base="data/database/",get=(p,keys)=>parse(read(p),keys);
 const vocab=get(base+"vocabulary.csv",["course","lesson_id","term","definition"]).filter(x=>x.course===m.course);
 const knowledge=get(base+"new_learning.csv",["course","lesson_id","stage_order","teaching_text"]).filter(x=>x.course===m.course);
 const models=get(base+"i_do.csv",["course","lesson_id","example_order","stage_order","prompt","stage_text"]).filter(x=>x.course===m.course);
 const visuals=get(base+"visual_assets.csv",["course","asset_id","lesson_id","label"]).filter(x=>x.course===m.course);
 const coverage=get(base+"j277_specification_coverage.csv",["course","specification_ref","planned_teaching_lesson_ids","planned_retrieval_lesson_ids"]);
 const bank=get("data/exam-questions/j277-rhs-practice-drafts.csv",["rhs_question_id","rhs_question_text","model_student_answer","rhs_verified_marking_rule","spec_point","visual_status"]);
 const selections=[...JSON.parse(read("tools/revision/j277-central-visual-selection.json")).records,...(m.visualSelection||[])];
 const points=JSON.parse(read("data/exam-questions/exam-feedback-pilot.json")),bands=JSON.parse(read("data/exam-questions/banded-response-preview.json"));
 const answer=r=>revisionAnswer(r,points,bands,{feedbackMarkup,bandedResponseMarkup,unannotatedModelMarkup});
 const one=(rows,pred,label)=>{const x=rows.filter(pred);if(x.length!==1)throw Error("Unresolved "+label+" ("+x.length+")");return x[0]};
 const note=(id,ref)=>'<small class="source"><a href="../../../lessons/j277/lesson-'+e(id)+'/index.html">Lesson '+e(id)+'</a> · '+e(ref)+'</small>';
 const link=(id)=>'../../../lessons/j277/lesson-'+e(id)+'/index.html';
 const v=(r)=>one(vocab,x=>x.lesson_id===r[0]&&x.term===r[1],r.join(":"));
 const k=(r)=>one(knowledge,x=>x.lesson_id===r[0]&&x.stage_order===r[1],r.join(":"));
 const table=(headers,rows)=>'<table><thead><tr>'+headers.map(h=>'<th scope="col">'+e(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,i)=>i===0?'<th scope="row">'+c+'</th>':'<td>'+c+'</td>').join("")+'</tr>').join("")+'</tbody></table>';
 const vtable=refs=>table(["Keyword","Definition"],refs.map(r=>{const x=v(r);return [e(x.term),e(x.definition)+note(x.lesson_id,"vocabulary:"+x.term)]}));
 const q=(id,spec)=>one(bank,x=>x.rhs_question_id===id&&x.spec_point===spec&&x.visual_status==="not_required",id);
 const question=(id,spec)=>{const x=q(id,spec);return '<article class="question"><p class="preserve">'+e(x.rhs_question_text)+'</p><details><summary>Reveal model answer</summary>'+answer(x)+'<p class="marking">'+e(x.rhs_verified_marking_rule)+'</p></details><small class="source">'+e(id)+'</small></article>'};
 const figure=(id)=>{const asset=one(visuals,x=>x.asset_id===id,id),selected=one(selections,x=>x.asset_id===id,id);let svg=JSON.parse(read(selected.owner_ref.path));for(const p of selected.owner_ref.pointer)svg=svg[p];if(selected.lesson_id!==asset.lesson_id||selected.label!==asset.label)throw Error("Visual registry mismatch "+id);const direct=typeof svg==="string"&&/^<svg\b/.test(svg);if(!direct)svg=renderOriginal(svg);if(typeof svg!=="string"||!/^<svg\b/.test(svg)||/<(?:script|foreignObject)\b|\bon\w+\s*=/i.test(svg)||(direct&&!svg.includes(asset.label.replace(/&/g,"&amp;"))&&!svg.includes(asset.label)))throw Error("Unverified SVG "+id);return '<figure data-asset-id="'+e(id)+'">'+svg+'<figcaption>'+e(asset.label)+note(asset.lesson_id,id)+'</figcaption></figure>'};
 const model=(t)=>{const x=t.model;const rows=models.filter(r=>r.lesson_id===x.lesson&&r.example_order===x.example).sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));if(!rows.length||rows.some((r,i)=>Number(r.stage_order)!==i+1||r.prompt!==rows[0].prompt))throw Error("Incomplete model");let text=rows.map((r,i)=>{let s=r.stage_text;if(x.prefixes){if(!s.startsWith(x.prefixes[i]))throw Error("Model prefix drift");s=s.slice(x.prefixes[i].length)}return '<li><b>'+e(x.displayTitles?.[i]||x.prefixes?.[i]||"Step "+(i+1))+'</b><p>'+e(s)+'</p>'+note(r.lesson_id,"i_do:"+x.example+":"+r.stage_order)+'</li>'});if(x.codeStages){text=rows.map((r,i)=>{const codes=JSON.parse(r.stage_code);if(!Array.isArray(codes)||!codes.length||codes.some(c=>typeof c!=="string"||!c.trim()))throw Error("Missing stored code "+x.lesson+":"+r.stage_order);const stage=r.stage_text.match(/\bCONSTRUCT \d+ OF \d+\s*·\s*([\s\S]*)$/);return '<li><b>Step '+(i+1)+'</b>'+codes.map(c=>'<pre style="white-space:pre-wrap;overflow-wrap:anywhere;tab-size:4;background:#f3f6f6;padding:8px"><code>'+e(c)+'</code></pre>').join("")+'<p>'+e(stage?stage[1]:r.stage_text)+'</p>'+note(r.lesson_id,"i_do:"+x.example+":"+r.stage_order)+'</li>'})}if(x.kind==="illustrative")return '<p class="notice">Illustrative example — demonstrates register roles. Assembly language and register transfer sequences are not required knowledge.</p><div class="stepper"><ol>'+text.join("")+'</ol><div class="controls" hidden><button type="button" data-prev>Previous</button><span aria-live="polite"></span><button type="button" data-next>Next</button></div></div>';if(x.kind==="text"){let prompt=rows[0].prompt;if(x.promptPrefix){if(!prompt.startsWith(x.promptPrefix))throw Error("Model prompt drift");prompt=prompt.slice(x.promptPrefix.length)}return '<p>'+e(prompt)+'</p><details><summary>Reveal worked solution</summary><ol>'+text.join("")+'</ol></details>'}let prompt=rows[0].prompt,match=prompt.match(/CPU A \(([^,]+), ([^,]+), ([^)]+)\) with B \(([^,]+), ([^,]+), ([^)]+)\)/);if(!match)throw Error("Comparison prompt changed");return '<p>'+e(prompt)+'</p>'+table(["Characteristic","CPU A","CPU B"],[["Clock speed",e(match[1]),e(match[4])],["Cores",e(match[2]),e(match[5])],["Cache",e(match[3]),e(match[6])]])+'<details><summary>Reveal comparison</summary><ol>'+text.join("")+'</ol></details>'};
 const teaching=r=>{let x=k(r);return '<p>'+e(x.teaching_text)+note(x.lesson_id,"new_learning:"+x.stage_order)+'</p>'};
 const presentation=g=>{
  if(!g.comparisonTitles)return g.records.map(teaching).join("")+(g.visuals||[]).map(figure).join("");
  if(g.comparisonTitles.length!==2||g.records.length<2||g.visuals?.length!==2)throw Error("Comparison requires two source records and figures");
  return '<div class="revision-comparison">'+g.comparisonTitles.map((title,i)=>'<div class="revision-comparison-item"><h5>'+e(title)+'</h5>'+figure(g.visuals[i])+teaching(g.records[i])+'</div>').join("")+'</div>'+g.records.slice(2).map(teaching).join("");
 };
 let sections=m.topics.map(t=>{if(!coverage.some(r=>r.course===m.course&&r.specification_ref===t.id))throw Error("No spec mapping "+t.id);return '<section id="spec-'+t.id+'"><h2>'+e(t.id+" "+t.title)+'</h2>'+(t.vocab.length?'<h3>Key Vocabulary</h3>'+vtable(t.vocab):'')+'<h3>Essential Knowledge</h3>'+t.knowledge.map(g=>'<h4>'+e(g.heading)+'</h4>'+(g.vocab?vtable(g.vocab):'')+presentation(g)+(g.model?'<h4>Worked example</h4>'+model({model:g.model}):"")).join("")+(t.model?'<h3>Worked Example</h3>'+model(t):'')+(t.exampleQuestion?'<h3>Exam Question</h3><p class="preserve">'+e(q(t.exampleQuestion,t.id).rhs_question_text)+'</p>'+answer(q(t.exampleQuestion,t.id))+'<small class="source">'+e(t.exampleQuestion)+'</small>':'')+((t.focus||t.focusRecords)?'<h3>Exam Focus</h3>'+(t.focus?vtable(t.focus):t.focusRecords.map(r=>'<p>'+e(k(r).teaching_text)+note(r[0],"new_learning:"+r[1])+'</p>').join("")):'')+'<h3>Exam Practice</h3>'+t.questions.map(id=>question(id,t.id)).join("")+'</section>'}).join("");
 return '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>J277 '+e(m.unit+" "+m.title)+'</title><style> *{box-sizing:border-box}body{margin:0;background:#f3f6f6;color:#222;font:16px/1.55 system-ui,sans-serif}main{background:#fff;max-width:800px;margin:auto;padding:20px 28px}h1{font-size:1.7rem}h2{font-size:1.4rem;color:#245868;border-bottom:2px solid #85b9c5;padding-bottom:8px}h3{font-size:1.1rem;color:#245868;margin-top:24px}h4{font-size:1rem;margin-bottom:6px}p{margin:8px 0}section{margin:32px 0}table{border-collapse:collapse;width:100%;table-layout:fixed}th,td{border:1px solid #c9cdd0;padding:8px;vertical-align:top;text-align:left;overflow-wrap:anywhere}thead th{background:#edf5f7}tbody th{width:32%;font-weight:600}figure{margin:16px 0}figure svg{display:block;width:100%;height:auto}figcaption{font-size:.85rem;color:#4a5559}nav{display:flex;flex-wrap:wrap;gap:8px 16px}a{color:#245868}button,summary{cursor:pointer;font:inherit}button{padding:8px 12px;background:#fff;border:1px solid #bac9cd;border-radius:5px}details{border:1px solid #c9cdd0;padding:10px;margin:8px 0;border-radius:5px}summary{font-weight:600;color:#245868}.source{display:none;font-size:.75rem;color:#555}.show-sources .source{display:block}.notice{padding:10px;background:#edf5f7}.preserve{white-space:pre-wrap}.marking{font-size:.85rem;color:#555}.stepper li{padding:8px}.controls:not([hidden]){display:flex;justify-content:space-between;align-items:center;gap:8px}.question{margin-bottom:16px}@media(max-width:520px){main{padding:14px}th,td{padding:7px;font-size:.92rem}h1{font-size:1.45rem}}@media print{body{background:#fff;font-size:10pt}main{padding:0}button,nav,.controls,.source{display:none!important}details>*{display:block!important}.stepper li[hidden]{display:list-item!important}tr,figure{break-inside:avoid}h2,h3,h4{break-after:avoid}}'+(m.topics.some(t=>t.knowledge.some(g=>g.comparisonTitles))?".revision-comparison{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:16px 0}.revision-comparison-item{min-width:0;border:1px solid #c9cdd0;padding:10px;border-radius:5px;break-inside:avoid}.revision-comparison-item h5{font-size:1rem;margin:0 0 8px;color:#245868}.revision-comparison-item figure{margin:0 0 8px}.revision-comparison-item figcaption{font-size:.78rem}.revision-comparison-item p{margin:8px 0 0}@media screen and (max-width:620px){.revision-comparison{grid-template-columns:1fr}}@media print{.revision-comparison{break-inside:avoid;gap:6pt}.revision-comparison-item{padding:6pt}}":'')+revisionAnswerCss(read)+'</style></head><body><main><p>OCR J277 · Revision · Teacher review</p><h1>'+e(m.unit+" "+m.title)+'</h1><nav>'+m.topics.map(t=>'<a href="#spec-'+t.id+'">'+e(t.id+" "+t.title)+'</a>').join("")+'</nav><p><button id="sources">Show source references</button></p>'+sections+'<p class="notice">Existing lesson records and registered visuals only. Teacher review draft.</p></main><script>document.getElementById("sources").onclick=function(){const on=document.body.classList.toggle("show-sources");this.textContent=on?"Hide source references":"Show source references"};document.querySelectorAll(".stepper").forEach(el=>{const items=[...el.querySelectorAll("li")],controls=el.querySelector(".controls"),prev=controls.querySelector("[data-prev]"),next=controls.querySelector("[data-next]"),status=controls.querySelector("span");let i=0;function update(){items.forEach((x,j)=>x.hidden=j!==i);prev.disabled=i===0;next.disabled=i===items.length-1;status.textContent=(i+1)+" / "+items.length}prev.onclick=()=>{i=Math.max(0,i-1);update()};next.onclick=()=>{i=Math.min(items.length-1,i+1);update()};controls.hidden=false;update()});</script></body></html>';
}
function revisionKeywordBrush(html,sourceCss){
 const markerCss=sourceCss+"\n/* Revision-only use of the existing RHSC pen stroke. */\nmain mark.rhsc-shared-keyword{color:inherit}main .rhs-mark-target{background-color:transparent;background-image:var(--rhsc-central-ink-a);background-repeat:no-repeat;background-position:center;background-size:100% 100%;box-decoration-break:clone;-webkit-box-decoration-break:clone} @media print{main mark.rhsc-shared-keyword,main .rhs-mark-target{print-color-adjust:exact;-webkit-print-color-adjust:exact}}";
 const mark=text=>'<mark class="rhsc-shared-keyword">'+text+'</mark>';
 const escapeRegex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
 const pieces=html.split(/(?=<section id="spec-[^"]+">)/);
 for(let i=1;i<pieces.length;i++){
  let section=pieces[i];
  const terms=[...new Set([...section.matchAll(/<th scope="row">([^<]+)<\/th><td>[^]*?<small class="source">[^]*? · vocabulary:/g)].map(x=>x[1]))].filter(x=>x.length>=2).sort((a,b)=>b.length-a.length);
  // Only vocabulary tables and source-linked teaching paragraphs. Never touch SVGs, question prompts or student ink.
  const termSet=new Set(terms),used=new Set();
  section=section.replace(/<th scope="row">([^<]+)<\/th>/g,(all,term)=>termSet.has(term)?'<th scope="row">'+mark(term)+'</th>':all);
  if(terms.length){
   const pattern=new RegExp("(^|[^A-Za-z0-9_])("+terms.map(escapeRegex).join("|")+")(?=$|[^A-Za-z0-9_])","gi");
   section=section.replace(/<p>([^<]*)<small class="source">(<a [^]*?<\/a> · new_learning:\d+<\/small>)<\/p>/g,(all,body,note)=>'<p>'+body.replace(pattern,(m,prefix,word)=>{const key=word.toLowerCase();if(used.has(key))return m;used.add(key);return prefix+mark(word)})+'<small class="source">'+note+'</p>');
  }
  pieces[i]=section;
 }
 return pieces.join("").replace("</style>",()=>"\n/* RHSC revision keyword brush start */\n"+markerCss+"\n/* RHSC revision keyword brush end */\n</style>");
}
function revisionComicStrip(html,read,parse,m,evaluate){
 const models=m.topics.flatMap(t=>[t.model,...t.knowledge.map(g=>g.model)].filter(x=>x?.visualSequence));
 if(!models.length)return html;
 const registry=parse(read("data/database/visual_assets.csv"),["asset_id","course","lesson_id","phase","example_order","stage_order","label"]);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 for(const x of models){
  const seq=x.visualSequence;
  let visual=JSON.parse(read(seq.ownerPath));for(const p of seq.pointer)visual=visual[p];let svgs;if(Array.isArray(visual))svgs=visual;else if(Array.isArray(visual.artworkStages))svgs=visual.artworkStages;else {if(!["storage","binary","addition","hex","sound","linear","binarysearch","bubble","insertion","merge"].includes(visual.y11))throw Error("Unreviewed source renderer "+x.lesson);const window={};evaluate(read("lessons/j277/year11-diagrams.js"),window);svgs=seq.assetIds.map((_,i)=>{const matches=window.J277Y11Diagram({...visual,focus:i}).match(/<svg\b[\s\S]*?<\/svg>/g);if(matches?.length!==1)throw Error("Expected one source SVG");return matches[0]});}
  const expected=registry.filter(r=>r.course===m.course&&r.lesson_id===x.lesson&&r.phase==="i-do"&&r.example_order===x.example&&Number(r.stage_order)>0).sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
  if(!Array.isArray(svgs)||expected.length!==seq.assetIds.length||svgs.length!==expected.length||expected.some((r,i)=>r.asset_id!==seq.assetIds[i]||Number(r.stage_order)!==i+1))throw Error("Incomplete sequence "+x.lesson);
  let found=0;
  html=html.replace(/(?:<div class="stepper"><ol>([\s\S]*?)<\/ol><div class="controls" hidden>[\s\S]*?<\/div><\/div>|<details><summary>Reveal worked solution<\/summary><ol>([\s\S]*?)<\/ol><\/details>)/g,(block,stepperBody,solutionBody)=>{const body=stepperBody||solutionBody;
   if(!body.includes("Lesson "+x.lesson+"</a> · i_do:"+x.example+":1</small>"))return block;
   found++;
   const li=[...body.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(v=>v[1]);
   if(li.length!==svgs.length)throw Error("Stage count mismatch");
   return '<ol class="revision-comic" aria-label="Complete worked example visual sequence">'+svgs.map((svg,i)=>{
    const r=expected[i];
    if(typeof svg!=="string"||!/^<svg\b/.test(svg)||!/<\/svg>$/.test(svg)||!svg.includes('aria-label="'+esc(r.label)+'"')||/<(?:script|foreignObject)\b|\bon\w+\s*=/i.test(svg)||!li[i].includes("i_do:"+x.example+":"+(i+1)+"</small>"))throw Error("Stage source mismatch "+r.asset_id);
    return '<li class="revision-comic-panel" data-stage="'+(i+1)+'" data-asset-id="'+r.asset_id+'"><span class="revision-comic-number">Stage '+(i+1)+'</span><button type="button" class="revision-comic-zoom" aria-label="Enlarge stage '+(i+1)+'">'+svg+'</button><div class="revision-comic-text">'+li[i]+'</div></li>';
   }).join("")+'</ol>';
  });
  if(found!==1)throw Error("Missing worked sequence "+x.lesson);
 }
 const css=".revision-comic{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;list-style:none;padding:0;margin:16px 0}.revision-comic-panel{min-width:0;border:1px solid #c9cdd0;border-radius:6px;padding:9px;break-inside:avoid}.revision-comic-number{display:block;color:#245868;font-weight:700;font-size:.85rem;margin-bottom:5px}.revision-comic-zoom{display:block;width:100%;background:transparent;border:0;padding:0;cursor:zoom-in}.revision-comic-zoom svg{width:100%;height:auto;display:block}.revision-comic-text{font-size:.88rem;line-height:1.45;margin-top:7px}.revision-comic-dialog{width:min(96vw,1000px);max-width:96vw;max-height:94vh;border:1px solid #aab9be;border-radius:8px;padding:16px}.revision-comic-dialog::backdrop{background:#0009}.revision-comic-dialog img{display:block;width:100%;max-height:77vh;object-fit:contain;margin-top:10px}@media(max-width:760px){.revision-comic{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:520px){.revision-comic{grid-template-columns:1fr}}@media print{.revision-comic{grid-template-columns:repeat(2,minmax(0,1fr))}.revision-comic-zoom{display:block!important;padding:0;border:0}.revision-comic-dialog{display:none!important}}";
 const modal='<dialog class="revision-comic-dialog" aria-label="Enlarged worked example"><button type="button">Close ×</button><img alt=""></dialog><script>(function(){const d=document.querySelector(".revision-comic-dialog"),img=d.querySelector("img");d.querySelector("button").onclick=()=>d.close();document.querySelectorAll(".revision-comic-zoom").forEach(b=>{b.onclick=()=>{img.alt=b.getAttribute("aria-label");img.src="data:image/svg+xml,"+encodeURIComponent(b.querySelector("svg").outerHTML);d.showModal()}})})();</script>';
 return html.replace("</style>",()=>css+"</style>").replace("</body>",()=>modal+"</body>");
}

function revisionPresentation(html,m){
 const rules=m.presentation;
 if(!rules)return html;
 const e=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const teach=/<p>([\s\S]*?<small class="source"><a [^>]+>Lesson \d+<\/a> · new_learning:\d+<\/small>)<\/p>/g;
 function group(name,change){
  const heading='<h4>'+e(name)+'</h4>',start=html.indexOf(heading);
  if(start<0||html.indexOf(heading,start+heading.length)>=0)throw Error("Presentation heading mismatch "+name);
  const tail=html.slice(start+heading.length),end=tail.search(/<h[234]>|<\/section>/);
  if(end<0)throw Error("Missing group end "+name);
  html=html.slice(0,start+heading.length)+change(tail.slice(0,end))+tail.slice(end);
 }
 for(const rule of rules.tables||[])group(rule.heading,body=>{
  const rows=[...body.matchAll(teach)];
  if(rows.length!==rule.labels.length)throw Error("Presentation record count "+rule.heading);
  const table='<table class="revision-knowledge-table"><thead><tr><th scope="col">'+e(rule.column||"Feature")+'</th><th scope="col">What you need to know</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr><th scope="row">'+e(rule.labels[i])+'</th><td>'+r[1]+'</td></tr>').join("")+'</tbody></table>';
  return body.replace(teach,(_,v,offset)=>offset===rows[0].index?table:"");
 });
 for(const rule of rules.pairs||[])group(rule.heading,body=>{
  const rows=[...body.matchAll(teach)],figs=[...body.matchAll(/<figure data-asset-id="[^"]+">[\s\S]*?<\/figure>/g)];
  if(rows.length!==rule.labels.length*2||figs.length!==2)throw Error("Comparison source count "+rule.heading);
  const cards='<div class="revision-paired">'+rule.labels.map((label,i)=>'<div class="revision-paired-item"><h5>'+e(label)+'</h5>'+figs[i][0]+'<p>'+rows[i][1]+'</p><p>'+rows[i+2][1]+'</p></div>').join("")+'</div>';
  const stripped=body.replace(/<figure data-asset-id="[^"]+">[\s\S]*?<\/figure>/g,"");let n=0;
  return stripped.replace(teach,()=>n++===0?cards:"");
 });
 for(const rule of rules.figureFocus||[])group(rule.heading,body=>{
  const pattern=/<figure data-asset-id="([^"]+)">[\s\S]*?<\/figure>/g;
  const figures=[...body.matchAll(pattern)];
  if(figures.length<2||!rule.visible.length||new Set(rule.visible).size!==rule.visible.length||rule.visible.some(id=>!figures.some(f=>f[1]===id)))throw Error("Missing overview figures "+rule.heading);
  const main=rule.visible.map(id=>figures.find(f=>f[1]===id)[0]).join("");
  const supplementary=figures.filter(f=>!rule.visible.includes(f[1])).map(f=>f[0]).join("");
  let n=0;
  return body.replace(pattern,()=>n++===0?(rule.visible.length===2?'<div class="revision-figure-pair">'+main+'</div>':main)+(supplementary?'<details class="revision-supplementary"><summary>'+e(rule.summary||"Show supporting diagrams")+'</summary>'+supplementary+'</details>':''):"");
 });
 for(const rule of rules.sequences||[]){
  let found=0;
  html=html.replace(/<ol class="revision-comic"[^>]*>[\s\S]*?<\/ol>/g,block=>{
   if(!block.includes('Lesson '+rule.lesson+'</a> · i_do:1:1</small>'))return block;
   found++;
   const panels=[...block.matchAll(/<li class="revision-comic-panel" data-stage="(\d+)" data-asset-id="([^"]+)">[\s\S]*?<button[^>]*>(<svg\b[\s\S]*?<\/svg>)<\/button><div class="revision-comic-text">([\s\S]*?)<\/div><\/li>/g)];
   if(!panels.length||panels.some((p,i)=>Number(p[1])!==i+1||!p[4].includes('i_do:1:'+(i+1)+'</small>')))throw Error("Incomplete presentation sequence "+rule.lesson);
   const selected=rule.overview===undefined?null:panels[rule.overview-1];
   if(rule.overview!==undefined&&!selected)throw Error("Missing overview "+rule.lesson);
   const overview=selected?'<figure class="revision-sequence-overview" data-source-asset-id="'+selected[2]+'">'+selected[3]+'<figcaption>'+e(rule.caption||"Worked example overview")+'</figcaption></figure>':"";
   if(rule.mode==="sequence")return overview+'<details class="revision-sequence-detail"><summary>Show full worked sequence ('+panels.length+' stages)</summary>'+block+'</details>';
   if(rule.mode!=="solution")throw Error("Invalid sequence mode");
   return overview+'<details><summary>Reveal worked solution</summary><ol>'+panels.map((p,i)=>'<li>'+p[4].replace(/^<b>[^<]+<\/b>/,rule.titles?.[i]?'<b>'+e(rule.titles[i])+'</b>':"")+'</li>').join("")+'</ol></details>';
  });
  if(found!==1)throw Error("Sequence not found "+rule.lesson);
 }
 if(rules.factorTable){
  const start=html.indexOf('<h4>Clock speed</h4>'),end=html.indexOf('<h3>Worked Example</h3>',start);
  if(start<0||end<0)throw Error("Missing CPU factors");
  const body=html.slice(start,end),parts=[...body.matchAll(/<h4>([^<]+)<\/h4>([\s\S]*?)(?=<h4>|$)/g)];
  if(parts.length!==3)throw Error("CPU factor count");
  const figures=[...body.matchAll(/<figure data-asset-id="[^"]+">[\s\S]*?<\/figure>/g)].map(x=>x[0]);
  const table='<h4>Factors affecting CPU performance</h4><table class="revision-knowledge-table"><thead><tr><th scope="col">Factor</th><th scope="col">Effect on performance</th></tr></thead><tbody>'+parts.map(p=>'<tr><th scope="row">'+p[1]+'</th><td>'+p[2].replace(/<figure data-asset-id="[^"]+">[\s\S]*?<\/figure>/g,"")+'</td></tr>').join("")+'</tbody></table>';
  html=html.slice(0,start)+table+figures.join("")+html.slice(end);
 }
 const css='.revision-figure-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:14px 0}.revision-figure-pair figure{margin:0;min-width:0}.revision-supplementary{margin:12px 0}@media screen and (max-width:620px){.revision-figure-pair{grid-template-columns:1fr}}@media print{.revision-figure-pair{break-inside:avoid}.revision-supplementary{display:none!important}}.revision-knowledge-table tbody th{width:28%}.revision-knowledge-table td p:first-child{margin-top:0}.revision-paired{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:14px 0}.revision-paired-item{min-width:0;border:1px solid #c9cdd0;border-radius:5px;padding:10px;break-inside:avoid}.revision-paired-item h5{font-size:1rem;margin:0 0 8px;color:#245868}.revision-paired-item figure{margin:0 0 8px}.revision-paired-item figcaption{font-size:.8rem}.revision-sequence-overview{margin:12px 0}.revision-sequence-detail .revision-comic{grid-template-columns:repeat(2,minmax(0,1fr))}@media screen and (max-width:620px){.revision-paired,.revision-sequence-detail .revision-comic{grid-template-columns:1fr}}@media print{.revision-paired{break-inside:avoid;gap:6pt}.revision-paired-item{padding:6pt}}';
 return html.replace("</style>",()=>css+"</style>");
}

const unit=process.argv[2]||"1.1";
if(!/^[12]\.\d$/.test(unit))throw Error("Invalid unit");
const read=p=>readFileSync(p,"utf8");
const manifest=JSON.parse(read("tools/revision/j277-spec-led-"+unit+".json"));
writeFileSync("docs/audits/j277-spec-led-"+unit+".html",revisionPresentation(revisionComicStrip(revisionKeywordBrush(render(read,parseCurriculumCsv,manifest,unit==="1.1"?undefined:originalReader(read,(s,window)=>runInNewContext(s,{window}))),read("assets/h446-lesson/keyword-highlighter.css")),read,parseCurriculumCsv,manifest,(source,window)=>runInNewContext(source,{window})),manifest));
