// A generated projection of central records, never a separately authored bank.
const formats=['true_false','mcq','constructed_response','authored_fallback'];
const hasData=s=>!!s&&s.trim()!==''&&s.trim()!=='[]'&&s.trim()!=='{}'&&s.trim()!=='null';
const refList=s=>s?JSON.parse(s):[];
export function projectRecallRecords(rows,catalogue){
 const out={};
 for(const r of rows){
  const m=catalogue[r.question_id];
  if(!m||m[0]!==r.course||m[1]!=='auto'||m[2]!==1||!formats.includes(r.format)||!r.question.trim()||!r.answer.trim()||r.question_code||hasData(r.question_resources_json)||hasData(r.worked_answer_json)||/protected_legacy/i.test(r.source_status))continue;
  const declared=refList(r.spec_points_json),candidate=refList(r.candidate_spec_points_json);
  if(declared.length&&candidate.length&&JSON.stringify([...new Set(declared)].sort())!==JSON.stringify([...new Set(candidate)].sort()))continue;
  if(Object.hasOwn(out,r.question_id))throw Error('Duplicate recall ID '+r.question_id);
  out[r.question_id]=Object.fromEntries(['question_id','course','format','question','answer','explanation','correction','correct_option','options_json'].map(k=>[k,r[k]||'']));
 }
 return Object.fromEntries(Object.keys(out).sort().map(k=>[k,out[k]]));
}
