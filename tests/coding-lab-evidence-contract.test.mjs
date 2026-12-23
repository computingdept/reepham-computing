import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCodingLabCatalogue,getCodingLabReference} from "../data/database/coding_lab/catalogue.mjs";
import {createEvidenceRecord,getEvidencePolicy} from "../data/database/coding_lab/evidence.mjs";
const root=new URL("../data/database/coding_lab/",import.meta.url);
const cat=await loadCodingLabCatalogue(async p=>JSON.parse(await readFile(new URL(p,root),"utf8")));
const ref=(id,language)=>getCodingLabReference(cat,id,language);
const date="2026-12-23T12:00:00.000Z";
test("all registered challenges and language variants have a policy and valid reference",()=>{
 let n=0;
 for(const row of cat.rows)for(const variant of row.variants)for(const lang of variant.language_ids){
  const r=createEvidenceRecord(cat,ref(row.challenge_id,lang),{capturedAt:date});
  assert.equal(r.reference.challenge_id,row.challenge_id);
  assert.equal(r.captured_at,date);n++;
 }
 assert.ok(n>=1276);
 assert.equal(cat.byBank.size,6);
});
test("SQL execution evidence preserves student query and practice check",()=>{
 for(const id of ["j277-sql-001","h446-sql-001"]){
  const query="SELECT Name FROM Students";
  const r=createEvidenceRecord(cat,ref(id,"sql"),{capturedAt:date,artifacts:[{kind:"student-code",source:"student-entered",text:query}],assessments:[{scope:"program",method:"automatic-execution",status:"passed",earned:1,maximum:1}]});
  assert.equal(r.artifacts[0].text,query);assert.equal(r.assessments[0].earned,1);
 }
});
test("Web part identities and checks remain separate",()=>{
 const r=createEvidenceRecord(cat,ref("WEB13","javascript"),{artifacts:[{kind:"student-code",source:"student-entered",text:"function validate() {}",part_id:"WEB13-c"}],assessments:[{scope:"program",method:"automatic-execution",status:"failed",earned:0,maximum:4,part_id:"WEB13-c"}]});
 assert.equal(r.assessments[0].part_id,"WEB13-c");
 assert.throws(()=>createEvidenceRecord(cat,ref("WEB13","javascript"),{artifacts:[{kind:"student-code",source:"student-entered",text:"code",part_id:"WEB09-a"}]}),/invalid part reference/);
});
test("external simulators never claim automatic execution marks",()=>{
 for(const [id,lang] of [["j277-30","ocr-erl"],["j277-30","python"],["h446-pilot-001","csharp"],["h446-lmc-001","lmc"]]){
  const reference=ref(id,lang);
  assert.equal(getEvidencePolicy(reference.bank_id).program,"external");
  assert.throws(()=>createEvidenceRecord(cat,reference,{assessments:[{scope:"program",method:"automatic-execution",status:"passed",earned:1,maximum:1}]}),/unsupported assessment/);
  assert.throws(()=>createEvidenceRecord(cat,reference,{assessments:[{scope:"program",method:"student-reported",status:"passed",earned:1,maximum:1}]}),/not automatic marks/);
  const record=createEvidenceRecord(cat,reference,{artifacts:[{kind:"editor-capture",source:"student-captured",label:"Visible editor and output"}],assessments:[{scope:"program",method:"student-reported",status:"recorded"}]});
  assert.equal(record.assessments[0].earned,undefined);
 }
});
test("trace marks and LMC written-response marks have their own provenance",()=>{
 const trace=createEvidenceRecord(cat,ref("h446-pilot-001","csharp"),{assessments:[{scope:"trace",method:"automatic-trace",status:"passed",earned:5,maximum:5}]});
 assert.equal(trace.assessments[0].scope,"trace");
 const lmc=createEvidenceRecord(cat,ref("h446-lmc-001","lmc"),{assessments:[{scope:"written-response",method:"automatic-response",status:"passed",earned:3,maximum:3},{scope:"written-response",method:"self-assessed",status:"recorded",earned:1,maximum:2}]});
 assert.equal(lmc.assessments.length,2);
 assert.throws(()=>createEvidenceRecord(cat,ref("h446-lmc-001","lmc"),{assessments:[{scope:"program",method:"automatic-response",status:"passed",earned:1,maximum:1}]}),/unsupported assessment/);
});
test("unknown fields, cross-challenge references and model-answer provenance are rejected",()=>{
 const r=ref("j277-30","ocr-erl");
 assert.throws(()=>createEvidenceRecord(cat,{...r,implementation_id:"j277-32-ocr-erl"}),/invalid language or implementation/);
 assert.throws(()=>createEvidenceRecord(cat,{...r,student_name:"Example"}),/invalid challenge reference/);
 assert.throws(()=>createEvidenceRecord(cat,r,{artifacts:[{kind:"student-code",source:"model-answer",text:"model"}]}),/invalid artifact provenance/);
 assert.throws(()=>createEvidenceRecord(cat,r,{artifacts:[{kind:"editor-capture",source:"student-captured",text:"data:image/png;base64,abc"}]}),/must not contain image bytes/);
});
