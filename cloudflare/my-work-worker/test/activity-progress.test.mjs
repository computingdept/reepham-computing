import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {courseFor,pilotEnabled,validateActivity,saveProgress,readProgress} from '../src/activity-progress.mjs';
import worker from '../src/index.mjs';
const j={code:'fictional-j',cohort:'Y11'},h={code:'fictional-h',cohort:'Y13'},other={code:'fictional-other',cohort:'Y11'};
const env={PROGRESS_PILOT_CODES:'fictional-j,fictional-h'};
const rev=(course,score)=>({course,area:'revision',activityId:'11-components',status:'completed',score});
const lab=(course,activityId)=>({course,area:'codelab',activityId,status:'self-checked'});
test('only two explicitly enabled accounts',()=>{
 assert.equal(pilotEnabled(env,j),true);assert.equal(pilotEnabled(env,h),true);assert.equal(pilotEnabled(env,other),false);assert.equal(pilotEnabled({},j),false);assert.equal(pilotEnabled({PROGRESS_PILOT_CODES:'fictional-j'},j),false);assert.equal(pilotEnabled({PROGRESS_PILOT_CODES:'fictional-j,fictional-j'},j),false);
});
test('course validation for all year groups',()=>{assert.deepEqual(['Y10','Y11','Y12','Y13','Y9'].map(courseFor),['j277','j277','h446','h446',null]);});
test('four allowed activities only, no supplied identity or invented score',()=>{
 for(const [student,item] of [[j,rev('j277',80)],[h,rev('h446',60)],[j,lab('j277','j277-01')],[h,lab('h446','h446-pilot-001')]]) assert.ok(validateActivity(student,item));
 for(const item of [rev('h446',80),rev('j277',101),rev('j277',-1),rev('j277',12.5),{...rev('j277',80),name:'A'}, {...rev('j277',80),activityId:'different'}, {...lab('j277','j277-01'),score:100},{...lab('j277','j277-01'),status:'passed'}]) assert.equal(validateActivity(j,item),null);
});
function database(){
 const sql=new DatabaseSync(':memory:');
 sql.exec('PRAGMA foreign_keys=ON;');
 sql.exec(readFileSync(new URL('../schema.sql',import.meta.url),'utf8'));
 for(const student of [j,h,other])sql.prepare('INSERT INTO practice_codes (code,cohort) VALUES (?,?)').run(student.code,student.cohort);
 const db={prepare:s=>({bind:(...args)=>({run:async()=>sql.prepare(s).run(...args),first:async()=>sql.prepare(s).get(...args)||null,all:async()=>({results:sql.prepare(s).all(...args)})})})};
 return {sql,db};
}
test('SQLite upsert, independent accounts, no inflated completion, status preserved',async()=>{
 const {sql,db}=database();
 assert.equal((await readProgress(db,j)).length,0);
 for(const [student,item] of [[j,rev('j277',40)],[j,rev('j277',80)],[j,lab('j277','j277-01')],[h,rev('h446',60)],[h,lab('h446','h446-pilot-001')]]) await saveProgress(db,student,validateActivity(student,item));
 const jr=await readProgress(db,j),hr=await readProgress(db,h);
 assert.equal(jr.length,2);assert.equal(hr.length,2);assert.equal(jr.find(x=>x.area==='revision').score,80);assert.equal(hr.find(x=>x.area==='revision').score,60);assert.equal(jr.find(x=>x.area==='codelab').score,null);assert.equal(hr.find(x=>x.area==='codelab').activityId,'h446-pilot-001');assert.ok(jr.every(x=>x.updatedAt));
 assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM student_activity_progress').get().n,4);
 sql.close();
});
test('Worker denies anonymous requests and isolates enabled sessions',async()=>{
 const {sql,db}=database();
 sql.exec('CREATE TABLE login_sessions(token_hash TEXT PRIMARY KEY,code TEXT,expires_at INTEGER);CREATE TABLE login_profiles(username_key TEXT PRIMARY KEY,code TEXT);');
 const hash=async x=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))).toString('hex');
 const tokens=['a'.repeat(43),'b'.repeat(43),'c'.repeat(43)];
 for(const [index,student] of [j,h,other].entries()){
  sql.prepare('INSERT INTO login_sessions VALUES (?,?,?)').run(await hash(tokens[index]),student.code,Math.floor(Date.now()/1000)+600);
  sql.prepare('INSERT INTO login_profiles VALUES (?,?)').run(await hash('rhs-my-work-login:v1:test-'+index),student.code);
 }
 const testEnv={...env,DB:db,TEACHER_TOKEN:'fictional-teacher-secret'};
 const req=(path,body,token,method='POST')=>worker.fetch(new Request('https://example.invalid'+path,{method,headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},...(method==='POST'?{body:JSON.stringify(body)}:{})}),testEnv);
 const route='/v1/learner/activity-progress',teacher='/v1/teacher/activity-progress';
 assert.equal((await req(route,rev('j277',80))).status,401);
 assert.equal((await req(route,rev('j277',80),tokens[2])).status,403);
 assert.equal((await req(route,rev('h446',80),tokens[0])).status,400);
 assert.equal((await req(route,rev('j277',80),tokens[0])).status,200);
 const response=await req(route,{},tokens[1],'GET');assert.equal(response.status,200);assert.deepEqual((await response.json()).progress,[]);
 assert.equal((await req(teacher,{usernames:['test-0']},tokens[0])).status,401);
 const report=await req(teacher,{usernames:['test-0','test-1']},testEnv.TEACHER_TOKEN);
 assert.equal(report.status,200);const data=await report.json();assert.equal(data.students[0].progress[0].score,80);assert.equal(data.students[1].progress.length,0);
 assert.equal((await req(teacher,{usernames:['test-2']},testEnv.TEACHER_TOKEN)).status,404);
 sql.close();
});
