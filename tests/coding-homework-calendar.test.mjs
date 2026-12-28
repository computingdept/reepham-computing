import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {teachingWeeks,scheduleChallenges} from "../tools/coding_homework/calendar.mjs";
import {renderHomework} from "../tools/coding_homework/renderer.mjs";
const read=async p=>JSON.parse(await readFile(new URL("../data/database/coding_lab/"+p,import.meta.url),"utf8"));
test("Synergy teaching weeks exclude breaks and closed days",()=>{
 assert.deepEqual(["spring1","spring2","spring","summer1","summer2","summer"].map(p=>teachingWeeks(p).length),[6,5,11,7,7,14]);
 const days=teachingWeeks("summer").flatMap(w=>w.days);
 for(const day of ["2027-05-03","2027-05-31","2027-06-04","2027-07-01","2027-07-02"])assert.ok(!days.includes(day));
 assert.equal(teachingWeeks("spring")[0].start,"2027-01-06");
 assert.equal(teachingWeeks("spring").at(-1).end,"2027-03-25");
 assert.equal(teachingWeeks("summer","2027-05-07").length,4);
 assert.throws(()=>teachingWeeks("spring","2027-04-01"));
});
test("dated selection maps every challenge to a teaching week",async()=>{
 const ids=(await read("homework/assignments.json")).slice(0,11).map(a=>a.id);
 const calendar={period:"spring",perWeek:1};
 const schedule=scheduleChallenges(ids,calendar);
 assert.equal(schedule.length,11);assert.deepEqual(schedule.flatMap(w=>w.assignments),ids);
 assert.throws(()=>scheduleChallenges(ids.slice(0,10),calendar));
 const [book]=await renderHomework(read,{selection:ids,calendar});
 assert.equal(book.pages,26);assert.equal(book.assignments.length,11);
 assert.match(book.html,/Spring term 2026–2027/);assert.match(book.html,/Week 1 \(6 Jan – 8 Jan\)/);
 assert.match(book.html,/Week 11 \(22 Mar – 25 Mar\)/);
 assert.match(book.html,/TEACHER REVIEW DRAFT/);
});
