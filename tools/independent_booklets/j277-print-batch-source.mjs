/* Shared, fail-closed Year 11 print adapter. Read the existing central records
 * and the same artwork owners and diagram renderer as the classroom.
 * This is an opt-in review consumer, not a new source of curriculum content.
 */
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {buildDatabase,summaryData} from "../../assets/h446-lesson/exit-summary.js";
import {visualMarkingSvg} from "../../assets/rhs-youdo/visual-marking.mjs";
import {derivePrintContent,printSources,selectPrintRecords} from "./derive-print-content.mjs";
const require=(condition,message)=>{if(!condition)throw Error(message)};
export const batchIds=Array.from({length:164},(_,i)=>String(i+1).padStart(3,"0"));
export const batchSources=printSources;
import {supportsWorkedModel} from "./print-worked-representations.mjs";
const entities=s=>String(s).replace(/&(?:amp|quot|lt|gt|#39|apos);/g,x=>({"&amp;":"&","&quot;":'"',"&lt;":"<","&gt;":">","&#39;":"'","&apos;":"'"}[x]));
export function projectBatchPrint(s,id,draw){
 require(batchIds.includes(id)&&id!=="137","Outside batch source scope");
 const printContent=derivePrintContent(s,id);
 const rows=(k,fields=[])=>{
  const records=selectPrintRecords(printContent,k,{scope:"current_source"});
  // Skills Lab records are explicitly classified separately; keep them in
  // the existing example validation instead of silently dropping them.
  if(k==="we_do")records.push(...selectPrintRecords(printContent,k,{scope:"interactive_extension"}));
  require(records.every(r=>fields.every(field=>Object.hasOwn(r,field))),"Missing Print source fields: "+k);
  return records;
 };
 const ordered=(r,k,fields,label)=>{
  r=r.slice().sort((a,b)=>+a[k]-+b[k]);
  require(r.length&&r.every((v,i)=>+v[k]===i+1&&fields.every(f=>v[f]?.trim())),"Incomplete or unordered "+label);return r;
 };
 const meta=rows("lessons",["hub_title","hub_spec_ref","route_status"]);
 require(meta.length===1&&meta[0].route_status==="mapped"&&meta[0].hub_title&&meta[0].year_group==="11","Specialist/protected lesson");
 const lesson=selectPrintRecords(printContent,"placement",{scope:"placement"});
 require(lesson.length===1&&lesson[0].year11_preview_delivery_mode==="retain_code_first_and_check_replace_archived_old_exam_questions_teacher_preview_only"&&lesson[0].code_first_master_entry===id,"No reconciled current Year 11 question placement");
 const placement=lesson[0],slots=placement.additional_exam_practice;
 require(Array.isArray(slots)&&slots.length>0&&slots.length<=6&&new Set(slots.map(x=>x.rhs_question_id)).size===slots.length,"Missing or unsupported question placement");
 require(slots.every(q=>["no_visual_needed","requires_source_figure_review"].includes(q.visual_decision)),"Unsupported assessment visual decision");
 const ownerPath="lessons/j277/autumn2-"+id+".json";
 require(placement.lesson_content_source===ownerPath,"Unexpected lesson owner");
 const owner=JSON.parse(s.owner)[id];
 require(owner?.t===meta[0].hub_title&&!owner.isAssessment&&!owner.doNowModelPilot&&(!owner.codeModelling||owner.codeModelling.mode==="persistent-code"),"Specialist example structure");
 const objectives=ordered(rows("objectives",["objective_order","objective_text"]),"objective_order",["objective_text"],"objectives").map(r=>r.objective_text);
 const vocabulary=ordered(rows("vocabulary",["term_order","term","definition"]),"term_order",["term","definition"],"vocabulary").map(r=>[r.term,r.definition]);
 const knowledgeRows=ordered(rows("knowledge",["stage_order","stage_title","teaching_text"]),"stage_order",["stage_title","teaching_text"],"New Learning");
 require(knowledgeRows.length>=2&&knowledgeRows.length<=6&&owner.visuals?.length===knowledgeRows.length,"Unsupported learning-stage structure");
 const knowledge=knowledgeRows.map(r=>[r.stage_title,r.teaching_text+(r.worked_text_example?"\n"+r.worked_text_example:"")]);
 const retrieval=ordered(rows("recall",["question_number","question_id","format","question","answer"]),"question_number",["question_id","format","question"],"Do Now");
 require(retrieval.length===4&&retrieval.every((r,i)=>r.question_id==="J277-L"+id+"-Q"+(i+1)&&!r.question_resources_json),"Do Now question-data requires exact print support");
 require(retrieval[0].format==="true_false"&&["True","False"].includes(retrieval[0].answer)&&retrieval[1].format==="mcq","Unsupported retrieval structure");
 const options=JSON.parse(retrieval[1].options_json);
 require(options.length===4&&options["ABCD".indexOf(retrieval[1].correct_option)]===retrieval[1].answer,"MCQ answer mismatch");
 const worked={};
 retrieval.forEach((r,i)=>{
  if(r.format==="worked_answer"){
   const m=JSON.parse(r.worked_answer_json);
   // Print may select fewer recall items; omit an unsupported worked item
   // and its matching answer, never replace it with an invented solution.
   if(!supportsWorkedModel(m)){r.printOmit=true;return;}
   worked[r.question_id]={...m,canonicalAnswer:r.answer};
  }else require(r.answer?.trim()&&["true_false","mcq","constructed_response","authored_fallback"].includes(r.format),"Unsupported retrieval format");
 });
 const examples={},excludedExampleOrders=new Map();
 const models={i_do:owner.codeModelling?.ido,we_do:owner.codeModelling?.wedo?.[0]};
 const norm=x=>String(x??"").replace(/\s+/g," ").trim();
 const normalizedCode=x=>String(x??"").replace(/\u00a0/g," ").split("\n").map(l=>l.trimEnd()).join("\n");
 for(const k of ["i_do","we_do"]){
  const all=rows(k,["example_order","stage_order","prompt","stage_text","stage_code","reference_code","example_kind"]);
  const primary=ordered(all.filter(x=>x.example_order==="1"),"stage_order",["prompt","stage_text"],k);
  require(primary.length<=16,"Too many example stages");
  excludedExampleOrders.set(k.replace("_","-"),new Set(all.filter(x=>x.example_order!=="1"&&x.example_kind!=="skills_builder").map(x=>x.example_order)));
  if(models[k]){
   const m=models[k];
   require(m.question?.trim()&&typeof m.scaffold==="string"&&m.steps?.length===primary.length,"Persistent-code source shape changed");
   // Use the first complete guided example; further examples stay in the classroom.
   const steps=primary.map((row,i)=>{
    const stage=m.steps[i],code=JSON.parse(row.stage_code),reference=JSON.parse(row.reference_code);
    require(row.prompt.startsWith(m.question)&&stage.title&&stage.explanation&&typeof stage.code==="string"&&norm(row.stage_text).includes(norm(stage.title))&&norm(row.stage_text).includes(norm(stage.explanation))&&code.length===1&&normalizedCode(code[0])===normalizedCode(stage.code),"Central code stage differs: "+k+" "+(i+1));
    require(reference.length===0||reference.length===1&&normalizedCode(reference[0])===normalizedCode(m.scaffold),"Central starter differs");
    return {text:stage.title+": "+stage.explanation,code:code[0],outputSvg:stage.outputSvg||null};
   });
   examples[k]={prompt:m.question,steps,coding:true,starter:m.scaffold,showStarter:m.showStarter!==false,initialPrompt:m.initialPrompt||null,contextSvg:m.contextSvg||null,onlineSkill:all.some(x=>x.example_kind==="skills_builder")};
   continue;
  }
  require(primary.every(x=>JSON.parse(x.stage_code).length===0&&JSON.parse(x.reference_code).length===0),"Code/trace example requires exact print support");
  const headings=k==="i_do"?owner.m?.headings:owner.wSteps?.[0]?.map(x=>x[0]);
  const prefix=k==="i_do"?owner.m?.title:"Solve the different example together";
  require(prefix&&headings?.length===primary.length&&primary.every((r,i)=>r.prompt===primary[0].prompt&&r.prompt.startsWith(prefix)&&r.stage_text.startsWith(headings[i])),"Example structure or headings changed");
  examples[k]={prompt:primary[0].prompt.slice(prefix.length),steps:primary.map((x,i)=>({text:x.stage_text.slice(headings[i].length)})),onlineSkill:all.some(x=>x.example_kind==="skills_builder")};
  require(examples[k].prompt.trim()&&examples[k].steps.every(x=>x.text.trim()),"Empty example");
 }
 // Reconcile every stage against the existing visual inventory, preserving
 // exact authored SVGs or invoking the classroom's existing diagram function.
 const inventory=rows("artwork",["asset_id","phase","stage_order","label","asset_type"]).filter(r=>["new-learning","i-do","we-do"].includes(r.phase)&&!excludedExampleOrders.get(r.phase)?.has(r.example_order));
 const seen=new Set(),artwork=[];
 const drawSvg=(v)=>{
  require(v&&typeof draw==="function","Missing teaching diagram");
  const family=v.y11||(typeof v.year11==="string"&&v.year11);
  require(family,"Unsupported teaching diagram family");
  const html=draw({...v,y11:family});
  const match=typeof html==="string"&&html.match(/<svg\b[\s\S]*?<\/svg>/g);
  require(match?.length===1,"Existing diagram renderer returned no unique SVG");
  return match[0];
 };
 function add(phase,stage,svg){
  require(typeof svg==="string"&&svg.startsWith("<svg ")&&svg.endsWith("</svg>"),"Unresolved artwork "+phase+" "+stage);
  const label=entities(svg.match(/aria-label="([^"]*)"/)?.[1]||"");
  const match=inventory.find(r=>!seen.has(r.asset_id)&&r.phase===phase&&r.label===label&&(phase==="new-learning"?r.asset_type==="static_svg":r.asset_type==="staged_svg"&&+r.stage_order===stage&&r.example_order==="1"));
  require(match,"Artwork no longer matches inventory: "+phase+" "+stage+" "+label);
  seen.add(match.asset_id);artwork.push({id:match.asset_id,phase,stage,label,svg});
 }
 const learningCode={};
 owner.visuals.forEach((v,i)=>{
  require(v&&!v.flowchartCode,"New Learning code/visual requires exact print support");
  if(v.nlCodeVisual){
   const m=v.nlCodeVisual;
   require(v.approvedFlowchartSvg&&Array.isArray(m.code)&&m.code.length&&m.code.every(l=>typeof l==="string")&&(!m.execution||m.execution.every(frame=>typeof frame.description==="string"&&frame.values&&typeof frame.values==="object")),"Unsupported New Learning code model");
   learningCode[i+1]={code:m.code.join("\n"),execution:m.execution||[]};
  }
  // Two known classroom-native teaching diagrams have no year11 renderer
  // family. Use their exact registered description as a paper representation.
  if(!v.approvedFlowchartSvg&&((id==="140"&&i===2&&v==="compression")||(id==="145"&&i===2&&v.layout==="logic-not"&&v.boxes?.join(",")==="A,NOT A"))){
   const label=id==="140"?"Lossless compression can restore an original text file exactly, whereas lossy compression reduces size by permanently discarding some image detail.":"NOT GATE · INVERT: A, NOT A";
   const record=inventory.find(r=>r.phase==="new-learning"&&r.asset_type==="static_svg"&&r.label===label&&!seen.has(r.asset_id));
   require(record,"Missing registered teaching diagram description");
   seen.add(record.asset_id);
   artwork.push({id:record.asset_id,phase:"new-learning",stage:i+1,label,table:id==="145"?{title:v.title,columns:["A","NOT A"],rows:[["0","1"],["1","0"]],note:v.foot}:{columns:["Compression"],rows:[[label]]}});
  }else add("new-learning",i+1,v.approvedFlowchartSvg||drawSvg(v));
 });
 for(const [phase,v,k] of [["i-do",owner.idoVisual,"i_do"],["we-do",owner.wVisuals?.[0],"we_do"]]){
  if(examples[k].coding){
   const model=examples[k],registered=inventory.filter(x=>x.phase===phase);
   for(const row of registered.filter(x=>x.asset_type==="interactive_stepper")){
    require(!row.label&&+row.stage_order>=0&&+row.stage_order<=model.steps.length,"Unreconciled code stepper inventory");
    seen.add(row.asset_id);
   }
   if(model.contextSvg){
    const label=entities(model.contextSvg.match(/aria-label="([^"]*)"/)?.[1]||"");
    const record=registered.find(x=>x.asset_type==="static_svg"&&x.label===label&&!seen.has(x.asset_id));
    require(record,"Missing code scenario image");seen.add(record.asset_id);
    const asset={id:record.asset_id,phase,stage:0,label,svg:model.contextSvg};model.context=asset;artwork.push(asset);
   }
   model.steps.forEach((stage,i)=>{if(stage.outputSvg){
    add(phase,i+1,stage.outputSvg);stage.output=artwork.at(-1);
   }});
   continue;
  }
  require(v,"Missing "+phase+" artwork");
  examples[k].steps.forEach((_,i)=>{
   const spec={...v,focus:i,...(phase==="i-do"&&v.rich?{rich:{...v.rich,focus:i,phase:"model"}}:{})};
   add(phase,i+1,v.artworkStages?.[i]||drawSvg(spec));
  });
 }
 require(seen.size===inventory.length&&new Set(artwork.map(x=>x.id)).size===artwork.length,"Unaccounted teaching artwork");
 const bank=selectPrintRecords(printContent,"bank",{scope:"teacher_review_candidate",phase:"You Do"});
 const points=JSON.parse(s.points),bands=JSON.parse(s.bands);
 const questions=slots.map(slot=>{
  const r=bank.filter(x=>x.rhs_question_id===slot.rhs_question_id);
  require(r.length===1,"Missing unique exam-bank question");const q=r[0],marks=Number(q.marks);
  require(marks===Number(slot.marks)&&marks>=1&&marks<=8&&q.ocr_reference===slot.ocr_reference&&q.model_student_answer?.trim()&&q.rhs_verified_marking_rule?.trim()&&/^verified_/.test(q.rhs_answer_verification_status),"Exam-bank identity or marking changed");
  const figureRequired=slot.visual_decision==="requires_source_figure_review";
  require(figureRequired?["requires_source_figure_review","svg_required"].includes(q.visual_status)&&Boolean(q.rhs_visual_question_svg||q.rhs_visual_answer_svg):q.visual_status==="not_required"&&!q.rhs_visual_question_svg&&!q.rhs_visual_answer_svg,"Assessment figure mismatch");
  const point=points[q.rhs_question_id],band=bands[q.rhs_question_id];
  require(!(point&&band)&&(!point||["prose","code","mixed"].includes(point.format)),"Unsupported answer annotation format");
  return {id:q.rhs_question_id,prompt:q.rhs_question_text,marks,model:q.model_student_answer,rule:q.rhs_verified_marking_rule,scheme:point?"point":band?"banded":"plain",annotation:point||band||null,
   figurePaths:{question:q.rhs_visual_question_svg||null,answer:q.rhs_visual_answer_svg||null}};
 });
 const code=selectPrintRecords(printContent,"code",{scope:"current_source"})[0];
 require(code?.lesson===id&&["OCR ERL","SQL"].includes(code.language)&&["task","starter","model","expected"].every(k=>typeof code[k]==="string"&&code[k].trim()),"Missing current Code First");
 if(code.paired_tasks)require(code.paired_tasks.every(task=>["task","starter","model","expected"].every(k=>typeof task[k]==="string"&&task[k].trim())),"Unsupported paired Code First");
 // Preserve the existing authored Exit Ticket for independent print.
 require(Array.isArray(owner.x)&&typeof owner.x[0]==="string"&&owner.x[0].trim()&&typeof owner.x[1]==="boolean","Missing authored Exit Ticket");
 const summary=summaryData(buildDatabase(s.lessons,s.objectives,s.vocabulary),"J277",id);
 require(summary?.objectives.length&&(summary.preview||id==="164"),"Missing Lesson Summary");
 return {course:"J277",lesson:id,title:meta[0].hub_title,spec:meta[0].hub_spec_ref,status:"review_only",canPublish:false,batch:true,
  yearGroup:meta[0].year_group,objectives,vocabulary,knowledge,learningCode,retrieval,worked,examples,visual:{artwork},exitCheck:{statement:owner.x[0],answer:owner.x[1]},printContent:printContent.map(({record,...row})=>row),
  assessment:{code,questions},exit:{learnedHeading:"Today we learned…",learned:summary.objectives,nextHeading:"Next lesson…",next:summary.preview,fullyCentral:true}};
}
// Project only the known two-column worksheet format into a print-native
// table. Other diagrams and verified visual marks retain their original SVG.
function worksheetTable(svg){
 const xml=new DOMParser().parseFromString(svg,"image/svg+xml");
 if(xml.querySelector("parsererror,script,foreignObject,image,circle,ellipse,polygon,polyline,use,g,tspan"))return null;
 const labels=[...xml.querySelectorAll("text")].map(node=>({x:Number(node.getAttribute("x")),y:Number(node.getAttribute("y")),value:node.textContent.trim()})).filter(x=>x.value&&!/^RHS J277\s*[·|]/.test(x.value));
 if(labels.some(x=>!Number.isFinite(x.x)||!Number.isFinite(x.y)))return null;
 const headers=[
  ["PROMPT / ROW","YOUR ANSWER"],["PROMPT / ROW","ACCEPTABLE ANSWER"],
  ["Characteristic","Language"],["Change","Effects"],
  ["Test category","Value (cm)","Expected result"]
 ];
 const ys=[...new Set(labels.map(x=>x.y))].sort((a,b)=>a-b);
 const groups=ys.map(y=>labels.filter(x=>x.y===y).sort((a,b)=>a.x-b.x));
 const index=groups.findIndex(g=>headers.some(h=>h.length===g.length&&h.every((v,i)=>v===g[i].value)));
 if(index<1||index>2)return null;
 const header=groups[index],before=groups.slice(0,index).flat(),rows=groups.slice(index+1);
 if(before.length!==index||!rows.length||rows.some(row=>row.length!==header.length||row.some((c,i)=>Math.abs(c.x-header[i].x)>8)))return null;
 return {title:before[0].value,note:before[1]?.value||"",columns:header.map(c=>c.value),rows:rows.map(row=>row.map(c=>c.value))};
}
// Older classroom records use different authored layouts. Use the central
// text and the first complete worked/guided example, not guessed mappings.
// Only self-contained question/answer pairs are eligible for this fallback.
function projectTextHandout(s,id){
 const content=derivePrintContent(s,id);
 const rows=(k,scope="current_source",phase=null)=>selectPrintRecords(content,k,{scope,phase});
 const meta=rows("lessons")[0],owner=JSON.parse(s.owner||"{}")[id]||{};
 let exit=owner.x;
 if(s.staticExit){
  const doc=new DOMParser().parseFromString(s.staticExit,"text/html");
  if(id==="001"){const q=doc.querySelector(".exit-yn-question-stage .exit-yn-question"),answer=doc.querySelector(".exit-yn-answer-stage .exit-yn-choices");if(q&&answer?.getAttribute("aria-label")==="Correct answer: Yes")exit=[q.textContent.trim().replace(/^Is (.*)\?$/,"$1 is correct."),true];}
  if(id==="002"){const q=doc.querySelector("#exit .exit-check-question"),section=doc.querySelector("#exit");if(q&&section?.dataset.exitCorrect==="yes")exit=[q.textContent.trim(),true];}
  if(id==="003"){const section=doc.querySelector("[data-label=\"Exit Ticket\"]"),q=section?.querySelector(".exit-grid .card p"),answer=section?.querySelector("[data-reveal-group=exit] .step strong");if(q&&answer?.textContent.trim()==="False.")exit=[q.textContent.trim().replace(/^True or False:\s*/i,""),false];}
 }
 if(id==="001"&&exit?.[1]===true)exit=["255 is the largest unsigned number that can be stored in 8 bits.",true];
 require(meta?.route_status==="mapped"&&!owner?.isAssessment&&!/\bassessment\b|timed paper|target setting|assessment feedback/i.test(meta.hub_title),"Specialist assessment or feedback lesson");
 require(Array.isArray(exit)&&typeof exit[0]==="string"&&typeof exit[1]==="boolean","No authored Exit Ticket in supported source");
 const objectives=rows("objectives").sort((a,b)=>+a.objective_order-+b.objective_order).map(r=>r.objective_text);
 const vocabulary=rows("vocabulary").sort((a,b)=>+a.term_order-+b.term_order).map(r=>[r.term,r.definition]);
 const kr=rows("knowledge").sort((a,b)=>+a.stage_order-+b.stage_order);
 require(objectives.length&&vocabulary.length&&kr.length&&kr.every(r=>r.stage_title&&r.teaching_text),"Incomplete central teaching records");
 const knowledge=kr.map(r=>[r.stage_title,r.teaching_text+(r.worked_text_example?"\n"+r.worked_text_example:"")]);
 const artwork=[],learningCode={},inventory=rows("artwork").filter(r=>r.phase==="new-learning"&&r.asset_type==="static_svg");
 kr.forEach((r,i)=>{
  const v=owner.visuals?.[i],svg=v?.approvedFlowchartSvg;
  if(typeof svg==="string"&&svg.startsWith("<svg ")&&svg.endsWith("</svg>")){
   const label=entities(svg.match(/aria-label="([^"]*)"/)?.[1]||"");
   const rec=inventory.find(x=>x.label===label&&!artwork.some(a=>a.id===x.asset_id));
   if(rec)artwork.push({id:rec.asset_id,phase:"new-learning",stage:i+1,label,svg});
  }
  const m=v?.nlCodeVisual;
  if(Array.isArray(m?.code)&&m.code.length&&m.code.every(x=>typeof x==="string"))learningCode[i+1]={code:m.code.join("\n"),execution:[]};
 });
 const retrieval=rows("recall").sort((a,b)=>+a.question_number-+b.question_number),worked={};
 require(retrieval.length===4,"Missing central retrieval records");
 for(const r of retrieval){
  if(r.question_resources_json){r.printOmit=true;continue;}
  if(r.format==="worked_answer"){
   const m=JSON.parse(r.worked_answer_json||"null");
   if(m&&supportsWorkedModel(m))worked[r.question_id]={...m,canonicalAnswer:r.answer};else r.printOmit=true;
  }else if(!r.answer?.trim()||!["true_false","mcq","constructed_response","authored_fallback"].includes(r.format))r.printOmit=true;
 }
 require(retrieval.filter(r=>!r.printOmit).length>=2,"Insufficient printable recall pairs");
 const examples={};
 for(const k of ["i_do","we_do"]){
  let primary=rows(k).filter(r=>r.example_order==="1"&&r.example_kind!=="protected").sort((a,b)=>+a.stage_order-+b.stage_order);
  // Earlier lessons store the guided walkthrough as a Skills Builder.
  // Include its authored first walkthrough, not the subsequent online task.
  if(k==="we_do"&&!primary.length){
   primary=rows(k,"interactive_extension").filter(r=>r.example_order==="1"&&r.example_kind==="skills_builder"&&r.prompt?.startsWith("Work it out together")).sort((a,b)=>+a.stage_order-+b.stage_order);
  }
  require(primary.length&&primary.every(r=>r.prompt?.trim()&&r.stage_text?.trim()),"Incomplete first example: "+k);
  const m=k==="i_do"?owner.codeModelling?.ido:owner.codeModelling?.wedo?.[0];
  if(m?.question&&m.steps?.length&&m.steps.every(st=>typeof st.code==="string"&&st.explanation)){
   examples[k]={prompt:m.question,steps:m.steps.map(st=>({text:(st.title?st.title+": ":"")+st.explanation,code:st.code})),coding:true,starter:m.scaffold||"",showStarter:m.showStarter!==false,initialPrompt:m.initialPrompt||null};
  }else{
   const steps=primary.map(r=>{const code=JSON.parse(r.stage_code||"[]");return {text:r.stage_text+(code.length?"\n"+code.join("\n"):"")};});
   examples[k]={prompt:primary[0].prompt,steps};
  }
 }
 let code=rows("code")[0];
 if(id==="078"&&!code&&owner.k?.code&&owner.k.p?.length>=2&&owner.k.a?.startsWith("Original output: 15."))code={lesson:id,language:"OCR ERL",task:owner.k.p.slice(0,2).join(" "),starter:owner.k.code,model:owner.k.code,expected:owner.k.a.split(" A negative value")[0]};
 require(code?.lesson===id&&["OCR ERL","SQL"].includes(code.language)&&["task","starter","model","expected"].every(k=>typeof code[k]==="string"&&code[k].trim()),"Missing current Code First");
 const points=JSON.parse(s.points),bands=JSON.parse(s.bands),questions=[];
 // Prefer placed bank questions with no dependent figure and verified answers.
 for(const q of rows("bank","teacher_review_candidate","You Do")){
  const figure=Boolean(q.rhs_visual_question_svg||q.rhs_visual_answer_svg),allowFigure=["107","115"].includes(id)&&figure&&["requires_source_figure_review","svg_required"].includes(q.visual_status);
  if((!allowFigure&&(q.visual_status!=="not_required"||figure))||!/^verified_/.test(q.rhs_answer_verification_status)||!q.model_student_answer?.trim()||!q.rhs_verified_marking_rule?.trim())continue;
  const point=points[q.rhs_question_id],band=bands[q.rhs_question_id];
  if(point&&band)continue;
  questions.push({id:q.rhs_question_id,prompt:q.rhs_question_text,marks:Number(q.marks),model:q.model_student_answer,rule:q.rhs_verified_marking_rule,scheme:point?"point":band?"banded":"plain",annotation:point||band||null,figurePaths:{question:q.rhs_visual_question_svg||null,answer:q.rhs_visual_answer_svg||null}});
 }
 // When no mapped bank items are printable, retain actual paired classroom
 // questions and model answers. Do not claim independent OCR verification.
 if(!questions.length)for(const q of rows("you_do","existing_classroom_snapshot")){
  if(q.record_type!=="exam_question"||q.granularity!=="individual_question"||q.mapping_status!=="live_prompt_match"||!q.question_text?.trim()||!q.answer_text?.trim())continue;
  if(JSON.parse(q.question_visuals||"[]").length||JSON.parse(q.question_code||"[]").length||JSON.parse(q.answer_visuals||"[]").length||JSON.parse(q.answer_code||"[]").length)continue;
  const mark=/^(\d+)\s*MARKS?\b/i.exec(q.marks_label||"");
  const marker="MODEL ANSWER · MARKING POINTS",pos=q.answer_text.indexOf(marker);
  if(pos<0)continue;
  const model=q.answer_text.slice(pos+marker.length).trim();
  if(!model)continue;
  const prompt=q.question_text.replace(/^\d+\s*MARKS?\s*/i,"");
  questions.push({id:q.record_id,prompt,marks:mark?Number(mark[1]):null,model,rule:"",scheme:"classroom",figurePaths:{question:null,answer:null}});
 }
 if(!questions.length&&["078","095"].includes(id)&&Array.isArray(owner.e))for(const [i,pair] of owner.e.entries()){
  if(!Array.isArray(pair)||pair.length!==2||!pair.every(x=>typeof x==="string"&&x.trim()))continue;
  const mark=/\[(\d+)\s*marks?\]/i.exec(pair[0]);if(!mark)continue;
  questions.push({id:"J277-"+id+"-authored-"+(i+1),prompt:pair[0],marks:Number(mark[1]),model:pair[1],rule:"",scheme:"classroom",figurePaths:{question:null,answer:null}});
 }
 require(questions.length,"No self-contained matched practice question");
 const summary=summaryData(buildDatabase(s.lessons,s.objectives,s.vocabulary),"J277",id);
 require(summary?.objectives?.length,"Missing Lesson Summary");
 return {course:"J277",lesson:id,title:meta.hub_title,spec:meta.hub_spec_ref,status:"review_only",canPublish:false,batch:true,paperSnapshot:true,yearGroup:meta.year_group,objectives,vocabulary,knowledge,learningCode,retrieval,worked,examples,visual:{artwork},exitCheck:{statement:exit[0],answer:exit[1]},assessment:{code,questions:questions.slice(0,3)},exit:{learned:summary.objectives,next:summary.preview||null,fullyCentral:true}};
}
export async function loadBatchPrint(fetchSource,id,draw){
 require(batchIds.includes(id),"Outside batch scope");
 const n=Number(id),owner=n<=3?null:n<=8?"lessons/j277/autumn1-004-008.json":n<=13?"lessons/j277/autumn1-009-013.json":n<=18?"lessons/j277/autumn1-014-018.json":"lessons/j277/autumn2-"+id+".json";
 const staticExit=n===1||n===2?"lessons/j277/lesson-"+id+"/index.html":n===3?"lessons/j277/lesson-003.html":null;
 const paths={...batchSources,...(owner?{owner}:{}),...(staticExit?{staticExit}:{})};
 const entries=await Promise.all(Object.entries(paths).map(async ([k,p])=>{const r=await fetchSource("/"+p,{cache:"no-store"});require(r.ok,"Missing print source "+p);return [k,await r.text()]}));
 const input=Object.fromEntries(entries);let data;
 if(n>=96){try{data=projectBatchPrint(input,id,draw);}catch(e){data=projectTextHandout(input,id);data.sourceFallbackReason=e.message;}}
 else data=projectTextHandout(input,id);
 // Reuse the exact question-bank paths. A pending source-figure review remains
 // pending: never invent a replacement or add unverified marking ticks.
 const bank=parseCurriculumCsv(input.bank,["rhs_question_id"]),config=JSON.parse(input.visualMarks);
 for(const q of data.assessment.questions){
  const record=bank.find(r=>r.rhs_question_id===q.id);
  for(const kind of ["question","answer"]){
   const path=q.figurePaths[kind];if(!path)continue;
   require(/^\/assets\/j277\/exam-figures\/[A-Za-z0-9_-]+\.svg$/.test(path),"Invalid figure path");
   const response=await fetchSource(path,{cache:"no-store"});
   require(response.ok,"Missing existing "+kind+" figure: "+q.id);
   let svg=(await response.text()).trim();
   require(/^<svg\b[\s\S]*<\/svg>$/.test(svg),"Invalid existing SVG "+q.id);
   if(kind==="answer"&&config[q.id]){
    const raw=await response.text();
    const bytes=new TextEncoder().encode(raw);
    const prefix=new TextEncoder().encode("blob "+bytes.length+"\0");
    const combined=new Uint8Array(prefix.length+bytes.length);combined.set(prefix);combined.set(bytes,prefix.length);
    const digest=await crypto.subtle.digest("SHA-1",combined);
    const blob=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,"0")).join("");
    svg=visualMarkingSvg(record,config[q.id],{blob,svg:raw});
   }
   const asset={id:q.id+"-"+kind,phase:"exam-"+kind,svg:svg.trim()};
   if(kind==="question"||!config[q.id])asset.table=worksheetTable(asset.svg);
   if(kind==="question")asset.answerSpace=/_{5,}/.test(svg);
   q[kind+"Figure"]=asset;data.visual.artwork.push(asset);
  }
 }
 return data;
}
