import assert from "node:assert/strict";
import fs from "node:fs";
import {openAssessmentBank} from "../../assets/rhs-youdo/assessment-bank-adapter.mjs";
import {parseBank} from "../../assets/rhs-youdo/student-answer-pilot.mjs";
const read=p=>fs.readFileSync(p.replace(/^\//,""),"utf8"),data=JSON.parse(read("data/database/assessment-response-variants.json"));
const bank=await openAssessmentBank(data,read),counts={point:0,banded:0,unclassified:0},courses={},held=[];
assert.equal(bank.ids.length,635);
for(const src of data.bank_sources)for(const [id,row] of parseBank(read(src.path))){
 const entry=bank.resolve(id);assert.deepEqual(entry.record,row);counts[entry.kind]++;courses[src.course_id]=(courses[src.course_id]||0)+1;
 if(entry.held||entry.kind==="unclassified"){assert.throws(()=>bank.stages(id),/retain existing/);if(entry.held)held.push(id);}
 else{const stages=bank.stages(id);assert.equal(stages.scheme,row.rhs_verified_marking_rule);assert.ok(stages.responses.length>=1);}
}
assert.deepEqual(courses,{J277:225,H446:410});
assert.deepEqual(counts,{point:386,banded:34,unclassified:215});
assert.deepEqual(held,["RHS-J277-015"]);assert.equal([...bank.alternatives.byQuestion.values()].flat().length,15);
assert.equal(bank.stages("RHS-J277-084").responses.length,4);assert.equal(bank.stages("RHS-H446-014").responses.length,4);
assert.throws(()=>bank.resolve("unknown"),/Unknown/);
console.log(JSON.stringify({courses,counts,held,existingAlternatives:15,canonicalParity:635}));
