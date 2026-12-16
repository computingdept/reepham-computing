import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseBank} from "../assets/rhs-youdo/student-answer-pilot.mjs";
import {feedbackFingerprint,selectFeedback,feedbackMarkup,groupModel} from "../assets/rhs-youdo/exam-feedback-preview.mjs";
const load=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const bank=new Map(["j277","h446"].flatMap(c=>[...parseBank(load("data/exam-questions/"+c+"-rhs-practice-drafts.csv"))]));
const config=JSON.parse(load("data/exam-questions/exam-feedback-pilot.json"));
test("all 635 records and 490 classifications; fingerprints valid",()=>{
 assert.equal(bank.size,635);
 const rows=[...bank.values()].filter(r=>r.feedback_relevance_status!=="not_applicable");
 assert.equal(rows.length,490);
 for(const r of rows)assert.equal(feedbackFingerprint(r),r.feedback_review_fingerprint,r.rhs_question_id);
});
test("all explicit tick groups remain valid and legacy duplicate notes are removed",()=>{
 for(const [id,c] of Object.entries(config)){
  assert.equal(c.feedback_review,undefined,id);
  const r=bank.get(id),m=groupModel(r,c);
  assert.equal(m.groups.filter(g=>g.credited).length,Number(r.marks),id);
  assert.equal((feedbackMarkup(r,c).match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);
 }
});
test("PIN retains OCR feedback; ROM shows adapted RHS technique only",()=>{
 const pin=bank.get("RHS-J277-214"),rom=bank.get("RHS-H446-090");
 assert.equal(selectFeedback(pin).status,"ocr_observation_verified");
 assert.match(feedbackMarkup(pin,config[pin.rhs_question_id]),/OCR examiner feedback/);
 const markup=feedbackMarkup(rom,config[rom.rhs_question_id]);
 assert.match(markup,/RHS exam technique/);
 assert.doesNotMatch(markup,/OCR examiner feedback/);
});
test("stale or suppressed feedback fails closed without removing model marks",()=>{
 const pin=bank.get("RHS-J277-214");
 for(const field of ["marks","rhs_question_text","model_student_answer","rhs_verified_marking_rule","rhs_examiner_insight","common_misconceptions","examiner_report_location","rhs_exam_technique"]){
  assert.equal(selectFeedback({...pin,[field]:pin[field]+" changed"}),null,field);
 }
 const stale={...pin,rhs_examiner_insight:"Changed"};
 assert.equal(selectFeedback(stale),null);
 assert.equal((feedbackMarkup(stale,config[pin.rhs_question_id]).match(/class="rhs-award-tick"/g)||[]).length,6);
 for(const r of bank.values())if(["not_applicable","suppressed_not_useful","teacher_only_source_note"].includes(r.feedback_relevance_status))assert.equal(selectFeedback(r),null,r.rhs_question_id);
});

test("one tick above each explicit keyword; credited anchors and model text unchanged",()=>{
 for(const [id,c] of Object.entries(config)){
  const r=bank.get(id),m=groupModel(r,c),html=feedbackMarkup(r,c);
  for(const g of m.groups){assert.equal(m.answer.slice(g.tickPos,g.tickEnd),g.target,id);assert.ok(g.tickPos>=g.pos&&g.tickEnd<=g.end,id);}
  assert.equal((html.match(/class="rhs-mark-target"/g)||[]).length,Number(r.marks),id);
  assert.doesNotMatch(html,/rhs-feedback-code-marks/);
 }
});

test("new Year 11 annotation batch preserves awarded mark counts without unconfirmed source notes",()=>{
 for(const id of ["RHS-J277-118","RHS-J277-133","RHS-J277-135","RHS-J277-141","RHS-J277-142","RHS-J277-143","RHS-J277-026","RHS-J277-027","RHS-J277-028","RHS-J277-029","RHS-J277-077","RHS-J277-058","RHS-J277-059","RHS-J277-005","RHS-J277-061","RHS-J277-022","RHS-J277-023","RHS-J277-071","RHS-J277-019","RHS-J277-024"]){
  const r=bank.get(id),c=config[id],html=feedbackMarkup(r,c,{includeFeedback:false});
  assert.equal(r.visual_status,"not_required",id);
  assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);
  assert.doesNotMatch(html,/rhs-feedback-notes/);
 }
});

test("second J277 annotation batch preserves grouped credits and hides unconfirmed source notes",()=>{
 for(const id of ["RHS-J277-110","RHS-J277-114","RHS-J277-132","RHS-J277-148","RHS-J277-149","RHS-J277-150","RHS-J277-156","RHS-J277-160","RHS-J277-167","RHS-J277-168","RHS-J277-205","RHS-J277-207","RHS-J277-208","RHS-J277-025","RHS-J277-032","RHS-J277-037","RHS-J277-042","RHS-J277-041","RHS-J277-096","RHS-J277-097","RHS-J277-094","RHS-J277-095","RHS-J277-052","RHS-J277-053"]){
  const r=bank.get(id),c=config[id],html=feedbackMarkup(r,c,{includeFeedback:false});
  assert.equal(r.visual_status,"not_required",id);
  assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);
  assert.doesNotMatch(html,/rhs-feedback-notes/);
 }
});

test("file handling, validation and debugging annotations preserve grouped marks",()=>{
 for(const id of ["RHS-J277-100","RHS-J277-103","RHS-J277-104","RHS-J277-113","RHS-J277-152","RHS-J277-159","RHS-J277-164","RHS-J277-209","RHS-J277-050","RHS-J277-043","RHS-J277-092","RHS-J277-093"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});

test("CPU, embedded systems and programming annotations preserve grouped marks",()=>{
 for(const id of ["RHS-J277-108","RHS-J277-137","RHS-J277-139","RHS-J277-140","RHS-J277-210","RHS-J277-220","RHS-J277-221","RHS-J277-224","RHS-J277-085","RHS-J277-046","RHS-J277-090","RHS-J277-031"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});

test("networking and programming terminology annotations preserve grouped marks",()=>{
 for(const id of ["RHS-J277-109","RHS-J277-111","RHS-J277-126","RHS-J277-127","RHS-J277-151","RHS-J277-179","RHS-J277-180","RHS-J277-185","RHS-J277-199","RHS-J277-200","RHS-J277-038","RHS-J277-064","RHS-J277-080","RHS-J277-081","RHS-J277-012","RHS-J277-011","RHS-J277-014","RHS-J277-063","RHS-J277-008","RHS-J277-009","RHS-J277-065","RHS-J277-066","RHS-J277-075","RHS-J277-013"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});


test("security, utilities, translator and IDE annotations preserve marks",()=>{
 for(const id of ["RHS-J277-157","RHS-J277-158","RHS-J277-176","RHS-J277-177","RHS-J277-204","RHS-J277-016","RHS-J277-017","RHS-J277-045","RHS-J277-079"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});


test("representation, compression, licensing and network annotations preserve marks",()=>{
 for(const id of ["RHS-J277-119","RHS-J277-121","RHS-J277-122","RHS-J277-123","RHS-J277-124","RHS-J277-131","RHS-J277-134","RHS-J277-034","RHS-J277-035","RHS-J277-056","RHS-J277-070","RHS-J277-072","RHS-J277-073","RHS-J277-076","RHS-J277-082","RHS-J277-083","RHS-J277-087","RHS-J277-088","RHS-J277-089"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});


test("remaining standard J277 answers preserve mark counts and code anchors",()=>{
 for(const id of ["RHS-J277-106","RHS-J277-146","RHS-J277-147","RHS-J277-170","RHS-J277-171","RHS-J277-173","RHS-J277-174","RHS-J277-181","RHS-J277-182","RHS-J277-184","RHS-J277-187","RHS-J277-188","RHS-J277-189","RHS-J277-192","RHS-J277-193","RHS-J277-195","RHS-J277-198","RHS-J277-202","RHS-J277-203","RHS-J277-215","RHS-J277-216","RHS-J277-223","RHS-J277-004","RHS-J277-006","RHS-J277-067"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});


test("H446 processor, OS and representation annotations preserve marks",()=>{
 for(const id of ["RHS-H446-001","RHS-H446-002","RHS-H446-003","RHS-H446-005","RHS-H446-006","RHS-H446-007","RHS-H446-008","RHS-H446-009","RHS-H446-010","RHS-H446-012","RHS-H446-013","RHS-H446-015","RHS-H446-016","RHS-H446-017","RHS-H446-018","RHS-H446-021"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});


test("H446 algorithms, software, databases and data structure annotations preserve marks",()=>{
 for(const id of ["RHS-H446-026","RHS-H446-029","RHS-H446-031","RHS-H446-032","RHS-H446-039","RHS-H446-040","RHS-H446-042","RHS-H446-043","RHS-H446-047","RHS-H446-049","RHS-H446-051","RHS-H446-052","RHS-H446-060","RHS-H446-062","RHS-H446-063","RHS-H446-064","RHS-H446-065","RHS-H446-068","RHS-H446-070","RHS-H446-076","RHS-H446-077","RHS-H446-080","RHS-H446-081"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});


test("H446 hardware, networking, OOP and data protection annotations preserve marks",()=>{
 for(const id of ["RHS-H446-100","RHS-H446-106","RHS-H446-107","RHS-H446-108","RHS-H446-111","RHS-H446-112","RHS-H446-117","RHS-H446-118","RHS-H446-119","RHS-H446-084","RHS-H446-085","RHS-H446-086","RHS-H446-087","RHS-H446-088","RHS-H446-089","RHS-H446-091","RHS-H446-095","RHS-H446-096","RHS-H446-097","RHS-H446-098","RHS-H446-099"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
 const r=bank.get("RHS-H446-117"),m=groupModel(r,config[r.rhs_question_id]);assert.equal(m.groups.filter(g=>g.credited).length,5);assert.equal(m.groups.find(g=>g.label==="All four instance attributes").anchor.split("\n").length,4);assert.equal(m.groups.find(g=>g.label==="All four corresponding assignments").anchor.split("\n").length,4);
});


test("H446 data structures, complexity, computational thinking and software annotations preserve marks",()=>{
 for(const id of ["RHS-H446-120","RHS-H446-122","RHS-H446-126","RHS-H446-130","RHS-H446-131","RHS-H446-134","RHS-H446-135","RHS-H446-137","RHS-H446-138","RHS-H446-139","RHS-H446-140","RHS-H446-141","RHS-H446-142","RHS-H446-143","RHS-H446-147","RHS-H446-148","RHS-H446-149","RHS-H446-151","RHS-H446-154","RHS-H446-160","RHS-H446-161","RHS-H446-162","RHS-H446-165","RHS-H446-166"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});


test("H446 networking, OS, representation and data structure annotations preserve marks",()=>{
 for(const id of ["RHS-H446-167","RHS-H446-168","RHS-H446-169","RHS-H446-170","RHS-H446-171","RHS-H446-177","RHS-H446-179","RHS-H446-180","RHS-H446-181","RHS-H446-182","RHS-H446-183","RHS-H446-184","RHS-H446-185","RHS-H446-188","RHS-H446-189","RHS-H446-190","RHS-H446-191","RHS-H446-196","RHS-H446-198","RHS-H446-200","RHS-H446-206"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});


test("H446 trees, algorithms, OOP and processor annotations preserve marks",()=>{
 for(const id of ["RHS-H446-208","RHS-H446-209","RHS-H446-211","RHS-H446-219","RHS-H446-220","RHS-H446-221","RHS-H446-222","RHS-H446-223","RHS-H446-224","RHS-H446-228","RHS-H446-229","RHS-H446-230","RHS-H446-231","RHS-H446-233","RHS-H446-234","RHS-H446-235","RHS-H446-236","RHS-H446-239","RHS-H446-242","RHS-H446-244","RHS-H446-245","RHS-H446-246","RHS-H446-249","RHS-H446-250","RHS-H446-251","RHS-H446-252"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});


test("H446 transaction, representation, translation and scheduling annotations preserve marks",()=>{
 for(const id of ["RHS-H446-253","RHS-H446-260","RHS-H446-261","RHS-H446-262","RHS-H446-263","RHS-H446-264","RHS-H446-265","RHS-H446-266","RHS-H446-267","RHS-H446-270","RHS-H446-271","RHS-H446-276","RHS-H446-277","RHS-H446-278","RHS-H446-279","RHS-H446-280","RHS-H446-282","RHS-H446-284","RHS-H446-285","RHS-H446-287","RHS-H446-288","RHS-H446-289","RHS-H446-291"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});


test("H446 search, scope, abstraction, recursion and queue annotations preserve marks",()=>{
 for(const id of ["RHS-H446-292","RHS-H446-293","RHS-H446-295","RHS-H446-297","RHS-H446-298","RHS-H446-299","RHS-H446-304","RHS-H446-308","RHS-H446-309","RHS-H446-310","RHS-H446-311","RHS-H446-312","RHS-H446-313","RHS-H446-316","RHS-H446-317","RHS-H446-319","RHS-H446-320","RHS-H446-321","RHS-H446-323","RHS-H446-324","RHS-H446-326","RHS-H446-328","RHS-H446-334"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});


test("H446 processor, web, search and OOP annotations preserve marks",()=>{
 for(const id of ["RHS-H446-336","RHS-H446-337","RHS-H446-338","RHS-H446-339","RHS-H446-345","RHS-H446-346","RHS-H446-350","RHS-H446-353","RHS-H446-354","RHS-H446-355","RHS-H446-356","RHS-H446-357","RHS-H446-360","RHS-H446-364","RHS-H446-365","RHS-H446-373","RHS-H446-375","RHS-H446-377","RHS-H446-378"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});


test("Final H446 standard question batch preserves marks",()=>{
 for(const id of ["RHS-H446-379","RHS-H446-385","RHS-H446-387","RHS-H446-388","RHS-H446-389","RHS-H446-392","RHS-H446-398","RHS-H446-402","RHS-H446-405","RHS-H446-406"]){const r=bank.get(id),html=feedbackMarkup(r,config[id],{includeFeedback:false});assert.equal(r.visual_status,"not_required",id);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);}
});


import {unannotatedModelMarkup} from "../assets/rhs-youdo/unannotated-model-answer.mjs";
test("every bank question has a model answer and all unannotated answers have a safe plain reveal",()=>{
 assert.equal(bank.size,635);
 for(const [id,r] of bank){assert.ok(r.model_student_answer.trim(),id);if(config[id])continue;const html=unannotatedModelMarkup(r);assert.match(html,/rhs-unannotated-model/,id);assert.doesNotMatch(html,/rhs-award-tick|rhs-teacher-tick|rhs-feedback-notes/,id);}
 const html=unannotatedModelMarkup(bank.get("RHS-H446-351"));assert.match(html,/&lt;a href=/);assert.doesNotMatch(html,/<a href=/);assert.match(html,/rhs-unannotated-code/);
 assert.match(unannotatedModelMarkup(bank.get("RHS-J277-015")),/rhs-unannotated-ink/);
});
