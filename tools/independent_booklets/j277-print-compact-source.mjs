/* Review-only second J277 print pilot. Current central records and existing
 * source-owned artwork. No independent question bank or classroom changes. */
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {buildDatabase,summaryData} from "../../assets/h446-lesson/exit-summary.js";
import {groupModel} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
const require=(x,m)=>{if(!x)throw Error(m)};
const id="137",ownerPath="lessons/j277/autumn2-137.json";
export const compactSources={
 lessons:"data/database/lessons.csv",objectives:"data/database/objectives.csv",vocabulary:"data/database/vocabulary.csv",
 knowledge:"data/database/new_learning.csv",recall:"data/database/do_now.csv",i_do:"data/database/i_do.csv",we_do:"data/database/we_do.csv",
 artwork:"data/database/visual_assets.csv",owner:ownerPath,
 bank:"data/exam-questions/j277-rhs-practice-drafts.csv",placement:"data/exam-questions/j277-youdo-lesson-map.json",
 points:"data/exam-questions/exam-feedback-pilot.json",code:"lessons/j277/code-first-master-20261021.json"
};
// Lesson 137 only: approved independent-print adaptation, not a classroom override.
export function retrieveConnected137(s){
 const earlier=r=>r.course==="J277"&&Number(r.lesson_id)<137;
 const knowledge=parseCurriculumCsv(s.knowledge,["course","lesson_id","stage_order","stage_title","teaching_text"]).filter(earlier);
 const requirements={
  ransomware:["stage_title",/Trojan, worm and ransomware/i],phishing:["teaching_text",/A phishing message impersonates/i],
  bruteForce:["stage_title",/^Brute-force guessing$/i],dos:["stage_title",/^Denial of Service$/i],
  interception:["stage_title",/^Data interception$/i],sql:["stage_title",/^SQL injection$/i],
  mfa:["stage_title",/^Strong passwords and authentication$/i],lockout:["stage_title",/^Account lockout$/i],
  assignment:["teaching_text",/The equals sign stores the new value/i],comparison:["teaching_text",/Symbols such as ==, < and >=/i],
  selection:["teaching_text",/An IF block executes its instructions only when the condition is true/i]
 };
 const order=(a,b)=>Number(a.lesson_id)-Number(b.lesson_id)||Number(a.stage_order)-Number(b.stage_order);
 const selected=Object.fromEntries(Object.entries(requirements).map(([key,[field,re]])=>{
  const row=knowledge.filter(r=>re.test(r[field])).sort(order)[0];require(row?.teaching_text,"Unresolved Print prerequisite: "+key);
  return [key,{lesson:row.lesson_id,stage:row.stage_order,text:row.teaching_text}];
 }));
 const examples=parseCurriculumCsv(s.i_do,["course","lesson_id","example_order","stage_order","prompt","stage_text"]).filter(earlier);
 function findExample(re,headings){
  const first=examples.filter(r=>re.test(r.prompt)).sort(order)[0];require(first,"Unresolved prerequisite worked example");
  const stages=examples.filter(r=>r.lesson_id===first.lesson_id&&r.example_order===first.example_order).sort(order);
  require(stages.length===headings.length&&stages.every((r,i)=>Number(r.stage_order)===i+1&&r.stage_text.startsWith(headings[i])),"Worked example changed: "+first.lesson_id);
  return {lesson:first.lesson_id,example:first.example_order,prompt:first.prompt,steps:stages.map((r,i)=>r.stage_text.slice(headings[i].length).trim())};
 }
 return {knowledge:selected,phishing:findExample(/pretending to be school IT/i,["Identify the deception","Explain phishing","Explain credential risk","Check four points"]),
  dos:findExample(/web service receives overwhelming requests/i,["Recognise the symptom","Name the attack","Explain overload","Explain impact"])};
}
export function projectCompactPrint(s){
 const rows=(k,required=[])=>parseCurriculumCsv(s[k],["course","lesson_id",...required]).filter(r=>r.course==="J277"&&r.lesson_id===id);
 const ordered=(k,key,required,count)=>{
  const r=rows(k,[key,...required]).sort((a,b)=>Number(a[key])-Number(b[key]));
  require(r.length===count&&r.every((x,i)=>Number(x[key])===i+1&&required.every(v=>x[v]?.trim())),"Unreconciled "+k+" records");return r;
 };
 const l=rows("lessons",["hub_title","hub_spec_ref","route_status"]);
 require(l.length===1&&l[0].route_status==="mapped"&&l[0].hub_title==="Network Threats","Unreconciled lesson");
 const owner=JSON.parse(s.owner)[id];
 require(owner?.t===l[0].hub_title&&owner.visuals?.length===4&&owner.idoVisual?.artworkStages?.length===4&&owner.wVisuals?.[0]?.artworkStages?.length===4,"Unreconciled visual owner");
 const objectives=ordered("objectives","objective_order",["objective_text"],3).map(r=>r.objective_text);
 const vocabulary=ordered("vocabulary","term_order",["term","definition"],4).map(r=>[r.term,r.definition]);
 const knowledge=ordered("knowledge","stage_order",["stage_title","teaching_text"],4).map(r=>[r.stage_title,r.teaching_text]);
 const retrieval=ordered("recall","question_number",["question_id","format","question","answer"],4);
 require(retrieval.every((r,i)=>r.question_id==="J277-L137-Q"+(i+1)&&!r.question_code&&!r.question_resources_json)&&retrieval.map(r=>r.format).join(",")==="true_false,mcq,constructed_response,worked_answer","Unreconciled recall shape");
 require(retrieval[0].answer==="True"||retrieval[0].answer==="False","Invalid true/false");
 const opts=JSON.parse(retrieval[1].options_json);require(opts.length===4&&opts["ABCD".indexOf(retrieval[1].correct_option)]===retrieval[1].answer,"Invalid MCQ");
 const worked=JSON.parse(retrieval[3].worked_answer_json);
 require(worked.presentation==="stepper"&&worked.steps.length===2&&worked.steps[0].blocks[0].type==="network-process"&&worked.steps[1].blocks[0].type==="network-route"&&worked.steps.every(step=>step.blocks.length===2&&step.blocks[1].type==="text")&&worked.final.value===retrieval[3].answer,"Unreconciled worked answer");
 const examples={};
 for(const k of ["i_do","we_do"]){
  const all=rows(k,["example_order","stage_order","prompt","stage_text","stage_code","reference_code"]);
  const r=all.filter(x=>x.example_order==="1").sort((a,b)=>+a.stage_order-+b.stage_order);
  require(r.length===4&&r.every((x,i)=>+x.stage_order===i+1&&!JSON.parse(x.stage_code).length&&!JSON.parse(x.reference_code).length),"Unreconciled example "+k);
  const headings=k==="i_do"?owner.m.headings:owner.wSteps[0].map(x=>x[0]);
  const prefix=k==="i_do"?owner.m.title:"Solve the different example together";
  require(r.every((x,i)=>x.prompt.startsWith(prefix)&&x.stage_text.startsWith(headings[i])),"Example headings changed");
  examples[k]={prompt:r[0].prompt.slice(prefix.length),steps:r.map((x,i)=>({text:x.stage_text.slice(headings[i].length)}))};
  // The extra We Do row is an interactive Skills Lab, not an independent
  // written question. Do not silently substitute it for the guided example.
  require(k==="i_do"?all.length===4:all.length===5&&all.filter(x=>x.example_order!=="1").every(x=>x.prompt.startsWith("Cybersecurity Investigator")),"Changed supplementary activity");
 }
 const inventory=rows("artwork",["asset_id","phase","label","asset_type"]);
 require(inventory.length===12&&new Set(inventory.map(r=>r.asset_id)).size===12,"Visual inventory changed");
 const artwork=[];
 for(const phase of ["new-learning","i-do","we-do"]){
  const items=phase==="new-learning"?owner.visuals.map(x=>x.approvedFlowchartSvg):phase==="i-do"?owner.idoVisual.artworkStages:owner.wVisuals[0].artworkStages;
  items.forEach((svg,i)=>{
   const label=svg.match(/aria-label="([^"]*)"/)?.[1];
   const matches=inventory.filter(r=>r.phase===phase&&r.label===label);
   require(matches.length===1&&typeof svg==="string"&&svg.startsWith("<svg ")&&svg.endsWith("</svg>"),"Unreconciled visual "+phase);
   artwork.push({id:matches[0].asset_id,phase,stage:i+1,label,svg});
  });
 }
 // A print-friendly flow is derived from the existing SVG text nodes. Exact
 // source phrases are checked so a visual edit cannot quietly leave stale copy.
 const flowTokens=[
  ["Malware","Infected device","Files or data at risk"],
  ["Fake message","User","Private data"],
  ["Too much traffic","Service","unavailable"],
  ["No permission","Protected data","Information may be exposed or changed"]
 ];
 const visualFlows=flowTokens.map((parts,i)=>{
  const svg=artwork.find(x=>x.phase==="new-learning"&&x.stage===i+1).svg;
  const text=[...svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)].map(x=>x[1].replace(/<[^>]+>/g," ").trim());
  require(parts.every(p=>text.includes(p)),"Print visual phrases changed");
  return {parts,detail:artwork.find(x=>x.phase==="new-learning"&&x.stage===i+1).label};
 });
 const placement=JSON.parse(s.placement).lessons.filter(l=>l.lesson_id===id);
 require(placement.length===1&&!placement[0].teacher_approved&&!placement[0].published_bank_override_enabled&&placement[0].code_first_master_entry===id&&placement[0].additional_exam_practice?.length===1,"Assessment placement changed");
 const slot=placement[0].additional_exam_practice[0];
 require(slot.rhs_question_id==="RHS-J277-075"&&slot.visual_decision==="no_visual_needed"&&slot.marks===3,"Assessment slot changed");
 const bank=parseCurriculumCsv(s.bank,["rhs_question_id","marks","model_student_answer","rhs_question_text","rhs_verified_marking_rule","visual_status"]);
 const record=bank.find(x=>x.rhs_question_id===slot.rhs_question_id);
 require(record&&record.visual_status==="not_required"&&Number(record.marks)===slot.marks&&record.ocr_reference===slot.ocr_reference,"Assessment identity changed");
 const annotation=JSON.parse(s.points)[record.rhs_question_id];groupModel(record,annotation);
 const questions=[{id:record.rhs_question_id,prompt:record.rhs_question_text,marks:3,model:record.model_student_answer,rule:record.rhs_verified_marking_rule,scheme:"point",annotation}];
 const code=JSON.parse(s.code).lessons[id];require(code?.lesson===id&&code.language==="OCR ERL"&&["task","starter","model","expected"].every(k=>typeof code[k]==="string"&&code[k].trim()),"Invalid Code First");
 // These approved print-only activities deliberately adapt the original lesson,
 // not the separate candidate bank placement or classroom Code First master.
 // Fail closed when their source wording changes; teacher review is required.
 require(owner.k?.q==="Predict when an alert appears."&&owner.k.code==='attempts = 4\nif attempts > 3 then\n    print("Alert")\nendif'&&owner.e?.length===3&&owner.e[0][0]==="Give the meaning of phishing. [2 marks]"&&owner.e[1][0]==="Explain how ransomware can harm a school. [3 marks]"&&owner.e[2][0]==="Name one precaution against social engineering. [2 marks]","Approved Print activity source changed");
 require(owner.x?.[0]==="Phishing is a form of social engineering."&&owner.x[1]===true,"Exit source changed");
 const connected137={...retrieveConnected137(s),code:owner.k.code,originalQuestions:owner.e.map(pair=>pair[0]),exitStatement:owner.x[0]};
 const summary=summaryData(buildDatabase(s.lessons,s.objectives,s.vocabulary),"J277",id);
 require(summary?.objectives.length&&summary.preview,"Unreconciled Lesson Summary");
 return {course:"J277",lesson:id,title:l[0].hub_title,spec:l[0].hub_spec_ref,status:"review_only",canPublish:false,
  objectives,vocabulary,knowledge,retrieval,examples,connected137,visual:{artwork,flows:visualFlows,runtime:{worked}},
  assessment:{code,questions},exit:{learnedHeading:"Today we learned…",learned:summary.objectives,nextHeading:"Next lesson…",next:summary.preview,fullyCentral:true},
  blockers:["Assessment and compact print adaptation remain review-only."]};
}
export async function loadCompactPrint(fetchSource){
 const entries=await Promise.all(Object.entries(compactSources).map(async ([k,p])=>{const r=await fetchSource("/"+p,{cache:"no-store"});require(r.ok,"Missing print source "+p);return [k,await r.text()]}));
 return projectCompactPrint(Object.fromEntries(entries));
}
