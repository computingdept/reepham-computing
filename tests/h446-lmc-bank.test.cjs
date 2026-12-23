const test=require("node:test"),assert=require("node:assert/strict");
const bank=require("../data/database/coding_lab/lmc/h446-lmc-pilot.json");
const {execute}=require("./helpers/h446-lmc-reference.cjs");
test("40 unique database challenges and 80 review prompts",()=>{assert.equal(bank.tasks.length,40);assert.equal(new Set(bank.tasks.map(t=>t.id)).size,40);assert.deepEqual([1,2,3,4].map(l=>bank.tasks.filter(t=>t.level===l).length),[8,12,10,10]);assert.equal(bank.tasks.flatMap(t=>t.portfolioReview).length,80);for(const t of bank.tasks){assert.equal(t.portfolioReview.length,2);assert.ok(bank.workedExamples[t.workedExampleId]);assert.ok(!t.examTheme||bank.examSources[t.examTheme]);}});
for(const t of bank.tasks)test(t.id+" "+t.title,()=>{for(const x of t.tests)assert.deepEqual(execute(t.answer,x.input),x.output);if(t.starter)assert.ok(t.tests.some(x=>{try{return JSON.stringify(execute(t.starter,x.input))!==JSON.stringify(x.output)}catch{return true}}));});
for(const [id,x] of Object.entries(bank.workedExamples))test("Worked example "+id,()=>assert.deepEqual(execute(x.code,x.input),x.output));
