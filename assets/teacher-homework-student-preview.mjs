import {enhanceMobileGuide} from '../tools/revision/revision-mobile.mjs';
// Teacher-only in-memory UI preview. No database, upload, grading or assignment calls.
const n=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
function icon(label){return document.querySelector('.course-nav [aria-label="'+label+'"] svg')?.cloneNode(true)||null}
function button(label,action){const b=n('button',label);b.type='button';b.addEventListener('click',action);return b}
export function guideURL(course,ref){
 if(!/^[12]\.\d\.\d$/.test(ref))throw Error('No mapped Revision Guide.');
 const unit=course==='J277'?ref.split('.').slice(0,2).join('.'):ref;
 return '/docs/audits/'+course.toLowerCase()+'-spec-led-'+unit+'.html'+(course==='J277'?'#spec-'+ref:'');
}
// Same source and teaching-only projection as the existing Revision readers.
export function projectHomeworkGuide(raw,course,ref){
 const doc=new DOMParser().parseFromString(raw,'text/html'),main=doc.querySelector('main');
 if(!main)throw Error('Revision Guide unavailable.');
 if(course==='J277'){
  const sections=[...main.querySelectorAll(":scope > section[id^='spec-']")];
  const selected=sections.find(x=>x.id==='spec-'+ref);
  if(!selected)throw Error('No matching Revision Guide section.');
  for(const section of sections)if(section!==selected)section.remove();
  main.querySelector(':scope > nav')?.remove();
  let omit=false;
  for(const child of [...selected.children]){
   if(child.tagName==='H3')omit=child.textContent.trim().toLowerCase()==='exam practice';
   if(omit)child.remove();
  }
 }else{
  const exam=[...main.querySelectorAll(':scope > section')].filter(x=>x.querySelector(':scope > h2')?.textContent.trim().toLowerCase()==='exam practice');
  if(exam.length!==1||!main.querySelector('h1')?.textContent.startsWith(ref+' '))throw Error('No matching Revision Guide section.');
  exam[0].remove();
 }
 doc.body.classList.remove('show-sources');
 const sourceToggle=doc.getElementById('sources');
 if(sourceToggle){
  const wrapper=sourceToggle.parentElement;
  if(wrapper?.tagName==='P'&&wrapper.childElementCount===1&&wrapper.textContent.trim()===sourceToggle.textContent.trim())wrapper.hidden=true;
  sourceToggle.hidden=true;
 }
 for(const p of main.querySelectorAll(':scope > p'))if(/Teacher review|Teacher-review draft/i.test(p.textContent))p.hidden=true;
 for(const detail of main.querySelectorAll('details')){
  const label=detail.querySelector(':scope > summary')?.textContent.trim()||'';
  if(detail.matches('.sequence,.revision-sequence-detail')||/^(Show remaining visual stages|Show full worked sequence)\b/i.test(label))continue;
  detail.open=true;
 }
 const style=doc.createElement('style');style.textContent='main{padding:12px!important}main>[hidden]{display:none!important}.rhs-feedback-total{display:none!important}';
 doc.head.append(style);
 enhanceMobileGuide(doc);
 const base=doc.createElement('base');base.href=new URL(guideURL(course,ref),location.origin).href.split('#')[0];doc.head.prepend(base);
 return '<!doctype html>'+doc.documentElement.outerHTML;
}
export function mountStudentPreview(host,{course,items}){
 const exams=items.filter(x=>x.kind==='self_marks'&&x.course===course&&x.refs?.length);
 host.replaceChildren();
 if(!exams.length){host.append(n('p','No examination question in this draft. Choose a topic with exam practice.'));return}
 const style=n('style');style.textContent=`
 .hw-student-preview{box-sizing:border-box;width:100%;max-width:1100px;margin:12px auto;padding:14px;border:1px solid #ccd9d3;border-radius:12px;background:white;overflow-wrap:anywhere;container-type:inline-size}
 .hw-student-preview .hw-head,.hw-student-preview .hw-tabs{display:flex;align-items:center;justify-content:space-between;gap:8px}
 .hw-student-preview .hw-tabs button{flex:1;display:grid;place-items:center;gap:4px;min-height:56px;font-size:13px}.hw-student-preview .hw-tabs svg{width:24px;height:24px}
 .hw-student-preview .hw-layout{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;margin-top:12px}
 .hw-student-preview .hw-pane{min-width:0}.hw-student-preview [hidden]{display:none!important}
 .hw-student-preview textarea{box-sizing:border-box;width:100%;min-height:156px;font:inherit;font-size:16px;padding:10px;border:1px solid #a8bbb2;border-radius:6px;resize:vertical}
 .hw-student-preview iframe{box-sizing:border-box;display:block;width:100%;height:min(65vh,520px);border:1px solid #dce5e0;border-radius:6px}
 .hw-student-preview .hw-prompt{white-space:pre-wrap;font-size:16px;font-weight:650}
 .hw-student-preview .hw-primary{width:100%;min-height:44px;background:#245e4c!important;color:white!important}
 .hw-student-preview .hw-track{height:5px;background:#dce5e0;border-radius:4px;overflow:hidden;margin:8px 0}
 .hw-student-preview .hw-fill{height:100%;background:#39816c}
 .hw-student-preview img{max-width:100%;height:auto}.hw-student-preview .hw-photo{margin:8px 0}
 .hw-student-preview .hw-photo input{width:100%;max-width:100%}
 .hw-student-preview button{min-height:44px}.hw-student-preview button:disabled{opacity:.55;cursor:not-allowed!important}
 .hw-student-preview .hw-desktop-title{display:none}
 @container (min-width:740px){.hw-student-preview .hw-layout{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.hw-student-preview .hw-pane[hidden]{display:block!important}.hw-student-preview .hw-tabs,.hw-student-preview .hw-return{display:none!important}.hw-student-preview .hw-desktop-title{display:block}.hw-student-preview textarea{min-height:240px}}
 `;
 host.append(style);
 const shell=n('section',undefined,'hw-student-preview');host.append(shell);
 let pos=0,view='exam',draft='',photo=null,readVersion=0;
 const discard=()=>{readVersion++;photo=null;draft='';view='exam'};
 function paint(){
  shell.replaceChildren();
  const head=n('div',undefined,'hw-head');head.append(n('strong','Homework'),n('span',Math.min(pos+1,exams.length)+' / '+exams.length,'sub'));shell.append(head);
  const track=n('div',undefined,'hw-track'),fill=n('div',undefined,'hw-fill');fill.style.width=(100*pos/exams.length)+'%';track.append(fill);shell.append(track);
  if(pos===exams.length){shell.append(n('h3','Preview complete'),n('p','In the live workflow, your teacher would receive your completed responses. No answers or photographs have been uploaded or saved.'),button('Try again',()=>{pos=0;discard();paint()}));return}
  const item=exams[pos],ref=item.refs[0],tabs=n('nav',undefined,'hw-tabs');
  tabs.setAttribute('aria-label','Homework view');
  const layout=n('div',undefined,'hw-layout'),guide=n('section',undefined,'hw-pane hw-guide'),exam=n('section',undefined,'hw-pane hw-exam');
  const select=id=>{view=id;guide.hidden=view!=='guide';exam.hidden=view!=='exam';for(const b of tabs.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===view))};
  for(const [id,label,source] of [['guide','Revision Guide','Lessons'],['exam','Exam Practice','Revision']]){
   const b=button(label,()=>select(id));b.dataset.view=id;const svg=icon(source);if(svg)b.prepend(svg);tabs.append(b);
  }
  shell.append(tabs,layout);layout.append(guide,exam);
  const guideHeading=n('h3','Revision Guide','hw-desktop-title'),status=n('p','Loading Revision Guide…','sub'),frame=n('iframe');
  frame.title='Existing Revision Guide · '+ref;frame.setAttribute('sandbox','allow-scripts');frame.hidden=true;
  const back=button('Return to question',()=>select('exam'));back.className='hw-return';
  guide.append(guideHeading,status,frame,back);
  async function loadGuide(){
   status.hidden=false;status.textContent='Loading Revision Guide…';frame.hidden=true;
   try{const r=await fetch(guideURL(course,ref));if(!r.ok)throw Error('Guide not found');const html=projectHomeworkGuide(await r.text(),course,ref);if(!frame.isConnected)return;frame.srcdoc=html;frame.hidden=false;status.hidden=true}
   catch{if(!status.isConnected)return;status.replaceChildren(document.createTextNode('Revision Guide unavailable. '),button('Retry guide',loadGuide))}
  }
  void loadGuide();
  exam.append(n('h3','Exam Practice','hw-desktop-title'),n('p',ref+' · '+item.marks+' marks','sub'),n('p',item.text,'hw-prompt'));
  const label=n('label','Your answer'),answer=n('textarea');answer.rows=6;answer.placeholder='Type your best answer here…';answer.value=draft;label.append(answer);exam.append(label);
  const photoBox=n('details',undefined,'hw-photo');photoBox.open=Boolean(photo);photoBox.append(n('summary','Writing on paper? Add a photo'));
  const file=n('input');file.type='file';file.accept='image/jpeg,image/png,image/webp';file.setAttribute('aria-label','Photograph of handwritten answer');photoBox.append(file);
  const message=n('p','Preview only: choose a non-sensitive test image.','sub');photoBox.append(message);
  const photoPreview=n('div');photoBox.append(photoPreview);
  const next=button('Save & continue',()=>{if(!draft.trim()&&!photo)return;pos++;discard();paint()});next.className='hw-primary';
  const sync=()=>{next.disabled=!draft.trim()&&!photo};
  function showPhoto(){photoPreview.replaceChildren();if(photo){const img=n('img');img.src=photo;img.alt='Local handwritten answer preview';photoPreview.append(img,button('Remove photo',()=>{readVersion++;photo=null;file.value='';showPhoto()}))}sync()}
  answer.addEventListener('input',()=>{draft=answer.value;sync()});
  for(const event of ['paste','cut','drop'])answer.addEventListener(event,e=>e.preventDefault());
  file.addEventListener('change',()=>{const selected=file.files?.[0],version=++readVersion;if(!selected)return;if(!['image/jpeg','image/png','image/webp'].includes(selected.type)||selected.size>5*1024*1024){message.textContent='Choose a JPEG, PNG or WebP under 5 MB for this local preview.';file.value='';return}const reader=new FileReader();reader.onload=()=>{if(version!==readVersion||!shell.isConnected||!photoPreview.isConnected)return;photo=String(reader.result);showPhoto()};reader.onerror=()=>{message.textContent='Image could not be opened.'};reader.readAsDataURL(selected)});
  exam.append(photoBox,n('p','Your teacher will review your answer.','sub'),next,n('p','Teacher UI preview · no submission or storage.','sub'));showPhoto();select(view);
 }
 paint();
}
