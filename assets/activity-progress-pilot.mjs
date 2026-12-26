// Opt-in four-activity pilot; existing My Work login is the only identity source.
const API = 'https://rhsccs-my-work-api.jeromedthompson.workers.dev';
const SESSION = 'rhs-my-work-learner-session-v1';
const enabled = new URLSearchParams(location.search).get('progressPilot') === '1';
const items = {j277:{revision:'11-components',codelab:'j277-01'},h446:{revision:'11-components',codelab:'h446-pilot-001'}};
export async function record(course, area, activityId, status, score, target) {
  if (!enabled || items[course]?.[area] !== activityId || !target) return;
  let notice = document.getElementById('activity-progress-notice');
  if (!notice) {
    notice = document.createElement('p');
    notice.id = 'activity-progress-notice';
    notice.setAttribute('role','status');
    target.after(notice);
  }
  const token = sessionStorage.getItem(SESSION);
  if (!token) {
    notice.replaceChildren(document.createTextNode('Progress not saved. Sign in to My Work in this tab first.'));
    return;
  }
  notice.textContent = 'Saving pilot progress…';
  try {
    const body = {course,area,activityId,status};
    if (score !== undefined) body.score = score;
    const response = await fetch(API+'/v1/learner/activity-progress',{method:'POST',cache:'no-store',
      headers:{'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify(body)});
    const result = await response.json();
    if (!response.ok || result.saved !== true) throw Error('Not saved');
    notice.textContent = 'Progress saved to My Work.';
  } catch {
    notice.textContent = 'Progress not saved centrally. Your existing local evidence is unchanged.';
  }
}
