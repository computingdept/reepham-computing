import {revisionProgressCatalogue} from './revision-progress-catalogue.mjs';
import {codeLabProgressCatalogue} from './codelab-progress-catalogue.mjs';
import {sqlProgressCatalogue} from './sql-progress-catalogue.mjs';
import {lmcProgressCatalogue} from './lmc-progress-catalogue.mjs';
import {webProgressCatalogue} from './web-progress-catalogue.mjs';
import {mazeProgressCatalogue} from './maze-progress-catalogue.mjs';
const activityCatalogue=Object.freeze({...revisionProgressCatalogue,...codeLabProgressCatalogue,...sqlProgressCatalogue,...lmcProgressCatalogue,...webProgressCatalogue,...mazeProgressCatalogue});

// Legacy two-code pilot remains supported. The expanded pilot requires exactly
// two distinct codes per year, with cohort binding enforced on every request.
const pilotCohorts=['Y10','Y11','Y12','Y13'];
const validPilotCode=x=>typeof x==='string'&&/^P-[A-HJ-NP-Z2-9]{10}$/.test(x);
export const MAX_COHORT_RECIPIENTS=100;
export const cohortMode=secret=>typeof secret==='string'&&secret.startsWith('cohort:');
export function progressRosterSecret(env){
 return env.PROGRESS_COHORT_ROLLOUT==='1'?'cohort:'+String(env.REVISION_PROGRESS_COHORT_CODES||''):env.REVISION_PROGRESS_PILOT_CODES;
}
export function pilotEntries(secret){
 if(typeof secret!=='string')return [];
 const expanded=cohortMode(secret);
 const value=expanded?secret.slice(7).trim():secret.trim();
 if(expanded&&!value.startsWith('{'))return [];
 if(value.startsWith('{')){
  try{
   const data=JSON.parse(value);
   if(!data||Object.keys(data).length!==4||!pilotCohorts.every(y=>Array.isArray(data[y])&&(expanded?data[y].length<=MAX_COHORT_RECIPIENTS:data[y].length===2)))return [];
   const values=pilotCohorts.flatMap(cohort=>data[cohort]);
   const named=expanded&&values.length>0&&values.every(v=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===2&&Object.hasOwn(v,'code')&&typeof v.username==='string'&&/^[a-z0-9][a-z0-9._-]{2,39}$/.test(v.username));
   if(named&&new Set(values.map(v=>v.username)).size!==values.length)return [];
   if(!named&&!values.every(v=>typeof v==='string'))return [];
   const rows=pilotCohorts.flatMap(cohort=>data[cohort].map(value=>named?{code:value.code,username:value.username,cohort}:{code:value,cohort}));
   if(!rows.every(r=>validPilotCode(r.code))||new Set(rows.map(r=>r.code)).size!==rows.length||!rows.length)return [];
   return rows.sort((a,b)=>a.code.localeCompare(b.code));
  }catch{return []}
 }
 const codes=value.split(',').map(x=>x.trim());
 return codes.length===2&&new Set(codes).size===2&&codes.every(validPilotCode)?codes.sort().map(code=>({code,cohort:null})):[];
}
export function pilotAllowed(student,secret){
 return Boolean(student&&courseFor(student.cohort)&&pilotEntries(secret).some(r=>r.code===student.code&&(!r.cohort||r.cohort===student.cohort)));
}
export function courseFor(cohort) {
  return ['Y10','Y11'].includes(cohort) ? 'J277' : ['Y12','Y13'].includes(cohort) ? 'H446' : null;
}
export function validateRevisionAttempt(student, body) {
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).some(k=>!['questionId','attemptId','mark','status','attemptSeconds'].includes(k))) return null;
  const {questionId,attemptId,mark,status,attemptSeconds=null}=body;
  if(attemptSeconds!==null&&(!Number.isInteger(attemptSeconds)||attemptSeconds<0||attemptSeconds>28800))return null;
  if(typeof questionId!=='string'||typeof attemptId!=='string'||
     !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(attemptId)||
     !Object.hasOwn(activityCatalogue,questionId))return null;
  const [course,kind,maxMark]=activityCatalogue[questionId];
  if(course!==courseFor(student?.cohort))return null;
  if(kind==='codelab')return mark===null&&((Object.hasOwn(sqlProgressCatalogue,questionId)||Object.hasOwn(webProgressCatalogue,questionId)||Object.hasOwn(mazeProgressCatalogue,questionId))?status==='verified':Object.hasOwn(lmcProgressCatalogue,questionId)?status==='self_checked':['self_checked','trace_checked'].includes(status))?{questionId,attemptId,course,kind,maxMark,mark,status,attemptSeconds}:null;
  if(kind==='auto' && !(status==='marked' && (mark===0||mark===1)))return null;
  if(kind!=='auto' && ['attempted','reviewed'].includes(status)) {
    if(mark!==null)return null;
  } else {
    if(kind==='self_marks' && !(status==='marked' && Number.isInteger(mark)&&mark>=0&&mark<=maxMark))return null;
    if(kind==='self_check' && !(status==='self_checked' && mark===null))return null;
  }
  return {questionId,attemptId,course,kind,maxMark,mark,status,attemptSeconds};
}
export async function saveRevisionAttempt(db,student,attempt) {
  // Re-copying evidence never creates another completion or downgrades a checked trace.
  if(attempt.kind==='codelab'){
    const result=await db.prepare(`INSERT INTO revision_progress_attempts
      (code,attempt_id,course,question_id,marking_kind,mark,max_mark,status,attempt_seconds)
      SELECT ?,?,?,?,?,NULL,NULL,?,?
      WHERE NOT EXISTS (SELECT 1 FROM revision_progress_attempts
        WHERE code=? AND attempt_id=? AND
        (course<>? OR question_id<>? OR marking_kind<>'codelab'))
      ON CONFLICT(code,course,question_id) WHERE marking_kind='codelab'
      DO UPDATE SET status=CASE WHEN excluded.status='verified' THEN 'verified'
        WHEN excluded.status='trace_checked' AND revision_progress_attempts.status<>'verified' THEN 'trace_checked'
        ELSE revision_progress_attempts.status END`).bind(student.code,attempt.attemptId,attempt.course,
          attempt.questionId,attempt.kind,attempt.status,attempt.attemptSeconds,
          student.code,attempt.attemptId,attempt.course,attempt.questionId).run();
    return result.meta?.changes===1?{saved:true,duplicate:false}:null;
  }
  // Self-marking must finish a previously declared attempt.
  if(attempt.kind!=='auto' && ['marked','self_checked'].includes(attempt.status)){
    const changed=await db.prepare(`UPDATE revision_progress_attempts SET mark=?,status=?
      WHERE code=? AND attempt_id=? AND course=? AND question_id=? AND marking_kind=?
      AND status='attempted' AND max_mark IS ? AND attempt_seconds IS ?`).bind(attempt.mark,attempt.status,student.code,
        attempt.attemptId,attempt.course,attempt.questionId,attempt.kind,attempt.maxMark,attempt.attemptSeconds).run();
    if(changed.meta?.changes===1)return {saved:true,duplicate:false};
    const existing=await db.prepare(`SELECT course,question_id AS questionId,marking_kind AS kind,
      mark,max_mark AS maxMark,status,attempt_seconds AS attemptSeconds FROM revision_progress_attempts WHERE code=? AND attempt_id=?`)
      .bind(student.code,attempt.attemptId).first();
    return existing&&['course','questionId','kind','mark','maxMark','status','attemptSeconds'].every(k=>existing[k]===attempt[k])?{saved:true,duplicate:true}:null;
  }
  const result=await db.prepare(`INSERT OR IGNORE INTO revision_progress_attempts
    (code,attempt_id,course,question_id,marking_kind,mark,max_mark,status,attempt_seconds)
    VALUES (?,?,?,?,?,?,?,?,?)`).bind(student.code,attempt.attemptId,attempt.course,attempt.questionId,
      attempt.kind,attempt.mark,attempt.maxMark,attempt.status,attempt.attemptSeconds).run();
  if(result.meta?.changes===1)return {saved:true,duplicate:false};
  const existing=await db.prepare(`SELECT course,question_id AS questionId,marking_kind AS kind,
    mark,max_mark AS maxMark,status,attempt_seconds AS attemptSeconds FROM revision_progress_attempts WHERE code=? AND attempt_id=?`)
    .bind(student.code,attempt.attemptId).first();
  if(existing && attempt.status==='attempted' && ['marked','self_checked'].includes(existing.status)
      && ['course','questionId','kind','maxMark','attemptSeconds'].every(k=>existing[k]===attempt[k]))return {saved:true,duplicate:true};
  if(!existing || ['course','questionId','kind','mark','maxMark','status','attemptSeconds'].some(k=>existing[k]!==attempt[k]))
    return null;
  return {saved:true,duplicate:true};
}
export function progressInventory(course) {
  const totals={auto:0,self_marks:0,self_check:0,codelab:0},bySpec={};
  for(const [activityCourse,kind,,refs] of Object.values(activityCatalogue)){
    if(activityCourse!==course)continue;
    totals[kind]++;
    for(const spec of new Set(refs.length?refs:['Unmapped'])){
      const row=bySpec[spec]??={auto:0,self_marks:0,self_check:0,codelab:0};
      row[kind]++;
    }
  }
  return {totals,bySpec};
}
export async function revisionProgress(db,student,{teacherView=false}={}) {
  const course=courseFor(student.cohort);
  const result=await db.prepare(`WITH ranked AS (
    SELECT question_id,marking_kind,mark,max_mark,status,created_at,
      ROW_NUMBER() OVER(PARTITION BY question_id ORDER BY rowid DESC) AS recency,
      SUM(CASE WHEN status<>'reviewed' THEN 1 ELSE 0 END) OVER(PARTITION BY question_id) AS attempts,
      SUM(CASE WHEN status='reviewed' THEN 1 ELSE 0 END) OVER(PARTITION BY question_id) AS reviews,
      SUM(CASE WHEN status IN ('marked','self_checked','trace_checked','verified') THEN 1 ELSE 0 END) OVER(PARTITION BY question_id) AS completions,
      MAX(mark) OVER(PARTITION BY question_id) AS best_mark,
      FIRST_VALUE(mark) OVER(PARTITION BY question_id ORDER BY CASE WHEN status='marked' THEN 0 ELSE 1 END,rowid DESC) AS latest_mark,
      MAX(CASE WHEN status<>'reviewed' THEN created_at END) OVER(PARTITION BY question_id) AS last_attempt
    FROM revision_progress_attempts WHERE code=? AND course=?
  )
  SELECT question_id AS questionId,marking_kind AS kind,latest_mark AS latestMark,
    max_mark AS maxMark,status,attempts,reviews,completions,best_mark AS bestMark,last_attempt AS lastAttempt,created_at AS lastActivity
    FROM ranked WHERE recency=1 ORDER BY question_id`).bind(student.code,course).all();
  // The server catalogue, rather than a browser-supplied spec point, defines the mapping.
  const progress=result.results.filter(row=>Object.hasOwn(activityCatalogue,row.questionId)&&
    activityCatalogue[row.questionId][0]===course).map(row=>({...row,specificationRefs:activityCatalogue[row.questionId][3]}));
  if(!teacherView)return {course,progress};
  // Raw durations are queried only for authenticated teacher requests.
  const timed=await db.prepare(`SELECT question_id AS questionId,marking_kind AS kind,status,
    mark,max_mark AS maxMark,attempt_seconds AS attemptSeconds,created_at AS recordedAt
    FROM revision_progress_attempts WHERE code=? AND course=?
    ORDER BY rowid`).bind(student.code,course).all();
  const records=timed.results.filter(row=>Object.hasOwn(activityCatalogue,row.questionId)&&
    activityCatalogue[row.questionId][0]===course).map(row=>({...row,specificationRefs:activityCatalogue[row.questionId][3]}));
  return {course,progress,records,timings:records.filter(row=>row.attemptSeconds!==null),inventory:progressInventory(course)};
}

 // Bulk reports are server-resolved, with at most 51 bind parameters per query.
export async function cohortRevisionProgress(db,roster,cohort){
 const course=courseFor(cohort),students=roster.filter(s=>s.cohort===cohort);
 const inventory=progressInventory(course),reports=new Map(students.map(s=>[s.code,{username:s.username,cohort,course,progress:[],records:[],timings:[],inventory}]));
 for(let i=0;i<students.length;i+=50){
  const codes=students.slice(i,i+50).map(s=>s.code),marks=codes.map(()=>'?').join(',');
  const result=await db.prepare(`WITH ranked AS (
    SELECT code,question_id,marking_kind,mark,max_mark,status,created_at,
      ROW_NUMBER() OVER(PARTITION BY code,question_id ORDER BY rowid DESC) AS recency,
      SUM(CASE WHEN status<>'reviewed' THEN 1 ELSE 0 END) OVER(PARTITION BY code,question_id) AS attempts,
      SUM(CASE WHEN status='reviewed' THEN 1 ELSE 0 END) OVER(PARTITION BY code,question_id) AS reviews,
      SUM(CASE WHEN status IN ('marked','self_checked','trace_checked','verified') THEN 1 ELSE 0 END) OVER(PARTITION BY code,question_id) AS completions,
      MAX(mark) OVER(PARTITION BY code,question_id) AS best_mark,
      FIRST_VALUE(mark) OVER(PARTITION BY code,question_id ORDER BY CASE WHEN status='marked' THEN 0 ELSE 1 END,rowid DESC) AS latest_mark,
      MAX(CASE WHEN status<>'reviewed' THEN created_at END) OVER(PARTITION BY code,question_id) AS last_attempt
    FROM revision_progress_attempts WHERE code IN (${marks}) AND course=?
  )
  SELECT code,question_id AS questionId,marking_kind AS kind,latest_mark AS latestMark,
    max_mark AS maxMark,status,attempts,reviews,completions,best_mark AS bestMark,last_attempt AS lastAttempt,created_at AS lastActivity
    FROM ranked WHERE recency=1 ORDER BY question_id`).bind(...codes,course).all();
  const timed=await db.prepare(`SELECT code,question_id AS questionId,marking_kind AS kind,status,
    mark,max_mark AS maxMark,attempt_seconds AS attemptSeconds,created_at AS recordedAt
    FROM revision_progress_attempts WHERE code IN (${marks}) AND course=?
    ORDER BY rowid`).bind(...codes,course).all();
  for(const [items,key] of [[result.results,'progress'],[timed.results,'records']]){
   for(const {code,...row} of items){
    const report=reports.get(code);
    if(!report||!Object.hasOwn(activityCatalogue,row.questionId)||activityCatalogue[row.questionId][0]!==course)continue;
    const record={...row,specificationRefs:activityCatalogue[row.questionId][3]};
    report[key].push(record);
    if(key==='records'&&record.attemptSeconds!==null)report.timings.push(record);
   }
  }
 }
 return [...reports.values()];
}
