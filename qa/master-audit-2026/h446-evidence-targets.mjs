import assert from "node:assert/strict";
import fs from "node:fs";
import {groupModel,feedbackMarkup} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
const data=JSON.parse(fs.readFileSync("data/database/original-model-answer-candidates.json","utf8")).records;
const expected={
  "H446-071-YD-02": [
    "4 cycles",
    "one cycle each",
    "4 + 6 − 1 = 9 cycles",
    "6 × 4",
    "24 cycles",
    "equal one-cycle stages and no delays"
  ],
  "H446-038-YD-01": [
    "common attributes and methods",
    "individual instance of that class with its own attribute values",
    "reuse one class definition instead of defining the same structure separately"
  ],
  "H446-055-YD-03": [
    "changing a fixed number of links, rather than shifting later elements",
    "requires traversal"
  ],
  "H446-064-YD-01": [
    "7 + 4 = 11 seconds",
    "max(7, 4) = 7 seconds"
  ],
  "H446-070-YD-02": [
    "15 seconds",
    "processing rate stays constant"
  ],
  "H446-070-YD-03": [
    "950 − 600 = 350 ms",
    "compete for shared CPU or network resources",
    "range of representative user loads",
    "revise the model or its assumptions"
  ],
  "H446-054-YD-01": [
    "8 → 2",
    "14 → 2",
    "19 → 1",
    "8 and 14 collide"
  ],
  "H446-052-YD-01": [
    "9 < 14, go left",
    "9 > 7, go right",
    "right child of 7"
  ],
  "H446-155-YD-02": [
    "0.40 ÷ 2 = 0.20",
    "rank is shared",
    "outgoing links",
    "0.40 ÷ 4 = 0.10"
  ],
  "H446-242-YD-02": [
    "4 + 6 + 2 = 12 seconds",
    "max(4, 6) + 2 = 8 seconds",
    "wait for both results"
  ],
  "H446-244-YD-02": [
    "150 requests per second",
    "the database",
    "every request must pass through it and it has the lowest capacity"
  ]
};
for(const [id,targets] of Object.entries(expected)){
 const m=data.find(x=>x.record_id===id),g=groupModel(m.record,m.config);
 assert.deepEqual(g.groups.map(x=>x.target),targets);
 assert.equal(g.groups.length,Number(m.record.marks));
 for(const x of g.groups)assert.equal(g.answer.slice(x.tickPos,x.tickEnd),x.target);
 assert.equal((feedbackMarkup(m.record,m.config).match(/class="rhs-award-tick"/g)||[]).length,targets.length);
}
const pipe=groupModel(data.find(x=>x.record_id==="H446-071-YD-02").record,data.find(x=>x.record_id==="H446-071-YD-02").config);
assert.ok(pipe.groups.every(x=>x.tickPos>x.pos),"Pipelining ticks must target evidence rather than sentence starts");
console.log("Exact semantic tick targets checked for "+Object.keys(expected).length+" questions");
