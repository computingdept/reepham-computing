const $=id=>document.getElementById(id);
const levels=["","Level 1 – Starter","Level 2 – Developer","Level 3 – Advanced","Level 4 – Expert"];
const descriptions=["","Instruction recognition, short traces and missing lines","Short arithmetic and selection programs","Trace, complete and modify branching and iteration","Multi-part examination problems and logical errors"];
const p=new URLSearchParams(location.search);
let progressModule=null,capturedProgress=null;
const pilot=p.get("progressPilot")==="1";
function progressLink(u){if(pilot)u.searchParams.set("progressPilot","1");return u;}
function prepareLmcProgress(t){
 if(!progressModule||!attempt?.checked)return null;
 const score=responseScore(t,attempt);
 if(!score.fields||score.answered!==score.fields)return null;
 const signature=JSON.stringify(attempt);
 const current=()=>attempt?.checked&&JSON.stringify(attempt)===signature;
 return {current,save:()=>progressModule.prepareCodeLabCopy({challengeId:t.id,statusElement:$("copyStatus"),isCurrent:current})()};
}
function recordLmcProgress(record){if(record?.current())void record.save();}
function el(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;}
function option(value,label){const n=el("option",label);n.value=value;return n;}
function format(values,empty){return values.length?values.join(", "):empty;}
function labReturnUrl(){const home=new URL("./index.html",location.href);try{const u=new URL(p.get("return")||home.href,location.href);if(u.origin===home.origin&&u.pathname===home.pathname){u.searchParams.delete("lang");return progressLink(u);}}catch{}return progressLink(home);}
function taskUrl(t,file="lmc-pilot.html"){const u=new URL(file,location.href);u.searchParams.set("id",t.id);u.searchParams.set("level",String(t.level));if(p.has("return"))u.searchParams.set("return",labReturnUrl().href);return progressLink(u).href;}
async function loadBank(){const {loadSpecialistCodingLab}=await import("../../../data/database/coding_lab/loader.mjs");const b=await loadSpecialistCodingLab("h446-lmc");if(b.language!=="lmc"||b.curriculum!=="h446"||!Array.isArray(b.tasks)||!b.tasks.length||new Set(b.tasks.map(t=>t.id)).size!==b.tasks.length||b.tasks.some(t=>!t.id||!levels[t.level]||!t.title||!t.prompt||!t.answer||!Array.isArray(t.tests)||!t.tests.length||!Array.isArray(t.scaffold)||!Array.isArray(t.exam?.parts)||!Array.isArray(t.iDo?.commands)||!t.iDo.commands.length||!t.iDo.commands.every(c=>b.instructionSet.includes(c)&&typeof b.instructionReference?.[c]==="string")||typeof t.iDo.concept!=="string"))throw Error("Invalid LMC database");return b;}
// Question definitions and marking modes live in the LMC bank; student attempts stay in this tab session.
let attempt=null,createLmcEvidence,renderProgrammingPortfolio,createH446LmcPortfolio;
function attemptKey(t){return "rhs-h446-lmc-attempt-v1:"+t.id;}
function attemptSignature(t){return JSON.stringify([t.prompt,t.exam.givenCode,t.exam.parts.map(({modelAnswer,...part})=>part)]);}
function loadAttempt(t){
 const signature=attemptSignature(t),fresh={signature,checked:false,answers:t.exam.parts.map(p=>p.response.fields.map(()=>"")),self:t.exam.parts.map(p=>p.response.type==="objective"?null:p.markScheme.map(()=>false))};
 try{const saved=JSON.parse(sessionStorage.getItem(attemptKey(t))||"null");if(saved?.signature===signature){fresh.checked=saved.checked===true;fresh.answers=fresh.answers.map((r,i)=>r.map((_,j)=>typeof saved.answers?.[i]?.[j]==="string"?saved.answers[i][j]:""));fresh.self=fresh.self.map((r,i)=>r&&r.map((_,j)=>saved.self?.[i]?.[j]===true));}}catch{}
 return fresh;
}
function saveAttempt(t){try{sessionStorage.setItem(attemptKey(t),JSON.stringify(attempt));}catch{}}
function normalizeResponse(value,format){
 const s=String(value).trim();if(!s)return null;
 if(format==="instruction")return s.toUpperCase().replace(/\s+/g," ");
 if(/^(?:no output|none)$/i.test(s))return "NO_OUTPUT";
 if(!/^[+-]?\d+(?:[\s,;]+[+-]?\d+)*$/.test(s))return null;
 return s.split(/[\s,;]+/).map(Number).join(",");
}
function responseCorrect(field,value){const actual=normalizeResponse(value,field.format);return actual!==null&&actual===normalizeResponse(field.expected,field.format);}
function responseScore(t,state){
 let objective=0,objectiveTotal=0,self=0,selfTotal=0,answered=0,fields=0;
 t.exam.parts.forEach((part,i)=>{
  for(const a of state.answers[i]){fields++;if(a.trim())answered++;}
  if(part.response.type==="objective"){objectiveTotal+=part.marks;if(state.checked)part.response.fields.forEach((f,j)=>{if(responseCorrect(f,state.answers[i][j]))objective++;});}
  else {selfTotal+=part.marks;if(state.checked&&state.answers[i].some(a=>a.trim()))self+=state.self[i].filter(Boolean).length;}
 });return {objective,objectiveTotal,self,selfTotal,answered,fields};
}
function responseSummary(t,state){
 if(!state||!state.checked)return "Not yet checked";
 const s=responseScore(t,state);return "Objective: "+s.objective+" / "+s.objectiveTotal+" · Self-assessed: "+s.self+" / "+s.selfTotal+" · Total: "+(s.objective+s.self)+" / "+t.exam.totalMarks;
}
function renderExam(t,withAnswers=false){
 const root=$("examParts");root.replaceChildren();
 if(withAnswers)attempt=loadAttempt(t);
 const widgets=[],selfPanels=[];
 t.exam.parts.forEach((part,i)=>{
  const section=el("section",undefined,"step"),question=el("p","("+String.fromCharCode(97+i)+") "+part.prompt),marks=el("p","["+part.marks+"]","note");
  question.style.whiteSpace="pre-line";section.append(question,marks);
  if(withAnswers){
   part.response.fields.forEach((field,j)=>{
    const label=el("label",field.label,"response-label"),id="response-"+i+"-"+j;
    label.htmlFor=id;const input=el(part.response.type==="objective"?"input":"textarea");input.id=id;input.className="response-input";input.value=attempt.answers[i][j];input.placeholder=part.response.type==="objective"?"Enter answer":part.response.type==="code"?"Enter LMC instructions…":"Enter your explanation…";
    if(input.tagName==="TEXTAREA"){input.rows=part.response.type==="code"?5:3;if(part.response.type==="code")input.classList.add("response-code");}
    else {input.type="text";input.autocomplete="off";input.spellcheck=false;}
    label.append(input);section.append(label);widgets.push({input,part,i,j,field});
    input.addEventListener("input",()=>{attempt.answers[i][j]=input.value;attempt.checked=false;attempt.self=attempt.self.map(r=>r&&r.map(()=>false));saveAttempt(t);refresh();});
   });
   if(part.response.type!=="objective"){
    const panel=el("div",undefined,"self-assessment");panel.hidden=true;panel.append(el("p","Compare your response. Tick only marking points you have achieved.","note"));const model=el("details",undefined,"response-model");model.append(el("summary","Model answer"),el(part.response.type==="code"?"pre":"p",part.modelAnswer));panel.append(model);
    part.markScheme.forEach((point,j)=>{const label=el("label",undefined,"self-point"),check=el("input");check.type="checkbox";check.checked=attempt.self[i][j];check.addEventListener("change",()=>{attempt.self[i][j]=check.checked;saveAttempt(t);refresh();});label.append(check,el("span",point),el("span","", "point-status"));panel.append(label);});
    section.append(panel);selfPanels.push({panel,i});
   }
  }
  root.append(section);
 });
 $("examTotal").textContent=t.exam.format+" · "+t.exam.totalMarks+" marks";
 if(!withAnswers)return;
 const scheme=$("examScheme");scheme.replaceChildren();
 t.exam.parts.forEach((part,i)=>{const section=el("section",undefined,"step");section.append(el("h3","("+String.fromCharCode(97+i)+") ["+part.marks+"]"));const list=el("ul");part.markScheme.forEach(point=>list.append(el("li",point)));section.append(list);scheme.append(section);});
 function refresh(){
  const score=responseScore(t,attempt);
  for(const {input,part,i,j,field} of widgets){delete input.dataset.mark;if(attempt.checked&&part.response.type==="objective"){input.dataset.mark=responseCorrect(field,attempt.answers[i][j])?"correct":"incorrect";input.setAttribute("aria-invalid",input.dataset.mark==="incorrect"?"true":"false");}else input.removeAttribute("aria-invalid");}
  for(const {panel,i} of selfPanels){panel.hidden=!attempt.checked||!attempt.answers[i].some(a=>a.trim());panel.querySelectorAll("input").forEach((c,j)=>{c.checked=attempt.self[i][j];const row=c.closest(".self-point");row.dataset.mark=c.checked?"correct":"incorrect";row.querySelector(".point-status").textContent=c.checked?"Achieved":"Missing";});}
  $("responseStatus").textContent=attempt.checked?responseSummary(t,attempt):score.answered+" / "+score.fields+" response fields completed";
  $("checkResponses").disabled=score.answered!==score.fields;
 }
 $("checkResponses").onclick=()=>{attempt.checked=true;saveAttempt(t);refresh();};refresh();
}
function testTable(t){const table=el("table",undefined,"test-table"),head=el("thead"),tr=el("tr");["Input","Expected output"].forEach(s=>{const c=el("th",s);c.scope="col";tr.append(c)});head.append(tr);table.append(head);const body=el("tbody");for(const x of t.tests){const row=el("tr");row.append(el("td",format(x.input,"No input")),el("td",format(x.output,"No output")));body.append(row);}table.append(body);return table;}
async function selector(){const back=labReturnUrl();$("codingLabBack").href=back.href;$("language").addEventListener("change",()=>{const value=$("language").value;if(value==="lmc")return;const u=value==="sql"?new URL("./sql-select.html",location.href):value==="web"?new URL("./web-pilot.html",location.href):value==="maze-racer"?new URL("./maze-racer.html",location.href):new URL(back.href);if(value==="sql"||value==="web"||value==="maze-racer")u.searchParams.set("return",back.href);location.assign(progressLink(u).href);});const bank=await loadBank(),seen=new Set();let current=null;const pool=()=>bank.tasks.filter(t=>t.level===Number($("level").value));$("level").replaceChildren(...levels.slice(1).map((l,i)=>option(i+1,l)));
function show(t){current=t;seen.add(t.id);$("challenge").value=t.id;$("number").textContent="Challenge "+t.id.split("-").pop()+" · "+levels[t.level];$("title").textContent=t.title;$("skill").textContent=t.skill+" · "+t.topic;$("prompt").textContent=t.prompt;$("starterWrap").hidden=!t.exam.givenCode;$("starter").textContent=t.exam.givenCode||"";renderExam(t);$("startChallenge").href=taskUrl(t);$("startChallenge").removeAttribute("aria-disabled");}
function generate(){let eligible=pool().filter(t=>!seen.has(t.id));if(!eligible.length){pool().forEach(t=>seen.delete(t.id));eligible=pool().filter(t=>t.id!==current?.id);if(!eligible.length)eligible=pool()}show(eligible[Math.floor(Math.random()*eligible.length)]);}
function chooseLevel(id){const tasks=pool();$("levelDescription").textContent=descriptions[Number($("level").value)]+" · "+tasks.length+" challenges";$("challenge").replaceChildren(...tasks.map(t=>option(t.id,t.id.split("-").pop()+" — "+t.title)));const chosen=tasks.find(t=>t.id===id);if(chosen)show(chosen);else generate();}
const requested=bank.tasks.find(t=>t.id===p.get("id"));$("level").value=String(requested?.level||([1,2,3,4].includes(Number(p.get("level")))?Number(p.get("level")):1));chooseLevel(requested?.id);$("level").onchange=()=>chooseLevel();$("challenge").onchange=()=>show(pool().find(t=>t.id===$("challenge").value));$("generate").onclick=generate;for(const id of ["level","challenge","generate"])$(id).disabled=false;}
function evidenceDocument(t,captured=false){
 const shared=createLmcEvidence(t,attempt,attempt?.checked?responseScore(t,attempt):null,{captured});
 const sections=[{heading:"Question",text:t.prompt}];
 if(t.exam.givenCode)sections.push({heading:"Given program",text:t.exam.givenCode,code:true});
 t.exam.parts.forEach((part,i)=>sections.push({heading:"("+String.fromCharCode(97+i)+") ["+part.marks+"]",text:part.prompt,answer:true,response:shared.responses[i]}));
 sections.push({heading:"Student program and output",text:"Insert a screenshot of your own LMC program and its output here. Include the input values used."},{heading:"Self-assessment",text:shared.summary+"\nObjective responses are automatically checked; other written marks are self-assessed. Simulator output is not automatically marked."});
 return {title:"H446 LMC "+t.id.split("-").pop()+" — "+t.title,meta:"Level "+t.level+" · "+t.topic+" · "+t.exam.totalMarks+" practice marks · "+new Date().toLocaleDateString("en-GB"),sections,record:shared.record,summary:shared.summary};
}
const escapeEvidence=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function evidenceText(doc){return [doc.title,doc.meta,...doc.sections.flatMap(s=>[s.heading,s.text,...(s.answer?["My answer:",s.response]:[])])].join("\n\n");}
function evidenceHtml(doc){
 const esc=escapeEvidence;
 return '<div style="font:11pt Calibri,Arial,sans-serif;color:#222;max-width:480px"><h2>'+esc(doc.title)+'</h2><p>'+esc(doc.meta)+'</p>'+doc.sections.map(s=>'<h3>'+esc(s.heading)+'</h3>'+(s.code?'<pre style="white-space:pre-wrap;font-family:Consolas,monospace">'+esc(s.text)+'</pre>':'<p style="white-space:pre-wrap">'+esc(s.text)+'</p>')+(s.answer?'<p><strong>My answer:</strong></p><p style="white-space:pre-wrap">'+esc(s.response)+'</p>':'')).join("")+'</div>';
}
let evidenceBusy=false,evidenceImage=null,evidenceUrl=null;
const captureHandle=globalThis.crypto?.randomUUID?.()||String(Date.now())+"-"+Math.random();
function clearEvidenceImage(){
 if(evidenceUrl)URL.revokeObjectURL(evidenceUrl);
 evidenceUrl=null;evidenceImage=null;capturedProgress=null;$("capturePreview").removeAttribute("src");$("capturePreview").hidden=true;$("copyCapturedImage").hidden=true;$("saveCapturedImage").hidden=true;$("captureFallback").hidden=true;
}
function evidenceFallback(message,blob=null){
 $("captureFallback").hidden=false;$("captureNote").textContent=message;
 if(blob){evidenceImage=blob;evidenceUrl=URL.createObjectURL(blob);$("capturePreview").src=evidenceUrl;$("capturePreview").hidden=false;$("copyCapturedImage").hidden=false;$("saveCapturedImage").hidden=false;}
}
function writeEvidenceImage(blob){
 if(!navigator.clipboard?.write||typeof ClipboardItem==="undefined")throw Error("Image clipboard unavailable");
 return navigator.clipboard.write([new ClipboardItem({"image/png":blob})]);
}
function animationFrame(){return new Promise(resolve=>requestAnimationFrame(resolve));}
function waitForVideo(video){
 return new Promise((resolve,reject)=>{
  let timer=setTimeout(()=>{cleanup();reject(Error("No captured video frame received"));},5000);
  function cleanup(){clearTimeout(timer);video.removeEventListener("loadeddata",ready);}
  function ready(){if(video.readyState>=2&&video.videoWidth>0){cleanup();resolve();}}
  video.addEventListener("loadeddata",ready);ready();
 });
}
// Detect the visible editor and two I/O panes from the 101 Computing screenshot.
// No cross-origin DOM access. Fail closed if the expected layout is not recognised.
function findLmcPanels(frame){
 const {width:w,height:h,data}=frame,step=Math.max(1,Math.floor(Math.min(w,h)/320)),cols=Math.ceil(w/step),rows=Math.ceil(h/step),size=cols*rows;
 function components(kind){
  const mask=new Uint8Array(size),queue=new Int32Array(size),boxes=[];
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   const i=(Math.min(y*step,h-1)*w+Math.min(x*step,w-1))*4,r=data[i],g=data[i+1],b=data[i+2];
   mask[y*cols+x]=kind==="paper"?Number(Math.min(r,g,b)>175&&Math.max(r,g,b)-Math.min(r,g,b)<35):Number(r<95&&g<175&&b<165&&(g>r+8||b>r+12)&&g>18);
  }
  for(let i=0;i<size;i++)if(mask[i]){
   let head=0,tail=1,minX=cols,minY=rows,maxX=0,maxY=0;queue[0]=i;mask[i]=0;
   while(head<tail){const n=queue[head++],x=n%cols,y=Math.floor(n/cols);minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
    for(const k of [x>0?n-1:-1,x<cols-1?n+1:-1,y>0?n-cols:-1,y<rows-1?n+cols:-1])if(k>=0&&mask[k]){mask[k]=0;queue[tail++]=k;}
   }
   const box={x:minX*step,y:minY*step,w:Math.min(w,(maxX+1)*step)-minX*step,h:Math.min(h,(maxY+1)*step)-minY*step};
   if(box.w>=65&&box.h>=100&&tail/((maxX-minX+1)*(maxY-minY+1))>.55)boxes.push(box);
  }return boxes;
 }
 const papers=components("paper").filter(b=>b.x<w*.45&&b.h>b.w*.8).sort((a,b)=>b.w*b.h-a.w*a.h);
 const terminals=components("terminal").filter(b=>b.h>b.w*.8);
 for(const program of papers){
  const candidates=terminals.filter(b=>b.x>=program.x+program.w-step*2&&b.y>program.y+program.h*.15&&b.y+b.h<=program.y+program.h+step*4&&b.h>program.h*.20&&b.w>program.w*.20&&b.w<program.w*.8).sort((a,b)=>a.x-b.x);
  for(let i=0;i<candidates.length-1;i++){const input=candidates[i],output=candidates[i+1];
   if(output.x<input.x+input.w-step||output.x-input.x-input.w>input.w*.5||Math.abs(input.y-output.y)>Math.max(6,input.h*.08)||Math.abs(input.h-output.h)>input.h*.15||output.w/input.w<.65||output.w/input.w>1.35)continue;
   // Exclude controls and scrollbar; retain the actual visible text areas.
   return {program,input,output};
  }
 }
 throw Error("Could not identify all three LMC panels. Make Program, Input and Output visible and try again.");
}
function makeEvidencePng(video,rect,cropped,t){
 const vw=video.videoWidth,vh=video.videoHeight,sx=vw/window.innerWidth,sy=vh/window.innerHeight;
 if(!cropped&&(Math.abs(sx/sy-1)>.04||rect.left<0||rect.top<0||rect.right>window.innerWidth+.5||rect.bottom>window.innerHeight+.5))throw Error("Cannot safely crop this capture");
 const x=cropped?0:Math.round(rect.left*sx),y=cropped?0:Math.round(rect.top*sy);
 const w=cropped?vw:Math.min(vw-x,Math.round(rect.width*sx)),h=cropped?vh:Math.min(vh-y,Math.round(rect.height*sy));
 if(w<100||h<100)throw Error("Simulator area is too small");
 const source=document.createElement("canvas");source.width=w;source.height=h;const sourceCtx=source.getContext("2d",{willReadFrequently:true});sourceCtx.drawImage(video,x,y,w,h,0,0,w,h);
 const panels=findLmcPanels(sourceCtx.getImageData(0,0,w,h)),gap=16,headingHeight=28;
 const scale=Math.min(1,1800/(panels.program.w+panels.input.w+panels.output.w+gap*2));
 const panelItems=[["Program",panels.program],["Input",panels.input],["Output",panels.output]].map(([label,b])=>({label,b,w:Math.round(b.w*scale),h:Math.round(b.h*scale)}));
 const imageW=panelItems.reduce((n,p)=>n+p.w,0)+gap*2,imageH=headingHeight+Math.max(...panelItems.map(p=>p.h));
 const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d"),pad=24,width=Math.max(900,imageW)+pad*2;
 const doc=evidenceDocument(t,true),items=[];let top=pad;
 function block(text,font,color,lineHeight,gap){
  ctx.font=font;for(const paragraph of String(text).split("\n")){
   let line="";for(const word of paragraph.split(/\s+/)){const candidate=line?line+" "+word:word;if(ctx.measureText(candidate).width>width-2*pad&&line){items.push({line,font,color,top});top+=lineHeight;line=word;}else line=candidate;}items.push({line,font,color,top});top+=lineHeight;
  }top+=gap;
 }
 block(doc.title,"bold 25px Arial","#215846",32,3);block(doc.meta,"16px Arial","#52645a",22,12);
 block(t.prompt,"19px Arial","#1d2925",26,10);
 for(const [i,part] of t.exam.parts.entries()){
  block("("+String.fromCharCode(97+i)+") "+part.prompt+" ["+part.marks+"]","18px Arial","#1d2925",25,4);
  const response=doc.sections.find(s=>s.heading==="("+String.fromCharCode(97+i)+") ["+part.marks+"]");
  block("My answer: "+(response?.response||"Not answered"),part.response.type==="code"?"17px monospace":"18px Arial","#285348",25,10);
 }
 block("Student program and visible output","bold 20px Arial","#215846",28,8);
 const screenshotTop=top;top+=imageH+16;
 block(doc.summary,"18px Arial","#1d2925",25,8);
 canvas.width=width;canvas.height=top+pad;ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.textBaseline="top";for(const item of items){ctx.fillStyle=item.color;ctx.font=item.font;ctx.fillText(item.line,pad,item.top);}
 let panelX=pad;
 for(const panel of panelItems){ctx.fillStyle="#215846";ctx.font="bold 18px Arial";ctx.fillText(panel.label,panelX,screenshotTop);const b=panel.b;ctx.drawImage(source,b.x,b.y,b.w,b.h,panelX,screenshotTop+headingHeight,panel.w,panel.h);panelX+=panel.w+gap;}
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("Could not create evidence image")),"image/png"));
}
async function captureEvidence(t){
 if(evidenceBusy)return;
 clearEvidenceImage();$("manualEvidence").hidden=true;
 const progress=prepareLmcProgress(t);
 if(!navigator.mediaDevices?.getDisplayMedia){$("copyStatus").textContent="Screen capture unavailable.";evidenceFallback("Use the question sheet or manually capture the simulator.");return;}
 evidenceBusy=true;$("notebook").disabled=true;$("copyEvidenceText").disabled=true;$("copyStatus").textContent="Choose this Coding Lab tab when Chrome asks what to share.";
 let stream=null,video=null,blob=null,reason="";
 try{
  stream=await navigator.mediaDevices.getDisplayMedia({video:{displaySurface:"browser"},audio:false,preferCurrentTab:true,selfBrowserSurface:"include",surfaceSwitching:"exclude",monitorTypeSurfaces:"exclude"});
  const track=stream.getVideoTracks()[0];
  if(!track||track.getSettings().displaySurface!=="browser")throw Error("Select this browser tab, not a window or screen.");
  const handle=track.getCaptureHandle?.();
  if(!handle||handle.handle!==captureHandle||handle.origin!==location.origin)throw Error("Select this exact Coding Lab tab. If your browser cannot verify it, use the manual alternative.");
  document.body.classList.add("evidence-capture");
  await animationFrame();await animationFrame();
  const iframe=$("simulator"),rect=iframe.getBoundingClientRect();
  let cropped=false;
  if(globalThis.CropTarget?.fromElement&&typeof track.cropTo==="function"){
   try{await track.cropTo(await CropTarget.fromElement(iframe));cropped=true;}catch{}
  }
  video=document.createElement("video");video.muted=true;video.playsInline=true;video.srcObject=stream;
  await video.play();await waitForVideo(video);
  await animationFrame();await animationFrame();
  if(typeof video.requestVideoFrameCallback==="function")await new Promise(resolve=>{const timeout=setTimeout(resolve,400);video.requestVideoFrameCallback(()=>{clearTimeout(timeout);resolve();});});
  if(track.readyState!=="live")throw Error("Screen sharing ended before capture");
  blob=await makeEvidencePng(video,rect,cropped,t);
 }catch(e){reason=e?.name==="NotAllowedError"?"Capture cancelled or blocked.":String(e?.message||"Capture unavailable.");}
 finally{
  stream?.getTracks().forEach(t=>t.stop());if(video){video.pause();video.srcObject=null;}
  document.body.classList.remove("evidence-capture");evidenceBusy=false;$("notebook").disabled=false;$("copyEvidenceText").disabled=false;
 }
 if(!blob){$("copyStatus").textContent=reason;evidenceFallback("No image was copied. Try again, or manually capture your editor and copy the text template.");return;}
 capturedProgress=progress?.current()?progress:null;
 try{await writeEvidenceImage(blob);$("copyStatus").textContent="LMC evidence copied. Paste into OneNote.";recordLmcProgress(capturedProgress);}
 catch{$("copyStatus").textContent="Image captured. Use Copy image to copy it.";}
 evidenceFallback("Only Program, Input and Output are captured. Check all three panels before pasting. Scroll and repeat if more output is needed.",blob);
}
function bindPortfolio(t){
 const originalTitle=document.title;
 const clear=()=>{document.body.classList.remove("portfolio-print");document.title=originalTitle;$("portfolioPrint").replaceChildren();};
 $("printPortfolio").disabled=false;
 $("printPortfolio").onclick=()=>{
  if(evidenceBusy)return;
  try{
   const doc=evidenceDocument(t);
   renderProgrammingPortfolio($("portfolioPrint"),createH446LmcPortfolio(t,doc));
   document.body.classList.add("portfolio-print");
   document.title="H446-LMC-L"+t.level+"-"+t.id.split("-").pop();
   window.print();
  }catch(error){clear();$("copyStatus").textContent="Printing unavailable. Use Copy answers as text instead.";}
 };
 window.addEventListener("afterprint",()=>{if(document.body.classList.contains("portfolio-print"))clear();});
}
function bindEvidence(t){
 try{navigator.mediaDevices?.setCaptureHandleConfig?.({handle:captureHandle,exposeOrigin:true,permittedOrigins:[location.origin]});}catch{}
 $("copyCapturedImage").onclick=async()=>{if(!evidenceImage)return;const blob=evidenceImage,record=capturedProgress;try{await writeEvidenceImage(blob);$("copyStatus").textContent="LMC evidence copied. Paste into OneNote.";if(evidenceImage===blob)recordLmcProgress(record);}catch{$("copyStatus").textContent="Image copying blocked. Save the image and insert it in OneNote.";}};
 $("saveCapturedImage").onclick=()=>{if(!evidenceUrl)return;const a=el("a");a.href=evidenceUrl;a.download="H446-LMC-"+t.id.split("-").pop()+"-evidence.png";a.click();};

 const button=$("notebook"),status=$("copyStatus"),manual=$("manualEvidence");
 button.disabled=false;
 button.onclick=()=>captureEvidence(t);
 $("copyEvidenceText").onclick=async()=>{
  const doc=evidenceDocument(t),plain=evidenceText(doc),rich=evidenceHtml(doc);
  manual.hidden=true;$("copyEvidenceText").disabled=true;
  try{
   if(!navigator.clipboard?.write||typeof ClipboardItem==="undefined")throw Error("Formatted clipboard unavailable");
   await navigator.clipboard.write([new ClipboardItem({"text/html":new Blob([rich],{type:"text/html"}),"text/plain":new Blob([plain],{type:"text/plain"})})]);
   status.textContent="Evidence sheet copied. Paste into OneNote.";
  }catch{
   try{await navigator.clipboard.writeText(plain);status.textContent="Text evidence copied. Paste into OneNote.";}
   catch{manual.value=plain;manual.hidden=false;manual.focus();manual.select();status.textContent="Clipboard unavailable. Press Ctrl+C or Cmd+C, then paste into OneNote.";}
  }finally{$("copyEvidenceText").disabled=false;}
 };
}
function bindSplitter(){
 const splitter=$("splitter"),layout=document.querySelector(".layout"),key="rhs-h446-lmc-split-v1";
 function setPercent(value){const pct=Math.max(28,Math.min(70,value));document.body.style.setProperty("--lmc-left",pct+"%");splitter.setAttribute("aria-valuenow",String(Math.round(pct)));try{sessionStorage.setItem(key,String(pct));}catch{}}
 try{const saved=sessionStorage.getItem(key);if(saved!==null&&Number.isFinite(Number(saved)))setPercent(Number(saved));}catch{}
 function move(e){const bounds=layout.getBoundingClientRect();if(bounds.width)setPercent((e.clientX-bounds.left)/bounds.width*100);}
 function stop(){document.body.classList.remove("resizing");}
 splitter.addEventListener("pointerdown",e=>{if(e.button!==0)return;e.preventDefault();splitter.focus({preventScroll:true});splitter.setPointerCapture(e.pointerId);document.body.classList.add("resizing");move(e);});
 splitter.addEventListener("pointermove",e=>{if(splitter.hasPointerCapture(e.pointerId))move(e);});
 splitter.addEventListener("pointerup",e=>{if(splitter.hasPointerCapture(e.pointerId))splitter.releasePointerCapture(e.pointerId);stop();});
 splitter.addEventListener("pointercancel",stop);splitter.addEventListener("lostpointercapture",stop);
 splitter.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();const value=Number(splitter.getAttribute("aria-valuenow"));setPercent(e.key==="Home"?28:e.key==="End"?70:value+(e.key==="ArrowLeft"?-2:2));});
}
async function workspace(){({createLmcEvidence}=await import("../../../data/database/coding_lab/lmc/evidence-adapter.mjs"));({renderProgrammingPortfolio,createH446LmcPortfolio}=await import("../../../data/database/coding_lab/portfolio.mjs"));bindSplitter();const meanings={INP:"Input",OUT:"Output",LDA:"Load accumulator",STA:"Store accumulator",ADD:"Add",SUB:"Subtract",BRA:"Branch unconditionally",BRZ:"Branch if zero",BRP:"Branch if zero or positive",HLT:"Halt",DAT:"Reserve a data mailbox"};const bank=await loadBank();const requested=p.get("id");const t=requested?bank.tasks.find(t=>t.id===requested):bank.tasks.find(t=>t.level===Number(p.get("level")||1));if(!t)throw Error("Challenge not found. Return to the selector.");const group=bank.tasks.filter(x=>x.level===t.level),i=group.indexOf(t);
$("number").textContent="Challenge "+t.id.split("-").pop()+" · "+levels[t.level];$("title").textContent=t.title;$("prompt").textContent=t.prompt;$("starterWrap").hidden=!t.exam.givenCode;$("starter").textContent=t.exam.givenCode||"";renderExam(t,true);for(const command of t.iDo.commands){$("iDoCommands").append(el("dt",command),el("dd",bank.instructionReference[command]));}$("iDoConcept").textContent=t.iDo.concept;
for(const s of t.scaffold){const step=el("div",undefined,"step");step.append(el("h3",s.step),el("p",s.prompt));$("scaffold").append(step)}
$("tests").append(testTable(t));for(const op of bank.instructionSet){$("instructions").append(el("dt",op),el("dd",meanings[op]||""))}$("solution").textContent=t.answer;$("solution").addEventListener("copy",e=>e.preventDefault());$("solution").addEventListener("dragstart",e=>e.preventDefault());
$("challenge").replaceChildren(...group.map(x=>option(x.id,x.id.split("-").pop()+" — "+x.title)));$("challenge").value=t.id;$("challenge").onchange=()=>location.assign(taskUrl(group.find(x=>x.id===$("challenge").value)));$("back").href=taskUrl(t,"lmc-select.html");$("previous").href=taskUrl(group[(i+group.length-1)%group.length]);$("next").href=taskUrl(group[(i+1)%group.length]);bindEvidence(t);bindPortfolio(t);$("content").hidden=false;if(pilot){try{progressModule=await import("/assets/codelab-progress-pilot.mjs");progressModule.startCodeLabTiming(t.id);}catch{progressModule=null;}}}
const isWorkspace=document.body.classList.contains("workspace");(isWorkspace?workspace():selector()).catch(e=>{$("title").textContent=isWorkspace?"Unable to load LMC challenge":"Unable to load LMC challenges";$("prompt").textContent=e.message;$("prompt").className="error";});