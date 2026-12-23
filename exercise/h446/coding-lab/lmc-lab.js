const $=id=>document.getElementById(id);
const levels=["","Level 1 – Starter","Level 2 – Developer","Level 3 – Advanced","Level 4 – Expert"];
const descriptions=["","Instruction recognition, short traces and missing lines","Short arithmetic and selection programs","Trace, complete and modify branching and iteration","Multi-part examination problems and logical errors"];
const p=new URLSearchParams(location.search);
function el(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;}
function option(value,label){const n=el("option",label);n.value=value;return n;}
function format(values,empty){return values.length?values.join(", "):empty;}
function taskUrl(t,file="lmc-pilot.html"){const u=new URL(file,location.href);u.searchParams.set("id",t.id);u.searchParams.set("level",String(t.level));return u.href;}
async function loadBank(){const r=await fetch("../../../data/database/coding_lab/lmc/h446-lmc-pilot.json",{cache:"no-cache"});if(!r.ok)throw Error("Question bank HTTP "+r.status);const b=await r.json();if(b.language!=="lmc"||b.curriculum!=="h446"||!Array.isArray(b.tasks)||!b.tasks.length||new Set(b.tasks.map(t=>t.id)).size!==b.tasks.length||b.tasks.some(t=>!t.id||!levels[t.level]||!t.title||!t.prompt||!t.answer||!Array.isArray(t.tests)||!t.tests.length||!Array.isArray(t.scaffold)||!Array.isArray(t.exam?.parts)||!b.workedExamples?.[t.workedExampleId]))throw Error("Invalid LMC database");return b;}
function renderExam(t,withAnswers=false){const root=$("examParts");root.replaceChildren();t.exam.parts.forEach((part,i)=>{const section=el("section",undefined,"step");section.append(el("p","("+String.fromCharCode(97+i)+") "+part.prompt),el("p","["+part.marks+"]","note"));section.firstChild.style.whiteSpace="pre-line";root.append(section);});$("examTotal").textContent=t.exam.format+" · "+t.exam.totalMarks+" marks";if(withAnswers){const scheme=$("examScheme");scheme.replaceChildren();t.exam.parts.forEach((part,i)=>{const section=el("section",undefined,"step");section.append(el("h3","("+String.fromCharCode(97+i)+") ["+part.marks+"]"));const list=el("ul");part.markScheme.forEach(point=>list.append(el("li",point)));section.append(list);scheme.append(section);});}}
function testTable(t){const table=el("table",undefined,"test-table"),head=el("thead"),tr=el("tr");["Input","Expected output"].forEach(s=>{const c=el("th",s);c.scope="col";tr.append(c)});head.append(tr);table.append(head);const body=el("tbody");for(const x of t.tests){const row=el("tr");row.append(el("td",format(x.input,"No input")),el("td",format(x.output,"No output")));body.append(row);}table.append(body);return table;}
async function selector(){const bank=await loadBank(),seen=new Set();let current=null;const pool=()=>bank.tasks.filter(t=>t.level===Number($("level").value));$("level").replaceChildren(...levels.slice(1).map((l,i)=>option(i+1,l)));
function show(t){current=t;seen.add(t.id);$("challenge").value=t.id;$("number").textContent="Challenge "+t.id.split("-").pop()+" · "+levels[t.level];$("title").textContent=t.title;$("skill").textContent=t.skill+" · "+t.topic;$("prompt").textContent=t.prompt;$("starterWrap").hidden=!t.exam.givenCode;$("starter").textContent=t.exam.givenCode||"";renderExam(t);$("startChallenge").href=taskUrl(t);$("startChallenge").removeAttribute("aria-disabled");}
function generate(){let eligible=pool().filter(t=>!seen.has(t.id));if(!eligible.length){pool().forEach(t=>seen.delete(t.id));eligible=pool().filter(t=>t.id!==current?.id);if(!eligible.length)eligible=pool()}show(eligible[Math.floor(Math.random()*eligible.length)]);}
function chooseLevel(id){const tasks=pool();$("levelDescription").textContent=descriptions[Number($("level").value)]+" · "+tasks.length+" challenges";$("challenge").replaceChildren(...tasks.map(t=>option(t.id,t.id.split("-").pop()+" — "+t.title)));const chosen=tasks.find(t=>t.id===id);if(chosen)show(chosen);else generate();}
const requested=bank.tasks.find(t=>t.id===p.get("id"));$("level").value=String(requested?.level||([1,2,3,4].includes(Number(p.get("level")))?Number(p.get("level")):1));chooseLevel(requested?.id);$("level").onchange=()=>chooseLevel();$("challenge").onchange=()=>show(pool().find(t=>t.id===$("challenge").value));$("generate").onclick=generate;for(const id of ["level","challenge","generate"])$(id).disabled=false;}
function evidenceDocument(t){
 const sections=[{heading:"Question",text:t.prompt}];
 if(t.exam.givenCode)sections.push({heading:"Given program",text:t.exam.givenCode,code:true});
 t.exam.parts.forEach((part,i)=>sections.push({heading:"("+String.fromCharCode(97+i)+") ["+part.marks+"]",text:part.prompt,answer:true}));
 sections.push({heading:"Student program and output",text:"Insert a screenshot of your own LMC program and its output here. Include the input values used."},{heading:"Self-assessment",text:"My mark: _____ / "+t.exam.totalMarks+"\nOne correction or improvement: ____________________\nSelf-assessed using the practice mark scheme; not automatically marked."});
 return {title:"H446 LMC "+t.id.split("-").pop()+" — "+t.title,meta:"Level "+t.level+" · "+t.topic+" · "+t.exam.totalMarks+" practice marks · "+new Date().toLocaleDateString("en-GB"),sections};
}
const escapeEvidence=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function evidenceText(doc){return [doc.title,doc.meta,...doc.sections.flatMap(s=>[s.heading,s.text,...(s.answer?["My answer:",""]:[])])].join("\n\n");}
function evidenceHtml(doc){
 const esc=escapeEvidence;
 return '<div style="font:11pt Calibri,Arial,sans-serif;color:#222;max-width:480px"><h2>'+esc(doc.title)+'</h2><p>'+esc(doc.meta)+'</p>'+doc.sections.map(s=>'<h3>'+esc(s.heading)+'</h3>'+(s.code?'<pre style="white-space:pre-wrap;font-family:Consolas,monospace">'+esc(s.text)+'</pre>':'<p style="white-space:pre-wrap">'+esc(s.text)+'</p>')+(s.answer?'<p><strong>My answer:</strong></p><p>&nbsp;</p>':'')).join("")+'</div>';
}
function bindEvidence(t){
 const button=$("notebook"),status=$("copyStatus"),manual=$("manualEvidence");
 button.disabled=false;
 button.onclick=async()=>{
  const doc=evidenceDocument(t),plain=evidenceText(doc),rich=evidenceHtml(doc);
  manual.hidden=true;button.disabled=true;
  try{
   if(!navigator.clipboard?.write||typeof ClipboardItem==="undefined")throw Error("Formatted clipboard unavailable");
   await navigator.clipboard.write([new ClipboardItem({"text/html":new Blob([rich],{type:"text/html"}),"text/plain":new Blob([plain],{type:"text/plain"})})]);
   status.textContent="Evidence sheet copied. Paste into OneNote, complete your answers and add your screenshot.";
  }catch{
   try{await navigator.clipboard.writeText(plain);status.textContent="Text evidence copied. Paste into OneNote and complete your answers.";}
   catch{manual.value=plain;manual.hidden=false;manual.focus();manual.select();status.textContent="Clipboard unavailable. Press Ctrl+C or Cmd+C, then paste into OneNote.";}
  }finally{button.disabled=false;}
 };
}
async function workspace(){const meanings={INP:"Input",OUT:"Output",LDA:"Load accumulator",STA:"Store accumulator",ADD:"Add",SUB:"Subtract",BRA:"Branch unconditionally",BRZ:"Branch if zero",BRP:"Branch if zero or positive",HLT:"Halt",DAT:"Reserve a data mailbox"};const bank=await loadBank();const requested=p.get("id");const t=requested?bank.tasks.find(t=>t.id===requested):bank.tasks.find(t=>t.level===Number(p.get("level")||1));if(!t)throw Error("Challenge not found. Return to the selector.");const group=bank.tasks.filter(x=>x.level===t.level),i=group.indexOf(t),ex=bank.workedExamples[t.workedExampleId];
$("number").textContent="Challenge "+t.id.split("-").pop()+" · "+levels[t.level];$("title").textContent=t.title;$("prompt").textContent=t.prompt;$("starterWrap").hidden=!t.exam.givenCode;$("starter").textContent=t.exam.givenCode||"";renderExam(t,true);$("exampleTitle").textContent=ex.title;$("examplePrompt").textContent=ex.prompt;$("exampleCode").textContent=ex.code;$("exampleIO").textContent="Input: "+format(ex.input,"No input")+" · Output: "+format(ex.output,"No output");$("exampleExplanation").textContent=ex.explanation;
for(const s of t.scaffold){const step=el("div",undefined,"step");step.append(el("h3",s.step),el("p",s.prompt));$("scaffold").append(step)}
$("tests").append(testTable(t));for(const op of bank.instructionSet){$("instructions").append(el("dt",op),el("dd",meanings[op]||""))}$("solution").textContent=t.answer;$("solution").addEventListener("copy",e=>e.preventDefault());$("solution").addEventListener("dragstart",e=>e.preventDefault());
$("challenge").replaceChildren(...group.map(x=>option(x.id,x.id.split("-").pop()+" — "+x.title)));$("challenge").value=t.id;$("challenge").onchange=()=>location.assign(taskUrl(group.find(x=>x.id===$("challenge").value)));$("back").href=taskUrl(t,"lmc-select.html");$("previous").href=taskUrl(group[(i+group.length-1)%group.length]);$("next").href=taskUrl(group[(i+1)%group.length]);bindEvidence(t);$("content").hidden=false;}
const isWorkspace=document.body.classList.contains("workspace");(isWorkspace?workspace():selector()).catch(e=>{$("title").textContent=isWorkspace?"Unable to load LMC challenge":"Unable to load LMC challenges";$("prompt").textContent=e.message;$("prompt").className="error";});