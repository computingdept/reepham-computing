// Opt-in Python pilot: only five existing challenge IDs. No writes to the central database.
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
export const pilotIds=["30","32","34","37","40"];
export async function loadVariant(c){
 const res=await fetch(new URL("./python-pilot-implementations.json",import.meta.url),{cache:"no-cache"});
 if(!res.ok)throw Error("Python variants unavailable");
 const variants=await res.json(),v=variants.find(x=>x.challenge_id==="j277-"+c.id&&x.language_id==="python");
 if(!v||!c.trace||typeof v.code!=="string"||typeof v.starter!=="string"||!Array.isArray(v.hints)||v.hints.length!==c.req.length)throw Error("Python variant does not match the existing challenge");
 const t=traceData[c.id],lines=v.code.split("\n");
 if(!t||t.execution.length!==t.rows.length||t.execution.some(n=>n<1||n>lines.length)||t.rows.some(r=>r.length!==c.trace.headers.length-1))throw Error("Python trace does not match code");
 const checks=c.developmentChecks.map((x,i)=>c.id==="40"&&i===0?"Check the def line, colon and indented body. Run the program: are there any errors?":x);
 return {...c,language_id:"python",code:v.code,starter:v.starter,hints:v.hints,inlineHints:v.hints,developmentChecks:checks,trace:{...c.trace,execution:t.execution},pythonTraceAnswer:t.rows,pythonReferences:references[c.id].map(([syntax,meaning])=>({syntax,meaning})),flow:neutralFlows[c.id]||c.flow};
}
export function addLanguageToggle({python,bar}){
 const label=document.createElement("label");label.textContent="Language ";
 const select=document.createElement("select");select.setAttribute("aria-label","Coding language");
 for(const [value,title] of [["ocr-erl","OCR ERL"],["python","Python"]]){const o=document.createElement("option");o.value=value;o.textContent=title;select.append(o);}
 select.value=python?"python":"ocr-erl";label.append(select);bar.append(label);
 select.addEventListener("change",()=>{
  if(!confirm("Switch programming language? Save any unfinished editor code first. Test and trace evidence is kept separately.")){select.value=python?"python":"ocr-erl";return;}
  const u=new URL(location.href);u.searchParams.set("python-pilot","1");u.searchParams.set("lang",select.value);location.assign(u.href);
 });
}
export function configurePythonEditor(c,frame,external,bar,scaffold){
 const origin="https://webedupy.ethz.ch";
 const url=origin+"/#?lang=en&layout="+encodeURIComponent(JSON.stringify(["Editor","Console"]));
 bar.querySelector("strong").textContent="Python IDE · WebEduPy";
 frame.title="WebEduPy Python IDE";external.href=url;frame.setAttribute("allow","clipboard-write");
 frame.closest("section").setAttribute("aria-label","Python editor");
 const btn=document.createElement("button");btn.type="button";btn.className="primary";btn.textContent="Load Python starter into editor";btn.disabled=true;
 const status=document.createElement("p");status.className="notebook-note";status.setAttribute("role","status");status.textContent="Waiting for Python IDE.";
 scaffold.append(btn,status);
 let ready=false;
 window.addEventListener("message",e=>{
  if(e.origin!==origin||e.source!==frame.contentWindow||!e.data||typeof e.data!=="object")return;
  if(e.data.type==="pythonReady"){ready=true;btn.disabled=false;status.textContent="Python IDE ready. Loading starter is optional.";}
  if(e.data.type==="postMessage_error")status.textContent="Python editor reported an integration error.";
  if(e.data.type==="ready"&&e.data.data==="files")status.textContent="Python editor acknowledged the starter file.";
 });
 btn.addEventListener("click",()=>{
  if(!ready||!confirm("Replace the Python workspace with this starter? Save existing code first."))return;
  frame.contentWindow.postMessage({type:"files",data:[{name:"main.py",data:c.starter}]},origin);
 });
}
