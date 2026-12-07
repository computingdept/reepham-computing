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
 let origin=initial,value=initial,mode="arithmetic",interpretation="signed",last=null,history=[];
 const button=(cls,t)=>{const b=el("button",cls,t);b.type="button";return b;};
 function segments(items,title,callback){const group=el("div","shift-segments");group.setAttribute("role","group");group.setAttribute("aria-label",title);const entries=items.map(([v,t])=>{const b=button("shift-segment",t);b.onclick=()=>callback(v);group.append(b);return [v,b];});return {group,select:v=>entries.forEach(([k,b])=>b.setAttribute("aria-pressed",String(k===v)))};}
 const modeGroup=segments([["logical","Logical"],["arithmetic","Arithmetic"]],"Shift type",v=>{if(mode!==v){mode=v;value=origin;last=null;history=[];render();}});
 const repGroup=segments([["unsigned","Unsigned"],["signed","Two’s complement"]],"Interpretation",v=>{interpretation=v;render();});
 const controls=el("div","shift-controls");controls.append(modeGroup.group,repGroup.group);
 const before=el("div","shift-register"),after=el("div","shift-register"),moves=el("div","shift-moves");
 const left=button("shift-button shift-direction","← Shift left"),right=button("shift-button shift-direction","Shift right →");moves.append(left,right);
 const status=el("p","shift-status"),explain=el("p","shift-explain"),footer=el("div","shift-footer"),undo=button("shift-button shift-quiet","Undo"),reset=button("shift-button shift-quiet","Reset"),counter=el("span","shift-counter");
 status.setAttribute("aria-live","polite");footer.append(undo,counter,reset);
 host.replaceChildren(controls,before,moves,after,status,explain,footer);
 const denary=v=>interpretation==="signed"?signed(v):v;
 function register(target,title,v,editable,mark,kind,animate){
  target.replaceChildren();target.className="shift-register"+(animate?" "+animate:"");
  const heading=el("div","shift-register-head");heading.append(el("strong","shift-name",title),el("span","shift-value","Denary "+denary(v)));
  const cells=el("div","shift-bits");
  [...bits(v)].forEach((digit,i)=>{
   const c=el("div","shift-cell"),b=editable?button("shift-bit",digit):el("span","shift-bit",digit);
   if(i===0&&interpretation==="signed")b.classList.add("sign");
   if(i===mark)b.classList.add(kind);
   if(editable){b.setAttribute("aria-label","Bit "+(7-i)+", "+digit+"; tap to change starting value");b.setAttribute("aria-pressed",String(digit==="1"));b.onclick=()=>{origin=v^(1<<(7-i));value=origin;last=null;history=[];render();before.querySelectorAll("button")[i].focus();};}
   c.append(b);cells.append(c);
  });
  target.append(heading,cells);
  if(editable){const weights=el("div","shift-bits shift-weights");[interpretation==="signed"?"−128":"128","64","32","16","8","4","2","1"].forEach(w=>weights.append(el("span","",w)));target.append(weights);}
  if(last){const edge=el("div","shift-edges"),isLeft=last.direction==="left";
   const tag=el("span",kind==="lost"?"shift-dropped":"shift-added",kind==="lost"?"Discarded: "+last.dropped:"Inserted: "+last.inserted);
   edge.classList.add((kind==="lost"?isLeft:!isLeft)?"edge-left":"edge-right");edge.append(tag);target.append(edge);}
 }
 function render(animate=false){
  modeGroup.select(mode);repGroup.select(interpretation);
  const isLeft=last&&last.direction==="left";
  register(before,"Before · tap bits to edit",last?last.before:value,true,last?(isLeft?0:7):-1,"lost",last&&animate?(isLeft?"drop-left":"drop-right"):"");
  register(after,"After",value,false,last?(isLeft?7:0):-1,"inserted",last&&animate?(isLeft?"move-left":"move-right"):"");
  status.textContent=last?denary(last.before)+" → "+denary(last.after):"Denary "+denary(value);
  let reason="Predict the result, then shift. Switching shift type restarts from your starting value.";
  if(last){
   reason=isLeft?"Both left shifts insert 0 on the right.":last.mode==="arithmetic"?"Arithmetic right copies the old sign bit ("+last.inserted+").":"Logical right inserts 0 on the left.";
   if(isLeft&&(interpretation==="signed"?last.signedOverflow:last.unsignedOverflow))reason+=" Overflow: "+(denary(last.before)*2)+" is outside "+(interpretation==="signed"?"−128 to 127":"0 to 255")+".";
   if(!isLeft&&last.mode==="logical"&&interpretation==="signed"&&signed(last.before)<0)reason+=" The negative number becomes non-negative.";
   if(!isLeft&&last.mode==="arithmetic"&&interpretation==="signed"&&last.dropped)reason+=" Division rounds towards negative infinity.";
   if(!isLeft&&last.mode==="arithmetic"&&interpretation==="unsigned"&&(last.before&128))reason+=" This is not unsigned division.";
  }
  explain.textContent=reason;
  counter.textContent=history.length?history.length+" shift"+(history.length===1?"":"s"):"0 shifts";
  undo.disabled=history.length===0;
 }
 function move(d){last=shift(value,d,mode);history.push(last);value=last.after;render(true);}
 left.onclick=()=>move("left");right.onclick=()=>move("right");
 reset.onclick=()=>{origin=initial;value=initial;last=null;history=[];render();};
 undo.onclick=()=>{const prev=history.pop();if(prev){value=prev.before;last=history[history.length-1]||null;render();}};
 render();
}
function init(){document.querySelectorAll("[data-h446-shift-explorer]").forEach(mount);}
if(typeof module==="object"&&module.exports)module.exports={shift,bits,signed,mount};else{root.H446ShiftExplorer={mount};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();}
})(typeof window!=="undefined"?window:this);
