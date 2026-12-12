/* Shared Lesson Summary standard for eligible H446 and J277 lessons.
   H446 recaps use the central Exit Ticket table; J277 keeps its existing objectives.
   Next topics come from existing curriculum data and authored lesson content. */
// Read existing literal curriculum data without executing hub scripts.
function curriculumFromHub(html,course){
  const programmes=html.match(/\bconst programmes=(\{[\s\S]*?\});/)?.[1];
  const live=html.match(/\bconst liveMap=(\{[^\r\n]*?\});/)?.[1];
  if(!programmes||!live)return null;
  const years=[];
  for(const match of programmes.matchAll(/(\d+)\s*:\s*\{\s*start\s*:\s*(\d+)\s*,\s*terms\s*:\s*\[([\s\S]*?)\]\s*\}/g)){
    const counts=[...match[3].matchAll(/\bcount\s*:\s*(\d+)/g)].map(x=>Number(x[1]));
    if(!counts.length)return null;
    const start=Number(match[2]);
    years.push({year:Number(match[1]),start,end:start+counts.reduce((sum,n)=>sum+n,0)-1});
  }
  if(years.length!==2)return null;
  const routes=new Map();
  for(const entry of live.slice(1,-1).split(',')){
    const match=entry.trim().match(/^["']?(\d+)["']?\s*:\s*["'](lessons\/(j277|h446)\/lesson-(\d{3})\/(?:index|guided)\.html)["']$/);
    if(!match||match[3]!==course||Number(match[1])!==Number(match[4])||routes.has(Number(match[1])))return null;
    routes.set(Number(match[1]),match[2]);
  }
  let info=null;
  if(course==='j277'){
    const literal=html.match(/\bconst j277Info=(\{[^\r\n]*?\});/)?.[1];
    if(!literal)return null;
    info=JSON.parse(literal);
  }
  return {years,routes,info};
}
function nextInYear(curriculum,id){
  if(!curriculum||!curriculum.routes.has(id))return null;
  const year=curriculum.years.find(y=>id>=y.start&&id<=y.end);
  if(!year)return null;
  const next=id+1;
  // Do not guess across gaps, year boundaries or protected lessons.
  if(next>year.end||!curriculum.routes.has(next))return null;
  return {id:next,route:curriculum.routes.get(next)};
}
function matchesRetrieval(bank,current,next){
  const record=bank?.lessons?.[String(next).padStart(3,'0')];
  const ref='L'+String(current).padStart(3,'0');
  return !!record&&(Object.hasOwn(record,'previousTaughtLesson')?record.previousTaughtLesson===ref:record.sourceRefs?.length===1&&record.sourceRefs[0]===ref);
}
async function getText(url){
  const response=await fetch(url,{cache:'no-cache'});
  if(!response.ok)throw new Error('Curriculum source unavailable: '+url);
  return response.text();
}
function parseH446ExitTable(csv){
  const lines=csv.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/);
  const header='course,lesson_id,year_group,status,summary_1,summary_2,summary_3,next_lesson_id,next_preview_override,source_path,notes';
  const parse=line=>{
    if(!/^"(?:[^"]|"")*"(?:,"(?:[^"]|"")*")*$/.test(line))throw new Error('Invalid H446 exit CSV row');
    return [...line.matchAll(/"((?:[^"]|"")*)"/g)].map(m=>m[1].replace(/""/g,'"'));
  };
  if(parse(lines.shift()).join(',')!==header)throw new Error('Unexpected H446 exit CSV header');
  const records=new Map();
  for(const line of lines){
    const fields=parse(line);
    if(fields.length!==11)throw new Error('Unexpected H446 exit CSV field count');
    const [course,key,year,status,b1,b2,b3,nextKey,preview,source]=fields;
    const id=Number(key),summary=[b1,b2,b3];
    const protectedEnding=['protected_guided','protected_assessment','protected_review'].includes(status);
    if(course!=='H446'||!/^\d{3}$/.test(key)||!((id>=1&&id<=160)||(id>=181&&id<=320))||year!==(id<=160?'12':'13')||records.has(id))throw new Error('Invalid or duplicate H446 exit lesson ID: '+key);
    if(!protectedEnding&&!['retained','proposed'].includes(status))throw new Error('Unknown H446 exit status: '+status);
    if(protectedEnding?summary.some(Boolean):summary.some(x=>!x.trim()||x.length>180)||summary.join(' ').length>500)throw new Error('Invalid H446 exit recap: '+key);
    if(nextKey&&(!/^\d{3}$/.test(nextKey)||Number(nextKey)!==id+1||id===160||id===320))throw new Error('Invalid H446 exit next ID: '+key);
    if(preview.length>240||source!==`lessons/h446/lesson-${key}/${status==='protected_guided'?'guided':'index'}.html`)throw new Error('Invalid H446 exit source: '+key);
    records.set(id,{status,protectedEnding,summary,nextId:nextKey?Number(nextKey):null,preview});
  }
  if(records.size!==300)throw new Error('Incomplete H446 exit table');
  for(const [id,record] of records){
    const expected=id!==160&&id!==320&&records.has(id+1)?id+1:null;
    if(record.nextId!==expected)throw new Error('Missing or inconsistent H446 exit sequence: '+id);
  }
  return records;
}
function h446PreviewDetail(records,id,nextId,authoredDetail){
  const current=records?.get(id),next=records?.get(nextId);
  if(current?.nextId!==nextId)return authoredDetail;
  return current.preview||(next?.status==='proposed'?next.summary[0]:authoredDetail);
}
async function readH446ExitTable(){
  const root=new URL('../../',import.meta.url);
  return parseH446ExitTable(await getText(new URL('data/exit-ticket/h446.csv',root)));
}
async function nextLessonContent(course,id,h446Table){
  const root=new URL('../../',import.meta.url);
  const [hub,bankText]=await Promise.all([
    getText(new URL(course+'-hub.html',root)),
    getText(new URL('data/do-now/q1-published/'+course+'.json',root))
  ]);
  const curriculum=curriculumFromHub(hub,course);
  const next=nextInYear(curriculum,id);
  if(!next||!matchesRetrieval(JSON.parse(bankText),id,next.id))return null;
  if(course==='j277'){
    const info=curriculum.info[String(next.id)];
    if(!Array.isArray(info)||!info[0]?.trim()||!info[2]?.trim())return null;
    return {next:info[0].trim(),detail:info[2].trim()};
  }
  // Use the next authored lesson rather than the generic H446 spec label.
  const doc=new DOMParser().parseFromString(await getText(new URL(next.route,root)),'text/html');
  const title=doc.querySelector('#overview h1')?.textContent.trim().replace(/^Lesson\s+\d{3}\s*[·:–—-]\s*/i,'');
  const objective=readObjectives(doc.getElementById('overview'))[0];
  if(!title||!objective||title.length>110||objective.length>240)return null;
  return {next:title,detail:h446PreviewDetail(h446Table,id,next.id,objective)};
}
// Older H446 pages use a plain list under the explicitly labelled objectives.
function readObjectives(overview){
  if(!overview)return [];
  let items=[...overview.querySelectorAll('.objectives li')];
  if(!items.length){
    const heading=[...overview.querySelectorAll('strong,h2,h3')].find(el=>/^by the end(?: of (?:this|the) lesson)?[,\s]+you can/i.test(el.textContent.trim()));
    const list=heading?.nextElementSibling;
    if(list?.matches('ul,ol'))items=[...list.querySelectorAll(':scope > li')];
  }
  return items.map(li=>li.textContent.trim()).filter(Boolean);
}
function eligibleLesson(course,id,doc){
  const you=doc.getElementById('you-do');
  if(!you||you.dataset.assessmentMode==='true'||doc.body.classList.contains('j277-assessment-lesson'))return false;
  if(course==='h446'&&id>=161&&id<=180)return false;
  const title=[doc.title,doc.querySelector('#overview h1')?.textContent].join(' ');
  const timing=you.dataset.phaseTime||'';
  // Protect independent assessments and timed practice, but allow teaching lessons
  // which explicitly review assessment feedback or reteach material.
  if(/\b(?:mock|timed|closed.book|NEA)\b/i.test(title+' '+timing))return false;
  if(/\bassessment\b/i.test(timing))return false;
  if(/\bassessment\b/i.test(title)&&!/\b(?:feedback|reteaching)\b/i.test(title))return false;
  return true;
}
export async function prepareExitSummary(){
  const match=location.pathname.match(/\/lessons\/(j277|h446)\/lesson-(\d{3})\/(?:(?:index|guided)\.html)?$/i);
  const page=document.getElementById('exit');
  const overview=document.getElementById('overview');
  if(!match||!page||!overview||page.dataset.exitSummary==='true')return false;
  const course=match[1].toLowerCase(),id=Number(match[2]);
  if(!eligibleLesson(course,id,document))return false;
  // H446 only: independent recap text, with the original source as fallback.
  const h446Table=course==='h446'?await readH446ExitTable().catch(error=>{
    console.warn('H446 exit table unavailable; using existing objectives:',error);
    return null;
  }):null;
  const record=h446Table?.get(id);
  if(record?.protectedEnding)return false;
  const objectives=(record?.summary||readObjectives(overview)).map(value=>{
    const text=value.replace(/[;.]$/,'');
    return text?text[0].toUpperCase()+text.slice(1):'';
  }).filter(Boolean);
  // Keep the recap punchy; don't compress or rewrite unusually long objectives.
  if(objectives.length<1||objectives.length>5||objectives.some(x=>x.length>180)||objectives.join(' ').length>500)return false;
  // The recap depends only on this lesson. Do not revert to a legacy ticket
  // merely because the next lesson cannot be verified or fetched.
  const content=await nextLessonContent(course,id,h446Table).catch(error=>{
    console.warn('Next lesson preview unavailable:',error);
    return null;
  });
  const make=(tag,cls,text)=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text!==undefined)node.textContent=text;
    return node;
  };
  const panel=make('article','exit-summary-panel');
  const today=make('div','exit-summary-today');
  today.append(make('h2','','Today we learned…'));
  const list=make('ul','exit-summary-objectives');
  objectives.forEach(objective=>list.append(make('li','',objective+'.')));
  today.append(list);
  panel.append(today);
  if(content){
    const next=make('div','exit-summary-next');
    const nextTitle=make('h3');
    nextTitle.append(make('mark','rhsc-shared-keyword',content.next));
    next.append(make('h2','','Next lesson…'),nextTitle,make('p','',content.detail));
    panel.append(next);
  }
  // Load styling before replacing the legacy ticket. A failed request leaves it intact.
  const style=make('link');
  style.rel='stylesheet';
  style.href=new URL('./exit-summary.css?v=20261127-pilot1',import.meta.url).href;
  return new Promise(resolve=>{
    style.onload=()=>{
      page.replaceChildren(panel);
      page.classList.remove('exit-yesno','exit-yesno-generated');
      page.dataset.exitSummary='true';
      page.dataset.phaseTime='1 minute';
      resolve(true);
    };
    style.onerror=()=>{style.remove();resolve(false);};
    document.head.append(style);
  });
}
