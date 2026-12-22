import fs from "node:fs";import assert from "node:assert/strict";import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
const a=JSON.parse(fs.readFileSync("captured/h446-bank-plain-owner/report.json","utf8")),rows=parseCurriculumCsv(fs.readFileSync("data/exam-questions/h446-rhs-practice-drafts.csv","utf8"),[]),provenance=JSON.parse(fs.readFileSync("data/database/h446-exact-placement-provenance.json","utf8"));
assert.equal(a.eligible.length,12);const placements=a.eligible.map(p=>{const r=rows.find(r=>r.rhs_question_id===p.bankId);assert.ok(r&&p.sha===provenance.authoring_blob_sha[p.lesson]);return {...p,marks:r.marks,ocr_reference:r.ocr_reference,verification:r.rhs_answer_verification_status,draft:r.draft_status,review:r.mark_scheme_review_status};});
assert.equal(new Set(placements.map(p=>p.lesson+":"+p.bankId)).size,12);
fs.writeFileSync("data/database/h446-plain-bank-register.json",JSON.stringify({source_run:51054987515,placements},null,2)+"\n");
