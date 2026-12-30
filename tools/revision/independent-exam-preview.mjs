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
 const details=make('details'),summary=make('summary','Writing on paper? Add a photo'),file=make('input');
 file.type='file';file.accept='image/jpeg,image/png,image/webp';file.setAttribute('aria-label','Photograph of handwritten answer');
 const photo=make('img');photo.hidden=true;photo.alt='Local handwritten answer preview';
 const remove=make('button','Remove photo');remove.type='button';remove.hidden=true;
 const info=make('p');info.className='muted';info.setAttribute('role','status');
 details.append(summary,file,photo,remove);panel.append(details,info);reveal.parentElement.before(panel);
 const style=make('style');style.textContent='body.independent-exam-preview #response{box-sizing:border-box;width:100%;min-height:180px;font-size:16px}body.independent-exam-preview #reveal{width:100%;min-height:44px}body.independent-exam-preview .independent-photo{margin:12px 0}body.independent-exam-preview .independent-photo input{display:block;max-width:100%;margin:8px 0}body.independent-exam-preview .independent-photo img{max-width:100%;max-height:300px;object-fit:contain}body.independent-exam-preview .independent-photo summary{cursor:pointer;min-height:44px;display:flex;align-items:center}body.independent-exam-preview .independent-photo [hidden]{display:none!important}body.independent-exam-preview #mobileRevisionTabs button svg{width:20px;height:20px;vertical-align:middle;margin-right:5px}';
 document.head.append(style);
 const get=()=>drafts.get(current)||{text:'',photo:null};
 const update=patch=>{if(current)drafts.set(current,{...get(),...patch})};
 function sync(){const d=get();reveal.disabled=!d.text.trim()&&!d.photo;photo.hidden=remove.hidden=!d.photo;if(d.photo)photo.src=d.photo;else photo.removeAttribute('src')}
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
  panel.hidden=!active;
  if(legacyMessage)legacyMessage.hidden=active;
  if(!active){label.textContent='Your answer (optional)';field.placeholder='Try answering before revealing the model answer.';$('practiceHeading').textContent='Practice';return}
  if(choicePanel)choicePanel.hidden=true;
  if(legacyRetry)legacyRetry.hidden=true;
  $('practiceHeading').textContent='Independent learning · Preview';
  label.textContent='Your answer';field.placeholder='Type your best answer here…';field.readOnly=false;field.value=get().text;
  reveal.textContent='Save & continue';file.value='';details.open=!!get().photo;
  info.textContent='Interface test only — answers and photographs are not sent to your teacher.';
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
