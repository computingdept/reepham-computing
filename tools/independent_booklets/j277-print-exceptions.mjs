// Opt-in fallback for five unresolved J277 Print layouts. Reuse already
// reconciled current lesson data and the measured handout flow used for H446.
import {render} from "./h446-print-batch.mjs";
export const exceptionIds=new Set(["107","115","118","139","145"]);
const t=(s,opts={})=>({type:"text",s:String(s??""),...opts});
const h=s=>t(s,{heading:true}),b=s=>t(s,{bold:true}),code=s=>t(s,{mono:true});
const block=(label,items)=>({label,items:items.filter(x=>x&&(x.svg||x.s?.trim()))});
const strip=s=>String(s||"").replace(/\u2022/g,"-").replace(/\u2713/g,"[tick]").replace(/\u00a0/g," ");
function table(v){return [b(v.title),t(v.columns.join(" | ")),...v.rows.map(row=>t(row.join(" | "))),t(v.note)];}
function figure(v){
 if(!v)return [];
 if(v.table)return table(v.table);
 if(!v.svg)return [];
 const doc=new DOMParser().parseFromString(v.svg,"image/svg+xml"),root=doc.documentElement;
 const vb=root.getAttribute("viewBox")?.split(/[\s,]+/).map(Number);
 if(root.localName!=="svg"||!vb||vb.length!==4||vb[2]<=0||vb[3]<=0)throw Error("Invalid original diagram: "+v.id);
 const sizes=[...root.querySelectorAll("text")].filter(x=>x.textContent.trim()&&!/^RHS J277\s*[·|]/.test(x.textContent.trim())).map(x=>parseFloat(x.getAttribute("font-size"))).filter(n=>Number.isFinite(n)&&n>0);
 const minWidth=sizes.length?Math.min(515,9.5*vb[2]/Math.min(...sizes)):0;
 root.setAttribute("width",String(vb[2]));root.setAttribute("height",String(vb[3]));root.setAttribute("xmlns","http://www.w3.org/2000/svg");
 return [{type:"svg",svg:new XMLSerializer().serializeToString(root),width:vb[2],height:vb[3],minWidth,label:v.label||root.getAttribute("aria-label")||"Original lesson diagram"}];
}
function modelItems(m){
 if(!m)return [];
 const out=[];
 for(const step of m.steps||[]){
  if(step.title)out.push(b(step.title));
  for(const v of step.printBlocks||[]){
   if(v.type==="code")out.push(code(v.text));
   else if(v.type==="text")out.push(t(v.text));
   else if(v.type==="table"||v.type==="comparison-table")out.push(...table(v));
   else throw Error("Unsupported recall diagram for exception print");
  }
 }
 if(m.final?.tests)out.push(...table(m.final.tests));
 if(m.final?.value)out.push(t(m.final.value));
 if(m.canonicalAnswer&&m.canonicalAnswer!==m.final?.value)out.push(t(m.canonicalAnswer));
 if(m.final?.note)out.push(t(m.final.note));
 return out;
}
export async function renderException(data,jsPDF){
 if(!exceptionIds.has(data.lesson))throw Error("Outside GCSE exception scope");
 const content=[],answers=[],art=(phase,stage)=>data.visual.artwork.find(v=>v.phase===phase&&v.stage===stage);
 content.push(block("1  Do Now",[h("1  Do Now"),t("Student name: _________________________"),t("Answer on separate paper in black pen.")]));
 // Keep two self-contained retrieval questions and their matched answers.
 for(const [i,q] of data.retrieval.entries()){
  if(i>=2||q.printOmit)continue;
  const options=q.options_json?JSON.parse(q.options_json):[];
  content.push(block("Do Now Q"+(i+1),[b((i+1)+". "+q.question),code(q.question_code),...options.map((o,j)=>t("ABCD"[j]+". "+o))]));
  answers.push(block("Do Now Q"+(i+1),[b("Do Now "+(i+1)),t(q.answer),t(q.explanation!==q.answer?q.explanation:"")]));
 }
 content.push(block("2  Learning objectives",[h("2  Learning objectives"),...data.objectives.map(x=>t("- "+x))]));
 content.push(block("3  Key Vocabulary",[h("3  Key Vocabulary"),...data.vocabulary.map(([term,def])=>t(term+": "+def))]));
 for(const [i,[title,body]] of data.knowledge.entries()){
  const m=data.learningCode?.[i+1];
  content.push(block("New Learning "+(i+1),[i===0?h("4  New Learning"):null,b(title),t(body),...figure(art("new-learning",i+1)),...(m?[code(m.code),...m.execution.map(f=>t(f.description+": "+Object.entries(f.values).map(([k,v])=>k+"="+v).join(", ")))]:[])]));
 }
 const im=data.examples.i_do,wm=data.examples.we_do;
 // The cumulative worked example's last snapshot contains the earlier
 // trace rows; retain its original starter and final snapshot once.
 content.push(block("5  I Do",[h("5  I Do"),b(im.prompt),im.coding?code(im.starter):null,...im.steps.map((s,i)=>t((i+1)+". "+s.text)),im.coding?code(im.steps.at(-1).code):null,...figure(art("i-do",im.steps.length))]));
 content.push(block("6  We Do",[h("6  We Do"),b(wm.prompt),wm.coding?code(wm.starter):null,t("Start here: "+wm.steps[0].text),...figure(art("we-do",1))]));
 answers.push(block("We Do",[b("We Do"),t(wm.steps.at(-1).text),wm.coding?code(wm.steps.at(-1).code):null]));
 const tasks=data.assessment.code.paired_tasks?.length?data.assessment.code.paired_tasks:[data.assessment.code];
 content.push(block("7  You Do",[h("7  You Do - Code First"),...tasks.flatMap(x=>[b(x.label),t(x.task),code(x.starter)])]));
 answers.push(block("Code First",[b("Code First"),...tasks.flatMap(x=>{
  const s=x.starter.split("\n"),m=x.model.split("\n"),changed=m.flatMap((line,i)=>line!==s[i]?[{line,i}]:[]);
  return [b(x.label),code(s.length===m.length&&changed.length===1?"Line "+(changed[0].i+1)+": "+changed[0].line:x.model),t("Expected result: "+x.expected)];
 })]));
 const candidates=data.assessment.questions.slice().sort((a,b)=>{
  const weight=q=>q.prompt.length+q.model.length+(q.questionFigure&&!q.questionFigure.table?400:0)+(q.answerFigure&&!q.answerFigure.table?400:0);
  return weight(a)-weight(b);
 });
 // Preserve one complete paired independent exam question and model answer.
 // A drawing question must retain its existing answer diagram.
 const q=candidates.find(q=>!/draw (?:a |and |the )?(?:logic|circuit|connect|three logic)/i.test(q.prompt)||q.answerFigure);
 if(!q)throw Error("No complete exam question/answer representation");
 content.push(block("You Do Q1",[b("Exam question 1"+(q.marks?" - "+q.marks+" marks":"")),t(q.prompt),...figure(q.questionFigure)]));
 answers.push(block("You Do Q1",[b("Exam question 1 - model answer"),t(q.model),...figure(q.answerFigure)]));
 content.push(block("8  Exit Ticket",[h("8  Exit Ticket"),t(data.exitCheck.statement+" (True / False)"),t("Explain your answer.")]));
 answers.push(block("Exit Ticket",[b("Exit Ticket"),t(data.exitCheck.answer?"True":"False")]));
 const result=await render({course:"J277",id:data.lesson,year:data.yearGroup,title:data.title,content,answers,omissions:["Print selects two retrieval pairs and one complete independent exam question."]},jsPDF);
 return {...result,attempts:[{complete:true,plan:{exceptionFlow:true,selected:{reviewOnPaper:true}}}]};
}
