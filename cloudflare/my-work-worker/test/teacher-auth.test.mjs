import {test} from 'node:test';
import assert from 'node:assert/strict';
import {teacherSignIn,teacherSession,teacherSignOut,isTeacherToken} from '../src/teacher-auth.mjs';
import worker from '../src/index.mjs';
const password='fixture-password-only-not-for-live-use-1234567890';
const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(password))),x=>x.toString(16).padStart(2,'0')).join('');
function fixture(){
 const rows=new Map();
 const DB={prepare(sql){const statement=(args)=>({async first(){
 if(sql.startsWith("INSERT INTO teacher_auth")){const prior=rows.get('login'),[until,now]=args;const row=prior&&prior.expires_at>now?{...prior,attempts:Math.min(prior.attempts+1,6)}:{expires_at:until,attempts:1};rows.set('login',row);return row}
 if(sql.startsWith('SELECT expires_at')){const row=rows.get(args[0]);return row&&row.expires_at>args[1]?row:null}
 throw Error('Unexpected query');
 },async run(){
 if(sql.includes("LIKE 'session:%'")){for(const k of rows.keys())if(k==='login'||k.startsWith('session:'))rows.delete(k)}
 else if(sql.startsWith('DELETE'))rows.delete(args[0]);
 else if(sql.startsWith('INSERT'))rows.set(args[0],{expires_at:args[1],attempts:0});
 else throw Error('Unexpected write');
 return {meta:{changes:1}}
 }});return {...statement([]),bind:(...args)=>statement(args)}},async batch(stmts){for(const s of stmts)await s.run()}};
 return {DB,TEACHER_PASSWORD_HASH:hash,TEACHER_TOKEN:'fixture-admin-secret',ALLOWED_ORIGINS:'https://rhsccs.org'};
}
test('disabled by default; wrong password and student PIN rejected',async()=>{const env=fixture();assert.equal((await teacherSignIn({...env,TEACHER_PASSWORD_HASH:undefined},password)).status,401);assert.equal((await teacherSignIn(env,'1234')).status,401);assert.equal((await teacherSignIn(env,'incorrect long fixture password')).status,401)});
test('staff session is separate, expires, revokes and rotates',async()=>{const env=fixture();const a=await teacherSignIn(env,password,1000);assert.equal(a.status,200);assert.equal(a.body.role,'teacher');assert.ok(isTeacherToken(a.body.session));assert.equal(await teacherSession(env,a.body.session,1001),true);assert.equal(await teacherSession(env,a.body.session,a.body.expiresAt),false);assert.equal(await teacherSession({...env,TEACHER_PASSWORD_HASH:'a'.repeat(64)},a.body.session,1001),false);const b=await teacherSignIn(env,password,1002);assert.equal(await teacherSession(env,a.body.session,1003),false);await teacherSignOut(env,b.body.session);assert.equal(await teacherSession(env,b.body.session,1003),false)});
test('five attempts then rate limit, reset after window',async()=>{const env=fixture();for(let i=0;i<5;i++)assert.equal((await teacherSignIn(env,'wrong fixture password long enough',1000)).status,401);assert.equal((await teacherSignIn(env,password,1001)).status,429);assert.equal((await teacherSignIn(env,password,1901)).status,200)});
test('worker verifies role, refuses teacher writes and learner access, revokes on logout',async()=>{const env=fixture();const call=(path,body={},session='')=>worker.fetch(new Request('https://example.test'+path,{method:'POST',headers:{'content-type':'application/json',...(session?{authorization:'Bearer '+session}:{})},body:JSON.stringify(body)}),env);const login=await call('/v1/login',{username:'teacher',password});assert.equal(login.status,200);const {session}=await login.json();assert.equal((await call('/v1/teacher/session',{},session)).status,200);assert.equal((await call('/v1/teacher/assignments',{},session)).status,401);assert.equal((await call('/v1/learner/overview',{},session)).status,403);assert.equal((await call('/v1/teacher/session',{},'Q'.repeat(43))).status,401);assert.equal((await call('/v1/logout',{},session)).status,200);assert.equal((await call('/v1/teacher/session',{},session)).status,401)});
