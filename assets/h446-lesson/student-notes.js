(()=>{'use strict';
if(window.RHSCStudentNotesLoaded)return;
const prefix='rhsc:h446:notes:v1:', range=Array.from({length:29},(_,i)=>String(251+i)), notebook=document.getElementById('rhs-notebook');
const match=location.pathname.match(/\/lessons\/h446\/lesson-(\d{3})\/(?:index\.html)?$/i);
if(!notebook&&(!match||!range.includes(match[1])))return;
window.RHSCStudentNotesLoaded=true;
const style=document.createElement('style');style.textContent=".rhs-notes-launch{position:fixed;left:12px;bottom:12px;z-index:80;border:1px solid #b8c8bf;border-radius:10px;background:#fff;color:#174d3a;padding:9px 13px;font:600 14px/1.3 system-ui,sans-serif;box-shadow:0 2px 10px #0002;cursor:pointer}.rhs-notes-launch[hidden]{display:none!important}.rhs-notes-panel{box-sizing:border-box;position:fixed;inset:auto 12px 12px auto;margin:0;z-index:120;width:min(390px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;border:1px solid #bdcec4;border-radius:16px;padding:20px;background:#fff;color:#20342c;box-shadow:0 12px 50px #0003;font:15px/1.45 system-ui,sans-serif}.rhs-notes-panel:not([open]){display:none}.rhs-notes-head{display:flex;align-items:center;justify-content:space-between;gap:12px}.rhs-notes-panel h2{font-size:22px;margin:0}.rhs-notes-panel p,.rhs-notes-panel label{margin:10px 0;display:block}.rhs-notes-panel textarea{display:block;width:100%;box-sizing:border-box;min-height:90px;resize:vertical;padding:10px;border:1px solid #aebfb5;border-radius:8px;font:inherit;color:inherit;background:#fff}.rhs-notes-panel button,.rhs-notebook button{font:inherit;cursor:pointer;border:1px solid #b8c8bf;background:#f5f8f6;color:#174d3a;border-radius:8px;padding:8px 12px}.rhs-notes-panel a,.rhs-notebook a{color:#174d3a}.rhs-notes-muted{font-size:12px;color:#52665c}.rhs-notes-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px}.rhs-notebook{max-width:850px;margin:40px auto;padding:0 20px;font:16px/1.5 system-ui,sans-serif;color:#20342c}.rhs-notebook article{border:1px solid #d2ded7;border-radius:12px;padding:16px;margin:12px 0}.rhs-notebook article h2{font-size:18px;margin:0 0 8px}.rhs-notebook article p{white-space:pre-wrap;overflow-wrap:anywhere;margin:5px 0 12px}.rhs-notebook h1{font-size:32px;letter-spacing:-.03em}.rhs-notebook a{font-weight:600}.rhs-notes-panel :focus-visible,.rhs-notes-launch:focus-visible{outline:3px solid #397b61;outline-offset:2px}@media print{.rhs-notes-launch,.rhs-notes-panel{display:none!important}}";document.head.append(style);
function make(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;}
function read(id){try{const raw=localStorage.getItem(prefix+id);return raw?JSON.parse(raw):null;}catch{return null;}}
function save(id,data){try{if(!data.summary.trim()&&!data.questions.trim())localStorage.removeItem(prefix+id);else localStorage.setItem(prefix+id,JSON.stringify(data));return true;}catch{return false;}}
function file(name,txt){const url=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}));const a=make('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function exportText(records){return records.map(([id,r])=>'H446 Lesson '+id+' — '+r.title+'\nWhat I understood:\n'+r.summary+'\nQuestions to revisit:\n'+r.questions).join('\n\n--------------------\n\n');}
function link(txt,href){const a=make('a',txt);a.href=href;return a;}
if(notebook){
 const list=document.getElementById('rhs-notes-list'),records=range.map(id=>[id,read(id)]).filter(([,r])=>r&&typeof r.summary==='string'&&typeof r.questions==='string');
 if(!records.length)list.append(make('p','No saved notes in this browser yet. Open a Spring 1 lesson and select My Notes.'));
 for(const [id,r] of records){const card=make('article');const h=make('h2');h.append(link('Lesson '+id+' · '+(r.title||'Notes'),'/lessons/h446/lesson-'+id+'/index.html#do-now'));card.append(h,make('strong','What I understood'),make('p',r.summary||'—'),make('strong','Questions to revisit'),make('p',r.questions||'—'));list.append(card);}
 const btn=document.getElementById('rhs-notes-export');btn.disabled=!records.length;btn.addEventListener('click',()=>file('H446-Spring-1-notes.txt',exportText(records)));return;
}
const id=match[1], title=document.title.split(' · ')[2]||'Lesson '+id;
let data={title,summary:'',questions:'',...(read(id)||{})};
const launcher=make('button','My Notes','rhs-notes-launch');launcher.type='button';launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-controls','rhs-notes-panel');
const panel=make('dialog',undefined,'rhs-notes-panel');panel.id='rhs-notes-panel';panel.setAttribute('aria-labelledby','rhs-notes-heading');
const head=make('div',undefined,'rhs-notes-head');const h=make('h2','My Notes');h.id='rhs-notes-heading';const close=make('button','Close');close.type='button';head.append(h,close);
panel.append(head,make('p','Lesson '+id+' · '+title,'rhs-notes-muted'),make('p','Summarise in your own words. Record questions or misconceptions to revisit.'));
function field(label,name,placeholder){const l=make('label',label);const t=make('textarea');t.id='rhs-notes-'+name;t.rows=4;t.placeholder=placeholder;t.value=typeof data[name]==='string'?data[name]:'';l.htmlFor=t.id;panel.append(l,t);return t;}
const summary=field('What have I understood?','summary','In my own words…'),questions=field('What am I unsure about?','questions','Questions to revisit…');
const status=make('p','Saved on this browser only. Avoid personal information on shared computers.','rhs-notes-muted');status.setAttribute('aria-live','polite');
function sync(){data={title,summary:summary.value,questions:questions.value};const ok=save(id,data);status.textContent=ok?'Saved on this browser only. Avoid personal information on shared computers.':'Could not save to this browser. Export your notes before leaving.';}
summary.addEventListener('input',sync);questions.addEventListener('input',sync);
const actions=make('div',undefined,'rhs-notes-actions');const exp=make('button','Export notes');exp.type='button';exp.addEventListener('click',()=>file('H446-lesson-'+id+'-notes.txt',exportText([[id,{title,summary:summary.value,questions:questions.value}]])));const clear=make('button','Clear notes');clear.type='button';clear.addEventListener('click',()=>{if(confirm('Clear notes for this lesson from this browser?')){summary.value='';questions.value='';sync();}});actions.append(exp,clear,link('My Notebook ↗','/h446-notebook.html'));
panel.append(status,actions);document.body.append(launcher,panel);
launcher.addEventListener('click',()=>{panel.show();launcher.setAttribute('aria-expanded','true');launcher.hidden=true;summary.focus();});
close.addEventListener('click',()=>panel.close());
panel.addEventListener('close',()=>{launcher.hidden=false;launcher.setAttribute('aria-expanded','false');launcher.focus();});
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();panel.close();}e.stopPropagation();});
})();