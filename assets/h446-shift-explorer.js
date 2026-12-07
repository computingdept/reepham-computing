/* Shared H446 signed shift explorer. No lesson-specific behaviour. */
(function(root){
"use strict";
const bits=v=>(v&255).toString(2).padStart(8,"0");
const signed=v=>(v&128)?(v&255)-256:v&255;
function shift(value,direction,mode){
 const before=value&255,negative=!!(before&128),left=direction==="left";
 const inserted=left?0:mode==="arithmetic"&&negative?1:0;
 const dropped=left?(before>>>7)&1:before&1;
 const after=left?(before<<1)&255:(before>>>1)|(inserted<<7);
 return {before,after,inserted,dropped,direction,mode,signedOverflow:left&&(signed(before)*2< -128||signed(before)*2>127),unsignedOverflow:left&&!!dropped};
}
function mount(host){
 if(host.dataset.shiftMounted)return;
 host.dataset.shiftMounted="true";
 const doc=host.ownerDocument,el=(tag,cls,t)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=t;return e;};
 const initial=/^[01]{8}$/.test(host.dataset.start||"")?parseInt(host.dataset.start,2):244;
 let value=initial,mode="arithmetic",interpretation="signed",last=null,history=[];
 const controls=el("div","shift-controls"),row=el("div","shift-controls"),label=el("label","shift-field","Shift type"),select=el("select");
 [["arithmetic","Arithmetic"],["logical","Logical"]].forEach(([v,t])=>{const opt=el("option","",t);opt.value=v;select.append(opt)});select.value=mode;label.append(select);
 const repLabel=el("label","shift-field","Interpret as"),rep=el("select");
 [["signed","Two’s complement"],["unsigned","Unsigned"]].forEach(([v,t])=>{const opt=el("option","",t);opt.value=v;rep.append(opt)});rep.value=interpretation;repLabel.append(rep);
 const reset=el("button","shift-button","Reset"),left=el("button","shift-button","← Shift left"),right=el("button","shift-button","Shift right →"),undo=el("button","shift-button","Undo");
 [reset,left,right,undo].forEach(b=>b.type="button");
 controls.append(label,rep,reset);row.append(left,undo,right);
 const diagram=el("div","shift-diagram"),status=el("p","shift-status"),explain=el("p","shift-explain"),log=el("p","shift-history");
 status.setAttribute("aria-live","polite");explain.setAttribute("aria-live","polite");
 const editor=el("div","shift-editor"),caption=el("p","shift-caption","Click any current bit to change the starting value. Each arrow moves exactly one place.");
 host.replaceChildren(controls,editor,caption,row,diagram,status,explain,log);
 const denary=v=>interpretation==="signed"?signed(v):v;
 function render(animate=false){
  editor.replaceChildren();
  const head=el("div","shift-line"),name=el("strong","shift-name","Current bits"),cells=el("div","shift-bits");
  [...bits(value)].forEach((b,i)=>{const btn=el("button","shift-bit",b);btn.type="button";btn.setAttribute("aria-label","Bit "+(7-i)+", "+b+"; click to toggle");btn.setAttribute("aria-pressed",String(b==="1"));if(i===0&&interpretation==="signed")btn.classList.add("sign");btn.onclick=()=>{value^=1<<(7-i);last=null;history=[];render();editor.querySelectorAll("button")[i].focus();};cells.append(btn);});
  head.append(name,cells,el("strong","shift-value",String(denary(value))));editor.append(head);
  diagram.replaceChildren();
  function line(title,v,mark,cls){const r=el("div","shift-line"),b=el("div","shift-bits");[...bits(v)].forEach((digit,i)=>{const cell=el("span","shift-bit"+(i===mark?" "+cls:""),digit);if(i===0&&interpretation==="signed")cell.classList.add("sign");b.append(cell);});r.append(el("strong","shift-name",title),b,el("strong","shift-value",String(denary(v))));return r;}
  if(last){const isLeft=last.direction==="left",old=line("Before",last.before,isLeft?0:7,"lost"),after=line("After",last.after,isLeft?7:0,"inserted");const edge=el("div","shift-edges");edge.append(el("span","shift-dropped","Dropped: "+last.dropped+" (leaves "+(isLeft?"left":"right")+")"),el("span","shift-added","Inserted: "+last.inserted+" (enters "+(isLeft?"right":"left")+")"));
   diagram.append(old,after,edge);
   if(animate){after.classList.add(isLeft?"move-left":"move-right");old.classList.add(isLeft?"drop-left":"drop-right");}
   status.textContent=denary(last.before)+" → "+denary(last.after);
   let reason=isLeft?"Both left shifts insert 0 on the right.":last.mode==="arithmetic"?"Arithmetic right copies the old sign bit ("+last.inserted+").":"Logical right inserts 0 on the left.";
   if(isLeft&&(interpretation==="signed"?last.signedOverflow:last.unsignedOverflow))reason+=" Overflow: the exact doubled value "+(denary(last.before)*2)+" is outside the "+(interpretation==="signed"?"−128 to 127":"0 to 255")+" range.";
   if(!isLeft&&last.mode==="logical"&&interpretation==="signed"&&signed(last.before)<0)reason+=" The negative number becomes non-negative.";
   if(!isLeft&&last.mode==="arithmetic"&&interpretation==="signed"&&last.dropped)reason+=" The discarded low bit means division rounds towards negative infinity.";
   if(!isLeft&&last.mode==="arithmetic"&&interpretation==="unsigned"&&(last.before&128))reason+=" The top bit is copied even when interpreted as unsigned; this is not unsigned division.";
   explain.textContent=reason;
  }else{status.textContent="Denary: "+denary(value);explain.textContent="Predict the next bit pattern, then choose a direction.";}
  log.textContent=history.length?"Steps: "+history.length+" · "+history.slice(-3).map(x=>bits(x.after)).join(" → "):"No shifts yet.";
  undo.disabled=history.length===0;
 }
 function move(direction){last=shift(value,direction,mode);history.push(last);value=last.after;render(true);}
 select.onchange=()=>{mode=select.value;};rep.onchange=()=>{interpretation=rep.value;render();};
 left.onclick=()=>move("left");right.onclick=()=>move("right");
 reset.onclick=()=>{value=initial;history=[];last=null;render();};
 undo.onclick=()=>{const prev=history.pop();if(prev){value=prev.before;last=history[history.length-1]||null;render();}};
 render();
}
function init(){document.querySelectorAll("[data-h446-shift-explorer]").forEach(mount);}
if(typeof module==="object"&&module.exports)module.exports={shift,bits,signed,mount};else{root.H446ShiftExplorer={mount};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();}
})(typeof window!=="undefined"?window:this);
