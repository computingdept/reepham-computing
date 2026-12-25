import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadRegisteredCodingLab} from "../data/database/coding_lab/loader.mjs";
const root=new URL("../data/database/coding_lab/",import.meta.url);
const read=async p=>JSON.parse(await readFile(new URL(p,root),"utf8"));
test("Maze Racer loads 17 stable lesson records and matching templates",async()=>{
 const data=await loadRegisteredCodingLab("h446-maze-racer",read);
 assert.equal(data.records.length,17);assert.equal(data.byChallenge.size,17);
 for(let i=0;i<17;i++){const id=String(i+71).padStart(3,"0"),r=data.byChallenge.get("h446-maze-racer-"+id);assert.equal(r.lesson_id,id);const t=await readFile(new URL("../exercise/h446/coding-lab/maze-racer-templates/lesson-"+id+".html",import.meta.url),"utf8");assert.equal(t.split("/*__MAZE_DATA__*/null").length,2);}
});
test("Maze Racer registry rejects altered identity and missing lessons",async()=>{
 await assert.rejects(loadRegisteredCodingLab("h446-maze-racer",async p=>{const v=await read(p);if(p==="manifest.json")v.project_banks["h446-maze-racer"].path="../private.json";return v}),/invalid project registration/);
 await assert.rejects(loadRegisteredCodingLab("h446-maze-racer",async p=>{const v=await read(p);if(p==="maze-racer/index.json")v.lessons.pop();return v}),/lesson count/);
});
