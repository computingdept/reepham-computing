// Revision-only matching projections from explicitly reviewed central records.
function fingerprint(r){
 let h=2166136261;const text=[r.question,r.answer,r.worked_answer_json].join("\u001f");
 for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)>>>0;
 return text.length+":"+h.toString(16);
}
function answerPairs(r,kind){
 const a=r.answer.trim().replace(/\.$/,"");
 const segments=kind==="sentences"?a.split(/\.\s+/):kind==="lines"?a.split(/\n+/):a.split(/\s*;\s*/);
 const pairs=segments.map(s=>{
  const separator=kind==="equals"?"=":kind==="arrows"?"→":/^[^:]+:/.test(s)?":":"=";
  const i=s.indexOf(separator);
  if(i<=0)return null;
  const label=s.slice(0,i).trim(),value=s.slice(i+separator.length).trim();
  return label&&value?{label,value}:null;
 });
 if(pairs.length<2||pairs.length>8||pairs.some(p=>!p)||new Set(pairs.map(p=>p.label)).size!==pairs.length||new Set(pairs.map(p=>p.value)).size<2)return null;
 return pairs;
}
function shuffledTokens(pairs,random=Math.random){
 const items=pairs.map((p,id)=>({id,value:p.value}));
 for(let i=items.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[items[i],items[j]]=[items[j],items[i]];}
 if(items.every((x,i)=>x.value===pairs[i].value)){const j=items.findIndex(x=>x.value!==items[0].value);[items[0],items[j]]=[items[j],items[0]];}
 return items;
}

const RULES=Object.freeze({
 "J277-R-1.1.3-015": ["158:cc2e6fa4","colon"],
 "J277-R-1.1.3-016": ["223:47fa1531","colon"],
 "J277-R-1.1.3-017": ["190:10537cf3","colon"],
 "J277-R-1.1.3-018": ["183:ca4fc870","colon"],
 "J277-L003-Q3": [
  "475:9f20a7b8",
  "sentences"
 ],
 "J277-L027-Q4": [
  "848:98f1b456",
  "colon"
 ],
 "J277-L047-Q4": [
  "671:65f0b799",
  "equals"
 ],
 "J277-L147-Q3": [
  "650:50a26dd0",
  "equals"
 ],
 "J277-L161-Q3": [
  "475:9f20a7b8",
  "sentences"
 ],
 "H446-L016-Q3": [
  "118:4b2375ee",
  "sentences"
 ],
 "H446-L022-Q3": [
  "151:1e2e5bd5",
  "sentences"
 ],
 "H446-L023-Q4": [
  "1025:90b89cb0",
  "colon"
 ],
 "H446-L026-Q4": [
  "1021:60e2ede5",
  "colon"
 ],
 "H446-L033-Q4": [
  "545:6719a974",
  "colon"
 ],
 "H446-L034-Q4": [
  "1282:b446f807",
  "colon"
 ],
 "H446-L049-Q4": [
  "1122:3dbcd66b",
  "colon"
 ],
 "H446-L054-Q4": [
  "463:eeab12cd",
  "arrows"
 ],
 "H446-L062-Q4": [
  "1040:884e5a08",
  "colon"
 ],
 "H446-L108-Q4": [
  "670:a5c02c59",
  "colon"
 ],
 "H446-L113-Q4": [
  "1038:e4e63638",
  "colon"
 ],
 "H446-L115-Q4": [
  "1191:87f98a86",
  "colon"
 ],
 "H446-L123-Q4": [
  "420:b268103f",
  "arrows"
 ],
 "H446-L125-Q4": [
  "555:e3f470fd",
  "equals"
 ],
 "H446-L128-Q4": [
  "655:cbba10e8",
  "colon"
 ],
 "H446-L140-Q4": [
  "1068:341b366e",
  "colon"
 ],
 "H446-L152-Q4": [
  "1058:6a8c6a3e",
  "colon"
 ],
 "H446-L197-Q4": [
  "856:e7958853",
  "colon"
 ],
 "H446-L198-Q4": [
  "1071:b937d364",
  "colon"
 ],
 "H446-L200-Q4": [
  "684:b0b118be",
  "colon"
 ],
 "H446-L201-Q4": [
  "447:b4223108",
  "arrows"
 ],
 "H446-L206-Q4": [
  "1136:30760c96",
  "colon"
 ],
 "H446-L226-Q4": [
  "716:f6cc5f30",
  "lines"
 ],
 "H446-L247-Q4": [
  "940:7f27fe89",
  "colon"
 ],
 "H446-L264-Q4": [
  "586:fe242758",
  "colon"
 ],
 "H446-L296-Q4": [
  "868:faed21af",
  "colon"
 ],
 "H446-L320-Q4": [
  "1066:cbab99cd",
  "colon"
 ]
});
export function matchRecallRule(record){
 const rule=RULES[record?.question_id];
 if(!rule||fingerprint(record)!==rule[0])return null;
 const pairs=answerPairs(record,rule[1]);if(!pairs)return null;
 return {pairs,check:values=>Array.isArray(values)&&values.length===pairs.length&&values.every((v,i)=>v===pairs[i].value)};
}
export function mountRecallMatch(parent,rule){
 const tokens=shuffledTokens(rule.pairs),assigned=rule.pairs.map(()=>null);
 let selected=null,dragged=null,locked=false;
 const instruction=document.createElement("p");instruction.className="muted";instruction.textContent="Drag an answer to its matching row, or select an answer and then its row. Select a filled row to return its answer.";
 const bank=document.createElement("div");bank.className="recall-match-bank";
 const rows=document.createElement("div");rows.className="recall-match-rows";
 const status=document.createElement("p");status.className="recall-match-status";status.setAttribute("aria-live","polite");
 parent.append(instruction,bank,rows,status);
 const token=id=>tokens.find(t=>t.id===id);
 const available=id=>token(id)&&!assigned.includes(id);
 function place(id,index,focus){
  if(locked||!available(id)||index<0||index>=assigned.length)return;
  assigned[index]=id;selected=null;dragged=null;render();
  status.textContent="Matched "+rule.pairs[index].label+" with "+token(id).value+".";
  if(focus)(bank.querySelector("button:not(:disabled)")||rows.querySelector("button:not(:disabled)"))?.focus();
 }
 function render(){
  bank.replaceChildren();rows.replaceChildren();
  for(const t of tokens){
   if(!available(t.id))continue;
   const button=document.createElement("button");button.type="button";button.className="recall-match-token";
   button.dataset.tokenId=String(t.id);button.textContent=t.value;button.draggable=!locked;button.disabled=locked;
   button.setAttribute("aria-pressed",String(selected===t.id));
   button.addEventListener("click",()=>{if(locked)return;selected=selected===t.id?null:t.id;render();status.textContent=selected===null?"Selection cleared.":"Selected "+t.value+". Choose a matching row.";if(selected!==null)rows.querySelector("button")?.focus();else bank.querySelector('[data-token-id="'+t.id+'"]')?.focus();});
   button.addEventListener("dragstart",e=>{if(locked){e.preventDefault();return;}dragged=t.id;if(e.dataTransfer){e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",String(t.id));}});
   button.addEventListener("dragend",()=>{dragged=null;});
   bank.append(button);
  }
  if(!bank.children.length){const p=document.createElement("p");p.className="muted";p.textContent="All answers placed.";bank.append(p);}
  rule.pairs.forEach((pair,index)=>{
   const row=document.createElement("div");row.className="recall-match-row";
   const label=document.createElement("span");label.textContent=pair.label;label.className="recall-match-label";
   const slot=document.createElement("button");slot.type="button";slot.className="recall-match-slot";slot.dataset.slotIndex=String(index);
   const id=assigned[index],value=id===null?"":token(id).value;
   slot.textContent=id===null?"Select or drop answer":value;slot.disabled=locked;
   slot.setAttribute("aria-label",pair.label+": "+(id===null?"empty":value));
   slot.addEventListener("click",()=>{
    if(locked)return;
    if(selected!==null){place(selected,index,true);return;}
    if(id!==null){assigned[index]=null;render();status.textContent="Returned "+value+" to the answer bank.";bank.querySelector('[data-token-id="'+id+'"]')?.focus();}
    else status.textContent="Select an answer first.";
   });
   row.addEventListener("dragover",e=>{if(!locked&&dragged!==null&&available(dragged)){e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect="move";}});
   row.addEventListener("drop",e=>{if(!locked&&dragged!==null){e.preventDefault();place(dragged,index,false);}});
   if(locked){const correct=value===pair.value;row.dataset.result=correct?"correct":"incorrect";slot.textContent=value+(correct?" ✓":" ✗");}
   row.append(label,slot);rows.append(row);
  });
 }
 render();
 return {check(){
  if(locked)return null;
  if(assigned.some(v=>v===null)){status.textContent="Match every row before checking your answer.";return null;}
  const values=assigned.map(id=>token(id).value),correct=rule.check(values);
  locked=true;selected=null;render();status.textContent=correct?"Correct matches.":"Compare your matches with the model answer.";
  return {correct};
 }};
}
