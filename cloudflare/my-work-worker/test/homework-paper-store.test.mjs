import test from 'node:test';
import assert from 'node:assert/strict';
import {validJpeg,PHOTO_MAX,PHOTO_COUNT} from '../src/homework-paper-store.mjs';
test('bounded JPEG header/trailer validation rejects arbitrary files and over-limit data',()=>{
 const sample='/9j/4AAKAQIDBAUGB//Z';
 assert.equal(validJpeg(sample),true);
 for(const x of ['',null,'data:image/svg+xml;base64,AAAA','bm90IGFuIGltYWdl','A'.repeat(PHOTO_MAX+4),sample.slice(0,-4)])assert.equal(validJpeg(x),false);
 assert.equal(PHOTO_COUNT,8);
});

import {DatabaseSync} from 'node:sqlite';
import worker from '../src/index.mjs';
import {readFileSync} from 'node:fs';
import {issueHomework,homeworkPilotRoster} from '../src/homework-assignment-store.mjs';
import {learnerResponses,saveLearnerResponse,markTeacherResponse,teacherResponses} from '../src/homework-response-store.mjs';
import {paperState,changePaper,paperPhotos,purgeExpiredPaperPhotos,PHOTO_MARKER} from '../src/homework-paper-store.mjs';
const a={code:'P-AAAAAAAAAA',cohort:'Y11'},b={code:'P-BBBBBBBBBB',cohort:'Y11'},secret=a.code+','+b.code;
const id='12345678-abcd-4abc-8abc-123456789abc',exam='J277-R-2.5.2-004',auto='J277-R-2.5.2-001',photo='/9j/4AAKAQIDBAUGB//Z';
async function fixture(){
 const sqlite=new DatabaseSync(':memory:');
 sqlite.exec('PRAGMA foreign_keys=ON; CREATE TABLE practice_codes(code TEXT PRIMARY KEY,cohort TEXT,enabled INT); CREATE TABLE login_profiles(code TEXT);');
 for(const p of [a,b]){sqlite.prepare('INSERT INTO practice_codes VALUES(?,?,1)').run(p.code,p.cohort);sqlite.prepare('INSERT INTO login_profiles VALUES(?)').run(p.code)}
 for(const name of ['homework-assignments.sql','homework-responses.sql','homework-paper.sql'])sqlite.exec(readFileSync(new URL('../proposed-migrations/'+name,import.meta.url),'utf8'));
 const db={prepare(sql){const build=args=>({first:async()=>sqlite.prepare(sql).get(...args)||null,all:async()=>({results:sqlite.prepare(sql).all(...args)}),run:async()=>({meta:sqlite.prepare(sql).run(...args)})});return {...build([]),bind:(...args)=>build(args)}},async batch(stmts){sqlite.exec('BEGIN');try{for(const s of stmts)await s.run();sqlite.exec('COMMIT')}catch(e){sqlite.exec('ROLLBACK');throw e}}};
 const roster=await homeworkPilotRoster(db,secret);
 const issued=await issueHomework(db,{requestId:id,cohort:'Y11',title:'Synthetic paper test',dueDate:'2099-01-08',coreTopic:'2.5.2',taughtTopics:['2.5.2'],coreMinutes:25,responsiveMinutes:15,coreQuestionIds:[auto],students:[{username:'Pilot student 1',responsiveQuestionIds:[exam]},{username:'Pilot student 2',responsiveQuestionIds:[exam]}]},{roster,pilotSecret:secret,today:'2027-01-01'});
 assert.equal(issued.status,201,issued.error);return {db,sqlite,roster};
}
const choose=mode=>({assignmentId:id,action:'choose',mode});
const tick=version=>({assignmentId:id,action:'tick',questionId:exam,checked:true,version});
const submission=(version,photos=[photo,photo])=>({assignmentId:id,action:'submit',version,requestId:'98765432-abcd-4abc-8abc-123456789abc',photos});
const recall={assignmentId:id,questionId:auto,answer:'Compiler or interpreter',action:'submit',version:0};
const typed={assignmentId:id,questionId:exam,answer:'Original typed answer',action:'save',version:0};
test('paper workflow: evidence, rollback, retry, teacher marking and retention',async()=>{
 const {db,sqlite,roster}=await fixture();try{
 assert.equal((await paperState(db,a,secret,id)).mode,null);
 const chosen=await changePaper(db,a,secret,choose('paper'));assert.equal(chosen.mode,'paper');
 assert.equal((await changePaper(db,a,secret,choose('typed'))).status,409);
 await assert.rejects(saveLearnerResponse(db,a,secret,typed),/Paper mode selected/);
 const checked=await changePaper(db,a,secret,tick(chosen.version));assert.deepEqual(checked.answered,[exam]);
 assert.deepEqual((await learnerResponses(db,a,secret,id)).responses,[]);
 assert.equal((await paperState(db,a,secret,id)).version,checked.version);
 assert.equal((await changePaper(db,a,secret,submission(checked.version))).status,400);
 assert.equal((await saveLearnerResponse(db,a,secret,recall)).response.mark,1);
 assert.equal((await changePaper(db,a,secret,submission(checked.version,[]))).status,400);
 assert.equal((await changePaper(db,a,secret,submission(checked.version,['not a photo']))).status,400);
 const payload=submission(checked.version);
 sqlite.exec("CREATE TRIGGER force_test_failure BEFORE INSERT ON homework_paper_photos WHEN NEW.position=2 BEGIN SELECT RAISE(ABORT,'test failure'); END;");
 assert.equal((await changePaper(db,a,secret,payload)).status,409);
 assert.equal((await paperState(db,a,secret,id)).submittedAt,null);
 assert.equal(sqlite.prepare('SELECT count(*) n FROM homework_paper_photos').get().n,0);
 assert.equal((await learnerResponses(db,a,secret,id)).responses.length,1);
 sqlite.exec('DROP TRIGGER force_test_failure');
 const sent=await changePaper(db,a,secret,payload);assert.equal(sent.status,200,sent.error);assert.equal(sent.photoCount,2);
 assert.equal(sent.responses.find(x=>x.questionId===exam).answer,PHOTO_MARKER);
 assert.equal((await changePaper(db,a,secret,payload)).status,200);
 assert.equal(sqlite.prepare('SELECT count(*) n FROM homework_paper_photos').get().n,2);
 assert.equal((await changePaper(db,a,secret,tick(sent.version))).status,409);
 assert.equal((await paperPhotos(db,b,secret,id)).status,404);
 const retrieved=await paperPhotos(db,a,secret,id);assert.equal(retrieved.photos[1].jpeg,photo);
 // Test the real HTTP route with authenticated synthetic sessions and the real
 // recipient-scoped SQLite store. No production credentials or data.
 const tokens=[ 'a'.repeat(43), 'b'.repeat(43) ];
 const hashes=await Promise.all(tokens.map(async token=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),x=>x.toString(16).padStart(2,'0')).join('')));
 const routeDB={...db,prepare(sql){if(sql.includes('FROM login_sessions s'))return {bind:hash=>({first:async()=>hash===hashes[0]?a:hash===hashes[1]?b:null})};return db.prepare(sql)}};
 const env={DB:routeDB,HOMEWORK_PHOTO_PILOT:'1',HOMEWORK_ASSIGNMENT_PILOT:'1',HOMEWORK_RESPONSE_PILOT:'1',REVISION_PROGRESS_PILOT_CODES:secret};
 const get=async(token,extra='',method='GET')=>worker.fetch(new Request('https://example.invalid/v1/learner/homework-photos?assignmentId='+id+extra,{method,headers:token?{authorization:'Bearer '+token}:{}}),env);
 const own=await get(tokens[0]);assert.equal(own.status,200);assert.equal(own.headers.get('cache-control'),'no-store');assert.deepEqual((await own.json()).photos,retrieved.photos.map(p=>({position:p.position,jpeg:p.jpeg})));
 assert.equal((await get(tokens[1])).status,404);assert.equal((await get(null)).status,401);assert.equal((await get('T.'+'a'.repeat(43))).status,403); // Existing role separation rejects teacher tokens before learner routing.
 assert.equal((await get(tokens[1],'&username=Pilot%20student%201')).status,400);assert.equal((await get(tokens[0],'','POST')).status,404);
 // Expired images must be inaccessible even before the deletion job runs.
 sqlite.prepare('UPDATE homework_paper_modes SET expires_at=? WHERE assignment_id=? AND code=?').run('2000-01-01T00:00:00.000Z',id,a.code);
 const expired=await (await get(tokens[0])).json();assert.equal(expired.expired,true);assert.deepEqual(expired.photos,[]);
 sqlite.prepare('UPDATE homework_paper_modes SET expires_at=? WHERE assignment_id=? AND code=?').run(retrieved.expiresAt,id,a.code);
 assert.equal(Date.parse(retrieved.expiresAt)-Date.parse(sent.submittedAt),21*86400000);
 const report=await teacherResponses(db,roster,secret,'Y11');assert.ok(report.students[0].assignments[0].responses.some(r=>r.answer===PHOTO_MARKER));
 assert.equal((await markTeacherResponse(db,roster,secret,{cohort:'Y11',username:'Pilot student 1',assignmentId:id,questionId:exam,version:1,mark:1,feedback:'Synthetic feedback'})).response.status,'marked');
 await purgeExpiredPaperPhotos(db,new Date(Date.parse(retrieved.expiresAt)-1).toISOString());assert.equal(sqlite.prepare('SELECT count(*) n FROM homework_paper_photos').get().n,2);
 await purgeExpiredPaperPhotos(db,retrieved.expiresAt);assert.equal(sqlite.prepare('SELECT count(*) n FROM homework_paper_photos').get().n,0);
 assert.equal((await learnerResponses(db,a,secret,id)).responses.find(x=>x.questionId===exam).mark,1);
 }finally{sqlite.close()}
});
test('existing typed draft cannot switch to paper; typed homework stays functional',async()=>{
 const {db,sqlite}=await fixture();try{
 assert.equal((await saveLearnerResponse(db,a,secret,typed)).status,200);
 assert.equal((await paperState(db,a,secret,id)).mode,'typed');
 assert.equal((await changePaper(db,a,secret,choose('paper'))).status,409);
 assert.equal((await changePaper(db,b,secret,choose('typed'))).mode,'typed');
 assert.equal((await saveLearnerResponse(db,b,secret,typed)).status,200);
 assert.equal((await saveLearnerResponse(db,b,secret,{...typed,action:'submit',version:1})).response.status,'submitted');
 assert.equal((await paperPhotos(db,b,secret,id)).status,404);
 }finally{sqlite.close()}
});

test('future homework blocks direct typed, recall, paper and photo requests; late work remains open',async()=>{
 const {db,sqlite,roster}=await fixture();try{
 sqlite.prepare("UPDATE homework_pilot_assignments SET release_date='2099-01-05' WHERE id=?").run(id);
 assert.equal((await learnerResponses(db,a,secret,id)).status,404);
 assert.equal((await saveLearnerResponse(db,a,secret,typed)).status,404);
 assert.equal((await saveLearnerResponse(db,a,secret,recall)).status,404);
 assert.equal((await paperState(db,a,secret,id)).status,404);
 assert.equal((await changePaper(db,a,secret,choose('paper'))).status,404);
 assert.equal((await paperPhotos(db,a,secret,id)).status,404);
 const report=await teacherResponses(db,roster,secret,'Y11');assert.equal(report.students[0].assignments[0].releaseDate,'2099-01-05');
 sqlite.prepare("UPDATE homework_pilot_assignments SET release_date='2020-01-01',due_date='2020-01-02' WHERE id=?").run(id);
 assert.equal((await learnerResponses(db,a,secret,id)).status,200);
 assert.equal((await saveLearnerResponse(db,a,secret,typed)).status,200);
 }finally{sqlite.close()}
});
