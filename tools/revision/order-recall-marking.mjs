// Revision-only ordering projections from reviewed central recall records.
// The source prompt, answer and worked solution must remain unchanged.
function fingerprint(r){
 let h=2166136261;const text=[r.question,r.answer,r.worked_answer_json].join("\u001f");
 for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)>>>0;
 return text.length+":"+h.toString(16);
}
function answerSequence(r,kind){
 const w=JSON.parse(r.worked_answer_json||"null");
 if(kind==="bubble"){
  const block=w?.steps?.flatMap(s=>s.blocks).find(b=>b.type==="bubble-pass-stepper");
  if(!Array.isArray(block?.values)||block.values.length<4||block.values.length>8||!block.values.every(Number.isFinite))return null;
  const values=[...block.values],states=[];
  for(let i=0;i<values.length-1;i++){
   if(values[i]>values[i+1])[values[i],values[i+1]]=[values[i+1],values[i]];
   states.push("["+values.join(", ")+"]");
  }
  if(values.join(",")!==r.answer.replace(/\s+/g,""))return null;
  return states;
 }
 const source=kind==="truth"?r.answer.split(".")[0]:r.answer.replace(/^Q:\s*/,"");
 const values=source.split(",").map(v=>v.trim());
 if(values.length<3||values.length>8||values.some(v=>!/^-?\d+$/.test(v)))return null;
 if(kind==="truth"&&(values.length!==8||values.some((v,i)=>v!==i.toString(2).padStart(3,"0"))))return null;
 return values;
}
function sameSequence(a,b){return a.length===b.length&&a.every((v,i)=>v===b[i]);}
function shuffledSequence(values,random=Math.random){
 const items=values.map((value,id)=>({id,value}));
 for(let i=items.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[items[i],items[j]]=[items[j],items[i]];}
 if(sameSequence(items.map(x=>x.value),values)){
  const other=items.findIndex(x=>x.value!==items[0].value);
  if(other<0)return null;
  [items[0],items[other]]=[items[other],items[0]];
 }
 return items;
}
function moveItem(items,from,to){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||from>=items.length||to<0||to>=items.length||from===to)return false;
 const [item]=items.splice(from,1);items.splice(to,0,item);return true;
}

const RULES=Object.freeze({
 "J277-L020-Q4": [
  "382:8b814c60",
  "bubble"
 ],
 "J277-L045-Q4": [
  "331:6b150e60",
  "bubble"
 ],
 "J277-L090-Q4": [
  "353:5d452cb2",
  "values"
 ],
 "J277-L096-Q3": [
  "796:6c1cee4a",
  "truth"
 ],
 "J277-L111-Q4": [
  "342:d9215a64",
  "bubble"
 ],
 "J277-L114-Q4": [
  "352:679b30f1",
  "values"
 ],
 "H446-L032-Q3": [
  "976:f884c442",
  "values"
 ],
 "H446-L033-Q3": [
  "1160:1f1daf8",
  "values"
 ],
 "H446-L046-Q3": [
  "342:39508ee7",
  "values"
 ],
 "H446-L048-Q4": [
  "581:a60c4d25",
  "values"
 ],
 "H446-L055-Q4": [
  "1626:a2801289",
  "values"
 ],
 "H446-L060-Q4": [
  "684:9aadcc28",
  "values"
 ],
 "H446-L081-Q4": [
  "330:13ee0424",
  "bubble"
 ],
 "H446-L105-Q4": [
  "565:8d1af40",
  "values"
 ],
 "H446-L117-Q4": [
  "294:148d66f3",
  "bubble"
 ],
 "H446-L184-Q4": [
  "359:dfe767b8",
  "bubble"
 ],
 "H446-L248-Q4": [
  "779:310e00e4",
  "values"
 ],
 "H446-L260-Q4": [
  "300:e4b937ad",
  "bubble"
 ],
 "H446-L288-Q4": [
  "691:95bcbb15",
  "values"
 ]
});
export function orderRecallRule(record){
 const rule=RULES[record?.question_id];
 if(!rule||fingerprint(record)!==rule[0])return null;
 try{
  const values=answerSequence(record,rule[1]);
  if(!values||new Set(values).size<2)return null;
  return {values,check:answer=>sameSequence(answer,values)};
 }catch{return null;}
}
export function mountRecallOrder(parent,rule){
 const items=shuffledSequence(rule.values);
 if(!items)throw Error("Ordering activity has no distinct items");
 let locked=false,dragged=null;
 const instruction=document.createElement("p");
 instruction.className="muted";instruction.textContent="Drag the rows into the correct order, or use the up and down buttons.";
 const list=document.createElement("ol");list.className="recall-order";
 const status=document.createElement("p");status.className="recall-order-status";status.setAttribute("aria-live","polite");
 parent.append(instruction,list,status);
 function move(from,to,focus){
  if(locked||!moveItem(items,from,to))return;
  const id=items[to].id;render();
  status.textContent="Moved to position "+(to+1)+".";
  if(focus){
   const row=list.querySelector('[data-order-id="'+id+'"]');
   const control=row?.querySelector('[data-direction="'+focus+'"]:not(:disabled)')||row?.querySelector('button:not(:disabled)');
   control?.focus();
  }
 }
 function render(){
  list.replaceChildren();
  items.forEach((item,index)=>{
   const row=document.createElement("li");row.dataset.orderId=String(item.id);
   row.draggable=!locked;
   const grip=document.createElement("span");grip.className="recall-order-grip";grip.textContent="⋮⋮";grip.setAttribute("aria-hidden","true");
   const value=document.createElement("span");value.className="recall-order-value";value.textContent=item.value;
   row.append(grip,value);
   for(const [direction,delta,arrow] of [["up",-1,"↑"],["down",1,"↓"]]){
    const button=document.createElement("button");button.type="button";button.dataset.direction=direction;button.textContent=arrow;
    button.setAttribute("aria-label","Move "+item.value+" "+direction+" from position "+(index+1));
    button.disabled=locked||index+delta<0||index+delta>=items.length;
    button.addEventListener("click",()=>move(index,index+delta,direction));row.append(button);
   }
   row.addEventListener("dragstart",event=>{
    if(locked){event.preventDefault();return;}
    dragged=item.id;if(event.dataTransfer){event.dataTransfer.effectAllowed="move";event.dataTransfer.setData("text/plain",String(item.id));}
   });
   row.addEventListener("dragover",event=>{if(!locked&&dragged!==null){event.preventDefault();if(event.dataTransfer)event.dataTransfer.dropEffect="move";}});
   row.addEventListener("drop",event=>{
    if(locked||dragged===null)return;
    event.preventDefault();const from=items.findIndex(x=>x.id===dragged);dragged=null;move(from,index);
   });
   row.addEventListener("dragend",()=>{dragged=null;});
   if(locked)row.dataset.result=item.value===rule.values[index]?"correct":"incorrect";
   list.append(row);
  });
 }
 render();
 return {check(){
  if(locked)return null;
  locked=true;const correct=rule.check(items.map(x=>x.value));render();
  status.textContent=correct?"Correct order.":"Compare your order with the worked answer.";
  return {correct,expected:rule.values.join(" → ")};
 }};
}
