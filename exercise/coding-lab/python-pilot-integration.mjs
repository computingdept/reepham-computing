import {loadPythonPilotRecord} from "../../data/database/coding_lab/python-loader.mjs";
// Opt-in Python pilot. No writes to the central database.
const dash="–", row=(...values)=>values.map(v=>v===null?dash:String(v));
const traceData={
 "30":{execution:[1,2,3],rows:[row(4,null,null),row(null,16,null),row(null,null,16)]},
 "32":{execution:[1,2,3],rows:[row(5,null,null),row(null,"True",null),row(null,null,"Pass")]},
 "34":{execution:[1,...Array.from({length:5},()=>[2,3,4]).flat(),5],rows:[row(null,null,0,null),...Array.from({length:5},(_,i)=>[row(i+1,null,null,null),row(null,i+1,null,null),row(null,null,(i+1)*(i+2)/2,null)]).flat(),row(null,null,null,15)]},
 "37":{execution:[1,...Array.from({length:5},()=>[2,3]).flat()],rows:[row("[8, 3, 6, 1, 9]",null,null),...[8,3,6,1,9].flatMap((v,i)=>[row(null,i,null),row(null,null,v)])]},
 "40":{execution:[1,5,2,3,6,2,3],rows:[row(null),row(null),row("1 Play"),row("2 Quit"),row(null),row("1 Play"),row("2 Quit")]}
};
const references={
 "30":[["amount = int(input(\"Amount\"))","Read a whole number"],["cost = amount * 3","Calculate using multiplication"],["print(cost)","Display a value"]],
 "32":[["if points > 10:\n    print(\"High\")\nelse:\n    print(\"Low\")","Selection: use colons and indentation"]],
 "34":[["for day in range(1, 4):\n    print(day)","Count-controlled iteration; the stop value is excluded"],["total = total + amount","Update a running total"]],
 "37":[["items = [2, 4, 6]","Create a list"],["for i in range(len(items)):\n    print(items[i])","Visit each index"]],
 "40":[["def greet():\n    print(\"Hello\")\n\ngreet()","Define and call a procedure"]]
};
const neutralFlows={
 "37":{kind:"iteration",steps:[["process","Store five scores in order"],["process","Set i = 0"]],decision:"i < number of scores?",loop:[["io","Output score at index i"],["process","Increase i by 1"]]},
 "40":{kind:"sequence",steps:[["call","Call showMenu: output both menu lines"],["call","Call showMenu again: output both menu lines"]]}
};
const batch03Ids=["46","47","48","49","50","51","54","56","62","63"];
const batch04Ids=["55","57","58","59","64","65","66","69","70","71","72","73","74","75","76"];
const batch05Ids=["52","53","60","61","67","68"];
const batch06Ids=["43","44","45","77","78","79","80","81","82","83","84","85","86","87","88","89"];
const batch07Ids=["90","91","92","93","94","95","96","97","98","99","100","101","102","103","104","105","106","107"];
const batch08Ids=["108","109","110","111","112","113","114","115","116","117","118","119","120","121","122","123","124","125","126","127","128","129","130","131","132","133","134","135","136","137"];
const batch09Ids=["138","139","140","141","142","143","144","145","146","147","148","149","150","151","152","153","154","155","156","157","158","159","160","161","162","163","164","165","166","167","168","169","170","171","172","173","174","175","176","177"];
const batch10Ids=["178","179","180","181","182","183","184","185","186","187","188","189","190","191","192","193","194","195","196","197","198","199","200","201","202","203","204","205","206","207","208","209","210","211","212","213","214","215","216","217","218","219","220","221","222","223","224","225","226","227"];
const batch11Ids=["228","229","230","231","232","233","234","235","236","237","238","239","240","241","242","243","244","245","246","247","248","249","250","251","252","253","254","255","256","257","258","259","260","261","262","263","264","265","266","267","268","269","270","271","272","273","274","275","276","277"];
const batch12Ids=["278","279","280","281","282","283","284","285","286","287","288","289","290","291","292","293","294","295","296","297","298","299","300","301","302","303","304","305","306","307","308","309","310","311","312","313","314","315","316","317","318","319","320","321","322","323","324","325","326","327"];
const batch13Ids=["328","329","330","331","332","333","334","335","336","337","338","339","340","341","342","343","344","345","346","347","348","349","350","351","352","353","354","355","356","357","358","359","360","361","362","363","364","365","366","367","368","369","370","371","372","373","374","375","376","377"];
const batch14Ids=["378","379","380","381","382","383","384","385","386","387","388","389","390","391","392","393","394","395","396","397","398","399","400","401","402","403","404","405","406","407","408","409","410","411","412","413","414","415","416","417","418","419","420","421","422","423","424","425","426","427"];
const batch15Ids=["428","429","430","431","432","433","434","435","436","437","438","439","440","441","442","443","444","445","446","447","448","449","450","451","452","453","454","455","456","457","458","459","460","461","462","463","464","465","466","467","468","469","470","471","472","473","474","475","476","477"];
const batch16Ids=["01","02","03","04","05","06","07","08","09","10","11","12","13","14","15","16","17","18","19","20","21","22","23","24","25","26","27","478","479","480","481","482","483","484","485","486","487","488","489","490","491","492","493","494","495","496","497","498","499","500","501","502","503","504","505","506","507","508","509","510","511","512","513","514","515"];
export const pilotIds=[...Array.from({length:15},(_,i)=>String(i+28)),...batch03Ids,...batch04Ids,...batch05Ids,...batch06Ids,...batch07Ids,...batch08Ids,...batch09Ids,...batch10Ids,...batch11Ids,...batch12Ids,...batch13Ids,...batch14Ids,...batch15Ids,...batch16Ids];
const family=id=>Number(id)<=30?"30":Number(id)<=33?"32":Number(id)<=36?"34":Number(id)<=39?"37":"40";
function batchTrace(c){
 const k=family(c.id),v=c.visual, n=Number(c.trace.input);
 if(k==="30")return {execution:[1,2,3],rows:[row(n,null,null),row(null,n*v.price,null),row(null,null,n*v.price)]};
 if(k==="32"){const ok=n>=v.threshold;return {execution:[1,2,ok?3:5],rows:[row(n,null,null),row(null,ok?"True":"False",null),row(null,null,ok?v.yes:v.no)]};}
 if(k==="34"){let total=0;const inputs=c.trace.input.split(",").map(Number);return {execution:[1,...inputs.flatMap(()=>[2,3,4]),5],rows:[row(null,null,0,null),...inputs.flatMap((x,i)=>[row(i+1,null,null,null),row(null,x,null,null),row(null,null,total+=x,null)]),row(null,null,null,total)]};}
 if(k==="37")return {execution:[1,...v.values.flatMap(()=>[2,3])],rows:[row("["+v.values.join(", ")+"]",null,null),...v.values.flatMap((x,i)=>[row(null,i,null),row(null,null,x)])]};
 return {execution:[1,5,2,3,6,2,3],rows:[row(null),row(null),row(v.lines[0]),row(v.lines[1]),row(null),row(v.lines[0]),row(v.lines[1])]};
}
export async function loadVariant(c){
 const v=await loadPythonPilotRecord("j277-"+c.id);
 if(!v||!c.trace||typeof v.code!=="string"||typeof v.starter!=="string"||!Array.isArray(v.hints)||v.hints.length!==c.req.length)throw Error("Python variant does not match the existing challenge");
 const t=v.trace||traceData[c.id]||batchTrace(c),lines=v.code.split("\n");
 if(!t||t.execution.length!==t.rows.length||t.execution.some(n=>n<1||n>lines.length)||t.rows.some(r=>r.length!==c.trace.headers.length-1))throw Error("Python trace does not match code");
 const checks=v.developmentChecks||c.developmentChecks.map((x,i)=>family(c.id)==="40"&&i===0?"Check the def line, colon and indented body. Run the program: are there any errors?":x);
 return {...c,language_id:"python",tests:v.testInputs?c.tests.map(([input,expected,...rest])=>[v.testInputs[input]??input,expected,...rest]):v.expectedOutputOverrides?c.tests.map(([input,expected,...rest])=>[input,v.expectedOutputOverrides[input]??expected,...rest]):v.randomTestWording?c.tests.map(([input,...rest])=>[input.replace(/random\(1,6\)/g,"randint(1, 6)"),...rest]):v.booleanOutput?c.tests.map(([input,expected,...rest])=>[input,expected.replace(/\btrue\b/g,"True").replace(/\bfalse\b/g,"False"),...rest]):c.tests,code:v.code,starter:v.starter,hints:v.hints,inlineHints:v.hints,developmentChecks:checks,trace:{...c.trace,execution:t.execution,headers:t.headers||c.trace.headers,...(t.promptBefore?{promptBefore:t.promptBefore}:{})},pythonTraceNote:v.traceNote,pythonFiles:v.files,pythonFileWorkspace:!!(v.files?.length||v.outputFiles?.length),pythonTraceAnswer:t.rows,pythonReferences:v.references||references[family(c.id)].map(([syntax,meaning])=>({syntax,meaning})),flow:(batch06Ids.includes(c.id)||batch07Ids.includes(c.id)||batch08Ids.includes(c.id)||batch09Ids.includes(c.id)||batch10Ids.includes(c.id)||batch11Ids.includes(c.id)||batch12Ids.includes(c.id)||batch13Ids.includes(c.id)||batch14Ids.includes(c.id)||batch15Ids.includes(c.id)||batch16Ids.includes(c.id))?(v.flow||c.flow):(batch03Ids.includes(c.id)||batch04Ids.includes(c.id)||batch05Ids.includes(c.id))?c.flow:family(c.id)==="40"?{kind:"sequence",steps:[["call","Call "+v.code.match(/^def (\w+)/)[1]+": output both menu lines"],["call","Repeat the procedure call"]]}:family(c.id)==="37"?{...neutralFlows["37"],steps:[["process","Store "+c.visual.values.length+" scores in order"],["process","Set i = 0"]]}:c.flow};
}
export function addLanguageToggle({python,bar}){
 const label=document.createElement("label");label.textContent="Language ";
 const select=document.createElement("select");select.setAttribute("aria-label","Coding language");
 const options=[["ocr-erl","OCR ERL"],["python","Python"]];
 if(new URLSearchParams(location.search).get("sql-pilot")==="1")options.push(["sql","SQL"]);
 for(const [value,title] of options){const o=document.createElement("option");o.value=value;o.textContent=title;select.append(o);}
 select.value=python?"python":"ocr-erl";label.append(select);bar.append(label);
 select.addEventListener("change",()=>{
  if(!confirm("Switch programming language? Save any unfinished editor code first. Test and trace evidence is kept separately.")){select.value=python?"python":"ocr-erl";return;}
  if(select.value==="sql"){
   const target=new URL("./sql-select.html",location.href);
   target.searchParams.set("return",location.pathname+location.search+location.hash);
   location.assign(target.href);return;
  }
  const u=new URL(location.href);u.searchParams.delete("python-pilot");u.searchParams.set("lang",select.value);location.assign(u.href);
 });
}
export function configurePythonEditor(c,frame,external,bar,scaffold){
 // Preserve the I Do stage when the shared challenge has an algorithm but no authored flowchart.
 // Do not invent a flowchart or modify the shared ERL renderer.
 const plan=document.getElementById("planSolution"),preview=document.getElementById("flowchartPreview");
 if(plan?.hidden&&preview&&c.trace?.algorithm){
  const heading=document.createElement("h3");heading.textContent="Algorithm plan";
  const steps=document.createElement("ol");
  for(const text of c.trace.algorithm.split("→").map(v=>v.trim()).filter(Boolean)){
   const li=document.createElement("li");li.textContent=text;steps.append(li);
  }
  preview.replaceChildren(heading,steps);plan.hidden=false;
 }
 const origin="https://webedupy.ethz.ch";
 const url=origin+"/#?lang=en&layout="+encodeURIComponent(JSON.stringify(["Editor","Console"]))+((c.pythonFileWorkspace||c.pythonFiles?.length)?"&file_system_size=20":"");
 bar.querySelector("strong").textContent="Python IDE · WebEduPy";
 frame.title="WebEduPy Python IDE";external.href=url;frame.setAttribute("allow","clipboard-write");
 frame.closest("section").setAttribute("aria-label","Python editor");
 const btn=document.createElement("button");btn.type="button";btn.className="primary";btn.textContent=c.pythonFiles?.length?"Load Python starter and sample file":"Load Python starter into editor";btn.disabled=true;
 const status=document.createElement("p");status.className="notebook-note";status.setAttribute("role","status");status.textContent="Waiting for Python IDE.";
 scaffold.append(btn,status);
 if(c.pythonFiles?.length){const note=document.createElement("p");note.className="notebook-note";note.textContent="Sample file: "+c.pythonFiles.map(f=>f.name).join(", ")+". Edit the text file in the IDE for each test, save it, then run main.py. Loading the starter replaces all workspace files.";scaffold.append(note);}
 let ready=false,loadFailed=false;
 window.addEventListener("message",e=>{
  if(e.origin!==origin||e.source!==frame.contentWindow||!e.data||typeof e.data!=="object")return;
  if(e.data.type==="pythonReady"){ready=true;btn.disabled=false;status.textContent="Python IDE ready. Loading starter is optional.";}
  if(e.data.type==="postMessage_error"){loadFailed=true;status.textContent="Python editor reported an integration error.";}
  if(e.data.type==="ready"&&e.data.data==="files"&&!loadFailed){status.textContent="Python editor acknowledged the starter workspace.";if(c.pythonFileWorkspace||c.pythonFiles?.length)frame.contentWindow.postMessage({type:"set_run_file",data:{filename:"main.py"}},origin);}
 });
 btn.addEventListener("click",()=>{
  if(!ready||!confirm("Replace the Python workspace with this starter? Save existing code first."))return;
  loadFailed=false;
  frame.contentWindow.postMessage({type:"files",data:[{name:"main.py",data:c.starter},...(c.pythonFiles||[])]},origin);
 });
}
