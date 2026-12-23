// Generic opt-in lesson adapter for original lesson question records.
import {parseCurriculumCsv} from "/data/database/curriculum-csv.mjs";
import {RESPONSE_DATA_URL,responseIndex,resolveResponse,loadCanonicalResponse,mountResponseStepper,buildResponseStages} from "/assets/rhs-youdo/assessment-response-engine.mjs";
const need=(ok,msg)=>{if(!ok)throw Error(msg)},norm=s=>String(s??"").replace(/\s+/g," ").trim(),compact=s=>norm(s).replace(/[\s;,.]/g,"");
const get=async p=>{const r=await fetch(p,{cache:"no-store"});need(r.ok,"Unavailable: "+p);return r.text()};
let installation;
export function install(options={}){return installation??=installOnce(options)}
async function installOnce({ready=[]}={}){
 need(new URLSearchParams(location.search).get("assessment-variants")==="1","Preview not enabled");
 await Promise.all(ready);
 const [csv,v]=await Promise.all([get("/data/database/you_do.csv"),get(RESPONSE_DATA_URL)]);
 const data=JSON.parse(v),path=location.pathname.replace(/index\.html$/,""),bindings=data.bindings.filter(b=>b.lesson_path===path&&b.activation==="teacher_preview"&&b.source==="original_lesson");
 if(!bindings.length)return {connected:[]};
 // Existing timed/grouped and specialist navigation takes priority over preview binding.
 if(bindings.some(b=>["registered_prose","credited_code"].includes(b.layout))&&typeof h446SequentialQuestions==="function")need(h446SequentialQuestions(document.querySelector("#you-do")).length>0,"Existing specialist/timed navigation requires separate review");
 const legacy=bindings.some(b=>["credited_points","registered_prose"].includes(b.layout))?JSON.parse(await get("/data/database/h446-original-youdo-register.json")).placements:[];
 const all=parseCurriculumCsv(csv,["record_id","question_text","answer_text","marks_label"]),index=responseIndex(data),root=document.querySelector("#you-do"),cards=[...root.querySelectorAll(".youdo-question")],plans=[],seen=new Set();
 // Validate every requested card before any mutation; binding order is not identity.
 for(const binding of bindings){
  const id=binding.question_id;
  need(Number.isInteger(binding.question_index)&&binding.question_index>=0&&!seen.has(binding.question_index),"Invalid or duplicate source binding");seen.add(binding.question_index);
  const rows=all.filter(r=>r.record_id===id),row=rows[0];
  const {entry,record,config}=await loadCanonicalResponse(index,id,get);
  const card=cards[binding.question_index],prompt=card?.querySelector(binding.layout==="registered_prose"?".youdo-question-prompt h2,.youdo-question-prompt h3.question-text":".youdo-question-prompt h2"),solution=card?.querySelector(".youdo-solution");
  need(rows.length===1&&"/"+row.source_path.replace(/index\.html$/,"")===path&&row.question_stage===String(binding.question_index+1)&&(binding.layout==="registered_prose"?new RegExp("^(?:\\["+record.marks+"\\]|"+record.marks+" marks?)$","i").test(row.marks_label):row.marks_label===(["credited_points","credited_code"].includes(binding.layout)?entry?.record?.marks+" MARKS":"["+entry?.record?.marks+"]"))&&row.question_text===entry?.source_question&&row.answer_text===entry.source_rule&&entry.record.rhs_verified_marking_rule===row.answer_text&&entry.record.rhs_question_text===row.question_text&&resolveResponse(index,entry.record),"Source changed");
  need(cards.length===binding.expected_question_count&&card&&prompt&&solution&&!card.querySelector(binding.layout==="credited_code"?"table,svg,img,figure,canvas,iframe,video,.rhs-feedback-model":"pre,code,table,svg,img,figure,.rhs-feedback-model"),"Original lesson changed: "+id);
  if(["credited_points","registered_prose"].includes(binding.layout)){
   const registered=legacy.filter(p=>p.recordId===id),p=registered[0];
   need(registered.length===1&&p.lesson===entry.lesson_id&&p.stage===binding.question_index+1&&p.cardCount===cards.length&&p.question===row.question_text&&p.answer===row.answer_text,"Legacy source registration changed");
   need(Object.entries(p.identity).every(([k,v])=>row[k]===v),"Legacy source identity changed");
   if(binding.layout==="credited_points"){
   const heading=solution.querySelector(":scope > strong"),list=solution.querySelector(":scope > ul.rhs-credited-points"),points=[...(list?.querySelectorAll(":scope > li")??[])];
   const prefix="WORKED ANSWER · "+record.marks+" MARKS ";
   const parts=row.answer_text.startsWith(prefix)?row.answer_text.slice(prefix.length).split(/\s*\[1\]\s*/):[];
   need(parts.length===Number(record.marks)+1&&parts.pop()===""&&heading&&list&&solution.children.length===2&&norm(heading.textContent)===prefix.trim()&&points.length===parts.length&&points.every((li,i)=>norm(li.querySelector(".rhs-credited-text")?.textContent)===norm(parts[i])&&norm(li.querySelector(".rhs-credited-mark")?.textContent)==="[1]"),"Legacy marking points changed");
   }
   need(!card.dataset.rhsBankId,"Bank card cannot be replaced by an original model");
   need(norm(card.querySelector(".youdo-question-prompt")?.textContent)===norm(p.prompt.text)&&norm(solution.textContent)===norm(p.solution.text),"Legacy classroom source changed: "+id);
  }else if(binding.layout==="credited_code"){
   const q=card.querySelector(".youdo-question-prompt"),heading=solution.querySelector(":scope > strong"),list=solution.querySelector(":scope > ul.rhs-credited-points"),points=[...(list?.querySelectorAll(":scope > li")??[])];
   const sourceQ=JSON.parse(row.question_code),sourceA=JSON.parse(row.answer_code),readCode=n=>[...n.querySelectorAll("pre")].map(p=>p.querySelector(":scope > code")?.textContent??p.textContent);
   const marks=points.map(li=>[li.querySelector(".rhs-credited-text")?.textContent,li.querySelector(".rhs-credited-mark")?.textContent]);
   need(!card.dataset.rhsBankId&&row.question_visuals==="[]"&&row.answer_visuals==="[]"&&sourceQ.length===1&&sourceA.length===1&&JSON.stringify(sourceQ)===JSON.stringify(entry.source_question_code)&&JSON.stringify(sourceA)===JSON.stringify(entry.source_answer_code)&&JSON.stringify(readCode(q))===JSON.stringify(sourceQ)&&JSON.stringify(readCode(solution))===JSON.stringify(sourceA),"Code source changed: "+id);
   // The existing controller moves scenario paragraphs before the task heading, after the code. Compare the exact content in source order without modifying the displayed prompt.
   const phase=q.querySelector(":scope > .phase-tag"),contexts=[...q.querySelectorAll(":scope > .rhs-y13-context")],codeBlocks=[...q.querySelectorAll(":scope > pre")];
   need(phase&&contexts.length===1&&codeBlocks.length===1&&[...q.children].every(n=>n===phase||n===prompt||contexts.includes(n)||codeBlocks.includes(n)),"Unexpected code prompt elements: "+id);
   const renderedPrompt=norm([phase.textContent,...contexts.map(n=>n.textContent),...sourceQ,prompt.textContent].join(" ")),renderedRule=norm([heading?.textContent,sourceA[0],...marks.map(x=>x.join(" "))].join(" "));
   need(renderedPrompt===row.question_text,"Code question text changed: "+id+" "+JSON.stringify({rendered:renderedPrompt,expected:row.question_text}));
   need(heading&&list&&marks.length===Number(record.marks)&&marks.every(([t,m])=>t&&m==="[1]")&&renderedRule===row.answer_text,"Code marking source changed: "+id+" "+JSON.stringify({rendered:renderedRule,expected:row.answer_text}));
   need([...solution.children].every(n=>n===heading||n===list||n.matches("pre")||n.matches("button[data-classroom-zoom]")),"Unexpected code answer elements: "+id+" "+[...solution.children].map(n=>n.tagName+"."+n.className).join(", "));
   need(record.model_student_answer===sourceA[0]||config.format==="mixed"&&record.model_student_answer.startsWith(sourceA[0]+"\n"),"Model code changed: "+id);
  }else{
   need(!binding.layout&&norm(prompt.textContent)===entry.source_prompt&&compact(solution.textContent)===compact(row.answer_text),"Original lesson changed");
  }
  // Precompute to validate evidence before any card changes.
  const stages=buildResponseStages(record,config,index);
  plans.push({id,card,solution,stages});
 }
 const sheets=["unannotated-model-answer.css","exam-feedback-preview.css","banded-response-preview.css","assessment-annotation-layout.css"].map(name=>{const el=document.createElement("link");el.rel="stylesheet";el.href="/assets/rhs-youdo/"+name;return el});
 await Promise.all(sheets.map(el=>new Promise((resolve,reject)=>{el.onload=resolve;el.onerror=reject;document.head.append(el)}))).catch(e=>{sheets.forEach(el=>el.remove());throw e});
 const style=document.createElement("style");style.textContent=`
 @media(min-width:901px){#you-do[data-answer-mode="true"] .assessment-variant-card:not([hidden]){grid-template-columns:minmax(0,2fr) minmax(0,3fr)!important}}
 #you-do .assessment-variant-card .assessment-layout{display:block;min-width:0}
 #you-do .assessment-variant-card .assessment-variant-title{font:700 clamp(18px,1.4vw,24px)/1.3 Arial,sans-serif;color:#214b35;margin:0 0 .6rem}
 #you-do .assessment-variant-card .assessment-variant-scheme{border-top:1px solid #d7ddd8;padding-top:1rem;font-size:clamp(19px,1.5vw,24px);line-height:1.45}
 #you-do .assessment-variant-card .assessment-variant-scheme p{white-space:pre-wrap;overflow-wrap:anywhere}
 #you-do .assessment-variant-card .assessment-layout [hidden]{display:none!important}
 `;document.head.append(style);
 const connected=[];
 for(const {id,card,solution,stages} of plans){
  const mounted=mountResponseStepper({card,solution,preparedStages:stages});
  const observer=new MutationObserver(()=>{if(card.hidden||solution.hidden||root.dataset.answerMode!=="true")mounted.reset()});
  observer.observe(card,{attributes:true,attributeFilter:["hidden"]});observer.observe(solution,{attributes:true,attributeFilter:["hidden"]});observer.observe(root,{attributes:true,attributeFilter:["data-answer-mode"]});
  connected.push({id,stages:mounted.stages});
 }
 if(typeof updateControl==="function")updateControl();
 return {...(connected.length===1?connected[0]:{}),connected};
}
