// Print-only projection of the current two-paper synoptic revision lesson.
// The source is the actual classroom presentation, not the obsolete 113 owner.
import {render} from "./h446-print-batch.mjs";
const t=(s,opts={})=>({type:"text",s:String(s??"").trim(),...opts}),h=s=>t(s,{heading:true}),b=s=>t(s,{bold:true}),code=s=>t(s,{mono:true});
const block=(label,items)=>({label,items:items.filter(x=>x?.s?.trim())});
const plain=n=>n?.textContent.trim().replace(/\s+/g," ")||"";
const clean=s=>String(s).replace(/←/g," <- ").replace(/→/g," -> ").replace(/×/g," x ").replace(/–/g,"-").replace(/·/g," / ").replace(/…/g,"...").replace(/−/g,"-").replace(/’/g,"'").replace(/[“”]/g,'"').replace(/≥/g,">=").replace(/≤/g,"<=");
const branches=[
 ["1.1","Systems architecture",0,"PC (program counter): stores the address of the next instruction.","CPU registers, ALU and control unit"],
 ["1.2","Memory and storage",0,"29 = 00011101 in 8-bit binary = 1D in hexadecimal.","Volatility, storage choice, binary and hexadecimal"],
 ["1.3","Computer networks",0,"It covers one small geographical area (one building), and the organisation controls its local network infrastructure.","LAN/WAN, topology, IP and DNS"],
 ["1.4","Network security",0,"A firewall filters incoming and outgoing network traffic according to rules, blocking unauthorised traffic.","Threats and matched protections"],
 ["1.5","Systems software",1,"Encryption makes intercepted data unreadable without the key; it does not prevent someone capturing the ciphertext.","OS functions, utilities and encryption"],
 ["1.6","Impacts of technology",0,"Organisers can update notices quickly and avoid printing costs. Residents without internet access may miss notices and be excluded.","TIER: technology, issues, effects, result"],
 ["2.1","Algorithms",0,"The loop prints 8, 6, 4, 2. The first value making x > 1 false is 0.","Thinking techniques, tracing, search and sort"],
 ["2.2","Programming",0,"if score >= 10 AND score <= 40 then","Sequence, selection, iteration, functions and file handling"],
 ["2.3","Producing robust programs",0,"Valid boundaries: 20 and 60. Invalid example: 19 (or 61).","Validation, verification and test data"],
 ["2.4","Boolean logic",0,"True. True AND False is False, then NOT False is True.","AND, OR, NOT and compound conditions"],
 ["2.5","Languages and IDEs",1,"A breakpoint pauses execution at a selected line; inspect variable values and program state in the debugger.","Compiler, interpreter and IDE tools"]
];
const expected=[
 /Which register holds the address of the next instruction/i,
 /Convert denary 29/i,
 /Give two reasons this is a LAN/i,
 /How does a firewall help/i,
 /Why does it not stop interception/i,
 /town replaces printed community notices/i,
 /Trace the displayed loop/i,
 /Correct the comparison/i,
 /range 20.60 inclusive/i,
 /Evaluate NOT/i,
 /Which tool pauses at a chosen line/i
];
function teaching(scene){
 const body=scene.querySelector(".scene-body");if(!body)throw Error("Missing source teaching scene");
 const copy=body.cloneNode(true),out=[];
 // Preserve existing table cells and code line breaks; replace animated
 // diagram presentations with the original captions and labels in print.
 for(const node of copy.querySelectorAll("svg")){
  const cap=node.getAttribute("aria-label")||"";
  const labels=[...new Set([...node.querySelectorAll("text")].map(plain).filter(Boolean))];
  const p=copy.ownerDocument.createElement("p");
  p.textContent=[cap,labels.join(" | ")].filter(Boolean).join(": ");node.replaceWith(p);
 }
 for(const node of copy.querySelectorAll("table")){
  const p=copy.ownerDocument.createElement("div");
  for(const row of node.querySelectorAll("tr")){const line=copy.ownerDocument.createElement("p");line.textContent=[...row.querySelectorAll("th,td")].map(plain).join(" | ");p.append(line);}
  node.replaceWith(p);
 }
 for(const node of copy.querySelectorAll("pre")){
  const p=copy.ownerDocument.createElement("p");p.dataset.printCode="1";p.textContent=node.textContent.trim();node.replaceWith(p);
 }
 const nodes=[...copy.querySelectorAll("p,li")].filter(n=>!n.parentElement.closest("p,li"));
 if(nodes.length){for(const n of nodes)out.push(n.dataset.printCode?code(clean(n.textContent)):t(clean(plain(n))));}
 else if(plain(copy))out.push(t(clean(plain(copy))));
 return out;
}
export async function assembleSynoptic113(){
 const r=await fetch("/lessons/j277/lesson-113/index.html",{cache:"no-store"});
 if(!r.ok)throw Error("Current synoptic lesson unavailable");
 const doc=new DOMParser().parseFromString(await r.text(),"text/html");
 const qs=[...doc.querySelectorAll('#scene-0 .do-now-question')],as=[...doc.querySelectorAll('#scene-1 .do-now-question')];
 if(qs.length!==4||as.length!==4||!doc.querySelector('.scene[data-spec="2.5"]'))throw Error("Synoptic source changed");
 const content=[],answers=[];
 content.push(block("1  Do Now",[h("1  Do Now"),t("Student name: __________________________"),t("Use separate paper for your answers and two revision maps. Work in black pen; check in green pen.")]));
 for(let i=0;i<4;i++){
  content.push(block("Do Now Q"+(i+1),[b((i+1)+". "+clean(plain(qs[i].querySelector("p")))),...[...qs[i].querySelectorAll("li")].map((n,j)=>t("ABCD"[j]+". "+plain(n)))]));
  // The original answer to Q3 names FROM only. Clarify the missing SELECT
  // distinction so the independent learner can actually correct the prompt.
  answers.push(block("Do Now Q"+(i+1),[b("Do Now "+(i+1)),t(i===2?"SELECT specifies the output columns. FROM specifies the source table.":clean(plain(as[i])))]));
 }
 content.push(block("2  Learning objectives",[h("2  Learning objectives"),t("Review Paper 1 topics 1.1-1.6 and Paper 2 topics 2.1-2.5; practise methods, identify gaps and create two revision maps.")]));
 content.push(block("3  Key Vocabulary",[h("3  Key Vocabulary"),...branches.map(([spec,title,,,terms])=>t(spec+" "+title+": "+terms))]));
 content.push(block("4  New Learning",[h("4  New Learning"),t("Revision recap: read the worked methods below, then try the practice without looking at the answers.")]));
 // Every specification branch is retained, including both papers. Use the
 // classroom's current worked teaching, not the outdated algorithms-only JSON.
 for(const [spec,title] of branches){
  const scenes=[...doc.querySelectorAll('.scene[data-spec="'+spec+'"][data-phase="I DO"]')];
  if(!scenes.length)throw Error("Missing revision teaching "+spec);
  for(const [i,scene] of scenes.entries()){
   content.push(block("New Learning "+spec,[b(spec+" "+plain(scene.querySelector("h1"))),...teaching(scene)]));
  }
 }
 content.push(block("5  I Do",[h("5  I Do"),b("Worked examples from the revision lesson"),t("Paper 1: 19 = 00010011 = 13 in hexadecimal. Divide the binary into groups of four bits: 0001 and 0011."),code("x = 8\nwhile x > 1\n    print(x)\n    x = x - 2\nendwhile"),t("Paper 2: trace one iteration at a time. Start x=8; print it, subtract 2, then test the condition again. Use this method for the loop question below.")]));
 content.push(block("6  We Do",[h("6  We Do"),t("Use the relevant revision recap first. Try one question for each branch; compare with the model answers after you finish.")]));
 for(const [i,[spec,title,index,answer]] of branches.entries()){
  const scene=doc.querySelector('.scene[data-spec="'+spec+'"][data-phase="WE DO"]');
  const q=plain(scene?.querySelectorAll(".whiteboard-question p")[index]);
  if(!expected[i].test(q))throw Error("Current guided question changed: "+spec);
  content.push(block("Guided "+spec,[b(spec+" "+title),t(clean(q))]));
  answers.push(block("Guided "+spec,[b(spec),t(answer)]));
 }
 const tasks=[];
 for(const [spec,title] of branches){
  const scene=doc.querySelector('.scene[data-spec="'+spec+'"][data-phase="YOU DO"]');
  const chips=[...scene?.querySelectorAll(".map-chips span")||[]].map(plain);
  if(!chips.length)throw Error("Missing original map branch "+spec);
  tasks.push(b(spec+" "+title),t(clean(chips.join(" | "))));
 }
 content.push(block("You Do Q1",[h("7  You Do"),t("Create two revision maps on separate paper: Paper 1 (1.1-1.6) and Paper 2 (2.1-2.5). Add key terms, examples and links from memory; use the branch prompts below."),...tasks]));
 answers.push(block("You Do Q1",[b("Revision map self-check"),t("Check all six Paper 1 branches and all five Paper 2 branches. Add one accurate definition, one worked example and one link or comparison to each branch. Use the recap to correct gaps; there is no single model mind map.")]));
 const exit=plain(doc.querySelector('.scene[data-phase="EXIT"] .exit-panel p'));
 if(!/Binary search works correctly on any unsorted list/i.test(exit))throw Error("Exit check changed");
 content.push(block("8  Exit Ticket",[h("8  Exit Ticket"),t(clean(exit)+" True / False; explain."),t("Circle one secure branch and one branch to revisit on your maps.")]));
 answers.push(block("Exit Ticket",[b("Exit Ticket"),t("False. Binary search needs sorted data so it can safely discard half of the remaining range.")]));
 return {course:"J277",lesson:"113",id:"113",year:"11",title:"Synoptic Revision - Paper 1 & Paper 2",content,answers};
}
export async function renderSynoptic113(data,jsPDF){
 const result=await render(data,jsPDF);
 return {...result,attempts:[{complete:true,plan:{synoptic:true,selected:{reviewOnPaper:true}}}]};
}
