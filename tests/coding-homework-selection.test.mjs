import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {renderHomework} from "../tools/coding_homework/renderer.mjs";
const read=async p=>JSON.parse(await readFile(new URL("../data/database/coding_lab/"+p,import.meta.url),"utf8"));
test("selected homework retains facing pairs, review markings and dynamic pagination",async()=>{
 const ids=["j277-y10-six-week-coding-w1-t1","j277-y11-six-week-coding-w1-t2"];
 const [book,...other]=await renderHomework(read,{selection:ids});
 assert.equal(other.length,0);assert.equal(book.year,null);assert.equal(book.pages,8);assert.doesNotMatch(book.html,/Year (10|11)|YEAR (10|11)/);
 assert.deepEqual(book.assignments.map(a=>a.assignment),ids);assert.deepEqual(book.assignments.map(a=>[a.design,a.code]),[[4,5],[6,7]]);
 assert.equal((book.html.match(/<section class="page"/g)||[]).length,8);assert.match(book.html,/8 \/ 8/);assert.match(book.html,/TEACHER REVIEW DRAFT/);assert.doesNotMatch(book.html,/data-assignment="j277-y10-six-week-coding-w1-t2"/);
});
test("reject invalid or empty homework selections",async()=>{await assert.rejects(renderHomework(read,{selection:[]}));await assert.rejects(renderHomework(read,{selection:["unknown"]}));});
