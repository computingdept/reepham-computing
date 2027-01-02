import {mountWrittenHomework} from './homework-written-responses.mjs?v=20270102-photo-review';
import {guideURL,projectHomeworkGuide} from './teacher-homework-student-preview.mjs?v=20270101-workspace1';
const root=document.getElementById('homework-workspace'),back=document.getElementById('hw-back'),params=new URLSearchParams(location.search);
const course=params.get('course'),year=params.get('year'),assignmentId=params.get('assignmentId'),key='rhs-my-work-learner-session-v1';
const bearer=sessionStorage.getItem(key)||'';
const n=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const button=(label,fn,cls)=>{const b=n('button',label,cls);b.type='button';b.onclick=fn;return b};
const safeYear=course==='J277'?(['10','11'].includes(year)?year:'10'):course==='H446'?(['12','13'].includes(year)?year:'12'):'';
if(safeYear)back.href='/'+course.toLowerCase()+'-hub.html?year='+safeYear+'#myhomework';
let canLeave=()=>true,hasUnsaved=()=>false,allowExit=false,guideVersion=0,loadedRef=null,built=false,navButtons=[],prev,next,numberMenu,numberGrid,heading,subtitle,completed,fill,questionTitle,questionHost,guideStatus,guideFrame,layout,guideTab,questionTab,finishButton,finishHost,nav,tabs;
const active=()=>root.isConnected&&sessionStorage.getItem(key)===bearer;
function setView(view){layout.dataset.view=view;guideTab.setAttribute('aria-pressed',String(view==='guide'));questionTab.setAttribute('aria-pressed',String(view==='question'))}
const navigation={set disabled(value){for(const b of navButtons)b.disabled=Boolean(value)||b.dataset.unavailable==='true';if(finishButton)finishButton.disabled=Boolean(value);if(value)numberMenu.open=false}};
function build(){
 root.replaceChildren();
 const head=n('div',undefined,'hw-heading'),copy=n('div');heading=n('h1');subtitle=n('p');copy.append(heading,subtitle);completed=n('span',undefined,'hw-completed');head.append(copy,completed);
 const track=n('div',undefined,'hw-track');track.setAttribute('aria-hidden','true');fill=n('span',undefined,'hw-fill');track.append(fill);
 nav=n('nav',undefined,'hw-nav');nav.setAttribute('aria-label','Homework questions');prev=button('‹ Previous',()=>{});next=button('Next ›',()=>{});numberMenu=n('details');questionTitle=n('summary');numberGrid=n('div',undefined,'hw-numbers');numberMenu.append(questionTitle,numberGrid);nav.append(prev,numberMenu,next);
 tabs=n('div',undefined,'hw-mobile-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Homework view');guideTab=button('Revision Guide',()=>setView('guide'));questionTab=button('Question',()=>setView('question'));tabs.append(guideTab,questionTab);
 layout=n('div',undefined,'hw-layout');const guide=n('section',undefined,'hw-pane hw-guide-pane'),question=n('section',undefined,'hw-pane hw-question-pane');
 const guideBody=n('div',undefined,'hw-guide-body');guideStatus=n('p','Loading Revision Guide…','hw-guide-status');guideStatus.setAttribute('role','status');
 guideFrame=n('iframe');guideFrame.title='Revision Guide';guideFrame.setAttribute('sandbox','allow-scripts');guideFrame.hidden=true;guideBody.append(guideStatus,guideFrame);guide.append(n('h2','Revision Guide','hw-pane-title'),guideBody);
 questionHost=n('div',undefined,'hw-question-body');question.append(n('h2','Question','hw-pane-title'),questionHost);layout.append(guide,question);
 finishButton=button('Finish homework',()=>{},'hw-finish-button');finishButton.hidden=true;
 finishHost=n('section',undefined,'hw-pane hw-finish-host');finishHost.hidden=true;
 root.append(head,track,nav,finishButton,tabs,layout,finishHost);setView('question');built=true;
}
async function loadGuide(ref,force=false){
 if(ref===loadedRef&&!force)return;
 loadedRef=ref;const run=++guideVersion;guideFrame.hidden=true;guideFrame.removeAttribute('srcdoc');guideStatus.hidden=false;
 if(!ref){guideStatus.textContent='No Revision Guide is mapped to this question.';return}
 guideStatus.textContent='Loading Revision Guide…';
 try{
  const response=await fetch(guideURL(course,ref));if(!response.ok)throw Error('Guide unavailable');
  const raw=await response.text();if(!active()||run!==guideVersion)return;
  guideFrame.srcdoc=projectHomeworkGuide(raw,course,ref);guideFrame.title='Revision Guide · '+ref;guideFrame.hidden=false;guideStatus.hidden=true;
 }catch{if(active()&&run===guideVersion)guideStatus.replaceChildren(document.createTextNode('Revision Guide unavailable. '),button('Retry',()=>loadGuide(ref,true)))}
}
let confirmation=null;
function confirmInApp({title,message,accept,cancel}){
 if(confirmation)return Promise.resolve(false);
 return new Promise(resolve=>{
  const dialog=n('dialog',undefined,'hw-confirm-dialog'),heading=n('h2',title),description=n('p',message),actions=n('div',undefined,'hw-confirm-actions');
  heading.id='hw-confirm-title';dialog.setAttribute('aria-labelledby',heading.id);
  const keep=button(cancel,()=>dialog.close('cancel')),proceed=button(accept,()=>dialog.close('accept'),'hw-confirm-primary');
  keep.autofocus=true;actions.append(keep,proceed);dialog.append(heading,description,actions);document.body.append(dialog);confirmation=dialog;
  dialog.addEventListener('close',()=>{const ok=dialog.returnValue==='accept';dialog.remove();confirmation=null;resolve(ok)},{once:true});
  try{dialog.showModal()}catch{dialog.remove();confirmation=null;resolve(false)}
 });
}
const workspace={
 confirm:confirmInApp,
 navigation,
 get finishHost(){return finishHost},
 returnLink(){const link=n('a','Return to Homework','hw-return');link.href=back.href;link.onclick=async e=>{e.preventDefault();if(await canLeave()){allowExit=true;location.assign(back.href)}};return link},
 showPanel({assignment,count,total}){if(!built)build();this.setHeader(assignment,count,total);nav.hidden=tabs.hidden=layout.hidden=finishButton.hidden=true;finishHost.hidden=false;finishHost.replaceChildren();return finishHost},
 setHeader(assignment,count,total){heading.textContent=assignment.title;document.title=assignment.title+' · Homework';subtitle.textContent='Homework · Due '+assignment.dueDate.split('-').reverse().join('/');completed.textContent=count+' / '+total+' submitted';fill.style.width=(total?100*count/total:0)+'%'},
 showPaper(){nav.hidden=true;finishButton.hidden=true;layout.querySelector('.hw-question-pane .hw-pane-title').textContent='Exam Practice · Write on paper';setView('question')},
 showGuide(ref){void loadGuide(ref);setView('guide')},
 setNext(label,fn,enabled=true){next.textContent=label;next.onclick=fn;next.dataset.unavailable=String(!enabled);next.disabled=!enabled;next.classList.add('hw-nav-primary')},
 showFinish(){finishHost.hidden=false;layout.hidden=true;tabs.hidden=true;finishButton.hidden=true},
 setLeaveGuard(check,unsaved){canLeave=check;hasUnsaved=unsaved},
 render({assignment,items,responses,index,count,question,goTo,paper,finish,canGo=()=>true,phase}){
  if(!built)build();
  layout.hidden=false;nav.hidden=false;tabs.hidden=false;finishHost.hidden=true;next.classList.remove('hw-nav-primary');layout.querySelector('.hw-question-pane .hw-pane-title').textContent=phase||'Question';finishButton.hidden=!finish;finishButton.onclick=()=>finish?.();
  this.setHeader(assignment,count,items.length);
  questionTitle.textContent=items.length?'Question '+(index+1)+' of '+items.length+' ▾':'No questions';
  numberMenu.open=false;numberGrid.replaceChildren();navButtons=[prev,next];
  prev.dataset.unavailable=String(index<=0||!canGo(index-1));next.dataset.unavailable=String((index+1>=items.length&&!finish)||!canGo(index+1));
  prev.onclick=async()=>{if(await goTo(index-1))setView('question')};next.textContent=index+1>=items.length&&finish?'Finish ›':'Next ›';next.onclick=async()=>{if(index+1>=items.length&&finish){finish();return}if(await goTo(index+1))setView('question')};
  items.forEach((item,i)=>{const state=responses.get(item.questionId)?.status||(paper?.answered?.includes(item.questionId)?'paper ticked':'not started'),done=['submitted','marked'].includes(state);
   const b=button(String(i+1),async()=>{if(await goTo(i)||i===index){numberMenu.open=false;setView('question')}});
   b.dataset.unavailable=String(!canGo(i));b.dataset.state=done?'done':['draft','paper ticked'].includes(state)?'draft':'new';b.setAttribute('aria-current',String(i===index));b.setAttribute('aria-label','Question '+(i+1)+' · '+(item.kind==='auto'?'Quick Recall':'Exam Practice')+' · '+state);numberGrid.append(b);navButtons.push(b);
  });navigation.disabled=false;questionHost.replaceChildren();
  void loadGuide(question?.refs?.find(r=>/^[12]\.\d\.\d$/.test(r))||'');
  return {questionHost,navigation};
 }
};
back.addEventListener('click',async e=>{e.preventDefault();if(await canLeave()){allowExit=true;location.assign(back.href)}});
window.addEventListener('beforeunload',e=>{if(!allowExit&&hasUnsaved()){e.preventDefault();e.returnValue=''}});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.addEventListener('storage',e=>{if(e.key===key&&!active()){guideVersion++;root.replaceChildren(n('p','Your session has ended. Return to Homework and sign in.'))}});
if(!safeYear||!/^[-_A-Za-z0-9]{43}$/.test(bearer)||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(assignmentId||'')){
 root.replaceChildren(n('p','Open an assigned homework from Homework while signed in.'));
}else void mountWrittenHomework(root,{course,bearer,assignmentId,isCurrent:active,workspace});
