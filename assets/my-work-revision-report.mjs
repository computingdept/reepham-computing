// Private report calculations; inputs are the authenticated teacher response only.
export const kinds=['auto','self_marks','self_check','codelab'];
export function median(values){
 const a=values.filter(v=>Number.isFinite(v)&&v>=0).sort((x,y)=>x-y);
 return a.length?(a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2:null;
}
export function summariseReport(report){
 if(!report||!['J277','H446'].includes(report.course)||!Array.isArray(report.progress)||!Array.isArray(report.records)||!report.inventory?.totals||!report.inventory?.bySpec)throw Error('Updated progress API required.');
 const latest=new Map();
 for(const r of report.records){if(r.status==='marked'&&Number.isInteger(r.mark)&&Number.isInteger(r.maxMark))latest.set(r.questionId,r);}
 const blank=()=>({autoAttempted:0,autoCorrect:0,examAttempted:0,examMarked:0,examEarned:0,examMaximum:0,writtenCompleted:0,codeCompleted:0,reviews:0});
 const total=blank(),bySpec=Object.fromEntries(Object.keys(report.inventory.bySpec).map(s=>[s,blank()]));
 function add(s,row){
  const mark=latest.get(row.questionId);
  s.reviews+=row.reviews||0;
  if(row.kind==='auto'){s.autoAttempted+=Number(row.attempts>0);s.autoCorrect+=Number(mark?.mark===1);}
  else if(row.kind==='self_marks'){s.examAttempted+=Number(row.attempts>0);if(mark){s.examMarked++;s.examEarned+=mark.mark;s.examMaximum+=mark.maxMark;}}
  else if(row.kind==='self_check')s.writtenCompleted+=Number(row.completions>0);
  else if(row.kind==='codelab')s.codeCompleted+=Number(row.completions>0);
 }
 for(const row of report.progress){add(total,row);for(const s of new Set(row.specificationRefs?.length?row.specificationRefs:['Unmapped']))if(bySpec[s])add(bySpec[s],row);}
 return {total,bySpec};
}
export function challengeStats(reports){
 const grouped=new Map();
 for(const report of reports){for(const r of report.records){if(r.kind!=='codelab'||!['self_checked','trace_checked','verified'].includes(r.status))continue;
  const key=report.course+'|'+r.questionId;
  if(!grouped.has(key))grouped.set(key,{course:report.course,id:r.questionId,spec:r.specificationRefs||[],students:new Map()});
  const g=grouped.get(key);if(!g.students.has(report.username))g.students.set(report.username,r.attemptSeconds);
 }}
 return [...grouped.values()].map(g=>{const values=[...g.students.values()].filter(n=>Number.isFinite(n)&&n>=0);return {course:g.course,id:g.id,spec:g.spec,completed:g.students.size,n:values.length,median:median(values)};}).sort((a,b)=>(a.course.localeCompare(b.course)||(b.median??-1)-(a.median??-1)||a.id.localeCompare(b.id)));
}

export function cohortOverview(reports,cohort){
 const selected=reports.filter(r=>r.cohort===cohort);
 const students=selected.map(r=>{
  const {total,bySpec}=summariseReport(r);
  const times=r.records.filter(x=>x.status!=='reviewed'&&Number.isInteger(x.attemptSeconds)&&x.attemptSeconds>=0).map(x=>x.attemptSeconds);
  return {username:r.username,total,bySpec,seconds:times.length?times.reduce((a,b)=>a+b,0):null,timed:times.length,attempts:r.progress.reduce((a,b)=>a+(b.attempts||0),0),labAvailable:r.inventory.totals.codelab};
 });
 const mean=values=>values.length?Math.round(values.reduce((a,b)=>a+b,0)/values.length):null;
 const specs=[...new Set(students.flatMap(s=>Object.keys(s.bySpec)))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
 const specRows=specs.map(spec=>{
  const records=students.map(s=>s.bySpec[spec]).filter(Boolean);
  const sum=k=>records.reduce((a,r)=>a+r[k],0);
  const recallAttempted=sum('autoAttempted'),examMaximum=sum('examMaximum');
  return {spec,recallAttempted,recallCorrect:sum('autoCorrect'),examEarned:sum('examEarned'),examMaximum,codeCompleted:sum('codeCompleted'),studentsWithMarks:records.filter(r=>r.autoAttempted||r.examMaximum).length};
 });
 return {students,specRows,active:students.filter(s=>s.attempts>0).length,recallMean:mean(students.filter(s=>s.total.autoAttempted>0).map(s=>100*s.total.autoCorrect/s.total.autoAttempted)),examMean:mean(students.filter(s=>s.total.examMaximum>0).map(s=>100*s.total.examEarned/s.total.examMaximum)),codeCompleted:students.reduce((a,s)=>a+s.total.codeCompleted,0),timedStudents:students.filter(s=>s.seconds!==null).length};
}
