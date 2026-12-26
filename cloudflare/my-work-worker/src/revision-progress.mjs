import {revisionProgressCatalogue} from './revision-progress-catalogue.mjs';

// This pilot is disabled unless exactly two existing practice codes are configured
// privately as a Cloudflare secret. Cohort and identity come from the session.
export function pilotAllowed(student, secret) {
  const codes = typeof secret === 'string' ? secret.split(',').map(x=>x.trim()) : [];
  return codes.length === 2 && new Set(codes).size === 2 &&
    codes.every(x=>/^P-[A-HJ-NP-Z2-9]{10}$/.test(x)) &&
    Boolean(student && codes.includes(student.code) && courseFor(student.cohort));
}
export function courseFor(cohort) {
  return ['Y10','Y11'].includes(cohort) ? 'J277' : ['Y12','Y13'].includes(cohort) ? 'H446' : null;
}
export function validateRevisionAttempt(student, body) {
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).some(k=>!['questionId','attemptId','mark','status'].includes(k))) return null;
  const {questionId,attemptId,mark,status}=body;
  if(typeof questionId!=='string'||typeof attemptId!=='string'||
     !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(attemptId)||
     !Object.hasOwn(revisionProgressCatalogue,questionId))return null;
  const [course,kind,maxMark]=revisionProgressCatalogue[questionId];
  if(course!==courseFor(student?.cohort))return null;
  if(kind==='auto' && !(status==='marked' && (mark===0||mark===1)))return null;
  if(kind==='self_marks' && !(status==='marked' && Number.isInteger(mark)&&mark>=0&&mark<=maxMark))return null;
  if(kind==='self_check' && !(status==='self_checked' && mark===null))return null;
  return {questionId,attemptId,course,kind,maxMark,mark,status};
}
export async function saveRevisionAttempt(db,student,attempt) {
  const result=await db.prepare(`INSERT OR IGNORE INTO revision_progress_attempts
    (code,attempt_id,course,question_id,marking_kind,mark,max_mark,status)
    VALUES (?,?,?,?,?,?,?,?)`).bind(student.code,attempt.attemptId,attempt.course,attempt.questionId,
      attempt.kind,attempt.mark,attempt.maxMark,attempt.status).run();
  if(result.meta?.changes===1)return {saved:true,duplicate:false};
  const existing=await db.prepare(`SELECT course,question_id AS questionId,marking_kind AS kind,
    mark,max_mark AS maxMark,status FROM revision_progress_attempts WHERE code=? AND attempt_id=?`)
    .bind(student.code,attempt.attemptId).first();
  if(!existing || ['course','questionId','kind','mark','maxMark','status'].some(k=>existing[k]!==attempt[k]))
    return null;
  return {saved:true,duplicate:true};
}
export async function revisionProgress(db,student) {
  const course=courseFor(student.cohort);
  const result=await db.prepare(`WITH ranked AS (
    SELECT question_id,marking_kind,mark,max_mark,status,created_at,
      ROW_NUMBER() OVER(PARTITION BY question_id ORDER BY rowid DESC) AS recency,
      COUNT(*) OVER(PARTITION BY question_id) AS attempts,
      MAX(mark) OVER(PARTITION BY question_id) AS best_mark
    FROM revision_progress_attempts WHERE code=? AND course=?
  )
  SELECT question_id AS questionId,marking_kind AS kind,mark AS latestMark,
    max_mark AS maxMark,status,attempts,best_mark AS bestMark,created_at AS lastAttempt
    FROM ranked WHERE recency=1 ORDER BY question_id`).bind(student.code,course).all();
  // The server catalogue, rather than a browser-supplied spec point, defines the mapping.
  const progress=result.results.filter(row=>Object.hasOwn(revisionProgressCatalogue,row.questionId)&&
    revisionProgressCatalogue[row.questionId][0]===course).map(row=>({...row,specificationRefs:revisionProgressCatalogue[row.questionId][3]}));
  return {course,progress};
}
