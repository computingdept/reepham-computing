/* Test the existing live summary selector; proposed exit rows are not
 * a second content owner and must never replace the original fallback. */
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {buildDatabase,summaryData,eligibleLesson} from "../../assets/h446-lesson/exit-summary.js";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const [lessons,objectives,vocabulary,exit]=["lessons","objectives","vocabulary","exit_tickets"].map(n=>read("data/database/"+n+".csv"));
const db=buildDatabase(lessons,objectives,vocabulary);
const records=parseCurriculumCsv(exit,["course","lesson_id","status","summary_1","summary_2","summary_3","next_lesson_id","next_preview_override"]).filter(r=>r.course==="J277");
assert.equal(records.length,164);
const normalize=s=>s.trim().replace(/[;.]+$/,"").toLowerCase();
const ordinaryDoc={title:"Classroom lesson",body:{classList:{contains:()=>false}},getElementById:()=>({dataset:{}}),querySelector:()=>null};
const report=[];
for(const row of records){
 const id=row.lesson_id,key="J277:"+id,lesson=db.lessons.get(key),data=summaryData(db,"J277",id);
 assert.ok(lesson,id+" missing lesson identity");
 const eligible=eligibleLesson("J277",id,ordinaryDoc);
 if(data){
  assert.deepEqual(data.objectives.map(normalize),(db.objectives.get(key)||[]).map(o=>normalize(o.objective_text)));
  assert.deepEqual(data.vocabulary,(db.vocabulary.get(key)||[]).map(v=>v.term));
  if(data.preview){
   const next=db.lessons.get("J277:"+lesson.next_taught_lesson_id);
   assert.equal(next.year_group,lesson.year_group);
   assert.equal(next.previous_taught_lesson_id,id);
   assert.equal(data.preview.title,next.hub_title.trim());
  }
 }
 const proposed=[row.summary_1,row.summary_2,row.summary_3].filter(Boolean);
 report.push({lesson_id:id,proposedStatus:row.status,staticProtection:!eligible,sourceAvailable:!!data,exactProposedMatch:!!data&&JSON.stringify(proposed.map(normalize))===JSON.stringify(data.objectives.map(normalize)),proposedNext:row.next_lesson_id,actualNext:data?.preview?lesson.next_taught_lesson_id:null,owner:"objectives.csv;vocabulary.csv;lessons.csv",runtimeEligibility:"existing DOM checks retained"});
}
assert.equal(report.filter(r=>r.staticProtection).length,9);
assert.equal(summaryData(db,"J277","095").preview,null);
assert.equal(summaryData(db,"J277","164").preview,null);
assert.equal(eligibleLesson("J277","113",ordinaryDoc),false);
const rowPrefix='"J277","032","1","',old="Explain how firewalls and anti-malware software protect systems.",next="TEST ONLY: "+old;
assert.ok(objectives.includes(rowPrefix+old+'"'));
const mutated=buildDatabase(lessons,objectives.replace(rowPrefix+old+'"',rowPrefix+next+'"'),vocabulary);
let changed=[];
for(const [key] of db.lessons){
 const [course,id]=key.split(":");
 if(JSON.stringify(summaryData(db,course,id))!==JSON.stringify(summaryData(mutated,course,id)))changed.push(key);
}
assert.deepEqual(changed.sort(),["J277:031","J277:032"]);
assert.equal(summaryData(mutated,"J277","032").objectives[0],next);
assert.equal(summaryData(mutated,"J277","031").preview.detail,next);
const counts={records:164,staticProtected:report.filter(r=>r.staticProtection).length,sourceAvailable:report.filter(r=>r.sourceAvailable).length,proposedExact:report.filter(r=>r.exactProposedMatch).length,nextDifferences:report.filter(r=>(r.proposedNext||null)!==r.actualNext).length};
mkdirSync("qa-output/central-native",{recursive:true});
writeFileSync("qa-output/central-native/j277-exit-owner-report.json",JSON.stringify({counts,records:report,changed,activation:false},null,2)+"\n");
console.log("J277_EXIT_OWNER_SUMMARY "+JSON.stringify({counts,changed,activation:false}));
