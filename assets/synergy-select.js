/* Progressive presentation enhancement. Native select remains the sole state and event source. */
(()=>{
'use strict';
if(!HTMLElement.prototype.showPopover||matchMedia('(pointer:coarse)').matches||matchMedia('(forced-colors:active)').matches)return;
const revision=/\/tools\/revision\/(?:j277|h446)-practice-preview\.html$/.test(location.pathname);
const lab=/\/exercise\/(?:h446\/)?coding-lab\/(?:index\.html)?$/.test(location.pathname);
if(!revision&&!lab)return;
const ids=revision?['unit']:['codeLabType','language','level','construct','paradigm','topic'];
const segmented=new Set(['codeLabType','construct','paradigm']);
const states=[];let active=null;
function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function nameOf(s){return s.getAttribute('aria-label')||s.labels?.[0]?.textContent.trim()||s.id}
function chevron(){const n=document.createElementNS('http://www.w3.org/2000/svg','svg');n.setAttribute('viewBox','0 0 16 16');n.setAttribute('class','sx-chevron');n.setAttribute('aria-hidden','true');const p=document.createElementNS(n.namespaceURI,'path');p.setAttribute('d','m5 6 3-3 3 3m-6 4 3 3 3-3');p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.5');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');n.append(p);return n}
function selectValue(state,option){
 if(state.select.disabled||option.disabled||option.parentElement?.disabled||option.value===state.select.value)return;
 state.select.value=option.value;
 state.select.dispatchEvent(new Event('input',{bubbles:true}));
 state.select.dispatchEvent(new Event('change',{bubbles:true}));
 states.forEach(sync);
}
function options(s){return [...s.options]}
function disabled(o){return o.disabled||!!o.parentElement?.disabled}
function sync(state){
 const s=state.select,opts=options(s),signature=JSON.stringify([s.disabled,s.value,opts.map(o=>[o.value,o.text,disabled(o)])]);
 if(signature===state.signature)return;
 state.signature=signature;
 if(state.segment){
  const shape=JSON.stringify(opts.map(o=>[o.value,o.text]));
  if(shape!==state.shape){
   state.shape=shape;state.segments.replaceChildren();state.buttons=opts.map(o=>{const b=node('button','sx-segment',o.text);b.type='button';b.addEventListener('click',()=>{const current=options(state.select).find(item=>item.value===o.value);if(current)selectValue(state,current)});state.segments.append(b);return b});
  }
  state.buttons.forEach((b,i)=>{b.disabled=s.disabled||disabled(opts[i]);b.setAttribute('aria-pressed',String(opts[i].value===s.value))});
 }else{
  const selected=s.selectedOptions[0];state.current.textContent=selected?.text||'Choose…';state.trigger.title=selected?.text||state.label;state.trigger.setAttribute('aria-label',state.label+(selected?': '+selected.text:''));state.trigger.disabled=s.disabled||!opts.length;
  if(active===state)renderOptions(state,state.search?.value||'');
 }
}
function position(state){
 if(active!==state)return;
 const r=state.trigger.getBoundingClientRect(),menu=state.menu,spaceBelow=innerHeight-r.bottom-12,spaceAbove=r.top-12;
 const below=spaceBelow>=Math.min(260,spaceAbove);
 const available=Math.max(80,below?spaceBelow:spaceAbove);
 const width=Math.min(innerWidth-16,Math.max(r.width,state.select.id==='unit'?360:220));
 menu.style.width=width+'px';menu.style.maxHeight=Math.min(480,available)+'px';
 menu.style.left=Math.max(8,Math.min(r.left,innerWidth-width-8))+'px';
 menu.style.top=(below?r.bottom+5:Math.max(8,r.top-5-menu.offsetHeight))+'px';
}
function close(state,restore=true){
 if(active!==state)return;active=null;state.menu.hidePopover();state.trigger.setAttribute('aria-expanded','false');if(restore&&state.trigger.isConnected&&!state.trigger.disabled)state.trigger.focus({preventScroll:true});
}
function renderOptions(state,query=''){
 const list=state.list;list.replaceChildren();const term=query.toLocaleLowerCase().trim();let lastGroup='',count=0;
 for(const o of options(state.select)){
  if(term&&!o.text.toLocaleLowerCase().includes(term))continue;
  const m=state.select.id==='unit'?o.text.match(/^(\d+\.\d+)\.\d+\s*[–-]/):null;
  if(m&&m[1]!==lastGroup){lastGroup=m[1];list.append(node('div','sx-group-title','Specification '+lastGroup))}
  const b=node('button','sx-option'),label=o.text.match(/^(.*?)\s*\((\d+) questions?\)$/);
  b.type='button';b.disabled=disabled(o);b.setAttribute('aria-current',String(o.value===state.select.value));
  b.append(node('span','sx-option-text',label?label[1]:o.text));
  if(label)b.append(node('span','sx-option-count',label[2]+' Qs'));
  b.append(node('span','sx-tick',o.value===state.select.value?'✓':''));
  b.addEventListener('click',()=>{close(state);selectValue(state,o)});list.append(b);count++;
 }
 if(!count)list.append(node('p','sx-empty','No matching options.'));
}
function open(state){
 if(active===state){close(state);return}
 if(active)close(active,false);
 sync(state);if(state.trigger.disabled)return;
 active=state;state.trigger.setAttribute('aria-expanded','true');state.menu.replaceChildren();
 const head=node('div','sx-menu-head');state.search=null;
 if(options(state.select).length>=8||state.select.id==='unit'){
  state.search=node('input','sx-search');state.search.type='search';state.search.placeholder='Find a topic…';state.search.setAttribute('aria-label','Search '+state.label);state.search.autocomplete='off';state.search.addEventListener('input',()=>{renderOptions(state,state.search.value);position(state)});head.append(state.search);
 }else head.append(node('span','sx-menu-label',state.label));
 const x=node('button','sx-close','×');x.type='button';x.setAttribute('aria-label','Close options');x.addEventListener('click',()=>close(state));head.append(x);
 state.list=node('div','sx-options');state.menu.append(head,state.list);renderOptions(state);state.menu.showPopover();position(state);
 const chosen=state.list.querySelector('[aria-current=true]:not(:disabled)')||state.list.querySelector('button:not(:disabled)');
 (state.search||chosen||x).focus({preventScroll:true});chosen?.scrollIntoView({block:'nearest'});
}
function enhance(s){
 if(!s||s.multiple||s.size>1||s.classList.contains('sx-native-select'))return;
 const label=nameOf(s);const parent=s.parentElement;
 // Convert implicit wrapping labels to non-interactive containers, retaining layout hooks.
 if(parent.tagName==='LABEL'){
  const wrap=node('div');for(const a of parent.attributes)wrap.setAttribute(a.name,a.value);wrap.classList.add('sx-picker-label');
  parent.replaceWith(wrap);while(parent.firstChild)wrap.append(parent.firstChild);
 }
 s.setAttribute('aria-label',label);
 const wrapper=node('div','sx-picker');s.after(wrapper);
 const state={select:s,label,wrapper,signature:null,shape:null,segment:segmented.has(s.id),buttons:[]};
 if(state.segment){
  const seg=node('div','sx-segments');seg.setAttribute('role','group');seg.setAttribute('aria-label',label);state.segments=seg;wrapper.append(seg);
  seg.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;const buttons=state.buttons.filter(b=>!b.disabled);if(!buttons.length)return;e.preventDefault();const i=buttons.indexOf(document.activeElement);buttons[e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowRight'?1:buttons.length-1)+buttons.length)%buttons.length].focus()});
 }else{
  const trigger=node('button','sx-trigger');trigger.type='button';trigger.setAttribute('aria-label',label);trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');state.trigger=trigger;state.current=node('span','sx-current');trigger.append(state.current,chevron());wrapper.append(trigger);
  const menu=node('div','sx-menu');menu.setAttribute('popover','manual');menu.setAttribute('role','dialog');menu.setAttribute('aria-label',label+' options');menu.id='sx-options-'+s.id;trigger.setAttribute('aria-controls',menu.id);state.menu=menu;document.body.append(menu);
  trigger.addEventListener('click',()=>open(state));trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open(state)}});
  menu.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();close(state);return}
   if(e.key==='Tab'){close(state,true);return}
   if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key)||((e.key==='Home'||e.key==='End')&&e.target===state.search))return;
   const buttons=[...state.list.querySelectorAll('button:not(:disabled)')];if(!buttons.length)return;e.preventDefault();const i=buttons.indexOf(document.activeElement);buttons[e.key==='Home'?0:e.key==='End'?buttons.length-1:e.key==='ArrowDown'?Math.min(buttons.length-1,i+1):Math.max(0,i-1)].focus();
  });
 }
 states.push(state);s.classList.add('sx-native-select');s.addEventListener('change',()=>states.forEach(sync));new MutationObserver(()=>sync(state)).observe(s,{childList:true,subtree:true,attributes:true,characterData:true});sync(state);
}
ids.forEach(id=>enhance(document.getElementById(id)));
if(!states.length)return;
document.addEventListener('pointerdown',e=>{if(active&&!active.menu.contains(e.target)&&!active.trigger.contains(e.target))close(active,false)},true);
window.addEventListener('resize',()=>{if(active)position(active)});
window.addEventListener('scroll',()=>{if(active)position(active)},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)close(active,false);else states.forEach(sync)});
 // Existing CodeLab code can assign .value directly after asynchronous work.
 // Read only the small set of controls; no network, storage or data changes.
 setInterval(()=>{if(!document.hidden)states.forEach(sync)},350);
})();
