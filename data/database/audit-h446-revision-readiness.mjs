import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {createHash} from "node:crypto";
import {inflateSync} from "node:zlib";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
import {createQuestionReadModel,readApprovedOriginals} from "./central-question-read-model.mjs";
import {extractExistingPlacements,createPlacementIndex} from "./central-question-placements.mjs";
const db="data/database/",base="data/exam-questions/";
const read=p=>readFileSync(p,"utf8"), json=p=>JSON.parse(read(p));
const src=path=>{const b=readFileSync(path);return {path,text:b.toString("utf8"),sha:createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")};};
const linked=path=>({...src(path),records:json(path)});
const rows=t=>parseCurriculumCsv(read(db+t+".csv"),["course"]).filter(r=>r.course==="H446");
const count=(list,key)=>Object.fromEntries([...new Set(list.map(x=>x[key]||"(blank)"))].sort().map(k=>[k,list.filter(x=>(x[key]||"(blank)")===k).length]));
const lessons=rows("lessons"),taught=lessons.filter(l=>Number(l.lesson_id)<=300),ids=new Set(lessons.map(l=>l.lesson_id));
assert.equal(lessons.length,320);assert.equal(taught.length,300);assert.equal(ids.size,320);
const tables=Object.fromEntries(["objectives","vocabulary","new_learning","do_now","i_do","we_do","you_do","exit_tickets","visual_assets","catchup"].map(t=>[t,rows(t)]));
const prov=json(db+"h446-exact-placement-provenance.json"),reg=JSON.parse(inflateSync(readFileSync(db+"h446-exact-placement-register.deflate")).toString("utf8"));
const phases=["objectives","vocabulary","new_learning","i_do","we_do"];
const registered=Object.fromEntries(phases.map((p,i)=>[p,Object.values(reg).reduce((n,v)=>n+v[i].length,0)]));
assert.deepEqual(Object.values(registered),[879,1101,830,358,356]);
assert.equal(Object.keys(reg).length,298);
const defects=[];
for(const [t,rs] of Object.entries(tables))for(const r of rs)if(!ids.has(r.lesson_id))defects.push({table:t,id:r.lesson_id,issue:"orphan_lesson"});
for(const [id,sha] of Object.entries(prov.authoring_blob_sha))if(src("lessons/h446/lesson-"+id+"/index.html").sha!==sha)defects.push({lesson:id,issue:"authoring_identity_changed"});
const inventory=src(db+"you_do.csv");
const model=createQuestionReadModel({banks:[{...src(base+"j277-rhs-practice-drafts.csv"),course_id:"J277"},{...src(base+"h446-rhs-practice-drafts.csv"),course_id:"H446"}],points:linked(base+"exam-feedback-pilot.json"),bands:linked(base+"banded-response-preview.json"),alternatives:linked(base+"alternative-programming-solutions.json"),originals:readApprovedOriginals(inventory)});
const sources={inventory,lessons:src(db+"lessons.csv"),j277Map:src(base+"j277-youdo-lesson-map.json"),j277Controller:src("assets/j277/year11-bank-preview.js"),h446Controller:src("assets/h446-y13/h446-you-do.js")};
const idx=createPlacementIndex({model,...sources,...extractExistingPlacements(sources)});
const bank=model.listQuestions("H446").filter(e=>e.question.origin_kind==="rhs_practice");
assert.equal(bank.length,410);
const bankTypes=count(bank.map(e=>({type:e.marking_scheme.scheme_type})),"type");
const placement=idx.listPlacements("H446"),occurrences=idx.listInventory().filter(r=>r.course_id==="H446");
const worklist=taught.map(l=>{
 const id=l.lesson_id, per=Object.fromEntries(Object.entries(tables).map(([t,rs])=>[t,rs.filter(r=>r.lesson_id===id)]));
 const counts=Object.fromEntries(Object.entries(per).map(([t,rs])=>[t,rs.length]));
 const registered_here=Object.fromEntries(phases.map((p,i)=>[p,reg[id]?.[i]?.length||0]));
 const doNowRefs=per.catchup.flatMap(r=>(r.preview_question_refs||"").split(";").filter(Boolean));
 const existing=idx.listPlacements("H446",id);
 const issues=[];
 for(const p of phases)if(registered_here[p]<counts[p])issues.push(p+":unregistered_or_nonplain_records");
 if(!reg[id])issues.push("protected_or_nonstandard_route");
 if(counts.do_now!==4)issues.push("retrieval_count");
 if(counts.exit_tickets!==1)issues.push("exit_ticket_count");
 for(const p of ["objectives","vocabulary","new_learning"])if(!counts[p])issues.push(p+":no_captured_rows");
 const exam=occurrences.filter(r=>r.lesson_id===id&&r.record_type==="exam_question");
 return {lesson_id:id,title:l.hub_title,route_status:l.route_status,counts,registered_here,catchup_registered_retrieval:doNowRefs.length,assessment_existing_preview_refs:existing.length,assessment_distinct_preview_ids:[...new Set(existing.map(x=>x.question_id))],assessment_capture_status:count(exam,"status"),issues};
});
const summary={
 scope:{inventory_lessons:lessons.length,taught_lessons:taught.length,registered_ordinary_routes:Object.keys(reg).length,other_routes:lessons.length-taught.length},
 stored:Object.fromEntries(Object.entries(tables).map(([t,rs])=>[t,{records:rs.length,taught_records:rs.filter(r=>Number(r.lesson_id)<=300).length,lessons:new Set(rs.map(r=>r.lesson_id)).size}])),
 core_registered:registered,
 core_difference_note:"Counts compare captured rows and registered plain-text placements, not equivalent semantic units; do not treat all differences as missing content.",
 core_unregistered_count_difference:Object.fromEntries(phases.map(p=>[p,tables[p].length-registered[p]])),
 do_now:{records:tables.do_now.length,formats:count(tables.do_now,"format"),structured_payloads:tables.do_now.filter(r=>r.source_record_json).length,catchup_registered_refs:worklist.reduce((n,r)=>n+r.catchup_registered_retrieval,0)},
 assessments:{bank_questions:bank.length,primary_answers:bank.filter(e=>e.answers.some(a=>a.role==="primary"&&String(a.content||"").trim())).length,marking_types:bankTypes,existing_preview_placements:placement.length,distinct_preview_question_ids:new Set(placement.map(x=>x.question_id)).size,captured_occurrences:count(occurrences,"status"),placement_variants:count(placement,"variant")},
 visuals:{occurrences:tables.visual_assets.length,source_kind:count(tables.visual_assets,"source_kind"),asset_type:count(tables.visual_assets,"asset_type"),linked_paths:tables.visual_assets.filter(r=>r.linked_asset).length},
 exit_tickets:{records:tables.exit_tickets.length,status:count(tables.exit_tickets,"status"),complete_summary:tables.exit_tickets.filter(r=>r.summary_1&&r.summary_2&&r.summary_3).length},
 issue_counts:count(worklist.flatMap(r=>r.issues.map(issue=>({issue}))),"issue"),
 defects,
 release_note:"Read-only inventory audit. Registered placements are not whole-course browser parity; original authored content remains. No automatic publication, no revision guide generation, no assertion of semantic equivalence."
};
mkdirSync("qa-output/h446-revision-readiness",{recursive:true});
writeFileSync("qa-output/h446-revision-readiness/summary.json",JSON.stringify(summary,null,2)+"\n");
writeFileSync("qa-output/h446-revision-readiness/worklist.json",JSON.stringify(worklist,null,2)+"\n");
console.log("H446_DATABASE_COVERAGE "+JSON.stringify(summary));
assert.equal(defects.length,0);
