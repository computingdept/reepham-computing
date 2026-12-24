/* Print content preparation only. Output is a serializable, delivery-independent
 * sequence of printable blocks. Existing reconciled source readers are reused
 * during this trial; the PDF renderer never calls them. */
import {loadBatchPrint} from "../j277-print-batch-source.mjs";
import {loadCompactPrint} from "../j277-print-compact-source.mjs";
import {loadJ277PrintPilot} from "../j277-print-pilot-source.mjs";
import {preparePrintAnnotations,studentPrintTip} from "../j277-print-pilot-renderer.mjs";
import {revisionExamTip} from "../../revision/revision-exam-tips.mjs";
import {parseCurriculumCsv} from "../../../data/database/curriculum-csv.mjs";
import {representWorkedBlock,supportsWorkedModel} from "../print-worked-representations.mjs";
export const trialIds=["127","129","135","137","146","155"];
const require=(x,m)=>{if(!x)throw Error(m)};
const svgXML=svg=>{const doc=new DOMParser().parseFromString(svg,"image/svg+xml");require(!doc.querySelector("parsererror,script,foreignObject,iframe,object,embed"),"Invalid diagram");return doc;};
const trim=v=>String(v??"").trim();
const text=(value,style="body")=>({type:"text",text:String(value??""),style});
const code=value=>({type:"code",text:String(value??"")});
const heading=value=>text(value,"heading");
const lines=count=>({type:"lines",count});
const drawing=height=>({type:"drawing",height});
const table=(columns,rows)=>({type:"table",columns,rows});
const group=(title,blocks)=>({title,blocks:blocks.filter(b=>b.type!=="text"||trim(b.text))});
const escape=v=>String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
function worksheet(svg){
 const doc=svgXML(svg);
 // Only known straight-grid worksheet families. A single tspan at the same
 // location is text formatting, not different question content.
 if(doc.querySelector("image,circle,ellipse,polygon,polyline,use,g"))return null;
 const labels=[];
 for(const n of doc.querySelectorAll("text")){
  const value=trim(n.textContent);
  if(!value||/^RHS J277\s*[·|]/.test(value))continue;
  const spans=[...n.querySelectorAll("tspan")];
  if(spans.length>1||spans.some(s=>s.getAttribute("dy")&&Number(s.getAttribute("dy"))!==0))return null;
  const x=Number(n.getAttribute("x")),y=Number(n.getAttribute("y"));
  if(!n.hasAttribute("x")||!n.hasAttribute("y")||!Number.isFinite(x)||!Number.isFinite(y))return null;
  labels.push({x,y,value});
 }
 const rows=[...new Set(labels.map(x=>x.y))].sort((a,b)=>a-b).map(y=>labels.filter(x=>x.y===y).sort((a,b)=>a.x-b.x));
 const headerSets=[["PROMPT / ROW","YOUR ANSWER"],["PROMPT / ROW","ACCEPTABLE ANSWER"],["Gate","Outputs","Type"],["A","B","C","P"],["A","B","P"]];
 const i=rows.findIndex(r=>headerSets.some(h=>r.length===h.length&&h.every((v,j)=>r[j].value===v)));
 if(i<1||i>2||rows.slice(0,i).some(r=>r.length!==1)||rows.slice(i+1).length===0)return null;
 const h=rows[i],body=rows.slice(i+1);
 if(body.some(r=>r.length!==h.length||r.some((c,j)=>Math.abs(c.x-h[j].x)>8)))return null;
 return [...rows.slice(0,i).map(r=>text(r[0].value,"caption")),table(h.map(c=>c.value),body.map(r=>r.map(c=>c.value)))];
}
function figure(v,{isExam=false,marked=false}={}){
 require(v?.svg,"Missing source figure");
 if(isExam&&!marked){const t=worksheet(v.svg);if(t)return t;}
 const doc=svgXML(v.svg),root=doc.documentElement,box=(root.getAttribute("viewBox")||"").split(/\s+/).map(Number);
 require(box.length===4&&box[2]>0&&box[3]>0,"Invalid artwork viewBox");
 for(const n of doc.querySelectorAll("*"))for(const a of n.attributes)require(!/^on/i.test(a.name)&&(!/(?:^|:)href$/i.test(a.name)||a.value.startsWith("#")),"Unsafe artwork reference");
 // Compute a print-size constraint from actual label sizes (including inherited
 // presentation attributes). Decorative source footer is not question data.
 const fonts=[];
 for(const n of doc.querySelectorAll("text,tspan")){
  if(!trim(n.textContent)||/^RHS J277\s*[·|]/.test(trim(n.textContent)))continue;
  let p=n,f=null;
  while(p&&f===null){const a=p.getAttribute?.("font-size")||p.getAttribute?.("style")?.match(/(?:^|;)\s*font-size\s*:\s*([\d.]+)(?:px)?/)?.[1];if(a)f=parseFloat(a);p=p.parentElement;}
  require(Number.isFinite(f)&&f>0,"Unresolved source label font");
  fonts.push(f);
 }
 const min=fonts.length?Math.min(...fonts):Infinity;
 return [{type:"image",svg:v.svg,sourceId:v.id||v.label||"source-figure",width:box[2],height:box[3],minWidth:Number.isFinite(min)?box[2]*(isExam?9.5:10)/min:0,preferredWidth:isExam?360:300}];
}
const stateText=(f)=>f.description+": "+Object.entries(f.values).map(([k,v])=>k+" = "+v).join("; ");
function stepBlocks(step){return [text(step.title,"label"),...step.blocks.flatMap(representWorkedBlock).map(b=>{
 if(b.type==="text")return text(b.text);
 if(b.type==="code")return code(b.text);
 if(b.type==="table")return table(b.columns,b.rows);
 if(b.type==="circuit"){
  // Standard logic gate symbols, with exact connections from the typed
  // source model. No new gate logic or guessed answer is introduced.
  const gate=(kind,x,y)=>kind==="AND"?'<path d="M0 -25 H25 A25 25 0 0 1 25 25 H0 Z" transform="translate('+x+' '+y+')" fill="white" stroke="#1a3d45" stroke-width="2"/>':kind==="OR"||kind==="XOR"?'<path d="M0 -25 Q35 -25 53 0 Q35 25 0 25 Q16 0 0 -25 Z" transform="translate('+x+' '+y+')" fill="white" stroke="#1a3d45" stroke-width="2"/>'+(kind==="XOR"?'<path d="M0 -25 Q16 0 0 25" transform="translate('+(x-7)+' '+y+')" fill="none" stroke="#1a3d45" stroke-width="2"/>':''):'';
  require(["AND","OR","XOR"].includes(b.first)&&["AND","OR","XOR"].includes(b.second),"Unsupported logic gate");
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 135"><g stroke="#1a3d45" stroke-width="2" fill="none"><path d="M35 28 H100 M35 52 H100 M153 40 H215 V58 H260 M35 82 H260 M313 70 H440"/></g>'+gate(b.first,100,40)+gate(b.second,260,70)+'<g font-size="14" font-family="Arial" fill="#1a3d45"><text x="12" y="32">A</text><text x="12" y="56">B</text><text x="12" y="86">C</text><text x="185" y="33">X</text><text x="447" y="75">Q</text><text x="105" y="90">'+escape(b.first)+'</text><text x="264" y="120">'+escape(b.second)+'</text></g></svg>';
  return figure({svg,label:"Derived logic circuit"})[0];
 }
 throw Error("Unresolved worked block: "+b.type);
 })];}
function worked(m){
 require(supportsWorkedModel(m),"Unresolved retrieval model");
 return [...m.steps.flatMap(stepBlocks),...(m.final.value?[text(m.final.value,"label")]:[]),...(m.final.tests?[table(m.final.tests.columns,m.final.tests.rows)]:[]),...(m.final.note?[text(m.final.note)]:[]),...(m.execution||[]).map(f=>text(stateText(f),"caption"))];
}
const choiceList=q=>q.format==="true_false"?[text("True  /  False","label")]:q.format==="mcq"?[text(JSON.parse(q.options_json).map((o,i)=>"ABCD"[i]+". "+o).join("    "),"caption")]:[];
function response(q,m){
 if(["true_false","mcq"].includes(q.format))return [];
 if(m?.steps.some(s=>s.blocks.some(b=>b.type==="logic-circuit-stepper")))return [drawing(92),table(["A","B","C","X","Q"],Array.from({length:8},(_,i)=>[(i>>2)&1,(i>>1)&1,i&1,"",""]))];
 if(m?.steps.some(s=>s.blocks.some(b=>b.type==="code")))return [lines(6)];
 return [lines(q.format==="worked_answer"?4:3)];
}
function codeTasks(c){return c.paired_tasks?.length?c.paired_tasks:[c];}
function annotate(q,a){
 require(a,"Missing verified annotation configuration");
 let raw=q.model;
 for(const marker of [...a.markers].sort((x,y)=>y.pos-x.pos)){
  require(marker.pos>=0&&marker.pos<=raw.length,"Invalid annotation anchor");
  raw=raw.slice(0,marker.pos)+(marker.kind==="tick"?" [tick] ":" ["+marker.label+"] ")+raw.slice(marker.pos);
 }
 // Preserve exact model code and use annotation markers outside code lines
 // where possible; no extra credit is inferred.
 if(a.codeLines){const rows=raw.split("\n");return [code(rows.slice(0,a.codeLines).join("\n")),...(rows.length>a.codeLines?[text(rows.slice(a.codeLines).join("\n"))]:[])];}
 return [text(raw)];
}
function compactExample(e,{answer=false,guided=false}={}){
 if(guided&&!answer)return [text(e.prompt),...(e.initialPrompt?[text(e.initialPrompt.title+": "+e.initialPrompt.explanation)]:[]),...(e.starter&&e.showStarter?[code(e.starter)]:[]),...(!e.coding?[text("Start here: "+e.steps[0].text)]:[]),lines(e.coding?Math.max(4,e.steps.at(-1).code.split("\n").length):4)];
 const blocks=[...(!answer?[text(e.prompt)]:[]),...e.steps.map(s=>text(s.text))];
 if(e.coding)blocks.push(code(e.steps.at(-1).code));
 return blocks;
}
export async function preparePrintLesson(id,draw){
 require(trialIds.includes(id),"Outside isolated trial");
 const cache=new Map();
 const read=async(path)=>{if(!cache.has(path))cache.set(path,fetch(path,{cache:"no-store"}).then(async r=>({ok:r.ok,body:await r.text()})));const r=await cache.get(path);return {ok:r.ok,text:async()=>r.body};};
 const d=await (id==="137"?loadCompactPrint(read):id==="155"?loadJ277PrintPilot(read):loadBatchPrint(read,id,draw));
 const bank=parseCurriculumCsv(await (await read("/data/exam-questions/j277-rhs-practice-drafts.csv")).text(),["rhs_question_id"]);
 const annotations=preparePrintAnnotations(d,bank),blocks=[];
 const art=(phase,stage)=>d.visual.artwork.find(v=>v.phase===phase&&v.stage===stage);
 const modelFor=q=>q.format==="worked_answer"?(d.worked?.[q.question_id]||d.visual.runtime?.worked):null;
 blocks.push({role:"Recall",groups:[...d.retrieval.map((q,i)=>group(i===0?"Do Now":"Do Now - question "+(i+1),[text((i+1)+". "+q.question),...(q.question_code?[code(q.question_code)]:[]),...choiceList(q),...response(q,modelFor(q))])),group("Learning objectives",d.objectives.map(s=>text(s))),group("Key vocabulary",d.vocabulary.map(([k,v])=>text(k+": "+v)))]});
 const teach=d.knowledge.map(([title,detail],i)=>{
  const m=d.learningCode?.[i+1],v=art("new-learning",i+1);
  const content=[text(detail)];
  if(m){
   // The existing code and recorded execution are the substantive printable
   // representation of the code execution panel, not a second screenshot.
   content.push(code(m.code),...(m.execution||[]).map(f=>text(stateText(f),"caption")));
   if(v?.label)content.push(text(v.label,"caption"));
  }else if(d.visual.flows?.[i]&&i!==1)content.push(text(d.visual.flows[i].parts.join(" -> "),"caption"));
  else if(v)content.push(...figure(v));
  else throw Error("Missing New Learning artwork");
  return group(title,content);
 });
 blocks.push({role:"Learn and guided practice",groups:[...teach,group("I Do - worked example",compactExample(d.examples.i_do)),group("We Do - guided practice",[...compactExample(d.examples.we_do,{guided:true}),...(d.examples.we_do.onlineSkill?[text("Additional Skills Lab practice is available online.","caption")]:[])])]});
 const tasks=codeTasks(d.assessment.code);
 const independent=[...tasks.map((t,i)=>group("You Do - Code First"+(tasks.length>1?" "+(i+1):""),[text(t.label||"","label"),text(t.task),code(t.starter),lines(4)]))];
 for(const [i,q] of d.assessment.questions.entries()){
  const fig=q.questionFigure?figure(q.questionFigure,{isExam:true}):[];
  const embedded=fig.some(b=>b.type==="table"&&b.rows.some(r=>r.some(v=>/^_{3,}$/.test(String(v))||v==="?")));
  independent.push(group("Exam question "+(i+1)+" - "+q.marks+" marks",[text(q.prompt),...fig,...(q.answerFigure&&!q.questionFigure&&/\bdraw\b/i.test(q.prompt)?[drawing(120)]:embedded?[]:[lines(q.marks===8?15:Math.max(3,q.marks+2))])]));
 }
 independent.push(group("Today we learned",d.exit.learned.map(s=>text(s))),group("Next lesson",[text(d.exit.next?.title||""),text(d.exit.next?.detail||"")]));
 blocks.push({role:"Independent practice",groups:independent});
 const review=d.retrieval.map((q,i)=>group("Do Now - answer "+(i+1),modelFor(q)?worked(modelFor(q)):[text(q.answer),...(q.explanation&&q.explanation!==q.answer?[text(q.explanation)]:[])]));
 review.push(group("We Do - check your answer",compactExample(d.examples.we_do,{answer:true})));
 tasks.forEach((t,i)=>review.push(group("Code First - model"+(tasks.length>1?" "+(i+1):""),[code(t.model),text("Output: "+t.expected)])));
 for(const [i,q] of d.assessment.questions.entries()){
  const a=annotations[q.id],tip=studentPrintTip(revisionExamTip(bank.find(r=>r.rhs_question_id===q.id)));
  const marked=q.answerFigure&&q.answerFigure.svg.includes("data-visual-marking");
  // Original verified visual annotations remain in their SVG. We do not
  // flatten answer figures with marks to an unannotated table.
  const fig=q.answerFigure?figure(q.answerFigure,{isExam:true,marked:marked||q.answerFigure.svg.includes("visual-mark")||q.id==="RHS-J277-153"}):[];
  review.push(group("Exam question "+(i+1)+" - model answer",[...(a.kind==="banded"&&a.markers.length?[text("[P] Point  [Ex] Example  [E] Explain (not marks)","caption")]:[]),...annotate(q,a),...fig,text("Mark scheme: "+q.rule,"caption"),...(tip?.text||[]).map(s=>text("Exam tip: "+s,"caption")),...(tip?.mistake?[text("Watch out: "+tip.mistake,"caption")]:[])]));
 }
 review.push(group("Try the question again",[text("Choose a question you found difficult. Correct or improve your response in green pen."),lines(5)]));
 blocks.push({role:"Review & Improve",groups:review});
 const dependencies={};
 for(const [path,promise] of cache){const r=await promise;const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(r.body));dependencies[path]=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("");}
 return {schema:"rhs-print-ready-v2",course:"J277",lesson:id,yearGroup:Number(id)>=100?11:10,title:d.title,spec:d.spec,status:"teacher_review_pending",sections:blocks,dependencies,policy:"four-or-eight-a4-v1",assessmentSelection:"current reconciled review selection"};
}
