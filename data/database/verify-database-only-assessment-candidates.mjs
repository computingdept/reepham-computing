/* Offline exact prompt/tariff candidate audit. Never promotes a candidate. */
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8"),json=p=>JSON.parse(read(p));
function reconcile(captures,bank){
 const norm=s=>s.replace(/\s+/g,"");
 const records=[];
 for(const r of captures.filter(r=>r.record_type==="exam_question")){
  const ref=r.exam_reference.replace(/ · RHS exam-style scenario$/,"");
  const matches=bank.filter(q=>q.paper.startsWith(r.course+"/")&&q.ocr_reference===ref&&ref);
  const exact=matches.filter(q=>{
   const label=r.course==="J277"?new RegExp("^Q[1-9]\\d*"+q.marks+" MARKS?$","i").test(r.marks_label):r.marks_label===q.marks+" MARKS"||r.marks_label===q.marks+" MARK";
   if(!label||JSON.parse(r.question_code).length||JSON.parse(r.question_visuals).length||q.rhs_visual_question_svg)return false;
   const prompt=norm(q.rhs_question_text.replace(/\s*\[\d+\]\s*$/,""));
   let capture=r.question_text;
   if(capture.endsWith(r.exam_reference))capture=capture.slice(0,-r.exam_reference.length);
   if(r.course==="J277"&&capture.startsWith(r.marks_label))capture=capture.slice(r.marks_label.length);
   capture=capture.replace(/^EXAM QUESTION \d+ OF \d+ · \d+ MARKS? · \d+ MINUTES\s*/i,"").replace(/\s*\[\d+\]\s*$/,"");
   return norm(capture)===prompt;
  });
  records.push({course:r.course,lesson_id:r.lesson_id,capture_id:r.record_id,capture_source:r.source_path,question_stage:r.question_stage,answer_stage:r.answer_stage,source_provenance_candidates:matches.map(q=>q.rhs_question_id),prompt_tariff_candidates:exact.map(q=>q.rhs_question_id),status:exact.length===1?"unique_text_tariff_candidate":exact.length>1?"ambiguous_text_tariff_candidates":matches.length?"provenance_only":"retain_original_no_exact_bank_provenance",answer_equivalence:"not_established",release_state:"unchanged"});
 }
 return records;
}
const captures=parseCurriculumCsv(read("data/database/you_do.csv"),["course","record_id"]),bank=["j277","h446"].flatMap(c=>parseCurriculumCsv(read("data/exam-questions/"+c+"-rhs-practice-drafts.csv"),["rhs_question_id"]));
const records=reconcile(captures,bank),register=json("data/database/database-only-assessment-candidate-register.json");
assert.deepEqual(records,register.records);assert.equal(records.length,1547);assert.equal(new Set(records.map(r=>r.capture_id)).size,1547);
const a=json("qa-output/central-database-only/assessment-owner-report.json");
const placements=new Map();for(const p of a.placements){const k=p.course+":"+p.lesson_id+":"+p.question_id;if(!placements.has(k))placements.set(k,[]);placements.get(k).push(p.placement_id);}
const explicit=new Set(a.occurrences.filter(r=>r.status==="explicit_original_link").map(r=>r.record_id));
const result=records.map(r=>({...r,existing_original_link:explicit.has(r.capture_id),existing_placement_ids:r.prompt_tariff_candidates.flatMap(id=>placements.get(r.course+":"+r.lesson_id+":"+id)||[])}));
const summary={counts:register.counts,uniqueTextTariffWithExistingPlacement:result.filter(r=>r.status==="unique_text_tariff_candidate"&&r.existing_placement_ids.length).length,uniqueTextTariffWithoutExistingPlacement:result.filter(r=>r.status==="unique_text_tariff_candidate"&&!r.existing_placement_ids.length).length,explicitOriginalLinks:explicit.size,releaseChanged:false};
writeFileSync("qa-output/central-database-only/assessment-candidate-report.json",JSON.stringify({summary,records:result},null,2)+"\n");console.log("DATABASE_ONLY_ASSESSMENT_CANDIDATES "+JSON.stringify(summary));
