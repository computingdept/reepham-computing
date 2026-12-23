import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCodingLab,loadRegisteredCodingLab,loadSpecialistCodingLab,toJ277LegacyBank} from "../data/database/coding_lab/loader.mjs";
import {loadCodingLabCatalogue,getCodingLabReference} from "../data/database/coding_lab/catalogue.mjs";
const root=new URL("../data/database/coding_lab/",import.meta.url);
const read=async p=>JSON.parse(await readFile(new URL(p,root),"utf8"));
const catalogue=await loadCodingLabCatalogue(read);
test("all six registered banks have stable unique challenge IDs",()=>{
 assert.equal(catalogue.rows.length,761);
 assert.equal(catalogue.byChallenge.size,761);
 assert.equal(catalogue.byImplementation.size,635);
 assert.deepEqual(Object.fromEntries([...catalogue.byBank].map(([id,rows])=>[id,rows.length])),{"j277-programming":515,"h446-csharp":120,"h446-sql":40,"h446-lmc":40,"h446-web":16,"j277-sql":30});
 assert.equal(catalogue.rows.filter(r=>r.variants.some(v=>v.language_ids.includes("python"))).length,515);
 assert.equal(catalogue.rows.reduce((n,r)=>n+r.variants.length,0),1276);
});
test("GCSE SQL native data preserved",async()=>{
 assert.deepEqual(await loadRegisteredCodingLab("j277-sql",read),await read("sql/pilot.json"));
 assert.deepEqual(await loadRegisteredCodingLab("j277-sql",read),await loadSpecialistCodingLab("j277-sql",read));
});
test("core banks preserve validated data and identities",async()=>{
 const j=await loadRegisteredCodingLab("j277-programming",read),h=await loadRegisteredCodingLab("h446-csharp",read);
 assert.deepEqual(toJ277LegacyBank(j),toJ277LegacyBank(await loadCodingLab(read)));
 const original=await read("h446-pilot.json");
 assert.deepEqual(h.tables.challenges,original.challenges);
 assert.deepEqual(h.tables.implementations,original.implementations);
});
test("existing homework references resolve unchanged",async()=>{
 const homework=await read("homework/assignments.json");assert.equal(homework.length,48);
 for(const a of homework){
  assert.equal(getCodingLabReference(catalogue,a.challenge_id,"ocr-erl").implementation_id,a.implementation_id);
  assert.equal(catalogue.byImplementation.get(a.implementation_id).challenge.challenge_id,a.challenge_id);
 }
});
test("language variants and mixed Web parts preserve their identities",()=>{
 assert.deepEqual(getCodingLabReference(catalogue,"j277-30","python"),{bank_id:"j277-programming",curriculum_id:"j277",challenge_id:"j277-30",language_id:"python"});
 assert.equal(getCodingLabReference(catalogue,"h446-pilot-001","csharp").implementation_id,"h446-pilot-001-csharp");
 assert.equal(getCodingLabReference(catalogue,"WEB13","javascript").bank_id,"h446-web");
 assert.deepEqual(catalogue.byChallenge.get("WEB13").part_ids,["WEB13-a","WEB13-b","WEB13-c"]);
 assert.throws(()=>getCodingLabReference(catalogue,"WEB09","html"),/unknown or ambiguous language/);
 assert.throws(()=>getCodingLabReference(catalogue,"missing","sql"),/unknown challenge/);
});
test("registry counts and native references fail closed",async()=>{
 await assert.rejects(loadRegisteredCodingLab("h446-csharp",async p=>{const v=await read(p);if(p==="manifest.json")v.core_banks["h446-csharp"].counts.challenges=119;return v}),/count mismatch/);
 await assert.rejects(loadRegisteredCodingLab("j277-sql",async p=>{const v=await read(p);if(p==="sql/pilot.json")v.tasks[0].dataset="missing";return v}),/unknown dataset/);
 await assert.rejects(loadRegisteredCodingLab("missing",read),/unknown bank/);
});
test("Python variant integrity is checked against actual records",async()=>{
 const m=await read("manifest.json"),file=m.optional_implementations.python.files[0];
 await assert.rejects(loadCodingLabCatalogue(async p=>{const v=await read(p);if(p===file)v[0].challenge_id="missing";return v}),/invalid Python variant/);
});
