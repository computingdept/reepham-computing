/* Database-backed Lesson Summary for J277 and H446.
   No independent recap content. Only the final phase is replaced.
   The existing keyword retrieval phase and original protected endings remain intact. */
function parseCsv(source,required){
 const s=source.replace(/^\uFEFF/,"");let rows=[],row=[],field="",quoted=false;
 for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(quoted&&s[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}else if(!quoted&&(c===","||c==="\n")){row.push(field);field="";if(c==="\n"){rows.push(row);row=[];}}else if(c!=="\r"||quoted)field+=c;}
 if(quoted)throw Error("Unclosed CSV field");if(row.length||field)rows.push([...row,field]);const head=rows.shift();
 if(!head||required.some(k=>!head.includes(k))||new Set(head).size!==head.length||rows.some(r=>r.length!==head.length))throw Error("Invalid curriculum CSV schema");
 return rows.map(r=>Object.fromEntries(head.map((k,i)=>[k,r[i]])));
}
function buildDatabase(lessonCsv,objectiveCsv,vocabularyCsv){
 const lessons=new Map(),objectives=new Map(),vocabulary=new Map();const key=r=>r.course+":"+r.lesson_id;
 for(const row of parseCsv(lessonCsv,["course","lesson_id","year_group","hub_title","route_status","source_path","previous_taught_lesson_id","next_taught_lesson_id"])){const k=key(row);if(lessons.has(k))throw Error("Duplicate lesson "+k);lessons.set(k,row);}
 function group(csv,order,field,into){
  for(const row of parseCsv(csv,["course","lesson_id",order,field,"status"])){const k=key(row);if(!lessons.has(k))throw Error("Unknown lesson "+k);
   if(row.status==="protected_guided"&&!row[field]&&!row[order])continue;
   if(!row[field].trim()||!Number.isInteger(Number(row[order]))||Number(row[order])<1)throw Error("Invalid curriculum row "+k);
   if(!into.has(k))into.set(k,[]);const group=into.get(k);if(group.some(x=>Number(x[order])===Number(row[order])))throw Error("Duplicate order "+k);group.push(row);
  }for(const group of into.values())group.sort((a,b)=>Number(a[order])-Number(b[order]));
 }
 group(objectiveCsv,"objective_order","objective_text",objectives);group(vocabularyCsv,"term_order","term",vocabulary);return {lessons,objectives,vocabulary};
}
function sentence(value){const text=value.trim().replace(/[;.]+$/,"");return text?text[0].toUpperCase()+text.slice(1)+(/[?!]$/.test(text)?"":"."):"";}
function summaryData(db,course,id){
 const key=course+":"+id,current=db.lessons.get(key);if(!current||current.route_status!=="mapped")return null;
 const objectives=(db.objectives.get(key)||[]).map(r=>sentence(r.objective_text)).filter(Boolean);if(!objectives.length)return null;
 const vocabulary=(db.vocabulary.get(key)||[]).map(r=>r.term);
 const nextKey=course+":"+current.next_taught_lesson_id,next=db.lessons.get(nextKey),nextObjective=db.objectives.get(nextKey)?.[0]?.objective_text;
 const preview=next&&next.year_group===current.year_group&&next.previous_taught_lesson_id===id&&next.route_status!=="protected_nea"&&next.hub_title.trim()?{title:next.hub_title.trim(),detail:nextObjective?sentence(nextObjective):"",vocabulary:(db.vocabulary.get(nextKey)||[]).map(r=>r.term)}:null;
 return {objectives,vocabulary,preview};
}
function keywordParts(text,terms,used){
 const words=[...new Set(terms.flatMap(t=>t.split(/\s+\/\s+/)).map(t=>t.trim()).filter(t=>t.length>=3&&/[a-z]/i.test(t)))].sort((a,b)=>b.length-a.length),matches=[];
 for(const term of words){if(used.has(term.toLowerCase()))continue;const escaped=term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");const re=new RegExp("(^|[^A-Za-z0-9_])("+escaped+")(?=$|[^A-Za-z0-9_])","gi");
  for(const m of text.matchAll(re)){const start=m.index+m[1].length,end=start+m[2].length;if(matches.some(x=>start<x.end&&end>x.start))continue;matches.push({start,end});used.add(term.toLowerCase());break;}
 }
 matches.sort((a,b)=>a.start-b.start);let at=0,out=[];for(const m of matches){if(m.start>at)out.push({text:text.slice(at,m.start),mark:false});out.push({text:text.slice(m.start,m.end),mark:true});at=m.end;}if(at<text.length)out.push({text:text.slice(at),mark:false});return out;
}
const protectedEndings={H446:new Set(["036","037","058","088","098","212","213","214","222","250","280","305","306","308"]),J277:new Set(["018","035","050","094","113","120","143","156","157"])};
function eligibleLesson(course,id,doc){
 if(protectedEndings[course]?.has(id))return false;
 const you=doc.getElementById('you-do');
 if(!you||you.dataset.assessmentMode==='true'||doc.body.classList.contains('j277-assessment-lesson'))return false;
 const title=[doc.title,doc.querySelector('#overview h1')?.textContent].join(' '),timing=you.dataset.phaseTime||'';
 if(/\b(?:mock|timed|closed.book|NEA)\b/i.test(title+' '+timing))return false;
 if(/\bassessment\b/i.test(timing))return false;
 if(/\bassessment\b/i.test(title)&&!/\b(?:feedback|reteaching)\b/i.test(title))return false;
 return true;
}
async function getText(url){const response=await fetch(url,{cache:'no-cache'});if(!response.ok)throw Error('Curriculum source unavailable: '+url);return response.text();}
export async function prepareExitSummary(){
 const match=location.pathname.match(/\/lessons\/(j277|h446)\/lesson-(\d{3})\/(?:(?:index|guided)\.html)?$/i),page=document.getElementById('exit');
 if(!match||!page||!document.getElementById('overview')||page.dataset.exitSummaryDatabase==='true')return false;
 const course=match[1].toUpperCase(),id=match[2];if(!eligibleLesson(course,id,document))return false;
 const root=new URL('../../',import.meta.url);
 const sources=await Promise.all(['lessons','objectives','vocabulary'].map(name=>getText(new URL('data/database/'+name+'.csv',root))));
 const data=summaryData(buildDatabase(...sources),course,id);if(!data)return false;
 const make=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
 const highlight=(node,text,terms,used)=>{for(const part of keywordParts(text,terms,used))node.append(part.mark?make('mark','rhsc-shared-keyword',part.text):document.createTextNode(part.text));return node;};
 const panel=make('article','exit-summary-panel'),today=make('div','exit-summary-today');
 today.append(make('h2','','Today we learned…'));const list=make('ul','exit-summary-objectives'),used=new Set();
 // Keep the checkmark and one continuous inline text flow as the two grid cells.
 data.objectives.forEach(objective=>{const item=make('li'),copy=make('span','exit-summary-copy');item.append(highlight(copy,objective,data.vocabulary,used));list.append(item);});today.append(list);panel.append(today);
 if(data.preview){const next=make('div','exit-summary-next'),title=make('h3');title.append(make('mark','rhsc-shared-keyword',data.preview.title));next.append(make('h2','','Next lesson…'),title);if(data.preview.detail)next.append(highlight(make('p'),data.preview.detail,data.preview.vocabulary,new Set()));panel.append(next);}
 // Never replace the authored fallback until the stylesheet has loaded.
 const style=make('link');style.rel='stylesheet';style.href=new URL('./exit-summary.css?v=20261127-pilot1',import.meta.url).href;
 return new Promise(resolve=>{style.onload=()=>{page.replaceChildren(panel);page.classList.remove('exit-yesno','exit-yesno-generated');page.dataset.exitSummary='true';page.dataset.exitSummaryDatabase='true';page.dataset.phaseTime='1 minute';resolve(true);};style.onerror=()=>{style.remove();resolve(false);};document.head.append(style);});
}

// Read-only projection for other delivery formats; classroom behavior unchanged.
export {buildDatabase,summaryData};
