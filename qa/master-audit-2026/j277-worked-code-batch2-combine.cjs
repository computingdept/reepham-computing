"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const path="data/database/j277-worked-code-preview-register.json";
const a=JSON.parse(fs.readFileSync(path,"utf8")),b=JSON.parse(fs.readFileSync("/tmp/code-batch2/j277-worked-code-preview-register.json","utf8"));
const x=Object.values(a.proof).flat(),y=Object.values(b.proof).flat();assert.equal(x.length,62);assert.equal(y.length,222);assert.equal(new Set([...x,...y].map(r=>r.key)).size,284);assert.equal(b.held.length,0);assert.ok(Object.keys(b.proof).every(k=>!a.proof[k]));
a.proof={...a.proof,...b.proof};a.status="verified_code_field_connections";assert.equal(Object.keys(a.proof).length,37);
fs.writeFileSync(path,JSON.stringify(a,null,2)+"\n");console.log("J277_COMBINED_CODE_REGISTER "+JSON.stringify({previous:x.length,additional:y.length,total:x.length+y.length,routes:Object.keys(a.proof).length}));
