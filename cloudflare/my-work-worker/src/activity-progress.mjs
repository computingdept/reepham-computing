// Isolated formative pilot. Reuses My Work identity; no homework assignments or time windows.
export const ACTIVITIES = Object.freeze({
  j277: { revision: '11-components', codelab: 'j277-01' },
  h446: { revision: '11-components', codelab: 'h446-pilot-001' }
});
export function courseFor(cohort) {
  return ['Y10','Y11'].includes(cohort) ? 'j277' :
    ['Y12','Y13'].includes(cohort) ? 'h446' : null;
}
export function pilotEnabled(env, student) {
  // Fail closed until the school explicitly enables the two existing spare accounts.
  const codes = String(env.PROGRESS_PILOT_CODES || '').split(',').map(s => s.trim()).filter(Boolean);
  return !!student && codes.length === 2 && new Set(codes).size === 2 && codes.includes(student.code);
}
export function validateActivity(student, body) {
  const course = courseFor(student.cohort);
  if (!course || !body || typeof body !== 'object' || Array.isArray(body)) return null;
  if (Object.keys(body).some(k => !['course','area','activityId','status','score'].includes(k))) return null;
  const { area, activityId, status, score } = body;
  if (body.course !== course || !['revision','codelab'].includes(area) || ACTIVITIES[course][area] !== activityId) return null;
  if (area === 'revision' && (status !== 'completed' || !Number.isInteger(score) || score < 0 || score > 100)) return null;
  if (area === 'codelab' && (status !== 'self-checked' || score !== undefined)) return null;
  return { course, area, activityId, status, score: score ?? null };
}
export async function saveProgress(db, student, item) {
  // One row per learner/activity; repeated submissions cannot inflate completion counts.
  await db.prepare(`INSERT INTO student_activity_progress
    (code, course, area, activity_id, status, score, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(code, course, area, activity_id) DO UPDATE SET
      status = excluded.status, score = excluded.score, updated_at = datetime('now')`)
    .bind(student.code,item.course,item.area,item.activityId,item.status,item.score).run();
}
export async function readProgress(db, student) {
  const course = courseFor(student.cohort);
  const result = await db.prepare(`SELECT area, activity_id AS activityId, status, score,
    updated_at AS updatedAt FROM student_activity_progress WHERE code = ? AND course = ?
    ORDER BY area, activity_id`).bind(student.code,course).all();
  return result.results;
}
