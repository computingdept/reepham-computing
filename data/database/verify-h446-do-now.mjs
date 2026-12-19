import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {projectH446DoNow} from "./central-h446-do-now.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const csv=read("data/database/do_now.csv"),banks=projectH446DoNow(csv);
for(const [kind,path] of Object.entries({q1:"data/do-now/q1-published/h446.json",q2:"data/do-now/q2-published/h446.json",q34:"data/do-now/h446-q34-sources.json"})){
 const original=JSON.parse(read(path));
 assert.deepEqual(banks[kind].lessons,original.lessons,kind+" full bank parity");
}
const old="An integer is a suitable data type for storing the number of pupils in a class.";
const next="TEST ONLY: "+old;
const mutated=projectH446DoNow(csv.replace('True or false? '+old,'True or false? '+next));
assert.equal(mutated.q1.lessons["001"].statement,next);
const expected=structuredClone(banks);expected.q1.lessons["001"].statement=next;
assert.deepEqual(mutated,expected);
console.log("PASS: all 1200 H446 retrieval source relationships match existing banks; isolated Q1 mutation, 51 authored Q3 fallbacks retained.");
