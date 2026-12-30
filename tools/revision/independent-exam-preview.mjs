// Independent exam UI pilot in the existing Revision renderer. No submission writes.
const KEY='rhs-my-work-learner-session-v1';
export function outsideSchoolHours(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',weekday:'short',hour:'2-digit',hourCycle:'h23'}).formatToParts(now);
 const v=Object.fromEntries(parts.map(p=>[p.type,p.value]));
 return v.weekday==='Sat'||v.weekday==='Sun'||Number(v.hour)<8||Number(v.hour)>=16;
}
export async function verifiedPilot(course){
 try{
  const bearer=sessionStorage.getItem(KEY);
  if(!/^[-_A-Za-z0-9]{43}$/.test(bearer||''))return false;
  const r=await fetch('https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1/learner/revision-progress',{cache:'no-store',headers:{authorization:'Bearer '+bearer}});
  if(!r.ok)return false;
  const data=await r.json();
  return bearer===sessionStorage.getItem(KEY)&&data.course===course&&Array.isArray(data.progress);
 }catch{return false}
}
export function createIndependentExamPreview({course}){
 const $=id=>document.getElementById(id),form=$('attempt'),field=$('response'),reveal=$('reveal'),label=form.querySelector('label[for=response]');
 const choicePanel=reveal.parentElement.nextElementSibling,legacyMessage=form.nextElementSibling,legacyRetry=legacyMessage?.nextElementSibling;
 const drafts=new Map();let allowed=false,active=false,current=null,photoVersion=0,serial=0,account='',lastItem=null,lastMode=null;
 const make=(tag,t)=>{const e=document.createElement(tag);if(t)e.textContent=t;return e};
 const panel=make('div');panel.className='independent-photo';panel.hidden=true;
 const attach=make('button','Attach photo'),file=make('input');attach.type='button';attach.className='independent-attach';
 const ns='http://www.w3.org/2000/svg',camera=document.createElementNS(ns,'svg'),cameraPath=document.createElementNS(ns,'path');
 camera.setAttribute('viewBox','0 0 24 24');camera.setAttribute('width','20');camera.setAttribute('height','20');camera.setAttribute('fill','none');camera.setAttribute('stroke','currentColor');camera.setAttribute('stroke-width','1.8');camera.setAttribute('stroke-linecap','round');camera.setAttribute('stroke-linejoin','round');camera.setAttribute('aria-hidden','true');
 cameraPath.setAttribute('d','M3 7h4l2-3h6l2 3h4v14H3z M16 14a4 4 0 1 1-8 0 4 4 0 1 1 8 0');camera.append(cameraPath);attach.prepend(camera);
 attach.onclick=()=>{if(active)file.click()};
 file.type='file';file.accept='image/jpeg,image/png,image/webp';file.setAttribute('aria-label','Photograph of handwritten answer');file.hidden=true;
 const photo=make('img');photo.hidden=true;photo.alt='Local handwritten answer preview';
 const remove=make('button','Remove photo');remove.type='button';remove.hidden=true;
 const info=make('p');info.className='muted';info.setAttribute('role','status');
 const actions=reveal.parentElement;actions.classList.add('independent-actions');
 const photoActions=make('div');photoActions.className='independent-image-preview';photoActions.append(photo,remove);
 panel.append(file,photoActions,info);actions.before(panel);actions.prepend(attach);attach.hidden=true;
 const style=make('style');style.textContent=`
 body.independent-exam-preview .practice{gap:10px;padding:12px 16px}
 body.independent-exam-preview #written{margin:0}
 body.independent-exam-preview #written label{display:block;margin:0 0 4px;font-size:.85rem}
 body.independent-exam-preview #response{box-sizing:border-box;display:block;width:100%;min-height:120px;height:clamp(120px,16vh,160px);font-size:16px;margin:0}
 body.independent-exam-preview .independent-actions{display:flex;align-items:stretch;gap:8px;flex-wrap:nowrap;margin-top:8px!important}
 body.independent-exam-preview #reveal{flex:1;min-width:0;min-height:44px}
 body.independent-exam-preview .independent-attach{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;white-space:nowrap}
 body.independent-exam-preview .independent-photo{margin:0}
 body.independent-exam-preview .independent-photo p{font-size:.8rem;margin:4px 0 0}
 body.independent-exam-preview .independent-image-preview{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
 body.independent-exam-preview .independent-photo img{max-width:100%;max-height:200px;object-fit:contain}
 body.independent-exam-preview .independent-photo [hidden],.independent-attach[hidden]{display:none!important}
 body.independent-exam-preview #mobileRevisionTabs button svg{width:20px;height:20px;vertical-align:middle;margin-right:5px}
 @media(max-width:480px){body.independent-exam-preview .practice{padding:10px;gap:8px}body.independent-exam-preview .independent-actions{gap:6px}body.independent-exam-preview .independent-attach{padding:8px}body.independent-exam-preview #reveal{padding:8px}}
 `;
 document.head.append(style);
 const get=()=>drafts.get(current)||{text:'',photo:null};
 const update=patch=>{if(current)drafts.set(current,{...get(),...patch})};
 function sync(){const d=get();reveal.disabled=!d.text.trim()&&!d.photo;photo.hidden=remove.hidden=!d.photo;if(d.photo){photo.src=d.photo;attach.lastChild.textContent='Replace photo'}else{photo.removeAttribute('src');attach.lastChild.textContent='Attach photo'}}
 function icons(){
  for(const b of $('mobileRevisionTabs').querySelectorAll('button')){
   if(b.querySelector('svg'))continue;
   const kind=b.dataset.view==='guide'?'lessons':b.dataset.view==='recall'?'revision':'teacher';
   const svg=window.ComputingLearnerLogin?.accountIcon(kind);if(svg)b.prepend(svg);
  }
 }
 field.addEventListener('input',()=>{if(active){update({text:field.value});sync()}});
 for(const event of ['paste','cut','drop'])field.addEventListener(event,e=>{if(active)e.preventDefault()});
 file.addEventListener('change',()=>{const f=file.files?.[0],version=++photoVersion,id=current;if(!active||!f)return;
  if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>5*1024*1024){info.textContent='Choose a JPEG, PNG or WebP under 5 MB.';file.value='';return}
  const reader=new FileReader();reader.onload=()=>{if(active&&version===photoVersion&&id===current){update({photo:String(reader.result)});info.textContent='Photo attached locally.';sync()}};reader.onerror=()=>{info.textContent='Unable to open the photo.'};reader.readAsDataURL(f);
 });
 remove.onclick=()=>{photoVersion++;update({photo:null});file.value='';info.textContent='Photo removed.';sync()};
 form.addEventListener('submit',e=>{
  if(!active)return;
  e.preventDefault();e.stopImmediatePropagation();
  const d=get();if(!d.text.trim()&&!d.photo)return;
  info.textContent='Answer retained for this preview only. Nothing sent to your teacher.';
  if(!$('next').disabled)$('next').click();
 },true);
 function render(item,mode){
  photoVersion++;current=item?.id||null;lastItem=item;lastMode=mode;
  active=allowed&&(course==='H446'||outsideSchoolHours())&&mode==='exam'&&!!item;
  document.body.classList.toggle('independent-exam-preview',active);
  panel.hidden=!active;attach.hidden=!active;
  if(legacyMessage)legacyMessage.hidden=active;
  if(!active){label.textContent='Your answer (optional)';field.placeholder='Try answering before revealing the model answer.';$('practiceHeading').textContent='Practice';return}
  if(choicePanel)choicePanel.hidden=true;
  if(legacyRetry)legacyRetry.hidden=true;
  $('practiceHeading').textContent='Independent learning · Preview';
  label.textContent='Your answer';field.placeholder='Type your best answer here…';field.readOnly=false;field.value=get().text;
  reveal.textContent='Save & continue';file.value='';
  info.textContent='Preview only — nothing is sent to your teacher.';
  $('answer').hidden=true;icons();sync();
 }
 async function enable(){
  const run=++serial,bearer=sessionStorage.getItem(KEY)||'';
  const result=await verifiedPilot(course);
  if(run!==serial||bearer!==(sessionStorage.getItem(KEY)||''))return allowed;
  allowed=result;
  if(allowed&&new URLSearchParams(location.search).get('progressPilot')!=='1'){
   const url=new URL(location.href);url.searchParams.set('progressPilot','1');history.replaceState(history.state,'',url);
   // The existing completion filter listens to this event.
   window.dispatchEvent(new Event('computing-independent-pilot-ready'));
  }
  return allowed;
 }
 async function refreshSession(){
  const bearer=sessionStorage.getItem(KEY)||'';
  if(bearer===account)return;
  const previous=account,wasActive=active;
  account=bearer;
  if(previous&&previous!==bearer){drafts.clear();photoVersion++;field.value='';}
  const before=allowed;
  await enable();
  if(account!==bearer||bearer!==(sessionStorage.getItem(KEY)||''))return;
  if(lastMode!==null&&(allowed!==before||wasActive)){
   if(!wasActive&&allowed&&lastMode==='exam'&&current&&$('answer').hidden&&field.value.trim())update({text:field.value});
   if(wasActive&&!allowed){reveal.textContent="I've attempted — reveal model answer";reveal.disabled=false;field.readOnly=false;if(choicePanel)choicePanel.hidden=lastMode!=='exam';for(const b of $('mobileRevisionTabs').querySelectorAll('button'))b.querySelector('svg')?.remove();}
   render(lastItem,lastMode);
  }
 }
 window.addEventListener('computing-session-changed',()=>void refreshSession());
 window.addEventListener('storage',event=>{if(event.key===KEY||event.key===null)void refreshSession()});
 window.addEventListener('pageshow',()=>void refreshSession());
 return {enable:async()=>{account=sessionStorage.getItem(KEY)||'';return enable()},render};
}
