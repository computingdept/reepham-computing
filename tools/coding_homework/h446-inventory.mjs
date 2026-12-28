// Read-only H446 paper homework readiness inventory. Never alters source banks or J277.
import {readFile} from "node:fs/promises";
const read=async p=>JSON.parse(await readFile(new URL("../../data/database/coding_lab/"+p,import.meta.url),"utf8"));
const [manifest,bank,erl]=await Promise.all(["manifest.json","h446-pilot.json","h446-ocr-erl-pilot.json"].map(read));
const challenges=new Map(bank.challenges.map(c=>[c.id,c]));
const lines=text=>typeof text==="string"?text.split("\n").filter(l=>l.trim()).length:0;
const records=bank.implementations.map(v=>{
 const c=challenges.get(v.challenge_id),m=v.source_fields,e=erl.variants[v.challenge_id];
 if(!c||!e||!m.code||!e.code||!m.req?.length||!m.tests?.length)throw Error("Incomplete H446 source mapping "+v.id);
 return {id:c.id,title:c.title,level:m.level,topics:m.topics,requirements:m.req.length,tests:m.tests.length,traceAvailable:!!m.trace,csharpLines:lines(m.code),erlLines:lines(e.code),csharpStarterLines:lines(m.starter),erlStarterLines:lines(e.starter),paperMode:Math.max(lines(m.code),lines(e.code))<=14?"short-independent":Math.max(lines(m.code),lines(e.code))<=22?"bounded-scaffold":"focused-algorithm-or-method"};
});
if(new Set(records.map(r=>r.id)).size!==challenges.size||records.length!==bank.manifest.counts.challenges||Object.keys(erl.variants).length!==records.length)throw Error("H446 language coverage mismatch");
const pilotIds=["001","002","003","004","005","006"].map(n=>"h446-pilot-"+n);
const pilot=pilotIds.map(id=>{const r=records.find(r=>r.id===id);if(!r)throw Error("Missing H446 pilot "+id);return r;});
const specialists=Object.entries(manifest.specialist_banks).filter(([,b])=>b.curriculum_id==="h446").map(([id,b])=>({id,count:b.counts.challenges,source:b.path}));
console.log(JSON.stringify({core:records.length,specialists,total:records.length+specialists.reduce((n,b)=>n+b.count,0),projects:manifest.project_banks["h446-maze-racer"],pilot,records},null,2));
