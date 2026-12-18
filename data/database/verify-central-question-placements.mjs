/* node data/database/verify-central-question-placements.mjs */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createQuestionReadModel,readOriginalLesson070} from "./central-question-read-model.mjs";
import {extractExistingPlacements,createPlacementIndex} from "./central-question-placements.mjs";
export function validatePlacement(model,sources){
 const x=extractExistingPlacements(sources),args={model,lessons:sources.lessons,inventory:sources.inventory,...x},idx=createPlacementIndex(args),all=idx.listPlacements(),inv=idx.listInventory();
 const v=k=>all.filter(l=>l.variant===k);
 const counts=Object.fromEntries([...new Set(all.map(l=>l.variant))].map(k=>[k,v(k).length]));
 for(const [k,n] of Object.entries({earlier_candidate:72,year11_additional:225,point_preview:177,banded_preview:1,student_answer_preview:4,original_lesson_preview:1}))assert.equal(counts[k],n);
 assert.equal(idx.lessonCount,484);assert.equal(inv.length,1847);assert.equal(all.length,480);
 assert.equal(new Set(all.map(l=>l.placement_id)).size,480);
 assert.equal(new Set(idx.listPlacements("J277").map(l=>l.question_id)).size,225);
 assert.equal(new Set([...v("point_preview"),...v("banded_preview")].map(l=>l.question_id)).size,139);
 assert.equal(new Set(v("year11_additional").map(l=>l.lesson_id)).size,62);
 assert.equal(v("year11_additional").filter(l=>l.historical_preview_listed).length,32);
 assert.equal(v("year11_additional").filter(l=>l.controller_eligibility).length,225);
 assert.equal(idx.listFallbacks().length,4);
 for(const [k,n] of Object.entries({explicit_original_link:1,unresolved_inventory_occurrence:1546,outside_exam_question_scope:300}))assert.equal(inv.filter(r=>r.status===k).length,n);
 assert.equal(idx.listPlacements("H446","181").length,3);
 assert.ok(idx.listPlacements("H446","181").some(l=>l.controller_eligibility.excludes_flag==="student-answer=1"));
 assert.ok(all.every(l=>l.release_state==="not_assessed_by_adapter"&&Object.isFrozen(l)&&model.getVersion(l.version_id).version.fingerprint===l.question_fingerprint));
 assert.equal(all.filter(l=>l.state==="candidate").length,297);
 const s=x.links[0];
 for(const [bad,re] of [[{...s,lesson_id:"999"},/reference/],[{...s,question_id:"missing"},/reference/],[{...s,marks:999},/tariff/],[{...s,teacher_approved:true},/approval/],[s,/Duplicate/],[{...s,course_id:"H446"},/reference/]])assert.throws(()=>createPlacementIndex({...args,links:[...x.links,bad]}),re);
 assert.throws(()=>{all[0].marks=999;},TypeError);
 return {lessons:idx.lessonCount,inventory:inv.length,placements:all.length,counts,j277HistoricalPreviewLessons:x.historical.length,j277ControllerLessons:x.allowed.length,j277CandidateUnique:225,h446FeedbackUnique:139,h446AllBankPreviewUnique:new Set(idx.listPlacements("H446").filter(l=>l.variant!=="original_lesson_preview").map(l=>l.question_id)).size,unresolvedInventoryOccurrences:1546,nonExamInventory:300,fallbacks:4,negativeChecks:7};
}
function read(path){const b=readFileSync(new URL("../../"+path,import.meta.url));return {path,sha:createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),text:b.toString("utf8")};}
function linked(path){const s=read(path);return {...s,records:JSON.parse(s.text)};}
const base="data/exam-questions/",inventory=read("data/database/you_do.csv");
const model=createQuestionReadModel({banks:[{...read(base+"j277-rhs-practice-drafts.csv"),course_id:"J277"},{...read(base+"h446-rhs-practice-drafts.csv"),course_id:"H446"}],points:linked(base+"exam-feedback-pilot.json"),bands:linked(base+"banded-response-preview.json"),alternatives:linked(base+"alternative-programming-solutions.json"),originals:[readOriginalLesson070(inventory)]});
console.log(JSON.stringify(validatePlacement(model,{inventory,lessons:read("data/database/lessons.csv"),j277Map:read(base+"j277-youdo-lesson-map.json"),j277Controller:read("assets/j277/year11-bank-preview.js"),h446Controller:read("assets/h446-y13/h446-you-do.js")}),null,2));
