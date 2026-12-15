import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import assert from "node:assert/strict";
import {test} from "node:test";
import {loadCodingLab,toJ277LegacyBank,validateCodingLab,createCodingLabReader} from "../data/database/coding_lab/loader.mjs";
const root=new URL("../data/database/coding_lab/",import.meta.url);
const readJSON=async p=>JSON.parse(await readFile(new URL(p,root),"utf8"));
const db=await loadCodingLab(readJSON);
const html=await readFile(fileURLToPath(new URL("../exercise/coding-lab/index.html",import.meta.url)),"utf8");
const match=html.match(/<script\b[^>]*\bid=["']bank["'][^>]*>([\s\S]*?)<\/script>/);
assert.ok(match,"Embedded baseline bank must exist during pilot");
const original=JSON.parse(match[1]);
test("exact legacy bank round trip, including order and optional fields",()=>{
  assert.deepStrictEqual(toJ277LegacyBank(db),original);
  assert.equal(db.challenges.size,515);
  assert.equal(db.implementations.size,515);
  assert.equal(db.manifest.counts.tests,2137);
});
test("reject orphaned implementation, duplicate ID and bad totals",()=>{
  const t=db.tables;
  assert.throws(()=>validateCodingLab(db.manifest,{...t,implementations:[{...t.implementations[0],challenge_id:"missing"},...t.implementations.slice(1)]}),/unknown challenge/);
  assert.throws(()=>validateCodingLab(db.manifest,{...t,challenges:[...t.challenges,t.challenges[0]]}),/duplicate challenge/);
  assert.throws(()=>validateCodingLab({...db.manifest,counts:{...db.manifest.counts,tests:0}},t),/count mismatch/);
});
test("manifest traversal is rejected",async()=>{
  await assert.rejects(loadCodingLab(async p=>p==="manifest.json"?{...db.manifest,tables:{...db.manifest.tables,challenges:["../private.json"]}}:readJSON(p)),/invalid or duplicate table path/);
});
test("browser reader constructs correct URL and rejects HTTP failure",async()=>{
  const reader=createCodingLabReader("https://example.invalid/db/",async url=>({ok:true,json:async()=>url.href}));
  assert.equal(await reader("manifest.json"),"https://example.invalid/db/manifest.json");
  await assert.rejects(createCodingLabReader("https://example.invalid/db/",async()=>({ok:false,status:404}))("manifest.json"),/404/);
});
test("additional implementation can reuse a challenge without modifying J277",()=>{
  const t=db.tables, extra={id:"pilot-csharp",challenge_id:t.challenges[0].id,language_id:"csharp",curriculum_ids:["h446"],paradigm:"object-oriented",framework:null,source_fields:{code:"example only",tests:[]}};
  const v=validateCodingLab({...db.manifest,counts:{...db.manifest.counts,implementations:516}},{...t,implementations:[...t.implementations,extra]});
  assert.deepStrictEqual(toJ277LegacyBank(v),original);
});
