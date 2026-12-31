import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../src/index.mjs';
import {issueHomework,homeworkPilotRoster} from '../src/homework-assignment-store.mjs';
import {responseStoreReady,learnerResponses,saveLearnerResponse,teacherResponses,markTeacherResponse} from '../src/homework-response-store.mjs';
const a={code:'P-AAAAAAAAAA',cohort:'Y11'},b={code:'P-BBBBBBBBBB',cohort:'Y11'},out={code:'P-CCCCCCCCCC',cohort:'Y11'},secret=a.code+','+b.code;
const id='12345678-abcd-4abc-8abc-123456789abc',exam='J277-R-2.5.2-004',auto='J277-R-2.5.2-001',other='J277-R-2.5.2-002';
const count=db=>db.prepare('SELECT count(*) AS n FROM homework_pilot_responses').get().n;
const payload=(q=exam,version=0,action='save',answer='Test answer')=>({assignmentId:id,questionId:q,answer,action,version});
async function fixture(migrate=true){
 const sqlite=new DatabaseSync(':memory:');
 sqlite.exec('PRAGMA foreign_keys=ON; CREATE TABLE practice_codes(code TEXT PRIMARY KEY,cohort TEXT,enabled INT); CREATE TABLE login_profiles(code TEXT);');
 for(const p of [a,b,out]){sqlite.prepare('INSERT INTO practice_codes VALUES(?,?,1)').run(p.code,p.cohort);sqlite.prepare('INSERT INTO login_profiles VALUES(?)').run(p.code)}
 for(const name of ['homework-assignments.sql',...(migrate?['homework-responses.sql']:[])])sqlite.exec(readFileSync(new URL('../proposed-migrations/'+name,import.meta.url),'utf8'));
 const db={prepare(sql){const build=args=>({first:async()=>sqlite.prepare(sql).get(...args)||null,all:async()=>({results:sqlite.prepare(sql).all(...args)}),run:async()=>({meta:sqlite.prepare(sql).run(...args)})});return {...build([]),bind:(...args)=>build(args)}},async batch(stmts){sqlite.exec('BEGIN');try{for(const s of stmts)await s.run();sqlite.exec('COMMIT')}catch(e){sqlite.exec('ROLLBACK');throw e}}};
 const roster=await homeworkPilotRoster(db,secret);
 const r=await issueHomework(db,{requestId:id,cohort:'Y11',title:'Pilot response test',dueDate:'2027-01-08',coreTopic:'2.5.2',taughtTopics:['2.5.2'],coreMinutes:25,responsiveMinutes:15,coreQuestionIds:[auto],students:[{username:'Pilot student 1',responsiveQuestionIds:[exam]},{username:'Pilot student 2',responsiveQuestionIds:[other]}]},{roster,pilotSecret:secret,today:'2026-12-31'});
 assert.equal(r.status,201,r.error);
 return {db,sqlite,roster};
}
test('save, resume, retry and submit original once; reject stale versions and client marks',async()=>{
 const {db,sqlite}=await fixture();
 try{
 await responseStoreReady(db);
 assert.deepEqual((await learnerResponses(db,a,secret,id)).responses,[]);
 const d=await saveLearnerResponse(db,a,secret,payload());assert.equal(d.response.version,1);assert.equal(d.response.status,'draft');
 const retry=await saveLearnerResponse(db,a,secret,payload());assert.equal(retry.duplicate,true);assert.equal(count(sqlite),1);
 assert.equal((await learnerResponses(db,a,secret,id)).responses[0].answer,'Test answer');
 assert.equal((await saveLearnerResponse(db,a,secret,payload(exam,0,'save','Stale'))).status,409);
 assert.equal((await saveLearnerResponse(db,a,secret,{...payload(exam,1),mark:3})).status,400);
 assert.equal((await saveLearnerResponse(db,a,secret,payload(exam,1,'submit',' '))).status,400);
 const s=await saveLearnerResponse(db,a,secret,payload(exam,1,'submit','Final original'));assert.equal(s.response.status,'submitted');assert.equal(s.response.version,2);
 assert.equal((await saveLearnerResponse(db,a,secret,payload(exam,1,'submit','Final original'))).duplicate,true);
 assert.equal((await saveLearnerResponse(db,a,secret,payload(exam,2,'save','Rewrite'))).status,409);
 assert.equal((await learnerResponses(db,a,secret,id)).responses[0].answer,'Final original');
 assert.equal(count(sqlite),1);
 }finally{sqlite.close()}
});
test('recipient, year, question, and auto-mark boundaries; draft text private from teacher',async()=>{
 const {db,sqlite,roster}=await fixture();
 try{
 assert.equal((await learnerResponses(db,out,secret,id)).status,404);
 assert.equal((await learnerResponses(db,{...a,cohort:'Y10'},secret,id)).status,404);
 assert.equal((await saveLearnerResponse(db,b,secret,payload())).status,404);
 assert.equal((await saveLearnerResponse(db,a,secret,payload(auto))).status,400);
 assert.equal((await saveLearnerResponse(db,a,secret,payload('unassigned'))).status,404);
 assert.equal((await saveLearnerResponse(db,a,secret,payload(exam,0,'save','x'.repeat(3001)))).status,400);
 await saveLearnerResponse(db,a,secret,payload());
 const report=await teacherResponses(db,roster,secret,'Y11');
 assert.deepEqual(report.students[0].assignments[0].responses,[{questionId:exam,status:'draft'}]);
 assert.deepEqual(report.students[1].assignments[0].responses,[]);
 assert.equal(JSON.stringify(report).includes(a.code),false);
 assert.equal((await learnerResponses(db,b,secret,id)).responses.length,0);
 assert.equal((await teacherResponses(db,roster,secret,'Y10')).students.length,0);
 }finally{sqlite.close()}
});
test('teacher marking is bounded, repeat-safe, correctable and preserves submitted original',async()=>{
 const {db,sqlite,roster}=await fixture();
 try{
 const m={cohort:'Y11',username:'Pilot student 1',assignmentId:id,questionId:exam,version:1,mark:2,feedback:'Explain why.'};
 await saveLearnerResponse(db,a,secret,payload());
 assert.equal((await markTeacherResponse(db,roster,secret,m)).status,409);
 await saveLearnerResponse(db,a,secret,payload(exam,1,'submit','Original answer'));
 assert.equal((await markTeacherResponse(db,roster,secret,{...m,version:2,mark:4})).status,400);
 assert.equal((await markTeacherResponse(db,roster,secret,{...m,version:2,username:'Pilot student 2'})).status,404);
 assert.equal((await markTeacherResponse(db,roster,secret,{...m,version:2,cohort:'Y10'})).status,404);
 const marked=await markTeacherResponse(db,roster,secret,{...m,version:2});assert.equal(marked.response.mark,2);assert.equal(marked.response.status,'marked');assert.equal(marked.response.answer,'Original answer');
 assert.equal((await markTeacherResponse(db,roster,secret,{...m,version:2})).duplicate,true);
 assert.equal((await markTeacherResponse(db,roster,secret,{...m,version:2,mark:1})).status,409);
 const correction=await markTeacherResponse(db,roster,secret,{...m,version:3,mark:3});assert.equal(correction.response.mark,3);assert.equal(correction.response.answer,'Original answer');
 assert.equal((await learnerResponses(db,a,secret,id)).responses[0].feedback,'Explain why.');
 assert.equal((await saveLearnerResponse(db,a,secret,payload(exam,4,'save','Changed'))).status,409);
 assert.equal(count(sqlite),1);
 }finally{sqlite.close()}
});
test('disabled response endpoint and missing migration cannot silently create tables',async()=>{
 const {db,sqlite}=await fixture(false);
 try{
 await assert.rejects(responseStoreReady(db),/no such table/);
 const response=await worker.fetch(new Request('https://example.invalid/v1/learner/homework-responses'),{DB:db,HOMEWORK_ASSIGNMENT_PILOT:'1'});
 assert.equal(response.status,404);
 assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name='homework_pilot_responses'").get().n,0);
 }finally{sqlite.close()}
});

test('Quick Recall is marked on the server, locked, isolated, and retry-safe',async()=>{
 const {db,sqlite,roster}=await fixture();
 try{
  assert.equal((await saveLearnerResponse(db,a,secret,payload(auto,0,'submit','invented option'))).status,400);
  assert.equal((await saveLearnerResponse(db,a,secret,{...payload(auto,0,'submit','Compiler or interpreter'),mark:1})).status,400);
  const correct=await saveLearnerResponse(db,a,secret,payload(auto,0,'submit','Compiler or interpreter'));
  assert.equal(correct.response.status,'marked');assert.equal(correct.response.mark,1);assert.ok(correct.response.markedAt);
  assert.equal((await saveLearnerResponse(db,a,secret,payload(auto,0,'submit','Compiler or interpreter'))).duplicate,true);
  assert.equal((await saveLearnerResponse(db,a,secret,payload(auto,1,'submit','Code editor'))).status,409);
  assert.equal((await saveLearnerResponse(db,b,secret,payload(auto,0,'submit','Code editor'))).response.mark,0);
  assert.equal((await learnerResponses(db,a,secret,id)).responses[0].mark,1);
  assert.equal((await learnerResponses(db,b,secret,id)).responses[0].mark,0);
  assert.equal((await markTeacherResponse(db,roster,secret,{cohort:'Y11',username:'Pilot student 1',assignmentId:id,questionId:auto,version:1,mark:0,feedback:''})).status,404);
  assert.equal(count(sqlite),2);
 }finally{sqlite.close()}
});
