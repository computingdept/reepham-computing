import {buildErlStepper} from './erl-stepper.js?v=20261213-erl-test-runs1';
for(const host of document.querySelectorAll('.j277-donow-model-phase .j277-guided-trace-host')){
 try{const stepper=buildErlStepper(JSON.parse(host.dataset.worked),window.J277Autumn2?.renderErlPanel);if(stepper)host.replaceChildren(stepper);}catch(error){console.warn('J277 modelled trace pilot:',error);}
}

// Live RHS enlargement pilot. Preserve the existing DOM, stepper instance,
// lesson controls and footer; never clone a running stepper into a dialog.
const pilotModels=[...document.querySelectorAll('.j277-donow-model-phase .j277-practical-model')];
function setExpanded(model,expanded){
 model.classList.toggle('j277-rhs-expanded',expanded);
 const button=model.querySelector('.j277-expand-button');
 if(button){button.setAttribute('aria-expanded',String(expanded));button.textContent=expanded?'↙ Return to question':'↗ Expand demonstration';}
}
for(const model of pilotModels){
 const panel=model.querySelector(':scope > :is(.ido-method,.wedo-practice)');
 if(!panel)continue;
 const toolbar=document.createElement('div');toolbar.className='j277-expand-toolbar';
 const button=document.createElement('button');button.type='button';button.className='j277-expand-button';toolbar.append(button);panel.prepend(toolbar);
 setExpanded(model,false);
 button.addEventListener('click',event=>{event.stopPropagation();setExpanded(model,!model.classList.contains('j277-rhs-expanded'));});
 panel.addEventListener('click',event=>{
  if(event.target.closest('button,a,input,select,textarea,[contenteditable],[data-classroom-zoom]')||window.getSelection()?.toString())return;
  setExpanded(model,!model.classList.contains('j277-rhs-expanded'));
 });
}
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape')return;
 const model=pilotModels.find(item=>item.classList.contains('j277-rhs-expanded')&&!item.hidden&&item.closest('.page.active'));
 if(model){event.preventDefault();setExpanded(model,false);model.querySelector('.j277-expand-button')?.focus({preventScroll:true});}
});
const visibilityObserver=new MutationObserver(()=>{
 for(const model of pilotModels)if(model.hidden||!model.closest('.page.active'))setExpanded(model,false);
});
for(const model of pilotModels){
 visibilityObserver.observe(model,{attributes:true,attributeFilter:['hidden']});
 const page=model.closest('.page');if(page)visibilityObserver.observe(page,{attributes:true,attributeFilter:['class']});
}
