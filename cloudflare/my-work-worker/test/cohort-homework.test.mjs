import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {pilotEntries,pilotAllowed,progressRosterSecret,cohortRevisionProgress,saveRevisionAttempt,validateRevisionAttempt} from '../src/revision-progress.mjs';
import {homeworkPilotRoster,issueHomework,learnerHomework} from '../src/homework-assignment-store.mjs';
import {teacherResponses,saveLearnerResponse,markTeacherResponse} from '../src/homework-response-store.mjs';
import {revisionProgressCatalogue as catalogue} from '../src/revision-progress-catalogue.mjs';
import {homeworkRecallRecords} from '../src/homework-recall-records.mjs';
import {homeworkRecallRule} from '../../../tools/revision/homework-recall-rule.mjs';
const years=['Y10','Y11','Y12','Y13'],alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const code=n=>'P-'+Array.from({length:10},(_,i)=>alphabet[Math.floor(n/32**i)%32]).join('');
const mapping=Object.fromEntries(years.map((y,i)=>[y,Array.from({length:100},(_,n)=>code(i*100+n))]));
const secret='cohort:'+JSON.stringify(mapping);
test('explicit configuration, fail closed, unchanged legacy pilot, bounded cohorts',()=>{
 assert.equal(pilotEntries(secret).length,400);
 assert.equal(pilotEntries(JSON.stringify(mapping)).length,0);
 assert.equal(pilotAllowed({code:mapping.Y10[0],cohort:'Y11'},secret),false);
 assert.equal(pilotEntries('cohort:'+JSON.stringify({...mapping,Y10:[...mapping.Y10,code(999)]})).length,0);
 assert.equal(pilotEntries('cohort:'+JSON.stringify({...mapping,Y10:[mapping.Y11[0]]})).length,0);
 assert.equal(progressRosterSecret({REVISION_PROGRESS_PILOT_CODES:'old',REVISION_PROGRESS_COHORT_CODES:JSON.stringify(mapping)}),'old');
 assert.equal(pilotEntries(progressRosterSecret({PROGRESS_COHORT_ROLLOUT:'1'})).length,0);
});
test('100 recipients per year, all four years, SQLite and bounded D1 statements',async()=>{
 const sql=new DatabaseSync(':memory:');let statements=0;
 try{
 sql.exec('PRAGMA foreign_keys=ON; CREATE TABLE practice_codes(code TEXT PRIMARY KEY,cohort TEXT,enabled INT); CREATE TABLE login_profiles(code TEXT);');
 for(const [cohort,codes] of Object.entries(mapping))for(const c of codes){sql.prepare('INSERT INTO practice_codes VALUES(?,?,1)').run(c,cohort);sql.prepare('INSERT INTO login_profiles VALUES(?)').run(c)}
 for(const p of ['../pilots/revision-progress.sql','../proposed-migrations/homework-assignments.sql','../proposed-migrations/homework-responses.sql'])sql.exec(readFileSync(new URL(p,import.meta.url),'utf8'));
 const db={prepare(q){const build=args=>{assert.ok(args.length<=100);return {first:async()=>{statements++;return sql.prepare(q).get(...args)||null},all:async()=>{statements++;return {results:sql.prepare(q).all(...args)}},run:async()=>{statements++;return {meta:sql.prepare(q).run(...args)}}}};return {...build([]),bind:(...args)=>build(args)}},async batch(items){sql.exec('BEGIN');try{for(const s of items)await s.run();sql.exec('COMMIT')}catch(e){sql.exec('ROLLBACK');throw e}}};
 const roster=await homeworkPilotRoster(db,secret);assert.equal(roster.length,400);assert.ok(statements<=8);
 for(const [i,cohort] of years.entries()){
  const course=i<2?'J277':'H446',members=roster.filter(s=>s.cohort===cohort);
  const ids=Object.keys(catalogue).filter(q=>catalogue[q][0]===course&&catalogue[q][1]==='auto'&&catalogue[q][3].length===1&&homeworkRecallRecords[q]&&homeworkRecallRule(homeworkRecallRecords[q]));
  const core=ids.find(q=>Object.keys(catalogue).some(e=>catalogue[e][0]===course&&catalogue[e][1]==='self_marks'&&catalogue[e][3].length===1&&catalogue[e][3][0]===catalogue[q][3][0]&&catalogue[e][2]<=10)),topic=catalogue[core][3][0];
  const exam=Object.keys(catalogue).find(e=>catalogue[e][0]===course&&catalogue[e][1]==='self_marks'&&catalogue[e][3].length===1&&catalogue[e][3][0]===topic&&catalogue[e][2]<=10);
  const id=crypto.randomUUID(),body={requestId:id,cohort,title:'Synthetic cohort test',dueDate:'2027-01-08',coreTopic:topic,taughtTopics:[topic],coreMinutes:25,responsiveMinutes:15,coreQuestionIds:[core],students:members.map(s=>({username:s.username,responsiveQuestionIds:[exam]}))};
  const ctx={roster,pilotSecret:secret,today:'2026-12-31'};
  statements=0;const issued=await issueHomework(db,body,ctx);assert.equal(issued.status,201,issued.error);assert.equal(issued.recipientCount,100);assert.ok(statements<15);
  assert.equal((await issueHomework(db,body,ctx)).duplicate,true);
  assert.equal((await issueHomework(db,{...body,students:[{username:roster.find(s=>s.cohort!==cohort).username,responsiveQuestionIds:[exam]}]},ctx)).status,400);
  for(const s of members){
   assert.equal((await learnerHomework(db,s,secret)).assignments.length,1);
   const attempt=validateRevisionAttempt(s,{questionId:core,attemptId:crypto.randomUUID(),mark:1,status:'marked',attemptSeconds:12});assert.ok(attempt);await saveRevisionAttempt(db,s,attempt);
   const draft=await saveLearnerResponse(db,s,secret,{assignmentId:id,questionId:exam,answer:'Private draft',action:'save',version:0});assert.equal(draft.status,200);
  }
  let report=await teacherResponses(db,roster,secret,cohort);assert.ok(report.students.every(s=>s.assignments[0].responses[0].status==='draft'&&!('answer' in s.assignments[0].responses[0])));
  for(const s of members){
   const sent=await saveLearnerResponse(db,s,secret,{assignmentId:id,questionId:exam,answer:'Original response',action:'submit',version:1});assert.equal(sent.status,200);
   const marked=await markTeacherResponse(db,roster,secret,{cohort,username:s.username,assignmentId:id,questionId:exam,version:2,mark:1,feedback:'Test feedback'});assert.equal(marked.status,200);
  }
  statements=0;const reports=await cohortRevisionProgress(db,roster,cohort);assert.equal(reports.length,100);assert.ok(reports.every(r=>r.progress.length===1&&r.records.length===1&&r.timings.length===1));assert.equal(statements,4);assert.ok(!JSON.stringify(reports).includes(members[0].code));
  statements=0;const marking=await teacherResponses(db,roster,secret,cohort);assert.equal(marking.students.length,100);assert.ok(marking.students.every(s=>s.assignments.length===1&&s.assignments[0].responses[0].mark===1));assert.equal(statements,4);assert.ok(!JSON.stringify(marking).includes(members[0].code));
 }
 assert.equal(sql.prepare('SELECT count(*) n FROM homework_pilot_recipients').get().n,400);
 }finally{sql.close()}
});

test('named roster reuses existing usernames only when their registration hashes match',async()=>{
 const sql=new DatabaseSync(':memory:');
 try{
 sql.exec('CREATE TABLE practice_codes(code TEXT PRIMARY KEY,cohort TEXT,enabled INT); CREATE TABLE login_profiles(code TEXT,username_key TEXT);');
 const entries=[{code:code(0),username:'fixture-one'},{code:code(1),username:'fixture-two'},{code:code(2),username:'fixture-three'}];
 for(const e of entries){
  sql.prepare('INSERT INTO practice_codes VALUES(?,?,1)').run(e.code,'Y10');
  const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('rhs-my-work-login:v1:'+(e.username==='fixture-three'?'different-user':e.username)));
  sql.prepare('INSERT INTO login_profiles VALUES(?,?)').run(e.code,[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join(''));
 }
 const config='cohort:'+JSON.stringify({Y10:entries,Y11:[],Y12:[],Y13:[]});
 const db={prepare(q){return {bind:(...args)=>({all:async()=>({results:sql.prepare(q).all(...args)})})}}};
 const roster=await homeworkPilotRoster(db,config);
 assert.deepEqual(roster.map(r=>r.username),['fixture-one','fixture-two']);
 assert.equal(pilotEntries('cohort:'+JSON.stringify({Y10:[entries[0],{...entries[1],username:entries[0].username}],Y11:[],Y12:[],Y13:[]})).length,0);
 assert.equal(pilotEntries('cohort:'+JSON.stringify({Y10:[entries[0],entries[1].code],Y11:[],Y12:[],Y13:[]})).length,0);
 }finally{sql.close()}
});
