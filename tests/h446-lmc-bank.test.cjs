const test=require("node:test"),assert=require("node:assert/strict");
const bank=require("../data/database/coding_lab/lmc/h446-lmc-pilot.json");
const {execute}=require("./helpers/h446-lmc-reference.cjs");
test("40 unique database challenges and 80 review prompts",()=>{assert.equal(bank.tasks.length,40);assert.equal(new Set(bank.tasks.map(t=>t.id)).size,40);assert.deepEqual([1,2,3,4].map(l=>bank.tasks.filter(t=>t.level===l).length),[8,12,12,8]);assert.equal(bank.tasks.flatMap(t=>t.portfolioReview).length,80);for(const t of bank.tasks){assert.equal(t.portfolioReview.length,2);assert.ok(bank.workedExamples[t.workedExampleId]);assert.ok(bank.examSources[t.examTheme]);assert.ok(t.exam.parts.length);assert.equal(t.exam.totalMarks,t.exam.parts.reduce((n,p)=>n+p.marks,0));for(const p of t.exam.parts)assert.equal(p.marks,p.markScheme.length);}});
for(const t of bank.tasks)test(t.id+" "+t.title,()=>{for(const x of t.tests)assert.deepEqual(execute(t.answer,x.input),x.output);if(t.starter)assert.ok(t.tests.some(x=>{try{return JSON.stringify(execute(t.starter,x.input))!==JSON.stringify(x.output)}catch{return true}}));});
for(const [id,x] of Object.entries(bank.workedExamples))test("Worked example "+id,()=>assert.deepEqual(execute(x.code,x.input),x.output));

test("Reset SCORE actually writes zero",()=>{const t=bank.tasks.find(t=>t.id==="h446-lmc-031");assert.deepEqual(execute(t.answer.replace("HLT","LDA SCORE\nOUT\nHLT"),[]),[0]);});
