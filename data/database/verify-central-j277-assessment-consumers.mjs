import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {projectExistingAssessment} from "./central-j277-assessment-consumers.mjs";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8"),json=p=>JSON.parse(read(p));
const registry=json("data/database/j277-core-preview-register.json");
const master=json("lessons/j277/code-first-master-20261021.json").lessons;
const exit=parseCurriculumCsv(read("data/database/exit_tickets.csv"),["course","lesson_id","status","summary_1","summary_2","summary_3","next_lesson_id","source_path"]).filter(r=>r.course==="J277");
assert.equal(exit.length,164);assert.equal(new Set(exit.map(r=>r.lesson_id)).size,164);
const records=[],exits=[],counts={learn:0,print:0,printMaster:0,sharedWritten:0,sameCodingTask:0,distinctCodingTask:0,retainedCodingFallback:0};
for(const row of exit){
 const n=Number(row.lesson_id),status=row.status;
 assert.ok(["proposed","protected_guided"].includes(status),row.lesson_id+" unknown exit state");
 if(status==="proposed"){
  assert.ok([row.summary_1,row.summary_2,row.summary_3].every(s=>s.trim()),row.lesson_id+" missing proposed summary");
  assert.ok(!row.next_lesson_id||exit.some(r=>r.lesson_id===row.next_lesson_id),row.lesson_id+" unknown next lesson");
 }
 exits.push({id:row.lesson_id,status,source:row.source_path,next:row.next_lesson_id,activation:false});
}
for(const id of Object.keys(registry.placements)){
 const n=Number(id),owner=json("lessons/j277/autumn2-"+id+".json")[id],p=projectExistingAssessment(id,owner,master[id]);
 assert.deepEqual(p.learn.written.pair,owner.e[0]);
 assert.deepEqual(p.print.written.map(w=>w.pair),owner.e.slice(0,3));
 assert.equal(p.learn.code.task,owner.k.q);assert.equal(p.learn.code.starter,owner.k.code);assert.equal(p.learn.code.answer,owner.k.a);
 if(n>=31){counts.learn++;counts[p.sameCodingTask?"sameCodingTask":master[id]?"distinctCodingTask":"retainedCodingFallback"]++;}
 if(n>=21){counts.print++;if(master[id])counts.printMaster++;if(n>=31)counts.sharedWritten++;}
 // Prove the shared authored pair updates Learn and Print, without substituting
 // a bank candidate or changing the independent coding exercise.
 const mutation=structuredClone(owner);mutation.e[0][1]="TEST ONLY: "+mutation.e[0][1];
 const next=projectExistingAssessment(id,mutation,master[id]),expected=structuredClone(p);
 expected.learn.written.pair[1]=mutation.e[0][1];expected.print.written[0].pair[1]=mutation.e[0][1];
 assert.deepEqual(next,expected,id+" shared written answer mutation");
 if(master[id]){
  const altered={...master[id],task:"TEST ONLY: "+master[id].task},change=projectExistingAssessment(id,owner,altered);
  assert.deepEqual(change.learn,p.learn);
  assert.equal(change.print.code.q,altered.task);
 }
 records.push({lesson_id:id,learn:n>=31?p.learn:null,print:n>=21?p.print:null,sameCodingTask:p.sameCodingTask,bankOverride:false});
}
assert.equal(counts.learn,126);assert.equal(counts.print,136);
assert.equal(exits.filter(r=>r.status==="proposed").length,163);
assert.equal(exits.filter(r=>r.status==="protected_guided").length,1);
const report={scope:"existing_independent_assessment_owners",counts,records,exitSummary:{proposed:163,protected:1},exits,activation:false};
mkdirSync("qa-output/central-native",{recursive:true});
writeFileSync("qa-output/central-native/j277-independent-assessment-report.json",JSON.stringify(report,null,2)+"\n");
console.log("J277_INDEPENDENT_ASSESSMENT_SUMMARY "+JSON.stringify({counts,exitSummary:report.exitSummary,activation:false}));
