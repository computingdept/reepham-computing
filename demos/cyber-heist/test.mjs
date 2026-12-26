import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {eligiblePool,taughtChain} from "./source.mjs";
import {checkGame} from "./game.mjs";
const read=p=>readFileSync(new URL(p,import.meta.url),"utf8");
const rows=parseCurriculumCsv(read("../../data/database/do_now.csv"),[]),lessons=parseCurriculumCsv(read("../../data/database/lessons.csv"),[]);
assert.equal(checkGame(),20);
let checked=0;
for(const [course,id] of [["J277","001"],["H446","001"],["J277","047"],["H446","060"],["J277","096"],["H446","181"],["J277","164"],["H446","320"]]){
 const pool=eligiblePool(rows,lessons,course,id),chain=taughtChain(lessons,course,id);
 assert.equal(new Set(pool.map(q=>q.id)).size,pool.length);
 if(["047","060"].includes(id))assert.equal(new Set(pool.map(q=>q.type)).size,4);
 for(const q of pool){
  assert.equal(q.record.course,course);
  assert.ok(JSON.parse(q.record.source_refs_json).every(ref=>chain.has(ref.slice(1))));
  const good=q.type==="Choice"?q.check(q.options.findIndex(v=>v.trim().toLowerCase()===q.record.answer.trim().toLowerCase())):q.type==="Typed"?q.rule.check(q.rule.expected):q.type==="Ordering"?q.rule.check(q.rule.values):q.rule.check(q.rule.pairs.map(x=>x.value));assert.ok(good,q.id);checked++;
 }
 console.log(course,id,pool.length);
}
console.log("Real-source checks:",checked);
