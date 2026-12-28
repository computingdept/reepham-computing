import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {renderHomework} from "../tools/coding_homework/renderer.mjs";
const read=async p=>JSON.parse(await readFile(new URL("../data/database/coding_lab/"+p,import.meta.url),"utf8"));
test("Python selected homework uses existing challenge IDs and language-specific code and links",async()=>{
 const ids=(await read("homework/assignments.json")).slice(0,6).map(a=>a.id);
 const [book]=await renderHomework(read,{selection:ids,language:"python",calendar:{period:"spring1",perWeek:1}});
 assert.equal(book.pages,16);assert.deepEqual(book.assignments.map(a=>a.assignment),ids);
 assert.match(book.html,/Python quick reference/);assert.match(book.html,/lang=python/);
 assert.match(book.html,/for i in range/);assert.match(book.html,/Trace your Python code/);
 assert.doesNotMatch(book.html,/OCR ERL|next i|endif|endwhile/);
 assert.match(book.html,/SYNERGY COMPUTING/);
});
test("All 48 mapped tasks render in Python review batches",async()=>{
 const ids=(await read("homework/assignments.json")).map(a=>a.id);
 for(let i=0;i<ids.length;i+=6){const [book]=await renderHomework(read,{selection:ids.slice(i,i+6),language:"python"});assert.equal(book.pages,16);assert.equal(book.assignments.length,6);}
});
test("Python preview cannot overwrite fixed or release editions",async()=>{
 await assert.rejects(renderHomework(read,{language:"python"}));
});
