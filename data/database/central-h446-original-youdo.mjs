import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const norm=s=>String(s??"").replace(/\s+/g," ").trim(),compact=s=>norm(s).replace(/\s/g,"");
const need=(ok,message)=>{if(!ok)throw Error(message);};
const blocked=".phase-tag,.classroom-marks,.source-note,.rhs-y13-source,.rhs-credited-mark,.rhs-teacher-tick,.answer-panel-label,.answer-result-label,.answer-heading,.rhs-y13-context-title,a,mark,code,pre,svg,img,table,figure,button,input,details";
const structural="pre,code,svg,img,table,figure,canvas,iframe,video,input,select,button,details,math";
const tariff=s=>(String(s).match(/\[\d+(?:\s+marks?)?\]|\(\d+\)|\b\d+\s*marks?\b/gi)||[]).join("|");
const escapeReg=s=>s.replace(/[.*+?^$${}()|[\]\\]/g,"\\$&");
export function inspectField(node,baseline){
 need(node&&norm(node.textContent)&&norm(baseline),"Missing field identity");
 const walker=node.ownerDocument.createTreeWalker(node,4),leaves=[];let n,index=0;
 while((n=walker.nextNode())){
  const text=n.nodeValue,value=norm(text),parent=n.parentElement;
  if(value.length>=12&&text.trim()===value&&/[a-zA-Z]{4,}/.test(value)&&!parent.closest(blocked)&&!(parent.tagName==="STRONG"&&parent.parentElement===node)&&parent.closest("p,h2,h3,li,.rhs-credited-text,.rhs-response-text,.answer-result-value,.question-text,.rhs-y13-context,.rhs-y13-task")){
   // Exact, unique normalised substring; never infer a partial answer or repeated phrase.
   const start=baseline.indexOf(value);
   if(start>=0&&baseline.lastIndexOf(value)===start)leaves.push({index,text,value,start});
  }
  index++;
 }
 return {text:node.textContent,leaves:leaves.filter(a=>!leaves.some(b=>a!==b&&a.start<b.start+b.value.length&&b.start<a.start+a.value.length))};
}
function leafAt(node,index){
 const w=node.ownerDocument.createTreeWalker(node,4);let n,i=0;
 while((n=w.nextNode())){if(i++===index)return n;}return null;
}
function fieldPlan(node,baseline,value,frozen){
 need(node&&node.textContent===frozen.text,"Runtime field identity changed");
 const inspected=inspectField(node,baseline);
 need(JSON.stringify(inspected.leaves)===JSON.stringify(frozen.leaves),"Runtime editable boundaries changed");
 if(value===baseline)return null;
 need(norm(value)&&tariff(value)===tariff(baseline),"Blank field or altered mark allocation");
 const options=[];
 for(const leaf of frozen.leaves){
  const before=baseline.slice(0,leaf.start),after=baseline.slice(leaf.start+leaf.value.length);
  if(!value.startsWith(before)||!value.endsWith(after)||value.length<=before.length+after.length)continue;
  const replacement=value.slice(before.length,value.length-after.length);
  if(replacement===leaf.value||!norm(replacement))continue;
  const target=leafAt(node,leaf.index);
  need(target?.nodeValue===leaf.text,"Text leaf changed");
  const lead=leaf.text.match(/^\s*/)[0],tail=leaf.text.match(/\s*$/)[0];
  options.push({target,value:lead+replacement+tail});
 }
 need(options.length===1,"Edit crosses verified prose boundary");
 return options[0];
}
export async function connectOriginalYouDo(root,lesson){
 const report={lesson,connected:[],held:[]};
 const get=async p=>{const r=await fetch(p,{cache:"no-store"});need(r.ok,"Missing source "+p);return r.text();};
 const reg=JSON.parse(await get("/data/database/h446-original-youdo-register.json"));
 const items=reg.placements.filter(p=>p.lesson===lesson);if(!items.length)return report;
 const rows=parseCurriculumCsv(await get("/data/database/you_do.csv"),["record_id","question_text","answer_text"]);
 const cards=[...root.querySelectorAll(".youdo-question")];
 for(const p of items)try{
  const matches=rows.filter(r=>r.record_id===p.recordId),card=cards[p.stage-1];
  need(matches.length===1&&cards.length===p.cardCount&&card&&!card.dataset.rhsBankId&&!card.querySelector(structural),"Question slot or layout changed");
  const row=matches[0];
  for(const [k,v] of Object.entries(p.identity))need(row[k]===v,"Inventory identity changed: "+k);
  const prompt=card.querySelector(".youdo-question-prompt"),answer=card.querySelector(".youdo-solution");
  const q=fieldPlan(prompt,p.question,row.question_text,p.prompt),a=fieldPlan(answer,p.answer,row.answer_text,p.solution);
  // Validate both fields before either write.
  if(q)q.target.nodeValue=q.value;
  if(a)a.target.nodeValue=a.value;
  report.connected.push({id:p.recordId,changed:!!q||!!a});
 }catch(e){report.held.push({id:p.recordId,reason:String(e.message)});}
 return report;
}
