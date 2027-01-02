import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {homeworkPilotRoster,assignmentStoreReady,issueHomework,learnerHomework} from '../src/homework-assignment-store.mjs';
import {revisionProgressCatalogue as catalogue} from '../src/revision-progress-catalogue.mjs';
const a={code:'P-AAAAAAAAAA',cohort:'Y11'},b={code:'P-BBBBBBBBBB',cohort:'Y11'},other={code:'P-CCCCCCCCCC',cohort:'Y11'},secret=a.code+','+b.code;
const ids=topic=>Object.keys(catalogue).filter(id=>{const [c,k,m,refs]=catalogue[id];return c==='J277'&&k==='auto'&&refs.length===1&&refs[0]===topic});
const body={requestId:'12345678-abcd-4abc-8abc-123456789abc',cohort:'Y11',title:'Pilot homework',dueDate:'2027-01-08',coreTopic:'1.1.2',taughtTopics:['1.1.3'],coreMinutes:25,responsiveMinutes:15,coreQuestionIds:ids('1.1.2').slice(0,2),students:[{username:'Pilot student 1',responsiveQuestionIds:ids('1.1.3').slice(0,1)},{username:'Pilot student 2',responsiveQuestionIds:ids('1.1.3').slice(1,2)}]};
function fixture(migrate=true){
 const sqlite=new DatabaseSync(':memory:');sqlite.exec('PRAGMA foreign_keys=ON; CREATE TABLE practice_codes(code TEXT PRIMARY KEY,cohort TEXT,enabled INT); CREATE TABLE login_profiles(code TEXT);');
 for(const p of [a,b,other]){sqlite.prepare('INSERT INTO practice_codes VALUES(?,?,1)').run(p.code,p.cohort);sqlite.prepare('INSERT INTO login_profiles VALUES(?)').run(p.code)}
 if(migrate)sqlite.exec(readFileSync(new URL('../proposed-migrations/homework-assignments.sql',import.meta.url),'utf8'));
 const db={prepare(sql){const build=args=>({first:async()=>sqlite.prepare(sql).get(...args)||null,all:async()=>({results:sqlite.prepare(sql).all(...args)}),run:async()=>sqlite.prepare(sql).run(...args)});return {...build([]),bind:(...args)=>build(args)}},async batch(stmts){sqlite.exec('BEGIN');try{for(const s of stmts)await s.run();sqlite.exec('COMMIT')}catch(e){sqlite.exec('ROLLBACK');throw e}}};
 return {db,sqlite};
}
test('permanent assignment, recipient separation, shared Core and safe retries',async()=>{
 const {db,sqlite}=fixture();try{
 await assignmentStoreReady(db);
 const roster=await homeworkPilotRoster(db,secret);assert.equal(roster.length,2);
 const context={roster,pilotSecret:secret,today:'2026-12-31'};
 const first=await issueHomework(db,body,context);assert.equal(first.status,201);assert.equal(first.recipientCount,2);
 const x=await learnerHomework(db,a,secret),y=await learnerHomework(db,b,secret);
 assert.deepEqual(x.assignments[0].core,y.assignments[0].core);
 assert.notDeepEqual(x.assignments[0].responsive,y.assignments[0].responsive);
 assert.equal(JSON.stringify(x).includes(a.code),false);assert.equal(await learnerHomework(db,other,secret),null);
 assert.equal((await learnerHomework(db,{...a,cohort:'Y10'},secret)).assignments.length,0);
 assert.equal((await issueHomework(db,body,context)).status,200);
 assert.equal((await issueHomework(db,{...body,title:'Changed homework'},context)).status,409);
 assert.equal(sqlite.prepare('SELECT count(*) AS n FROM homework_pilot_assignments').get().n,1);
 assert.equal(sqlite.prepare('SELECT count(*) AS n FROM homework_pilot_recipients').get().n,2);
 }finally{sqlite.close()}
});
test('missing schema fails closed and outsiders cannot receive assignments',async()=>{
 const f=fixture(false);try{await assert.rejects(assignmentStoreReady(f.db),/no such table/);assert.equal(f.sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name LIKE 'homework_pilot_%'").get().n,0)}finally{f.sqlite.close()}
 const g=fixture();try{const roster=await homeworkPilotRoster(g.db,secret);const result=await issueHomework(g.db,{...body,students:[{username:'Outsider',responsiveQuestionIds:ids('1.1.3').slice(0,1)}]},{roster,pilotSecret:secret,today:'2026-12-31'});assert.equal(result.status,400);assert.equal(g.sqlite.prepare('SELECT count(*) AS n FROM homework_pilot_assignments').get().n,0)}finally{g.sqlite.close()}
});

test('expanded pilot roster preserves two accounts per cohort and rejects cohort mismatches',async()=>{
 const sqlite=new DatabaseSync(':memory:');
 try{
  sqlite.exec('CREATE TABLE practice_codes(code TEXT PRIMARY KEY,cohort TEXT,enabled INT); CREATE TABLE login_profiles(code TEXT);');
  const mapping={Y10:['P-AAAAAAAAAA','P-BBBBBBBBBB'],Y11:['P-CCCCCCCCCC','P-DDDDDDDDDD'],Y12:['P-EEEEEEEEEE','P-FFFFFFFFFF'],Y13:['P-GGGGGGGGGG','P-HHHHHHHHHH']};
  for(const [cohort,codes] of Object.entries(mapping))for(const code of codes){sqlite.prepare('INSERT INTO practice_codes VALUES(?,?,1)').run(code,cohort);sqlite.prepare('INSERT INTO login_profiles VALUES(?)').run(code)}
  const db={prepare(sql){return {bind:(...args)=>({first:async()=>sqlite.prepare(sql).get(...args)||null})}}};
  const configured=JSON.stringify(mapping);
  const roster=await homeworkPilotRoster(db,configured);
  assert.equal(roster.length,8);
  for(const cohort of Object.keys(mapping))assert.equal(roster.filter(r=>r.cohort===cohort).length,2);
  sqlite.prepare('UPDATE practice_codes SET cohort=? WHERE code=?').run('Y11',mapping.Y10[0]);
  assert.equal((await homeworkPilotRoster(db,configured)).length,7);
 }finally{sqlite.close()}
});

test('scheduled release inclusive, retries preserve date, teacher sees future work',async()=>{
 const {db,sqlite}=fixture();try{
 const roster=await homeworkPilotRoster(db,secret),context={roster,pilotSecret:secret,today:'2026-12-31'};
 const plan={...body,releaseDate:'2027-01-05'};
 assert.equal((await issueHomework(db,{...plan,releaseDate:'2027-01-09'},context)).status,400);
 assert.equal((await issueHomework(db,plan,context)).status,201);
 assert.equal((await issueHomework(db,plan,context)).status,200);
 assert.equal((await issueHomework(db,{...plan,releaseDate:'2027-01-06'},context)).status,409);
 assert.equal((await learnerHomework(db,a,secret,{today:'2027-01-04'})).assignments.length,0);
 assert.equal((await learnerHomework(db,a,secret,{today:'2027-01-04',includeScheduled:true})).assignments[0].releaseDate,'2027-01-05');
 for(const today of ['2027-01-05','2027-01-09'])assert.equal((await learnerHomework(db,a,secret,{today})).assignments.length,1);
 assert.equal(await learnerHomework(db,other,secret,{today:'2027-01-09'}),null);
 }finally{sqlite.close()}
});
