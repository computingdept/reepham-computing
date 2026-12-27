import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {representWorkedBlock} from "./print-worked-representations.mjs";
const pad=n=>String(n).padStart(3,"0");
export const ids=Array.from({length:320},(_,i)=>pad(i+1));
const tables=["lessons","objectives","vocabulary","new_learning","do_now","i_do","we_do","you_do","visual_assets"];
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
let database;
async function records(){
 if(!database)database=Promise.all(tables.map(async k=>{
  const r=await fetch("/data/database/"+k+".csv",{cache:"no-store"});need(r.ok,"Source unavailable: "+k);
  return [k,parseCurriculumCsv(await r.text(),["course","lesson_id"]).filter(x=>x.course==="H446")];
 })).then(Object.fromEntries);
 return database;
}
const array=s=>s?JSON.parse(s):[];
const order=(r,k)=>r.slice().sort((a,b)=>Number(a[k])-Number(b[k]));
const unique=a=>[...new Set(a.filter(Boolean))];
const plain=n=>{if(!n)return "";const copy=n.cloneNode(true);for(const br of copy.querySelectorAll("br"))br.replaceWith("\n");return copy.textContent.trim();};
const protectedLessons=new Set(["036","037","058","088","098","212","213","214","222","250","280","305","306","308"]);
const text=(s,options={})=>({type:"text",s:String(s||""),...options});
const code=s=>text(s,{mono:true});
const heading=s=>text(s,{heading:true});
const block=(label,items)=>({label,items:items.filter(x=>x&&String(x.s||x.svg||"").trim())});
const questionCode=r=>array(r.question_code).map(code);
const answerCode=r=>array(r.answer_code).map(code);
function worked(r){
 if(!r.worked_answer_json)return [text([r.answer,r.explanation].filter(Boolean).join(". "))];
 const m=JSON.parse(r.worked_answer_json),out=[];
 for(const step of m.steps||[]){
  if(step.title)out.push(text(step.title,{bold:true}));
  for(const b of (step.blocks||[]).flatMap(b=>b.type==="code"&&typeof b.text==="string"?[b]:representWorkedBlock(b))){
   if(b.type==="text"||b.type==="code")out.push(b.type==="code"?code(b.text):text(b.text));
   else if(["table","comparison-table"].includes(b.type)){out.push(code(b.columns.join(" | ")));for(const row of b.rows)out.push(code(row.join(" | ")));}
   else throw Error("Unsupported recall worked diagram");
  }
 }
 if(m.final?.value)out.push(text(m.final.value));
 if(m.final?.note)out.push(text(m.final.note));
 if(m.final?.tests?.columns&&m.final.tests.rows){out.push(code(m.final.tests.columns.join(" | ")));for(const row of m.final.tests.rows)out.push(code(row.join(" | ")));}
 if(!out.length)out.push(text(r.answer));
 return out;
}
async function artwork(doc,row){
 let svg;
 if(row.asset_type==="external_svg"&&row.linked_asset){
  const u=new URL(row.linked_asset,location.origin+"/"+row.source_path);
  need(u.origin===location.origin,"External figure not available for Print");
  const r=await fetch(u,{cache:"no-store"});need(r.ok,"Missing linked diagram");
  svg=new DOMParser().parseFromString(await r.text(),"image/svg+xml").documentElement;
 }else{
  try{svg=doc.querySelector(row.locator);}catch{}
 }
 need(svg?.localName==="svg","Unresolved diagram: "+row.label);
 const clone=svg.cloneNode(true);clone.setAttribute("xmlns","http://www.w3.org/2000/svg");
 const vb=(clone.getAttribute("viewBox")||"").trim().split(/[\s,]+/).map(Number);
 need(vb.length===4&&vb[2]>0&&vb[3]>0,"Diagram has no printable dimensions: "+row.label);
 clone.setAttribute("width",String(vb[2]));clone.setAttribute("height",String(vb[3]));
 for(const t of clone.querySelectorAll("text")){t.setAttribute("fill","#111");if(!t.getAttribute("font-family"))t.setAttribute("font-family","Arial, sans-serif");}
 return {type:"svg",svg:new XMLSerializer().serializeToString(clone),width:vb[2],height:vb[3],label:row.label||"Source diagram"};
}
export async function assemble(id){
 need(ids.includes(id),"Unknown H446 lesson");
 const db=await records(),get=k=>db[k].filter(x=>x.lesson_id===id),meta=get("lessons")[0];
 need(meta?.route_status==="mapped"&&meta.source_path,"No mapped teaching lesson");
 need(!protectedLessons.has(id)&&!/\b(?:assessment|mock examination|synoptic test|test feedback|timed paper|target setting)\b/i.test(meta.hub_title),"Specialist assessment or feedback lesson");
 const src=await fetch("/"+meta.source_path,{cache:"no-store"});need(src.ok,"Lesson source unavailable");
 const doc=new DOMParser().parseFromString(await src.text(),"text/html");
 const recall=order(get("do_now"),"question_number"),objectives=order(get("objectives"),"objective_order"),vocab=order(get("vocabulary"),"term_order"),knowledge=order(get("new_learning"),"stage_order");
 need(recall.length===4&&recall.every(r=>r.question&&(r.answer||r.worked_answer_json)),"Incomplete Do Now");
 // Shared reference rows can be title-only; code-only stages may be untitled.
 // Do not reject a complete lesson because one row is not a prose stage.
 need(objectives.some(r=>r.objective_text)&&vocab.some(r=>r.term&&r.definition)&&knowledge.some(r=>r.teaching_text||r.worked_text_example),"Incomplete central learning records");
 const content=[],answers=[],omissions=[];
 content.push(block("1  Do Now",[heading("1  Do Now"),text("Student name: ______________________________"),text("Answer on paper in black pen.")]));
 const selectedRecall=[];
 for(const r of recall){
  try{
   if(r.question_resources_json&&array(r.question_resources_json).length)throw Error("Recall uses dependent resources");
   const model=worked(r);need(model.length&&model.every(x=>x.s),"Incomplete recall model");
   selectedRecall.push({r,model});
  }catch(e){omissions.push("Recall "+r.question_number+": "+e.message);}
 }
 need(selectedRecall.length>=2,"Insufficient self-contained recall");
 for(const {r,model} of selectedRecall){
  const options=array(r.options_json);
  content.push(block("Do Now Q"+r.question_number,[text(r.question_number+". "+r.question,{bold:true}),...(r.question_code?[code(r.question_code)]:[]),...options.map((o,i)=>text("ABCD"[i]+". "+o))]));
  answers.push(block("Do Now Q"+r.question_number,[text("Do Now "+r.question_number,{bold:true}),...model]));
 }
 content.push(block("2  Learning objectives",[heading("2  Learning objectives"),...objectives.filter(r=>r.objective_text).map(r=>text("- "+r.objective_text))]));
 content.push(block("3  Key Vocabulary",[heading("3  Key Vocabulary"),...vocab.filter(r=>r.term&&r.definition).map(r=>text(r.term+": "+r.definition))]));
 const figures=get("visual_assets").filter(r=>r.phase==="new-learning"&&["static_svg","staged_svg","external_svg","animated_svg"].includes(r.asset_type));
 // Print-only representative frames for long step-by-step illustrations.
 // Retain all written stages, preserve initial/final states and the key
 // transition diagrams. Each omitted frame retains its original caption.
 const keepFrame=v=>{
  const n=Number(v.stage_order),phase=v.phase;
  if(id==="056"&&v.asset_type==="staged_svg"){
   if(phase==="new-learning")return [1,4,7,8,11,14].includes(n);
   if(phase==="i-do"||phase==="we-do")return [1,3,6].includes(n);
  }
  if(id==="063"&&v.asset_type==="staged_svg"){
   if(phase==="i-do")return [1,7].includes(n);
   if(phase==="we-do")return [1,8].includes(n);
  }
  if(id==="243"&&phase==="new-learning"&&v.asset_type==="static_svg"){
   return /(?:1 active calls|9 active calls|0 active calls|7 active calls\. Top of stack: \(3,7\)|3 active calls\. Top of stack: \(3,3\))/.test(v.label||"");
  }
  return true;
 };
 const frame=async v=>keepFrame(v)?await artwork(doc,v):text(v.label);
 const printed=new Set(),learningCodePrinted=new Set();
 for(const [i,r] of knowledge.entries()){
  const items=[...(i===0?[heading("4  New Learning")]:[]),text(r.stage_title,{bold:true}),text(r.teaching_text),...(r.worked_text_example&&!learningCodePrinted.has(r.worked_text_example)?[code(r.worked_text_example)]:[])];
  if(r.worked_text_example)learningCodePrinted.add(r.worked_text_example);
  for(const v of figures.filter(v=>Number(v.stage_order)===Number(r.stage_order))){
   if(printed.has(v.fingerprint))continue;
   items.push(await frame(v));printed.add(v.fingerprint);
  }
  if(items.some(x=>x.s?.trim()||x.svg))content.push(block("New Learning "+r.stage_order,items));
 }
 // Every indexed teaching diagram must be reconciled; a missing source diagram is not silently omitted.
 for(const v of figures.filter(v=>!printed.has(v.fingerprint))){
  content.push(block("New Learning diagram",[await frame(v)]));printed.add(v.fingerprint);
 }
 for(const [key,label] of [["i_do","5  I Do"],["we_do","6  We Do"]]){
  const rows=order(get(key).filter(r=>r.example_order==="1"&&r.prompt&&r.stage_text),"stage_order");
  if(!rows.length&&key==="we_do"){
   // Use the existing self-contained Skills Builder class check, not the iframe.
   const check=[...doc.querySelectorAll("#we-do .skill-wedo-example")].find(e=>e.querySelector(".skill-wedo-result")&&e.querySelector(".wedo-practice > p"));
   if(check){const q=plain(check.querySelector(".wedo-practice > p")),a=plain(check.querySelector(".skill-wedo-result"));
    if(q&&a){content.push(block(label,[heading(label),text(q),text("Think through the method before checking the model answer.")]));answers.push(block("We Do check",[text("We Do: "+a)]));omissions.push("Interactive board replaced by its authored class check");continue;}
   }
  }
  need(rows.length,"Missing authored "+label);
  const first=rows[0];
  content.push(block(label,[heading(label),text(first.prompt),...unique(array(first.reference_code)).map(code)]));
  const seen=new Set(unique(array(first.reference_code)));
  for(const r of rows){
   const codes=array(r.stage_code).filter(s=>!seen.has(s));codes.forEach(s=>seen.add(s));
   const pieces=[text(r.stage_text),...codes.map(code)];
   for(const v of get("visual_assets").filter(v=>v.phase===key.replace("_","-")&&v.example_order==="1"&&Number(v.stage_order)===Number(r.stage_order)&&["static_svg","staged_svg","external_svg","animated_svg"].includes(v.asset_type))){if(!printed.has(v.fingerprint)){pieces.push(await frame(v));printed.add(v.fingerprint);}}
   // Retain source guidance and model steps, including the final worked state.
   content.push(block(label+" stage "+r.stage_order,pieces));
  }
 }
 const questions=order(get("you_do").filter(r=>r.question_text&&r.answer_text&&(r.mapping_status.startsWith("paired")||/^(?:corrected_)?separate_(?:coding_)?solution_(?:title|content)_verified$/.test(r.mapping_status)||["embedded_details_source_verified","teacher_guide_reference_verified"].includes(r.mapping_status))&&["individual_question","task_may_contain_multiple_steps"].includes(r.granularity)),"question_stage");
 const selected=[];
 const cards=[...doc.querySelectorAll("#you-do .youdo-question")];
 for(const q of questions){
  if(q.mapping_status==="teacher_guide_reference_verified"){
   const card=cards[Number(q.question_stage)-1],prompt=card?.querySelector(".question-text");
   if(!prompt||!q.answer_text||!/write (?:a|the complete) (?:C# )?function/i.test(plain(prompt)))continue;
   const ps=[...prompt.querySelectorAll(":scope > p")].map(plain).filter(s=>!/(?:mini-whiteboard|teacher|\.NET Fiddle yet)/i.test(s));
   const sourceCode=[...prompt.querySelectorAll("pre")].map(n=>n.textContent.trim());
   if(!ps.length)continue;
   selected.push({...q,question_text:ps.join("\n"),question_code:JSON.stringify(sourceCode)});continue;
  }
  if(q.mapping_status==="embedded_details_source_verified"){
   const card=cards[Number(q.question_stage)-1],details=card?.querySelector("details"),qv=array(q.question_visuals),av=array(q.answer_visuals);
   if(!card||!details||!qv.length||qv.some(v=>v.type!=="svg")||av.some(v=>v.type!=="svg"))continue;
   const qs=[...card.querySelectorAll("svg")].filter(s=>!s.closest("details")),as=[...details.querySelectorAll("svg")];
   if(qs.length!==qv.length||as.length!==av.length||qs.some((s,i)=>s.getAttribute("aria-label")!==qv[i].label)||as.some((s,i)=>s.getAttribute("aria-label")!==av[i].label))continue;
   const build=async(s,v)=>{const temp=s.cloneNode(true);temp.setAttribute("id","print-local-figure");const local=new DOMParser().parseFromString(new XMLSerializer().serializeToString(temp),"image/svg+xml");return artwork(local,{locator:"#print-local-figure",label:v.label});};
   selected.push({...q,printQuestionFigures:await Promise.all(qs.map((s,i)=>build(s,qv[i]))),printAnswerFigures:await Promise.all(as.map((s,i)=>build(s,av[i])))});continue;
  }
  const visuals=[...array(q.question_visuals),...array(q.answer_visuals)];
  // If the complete graph or diagram label already appears in the prompt, it is redundant on paper only for simple textual edge descriptions. Other figures must be preserved.
  const redundant=v=>v.type==="table"&&v.text?.trim()||v.type==="svg"&&/^(?:Undirected edges:|Directed edges:|Vertex \d+ has neighbours)/i.test(v.label||"")&&q.question_text.includes(v.label);
  if(visuals.some(v=>!redundant(v))){omissions.push(q.record_id+": dependent question figure");continue;}
  if(/teacher approval|teacher check|turn and talk/i.test(q.question_text)){omissions.push(q.record_id+": teacher-dependent task");continue;}
  selected.push(q);
 }
 // Lesson 035 directs students to Teams questions. Those are not part of
 // the published curriculum records. Provide explicitly original print-only
 // practice aligned to the three revision blocks, rather than claim recovery.
 if(id==="035"&&!selected.length){
  const practice=[
   ["Data types","Represent -13 in 8-bit two's complement. Then logically shift unsigned 00101100 right twice; state the result and decimal value.","13 = 00001101; invert to 11110010 and add 1: 11110011. 00101100 >> 2 = 00001011, which is 11."],
   ["Data structures","Insert 40, 20, 60, 10, 30 into an empty binary search tree. Describe the search path for 30. Explain how a hash-table collision can occur.","40 is root; 20 is left, 60 right; 10 and 30 are left and right of 20. Search 40 -> 20 -> 30. A collision occurs when distinct keys map to the same hash-table location."],
   ["Boolean algebra","Simplify NOT(NOT A AND NOT B). For a full adder with A=1, B=1, Cin=0, give S and Cout.","By De Morgan, NOT(NOT A AND NOT B) = A OR B. 1+1+0 = binary 10, so S=0 and Cout=1."]
  ];
  selected.push({record_id:"H446-035-print-revision",question_text:"Original print-only revision practice (not the Teams questions).\n"+practice.map(([title,q])=>title+": "+q).join("\n\n"),answer_text:practice.map(([title,q,answer])=>title+": "+answer).join("\n\n"),question_code:"[]",answer_code:"[]"});
  omissions.push("Teams-only practice replaced by original print-only questions for 1.4.1, 1.4.2 and 1.4.3; teacher review pending.");
 }
 need(selected.length,"No self-contained matched You Do question and answer");
 // Keep at most four paired questions. Additional classroom questions stay in their source.
 for(const [i,q] of selected.slice(0,4).entries()){
  content.push(block("You Do Q"+(i+1),[...(i===0?[heading("7  You Do")]:[]),text("Question "+(i+1)+(q.marks_label?" - "+q.marks_label:""),{bold:true}),text(q.question_text),...questionCode(q),...(q.printQuestionFigures||[])]));
  answers.push(block("You Do Q"+(i+1),[text("You Do "+(i+1),{bold:true}),text(q.answer_text.replace(/^(?:WORKED ANSWER \/ MARKS\s*)?Completed answer\s*/i,"")),...answerCode(q),...(q.printAnswerFigures||[])]));
 }
 const exit=doc.querySelector("#exit");
 const q=plain(exit?.querySelector(".exit-check-question, .exit-stage:first-child p"));
 const truth=exit?.dataset.exitCorrect,explanation=exit?.dataset.exitExplanation;
 let exitAnswer=["yes","no","true","false"].includes(truth)?(["yes","true"].includes(truth)?"True":"False")+(explanation?". "+explanation:""):"";
 if(!exitAnswer){const feedback=exit?.querySelector(".exit-feedback p");const stage=[...(exit?.querySelectorAll(".exit-stage")||[])].find(s=>/^model answers?$/i.test(s.querySelector("h2")?.textContent.trim()||""));exitAnswer=plain(feedback)||plain(stage?.querySelector("p"))||"";}
 if(q&&exitAnswer){
  content.push(block("8  Exit Ticket",[heading("8  Exit Ticket"),text(q)]));
  answers.push(block("Exit Ticket",[text("Exit Ticket: "+exitAnswer)]));
 }else{
  // The existing classroom exit-summary module uses central objectives as its
  // current final phase. Reuse that recap only where a matched original check
  // is absent; never infer an answer to the old question.
  content.push(block("8  Lesson Summary",[heading("8  Lesson Summary"),text("Today we learned:"),...objectives.filter(r=>r.objective_text).map(r=>text("- "+r.objective_text))]));
  omissions.push("Original Exit Ticket has no matched answer; reused current central objectives recap");
 }
 return {id,title:meta.hub_title,year:meta.year_group,spec:meta.hub_spec_ref,content,answers,omissions};
}
const clean=s=>String(s).replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—−]/g,"-").replace(/→/g," -> ").replace(/←/g," <- ").replace(/↔/g," <-> ").replace(/≥/g,">=").replace(/≤/g,"<=").replace(/≠/g,"!=").replace(/≈/g," approximately ").replace(/✓/g,"[tick]").replace(/•/g,"-").replace(/…/g,"...").replace(/∑/g,"sum").replace(/∞/g,"infinity").replace(/([₀₁₂₃₄₅₆₇₈₉]+)/g,m=>"_"+[...m].map(x=>"0123456789"["₀₁₂₃₄₅₆₇₈₉".indexOf(x)]).join("")).replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻⁺ᵏᴱ]+)/g,m=>"^"+[...m].map(x=>"0123456789n-+kE"["⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻⁺ᵏᴱ".indexOf(x)]).join("")).replace(/ᵢₙ/g,"_in").replace(/ᵢ/g,"_i").replace(/ₙ/g,"_n").replace(/[⊕⊻]/g," XOR ").replace(/∧/g," AND ").replace(/∨/g," OR ").replace(/¬/g," NOT ").replace(/⇄/g," <-> ").replace(/↑/g," [up] ").replace(/↓/g," [down] ").replace(/↘/g," [down-right] ").replace(/↙/g," [down-left] ").replace(/↗/g," [up-right] ").replace(/↖/g," [up-left] ").replace(/⅛/g,"1/8").replace(/⁄/g,"/").replace(/─/g,"-").replace(/\u00a0/g," ").replace(/\t/g,"    ");
async function raster(v){
 const url=URL.createObjectURL(new Blob([v.svg],{type:"image/svg+xml"}));
 try{
  const img=new Image();img.src=url;await img.decode();
  const canvas=document.createElement("canvas");canvas.width=1600;canvas.height=Math.max(1,Math.round(1600*v.height/v.width));
  const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  const data=ctx.getImageData(0,0,canvas.width,canvas.height),d=data.data;
  for(let i=0;i<d.length;i+=4){const g=Math.round(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]);d[i]=d[i+1]=d[i+2]=g;}
  ctx.putImageData(data,0,0);return canvas.toDataURL("image/png");
 }finally{URL.revokeObjectURL(url);}
}
const LEFT=34,WIDTH=515,TOP=65,BOTTOM=793,ROOM=BOTTOM-TOP;
function measure(doc,group,size,compact=false,width=WIDTH){
 let y=0;const items=[];
 for(const item of group.items){
  if(item.type==="svg"){
   const limit=compact===2||compact>=5?300:compact===4?360:compact?410:width;
   const w=Math.min(width,Math.max(item.minWidth||0,Math.min(limit,item.width))),h=w*item.height/item.width;
   if(h>ROOM-28)throw Error("Oversize source diagram: "+item.label);
   doc.setFont("helvetica","normal");doc.setFontSize(9);const caption=doc.splitTextToSize(clean(item.label),width);
   items.push({...item,w,h,y,caption});y+=h+caption.length*11+6;continue;
  }
  const s=clean(item.s);
  need(!/[^\x09\x0a\x0d\x20-\x7e\u00a0-\u00ff]/.test(s),"Unsupported printable glyph in "+group.label+": "+[...new Set([...s].filter(c=>/[^\x09\x0a\x0d\x20-\x7e\u00a0-\u00ff]/.test(c)))].join(""));
  const font=item.heading?size+4:item.mono?size-.5:size;
  doc.setFont(item.mono?"courier":"helvetica",item.heading||item.bold?"bold":"normal");doc.setFontSize(font);
  const lines=doc.splitTextToSize(s,width-6).flatMap(line=>{if(doc.getTextWidth(line)<=width-3)return [line];const out=[];let piece="";for(const ch of line){if(piece&&doc.getTextWidth(piece+ch)>width-3){out.push(piece);piece="";}piece+=ch;}if(piece)out.push(piece);return out;}),line=font*(compact?1.14:1.23);
  items.push({...item,lines,font,line,y});y+=lines.length*line+(compact?2:item.heading?7:4);
 }
 return {...group,items,height:y+(compact?2:4)};
}
// Preserve original artwork and its caption alongside short teaching passages.
// Do not put code or a complex diagram into a narrow column.
function measurePaired(doc,g,size){
 const figs=g.items.filter(x=>x.type==="svg"),copy=g.items.filter(x=>x.type!=="svg");
 const normal=measure(doc,g,size,4);
 if(figs.some(x=>x.minWidth))return normal;
 if(figs.length!==1||!copy.length||copy.some(x=>x.mono||x.heading)||!["New Learning","5  I Do stage","6  We Do stage"].some(p=>g.label.startsWith(p)))return normal;
 const figure=figs[0],svg=new DOMParser().parseFromString(figure.svg,"image/svg+xml");
 const labels=[...svg.querySelectorAll("text,tspan")].filter(n=>n.textContent.trim());
 const fontSize=n=>{for(let p=n;p&&p.nodeType===1;p=p.parentElement){const v=p.getAttribute("font-size")||p.style?.fontSize;if(v){if(!/^\d+(?:\.\d+)?(?:px)?$/.test(v))return 0;return parseFloat(v);}}return 0;};
 const figWidth=Math.min(300,figure.width);
 if(labels.some(n=>fontSize(n)*figWidth/figure.width<8))return normal;
 const leftWidth=WIDTH-figWidth-12;
 if(leftWidth<180)return normal;
 const left=measure(doc,{...g,items:copy},size,4,leftWidth);
 const right=measure(doc,{...g,items:figs},size,5,figWidth);
 const height=Math.max(left.height,right.height)+2;
 if(height>=normal.height-10||height>ROOM)return normal;
 return {...g,height,parallel:true,items:[...left.items,...right.items.map(x=>({...x,x:leftWidth+12}))]};
}
// A long section may flow across pages, without deleting authored teaching.
function splitMeasured(groups){
 const result=[];
 for(const g of groups){
  if(g.height<ROOM*.65){result.push(g);continue;}
  let pack=[],height=0;
  const flush=()=>{if(pack.length)result.push({...g,items:pack,height:height+3});pack=[];height=0;};
  for(const [i,item] of g.items.entries()){
   const h=(g.items[i+1]?.y??g.height)-item.y;
   if(item.type==="svg"){if(height+h>ROOM*.65)flush();pack.push({...item,y:height});height+=h;continue;}
   const max=Math.max(1,Math.floor((ROOM*.6-5)/item.line));
   for(let at=0;at<item.lines.length;at+=max){
    const lines=item.lines.slice(at,at+max),part=lines.length*item.line+3;
    if(height+part>ROOM*.65)flush();
    pack.push({...item,lines,y:height});height+=part;
   }
  }
  flush();
 }
 return result;
}
// Compact fallback: allow natural paragraph/code continuation at line boundaries.
// Preserve measured height, keep figures and captions together and attach short
// headings to the first following content fragment instead of orphaning them.
function splitFine(groups){
 const out=[];let pending=[],height=0,label="";
 function add(item,h,name){if(!pending.length)label=name;pending.push({...item,y:height});height+=h;}
 function flush(){if(pending.length)out.push({label,items:pending,height});pending=[];height=0;label="";}
 for(const g of groups){
  if(g.parallel){flush();out.push(g);continue;}
  for(const [i,item] of g.items.entries()){
   const total=(g.items[i+1]?.y??g.height)-item.y;
   if(item.type==="svg"){add(item,total,g.label);flush();continue;}
   if(item.heading||(item.bold&&item.lines.length<=2)){add(item,total,g.label);continue;}
   const limit=item.mono?4:2;
   for(let at=0;at<item.lines.length;at+=limit){
    const lines=item.lines.slice(at,at+limit),last=at+lines.length===item.lines.length;
    const h=last?total-at*item.line:lines.length*item.line;
    add({...item,lines},h,g.label);flush();
   }
  }
 }
 flush();return out;
}
// Four pages first, then eight; final page is the separate answer/review key.
function partition(groups,pageCount){
 const n=groups.length,sums=[0];for(const g of groups)sums.push(sums.at(-1)+g.height);
 const goal=sums.at(-1)/pageCount,dp=Array.from({length:pageCount+1},()=>Array(n+1).fill(Infinity)),prev=Array.from({length:pageCount+1},()=>Array(n+1).fill(-1));dp[0][0]=0;
 for(let p=1;p<=pageCount;p++)for(let j=p;j<=n;j++)for(let i=p-1;i<j;i++){
  const h=sums[j]-sums[i];if(h>ROOM)continue;
  const cost=dp[p-1][i]+(h-goal)**2;
  if(cost<dp[p][j]){dp[p][j]=cost;prev[p][j]=i;}
 }
 if(!Number.isFinite(dp[pageCount][n]))return null;
 let j=n,pages=[];for(let p=pageCount;p>0;p--){const i=prev[p][j];pages.unshift(groups.slice(i,j));j=i;}
 return pages;
}
export async function render(data,jsPDF){
 const diagnostics=[];
 const maxQuestions=Math.min(4,data.answers.filter(x=>x.label.startsWith("You Do")).length);
 for(const pageCount of [4,8])for(let count=maxQuestions;count>=1;count--){
  const content=data.content.filter(g=>!g.label.startsWith("You Do Q")||Number(g.label.slice(8))<=count);
  const answer=data.answers.filter(g=>!g.label.startsWith("You Do Q")||Number(g.label.slice(8))<=count);
  for(const [size,compact] of [[11,false],[10.5,false],[10,false],[9.5,false],[9.5,true],[9.5,3],[9.5,4],[9.5,6],...(pageCount===8?[[9.5,2],[9.5,5]]:[])]){
   const doc=new jsPDF({unit:"pt",format:"a4",compress:true});
   const measured=content.map(g=>compact===6?measurePaired(doc,g,size):measure(doc,g,size,compact));
   const groups=compact>=3?splitFine(measured):compact?splitMeasured(measured):measured;
   const answerGroups=[block("9  Model Answers",[heading("9  Model Answers"),text("Check in green pen.")]),...answer,block("10  Review & Improve",[heading("10  Review & Improve"),text("Improve one answer, even if correct. Use additional paper if needed.")])].map(g=>measure(doc,g,size,compact===6?4:compact));
   const answerHeight=answerGroups.reduce((sum,g)=>sum+g.height,0);
   const pages=partition(groups,pageCount-1);
   diagnostics.push({pageCount,questionCount:count,font:size,compact,answerPageHeight:Math.round(answerHeight),teachingHeight:Math.round(groups.reduce((s,g)=>s+g.height,0)),overflowGroups:groups.filter(g=>g.height>ROOM).map(g=>g.label),teachingFits:!!pages});
   if(!pages||answerHeight>ROOM)continue;
   pages.push(answerGroups);
   for(const [i,page] of pages.entries()){
    if(i)doc.addPage();
    doc.setTextColor(0);doc.setDrawColor(0);doc.setFont("helvetica","bold");doc.setFontSize(12);
    doc.text("OCR "+(data.course==="J277"?"J277":"H446")+"  |  Lesson "+data.id+"  |  Year "+data.year,LEFT,25);
    doc.setFontSize(10);doc.setFont("helvetica","normal");doc.text(doc.splitTextToSize(clean(data.title),WIDTH),LEFT,40);
    doc.setDrawColor(120);doc.line(LEFT,53,LEFT+WIDTH,53);doc.line(LEFT,805,LEFT+WIDTH,805);doc.text("Synergy Computing  |  "+(i===pageCount-1?"Green pen":"Black pen")+"  |  "+(i+1)+" / "+pageCount,LEFT,820);
    let y=TOP;
    for(const g of page){
     for(const item of g.items){
      const yy=y+item.y,xx=LEFT+(item.x||0);
      if(item.type==="svg"){const png=await raster(item);doc.addImage(png,"PNG",xx,yy,item.w,item.h);doc.setFont("helvetica","normal");doc.setFontSize(9);doc.text(item.caption,xx,yy+item.h+9);continue;}
      doc.setFont(item.mono?"courier":"helvetica",item.heading||item.bold?"bold":"normal");doc.setFontSize(item.font);doc.text(item.lines,xx,yy+item.font,{lineHeightFactor:compact?1.14:1.23});
     }
     y+=g.height;
    }
    need(y<=BOTTOM,"Page "+(i+1)+" overflow");
   }
   need(doc.getNumberOfPages()===pageCount,"Physical page count differs from selected layout");
   doc.setProperties({title:(data.course==="J277"?"J277":"H446")+" Lesson "+data.id+" - "+data.title,subject:"Teacher review - current central lesson records"});
   return {pdf:doc.output("blob"),pages:pageCount,diagnostics,selectedQuestions:count,omissions:data.omissions,pageGroups:pages.map(p=>p.map(g=>g.label))};
  }
 }
 const last=diagnostics.at(-1);
 throw Error("Four/eight-page layout failed: "+JSON.stringify(last)+"; page capacity "+ROOM+"pt");
}
