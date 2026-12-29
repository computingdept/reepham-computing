/* J277 revision practice: read-only, teacher-review projection.
 * No secondary question bank, no score, no publication switch, no student storage.
 * Source owners remain central CSVs and existing exam review register.
 * Consumers must explicitly resolve release approval and render original resources.
 */
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
export function createRevisionPracticeIndex({retrievalCsv,additionalRetrievalCsv=null,examCsv,coverageCsv,examSelection}){
 const coverage=parseCurriculumCsv(coverageCsv,["course","specification_ref"]).filter(r=>r.course==="J277");
 const valid=new Set(coverage.map(r=>r.specification_ref).filter(s=>/^[12]\.\d\.\d$/.test(s)));
 const units=[...new Set([...valid].map(s=>s.split(".").slice(0,2).join(".")))].sort();
 if(units.length!==11)throw Error("Unexpected J277 specification unit coverage");
 const unitOf=s=>s.split(".").slice(0,2).join(".");
 const refList=v=>{if(!v)return [];const a=JSON.parse(v);if(!Array.isArray(a)||a.some(x=>typeof x!=="string"))throw Error("Invalid question specification references");return [...new Set(a)];};
 const retrieval=parseCurriculumCsv(retrievalCsv,["course","question_id","question","answer","source_status","mapping_review_status","spec_points_json","candidate_spec_points_json"]).filter(r=>r.course==="J277");
 if(additionalRetrievalCsv!==null)retrieval.push(...parseCurriculumCsv(additionalRetrievalCsv,["course","question_id","question","answer","source_status","mapping_review_status","spec_points_json","candidate_spec_points_json"]).filter(r=>r.course==="J277"));
 const exams=parseCurriculumCsv(examCsv,["rhs_question_id","rhs_question_text","model_student_answer","marks","spec_point","draft_status","rhs_answer_verification_status","rhs_verified_marking_rule"]);
 if(examSelection.course!=="J277"||!Array.isArray(examSelection.holds))throw Error("Missing J277 revision exam review register");
 const holds=new Map(examSelection.holds.flatMap(h=>h.ids.map(id=>[id,h.reason])));
 const seen=new Set(),unmapped=[],byUnit=Object.fromEntries(units.map(u=>[u,{recall:[],exam:[]}]));
 function add(kind,id,refs,record,review,flags){
  if(!id||seen.has(id))throw Error("Duplicate or missing question ID "+id);
  seen.add(id);
  // Known legacy subdivisions are descriptive labels of the same OCR clause.
  // Preserve original references and report normalization; do not approve mappings.
  const normalized=refs.map(s=>kind==="recall"&&/^1\.2\.4 (Numbers|Characters|Images|Sound)$/.test(s)?"1.2.4":s);
  const unknown=normalized.filter(s=>!valid.has(s));
  const mapped=[...new Set(normalized.filter(s=>valid.has(s)).map(unitOf))];
  if(normalized.some((s,i)=>s!==refs[i]))flags.push("legacy_subdivision_normalized");
  const item={id,kind,specificationRefs:refs,units:mapped,review,flags:[...flags,...(unknown.length?["unknown_specification_reference"]:[])],record};
  if(!mapped.length||unknown.length){unmapped.push(item);return;}
  for(const u of mapped)byUnit[u][kind].push(item);
 }
 for(const r of retrieval){
  const declared=refList(r.spec_points_json),candidate=refList(r.candidate_spec_points_json);
  const same=JSON.stringify([...declared].sort())===JSON.stringify([...candidate].sort());
  const flags=[...(declared.length&&candidate.length&&!same?["declared_candidate_disagreement"]:[]),...(!declared.length?["candidate_only"]:[]),...(r.source_status==="protected_legacy_snapshot"?["protected_legacy"]:[])];
  if(!r.question.trim()||!r.answer.trim())flags.push("incomplete_question_or_answer");
  // Candidate-only index for teacher review. Never infer mapping from hosting lesson.
  add("recall",r.question_id,candidate.length?candidate:declared,r,r.mapping_review_status,flags);
 }
 for(const r of exams){
  const flags=[...(holds.has(r.rhs_question_id)?["revision_hold"]:[]),...(!r.rhs_question_text.trim()||!r.model_student_answer.trim()||!r.rhs_verified_marking_rule.trim()?["incomplete_question_or_answer"]:[])];
  add("exam",r.rhs_question_id,r.spec_point?[r.spec_point]:[],r,r.draft_status,flags);
 }
 const counts=Object.fromEntries(units.map(u=>[u,{recall:byUnit[u].recall.length,exam:byUnit[u].exam.length}]));
 return {course:"J277",releaseState:"teacher_review_only",counts,totals:{recall:retrieval.length,exam:exams.length},byUnit,unmapped,holds};
}
