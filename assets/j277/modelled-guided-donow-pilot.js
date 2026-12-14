import {buildErlStepper} from './erl-stepper.js?v=20261213-erl-test-runs1';
for(const host of document.querySelectorAll('.j277-donow-model-phase .j277-guided-trace-host')){
 try{const stepper=buildErlStepper(JSON.parse(host.dataset.worked),window.J277Autumn2?.renderErlPanel);if(stepper)host.replaceChildren(stepper);}catch(error){console.warn('J277 modelled trace pilot:',error);}
}

// Keep authored leading spaces as a measured monospace indentation cell.
 // Apply after execution panels have been constructed, without replacing the
 // live line elements, their highlighting, or any of the authored source.
for(const line of document.querySelectorAll('.j277-donow-model-phase .nl-erl-code .nl-erl-line')){
 const source=line.textContent;
 const leading=source.match(/^[ \t]*/)[0];
 const body=document.createElement('span');body.className='j277-erl-line-content';
 body.append(...Array.from(line.childNodes));
 if(leading.length){
  const first=body.firstChild;
  if(first?.nodeType===Node.TEXT_NODE&&first.textContent.startsWith(leading)){
   first.textContent=first.textContent.slice(leading.length);
   const indent=document.createElement('span');indent.className='j277-erl-indent';
   indent.style.setProperty('--erl-indent',String(leading.replace(/\t/g,'    ').length)+'ch');
   indent.textContent=leading;body.prepend(indent);
  }
 }
 line.append(body);
 if(line.textContent!==source)throw new Error('ERL indentation changed source text');
}

// Live RHS enlargement pilot. Preserve the existing DOM, stepper instance,
// lesson controls and footer; never clone a running stepper into a dialog.
const pilotModels=[...document.querySelectorAll('.j277-donow-model-phase .j277-practical-model')];
function setExpanded(model,expanded){
 model.classList.toggle('j277-rhs-expanded',expanded);
 const panel=model.querySelector(':scope > :is(.ido-method,.wedo-practice)');
 if(panel){panel.setAttribute('aria-expanded',String(expanded));panel.setAttribute('aria-label',expanded?'Expanded demonstration. Click or press Enter to return to question.':'Demonstration. Click or press Enter to enlarge.');}
}
for(const model of pilotModels){
 const panel=model.querySelector(':scope > :is(.ido-method,.wedo-practice)');
 if(!panel)continue;
 panel.tabIndex=0;
 panel.setAttribute('role','region');
 setExpanded(model,false);
 panel.addEventListener('keydown',event=>{
  if(event.target!==panel||!['Enter',' '].includes(event.key))return;
  event.preventDefault();event.stopPropagation();
  setExpanded(model,!model.classList.contains('j277-rhs-expanded'));
 });
 panel.addEventListener('click',event=>{
  if(event.target.closest('button,a,input,select,textarea,[contenteditable],[data-classroom-zoom]')||window.getSelection()?.toString())return;
  setExpanded(model,!model.classList.contains('j277-rhs-expanded'));
 });
}
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape')return;
 const model=pilotModels.find(item=>item.classList.contains('j277-rhs-expanded')&&!item.hidden&&item.closest('.page.active'));
 if(model){event.preventDefault();setExpanded(model,false);model.querySelector(':scope > :is(.ido-method,.wedo-practice)')?.focus({preventScroll:true});}
});
const visibilityObserver=new MutationObserver(()=>{
 for(const model of pilotModels)if(model.hidden||!model.closest('.page.active'))setExpanded(model,false);
});
for(const model of pilotModels){
 visibilityObserver.observe(model,{attributes:true,attributeFilter:['hidden']});
 const page=model.closest('.page');if(page)visibilityObserver.observe(page,{attributes:true,attributeFilter:['class']});
}
