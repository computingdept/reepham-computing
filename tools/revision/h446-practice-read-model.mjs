/* Existing H446 central sources only. Candidate mappings remain teacher review. */
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
export const h446RevisionConfig=Object.freeze({course:"H446",sections:Object.freeze([{"id":"1.1.1","title":"Structure and function of the processor"},{"id":"1.1.2","title":"Types of processor"},{"id":"1.1.3","title":"Input, output and storage"},{"id":"1.2.1","title":"Systems software"},{"id":"1.2.2","title":"Applications generation"},{"id":"1.2.3","title":"Software development"},{"id":"1.2.4","title":"Types of programming language"},{"id":"1.3.1","title":"Compression, encryption and hashing"},{"id":"1.3.2","title":"Databases"},{"id":"1.3.3","title":"Networks"},{"id":"1.3.4","title":"Web technologies"},{"id":"1.4.1","title":"Data types"},{"id":"1.4.2","title":"Data structures"},{"id":"1.4.3","title":"Boolean algebra"},{"id":"1.5.1","title":"Computing related legislation"},{"id":"1.5.2","title":"Moral and ethical issues"},{"id":"2.1.1","title":"Thinking abstractly"},{"id":"2.1.2","title":"Thinking ahead"},{"id":"2.1.3","title":"Thinking procedurally"},{"id":"2.1.4","title":"Thinking logically"},{"id":"2.1.5","title":"Thinking concurrently"},{"id":"2.2.1","title":"Programming techniques"},{"id":"2.2.2","title":"Computational methods"},{"id":"2.3.1","title":"Algorithms"}].map(Object.freeze))});
export function createRevisionPracticeIndex({retrievalCsv,additionalRetrievalCsv=null,examCsv}){
 const units=h446RevisionConfig.sections.map(s=>s.id),valid=new Set(units),byUnit=Object.fromEntries(units.map(u=>[u,{recall:[],exam:[]}]));
 const refs=s=>{if(!s)return [];const v=JSON.parse(s);if(!Array.isArray(v)||v.some(x=>typeof x!=="string"))throw Error("Invalid specification references");return [...new Set(v)];};
 const recall=parseCurriculumCsv(retrievalCsv,["question_id","course","question","answer","spec_points_json","candidate_spec_points_json","mapping_review_status","source_status"]).filter(r=>r.course==="H446"),exam=parseCurriculumCsv(examCsv,["rhs_question_id","rhs_question_text","model_student_answer","rhs_verified_marking_rule","spec_point","draft_status","visual_status"]);
 if(additionalRetrievalCsv!==null)recall.push(...parseCurriculumCsv(additionalRetrievalCsv,["question_id","course","question","answer","spec_points_json","candidate_spec_points_json","mapping_review_status","source_status"]).filter(r=>r.course==="H446"));
 const seen=new Set(),unmapped=[];
 function add(kind,id,rr,record,review,flags){
  if(!id||seen.has(id))throw Error("Duplicate or missing source ID "+id);seen.add(id);
  const mapped=rr.filter(x=>valid.has(x)),unknown=rr.filter(x=>!valid.has(x)),item={id,kind,specificationRefs:rr,units:mapped,record,review,flags:[...flags,...(unknown.length?["unknown_specification_reference"]:[])]};
  if(!mapped.length||unknown.length){unmapped.push(item);return;}
  for(const u of mapped)byUnit[u][kind].push(item);
 }
 for(const r of recall){const declared=refs(r.spec_points_json),candidate=refs(r.candidate_spec_points_json);
 const flags=[...(declared.length&&candidate.length&&JSON.stringify([...declared].sort())!==JSON.stringify([...candidate].sort())?["declared_candidate_disagreement"]:[]),...(!declared.length?["candidate_only"]:[]),...(/protected_legacy/i.test(r.source_status)?["protected_legacy"]:[]),...(!r.question.trim()||!r.answer.trim()?["incomplete_question_or_answer"]:[])];
 add("recall",r.question_id,candidate.length?candidate:declared,r,r.mapping_review_status,flags);}
 for(const r of exam)add("exam",r.rhs_question_id,r.spec_point?[r.spec_point]:[],r,r.draft_status,!r.rhs_question_text.trim()||!r.model_student_answer.trim()||!r.rhs_verified_marking_rule.trim()?["incomplete_question_or_answer"]:[]);
 return {course:"H446",releaseState:"teacher_review_only",byUnit,unmapped,totals:{recall:recall.length,exam:exam.length}};
}
